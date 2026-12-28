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
        const spread=d.spread<1 ? .33+.67*d.spread*(2-d.spread) : 1;
        ctx.globalAlpha = Math.min(0.92, d.life / 3)*Math.min(1,spread*1.84);
        if (isArt && d.kind !== 'scorch' && !d.isAcid) {
          // Organic jagged splattered wet crimson blood pool (ZERO geometric concentric rings!)
          const pools = this._getArtBloodPoolSprites();
          const spr = pools[Math.abs(Math.floor(d.seed || i)) % pools.length];
          const dw = Math.max(46, d.r * 2.55)*spread;
          const dh = dw * (96 / 256);
          ctx.drawImage(spr, d.x - dw * 0.5, dy - dh * 0.5, dw, dh);
          continue;
        }
        const stamp = this._getDecalStamp ? this._getDecalStamp(d.kind || 'splat', !!d.isAcid, d.seed || i) : null;
        if (!stamp) continue;
        if (d.kind === 'scorch') {
          ctx.drawImage(stamp, d.x - d.r, dy - d.r * 0.32, d.r * 2, d.r * 0.64);
        } else {
          const dw = d.r * 2.15*spread;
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
        if(p.machRing&&p.vent){
          // A narrow vapour front expands along the shot. Leave a gap
          // at eye height so the silhouette survives a point-blank hit.
          const age=1-alpha, height=p.size*(.48+.92*age), radius=height*.36;
          ctx.save();ctx.translate(p.x+age*29*p.vent,p.y);
          ctx.scale(p.vent,1);
          ctx.globalAlpha=alpha*(reduced?.31:.63);
          ctx.fillStyle='#ffedbb';
          for(const s of [-1,1]){
            ctx.beginPath();
            ctx.moveTo(-radius*.73,s*height);
            ctx.quadraticCurveTo(radius*.76,s*height*.83,radius,s*height*.12);
            ctx.quadraticCurveTo(radius*.28,s*height*.79,-radius*.73,s*height);
            ctx.fill();
          }
          ctx.restore();
        }else if (p.machRing || p.ring) {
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

    // Reserve gameplay indicators before placing damage, loot or tutorial
    // text. World-space bounds work on both Canvas and the WebGL overlay.
    _reserveLabel(x,y,w,h){
      const zones=this._textZones||(this._textZones=[]);
      const n=this._labelCount||0;
      const b=zones[n]||(zones[n]={});
      b.l=x-4;b.r=x+w+4;b.t=y-2;b.b=y+h+2;
      this._labelCount=n+1;
    },
    _labelTop(x,y,w,h,top,fixed=false){
      if(y<top)return null;
      for(let j=0;j<this._labelCount;j++){
        const b=this._textZones[j];
        if(x>b.r || x+w<b.l || y>b.b || y+h<b.t)continue;
        if(fixed || b.t-h-3<top)return null;
        y=b.t-h-3;
        j=-1;
      }
      return y;
    },

    _drawFloatingTextsPass(ctx, eng, camL, camR) {
      if (!eng.texts.length) return;
      const isArtTxt=this._isArtVfx(eng),layout=eng.touchLayout;
      const left=eng.cameraX+(layout?.left||0)+6;
      const right=eng.cameraX+eng.viewWidth-(layout?.right||0)-6;
      const braking=eng.trainBrakeState==='warn'||eng.trainBrakeState==='brake';
      const minY=Math.max(layout?.textTop||eng.viewHeight*.15,
        braking?eng.viewHeight*.32:0);
      const call=global.GameUI?._radioVisibleUntil>eng.time;
      const title=global.GameUI?._bannerVisibleUntil>eng.time;
      const budget=braking||call||title?1:2;
      let used=0;
      // Prefer damage and supplies, then unique enemy tells. The streak money
      // is displayed in the HUD. A crit never pushes a warning out of the way.
      for(let priority=0;priority<3 && used<budget;priority++){
        for(let i=eng.texts.length-1;i>=0 && used<budget;i--){
          const ft=eng.texts[i];
          if (ft.kind==='comboCash'||ft.x<camL||ft.x>camR||
              ft.x<eng.cameraX-24||ft.x>eng.cameraX+eng.viewWidth+24)continue;
          // A badge on the playfield must add information. Ejected shells,
          // sparks and the kill streak already account for routine hits.
          if ((call||title||layout) && (ft.kind==='cash'||ft.kind==='crit'))continue;
          const rank=ft.kind==='crit'||ft.kind==='cash'?2:ft.kind==='hurt'||ft.kind==='hp'||ft.kind==='heal'?0:1;
          if(rank!==priority || braking && rank>0)continue;
          const numeric=ft.kind!=='hurt' && isArtTxt && /^-\d+$/.test(ft.text);
          const stamp=this._getTextStamp(numeric?ft.text.slice(1):ft.text,numeric?'#fbbf24':ft.color,!!(ft.big||numeric));
          const pop=ft.big ? .84+Math.max(0,ft.life/ft.maxLife-.74)*.68:.93;
          const textScale=ft.kind==='crit'?.82:ft.text.length>7?.81:.91;
          const scale=Math.min(pop*textScale,(right-left)*.43/stamp.width);
          const dw=stamp.width*scale,dh=stamp.height*scale;
          const x=Math.max(left,Math.min(right-dw,ft.x-dw*.5));
          const nearCombo=layout && x<left+eng.viewWidth*.19;
          const belowHud=Math.max(minY,nearCombo?eng.viewHeight*.386:0,
            call?eng.viewHeight*.39:title?eng.viewHeight*.31:0);
          const y=this._labelTop(x,Math.max(belowHud,ft.y-dh*.78),dw,dh,belowHud,rank===2);
          if(y===null || y+dh>eng.groundY+6)continue;
          this._reserveLabel(x,y,dw,dh);
          used++;
          ctx.globalAlpha=Math.max(0,Math.min(1,ft.life/(ft.maxLife*.56)));
          ctx.drawImage(stamp,x,y,dw,dh);
        }
      }
      ctx.globalAlpha=1;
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
        const wid = md.weaponId || global.GameEngine?.player?.activeWeaponId || '';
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
        if(mark.contact){
          // Hitscan has already made contact on the first frame. Show
          // a taper ending at the wound, not a dot still approaching it.
          const span=Math.hypot(dx,dy),weight=mark.width;
          const tail=Math.min(156,span*.97)*(.29+.71*a);
          ctx.save();ctx.translate(mark.x2,mark.y2);ctx.rotate(Math.atan2(dy,dx));
          ctx.fillStyle=mark.color;
          ctx.globalAlpha=(weight>3?.45:.31)*a*a;
          ctx.beginPath();ctx.moveTo(-span,0);
          ctx.lineTo(-tail*.55,-weight*.42);ctx.lineTo(0,0);
          ctx.lineTo(-tail*.55,weight*.42);ctx.fill();
          ctx.globalAlpha=Math.min(.91,a*1.35);
          ctx.beginPath();ctx.moveTo(-tail,0);
          ctx.lineTo(-tail*.12,-weight*.49);ctx.lineTo(1,0);
          ctx.lineTo(-tail*.12,weight*.49);ctx.fill();
          ctx.fillStyle='#fff9d1';
          ctx.fillRect(-tail*.52,-.47,tail*.52,.94);
          ctx.restore();
          continue;
        }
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
      if(imp.counter){
        const d=imp.dir<0?-1:1;
        const u=(11+27*t)*d;
        ctx.save();ctx.globalAlpha=.91*a;
        ctx.lineWidth=2+2*a;ctx.lineCap='round';
        ctx.strokeStyle='#89faff';
        for(const s of [-1,1]){
          ctx.beginPath();ctx.moveTo(-u*.76,s*17);
          ctx.lineTo(u*.43,s*8);ctx.lineTo(u,s*19);ctx.stroke();
        }
        ctx.restore();
      }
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
      if (!imp.isArmor && (imp.precise || imp.through || imp.scatter || imp.punch || imp.finisher)) {
        // The streaks follow the actual shot, even when Alex turns during a hit.
        // Narrow entries, broad pellet fans and a single long exit read at a glance.
        const fan=imp.scatter, heavy=imp.precise||imp.punch||fan;
        const extent=(imp.through?110:heavy?79:49)*(reduced ? .77:1)*(1-.19*overlap);
        const count=fan?7:heavy?5:3;
        const spread=fan ? .31:imp.through ? .084:.19;
        const head=extent*(1-a*a*a);
        ctx.save();
        ctx.globalAlpha=Math.min(.96,a*1.6)*(imp.finisher||heavy ? .93:.54);
        for(let i=0;i<count;i++){
          const phase=i-(count-1)*.5;
          const angle=phase*spread+.07*Math.sin(imp.x+i*8);
          const x=head*(phase===0?1:.74+.16*Math.cos(i*4.4));
          const from=Math.max(2,x-(phase===0 ? .73:.45)*extent*a);
          const b=(fan?2.45:imp.through?1.8:1.55)*a;
          ctx.fillStyle=phase===0?'#fff5ce':i%2?'#ff8b38':'#ffce77';
          ctx.beginPath();
          ctx.moveTo(from,from*angle);
          ctx.lineTo(x*.72,x*.72*angle-b);
          ctx.lineTo(x,x*angle);
          ctx.lineTo(x*.75,x*.75*angle+b);
          ctx.closePath();ctx.fill();
        }
        ctx.restore();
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

    _drawThrownArmor(ctx,gb){
      const f=gb.kind==='shield',h=gb.groundY-gb.y;
      const x=gb.x,y=gb.y;
      ctx.save();
      const r=f?44:27;
      ctx.globalAlpha=Math.max(.24,.76-h*.0025);
      ctx.drawImage(this._getSoftShadowSprite(),x-r,gb.groundY-5,r*2,10);
      if(!reducedEffects()){
        ctx.translate(x,y);
        ctx.rotate(Math.atan2(gb.vy,gb.vx));
        const l=Math.min(f?75:57,gb.age*500);
        ctx.strokeStyle=f?'#b4edff':'#fed480';ctx.lineCap='round';
        for(let i=0;i<3;i++){
          const b=(i-1)*(f?13:8);
          ctx.globalAlpha=(i===1?.71:.48)*Math.min(1,gb.age*25);
          ctx.lineWidth=i===1?2.7:1.55;
          ctx.beginPath();ctx.moveTo(-8,b);ctx.quadraticCurveTo(-l*.6,b,-l*(i===1?1.13:.88),b+4);
          ctx.stroke();
        }
      }
      ctx.restore();
      this._drawComicGib(ctx,gb);
    },

    _drawComicGib(ctx, gb) {
      if (gb.kind === 'meat' && reducedEffects()) return;
      ctx.save();
      const metal=gb.kind==='pot'||gb.kind==='shield';
      let x=gb.x,y=gb.y;
      if(metal){
        const s=Math.sin(gb.rot),c=Math.cos(gb.rot),hat=gb.kind==='pot';
        const drop=hat?Math.hypot(31*s,16*c):Math.abs(18*s)+Math.abs(35*c);
        if(gb.launchDX!=null&&gb.age<.075){
          const k=(1-gb.age/.075)**2;
          x+=gb.launchDX*k;y+=gb.launchDY*k;
        }
        // The middle of a shield is not its point of contact. Compress
        // the upright silhouette onto the road only after its last bounce.
        const settle=gb.bounced&&!gb.vrot;
        const h=settle?.64:1;
        const height=Math.max(0,gb.groundY-y);
        const ground=gb.groundY;
        y=Math.min(y,ground-drop*h);
        if(gb.bounced){
          ctx.globalAlpha=Math.min(.91,gb.life)*Math.max(.15,1-height/73);
          const r=hat?43:53;
          ctx.drawImage(this._getSoftShadowSprite(),x-r,ground-7,2*r,13);
        }
        ctx.translate(x,y);ctx.scale(1,h);ctx.rotate(gb.rot);
        ctx.scale(gb.flip||1,1);
      }else{
        ctx.translate(x,y);ctx.rotate(gb.rot);
      }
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
        const hat=global.Walker2D?.helmet?.();
        if(hat && global.ZDPuppet?._isArtRemasterOn()){
          ctx.drawImage(hat,-34.2,-19.3,68.4,38.6);
          ctx.restore();
          return;
        }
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
        global.AirSupport.fighter(ctx,time,.26+.085*Math.sin(time*3.1),false);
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
      if(ep.vanished)return;
      if (ep.returned) {
        ctx.save();
        ctx.globalCompositeOperation='lighter';
        const x=ep.x-ep.vx*.085, y=ep.y-ep.vy*.085;
        signals.streak(ctx,x,y,ep.x,ep.y,15,signals.frost);
        signals.streak(ctx,x,y,ep.x,ep.y,5,'#dcffff');
        signals.glow(ctx,ep.x,ep.y,67,61,signals.frost,.88);
        ctx.restore();
      }
      if (ep.isSpit) return global.SpitFX.flight(ctx,ep);
      if (ep.isSpinningCleaver||ep.isBoomerangCleaver||ep.isButcherHook||ep.isEnergySlash||ep.isReactorWave)
        return global.Ordnance.render(ctx,ep);
      ctx.save();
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
        signals.glow(ctx,-5,0,55,24,ep.spotter?'#48ffda':signals.heat,.82);
        signals.streak(ctx,-trail,0,-6,0,3.8,ep.spotter?'#88fff5':signals.amber);
        signals.streak(ctx,-trail*.77,0,-6,0,1.65,'#fff1c4');
        ctx.fillStyle = '#211e26';
        ctx.beginPath();ctx.moveTo(-10,-5);ctx.lineTo(3,-5);
        ctx.quadraticCurveTo(16,0,3,5);ctx.lineTo(-10,5);ctx.fill();
        ctx.fillStyle = ep.spotter?'#297e89':'#a24017';ctx.fillRect(-8,-3.6,11,7);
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
      ctx.translate(g.x,g.y);
      if(g.chargeOn){
        const {line,path,glow,oval}=global.District;
        const u=Math.max(0,1-g.fuse/.395);
        const spark=global.VfxSystem.reduced?.45:.54-.43*Math.cos(u*11);
        ctx.scale(g.dir,1);ctx.rotate(-.08+.02*Math.sin(u*29));
        glow(ctx,0,0,53+29*u,51+28*u,'#fb500d',.54+.34*u);
        path(ctx,[-14,-5,0,-6,9,0,0,6,-14,5],'#924525','#1b0e19',2);
        line(ctx,-11,-4,0,-4,'#ffe68f',2.2);
        line(ctx,-11,0,1,0,'#2d151d',2.7);
        oval(ctx,-13,0,3.8,6.6,'#281524');oval(ctx,-13,0,2.4,4.7,'#ffc347');
        ctx.fillStyle='#fffdcd';ctx.fillRect(-10,-1,12*u,2);
        glow(ctx,-13,0,38,33,'#ffb835',spark);
        for(let i=0;i<4;i++){
          const a=(u*2.9+.25*i)%1;
          const y=(i%2?1:-1)*Math.sin(a*2.1)*12;
          line(ctx,-16-16*a,y,-12-13*a,y*.79,i%2?'#ff8b38':'#ffeba0',1.8-1.6*a);
        }
      }else if(g.fromLauncher){
        const {line,path,glow}=global.District;
        ctx.rotate(Math.atan2(g.vy,g.vx));
        if(!reducedEffects()){
          path(ctx,[-12,-3,-44,-1,-54,0,-12,2.4],'#ffce754f');
          line(ctx,-13,0,-39,0,'#ffae5399',1.6);
        }
        // The spinning brass band rolls around the longitudinal axis.
        path(ctx,[-12,-6,4,-6,11,-2,11,2,4,6,-12,6],'#4c5449','#111621',2.2);
        path(ctx,[3,-6,8,-5,12,0,8,5,3,6],'#df7530','#110f16',1.2);
        line(ctx,4,-4,9,-2,'#ffda78',2.1);
        line(ctx,-10,-3.5,1,-3.5,'#a4a993',2);
        line(ctx,-10,-6,-10,6,'#c49342',3);
        line(ctx,-6,Math.sin(g.rot)*4,1,Math.sin(g.rot)*4,'#ffcf57',2.1);
        glow(ctx,-11,0,48,32,'#ffa420',.56);
      }else{
        ctx.rotate(g.rot);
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

    // A cached density field avoids the hard intersections of stacked
    // translucent circles. It never advances the combat random sequence.
    _mistStamp() {
      if(this._fumeTexture)return this._fumeTexture;
      const canvas=document.createElement('canvas');
      const w=canvas.width=144,h=canvas.height=120;
      const c=canvas.getContext('2d'), pixels=c.createImageData(w,h);
      const grid=new Float32Array(4096);
      let seed=217;
      for(let i=0;i<grid.length;i++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        grid[i]=seed/4294967296;
      }
      const sample=(x,y)=>{
        const col=Math.floor(x),row=Math.floor(y),k=(col+row*64)&4095;
        let u=x-col,v=y-row;u=u*u*(3-2*u);v=v*v*(3-2*v);
        return (grid[k]*(1-u)+grid[(k+1)&4095]*u)*(1-v)
             + (grid[(k+64)&4095]*(1-u)+grid[(k+65)&4095]*u)*v;
      };
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
        let x=i/w,y=j/h;
        const bend=sample(x*7,y*7)*.32;
        const a=sample(x*4+bend,y*4)*.54+sample(x*9,y*9+bend)*.27+
          sample(x*18-bend,y*18)*.14+sample(x*37,y*37)*.05;
        const mask=Math.max(0,1-((x-.5)**2+(y-.5)**2)*4);
        const amount=Math.max(0,Math.min(1,(a-.255)*2.65))*mask;
        const p=(j*w+i)*4;
        pixels.data[p]=58+137*a;
        pixels.data[p+1]=101+149*a;
        pixels.data[p+2]=21+44*a;
        pixels.data[p+3]=255*Math.min(1,amount*1.52);
      }
      c.putImageData(pixels,0,0);
      return this._fumeTexture=canvas;
    },

    _drawToxicCloud(ctx,tc,time) {
      const fade=Math.min(1,tc.life/.83);
      const stamp=this._mistStamp(),r=tc.r;
      const t=tc.maxLife-tc.life;
      ctx.save();ctx.translate(tc.x,tc.y+72);
      const reduced=reducedEffects();
      const escape=Math.min(1,.23+t*3.1);
      const n=reduced?4:6;
      for(let i=0;i<n;i++) {
        const f=(t*.45+i*.618)%1, q=i/(n-1);
        const x=r*((q-.5)*1.25+.147*Math.sin(t*3+i*8)*f);
        const y=-13-f*105*escape;
        const w=r*(1.14+.35*f),h=w*(.62+.42*f)*escape;
        ctx.save();ctx.translate(x,y);
        ctx.rotate(.45*Math.sin(i*2.7+t*.71));
        ctx.globalAlpha=fade*(reduced ? .69 : .55)*Math.sin(f*Math.PI)**.72;
        ctx.drawImage(stamp,-w*.5,-h*.5,w,h);ctx.restore();
      }
      ctx.globalAlpha=.83*fade;
      signals.glow(ctx,0,0,r*2.15,27,signals.toxin,.76);
      // The ground contact still shows the exact dangerous extent.
      ctx.strokeStyle='#b4ef4e';ctx.lineWidth=1.6;
      for(let s=0;s<2;s++){
        const a=s*Math.PI;
        ctx.beginPath();ctx.ellipse(0,0,r,13,0,a-.46,a+.64);ctx.stroke();
      }
      for(let i=0;i<(reduced?8:16);i++){
        const f=(i*.382+time*(.54+.17*Math.sin(i*12)))%1;
        const x=Math.sin(87*i)*r*.9+9*Math.sin(f*4+i);
        const y=-f*(58+(i*61)%64)*escape;
        ctx.globalAlpha=fade*Math.sin(Math.PI*f)*.9;
        ctx.fillStyle=i%2?'#d5ff82':'#a4de42';
        ctx.beginPath();ctx.ellipse(x,y,1.3,1.6+.7*Math.sin(i),0,0,Math.PI*2);ctx.fill();
      }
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
      if(st.coil?.grounded){
        // Move the tell with the Warden once the player is out of danger.
        const z=st.owner,x=z.x;
        const y=z.y-z.height*.72;
        ctx.save();
        ctx.globalCompositeOperation='lighter';
        signals.glow(ctx,x,y*.54,47+prog*31,y*1.6,signals.frost,.56);
        const t=Math.floor(time*15);
        for(let i=0;i<6;i++){
          const a=Math.sin(t+i*4.4)*14, b=Math.sin(t+(i+1)*4.4)*14;
          signals.streak(ctx,x+a,y*i/6,x+b,y*(i+1)/6,2.1,signals.frost);
        }
        ctx.restore();
        return;
      }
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
      const length=bm.length || 820, dir=bm.dir||-1, owner=bm.owner;
      const origin=owner?.sternum?.frame===time?owner.sternum:null;
      const firing=bm.charge<=0;
      const u=firing?1:1-Math.min(1,bm.charge/(bm.warmup||.85));
      const a=firing ? Math.min(1,bm.active*9) : u;
      const pulse=1+.13*Math.sin(time*38);
      if(firing && this._isArtVfx())global.ArtLighting?.pulseMuzzle?.(bm.x+dir*140,bm.y,.89);
      ctx.translate(bm.x,bm.y);
      ctx.scale(dir,1);
      ctx.globalCompositeOperation='lighter';
      ctx.lineCap='round';
      ctx.lineJoin='round';
      // Feed energy from the chest into the forward hand as it opens.
      if(origin){
        const ox=dir*(origin.x-bm.x),oy=origin.y-bm.y;
        for(let j=0;j<3;j++){
          ctx.beginPath();ctx.moveTo(ox,oy);
          for(let i=1;i<=9;i++){
            const f=i/9,s=Math.sin(Math.PI*f);
            const arc=s*(15*Math.sin(i*3.94+time*49+j*4.2)-8*j);
            ctx.lineTo(ox*(1-f)+arc,oy*(1-f)+arc*.69);
          }
          ctx.lineWidth=j ? 1.6 : 5;
          ctx.strokeStyle=j ? '#c680fc':'#661dbd';
          ctx.globalAlpha=(.28+a*.65)*(j?.92:.72);
          ctx.stroke();
        }
      }
      ctx.globalAlpha=firing?a:.42+a*.58;
      signals.glow(ctx,0,0,103+u*52,74+u*56,signals.violet,.70);
      signals.glow(ctx,length*.43,0,length*1.72,firing?94:25+u*25,signals.violet,firing?.57:.28+.25*u);
      const beam=(color,width,wave)=>{
        ctx.beginPath();ctx.moveTo(0,0);
        const phase=time*44;
        for(let i=1;i<=32;i++) {
          const s=i/32;
          const wobble=Math.sin(phase-i*1.14)+Math.sin(phase*.6-i*2.7)*.5;
          ctx.lineTo(s*length,wave*wobble*Math.min(1,s*14));
        }
        ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
      };
      if(firing){
        beam('#56197b',27*pulse,2.4);
        beam('#9d214e',13*pulse,1.7);
        beam('#db8ac9',5*pulse,.84);
        beam('#ffffff',2.4,.32);
        for(let i=0;i<21;i++){
          const x=((time*1132+i*199)%length);
          const y=Math.sin(time*8+i*7.9)*(12+(i%6)*3);
          signals.streak(ctx,x-76,y*.5,x+11,y,1.2+(i%3)*.65,i%3?'#cc91ed':'#ffb396');
        }
      } else {
        beam('#c266c7',.82+u*1.4,0);
        for(let i=0;i<9;i++){
          const x=((time*552+i*118)%length);
          signals.streak(ctx,x-67,0,x,0,1.7,'#f8e6ff');
        }
      }
      for(let j=0;j<8;j++){
        const theta=Math.PI*j/4+time*.71,r=(32+j%3*13)*(firing?pulse:u);
        signals.streak(ctx,Math.cos(theta)*r,Math.sin(theta)*r,0,0,1.2+u,'#e696f3');
      }
      ctx.restore();
    }
  });
})(window);
