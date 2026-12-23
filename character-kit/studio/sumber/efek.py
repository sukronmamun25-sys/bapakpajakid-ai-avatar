# 12 efek kepala Bapak Pajak, digambar kode (gratis, milik sendiri). Pakai: python3 efek.py <folder-out>
# Gaya rumah: garis tinta #15241B tebal, isi jade/koral/kuning/putih. 400x400 PNG transparan, digambar 4x lalu diperkecil.
import sys, os, math
from PIL import Image, ImageDraw
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
INK, JADE, KORAL, KUNING, PUTIH, BIRU, MINT = (21,36,27), (18,107,80), (243,106,80), (255,200,61), (255,255,255), (120,190,230), (228,237,229)
S = 4; N = 400 * S; LW = 14 * S
def kanvas(): im = Image.new('RGBA', (N, N), (0,0,0,0)); return im, ImageDraw.Draw(im)
def simpan(im, nama): im.resize((400, 400), Image.LANCZOS).save(os.path.join(OUT, nama + '.png')); print(nama)
def p(x, y): return (x*S, y*S)
def poly(d, pts, fill): d.polygon([p(*q) for q in pts], fill=fill, outline=INK, width=LW)
def garis(d, a, b, w=LW, fill=INK): d.line([p(*a), p(*b)], fill=fill, width=w, joint='curve'); [d.ellipse((p(*c)[0]-w/2, p(*c)[1]-w/2, p(*c)[0]+w/2, p(*c)[1]+w/2), fill=fill) for c in (a, b)]
def lingkar(d, cx, cy, r, fill, w=LW): d.ellipse((p(cx-r, cy-r)+p(cx+r, cy+r)), fill=fill, outline=INK, width=w)
def busur(d, cx, cy, r, a0, a1, w=LW, fill=INK, langkah=24):
    pts = [(cx + r*math.cos(math.radians(a0 + (a1-a0)*i/langkah)), cy + r*math.sin(math.radians(a0 + (a1-a0)*i/langkah))) for i in range(langkah+1)]
    for a, b in zip(pts, pts[1:]): garis(d, a, b, w, fill)
def tanya(d, cx, cy, sc, fill):
    # tanda tanya tebal: kait + batang + titik
    busur(d, cx, cy - 30*sc, 34*sc, 200, 400, int(LW*2.6*sc), INK); busur(d, cx, cy - 30*sc, 34*sc, 200, 400, int(LW*1.2*sc), fill)
    garis(d, (cx + 2*sc, cy + 4*sc), (cx, cy + 26*sc), int(LW*2.6*sc), INK); garis(d, (cx + 2*sc, cy + 4*sc), (cx, cy + 26*sc), int(LW*1.2*sc), fill)
    lingkar(d, cx, cy + 66*sc, 20*sc, fill)
def bintang(d, cx, cy, r, fill):
    pts = []
    for i in range(8):
        rr = r if i % 2 == 0 else r*0.42; a = math.radians(-90 + i*45); pts.append((cx + rr*math.cos(a), cy + rr*math.sin(a)))
    poly(d, pts, fill)

# 1 tanya: dua tanda tanya (bingung)
im, d = kanvas(); tanya(d, 150, 200, 1.5, JADE); tanya(d, 285, 150, 1.0, KORAL); simpan(im, 'tanya')
# 2 seru: dua tanda seru (kaget/penting)
im, d = kanvas()
for cx, cy, s, f in [(160, 190, 1.4, KORAL), (280, 160, 1.0, KUNING)]:
    poly(d, [(cx-32*s, cy-100*s), (cx+32*s, cy-100*s), (cx+18*s, cy+18*s), (cx-18*s, cy+18*s)], f); lingkar(d, cx, cy+56*s, 24*s, f)
simpan(im, 'seru')
# 3 keringat: tetes biru
im, d = kanvas()
for cx, cy, s in [(180, 200, 1.5), (290, 120, 0.9)]:
    pts = [(cx + 60*s*math.cos(math.radians(a)), cy + 60*s*math.sin(math.radians(a))) for a in range(-30, 211, 10)] + [(cx, cy - 120*s)]
    poly(d, pts, BIRU); garis(d, (cx - 26*s, cy - 4*s), (cx - 32*s, cy + 22*s), int(LW*0.8), PUTIH)
simpan(im, 'keringat')
# 4 bintang: kilau senang
im, d = kanvas(); bintang(d, 150, 180, 110, KUNING); bintang(d, 300, 110, 60, JADE); bintang(d, 300, 300, 45, KORAL); simpan(im, 'bintang')
# 5 lampu: ide
im, d = kanvas()
for i, a in enumerate(range(-160, -10, 30)):
    r0, r1 = 135, 185; garis(d, (200 + r0*math.cos(math.radians(a)), 180 + r0*math.sin(math.radians(a))), (200 + r1*math.cos(math.radians(a)), 180 + r1*math.sin(math.radians(a))))
lingkar(d, 200, 180, 95, KUNING)
d.rounded_rectangle(p(160, 262) + p(240, 330), 10*S, fill=(200, 200, 190), outline=INK, width=LW)
garis(d, (165, 288), (235, 288), int(LW*0.7)); garis(d, (165, 310), (235, 310), int(LW*0.7))
busur(d, 185, 165, 40, 190, 260, int(LW*0.9), PUTIH)
simpan(im, 'lampu')
# 6 kaget: tiga garis memancar
im, d = kanvas()
for (a, b) in [((90, 260), (40, 200)), ((180, 210), (160, 110)), ((270, 260), (330, 190))]:
    garis(d, a, b, int(LW*1.6))
simpan(im, 'kaget')
# 7 pusing: spiral
im, d = kanvas()
pts = [(200 + (12 + 7.5*t)*math.cos(t), 200 + (12 + 7.5*t)*math.sin(t)) for t in [i*0.2 for i in range(0, 110)]]
for a, b in zip(pts, pts[1:]): garis(d, a, b, int(LW*1.1))
simpan(im, 'pusing')
# 8 centang: lingkaran jade + centang putih
im, d = kanvas(); lingkar(d, 200, 200, 150, JADE); garis(d, (130, 205), (180, 255), int(LW*2.2), PUTIH); garis(d, (180, 255), (275, 150), int(LW*2.2), PUTIH); simpan(im, 'centang')
# 9 musik: dua not
im, d = kanvas()
for (x, y, s, f) in [(150, 270, 1.2, JADE), (290, 200, 0.9, KORAL)]:
    d.ellipse(p(x - 38*s, y - 26*s) + p(x + 22*s, y + 26*s), fill=f, outline=INK, width=LW)
    garis(d, (x + 18*s, y - 5*s), (x + 18*s, y - 150*s)); poly(d, [(x + 18*s, y - 155*s), (x + 70*s, y - 120*s), (x + 70*s, y - 95*s), (x + 18*s, y - 125*s)], f)
simpan(im, 'musik')
# 10 zzz: ngantuk/bosan
im, d = kanvas()
for (x, y, s) in [(90, 300, 1.3), (200, 200, 1.0), (290, 120, 0.75)]:
    pts = [(x - 40*s, y - 40*s), (x + 40*s, y - 40*s), (x - 40*s, y + 40*s), (x + 40*s, y + 40*s)]
    garis(d, pts[0], pts[1], int(LW*1.4*s)); garis(d, pts[1], pts[2], int(LW*1.4*s)); garis(d, pts[2], pts[3], int(LW*1.4*s))
simpan(im, 'zzz')
# 11 hati: lega/suka
im, d = kanvas()
def hati(cx, cy, s, f):
    pts = []
    for i in range(0, 361, 6):
        t = math.radians(i); x = 16*math.sin(t)**3; y = -(13*math.cos(t) - 5*math.cos(2*t) - 2*math.cos(3*t) - math.cos(4*t))
        pts.append((cx + x*s, cy + y*s))
    poly(d, pts, f)
hati(170, 220, 8.5, KORAL); hati(305, 120, 4.5, JADE); simpan(im, 'hati')
# 12 kesal: urat marah (empat siku)
im, d = kanvas()
for sx, sy in [(-1, -1), (1, -1), (-1, 1), (1, 1)]:
    c = (200 + sx*30, 200 + sy*30); garis(d, (c[0] + sx*60, c[1]), c, int(LW*2.2), KORAL); garis(d, c, (c[0], c[1] + sy*60), int(LW*2.2), KORAL)
simpan(im, 'kesal')
