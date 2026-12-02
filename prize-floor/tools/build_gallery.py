#!/usr/bin/env python3
"""Build Prize Floor v0.7 gallery catalog + copy web-ready tiles."""
import json, os, shutil, collections

SRC = '/workspace/nft-export/gif-pack-2026-11-29/web'
ROOT = '/workspace/arcade/proto'
GAL = os.path.join(ROOT, 'gal')
MAN = json.load(open(os.path.join(SRC, 'manifest.json'), encoding='utf-8'))

# v0.7.1 brand-rules pull (Coty, Nov 29). Crypt Studio's wallart_excluded.json
# plus Toaster Pit holdbacks g049/g050/g073 (g081 and g098 are already in the Crypt nine).
# Also honor an 'excluded' flag on the web manifest or on each piece, if present.
EXCLUDED_IDS = {
    # Crypt nine
    'gif-pre-reveal-artwork',      # $DRB MFERS — token promo
    'gif-maxpainandfrens-soup',    # Campbell's can — real brand
    'gif-art-with-backbone',       # McDonald's fries — real brand
    'gif-mcsnitches',              # McSnitches — real brand
    'gif-executive-alpha',         # Pepe — third-party IP / political baggage
    'gif-nothing-gonna-change',    # crucifixion imagery
    'gif-lies',                    # profanity in the art (also Pit g081)
    'gif-ugh-no',                  # profanity in the title/art
    'gif-smoke-meth-eat-ass',      # crude / drug text (also Pit g098)
    # Toaster Pit review (not in the Crypt nine)
    'gif-use-condom-mfers',        # g049 — sexual title + suggestive art
    'gif-nymphomaniac',            # g050 — sexual title + suggestive figure
    'gif-thank-you',               # g073 — profanity in the art text
    # 2026-11-30b (also flagged excluded in the Skullz web pack)
    'gif-robot-companion-viii',    # knife-to-throat / blood, plus Windows BSOD
    # 2026-12-01 (also flagged excluded in the Skullz web pack)
    'gif-meteor-burger',           # real McDonald's golden arches
    'gif-under-construction',      # Pepe the Frog as the central building
    'gif-restricted-territory',    # adult 18+ warning popups + Windows-style OS UI
    'gif-endless-return',          # nude female figure
    # 2026-12-01b (also flagged excluded in the Skullz web pack)
    'gif-therapytoaster',          # Tesla Cybertruck; also NASA meatball logo on the cap
    # 2026-12-02 (also flagged excluded in the Skullz web pack)
    'gif-burning-clown',           # CoinGecko brand + real token price tickers
    'gif-jester-s-seed',           # CoinGecko brand + real token price tickers
    'gif-pie-rekt',                # CoinGecko brand + real token price tickers
    'gif-whale-ringmaster',        # CoinGecko brand + real token price tickers
    'gif-breakfast-for-some',      # political/war: a hand grenade presented as breakfast
    'gif-dead-soldier',            # political/war: military skeleton, anarchy emblem, rifle
    'gif-energy-for-death',        # real Red Bull cans with logo and wordmark
    'gif-fuck-war-make-art',       # profane title; Marlboro pack; "FUCK WAR MAKE ART" on the art
}

def is_excluded(piece):
    if piece.get('excluded') or piece.get('id') in EXCLUDED_IDS:
        return True
    return False

# top-level excluded id list on the manifest, if added later
if isinstance(MAN.get('excluded'), list):
    EXCLUDED_IDS.update(str(x) for x in MAN['excluded'])
# honor per-piece excluded flags on the shared web pack so add-ons cannot reintroduce them
for pce in MAN.get('pieces', []):
    if pce.get('excluded') and pce.get('id'):
        EXCLUDED_IDS.add(pce['id'])

KEEP = [p for p in MAN['pieces'] if not is_excluded(p)]
DROP = [p for p in MAN['pieces'] if is_excluded(p)]
print('keep', len(KEEP), 'drop', len(DROP), [p['id'] for p in DROP])

# Later add-ons (already brand-screened; held pieces are not in these manifests)
ADD_DIRS = [
    os.path.join(ROOT, 'gal-add-2026-11-30'),
    os.path.join(ROOT, 'gal-add-2026-11-30b'),
    os.path.join(ROOT, 'gal-add-2026-11-30c'),
    os.path.join(ROOT, 'gal-add-2026-12-01'),
    os.path.join(ROOT, 'gal-add-2026-12-01b'),
    os.path.join(ROOT, 'gal-add-2026-12-02'),
]
ADD = []
ADD_SRC_BY_ID = {}
for add_dir in ADD_DIRS:
    man_path = os.path.join(add_dir, 'manifest.json')
    if not os.path.isfile(man_path):
        continue
    ADD_MAN = json.load(open(man_path, encoding='utf-8'))
    have = {p['id'] for p in KEEP} | {p['id'] for p in ADD}
    n_before = len(ADD)
    for pce in ADD_MAN.get('pieces', []):
        if is_excluded(pce) or pce.get('id') in have:
            continue
        ADD.append(pce)
        ADD_SRC_BY_ID[pce['id']] = add_dir
    print('add-on', os.path.basename(add_dir), len(ADD)-n_before, [p['id'] for p in ADD[n_before:]])
KEEP = KEEP + ADD

# Credit corrections that should win over stale pack/add-on metadata.
CREDIT_FIXES = {
    'gif-quiere-llorar-quiere-llorar': {
        'artist': 'mechsicko.eth',
        'credit': 'quiere llorar, quiere llorar · re:vacio by mechsicko.eth',
        'plaque': 'RE:VACIO',  # in-game plaque atlas uses collection + artist, not this field
        'collection': 're:vacio',
    },
}
for pce in KEEP:
    fix = CREDIT_FIXES.get(pce.get('id'))
    if fix:
        pce.update(fix)

os.makedirs(os.path.join(GAL, 'mp4'), exist_ok=True)
os.makedirs(os.path.join(GAL, 'thumbs'), exist_ok=True)
# remove dropped media so the deploy has no leftover files
want_mp4 = {p['file'] for p in KEEP}
want_jpg = {p['file'][:-4] + '.jpg' for p in KEEP}
for fn in list(os.listdir(os.path.join(GAL, 'mp4'))):
    if fn not in want_mp4:
        os.remove(os.path.join(GAL, 'mp4', fn))
for fn in list(os.listdir(os.path.join(GAL, 'thumbs'))):
    if fn not in want_jpg:
        os.remove(os.path.join(GAL, 'thumbs', fn))
for piece in KEEP:
    fn = piece['file']
    src_dir = ADD_SRC_BY_ID.get(piece['id'], SRC)
    shutil.copy2(os.path.join(src_dir, 'mp4', fn), os.path.join(GAL, 'mp4', fn))
    jpg = fn[:-4] + '.jpg'
    shutil.copy2(os.path.join(src_dir, 'thumbs', jpg), os.path.join(GAL, 'thumbs', jpg))
# filtered credits csv (base pack + add-on)
import csv
src_credits = os.path.join(SRC, 'credits.csv')
keep_ids = {p['id'] for p in KEEP}
with open(src_credits, encoding='utf-8', newline='') as f:
    rows = list(csv.DictReader(f))
    fields = list(rows[0].keys()) if rows else []
kept_rows = [r for r in rows if r.get('id') in keep_ids]
for add_dir in ADD_DIRS:
    add_cred = os.path.join(add_dir, 'credits.csv')
    if not os.path.isfile(add_cred):
        continue
    with open(add_cred, encoding='utf-8', newline='') as f:
        add_rows = list(csv.DictReader(f))
    have_c = {r.get('id') for r in kept_rows}
    for r in add_rows:
        if r.get('id') in keep_ids and r.get('id') not in have_c:
            kept_rows.append({k: r.get(k, '') for k in fields})
for r in kept_rows:
    fix = CREDIT_FIXES.get(r.get('id'))
    if fix:
        if 'artist' in fix: r['artist'] = fix['artist']
        if 'credit' in fix: r['credit'] = fix['credit']
        if 'collection' in fix: r['collection'] = fix['collection']
with open(os.path.join(GAL, 'credits.csv'), 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(fields))
    w.writeheader()
    w.writerows(kept_rows)

# ---------- layout helpers ----------
MAXD = 0.62
GAP = 0.13
CLR = 0.08  # extra clearance vs blocked intervals

def size_of(piece):
    ar = piece['w'] / piece['h']
    if ar >= 1:
        fw, fh = MAXD, MAXD / ar
    else:
        fh, fw = MAXD, MAXD * ar
    return fw, fh

def merge(intervals):
    if not intervals:
        return []
    s = sorted(intervals)
    out = [list(s[0])]
    for a, b in s[1:]:
        if a <= out[-1][1] + 0.01:
            out[-1][1] = max(out[-1][1], b)
        else:
            out.append([a, b])
    return out

def free_spans(lo, hi, blocked):
    cur = lo
    spans = []
    for a, b in merge(blocked):
        a = max(lo, a); b = min(hi, b)
        if b <= a:
            continue
        if a - cur > 0.25:
            spans.append((cur, a))
        cur = max(cur, b)
    if hi - cur > 0.25:
        spans.append((cur, hi))
    return spans

# rails: list of dicts with pack order
# axis is the varying world/local coordinate name used only for packing
# We'll pack in a 1D axis then emit world x,y,z,nx,nz,zone

rails = []  # filled below as (name, zone, y, lo, hi, blocked, emit_fn)

def add_rail(name, zone, y, lo, hi, blocked, emit):
    rails.append({'name': name, 'zone': zone, 'y': y, 'lo': lo, 'hi': hi,
                  'blocked': list(blocked), 'emit': emit})

# ---- Lobby N/S walls (world). Wall face at |z|=6.74, doors at -10,0,10 width 3m
# solid segments: [-15.15,-11.55], [-8.45,-1.55], [1.55,8.45], [11.55,15.15]
# lintels: door gaps at y=4.05, width 3m centered -10,0,10 → [-11.5,-8.5] etc.

TV_N = [(-4.8, 1.1 + 0.25), (3.2, 1.1 + 0.25)]  # center, half-width+pad
TV_S = [(-5.2, 1.0 + 0.25), (4.9, 1.0 + 0.25)]
SOLID = [(-15.15, -11.55), (-8.45, -1.55), (1.55, 8.45), (11.55, 15.15)]
DOORS = [(-11.5, -8.5), (-1.5, 1.5), (8.5, 11.5)]
# South-upper portal signs (especially Toaster Pit at x=10) are wider than the 3m door gap.
# v0.7.3 pieces at 8.06 and 11.89 sat behind the Pit sign; keep frames clear of the fascia.
DOORS_S_UPPER = [(-12.35, -7.7), (-2.35, 2.35), (7.7, 12.35)]
# North-upper: Monday Motors clearance bar is 4.0m wide at y=3.43 (frame height), so
# the east door block has to clear x=8.0..12.0 plus a little margin. West/center signs sit higher.
DOORS_N_UPPER = [(-11.5, -8.5), (-1.5, 1.5), (7.7, 12.35)]
# grave grabber on north lower, x=-7, ~1.3m wide
GRAB = (-7.0, 0.75)

def blocked_from_centers(centers):
    return [(c - hw, c + hw) for c, hw in centers]

# N upper (y=3.45) skip TVs; N mid (y=2.15) skip grabber (TVs are higher so mid is fine under them? 
# TV h=1.1 at y=3.3 → bottom 2.75, so mid row y=2.15 fh=0.62 → top 2.46, OK under TVs)
# S TVs at y=3.75 h=1.0 → bottom 3.25; mid 2.15 top 2.46 OK; upper 3.45 may overlap S TVs (3.25-4.25)
# So S upper must skip TVs; N upper must skip TVs.

def emit_ns(z, nx, nz):
    def emit(axis, y, fw, fh):
        return dict(zone='lobby', x=round(axis, 3), y=round(y, 3), z=z, nx=nx, nz=nz)
    return emit

add_rail('lobby-N-upper', 'lobby', 3.42, -15.15, 15.15,
         # only solid segs: block door gaps + TVs; east door widened for Motors fascia
         DOORS_N_UPPER + blocked_from_centers(TV_N),
         emit_ns(-6.74, 0, 1))
add_rail('lobby-N-mid', 'lobby', 2.12, -15.15, 15.15,
         DOORS + blocked_from_centers([GRAB]),
         emit_ns(-6.74, 0, 1))
add_rail('lobby-N-lintel', 'lobby', 4.08, -15.15, 15.15,
         # only door lintels (inverse of solid). Also keep off wall ends.
         SOLID,
         emit_ns(-6.74, 0, 1))

add_rail('lobby-S-upper', 'lobby', 3.42, -15.15, 15.15,
         DOORS_S_UPPER + blocked_from_centers(TV_S),
         emit_ns(6.74, 0, -1))
add_rail('lobby-S-mid', 'lobby', 2.12, -15.15, 15.15,
         DOORS,  # pushers sit under the TVs; mid row still ok beside them. Skip door gaps.
         emit_ns(6.74, 0, -1))
add_rail('lobby-S-lintel', 'lobby', 4.08, -15.15, 15.15,
         SOLID,
         emit_ns(6.74, 0, -1))

# East wall x=14.96, z in [-6.6, 6.6], stations mid-height. Upper row y=3.65 clear of signs (~2.75)
def emit_ew(x, nx, nz):
    def emit(axis, y, fw, fh):
        return dict(zone='lobby', x=x, y=round(y, 3), z=round(axis, 3), nx=nx, nz=nz)
    return emit

add_rail('lobby-E-upper', 'lobby', 3.65, -6.55, 6.55, [], emit_ew(14.96, -1, 0))
# West wall: haul sign 2.4m at y=3.4 z=0. Mid row y=2.05 along z, skip clerk art around z=2.6?
# Upper above sign y=4.2, full. Sign is 2.4 wide at z=0.
add_rail('lobby-W-high', 'lobby', 4.25, -6.55, 6.55, [(-1.3, 1.3)], emit_ew(-14.96, 1, 0))
add_rail('lobby-W-mid', 'lobby', 2.05, -6.55, 6.55, [(1.7, 3.5)], emit_ew(-14.96, 1, 0))

# ---- Wings (place in WORLD via local)
WDEFS = {
    # id: (wx, side) side -1 north / +1 south
    'signal': (-10, -1), 'crypt': (0, -1), 'kart': (10, -1),
    'crumb': (-10, 1), 'diner': (0, 1), 'pit': (10, 1),
}

def wld(wid, lx, ly, lz):
    wx, side = WDEFS[wid]
    if side < 0:
        return wx + lx, ly, side * 7 + lz
    return wx - lx, ly, side * 7 - lz

def wnorm_left(wid):
    # local front +X
    return (1, 0) if WDEFS[wid][1] < 0 else (-1, 0)

def wnorm_right(wid):
    return (-1, 0) if WDEFS[wid][1] < 0 else (1, 0)

def wnorm_back(wid):
    return (0, 1) if WDEFS[wid][1] < 0 else (0, -1)

def emit_left(wid):
    nx, nz = wnorm_left(wid)
    def emit(axis, y, fw, fh):
        x, y2, z = wld(wid, -4.78, y, axis)
        return dict(zone=wid, x=round(x, 3), y=round(y, 3), z=round(z, 3), nx=nx, nz=nz)
    return emit

def emit_right(wid):
    nx, nz = wnorm_right(wid)
    def emit(axis, y, fw, fh):
        x, y2, z = wld(wid, 4.78, y, axis)
        return dict(zone=wid, x=round(x, 3), y=round(y, 3), z=round(z, 3), nx=nx, nz=nz)
    return emit

def emit_back(wid):
    nx, nz = wnorm_back(wid)
    def emit(axis, y, fw, fh):
        # axis is local x
        x, y2, z = wld(wid, axis, y, -13.97)
        return dict(zone=wid, x=round(x, 3), y=round(y, 3), z=round(z, 3), nx=nx, nz=nz)
    return emit

# Occupied local-z intervals on side walls: (z0,z1) plus optional y-range we model as
# separate rails. I'll just block z for the rail's y if they overlap in y.

def y_overlap(y, fh, cy, ch, pad=0.12):
    return not (y + fh/2 + pad < cy - ch/2 or y - fh/2 - pad > cy + ch/2)

# We'll compute blocked z per rail given y (use max fh 0.62)

def side_blocks(wid, side, y):
    """side: 'L' or 'R'. Return blocked local-z intervals for a rail at y."""
    b = []
    # always keep off the door and the back corner
    # TV and art below
    # helper
    def maybe(cz, cw, cy, ch):
        if y_overlap(y, MAXD, cy, ch):
            b.append((cz - cw/2 - 0.16, cz + cw/2 + 0.16))

    if wid == 'signal':
        if side == 'R':
            maybe(-4.8, 0.80, 3.0, 0.95)  # TV
        # high skz both sides
        for cz in (-3.2, -6.4, -9.6):
            maybe(cz, 0.62, 3.7, 0.62)
    elif wid == 'crypt':
        if side == 'L':
            maybe(-12.7, 0.80, 2.9, 0.95)  # TV
            for cz, cy, sz in [(-2, 2.2, 1.05), (-5.6, 2.2, 1.05), (-9.3, 2.2, 1.05)]:
                maybe(cz, sz, cy, sz)
            for cz in (-2, -5.6, -9.3):
                maybe(cz, 0.6, 3.7, 0.6)
        else:
            for cz, cy, sz in [(-2, 2.2, 1.05), (-9.3, 2.4, 1.05), (-12.4, 2.4, 1.05)]:
                maybe(cz, sz, cy, sz)
            for cz in (-2, -5.6, -9.3):
                maybe(cz, 0.6, 3.7, 0.6)
    elif wid == 'kart':
        if side == 'L':
            maybe(-4.8, 1.78, 2.4, 1.0)  # poster
        if side == 'R':
            maybe(-6.5, 0.85, 3.1, 1.0)  # TV
    elif wid == 'crumb':
        if side == 'R':
            maybe(-9.0, 0.85, 3.6, 1.0)  # TV
    elif wid == 'diner':
        if side == 'L':
            maybe(-8.5, 0.85, 3.0, 1.0)  # TV
        if side == 'R':
            maybe(-2.6, 1.51, 2.2, 0.85)
    elif wid == 'pit':
        zs = [-2.0, -4.4, -9.6, -11.4]
        for cz in zs:
            maybe(cz, 0.95, 2.3, 0.95)
        if side == 'L':
            maybe(-7.0, 0.85, 3.1, 1.0)  # TV
    return b

def back_blocks(wid, y):
    b = []
    def maybe(cx, cw, cy, ch):
        if y_overlap(y, MAXD, cy, ch):
            b.append((cx - cw/2 - 0.16, cx + cw/2 + 0.16))
    if wid == 'signal':
        maybe(-3.0, 1.68, 2.0, 1.05)
    elif wid == 'crypt':
        maybe(-3.0, 1.10, 2.6, 1.10)
        maybe(3.0, 1.79, 2.6, 0.95)
    elif wid == 'crumb':
        maybe(0.0, 1.71, 3.7, 0.90)
    elif wid == 'pit':
        maybe(-1.0, 1.18, 3.65, 0.62)
    return b

ZLO, ZHI = -13.35, -1.35
XLO, XHI = -4.35, 4.35
for wid in ['signal', 'crypt', 'kart', 'crumb', 'diner', 'pit']:
    for y, tag in [(2.18, 'mid'), (3.50, 'high')]:
        add_rail(f'{wid}-L-{tag}', wid, y, ZLO, ZHI, side_blocks(wid, 'L', y), emit_left(wid))
        add_rail(f'{wid}-R-{tag}', wid, y, ZLO, ZHI, side_blocks(wid, 'R', y), emit_right(wid))
    for y, tag in [(2.20, 'mid'), (3.55, 'high')]:
        add_rail(f'{wid}-B-{tag}', wid, y, XLO, XHI, back_blocks(wid, y), emit_back(wid))

# ---------- pack pieces onto rails with zone quotas (own art first on lobby N) ----------
pieces = list(KEEP)
spots = []
placed_xyz = []

def too_close(x, y, z, fw, fh, zone):
    for px, py, pz, pfw, pfh, pzone in placed_xyz:
        if pzone != zone:
            continue
        if abs(y - py) > (fh + pfh) / 2 + 0.08:
            continue
        if (x - px) ** 2 + (z - pz) ** 2 < ((fw + pfw) / 2 + 0.10) ** 2:
            return True
    return False

# Fill order: lobby-N first (own art + a few), then each wing, then remaining lobby.
# Quotas leave room in every area.
QUOTA = {'lobby-N': 20, 'signal': 20, 'crypt': 16, 'kart': 20, 'crumb': 22, 'diner': 20, 'pit': 20,
         'lobby-S': 14, 'lobby-E': 8, 'lobby-W': 0}
# leftover after first pass goes to any remaining rails (lobby-W last)

def rail_bucket(name):
    if name.startswith('lobby-N'): return 'lobby-N'
    if name.startswith('lobby-S'): return 'lobby-S'
    if name.startswith('lobby-E'): return 'lobby-E'
    if name.startswith('lobby-W'): return 'lobby-W'
    return name.split('-')[0]

def pack_on_rails(rail_list, queue, quota_for=None, hard_cap=None):
    rail_used_local = collections.Counter()
    for rail in rail_list:
        if not queue:
            break
        bucket = rail_bucket(rail['name'])
        if quota_for is not None:
            if rail_used_local[bucket] >= quota_for.get(bucket, 0):
                continue
        y = rail['y']
        spans=free_spans(rail['lo'], rail['hi'], rail['blocked'])
        if rail['name']=='lobby-N-upper':
            spans=sorted(spans, key=lambda s: abs((s[0]+s[1])/2))
        for lo, hi in spans:
            cursor = lo + CLR
            while queue:
                if quota_for is not None and rail_used_local[bucket] >= quota_for.get(bucket, 0):
                    break
                if hard_cap and len(spots) >= hard_cap:
                    return rail_used_local
                p = queue[0]
                fw, fh = size_of(p)
                if cursor + fw + CLR > hi:
                    break
                axis = cursor + fw / 2
                rec = rail['emit'](axis, y, fw, fh)
                if too_close(rec['x'], rec['y'], rec['z'], fw, fh, rec['zone']):
                    cursor += 0.08
                    if cursor + fw + CLR > hi:
                        break
                    continue
                rec.update({
                    'id': p['id'], 'file': p['file'], 'name': p['name'],
                    'collection': p['collection'], 'artist': p['artist'],
                    'credit': p['credit'], 'plaque': p.get('plaque') or p['artist'],
                    'own': bool(p['own']), 'w': p['w'], 'h': p['h'],
                    'dur': p.get('duration') or 0,
                    'fw': round(fw, 3), 'fh': round(fh, 3), 'rail': rail['name'],
                })
                spots.append(rec)
                placed_xyz.append((rec['x'], rec['y'], rec['z'], fw, fh, rec['zone']))
                rail_used_local[rail['name']] += 1
                rail_used_local[bucket] += 1
                queue.pop(0)
                cursor += fw + GAP
    return rail_used_local

# pass 1: quota fill in priority order
# Own art first on lobby-N (upper, then mid, then lintel) so new GLITCHED SKULLZ
# hang with Coty's other ten.
from collections import OrderedDict
groups = OrderedDict()
for r in rails:
    groups.setdefault(rail_bucket(r['name']), []).append(r)
own_q = [p for p in pieces if p.get('own')]
rest_q = [p for p in pieces if not p.get('own')]
pack_on_rails(groups.get('lobby-N', []), own_q)
queue = own_q + rest_q
priority = ['lobby-N','signal','crypt','kart','crumb','diner','pit','lobby-S','lobby-E','lobby-W']
rail_used = collections.Counter()
for b in priority:
    used = pack_on_rails(groups.get(b, []), queue, quota_for={b: QUOTA.get(b, 0)})
    rail_used.update({k:v for k,v in used.items() if '-' in k and not k.startswith('lobby-') or k.count('-')>=1})
    # keep human rail names
    for k,v in used.items():
        if k in groups or k.startswith('lobby-') and k[7:] in ('N','S','E','W') and '-' not in k[7:]:
            continue
        rail_used[k] += v if False else 0
    # simpler: just recount at the end

# recount properly after pass 1+2
# pass 2: dump leftovers onto any remaining space (wings first, then lobby)
if queue:
    leftover_order = []
    # New add-on pieces sit at the end of the queue. Fill leftover lobby
    # spans first so they hang in visible open wall, then any wing gaps.
    for b in ['lobby-S','lobby-E','lobby-N','signal','crypt','kart','crumb','diner','pit','lobby-W']:
        leftover_order.extend(groups.get(b, []))
    pack_on_rails(leftover_order, queue)

rail_used = collections.Counter(s['rail'] for s in spots)
pi = len(pieces) - len(queue)
unplaced = queue

unplaced = pieces[pi:]
print(f'placed {len(spots)} / {len(pieces)}  unplaced {len(unplaced)}')
if unplaced:
    print('UNPLACED', [u['id'] for u in unplaced])

by_zone = collections.Counter(s['zone'] for s in spots)
print('by zone:', dict(by_zone))
print('by rail:')
for k, n in rail_used.items():
    print(f'  {n:3d}  {k}')

# write catalog and js data
cat = {
    'ver': '0.7.7',
    'count': len(spots),
    'src': 'gif-pack-2026-11-29/web + gal-add-2026-11-30 + gal-add-2026-11-30b + gal-add-2026-11-30c + gal-add-2026-12-01 + gal-add-2026-12-01b + gal-add-2026-12-02',
    'credit_note': MAN.get('credit_note', ''),
    'pieces': spots,
}
json.dump(cat, open(os.path.join(GAL, 'catalog.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, indent=2)

# compact JS (no pretty indent to keep bundle smaller)
js_path = os.path.join(ROOT, 'src', '06e-gal-data.js')
slim = []
for s in spots:
    slim.append({
        'id': s['id'], 'f': s['file'], 'n': s['name'], 'c': s['collection'],
        'a': s['artist'], 'cr': s['credit'], 'pl': s['plaque'], 'own': s['own'],
        'pw': s['w'], 'ph': s['h'], 'fw': s['fw'], 'fh': s['fh'],
        'zone': s['zone'], 'x': s['x'], 'y': s['y'], 'z': s['z'],
        'nx': s['nx'], 'nz': s['nz'],
    })
with open(js_path, 'w', encoding='utf-8') as out:
    out.write('// v0.7.7 gallery catalog (generated by tools/build_gallery.py) — do not hand-edit\n')
    note = ('Coty Lake owns GLITCHED SKULLZ and Mr. Toasty\'s Skullz. Every other piece is credited to its collection and artist. '
            'A few pack pieces were held back to follow Coty\'s brand rules (parody brands only; nothing crude or political).')
    out.write('const GAL_NOTE=' + json.dumps(note, ensure_ascii=False) + ';\n')
    out.write('const GAL_DATA=')
    json.dump(slim, out, ensure_ascii=False, separators=(',', ':'))
    out.write(';\n')
print('wrote', js_path, 'bytes', os.path.getsize(js_path))
print('gal mp4+thumbs', sum(os.path.getsize(os.path.join(dp, fn))
    for dp, _, fs in os.walk(GAL) for fn in fs if fn.endswith(('.mp4', '.jpg'))) / 1e6, 'MB')
