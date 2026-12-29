import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// Penyimpanan data = file di repo.
// - Ada GITHUB_TOKEN + GITHUB_REPO: baca & commit lewat GitHub API (dipakai di server produksi).
// - Tanpa itu, saat development saja: baca & tulis file lokal.

const { GITHUB_TOKEN, GITHUB_REPO, GITHUB_BRANCH = "main" } = process.env;
const pakaiGithub = Boolean(GITHUB_TOKEN && GITHUB_REPO);

export class Bentrok extends Error {}

function cekLokal() {
  if (process.env.NODE_ENV === "production") throw new Error("GITHUB_TOKEN dan GITHUB_REPO belum diatur di server.");
}

async function gh(url, init) {
  const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}${url}`, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  if (!res.ok) {
    console.error("GitHub API", res.status, url, await res.text());
    throw new Error(`GitHub menolak permintaan (kode ${res.status}). Cek token dan nama repo.`);
  }
  return res.json();
}

const versiDari = (teks) => createHash("sha1").update(teks).digest("hex");

async function bacaTeks(file, ref = GITHUB_BRANCH) {
  if (!pakaiGithub) {
    cekLokal();
    return readFile(path.join(process.cwd(), "src/data", file), "utf8");
  }
  const data = await gh(`/contents/src/data/${file}?ref=${encodeURIComponent(ref)}`);
  return Buffer.from(data.content, "base64").toString("utf8");
}

export async function baca(file) {
  const teks = await bacaTeks(file);
  return { data: JSON.parse(teks.replace(/^\uFEFF/, "")), versi: versiDari(teks) };
}

// foto: [{ nama, base64 }] disimpan di public/images/uploads, satu commit dengan datanya.
export async function simpan(file, data, versi, foto) {
  const teks = JSON.stringify(data, null, 2) + "\n";
  const bentrok = () => new Bentrok("Data ini sudah diubah dari tempat lain. Muat ulang halaman, lalu ubah lagi.");

  if (!pakaiGithub) {
    if (versiDari(await bacaTeks(file)) !== versi) throw bentrok();
    const dir = path.join(process.cwd(), "public/images/uploads");
    if (foto.length) await mkdir(dir, { recursive: true });
    for (const f of foto) await writeFile(path.join(dir, f.nama), Buffer.from(f.base64, "base64"));
    await writeFile(path.join(process.cwd(), "src/data", file), teks);
    return versiDari(teks);
  }

  const head = (await gh(`/git/ref/heads/${GITHUB_BRANCH}`)).object.sha;
  if (versiDari(await bacaTeks(file, head)) !== versi) throw bentrok();
  const { tree } = await gh(`/git/commits/${head}`);
  const post = (url, body) => gh(url, { method: "POST", body: JSON.stringify(body) });

  const entri = [{ path: `src/data/${file}`, mode: "100644", type: "blob", content: teks }];
  for (const f of foto) {
    const { sha } = await post("/git/blobs", { content: f.base64, encoding: "base64" });
    entri.push({ path: `public/images/uploads/${f.nama}`, mode: "100644", type: "blob", sha });
  }
  const pohon = await post("/git/trees", { base_tree: tree.sha, tree: entri });
  const commit = await post("/git/commits", {
    message: `Perbarui ${file} lewat dashboard`,
    tree: pohon.sha,
    parents: [head],
  });
  // force: false -> gagal kalau ada commit lain yang masuk di sela-sela.
  await gh(`/git/refs/heads/${GITHUB_BRANCH}`, { method: "PATCH", body: JSON.stringify({ sha: commit.sha, force: false }) });
  return versiDari(teks);
}
