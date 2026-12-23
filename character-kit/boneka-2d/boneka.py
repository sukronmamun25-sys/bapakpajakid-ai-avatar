# Boneka 2D Bapak Pajak dari gambar pose A: kepala (ganti ekspresi), badan, lengan atas & bawah berengsel.
import numpy as np, math
from PIL import Image
from scipy import ndimage
import os
HERE=os.path.dirname(os.path.abspath(globals().get('__file__','boneka.py')))
ROOT=HERE+'/../..'
REF=ROOT+'/reference/fullbody-2026-12-23/character-fullbody-reference.png'; EXP=ROOT+'/reference/ekspresi-2026-12-21/bapak-pajak_%s.jpg'
def cut(im,thr=22):
    a=np.asarray(im.convert('RGB')).astype(np.int16)
    border=np.concatenate([a[0],a[:,0],a[:,-1]]);bg=np.median(border,axis=0)
    d=np.sqrt(((a-bg)**2).sum(-1));lab,n=ndimage.label(d<thr)
    edge=set(np.unique(np.concatenate([lab[0],lab[:,0],lab[:,-1]])))-{0}
    fg=~np.isin(lab,list(edge));fg=ndimage.binary_opening(fg,iterations=2)
    l3,n3=ndimage.label(fg);s=ndimage.sum(fg,l3,range(1,n3+1));return a,l3==(np.argmax(s)+1)
ref=Image.open(REF).convert('RGB');RA=np.asarray(ref).astype(np.uint8)
FG=np.asarray(Image.open(HERE+'/apose-mask.png'))>127
H,W=FG.shape;yy,xx=np.mgrid[0:H,0:W]
def lx(y,p,q):
    t=(y-p[1])/(q[1]-p[1]);return p[0]+t*(q[0]-p[0])
SL,EL,HL=(400,350),(320,610),(235,870)   # bahu, siku, tangan (kiri layar = tangan kanan karakter)
SR,ER,HR=(752,350),(832,610),(915,870)
yl=np.clip(yy,330,560)
armL=FG&(yy>300)&(yy<960)&np.where(yy<=560,xx<lx(yl,(440,330),(405,560)),xx<380)
armR=FG&(yy>300)&(yy<960)&np.where(yy<=560,xx>lx(yl,(708,330),(722,560)),xx>752)
def lower(mask,S,E):
    v=np.array(E)-np.array(S);t=((xx-S[0])*v[0]+(yy-S[1])*v[1])/(v@v);return mask&(t>1.0)
lowL=lower(armL,SL,EL);upL=armL&~lowL;lowR=lower(armR,SR,ER);upR=armR&~lowR
NECK=262
head=FG&(yy<NECK)
cap=((xx-SL[0])**2+(yy-SL[1])**2<75**2)|((xx-SR[0])**2+(yy-SR[1])**2<75**2)
torso=(FG&~armL&~armR&~head)|(FG&cap&~head)
a16=RA.astype(np.int16);bgc=np.median(np.concatenate([a16[0],a16[:,0],a16[:,-1]]),axis=0)
nearbg=np.sqrt(((a16-bgc)**2).sum(-1))<20
torso&=~nearbg
torso=ndimage.binary_opening(torso,iterations=3);_l,_n=ndimage.label(torso);_s=ndimage.sum(torso,_l,range(1,_n+1));torso=_l==(np.argmax(_s)+1)
P=320
RAP=np.pad(RA,((P,0),(P,P),(0,0)))
def layer(mask):
    mask=np.pad(mask,((P,0),(P,P)))
    return Image.fromarray(np.dstack([RAP,(ndimage.gaussian_filter(mask.astype(float),0.8)*255).astype(np.uint8)]),'RGBA')
L={k:layer(m) for k,m in dict(upL=upL,lowL=lowL,upR=upR,lowR=lowR,torso=torso,head=head).items()}
def headinfo(a,fg):
    ys=np.where(fg.any(1))[0];yt=ys.min();w=fg.sum(1)
    seg=w[yt:yt+600];ear=yt+int(np.argmax(seg[:int(len(seg)*0.45)]))
    # leher: lebar minimum setelah telinga sebelum kerah melebar
    rng=seg[ear-yt:ear-yt+260];neck=ear+int(np.argmin(rng))
    return yt,ear,neck,int(w[ear])
_,_,_,_=0,0,0,0
AY,AE,AN,AW=headinfo(RA,FG&(yy<300))
AN=NECK
heads={}
def exphead(name):
    if name in heads: return heads[name]
    a,fg=cut(Image.open(EXP%name),22)
    yt,ear,neck,w=headinfo(a,fg)
    sc=(AN-AY)/(neck-yt)
    cols=np.where(fg[ear])[0];cx=(cols.min()+cols.max())/2
    hm=fg.copy();hm[neck+6:]=False
    half=w*0.62;xs=np.arange(fg.shape[1]);hm[:,(xs<cx-half)|(xs>cx+half)]=False
    img=Image.fromarray(np.dstack([a.astype(np.uint8),(ndimage.gaussian_filter(hm.astype(float),0.8)*255).astype(np.uint8)]),'RGBA')
    img=img.resize((int(img.width*sc),int(img.height*sc)),Image.LANCZOS)
    acols=np.where(FG[AE])[0];acx=(acols.min()+acols.max())/2
    ox=int(acx-cx*sc);oy=int(AY-yt*sc)
    heads[name]=(img,ox,oy);return heads[name]
def rot(img,ang,c):
    return img.rotate(ang,resample=Image.BICUBIC,center=c)
def arm(up,low,S,E,a1,a2):
    lo=rot(low,a2,E);c=Image.alpha_composite(up,lo);return rot(c,a1,S)
def pose(expr='neutral',aL=(0,0),aR=(0,0),tilt=0.0):
    """aL/aR = (sudut lengan atas, sudut lengan bawah) derajat, positif = berlawanan jarum jam (PIL)."""
    can=Image.new('RGBA',(W+2*P,H+P),(0,0,0,0))
    sh=lambda p:(p[0]+P,p[1]+P)
    can.alpha_composite(arm(L['upL'],L['lowL'],sh(SL),sh(EL),*aL))
    can.alpha_composite(arm(L['upR'],L['lowR'],sh(SR),sh(ER),*aR))
    can.alpha_composite(L['torso'])
    if expr=='apose': hd,ox,oy=L['head'],0,0
    else: hd,ox,oy=exphead(expr)
    tmp=Image.new('RGBA',(W+2*P,H+P),(0,0,0,0));tmp.paste(hd,(ox+P if expr!='apose' else 0,oy+P if expr!='apose' else 0),hd)
    if tilt: tmp=rot(tmp,tilt,(576+P,NECK+P))
    can.alpha_composite(tmp)
    return can
