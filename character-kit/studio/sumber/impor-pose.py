# Impor pose baru dari Gemini: potong latar, beri tepi putih stiker, simpan ke aset/pose, perbarui katalog + lembar aset.
# Pakai: python3 sumber/impor-pose.py <gambar.jpg/png> <nama>   (nama dari prompt/pose-aksi.md, mis. menunjuk)
import os, sys, subprocess
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umum import STUDIO, folder
src, nama = sys.argv[1], sys.argv[2].strip().lower().replace(' ', '-')
im = Image.open(src).convert('RGB'); a = np.asarray(im).astype(np.int16)
border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]); bg = np.median(border, axis=0)
d = np.sqrt(((a - bg) ** 2).sum(-1))
# latar Gemini abu netral (R=B). Kulit, celana krem, dan sepatu putih bernada hangat (R > B), bayangan lantai netral.
# Jadi: beda warna jelas ATAU sedikit beda tapi hangat = tokoh. Sepatu putih tidak ikut terhapus bersama bayangan.
hangat = (a[..., 0] - a[..., 2]) - (bg[0] - bg[2])
fg0 = (d >= 22) | ((hangat >= 4) & (d >= 5))
lab, n = ndimage.label(~fg0)
tepi = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
fg = ~np.isin(lab, list(tepi))          # lubang kecil di dalam tokoh (kilau sepatu, kemeja) ikut terisi
lab2, n2 = ndimage.label(~fg0)          # lubang besar tertutup (sela lengan/kaki) tetap latar bila warnanya latar
for i, sz in enumerate(ndimage.sum(~fg0, lab2, range(1, n2 + 1)), 1):
    if sz > 2500 and i not in tepi:
        komp = lab2 == i
        if d[komp].mean() < 8: fg[komp] = False
# bayangan lantai: netral, lebih gelap dari latar, di 30% bawah, dan tidak menempel pada bagian hangat (sepatu/celana)
terang = a.mean(-1); hangat_dekat = ndimage.binary_dilation((hangat >= 4) & (d >= 5), iterations=4)
bayang = (np.abs(hangat) < 3) & (terang < bg.mean() - 3) & (terang > bg.mean() - 120) & ~hangat_dekat
bayang[: int(a.shape[0] * 0.7)] = False
fg &= ~bayang
fg = ndimage.binary_opening(fg, iterations=2)
lab3, n3 = ndimage.label(fg)
if not n3: raise SystemExit('Tokoh tidak ditemukan. Pastikan latar polos rata.')
fg = lab3 == (np.argmax(ndimage.sum(fg, lab3, range(1, n3 + 1))) + 1)
alpha = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
rgba = im.copy(); rgba.putalpha(alpha)
garis = Image.fromarray((ndimage.binary_dilation(fg, iterations=12) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))
putih = Image.new('RGBA', im.size, (255, 255, 255, 255)); putih.putalpha(garis)
out = Image.alpha_composite(Image.alpha_composite(Image.new('RGBA', im.size, (0, 0, 0, 0)), putih), rgba)
out = out.crop(out.getbbox())
# peringatan sederhana bila kaki terpotong (tokoh menyentuh tepi bawah gambar asli)
if fg[-3:].any(): print('PERINGATAN: tokoh menyentuh tepi bawah; sepatu mungkin terpotong. Minta Gemini membuat ulang dengan ruang di bawah kaki.')
tujuan = os.path.join(folder('pose'), f'bapak-pajak_pose_{nama}.png'); out.save(tujuan)
print('Disimpan', os.path.relpath(tujuan, STUDIO), out.size)
subprocess.run([sys.executable, os.path.join(STUDIO, 'sumber/katalog.py')], check=True)
