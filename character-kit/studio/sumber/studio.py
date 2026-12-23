# Studio Karakter Bapak Pajak: satu naskah JSON -> cek kejanggalan -> storyboard ber-SFX -> moodboard bergambar -> video MP4.
# Pakai:
#   python3 sumber/studio.py cek        naskah/<file>.json
#   python3 sumber/studio.py storyboard naskah/<file>.json   (storyboard.md + moodboard.png + laporan-cek.md)
#   python3 sumber/studio.py render     naskah/<file>.json   (video.mp4, berhenti bila cek merah kecuali --paksa)
#   python3 sumber/studio.py semua      naskah/<file>.json
# Hasil di hasil/<idKonten>/. Gratis: Python (Pillow, numpy) + ffmpeg.
import os, sys, json, math, subprocess, textwrap, shutil
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umum import *

W, H, FPS = 1080, 1920, 30
PITA = 560            # tinggi pita teks atas; latar mulai di sini
AMAN_BAWAH = 1540     # di bawah ini tertutup tombol & caption Reels/TikTok
M = 64                # margin teks
POS_X = {'kiri': 300, 'tengah': 540, 'kanan': 780}
SFX_MENONJOL = {'hit', 'whoosh', 'rise', 'boing', 'turun', 'ding'}

# ---------- aset
KAT = None
def kat():
    global KAT
    if KAT is None: KAT = katalog()
    return KAT
def cari(kategori, nama):
    for it in kat().get(kategori, []):
        if it['nama'] == nama: return it
    return None
_img = {}
def gambar(rel):
    if rel not in _img: _img[rel] = Image.open(os.path.join(STUDIO, rel)).convert('RGBA')
    return _img[rel]
_sk = {}
def tokoh(badan, eks, kepala_px):
    """Gambar tokoh diskalakan supaya tinggi kepala = kepala_px (ganti ekspresi tidak mengubah ukuran)."""
    k = (badan, eks, kepala_px)
    if k not in _sk:
        it = cari(badan, eks)
        im = gambar(it['file']); kp = it['kepala']
        s = kepala_px / ((kp['leher'] - kp['atas']) * im.height)
        im2 = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS)
        a = im2.getchannel('A').getbbox()
        _sk[k] = (im2, kp['x'] * im2.width, kp['atas'] * im2.height, a[3], kp['lebar'] * im2.width)
    return _sk[k]
UKURAN = {'fullbody': (205, 1885), 'pose': (205, 1885), 'setengah': (290, 1920)}  # (tinggi kepala px, garis kaki)

# ---------- matematika gerak
def cl(x, a=0., b=1.): return max(a, min(b, x))
def eo(x): x = cl(x); return 1 - (1 - x) ** 3
def back(x): x = cl(x); c1 = 1.7; return 1 + (c1 + 1) * (x - 1) ** 3 + c1 * (x - 1) ** 2
def prog(t, a, d): return cl((t - a) / d)

# ---------- naskah
def muat(p):
    n = json.load(open(p)); t = 0.0
    for i, a in enumerate(n['adegan']):
        a['no'] = i + 1; a['mulai'] = round(t, 2); t += a['durasi']
        a.setdefault('badan', 'fullbody'); a.setdefault('posisi', 'kanan'); a.setdefault('latar', 'polos')
        a.setdefault('ekspresi', [[0, 'neutral']]); a.setdefault('aksi', []); a.setdefault('efek', []); a.setdefault('sfx', [])
        a.setdefault('kamera', 'diam')
        if isinstance(a['ekspresi'], str): a['ekspresi'] = [[0, a['ekspresi']]]
    n['total'] = round(t, 2); n['_file'] = p
    return n
def folder_hasil(n):
    d = os.path.join(STUDIO, 'hasil', n['idKonten']); os.makedirs(d, exist_ok=True); return d

# ---------- teks
def bungkus(d, teks, f, lebar):
    kata, baris, cur = teks.split(), [], ''
    for k in kata:
        c = (cur + ' ' + k).strip()
        if d.textlength(c, font=f) <= lebar or not cur: cur = c
        else: baris.append(cur); cur = k
    if cur: baris.append(cur)
    return baris
def jumlah_kata(a): return sum(len(str(a.get(k, '')).split()) for k in ('judul', 'sorot', 'gelembung')) + sum(len(r.split()) for r in a.get('kartu', {}).get('baris', []))

# ---------- tata letak (dipakai render & cek)
def tata(a, t_lokal=None):
    """Hitung kotak tiap unsur adegan: tokoh, kepala, gelembung, efek, kartu, teks."""
    d = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    L = {}
    f1 = font('judul', 76); y = 200
    jb = bungkus(d, a.get('judul', ''), f1, W - 2 * M) if a.get('judul') else []
    L['judul'] = (jb, y); y += 92 * len(jb)
    if a.get('sorot'):
        fs = font('judul', 76); L['sorot'] = (a['sorot'], y + 6); y += 110
    if a.get('cta'): L['cta'] = (y + 14, y + 134); y += 150
    L['pita_bawah'] = y
    # tokoh (pakai ekspresi pertama untuk tata letak)
    eks = a['ekspresi'][0][1]
    if cari(a['badan'], eks):
        kp, kaki = UKURAN[a['badan']]
        im, hx, ht, bawah, hw = tokoh(a['badan'], eks, kp)
        x0 = POS_X[a['posisi']] - hx; y0 = kaki - bawah if a['badan'] != 'setengah' else H - im.height
        L['tokoh'] = (x0, y0, x0 + im.width, y0 + im.height)
        L['kepala'] = (x0 + hx - hw / 2, y0 + ht, x0 + hx + hw / 2, y0 + ht + kp)
    if a.get('gelembung') and 'kepala' in L:
        fb = font('isi', 44); bb = bungkus(d, a['gelembung'], fb, 520)
        bw = max(d.textlength(b, font=fb) for b in bb) + 64; bh = 58 * len(bb) + 44
        kx0, ky0, kx1, ky1 = L['kepala']; kcx = (kx0 + kx1) / 2
        atas = max(L['pita_bawah'] + 24, PITA + 24)
        if ky0 - bh - 70 >= atas:   # muat di atas kepala
            by = ky0 - bh - 70
            bx = kcx - bw - 10 if a['posisi'] != 'kiri' else kcx + 10
            if a['posisi'] == 'tengah': bx = kcx - bw / 2
            ekor = (kcx, ky0 + 10)
        else:                        # tidak muat: taruh di samping kepala, ekor ke pipi
            by = max(atas, ky0 - 20)
            bx = kx0 - bw - 40 if a['posisi'] != 'kiri' else kx1 + 40
            ekor = (kx0 + 10, ky0 + (ky1 - ky0) * 0.55) if a['posisi'] != 'kiri' else (kx1 - 10, ky0 + (ky1 - ky0) * 0.55)
        bx = cl(bx, M, W - M - bw)
        L['gelembung'] = (bb, (bx, by, bx + bw, by + bh), ekor)
    if a.get('kartu'):
        k = a['kartu']; fk = font('mono', 40); rows = k['baris']
        kw = max([d.textlength(r, font=fk) for r in rows] + [d.textlength(k.get('label', ''), font=font('mono', 26))]) + 80
        kh = 70 + 62 * len(rows) + 30
        kx = M if a['posisi'] != 'kiri' else W - M - kw
        ky = max(L['pita_bawah'] + 40, PITA + 60)
        if 'gelembung' in L and a['posisi'] != 'kiri': ky = max(ky, L['gelembung'][1][3] + 40)
        L['kartu'] = (kx, ky, kx + kw, ky + kh)
    if 'kepala' in L:
        kx0, ky0, kx1, ky1 = L['kepala']; s = (ky1 - ky0) * 0.95
        sisi_luar = 'kiri' if a['posisi'] == 'kanan' else 'kanan'
        lawan = [L['gelembung'][1]] if 'gelembung' in L else []
        if 'kartu' in L: lawan.append(L['kartu'])
        if lawan:  # efek di sisi yang tidak dipakai gelembung/kartu
            sisi_luar = 'kanan' if any(b[0] < kx0 for b in lawan) else 'kiri'
        ex = kx0 - s * 0.7 if sisi_luar == 'kiri' else kx1 - s * 0.3
        ex = cl(ex, 8, W - 8 - s)
        L['efek'] = (ex, ky0 - s * 0.55, ex + s, ky0 + s * 0.45)
    return L

def tumpang(a, b):
    return not (a[2] <= b[0] or b[2] <= a[0] or a[3] <= b[1] or b[3] <= a[1])

# ---------- CEK KEJANGGALAN
def cek(n):
    hasil = []  # (tingkat, adegan, pesan)   tingkat: MERAH (wajib perbaiki), KUNING (lihat lagi), HIJAU
    def lapor(tk, no, ps): hasil.append((tk, no, ps))
    if not (15 <= n['total'] <= 60): lapor('KUNING', '-', f"Durasi total {n['total']} dtk di luar 15-60 dtk.")
    if n['adegan'][0]['durasi'] > 3.5: lapor('KUNING', 1, 'Hook lebih dari 3,5 dtk; penonton Reels memutuskan di 1-3 dtk pertama.')
    if not n['adegan'][-1].get('cta'): lapor('MERAH', len(n['adegan']), 'Adegan terakhir belum punya CTA (bawaan: Komen AKADEMI).')
    for k in n.get('klaim', []):
        if k.get('status') != 'SESUAI': lapor('MERAH', '-', f"Klaim {k['id']} status {k.get('status')}: cek ke sumber dulu ({k.get('sumber','?')}).")
    semua_sfx = []
    eks_seq = []
    for a in n['adegan']:
        no = a['no']
        # aset ada?
        for _, e in a['ekspresi']:
            if not cari(a['badan'], e): lapor('MERAH', no, f"Ekspresi '{e}' tidak ada di katalog {a['badan']}. Pilihan: {', '.join(i['nama'] for i in kat()[a['badan']])}.")
        if a['latar'] not in ('polos', 'malam') and not cari('latar', a['latar']): lapor('MERAH', no, f"Latar '{a['latar']}' tidak ada di pustaka.")
        for e, _ in a['efek']:
            if not cari('efek', e): lapor('MERAH', no, f"Efek '{e}' tidak ada. Pilihan: {', '.join(i['nama'] for i in kat()['efek'])}.")
        for s, ts in a['sfx']:
            if not cari('sfx', s): lapor('MERAH', no, f"SFX '{s}' tidak ada. Pilihan: {', '.join(i['nama'] for i in kat()['sfx'] if i['nama']!='bed')}.")
            if ts > a['durasi']: lapor('MERAH', no, f"SFX '{s}' di {ts} dtk melewati durasi adegan.")
            semua_sfx.append((a['mulai'] + ts, s))
        for e, ts in a['efek'] + [(x[0], x[1]) for x in a['aksi']]:
            if ts > a['durasi'] - 0.3: lapor('KUNING', no, f"'{e}' muncul di {ts} dtk, terlalu dekat akhir adegan (tidak sempat terlihat).")
        # hukum durasi teks
        kw = jumlah_kata(a); perlu = max(1.2, 0.35 * kw + 0.6)
        if a['durasi'] < perlu: lapor('MERAH', no, f"Teks {kw} kata butuh minimal {perlu:.1f} dtk, adegan hanya {a['durasi']} dtk.")
        if a.get('vo') and len(a['vo'].split()) / 2.3 > a['durasi'] + 0.3: lapor('KUNING', no, f"VO {len(a['vo'].split())} kata butuh sekitar {len(a['vo'].split())/2.3:.1f} dtk, adegan {a['durasi']} dtk; persingkat VO atau panjangkan adegan.")
        if not a['sfx']: lapor('KUNING', no, 'Adegan tanpa SFX; tambah minimal satu tag (mis. pop saat gelembung muncul).')
        # tata letak
        if not all(cari(a['badan'], e) for _, e in a['ekspresi']): continue
        L = tata(a)
        if len(L['judul'][0]) > 2: lapor('MERAH', no, f"Judul jadi {len(L['judul'][0])} baris; maksimal 2. Persingkat.")
        if L['pita_bawah'] > PITA + 20: lapor('MERAH', no, 'Teks atas melewati pita teks dan menutupi latar/tokoh.')
        if a.get('sorot'):
            d = ImageDraw.Draw(Image.new('RGB', (1, 1)))
            if d.textlength(a['sorot'], font=font('judul', 76)) + 36 > W - 2 * M: lapor('MERAH', no, 'Teks sorot terlalu panjang untuk satu baris.')
        if 'gelembung' in L:
            g = L['gelembung'][1]
            if tumpang(g, L['kepala']): lapor('MERAH', no, 'Gelembung menutupi wajah Bapak Pajak.')
            if g[3] > AMAN_BAWAH: lapor('MERAH', no, 'Gelembung masuk area bawah yang tertutup tombol Reels.')
            if 'efek' in L and a['efek'] and tumpang(g, L['efek']): lapor('KUNING', no, 'Efek kepala bertumpuk dengan gelembung.')
        if 'kartu' in L:
            if tumpang(L['kartu'], L['kepala']): lapor('MERAH', no, 'Kartu angka menutupi wajah.')
            if L['kartu'][3] > AMAN_BAWAH: lapor('MERAH', no, 'Kartu angka masuk area bawah yang tertutup tombol.')
            if 'gelembung' in L and tumpang(L['kartu'], L['gelembung'][1]): lapor('MERAH', no, 'Kartu angka bertumpuk dengan gelembung.')
            if 'efek' in L and a['efek'] and tumpang(L['kartu'], L['efek']): lapor('KUNING', no, 'Efek kepala bertumpuk dengan kartu.')
            ada_angka = any(('Rp' in r) or ('%' in r) or ('=' in r) for r in a['kartu']['baris'])
            if ada_angka and 'CONTOH' not in str(a['kartu'].get('label', '')).upper(): lapor('MERAH', no, 'Kartu berisi angka wajib berlabel CONTOH.')
        if 'efek' in L and a['efek'] and (L['efek'][0] < 0 or L['efek'][2] > W): lapor('KUNING', no, 'Efek kepala terpotong tepi layar; geser posisi tokoh.')
        lt = cari('latar', a['latar']) if a['latar'] not in ('polos', 'malam') else None
        if lt and lt.get('ruang_kosong') and a['posisi'] not in lt['ruang_kosong'] and a['posisi'] != 'tengah':
            lapor('KUNING', no, f"Latar ini punya ruang kosong di {lt['ruang_kosong']}, tokoh ditaruh di {a['posisi']}: bisa menutupi objek penting.")
        eks_seq.append(a['ekspresi'][-1][1])
    for i in range(2, len(eks_seq)):
        if eks_seq[i] == eks_seq[i-1] == eks_seq[i-2]: lapor('KUNING', i + 1, f"Ekspresi '{eks_seq[i]}' tiga adegan berturut-turut; terasa datar.")
        # tabrakan animasi: maksimal satu ketukan gerak per 0,5 dtk (ketukan = kejadian dalam 0,2 dtk dihitung satu)
        kej = sorted([t for t, _ in a['ekspresi'][1:]] + [x[1] for x in a['aksi'] if x[0] != 'masuk'] + [t for _, t in a['efek']] +
                     [a[k] for k in ('gelembung_di', 'sorot_di', 'cta_di') if k in a and a.get(k.split('_')[0] if k != 'cta_di' else 'cta')] +
                     ([a['kartu'].get('di', 0.5)] if a.get('kartu') else []))
        ketuk = []
        for t in kej:
            if not ketuk or t - ketuk[-1] > 0.2: ketuk.append(t)
        for t1, t2 in zip(ketuk, ketuk[1:]):
            if t2 - t1 < 0.5: lapor('KUNING', no, f"Dua gerak berjarak {t2-t1:.2f} dtk (di {t1:.1f} dan {t2:.1f}); beri jarak minimal 0,5 dtk.")
    semua_sfx.sort()
    for (t1, s1), (t2, s2) in zip(semua_sfx, semua_sfx[1:]):
        if s1 in SFX_MENONJOL and s2 in SFX_MENONJOL and t2 - t1 < 0.5: lapor('KUNING', '-', f"SFX menonjol '{s1}' dan '{s2}' berjarak {t2-t1:.2f} dtk (<0,5 dtk), bertabrakan.")
    return hasil

def tulis_cek(n, hasil):
    d = folder_hasil(n); merah = [h for h in hasil if h[0] == 'MERAH']; kuning = [h for h in hasil if h[0] == 'KUNING']
    L = [f"# Laporan cek kejanggalan · {n['idKonten']}", '', f"Naskah: `{os.path.relpath(n['_file'], STUDIO)}` · {len(n['adegan'])} adegan · {n['total']} dtk", '',
         f"**{len(merah)} merah** (wajib perbaiki sebelum render) · **{len(kuning)} kuning** (lihat lagi)", '']
    for tk, no, ps in merah + kuning: L.append(f"- {'🔴' if tk=='MERAH' else '🟡'} Adegan {no}: {ps}")
    if not hasil: L.append('- 🟢 Tidak ada kejanggalan yang terdeteksi mesin. Tetap tonton hasil render (pass creative-director).')
    L += ['', 'Cek mesin tidak menggantikan mata: tempo, rasa, dan kebenaran isi tetap dinilai lewat skill bapak-pajak-creative-director.']
    open(os.path.join(d, 'laporan-cek.md'), 'w').write('\n'.join(L) + '\n')
    return merah, kuning

# ---------- STORYBOARD (teks + tag SFX)
def fmt(x): return f"{x:.1f}".replace('.', ',')
def storyboard_md(n):
    d = folder_hasil(n)
    L = [f"# Storyboard · {n['judul']}", '', f"ID konten: {n['idKonten']} · Format: {n.get('format','Reels cerita karakter')} · Durasi: {fmt(n['total'])} dtk · 9:16 · {FPS} fps",
         f"Ini apa: {n.get('ini_apa','')}  ", f"CTA: {n.get('cta','Komen AKADEMI')}", '']
    if n.get('klaim'):
        L += ['Klaim di layar:', ''] + [f"- {k['id']} · {k['teks']} · {k.get('sumber','')} · **{k.get('status','')}**" for k in n['klaim']] + ['']
    L += ['| # | Detik | Latar | Karakter (badan · posisi · ekspresi) | Aksi & efek | Teks layar | VO | SFX | Kamera |', '|---|---|---|---|---|---|---|---|---|']
    for a in n['adegan']:
        eks = ' → '.join(f"{e} ({fmt(t)})" for t, e in a['ekspresi'])
        ae = ', '.join([f"{x[0]} @{fmt(x[1])}" for x in a['aksi']] + [f"efek {e} @{fmt(t)}" for e, t in a['efek']]) or '–'
        teks = ' / '.join(x for x in [a.get('judul', ''), (f"[{a['sorot']}]" if a.get('sorot') else ''), (f"💬 {a['gelembung']}" if a.get('gelembung') else ''), ('kartu: ' + ' · '.join(a['kartu']['baris']) if a.get('kartu') else ''), ('CTA ' + n.get('cta', 'Komen AKADEMI') if a.get('cta') else '')] if x)
        sfx = ' '.join(f"`[{s} @{fmt(t)}]`" for s, t in a['sfx']) or '–'
        L.append(f"| {a['no']} | {fmt(a['mulai'])}–{fmt(a['mulai']+a['durasi'])} | {a['latar']} | {a['badan']} · {a['posisi']} · {eks} | {ae} | {teks} | {a.get('vo','–')} | {sfx} | {a['kamera']} |")
    L += ['', 'Musik dasar: `bed` (sintetis milik sendiri) di -18 dB sepanjang video. Semua SFX dibuat `sumber/sfx.sh`, aman lisensi.']
    open(os.path.join(d, 'storyboard.md'), 'w').write('\n'.join(L) + '\n')

# ---------- NASKAH VO (untuk direkam Sukron, skill bapak-pajak-vo-suara)
def naskah_vo(n):
    d = folder_hasil(n)
    L = [f"# Naskah VO · {n['judul']}", '', f"ID konten: {n['idKonten']} · total {fmt(n['total'])} dtk · target tempo sekitar 2,3 kata/dtk", '',
         'Cara rekam: HP 15-20 cm dari mulut, ruangan sunyi, satu file per baris (vo-01.m4a, vo-02.m4a, ...), jeda 1 detik sebelum dan sesudah.',
         'Bicara santai berwibawa, seperti menjelaskan ke rekan HR. Boleh ganti kata supaya natural, angka dan tanggal jangan diubah.', '',
         '| File | Detik | Kalimat | Kata | Muat? |', '|---|---|---|---|---|']
    for a in n['adegan']:
        if not a.get('vo'): continue
        k = len(a['vo'].split()); muat = 'ya' if k / 2.3 <= a['durasi'] + 0.3 else f"padat ({k/2.3:.1f} dtk)"
        L.append(f"| vo-{a['no']:02d}.m4a | {fmt(a['mulai'])}–{fmt(a['mulai']+a['durasi'])} | {a['vo']} | {k} | {muat} |")
    open(os.path.join(d, 'naskah-vo.md'), 'w').write('\n'.join(L) + '\n')

# ---------- RENDER SATU FRAME
_bg = {}
def dasar(jenis):
    if jenis not in _bg:
        gelap = jenis == 'malam'
        im = Image.new('RGB', (W, H), MALAM if gelap else IVORY); d = ImageDraw.Draw(im)
        c = (37, 55, 44) if gelap else (221, 215, 199)
        for x in range(24, W, 48):
            for y in range(24, H, 48): d.ellipse((x - 3, y - 3, x + 3, y + 3), fill=c)
        _bg[jenis] = im
    return _bg[jenis].copy()
_lt = {}
def latar_img(nama):
    if nama not in _lt:
        im = gambar(cari('latar', nama)['file']).convert('RGB'); s = W / im.width
        _lt[nama] = im.resize((W, int(im.height * s)), Image.LANCZOS)
    return _lt[nama]

def gambar_tokoh(im, a, t):
    sched = a['ekspresi']; i = max(k for k, (ts, _) in enumerate(sched) if ts <= t) if t >= sched[0][0] else 0
    ts, eks = sched[i]
    kp, kaki = UKURAN[a['badan']]
    sx = sy = 1.0; dy = 0.0
    masuk = a['no'] == 1 or a.get('masuk') or any(x[0] == 'masuk' for x in a['aksi'])
    pin = prog(t, 0, 0.4) if masuk else 1; sc = 0.86 + 0.14 * back(pin); naik = 50 * (1 - eo(pin))
    if i > 0:
        p = prog(t, ts, 0.26)
        if p < 1: k = math.sin(math.pi * p) * (1 - p); sx += 0.06 * k; sy -= 0.06 * k
    sy *= 1 + 0.010 * math.sin(2 * math.pi * t / 3.2)
    rot = 1.1 * math.sin(2 * math.pi * (t + a['no']) / 4.6)
    for nama, ta in a['aksi']:
        if nama == 'angguk':
            p = (t - ta) / 0.32
            if 0 <= p <= 1: dy += 16 * math.sin(math.pi * p); rot -= 2.0 * math.sin(math.pi * p)
        if nama == 'lompat':
            p = (t - ta) / 0.45
            if 0 <= p <= 1: dy -= 70 * math.sin(math.pi * p)
            p2 = (t - ta - 0.45) / 0.18
            if 0 <= p2 <= 1: sx += 0.06 * math.sin(math.pi * p2); sy -= 0.06 * math.sin(math.pi * p2)
        if nama == 'geleng':
            p = (t - ta) / 0.6
            if 0 <= p <= 1: rot += 4 * math.sin(3 * math.pi * p) * (1 - p)
    def lapis(e, alpha):
        s, hx, ht, bawah, hw = tokoh(a['badan'], e, kp)
        w2, h2 = max(1, int(s.width * sx * sc)), max(1, int(s.height * sy * sc))
        s2 = s.resize((w2, h2), Image.BILINEAR)
        if abs(rot) > 0.05: s2 = s2.rotate(rot, resample=Image.BICUBIC, expand=True, center=(w2 / 2, h2))
        if alpha < 1: s2.putalpha(s2.getchannel('A').point(lambda v: int(v * alpha)))
        bx = POS_X[a['posisi']] - hx * sx * sc - (s2.width - w2) / 2
        by = (kaki - bawah * sy * sc if a['badan'] != 'setengah' else H - h2) - (s2.height - h2) + naik + dy
        im.paste(s2, (int(bx), int(by)), s2)
    # badan berbeda: potong + pegas (crossfade dua badan terlihat seperti bayangan ganda). Varian wajah (nama 'badan__wajah'): crossfade.
    badan_sama = i > 0 and '__' in eks and eks.split('__')[0] == sched[i - 1][1].split('__')[0]
    fade = prog(t, ts, 0.16) if badan_sama else 1
    if fade < 1: lapis(sched[i - 1][1], 1)
    lapis(eks, fade)
    return dy

def gelembung(d, im, L, t, a):
    bb, (x0, y0, x1, y1), (hx, hy) = L['gelembung']
    tg = a.get('gelembung_di', 0.35); p = back(prog(t, tg, 0.3))
    if p <= 0: return
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; s = 0.6 + 0.4 * p
    X0, Y0, X1, Y1 = cx + (x0 - cx) * s, cy + (y0 - cy) * s, cx + (x1 - cx) * s, cy + (y1 - cy) * s
    if hy > y1:   # ekor ke bawah
        ekor_x = cl(hx, x0 + 60, x1 - 60)
        tri = [(ekor_x - 26, Y1 - 4), (ekor_x + 26, Y1 - 4), (hx + (12 if hx > ekor_x else -12), min(hy - 6, Y1 + 60))]
    else:         # ekor ke samping
        ey = cl(hy, Y0 + 40, Y1 - 30); tepi = X1 - 4 if hx > x1 else X0 + 4; arah = 1 if hx > x1 else -1
        tri = [(tepi, ey - 24), (tepi, ey + 24), (tepi + arah * min(50, abs(hx - tepi)), ey + 14)]
    d.rounded_rectangle((X0 + 8, Y0 + 10, X1 + 8, Y1 + 10), 34, fill=(207, 200, 181))
    d.polygon(tri, fill=PUTIH, outline=INK, width=6)
    d.rounded_rectangle((X0, Y0, X1, Y1), 34, fill=PUTIH, outline=INK, width=6)
    if hy > y1: d.polygon([(tri[0][0] + 6, tri[0][1] - 4), (tri[1][0] - 6, tri[1][1] - 4), (tri[2][0], tri[2][1] - 10)], fill=PUTIH)
    else: d.polygon([(tri[0][0] - 4 * (1 if hx > x1 else -1), tri[0][1] + 5), (tri[1][0] - 4 * (1 if hx > x1 else -1), tri[1][1] - 5), (tri[2][0] - 8 * (1 if hx > x1 else -1), tri[2][1] - 2)], fill=PUTIH)
    if p > 0.7:
        for j, b in enumerate(bb): d.text((x0 + 32, y0 + 22 + 58 * j), b, font=font('isi', 44), fill=INK)

def efek(im, L, t, a, dy):
    if 'efek' not in L: return
    x0, y0, x1, y1 = L['efek']; ukuran = int(x1 - x0)
    for nama, te in a['efek']:
        p = prog(t, te, 0.32)
        if p <= 0: continue
        s = max(1, int(ukuran * (0.4 + 0.6 * back(p))))
        g = gambar(cari('efek', nama)['file']).resize((s, s), Image.LANCZOS)
        g = g.rotate(6 * math.sin(2 * math.pi * (t - te) / 1.1), resample=Image.BICUBIC)
        fl = 8 * math.sin(2 * math.pi * (t - te) / 1.6)
        im.paste(g, (int(x0 + (ukuran - s) / 2), int(y0 + (ukuran - s) / 2 + fl + dy)), g)

def kartu(d, L, t, a):
    k = a['kartu']; x0, y0, x1, y1 = L['kartu']; p = back(prog(t, k.get('di', 0.5), 0.35))
    if p <= 0: return
    off = 40 * (1 - p)
    d.rounded_rectangle((x0 + 10, y0 + 12 + off, x1 + 10, y1 + 12 + off), 24, fill=(207, 200, 181))
    d.rounded_rectangle((x0, y0 + off, x1, y1 + off), 24, fill=PUTIH, outline=INK, width=6)
    d.text((x0 + 36, y0 + 28 + off), k.get('label', ''), font=font('mono', 26), fill=JADE)
    for j, r in enumerate(k['baris']):
        sor = j == k.get('sorot', -1)
        if sor: d.rounded_rectangle((x0 + 22, y0 + 76 + 62 * j + off, x1 - 22, y0 + 132 + 62 * j + off), 12, fill=MINT)
        d.text((x0 + 36, y0 + 80 + 62 * j + off), r, font=font('mono', 40), fill=JADE if sor else INK)

def frame(n, a, t):
    gelap = a['latar'] == 'malam'
    im = dasar('malam' if gelap else 'polos'); d = ImageDraw.Draw(im)
    if a['latar'] not in ('polos', 'malam'):
        lt = latar_img(a['latar'])
        z = 1 + (0.06 * eo(t / a['durasi']) if a['kamera'] == 'dorong' else 0) + (0.1 if a['kamera'] == 'geser' else 0)
        gx = (-40 + 80 * eo(t / a['durasi'])) if a['kamera'] == 'geser' else 0
        lw, lh = int(lt.width * z), int(lt.height * z)
        lz = lt.resize((lw, lh), Image.BILINEAR) if z != 1 else lt
        crop = lz.crop((int((lw - W) / 2 - gx), int((lh - lt.height) / 2), int((lw - W) / 2 - gx) + W, int((lh - lt.height) / 2) + H - PITA))
        im.paste(crop, (0, PITA)); d.line((0, PITA, W, PITA), fill=INK, width=6)
    L = tata(a)
    tinta = IVORY if gelap else INK
    d.text((M, 140), 'BAPAKPAJAK.ID', font=font('mono', 28), fill=(159, 184, 168) if gelap else JADE)
    jb, y = L['judul']
    for j, b in enumerate(jb):
        p = eo(prog(t, 0.05 * j, 0.32)); d.text((M - 50 * (1 - p), y + 92 * j), b, font=font('judul', 76), fill=tinta)
    if 'sorot' in L:
        s, ys = L['sorot']; f = font('judul', 76); p = prog(t, a.get('sorot_di', 0.35), 0.32)
        if p > 0:
            w = d.textlength(s, font=f)
            d.rounded_rectangle((M - 16, ys + 8, M - 16 + (w + 32) * eo(p), ys + 100), 16, fill=JADE, outline=INK, width=6)
            if p > 0.5: d.text((M, ys), s, font=f, fill=PUTIH)
    if 'cta' in L:
        y0, y1 = L['cta']; p = back(prog(t, a.get('cta_di', 0.6), 0.35))
        if p > 0:
            teks = n.get('cta', 'Komen AKADEMI'); f = font('judul', 64); w = d.textlength(teks, font=f) + 120
            d.rounded_rectangle((M, y0 + 20 * (1 - p), M + w, y1 + 20 * (1 - p)), 60, fill=KORAL, outline=INK, width=7)
            d.text((M + 60, y0 + 22 + 20 * (1 - p)), teks, font=f, fill=INK)
    dy = gambar_tokoh(im, a, t) if all(cari(a['badan'], e) for _, e in a['ekspresi']) else 0
    d = ImageDraw.Draw(im)
    if 'gelembung' in L: gelembung(d, im, L, t, a)
    if 'kartu' in L: kartu(d, L, t, a)
    efek(im, L, t, a, dy)
    return im

# ---------- MOODBOARD bergambar
def moodboard(n):
    d0 = folder_hasil(n); TW, TH, K = 340, 604, 3
    baris = math.ceil(len(n['adegan']) / K)
    sh = Image.new('RGB', (60 * 2 + K * TW + (K - 1) * 30, 260 + baris * (TH + 200) + 40), IVORY); d = ImageDraw.Draw(sh)
    d.text((60, 50), n['judul'], font=font('judul', 44), fill=INK)
    d.text((60, 112), f"MOODBOARD · {n['idKonten']} · {len(n['adegan'])} ADEGAN · {fmt(n['total'])} DTK · 9:16", font=font('mono', 20), fill=JADE)
    for i, c in enumerate([INK, JADE, MINT, IVORY, KORAL]): d.rounded_rectangle((60 + i * 70, 160, 110 + i * 70, 210), 10, fill=c, outline=INK, width=2)
    d.text((430, 172), 'tinta · jade · mint · krem · koral (koral hanya tombol CTA)', font=font('mono', 18), fill=ISI)
    for i, a in enumerate(n['adegan']):
        t = min(a['durasi'] - 0.05, max([0.9 * a['durasi']] + [x[1] + 0.5 for x in a['efek']]))
        fr = frame(n, a, t).resize((TW, TH), Image.LANCZOS)
        x = 60 + (i % K) * (TW + 30); y = 260 + (i // K) * (TH + 200)
        d.rounded_rectangle((x - 4, y - 4, x + TW + 4, y + TH + 4), 10, outline=INK, width=3); sh.paste(fr, (x, y))
        d.text((x, y + TH + 14), f"{a['no']:02d} · {fmt(a['mulai'])}–{fmt(a['mulai'] + a['durasi'])} dtk", font=font('tebal', 24), fill=INK)
        ket = a.get('vo') or a.get('gelembung') or a.get('judul', '')
        for j, b in enumerate(textwrap.wrap(ket, 34)[:3]): d.text((x, y + TH + 48 + 28 * j), b, font=font('isi', 21), fill=ISI)
        tag = ' '.join(f"[{s}]" for s, _ in a['sfx'])
        d.text((x, y + TH + 140), (tag or '[tanpa sfx]')[:40], font=font('mono', 18), fill=KORAL if not tag else JADE)
    sh.save(os.path.join(d0, 'moodboard.png'))

# ---------- RENDER VIDEO
def pastikan_sfx():
    if not os.path.exists(os.path.join(folder('sfx'), 'bed.wav')):
        subprocess.run(['bash', os.path.join(STUDIO, 'sumber/sfx.sh'), folder('sfx')], check=True)
        global KAT
        subprocess.run([sys.executable, os.path.join(STUDIO, 'sumber/katalog.py')], check=True); KAT = None
def render(n):
    pastikan_sfx()
    d0 = folder_hasil(n); senyap = os.path.join(d0, '_gambar.mp4'); out = os.path.join(d0, 'video.mp4')
    ff = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', senyap], stdin=subprocess.PIPE)
    for a in n['adegan']:
        for f in range(int(round(a['durasi'] * FPS))): ff.stdin.write(frame(n, a, f / FPS).tobytes())
    ff.stdin.close(); ff.wait()
    ev = [(a['mulai'] + ts, s) for a in n['adegan'] for s, ts in a['sfx']]
    ins = ['-i', senyap, '-i', os.path.join(STUDIO, cari('sfx', 'bed')['file'])]
    fl = [f"[1:a]atrim=0:{n['total']},volume={0.12 if n.get('vo_file') else 0.25},afade=t=out:st={n['total']-1.2}:d=1.2[b]"]; mix = ['[b]']
    if n.get('vo_file'):
        ins += ['-i', os.path.join(os.path.dirname(n['_file']), n['vo_file'])]; fl.append(f"[2:a]adelay={int(n.get('vo_mulai',0)*1000)}:all=1[vo]"); mix.append('[vo]')
    base = len(ins) // 2
    for j, (ts, s) in enumerate(ev):
        ins += ['-i', os.path.join(STUDIO, cari('sfx', s)['file'])]
        fl.append(f"[{base + j}:a]adelay={int(ts * 1000)}:all=1,volume=0.8[s{j}]"); mix.append(f'[s{j}]')
    fl.append(''.join(mix) + f"amix=inputs={len(mix)}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y'] + ins + ['-filter_complex', ';'.join(fl), '-map', '0:v', '-map', '[a]',
                    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', out], check=True)
    os.remove(senyap)
    # lembar kontrol 1 frame per detik untuk pass creative-director
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', out, '-vf', f"fps=1,scale=216:-1,tile=8x{math.ceil(n['total']/8)}", '-frames:v', '1', os.path.join(d0, 'kontrol-1dtk.jpg')], check=True)
    return out

if __name__ == '__main__':
    if len(sys.argv) < 3: print(__doc__ or open(__file__).read().split('\nimport')[0]); sys.exit(1)
    cmd, p = sys.argv[1], sys.argv[2]; pastikan_sfx(); n = muat(p)
    hasil = cek(n); merah, kuning = tulis_cek(n, hasil)
    print(f"Cek: {len(merah)} merah, {len(kuning)} kuning -> hasil/{n['idKonten']}/laporan-cek.md")
    for h in merah + kuning: print('  ', h[0], 'adegan', h[1], ':', h[2])
    if cmd in ('storyboard', 'semua'):
        storyboard_md(n); moodboard(n); naskah_vo(n); print(f"Storyboard + moodboard -> hasil/{n['idKonten']}/")
    if cmd in ('render', 'semua'):
        if merah and '--paksa' not in sys.argv: print('Render dibatalkan: masih ada kejanggalan merah. Perbaiki naskah atau pakai --paksa.'); sys.exit(2)
        print('Video ->', render(n))
