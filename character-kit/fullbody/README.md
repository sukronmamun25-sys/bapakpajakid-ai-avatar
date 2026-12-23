# Karakter full body bersepatu putih (23 Des 2026)

Rujukan dari Sukron 23 Des 2026: `reference/fullbody-2026-12-23/character-fullbody-reference.png`
(pose A, celana krem, sepatu putih). Model 3D sudah dibuat Sukron di Meshy
(`reference/fullbody-2026-12-23/meshy-3d-turnaround.jpg`, potongan rekaman layar); file GLB belum masuk repo.

## Isi
- `png/` 12 stiker full body transparan bertepi putih (±1600 px tinggi): `apose` (dari rujukan) +
  11 ekspresi (celebrating, concerned, confident, confused, explaining, greeting, happy, listening,
  neutral, surprised, thinking).
- `../../public/character/fullbody/` versi WEBP 1200 px untuk web.
- `pratinjau-12-fullbody.jpg` lembar pratinjau.
- `sumber/gabung-fullbody.py` cara membuat ulang.

## Cara dibuat
Gambar ekspresi 1024 px (`reference/ekspresi-2026-12-21/`) terpotong di paha. Kaki dan sepatu putih
diambil dari gambar rujukan full body, diskalakan sama dengan ekspresi `explaining` (patokan ikat
pinggang), lalu disambung di bawah ekspresi dengan pudar 60 px. Bayangan lantai dibuang.
Ekspresi lain memakai skala dan tinggi yang sama karena satu framing.

    pip install pillow numpy scipy
    python3 sumber/gabung-fullbody.py <rujukan-fullbody.png> x <folder-keluar> reference/ekspresi-2026-12-21/*.jpg

## Batas
- Kaki selalu pose berdiri yang sama (dari rujukan). Gerak kaki (jalan, lompat sungguhan) butuh model 3D
  ber-rig atau gambar baru.
- Tangan yang terpotong di tepi bawah gambar ekspresi ikut memudar di sambungan.
- Ekspresi wajah tetap 11 gambar 2D; model 3D Meshy belum punya ekspresi wajah (perlu blendshape).
