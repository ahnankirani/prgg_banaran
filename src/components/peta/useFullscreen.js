"use client";

import { useCallback, useEffect, useState } from "react";

function fsElement() {
  return document.fullscreenElement ?? document.webkitFullscreenElement ?? null;
}

// mode: null | "native" (Fullscreen API) | "css" (fallback, mis. iPhone: elemen dibuat fixed menutupi layar).
// blocked: true saat ada modal terbuka, supaya Escape tidak menutup layar penuh (CSS) di belakangnya.
export function useFullscreen(ref, { blocked = false } = {}) {
  const [mode, setMode] = useState(null);

  // Sinkronkan dengan perubahan native (termasuk keluar via Esc).
  useEffect(() => {
    const sync = () => {
      const native = fsElement() !== null && fsElement() === ref.current;
      setMode((m) => (native ? "native" : m === "native" ? null : m));
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, [ref]);

  // Mode CSS: kunci scroll halaman dan Esc untuk keluar.
  useEffect(() => {
    if (mode !== "css") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape" && !blocked) setMode(null);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [mode, blocked]);

  const toggle = useCallback(() => {
    if (mode === "css") {
      setMode(null);
      return;
    }
    if (mode === "native") {
      const exit = document.exitFullscreen ?? document.webkitExitFullscreen;
      if (exit) {
        Promise.resolve(exit.call(document)).catch(() => setMode(null));
      } else {
        setMode(null);
      }
      return;
    }
    const el = ref.current;
    if (!el) return;
    const request = el.requestFullscreen ?? el.webkitRequestFullscreen;
    const supported = document.fullscreenEnabled || document.webkitFullscreenEnabled;
    if (!request || !supported) {
      setMode("css");
      return;
    }
    try {
      Promise.resolve(request.call(el)).catch(() => setMode("css"));
    } catch {
      setMode("css");
    }
  }, [mode, ref]);

  return { mode, toggle };
}
