(function (global) {
  'use strict';

  // Renderer Module 4/5: Decals, Shells, Gore Bursts, Projectiles, Beams, Slashes, Particles & Combat Texts
  const GameRenderer = global.GameRenderer = global.GameRenderer || {};
  const signals = global.CombatSignals;
  const reducedEffects = () => global.VfxSystem?.reduced ?? global.SaveManager?.state?.reducedEffects;
  Object.assign(GameRenderer, {
    _isArtVfx(eng) {
      const e = eng || global.GameEngine;
      if (!e) return false;
      if (e.biomeKey === 'art_test') return true;
      return !!(global.ArtRemaster && global.ArtRemaster.isActive(e));
    },

    // In reduced mode a few tapered ink strokes carry the direction of the
    // hit. Their dark edge reads against daylight without additive light.
    _getInkImpacts(acid) {
      const cache = acid ? '_acidInkImpacts' : '_inkImpacts';
      if (this[cache]) return this[cache];
      const list = [];
      for (let i=0; i<2; i++) {
        const c = document.createElement('canvas');
        c.width = 128; c.height = 72;
        const g = c.getContext('2d');
        g.strokeStyle = acid ? '#1d3016' : '#35151b';
        g.lineWidth = 4;
        g.lineJoin = 'round';
        g.fillStyle = acid ? '#95c343' : '#c53a30';
        g.beginPath();
        g.moveTo(8,40);
        g.quadraticCurveTo(3,30,19,29);
        g.quadraticCurveTo(40,27,99,21+i*14);
        g.quadraticCurveTo(49,33+i*7,29,39);
        g.quadraticCurveTo(13,46,8,40);
        g.stroke(); g.fill();
        g.beginPath();
        g.ellipse(69,49,10,5,.42,0,Math.PI*2);
        g.stroke(); g.fill();
        g.beginPath();
        g.ellipse(114,17+i*17,8,4,-.23,0,Math.PI*2);
        g.stroke(); g.fill();
        g.fillStyle = acid ? '#dbf585' : '#ffb578';
        g.beginPath();
        g.moveTo(24,22);
        g.quadraticCurveTo(39,10,78-i*24,5);
        g.lineTo(39,22);
        g.lineTo(24,22);
        g.stroke(); g.fill();
        list.push(c);
      }
      return this[cache] = list;
    },

    _getArtBloodSplashSprites(acid, reduced = reducedEffects()) {
      if (reduced) return this._getInkImpacts(acid);
      const cache = acid ? '_acidSplashes' : '_artBloodSplashes';
      if (this[cache]) return this[cache];
      // 4 pre-baked organic hand-inked crimson blood splatter clouds (1 drawImage per bullet instead of 88 Canvas2D calls + RadialGradient GC!)
      const list = [];
      for (let v = 0; v < 4; v++) {
        const c = document.createElement('canvas');
        c.width = 192; c.height = 192;
        const g = c.getContext('2d');
        const cx = 96, cy = 96;
        const mg = g.createRadialGradient(cx + 8, cy - 4, 4, cx + 8, cy - 4, 52);
        mg.addColorStop(0, acid ? 'rgba(114,157,12,.76)' : 'rgba(155,8,18,.72)');
        mg.addColorStop(0.52, acid ? 'rgba(61,96,10,.37)' : 'rgba(92,5,12,.34)');
        mg.addColorStop(1, 'rgba(42, 2, 6, 0)');
        g.fillStyle = mg;
        g.beginPath(); g.arc(cx + 8, cy - 4, 52, 0, Math.PI * 2); g.fill();
        for (let k = 0; k < 20; k++) {
          const r1 = Math.sin((v * 37 + k * 19.3) * 127.1) * 43758.5453;
          const rnd = r1 - Math.floor(r1);
          const r2 = Math.sin((v * 53 + k * 41.7) * 269.5) * 43758.5453;
          const rnd2 = r2 - Math.floor(r2);
          const ang = (k/19-.5)*2.22+(rnd-.5)*.51-.25;
          const len = 20+rnd*53;
          const mx = cx + Math.cos(ang) * len * 0.52;
          const my = cy + Math.sin(ang) * len * 0.52 - 4 + (rnd2 - 0.3) * 10;
          const ex = cx + Math.cos(ang) * len;
          const ey = cy + Math.sin(ang) * len - 3 + rnd2 * 8;
          g.strokeStyle = acid ? (k%3 ? '#84cc16' : '#3f6212') : k % 3 === 0 ? '#420309' : (k % 3 === 1 ? '#990b16' : '#c81222');
          g.lineWidth = 1.2 + rnd2 * 2.2;
          g.lineCap = 'round';
          g.beginPath(); g.moveTo(cx, cy - 3); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
          for (let b = 0; b < 3; b++) {
            const bAng = ang + (b - 1) * 0.16 + (rnd2 - 0.5) * 0.22;
            const bDist = len * (0.50 + b * 0.34) + 4 + rnd * 18;
            const bRad = 1.0 + ((k + b) % 3) * 1.0 + rnd2 * 1.1;
            g.fillStyle = acid ? (k%2 ? '#a3e635' : '#4d7c0f') : (k + b) % 3 === 0 ? '#4c030a' : ((k + b) % 2 === 0 ? '#8c0814' : '#d61424');
            g.beginPath();
            g.ellipse(cx + Math.cos(bAng) * bDist, cy + Math.sin(bAng) * bDist - 3 + b * 3, bRad * 1.45, bRad * 0.85, bAng, 0, Math.PI * 2);
            g.fill();
          }
        }
        list.push(c);
      }
      this[cache] = list;
      return list;
    },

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
      const isArt = this._isArtVfx(eng);
      const reduced = reducedEffects();
      for (let i = 0; i < eng.decals.length; i++) {
        const d = eng.decals[i];
        if (d.kind === 'wallSplat' || (reduced && (d.kind === 'splat' || d.kind === 'miniDrop'))) continue;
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
        ctx.globalAlpha = Math.min(1,Math.max(0,s.life/.45)) * (s.y >= s.groundY - 1 ? .58 : .91);
        ctx.scale(s.isMag ? .78 : .58, s.isMag ? .78 : .61);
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
          ctx.fillStyle = s.color === '#dc2626' ? '#984637' : '#ba8144';
          ctx.fillRect(-5.5, -2.4, 11, 4.8);
          ctx.fillStyle = '#ffdb88'; ctx.fillRect(-4.3,-1.7,7.7,1);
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
      const reduced = reducedEffects();
      let isArtP;
      for (let i = 0; i < eng.particles.length; i++) {
        const p = eng.particles[i];
        if (reduced && p.isBlood) continue;
        if (p.x + p.size * 2 < camL || p.x - p.size * 2 > camR) continue;
        const alpha = Math.max(0, p.life / p.maxLife);
        const wantAdd = !!(p.additive && !isMob);
        if (wantAdd !== usedAdditive) {
          ctx.globalCompositeOperation = wantAdd ? 'lighter' : 'source-over';
          usedAdditive = wantAdd;
        }
        ctx.globalAlpha = alpha;
        if (p.machRing || p.ring) {
          signals.flash(ctx,p.x,p.y,p.size,p.machRing ? '#ddeaff' : p.color,alpha);
        } else if (p.cloud) {
          const r = Math.max(3.5, p.size * (1.02 - alpha * 0.35));
          ctx.globalAlpha = alpha * .135;
          ctx.fillStyle = p.color || '#3e394d';
          this._smokeLobe(ctx,p.x,p.y,r*.78,i);
          ctx.fill();
        } else if (p.isBlood) {
          isArtP ??= this._isArtVfx(eng);
          const r = Math.max(isArtP ? 1.1 : 1.8, p.size * (isArtP ? (0.16 + alpha * 0.22) : (0.45 + alpha * 0.55)));
          if (isMob) {
            ctx.fillStyle = p.color || '#dc1424';
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const ang = Math.atan2(p.vy || 0, p.vx || 0);
            const spd = Math.hypot(p.vx || 0, p.vy || 0);
            const stretch = Math.min(isArtP ? 1.95 : 2.4, 1.0 + spd / (isArtP ? 360 : 280));
            const ry = r * (isArtP ? 0.56 : 0.68);
            ctx.fillStyle = '#240206';
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, r * stretch + (isArtP ? 0.45 : 0.9), ry + (isArtP ? 0.45 : 0.9), ang, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = isArtP ? (p.color || '#8c0814') : (p.color || '#dc1424');
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, r * stretch, ry, ang, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (p.shard) {
          // Keep the shard's width perpendicular to its flight. Diagonal
          // ricochets used to collapse to a line on one side of the player.
          const k = p.size*.62*alpha / Math.max(1,Math.sqrt(p.vx*p.vx+p.vy*p.vy));
          const nx = -p.vy*k, ny = p.vx*k;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(p.x-nx,p.y-ny);
          ctx.lineTo(p.x-p.vx*.039,p.y-p.vy*.039);
          ctx.lineTo(p.x+nx,p.y+ny);
          ctx.lineTo(p.x+p.vx*.008,p.y+p.vy*.008);
          ctx.fill();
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

    _warmAttackLabels() {
      const language = global.I18n?.getLang() === 'en' ? 'en' : 'ru';
      for (const { [language]: text, color, big } of Object.values(global.VfxSystem.attackLabels)) {
        const stamp = this._getTextStamp(text, color, big, true);
        // Finish lazy glyph rasterisation on these small software surfaces.
        stamp.getContext('2d').getImageData(0, 0, 1, 1);
      }
    },
    _getTextStamp(text, color, big, keep = false) {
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
      // Small immutable labels should not open a GPU surface for every
      // new damage value, especially during automatic fire.
      const g = c.getContext('2d', { willReadFrequently: true });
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
      // Varying damage numbers must not evict the finite set of attack labels.
      if (!keep) this._textStampKeys.push(key);
      return c;
    },

    _drawFloatingTextsPass(ctx, eng, camL, camR) {
      // 9. Cached Bitmap Stamp Floating Texts (1 drawImage instead of heavy per-frame strokeText + fillText!)
      if (!eng.texts.length) return;
      const isArtTxt = this._isArtVfx(eng);
      for (let i = 0; i < eng.texts.length; i++) {
        const ft = eng.texts[i];
        const layout = eng.touchLayout;
        if (ft.x < camL || ft.x > camR ||
            (ft.x < eng.cameraX - 24 || ft.x > eng.cameraX + eng.viewWidth + 24)) continue;
        const a = Math.max(0, Math.min(1, ft.life / (ft.maxLife * 0.7)));
        // In Art_Test_Location, style numeric hit popups like the bold golden-amber comic '99' in the reference!
        const isNumHit = ft.kind !== 'hurt' && isArtTxt && /^-\d+$/.test(String(ft.text || ''));
        const dispTxt = isNumHit ? String(ft.text).slice(1) : ft.text;
        const dispCol = isNumHit ? '#fbbf24' : ft.color;
        const stamp = this._getTextStamp(dispTxt, dispCol, !!(ft.big || isNumHit));
        const pop = ft.big ? .92 + Math.max(0,ft.life/ft.maxLife-.74)*.85 : .93;
        const scale = layout ? Math.min(pop, .6 * eng.viewWidth / stamp.width) : pop;
        const dw = stamp.width * scale;
        const dh = stamp.height * scale;
        ctx.globalAlpha = a;
        const minX = eng.cameraX + (layout?.left || 0);
        const maxX = eng.cameraX + eng.viewWidth - (layout?.right || 0);
        const textX = Math.max(minX + 6, Math.min(maxX-dw-6,ft.x-dw*.5));
        const textY = Math.max(layout ? layout.textTop : eng.viewHeight*.14,ft.y - dh * .78);
        ctx.drawImage(stamp, textX, textY, dw, dh);
      }
      ctx.globalAlpha = 1;
    },

    _drawCorpseGoreStump() {
      // Clean WebGL corpse silhouettes speak for themselves — no red dot stickers drawn over piled corpses!
    },

    _drawMuzzleDecal(ctx, md) {
      const a = Math.max(0, md.life / md.maxLife);
      const grow = 0.72 + (1 - a) * 0.48;
      const sc = (md.scale || 1) * grow * .78;
      const isArt = this._isArtVfx();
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
          ctx.globalAlpha = Math.min(.61, a * .78);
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

    _drawTracers(ctx, list) {
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      for (const mark of list) {
        const a=mark.life/mark.maxLife;
        const t=1-a*a*.84;
        const dx=mark.x2-mark.x1,dy=mark.y2-mark.y1;
        const x=mark.x1+dx*t, y=mark.y1+dy*t;
        const length=Math.min(83,Math.hypot(dx,dy)*t*.72);
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(Math.atan2(dy,dx));
        ctx.globalAlpha=Math.min(.91,a*1.35);
        ctx.fillStyle=mark.color;
        ctx.beginPath();
        ctx.moveTo(-length,0);
        ctx.lineTo(-length*.18,-mark.width*.58);
        ctx.lineTo(2,0);
        ctx.lineTo(-length*.18,mark.width*.58);
        ctx.fill();
        ctx.fillStyle='#ffeaad';
        ctx.fillRect(-length*.16,-.64,length*.16,1.28);
        ctx.restore();
      }
      ctx.restore();
    },

    // Weight nearby contacts by their remaining life, so the footprint
    // opens up smoothly as a volley disperses.
    _impactOverlap(hit) {
      const marks = global.VfxSystem?.impactDecals;
      if (!marks || marks.length < 2) return 0;
      let overlap = 0;
      for (let i=0; i<marks.length; i++) {
        const other = marks[i];
        if (other === hit) continue;
        const dx = (other.x-hit.x)/102;
        if (Math.abs(dx) >= 1) continue;
        const dy = (other.y-hit.y)/72;
        const proximity = 1-dx*dx-dy*dy;
        if (proximity > 0) overlap += proximity * other.life/other.maxLife;
        if (overlap >= 1) return 1;
      }
      return overlap;
    },

    _drawImpactDecal(ctx, imp) {
      const a = Math.min(1,Math.max(0,imp.life/imp.maxLife));
      const t = 1-a;
      const reduced = reducedEffects();
      ctx.save();
      ctx.translate(imp.x,imp.y);
      const overlap = this._impactOverlap(imp);
      if (imp.isArmor) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a;
        const glow = this._getGlowSprite?.(imp.isPot ? '255, 164, 65' : '142, 209, 250');
        const size = (imp.finisher ? 53 : 33)*a*(1-.36*overlap)*(reduced ? .72 : 1);
        if (glow) ctx.drawImage(glow,-size,-size,2*size,2*size);
        ctx.fillStyle = imp.isPot ? '#ffe19f' : '#c5eaff';
        ctx.beginPath();
        for (const sp of imp.spikes) {
          const tip = sp.len*(1-.82*a*a);
          const base = Math.max(0,tip-sp.len*a*.69);
          const r = sp.rad*a;
          ctx.moveTo(sp.ux*base,sp.uy*base);
          ctx.lineTo(sp.ux*tip*.83+sp.uy*r,sp.uy*tip*.83-sp.ux*r);
          ctx.lineTo(sp.ux*tip,sp.uy*tip);
          ctx.lineTo(sp.ux*tip*.83-sp.uy*r,sp.uy*tip*.83+sp.ux*r);
          ctx.closePath();
        }
        ctx.fill();
      } else {
        const acid = imp.color?.includes('84cc16');
        const big = imp.finisher || imp.isCrit;
        // A kill pushes through the target. Glancing hits stay compact.
        const reach = 1-a*a;
        const span = (imp.finisher ? 122 : big ? 102 : 80)*(1-.24*overlap);
        const width = span*(reduced ? .34+.31*reach : .73+.91*reach);
        const height = width*((reduced ? .48+.14*reach : .55+.33*reach)-.13*overlap);
        const offset = (imp.finisher ? 30 : big ? 21 : 13)*reach*(1-.36*overlap);
        const sprays = this._getArtBloodSplashSprites(acid, reduced);
        const sprite = sprays[Math.abs(Math.floor(imp.x*13+imp.y*7))%sprays.length];
        ctx.scale(imp.dir,1);
        ctx.globalAlpha = Math.min(1,a*1.35)*(1-overlap*(imp.finisher ? .13 : .34));
        // The compact strokes start at the left edge, the spray in the centre.
        const x = reduced ? offset*.6-width*.05 : offset-width*.5;
        ctx.drawImage(sprite,x,-height*.5-13*t+17*t*t,width,height);
      }
      // A tiny tapered contact glint lasts only through the actual strike.
      if (a>.54) {
        if (imp.isArmor) ctx.scale(imp.dir,1);
        ctx.globalAlpha = (a-.54)*2*(1-overlap*.25);
        ctx.fillStyle = imp.isArmor ? '#fffbe3' : '#ffdbc0';
        const k = (imp.finisher || imp.isCrit ? 1.42 : 1)*a;
        ctx.scale(k,k);
        ctx.beginPath();
        ctx.moveTo(-14,-.7); ctx.lineTo(-2,-2); ctx.lineTo(1,-6);
        ctx.lineTo(2,-1); ctx.lineTo(9,.3); ctx.lineTo(1,1.8);
        ctx.lineTo(-1.5,5); ctx.lineTo(-2.2,1.2); ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    },

    _drawBloodBurst(ctx, bb) {
      if (reducedEffects()) return;
      const a = Math.max(0,bb.life/bb.maxLife);
      const sprays = this._getArtBloodSplashSprites(bb.color?.includes('84cc16'));
      const sprite = sprays[Math.abs(Math.floor(bb.x+bb.y))%sprays.length];
      const size = Math.max(38,bb.radius*(2.1+(1-a)*1.57));
      ctx.save();
      const overlap = this._impactOverlap(bb);
      ctx.translate(bb.x+bb.dir*(1-a*a)*15,bb.y-5);
      ctx.scale(bb.dir*(1-.2*overlap),.83-.22*overlap);
      ctx.globalAlpha = Math.min(.86,a*1.24)*(1-.4*overlap);
      ctx.drawImage(sprite,-size*.5,-size*.5,size,size);
      ctx.restore();
    },

    _drawComicGib(ctx, gb) {
      if (gb.kind === 'meat' && reducedEffects()) return;
      ctx.save();
      ctx.translate(gb.x, gb.y);
      ctx.rotate(gb.rot);
      ctx.globalAlpha = Math.min(1, gb.life);
      ctx.strokeStyle = '#090b10';
      ctx.lineWidth = 2.8;
      const sz = gb.size || 13;

      if (gb.kind === 'pot' || gb.kind === 'shield') {
        ctx.imageSmoothingEnabled=true;
        ctx.imageSmoothingQuality='high';
      }
      if (gb.kind === 'pot') {
        // The construction worker wears a hard hat in the remaster.
        // Re-use the exact upper region of the live head texture for flight.
        const hardhat = global.ZDPuppet?._isArtRemasterOn() &&
          global.ZDPuppet._templates.ref_bucket?.parts.head.frontMat.map?.image;
        if (hardhat?.width) {
          ctx.scale(.18,.18);
          ctx.translate(-172,-116);
          ctx.beginPath();
          ctx.moveTo(0,0);ctx.lineTo(345,0);ctx.lineTo(345,240);
          ctx.lineTo(306,233);
          ctx.bezierCurveTo(233,184,147,152,34,136);
          ctx.lineTo(0,121);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(hardhat,0,0,345,387);
        } else if (this.images.prop_pot?.width) {
          const image=this.images.prop_pot;
          const pw=38*image.width/image.height;
          ctx.drawImage(image,-pw*.5,-19,pw,38);
        } else {
          ctx.fillStyle='#56545b';
          ctx.beginPath();
          ctx.ellipse(0,0,19,14,0,Math.PI,0);
          ctx.lineTo(22,4);ctx.lineTo(-22,4);
          ctx.closePath();
          ctx.fill();ctx.stroke();
        }
        ctx.restore();
        return;
      }

      if (gb.kind === 'shield') {
        const puppet=global.ZDPuppet;
        const key=puppet?._resolveZombieKey('riot');
        const image=puppet?._templates[key]?.parts.shield?.frontMat.map?.image;
        if (image?.width) {
          ctx.drawImage(image,-22,-38,44,76);
        } else {
          ctx.fillStyle='#1e293b';
          this._roundRectPath(ctx,-17,-28,34,56,6);
          ctx.fill();ctx.stroke();
          ctx.fillStyle='#7d92ac';
          ctx.fillRect(-10,-19,20,9);
          ctx.fillStyle='#c39834';
          ctx.fillRect(-15,4,30,4);
        }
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
        // Taper loose fragments along their spin. Flatten when they land.
        const acid = gb.color==='#84cc16';
        if (gb.bounced) ctx.scale(1.05,.48);
        ctx.fillStyle=acid ? '#42691a' : '#660919';
        ctx.beginPath();
        ctx.moveTo(-sz,sz*.2);ctx.lineTo(-sz*.49,-sz*.36);
        ctx.lineTo(sz*.13,-sz*.32);ctx.lineTo(sz*.64,-sz*.61);
        ctx.quadraticCurveTo(sz*1.14,sz*.34,sz*.3,sz*.45);
        ctx.lineTo(-sz*.22,sz*.29);ctx.closePath();
        ctx.lineWidth=1.1;
        ctx.fill();ctx.stroke();
        ctx.fillStyle=acid ? '#aaca3e' : '#c11928';
        ctx.beginPath();
        ctx.moveTo(-sz*.63,0);ctx.lineTo(sz*.54,-sz*.4);
        ctx.lineTo(sz*.34,sz*.06);ctx.fill();
      }
      ctx.restore();
    },

    _drawHitStar(ctx, hs) {
      // Body-to-body contact: leave the middle open to show the second
      // zombie taking the weight. The marks scatter and thin over 100 ms.
      const a = Math.max(0, Math.min(1, hs.life / hs.maxLife));
      const spread = hs.size * (.32 + .95 * (1-a*a));
      const inner = spread * (1 - .81*a);
      const radius = hs.size * .092 * a;
      ctx.save();
      ctx.translate(hs.x, hs.y);
      ctx.rotate((hs.rot - Math.PI)*.085);
      ctx.globalAlpha = Math.min(1,a*1.35);
      ctx.fillStyle = hs.color || '#ffd98a';
      ctx.strokeStyle = '#573021';
      ctx.lineWidth = 1.4*a;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let side=-1; side<=1; side+=2) {
        const slope = .56 + side*.18;
        ctx.moveTo(side*inner, -inner*slope-radius);
        ctx.lineTo(side*spread, -spread*slope);
        ctx.lineTo(side*inner, -inner*slope+radius);
        ctx.closePath();
        const reach = .65 + side*.22;
        ctx.moveTo(side*inner*reach, inner*.72-radius);
        ctx.lineTo(side*spread*reach, spread*.72);
        ctx.lineTo(side*(inner*reach-radius), inner*.72+radius);
        ctx.closePath();
      }
      ctx.stroke(); ctx.fill();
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

    // A repeatable scalloped contour instead of stacks of solid circles.
    _smokeLobe(ctx,x,y,r,seed) {
      ctx.beginPath();
      for (let k=0;k<19;k++) {
        const a = k*Math.PI*2/19;
        const q = r*(.91+.119*Math.sin(5*a+seed)+.085*Math.cos(a*3+seed*3));
        ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q*1.08);
      }
      ctx.closePath();
    },

    _drawAcidPool(ctx, pool, time) {
      if (pool.spit) return global.SpitFX.pool(ctx,pool);
      const a = Math.min(0.96, pool.life / 1.1);
      // Keep the readable outer contour close to the damage radius.
      const rx = pool.r * 1.06, ry = Math.max(12, rx*.245);
      ctx.save();
      ctx.translate(pool.x,pool.y);
      ctx.globalAlpha = a;
      const shape = (size,fill,stroke,width) => {
        ctx.beginPath();
        for (let k=0;k<36;k++) {
          const t = k*Math.PI/18;
          const q = size*(.956+.05*Math.sin(5*t+pool.x)+.05*Math.cos(3*t)+.028*Math.sin(7*t+time*2));
          ctx.lineTo(Math.cos(t)*rx*q,Math.sin(t)*ry*q);
        }
        ctx.closePath();ctx.fillStyle=fill;ctx.fill();
        if (stroke) {ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}
      };
      shape(1.05,'#254523','#101919',2.4);
      shape(.956,'#77a536','#c7de59',1.8);
      shape(.752,'#568228');
      for (let i=0;i<13;i++) {
        const phase = ((time*.756+i*.371+pool.x*.071)%1+1)%1;
        const x = Math.sin(i*81.57+pool.x)*rx*.72, y = Math.cos(i*44.292)*ry*.42;
        if (i%2 === 0) {
          ctx.fillStyle = '#b7df57';ctx.strokeStyle='#334a24';ctx.lineWidth=1;
          ctx.beginPath();ctx.ellipse(x,y-13*phase,3.8*(1-phase)+.25,4.2*(1-phase)+.25,0,0,Math.PI*2);ctx.fill();ctx.stroke();
          ctx.fillStyle='#e3ed97';ctx.fillRect(x-1,y-phase*13-1,1.3,1.1);
        } else {
          ctx.fillStyle='#d5e573';ctx.fillRect(x,y,2+Math.sin(i*7+time)*4,1.12);
        }
      }
      const mist=this._getGlowSprite?.('156, 207, 48');
      if (mist) for(let i=0;i<3;i++){
        const ph=(time*.76+i/3)%1;
        ctx.globalAlpha = .21*a*Math.sin(ph*Math.PI);
        ctx.drawImage(mist,Math.sin(i*5+time*.72)*rx*.4-17,-14-ph*35,34,41);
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

      if (bm.isRailgun) {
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
      const width = (sn.width || 2.4)*(.55+.35*a);
      signals.streak(ctx,sn.x1,sn.y1,sn.x2,sn.y2,width,sn.color || '#fef08a');
      signals.streak(ctx,sn.x1,sn.y1,sn.x2,sn.y2,width*.38,'#fff6da');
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

        signals.glow(ctx,-6+prog*16,0,38,halfH*3,isSteel ? '#cbd5e1' : signals.frost,.56);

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

    // Two small cached sprites share a mottled contour. A puff can cool
    // from flame to smoke in place without a hard colour or shape change.
    _pierPlumeSprites() {
      if (this._pierPlume) return this._pierPlume;
      const sheet = document.createElement('canvas');
      const size = 80;
      sheet.width = size*2; sheet.height = size;
      const ctx = sheet.getContext('2d');
      const pixels = ctx.createImageData(sheet.width,size), data = pixels.data;
      const noise = new Float32Array(size*size);
      let seed = 1207;
      for (let i=0;i<noise.length;i++) {
        seed = (Math.imul(seed,1664525)+1013904223)>>>0;
        noise[i] = seed/4294967296-.5;
      }
      for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
        const u=x/size*2-1, v=y/size*2-1;
        let grain = 0;
        for (let s=16;s>=2;s/=2) {
          const i = Math.floor(y/s)*size+Math.floor(x/s);
          const a=(x%s)/s, b=(y%s)/s;
          grain += ((noise[i]*(1-a)+noise[i+1]*a)*(1-b) +
            (noise[i+size]*(1-a)+noise[i+size+1]*a)*b)*Math.sqrt(s)*.17;
        }
        const d = 1-u*u-v*v;
        const mass = Math.max(0,Math.min(1,d*(1+grain)-.28));
        const j=(sheet.width*y+x)*4, k=j+size*4;
        const heat = Math.max(0, mass+v*.27);
        data[j]=255; data[j+1]=60+215*heat; data[j+2]=12+172*heat*heat;
        data[j+3]=mass*550;
        data[k]=37+grain*35; data[k+1]=32+grain*26; data[k+2]=38+grain*24;
        data[k+3]=mass*330;
      }
      ctx.putImageData(pixels,0,0);
      return this._pierPlume = sheet;
    },

    _drawExplosion(ctx, ex) {
      const elapsed = ex.maxLife - ex.life;
      const t = Math.max(0, Math.min(1, elapsed / ex.maxLife));
      const inv = 1 - t;
      const r = (ex.radius || 150)*(ex.pierDrum ? .69 : 1);
      const isP = !!ex.isPlasma;
      const isArtEx = this._isArtVfx();
      // Dynamic real-time explosion flash illuminates all nearby characters & wet floor!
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
        const rays = ex.pierDrum ? 7 : 16;
        for (let em = 0; em < rays; em++) {
          const ang = (em / rays) * Math.PI * 2 + (ex.seed || 0) * 0.7;
          const d0 = r * (0.25 + t * 0.95) * (0.7 + (em % 3) * 0.22);
          const d1 = d0 + (16 + (em % 4) * 7) * ea;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * d0, Math.sin(ang) * d0 * 0.72 - t * 28);
          ctx.lineTo(Math.cos(ang) * d1, Math.sin(ang) * d1 * 0.72 - t * 34);
          ctx.stroke();
        }
        ctx.restore();
      }

      // A low pair of hot pressure trails, below the smoke plume.
      if (t < .55) {
        const a = 1-t/.55;
        ctx.save();
        ctx.globalAlpha = a*.73;
        signals.flash(ctx,0,14,r*2,isP ? '#e879f9' : '#fef08a',a);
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
      const plume = ex.pierDrum ? this._pierPlumeSprites() : null;
      for (let i = 0; i < puffs.length; i++) {
        const pf = puffs[i];
        const pt = Math.max(0, Math.min(1, (elapsed - pf.delay) / (ex.maxLife - pf.delay)));
        if (pt <= 0) continue;
        const grow = pt < 0.28 ? (0.35 + (pt / 0.28) * 0.85) : (1.20 + (pt - 0.28) * 0.38);
        const pr = pf.rad * grow;
        const px = pf.ox * (0.45 + pt * 0.95) + pf.vx * elapsed * 0.65;
        const py = pf.oy * (0.55 + pt * 0.85) + pf.vy * elapsed * 0.85;
        const alpha = pt < 0.12 ? (pt / 0.12) : Math.max(0, 1 - Math.pow((pt - 0.12) / 0.88, 1.55));

        if (plume) {
          const size=plume.height, fire=Math.max(0,1-pt/.57);
          ctx.save();
          ctx.translate(px,py);
          ctx.rotate(Math.sin(i*7.8)*.8+pt*(i%2 ? .6 : -.6));
          ctx.globalAlpha=alpha*(1-fire)*.88;
          ctx.drawImage(plume,size,0,size,size,-pr*1.35,-pr*1.8,pr*2.7,pr*3);
          if (fire>0) {
            const w=pr*(.81+fire*.67);
            ctx.globalAlpha=Math.min(1,fire*1.9);
            ctx.drawImage(plume,0,0,size,size,-w,-w*1.2,w*2,w*2.4);
          }
          ctx.restore();
          continue;
        }

        ctx.save();
        ctx.globalAlpha = alpha * (pt < .32 ? .89 : .58);
        // Bold dark comic smoke/blast silhouette rim
        ctx.fillStyle = pt > 0.56 ? '#1f232e' : (isP ? '#581c87' : '#7c1d12');
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = Math.max(1.5, 3.2 * (1 - pt * 0.5));
        ctx.beginPath();
        this._smokeLobe(ctx,px,py,pr,i);
        ctx.fill();
        ctx.stroke();

        // Blazing mid-fire lobe (transitions orange -> dark soot as explosion cools)
        if (pt < 0.74) {
          ctx.fillStyle = pt < 0.36 ? (isP ? '#d946ef' : '#f97316') : (isP ? '#7e22ce' : '#c2410c');
          ctx.beginPath();
          this._smokeLobe(ctx,px-pr*.08,py-pr*.08,pr*(.76-pt*.22),i);
          ctx.fill();
        }
        // Incandescent white-yellow heart during initial detonation!
        if (pt < 0.44) {
          const coreA = 1 - pt / 0.44;
          ctx.globalAlpha = alpha * coreA;
          ctx.fillStyle = pt < 0.18 ? '#ffffff' : (isP ? '#fae8ff' : '#fef08a');
          ctx.beginPath();
          this._smokeLobe(ctx,px-pr*.06,py-pr*.06,pr*.52*coreA+4,i);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Jagged Blinding Core Detonation Star-Flash (First 0.16s!)
      if (ex.pierDrum && t<.46) {
        ctx.save();
        ctx.globalCompositeOperation='lighter';
        signals.glow(ctx,0,-12,r*1.56,r*1.45,'#ff7628',1-t/.46);
        signals.glow(ctx,0,-3,r*.97,r*.78,'#fff6b8',1-t/.32);
        ctx.restore();
      } else if (!ex.pierDrum && t < 0.28) {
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
      if (ep.isSpit) return global.SpitFX.flight(ctx,ep);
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
          signals.cable(ctx,ox,oy,ep.x,ep.y);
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
        ctx.translate(ep.x,ep.y);
        ctx.rotate(Math.atan2(ep.vy,ep.vx));
        const trail = Math.min(42,ep.flightAge*510);
        signals.glow(ctx,-5,0,55,24,signals.heat,.82);
        signals.streak(ctx,-trail,0,-6,0,3.8,signals.amber);
        signals.streak(ctx,-trail*.77,0,-6,0,1.65,'#fff1c4');
        ctx.fillStyle = '#211e26';
        ctx.beginPath();ctx.moveTo(-10,-5);ctx.lineTo(3,-5);
        ctx.quadraticCurveTo(16,0,3,5);ctx.lineTo(-10,5);ctx.fill();
        ctx.fillStyle = '#a24017';ctx.fillRect(-8,-3.6,11,7);
        ctx.fillStyle = '#ffc45e';ctx.fillRect(-4,-3.6,3,7);
        ctx.fillStyle = '#ffe4a3';ctx.fillRect(-7,-3.5,11,1.4);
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
      signals.glow(ctx,tc.x,tc.y+72,tc.r*2.15,27,signals.toxin,.76);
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
      const color = st.kind === 'lightning' ? signals.frost :
        st.kind === 'acid_rain' ? signals.toxin : signals.heat;
      const halfWidth = st.radius * (st.kind==='debris' ? global.CombatSystem.playerBlastScale : 1);
      signals.ground(ctx,st.x,gy+3,halfWidth,prog,time,color);
      const h = Math.min(gy,50+prog*122);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      signals.glow(ctx,st.x,gy-h*.4,20+22*prog,h,color,.25+.43*prog);
      if (!global.VfxSystem.reduced) {
        const tip = gy-h*(1-prog);
        signals.streak(ctx,st.x,tip-h*.56,st.x,tip,1.9+prog,color);
      }
      ctx.restore();
    },

    _drawBossBeam(ctx, bm, time) {
      if (!bm || !Number.isFinite(bm.x) || !Number.isFinite(bm.y)) return;
      ctx.save();
      const bLen = bm.length || 820;
      const bDir = bm.dir || -1;
      const endX = bm.x + bDir * bLen;
      if (bm.charge > 0) {
        const ch = 1 - Math.min(1, bm.charge / 0.85);
        ctx.globalCompositeOperation = 'lighter';
        signals.glow(ctx,bm.x,bm.y,74+ch*57,70+ch*42,signals.violet,.94);
        signals.glow(ctx,(bm.x+endX)*.5,bm.y,bLen*1.35,21+ch*50,signals.violet,.44+.24*ch);
        signals.streak(ctx,bm.x,bm.y,endX,bm.y,1.4+ch*3.3,'#eb85ef');
        signals.streak(ctx,endX,bm.y,bm.x,bm.y,1.1+ch*1.8,'#fff1ff');
      } else {
        // FULL APOCALYPTIC Z-0 REACTOR CORE BEAM!
        const pulse = 1 + Math.sin(time * 42) * 0.14;
        if (this._isArtVfx() && global.ArtLighting && global.ArtLighting.pulseMuzzle) {
          global.ArtLighting.pulseMuzzle(bm.x + bDir * 140, bm.y, 0.95);
        }
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(192, 132, 252, 0.78)';
        ctx.fillRect(Math.min(bm.x, endX), bm.y - 34 * pulse, bLen, 68 * pulse);
        ctx.fillStyle = 'rgba(244, 63, 94, 0.62)';
        ctx.fillRect(Math.min(bm.x, endX), bm.y - 22 * pulse, bLen, 44 * pulse);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.min(bm.x, endX), bm.y - 10 * pulse, bLen, 20 * pulse);
        ctx.beginPath(); ctx.arc(bm.x, bm.y, 44 * pulse, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  });
})(window);
