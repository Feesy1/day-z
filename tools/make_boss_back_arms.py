# [LEGACY / ONE-OFF ASSET SCRIPT] Не используется во время работы игры.
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")

# 1. Butcher back forearm (chained purple forearm + clenched fist, without cleaver blade)
bf = Image.open(os.path.join(ASSETS, "parts", "butcher", "arm_fore.png")).convert("RGBA")
bw, bh = bf.size
# Cleaver blade is x < 0.64; fist + forearm is x >= 0.63
bf_back = bf.crop((int(bw * 0.61), 0, bw, bh))
px = bf_back.load()
cw, ch = bf_back.size
# Cleanly trim any residual horizontal handle stub on far left of fist (x < 8px)
for y in range(ch):
    for x in range(10):
        if px[x, y][3] > 0 and x < 5:
            px[x, y] = (0, 0, 0, 0)
        elif px[x, y][3] > 0 and x < 9:
            px[x, y] = (12, 14, 20, px[x, y][3])
bf_back.save(os.path.join(ASSETS, "parts", "butcher", "arm_fore_back.png"), "PNG")
print("Saved butcher/arm_fore_back.png:", bf_back.size)

# 2. Warden back forearm (yellow-black armored forearm + gloved fist, without shock-baton blade)
wf = Image.open(os.path.join(ASSETS, "parts", "warden", "arm_fore.png")).convert("RGBA")
ww, wh = wf.size
wf_back = wf.crop((int(ww * 0.64), 0, ww, wh))
pxw = wf_back.load()
cw2, ch2 = wf_back.size
for y in range(ch2):
    for x in range(10):
        if pxw[x, y][3] > 0 and x < 5:
            pxw[x, y] = (0, 0, 0, 0)
        elif pxw[x, y][3] > 0 and x < 9:
            pxw[x, y] = (12, 14, 20, pxw[x, y][3])
wf_back.save(os.path.join(ASSETS, "parts", "warden", "arm_fore_back.png"), "PNG")
print("Saved warden/arm_fore_back.png:", wf_back.size)
