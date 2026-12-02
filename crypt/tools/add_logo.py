#!/usr/bin/env python3
"""Optimise a title logo for the Crypt: python3 tools/add_logo.py <image> -> src/assets/logo.webp (max 1024 wide, ~q82), then rebuild."""
import sys,os
from PIL import Image
src=sys.argv[1];d=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
im=Image.open(src).convert('RGB');w,h=im.size
if w>1024:im=im.resize((1024,round(h*1024/w)),Image.LANCZOS)
os.makedirs(f'{d}/src/assets',exist_ok=True);out=f'{d}/src/assets/logo.webp';im.save(out,'WEBP',quality=82,method=6)
print(out,im.size,os.path.getsize(out),'bytes')
