(function (global) {
  'use strict';

  // Renderer Module 3/5: Heroes, Zombies, Companions, Destructible Props, Vehicles & 2D Combat Overlays
  const GameRenderer = global.GameRenderer = global.GameRenderer || {};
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

    _drawShadow(ctx, x, y, rx) {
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
        if (lms && lms[0] && lms[0].intensity > 0) {
          let nearX = lms[0].x, nearD = Math.abs(x - nearX);
          for (let i = 1; i < lms.length; i++) {
            const d = Math.abs(x - lms[i].x);
            if (d < nearD) { nearD = d; nearX = lms[i].x; }
          }
          castOffX = Math.max(-18, Math.min(18, (x - nearX) * 0.048));
        }
        // Layer 1: Soft elongated ambient + directional lantern cast shadow (flat & subtle so wet reflections shine!)
        ctx.save();
        ctx.globalAlpha = 0.68;
        ctx.drawImage(spr, x + castOffX - rx * 1.24, y - ry * 0.85, rx * 2.48, ry * 1.72);
        ctx.restore();
        // Layer 2: Crisp subtle boot-sole contact AO right beneath shoes!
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
      for (let i = 0; i < eng.dashGhosts.length; i++) {
        const g = eng.dashGhosts[i];
        ctx.save();
        ctx.globalAlpha = g.alpha * 0.35;
        ctx.fillStyle = p.inMech ? '#fbbf24' : '#38bdf8';
        ctx.fillRect(g.x - 28, g.y - 130, 56, 6);
        ctx.fillRect(g.x - 36, g.y - 90, 68, 5);
        ctx.fillRect(g.x - 22, g.y - 52, 48, 5);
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
      this._drawShadow(ctx, p.x, p.y + 5, 58 * shadowScale);

      // Slung Tactical Bio-Case Briefcase BEHIND Hero's Back (occluded naturally by WebGL hero pass — ZERO black square sticker!)
      if (global.PropsSystem && global.PropsSystem.carryingBioCase) {
        const bcImg = this.images && this.images.prop_bio_case;
        const hopBack = moving ? Math.abs(stride) * 6 : Math.sin((eng.time || 0) * 3.2) * 1.5;
        if (bcImg && (bcImg.naturalWidth || bcImg.width)) {
          const iw = bcImg.naturalWidth || bcImg.width;
          const ih = bcImg.naturalHeight || bcImg.height;
          const dh = 56;
          const dw = dh * (iw / ih);
          ctx.save();
          ctx.translate(p.x - p.facing * 42, p.y - jumpOff - 76 - hopBack*.55);
          ctx.scale(p.facing, 1);
          ctx.rotate(-.16 + stride*.04);
          ctx.strokeStyle = '#09111b';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(20, -32);
          ctx.lineTo(-2, -18);
          ctx.lineTo(19, 16);
          ctx.stroke();
          ctx.strokeStyle = '#958067';
          ctx.lineWidth = 2.4;
          ctx.stroke();
          ctx.drawImage(bcImg,-dw*.31,-dh*.5,dw*.69,dh);
          ctx.fillStyle = '#8fffd0';
          ctx.fillRect(-dw*.22, -4, 4, 12);
          ctx.restore();
        }
      }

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
        global.ZDPuppet.queueHero(survId, {
          x: p.x, y: p.y - jumpOff, height: spriteH, flipX: p.facing,
          moving: moving, moveBlend: p._moveBlend, airBlend: p._airBlend, leanBlend: p._leanBlend,
          animDir: p.animDir || 1, jumpZ: jumpOff,
          stridePhase: stridePhase, recoil: p.recoilOffset || 0,
          squashX: squashX, squashY: squashY, tilt: tilt,
          weaponPose: wPose, player: p, hurt: eng.hurtFlash > 0.2, time: eng.time
        });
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
          ctx.strokeStyle = activeW.isRailgun ? 'rgba(56, 189, 248, 0.72)' : 'rgba(255, 35, 50, 0.72)';
          ctx.lineWidth = activeW.isRailgun ? 3.0 : 2.4;
          ctx.beginPath();
          ctx.moveTo(gunTipX, gunTipY);
          ctx.lineTo(gunTipX + p.facing * 760, gunTipY);
          ctx.stroke();
          ctx.restore();
        }

        if (global.PropsSystem && !p.inMech) {
          const activeBadges = [];
          if (global.PropsSystem.dmgBoostTimer > 0) activeBadges.push({ txt: global.I18n.t('badgePower'), bg: '#dc2626', border: '#facc15', textCol: '#fef08a' });
          if (global.PropsSystem.speedTimer > 0) activeBadges.push({ txt: global.I18n.t('badgeSpeed'), bg: '#0284c7', border: '#bae6fd', textCol: '#ffffff' });
          if (global.PropsSystem.shieldTimer > 0) activeBadges.push({ txt: global.I18n.t('badgeShield'), bg: '#d97706', border: '#fef08a', textCol: '#ffffff' });
          if (p.overdriveTimer > 0) {
            const langO = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
            activeBadges.push({
              txt: (langO === 'ru' ? '🔥 ПЕРЕГРУЗКА ' : '🔥 OVERDRIVE ') + Math.ceil(p.overdriveTimer) + (langO === 'ru' ? 'с' : 's'),
              bg: '#7e22ce', border: '#fde047', textCol: '#fef08a'
            });
          } else if ((p.overchargeRounds || 0) > 0) {
            activeBadges.push({
              txt: '⚡ +' + p.overchargeRounds,
              bg: '#b45309', border: '#fef08a', textCol: '#fef9c3'
            });
          }
          if (p.burnTimer > 0) {
            // Visible flickering comic flames on burning hero (from Exploder blast!)
            ctx.save();
            const fSpr = this._getGlowSprite ? this._getGlowSprite('249, 115, 22') : null;
            if (fSpr) {
              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = 0.48 + Math.sin(time * 24) * 0.14;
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
            const langF = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
            activeBadges.push({
              txt: (langF === 'ru' ? '🔥 ГОРЕНИЕ ' : '🔥 BURN ') + p.burnTimer.toFixed(1) + (langF === 'ru' ? 'с' : 's'),
              bg: '#c2410c', border: '#fde047', textCol: '#fef9c3'
            });
          }
          if (p.screamerPullTimer > 0 && p.screamerPullSource) {
            // Violet-Cyan Sonic Hypnosis Pull Waves tethering Screamer -> Hero + Overhead Stun Halo!
            const src = p.screamerPullSource;
            ctx.save();
            const x1 = src.x, y1 = src.y - (src.height || 200) * 0.72;
            const x2 = p.x, y2 = p.y - 122;
            ctx.strokeStyle = 'rgba(192, 132, 252, 0.80)';
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            for (let s = 0; s <= 14; s++) {
              const t = s / 14;
              const lx = x1 + (x2 - x1) * t;
              const ly = y1 + (y2 - y1) * t + Math.sin(t * Math.PI * 4 - time * 24) * 10 * Math.sin(t * Math.PI);
              if (s === 0) ctx.moveTo(lx, ly);
              else ctx.lineTo(lx, ly);
            }
            ctx.stroke();
            for (let r = 0; r < 3; r++) {
              const ph = (1 - ((time * 2.1 + r * 0.33) % 1));
              const rx = x1 + (x2 - x1) * ph;
              const ry = y1 + (y2 - y1) * ph;
              ctx.strokeStyle = r % 2 === 0 ? 'rgba(34, 211, 238, 0.88)' : 'rgba(192, 132, 252, 0.88)';
              ctx.lineWidth = 2.6;
              ctx.beginPath();
              ctx.ellipse(rx, ry, 7, 22, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.strokeStyle = '#c084fc';
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y - spriteH - 6, 30, 8, Math.sin(time * 12) * 0.12, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            const langSc = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
            activeBadges.push({
              txt: (langSc === 'ru' ? '🌀 КРИК ' : '🌀 SONIC ') + p.screamerPullTimer.toFixed(1) + (langSc === 'ru' ? 'с' : 's'),
              bg: '#6b21a8', border: '#22d3ee', textCol: '#f3e8ff'
            });
          }
          if (p.bleedTimer > 0) {
            const langBl = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
            activeBadges.push({
              txt: (langBl === 'ru' ? '🩸 КРОВОТЕЧ. ' : '🩸 BLEED ') + p.bleedTimer.toFixed(1) + (langBl === 'ru' ? 'с' : 's'),
              bg: '#991b1b', border: '#fca5a5', textCol: '#fee2e2'
            });
          }
          if (p.snareTimer > 0) {
            ctx.save();
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.ellipse(p.x, p.y - 12, 34, 10, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
            const langSn = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
            activeBadges.push({
              txt: global.__IS_MOBILE_DEVICE__
                ? (langSn === 'ru' ? 'ХВАТКА · РЫВОК' : 'SNARED · DASH')
                : (langSn === 'ru' ? 'ХВАТКА · SHIFT' : 'SNARED · SHIFT'),
              bg: '#9a3412', border: '#fdba74', textCol: '#ffedd5'
            });
          }
          if (p.hookPullTimer > 0 && p.hookPullSource) {
            const hSrc = p.hookPullSource;
            ctx.save();
            const hx1 = hSrc.x + hSrc.facing * 42, hy1 = hSrc.y - (hSrc.height || 300) * 0.45;
            const hx2 = p.x, hy2 = p.y - 102;
            ctx.strokeStyle = '#090b10'; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.moveTo(hx1, hy1); ctx.lineTo(hx2, hy2); ctx.stroke();
            ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3.2;
            ctx.setLineDash([8, 6]);
            ctx.beginPath(); ctx.moveTo(hx1, hy1); ctx.lineTo(hx2, hy2); ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
            const langHk = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
            activeBadges.push({
              txt: global.__IS_MOBILE_DEVICE__
                ? (langHk === 'ru' ? 'ЦЕПЬ · РЫВОК' : 'HOOKED · DASH')
                : (langHk === 'ru' ? 'ЦЕПЬ · SHIFT' : 'HOOKED · SHIFT'),
              bg: '#b91c1c', border: '#fde047', textCol: '#fef9c3'
            });
          }
          ctx.save();
          ctx.font = '900 12px "Segoe UI", system-ui, sans-serif';
          for (let bi = 0; bi < activeBadges.length; bi++) {
            const bdg = activeBadges[bi];
            const pw = Math.max(60, Math.ceil(ctx.measureText(bdg.txt).width) + 18);
            const bx = p.x + (bi - (activeBadges.length - 1) * 0.5) * (pw + 6);
            const by = p.y - jumpOff - spriteH - 22 + Math.sin(time * 6.5 + bi) * 4;
            ctx.save();
            ctx.translate(bx, by);
            ctx.fillStyle = bdg.bg;
            ctx.strokeStyle = '#090b10';
            ctx.lineWidth = 3;
            this._roundRectPath(ctx, -pw * 0.5, -13, pw, 24, 8);
            ctx.fill(); ctx.stroke();
            ctx.strokeStyle = bdg.border;
            ctx.lineWidth = 1.8;
            this._roundRectPath(ctx, -pw * 0.5 + 2, -11, pw - 4, 20, 6);
            ctx.stroke();
            ctx.fillStyle = bdg.textCol;
            ctx.textAlign = 'center';
            ctx.fillText(bdg.txt, 0, 4);
            ctx.restore();
          }
          ctx.restore();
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

        if (p.muzzleFlash > 0 && (!activeW || !activeW.isMelee)) {
          // Warm ambient muzzle light bloom via cached sprite (0 gradient allocs!)
          const mx = p.inMech ? (p.x + p.facing * 144) : (gunTipX + p.facing * 6);
          const my = p.inMech ? (p.y - jumpOff - 134 - hop) : gunTipY;
          const isArt = !!(eng && (eng.biomeKey === 'art_test' || (global.ArtRemaster && global.ArtRemaster.isActive(eng))));
          const alexFlash = isArt && !p.inMech && (global.SaveManager?.state?.selectedSurvivor || 'alex') === 'alex';
          const flashScale = !alexFlash ? 1 : (p.activeWeaponId === 'uzi' || p.activeWeaponId === 'mp5' ? .48 : .68);
          const glowR = (p.inMech ? 68 : (isArt ? 54 : 34)) * flashScale;
          const mSpr = this._getGlowSprite ? this._getGlowSprite('253, 224, 71') : null;
          if (mSpr) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = alexFlash ? Math.min(.68, p.muzzleFlash * 12) : isArt ? .78 : .68;
            ctx.drawImage(mSpr, mx - glowR, my - glowR, glowR * 2, glowR * 2);
            ctx.restore();
          }
          // Reference-style multi-ray fiery starburst muzzle blast with sparks (ZERO flat geometric arrow!)
          if (isArt && !p.inMech) {
            const mf = Math.min(1, p.muzzleFlash * 11);
            const fLen = 88 * (0.76 + mf * 0.36);
            ctx.save();
            ctx.translate(mx - p.facing * 5, my);
            ctx.scale(p.facing * flashScale, flashScale);
            ctx.globalCompositeOperation = 'lighter';
            // 1. Soft fiery orange gas bloom around barrel tip
            if (mSpr) {
              ctx.globalAlpha = 0.58 * mf;
              ctx.drawImage(mSpr, -16, -42, 92, 84);
            }
            // 2. 11 jagged asymmetric fiery orange-gold flame rays (hand-painted starburst silhouette!)
            const rayAngles = [-0.88, -0.58, -0.34, -0.17, -0.05, 0.0, 0.06, 0.18, 0.36, 0.62, 0.90];
            const rayLens   = [ 0.38,  0.62,  0.54,  0.86,  1.06, 1.24, 0.98, 0.80, 0.52, 0.58, 0.36];
            ctx.globalAlpha = alexFlash ? Math.min(.92, mf * 1.5) : .92;
            ctx.fillStyle = 'rgba(255, 112, 18, 0.88)';
            for (let ri = 0; ri < rayAngles.length; ri++) {
              const a = rayAngles[ri];
              const L = fLen * rayLens[ri];
              const wBase = (ri === 5 ? 6.5 : 4.2);
              ctx.save();
              ctx.rotate(a);
              ctx.beginPath();
              ctx.moveTo(-2, -wBase);
              ctx.lineTo(L * 0.45, -wBase * 0.55);
              ctx.lineTo(L, 0);
              ctx.lineTo(L * 0.45, wBase * 0.55);
              ctx.lineTo(-2, wBase);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }
            // 3. Hot golden-yellow inner star streaks
            ctx.fillStyle = 'rgba(255, 226, 92, 0.95)';
            for (let ri = 1; ri < rayAngles.length - 1; ri++) {
              const a = rayAngles[ri] * 0.82;
              const L = fLen * rayLens[ri] * 0.72;
              ctx.save();
              ctx.rotate(a);
              ctx.beginPath();
              ctx.moveTo(0, -3.2);
              ctx.lineTo(L, 0);
              ctx.lineTo(0, 3.2);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }
            // 4. White-hot incandescent ignition core + flying spark embers + tracer streak!
            ctx.fillStyle = 'rgba(255, 254, 242, 0.98)';
            ctx.beginPath();
            ctx.ellipse(10, 0, 16, 6.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(10, -1.4, fLen * 0.65, 2.8);
            // Hot sparks spraying forward out of the muzzle
            ctx.fillStyle = 'rgba(255, 210, 96, 0.92)';
            const sparks = [[fLen * 0.72, -16, 12], [fLen * 0.95, 11, 14], [fLen * 1.18, -6, 10], [fLen * 1.42, 3, 18]];
            for (let si = 0; si < sparks.length; si++) {
              ctx.fillRect(sparks[si][0], sparks[si][1], sparks[si][2], 2.0);
            }
            ctx.restore();
          }
        }

        if (p.inMech) {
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
          const inZone = !p._activeReloadTried && frac >= 0.36 && frac <= 0.72;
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
        const drawH = z.isCrawler ? 89 : (z.height * 1.08);
        if (z.burnTimer > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (let f = 0; f < 3; f++) {
            const fx = z.x + Math.sin(time * 12 + f * 2.1) * (z.width * 0.28);
            const fy = z.y - drawH * (0.3 + f * 0.25) - ((time * 40 + f * 17) % 18);
            ctx.fillStyle = f % 2 === 0 ? 'rgba(255, 120, 20, 0.7)' : 'rgba(255, 220, 60, 0.7)';
            ctx.beginPath(); ctx.arc(fx, fy, 11 + Math.sin(time * 15 + f) * 3, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
        if (z.freezeTimer > 0) {
          ctx.save();
          const bx = z.x + (z.isCrawler ? z.facing * 28 : 0), by = z.y, bw = z.isCrawler ? 54 : z.width * .52, bh = z.isCrawler ? drawH * .84 : z.height * .96;
          const ig = ctx.createLinearGradient(bx - bw, by - bh, bx + bw, by);
          ig.addColorStop(0, 'rgba(224, 242, 254, 0.72)');
          ig.addColorStop(0.45, 'rgba(56, 189, 248, 0.45)');
          ig.addColorStop(1, 'rgba(3, 105, 161, 0.62)');
          ctx.fillStyle = ig; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(bx - bw * 0.9, by + 2);
          ctx.lineTo(bx - bw * 1.05, by - bh * 0.45);
          ctx.lineTo(bx - bw * 0.58, by - bh * 1.05);
          ctx.lineTo(bx + bw * 0.08, by - bh * 1.12);
          ctx.lineTo(bx + bw * 0.78, by - bh * 0.92);
          ctx.lineTo(bx + bw * 1.02, by - bh * 0.35);
          ctx.lineTo(bx + bw * 0.85, by + 2);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)'; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bx - bw * 0.58, by - bh * 1.05); ctx.lineTo(bx - bw * 0.1, by - bh * 0.48); ctx.lineTo(bx + bw * 0.78, by - bh * 0.92);
          ctx.moveTo(bx - bw * 0.1, by - bh * 0.48); ctx.lineTo(bx + bw * 0.15, by + 2);
          ctx.stroke();
          ctx.restore();
        }
        if (z.type === 'screamer') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const sPulse = (time * 1.85 + (z.phaseOffset || 0)) % 1;
          // Subtle ground sonic speed-aura ring so road stays visually clean!
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.15)';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([12, 12]);
          ctx.beginPath();
          ctx.ellipse(z.x, z.y + 4, 340, 24, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.strokeStyle = 'rgba(56, 189, 248, ' + ((1 - sPulse) * 0.55).toFixed(3) + ')';
          ctx.lineWidth = 3.0;
          ctx.beginPath();
          ctx.arc(z.x, z.y - drawH * 0.74, 22 + sPulse * 110, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else if (z.sonicBoost > 0 && !z.isBoss) {
          // Subtle low ankle-level cyan wind-streaks on Screamer-boosted allies (NEVER covers neighboring zombies' faces!)
          ctx.save();
          const cx = z.x - z.facing * 24;
          const cy = z.y - 18 + Math.sin(time * 18 + (z.phaseOffset || 0)) * 2;
          ctx.translate(cx, cy);
          ctx.scale(z.facing || -1, 1);
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.52)';
          ctx.lineWidth = 2.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-16, -4); ctx.lineTo(-3, -4);
          ctx.moveTo(-22, 2);  ctx.lineTo(-7, 2);
          ctx.stroke();
          ctx.restore();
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
        if (z.trainLaunched) {
          // High-speed inertia wind-streak speedlines trailing behind each catapulted zombie!
          ctx.save();
          const cy = z.y - jumpOff - drawH * 0.50;
          ctx.lineCap = 'round';
          for (let sl = 0; sl < 4; sl++) {
            const ly = cy + (sl - 1.5) * 26;
            const len = 72 + (sl % 2) * 38;
            ctx.strokeStyle = sl % 2 === 0 ? 'rgba(254, 240, 138, 0.85)' : 'rgba(248, 113, 113, 0.72)';
            ctx.lineWidth = sl % 2 === 0 ? 3.2 : 2.2;
            ctx.beginPath();
            ctx.moveTo(z.x - 16 - (sl * 6), ly);
            ctx.lineTo(z.x - 16 - len, ly + 8);
            ctx.stroke();
          }
          ctx.restore();
        }
        if (z.exposedTimer > 0) {
          ctx.save();
          const langE = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
          const exTxt = langE === 'ru' ? '⚡ ОТКРЫТ!' : '⚡ EXPOSED!';
          ctx.font = '900 12.5px "Segoe UI", system-ui, sans-serif';
          const pw = Math.max(82, ctx.measureText(exTxt).width + 18);
          const ey = z.y - drawH - jumpOff - (z.isMiniBoss ? 52 : 30) + Math.sin(time * 18) * 3;
          ctx.fillStyle = 'rgba(8, 47, 73, 0.95)';
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.4;
          this._roundRectPath(ctx, z.x - pw * 0.5, ey - 18, pw, 22, 6);
          ctx.fill(); ctx.stroke();
          ctx.textAlign = 'center';
          ctx.fillStyle = '#fef08a';
          ctx.fillText(exTxt, z.x, ey - 2.5);
          ctx.restore();
        }
        // Dedicated Elite Mini-Boss Telegraphed Ability Overlays!
        if (z.isMiniBoss && z.eliteState) {
          ctx.save();
          if (z.eliteState === 'aim' && z.mortarTargetX !== undefined) {
            // Commando Z Red Targeting Laser Sight right from launcher barrel + Ground Danger Reticle!
            const muzX = z.x + z.facing * 62;
            const muzY = z.y - drawH * 0.36;
            const tx = z.mortarTargetX;
            const ty = z.y + 4;
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.88)';
            ctx.lineWidth = 2.6;
            ctx.setLineDash([10, 6]);
            ctx.beginPath();
            ctx.moveTo(muzX, muzY);
            ctx.lineTo(tx, ty);
            ctx.stroke();
            ctx.setLineDash([]);
            const rPulse = 1 + Math.sin(time * 24) * 0.08;
            ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(tx, ty, 108 * rPulse, 22 * rPulse, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (z.eliteState === 'rev' || z.eliteState === 'rush') {
            // Chainsaw Executioner Revving Sparks!
            ctx.globalCompositeOperation = 'lighter';
            const bladeX = z.x + z.facing * 64;
            const bladeY = z.y - drawH * 0.48;
            for (let sp = 0; sp < 4; sp++) {
              const ang = time * 28 + sp * 1.57;
              ctx.strokeStyle = sp % 2 === 0 ? '#fde047' : '#fb923c';
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.moveTo(bladeX, bladeY);
              ctx.lineTo(bladeX + Math.cos(ang) * 24, bladeY + Math.sin(ang) * 16);
              ctx.stroke();
            }
          } else if (z.eliteState === 'brew') {
            // Plague Surgeon Toxic Bio-Pulse Charge Ring!
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = 'rgba(132, 204, 22, 0.78)';
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.ellipse(z.x, z.y + 4, 250 * (0.5 + 0.5 * Math.sin(time * 14)), 28, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }
        if (z._bioBuffTimer > 0 && !z.isBoss) {
          ctx.save();
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.75)';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(z.x, z.y + 3, z.width * 0.42, 12, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        // Scientist Mutagen Armor Buff (+25% armor green shield aura)
        if (z._mutagenBuffTimer > 0 && !z.isBoss) {
          ctx.save();
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.85)';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.ellipse(z.x, z.y - drawH * 0.48, z.width * 0.46, drawH * 0.48, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        // General Z Assault Order Gold Speed Buff (+35% speed!)
        if (z._generalBuffTimer > 0 && !z.isBoss) {
          ctx.save();
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.86)';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.ellipse(z.x, z.y + 4, z.width * 0.46, 13, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        // Breached Firefighter Explosive Air-Tank Hiss + Countdown!
        if (z.type === 'firefighter' && z.tankBreached > 0) {
          ctx.save();
          const tx = z.x - z.facing * 24, ty = z.y - drawH * 0.62;
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = Math.sin(time * 32) > 0 ? '#f97316' : '#fef08a';
          ctx.beginPath(); ctx.arc(tx, ty, 16 + Math.sin(time * 28) * 5, 0, Math.PI * 2); ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
          ctx.font = '900 13px "Segoe UI", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#090b10'; ctx.fillText('💥 ' + z.tankBreached.toFixed(1) + 's', z.x + 1, z.y - drawH - 13);
          ctx.fillStyle = '#fde047'; ctx.fillText('💥 ' + z.tankBreached.toFixed(1) + 's', z.x, z.y - drawH - 14);
          ctx.restore();
        }
        // Telegraphs for Riot Shield Bash, Raider Pitchfork Lunge, Leaper Flank Jump!
        if (z.shieldBashWindup > 0 || z.shieldBashRush > 0) {
          ctx.save();
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(z.x + z.facing * 36, z.y - drawH * 0.48, 42, z.facing > 0 ? -0.9 : Math.PI - 0.9, z.facing > 0 ? 0.9 : Math.PI + 0.9);
          ctx.stroke();
          ctx.restore();
        }
        if (z.lungeWindup > 0) {
          ctx.save();
          const gx = z.x + z.facing * 38, gy = z.y - drawH * 0.46;
          ctx.fillStyle = '#f87171';
          ctx.beginPath(); ctx.arc(gx, gy, 10 + Math.sin(time * 32) * 3, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(gx, gy, 5, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        if (z.backLeapWindup > 0) {
          ctx.save();
          ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3.0;
          ctx.beginPath(); ctx.ellipse(z.x, z.y + 3, 52 + Math.sin(time * 26) * 8, 14, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        // Executioner Overheated Saw & Saw Stuck in Asphalt (x2 DMG!)
        if (z.sawOverheat && !z.isBoss) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const sxO = z.x + z.facing * 52, syO = z.y - drawH * (z.sawStuckTimer > 0 ? 0.12 : 0.46);
          const gSprO = this._getGlowSprite ? this._getGlowSprite('249, 115, 22') : null;
          if (gSprO) ctx.drawImage(gSprO, sxO - 46, syO - 46, 92, 92);
          ctx.restore();
        }
        if (z.sawStuckTimer > 0) {
          ctx.save();
          const langSt = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
          const stTxt = langSt === 'ru' ? '🔥 КЛИН! ×2 УРОН!' : '🔥 JAMMED! ×2 DMG!';
          ctx.font = '900 13px "Segoe UI", system-ui, sans-serif';
          const pw = Math.max(122, ctx.measureText(stTxt).width + 20);
          const sy = z.y - drawH - 58;
          ctx.fillStyle = 'rgba(124, 45, 18, 0.96)'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.6;
          this._roundRectPath(ctx, z.x - pw * 0.5, sy - 18, pw, 24, 6);
          ctx.fill(); ctx.stroke();
          ctx.textAlign = 'center'; ctx.fillStyle = '#fef08a'; ctx.fillText(stTxt, z.x, sy - 1);
          ctx.restore();
        }
        // Plague Surgeon Raise Dead Green Ritual Beams!
        if (z.isMiniBoss && z.eliteState === 'raise') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = 'rgba(132, 204, 22, 0.28)';
          ctx.fillRect(z.x - 40, z.y - drawH - 40, 80, drawH + 40);
          ctx.restore();
        }
        // Boss Special Overlays: Juggernaut Siren, Butcher Bloodlust, Fire Chief Overheated Back-Tank, Warden Volt-Shield, Alpha Whirlwind, Colossus Reactor Shield!
        if (z.isBoss) {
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
            const bxW = z.x - z.facing * 58, byW = z.y - drawH * 0.54;
            const fSprW = this._getGlowSprite ? this._getGlowSprite('251, 146, 60') : null;
            if (fSprW) {
              ctx.globalCompositeOperation = 'lighter';
              ctx.drawImage(fSprW, bxW - 58, byW - 58, 116, 116);
            }
            ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(bxW, byW, 24 + Math.sin(time * 24) * 5, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
          if (z.voltShieldTimer > 0) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const sxV = z.x + z.facing * 68, syV = z.y - drawH * 0.48;
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.ellipse(sxV, syV, 26, 95, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.0;
            for (let arc = 0; arc < 3; arc++) {
              const ay = syV - 65 + arc * 65;
              ctx.beginPath();
              ctx.moveTo(sxV - 18, ay);
              ctx.lineTo(sxV + Math.sin(time * 55 + arc) * 16, ay + 14);
              ctx.lineTo(sxV + 18, ay - 8);
              ctx.stroke();
            }
            ctx.restore();
          }
          if (z.state === 'whirlwind') {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)'; ctx.lineWidth = 6.5;
            ctx.beginPath();
            ctx.ellipse(z.x, z.y - drawH * 0.46, 138, 42, Math.sin(time * 26) * 0.12, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.ellipse(z.x, z.y - drawH * 0.46, 116, 30, -Math.sin(time * 26) * 0.14, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          if (z.reactorShieldTimer > 0) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5.5;
            ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
            ctx.beginPath();
            ctx.ellipse(z.x, z.y - drawH * 0.48, z.width * 0.62, drawH * 0.54, 0, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.restore();
          }
          if (z.exhaustedTimer > 0) {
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
          const bw = Math.max(118, z.width * 0.88);
          const by = z.y - drawH - jumpOff - 16;
          ctx.save();
          // High-contrast comic Mini-Boss Nameplate Pill ABOVE HP Bar!
          const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
          const rawTitle = (typeof z.miniTitle === 'string')
            ? z.miniTitle
            : (z.miniTitle ? (z.miniTitle[lang] || z.miniTitle.ru) : (lang === 'ru' ? 'МИНИ-БОСС' : 'MINI-BOSS'));
          const badgeTxt = (z.isHuntTarget ? '🎯 ' : '★ ') + rawTitle;
          ctx.font = '800 13.5px "Segoe UI", "Trebuchet MS", system-ui, sans-serif';
          const tw = Math.max(bw + 16, ctx.measureText(badgeTxt).width + 26);
          const plateY = by - 32 - (z.maxArmor > 0 && z.armor > 0 ? 6 : 0);
          ctx.fillStyle = 'rgba(9, 12, 20, 0.94)';
          ctx.strokeStyle = '#090b10';
          ctx.lineWidth = 3.2;
          this._roundRectPath(ctx, z.x - tw * 0.5, plateY, tw, 24, 7);
          ctx.fill(); ctx.stroke();
          ctx.strokeStyle = z.isHuntTarget ? '#fb7185' : '#facc15';
          ctx.lineWidth = 1.8;
          this._roundRectPath(ctx, z.x - tw * 0.5 + 2, plateY + 2, tw - 4, 20, 5);
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.fillStyle = '#090b10';
          ctx.fillText(badgeTxt, z.x, plateY + 18);
          ctx.fillStyle = z.isHuntTarget ? '#fecdd3' : '#fef08a';
          ctx.fillText(badgeTxt, z.x, plateY + 16.5);

          // Chunky HP + Armor Bar
          ctx.fillStyle = '#090b10';
          ctx.fillRect(z.x - bw / 2 - 2, by - 1, bw + 4, 13);
          ctx.strokeStyle = z.isHuntTarget ? '#f43f5e' : '#f59e0b';
          ctx.lineWidth = 2;
          ctx.strokeRect(z.x - bw / 2 - 1, by, bw + 2, 11);
          ctx.fillStyle = z.isHuntTarget ? '#e11d48' : '#f97316';
          ctx.fillRect(z.x - bw / 2 + 1, by + 2, (bw - 2) * Math.max(0, z.hp / z.maxHp), 7);
          if (z.maxArmor > 0 && z.armor > 0) {
            ctx.fillStyle = '#090b10';
            ctx.fillRect(z.x - bw / 2 - 1, by - 7, bw + 2, 6);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(z.x - bw / 2 + 1, by - 6, (bw - 2) * Math.max(0, z.armor / z.maxArmor), 4);
          }
          ctx.restore();
        } else if (!z.isBoss && z._hpBarTimer > 0 && (z.hp < z.maxHp || (z.maxArmor > 0 && z.armor < z.maxArmor))) {
          // Clean contextual HP/Armor bar: appears ONLY while actively damaging an enemy & fades out cleanly!
          const bw = Math.max(44, z.width * 0.68);
          const by = z.y - drawH - jumpOff - 10;
          ctx.save();
          ctx.globalAlpha = Math.min(1, z._hpBarTimer / 0.35);
          ctx.fillStyle = 'rgba(0,0,0,0.76)';
          ctx.fillRect(z.x - bw / 2, by, bw, 6);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(z.x - bw / 2 + 1, by + 1, (bw - 2) * Math.max(0, z.hp / z.maxHp), 4);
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
      const crawling = !!z.isCrawler;
      const isFast = z.type === 'runner' || z.type === 'leaper' || z.type === 'screamer';
      const gaitFreq = z.type === 'hound_z' ? 11.2 : (isFast ? 9.2 : 7.4);
      const stridePhase = z.animTime * (z.gaitSpeed || 1) * gaitFreq + (z.phaseOffset || 0);
      z._visualStride = stridePhase;
      const jumpOff = z.jumpZ || 0;

      // Contact shadow (for crawlers, center shadow beneath horizontal chest/stomach!)
      const shX = z.isCrawler ? (z.x + z.facing * 7) : z.x;
      const shRx = z.isCrawler ? 69 : (z.width * 0.52);
      this._drawShadow(ctx, shX, z.y + 4, shRx);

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
      const drawH = (z.height || 218) * 1.08;
      const useWhite = z.hitFlash > 0;
      const typeKey = z.bossId || z.crawlerRig || (z.type === 'crawler' ? 'walker' : z.type) || 'walker';

      ctx.save();
      if (global.ZDPuppet) {
        global.ZDPuppet.queueZombie(typeKey, {
          x: z.x,
          y: z.y - jumpOff,
          height: drawH,
          flipX: flipX,
          isCrawler: crawling,
          crawlPhase: (z._crawlDistance || 0) * (Math.PI * 2 / 56) + (z.phaseOffset || 0),
          fallToCrawl: z.fallToCrawl || 0,
          moving: (z._isMoving !== undefined) ? !!z._isMoving : (z.stagger <= 0),
          moveBlend: z._moveBlend,
          airBlend: z._airBlend,
          stridePhase: stridePhase,
          walkDistance: z.walkDistance ?? 0,
          phaseSeed: z.phaseOffset || 0,
          jumpZ: jumpOff,
          flinch: z.flinchTimer > 0 ? Math.sin(Math.PI * Math.pow(1-Math.min(1,z.flinchTimer/.17), .58)) * (z.flinchWeight ?? .5) : 0,
          attackLunge: z.attackAnim > 0 ? Math.min(1, z.attackAnim / (z.attackDur || 0.36)) : 0,
          scaleVar: z.isBoss ? 1 : (z.scaleVar || 1),
          armLost: !global.VfxSystem.reduced && !!z.armLost,
          legCrippled: !global.VfxSystem.reduced && !!z.legCrippled,
          woundStage: z.woundStage || 0,
          hasArmor: z.armor > 0,
          enraged: !!z.enraged,
          launchRot: z.trainLaunched ? (z.launchRot || 0.72) : 0,
          riseFrac: z.riseTimer > 0 ? Math.min(1, z.riseTimer / 0.55) : 0,
          crouchPose: !!(z.backLeapWindup > 0 || z.sprintDuckTimer > 0 || z.lungeWindup > 0 || z.shieldBashWindup > 0),
          backflipRot: z.backflipRot || 0,
          whirlSpin: z.state === 'whirlwind' ? (z.whirlSpin || 0) : 0,
          sawStuck: !!(z.sawStuckTimer > 0),
          exhausted: !!(z.exhaustedTimer > 0),
          raiseRitual: !!(z.eliteState === 'raise'),
          packBoost: !!z._packBoost,
          frozen: false,
          bloodColor: z.blood || '#dc2626',
          useWhite: useWhite,
          time: time
        });
      }
      ctx.restore();
    },

    _drawBarrel(ctx, bar, time) {
      this._drawShadow(ctx, bar.x, bar.y + 4, 42);
      const isArtBar = !!(global.GameEngine && (global.GameEngine.biomeKey === 'art_test' || (global.ArtRemaster && global.ArtRemaster.isActive(global.GameEngine))));
      const hdBar = (isArtBar && global.ArtCharMaterials && global.ArtCharMaterials.getHdBarrelImg)
        ? global.ArtCharMaterials.getHdBarrelImg() : null;
      const img = (bar.hitFlash > 0 && this.whiteCache.prop_barrel) ? this.whiteCache.prop_barrel : (hdBar || this.images.prop_barrel);
      if (img) {
        this._drawSpriteGrounded(ctx, img, bar.x, bar.y, 102, 1, 0, 1, 1);
      }
    },

    _drawCrate(ctx, c, time) {
      const groundY = c.y;
      const drawY = c.y + c.airY;
      const shadowR = c.landed ? 44 : Math.max(12, 44 * (1 - Math.min(1, Math.abs(c.airY) / 420)));
      this._drawShadow(ctx, c.x, groundY + 4, shadowR);

      ctx.save();
      ctx.translate(c.x, drawY);
      const sway = c.landed ? 0 : Math.sin(time * 4.5) * 0.14;
      ctx.rotate(sway);

      if (!c.landed) {
        const chuteImg = this.images && this.images.prop_parachute;
        if (chuteImg && (chuteImg.naturalWidth || chuteImg.width)) {
          const iw = chuteImg.naturalWidth || chuteImg.width;
          const ih = chuteImg.naturalHeight || chuteImg.height;
          const cw = 136;
          const ch = cw * (ih / iw);
          ctx.drawImage(chuteImg, -cw * 0.5, -68 - ch + 8, cw, ch);
        } else {
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(-24, -70); ctx.lineTo(-56, -138);
          ctx.moveTo(0, -70); ctx.lineTo(0, -146);
          ctx.moveTo(24, -70); ctx.lineTo(56, -138);
          ctx.stroke();
          ctx.fillStyle = c.isOverdrive ? '#7e22ce' : '#4d7c0f';
          ctx.strokeStyle = '#0a0c10'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, -138, 58, Math.PI, 0); ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
      } else {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const grd = ctx.createRadialGradient(0, -38, 6, 0, -38, c.isOverdrive ? 82 : 62);
        if (c.isOverdrive) {
          grd.addColorStop(0, 'rgba(232, 121, 249, ' + (0.62 + Math.sin(time * 9) * 0.18) + ')');
          grd.addColorStop(0.55, 'rgba(250, 204, 21, 0.28)');
          grd.addColorStop(1, 'rgba(168, 85, 247, 0)');
        } else {
          grd.addColorStop(0, 'rgba(250, 204, 21, ' + (0.48 + Math.sin(time * 7) * 0.16) + ')');
          grd.addColorStop(0.55, 'rgba(250, 204, 21, 0.16)');
          grd.addColorStop(1, 'rgba(250, 204, 21, 0)');
        }
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(0, -38, c.isOverdrive ? 82 : 62, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      const img = this.images.prop_crate;
      if (img) {
        const ratio = img.width / img.height;
        const dh = c.isOverdrive ? 84 : 76, dw = dh * ratio;
        ctx.drawImage(img, -dw * 0.5, -dh, dw, dh);
      }
      if (c.isOverdrive) {
        const langC = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
        const cLbl = langC === 'ru' ? '⚡ ПЕРЕГРУЗКА' : '⚡ OVERDRIVE';
        ctx.font = '900 12px "Segoe UI", system-ui, sans-serif';
        const pw = Math.max(106, ctx.measureText(cLbl).width + 18);
        const py = -120 + Math.sin(time * 7.5) * 4;
        ctx.fillStyle = 'rgba(59, 7, 100, 0.95)';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.2;
        this._roundRectPath(ctx, -pw * 0.5, py, pw, 22, 6);
        ctx.fill(); ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fef08a';
        ctx.fillText(cLbl, 0, py + 15.5);
      } else if (c.landed) {
        // Bouncing walk-over pickup chevron so player knows to walk up & collect!
        const bob = Math.sin(time * 6.5) * 4;
        ctx.fillStyle = '#4ade80';
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-11, -94 + bob);
        ctx.lineTo(11, -94 + bob);
        ctx.lineTo(0, -81 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    },

    _drawBioNest(ctx, ns, time) {
      this._drawShadow(ctx, ns.x, ns.y + 5, 74);
      ctx.save();
      ctx.translate(ns.x, ns.y);

      const pulse = 1 + Math.sin(time * 5.0 + (ns.pulsePhase || 0)) * 0.045;
      const flash = ns.hitFlash > 0;

      // High-contrast crimson-amber bioluminescent aura via cached sprite + rising glowing spores!
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const nSpr = this._getGlowSprite ? this._getGlowSprite('251, 113, 133') : null;
      if (nSpr) {
        ctx.globalAlpha = 0.55;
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

      const cocImg = (flash && this.whiteCache.prop_cocoon) ? this.whiteCache.prop_cocoon : this.images.prop_cocoon;
      if (cocImg && cocImg.width) {
        const dh = 178;
        const dw = dh * (cocImg.width / cocImg.height);
        ctx.save();
        ctx.scale(pulse, 2 - pulse);
        ctx.drawImage(cocImg, -dw * 0.5, -dh + 6, dw, dh);
        ctx.restore();
      }

      // Overhead Crisp Sans-Serif Pill Nameplate + Crimson-Amber HP Bar (zero flickering Impact stroke!)
      const frac = Math.max(0, ns.hp / ns.maxHp);
      ctx.fillStyle = 'rgba(9, 12, 20, 0.94)';
      ctx.fillRect(-58, -190, 116, 12);
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(-58, -190, 116, 12);
      ctx.fillStyle = frac > 0.35 ? '#f43f5e' : '#facc15';
      ctx.fillRect(-56, -188, 112 * frac, 8);

      const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      const lbl = lang === 'ru' ? 'БИО-КОКОН' : 'BIO-COCOON';
      ctx.font = '800 13px "Segoe UI", "Trebuchet MS", system-ui, sans-serif';
      const pillW = Math.max(106, ctx.measureText(lbl).width + 22);
      ctx.fillStyle = 'rgba(15, 10, 24, 0.94)';
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2.0;
      this._roundRectPath(ctx, -pillW * 0.5, -217, pillW, 22, 6);
      ctx.fill(); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe4e6';
      ctx.fillText(lbl, 0, -201.5);
      ctx.restore();
    },

    _drawCompanion(ctx, dog, time) {
      this._drawShadow(ctx, dog.x, dog.y + 4, 48);
      if (global.ZDPuppet) {
        global.ZDPuppet.queueDog({
          x: dog.x, y: dog.y, height: 102, flipX: dog.facing,
          moving: !!dog.moving, stridePhase: dog.animTime * 15,
          lunge: dog.lungeTimer > 0 ? Math.sin((dog.lungeTimer / 0.22) * Math.PI) : 0,
          time: time
        });
      }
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

      // Exhaust smoke puffs from right exhaust pipe!
      for (let sm = 0; sm < 3; sm++) {
        const ph = (time * 1.1 + sm * 0.33) % 1;
        const sx = 54 + ph * 22 + Math.sin(time * 4 + sm) * 4;
        const sy = -104 - ph * 48;
        ctx.fillStyle = 'rgba(148, 163, 184, ' + ((1 - ph) * 0.42).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(sx, sy, 6 + ph * 12, 0, Math.PI * 2); ctx.fill();
      }

      const genImg = (flash && this.whiteCache.prop_generator) ? this.whiteCache.prop_generator : this.images.prop_generator;
      if (genImg && genImg.width) {
        const dh = 154;
        const dw = dh * (genImg.width / genImg.height);
        ctx.drawImage(genImg, -dw * 0.5 + rumble, -dh + 4, dw, dh);
      }

      // Live crackling cyan Tesla plasma glow & arcs on top coil!
      if (!flash) {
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

      const frac = Math.max(0, gen.hp / gen.maxHp);
      ctx.fillStyle = 'rgba(9, 12, 20, 0.90)';
      ctx.fillRect(-62, -186, 124, 13);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(-62, -186, 124, 13);
      ctx.fillStyle = frac > 0.35 ? '#38bdf8' : '#ef4444';
      ctx.fillRect(-60, -184, 120 * frac, 9);
      const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      const pctTxt = (lang === 'ru' ? 'ГЕНЕРАТОР ' : 'GENERATOR ') + Math.ceil(frac * 100) + '%';
      ctx.font = '800 13px "Segoe UI", "Trebuchet MS", system-ui, sans-serif';
      const gPillW = Math.max(122, ctx.measureText(pctTxt).width + 22);
      ctx.fillStyle = 'rgba(9, 15, 28, 0.94)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.0;
      this._roundRectPath(ctx, -gPillW * 0.5, -214, gPillW, 22, 6);
      ctx.fill(); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e0f2fe';
      ctx.fillText(pctTxt, 0, -198.5);
      ctx.restore();
    },

    _drawConvoyVan(ctx, van, time) {
      // Body, suspension and lights share a local scale. Keep labels in world units.
      const vehicleScale = .84;
      const dh = 298;
      const bodyImg = (van.hitFlash > 0 && this.whiteCache.prop_convoy_van_body)
        ? this.whiteCache.prop_convoy_van_body
        : (this.images.prop_convoy_van_body || this.images.prop_convoy_van);
      const wheelImg = (van.hitFlash > 0 && this.whiteCache.prop_convoy_wheel)
        ? this.whiteCache.prop_convoy_wheel
        : this.images.prop_convoy_wheel;
      const aspect = (bodyImg && bodyImg.width) ? (bodyImg.width / bodyImg.height) : (420 / 205);
      const dw = dh * aspect; // ~610px long armored truck!
      const sc = dh / 205;

      this._drawShadow(ctx, van.x, van.y + 2, 268*vehicleScale);
      ctx.save();
      ctx.translate(van.x, van.y - 5);
      ctx.save();
      ctx.scale(vehicleScale, vehicleScale);

      const speedFrac = Math.min(1, (van.curSpeed || 0) / Math.max(1, van.speed || 102));
      const sp = van.suspPhase || 0;
      // Independent sprung chassis suspension bounce + diesel idle purr + acceleration/braking pitch!
      const roadBounce = (Math.sin(sp * 2.1) * 2.5 + Math.sin(sp * 4.7) * 1.1) * speedFrac;
      const idlePurr = Math.sin(time * 32) * (van.blocked ? 1.1 : 0.55);
      const suspY = roadBounce + idlePurr;
      const pitch = (van.pitch || 0) + Math.sin(sp * 1.7) * 0.007 * speedFrac;
      const blockedJoltX = van.blocked ? Math.sin(time * 40) * 1.4 : 0;

      // 1. Sprung Chassis Group (tilts & bounces on suspension above the axles!)
      ctx.save();
      ctx.translate(blockedJoltX, -90 + suspY);
      ctx.rotate(pitch);
      ctx.translate(0, 90);

      // Diesel exhaust smoke puffs from upper-rear stack
      for (let sm = 0; sm < 4; sm++) {
        const ph = (time * (0.85 + speedFrac * 1.05) + sm * 0.25) % 1;
        const sx = -216 - ph * (42 + speedFrac * 34);
        const sy = -242 - ph * 52;
        ctx.fillStyle = 'rgba(148, 163, 184, ' + ((1 - ph) * (0.30 + speedFrac * 0.20)).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(sx, sy, 8 + ph * 18, 0, Math.PI * 2);
        ctx.fill();
      }

      // Warm halogen high-beam headlight cone ahead of the armored ram plow!
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const beamG = ctx.createLinearGradient(246, -110, 620, -82);
      beamG.addColorStop(0, 'rgba(254, 249, 195, 0.48)');
      beamG.addColorStop(0.52, 'rgba(253, 224, 71, 0.18)');
      beamG.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = beamG;
      ctx.beginPath();
      ctx.moveTo(244, -124);
      ctx.lineTo(620, -200);
      ctx.lineTo(620, 14);
      ctx.lineTo(244, -84);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (bodyImg && bodyImg.width) {
        ctx.drawImage(bodyImg, -dw * 0.5, -dh + 8, dw, dh);
      } else {
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 4;
        this._roundRectPath(ctx, -260, -268, 520, 260, 16);
        ctx.fill(); ctx.stroke();
      }

      // Live flashing amber roof emergency beacon strobe!
      const strobe = Math.max(0, Math.sin(time * 11.5));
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

      ctx.restore(); // end sprung chassis

      // 2. Road-Planted Rotating Off-Road Armored Wheels (Rear & Front axles!)
      if (wheelImg && wheelImg.width) {
        const wheelDiam = 79.5 * sc; // ~115.6px diameter matching the wheel arches 1:1!
        const rearWX = (121.5 - 210) * sc + blockedJoltX * 0.4;
        const frontWX = (321.5 - 210) * sc + blockedJoltX * 0.4;
        const baseWY = (164.0 - 205) * sc + 8;
        const rearHop = Math.sin(sp * 5.2) * 1.4 * speedFrac;
        const frontHop = Math.cos(sp * 5.2 + 0.9) * 1.4 * speedFrac;
        const rot = van.wheelRot || 0;

        const drawWheel = (wx, wy, rAng) => {
          ctx.save();
          ctx.translate(wx, wy);
          ctx.rotate(rAng);
          ctx.drawImage(wheelImg, -wheelDiam * 0.5, -wheelDiam * 0.5, wheelDiam, wheelDiam);
          ctx.restore();
        };
        drawWheel(rearWX, baseWY + rearHop, rot);
        drawWheel(frontWX, baseWY + frontHop, rot + 0.35);
      }

      // 3. Overhead Armored Van HP Bar + Blocked Alert Pill (positioned cleanly above roof cargo rack!)
      ctx.restore();
      ctx.translate(0, (1-vehicleScale)*298);
      const frac = Math.max(0, van.hp / van.maxHp);
      ctx.fillStyle = 'rgba(9, 12, 20, 0.92)';
      ctx.fillRect(-84, -308, 168, 13);
      ctx.strokeStyle = van.blocked ? '#f97316' : '#facc15';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(-84, -308, 168, 13);
      ctx.fillStyle = frac > 0.38 ? '#22c55e' : '#ef4444';
      ctx.fillRect(-82, -306, 164 * frac, 9);

      const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      const statusTxt = van.blocked
        ? (lang === 'ru' ? '⚠ РАСЧИСТИ ПУТЬ ПЕРЕД ТАРАНОМ!' : '⚠ CLEAR THE PLOW!')
        : ((lang === 'ru' ? 'БРОНЕФУРГОН ' : 'CONVOY VAN ') + Math.ceil(frac * 100) + '%');
      ctx.font = '800 13px "Segoe UI", "Trebuchet MS", system-ui, sans-serif';
      const pw = Math.max(156, ctx.measureText(statusTxt).width + 24);
      ctx.fillStyle = van.blocked ? 'rgba(124, 45, 18, 0.95)' : 'rgba(9, 15, 28, 0.94)';
      ctx.strokeStyle = van.blocked ? '#fb923c' : '#facc15';
      ctx.lineWidth = 2.0;
      this._roundRectPath(ctx, -pw * 0.5, -336, pw, 23, 6);
      ctx.fill(); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = van.blocked ? '#ffedd5' : '#fef9c3';
      ctx.fillText(statusTxt, 0, -320);
      ctx.restore();
    },

    _drawCivilian(ctx, civ, time) {
      const leaving = Math.min(1, (civ.entered || 0) / .32);
      if (leaving >= 1) return;
      const scale = 1 - leaving * .17;
      this._drawShadow(ctx, civ.x, civ.y + 4 - 15*leaving, 40*scale);
      // Use Tactical Warrior Victoria ('vika') matching her comic book outfit & aligned torso (NOT white nurse shirt 'civ_vika'!)
      const rawId = (civ.spriteKey || 'hero_vika').replace('hero_', '').replace('_body', '');
      const civId = (rawId === 'civ_vika') ? 'vika' : rawId;
      if (global.ZDPuppet) {
        global.ZDPuppet.queueHero(civId, {
          x: civ.x, y: civ.y - 15*leaving, height: 154*scale, flipX: civ.facing || 1,
          moving: !!civ.moving, stridePhase: (civ.animTime || 0) * 12,
          hurt: civ.hitFlash > 0, player: null, time: time + (civ.wavePhase || 0)
        });
      }
      ctx.save();
      ctx.translate(civ.x, civ.y + 36);
      // Keep her status out of the weapon/reload area when the actors cross.
      const p = global.GameEngine.player;
      if (civ.exiting || (p && Math.abs(p.x-civ.x) < 85)) return;
      const hp = Math.max(0, Math.min(1, (civ.hp ?? 100) / (civ.maxHp || 100)));
      const ru = global.I18n.getLang() === 'ru';
      const victoria = global.GameEngine.dayConfig?.day === 4;
      const name = victoria ? (ru ? 'ВИКТОРИЯ' : 'VICTORIA') : (ru ? 'СПУТНИК' : 'ESCORT');
      ctx.save();
      ctx.translate(civ.x, civ.y - 174);
      ctx.beginPath();
      ctx.moveTo(-44,-14);ctx.lineTo(42,-14);ctx.lineTo(42,4);ctx.lineTo(36,10);ctx.lineTo(-44,10);ctx.closePath();
      ctx.fillStyle='#101825';ctx.fill();ctx.strokeStyle='#090d16';ctx.lineWidth=2;ctx.stroke();
      ctx.font='700 12px Oswald, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillStyle='#ffedc8';ctx.fillText(name,0,-4,76);
      ctx.fillStyle='#544631';ctx.fillRect(-42,5,80,3);
      ctx.fillStyle=hp>.36?'#edb554':'#f15c3a';ctx.fillRect(-42,5,80*hp,3);
      ctx.restore();
    },

    _drawPickup(ctx, item, time) {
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
      } else if (item.type === 'ammo') {
        ctx.fillStyle = '#4d7c0f';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.fillRect(-12, -9, 24, 18);
        ctx.strokeRect(-12, -9, 24, 18);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-7, -4, 3.5, 8);
        ctx.fillRect(-1.5, -4, 3.5, 8);
        ctx.fillRect(4, -4, 3.5, 8);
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
      if (!bc || bc.collected || bc.unlocked === false) return;
      const bob = Math.sin(time * 5.2 + (bc.pulsePhase || 0)) * 4;
      this._drawShadow(ctx, bc.x, bc.y + 4, 38);
      ctx.save();
      ctx.translate(bc.x, bc.y);

      // Vertical emerald biohazard beacon beam so active unlocked case is unmistakable down the street!
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const bg = ctx.createLinearGradient(0, -180, 0, -10);
      bg.addColorStop(0, 'rgba(74, 222, 128, 0)');
      bg.addColorStop(0.55, 'rgba(74, 222, 128, 0.20)');
      bg.addColorStop(1, 'rgba(34, 197, 94, 0.48)');
      ctx.fillStyle = bg;
      ctx.fillRect(-26, -180, 52, 175);
      ctx.restore();

      ctx.translate(0, -28 + bob);
      const bcImg = this.images && this.images.prop_bio_case;
      if (bcImg && (bcImg.naturalWidth || bcImg.width)) {
        const iw = bcImg.naturalWidth || bcImg.width;
        const ih = bcImg.naturalHeight || bcImg.height;
        const dh = 76;
        const dw = dh * (iw / ih);
        ctx.drawImage(bcImg, -dw * 0.5, -dh * 0.56, dw, dh);
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#07090d';
        ctx.lineWidth = 3.5;
        this._roundRectPath(ctx, -34, -27, 68, 48, 8);
        ctx.fill(); ctx.stroke();
      }

      const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      const num = (bc.id || 0) + 1;
      const lbl = (lang === 'ru' ? 'БИО-КЕЙС #' : 'BIO-CASE #') + num;
      ctx.font = '800 11.5px "Segoe UI", system-ui, sans-serif';
      const pw = Math.max(92, ctx.measureText(lbl).width + 18);
      ctx.fillStyle = 'rgba(6, 36, 24, 0.94)';
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2;
      this._roundRectPath(ctx, -pw * 0.5, -64, pw, 20, 6);
      ctx.fill(); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#dcfce7';
      ctx.fillText(lbl, 0, -50);
      ctx.restore();
    },

    _drawBioDropZone(ctx, dropX, gy, collected, total, time) {
      const carrying = !!(global.PropsSystem && global.PropsSystem.carryingBioCase);
      const ready = carrying || (collected >= total && total > 0);
      ctx.save();
      ctx.translate(dropX, gy);
      const pulse = 0.55 + Math.sin(time * (ready ? 8.5 : 4.0)) * 0.25;

      // Glowing Extraction Pad Ring on Pavement
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = ready ? ('rgba(74, 222, 128, ' + (pulse * 0.42).toFixed(3) + ')') : 'rgba(56, 189, 248, 0.18)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 96, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      if (ready) {
        const beam = ctx.createLinearGradient(0, -240, 0, 0);
        beam.addColorStop(0, 'rgba(74, 222, 128, 0)');
        beam.addColorStop(1, 'rgba(74, 222, 128, 0.36)');
        ctx.fillStyle = beam;
        ctx.fillRect(-68, -240, 136, 244);
      }
      ctx.restore();

      ctx.strokeStyle = ready ? '#4ade80' : '#38bdf8';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.ellipse(0, 4, 92, 20, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      const txt = ready
        ? (lang === 'ru' ? '★ СДАЙ БИО-КЕЙС СЮДА!' : '★ DELIVER CASE HERE!')
        : ((lang === 'ru' ? 'ТОЧКА СБОРА (' : 'DROP ZONE (') + collected + '/' + total + ')');
      ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
      const pw = Math.max(152, ctx.measureText(txt).width + 22);
      const py = -175 + Math.sin(time * 5) * 4;
      ctx.fillStyle = ready ? 'rgba(20, 83, 45, 0.95)' : 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = ready ? '#4ade80' : '#38bdf8';
      ctx.lineWidth = 2.2;
      this._roundRectPath(ctx, -pw * 0.5, py, pw, 24, 7);
      ctx.fill(); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(txt, 0, py + 16.5);
      ctx.restore();
    },

    _drawSubwayTrainDeck(ctx, eng, groundY, time) {
      const carImg = this.images.train_car_comic;
      const scroll = eng.trainScrollX || 0;
      const carW = 768;
      const carH = carImg && carImg.width ? Math.round(carW * (carImg.height / carImg.width)) : 280;
      // Roof walkway sits flush at groundY (with ~8px roof hatch lip); steel rails sit directly beneath bogie wheels!
      const carTopY = groundY - 8;
      const railY = carTopY + carH - 4;
      const rattleY = Math.sin(time * 40) * 1.1;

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
          }
        }
      } else {
        ctx.fillStyle = '#334155';
        ctx.fillRect(visLeft - 60, carTopY, (visRight - visLeft) + 120, 210);
      }
      ctx.restore();

      // 3. Flying Orange Friction Sparks Shooting from Visible Rail Bogies (EXPLODES into fiery brake showers during Emergency Braking!)
      const isBraking = (eng.trainBrakeState === 'warn' || eng.trainBrakeState === 'brake');
      const sparkCount = isBraking ? 8 : 2;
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
      ctx.fillStyle = 'rgba(8, 47, 73, 0.82)';
      ctx.strokeStyle = '#0ea5e9';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 4, hw, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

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

    _drawStreetHazard(ctx, hz, time) {
      if (!hz || hz.exploded || hz.kind === 'shock_junction') return;
      const flash = hz.hitFlash > 0;
      const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      ctx.save();
      ctx.translate(hz.x, hz.y);

      if (hz.kind === 'fuel_tank') {
        this._drawShadow(ctx, 0, 7, 108);
        const fImg = (flash && this.whiteCache.prop_fuel_tank) ? this.whiteCache.prop_fuel_tank : this.images.prop_fuel_tank;
        if (fImg && fImg.width) {
          const dh = 152, dw = dh * (fImg.width / fImg.height);
          ctx.drawImage(fImg, -dw * 0.5, -dh + 6, dw, dh);
        } else {
          ctx.fillStyle = flash ? '#fef08a' : '#dc2626';
          ctx.strokeStyle = '#07090d'; ctx.lineWidth = 3.2;
          this._roundRectPath(ctx, -84, -96, 168, 86, 24);
          ctx.fill(); ctx.stroke();
        }
      } else if (hz.kind === 'alarm_car') {
        // Keep the siren, reflections and plate in the same local coordinates.
        ctx.scale(.843,.843);
        this._drawShadow(ctx, 0, 6, 202);
        this._drawShadow(ctx, -127, 6, 54);
        this._drawShadow(ctx, 131, 6, 54);
        const sirenOn = hz.triggered && hz.alarmTimer > 0;
        const shakeX = sirenOn ? Math.sin(time * 48) * 2.4 : 0;
        ctx.translate(shakeX, 0);

        if (sirenOn && Math.sin(time * 18) > 0) {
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
          const dh = 208, dw = dh * (cImg.width / cImg.height);
          ctx.drawImage(cImg, -dw * 0.5, -dh + 8, dw, dh);
          if (flash) {
            ctx.save();
            ctx.globalAlpha = .25;
            ctx.globalCompositeOperation='lighter';
            ctx.drawImage(cImg, -dw * 0.5, -dh + 8, dw, dh);
            ctx.restore();
          }
        } else {
          ctx.fillStyle = flash ? '#fef08a' : '#2563eb';
          ctx.strokeStyle = '#07090d'; ctx.lineWidth = 3.5;
          this._roundRectPath(ctx, -148, -88, 296, 76, 12);
          ctx.fill(); ctx.stroke();
        }

        // Flashing red/blue police roof lightbar glow!
        const phase = Math.sin(time * (sirenOn ? 26 : 6));
        if (Math.abs(phase) > 0.15) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const isRed = phase > 0;
          const rg = ctx.createRadialGradient(isRed ? -12 : 12, -186, 3, isRed ? -12 : 12, -186, sirenOn ? 64 : 28);
          rg.addColorStop(0, isRed ? 'rgba(254, 202, 202, 0.94)' : 'rgba(191, 219, 254, 0.94)');
          rg.addColorStop(0.5, isRed ? 'rgba(239, 68, 68, 0.45)' : 'rgba(59, 130, 246, 0.45)');
          rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath(); ctx.arc(isRed ? -12 : 12, -186, sirenOn ? 64 : 28, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        const tag = sirenOn
          ? ((lang === 'ru' ? 'ПРИМАНКА  ' : 'LURE  ') + Math.ceil(hz.alarmTimer) + (lang === 'ru' ? ' с' : 's'))
          : (lang === 'ru' ? 'СИГНАЛКА' : 'CAR ALARM');
        ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
        const tw = Math.max(92, ctx.measureText(tag).width + 18);
        ctx.fillStyle = sirenOn ? 'rgba(127, 29, 29, 0.95)' : 'rgba(15, 23, 42, 0.90)';
        ctx.strokeStyle = sirenOn ? '#ffbc52' : '#ad9272';
        ctx.lineWidth = 2.0;
        this._roundRectPath(ctx, -tw * 0.5, -218, tw, 22, 6);
        ctx.fill(); ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(tag, 0, -203);
      }
      ctx.restore();
    }
  });
})(window);
