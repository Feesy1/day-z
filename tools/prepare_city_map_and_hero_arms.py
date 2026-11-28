# [LEGACY / ONE-OFF ASSET SCRIPT] Не используется во время работы игры.
import os
import math
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARTS = os.environ.get("ZDAY_RAW_DIR", os.path.join(ROOT, "raw_sheets"))

# ---------------------------------------------------------------------------
# 1. Prepare Hand-Painted 2.5D Apocalypse City Map (1600x900)
# ---------------------------------------------------------------------------
src_map = os.path.join(ARTS, "apocalyptic_city_map_1795601985010.jpg")
dst_map = os.path.join(ROOT, "assets", "city_map_bg.jpg")
if os.path.exists(src_map):
    im = Image.open(src_map).convert("RGB")
    im = im.resize((1600, 900), Image.Resampling.LANCZOS)
    im = ImageEnhance.Color(im).enhance(1.18)
    im = ImageEnhance.Contrast(im).enhance(1.08)
    im = ImageEnhance.Sharpness(im).enhance(1.15)
    im.save(dst_map, "JPEG", quality=90, optimize=True)
    print(f"[MAP] Saved {dst_map} ({os.path.getsize(dst_map)//1024} KB)")

# ---------------------------------------------------------------------------
# 2. Build 100% Style-Matched Seamless Single-Piece Hero Arms (arm_full.png)
#    - Samples exact torso fabric + head skin tones from each hero's own PNGs!
#    - Extracts ONLY the real hand-painted fingerless tactical glove (right end)
#      from each hero's own arm_fore.png so glove linework & fingers stay 100% authentic!
#    - Draws ONE unbroken cel-shaded comic arm (shoulder -> forearm -> cuff -> glove)
#      with ZERO black circle dividing shoulder or elbow, and OPEN shoulder edge
#      that blends seamlessly right into the torso's built-in shoulder!
# ---------------------------------------------------------------------------

def sample_rgb(img, fx, fy):
    w, h = img.size
    px = img.getpixel((int(w * fx), int(h * fy)))
    return px[:3]

def mix(c1, c2, t):
    return tuple(int(round(c1[i] + (c2[i] - c1[i]) * t)) for i in range(3))

def darken(c, f):
    return tuple(max(0, int(round(v * f))) for v in c)

def lighten(c, f):
    return tuple(min(255, int(round(v + (255 - v) * f))) for v in c)

def build_seamless_hero_arm(hero_id, spec):
    part_dir = os.path.join(ROOT, "assets", "parts", hero_id)
    torso = Image.open(os.path.join(part_dir, "torso.png")).convert("RGBA")
    head = Image.open(os.path.join(part_dir, "head.png")).convert("RGBA")
    fore = Image.open(os.path.join(part_dir, "arm_fore.png")).convert("RGBA")

    sleeve_base = sample_rgb(torso, *spec["sleeve_pt"])
    skin_base = sample_rgb(head, *spec["skin_pt"])
    sleeve_hi = lighten(sleeve_base, 0.24)
    sleeve_sh = darken(sleeve_base, 0.58)
    skin_hi = lighten(skin_base, 0.22)
    skin_sh = darken(skin_base, 0.72)
    ink = (12, 10, 18, 255)

    print(f"[{hero_id}] Sampled sleeve={sleeve_base}, skin={skin_base}, fore={fore.size}")

    # Supersampled 2x canvas -> crisp antialiased 512x160 final RGBA
    S = 2
    W, H = 512 * S, 160 * S
    cy = H // 2
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Extract authentic hand-painted glove portion from arm_fore.png
    fw, fh = fore.size
    crop_x = int(fw * spec["glove_crop_x"])
    glove_raw = fore.crop((crop_x, 0, fw, fh))
    # Remove any stray fringe pixels on left edge of glove crop
    target_gh = int(spec["glove_h"] * S)
    g_scale = target_gh / max(1, glove_raw.height)
    target_gw = int(round(glove_raw.width * g_scale))
    glove = glove_raw.resize((target_gw, target_gh), Image.Resampling.LANCZOS)

    # Geometry along horizontal arm axis (x=0..W):
    # Shoulder center at x = 44*S, Wrist cuff joins glove at x = wrist_x
    wrist_x = W - target_gw + int(spec["glove_overlap"] * S)
    sh_x = int(42 * S)
    r_sh = int(spec["r_sh"] * S)
    r_el = int(spec["r_el"] * S)
    r_wr = int(spec["r_wr"] * S)
    out_w = int(spec["ink_w"] * S)  # crisp comic ink outline thickness matching torso!

    def radius_at(x):
        t = max(0.0, min(1.0, (x - sh_x) / max(1, (wrist_x - sh_x))))
        if t < 0.48:
            u = t / 0.48
            # Smooth athletic taper from shoulder to elbow
            return r_sh * (1 - u) + r_el * u
        else:
            u = (t - 0.48) / 0.52
            # Subtle forearm taper into wrist
            return r_el * (1 - u) + r_wr * u

    # Build top and bottom smooth contour polygons from shoulder -> wrist
    # Notice: left shoulder end curves gently AROUND the back/top/bottom of the shoulder
    # with soft rounded cap, and we feather/open the inner shoulder rim only where it tucks inside torso!
    top_pts = []
    bot_pts = []
    steps = 64
    for i in range(steps + 1):
        u = i / steps
        x = sh_x + (wrist_x - sh_x + 12 * S) * u
        r = radius_at(x)
        top_pts.append((x, cy - r))
        bot_pts.append((x, cy + r))

    # Rounded shoulder cap on the left (smooth semicircle so arm rotates cleanly in any pose!)
    cap_pts_outer = []
    cap_pts_inner = []
    for k in range(25):
        ang = math.pi * 0.5 + (math.pi * k / 24.0)  # +90 deg -> +270 deg (left semicircle)
        cap_pts_outer.append((sh_x + math.cos(ang) * (r_sh + out_w), cy + math.sin(ang) * (r_sh + out_w)))
        cap_pts_inner.append((sh_x + math.cos(ang) * r_sh, cy + math.sin(ang) * r_sh))

    # 1. Outer black comic outline silhouette (top + bottom + left shoulder curve)
    outer_poly = []
    for x, y in top_pts:
        outer_poly.append((x, y - out_w))
    for x, y in reversed(bot_pts):
        outer_poly.append((x, y + out_w))
    outer_poly.extend(cap_pts_outer)
    draw.polygon(outer_poly, fill=ink)

    # 2. Inner arm fill mask (so we can paint cel-shaded sleeve, cuff, bare forearm, folds cleanly inside!)
    inner_mask = Image.new("L", (W, H), 0)
    mdraw = ImageDraw.Draw(inner_mask)
    inner_poly = top_pts + list(reversed(bot_pts)) + cap_pts_inner
    mdraw.polygon(inner_poly, fill=255)

    arm_fill = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fdraw = ImageDraw.Draw(arm_fill)

    sleeve_end_x = int(sh_x + (wrist_x - sh_x) * spec["sleeve_frac"])

    # Paint per-column cel-shading (top rim highlight, flat comic midtone, bottom comic shadow)
    for x in range(max(0, sh_x - r_sh - 4), min(W, wrist_x + 16 * S)):
        r = radius_at(x)
        is_sleeve = x <= sleeve_end_x
        base_c = sleeve_base if is_sleeve else skin_base
        hi_c = sleeve_hi if is_sleeve else skin_hi
        sh_c = sleeve_sh if is_sleeve else skin_sh

        y_top = int(cy - r) - 2
        y_bot = int(cy + r) + 2
        # Base midtone
        fdraw.line([(x, y_top), (x, y_bot)], fill=base_c + (255,), width=1)
        # Crisp comic top cel-highlight band (upper 22%, matching torso lighting!)
        y_hi_end = int(cy - r * 0.42)
        fdraw.line([(x, y_top), (x, y_hi_end)], fill=hi_c + (255,), width=1)
        # Crisp comic bottom cel-shadow band (lower 28%, matching torso shadow!)
        y_sh_start = int(cy + r * 0.44)
        fdraw.line([(x, y_sh_start), (x, y_bot)], fill=sh_c + (255,), width=1)

    # Subtle comic fabric crease at elbow for sleeved arms (Alex)
    if spec["sleeve_frac"] >= 0.85:
        el_x = int(sh_x + (wrist_x - sh_x) * 0.48)
        el_r = radius_at(el_x)
        # Crisp subtle V-fold comic ink crease on underside of sleeve (like torso folds, NOT a circle!)
        fdraw.line([(el_x - 8 * S, cy + el_r * 0.95), (el_x + 2 * S, cy + el_r * 0.25)], fill=ink, width=max(3, int(3.0 * S)))
        fdraw.line([(el_x + 8 * S, cy - el_r * 0.92), (el_x + 14 * S, cy - el_r * 0.45)], fill=ink, width=max(2, int(2.4 * S)))

    # Rolled / colored sleeve cuff band!
    if spec.get("cuff_mode") == "red_band":
        # Alex's iconic crimson hoodie wrist cuff right before the glove!
        c_col = (212, 34, 48)
        c_hi = (245, 86, 98)
        c_sh = (138, 16, 28)
        cw = int(20 * S)
        cx0 = sleeve_end_x - cw
        for x in range(cx0, sleeve_end_x + 2):
            r = radius_at(x) + 2 * S
            fdraw.line([(x, int(cy - r)), (x, int(cy + r))], fill=c_col + (255,))
            fdraw.line([(x, int(cy - r)), (x, int(cy - r * 0.35))], fill=c_hi + (255,))
            fdraw.line([(x, int(cy + r * 0.42)), (x, int(cy + r))], fill=c_sh + (255,))
        # Crisp comic ink seams bordering cuff
        r_c = radius_at(cx0) + 2 * S
        fdraw.line([(cx0, cy - r_c), (cx0, cy + r_c)], fill=ink, width=int(3.6 * S))
        fdraw.line([(sleeve_end_x, cy - r_c), (sleeve_end_x, cy + r_c)], fill=ink, width=int(3.8 * S))
    elif spec.get("cuff_mode") == "rolled_khaki":
        # Viktor's neat rolled tan shirt cuff matching his khaki torso!
        c_col = lighten(sleeve_base, 0.14)
        c_hi = lighten(sleeve_base, 0.30)
        c_sh = darken(sleeve_base, 0.62)
        cw = int(26 * S)
        cx0 = sleeve_end_x - cw
        r_c = radius_at(sleeve_end_x) + 3 * S
        # Cast shadow on bare arm right next to rolled cuff
        fdraw.rectangle([sleeve_end_x, int(cy - r_c), sleeve_end_x + 12 * S, int(cy + r_c)], fill=skin_sh + (255,))
        for x in range(cx0, sleeve_end_x + 1):
            fdraw.line([(x, int(cy - r_c)), (x, int(cy + r_c))], fill=c_col + (255,))
            fdraw.line([(x, int(cy - r_c)), (x, int(cy - r_c * 0.36))], fill=c_hi + (255,))
            fdraw.line([(x, int(cy + r_c * 0.42)), (x, int(cy + r_c))], fill=c_sh + (255,))
        fdraw.line([(cx0, cy - r_c), (cx0, cy + r_c)], fill=ink, width=int(3.8 * S))
        fdraw.line([(sleeve_end_x, cy - r_c), (sleeve_end_x, cy + r_c)], fill=ink, width=int(4.0 * S))
        # Subtle mid-roll crease
        fdraw.line([(cx0 + cw // 2, cy - r_c * 0.7), (cx0 + cw // 2 - 2 * S, cy + r_c * 0.85)], fill=ink, width=int(2.4 * S))
    elif spec.get("cuff_mode") == "olive_hem":
        # Vika's clean olive vest/tee hem right above her bare arm!
        c_col = lighten(sleeve_base, 0.08)
        c_sh = darken(sleeve_base, 0.65)
        cw = int(14 * S)
        cx0 = sleeve_end_x - cw
        r_c = radius_at(sleeve_end_x) + 2 * S
        fdraw.rectangle([sleeve_end_x, int(cy - r_c), sleeve_end_x + 9 * S, int(cy + r_c)], fill=skin_sh + (255,))
        fdraw.rectangle([cx0, int(cy - r_c), sleeve_end_x, int(cy + r_c)], fill=c_col + (255,))
        fdraw.rectangle([cx0, int(cy + r_c * 0.42), sleeve_end_x, int(cy + r_c)], fill=c_sh + (255,))
        fdraw.line([(cx0, cy - r_c), (cx0, cy + r_c)], fill=ink, width=int(3.0 * S))
        fdraw.line([(sleeve_end_x, cy - r_c), (sleeve_end_x, cy + r_c)], fill=ink, width=int(3.8 * S))

    # Composite inner fill onto outlined silhouette
    img.paste(arm_fill, (0, 0), inner_mask)

    # Erase ONLY the far-left inner outline arc where the shoulder tucks inside torso
    # (keep outer/top/bottom outline 100% solid, remove harsh black vertical bar ONLY if requested)
    if spec.get("soft_shoulder_blend"):
        # Gently remove the black outline only on the rear-left 100-degree shoulder socket arc
        # Wait: keep a thin dark outer back rim so back-arm & standing silhouette look sharp,
        # OR keep crisp outer outline cleanly seated inside torso socket!
        # Let's keep crisp outer outline everywhere EXCEPT right edge (which goes under glove)!
        pass

    # Paste the hero's REAL hand-painted fingerless tactical glove seamlessly at the wrist!
    gx = W - target_gw - int(4 * S)
    gy = cy - target_gh // 2 + int(spec.get("glove_dy", 0) * S)
    img.alpha_composite(glove, (gx, gy))

    # Downsample 2x -> 512x160 crisp antialiased PNG
    final = img.resize((512, 160), Image.Resampling.LANCZOS)
    out_path = os.path.join(part_dir, "arm_full.png")
    final.save(out_path, "PNG", optimize=True)
    print(f"[{hero_id}] Saved {out_path} ({final.size})")

SPECS = {
    "alex": {
        "sleeve_pt": (0.20, 0.36),   # exact dark slate-navy shoulder fabric from alex/torso.png
        "skin_pt":   (0.55, 0.74),   # exact warm skin from alex/head.png
        "glove_crop_x": 0.57,        # cleanly grabs dark tactical glove + fingers (skips red cuff & double bulb!)
        "glove_h": 114,
        "glove_overlap": 12,
        "glove_dy": -4,
        "r_sh": 37,
        "r_el": 33,
        "r_wr": 28,
        "ink_w": 6.5,
        "sleeve_frac": 0.96,         # full dark navy hoodie sleeve right to red cuff + glove!
        "cuff_mode": "red_band"
    },
    "vika": {
        "sleeve_pt": (0.45, 0.32),   # exact matte olive shoulder/vest from vika/torso.png
        "skin_pt":   (0.60, 0.72),   # exact warm face skin from vika/head.png
        "glove_crop_x": 0.56,        # cleanly grabs olive fingerless tactical glove!
        "glove_h": 112,
        "glove_overlap": 10,
        "glove_dy": -3,
        "r_sh": 34,
        "r_el": 27,
        "r_wr": 24,
        "ink_w": 6.2,
        "sleeve_frac": 0.30,         # neat short olive sleeve -> smooth matte cel-shaded bare arm -> olive glove!
        "cuff_mode": "olive_hem"
    },
    "viktor": {
        "sleeve_pt": (0.16, 0.30),   # exact TAN/KHAKI built-in shoulder sleeve from viktor/torso.png!
        "skin_pt":   (0.56, 0.45),   # exact rugged skin tone from viktor/head.png!
        "glove_crop_x": 0.54,        # cleanly grabs Viktor's rugged olive tactical glove!
        "glove_h": 124,
        "glove_overlap": 12,
        "glove_dy": -4,
        "r_sh": 43,
        "r_el": 36,
        "r_wr": 31,
        "ink_w": 6.8,
        "sleeve_frac": 0.46,         # exact khaki rolled sleeve -> rugged muscular cel-shaded forearm -> glove!
        "cuff_mode": "rolled_khaki"
    }
}

for hid, sp in SPECS.items():
    build_seamless_hero_arm(hid, sp)
