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
| Vitest | 5.x | Tes otomatis mesin karakter (Sprint 2) |

Semua paket gratis dan open source. Tidak ada API berbayar.

## Alur halaman

```
index.html
└─ main.tsx (font, token, CSS global)
   └─ App.tsx  ← memegang sumber avatar (GLB atau placeholder)
      ├─ Header
      ├─ hero (CSS grid: sapaan · avatar · kontrol · chat)
      │  ├─ WelcomeMessage
      │  ├─ AvatarStage ──lazy──► AvatarCanvas (chunk terpisah, ±290 kB gzip)
      │  │                         ├─ StudioLighting (Environment dari Lightformer, tanpa HDR luar)
      │  │                         ├─ PlaceholderAvatar  (bila GLB tidak ada / rusak)
      │  │                         └─ GlbAvatar          (bila GLB ada)
      │  │                              ├─ AnimationController (THREE.AnimationMixer)
      │  │                              └─ ExpressionController (morphTargetInfluences)
      │  ├─ AvatarControls (gerakan + ekspresi, membaca kemampuan model)
      │  └─ ChatPlaceholder + VoiceButton (nonaktif)
      ├─ About, Roadmap
      └─ Footer
```

Three.js, R3F dan Drei hanya ada di chunk `AvatarCanvas`, yang dimuat setelah halaman tampil
(`React.lazy`). Halaman awal ±75 kB gzip (sebagian besar React).

## Mesin karakter (Sprint 2)

```
src/character/
  types.ts                AvatarAction, AvatarExpression, ModelCapabilities
  catalog.ts              urutan, label, gerakan sekali jalan
  mapping.ts              nama klip yang dicari + resep morph per ekspresi
  capabilities.ts         detectCapabilities(scene, clips): apa yang benar-benar ada di GLB
  characterStore.ts       state kecil tanpa library, dipakai UI dan nanti AI
  AnimationController.ts  AnimationMixer, crossfade, cadangan idle / pose bawaan
  ExpressionController.ts morphTargetInfluences + kedip, hanya morph yang ada
```

Alur:

1. `GlbAvatar` memuat GLB lewat `useGLTF` (di-cache, jadi file hanya diunduh sekali).
2. `detectCapabilities` membaca klip dan morph target, lalu `characterStore.setCapabilities`.
3. `AvatarControls` membaca kemampuan; tombol tanpa data dinonaktifkan.
4. Tombol (dan nanti modul AI) memanggil `characterStore.setAction()` / `setExpression()`.
5. Kedua pengendali berlangganan ke store dan bekerja di `useFrame`. **Tidak ada render ulang
   React** saat karakter bergerak; hanya panel kontrol yang render ulang saat pilihan berubah.
6. Pengendali dibuat di `useEffect` dan selalu `dispose()` saat dilepas, termasuk saat
   React StrictMode memasang dua kali.

Avatar versi gambar (`SpriteAvatar`, DOM biasa tanpa Three.js) membaca store yang sama.
Di mode ini chunk 3D tidak dimuat sama sekali, jadi halaman jauh lebih ringan di HP dan tetap
jalan di browser tanpa WebGL. Gambar dimuat sekali di awal (tidak berkedip saat berganti).

Kenapa kelas biasa, bukan hook: bisa diuji di Node tanpa browser (lihat `tests/`).

## State

| State | Pemilik | Isi |
| --- | --- | --- |
| `action`, `expression` | `characterStore` | Gerakan dan ekspresi yang diminta |
| `capabilities` | `characterStore` | Kemampuan model yang sedang tampil |
| `avatar.source` | `useAvatarSource` | `checking` → `placeholder` atau `model` |
| `avatar.modelError` | `useAvatarSource` | Pesan bila GLB ada tapi gagal dimuat |
| `crashMessage` | `AvatarStage` | Kanvas gagal dibuat atau konteks WebGL hilang |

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

- `dpr` maksimal 1,5 di HP (1,75 di desktop); `PerformanceMonitor` menurunkan ke 1x bila frame rate turun.
- Antialias dimatikan di HP; `powerPreference: 'low-power'`.
- Environment dirender sekali (`frames={1}`), resolusi 128 di HP, 256 di desktop.
- Rendering **berhenti** (`frameloop="never"`) saat area avatar keluar layar atau tab tidak aktif.
- `prefers-reduced-motion`: `frameloop="demand"`, kanvas hanya menggambar saat state berubah.
- Zoom dan geser kamera dimatikan; putar dibatasi sudut vertikal.
- GLB tidak di-clone (satu avatar); `delta` dibatasi supaya animasi tidak melompat setelah tab aktif lagi.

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

## Menambah gerakan atau ekspresi

1. Tambah ID di `AvatarAction` / `AvatarExpression` (`src/character/types.ts`).
2. Tambah label di `catalog.ts`, pola klip atau resep morph di `mapping.ts`.
3. Tambah pose placeholder di `src/components/avatar/placeholderPoses.ts`.
4. TypeScript menandai tempat lain yang perlu diisi. Jalankan `npm test`.
5. Perbarui `docs/emotion-specification.md`.

## Memeriksa GLB

```bash
npm run inspect:glb -- public/models/bapak-pajak.glb          # laporan teks
npm run inspect:glb -- public/models/bapak-pajak.glb --json   # untuk disimpan
```

Melaporkan hierarki, material dan tekstur, skeleton, klip, morph target, ukuran file,
arah model, ekstensi kompresi, dan info lisensi yang tertanam di `asset.copyright`.
Info lisensi dari Meshy belum tentu tertanam di file; dokumen lisensinya tetap perlu dari akun Meshy.

## Mengganti warna brand

Warna ada di dua tempat yang harus sama: `src/styles/tokens.css` (UI) dan
`src/config/brand.ts` (`COLORS`, dipakai di 3D). Warna pakaian karakter terpisah
(`CHARACTER_COLORS`).

## Deploy (belum dilakukan)

Netlify: sambungkan repo, build `npm run build`, publish `dist` (sudah di `netlify.toml`).
Tidak perlu variabel lingkungan untuk Sprint 1.

## Pengujian

Otomatis (`npm test`, 19 tes, termasuk 4 tes versi gambar; memakai GLB uji dari `scripts/make-test-glb.mjs`, bukan model asli):

- Inspeksi: skeleton, klip, morph, arah, lisensi terbaca; file bukan GLB ditolak.
- Deteksi kemampuan: hanya yang ada di file; model tanpa klip/morph = tanpa gerakan/ekspresi.
- Store: permintaan yang tidak didukung jatuh ke idle / netral.
- Animasi: crossfade idle → berpikir (bobot di tengah transisi antara 0 dan 1, lalu 0), menyapa
  sekali lalu kembali ke idle, gerakan tanpa klip jatuh ke idle, tanpa klip sama sekali = pose bawaan,
  perubahan ekspresi tidak mengulang klip, dispose melepas langganan dan cache mixer.
- Ekspresi: morphTargetInfluences menuju resep dan kembali 0 saat dispose; model tanpa morph aman.
- Gagal muat: GLB rusak dan GLB terpotong ditolak loader (lalu ErrorBoundary menampilkan placeholder).
- Memori: 200x buat-buang pengendali, heap tumbuh < 30 MB, tidak ada langganan tertinggal.

Lainnya:

- `npm run build` (termasuk `tsc -b`) dan `npm run lint`: lolos.
- Placeholder diuji di Node dengan `@react-three/test-renderer` (tidak disimpan di proyek):
  tiap gerakan mencapai pose target, menyapa kembali ke idle setelah ±2,2 detik.
- **Belum diuji:** tampilan dan frame rate di browser/HP sungguhan, dan semua yang bergantung
  pada GLB asli (belum diterima). Ikuti "Cara uji manual" di README.
