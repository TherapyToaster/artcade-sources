#!/usr/bin/env python3
"""v0.10.3: time-sampled 96px strips, up to MAXF frames (smoother), only for the skull keep set. Read-only over the packs."""
import csv,json,os,sys
from multiprocessing import Pool
from PIL import Image,ImageChops,ImageStat
sys.path.insert(0,'/workspace/crypt/tools');from wallart_skull import KEEP
P1='/workspace/nft-export/gif-pack-2026-11-29';P2='/workspace/nft-export/gif-pack-2026-11-30-additions'
rows=list(csv.DictReader(open(f'{P1}/gifs.csv',encoding='utf-8')))+list(csv.DictReader(open(f'{P2}/gifs.csv',encoding='utf-8')))
P3='/workspace/nft-export/gif-pack-2026-11-30b-additions';rows+=list(csv.DictReader(open(f'{P3}/gifs.csv',encoding='utf-8')))  # v0.10.4: indices 169-172
P4='/workspace/nft-export/gif-pack-2026-11-30c-additions';rows+=list(csv.DictReader(open(f'{P4}/gifs.csv',encoding='utf-8')))  # v0.10.5: indices 173-178
P5='/workspace/nft-export/gif-pack-2026-12-01-additions';rows+=list(csv.DictReader(open(f'{P5}/gifs.csv',encoding='utf-8')))  # v0.10.6: indices 179-195
P6='/workspace/nft-export/gif-pack-2026-12-01b-additions';rows+=list(csv.DictReader(open(f'{P6}/gifs.csv',encoding='utf-8')))  # v0.10.7: indices 196-201
P7='/workspace/nft-export/gif-pack-2026-12-02-additions';rows+=list(csv.DictReader(open(f'{P7}/gifs.csv',encoding='utf-8')))  # v0.10.8: indices 202-210
OUT='/workspace/crypt/work/wallart24';os.makedirs(OUT,exist_ok=True)
S=96;MAXF=int(os.environ.get('MAXF','24'));Q=int(os.environ.get('Q','62'))
def job(i):
    r=rows[i];im=Image.open(r['path']);n=getattr(im,'n_frames',1);durs=[]
    for f in range(n):
        im.seek(f);durs.append(max(20,im.info.get('duration',100) or 100))
    T=sum(durs);F=min(MAXF,n)
    # time-based sampling: frame showing at t=k*T/F
    starts=[];t=0
    for d in durs:starts.append(t);t+=d
    want=[];k=0
    for j in range(F):
        tt=j*T/F;f=max(x for x in range(n) if starts[x]<=tt);want.append(f)
    frames={};
    for f in sorted(set(want)):
        im.seek(f);fr=im.convert('RGBA');w,h=fr.size;m=min(w,h)
        fr=fr.crop(((w-m)//2,(h-m)//2,(w-m)//2+m,(h-m)//2+m)).resize((S,S),Image.LANCZOS)
        bg=Image.new('RGBA',(S,S),(11,10,15,255));bg.alpha_composite(fr);frames[f]=bg.convert('RGB')
    seq=[frames[f] for f in want]
    # drop consecutive duplicates only if every frame identical (static gif)
    sheet=Image.new('RGB',(S*len(seq),S))
    for j,fr in enumerate(seq):sheet.paste(fr,(j*S,0))
    fn=f'{OUT}/wa{i:03d}.webp';sheet.save(fn,'WEBP',quality=Q,method=6)
    motion=0.0
    for a,b in zip(seq,seq[1:]+seq[:1]):motion+=sum(ImageStat.Stat(ImageChops.difference(a,b)).mean)/3
    return dict(i=i,file=os.path.basename(fn),frames=len(seq),src_frames=n,ms=max(40,min(600,round(T/len(seq)))),bytes=os.path.getsize(fn),motion=round(motion/len(seq),2),ok=1)
if __name__=='__main__':
    with Pool(6) as p:res=p.map(job,sorted(KEEP),chunksize=1)
    json.dump(res,open(f'{OUT}/_build.json','w'),indent=1)
    print('pieces',len(res),'bytes',sum(r['bytes'] for r in res),'avg',sum(r['bytes'] for r in res)//len(res),'max',max(r['bytes'] for r in res))
    for r in sorted(res,key=lambda r:r['motion'])[:12]:print(r['file'],r['frames'],r['src_frames'],r['ms'],r['motion'],r['bytes'])
