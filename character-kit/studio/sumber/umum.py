# Bagian bersama Studio Karakter: jalur folder, font, warna.
import os, json
STUDIO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INK, JADE, KORAL, IVORY, MINT, ISI, PUTIH, MALAM, KUNING = (21,36,27), (18,107,80), (243,106,80), (244,241,232), (228,237,229), (70,83,75), (255,255,255), (21,36,27), (255,200,61)
def folder(kat):
    cfg = json.load(open(os.path.join(STUDIO, 'sumber.json')))
    for c in cfg.get(kat, []):
        p = os.path.normpath(os.path.join(STUDIO, c))
        if os.path.isdir(p): return p
    return None
_fc = {}
def font(nama, ukuran):
    from PIL import ImageFont
    k = (nama, ukuran)
    if k not in _fc:
        file = {'judul': 'bricolage-grotesque-latin-800-normal.ttf', 'tebal': 'hanken-grotesk-latin-700-normal.ttf',
                'isi': 'hanken-grotesk-latin-500-normal.ttf', 'mono': 'GeistMono-Regular.ttf'}[nama]
        _fc[k] = ImageFont.truetype(os.path.join(folder('fonts'), file), ukuran)
    return _fc[k]
def katalog():
    p = os.path.join(STUDIO, 'aset.json')
    if not os.path.exists(p): raise SystemExit('aset.json belum ada. Jalankan: python3 sumber/katalog.py')
    return json.load(open(p))
