#!/usr/bin/env python3
"""Generate original high-res pixel-art atlases for Skullz: Crumb Dungeon.
All original. Jam is magenta fruit jam, never blood. No copied game art.
"""
from __future__ import annotations
import math, os, json
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path("/workspace/bumbo-game/assets/sprites")
PREVIEW = Path("/tmp/crumb-gfx")
OUT.mkdir(parents=True, exist_ok=True)
PREVIEW.mkdir(parents=True, exist_ok=True)

def C(h, a=255):
    h = h.lstrip("#")
    if len(h) == 6:
        r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
        return (r, g, b, a)
    if len(h) == 8:
        r, g, b, a = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), int(h[6:8], 16)
        return (r, g, b, a)
    raise ValueError(h)

# Palette
BLK  = C("#000000")
YEL  = C("#FFD400")
YELD = C("#C9A800")
YELL = C("#FFE86A")
YELW = C("#FFF4B0")
CHR  = C("#C8C8D4")
CHRH = C("#EEF0F8")
CHRM = C("#9A9AA8")
CHRL = C("#6E6E7A")
CHRD = C("#3A3A46")
CYAN = C("#00E8FF")
CYANL= C("#9AFFFF")
CYAND= C("#0088A0")
RED  = C("#FF2A4A")
REDD = C("#8A1020")
# bone
BONE = C("#E8DCC8")
BONEM= C("#C8B898")
BONED= C("#8A7860")
BONES= C("#5A4A38")
BONEH= C("#FFF6E8")
# ember
EMB  = C("#FF6A00")
EMBH = C("#FF3355")
EMBY = C("#FFE060")
EMBW = C("#FFF4C0")
EMBD = C("#A02800")
EMBK = C("#4A1000")
# crumb / toast
CRM  = C("#D4A056")
CRML = C("#F0D090")
CRMH = C("#FFE8B8")
CRMD = C("#8A5A28")
CRMK = C("#4A2A10")
CRMS = C("#C07030")
# butter
BUT  = C("#FFE066")
BUTL = C("#FFF6B0")
BUTD = C("#E0B020")
BUTK = C("#A07810")
WRAP = C("#F4E8B0")
WRAPH= C("#FFFCEC")
# jam — magenta strawberry, NEVER blood
JAM  = C("#FF4F9A")
JAML = C("#FF9EC8")
JAMH = C("#FFD0E8")
JAMD = C("#A01868")
JAMK = C("#6A1048")
JAMS = C("#FFF2A0")  # gold shine
LEAF = C("#7CB342")
LEAFD= C("#4A7A20")
# spark
SPK  = C("#00E8FF")
SPKL = C("#FFF380")
SPKW = C("#FFFFFF")
SPKD = C("#006888")
# wild
WILD = YEL
# ui
INK  = C("#D8D8E0")
MUTE = C("#8888A0")
GRN  = C("#6EE08A")
POIS = C("#7CFF4A")
POISD= C("#2A8A30")

TRANSP = (0, 0, 0, 0)

class Pix:
    def __init__(self, w, h, fill=TRANSP):
        self.w, self.h = w, h
        self.im = Image.new("RGBA", (w, h), fill)
        self.px = self.im.load()

    def p(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h and c and c[3] > 0:
            if c[3] == 255:
                self.px[x, y] = c
            else:
                dst = self.px[x, y]
                a = c[3] / 255.0
                ia = 1 - a
                self.px[x, y] = (
                    int(c[0]*a + dst[0]*ia),
                    int(c[1]*a + dst[1]*ia),
                    int(c[2]*a + dst[2]*ia),
                    min(255, int(c[3] + dst[3]*ia)),
                )

    def get(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h:
            return self.px[x, y]
        return TRANSP

    def rect(self, x, y, w, h, c):
        for yy in range(int(y), int(y+h)):
            for xx in range(int(x), int(x+w)):
                self.p(xx, yy, c)

    def hline(self, x, y, w, c):
        self.rect(x, y, w, 1, c)

    def vline(self, x, y, h, c):
        self.rect(x, y, 1, h, c)

    def diamond(self, cx, cy, r, c):
        for yy in range(-r, r+1):
            for xx in range(-r, r+1):
                if abs(xx) + abs(yy) <= r:
                    self.p(cx+xx, cy+yy, c)

    def ellipse(self, cx, cy, rx, ry, c):
        rx, ry = max(1, int(rx)), max(1, int(ry))
        for yy in range(-ry, ry+1):
            for xx in range(-rx, rx+1):
                if (xx*xx)/(rx*rx) + (yy*yy)/(ry*ry) <= 1.05:
                    self.p(cx+xx, cy+yy, c)

    def ring_ellipse(self, cx, cy, rx, ry, c, thick=1):
        rx, ry = max(1, int(rx)), max(1, int(ry))
        inner = 1.0 - (thick / max(rx, ry))
        for yy in range(-ry-1, ry+2):
            for xx in range(-rx-1, rx+2):
                v = (xx*xx)/(rx*rx+0.01) + (yy*yy)/(ry*ry+0.01)
                if inner*inner <= v <= 1.12:
                    self.p(cx+xx, cy+yy, c)

    def shade_ellipse(self, cx, cy, rx, ry, hi, mid, lo, outline=BLK, hx=-0.35, hy=-0.4):
        rx, ry = max(1, int(rx)), max(1, int(ry))
        for yy in range(-ry-1, ry+2):
            for xx in range(-rx-1, rx+2):
                v = (xx*xx)/(rx*rx+0.01) + (yy*yy)/(ry*ry+0.01)
                if v > 1.15:
                    continue
                if v > 1.0:
                    if outline:
                        self.p(cx+xx, cy+yy, outline)
                    continue
                # radial + light dir
                nx, ny = xx/(rx+0.01), yy/(ry+0.01)
                lit = 0.5 + 0.5 * (-(nx*hx + ny*hy))
                if v > 0.82:
                    col = lo
                elif lit > 0.78 and v < 0.45:
                    col = hi
                elif lit > 0.5:
                    col = mid
                else:
                    col = lo
                self.p(cx+xx, cy+yy, col)
        if outline:
            self.ring_ellipse(cx, cy, rx, ry, outline, 1)

    def line(self, x0, y0, x1, y1, c, t=1):
        x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
        dx, dy = abs(x1-x0), abs(y1-y0)
        sx = 1 if x0 < x1 else -1
        sy = 1 if y0 < y1 else -1
        err = dx - dy
        while True:
            if t == 1:
                self.p(x0, y0, c)
            else:
                self.rect(x0 - t//2, y0 - t//2, t, t, c)
            if x0 == x1 and y0 == y1:
                break
            e2 = 2*err
            if e2 > -dy:
                err -= dy
                x0 += sx
            if e2 < dx:
                err += dx
                y0 += sy

    def outline_opaque(self, color=BLK):
        """Draw a 1px outline around any opaque pixel that touches transparent."""
        edges = []
        for y in range(self.h):
            for x in range(self.w):
                if self.px[x, y][3] < 128:
                    # if neighbor opaque, this is outline candidate
                    for dx, dy in ((-1,0),(1,0),(0,-1),(0,1)):
                        nx, ny = x+dx, y+dy
                        if 0 <= nx < self.w and 0 <= ny < self.h and self.px[nx, ny][3] >= 128:
                            edges.append((x, y))
                            break
        for x, y in edges:
            self.p(x, y, color)

    def blit(self, other, x, y, flip_x=False):
        for yy in range(other.h):
            for xx in range(other.w):
                src = other.px[other.w-1-xx if flip_x else xx, yy]
                if src[3] > 0:
                    self.p(x+xx, y+yy, src)

    def fill_bucket(self, x, y, c):
        target = self.get(x, y)
        if target == c:
            return
        stack = [(x, y)]
        seen = set()
        while stack:
            px, py = stack.pop()
            if (px, py) in seen:
                continue
            seen.add((px, py))
            if self.get(px, py) != target:
                continue
            self.p(px, py, c)
            stack.extend(((px+1,py),(px-1,py),(px,py+1),(px,py-1)))

    def save(self, path):
        self.im.save(path)

    def scale(self, n):
        return self.im.resize((self.w*n, self.h*n), Image.NEAREST)


def bevel_frame(p: Pix, size, fill, hi, lo, ink=BLK, inner=None):
    s = size
    p.rect(0, 0, s, s, ink)
    p.rect(1, 1, s-2, s-2, lo)
    p.rect(1, 1, s-3, s-3, hi)
    p.rect(2, 2, s-4, s-4, fill)
    if inner:
        p.rect(3, 3, s-6, s-6, inner)
    # corner sparkle
    p.p(2, 2, CHRH if hi[1] > 180 else hi)
    p.p(s-3, s-3, ink)


# --------------- TILES 32x32, 4 frames ---------------

def draw_bone_icon(p, ox, oy, frame=0):
    # crossed femurs with knobby ends, 4-tone
    ang = 0.55 + (frame % 2) * 0.04
    def bone(cx, cy, a, pal):
        # shaft
        dx, dy = math.cos(a), math.sin(a)
        px, py = -dx*9, -dy*9
        for i in range(19):
            x = int(cx + px + dx*i)
            y = int(cy + py + dy*i)
            p.rect(x-1, y-1, 3, 3, pal[1])
            p.p(x, y-1, pal[0])
            p.p(x, y+1, pal[2])
        # knobs
        for side in (-1, 1):
            kx = int(cx + side*dx*9)
            ky = int(cy + side*dy*9)
            p.ellipse(kx, ky-2, 3, 3, pal[1])
            p.ellipse(kx, ky+2, 3, 3, pal[1])
            p.ellipse(kx, ky-2, 2, 2, pal[0])
            p.p(kx-1, ky-3, pal[0])
            p.ellipse(kx, ky+2, 2, 2, pal[2])
            # outline knobs
            p.ring_ellipse(kx, ky-2, 3, 3, pal[3], 1)
            p.ring_ellipse(kx, ky+2, 3, 3, pal[3], 1)
    pal_back = (BONEM, BONED, BONES, BLK)
    pal_front = (BONEH, BONE, BONED, BLK)
    bone(ox, oy, ang, pal_back)
    bone(ox, oy, -ang, pal_front)
    # center wrap highlight
    p.p(ox, oy, BONEH)
    p.p(ox+1, oy, BONE)


def draw_ember_icon(p, ox, oy, frame=0):
    # multi-layer flame, flicker by frame
    flick = [0, -1, 1, 0][frame % 4]
    # outer dark
    pts_outer = [
        (0, 10), (-5, 8), (-6, 5), (-4, 2), (-2, 0),
        (0, -8+flick), (1, -5), (3, -3), (5, 1), (6, 5), (4, 9), (2, 11),
    ]
    def fill_poly_approx(cx, cy, pts, c):
        # scanline from bounding box, winding-ish using ellipse stacks
        xs = [cx+x for x,y in pts]
        ys = [cy+y for x,y in pts]
        # simpler: stacked ellipses / rects for flame shape
    # body stacked
    p.ellipse(ox, oy+4, 6, 8, EMBD)
    p.ellipse(ox, oy+3, 5, 8, EMB)
    p.ellipse(ox, oy+2, 4, 7, EMBH)
    p.ellipse(ox, oy+4, 3, 6, EMBY)
    p.ellipse(ox, oy+5, 2, 4, EMBW)
    # tips
    p.rect(ox-1, oy-8+flick, 2, 8, EMB)
    p.rect(ox, oy-10+flick, 1, 6, EMBH)
    p.p(ox, oy-11+flick, EMBY)
    # side lick
    p.rect(ox-5, oy-1+(frame%2), 3, 5, EMB)
    p.rect(ox+3, oy-3-flick, 3, 6, EMB)
    p.p(ox-5, oy-2+(frame%2), EMBH)
    p.p(ox+5, oy-4-flick, EMBH)
    # sparks
    if frame % 2 == 0:
        p.p(ox-7, oy-4, EMBY)
        p.p(ox+7, oy-2, EMB)
    else:
        p.p(ox-6, oy-6, EMB)
        p.p(ox+6, oy, EMBY)
    # base ember coal
    p.ellipse(ox, oy+9, 4, 2, EMBK)
    p.ellipse(ox, oy+8, 3, 2, EMBD)


def draw_crumb_icon(p, ox, oy, frame=0):
    # toast slice, 3/4 view, sesame, crust, butter gleam
    # crust (rounded rectangle)
    p.rect(ox-9, oy-8, 18, 18, CRMK)
    p.ellipse(ox-9, oy-8, 3, 3, CRMK)
    p.rect(ox-9, oy-8, 18, 3, CRMD)
    p.rect(ox-9, oy-8, 3, 18, CRMD)
    p.rect(ox+7, oy-8, 3, 18, CRMK)
    p.rect(ox-9, oy+8, 18, 3, CRMK)
    # bread face
    p.rect(ox-7, oy-6, 14, 14, CRM)
    p.rect(ox-6, oy-5, 12, 12, CRML)
    # inner gradient
    p.rect(ox-5, oy-4, 8, 6, CRMH)
    # crust lip inner
    p.rect(ox-7, oy-6, 14, 1, CRMS)
    p.rect(ox-7, oy-6, 1, 14, CRMD)
    # bite on top-right
    p.ellipse(ox+7, oy-7, 4, 4, C("#1A1008"))
    p.ellipse(ox+8, oy-5, 3, 3, C("#1A1008"))
    # restore a bit of crust around bite
    p.p(ox+5, oy-7, CRMD)
    p.p(ox+4, oy-8, CRMD)
    # sesame seeds
    seeds = [(-3,-2),(1,-1),(-1,2),(3,3),(-4,4),(2,-3)]
    for i,(sx,sy) in enumerate(seeds):
        col = CRMD if i%2==0 else CRMK
        p.p(ox+sx, oy+sy, col)
        p.p(ox+sx+1, oy+sy, CRMK)
    # tiny butter pat (optional gleam on frame)
    if frame % 2 == 0:
        p.rect(ox-2, oy+1, 5, 3, BUT)
        p.p(ox-1, oy+1, BUTL)


def draw_butter_icon(p, ox, oy, frame=0):
    # foil wrapper + ridged butter pat
    # wrapper back
    p.rect(ox-10, oy-4, 20, 12, CHRD)
    p.rect(ox-10, oy-5, 20, 4, WRAPH)
    p.rect(ox-10, oy-4, 20, 3, WRAP)
    # gold band
    p.rect(ox-10, oy-5, 20, 1, YEL)
    p.rect(ox-10, oy-3, 20, 1, YELD)
    # pat
    p.rect(ox-8, oy-2, 16, 10, BUTK)
    p.rect(ox-8, oy-2, 16, 9, BUTD)
    p.rect(ox-7, oy-1, 14, 7, BUT)
    p.rect(ox-6, oy-1, 8, 3, BUTL)
    # ridges
    for i in range(3):
        p.hline(ox-6, oy+1+i*2, 12, BUTD)
        p.hline(ox-6, oy+2+i*2, 6, BUTL)
    # foil folds at sides
    p.rect(ox-11, oy-2, 3, 10, WRAP)
    p.rect(ox+8, oy-2, 3, 10, C("#D8CCA0"))
    p.vline(ox-10, oy-2, 10, YELD)
    p.vline(ox+10, oy-2, 10, BUTK)
    # shine
    p.p(ox-4, oy, C("#FFFFFF"))
    if frame % 2:
        p.p(ox-3, oy, BUTL)


def draw_jam_icon(p, ox, oy, frame=0):
    # mason jar of strawberry jam, gingham lid, leaf, seeds. NEVER blood.
    # glass jar body
    p.rect(ox-6, oy-2, 13, 14, JAMK)
    p.rect(ox-5, oy-1, 11, 12, JAMD)
    p.rect(ox-4, oy, 9, 10, JAM)
    # highlight (glass)
    p.rect(ox-3, oy, 3, 6, JAML)
    p.rect(ox-3, oy+1, 2, 3, JAMH)
    p.p(ox-2, oy+2, JAMS)  # gold shine, not white-red
    # seeds (dark magenta)
    seeds = [(1,2),(2,5),(-1,6),(1,8),(3,4),(0,4)]
    for sx, sy in seeds:
        p.p(ox+sx, oy+sy, JAMK)
    # glass rim
    p.rect(ox-6, oy-3, 13, 2, CHRH)
    p.rect(ox-5, oy-3, 11, 1, C("#FFFFFF", 180))
    # gingham lid (yellow + magenta checks)
    p.rect(ox-7, oy-8, 15, 6, YEL)
    for ix in range(0, 15, 3):
        p.rect(ox-7+ix, oy-8, 2, 6, JAM)
    p.rect(ox-7, oy-6, 15, 1, JAMD)
    p.rect(ox-7, oy-8, 15, 1, YELD)
    # lid outline
    p.hline(ox-7, oy-9, 15, BLK)
    p.hline(ox-7, oy-3, 15, BLK)
    p.vline(ox-7, oy-8, 6, BLK)
    p.vline(ox+7, oy-8, 6, BLK)
    # strawberry leaf
    p.rect(ox+5, oy-11, 5, 3, LEAF)
    p.p(ox+9, oy-12, LEAF)
    p.p(ox+6, oy-11, LEAFD)
    p.p(ox+8, oy-10, LEAFD)
    # jar bottom glass
    p.rect(ox-5, oy+11, 11, 1, CHRL)
    p.p(ox-4, oy+11, CHRH)
    # drip on frame 2
    if frame == 2:
        p.rect(ox+3, oy+12, 2, 2, JAM)
        p.p(ox+3, oy+14, JAML)


def draw_spark_icon(p, ox, oy, frame=0):
    # lightning bolt with glow core
    jitter = [-1, 0, 1, 0][frame % 4]
    ox = ox + jitter
    bolt = [
        (2, -11), (4, -11), (1, -3), (5, -3), (3, -1),
        (6, -1), (-1, 11), (0, 4), (-3, 4), (-1, 1), (-5, 1), (2, -11)
    ]
    # outer glow
    for dx, dy in ((-1,0),(1,0),(0,-1),(0,1)):
        for i in range(len(bolt)-1):
            x0,y0 = bolt[i]; x1,y1 = bolt[i+1]
            p.line(ox+x0+dx, oy+y0+dy, ox+x1+dx, oy+y1+dy, CYAND, 2)
    # mid
    for i in range(len(bolt)-1):
        x0,y0 = bolt[i]; x1,y1 = bolt[i+1]
        p.line(ox+x0, oy+y0, ox+x1, oy+y1, SPK, 2)
    # core
    p.line(ox+1, oy-8, ox-1, oy-2, SPKL, 1)
    p.line(ox-1, oy-2, ox+2, oy+2, SPKW, 1)
    p.line(ox+2, oy+2, ox-1, oy+8, SPKL, 1)
    # sparks
    offs = [(8, -4), (-8, 2), (7, 6), (-7, -7), (0, -13)]
    for i,(sx,sy) in enumerate(offs):
        if (frame+i) % 2 == 0:
            p.p(ox+sx, oy+sy, SPKL)
            p.p(ox+sx+1, oy+sy, SPK)
            p.p(ox+sx, oy+sy-1, CYAN)


def draw_wild_icon(p, ox, oy, frame=0):
    # crystal skull, yellow + chrome, RGB split
    split = 1 if frame % 2 == 0 else 0
    def skull(dx, col, eye):
        cx, cy = ox+dx, oy
        p.ellipse(cx, cy-2, 8, 8, col)
        p.rect(cx-6, cy-2, 13, 8, col)
        p.rect(cx-5, cy+5, 11, 5, col)
        # jaw
        p.rect(cx-4, cy+8, 9, 4, col)
        # eyes
        p.ellipse(cx-3, cy, 3, 3, BLK)
        p.ellipse(cx+3, cy, 3, 3, BLK)
        p.p(cx-3, cy, eye)
        p.p(cx+3, cy, eye)
        # nose
        p.p(cx, cy+3, BLK)
        p.p(cx-1, cy+4, BLK)
        p.p(cx+1, cy+4, BLK)
        # teeth
        p.vline(cx-2, cy+8, 3, BLK)
        p.vline(cx, cy+8, 3, BLK)
        p.vline(cx+2, cy+8, 3, BLK)
    # RGB ghosts
    skull(-1-split, C("#00E8FF", 140), CYAN)
    skull(1+split, C("#FF2A4A", 140), RED)
    skull(0, YEL, CYAN)
    # chrome highlight
    p.p(ox-4, oy-7, CHRH)
    p.p(ox-3, oy-8, CHRH)
    # crystal ridge
    p.p(ox, oy-8, CHRH)
    p.diamond(ox, oy-6, 2, CHRH)


def make_tile(typ, frame=0, locked=False, size=32):
    bg = {
        "bone": C("#1C1810"), "ember": C("#1C0C06"), "crumb": C("#1C1208"),
        "butter": C("#1C1806"), "jam": C("#180610"), "spark": C("#031018"),
        "wild": C("#121018"),
    }[typ]
    fill = {
        "bone": C("#2A241C"), "ember": C("#2A1208"), "crumb": C("#2A1C0C"),
        "butter": C("#2A2408"), "jam": C("#240818"), "spark": C("#041820"),
        "wild": C("#16141A"),
    }[typ]
    frame_c = {
        "bone": BONE, "ember": EMB, "crumb": CRM, "butter": BUT,
        "jam": JAM, "spark": SPK, "wild": YEL,
    }[typ]
    hi = {
        "bone": BONEH, "ember": EMBY, "crumb": CRMH, "butter": BUTL,
        "jam": JAML, "spark": SPKL, "wild": YELW,
    }[typ]
    lo = {
        "bone": BONED, "ember": EMBD, "crumb": CRMD, "butter": BUTD,
        "jam": JAMD, "spark": SPKD, "wild": YELD,
    }[typ]
    p = Pix(size, size, TRANSP)
    bevel_frame(p, size, fill, hi, lo, BLK, inner=bg)
    # inner well shade
    p.rect(4, size-6, size-8, 2, C("#000000", 80))
    p.rect(size-6, 4, 2, size-8, C("#000000", 80))
    cx = cy = size//2
    if typ == "bone":
        draw_bone_icon(p, cx, cy, frame)
    elif typ == "ember":
        draw_ember_icon(p, cx, cy, frame)
    elif typ == "crumb":
        draw_crumb_icon(p, cx, cy, frame)
    elif typ == "butter":
        draw_butter_icon(p, cx, cy, frame)
    elif typ == "jam":
        draw_jam_icon(p, cx, cy, frame)
    elif typ == "spark":
        draw_spark_icon(p, cx, cy, frame)
    elif typ == "wild":
        draw_wild_icon(p, cx, cy, frame)
    if locked:
        # yellow twist-tie
        p.rect(11, 0, 10, 3, YEL)
        p.rect(14, 0, 4, 6, YELD)
        p.rect(13, 1, 2, 2, YELW)
        # lock corners
        p.rect(4, 4, 3, 3, YEL)
        p.rect(size-7, 4, 3, 3, YEL)
        p.rect(4, size-7, 3, 3, YEL)
        p.rect(size-7, size-7, 3, 3, YEL)
        p.ring_ellipse(cx, cy, 12, 12, C("#FFD400", 180), 1)
    return p


# --------------- ENEMIES 64x64 ---------------

def enemy_canvas():
    return Pix(64, 64, TRANSP)


def crust_gremlin(frame="idle0"):
    p = enemy_canvas()
    # animation offsets
    bob = {"idle0": 0, "idle1": -1, "idle2": 0, "idle3": 1, "hit": -2, "death": 8}.get(frame, 0)
    lean = {"hit": 3, "death": 6}.get(frame, 0)
    mohawk = {"idle1": -1, "idle3": 1, "hit": 2}.get(frame, 0)
    def o(x, y):
        return x+lean, y+bob
    # shadow
    p.ellipse(32, 60, 14, 3, C("#000000", 110))
    # legs
    lx1, ly1 = o(22, 46)
    lx2, ly2 = o(38, 46)
    if frame != "death":
        p.rect(lx1, ly1, 6, 12, CRMD)
        p.rect(lx2, ly2, 6, 12, CRMD)
        p.rect(lx1, ly1+10, 7, 4, CRMK)  # feet
        p.rect(lx2, ly2+10, 7, 4, CRMK)
        p.rect(lx1+1, ly1, 3, 8, CRM)
        p.rect(lx2+1, ly2, 3, 8, CRM)
    # loaf body
    bx, by = o(32, 36)
    if frame == "death":
        # crumbled chunks
        for i, (cx, cy, r) in enumerate([(24, 48, 6),(36, 50, 5),(30, 42, 7),(42, 46, 4),(20, 44, 4)]):
            p.shade_ellipse(cx, cy, r, r-1, CRMH, CRM, CRMD, CRMK)
            p.p(cx, cy, CRMK)
        return p
    p.shade_ellipse(bx, by, 14, 11, CRMH, CRM, CRMD, CRMK)
    # sesame on body
    for sx, sy in ((-5,-2),(3,1),(-2,4),(6,-3),(0,-5)):
        p.p(bx+sx, by+sy, CRMK)
    # skinny arms
    ax, ay = o(16, 34)
    p.rect(ax-6, ay, 10, 4, CRMD)
    p.rect(ax-8, ay+3, 4, 8, CRMD)
    p.ellipse(ax-8, ay+10, 3, 3, CRM)  # fist
    ax2, ay2 = o(48, 32)
    arm_up = 0 if "idle" in str(frame) and frame != "idle2" else -3
    p.rect(ax2-2, ay2+arm_up, 10, 4, CRMD)
    p.rect(ax2+6, ay2+arm_up+2, 4, 8, CRMD)
    p.ellipse(ax2+8, ay2+arm_up+10, 3, 3, CRM)
    # pointed head
    hx, hy = o(32, 20)
    p.shade_ellipse(hx, hy, 9, 9, CRML, CRM, CRMD, CRMK)
    # triangular mohawk (crust spikes)
    for i, (mx, mh) in enumerate(((-5, 8), (0, 13), (5, 8))):
        top = hy - 8 - mh + mohawk*(1 if i==1 else 0)
        # triangle
        for yy in range(int(mh)+4):
            w = max(1, int((1 - yy/(mh+4)) * 4) )
            yy2 = hy-6-yy
            col = CRMK if yy < 3 else CRMD
            p.rect(hx+mx-w, yy2, w*2+1, 1, col)
            if yy < 2:
                p.p(hx+mx, yy2, CRMK)
        # highlight edge
        p.p(hx+mx-1, hy-10, CRM)
    # face
    eye_open = frame != "idle3"
    if eye_open:
        p.ellipse(hx-4, hy-1, 3, 3, BLK)
        p.ellipse(hx+4, hy-1, 3, 3, BLK)
        p.p(hx-4, hy-2, YEL)
        p.p(hx+4, hy-2, YEL)
        if frame == "hit":
            p.p(hx-3, hy-2, CYAN)
            p.p(hx+5, hy-2, RED)
    else:
        p.hline(hx-6, hy-1, 5, BLK)
        p.hline(hx+2, hy-1, 5, BLK)
    # mouth
    p.rect(hx-3, hy+4, 7, 2, CRMK)
    p.p(hx-2, hy+4, CRMH)
    # eyebrows angry
    p.line(hx-6, hy-5, hx-2, hy-4, CRMK, 1)
    p.line(hx+2, hy-4, hx+6, hy-5, CRMK, 1)
    if frame == "hit":
        # impact spark
        p.diamond(hx+12, hy-8, 3, YEL)
        p.p(hx+12, hy-8, CHRH)
    return p


def butter_slime(frame="idle0"):
    p = enemy_canvas()
    drip = {"idle0": 2, "idle1": 4, "idle2": 6, "idle3": 3, "hit": 1, "death": 0}.get(frame, 2)
    squash = 1.0 if frame != "hit" else 1.2
    flatten = frame == "death"
    p.ellipse(32, 60, 20, 3, C("#000000", 100))
    if flatten:
        p.shade_ellipse(32, 54, 26, 6, BUTL, BUT, BUTD, BUTK)
        p.ellipse(24, 52, 3, 2, BLK)
        p.ellipse(40, 52, 3, 2, BLK)
        # puddle drips
        p.rect(16, 58, 3, 5, BUT)
        p.rect(44, 58, 4, 4, BUTD)
        return p
    ry = int(14 / squash)
    rx = int(22 * squash)
    cy = 42 + (4 if frame=="hit" else 0)
    p.shade_ellipse(32, cy+6, rx, 8, BUTD, BUTD, BUTK, BUTK)  # base puddle
    p.shade_ellipse(32, cy, rx-2, ry, BUTL, BUT, BUTD, BUTK)
    p.shade_ellipse(32, cy-6, 12, 8, BUTL, BUT, BUTD, None)
    # highlight glob
    p.ellipse(24, cy-6, 6, 4, BUTL)
    p.p(22, cy-8, C("#FFFFFF"))
    # drips
    p.rect(16, cy+12, 4, drip+2, BUT)
    p.ellipse(18, cy+12+drip+2, 2, 2, BUTD)
    p.rect(44, cy+12, 5, drip, BUT)
    p.ellipse(46, cy+12+drip, 3, 2, BUTL)
    # eyes on the mound
    blink = frame == "idle2"
    if blink:
        p.hline(26, cy-8, 5, BLK)
        p.hline(36, cy-8, 5, BLK)
    else:
        p.ellipse(28, cy-8, 4, 4, BLK)
        p.ellipse(38, cy-8, 4, 4, BLK)
        p.p(27, cy-9, CHRH)
        p.p(37, cy-9, CHRH)
        p.p(29, cy-8, CHRH)
        p.p(39, cy-8, CHRH)
    # smile
    p.hline(29, cy-1, 8, BUTK)
    p.p(28, cy-2, BUTK)
    p.p(37, cy-2, BUTK)
    if frame == "hit":
        p.diamond(48, cy-16, 3, YEL)
    return p


def fork_ghoul(frame="idle0"):
    p = enemy_canvas()
    sway = {"idle0": 0, "idle1": 1, "idle2": 0, "idle3": -1, "hit": 3, "death": 8}.get(frame, 0)
    bend = 18 if frame == "death" else 0
    p.ellipse(32, 61, 8, 2, C("#000000", 100))
    def sx(x, y):
        # lean more at the top
        return int(x + sway * (1 - y/64) * 3), int(y+bend*y/64)
    # legs spindly
    x,y = sx(24, 50)
    p.rect(x, y, 3, 12, CHRL)
    p.rect(x-2, y+10, 6, 3, CHRD)
    x,y = sx(38, 50)
    p.rect(x, y, 3, 12, CHRL)
    p.rect(x, y+10, 6, 3, CHRD)
    # skinny torso
    x,y = sx(30, 28)
    p.rect(x, y, 5, 24, CHRL)
    p.rect(x+1, y, 3, 24, CHR)
    p.p(x+2, y+4, CHRH)
    # hip
    x,y = sx(26, 48)
    p.rect(x, y, 13, 4, CHRM)
    # neck plate
    x,y = sx(27, 22)
    p.rect(x, y, 11, 8, CHR)
    p.rect(x+1, y+1, 9, 3, CHRH)
    # eye slits
    p.rect(x+2, y+4, 3, 2, RED if frame!="death" else CHRD)
    p.rect(x+6, y+4, 3, 2, RED if frame!="death" else CHRD)
    if frame in ("idle1", "idle3", "hit"):
        p.p(x+3, y+4, C("#FF8890"))
    # fork head — two long tines
    x,y = sx(20, 2)
    # crossbar
    bx, by = sx(18, 20)
    p.rect(bx, by, 28, 5, CHRH)
    p.rect(bx, by, 28, 2, C("#FFFFFF"))
    p.rect(bx, by+4, 28, 1, CHRL)
    # tines
    for txo, glow in ((0, True), (16, True)):
        tx, ty = sx(20+txo, 0)
        h = 22
        p.rect(tx, ty, 7, h, CHR)
        p.rect(tx+1, ty, 4, h, CHRH)
        p.rect(tx+2, ty, 2, h, C("#FFFFFF"))
        p.rect(tx, ty, 7, 1, CYAN if frame!="death" else CHRL)
        # tapered tip
        p.rect(tx+1, ty-2, 5, 2, CHRH)
        p.rect(tx+2, ty-4, 3, 2, CHR)
        p.p(tx+3, ty-5, CYAN)
        if frame == "hit":
            p.p(tx+3, ty-7, YEL)
    if frame == "death":
        # bent
        p.rect(20, 30, 24, 3, CHRL)
    return p


def bagel_bat(frame="idle0"):
    p = enemy_canvas()
    flap = {"idle0": -6, "idle1": 2, "idle2": 8, "idle3": 0, "hit": -10, "death": 14}.get(frame, 0)
    fall = 10 if frame=="death" else 0
    rot_hint = frame=="death"
    p.ellipse(32, 60, 10, 2, C("#000000", 90))
    cy = 32+fall
    # wings
    def wing(side, flap):
        # side: -1 left, +1 right
        bx = 32 + side*12
        by = cy - flap//2
        # membrane
        col_d = C("#2A1508")
        col = C("#3A2010")
        col_h = C("#5A3820")
        for i in range(14):
            yy = by + int(i*0.6)
            w = 14 - i//2
            p.rect(bx + (0 if side>0 else -w), yy, w, 2, col if i%3 else col_d)
        # bone finger
        p.line(bx, by-2, bx+side*16, by+4-flap//3, col_h, 2)
        p.line(bx, by-2, bx+side*12, by+10, CRMD, 1)
        p.p(bx+side*16, by+3, CRMH)
    if not rot_hint or True:
        wing(-1, flap)
        wing(1, -flap if frame=="hit" else flap)
    # bagel ring
    outer = C("#5A3010")
    mid = C("#C07030")
    inner = C("#8A4A18")
    char = C("#2A1508")
    p.ellipse(32, cy, 14, 14, outer)
    p.ellipse(32, cy, 12, 12, mid)
    p.ellipse(32, cy, 11, 11, inner)
    # char spots
    for sx,sy in ((-7,-6),(8,-4),(-6,7),(7,6),(0,-10),(9,2)):
        p.p(32+sx, cy+sy, char)
        p.p(32+sx+1, cy+sy, CRMK)
    # hole
    p.ellipse(32, cy, 5, 5, C("#0A0806"))
    p.ring_ellipse(32, cy, 5, 5, CRMK, 1)
    p.p(30, cy-2, YELD)  # gleam in hole? no, on ring
    # eyes on the ring (top)
    blink = frame=="idle3"
    if blink:
        p.hline(24, cy-8, 4, BLK)
        p.hline(36, cy-8, 4, BLK)
    else:
        p.ellipse(26, cy-8, 3, 3, BLK)
        p.ellipse(38, cy-8, 3, 3, BLK)
        p.p(26, cy-9, EMB)
        p.p(38, cy-9, EMB)
    if frame=="hit":
        p.diamond(48, cy-16, 3, YEL)
    return p


def cord_snake(frame="idle0"):
    p = enemy_canvas()
    wiggle = {"idle0": 0, "idle1": 2, "idle2": 0, "idle3": -2, "hit": 3, "death": 0}.get(frame, 0)
    p.ellipse(40, 60, 12, 2, C("#000000", 90))
    if frame=="death":
        # straightened unplugged cord
        p.rect(6, 40, 48, 6, C("#1A1A22"))
        p.rect(8, 42, 44, 2, YEL)
        p.rect(50, 36, 10, 12, CHR)
        return p
    # winding body segments
    segs = []
    for i in range(8):
        x = 4 + i*6
        y = 44 - i*3 + int(math.sin((i+wiggle)*0.9)*4)
        segs.append((x, y))
    for i,(x,y) in enumerate(segs):
        body = C("#2A2A36") if i%2 else C("#1A1A22")
        p.shade_ellipse(x+4, y+3, 6, 5, CHRL, body, BLK, BLK)
        # yellow stripe
        p.rect(x+2, y+2, 5, 2, YEL)
        p.p(x+3, y+2, YELW)
    # plug head
    hx, hy = segs[-1][0]+6, segs[-1][1]-10
    p.rect(hx, hy, 14, 14, CHRD)
    p.rect(hx+1, hy+1, 12, 12, CHR)
    p.rect(hx+2, hy+2, 10, 5, CHRH)
    # prongs
    p.rect(hx+3, hy-7, 3, 8, CHRM)
    p.rect(hx+8, hy-7, 3, 8, CHRM)
    p.rect(hx+3, hy-8, 3, 2, CHRH)
    p.rect(hx+8, hy-8, 3, 2, CHRH)
    # eyes
    glow = CYAN if frame!="hit" else YEL
    p.rect(hx+3, hy+7, 3, 3, glow)
    p.rect(hx+8, hy+7, 3, 3, glow)
    p.p(hx+4, hy+7, CYANL)
    p.p(hx+9, hy+7, CYANL)
    # spark tongue
    if frame in ("idle1", "idle3", "hit"):
        p.rect(hx+14, hy+8, 6, 2, SPK)
        p.p(hx+20, hy+7, SPKL)
        p.p(hx+20, hy+9, SPK)
        p.p(hx+18, hy+6, CYAN)
    return p


def chrome_screamer(frame="idle0"):
    p = enemy_canvas()
    scream = {"idle0": 0, "idle1": 1, "idle2": 2, "idle3": 1, "hit": 4, "death": 0}.get(frame, 0)
    p.ellipse(32, 61, 16, 3, C("#000000", 110))
    if frame=="death":
        # collapsed visor, static body
        p.shade_ellipse(32, 44, 20, 12, CHRL, CHRD, BLK, BLK)
        p.rect(14, 28, 36, 10, CHRD)
        p.rect(16, 30, 32, 6, C("#0A0A12"))
        for i in range(8):
            p.hline(16, 30+i, 32, CYAN if i%2==0 else RED)
        return p
    # jagged shoulders
    p.rect(2, 32, 16, 16, CHRD)
    p.rect(46, 32, 16, 16, CHRD)
    # shoulder spikes
    for sx in (2, 8, 46, 54):
        p.rect(sx, 24, 5, 12, CHRL)
        p.p(sx+2, 22, CHR)
    p.rect(0, 36, 6, 18, CHRD)
    p.rect(58, 36, 6, 18, CHRD)
    # wide body
    p.shade_ellipse(32, 42, 20, 16, CHRH, CHR, CHRL, CHRD)
    p.rect(12, 32, 40, 22, CHR)
    p.rect(13, 33, 38, 8, CHRH)
    p.rect(13, 33, 16, 4, C("#FFFFFF"))
    # visor
    p.rect(14, 12, 36, 20, BLK)
    p.rect(15, 13, 34, 18, C("#0A0A12"))
    # visor glow
    vis = CYAN if frame!="hit" else RED
    p.rect(17, 18, 30, 6, vis)
    p.rect(18, 19, 28, 3, CYANL if frame!="hit" else C("#FF8890"))
    # RGB split
    p.rect(16, 18, 28, 6, C("#FF2A4A", 80))
    p.rect(20, 18, 28, 6, C("#00E8FF", 60))
    # antenna
    p.rect(12, 4, 3, 12, CHR)
    p.rect(49, 4, 3, 12, CHR)
    p.ellipse(13, 3, 4, 3, YEL)
    p.ellipse(50, 3, 4, 3, YEL)
    p.p(13, 2, YELW)
    p.p(50, 2, YELW)
    # trapezoid scream mouth
    mw = 14 + scream
    mh = 8 + scream
    mx, my = 32-mw//2, 44
    p.rect(mx, my, mw, mh, C("#0A0A12"))
    # teeth
    for i in range(4):
        p.rect(mx+2+i*4, my+1, 3, 5, CHRH)
    p.rect(mx+1, my, mw-2, 1, CHRH)
    if frame=="hit":
        p.diamond(56, 10, 4, YEL)
    return p


def hive_skull(frame="idle0"):
    p = enemy_canvas()
    pulse = {"idle0": 0, "idle1": 1, "idle2": 0, "idle3": -1, "hit": 2, "death": 0}.get(frame, 0)
    p.ellipse(32, 61, 16, 3, C("#000000", 110))
    if frame=="death":
        cells = [(18,40),(32,46),(44,40),(24,52),(40,52)]
        for i,(cx,cy) in enumerate(cells):
            p.shade_ellipse(cx, cy, 6, 6, CHRL, CHRD, BLK, BLK)
            p.p(cx-2, cy-1, BLK)
            p.p(cx+2, cy-1, BLK)
        return p
    # insectoid legs
    legs = [(10, 44, 8, 18), (18, 48, 6, 14), (42, 48, 6, 14), (50, 44, 8, 18),
            (8, 40, 10, 4), (50, 40, 10, 4)]
    for x,y,w,h in legs:
        p.rect(x, y, 3 if w<10 else 4, h, CHRL)
        p.rect(x, y+h-2, w, 3, CHRD)
        p.p(x+1, y, CHR)
    # hexagonal cells — 7 cluster
    cells = [
        (32, 22, YEL, True),
        (20, 18, CHR, False),
        (44, 18, CHRH, False),
        (16, 30, CHRL, False),
        (48, 30, CHR, False),
        (24, 38, CHRM, False),
        (40, 38, CHR, False),
    ]
    for i,(cx,cy,col,core) in enumerate(cells):
        ox = pulse if i%2==0 else -pulse//2
        r = 8 if core else 7
        hi = YELW if core else CHRH
        mid = col
        lo = YELD if core else CHRL
        # hex-ish: ellipse + flat sides
        p.shade_ellipse(cx+ox, cy, r, r-1, hi, mid, lo, BLK)
        # flatten hex sides
        p.rect(cx+ox-r+2, cy-r+1, (r-2)*2, 2, mid)
        # skull face
        ey = CYAN if core else BLK
        p.rect(cx+ox-3, cy-2, 2, 3, BLK)
        p.rect(cx+ox+2, cy-2, 2, 3, BLK)
        if core:
            p.p(cx+ox-3, cy-2, CYAN)
            p.p(cx+ox+2, cy-2, CYAN)
            if frame in ("idle1","idle3"):
                p.p(cx+ox-3, cy-2, YEL)
        p.rect(cx+ox-1, cy+2, 3, 2, BLK)
        # teeth
        p.p(cx+ox, cy+3, mid)
    # antenna
    p.rect(31, 4, 3, 10, CHR)
    p.rect(28, 3, 9, 2, CYAN)
    p.p(28, 2, CYANL)
    p.p(36, 2, CYANL)
    if frame=="hit":
        p.diamond(54, 8, 4, YEL)
    return p


ENEMY_FNS = {
    "crust_gremlin": crust_gremlin,
    "butter_slime": butter_slime,
    "fork_ghoul": fork_ghoul,
    "burnt_bagel_bat": bagel_bat,
    "cord_snake": cord_snake,
    "chrome_screamer": chrome_screamer,
    "hive_skull": hive_skull,
}
FRAMES = ["idle0","idle1","idle2","idle3","hit","death"]


# --------------- HERO SKULLS 64x64 ---------------

SKULL_PALS = {
    "Chrome Phantom": {
        "shell": CHR, "hi": CHRH, "mid": CHRM, "lo": CHRL, "dk": CHRD,
        "glow": CYAN, "eye": CYAN, "eye2": CYANL, "metal": True,
    },
    "Cobalt Core": {
        "shell": C("#2450D0"), "hi": C("#68A0FF"), "mid": C("#3A68E0"),
        "lo": C("#102060"), "dk": C("#081038"),
        "glow": C("#68A0FF"), "eye": YEL, "eye2": YELW, "metal": False,
    },
    "Crimson Cyborg": {
        "shell": C("#8A2030"), "hi": C("#E04058"), "mid": C("#C02040"),
        "lo": C("#401018"), "dk": C("#20080C"),
        "glow": RED, "eye": RED, "eye2": C("#FF8890"), "metal": True,
    },
    "Gunmetal Ghost": {
        "shell": C("#4A4A58"), "hi": C("#8A8A98"), "mid": C("#5A5A68"),
        "lo": C("#2A2A32"), "dk": C("#141418"),
        "glow": C("#8A90A0"), "eye": CHR, "eye2": CHRH, "metal": True,
    },
    "Rose Gold Requiem": {
        "shell": C("#D4A090"), "hi": C("#F0C8C0"), "mid": C("#D4A090"),
        "lo": C("#8A5850"), "dk": C("#4A2828"),
        "glow": C("#E09090"), "eye": C("#E09090"), "eye2": C("#F0C8C0"), "metal": True,
    },
    "Toxic Ooze": {
        "shell": C("#2A8A30"), "hi": C("#7CFF4A"), "mid": C("#5CDB4F"),
        "lo": C("#164818"), "dk": C("#0A240C"),
        "glow": POIS, "eye": POIS, "eye2": C("#C8FF90"), "metal": False,
    },
}
TINTS = {
    "Amethyst Bloom": C("#B05CFF"),
    "Ice Shard": C("#A8E8FF"),
    "Raw Quartz": C("#E8E0D0"),
    "Smoke Quartz": C("#8A90A0"),
}
GLITCHES = {
    "Neon Rift": CYAN,
    "Matrix Bleed": POIS,
    "Redline": RED,
    "Reactor Leak": EMB,
}


def mini_text(p, s, x, y, c, scale=1):
    # 3x5 caps for glove print
    F = {
        "M": ["101","111","101","101","101"],
        "R": ["110","101","110","101","101"],
        ".": ["000","000","000","000","010"],
        "T": ["111","010","010","010","010"],
        "O": ["010","101","101","101","010"],
        "A": ["010","101","111","101","101"],
        "S": ["011","100","010","001","110"],
        "Y": ["101","101","010","010","010"],
        " ": ["000","000","000","000","000"],
    }
    cx = x
    for ch in s:
        g = F.get(ch, F["."])
        for row, bits in enumerate(g):
            for col, b in enumerate(bits):
                if b=="1":
                    p.rect(cx+col*scale, y+row*scale, scale, scale, c)
        cx += (3+1)*scale


def hero_skull(color_name, tint_name="Raw Quartz", glitch_name="Neon Rift",
               frame="idle0", gloves=True, size=64):
    pal = SKULL_PALS[color_name]
    tint = TINTS[tint_name]
    glitch = GLITCHES[glitch_name]
    p = Pix(size, size, TRANSP)
    bob = {"idle0": 0, "idle1": -1, "idle2": 0, "idle3": 1, "hit": -2}.get(frame, 0)
    cy = 26 + bob
    cx = 32
    # shadow
    p.ellipse(cx, 60, 14, 3, C("#000000", 100))
    # RGB ghost (slight)
    for dx, col in ((-2, C("#00E8FF", 70)), (2, C("#FF2A4A", 70))):
        p.ellipse(cx+dx, cy, 16, 16, col)
    # cranium — 4 tone shaded ellipse
    p.shade_ellipse(cx, cy, 16, 16, pal["hi"], pal["shell"], pal["lo"], BLK, hx=-0.4, hy=-0.55)
    # slightly wider cheek
    p.shade_ellipse(cx, cy+4, 15, 13, pal["hi"], pal["shell"], pal["lo"], None)
    # forehead highlight
    p.ellipse(cx-5, cy-8, 7, 4, pal["hi"])
    p.p(cx-6, cy-9, C("#FFFFFF") if pal.get("metal") else pal["hi"])
    # jaw
    p.rect(cx-9, cy+12, 19, 10, pal["shell"])
    p.rect(cx-8, cy+12, 17, 2, pal["hi"])
    p.rect(cx-9, cy+19, 19, 4, pal["lo"])
    p.hline(cx-9, cy+22, 19, BLK)
    p.vline(cx-9, cy+12, 11, BLK)
    p.vline(cx+9, cy+12, 11, BLK)
    # cheek hollows
    p.ellipse(cx-11, cy+8, 4, 5, pal["lo"])
    p.ellipse(cx+11, cy+8, 4, 5, pal["lo"])
    # eye sockets (deep)
    for ex in (-6, 6):
        p.ellipse(cx+ex, cy+2, 5, 6, BLK)
        p.ellipse(cx+ex, cy+2, 4, 5, pal["dk"])
        # glow
        p.ellipse(cx+ex, cy+2, 3, 3, pal["glow"])
        p.p(cx+ex, cy+1, pal["eye2"])
        p.p(cx+ex-1, cy+2, pal["eye"])
        # lower lid
        p.hline(cx+ex-3, cy+6, 7, pal["lo"])
    # nose cavity
    p.p(cx, cy+8, BLK)
    p.p(cx-1, cy+9, BLK)
    p.p(cx+1, cy+9, BLK)
    p.p(cx, cy+10, pal["dk"])
    # teeth grille
    p.rect(cx-6, cy+14, 13, 6, BLK)
    for i in range(5):
        p.rect(cx-5+i*3, cy+14, 2, 5, pal["hi"] if i%2==0 else pal["shell"])
    # forehead gem, shape by tint
    if tint_name == "Amethyst Bloom":
        p.diamond(cx, cy-8, 5, tint)
        p.diamond(cx, cy-8, 3, C("#D090FF"))
        p.p(cx-1, cy-9, C("#F0D0FF"))
    elif tint_name == "Ice Shard":
        # shard triangle
        for i in range(8):
            w = 1+i//2
            p.rect(cx-w, cy-14+i, w*2+1, 1, tint if i>2 else C("#FFFFFF"))
        p.p(cx, cy-14, C("#FFFFFF"))
    elif tint_name == "Smoke Quartz":
        p.ellipse(cx, cy-8, 5, 4, tint)
        p.ellipse(cx-1, cy-9, 3, 2, CHRM)
        p.p(cx-2, cy-9, CHRH)
    else:  # Raw Quartz
        p.ellipse(cx, cy-8, 5, 4, tint)
        p.ellipse(cx-1, cy-9, 3, 2, C("#FFFFFF"))
        p.p(cx-2, cy-10, C("#FFFFFF"))
    # glitch streaks (animated)
    if frame in ("idle1", "idle3", "hit"):
        p.rect(cx-14, cy-2, 28, 1, C(glitch[:3].hex() if False else "#00E8FF" , 0))
    # streak color
    ga = 200 if frame in ("idle1","hit") else 140
    gc = (glitch[0], glitch[1], glitch[2], ga)
    p.rect(cx-14, cy-4 + (0 if frame!="idle2" else 2), 28, 2, gc)
    p.rect(cx-8, cy+10, 8, 1, gc)
    if frame == "hit":
        p.rect(cx-16, cy+2, 10, 2, gc)
    # toxic drips
    if color_name == "Toxic Ooze":
        p.rect(cx-10, cy+22, 3, 4+(frame=="idle1"), pal["hi"])
        p.rect(cx+8, cy+22, 2, 3, pal["mid"])
        p.ellipse(cx-9, cy+26, 2, 2, pal["hi"])
    # Crimson cyber lines
    if color_name == "Crimson Cyborg":
        p.rect(cx-16, cy+6, 6, 1, RED)
        p.rect(cx+10, cy+6, 6, 1, RED)
        p.p(cx-16, cy+6, pal["eye2"])
    if gloves:
        # black sleeves
        p.rect(6, 48+bob, 14, 6, BLK)
        p.rect(44, 48+bob, 14, 6, BLK)
        p.rect(7, 48+bob, 12, 2, C("#2A2A32"))
        p.rect(45, 48+bob, 12, 2, C("#2A2A32"))
        # yellow gloves
        gy = 52+bob
        # left
        p.rect(4, gy, 18, 10, YELD)
        p.rect(5, gy, 16, 8, YEL)
        p.rect(6, gy, 8, 3, YELW)
        # fingers
        for i,fx in enumerate((4, 8, 12, 16)):
            p.rect(fx, gy+7, 4, 5, YEL)
            p.p(fx+1, gy+7, YELW)
        p.p(5, gy+9, YELD)  # thumb
        # right
        p.rect(42, gy, 18, 10, YELD)
        p.rect(43, gy, 16, 8, YEL)
        p.rect(50, gy, 8, 3, YELW)
        for i,fx in enumerate((42, 46, 50, 54)):
            p.rect(fx, gy+7, 4, 5, YEL)
            p.p(fx+1, gy+7, YELW)
        # print MR. / TOASTY in tiny black
        mini_text(p, "MR.", 6, gy+1, BLK, 1)
        mini_text(p, "TOASTY", 43, gy+1, BLK, 1)
        # outline gloves
        p.hline(4, gy, 18, BLK)
        p.hline(42, gy, 18, BLK)
    return p


# --------------- ICONS 32x32 for spells/items ---------------

def icon_bg(p, col=C("#16141A")):
    bevel_frame(p, 32, col, CHRM, CHRD, BLK, C("#0A0A12"))

def make_icons():
    icons = {}
    # oven mitt
    p = Pix(32, 32, TRANSP); icon_bg(p)
    p.rect(8, 6, 16, 18, YEL)
    p.rect(9, 7, 14, 8, YELW)
    p.rect(8, 20, 16, 6, BLK)
    p.rect(6, 10, 6, 8, YEL)  # thumb
    mini_text(p, "MT", 11, 10, BLK, 1)
    icons["oven_mitt"] = p
    # popup spring
    p = Pix(32, 32, TRANSP); icon_bg(p)
    p.rect(14, 6, 4, 20, CHR)
    for y in (8, 12, 16, 20):
        p.rect(8, y, 16, 2, CYAN)
    p.ellipse(16, 6, 5, 3, YEL)
    icons["popup_spring"] = p
    # rusty coil
    p = Pix(32, 32, TRANSP); icon_bg(p, C("#1C0C06"))
    for i in range(5):
        p.ellipse(16, 8+i*4, 8-i//2, 3, EMB if i%2==0 else EMBD)
    p.ellipse(16, 16, 4, 4, EMBY)
    icons["rusty_coil"] = p
    # bread tie
    p = Pix(32, 32, TRANSP); icon_bg(p)
    p.rect(6, 14, 20, 4, YEL)
    p.rect(14, 8, 4, 16, YELD)
    p.rect(8, 10, 16, 2, YELW)
    icons["bread_tie"] = p
    # golden toast
    p = Pix(32, 32, TRANSP); icon_bg(p, C("#1C1806"))
    p.rect(7, 8, 18, 16, YELD)
    p.rect(8, 9, 16, 14, YEL)
    p.rect(10, 11, 12, 10, YELW)
    p.p(12, 13, C("#FFFFFF"))
    icons["golden_toast"] = p
    # flash toast
    p = Pix(32, 32, TRANSP); icon_bg(p, C("#1C0C06"))
    p.rect(8, 10, 16, 12, CRM)
    p.rect(9, 11, 14, 10, CRML)
    # flash
    p.line(16, 4, 16, 28, YEL, 2)
    p.line(6, 16, 26, 16, YEL, 2)
    p.p(16, 4, EMBW)
    icons["flash_toast"] = p
    # bone rattle
    p = Pix(32, 32, TRANSP); icon_bg(p, C("#1C1810"))
    draw_bone_icon(p, 16, 16, 0)
    icons["bone_rattle"] = p
    # grave shuffle
    p = Pix(32, 32, TRANSP); icon_bg(p)
    p.rect(8, 8, 16, 16, CHRD)
    p.rect(10, 10, 12, 12, CHRL)
    p.p(14, 14, CYAN)
    p.p(18, 18, RED)
    p.rect(12, 20, 8, 2, CHR)
    icons["grave_shuffle"] = p
    # ice shard
    p = Pix(32, 32, TRANSP); icon_bg(p, C("#041820"))
    for i in range(12):
        w = 1+i//3
        p.rect(16-w, 6+i, w*2, 1, C("#A8E8FF") if i>3 else C("#FFFFFF"))
    p.p(16, 5, C("#FFFFFF"))
    p.rect(14, 18, 5, 8, C("#A8E8FF"))
    icons["ice_shard"] = p
    return icons


# --------------- BACKGROUND TILES / DECOR ---------------

def make_bg_preview():
    """A sample 1280x720 layered room for visual QA (not used at runtime)."""
    w, h = 640, 360
    p = Pix(w, h, C("#07070B"))
    # far wall bricks
    brick = C("#16141E")
    brick2 = C("#1C1A28")
    mortar = C("#0A0A12")
    p.rect(0, 0, w, 220, C("#101018"))
    for row in range(0, 14):
        off = (row%2)*8
        for col in range(-1, 42):
            x, y = col*16+off, row*14
            p.rect(x, y, 15, 13, brick if (col+row)%3 else brick2)
            p.hline(x, y, 15, mortar)
            p.vline(x, y, 13, mortar)
            if (col+row)%7==0:
                p.p(x+3, y+4, C("#00E8FF", 30))
    # hanging cables
    for i, x in enumerate((40, 120, 300, 480, 600)):
        for y in range(0, 160):
            xx = x + int(math.sin(y*0.1+i)*3)
            p.p(xx, y, CHRD)
            if y%20==0:
                p.p(xx+1, y, YELD)
    # CRT TVs on wall
    def tv(x, y, tw, th, on=True):
        p.rect(x-3, y-3, tw+6, th+10, CHRD)
        p.rect(x-2, y-2, tw+4, th+6, CHRL)
        p.rect(x, y, tw, th, BLK)
        if on:
            for i in range(20):
                yy = y + (i*7+x)%th
                col = CYAN if i%3==0 else (RED if i%3==1 else CHR)
                p.hline(x, yy, tw, (col[0], col[1], col[2], 80))
            # no signal tiny
        p.rect(x+4, y+th+2, 6, 4, CHRD)
        p.rect(x+tw-16, y+th+2, 12, 3, YEL)
    tv(30, 40, 70, 48)
    tv(200, 20, 90, 60)
    tv(500, 36, 80, 52, True)
    # mid kitchen: oven, shelves, pans
    # grimy counter
    p.rect(0, 210, w, 20, C("#2A2420"))
    p.rect(0, 210, w, 3, C("#3A342C"))
    p.rect(0, 228, w, 2, BLK)
    # oven
    p.rect(40, 150, 80, 62, CHRD)
    p.rect(44, 154, 72, 44, BLK)
    p.rect(48, 158, 64, 36, C("#1A0C08"))
    p.rect(50, 170, 20, 8, EMBD)  # glow
    p.rect(52, 172, 12, 4, EMB)
    p.rect(60, 200, 16, 6, CHRL)  # dial
    p.ellipse(68, 203, 4, 4, YEL)
    # hanging pan
    p.ellipse(180, 130, 18, 10, CHRL)
    p.ellipse(180, 130, 14, 7, CHRD)
    p.rect(178, 100, 4, 24, CHRM)
    # toast rack
    p.rect(280, 176, 40, 34, CHRD)
    for i in range(4):
        p.rect(284+i*9, 168, 6, 40, CHRL)
        p.rect(285+i*9, 172, 4, 16, CRM if i%2 else CRMD)
    # floor tiles with perspective-ish
    p.rect(0, 230, w, 130, C("#101014"))
    for y in range(230, 360, 16):
        fade = (y-230)/130
        for x in range(0, w, 20):
            col = C("#1A1A22") if ((x//20)+(y//16))%2==0 else C("#14141A")
            p.rect(x, y, 19, 15, col)
            if (x+y)%80==0:
                p.p(x+4, y+4, C("#D4A056", 80))  # crumb
            if (x+y)%110==0:
                p.p(x+8, y+8, C("#FFE066", 60))  # grease
    # caution stripe near floor front
    for x in range(0, w, 24):
        p.rect(x, 340, 12, 8, YEL)
        p.rect(x+12, 340, 12, 8, BLK)
    # cables on floor
    for y in range(250, 330, 30):
        for x in range(0, w):
            yy = y + int(math.sin(x*0.08)*4)
            p.p(x, yy, C("#1A1A22"))
            if x%16==0:
                p.p(x, yy, YELD)
    # vignette-ish corners already dark
    return p


def assemble():
    # TILE ATLAS: 7 types x 4 frames, plus locked variants of frame 0. 32x32.
    types = ["bone","ember","crumb","butter","jam","spark","wild"]
    tw, th = 32, 32
    nfr = 4
    tile_atlas = Image.new("RGBA", (tw*(nfr+1), th*len(types)), TRANSP)
    tile_meta = {"tw": tw, "th": th, "types": types, "frames": nfr, "locked_col": nfr}
    for ti, t in enumerate(types):
        for f in range(nfr):
            im = make_tile(t, f, False).im
            tile_atlas.paste(im, (f*tw, ti*th), im)
        im = make_tile(t, 0, True).im
        tile_atlas.paste(im, (nfr*tw, ti*th), im)
    tile_atlas.save(OUT/"tiles.png")
    tile_atlas.resize((tile_atlas.width*4, tile_atlas.height*4), Image.NEAREST).save(PREVIEW/"tiles_x4.png")

    # ENEMY ATLAS: 7 kinds x 6 frames, 64x64
    kinds = list(ENEMY_FNS.keys())
    ew, eh = 64, 64
    en_atlas = Image.new("RGBA", (ew*len(FRAMES), eh*len(kinds)), TRANSP)
    for ki, k in enumerate(kinds):
        for fi, fr in enumerate(FRAMES):
            im = ENEMY_FNS[k](fr).im
            en_atlas.paste(im, (fi*ew, ki*eh), im)
    en_atlas.save(OUT/"enemies.png")
    en_atlas.resize((en_atlas.width*3, en_atlas.height*3), Image.NEAREST).save(PREVIEW/"enemies_x3.png")

    # Playable heroes use SkulRz portraits; fallback skulls are procedural in sprites.js.

    # ICONS
    icons = make_icons()
    names = list(icons.keys())
    ic_atlas = Image.new("RGBA", (32*len(names), 32), TRANSP)
    for i,n in enumerate(names):
        ic_atlas.paste(icons[n].im, (i*32, 0), icons[n].im)
    ic_atlas.save(OUT/"icons.png")
    ic_atlas.resize((ic_atlas.width*4, ic_atlas.height*4), Image.NEAREST).save(PREVIEW/"icons_x4.png")

    # Individual enemy previews (idle0 x4)
    sheet = Image.new("RGBA", (64*7*3, 64*3), C("#101018"))
    for i,k in enumerate(kinds):
        im = ENEMY_FNS[k]("idle0").im.resize((64*3,64*3), Image.NEAREST)
        sheet.paste(im, (i*64*3, 0), im)
    sheet.save(PREVIEW/"enemies_idle_x3.png")

    bg = make_bg_preview()
    bg.im.resize((1280, 720), Image.NEAREST).save(PREVIEW/"bg_preview.png")
    bg.save(PREVIEW/"bg_640.png")

    meta = {
        "tiles": {"file": "tiles.png", "tw": 32, "th": 32, "types": types, "frames": nfr, "locked_col": nfr},
        "enemies": {"file": "enemies.png", "tw": 64, "th": 64, "kinds": kinds, "frames": FRAMES},
        "icons": {"file": "icons.png", "tw": 32, "th": 32, "names": names},
    }
    (OUT/"atlas.json").write_text(json.dumps(meta, indent=2))
    print("wrote", OUT)
    print("previews", PREVIEW)
    return meta

if __name__ == "__main__":
    assemble()
