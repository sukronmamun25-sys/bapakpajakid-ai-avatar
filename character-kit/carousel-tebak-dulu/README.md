# Template carousel "Tebak Dulu" · karakter Bapak Pajak (contoh v1 · 20 Des 2026)

Contoh pertama yang memakai karakter Bapak Pajak dari character sheet sebagai sumber karakter
lintas output (lihat docs/character-design.md, "Paket aset karakter").

# CAROUSEL — PPh 21 Desember beda · Pilar: Pajak Praktis · Arketipe: B · Format: Tebak Dulu · Palet: Ivory (posisi di grid belum dicek)
North Star: HR yang menutup gaji Desember diajak latihan di Akademi.
Story: tanpa story pribadi (template contoh). Pertanyaan slide 2 = pertanyaan asli peserta sosialisasi Des 2026 (disamarkan, dari bank Q&A konten K1).
Sosok: HR tunggal yang menutup gaji Desember · Sebelum→Sesudah: bingung menjelaskan slip Desember → bisa menjelaskan "hasil hitung ulang setahun" · Bukti: tanpa bukti
Lensa: Sinyal simpan + kirim · Value baru: tips penulisan di slip · Seri: Musim A1 · Yang diuji: karakter Bapak Pajak (menggantikan medali Pak Jaka)

## Karakter per slide
| Slide | Peran | Ekspresi Bapak Pajak |
|---|---|---|
| 1 | Cover | berpikir |
| 2 | Misi | prihatin |
| 3 | Role-play | bingung |
| 4 | Jawaban | menjelaskan |
| 5 | Langkah | percaya diri |
| 6 | Reward | senang |
| 7 | CTA | merayakan |

Gambar karakter = draf ±160 px dipotong dari character sheet, diperbesar 2x. Ganti file di
`sumber/img/` dengan versi 1024 px (nama sama) lalu render ulang.

## Render
    cd sumber && python3 build.py tebak-dulu-bapak-pajak.html flat.html out.pdf
    pdftoppm -r 96 -png out.pdf ../png/s      # 1080x1440 per slide
(WeasyPrint dipakai karena Chromium tidak tersedia di lingkungan pembuatan.)

## Caption Instagram
Gaji sama tiap bulan, kok PPh 21 Desember beda?

Pertanyaan ini muncul di sosialisasi PPh 21 bulan ini.

• Januari sampai November dipotong pakai TER bulanan.
• Desember dihitung ulang setahun pakai tarif Pasal 17, lalu dikurangi potongan Januari sampai November.
• Jadi potongan Desember bisa lebih besar, lebih kecil, bahkan minus.

Tebak dulu di slide 3, jawabannya di slide 4 (PMK 168/2023).

Kirim ke rekan yang lagi tutup gaji Desember.
Komen AKADEMI, saya kirim link latihannya.

#PPh21 #PayrollIndonesia #HRIndonesia #TERPPh21

## Pinned first comment
Yang komen AKADEMI sudah saya DM ya. Jawabanmu tadi A, B, C, atau D?

## Verifikasi
Dicek terhadap: siaran pers DJP "Perhitungan PPh 21 Lebih Mudah" (pajak.go.id: tarif efektif bulanan untuk
masa selain masa pajak terakhir; tarif Pasal 17 ayat (1) untuk masa pajak terakhir) dan DDTC News yang mengutip
PMK 168/2023 Pasal 15 ayat (1) huruf b (PPh Desember = selisih PPh setahun dikurangi yang sudah dipotong).
Per tanggal: 20 Des 2026 · Status: SESUAI (Pasal 15 dicek lewat kutipan sekunder; cek naskah PMK di JDIH sebelum tayang).

## Catatan builder
- Rasio 3:4, 1080×1440, 7 PNG. Palet Ivory (asumsi; cek rotasi 3 postingan terakhir sebelum tayang).
- Auto-DM AKADEMI harus mengirim link latihan PPh 21 Desember di Akademi.
- Tautan alat di slide 6 sama dengan konten K1 (live per pengecekan 26 Nov); cek ulang sebelum tayang.
- Belum diposting ke mana pun.
