(function (global) {
  'use strict';

  // Renderer Module 2/5: Menu Key-Art, Seamless Biome Stages, Dynamic Lighting, Flashlight & Weather
  const GameRenderer = global.GameRenderer = global.GameRenderer || {};
  // Haze colour and pools of reflected light on each painted road.
  // Positions are fractions of one repeating background plate.
  const lighting = {
    suburbs:    ['#648ac0', '#ffa354', .10,.77,.86],
    highway:    ['#4d898e', '#ffbc57', .30,.625,.91],
    industrial: ['#499697', '#74ff82', .33,.76],
    downtown:   ['#949acd', '#ffce7e', .426,.57],
    slaughter:  ['#429fb9', '#ff863d', .15,.68],
    overpass:   ['#b47262', '#ff8b38', .13,.78],
    factory:    ['#a66649', '#ff861f', .56],
    subway:     ['#488ba7', '#ffbe6a', .27,.73],
    docks:      ['#559acc', '#ffb859', .052,.408],
    quarantine: ['#63799b', '#ff4143', .467],
    reactor:    ['#80587a', '#ff4a26', .24,.425,.8]
  };
  const floorLines = {docks:512,suburbs:491,industrial:523,downtown:528,
      overpass:481,subway:484,highway:576,slaughter:501,factory:500,
      quarantine:550,reactor:476};
  const veils=new WeakMap();
  function addFog(ctx,cfg,curb,h,train) {
    let veil=veils.get(cfg);
    if(!veil){
      veil=document.createElement('canvas');
      veil.width=4;veil.height=144;
      const v=veil.getContext('2d');
      const fog=v.createLinearGradient(0,0,0,144);
      fog.addColorStop(0,cfg[0]+'00');
      fog.addColorStop(.38,cfg[0]+'23');
      fog.addColorStop(.56,cfg[0]+'45');
      fog.addColorStop(.66,cfg[0]+'09');
      fog.addColorStop(.72,'#07122800');
      fog.addColorStop(1,'#030916b8');
      v.fillStyle=fog;v.fillRect(0,0,4,144);
      veils.set(cfg,veil);
    }
    ctx.drawImage(veil,0,0,4,96,0,curb-288,4,288);
    if (!train && h>curb) ctx.drawImage(veil,0,96,4,48,0,curb,4,h-curb+12);
  }

  // A gate draws both tiles in the same frame. Hold the two current
  // light maps so the two districts don't evict each other every tick.
  let recent,previous;
  function paintDepth(ctx,w,curb,scroll,period,cfg,train,scaleX) {
    if(recent?.cfg!==cfg || recent.scaleX!==scaleX){
      const hit=previous?.cfg===cfg&&previous.scaleX===scaleX?previous:null;
      previous=recent;
      recent=hit||{cfg,scaleX};
    }
    let field=recent.canvas;
    if(!field){
      field=recent.canvas=document.createElement('canvas');
      field.width=480; field.height=144;
      const c=field.getContext('2d');
      function pool(x,y,rx,ry,col,opacity) {
        c.save();c.translate(x,y);c.scale(rx,ry);
        const g=c.createRadialGradient(0,0,0,0,0,1);
        g.addColorStop(0,col);g.addColorStop(.44,col+'75');g.addColorStop(1,col+'00');
        c.globalAlpha=opacity;c.fillStyle=g;c.fillRect(-1,-1,2,2);
        c.restore();
      }
      for (let i=2;i<cfg.length;i++) {
        const x=40+400*cfg[i]*scaleX;
        pool(x,78,39,47,cfg[1],.17);
        pool(x,106,38,7,cfg[1],.32);
        pool(x,114,11,26,cfg[1],.22);
        for (let j=0;j<10;j++)
          pool(x+Math.sin(j*5+i)*4,100+j*3,3+6*Math.cos(j*2)**2,.6,cfg[1],.46-j*.034);
      }
    }
    ctx.save();
    const span = train || global.ArtQuality?.get().reflections === 'none' ? 96 : 144;
    for(let i=Math.floor(scroll/period)-1;i<=Math.ceil((scroll+w)/period);i++){
      const left=Math.floor(i*period-scroll);
      if (left> w+period*.1 || left+period*1.1<0) continue;
      ctx.drawImage(field,0,0,480,span,left-period*.1,curb-288,period*1.2,span*3);
    }
    ctx.restore();
  }

  Object.assign(GameRenderer, {
    renderMenuBackground(ctx, w, h, time) {
      // Clean Static Comic Key-Art Illustration for «ДЕНЬ Z» (ZERO live-battle animated characters!)
      const splash = this.images.menu_splash_dayz || this.images.bg_quarantine || this.images.bg_downtown;
      ctx.save();
      ctx.fillStyle = '#07090f';
      ctx.fillRect(0, 0, w, h);
      if (splash && (splash.naturalWidth || splash.width)) {
        const iw = splash.naturalWidth || splash.width;
        const ih = splash.naturalHeight || splash.height;
        const scale = Math.max(w / iw, h / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (w - dw) * 0.5;
        const dy = (h - dh) * 0.45;
        ctx.drawImage(splash, dx, dy, dw, dh);
      }
      // Crisp comic dark vignette so Main Menu & Armory cards stay ultra-readable
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.46, Math.min(w, h) * 0.18, w * 0.5, h * 0.5, Math.max(w, h) * 0.76);
      vig.addColorStop(0, 'rgba(8, 10, 18, 0.22)');
      vig.addColorStop(0.65, 'rgba(7, 9, 16, 0.56)');
      vig.addColorStop(1, 'rgba(4, 6, 12, 0.88)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    },

    _drawSeamlessBg(ctx, w, h, img, scrollX, tint, groundY, eng=global.GameEngine) {
      if(global.DrawnDistrict?.enabled(eng)){
        const plate=this._stageProjection??={};
        global.DrawnDistrict.setPlate(plate,eng);
        global.District.paint(ctx,eng,img,w,h,scrollX,plate);
        return;
      }
      const iw = img ? (img.naturalWidth || img.width) : 0;
      const ih = img ? (img.naturalHeight || img.height) : 0;
      if (!img || !iw || !ih) {
        ctx.fillStyle = '#181a24';
        ctx.fillRect(0, 0, w, h);
        return;
      }
      // Exact 1:1 viewport-height Zombie Diary 2 wall framing so the built-in floor line sits cleanly at ~72% Y!
      // Painted wall/floor boundary on the 720 px reference plates. All nearby
      // objects now use world units on rotation, just like actors and props.
      const train = eng?.dayConfig?.type === 'subway_train';
      const floor = floorLines[eng?.biomeKey] || 506;
      const tileH = train ? Math.min(h,760) : 702;
      const tileW = Math.round(iw / ih * tileH);
      const drawY = Math.round(train ? (groundY - tileH*.60) : groundY - 49 - floor * tileH / 720);
      const plate = this._stageProjection || (this._stageProjection = {});
      // The seamless canvas overlaps the rightmost 6% onto the left edge.
      // Fixtures retain their positions in the original 1280 x 720 painting.
      plate.artWidth = tileH * 1280 / 720;
      plate.tileW = tileW;
      plate.tileH = tileH;
      plate.drawY = drawY;
      plate.floorY = groundY - 49;
      const firstTile = Math.floor(scrollX / tileW) - 1;
      const count = Math.ceil(w / tileW) + 3;
      const bottom = drawY + tileH;
      const cap = Math.max(1,Math.floor(ih * .12));
      const street = Math.max(1, Math.floor(ih * Math.min(.13,(720-floor-10)/720)));
      const streetH = Math.round(tileH * street / ih);
      // Extend the dark stage margins without vertically stretching the
      // foreground paint. Preserve road cracks at the actor contact line.
      if (drawY > 0 || bottom < h) {
        ctx.fillStyle = '#091221';
        ctx.fillRect(-10,-10,w+20,h+20);
      }
      const isRemBg = !!global.ArtRemaster?.isActive();
      // Fully staged exteriors need only the wall under the quay or a
      // street strip under the mobile road. Keep old non-game previews.
      const outside = isRemBg && (eng?.biomeKey==='downtown'||eng?.biomeKey==='docks') &&
        eng.player && !eng.shore;
      const streetY = Math.max(0,Math.floor((eng?.biomeKey==='docks'?385:floor) / 720 * ih)-2);
      for (let t = firstTile; t < firstTile + count; t++) {
        const dx = Math.floor(t * tileW - scrollX);
        if (dx > w+16 || dx + tileW < -16) continue;
        if (outside) {
          const y = streetY * tileH / ih;
          ctx.drawImage(img,0,streetY,iw,ih - streetY,dx,drawY+y,tileW+1,tileH-y);
        } else ctx.drawImage(img, dx, drawY, tileW + 1, tileH);
        if (!outside && drawY > 0) {
          ctx.save();
          ctx.translate(0,drawY);
          ctx.scale(1,-1);
          ctx.drawImage(img,0,0,iw,cap,dx,0,tileW+1,Math.round(tileH*.12));
          ctx.restore();
        }
        if (bottom < h) {
          ctx.save();
          ctx.translate(0,bottom);
          ctx.scale(1,-1);
          ctx.drawImage(img,0,ih-street,iw,street,dx,0,tileW+1,streetH);
          ctx.restore();
        }
      }
      if (drawY > 0 || bottom < h) {
        if (drawY > 0) {
          if (plate.topY !== drawY || plate.topHeight !== tileH) {
            plate.topY = drawY;
            plate.topHeight = tileH;
            const top = plate.top = ctx.createLinearGradient(0,drawY - tileH*.11,0,drawY + tileH*.16);
            top.addColorStop(0,'#091221');
            top.addColorStop(.4,'rgba(9,18,33,.88)');
            top.addColorStop(1,'rgba(9,18,33,0)');
          }
          ctx.fillStyle=plate.top;
          ctx.fillRect(-8,-8,w+16,drawY+tileH*.16+10);
        }
        if (bottom < h) {
          const start = Math.max(groundY+18,bottom - streetH*.85);
          const end = bottom+streetH-1;
          if (plate.start !== start || plate.end !== end) {
            plate.start = start;
            plate.end = end;
            const shade = plate.shade = ctx.createLinearGradient(0,start,0,end);
            shade.addColorStop(0,'rgba(9,18,33,0)');
            shade.addColorStop(.5,'rgba(9,18,33,.70)');
            shade.addColorStop(1,'#091221');
          }
          ctx.fillStyle=plate.shade;
          ctx.fillRect(-8,start,w+16,h-start+8);
        }
      }

      if (tint && !isRemBg) {
        ctx.fillStyle = tint;
        ctx.fillRect(0, 0, w, h);
      }

      // Subtle Atmospheric Depth Integration Pass (gentle when hand-painted remaster is active so full chiaroscuro shines!)
      const curbLine = Math.round(groundY - 49);
      const cfg = isRemBg && lighting[eng?.biomeKey];
      if (!this._bgDepthGrad || this._bgDepthH !== h || this._bgDepthCurb !== curbLine ||
          this._bgDepthProfile !== cfg || this._bgDepthTrain !== train) {
        let c = this._bgDepthGrad;
        if(!c){
          c=document.createElement('canvas');
          c.width=4;
        }
        const rows=Math.max(64,Math.floor(h));
        if(c.height<rows)c.height=Math.ceil(rows/256)*256;
        const g=c.getContext('2d');
        g.clearRect(0,0,4,c.height);
        // Soft moody sky-to-horizon atmosphere so buildings recede slightly and foreground characters POP!
        const grd = g.createLinearGradient(0, 0, 0, h);
        grd.addColorStop(0, 'rgba(6, 9, 18, 0.34)');
        grd.addColorStop(0.32, 'rgba(10, 14, 24, 0.14)');
        grd.addColorStop(Math.max(0.45, Math.min(0.76, (curbLine - 30) / h)), 'rgba(18, 22, 34, 0.22)');
        grd.addColorStop(Math.max(0.55, Math.min(0.84, (curbLine + 12) / h)), 'rgba(8, 10, 16, 0.08)');
        grd.addColorStop(1, 'rgba(4, 6, 12, 0.38)');
        g.fillStyle = grd;
        g.globalAlpha = isRemBg ? 0.34 : 1;
        g.fillRect(0, 0, 4, h);
        g.globalAlpha = 1;
        if (cfg) addFog(g, cfg, curbLine, h, train);
        this._bgDepthProfile = cfg;
        this._bgDepthTrain = train;
        this._bgDepthGrad = c;
        this._bgDepthH = h;
        this._bgDepthCurb = curbLine;
      }
      if (cfg) global.District.paint(ctx,eng,img,w,h,scrollX,plate);
      ctx.drawImage(this._bgDepthGrad,0,0,4,Math.max(64,Math.floor(h)),0,0,w,h);
      if (cfg) paintDepth(ctx,w,curbLine,scrollX,tileW,cfg,train,plate.artWidth / tileW);
    },

    _drawFlatGroundStrip(ctx, w, h, groundY, scrollX, biomeKey, time) {
      const floorTop = Math.min(Math.floor(h * 0.74), (groundY || Math.floor(h * 0.85)) - 14);
      const bk = biomeKey || 'suburbs';
      if (bk === 'quarantine' || bk === 'downtown') {
        ctx.save();
        ctx.fillStyle = bk === 'downtown' ? 'rgba(139, 92, 246, 0.08)' : 'rgba(220, 45, 65, 0.12)';
        for (let i = 0; i < 5; i++) {
          const fx = ((i * 310 - (time || 0) * 34 - scrollX * 0.5) % (w + 320) + (w + 320)) % (w + 320) - 160;
          ctx.beginPath();
          ctx.ellipse(fx, floorTop + 12, 145, 20, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    },

    _getConeSprite(rgbStr) {
      if (!this._coneCache) this._coneCache = {};
      if (this._coneCache[rgbStr]) return this._coneCache[rgbStr];
      const c = document.createElement('canvas');
      c.width = 160;
      c.height = 256;
      const g = c.getContext('2d');
      const cg = g.createLinearGradient(0, 0, 0, 256);
      cg.addColorStop(0, 'rgba(' + rgbStr + ', 0.24)');
      cg.addColorStop(0.65, 'rgba(' + rgbStr + ', 0.08)');
      cg.addColorStop(1, 'rgba(' + rgbStr + ', 0)');
      g.fillStyle = cg;
      g.beginPath();
      g.moveTo(66, 0); g.lineTo(94, 0); g.lineTo(158, 256); g.lineTo(2, 256);
      g.closePath();
      g.fill();
      this._coneCache[rgbStr] = c;
      return c;
    },

    // Atmospheric Painted-Compatible Arena Lighting, Live Animated Stage FX & Street Details!
    _drawArenaScenery(ctx, camX, w, h, groundY, biomeKey, time) {
      const curbY = Math.min(Math.floor(h * 0.74), (groundY || Math.floor(h * 0.85)) - 14);
      const bk = biomeKey || 'suburbs';
      const step = 520;
      const startIdx = Math.floor((camX - 260) / step);
      const endIdx = Math.ceil((camX + w + 260) / step);
      const t = time || 0;
      const isMob = !!(
        global.__IS_MOBILE_DEVICE__ ||
        (typeof location !== 'undefined' && /[?&]mobile=1\b/.test(location.search)) ||
        (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice())
      );

      ctx.save();
      if (bk !== 'suburbs') {
        if (!this._seamStrip) {
          const sc = document.createElement('canvas');
          sc.width = 4; sc.height = 72;
          const sg = sc.getContext('2d');
          const seamG = sg.createLinearGradient(0, 0, 0, 72);
          seamG.addColorStop(0, 'rgba(6, 8, 16, 0)');
          seamG.addColorStop(0.52, 'rgba(6, 8, 16, 0.28)');
          seamG.addColorStop(1, 'rgba(6, 8, 16, 0)');
          sg.fillStyle = seamG;
          sg.fillRect(0, 0, 4, 72);
          this._seamStrip = sc;
        }
        ctx.drawImage(this._seamStrip, camX - 20, curbY - 26, w + 40, 72);
      }

      // Distant sky lightning flash on Haunted Cemetery & Quarantine Port!
      if (bk === 'downtown' || bk === 'quarantine') {
        const flashCycle = (t * 0.37) % 1;
        if (flashCycle > 0.94) {
          const fa = Math.sin(((flashCycle - 0.94) / 0.06) * Math.PI) * 0.16;
          ctx.fillStyle = bk === 'downtown' ? ('rgba(196, 181, 253, ' + fa.toFixed(3) + ')') : ('rgba(254, 202, 202, ' + fa.toFixed(3) + ')');
          ctx.fillRect(camX - 10, 0, w + 20, curbY);
        }
      }

      for (let idx = startIdx; idx <= endIdx; idx++) {
        const bx = idx * step;

        // 1. LIVE PER-BIOME ANIMATED BACKGROUND FX (Cached Glow Sprites -> 0 per-frame Gradient GC on phones!)
        if (bk === 'suburbs') {
          const neonOn = Math.sin(t * 11.0 + idx * 3.1) > -0.72 ? (0.18 + Math.sin(t * 4.2 + idx) * 0.05) : 0.04;
          const nCol = (Math.abs(idx) % 2 === 0) ? '251, 113, 133' : '56, 189, 248';
          const gSpr = this._getGlowSprite(nCol);
          if (gSpr) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = neonOn;
            ctx.drawImage(gSpr, bx + 240 - 175, curbY - 190 - 175, 350, 350);
            ctx.restore();
          }

          // Rising smoke puffs & embers (trimmed on mobile to save additive fill-rate)
          if (!isMob) {
            for (let sm = 0; sm < 3; sm++) {
              const ph = (t * 0.38 + sm * 0.33 + Math.abs(idx) * 0.19) % 1;
              const sx = bx + 390 + Math.sin(t * 1.6 + sm + idx) * 18 + ph * 26;
              const sy = curbY - 155 - ph * 145;
              const sr = 16 + ph * 34;
              ctx.fillStyle = 'rgba(30, 36, 48, ' + ((1 - ph) * 0.26).toFixed(3) + ')';
              ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
            }
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (let em = 0; em < 3; em++) {
              const ep = (t * 0.65 + em * 0.31 + idx * 0.17) % 1;
              const ex = bx + 380 + Math.sin(t * 3.2 + em * 2) * 32 + ep * 40;
              const ey = curbY - 120 - ep * 180;
              ctx.fillStyle = 'rgba(251, 191, 36, ' + ((1 - ep) * 0.8).toFixed(3) + ')';
              ctx.beginPath(); ctx.arc(ex, ey, 2.4, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
          }
        } else if (bk === 'highway') {
          const sway = Math.sin(t * 1.85 + idx * 1.3) * 0.16;
          const flick = Math.sin(t * 14 + idx * 4.1) > -0.90 ? 1.0 : 0.45;
          const coneSpr = this._getConeSprite('254, 240, 138');
          ctx.save();
          ctx.translate(bx + 260, 28);
          ctx.rotate(sway);
          if (!isMob) ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = flick;
          ctx.drawImage(coneSpr, -145, 0, 290, curbY);
          ctx.restore();

          const dp = (t * 0.72 + Math.abs(idx) * 0.37) % 1;
          const dx = bx + 115;
          if (dp < 0.78) {
            const u = dp / 0.78;
            const dy = (curbY - 290) + u * u * 302;
            ctx.fillStyle = 'rgba(186, 230, 253, 0.75)';
            ctx.beginPath(); ctx.ellipse(dx, dy, 2.0, 5.5, 0, 0, Math.PI * 2); ctx.fill();
          } else {
            const u = (dp - 0.78) / 0.22;
            ctx.strokeStyle = 'rgba(186, 230, 253, ' + ((1 - u) * 0.55).toFixed(3) + ')';
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.ellipse(dx, curbY + 12, 4 + u * 16, 1.5 + u * 5, 0, 0, Math.PI * 2); ctx.stroke();
          }
        } else if (bk === 'industrial') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const vp = 0.16 + Math.sin(t * 3.4 + idx) * 0.06;
          const gSpr = this._getGlowSprite('132, 204, 22');
          if (gSpr) {
            ctx.save();
            ctx.globalAlpha = vp;
            ctx.drawImage(gSpr, bx + 250 - 185, curbY - 170 - 185, 370, 370);
            ctx.restore();
          }

          for (let b = 0; b < 5; b++) {
            const bp = (t * (0.45 + b * 0.08) + b * 0.21 + idx * 0.13) % 1;
            const bubX = bx + 210 + b * 20 + Math.sin(t * 3.2 + b) * 6;
            const bubY = curbY - 75 - bp * 195;
            const br = 3.2 + (b % 3) * 1.8;
            ctx.strokeStyle = 'rgba(190, 242, 100, ' + ((1 - bp) * 0.72).toFixed(3) + ')';
            ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.arc(bubX, bubY, br, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          for (let s = 0; s <= 16; s++) {
            const wx = bx + 390 + s * 4.5;
            const ph = ((s / 16) - (t * 1.4 % 1) + 1) % 1;
            const spike = ph < 0.18 ? Math.sin((ph / 0.18) * Math.PI * 2) * 10 : 0;
            const wy = curbY - 168 - spike;
            if (s === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
          }
          ctx.stroke();
          ctx.restore();
        } else if (bk === 'downtown') {
          const wSpr = this._getGlowSprite('134, 239, 172');
          if (wSpr) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (let wisp = 0; wisp < 4; wisp++) {
              const wx = bx + 90 + wisp * 125 + Math.sin(t * 1.4 + wisp * 2.1 + idx) * 28;
              const wy = curbY - 55 - wisp * 34 + Math.cos(t * 2.1 + wisp + idx) * 16;
              ctx.globalAlpha = Math.max(0.08, 0.45 + Math.sin(t * 4.5 + wisp * 1.7) * 0.35);
              ctx.drawImage(wSpr, wx - 16, wy - 16, 32, 32);
            }
            ctx.restore();
          }
        } else if (bk === 'factory') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const fp = 0.22 + Math.sin(t * 5.2 + idx) * 0.08;
          const fSpr = this._getGlowSprite('251, 146, 60');
          if (fSpr) {
            ctx.save();
            ctx.globalAlpha = fp;
            ctx.drawImage(fSpr, bx + 260 - 220, curbY - 130 - 220, 440, 440);
            ctx.restore();
          }
          for (let sp = 0; sp < 5; sp++) {
            const pr = (t * (0.7 + sp * 0.1) + sp * 0.2 + idx * 0.15) % 1;
            const sx = bx + 220 + sp * 22 + Math.sin(t * 4 + sp) * 18;
            const sy = curbY - 40 - pr * 230;
            ctx.fillStyle = 'rgba(254, 240, 138, ' + ((1 - pr) * 0.85).toFixed(3) + ')';
            ctx.beginPath(); ctx.arc(sx, sy, 2.5, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        } else if (bk === 'subway') {
          const flk = (Math.sin(t * 17 + idx * 3.7) > -0.65) ? 0.20 : 0.03;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const sSpr = this._getGlowSprite('125, 211, 252');
          if (sSpr) {
            ctx.save();
            ctx.globalAlpha = flk;
            ctx.drawImage(sSpr, bx + 240 - 220, curbY - 80 - 220, 440, 440);
            ctx.restore();
          }
          if (((t * 1.4 + Math.abs(idx) * 0.37) % 1) > 0.86) {
            const ax = bx + 380, ay = curbY - 22;
            ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(ax - 12, ay); ctx.lineTo(ax - 3, ay - 14); ctx.lineTo(ax + 4, ay - 4); ctx.lineTo(ax + 14, ay - 18);
            ctx.stroke();
          }
          ctx.restore();
        } else if (bk === 'slaughter') {
          const cSpr = this._getGlowSprite('125, 211, 252');
          if (cSpr) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.13 + Math.sin(t * 2.4 + idx) * 0.04;
            ctx.drawImage(cSpr, bx + 260 - 210, curbY - 120 - 210, 420, 420);
            ctx.restore();
          }
          // Cold meat-locker frost mist drifting low along floor
          for (let fm = 0; fm < 3; fm++) {
            const fx = bx + 90 + fm * 170 + Math.sin(t * 0.9 + fm + idx) * 28;
            const fy = curbY - 10 + (fm % 2) * 14;
            ctx.fillStyle = 'rgba(186, 230, 253, 0.09)';
            ctx.beginPath(); ctx.ellipse(fx, fy, 95, 18, 0, 0, Math.PI * 2); ctx.fill();
          }
        } else if (bk === 'overpass') {
          const oSpr = this._getGlowSprite('249, 115, 22');
          if (oSpr) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.18 + Math.sin(t * 4.5 + idx) * 0.06;
            ctx.drawImage(oSpr, bx + 250 - 200, curbY - 150 - 200, 400, 400);
            for (let em = 0; em < 4; em++) {
              const ep = (t * 0.72 + em * 0.25 + idx * 0.19) % 1;
              const ex = bx + 150 + em * 95 + Math.sin(t * 3.4 + em) * 24 + ep * 36;
              const ey = curbY - 80 - ep * 195;
              ctx.globalAlpha = (1 - ep) * 0.85;
              ctx.fillStyle = '#fde047';
              ctx.beginPath(); ctx.arc(ex, ey, 2.4, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
          }
        } else if (bk === 'docks' || bk === 'quarantine') {
          const ang = Math.sin(t * 1.15 + idx) * 0.38;
          const coneSpr = this._getConeSprite('186, 230, 253');
          ctx.save();
          ctx.translate(bx + 260, 0);
          ctx.rotate(ang);
          if (!isMob) ctx.globalCompositeOperation = 'lighter';
          ctx.drawImage(coneSpr, -130, 0, 260, curbY);
          ctx.restore();

          if (Math.sin(t * 5.5 + idx) > 0) {
            const rSpr = this._getGlowSprite('248, 113, 113');
            if (rSpr) {
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = 0.85;
              ctx.drawImage(rSpr, bx + 430 - 36, curbY - 230 - 36, 72, 72);
              ctx.restore();
            }
          }
        } else if (bk === 'reactor') {
          const rSpr = this._getGlowSprite('239, 68, 68');
          if (rSpr) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.24 + Math.sin(t * 4.2 + idx) * 0.08;
            ctx.drawImage(rSpr, bx + 260 - 210, curbY - 165 - 210, 420, 420);
            for (let rb = 0; rb < 4; rb++) {
              const bp = (t * (0.50 + rb * 0.09) + rb * 0.23 + idx * 0.17) % 1;
              const rx = bx + 215 + rb * 24 + Math.sin(t * 3.0 + rb) * 5;
              const ry = curbY - 80 - bp * 190;
              ctx.globalAlpha = (1 - bp) * 0.75;
              ctx.strokeStyle = '#fca5a5';
              ctx.lineWidth = 1.8;
              ctx.beginPath(); ctx.arc(rx, ry, 3.5 + (rb % 2) * 2, 0, Math.PI * 2); ctx.stroke();
            }
            ctx.restore();
          }
        }

        // 2. Scattered Zombie Diary 2 Ground Debris + Gently Drifting Windblown Sheet
        const px = bx + 110;
        const py = curbY + 34 + (Math.abs(idx * 37) % 42);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(((idx * 19) % 7 - 3) * 0.14);
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-18, -5); ctx.lineTo(14, -7); ctx.lineTo(19, 6); ctx.lineTo(-14, 8);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.fillRect(-11, -3, 18, 2.2);
        ctx.fillRect(-10, 1.5, 13, 2.0);
        if (Math.abs(idx) % 2 === 0) {
          ctx.fillStyle = 'rgba(185, 28, 28, 0.72)';
          ctx.beginPath(); ctx.ellipse(7, 2, 5.5, 3.0, 0.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    },

    _drawForegroundParallax(ctx, w, h, scrollX, biomeKey, isTrainMode) {
      if (global.ArtQuality?.get().fgParallax === false) return;
      // Crisp 1.28x Comic 2.5D Foreground Depth Layer (passing low rubble/barricade silhouettes & overhead tunnel/girder accents — never obscures combat!)
      ctx.save();
      const bk = biomeKey || 'suburbs';
      const isIndoor = !!(bk === 'industrial' || bk === 'subway' || bk === 'highway' || bk === 'factory' || bk === 'slaughter' || bk === 'reactor' || isTrainMode);

      // 1. Subtle 1.28x Bottom Foreground Comic Silhouettes (broken curb chunks, sandbags, rebar, cables)
      const step = 540;
      const off = -((scrollX % step) + step) % step;
      ctx.fillStyle = 'rgba(6, 8, 14, 0.78)';
      ctx.strokeStyle = 'rgba(2, 4, 8, 0.92)';
      ctx.lineWidth = 2.5;
      for (let x = off - step, k = Math.floor(scrollX / step) - 1; x < w + step; x += step, k++) {
        ctx.beginPath();
        if (k % 2 === 0) {
          // Low comic sandbag / broken asphalt slab cluster
          ctx.moveTo(x - 10, h + 2);
          ctx.lineTo(x + 12, h - 24);
          ctx.lineTo(x + 54, h - 28);
          ctx.lineTo(x + 92, h - 16);
          ctx.lineTo(x + 126, h + 2);
        } else {
          // Jagged concrete rubble + bent rebar silhouette
          ctx.moveTo(x, h + 2);
          ctx.lineTo(x + 22, h - 30);
          ctx.lineTo(x + 48, h - 18);
          ctx.lineTo(x + 76, h - 25);
          ctx.lineTo(x + 108, h + 2);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        if (isIndoor) {
          // A rim of reflected light on the nearest run of conduit.
          ctx.fillStyle='#06101b';
          ctx.fillRect(x+48,h-18,192,20);
          ctx.fillStyle='#344052';
          ctx.fillRect(x+48,h-16,192,2);
          for (let j=0;j<2;j++) {
            const u=x+62+j*146;
            ctx.fillStyle='#050912';ctx.fillRect(u,h-23,19,23);
            ctx.fillStyle='#273344';ctx.fillRect(u+2,h-21,14,4);
          }
          ctx.fillStyle='rgba(6, 8, 14, 0.78)';
        } else {
          ctx.strokeStyle='#060b16';ctx.lineWidth=4;
          ctx.beginPath();
          ctx.moveTo(x+42,h-12);ctx.lineTo(x+55,h-39);ctx.lineTo(x+74,h-43);
          ctx.moveTo(x+56,h-14);ctx.lineTo(x+68,h-28);
          ctx.stroke();
          ctx.lineWidth=2.5;ctx.strokeStyle='rgba(2, 4, 8, 0.92)';
        }
      }

      // 2. Overhead 1.28x Passing Ceiling Girders / Street Powerlines at very top edge (y = 0..26) for genuine 2.5D framing!
      const topStep = isTrainMode ? 460 : 680;
      const topOff = -(((scrollX * 1.06) % topStep) + topStep) % topStep;
      ctx.fillStyle = 'rgba(5, 7, 13, 0.72)';
      for (let tx = topOff - topStep; tx < w + topStep; tx += topStep) {
        if (isIndoor) {
          // Passing steel ceiling beam / tunnel rib bracket at top edge
          ctx.fillRect(tx, 0, 34, 28);
          ctx.beginPath();
          ctx.moveTo(tx - 24, 0); ctx.lineTo(tx + 58, 0); ctx.lineTo(tx + 34, 18); ctx.lineTo(tx, 18);
          ctx.closePath();
          ctx.fill();
        } else {
          // Subtle sagging street utility cable & pole crossarm tip at top sky margin
          ctx.strokeStyle = 'rgba(8, 11, 18, 0.55)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(tx, 6);
          ctx.quadraticCurveTo(tx + topStep * 0.5, 22, tx + topStep, 6);
          ctx.stroke();
        }
      }
      ctx.restore();
    },

    _drawBlackoutShortCircuit(ctx, w, h, eng) {
      // Let the room fade into darkness. Short pulses stay local to each lamp.
      const rem = eng.blackoutFlickerTimer || 0;
      const prog = Math.max(0, Math.min(1, 1 - rem / 1.85));
      const t = eng.time || 0;
      const reduced = !!global.VfxSystem?.reduced;
      ctx.save();
      const dimAlpha = 0.72 * prog * prog * (3 - 2 * prog);
      ctx.fillStyle = 'rgba(4, 7, 16, ' + dimAlpha.toFixed(3) + ')';
      ctx.fillRect(0, 0, w, h);

      // Each lamp loses power at a different point in the countdown.
      for (let i = 0; i < 3; i++) {
        const lx = w * (0.20 + i * 0.30);
        const ly = 44;
        const life = 0.62 + i * 0.15 - prog;
        const thisOn = !reduced && life > 0 && Math.sin(life * 18 + i) > -0.5;
        // Lamp housing
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#05070c';
        ctx.lineWidth = 2.5;
        ctx.fillRect(lx - 38, ly - 10, 76, 14);
        ctx.strokeRect(lx - 38, ly - 10, 76, 14);
        // Bulb tube
        ctx.fillStyle = thisOn ? '#fef9c3' : '#334155';
        ctx.fillRect(lx - 30, ly + 2, 60, 6);

        if (thisOn) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const lg = ctx.createRadialGradient(lx, ly + 8, 4, lx, ly + 8, 125);
          lg.addColorStop(0, 'rgba(254, 249, 195, 0.85)');
          lg.addColorStop(0.45, 'rgba(56, 189, 248, 0.35)');
          lg.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = lg;
          ctx.beginPath(); ctx.arc(lx, ly + 8, 125, 0, Math.PI * 2); ctx.fill();

          // Jagged short-circuit electric arcs snapping off the fixture!
          ctx.strokeStyle = i % 2 === 0 ? '#fde047' : '#67e8f9';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          for (let a = -1; a <= 1; a += 2) {
            ctx.moveTo(lx + a * 18, ly + 5);
            ctx.lineTo(lx + a * (28 + Math.sin(t * 70 + i) * 10), ly + 20);
            ctx.lineTo(lx + a * 16, ly + 34);
          }
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.restore();
    },

    _drawEvacBeacon(ctx, x, laneTop, laneBottom, time) {
      const eng = global.GameEngine;
      const distance = Math.abs((eng.player?.x ?? x-400)-x);
      const open = Math.max(0, Math.min(1, (320 - distance) / 201));
      const day=String(eng.dayConfig?.day || 1).padStart(2,'0');
      const ru=global.I18n.getLang()==='ru';
      const label = ru ? 'КПП ' + day + '   /   ВЫХОД →' : 'GATE ' + day + '   /   EXIT →';
      const t=time||0, ink='#0b101e', frame='#485262', lamp='#ffc56a';
      const shade=(sx,sy,w,h,opacity)=>{
        ctx.fillStyle='rgba(6,9,17,'+opacity+')';
        ctx.beginPath();ctx.ellipse(sx,sy,w,h,0,0,2*Math.PI);ctx.fill();
      };
      // Repeated hazard stripes use scalar coordinates to avoid allocating
      // five short-lived arrays for each quadrilateral in every frame.
      const finishPoly=(fill,line,width)=>{
        ctx.closePath();
        ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=line;ctx.lineWidth=width;ctx.stroke();
      };
      const quad=(ax,ay,bx,by,cx,cy,dx,dy,fill,line,width)=>{
        ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.lineTo(cx,cy);ctx.lineTo(dx,dy);
        finishPoly(fill,line,width);
      };
      const stroke=(x,y,x2,y2,c,w)=>{
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);
        ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
      };
      const aura=(x,y,size,color,alpha)=>{
        ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=alpha;
        const g=ctx.createRadialGradient(x,y,0,x,y,size);
        g.addColorStop(0,color);g.addColorStop(1,color+'00');
        ctx.fillStyle=g;ctx.fillRect(x-size,y-size,size*2,size*2);ctx.restore();
      };
      ctx.save();
      ctx.translate(x,(laneTop+laneBottom)*.5);
      ctx.scale(.88,.88);ctx.translate(-741,-388);
      function r(x,y,w,h,bg,line=ink,wid=2){
      ctx.fillStyle=bg;ctx.fillRect(x,y,w,h);
      if(line){ctx.strokeStyle=line;ctx.lineWidth=wid;ctx.strokeRect(x,y,w,h)}
      }
      ctx.save();
      shade(779,380,229,29,.797);
      ctx.globalAlpha=.79;
      ctx.beginPath();ctx.moveTo(534,402);ctx.lineTo(548,394);ctx.lineTo(601,395);ctx.lineTo(614,401);ctx.lineTo(603,409);ctx.lineTo(584,409);ctx.lineTo(595,402);ctx.lineTo(550,403);ctx.lineTo(542,410);ctx.lineTo(527,409);
      finishPoly('#ba975d','#482f26',1.8);
      for(let i=0;i<5;i++)quad(657+i*33,373,679+i*33,373,667+i*33,383,645+i*33,383,i%2?'#b49652':'#c6af78',ink,1.2);
      ctx.globalAlpha=1;
      quad(625,365,824,365,898,393,698,392,'#19212d',ink,2.52);
      r(628,154,229,218,'#414450',ink,4);
      r(650,174,183,187,'#141b25',ink,3.75);
      const door=ctx.createLinearGradient(650,0,833,0);door.addColorStop(0,'#2d4250');door.addColorStop(.4,'#121e29');door.addColorStop(1,'#080d17');
      r(652,179,179,180,door,null);
      for(let j=0;j<4;j++)stroke(653+j*42,179,653+j*42,356,'#131d29',2);
      for(let j=0;j<2;j++){stroke(659+j*159,193,659+j*159,338,'#8f794b',3);stroke(661+j*159,202,661+j*159,271,'#ffb553',1.66)}
      ctx.save();ctx.beginPath();ctx.rect(649,171,184,193);ctx.clip();ctx.translate(0,-178*open);
      for(let k=0;k<14;k++){r(648,167+14*k,188,14,k%3===0?'#384353':'#343e4c','#161f2b',1.39);stroke(651,169+14*k,831,169+14*k,'#586273',1.12)}
      ctx.font='bold 59px Oswald, sans-serif';ctx.fillStyle='#93866e';ctx.textAlign='center';ctx.fillText(day,739,292);
      for(let i=0;i<10;i++)quad(648+i*20,361,658+i*20,361,650+i*20,346,640+i*20,346,'#c09853',ink,1.206);
      ctx.restore();
      for(let x of [627,829]){
      r(x,153,25,216,'#404a57',ink,2.5);
      r(x+4,165,5,199,'#5a6674',null);r(x-4,328,33,45,'#282f3e',ink,2.4);
      for(let i=0;i<4;i++){r(x+1,231+i*16,22,10,'#191d27',null);quad(x+2,239+16*i,x+10,239+16*i,x+21,232+16*i,x+13,232+16*i,'#ba8843')}
      }
      r(616,143,249,41,'#292e37',ink,3.71);
      r(623,149,234,28,'#192330','#906f41',1.55);
      ctx.fillStyle='#ffd589';ctx.font='bold 21px Oswald, sans-serif';ctx.textAlign='center';ctx.fillText(label,741,171,211);
      r(611,135,260,11,frame,ink,2);
      for(let x of [642,841]){
      let shade=lamp;
      r(x-5,122,10,13,shade,ink,2.43);r(x-9,131,18,4,ink,null);
      aura(x,127,45,shade,.5+.25*Math.sin(8.94*t+x))
      }
      const beacon='#ffb548';
      for(let i of [605,857]){
      shade(i,391,29,6,.82);
      r(i-5,344,10,48,'#292e33',ink,2);r(i-7,339,14,9,beacon,ink,2.2);r(i-9,388,18,5,frame,ink);
      aura(i,343,34,beacon,.384)
      }

      ctx.restore();
      ctx.restore();
    },

    _drawBlackoutFlashlight(ctx, w, h, eng) {
      const p = eng.player;
      if (!p || w <= 0 || h <= 0) return;
      if (!this._darkCanvas) {
        this._darkCanvas = document.createElement('canvas');
        this._darkCtx = this._darkCanvas.getContext('2d');
      }
      // Low-resolution offscreen lighting mask (8x faster fill-rate on mobile GPUs with soft penumbra!)
      const isMob = !!(
        global.__IS_MOBILE_DEVICE__ ||
        (typeof location !== 'undefined' && /[?&]mobile=1\b/.test(location.search)) ||
        (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice())
      );
      // Only the soft mask changes resolution. The beam and lens stay sharp.
      const quality = global.ArtQuality?.get().id;
      const scale = quality === 'low' ? (isMob ? 0.25 : 0.30)
        : quality === 'medium' ? (isMob ? 0.30 : 0.40)
        : (isMob ? 0.35 : 0.50);
      const cw = Math.max(1, Math.ceil(w * scale));
      const ch = Math.max(1, Math.ceil(h * scale));
      if (this._darkCanvas.width !== cw || this._darkCanvas.height !== ch) {
        this._darkCanvas.width = cw;
        this._darkCanvas.height = ch;
      }
      const dc = this._darkCtx;
      const fade = eng.blackoutTimer < 9000 ? Math.min(1, eng.blackoutTimer / 1.0) : 1;
      const isArtTest = eng.biomeKey === 'art_test';
      const darkAlpha = (isArtTest ? 0.64 : 0.89) * fade;

      dc.setTransform(cw / w, 0, 0, ch / h, 0, 0);
      dc.globalCompositeOperation = 'source-over';
      dc.clearRect(0, 0, w, h);
      dc.fillStyle = 'rgba(4, 7, 16, ' + darkAlpha.toFixed(3) + ')';
      dc.fillRect(0, 0, w, h);

      const dir = p.facing || 1;
      const px = p.x - eng.cameraX;
      const py = p.y - (p.jumpZ || 0);
      const fl = this.getHeroFlashlightOrigin ? this.getHeroFlashlightOrigin(eng) : null;
      const beamX = fl ? (fl.screenX + dir * 2) : (px + dir * (p.inMech ? 74 : 56));
      const beamY = fl ? fl.screenY : (py - (p.inMech ? 208 : 112));
      const beamLen = Math.max(820, Math.round(w * 0.72));

      dc.globalCompositeOperation = 'destination-out';

      const isMeleeAura = !!(fl && fl.mount === 'melee_aura');
      if (isMeleeAura) {
        // Melee in Blackout: NO ugly forehead headlamp! Soft warm belt-lantern / blade-glow pool + bright steel slash glint!
        const slashBoost = (p.meleeSwing || 0) > 0 ? Math.sin(Math.min(1, p.meleeSwing) * Math.PI) : 0;
        const cx = px + dir * (72 + slashBoost * 68);
        const cy = py - 102;
        const rx = 285 + slashBoost * 130;
        const ry = 210 + slashBoost * 75;
        dc.save();
        dc.translate(cx, cy);
        dc.scale(1, ry / rx);
        const mG = dc.createRadialGradient(0, 0, 28, 0, 0, rx);
        mG.addColorStop(0, 'rgba(0,0,0,0.96)');
        mG.addColorStop(0.58, 'rgba(0,0,0,0.74)');
        mG.addColorStop(0.84, 'rgba(0,0,0,0.28)');
        mG.addColorStop(1, 'rgba(0,0,0,0)');
        dc.fillStyle = mG;
        dc.beginPath();
        dc.arc(0, 0, rx, 0, Math.PI * 2);
        dc.fill();
        dc.restore();
      } else {
        global.NightPass.beam(dc,eng,beamX,beamY,dir,beamLen,1);
      }
      global.NightPass.cut(dc,eng,beamX,beamY);

      // 3. Carve turret & convoy van lights if present
      if (eng.convoyVan) {
        const vx = eng.convoyVan.x - eng.cameraX + 246;
        const vy = eng.convoyVan.y - 106;
        const vg = dc.createLinearGradient(vx, vy, vx + 460, vy);
        vg.addColorStop(0, 'rgba(0,0,0,0.94)');
        vg.addColorStop(1, 'rgba(0,0,0,0)');
        dc.fillStyle = vg;
        dc.beginPath();
        dc.moveTo(vx, vy - 28);
        dc.lineTo(vx + 460, vy - 145);
        dc.lineTo(vx + 460, vy + 115);
        dc.lineTo(vx, vy + 28);
        dc.closePath();
        dc.fill();
      }
      for (let ti = 0; ti < eng.turrets.length; ti++) {
        const tx = eng.turrets[ti].x - eng.cameraX;
        const ty = eng.turrets[ti].y - 68;
        if (tx < -130 || tx > w + 130) continue;
        const tg = dc.createRadialGradient(tx, ty, 10, tx, ty, 130);
        tg.addColorStop(0, 'rgba(0,0,0,0.88)');
        tg.addColorStop(1, 'rgba(0,0,0,0)');
        dc.fillStyle = tg;
        dc.beginPath();
        dc.arc(tx, ty, 130, 0, Math.PI * 2);
        dc.fill();
      }
      // In Art_Test_Location & Remastered Campaign, let warm wall lanterns & gunfire flashes carve real light pools through darkness!
      const lampSrc = isArtTest
        ? (global.ArtTestLocation && global.ArtTestLocation._lampsCache)
        : ((global.ArtRemaster && global.ArtRemaster.isActive(eng)) ? global.ArtRemaster._lampsCache : null);
      if (lampSrc) {
        for (let li = 0; li < lampSrc.length; li++) {
          const lm = lampSrc[li];
          if (!lm || lm.intensity <= 0) continue;
          const lx = lm.x - eng.cameraX;
          const ly = lm.y;
          const lr = Math.max(160, (lm.radius || 460) * (isArtTest ? 0.62 : 0.42));
          if (lx < -lr || lx > w + lr) continue;
          const lg = dc.createRadialGradient(lx, ly, 16, lx, ly, lr);
          lg.addColorStop(0, isArtTest ? 'rgba(0,0,0,0.92)' : 'rgba(0,0,0,0.68)');
          lg.addColorStop(0.55, isArtTest ? 'rgba(0,0,0,0.52)' : 'rgba(0,0,0,0.34)');
          lg.addColorStop(1, 'rgba(0,0,0,0)');
          dc.fillStyle = lg;
          dc.beginPath();
          dc.arc(lx, ly, lr, 0, Math.PI * 2);
          dc.fill();
        }
        const mFloor = isArtTest
          ? (global.ArtTestLocation ? global.ArtTestLocation._muzzleFlashFloor : 0)
          : (global.ArtRemaster ? global.ArtRemaster._muzzleFloor : 0);
        if (mFloor > 0.05) {
          const mx = (isArtTest ? global.ArtTestLocation._muzzleWorldX : global.ArtRemaster._muzzleX) - eng.cameraX;
          const my = isArtTest ? global.ArtTestLocation._muzzleWorldY : global.ArtRemaster._muzzleY;
          const mr = 220 + mFloor * 130;
          const mg = dc.createRadialGradient(mx, my, 12, mx, my, mr);
          mg.addColorStop(0, 'rgba(0,0,0,0.92)');
          mg.addColorStop(1, 'rgba(0,0,0,0)');
          dc.fillStyle = mg;
          dc.beginPath();
          dc.arc(mx, my, mr, 0, Math.PI * 2);
          dc.fill();
        }
      }

      ctx.save();
      ctx.drawImage(this._darkCanvas, 0, 0, cw, ch, 0, 0, w, h);

      // Volumetric lighting pass: firearm rail beam OR subtle ambient blade/belt-flare glow for melee!
      ctx.globalCompositeOperation = 'lighter';
      if (isMeleeAura) {
        const slashBoost = (p.meleeSwing || 0) > 0 ? Math.sin(Math.min(1, p.meleeSwing) * Math.PI) : 0;
        const gx = px + dir * (48 + slashBoost * 58);
        const gy = py - 98;
        const gr = 175 + slashBoost * 95;
        const colCore = fl.isLightsaber
          ? ('rgba(56, 189, 248, ' + ((0.22 + slashBoost * 0.24) * fade).toFixed(3) + ')')
          : ('rgba(253, 224, 155, ' + ((0.14 + slashBoost * 0.20) * fade).toFixed(3) + ')');
        const colMid = fl.isLightsaber
          ? ('rgba(14, 165, 233, ' + ((0.08 + slashBoost * 0.12) * fade).toFixed(3) + ')')
          : ('rgba(251, 146, 60, ' + ((0.05 + slashBoost * 0.08) * fade).toFixed(3) + ')');
        const mg = ctx.createRadialGradient(gx, gy, 8, gx, gy, gr);
        mg.addColorStop(0, colCore);
        mg.addColorStop(0.55, colMid);
        mg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(gx, gy, gr, 0, Math.PI * 2);
        ctx.fill();
      } else {
        global.NightPass.beam(ctx,eng,beamX,beamY,dir,beamLen,.17*fade);

        const lensG = ctx.createRadialGradient(beamX, beamY, 1.5, beamX, beamY, 18);
        lensG.addColorStop(0, 'rgba(255, 255, 255, ' + (0.92 * fade).toFixed(3) + ')');
        lensG.addColorStop(0.5, 'rgba(254, 240, 138, ' + (0.42 * fade).toFixed(3) + ')');
        lensG.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = lensG;
        ctx.beginPath();
        ctx.arc(beamX, beamY, 18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      if(eng.night?.high)global.ClimberPass.eyes(ctx,eng,eng.night.high,beamX,beamY,fade);
      if (eng.night?.flare) global.NightPass.flare(ctx,eng);
    },

    _drawWeather(ctx, w, h, time, rain, embers) {
      if (!this._ambientParticles || (!rain && !embers)) return;
      const isMob = !!(
        global.__IS_MOBILE_DEVICE__ ||
        (typeof location !== 'undefined' && /[?&]mobile=1\b/.test(location.search)) ||
        (global.YandexSDK && global.YandexSDK.isMobileDevice && global.YandexSDK.isMobileDevice())
      );
      const density = global.ArtQuality?.get().particleScale ?? 1;
      ctx.save();
      if (rain) {
        // Batched single-draw-call rain pass (1 stroke() instead of 45 separate stroke() calls per frame!)
        ctx.strokeStyle = 'rgba(180, 215, 255, 0.22)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        const step = isMob ? 2 : 1;
        const limit = Math.round(this._ambientParticles.length * density);
        for (let i = 0; i < limit; i += step) {
          const p = this._ambientParticles[i];
          const x = ((p.rx * w - time * 180 * p.spd) % w + w) % w;
          const y = ((p.ry * h + time * 680 * p.spd) % h);
          ctx.moveTo(x, y);
          ctx.lineTo(x - 6, y + 18);
        }
        ctx.stroke();
      }
      if (embers) {
        // Batched single-draw-call ember pass (1 fill() instead of 24 separate fill() calls!)
        if (!isMob) ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(255, 172, 87, 0.56)';
        ctx.beginPath();
        const cnt = Math.round((isMob ? 12 : 24) * density);
        for (let i = 0; i < cnt; i++) {
          const p = this._ambientParticles[i];
          const x = ((p.rx * w + Math.sin(time * 1.4 + p.phase) * 40 + time * 26 * p.spd) % w + w) % w;
          const y = ((p.ry * h - time * 42 * p.spd) % h + h) % h;
          const r = Math.min(1.05, p.size * .32);
          ctx.moveTo(x - r, y);
          ctx.lineTo(x + r * .8, y - 2.4 * r);
          ctx.lineTo(x + r, y);
          ctx.lineTo(x - r * 2, y + r * 2);
          ctx.closePath();
        }
        ctx.fill();
      }
      ctx.restore();
    },

    _drawTouchThreat(ctx, x, y, side, count, scale) {
      if (!count) return;
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(scale,scale);
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.lineTo(9*side,-11);
      ctx.lineTo(35*side,-11);
      ctx.lineTo(35*side,11);
      ctx.lineTo(9*side,11);
      ctx.closePath();
      ctx.fillStyle = '#09111ce8';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.lineTo(10*side,-10);
      ctx.lineTo(10*side,10);
      ctx.closePath();
      ctx.fillStyle = '#ff644d';
      ctx.fill();
      ctx.fillStyle = '#fff4df';
      ctx.font = '800 12px Golos, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(count,22*side,4);
      ctx.restore();
    },

    _drawEdgeIndicators(ctx, w, eng) {
      let leftCount = 0;
      let rightCount = 0;
      for (let i = 0; i < eng.zombies.length; i++) {
        const z = eng.zombies[i];
        if (z._dead || z.hp<=0) continue;
        if (z.x < eng.cameraX + 10) leftCount++;
        else if (z.x > eng.cameraX + w - 10) rightCount++;
      }
      if(!leftCount&&!rightCount)return;
      const y = (eng.laneTop + eng.laneBottom) * 0.5 - 30;
      ctx.save();
      ctx.font = '900 15px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      if (eng.touchLayout) {
        const {left,right,scale,textTop,bottom} = eng.touchLayout;
        // Keep both arrows outside the HUD and above the thumb row. On
        // narrow screens an incoming runner can fill the whole edge, so
        // reserve the same headroom for its face as for the near walker.
        const layered=eng.fieldKit&&global.PropsSystem;
        const effects=layered&&(layered.shieldTimer>0||layered.dmgBoostTimer>0||
          layered.speedTimer>0||eng.player.overdriveTimer>0);
        const short=eng.viewHeight/scale <= 265;
        const margin=short?37:effects?90:62;
        const freeTop = (textTop || 0) + margin*scale;
        const freeEnd = eng.viewHeight - (bottom || 0) - 13*scale;
        const aboveHeads=eng.groundY-189-13*scale;
        // If the badges and the skyline won't fit together on a short
        // display, align the cue with the legs, below the weapon line.
        const lane=aboveHeads>=freeTop ? aboveHeads : eng.groundY-37;
        const top=Math.min(freeEnd,Math.max(freeTop,lane));
        this._drawTouchThreat(ctx,left,top,1,leftCount,scale);
        this._drawTouchThreat(ctx,w-right,top,-1,rightCount,scale);
      } else if (leftCount > 0) {
        ctx.fillStyle = 'rgba(230, 57, 70, 0.92)';
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(10, y);
        ctx.lineTo(28, y - 14);
        ctx.lineTo(28, y + 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.fillText(leftCount, 40, y + 5);
      }
      if (!eng.touchLayout && rightCount > 0) {
        ctx.fillStyle = 'rgba(230, 57, 70, 0.92)';
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(w - 10, y);
        ctx.lineTo(w - 28, y - 14);
        ctx.lineTo(w - 28, y + 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.fillText(rightCount, w - 40, y + 5);
      }
      // Distance and destination are already on the HUD. A stranded
      // player without a nearby threat gets a little directional nudge.
      if(eng.dayConfig?.type==='reach' && !eng.route?.posts?.current && eng.player &&
         eng.player.x<eng.evacX-w*.56 && Math.abs(eng.player.vx)<8 && !eng.player.reloading &&
         !eng.zombies.some(z=>Math.abs(z.x-eng.player.x)<w*.41)){
        eng._idleArrowAt ??= eng.time+1.6;
        if(eng.time>=eng._idleArrowAt){
          const t=eng.time-eng._idleArrowAt;
          const phase=(t%2.1)/2.1;
          ctx.save();
          ctx.translate(w-80+phase*29,eng.viewHeight*.43);
          ctx.lineWidth=4;ctx.lineJoin='round';ctx.lineCap='round';
          ctx.globalAlpha=Math.min(1,phase*9,(1-phase)*6);
          ctx.shadowColor='#080c18';ctx.shadowBlur=3;
          for(let i=0;i<2;i++){
            ctx.strokeStyle=i?'#ffdb68':'#ffce658a';
            ctx.beginPath();ctx.moveTo(i*15,-11);
            ctx.lineTo(i*15+11,0);ctx.lineTo(i*15,11);ctx.stroke();
          }
          ctx.restore();
        }
      } else eng._idleArrowAt=null;
      ctx.restore();
    }
  });
})(window);
