# Gabung ekspresi (setengah badan) + kaki & sepatu putih dari referensi full body.
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
def cut(im, thr=22):
    a=np.asarray(im.convert('RGB')).astype(np.int16)
    border=np.concatenate([a[0],a[:,0],a[:,-1]]);bg=np.median(border,axis=0)
    d=np.sqrt(((a-bg)**2).sum(-1));cand=d<thr
    lab,n=ndimage.label(cand)
    edge=set(np.unique(np.concatenate([lab[0],lab[:,0],lab[:,-1]])))-{0}
    fg=~np.isin(lab,list(edge));fg=ndimage.binary_opening(fg,iterations=2)
    lab3,n3=ndimage.label(fg);s=ndimage.sum(fg,lab3,range(1,n3+1));fg=lab3==(np.argmax(s)+1)
    return a,fg
def belt(a,fg):
    r,g,b=a[...,0],a[...,1],a[...,2]
    br=(r>70)&(r<150)&(g>35)&(g<100)&(b<70)&(r-b>40)&fg
    rows=br.sum(1);y=int(np.argmax(rows))
    xs=np.where(br[y])[0];return y,xs.min(),xs.max()
ref=Image.open(sys.argv[1]).convert('RGB')
ra,rfg=cut(ref,18);ry,rx0,rx1=belt(ra,rfg)
# kaki saja: buang bayangan lantai (abu-abu kusam), lalu batasi kolom ke celana/sepatu
H=ra.shape[0]
mx=ra.max(-1);mn=ra.min(-1);sat=(mx-mn)
bgv=np.median(np.concatenate([ra[0],ra[:,0],ra[:,-1]]),axis=0).mean()
shadow=(sat<16)&(mx<bgv+16)
legmask=rfg&~shadow
legmask=ndimage.binary_closing(legmask,iterations=6);legmask=ndimage.binary_fill_holes(legmask)&rfg;legmask=ndimage.binary_opening(legmask,iterations=5)
lab4,n4=ndimage.label(legmask);sz=ndimage.sum(legmask,lab4,range(1,n4+1));legmask=lab4==(np.argmax(sz)+1)
yk=int(H*0.65);row=np.where(legmask[yk])[0]
# celana di baris lutut: ambil rentang terbesar di tengah
mid=ra.shape[1]//2;segs=np.split(row,np.where(np.diff(row)>1)[0]+1)
segs=[g for g in segs if g.size>20 and abs((g.min()+g.max())/2-mid)<ra.shape[1]*0.25]
tx0=min(g.min() for g in segs)-12;tx1=max(g.max() for g in segs)+12
ys=np.where(legmask.any(1))[0];ybot=ys.max()
yshoe=int(ybot-(ybot-yk)*0.28)
colmask=np.zeros_like(legmask);colmask[:yshoe,tx0:tx1]=True
low=legmask[yshoe:];c=np.where(low.any(0))[0];colmask[yshoe:,c.min():c.max()+1]=True
legmask&=colmask
RY0=ry  # baris ikat pinggang referensi
refrgba=Image.fromarray(np.dstack([ra.astype(np.uint8),(legmask*255).astype(np.uint8)]),'RGBA')
out=sys.argv[3]
_acu=Image.open([p for p in sys.argv[4:] if 'explaining' in p][0]).convert('RGB');_a,_f=cut(_acu,22);EY,_x0,_x1=belt(_a,_f);SC=(_x1-_x0)/(rx1-rx0)
for src in sys.argv[4:]:
    ex=Image.open(src).convert('RGB');ea,efg=cut(ex,22)
    # skala & tinggi tetap dari gambar acuan 'explaining' (semua ekspresi satu framing)
    sc=SC;ey=EY
    bot=np.where(efg[-3])[0];ex0,ex1=bot.min(),bot.max()
    # pusat celana di baris bawah = pusat ikat pinggang referensi
    
    cuty=int((ex.height-(ey-ry*sc))/sc)-90
    rr=np.asarray(refrgba).copy();rr[:max(0,cuty),:,3]=0
    R=Image.fromarray(rr,'RGBA').resize((int(refrgba.width*sc),int(refrgba.height*sc)),Image.LANCZOS)
    rcx=(rx0+rx1)/2*sc;ecx=(ex0+ex1)/2
    ox=int(ecx-rcx);oy=int(ey-ry*sc)
    Hc=max(ex.height,oy+R.height)+10
    canvas=Image.new('RGBA',(ex.width,Hc),(0,0,0,0))
    canvas.alpha_composite(R,(max(0,ox),oy)) if ox>=0 else canvas.paste(R,(ox,oy),R)
    # ekspresi di atas, bawahnya dipudarkan 60 px supaya sambungan halus
    alpha=(efg*255).astype(np.float32)
    fade=60;h=ex.height
    for i in range(fade): alpha[h-fade+i]*=1-(i+1)/fade
    E=Image.fromarray(np.dstack([ea.astype(np.uint8),alpha.astype(np.uint8)]),'RGBA')
    canvas.alpha_composite(E,(0,0))
    a=np.asarray(canvas);fg=a[...,3]>40
    W=12;dil=ndimage.binary_dilation(fg,iterations=W)
    white=Image.new('RGBA',canvas.size,(255,255,255,0))
    white.putalpha(Image.fromarray((dil*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5)))
    final=Image.alpha_composite(white,canvas);final=final.crop(final.getbbox())
    name=src.split('/')[-1].rsplit('.',1)[0].replace('bapak-pajak_','')
    final.save(f'{out}/bapak-pajak_fullbody_{name}.png');print(name,final.size,round(sc,3))
# netral A-pose dari referensi
fg=ndimage.binary_fill_holes(ndimage.binary_closing(rfg&~shadow,iterations=6))&rfg
lab5,n5=ndimage.label(fg);sz5=ndimage.sum(fg,lab5,range(1,n5+1));fg=lab5==(np.argmax(sz5)+1);W=12;dil=ndimage.binary_dilation(fg,iterations=W)
rr=Image.fromarray(np.dstack([ra.astype(np.uint8),(fg*255).astype(np.uint8)]),'RGBA')
white=Image.new('RGBA',rr.size,(255,255,255,0));white.putalpha(Image.fromarray((dil*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5)))
f=Image.alpha_composite(white,rr);f.crop(f.getbbox()).save(f'{out}/bapak-pajak_fullbody_apose.png')
