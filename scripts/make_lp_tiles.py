"""Cut David Lorenz's World Atlas 2025 (medium resolution, 1/40 degree) into small
grayscale tiles the app can read. Pixel value = light-pollution zone index x 17:
0 = zone 0, 1 = 1a, 2 = 1b, ... 14 = 7b.  Source: https://djlorenz.github.io/astronomy/lp/
Usage: python3 scripts/make_lp_tiles.py world2025_low3.png lp/"""
import sys, os
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
# atlas colours in zone order (0, 1a, 1b, 2a, 2b, 3a, 3b, 4a, 4b, 5a, 5b, 6a, 6b, 7a, 7b)
ZONES = [(0,0,0),(34,34,34),(66,66,66),(20,47,114),(33,84,216),(15,87,20),(31,161,42),(110,100,30),
         (184,166,37),(191,100,30),(253,150,80),(251,90,73),(251,153,138),(160,160,160),(242,242,242)]
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src)
pal = im.getpalette()
lut = bytearray(256)
for i in range(256):
    rgb = tuple(pal[i*3:i*3+3]) if pal and i*3+2 < len(pal) else (0, 0, 0)
    lut[i] = ZONES.index(rgb) * 17 if rgb in ZONES else 0
g = im.point(lut, 'L') if im.mode == 'P' else None
T = 160  # 4 degrees at 1/40 degree
W, H = g.size
n = 0
os.makedirs(out, exist_ok=True)
for tr in range(H // T):
    for tc in range(W // T):
        t = g.crop((tc*T, tr*T, tc*T+T, tr*T+T))
        if t.getextrema()[1] == 0:
            continue
        t.save(os.path.join(out, f'{tr}_{tc}.png'), optimize=True)
        n += 1
print(n, 'tiles')
