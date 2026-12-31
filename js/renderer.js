(function (global) {
  'use strict';

  // Renderer Module 5/5: Main Frame Coordinator (orchestrates 2D stage, WebGL ZDPuppet pass & VFX layers)
  const GameRenderer = global.GameRenderer = global.GameRenderer || {};
  Object.assign(GameRenderer, {
    _curbGradCanvas: null,
    _curbGradH: 0,

    _edgeLight(ctx,w,h,alpha,hurt) {
      // Feather the cue away from the screen edge. Keep the centre clear.
      const key=hurt?'_hurtStrip':'_furyStrip';
      if (!this[key]) {
        const c=document.createElement('canvas');
        c.width=128; c.height=1;
        const g=c.getContext('2d');
        const fade=g.createLinearGradient(0,0,c.width,0);
        const rgb=hurt ? '237,48,25' : '250,102,22';
        for(const [x,a] of [[0,1],[.12,.68],[.45,.21],[1,0]])
          fade.addColorStop(x,'rgba('+rgb+','+a+')');
        g.fillStyle=fade;
        g.fillRect(0,0,c.width,1);
        this[key]=c;
      }
      const width=Math.min(w*.135,125);
      ctx.save();
      ctx.globalAlpha=Math.min(.58,alpha);
      ctx.drawImage(this[key],0,0,width,h);
      ctx.translate(w,0);ctx.scale(-1,1);
      ctx.drawImage(this[key],0,0,width,h);
      ctx.restore();
    },

    _getCurbGradStrip(spanH) {
      // Project one continuous gradient at the same or higher density
      // even while the kerb changes height during the exit dolly.
      const sh = Math.max(512, Math.ceil(spanH / 256) * 256);
      if (this._curbGradCanvas && this._curbGradH === sh) return this._curbGradCanvas;
      const c = document.createElement('canvas');
      c.width = 4;
      c.height = sh;
      const g = c.getContext('2d');
      const dg = g.createLinearGradient(0, 0, 0, sh);
      dg.addColorStop(0, 'rgba(5, 8, 16, 0)');
      dg.addColorStop(0.28, 'rgba(5, 8, 16, 0.22)');
      dg.addColorStop(0.75, 'rgba(6, 9, 18, 0.10)');
      dg.addColorStop(1, 'rgba(3, 5, 11, 0.42)');
      g.fillStyle = dg;
      g.fillRect(0, 0, 4, sh);
      this._curbGradCanvas = c;
      this._curbGradH = sh;
      return c;
    },

    renderWorld(ctx, w, h, eng, fxCtx) {
      this._ensureAmbient();
      global.Detonation.frame(eng);
      if (global.ArtCharMaterials && global.ArtCharMaterials.tickNormalQueue) {
        global.ArtCharMaterials.tickNormalQueue(true);
      }
      const biome = global.GameData.BIOMES[eng.biomeKey] || global.GameData.BIOMES.suburbs;
      const ferry=eng.journey?.ferry;
      // Use the pier lighting and deck for the returning boat without
      // turning the pier tutorial back on for the campaign simulation.
      let river=eng.shore?eng:null;
      if(ferry){
        river=ferry.view??=Object.create(eng);
        river.shore=ferry;
      }
      const bg = river || global.DrawnDistrict?.enabled(eng) ? null : this._getSeamlessBg(biome.bg) || this._getSeamlessBg('bg_zd_street');
      const groundY = eng.groundY || Math.floor(h * 0.85);
      const camL = eng.cameraX - 200;
      const camR = eng.cameraX + w + 200;
      const useFxLayer = !!(fxCtx && global.SpineWebGL && global.SpineWebGL.inDom);
      const oc = useFxLayer ? fxCtx : ctx;
      if (useFxLayer) {
        oc.clearRect(0, 0, w + 2, h + 2);
      }

      let shakeX = eng.shore && !global.VfxSystem.reduced ? eng.shore.cameraKick : 0;
      if (!eng.shore && eng.recoilX) shakeX += eng.recoilX * (global.VfxSystem.reduced ? .24 : 1);
      let shakeY = 0;
      if (eng.shakeTime > 0) {
        const mag = eng.shakeMag * (global.VfxSystem.reduced ? .24 : 1) * Math.min(1, eng.shakeTime / 0.22);
        shakeX += (Math.random() - 0.5) * mag * 2;
        shakeY = (Math.random() - 0.5) * mag * 2;
      }

      ctx.save();
      if (shakeX || shakeY) ctx.translate(shakeX, shakeY);

      // The wall moves with the far edge of the road. Actors occupy the 1:1 centre line.
      const isTrainMode = !!(eng.dayConfig && eng.dayConfig.type === 'subway_train');
      const isArtTest = !!(eng.biomeKey === 'art_test' && global.ArtTestLocation);
      const isCampaignRem = !!(!isArtTest && global.ArtRemaster && global.ArtRemaster.isActive(eng));
      const bgScrollX = eng.cameraX * (isCampaignRem && !isTrainMode ? .8668 : 1) + (isTrainMode ? (eng.trainScrollX || 0) : 0);
      if (river) {
        global.PierStage.background(ctx,river,w,h);
      } else if (isArtTest) {
        global.ArtTestLocation.renderBackgroundAndFloor(ctx, w, h, eng);
      } else {
        this._drawSeamlessBg(ctx, w, h, bg, bgScrollX, biome.tint, groundY);
        if (!isCampaignRem) {
          this._drawFlatGroundStrip(ctx, w, h, groundY, bgScrollX, eng.biomeKey, eng.time);
        }
        // 1b. Cached depth-enhancing curb/road shadow strip (0 per-frame CanvasGradient allocations!)
        const curbTop = (this._stageProjection?.floorY ?? groundY - 49) - 34;
        const curbSpan = Math.max(16, h - curbTop);
        ctx.drawImage(this._getCurbGradStrip(curbSpan), 0, curbTop, w, curbSpan);
        if (isCampaignRem) {
          global.ArtRemaster.renderCampaignAtmosphere(ctx, w, h, eng, groundY, bgScrollX, isTrainMode);
        } else if (global.ArtLighting && global.ArtLighting.disable) {
          global.ArtLighting.disable();
        }
      }

      ctx.save();
      ctx.translate(-eng.cameraX, 0);

      // 1b. Rich Atmospheric Comic Street Scenery (or Moving Subway Flatbed Train Deck!)
      if (river || isArtTest) {
        // The pier and Art_Test_Location render its bespoke 4-plane scenery + live reflections directly above & below!
      } else if (isTrainMode && this._drawSubwayTrainDeck) {
        this._drawSubwayTrainDeck(ctx, eng, groundY, eng.time);
      } else if (!isCampaignRem) {
        this._drawArenaScenery(ctx, eng.cameraX, w, h, groundY, eng.biomeKey, eng.time);
      }

      if (isCampaignRem && !river) global.RoadWorld.draw(ctx,eng,w,h,bg,isTrainMode);
      if(eng.journey?.roof)global.RoofPass.deck(ctx,eng,eng.journey.roof);
      const seam=eng.journey&&global.Passage.draw(ctx,eng);
      this._drawDecalsPass(ctx, eng, camL, camR);
      if(eng.journey?.push?.cables)global.ClimberPass.cables(ctx,eng,eng.journey.push);
      if(eng.journey?.hurdle)global.HurdlePass.paint(ctx,eng,eng.journey.hurdle,false);
      if(eng.journey?.raid)global.InterceptPass.paint(ctx,eng,eng.journey.raid);
      global.Landing.draw(ctx,eng,camL,camR);
      for(const gb of eng.gibs){
        if(gb.bounced&&(gb.kind==='shield'||gb.kind==='pot')&&gb.x>=camL-48&&gb.x<=camR+48)
          this._drawComicGib(ctx,gb);
      }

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
      if (global.CombatSystem) {
        const cs = global.CombatSystem;
        global.CombatSignals.mortars(ctx,eng,camL,camR,groundY);
        if (cs.skyStrikes && cs.skyStrikes.length && this._drawSkyStrike) {
          for (let i = 0; i < cs.skyStrikes.length; i++) {
            const st = cs.skyStrikes[i];
            if (st.x + st.radius >= camL && st.x - st.radius <= camR) this._drawSkyStrike(ctx, st, groundY, eng.time);
          }
        }
        if (cs.bioCocoons && cs.bioCocoons.length && this._drawBioCocoon) {
          for (let i = 0; i < cs.bioCocoons.length; i++) {
            const cc = cs.bioCocoons[i];
            if (cc.x + 80 >= camL && cc.x - 80 <= camR) this._drawBioCocoon(ctx, cc, eng.time);
          }
        }
      }

      if(eng.route?.posts)global.CheckpointPass.draw(ctx,eng,camL,camR);
      // 3. Extraction Beacon / Bio-Vaccine Drop Zone
      if (eng.dayConfig && (eng.dayConfig.type === 'reach' || eng.dayConfig.type === 'convoy')) {
        const bx = eng.dayConfig.type === 'convoy' && Number.isFinite(eng.convoyVan?.targetX) ? eng.convoyVan.targetX : eng.evacX;
        if (bx + 120 >= camL && bx - 120 <= camR) {
          if (!eng.receiver) this._drawEvacBeacon(ctx, bx, groundY, groundY, eng.time);
        }
      } else if (eng.dayConfig && eng.dayConfig.type === 'bio_retrieval' && global.PropsSystem && this._drawBioDropZone) {
        global.CasePass.ground(ctx,eng,global.PropsSystem.drone);
        const dzX = global.Extraction.position(global.PropsSystem.drone,eng.time);
        if ((dzX + 140 >= camL && dzX - 140 <= camR)||global.PropsSystem.drone.field?.kind==='tungsten') {
          this._drawBioDropZone(ctx, dzX, groundY, global.PropsSystem.bioCasesCollected || 0, (global.PropsSystem.bioCases || []).length || 3, eng.time);
        }
      }

      if (eng.rail) global.RailPass.field(ctx,eng);
      if(eng.journey?.roof)global.RoofPass.draw(ctx,eng,eng.journey.roof);
      if (eng._finish?.duel) global.DuelPass.contact(ctx,eng._finish);
      const duelBoss=eng.getActiveBoss();
      if (duelBoss?.duel) global.DuelPass.ground(ctx,eng,duelBoss);
      global.ElitePass.ground(ctx,eng);
      if(global.CombatSystem.devices.length)global.HuntPass.ground(ctx,eng,global.CombatSystem.devices);
      if (eng.night?.flare) global.NightPass.ground(ctx,eng);
      if (eng.generator) global.DefensePass.draw(ctx,eng);
      global.FuelDrum.debris(ctx,eng,camL,camR);
      global.GroundContact.draw(ctx,eng);
      this._drawShellsPass(ctx, eng, camL, camR);
      if(global.VfxSystem.explosions.length)global.Detonation.back(ctx,eng,camL,camR);

      // Begin synchronized GPU Spine-WebGL studio character pass (1:1 pixel-locked to eng.cameraX & shake!)
      if (global.SpineWebGL) global.SpineWebGL.beginFrame(w, h, eng.cameraX, shakeX, shakeY);

      // camL/camR already include 200 units for effects. Use the actual
      // shaken view here, plus one margin for the actor's maximum reach.
      // Enemy AI, projectiles and off-screen danger indicators still run.
      const left = eng.cameraX - shakeX, right = left + w;
      // 5. Modular Ragdoll Collapsing, Decapitated & Blade-Split Corpses (camera-culled)!
      if (eng.corpses && eng.corpses.length && global.ZDPuppet) {
        for (let i = 0; i < eng.corpses.length; i++) {
          const c = eng.corpses[i];
          const reach = Math.max(230, (c.height || 218) * 1.45);
          if (c.x + reach < left || c.x - reach > right) continue;
          if(c.waterFlight){global.PierStage.overboard(eng,c);continue;}
          const prog = Math.min(1, (c.age || 0) / (c.fallTime || .47));
          global.ZDPuppet.queueCorpse(c.bossId || c.type || 'walker', c.x, c.y, c.height * 1.08, -c.facing, prog, !!c.decapitated, !!c.splitHalf, c.blood || '#dc2626', c.deathStyle, c);
          if(c.loose)global.BossInk.shadow(ctx,c);
        }
      }

      if(eng.journey?.push?.cables)global.ClimberPass.resting(ctx,eng,eng.journey.push);
      if(eng.night?.high)global.ClimberPass.actor(ctx,eng,eng.night.high);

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
          if(hz.x+259<camL||hz.x-259>camR)continue;
          if(!hz.exploded)pushR('streetHazard',hz.y-1,hz);
          else if(hz.ruinedAt!=null)pushR('wreck',hz.y-1,hz);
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
      if (eng.convoyVan && eng.convoyVan.x + 280 >= camL && eng.convoyVan.x - 280 <= camR) pushR('convoyVan', eng.convoyVan.y - 36, eng.convoyVan);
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
        const reach = z.isBoss || z.isMiniBoss || z.trainLaunched ? 380 :
          z.type === 'hound_z' ? 128 : z.type === 'firefighter' ? 260 : 200;
        if (z.x + reach >= left && z.x - reach <= right) pushR('zombie', z.y+(z.raidCase?4:0), z);
      }
      if(eng.convoyVan?.job?.cart)pushR('roadCart',eng.groundY+12,eng.convoyVan);
      if (eng.companion) pushR('companion', eng.companion.y + 5, eng.companion);
      if (eng.nests?.length) global.HivePass.draw(ctx,eng,camL,camR,this.images.prop_cocoon);
      if (eng.route) global.RoutePass.draw(ctx,eng,camL,camR);
      if(eng.journey?.pup)global.RescuePass.draw(ctx,eng);
      if(eng.journey?.relief)global.ReliefPass.draw(ctx,eng,eng.journey.relief);
      if(eng.journey?.crew)global.LiftPass.draw(ctx,eng,eng.journey.crew);
      global.Transmissions.draw(ctx,eng);
      if (eng.player) pushR('player', eng.player.y + 24, eng.player);
      view.length = rCount;
      view.sort((a, b) => a.y - b.y);

      for (let i = 0; i < rCount; i++) {
        const r = view[i];
        if (r.kind === 'barrel') {
          if (!r.ref.pier) this._drawBarrel(ctx, r.ref, eng.time);
        }
        else if(r.kind==='wreck')global.RoadWreck.draw(ctx,r.ref,eng.time);
        else if (r.kind === 'streetHazard' && this._drawStreetHazard) this._drawStreetHazard(ctx, r.ref, eng.time);
        else if (r.kind === 'crate') this._drawCrate(ctx, r.ref, eng.time);
        else if (r.kind === 'nest') this._drawBioNest(ctx, r.ref, eng.time);
        else if (r.kind === 'bioCase') this._drawBioCase(ctx, r.ref, eng.time);
        else if (r.kind === 'generator') this._drawGenerator(ctx, r.ref, eng.time);
        else if (r.kind === 'convoyVan') this._drawConvoyVan(ctx, r.ref, eng.time);
        else if (r.kind === 'roadCart') global.RoadsidePass.cart(ctx,eng,r.ref);
        else if (r.kind === 'pickup') this._drawPickup(ctx, r.ref, eng.time);
        else if (r.kind === 'buff') this._drawBuffDrop(ctx, r.ref, eng.time);
        else if (r.kind === 'turret') this._drawTurret(ctx, r.ref, eng.time);
        else if (r.kind === 'zombie') this._drawZombie(ctx, r.ref, eng.time);
        else if (r.kind === 'companion') this._drawCompanion(ctx, r.ref, eng.time);
        else if (r.kind === 'player') this._drawPlayer(ctx, r.ref, eng);
      }

      // Player is queued last among live actors. Keep this boundary so
      // foreground fragments can't push their shadows out of the budget.
      const actorsEnd=global.SpineWebGL?._usedCount||0;
      // 6b. Skeletal Gore: 1:1 Painted Severed Heads, Arms & Legs (camera-culled)
      if (eng.flyingHeads && eng.flyingHeads.length && global.ZDPuppet) {
        for (let i = 0; i < eng.flyingHeads.length; i++) {
          const fh = eng.flyingHeads[i];
          if (fh.x < camL || fh.x > camR) continue;
          ctx.save();
          ctx.globalAlpha = Math.min(1, fh.life);
          this._drawShadow(ctx, fh.x, fh.groundY + 2, 18);
          ctx.restore();
          if(global.DayZBattle?.fragment(fh,'head'))continue;
          global.ZDPuppet.queueSeveredHead(fh.rigKey || fh.type || 'walker', fh.x, fh.y, fh.height, fh.flipX, fh.rot, fh.groundY, fh.uniform);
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
          if (global.Walker2D.queueLimb(fa,'arm')) continue;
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
          if (global.Walker2D.queueLimb(fl,'leg')) continue;
          global.ZDPuppet.queueSeveredLeg(fl.rigKey || fl.type || 'walker', fl.x, fl.y, fl.height, fl.flipX, fl.rot);
        }
      }
      // Flush GPU Spine-WebGL studio models directly to #puppet-canvas (ZERO cross-context drawImage stall!)
      let reflected=false;
      if (global.SpineWebGL) {
        if (useFxLayer) {
          reflected=global.SpineWebGL.flushTo2D(null,w,h,river||(isCampaignRem?eng:null),!!river,isTrainMode,actorsEnd);
        } else {
          ctx.save();
          ctx.translate(eng.cameraX, 0);
          global.SpineWebGL.flushTo2D(ctx, w, h);
          ctx.restore();
        }
      }

      if (!reflected) {
        if (river) global.PierStage.reflect(ctx,river);
        else if (isCampaignRem) global.RoadDeck.reflect(ctx,eng,isTrainMode,actorsEnd);
      }

      if (useFxLayer) {
        ctx.restore(); // end world camera on #game-canvas
        ctx.restore(); // end shake on #game-canvas
        oc.save();
        if (shakeX || shakeY) oc.translate(shakeX, shakeY);
        oc.save();
        oc.translate(-eng.cameraX, 0);
      }

      // Draw crisp 2D combat overlays ABOVE the 3D WebGL character pass
      if(eng.dayConfig?.type==='bio_retrieval'){
        global.Drone.raid(oc,global.PropsSystem,this.images?.prop_bio_case,eng.time);
        global.CasePass.front(oc,eng,global.PropsSystem.drone);
      }
      if(eng.journey?.approach)global.BossEntryPass.front(oc,eng);
      if(eng.journey?.hurdle)global.HurdlePass.paint(oc,eng,eng.journey.hurdle,true);
      if(eng.journey?.raid)global.InterceptPass.front(oc,eng,eng.journey.raid);
      if(eng.journey?.wreck)global.RunawayPass.front(oc,eng,eng.journey.wreck);
      if(eng.journey?.cable)global.WirePass.front(oc,eng,eng.journey.cable);
      if(ferry)global.FerryPass.front(oc,eng);
      if(eng.journey?.relief)global.ReliefPass.front(oc,eng,eng.journey.relief);
      if(eng.journey?.crew)global.LiftPass.front(oc,eng,eng.journey.crew);
      if(eng.player?.frontKick||eng.player?.stepOut?.ready)global.CombatSignals.footwork(oc,eng);
      if (eng.generator?.short||eng.generator?.dynamo) global.DefensePass.front(oc,eng);
      if (eng.blitz) global.CombatSignals.blitz(oc,eng);
      if(global.CombatSystem.devices.length)global.HuntPass.front(oc,eng,global.CombatSystem.devices);
      this._drawEntityOverlays(oc, eng, camL, camR);
      if(eng.route?.posts)global.CheckpointPass.front(oc,eng);
      if (eng._finish?.duel) global.DuelPass.after(oc,eng._finish);
      // Only a landed shot can put liquid in front of the actors' boots.
      for (const pool of eng.acidPools || []) {
        if (pool.spit && pool.x+108>=camL && pool.x-108<=camR) global.SpitFX.splash(oc,pool);
      }
      global.Shore.draw(oc, eng);
      if(eng.journey?.roof)global.RoofPass.tether(oc,eng,eng.journey.roof);
      const lock=eng.player?._focusTarget;
      if (!eng.shore && lock && !lock._dead && !eng._finish) {
        const point=global.WeaponSystem.facePoint(lock);
        const radius=global.VfxSystem.reduced ? 23 :
          22+8*Math.max(0,1-(eng.time-eng.player._focusSince)/.13);
        global.PierStage.sight(oc,point.x,point.y,radius*(lock.railJump?.scale||1));
      }

      if (eng.bloodBursts && eng.bloodBursts.length) {
        for (let i = 0; i < eng.bloodBursts.length; i++) {
          const bb = eng.bloodBursts[i];
          if (bb.x >= camL && bb.x <= camR) this._drawBloodBurst(oc, bb);
        }
      }

      for(const gb of global.LooseArmor.flying){
        if(gb.x>=camL-48&&gb.x<=camR+48)this._drawThrownArmor(oc,gb);
      }
      for (let i = 0; i < eng.gibs.length; i++) {
        const gb = eng.gibs[i];
        if(gb.bounced&&(gb.kind==='shield'||gb.kind==='pot'))continue;
        if (gb.x >= camL && gb.x <= camR) this._drawComicGib(oc, gb);
      }

      // 7. Special Projectiles, Piercing Beams, Muzzle Decals, Impact Decals, Airstrike Drone, Katana Slashes, Tesla Lightning
      for(const body of eng.corpses){
        if(body.energy && body.age<body.fallTime && body.x>=camL-110 && body.x<=camR+110)
          global.EnergyPass.remains(oc,body);
      }
      for(const beam of eng.beams)global.EnergyPass.beam(oc,beam);
      for (let i = 0; i < eng.bullets.length; i++) this._drawBullet(oc, eng.bullets[i]);
      if(eng.journey?.thrower)global.RubblePass.hand(oc,eng,eng.journey.thrower);
      for (const ep of eng.enemyProjectiles) if (!(ep.delay>0)){
        if(ep.slab||ep.gravel)global.RubblePass.flight(oc,ep);
        else this._drawEnemyProjectile(oc,ep);
      }
      if (global.CombatSystem) {
        const cs = global.CombatSystem;
        if (cs.toxicClouds && cs.toxicClouds.length && this._drawToxicCloud) {
          for (let i = 0; i < cs.toxicClouds.length; i++) {
            const tc = cs.toxicClouds[i];
            if (tc.x + tc.r >= camL && tc.x - tc.r <= camR) this._drawToxicCloud(oc, tc, eng.time);
          }
        }
        if (cs.bossBeams && cs.bossBeams.length && this._drawBossBeam) {
          for (let i = 0; i < cs.bossBeams.length; i++) this._drawBossBeam(oc, cs.bossBeams[i], eng.time);
        }
      }
      for (let i = 0; i < eng.grenades.length; i++) this._drawGrenade(oc, eng.grenades[i]);
      for (let i = 0; i < eng.slashes.length; i++) this._drawSlash(oc, eng.slashes[i]);
      for (let i = 0; i < eng.lightnings.length; i++) this._drawLightning(oc, eng.lightnings[i]);
      if (eng.muzzleDecals && eng.muzzleDecals.length) {
        // Alex already has a flash anchored to his current pose. A second
        // world-space flash would drift across his chest when running.
        const poseFlash = (global.SaveManager?.state?.selectedSurvivor || 'alex') === 'alex'
          && (eng.biomeKey === 'art_test' || global.ArtRemaster?.isActive(eng));
        for (const decal of eng.muzzleDecals) {
          if (!decal.fromPlayer || !poseFlash) this._drawMuzzleDecal(oc, decal);
        }
      }
      if (eng.snaps?.length) this._drawTracers(oc,eng.snaps);
      if (eng.impactDecals && eng.impactDecals.length) {
        for (let i = 0; i < eng.impactDecals.length; i++) this._drawImpactDecal(oc, eng.impactDecals[i]);
      }
      global.CombatSignals.edge(oc,eng);
      if (eng.hitStars && eng.hitStars.length) {
        for (let i = 0; i < eng.hitStars.length; i++) this._drawHitStar(oc, eng.hitStars[i]);
      }
      if (eng.airstrikes && eng.airstrikes.length) {
        for (let i = 0; i < eng.airstrikes.length; i++) this._drawAirstrike(oc, eng.airstrikes[i], eng.time);
      }

      this._drawParticlesPass(oc, eng, camL, camR);
      if (global.VfxSystem && global.VfxSystem.explosions && global.VfxSystem.explosions.length) {
        const exList = global.VfxSystem.explosions;
        for (let i = 0; i < exList.length; i++) {
          if (exList[i].x + 280 >= camL && exList[i].x - 280 <= camR) global.Detonation.front(oc,exList[i],eng);
        }
      }
      global.BattlePrint.frame(eng,w,h,ctx.canvas,useFxLayer ? global.SpineWebGL.canvas : null,useFxLayer ? oc.canvas : null);
      if(eng.fieldKit)global.TrophyPass.draw(oc,eng);
      this._drawFloatingTextsPass(oc, eng, camL, camR);

      oc.restore(); // end world camera

      // 10. 2.5D Foreground parallax silhouettes across ALL biomes + Art_Test_Location / Campaign Remaster Atmosphere!
      if(seam)global.Passage.overlay(oc,eng,seam);
      else if (eng.shore) {
        global.PierStage.foreground(oc,eng,w,h);
      } else if (isArtTest) {
        global.ArtTestLocation.renderAtmosphereOverlay(oc, w, h, eng);
      } else {
        this._drawForegroundParallax(oc, w, h, eng.cameraX * 1.28 + (isTrainMode ? (eng.trainScrollX || 0) * 1.15 : 0), eng.biomeKey, isTrainMode);
        if (isCampaignRem) {
          global.ArtRemaster.renderCampaignForegroundOverlay(oc, w, h, eng, isTrainMode);
        }
      }
      if (!seam && eng.blackoutFlickerTimer > 0 && this._drawBlackoutShortCircuit) {
        this._drawBlackoutShortCircuit(oc, w, h, eng);
      }
      if (!seam && eng.blackoutTimer > 0 && eng.player) {
        this._drawBlackoutFlashlight(oc, w, h, eng);
      }
      if (!river&&!seam) this._drawWeather(oc, w, h, global.District.clock(eng), biome.rain, biome.embers);
      if (eng.flyingCoins && eng.flyingCoins.length) {
        this._drawFlyingCoins(oc, eng.flyingCoins);
      }

      // 11. Off-screen zombie warnings + Subway Train Emergency Brake Hazard Banner!
      if (!eng._finish && !(eng.shore?.beat==='crossfire' && eng.zombies.some(z=>z.rear))) this._drawEdgeIndicators(oc, w, eng);

      // 12. Fury Overdrive / Prologue Cataclysm Flash + Zombie Diary 2 Blood-Splatter Screen Border on Damage / Low HP!
      if (eng.mode === 'prologue' && eng._prologueCataclysmDone) {
        const prog = Math.max(0, Math.min(1, 1 - (eng._prologueClimaxTimer || 0) / 1.65));
        const flashA = prog < 0.25 ? (prog / 0.25) * 0.55 : (prog > 0.72 ? ((prog - 0.72) / 0.28) * 0.88 : 0.22);
        oc.fillStyle = prog > 0.72 ? ('rgba(7, 9, 15, ' + flashA.toFixed(3) + ')') : ('rgba(239, 68, 68, ' + flashA.toFixed(3) + ')');
        oc.fillRect(0, 0, w, h);
      } else if (eng.mode === 'prologue' && eng.bossSpawned) {
        const klaxon = 0.08 + Math.max(0, Math.sin(eng.time * 5.5)) * 0.14;
        oc.fillStyle = 'rgba(220, 38, 38, ' + (klaxon * 0.65).toFixed(3) + ')';
        oc.fillRect(0, 0, w, h);
      }
      if (eng.furyTimer > 0) {
        this._edgeLight(oc,w,h,Math.min(1,eng.furyTimer*2)*.22,false);
      }
      // Preserve the colour of the beam and incoming attacks in phase III.
      if(eng.bossPhase3Red){
        const pulse=global.VfxSystem.reduced?.12:.16+Math.sin(eng.time*4.5)*.045;
        this._edgeLight(oc,w,h,pulse,true);
      }
      // Commando Z Flashbang Soft White Glare (fades cleanly over 1.1s!)
      if (eng.player && eng.player.flashblindTimer > 0) {
        const flA = Math.min(0.62, (eng.player.flashblindTimer / 1.1) * 0.62);
        oc.fillStyle = 'rgba(248, 250, 252, ' + flA.toFixed(3) + ')';
        oc.fillRect(0, 0, w, h);
      }

      const bloodIntensity = global.Crossing.blood(eng);
      if (bloodIntensity > .04 && global.VfxSystem.reduced) {
        this._edgeLight(oc,w,h,bloodIntensity*.81,true);
      } else if (bloodIntensity > 0.04) {
        this._drawScreenBloodSplatter(oc, w, h, Math.min(1, bloodIntensity));
      }

      oc.restore();
    }
  });
})(window);
