import csv,sys,re
from PIL import Image
from multiprocessing import Pool
pack,out,base=sys.argv[1],sys.argv[2],int(sys.argv[3])
rows=list(csv.DictReader(open(f'{pack}/gifs.csv',encoding='utf-8')))
def job(k):
    r=rows[k];im=Image.open(r['path']);n=im.n_frames;durs=[]
    for i in range(n):
        im.seek(i);durs.append(im.info.get('duration',0))
    tiles=[]
    for i in [int(j*n/6) for j in range(6)]:
        im.seek(i);t=im.convert('RGB');t.thumbnail((300,300));tiles.append(t)
    sh=Image.new('RGB',(1800,300));[sh.paste(t,(j*300,0)) for j,t in enumerate(tiles)]
    sh.save(f'{out}/wa{base+k}-6frames.png')
    im.seek(0);f=im.convert('RGB');f.thumbnail((700,700));f.save(f'{out}/wa{base+k}-f0.png')
    return (base+k,r['name'],n,sum(durs),sorted(set(durs))[:4])
with Pool(6) as p:
    for x in p.map(job,range(len(rows))):print(x)
