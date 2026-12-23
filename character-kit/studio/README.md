# Studio Karakter Bapak Pajak (24 Des 2026)

Satu folder untuk melengkapi stok aset karakter dan mengubah **satu naskah JSON** menjadi
**cek kejanggalan → storyboard ber-tag SFX → moodboard bergambar → video MP4**. Gratis: Python (Pillow, numpy, scipy) + ffmpeg.
Karakter: "The Hybrid Professional" (character sheet 20 Des 2026). Bukan untuk tools premium.

## Alur
```
naskah/<idKonten>.json
   │  python3 sumber/studio.py semua naskah/<file>.json
   ├─ hasil/<idKonten>/laporan-cek.md   cek kejanggalan otomatis (merah = wajib perbaiki, render ditahan)
   ├─ hasil/<idKonten>/storyboard.md    tabel adegan: latar, karakter, aksi & efek, teks layar, VO, tag SFX, kamera
   ├─ hasil/<idKonten>/moodboard.png    satu frame kunci per adegan + tag SFX, untuk direvisi sebelum render
   ├─ hasil/<idKonten>/video.mp4        1080x1920, 30 fps, SFX + musik dasar, -14 LUFS
   └─ hasil/<idKonten>/kontrol-1dtk.jpg lembar 1 frame/dtk untuk pass skill bapak-pajak-creative-director
```
Perintah terpisah: `cek`, `storyboard` (cek + storyboard + moodboard), `render` (cek + video), `semua`.

## Aset (katalog satu pintu)
`python3 sumber/katalog.py` memindai folder di `sumber.json` lalu menulis `aset.json` dan `lembar-aset.png`.
Jalankan ulang setiap ada aset baru. Semua format (Reels, carousel, cerita bergambar) bisa membaca `aset.json`.

| Kategori | Isi sekarang | Sumber |
|---|---|---|
| setengah | 11 ekspresi setengah badan | `../cerita-bergambar/stiker` |
| fullbody | 12 full body sepatu putih (pose A + 11 ekspresi) | `../fullbody/png` |
| pose | 10 pose aksi (24 Des): menunjuk, presentasi, ngetik-laptop, pegang-hp, pegang-dokumen, duduk, jalan, jempol, tepuk-jidat, tunjuk-kamera | `aset/pose` lewat `sumber/impor-pose.py`; asli di `reference/pose-2026-12-24` |
| efek | 12 efek kepala: tanya, seru, keringat, bintang, lampu, kaget, pusing, centang, musik, zzz, hati, kesal | `sumber/efek.py` (kode) |
| latar | 10 latar garis Gemini | `../cerita-bergambar/pustaka-latar` (+ INDEX.md: ruang kosong) |
| sfx | tick, pop, hit, whoosh, rise, ding, boing, turun, ketik, notif + bed | `sumber/sfx.sh` (sintetis, aman lisensi; dibuat ulang otomatis, tidak disimpan di git) |
| properti | ditunda (pose ber-properti menutup kebutuhan utama) | `aset/properti` |

Pose aksi baru: ikuti `prompt/pose-aksi.md` di Gemini, lalu `python3 sumber/impor-pose.py <gambar> <nama>`.
Potongan latar, tepi putih stiker, katalog, dan lembar aset diperbarui otomatis. Pose langsung bisa dipakai di naskah dengan `"badan": "pose"`.

## Format naskah (contoh lengkap: `naskah/contoh-01-desember.json`)
```json
{"idKonten": "BP-YYMMDD-NN", "judul": "...", "cta": "Komen AKADEMI",
 "klaim": [{"id": "K1", "teks": "...", "sumber": "PMK 168/2023", "status": "SESUAI"}],
 "vo_file": "opsional, rekaman VO Sukron (relatif ke folder naskah)", "vo_mulai": 0,
 "adegan": [{
   "durasi": 3.0, "latar": "meja-hr-malam-berantakan | polos | malam",
   "badan": "fullbody | setengah | pose", "posisi": "kiri | tengah | kanan",
   "ekspresi": [[0, "neutral"], [1.2, "surprised"]],
   "aksi": [["lompat", 1.2]], "efek": [["seru", 1.3]],
   "judul": "maks 2 baris", "sorot": "pil jade 1 baris", "sorot_di": 0.4,
   "gelembung": "dialog", "gelembung_di": 0.3,
   "kartu": {"label": "CONTOH · ...", "baris": ["..."], "sorot": 2, "di": 0.9},
   "vo": "narasi untuk direkam", "sfx": [["notif", 0.2], ["hit", 1.2]],
   "kamera": "diam | dorong | geser", "cta": true}]}
```
Aksi: `masuk`, `angguk`, `lompat`, `geleng`. Varian wajah dari `../wajah` (nama `badan__wajah`) berganti dengan crossfade; badan berbeda berganti dengan potong + pegas.

## Cek kejanggalan otomatis
Merah (render ditahan): aset tidak ada, CTA hilang, klaim belum SESUAI, teks lebih cepat dari 0,35 dtk/kata + 0,6 dtk,
judul > 2 baris, teks keluar pita, gelembung menutupi wajah, gelembung/kartu di zona tombol Reels (y > 1540),
kartu tanpa label CONTOH, kartu bertumpuk.
Kuning: hook > 3,5 dtk, adegan tanpa SFX, dua gerak < 0,5 dtk, SFX menonjol bertabrakan, tokoh menutup sisi latar yang bukan ruang kosong,
efek terpotong tepi, ekspresi sama 3 adegan berturut-turut.
Cek mesin tidak menggantikan mata: tempo, rasa, dan kebenaran isi tetap lewat pass `bapak-pajak-creative-director`.

## Sambungan ke sistem konten
- `idKonten` = ID di Planner Konten (BP-YYMMDD-NN); hasil per ID di `hasil/`.
- Ide & hook dari skill `bapak-pajak-ai-creator` / Hook Bank; klaim dicek seperti di skill `bapak-pajak-sinematik` (riset-pajak).
- VO: rekam dari kolom `vo` di storyboard, olah dengan skill `bapak-pajak-vo-suara`, isi `vo_file`. Musik turun otomatis saat ada VO.
- Sebelum dikirim: pass `bapak-pajak-creative-director` (tonton `video.mp4` + `kontrol-1dtk.jpg`). Keputusan format dicatat di Decision Log.

## Batas jujur
- Claude tidak bisa membuat gambar karakter baru sendiri secara gratis; pose baru dibuat Sukron di Gemini dari character sheet.
- Gerak tubuh = pegas, napas, angguk, lompat, geleng pada gambar utuh. Tidak ada lengan berengsel (boneka 2D ditolak 23 Des).
- Bayangan lantai dari Gemini kadang tersisa sedikit di sela kaki; minta latar abu rata tanpa bayangan.

## Badge salah tulis dari Gemini
Gemini kadang menulis badge "Bepak Pajck". Sebelum impor: `python3 sumber/perbaiki-badge.py <gambar-salah> <gambar-badge-benar> <keluaran>`
lalu impor hasilnya. 24 Des: badge jempol, menunjuk, tunjuk-kamera diganti dari pose pegang-hp (asli tetap di `reference/pose-2026-12-24`).
