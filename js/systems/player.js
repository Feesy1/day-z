(function (global) {
  'use strict';

  const PlayerSystem = {
    startX(m,width) {
      switch(m?.type){
        case 'reach':case 'purge_nests':case 'convoy':return 280;
        case 'subway_train':return 2610;
        case 'bio_retrieval':return 340;
        case 'defend':return width*.5-125;
        default:return width*.5;
      }
    },
    createPlayer(eng) {
      const save = global.SaveManager;
      const heroStats = save.getHeroStats();
      const surv = save.getSelectedSurvivor();
      let equipped = save.state.equipped.slice(0, 4);
      if (eng.dayConfig?.missionId === 'd1_m0') equipped = ['pistol'];

      // EPIC ZERO-HOUR PROLOGUE ("ПАДЕНИЕ БЛОКПОСТА"): massive bridge siege + Heavy Arsenal + inevitable Behemoth Z-0 showdown!
      if (eng.mode === 'prologue') {
        equipped = ['minigun', 'spas12', 'flamer', 'katana'];
        const pAmmo = { minigun: 9999, spas12: 9999, flamer: 9999, katana: 9999 };
        const pMags = global.WeaponSystem.initMagazines(equipped, null, pAmmo);
        const gy = eng.groundY || eng.laneBottom;
        return {
          x: 1350, y: gy, vx: 0, vy: 0, facing: 1, animDir: 1,
          jumpZ: 0, jumpVz: 0, jumpCdTimer: 0, landSquash: 0,
          spriteKey: surv.sprite || 'hero_alex_body',
          hp: 420, maxHp: 420,
          moveSpeed: heroStats.moveSpeed * 1.08,
          dashCooldown: 3.0,
          dashCdTimer: 0, dashTimer: 0, dashDir: 1, _ghostTick: 0,
          invuln: 1.5, animTime: 0,
          equipped: equipped, slotIndex: 0, activeWeaponId: 'minigun',
          trialWeapon: null, trialAmmo: pAmmo,
          mags: pMags, fireCooldown: 0,
          reloading: false, reloadTimer: 0, reloadTotal: 1,
          muzzleFlash: 0, recoilOffset: 0, shotKickAnim: 0,
          shotStanceIdx: 0, shotStanceShots: 0, shotIdleTimer: 0, gunSpinTimer: 0, handSwapTimer: 0, shotHandSide: 0, jumpShotTimer: 0,
          meleeSwing: 0, meleeSwingSpeed: 2.55,
          meleeComboStep: 0, meleeComboTimer: 0, meleeStyleIdx: 0, meleeSecondStrikePending: false, meleeLungeVx: 0,
          barrelHeat: 0, _smokeTick: 0,
          inMech: false, mechTimer: 0, mechMaxTime: 0, mechDropOffset: 0,
          stats: Object.assign({}, heroStats, { damageMult: 1.65 })
        };
      }

      // Single-Run Free Weapon Trial support (issues unowned weapon for this mission ONLY!)
      const trialW = (eng.mode === 'campaign' && eng.dayConfig && eng.dayConfig.trialWeapon) ? eng.dayConfig.trialWeapon : null;
      let trialAmmo = null;
      if (trialW && global.GameData.WEAPON_MAP[trialW]) {
        const tws = global.GameData.getWeaponStats(trialW);
        trialAmmo = {};
        trialAmmo[trialW] = tws.infiniteAmmo ? 9999 : Math.max(120, tws.magSize * 7);
        const existingIdx = equipped.indexOf(trialW);
        if (existingIdx !== -1) equipped.splice(existingIdx, 1);
        equipped.unshift(trialW);
        // Keep the chosen weapon available as a backup during the trial.
        if (equipped.length>4)equipped.splice(equipped[4]===save.state.lastWeaponId?3:4,1);
      }

      const mags = global.WeaponSystem.initMagazines(equipped, trialW, trialAmmo);
      const startX=this.startX(eng.dayConfig,eng.worldWidth);
      const groundY = eng.groundY || eng.laneBottom;
      let initSlot = 0;
      if (!trialW && save.state.lastWeaponId) {
        const savedIdx = equipped.indexOf(save.state.lastWeaponId);
        if (savedIdx !== -1) initSlot = savedIdx;
      }

      return {
        x: startX, y: groundY, vx: 0, vy: 0, facing: 1, animDir: 1,
        jumpZ: 0, jumpVz: 0, jumpCdTimer: 0, landSquash: 0,
        spriteKey: surv.sprite || 'hero_alex_body',
        hp: heroStats.maxHp, maxHp: heroStats.maxHp,
        moveSpeed: heroStats.moveSpeed,
        dashCooldown: heroStats.dashCooldown,
        dashCdTimer: 0, dashTimer: 0, dashDir: 1, _ghostTick: 0,
        invuln: 0.7, animTime: 0,
        equipped: equipped, slotIndex: initSlot, activeWeaponId: equipped[initSlot],
        trialWeapon: trialW, trialAmmo: trialAmmo,
        mags: mags, fireCooldown: 0,
        reloading: false, reloadTimer: 0, reloadTotal: 1, _activeReloadTried: false,
        overchargeRounds: 0, overdriveWeapon: null, overdriveTimer: 0, overdriveMaxTime: 12,
        muzzleFlash: 0, recoilOffset: 0, shotKickAnim: 0,
        shotStanceIdx: 0, shotStanceShots: 0, shotIdleTimer: 0, gunSpinTimer: 0, handSwapTimer: 0, shotHandSide: 0, jumpShotTimer: 0,
        meleeSwing: 0, meleeSwingSpeed: 2.55,
        meleeComboStep: 0, meleeComboTimer: 0, meleeStyleIdx: 0, meleeSecondStrikePending: false, meleeLungeVx: 0,
        barrelHeat: 0, _smokeTick: 0,
        inMech: false, mechTimer: 0, mechMaxTime: 0, mechDropOffset: 0,
        stats: heroStats
      };
    },

    update(dt, eng) {
      const p = eng.player;
      if (p.invuln > 0) p.invuln -= dt;
      // Preserve the fraction of a frame past the next shot, but only
      // during a continuous burst. Waiting in cover earns no extra rounds.
      const wasReloading=p.reloading;
      const shotDebt=p.fireCooldown>0 && !wasReloading && p._prevWantShoot
        ? Math.max(0,dt-p.fireCooldown) : 0;
      if(p.fireCooldown>0) {
        p.fireCooldown-=dt;
        if(p.fireCooldown<1e-8)p.fireCooldown=0;
      }
      if (p.muzzleFlash > 0) p.muzzleFlash -= dt;
      if (p.meleeComboTimer > 0) {
        p.meleeComboTimer = Math.max(0, p.meleeComboTimer - dt);
        if (p.meleeComboTimer <= 0 && p.meleeSwing <= 0) {
          p.meleeComboStep = 0;
        }
      }
      if (p.meleeSwing > 0) {
        p.meleeSwing = Math.max(0, p.meleeSwing - dt * (p.meleeSwingSpeed || 3.15));
        const stIdx = p.meleeStyleIdx || 0;
        // Instant-Sync impact frames (fires ~0.05s from click right on the blade whip — ZERO delayed disconnect!)
        const hit1At = 0.84;
        const hit2At = 0.44;
        if (p.meleeStrikePending && p.meleeSwing <= hit1At) {
          p.meleeStrikePending = false;
          if (global.WeaponSystem && global.WeaponSystem.deliverMeleeStrike) {
            global.WeaponSystem.deliverMeleeStrike(eng, p.meleeStrikeWeaponId || p.activeWeaponId, 1);
          }
        }
        if (p.meleeSecondStrikePending && p.meleeSwing <= hit2At) {
          p.meleeSecondStrikePending = false;
          const strikeWid = p.meleeStrikeWeaponId || p.activeWeaponId;
          global.EventBus.emit('weapon:fired', { weaponId: strikeWid, isMech: false, pitch: 1.24, vol: 0.88 });
          if (global.WeaponSystem && global.WeaponSystem.deliverMeleeStrike) {
            global.WeaponSystem.deliverMeleeStrike(eng, strikeWid, 2);
          }
        }
      }
      // Exploder 2.0s Light Burn DoT on Player (~3 HP per tick every 0.42s = ~12-15 HP total, flickering flame wisps!)
      if (p.burnTimer > 0) {
        p.burnTimer = Math.max(0, p.burnTimer - dt);
        p.burnTick = (p.burnTick || 0.42) - dt;
        if (Math.random() < 0.45 && global.VfxSystem) {
          global.VfxSystem.particles.push({
            x: p.x + (Math.random() - 0.5) * 44,
            y: p.y - 36 - Math.random() * 96,
            vx: (Math.random() - 0.5) * 26,
            vy: -55 - Math.random() * 45,
            gravity: -24,
            size: 4.5 + Math.random() * 3.5,
            color: Math.random() < 0.5 ? '#fb923c' : '#fde047',
            life: 0.24, maxLife: 0.24
          });
        }
        if (p.burnTick <= 0 && !eng.ended) {
          p.burnTick = 0.42;
          if (!p.inMech && p.hp > 1 && !(global.PropsSystem?.shieldTimer > 0)) {
            const bDmg = 3;
            p.hp = Math.max(1, p.hp - bDmg);
            eng.hurtFlash = Math.max(eng.hurtFlash || 0, 0.22);
            const hOff = (global.ArtRemaster && global.ArtRemaster.isActive(eng)) ? 136 : 196;
            if (global.VfxSystem) global.VfxSystem.addText(p.x + (Math.random() - 0.5) * 22, p.y - hOff, '-' + bDmg + ' 🔥', '#fb923c', false);
            if (eng.onHudUpdate) eng.onHudUpdate(true);
          }
        }
      }
      // Plague Hound 1.5s Light Bleed DoT on Player (~2 HP per tick every 0.45s, red blood drops!)
      if (p.bleedTimer > 0) {
        p.bleedTimer = Math.max(0, p.bleedTimer - dt);
        p.bleedTick = (p.bleedTick || 0.45) - dt;
        if (Math.random() < 0.35 && global.VfxSystem) {
          global.VfxSystem.particles.push({
            x: p.x + (Math.random() - 0.5) * 34,
            y: p.y - 36 - Math.random() * 72,
            vx: (Math.random() - 0.5) * 28,
            vy: -15 - Math.random() * 25,
            gravity: 340,
            size: 3.8 + Math.random() * 2.5,
            color: '#ef4444',
            isBlood: true,
            life: 0.28, maxLife: 0.28
          });
        }
        if (p.bleedTick <= 0 && !eng.ended) {
          p.bleedTick = 0.45;
          if (!p.inMech && p.hp > 1 && !(global.PropsSystem?.shieldTimer > 0)) {
            const blDmg = 2;
            p.hp = Math.max(1, p.hp - blDmg);
            eng.hurtFlash = Math.max(eng.hurtFlash || 0, 0.14);
            const hOff = (global.ArtRemaster && global.ArtRemaster.isActive(eng)) ? 130 : 188;
            if (global.VfxSystem) global.VfxSystem.addText(p.x + (Math.random() - 0.5) * 22, p.y - hOff, '-' + blDmg + ' 🩸', '#f87171', false);
            if (eng.onHudUpdate) eng.onHudUpdate(true);
          }
        }
      }
      // Commando Z Flashbang Blind glare (soft edge flash 1.1s)
      if (p.flashblindTimer > 0) p.flashblindTimer = Math.max(0, p.flashblindTimer - dt);

      // Butcher Chain Hook Pull (reels player toward Butcher — pressing [SHIFT] snaps the chain & stuns Butcher!)
      let hookPulled = false;
      if (p.hookPullTimer > 0) {
        const hSrc = p.hookPullSource;
        if (!hSrc || hSrc._dead || hSrc.hp <= 0 || p.inMech || Math.abs(hSrc.x - p.x) <= 105) {
          p.hookPullTimer = 0;
          p.hookPullSource = null;
        } else {
          p.hookPullTimer = Math.max(0, p.hookPullTimer - dt);
          hookPulled = p.hookPullTimer > 0;
        }
      }

      // Screamer 1.5s Sonic Hypnosis Pull (slowly pulls hero toward Screamer & silences attacks!)
      let sonicPulled = false;
      if (p.screamerPullTimer > 0) {
        const src = p.screamerPullSource;
        if (!src || src._dead || src.hp <= 0 || p.inMech) {
          p.screamerPullTimer = 0;
          p.screamerPullSource = null;
        } else {
          p.screamerPullTimer = Math.max(0, p.screamerPullTimer - dt);
          sonicPulled = p.screamerPullTimer > 0;
        }
      }
      if (p.recoilOffset > 0) p.recoilOffset = Math.max(0, p.recoilOffset - dt * 32);
      if (p.shotKickAnim>0) {
        const w=p.activeWeaponId;
        const settle=w==='deagle'&&p._lastVolley?.heavyRound?3.72:w==='doublebarrel'?3.85:w==='spas12'||w==='sniper'?4.48:
          w==='deagle'||w==='railgun'?4.95:w==='pistol'?6.32:5.6;
        p.shotKickAnim=Math.max(0,p.shotKickAnim-dt*settle);
      }
      if (p.pumpCycleAnim > 0) p.pumpCycleAnim = Math.max(0, p.pumpCycleAnim - dt * 2.8);
      if (p.boltCycleAnim > 0) p.boltCycleAnim = Math.max(0, p.boltCycleAnim - dt * 2.1);
      if (p.gunSpinTimer > 0) p.gunSpinTimer = Math.max(0, p.gunSpinTimer - dt * 3.1);
      if (p.handSwapTimer > 0) p.handSwapTimer = Math.max(0, p.handSwapTimer - dt * 5.5);
      p.jumpShotTimer = 0; // Grounded shooting — NO random shooting jumps!
      if (p.shotIdleTimer > 0) {
        p.shotIdleTimer = Math.max(0, p.shotIdleTimer - dt);
        // Rare stylish post-burst pistol spin ONLY after firing 6+ rounds and briefly lowering fire!
        const wCur = p.activeWeaponId;
        if (p._pendingPostBurstSpin && p.shotIdleTimer <= 0.72 && !p.reloading && (wCur === 'pistol' || wCur === 'deagle')) {
          p._pendingPostBurstSpin = false;
          p.gunSpinTimer = 1.0;
        }
        if (p.shotIdleTimer <= 0) {
          p.shotStanceIdx = 0;
          p.shotStanceShots = 0;
          p.shotHandSide = 0;
          p._burstStreak = 0;
          p._pendingPostBurstSpin = false;
        }
      }
      if (p.meleeLungeVx) {
        p.meleeLungeVx *= Math.pow(0.0008, dt);
        if (Math.abs(p.meleeLungeVx) < 6) p.meleeLungeVx = 0;
      }
      if (p.dashCdTimer > 0) p.dashCdTimer = Math.max(0, p.dashCdTimer - dt);
      p.jumpZ = 0;
      p.jumpVz = 0;
      p.jumpCdTimer = 0;
      p.landSquash = 0;

      if (p.overdriveTimer > 0) {
        p.overdriveTimer -= dt;
        if (p.overdriveTimer <= 0) {
          p.overdriveTimer = 0;
          p.overdriveWeapon = null;
          if (global.AudioEngine && global.AudioEngine.stopAllStreams) global.AudioEngine.stopAllStreams();
          p.activeWeaponId = p.equipped[p.slotIndex] || p.equipped[0] || 'pistol';
          if (eng.onHudUpdate) eng.onHudUpdate(true);
        } else if (p.overdriveWeapon && p.activeWeaponId !== p.overdriveWeapon) {
          p.activeWeaponId = p.overdriveWeapon;
        }
      }

      if(p._bladeGuard && eng.time>p._bladeGuard.until)p._bladeGuard=null;
      if(p.sawBite>0)p.sawBite=Math.max(0,p.sawBite-dt*7.5);
      if(p._cycleEject && (p._cycleEject.delay-=dt)<=0){
        global.WeaponSystem.eject(eng,p._cycleEject);
        p._cycleEject=null;
      }
      if (p.reloading && !p.inMech) {
        p.reloadTimer -= dt;
        if(p._reloadDrop && p.reloadTimer<=p.reloadTotal*.816) {
          global.WeaponSystem.eject(eng,p._reloadDrop);
          p._reloadDrop=null;
        }
        if (p.reloadTimer <= 0) global.WeaponSystem.finishReload(eng, false);
      }

      // Strictly 1-line horizontal 2D movement (left/right only, just like Zombie Diary 2!)
      const touch = eng.touchState;
      const touchMove = touch.left ? -1 : touch.right ? 1 : touch.moveTap || eng.keys.moveTap || 0;
      eng.keys.moveTap = 0;
      touch.moveTap = 0;
      const leftHeld = !!(eng.keys['KeyA'] || eng.keys['ArrowLeft'] || touchMove === -1);
      const rightHeld = !!(eng.keys['KeyD'] || eng.keys['ArrowRight'] || touchMove === 1);
      let mx = 0;
      if (leftHeld && rightHeld) mx = eng.lastMoveDir || p.facing;
      else if (leftHeld) mx = -1;
      else if (rightHeld) mx = 1;

      const tapped = touch.fireTap || eng.keys.fireTap || eng.keys.pointerTap;
      const touchFire = touch.fire || touch.fireTap;
      const mouseFire = eng.pointerShooting || eng.keys.pointerTap;
      const keyFire = eng.keys['Space'] || eng.keys['KeyJ'] || eng.keys.fireTap;
      touch.fireTap = eng.keys.fireTap = eng.keys.pointerTap = false;
      // Walking between pier encounters locks the gun, not the held trigger.
      const triggerDown = !sonicPulled && !!(mouseFire || keyFire || touchFire);
      const betweenWaves = (eng.survival?.restUntil>eng.time || eng.travelling) && !eng.zombies.length;
      const wantShoot = triggerDown && (!eng.shore || eng.shore.phase === 'fight') &&
        (!betweenWaves || p.reloading || tapped || !p._prevWantShoot);
      const fireJustPressed = wantShoot && (tapped || !p._prevWantShoot);
      p._prevWantShoot = triggerDown;

      // One-tap Active Reload: tapping Fire (or Reload) inside the sweet-spot zone instantly loads Overcharged Rounds!
      if (!sonicPulled && p.reloading && !p.inMech && fireJustPressed && (p.reloadTotal - p.reloadTimer) > 0.16 && global.WeaponSystem.tryActiveReload) {
        global.WeaponSystem.tryActiveReload(eng);
      }

      let travel=null;
      p.dashFrom=null;
      if(hookPulled||sonicPulled)p.runUp=null;
      if (sonicPulled && p.screamerPullSource) {
        const pullDir = p.screamerPullSource.x >= p.x ? 1 : -1;
        p.facing = pullDir;
        p.vx = Math.abs(p.screamerPullSource.x - p.x) > 74 ? (pullDir * 98) : 0;
        p.dashTimer = 0;
      } else if (hookPulled && p.hookPullSource) {
        const hDir = p.hookPullSource.x >= p.x ? 1 : -1;
        p.facing = hDir;
        p.vx = hDir * 290;
      } else {
        if (mouseFire) {
          const worldX = eng.pointerScreenX + eng.cameraX;
          p.facing = worldX >= p.x ? 1 : -1;
        } else if (touchFire && touch.aim) {
          p.facing = touch.aim;
        } else if (mx !== 0) {
          p.facing = eng.journey && triggerDown && !eng.shore ? global.Journey.face(eng,p,mx) : (mx > 0 ? 1 : -1);
        }

        // The pier guides the player toward the next flare. Once both arrows
        // appear, touch aiming should work exactly as in the other fights.
        if (eng.shore && eng.shore.phase !== 'fight') p.facing = 1;
        const backpedaling = mx !== 0 && (mx * p.facing < 0);
        const speedBuff = (global.PropsSystem && global.PropsSystem.speedTimer > 0) ? 1.28 : 1.0;
        const props=global.PropsSystem;
        const boost=props?.carryingBioCase && props.drone && eng.time-props.drone.pulseAt<2.1 &&
          mx*(props.bioDropZoneX-p.x)>0;
        const carryWeight = boost ? 1.38 : props?.carryingBioCase ? .92 : 1;
        const wid = p.activeWeaponId;
        const weightMult = (wid === 'minigun' || wid === 'm249' || wid === 'rpg' || wid === 'railgun') ? 0.84 : ((wid === 'pistol' || wid === 'deagle' || wid === 'uzi' || wid === 'katana' || wid === 'lightsaber') ? 1.04 : 0.96);
        const baseSpd = (p.moveSpeed * weightMult * carryWeight * (eng.furyTimer > 0 ? 1.15 : 1)) * speedBuff;
        const mobileFire = wantShoot && (wid === 'uzi' || wid === 'mp5');
        const pace = backpedaling ? baseSpd * (mobileFire ? .93 : .74) : baseSpd;
        const spd=eng.journey?global.RunUp.speed(eng,p,dt,mx,pace):pace;

        if (p.dashTimer > 0) {
          const sprint=Math.min(dt,p.dashTimer);
          p.dashFrom=p.x;
          p.dashTimer=Math.max(0,p.dashTimer-dt);
          if(p.dashTimer<1e-8)p.dashTimer=0;
          p.vx=p.dashDir*1040;
          // Walk normally for the remainder of the final frame. A slow
          // display must not give the dash a longer reach or a sixth image.
          travel=p.vx*sprint+mx*spd*(dt-sprint);
          p._ghostTick-=sprint;
          while(p._ghostTick<=0){
            const offset=Math.max(0,sprint+p._ghostTick);
            const sx=p.x+p.vx*offset;
            global.VfxSystem.addDashGhost(eng.mode==='campaign'
              ? Math.max((eng.worldLeft||0)+68,Math.min(eng.worldWidth-68,sx)) : sx,p.y);
            p._ghostTick+=.045;
          }
        } else {
          p.vx = mx * spd;
        }
        p.animDir=p.dashFrom!=null ? p.dashDir*p.facing : backpedaling ? -1 : 1;
      }
      p.vy = 0;

      const previousX = p.x;
      const nextX=previousX+(travel??p.vx*dt)+(p.meleeLungeVx||0)*dt;
      p.x = eng.mode === 'campaign' ? Math.min(eng.worldWidth - 68, Math.max((eng.worldLeft||0)+68,nextX)) : nextX;
      p.y = eng.groundY || eng.laneBottom;

      if (eng.onRoad)global.March.move(eng,previousX);
      else if(eng.journey?.push&&!eng.travelling)global.Breakthrough.move(eng,previousX);
      if (!eng.travelling && eng.dayConfig?.missionId === 'd2_m0') {
        const current = global.PropsSystem.bioCases[global.PropsSystem.bioCasesCollected];
        p.x = Math.min((current?.x || 2380)+135, Math.max(205,p.x));
      }

      if(!eng.travelling&&eng.nests?.length)global.Roots.move(eng,previousX);
      if(!eng.travelling&&eng.route?.posts)global.Checkpoint.move(eng);
      const vaulting=eng.journey?.hurdle&&global.Hurdle.move(eng,eng.journey.hurdle,previousX,dt,hookPulled||sonicPulled);
      const riding=vaulting||eng.journey?.raid&&!eng.travelling&&
        global.Intercept.move(eng,eng.journey.raid,dt,previousX,mx,hookPulled||sonicPulled);
      if(!riding&&eng.travelling&&p.runUp&&!hookPulled&&!sonicPulled)global.RunUp.check(eng,previousX);
      if(!riding&&!eng.shore && eng.mode!=='prologue')global.Crowd.move(eng,previousX,dt);
      if (!eng.travelling && eng.route) global.Route.move(eng,previousX,dt);
      if (eng.shore && !eng.atExit) global.Shore.move(eng,dt);
      if (p.shove) global.Duel.slide(eng,dt);
      if(eng.journey?.roof&&!eng.travelling)global.RoofRun.move(eng);
      if(!riding&&eng.journey)global.Crowd.footwork(eng,previousX,mx,hookPulled||sonicPulled);
      if(eng.convoyVan?.job&&!eng.travelling)
        global.Roadside.move(eng,eng.convoyVan,eng.convoyVan.job,previousX,dt,mx,hookPulled||sonicPulled);
      const stepDistance = Math.abs(p.x - previousX);
      if (stepDistance < .01 || (p.x-previousX)*p.vx < 0) p.vx = 0;
      const isRunningNow = Math.abs(p.vx) > 15 && p.jumpZ === 0;
      const wantMove = isRunningNow ? 1 : 0;
      const wantAir = (p.jumpZ || 0) > 6 ? 1 : 0;
      p._moveBlend = (p._moveBlend === undefined ? wantMove : p._moveBlend + (wantMove - p._moveBlend) * Math.min(1, dt * 13.5));
      p._airBlend = (p._airBlend === undefined ? wantAir : p._airBlend + (wantAir - p._airBlend) * Math.min(1, dt * 15.0));
      p._leanBlend = (p._leanBlend === undefined ? p.animDir : p._leanBlend + (p.animDir - p._leanBlend) * Math.min(1, dt * 12.0));

      const alex = !p.inMech && global.ZDPuppet?._resolveHeroKey(global.SaveManager?.state?.selectedSurvivor) === 'ref_alex';
      const contact = alex ? global.AlexMotion.advance(p, stepDistance, dt, eng) : 0;
      if (isRunningNow) {
        const previousFoot = Math.floor(p.animTime * 13 / Math.PI);
        p.animTime += Math.min(70,stepDistance) / 260 * p.animDir;
        // Track actual distance rather than frame count. A held key at a wall is silent.
        if (stepDistance > 0 && stepDistance < 96) {
          if (alex ? contact : Math.floor(p.animTime * 13 / Math.PI) !== previousFoot) {
            const wet = eng.biomeKey === 'suburbs' || global.GameData.BIOMES[eng.biomeKey]?.rain;
            const dir = Math.sign(p.vx);
            p._leftStep = alex ? contact < 0 : !p._leftStep;
            const heel = alex ? p._alexMotion.contactX : p.x+12*dir;
            if (wet) {
              const steps = p._footprints || (p._footprints = []);
              if (steps.length === 5) steps.shift();
              steps.push({x:heel, y:p.y+(p._leftStep?-1:1), dir, t:eng.time});
            } else {
              global.VfxSystem.spawnDust(heel, p.y + 3, p.vx, 5);
            }
            global.AudioEngine.playStep(wet,p._leftStep);
          }
        }
      }


      global.WeaponSystem.updateSight(eng);
      // A quick tap just before the bolt closes should count. Remember
      // only that tap, never a released automatic burst. A turn, a weapon
      // switch, a reload or a pause discards it together with input state.
      const q=eng.keys.nextShot;
      if(q && (tapped || q.wid!==p.activeWeaponId || q.dir!==p.facing ||
          eng.time>q.until || sonicPulled || wasReloading || p.reloading))
        eng.keys.nextShot=null;
      if(tapped && wantShoot && !eng.shore && !p.inMech && !wasReloading &&
          p.fireCooldown>0 && p.fireCooldown<=.085)
        eng.keys.nextShot={wid:p.activeWeaponId,dir:p.facing,until:eng.time+.14};
      if ((wantShoot || eng.keys.nextShot) && !p.reloading && p.fireCooldown <= 0) {
        eng.keys.nextShot=null;
        // Only assist a held trigger on the pier. A new press can always fire early.
        const pier = eng.shore;
        const assist = pier && !fireJustPressed;
        const waitForPack = assist && pier.beat === 'drum' && !pier.drum.exploded &&
          !pier.ready && eng.zombies.length && eng.zombies[0].x >= pier.drum.x;
        // Save the two trial shells for the same close-range cue shown in the HUD.
        const waitForAim = assist && p.activeWeaponId === 'doublebarrel' &&
          (!pier.focus || pier.focus._dead || (pier.focus.x - p.x) * p.facing < 0);
        if (!waitForPack && !waitForAim)
          global.WeaponSystem.fireActive(eng,fireJustPressed||!wantShoot||pier?0:shotDebt);
      }

      // Physical hot-barrel cooldown + thin rising gunsmoke wisps right after sustained bursts!
      if (p.barrelHeat > 0) {
        p.barrelHeat = Math.max(0, p.barrelHeat - dt * (wantShoot ? 0.16 : 0.42));
        const activeW = global.GameData.WEAPON_MAP[p.activeWeaponId];
        if (!p.inMech && (!wantShoot || p.reloading) && p.barrelHeat > 0.34 && activeW && !activeW.isMelee && !activeW.isCryo) {
          p._smokeTick = (p._smokeTick || 0) - dt;
          if (p._smokeTick <= 0) {
            p._smokeTick = 0.13 + Math.random() * 0.06;
            const sock = global.WeaponsArt ? global.WeaponsArt.getSocket(p.activeWeaponId) : { muzzleX: 82, muzzleY: -98 };
            const m3d = (global.SpineWebGL && global.SpineWebGL.ready && global.SpineWebGL.lastHeroMuzzle)
              ? global.SpineWebGL.lastHeroMuzzle
              : null;
            const sx = m3d ? m3d.worldX : (p.x + p.facing * sock.muzzleX);
            const sy = m3d ? m3d.worldY : (p.y + sock.muzzleY);
            global.VfxSystem.particles.push({
              x: sx + (Math.random() - 0.5) * 3,
              y: sy - 2,
              vx: p.facing * (4 + Math.random() * 8) + (Math.random() - 0.5) * 10,
              vy: -28 - Math.random() * 18,
              gravity: -18,
              size: 3.4 + p.barrelHeat * 3.2,
              color: 'rgba(203, 213, 225, 0.32)',
              muzzleSmoke: true,
              grow: true,
              life: 0.34 + Math.random() * 0.12,
              maxLife: 0.46
            });
          }
        }
      }
    },

    crossedOnDash(p,left,right) {
      if(p.dashFrom==null && !(p.dashTimer>0))return false;
      const from=p.dashFrom??p.x;
      return Math.max(p.x,from)>=left && Math.min(p.x,from)<=right;
    },

    triggerJump() {},

    triggerDash(eng) {
      const p = eng && eng.player;
      if (!p || eng.paused || eng.ended || eng._finish || p.hp<=0) return false;
      if (p.dashCdTimer > 0 || p.dashTimer > 0) return false;

      const leftHeld = !!(eng.keys['KeyA'] || eng.keys['ArrowLeft'] || eng.touchState.left);
      const rightHeld = !!(eng.keys['KeyD'] || eng.keys['ArrowRight'] || eng.touchState.right);
      let dir = 0;
      if (leftHeld && !rightHeld) dir = -1;
      else if (rightHeld && !leftHeld) dir = 1;
      else if (p.screamerPullTimer>0 && p.screamerPullSource) dir=p.x<p.screamerPullSource.x?-1:1;
      else dir = eng.lastMoveDir || p.facing || 1;

      eng.keys.nextShot=null;
      p.dashDir = dir;
      // Movement owns the dash, but a committed aim still owns the gun.
      const manual=eng.pointerShooting ? (eng.pointerScreenX+eng.cameraX>=p.x?1:-1)
        : eng.touchState.fire && eng.touchState.aim;
      p.facing=manual||dir;
      // A forward dash during the flying kick commits to the blow. The
      // reverse dash is always an escape, including on the last frame.
      const drive=p.hitch?.leap!=null&&!p.hitch.struck&&dir===p.hitch.dir;
      if(drive)p.hitch.burst=eng.time;
      p.dashTimer=drive?0:.21;
      p.evadeUntil=eng.time+.31;
      if (eng.dayConfig?.type==='subway_train') {
        // A dash during the last chevron of the warning can clear the first
        // incoming body, even if its centre crosses after the dash itself.
        p.railEvadeUntil=eng.time+(eng.trainBrakeState==='warn' && eng.trainBrakeTimer<=.30 ?
          eng.trainBrakeTimer+.36 : .36);
      }
      p.dashCdTimer = p.dashCooldown || 2.4;
      p._ghostTick = .052;
      p.invuln = Math.max(p.invuln || 0, 0.36);

      const vfx = global.VfxSystem;
      const langD = global.I18n ? global.I18n.getLang() : 'ru';
      const hOffDash = (global.ArtRemaster && global.ArtRemaster.isActive(eng)) ? 156 : 228;
      // A prepared dash can break the scream as well as a butcher hook.
      // No new input is needed. The screamer loses its attack for a beat.
      if (p.screamerPullTimer>0) {
        const src=p.screamerPullSource;
        p.screamerPullTimer=0;
        p.screamerPullSource=null;
        p.sonicGraceUntil=eng.time+.68;
        if (src && !src._dead) {
          src._pullCd=Math.max(src._pullCd || 0,3.8);
          src.stagger=Math.max(src.stagger || 0,.46);
          src.exposedTimer=.88;
          vfx.spawnRing(src.x,src.y-109,97,'#79efff');
        }
        vfx.spawnRing(p.x,p.y-86,102,'#79efff');
      }
      // Dash still breaks the Butcher hook.
      if (p.hookPullTimer > 0) {
        const bSrc = p.hookPullSource;
        p.hookPullTimer = 0;
        p.hookPullSource = null;
        if (bSrc?.duel) global.Duel.vulnerable(eng,bSrc,'hook');
        else if (bSrc && !bSrc._dead && bSrc.hp > 0) {
          bSrc.exposedTimer = Math.max(bSrc.exposedTimer || 0, 1.85);
          bSrc.stagger = Math.max(bSrc.stagger || 0, 0.85);
          bSrc.exhaustedTimer = Math.max(bSrc.exhaustedTimer || 0, 1.25);
          vfx.spawnBurst(bSrc.x, bSrc.y - bSrc.height * 0.55, '#facc15', 14, true);
        }
        vfx.spawnRing(p.x, p.y - 95, 115, '#38bdf8');
        if(!bSrc?.duel) vfx.addText(p.x, p.y - hOffDash - 6, langD === 'ru' ? '💥 ЦЕПЬ ПОРВАНА!' : '💥 CHAIN SNAPPED!', '#38bdf8', true);
      }
      vfx.spawnDust(p.x,p.y+4-(p.jumpZ||0),-dir*260,8);
      vfx.addDashGhost(p.x,p.y-(p.jumpZ||0));
      global.EventBus.emit('player:dash', { dir: dir });

      // Mark interactive Dash tutorial complete on first ever Dash + reward $100!
      if (global.SaveManager && global.SaveManager.state) {
        const tut = global.SaveManager.state.tutorialsDone || (global.SaveManager.state.tutorialsDone = {});
        if (!tut.dashDone) {
          tut.dashDone = true;
          global.SaveManager.addCoins(100);
          const lang = global.I18n ? global.I18n.getLang() : 'en';
          vfx.addText(p.x, p.y - hOffDash - 6, lang === 'ru' ? 'Рывок +$100' : 'Dash +$100', '#38bdf8', true);
        }
      }

      p.shove=null;
      if(p.struck)p.struck.slide=0;
      p._dashNo=(p._dashNo||0)+1;
      p._countered=false;
      global.Crowd.cross(eng,p.x);
      if (eng.onHudUpdate) eng.onHudUpdate(true);
      return true;
    },

    activateOverdriveWeapon(eng, weaponId, durSec) {
      const p = eng && eng.player;
      if (!p || eng.ended) return;
      const wid = (weaponId && global.GameData.WEAPON_MAP[weaponId]) ? weaponId : 'minigun';
      if (global.AudioEngine && global.AudioEngine.stopAllStreams) global.AudioEngine.stopAllStreams();
      p.reloading = false;
      p.overdriveWeapon = wid;
      p.overdriveMaxTime = durSec || 12.0;
      p.overdriveTimer = p.overdriveMaxTime;
      p.activeWeaponId = wid;
      p.fireCooldown = 0;
      const lang = global.I18n.getLang();
      const wName = global.GameData.WEAPON_MAP[wid].name[lang] || global.GameData.WEAPON_MAP[wid].name.ru;
      const hOffOv = (global.ArtRemaster && global.ArtRemaster.isActive(eng)) ? 162 : 235;
      global.VfxSystem.spawnRing(p.x, p.y - 95, 165, '#e879f9');
      global.VfxSystem.addText(p.x, p.y - hOffOv, (lang === 'ru' ? 'ПЕРЕГРУЗКА: ' : 'OVERDRIVE: ') + wName + '!', '#fde047', true);
      if (eng.onHudUpdate) eng.onHudUpdate(true);
    },

    damagePlayer(amount, eng,fromX) {
      const p = eng.player;
      if (p.invuln > 0 || eng.ended || eng._finish || p.hp <= 0 || amount <= 0) return;
      // Overlapping zombie swings and shots from the same volley count
      // as one impact. Hazard ticks never mask a heavy blow.
      if (eng.mode==='campaign' && eng.dayConfig?.day>=2) {
        const channel=amount>=13 ? 'hurtUntil':'hazardUntil';
        if (p[channel]>eng.time) return;
        p[channel]=eng.time+(amount>=13 ? .275 : .16);
      }
      const props=global.PropsSystem;
      // The golden shield spends time per impact. Hazard ticks and a bite
      // in the same frame are one impact, and a dash never spends a charge.
      const side=Math.sign(fromX-p.x)||p.facing;
      if (props?.shieldTimer > 0) {
        props.shieldTimer=Math.max(0,props.shieldTimer-2.25);
        p.shieldHitAt=eng.time;
        p.shieldHitDir=side;
        p.invuln=.22;
        global.VfxSystem.spawnBurst(p.x+side*47,p.y-78,'#ffc251',7,true);
        global.EventBus.emit('shield:absorb',p);
        return;
      }
      if (eng.fieldKit?.plate && global.Trophies.guard(eng,amount,side)) return;
      // One grace window per hit on the training route, including overlapping attackers.
      if (eng.dayConfig?.missionId === 'd2_m0') p.invuln = .78;
      if (eng.dayConfig?.day === 1) {
        p.invuln = .92;
        amount = Math.max(1, Math.round(amount * .65));
      }
      p.hp = Math.max(0, p.hp - amount);
      if(amount>=10 || !(p.struck?.t>eng.time-.22)) {
        const strength=Math.min(1,.17+amount/34);
        p.struck={t:eng.time,side,strength:strength*(global.VfxSystem.reduced?.68:1)};
      }
      eng.hurtFlash = 1.0;
      // A real hit always counts for a clean delivery. Sound and haptic
      // feedback throttle themselves; the wall clock never filters a hit.
      if (!(p.shakeUntil>eng.time)) {
        p.shakeUntil=eng.time+.13;
        eng.addShake(6,.14);
      }
      global.EventBus.emit('player:hurt', { amount, hp: p.hp, maxHp: p.maxHp });
      const hOff = (global.ArtRemaster && global.ArtRemaster.isActive(eng)) ? 148 : 210;
      global.VfxSystem.addText(
        p.x - p.facing*67, p.y - hOff + 23,
        '−' + amount,
        '#ff4d5a',
        true,
        { kind: 'hurt', amount: amount, format: (v) => '−' + v }
      );
      if (p.hp <= 0) {
        if (global.SaveManager.state.selectedSurvivor === 'alex' && !p.inMech) eng._finishOnContact(false);
        else eng.endMission(false);
      }
    }
  };

  global.PlayerSystem = PlayerSystem;
})(window);
