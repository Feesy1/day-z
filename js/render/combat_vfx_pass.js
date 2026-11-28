(function (global) {
  'use strict';

  // Renderer Module 4/5: Decals, Shells, Gore Bursts, Projectiles, Beams, Slashes, Particles & Combat Texts
  const GameRenderer = global.GameRenderer = global.GameRenderer || {};
  Object.assign(GameRenderer, {
    _drawDecalsPass(ctx, eng, camL, camR) {
      // 2. Persistent street decals (culled to active camera frustum!)
      for (let i = 0; i < eng.decals.length; i++) {
        const d = eng.decals[i];
        if (d.x + d.r < camL || d.x - d.r > camR) continue;
        ctx.save();
        ctx.globalAlpha = Math.min(0.9, d.life / 3);
        if (d.kind === 'scorch') {
          const g = ctx.createRadialGradient(d.x, d.y, 4, d.x, d.y, d.r);
          g.addColorStop(0, 'rgba(10, 8, 8, 0.92)');
          g.addColorStop(0.6, 'rgba(30, 18, 12, 0.5)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(d.x, d.y, d.r, d.r * 0.32, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (d.kind === 'wallSplat') {
          const isAcid = !!d.isAcid;
          const lbs = d.lobes || [];
          ctx.fillStyle = isAcid ? 'rgba(63, 98, 18, 0.85)' : 'rgba(72, 4, 12, 0.86)';
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r * 0.46, 0, Math.PI * 2);
          for (let li = 0; li < lbs.length; li++) {
            const lb = lbs[li];
            ctx.moveTo(d.x + lb.ox + lb.rad * 0.62, d.y + lb.oy);
            ctx.arc(d.x + lb.ox, d.y + lb.oy, lb.rad * 0.62, 0, Math.PI * 2);
          }
          ctx.fill();
          ctx.fillStyle = isAcid ? 'rgba(132, 204, 22, 0.82)' : 'rgba(190, 12, 24, 0.88)';
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r * 0.36, 0, Math.PI * 2);
          for (let li = 0; li < lbs.length; li++) {
            const lb = lbs[li];
            ctx.moveTo(d.x + lb.ox + lb.rad * 0.46, d.y + lb.oy);
            ctx.arc(d.x + lb.ox, d.y + lb.oy, lb.rad * 0.46, 0, Math.PI * 2);
          }
          ctx.fill();
        } else {
          // Volumetric 3-tone Zombie Diary glossy blood splatter pool + satellite droplets!
          const isAcid = !!d.isAcid;
          const lbs = d.lobes || [];
          const drs = d.drops || [];
          // 1. Dark coagulated rim
          ctx.fillStyle = isAcid ? '#365314' : '#3f040b';
          ctx.beginPath();
          ctx.ellipse(d.x, d.y + 1, d.r * 0.90, d.r * 0.27, 0, 0, Math.PI * 2);
          for (let li = 0; li < lbs.length; li++) {
            const lb = lbs[li];
            ctx.moveTo(d.x + lb.ox + lb.rad * 1.08, d.y + lb.oy + 1);
            ctx.ellipse(d.x + lb.ox, d.y + lb.oy + 1, lb.rad * 1.08, lb.rad * 0.36, 0, 0, Math.PI * 2);
          }
          for (let di = 0; di < drs.length; di++) {
            const dr = drs[di];
            ctx.moveTo(d.x + dr.ox + dr.rx + 1, d.y + dr.oy);
            ctx.ellipse(d.x + dr.ox, d.y + dr.oy, dr.rx + 1, dr.ry + 0.6, 0, 0, Math.PI * 2);
          }
          ctx.fill();

          // 2. Deep arterial crimson pool
          ctx.fillStyle = isAcid ? '#65a30d' : '#9e0a18';
          ctx.beginPath();
          ctx.ellipse(d.x, d.y, d.r * 0.84, d.r * 0.24, 0, 0, Math.PI * 2);
          for (let li = 0; li < lbs.length; li++) {
            const lb = lbs[li];
            ctx.moveTo(d.x + lb.ox + lb.rad, d.y + lb.oy);
            ctx.ellipse(d.x + lb.ox, d.y + lb.oy, lb.rad, lb.rad * 0.32, 0, 0, Math.PI * 2);
          }
          for (let di = 0; di < drs.length; di++) {
            const dr = drs[di];
            ctx.moveTo(d.x + dr.ox + dr.rx, d.y + dr.oy);
            ctx.ellipse(d.x + dr.ox, d.y + dr.oy, dr.rx, dr.ry, 0, 0, Math.PI * 2);
          }
          ctx.fill();

          // 3. Wet bright scarlet core + glossy specular highlight
          if (d.kind !== 'miniDrop') {
            ctx.fillStyle = isAcid ? '#a3e635' : '#dc1424';
            ctx.beginPath();
            ctx.ellipse(d.x - d.r * 0.06, d.y - d.r * 0.02, d.r * 0.56, d.r * 0.15, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = isAcid ? 'rgba(236, 252, 203, 0.38)' : 'rgba(255, 165, 175, 0.34)';
            ctx.beginPath();
            ctx.ellipse(d.x - d.r * 0.18, d.y - d.r * 0.06, d.r * 0.22, d.r * 0.045, -0.12, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }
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
      // 8. Velocity-Stretched Blood Teardrops, Gunsmoke Puffs, Billowing Explosion Clouds & Shockwave Rings (camera-culled)!
      for (let i = 0; i < eng.particles.length; i++) {
        const p = eng.particles[i];
        if (p.x + p.size * 2 < camL || p.x - p.size * 2 > camR) continue;
        ctx.save();
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        if (p.additive) ctx.globalCompositeOperation = 'lighter';
        if (p.machRing) {
          // Supersonic .408 CheyTac vertical-ellipse Mach air-shockwave ring!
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
          // Velocity-aligned stretched comic blood teardrop with dark coagulated outline!
          const ang = Math.atan2(p.vy || 0, p.vx || 1);
          const spd = Math.hypot(p.vx || 0, p.vy || 0);
          const stretch = Math.min(2.4, 1.0 + spd / 280);
          const r = Math.max(2.0, p.size * (0.45 + alpha * 0.55));
          ctx.translate(p.x, p.y);
          ctx.rotate(ang);
          ctx.fillStyle = '#3b040a';
          ctx.beginPath();
          ctx.ellipse(0, 0, r * stretch + 1.1, r * 0.68 + 1.1, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = p.color || '#dc1424';
          ctx.beginPath();
          ctx.ellipse(0, 0, r * stretch, r * 0.68, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.muzzleSmoke) {
          const r = Math.max(2.5, p.size * (1.25 - alpha * 0.5));
          ctx.fillStyle = 'rgba(148, 163, 184, ' + (alpha * 0.20).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1.5, p.size * (p.grow ? (1.4 - alpha * 0.6) : alpha + 0.3)), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    },

    _drawFloatingTextsPass(ctx, eng, camL, camR) {
      // 9. Crisp Comic Floating Damage / Crit / Loot Texts (camera-culled)
      ctx.textAlign = 'center';
      for (let i = 0; i < eng.texts.length; i++) {
        const ft = eng.texts[i];
        if (ft.x < camL || ft.x > camR) continue;
        ctx.save();
        const a = Math.max(0, Math.min(1, ft.life / (ft.maxLife * 0.7)));
        ctx.globalAlpha = a;
        const scale = ft.big ? (1.1 + Math.max(0, (ft.life - ft.maxLife * 0.75) * 1.5)) : 1;
        ctx.translate(ft.x, ft.y);
        ctx.scale(scale, scale);
        ctx.font = (ft.big ? '900 26px' : '900 17px') + ' "Segoe UI", system-ui, sans-serif';
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = '#090b10';
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
      }
    },

    _drawCorpseGoreStump(ctx, c) {
      if (!c || (!c.decapitated && !c.splitHalf)) return;
      const prog = 1 - Math.max(0, c.life / c.maxLife);
      if (prog < 0.08) return;
      const alpha = Math.max(0, Math.min(1, c.life / Math.min(2.0, c.maxLife * 0.35)));
      const dir = -c.facing || 1;
      const sx = c.x + dir * (c.height * 0.34);
      const sy = c.y - 6;
      const isAcid = c.type === 'spitter';
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(sx, sy);
      ctx.fillStyle = isAcid ? '#3f6212' : '#4c050d';
      ctx.strokeStyle = '#090b10';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 10, 0.15 * dir, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = isAcid ? '#84cc16' : '#dc1424';
      ctx.beginPath();
      ctx.ellipse(-2 * dir, -1, 13, 7, 0.15 * dir, 0, Math.PI * 2);
      ctx.fill();
      // Jagged dark-crimson torn flesh splatter (ZERO cartoon white dog-bone!)
      ctx.fillStyle = isAcid ? '#4d7c0f' : '#7f1d1d';
      ctx.beginPath();
      ctx.arc(6 * dir, -2, 5.5, 0, Math.PI * 2);
      ctx.arc(11 * dir, 2, 4.0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    },

    _drawMuzzleDecal(ctx, md) {
      const a = Math.max(0, md.life / md.maxLife);
      const grow = 0.72 + (1 - a) * 0.48;
      const sc = (md.scale || 1) * grow;
      ctx.save();
      ctx.translate(md.x, md.y);
      ctx.scale(md.facing || 1, 1);
      ctx.rotate(md.rot || 0);
      ctx.globalAlpha = Math.min(1, a * 1.25);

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
        // Crisp metallic ricochet star on saucepan / riot shield!
        ctx.strokeStyle = imp.isPot ? '#fef08a' : '#7dd3fc';
        ctx.lineWidth = 2.6;
        for (let i = 0; i < imp.spikes.length; i++) {
          const sp = imp.spikes[i];
          const r1 = sp.len * (0.35 + prog * 0.75);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(sp.ang) * r1, Math.sin(sp.ang) * r1);
          ctx.stroke();
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(0, 0, 5.5 * a, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        return;
      }

      // Visceral Zombie Diary Flesh Entry Wound Splash Decal!
      const isAcid = imp.color && imp.color.indexOf('84cc16') !== -1;
      const expand = 0.65 + prog * 0.62;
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
      ctx.save();
      ctx.translate(bb.x, bb.y);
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

    _drawScreenBloodSplatter(ctx, w, h, intensity) {
      ctx.save();
      ctx.globalAlpha = intensity * 0.65;
      // Crimson edge glow
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.28, w * 0.5, h * 0.5, w * 0.68);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(210, 12, 22, 0.85)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Jagged multi-lobe dripping crimson comic blood splatters hugging the camera glass (ZD2 Prison Yard signature!)
      ctx.fillStyle = 'rgba(205, 10, 22, 0.88)';
      const splats = [
        [20, 42, 46, 5], [76, 18, 22, 4], [14, 148, 28, 5], [16, h * 0.48, 36, 6], [28, h - 54, 54, 6], [96, h - 20, 26, 4],
        [w - 22, 48, 50, 6], [w - 84, 22, 24, 4], [w - 14, h * 0.44, 42, 6], [w - 20, h - 58, 56, 6], [w - 92, h - 22, 28, 4]
      ];
      for (let i = 0; i < splats.length; i++) {
        const b = splats[i];
        ctx.beginPath();
        ctx.arc(b[0], b[1], b[2] * 0.65, 0, Math.PI * 2);
        for (let k = 0; k < b[3]; k++) {
          const ang = (k / b[3]) * Math.PI * 2 + i * 0.7;
          const dist = b[2] * (0.55 + ((i + k) % 3) * 0.22);
          const rad = b[2] * (0.22 + ((i * 2 + k) % 3) * 0.12);
          ctx.moveTo(b[0] + Math.cos(ang) * dist + rad, b[1] + Math.sin(ang) * dist);
          ctx.arc(b[0] + Math.cos(ang) * dist, b[1] + Math.sin(ang) * dist, rad, 0, Math.PI * 2);
        }
        // Subtle vertical blood drip streak
        ctx.rect(b[0] - 4, b[1], 8, b[2] * 1.15);
        ctx.fill();
      }
      ctx.restore();
    },

    _drawAcidPool(ctx, pool, time) {
      const a = Math.min(0.85, pool.life / 1.4);
      ctx.save();
      ctx.globalAlpha = a;
      const g = ctx.createRadialGradient(pool.x, pool.y, 4, pool.x, pool.y, pool.r);
      g.addColorStop(0, 'rgba(190, 255, 70, 0.92)');
      g.addColorStop(0.65, 'rgba(101, 220, 22, 0.75)');
      g.addColorStop(1, 'rgba(50, 140, 10, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(pool.x, pool.y, pool.r, pool.r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ecfccb';
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 3; i++) {
        const ph = (time * 2.2 + i * 0.33 + pool.x * 0.01) % 1;
        const bx = pool.x + Math.sin(i * 2.7 + pool.x) * pool.r * 0.52;
        const by = pool.y + Math.cos(i * 3.1) * pool.r * 0.14 - ph * 9;
        ctx.beginPath();
        ctx.arc(bx, by, 2.8 + ph * 4.8, 0, Math.PI * 2);
        ctx.stroke();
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
      // Heavy Comic Military Strike Fighter Jet streaking across the sky + heavy bombs!
      const jetImg = this.images.jet_fighter;
      const bombImg = this.images.airstrike_bomb;
      const gy = as.groundY || 600;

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
      ctx.translate(sl.x, sl.y);
      ctx.scale(sl.facing, 1);

      if (sl.isSteelBlade) {
        // Authentic Razor-Sharp Silver-Steel Katana Wind Crescent (ZERO oversized sci-fi laser!)
        const r = sl.radius * (0.88 + prog * 0.14);
        ctx.globalAlpha = Math.min(1, a * 1.15);

        // Cold blue-steel outer air-cut shadow
        ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
        ctx.beginPath();
        ctx.arc(0, 0, r + 6 * a, -0.88, 0.82);
        ctx.arc(-10, 0, Math.max(12, r - 11 * a), 0.82, -0.88, true);
        ctx.closePath();
        ctx.fill();

        // Crisp pure silver-white blade gleam
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(2, 0, r + 2 * a, -0.80, 0.76);
        ctx.arc(-6, 0, Math.max(14, r - 6 * a), 0.76, -0.80, true);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.5, 3.8 * a);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(3, 0, r + 1, -0.74, 0.70);
        ctx.stroke();
        ctx.restore();
        return;
      }

      ctx.globalAlpha = a;
      ctx.globalCompositeOperation = 'lighter';
      const r = sl.radius * (0.9 + prog * 0.16);
      const col = sl.color || '#38bdf8';

      // Wide luminous energy crescent (Plasma Lightsaber / Boss heavy cleave!)
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, 0, r + 14 * a, -1.12, 1.05);
      ctx.arc(-14, 0, Math.max(10, r - 24 * a), 1.05, -1.12, true);
      ctx.closePath();
      ctx.fill();

      // Razor white-hot leading edge
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(2, 7.5 * a);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(4, 0, r + 2, -1.0, 0.96);
      ctx.stroke();

      // Trailing spark streaks along the arc
      ctx.fillStyle = '#fef9c3';
      for (let i = 0; i < 4; i++) {
        const ang = -0.8 + i * 0.55 + prog * 0.4;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * (r + 8), Math.sin(ang) * (r + 8), 3.5 * a, 0, Math.PI * 2);
        ctx.fill();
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
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(ep.x, ep.y, 2, ep.x, ep.y, ep.radius * 2.2);
      g.addColorStop(0, '#ecfccb');
      g.addColorStop(0.5, '#84ff2e');
      g.addColorStop(1, 'rgba(132, 255, 46, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ep.x, ep.y, ep.radius * 2.2, 0, Math.PI * 2);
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
    }
  });
})(window);
