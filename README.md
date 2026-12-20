# BapakPajakID AI Avatar

Fondasi web untuk maskot 3D **Bapak Pajak**, *Your Friendly Tax Companion*.
Ini hasil **Sprint 1**: halaman, area avatar 3D, avatar placeholder, sapaan,
tempat chat dan tombol suara (keduanya masih nonaktif), indikator emosi,
tampilan HP dan desktop, serta dokumentasi.

> Status jujur Sprint 1: belum ada AI, belum ada suara, belum ada model 3D final.
> Yang tampil adalah avatar sementara dari bentuk dasar Three.js.

## Yang dibutuhkan

- Node.js 20.19 atau lebih baru (disarankan 22, lihat `.nvmrc`)
- npm (ikut terpasang bersama Node.js)

Tidak ada API key, file `.env`, atau layanan berbayar.

## Menjalankan

```bash
npm install      # sekali saja, memasang paket
npm run dev      # buka http://localhost:5173
```

Perintah lain:

| Perintah | Fungsi |
| --- | --- |
| `npm run build` | Cek TypeScript lalu buat versi siap online di folder `dist/` |
| `npm run preview` | Menjalankan hasil `dist/` di http://localhost:4173 |
| `npm run typecheck` | Hanya cek TypeScript |
| `npm run lint` | Cek kerapian kode dengan oxlint |

## Teknologi

React 19 · TypeScript · Vite · Three.js · React Three Fiber 9 · Drei.
Detail versi di `package.json`, alasan arsitektur di `docs/technical-architecture.md`.

## Struktur folder

```
public/
  fonts/            Font brand (OFL), disajikan sendiri
  models/           Tempat model GLB final (masih kosong)
src/
  config/           Warna brand, teks brand, lokasi model, kamera
  data/emotions.ts  Lima emosi dan parameter wajahnya
  types/            Tipe TypeScript bersama
  hooks/            Logika kecil: cek WebGL, cek model, reduced motion
  components/
    avatar/         Area 3D: kanvas, placeholder, pemuat GLB, error/loading
    interaction/    Sapaan, indikator emosi, chat & tombol suara (nonaktif)
    layout/         Header dan footer
    sections/       Seksi Tentang dan Roadmap
  styles/           Token warna, font, dan CSS halaman
docs/               PRD, desain karakter, spesifikasi emosi, arsitektur
netlify.toml        Pengaturan deploy (belum pernah dipakai)
```

## Memasang model 3D asli

1. Pastikan lisensi model jelas (lihat `docs/character-design.md`).
2. Ekspor sebagai GLB, beri nama `bapak-pajak.glb`.
3. Taruh di `public/models/`.
4. Jalankan `npm run dev`. Label di atas avatar berubah dari "Placeholder" menjadi "Model 3D".

Bila file rusak, halaman tetap jalan: placeholder tampil lagi dan muncul pesan kuning.

## Cara uji manual

1. `npm run dev`, buka http://localhost:5173.
2. **Avatar:** placeholder Bapak Pajak tampil (blazer hijau, dasi merah, kacamata), label "Placeholder".
   Geser untuk memutar. Zoom dan geser kamera sengaja dimatikan.
3. **Emosi:** klik Netral, Senang, Berpikir, Menjelaskan, Prihatin. Titik warna, teks status,
   mulut, alis, kepala berubah; "Menjelaskan" mengangkat tangan.
4. **Chat & suara:** kotak teks, tombol Kirim dan tombol Suara abu-abu dan tidak bisa diklik.
   Browser tidak meminta izin mikrofon.
5. **Navigasi:** Avatar, Tentang, Roadmap melompat ke seksinya. bapakpajak.id membuka tab baru.
6. **HP:** buka DevTools (F12) > ikon HP, pilih lebar 360 px. Urutan: sapaan, avatar, emosi, chat.
   Header tetap muat tanpa menu tersembunyi.
7. **Reduced motion:** nyalakan "kurangi animasi" di pengaturan OS. Avatar berhenti bernapas/berkedip,
   emosi berganti tanpa transisi.
8. **Error model:** buat file teks apa saja, beri nama `public/models/bapak-pajak.glb`, muat ulang.
   Muncul pesan kuning dan placeholder tetap tampil. Hapus file itu lagi setelahnya.
9. **Tanpa WebGL:** di Chrome buka `chrome://settings/system`, matikan akselerasi grafis, restart.
   Muncul pesan "3D belum bisa tampil di sini".
10. `npm run build` harus selesai tanpa error.

## Keamanan

- Tidak ada API key atau rahasia di kode. `.env*` masuk `.gitignore`.
- Tidak ada permintaan ke server luar: font, model, dan semua aset dari situs sendiri.
- `netlify.toml` mematikan izin mikrofon dan kamera di level server.

## Dokumentasi

- `docs/prd.md` — tujuan produk, ruang lingkup Sprint 1, kriteria penerimaan
- `docs/character-design.md` — rujukan visual Bapak Pajak dan aturan model 3D
- `docs/emotion-specification.md` — lima emosi dan parameternya
- `docs/technical-architecture.md` — susunan kode, alur state, cara memperluas
