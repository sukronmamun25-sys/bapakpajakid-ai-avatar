# Template carousel Cerita Bergambar · Bapak Pajak ID (22 Des 2026, draf)

Format ke-6. Bapak Pajak (The Hybrid Professional) bercerita sebagai "saya" di dunia gambar garis, semua teks di gelembung dialog.
Bedah pola, aturan visual & dialog, dan Pareto ada di dokumen template milik Sukron. Stiker dipotong dari `reference/ekspresi-2026-12-21/` di repo ini.

## Isi folder
- `stiker/` 11 ekspresi Bapak Pajak, PNG transparan bertepi putih. Sumber: repo bapakpajakid-ai-avatar, `reference/ekspresi-2026-12-21/*.jpg` (1024 px). Terpotong di paha, jadi tokoh selalu "berdiri dari tepi bawah slide".
- `sumber/potong-stiker.py` cara memotong ulang bila ekspresi baru ditambah: `python3 sumber/potong-stiker.py <jpg> stiker/bapak-pajak_<nama>.png`
- `sumber/compose.py` penyusun slide 1080 x 1440: latar + stiker + gelembung + nomor slide + label + closer KOMEN AKADEMI.
- `naskah-cerita-bapak-pajak-01.json` contoh naskah 10 slide (DRAF, slide 4 menunggu momen asli).
- `prompt-latar-gemini-cerita-01.md` 10 prompt latar untuk Gemini.
- `latar/` taruh `latar-01.png` ... `latar-10.png` dari Gemini. Belum ada → slide memakai latar sementara bertulisan "LATAR GEMINI".
- `png/` hasil render.

## Naskah (JSON)
Per slide: `no`, `ekspresi` (celebrating, concerned, confident, confused, explaining, greeting, happy, listening, neutral, surprised, thinking), `posisi` (kiri/tengah/kanan), `gelembung` (maks 2, maks 22 kata per gelembung, maks 35 kata per slide), opsional `asisten` (`jauh` atau `teman`) dan `cta: true` untuk slide terakhir. `palet`: ivory, mint, atau jade (jade = bingkai jade, panel ivory).

## Render
    pip install pillow scipy   # sekali
    python3 sumber/compose.py naskah-cerita-bapak-pajak-01.json png/

Font hanya Hanken Grotesk, Geist Mono, Bricolage Grotesque (folder `fonts/`, lisensi OFL).

## Hasil render
`png/` berisi pratinjau 10 slide (latar sementara). Render penuh: `python3 sumber/compose.py naskah-cerita-bapak-pajak-01.json png/` (hasil PNG tidak di-commit).

## Pustaka latar
`pustaka-latar/` berisi 10 latar garis Gemini (22 Des 2026) dengan nama adegan dan `INDEX.md` (objek jade, sisi kosong untuk tokoh, cocok untuk apa). Pakai ulang untuk carousel berikutnya.
