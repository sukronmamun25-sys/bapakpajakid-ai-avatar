# Ganti kepala: wajah dari gambar ekspresi lain ditempel ke badan yang sama (framing 1024 sama).
import sys, numpy as np
from PIL import Image
from scipy import ndimage
EXP='reference/ekspresi-2026-12-21/bapak-pajak_%s.jpg'  # jalankan dari akar repo
def cut(im,thr=22):
    a=np.asarray(im.convert('RGB')).astype(np.int16)
    border=np.concatenate([a[0],a[:,0],a[:,-1]]);bg=np.median(border,axis=0)
    d=np.sqrt(((a-bg)**2).sum(-1));lab,n=ndimage.label(d<thr)
    edge=set(np.unique(np.concatenate([lab[0],lab[:,0],lab[:,-1]])))-{0}
    fg=~np.isin(lab,list(edge));fg=ndimage.binary_opening(fg,iterations=2)
    l3,n3=ndimage.label(fg);s=ndimage.sum(fg,l3,range(1,n3+1));return a,l3==(np.argmax(s)+1),bg
def info(fg):
    ys=np.where(fg.any(1))[0];yt=ys.min();w=fg.sum(1);seg=w[yt:yt+600]
    ear=yt+int(np.argmax(seg[:int(len(seg)*0.45)]));rng=seg[ear-yt:ear-yt+260];neck=ear+int(np.argmin(rng))
    cols=np.where(fg[ear])[0];return yt,ear,neck,(cols.min()+cols.max())/2,int(w[ear])
def headmask(fg,yt,ear,neck,cx,w):
    m=fg.copy();m[neck+8:]=False;xs=np.arange(fg.shape[1]);m[:,(xs<cx-w*0.62)|(xs>cx+w*0.62)]=False;return m
def swap(body,face,out):
    ba,bf,bbg=cut(Image.open(EXP%body));fa,ff,_=cut(Image.open(EXP%face))
    byt,bear,bneck,bcx,bw=info(bf);fyt,fear,fneck,fcx,fw=info(ff)
    sc=(bneck-byt)/(fneck-fyt)
    fm=headmask(ff,fyt,fear,fneck,fcx,fw);bm=headmask(bf,byt,bear,bneck,bcx,bw)
    res=ba.copy().astype(np.uint8)
    # bersihkan kepala lama (di atas leher) jadi latar
    clear=bm.copy();clear[bneck-30:]=False
    res[ndimage.binary_dilation(clear,iterations=6)]=bbg.astype(np.uint8)
    F=Image.fromarray(np.dstack([fa.astype(np.uint8),(ndimage.gaussian_filter(fm.astype(float),1.2)*255).astype(np.uint8)]),'RGBA')
    F=F.resize((int(F.width*sc),int(F.height*sc)),Image.LANCZOS)
    R=Image.fromarray(res).convert('RGBA')
    R.alpha_composite(F,(int(bcx-fcx*sc),int(byt-fyt*sc)) if int(bcx-fcx*sc)>=0 else (0,0))
    R.convert('RGB').save(out,quality=95)
if __name__=='__main__':
    swap(sys.argv[1],sys.argv[2],sys.argv[3])
