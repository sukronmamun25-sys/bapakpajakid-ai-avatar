# Desain Karakter · Bapak Pajak

## Identitas

| | |
| --- | --- |
| Nama | Bapak Pajak |
| Brand | BapakPajakID |
| Positioning | Your Friendly Tax Companion |
| Kepribadian | Friendly Expert: hangat seperti teman, teliti seperti praktisi |
| Gaya visual | Hybrid Professional: rapi untuk kantor, tetap santai |
| Sapaan | "saya" untuk diri sendiri, "kamu" untuk pengguna (HR & UMKM) |
| Tagline | Teman Belajar, Partner Payroll & Pajak. |
| Signature | Paham Aturannya, Tepat Praktiknya. |

## Rujukan visual

Sumber: gambar render 3D dan rekaman layar Meshy.ai yang dikirim Sukron (20 Des 2026).
Dari rekaman, yang dilihat hanya cuplikan gambar; model berputar 360° dengan label
"Kelayakan cetak" tercentang.

| Bagian | Detail | Warna placeholder |
| --- | --- | --- |
| Kepala | Plontos, wajah ramah, senyum tipis, janggut tipis di dagu | Kulit `#E6B48F` |
| Kacamata | Bingkai hitam kotak membulat | `#1B1B1B` |
| Blazer | Hijau tua, dua kancing, saku berpenutup | `#1E4A36` |
| Badge | Dada kiri, tulisan "Bapak Pajak" hijau di kotak putih | Putih + Dark Jade |
| Kemeja | Putih, kerah | `#F7F7F2` |
| Dasi | Merah marun bergaris diagonal, penjepit perak | `#9E1B2E` |
| Ikat pinggang | Cokelat, gesper perak | `#5A3A24` |
| Celana | Krem/khaki, lurus | `#D8C6A3` |
| Sepatu | Sneakers putih | `#F4F2EE` |
| Pose | Pose A (lengan sedikit terbuka), cocok untuk rigging | |

Catatan: blazer di gambar lebih gelap dari Dark Jade (#0A7A52). Warna pakaian disimpan
terpisah dari warna UI di `src/config/brand.ts` (`CHARACTER_COLORS`).

## Hubungan dengan karakter lain

Pak Jaka dan Bu Lanan (HR Pemula di game Bapak Pajak Akademi) bergaya ilustrasi 2D
dengan palet yang sama (Jade, Dark Jade, Ink). Bapak Pajak adalah mentor mereka:
lebih senior, lebih formal (blazer + badge), tapi tetap ramah. Jangan mencampur gaya:
Bapak Pajak di proyek ini 3D, Pak Jaka/Bu Lanan tetap 2D.

## Placeholder Sprint 1

Komponen: `src/components/avatar/PlaceholderAvatar.tsx`.
Disusun dari ±30 bentuk dasar Three.js (kotak membulat, silinder, kapsul, bola, torus).
Tidak ada model unduhan. Tujuannya hanya:

- menunjukkan siluet dan warna karakter,
- menguji kamera, cahaya, kontrol putar, dan layout,
- menguji sistem emosi (mulut, alis, kepala, lengan).

Placeholder selalu diberi label "Placeholder" di layar, supaya tidak dikira model final.

## Model 3D final

Aturan:

1. **Lisensi harus jelas sebelum dipasang.** Model dari Meshy.ai, menurut pusat bantuan Meshy
   (dibaca 20 Des 2026, https://help.meshy.ai/en/articles/10137554-what-is-the-ownership-of-the-generated-models):
   - Paket gratis: model berlisensi CC BY 4.0. Boleh dipakai komersial, tapi wajib mencantumkan
     kredit ke Meshy, dan model tidak bisa dijadikan privat.
   - Paket berbayar: bisa memilih Private; pemilik akun memegang kepemilikan penuh, tanpa kewajiban kredit.
   - Model yang dipublikasikan ke Meshy Community menjadi publik (CC0).
   Cek paket yang aktif saat model dibuat. Bila CC BY 4.0, tambahkan baris kredit Meshy di footer.
2. Format **GLB** (glTF biner), satu file.
3. Ukuran target < 5 MB (HP). Tekstur maksimal 2048 px.
4. Pose A, menghadap +Z, kaki di Y = 0. Skala bebas: kode menyesuaikan tinggi ke 1,75 m.
5. Untuk animasi wajah di sprint berikutnya, model perlu rig atau blendshape (morph target).
   Model hasil generator biasanya belum punya; perlu langkah rigging terpisah.
6. Jangan pakai kompresi Draco/Meshopt dulu (decoder-nya belum dipasang, lihat arsitektur).

Pemasangan: taruh di `public/models/bapak-pajak.glb`.

### Status Meshy (23 Des 2026)
Sukron sudah membuat model 3D full body di Meshy (pose A, sepatu putih); potongan rekaman layar di
`reference/fullbody-2026-12-23/meshy-3d-turnaround.jpg`. File GLB belum masuk repo. Sebelum dipasang:
cek paket Meshy saat model dibuat (aturan lisensi poin 1), lalu ekspor GLB, idealnya dengan rig dan animasi.

## Set gambar full body (23 Des 2026)
Rujukan full body bersepatu putih: `reference/fullbody-2026-12-23/character-fullbody-reference.png`.
12 stiker full body (pose A + 11 ekspresi) di `character-kit/fullbody/` dan `public/character/fullbody/`.
Dipakai di Reels dan output lain yang butuh karakter berdiri utuh. Cara membuat dan batasnya:
`character-kit/fullbody/README.md`.

## Set gambar karakter (avatar versi gambar)

Rujukan utama sejak 20 Des 2026: character sheet "The Hybrid Professional"
(`reference/character-sheet-2026-12-20.png`) dengan 8 ekspresi, 4 pose, palet, dan contoh pemakaian.

Sejak 21 Des 2026 avatar memakai 11 gambar ekspresi 1024 × 1024 px kiriman Sukron
(asli JPG di `reference/ekspresi-2026-12-21/`, latar krem polos #FBF5E9, figur setengah badan
sampai paha). Versi web: WebP 840 px di `public/character/`. Versi carousel: potongan kepala
sampai dada 512 px di `character-kit/carousel-tebak-dulu/sumber/img/`.

| File | Isi | Status |
| --- | --- | --- |
| `bapak-pajak_neutral.webp` | Berdiri tegak, senyum tipis, tangan turun | Ada |
| `bapak-pajak_happy.webp` | Senyum lebar, tangan turun | Ada |
| `bapak-pajak_confident.webp` | Senyum tenang, tangan di saku | Ada |
| `bapak-pajak_concerned.webp` | Tangan di dagu, alis turun | Ada |
| `bapak-pajak_surprised.webp` | Mulut terbuka, dua tangan terangkat | Ada |
| `bapak-pajak_confused.webp` | Garuk kepala | Ada |
| `bapak-pajak_celebrating.webp` | Dua kepal tangan, tertawa | Ada |
| `bapak-pajak_thinking.webp` | Tangan di dagu, lihat ke atas | Ada |
| `bapak-pajak_explaining.webp` | Tangan terbuka menjelaskan | Ada |
| `bapak-pajak_greeting.webp` | Tangan kanan terangkat menyapa, tersenyum | Ada (21 Des) |
| `bapak-pajak_listening.webp` | Tangan di dagu, senyum, menatap lawan bicara | Ada (21 Des) |

Detail kostum di gambar final: kacamata bingkai hitam (lensa bening), blazer hijau tua dengan
badge "Bapak Pajak" di dada kiri, kemeja putih, dasi merah bergaris dengan penjepit perak,
ikat pinggang cokelat, celana krem.

Spesifikasi: setengah badan (bust) dengan bingkai yang sama di semua file, minimal 1024 × 1024 px,
latar transparan (PNG) atau polos, WebP/PNG. Semua dari karakter dan gaya yang sama
(gaya bust di Emotion Library, bukan gaya figur utama yang lebih realistis).

Catatan brand di sheet: tertulis "Paham Pajak, Lebih Tenang" dan memakai "Anda";
Charter v1.1 memakai signature "Paham Aturannya, Tepat Praktiknya." dan sapaan "kamu". Perlu diselaraskan.

## Kemampuan yang dibutuhkan dari GLB (Sprint 2)

Mesin karakter hanya menyalakan yang benar-benar ada di file:

| Fitur | Data yang dibutuhkan di GLB |
| --- | --- |
| Diam, menyapa, mendengarkan, berpikir, menjelaskan | Skeleton + klip animasi bernama (lihat emotion-specification) |
| Senang, prihatin, percaya diri | Morph target wajah (mis. mouthSmile, mouthFrown, browInnerUp) |
| Kedip | Morph eyeBlinkLeft / eyeBlinkRight |

Bila GLB hanya berupa mesh statis (tanpa skeleton, klip, morph), avatar tampil diam dan rapi,
dan tombol gerakan/ekspresi dinonaktifkan. Untuk menambahnya perlu langkah terpisah:
rigging tubuh + klip animasi, dan blendshape wajah. Ini tidak dipalsukan di kode.

## Paket aset karakter (lintas output)

Keputusan Sukron (20 Des 2026): karakter ini dipakai untuk web, carousel, dan semua output
Bapak Pajak yang butuh karakter. Satu GLB final menjadi sumber tunggal.

### Isi paket (rencana)

| Jenis | Isi | Ukuran | Untuk |
| --- | --- | --- | --- |
| Pose | berdiri netral, menyapa, menjelaskan (tangan terbuka), menunjuk, berpikir | PNG transparan, sisi panjang 2048 px | Carousel, deck, situs |
| Ekspresi | netral, senang, berpikir, menjelaskan, prihatin, percaya diri | Hanya bila model punya kontrol wajah | Carousel, story |
| Sudut | depan, ¾ kiri, ¾ kanan | PNG transparan | Variasi tata letak |
| Potongan | seluruh badan, setengah badan, kepala-bahu (avatar bulat) | PNG/WebP | Carousel, profil, kartu |
| Gerak | menyapa, mengangguk, gerak diam | MP4/WebM pendek, latar transparan bila memungkinkan | Reels, sinematik |

Penamaan file: `bapak-pajak_<pose>_<ekspresi>_<sudut>_<potongan>.png`,
contoh `bapak-pajak_menjelaskan_senang_depan_setengah.png`.
Folder: `character-kit/` di repo ini, dengan `MANIFEST.md` berisi versi GLB sumber dan tanggal render.

### Cara membuat (rencana teknis)

1. Aplikasi ini diberi mode render (mis. `?render=1&pose=menjelaskan&emosi=senang&sudut=depan`):
   latar transparan, tanpa UI, kamera tetap.
2. Skrip browser otomatis (Playwright) membuka tiap kombinasi dan menyimpan PNG.
   Butuh browser dengan GPU/WebGL2: dijalankan di komputer Sukron atau GitHub Actions,
   bukan di lingkungan tanpa browser.
3. Hasil dicek mata dulu, baru dipakai skill.

### Sambungan ke aset yang sudah ada

| Aset | Sambungan |
| --- | --- |
| Skill `bapak-pajak-carousel` | Tambah rujukan `character-kit/` sebagai sumber karakter Bapak Pajak di slide |
| Skill `bapak-pajak-deck` | Slide pembuka/penutup memakai pose menyapa |
| Skill `bapak-pajak-sinematik`, `bapak-pajak-reels-bab` | Klip gerak sebagai lapisan karakter |
| Skill `bapak-pajak-ai-creator`, `bapak-pajak-repurposing` | Brief menyebut pose + ekspresi dari daftar paket, bukan deskripsi bebas |
| Panduan Suara Brand v1.0 | Ekspresi mengikuti nada kalimat: prihatin untuk denda/tenggat, senang untuk "beres" |
| Pak Jaka & Bu Lanan (2D) | Tetap 2D; Bapak Pajak hadir sebagai mentor 3D, gaya tidak dicampur dalam satu ilustrasi |

Perubahan skill masuk lewat PR ke repo skill library, setelah set PNG pertama disetujui Sukron.
Jangan memakai gambar rujukan atau tangkapan layar Meshy sebagai pengganti render resmi.
