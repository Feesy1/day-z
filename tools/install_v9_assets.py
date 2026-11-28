# [LEGACY / ONE-OFF ASSET SCRIPT] Не используется во время работы игры.
import os
from collections import deque
from PIL import Image, ImageOps, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRAIN = os.environ.get("ZDAY_RAW_DIR", os.path.join(ROOT, "raw_sheets"))
ASSETS = os.path.join(ROOT, "assets")
SCRATCH = os.path.join(BRAIN, "scratch")
os.makedirs(SCRATCH, exist_ok=True)
os.makedirs(os.path.join(ASSETS, "pins"), exist_ok=True)


def key_white_clean(pil_img, thr=236):
    """Floodfill background white from all 4 borders + anti-aliased edge de-fringing so ZERO white halo remains."""
    rgba = pil_img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    visited = bytearray(w * h)
    q = deque()

    def is_bg_white(r, g, b):
        return r >= thr and g >= thr and b >= thr and (max(r, g, b) - min(r, g, b)) <= 26

    for x in range(w):
        for y in (0, 1, h - 2, h - 1):
            if 0 <= y < h:
                idx = y * w + x
                if not visited[idx]:
                    r, g, b, a = px[x, y]
                    if a == 0 or is_bg_white(r, g, b):
                        visited[idx] = 1
                        q.append((x, y))
    for y in range(h):
        for x in (0, 1, w - 2, w - 1):
            if 0 <= x < w:
                idx = y * w + x
                if not visited[idx]:
                    r, g, b, a = px[x, y]
                    if a == 0 or is_bg_white(r, g, b):
                        visited[idx] = 1
                        q.append((x, y))

    while q:
        cx, cy = q.popleft()
        px[cx, cy] = (0, 0, 0, 0)
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not visited[nidx]:
                    r, g, b, a = px[nx, ny]
                    if a == 0 or is_bg_white(r, g, b):
                        visited[nidx] = 1
                        q.append((nx, ny))

    # 2-pass outer-fringe choke: strip light grey/white JPEG anti-alias halo touching transparent pixels
    for _ in range(2):
        to_adjust = []
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if a == 0:
                    continue
                touches_bg = False
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1),
                               (x - 1, y - 1), (x + 1, y - 1), (x - 1, y + 1), (x + 1, y + 1)):
                    if nx < 0 or ny < 0 or nx >= w or ny >= h or px[nx, ny][3] == 0:
                        touches_bg = True
                        break
                if touches_bg:
                    lum = 0.299 * r + 0.587 * g + 0.114 * b
                    sat = max(r, g, b) - min(r, g, b)
                    if lum > 205 and sat < 32:
                        to_adjust.append((x, y, 0, 0, 0, 0))
                    elif lum > 150 and sat < 28:
                        na = int(a * max(0.0, (215 - lum) / 75.0))
                        # Darken bright border pixel toward ink outline
                        to_adjust.append((x, y, int(r * 0.35), int(g * 0.35), int(b * 0.35), na))
        for x, y, nr, ng, nb, na in to_adjust:
            px[x, y] = (nr, ng, nb, na)

    bbox = rgba.getbbox()
    if not bbox:
        return rgba
    x0, y0, x1, y1 = bbox
    out = Image.new("RGBA", (x1 - x0 + 4, y1 - y0 + 4), (0, 0, 0, 0))
    out.paste(rgba.crop(bbox), (2, 2))
    return out


def crop_norm(img, box):
    w, h = img.size
    return img.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))


def save_square_icon(rgba, out_path, size=192):
    w, h = rgba.size
    scale = min((size - 8) / max(1, w), (size - 8) / max(1, h))
    nw, nh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
    resized = rgba.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.paste(resized, ((size - nw) // 2, (size - nh) // 2))
    canvas.save(out_path, "PNG")


# 1. Install Human-Scale 2-Tier Prison Background (1600x896)
prison_src = Image.open(os.path.join(BRAIN, "bg_zd_prison_1795788775571.jpg")).convert("RGB")
pw, ph = prison_src.size
# Resize to 1600x896 cleanly
prison_out = prison_src.resize((1600, 896), Image.Resampling.LANCZOS)
prison_out.save(os.path.join(ASSETS, "bg_zd_prison.jpg"), "JPEG", quality=92)
print("Saved bg_zd_prison.jpg:", prison_out.size)

# 2. Install 3 Bold Thick-Inked Comic City Maps (1600x896)
map_sources = [
    ("sector_1_old_town_map_v2_1795788774622.jpg", "city_map_act1.jpg"),
    ("city_map_act2_1795788848718.jpg", "city_map_act2.jpg"),
    ("city_map_act3_1795788881944.jpg", "city_map_act3.jpg"),
]
for src_name, dst_name in map_sources:
    m_img = Image.open(os.path.join(BRAIN, src_name)).convert("RGB")
    # Center-crop to 16:8.96 aspect if square/different, else direct Lanczos!
    mw, mh = m_img.size
    target_asp = 1600.0 / 896.0
    cur_asp = mw / float(mh)
    if abs(cur_asp - target_asp) > 0.08:
        if cur_asp < target_asp:
            new_h = int(round(mw / target_asp))
            y0 = (mh - new_h) // 2
            m_img = m_img.crop((0, y0, mw, y0 + new_h))
        else:
            new_w = int(round(mh * target_asp))
            x0 = (mw - new_w) // 2
            m_img = m_img.crop((x0, 0, x0 + new_w, mh))
    m_out = m_img.resize((1600, 896), Image.Resampling.LANCZOS)
    m_out.save(os.path.join(ASSETS, dst_name), "JPEG", quality=92)
    print("Saved", dst_name, "from", (mw, mh))

# 3. Extract Generator & Bio-Cocoon Props
props_sheet = Image.open(os.path.join(BRAIN, "zombie_diary_props_sheet_1795788747657.jpg"))
gen_rgba = key_white_clean(crop_norm(props_sheet, (0.02, 0.05, 0.49, 0.95)))
coc_rgba = key_white_clean(crop_norm(props_sheet, (0.50, 0.05, 0.99, 0.95)))
for rgba_p, name_p, th in [(gen_rgba, "prop_generator.png", 320), (coc_rgba, "prop_cocoon.png", 320)]:
    rw, rh = rgba_p.size
    nw = int(round(th * (rw / float(rh))))
    rgba_p.resize((nw, th), Image.Resampling.LANCZOS).save(os.path.join(ASSETS, name_p), "PNG")
    print("Saved", name_p, (nw, th))

# 4. Extract 7 Comic Map Medallions
med_sheet = Image.open(os.path.join(BRAIN, "map_mission_medallions_sheet_1795789015069.jpg"))
med_boxes = [
    ("pin_clear.png",  (0.005, 0.02, 0.330, 0.47)),
    ("pin_evac.png",   (0.335, 0.02, 0.662, 0.47)),
    ("pin_defend.png", (0.668, 0.02, 0.995, 0.47)),
    ("pin_hive.png",   (0.005, 0.50, 0.330, 0.98)),
    ("pin_boss.png",   (0.333, 0.50, 0.666, 0.98)),
    ("pin_waves.png",  (0.668, 0.50, 0.995, 0.98)),
]
for fname, box in med_boxes:
    rgba_m = key_white_clean(crop_norm(med_sheet, box))
    save_square_icon(rgba_m, os.path.join(ASSETS, "pins", fname), 192)
    print("Saved medallion:", fname)

hunt_sheet = Image.open(os.path.join(BRAIN, "zombie_bounty_medallion_icon_v2_1795789522517.jpg"))
save_square_icon(key_white_clean(hunt_sheet), os.path.join(ASSETS, "pins", "pin_hunt.png"), 192)
print("Saved medallion: pin_hunt.png")


# 5. Slice & Orient Modular Boss Parts (ALL facing LEFT -X!)
def rot_trim(rgba, deg):
    if deg == 0:
        return rgba
    r = rgba.rotate(deg, resample=Image.Resampling.BICUBIC, expand=True)
    bb = r.getbbox()
    if not bb:
        return r
    out = Image.new("RGBA", (bb[2] - bb[0] + 4, bb[3] - bb[1] + 4), (0, 0, 0, 0))
    out.paste(r.crop(bb), (2, 2))
    return out


def save_part(folder, name, rgba, max_dim=280):
    os.makedirs(folder, exist_ok=True)
    w, h = rgba.size
    if max(w, h) > max_dim:
        sc = max_dim / float(max(w, h))
        rgba = rgba.resize((max(1, int(round(w * sc))), max(1, int(round(h * sc)))), Image.Resampling.LANCZOS)
    p = os.path.join(folder, name + ".png")
    rgba.save(p, "PNG")
    return rgba.size


# 5a. Butcher
butcher_src = Image.open(os.path.join(BRAIN, "butcher_boss_sprite_parts_final_1795788890152.jpg"))
b_dir = os.path.join(ASSETS, "parts", "butcher")
b_parts = {
    "head":      ImageOps.mirror(key_white_clean(crop_norm(butcher_src, (0.015, 0.015, 0.292, 0.435)))),
    "torso":     ImageOps.mirror(key_white_clean(crop_norm(butcher_src, (0.312, 0.015, 0.658, 0.452)))),
    "arm_upper": key_white_clean(crop_norm(butcher_src, (0.675, 0.050, 0.985, 0.415))),
    "arm_fore":  rot_trim(key_white_clean(crop_norm(butcher_src, (0.015, 0.510, 0.482, 0.920))), -22),
    "thigh":     ImageOps.mirror(key_white_clean(crop_norm(butcher_src, (0.506, 0.515, 0.702, 0.900)))),
    "shin":      ImageOps.mirror(key_white_clean(crop_norm(butcher_src, (0.730, 0.515, 0.985, 0.910)))),
}
for k, im in b_parts.items():
    print("butcher", k, save_part(b_dir, k, im, 300))

# 5b. Warden
warden_src = Image.open(os.path.join(BRAIN, "iron_warden_sprite_sheet_final_1795788892603.jpg")).convert("RGB")
# Mask out upper-arm label/elbow area when extracting forearm+baton
warden_fore_src = warden_src.copy()
draw_wf = ImageDraw.Draw(warden_fore_src)
ww, wh = warden_fore_src.size
draw_wf.rectangle([0, 0, int(ww * 0.34), int(wh * 0.75)], fill=(255, 255, 255))

w_dir = os.path.join(ASSETS, "parts", "warden")
w_parts = {
    "head":      key_white_clean(crop_norm(warden_src, (0.02, 0.02, 0.345, 0.332))),
    "torso":     ImageOps.mirror(key_white_clean(crop_norm(warden_src, (0.355, 0.02, 0.675, 0.448)))),
    "shield":    ImageOps.mirror(key_white_clean(crop_norm(warden_src, (0.695, 0.02, 0.988, 0.480)))),
    "arm_upper": rot_trim(key_white_clean(crop_norm(warden_src, (0.02, 0.400, 0.245, 0.692))), -86),
    "arm_fore":  rot_trim(key_white_clean(crop_norm(warden_fore_src, (0.02, 0.585, 0.540, 0.935))), -20),
    "thigh":     ImageOps.mirror(key_white_clean(crop_norm(warden_src, (0.555, 0.580, 0.750, 0.905)))),
    "shin":      ImageOps.mirror(key_white_clean(crop_norm(warden_src, (0.765, 0.580, 0.988, 0.942)))),
}
for k, im in w_parts.items():
    print("warden", k, save_part(w_dir, k, im, 300))

# 5c. Overlord
overlord_src = Image.open(os.path.join(BRAIN, "crimson_bio_overlord_parts_sheet_v2_1795788965788.jpg"))
o_dir = os.path.join(ASSETS, "parts", "overlord")
o_parts = {
    "head":      key_white_clean(crop_norm(overlord_src, (0.01, 0.01, 0.34, 0.42))),
    "torso":     key_white_clean(crop_norm(overlord_src, (0.34, 0.01, 0.71, 0.52))),
    "arm_upper": rot_trim(key_white_clean(crop_norm(overlord_src, (0.72, 0.01, 0.99, 0.42))), -78),
    "arm_fore":  key_white_clean(crop_norm(overlord_src, (0.005, 0.60, 0.38, 0.95))),
    "thigh":     key_white_clean(crop_norm(overlord_src, (0.39, 0.55, 0.64, 0.95))),
    "shin":      key_white_clean(crop_norm(overlord_src, (0.68, 0.55, 0.98, 0.97))),
}
for k, im in o_parts.items():
    print("overlord", k, save_part(o_dir, k, im, 300))

# 5d. Matriarch
matriarch_src = Image.open(os.path.join(BRAIN, "toxic_bio_matriarch_sprite_sheet_v3_1795788989874.jpg"))
# For Matriarch thigh, crop single clean thigh column from the ripped trousers
mat_thigh_crop = crop_norm(matriarch_src, (0.60, 0.49, 0.77, 0.84))
m_dir = os.path.join(ASSETS, "parts", "matriarch")
m_parts = {
    "head":      key_white_clean(crop_norm(matriarch_src, (0.01, 0.01, 0.35, 0.40))),
    "torso":     key_white_clean(crop_norm(matriarch_src, (0.34, 0.01, 0.68, 0.48))),
    "arm_upper": key_white_clean(crop_norm(matriarch_src, (0.68, 0.01, 0.99, 0.35))),
    "arm_fore":  key_white_clean(crop_norm(matriarch_src, (0.01, 0.46, 0.525, 0.85))),
    "thigh":     key_white_clean(mat_thigh_crop),
    "shin":      key_white_clean(crop_norm(matriarch_src, (0.755, 0.48, 0.99, 0.98))),
}
for k, im in m_parts.items():
    print("matriarch", k, save_part(m_dir, k, im, 300))

# 6. Build visual verification board of ALL extracted boss parts, medallions, props, and Alex's leg parts!
board = Image.new("RGBA", (1800, 1300), (26, 30, 42, 255))
bd = ImageDraw.Draw(board)

# Row 1-4: Boss parts on dark background with 0.2 grid ticks so we can measure exact pivots!
bosses_list = ["butcher", "warden", "overlord", "matriarch"]
for bi, bname in enumerate(bosses_list):
    y_top = 20 + bi * 220
    bd.text((15, y_top + 80), bname.upper(), fill=(250, 204, 21, 255))
    pnames = sorted(os.listdir(os.path.join(ASSETS, "parts", bname)))
    x_cur = 130
    for pn in pnames:
        pim = Image.open(os.path.join(ASSETS, "parts", bname, pn))
        pw, ph = pim.size
        sc = min(185.0 / max(1, pw), 185.0 / max(1, ph))
        dw, dh = int(pw * sc), int(ph * sc)
        board.alpha_composite(pim.resize((dw, dh), Image.Resampling.LANCZOS), (x_cur, y_top + (190 - dh) // 2))
        bx0, by0 = x_cur, y_top + (190 - dh) // 2
        bd.rectangle([bx0, by0, bx0 + dw, by0 + dh], outline=(80, 100, 130, 180), width=1)
        bd.text((bx0, y_top + 192), f"{pn[:-4]} ({pw}x{ph})", fill=(203, 213, 225, 255))
        x_cur += max(210, dw + 24)

# Bottom Row: Inspect Alex's torso/thigh/shin parts + 7 medallions + 2 props!
y_bot = 920
x_cur = 20
for hero_id in ("alex", "vika", "viktor"):
    for pn in ("torso.png", "thigh.png", "shin.png"):
        hp = os.path.join(ASSETS, "parts", hero_id, pn)
        if os.path.exists(hp):
            him = Image.open(hp).convert("RGBA")
            hw, hh = him.size
            sc = 150.0 / max(1, max(hw, hh))
            dw, dh = int(hw * sc), int(hh * sc)
            board.alpha_composite(him.resize((dw, dh), Image.Resampling.LANCZOS), (x_cur, y_bot))
            bd.rectangle([x_cur, y_bot, x_cur + dw, y_bot + dh], outline=(250, 204, 21, 160), width=1)
            bd.text((x_cur, y_bot + dh + 4), f"{hero_id}:{pn[:-4]} {hw}x{hh}", fill=(255, 255, 255, 255))
            x_cur += max(115, dw + 18)

# Medallions + Props on bottom-right
mx = 1120
for idx, mf in enumerate(["pin_clear.png", "pin_evac.png", "pin_defend.png", "pin_hive.png", "pin_hunt.png", "pin_boss.png", "pin_waves.png"]):
    mim = Image.open(os.path.join(ASSETS, "pins", mf)).resize((84, 84), Image.Resampling.LANCZOS)
    board.alpha_composite(mim, (mx + (idx % 4) * 92, 920 + (idx // 4) * 96))

for idx, pf in enumerate(["prop_generator.png", "prop_cocoon.png"]):
    pim = Image.open(os.path.join(ASSETS, pf))
    sc = 155.0 / max(pim.size)
    dw, dh = int(pim.size[0] * sc), int(pim.size[1] * sc)
    board.alpha_composite(pim.resize((dw, dh), Image.Resampling.LANCZOS), (1500 + idx * 145, 930))

verify_path = os.path.join(SCRATCH, "verify_bosses_and_hero_legs.png")
board.convert("RGB").save(verify_path, "PNG")
print("Wrote verification board:", verify_path)
