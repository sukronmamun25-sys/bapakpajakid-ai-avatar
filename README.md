# BapakPajakID AI Avatar

Fondasi web untuk maskot 3D **Bapak Pajak**, *Your Friendly Tax Companion*.
- **Sprint 1:** halaman, area avatar 3D, avatar placeholder, sapaan, tempat chat dan
  tombol suara (nonaktif), tampilan HP dan desktop, dokumentasi.
- **Sprint 2:** mesin karakter: pengendali gerakan (AnimationMixer) dan ekspresi
  (morph target) yang hanya memakai kemampuan yang ada di model, alat inspeksi GLB,
  cahaya studio lokal, optimasi HP, tes otomatis.

- **Avatar versi gambar** (aktif): gambar ekspresi dan gerakan dari character sheet,
  digerakkan mesin karakter yang sama. Pilihan mode di `src/config/avatar.ts`.

> Status jujur: belum ada AI, belum ada suara, model GLB asli belum diterima, dan gambar
> karakter sudah final: 9 ekspresi plus gerakan menyapa dan mendengarkan (21 Des 2026).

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
| `npm test` | Tes otomatis mesin karakter (15 tes) |
| `npm run inspect:glb -- file.glb` | Laporan isi GLB: mesh, material, tulang, klip, morph, ukuran, arah, lisensi |
| `npm run make:test-glb -- out.glb` | Buat GLB uji kecil (bukan Bapak Pajak) untuk mencoba mesin karakter |

## Teknologi

React 19 · TypeScript · Vite · Three.js · React Three Fiber 9 · Drei.
Detail versi di `package.json`, alasan arsitektur di `docs/technical-architecture.md`.

## Struktur folder

```
public/
  fonts/            Font brand (OFL), disajikan sendiri
  models/           Tempat model GLB final (masih kosong)
scripts/            inspect-glb.mjs (inspeksi), make-test-glb.mjs (model uji)
tests/              Tes Vitest untuk mesin karakter
src/
  character/        Mesin karakter: store, pengendali animasi & ekspresi, deteksi kemampuan
  config/           Warna brand, teks brand, lokasi model, kamera
  hooks/            Logika kecil: cek WebGL, cek model, visibilitas, reduced motion
  components/
    avatar/         Area 3D: kanvas, placeholder, pemuat GLB, error/loading
    interaction/    Sapaan, panel gerakan & ekspresi, chat & tombol suara (nonaktif)
    layout/         Header dan footer
    sections/       Seksi Tentang dan Roadmap
  styles/           Token warna, font, dan CSS halaman
docs/               PRD, desain karakter, spesifikasi emosi, arsitektur
netlify.toml        Pengaturan deploy (belum pernah dipakai)
```

## Situs (GitHub Pages)

Setiap push ke `main` otomatis di-build dan dipasang ke
https://sukronmamun25-sys.github.io/bapakpajakid-ai-avatar/ lewat
`.github/workflows/deploy-pages.yml` (gratis karena repo publik).
Syarat sekali saja: di GitHub, **Settings > Pages > Build and deployment > Source: GitHub Actions**.
Path file di kode memakai `import.meta.env.BASE_URL`, jadi jalan di lokal (`/`) dan di Pages (`/bapakpajakid-ai-avatar/`).

## Menambah gambar ekspresi

Avatar versi gambar memakai 11 gambar final di `public/character/` (sejak 21 Des 2026).
Untuk menambah atau mengganti:

1. Buat gambar dengan bingkai dan latar yang sama (lihat `docs/character-design.md`).
2. Simpan sebagai WebP 840 px di `public/character/`, mis. `bapak-pajak_pointing.webp`.
3. Tambah baris di `entries` pada `src/character/spriteSet.ts`, mis.
   `{ file: 'bapak-pajak_pointing.webp', expression: 'confident' }` (sesuaikan gerakan/ekspresinya).
4. `npm test` memastikan semua file yang disebut benar-benar ada.

## Memasang model 3D asli

1. Pastikan lisensi model jelas (lihat `docs/character-design.md`).
2. Ekspor sebagai GLB, beri nama `bapak-pajak.glb`, taruh di `public/models/`.
3. Jalankan `npm run inspect:glb -- public/models/bapak-pajak.glb` dan simpan hasilnya.
4. Jalankan `npm run dev`. Label di atas avatar berubah dari "Placeholder" menjadi "Model 3D",
   dan panel "Gerakan & ekspresi" hanya mengaktifkan yang ada di file.
5. Bila nama klip di model berbeda (mis. "Armature|Wave_01"), tambahkan polanya di
   `src/character/mapping.ts`.

Bila file rusak, halaman tetap jalan: placeholder tampil lagi dan muncul pesan kuning.

## Cara uji manual

1. `npm run dev`, buka http://localhost:5173.
2. **Avatar:** gambar Bapak Pajak tampil tajam dengan label "Gambar" dan bergerak naik-turun pelan.
   (Untuk melihat placeholder 3D, ubah `AVATAR_RENDERER` ke `'3d'` di `src/config/avatar.ts`.)
3. **Gerakan & ekspresi (versi gambar):** klik Senang, Prihatin, Percaya diri, Kaget, Bingung,
   Merayakan, lalu Berpikir dan Menjelaskan: gambar berganti dengan pudar halus.
   Menyapa menampilkan gambar menyapa ±2 detik lalu kembali diam.
   Mendengarkan menampilkan gambar menyimak sampai gerakan lain dipilih.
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
10. **Hemat baterai:** gulir sampai avatar tidak terlihat. Di DevTools > Performance, rendering berhenti.
11. `npm run build`, `npm run lint` dan `npm test` harus selesai tanpa error.
12. **Dengan model uji:** `npm run make:test-glb -- public/models/bapak-pajak.glb`, muat ulang.
    Label "Model 3D", segitiga hijau tampil; hanya Diam, Menyapa, Berpikir dan ekspresi yang aktif,
    Mendengarkan dan Menjelaskan abu-abu. Hapus file itu lagi setelahnya.

## Keamanan

- Tidak ada API key atau rahasia di kode. `.env*` masuk `.gitignore`.
- Tidak ada permintaan ke server luar: font, model, dan semua aset dari situs sendiri.
- `netlify.toml` mematikan izin mikrofon dan kamera di level server.

## Dokumentasi

- `docs/prd.md` — tujuan produk, ruang lingkup Sprint 1, kriteria penerimaan
- `docs/character-design.md` — rujukan visual Bapak Pajak dan aturan model 3D
- `docs/emotion-specification.md` — lima emosi dan parameternya
- `docs/technical-architecture.md` — susunan kode, alur state, cara memperluas
