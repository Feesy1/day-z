# [LEGACY / ONE-OFF QA SCRIPT] Не используется во время работы игры.
import os, math
from PIL import Image, ImageDraw
from install_v9_assets import key_white_clean, crop_norm, save_part, BRAIN, ASSETS, SCRATCH

# 1. Clean Matriarch thigh so zero stub from second trouser leg remains
mat_src = Image.open(os.path.join(BRAIN, "toxic_bio_matriarch_sprite_sheet_v3_1795788989874.jpg")).convert("RGB")
mw, mh = mat_src.size
mdraw = ImageDraw.Draw(mat_src)
# Mask out left trouser stub (x < 0.618, y > 0.62)
mdraw.polygon([
    (int(mw * 0.50), int(mh * 0.60)),
    (int(mw * 0.622), int(mh * 0.62)),
    (int(mw * 0.615), int(mh * 0.88)),
    (int(mw * 0.50), int(mh * 0.88)),
], fill=(255, 255, 255))
mat_thigh = key_white_clean(crop_norm(mat_src, (0.595, 0.49, 0.768, 0.86)))
print("Cleaned matriarch thigh:", save_part(os.path.join(ASSETS, "parts", "matriarch"), "thigh", mat_thigh, 300))


# 2. Exact 2D software mirror of ZDPuppet's Three.js transform math (+Y UP in rig space -> PIL +Y DOWN)
def paste_part(canvas, cx, ground_y, sc, flip_x, img, spec, pos_xy, rot_rad_three):
    iw, ih = img.size
    asp = iw / float(max(1, ih))
    if "w" in spec and "h" in spec:
        dw, dh = spec["w"] * sc, spec["h"] * sc
    elif "w" in spec:
        dw = spec["w"] * sc
        dh = dw / asp
    else:
        dh = spec["h"] * sc
        dw = dh * asp

    piv = spec.get("piv", [0.5, 0.5])
    part = img.resize((max(1, int(round(dw))), max(1, int(round(dh)))), Image.Resampling.LANCZOS)
    if flip_x < 0:
        part = part.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        px_piv = (1.0 - piv[0]) * part.width
    else:
        px_piv = piv[0] * part.width
    py_piv = piv[1] * part.height

    # In Three.js +rot_rad_three is CCW; with flip_x=-1, effective screen CCW angle flips sign.
    deg_ccw = math.degrees(rot_rad_three * (1 if flip_x > 0 else -1))
    # Rotate around pivot by padding into centered square
    pad = int(math.hypot(part.width, part.height)) + 8
    tmp = Image.new("RGBA", (pad * 2, pad * 2), (0, 0, 0, 0))
    tmp.paste(part, (int(round(pad - px_piv)), int(round(pad - py_piv))))
    if abs(deg_ccw) > 0.01:
        tmp = tmp.rotate(deg_ccw, resample=Image.Resampling.BICUBIC, expand=False)

    sx = int(round(cx + flip_x * pos_xy[0] * sc - pad))
    sy = int(round(ground_y - pos_xy[1] * sc - pad))
    canvas.alpha_composite(tmp, (sx, sy))


def preview_puppet(canvas, cx, ground_y, target_h, cid, rig, pose, flip_x=1, shield_on=True, weapon_id=None):
    sc = target_h / 100.0
    d = rig["nativeDir"]
    pdir = os.path.join(ASSETS, "parts", cid)
    imgs = {p: Image.open(os.path.join(pdir, p + ".png")).convert("RGBA") for p in rig["partsList"]}

    L1, L2 = rig["thigh"]["boneLen"], rig["shin"]["soleDrop"]
    def sole_y(hip_y, th, sh):
        a1 = d * th
        a2 = a1 + d * sh
        return hip_y - L1 * math.cos(a1) - L2 * math.cos(a2)

    min_sole = min(sole_y(rig["torso"]["hipF"][1], pose["thF"], pose["shF"]),
                   sole_y(rig["torso"]["hipB"][1], pose["thB"], pose["shB"]))
    pelvis_y = -min_sole

    def leg_pts(hip, th, sh):
        a1 = d * th
        a2 = a1 + d * sh
        hx, hy = hip[0], pelvis_y + hip[1]
        # shinBG.position = (0, -boneLen) rotated by a1 -> (sin(a1)*boneLen, -cos(a1)*boneLen)
        kx = hx + math.sin(a1) * L1
        ky = hy - math.cos(a1) * L1
        return (hx, hy, a1), (kx, ky, a2)

    (thBx, thBy, a1B), (shBx, shBy, a2B) = leg_pts(rig["torso"]["hipB"], pose["thB"], pose["shB"])
    (thFx, thFy, a1F), (shFx, shFy, a2F) = leg_pts(rig["torso"]["hipF"], pose["thF"], pose["shF"])

    t_rot = -d * pose.get("torso", 0.08)
    cT, sT = math.cos(t_rot), math.sin(t_rot)

    def torso_pt(lx, ly):
        return (lx * cT - ly * sT, pelvis_y + lx * sT + ly * cT)

    # Back leg
    paste_part(canvas, cx, ground_y, sc, flip_x, imgs["shin"], rig["shin"], (shBx, shBy), a2B)
    paste_part(canvas, cx, ground_y, sc, flip_x, imgs["thigh"], rig["thigh"], (thBx, thBy), a1B)

    # Back arm (zombie/boss)
    if "arm_upper" in imgs:
        shBx_w, shBy_w = torso_pt(*rig["torso"]["shB"])
        aB_rot = t_rot - pose.get("aB", 0.0)
        paste_part(canvas, cx, ground_y, sc, flip_x, imgs["arm_upper"], rig["arm_upper"], (shBx_w, shBy_w), aB_rot)
        if "arm_fore" in imgs:
            ulen = d * rig["arm_upper"]["boneLen"]
            ex = shBx_w + ulen * math.cos(aB_rot)
            ey = shBy_w + ulen * math.sin(aB_rot)
            paste_part(canvas, cx, ground_y, sc, flip_x, imgs["arm_fore"], rig["arm_fore"], (ex, ey), aB_rot - pose.get("fB", 0.0))

    # Weapon behind/between for hero
    if weapon_id:
        wimg = Image.open(os.path.join(ASSETS, "weapons", weapon_id + ".png")).convert("RGBA")
        ws = WEAPON_PREVIEW_SPECS[weapon_id]
        w_draw_w = ws["len"] / sc
        w_draw_h = w_draw_w / (wimg.width / float(wimg.height))
        gx, gy = ws["ox"], pelvis_y + (ws["oy"] - 24.5)
        wcx = gx + (0.5 - ws["grip"][0]) * w_draw_w
        wcy = gy + (ws["grip"][1] - 0.5) * w_draw_h
        paste_part(canvas, cx, ground_y, sc, flip_x, wimg, {"w": w_draw_w, "h": w_draw_h, "piv": [0.5, 0.5]}, (wcx, wcy), 0.0)
        # Draw red dot at hand grip target (gx, gy) and cyan dot at foregrip
        dr = ImageDraw.Draw(canvas)
        gsx, gsy = int(cx + flip_x * gx * sc), int(ground_y - gy * sc)
        dr.ellipse([gsx - 5, gsy - 5, gsx + 5, gsy + 5], fill=(239, 68, 68, 255), outline=(255, 255, 255, 255))
        fx = wcx + (ws["fore"][0] - 0.5) * w_draw_w
        fy = wcy + (0.5 - ws["fore"][1]) * w_draw_h
        fsx, fsy = int(cx + flip_x * fx * sc), int(ground_y - fy * sc)
        dr.ellipse([fsx - 4, fsy - 4, fsx + 4, fsy + 4], fill=(56, 189, 248, 255))

    # Front leg
    paste_part(canvas, cx, ground_y, sc, flip_x, imgs["shin"], rig["shin"], (shFx, shFy), a2F)
    paste_part(canvas, cx, ground_y, sc, flip_x, imgs["thigh"], rig["thigh"], (thFx, thFy), a1F)

    # Torso & Head
    paste_part(canvas, cx, ground_y, sc, flip_x, imgs["torso"], rig["torso"], (0, pelvis_y), t_rot)
    nx, ny = torso_pt(*rig["torso"]["neck"])
    paste_part(canvas, cx, ground_y, sc, flip_x, imgs["head"], rig["head"], (nx, ny), -t_rot * 0.35)

    # Front arm & Shield
    if "arm_upper" in imgs:
        shFx_w, shFy_w = torso_pt(*rig["torso"]["shF"])
        aF_rot = t_rot - pose.get("aF", 0.0)
        paste_part(canvas, cx, ground_y, sc, flip_x, imgs["arm_upper"], rig["arm_upper"], (shFx_w, shFy_w), aF_rot)
        if "arm_fore" in imgs:
            ulen = d * rig["arm_upper"]["boneLen"]
            ex = shFx_w + ulen * math.cos(aF_rot)
            ey = shFy_w + ulen * math.sin(aF_rot)
            paste_part(canvas, cx, ground_y, sc, flip_x, imgs["arm_fore"], rig["arm_fore"], (ex, ey), aF_rot - pose.get("fF", 0.0))
    if shield_on and "shield" in imgs:
        sx_w, sy_w = torso_pt(-14.5, 17.5)
        paste_part(canvas, cx, ground_y, sc, flip_x, imgs["shield"], rig["shield"], (sx_w, sy_w), t_rot * 0.35)


WEAPON_PREVIEW_SPECS = {
    "pistol": {"len": 68, "grip": [0.22, 0.52], "fore": [0.34, 0.52], "ox": 22.5, "oy": 31.5},
    "ak47":   {"len": 134, "grip": [0.36, 0.54], "fore": [0.68, 0.40], "ox": 11.5, "oy": 31.0},
}

RIGS_TEST = {
    "alex": {
        "nativeDir": 1, "partsList": ["head", "torso", "thigh", "shin"],
        "head":  {"h": 52, "piv": [0.58, 0.90]},
        "torso": {"h": 37, "piv": [0.52, 0.84], "neck": [0.8, 26.8], "hipF": [2.4, 3.2], "hipB": [-2.2, 3.4]},
        "thigh": {"w": 12.2, "h": 15.8, "piv": [0.50, 0.24], "boneLen": 6.8},
        "shin":  {"w": 16.0, "h": 20.4, "piv": [0.38, 0.26], "soleDrop": 14.8},
    },
    "butcher": {
        "nativeDir": -1, "partsList": ["head", "torso", "arm_upper", "arm_fore", "thigh", "shin"],
        "head":      {"h": 44, "piv": [0.54, 0.86]},
        "torso":     {"h": 43, "piv": [0.50, 0.84], "neck": [-1.5, 29.5], "shF": [9.5, 22.5], "shB": [-8.5, 22.5], "hipF": [-5.2, 5.0], "hipB": [5.2, 5.0]},
        "thigh":     {"w": 15.2, "h": 17.5, "piv": [0.50, 0.22], "boneLen": 9.4},
        "shin":      {"w": 19.5, "h": 22.0, "piv": [0.60, 0.22], "soleDrop": 16.8},
        "arm_upper": {"w": 21.5, "h": 14.6, "piv": [0.78, 0.48], "boneLen": 13.5},
        "arm_fore":  {"w": 39.0, "h": 24.3, "piv": [0.88, 0.20], "gripLen": 28.0},
    },
    "warden": {
        "nativeDir": -1, "partsList": ["head", "torso", "arm_upper", "arm_fore", "shield", "thigh", "shin"],
        "head":      {"h": 43, "piv": [0.54, 0.86]},
        "torso":     {"h": 42, "piv": [0.50, 0.84], "neck": [-1.2, 29.0], "shF": [8.5, 22.0], "shB": [-8.0, 22.0], "hipF": [-5.0, 5.0], "hipB": [5.0, 5.0]},
        "thigh":     {"w": 14.6, "h": 17.2, "piv": [0.50, 0.22], "boneLen": 9.2},
        "shin":      {"w": 18.2, "h": 22.0, "piv": [0.60, 0.22], "soleDrop": 16.8},
        "arm_upper": {"w": 19.5, "h": 12.0, "piv": [0.78, 0.48], "boneLen": 12.2},
        "arm_fore":  {"w": 39.0, "h": 20.8, "piv": [0.88, 0.24], "gripLen": 28.0},
        "shield":    {"w": 24.5, "h": 47.0, "piv": [0.54, 0.52]},
    },
    "overlord": {
        "nativeDir": -1, "partsList": ["head", "torso", "arm_upper", "arm_fore", "thigh", "shin"],
        "head":      {"h": 45, "piv": [0.46, 0.84]},
        "torso":     {"h": 43, "piv": [0.48, 0.84], "neck": [-2.2, 29.5], "shF": [8.5, 22.5], "shB": [-8.0, 22.5], "hipF": [-5.0, 5.0], "hipB": [5.0, 5.0]},
        "thigh":     {"w": 14.8, "h": 17.5, "piv": [0.50, 0.22], "boneLen": 9.4},
        "shin":      {"w": 19.0, "h": 22.5, "piv": [0.58, 0.22], "soleDrop": 17.2},
        "arm_upper": {"w": 21.0, "h": 14.5, "piv": [0.76, 0.46], "boneLen": 13.0},
        "arm_fore":  {"w": 34.0, "h": 15.8, "piv": [0.88, 0.50], "gripLen": 24.0},
    },
    "matriarch": {
        "nativeDir": -1, "partsList": ["head", "torso", "arm_upper", "arm_fore", "thigh", "shin"],
        "head":      {"h": 44, "piv": [0.44, 0.86]},
        "torso":     {"h": 42, "piv": [0.48, 0.84], "neck": [-2.0, 28.5], "shF": [7.5, 21.5], "shB": [-7.0, 21.5], "hipF": [-4.4, 5.0], "hipB": [4.4, 5.0]},
        "thigh":     {"w": 13.6, "h": 17.2, "piv": [0.50, 0.22], "boneLen": 9.2},
        "shin":      {"w": 15.5, "h": 22.5, "piv": [0.58, 0.20], "soleDrop": 17.5},
        "arm_upper": {"w": 20.0, "h": 13.5, "piv": [0.80, 0.45], "boneLen": 13.0},
        "arm_fore":  {"w": 34.0, "h": 18.2, "piv": [0.90, 0.28], "gripLen": 24.0},
    }
}

out = Image.new("RGBA", (1850, 820), (30, 36, 50, 255))
od = ImageDraw.Draw(out)
gy1, gy2 = 380, 770
od.line([(20, gy1), (1830, gy1)], fill=(100, 116, 139, 255), width=3)
od.line([(20, gy2), (1830, gy2)], fill=(100, 116, 139, 255), width=3)

# Top row: Alex Idle + Pistol, Alex Run + AK47, Butcher Walk, Butcher Overhead Windup, Butcher Downward Cleave
preview_puppet(out, 160, gy1, 290, "alex", RIGS_TEST["alex"], {"torso": 0.04, "thF": 0.16, "shF": -0.18, "thB": -0.14, "shB": -0.08}, 1, False, "pistol")
od.text((90, gy1 + 8), "ALEX IDLE + PISTOL GRIP", fill=(250, 204, 21, 255))

preview_puppet(out, 450, gy1, 290, "alex", RIGS_TEST["alex"], {"torso": 0.12, "thF": 0.22, "shF": -0.74, "thB": -0.30, "shB": -0.22}, 1, False, "ak47")
od.text((380, gy1 + 8), "ALEX RUN MAX BEND + AK47", fill=(250, 204, 21, 255))

preview_puppet(out, 790, gy1, 330, "butcher", RIGS_TEST["butcher"], {"torso": 0.10, "thF": 0.34, "shF": -0.18, "thB": -0.28, "shB": -0.22, "aF": 0.18, "fF": 0.10, "aB": -0.20, "fB": 0.15}, 1)
od.text((720, gy1 + 8), "BUTCHER WALK", fill=(255, 255, 255, 255))

preview_puppet(out, 1150, gy1, 330, "butcher", RIGS_TEST["butcher"], {"torso": -0.14, "thF": 0.24, "shF": -0.16, "thB": -0.22, "shB": -0.16, "aF": 1.15, "fF": 0.35, "aB": -0.30, "fB": 0.20}, 1)
od.text((1060, gy1 + 8), "BUTCHER WINDUP", fill=(255, 255, 255, 255))

preview_puppet(out, 1540, gy1, 330, "butcher", RIGS_TEST["butcher"], {"torso": 0.28, "thF": 0.42, "shF": -0.26, "thB": -0.36, "shB": -0.22, "aF": -0.52, "fF": -0.22, "aB": 0.25, "fB": 0.20}, 1)
od.text((1460, gy1 + 8), "BUTCHER SLAM", fill=(255, 255, 255, 255))

# Bottom row: Warden w/ Shield, Warden Shield Broken (Attacking!), Overlord, Matriarch
preview_puppet(out, 240, gy2, 330, "warden", RIGS_TEST["warden"], {"torso": 0.08, "thF": 0.32, "shF": -0.18, "thB": -0.26, "shB": -0.20, "aF": 0.35, "fF": 0.15, "aB": -0.15, "fB": 0.10}, 1, True)
od.text((150, gy2 + 8), "WARDEN WITH SHIELD", fill=(125, 211, 252, 255))

preview_puppet(out, 640, gy2, 330, "warden", RIGS_TEST["warden"], {"torso": 0.24, "thF": 0.40, "shF": -0.24, "thB": -0.34, "shB": -0.20, "aF": -0.35, "fF": -0.18, "aB": 0.20, "fB": 0.15}, 1, False)
od.text((540, gy2 + 8), "WARDEN NO SHIELD (STRIKE)", fill=(125, 211, 252, 255))

preview_puppet(out, 1080, gy2, 340, "overlord", RIGS_TEST["overlord"], {"torso": 0.12, "thF": 0.34, "shF": -0.18, "thB": -0.28, "shB": -0.22, "aF": -0.15, "fF": 0.12, "aB": -0.35, "fB": 0.22}, 1)
od.text((1010, gy2 + 8), "OVERLORD", fill=(248, 113, 113, 255))

preview_puppet(out, 1520, gy2, 330, "matriarch", RIGS_TEST["matriarch"], {"torso": 0.12, "thF": 0.32, "shF": -0.18, "thB": -0.26, "shB": -0.20, "aF": 0.05, "fF": 0.08, "aB": -0.25, "fB": 0.18}, 1)
od.text((1450, gy2 + 8), "MATRIARCH", fill=(190, 242, 100, 255))

p_out = os.path.join(SCRATCH, "verify_assembled_rigs.png")
out.convert("RGB").save(p_out, "PNG")
print("Saved:", p_out)
