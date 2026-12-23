# Katalog aset satu pintu: memindai folder di sumber.json, menghitung titik kepala tiap gambar karakter,
# lalu menulis aset.json + lembar-aset.png. Jalankan ulang setiap ada aset baru.
# Pakai: python3 sumber/katalog.py
import os, sys, json, glob, datetime
HARI = lambda: datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).date()  # WIB
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umum import *

def kepala(im):
    """Titik kepala dari kanal alfa: atas kepala, pusat x, tinggi kepala (sampai leher). Hasil dalam pecahan ukuran gambar."""
    a = np.asarray(im.getchannel('A')) > 128
    h, w = a.shape; rows = np.where(a.any(1))[0]; top = rows.min()
    lebar = a.sum(1)
    # kepala: baris terlebar dalam 14% teratas tinggi badan; leher: baris tersempit setelahnya (sebelum bahu)
    tinggi = rows.max() - top
    zona = lebar[top: top + int(tinggi * 0.14)]; telinga = top + int(np.argmax(zona))
    zona2 = lebar[telinga: telinga + int(tinggi * 0.12)]; leher = telinga + int(np.argmin(zona2))
    cols = np.where(a[telinga])[0]; cx = (cols.min() + cols.max()) / 2
    return {'x': round(cx / w, 4), 'atas': round(top / h, 4), 'leher': round(leher / h, 4), 'lebar': round((cols.max() - cols.min()) / w, 4)}

def nama_dari(fp, kat):
    n = os.path.basename(fp).rsplit('.', 1)[0]
    for pre in ('bapak-pajak_fullbody_', 'bapak-pajak_pose_', 'bapak-pajak_'): n = n.replace(pre, '')
    return n

def pindai():
    kat = {}
    for k in ('setengah', 'fullbody', 'pose'):
        d = folder(k); kat[k] = []
        if not d: continue
        for fp in sorted(glob.glob(d + '/*.png')):
            im = Image.open(fp).convert('RGBA')
            kat[k].append({'id': f'{k}:{nama_dari(fp, k)}', 'nama': nama_dari(fp, k), 'file': os.path.relpath(fp, STUDIO),
                           'ukuran': list(im.size), 'kepala': kepala(im)})
    for k, pola in (('efek', '*.png'), ('properti', '*.png'), ('latar', '*.png'), ('sfx', '*.wav')):
        d = folder(k); kat[k] = []
        if not d: continue
        for fp in sorted(glob.glob(os.path.join(d, pola))):
            kat[k].append({'id': f'{k}:{nama_dari(fp, k)}', 'nama': nama_dari(fp, k), 'file': os.path.relpath(fp, STUDIO)})
    # latar: tempel catatan ruang kosong dari INDEX.md pustaka latar
    idx = os.path.join(folder('latar') or '', 'INDEX.md')
    if os.path.exists(idx):
        for line in open(idx):
            if line.startswith('| ') and '.png' in line:
                sel = [c.strip() for c in line.strip().strip('|').split('|')]
                for it in kat['latar']:
                    if it['nama'] + '.png' == sel[0]: it.update({'adegan': sel[1], 'ruang_kosong': sel[3].lower(), 'cocok': sel[4]})
    return kat

BELUM = {'pose': ['menunjuk', 'presentasi', 'ngetik-laptop', 'pegang-hp', 'pegang-dokumen', 'duduk', 'jalan', 'jempol', 'tepuk-jidat', 'tunjuk-kamera'],
         'properti': ['laptop', 'kalkulator', 'hp-chat', 'amplop-thr', 'map-spt', 'kalender']}

def lembar(kat, out):
    W, CW = 1440, 170
    im = Image.new('RGB', (W, 6000), IVORY); d = ImageDraw.Draw(im)
    d.text((60, 50), 'Stok aset karakter Bapak Pajak', font=font('judul', 56), fill=INK)
    tot = sum(len(v) for v in kat.values())
    d.text((60, 122), f'KATALOG STUDIO KARAKTER · {tot} ASET · DIPERBARUI {HARI():%d-%m-%Y}', font=font('mono', 22), fill=JADE)
    y = 190
    def baris(judul, items, tinggi, pakai_nama=True, kotak=False):
        nonlocal y
        d.text((60, y), judul, font=font('tebal', 30), fill=JADE); y += 50; x = 60
        for it in items:
            if x + CW > W - 40: x = 60; y += tinggi + 50
            g = Image.open(os.path.join(STUDIO, it['file'])).convert('RGBA'); g.thumbnail((CW - 14, tinggi))
            if kotak: d.rounded_rectangle((x + 4, y, x + CW - 4, y + tinggi), 12, fill=PUTIH, outline=INK, width=2)
            im.paste(g, (x + (CW - g.width) // 2, y + (tinggi - g.height if not kotak else (tinggi - g.height) // 2)), g)
            lb = it['nama'] if len(it['nama']) <= 17 else it['nama'][:16] + '…'; f = font('mono', 20 if len(lb) < 14 else 15)
            d.text((x + CW // 2, y + tinggi + 8), lb, font=f, fill=INK, anchor='ma'); x += CW
        y += tinggi + 64
    def kosong(judul, nama):
        nonlocal y
        d.text((60, y), judul, font=font('tebal', 30), fill=KORAL); y += 50; x = 60
        for n in nama:
            if x + CW > W - 40: x = 60; y += 110
            d.rounded_rectangle((x + 6, y, x + CW - 6, y + 80), 14, outline=KORAL, width=3)
            f = font('mono', 18 if len(n) < 14 else 14); d.text((x + CW // 2, y + 40), n, font=f, fill=INK, anchor='mm'); x += CW
        y += 120
    baris(f"Ekspresi setengah badan ({len(kat['setengah'])})", kat['setengah'], 210)
    baris(f"Full body sepatu putih ({len(kat['fullbody'])})", kat['fullbody'], 300)
    if kat['pose']: baris(f"Pose aksi ({len(kat['pose'])})", kat['pose'], 300)
    sisa = [n for n in BELUM['pose'] if n not in {p['nama'] for p in kat['pose']}]
    if sisa: kosong(f'Pose aksi belum ada ({len(sisa)}) · buat di Gemini, lihat prompt/pose-aksi.md', sisa)
    baris(f"Efek kepala ({len(kat['efek'])})", kat['efek'], 120, kotak=True)
    if kat['latar']: baris(f"Latar garis ({len(kat['latar'])})", kat['latar'], 200)
    if kat['properti']: baris(f"Properti ({len(kat['properti'])})", kat['properti'], 120, kotak=True)
    sisa = [n for n in BELUM['properti'] if n not in {p['nama'] for p in kat['properti']}]
    if sisa: kosong(f'Properti belum ada ({len(sisa)})', sisa)
    d.text((60, y), 'SFX: ' + ', '.join(s['nama'] for s in kat['sfx']) + ('  (jalankan sumber/sfx.sh bila kosong)' if not kat['sfx'] else ''), font=font('mono', 22), fill=ISI)
    im.crop((0, 0, W, y + 60)).save(out)

if __name__ == '__main__':
    kat = pindai()
    json.dump({'diperbarui': f'{HARI()}', 'catatan': 'Dibuat otomatis oleh sumber/katalog.py. Jangan diedit tangan.', **kat},
              open(os.path.join(STUDIO, 'aset.json'), 'w'), indent=1, ensure_ascii=False)
    lembar(kat, os.path.join(STUDIO, 'lembar-aset.png'))
    print({k: len(v) for k, v in kat.items()})
