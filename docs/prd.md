# PRD · BapakPajakID AI Avatar

Versi 0.2 · 20 Des 2026 · Sprint 1 (+ cakupan karakter lintas output)

## 1. Ringkasan

Bapak Pajak adalah karakter BapakPajakID, *Your Friendly Tax Companion*.
Proyek ini membuat avatar 3D interaktif yang kelak bisa menjawab pertanyaan
payroll dan pajak lewat teks dan suara. Sprint 1 hanya membangun fondasi web.

Cakupan (keputusan Sukron, 20 Des 2026): avatar ini dipakai untuk web, carousel,
dan **seluruh output Bapak Pajak yang membutuhkan karakter**. Jadi model 3D Bapak Pajak
adalah satu sumber karakter untuk semua kanal, bukan aset khusus web.

## 2. Masalah

Orang HR, staf payroll, dan pemilik usaha kecil sering bingung soal PPh 21, BPJS
dan gaji, tapi sungkan bertanya. Karakter yang ramah dan konsisten membuat belajar
terasa seperti ngobrol dengan teman yang paham, bukan membaca peraturan.

## 3. Pengguna

| Segmen | Kebutuhan |
| --- | --- |
| HR dan staf payroll | Jawaban praktis, contoh hitungan |
| Pemilik UMKM | Penjelasan sederhana tanpa istilah berat |
| Peserta sosialisasi PPh 21 | Tempat bertanya setelah sesi |

## 4. Identitas

- Brand: BapakPajakID · Karakter: Bapak Pajak
- Positioning: Your Friendly Tax Companion
- Kepribadian: Friendly Expert · Visual: Hybrid Professional
- Warna: Jade #0F9D6B, Dark Jade #0A7A52, Soft Green #F1F4ED, Warm Cream #FDF6EC, Ink #15241B
- Suara: kamu/saya, hangat, analogi dulu baru istilah (Panduan Suara Brand v1.0)

## 4a. Satu karakter, banyak output

| Output | Bentuk aset karakter | Dipakai oleh (aset yang sudah ada) |
| --- | --- | --- |
| Web avatar | Model GLB hidup (proyek ini) | Situs ini; nanti bisa ditanam di bapakpajak.id |
| Carousel Instagram | PNG transparan pose × ekspresi | Skill `bapak-pajak-carousel` |
| Deck / presentasi | PNG transparan, pose menjelaskan | Skill `bapak-pajak-deck` |
| Reels / video | Klip MP4/WebM pendek atau urutan PNG | Skill `bapak-pajak-sinematik`, `bapak-pajak-reels-bab` |
| Repurposing konten | Set PNG yang sama | Skill `bapak-pajak-repurposing`, `bapak-pajak-ai-creator` |
| Situs & Akademi | PNG / WebP ringan, maskot mentor | bapakpajak.id, Bapak Pajak Akademi |

Aturan:
- Semua turunan diambil dari **satu file GLB yang sama**, supaya wajah, warna dan pakaian konsisten.
- Ekspresi di PNG hanya yang benar-benar didukung model (lihat docs/character-design.md).
  Bila model tidak punya kontrol wajah, set PNG berisi pose saja.
- Pak Jaka dan Bu Lanan tetap ilustrasi 2D di game dan konten Akademi; Bapak Pajak 3D tampil
  sebagai mentor mereka. Pemakaian bersama dalam satu slide perlu dicek gaya visualnya dulu.
- Penyambungan ke skill dilakukan lewat PR ke repo skill library setelah set PNG pertama disetujui,
  bukan diedit langsung.

## 5. Ruang lingkup Sprint 1

| No | Fitur | Status |
| --- | --- | --- |
| 1 | Halaman BapakPajakID yang profesional | Ada |
| 2 | Area tampilan avatar 3D | Ada |
| 3 | Avatar placeholder saat GLB belum ada | Ada, dari bentuk dasar Three.js |
| 4 | Pesan sapaan | Ada, teks statis |
| 5 | UI interaksi teks | Ada, nonaktif dan diberi label |
| 6 | Tombol suara | Ada, nonaktif, tidak meminta mikrofon |
| 7 | Indikator emosi | Ada, dengan pratinjau manual 5 emosi |
| 8 | Layout HP dan desktop | Ada |
| 9 | Loading dan error state | Ada: cek model, muat 3D, muat GLB, GLB rusak, tanpa WebGL, konteks hilang |
| 10 | README dan dokumentasi | Ada |

## 6. Di luar ruang lingkup Sprint 1

- Chat AI, jawaban pajak, panggilan API apa pun
- Suara (rekam, transkripsi, text-to-speech)
- Model 3D final, rigging, animasi tubuh, lip-sync
- Akun pengguna, penyimpanan data, analitik
- Deploy ke Netlify dan repo GitHub (menunggu persetujuan)

## 7. Aturan pengembangan

- Tidak membuat atau mengunduh model 3D tanpa lisensi.
- Tidak ada API key di frontend, tidak ada dependensi berbayar.
- Komponen kecil, bertipe TypeScript, mudah dirawat pemula.
- Tidak berpura-pura: fitur yang belum ada tampil nonaktif dengan label jelas.

## 8. Kriteria penerimaan

- [x] `npm run dev` jalan
- [x] `npm run build` sukses
- [x] Tidak ada error TypeScript
- [ ] Responsif HP dan desktop: layout sudah dibuat (CSS grid, titik pecah 560 px dan 960 px) tapi belum dilihat di browser sungguhan. Cek dengan langkah 6 di README.
- [x] Placeholder avatar terlihat
- [x] Navigasi dan kontrol jujur
- [x] Tidak ada rahasia di frontend

## 8a. Sprint 2 · Mesin karakter (disetujui 20 Des 2026)

| No | Fitur brief | Status |
| --- | --- | --- |
| 1 | Muat GLB dengan R3F | Ada (`useGLTF`, cache, tanpa decoder dari luar) |
| 2 | Kamera, cahaya, environment | Ada (Environment dari Lightformer, tanpa HDR luar) |
| 3 | Pengendali animasi | Ada (`AnimationController`, AnimationMixer, crossfade 0,35 dtk) |
| 4–8 | Idle, menyapa, mendengarkan, berpikir, menjelaskan | Siap, **tergantung klip di GLB**. Placeholder: digerakkan kode |
| 9–11 | Ekspresi senang, prihatin, percaya diri | Siap, **tergantung morph target di GLB**. Placeholder: digerakkan kode |
| 12 | Cadangan netral | Ada: idle → pose bawaan; ekspresi → semua morph 0 |
| 13 | Loading dan error | Ada (Sprint 1) + tes GLB rusak/terpotong |
| 14 | Optimasi HP | Ada: DPR adaptif, render berhenti saat tak terlihat, environment sekali render |

Keputusan 20 Des 2026 (Sukron): **versi gambar dulu**, 3D menyusul. Avatar versi gambar memakai
mesin karakter yang sama; gambar draf dipotong dari character sheet sampai file resolusi tinggi tersedia.
21 Des 2026: 9 gambar ekspresi 1024 px dari Sukron dipasang menggantikan draf.

Belum bisa dikerjakan: inspeksi model asli (file GLB belum diterima), dokumen lisensi,
uji di desktop/HP sungguhan, uji frame rate model asli.

Kriteria penerimaan Sprint 2 (dicek setelah GLB diterima):

- [ ] Laporan `inspect:glb` model asli disimpan di `docs/model-report.md`
- [ ] Dokumen lisensi model tersedia
- [ ] Model tampil dengan label "Model 3D", tinggi dan arah benar
- [ ] Hanya gerakan/ekspresi yang ada di file yang aktif
- [ ] Transisi halus di desktop dan HP
- [ ] ≥ 30 fps di HP kelas menengah
- [x] `npm run build`, `npm run lint`, `npm test` lolos

## 9. Usulan sprint berikutnya (belum disetujui)

1. **Model 3D asli:** pastikan lisensi model dari Meshy.ai, ekspor GLB, optimasi ukuran
   (target < 5 MB), cahaya dan kamera disesuaikan.
2. **Animasi:** gerak diam dan ekspresi wajah pada model asli (butuh rig atau blendshape).
3. **Chat AI:** lewat fungsi server (Netlify Functions) supaya API key tidak di frontend;
   jawaban wajib mengikuti Panduan Suara Brand dan disclaimer edukasi.
4. **Paket aset karakter:** render PNG transparan pose × ekspresi dari GLB yang sama
   (mode render di aplikasi + skrip browser otomatis), lalu daftarkan di skill carousel, deck dan sinematik.
5. **Suara:** setelah chat stabil.

## 10. Pertanyaan terbuka

- Warna: brief memakai Jade #0F9D6B. Catatan agen konteks menyebut "Trusted Jade" #126B50 sebagai palet baru. Perlu keputusan mana yang dipakai.
- Lisensi model Meshy.ai: paket apa yang dipakai saat membuat model?
- Repo GitHub: sejak 21 Des 2026 proyek pindah ke repo publik `bapakpajakid-ai-avatar` (pilihan Sukron). Repo lama `Bapakpajak-AI-Repository` (privat) tidak dipakai lagi.
- Bahasa UI: Sprint 1 memakai bahasa Indonesia dengan positioning berbahasa Inggris.
