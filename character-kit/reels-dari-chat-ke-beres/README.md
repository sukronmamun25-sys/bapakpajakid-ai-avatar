# Reels "Dari Chat ke Beres" + animasi karakter (disetujui Sukron 23 Des 2026, v5)

Template Reels marketing 30 dtk, 1080x1920, 30 fps: chat masuk → "Terus jawab apa?" → tali langkah
bernomor → peta (zoom out) → tenggat → kartu produk + CTA → loop. Contoh: Kelas A1 Coretax
(`contoh-kelas-a1-v5.mp4`, `contact-sheet-v5.jpg`). Pola asal: bedah Reels iklan kelas live
(22 Des 2026), hanya mekaniknya yang diambil; kulit gaya rumah v6 Trusted Jade.

## Mesin animasi karakter (`char()` di `render.py`)
Tanpa model 3D, tanpa biaya. Semua gerak dari gambar ekspresi asli:
- **Ganti ekspresi:** daftar `(detik, nama_stiker)`. Beda badan = potong langsung + efek pegas (squash).
- **Animasi wajah:** stiker `h:badan__wajah` (setengah badan) atau `f:badan__wajah` (full body) dari
  `character-kit/wajah/`. Badan sama = hanya wajah yang berganti, crossfade 0,16 dtk.
- **Napas** (skala 1,2%), **goyang** (±1,3°), **angguk** (`nods`), **lompat** (`hops`), **condong** (`lean`),
  **masuk** (pop dari 85%).
- Awalan nama: tanpa awalan = stiker setengah badan (`character-kit/cerita-bergambar/stiker/`),
  `fb:` = full body (`character-kit/fullbody/png/`), `h:`/`f:` = ganti wajah.

Contoh (adegan tali langkah):
    char(im,[(5.7,'h:explaining__explaining'),(7.35,'h:explaining__happy'),(8.8,'h:explaining__surprised')],
         t, x=720, y=1440, h=460, nods=(6.25,7.7), lean=2.5)

Tidak dipakai (diuji 23 Des 2026): boneka 2D berengsel (bahu terpotong saat lengan diangkat) dan
kedip mata (mata di balik kacamata tidak terdeteksi andal).

## Render
    pip install pillow numpy scipy
    python3 render.py out.mp4 frames/            # tulis frame JPG
    ffmpeg -framerate 30 -i frames/%05d.jpg -f lavfi -i anullsrc=r=48000:cl=stereo -shortest \
      -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -movflags +faststart reels.mp4

Ganti isi untuk produk lain: teks chat (`BUB`), kartu langkah (`CARDS`), adegan tenggat (`s5`),
kartu produk (`s6`, `CH6`). Angka/tanggal = klaim yang dicek dulu sebelum tayang. Satu CTA.
