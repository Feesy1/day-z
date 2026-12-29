(function (global) {
  'use strict';

  const tacticalDropSpeed = 280;

  // Walk-Pickup Supply Crates (NEVER block bullets!), Fuel Barrels, Viral Bio-Nests & Airstrike!
  const PropsSystem = {
    barrels: [],
    streetHazards: [],
    crates: [],
    nests: [],
    bioCases: [],
    bioCasesCollected: 0,
    carryingBioCase: false,
    bioCasesDelivered: false,
    bioDropZoneX: 320,
    acidPools: [],
    fires: [],
    shockZones: [],
    generator: null,
    convoyVan: null,
    airstrikes: [],
    buffDrops: [],
    companion: null,
    crateTimer: 26,
    dmgBoostTimer: 0,
    speedTimer: 0,
    shieldTimer: 0,
    tutorial: null,

    reset() {
      this.barrels = [];
      this.roadZones = null;
      this.streetHazards = [];
      this.crates = [];
      this.nests = [];
      this.bioCases = [];
      this.drone = null;
      this.bioCasesCollected = 0;
      this.carryingBioCase = false;
      this.bioCasesDelivered = false;
      this.bioDropZoneX = 320;
      this.acidPools = [];
      this.fires = [];
      this.shockZones = [];
      this.generator = null;
      this.convoyVan = null;
      this.airstrikes = [];
      this.buffDrops = [];
      this.companion = null;
      this.crateTimer = 38;
      this.dmgBoostTimer = 0;
      this.speedTimer = 0;
      this.shieldTimer = 0;
      this.tutorial = null;
    },

    setupForMission(eng) {
      this.reset();
      const gy = eng.groundY || eng.laneBottom;

      // Reserve cocoon positions before populating the gaps with drums.
      if (eng.dayConfig?.type === 'purge_nests') global.Hive.create(this,eng);

      const tooCloseToNest = (px) => {
        for (let ni = 0; ni < this.nests.length; ni++) {
          if (Math.abs(px - this.nests[ni].x) < 390) return true;
        }
        return false;
      };

      this.roadZones = eng.mode === 'training' || eng.mode === 'endless'
        ? {changed:new Map(), active:new Map(), left:null, right:null} : null;

      // 1. Place Exploding Fuel Barrels across the spacious arena (strictly >= 390px away from any Bio-Cocoon!)
      const allowBarrels = !eng.dayConfig || eng.dayConfig.allowBarrels !== false;
      if (eng.mode === 'prologue') {
        const barXs = [620, 880, 1120, 1620, 1880, 2180, 2520, 2860, 3220];
        for (let i = 0; i < barXs.length; i++) {
          this.barrels.push({ uid: 'pbar_' + i, x: barXs[i], y: gy + 2, hp: 36, maxHp: 36, hitFlash: 0, exploded: false });
        }
        const fireXs = [520, 1020, 1740, 2320, 2980];
        for (let i = 0; i < fireXs.length; i++) {
          this.fires.push({ x: fireXs[i], y: gy + 2, life: 99, maxLife: 99 });
        }
      } else if (allowBarrels) {
        const traps = eng.mode === 'campaign' && eng.dayConfig?.traps;
        const origin = traps?.centered ? eng.worldWidth * 0.5 : 0;
        // Scale authored gaps with the first and last cocoon on ultrawide screens.
        const trapX = this.nests.length && traps
          ? x => 680 + (x - 680) * (eng.worldWidth - 980) / (eng.dayConfig.arenaWidth - 980)
          : x => origin + x;
        const count = traps ? traps.drums.length : Math.max(2, Math.min(4, Math.floor(eng.worldWidth / 1250)));
        for (let i = 0; i < count; i++) {
          let bx = traps ? trapX(traps.drums[i]) : 440 + ((eng.worldWidth - 880) / Math.max(1, count - 1)) * i + (Math.random() - 0.5) * 80;
          if (Math.abs(bx - eng.player.x) < 220) continue;
          if (tooCloseToNest(bx)) {
            bx = (bx + 410 < eng.worldWidth - 280) ? (bx + 410) : (bx - 410);
          }
          if (bx < 280 || bx > eng.worldWidth - 280 || tooCloseToNest(bx)) continue;
          this.barrels.push({
            uid: 'barrel_' + i,
            x: bx, y: gy + 2, hp: 42, maxHp: 42, hitFlash: 0, exploded: false
          });
        }

        // 1b. Environment-Coherent Outdoor Curb Vehicles ONLY:
        // - Outdoor streets/bridges/piers ('suburbs', 'downtown', 'overpass', 'docks', 'quarantine'): full-scale Police Alarm Cars & Fuel Tankers parked along the rear curb!
        // - Indoor halls/tunnels/labs: NO street vehicles and NO shock_junction boxes!
        const biomeDef = (global.GameData && global.GameData.BIOMES) ? global.GameData.BIOMES[eng.biomeKey] : null;
        const isIndoor = !!(biomeDef && biomeDef.indoor) || !!(eng.dayConfig && eng.dayConfig.type === 'subway_train');
        if (!isIndoor) {
          const hazKinds = ['alarm_car', 'fuel_tank'];
          const alarms = traps?.alarms || [];
          const tanks = traps?.tanks || [];
          const hCount = traps ? alarms.length + tanks.length : Math.max(2, Math.min(3, Math.floor(eng.worldWidth / 1550)));
          const dayOff = eng.dayConfig ? (eng.dayConfig.day + (eng.dayConfig.slot || 0)) : 0;
          for (let i = 0; i < hCount; i++) {
            const alarm = i < alarms.length;
            let hx = traps ? trapX(alarm ? alarms[i] : tanks[i - alarms.length]) : 740 + ((eng.worldWidth - 1420) / Math.max(1, hCount - 1)) * i + (Math.random() - 0.5) * 70;
            if (Math.abs(hx - eng.player.x) < 250) hx += (hx >= eng.player.x ? 230 : -230);
            hx = Math.max(400, Math.min(eng.worldWidth - 400, hx));
            for (let bi = 0; bi < this.barrels.length; bi++) {
              if (Math.abs(this.barrels[bi].x - hx) < 230) {
                hx = Math.min(eng.worldWidth - 380, hx + 240);
              }
            }
            if (tooCloseToNest(hx)) continue;
            const kind = traps ? (alarm ? 'alarm_car' : 'fuel_tank') : hazKinds[(i + dayOff) % hazKinds.length];
            const maxHp = kind === 'fuel_tank' ? 52 : 36;
            this.streetHazards.push({
              uid: 'haz_' + i,
              kind: kind,
              x: hx,
              y: gy - 18,
              hp: maxHp,
              maxHp: maxHp,
              hitFlash: 0,
              triggered: false,
              exploded: false,
              alarmTimer: 0,
              rechargeCd: 0,
              isAlarmLure: false
            });
          }
        }
      }

      // 2. Supply Crates parachute in periodically during combat (no pre-spawned clutter at start!)
      this.crateTimer = 36 + Math.random() * 12;

      if (eng.dayConfig?.type === 'bio_retrieval') global.Extraction.create(eng,this);

      if (eng.dayConfig?.type==='defend') this.generator=global.Defense.create(eng);

      if (eng.dayConfig?.type === 'convoy') this.convoyVan = global.Convoy.create(eng);

      // 6. Cyber-Hound Companion if owned
      if (global.SaveManager.state.hasCyberDog) {
        this.companion = {
          x: eng.player.x - 85,
          y: gy + 3,
          facing: 1,
          walkDistance: 0,
          moveBlend: 0,
          biteCd: 0,
          bitePhase: 0,
          lungeTimer: 0
        };
      }
    },

    damageNest(nest, dmg, eng, through=false, blade=false) {
      if (!nest || nest.destroyed) return;
      dmg=global.Roots.damage(eng,nest,dmg,through,blade);
      nest.hp -= eng.time<nest.weakUntil ? Math.round(dmg*1.65) : dmg;
      nest.hitFlash = 0.08;
      const vfx = global.VfxSystem;
      vfx.spawnBloodSpray(nest.x, nest.y - 54, Math.random() < 0.5 ? 1 : -1, '#e11d48', 8, 0.9);
      if (nest.hp <= 0) {
        nest.destroyed = true;
        eng.nestsDestroyed = (eng.nestsDestroyed || 0) + 1;
        vfx.addBloodBurst(nest.x, nest.y - 52, 1, 96, '#e11d48');
        vfx.spawnBurst(nest.x, nest.y - 56, '#84cc16', 22, true);
        vfx.spawnGibs(nest.x, nest.y - 54, '#e11d48', 16, 1, eng.laneTop, eng.laneBottom);
        vfx.addDecal(nest.x, nest.y + 4, 96, 'splat', 'rgba(190, 24, 93, 0.88)');
        eng.addShake(7.5, 0.22);
        global.EventBus.emit('combat:cocoon_burst', { x: nest.x, y: nest.y });

        if (nest.brood) global.Hive.release(eng,nest);
        const cashBonus = 240 + (eng.dayConfig ? eng.dayConfig.day * 22 : 60);
        eng.lootCash += cashBonus;
        vfx.addText(nest.x,nest.y-138,'+$'+cashBonus,'#facc15',false,{kind:'nest'});
      }
    },

    addAcidPool(x, y, radius) {
      this.acidPools.push({ x: x, y: y, r: radius || 42, life: 6.0, maxLife: 6.0, dmgCd: 0 });
      if (this.acidPools.length > 10) this.acidPools.shift();
      return this.acidPools[this.acidPools.length-1];
    },

    spawnBuffDrop(x, y, forcedKind) {
      const types = ['power', 'speed', 'shield', 'heal'];
      const kind = forcedKind || types[Math.floor(Math.random() * types.length)];
      this.buffDrops.push({ x: x, y: y, kind: kind, life: 16 });
    },

    _launchFreeAirstrike(eng) {
      const gy = eng.groundY || eng.laneBottom;
      const biomeDef = (global.GameData && global.GameData.BIOMES) ? global.GameData.BIOMES[eng.biomeKey] : null;
      const isIndoor = !!(biomeDef && biomeDef.indoor) || !!(eng.dayConfig && eng.dayConfig.type === 'subway_train');
      const unbounded = eng.mode === 'endless' || eng.mode === 'training';
      const left = eng.cameraX - (isIndoor ? 120 : 380);
      const right = eng.cameraX + eng.viewWidth + (isIndoor ? 180 : 420);
      const startX = unbounded ? left : Math.max((eng.worldLeft||0)-180, left);
      const endX = unbounded ? right : Math.min(eng.worldWidth + 420, right);
      this.airstrikes.push({
        x: startX,
        y: isIndoor ? Math.max(54, Math.floor(eng.viewHeight * 0.08)) : Math.max(92, Math.floor(eng.viewHeight * 0.17)),
        endX: endX,
        speed: isIndoor ? 1080 : 920,
        dropCd: 0.11,
        bombs: [],
        groundY: gy,
        isIndoorOverload: isIndoor
      });
      const lang = global.I18n.getLang();
      global.EventBus.emit('mission:banner', {
        text: isIndoor
          ? (lang === 'ru' ? 'Разряд по сектору' : 'Grid surge')
          : (lang === 'ru' ? 'Авиаудар' : 'Air strike')
      });
      global.EventBus.emit('player:mech_drop', { isAirstrike: !isIndoor });
    },

    callAirstrike(eng) {
      const save = global.SaveManager;
      const p = eng.player;
      if (!p || eng.paused || eng.ended) return;
      if (eng.mode === 'prologue' && eng.prologueAirstrikes > 0) {
        eng.prologueAirstrikes -= 1;
        this._launchFreeAirstrike(eng);
        if (eng.onHudUpdate) eng.onHudUpdate(true);
        return;
      }
      if (save.state.airstrikes <= 0) {
        global.VfxSystem.addText(p.x, p.y - 210, global.I18n.getLang() === 'ru' ? 'Нет авиаударов!' : 'No airstrikes!', '#ff8089', false);
        return;
      }
      save.state.airstrikes -= 1;
      save.save();
      this._launchFreeAirstrike(eng);
      if (eng.onHudUpdate) eng.onHudUpdate(true);
    },

    useShieldPotion(eng) {
      const save = global.SaveManager;
      const p = eng.player;
      if (!p || eng.paused || eng.ended) return;
      if (save.state.shieldPotions <= 0) {
        global.VfxSystem.addText(p.x, p.y - 210, global.I18n.getLang() === 'ru' ? 'Нет щитов!' : 'No shields!', '#ff8089', false);
        return;
      }
      save.state.shieldPotions -= 1;
      save.save();
      this.shieldTimer = 14.0;
      global.EventBus.emit('player:healed', { amount: 0 });
      global.VfxSystem.spawnRing(p.x, p.y - 110, 140, '#facc15');
      if (eng.onHudUpdate) eng.onHudUpdate(true);
    },

    // Long shots should not expend an unseen trap around the next corner.
    // The ram still makes physical contact when Alex lags behind the convoy.
    _trapOffscreen(x, halfWidth, eng) {
      return (eng.mode === 'campaign' || this.roadZones) && !eng.shore &&
        (x + halfWidth < eng.cameraX || x - halfWidth > eng.cameraX + eng.viewWidth);
    },

    damageBarrel(barrel, dmg, eng, ram = false) {
      if (barrel.exploded || (!ram && this._trapOffscreen(barrel.x, 35, eng))) return;
      if (barrel.pier && eng.journey && dmg>0 && global.Mooring.release(eng,barrel)) return;
      barrel.hp -= dmg;
      barrel.hitFlash = 0.08;
      barrel.strikeAt=eng.time;
      barrel.strikeFrom=barrel.x<(eng.player?.x??0)?-1:1;
      global.VfxSystem.spawnBurst(barrel.x, barrel.y - 42, '#fbbf24', 6, true);
      if (barrel.hp <= 0) {
        barrel.exploded = true;
        if(!barrel.pier)global.EventBus.emit('barrel:break',barrel);
        const idx = this.barrels.indexOf(barrel);
        if (idx !== -1) this.barrels.splice(idx, 1);
        if (barrel.pier && eng.shore) return global.Shore.blast(eng,barrel);
        const blastDmg = Math.round(380 * (1 + (eng.dayConfig ? eng.dayConfig.day * 0.08 : eng.endlessWave * 0.1)));
        global.CombatSystem.triggerExplosion(barrel.x, barrel.y - 40, 240, blastDmg, false, '#f97316', { isExplosive: true, isBarrel: true }, eng);
      }
    },

    damageStreetHazard(haz, dmg, eng) {
      if (!haz || haz.triggered || haz.exploded || this._trapOffscreen(haz.x, haz.halfW || 115, eng)) return false;
      haz.hp -= dmg;
      haz.hitFlash = 0.08;
      const vfx = global.VfxSystem;
      const lang = global.I18n.getLang();
      vfx.spawnBurst(haz.x, haz.y - 52, haz.kind === 'shock_junction' ? '#38bdf8' : '#fbbf24', 6, true);
      if (haz.hp > 0) return true;
      if (haz.kind === 'rail') {
        global.Route.fracture(eng,haz,'shot');
        return true;
      }

      const gy = eng.groundY || eng.laneBottom;
      const daySc = 1 + (eng.dayConfig ? eng.dayConfig.day * 0.08 : eng.endlessWave * 0.10);
      if (haz.kind === 'fuel_tank') {
        haz.triggered = true;
        haz.exploded = true;
        haz.ruinedAt=eng.time;
        haz.outward=haz.x<eng.player.x?-1:1;
        global.CombatSystem.triggerExplosion(haz.x, gy - 32, 155, Math.round(190 * daySc), false, '#f97316', { isExplosive: true, isBarrel: true }, eng);
        this.fires.push({
          x: haz.x, y: gy + 2, halfW: 165,
          life: 6.5, maxLife: 6.5, tickCd: 0.05,
          dps: Math.round(48 * daySc)
        });
      } else if (haz.kind === 'alarm_car') {
        this._triggerAlarmCar(haz, eng);
      }
      return true;
    },

    _triggerAlarmCar(haz, eng) {
      if (!haz || haz.triggered || haz.exploded) return;
      haz.triggered = true;
      haz.alarmTimer = 5.5;
      haz.isAlarmLure = true;
      haz.alarmAt=eng.time;
      global.EventBus.emit('alarm:flash',haz);
    },

    _updateAlarm(hz,eng,dt){
      const p=eng.player;
      // Let the first dash start the siren without spending the ambush.
      // From then on the player can trip the fuel line on either approach.
      if(hz.alarmTimer<5.24&&!hz.finishMode){
        if(global.PlayerSystem.crossedOnDash(p,hz.x-75,hz.x+75)){
          hz.finishMode='dash';
          hz.alarmTimer=Math.min(hz.alarmTimer,.115);
          hz.outward=p.dashDir;
        }else if(hz.alarmTimer>.54){
          let pressing=0;
          for(const z of global.EnemySystem.zombies){
            if(!z||z._dead||z.hp<=0||z.isBoss||z.isMiniBoss||z.ride||
               z.jumpZ>45||Math.abs(z.x-hz.x)>143)continue;
            if(++pressing<3)continue;
            hz.finishMode='crowd';hz.alarmTimer=.54;
            global.EventBus.emit('alarm:crush',hz);
            break;
          }
        }
      }
      hz.alarmTimer-=dt;
      if(hz.alarmTimer>1e-8)return;
      hz.ruinedAt=eng.time;
      hz.exploded=true;hz.isAlarmLure=false;hz.alarmTimer=0;
      hz.outward=hz.outward||(hz.x<p.x?-1:1);
      const direct=hz.finishMode==='dash';
      const scale=1+(eng.dayConfig?eng.dayConfig.day*.08:eng.endlessWave*.10);
      global.CombatSystem.triggerExplosion(hz.x,eng.groundY-58,direct?265:225,
        Math.round((direct?365:320)*scale),false,'#f97316',{isExplosive:true,isBarrel:true},eng);
      global.EventBus.emit('alarm:burst',hz);
    },

    getActiveAlarmLure(zx) {
      let best = null, bestD = 470;
      for (let i = 0; i < this.streetHazards.length; i++) {
        const h = this.streetHazards[i];
        if (h && h.kind === 'alarm_car' && h.triggered && !h.exploded && h.alarmTimer > 0) {
          const d = Math.abs(h.x - zx);
          if (d < bestD) { bestD = d; best = h; }
        }
      }
      return best;
    },

    // Roads outside the authored arena are made of permanent 1450 px
    // stretches. Rebuild only when a viewport crosses a boundary. Untouched
    // props cost no memory on return, broken drums never reappear.
    _streamRoad(eng,gy) {
      const area=this.roadZones, size=1450, width=eng.worldWidth;
      const zone=x=>x<0 ? Math.floor(x/size) : x>=width ? 1+Math.floor((x-width)/size) : 0;
      const left=zone(eng.cameraX-1060), right=zone(eng.cameraX+eng.viewWidth+1060);
      if(area.left===left && area.right===right)return;
      area.left=left;
      area.right=right;
      const remove=(arr,item)=>{
        const i=arr.indexOf(item);
        if(i!==-1)arr.splice(i,1);
      };
      for(const [id,pair] of area.active){
        if(id>=left && id<=right)continue;
        const {drum,car}=pair;
        remove(this.barrels,drum);
        if(car)remove(this.streetHazards,car);
        if(drum.exploded || drum.hp<drum.maxHp || car && (car.triggered || car.hp<car.maxHp)){
          if(car?.triggered)car.exploded=true;
          area.changed.set(id,pair);
        }
        area.active.delete(id);
      }
      const outdoor=!global.GameData.BIOMES[eng.biomeKey]?.indoor;
      for(let id=left; id<=right; id++){
        if(!id || area.active.has(id))continue;
        let pair=area.changed.get(id);
        if(!pair){
          const index=Math.abs(id), side=Math.sign(id);
          const origin=side>0 ? width : 0;
          const jitter=((Math.imul(id,0x9e3779b1)>>>0)%300)-150;
          const x=origin+side*((index-.5)*size+jitter);
          const drum={uid:'road_drum_'+id,x,hp:42,maxHp:42,hitFlash:0,exploded:false};
          let car=null;
          if(outdoor && index%2===0){
            const fuel=(index%4===0)===(side>0);
            const hp=fuel ? 52 : 36;
            car={uid:'road_car_'+id,kind:fuel?'fuel_tank':'alarm_car',
              x:x+side*(index%3 ? 430 : -430),hp,maxHp:hp,hitFlash:0,
              triggered:false,exploded:false,alarmTimer:0,rechargeCd:0,isAlarmLure:false};
          }
          pair={drum,car};
        }
        const {drum,car}=pair;
        if(!drum.exploded){
          drum.y=gy+2;
          this.barrels.push(drum);
        }
        if(car){
          car.y=gy-18;
          this.streetHazards.push(car);
        }
        area.active.set(id,pair);
      }
    },

    // Airdrops should land on the stretch the player can actually reach.
    _supplyX(eng, offset) {
      const p = eng.player;
      if (eng.mode !== 'campaign') return p.x + offset;
      let min = (eng.worldLeft||0)+120, max = eng.worldWidth - 120;
      if (eng.dayConfig?.type === 'subway_train') {
        min = Math.max(430,min);
        max = eng.worldWidth - 440;
      } else if (eng.dayConfig?.missionId === 'd2_m0') {
        min = 250;
        max = (this.bioCases[this.bioCasesCollected]?.x || 2380) + 60;
      } else if (eng.dayConfig?.type === 'reach') {
        max = Math.min(max, eng.evacX - 100);
      }
      let x = p.x + offset;
      if (x < min || x > max) x = p.x - offset;
      // Cases and cocoons render over a crate. Prefer the far side along
      // the player's path so a runner can still intercept the parachute.
      x = Math.max(min, Math.min(max, x));
      const nest = this.nests.find(n => !n.destroyed && Math.abs(n.x - x) < 170);
      const obstacle = nest || this.bioCases.find(c => c.unlocked && !c.collected && Math.abs(c.x - x) < 100);
      if (obstacle) {
        const shift = (offset < 0 ? -1 : 1) * (nest ? 170 : 100);
        x = obstacle.x + shift;
        if (x < min || x > max) x = obstacle.x - shift;
      }
      return Math.max(min, Math.min(max, x));
    },

    dropOverdriveCrate(eng) {
      const p = eng.player;
      if (!p) return;
      const gy = eng.groundY || eng.laneBottom;
      // Lead a running survivor by one chute descent, plus a frame to collect.
      const height = 320;
      const speed = Math.abs(p.vx || 0);
      const dest = this.drone && global.Extraction.target(this);
      const dir = dest ? Math.sign(dest-p.x) : (speed > 50 ? Math.sign(p.vx) : p.facing);
      const lead = Math.max(150, Math.min(600, speed * (height / tacticalDropSpeed + 0.06)));
      const cx = this._supplyX(eng, dir * lead);
      this.crates.push({
        x: cx, y: gy + 2, airY: -height, landed: false,
        isOverdrive: false, isTacticalSupply: true,
        hp: 1, maxHp: 1, hitFlash: 0, life: 26
      });
      // A short signal and the chute point to the landing spot. Keep the
      // objective and any attack warning visible while collecting the crate.
      global.EventBus.emit('supply:incoming',{x:cx});
    },

    // Kept as no-op for backward safety — crates are walk-to-collect ONLY!
    damageCrate() {},

    openCrate(crate, eng) {
      const idx = this.crates.indexOf(crate);
      if (idx === -1) return;
      this.crates.splice(idx, 1);
      if (eng.runLoot) eng.runLoot.crates++;
      const vfx = global.VfxSystem;
      global.EventBus.emit('pickup:collected', { type: 'gem' });
      const p = eng.player;
      if (crate.isTacticalSupply || crate.isOverdrive) {
        // Refill ammo for YOUR OWN equipped weapons + heal + shield (NEVER forcibly swaps away player's chosen gun!)
        vfx.spawnBurst(crate.x, crate.y - 40, '#facc15', 16, true);
        let restocked = false;
        if (p && p.equipped && global.SaveManager) {
          p.equipped.forEach((wid) => {
            const ws = global.GameData.getWeaponStats(wid);
            if (ws && !ws.infiniteAmmo) {
              const add = Math.max(ws.magSize || 20, ws.ammoPackSize || 30);
              const stock = p.trialAmmo?.[wid] !== undefined ? p.trialAmmo : global.SaveManager.state.ammo;
              const held=stock[wid]||0;
              const cap=crate.runSupply ? (eng.survival?.stock[wid]||0) : Infinity;
              const extra=Math.min(add,Math.max(0,cap-held));
              if(extra>0 || !crate.runSupply)restocked=true;
              stock[wid] = held+extra;
              p.mags[wid] = Math.min(ws.magSize,held+extra);
            }
          });
          p.reloading = false;
          p.reloadTimer = 0;
          p._reloadDrop = null;
          p._activeReloadTried = false;
        }
        // A pistol-only loadout cannot use cartridges. Give it a short attack window.
        if (!restocked) this.dmgBoostTimer = Math.max(this.dmgBoostTimer, 6);
        const fraction=crate.runSupply ? .14 : .35;
        const heal = Math.min(p.maxHp - p.hp, Math.round(p.maxHp * fraction * (p.stats?.healMult || 1)));
        p.hp = Math.min(p.maxHp, p.hp + heal);
        this.shieldTimer = Math.max(this.shieldTimer, crate.runSupply?3.5:8.0);
        if (restocked) vfx.addText(p.x, p.y-190,global.I18n.getLang()==='ru' ? 'Патроны' : 'Ammo','#ffd766',false);
        if (eng.onHudUpdate) eng.onHudUpdate(true);
        return;
      }
      vfx.spawnBurst(crate.x, crate.y - 32, '#f59e0b', 10, false);

      // Directly grant combat boost or heal on walk-over (zero consumable button bloat!)
      const hOffB = (global.ArtRemaster && global.ArtRemaster.isActive(eng)) ? 152 : 218;
      const roll = Math.random();
      if (roll < 0.38 || (roll >= 0.70 && p.hp >= p.maxHp)) {
        this.dmgBoostTimer = 9.0;
      } else if (roll < 0.70) {
        this.speedTimer = 9.0;
      } else {
        const heal = Math.min(p.maxHp - p.hp, Math.round(p.maxHp * 0.35 * (p.stats?.healMult || 1)));
        p.hp = Math.min(p.maxHp, p.hp + heal);
        vfx.addText(p.x, p.y - hOffB, global.I18n.t('hpGain', { n: heal }), '#4ade80', true, {
          kind: 'hp', amount: heal, format: (v) => global.I18n.t('hpGain', { n: v })
        });
      }
    },

    damageGenerator(amount, eng,fromX) {
      if (eng.travelling || !this.generator || eng.ended || eng._finish) return;
      this.generator.hitSide=Math.sign(fromX-this.generator.x)||1;
      this.generator.hp = Math.max(0, this.generator.hp - amount);
      this.generator.hitFlash = 0.1;
      global.VfxSystem.spawnBurst(this.generator.x+this.generator.hitSide*51,this.generator.y-62,'#38bdf8',8,true);
      if (this.generator.hp <= 0) {
        global.CombatSystem.triggerExplosion(this.generator.x, this.generator.y - 54, 190, 0, false, '#38bdf8', null, eng);
        eng.endMission(false);
      }
    },

    damageConvoyVan(amount,eng,fromX) {
      const v=this.convoyVan;
      if(eng.travelling || !v || v.delivered || eng.ended || eng._finish)return;
      v.hitSide=Math.sign(fromX-v.x)||1;
      v.hitAt=eng.time;
      v.hp = Math.max(0, v.hp - amount);
      v.hitFlash = 0.10;
      global.VfxSystem.spawnBurst(v.x+v.hitSide*211,v.y-99,'#facc15',9,true);
      if (v.hp <= 0) {
        global.CombatSystem.triggerExplosion(v.x, v.y - 65, 230, 0, false, '#f97316', null, eng);
        eng.endMission(false);
      }
    },


    update(dt, eng) {
      const p = eng.player;
      const gy = eng.groundY || eng.laneBottom;
      if (this.dmgBoostTimer > 0) this.dmgBoostTimer = Math.max(0, this.dmgBoostTimer - dt);
      if (this.speedTimer > 0) this.speedTimer = Math.max(0, this.speedTimer - dt);
      if (this.shieldTimer > 0) this.shieldTimer = Math.max(0, this.shieldTimer - dt);
      if (this.generator && this.generator.hitFlash > 0) this.generator.hitFlash -= dt;

      if (!eng.travelling && this.convoyVan && !this.convoyVan.delivered) {
        global.Convoy.update(dt,eng,this.convoyVan,this);
      }

      for (let i = 0; i < this.barrels.length; i++) {
        if (this.barrels[i].hitFlash > 0) this.barrels[i].hitFlash -= dt;
      }

      // Interactive Curb Vehicles (Police Alarm Car Lure triggers on shot OR sprinting past!)
      for (let i = this.streetHazards.length - 1; i >= 0; i--) {
        const hz = this.streetHazards[i];
        hz.y = hz.kind === 'rail' ? gy : gy - 18;
        if (hz.hitFlash > 0) hz.hitFlash -= dt;
        if (hz.kind === 'alarm_car' && !hz.triggered && !hz.exploded) {
          const van = this.convoyVan;
          const passingVan = van && van.moving && Math.abs(van.x - hz.x) < 245;
          const passingPlayer = p && Math.abs(p.x - hz.x) < 115 && Math.abs(p.vx) > 35;
          if (passingVan || (passingPlayer && global.EnemySystem.zombies.length >= 2)) {
            this._triggerAlarmCar(hz, eng);
          }
        } else if (hz.kind === 'alarm_car' && hz.triggered && !hz.exploded) {
          this._updateAlarm(hz,eng,dt);
        }
      }

      // Napalm Fire Strips (from ruptured Fuel Tankers & Prologue wreckage!)
      for (let i = this.fires.length - 1; i >= 0; i--) {
        const fz = this.fires[i];
        fz.life -= dt;
        fz.y = gy + 2;
        if (fz.dps) {
          fz.tickCd = (fz.tickCd || 0) - dt;
          if (fz.tickCd <= 0) {
            fz.tickCd = 0.28;
            const hw = fz.halfW || 150;
            const zs = global.EnemySystem.zombies.slice();
            for (let zi = 0; zi < zs.length; zi++) {
              const z = zs[zi];
              if (z && !z._dead && z.hp > 0 && Math.abs(z.x - fz.x) <= hw) {
                global.CombatSystem.damageZombie(z, Math.round(fz.dps * 0.35), 0, z.facing, true, { id: 'flamer', isFlame: true, burnDps: fz.dps }, eng);
              }
            }
          }
        }
        if (fz.life <= 0) this.fires.splice(i, 1);
      }

      // Electrified Street Water Puddles (from shot Junction Boxes!)
      for (let i = this.shockZones.length - 1; i >= 0; i--) {
        const sz = this.shockZones[i];
        sz.life -= dt;
        sz.y = gy + 2;
        sz.tickCd = (sz.tickCd || 0) - dt;
        if (sz.tickCd <= 0) {
          sz.tickCd = 0.30;
          const hw = sz.halfW || 145;
          const zs = global.EnemySystem.zombies.slice();
          for (let zi = 0; zi < zs.length; zi++) {
            const z = zs[zi];
            if (z && !z._dead && z.hp > 0 && Math.abs(z.x - sz.x) <= hw) {
              z.shockTimer = Math.max(z.shockTimer || 0, z.isBoss ? 0.25 : 0.75);
              const center = z.type === 'hound_z' ? global.CanineMotion.chestPoint(z) : {x:z.x,y:z.y-z.height*.45};
              global.VfxSystem.spawnBurst(center.x, center.y, '#67e8f9', 5, true);
              global.CombatSystem.damageZombie(z, sz.dmg || 36, 40, z.facing, true, { id: 'tesla', isTesla: true, shockSlow: 0.75 }, eng);
            }
          }
        }
        if (sz.life <= 0) this.shockZones.splice(i, 1);
      }

      // Update Bio-Vaccine 1-by-1 Relay Extraction: collect active case -> return to Drop Zone -> unlock next deeper case!
      if (!eng.travelling && this.drone && !this.bioCasesDelivered) global.Extraction.update(eng,this);

      if (!eng.travelling && this.nests.length) global.Hive.update(eng,dt);

      if (this.roadZones) this._streamRoad(eng,gy);

      // Rare Parachute Supply Crate Drops (every 46-60s, max 1 crate on street, walk-over to open!)
      const allowCrates = !eng.dayConfig || eng.dayConfig.allowCrates !== false;
      if (allowCrates&&!eng.travelling) {
        this.crateTimer -= dt;
        if (this.crateTimer <= 0 && this.crates.length < 1) {
          this.crateTimer = 46 + Math.random() * 14;
          const cx = this._supplyX(eng, (Math.random() > 0.5 ? 1 : -1) * (240 + Math.random() * 220));
          this.crates.push({ x: cx, y: gy + 2, airY: -380, landed: false, hp: 1, maxHp: 1, hitFlash: 0, life: 32 });
        }
      }

      for (let i = this.crates.length - 1; i >= 0; i--) {
        const c = this.crates[i];
        c.y = gy + 2;
        if (!c.landed) {
          c.airY += (c.isTacticalSupply ? tacticalDropSpeed : 185) * dt;
          if (c.airY >= 0) {
            c.airY = 0;
            c.landed = true;
            c.landedAt = eng.time;
            global.VfxSystem.spawnDust(c.x, c.y + 4, 0, 12);
          }
        } else {
          c.life -= dt;
          if (Math.abs(p.x - c.x) < 64) {
            this.openCrate(c, eng);
            continue;
          }
          if (c.life <= 0) this.crates.splice(i, 1);
        }
      }

      for (let i = this.buffDrops.length - 1; i >= 0; i--) {
        const bd = this.buffDrops[i];
        bd.life -= dt;
        bd.y = gy;
        const canTake = bd.kind !== 'heal' || p.hp < p.maxHp;
        if (canTake && Math.abs(p.x - bd.x) < 62) {
          if (eng.runLoot) eng.runLoot[bd.kind === 'heal' ? 'medkits' : 'boosts']++;
          global.EventBus.emit('pickup:collected', { type: bd.kind === 'heal' ? 'medkit' : 'gem' });
          const hOffD = (global.ArtRemaster && global.ArtRemaster.isActive(eng)) ? 152 : 218;
          if (bd.kind === 'power') {
            this.dmgBoostTimer = 9.0;
          } else if (bd.kind === 'speed') {
            this.speedTimer = 9.0;
          } else if (bd.kind === 'shield') {
            this.shieldTimer = Math.max(this.shieldTimer, 10);
          } else {
            const heal = Math.min(p.maxHp - p.hp, Math.round(p.maxHp * 0.35 * (p.stats?.healMult || 1)));
            p.hp = Math.min(p.maxHp, p.hp + heal);
            global.VfxSystem.addText(p.x, p.y - hOffD, global.I18n.t('hpGain', { n: heal }), '#4ade80', true, {
              kind: 'hp', amount: heal, format: (v) => global.I18n.t('hpGain', { n: v })
            });
          }
          this.buffDrops.splice(i, 1);
          continue;
        }
        if (bd.life <= 0) this.buffDrops.splice(i, 1);
      }

      for (let i = this.airstrikes.length - 1; i >= 0; i--) {
        const as = this.airstrikes[i];
        as.x += as.speed * dt;
        as.dropCd -= dt;
        if (as.dropCd <= 0 && as.x > eng.cameraX - 40 && as.x < eng.cameraX + eng.viewWidth + 20) {
          as.dropCd = as.isIndoorOverload ? 0.13 : 0.16;
          as.bombs.push({
            x: as.x + (as.isIndoorOverload ? 0 : 18),
            y: as.y + (as.isIndoorOverload ? 6 : 28),
            vx: as.isIndoorOverload ? 0 : 210,
            vy: as.isIndoorOverload ? 760 : 260,
            groundY: gy,
            isArcBolt: !!as.isIndoorOverload
          });
        }
        for (let b = as.bombs.length - 1; b >= 0; b--) {
          const bm = as.bombs[b];
          bm.vy += (bm.isArcBolt ? 1650 : 1200) * dt;
          bm.x += bm.vx * dt;
          bm.y += bm.vy * dt;
          if (!bm.isArcBolt && Math.random() > 0.65) global.VfxSystem.spawnSmoke(bm.x, bm.y - 12, 7);
          if (bm.y >= bm.groundY) {
            const dmg = Math.round(440 * (1 + (eng.dayConfig ? eng.dayConfig.day * 0.1 : eng.endlessWave * 0.14)));
            const ringCol = bm.isArcBolt ? '#38bdf8' : '#f97316';
            global.CombatSystem.triggerExplosion(bm.x, bm.groundY - 24, 215, dmg, false, ringCol, { isExplosive: true, isTesla: !!bm.isArcBolt, bossMult: 1.3 }, eng);
            if (bm.isArcBolt) {
              global.VfxSystem.addLightning({
                points: [
                  { x: bm.x, y: as.y },
                  { x: bm.x + (Math.random() - 0.5) * 34, y: as.y + (bm.groundY - as.y) * 0.36 },
                  { x: bm.x + (Math.random() - 0.5) * 34, y: as.y + (bm.groundY - as.y) * 0.72 },
                  { x: bm.x, y: bm.groundY }
                ],
                life: 0.18, maxLife: 0.18
              });
            } else {
              global.VfxSystem.spawnSmoke(bm.x, bm.groundY - 32, 10);
            }
            as.bombs.splice(b, 1);
          }
        }
        if (as.x > as.endX && as.bombs.length === 0) this.airstrikes.splice(i, 1);
      }

      if (this.companion) {
        const dog = this.companion;
        const dogLv = Math.max(1, global.SaveManager.state.cyberDogLevel || 1);
        dog.y = gy + 3;
        if (dog.biteCd > 0) dog.biteCd -= dt;
        if (dog.lungeTimer > 0) dog.lungeTimer -= dt;
        const zombies = global.EnemySystem.zombies;
        let target = null, bestD = 320 + (dogLv - 1) * 32;
        for (let i = 0; i < zombies.length; i++) {
          const d = Math.abs(zombies[i].x - p.x);
          if (!zombies[i]._dead && zombies[i].hp > 0 && d < bestD) { bestD = d; target = zombies[i]; }
        }
        const goalX = target ? target.x : (p.x - p.facing * 88);
        const dx = goalX - dog.x;
        const sprintSpd = 285 + (dogLv - 1) * 18;
        if (Math.abs(dx) > (target ? 58 : 18)) {
          dog.facing = dx >= 0 ? 1 : -1;
          const travel = (target ? sprintSpd : 245) * dt;
          dog.x += dog.facing * travel;
          dog.walkDistance += travel;
          dog.moving = true;
        } else {
          dog.moving = false;
        }
        dog.moveBlend += ((dog.moving ? 1 : 0) - dog.moveBlend) * (1 - Math.exp(-16 * dt));
        if (target && !dog.moving && Math.abs(dx) > 3) dog.facing = Math.sign(dx);
        // Anticipate contact as the distance closes. The gameplay hit is
        // immediate, so the jaws must already be closing on that same frame.
        const gap = target ? Math.max(0, Math.abs(target.x - dog.x) - 72) : Infinity;
        const prep = .55 * Math.max(0, 1 - Math.max(dog.biteCd / .14, gap / 54));
        dog.bitePhase = dog.lungeTimer > 0 ? 1 - .42 * dog.lungeTimer / .14
          : dog.bitePhase >= .58 ? 0 : Math.max(prep, dog.bitePhase - 5 * dt);
        if (gap === 0 && dog.biteCd <= 0) {
          dog.biteCd = Math.max(0.75, 1.08 - (dogLv - 1) * 0.07);
          dog.lungeTimer = .14;
          dog.bitePhase = .58;
          const biteDmg = Math.round((16 + (dogLv - 1) * 6) * (1 + (eng.dayConfig ? eng.dayConfig.day * 0.05 : eng.endlessWave * 0.06)));
          global.CombatSystem.damageZombie(target, biteDmg, 75 + dogLv * 10, dog.facing, false, { knockback: 75 }, eng);
        }
      }

      for (let i = this.acidPools.length - 1; i >= 0; i--) {
        const pool = this.acidPools[i];
        pool.life -= dt;
        if (pool.dmgCd > 0) pool.dmgCd -= dt;
        if (pool.spit && pool.life>0) global.Spitter.corrode(pool,eng,false);
        if (Math.abs(p.x - pool.x) < pool.r && pool.dmgCd <= 0 && !p.inMech && !(pool.spit && p.dashTimer>0)) {
          pool.dmgCd = 0.65;
          global.PlayerSystem.damagePlayer(10, eng,pool.x);
        }
        if (pool.life <= 0) this.acidPools.splice(i, 1);
      }
    }
  };

  global.PropsSystem = PropsSystem;
})(window);
