(function (global) {
  'use strict';

  // Renderer Module 3/5: Heroes, Zombies, Companions, Destructible Props, Vehicles & 2D Combat Overlays
  const GameRenderer = global.GameRenderer = global.GameRenderer || {};
  const signals = global.CombatSignals;
  Object.assign(GameRenderer, {
    _getSoftShadowSprite() {
      if (this._softShadowCanvas) return this._softShadowCanvas;
      const c = document.createElement('canvas');
      c.width = 128; c.height = 48;
      const g = c.getContext('2d');
      g.save();
      g.translate(64, 24);
      g.scale(1, 0.375);
      const gr = g.createRadialGradient(0, 0, 4, 0, 0, 62);
      gr.addColorStop(0, 'rgba(3, 5, 11, 0.88)');
      gr.addColorStop(0.42, 'rgba(4, 7, 15, 0.62)');
      gr.addColorStop(0.76, 'rgba(6, 10, 20, 0.24)');
      gr.addColorStop(1, 'rgba(6, 10, 20, 0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(0, 0, 62, 0, Math.PI * 2);
      g.fill();
      g.restore();
      this._softShadowCanvas = c;
      return c;
    },

    _drawShadow(ctx, x, y, rx, feet=false) {
      const eng = global.GameEngine;
      const isArtSh = !!(eng && (eng.biomeKey === 'art_test' || (global.ArtRemaster && global.ArtRemaster.isActive(eng))));
      if (isArtSh) {
        const spr = this._getSoftShadowSprite();
        const ry = rx * 0.34;
        // Subtle directional elongation away from the nearest warm orange wall lantern!
        let castOffX = 0;
        const lms = (eng.biomeKey === 'art_test' && global.ArtTestLocation)
          ? global.ArtTestLocation._lampsCache
          : (global.ArtRemaster ? global.ArtRemaster._lampsCache : null);
        if(lms){
          let total=.38;
          for(const l of lms){
            const d=(x-l.x)/480;
            if(Math.abs(d)>=1||l.intensity<=0)continue;
            const k=l.intensity*(1-d*d)**2;
            castOffX+=d*29*k;
            total+=k;
          }
          castOffX/=total;
        }
        // Layer 1: Soft elongated ambient + directional lantern cast shadow (flat & subtle so wet reflections shine!)
        const previousAlpha = ctx.globalAlpha;
        ctx.globalAlpha = 0.68;
        ctx.drawImage(spr, x + castOffX - rx * 1.24, y - ry * 0.85, rx * 2.48, ry * 1.72);
        ctx.globalAlpha = previousAlpha;
        if(feet)return;
        // Ambient contact for props and rig types without independent boots.
        ctx.fillStyle = 'rgba(2, 4, 9, 0.36)';
        ctx.beginPath();
        ctx.ellipse(x, y - 1, rx * 0.62, ry * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.ellipse(x, y, rx, rx * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
    },

    _drawSpriteGrounded(ctx, img, x, y, targetH, flipX, tiltRad, sx, sy) {
      if (!img || !img.width) return;
      const ratio = img.width / img.height;
      const dh = targetH;
      const dw = dh * ratio;
      ctx.save();
      ctx.translate(x, y);
      if (tiltRad) ctx.rotate(tiltRad);
      ctx.scale(flipX * (sx || 1), sy || 1);
      ctx.drawImage(img, -dw * 0.5, -dh, dw, dh);
      ctx.restore();
    },

    _drawPlayer(ctx, p, eng) {
      const jumpOff = p.jumpZ || 0;
      if(eng.dashGhosts.length) {
        ctx.save();
        ctx.globalCompositeOperation='lighter';
        for(const g of eng.dashGhosts) {
          ctx.save();ctx.translate(g.x,g.y);
          const fraction=g.alpha/.75;
          const distance=Math.abs(p.x-g.x);
          if(g.paint && distance>8) {
            ctx.save();ctx.scale(g.facing,1);
            ctx.globalAlpha=fraction*.33*Math.min(1,distance/35);
            ctx.drawImage(g.paint,-72,-181);ctx.restore();
          }
          ctx.scale(g.dir,1);
          // Keep the arc ends attached to the scarf, the near wrist and boot.
          for(let i=0;i<3;i++) {
            const y=-111+i*39+Math.sin(g.x*.058+i*3)*6;
            const len=27+Math.min(49,distance*.53)+i*4;
            ctx.globalAlpha=fraction*(i===0?.8:.55);
            ctx.fillStyle=i===0?'#e77b5e':'#8bdcea';
            ctx.beginPath();ctx.moveTo(-len,y+7);
            ctx.quadraticCurveTo(-14,y-2,14,y);
            ctx.quadraticCurveTo(-11,y+2.6,-len,y+7);ctx.fill();
          }
          ctx.restore();
        }
        ctx.restore();
      }

      const moving = Math.abs(p.vx) > 15 && jumpOff === 0;
      const stridePhase = p.animTime * 13;
      const stride = moving ? Math.sin(stridePhase) : 0;
      const tilt = p.dashTimer > 0 ? (-p.dashDir * 0.14) : (moving ? stride * 0.05 : 0);

      // Ground contact shadow (shrinks dynamically during aerial Katana X-Cross leap!)
      let meleeHopPx = 0;
      if (p.meleeStyleIdx === 3 && p.meleeSwing > 0) {
        const tn = 1 - p.meleeSwing;
        if (tn >= 0.06 && tn <= 0.78) meleeHopPx = Math.sin(((tn - 0.06) / 0.72) * Math.PI) * 52;
      }
      const shadowScale = Math.max(0.45, 1 - (jumpOff + meleeHopPx) / 260);
      this._drawShadow(ctx, p.x, p.y + 1, 46 * shadowScale,!!p._alexMotion);

      const activeW = global.GameData.WEAPON_MAP[p.activeWeaponId];
      const spriteH = 212;
      const blink = p.invuln > 0 && p.dashTimer <= 0 && Math.floor(eng.time * 24) % 2 === 0;

      const sq = p.landSquash || 0;
      const dashStretch = p.dashTimer > 0 ? 0.08 : 0;
      const squashX = 1 + sq * 0.14 + dashStretch;
      const squashY = 1 - sq * 0.14 - dashStretch * 0.7;
      const wPose = !activeW ? null
        : (activeW.meleeStyle === 'chainsaw' ? 'chainsaw'
          : ((activeW.meleeStyle === 'katana' || activeW.meleeStyle === 'lightsaber') ? 'katana'
            : ((activeW.id === 'minigun' || activeW.isRocket || activeW.isPlasma || activeW.isRailgun) ? 'heavy' : null)));

      ctx.save();
      if (blink) ctx.globalAlpha = 0.58;
      if (global.ZDPuppet) {
        const survId = global.SaveManager ? global.SaveManager.state.selectedSurvivor : 'alex';
        const pose=global.ZDPuppet.queueHero(survId, {
          x: p.x, y: p.y - jumpOff, height: spriteH, flipX: p.facing,
          moving: moving, moveBlend: p._moveBlend, airBlend: p._airBlend, leanBlend: p._leanBlend,
          animDir: p.animDir || 1, jumpZ: jumpOff,
          stridePhase: stridePhase, recoil: p.recoilOffset || 0,
          squashX: squashX, squashY: squashY, tilt: tilt,
          weaponPose: wPose, player: p, hurt: eng.hurtFlash > 0.2, time: eng.time
        });
        if(global.PropsSystem?.carryingBioCase)
          global.Drone.carry(ctx,p,pose,this.images.prop_bio_case,eng);
        global.GroundContact.alex(ctx,p,pose);
      }
      ctx.restore();
    },

    getHeroFlashlightOrigin(eng) {
      const p = eng && eng.player;
      if (!p) return null;
      const dir = p.facing || 1;
      const jumpOff = p.jumpZ || 0;
      const moving = Math.abs(p.vx) > 15 && jumpOff === 0;
      const stride = moving ? Math.sin(p.animTime * 13) : 0;
      const hop = moving ? Math.abs(stride) * (p.inMech ? 5 : 8) : Math.sin((eng.time || 0) * 3.2) * 1.8;
      const activeW = global.GameData.WEAPON_MAP[p.activeWeaponId];
      if (p.inMech) {
        const wx = p.x + dir * 74;
        const wy = p.y - jumpOff - 208 - hop;
        return { worldX: wx, worldY: wy, screenX: wx - eng.cameraX, screenY: wy, dir: dir, mount: 'mech' };
      }
      if (activeW && activeW.isMelee) {
        // NO ugly headlamp pod on hero's head! Melee uses subtle warm belt-lantern / lightsaber blade aura around chest!
        const wx = p.x + dir * 24;
        const wy = p.y - jumpOff - 96 - hop * 0.5;
        return {
          worldX: wx, worldY: wy, screenX: wx - eng.cameraX, screenY: wy, dir: dir,
          mount: 'melee_aura', isLightsaber: p.activeWeaponId === 'lightsaber'
        };
      }
      const sock = global.WeaponsArt ? global.WeaponsArt.getSocket(p.activeWeaponId) : { muzzleX: 84, muzzleY: -114 };
      const rawM3d = (global.SpineWebGL && global.SpineWebGL.ready && global.SpineWebGL.lastHeroMuzzle)
        ? global.SpineWebGL.lastHeroMuzzle
        : null;
      const m3d = (rawM3d && rawM3d.facing === dir && Math.abs((rawM3d.heroX || 0) - p.x) < 90) ? rawM3d : null;
      const tipX = m3d ? m3d.worldX : (p.x + dir * sock.muzzleX);
      const tipY = m3d ? m3d.worldY : (p.y - jumpOff + sock.muzzleY - 12 - hop);
      // Underbarrel Picatinny rail tactical flashlight sits right beneath the barrel muzzle!
      const wx = tipX - dir * 10;
      const wy = tipY + 6.5;
      return { worldX: wx, worldY: wy, screenX: wx - eng.cameraX, screenY: wy, dir: dir, mount: 'rail' };
    },

    _drawEntityOverlays(ctx, eng, camL, camR) {
      this._labelCount=0;
      const p = eng.player;
      const time = eng.time;
      // 1. Player Overlays ON TOP of 3D WebGL model (Winged Shield, Tactical Flashlight Unit, Muzzle Flash, Reload/Mech Bar!)
      if (p) {
        const jumpOff = p.jumpZ || 0;
        const moving = Math.abs(p.vx) > 15 && jumpOff === 0;
        const stride = moving ? Math.sin(p.animTime * 13) : 0;
        const hop = moving ? Math.abs(stride) * (p.inMech ? 5 : 8) : Math.sin(time * 3.2) * 1.8;
        const activeW = global.GameData.WEAPON_MAP[p.activeWeaponId];
        const sock = global.WeaponsArt ? global.WeaponsArt.getSocket(p.activeWeaponId) : { muzzleX: 84, muzzleY: -114 };
        const rawM3d = (!p.inMech && global.SpineWebGL && global.SpineWebGL.ready && global.SpineWebGL.lastHeroMuzzle)
          ? global.SpineWebGL.lastHeroMuzzle
          : null;
        const m3d = (rawM3d && rawM3d.facing === p.facing && Math.abs((rawM3d.heroX || 0) - p.x) < 90) ? rawM3d : null;
        const gunTipX = m3d ? m3d.worldX : (p.x + p.facing * sock.muzzleX);
        const gunTipY = m3d ? m3d.worldY : (p.y - jumpOff + sock.muzzleY - 12 - hop);
        const isRemHero = !!(global.ArtRemaster && global.ArtRemaster.isActive(eng));
        const spriteH = p.inMech ? 326 : (isRemHero ? 148 : 212);

        // Visible physical Tactical Flashlight unit ONLY on firearms / mech (NEVER an ugly headlamp on Katana/melee!)
        if (eng.blackoutTimer > 0) {
          const fl = this.getHeroFlashlightOrigin(eng);
          if (fl && fl.mount !== 'melee_aura') {
            ctx.save();
            ctx.translate(fl.worldX, fl.worldY);
            ctx.scale(fl.dir, 1);
            // Underbarrel tactical weapon-light cylinder + rail clamp + bezel
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-14, -6.5, 7, 3.5);
            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = '#05070c';
            ctx.lineWidth = 2.2;
            this._roundRectPath(ctx, -17, -4.2, 18, 8.4, 2.5);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#64748b';
            ctx.fillRect(-3, -4.6, 4.5, 9.2);
            // Glowing xenon emitter lens right at (0, 0) where the cone starts!
            ctx.fillStyle = '#fef9c3';
            ctx.beginPath();
            ctx.ellipse(1.8, 0, 2.6, 4.2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        // Pixel-exact laser sight ONLY on explicit laser/railgun weapons (NEVER on M4A1 or CheyTac Sniper!)
        if (!p.inMech && activeW && (activeW.hasLaser || activeW.isRailgun)) {
          ctx.save();
          let range=640;
          for(const z of eng.zombies){
            const d=(z.x-gunTipX)*p.facing;
            if(d>0 && d<range && !z._dead && (z.jumpZ||0)<64)range=d;
          }
          if(!p.reloading && !p.dashTimer && !p.muzzleFlash){
            const hue=activeW.isRailgun?'#47bafa':'#ff343c';
            const end=gunTipX+p.facing*range;
            const beam=ctx.createLinearGradient(gunTipX,gunTipY,end,gunTipY);
            beam.addColorStop(0,hue+'aa');beam.addColorStop(1,hue+(range<640?'66':'00'));
            ctx.strokeStyle=beam;
            ctx.lineWidth=1.5;
            ctx.beginPath();ctx.moveTo(gunTipX,gunTipY);ctx.lineTo(end,gunTipY);ctx.stroke();
            if(range<640){
              signals.glow(ctx,end,gunTipY,23,23,hue,.79);
              ctx.fillStyle='#fffbec';ctx.beginPath();ctx.arc(end,gunTipY,1.9,0,Math.PI*2);ctx.fill();
            }
          }
          ctx.restore();
        }

        if (global.PropsSystem && !p.inMech) {
          const field = global.PropsSystem.shieldTimer;
          const impact = Math.max(0,1-(time-(p.shieldHitAt??-1))/.24);
          if (field>0 || impact>0) {
            // The ring hugs the boots. Only the struck arc lights up around
            // Alex, leaving the enemy silhouette and the muzzle unobscured.
            ctx.save();ctx.translate(p.x,p.y-jumpOff);
            const fade=Math.min(1,field*1.35+.24)+.05*Math.sin(time*6);
            ctx.globalCompositeOperation='lighter';
            ctx.lineWidth=2;ctx.strokeStyle='#ffae30';
            ctx.globalAlpha=Math.min(.74,fade*.56+impact*.3);
            ctx.beginPath();ctx.ellipse(0,0,49,7,0,0,Math.PI*2);ctx.stroke();
            for(const sign of [-1,1]){
              const strike=sign===p.shieldHitDir?impact:0;
              const w=58+5*strike;
              ctx.globalAlpha=Math.min(.91,.32*fade+strike*.72);
              ctx.lineWidth=1.6+3*strike;
              ctx.beginPath();
              ctx.moveTo(sign*36,-129);
              ctx.quadraticCurveTo(sign*w*1.23,-84,sign*43,-35);ctx.stroke();
              if(strike>.01){
                ctx.globalAlpha=.46*strike;
                ctx.drawImage(this._getGlowSprite('255, 170, 45'),sign*50-22,-150,44,137);
              }
            }
            ctx.restore();
          }
          if (p.burnTimer > 0) {
            // Visible flickering comic flames on burning hero (from Exploder blast!)
            ctx.save();
            const fSpr = this._getGlowSprite ? this._getGlowSprite('249, 115, 22') : null;
            if (fSpr) {
              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = 0.25 + Math.sin(time * 24) * 0.08;
              ctx.drawImage(fSpr, p.x - 58, p.y - 156, 116, 132);
            }
            ctx.globalCompositeOperation = 'source-over';
            for (let fl = 0; fl < 3; fl++) {
              const fx = p.x + (fl - 1) * 18 + Math.sin(time * 20 + fl * 2.1) * 4;
              const fy = p.y - 46 - fl * 18;
              const fh = 24 + Math.sin(time * 26 + fl * 1.7) * 8;
              ctx.fillStyle = '#f97316';
              ctx.strokeStyle = '#07090d';
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.moveTo(fx - 8, fy);
              ctx.quadraticCurveTo(fx - 10, fy - fh * 0.6, fx, fy - fh);
              ctx.quadraticCurveTo(fx + 10, fy - fh * 0.6, fx + 8, fy);
              ctx.closePath();
              ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#fef08a';
              ctx.beginPath();
              ctx.arc(fx, fy - fh * 0.35, 3.8, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
          if (p.screamerPullTimer > 0 && p.screamerPullSource) {
            signals.pull(ctx,p.screamerPullSource,p,time);
          }
          if (p.hookPullTimer > 0 && p.hookPullSource) {
            const hSrc = p.hookPullSource;
            ctx.save();
            const hx1 = hSrc.toolTip?.x ?? hSrc.x + hSrc.facing * 42;
            const hy1 = hSrc.toolTip?.y ?? hSrc.y - (hSrc.height || 300) * 0.45;
            const hx2 = p.x, hy2 = p.y - 102;
            signals.cable(ctx,hx1,hy1,hx2,hy2);
            ctx.restore();
          }
        }

        if (!p.inMech && activeW && !activeW.isMelee && !activeW.isCryo && (p.barrelHeat || 0) > 0.26) {
          // Subtle physical red-orange hot barrel tip glow via cached sprite (0 gradient allocs!)
          const heatFrac = Math.min(1, ((p.barrelHeat || 0) - 0.26) / 0.74);
          const hr = 9 + heatFrac * 9;
          const hSpr = this._getGlowSprite ? this._getGlowSprite('251, 146, 60') : null;
          if (hSpr) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = heatFrac * 0.62;
            ctx.drawImage(hSpr, gunTipX - hr, gunTipY - hr, hr * 2, hr * 2);
            ctx.restore();
          }
        }

        if (p.muzzleFlash > 0 && (p.inMech || (!activeW?.isMelee && p.activeWeaponId !== 'crossbow'))) {
          const mx = p.inMech ? p.x + p.facing * 144 : gunTipX;
          const my = p.inMech ? p.y - jumpOff - 134 - hop : gunTipY;
          const id = p.inMech ? 'mech' : p.activeWeaponId;
          const cold = !p.inMech && (activeW?.category === 'ENERGY' || activeW?.isCryo);
          const stream = id === 'flamer' || id === 'cryo';
          const scatter = activeW?.category === 'SHOTGUN';
          const fast = activeW?.category === 'SMG' || id === 'minigun';
          const gold = id==='deagle'&&p._lastVolley?.heavyRound;
          const reduced = global.VfxSystem.reduced;
          const life = Math.min(1, p.muzzleFlash / (stream ? .04 : p.inMech ? .06 : .075));
          const age = 1 - life;
          const plasma = id === 'plasma';
          const sprite = this._getGlowSprite?.(plasma ? '212, 85, 247' : cold ? '56, 200, 255' : '255, 168, 48');
          // Keep the hit visible even if a runner has crossed the barrel.
          let room = 96;
          if (!p.inMech) {
            for (let i = 0; i < eng.zombies.length; i++) {
              const z = eng.zombies[i];
              if ((z.x - p.x) * p.facing <= 0) continue;
              room = Math.min(room, (z.x - mx) * p.facing - z.width * .45);
              if (room <= 10) break;
            }
          }
          const clear = Math.max(.3, Math.min(1, room / 55));
          ctx.save();
          ctx.translate(mx, my);
          ctx.scale(p.facing, 1);
          if (m3d?.pitch != null) ctx.rotate(m3d.pitch);
          else if (!p.inMech && p._lowAim && global.AlexMotion) ctx.rotate(global.AlexMotion.lowAim(p, id));
          ctx.globalCompositeOperation = 'lighter';
          const power = (reduced ? .55 : 1) * Math.min(1, life * 1.4) * clear;
          if (sprite) {
            const r = (p.inMech ? 68 : gold ? 56 : fast ? 24 : scatter ? 44 : 33) * (.8 + .2 * life);
            ctx.globalAlpha = power * (stream ? .57 : .43);
            ctx.drawImage(sprite, -r * .72, -r * .78, r * 2.2, r * 1.56);
          }
          if (!p.inMech && !stream && (eng.biomeKey === 'art_test' || isRemHero)) {
            // One stable silhouette per shot. The gas contracts as the embers fly out.
            const shot = p.kickPhase || 0;
            const variation = Math.sin(shot * 2.4);
            const reach = gold ? 85 : fast ? 34 : id === 'pistol' ? 42 : id === 'sniper' || cold ? 78 : scatter ? 52 : 62;
            const width = gold ? 28 : scatter ? 25 : cold ? 8 : fast ? 9 : id === 'deagle' ? 19 : 14;
            const length = Math.min(Math.max(10, room), reach * (1 + .1 * variation) * (.36 + .64 * life));
            const h = width * (.55 + .45 * life) * Math.sqrt(clear);
            ctx.scale(length, shot % 2 ? h : -h);
            ctx.globalAlpha = power * .78;
            ctx.fillStyle = plasma ? '#bf49ee' : cold ? '#219bff' : '#ff6310';
            ctx.beginPath();
            ctx.moveTo(0, -.11);
            if (cold) {
              ctx.lineTo(.11, -1.18);
              ctx.lineTo(.15, -.27);
              ctx.lineTo(1, 0);
              ctx.lineTo(.15, .27);
              ctx.lineTo(.11, 1.18);
            } else {
              // Fire escapes the top and bottom vents as narrow, uneven jets.
              ctx.lineTo(.12, -1);
              ctx.lineTo(.095, -.24);
              ctx.lineTo(.43 - .1 * variation, -.86);
              ctx.lineTo(.19, -.19);
              ctx.lineTo(.72 + .12 * variation, -.44);
              ctx.lineTo(.34, -.095);
              ctx.lineTo(1, 0);
              ctx.lineTo(.29, .12);
              ctx.lineTo(.63 - .11 * variation, .53);
              ctx.lineTo(.16, .21);
              ctx.lineTo(.28 + .07 * variation, .89);
              ctx.lineTo(.08, .27);
              ctx.lineTo(-.04, .62);
            }
            ctx.lineTo(0, .11);
            ctx.fill();
            ctx.globalAlpha = power;
            ctx.fillStyle = plasma ? '#ffd9ff' : cold ? '#bcffff' : '#fff3af';
            ctx.beginPath();
            ctx.moveTo(0, -.14);
            ctx.quadraticCurveTo(.12, -.3, .81, 0);
            ctx.quadraticCurveTo(.12, .3, 0, .14);
            ctx.fill();
            if (!reduced && room >= reach) {
              ctx.fillStyle = plasma ? '#eb9fff' : cold ? '#8eeaff' : '#ffca50';
              const flight = (reach / length) * (.39 + .49 * age);
              ctx.fillRect(flight, -.56 - age * .73, .13, .1);
              ctx.fillRect(flight * .81, .7 + age * .54, .09, .1);
            }
          }
          ctx.restore();
        }

        if (p.inMech) {
          this._reserveLabel(p.x-52,p.y-jumpOff-spriteH-18,104,10);
          const frac = Math.max(0, p.mechTimer / p.mechMaxTime);
          ctx.fillStyle = 'rgba(0,0,0,0.82)';
          ctx.fillRect(p.x - 52, p.y - jumpOff - spriteH - 18, 104, 10);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(p.x - 50, p.y - jumpOff - spriteH - 16, 100 * frac, 6);
        } else if (p.reloading) {
          // Stylized Comic Tactical Brass-Clip Active Reload Gauge (36% - 72% Sweet-Spot = Instant + Free Mag!)
          const frac = Math.max(0, Math.min(1, 1 - p.reloadTimer / p.reloadTotal));
          const bw = 108, bh = 15;
          const bx = p.x - bw * 0.5, by = p.y - jumpOff - spriteH - 22;
          this._reserveLabel(bx-5,by-7,bw+10,bh+12);
          const inZone = global.WeaponSystem.inReloadWindow(p);
          ctx.save();
          // Skewed comic steel casing
          ctx.translate(bx + bw * 0.5, by + bh * 0.5);
          ctx.transform(1, 0, -0.16, 1, 0, 0);
          ctx.translate(-(bw * 0.5), -(bh * 0.5));

          ctx.fillStyle = '#090d16';
          ctx.strokeStyle = '#05070c';
          ctx.lineWidth = 3.5;
          this._roundRectPath(ctx, -2, -2, bw + 4, bh + 4, 5);
          ctx.fill(); ctx.stroke();

          ctx.strokeStyle = inZone ? '#38bdf8' : 'rgba(148, 163, 184, 0.55)';
          ctx.lineWidth = 1.5;
          this._roundRectPath(ctx, 0, 0, bw, bh, 4);
          ctx.stroke();

          // Segmented brass cartridge progress fill
          ctx.fillStyle = p._activeReloadTried ? '#475569' : '#ca8a04';
          ctx.fillRect(2, 2, (bw - 4) * frac, bh - 4);

          // Glowing Cyan-Gold Sweet-Spot Bracket [0.36 .. 0.72]
          if (!p._activeReloadTried) {
            const zStart = 2 + (bw - 4) * 0.36;
            const zWidth = (bw - 4) * 0.36;
            ctx.fillStyle = inZone ? 'rgba(56, 189, 248, 0.92)' : 'rgba(250, 204, 21, 0.85)';
            ctx.fillRect(zStart, 1.5, zWidth, bh - 3);
            ctx.strokeStyle = '#05070c';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(zStart, 1.5, zWidth, bh - 3);
            // Tiny [R] chevron above sweet-spot
            ctx.fillStyle = inZone ? '#bae6fd' : '#fef08a';
            ctx.beginPath();
            ctx.moveTo(zStart + zWidth * 0.5 - 4, -6);
            ctx.lineTo(zStart + zWidth * 0.5 + 4, -6);
            ctx.lineTo(zStart + zWidth * 0.5, -1);
            ctx.closePath();
            ctx.fill();
          }

          // Bullet-tick dividers
          ctx.fillStyle = 'rgba(5, 7, 12, 0.55)';
          for (let tk = 1; tk < 6; tk++) {
            ctx.fillRect((bw / 6) * tk, 2, 1.4, bh - 4);
          }

          // Crisp comic slider bolt needle
          const nx = 2 + (bw - 4) * frac;
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#05070c';
          ctx.lineWidth = 2.2;
          ctx.fillRect(nx - 3, -3, 6, bh + 6);
          ctx.strokeRect(nx - 3, -3, 6, bh + 6);
          ctx.restore();
        }
      }

      // 2. Zombie Overlays ON TOP of 3D WebGL models (camera-culled!)
      for (let i = 0; i < eng.zombies.length; i++) {
        const z = eng.zombies[i];
        if (camL !== undefined && (z.x + 180 < camL || z.x - 180 > camR)) continue;
        const jumpOff = z.jumpZ || 0;
        const drawH = global.ZDPuppet.visualHeight(z);
        if(z.guardStrikePending || z.exposedTimer>0 || time-z._parryAt<.41)signals.counter(ctx,z,eng,drawH);
        if (z.type==='spitter') global.SpitFX.pressure(ctx,z,time);
        if(z.rockWindup>0)global.RubblePass.rock(ctx,z);
        if (z.type==='firefighter' && z._paintedPose?.tip && !z.armLost && !z.riseTimer && !jumpOff && !z.trainLaunched) {
          ctx.save();
          ctx.translate(z.x,z.y);ctx.scale(-z.facing*(z.roadScale||1),z.roadScale||1);
          global.Firefighter2D.scrape(ctx,z._paintedPose,global.VfxSystem.reduced);
          ctx.restore();
        }
        if (z.acidSlow>0) signals.embers(ctx,z.x,z.y-3,signals.toxin,time,28);
        if (z.burnTimer > 0) {
          signals.embers(ctx,z.x,z.y-jumpOff-drawH*.23,signals.heat,time,drawH*.38);
          signals.embers(ctx,z.x+14,z.y-jumpOff-drawH*.4,signals.amber,time+.21,drawH*.27);
        }
        if (z.shockTimer > 0 && !(z.freezeTimer > 0)) {
          const center = z.type === 'hound_z' ? global.CanineMotion.chestPoint(z) : {x:z.x,y:z.y-jumpOff-drawH*.55};
          const pulse = .38 + .08 * Math.sin(time*27 + (z.phaseOffset || 0));
          signals.glow(ctx,center.x,center.y,56,48,signals.frost,pulse*Math.min(1,z.shockTimer*8));
        }
        if (z.freezeTimer > 0) {
          ctx.save();
          const bx = z.x, by = z.y - jumpOff, bw = z.width * .52, bh = drawH * .89;
          const ig = ctx.createLinearGradient(bx - bw, by - bh, bx + bw, by);
          ig.addColorStop(0, 'rgba(224, 242, 254, 0.72)');
          ig.addColorStop(0.45, 'rgba(56, 189, 248, 0.45)');
          ig.addColorStop(1, 'rgba(3, 105, 161, 0.62)');
          ctx.fillStyle = ig;
          ctx.beginPath();
          ctx.moveTo(bx - bw * 0.9, by + 2);
          ctx.lineTo(bx - bw * 1.05, by - bh * 0.45);
          ctx.lineTo(bx - bw * 0.58, by - bh * 1.05);
          ctx.lineTo(bx + bw * 0.08, by - bh * 1.12);
          ctx.lineTo(bx + bw * 0.78, by - bh * 0.92);
          ctx.lineTo(bx + bw * 1.02, by - bh * 0.35);
          ctx.lineTo(bx + bw * 0.85, by + 2);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)'; ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.moveTo(bx - bw * 0.58, by - bh * 1.05); ctx.lineTo(bx - bw * 0.1, by - bh * 0.48); ctx.lineTo(bx + bw * 0.78, by - bh * 0.92);
          ctx.moveTo(bx - bw * 0.1, by - bh * 0.48); ctx.lineTo(bx + bw * 0.15, by + 2);
          ctx.stroke();
          ctx.restore();
        }
        if (z.type === 'screamer') {
          // Localise the charge at the source, without marking the aura radius.
          const charge = 1-Math.min(1,(z._pullCd ?? 1.4)/.8);
          const socket=z._paintedPose?.howl,k=z.roadScale||1;
          const x=socket?z.x-z.facing*socket[0]*k:z.x+z.facing*16;
          const y=socket?z.y-jumpOff+socket[1]*k:z.y-drawH*.7;
          signals.glow(ctx,x,y,39,26,
            charge>.65 ? signals.violet : signals.frost,.25+.54*charge);
        }
        if (!z.isBoss && (z.sonicBoost > 0 || z._generalBuffTimer > 0)) {
          signals.motion(ctx,z.x-z.facing*12,z.y-jumpOff-19,z.facing,z.animTime||time,
            z._generalBuffTimer>0 ? signals.amber : signals.frost);
        }
        if (z.enraged) {
          ctx.save();
          const rx = z.x + z.facing * 12;
          const ry = z.y - drawH - jumpOff - 24 + Math.sin(time * 16) * 3;
          ctx.translate(rx, ry);
          ctx.strokeStyle = '#090b10'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(-2, -2); ctx.lineTo(-8, 4); ctx.moveTo(8, -8); ctx.lineTo(2, -2); ctx.lineTo(8, 4); ctx.stroke();
          ctx.strokeStyle = '#ff2a3c'; ctx.lineWidth = 2.2;
          ctx.stroke();
          ctx.restore();
        }
        if (z._trainBrakeMarked && eng.trainBrakeState === 'warn') {
          // Pulsing red-amber inertia warning chevrons (» ») over left-side zombies about to launch!
          ctx.save();
          const pulse = 0.72 + Math.sin(time * 24) * 0.28;
          const wy = z.y - drawH - jumpOff - 22 + Math.sin(time * 16) * 3;
          ctx.translate(z.x + 8, wy);
          ctx.globalAlpha = pulse;
          ctx.strokeStyle = '#07090d';
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(-14, -9); ctx.lineTo(-4, 0); ctx.lineTo(-14, 9);
          ctx.moveTo(-1, -9);  ctx.lineTo(9, 0);  ctx.lineTo(-1, 9);
          ctx.moveTo(12, -9);  ctx.lineTo(22, 0); ctx.lineTo(12, 9);
          ctx.stroke();
          ctx.strokeStyle = '#fb923c';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.restore();
        }
        if (z.trainLaunched && z.launchRot>0) {
          // High-speed inertia wind-streak speedlines trailing behind each catapulted zombie!
          ctx.save();
          const cy = z.y - jumpOff - drawH * 0.50;
          ctx.lineCap = 'round';
          for (let sl = 0; sl < 4; sl++) {
            const ly = cy + (sl - 1.5) * 26;
            const len = 72 + (sl % 2) * 38;
            ctx.strokeStyle = z._trainRicochet ? '#7dd3fcdd' : sl % 2 === 0 ? 'rgba(254, 240, 138, 0.85)' : 'rgba(248, 113, 113, 0.72)';
            ctx.lineWidth = sl % 2 === 0 ? 3.2 : 2.2;
            ctx.beginPath();
            ctx.moveTo(z.x - 16 - (sl * 6), ly);
            ctx.lineTo(z.x - 16 - len, ly + 8);
            ctx.stroke();
          }
          ctx.restore();
        }
        if (z.isMiniBoss) global.ElitePass.draw(ctx,z,drawH,time);
        if (!z.isBoss && (z._bioBuffTimer>0 || z._mutagenBuffTimer>0)) {
          signals.embers(ctx,z.x-z.facing*12,z.y-jumpOff-drawH*.4,
            z._mutagenBuffTimer>0 ? signals.mint : signals.toxin,time+(z.phaseOffset||0),23);
        }
        // Breached Firefighter Explosive Air-Tank Hiss + Countdown!
        if (z.type === 'firefighter' && z.tankBreached > 0) {
          ctx.save();
          const tx = z.x - z.facing * 24, ty = z.y - drawH * 0.62;
          signals.embers(ctx,tx,ty,signals.amber,time,38);
          ctx.font = '900 13px "Segoe UI", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#090b10'; ctx.fillText('💥 ' + z.tankBreached.toFixed(1) + 's', z.x + 1, z.y - drawH - 13);
          ctx.fillStyle = '#fde047'; ctx.fillText('💥 ' + z.tankBreached.toFixed(1) + 's', z.x, z.y - drawH - 14);
          ctx.restore();
        }
        // Telegraphs for Riot Shield Bash, Raider Pitchfork Lunge, Leaper Flank Jump!
        if (z.hasShield && !z.shieldLost && (z.shieldBashWindup > 0 || z.shieldBashRush > 0)) {
          const plate=z._paintedPose?.shield,k=z.roadScale||1;
          if(plate)signals.shield(ctx,z.x-z.facing*plate[0]*k,z.y-jumpOff+plate[1]*k,77*k,time);
          else signals.shield(ctx,z.x+z.facing*41,z.y-drawH*.47,drawH*.54,time);
        }
        if (z.lungeWindup > 0) {
          const tines=z._paintedPose?.fork,k=z.roadScale||1;
          if(tines)signals.embers(ctx,z.x-z.facing*tines[0]*k,z.y-jumpOff+tines[1]*k,signals.heat,time,25);
          else signals.embers(ctx,z.x+z.facing*45,z.y-drawH*.46,signals.heat,time,28);
        }
        if (z.backLeapWindup > 0) {
          signals.embers(ctx,z.x,z.y-2,signals.violet,time,50);
        }
        // Plague Surgeon Raise Dead Green Ritual Beams!
        if (z.isMiniBoss && z.eliteState === 'raise') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          signals.glow(ctx,z.x,z.y-drawH*.46,110,drawH*1.35,signals.toxin,.36);
          signals.embers(ctx,z.x,z.y-8,signals.toxin,time,62);
          ctx.restore();
        }
        // Boss Special Overlays: Juggernaut Siren, Butcher Bloodlust, Fire Chief Overheated Back-Tank, Warden Volt-Shield, Alpha Whirlwind, Colossus Reactor Shield!
        if (z.isBoss) {
          if (z.duel) global.DuelPass.draw(ctx,z,time);
          if (z.sirenActive) {
            ctx.save();
            const isRed = Math.sin(time * 22) > 0;
            const srSpr = this._getGlowSprite ? this._getGlowSprite(isRed ? '239, 68, 68' : '56, 189, 248') : null;
            if (srSpr) {
              ctx.globalCompositeOperation = 'lighter';
              ctx.drawImage(srSpr, z.x - 10 - 52, z.y - drawH * 0.84 - 52, 104, 104);
            }
            ctx.restore();
          }
          if (z.bloodlust) {
            ctx.save();
            const blSpr = this._getGlowSprite ? this._getGlowSprite('220, 38, 38') : null;
            if (blSpr) {
              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = 0.52 + Math.sin(time * 16) * 0.14;
              ctx.drawImage(blSpr, z.x - 115, z.y - drawH * 0.72 - 95, 230, 190);
            }
            ctx.restore();
          }
          if (z.backWeakTimer > 0) {
            ctx.save();
            const bxW = z.valve?.frame===time ? z.valve.x : z.x-z.facing*58;
            const byW = z.valve?.frame===time ? z.valve.y : z.y-drawH*.54;
            const fSprW = this._getGlowSprite ? this._getGlowSprite('251, 146, 60') : null;
            if (fSprW) {
              ctx.globalCompositeOperation = 'lighter';
              ctx.drawImage(fSprW, bxW - 58, byW - 58, 116, 116);
            }
            ctx.restore();
            signals.embers(ctx,bxW,byW,signals.amber,time,36);
          }
          if (z.voltShieldTimer > 0 && z.coilHub?.frame!==time) {
            signals.shield(ctx,z.x+z.facing*68,z.y-drawH*.48,drawH*.52,time);
          }
          if (z.state === 'whirlwind') {
            signals.sweep(ctx,z.x,z.y-drawH*.46,time);
          }
          if (z.reactorShieldTimer > 0) {
            const chest = z.y-drawH*.54;
            signals.glow(ctx,z.x,chest,z.width*.64,drawH*.44,signals.amber,.54);
            signals.embers(ctx,z.x+z.facing*18,chest,signals.amber,time,42);
          }
          if (z.exhaustedTimer > 0 && !z.duel) {
            ctx.save();
            const langEx = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
            ctx.font = '900 14px "Segoe UI", system-ui, sans-serif';
            ctx.textAlign = 'center';
            const eyX = z.y - drawH - 22;
            ctx.fillStyle = '#090b10'; ctx.fillText(langEx === 'ru' ? '😮‍💨 ОДЫШКА!' : '😮‍💨 EXHAUSTED!', z.x + 1, eyX + 1);
            ctx.fillStyle = '#7dd3fc'; ctx.fillText(langEx === 'ru' ? '😮‍💨 ОДЫШКА!' : '😮‍💨 EXHAUSTED!', z.x, eyX);
            ctx.restore();
          }
        }
        if (z.isMiniBoss || z.isHuntTarget) {
          global.ElitePass.badge(ctx,eng,z,drawH);
        } else if (!z.isBoss && z._hpBarTimer > 0 && (z.hp < z.maxHp || (z.maxArmor > 0 && z.armor < z.maxArmor))) {
          // Clean contextual HP/Armor bar: appears ONLY while actively damaging an enemy & fades out cleanly!
          const bw = Math.max(44, Math.min(78, z.width * .68));
          const by = z.y - Math.max(drawH,z._paintedPose?.crown||0) - jumpOff - 13;
          if(this._labelTop(z.x-bw/2,by-5,bw,11,0,true)===null)continue;
          this._reserveLabel(z.x-bw/2,by-5,bw,11);
          ctx.save();
          ctx.globalAlpha = Math.min(1, z._hpBarTimer / 0.35);
          const fill = (bw-2)*Math.max(0,z.hp/z.maxHp);
          ctx.fillStyle = '#0a0a18e6';
          ctx.fillRect(z.x - bw / 2, by, bw, 6);
          ctx.fillStyle = '#d72f2d';
          ctx.fillRect(z.x - bw / 2 + 1, by + 1, fill, 4);
          ctx.fillStyle = '#ff8050';
          ctx.fillRect(z.x - bw / 2 + 1, by + 1, fill, 1);
          if (z.maxArmor > 0 && z.armor > 0) {
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(z.x - bw / 2 + 1, by - 4.5, (bw - 2) * Math.max(0, z.armor / z.maxArmor), 3);
          }
          ctx.restore();
        }
      }
    },

    _drawTurret(ctx, t, time) {
      const img = this.images.turret;
      this._drawShadow(ctx, t.x, t.y + 4, 52);
      const recoil = -t.facing * (t.recoil || 0);
      if (img) {
        this._drawSpriteGrounded(ctx, img, t.x + recoil, t.y, 128, t.facing, 0, 1, 1);
      }
      if (t.muzzleFlash > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const mx = t.x + t.facing * 68;
        const my = t.y - 74;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(mx, my, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      const frac = Math.max(0, t.life / t.maxLife);
      ctx.fillStyle = 'rgba(0,0,0,0.78)';
      ctx.fillRect(t.x - 34, t.y - 138, 68, 7);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(t.x - 33, t.y - 137, 66 * frac, 5);
    },

    _drawZombie(ctx, z, time) {
      if (z.climbAt!=null && time-z.climbAt<.56 && global.Walker2D.climb(ctx,z,time)) return;
      const isFast = z.type==='climber' || z.type === 'runner' || z.type === 'leaper' || z.type === 'screamer';
      const gaitFreq = z.type === 'hound_z' ? 11.2 : (isFast ? 9.2 : 7.4);
      const stridePhase = z.animTime * (z.gaitSpeed || 1) * gaitFreq + (z.phaseOffset || 0);
      z._visualStride = stridePhase;
      const jumpOff = z.jumpZ || 0;

      // Painted humans share the same baseline. Keep occlusion tight under
      // their soles and let the penumbra soften as the leaper leaves the road.
      const painted = z.type==='climber' || z.type === 'walker' || global.InkFrames?.[z.type] ||
        global.DayZBattle?.ready(z.bossId||z.type,z.uniform);
      const shRx = z.type === 'hound_z' ? 42 : painted ? 45 : z.width * .52;
      const roof=z.railJump ? z.railJump.car.lift*(1-z.railJump.progress) :
        z.perch ? 155 : z.vaultAt!=null ? z.jumpZ*Math.max(0,1-(time-z.vaultAt)*4.3) : 0;
      this._drawShadow(ctx, z.x, z.y - roof + (painted || z.type === 'hound_z' ? 1 : 4),
        shRx * (z.roadScale||1) * Math.max(.55, 1-jumpOff*.0025),!!(painted&&!roof));

      // Subtle fiery torso aura during Boss windup/charge via cached sprite!
      if (z.isBoss && (z.state === 'windup' || z.state === 'charge')) {
        const bSpr = this._getGlowSprite ? this._getGlowSprite('255, 80, 40') : null;
        if (bSpr) {
          const br = z.width * 0.85;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.48;
          ctx.drawImage(bSpr, z.x - br, z.y - z.height * 0.50 - br, br * 2, br * 2);
          ctx.restore();
        }
      }

      const flipX = -z.facing;
      const drawH = (z.height || 218) * 1.08 * (z.raidDrop?.scale||1);
      const useWhite = z.hitFlash > 0;
      const typeKey = z.bossId || z.type || 'walker';
      const wake = z.riseTimer>0 ? 1-z.riseTimer/.55 :
        z._wokeAt!=null ? z._stoodFrom+(time-z._wokeAt)/.68 : 1;

      if (global.ZDPuppet) {
        global.ZDPuppet.queueZombie(typeKey, {
          actor: z,
          x: z.x,
          y: z.y - jumpOff,
          height: drawH,
          flipX: flipX,
          moving: (z._isMoving !== undefined) ? !!z._isMoving : (z.stagger <= 0),
          moveBlend: z._moveBlend,
          airBlend: z._airBlend,
          stridePhase: stridePhase,
          walkDistance: z.walkDistance ?? 0,
          phaseSeed: z.phaseOffset || 0,
          jumpZ: jumpOff,
          jumpVz: z.jumpVz || 0,
          hitDir: z.hitDir,
          flinch: z.flinchTimer > 0 ? Math.min(1,z.flinchTimer/.138)**1.55 * (z.flinchWeight ?? .5) : 0,
          attackLunge: z.attackAnim > 0 ? Math.min(1, z.attackAnim / (z.attackDur || 0.36)) : 0,
          armLost: !global.VfxSystem.reduced && !!z.armLost,
          legCrippled: !global.VfxSystem.reduced && !!z.legCrippled,
          woundStage: z.woundStage || 0,
          hasArmor: z.armor > 0,
          enraged: !!z.enraged,
          launchRot: z.trainLaunched ? (z.launchRot || 0) : 0,
          waking:wake<1 ? Math.max(0,wake) : null,
          fallDir:1,
          crouchPose: !!(z.backLeapWindup > 0 || z.sprintDuckTimer > 0 || z.lungeWindup > 0 || z.shieldBashWindup > 0),
          backflipRot: z.backflipRot || 0,
          whirlSpin: z.state === 'whirlwind' ? (z.whirlSpin || 0) : 0,
          sawStuck: !!(z.sawStuckTimer > 0),
          exhausted: !z.duel && z.exhaustedTimer>0,
          raiseRitual: !!(z.eliteState === 'raise'),
          packBoost: !!z._packBoost,
          frozen: false,
          bloodColor: z.blood || '#dc2626',
          useWhite: useWhite,
          time: time
        });
        if(painted&&wake>=1&&!roof)global.GroundContact.undead(ctx,z,time,flipX);
        if(z.driveFeet&&!z._paintedPose?.cast)global.PoweredGait.contact(ctx,z,time);
      }
    },

    // Keep hazards and the defence target legible while a cold image decodes.
    _drawReserveProp(ctx, width, height, flash, electric = false) {
      ctx.save();
      ctx.scale(width / 100, height / 100);
      ctx.strokeStyle = '#0c1119';
      ctx.lineWidth = 3;
      ctx.fillStyle = '#394251';
      for (const x of [-35, 22]) {
        ctx.fillRect(x, -25, 13, 25);
        ctx.strokeRect(x, -25, 13, 25);
      }
      if (electric) {
        ctx.fillStyle = '#7299aa';
        ctx.fillRect(-10, -95, 20, 42);
        ctx.strokeRect(-10, -95, 20, 42);
      }
      const top = electric ? -72 : -94;
      const body = ctx.createLinearGradient(0, top, 0, -8);
      body.addColorStop(0, electric ? '#5e8190' : '#9d3425');
      body.addColorStop(.24, electric ? '#95b3b0' : '#e8663e');
      body.addColorStop(1, electric ? '#172c3c' : '#491f24');
      ctx.fillStyle = flash ? '#fff0bd' : body;
      this._roundRectPath(ctx, -49, top, 98, -top - 8, electric ? 6 : 14);
      ctx.fill(); ctx.stroke();
      for (const x of [-34, 26]) {
        ctx.fillStyle = '#46515c';
        ctx.fillRect(x, top, 8, -top - 8);
        ctx.strokeRect(x, top, 8, -top - 8);
        ctx.fillStyle = '#b3b5aa';
        ctx.fillRect(x + 2, top + 5, 4, 10);
      }
      ctx.translate(0, (top - 8) * .5);
      ctx.fillStyle = electric ? '#66edff' : '#ffca42';
      ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(22, 16); ctx.lineTo(-22, 16);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#171d25';
      ctx.fillRect(-2.5, -8, 5, 12); ctx.fillRect(-2.5, 7, 5, 4);
      ctx.restore();
    },

    _drawBarrel(ctx, bar, time) {
      this._drawShadow(ctx, bar.x, bar.y + 4, 42);
      const isArtBar = !!(global.GameEngine && (global.GameEngine.biomeKey === 'art_test' || (global.ArtRemaster && global.ArtRemaster.isActive(global.GameEngine))));
      const hdBar = (isArtBar && global.ArtCharMaterials && global.ArtCharMaterials.getHdBarrelImg)
        ? global.ArtCharMaterials.getHdBarrelImg() : null;
      const source = hdBar || this.images.prop_barrel;
      if (source?.width && isArtBar && global.GameEngine.biomeKey !== 'art_test' &&
          global.ArtQuality?.level !== 'low') {
        global.PropLight.drum(ctx, bar, source);
        return;
      }
      const img = (bar.hitFlash > 0 && this.whiteCache.prop_barrel) ? this.whiteCache.prop_barrel : (hdBar || this.images.prop_barrel);
      if (img) {
        this._drawSpriteGrounded(ctx, img, bar.x, bar.y, 102, 1, 0, 1, 1);
      } else {
        ctx.save(); ctx.translate(bar.x, bar.y);
        this._drawReserveProp(ctx, 71, 102, bar.hitFlash > 0);
        ctx.restore();
      }
    },

    _drawCrate(ctx, c, time) {
      const air=Math.abs(c.airY||0);
      this._drawShadow(ctx,c.x,c.y+3,Math.max(14,44*(1-air/420)));
      global.Cargo.supply(ctx,c,this.images.prop_crate,this.images.prop_parachute,time);
    },

    _drawBioNest(ctx, ns, time) {
      this._drawShadow(ctx, ns.x, ns.y + 5, 74);
      ctx.save();
      ctx.translate(ns.x, ns.y);

      const phase = time * 4 + (ns.pulsePhase || 0);
      const pulse = 1 + .021 * Math.sin(phase) + .032 * Math.max(0, Math.sin(phase * 2)) ** 4;
      const damage = 1 - Math.max(0, ns.hp / ns.maxHp);
      const flash = ns.hitFlash > 0;

      // High-contrast crimson-amber bioluminescent aura via cached sprite + rising glowing spores!
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const nSpr = this._getGlowSprite ? this._getGlowSprite('251, 113, 133') : null;
      if (nSpr) {
        ctx.globalAlpha = 0.24 + damage * .19;
        ctx.drawImage(nSpr, -118, -82 - 118, 236, 236);
      }
      for (let sp = 0; sp < 4; sp++) {
        const pr = (time * 0.65 + sp * 0.25 + (ns.pulsePhase || 0)) % 1;
        const sx = Math.sin(time * 3.4 + sp * 2.1) * 36;
        const sy = -38 - pr * 118;
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(253, 186, 116, ' + ((1 - pr) * 0.90).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(sx, sy, 3.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      const cocImg = global.RootsPass.skin(ns,this.images.prop_cocoon);
      if (cocImg && cocImg.width) {
        const dh = 178;
        const dw = dh * (cocImg.width / cocImg.height);
        ctx.save();
        const recoil = flash && !global.VfxSystem.reduced ? Math.sin(ns.hitFlash * 33) * .06 : 0;
        ctx.transform(pulse + recoil, 0, Math.sin(phase*.5)*.033, 2-pulse-recoil, 0, 0);
        global.PropLight.paint(ctx,cocImg,-dw*.5,-dh+6,dw,dh,ns.x);
        global.RootsPass.organ(ctx,ns,time);
        global.HivePass.heart(ctx,ns,time);
        if (flash && this.whiteCache.prop_cocoon) {
          ctx.globalAlpha=global.VfxSystem.reduced ? .18 : .42;
          ctx.drawImage(this.whiteCache.prop_cocoon,-dw*.5,-dh+6,dw,dh);
        }
        ctx.globalCompositeOperation='lighter';
        ctx.globalAlpha=.22 + .18*Math.sin(phase) + damage*.16;
        const glow=global.ArtRemaster?._glowOrange;
        if(glow) {
          ctx.drawImage(glow,-67,-175,65,68);
          ctx.drawImage(glow,12,-131,57,79);
        }
        ctx.restore();
      }

      // Campaign progress is in the HUD. Only show local damage on the cocoon.
      if (damage > 0) {
        ctx.fillStyle = '#100a1aeb';
        this._roundRectPath(ctx,-49,-192,98,9,3);ctx.fill();
        ctx.fillStyle = damage < .65 ? '#fc5971' : '#facc15';
        ctx.fillRect(-46,-190,92*(1-damage),5);
      }
      ctx.restore();
    },

    _drawCompanion(ctx, dog, time) {
      this._drawShadow(ctx, dog.x, dog.y + 1, 36);
      global.ZDPuppet?.queueDog({
        x: dog.x, y: dog.y, flipX: -dog.facing,
        moving: !!dog.moving, moveBlend:dog.moveBlend, walkDistance:dog.walkDistance,
        attackLunge: dog.bitePhase > 0 ? 1 - dog.bitePhase : 0, time
      });
    },

    _drawBuffDrop(ctx, bd, time) {
      const bob = Math.sin(time * 6 + bd.x) * 6;
      this._drawShadow(ctx, bd.x, bd.y + 3, 22);
      ctx.save();
      ctx.translate(bd.x, bd.y - 34 + bob);
      const isHeal = bd.kind === 'heal';
      const col = isHeal ? '#f43f5e' : (bd.kind === 'power' ? '#ef4444' : (bd.kind === 'speed' ? '#38bdf8' : '#facc15'));
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.30;
      ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      if (isHeal) {
        // Iconic Zombie Diary Red Glass Potion Vial inside glowing ring!
        ctx.rotate(0.45);
        ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#090b10'; ctx.lineWidth = 2;
        this._roundRectPath(ctx, -5, -8, 10, 18, 4);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(-3.5, -13, 7, 5);
      } else {
        ctx.strokeStyle = col; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 11px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        const txt = bd.kind === 'power'
          ? global.I18n.t('orbPwr')
          : (bd.kind === 'speed' ? global.I18n.t('orbSpd') : global.I18n.t('orbShd'));
        ctx.fillText(txt, 0, 4);
      }
      ctx.restore();
    },

    _drawGenerator(ctx, gen, time) {
      this._drawShadow(ctx, gen.x, gen.y + 6, 76);
      ctx.save();
      ctx.translate(gen.x, gen.y);

      const flash = gen.hitFlash > 0;
      const rumble = Math.sin(time * 36) * 0.9;

      if(gen.dynamo)global.DynamoPass.draw(ctx,global.GameEngine,gen,time);
      // Exhaust smoke puffs from right exhaust pipe!
      for (let sm = 0; sm < 3; sm++) {
        const ph = (time * 1.1 + sm * 0.33) % 1;
        const sx = 54 + ph * 22 + Math.sin(time * 4 + sm) * 4;
        const sy = -104 - ph * 48;
        const size=21+ph*33;
        global.District.mist(ctx,sx,sy,size,size*1.22,(1-ph)*.6);
      }

      const genImg = this.images.prop_generator;
      if (genImg && genImg.width) {
        global.DefensePass.housing(ctx,gen,time);
        const dh = 154;
        const dw = dh * (genImg.width / genImg.height);
        global.PropLight.paint(ctx,genImg,-dw*.5+rumble,-dh+4,dw,dh,gen.x);
        if (flash && this.whiteCache.prop_generator) {
          ctx.save();
          ctx.globalAlpha *= global.VfxSystem.reduced ? .12 : .34;
          ctx.drawImage(this.whiteCache.prop_generator, -dw * .5 + rumble, -dh + 4, dw, dh);
          ctx.restore();
        }
      } else {
        this._drawReserveProp(ctx, 140, 150, flash, true);
      }

      // Live crackling cyan Tesla plasma glow & arcs on top coil!
      if (!flash && time-(gen.tripAt??-10)>1.9) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const pulse = 0.55 + Math.sin(time * 9) * 0.22;
        const cg = ctx.createRadialGradient(0, -128, 4, 0, -128, 56);
        cg.addColorStop(0, 'rgba(224, 242, 254, ' + pulse.toFixed(3) + ')');
        cg.addColorStop(0.5, 'rgba(56, 189, 248, ' + (pulse * 0.55).toFixed(3) + ')');
        cg.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(0, -128, 56, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-14, -112);
        ctx.lineTo(-22 + Math.sin(time * 42) * 5, -128);
        ctx.lineTo(-12, -145);
        ctx.moveTo(14, -115);
        ctx.lineTo(22 + Math.cos(time * 38) * 5, -132);
        ctx.lineTo(11, -148);
        ctx.stroke();
        ctx.restore();
      }

      const age = time - (gen.pulseAt ?? -1);
      if (age >= 0 && age < .38) {
        ctx.save();
        ctx.globalAlpha *= (1 - age / .38) * (global.VfxSystem.reduced ? .46 : .85);
        ctx.strokeStyle = '#8ffaff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, -6, 62 + 220 * Math.sqrt(age / .38), 9 + age * 45, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      global.DefensePass.panel(ctx,gen,time);
      ctx.restore();
    },

    _drawConvoyVan(ctx, van, time) {
      // The scanner, steering gear and side wall use the same local scale.
      const vehicleScale=.84,dh=298,sc=dh/205;
      const bodyImg=this.images.prop_convoy_van_body||this.images.prop_convoy_van;
      const wheelImg=this.images.prop_convoy_wheel,dw=420*sc;
      const frame=wheelImg?.width?new global.VanFrame(global.GameEngine,van.x,vehicleScale*sc):null;

      this._drawShadow(ctx,van.x,van.y+2,268*vehicleScale);
      ctx.save();
      ctx.translate(van.x,van.y-5);
      ctx.save();
      ctx.scale(vehicleScale,vehicleScale);
      const speedFrac=Math.min(1,(van.curSpeed||0)/Math.max(1,van.speed||102));
      const sp=van.suspPhase||0;
      const roadBounce=(Math.sin(sp*2.1)*2.5+Math.sin(sp*4.7)*1.1)*speedFrac;
      const idlePurr=Math.sin(time*32)*(van.blocked?1.1:.55);
      const suspY=roadBounce+idlePurr;
      const pitch=(van.pitch||0)+Math.sin(sp*1.7)*.007*speedFrac;
      const blockedJoltX=van.blocked?Math.sin(time*40)*1.4:0;
      if(frame){
        ctx.save();ctx.translate(0,5);ctx.scale(sc,sc);
        frame.runningGear(ctx,wheelImg,van,van.wheelRot||0);
        ctx.restore();
      }

      // Only the sprung chassis pitches. All four tyres stay on the road.
      ctx.save();
      ctx.translate(blockedJoltX,-90+suspY);
      ctx.rotate(pitch);
      ctx.translate(0,90);

      for(let sm=0;sm<4;sm++){
        const ph=(time*(.85+speedFrac*1.05)+sm*.25)%1;
        const sx=-283-ph*(42+speedFrac*34);
        const sy=-48-ph*(31+van.plough*26);
        const size=20+ph*54;
        global.District.mist(ctx,sx,sy+Math.sin(ph*5+sm)*7,size*1.65,size,
          (1-ph)*(.36+speedFrac*.26));
      }

      global.PropLight.headlights(ctx,van.blocked);

      if (bodyImg && bodyImg.width) {
        if(frame){
          ctx.save();ctx.translate(0,8);ctx.scale(sc,sc);
          frame.body(ctx,bodyImg,van);
          ctx.restore();
        }else global.PropLight.paint(ctx,bodyImg,-dw*.5,-dh+8,dw,dh,van.x);
        global.PropLight.tail(ctx,van);
        global.PropLight.plough(ctx,van,time,sc);
        if (van.hitFlash > 0 && this.whiteCache.prop_convoy_van_body) {
          ctx.save();
          ctx.globalAlpha *= global.VfxSystem.reduced ? .1 : .25;
          ctx.beginPath();ctx.rect(-dw*.5,-dh+8,dw,dh*.76);ctx.clip();
          ctx.drawImage(this.whiteCache.prop_convoy_van_body, -dw * .5, -dh + 8, dw, dh);
          ctx.restore();
        }
      } else {
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 4;
        this._roundRectPath(ctx, -260, -268, 520, 260, 16);
        ctx.fill(); ctx.stroke();
      }

      // Live flashing amber roof emergency beacon strobe!
      const strobe = global.VfxSystem.reduced ? .28 : Math.max(0, Math.sin(time * 9.5));
      if (strobe > 0.08) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const bx = 24 * sc, by = (-205 + 30) * sc + 8;
        const bg = ctx.createRadialGradient(bx, by, 3, bx, by, 54);
        bg.addColorStop(0, 'rgba(255, 251, 235, ' + (strobe * 0.82).toFixed(3) + ')');
        bg.addColorStop(0.42, 'rgba(245, 158, 11, ' + (strobe * 0.45).toFixed(3) + ')');
        bg.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(bx, by, 54, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if(frame)frame.scratches(ctx,van);
      if(van.aid)global.RoadsidePass.body(ctx,global.GameEngine,van,time);
      ctx.restore(); // end sprung chassis

      if(frame){
        ctx.save();ctx.translate(0,5);ctx.scale(sc,sc);
        frame.tyres(ctx,wheelImg,van,van.wheelRot||0,speedFrac);
        ctx.restore();
      }
      ctx.restore();
      ctx.restore();
      if(van.aid)global.RoadsidePass.front(ctx,global.GameEngine,van);
      if(frame && van.cables?.length)frame.ropes(ctx,van);
    },

    _drawPickup(ctx, item, time) {
      if(item.type==='ammo'){
        const D=global.District,z=item.height||0;
        ctx.save();ctx.translate(item.x,item.y);
        ctx.globalAlpha*=Math.min(1,Math.max(0,item.life*2));
        ctx.drawImage(this._getSoftShadowSprite(),-29,-5,58,12);
        D.glow(ctx,0,-6,82,33,'#8ffa38',.23+.065*Math.sin(time*5));
        ctx.translate(0,-z-13);
        const turn=Math.min(1,item.age/.36);
        ctx.rotate(item.turn*((1-turn)*(1-turn)*3.1-.08));
        ctx.lineJoin='round';
        D.path(ctx,[-20,-9,12,-10,20,-7,19,10,12,13,-16,11,-20,7],'#263d23','#101b1c',3);
        D.path(ctx,[12,-10,20,-7,19,10,12,13],'#405a2e','#172415',1.5);
        for(let i=0;i<4;i++){
          const x=-14+i*7,y=-16-(i%2)*2;
          D.path(ctx,[x,y+3,x+2,y,x+4.5,y+3,x+4.5,-4,x,-4],'#de913c','#311d10',1.6);
          D.line(ctx,x+1,y+3,x+1,-6,'#ffe68a',1.4);
        }
        D.path(ctx,[-20,-8,12,-8,12,11,-17,10,-20,7],'#657838','#0e240e',1.8);
        D.line(ctx,-18,-6,10,-6,'#c7df79',2);
        D.line(ctx,-14,-4,-14,8,'#465026',2);
        D.line(ctx,8,-4,8,9,'#354819',2);
        for(let i=-1;i<=1;i++)D.line(ctx,i*5-3,-2,i*5-3,6,'#eeff96',3);
        D.glow(ctx,-4,-6,48,38,'#b1fd43',.25);
        ctx.restore();
        return;
      }
      const bob = item.type === 'medkit' ? .4*Math.sin(time*3) : Math.sin(time*5.5+item.x)*5;
      this._drawShadow(ctx, item.x, item.y + 2, 13);
      ctx.save();
      ctx.translate(item.x, item.y - (item.type === 'medkit' ? 11 : 24) + bob);

      // Glow aura
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = item.type === 'gem' ? 'rgba(56,189,248,0.28)'
        : (item.type === 'medkit' ? 'rgba(255,195,96,0.08)' : 'rgba(250,204,21,0.25)');
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';

      if (item.type === 'coin') {
        ctx.fillStyle = '#f5b82e';
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#78350f';
        ctx.font = '900 13px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('$', 0, 4.5);
      } else if (item.type === 'gem') {
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(11, -2);
        ctx.lineTo(0, 12);
        ctx.lineTo(-11, -2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (item.type === 'medkit') {
        ctx.fillStyle='rgba(6,10,17,.62)';
        ctx.beginPath();ctx.ellipse(0,10,19,4,0,0,Math.PI*2);ctx.fill();
        ctx.rotate(-.05);
        ctx.lineWidth=2;ctx.strokeStyle='#170f1a';ctx.lineJoin='round';
        ctx.fillStyle='#886143';this._roundRectPath(ctx,-7,-13,14,7,3);ctx.fill();ctx.stroke();
        ctx.fillStyle='#6d4836';this._roundRectPath(ctx,-15,-9,30,19,4);ctx.fill();ctx.stroke();
        ctx.fillStyle='#dec79d';this._roundRectPath(ctx,-15,-9,26,17,3);ctx.fill();ctx.stroke();
        ctx.fillStyle='#8c714f';ctx.fillRect(-11,-7,2,14);ctx.fillRect(6,-7,2,14);
        ctx.fillStyle='#fff0c1';ctx.fillRect(-12,-8,20,1.3);
        ctx.fillStyle='#bd3528';ctx.fillRect(-4,-6,4,11);ctx.fillRect(-7.5,-2.5,11,4);
      }
      ctx.restore();
    },

    _drawFlyingCoins(ctx, list) {
      ctx.save();
      for (let i = 0; i < list.length; i++) {
        const fc = list[i];
        ctx.save();
        ctx.translate(fc.x, fc.y);
        const s = 1 - fc.t * 0.28;
        ctx.scale(s, s);
        if (fc.isGem) {
          ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#090b10'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(9, -1); ctx.lineTo(0, 10); ctx.lineTo(-9, -1); ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else {
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#090b10'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#78350f'; ctx.font = '900 12px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('$', 0, 4);
        }
        ctx.restore();
      }
      ctx.restore();
    },

    _drawBioCase(ctx, bc, time) {
      if (!bc || bc.collected || bc.unlocked === false || bc.fall || bc.raider?.raidCase?.lift) return;
      ctx.save();
      ctx.translate(bc.x,bc.y);
      const img=this.images?.prop_bio_case;
      if(img?.width)global.Cargo.sample(ctx,bc,img,time);
      else {
        this._drawReserveProp(ctx,72,48,false);
      }
      ctx.restore();
    },

    _drawBioDropZone(ctx, dropX, gy, collected, total, time) {
      const carrying = !!(global.PropsSystem && global.PropsSystem.carryingBioCase);
      const ready = carrying || (collected >= total && total > 0);
      ctx.save();
      ctx.translate(dropX, gy);
      const pulse = 0.55 + Math.sin(time * (ready ? 8.5 : 4.0)) * 0.25;

      signals.ground(ctx,0,4,92,ready ? .74+.16*pulse : .2,time,signals.frost);
      if (ready) signals.embers(ctx,0,0,signals.frost,time,66);

      global.Drone.draw(ctx,global.PropsSystem,this.images.prop_bio_case,dropX,time);
      if(ready&&carrying){
        ctx.lineWidth=3.5;ctx.lineJoin='round';ctx.lineCap='round';
        for(const offset of [-1,1]){
          const x=offset*(59+11*(1-pulse));
          ctx.strokeStyle='#c2fbff';ctx.beginPath();
          ctx.moveTo(x+offset*9,-24);
          ctx.lineTo(x,-17);
          ctx.lineTo(x+offset*9,-10);ctx.stroke();
        }
      }
      ctx.restore();
    },

    _drawSubwayTrainDeck(ctx, eng, groundY, time) {
      const carImg = global.DrawnDistrict?.enabled(eng) ? global.DrawnDistrict.train() : this.images.train_car_comic;
      const scroll = eng.trainScrollX || 0;
      const carW = 768;
      const carH = carImg && carImg.width ? Math.round(carW * (carImg.height / carImg.width)) : 280;
      // Roof walkway sits flush at groundY (with ~8px roof hatch lip); steel rails sit directly beneath bogie wheels!
      const carTopY = groundY - 8;
      const railY = carTopY + carH - 4;
      const rattleY = Math.sin(scroll * .0435)*.84;
      if (eng.rail) global.RailPass.parallel(ctx,eng,carImg);

      ctx.save();
      // 1. Dark Subway Trackbed Ballast & Rushing Wooden/Concrete Sleepers + Steel Rails!
      ctx.fillStyle = '#070a11';
      ctx.fillRect(eng.cameraX - 100, carTopY + 34, eng.viewWidth + 200, 420);

      const tieStep = 62;
      const firstTie = Math.floor((eng.cameraX - 100 + scroll) / tieStep);
      const tieCount = Math.ceil((eng.viewWidth + 220) / tieStep) + 2;
      ctx.fillStyle = '#1e293b';
      for (let i = 0; i < tieCount; i++) {
        const tx = (firstTie + i) * tieStep - scroll;
        ctx.fillRect(tx, railY + 2, 28, 12);
      }
      ctx.fillStyle = '#475569';
      ctx.fillRect(eng.cameraX - 100, railY - 3, eng.viewWidth + 200, 6);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(eng.cameraX - 100, railY - 4, eng.viewWidth + 200, 2);

      // 2. Infinite Coupled Full-Body Hand-Painted Comic Subway Metro Echelon (-Infinity .. +Infinity — ZERO dead-end train edges!)
      const carStep = 748;
      const visLeft = eng.cameraX - 180;
      const visRight = eng.cameraX + eng.viewWidth + 180;
      const firstCar = Math.floor((visLeft - 360) / carStep) - 1;
      const lastCar = Math.ceil((visRight - 360) / carStep) + 1;
      ctx.save();
      ctx.translate(0, rattleY);
      if (carImg && carImg.width) {
        ctx.fillStyle = '#0f172a';
        for (let ci = firstCar; ci <= lastCar; ci++) {
          const jx = 360 + ci * carStep + carW - 28;
          if (jx + 44 >= visLeft && jx <= visRight) {
            ctx.fillRect(jx, carTopY + 14, 42, carH - 64);
          }
        }
        for (let ci = firstCar; ci <= lastCar; ci++) {
          const cx = 360 + ci * carStep;
          if (cx + carW >= visLeft && cx <= visRight) {
            ctx.drawImage(carImg, cx, carTopY, carW, carH);
            global.RailPass.windows(ctx,eng,cx,carTopY,carW,carH,ci);
          }
        }
      } else {
        ctx.fillStyle = '#334155';
        ctx.fillRect(visLeft - 60, carTopY, (visRight - visLeft) + 120, 210);
      }
      ctx.restore();

      // 3. Flying Orange Friction Sparks Shooting from Visible Rail Bogies (EXPLODES into fiery brake showers during Emergency Braking!)
      const isBraking = (eng.trainBrakeState === 'warn' || eng.trainBrakeState === 'brake');
      const sparkCount = eng.trainSpeedMult<.15 ? 0 : isBraking ? 8 : 2;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = isBraking ? 'rgba(254, 240, 138, 0.96)' : 'rgba(251, 191, 36, 0.78)';
      ctx.lineWidth = isBraking ? 3.2 : 2.2;
      ctx.beginPath();
      for (let ci = firstCar; ci <= lastCar; ci++) {
        const cx = 360 + ci * carStep;
        if (cx + carW < visLeft || cx > visRight) continue;
        for (let bi = 0; bi < 2; bi++) {
          const bx = cx + (bi === 0 ? 173 : 583);
          const bSeed = Math.abs(ci * 2 + bi);
          for (let s = 0; s < sparkCount; s++) {
            const ph = (time * (isBraking ? 9.5 : 5.8) + bSeed * 0.41 + s * (1 / sparkCount)) % 1;
            const spread = isBraking ? (135 + (s % 3) * 32) : 64;
            const arcH = isBraking ? (28 + (s % 4) * 14) : (7 + s * 5);
            const sx = bx - 6 - ph * spread;
            const sy = railY - 3 - Math.sin(ph * Math.PI) * arcH;
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx - (isBraking ? 26 : 14), sy + (isBraking ? 5 : 2));
          }
        }
      }
      ctx.stroke();
      if (isBraking) {
        const bGlow = this._getGlowSprite ? this._getGlowSprite('251, 146, 60') : null;
        if (bGlow) {
          ctx.globalAlpha = 0.58 + Math.sin(time * 28) * 0.16;
          for (let ci = firstCar; ci <= lastCar; ci++) {
            const cx = 360 + ci * carStep;
            if (cx + carW < visLeft || cx > visRight) continue;
            for (let bi = 0; bi < 2; bi++) {
              const bx = cx + (bi === 0 ? 173 : 583);
              ctx.drawImage(bGlow, bx - 68, railY - 46, 136, 86);
            }
          }
        }
      }
      ctx.restore();

      ctx.restore();
    },

    _drawFireStrip(ctx, fz, time) {
      const hw = fz.halfW || 80;
      const fade = Math.min(1, fz.life / 1.2);
      const fireImg = this.images.fire_strip;
      ctx.save();
      ctx.translate(fz.x, fz.y);
      ctx.globalAlpha = fade;

      // 1. Charred scorch bed on asphalt
      ctx.fillStyle = 'rgba(18, 8, 6, 0.86)';
      ctx.beginPath();
      ctx.ellipse(0, 4, hw, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. Warm additive ground firelight via cached glow sprite (ZERO per-frame gradient allocs!)
      const gSpr = this._getGlowSprite ? this._getGlowSprite('251, 146, 60') : null;
      if (gSpr) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = fade * (0.44 + Math.sin(time * 13) * 0.08);
        ctx.drawImage(gSpr, -hw * 1.15, -68, hw * 2.3, 110);
        ctx.restore();
      }

      // 3. Hand-Painted 4-Frame Organic Comic Fire Clusters (ZERO picket-fence procedural triangles!)
      if (fireImg && fireImg.width) {
        const fw = fireImg.width / 4;
        const fh = fireImg.height;
        const clusters = hw >= 120 ? [-hw * 0.46, 0, hw * 0.46] : [-hw * 0.30, hw * 0.30];
        for (let ci = 0; ci < clusters.length; ci++) {
          const cx = clusters[ci];
          const isCenter = (clusters.length === 3 && ci === 1);
          const frameIdx = Math.floor(time * 9.5 + ci * 1.7 + (fz.x * 0.01)) & 3;
          const flip = (ci % 2 === 1) ? -1 : 1;
          const drawW = (isCenter ? 168 : 138) * (hw < 95 ? 0.86 : 1.0);
          const drawH = drawW * (fh / fw) * (0.94 + Math.sin(time * 11 + ci * 2.1) * 0.07);
          ctx.save();
          ctx.translate(cx, 7);
          ctx.scale(flip, 1);
          ctx.drawImage(fireImg, frameIdx * fw, 0, fw, fh, -drawW * 0.5, -drawH, drawW, drawH);
          ctx.restore();
        }
      }
      ctx.restore();
    },

    _drawShockZone(ctx, sz, time) {
      const hw = sz.halfW || 145;
      const fade = Math.min(1, sz.life / 0.8);
      ctx.save();
      ctx.translate(sz.x, sz.y);
      ctx.globalAlpha = fade;
      signals.ground(ctx,0,4,hw,.72,time,signals.frost);

      ctx.globalCompositeOperation = 'lighter';
      for (let a = 0; a < 4; a++) {
        const yOff = (a - 1.5) * 5;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(-hw + 12, yOff);
        for (let s = 1; s <= 7; s++) {
          const sx = -hw + 12 + ((hw * 2 - 24) * s) / 7;
          const sy = yOff + Math.sin(time * 52 + a * 3.1 + s * 2.7) * 13;
          ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      ctx.restore();
    },

    // Remove the bright isolation matte only at exposed edges. Bake the
    // cool street shadow and warm rim once, never read pixels in the frame loop.
    _streetCar(src) {
      if (!src?.width) return null;
      if(src.fieldProp)return src;
      if (this._carOriginal === src) return this._carPlate;
      const plate=document.createElement('canvas'), w=plate.width=src.width,h=plate.height=src.height;
      const g=plate.getContext('2d');
      g.drawImage(src,0,0,w,h);
      this._carOriginal=src;
      this._carPlate=plate;
      try {
        const image=g.getImageData(0,0,w,h), p=image.data;
        const alpha = new Uint8Array(w*h);
        for(let i=0;i<alpha.length;i++)alpha[i]=p[i*4+3];
        for(let i=0;i<alpha.length;i++){
          const a=alpha[i],j=i*4;
          if(a<54){p[j+3]=0;continue;}
          const edge=i<w || i>=w*(h-1) || i%w===0 || (i+1)%w===0 ||
            alpha[i-1]<100 || alpha[i+1]<100 || alpha[i-w]<100 || alpha[i+w]<100;
          if(edge){p[j]=12;p[j+1]=15;p[j+2]=23;p[j+3]=Math.min(255,a*1.1);}
        }
        g.putImageData(image,0,0);
      } catch (_) { /* A local WebView can deny pixel reads. Keep the drawn plate. */ }
      g.globalCompositeOperation='source-atop';
      const tint=g.createLinearGradient(0,0,0,h);
      tint.addColorStop(0,'rgba(249,183,105,.17)');
      tint.addColorStop(.31,'rgba(26,42,66,.21)');
      tint.addColorStop(.65,'rgba(45,40,49,.31)');
      tint.addColorStop(1,'rgba(7,11,21,.58)');
      g.fillStyle=tint;g.fillRect(0,0,w,h);
      for(let i=0;i<108;i++){
        const x=(i*173.7)%w, y=h*(.534+(i*31.7%100)*.0031);
        g.fillStyle=i%3?'rgba(75,47,38,.22)':'rgba(187,151,108,.32)';
        g.fillRect(x,y,2+(i*5.72)%13,.6+i%3);
      }
      return plate;
    },

    _drawStreetHazard(ctx, hz, time, lift = hz.y+6-global.GameEngine.groundY) {
      if (!hz || hz.exploded || hz.kind === 'shock_junction') return;
      const flash = hz.hitFlash > 0;
      ctx.save();
      ctx.translate(hz.x, hz.y);

      if (hz.kind === 'fuel_tank') {
        const fImg = this.images.prop_fuel_tank;
        if (fImg && fImg.width) {
          global.PressureVessel.draw(ctx,hz,fImg,time,lift);
        } else {
          this._drawReserveProp(ctx, 184, 130, flash);
        }
      } else if (hz.kind === 'alarm_car') {
        // Keep the siren, reflections and plate in the same local coordinates.
        ctx.scale(.843,.843);
        const sirenOn = hz.triggered && hz.alarmTimer > 0;
        const shakeX = sirenOn && !global.VfxSystem.reduced ? Math.sin(time * 48) * 2.4 : 0;
        ctx.translate(shakeX, 0);

        if (sirenOn && !global.VfxSystem.reduced && Math.sin(time * 18) > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const rGrad = ctx.createLinearGradient(168, -52, 395, -52);
          rGrad.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
          rGrad.addColorStop(0.65, 'rgba(254, 240, 138, 0.12)');
          rGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = rGrad;
          ctx.beginPath();
          ctx.moveTo(168, -72); ctx.lineTo(395, -124); ctx.lineTo(395, 12); ctx.lineTo(168, -32); ctx.closePath();
          ctx.fill();

          const lGrad = ctx.createLinearGradient(-168, -52, -395, -52);
          lGrad.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
          lGrad.addColorStop(0.65, 'rgba(254, 240, 138, 0.12)');
          lGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = lGrad;
          ctx.beginPath();
          ctx.moveTo(-168, -72); ctx.lineTo(-395, -124); ctx.lineTo(-395, 12); ctx.lineTo(-168, -32); ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        const cImg = this._streetCar(this.images.prop_alarm_car);
        if (cImg && cImg.width) {
          const e=global.GameEngine;
          ctx.save();ctx.translate(0,7);
          global.Cruiser.car(ctx,cImg,e,hz.x,.843,lift,1,sirenOn&&(global.VfxSystem.reduced||Math.sin(time*18)>0),flash);
          ctx.restore();
        } else {
          ctx.fillStyle = flash ? '#fef08a' : '#2563eb';
          ctx.strokeStyle = '#07090d'; ctx.lineWidth = 3.5;
          this._roundRectPath(ctx, -148, -88, 296, 76, 12);
          ctx.fill(); ctx.stroke();
        }

        global.Cruiser.signal(ctx,hz,time,lift);
      }
      ctx.restore();
    }
  });
})(window);
