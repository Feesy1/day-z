(function (global) {
  'use strict';

  const CombatSystem = {
    bullets: [],
    enemyProjectiles: [],
    devices: [],
    grenades: [],
    pickups: [],
    toxicClouds: [],
    bioCocoons: [],
    skyStrikes: [],
    bossBeams: [],
    mortarAimTime: .72,
    mortarBlastRadius: 125,
    playerBlastScale: .85,
    get mortarHalfWidth() { return this.mortarBlastRadius * this.playerBlastScale; },

    reset() {
      global.LooseArmor.reset();
      this.bullets = [];
      this.enemyProjectiles = [];
      this.devices = [];
      this.grenades = [];
      this.pickups = [];
      this.toxicClouds = [];
      this.bioCocoons = [];
      this.skyStrikes = [];
      this.bossBeams = [];
    },

    // The regulator enters the same contact list as the brood sacs
    // while it is open. It keeps its own projectile motion and lifetime.
    get weakPoints(){
      let targets=this.bioCocoons;
      for(const p of this.enemyProjectiles){
        if(p.slab ? p.vanished||!p.hp : !p.waveCore||!global.Duel.charged(p))continue;
        if(targets===this.bioCocoons)targets=targets.slice();
        targets.push(p);
      }
      for(const d of this.devices){
        if(!d.hp)continue;
        if(targets===this.bioCocoons)targets=targets.slice();
        targets.push(d);
      }
      return targets;
    },
    damageWeakPoint(ref,amount,eng,source){
      if(ref.slab)global.Rubble.split(eng,ref,amount);
      else if(ref.huntDevice)global.HuntDevices.damage(eng,ref,amount);
      else if(ref.waveCore)global.Duel.hitWave(eng,ref,amount,source);
      else this.damageCocoon(ref,amount,eng);
    },

    // The matriarch's sacs share one contact path for rounds, shrapnel,
    // melee attacks and electrical arcs. A single break exposes her once.
    damageCocoon(cc,damage,eng){
      if(!cc || cc.hp<=0 || damage<=0)return;
      const i=this.bioCocoons.indexOf(cc);
      if(i<0)return;
      const fx=global.VfxSystem;
      cc.hp-=damage;
      cc.hitFlash=.08;
      fx.spawnBurst(cc.x,cc.y-36,'#84cc16',6,true);
      if(cc.hp>0)return;
      this.bioCocoons.splice(i,1);
      fx.spawnRing(cc.x,cc.y-32,62,'#a3e635');
      if(cc.owner)global.Duel.cocoon(eng,cc);
    },

    update(dt, eng) {
      // A lethal hit starts the finish animation before the results screen.
      // Collecting a medkit in that interval would invalidate the revive.
      if (eng._finish || eng.ended) return;
      this._updateBullets(dt, eng);
      if (eng._finish || eng.ended) return;
      this._updateEnemyProjectiles(dt, eng);
      if (eng._finish || eng.ended) return;
      if(global.LooseArmor.flying.length)global.LooseArmor.update(eng,dt);
      this._updateGrenades(dt, eng);
      if (eng._finish || eng.ended) return;
      this._updatePickups(dt, eng);
      this._updateToxicClouds(dt, eng);
      if (eng._finish || eng.ended) return;
      this._updateBioCocoons(dt, eng);
      this._updateSkyStrikes(dt, eng);
      if (eng._finish || eng.ended) return;
      this._updateBossBeams(dt, eng);
    },

    _updateBullets(dt, eng) {
      const vfx = global.VfxSystem;
      const props = global.PropsSystem;
      const zombies = global.EnemySystem.zombies;
      // Training and survival extend as Alex moves. Their initial ground
      // span must never pull a rocket or a sniper round back to spawn.
      const bounded = eng.mode !== 'endless' && eng.mode !== 'training';
      const left = (eng.worldLeft || 0) + 10;
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        // The first sweep starts at the hero, even when the muzzle has
        // already cleared a target. Only flight past the muzzle costs range.
        const prevX = b.prevX ?? b.x, prevY = b.y;
        const dir = b.vx >= 0 ? 1 : -1;
        const dx = b.vx * dt, dy = b.vy * dt;
        const distance = Math.hypot(dx, dy);
        const toWall = !bounded ? Infinity : (dir > 0 ? eng.worldWidth - 10 - b.x : b.x - left);
        const fraction = Math.max(0, Math.min(1,
          distance ? b.distLeft / distance : 1,
          dx ? toWall / Math.abs(dx) : 1));
        const expired = b.distLeft <= distance || toWall <= Math.abs(dx);
        b.x += dx * fraction;
        if (bounded) b.x = Math.min(eng.worldWidth - 10, Math.max(left, b.x));
        b.y += dy * fraction;
        b.prevX = b.x;
        const stepDist = distance * fraction;
        b.distLeft -= stepDist;

        if (b.isRocket && Math.random() > 0.25) {
          vfx.spawnSmoke(b.x, b.y);
        } else if (b.isFlame && Math.random() < 0.24) {
          vfx.spawnSmoke(b.x + (Math.random() - 0.5) * 18, b.y - 14 - Math.random() * 14);
        } else if (b.isSniperBullet && vfx.spawnMachRing) {
          b._machDist = (b._machDist || 0) + stepDist;
          if (b._machDist >= 135) {
            b._machDist = 0;
            vfx.spawnMachRing(b.x, b.y);
          }
        }

        // Scan the final partial step too. Props and actors compete on the
        // same segment, so a barrel behind a shield cannot steal its hit.
        const targets = [];
        const pX = eng.player?.x ?? prevX;
        const span = (b.x - prevX) * dir;
        const consider = (kind, ref, halfW, centerY, tolerance) => {
          const along = (ref.x - prevX) * dir;
          if (along < -halfW || along > span + halfW) return;
          const center = (ref.x - pX) * dir;
          const rearLimit = kind === 'zombie' ? -48 : kind === 'barrel' || kind === 'hazard' ? -36 : -46;
          if (center < rearLimit) return;
          const t = span > 0 ? Math.max(0, (along - halfW) / span) : 0;
          const y = prevY + (b.y - prevY) * t;
          if (Math.abs(y - centerY) >= tolerance) return;
          targets.push({ kind, ref, center, edge: Math.max(-24, center - halfW), y });
        };
        // Supply crates are walk pickups. Triggered hazards are transparent.
        for (const bar of props?.barrels || []) {
          if (bar && !bar.exploded && !props._trapOffscreen?.(bar.x,35,eng)) consider('barrel', bar, 35, bar.y - 48, 120);
        }
        for (const hz of props?.streetHazards || []) {
          if (hz && !hz.triggered && !hz.exploded && !props._trapOffscreen?.(hz.x,hz.halfW||115,eng))
            consider('hazard', hz, hz.halfW || 115, hz.y - 78, 145);
        }
        for (const ns of props?.nests || []) {
          if (ns && !ns.destroyed && !b.hitProps?.has(ns)) consider('nest', ns, 56, ns.y - 68, 135);
        }
        for (const cc of this.weakPoints) {
          if(!cc||cc.hp<=0||b.hitProps?.has(cc))continue;
          if(cc.slab)consider('weakPoint',cc,29,cc.y,33);
          else consider('weakPoint',cc,38,cc.y-42,cc.waveCore?64:98);
        }
        for (const z of zombies) {
          if (!z || z._dead || z.hp <= 0 || b.hitIds[z.uid]) continue;
          if (z.x < eng.cameraX - 48 || z.x > eng.cameraX + eng.viewWidth + 48) continue;
          if (z.backLeapAir > 0 && z.y - z.jumpZ < Math.min(prevY, b.y) - 8) continue;
          // Use the same leading edge for contact, ordering and hitscan.
          // Otherwise a wide boss takes the round first only at high FPS.
          consider('zombie', z, Math.min(34, z.width * .24), z.y - z.height * .45,
            Math.max(z.height * .88, 122));
        }
        if (targets.length > 1) targets.sort((a, c) => a.edge - c.edge || a.center - c.center);

        const warhead = b.isRocket || b.isPlasma;
        let stopped = false;
        for (const {kind, ref, y} of targets) {
          // A previous contact may have detonated a barrel or cleared a
          // neighbouring target in this very sweep.
          if (kind === 'barrel') {
            if (ref.exploded) continue;
            props.damageBarrel(ref, b.damage, eng);
            stopped = true;
          } else if (kind === 'hazard') {
            if (ref.triggered || ref.exploded) continue;
            props.damageStreetHazard(ref, b.damage, eng);
            stopped = true;
          } else if (kind === 'nest' || kind === 'weakPoint') {
            if (ref.destroyed || ref.hp <= 0) continue;
            // Slow projectiles may overlap the same object for many frames.
            (b.hitProps ||= new Set()).add(ref);
            if (kind === 'nest') {
              props.damageNest(ref, b.damage, eng, !!b.piercedFoe);
            } else {
              // The blast from a warhead owns its contact with the core.
              if(!(ref.waveCore||ref.huntDevice) || !warhead)this.damageWeakPoint(ref,b.damage,eng,b);
            }
          } else {
            const z = ref;
            if (z._dead || z.hp <= 0) continue;
            b.hitIds[z.uid] = true;
            b.piercedFoe=true;
            if (!warhead) {
              stopped = !!(z.hasShield && z.armor > 0 && dir !== z.facing && !(z.exposedTimer > 0) && !b.isFlame);
              this.damageZombie(z, b.damage, b.knockback, dir, false, { ...b, _hitY:y }, eng);
              if (b.isSniperBullet && vfx.spawnMachRing) {
                const point = z.type === 'hound_z' ? global.CanineMotion.chestPoint(z) : {x:z.x, y};
                vfx.spawnMachRing(point.x, point.y);
              }
              if (b.isCrossbow) {
                const blastDamage = Math.round(b.damage * (b.evoExplosiveBolt ? .8 : .58));
                this.triggerExplosion(z.x, y, b.splashRadius || 95, blastDamage, false, '#fb923c', b, eng);
              }
            }
          }
          if (warhead) {
            this.triggerExplosion(ref.x, y, b.splashRadius, b.damage, false, b.isPlasma ? '#c084fc' : '#f97316', b, eng);
            stopped = true;
          }
          if (stopped || --b.pierceLeft <= 0) {
            stopped = true;
            break;
          }
        }
        if (expired && !stopped && warhead) {
          this.triggerExplosion(b.x, b.y, b.splashRadius, b.damage, false, b.isPlasma ? '#c084fc' : '#f97316', b, eng);
        }
        if (stopped || expired) this.bullets.splice(i, 1);
      }
    },

    // The projected pose and the mortar solver use the same local muzzle.
    // Firing remains deterministic when the owner is off screen.
    mortarBore(z,rack=false){
      const painted=global.DayZBattle?.mortar(z,rack);
      if(painted)return painted;
      const k=(z.height||278)*.0108;
      const reach=rack?-16.6:43.1,rise=rack?52.4:46.8;
      return {x:z.x+z.facing*k*reach,y:z.y-(z.jumpZ||0)-rise*k,reach,rise};
    },

    launchMortar(x, y, targetX, groundY, flightTime, damage, radius, aimed = false) {
      this.enemyProjectiles.push({
        isIncendiaryMortar:true, noGravity:true, aimed, targetX, groundY,
        x, y, originX:x, originY:y, flightTime, flightAge:0,
        vx:(targetX-x)/flightTime, vy:0, life:flightTime, damage, radius
      });
      return this.enemyProjectiles[this.enemyProjectiles.length-1];
    },

    _updateEnemyProjectiles(dt, eng) {
      const field=global.PropsSystem?.drone?.field;
      const p = eng.player;
      const vfx = global.VfxSystem;
      const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
        const ep = this.enemyProjectiles[i];
        if(ep.vanished){this.enemyProjectiles.splice(i,1);continue;}
        if(ep.slab||ep.gravel){
          if(global.Rubble.fly(eng,ep,dt))this.enemyProjectiles.splice(i,1);
          if(eng.ended||eng._finish)return;
          continue;
        }
        if(eng.survival && ep.owner?.isBoss && ep.owner._dead){
          if(!ep.delay)vfx.spawnBurst(ep.x,ep.y,'#9de9ec',4,true);
          this.enemyProjectiles.splice(i,1);
          continue;
        }
        if (ep.delay>0) {
          ep.delay=Math.max(0,ep.delay-dt);
          if (ep.owner?._dead) this.enemyProjectiles.splice(i,1);
          continue;
        }
        if(field?.kind==='plasma' && global.CaseEffect.intercept(eng,field,ep,dt)){
          this.enemyProjectiles.splice(i,1);
          continue;
        }
        if(ep.flight!=null)ep.flight+=dt;
        if (ep.returned) {
          if (global.Duel.flyBack(eng,ep,dt)) this.enemyProjectiles.splice(i,1);
          if (eng._finish) return;
          continue;
        }
        if (ep.reverseAt>0) {
          ep.reverseAt-=dt;
          if (ep.reverseAt<=0) {
            ep.vx*=-1;
            ep._hitPlayer=false;
            vfx.spawnBurst(ep.x,ep.y,'#ff496a',8,true);
          }
        }
        if (ep.isSpit) {
          if (global.Spitter.fly(ep,dt,eng)) this.enemyProjectiles.splice(i,1);
          continue;
        }
        if (!ep.noGravity) ep.vy += (ep.gravity || 280) * dt;
        if (ep.isSpinningCleaver || ep.isBoomerangCleaver || ep.isConcreteRock) {
          ep.rot = (ep.rot || 0) + (ep.vx >= 0 ? 18 : -18) * dt;
        }
        // Alpha Butcher Boomerang Cleaver reverses flight back to owner mid-air!
        if (ep.isBoomerangCleaver) {
          ep.age = (ep.age || 0) + dt;
          if (!ep.returning && ep.age >= 0.72) {
            ep.returning = true;
            ep.vx = -ep.vx * 1.05;
            ep._hitPlayer = false;
            vfx.spawnRing(ep.x, ep.y, 44, '#ef4444');
          }
          if (ep.returning && ep.owner && !ep.owner._dead && Math.abs(ep.x - ep.owner.x) < 62) {
            if(ep.owner.duel){
              ep.owner.duel.caughtAt=eng.time;
              ep.owner.duel.caughtX=ep.x-ep.owner.x;
            }
            this.enemyProjectiles.splice(i, 1);
            continue;
          }
        }
        if (ep.isIncendiaryMortar) {
          // A locked shell goes over the lane and lands at the indicated X,
          // including on a long frame or after a viewport resize.
          ep.flightAge = Math.min(ep.flightTime, ep.flightAge + dt);
          const t = ep.flightAge / ep.flightTime;
          ep.groundY = eng.groundY ?? ep.groundY;
          const rise = 78 + Math.min(58, Math.abs(ep.targetX-ep.originX)*.12);
          const dy = ep.groundY-ep.originY;
          ep.x = ep.originX + (ep.targetX-ep.originX)*t;
          ep.y = ep.originY + dy*t - 4*rise*t*(1-t);
          ep.vy = (dy - 4*rise*(1-2*t))/ep.flightTime;
          ep.life = ep.flightTime-ep.flightAge;
        } else {
          ep.x += ep.vx * dt;
          ep.y += ep.vy * dt;
          ep.life -= dt;
        }

        // Butcher Chain Hook: if owner dies, cancel chain!
        if (ep.isButcherHook && ep.owner && (ep.owner._dead || ep.owner.hp <= 0)) {
          this.enemyProjectiles.splice(i, 1);
          continue;
        }

        if(p._bladeGuard && global.WeaponSystem.catchBlade(eng,ep.x,ep.y,ep)){
          if(!ep.owner?.duel || !global.Duel.deflect(eng,ep,true) || ep.vanished)
            this.enemyProjectiles.splice(i,1);
          continue;
        }
        if(p.blastGuard && (ep.isBoomerangCleaver || ep.isEnergySlash) &&
           global.Duel.clash(eng,ep,dt))continue;
        const hitW = (p.inMech ? 68 : (ep.isEnergySlash || ep.isReactorWave ? 48 : 42));
        const hitPlayer = !ep.isIncendiaryMortar && !ep._hitPlayer && Math.abs(ep.x - p.x) < hitW && ep.y >= p.y - (p.inMech ? 240 : 195) && ep.y <= p.y + 18;
        if (hitPlayer) {
          if (ep.owner?.duel && global.Duel.deflect(eng,ep)) {
            if (ep.vanished) this.enemyProjectiles.splice(i,1);
            continue;
          }
          if (p.dashTimer > 0 || p.invuln > 0) {
            // Player dashed through Butcher Hook -> snaps chain & exposes Butcher!
            if (ep.isButcherHook && ep.owner && !ep.owner._dead && !ep.owner.duel && p.dashTimer>0) {
              ep.owner.exposedTimer = Math.max(ep.owner.exposedTimer || 0, 1.65);
              vfx.spawnRing(p.x, p.y - 98, 95, '#38bdf8');
              vfx.addText(p.x, p.y - 230, lang === 'ru' ? '⚡ УШЁЛ ОТ КРЮКА!' : '⚡ HOOK DODGED!', '#38bdf8', true);
              this.enemyProjectiles.splice(i, 1);
              continue;
            }
          } else {
            if (ep.isButcherHook) {
              const before=p.hp;
              global.PlayerSystem.damagePlayer(Math.round(ep.damage * 0.65), eng,ep.owner?.x??ep.x);
              if (p.hp<before && p.hp>0 && !p.inMech && ep.owner && !ep.owner._dead) {
                p.hookPullTimer = 0.95;
                p.hookPullSource = ep.owner;
                if (!ep.owner.duel) vfx.addText(p.x, p.y - 236, eng.touchLayout ? global.I18n.t('phoneHook') : lang === 'ru' ? '🪝 ПОЙМАН КРЮКОМ! ЖМИ [SHIFT]!' : '🪝 HOOKED! PRESS [SHIFT]!', '#f87171', true);
              }
              vfx.spawnBurst(ep.x, ep.y, '#fb923c', 12, true);
              this.enemyProjectiles.splice(i, 1);
              continue;
            } else if (ep.isFlashbang) {
              if (!p.inMech) p.flashblindTimer = 1.1;
              vfx.spawnRing(ep.x, ep.y, 175, '#f8fafc');
              vfx.addText(p.x, p.y - 230, lang === 'ru' ? '⚡ ОСЛЕПЛЁН!' : '⚡ FLASHBANG!', '#f8fafc', true);
              this.enemyProjectiles.splice(i, 1);
              continue;
            } else if (ep.isBoomerangCleaver || ep.isEnergySlash || ep.isReactorWave) {
              ep._hitPlayer = true;
              global.PlayerSystem.damagePlayer(ep.damage, eng,p.x-ep.vx);
              vfx.spawnBurst(ep.x, ep.y, ep.isEnergySlash ? '#f43f5e' : (ep.isReactorWave ? '#f59e0b' : '#fb923c'), 12, true);
              if (!ep.isBoomerangCleaver) {
                this.enemyProjectiles.splice(i, 1);
                continue;
              }
            } else {
              global.PlayerSystem.damagePlayer(ep.damage, eng,p.x-ep.vx);
              if (ep.isConcreteRock && !p.inMech) {
                if(!p.hitch)p.x += (ep.vx >= 0 ? 1 : -1) * 32;
                eng.addShake(7.5, 0.18);
              }
              vfx.spawnBurst(ep.x, ep.y, ep.isConcreteRock ? '#94a3b8' : (ep.isSpinningCleaver ? '#fb923c' : '#84ff2e'), 10, true);
              this.enemyProjectiles.splice(i, 1);
              continue;
            }
          }
        }
        if (ep.life <= 0 || (!ep.isIncendiaryMortar && ep.y >= ep.groundY)) {
          const py = ep.isIncendiaryMortar ? ep.groundY : Math.min(ep.y, eng.laneBottom);
          if(ep.spotter){
            global.HuntDevices.land(eng,ep);
          }else if (ep.isIncendiaryMortar) {
            // Use one damage event, retaining the old direct-hit amount at the centre.
            const directHit = Math.abs(p.x-ep.targetX)<hitW && !(p.dashTimer>0);
            this.triggerExplosion(ep.targetX, py-10, this.mortarBlastRadius, ep.damage, true,
              '#f97316', {isExplosive:true, directHitDamage:directHit ? ep.damage : 0}, eng);
            if (global.PropsSystem && global.PropsSystem.fires) {
              global.PropsSystem.fires.push({
                x: ep.x, y: py + 2, halfW: 118,
                life: 5.2, maxLife: 5.2, tickCd: 0.08,
                dps: Math.max(18, Math.round(ep.damage * 0.55))
              });
            }
          } else if (ep.isFlashbang) {
            vfx.spawnRing(ep.x, py - 18, 195, '#ffffff');
            vfx.spawnBurst(ep.x, py - 18, '#fef9c3', 14, true);
            if (p && !p.inMech && !(p.dashTimer > 0) && Math.abs(p.x - ep.x) <= 220) {
              p.flashblindTimer = 1.1;
              vfx.addText(p.x, p.y - 230, lang === 'ru' ? '⚡ ОСЛЕПЛЁН!' : '⚡ FLASHBANG!', '#f8fafc', true);
            }
          } else if (ep.isConcreteRock) {
            vfx.spawnDust(ep.x, py + 2, ep.vx * 0.25, 16);
            vfx.spawnBurst(ep.x, py - 8, '#94a3b8', 10, true);
            eng.addShake(5.0, 0.14);
          } else if (ep.isSpinningCleaver || ep.isBoomerangCleaver || ep.isButcherHook || ep.isEnergySlash || ep.isReactorWave) {
            vfx.spawnBurst(ep.x, py - 12, ep.isEnergySlash ? '#f43f5e' : '#fb923c', 6, true);
          } else {
            vfx.addDecal(ep.x, py, 26, 'acid', 'rgba(132, 255, 46, 0.45)');
            if (global.PropsSystem) global.PropsSystem.addAcidPool(ep.x, py, 54);
            vfx.spawnBurst(ep.x, py, '#84ff2e', 8, true);
          }
          this.enemyProjectiles.splice(i, 1);
        }
      }
    },

    _updateToxicClouds(dt, eng) {
      const p = eng.player;
      for (let i = this.toxicClouds.length - 1; i >= 0; i--) {
        const tc = this.toxicClouds[i];
        tc.life -= dt;
        tc.tickCd = (tc.tickCd || 0.45) - dt;
        if (p && !p.inMech && !eng.ended && tc.tickCd <= 0 && Math.abs(p.x - tc.x) <= tc.r) {
          tc.tickCd = 0.48;
          global.PlayerSystem.damagePlayer(5, eng);
        }
        if (tc.life <= 0) this.toxicClouds.splice(i, 1);
      }
    },

    _updateBioCocoons(dt, eng) {
      const vfx = global.VfxSystem;
      const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      for (let i = this.bioCocoons.length - 1; i >= 0; i--) {
        const cc = this.bioCocoons[i];
        if(eng.survival && cc.owner?._dead){
          vfx.spawnBurst(cc.x,cc.y-33,'#a8e855',6,true);
          this.bioCocoons.splice(i,1);
          continue;
        }
        if (cc.hitFlash > 0) cc.hitFlash -= dt;
        cc.timer -= dt;
        if (cc.timer <= 0) {
          vfx.spawnRing(cc.x, cc.y - 26, 75, '#84cc16');
          vfx.spawnBurst(cc.x, cc.y - 30, '#a3e635', 12, true);
          if (!cc.owner?.duel) vfx.addText(cc.x,cc.y-105,lang==='ru'?'ВЫЛУПИЛСЯ!':'HATCHED!','#a3e635',true);
          if (global.EnemySystem && global.EnemySystem.spawnZombieAt) {
            const hpSc = eng.dayConfig ? eng.dayConfig.hpScale * 0.78 : eng.survival ? eng.survival.hpScale * .78 : 1;
            global.EnemySystem.spawnZombieAt(cc.x, Math.random() < 0.55 ? 'leaper' : 'hound_z', hpSc, eng);
          }
          this.bioCocoons.splice(i, 1);
        }
      }
    },

    _updateSkyStrikes(dt, eng) {
      const p = eng.player;
      const vfx = global.VfxSystem;
      for (let i = this.skyStrikes.length - 1; i >= 0; i--) {
        const st = this.skyStrikes[i];
        if(eng.survival && st.owner?._dead){
          this.skyStrikes.splice(i,1);
          continue;
        }
        st.timer -= dt;
        if (st.timer <= 0) {
          this.skyStrikes.splice(i, 1);
          const gy = eng.groundY || eng.laneBottom;
          if (st.kind === 'lightning') {
            const diverted=st.owner?.duel && global.Duel.sky(eng,st);
            const pts = [
              { x: st.x + (Math.random() - 0.5) * 28, y: 0 },
              { x: st.x + (Math.random() - 0.5) * 42, y: gy * 0.45 },
              { x: st.x, y: gy - 12 }
            ];
            if (vfx.spawnLightning) vfx.spawnLightning(pts, 0.24);
            else if (vfx.addLightning) vfx.addLightning({ points: pts, life: 0.24, maxLife: 0.24 });
            vfx.spawnRing(st.x, gy - 12, st.radius, '#38bdf8');
            vfx.spawnBurst(st.x, gy - 20, '#bae6fd', 14, true);
            eng.addShake(9.5, 0.22);
            global.EventBus.emit('combat:explosion', { x: st.x, y: gy });
            if (!diverted && p && !(p.dashTimer > 0) && Math.abs(p.x - st.x) <= st.radius) {
              global.PlayerSystem.damagePlayer(st.damage, eng,st.x);
            }
          } else if (st.kind === 'acid_rain') {
            if (global.PropsSystem) global.PropsSystem.addAcidPool(st.x, gy + 2, 54);
            vfx.spawnRing(st.x, gy - 8, st.radius, '#84cc16');
            vfx.spawnBurst(st.x, gy - 14, '#a3e635', 10, true);
            if (p && !(p.dashTimer > 0) && Math.abs(p.x - st.x) <= st.radius) {
              global.PlayerSystem.damagePlayer(st.damage, eng,st.x);
            }
          } else if (st.kind === 'debris') {
            this.triggerExplosion(st.x, gy - 16, st.radius, st.damage, true, '#ef4444', { isExplosive: true }, eng);
          }
        }
      }
    },

    _updateBossBeams(dt, eng) {
      const p = eng.player;
      for (let i = this.bossBeams.length - 1; i >= 0; i--) {
        const bm = this.bossBeams[i];
        if (!bm || !bm.owner || bm.owner._dead || bm.owner.hp <= 0 || bm.active<=0) {
          this.bossBeams.splice(i, 1);
          continue;
        }
        const bDir = bm.dir || bm.owner.facing || -1;
        bm.dir = bDir;
        bm.x = (bm.owner.x || 0) + bDir * 66;
        bm.y = (bm.owner.y || 0) - Math.min(100,(bm.owner.height || 300)*.40);
        if (bm.owner.duel && bm.charge<=.16 && global.Duel.dash(eng)) {
          const ahead=(p.x-bm.x)*bDir;
          if (ahead>=-114 && ahead<=bm.length+10 && global.Duel.vulnerable(eng,bm.owner,'beam')) {
            this.bossBeams.splice(i,1);
            continue;
          }
        }
        if (bm.charge > 0) {
          bm.charge -= dt;
        } else {
          bm.active -= dt;
          bm.tickCd = (bm.tickCd || 0) - dt;
          if (bm.tickCd <= 0 && p && !(p.dashTimer > 0) && !eng.ended) {
            const dx = (p.x - bm.x) * bDir;
            if (dx >= 0 && dx <= (bm.length || 820)) {
              bm.tickCd = 0.47;
              global.PlayerSystem.damagePlayer(bm.damage || 18, eng);
              eng.addShake(6.5, 0.14);
            }
          }
          if (bm.active <= 0) this.bossBeams.splice(i, 1);
        }
      }
    },

    // Intersect the actual ballistic arc with each target. Taking the first
    // contact time keeps the blast and both bomblets at the same place on
    // 30, 60 and 120 Hz devices, including a target inside the muzzle.
    _grenadeContact(g,eng,step){
      const vx=g.vx,vy=g.vy;
      const speed=Math.abs(vx),dir=vx<0?-1:1;
      const flash=Math.max(0,dir*(g.x-(g.prevX??g.x)));
      let hit=null;
      const scan=(o,w,h,kind)=>{
        if(!o || o.hp<=0 || o._dead || o.destroyed || o.exploded || o.triggered)return;
        const x=dir*(o.x-g.x);
        if(x+w< -flash || x-w>speed*step)return;
        const feet=o.y-(o.jumpZ||0),top=feet-h,bottom=feet+12;
        let t=Math.max(0,(x-w)/speed);
        const y=g.y+t*(vy+470*t);
        if(y<top){
          // A downward pass through the top of a low target.
          if(x<0 && flash && top-y<25)t=0;
          else t=(-vy+Math.sqrt(Math.max(0,vy*vy+1880*(top-g.y))))/940;
        }else if(y>bottom){
          const disc=vy*vy+1880*(bottom-g.y);
          if(disc<0 || vy+940*t>=0)return;
          t=(-vy-Math.sqrt(disc))/940;
        }
        if(t<0 || t>step || (t>0 && speed*t>x+w) || hit && hit.t<=t)return;
        hit={t,o,kind,x:t?g.x+vx*t:g.x+dir*Math.max(-flash,Math.min(x,0))};
      };
      for(const z of global.EnemySystem.zombies)if(z)scan(z,z.width*.52,z.height*.95,'actor');
      const props=global.PropsSystem;
      for(const n of props?.nests||[])scan(n,58,161,'nest');
      for(const c of this.weakPoints)scan(c,39,106,'weakPoint');
      for(const b of props?.barrels||[])scan(b,42,125,'barrel');
      for(const r of props?.streetHazards||[])if(r)scan(r,r.halfW||91,109,r.kind==='rail'?'rail':'hazard');
      g.prevX=null;
      return hit;
    },

    // A tandem round leaves its core in a large target or in the plate
    // it struck. The follow-up belongs only to that target. It cannot
    // hit another enemy, set off scenery or multiply the cluster count.
    _tickCharge(g,dt,eng){
      const z=g.chargeOn;
      if(z._dead||z.hp<=0)return true;
      const h=global.ZDPuppet?.visualHeight(z)??z.height;
      g.x=z.x-g.dir*Math.min(z.width*(z.isBoss?.29:.21),78);
      g.y=z.y-(z.jumpZ||0)-h*g.height;
      g.fuse-=dt;
      if(g.fuse>1e-8)return false;
      const fx=global.VfxSystem;
      const source={id:'grenadelauncher',isSubmunition:true,isExplosive:true,
        bossMult:g.bossMult,blastX:g.x,blastY:g.y,blastRadius:94,_hitX:g.x,_hitY:g.y};
      this.damageZombie(z,g.damage,228,g.dir,true,source,eng);
      fx.spawnExplosion(g.x,g.y,78,'#f59126',false,source);
      global.EventBus.emit('launcher:breach',{x:g.x,y:g.y});
      eng.addShake(2.6,.096);
      eng.hitstop=Math.max(.023,eng.hitstop||0);
      return true;
    },

    _updateGrenades(dt, eng) {
      const vfx = global.VfxSystem;
      const bounded = eng.mode !== 'endless' && eng.mode !== 'training';
      const left=(eng.worldLeft||0)+10;
      for (let i = this.grenades.length - 1; i >= 0; i--) {
        const g = this.grenades[i];
        if(g.chargeOn){
          if(this._tickCharge(g,dt,eng))this.grenades.splice(i,1);
          continue;
        }
        let step = Math.min(dt,Math.max(0,g.fuse));
        const wall=bounded && g.vx ? Math.max(0,((g.vx>0?eng.worldWidth-10:left)-g.x)/g.vx) : Infinity;
        const hit = g.fromLauncher && this._grenadeContact(g,eng,Math.min(step,wall));
        const detonate = hit || wall<=step;
        step = hit ? hit.t : Math.min(step,wall);
        g.x = hit ? hit.x : g.x + g.vx*step;
        g.y += (g.vy + 470 * step) * step;
        g.vy += 940 * step;
        g.rot += 10 * step;
        g.fuse -= step;
        if(hit?.kind==='barrel')global.PropsSystem.damageBarrel(hit.o,g.damage,eng);
        else if(hit?.kind==='hazard')global.PropsSystem.damageStreetHazard(hit.o,g.damage,eng);
        if (g.fromLauncher && Math.random() < 0.45) vfx.spawnSmoke(g.x, g.y, 5);

        if (g.y >= g.groundY - 6) {
          g.y = g.groundY - 6;
          g.vy = -g.vy * 0.44;
          g.vx *= 0.65;
          if (g.fromLauncher) g.fuse = Math.min(g.fuse, 0.24);
        }
        if (detonate || g.fuse <= 1e-8) {
          // A grenade touching a boss detonates at the edge of its wide
          // silhouette. That primary contact takes a full hit and can use
          // a parry opening. Only bystanders use radial falloff.
          const payload={isExplosive:true,isSubmunition:g.isSubmunition,bossMult:g.bossMult||1};
          if(g.fromLauncher)payload.id='grenadelauncher';
          const struck=hit?.kind==='actor'?hit.o:null;
          const drill=struck&&g.fromLauncher&&(struck.isBoss||struck.isMiniBoss||struck.armor>0);
          this.triggerExplosion(g.x,g.y-12,g.radius,g.damage,false,'#f97316',payload,eng,struck);
          this.grenades.splice(i, 1);
          if(drill&&!struck._dead&&struck.hp>0){
            const h=global.ZDPuppet?.visualHeight(struck)??struck.height;
            const y=struck.y-(struck.jumpZ||0)-g.y;
            const charge={chargeOn:struck,dir:Math.sign(g.vx)||1,fuse:.395,
              height:Math.max(.32,Math.min(.73,y/h)),bossMult:g.bossMult,
              damage:Math.round(g.damage*.65)};
            this._tickCharge(charge,dt-step,eng);
            this.grenades.push(charge);
          }
          // The evolved launcher splits once. Timed fuses let the two
          // bomblets clear the point of impact before they burst.
          for (let k = 0; k < (g.evoClusterCount || 0); k++) {
            const side = k % 2 ? 1 : -1;
            const fuse = .42 + .08*k;
            const x = bounded ? Math.max(left+2, Math.min(eng.worldWidth - 12, g.x)) : g.x;
            const target = x + side*g.radius*.8;
            const endX = bounded ? Math.max(left+2, Math.min(eng.worldWidth - 12, target)) : target;
            const y = g.y - 12;
            this.grenades.push({
              x, y, groundY:g.groundY, fuse, rot:0, isSubmunition:true,
              vx:(endX-x)/fuse, vy:(g.groundY-6-y)/fuse - 470*fuse,
              radius:g.radius*.42, damage:Math.round(g.damage*.28), bossMult:g.bossMult
            });
          }
        }
      }
    },

    triggerExplosion(x, y, radius, damage, hurtPlayer, ringColor, source, eng, contact=null, origin=null) {
      const vfx = global.VfxSystem;
      const zombies = global.EnemySystem.zombies;
      const pierDrum = !!(eng.shore && source?.isBarrel);
      source = { ...source, blastX:x, blastY:y, blastRadius:radius };
      global.EventBus.emit('combat:explosion', { x: x, y: y, radius: radius });
      const reach=Math.abs((eng.player?.x??x)-x);
      const local=Math.max(0,1-reach/Math.max(740,eng.viewWidth*.8));
      const force=Math.min(1,radius/210)*(source.isSubmunition ? .51 : source.isPlasma ? .61 : 1);
      if(local>0){
        eng.addShake((3+force*8.9)*local,.12+.14*force);
        if(!eng.shore){
          const kick=Math.sign((eng.player?.x??x)-x)*local*force*324;
          eng.cameraImpulse=Math.min(414,Math.max(-414,(eng.cameraImpulse||0)+kick));
        }
      }
      eng.hitstop = Math.max(eng.hitstop || 0, pierDrum ? .032 :
        local*(source.isSubmunition ? .009 : .015+.034*force));
      const flashX=origin?.x??x,flashY=origin?.y??y;
      if (vfx.spawnExplosion) {
        vfx.spawnExplosion(flashX, flashY, radius, ringColor || '#f97316', pierDrum,source);
      } else {
        vfx.spawnRing(flashX, flashY, radius, ringColor || '#f97316');
        vfx.spawnBurst(flashX, flashY, ringColor || '#fb923c', 12, true);
      }
      vfx.addDecal(x, Math.min(eng.laneBottom, Math.max(eng.laneTop, y + 20)), radius * 0.56, 'scorch');

      if (eng.route && !hurtPlayer) global.Route.blast(eng,x,radius,damage);
      const blastTargets = zombies.slice();
      // Collect intact Riot Shield zombies inside the blast so they shield allies standing directly behind them!
      const shieldCover = [];
      for (let i = 0; i < blastTargets.length; i++) {
        const sz = blastTargets[i];
        if (sz && !sz._dead && sz.hp > 0 && sz.hasShield && sz.armor > 0 && Math.abs(sz.x - x) <= radius) {
          shieldCover.push(sz);
        }
      }
      for (let i = 0; i < blastTargets.length; i++) {
        const z = blastTargets[i];
        if (!z || z._dead || z.hp <= 0) continue;
        const dist = Math.abs(z.x - x);
        if (dist <= radius || z===contact) {
          let blockedByShield = false;
          for (let si = 0; si < shieldCover.length; si++) {
            const sz = shieldCover[si];
            if (sz === z) continue;
            // Blast originates in front of sz's shield, and z stands further behind sz in the shield's blast shadow!
            const blastInFront = (x - sz.x) * sz.facing >= -24;
            const behindDist = (z.x - sz.x) * (-sz.facing);
            if (blastInFront && behindDist > 12 && dist > Math.abs(sz.x - x)) {
              blockedByShield = true;
              break;
            }
          }
          if (blockedByShield && z!==contact) {
            vfx.spawnBurst(z.x, z.y - z.height * 0.5, '#7dd3fc', 4, true);
            continue;
          }
          const falloff = z===contact ? 1 : 1 - (dist / radius) * 0.42;
          const blastDir = z.x === x ? (-z.facing || 1) : (z.x > x ? 1 : -1);
          this.damageZombie(z, Math.round(damage * falloff), 390, blastDir, true, source, eng);
        }
      }
      if (global.PropsSystem && global.PropsSystem.nests) {
        const nestsSnap = global.PropsSystem.nests.slice();
        const isBarSrc = !!(source && source.isBarrel);
        for (let i = 0; i < nestsSnap.length; i++) {
          const ns = nestsSnap[i];
          if (ns && !ns.destroyed && Math.abs(ns.x - x) <= radius) {
            const nestDmg = isBarSrc ? Math.min(Math.round(ns.maxHp * 0.18), Math.round(damage * 0.35)) : Math.round(damage * 0.8);
            global.PropsSystem.damageNest(ns, nestDmg, eng);
          }
        }
      }
      const weak=this.weakPoints;
      for (let i=weak.length-1;i>=0;i--) {
        const cc=weak[i];
        if(!cc || Math.abs(cc.x-x)>radius+24 || ((cc.waveCore||cc.huntDevice||cc.slab) && hurtPlayer))continue;
        this.damageWeakPoint(cc,Math.round(damage*.9),eng,source);
      }

      if (hurtPlayer) {
        const pDist = Math.abs(eng.player.x - x);
        if (pDist <= radius * this.playerBlastScale) {
          const blastDmg = source?.directHitDamage || Math.round(28 * (1 - pDist / radius));
          if (blastDmg > 0) {
            const pBefore = eng.player.hp;
            global.PlayerSystem.damagePlayer(blastDmg, eng,x);
            // Exploder blast ignites the hero for 2.0s of light burning DoT if it actually hurt the player!
            if (source && source.fromExploder && eng.player.hp < pBefore && eng.player.hp > 0) {
              eng.player.burnTimer = 2.0;
              eng.player.burnTick = 0.42;
              const langB = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
              vfx.addText(eng.player.x, eng.player.y - 230, langB === 'ru' ? '🔥 ГОРЕНИЕ!' : '🔥 BURNING!', '#fb923c', true);
            }
          }
        }
      }
    },

    damageZombie(z, rawDamage, knockback, dir, isSecondary, source, eng) {
      if (!z || z._dead || z.hp <= 0) return;
      const vfx = global.VfxSystem;
      const hh = global.ZDPuppet?.visualHeight(z) ?? z.height;
      const feet = z.y - (z.jumpZ || 0);
      const oldArmor = z.armor || 0;
      const oldShield = z.reactorShieldTimer > 0;
      const stats = eng.player.stats;
      const furyMult = eng.furyTimer > 0 ? 1.25 : 1.0;
      const boostMult = (global.PropsSystem && global.PropsSystem.dmgBoostTimer > 0) ? 1.85 : 1.0;
      const bossMult = (z.isBoss && source && source.bossMult) ? source.bossMult : 1.0;
      const armorEvoMult = (z.armor > 0 && source && source.evoArmorMult) ? source.evoArmorMult : 1.0;
      const bonusCrit = source && source.bonusCrit ? source.bonusCrit : 0;
      const isCrit = !isSecondary && Math.random() < (stats.critChance + bonusCrit);
      let dmg = source?.spitAcid || source?.fixedDamage ? rawDamage : Math.round(rawDamage * stats.damageMult * furyMult * boostMult * bossMult * armorEvoMult * (isCrit ? stats.critMult : 1));
      if (z.duel) dmg=global.Duel.impact(eng,z,dmg,dir,isSecondary,source);
      if (z.isHuntTarget) dmg=global.Hunt.damage(eng,z,dmg,isSecondary);
      if (z.inFlare && !isSecondary) dmg=Math.round(dmg*1.35);
      // Lv.5 Evolution Hooks: M4A1 crit ammo refund and AK-47 incendiary rounds. Bolts detonate after direct contact.
      if (isCrit && source && source.evoCritRefund && eng.player && source.id) {
        global.WeaponSystem.refundRound(eng.player, source.id, source);
      }
      if (!isSecondary && source && source.evoBurnChance && Math.random() < source.evoBurnChance && !z.immuneFlame) {
        z.burnTimer = Math.max(z.burnTimer || 0, 2.2);
        z.burnDps = Math.max(z.burnDps || 0, Math.round(rawDamage * 0.45));
        vfx.spawnBurst(z.x, feet - hh * 0.55, '#fb923c', 5, true);
      }
      let hitArmor = false;
      let hitPot = false;

      if (z.type==='spitter') global.Spitter.interrupt(z,eng,isSecondary);
      const hittingFront = (dir !== z.facing);
      const langZ = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      const srcWid = source ? (source.id || source.weaponId || '') : '';
      const counterHit = !isSecondary && (z.exposedTimer > 0 || (z._counterGrace && eng.time < z._counterGrace));
      if (counterHit) {
        if (z.exposedTimer > 0 && !z.isMiniBoss && !z.isBoss) {
          vfx.spawnBurst(z.x, feet - hh * 0.56, '#38bdf8', 12, true);
        }
        z.exposedTimer = 0;
        z._counterGrace = eng.time + 0.05;
        dmg = Math.round(dmg * 1.75);
        z.stagger = Math.max(z.stagger || 0, z.isBoss ? 0.10 : 0.26);
      }

      // Executioner Saw Stuck in Asphalt -> x2.0 Bonus Damage!
      if (z.sawStuckTimer > 0) {
        dmg = Math.round(dmg * 2.0);
      }
      // Scientist Mutagen Buff (-25% incoming damage on buffed zombies!)
      if (z._mutagenBuffTimer > 0 && !z.isBoss) {
        dmg = Math.max(1, Math.round(dmg * 0.75));
      }
      // Boss Warden Volt-Shield: reflects frontal bullets with blue lightning sparks for 2.5s!
      if (z.voltShieldTimer > 0 && hittingFront && !counterHit && !isSecondary) {
        dmg = Math.max(2, Math.round(dmg * 0.15));
        hitArmor = true;
        const contact=z.coilHub&&eng.time-z.coilHub.frame<.09?z.coilHub:null;
        vfx.spawnBurst(contact?.x??z.x+z.facing*42,contact?.y??feet-hh*.52,'#38bdf8',10,true);
      }
      // Boss Colossus Reactor Armor Shield (-50% regular damage; Crits or Heavy guns shatter it!)
      if (z.reactorShieldTimer > 0) {
        const isHeavyBreak = !!(isCrit || (source && (source.isSniper || source.isRailgun || source.isRocket || source.isPlasma || source.isExplosive || rawDamage >= 110)));
        hitArmor = true;
        if (isHeavyBreak) {
          z.reactorShieldHp = (z.reactorShieldHp || 650) - dmg;
          vfx.spawnBurst(z.x, feet - hh * 0.55, '#fbbf24', 8, true);
          if (z.reactorShieldHp <= 0) {
            z.reactorShieldTimer = 0;
            z.exposedTimer = Math.max(z.exposedTimer || 0, 1.75);
            vfx.spawnRing(z.x, feet - hh * 0.52, 165, '#f59e0b');
            if (z.duel) global.Duel.vulnerable(eng,z,'shield');
            eng.addShake(9.5, 0.22);
          }
        } else {
          dmg = Math.max(4, Math.round(dmg * 0.50));
          hitArmor = true;
        }
      }
      // Fire Chief Overheated Jet-Tank Weakspot from behind after Rocket Rush!
      if (z.type === 'fire_chief' && z.backWeakTimer > 0 && (!hittingFront || isCrit) && !isSecondary) {
        z.backWeakTimer = 0;
        const tankBonus = Math.round(z.maxHp * 0.11);
        dmg += tankBonus;
        z.exposedTimer = Math.max(z.exposedTimer || 0, 1.75);
        const valve=z.valve&&eng.time-z.valve.frame<.09?z.valve:
          {x:z.x-z.facing*45,y:feet-hh*.55};
        vfx.spawnRing(valve.x,valve.y,160,'#f97316');
        vfx.spawnBurst(valve.x,valve.y,'#fef08a',18,true);
        if (z.duel) global.Duel.vulnerable(eng,z,'tank');
        eng.addShake(11, 0.26);
        global.EventBus.emit('combat:explosion', {x:valve.x,y:valve.y});
      }
      // Regular Firefighter Explosive Air-Tank Breach (on Crit OR rear hit -> hisses 1.5s then EXPLODES!)
      if (z.type === 'firefighter' && !z.tankBreached && !isSecondary && z.hp > 0 && (isCrit || !hittingFront)) {
        z.tankBreached = 1.5;
        vfx.spawnBurst(z.x - z.facing * 26, feet - hh * 0.62, '#fb923c', 10, true);
        vfx.attackText(z.x, feet - hh - 18, 'breach', langZ);
      }

      // Only a pipe rupture creates the brittle shell. Ordinary cryo
      // weapons keep their normal slow and cannot trigger this execution.
      const shatter=z.brittle && z.freezeTimer>0 && !isSecondary && !z.isBoss && !z.isMiniBoss;
      if(shatter)dmg=Math.max(dmg,z.hp+1);
      const bypassPot = shatter || !!source?.roadRam || counterHit || (source && (source.isSniper || source.isRailgun || source.isRocket || source.isPlasma || source.isFlame || source.isTesla || source.isExplosive || source.meleeStyle === 'lightsaber'));
      // Intact Riot Shield MUST be broken first before bullets/pierce/explosions hurt the shield bearer or allies behind him!
      const bypassRiotShield = shatter || !!source?.roadRam || counterHit || (source && (source.isFlame || source.isTesla || source.meleeStyle === 'lightsaber'));

      // Draw sparks on the last visible brim or shield face. Keep hit
      // resolution and the physical loose-gear trajectory independent.
      const plate = z.armorMark && Math.abs(eng.time-z.armorMark.frame)<.13 ? z.armorMark : null;
      let metalPoint = null;
      if (z.hasPotHelmet && z.armor > 0 && !bypassPot) {
        hitArmor = true;
        hitPot = true;
        metalPoint = plate;
        const isPotBreaker = !!(isCrit || (source && (source.isMelee || srcWid === 'doublebarrel' || srcWid === 'spas12' || srcWid === 'shotgun' || rawDamage >= 62)));
        if (!isPotBreaker && !isSecondary) {
          // Small caliber ricochets off saucepan with metallic sparks & CLANG!
          const chipped = Math.max(4, Math.round(dmg * 0.34));
          z.armor = Math.max(0, z.armor - chipped);
          dmg = 2;
          vfx.spawnBurst(plate?.x ?? z.x, plate?.y ?? feet - hh * 0.86, '#fef08a', 9, true);
        } else {
          const absorbed = Math.min(z.armor, Math.round(dmg * 0.78));
          z.armor -= absorbed;
          dmg = Math.max(4, dmg - absorbed);
          vfx.spawnBurst(plate?.x ?? z.x, plate?.y ?? feet - hh * 0.84, '#fef08a', 6, true);
        }
        if (z.armor <= 0 && !z.potLost) {
          z.potLost = true;
          if(!isSecondary&&!eng.shore&&!z.isBoss&&!z.isMiniBoss)
            global.LooseArmor.throwFrom(eng,z,'pot',z.x,feet-hh*.86,dir,rawDamage>=75||source?.isMelee);
          else vfx.spawnFlyingPot(z.x,feet-hh*.86,eng.groundY||eng.laneBottom,dir,z);
        }
      } else if (z.hasShield && z.armor > 0 && hittingFront && !bypassRiotShield) {
        hitArmor = true;
        metalPoint = plate;
        const absorbed = Math.min(z.armor, Math.round(dmg * 0.90));
        z.armor -= absorbed;
        dmg = Math.max(2, Math.round(dmg * 0.10));
        if (z.armor <= 0 && !z.shieldLost) {
          z.shieldLost = true;
          z._shieldAt=eng.time;
          z.hasShield = false;
          z.shieldBashWindup = z.shieldBashRush = 0;
          if(!isSecondary&&!eng.shore&&!z.isBoss&&!z.isMiniBoss)
            global.LooseArmor.throwFrom(eng,z,'shield',z.x+z.facing*24,feet-hh*.56,dir,rawDamage>=75||source?.isMelee);
          else vfx.spawnFlyingShield(z.x+z.facing*24,feet-hh*.56,eng.groundY||eng.laneBottom,dir,z);
          vfx.spawnBurst(plate?.x ?? z.x + z.facing * 24, plate?.y ?? feet - hh * 0.56, '#7dd3fc', 16, true);
          vfx.spawnRing(plate?.x ?? z.x + z.facing * 24, plate?.y ?? feet - hh * 0.56, 68, '#38bdf8');
          if (z.duel) global.Duel.vulnerable(eng,z,'shield');
          z.stagger = 0.25;
          z.vx = dir * 180;
        }
      } else if (z.armor > 0 && !bypassPot) {
        hitArmor = true;
        const absorbed = Math.min(z.armor, Math.round(dmg * 0.65));
        z.armor -= absorbed;
        dmg = Math.max(4, dmg - absorbed);
      }

      if (source && source.isFlame) {
        if (z.type === 'hazmat' || z.type === 'firefighter' || z.type === 'fire_chief' || z.immuneFlame) {
          dmg = Math.max(2, Math.round(dmg * 0.35));
        } else if (!source.burnTick) {
          z.burnTimer = 3.2;
          z.burnDps = source.burnDps || 28;
        }
      }
      if (source && source.isCryo) {
        z.freezeTimer = Math.max(z.freezeTimer, z.isBoss ? 1.2 : 3.4);
      }
      if (source && source.shockSlow) {
        // Electricity shares the slowdown, never the ice shell or shatter.
        z.shockTimer = Math.max(z.shockTimer || 0, z.isBoss ? 0.15 : source.shockSlow);
      }

      // Cap Fuel Barrel damage vs Bosses (max 9% HP) and Mini-Bosses (max 22% HP) so barrels never one-shot bosses!
      if (source && source.isBarrel) {
        if (z.isBoss) dmg = Math.min(dmg, Math.max(40, Math.round(z.maxHp * 0.09)));
        else if (z.isMiniBoss) dmg = Math.min(dmg, Math.max(55, Math.round(z.maxHp * 0.22)));
      }

      // Story Prologue Antagonist ("ОБЪЕКТ Z-0: БЕГЕМОТ") is an unstoppable bio-juggernaut you CANNOT kill in Prologue!
      if (z.prologueUnkillable) {
        dmg = Math.max(1, Math.round(dmg * 0.06));
        const minAllowedHp = Math.round(z.maxHp * 0.86);
        z.hp = Math.max(minAllowedHp, z.hp - dmg);
        z.hitFlash = 0.03;
        z._armorWarnCd = (z._armorWarnCd || 0) - 1;
        if (z._armorWarnCd <= 0) {
          z._armorWarnCd = 14;
          vfx.addText(
            z.x,
            feet - hh - 14,
            global.I18n.getLang() === 'ru' ? 'БРОНЯ Z-0 НЕУЯЗВИМА!' : 'Z-0 ARMOR IMPENETRABLE!',
            '#fb923c',
            true
          );
        }
        vfx.spawnBurst(z.x - dir * 48, feet - hh * 0.55, '#fbbf24', 5, true);
        if (global.EventBus) global.EventBus.emit('combat:pot_clang', {});
        return;
      }

      if (z.duel) dmg=global.Duel.bonus(eng,z,dmg,source,isSecondary);
      z.hp -= dmg;
      // Keep impact weight continuous. Small hits should not redraw the silhouette.
      const broken = (oldArmor > 0 && z.armor <= 0) || (oldShield && z.reactorShieldTimer <= 0);
      const power = broken || isCrit || knockback >= 140 || source?.isSniper || source?.through;
      z.hitFlash = hitArmor && !broken ? 0 : power ? .054 : .033;
      z.hitDir = dir || -z.facing || 1;
      const previousWeight = z.flinchTimer >= 0.16 && z.lastFlinchDir === z.hitDir ? z.flinchWeight || 0 : 0;
      z.flinchWeight = Math.min(1, (z.isBoss ? 0.08 : 0.19) + Math.min(.38, dmg / z.maxHp) * 1.65 + (isCrit ? .13 : 0));
      if (broken) z.flinchWeight = Math.max(.69, z.flinchWeight);
      else if (hitArmor) z.flinchWeight *= .55;
      // Several rounds may land in one frame. Preserve the strongest reaction in that direction.
      z.flinchWeight = Math.max(previousWeight, z.flinchWeight);
      z.lastFlinchDir = z.hitDir;
      z.flinchTimer = 0.17;
      z.hitHeight = Number.isFinite(source?._hitY) ? Math.min(1,Math.max(0,(feet-source._hitY)/hh)) : .54;
      z._hpBarTimer = 2.0;

      const dogHit = z.type === 'hound_z' ? global.CanineMotion.chestPoint(z) : null;
      const impactOffset = hitArmor && !hitPot ? Math.min(42,z.width*.34) : z.width*.15;
      const hitX = (metalPoint?.x ?? source?._hitX ?? dogHit?.x ?? z.x - z.hitDir * impactOffset) + (Math.random()-.5)*(source?._hitX==null?9:4);
      const hitY = metalPoint ? metalPoint.y : dogHit ? dogHit.y : hitPot ? feet - hh*.87 :
        (source && Number.isFinite(source._hitY))
          ? Math.max(feet - hh*.91, Math.min(feet - 18, source._hitY))
          : feet - hh*(.42 + Math.random()*.28);
      if(eng.fieldKit?.charge&&dmg>0&&!hitArmor&&!oldShield&&!oldArmor)
        global.Trophies.contact(eng,z,source,dir,isSecondary,hitX,hitY);

      // 2. Mad Scientist ("Очкарик-мутант") ENRAGES & Sprints on First Wound!
      if (!z.isBoss && z.hp > 0 && z.enragesOnHit && !z.enraged) {
        z.enraged = true;
        z.speed = (z.baseSpeed || z.speed) * (z.enrageMult || 1.72);
        vfx.spawnBurst(z.x, feet - hh * 0.82, '#ff3b4a', 10, true);
      }

      // Some painted rigs retain a full silhouette until they fall. Apply
      // the wound now but release the matching fragment only at collapse.
      if (!z.isBoss && !z.isMiniBoss && z.type !== 'hound_z' && z.hp > 0) {
        const wid0 = source ? (source.id || source.weaponId || '') : '';
        const heavyLimber = !!(isCrit || (source && (source.isMelee || source.isExplosive || source.isSniper || wid0 === 'deagle' || wid0 === 'shotgun' || wid0 === 'doublebarrel' || wid0 === 'spas12' || wid0 === 'ak47' || wid0 === 'm4laser' || wid0 === 'scar')));
        const armThresh = heavyLimber ? 0.86 : 0.68;
        if (!z.armLost && !z.hasShield && z.hp <= z.maxHp * armThresh) {
          z.armLost = true;
          z.woundStage = Math.max(z.woundStage || 0, 1);
          if (!z.enraged) z.speed = Math.max(46, z.speed * 0.84);
          if (z._paintedPose?.detachable === false) z._deferArm = true;
          else vfx.spawnFlyingArm({
            rigKey: z.type, type: z.type, uniform:z.uniform, x: z.x + z.facing * 20, y: feet - hh * 0.46,
            ...global.Walker2D?.fragmentPose(z,'arm'),
            groundY: (eng.groundY || eng.laneBottom) + 6, dir: dir || 1,
            height: z.height, flipX: -z.facing, blood: z.blood
          });
          vfx.addBloodBurst(z.x + z.facing * 16, feet - hh * 0.46, dir, 42, z.blood);
        }
        if (!z.legCrippled && z.hp <= z.maxHp * 0.44) {
          z.legCrippled = true;
          z.woundStage = Math.max(z.woundStage || 0, 2);
          if (z._paintedPose?.detachable === false) z._deferLeg = true;
          else vfx.spawnFlyingLeg({
            rigKey: z.type, type: z.type, uniform:z.uniform, x: z.x - z.facing * 8, y: feet - hh * 0.22,
            ...global.Walker2D?.fragmentPose(z,'leg'),
            groundY: (eng.groundY || eng.laneBottom) + 6, dir: dir || 1,
            height: z.height * 0.92, flipX: -z.facing, blood: z.blood
          });
          vfx.addBloodBurst(z.x - z.facing * 6, feet - hh * 0.20, dir, 40, z.blood);
        }
      }

      if (!z.isBoss && knockback >= 140) {
        z.vx = dir * knockback;
        z.recoilV = 0;
        z.stagger = Math.max(z.stagger || 0, Math.min(0.22, (knockback - 95) / 1150));
      } else if (!z.isBoss && knockback > 0) {
        // Apply the impulse over several frames instead of teleporting the mesh
        // away from the contact effect in the same frame.
        z.recoilV = dir * Math.min(126, knockback * 1.1);
      }

      const pellet = source?.pellets > 1;
      const repeat = pellet && z._pelletTime===eng.time && z._pelletArmor===hitArmor;
      if (!isSecondary) {
        const wid = source ? (source.id || source.weaponId) : null;
        if(eng.journey?.relief?.ready)global.Relief.tag(eng,z,dir);
        global.EventBus.emit('combat:hit', { zombie: z, damage: dmg, isCrit: isCrit, hitArmor: hitArmor, isPot: hitPot, broken, weaponId: wid });
        // One readable contact per target and surface in a volley. All
        // pellets still apply independent damage, armour loss and knockback.
        if (repeat && z._pelletMark) {
          vfx.promoteImpact(z._pelletMark, isCrit, broken || z.hp<=0);
        } else {
          const mark = vfx.addImpactDecal(hitX,hitY,z.hitDir,z.blood,isCrit,hitArmor,hitPot,broken || z.hp<=0,eng.shore ? null : z.uid);
          if (mark) {
            mark.counter=!!counterHit;
            mark.precise=source?.precise || source?.pierFocus;
            mark.through=source?.through;
            mark.scatter=pellet && !eng.shore;
            mark.punch=source?.isSniper || wid==='deagle' || source?.isRailgun;
          }
          if (pellet) {
            z._pelletTime=eng.time;
            z._pelletArmor=hitArmor;
            z._pelletMark=mark;
          }
        }
      }

      if (hitPot || hitArmor) {
        const sparkCol = hitPot ? '#fde047' : '#60a5fa';
        const chips = broken ? 9 : repeat ? 0 : 4;
        for (let s = 0; s < chips; s++) {
          vfx.particles.push({
            x: hitX, y: hitY,
            vx: -dir * (80 + Math.random() * 190) + (Math.random() - 0.5) * 160,
            vy: -95 - Math.random() * 185,
            size: 1.5 + Math.random() * 1.5,
            color: sparkCol, shard:true,
            additive: true,
            life: 0.22 + Math.random() * 0.16,
            maxLife: 0.38
          });
        }
      } else {
        // Visceral arterial spray + pavement blood spatters ("месиво" feel!) + close-quarters grime on hero!
        const widRapid = source ? (source.id || source.weaponId || '') : '';
        const isRapid = widRapid === 'mech' || widRapid === 'minigun' || widRapid === 'm249' || widRapid === 'flamer' || widRapid === 'chainsaw' || widRapid === 'uzi';
        const dropCnt = isRapid ? (isCrit ? 7 : 4) : (isCrit ? 14 : 9);
        if (!repeat && z.hp>0) vfx.spawnBloodSpray(hitX + dir*18,hitY,dir,z.blood,dropCnt,isCrit ? 1.19 : .94);
        if (!repeat && Math.random() < (isCrit ? 0.65 : 0.28)) {
          vfx.addDecal(z.x + dir * (16 + Math.random() * 28), z.y + 4, 18 + Math.random() * 18, 'splat', z.blood);
        }
        if ((!repeat || z.hp <= 0) && eng.player && Math.abs(z.x - eng.player.x) < 235) {
          // Point-blank slaughter splashes crisp comic blood droplets onto the camera screen edges!
          eng.screenSplatter = Math.min(0.75, (eng.screenSplatter || 0) + (z.hp <= 0 ? 0.22 : 0.05));
        }
      }

      // One small multiplier per volley. Nothing over a focused shot.
      if (!eng.shore && isCrit && !hitArmor && !source?.isMelee && !source?.precise &&
          !eng.rail && eng.time>=(eng._showCritAfter||0) && !repeat && (!z._lastCritAt || (eng.time - z._lastCritAt) > 0.34) && vfx.texts.length < 5) {
        eng._showCritAfter=eng.time+1.38;
        z._lastCritAt = eng.time;
        const critLbl = '×2';
        vfx.addText(
          z.x + (Math.random() - 0.5) * 14,
          feet - hh - 12,
          critLbl,
          '#fde047',
          false,
          { kind: 'crit' }
        );
      }

      if (z.hp <= 0) {
        const direct = !eng.shore && !isSecondary && !source?.isMelee && Number.isFinite(source?._hitY);
        // Keep the entire shotgun volley centred on its first visible contact.
        const contactY = repeat && z._pelletMark ? z._pelletMark.y : hitY;
        this.killZombie(z, dir, eng, isCrit, source, direct ? contactY : null);
      }
    },

    killZombie(z, dir, eng, wasCrit, source, contactY = null) {
      if (!z || z._dead) return;
      z._dead = true;
      const hh = global.ZDPuppet?.visualHeight(z) ?? z.height;
      const feet = z.y - (z.jumpZ || 0);
      const zombies = global.EnemySystem.zombies;
      const vfx = global.VfxSystem;
      const idx = zombies.indexOf(z);
      if (idx !== -1) zombies.splice(idx, 1);

      eng.kills += 1;
      if(z.wire)global.Wire.sever(eng,z);
      if (z.railJump && eng.rail) eng.rail.intercepted++;
      if (global.PropsSystem?.carryingBioCase) global.Extraction.charge(eng,z);
      if (eng.night) global.Night.charge(eng,z);
      if (eng.route?.posts?.current) global.Checkpoint.kill(eng,z);
      if(eng.journey?.trophy)global.Trophies.kill(eng,z);
      if (eng.nests?.length) global.Hive.nearbyKill(eng,z,source);
      if (eng.convoyVan) global.Convoy.charge(eng,eng.convoyVan,z,source);
      // Only pellets and bodies launched by those pellets carry this shot.
      const volley = source?.pierVolley;
      if (volley && eng.shore) {
        volley.count++;
        eng.shore.bestVolley = Math.max(eng.shore.bestVolley, volley.count);
        if (eng.shore.shot === volley && eng.shore.impact?.t === volley.t) {
          eng.shore.impact.count = volley.count;
        }
      }
      if (z.isHuntTarget || z.guardOf) global.Hunt.onKill(eng,z);
      // Hazmat Bio-Zombie leaves BOTH a bubbling toxic puddle AND a 3.0s lingering Poison Gas Cloud!
      const zDef = global.GameData.ZOMBIES[z.type];
      if (zDef && zDef.dropsAcidOnDeath) {
        if (global.PropsSystem) global.PropsSystem.addAcidPool(z.x, (eng.groundY || eng.laneBottom) + 4, 58);
        this.toxicClouds.push({
          x: z.x, y: (eng.groundY || eng.laneBottom) - 72,
          r: 108, life: 3.0, maxLife: 3.0, tickCd: 0.45
        });
      }
      // Breached Firefighter Air-Tank explodes immediately on death!
      if (z.type === 'firefighter' && z.tankBreached > 0 && !z._tankDetonated) {
        z._tankDetonated = true;
        this.triggerExplosion(z.x, z.y - 62, 165, 160, false, '#f97316', { isExplosive: true }, eng);
      }
      if (z.type === 'overlord') eng.bossPhase3Red = false;
      const comboStep = eng.blackoutTimer > 0 ? 2 : 1;
      eng.combo += comboStep;
      eng.comboTimer = 4.0;

      // Killstreak Combo Cash Bonuses (rewarded in BOTH Campaign & Endless!)
      const streakMap = { 5:35, 12:60, 20:95, 30:140, 45:200 };
      // During a blackout a +2 kill can cross a bonus without landing on it.
      const rewardAt = streakMap[eng.combo] ? eng.combo : comboStep===2 ? eng.combo-1 : 0;
      const cash = streakMap[rewardAt];
      if (!eng.shore && cash) {
        eng.furyTimer = 5.5;
        eng.lootCash += cash;
        // Keep the banner channel free for hazards such as the train braking.
        vfx.addText(
          z.x, feet - hh - 34,
          global.I18n.t('comboCashPopup', { n: cash }),
          '#facc15', true,
          { kind: 'comboCash', amount: cash, format: (v) => global.I18n.t('comboCashPopup', { n: v }) }
        );
        vfx.addFlyingCoin(z.x - eng.cameraX, feet - hh * 0.5, false);
      }

      if (eng.survival) global.Survival.killed(eng,z);

      // If Bucket-Head still had his pot when blown up, knock it flying off now!
      if (z.hasPotHelmet && !z.potLost) {
        z.potLost = true;
        vfx.spawnFlyingPot(z.x, feet - hh * 0.85, eng.groundY || eng.laneBottom, dir || 1,z);
      }

      // A shield which survived the shot still leaves the hand. It has
      // no second hit window. The gameplay projectile belongs to a break.
      if(z.type==='riot'&&z.hasShield&&!z.shieldLost){
        z.shieldLost=true;
        const a=z._paintedPose?.shield,k=z.roadScale||1;
        vfx.spawnFlyingShield(z.x+z.facing*(a?-a[0]*k:24),a?z.y-(z.jumpZ||0)+a[1]*k:feet-hh*.56,
          eng.groundY||eng.laneBottom,dir||1,z);
      }
      const rigKey = z.type;
      const isBladeSplit = !z.isBoss && source && (source.meleeStyle === 'katana' || source.meleeStyle === 'lightsaber');
      const isChainsaw = !z.isBoss && source && source.meleeStyle === 'chainsaw';
      const isCryoShatter = !z.isBoss && (z.freezeTimer > 0.3 || (source && source.isCryo));
      const isZapKill = !z.isBoss && source && (source.isTesla || source.isPlasma || source.isRailgun || source.trophy==='arc');
      const deathStyle = isCryoShatter ? 'cryo' : (isZapKill ? 'zap' : (isChainsaw ? 'shred' : 'normal'));
      const killedByWid = source ? (source.id || source.weaponId || null) : null;
      global.EventBus.emit('enemy:killed', { zombie: z, dir: dir, combo: eng.combo, deathStyle: deathStyle, weaponId: killedByWid, isCrit: !!wasCrit });

      if (isCryoShatter) {
        vfx.spawnBurst(z.x, feet - hh * 0.5, '#7dd3fc', 24, true);
        vfx.spawnBurst(z.x, feet - hh * 0.5, '#e0f2fe', 14, true);
        vfx.spawnRing(z.x, feet - hh * 0.45, 76, '#38bdf8');
      } else {
        const wid = source ? (source.id || source.weaponId) : '';
        const shotgunOrBlast = !!(source && (source.isExplosive || source.isRocket || wid === 'shotgun' || wid === 'doublebarrel' || wid === 'spas12'));
        const heavyBlast = !!(shotgunOrBlast || wid === 'deagle' || wid === 'ak47' || wid === 'scar');
        const decap = !vfx.reduced && !z.isBoss && z.type !== 'hound_z' && !isZapKill &&
          (wasCrit || isChainsaw || (source && source.isSniper) || (heavyBlast ? Math.random() < 0.62 : Math.random() < 0.36));
        const floorG = z.y + 8;

        // Huge Zombie Diary crimson arterial burst right on neck/torso!
        vfx.addBloodBurst(source?._hitX??z.x, contactY ?? feet - hh * (decap ? 0.68 : 0.52), dir || 1, z.isBoss ? 92 : (heavyBlast ? 72 : 58), z.blood);

        if (decap) {
          vfx.spawnFlyingHead({
            rigKey: rigKey,
            type: rigKey, uniform:z.uniform,
            x: z.x,
            y: feet - hh * 0.785,
            ...global.Walker2D?.fragmentPose(z,'head'),
            groundY: floorG,
            dir: dir || 1,
            height: z.height * 1.06,
            flipX: -z.facing,
            blood: z.blood
          });
        }
        let armLost = !!z.armLost, legLost = !!z.legCrippled;
        if (!vfx.reduced && !z.isBoss && z.type !== 'hound_z') {
          const sever = heavyBlast || wasCrit || Math.random() < .55;
          if (z._deferArm || (sever && !armLost)) {
            armLost = true;
            vfx.spawnFlyingArm({
              rigKey: rigKey, type: rigKey, uniform:z.uniform,
              x: z.x + z.facing * 14, y: feet - hh * 0.48,
              ...global.Walker2D?.fragmentPose(z,'arm'),
              groundY: floorG, dir: dir || 1,
              height: z.height, flipX: -z.facing, blood: z.blood
            });
          }
          if (z._deferLeg || (sever && !legLost && (heavyBlast || Math.random() < .48))) {
            legLost = true;
            vfx.spawnFlyingLeg({
              rigKey: rigKey, type: rigKey, uniform:z.uniform,
              x: z.x - z.facing * 10, y: feet - hh * 0.24,
              ...global.Walker2D?.fragmentPose(z,'leg'),
              groundY: floorG, dir: dir || 1,
              height: z.height, flipX: -z.facing, blood: z.blood
            });
          }
        }

        // Persistent mangled corpse + Physical Domino Bowling ONLY on actual point-blank shotguns, explosives, or blade cleave (NEVER single-shot pistols/rifles like Deagle!)
        const distFromHero = eng.player ? Math.abs(z.x - eng.player.x) : 999;
        const dominoEligible = !!source?.boot || !!source?.ram || !z.isBoss && distFromHero < 285
          && (shotgunOrBlast || isBladeSplit || (source && source.isCrossbow));
        const punch = source?.boot || shotgunOrBlast || source?.isSniper || source?.volley?.heavyRound || isBladeSplit ? 1 : wasCrit ? .82 : heavyBlast ? .58 : .25;
        const corpse = {
          heavy: punch >= .82 || !!source?.precise,
          hitHeight:z.hitHeight ?? .54,
          lift: z.isBoss || z.isMiniBoss ? 0 : Math.max(0,punch-.4)*25,
          jumpZ: z.jumpZ || 0,
          spriteKey: z.spriteKey,
          rigKey: rigKey,
          type: rigKey, uniform:z.uniform,
          bossId: z.bossId || (z.isBoss ? z.type : null),
          blood: z.blood || '#dc2626',
          decapitated: decap,
          splitHalf: !vfx.reduced && armLost,
          legCrippled: !vfx.reduced && legLost,
          hasArmor: z.armor > 0 && !z.potLost && !z.shieldLost,
          phaseSeed: z.phaseOffset || 0,
          walkDistance: z.walkDistance ?? 0, stridePhase: z._visualStride || 0,
          lastPaintedPose: z._paintedPose, roadScale:z.roadScale, floorOffset:z.floorOffset,
          moveBlend: z._moveBlend || 0,
          fallDir: dir || -z.facing || 1,
          fallTime: z.isBoss ? (z.type==='overlord' ? .92 : .86) : .54 - .095*punch,
          age: 0,
          deathStyle: deathStyle,
          x: z.x, y: z.y,
          width: z.width, height: z.height,
          facing: z.facing,
          vx: (dir || 1) * (z.isBoss ? 49 : (dominoEligible ? 310 : 82+punch*108)),
          dominoActive: dominoEligible,
          pierVolley: volley,
          dominoDir: dir || 1,
          dominoDmg: Math.max(26, Math.round(z.maxHp * 0.44)),
          dominoHits: 0,
          angle: 0,
          targetAngle: (dir || 1) * 1.48,
          life: 9.5, maxLife: 9.5
        };
        if (z.duel || z.isMiniBoss) {
          corpse.rigPose=z.rigPose;
          corpse.animTime=z.animTime;
          corpse.day=z.duel?.day || 0;
          corpse.plates=z.duel?.plates || 0;
          corpse.backWeakTimer=z.backWeakTimer || 0;
          corpse.bossDrop=z.duel?.action;
          corpse.spinning=z.state==='whirlwind' && z.whirlSpin;
          corpse.vx+=z.chargeDir && z.duel && global.BossAttacks.rushes[z.duel.action]?.[0]===z.state ? z.chargeDir*119 : 0;
        }
        if (source?.ram) {
          const order = Math.min(3, source.impactIndex-1);
          corpse.ram = true;
          corpse.heavy = true;
          corpse.hitHeight = .23;
          corpse.vx = 523 - order*30;
          corpse.fallTime = .57 + .036*order;
          corpse.lift = 54 + 11*order;
          corpse.pierThrow = {start:z.x, contactX:z.x, travel:184+order*28};
        }
        // A field pulse is already a secondary contact. Give it its own
        // fall without enabling penetration or triggering another collision.
        if(source?.trophy&&!z.isBoss&&!z.isMiniBoss){
          const lift=source.trophy==='blast';
          const u=.5+.5*Math.sin(z.phaseOffset||z.x);
          const distance=lift?98+72*u:13+20*u;
          corpse.heavy=lift;
          corpse.energy=lift?'':'tesla';
          corpse.fallTime=lift?.40+.15*u:.52+.12*u;
          corpse.lift=lift?13+18*u:6+u*4;
          corpse.hitHeight=lift?.41:.67;
          corpse.pierThrow={start:z.x,contactX:z.x,travel:corpse.fallDir*distance};
        }
        const pierDomino = !!(eng.shore && source?.isDomino);
        if (eng.shore && !z.isBoss && !z.isMiniBoss && (source?.isBarrel || wid === 'doublebarrel' || source?.pierFocus || pierDomino)) {
          // A close pistol shot tips a walker off balance. The first bodies
          // caught in a blast lift higher; glancing hits send them skidding.
          const drum = source.isBarrel;
          const range = drum ? Math.abs(z.x-source.blastX)/source.blastRadius : distFromHero/460;
          const near = 1-Math.min(1,range);
          let travel = 35 + near*14;
          corpse.fallTime = pierDomino ? .36 : .44;
          corpse.lift = 5;
          if (drum || wid === 'doublebarrel') {
            const index = eng.kills - (eng.shore.shot?.kills ?? eng.kills-1) - 1;
            corpse.fallTime = .335 + near*.18 + Math.max(0,3-index)*.04;
            const airTime = corpse.fallTime * .82;
            corpse.lift = Math.max(3, 170*airTime*airTime-9);
            // Near the drum most of the impulse is vertical. At the edge
            // the pressure spreads out along the boards.
            travel = drum ? 36 + 25*Math.sin(Math.PI*near) + 10*(1-near) : 69 + 29*near;
          }
          corpse.pierThrow = {start:z.x, travel:corpse.fallDir*travel, contactX:z.x};
        }
        // A close kill opens a small gap in a packed line. Only the next
        // ordinary enemy flinches. No extra damage or chain of free kills.
        if (!eng.shore && eng.mode==='campaign' && !z.isBoss && !z.isMiniBoss &&
            !source?.isDomino && !source?.isBarrel && (global.GameData.WEAPON_MAP?.[wid] || shotgunOrBlast)) {
          const close = distFromHero < 196;
          const weight = shotgunOrBlast ? 1 : source?.isSniper || source?.precise ? .88 : wasCrit ? .72 : close ? .58 : .24;
          corpse.fallTime = .57 - weight*.14 + .027*Math.sin(z.x);
          corpse.lift = weight*(close ? 18 : 10);
          let travel = 21+weight*(close?82:55);
          if (contactY != null) {
            // A high hit tips the torso over the heels. A low hit sweeps the
            // legs out. Only the drawn arc changes, never the domino contact.
            const high = Math.max(0, Math.min(1, ((feet-contactY)/hh-.3)*2));
            const kick = Math.min(1, (source.knockback || 95)/300);
            const force = Math.min(1, kick*.77 + (wasCrit ? .28 : 0) + (close ? .18 : 0));
            const scatter = shotgunOrBlast && !source.isSniper;
            travel = 15 + force*(scatter ? 95 : source.isSniper ? 90 : 75) - high*9;
            corpse.fallTime = .59 - .105*force - .09*high + .018*Math.sin(z.x);
            corpse.lift = force*(scatter ? 25 : source.isSniper ? 7 : 12)*(1-.42*high);
          }
          if(source?.volley?.heavyRound){
            const rank=Math.min(2,Math.max(0,eng.kills-source.volley.startKills-1));
            const variation=Math.sin(z.phaseOffset||z.x);
            // The first body snaps back at shoulder height. The last
            // one skids on its heels, never striking a fourth target.
            travel=128+15*rank+12*variation;
            corpse.fallTime=.39+.064*rank+.015*variation;
            corpse.lift=27-9*rank+4*variation;
          }else if (source?.precise) {
            corpse.fallTime=.38;
            corpse.lift=9;
            travel+=18;
          } else if (shotgunOrBlast && source?.volley) {
            // Different launch speeds keep a double kill legible in silhouette.
            const order=eng.kills-source.volley.startKills-1;
            const variation=Math.sin(z.phaseOffset||z.x);
            corpse.fallTime+=Math.min(.11,Math.max(0,order)*.044)+variation*.022;
            corpse.lift+=Math.max(2,15-order*6)+variation*3;
            travel+=Math.min(39,Math.max(0,order)*14)+variation*7;
          }
          // Charged weapons have different impulses. A rail slug punches
          // across the body, plasma lifts, an arc contracts the knees first.
          if(isZapKill){
            const u=.5+.5*Math.sin(2.73*(z.phaseOffset||z.x));
            corpse.energy=wid;
            if(source.isRailgun){
              corpse.heavy=true;corpse.fallTime=.31+.134*u;
              corpse.lift=9+9*u;travel=103+54*u;
            }else if(source.isPlasma){
              corpse.fallTime=.493+.113*u;
              corpse.lift=28+17*u;travel=44+42*u;
            }else{
              corpse.fallTime=.54+.13*u;
              corpse.lift=6+u*5;travel=12+27*u;
            }
          }
          corpse.pierThrow = {start:z.x, contactX:z.x, travel:corpse.fallDir*travel};
          if (close && !dominoEligible) {
            let next, gap=94;
            for (const other of zombies) {
              const d=(other.x-z.x)*corpse.fallDir;
              if (d>=0 && d<gap && !other._dead) { gap=d; next=other; }
            }
            if (next && !next.isBoss && !next.isMiniBoss && !next.armor) {
              next.vx=corpse.fallDir*146;
              next.stagger=Math.max(next.stagger||0,.13);
              next.recoilV=corpse.fallDir*110;
            }
          }
          if ((close || weight>.7) && eng.time-(eng._lastKillBeat??-1)>.38) {
            eng._lastKillBeat=eng.time;
            eng.hitstop=Math.max(eng.hitstop,weight > .8 ? .036 : .019);
          }
        }
        if(source?.bossRush){
          const k=Math.min(4,source.rank||0);
          corpse.heavy=true;corpse.hitHeight=.22;
          corpse.fallTime=.62+k*.028;
          corpse.lift=71+k*14;
          corpse.vx=corpse.fallDir*526;
          corpse.pierThrow={start:z.x,contactX:z.x,travel:corpse.fallDir*(213+32*k)};
        }
        vfx.launchBody(corpse,z,source,eng);
        if(eng.shore&&eng.journey&&source?.isBarrel)global.Mooring.throwBody(eng,corpse,source);
        if (eng.blitz) global.Blitz.launch(eng,z,corpse,source);
        // Domino hits and their secondary explosions append bodies while
        // VFX compacts this list. Trim once at the end of that update.
        vfx.addCorpse(corpse, true);
      }
      if (isChainsaw) {
        vfx.spawnBloodSpray(z.x, feet - hh * 0.5, dir || 1, '#dc1424', 12, 1.1);
        vfx.spawnGibs(z.x, feet - hh * 0.55, '#dc2626', 7, dir, eng.laneTop, eng.laneBottom);
      }

      // Only Bosses / Mini-Bosses drop bonus buff orbs (regular zombies NEVER spam endless buffs!)
      const allowBuffs = !eng.dayConfig || eng.dayConfig.allowCrates !== false;
      // A buff or medkit on the last hit cannot be picked up.
      const lastHit = eng.mode==='campaign' && (z.isBoss && eng.dayConfig?.type==='boss' ||
        z.isHuntTarget && eng.elitesKilled>=eng.dayConfig?.target);
      if (!lastHit)global.FieldAmmo?.offer(eng,z);
      if (!lastHit && allowBuffs && global.PropsSystem && (z.isBoss || z.isMiniBoss)) {
        global.PropsSystem.spawnBuffDrop(z.x, z.y);
      }

      // Visceral blood spray + organic floor blood pool ONLY on ground plane (NEVER mid-air wallSplat circles!)
      vfx.spawnBloodSpray(source?._hitX??z.x, contactY ?? feet - hh * 0.56, dir || 1, z.blood, z.isBoss ? 16 : wasCrit ? 14 : 9, wasCrit ? 1.35 : 1.08);
      vfx.spawnGibs(z.x, feet - hh * 0.58, z.blood, z.isBoss ? 5 : 2, dir, eng.laneTop, eng.laneBottom);
      // TNT Dynamite Exploder massive blast (sets hero burning for 2s if caught in blast radius)!
      if (z.explodes) {
        // Use the last visible abdominal blister as the centre of the
        // flash. Keep the existing blast test, including shield cover.
        const pose=z._paintedPose,core=pose?.core,k=z.roadScale||1;
        const origin=core&&pose.cast===17&&Math.abs(eng.time-pose.source.time)<.16?
          {x:z.x-z.facing*core[0]*k,y:feet+core[1]*k}:null;
        this.triggerExplosion(z.x, z.y - 42, z.explodeRadius, 155, true, '#f97316', { isExplosive: true, fromExploder: true }, eng, null, origin);
      }
      // Lv.5 Cryo Evolution: Frozen zombies shatter into frosty splinters on death!
      if (source && source.evoFrostShatter && (z.freezeTimer || 0) > 0) {
        vfx.spawnRing(z.x, z.y - z.height * 0.45, 95, '#38bdf8');
        vfx.spawnBurst(z.x, z.y - z.height * 0.45, '#bae6fd', 10, true);
        // A lethal shard removes its victim immediately.
        const zs = global.EnemySystem.zombies.slice();
        for (let k = 0; k < zs.length; k++) {
          const oz = zs[k];
          if (oz && oz !== z && !oz._dead && oz.hp > 0 && Math.abs(oz.x - z.x) <= 95) {
            oz.freezeTimer = Math.max(oz.freezeTimer || 0, 2.0);
            this.damageZombie(oz, Math.round((source.damage || 30) * 0.65), 80, oz.x >= z.x ? 1 : -1, true, { isCryo: true }, eng);
          }
        }
      }

      // Per-Zombie Coin Drops ONLY in Endless Horde Waves (tightly balanced so money never inflates!)
      if (eng.mode === 'endless') {
        const cashVal = Math.max(1, Math.round(z.reward * 1.35 * eng.player.stats.cashMult));
        eng.lootCash += cashVal;
        vfx.addText(z.x, z.y - z.height * 0.68, global.I18n.t('cashGain', { n: cashVal }), '#fde047', false, {
          kind: 'cash', amount: cashVal, format: (v) => global.I18n.t('cashGain', { n: v })
        });
        vfx.addFlyingCoin(z.x - eng.cameraX, z.y - z.height * 0.5, false);
      }

      // Award hero XP quietly (ZERO gem drops from zombies during combat!)
      global.SaveManager.addXp(z.isBoss ? 90 : 8);

      if (!lastHit && !eng.shore && (z.isBoss || Math.random() < 0.12) && eng.player.hp < eng.player.maxHp * 0.90) {
        this.pickups.push({ type: 'medkit', x: z.x - 18, y: z.y, life: 16 });
      }
    },

    _updatePickups(dt, eng) {
      const p = eng.player;
      const radius = p.stats.pickupRadius;
      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const it = this.pickups[i];
        it.life -= dt;
        if(it.type==='ammo' && global.FieldAmmo.flight(it,dt))continue;
        const dx = p.x - it.x;
        const dy = p.y - it.y;
        const dist = Math.hypot(dx, dy);
        if (dist < radius * 2.1) {
          it.x += (dx / Math.max(1, dist)) * (it.type==='ammo'?548:390) * dt;
          it.y += (dy / Math.max(1, dist)) * 220 * dt;
        }
        if (dist < 38) {
          this._collectPickup(it, eng);
          this.pickups.splice(i, 1);
          continue;
        }
        if (it.life <= 0) this.pickups.splice(i, 1);
      }
    },

    _collectPickup(it, eng) {
      const vfx = global.VfxSystem;
      global.EventBus.emit('pickup:collected', { type: it.type, value: it.value });
      if (it.type === 'coin') {
        eng.lootCash += it.value;
        vfx.addText(eng.player.x, eng.player.y - 235, global.I18n.t('cashGain', { n: it.value }), '#facc15', false, {
          kind: 'cash', amount: it.value, format: (v) => global.I18n.t('cashGain', { n: v })
        });
        vfx.addFlyingCoin(it.x - eng.cameraX, it.y - 24, false);
      } else if (it.type === 'gem') {
        // Gems are never dropped or collected during combat by design
        return;
      } else if (it.type === 'medkit') {
        if (eng.runLoot) eng.runLoot.medkits++;
        const heal = Math.min(eng.player.maxHp - eng.player.hp, Math.round(eng.player.maxHp * 0.30 * (eng.player.stats?.healMult || 1)));
        eng.player.hp = Math.min(eng.player.maxHp, eng.player.hp + heal);
        vfx.addText(eng.player.x, eng.player.y - 240, global.I18n.t('hpGain', { n: heal }), '#4ade80', true, {
          kind: 'hp', amount: heal, format: (v) => global.I18n.t('hpGain', { n: v })
        });
      } else if (it.type === 'ammo') {
        global.FieldAmmo.collect(eng,it);
      }
    }
  };

  global.CombatSystem = CombatSystem;
})(window);
