# Arsitektur Teknis · BapakPajakID AI Avatar

## Stack

| Bagian | Versi | Fungsi |
| --- | --- | --- |
| React | 19.3 | UI |
| TypeScript | 7.0 | Tipe (mode strict bawaan template Vite) |
| Vite | 8.4 | Server dev dan build |
| Three.js | 0.187 | Mesin 3D (WebGL2) |
| React Three Fiber | 9.8 | Three.js sebagai komponen React |
| Drei | 10.7 | Bantuan R3F: OrbitControls, RoundedBox, useGLTF, useProgress |
| oxlint | 1.x | Cek kode (bawaan template Vite) |

Semua paket gratis dan open source. Tidak ada API berbayar.

## Alur halaman

```
index.html
└─ main.tsx (font, token, CSS global)
   └─ App.tsx  ← memegang state emosi + sumber avatar
      ├─ Header
      ├─ hero (CSS grid: sapaan · avatar · emosi · chat)
      │  ├─ WelcomeMessage
      │  ├─ AvatarStage ──lazy──► AvatarCanvas (chunk terpisah, ±270 kB gzip)
      │  │                         ├─ PlaceholderAvatar  (bila GLB tidak ada / rusak)
      │  │                         └─ GlbAvatar          (bila GLB ada)
      │  ├─ EmotionIndicator
      │  └─ ChatPlaceholder + VoiceButton (nonaktif)
      ├─ About, Roadmap
      └─ Footer
```

Three.js, R3F dan Drei hanya ada di chunk `AvatarCanvas`, yang dimuat setelah halaman tampil
(`React.lazy`). Halaman awal ±74 kB gzip (sebagian besar React).

## State

| State | Pemilik | Isi |
| --- | --- | --- |
| `emotion` | `App` | `EmotionId` yang aktif |
| `avatar.source` | `useAvatarSource` | `checking` → `placeholder` atau `model` |
| `avatar.modelError` | `useAvatarSource` | Pesan bila GLB ada tapi gagal dimuat |
| `crashMessage` | `AvatarStage` | Kanvas gagal dibuat atau konteks WebGL hilang |

Tidak ada state global/library state. Bila nanti perlu (chat), pertimbangkan Zustand
(sudah terpasang sebagai dependensi Drei).

## Keadaan area avatar

| Keadaan | Pemicu | Yang tampil |
| --- | --- | --- |
| Memeriksa model | `HEAD /models/bapak-pajak.glb` belum selesai | Spinner "Memeriksa model 3D…" |
| Menyiapkan 3D | Chunk 3D sedang diunduh | Spinner "Menyiapkan area 3D…" |
| Placeholder | GLB tidak ada | Avatar bentuk dasar + label "Placeholder" |
| Memuat model | GLB ada, sedang diunduh | Overlay "Memuat model 3D… n%" |
| Model | GLB berhasil | Model asli + label "Model 3D" |
| Model gagal | GLB rusak / format salah | Placeholder + pesan kuning |
| Tanpa WebGL | Browser tidak bisa membuat konteks | Pesan dan saran browser |
| Kanvas berhenti | Error saat membuat kanvas / `webglcontextlost` | Pesan + tombol "Muat ulang avatar" |

Cek model memakai `HEAD` dan **jenis isi**: server dev Vite dan banyak hosting membalas alamat
yang tidak ada dengan `index.html` (status 200). Jadi `text/html` dianggap "tidak ada".

## Kinerja di HP

- `dpr` dibatasi 1–1,75; `powerPreference: 'low-power'`.
- Zoom dan geser kamera dimatikan; putar dibatasi sudut vertikal.
- `prefers-reduced-motion`: `frameloop="demand"`, kanvas hanya menggambar saat emosi berganti.
- Tidak ada bayangan real-time; bayangan lantai berupa lingkaran transparan.
- Placeholder ±30 mesh, geometri kecil.

## Keamanan

- Tidak ada variabel lingkungan, API key, atau panggilan ke server luar.
- Font disajikan sendiri (OFL); tekstur badge digambar dengan canvas.
- `useGLTF(url, false, false)`: Draco dan Meshopt dimatikan karena keduanya mengunduh
  decoder dari CDN. Bila model nanti dikompres Draco, salin decoder dari
  `node_modules/three/examples/jsm/libs/draco/` ke `public/draco/`, lalu panggil
  `useGLTF.setDecoderPath('/draco/')` dan ubah argumen kedua menjadi `true`.
- `netlify.toml`: `Permissions-Policy` mematikan mikrofon/kamera; CSP dalam mode
  Report-Only. Setelah situs dibuka dan console bersih dari laporan CSP, ubah nama header
  menjadi `Content-Security-Policy`.
- Chat AI nanti: API key **wajib** di server (Netlify Functions + environment variable Netlify),
  tidak pernah di kode frontend atau variabel `VITE_*` (semua `VITE_*` ikut terkirim ke browser).

## Menambah emosi

1. Tambah ID di `EmotionId` (`src/types/avatar.ts`).
2. Tambah entri di `EMOTIONS` dan `EMOTION_ORDER` (`src/data/emotions.ts`).
3. TypeScript akan menandai tempat lain yang perlu diisi.
4. Perbarui `docs/emotion-specification.md`.

## Mengganti warna brand

Warna ada di dua tempat yang harus sama: `src/styles/tokens.css` (UI) dan
`src/config/brand.ts` (`COLORS`, dipakai di 3D). Warna pakaian karakter terpisah
(`CHARACTER_COLORS`).

## Deploy (belum dilakukan)

Netlify: sambungkan repo, build `npm run build`, publish `dist` (sudah di `netlify.toml`).
Tidak perlu variabel lingkungan untuk Sprint 1.

## Pengujian yang sudah dilakukan

- `npm run build` (termasuk `tsc -b`): lolos, 0 error TypeScript.
- `npm run lint`: lolos.
- `npm run dev` dan `npm run preview`: halaman, font, dan modul terlayani (HTTP 200).
  Alamat model yang tidak ada dibalas `text/html`, sesuai logika cek model.
- Uji adegan 3D di Node dengan `@react-three/test-renderer` (tanpa disimpan di proyek):
  placeholder membentuk 31 mesh, kelima emosi mencapai nilai target mulut dan lengan.
- Belum diuji: tampilan di browser sungguhan (browser uji tidak bisa dipasang di lingkungan
  pembuatan). Ikuti "Cara uji manual" di README.
