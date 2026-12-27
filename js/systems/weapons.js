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
      if (p.slotIndex === index && p.activeWeaponId === p.equipped[index]) return;
      const wid = p.equipped[index];
      if (wid !== p.trialWeapon && global.SaveManager?.state.ownedWeapons[wid]) {
        global.SaveManager.state.lastWeaponId = wid;
        global.SaveManager.save();
      }
      this._switchWeapon(eng, index, wid);
    },

    _switchWeapon(eng, index, wid) {
      const p = eng.player;
      if (global.AudioEngine && global.AudioEngine.stopAllStreams) global.AudioEngine.stopAllStreams();
      p.slotIndex = index;
      p.activeWeaponId = wid;
      p.overchargeRounds = 0;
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
      p._lowAim = null;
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

    _dryFire(eng, wid) {
      const p = eng.player;
      if (p._dryWeapon !== wid || eng.time >= p._dryTextUntil) {
        p._dryWeapon = wid;
        p._dryTextUntil = eng.time + 1.4;
        global.VfxSystem.addText(p.x, p.y - 235, global.I18n.t('noAmmo'), '#ff6b77', false);
      }
      global.EventBus.emit('weapon:dry', { weaponId: wid });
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
      if (!ws.isMelee && wid !== 'rpg' && wid !== 'crossbow') {
        if (wid === 'shotgun' || wid === 'doublebarrel' || wid === 'spas12') {
          for (let sc = 0; sc < 2; sc++) {
            global.VfxSystem.pushShell({
              x: p.x + p.facing * (22 + sc * 6), y: p.y - 88 - sc * 4, groundY: p.y + 6,
              vx: -p.facing * (55 + Math.random() * 55), vy: -125 - Math.random() * 55,
              rot: Math.random() * 5, vrot: -p.facing * (14 + Math.random() * 8),
              color: '#dc2626', isMag: false, life: 4.2
            });
          }
        } else {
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
            x: p.x + p.facing * 26, y: p.y - 86, groundY: p.y + 6,
            vx: -p.facing * (45 + Math.random() * 45), vy: -110 - Math.random() * 50,
            rot: Math.random() * 3.2, vrot: -p.facing * (9 + Math.random() * 6),
            color: magColor, magType: magType, isMag: true, life: 4.5
          });
        }
      }
      global.EventBus.emit('weapon:reloaded', { weaponId: wid, duration: p.reloadTotal });

      // Contextual One-Time Active Reload Sweet-Spot Tutorial on player's very first reload!
      if (global.SaveManager && global.SaveManager.state) {
        const tut = global.SaveManager.state.tutorialsDone || (global.SaveManager.state.tutorialsDone = {});
        if (!tut.activeReload && eng.mode !== 'prologue') {
          tut.activeReload = true;
          global.SaveManager.save();
          const lang = global.I18n.getLang();
          global.EventBus.emit('mission:radio', {
            sender: global.GameUI.touchVisible ? global.I18n.t('phoneReloadTitle') : lang === 'ru' ? 'ОБУЧЕНИЕ • АКТИВНЫЙ ЗАТВОР [R]' : 'TUTORIAL • ACTIVE RELOAD [R]',
            text: global.GameUI.touchVisible ? global.I18n.t('phoneReloadTip') : lang === 'ru'
              ? 'Нажми [R] или Огонь повторно, когда бегунок над головой в ЖЁЛТОЙ ЗОНЕ — перезарядка станет мгновенной и сохранит патроны!'
              : 'Tap [R] or Fire again while the bar needle is in the YELLOW ZONE overhead for an instant free-ammo reload!',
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
        if (eng.touchLayout) {
          p.reloadReward = { wid, until: eng.time + .95, rounds: ws.infiniteAmmo ? 0 : addedRounds };
        } else {
          global.VfxSystem.addText(
            p.x,
            p.y - 235,
            global.I18n.getLang() === 'ru' ? 'БЫСТРО • ПАТРОНЫ СОХРАНЕНЫ!' : 'INSTANT • FREE MAG!',
            '#38bdf8',
            true
          );
        }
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

    fireActive(eng) {
      const p = eng.player;
      const wid = p.activeWeaponId;
      const vfx = global.VfxSystem;
      const combat = global.CombatSystem;
      const zombies = global.EnemySystem.zombies;
      const ws = global.GameData.getWeaponStats(wid);

      const isOverdrive = !!(p.overdriveTimer > 0 && p.overdriveWeapon === wid);
      if (p.slotIndex === -1 && wid === 'pistol' && !isOverdrive) {
        const previous = p.equipped[p._backupSlot];
        if (previous && this._getReserve(p, previous, global.GameData.WEAPON_MAP[previous]) > 0) {
          this._switchWeapon(eng, p._backupSlot, previous);
          return;
        }
      }
      if (!isOverdrive && !ws.noReload && (!ws.isMelee || !ws.infiniteAmmo)) {
        if ((p.mags[wid] || 0) <= 0) {
          if (ws.infiniteAmmo || this._getReserve(p, wid, ws) > 0) {
            this.triggerReload(eng);
          } else {
            p.fireCooldown = 0.35;
            this._dryFire(eng, wid);
            const fallbackIdx = p.equipped.findIndex((id) => global.GameData.WEAPON_MAP[id].infiniteAmmo);
            if (fallbackIdx !== -1) {
              this.selectSlot(eng, fallbackIdx);
            } else if (!eng.shore && p.equipped.every(id => !this._getReserve(p, id, global.GameData.WEAPON_MAP[id]))) {
              // Keep all slots intact for purchases and resupply, even with four empty guns.
              p._backupSlot = p.slotIndex;
              this._switchWeapon(eng, -1, 'pistol');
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
      const shotSource = eng.shore ? global.Shore.prepareShot(eng,ws) : ws;
      const shotDmg = shotSource.damage;
      const shotKb = shotSource.knockback;
      const shotPierce = shotSource.pierce || 1;

      p.fireCooldown = 1 / ws.fireRate;
      p.muzzleFlash = (ws.isFlame || ws.isCryo) ? 0.04 : 0.075;
      const baseKick = wid === 'deagle' ? 11.5 : (wid === 'pistol' ? 6.8 : (ws.isFlame || ws.isCryo ? 2.4 : (wid === 'uzi' || wid === 'mp5' ? 6.0 : Math.max(5.8, Math.min(12, ws.knockback * 0.04)))));
      p.recoilOffset = baseKick;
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
      global.EventBus.emit('weapon:fired', { weaponId: wid, isMech: false, pitch: firePitch });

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
            p.fireCooldown = Math.max(p.fireCooldown, 0.36);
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
          vfx.spawnBurst(muzzleX + p.facing * 14, muzzleY, '#fbbf24', 6, true);
          this._applyMeleeContact(eng, wid, ws, muzzleY, false);
        }
      } else if (ws.isGrenadeLauncher) {
        vfx.addMuzzleDecal(muzzleX, muzzleY, p.facing, 'shotgun', '#fbbf24', true);
        vfx.spawnSmoke(muzzleX + p.facing * 14, muzzleY, 11);
        combat.grenades.push({
          x: p.x + p.facing * 32, y: muzzleY,
          vx: p.facing * (ws.projectileSpeed || 760),
          vy: -245,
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
        // Dedicated Sci-Fi Energy Weapons ONLY — clamped dynamically if an intact Riot Shield blocks the line of fire!
        let beamLen = effRange;
        for (let zi = 0; zi < zombies.length; zi++) {
          const z = zombies[zi];
          if (!z || z._dead || z.hp <= 0) continue;
          if (z.hasShield && z.armor > 0 && p.facing !== z.facing && !(z.exposedTimer > 0)) {
            const dShield = (z.x - muzzleX) * p.facing;
            if (dShield >= -20 && dShield < beamLen) beamLen = Math.max(12, dShield);
          }
        }
        const endX = Math.max(20, Math.min(eng.worldWidth - 20, muzzleX + p.facing * beamLen));
        const isRail = !!ws.isRailgun;
        vfx.addBeam({
          x1: muzzleX, y1: muzzleY, x2: endX, y2: muzzleY,
          width: isRail ? 50 : 32,
          outerColor: isRail ? '#0ea5e9' : '#c026d3',
          coreColor: isRail ? '#ffffff' : '#fae8ff',
          isRailgun: isRail,
          life: isRail ? 0.50 : 0.24,
          maxLife: isRail ? 0.50 : 0.24
        });
        this._resolveInstantRay(p.x, muzzleX, muzzleY, p.facing, effRange, shotDmg, shotPierce, shotKb, shotSource, eng);
      } else if (ws.isSniper) {
        // CheyTac M200 .408: Visible Supersonic Copper-Gold Piercing Bullet streaking from barrel through 6 targets!
        // (ZERO blue/cyan sci-fi laser beam!)
        vfx.addMuzzleDecal(muzzleX + p.facing * 6, muzzleY, p.facing, 'deagle', '#fde047', true);
        vfx.spawnMachRing(muzzleX + p.facing * 24, muzzleY, 18);
        vfx.pushShell({
          x: p.x + p.facing * 20, y: muzzleY, groundY: p.y + 6,
          vx: -p.facing * (90 + Math.random() * 85), vy: -165 - Math.random() * 85,
          rot: Math.random() * 6, vrot: (Math.random() - 0.5) * 18,
          color: '#facc15', life: 3.8
        });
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
          vfx.pushShell({
            x: p.x + p.facing * 18, y: muzzleY + 2, groundY: p.y + 6,
            vx: -p.facing * (78 + Math.random() * 88), vy: -148 - Math.random() * 92,
            rot: Math.random() * 6, vrot: (Math.random() - 0.5) * 18,
            color: (wid === 'shotgun' || wid === 'spas12' || wid === 'doublebarrel') ? '#dc2626' : '#facc15',
            life: 3.6
          });
          const pellets = ws.pellets || 1;
          // Lv.5 Evolution Desert Eagle: 20% chance for piercing through-shot (+2 pierce + mach shock ring!)
          let effPierce = pellets > 1 ? (ws.pierce || 1) : shotPierce;
          if (ws.evoPierceChance && Math.random() < ws.evoPierceChance) {
            effPierce += 2;
            vfx.spawnMachRing(muzzleX + p.facing * 28, muzzleY, 17);
            vfx.spawnBurst(muzzleX + p.facing * 14, muzzleY, '#fef08a', 6, true);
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
      this._applyMeleeContact(eng, wid, ws, strikeY, true, {
        reachBonus: reachBonus,
        dmgMult: dmgMult,
        pierceBonus: pierceBonus,
        hitstop: (styleIdx === 3 && pass === 2) ? 0.036 : 0.026
      });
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

      if (global.PropsSystem) {
        const barsSnap = global.PropsSystem.barrels.slice();
        for (let k = 0; k < barsSnap.length; k++) {
          const bar = barsSnap[k];
          if (!bar || bar.exploded) continue;
          const bdx = (bar.x - p.x) * p.facing;
          if ((hitBehind ? Math.abs(bdx) : bdx) >= 0 && (hitBehind ? Math.abs(bdx) : bdx) <= bladeReach + 24) global.PropsSystem.damageBarrel(bar, hitDmg, eng);
        }
        const nestsSnap = (global.PropsSystem.nests || []).slice();
        for (let k = 0; k < nestsSnap.length; k++) {
          const ns = nestsSnap[k];
          if (!ns || ns.destroyed) continue;
          const ndx = (ns.x - p.x) * p.facing;
          if ((hitBehind ? Math.abs(ndx) : ndx) >= 0 && (hitBehind ? Math.abs(ndx) : ndx) <= bladeReach + 28) global.PropsSystem.damageNest(ns, hitDmg, eng);
        }
      }
      if (combat && combat.bioCocoons && combat.bioCocoons.length) {
        for (let k = combat.bioCocoons.length - 1; k >= 0; k--) {
          const cc = combat.bioCocoons[k];
          if (!cc || cc.hp <= 0) continue;
          const cdx = (cc.x - p.x) * p.facing;
          if ((hitBehind ? Math.abs(cdx) : cdx) >= -12 && (hitBehind ? Math.abs(cdx) : cdx) <= bladeReach + 26) {
            cc.hp -= hitDmg;
            cc.hitFlash = 0.08;
            global.VfxSystem.spawnBurst(cc.x, cc.y - 34, '#84cc16', 7, true);
            if (cc.hp <= 0) {
              global.VfxSystem.spawnRing(cc.x, cc.y - 32, 62, '#a3e635');
              combat.bioCocoons.splice(k, 1);
            }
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
          combat.damageZombie(z, hitDmg, ws.knockback, p.facing, false, Object.assign({}, ws, { _hitY: strikeY }), eng);
          hits++;
          if (shieldWall || hits >= maxPierce) break;
        }
      }
      if (hits > 0 && isBladeSwing) {
        eng.hitstop = Math.max(eng.hitstop || 0, (opts && opts.hitstop) || 0.032);
      }
    },

    // Measure both enemies and props from the torso to their near edge.
    // Allow a slight overlap at point blank, then break ties by centre.
    _resolveInstantRay(bodyX, muzzleX, startY, dir, maxRange, damage, pierce, knockback, source, eng, traceY = null) {
      const combat = global.CombatSystem;
      const zombies = global.EnemySystem.zombies;
      const targets = [];
      const reachX = (muzzleX - bodyX) * dir + maxRange;

      if (global.PropsSystem) {
        const bars = global.PropsSystem.barrels;
        for (let i = 0; i < bars.length; i++) {
          const bar = bars[i];
          if (!bar || bar.exploded) continue;
          const centerDist = (bar.x - bodyX) * dir;
          if (centerDist >= -36 && centerDist <= reachX) {
            targets.push({ kind: 'barrel', dist: Math.max(-24, centerDist - 35), centerDist, ref: bar });
          }
        }
        const hazards = global.PropsSystem.streetHazards || [];
        for (let i = 0; i < hazards.length; i++) {
          const hz = hazards[i];
          if (!hz || hz.triggered || hz.exploded) continue;
          const centerDist = (hz.x - bodyX) * dir;
          if (centerDist >= -36 && centerDist <= reachX) {
            targets.push({ kind: 'hazard', dist: Math.max(-24, centerDist - 115), centerDist, ref: hz });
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
      if (combat && combat.bioCocoons && combat.bioCocoons.length) {
        for (let i = 0; i < combat.bioCocoons.length; i++) {
          const cc = combat.bioCocoons[i];
          if (!cc || cc.hp <= 0) continue;
          const centerDist = (cc.x - bodyX) * dir;
          if (centerDist >= -48 && centerDist <= reachX) {
            targets.push({ kind: 'cocoon', dist: Math.max(-24, centerDist - 38), centerDist, ref: cc });
          }
        }
      }

      for (let i = 0; i < zombies.length; i++) {
        const z = zombies[i];
        if (!z || z._dead || z.hp <= 0) continue;
        if (eng.shore) {
          if (z.x > eng.cameraX + eng.viewWidth - 32) continue;
          if (source?.id === 'doublebarrel' && Math.abs(z.x-bodyX)>367) continue;
        }
        if (z.x < eng.cameraX - 48 || z.x > eng.cameraX + eng.viewWidth + 48) continue;
        if (z.backLeapAir>0 && z.y-z.jumpZ<startY-8) continue;
        const signedFromBody = (z.x - bodyX) * dir;
        if (signedFromBody >= -48 && signedFromBody <= maxRange + 90 + z.width * 0.45) {
          // Strict closest-enemy priority in front of hero (wide Boss behind a walker NEVER steals the hit!)
          const frontDist = Math.max(-24, signedFromBody - Math.min(34, z.width * 0.24));
          targets.push({ kind: 'zombie', dist: frontDist, centerDist: signedFromBody, ref: z });
        }
      }

      targets.sort((a, b) => (a.dist - b.dist) || (a.centerDist - b.centerDist));

      if (traceY != null) {
        // Use the first actual hit, including props and shields. Lowering
        // the barrel is cosmetic and must never bypass the nearer target.
        const first = targets[0]?.ref;
        const dog = first?.type === 'hound_z' ? global.CanineMotion.chestPoint(first) : null;
        const stopX = dog ? dog.x : first ? first.x - dir * 12 :
          (dir > 0 ? eng.cameraX + eng.viewWidth : eng.cameraX);
        let traceX = muzzleX;
        if (dog && global.SpineWebGL?.ready) {
          const p = eng.player;
          const angle = Math.atan2(dog.y - traceY, Math.max(65, (stopX - bodyX) * dir - 12));
          p._lowAim = { id: p.activeWeaponId, dir, angle: Math.min(.51, Math.max(0, angle)) };
          const tip = global.ZDPuppet?.shotSocket(eng);
          if (tip?.facing === dir) {
            traceX = tip.worldX;
            traceY = tip.worldY;
          }
        }
        const length = Math.min(maxRange, (stopX - traceX) * dir);
        if (length > (dog ? 24 : 85)) {
          global.VfxSystem.addBulletSnap(traceX, traceY, traceX + dir * length, dog ? dog.y : startY,
            source?.id === 'm4laser' ? '#9feaff' : '#ffb452', source?.pellets > 1 ? 2.4 : 1.8);
        }
      }
      let remPierce = Math.max(1, pierce || 1);
      for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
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
            global.PropsSystem.damageNest(t.ref, damage, eng);
            global.VfxSystem.addImpactDecal(t.ref.x - dir * 20, t.ref.y - 52, dir, '#84cc16', false, false, false);
            remPierce -= 1;
            if (remPierce <= 0) break;
          }
        } else if (t.kind === 'cocoon') {
          const cc = t.ref;
          if (cc && cc.hp > 0) {
            cc.hp -= damage;
            cc.hitFlash = 0.08;
            global.VfxSystem.spawnBurst(cc.x, cc.y - 36, '#84cc16', 7, true);
            if (cc.hp <= 0) {
              global.VfxSystem.spawnRing(cc.x, cc.y - 32, 62, '#a3e635');
              const idxC = combat.bioCocoons.indexOf(cc);
              if (idxC !== -1) combat.bioCocoons.splice(idxC, 1);
              const langC = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
              global.VfxSystem.addText(cc.x, cc.y - 96, langC === 'ru' ? '💥 КОКОН РАЗБИТ!' : '💥 COCOON CRUSHED!', '#a3e635', true);
            }
            remPierce -= 1;
            if (remPierce <= 0) break;
          }
        } else if (t.kind === 'zombie') {
          const z = t.ref;
          if (!z || z._dead || z.hp <= 0) continue;
          // Intact Riot Shield blocks ALL piercing rounds from passing through to zombies behind him!
          const shieldBlocksPierce = !!(z.hasShield && z.armor > 0 && dir !== z.facing && !(z.exposedTimer > 0));
          if (eng.shore?.shot) eng.shore.shot.impactX = z.x;
          const hitY = source?.pierFocus ? z.y - (global.ZDPuppet?.visualHeight(z) ?? z.height)*.78 : Math.max(z.y - z.height * 0.86, Math.min(z.y - z.height * 0.24, startY));
          combat.damageZombie(z, damage, knockback, dir, false, Object.assign({}, source, { _hitY: hitY }), eng);
          const wid = source ? (source.id || source.weaponId) : '';
          if ((wid === 'shotgun' || wid === 'spas12' || wid === 'doublebarrel') && Math.abs(z.x - bodyX) < 185) {
            eng.hitstop = Math.max(eng.hitstop, 0.02);
          }
          if (shieldBlocksPierce) break;
          remPierce -= 1;
          if (remPierce <= 0) break;
        }
      }
    },

    _fireTeslaArc(startX, startY, ws, eng) {
      const p = eng.player;
      const zombies = global.EnemySystem.zombies;
      const vfx = global.VfxSystem;
      const combat = global.CombatSystem;

      const candidates = zombies
        .filter((z) => z && !z._dead && z.hp > 0 && z.x >= eng.cameraX - 36 && z.x <= eng.cameraX + eng.viewWidth + 36 && (z.x - p.x) * p.facing > -60 && Math.abs(z.x - p.x) <= ws.range)
        .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));

      const pts = [{ x: startX, y: startY }];
      let curX = startX, curY = startY;
      const hitSet = new Set();

      const totalChains = (ws.pierce || 3) + (ws.evoExtraChain || 0);
      for (let chain = 0; chain < totalChains; chain++) {
        let nextZ = null;
        let bestD = chain === 0 ? ws.range : 260;
        const list = chain === 0 ? candidates : zombies;
        for (let i = 0; i < list.length; i++) {
          const z = list[i];
          if (hitSet.has(z.uid) || z.hp <= 0) continue;
          const d = Math.hypot(z.x - curX, (z.y - z.height * 0.5) - curY);
          if (d < bestD) { bestD = d; nextZ = z; }
        }
        if (!nextZ) break;
        hitSet.add(nextZ.uid);
        const tx = nextZ.x;
        const ty = nextZ.y - nextZ.height * 0.5;
        // Keep the chain radius in simulation space. The visible arc
        // connects the two painted silhouettes, even for a low hound.
        const from = pts[pts.length - 1];
        const to = nextZ.type === 'hound_z' ? global.CanineMotion.chestPoint(nextZ) : {x:tx, y:ty};
        for (let seg = 1; seg <= 3; seg++) {
          const frac = seg / 4;
          pts.push({
            x: from.x + (to.x - from.x) * frac + (Math.random() - 0.5) * 18,
            y: from.y + (to.y - from.y) * frac + (Math.random() - 0.5) * 26
          });
        }
        pts.push(to);
        vfx.spawnBurst(to.x, to.y, '#67e8f9', 8, true);
        combat.damageZombie(nextZ, Math.round(ws.damage * Math.pow(0.88, chain)), ws.knockback, tx >= curX ? 1 : -1, false, ws, eng);
        curX = tx;
        curY = ty;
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
