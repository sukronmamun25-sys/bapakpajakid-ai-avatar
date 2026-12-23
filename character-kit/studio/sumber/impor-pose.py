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
lab, n = ndimage.label(d < 22)
tepi = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
fg = ~np.isin(lab, list(tepi))
# lubang latar yang tertutup (sela lengan): komponen besar yang warnanya sangat dekat latar
lab2, n2 = ndimage.label(d < 10)
for i, sz in enumerate(ndimage.sum(d < 10, lab2, range(1, n2 + 1)), 1):
    if sz > 1500: fg[lab2 == i] = False
# bayangan lantai: abu-abu tak berwarna, lebih gelap dari latar, di 25% bawah gambar
sat = a.max(-1) - a.min(-1); terang = a.mean(-1); bgt = bg.mean()
bayang = (sat < 18) & (terang < bgt - 4) & (terang > bgt - 110)
bayang[: int(a.shape[0] * 0.75)] = False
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
