#!/usr/bin/env python3
"""Cerita Bergambar · penyusun slide carousel Bapak Pajak ID.

Pakai:  python3 sumber/compose.py naskah-xxx.json png/
- Latar: taruh gambar Gemini di latar/latar-NN.png (NN = nomor slide, 01..10).
  Kalau belum ada, slide memakai latar sementara bertulisan "LATAR GEMINI".
- Stiker: stiker/bapak-pajak_<ekspresi>.png (dipotong dari repo bapakpajakid-ai-avatar).
- Font: hanya Hanken Grotesk (gelembung), Geist Mono (label), Bricolage (tombol CTA).
"""
import json, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1080, 1440
INK = (21, 36, 27)
JADE = (18, 107, 80)
CORAL = (243, 106, 80)
WHITE = (255, 255, 255)
PALET = {
    "ivory": {"bg": (244, 241, 232), "grid": (18, 107, 80, 15), "frame": None},
    "mint": {"bg": (228, 237, 229), "grid": (18, 107, 80, 18), "frame": None},
    "jade": {"bg": (244, 241, 232), "grid": (18, 107, 80, 15), "frame": JADE},
}


def font(name, size):
    return ImageFont.truetype(os.path.join(ROOT, "fonts", name), size)


F_BUBBLE = font("hanken-grotesk-latin-500-normal.ttf", 56)
LH = 74
F_LABEL = font("GeistMono-Regular.ttf", 24)
F_NUM = font("GeistMono-Regular.ttf", 28)
F_CTA = font("bricolage-grotesque-latin-800-normal.ttf", 46)
F_SIG = font("hanken-grotesk-latin-700-normal.ttf", 28)
F_PH = font("GeistMono-Regular.ttf", 30)


def wrap(text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if f.getlength(t) <= maxw:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def background(no, pal):
    p = os.path.join(ROOT, "latar", f"latar-{no:02d}.png")
    if os.path.exists(p):
        im = Image.open(p).convert("RGB")
        r = max(W / im.width, H / im.height)
        im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
        x, y = (im.width - W) // 2, (im.height - H) // 2
        return im.crop((x, y, x + W, y + H)).convert("RGBA"), False
    im = Image.new("RGBA", (W, H), pal["bg"] + (255,))
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for x in range(0, W, 60):
        d.line([(x, 0), (x, H)], fill=pal["grid"], width=2)
    for y in range(0, H, 60):
        d.line([(0, y), (W, y)], fill=pal["grid"], width=2)
    d.line([(0, H - 230), (W, H - 230)], fill=INK + (90,), width=4)
    im.alpha_composite(ov)
    return im, True


def bubble(d, box, lines, target):
    x0, y0, x1, y1 = box
    d.rounded_rectangle(box, radius=28, fill=WHITE, outline=INK, width=4)
    # ekor: dua garis dari tepi bawah gelembung menuju kepala tokoh
    tx, ty = target
    bx = min(max(tx, x0 + 90), x1 - 90)
    base = [(bx - 26, y1 - 2), (bx + 26, y1 - 2)]
    d.polygon([base[0], (tx, ty), base[1]], fill=WHITE)
    d.line([base[0], (tx, ty)], fill=INK, width=4)
    d.line([base[1], (tx, ty)], fill=INK, width=4)
    y = y0 + 34
    for ln in lines:
        d.text((x0 + 44, y), ln, font=F_BUBBLE, fill=INK)
        y += LH


def asisten(im, cx, bottom, h):
    """Si Asisten: siluet jade polos tanpa wajah (AI sebagai teman)."""
    d = ImageDraw.Draw(im)
    r = h * 0.17
    d.ellipse([cx - r, bottom - h, cx + r, bottom - h + 2 * r], fill=JADE)
    bw = h * 0.5
    d.rounded_rectangle([cx - bw / 2, bottom - h + 2 * r + h * 0.04, cx + bw / 2, bottom + 40],
                        radius=int(bw * 0.45), fill=JADE)


def panel(im, box, alpha=248):
    """Panel ivory lembut di belakang teks kecil supaya tidak tertimpa garis latar."""
    ov = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(ov).rounded_rectangle(box, radius=18, fill=(244, 241, 232, alpha))
    im.alpha_composite(ov)


def logo(d, x, y, s):
    k = s / 100
    P = lambda px, py: (x + px * k, y + py * k)
    d.rounded_rectangle([P(6, 8), P(94, 94)], radius=int(18 * k), fill=JADE)
    d.polygon([P(70, 8), P(96, 8), P(96, 32)], fill=(244, 241, 232))
    d.polygon([P(70, 8), P(70, 32), P(94, 32)], fill=(228, 237, 229))
    d.ellipse([P(40.5, 48.5), P(59.5, 67.5)], fill=(244, 241, 232))
    d.arc([P(27, 35), P(73, 81)], start=90, end=360, fill=(244, 241, 232), width=max(2, int(7 * k)))


def slide(s, total, pal_name, out):
    pal = PALET[pal_name]
    im, placeholder = background(s["no"], pal)
    d = ImageDraw.Draw(im)

    # gelembung (maks 2), atas ke bawah, kiri lalu kanan
    maxw = 920
    boxes, y = [], 118
    for i, text in enumerate(s["gelembung"][:2]):
        lines = wrap(text, F_BUBBLE, maxw - 88)
        bw = max(F_BUBBLE.getlength(l) for l in lines) + 88
        bh = len(lines) * LH + 60
        x0 = 56 if i == 0 else W - 56 - bw
        boxes.append(((x0, y, x0 + bw, y + bh), lines))
        y += bh + 30
    bubbles_bottom = y - 30

    # tokoh
    st = Image.open(os.path.join(ROOT, "stiker", f"bapak-pajak_{s['ekspresi']}.png"))
    cta = s.get("cta", False)
    ch = min(820, H - bubbles_bottom - 110)
    if cta:
        ch = min(ch, 640)
    sc = ch / st.height
    st = st.resize((round(st.width * sc), ch), Image.LANCZOS)
    pos = s.get("posisi", "kanan")
    sx = {"kiri": 30, "tengah": (W - st.width) // 2, "kanan": W - st.width - 30}[pos]
    sy = H - ch
    head = (sx + st.width // 2, sy + int(ch * 0.04))

    a = s.get("asisten")
    other_cx = 250 if pos != "kiri" else W - 250
    if a == "jauh":
        asisten(im, other_cx, H - 300, 170)
    elif a == "teman":
        acx = sx - 120 if pos != "kiri" else sx + st.width + 120
        asisten(im, acx, H, int(ch * 0.62))

    if placeholder and not cta:
        pcx = 260 if pos != "kiri" else W - 260
        d.text((pcx, H - 330), f"LATAR GEMINI\nSLIDE {s['no']:02d}", font=F_PH, fill=(70, 83, 75), anchor="mm", align="center")
    shadow = Image.new("RGBA", st.size, (0, 0, 0, 0))
    shadow.putalpha(st.getchannel("A").point(lambda v: int(v * 0.25)))
    shadow = shadow.filter(ImageFilter.GaussianBlur(8))
    im.alpha_composite(shadow, (sx + 8, sy + 10))
    im.alpha_composite(st, (sx, sy))

    d = ImageDraw.Draw(im)
    for box, lines in boxes:
        bubble(d, box, lines, (head[0], head[1] - 24))

    # nomor slide
    num = f"{s['no']:02d}/{total:02d}"
    nw = F_NUM.getlength(num)
    d.rounded_rectangle([W - 56 - nw - 36, 40, W - 56, 92], radius=26, fill=INK)
    d.text((W - 56 - nw - 18, 66), num, font=F_NUM, fill=(244, 241, 232), anchor="lm")

    # label ILUSTRASI di sisi yang kosong
    lab = "ILUSTRASI · @bapakpajakid"
    lx = 56 if pos != "kiri" else W - 56 - F_LABEL.getlength(lab)
    if not cta:
        lw = F_LABEL.getlength(lab)
        panel(im, (lx - 14, H - 70, lx + lw + 14, H - 24))
        d = ImageDraw.Draw(im)
        d.text((lx, H - 60), lab, font=F_LABEL, fill=INK)

    if cta:
        panel(im, (36, H - 300, 470, H - 70))
        d = ImageDraw.Draw(im)
        bx0, by0 = 56, H - 420
        label = "KOMEN AKADEMI"
        bw = F_CTA.getlength(label) + 80
        d.rounded_rectangle([bx0, by0, bx0 + bw, by0 + 96], radius=48, fill=CORAL, outline=INK, width=4)
        d.text((bx0 + 40, by0 + 48), label, font=F_CTA, fill=INK, anchor="lm")
        logo(d, 56, H - 270, 84)
        d.text((156, H - 250), "@bapakpajakid", font=F_LABEL, fill=INK)
        d.text((156, H - 214), "bapakpajak.id", font=F_LABEL, fill=INK)
        d.text((56, H - 140), "Paham Aturannya,", font=F_SIG, fill=JADE)
        d.text((56, H - 104), "Tepat Praktiknya.", font=F_SIG, fill=JADE)

    if pal["frame"]:
        fr = ImageDraw.Draw(im)
        fr.rectangle([0, 0, W - 1, H - 1], outline=pal["frame"], width=40)

    im.convert("RGB").save(out, optimize=True)
    return placeholder


def main():
    spec = json.load(open(sys.argv[1]))
    outdir = sys.argv[2]
    os.makedirs(outdir, exist_ok=True)
    total = len(spec["slide"])
    ph = 0
    for s in spec["slide"]:
        for g in s["gelembung"]:
            if len(g.split()) > 22:
                print(f"PERINGATAN slide {s['no']}: gelembung >22 kata")
        if sum(len(g.split()) for g in s["gelembung"]) > 35:
            print(f"PERINGATAN slide {s['no']}: >35 kata")
        out = os.path.join(outdir, f"{spec['id']}-{s['no']:02d}.png")
        ph += slide(s, total, spec.get("palet", "ivory"), out)
        print(out)
    if ph:
        print(f"{ph} slide masih memakai latar sementara (taruh latar/latar-NN.png)")


if __name__ == "__main__":
    main()
