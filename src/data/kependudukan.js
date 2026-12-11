// Data kependudukan Kalurahan Banaran (Profil Kalurahan Banaran Tahun 2024), diimpor dari "Data Sumberdaya Banaran.xlsx" (sheet Kependudukan).
// Hanya satu tahun (potret 2024), bukan deret waktu. kind: "bar" = grafik batang + tabel, "info" = tabel saja.
// Catatan: total penduduk antar-tabel di sumber tidak sama (per padukuhan 5.753; usia 5.313; pendidikan 5.540).

export const KEPENDUDUKAN_TAHUN = 2024;
export const KEPENDUDUKAN_SUMBER = "Profil Kalurahan Banaran Tahun 2024";

export const KEPENDUDUKAN = [
  {
    "id": "profil",
    "title": "Profil Wilayah",
    "kind": "info",
    "columns": [
      "Indikator",
      "Keterangan",
      "Satuan"
    ],
    "rows": [
      [
        "Nama Kalurahan",
        "Banaran",
        "-"
      ],
      [
        "Kapanewon / Kabupaten / Provinsi",
        "Galur / Kulon Progo / DIY",
        "-"
      ],
      [
        "Tanggal Berdiri",
        "7 Juli 1947",
        "-"
      ],
      [
        "Jumlah Padukuhan",
        "13",
        "Padukuhan"
      ],
      [
        "Jumlah RW / RT",
        "26 RW / 53 RT",
        "Unit"
      ],
      [
        "Luas Wilayah",
        "947.25",
        "Ha"
      ],
      [
        "Ketinggian Tempat",
        "0 - 6",
        "mdpl"
      ],
      [
        "Topografi / Relief",
        "Datar",
        "-"
      ],
      [
        "Curah Hujan",
        "120",
        "mm/tahun"
      ],
      [
        "Jumlah Bulan Hujan",
        "6",
        "Bulan"
      ],
      [
        "Suhu Rata-rata Harian",
        "30",
        "°C"
      ],
      [
        "Jarak ke Ibu Kota Kapanewon",
        "1,5 km (10 menit)",
        "km"
      ],
      [
        "Jarak ke Ibu Kota Kabupaten",
        "20 km (30 menit)",
        "km"
      ],
      [
        "Jarak ke Ibu Kota Provinsi",
        "30 km (90 menit)",
        "km"
      ],
      [
        "Batas Sebelah Utara",
        "Kalurahan Kranggan",
        "-"
      ],
      [
        "Batas Sebelah Selatan",
        "Samudera Indonesia",
        "-"
      ],
      [
        "Batas Sebelah Barat",
        "Kalurahan Kranggan dan Karangsewu",
        "-"
      ],
      [
        "Batas Sebelah Timur",
        "Sungai Progo",
        "-"
      ]
    ]
  },
  {
    "id": "penduduk",
    "title": "Penduduk per Padukuhan",
    "kind": "bar",
    "unit": "jiwa",
    "labels": [
      "Padukuhan I (Jati)",
      "Padukuhan II (Bunder Wetan)",
      "Padukuhan III (Bunder Tengah)",
      "Padukuhan IV (Bunder Kulon)",
      "Padukuhan V (Pundung)",
      "Padukuhan VI (Sidakan)",
      "Padukuhan VII (Kenteng)",
      "Padukuhan VIII (Banaran)",
      "Padukuhan IX (Jalan)",
      "Padukuhan X (Jonggrangan)",
      "Padukuhan XI (Bleberan)",
      "Padukuhan XII (Sawahan)",
      "Padukuhan XIII (Sidorejo)"
    ],
    "measures": [
      {
        "key": "total",
        "label": "Total Penduduk",
        "values": [
          427,
          432,
          436,
          452,
          453,
          315,
          531,
          383,
          398,
          382,
          418,
          474,
          652
        ]
      },
      {
        "key": "laki",
        "label": "Laki-laki",
        "values": [
          206,
          203,
          229,
          222,
          231,
          161,
          258,
          200,
          201,
          192,
          204,
          230,
          320
        ]
      },
      {
        "key": "perempuan",
        "label": "Perempuan",
        "values": [
          221,
          229,
          207,
          230,
          222,
          154,
          273,
          183,
          197,
          190,
          214,
          244,
          332
        ]
      }
    ]
  },
  {
    "id": "agama",
    "title": "Agama",
    "kind": "bar",
    "unit": "jiwa",
    "labels": [
      "Islam",
      "Kristen",
      "Katholik",
      "Hindu",
      "Buddha"
    ],
    "measures": [
      {
        "key": "jml",
        "label": "Jumlah Penduduk",
        "values": [
          5744,
          7,
          2,
          0,
          0
        ]
      }
    ]
  },
  {
    "id": "usia",
    "title": "Kelompok Usia",
    "kind": "bar",
    "unit": "jiwa",
    "catatan": "Baris TOTAL di sumber (5.313) tidak sama dengan jumlah semua kelompok usia (5.634); tabel ini memakai jumlah barisnya.",
    "labels": [
      "0 - 4",
      "5 - 9",
      "10 - 14",
      "15 - 19",
      "20 - 24",
      "25 - 29",
      "30 - 34",
      "35 - 39",
      "40 - 44",
      "45 - 49",
      "50 - 54",
      "55 - 59",
      "60 - 64",
      "65 - 69",
      "70 - 74",
      "75 ke atas"
    ],
    "measures": [
      {
        "key": "jml",
        "label": "Jumlah",
        "values": [
          267,
          368,
          411,
          388,
          419,
          389,
          368,
          365,
          375,
          407,
          441,
          424,
          300,
          234,
          156,
          322
        ]
      },
      {
        "key": "laki",
        "label": "Laki-laki",
        "values": [
          148,
          189,
          201,
          196,
          210,
          195,
          191,
          183,
          174,
          198,
          223,
          215,
          142,
          111,
          77,
          139
        ]
      },
      {
        "key": "perempuan",
        "label": "Perempuan",
        "values": [
          119,
          179,
          210,
          192,
          209,
          194,
          177,
          182,
          201,
          209,
          218,
          209,
          158,
          123,
          79,
          183
        ]
      }
    ]
  },
  {
    "id": "pendidikan",
    "title": "Tingkat Pendidikan",
    "kind": "bar",
    "unit": "jiwa",
    "catatan": "Total pendidikan (5.540) berbeda dari total penduduk per padukuhan (5.753) karena sumber tabel yang berbeda.",
    "labels": [
      "Belum Sekolah",
      "Belum Tamat SD",
      "Tamat SD",
      "Tamat SMP",
      "Tamat SMA",
      "D1/D2",
      "D3",
      "D4/S1",
      "S2",
      "S3"
    ],
    "measures": [
      {
        "key": "jml",
        "label": "Jumlah Penduduk",
        "values": [
          959,
          594,
          1048,
          839,
          1613,
          35,
          104,
          318,
          30,
          0
        ]
      }
    ]
  },
  {
    "id": "pekerjaan",
    "title": "Mata Pencaharian",
    "kind": "bar",
    "unit": "jiwa",
    "labels": [
      "Petani / Pekebun",
      "Wiraswasta",
      "Pelajar / Mahasiswa",
      "Karyawan Swasta",
      "Mengurus Rumah Tangga",
      "Pegawai Negeri Sipil (PNS)",
      "Buruh Harian Lepas",
      "Perdagangan",
      "Pensiunan",
      "Buruh Tani / Perkebunan",
      "Guru",
      "Kepolisian RI",
      "Perangkat Desa",
      "Karyawan Honorer",
      "Buruh Nelayan / Perikanan",
      "Perawat",
      "Karyawan BUMN",
      "Tukang Jahit",
      "Dosen",
      "Tentara Nasional Indonesia (TNI)",
      "Peternakan",
      "Mekanik",
      "Karyawan BUMD",
      "Tukang Las / Pandai Besi",
      "Seniman",
      "Kepala Desa"
    ],
    "notes": [
      "Perangkat Desa: Laki-laki: 3, Perempuan: 18",
      "Kepala Desa: Laki-laki: 1"
    ],
    "measures": [
      {
        "key": "jml",
        "label": "Jumlah",
        "values": [
          1262,
          700,
          578,
          393,
          363,
          119,
          102,
          99,
          79,
          78,
          28,
          21,
          21,
          17,
          10,
          9,
          6,
          6,
          6,
          5,
          4,
          4,
          2,
          2,
          1,
          1
        ]
      }
    ]
  },
  {
    "id": "sarana",
    "title": "Sarana dan Prasarana",
    "kind": "info",
    "columns": [
      "Kategori",
      "Jenis",
      "Jumlah / Status",
      "Satuan"
    ],
    "rows": [
      [
        "Kesehatan",
        "Puskesmas",
        "1",
        "Unit"
      ],
      [
        "Kesehatan",
        "Poskesdes",
        "1",
        "Unit"
      ],
      [
        "Kesehatan",
        "UKBM (Posyandu / Polindes)",
        "13",
        "Unit"
      ],
      [
        "Kesehatan",
        "Klinik",
        "0",
        "Unit"
      ],
      [
        "Kesehatan",
        "Bidan",
        "0",
        "Unit"
      ],
      [
        "Pendidikan",
        "Perpustakaan Desa",
        "1",
        "Unit"
      ],
      [
        "Pendidikan",
        "Gedung Sekolah PAUD",
        "1",
        "Unit"
      ],
      [
        "Pendidikan",
        "Gedung Sekolah TK",
        "8",
        "Unit"
      ],
      [
        "Pendidikan",
        "Gedung Sekolah SD",
        "6",
        "Unit"
      ],
      [
        "Pendidikan",
        "Gedung Sekolah SMP",
        "0",
        "Unit"
      ],
      [
        "Pendidikan",
        "Gedung Sekolah SMA",
        "0",
        "Unit"
      ],
      [
        "Pendidikan",
        "Gedung Perguruan Tinggi",
        "0",
        "Unit"
      ],
      [
        "Pendidikan",
        "Pondok Pesantren",
        "0",
        "Unit"
      ],
      [
        "Peribadatan",
        "Masjid",
        "11",
        "Unit"
      ],
      [
        "Peribadatan",
        "Mushola",
        "10",
        "Unit"
      ],
      [
        "Peribadatan",
        "Gereja / Pura / Vihara / Klenteng",
        "0",
        "Unit"
      ],
      [
        "Umum & SDA",
        "Kantor Kalurahan",
        "1",
        "Unit"
      ],
      [
        "Umum & SDA",
        "Balai Pertemuan",
        "1",
        "Buah"
      ],
      [
        "Umum & SDA",
        "Lapangan",
        "1",
        "Buah"
      ],
      [
        "Umum & SDA",
        "Jalan Utama",
        "2",
        "Ruas"
      ],
      [
        "Umum & SDA",
        "Jembatan",
        "2",
        "Buah"
      ],
      [
        "Transportasi",
        "Jalan Kalurahan / Kabupaten / Provinsi",
        "Aspal, Beton",
        "-"
      ],
      [
        "Kebersihan",
        "Sumur Gali & Sumur Pompa",
        "Ada",
        "-"
      ],
      [
        "Sanitasi & Irigasi",
        "MCK Umum, Jamban Keluarga, Drainase, Pintu Air, Irigasi",
        "Ada",
        "-"
      ]
    ]
  },
  {
    "id": "lembaga",
    "title": "Kelembagaan",
    "kind": "info",
    "columns": [
      "Kategori",
      "Lembaga / Unsur",
      "Ketua / Pengurus",
      "Jumlah"
    ],
    "rows": [
      [
        "Pemerintahan",
        "Pamong Kalurahan (Lurah, Carik, Kaur, Dukuh, Staf)",
        "Lurah: Haryanta, S.H.",
        "25 Orang"
      ],
      [
        "Pemerintahan",
        "Badan Permusyawaratan Kalurahan (BPK)",
        "Ketua: Yanto",
        "9 Orang"
      ],
      [
        "LKK & Pokmas",
        "LPMKal",
        "Priyo Santoso, S.H., M.H",
        "13 KKLPM"
      ],
      [
        "LKK & Pokmas",
        "PKK Kalurahan",
        "Sri Pristini, A.Md",
        "13 PKK Padukuhan"
      ],
      [
        "LKK & Pokmas",
        "Gapoktan",
        "Sarwata, S.Ag",
        "13 Poktan"
      ],
      [
        "LKK & Pokmas",
        "Karang Taruna",
        "Aan Styabudi",
        "13 UKKT"
      ],
      [
        "LKK & Pokmas",
        "P3A (Perkumpulan Petani Pemakai Air)",
        "Suharno dkk",
        "6 P3A"
      ],
      [
        "LKK & Pokmas",
        "Posyandu",
        "Dukuh",
        "13 Posyandu"
      ],
      [
        "LKK & Pokmas",
        "RT - RW",
        "Sugeng Prayitno dkk",
        "53 RT / 26 RW"
      ],
      [
        "LKK & Pokmas",
        "Linmas",
        "Cokro Suharto dkk",
        "70 Orang"
      ],
      [
        "LKK & Pokmas",
        "Kader Kesehatan",
        "Ngatinem dkk",
        "85 Orang"
      ],
      [
        "LKK & Pokmas",
        "ROIS",
        "Muhammad Arifin",
        "12 Rois"
      ],
      [
        "LKK & Pokmas",
        "Jagawarga",
        "Waljudi dkk",
        "13 Padukuhan"
      ],
      [
        "LKK & Pokmas",
        "KWT (Kelompok Wanita Tani)",
        "Jumilah dkk",
        "3 KWT"
      ],
      [
        "LKK & Pokmas",
        "Pokdakan (Kelompok Pembudidaya Ikan)",
        "Sarmuji dkk",
        "10 Unit"
      ],
      [
        "LKK & Pokmas",
        "Kelompok Perempuan Pesisir",
        "Ngatinem",
        "30 Orang"
      ]
    ]
  }
];
