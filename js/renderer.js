(function (global) {
  'use strict';

  // Renderer Module 5/5: Main Frame Coordinator (orchestrates 2D stage, WebGL ZDPuppet pass & VFX layers)
  const GameRenderer = global.GameRenderer = global.GameRenderer || {};
  Object.assign(GameRenderer, {
    renderWorld(ctx, w, h, eng) {
      this._ensureAmbient();
      const biome = global.GameData.BIOMES[eng.biomeKey] || global.GameData.BIOMES.suburbs;
      const bg = this._getSeamlessBg(biome.bg) || this._getSeamlessBg('bg_zd_street');
      const groundY = eng.groundY || Math.floor(h * 0.85);
      const camL = eng.cameraX - 200;
      const camR = eng.cameraX + w + 200;

      ctx.save();
      if (eng.shakeTime > 0) {
        const mag = eng.shakeMag * Math.min(1, eng.shakeTime / 0.22);
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }

      // 1. TRUE 1.0x WORLD-LOCKED PAVEMENT & WALL (or high-speed rushing tunnel in 'subway_train'!)
      const isTrainMode = !!(eng.dayConfig && eng.dayConfig.type === 'subway_train');
      const bgScrollX = eng.cameraX * 1.0 + (isTrainMode ? (eng.trainScrollX || 0) : 0);
      this._drawSeamlessBg(ctx, w, h, bg, bgScrollX, biome.tint, groundY);
      this._drawFlatGroundStrip(ctx, w, h, groundY, bgScrollX, eng.biomeKey, eng.time);

      // 1b. Depth-enhancing curb/road shadow gradient so every stage feels 2.5D volumetric!
      const curbGradY = Math.min(Math.floor(h * 0.74), groundY - 18);
      const depthG = ctx.createLinearGradient(0, curbGradY - 34, 0, h);
      depthG.addColorStop(0, 'rgba(5, 8, 16, 0)');
      depthG.addColorStop(0.28, 'rgba(5, 8, 16, 0.22)');
      depthG.addColorStop(0.75, 'rgba(6, 9, 18, 0.10)');
      depthG.addColorStop(1, 'rgba(3, 5, 11, 0.42)');
      ctx.fillStyle = depthG;
      ctx.fillRect(0, curbGradY - 34, w, h - (curbGradY - 34));

      ctx.save();
      ctx.translate(-eng.cameraX, 0);

      // 1b. Rich Atmospheric Comic Street Scenery (or Moving Subway Flatbed Train Deck!)
      if (isTrainMode && this._drawSubwayTrainDeck) {
        this._drawSubwayTrainDeck(ctx, eng, groundY, eng.time);
      } else {
        this._drawArenaScenery(ctx, eng.cameraX, w, h, groundY, eng.biomeKey, eng.time);
      }

      this._drawDecalsPass(ctx, eng, camL, camR);

      // 2b. Bubbling toxic acid puddles, roaring Napalm Fire Strips & Electrified Shock Puddles!
      if (eng.acidPools && eng.acidPools.length) {
        for (let i = 0; i < eng.acidPools.length; i++) {
          const ap = eng.acidPools[i];
          if (ap.x + ap.r >= camL && ap.x - ap.r <= camR) this._drawAcidPool(ctx, ap, eng.time);
        }
      }
      if (eng.fires && eng.fires.length && this._drawFireStrip) {
        for (let i = 0; i < eng.fires.length; i++) {
          const fz = eng.fires[i];
          const hw = fz.halfW || 65;
          if (fz.x + hw >= camL && fz.x - hw <= camR) this._drawFireStrip(ctx, fz, eng.time);
        }
      }
      if (eng.shockZones && eng.shockZones.length && this._drawShockZone) {
        for (let i = 0; i < eng.shockZones.length; i++) {
          const sz = eng.shockZones[i];
          const hw = sz.halfW || 145;
          if (sz.x + hw >= camL && sz.x - hw <= camR) this._drawShockZone(ctx, sz, eng.time);
        }
      }

      // 3. Extraction Beacon / Bio-Vaccine Drop Zone
      if (eng.dayConfig && (eng.dayConfig.type === 'reach' || eng.dayConfig.type === 'rescue' || eng.dayConfig.type === 'convoy')) {
        const bx = eng.dayConfig.type === 'rescue'
          ? (eng.worldWidth - 120)
          : ((eng.dayConfig.type === 'convoy' && eng.convoyVan && Number.isFinite(eng.convoyVan.targetX)) ? eng.convoyVan.targetX : eng.evacX);
        if (bx + 120 >= camL && bx - 120 <= camR) {
          this._drawEvacBeacon(ctx, bx, groundY, groundY, eng.time);
        }
      } else if (eng.dayConfig && eng.dayConfig.type === 'bio_retrieval' && global.PropsSystem && this._drawBioDropZone) {
        const dzX = global.PropsSystem.bioDropZoneX || 300;
        if (dzX + 140 >= camL && dzX - 140 <= camR) {
          this._drawBioDropZone(ctx, dzX, groundY, global.PropsSystem.bioCasesCollected || 0, (global.PropsSystem.bioCases || []).length || 3, eng.time);
        }
      }

      this._drawShellsPass(ctx, eng, camL, camR);

      // Begin synchronized GPU Spine-WebGL studio character pass (1:1 pixel-locked to eng.cameraX!)
      if (global.SpineWebGL) global.SpineWebGL.beginFrame(w, h, eng.cameraX);

      // 5. Modular Ragdoll Collapsing, Decapitated & Blade-Split Corpses (camera-culled)!
      if (eng.corpses && eng.corpses.length && global.ZDPuppet) {
        for (let i = 0; i < eng.corpses.length; i++) {
          const c = eng.corpses[i];
          if (c.x + 180 < camL || c.x - 180 > camR) continue;
          const prog = 1 - Math.max(0, c.life / c.maxLife);
          global.ZDPuppet.queueCorpse(c.bossId || c.type || 'walker', c.x, c.y + 6, c.height * 1.05, -c.facing, prog, !!c.decapitated, !!c.splitHalf, c.blood || '#dc2626', c.deathStyle, !!c.isCrawler);
        }
      }

      // 6. Depth-sorted baseline entities (zero per-frame object allocation via pooled slots + frustum culling!)
      let rCount = 0;
      const pool = this._renderPool;
      const view = this._renderView;
      const pushR = (kind, y, ref) => {
        let slot = pool[rCount];
        if (!slot) { slot = { kind: '', y: 0, ref: null }; pool[rCount] = slot; }
        slot.kind = kind; slot.y = y; slot.ref = ref;
        view[rCount] = slot;
        rCount++;
      };

      for (let i = 0; i < eng.barrels.length; i++) {
        const b = eng.barrels[i];
        if (b.x >= camL && b.x <= camR) pushR('barrel', b.y, b);
      }
      if (eng.streetHazards && eng.streetHazards.length) {
        for (let i = 0; i < eng.streetHazards.length; i++) {
          const hz = eng.streetHazards[i];
          if (!hz.exploded && hz.x + 170 >= camL && hz.x - 170 <= camR) pushR('streetHazard', hz.y - 1, hz);
        }
      }
      for (let i = 0; i < eng.crates.length; i++) {
        const c = eng.crates[i];
        if (c.x >= camL && c.x <= camR) pushR('crate', c.y, c);
      }
      if (eng.nests && eng.nests.length) {
        for (let i = 0; i < eng.nests.length; i++) {
          const n = eng.nests[i];
          if (!n.destroyed && n.x + 120 >= camL && n.x - 120 <= camR) pushR('nest', n.y - 1, n);
        }
      }
      if (eng.bioCases && eng.bioCases.length) {
        for (let i = 0; i < eng.bioCases.length; i++) {
          const bc = eng.bioCases[i];
          if (!bc.collected && bc.unlocked !== false && bc.x + 90 >= camL && bc.x - 90 <= camR) pushR('bioCase', bc.y + 1, bc);
        }
      }
      if (eng.generator && eng.generator.x + 160 >= camL && eng.generator.x - 160 <= camR) pushR('generator', eng.generator.y - 2, eng.generator);
      if (eng.convoyVan && eng.convoyVan.x + 280 >= camL && eng.convoyVan.x - 280 <= camR) pushR('convoyVan', eng.convoyVan.y - 3, eng.convoyVan);
      for (let i = 0; i < eng.civilians.length; i++) {
        const civ = eng.civilians[i];
        if (!civ.rescued && !civ.dead && civ.x >= camL && civ.x <= camR) pushR('civilian', civ.y - 3, civ);
      }
      for (let i = 0; i < eng.pickups.length; i++) {
        const pk = eng.pickups[i];
        if (pk.x >= camL && pk.x <= camR) pushR('pickup', pk.y + 8, pk);
      }
      if (eng.buffDrops) {
        for (let i = 0; i < eng.buffDrops.length; i++) {
          const bd = eng.buffDrops[i];
          if (bd.x >= camL && bd.x <= camR) pushR('buff', bd.y + 9, bd);
        }
      }
      for (let i = 0; i < eng.turrets.length; i++) {
        const tr = eng.turrets[i];
        if (tr.x >= camL && tr.x <= camR) pushR('turret', tr.y - 1, tr);
      }
      for (let i = 0; i < eng.zombies.length; i++) {
        const z = eng.zombies[i];
        if (z.x + 180 >= camL && z.x - 180 <= camR) pushR('zombie', z.y, z);
      }
      if (eng.companion) pushR('companion', eng.companion.y + 5, eng.companion);
      if (eng.player) pushR('player', eng.player.y + 4, eng.player);
      view.length = rCount;
      view.sort((a, b) => a.y - b.y);

      for (let i = 0; i < rCount; i++) {
        const r = view[i];
        if (r.kind === 'barrel') this._drawBarrel(ctx, r.ref, eng.time);
        else if (r.kind === 'streetHazard' && this._drawStreetHazard) this._drawStreetHazard(ctx, r.ref, eng.time);
        else if (r.kind === 'crate') this._drawCrate(ctx, r.ref, eng.time);
        else if (r.kind === 'nest') this._drawBioNest(ctx, r.ref, eng.time);
        else if (r.kind === 'bioCase') this._drawBioCase(ctx, r.ref, eng.time);
        else if (r.kind === 'generator') this._drawGenerator(ctx, r.ref, eng.time);
        else if (r.kind === 'convoyVan') this._drawConvoyVan(ctx, r.ref, eng.time);
        else if (r.kind === 'civilian') this._drawCivilian(ctx, r.ref, eng.time);
        else if (r.kind === 'pickup') this._drawPickup(ctx, r.ref, eng.time);
        else if (r.kind === 'buff') this._drawBuffDrop(ctx, r.ref, eng.time);
        else if (r.kind === 'turret') this._drawTurret(ctx, r.ref, eng.time);
        else if (r.kind === 'zombie') this._drawZombie(ctx, r.ref, eng.time);
        else if (r.kind === 'companion') this._drawCompanion(ctx, r.ref, eng.time);
        else if (r.kind === 'player') this._drawPlayer(ctx, r.ref, eng);
      }

      // 6b. Skeletal Gore: 1:1 Painted Severed Heads, Arms & Legs (camera-culled)
      if (eng.flyingHeads && eng.flyingHeads.length && global.ZDPuppet) {
        for (let i = 0; i < eng.flyingHeads.length; i++) {
          const fh = eng.flyingHeads[i];
          if (fh.x < camL || fh.x > camR) continue;
          ctx.save();
          ctx.globalAlpha = Math.min(1, fh.life);
          this._drawShadow(ctx, fh.x, fh.groundY + 2, 18);
          ctx.restore();
          global.ZDPuppet.queueSeveredHead(fh.rigKey || fh.type || 'walker', fh.x, fh.y, fh.height, fh.flipX, fh.rot);
        }
      }
      if (eng.flyingArms && eng.flyingArms.length && global.ZDPuppet) {
        for (let i = 0; i < eng.flyingArms.length; i++) {
          const fa = eng.flyingArms[i];
          if (fa.x < camL || fa.x > camR) continue;
          ctx.save();
          ctx.globalAlpha = Math.min(1, fa.life);
          this._drawShadow(ctx, fa.x, fa.groundY + 2, 13);
          ctx.restore();
          global.ZDPuppet.queueSeveredArm(fa.rigKey || fa.type || 'walker', fa.x, fa.y, fa.height, fa.flipX, fa.rot);
        }
      }
      if (eng.flyingLegs && eng.flyingLegs.length && global.ZDPuppet) {
        for (let i = 0; i < eng.flyingLegs.length; i++) {
          const fl = eng.flyingLegs[i];
          if (fl.x < camL || fl.x > camR) continue;
          ctx.save();
          ctx.globalAlpha = Math.min(1, fl.life);
          this._drawShadow(ctx, fl.x, fl.groundY + 2, 14);
          ctx.restore();
          global.ZDPuppet.queueSeveredLeg(fl.rigKey || fl.type || 'walker', fl.x, fl.y, fl.height, fl.flipX, fl.rot);
        }
      }
      // Composite the GPU Spine-WebGL studio models onto the 2D arena cleanly ABOVE ground decals/shadows & BELOW overlays/VFX/bullets/texts!
      if (global.SpineWebGL) {
        ctx.save();
        ctx.translate(eng.cameraX, 0);
        global.SpineWebGL.flushTo2D(ctx, w, h);
        ctx.restore();
      }
      // Bloody ragged neck/rib stumps on crumpled corpses (camera-culled)
      if (eng.corpses && eng.corpses.length) {
        for (let i = 0; i < eng.corpses.length; i++) {
          const c = eng.corpses[i];
          if (c.x + 180 >= camL && c.x - 180 <= camR) this._drawCorpseGoreStump(ctx, c);
        }
      }
      // Draw crisp 2D combat overlays ABOVE the 3D WebGL character pass
      this._drawEntityOverlays(ctx, eng, camL, camR);

      if (eng.bloodBursts && eng.bloodBursts.length) {
        for (let i = 0; i < eng.bloodBursts.length; i++) {
          const bb = eng.bloodBursts[i];
          if (bb.x >= camL && bb.x <= camR) this._drawBloodBurst(ctx, bb);
        }
      }

      for (let i = 0; i < eng.gibs.length; i++) {
        const gb = eng.gibs[i];
        if (gb.x >= camL && gb.x <= camR) this._drawComicGib(ctx, gb);
      }

      // 7. Special Projectiles, Piercing Beams, Muzzle Decals, Impact Decals, Airstrike Drone, Katana Slashes, Tesla Lightning
      if (eng.beams && eng.beams.length) {
        for (let i = 0; i < eng.beams.length; i++) this._drawLaserBeam(ctx, eng.beams[i]);
      }
      for (let i = 0; i < eng.bullets.length; i++) this._drawBullet(ctx, eng.bullets[i]);
      for (let i = 0; i < eng.enemyProjectiles.length; i++) this._drawEnemyProjectile(ctx, eng.enemyProjectiles[i]);
      for (let i = 0; i < eng.grenades.length; i++) this._drawGrenade(ctx, eng.grenades[i]);
      for (let i = 0; i < eng.slashes.length; i++) this._drawSlash(ctx, eng.slashes[i]);
      for (let i = 0; i < eng.lightnings.length; i++) this._drawLightning(ctx, eng.lightnings[i]);
      if (eng.muzzleDecals && eng.muzzleDecals.length) {
        for (let i = 0; i < eng.muzzleDecals.length; i++) this._drawMuzzleDecal(ctx, eng.muzzleDecals[i]);
      }
      if (eng.impactDecals && eng.impactDecals.length) {
        for (let i = 0; i < eng.impactDecals.length; i++) this._drawImpactDecal(ctx, eng.impactDecals[i]);
      }
      if (eng.hitStars && eng.hitStars.length) {
        for (let i = 0; i < eng.hitStars.length; i++) this._drawHitStar(ctx, eng.hitStars[i]);
      }
      if (eng.airstrikes && eng.airstrikes.length) {
        for (let i = 0; i < eng.airstrikes.length; i++) this._drawAirstrike(ctx, eng.airstrikes[i], eng.time);
      }

      this._drawParticlesPass(ctx, eng, camL, camR);
      this._drawFloatingTextsPass(ctx, eng, camL, camR);

      ctx.restore(); // end world camera

      // 10. 2.5D Foreground parallax silhouettes across ALL biomes + Motivated Lamp Short-Circuit Flicker + Blackout Flashlight Cone!
      this._drawForegroundParallax(ctx, w, h, eng.cameraX * 1.28 + (isTrainMode ? (eng.trainScrollX || 0) * 1.15 : 0), eng.biomeKey, isTrainMode);
      if (eng.blackoutFlickerTimer > 0 && this._drawBlackoutShortCircuit) {
        this._drawBlackoutShortCircuit(ctx, w, h, eng);
      }
      if (eng.blackoutTimer > 0 && eng.player) {
        this._drawBlackoutFlashlight(ctx, w, h, eng);
      }
      this._drawWeather(ctx, w, h, eng.time, biome.rain, biome.embers);
      if (eng.flyingCoins && eng.flyingCoins.length) {
        this._drawFlyingCoins(ctx, eng.flyingCoins);
      }

      // 11. Off-screen zombie warnings
      this._drawEdgeIndicators(ctx, w, eng);

      // 12. Fury Overdrive / Prologue Cataclysm Flash + Zombie Diary 2 Blood-Splatter Screen Border on Damage / Low HP!
      if (eng.mode === 'prologue' && eng._prologueCataclysmDone) {
        const prog = Math.max(0, Math.min(1, 1 - (eng._prologueClimaxTimer || 0) / 1.65));
        const flashA = prog < 0.25 ? (prog / 0.25) * 0.55 : (prog > 0.72 ? ((prog - 0.72) / 0.28) * 0.88 : 0.22);
        ctx.fillStyle = prog > 0.72 ? ('rgba(7, 9, 15, ' + flashA.toFixed(3) + ')') : ('rgba(239, 68, 68, ' + flashA.toFixed(3) + ')');
        ctx.fillRect(0, 0, w, h);
      } else if (eng.mode === 'prologue' && eng.bossSpawned) {
        const klaxon = 0.08 + Math.max(0, Math.sin(eng.time * 5.5)) * 0.14;
        const kg = ctx.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.70);
        kg.addColorStop(0, 'rgba(0,0,0,0)');
        kg.addColorStop(1, 'rgba(220, 38, 38, ' + klaxon.toFixed(3) + ')');
        ctx.fillStyle = kg;
        ctx.fillRect(0, 0, w, h);
      }
      if (eng.furyTimer > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 95, 30, 0.34)';
        ctx.lineWidth = 18;
        ctx.strokeRect(0, 0, w, h);
        ctx.restore();
      }

      const hpRatio = eng.player.hp / eng.player.maxHp;
      const lowHpBlood = (hpRatio < 0.48 && !eng.player.inMech) ? ((0.48 - hpRatio) * 1.65 + Math.sin(eng.time * 7) * 0.12) : 0;
      const bloodIntensity = Math.max(eng.hurtFlash * 0.85, lowHpBlood, (eng.screenSplatter || 0) * 0.65);
      if (bloodIntensity > 0.04) {
        this._drawScreenBloodSplatter(ctx, w, h, Math.min(1, bloodIntensity));
      }

      ctx.restore();
    }
  });
})(window);
