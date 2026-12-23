# Gemini kadang salah menulis badge "Bapak Pajak" (mis. "Bepak Pajck"). Skrip ini menempel badge yang benar dari gambar lain
# ke posisi badge yang salah, sebelum diimpor. Pakai: python3 sumber/perbaiki-badge.py <gambar-salah> <gambar-badge-benar> <keluaran>
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
def cari_badge(a):
    h, w, _ = a.shape
    hijau = (a[..., 1] > a[..., 0] + 15) & (a[..., 1] < 140)
    cand = (a.min(-1) > 200); cand[:int(h * .2)] = False; cand[int(h * .45):] = False
    lab, n = ndimage.label(cand); best = None
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() < 300: continue
        ring = ndimage.binary_dilation(m, iterations=10) & ~ndimage.binary_dilation(m, iterations=3)
        g = hijau[ring].mean(); ys, xs = np.where(m)
        if g > 0.5 and (best is None or g > best[0]): best = (g, (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    if not best: raise SystemExit('Badge tidak ditemukan.')
    return best[1]
salah, benar, out = sys.argv[1:4]
A = Image.open(salah).convert('RGB'); B = Image.open(benar).convert('RGB')
ba, bb = cari_badge(np.asarray(A).astype(int)), cari_badge(np.asarray(B).astype(int))
P = 7  # sertakan bingkai hijau badge
kotak_a = (ba[0] - P, ba[1] - P, ba[2] + P, ba[3] + P); kotak_b = (bb[0] - P, bb[1] - P, bb[2] + P, bb[3] + P)
tempel = B.crop(kotak_b).resize((kotak_a[2] - kotak_a[0], kotak_a[3] - kotak_a[1]), Image.LANCZOS)
masker = Image.new('L', tempel.size, 0); m = np.zeros((tempel.height, tempel.width), np.uint8); m[3:-3, 3:-3] = 255
masker = Image.fromarray(m).filter(ImageFilter.GaussianBlur(2))
A.paste(tempel, kotak_a[:2], masker); A.save(out, quality=95); print('Badge diganti', out, kotak_a)
