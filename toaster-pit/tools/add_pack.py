#!/usr/bin/env python3
"""Toaster Pit v0.8.1: convert an add-on GIF pack with the same sheet pipeline, ids continuing after the
existing ones (g157...). Writes sheets to assets/gifwall/, merges _sheets.json, and appends the pack to
tools/packs.json so make_gifwall_data.py picks it up."""
import csv, json, sys, os
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import make_gifwall as M
pack = Path(sys.argv[1]); start = int(sys.argv[2]); tag = sys.argv[3]
rows = list(csv.DictReader(open(pack / "gifs.csv", encoding="utf-8")))
for x in rows:  # v0.8.2: the 11-30b pack uses file/artist columns
    x["relative_path"] = x.get("relative_path") or x["file"]
    x["path"] = x.get("path") or str(pack / x["relative_path"])
    x.setdefault("artist", "")
rows.sort(key=lambda x: (x["own_art"] != "true", x["collection"].lower(), x["name"].lower()))
M.PACK = pack
for i, x in enumerate(rows): x["id"] = "g%03d" % (start + i)
from multiprocessing import Pool
with Pool(2) as p: res = {r["id"]: r for r in p.map(M.work, rows)}
for k, r in res.items(): print(k, r.get("ok"), r.get("n"), r.get("bytes"), r.get("err", ""))
mf = M.OUT / "_sheets.json"; old = json.load(open(mf)); old.update(res); json.dump(old, open(mf, "w"), indent=0)
pj = Path(__file__).resolve().parent / "packs.json"
packs = json.load(open(pj)) if pj.exists() else []
packs = [q for q in packs if q["tag"] != tag] + [{"tag": tag, "pack": str(pack), "rows": [{k: x[k] for k in ("id", "collection", "name", "chain", "own_art", "width", "height", "relative_path", "path", "artist")} for x in rows]}]
json.dump(packs, open(pj, "w"), indent=1, ensure_ascii=False)
