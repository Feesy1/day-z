(function (global) {
  'use strict';

  const WeaponSystem = {
    turrets: [],

    reset() {
      this.turrets = [];
    },

    initMagazines(equipped, trialWeapon, trialReserveObj) {
      const save = global.SaveManager;
      const mags = {};
      equipped.forEach((wid) => {
        const ws = global.GameData.getWeaponStats(wid);
        const hasTrialPool = !!(trialReserveObj && trialReserveObj[wid] !== undefined && (!trialWeapon || trialWeapon === wid));
        const res = hasTrialPool
          ? trialReserveObj[wid]
          : (save.state.ammo[wid] || 0);
        mags[wid] = ws.infiniteAmmo ? ws.magSize : Math.min(ws.magSize, res);
      });
      return mags;
    },

    // Both the trial and the owned ammo pool include the rounds in the magazine.
    _ammoPool(p, wid) {
      return p.trialAmmo?.[wid] !== undefined ? p.trialAmmo : global.SaveManager.state.ammo;
    },

    _getReserve(p, wid, ws) {
      if (ws.infiniteAmmo) return 9999;
      return this._ammoPool(p, wid)[wid] || 0;
    },

    _consumeOneAmmo(p, wid, ws) {
      if (ws.infiniteAmmo) return;
      const pool = this._ammoPool(p, wid);
      pool[wid] = Math.max(0, (pool[wid] || 0) - 1);
    },

    refundRound(p, wid, ws) {
      if (p.inMech || p.overdriveTimer > 0 || ws.infiniteAmmo || !(p.mags[wid] < ws.magSize)) return;
      const pool = this._ammoPool(p, wid);
      p.mags[wid] += 1;
      pool[wid] = (pool[wid] || 0) + 1;
    },

    selectSlot(eng, index) {
      const p = eng.player;
      if (!p || p.inMech || p.overdriveTimer > 0 || index < 0 || index >= p.equipped.length) return;
      const same=p.slotIndex===index && p.activeWeaponId===p.equipped[index];
      if (same && p._backupSlot==null) return;
      // A manual selection takes precedence over an emergency fallback.
      p._backupSlot=null;
      const wid = p.equipped[index];
      if(eng.journey)p.manual=true;
      if (wid !== p.trialWeapon && global.SaveManager?.state.ownedWeapons[wid]) {
        global.SaveManager.state.lastWeaponId = wid;
        global.SaveManager.save();
      }
      if(!same)this._switchWeapon(eng, index, wid);
    },

    _switchWeapon(eng, index, wid) {
      const p = eng.player;
      if (global.AudioEngine && global.AudioEngine.stopAllStreams) global.AudioEngine.stopAllStreams();
      if(eng.keys)eng.keys.nextShot=null;
      if(p._cycleEject?.brass)this.eject(eng,p._cycleEject);
      p.slotIndex = index;
      p.activeWeaponId = wid;
      p.overchargeRounds = 0;
      p._cycleEject=p._reloadDrop=p._bladeGuard=null;
      p.sawBite=0;
      p.meleeSwing = 0;
      p.meleeStrikePending = false;
      p.meleeSecondStrikePending = false;
      p.meleeComboStep = 0;
      p.meleeComboTimer = 0;
      // The new weapon must not inherit the previous muzzle flash, pump or spin.
      p.muzzleFlash = p.recoilOffset = p.shotKickAnim = p.barrelHeat = 0;
      p.pumpCycleAnim = p.boltCycleAnim = p.gunSpinTimer = p.handSwapTimer = 0;
      p.shotStanceShots = p.shotStanceIdx = p.shotHandSide = p._burstStreak = 0;
      p._pendingPostBurstSpin = false;
      p.blastGuard=null;
      p._lowAim = p._focusTarget = p._lastVolley = null;
      p.reloading = false;
      p.reloadTimer = 0;
      p._activeReloadTried = false;
      p.fireCooldown = 0.08;
      global.EventBus.emit('weapon:switched', { slotIndex: index, weaponId: p.activeWeaponId });
      // Returning to an empty gun after cancelling its reload needs no extra trigger pull.
      const ws = global.GameData.WEAPON_MAP[wid];
      if (!ws.noReload && !p.mags[wid] && this._getReserve(p, wid, ws) > 0) this.triggerReload(eng);
      if (eng.onHudUpdate) eng.onHudUpdate(true);
    },

    cycle(eng, dir) {
      const p = eng.player;
      if (!p || p.inMech || p.overdriveTimer > 0 || p.equipped.length <= 1) return;
      const len = p.equipped.length;
      this.selectSlot(eng, p.slotIndex < 0 ? (dir > 0 ? 0 : len - 1) : (p.slotIndex + dir + len) % len);
    },

    reloadDuration(ws, stats) {
      return ws.noReload || (ws.isMelee && ws.infiniteAmmo) ? 0 : Math.max(0.36, ws.reloadTime * stats.reloadMult);
    },

    inReloadWindow(p) {
      if (!p.reloading || p._activeReloadTried) return false;
      const fraction = 1 - p.reloadTimer / Math.max(.01, p.reloadTotal);
      return fraction >= .36 && fraction <= .72;
    },

    tryActiveReload(eng) {
      const p = eng.player;
      if (!p || p.inMech || !p.reloading || p._activeReloadTried || eng.paused || eng.ended) return false;
      const frac = 1 - (p.reloadTimer / Math.max(0.01, p.reloadTotal));
      if (this.inReloadWindow(p)) {
        p._activeReloadTried = true;
        this.finishReload(eng, true);
        return true;
      }
      if (frac > 0.14) {
        p._activeReloadTried = true;
      }
      return false;
    },

    _dryFire(eng,wid) {
      // The slot already shows its empty reserve. Keep the centre clear
      // when a pickup immediately restores the gun or a backup comes out.
      global.EventBus.emit('weapon:dry',{weaponId:wid});
    },

    // Eject on the wrist / bolt movement, including a partial top-up.
    // The magazine itself is changed only by finishReload.
    eject(eng,job) {
      const p=eng.player,wid=job.id;
      if(p.activeWeaponId!==wid)return;
      const s=global.SpineWebGL?.ready ? global.ZDPuppet?.shotSocket(eng) : null;
      const dir=p.facing;
      const x=s?.chamberX??p.x+dir*27,y=s?.chamberY??p.y-84;
      if(job.brass){
        const shell=job.brass;
        if(s?.portX!=null){shell.x=s.portX;shell.y=s.portY;}
        else{shell.x=x;shell.y=y-10;}
        shell.vx=-dir*Math.abs(shell.vx)+(p.vx||0)*.16;
        global.VfxSystem.pushShell(shell);
      }else if(job.shells) {
        for(let i=0;i<job.shells;i++)global.VfxSystem.pushShell({
          x:x+dir*i*4,y:y-i*4,groundY:p.y+6,
          vx:-dir*(79+Math.random()*65+i*30),vy:-109-Math.random()*61-i*24,
          rot:Math.random()*5,vrot:-dir*(12+Math.random()*9),
          color:wid==='sniper'?'#facc15':'#dc2626',life:2
        });
      }else{
        const magType = wid === 'ak47' ? 'banana'
          : ((wid === 'm249' || wid === 'minigun') ? 'drum'
            : (wid === 'grenadelauncher' ? '40mm'
              : ((wid === 'flamer' || wid === 'cryo' || wid === 'tesla' || wid === 'plasma' || wid === 'railgun') ? 'cell'
                : ((wid === 'm4laser' || wid === 'scar' || wid === 'sniper') ? 'rifle' : 'stick'))));
        const magColor = wid === 'scar' ? '#c29b61'
          : (wid === 'ak47' ? '#9a3412'
            : (wid === 'flamer' ? '#dc2626'
              : (wid === 'plasma' ? '#a855f7'
                : ((wid === 'cryo' || wid === 'tesla' || wid === 'railgun') ? '#38bdf8' : '#334155'))));
        global.VfxSystem.pushShell({
          x,y:y+4,groundY:p.y+6,
          vx:(p.vx||0)*.26-dir*(36+Math.random()*33),vy:-48-Math.random()*45,
          rot:s?.pitch||0,vrot:-dir*(5+Math.random()*4),
          color:magColor,magType,isMag:true,life:2.1
        });
      }
    },

    triggerReload(eng) {
      const p = eng.player;
      if (!p || p.inMech || p.overdriveTimer > 0 || eng.paused || eng.ended) return;
      if (p.reloading) {
        this.tryActiveReload(eng);
        return;
      }
      const wid = p.activeWeaponId;
      const ws = global.GameData.getWeaponStats(wid);
      const duration = this.reloadDuration(ws, p.stats);
      if (!duration) return;
      const curMag = p.mags[wid] || 0;
      if (curMag >= ws.magSize) return;
      const totalAvail = this._getReserve(p, wid, ws);
      const reserve = ws.infiniteAmmo ? 999 : Math.max(0, totalAvail - curMag);
      if (!ws.infiniteAmmo && reserve <= 0) {
        this._dryFire(eng, wid);
        return;
      }
      if (global.AudioEngine && global.AudioEngine.stopAllStreams) global.AudioEngine.stopAllStreams();
      p.reloading = true;
      p._activeReloadTried = false;
      p.overchargeRounds = 0;
      p.reloadTotal = duration;
      p.reloadTimer = p.reloadTotal;
      p._reloadDrop=null;
      p.gunSpinTimer=0;
      if(wid==='doublebarrel')p._reloadDrop={id:wid,shells:Math.min(2,ws.magSize-curMag)};
      else if(!ws.isMelee && wid!=='rpg' && wid!=='crossbow' && wid!=='shotgun' && wid!=='spas12')
        p._reloadDrop={id:wid};
      global.EventBus.emit('weapon:reloaded', { weaponId: wid, duration: p.reloadTotal });

      // Contextual One-Time Active Reload Sweet-Spot Tutorial on player's very first reload!
      if (global.SaveManager && global.SaveManager.state) {
        const tut = global.SaveManager.state.tutorialsDone || (global.SaveManager.state.tutorialsDone = {});
        const teach=!eng.journey||!eng.travelling&&!(eng.time<eng.journey.cue?.end)&&
          !eng.zombies.some(z=>!z._dead&&Math.abs(z.x-p.x)<253);
        if (!tut.activeReload && teach && eng.mode !== 'prologue' && !eng.rail && !eng.getActiveBoss?.()) {
          tut.activeReload = true;
          global.SaveManager.save();
          const lang = global.I18n.getLang();
          global.EventBus.emit('mission:radio', {
            sender: global.GameUI.touchVisible ? global.I18n.t('phoneReloadTitle') : lang === 'ru' ? 'ПЕРЕЗАРЯДКА' : 'RELOAD',
            text: eng.journey ?
              (lang==='ru'?'В жёлтой зоне нажми огонь ещё раз. Магазин сразу заполнится.':
                'Tap fire again in the yellow zone to finish reloading.') :
              global.GameUI.touchVisible ? global.I18n.t('phoneReloadTip') : lang === 'ru'
              ? 'Нажми R в жёлтой зоне для мгновенной перезарядки.'
              : 'Press R in the yellow zone for an instant reload.',
            portrait: './assets/radio.svg'
          });
        }
      }
    },

    finishReload(eng, wasPerfect) {
      const p = eng.player;
      const wid = p.activeWeaponId;
      const ws = global.GameData.getWeaponStats(wid);
      const prevMag = p.mags[wid] || 0;
      if(p._reloadDrop)this.eject(eng,p._reloadDrop);
      p._reloadDrop=null;
      p.reloading = false;
      p._activeReloadTried = false;
      p.overchargeRounds = 0;
      const totalAvail = this._getReserve(p, wid, ws);
      const targetMag = ws.infiniteAmmo ? ws.magSize : Math.min(ws.magSize, wasPerfect ? Math.max(ws.magSize, totalAvail) : totalAvail);
      const addedRounds = Math.max(0, targetMag - prevMag);
      p.mags[wid] = targetMag;
      // Reload upgrades and active reload can beat a slow gun's cooldown.
      // Fire the first round on time without skipping cadence on a top-up.
      if (prevMag === 0 && targetMag > 0) p.fireCooldown = 0;
      global.EventBus.emit('weapon:ready',{weaponId:wid,perfect:!!wasPerfect && targetMag>0});

      if (wasPerfect && targetMag > 0) {
        // Active Reload Sweet-Spot: instant 0s reload + SAVES AMMO (refunds loaded rounds to reserve, NO damage inflation!)
        if (!ws.infiniteAmmo && addedRounds > 0) {
          const pool = this._ammoPool(p, wid);
          pool[wid] = (pool[wid] || 0) + addedRounds;
        }
        global.VfxSystem.spawnRing(p.x, p.y - 105, 95, '#38bdf8');
        global.VfxSystem.spawnBurst(p.x + p.facing * 24, p.y - 110, '#fde047', 10, true);
        // A successful quick reload belongs to the ammunition display.
        p.reloadReward={wid,until:eng.time+.95,rounds:ws.infiniteAmmo?0:addedRounds};
        global.EventBus.emit('weapon:switched', { slotIndex: p.slotIndex, weaponId: wid, perfect:true });
      }
      if (eng.onHudUpdate) eng.onHudUpdate(true);
    },

    fireExoMech(eng) {
      const p = eng.player;
      const combat = global.CombatSystem;
      const vfx = global.VfxSystem;
      p.fireCooldown = 0.072;
      p.muzzleFlash = 0.06;
      p.recoilOffset = 7;
      global.EventBus.emit('weapon:fired', { weaponId: 'mech', isMech: true });
      eng.addShake(2.6, 0.08);

      const scale = 1 + (eng.dayConfig ? eng.dayConfig.day * 0.08 : eng.endlessWave * 0.11);
      const mx = p.x + p.facing * 144;
      const my = p.y - 134;

      for (let b = 0; b < 2; b++) {
        const wy = my + (b === 0 ? -14 : 14);
        vfx.addMuzzleDecal(mx, wy, p.facing, 'ak47', '#fbbf24');
        this._resolveInstantRay(p.x, mx, wy, p.facing, 860, Math.round(52 * p.stats.damageMult * scale), 2, 185, { id: 'mech', weaponId: 'mech' }, eng);
      }

      vfx.pushShell({
        x: p.x + p.facing * 44, y: my, groundY: p.y + 6,
        vx: -p.facing * (85 + Math.random() * 70), vy: -145 - Math.random() * 85,
        rot: Math.random() * 6, vrot: (Math.random() - 0.5) * 18, life: 3.2
      });

      if (p.mechRocketCd <= 0) {
        p.mechRocketCd = 1.45;
        global.EventBus.emit('weapon:fired', { weaponId: 'rpg', isMech: true });
        combat.bullets.push({
          x: p.x, prevX: p.x - p.facing * 36, y: p.y - 235,
          vx: p.facing * 880, vy: 45,
          weaponId: 'rpg',
          damage: Math.round(280 * p.stats.damageMult * scale),
          pierceLeft: 1, hitIds: {}, knockback: 380,
          distLeft: 860, maxDist: 860, isRocket: true, bossMult: 1.35, splashRadius: 195
        });
      }
    },

    // Use the animated face for both the reticle and impact, even on a
    // flinch, crouch or jump. The deterministic fallback also covers the
    // first simulation step before the renderer has seen this actor.
    facePoint(z) {
      const pose=z._paintedPose;
      const scale=z.railJump?.scale||z.roadScale||1;
      const node=Array.isArray(pose) && pose.find(n=>n[0]==='head'||n[0]==='bare');
      if(node && !z.trainLaunched && !z.backflipRot){
        return {x:z.x-z.facing*node[1]*scale,y:z.y-(z.jumpZ||0)+node[2]*scale};
      }
      if(z.type==='firefighter' && pose){
        const helmet=global.Firefighter2D?.fragmentPose(z,'head');
        if(helmet)return helmet;
      }
      const h=global.ZDPuppet?.visualHeight(z)??z.height;
      return {x:z.x+z.facing*17*scale,y:z.y-(z.jumpZ||0)-h*.78*(z.railJump?.scale||1)};
    },
    _rayPoint(target,focused,startY,dir) {
      const z=target.ref;
      if(target.kind!=='zombie'){
        if(z.waveCore)return {x:z.x,y:z.y-37};
        const height=target.kind==='weakPoint'?36:target.kind==='nest'?108:target.kind==='hazard'&&z.kind==='rail'?78:49;
        return {x:z.x-dir*13,y:z.y-height};
      }
      if(focused)return this.facePoint(z);
      if(z.type==='hound_z')return global.CanineMotion.chestPoint(z);
      if(z.jumpZ>12||z.railJump||z._wokeAt!=null&&z._stoodFrom<1){
        const head=this.facePoint(z),feet=z.y-(z.jumpZ||0);
        const scale=z.railJump?.scale||1;
        const h=(global.ZDPuppet?.visualHeight(z)??z.height)*scale;
        return {x:z.x-dir*14*scale,y:Math.max(head.y,Math.min(feet-h*.39,startY))};
      }
      return null;
    },

    // Choose the launch angle once. A dog under the barrel or a low brood
    // sac needs a direct shot, a distant pack needs loft. Once in flight the
    // shell follows gravity and can still be intercepted or outpaced.
    _launcher(eng,ws,x,y){
      const p=eng.player,dir=p.facing;
      const speed=ws.projectileSpeed||760;
      let edge=Math.min(ws.range||1150,speed*1.07+95);
      let pitch=-245/speed;
      const test=(v,reach,height,walk=0)=>{
        if(!v || v._dead || v.hp<=0 || v.exploded || v.triggered || v.destroyed ||
            v.x<eng.cameraX-36 || v.x>eng.cameraX+eng.viewWidth+36)return;
        const d=(v.x-p.x)*dir;
        if(d< -18 || d-reach>=edge)return;
        edge=d-reach;
        const t=Math.max(.098,(dir*(v.x-x)-8)/(speed+walk));
        const level=v.y-(v.jumpZ||0)-height;
        pitch=Math.max(-.51,Math.min(.54,((level-y)/t-470*t)/speed));
      };
      for(const z of global.EnemySystem.zombies){
        const walk=(z.stagger>0 || z.freezeTimer>0 || z.windup>0) ? 0 : (z.speed||0)*.71;
        test(z,Math.min(42,z.width*.27),Math.min(105,z.height*.41),walk);
      }
      const props=global.PropsSystem;
      for(const n of props?.nests||[])test(n,56,86);
      for(const n of global.CombatSystem.weakPoints||[])test(n,38,43,n.waveCore?Math.abs(n.vx):0);
      for(const b of props?.barrels||[])test(b,35,49);
      for(const r of eng.route?.groups||[])if(r.rail)test(r.rail,r.rail.halfW,53);
      return pitch;
    },

    // The pistol lesson at the pier carries into the campaign. Let a target
    // approach after a pause for one deliberate shot. Holding Fire keeps its
    // original cadence. Cover, armour and closer enemies always take priority.
    updateSight(eng) {
      const p=eng.player;
      p._focusTarget=null;
      if (eng.shore || p.inMech || p.reloading || p.dashTimer>0 || p.fireCooldown>0 ||
          (p.activeWeaponId!=='pistol' && p.activeWeaponId!=='deagle') ||
          eng.time-(p._lastFireAt ?? -1)<.57) return;
      let target=null,front=241;
      const dir=p.facing;
      for (const z of global.EnemySystem.zombies) {
        const d=(z.x-p.x)*dir;
        if (d < -48 || z._dead || z.hp<=0 || d>238 || z.backLeapAir>0) continue;
        if (z.ride?.cable && z.jumpZ>203)continue;
        if ((z.wire||z.railJump) && (z.x<eng.cameraX+14||z.x>eng.cameraX+eng.viewWidth-14)) continue;
        const edge=Math.max(-24,d-Math.min(34,z.width*.24));
        if (edge<front) {front=edge;target=z;}
      }
      if (!target || target.isBoss || target.isMiniBoss || target.armor>0 ||
          target.type==='hound_z' || target.reactorShieldTimer>0 || target.voltShieldTimer>0) return;
      const props=global.PropsSystem;
      function blocks(references,radius) {
        if (!references) return false;
        for (const item of references) {
          if (item.exploded || item.triggered || item.destroyed || item.hp<=0) continue;
          const d=(item.x-p.x)*dir;
          if (d>=(radius===35||radius===115?-36:-48) && Math.max(-24,d-(item.halfW||radius))<=front) return true;
        }
        return false;
      }
      if (blocks(props?.barrels,35) || blocks(props?.streetHazards,115) ||
          blocks(props?.nests,56) || blocks(global.CombatSystem.weakPoints,38)) return;
      if (p._focusId!==target.uid) {
        p._focusId=target.uid;
        p._focusSince=eng.time;
      }
      p._focusTarget=target;
    },

    _beginVolley(eng,ws) {
      const p=eng.player;
      const last=p._lastVolley;
      const chain=last?.hit && last.dir===p.facing && ws.id===last.weapon &&
        eng.time-last.t<=Math.max(.18,1.58/ws.fireRate) ? last.chain+1 : 1;
      const rifle=ws.category==='RIFLE', heavy=ws.category==='HEAVY';
      const volley={
        t:eng.time, dir:p.facing, weapon:ws.id, chain, count:0, hit:false,
        focused:p._focusTarget, scatter:ws.category==='SHOTGUN',
        through:rifle ? chain%3===0 : heavy && chain%4===0,
        sweep:ws.category==='SMG' && chain%4===0,
        rested:(ws.id==='pistol'||ws.id==='deagle') && eng.time-(p._lastFireAt??-1)>.57,
        startKills:eng.kills
      };
      if(ws.evoMagnum){
        // A charge stays in this pistol across turns and reloads. A fired
        // round is spent even if it misses. Dry fire never enters a volley.
        volley.magnum=true;
        volley.heavyRound=p.eagleHits===2;
        if(volley.heavyRound)p.eagleHits=0;
      }
      p._lastVolley=volley;
      p._focusTarget=null;
      return {...ws,volley};
    },

    _endVolley(eng,volley) {
      const p=eng.player;
      volley.focused=null;
      const dir=volley.dir;
      const kills=eng.kills-volley.startKills;
      if (volley.scatter && volley.hit && volley.range<224 && !volley.blocked) {
        // A close blast displaces the next rank. Pellets still deal the
        // normal damage and no wave travels through a riot shield.
        for (const z of global.EnemySystem.zombies) {
          if (z._dead || z.isBoss || z.isMiniBoss || z.armor>0 || z.jumpZ>0) continue;
          const d=(z.x-volley.firstX)*dir;
          if (d<0 || d>149) continue;
          const shove=220*(1-d/205);
          if ((z.vx||0)*dir<shove) z.vx=dir*shove;
          z.stagger=Math.max(z.stagger||0,.07+.11*(1-d/149));
          z.flinchTimer=.17;
          z.flinchWeight=Math.max(z.flinchWeight||0,.41);
          z.lastFlinchDir=dir;
        }
      }
      if(volley.magnum && !volley.heavyRound && (volley.hit||volley.structure)){
        p.eagleHits=Math.min(2,(p.eagleHits||0)+1);
      }
      if (!volley.hit) return;
      const focus=volley.precise;
      const stop=volley.heavyRound ? .049 : volley.scatter ? (kills>1 ? .052 : .034) :
        focus ? .046 : kills>1 ? .042 : volley.weapon==='deagle' ? .027 : 0;
      if (stop && eng.time-(p._lastPunchAt??-1)>.25) {
        eng.hitstop=Math.max(eng.hitstop||0,stop);
        p._lastPunchAt=eng.time;
      }
      const kick=volley.heavyRound ? 244 : volley.scatter ? 256 : focus ? 154 : volley.weapon==='deagle' ? 140 :
        volley.through ? 81 : kills ? 52 : 0;
      if (kick) eng.cameraImpulse=Math.max(-310,Math.min(310,(eng.cameraImpulse||0)+dir*kick));
      if (focus || volley.heavyRound || volley.scatter || volley.exit || kills>=2) {
        global.EventBus.emit('combat:volley',{weapon:volley.weapon,x:volley.firstX,
          kills,focus:!!focus,through:!!volley.exit,range:volley.range});
      }
    },

    fireActive(eng,frameDebt=0) {
      const p = eng.player;
      const wid = p.activeWeaponId;
      const vfx = global.VfxSystem;
      const combat = global.CombatSystem;
      const zombies = global.EnemySystem.zombies;
      const ws = global.GameData.getWeaponStats(wid);

      const isOverdrive = !!(p.overdriveTimer > 0 && p.overdriveWeapon === wid);
      if (p._backupSlot!=null && !isOverdrive) {
        const previous = p.equipped[p._backupSlot];
        if (previous && this._getReserve(p, previous, global.GameData.WEAPON_MAP[previous]) > 0) {
          const slot=p._backupSlot;
          p._backupSlot=null;
          this._switchWeapon(eng,slot,previous);
          return;
        }
      }
      if (!isOverdrive && !ws.noReload && (!ws.isMelee || !ws.infiniteAmmo)) {
        if ((p.mags[wid] || 0) <= 0) {
          if (ws.infiniteAmmo || this._getReserve(p, wid, ws) > 0) {
            this.triggerReload(eng);
          } else {
            const loan=eng.journey?.main;
            if(loan&&loan!==wid&&wid===p.trialWeapon&&p.equipped.includes(loan) &&
               this._getReserve(p,loan,global.GameData.WEAPON_MAP[loan])>0){
              p.manual=false;p._backupSlot=null;
              this._switchWeapon(eng,p.equipped.indexOf(loan),loan);
              return;
            }
            p.fireCooldown = 0.35;
            this._dryFire(eng, wid);
            if(!eng.shore){
              // Never overwrite the preferred gun, buy ammunition or burn
              // a different weapon's reserve just because the trigger is held.
              const spare=p.equipped.findIndex(id=>global.GameData.WEAPON_MAP[id].infiniteAmmo);
              p._backupSlot=p.slotIndex;
              this._switchWeapon(eng,spare,spare<0?'pistol':p.equipped[spare]);
            }
          }
          return;
        }
        const freeShot = !eng.shore && !!(ws.evoFreeAmmoChance && Math.random() < ws.evoFreeAmmoChance);
        if (!freeShot) {
          p.mags[wid] -= 1;
          this._consumeOneAmmo(p, wid, ws);
        }
      }

      const isOvercharged = false;
      const ballistic = !ws.isMelee && !ws.isSniper && !ws.isRocket && !ws.isFlame &&
        !ws.isCryo && !ws.isPlasma && !ws.isCrossbow && !ws.isRailgun && !ws.isTesla && !ws.isGrenadeLauncher;
      const shotSource = eng.shore ? global.Shore.prepareShot(eng,ws) :
        ballistic ? this._beginVolley(eng,ws) : ws;
      p._lastFireAt=eng.time;
      // The short muzzle blast can bat away an incoming axe or sword arc.
      // It belongs to this discharge, never to the next gun or facing.
      if(!ws.isMelee && global.CombatSystem.enemyProjectiles.length){
        const width=ws.fireRate<2?211:ws.fireRate<5?156:119;
        p.blastGuard={id:wid,dir:p.facing,until:eng.time+(ws.fireRate<3?.109:.053),width};
      }else p.blastGuard=null;
      p.gunSpinTimer=0;
      p._focusTarget=null;
      const heavyRound=!!shotSource.volley?.heavyRound;
      const shotDmg = shotSource.damage * (heavyRound?3:1);
      const shotKb = heavyRound ? 366 : shotSource.knockback;
      const shotPierce = shotSource.pierce || 1;

      p.fireCooldown=Math.max(.001,1/ws.fireRate-frameDebt);
      p.muzzleFlash = (ws.isFlame || ws.isCryo) ? 0.04 : 0.075;
      const baseKick = wid === 'deagle' ? 11.5 : (wid === 'pistol' ? 6.8 : (ws.isFlame || ws.isCryo ? 2.4 : (wid === 'uzi' || wid === 'mp5' ? 6.0 : Math.max(5.8, Math.min(12, ws.knockback * 0.04)))));
      p.recoilOffset = heavyRound ? 15.4 : baseKick;
      p.shotKickAnim = 1.0;
      p.kickPhase = (p.kickPhase || 0) + 1;

      // Class-Distinct Grounded Firearm Animations (ZERO backward-lean stuck, ZERO random shooting jumps, rare earned flourishes!)
      if (!ws.isMelee) {
        const isPistolGun = (wid === 'pistol' || wid === 'deagle');
        const isPumpShotgun = (wid === 'shotgun' || wid === 'spas12');
        const isBoltSniper = (wid === 'sniper');
        p.shotIdleTimer = 1.05;
        p.shotStanceShots = (p.shotStanceShots || 0) + 1;
        p._burstStreak = (p._burstStreak || 0) + 1;
        if (isPumpShotgun) p.pumpCycleAnim = 1.0;
        if (isBoltSniper) p.boltCycleAnim = 1.0;
        if (isPistolGun) {
          // Rare cool post-burst wrist spin ONLY after firing 6+ rounds in a streak (NEVER on every shot!)
          if (p._burstStreak >= 6 && p._burstStreak % 6 === 0) {
            p._pendingPostBurstSpin = true;
          }
          // Smoothly alternate grounded tactical stances every 4 shots: 2-Hand Weaver -> 1-Hand Far Precision -> 1-Hand Near Cross-Grip
          if (p.shotStanceShots > 4) {
            p.shotStanceShots = 1;
            const prevSt = p.shotStanceIdx || 0;
            const nextSt = (prevSt + 1) % 3;
            p.shotStanceIdx = nextSt;
            if (nextSt === 2) {
              p.shotHandSide = 1;
              p.handSwapTimer = 1.0;
            } else if (prevSt === 2 || nextSt === 0) {
              if (p.shotHandSide) {
                p.shotHandSide = 0;
                p.handSwapTimer = 1.0;
              }
            }
          }
        } else {
          // Non-pistol firearms smoothly shift between 2 grounded athletic combat stances every burst
          const shotsPerStance = ws.fireRate >= 8 ? 10 : (ws.fireRate >= 4 ? 6 : 3);
          if (p.shotStanceShots > shotsPerStance) {
            p.shotStanceShots = 1;
            p.shotStanceIdx = ((p.shotStanceIdx || 0) + 1) % 2;
          }
        }
      }
      if (!ws.isMelee && !ws.isCrossbow && !ws.isCryo) {
        const heatAdd = ws.fireRate >= 9 ? 0.085 : (ws.fireRate >= 5 ? 0.11 : 0.16);
        p.barrelHeat = Math.min(1.0, (p.barrelHeat || 0) + heatAdd);
      }
      let firePitch = 1.0;
      const isBladeMelee = !!(ws.isMelee && (ws.meleeStyle === 'katana' || ws.meleeStyle === 'lightsaber'));
      let bladeStyleIdx = 0;
      if (isBladeMelee) {
        bladeStyleIdx = (p.meleeComboStep || 0) % 4;
        firePitch = [0.96, 1.08, 1.22, 0.92][bladeStyleIdx] || 1.0;
      }
      global.EventBus.emit('weapon:fired', { weaponId: wid, isMech: false, pitch: firePitch, heavyRound });

      // Screen shake ONLY on true heavy explosive / railgun warheads — regular gunfire uses weapon recoilOffset so background NEVER jitters!
      if (wid === 'rpg' || wid === 'railgun') {
        eng.addShake(7.5, 0.14);
      } else if (wid === 'grenadelauncher') {
        eng.addShake(4.5, 0.10);
      }

      const sock = global.WeaponsArt ? global.WeaponsArt.getSocket(wid) : { muzzleX: 82, muzzleY: -114 };
      p._lowAim = null;
      const rawM3d = (!ws.isMelee && global.SpineWebGL?.ready)
        ? global.ZDPuppet?.shotSocket(eng)
        : null;
      const m3d = (rawM3d && rawM3d.facing === p.facing && Math.abs((rawM3d.heroX || 0) - p.x) < 90) ? rawM3d : null;
      const muzzleX = m3d ? m3d.worldX : (p.x + p.facing * sock.muzzleX);
      const muzzleY = m3d ? m3d.worldY : (p.y + sock.muzzleY);

      const fullScreenGun = (ws.category === 'SIDEARM' || ws.category === 'HAND CANNON' || ws.category === 'RIFLE' || ws.category === 'HEAVY' || ws.category === 'SNIPER' || ws.isRailgun || ws.isPlasma);
      const effRange = fullScreenGun ? Math.max(ws.range || 1500, (eng.viewWidth || 1280) + 140) : (ws.range || 650);

      if (ws.isMelee) {
        if (isBladeMelee) {
          // 4-Style Grounded, Snappy, Instant-Sync Cinematic Katana / Lightsaber Strikes (ZERO aerial jumps!):
          // 0: Quick Diagonal Kesagiri | 1: Grounded Rising Hip-Cut | 2: Level Samurai Split-Thrust | 3: Grounded Fast X-Cross!
          p.meleeComboStep = (bladeStyleIdx + 1) % 4;
          p.meleeComboTimer = 1.45;
          p.meleeStyleIdx = bladeStyleIdx;
          p.meleeSwing = 1.0;
          p.meleeSwingSpeed = bladeStyleIdx === 3 ? 2.65 : (bladeStyleIdx === 2 ? 3.15 : 3.25);
          if (bladeStyleIdx === 3) {
            p.fireCooldown=Math.max(p.fireCooldown,.36-frameDebt);
          }
          // Instant hit-sync right as the blade whips forward!
          p.meleeStrikePending = true;
          p.meleeSecondStrikePending = (bladeStyleIdx === 3);
          p.meleeStrikeWeaponId = wid;
          if (bladeStyleIdx === 2) {
            p.meleeLungeVx = p.facing * 200;
            vfx.spawnDust(p.x - p.facing * 14, p.y + 4, -p.facing * 180, 5);
          } else if (bladeStyleIdx === 3) {
            p.meleeLungeVx = p.facing * 135;
            vfx.spawnDust(p.x - p.facing * 10, p.y + 4, -p.facing * 140, 5);
          }
        } else {
          // Chainsaw: continuous point-blank front buzzsaw contact only (never hits behind hero or far across screen!)
          this._applyMeleeContact(eng, wid, ws, muzzleY, false);
        }
      } else if (ws.isGrenadeLauncher) {
        const pitch=this._launcher(eng,ws,muzzleX,muzzleY);
        p._lowAim={id:wid,dir:p.facing,angle:Math.atan(pitch)};
        const tip=m3d ? global.ZDPuppet.shotSocket(eng) : null;
        const x=tip?.worldX??muzzleX,y=tip?.worldY??muzzleY;
        const speed=ws.projectileSpeed||760;
        vfx.addMuzzleDecal(x,y,p.facing,'shotgun','#fbbf24',true);
        vfx.spawnSmoke(x+p.facing*14,y,11);
        combat.grenades.push({
          x,y,prevX:p.x,
          vx:p.facing*speed,
          vy:speed*pitch,
          groundY: eng.groundY || eng.laneBottom,
          rot: 0, fuse: 1.08,
          radius: ws.splashRadius || 175,
          damage: shotDmg,
          bossMult: ws.bossMult || 1.35,
          evoClusterCount: ws.evoClusterCount,
          fromLauncher: true
        });
      } else if (ws.isTesla) {
        this._fireTeslaArc(muzzleX, muzzleY, Object.assign({}, shotSource, { damage: shotDmg, knockback: shotKb }), eng);
      } else if (ws.isRailgun || ws.isPlasma) {
        const rail=!!ws.isRailgun,life=rail?.32:.21;
        const maxX=muzzleX+p.facing*effRange;
        const beam={
          x1:muzzleX,y1:muzzleY,x2:eng.mode==='campaign'?Math.max((eng.worldLeft||0)+20,Math.min(eng.worldWidth-20,maxX)):maxX,
          y2:muzzleY,isRailgun:rail,life,maxLife:life,dir:p.facing,contacts:[]
        };
        // Reuse the damage traversal for the luminous path too. It must end
        // at the specific shield, drum, barricade or last penetrated body.
        const first=eng.kills;
        this._resolveInstantRay(p.x,muzzleX,muzzleY,p.facing,effRange,shotDmg,shotPierce,shotKb,shotSource,eng,null,beam);
        beam.kills=eng.kills-first;
        if(beam.kills && rail){
          eng.cameraImpulse=Math.min(310,Math.max(-310,(eng.cameraImpulse||0)+p.facing*186));
          eng.hitstop=Math.max(eng.hitstop,.032);
        }
        vfx.addBeam(beam);
      } else if (ws.isSniper) {
        // CheyTac M200 .408: Visible Supersonic Copper-Gold Piercing Bullet streaking from barrel through 6 targets!
        // (ZERO blue/cyan sci-fi laser beam!)
        vfx.addMuzzleDecal(muzzleX + p.facing * 6, muzzleY, p.facing, 'deagle', '#fde047', true);
        vfx.spawnMachRing(muzzleX + p.facing * 24, muzzleY, 22,p.facing);
        p._cycleEject={id:wid,shells:1,delay:.185};
        combat.bullets.push({
          x: muzzleX,
          prevX: p.x - p.facing * 52, // Guarantees point-blank hit even if zombie overlaps hero!
          y: muzzleY,
          vx: p.facing * (ws.projectileSpeed || 5800),
          vy: 0,
          weaponId: wid,
          damage: shotDmg,
          pierceLeft: shotPierce || 6,
          hitIds: {},
          knockback: shotKb,
          distLeft: effRange,
          maxDist: effRange,
          isSniper: true,
          isSniperBullet: true,
          isOvercharged: isOvercharged,
          bonusCrit: ws.bonusCrit || 0.35,
          bossMult: ws.bossMult || 1.5,
          ringCd: 0.012
        });
      } else {
        const isBallistic = !ws.isRocket && !ws.isFlame && !ws.isCryo && !ws.isPlasma && !ws.isCrossbow;
        if (isBallistic) {
          // Pistols, SMGs, Shotguns, AK-47, M4A1, SCAR, M249, Minigun:
          // 100% Instant Hitscan from player body outward — full screen reach on pistols/rifles/MGs!
          vfx.addMuzzleDecal(muzzleX + p.facing * 6, muzzleY, p.facing, wid, isOvercharged ? '#f59e0b' : (ws.color || '#fde047'), true);
          if(wid==='spas12'||wid==='shotgun')p._cycleEject={id:wid,shells:1,delay:.135};
          else if(wid!=='doublebarrel'||eng.shore){
            const shell={
              x: m3d?.chamberX??p.x+p.facing*18, y:m3d?.chamberY??muzzleY+2, groundY:p.y+6,
              vx: -p.facing * (78 + Math.random() * 88), vy: -148 - Math.random() * 92,
              rot: Math.random() * 6, vrot: (Math.random() - 0.5) * 18,
              color: (wid === 'shotgun' || wid === 'spas12' || wid === 'doublebarrel') ? '#dc2626' : '#facc15',
              life: 3.6
            };
            // Draw the brass only once the slide exposes the ejection port.
            if(wid==='pistol'||wid==='deagle')
              p._cycleEject={id:wid,brass:shell,delay:wid==='pistol'?.031:heavyRound?.052:.039};
            else vfx.pushShell(shell);
          }
          const pellets = ws.pellets || 1;
          // The gold round has two exits. A shield can still stop it.
          let effPierce = pellets > 1 ? (ws.pierce || 1) : shotPierce;
          if (heavyRound) {
            effPierce += 2;
            vfx.spawnMachRing(muzzleX + p.facing * 28, muzzleY, 27,p.facing);
            vfx.spawnBurst(muzzleX + p.facing * 14, muzzleY, '#fef08a', 6, true,p.facing);
          }
          for (let k = 0; k < pellets; k++) {
            const yJitter = (Math.random() - 0.5) * (pellets > 1 ? 46 : Math.max(8, (ws.spread || 0.04) * 240));
            this._resolveInstantRay(p.x, muzzleX, muzzleY + yJitter, p.facing, effRange, shotDmg, effPierce, shotKb, shotSource, eng, k===0 ? muzzleY : null);
          }
        } else {
          // Special Physical Streams & Warheads: Flamethrower Napalm, Cryo Nitrogen Jet, Crossbow Bolt, RPG Rocket!
          const shotCount = ws.isCryo ? 2 : (ws.isFlame ? 2 : ws.pellets);
          const shotSpread = ws.isCryo ? 0.18 : (ws.isFlame ? 0.20 : ws.spread);
          for (let k = 0; k < shotCount; k++) {
            const angle = (Math.random() - 0.5) * shotSpread;
            const spdVar = (ws.isCryo || ws.isFlame) ? (0.82 + Math.random() * 0.36) : 1;
            const vx = Math.cos(angle) * p.facing * ws.projectileSpeed * spdVar;
            const vy = Math.sin(angle) * ws.projectileSpeed * spdVar - (ws.isFlame ? 22 : 0);
            combat.bullets.push({
              x: muzzleX,
              prevX: p.x - p.facing * 48, // Guarantees point-blank contact!
              y: muzzleY + (Math.random() - 0.5) * (ws.isCryo || ws.isFlame ? 12 : 4),
              vx: vx, vy: vy,
              weaponId: wid,
              damage: (ws.isCryo || ws.isFlame) ? Math.round(shotDmg * 0.55) : shotDmg,
              pierceLeft: ws.pierce,
              hitIds: {},
              knockback: shotKb,
              distLeft: ws.range,
              maxDist: ws.range,
              isRocket: !!ws.isRocket,
              isCrossbow: !!ws.isCrossbow,
              isFlame: !!ws.isFlame,
              isCryo: !!ws.isCryo,
              evoFrostShatter: ws.evoFrostShatter,
              evoExplosiveBolt: ws.evoExplosiveBolt,
              isSniper: false,
              isPlasma: !!ws.isPlasma,
              isOvercharged: isOvercharged,
              isBallistic: false,
              burnDps: ws.burnDps || 0,
              bonusCrit: ws.bonusCrit || 0,
              bossMult: ws.bossMult || 1,
              splashRadius: ws.splashRadius || 0,
              color: ws.color,
              spin: Math.random() * 6.28,
              turbulence: Math.random() * 6.28
            });
          }
        }
      }

      if (eng.shore) global.Shore.afterShot(eng);
      else if (shotSource.volley) this._endVolley(eng,shotSource.volley);
      if (!isOverdrive && !ws.noReload && p.mags[wid] <= 0 && this._getReserve(p, wid, ws) > 0) {
        this.triggerReload(eng);
      }
    },

    deliverMeleeStrike(eng, weaponId, strikePass) {
      const p = eng && eng.player;
      if (!p || eng.ended) return;
      const wid = weaponId || p.activeWeaponId;
      const ws = global.GameData.getWeaponStats(wid);
      if (!ws || !ws.isMelee) return;
      const isSaber = ws.meleeStyle === 'lightsaber';
      const styleIdx = p.meleeStyleIdx || 0;
      const pass = strikePass || 1;
      const evoLenBonus = ws.isEvolved ? 26 : 0;
      const vfx = global.VfxSystem;

      let slashType = 'down';
      let strikeY = p.y - 104;
      let offX = (isSaber ? 56 : 48) + Math.round(evoLenBonus * 0.55);
      let radius = (isSaber ? 104 : 86) + evoLenBonus;
      let reachBonus = 0;
      let dmgMult = 1.0;
      let pierceBonus = 0;
      let life = isSaber ? 0.14 : 0.12;

      if (styleIdx === 0) {
        // Style 0: Crisp Grounded Diagonal Kesagiri!
        slashType = 'down';
        strikeY = p.y - 106;
        radius += 6;
      } else if (styleIdx === 1) {
        // Style 1: Grounded Rising Hip-Cut!
        slashType = 'up';
        strikeY = p.y - 104;
        offX += 6;
        radius += 8;
        reachBonus = 8;
        dmgMult = 1.05;
      } else if (styleIdx === 2) {
        // Style 2: Grounded Level Samurai Iaido Thrust!
        slashType = 'thrust';
        strikeY = p.y - 96;
        offX += 30;
        radius += 14;
        reachBonus = 22;
        dmgMult = 1.10;
        pierceBonus = 1;
        vfx.spawnMachRing(p.x + p.facing * 72, strikeY, isSaber ? 20 : 16);
      } else if (styleIdx === 3) {
        // Style 3: Grounded Fast X-Cross Finisher!
        slashType = pass === 2 ? 'cross2' : 'cross1';
        strikeY = p.y - 102;
        offX += 14;
        radius += 12;
        reachBonus = 16;
        dmgMult = pass === 2 ? 0.76 : 0.64;
        pierceBonus = pass === 2 ? 1 : 0;
        life = pass === 1 ? 0.19 : 0.15;
        if (pass === 2) {
          vfx.spawnBurst(p.x + p.facing * (offX + 26), strikeY, isSaber ? '#7dd3fc' : '#fef08a', 8, true);
        }
      }

      // Draw the trail alongside the animated blade. Keep this fallback
      // for a missing sprite or an older character renderer.
      if (!global.WeaponFX || !global.Alex2D || !global.WeaponGallery.preload(wid, ws.level)?.aspect) vfx.addSlash({
        x: p.x + p.facing * offX,
        y: strikeY,
        facing: p.facing,
        radius: radius,
        slashType: slashType,
        color: isSaber ? '#38bdf8' : (ws.isEvolved ? '#f8fafc' : '#e2e8f0'),
        isSteelBlade: !isSaber,
        life: life,
        maxLife: life
      });
      p._bladeGuard={id:wid,dir:p.facing,until:eng.time+(isSaber?.106:.081),
        reach:ws.range+reachBonus,style:slashType};
      this._applyMeleeContact(eng, wid, ws, strikeY, true, {
        style:slashType,
        reachBonus: reachBonus,
        dmgMult: dmgMult,
        pierceBonus: pierceBonus,
        hitstop: (styleIdx === 3 && pass === 2) ? 0.036 : 0.026
      });
    },

    // A cut only guards the short interval in which the blade crosses the
    // front of the body. It can catch one incoming attack, never a mortar.
    catchBlade(eng,x,y,ep){
      const p=eng.player,g=p?._bladeGuard;
      if(!g || eng.time>g.until || p.hp<=0 || p.inMech || p.dashTimer>0 ||
          p.reloading || g.id!==p.activeWeaponId || g.dir!==p.facing)return false;
      const d=(x-p.x)*g.dir;
      if(d<9 || d>g.reach || y<p.y-159 || y>p.y-27)return false;
      if(ep && (ep._hitPlayer || ep.returned || ep.vx*g.dir>=0 || ep.isIncendiaryMortar ||
          ep.isConcreteRock || ep.isFlashbang || (ep.isReactorWave && !ep.waveCore) || ep.lob))return false;
      p._bladeGuard=null;
      const impact={x,y,dir:g.dir,when:eng.time,style:g.style,parry:true,
        electric:g.id==='lightsaber'};
      p.edgeContact=impact;
      eng.hitstop=Math.max(eng.hitstop||0,.043);
      eng.cameraImpulse=(eng.cameraImpulse||0)*.35+g.dir*106;
      global.VfxSystem.spawnBurst(x,y,'#b1fdff',8,true);
      global.EventBus.emit('blade:parry',impact);
      return true;
    },

    _applyMeleeContact(eng, wid, ws, strikeY, isBladeSwing, opts) {
      const p = eng.player;
      const combat = global.CombatSystem;
      const zombies = global.EnemySystem.zombies;
      const reachBonus = (opts && opts.reachBonus) || 0;
      const dmgMult = (opts && opts.dmgMult) || 1.0;
      const pierceBonus = (opts && opts.pierceBonus) || 0;
      const hitBehind = !!(opts && opts.hitBehind);
      const bladeReach = (ws.range || 118) + reachBonus;
      const hitDmg = Math.max(1, Math.round(ws.damage * dmgMult));
      const maxPierce = (ws.pierce || 1) + pierceBonus;
      const saw=ws.meleeStyle==='chainsaw';
      const style=opts?.style;
      const low=style==='up'||style==='cross2';
      const finish=style==='cross2';
      let bite=null;

      if (global.PropsSystem) {
        const barsSnap = global.PropsSystem.barrels.slice();
        for (let k = 0; k < barsSnap.length; k++) {
          const bar = barsSnap[k];
          if (!bar || bar.exploded) continue;
          const bdx = (bar.x - p.x) * p.facing;
          if ((hitBehind ? Math.abs(bdx) : bdx) >= 0 && (hitBehind ? Math.abs(bdx) : bdx) <= bladeReach + 24) global.PropsSystem.damageBarrel(bar, hitDmg, eng);
        }
        for (const g of eng.route?.groups || []) {
          const rail=g.rail;
          if (!rail || rail.triggered) continue;
          const d=(rail.x-p.x)*p.facing;
          if ((d>=0 || hitBehind) && Math.abs(d)<bladeReach+rail.halfW)
            global.PropsSystem.damageStreetHazard(rail,hitDmg,eng);
        }
        const nestsSnap = (global.PropsSystem.nests || []).slice();
        for (let k = 0; k < nestsSnap.length; k++) {
          const ns = nestsSnap[k];
          if (!ns || ns.destroyed) continue;
          const ndx = (ns.x - p.x) * p.facing;
          if ((hitBehind ? Math.abs(ndx) : ndx) >= 0 && (hitBehind ? Math.abs(ndx) : ndx) <= bladeReach + 28) global.PropsSystem.damageNest(ns, hitDmg, eng, false, true);
        }
      }
      const weak=combat?.weakPoints;
      if (weak?.length) {
        for (let k=weak.length-1;k>=0;k--) {
          const cc = weak[k];
          if (!cc || cc.hp <= 0) continue;
          const cdx = (cc.x - p.x) * p.facing;
          if ((hitBehind ? Math.abs(cdx) : cdx) >= -12 && (hitBehind ? Math.abs(cdx) : cdx) <= bladeReach + 26) {
            combat.damageWeakPoint(cc,hitDmg,eng,ws);
          }
        }
      }

      let hits = 0;
      const meleeSnap = zombies.slice().sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
      for (let i = 0; i < meleeSnap.length; i++) {
        const z = meleeSnap[i];
        if (!z || z._dead || z.hp <= 0) continue;
        if (z.backLeapAir>0 && z.y-z.jumpZ<strikeY-32) continue;
        const centerDx = hitBehind ? Math.abs(z.x - p.x) : ((z.x - p.x) * p.facing);
        const frontEdgeDx = centerDx - z.width * 0.24;
        // Strict point-accurate blade contact: ONLY enemies directly in front within physical blade reach!
        if (centerDx >= -6 && frontEdgeDx <= bladeReach) {
          const shieldWall = !!(z.hasShield && z.armor > 0 && p.facing !== z.facing && !(z.exposedTimer > 0) && ws.meleeStyle !== 'lightsaber');
          const h=global.ZDPuppet?.visualHeight(z)??z.height;
          const feet=z.y-(z.jumpZ||0);
          const x=z.x-p.facing*Math.min(27,z.width*.22);
          const y=Math.max(feet-h*.78,Math.min(feet-h*.25,
            saw?p.y-83:low?p.y-83:strikeY));
          const reversing=z.guardStrikePending && z._swingTarget===p;
          const parry=!saw && !z.isBoss && reversing && this.catchBlade(eng,z.x,y);
          if(parry) {
            z.guardStrikePending=false;
            z._swingTarget=null;
            z.exposedTimer=Math.max(z.exposedTimer||0,.55);
            z.stagger=Math.max(z.stagger||0,.36);
          }
          // The teeth only build pressure while they stay on this target.
          // Losing contact makes the next cut start at the normal strength.
          let dmg=hitDmg;
          if(saw){
            z.sawChain=eng.time<(z.sawUntil||0)?Math.min(4,(z.sawChain||0)+1):1;
            z.sawUntil=eng.time+.172;
            dmg=Math.round(hitDmg*(1+(z.sawChain-1)*(z.armor>0?.265:.094)));
            p.sawBite=1;
          }
          if(!bite)bite={x,y,dir:p.facing,style,when:eng.time,electric:wid==='lightsaber',
            metal:z.armor>0,saw,finish,parry};
          combat.damageZombie(z,dmg,ws.knockback,p.facing,false,
            {...ws,_hitY:y,_hitX:x,cut:style},eng);
          hits++;
          if (shieldWall || hits >= maxPierce) break;
        }
      }
      if(bite){
        if(!p.edgeContact?.parry || eng.time-p.edgeContact.when>.103)p.edgeContact=bite;
        if(!saw || eng.time-(p._lastSaw??-1)>.173) {
          if(saw)p._lastSaw=eng.time;
          const load=finish?178:style==='thrust'?121:saw?34:88;
          eng.cameraImpulse=(eng.cameraImpulse||0)*.42+p.facing*load;
          global.EventBus.emit('blade:contact',bite);
        }
        if(isBladeSwing)eng.hitstop=Math.max(eng.hitstop||0,opts?.hitstop||.032);
      }
    },

    // Measure both enemies and props from the torso to their near edge.
    // Allow a slight overlap at point blank, then break ties by centre.
    _resolveInstantRay(bodyX, muzzleX, startY, dir, maxRange, damage, pierce, knockback, source, eng, traceY = null, beam = null) {
      const combat = global.CombatSystem;
      const zombies = global.EnemySystem.zombies;
      const targets = [];
      const reachX = (muzzleX - bodyX) * dir + maxRange;

      if (global.PropsSystem) {
        const bars = global.PropsSystem.barrels;
        for (let i = 0; i < bars.length; i++) {
          const bar = bars[i];
          if (!bar || bar.exploded) continue;
          if (global.PropsSystem._trapOffscreen?.(bar.x,35,eng)) continue;
          const centerDist = (bar.x - bodyX) * dir;
          if (centerDist >= -36 && centerDist <= reachX) {
            targets.push({ kind: 'barrel', dist: Math.max(-24, centerDist - 35), centerDist, ref: bar });
          }
        }
        const hazards = global.PropsSystem.streetHazards || [];
        for (let i = 0; i < hazards.length; i++) {
          const hz = hazards[i];
          if (!hz || hz.triggered || hz.exploded) continue;
          if (global.PropsSystem._trapOffscreen?.(hz.x,hz.halfW||115,eng)) continue;
          const centerDist = (hz.x - bodyX) * dir;
          if (centerDist >= -36 && centerDist <= reachX) {
            targets.push({ kind: 'hazard', dist: Math.max(-24, centerDist - (hz.halfW||115)), centerDist, ref: hz });
          }
        }
        const nests = global.PropsSystem.nests || [];
        for (let i = 0; i < nests.length; i++) {
          const ns = nests[i];
          if (!ns || ns.destroyed) continue;
          const centerDist = (ns.x - bodyX) * dir;
          if (centerDist >= -48 && centerDist <= reachX) {
            targets.push({ kind: 'nest', dist: Math.max(-24, centerDist - 56), centerDist, ref: ns });
          }
        }
        // NOTE: Supply crates are intentionally NOT in targets so bullets NEVER hit crates instead of zombies!
      }
      const weak=combat?.weakPoints;
      if (weak?.length) {
        for (let i=0;i<weak.length;i++) {
          const cc = weak[i];
          if (!cc || cc.hp <= 0) continue;
          const centerDist = (cc.x - bodyX) * dir;
          if (centerDist >= -48 && centerDist <= reachX) {
            targets.push({ kind: 'weakPoint', dist: Math.max(-24, centerDist - 38), centerDist, ref: cc });
          }
        }
      }

      for (let i = 0; i < zombies.length; i++) {
        const z = zombies[i];
        if (!z || z._dead || z.hp <= 0) continue;
        // The hatch clips each climber below the deck until its shoulder
        // clears the firing line, especially under an airborne muzzle.
        if(z.fromGate&&eng.time-z.climbAt<.56){
          const u=Math.max(0,(eng.time-z.climbAt)/.56);
          const crown=z.y-z.height+128*(1-u*u*(3-2*u));
          if(crown>startY+6)continue;
        }
        if (eng.shore) {
          if (z.x > eng.cameraX + eng.viewWidth - 32) continue;
          if (source?.id === 'doublebarrel' && Math.abs(z.x-bodyX)>367) continue;
        }
        if (z.x < eng.cameraX - 48 || z.x > eng.cameraX + eng.viewWidth + 48) continue;
        if (z.ride?.cable && z.jumpZ>203)continue;
        if ((z.wire||z.railJump) && (z.x<eng.cameraX+14||z.x>eng.cameraX+eng.viewWidth-14)) continue;
        if (z.backLeapAir>0 && z.y-z.jumpZ<startY-8) continue;
        const signedFromBody = (z.x - bodyX) * dir;
        if (signedFromBody >= -48 && signedFromBody <= maxRange + 90 + z.width * 0.45) {
          // Strict closest-enemy priority in front of hero (wide Boss behind a walker NEVER steals the hit!)
          const frontDist = Math.max(-24, signedFromBody - Math.min(34, z.width * 0.24));
          targets.push({ kind: 'zombie', dist: frontDist, centerDist: signedFromBody, ref: z });
        }
      }

      targets.sort((a, b) => (a.dist - b.dist) || (a.centerDist - b.centerDist));

      const first=targets[0],victim=first?.ref;
      const aimed=first?.kind==='zombie' && (source?.pierFocus || source?.volley?.focused===victim);
      const point=first ? this._rayPoint(first,aimed,startY,dir) : null;
      if (traceY != null) {
        // Pivot the grip and support hand together. Retain the nearest target,
        // including a low obstruction or a rider above the normal firing line.
        const dog = victim?.type==='hound_z';
        const stopX = point?.x ?? (victim ? victim.x - dir * 12 :
          (dir > 0 ? eng.cameraX + eng.viewWidth : eng.cameraX));
        let traceX = muzzleX;
        const aimY=point?.y;
        if (point && global.SpineWebGL?.ready) {
          const p = eng.player;
          const angle = Math.atan2(aimY - traceY, Math.max(72, (stopX - bodyX) * dir - 12));
          p._lowAim = { id: p.activeWeaponId, dir, angle: Math.min(.51, Math.max(-.47, angle)) };
          const tip = global.ZDPuppet?.shotSocket(eng);
          if (tip?.facing === dir) {
            traceX = tip.worldX;
            traceY = tip.worldY;
          }
        }
        const length = Math.min(maxRange, (stopX - traceX) * dir);
        if (length > (dog || point ? 24 : 85)) {
          global.VfxSystem.addBulletSnap(traceX, traceY, traceX + dir * length, aimY ?? startY,
            source?.volley?.heavyRound ? '#ffe895' : source?.id === 'm4laser' ? '#9feaff' : (aimed ? '#ffe5a0' : '#ffb452'),
            source?.volley?.heavyRound ? 4.2 : aimed || source?.pellets > 1 ? 2.4 : 1.8,!!point);
        }
      }
      const volley=source?.volley;
      let bonus=false,prevX=0,prevY=0;
      let piercedFoe=false;
      let remPierce = Math.max(1, pierce || 1);
      for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        // An earned follow-through cannot waste a trap behind a target.
        if (bonus && t.kind!=='zombie') break;
        // Never set off an unseen barrel behind a pierced enemy.
        if (volley?.magnum){
          const ref=t.ref;
          if(ref._dead||ref.destroyed||ref.exploded||ref.triggered||ref.hp<=0)continue;
          if(t.kind==='barrel'||t.kind==='hazard'){
            if(remPierce<pierce)break;
          }else if(t.kind!=='zombie')volley.structure=true;
          if(volley.heavyRound){
            const blocked=t.kind==='zombie'&&ref.hasShield&&ref.armor>0&&dir!==ref.facing&&!(ref.exposedTimer>0);
            const aim=this._rayPoint(t,aimed&&ref===victim,startY,dir);
            const x=blocked?ref.x-dir*34:aim?.x??ref.x,y=aim?.y??startY;
            const prev=volley.exitPoint;
            if(prev){
              volley.exit=true;
              if((x-prev.x)*dir>17)global.VfxSystem.addBulletSnap(prev.x,prev.y,x,y,'#ffe895',3.3,true);
            }
            volley.exitPoint={x,y};
            if(!blocked&&remPierce>1&&t.kind==='zombie')
              global.VfxSystem.spawnMachRing(x+dir*14,y,23,dir);
          }
        }
        if(beam){
          const ref=t.ref;
          if(ref._dead||ref.destroyed||ref.exploded||ref.triggered||ref.hp<=0)continue;
          const shield=t.kind==='zombie'&&ref.hasShield&&ref.armor>0&&dir!==ref.facing&&!(ref.exposedTimer>0);
          const stop=shield||remPierce===1||t.kind==='barrel'||t.kind==='hazard';
          const aim=this._rayPoint(t,false,startY,dir);
          const x=shield?ref.x-dir*34:aim?.x??ref.x;
          const y=aim?.y??startY;
          if(stop){
            beam.x2=dir*(x-muzzleX)>0?x:muzzleX+dir*6;
            if(beam.contacts.length===0)beam.y2=y;
          }
          beam.contacts.push({x,y,stop,shield});
        }
        if (t.kind === 'barrel') {
          if (!t.ref.exploded) {
            global.PropsSystem.damageBarrel(t.ref, damage, eng);
            global.VfxSystem.addImpactDecal(t.ref.x - dir * 18, t.ref.y - 48, dir, '#fde047', false, true, true);
            break;
          }
        } else if (t.kind === 'hazard') {
          if (!t.ref.triggered && !t.ref.exploded) {
            global.PropsSystem.damageStreetHazard(t.ref, damage, eng);
            global.VfxSystem.addImpactDecal(t.ref.x - dir * 24, t.ref.y - 50, dir, '#38bdf8', false, true, false);
            break;
          }
        } else if (t.kind === 'nest') {
          if (!t.ref.destroyed) {
            global.PropsSystem.damageNest(t.ref, damage, eng, piercedFoe);
            global.VfxSystem.addImpactDecal(t.ref.x - dir * 20, t.ref.y - 52, dir, '#84cc16', false, false, false);
            remPierce -= 1;
            if (remPierce <= 0) break;
          }
        } else if (t.kind === 'weakPoint') {
          const cc = t.ref;
          if (cc && cc.hp > 0) {
            combat.damageWeakPoint(cc,damage,eng,source);
            remPierce -= 1;
            if (remPierce <= 0) break;
          }
        } else if (t.kind === 'zombie') {
          const z = t.ref;
          if (!z || z._dead || z.hp <= 0) continue;
          piercedFoe=true;
          // Intact Riot Shield blocks ALL piercing rounds from passing through to zombies behind him!
          const shieldBlocksPierce = !!(z.hasShield && z.armor > 0 && dir !== z.facing && !(z.exposedTimer > 0));
          if (eng.shore?.shot) {
            eng.shore.shot.impactX=point?.x??z.x;
            eng.shore.shot.impactY=point?.y;
          }
          const precise=volley?.focused===z && !volley.hit;
          const aim=z===victim?point:this._rayPoint(t,precise,startY,dir);
          const hitY = aim?.y ?? Math.max(z.y - z.height * 0.86, Math.min(z.y - z.height * 0.24, startY));
          let amount=damage,force=knockback;
          if (volley) {
            if (!volley.hit) {
              volley.hit=true;
              volley.range=Math.abs(z.x-bodyX);
              volley.firstX=z.x;
              volley.precise=precise;
            }
            if (shieldBlocksPierce) volley.blocked=true;
            if (precise) {
              // Close pistol shots are reliable against early walkers. A
              // scaled enemy still needs upgraded gear or follow-up shots.
              amount=Math.round(damage*(source.id==='pistol'?3.25:1.85));
              force=Math.max(213,knockback);
            } else if (bonus) {
              volley.exit=true;
              amount=Math.round(damage*.65);
              if (Math.abs(prevX-z.x)>32)
                global.VfxSystem.addBulletSnap(prevX,prevY,z.x,hitY,'#fff2a1',3,true);
            } else if (volley.sweep && !z.armor && !z.isBoss && !z.isMiniBoss) {
              force=Math.max(force,183);
            }
            prevX=z.x;prevY=hitY;
          }
          combat.damageZombie(z, amount, force, dir, false, Object.assign({}, source, { _hitX:aim?.x, _hitY:hitY, precise, through:bonus }), eng);
          const wid = source ? (source.id || source.weaponId) : '';
          if ((wid === 'shotgun' || wid === 'spas12' || wid === 'doublebarrel') && Math.abs(z.x - bodyX) < 185) {
            eng.hitstop = Math.max(eng.hitstop, 0.02);
          }
          if (shieldBlocksPierce) break;
          remPierce -= 1;
          if (remPierce<=0 && volley?.through && !bonus && !z.isBoss && !z.armor) {
            bonus=true;
            remPierce=1;
          }
          if (remPierce <= 0) break;
        }
      }
    },

    _fireTeslaArc(startX, startY, ws, eng) {
      const p = eng.player;
      const zombies = global.EnemySystem.zombies;
      const vfx = global.VfxSystem;
      const combat = global.CombatSystem;

      const props=global.PropsSystem;
      const conductors=[];
      const register=(list,kind,height)=>{
        for(const ref of list||[]){
          if(!ref || ref.destroyed || ref.exploded || ref.triggered || ref.hp<=0)continue;
          if(ref.x<eng.cameraX-36||ref.x>eng.cameraX+eng.viewWidth+36)continue;
          if((ref.x-p.x)*p.facing< -36 || Math.abs(ref.x-p.x)>ws.range)continue;
          conductors.push({ref,x:ref.x,y:ref.y-height,kind});
        }
      };
      register(props?.nests,'nest',103);
      register(combat.weakPoints,'weakPoint',37);
      register(props?.barrels,'barrel',45);
      register(props?.streetHazards,'hazard',67);
      const pts=[{x:startX,y:startY}];
      let curX=startX,curY=startY;
      const hitSet=new Set();
      const jumps=(ws.pierce||3)+(ws.evoExtraChain||0);
      for(let chain=0;chain<jumps;chain++){
        let best=chain?260:ws.range;
        let next=null;
        for(const z of zombies){
          if(!z || z._dead || z.hp<=0 || hitSet.has(z))continue;
          if(z.x<eng.cameraX-36||z.x>eng.cameraX+eng.viewWidth+36)continue;
          if(!chain && ((z.x-p.x)*p.facing< -60 || Math.abs(z.x-p.x)>ws.range))continue;
          const d=Math.hypot(z.x-curX,z.y-(z.jumpZ||0)-z.height*.5-curY);
          if(d<best){best=d;next=z;}
        }
        let object=null;
        for(const item of conductors){
          const ref=item.ref;
          if(hitSet.has(ref)||ref.hp<=0||ref.exploded||ref.triggered||ref.destroyed)continue;
          // Do not jump from a victim back into an explosive behind it.
          if(chain && (item.kind==='barrel'||item.kind==='hazard') &&
              (item.x-curX)*p.facing<0)continue;
          const d=Math.hypot(item.x-curX,item.y-curY);
          if(d<best){best=d;object=item;}
        }
        if(!next&&!object)break;
        const from=pts[pts.length-1];
        const to=object ? {x:object.x,y:object.y} :
          next.type==='hound_z'?global.CanineMotion.chestPoint(next):
            {x:next.x,y:next.y-(next.jumpZ||0)-next.height*.5};
        for(let seg=1;seg<=3;seg++){
          const frac=seg/4;
          pts.push({
            x:from.x+(to.x-from.x)*frac+(Math.random()-.5)*18,
            y:from.y+(to.y-from.y)*frac+(Math.random()-.5)*26
          });
        }
        pts.push(to);
        vfx.spawnBurst(to.x,to.y,'#67e8f9',8,true);
        const dmg=Math.round(ws.damage*Math.pow(.88,chain));
        if(object){
          const ref=object.ref;
          hitSet.add(ref);
          if(object.kind==='nest')props.damageNest(ref,dmg,eng);
          else if(object.kind==='weakPoint')combat.damageWeakPoint(ref,dmg,eng,ws);
          else if(object.kind==='barrel')props.damageBarrel(ref,dmg,eng);
          else props.damageStreetHazard(ref,dmg,eng);
        }else{
          hitSet.add(next);
          combat.damageZombie(next,dmg,ws.knockback,next.x>=curX?1:-1,false,ws,eng);
        }
        curX=to.x;curY=to.y;
      }

      if (pts.length === 1) {
        pts.push({ x: startX + p.facing * 240, y: startY + (Math.random() - 0.5) * 30 });
      }
      vfx.addLightning({ points: pts, life: 0.14, maxLife: 0.14 });
    },

    updateTurrets(dt, eng) {
      const zombies = global.EnemySystem.zombies;
      const vfx = global.VfxSystem;

      for (let i = this.turrets.length - 1; i >= 0; i--) {
        const t = this.turrets[i];
        t.life -= dt;
        if (t.muzzleFlash > 0) t.muzzleFlash -= dt;
        if (t.recoil > 0) t.recoil = Math.max(0, t.recoil - dt * 28);
        t.fireCd -= dt;

        if (t.life <= 0) {
          vfx.spawnBurst(t.x, t.y - 30, '#94a3b8', 12, false);
          this.turrets.splice(i, 1);
          continue;
        }

        let target = null;
        let best = 560;
        for (let j = 0; j < zombies.length; j++) {
          const z = zombies[j];
          const d = Math.abs(z.x - t.x);
          if (d < best) { best = d; target = z; }
        }
        if (target) {
          t.facing = target.x >= t.x ? 1 : -1;
          if (t.fireCd <= 0) {
            t.fireCd = 0.14;
            t.muzzleFlash = 0.05;
            t.recoil = 4;
            global.EventBus.emit('weapon:fired', { weaponId: 'turret', isTurret: true });
            const mx = t.x + t.facing * 56;
            const my = t.y - 62;
            vfx.addMuzzleDecal(mx, my, t.facing, 'uzi', '#fde047');
            this._resolveInstantRay(t.x, mx, my, t.facing, 580, t.damage, 1, 95, { id: 'turret', weaponId: 'turret' }, eng);
          }
        }
      }
    }
  };

  global.WeaponSystem = WeaponSystem;
})(window);
