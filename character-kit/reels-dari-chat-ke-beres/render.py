import sys, math, os, subprocess
import os
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))

from PIL import Image, ImageDraw, ImageFont
OUT=sys.argv[1]; FR=sys.argv[2]  # mp4 path, frames dir
F=ROOT+'/public/fonts/'
ST=ROOT+'/character-kit/cerita-bergambar/stiker/bapak-pajak_%s.png'
STF=ROOT+'/character-kit/fullbody/png/bapak-pajak_fullbody_%s.png'
fc={}
def font(n,s):
    k=(n,s)
    if k not in fc: fc[k]=ImageFont.truetype(F+n,s)
    return fc[k]
H8=lambda s:font('bricolage-grotesque-latin-800-normal.ttf',s)
B7=lambda s:font('hanken-grotesk-latin-700-normal.ttf',s)
B5=lambda s:font('hanken-grotesk-latin-500-normal.ttf',s)
JADE='#126B50';MALAM='#15241B';KREM='#F4F1E8';TINTA='#15241B';KORAL='#F36A50';MUDA='#E4EDE5';ISI='#46534B';ABU='#9FB8A8'
W,H=1080,1920;FPS=30;DUR=30.0
stk={}
def sticker(name,h):
    k=(name,h)
    if k not in stk:
        W8=ROOT+'/character-kit/wajah/'
        if name.startswith('h:'): pth=W8+'setengah/'+name[2:]+'.png'
        elif name.startswith('f:'): pth=W8+'fullbody/bapak-pajak_fullbody_'+name[2:]+'.png'
        elif name.startswith('fb:'): pth=STF%name[3:]
        else: pth=ST%name
        s=Image.open(pth).convert('RGBA');r=h/s.height;stk[k]=s.resize((int(s.width*r),h),Image.LANCZOS)
    return stk[k]
def cl(x,a=0,b=1): return max(a,min(b,x))
def eo(x): x=cl(x); return 1-(1-x)**3
def back(x):
    x=cl(x);c1=1.7;c3=c1+1;return 1+c3*(x-1)**3+c1*(x-1)**2
def prog(t,a,d): return cl((t-a)/d)
dots={}
def bg(dark):
    if dark not in dots:
        im=Image.new('RGB',(W,H),MALAM if dark else KREM);d=ImageDraw.Draw(im)
        c='#25372C' if dark else '#DDD7C7'
        for x in range(24,W,48):
            for y in range(24,H,48): d.ellipse((x-3,y-3,x+3,y+3),fill=c)
        dots[dark]=im
    return dots[dark].copy()
def card(d,b,fill='white',r=26,ink=TINTA,w=7,sh=True,shc='#CFC8B5'):
    x0,y0,x1,y1=b
    if sh: d.rounded_rectangle((x0+12,y0+14,x1+12,y1+14),r,fill=shc)
    d.rounded_rectangle(b,r,fill=fill,outline=ink,width=w)
def clip(d,x,y,col): d.rounded_rectangle((x-12,y-44,x+12,y+28),10,outline=col,width=8)
def check(d,x,y,on,s=44):
    d.rounded_rectangle((x,y,x+s,y+s),8,outline=JADE,width=6,fill=(MUDA if on>0 else 'white'))
    if on>0:
        p=[(x+s*.18,y+s*.5),(x+s*.42,y+s*.75),(x+s*.85,y+s*.22)]
        if on<1:
            k=on*2
            if k<1: p=[p[0],(p[0][0]+(p[1][0]-p[0][0])*k,p[0][1]+(p[1][1]-p[0][1])*k)]
            else: k-=1;p=[p[0],p[1],(p[1][0]+(p[2][0]-p[1][0])*k,p[1][1]+(p[2][1]-p[1][1])*k)]
        d.line(p,fill=JADE,width=8,joint='curve')
def sorot(d,txt,x,y,f,p=1,bgc=JADE,fg='white'):
    w=d.textlength(txt,font=f);hh=f.size
    if p<=0: return
    d.rounded_rectangle((x-18,y+8,x-18+(w+36)*eo(p),y+hh+28),14,fill=bgc,outline=TINTA,width=7)
    if p>0.5: d.text((x,y),txt,font=f,fill=fg)
def cursor(d,x,y,press=0):
    r=40-10*press;d.ellipse((x-r-14,y-r-14,x+r+14,y+r+14),fill='#126B5055' if False else None,outline='#7FB59E',width=4)
    d.ellipse((x-r,y-r,x+r,y+r),fill=JADE,outline='white',width=7);d.ellipse((x-11,y-11,x+11,y+11),fill='white')
def paste_st(im,name,h,x,y,t0,t):
    p=prog(t,t0,0.35)
    if p<=0: return
    sc=0.85+0.15*back(p);s=sticker(name,h)
    bob=math.sin((t-t0)*2.2)*6
    if sc!=1: s=s.resize((int(s.width*sc),int(s.height*sc)))
    im.paste(s,(int(x+(sticker(name,h).width-s.width)/2),int(y+(h-s.height)+bob)),s)

def _st(name,h): return sticker(name,h)
def char(im,sched,t,x,y,h,nods=(),hops=(),lean=0.0):
    """Animasi karakter 2D: ganti ekspresi (crossfade+squash), napas, goyang, angguk, lompat."""
    if t<sched[0][0]: return
    i=max(k for k,(ts,_) in enumerate(sched) if ts<=t)
    ts,name=sched[i]
    # masuk pertama
    pin=prog(t,sched[0][0],0.4);sc_in=0.85+0.15*back(pin);rise=40*(1-eo(pin))
    # squash saat ganti ekspresi
    sx=sy=1.0
    def body(nm): return nm.split('__')[0] if '__' in nm else None
    samebody=i>0 and body(name) is not None and body(name)==body(sched[i-1][1])
    if i>0 and not samebody:
        p=prog(t,ts,0.28)
        if p<1:
            k=math.sin(math.pi*p)*(1-p)
            sx+=0.08*k;sy-=0.08*k
    # napas & goyang
    sy*=1+0.012*math.sin(2*math.pi*t/3.2)
    rot=1.3*math.sin(2*math.pi*t/4.6)+lean
    dy=0.0
    for tn in nods:
        p=(t-tn)/0.32
        if 0<=p<=1: dy+=16*math.sin(math.pi*p);rot+=-2.2*math.sin(math.pi*p)
    for th in hops:
        p=(t-th)/0.45
        if 0<=p<=1: dy-=60*math.sin(math.pi*p)
        p2=(t-th-0.45)/0.18
        if 0<=p2<=1: sx+=0.07*math.sin(math.pi*p2);sy-=0.07*math.sin(math.pi*p2)
    def layer(nm,alpha):
        s=_st(nm,h);w0,h0=s.size
        W2=max(1,int(w0*sx*sc_in));H2=max(1,int(h0*sy*sc_in))
        s=s.resize((W2,H2),Image.BILINEAR)
        if abs(rot)>0.05:
            s=s.rotate(rot,resample=Image.BICUBIC,expand=True,center=(W2/2,H2))
        if alpha<1:
            a=s.getchannel('A').point(lambda v:int(v*alpha));s.putalpha(a)
        bx=x+w0/2-s.width/2;by=y+h0-s.height+rise+dy
        im.paste(s,(int(bx),int(by)),s)
    fade=prog(t,ts,0.16) if samebody else 1  # wajah saja: crossfade; badan beda: potong + squash
    if fade<1: layer(sched[i-1][1],1)
    layer(name,fade if i>0 else 1)

def meta(d,dark): d.text((64,150),'BAPAKPAJAK.ID',font=B7(30),fill=ABU if dark else JADE)

# ---------- scene 1: chat (0 - 3.6)
BUB=[(0.6,'Pak, A1 saya kapan keluar?\nMau lapor SPT.'),(1.4,'Saya pindahan Juli.\nA1 kantor lama gimana?'),(2.2,'Kok potongan Desember\ngede banget?')]
def s1(t):
    im=bg(True);d=ImageDraw.Draw(im);meta(d,True)
    p=eo(prog(t,0,0.35));d.text((64-60*(1-p),210),'Chat karyawan masuk.',font=H8(84),fill=KREM)
    p=back(prog(t,0.25,0.4))
    if p>0:
        y0=380+40*(1-p)
        card(d,(56,y0,1024,y0+840),fill='#1E3A2E',ink=KREM,sh=False,w=5)
        d.ellipse((96,y0+40,180,y0+124),fill=KORAL);d.text((112,y0+60),'RS',font=B7(36),fill=TINTA)
        d.text((204,y0+42),'Rina · Staf Finance',font=B7(44),fill=KREM);d.text((204,y0+96),'karyawan, online',font=B5(30),fill=ABU)
        y=y0+170
        for (tb,txt) in BUB:
            q=back(prog(t,tb,0.3))
            lines=txt.split('\n');hh=48+60*len(lines)
            if q>0:
                sx=110;w=780
                d.rounded_rectangle((sx,y+(1-q)*30,sx+w*min(1,0.6+0.4*q),y+hh+(1-q)*30),28,fill=KREM)
                if q>0.6:
                    for i,l in enumerate(lines): d.text((sx+34,y+24+60*i),l,font=B7(42),fill=TINTA)
            y+=hh+28
        d.rounded_rectangle((110,y0+720,970,y0+800),40,fill='white')
        caret='|' if int(t*3)%2==0 else ''
        d.text((150,y0+738),'Tulis balasan '+caret,font=B5(36),fill=ISI)
    char(im,[(0.5,'h:neutral__neutral'),(1.6,'h:neutral__happy'),(2.3,'h:neutral__surprised')],t,600,1260,520,nods=(1.5,),lean=-1.5)
    d.text((64,1700),'CONTOH · nama fiktif',font=B7(26),fill=ABU)
    return im
# ---------- scene 2: (3.6-5.6)
def s2(t):
    t-=3.6;im=bg(True);d=ImageDraw.Draw(im);meta(d,True)
    p=eo(prog(t,0,0.3));d.text((70,520+40*(1-p)),'Terus',font=H8(200),fill=KREM)
    sorot(d,'jawab apa?',80,760,H8(170),prog(t,0.35,0.35))
    char(im,[(0.1,'fb:confused'),(0.9,'fb:thinking')],t,660,990,760,nods=(0.9,))
    return im
# ---------- board (scenes 3-4)
CARDS=[('Cek data dulu',['NIK valid','Status PTKP','Masuk & keluar']),
       ('Hitung Desember',['Hitung setahun','Lebih atau kurang','Pengembalian']),
       ('Kasus mentok',['A1 kantor lama','Karyawan WNA','BPJS di A1']),
       ('Impor XML BPA1',['Siapkan file','Impor di Coretax','Cek hasilnya']),
       ('Jelaskan ke karyawan',['Ambil di Dokumen Saya','Jawab "kok beda?"','A1 diterima'])]
BW,BH=1700,2700
POS=[(120,260),(900,520),(120,1050),(900,1310),(500,1880)]
CW,CH=680,560
def board(t):
    b=Image.new('RGB',(BW,BH),KREM);d=ImageDraw.Draw(b)
    for x in range(24,BW,48):
        for y in range(24,BH,48): d.ellipse((x-3,y-3,x+3,y+3),fill='#DDD7C7')
    # strings
    for (a,c) in [((0,240),(BW,520)),((0,1030),(BW,1300)),((0,1860),(BW,1900))]: d.line([a,c],fill=TINTA,width=6)
    for i,((x,y),(ttl,items)) in enumerate(zip(POS,CARDS)):
        ts=5.9+i*1.45
        card(d,(x,y,x+CW,y+CH),fill=('white' if i%2==0 else 'white'))
        clip(d,x+120,y+4,KORAL if i%2==0 else JADE);clip(d,x+CW-120,y+4,JADE if i%2==0 else KORAL)
        d.text((x+40,y+40),str(i+1),font=H8(92),fill=KORAL);d.text((x+130,y+66),ttl,font=H8(54) if len(ttl)<17 else H8(44),fill=TINTA)
        for j,it in enumerate(items):
            on=cl((t-(ts+0.35+j*0.3))/0.22) if t<13.4 else 1
            check(d,x+44,y+200+j*104,on,56);d.text((x+124,y+202+j*104),it,font=B7(44),fill=TINTA)
    return b
def cam_at(i):
    x,y=POS[i];return (x+CW/2,y+CH/2+120)
def s34(t):
    b=board(t)
    if t<13.4:
        k=(t-5.6)/1.45;i=int(cl(k,0,4.999));f=k-i
        a=cam_at(i);c=cam_at(min(i+1,4));m=eo(cl((f-0.72)/0.28)) if i<4 else 0
        cx=a[0]+(c[0]-a[0])*m;cy=a[1]+(c[1]-a[1])*m
        if t<5.9: cx,cy=cam_at(0)
        z=1.25
    else:
        p=eo(prog(t,13.4,0.9));a=cam_at(4);z=1.25+(0.55-1.25)*p
        cx=a[0]+(BW/2-a[0])*p;cy=a[1]+(1145-a[1])*p
    vw,vh=W/z,H/z
    x0=cx-vw/2;y0=cy-vh/2
    crop=Image.new('RGB',(int(vw),int(vh)),KREM);crop.paste(b,(int(-x0),int(-y0)))
    im=crop.resize((W,H),Image.BILINEAR);d=ImageDraw.Draw(im)
    if t<13.4:
        k=(t-5.6)/1.45;i=int(cl(k,0,4.999));f=k-i;x,y=POS[i];j=int(cl((f*1.45-0.35)/0.3,0,2))
        sx=(x+44+28-x0)*z;sy=(y+200+j*104+28-y0)*z
        if t>=5.9: cursor(d,sx+70,sy+30,1 if (f*1.45-0.35)%0.3<0.08 else 0)
        char(im,[(5.7,'h:explaining__explaining'),(7.35,'h:explaining__happy'),(8.8,'h:explaining__surprised'),(10.25,'h:explaining__confident'),(11.7,'h:explaining__happy')],t,720,1440,460,nods=tuple(5.9+i*1.45+0.35 for i in range(5)),lean=2.5)
    else:
        p=eo(prog(t,13.9,0.4));d.rectangle((0,0,W,420),fill=KREM)
        d.text((64,150),'BAPAKPAJAK.ID',font=B7(30),fill=JADE)
        d.text((64,200-30*(1-p)),'Dari chat karyawan',font=H8(80),fill=TINTA)
        sorot(d,'sampai A1 beres',72,300,H8(80),prog(t,14.2,0.35))
        if t>14.8: d.text((730,1560),'simpan\ndulu!',font=B7(64),fill=KORAL)
        char(im,[(14.5,'fb:celebrating')],t,20,1260,450,hops=(14.9,))
    return im
# ---------- scene 5 deadline (16.0-21.0)
def s5(t):
    t-=16.0;im=bg(False);d=ImageDraw.Draw(im);meta(d,False)
    p=eo(prog(t,0,0.3));d.text((64,220),'A1 ke karyawan paling lambat',font=B7(50),fill=JADE)
    d.text((64-40*(1-p),290),'akhir',font=H8(170),fill=TINTA);sorot(d,'Januari',72,470,H8(170),prog(t,0.3,0.35))
    q=back(prog(t,0.7,0.4))
    if q>0:
        y0=760+40*(1-q);card(d,(64,y0,1016,y0+640))
        d.text((110,y0+40),'Januari 2027',font=H8(58),fill=TINTA)
        for i,h in enumerate('SSRKJSM'): d.text((124+i*124,y0+130),h,font=B7(36),fill=ISI)
        # Jan 1 2027 = Friday -> column 4 (S S R K J S M = Sen..Min)
        col=4;row=0
        for n in range(1,32):
            x=110+col*124;y=y0+190+row*82
            if n==31:
                r=prog(t,1.4,0.5)
                if r>0: d.arc((x-14,y-18,x+92,y+70),-90,-90+360*eo(r),fill=KORAL,width=9)
            d.text((x+(14 if n<10 else 0),y),str(n),font=B7(44),fill=TINTA)
            col+=1
            if col==7: col=0;row+=1
    if t>1.9: d.text((64,1450),'Makin dekat,\nmakin banyak\nchat masuk.',font=B7(50),fill=TINTA,spacing=10)
    d.text((64,1700),'Batas: akhir bulan setelah tahun pajak (PMK 168/2023)',font=B7(28),fill=ISI)
    char(im,[(1.6,'surprised'),(3.0,'concerned')],t,700,1330,360,hops=(1.6,),nods=(3.0,))
    return im
# ---------- scene 6 CTA (21.0-30)
CH6=['Kasus timmu dibahas langsung','File kerja Excel + daftar cek','Surat ringkas untuk atasan']
def s6(t):
    t-=21.0;im=bg(False);d=ImageDraw.Draw(im);meta(d,False)
    p=eo(prog(t,0,0.3))
    d.text((64,210),'Kerjakan bareng, 1,5 jam',font=B7(46),fill=JADE)
    d.text((64-40*(1-p),270),'Kelas A1',font=H8(150),fill=TINTA);sorot(d,'Coretax',72,430,H8(150),prog(t,0.25,0.35))
    d.text((64,640),'Private 1 on 1 · bisa akhir pekan',font=B7(42),fill=ISI)
    d.text((64,696),'Online, atau tatap muka Depok & Pasar Minggu',font=B5(34),fill=ISI)
    for i,c in enumerate(CH6):
        q=back(prog(t,0.8+i*0.5,0.35))
        if q>0:
            y=790+i*150;x=64-30*(1-q)
            card(d,(x,y,x+600,y+120),w=6)
            check(d,x+28,y+34,cl((t-(0.95+i*0.5))/0.25),52)
            words=c.split(' ');l1=' '.join(words[:3]);l2=' '.join(words[3:])
            d.text((x+100,y+14),l1,font=B7(38),fill=TINTA);d.text((x+100,y+60),l2,font=B7(38),fill=TINTA)
    q=back(prog(t,2.5,0.35))
    if q>0: d.text((64,1270),'Rp199.000',font=H8(96),fill=TINTA)
    q=back(prog(t,3.2,0.4))
    if q>0:
        y=1420+30*(1-q);d.rounded_rectangle((64,y,1016,y+150),75,fill=KORAL,outline=TINTA,width=8)
        tx='Komen  BPA1';w=d.textlength(tx,font=H8(84));d.text(((1080-w)/2,y+22),tx,font=H8(84),fill=TINTA)
    if t>3.8: d.text((64,1610),'Detail & jadwal: bapakpajak.id/kelas',font=B7(36),fill=ISI)
    char(im,[(0.4,'f:greeting__greeting'),(1.3,'f:greeting__happy'),(2.0,'fb:explaining'),(3.3,'f:confident__confident'),(4.6,'f:confident__happy')],t,760,760,640,nods=(3.4,))
    return im
def frame(t):
    if t<3.6: return s1(t)
    if t<5.6: return s2(t)
    if t<16.0: return s34(t)
    if t<21.0: return s5(t)
    return s6(t)
os.makedirs(FR,exist_ok=True)
only=os.environ.get('ONLY')
N=int(DUR*FPS)
for n in range(N):
    t=n/FPS
    if only and n%int(only): continue
    frame(t).save(f'{FR}/{n:05d}.jpg',quality=90)
