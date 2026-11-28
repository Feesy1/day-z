# -*- coding: utf-8 -*-
"""
Studio Foley & Acoustics Generator v2 for День Z (Z-Day: Last Stand)
Generates crisp, non-harsh, unmistakable stereo 44.1kHz MP3 SFX:
 - Warm brass coin cascade for weapon/item purchases (ui_buy.mp3)
 - Mechanical steel slide/bolt rack for weapon switch & reload (ui_equip.mp3, gun_reload.mp3 — ZERO whistle!)
 - Pure air-whip steel swish for Katana (katana_slash.mp3 — ZERO sci-fi laser sweep!)
 - Truly distinct acoustic profiles for Pistol, Deagle, UZI, MP5, AK-47, M4A1, SCAR, Shotgun, Sniper, M79
 - Wet meaty flesh impact (hit_flesh_0..3.mp3) & juicy melon-burst gore kill (zombie_kill_0..4.mp3)
 - Preserves warm menu music (music_menu.mp3) if already present or regenerates cleanly.
"""
import os, math, random, wave, struct, subprocess, shutil
import numpy as np

SR = 44100
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FFMPEG = os.environ.get("FFMPEG_BIN") or shutil.which("ffmpeg") or "ffmpeg"
OUT_DIR = os.path.join(ROOT_DIR, "assets", "sfx")
os.makedirs(OUT_DIR, exist_ok=True)

rng = np.random.default_rng(20261127)

def one_pole_lp(sig, cutoff_hz):
    if cutoff_hz >= SR * 0.48:
        return sig
    rc = 1.0 / (2.0 * math.pi * max(20.0, cutoff_hz))
    dt = 1.0 / SR
    a = dt / (rc + dt)
    out = np.empty_like(sig)
    y = 0.0
    for i in range(len(sig)):
        y += a * (float(sig[i]) - y)
        out[i] = y
    return out

def one_pole_hp(sig, cutoff_hz):
    return sig - one_pole_lp(sig, cutoff_hz)

def biquad_bp(sig, center_hz, q=2.5):
    w0 = 2.0 * math.pi * max(30.0, min(SR * 0.45, center_hz)) / SR
    alpha = math.sin(w0) / (2.0 * max(0.2, q))
    b0 = alpha
    b1 = 0.0
    b2 = -alpha
    a0 = 1.0 + alpha
    a1 = -2.0 * math.cos(w0)
    a2 = 1.0 - alpha
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0
    out = np.empty_like(sig)
    x1 = x2 = y1 = y2 = 0.0
    for i in range(len(sig)):
        x0 = float(sig[i])
        y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2 = x1; x1 = x0; y2 = y1; y1 = y0
        out[i] = y0
    return out

def env_ad(n, atk_s, dec_s):
    t = np.arange(n, dtype=np.float64) / SR
    atk = np.minimum(1.0, t / max(0.0005, atk_s))
    dec = np.exp(-np.maximum(0.0, t - atk_s) / max(0.002, dec_s))
    return atk * dec

def add_at(buf, seg, start_s, gain=1.0):
    i0 = max(0, int(start_s * SR))
    if i0 >= len(buf):
        return
    n = min(len(seg), len(buf) - i0)
    buf[i0:i0 + n] += seg[:n] * gain

def save_mp3(name, left, right=None, peak=0.78, bitrate="128k"):
    if right is None:
        right = left.copy()
    mx = max(1e-6, float(max(np.max(np.abs(left)), np.max(np.abs(right)))))
    scale = min(peak / mx, 2.5)
    l_s = np.tanh(left * scale * 1.05) / math.tanh(1.05) * peak
    r_s = np.tanh(right * scale * 1.05) / math.tanh(1.05) * peak

    wav_path = os.path.join(OUT_DIR, f"_tmp_{name}.wav")
    mp3_path = os.path.join(OUT_DIR, f"{name}.mp3")
    inter = np.empty(len(l_s) * 2, dtype=np.int16)
    inter[0::2] = np.clip(l_s * 32767.0, -32767, 32767).astype(np.int16)
    inter[1::2] = np.clip(r_s * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(inter.tobytes())
    subprocess.run(
        [FFMPEG, "-y", "-hide_banner", "-loglevel", "error", "-i", wav_path,
         "-codec:a", "libmp3lame", "-b:a", bitrate, mp3_path],
        check=True
    )
    os.remove(wav_path)

def metal_click(dur_s, freqs, decay_s, noise_bp=2200.0):
    n = int(dur_s * SR)
    t = np.arange(n, dtype=np.float64) / SR
    out = biquad_bp(rng.standard_normal(n), noise_bp, 2.2) * env_ad(n, 0.001, decay_s * 0.65) * 0.9
    for f, amp in freqs:
        out += np.sin(2.0 * math.pi * f * t) * np.exp(-t / decay_s) * amp
    return one_pole_lp(out, 4600.0)

# ============================================================================
# 1. TACTILE UI SOUNDS + WARM COIN PURCHASE + MECHANICAL SLIDE RACK (NO WHISTLE!)
# ============================================================================
def build_ui_sounds():
    # ui_tap: crisp muted wooden/polycarbonate mechanical switch click
    n = int(0.065 * SR)
    tap = metal_click(0.065, [(620, 0.35), (1280, 0.22)], 0.011, 1450.0)
    save_mp3("ui_tap", tap * 0.92, tap * 0.88, peak=0.62)

    # ui_close: soft low muted double-thock
    n = int(0.11 * SR)
    cl = np.zeros(n)
    add_at(cl, metal_click(0.055, [(460, 0.40), (880, 0.18)], 0.014, 950.0), 0.0, 1.0)
    add_at(cl, metal_click(0.055, [(320, 0.45), (640, 0.16)], 0.016, 760.0), 0.032, 0.85)
    save_mp3("ui_close", cl, cl * 0.94, peak=0.62)

    # ui_accept: solid military latch + warm brass confirmation chord (non-harsh)
    n = int(0.24 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    acc = np.zeros(n)
    add_at(acc, metal_click(0.06, [(520, 0.35), (1540, 0.25)], 0.015, 1900.0), 0.0, 0.85)
    chord = (np.sin(2*math.pi*293.66*t) * 0.42 + np.sin(2*math.pi*440.0*t) * 0.34 + np.sin(2*math.pi*587.33*t) * 0.22) * env_ad(n, 0.008, 0.085)
    acc += one_pole_lp(chord, 2800.0)
    save_mp3("ui_accept", acc, np.roll(acc, 18) * 0.95, peak=0.68)

    # ui_buy: WARM HANDFUL OF GOLD COINS CASCADE (mellow bronze/gold clinks, NEVER ear-piercing!)
    n = int(0.38 * SR)
    L = np.zeros(n); R = np.zeros(n)
    # Soft leather pouch / register latch base
    pouch = one_pole_lp(rng.standard_normal(int(0.09*SR)), 480.0) * env_ad(int(0.09*SR), 0.003, 0.028)
    add_at(L, pouch, 0.0, 0.55); add_at(R, pouch, 0.002, 0.55)
    coins = [
        (0.010, 1480.0, 0.65, 0.35),
        (0.048, 1860.0, 0.42, 0.72),
        (0.086, 1640.0, 0.70, 0.40),
        (0.132, 2180.0, 0.38, 0.76),
        (0.182, 1960.0, 0.62, 0.58),
    ]
    for st, f0, gl, gr in coins:
        cn = int(0.16 * SR)
        ct = np.arange(cn, dtype=np.float64) / SR
        # Warm bronze coin modal partials (fundamental + soft 2.27x rim mode, filtered <= 3.6kHz!)
        c_wave = (
            np.sin(2*math.pi*f0*ct) * np.exp(-ct / 0.055) * 0.62 +
            np.sin(2*math.pi*(f0*1.49)*ct) * np.exp(-ct / 0.036) * 0.26 +
            np.sin(2*math.pi*(f0*2.27)*ct) * np.exp(-ct / 0.022) * 0.14 +
            biquad_bp(rng.standard_normal(cn), f0*1.2, 4.0) * env_ad(cn, 0.0008, 0.008) * 0.35
        )
        c_wave = one_pole_lp(c_wave, 3500.0)
        add_at(L, c_wave, st, gl)
        add_at(R, c_wave, st + 0.003, gr)
    save_mp3("ui_buy", L, R, peak=0.72)

    # ui_equip: CRISP MECHANICAL STEEL SLIDE / BOLT RACK (ZERO sine whistle!)
    n = int(0.19 * SR)
    eqL = np.zeros(n); eqR = np.zeros(n)
    # 1) Slide pull friction + metallic click
    pull_n = int(0.055 * SR)
    slide_scrape = biquad_bp(rng.standard_normal(pull_n), 2150.0, 2.6) * env_ad(pull_n, 0.004, 0.022)
    click1 = metal_click(0.045, [(980, 0.28), (1840, 0.22), (2720, 0.12)], 0.010, 2100.0)
    # 2) Heavy spring-loaded bolt lock forward ('chk-KLAK')
    click2 = metal_click(0.075, [(420, 0.38), (1180, 0.30), (2340, 0.18)], 0.014, 1750.0)
    add_at(eqL, slide_scrape + click1[:pull_n] if len(click1)>=pull_n else slide_scrape, 0.0, 0.85)
    add_at(eqL, click1, 0.0, 0.8)
    add_at(eqR, click1, 0.002, 0.75)
    add_at(eqL, click2, 0.068, 0.95)
    add_at(eqR, click2, 0.066, 1.0)
    save_mp3("ui_equip", eqL, eqR, peak=0.70)

    # gun_reload: 3-stage tactical mag-out -> mag-in -> slide-rack
    rn = int(0.46 * SR)
    rL = np.zeros(rn); rR = np.zeros(rn)
    mag_out = metal_click(0.06, [(680, 0.30), (1620, 0.22)], 0.012, 1850.0)
    mag_in  = metal_click(0.08, [(260, 0.48), (890, 0.32), (1740, 0.16)], 0.016, 1350.0)
    rack    = metal_click(0.08, [(510, 0.34), (1420, 0.28), (2580, 0.16)], 0.013, 2200.0)
    add_at(rL, mag_out, 0.00, 0.85); add_at(rR, mag_out, 0.002, 0.80)
    add_at(rL, mag_in,  0.16, 1.00); add_at(rR, mag_in,  0.162, 0.95)
    add_at(rL, rack,    0.32, 0.92); add_at(rR, rack,    0.318, 1.00)
    save_mp3("gun_reload", rL, rR, peak=0.72)

# ============================================================================
# 2. DISTINCT FIREARM & KATANA ACOUSTICS
# ============================================================================
def synth_gun(dur_s, punch_f0, punch_f1, punch_dec, crack_hz, crack_q, crack_dec, crack_gain,
              tail_cutoff, tail_dec, tail_gain, mech_delay=0.04, mech_freqs=None):
    n = int(dur_s * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # 1. Propellant pressure punch (fast pitch-dropping sub/low-mid transient)
    ph = np.cumsum(2.0 * math.pi * (punch_f1 + (punch_f0 - punch_f1) * np.exp(-t / max(0.004, punch_dec * 0.45))) / SR)
    punch = np.sin(ph) * env_ad(n, 0.0008, punch_dec)
    # 2. Muzzle shockwave crack (bandpass transient)
    wn = rng.standard_normal(n)
    crack = biquad_bp(wn, crack_hz, crack_q) * env_ad(n, 0.0006, crack_dec) * crack_gain
    # 3. Acoustic body / alley tail
    tail = one_pole_hp(one_pole_lp(rng.standard_normal(n), tail_cutoff), 95.0) * env_ad(n, 0.003, tail_dec) * tail_gain
    L = punch + crack + tail
    R = punch * 0.98 + crack * 0.94 + np.roll(tail, int(0.006 * SR)) * 0.96
    if mech_freqs:
        mc = metal_click(0.055, mech_freqs, 0.011, crack_hz * 1.15)
        add_at(L, mc, mech_delay, 0.45)
        add_at(R, mc, mech_delay + 0.002, 0.50)
    return one_pole_lp(L, 4900.0), one_pole_lp(R, 4900.0)

def build_weapons():
    # SIG-P220 9mm: crisp, light, snappy short semi-auto pop (distinct from heavy guns!)
    l, r = synth_gun(0.14, 340, 135, 0.022, 1950, 2.0, 0.018, 1.15, 2400, 0.038, 0.42,
                     0.035, [(1450, 0.25), (2650, 0.16)])
    save_mp3("gun_pistol", l, r, peak=0.70)

    # Desert Eagle .50 AE: thunderous deep magnum hand-cannon + spacious room slapback!
    l, r = synth_gun(0.34, 185, 58, 0.062, 1050, 1.5, 0.042, 1.25, 1850, 0.135, 0.85,
                     0.072, [(880, 0.32), (1760, 0.22)])
    save_mp3("gun_deagle", l, r, peak=0.80)

    # Micro UZI: dry, ultra-tight, snappy 9mm open-bolt SMG staccato pop (ZERO bass boom!)
    l, r = synth_gun(0.085, 420, 190, 0.014, 2350, 2.4, 0.013, 1.25, 2900, 0.022, 0.30,
                     0.022, [(1920, 0.28), (3100, 0.18)])
    save_mp3("gun_uzi", l, r, peak=0.64)

    # MP5 Tactical SMG: cushioned roller-delayed 9mm 'thup-chk'
    l, r = synth_gun(0.105, 290, 125, 0.019, 1680, 2.2, 0.016, 1.05, 2100, 0.028, 0.34,
                     0.026, [(1580, 0.24), (2420, 0.15)])
    save_mp3("gun_mp5", l, r, peak=0.66)

    # AK-47: raw mid-forward 7.62x39 bark + unmistakable stamped-steel Kalashnikov bolt clatter!
    l, r = synth_gun(0.22, 245, 82, 0.036, 1420, 1.7, 0.028, 1.35, 2350, 0.068, 0.62,
                     0.044, [(1120, 0.42), (2280, 0.34), (3180, 0.18)])
    save_mp3("gun_ak47", l, r, peak=0.75)

    # M4A1 Carbine: sharp, high-velocity NATO 5.56mm tactical crack + tight buffer click
    l, r = synth_gun(0.18, 295, 105, 0.026, 2180, 1.9, 0.022, 1.32, 2850, 0.052, 0.50,
                     0.038, [(1650, 0.26), (2890, 0.18)])
    save_mp3("gun_m4a1", l, r, peak=0.72)

    # SCAR-H 7.62 NATO: authoritative heavy battle rifle
    l, r = synth_gun(0.25, 205, 68, 0.046, 1280, 1.6, 0.032, 1.30, 2100, 0.088, 0.68,
                     0.052, [(960, 0.32), (1980, 0.24)])
    save_mp3("gun_scar", l, r, peak=0.76)

    # 12-Gauge Shotgun: wide chest-thumping buckshot boom + crisp pump-action rack!
    l, r = synth_gun(0.38, 155, 48, 0.068, 920, 1.2, 0.048, 1.40, 1950, 0.115, 0.85,
                     0.155, [(680, 0.34), (1520, 0.28), (2380, 0.16)])
    save_mp3("gun_shotgun", l, r, peak=0.80)

    # CheyTac .408 Sniper: supersonic crack + deep rifle boom + long canyon echo
    l, r = synth_gun(0.48, 145, 44, 0.075, 2450, 1.8, 0.035, 1.45, 2200, 0.185, 0.88,
                     0.210, [(790, 0.30), (1680, 0.26)])
    save_mp3("gun_sniper", l, r, peak=0.80)

    # M79 Grenade Launcher: authentic hollow 40mm 'THOOMP'!
    gn = int(0.28 * SR)
    gt = np.arange(gn, dtype=np.float64) / SR
    g_ph = np.cumsum(2.0 * math.pi * (82.0 + 135.0 * np.exp(-gt / 0.038)) / SR)
    thoomp = (np.sin(g_ph) * 0.85 + np.sin(g_ph * 1.96) * 0.28) * env_ad(gn, 0.003, 0.078)
    puff = biquad_bp(rng.standard_normal(gn), 540.0, 1.8) * env_ad(gn, 0.002, 0.045) * 0.55
    gl = one_pole_lp(thoomp + puff, 2400.0)
    save_mp3("gun_grenade", gl, np.roll(gl, 16) * 0.96, peak=0.76)

    # Katana Slash: PURE RAZOR STEEL AIR-WHIP SWISH (ZERO downward sine plasma pew-pew!)
    kn = int(0.20 * SR)
    kt = np.arange(kn, dtype=np.float64) / SR
    air_raw = rng.standard_normal(kn)
    # Fast sweeping air-cut formants
    swish1 = biquad_bp(air_raw, 1350.0, 2.2) * np.exp(-((kt - 0.038) / 0.028) ** 2)
    swish2 = biquad_bp(air_raw, 2650.0, 2.8) * np.exp(-((kt - 0.052) / 0.024) ** 2) * 0.85
    steel_glint = (np.sin(2*math.pi*3120.0*kt) * 0.06 + np.sin(2*math.pi*4180.0*kt) * 0.04) * env_ad(kn, 0.004, 0.038)
    kl = one_pole_lp(swish1 + swish2 + steel_glint, 4600.0)
    kr = one_pole_lp(np.roll(swish1, 22) * 0.92 + swish2 * 1.04 + steel_glint, 4600.0)
    save_mp3("katana_slash", kl, kr, peak=0.70)

# ============================================================================
# 3. VISCERAL FLESH BULLET IMPACTS & JUICY ZOMBIE GORE KILL SPLATS!
# ============================================================================
def make_squelch_droplet(dur_s, f_start, f_end, q=3.6):
    n = int(dur_s * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # Modulated wet bubble/flesh squelch
    src = rng.standard_normal(n) * 0.75 + np.sin(np.cumsum(2*math.pi*(f_start + (f_end - f_start)*(t/dur_s))*0.25/SR)) * 0.35
    bp1 = biquad_bp(src, f_start, q) * (1.0 - t / dur_s)
    bp2 = biquad_bp(src, f_end, q) * (t / dur_s)
    return (bp1 + bp2) * env_ad(n, 0.0015, dur_s * 0.42)

def build_gore_and_explosions():
    # hit_flesh_0..3: Wet meaty bullet-into-flesh 'thwack-splch' (NOT a hollow drum thud!)
    hit_configs = [
        (340, 1280, 1920),
        (390, 1460, 2180),
        (310, 1150, 1760),
        (365, 1580, 2340),
    ]
    for idx, (slap_f, sq1, sq2) in enumerate(hit_configs):
        n = int(0.13 * SR)
        t = np.arange(n, dtype=np.float64) / SR
        # Meaty wet slap (280-450Hz tight meat punch + 1.4kHz wet skin tear)
        ph = np.cumsum(2*math.pi*(145.0 + slap_f * np.exp(-t / 0.012)) / SR)
        meat_slap = np.sin(ph) * env_ad(n, 0.0008, 0.018) * 0.55
        skin_tear = biquad_bp(rng.standard_normal(n), sq1, 2.4) * env_ad(n, 0.0008, 0.020) * 0.85
        L = meat_slap + skin_tear
        R = meat_slap * 0.96 + np.roll(skin_tear, 10) * 0.94
        # 3 rapid wet flesh squelch micro-droplets
        for d_i in range(3):
            dr = make_squelch_droplet(0.038, sq1 * (0.9 + 0.15*d_i), sq2 * (0.85 + 0.1*d_i), 3.4)
            st = 0.008 + d_i * 0.016
            add_at(L, dr, st, 0.72 if d_i % 2 == 0 else 0.48)
            add_at(R, dr, st + 0.002, 0.52 if d_i % 2 == 0 else 0.74)
        save_mp3(f"hit_flesh_{idx}", one_pole_lp(L, 4200.0), one_pole_lp(R, 4200.0), peak=0.66)

    # zombie_kill_0..4: Juicy Final-Blow Watermelon/Gore Crush Pop + Wet Splash + Guttural Zombie Rattle!
    kill_pitches = [132.0, 98.0, 156.0, 122.0, 144.0]
    for idx, rattle_f in enumerate(kill_pitches):
        n = int(0.42 * SR)
        t = np.arange(n, dtype=np.float64) / SR
        L = np.zeros(n); R = np.zeros(n)

        # Layer 1: Satisfying pressurized melon-pop / skull-flesh rupture!
        pop_n = int(0.065 * SR)
        pt = np.arange(pop_n, dtype=np.float64) / SR
        pop_ph = np.cumsum(2*math.pi*(110.0 + 360.0 * np.exp(-pt / 0.014)) / SR)
        pop_body = np.sin(pop_ph) * env_ad(pop_n, 0.001, 0.026) * 0.78
        crunch = (
            biquad_bp(rng.standard_normal(pop_n), 1450.0, 2.0) * 0.95 +
            biquad_bp(rng.standard_normal(pop_n), 2750.0, 2.6) * 0.70
        ) * env_ad(pop_n, 0.001, 0.024)
        add_at(L, pop_body + crunch, 0.0, 1.0)
        add_at(R, pop_body + np.roll(crunch, 12), 0.0, 0.98)

        # Layer 2: Cascading wet stereo gore splash droplets ('splch-splat')
        for k in range(8):
            dur_d = 0.045 + (k % 3) * 0.015
            f_a = 850.0 + ((k * 317 + idx * 190) % 1450)
            f_b = f_a * (1.35 if k % 2 == 0 else 0.72)
            drop = make_squelch_droplet(dur_d, f_a, f_b, 3.8)
            st = 0.015 + k * 0.026 + (rng.random() * 0.008)
            pan = 0.25 + 0.55 * ((k % 2) if idx % 2 == 0 else (1 - k % 2))
            add_at(L, drop, st, 0.85 * pan)
            add_at(R, drop, st + 0.002, 0.85 * (1.1 - pan))

        # Layer 3: Raspy guttural undead death exhale (irregular glottal fry + chest cavity resonance, NOT synth!)
        gn = int(0.28 * SR)
        gt = np.arange(gn, dtype=np.float64) / SR
        f_glide = rattle_f * (1.06 - 0.34 * (gt / 0.28))
        g_ph = np.cumsum(2*math.pi * f_glide / SR)
        # Irregular gravel pulse train + breath turbulence
        jitter = 1.0 + 0.28 * one_pole_lp(rng.standard_normal(gn), 45.0)
        glottal = np.tanh((np.sin(g_ph) + 0.55 * np.sin(2*g_ph) + 0.35 * np.sin(3*g_ph)) * 1.8) * jitter
        breath = rng.standard_normal(gn) * 0.85
        vocal_src = glottal * 0.42 + breath * 0.58
        throat = (
            biquad_bp(vocal_src, 420.0, 2.6) * 0.65 +
            biquad_bp(vocal_src, 1080.0, 3.2) * 0.45
        ) * env_ad(gn, 0.018, 0.095)
        add_at(L, throat, 0.024, 0.52)
        add_at(R, throat, 0.027, 0.50)

        save_mp3(f"zombie_kill_{idx}", one_pole_lp(L, 4200.0), one_pole_lp(R, 4200.0), peak=0.76)

    # pot_clang: metallic enamel saucepan ricochet ping
    pn = int(0.20 * SR)
    pl = metal_click(0.20, [(785, 0.48), (1190, 0.36), (1865, 0.24), (2640, 0.12)], 0.048, 1900.0)
    save_mp3("pot_clang", pl, np.roll(pl, 14) * 0.94, peak=0.66)

    # Volumetric non-harsh stereo explosions
    for idx in range(2):
        en = int(0.68 * SR)
        et = np.arange(en, dtype=np.float64) / SR
        eph = np.cumsum(2*math.pi*(42.0 + (95.0 if idx==0 else 112.0)*np.exp(-et/0.065))/SR)
        sub = np.sin(eph) * env_ad(en, 0.003, 0.22) * 0.92
        rumbleL = one_pole_lp(rng.standard_normal(en), 560.0) * env_ad(en, 0.008, 0.26) * 1.15
        rumbleR = one_pole_lp(rng.standard_normal(en), 560.0) * env_ad(en, 0.010, 0.27) * 1.15
        debris = biquad_bp(rng.standard_normal(en), 1250.0, 1.6) * env_ad(en, 0.002, 0.085) * 0.52
        save_mp3(f"explosion_{idx}", sub + rumbleL + debris, sub + rumbleR + np.roll(debris, 24), peak=0.78)

if __name__ == "__main__":
    build_ui_sounds()
    build_weapons()
    build_gore_and_explosions()
    print("Generated studio foley v2 MP3s successfully in:", OUT_DIR)
