#!/usr/bin/env python3
"""Read-only over the GIF pack: build 96px horizontal sprite strips (<=8 frames, WebP) + manifest for Crypt wall art."""
import csv,json,os,sys,math
from multiprocessing import Pool
from PIL import Image,ImageSequence
PACK='/workspace/nft-export/gif-pack-2026-11-29'
OUT='/workspace/crypt/work/wallart'   # staging; selected pieces get copied into src/assets/wallart
S=96;MAXF=8
os.makedirs(OUT,exist_ok=True)
rows=list(csv.DictReader(open(f'{PACK}/gifs.csv',encoding='utf-8')))
def job(a):
    i,r=a
    fn=f'{OUT}/wa{i:03d}.webp'
    try:
        im=Image.open(r['path'])
        n=getattr(im,'n_frames',1)
        durs=[]
        idx=sorted(set(int(k*n/min(MAXF,n)) for k in range(min(MAXF,n))))
        frames=[];k=0
        for f in range(n):
            im.seek(f);durs.append(im.info.get('duration',100) or 100)
            if f in idx:
                fr=im.convert('RGBA');w,h=fr.size;m=min(w,h)
                fr=fr.crop(((w-m)//2,(h-m)//2,(w-m)//2+m,(h-m)//2+m)).resize((S,S),Image.LANCZOS)
                frames.append(fr)
        total=sum(durs) or 100*n
        sheet=Image.new('RGBA',(S*len(frames),S),(11,10,15,255))
        for j,fr in enumerate(frames):
            bg=Image.new('RGBA',(S,S),(11,10,15,255));bg.alpha_composite(fr);sheet.paste(bg,(j*S,0))
        sheet.convert('RGB').save(fn,'WEBP',quality=68,method=6)
        return dict(i=i,file=os.path.basename(fn),frames=len(frames),ms=max(60,min(600,round(total/len(frames)))),bytes=os.path.getsize(fn),ok=1)
    except Exception as e:
        return dict(i=i,ok=0,err=str(e))
if __name__=='__main__':
    with Pool(6) as p: res=p.map(job,list(enumerate(rows)),chunksize=1)
    json.dump(res,open(f'{OUT}/_build.json','w'),indent=1)
    print(sum(r.get('bytes',0) for r in res),'bytes',sum(r['ok'] for r in res),'ok',[r for r in res if not r['ok']])
