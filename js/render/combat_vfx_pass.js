(function (global) {
  'use strict';

  // Renderer Module 4/5: Decals, Shells, Gore Bursts, Projectiles, Beams, Slashes, Particles & Combat Texts
  const GameRenderer = global.GameRenderer = global.GameRenderer || {};
  Object.assign(GameRenderer, {
    _getArtBloodPoolSprites() {
      if (this._artBloodPools) return this._artBloodPools;
      // 4 pre-baked organic, jagged, splattered wet crimson blood puddles (ZERO concentric target ovals!)
      const pools = [];
      for (let v = 0; v < 4; v++) {
        const c = document.createElement('canvas');
        c.width = 256; c.height = 96;
        const g = c.getContext('2d');
        const rng = (k) => {
          const s = Math.sin((v * 97 + k * 31.7) * 127.1) * 43758.5453;
          return s - Math.floor(s);
        };
        const cx = 128, cy = 48;
        // 1. Irregular multi-lobe jagged wet perimeter (deep dark dried-crimson edge)
        const drawLobe = (scale, fill, ox, oy) => {
          g.fillStyle = fill;
          g.beginPath();
          const pts = 26;
          for (let i = 0; i <= pts; i++) {
            const ang = (i / pts) * Math.PI * 2;
            const n1 = Math.sin(ang * 3 + v * 1.9) * 0.16;
            const n2 = Math.cos(ang * 5 - v * 2.7) * 0.11;
            const n3 = Math.sin(ang * 7 + v * 4.1) * 0.08;
            const jag = 0.78 + n1 + n2 + n3;
            const px = cx + ox + Math.cos(ang) * 92 * scale * jag;
            const py = cy + oy + Math.sin(ang) * 28 * scale * jag;
            if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
          }
          g.closePath();
          g.fill();
        };
        drawLobe(1.04, 'rgba(30, 3, 6, 0.86)', 0, 0);
        drawLobe(0.92, 'rgba(78, 6, 12, 0.88)', -3, -0.5);
        // 2. Irregular radial streak tendrils & satellite splatter drops (organic splatter silhouette!)
        for (let s = 0; s < 14; s++) {
          const ang = rng(s * 3 + 1) * Math.PI * 2;
          const dist = 56 + rng(s * 3 + 2) * 58;
          const sx = cx + Math.cos(ang) * dist;
          const sy = cy + Math.sin(ang) * (dist * 0.28);
          const rw = 4 + rng(s * 3 + 3) * 14;
          const rh = 1.6 + rng(s * 3 + 4) * 4.2;
          g.fillStyle = s % 2 === 0 ? 'rgba(64, 5, 10, 0.84)' : 'rgba(98, 9, 16, 0.78)';
          g.beginPath();
          g.ellipse(sx, sy, rw, rh, (rng(s) - 0.5) * 0.35, 0, Math.PI * 2);
          g.fill();
        }
        // 3. Thin broken horizontal wet specular glints catching orange lantern light!
        g.fillStyle = 'rgba(255, 174, 88, 0.32)';
        for (let gl = 0; gl < 5; gl++) {
          const gx = cx - 54 + rng(gl + 40) * 108;
          const gy = cy - 10 + rng(gl + 55) * 18;
          const gw = 10 + rng(gl + 70) * 24;
          g.fillRect(gx, gy, gw, 1.8);
        }
        pools.push(c);
      }
      this._artBloodPools = pools;
      return pools;
    },

    _drawDecalsPass(ctx, eng, camL, camR) {
      // 2. Persistent flat pavement decals ONLY (ZERO floating wallSplat circles!)
      ctx.save();
      const gy = eng.groundY || 600;
      const isArt = !!(eng && eng.biomeKey === 'art_test');
      for (let i = 0; i < eng.decals.length; i++) {
        const d = eng.decals[i];
        if (d.kind === 'wallSplat') continue;
        if (d.x + d.r < camL || d.x - d.r > camR) continue;
        const dy = Math.max(gy - 2, Math.min(gy + 16, d.y));
        ctx.globalAlpha = Math.min(0.92, d.life / 3);
        if (isArt && d.kind !== 'scorch' && !d.isAcid) {
          // Organic jagged splattered wet crimson blood pool (ZERO geometric concentric rings!)
          const pools = this._getArtBloodPoolSprites();
          const spr = pools[Math.abs(Math.floor(d.seed || i)) % pools.length];
          const dw = Math.max(46, d.r * 2.55);
          const dh = dw * (96 / 256);
          ctx.drawImage(spr, d.x - dw * 0.5, dy - dh * 0.5, dw, dh);
          continue;
        }
        const stamp = this._getDecalStamp ? this._getDecalStamp(d.kind || 'splat', !!d.isAcid, d.seed || i) : null;
        if (!stamp) continue;
        if (d.kind === 'scorch') {
          ctx.drawImage(stamp, d.x - d.r, dy - d.r * 0.32, d.r * 2, d.r * 0.64);
        } else {
          const dw = d.r * 2.15;
          const dh = dw * (58 / 160);
          ctx.drawImage(stamp, d.x - dw * 0.5, dy - dh * 0.5, dw, dh);
        }
      }
      ctx.restore();
    },

    _drawShellsPass(ctx, eng, camL, camR) {
      // 4. Ejected golden shells, red 12-gauge shotgun shells & spinning dropped magazines!
      for (let i = 0; i < eng.shells.length; i++) {
        const s = eng.shells[i];
        if (s.x < camL || s.x > camR) continue;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 1.6;
        if (s.isMag) {
          const mt = s.magType || 'stick';
          if (mt === 'banana') {
            // Curved AK-47 bakelite/steel banana magazine
            ctx.fillStyle = s.color || '#9a3412';
            ctx.beginPath();
            ctx.moveTo(-4, -9);
            ctx.quadraticCurveTo(6, -1, 3, 10);
            ctx.lineTo(-4, 9);
            ctx.quadraticCurveTo(0, 0, -9, -7);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
          } else if (mt === 'drum') {
            // Heavy M249 / Minigun olive belt box magazine
            ctx.fillStyle = '#3f6212';
            ctx.fillRect(-9, -7, 18, 14);
            ctx.strokeRect(-9, -7, 18, 14);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(-7, -5, 14, 3);
          } else if (mt === '40mm') {
            // M79 40mm brass-and-olive grenade casing
            ctx.fillStyle = '#eab308';
            ctx.fillRect(-7, -4, 9, 8);
            ctx.strokeRect(-7, -4, 9, 8);
            ctx.fillStyle = '#4d7c0f';
            ctx.fillRect(2, -4, 5, 8);
            ctx.strokeRect(2, -4, 5, 8);
          } else if (mt === 'cell') {
            // Pressurized fuel / cryo / plasma cell canister
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(-8, -5, 16, 10);
            ctx.strokeRect(-8, -5, 16, 10);
            ctx.fillStyle = s.color || '#38bdf8';
            ctx.fillRect(-5, -2.5, 10, 5);
          } else if (mt === 'rifle') {
            // Ribbed AR / SCAR / Sniper box magazine
            ctx.fillStyle = s.color || '#334155';
            ctx.fillRect(-5.5, -8.5, 11, 17);
            ctx.strokeRect(-5.5, -8.5, 11, 17);
            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            ctx.fillRect(-3.5, -5, 7, 2);
            ctx.fillRect(-3.5, 1, 7, 2);
          } else {
            // Angled Pistol / SMG stick magazine
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(-4, -8, 8, 16);
            ctx.strokeRect(-4, -8, 8, 16);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(-2.5, -8, 5, 2.5);
          }
        } else {
          ctx.fillStyle = s.color || '#facc15';
          ctx.fillRect(-5.5, -2.4, 11, 4.8);
          ctx.strokeRect(-5.5, -2.4, 11, 4.8);
          if (s.color === '#dc2626') {
            ctx.fillStyle = '#facc15';
            ctx.fillRect(-5.5, -2.4, 3.5, 4.8);
          }
        }
        ctx.restore();
      }
    },

    _drawParticlesPass(ctx, eng, camL, camR) {
      // 8. Zero-save-stack fast particle renderer (eliminates 96 ctx.save/restore calls per frame on phones)!
      if (!eng.particles.length) return;
      const isMob = !!(
        global.__IS_MOBILE_DEVICE__ ||
        (typeof location !== 'undefined' && /[?&]mobile=1\b/.test(location.search)) ||
        (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice())
      );
      let usedAdditive = false;
      for (let i = 0; i < eng.particles.length; i++) {
        const p = eng.particles[i];
        if (p.x + p.size * 2 < camL || p.x - p.size * 2 > camR) continue;
        const alpha = Math.max(0, p.life / p.maxLife);
        const wantAdd = !!(p.additive && !isMob);
        if (wantAdd !== usedAdditive) {
          ctx.globalCompositeOperation = wantAdd ? 'lighter' : 'source-over';
          usedAdditive = wantAdd;
        }
        ctx.globalAlpha = alpha;
        if (p.machRing) {
          const ry = Math.max(4, p.size * (1.35 - alpha * 0.72));
          const rx = Math.max(2, ry * 0.34);
          ctx.strokeStyle = p.color || '#fef08a';
          ctx.lineWidth = Math.max(1.6, alpha * 3.8);
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.ring) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = Math.max(2, alpha * 10);
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1, p.size * (1.25 - alpha * 0.9)), 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.cloud) {
          const r = Math.max(3.5, p.size * (1.02 - alpha * 0.35));
          ctx.globalAlpha = alpha * 0.24;
          ctx.fillStyle = p.color || '#3e394d';
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.isBlood) {
          const isArtP = !!(global.GameEngine && global.GameEngine.biomeKey === 'art_test');
          const r = Math.max(isArtP ? 1.1 : 1.8, p.size * (isArtP ? (0.16 + alpha * 0.22) : (0.45 + alpha * 0.55)));
          if (isMob) {
            ctx.fillStyle = p.color || '#dc1424';
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const ang = Math.atan2(p.vy || 0, p.vx || 1);
            const spd = Math.hypot(p.vx || 0, p.vy || 0);
            const stretch = Math.min(isArtP ? 1.95 : 2.4, 1.0 + spd / (isArtP ? 360 : 280));
            const ry = r * (isArtP ? 0.56 : 0.68);
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(ang);
            ctx.fillStyle = '#240206';
            ctx.beginPath();
            ctx.ellipse(0, 0, r * stretch + (isArtP ? 0.45 : 0.9), ry + (isArtP ? 0.45 : 0.9), 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = isArtP ? (p.color || '#8c0814') : (p.color || '#dc1424');
            ctx.beginPath();
            ctx.ellipse(0, 0, r * stretch, ry, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        } else if (p.muzzleSmoke) {
          const r = Math.max(2.5, p.size * (1.25 - alpha * 0.5));
          ctx.globalAlpha = alpha * 0.20;
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1.5, p.size * (p.grow ? (1.4 - alpha * 0.6) : alpha + 0.3)), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (usedAdditive) ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    },

    _getTextStamp(text, color, big) {
      if (!this._textStampCache) {
        this._textStampCache = {};
        this._textStampKeys = [];
      }
      const key = (big ? 'B|' : 'S|') + (color || '#fff') + '|' + text;
      if (this._textStampCache[key]) return this._textStampCache[key];
      if (this._textStampKeys.length >= 72) {
        const oldK = this._textStampKeys.shift();
        const oldC = this._textStampCache[oldK];
        if (oldC) { oldC.width = 1; oldC.height = 1; }
        delete this._textStampCache[oldK];
      }
      const fontPx = big ? 26 : 17;
      const fontStr = '900 ' + fontPx + 'px "Segoe UI", system-ui, sans-serif';
      const c = document.createElement('canvas');
      const g = c.getContext('2d');
      g.font = fontStr;
      const mw = Math.ceil(g.measureText(text).width) + 16;
      const mh = fontPx + 14;
      c.width = Math.max(24, mw);
      c.height = mh;
      g.font = fontStr;
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      g.lineJoin = 'round';
      g.lineWidth = 4.5;
      g.strokeStyle = '#090b10';
      g.strokeText(text, c.width * 0.5, fontPx + 3);
      g.fillStyle = color || '#ffffff';
      g.fillText(text, c.width * 0.5, fontPx + 3);
      this._textStampCache[key] = c;
      this._textStampKeys.push(key);
      return c;
    },

    _drawFloatingTextsPass(ctx, eng, camL, camR) {
      // 9. Cached Bitmap Stamp Floating Texts (1 drawImage instead of heavy per-frame strokeText + fillText!)
      if (!eng.texts.length) return;
      const isArtTxt = !!(eng && eng.biomeKey === 'art_test');
      for (let i = 0; i < eng.texts.length; i++) {
        const ft = eng.texts[i];
        if (ft.x < camL || ft.x > camR) continue;
        const a = Math.max(0, Math.min(1, ft.life / (ft.maxLife * 0.7)));
        // In Art_Test_Location, style numeric hit popups like the bold golden-amber comic '99' in the reference!
        const isNumHit = isArtTxt && /^-\d+$/.test(String(ft.text || ''));
        const dispTxt = isNumHit ? String(ft.text).slice(1) : ft.text;
        const dispCol = isNumHit ? '#fbbf24' : ft.color;
        const stamp = this._getTextStamp(dispTxt, dispCol, !!(ft.big || isNumHit));
        const scale = ft.big ? (1.1 + Math.max(0, (ft.life - ft.maxLife * 0.75) * 1.5)) : 1;
        const dw = stamp.width * scale;
        const dh = stamp.height * scale;
        ctx.globalAlpha = a;
        ctx.drawImage(stamp, ft.x - dw * 0.5, ft.y - dh * 0.78, dw, dh);
      }
      ctx.globalAlpha = 1;
    },

    _drawCorpseGoreStump() {
      // Clean WebGL corpse silhouettes speak for themselves — no red dot stickers drawn over piled corpses!
    },

    _drawMuzzleDecal(ctx, md) {
      const a = Math.max(0, md.life / md.maxLife);
      const grow = 0.72 + (1 - a) * 0.48;
      const sc = (md.scale || 1) * grow;
      const isArt = !!(global.GameEngine && global.GameEngine.biomeKey === 'art_test');
      ctx.save();
      ctx.translate(md.x, md.y);
      ctx.scale(md.facing || 1, 1);
      ctx.rotate(md.rot || 0);
      ctx.globalAlpha = Math.min(1, a * 1.28);

      if (isArt) {
        // Weapon-distinct reference-grade multi-layered comic muzzle flashes + additive halo!
        const wid = (global.GameEngine && global.GameEngine.player) ? global.GameEngine.player.activeWeaponId : '';
        const isEnergy = (wid === 'm4laser' || wid === 'plasma' || wid === 'railgun' || wid === 'tesla');
        const isShotgun = (wid === 'spas12' || wid === 'shotgun' || wid === 'doublebarrel');
        const isDeagle = (wid === 'deagle');

        const gSpr = this._getGlowSprite ? this._getGlowSprite(isEnergy ? '56, 200, 255' : '255, 168, 48') : null;
        if (gSpr) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = Math.min(0.90, a * 0.96);
          const gW = (isShotgun ? 175 : (isDeagle ? 155 : 148)) * sc;
          const gH = (isShotgun ? 132 : (isDeagle ? 138 : 112)) * sc;
          ctx.drawImage(gSpr, -36 * sc, -gH * 0.5, gW, gH);
          ctx.restore();
        }

        if (isEnergy) {
          // Electric-cyan plasma lance flare!
          ctx.fillStyle = '#0ea5e9';
          ctx.strokeStyle = '#082f49';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(-2, -7 * sc); ctx.lineTo(18 * sc, -24 * sc); ctx.lineTo(14 * sc, -7 * sc);
          ctx.lineTo(106 * sc, 0); ctx.lineTo(14 * sc, 7 * sc); ctx.lineTo(18 * sc, 24 * sc); ctx.lineTo(-2, 7 * sc);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e0f2fe';
          ctx.beginPath();
          ctx.moveTo(0, -3.2 * sc); ctx.lineTo(76 * sc, 0); ctx.lineTo(0, 3.2 * sc);
          ctx.closePath(); ctx.fill();
          ctx.restore();
          return;
        }

        const tipX = (isShotgun ? 112 : (isDeagle ? 94 : (md.heavy ? 104 : 96))) * sc;
        const spreadY = (isShotgun ? 34 : (isDeagle ? 30 : 25)) * sc;
        // 1. Multi-ray jagged fiery starburst (11 asymmetric flame rays, ZERO black-outlined geometric cartoon arrow!)
        const rays = [
          [-2.35, 0.24], [-1.70, 0.36], [-1.15, 0.50], [-0.58, 0.62], [-0.18, 0.72],
          [ 0.00, 1.00], [ 0.16, 0.68], [ 0.56, 0.58], [ 1.12, 0.46], [ 1.72, 0.34], [ 2.38, 0.22]
        ];
        const drawStar = (lenM, widM, fillCol, alphaM) => {
          ctx.save();
          ctx.globalAlpha = Math.min(1, a * alphaM);
          ctx.fillStyle = fillCol;
          ctx.beginPath();
          for (let ri = 0; ri < rays.length; ri++) {
            const ang = rays[ri][0] * 0.78;
            const rLen = (rays[ri][1] === 1.0 ? tipX : (spreadY * (0.68 + rays[ri][1] * 1.18))) * lenM;
            const rx = Math.cos(ang) * rLen + 4 * sc;
            const ry = Math.sin(ang) * rLen * (rays[ri][1] === 1.0 ? 0.35 : 0.92);
            const nextA = rays[(ri + 1) % rays.length][0] * 0.78;
            const midA = (ang + nextA) * 0.5;
            const valR = (6.5 + (ri % 2) * 3.5) * sc * widM;
            if (ri === 0) ctx.moveTo(rx, ry);
            else ctx.lineTo(rx, ry);
            if (ri < rays.length - 1) {
              ctx.lineTo(Math.cos(midA) * valR + 3 * sc, Math.sin(midA) * valR);
            }
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        };
        drawStar(1.12, 1.10, '#dc2608', 0.94);
        drawStar(0.92, 0.88, '#f97316', 0.98);
        drawStar(0.68, 0.64, '#facc15', 1.00);
        drawStar(0.42, 0.38, '#fffbeb', 1.00);

        // 2. Incandescent hot muzzle core + crisp glowing horizontal bullet tracer zipping toward target!
        const coreG = ctx.createRadialGradient(8 * sc, 0, 1, 14 * sc, 0, 28 * sc);
        coreG.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
        coreG.addColorStop(0.38, 'rgba(255, 210, 96, 0.85)');
        coreG.addColorStop(0.72, 'rgba(249, 115, 22, 0.42)');
        coreG.addColorStop(1, 'rgba(234, 88, 12, 0)');
        ctx.fillStyle = coreG;
        ctx.beginPath();
        ctx.ellipse(18 * sc, 0, 36 * sc, 15 * sc, 0, 0, Math.PI * 2);
        ctx.fill();

        // Glowing forward bullet tracer bolt ahead of the barrel (like reference!)
        const tr0 = (tipX * 1.02 + (1 - a) * 145 * sc);
        const trLen = (34 + a * 26) * sc;
        const trG = ctx.createLinearGradient(tr0 - trLen, 0, tr0 + 12 * sc, 0);
        trG.addColorStop(0, 'rgba(249, 115, 22, 0)');
        trG.addColorStop(0.55, 'rgba(253, 186, 116, ' + (0.85 * a).toFixed(2) + ')');
        trG.addColorStop(0.92, 'rgba(255, 251, 235, ' + (0.98 * a).toFixed(2) + ')');
        trG.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.strokeStyle = trG;
        ctx.lineWidth = 3.2 * sc;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tr0 - trLen, 0);
        ctx.lineTo(tr0 + 10 * sc, 0);
        ctx.stroke();

        // 3. Flying hot gunpowder sparks bursting around barrel mouth!
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.9;
        ctx.lineCap = 'round';
        for (let sk = 0; sk < 8; sk++) {
          const sa = ((sk - 3.5) * 0.28) + Math.sin((md.x + sk) * 7.3) * 0.10;
          const sd0 = (16 + (sk % 3) * 9 + (1 - a) * 26) * sc;
          const sd1 = sd0 + (10 + (sk % 2) * 8) * sc * a;
          ctx.beginPath();
          ctx.moveTo(Math.cos(sa) * sd0, Math.sin(sa) * sd0);
          ctx.lineTo(Math.cos(sa) * sd1, Math.sin(sa) * sd1);
          ctx.stroke();
        }
        if (isDeagle) {
          ctx.strokeStyle = 'rgba(254, 240, 138, ' + (0.65 * a).toFixed(2) + ')';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.ellipse(24 * sc, 0, 6 * sc, 22 * sc * (1.2 - a * 0.4), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        return;
      }

      // 1. Dark comic outline + fiery orange outer jagged muzzle blast crown!
      ctx.fillStyle = '#f97316';
      ctx.strokeStyle = '#180c04';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-2, -6 * sc);
      ctx.lineTo(20 * sc, -17 * sc);
      ctx.lineTo(13 * sc, -5 * sc);
      ctx.lineTo((md.heavy ? 44 : 34) * sc, 0);
      ctx.lineTo(13 * sc, 5 * sc);
      ctx.lineTo(19 * sc, 16 * sc);
      ctx.lineTo(-2, 6 * sc);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 2. White-yellow hot core
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.moveTo(0, -3.5 * sc);
      ctx.lineTo(12 * sc, -8.5 * sc);
      ctx.lineTo(8 * sc, -2.5 * sc);
      ctx.lineTo(22 * sc, 0);
      ctx.lineTo(8 * sc, 2.5 * sc);
      ctx.lineTo(11 * sc, 8 * sc);
      ctx.lineTo(0, 3.5 * sc);
      ctx.closePath();
      ctx.fill();

      // 3. Short gunpowder sparks right at barrel mouth (NEVER flying across screen!)
      if (md.sparks) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        for (let i = 0; i < md.sparks.length; i++) {
          const sp = md.sparks[i];
          const d0 = sp.dist * (1 - a) * 0.55;
          const d1 = d0 + sp.sz * 2.6 * a;
          ctx.beginPath();
          ctx.moveTo(Math.cos(sp.ang) * d0, Math.sin(sp.ang) * d0);
          ctx.lineTo(Math.cos(sp.ang) * d1, Math.sin(sp.ang) * d1);
          ctx.stroke();
        }
      }
      ctx.restore();
    },

    _drawImpactDecal(ctx, imp) {
      const a = Math.max(0, imp.life / imp.maxLife);
      const prog = 1 - a;
      ctx.save();
      ctx.translate(imp.x, imp.y);
      ctx.globalAlpha = Math.min(1, a * 1.18);

      if (imp.isArmor) {
        // Crisp metallic ricochet star + additive flash flare on saucepan / riot shield / boss armor!
        const isArtArm = !!(global.GameEngine && global.GameEngine.biomeKey === 'art_test');
        if (isArtArm) {
          const gSpr = this._getGlowSprite ? this._getGlowSprite(imp.isPot ? '255, 210, 90' : '125, 211, 252') : null;
          if (gSpr) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.72 * a;
            ctx.drawImage(gSpr, -32, -32, 64, 64);
            ctx.restore();
          }
        }
        ctx.strokeStyle = imp.isPot ? '#fef08a' : '#7dd3fc';
        ctx.lineWidth = isArtArm ? 3.2 : 2.6;
        for (let i = 0; i < imp.spikes.length; i++) {
          const sp = imp.spikes[i];
          const r1 = sp.len * (0.35 + prog * (isArtArm ? 1.05 : 0.75));
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(sp.ang) * r1, Math.sin(sp.ang) * r1);
          ctx.stroke();
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(0, 0, (isArtArm ? 7.5 : 5.5) * a, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        return;
      }

      // Visceral Zombie Diary Flesh Entry Wound Splash Decal (Dense hand-inked comic blood fan in Art_Test_Location!)
      const isArtBlood = !!(global.GameEngine && global.GameEngine.biomeKey === 'art_test');
      const isAcid = imp.color && imp.color.indexOf('84cc16') !== -1;
      const expand = (isArtBlood ? 0.96 : 0.65) + prog * (isArtBlood ? 1.05 : 0.62);
      if (isArtBlood && !isAcid) {
        // Organic painterly blood splatter cloud: irregular dark-crimson blotches, curved tapered arcs & 58 varied fine splatter droplets (ZERO ruler-straight spokes!)
        ctx.save();
        const baseAng = (imp.dir < 0 ? 0 : Math.PI) + 0.16;
        // 1. Rich multi-layer dark crimson aerosol mist cloud right at impact zone
        const mistR = (34 + (imp.isCrit ? 16 : 0)) * expand;
        const mg = ctx.createRadialGradient(Math.cos(baseAng) * 8, Math.sin(baseAng) * 10 - 6, 3, Math.cos(baseAng) * 8, Math.sin(baseAng) * 10 - 6, mistR);
        mg.addColorStop(0, 'rgba(155, 8, 18, ' + (0.78 * a).toFixed(3) + ')');
        mg.addColorStop(0.50, 'rgba(92, 5, 12, ' + (0.52 * a).toFixed(3) + ')');
        mg.addColorStop(1, 'rgba(42, 2, 6, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(Math.cos(baseAng) * 8, Math.sin(baseAng) * 10 - 6, mistR, 0, Math.PI * 2);
        ctx.fill();
        // 2. Organic clustered splatter blobs + curved micro-whips + 58 fine crisp paint droplets!
        const seedB = Math.abs(Math.floor(imp.x * 13 + imp.y * 7)) % 97;
        for (let k = 0; k < 22; k++) {
          const r1 = Math.sin((seedB + k * 19.3) * 127.1) * 43758.5453;
          const rnd = r1 - Math.floor(r1);
          const r2 = Math.sin((seedB + k * 41.7) * 269.5) * 43758.5453;
          const rnd2 = r2 - Math.floor(r2);
          const frac = (k / 21) - 0.5;
          const ang = baseAng + frac * 3.6 + (rnd - 0.5) * 0.34;
          // Short curved painterly arc (NOT a long stiff straight line!)
          const len = (10 + rnd * 34 + (imp.isCrit ? 10 : 0)) * expand;
          const cx = Math.cos(ang) * len * 0.52;
          const cy = Math.sin(ang) * len * 0.52 - 5 + (rnd2 - 0.3) * 10;
          const ex = Math.cos(ang) * len;
          const ey = Math.sin(ang) * len - 4 + rnd2 * 8;
          ctx.strokeStyle = k % 3 === 0 ? '#420309' : (k % 3 === 1 ? '#990b16' : '#c81222');
          ctx.lineWidth = (1.0 + rnd2 * 2.1) * a;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * 2, Math.sin(ang) * 2 - 4);
          ctx.quadraticCurveTo(cx, cy, ex, ey);
          ctx.stroke();
          // 2-3 organic flying droplet beads clustered around each arc tip!
          for (let b = 0; b < 3; b++) {
            const bAng = ang + (b - 1) * 0.16 + (rnd2 - 0.5) * 0.22;
            const bDist = len * (0.45 + b * 0.42) + (4 + rnd * 20) * expand;
            const bRad = (0.9 + ((k + b) % 3) * 0.95 + rnd2 * 1.1) * a;
            ctx.fillStyle = (k + b) % 3 === 0 ? '#4c030a' : ((k + b) % 2 === 0 ? '#8c0814' : '#d61424');
            ctx.beginPath();
            ctx.ellipse(
              Math.cos(bAng) * bDist,
              Math.sin(bAng) * bDist - 4 + b * 3,
              bRad * 1.45, bRad * 0.85, bAng, 0, Math.PI * 2
            );
            ctx.fill();
          }
        }
        // Subtle hot wound impact core flash right on bullet contact!
        if (a > 0.45) {
          ctx.fillStyle = 'rgba(255, 224, 210, ' + (0.72 * a).toFixed(2) + ')';
          ctx.beginPath();
          ctx.arc(0, -3, (imp.isCrit ? 5.2 : 3.8) * a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        ctx.restore();
        return;
      }
      ctx.fillStyle = isAcid ? '#365314' : '#3f040b';
      ctx.beginPath();
      ctx.arc(0, 0, (imp.isCrit ? 13 : 9.5) * expand, 0, Math.PI * 2);
      for (let i = 0; i < imp.spikes.length; i++) {
        const sp = imp.spikes[i];
        const sx = Math.cos(sp.ang) * sp.len * expand;
        const sy = Math.sin(sp.ang) * sp.len * expand;
        ctx.moveTo(sx + sp.rad + 1.4, sy);
        ctx.arc(sx, sy, sp.rad + 1.4, 0, Math.PI * 2);
      }
      ctx.fill();

      ctx.fillStyle = isAcid ? '#84cc16' : '#dc1424';
      ctx.beginPath();
      ctx.arc(0, 0, (imp.isCrit ? 10.5 : 7.5) * expand, 0, Math.PI * 2);
      for (let i = 0; i < imp.spikes.length; i++) {
        const sp = imp.spikes[i];
        const sx = Math.cos(sp.ang) * sp.len * expand;
        const sy = Math.sin(sp.ang) * sp.len * expand;
        ctx.moveTo(sx + sp.rad * 0.82, sy);
        ctx.arc(sx, sy, sp.rad * 0.82, 0, Math.PI * 2);
      }
      ctx.fill();

      // Entry puncture flash core on first 45% of impact!
      if (a > 0.52) {
        ctx.fillStyle = '#ffe4e6';
        ctx.beginPath();
        ctx.arc(-imp.dir * 2, 0, (imp.isCrit ? 6.5 : 4.5) * a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    _drawBloodBurst(ctx, bb) {
      const a = Math.max(0, bb.life / bb.maxLife);
      const grow = 0.48 + (1 - a) * 0.50;
      const isAcid = bb.color && bb.color.indexOf('84cc16') !== -1;
      const isArtBB = !!(global.GameEngine && global.GameEngine.biomeKey === 'art_test');
      ctx.save();
      ctx.translate(bb.x, bb.y);
      if (isArtBB && !isAcid) {
        // Painterly fine crimson mist + flying splatter beads (ZERO lumpy flat red bubbles!)
        const mistR = Math.max(18, bb.radius * (0.72 + (1 - a) * 0.55));
        const mg = ctx.createRadialGradient(0, 0, 2, 0, 0, mistR);
        mg.addColorStop(0, 'rgba(135, 8, 16, ' + (0.58 * a).toFixed(3) + ')');
        mg.addColorStop(0.55, 'rgba(72, 4, 10, ' + (0.30 * a).toFixed(3) + ')');
        mg.addColorStop(1, 'rgba(40, 2, 6, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(0, 0, mistR, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 14; i++) {
          const ang = (i / 14) * Math.PI * 2 + (bb.dir > 0 ? 0.15 : -0.15);
          const dist = (10 + ((i * 19) % 34)) * (0.55 + (1 - a) * 0.85);
          const dr = (1.2 + (i % 3) * 0.85) * a;
          ctx.fillStyle = i % 2 === 0 ? '#7f0612' : '#be1222';
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * dist, Math.sin(ang) * dist * 0.82, dr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        return;
      }
      ctx.scale(grow, grow);
      ctx.globalAlpha = Math.min(0.66, a * 0.85);

      // Dark coagulated comic silhouette
      ctx.fillStyle = isAcid ? '#365314' : '#45040b';
      ctx.beginPath();
      ctx.arc(0, 0, bb.radius * 0.44, 0, Math.PI * 2);
      for (let i = 0; i < bb.puffs.length; i++) {
        const pf = bb.puffs[i];
        ctx.moveTo(pf.ox + pf.r + 2.5, pf.oy);
        ctx.arc(pf.ox, pf.oy, pf.r + 2.5, 0, Math.PI * 2);
      }
      ctx.fill();

      // Deep arterial crimson splash cloud
      ctx.fillStyle = isAcid ? '#65a30d' : '#a80b1a';
      ctx.beginPath();
      ctx.arc(0, 0, bb.radius * 0.40, 0, Math.PI * 2);
      for (let i = 0; i < bb.puffs.length; i++) {
        const pf = bb.puffs[i];
        ctx.moveTo(pf.ox + pf.r, pf.oy);
        ctx.arc(pf.ox, pf.oy, pf.r, 0, Math.PI * 2);
      }
      ctx.fill();

      // Bright scarlet inner splash + wet highlights
      ctx.fillStyle = isAcid ? '#bef264' : '#ef1828';
      ctx.beginPath();
      ctx.arc(-bb.dir * 3, -3, bb.radius * 0.26, 0, Math.PI * 2);
      for (let i = 0; i < bb.puffs.length; i += 2) {
        const pf = bb.puffs[i];
        ctx.moveTo(pf.ox * 0.78 + pf.r * 0.58, pf.oy * 0.78 - 2);
        ctx.arc(pf.ox * 0.78, pf.oy * 0.78 - 2, pf.r * 0.58, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();
    },

    _drawComicGib(ctx, gb) {
      ctx.save();
      ctx.translate(gb.x, gb.y);
      ctx.rotate(gb.rot);
      ctx.globalAlpha = Math.min(1, gb.life);
      ctx.strokeStyle = '#090b10';
      ctx.lineWidth = 2.8;
      const sz = gb.size || 13;

      if (gb.kind === 'pot') {
        const potImg = this.images.prop_pot;
        if (potImg && potImg.width) {
          const ph = 48;
          const pw = ph * (potImg.width / potImg.height);
          ctx.drawImage(potImg, -pw * 0.5, -ph * 0.5, pw, ph);
        } else {
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(-16, -12, 32, 24);
          ctx.strokeRect(-16, -12, 32, 24);
        }
        ctx.restore();
        return;
      }

      if (gb.kind === 'shield') {
        // Knocked-off Tactical SWAT Ballistic Riot Shield with cracked visor!
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#07090d';
        ctx.lineWidth = 3.2;
        this._roundRectPath(ctx, -16, -28, 32, 56, 7);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#334155';
        this._roundRectPath(ctx, -12, -24, 24, 48, 5);
        ctx.fill();
        // Polycarbonate ballistic visor slit + diagonal crack
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(-10, -17, 20, 10);
        ctx.strokeRect(-10, -17, 20, 10);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-6, -16); ctx.lineTo(2, -11); ctx.lineTo(6, -8);
        ctx.stroke();
        // Yellow tactical warning stripe
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-11, 4, 22, 5);
        ctx.restore();
        return;
      }

      if (gb.kind === 'eyeball') {
        // Trailing bloody optic nerve (signature Zombie Diary eyeball!)
        ctx.strokeStyle = '#090b10'; ctx.lineWidth = 5.0; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-sz * 0.5, 0); ctx.quadraticCurveTo(-sz * 1.15, sz * 0.42, -sz * 1.55, -sz * 0.15); ctx.stroke();
        ctx.strokeStyle = '#dc1424'; ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.lineWidth = 2.8; ctx.strokeStyle = '#090b10';
        // Shaded 3D Eyeball sphere
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath(); ctx.arc(0, 0, sz * 0.78, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-sz * 0.10, -sz * 0.12, sz * 0.58, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.arc(sz * 0.24, 0, sz * 0.32, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#090b10';
        ctx.beginPath(); ctx.arc(sz * 0.28, 0, sz * 0.15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(sz * 0.16, -sz * 0.14, sz * 0.10, 0, Math.PI * 2); ctx.fill();
      } else if (gb.kind === 'brain') {
        // Shaded pink comic brain lobe with dark crimson folds!
        ctx.fillStyle = '#be185d';
        ctx.beginPath();
        ctx.ellipse(0, 0, sz * 0.92, sz * 0.68, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(-sz * 0.28, -sz * 0.12, sz * 0.36, 0, Math.PI * 2);
        ctx.arc(sz * 0.24, -sz * 0.10, sz * 0.34, 0, Math.PI * 2);
        ctx.arc(0, sz * 0.14, sz * 0.32, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#831843'; ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(-sz * 0.2, -sz * 0.05, sz * 0.22, -0.8, 1.8);
        ctx.moveTo(sz * 0.05, -sz * 0.25); ctx.quadraticCurveTo(sz * 0.25, 0, sz * 0.05, sz * 0.25);
        ctx.stroke();
      } else if (gb.kind === 'jaw') {
        // Broken undead jawbone with teeth & bloody gum!
        ctx.fillStyle = '#991b1b';
        ctx.beginPath();
        ctx.ellipse(0, sz * 0.12, sz * 0.82, sz * 0.42, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef3c7';
        for (let t = -2; t <= 2; t++) {
          ctx.fillRect(t * sz * 0.24 - sz * 0.09, -sz * 0.26, sz * 0.18, sz * 0.32);
          ctx.strokeRect(t * sz * 0.24 - sz * 0.09, -sz * 0.26, sz * 0.18, sz * 0.32);
        }
      } else if (gb.kind === 'hand') {
        ctx.fillStyle = '#990b18';
        ctx.beginPath(); ctx.ellipse(-sz * 0.45, 0, sz * 0.40, sz * 0.38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#8b9bb4';
        ctx.beginPath();
        ctx.ellipse(sz * 0.08, 0, sz * 0.58, sz * 0.46, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        for (let f = -1; f <= 1; f++) {
          ctx.beginPath();
          ctx.ellipse(sz * 0.62, f * sz * 0.24, sz * 0.28, sz * 0.13, f * 0.2, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        }
      } else {
        // Chunky 2-tone volumetric comic torn flesh & crimson viscera chunk (ZERO white cartoon dog-bones!)
        ctx.fillStyle = '#68050f';
        ctx.beginPath();
        ctx.ellipse(0, 0, sz * 0.94, sz * 0.68, 0, 0, Math.PI * 2);
        ctx.arc(sz * 0.55, sz * 0.18, sz * 0.38, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#dc1424';
        ctx.beginPath();
        ctx.ellipse(-sz * 0.10, -sz * 0.08, sz * 0.64, sz * 0.42, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.ellipse(-sz * 0.26, -sz * 0.18, sz * 0.26, sz * 0.13, -0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    _drawHitStar(ctx, hs) {
      const a = Math.max(0, hs.life / hs.maxLife);
      ctx.save();
      ctx.translate(hs.x, hs.y);
      ctx.rotate(hs.rot);
      ctx.scale(0.75 + (1 - a) * 0.5, 0.75 + (1 - a) * 0.5);
      ctx.globalAlpha = a;
      const spikes = 7;
      const outerR = hs.size;
      const innerR = hs.size * 0.42;
      ctx.fillStyle = hs.color || '#fde047';
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const ang = (i * Math.PI) / spikes;
        if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
        else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
      }
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, innerR * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    _getScreenBloodCanvas(w, h) {
      const cw = 512, ch = 288;
      if (this._scrBloodCanvas) return this._scrBloodCanvas;
      const c = document.createElement('canvas');
      c.width = cw; c.height = ch;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(cw * 0.5, ch * 0.5, cw * 0.28, cw * 0.5, ch * 0.5, cw * 0.68);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(210, 12, 22, 0.85)');
      g.fillStyle = grad;
      g.fillRect(0, 0, cw, ch);

      const splats = [
        [14, 24, 24, 5], [48, 12, 13, 4], [10, 82, 16, 5], [11, ch * 0.48, 20, 6], [18, ch - 28, 28, 6], [56, ch - 12, 15, 4],
        [cw - 14, 26, 26, 6], [cw - 52, 14, 14, 4], [cw - 10, ch * 0.44, 22, 6], [cw - 14, ch - 30, 30, 6], [cw - 58, ch - 14, 16, 4]
      ];
      for (let i = 0; i < splats.length; i++) {
        const b = splats[i];
        g.fillStyle = 'rgba(72, 4, 12, 0.90)';
        g.beginPath();
        g.arc(b[0], b[1], b[2] * 0.72, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(205, 10, 22, 0.90)';
        g.beginPath();
        g.arc(b[0], b[1], b[2] * 0.62, 0, Math.PI * 2);
        for (let k = 0; k < b[3]; k++) {
          const ang = (k / b[3]) * Math.PI * 2 + i * 0.7;
          const dist = b[2] * (0.55 + ((i + k) % 3) * 0.22);
          const rad = b[2] * (0.22 + ((i * 2 + k) % 3) * 0.12);
          g.moveTo(b[0] + Math.cos(ang) * dist + rad, b[1] + Math.sin(ang) * dist);
          g.arc(b[0] + Math.cos(ang) * dist, b[1] + Math.sin(ang) * dist, rad, 0, Math.PI * 2);
        }
        g.rect(b[0] - 2.2, b[1], 4.4, b[2] * 1.15);
        g.fill();
      }
      this._scrBloodCanvas = c;
      return c;
    },

    _drawScreenBloodSplatter(ctx, w, h, intensity) {
      const spr = this._getScreenBloodCanvas(w, h);
      if (!spr) return;
      ctx.save();
      ctx.globalAlpha = Math.min(0.82, intensity * 0.68);
      ctx.drawImage(spr, 0, 0, w, h);
      ctx.restore();
    },

    _drawAcidPool(ctx, pool, time) {
      const a = Math.min(0.96, pool.life / 1.1);
      const rx = pool.r * 1.18;
      const ry = Math.max(20, pool.r * 0.44);
      ctx.save();
      ctx.globalAlpha = a;

      // 1. Soft Radioactive Floor Spill Glow
      const gSpr = this._getGlowSprite ? this._getGlowSprite('132, 235, 32') : null;
      if (gSpr) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a * 0.55;
        ctx.drawImage(gSpr, pool.x - rx * 1.35, pool.y - ry * 1.55, rx * 2.7, ry * 3.1);
        ctx.restore();
      }

      // 2. Bold Organic Comic Acid Puddle Body (UNMISTAKABLE high-contrast silhouette on dark asphalt!)
      const wob = Math.sin(time * 4.5 + pool.x * 0.05) * 2.5;
      ctx.beginPath();
      ctx.ellipse(pool.x, pool.y, rx + wob, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#15803d';
      ctx.fill();
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 4.2;
      ctx.stroke();

      // Inner bright toxic lime puddle sheen
      ctx.beginPath();
      ctx.ellipse(pool.x, pool.y - 1.5, rx * 0.84, ry * 0.72, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#65a30d';
      ctx.fill();
      ctx.strokeStyle = '#bef264';
      ctx.lineWidth = 2.0;
      ctx.stroke();

      // Glowing acid core swirl
      ctx.beginPath();
      ctx.ellipse(pool.x - rx * 0.14, pool.y - 2.5, rx * 0.42, ry * 0.36, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#bef264';
      ctx.fill();

      // 3. 5 Animated Swelling & Popping Toxic Acid Bubbles + Rising Green Vapor Wisps!
      for (let i = 0; i < 5; i++) {
        const ph = (time * 1.85 + i * 0.21 + pool.x * 0.013) % 1;
        const bx = pool.x + Math.sin(i * 2.4 + pool.x) * rx * 0.64;
        const by = pool.y + Math.cos(i * 3.3) * ry * 0.42 - ph * 14;
        const br = (3.4 + ph * 6.2) * (1 - Math.max(0, (ph - 0.82) * 5));
        if (br > 1) {
          ctx.fillStyle = 'rgba(190, 242, 100, 0.85)';
          ctx.strokeStyle = '#052e16';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(bx - br * 0.3, by - br * 0.3, Math.max(1, br * 0.28), 0, Math.PI * 2);
          ctx.fill();
        }
        // Rising toxic vapor fume curls (38px tall so puddle is impossible to miss!)
        const fph = (time * 0.95 + i * 0.37) % 1;
        const fx = pool.x + Math.sin(i * 1.9 + time * 2.2) * rx * 0.45;
        const fy = pool.y - 8 - fph * 38;
        ctx.save();
        ctx.globalAlpha = a * Math.sin(fph * Math.PI) * 0.42;
        ctx.fillStyle = '#a3e635';
        ctx.beginPath();
        ctx.arc(fx, fy, 4 + fph * 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    },

    _drawLaserBeam(ctx, bm) {
      const a = Math.max(0, bm.life / bm.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.globalCompositeOperation = 'lighter';
      // Wide fiery / electric outer halo (ZD2 Laser / Railgun signature!)
      ctx.strokeStyle = bm.outerColor || '#f97316';
      ctx.lineWidth = bm.width * (0.9 + a * 0.65);
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
      // Blazing white-yellow / cyan core
      ctx.strokeStyle = bm.coreColor || '#fef08a';
      ctx.lineWidth = bm.width * 0.48 * a;
      ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
      // Blazing Muzzle Fireball / Electromagnetic Starburst
      const fireR = Math.max(4, bm.width * 3.1);
      const g = ctx.createRadialGradient(bm.x1, bm.y1, 6, bm.x1, bm.y1, fireR);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.32, bm.coreColor || '#fef08a');
      g.addColorStop(0.62, bm.outerColor || '#f97316');
      g.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(bm.x1, bm.y1, fireR, 0, Math.PI * 2); ctx.fill();

      // Railgun COLOSSAL persistent plasma beam: crackling forked arcs + 8 expanding sonic shockwave rings!
      if (bm.isRailgun) {
        const rings = 8;
        const expand = 1.65 - a * 0.85;
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = Math.max(2, 5.5 * a);
        for (let i = 1; i <= rings; i++) {
          const t = i / (rings + 0.5);
          const rx = bm.x1 + (bm.x2 - bm.x1) * t;
          const ry = bm.y1 + (bm.y2 - bm.y1) * t;
          const radY = Math.max(6, (22 + i * 6) * expand);
          const radX = Math.max(3, radY * 0.34);
          ctx.beginPath();
          ctx.ellipse(rx, ry, radX, radY, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Crackling secondary electric plasma arcs wrapping along the entire railgun beam!
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.8, 3.8 * a);
        for (let arc = 0; arc < 2; arc++) {
          ctx.beginPath();
          const segs = 14;
          for (let s = 0; s <= segs; s++) {
            const frac = s / segs;
            const px = bm.x1 + (bm.x2 - bm.x1) * frac;
            const jitter = (s === 0 || s === segs) ? 0 : (Math.sin(s * 3.7 + bm.life * 45 + arc * 3) * (24 * a));
            if (s === 0) ctx.moveTo(px, bm.y1);
            else ctx.lineTo(px, bm.y1 + jitter);
          }
          ctx.stroke();
        }
      }
      ctx.restore();
    },

    _drawAirstrike(ctx, as, time) {
      const gy = as.groundY || 600;

      // Indoor / Underground Sector Overload: high-voltage ceiling busbar surge & falling plasma bolts (ZERO sky jets indoors!)
      if (as.isIndoorOverload) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const gSpr = this._getGlowSprite ? this._getGlowSprite('56, 189, 248') : null;
        if (gSpr) {
          ctx.globalAlpha = 0.85;
          ctx.drawImage(gSpr, as.x - 95, as.y - 42, 190, 84);
        }
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(as.x - 90, as.y);
        for (let s = 1; s <= 6; s++) {
          ctx.lineTo(as.x - 90 + s * 30, as.y + Math.sin(time * 55 + s * 2.3) * 14);
        }
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        for (let i = 0; i < as.bombs.length; i++) {
          const bm = as.bombs[i];
          const distFrac = Math.max(0, Math.min(1, (bm.y - as.y) / Math.max(1, (bm.groundY || gy) - as.y)));
          ctx.strokeStyle = 'rgba(56, 189, 248, ' + (0.35 + distFrac * 0.55).toFixed(2) + ')';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.ellipse(bm.x, (bm.groundY || gy) + 4, 42 * (0.6 + distFrac * 0.5), 11, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#e0f2fe';
          ctx.beginPath();
          ctx.ellipse(bm.x, bm.y, 7, 22, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        return;
      }

      // Heavy Comic Military Strike Fighter Jet streaking across the outdoor sky + heavy bombs!
      const jetImg = this.images.jet_fighter;
      const bombImg = this.images.airstrike_bomb;

      // Sweeping dark jet shadow across the asphalt below!
      ctx.save();
      ctx.fillStyle = 'rgba(5, 8, 15, 0.28)';
      ctx.beginPath();
      ctx.ellipse(as.x - 10, gy + 8, 175, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(as.x, as.y + Math.sin(time * 10) * 3.5);
      ctx.rotate(0.035); // Slight aggressive dive pitch!

      // Twin high-speed white contrails + roaring afterburner glow
      ctx.save();
      const trailG = ctx.createLinearGradient(-480, 12, -160, 12);
      trailG.addColorStop(0, 'rgba(226, 232, 240, 0)');
      trailG.addColorStop(1, 'rgba(254, 240, 138, 0.62)');
      ctx.strokeStyle = trailG;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-480, 14);
      ctx.lineTo(-165, 14);
      ctx.stroke();

      ctx.globalCompositeOperation = 'lighter';
      const abR = 54 + Math.sin(time * 65) * 10;
      const abG = ctx.createRadialGradient(-175, 14, 4, -175, 14, abR);
      abG.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      abG.addColorStop(0.4, 'rgba(251, 146, 60, 0.72)');
      abG.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = abG;
      ctx.beginPath();
      ctx.arc(-175, 14, abR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (jetImg && jetImg.width) {
        const jw = 435;
        const jh = jw * (jetImg.height / jetImg.width);
        ctx.drawImage(jetImg, -jw * 0.52, -jh * 0.52, jw, jh);
      } else {
        ctx.fillStyle = '#475569'; ctx.strokeStyle = '#090b10'; ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-160, -18); ctx.lineTo(130, -8); ctx.lineTo(195, 6); ctx.lineTo(120, 22); ctx.lineTo(-160, 18);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();

      // Heavy angled Comic Aerial Bombs + pulsing ground impact reticles!
      for (let i = 0; i < as.bombs.length; i++) {
        const bm = as.bombs[i];
        // Red hazard reticle on ground where bomb will strike
        const distFrac = Math.max(0, Math.min(1, (bm.y - as.y) / Math.max(1, (bm.groundY || gy) - as.y)));
        ctx.save();
        ctx.strokeStyle = 'rgba(239, 68, 68, ' + (0.28 + distFrac * 0.55).toFixed(2) + ')';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(bm.x + (1 - distFrac) * 32, (bm.groundY || gy) + 4, 42 * (0.6 + distFrac * 0.5), 11, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.translate(bm.x, bm.y);
        ctx.rotate(Math.atan2(bm.vy, bm.vx || 180));
        if (bombImg && bombImg.width) {
          const bw = 92;
          const bh = bw * (bombImg.height / bombImg.width);
          ctx.drawImage(bombImg, -bw * 0.5, -bh * 0.5, bw, bh);
        } else {
          ctx.fillStyle = '#334155'; ctx.strokeStyle = '#090b10'; ctx.lineWidth = 2.8;
          ctx.fillRect(-26, -11, 38, 22); ctx.strokeRect(-26, -11, 38, 22);
          ctx.fillStyle = '#ef4444';
          ctx.beginPath(); ctx.moveTo(12, -11); ctx.lineTo(30, 0); ctx.lineTo(12, 11); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }
    },

    _drawBulletSnap(ctx, sn) {
      const a = Math.max(0, sn.life / sn.maxLife);
      ctx.save();
      ctx.globalAlpha = a * 0.92;
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.setLineDash([22, 18]);
      ctx.lineDashOffset = -sn.dashSeed;
      ctx.strokeStyle = sn.color || '#fef08a';
      ctx.lineWidth = (sn.width || 2.4) * (0.7 + a * 0.5);
      ctx.beginPath();
      ctx.moveTo(sn.x1, sn.y1);
      ctx.lineTo(sn.x2, sn.y2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.2, (sn.width || 2.4) * 0.45 * a);
      ctx.stroke();
      ctx.restore();
    },

    _drawBullet(ctx, b) {
      ctx.save();
      if (b.isRocket) {
        ctx.translate(b.x, b.y);
        ctx.scale(b.vx >= 0 ? 1 : -1, 1);
        // Blazing rocket exhaust plume
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const fg = ctx.createRadialGradient(-18, 0, 2, -18, 0, 22);
        fg.addColorStop(0, '#ffffff'); fg.addColorStop(0.4, '#fbbf24'); fg.addColorStop(0.75, '#f97316'); fg.addColorStop(1, 'rgba(249,115,22,0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(-18, 0, 22, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // Chunky comic warhead body
        ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#090b10'; ctx.lineWidth = 2.4;
        ctx.fillRect(-15, -5.5, 22, 11); ctx.strokeRect(-15, -5.5, 22, 11);
        ctx.fillStyle = '#facc15'; ctx.fillRect(-8, -5, 6, 10);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.moveTo(7, -7); ctx.lineTo(23, 0); ctx.lineTo(7, 7); ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else if (b.isCrossbow) {
        // Sleek Explosive Crossbow Bolt with red fletching & glowing amber warhead!
        ctx.translate(b.x, b.y);
        ctx.rotate(Math.atan2(b.vy, b.vx));
        ctx.strokeStyle = '#090b10'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(14, 0); ctx.stroke();
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-25, 0); ctx.lineTo(13, 0); ctx.stroke();
        // Crimson fletching fins
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-34, -6); ctx.lineTo(-20, -2); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-34, 6); ctx.lineTo(-20, 2); ctx.closePath(); ctx.fill();
        // Glowing explosive arrowhead
        ctx.fillStyle = '#f97316'; ctx.strokeStyle = '#090b10'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(11, -5); ctx.lineTo(24, 0); ctx.lineTo(11, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
        ctx.beginPath(); ctx.arc(17, 0, 7, 0, Math.PI * 2); ctx.fill();
      } else if (b.isSniperBullet) {
        // Visible High-Velocity .408 CheyTac Pointed Copper-Gold Rifle Bullet + Warm Supersonic Wake (ZERO blue laser!)
        const dir = b.vx >= 0 ? 1 : -1;
        ctx.translate(b.x, b.y);
        ctx.scale(dir, 1);

        // Crisp warm supersonic air-compression wake behind the .408 slug
        const wakeG = ctx.createLinearGradient(-155, 0, 6, 0);
        wakeG.addColorStop(0, 'rgba(254, 240, 138, 0)');
        wakeG.addColorStop(0.65, 'rgba(251, 191, 36, 0.42)');
        wakeG.addColorStop(1, 'rgba(255, 251, 235, 0.92)');
        ctx.strokeStyle = wakeG;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-155, 0);
        ctx.lineTo(0, 0);
        ctx.stroke();

        // Pointed boat-tail .408 copper-brass bullet slug with dark comic outline!
        ctx.fillStyle = '#d97706';
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-18, -3.6);
        ctx.lineTo(4, -3.8);
        ctx.quadraticCurveTo(18, -2.4, 26, 0);
        ctx.quadraticCurveTo(18, 2.4, 4, 3.8);
        ctx.lineTo(-18, 3.6);
        ctx.lineTo(-15, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Specular metallic highlight along the copper jacket
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(-13, -1.8);
        ctx.lineTo(14, -1.2);
        ctx.lineTo(22, 0);
        ctx.lineTo(12, 0.4);
        ctx.lineTo(-13, 0.2);
        ctx.closePath();
        ctx.fill();
      } else if (b.isFlame) {
        // Turbulent Multi-Tongued Liquid Napalm Stream + Charred Soot Rim + Flying Embers (NO childish flat circles!)
        const prog = Math.max(0, Math.min(1, 1 - b.distLeft / Math.max(1, b.maxDist)));
        const dir = b.vx >= 0 ? 1 : -1;
        const r = Math.max(9, 11 + prog * 34);
        const seed = (b.spin || 0) + prog * 7.5;

        ctx.translate(b.x, b.y);
        ctx.rotate(Math.atan2(b.vy, b.vx));

        // 1. Dark rolling soot/heat-haze outer silhouette at far end of flame tongue
        if (prog > 0.32) {
          ctx.fillStyle = 'rgba(42, 18, 12, ' + ((prog - 0.32) * 0.42).toFixed(3) + ')';
          ctx.beginPath();
          ctx.ellipse(-r * 0.15, Math.sin(seed * 1.7) * 5, r * 1.25, r * 0.86, 0.15, 0, Math.PI * 2);
          ctx.fill();
        }

        // 2. Swirling asymmetric crimson-orange turbulent fire lobes
        ctx.globalCompositeOperation = 'lighter';
        const outerG = ctx.createRadialGradient(r * 0.15, 0, 2, 0, 0, r * 1.35);
        outerG.addColorStop(0, 'rgba(255, 250, 205, 0.96)');
        outerG.addColorStop(0.32, 'rgba(251, 146, 60, 0.86)');
        outerG.addColorStop(0.68, 'rgba(220, 38, 38, 0.54)');
        outerG.addColorStop(1, 'rgba(153, 27, 27, 0)');
        ctx.fillStyle = outerG;
        ctx.beginPath();
        ctx.moveTo(-r * 1.15, 0);
        ctx.bezierCurveTo(-r * 0.4, -r * (0.92 + Math.sin(seed) * 0.22), r * 0.55, -r * 0.72, r * 1.35, Math.cos(seed * 1.3) * 4);
        ctx.bezierCurveTo(r * 0.55, r * 0.72, -r * 0.4, r * (0.92 + Math.cos(seed) * 0.22), -r * 1.15, 0);
        ctx.closePath();
        ctx.fill();

        // 3. Blazing white-gold pressurized napalm core tongue
        if (prog < 0.78) {
          ctx.fillStyle = prog < 0.35 ? 'rgba(255, 255, 240, 0.92)' : 'rgba(253, 224, 71, 0.72)';
          ctx.beginPath();
          ctx.ellipse(r * 0.12, Math.sin(seed * 2.3) * 2.5, r * 0.68, r * 0.34, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // 4. Tiny white-orange incandescent napalm sparks
        ctx.fillStyle = '#fde047';
        const spX = Math.cos(seed * 2.1) * r * 0.85 * dir;
        const spY = Math.sin(seed * 2.9) * r * 0.62;
        ctx.beginPath();
        ctx.arc(spX, spY, 2.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.isCryo) {
        // High-Pressure Sub-Zero Liquid Nitrogen Jet + Directional Frost Shards!
        const prog = Math.max(0, Math.min(1, 1 - b.distLeft / Math.max(1, b.maxDist)));
        const r = Math.max(9, 11 + prog * 32);
        const seed = (b.spin || 0) + prog * 6.2;

        ctx.translate(b.x, b.y);
        ctx.rotate(Math.atan2(b.vy, b.vx));
        ctx.globalCompositeOperation = 'lighter';

        const cg = ctx.createRadialGradient(r * 0.1, 0, 2, 0, 0, r * 1.35);
        cg.addColorStop(0, 'rgba(240, 249, 255, 0.92)');
        cg.addColorStop(0.42, 'rgba(125, 211, 252, 0.68)');
        cg.addColorStop(0.78, 'rgba(14, 165, 233, 0.28)');
        cg.addColorStop(1, 'rgba(2, 132, 199, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(0, Math.sin(seed * 1.8) * 3, r * 1.32, r * 0.68, 0, 0, Math.PI * 2);
        ctx.fill();

        // Sharp translucent ice-shard prism streaks flying inside the cryo fog
        ctx.fillStyle = 'rgba(224, 242, 254, 0.88)';
        for (let k = -1; k <= 1; k += 2) {
          const ox = Math.cos(seed + k) * r * 0.35;
          const oy = k * r * 0.24;
          ctx.beginPath();
          ctx.moveTo(ox - 7, oy);
          ctx.lineTo(ox + 9, oy - 2.4);
          ctx.lineTo(ox + 13, oy);
          ctx.lineTo(ox + 9, oy + 2.4);
          ctx.closePath();
          ctx.fill();
        }
      } else if (b.isPlasma) {
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(b.x, b.y, 3, b.x, b.y, 24);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.38, '#f0abfc'); g.addColorStop(0.7, '#c026d3'); g.addColorStop(1, 'rgba(147, 51, 234, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(b.x, b.y, 24, 0, Math.PI * 2); ctx.fill();
      }
      // Normal firearms use 100% instant hitscan — ZERO visible bullets in flight!
      ctx.restore();
    },

    _drawSlash(ctx, sl) {
      ctx.save();
      const a = Math.max(0, sl.life / sl.maxLife);
      const prog = 1 - a;
      const st = sl.slashType || 'down';
      ctx.translate(sl.x, sl.y);
      ctx.scale(sl.facing, 1);

      const isSteel = !!sl.isSteelBlade;
      const col = isSteel ? '#cbd5e1' : (sl.color || '#38bdf8');
      const r = sl.radius * (0.88 + prog * 0.16);

      if (st === 'thrust') {
        // STYLE 2 — Supersonic Horizontal Iaido Piercing Lance + Sonic Shock Ring!
        const len = r * (1.36 + prog * 0.22);
        const halfH = (isSteel ? 13 : 19) * (0.45 + a * 0.75);
        ctx.globalAlpha = Math.min(1, a * 1.2);

        // Vertical pressure shock ellipse right at the blade guard
        ctx.strokeStyle = isSteel ? 'rgba(203, 213, 225, 0.85)' : col;
        ctx.lineWidth = Math.max(1.8, (isSteel ? 3.5 : 5.5) * a);
        ctx.beginPath();
        ctx.ellipse(-6 + prog * 16, 0, 8 + prog * 10, (isSteel ? 26 : 34) * (0.75 + prog * 0.45), 0, 0, Math.PI * 2);
        ctx.stroke();

        // Outer steel-air / energy lance silhouette
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = isSteel ? 'rgba(148, 163, 184, 0.85)' : col;
        ctx.beginPath();
        ctx.moveTo(-26, 0);
        ctx.lineTo(len * 0.28, -halfH);
        ctx.lineTo(len, 0);
        ctx.lineTo(len * 0.28, halfH);
        ctx.closePath();
        ctx.fill();

        // Razor white-hot needle core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(len * 0.34, -halfH * 0.42);
        ctx.lineTo(len * 1.05, 0);
        ctx.lineTo(len * 0.34, halfH * 0.42);
        ctx.closePath();
        ctx.fill();

        // Twin supersonic horizontal speed lines flanking the blade
        ctx.strokeStyle = isSteel ? 'rgba(248, 250, 252, 0.9)' : '#e0f2fe';
        ctx.lineWidth = Math.max(1.2, 2.6 * a);
        ctx.lineCap = 'round';
        for (let k = -1; k <= 1; k += 2) {
          ctx.beginPath();
          ctx.moveTo(-18 + prog * 28, k * (halfH + 8));
          ctx.lineTo(len * 0.78 + prog * 18, k * (halfH + 4));
          ctx.stroke();
        }
        ctx.restore();
        return;
      }

      if (st === 'cross1' || st === 'cross2') {
        // STYLE 3 — Aerial Leap Double X-Cross Finisher (bold diagonal steel/plasma blades + star gleam!)
        const ang = st === 'cross1' ? 0.56 : -0.58;
        const len = r * (1.28 + prog * 0.14);
        const thick = (isSteel ? 11 : 17) * (0.4 + a * 0.8);
        ctx.save();
        ctx.translate(22, 0);
        ctx.rotate(ang);
        ctx.globalAlpha = Math.min(1, a * 1.25);

        // Outer metallic/energy slash ribbon
        ctx.fillStyle = isSteel ? 'rgba(148, 163, 184, 0.82)' : col;
        ctx.beginPath();
        ctx.moveTo(-len * 0.65, 0);
        ctx.quadraticCurveTo(0, -thick * 1.15, len * 0.85, 0);
        ctx.quadraticCurveTo(0, thick * 0.75, -len * 0.65, 0);
        ctx.closePath();
        ctx.fill();

        // Incandescent white-gold core streak
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = st === 'cross2' ? '#fef9c3' : '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-len * 0.52, 0);
        ctx.quadraticCurveTo(0, -thick * 0.48, len * 0.90, 0);
        ctx.quadraticCurveTo(0, thick * 0.34, -len * 0.52, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Bright diamond impact star at the X-cross center on the finisher second strike!
        if (st === 'cross2') {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = Math.min(1, a * 1.15);
          const sr = (isSteel ? 26 : 36) * (0.65 + prog * 0.45);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(22, -sr);
          ctx.lineTo(22 + sr * 0.24, -sr * 0.24);
          ctx.lineTo(22 + sr, 0);
          ctx.lineTo(22 + sr * 0.24, sr * 0.24);
          ctx.lineTo(22, sr);
          ctx.lineTo(22 - sr * 0.24, sr * 0.24);
          ctx.lineTo(22 - sr, 0);
          ctx.lineTo(22 - sr * 0.24, -sr * 0.24);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        return;
      }

      // STYLE 0 ('down' Overhead Cleave: thick glowing leading edge at BOTTOM!)
      // STYLE 1 ('up' Rising Uppercut: mirrored bottom-to-top with thick glowing leading edge at TOP!)
      if (st === 'up') {
        ctx.scale(1, -1);
        ctx.rotate(-0.18);
      } else {
        ctx.rotate(0.16);
      }

      if (isSteel) {
        // Asymmetric directional comet-crescent (tapers razor-thin at origin tail, bold & bright at leading blade tip!)
        ctx.globalAlpha = Math.min(1, a * 1.18);

        // Cold blue-steel outer air-cut shadow (shifted slightly toward tail so leading tip flares widest!)
        ctx.fillStyle = st === 'up' ? 'rgba(125, 211, 252, 0.72)' : 'rgba(148, 163, 184, 0.78)';
        ctx.beginPath();
        ctx.arc(0, 0, r + 9 * a, -1.16, 0.94);
        ctx.arc(-15, -14, Math.max(10, r - 12 * a), 0.94, -1.16, true);
        ctx.closePath();
        ctx.fill();

        // Crisp pure silver-white blade gleam
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = st === 'up' ? '#e0f2fe' : '#f8fafc';
        ctx.beginPath();
        ctx.arc(2, 1, r + 3 * a, -1.04, 0.88);
        ctx.arc(-9, -10, Math.max(12, r - 7 * a), 0.88, -1.04, true);
        ctx.closePath();
        ctx.fill();

        // Blazing leading edge stroke concentrated on the strike-front half of the sweep
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.8, 4.6 * a);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(3, 1, r + 2, -0.35, 0.86);
        ctx.stroke();

        // Crisp metallic trailing sparks streaming from the leading tip!
        ctx.fillStyle = st === 'up' ? '#bae6fd' : '#fef9c3';
        for (let i = 0; i < 4; i++) {
          const ang = -0.30 + i * 0.36 + prog * 0.35;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * (r + 6), Math.sin(ang) * (r + 6), (2.0 + i * 0.5) * a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        return;
      }

      ctx.globalAlpha = a;
      ctx.globalCompositeOperation = 'lighter';

      // Wide luminous directional energy crescent (Plasma Lightsaber / Boss heavy cleave!)
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, 0, r + 16 * a, -1.18, 1.05);
      ctx.arc(-18, -16, Math.max(10, r - 24 * a), 1.05, -1.18, true);
      ctx.closePath();
      ctx.fill();

      // Razor white-hot leading edge
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(2, 7.8 * a);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(4, 1, r + 2, -0.45, 0.98);
      ctx.stroke();

      // Trailing spark streaks along the arc
      ctx.fillStyle = '#fef9c3';
      for (let i = 0; i < 4; i++) {
        const ang = -0.4 + i * 0.45 + prog * 0.4;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * (r + 8), Math.sin(ang) * (r + 8), 3.5 * a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    _drawExplosion(ctx, ex) {
      const elapsed = ex.maxLife - ex.life;
      const t = Math.max(0, Math.min(1, elapsed / ex.maxLife));
      const inv = 1 - t;
      const r = ex.radius || 150;
      const isP = !!ex.isPlasma;
      const isArtEx = !!(global.GameEngine && global.GameEngine.biomeKey === 'art_test');
      // Dynamic real-time explosion flash illuminates all nearby characters & wet floor in Art_Test!
      if (isArtEx && t < 0.32 && global.ArtLighting && global.ArtLighting.pulseMuzzle) {
        global.ArtLighting.pulseMuzzle(ex.x, ex.y - 36, (1 - t / 0.32) * 1.45);
      }

      ctx.save();
      ctx.translate(ex.x, ex.y);
      if (isArtEx && t < 0.72) {
        // Flying blazing ember streaks radiating outward from the comic fireball!
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = isP ? '#f0abfc' : '#fde047';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        const ea = Math.max(0, 1 - t / 0.72);
        ctx.globalAlpha = ea * 0.92;
        for (let em = 0; em < 16; em++) {
          const ang = (em / 16) * Math.PI * 2 + (ex.seed || 0) * 0.7;
          const d0 = r * (0.25 + t * 0.95) * (0.7 + (em % 3) * 0.22);
          const d1 = d0 + (16 + (em % 4) * 7) * ea;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * d0, Math.sin(ang) * d0 * 0.72 - t * 28);
          ctx.lineTo(Math.cos(ang) * d1, Math.sin(ang) * d1 * 0.72 - t * 34);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 1. Expanding Ground-Plane Shockwave Ring
      if (t < 0.55) {
        const st = t / 0.55;
        ctx.save();
        ctx.globalAlpha = (1 - st) * 0.78;
        ctx.strokeStyle = isP ? '#e879f9' : '#fef08a';
        ctx.lineWidth = Math.max(2, (1 - st) * 7.5);
        ctx.beginPath();
        ctx.ellipse(0, 14, r * (0.28 + st * 0.96), r * (0.10 + st * 0.28), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 2. Soft Warm Ambient Blast Glow Halo
      const gSpr = this._getGlowSprite ? this._getGlowSprite(isP ? '217, 70, 239' : '249, 115, 22') : null;
      if (gSpr && t < 0.65) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.max(0, (1 - t / 0.65) * 0.75);
        const gr = r * (0.85 + t * 0.75);
        ctx.drawImage(gSpr, -gr, -gr * 1.05, gr * 2, gr * 2);
        ctx.restore();
      }

      // 3. Billowing Multi-Layered Inked Comic Fireballs -> Cooling Charcoal Smoke Clouds!
      const puffs = ex.puffs || [];
      for (let i = 0; i < puffs.length; i++) {
        const pf = puffs[i];
        const pt = Math.max(0, Math.min(1, (elapsed - pf.delay) / (ex.maxLife - pf.delay)));
        if (pt <= 0) continue;
        const grow = pt < 0.28 ? (0.35 + (pt / 0.28) * 0.85) : (1.20 + (pt - 0.28) * 0.38);
        const pr = pf.rad * grow;
        const px = pf.ox * (0.45 + pt * 0.95) + pf.vx * elapsed * 0.65;
        const py = pf.oy * (0.55 + pt * 0.85) + pf.vy * elapsed * 0.85;
        const alpha = pt < 0.12 ? (pt / 0.12) : Math.max(0, 1 - Math.pow((pt - 0.12) / 0.88, 1.55));

        ctx.save();
        ctx.globalAlpha = alpha * 0.94;
        // Bold dark comic smoke/blast silhouette rim
        ctx.fillStyle = pt > 0.56 ? '#1f232e' : (isP ? '#581c87' : '#7c1d12');
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = Math.max(1.5, 3.2 * (1 - pt * 0.5));
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Blazing mid-fire lobe (transitions orange -> dark soot as explosion cools)
        if (pt < 0.74) {
          ctx.fillStyle = pt < 0.36 ? (isP ? '#d946ef' : '#f97316') : (isP ? '#7e22ce' : '#c2410c');
          ctx.beginPath();
          ctx.arc(px - pr * 0.08, py - pr * 0.08, pr * (0.78 - pt * 0.22), 0, Math.PI * 2);
          ctx.fill();
        }
        // Incandescent white-yellow heart during initial detonation!
        if (pt < 0.44) {
          const coreA = 1 - pt / 0.44;
          ctx.globalAlpha = alpha * coreA;
          ctx.fillStyle = pt < 0.18 ? '#ffffff' : (isP ? '#fae8ff' : '#fef08a');
          ctx.beginPath();
          ctx.arc(px - pr * 0.06, py - pr * 0.06, pr * 0.52 * coreA + 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Jagged Blinding Core Detonation Star-Flash (First 0.16s!)
      if (t < 0.28) {
        const ft = 1 - t / 0.28;
        const spikes = 10;
        const outerR = r * (0.58 + (1 - ft) * 0.42);
        const innerR = outerR * 0.40;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = ft;
        ctx.fillStyle = isP ? '#fae8ff' : '#fef9c3';
        ctx.beginPath();
        for (let k = 0; k < spikes * 2; k++) {
          const ang = ex.seed + (k / (spikes * 2)) * Math.PI * 2;
          const rad = (k % 2 === 0) ? outerR : innerR;
          if (k === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad - 18);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad - 18);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    },

    _drawLightning(ctx, ln) {
      ctx.save();
      const a = Math.max(0, ln.life / ln.maxLife);
      ctx.globalAlpha = a;
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 7 * a;
      ctx.beginPath();
      for (let i = 0; i < ln.points.length; i++) {
        const pt = ln.points[i];
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5 * a;
      ctx.stroke();
      ctx.restore();
    },

    _drawEnemyProjectile(ctx, ep) {
      ctx.save();
      if (ep.isSpinningCleaver || ep.isBoomerangCleaver) {
        const isBoom = !!ep.isBoomerangCleaver;
        ctx.translate(ep.x, ep.y);
        ctx.rotate(ep.rot || 0);
        const sc = isBoom ? 1.32 : 1.0;
        ctx.scale(sc, sc);
        ctx.strokeStyle = isBoom ? 'rgba(239, 68, 68, 0.72)' : 'rgba(251, 146, 60, 0.48)';
        ctx.lineWidth = isBoom ? 6 : 4;
        ctx.beginPath();
        ctx.arc(0, 0, 27, 0, Math.PI * 1.55);
        ctx.stroke();
        ctx.fillStyle = isBoom ? '#f1f5f9' : '#cbd5e1';
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 2.8;
        ctx.fillRect(-6, -24, 18, 28);
        ctx.strokeRect(-6, -24, 18, 28);
        ctx.fillStyle = isBoom ? '#ef4444' : '#dc2626';
        ctx.fillRect(6, -24, 6, 28);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-4, 4, 8, 18);
        ctx.strokeRect(-4, 4, 8, 18);
        ctx.restore();
        return;
      }
      if (ep.isButcherHook) {
        // Steel chain links connecting Butcher to the flying barbed Meat Hook!
        if (ep.owner && !ep.owner._dead) {
          const ox = ep.owner.x + ep.owner.facing * 42;
          const oy = ep.owner.y - ep.owner.height * 0.45;
          ctx.strokeStyle = '#090b10';
          ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ep.x, ep.y); ctx.stroke();
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 3.2;
          ctx.setLineDash([8, 6]);
          ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ep.x, ep.y); ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.translate(ep.x, ep.y);
        const dirH = ep.vx >= 0 ? 1 : -1;
        ctx.scale(dirH, 1);
        ctx.strokeStyle = '#090b10'; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-12, 0); ctx.lineTo(10, 0);
        ctx.arc(10, -10, 12, Math.PI * 0.5, -Math.PI * 0.65, true);
        ctx.stroke();
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3.8;
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(4, -20, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        return;
      }
      if (ep.isConcreteRock) {
        ctx.translate(ep.x, ep.y);
        ctx.rotate(ep.rot || 0);
        ctx.fillStyle = '#64748b';
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-18, -8); ctx.lineTo(-6, -20); ctx.lineTo(14, -15);
        ctx.lineTo(20, 4); ctx.lineTo(8, 18); ctx.lineTo(-14, 14);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(-10, -6); ctx.lineTo(-2, -14); ctx.lineTo(10, -8); ctx.lineTo(2, 2);
        ctx.closePath(); ctx.fill();
        ctx.restore();
        return;
      }
      if (ep.isEnergySlash) {
        ctx.translate(ep.x, ep.y);
        const dirE = ep.vx >= 0 ? 1 : -1;
        ctx.scale(dirE, 1);
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(244, 63, 94, 0.88)';
        ctx.beginPath();
        ctx.arc(-8, 0, 52, -1.05, 1.05);
        ctx.arc(-22, 0, 42, 1.05, -1.05, true);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ffe4e6'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(-6, 0, 50, -0.95, 0.95); ctx.stroke();
        ctx.restore();
        return;
      }
      if (ep.isReactorWave) {
        ctx.translate(ep.x, ep.y);
        const dirR = ep.vx >= 0 ? 1 : -1;
        ctx.scale(dirR, 1);
        const gSprR = this._getGlowSprite ? this._getGlowSprite('245, 158, 11') : null;
        if (gSprR) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.drawImage(gSprR, -75, -85, 150, 140);
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-36, 36); ctx.quadraticCurveTo(18, 22, 32, -48);
        ctx.quadraticCurveTo(4, -8, -14, 36);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(-18, 32); ctx.quadraticCurveTo(10, 14, 24, -34);
        ctx.quadraticCurveTo(4, 2, -6, 32);
        ctx.closePath(); ctx.fill();
        ctx.restore();
        return;
      }
      if (ep.isFlashbang) {
        ctx.translate(ep.x, ep.y);
        ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#090b10'; ctx.lineWidth = 2.4;
        ctx.fillRect(-6, -10, 12, 20); ctx.strokeRect(-6, -10, 12, 20);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-6, -3, 12, 6);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(0, -12, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        return;
      }
      if (ep.isIncendiaryMortar) {
        const r = ep.radius * 2.0;
        const gSpr = this._getGlowSprite ? this._getGlowSprite('251, 146, 60') : null;
        if (gSpr) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.drawImage(gSpr, ep.x - r, ep.y - r, r * 2, r * 2);
        }
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, ep.radius * 0.72, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.restore();
        return;
      }
      // Rich Animated Organic Comic Acid Comet Glob (NO boring flat green ball!)
      const ang = Math.atan2(ep.vy || 0, ep.vx || 1);
      const rad = Math.max(10, (ep.radius || 11) * 1.15);
      const t = (global.GameEngine && global.GameEngine.time) ? global.GameEngine.time : (performance.now() * 0.001);
      const wob = Math.sin(t * 24 + ep.x * 0.08) * 0.14;

      const gSpr = this._getGlowSprite ? this._getGlowSprite('132, 255, 46') : null;
      if (gSpr) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.65;
        ctx.drawImage(gSpr, ep.x - rad * 2.5, ep.y - rad * 2.5, rad * 5.0, rad * 5.0);
        ctx.restore();
      }

      ctx.translate(ep.x, ep.y);
      ctx.rotate(ang);
      ctx.scale(1.22 + wob, 0.86 - wob * 0.5);

      // Trailing dripping acid droplets behind the flying glob
      ctx.fillStyle = '#84cc16';
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 2.0;
      for (let d = 1; d <= 3; d++) {
        const dx = -rad * (1.25 + d * 0.72);
        const dy = Math.sin(t * 22 + d * 2.1) * (rad * 0.42);
        const dr = rad * (0.44 - d * 0.09);
        ctx.beginPath();
        ctx.arc(dx, dy, Math.max(2.2, dr), 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }

      // Elongated undulating organic acid teardrop body with bold comic ink outline!
      ctx.beginPath();
      ctx.moveTo(rad * 1.15, 0);
      ctx.bezierCurveTo(rad * 0.95, -rad * 0.95, -rad * 0.55, -rad * 1.05, -rad * 1.45, -rad * 0.18);
      ctx.quadraticCurveTo(-rad * 1.85, 0, -rad * 1.45, rad * 0.22);
      ctx.bezierCurveTo(-rad * 0.55, rad * 1.05, rad * 0.95, rad * 0.95, rad * 1.15, 0);
      ctx.closePath();
      ctx.fillStyle = '#4ade80';
      ctx.fill();
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // Blazing toxic lime-white specular core + organic surface bubble
      ctx.fillStyle = '#d9f99d';
      ctx.beginPath();
      ctx.ellipse(rad * 0.22, -rad * 0.14, rad * 0.58, rad * 0.36, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(rad * 0.45, -rad * 0.26, rad * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    _drawGrenade(ctx, g) {
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.rot);
      if (g.fromLauncher) {
        // Chunky 40mm M79 golden-tipped grenade shell!
        ctx.fillStyle = '#334155'; ctx.strokeStyle = '#090b10'; ctx.lineWidth = 2.4;
        ctx.fillRect(-10, -6, 13, 12); ctx.strokeRect(-10, -6, 13, 12);
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(3, 0, 6.2, -Math.PI * 0.5, Math.PI * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = '#4d7c0f';
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-3.5, -12.5, 7, 4.5);
        // Live burning fuse spark
        ctx.fillStyle = '#fb923c';
        ctx.beginPath(); ctx.arc(5, -12, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    },

    _drawToxicCloud(ctx, tc, time) {
      const fade = Math.min(1, tc.life / 0.8);
      ctx.save();
      ctx.globalAlpha = fade * 0.62;
      for (let i = 0; i < 6; i++) {
        const ang = i * 1.05 + time * 0.9;
        const ox = Math.cos(ang) * (tc.r * 0.44);
        const oy = Math.sin(ang * 1.3) * 24 - 10;
        const rad = tc.r * (0.42 + (i % 2) * 0.14) + Math.sin(time * 4 + i) * 6;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(101, 163, 13, 0.52)' : 'rgba(163, 230, 53, 0.36)';
        ctx.beginPath(); ctx.arc(tc.x + ox, tc.y + oy, rad, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(190, 242, 100, 0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.ellipse(tc.x, tc.y + 72, tc.r, 18, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    },

    _drawBioCocoon(ctx, cc, time) {
      const pulse = 1 + Math.sin(time * 12) * 0.08;
      ctx.save();
      ctx.translate(cc.x, cc.y);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath(); ctx.ellipse(0, 4, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.scale(pulse, 1 / Math.sqrt(pulse));
      ctx.fillStyle = cc.hitFlash > 0 ? '#ffffff' : '#365314';
      ctx.strokeStyle = '#090b10'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(0, -34, 28, 36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#84cc16';
      ctx.beginPath(); ctx.ellipse(-5, -40, 14, 20, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(-7, -48, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Countdown Hatch Bar + HP Bar!
      ctx.save();
      const bw = 54;
      const fracH = Math.max(0, cc.hp / cc.maxHp);
      const fracT = Math.max(0, 1 - cc.timer / cc.maxTimer);
      ctx.fillStyle = 'rgba(0,0,0,0.82)';
      ctx.fillRect(cc.x - bw * 0.5, cc.y - 84, bw, 7);
      ctx.fillStyle = '#84cc16';
      ctx.fillRect(cc.x - bw * 0.5 + 1, cc.y - 83, (bw - 2) * fracH, 5);
      ctx.fillStyle = 'rgba(0,0,0,0.82)';
      ctx.fillRect(cc.x - bw * 0.5, cc.y - 92, bw, 5);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cc.x - bw * 0.5 + 1, cc.y - 91, (bw - 2) * fracT, 3);
      ctx.restore();
    },

    _drawSkyStrike(ctx, st, gy, time) {
      const prog = Math.max(0, Math.min(1, 1 - st.timer / Math.max(0.01, st.maxTimer)));
      const col = st.kind === 'lightning' ? '#38bdf8' : (st.kind === 'acid_rain' ? '#a3e635' : '#ef4444');
      const fillCol = st.kind === 'lightning' ? 'rgba(56, 189, 248, 0.24)' : (st.kind === 'acid_rain' ? 'rgba(132, 204, 22, 0.28)' : 'rgba(239, 68, 68, 0.28)');
      ctx.save();
      // Ground target ellipse + expanding inner fill countdown!
      ctx.fillStyle = fillCol;
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.ellipse(st.x, gy + 2, st.radius, 20, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.ellipse(st.x, gy + 2, st.radius * prog, 20 * prog, 0, 0, Math.PI * 2);
      ctx.fill();
      // Vertical warning guide beam from sky!
      ctx.globalAlpha = 0.28 + prog * 0.45;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5 + prog * 4;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(st.x, 0); ctx.lineTo(st.x, gy);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    },

    _drawBossBeam(ctx, bm, time) {
      ctx.save();
      const endX = bm.x + bm.dir * bm.length;
      if (bm.charge > 0) {
        // Charging Purple-Magenta Telegraph Core + Thin Laser Guide!
        const ch = 1 - Math.min(1, bm.charge / 0.85);
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(232, 121, 249, 0.72)';
        ctx.beginPath(); ctx.arc(bm.x, bm.y, 16 + ch * 32, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(bm.x, bm.y, 8 + ch * 14, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(232, 121, 249, ' + (0.45 + ch * 0.5).toFixed(2) + ')';
        ctx.lineWidth = 3 + ch * 5;
        ctx.setLineDash([14, 8]);
        ctx.beginPath(); ctx.moveTo(bm.x, bm.y); ctx.lineTo(endX, bm.y); ctx.stroke();
        ctx.setLineDash([]);
      } else {
        // FULL APOCALYPTIC Z-0 REACTOR CORE BEAM!
        const pulse = 1 + Math.sin(time * 42) * 0.14;
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(192, 132, 252, 0.78)';
        ctx.fillRect(Math.min(bm.x, endX), bm.y - 34 * pulse, bm.length, 68 * pulse);
        ctx.fillStyle = 'rgba(244, 63, 94, 0.62)';
        ctx.fillRect(Math.min(bm.x, endX), bm.y - 22 * pulse, bm.length, 44 * pulse);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.min(bm.x, endX), bm.y - 10 * pulse, bm.length, 20 * pulse);
        ctx.beginPath(); ctx.arc(bm.x, bm.y, 44 * pulse, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  });
})(window);
