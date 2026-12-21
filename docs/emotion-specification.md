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
| `surprised` | Kaget | `#D97A1E` | jawOpen 0,35 · eyeWideLeft/Right 0,6 · browInnerUp 0,5 · browOuterUpLeft/Right 0,5 |
| `confused` | Bingung | `#7A6BB5` | browDownLeft 0,5 · browOuterUpRight 0,5 · mouthLeft 0,3 |
| `celebrating` | Merayakan | `#C9A227` | mouthSmileLeft/Right 1 · jawOpen 0,25 · cheekSquint 0,5 · eyeSquint 0,4 |

Kaget, Bingung dan Merayakan ditambahkan 20 Des 2026 mengikuti Emotion Library di character sheet
(`reference/character-sheet-2026-12-20.png`).

Juga dikenali: `mouthSmile_L/_R`, `mouthFrown_L/_R`, serta morph bernama `happy`, `smile`,
`concerned`, `sad`, `confident`. Ekspresi dianggap didukung bila **minimal satu** morph
dari resepnya ada di model. Bila hanya sebagian ada, hanya bagian itu yang bergerak.

Kedip: bila model punya `eyeBlinkLeft`/`eyeBlinkRight` (atau `eyeBlink_L/_R`, `blink`),
mata berkedip setiap 4,2 detik. Bila tidak ada, tidak ada kedip.

## Avatar versi gambar (mode aktif sejak 20 Des 2026)

Keputusan Sukron: versi gambar dulu, 3D menyusul. Diatur di `src/config/avatar.ts`
(`AVATAR_RENDERER = 'sprite'`). Set gambar: `src/character/spriteSet.ts`.

| Gambar | Mewakili |
| --- | --- |
| happy, confident, concerned, surprised, confused, celebrating | ekspresi |
| thinking, explaining | gerakan |
| confident | juga cadangan netral (sheet belum punya ekspresi netral) |

Aturan pilih gambar: gambar gerakan (bila bukan idle) → gambar ekspresi → gambar netral.
Pergantian memakai silang-pudar 0,26 detik dan gerak napas halus (mati bila reduced motion).
Menyapa dan Mendengarkan belum punya gambar, jadi tombolnya nonaktif.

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
