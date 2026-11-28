(function (global) {
  'use strict';

  const PlayerSystem = {
    createPlayer(eng) {
      const save = global.SaveManager;
      const heroStats = save.getHeroStats();
      const surv = save.getSelectedSurvivor();
      let equipped = save.state.equipped.slice(0, 4);

      // EPIC ZERO-HOUR PROLOGUE ("ПАДЕНИЕ БЛОКПОСТА"): massive bridge siege + Heavy Exo-Mech + inevitable Behemoth Z-0 showdown!
      if (eng.mode === 'prologue') {
        equipped = ['minigun', 'spas12', 'flamer', 'katana'];
        const pAmmo = { minigun: 9999, spas12: 9999, flamer: 9999, katana: 9999 };
        const pMags = global.WeaponSystem.initMagazines(equipped, null, pAmmo);
        const gy = eng.groundY || eng.laneBottom;
        eng.prologueAirstrikes = 2;
        eng.prologueMechCores = 1;
        return {
          x: 1350, y: gy, vx: 0, vy: 0, facing: 1, animDir: 1,
          jumpZ: 0, jumpVz: 0, jumpCdTimer: 0, landSquash: 0,
          spriteKey: surv.sprite || 'hero_alex_body',
          hp: 420, maxHp: 420,
          moveSpeed: heroStats.moveSpeed * 1.08,
          dashCooldown: heroStats.dashCooldown,
          dashCdTimer: 0, dashTimer: 0, dashDir: 1,
          invuln: 1.5, animTime: 0,
          equipped: equipped, slotIndex: 0, activeWeaponId: 'minigun',
          trialWeapon: null, trialAmmo: pAmmo,
          mags: pMags, fireCooldown: 0,
          reloading: false, reloadTimer: 0, reloadTotal: 1,
          muzzleFlash: 0, recoilOffset: 0, meleeSwing: 0, barrelHeat: 0, _smokeTick: 0,
          inMech: true, mechTimer: 14.5, mechMaxTime: 14.5,
          mechDropOffset: 420, mechRocketCd: 0.55,
          stats: Object.assign({}, heroStats, { damageMult: 1.55 })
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
        if (equipped.length > 4) equipped.length = 4;
      }

      const mags = global.WeaponSystem.initMagazines(equipped, trialW, trialAmmo);
      let startX = eng.worldWidth * 0.5;
      if (eng.dayConfig && (eng.dayConfig.type === 'rescue' || eng.dayConfig.type === 'reach' || eng.dayConfig.type === 'purge_nests' || eng.dayConfig.type === 'convoy')) {
        startX = 280;
      } else if (eng.dayConfig && eng.dayConfig.type === 'defend') {
        startX = eng.worldWidth * 0.5 - 125;
      }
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
        dashCdTimer: 0, dashTimer: 0, dashDir: 1,
        invuln: 0.7, animTime: 0,
        equipped: equipped, slotIndex: initSlot, activeWeaponId: equipped[initSlot],
        trialWeapon: trialW, trialAmmo: trialAmmo,
        mags: mags, fireCooldown: 0,
        reloading: false, reloadTimer: 0, reloadTotal: 1, _activeReloadTried: false,
        overchargeRounds: 0, overdriveWeapon: null, overdriveTimer: 0, overdriveMaxTime: 12,
        muzzleFlash: 0, recoilOffset: 0, meleeSwing: 0, barrelHeat: 0, _smokeTick: 0,
        inMech: false, mechTimer: 0, mechMaxTime: heroStats.mechDuration,
        mechDropOffset: 0, mechRocketCd: 1.6,
        stats: heroStats
      };
    },

    update(dt, eng) {
      const p = eng.player;
      if (p.invuln > 0) p.invuln -= dt;
      if (p.fireCooldown > 0) p.fireCooldown -= dt;
      if (p.muzzleFlash > 0) p.muzzleFlash -= dt;
      if (p.meleeSwing > 0) {
        p.meleeSwing = Math.max(0, p.meleeSwing - dt * 3.5);
        // Trigger sword cleave ONLY at the exact forward-downswing impact moment (tn = 0.34, blade crossing horizontal)!
        if (p.meleeStrikePending && p.meleeSwing <= 0.66) {
          p.meleeStrikePending = false;
          if (!p.inMech && global.WeaponSystem && global.WeaponSystem.deliverMeleeStrike) {
            global.WeaponSystem.deliverMeleeStrike(eng, p.meleeStrikeWeaponId || p.activeWeaponId);
          }
        }
      }
      if (p.recoilOffset > 0) p.recoilOffset = Math.max(0, p.recoilOffset - dt * 32);
      if (p.dashCdTimer > 0) p.dashCdTimer = Math.max(0, p.dashCdTimer - dt);
      p.jumpZ = 0;
      p.jumpVz = 0;
      p.jumpCdTimer = 0;
      p.landSquash = 0;

      if (p.inMech) {
        if (p.mechDropOffset > 0) p.mechDropOffset = Math.max(0, p.mechDropOffset - dt * 2100);
        p.mechTimer -= dt;
        p.mechRocketCd -= dt;
        if (p.mechTimer <= 0) {
          p.inMech = false;
          p.invuln = 1.4;
          global.VfxSystem.spawnRing(p.x, p.y - 40, 175, '#38bdf8');
          if (eng.onHudUpdate) eng.onHudUpdate(true);
        }
      }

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

      if (p.reloading && !p.inMech) {
        p.reloadTimer -= dt;
        if (p.reloadTimer <= 0) global.WeaponSystem.finishReload(eng, false);
      }

      // Strictly 1-line horizontal 2D movement (left/right only, just like Zombie Diary 2!)
      const leftHeld = !!(eng.keys['KeyA'] || eng.keys['ArrowLeft'] || eng.touchState.left);
      const rightHeld = !!(eng.keys['KeyD'] || eng.keys['ArrowRight'] || eng.touchState.right);
      let mx = 0;
      if (leftHeld && rightHeld) mx = eng.lastMoveDir || p.facing;
      else if (leftHeld) mx = -1;
      else if (rightHeld) mx = 1;

      const wantShoot = eng.pointerShooting || eng.keys['Space'] || eng.keys['KeyJ'] || eng.touchState.fire;
      const fireJustPressed = !!(wantShoot && !p._prevWantShoot);
      p._prevWantShoot = !!wantShoot;

      // One-tap Active Reload: tapping Fire (or Reload) inside the sweet-spot zone instantly loads Overcharged Rounds!
      if (p.reloading && !p.inMech && fireJustPressed && (p.reloadTotal - p.reloadTimer) > 0.16 && global.WeaponSystem.tryActiveReload) {
        global.WeaponSystem.tryActiveReload(eng);
      }

      // Instant responsive turning while attacking:
      // - Holding Space / J / Touch Fire + pressing A/D or Left/Right IMMEDIATELY turns & fires in that direction!
      // - Holding Left Mouse Button aims strictly toward the cursor so you can also backpedal while aiming manually!
      if (eng.pointerShooting) {
        const worldX = eng.pointerScreenX + eng.cameraX;
        p.facing = worldX >= p.x ? 1 : -1;
      } else if (mx !== 0) {
        p.facing = mx > 0 ? 1 : -1;
      }

      const backpedaling = mx !== 0 && (mx * p.facing < 0);
      const speedBuff = (global.PropsSystem && global.PropsSystem.speedTimer > 0) ? 1.28 : 1.0;
      const carryWeight = (global.PropsSystem && global.PropsSystem.carryingBioCase) ? 0.92 : 1.0;
      // Authentic Zombie Diary 2 weapon weight feel: pistol/SMG nimble, Minigun/RPG heavier!
      const wid = p.activeWeaponId;
      const weightMult = (wid === 'minigun' || wid === 'm249' || wid === 'rpg' || wid === 'railgun') ? 0.84 : ((wid === 'pistol' || wid === 'deagle' || wid === 'uzi' || wid === 'katana' || wid === 'lightsaber') ? 1.04 : 0.96);
      const baseSpd = (p.inMech ? p.moveSpeed * 0.86 : p.moveSpeed * weightMult * carryWeight * (eng.furyTimer > 0 ? 1.15 : 1)) * speedBuff;
      // Snappy arcade movement: forward ~288, backpedal ~214 (Walkers 122 kiteable; Runners 238 catch you!)
      const spd = backpedaling ? baseSpd * 0.74 : baseSpd;

      if (p.dashTimer > 0) {
        p.dashTimer -= dt;
        p.vx = p.dashDir * (baseSpd * 2.15);
        global.VfxSystem.addDashGhost(p.x, p.y - p.jumpZ);
      } else {
        p.vx = mx * spd;
      }
      p.vy = 0;
      p.animDir = backpedaling ? -1 : 1;

      const isSubwayTrain = !!(eng.dayConfig && eng.dayConfig.type === 'subway_train');
      const minX = isSubwayTrain ? 430 : 70;
      const maxX = isSubwayTrain ? 4798 : (eng.worldWidth - 70);
      p.x = Math.max(minX, Math.min(maxX, p.x + p.vx * dt));
      p.y = eng.groundY || eng.laneBottom;

      const isRunningNow = Math.abs(p.vx) > 15 && p.jumpZ === 0;
      const wantMove = isRunningNow ? 1 : 0;
      const wantAir = (p.jumpZ || 0) > 6 ? 1 : 0;
      p._moveBlend = (p._moveBlend === undefined ? wantMove : p._moveBlend + (wantMove - p._moveBlend) * Math.min(1, dt * 13.5));
      p._airBlend = (p._airBlend === undefined ? wantAir : p._airBlend + (wantAir - p._airBlend) * Math.min(1, dt * 15.0));
      p._leanBlend = (p._leanBlend === undefined ? p.animDir : p._leanBlend + (p.animDir - p._leanBlend) * Math.min(1, dt * 12.0));

      if (isRunningNow) {
        // Lock boot stride cadence to real ground velocity so ZERO moonwalk sliding occurs!
        p.animTime += dt * (Math.abs(p.vx) / 260) * p.animDir;
        if (Math.random() < 0.25) {
          global.VfxSystem.spawnDust(p.x - Math.sign(p.vx) * 16, p.y + 3, p.vx, p.inMech ? 8 : 5);
        }
      }

      if (wantShoot && !p.reloading && p.fireCooldown <= 0) {
        if (p.inMech) global.WeaponSystem.fireExoMech(eng);
        else global.WeaponSystem.fireActive(eng);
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

    // Authentic Zombie Diary 2 has NO jump mechanic (strictly horizontal side-scrolling combat)
    triggerJump() {},
    triggerDash() {},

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
      global.VfxSystem.spawnRing(p.x, p.y - 95, 165, '#e879f9');
      global.VfxSystem.addText(p.x, p.y - 235, (lang === 'ru' ? 'ПЕРЕГРУЗКА: ' : 'OVERDRIVE: ') + wName + '!', '#fde047', true);
      if (eng.onHudUpdate) eng.onHudUpdate(true);
    },

    useMedkit(eng) {
      const p = eng.player;
      if (!p || eng.paused || eng.ended) return;
      const save = global.SaveManager;
      const vfx = global.VfxSystem;
      if (save.state.medkits <= 0) {
        vfx.addText(p.x, p.y - 235, global.I18n.t('needMedkit'), '#ff8089', false);
        return;
      }
      if (p.hp >= p.maxHp) {
        vfx.addText(p.x, p.y - 235, global.I18n.t('fullHp'), '#9aa5b6', false);
        return;
      }
      save.state.medkits -= 1;
      save.save();
      const heal = Math.round(p.maxHp * p.stats.healMult);
      p.hp = Math.min(p.maxHp, p.hp + heal);
      global.EventBus.emit('player:healed', { amount: heal });
      vfx.addText(p.x, p.y - 238, global.I18n.t('hpGain', { n: heal }), '#4ade80', true, {
        kind: 'hp', amount: heal, format: (v) => global.I18n.t('hpGain', { n: v })
      });
      vfx.spawnBurst(p.x, p.y - 95, '#4ade80', 12, true);
      if (eng.onHudUpdate) eng.onHudUpdate(true);
    },

    throwGrenade(eng) {
      const p = eng.player;
      if (!p || eng.paused || eng.ended) return;
      const save = global.SaveManager;
      if (save.state.grenades <= 0) {
        global.VfxSystem.addText(p.x, p.y - 235, global.I18n.t('needGrenade'), '#ff8089', false);
        return;
      }
      save.state.grenades -= 1;
      save.save();
      global.CombatSystem.grenades.push({
        x: p.x + p.facing * 24, y: p.y - 54, groundY: p.y,
        vx: p.facing * 450, vy: -340, rot: 0, fuse: 1.15,
        damage: Math.round(280 * p.stats.damageMult * (1 + (eng.dayConfig ? eng.dayConfig.day * 0.07 : eng.endlessWave * 0.09))),
        radius: 195
      });
      global.EventBus.emit('player:dash', { dir: p.facing });
      if (eng.onHudUpdate) eng.onHudUpdate(true);
    },

    deployTurret(eng) {
      const p = eng.player;
      if (!p || eng.paused || eng.ended) return;
      const save = global.SaveManager;
      if (save.state.turrets <= 0) {
        global.VfxSystem.addText(p.x, p.y - 235, global.I18n.t('needTurret'), '#ff8089', false);
        return;
      }
      save.state.turrets -= 1;
      save.save();
      global.WeaponSystem.turrets.push({
        x: p.x + p.facing * 45, y: p.y, facing: p.facing,
        life: 18, maxLife: 18, fireCd: 0.1, muzzleFlash: 0, recoil: 0,
        damage: Math.round(32 * p.stats.damageMult * (1 + (eng.dayConfig ? eng.dayConfig.day * 0.08 : eng.endlessWave * 0.1)))
      });
      global.EventBus.emit('weapon:reloaded', { weaponId: 'turret' });
      global.VfxSystem.spawnBurst(p.x + p.facing * 45, p.y - 24, '#38bdf8', 12, true);
      global.EventBus.emit('mission:banner', { text: global.I18n.t('turretDeployed') });
      if (eng.onHudUpdate) eng.onHudUpdate(true);
    },

    deployExoMech(eng) {
      const p = eng.player;
      if (!p || eng.paused || eng.ended || p.inMech) return;
      if (eng.mode === 'prologue' && eng.prologueMechCores > 0) {
        eng.prologueMechCores -= 1;
        this.activateMech(eng, false);
        return;
      }
      const save = global.SaveManager;
      // Authentic Zombie Diary 2 balance: Exo-Mech is NEVER free — requires a rare purchased Mech Core ($4500)!
      if (save.state.mechCores > 0) {
        save.state.mechCores -= 1;
        save.save();
        this.activateMech(eng, false);
      } else {
        const mcPrice = (global.GameData.SUPPLY_PRICES && global.GameData.SUPPLY_PRICES.mechCore) || 3500;
        const msg = global.I18n.getLang() === 'ru'
          ? ('Нет ядра Экзо-Меха ($' + mcPrice + ' в Снаряжении)')
          : ('No Exo-Mech Core ($' + mcPrice + ' in Supplies)');
        global.VfxSystem.addText(p.x, p.y - 235, msg, '#fbbf24', false);
      }
    },

    activateMech(eng, fromRevive) {
      const p = eng.player;
      const save = global.SaveManager;
      const vfx = global.VfxSystem;
      const zombies = global.EnemySystem.zombies;
      save.state.mechDrops = (save.state.mechDrops || 0) + 1;
      save.save();

      p.inMech = true;
      p.mechMaxTime = p.stats.mechDuration;
      p.mechTimer = p.mechMaxTime;
      p.mechDropOffset = 460;
      p.mechRocketCd = 1.4;
      p.invuln = 2.0;
      p.reloading = false;

      global.EventBus.emit('player:mech_drop', { fromRevive: !!fromRevive });
      eng.addShake(15, 0.34);
      vfx.spawnRing(p.x, p.y - 20, 260, '#fbbf24');
      vfx.spawnBurst(p.x, p.y - 20, '#fb923c', 26, true);
      vfx.addDecal(p.x, p.y + 4, 85, 'scorch');

      const shockTargets = zombies.slice();
      for (let i = 0; i < shockTargets.length; i++) {
        const z = shockTargets[i];
        if (!z || z._dead || z.hp <= 0) continue;
        if (Math.abs(z.x - p.x) < 280) {
          global.CombatSystem.damageZombie(z, 190, 480, z.x >= p.x ? 1 : -1, true, { isExplosive: true }, eng);
        }
      }
      if (!fromRevive) global.EventBus.emit('mission:banner', { text: global.I18n.t('mechDeployed') });
      if (eng.onHudUpdate) eng.onHudUpdate(true);
    },

    damagePlayer(amount, eng) {
      const p = eng.player;
      if (p.invuln > 0 || eng.ended) return;
      // Mech absorbs 100% HP damage into Mech armor/time pool
      if (p.inMech) {
        p.mechTimer = Math.max(0.2, p.mechTimer - amount * 0.035);
        p.invuln = 0.35;
        eng.addShake(4, 0.14);
        global.VfxSystem.spawnBurst(p.x, p.y - 140, '#38bdf8', 6, true);
        global.VfxSystem.addText(p.x, p.y - 290, global.I18n.t('armorBlock'), '#38bdf8', false);
        return;
      }
      const shielded = global.PropsSystem && global.PropsSystem.shieldTimer > 0;
      const finalAmt = shielded ? Math.max(1, Math.round(amount * 0.25)) : amount;
      p.hp = Math.max(0, p.hp - finalAmt);
      p.invuln = 0.55;
      eng.hurtFlash = shielded ? 0.25 : 1.0;
      eng.addShake(shielded ? 3 : 7, 0.16);
      global.EventBus.emit('player:hurt', { amount: finalAmt, hp: p.hp, maxHp: p.maxHp });
      global.VfxSystem.addText(
        p.x, p.y - 210,
        shielded ? global.I18n.t('shieldAbsorb', { n: finalAmt }) : ('-' + finalAmt),
        shielded ? '#facc15' : '#ff4d5a',
        true,
        { kind: 'hurt', amount: finalAmt, format: (v) => shielded ? global.I18n.t('shieldAbsorb', { n: v }) : ('-' + v) }
      );
      if (p.hp <= 0) eng.endMission(false);
    }
  };

  global.PlayerSystem = PlayerSystem;
})(window);
