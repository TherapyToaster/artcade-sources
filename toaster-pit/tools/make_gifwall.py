#!/usr/bin/env python3
"""Toaster Pit v0.8: downscale the NFT GIF pack into small WebP sprite sheets + a manifest.
Raw GIFs (1.48 GB) never ship; only the sheets in assets/gifwall/ do."""
import csv, json, math, sys, os, unicodedata
from pathlib import Path
from multiprocessing import Pool
from PIL import Image, ImageSequence

PACK = Path("/workspace/nft-export/gif-pack-2026-11-29")
OUT = Path(__file__).resolve().parent.parent / "assets" / "gifwall"
CELL = int(os.environ.get("CELL", 192))
MAXF = int(os.environ.get("MAXF", 24))
Q = int(os.environ.get("Q", 58))

def rows_list():
    r = list(csv.DictReader(open(PACK / "gifs.csv", encoding="utf-8")))
    r.sort(key=lambda x: (x["own_art"] != "true", x["collection"].lower(), x["name"].lower()))
    for i, x in enumerate(r): x["id"] = "g%03d" % (i + 1)
    return r

def fit(im):
    im = im.convert("RGBA")
    w, h = im.size; s = CELL / max(w, h)
    nw, nh = max(1, round(w * s)), max(1, round(h * s))
    im = im.resize((nw, nh), Image.LANCZOS)
    bg = Image.new("RGB", (CELL, CELL), (0, 0, 0))
    bg.paste(im, ((CELL - nw) // 2, (CELL - nh) // 2), im)
    return bg

def work(x):
    src = PACK / x["relative_path"]
    dst = OUT / (x["id"] + ".webp")
    try:
        im = Image.open(src)
        n = getattr(im, "n_frames", 1)
        durs = []
        for k in range(n):
            im.seek(k); durs.append(max(20, im.info.get("duration", 100) or 100))
        total = sum(durs)
        if n <= MAXF:
            pick = list(range(n)); pdur = durs[:]
        else:
            # sample evenly by time across the whole loop
            starts = []; acc = 0
            for d in durs: starts.append(acc); acc += d
            pick = []
            for j in range(MAXF):
                t = j * total / MAXF
                k = max(i for i in range(n) if starts[i] <= t)
                pick.append(k)
            pdur = [total / MAXF] * MAXF
        want = set(pick); frames = {}
        for k, fr in enumerate(ImageSequence.Iterator(im)):
            if k in want: frames[k] = fit(fr.copy())
            if k >= max(pick): break
        cells = [frames[k] for k in pick]
        nf = len(cells)
        cols = min(nf, 6 if nf > 16 else 4 if nf > 4 else nf)
        rows = math.ceil(nf / cols)
        sheet = Image.new("RGB", (cols * CELL, rows * CELL))
        for j, c in enumerate(cells): sheet.paste(c, ((j % cols) * CELL, (j // cols) * CELL))
        sheet.save(dst, "WEBP", quality=Q, method=5)
        return dict(id=x["id"], ok=True, n=nf, cols=cols, rows=rows, cell=CELL,
                    dur=[int(round(d)) for d in pdur], src_frames=n, loop_ms=int(total),
                    w=int(x["width"]), h=int(x["height"]), bytes=dst.stat().st_size)
    except Exception as e:
        return dict(id=x["id"], ok=False, err=repr(e))

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    rows = rows_list()
    only = sys.argv[1:]
    todo = [x for x in rows if not only or x["id"] in only]
    with Pool(int(os.environ.get("JOBS", 3))) as p:
        res = {}
        for r in p.imap_unordered(work, todo):
            res[r["id"]] = r
            print(r["id"], r.get("ok"), r.get("n"), r.get("bytes"), r.get("err", ""), flush=True)
    old = {}
    mf = OUT / "_sheets.json"
    if mf.exists(): old = json.load(open(mf))
    old.update(res)
    json.dump(old, open(mf, "w"), indent=0)
