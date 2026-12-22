import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB'); a = np.asarray(im).astype(np.int16)
# background colour estimated from border
border = np.concatenate([a[0], a[-1], a[:,0], a[:,-1]])
bg = np.median(border, axis=0)
d = np.sqrt(((a - bg)**2).sum(-1))
cand = d < 22
lab, n = ndimage.label(cand)
edge_labels = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:,0], lab[:,-1]]))) - {0}
mask_bg = np.isin(lab, list(edge_labels))
# enclosed bg holes: large components very close to bg colour (tighter)
tight = d < 12
lab2, n2 = ndimage.label(tight)
sizes = ndimage.sum(tight, lab2, range(1, n2+1))
for i, s in enumerate(sizes, 1):
    if s > 1500:
        comp = lab2 == i
        # hole if mean b-channel warmth like bg (bg is warm: R-B ~18)
        mean = a[comp].mean(0)
        if (mean[0]-mean[2]) > 10: mask_bg |= comp
fg = ~mask_bg
fg = ndimage.binary_opening(fg, iterations=2)
lab3, n3 = ndimage.label(fg)
if n3:
    sizes3 = ndimage.sum(fg, lab3, range(1, n3+1)); fg = lab3 == (np.argmax(sizes3)+1)
fg = ndimage.binary_fill_holes(fg) if False else fg
alpha = Image.fromarray((fg*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
rgba = im.copy(); rgba.putalpha(alpha)
# white sticker outline
W = 12
dil = ndimage.binary_dilation(fg, iterations=W)
outline = Image.fromarray((dil*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))
pad = 0
canvas = Image.new('RGBA', im.size, (0,0,0,0))
white = Image.new('RGBA', im.size, (255,255,255,255)); white.putalpha(outline)
canvas = Image.alpha_composite(canvas, white)
canvas = Image.alpha_composite(canvas, rgba)
bbox = canvas.getbbox(); ys=np.where(fg.any(1))[0]; canvas = canvas.crop((bbox[0],bbox[1],bbox[2],min(bbox[3],ys.max()+1)))
canvas.save(dst)
print(dst, canvas.size)
