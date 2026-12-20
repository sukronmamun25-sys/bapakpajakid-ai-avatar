# Spesifikasi Emosi · Bapak Pajak

Sumber data: `src/data/emotions.ts`. Tipe: `src/types/avatar.ts`.

## Prinsip

- Emosi mendukung isi, bukan hiburan. Bapak Pajak tidak pernah marah, mengejek, atau panik.
- Perubahan halus (transisi ±0,5 detik), bukan melompat.
- Saat pengguna meminta animasi dikurangi (prefers-reduced-motion), emosi tetap berganti
  tapi tanpa transisi dan tanpa gerak diam.
- Sprint 1: emosi dipilih **manual** lewat tombol pratinjau. Belum ada AI yang memilih.

## Lima emosi

| ID | Label | Teks indikator | Warna titik | Kapan dipakai (rencana) |
| --- | --- | --- | --- | --- |
| `netral` | Netral | Siap mendengarkan. | `#0F9D6B` | Default, menunggu pertanyaan |
| `senang` | Senang | Ikut senang, urusanmu beres. | `#E0A526` | Pengguna paham, hitungan cocok, ucapan terima kasih |
| `berpikir` | Berpikir | Sedang menimbang aturannya. | `#4A7FB5` | Saat jawaban sedang disiapkan |
| `menjelaskan` | Menjelaskan | Menerangkan langkah demi langkah. | `#0A7A52` | Saat memberi penjelasan atau langkah |
| `prihatin` | Prihatin | Mengerti ini bikin pusing. | `#B5523B` | Pengguna bingung, kena denda, tenggat mepet |

## Parameter wajah (placeholder)

| ID | mouthCurve | browTilt | browLift | headTilt | headNod | armRaise |
| --- | --- | --- | --- | --- | --- | --- |
| netral | 0,25 | 0 | 0 | 0 | 0 | 0 |
| senang | 1 | 0 | 0,012 | 0,06 | -0,04 | 0 |
| berpikir | -0,1 | -0,18 | 0,008 | -0,12 | 0,05 | 0 |
| menjelaskan | 0,45 | 0 | 0,016 | 0 | -0,03 | 1 |
| prihatin | -0,6 | 0,22 | 0,004 | 0,1 | 0,08 | 0 |

Arti:

- `mouthCurve` -1..1: positif senyum, negatif cemberut. Nilai di bawah 0,15 dinaikkan ke ±0,15 supaya mulut tetap terlihat.
- `browTilt` radian: positif = ujung dalam alis naik (prihatin), negatif = turun (berpikir).
- `browLift` meter: alis naik sedikit.
- `headTilt` radian: kepala miring ke samping. `headNod` radian: mengangguk.
- `armRaise` 0..1: lengan kanan karakter terangkat ke depan (menjelaskan).

Hasil uji (Node, 120 frame per emosi): skala mulut dan rotasi lengan mencapai nilai target
untuk kelima emosi.

## Gerak diam

- Napas: badan naik-turun 4 mm, periode ±4 detik.
- Kedip: mata menyipit 0,12 detik setiap 4,2 detik.

## Rencana untuk model asli

| Placeholder | Model asli (usulan) |
| --- | --- |
| mouthCurve | Morph target `mouthSmile` / `mouthFrown` |
| browTilt, browLift | Morph target `browInnerUp`, `browDown` |
| headTilt, headNod | Rotasi tulang `Head` / `Neck` |
| armRaise | Klip animasi `explain` |

Nama morph target mengikuti konvensi ARKit bila generator/rigging mendukungnya.

## Aturan pemilihan otomatis (belum dibangun)

Akan ditentukan saat chat AI dirancang. Usulan awal: server mengembalikan jawaban plus satu
`EmotionId`; frontend hanya menerima nilai yang ada di daftar di atas, selain itu jatuh ke `netral`.
