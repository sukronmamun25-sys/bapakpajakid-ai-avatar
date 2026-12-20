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
