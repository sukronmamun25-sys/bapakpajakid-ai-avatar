# Spesifikasi Gerakan & Ekspresi · Bapak Pajak

Versi Sprint 2 · 20 Des 2026. Sprint 1 memakai 5 "emosi" campuran; sejak Sprint 2
gerakan tubuh dan ekspresi wajah dipisah, supaya bisa digabung (mis. menjelaskan + senang).

Kode: `src/character/` (tipe, katalog, pemetaan, store, pengendali).

## Prinsip

- **Jujur terhadap model.** Gerakan/ekspresi hanya tersedia bila datanya ada di GLB
  (klip animasi atau morph target). Yang tidak ada: tombolnya abu-abu, dan permintaan
  dari kode jatuh ke keadaan netral.
- Ekspresi mendukung isi. Bapak Pajak tidak pernah marah, mengejek, atau panik.
- Perpindahan halus: crossfade 0,35 detik antar klip, morph wajah berubah bertahap.
- `prefers-reduced-motion`: tanpa crossfade, tanpa gerak diam, tanpa kedip; perubahan langsung.
- Belum ada AI yang memilih. Panel "Gerakan & ekspresi" adalah pratinjau manual.

## Gerakan (`AvatarAction`)

| ID | Label | Jenis | Nama klip yang dicari di GLB |
| --- | --- | --- | --- |
| `idle` | Diam | berulang, **cadangan netral** | idle, breath, stand |
| `greeting` | Menyapa | sekali jalan, lalu kembali ke idle | greet, wave, hello, salam, sapa |
| `listening` | Mendengarkan | berulang | listen, dengar, nod, angguk |
| `thinking` | Berpikir | berulang | think, pikir, ponder |
| `explaining` | Menjelaskan | berulang | explain, jelas, talk, present, gesture |

Pencarian tidak peka huruf besar/kecil; klip pertama yang cocok dipakai, satu klip tidak dipakai
dua kali. Nama lain cukup ditambah di `src/character/mapping.ts`.

Aturan cadangan:
1. Klip gerakan tidak ada → putar klip `idle`.
2. Klip `idle` pun tidak ada → model diam di pose bawaannya (netral).

## Ekspresi (`AvatarExpression`)

| ID | Label | Warna indikator | Morph target (nama ARKit) · bobot |
| --- | --- | --- | --- |
| `neutral` | Netral | `#0F9D6B` | semua morph yang dikelola → 0 (**cadangan netral**) |
| `happy` | Senang | `#E0A526` | mouthSmileLeft/Right 0,7 · cheekSquintLeft/Right 0,3 |
| `concerned` | Prihatin | `#B5523B` | browInnerUp 0,7 · mouthFrownLeft/Right 0,4 |
| `confident` | Percaya diri | `#0A7A52` | mouthSmileLeft/Right 0,3 · browOuterUpLeft/Right 0,2 · mouthPressLeft/Right 0,2 |

Juga dikenali: `mouthSmile_L/_R`, `mouthFrown_L/_R`, serta morph bernama `happy`, `smile`,
`concerned`, `sad`, `confident`. Ekspresi dianggap didukung bila **minimal satu** morph
dari resepnya ada di model. Bila hanya sebagian ada, hanya bagian itu yang bergerak.

Kedip: bila model punya `eyeBlinkLeft`/`eyeBlinkRight` (atau `eyeBlink_L/_R`, `blink`),
mata berkedip setiap 4,2 detik. Bila tidak ada, tidak ada kedip.

## Avatar placeholder

Placeholder (bentuk dasar, berlabel "Placeholder") menggerakkan semua gerakan dan ekspresi
lewat kode sebagai contoh. Parameternya ada di `src/components/avatar/placeholderPoses.ts`:
lengan kanan melambai (menyapa), kepala miring dan mengangguk (mendengarkan), tangan kiri ke dagu
(berpikir), lengan kanan ke depan dengan gestur (menjelaskan); mulut, alis untuk ekspresi.
Ini **bukan** kemampuan model asli.

## Antarmuka untuk modul lain (nanti AI)

```ts
import { characterStore } from './character/characterStore'

characterStore.setAction('explaining')     // → false bila model tidak punya klipnya
characterStore.setExpression('concerned')  // → false bila model tidak punya morph-nya
characterStore.getState()                  // { action, expression, capabilities }
```

Modul AI nanti hanya perlu memetakan jawabannya ke salah satu ID di atas.
Store tidak tahu apa-apa soal AI, suara, atau React.

## Rencana pemakaian (belum dibangun)

| Situasi percakapan | Gerakan | Ekspresi |
| --- | --- | --- |
| Pengguna membuka halaman | greeting | happy |
| Pengguna mengetik | listening | neutral |
| Jawaban disiapkan | thinking | neutral |
| Jawaban tampil | explaining | confident |
| Topik denda / tenggat | explaining | concerned |
| Masalah beres | idle | happy |
