# Paket prompt pose aksi Bapak Pajak · Gemini (gratis)

Tujuan: 10 pose aksi full body yang konsisten dengan karakter resmi "The Hybrid Professional".
Waktu: sekitar 30-45 menit (satu pose per percakapan supaya wajah tidak bergeser).

## Cara pakai
1. Buka Gemini, mulai percakapan baru.
2. Lampirkan 2 gambar rujukan dari repo ini:
   - `reference/character-sheet-2026-12-20.png` (character sheet)
   - `character-kit/fullbody/png/bapak-pajak_fullbody_apose.png` (full body pose A)
3. Tempel **Prompt dasar** + satu baris **Pose** di bawah.
4. Pilih hasil yang wajahnya paling mirip. Tolak bila: rambut muncul, kacamata bukan hitam kotak, blazer bukan hijau tua, dasi bukan merah bergaris, sepatu bukan putih, tangan cacat, ada teks atau tokoh lain.
5. Unduh, beri nama sesuai kolom **Nama file**, kirim ke Claude (boleh sekaligus). Claude menjalankan:
   `python3 sumber/impor-pose.py <gambar> <nama>` → stiker transparan di `aset/pose/`, katalog dan lembar aset diperbarui otomatis.

## Prompt dasar (tempel apa adanya)
```
Gunakan dua gambar terlampir sebagai rujukan karakter yang SAMA PERSIS: pria Indonesia berkepala plontos,
kacamata hitam berbingkai kotak, blazer hijau tua dengan badge putih bertulisan "Bapak Pajak" di dada kiri,
kemeja putih, dasi merah bergaris, ikat pinggang coklat, celana krem, sepatu putih.
Gaya gambar sama dengan rujukan: render 3D semi-realistis bersih, pencahayaan studio lembut.
Buat SATU gambar full body, seluruh badan dari kepala sampai sepatu terlihat, tidak terpotong,
tokoh di tengah, tinggi tokoh sekitar 85% tinggi gambar, rasio 3:4 tegak.
Latar polos abu-abu muda rata (#EDEDED), tanpa bayangan lantai, tanpa properti lain kecuali yang disebut, tanpa teks, tanpa tokoh lain.
Pose:
```

## Pose
| # | Nama file | Pose (tempel setelah "Pose:") | Dipakai untuk |
|---|---|---|---|
| 1 | menunjuk | berdiri tegak, tangan kanan menunjuk ke samping kiri gambar setinggi bahu, wajah tersenyum yakin | menunjuk kartu angka atau teks |
| 2 | presentasi | berdiri menyamping 3/4, kedua tangan terbuka ke arah kiri gambar seperti mempersilakan, senyum ramah | membuka penjelasan, CTA |
| 3 | ngetik-laptop | berdiri memegang laptop terbuka di lengan kiri, tangan kanan mengetik, wajah fokus | kerja di Coretax/Excel |
| 4 | pegang-hp | berdiri memegang ponsel di depan dada dengan dua tangan, melihat layar, alis sedikit terangkat | chat karyawan masuk |
| 5 | pegang-dokumen | berdiri memegang map dokumen terbuka di depan dada, membaca dengan serius | slip gaji, bukti potong A1 |
| 6 | duduk | duduk di kursi kantor sederhana menghadap depan, tangan di paha, santai | cerita panjang, Q&A |
| 7 | jalan | berjalan ke arah kiri gambar, satu kaki melangkah, lengan berayun alami, tampak samping 3/4 | transisi antar adegan |
| 8 | jempol | berdiri, tangan kanan mengacungkan jempol ke depan, senyum lebar | penutup, "beres" |
| 9 | tepuk-jidat | berdiri, telapak tangan kanan menepuk dahi, mata terpejam, wajah menyesal lucu | kesalahan umum |
| 10 | tunjuk-kamera | berdiri, tangan kanan menunjuk lurus ke arah penonton, wajah serius tapi ramah | "kamu" / ajakan |

## Catatan
- Latar abu-abu rata dipakai supaya potongan otomatis bersih. Hindari latar putih (menyatu dengan kemeja dan sepatu).
- Sepatu harus terlihat utuh: mesin studio berdiri di "garis kaki" yang sama untuk semua pose.
- Pose dengan properti (laptop, HP, map) sekaligus menutup kebutuhan properti; properti terpisah ditunda (Pareto).
