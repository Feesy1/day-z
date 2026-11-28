# [LEGACY / ONE-OFF ASSET SCRIPT] Не используется во время работы игры.
import os
from collections import deque
from PIL import Image

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR = os.environ.get("ZDAY_RAW_DIR", os.path.join(PROJECT_ROOT, "raw_sheets"))
SRC = os.path.join(RAW_DIR, "hero_arms_sprite_sheet_v3.jpg")
ROOT = os.path.join(PROJECT_ROOT, "assets", "parts")

def extract_chroma_row(img_rgb, y0, y1, out_path):
    w, _ = img_rgb.size
    crop = img_rgb.crop((0, y0, w, y1)).convert("RGBA")
    cw, ch = crop.size
    px = crop.load()

    def is_chroma_bg(r, g, b):
        # Strictly bright neon chroma green — never touches matte olive sleeves/gloves!
        return g >= 165 and (g - max(r, b)) >= 50

    visited = [[False] * cw for _ in range(ch)]
    q = deque()
    for x in range(cw):
        for y in (0, ch - 1):
            r, g, b, _ = px[x, y]
            if is_chroma_bg(r, g, b):
                visited[y][x] = True
                q.append((x, y))
    for y in range(ch):
        for x in (0, cw - 1):
            r, g, b, _ = px[x, y]
            if not visited[y][x] and is_chroma_bg(r, g, b):
                visited[y][x] = True
                q.append((x, y))

    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < cw and 0 <= ny < ch and not visited[ny][nx]:
                r, g, b, _ = px[nx, ny]
                if is_chroma_bg(r, g, b):
                    visited[ny][nx] = True
                    q.append((nx, ny))

    # 2-pass anti-halo edge cleanup (strip green fringe right next to transparent pixels)
    for _pass in range(2):
        to_clear = []
        to_despill = []
        for y in range(ch):
            for x in range(cw):
                r, g, b, a = px[x, y]
                if a == 0:
                    continue
                adj_trans = False
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < cw and 0 <= ny < ch and px[nx, ny][3] == 0:
                        adj_trans = True
                        break
                if adj_trans:
                    if g > 120 and g - max(r, b) > 25:
                        to_clear.append((x, y))
                    elif g > max(r, b) + 8 and max(r, b) < 85:
                        # Subtle green spill on dark comic outline -> pure ink black!
                        to_despill.append((x, y, (min(r, 22), min(g, 20), min(b, 26), a)))
        for x, y in to_clear:
            px[x, y] = (0, 0, 0, 0)
        for x, y, col in to_despill:
            px[x, y] = col

    # Tight crop to non-transparent bounding box with small 2px safety pad
    bbox = crop.getbbox()
    if not bbox:
        raise RuntimeError(f"Empty bbox for {out_path}")
    bx0, by0, bx1, by1 = bbox
    tight = crop.crop((bx0, by0, bx1, by1))

    # Measure exact vertical center of arm shaft & resize cleanly to max width 512px preserving exact aspect
    tw, th = tight.size
    new_w = 512
    new_h = max(32, int(round(th * (new_w / tw))))
    final = tight.resize((new_w, new_h), Image.Resampling.LANCZOS)
    final.save(out_path, "PNG", optimize=True)
    print(f"Saved {out_path}: raw=({tw}x{th}) -> final=({new_w}x{new_h}), aspect={round(new_w/new_h, 2)}")

im = Image.open(SRC).convert("RGB")
W, H = im.size
print(f"Source sheet: {W}x{H}")

# Clean 3 equal horizontal bands with huge green gaps between them
rows = [
    ("alex",   0,             int(H * 0.34)),
    ("vika",   int(H * 0.34), int(H * 0.66)),
    ("viktor", int(H * 0.66), H)
]
for hid, y0, y1 in rows:
    extract_chroma_row(im, y0, y1, os.path.join(ROOT, hid, "arm_full.png"))
