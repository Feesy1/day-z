(function (global) {
  'use strict';

  const CombatSystem = {
    bullets: [],
    enemyProjectiles: [],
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
      this.bullets = [];
      this.enemyProjectiles = [];
      this.grenades = [];
      this.pickups = [];
      this.toxicClouds = [];
      this.bioCocoons = [];
      this.skyStrikes = [];
      this.bossBeams = [];
    },

    update(dt, eng) {
      this._updateBullets(dt, eng);
      this._updateEnemyProjectiles(dt, eng);
      this._updateGrenades(dt, eng);
      this._updatePickups(dt, eng);
      this._updateToxicClouds(dt, eng);
      this._updateBioCocoons(dt, eng);
      this._updateSkyStrikes(dt, eng);
      this._updateBossBeams(dt, eng);
    },

    _updateBullets(dt, eng) {
      const vfx = global.VfxSystem;
      const zombies = global.EnemySystem.zombies;
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        const prevX = (b.prevX !== undefined) ? b.prevX : b.x;
        const prevY = b.y;
        const mx = b.vx * dt;
        const my = b.vy * dt;
        b.x += mx;
        b.y += my;
        b.prevX = b.x;
        const stepDist = Math.hypot(mx, my);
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

        let remove = b.distLeft <= 0 || b.x < 10 || b.x > eng.worldWidth - 10;
        const segMinX = Math.min(prevX, b.x);
        const segMaxX = Math.max(prevX, b.x);

        if (!remove && global.PropsSystem) {
          // 1. Shootable Exploding Fuel Barrels (Supply Crates are walk-pickup ONLY — bullets NEVER stop on crates!)
          const barrels = global.PropsSystem.barrels;
          for (let k = barrels.length - 1; k >= 0; k--) {
            if (k >= barrels.length) k = barrels.length - 1;
            if (k < 0) break;
            const bar = barrels[k];
            if (!bar || bar.exploded) continue;
            if (segMaxX >= bar.x - 40 && segMinX <= bar.x + 40 && Math.abs(b.y - (bar.y - 48)) < 120) {
              global.PropsSystem.damageBarrel(bar, b.damage, eng);
              if (b.isRocket || b.isPlasma) {
                this.triggerExplosion(bar.x, b.y, b.splashRadius, b.damage, false, b.isPlasma ? '#c084fc' : '#f97316', b, eng);
              }
              remove = true;
              break;
            }
          }
          // 1b. Interactive Street Hazards (pass-through once triggered so active Alarm Cars & Shock Puddles NEVER block bullets!)
          if (!remove && global.PropsSystem.streetHazards && global.PropsSystem.streetHazards.length) {
            const hazards = global.PropsSystem.streetHazards;
            for (let k = hazards.length - 1; k >= 0; k--) {
              const hz = hazards[k];
              if (!hz || hz.triggered || hz.exploded) continue;
              if (segMaxX >= hz.x - 115 && segMinX <= hz.x + 115 && Math.abs(b.y - (hz.y - 78)) < 145) {
                global.PropsSystem.damageStreetHazard(hz, b.damage, eng);
                if (b.isRocket || b.isPlasma) {
                  this.triggerExplosion(hz.x, hz.y, b.splashRadius, b.damage, false, b.isPlasma ? '#c084fc' : '#f97316', b, eng);
                }
                remove = true;
                break;
              }
            }
          }
          // 2. Shootable Viral Bio-Cocoons ('purge_nests' missions!)
          if (!remove && global.PropsSystem.nests && global.PropsSystem.nests.length) {
            const nests = global.PropsSystem.nests;
            for (let k = nests.length - 1; k >= 0; k--) {
              const ns = nests[k];
              if (!ns || ns.destroyed) continue;
              if (segMaxX >= ns.x - 56 && segMinX <= ns.x + 56 && Math.abs(b.y - (ns.y - 68)) < 135) {
                global.PropsSystem.damageNest(ns, b.damage, eng);
                if (b.isRocket || b.isPlasma) {
                  this.triggerExplosion(ns.x, b.y, b.splashRadius, b.damage, false, b.isPlasma ? '#c084fc' : '#f97316', b, eng);
                  remove = true;
                } else {
                  b.pierceLeft--;
                  if (b.pierceLeft <= 0) remove = true;
                }
                break;
              }
            }
          }
        }
        // 2b. Shootable Matriarch Live Bio-Cocoons (destroy before 4s hatch!)
        if (!remove && this.bioCocoons.length) {
          for (let k = this.bioCocoons.length - 1; k >= 0; k--) {
            const cc = this.bioCocoons[k];
            if (!cc || cc.hp <= 0) continue;
            if (segMaxX >= cc.x - 38 && segMinX <= cc.x + 38 && Math.abs(b.y - (cc.y - 42)) < 98) {
              cc.hp -= b.damage;
              cc.hitFlash = 0.08;
              vfx.spawnBurst(cc.x, cc.y - 36, '#84cc16', 6, true);
              if (cc.hp <= 0) {
                vfx.spawnRing(cc.x, cc.y - 32, 62, '#a3e635');
                const langC = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
                vfx.addText(cc.x, cc.y - 96, langC === 'ru' ? '💥 КОКОН РАЗБИТ!' : '💥 COCOON CRUSHED!', '#a3e635', true);
                this.bioCocoons.splice(k, 1);
              }
              b.pierceLeft--;
              if (b.pierceLeft <= 0) remove = true;
              break;
            }
          }
        }

        if (!remove) {
          // Continuous swept segment hit-test sorted strictly by forward distance from hero!
          const bDir = b.vx >= 0 ? 1 : -1;
          const pX = eng.player ? eng.player.x : prevX;
          let candidates = [];
          for (let j = zombies.length - 1; j >= 0; j--) {
            const z = zombies[j];
            if (!z || z._dead || z.hp <= 0) continue;
            if (z.x < eng.cameraX - 48 || z.x > eng.cameraX + eng.viewWidth + 48) continue;
            if (b.hitIds[z.uid]) continue;
            if ((z.x - pX) * bDir < -48) continue;
            const halfW = Math.min(82, z.width * 0.50);
            const hitTol = Math.max(z.height * 0.88, 122);
            if (segMaxX >= z.x - halfW && segMinX <= z.x + halfW && Math.abs(b.y - (z.y - z.height * 0.45)) < hitTol) {
              candidates.push(z);
            }
          }
          if (candidates.length > 1) {
            candidates.sort((a, c) => ((a.x - pX) * bDir) - ((c.x - pX) * bDir));
          }
          for (let ci = 0; ci < candidates.length; ci++) {
            const z = candidates[ci];
            if (!z || z._dead || z.hp <= 0) continue;
            b.hitIds[z.uid] = true;
            if (b.isRocket || b.isPlasma) {
              this.triggerExplosion(z.x, b.y, b.splashRadius, b.damage, false, b.isPlasma ? '#c084fc' : '#f97316', b, eng);
              remove = true;
              break;
            } else {
              const bHitDir = b.vx >= 0 ? 1 : -1;
              const shieldBlocksBullet = !!(z.hasShield && z.armor > 0 && bHitDir !== z.facing && !(z.exposedTimer > 0) && !b.isFlame);
              this.damageZombie(z, b.damage, b.knockback, bHitDir, false, b, eng);
              if (b.isSniperBullet && vfx.spawnMachRing) vfx.spawnMachRing(z.x, b.y);
              if (b.isCrossbow) {
                this.triggerExplosion(z.x, b.y, b.splashRadius || 95, Math.round(b.damage * 0.58), false, '#fb923c', b, eng);
              }
              if ((b.weaponId === 'shotgun' || b.weaponId === 'spas12' || b.weaponId === 'doublebarrel') && Math.abs(z.x - eng.player.x) < 175) {
                eng.hitstop = Math.max(eng.hitstop, 0.02);
              }
              if (shieldBlocksBullet) {
                b.pierceLeft = 0;
                remove = true;
                break;
              }
              b.pierceLeft -= 1;
              if (b.pierceLeft <= 0) {
                remove = true;
                break;
              }
            }
          }
        }

        if (remove) {
          if ((b.isRocket || b.isPlasma) && b.distLeft <= 0) {
            this.triggerExplosion(b.x, b.y, b.splashRadius, b.damage, false, b.isPlasma ? '#c084fc' : '#f97316', b, eng);
          }
          this.bullets.splice(i, 1);
        }
      }
    },

    launchMortar(x, y, targetX, groundY, flightTime, damage, radius, aimed = false) {
      this.enemyProjectiles.push({
        isIncendiaryMortar:true, noGravity:true, aimed, targetX, groundY,
        x, y, originX:x, originY:y, flightTime, flightAge:0,
        vx:(targetX-x)/flightTime, vy:0, life:flightTime, damage, radius
      });
    },

    _updateEnemyProjectiles(dt, eng) {
      const p = eng.player;
      const vfx = global.VfxSystem;
      const lang = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
        const ep = this.enemyProjectiles[i];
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

        const hitW = (p.inMech ? 68 : (ep.isEnergySlash || ep.isReactorWave ? 48 : 42));
        const hitPlayer = !ep.isIncendiaryMortar && !ep._hitPlayer && Math.abs(ep.x - p.x) < hitW && ep.y >= p.y - (p.inMech ? 240 : 195) && ep.y <= p.y + 18;
        if (hitPlayer) {
          if (p.dashTimer > 0 || p.invuln > 0) {
            // Player dashed through Butcher Hook -> snaps chain & exposes Butcher!
            if (ep.isButcherHook && ep.owner && !ep.owner._dead) {
              ep.owner.exposedTimer = Math.max(ep.owner.exposedTimer || 0, 1.65);
              vfx.spawnRing(p.x, p.y - 98, 95, '#38bdf8');
              vfx.addText(p.x, p.y - 230, lang === 'ru' ? '⚡ УШЁЛ ОТ КРЮКА!' : '⚡ HOOK DODGED!', '#38bdf8', true);
              this.enemyProjectiles.splice(i, 1);
              continue;
            }
          } else {
            if (ep.isButcherHook) {
              global.PlayerSystem.damagePlayer(Math.round(ep.damage * 0.65), eng);
              if (!p.inMech && ep.owner && !ep.owner._dead) {
                p.hookPullTimer = 0.95;
                p.hookPullSource = ep.owner;
                vfx.addText(p.x, p.y - 236, lang === 'ru' ? '🪝 ПОЙМАН КРЮКОМ! ЖМИ [SHIFT]!' : '🪝 HOOKED! PRESS [SHIFT]!', '#f87171', true);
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
              global.PlayerSystem.damagePlayer(ep.damage, eng);
              vfx.spawnBurst(ep.x, ep.y, ep.isEnergySlash ? '#f43f5e' : (ep.isReactorWave ? '#f59e0b' : '#fb923c'), 12, true);
              if (!ep.isBoomerangCleaver) {
                this.enemyProjectiles.splice(i, 1);
                continue;
              }
            } else {
              global.PlayerSystem.damagePlayer(ep.damage, eng);
              if (ep.isConcreteRock && !p.inMech) {
                p.x += (ep.vx >= 0 ? 1 : -1) * 32;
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
          if (ep.isIncendiaryMortar) {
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
        if (cc.hitFlash > 0) cc.hitFlash -= dt;
        cc.timer -= dt;
        if (cc.timer <= 0) {
          vfx.spawnRing(cc.x, cc.y - 26, 75, '#84cc16');
          vfx.spawnBurst(cc.x, cc.y - 30, '#a3e635', 12, true);
          vfx.addText(cc.x, cc.y - 105, lang === 'ru' ? '☣ ВЫЛУПИЛСЯ!' : '☣ HATCHED!', '#a3e635', true);
          if (global.EnemySystem && global.EnemySystem.spawnZombieAt) {
            const hpSc = eng.dayConfig ? eng.dayConfig.hpScale * 0.78 : 1.0;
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
        st.timer -= dt;
        if (st.timer <= 0) {
          this.skyStrikes.splice(i, 1);
          const gy = eng.groundY || eng.laneBottom;
          if (st.kind === 'lightning') {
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
            if (p && !(p.dashTimer > 0) && Math.abs(p.x - st.x) <= st.radius) {
              global.PlayerSystem.damagePlayer(st.damage, eng);
            }
          } else if (st.kind === 'acid_rain') {
            if (global.PropsSystem) global.PropsSystem.addAcidPool(st.x, gy + 2, 54);
            vfx.spawnRing(st.x, gy - 8, st.radius, '#84cc16');
            vfx.spawnBurst(st.x, gy - 14, '#a3e635', 10, true);
            if (p && !(p.dashTimer > 0) && Math.abs(p.x - st.x) <= st.radius) {
              global.PlayerSystem.damagePlayer(st.damage, eng);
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
        if (!bm || !bm.owner || bm.owner._dead || bm.owner.hp <= 0) {
          this.bossBeams.splice(i, 1);
          continue;
        }
        const bDir = bm.dir || bm.owner.facing || -1;
        bm.dir = bDir;
        bm.x = (bm.owner.x || 0) + bDir * 66;
        bm.y = (bm.owner.y || 0) - (bm.owner.height || 300) * 0.50;
        if (bm.charge > 0) {
          bm.charge -= dt;
        } else {
          bm.active -= dt;
          bm.tickCd = (bm.tickCd || 0) - dt;
          if (bm.tickCd <= 0 && p && !(p.dashTimer > 0) && !eng.ended) {
            const dx = (p.x - bm.x) * bDir;
            if (dx >= 0 && dx <= (bm.length || 820)) {
              bm.tickCd = 0.28;
              global.PlayerSystem.damagePlayer(bm.damage || 18, eng);
              eng.addShake(6.5, 0.14);
            }
          }
          if (bm.active <= 0) this.bossBeams.splice(i, 1);
        }
      }
    },

    _updateGrenades(dt, eng) {
      const zombies = global.EnemySystem.zombies;
      const vfx = global.VfxSystem;
      for (let i = this.grenades.length - 1; i >= 0; i--) {
        const g = this.grenades[i];
        g.vy += 940 * dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.rot += 10 * dt;
        g.fuse -= dt;

        if (g.fromLauncher && Math.random() < 0.45) {
          vfx.spawnSmoke(g.x, g.y, 5);
        }

        let detonate = false;
        if (g.fromLauncher) {
          for (let j = 0; j < zombies.length; j++) {
            const z = zombies[j];
            if (!z || z._dead || z.hp <= 0) continue;
            if (Math.abs(g.x - z.x) < z.width * 0.52 && g.y >= z.y - z.height * 0.95 && g.y <= z.y + 12) {
              detonate = true; break;
            }
          }
          if (!detonate && global.PropsSystem) {
            const bars = global.PropsSystem.barrels.slice();
            for (let k = 0; k < bars.length; k++) {
              if (!bars[k] || bars[k].exploded) continue;
              if (Math.abs(g.x - bars[k].x) < 42 && Math.abs(g.y - (bars[k].y - 45)) < 80) {
                global.PropsSystem.damageBarrel(bars[k], g.damage, eng);
                detonate = true; break;
              }
            }
          }
        }

        if (g.y >= g.groundY - 6) {
          g.y = g.groundY - 6;
          g.vy = -g.vy * 0.44;
          g.vx *= 0.65;
          if (g.fromLauncher) g.fuse = Math.min(g.fuse, 0.24);
        }
        if (detonate || g.fuse <= 0 || g.x < 10 || g.x > eng.worldWidth - 10) {
          this.triggerExplosion(g.x, g.y - 12, g.radius, g.damage, false, '#f97316', { isExplosive: true, bossMult: g.bossMult || 1 }, eng);
          this.grenades.splice(i, 1);
        }
      }
    },

    triggerExplosion(x, y, radius, damage, hurtPlayer, ringColor, source, eng) {
      const vfx = global.VfxSystem;
      const zombies = global.EnemySystem.zombies;
      global.EventBus.emit('combat:explosion', { x: x, y: y, radius: radius });
      eng.addShake(Math.min(16, radius * 0.075), 0.30);
      eng.hitstop = 0.032;
      if (vfx.spawnExplosion) {
        vfx.spawnExplosion(x, y, radius, ringColor || '#f97316');
      } else {
        vfx.spawnRing(x, y, radius, ringColor || '#f97316');
        vfx.spawnBurst(x, y, ringColor || '#fb923c', 12, true);
      }
      vfx.addDecal(x, Math.min(eng.laneBottom, Math.max(eng.laneTop, y + 20)), radius * 0.56, 'scorch');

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
        if (dist <= radius) {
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
          if (blockedByShield) {
            vfx.spawnBurst(z.x, z.y - z.height * 0.5, '#7dd3fc', 4, true);
            continue;
          }
          const falloff = 1 - (dist / radius) * 0.42;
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
      if (this.bioCocoons && this.bioCocoons.length) {
        for (let i = this.bioCocoons.length - 1; i >= 0; i--) {
          const cc = this.bioCocoons[i];
          if (cc && Math.abs(cc.x - x) <= radius + 24) {
            cc.hp -= Math.round(damage * 0.9);
            if (cc.hp <= 0) {
              vfx.spawnRing(cc.x, cc.y - 32, 62, '#a3e635');
              this.bioCocoons.splice(i, 1);
            }
          }
        }
      }

      if (hurtPlayer) {
        const pDist = Math.abs(eng.player.x - x);
        if (pDist <= radius * this.playerBlastScale) {
          const blastDmg = source?.directHitDamage || Math.round(28 * (1 - pDist / radius));
          if (blastDmg > 0) {
            const pBefore = eng.player.hp;
            global.PlayerSystem.damagePlayer(blastDmg, eng);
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
      let dmg = Math.round(rawDamage * stats.damageMult * furyMult * boostMult * bossMult * armorEvoMult * (isCrit ? stats.critMult : 1));
      // Lv.5 Evolution Hooks: M4A1 crit ammo refund, AK-47 25% incendiary burn, Crossbow explosive bolt!
      if (isCrit && source && source.evoCritRefund && eng.player && source.id) {
        const curM = eng.player.mags[source.id] || 0;
        if (curM < (source.magSize || 36)) eng.player.mags[source.id] = curM + 1;
      }
      if (!isSecondary && source && source.evoBurnChance && Math.random() < source.evoBurnChance && !z.immuneFlame) {
        z.burnTimer = Math.max(z.burnTimer || 0, 2.2);
        z.burnDps = Math.max(z.burnDps || 0, Math.round(rawDamage * 0.45));
        vfx.spawnBurst(z.x, feet - hh * 0.55, '#fb923c', 5, true);
      }
      if (!isSecondary && source && source.evoExplosiveBolt) {
        this.triggerExplosion(z.x, z.y - z.height * 0.5, 92, Math.round(rawDamage * 0.55), false, '#fb923c', { isExplosive: true }, eng);
      }
      let hitArmor = false;
      let hitPot = false;

      const hittingFront = (dir !== z.facing);
      const langZ = (global.I18n && global.I18n.getLang) ? global.I18n.getLang() : 'ru';
      const srcWid = source ? (source.id || source.weaponId || '') : '';
      const counterHit = !isSecondary && (z.exposedTimer > 0 || (z._counterGrace && eng.time < z._counterGrace));
      if (counterHit) {
        if (z.exposedTimer > 0) {
          vfx.addText(z.x, feet - hh - 20, langZ === 'ru' ? 'КОНТР-УДАР!' : 'COUNTER HIT!', '#38bdf8', true);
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
        if (!z._lastStuckPop || (eng.time - z._lastStuckPop) > 0.38) {
          z._lastStuckPop = eng.time;
          vfx.addText(z.x, feet - hh - 28, langZ === 'ru' ? '🔥 КЛИН! ×2 УРОН!' : '🔥 STUCK! ×2 DMG!', '#fde047', true);
        }
      }
      // Scientist Mutagen Buff (-25% incoming damage on buffed zombies!)
      if (z._mutagenBuffTimer > 0 && !z.isBoss) {
        dmg = Math.max(1, Math.round(dmg * 0.75));
      }
      // Boss Warden Volt-Shield: reflects frontal bullets with blue lightning sparks for 2.5s!
      if (z.voltShieldTimer > 0 && hittingFront && !counterHit && !isSecondary) {
        dmg = Math.max(2, Math.round(dmg * 0.15));
        hitArmor = true;
        vfx.spawnBurst(z.x + z.facing * 42, feet - hh * 0.52, '#38bdf8', 10, true);
        if (!z._lastVoltPop || (eng.time - z._lastVoltPop) > 0.48) {
          z._lastVoltPop = eng.time;
          vfx.addText(z.x, feet - hh - 16, langZ === 'ru' ? '⚡ ЭЛЕКТРО-ЩИТ!' : '⚡ VOLT SHIELD!', '#38bdf8', true);
        }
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
            vfx.addText(z.x, feet - hh - 26, langZ === 'ru' ? '💥 ПАНЦИРЬ ПРОБИТ!' : '💥 ARMOR SHATTERED!', '#fde047', true);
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
        vfx.spawnRing(z.x - z.facing * 45, feet - hh * 0.55, 160, '#f97316');
        vfx.spawnBurst(z.x - z.facing * 45, feet - hh * 0.55, '#fef08a', 18, true);
        vfx.addText(z.x, feet - hh - 26, langZ === 'ru' ? '💥 БАЛЛОН ВЗОРВАН!' : '💥 TANK DETONATED!', '#fde047', true);
        eng.addShake(11, 0.26);
        global.EventBus.emit('combat:explosion', { x: z.x, y: feet - hh * 0.5 });
      }
      // Regular Firefighter Explosive Air-Tank Breach (on Crit OR rear hit -> hisses 1.5s then EXPLODES!)
      if (z.type === 'firefighter' && !z.tankBreached && !isSecondary && z.hp > 0 && (isCrit || !hittingFront)) {
        z.tankBreached = 1.5;
        vfx.spawnBurst(z.x - z.facing * 26, feet - hh * 0.62, '#fb923c', 10, true);
        vfx.addText(z.x, feet - hh - 18, langZ === 'ru' ? '🔥 БАЛЛОН ПРОБИТ!' : '🔥 TANK BREACHED!', '#fb923c', true);
      }

      const bypassPot = counterHit || (source && (source.isSniper || source.isRailgun || source.isRocket || source.isPlasma || source.isFlame || source.isTesla || source.isExplosive || source.meleeStyle === 'lightsaber'));
      // Intact Riot Shield MUST be broken first before bullets/pierce/explosions hurt the shield bearer or allies behind him!
      const bypassRiotShield = counterHit || (source && (source.isFlame || source.isTesla || source.meleeStyle === 'lightsaber'));

      // 1. Bucket-Head Metal Saucepan Helmet + Small-Caliber Ricochet!
      if (z.hasPotHelmet && z.armor > 0 && !bypassPot) {
        hitArmor = true;
        hitPot = true;
        const isPotBreaker = !!(isCrit || (source && (source.isMelee || srcWid === 'doublebarrel' || srcWid === 'spas12' || srcWid === 'shotgun' || rawDamage >= 62)));
        if (!isPotBreaker && !isSecondary) {
          // Small caliber ricochets off saucepan with metallic sparks & CLANG!
          const chipped = Math.max(4, Math.round(dmg * 0.34));
          z.armor = Math.max(0, z.armor - chipped);
          dmg = 2;
          vfx.spawnBurst(z.x, feet - hh * 0.86, '#fef08a', 9, true);
          if (!z._lastDingAt || (eng.time - z._lastDingAt) > 0.42) {
            z._lastDingAt = eng.time;
            vfx.addText(z.x, feet - hh - 14, langZ === 'ru' ? 'ДИНЬ!' : 'RICOCHET!', '#fde047', false);
          }
        } else {
          const absorbed = Math.min(z.armor, Math.round(dmg * 0.78));
          z.armor -= absorbed;
          dmg = Math.max(4, dmg - absorbed);
          vfx.spawnBurst(z.x, feet - hh * 0.84, '#fef08a', 6, true);
        }
        if (z.armor <= 0 && !z.potLost) {
          z.potLost = true;
          vfx.spawnFlyingPot(z.x, feet - hh * 0.86, eng.groundY || eng.laneBottom, dir);
        }
      } else if (z.hasShield && z.armor > 0 && hittingFront && !bypassRiotShield) {
        hitArmor = true;
        const absorbed = Math.min(z.armor, Math.round(dmg * 0.90));
        z.armor -= absorbed;
        dmg = Math.max(2, Math.round(dmg * 0.10));
        if (z.armor <= 0 && !z.shieldLost) {
          z.shieldLost = true;
          z.hasShield = false;
          z.shieldBashWindup = z.shieldBashRush = 0;
          vfx.spawnFlyingShield(z.x + z.facing * 24, feet - hh * 0.56, eng.groundY || eng.laneBottom, dir);
          vfx.spawnBurst(z.x + z.facing * 24, feet - hh * 0.56, '#7dd3fc', 16, true);
          vfx.spawnRing(z.x + z.facing * 24, feet - hh * 0.56, 68, '#38bdf8');
          vfx.addText(z.x, feet - hh - 16, global.I18n.getLang() === 'ru' ? 'ЩИТ РАЗБИТ!' : 'SHIELD BROKEN!', '#38bdf8', true);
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
        } else {
          z.burnTimer = 3.2;
          z.burnDps = source.burnDps || 28;
        }
      }
      if (source && source.isCryo) {
        z.freezeTimer = Math.max(z.freezeTimer, z.isBoss ? 1.2 : 3.4);
      }
      if (source && source.shockSlow) {
        z.freezeTimer = Math.max(z.freezeTimer, z.isBoss ? 0.15 : source.shockSlow);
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

      z.hp -= dmg;
      // Keep impact weight continuous. Small hits should not redraw the silhouette.
      const broken = (oldArmor > 0 && z.armor <= 0) || (oldShield && z.reactorShieldTimer <= 0);
      const power = broken || isCrit || knockback >= 140 || source?.isSniper;
      z.hitFlash = hitArmor && !broken ? 0 : power ? .054 : .033;
      z.hitDir = dir || -z.facing || 1;
      z.flinchWeight = Math.min(1, (z.isBoss ? 0.08 : 0.19) + Math.min(.38, dmg / z.maxHp) * 1.65 + (isCrit ? .13 : 0));
      if (broken) z.flinchWeight = Math.max(.69, z.flinchWeight);
      else if (hitArmor) z.flinchWeight *= .55;
      z.flinchTimer = 0.17;
      z._hpBarTimer = 2.0;

      const hitX = z.x - z.hitDir * (hitArmor && !hitPot ? Math.min(42,z.width*.34) : z.width*.15)
        + (Math.random()-.5)*9;
      const hitY = z.isCrawler ? feet - 42 - Math.random()*12 :
        hitPot ? feet - hh*.87 :
        (source && Number.isFinite(source._hitY))
          ? Math.max(feet - hh*.91, Math.min(feet - 18, source._hitY + (Math.random()-.5)*10))
          : feet - hh*(.42 + Math.random()*.28);

      // 2. Mad Scientist ("Очкарик-мутант") ENRAGES & Sprints on First Wound!
      if (!z.isBoss && z.hp > 0 && z.enragesOnHit && !z.enraged) {
        z.enraged = true;
        z.speed = (z.baseSpeed || z.speed) * (z.enrageMult || 1.72);
        vfx.spawnBurst(z.x, feet - hh * 0.82, '#ff3b4a', 10, true);
        vfx.addText(z.x, feet - hh - 18, global.I18n.getLang() === 'ru' ? 'ЯРОСТЬ!' : 'ENRAGE!', '#ff3b4a', true);
      }

      // Multi-Stage Progressive Live Dismemberment when Zombie survives hits!
      // Stage 1 (<= 82% HP on heavy/blade weapons or <= 68% HP on any weapon): Sever Front Arm -> 1-Armed Shambler!
      // Stage 2 (<= 44% HP): Shatter/Sever Lower Leg -> Hobbling Limping Cripple!
      if (!z.isBoss && !z.isMiniBoss && !z.isCrawler && z.type !== 'hound_z' && z.hp > 0) {
        const wid0 = source ? (source.id || source.weaponId || '') : '';
        const heavyLimber = !!(isCrit || (source && (source.isMelee || source.isExplosive || source.isSniper || wid0 === 'deagle' || wid0 === 'shotgun' || wid0 === 'doublebarrel' || wid0 === 'spas12' || wid0 === 'ak47' || wid0 === 'm4laser' || wid0 === 'scar')));
        const armThresh = heavyLimber ? 0.86 : 0.68;
        if (!z.armLost && !z.hasShield && z.hp <= z.maxHp * armThresh) {
          z.armLost = true;
          z.woundStage = Math.max(z.woundStage || 0, 1);
          if (!z.enraged) z.speed = Math.max(46, z.speed * 0.84);
          vfx.spawnFlyingArm({
            rigKey: z.type, type: z.type, x: z.x + z.facing * 20, y: feet - hh * 0.46,
            groundY: (eng.groundY || eng.laneBottom) + 6, dir: dir || 1,
            height: z.height, flipX: -z.facing, blood: z.blood
          });
          vfx.addBloodBurst(z.x + z.facing * 16, feet - hh * 0.46, dir, 42, z.blood);
        }
        if (!z.legCrippled && z.hp <= z.maxHp * 0.44) {
          z.legCrippled = true;
          z.woundStage = Math.max(z.woundStage || 0, 2);
          vfx.spawnFlyingLeg({
            rigKey: z.type, type: z.type, x: z.x - z.facing * 8, y: feet - hh * 0.22,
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
        global.EventBus.emit('combat:hit', { zombie: z, damage: dmg, isCrit: isCrit, hitArmor: hitArmor, isPot: hitPot, broken, weaponId: wid });
        // One readable contact per target and surface in a volley. All
        // pellets still apply independent damage, armour loss and knockback.
        if (repeat && z._pelletMark) {
          z._pelletMark.finisher ||= broken || z.hp<=0;
          z._pelletMark.isCrit ||= isCrit;
        } else {
          const mark = vfx.addImpactDecal(hitX,hitY,z.hitDir,z.blood,isCrit,hitArmor,hitPot,broken || z.hp<=0);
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

      // Throttled comic CRIT ×2! callout (prevents pellet/rapid-fire text clouds from hiding enemy animations!)
      if (isCrit && (!z._lastCritAt || (eng.time - z._lastCritAt) > 0.34) && vfx.texts.length < 5) {
        z._lastCritAt = eng.time;
        const critLbl = global.I18n.t('critPopup');
        vfx.addText(
          z.x + (Math.random() - 0.5) * 14,
          feet - hh - 12,
          critLbl,
          '#fde047',
          true,
          { kind: 'crit' }
        );
      }

      if (z.hp <= 0) this.killZombie(z, dir, eng, isCrit, source);
    },

    killZombie(z, dir, eng, wasCrit, source) {
      if (!z || z._dead) return;
      z._dead = true;
      const hh = global.ZDPuppet?.visualHeight(z) ?? z.height;
      const feet = z.y - (z.jumpZ || 0);
      const zombies = global.EnemySystem.zombies;
      const vfx = global.VfxSystem;
      const idx = zombies.indexOf(z);
      if (idx !== -1) zombies.splice(idx, 1);

      eng.kills += 1;
      if (z.isHuntTarget) {
        eng.elitesKilled = (eng.elitesKilled || 0) + 1;
        global.EventBus.emit('mission:banner', {
          text: (global.I18n.getLang() === 'ru' ? 'ЦЕЛЬ ЛИКВИДИРОВАНА! (' : 'ELITE DOWN! (') + eng.elitesKilled + '/' + (eng.dayConfig ? eng.dayConfig.target : 1) + ')'
        });
      }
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
      const streakMap = {
        5:  { key: 'streakSpree',   cash: 35 },
        12: { key: 'streakDom',     cash: 60 },
        20: { key: 'streakMega',    cash: 95 },
        30: { key: 'streakUnstop',  cash: 140 },
        45: { key: 'streakGodlike', cash: 200 }
      };
      // During a blackout a +2 kill can cross a bonus without landing on it.
      const rewardAt = streakMap[eng.combo] ? eng.combo : comboStep===2 ? eng.combo-1 : 0;
      if (!eng.firstRun && streakMap[rewardAt]) {
        const st = streakMap[rewardAt];
        eng.furyTimer = 5.5;
        eng.lootCash += st.cash;
        const callout = global.I18n.t(st.key);
        global.EventBus.emit('mission:banner', { text: callout + ' ' + global.I18n.t('cashGain', { n: st.cash }) });
        vfx.addText(
          z.x, feet - hh - 34,
          global.I18n.t('comboCashPopup', { n: st.cash }),
          '#facc15', true,
          { kind: 'comboCash', amount: st.cash, format: (v) => global.I18n.t('comboCashPopup', { n: v }) }
        );
        vfx.addFlyingCoin(z.x - eng.cameraX, feet - hh * 0.5, false);
      }

      if (eng.mode === 'endless') {
        eng.endlessWaveKills += 1;
        if (eng.endlessWaveKills >= eng.endlessWaveGoal) {
          eng.endlessWave += 1;
          eng.endlessWaveKills = 0;
          eng.endlessWaveGoal = Math.round(16 + eng.endlessWave * 4.5);
          eng.bossSpawned = false;
          const waveBonus = 220 + eng.endlessWave * 75;
          eng.lootCash += waveBonus;
          vfx.addFlyingCoin(eng.player.x - eng.cameraX, eng.player.y - 120, false);
          vfx.addText(eng.player.x, eng.player.y - 255, global.I18n.t('cashGain', { n: waveBonus }), '#fde047', true);
          global.EventBus.emit('mission:banner', { text: global.I18n.t('newWave', { n: eng.endlessWave }) });
          global.EventBus.emit('music:mode', { mode: 'combat' });
        }
      }

      // If Bucket-Head still had his pot when blown up, knock it flying off now!
      if (z.hasPotHelmet && !z.potLost) {
        z.potLost = true;
        vfx.spawnFlyingPot(z.x, feet - hh * 0.85, eng.groundY || eng.laneBottom, dir || 1);
      }

      const rigKey = z.crawlerRig || z.type;
      const isBladeSplit = !z.isBoss && source && (source.meleeStyle === 'katana' || source.meleeStyle === 'lightsaber');
      const isChainsaw = !z.isBoss && source && source.meleeStyle === 'chainsaw';
      const isCryoShatter = !z.isBoss && (z.freezeTimer > 0.3 || (source && source.isCryo));
      const isZapKill = !z.isBoss && source && (source.isTesla || source.isPlasma || source.isRailgun);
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
        const decap = !vfx.reduced && !z.isBoss && !z.isCrawler && z.type !== 'hound_z' && !isZapKill &&
          (wasCrit || isChainsaw || (source && source.isSniper) || (heavyBlast ? Math.random() < 0.62 : Math.random() < 0.36));
        const floorG = (eng.groundY || eng.laneBottom) + 8;

        // Tenacious Crawling Zombie Mechanic: non-crit body kill can blow a zombie's legs off and leave it crawling!
        const canBecomeCrawler = !eng.firstRun && !z.isBoss && !z.isMiniBoss && !z.isCrawler && !wasCrit && !decap
          && !isBladeSplit && !isChainsaw && !(source && (source.isExplosive || source.isRocket || source.isSniper))
          && !z.explodes && z.type !== 'hound_z' && eng.mode !== 'prologue';
        if (canBecomeCrawler && global.EnemySystem && global.EnemySystem.spawnCrawlerFromZombie) {
          let activeCrawlers = 0;
          for (let ci = 0; ci < zombies.length; ci++) {
            if (zombies[ci].isCrawler) activeCrawlers++;
          }
          if (activeCrawlers < 3 && Math.random() < 0.28) {
            vfx.addBloodBurst(z.x, feet - hh * 0.28, dir || 1, 56, z.blood);
            vfx.spawnFlyingLeg({
              rigKey: rigKey, type: rigKey,
              x: z.x - z.facing * 8, y: feet - hh * 0.24,
              groundY: floorG, dir: dir || 1,
              height: z.height, flipX: -z.facing, blood: z.blood
            });
            global.EnemySystem.spawnCrawlerFromZombie(z, eng);
            return;
          }
        }

        // Huge Zombie Diary crimson arterial burst right on neck/torso!
        vfx.addBloodBurst(z.x, feet - hh * (decap ? 0.68 : 0.52), dir || 1, z.isBoss ? 92 : (heavyBlast ? 72 : 58), z.blood);

        if (decap) {
          vfx.spawnFlyingHead({
            rigKey: rigKey,
            type: rigKey,
            x: z.x,
            y: feet - hh * 0.785,
            groundY: floorG,
            dir: dir || 1,
            height: z.height * 1.06,
            flipX: -z.facing,
            blood: z.blood
          });
        }
        let armLost = !!z.armLost, legLost = !!z.legCrippled;
        if (!vfx.reduced && !z.isBoss && !z.isCrawler && z.type !== 'hound_z' && (heavyBlast || wasCrit || Math.random() < .55)) {
          if (!z.armLost) {
            armLost = true;
            vfx.spawnFlyingArm({
              rigKey: rigKey, type: rigKey,
              x: z.x + z.facing * 14, y: feet - hh * 0.48,
              groundY: floorG, dir: dir || 1,
              height: z.height, flipX: -z.facing, blood: z.blood
            });
          }
          if (!legLost && (heavyBlast || Math.random() < .48)) {
            legLost = true;
            vfx.spawnFlyingLeg({
              rigKey: rigKey, type: rigKey,
              x: z.x - z.facing * 10, y: feet - hh * 0.24,
              groundY: floorG, dir: dir || 1,
              height: z.height, flipX: -z.facing, blood: z.blood
            });
          }
        }

        // Persistent mangled corpse + Physical Domino Bowling ONLY on actual point-blank shotguns, explosives, or blade cleave (NEVER single-shot pistols/rifles like Deagle!)
        const distFromHero = eng.player ? Math.abs(z.x - eng.player.x) : 999;
        const dominoEligible = !z.isBoss && !z.isCrawler && distFromHero < 285
          && (shotgunOrBlast || isBladeSplit || (source && source.isCrossbow));
        const punch = shotgunOrBlast || source?.isSniper || isBladeSplit ? 1 : wasCrit ? .82 : heavyBlast ? .58 : .25;
        vfx.addCorpse({
          heavy: punch >= .82,
          lift: z.isBoss || z.isMiniBoss || z.isCrawler ? 0 : Math.max(0,punch-.4)*25,
          jumpZ: z.jumpZ || 0,
          spriteKey: z.spriteKey,
          rigKey: rigKey,
          type: rigKey,
          isCrawler: !!z.isCrawler,
          bossId: z.bossId || (z.isBoss ? z.type : null),
          blood: z.blood || '#dc2626',
          decapitated: decap,
          splitHalf: !vfx.reduced && armLost,
          legCrippled: !vfx.reduced && legLost,
          hasArmor: z.armor > 0 && !z.potLost,
          phaseSeed: z.phaseOffset || 0,
          walkDistance: z.walkDistance ?? 0, stridePhase: z._visualStride || 0,
          moveBlend: z._moveBlend || 0,
          fallDir: dir || -z.facing || 1,
          fallTime: z.isBoss ? .79 : z.isCrawler ? .29 : .54 - .095*punch,
          age: 0,
          deathStyle: deathStyle,
          x: z.x, y: z.y,
          width: z.width, height: z.height,
          facing: z.facing,
          vx: (dir || 1) * (z.isBoss ? 49 : z.isCrawler ? 48 : (dominoEligible ? 310 : 82+punch*108)),
          dominoActive: dominoEligible,
          dominoDir: dir || 1,
          dominoDmg: Math.max(26, Math.round(z.maxHp * 0.44)),
          dominoHits: 0,
          angle: 0,
          targetAngle: (dir || 1) * 1.48,
          life: 9.5, maxLife: 9.5
        });
      }
      if (isChainsaw) {
        vfx.spawnBloodSpray(z.x, feet - hh * 0.5, dir || 1, '#dc1424', 12, 1.1);
        vfx.spawnGibs(z.x, feet - hh * 0.55, '#dc2626', 7, dir, eng.laneTop, eng.laneBottom);
      }

      // Only Bosses / Mini-Bosses drop bonus buff orbs (regular zombies NEVER spam endless buffs!)
      const allowBuffs = !eng.dayConfig || eng.dayConfig.allowCrates !== false;
      if (allowBuffs && global.PropsSystem && (z.isBoss || z.isMiniBoss)) {
        global.PropsSystem.spawnBuffDrop(z.x, z.y);
      }

      // Visceral blood spray + organic floor blood pool ONLY on ground plane (NEVER mid-air wallSplat circles!)
      vfx.spawnBloodSpray(z.x, feet - hh * 0.56, dir || 1, z.blood, z.isBoss ? 16 : wasCrit ? 14 : 9, wasCrit ? 1.35 : 1.08);
      vfx.spawnGibs(z.x, feet - hh * 0.58, z.blood, z.isBoss ? 5 : 2, dir, eng.laneTop, eng.laneBottom);
      const poolCol = (z.type === 'spitter') ? 'rgba(132, 204, 22, 0.85)' : 'rgba(195, 10, 22, 0.94)';
      vfx.addDecal(z.x + (dir || 1) * 18, z.y + 6, z.isBoss ? 115 : 72, 'splat', poolCol);

      // TNT Dynamite Exploder massive blast (sets hero burning for 2s if caught in blast radius)!
      if (z.explodes) {
        this.triggerExplosion(z.x, z.y - 42, z.explodeRadius, 155, true, '#f97316', { isExplosive: true, fromExploder: true }, eng);
      }
      // Lv.5 Cryo Evolution: Frozen zombies shatter into frosty splinters on death!
      if (source && source.evoFrostShatter && (z.freezeTimer || 0) > 0) {
        vfx.spawnRing(z.x, z.y - z.height * 0.45, 95, '#38bdf8');
        vfx.spawnBurst(z.x, z.y - z.height * 0.45, '#bae6fd', 10, true);
        const zs = global.EnemySystem.zombies;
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

      if ((z.isBoss || Math.random() < 0.12) && eng.player.hp < eng.player.maxHp * 0.90) {
        this.pickups.push({ type: 'medkit', x: z.x - 18, y: z.y, life: 16 });
      }
    },

    _updatePickups(dt, eng) {
      const p = eng.player;
      const radius = p.stats.pickupRadius;
      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const it = this.pickups[i];
        it.life -= dt;
        const dx = p.x - it.x;
        const dy = p.y - it.y;
        const dist = Math.hypot(dx, dy);
        if (dist < radius * 2.1) {
          it.x += (dx / Math.max(1, dist)) * 390 * dt;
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
      const save = global.SaveManager;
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
        let tid = eng.player.activeWeaponId;
        if (global.GameData.WEAPON_MAP[tid].infiniteAmmo) {
          const found = eng.player.equipped.find((id) => !global.GameData.WEAPON_MAP[id].infiniteAmmo);
          if (found) tid = found;
        }
        const w = global.GameData.WEAPON_MAP[tid];
        if (w && !w.infiniteAmmo) {
          const add = Math.max(w.magSize, Math.round(w.ammoPackSize * 0.45));
          save.state.ammo[tid] = (save.state.ammo[tid] || 0) + add;
          vfx.addText(eng.player.x, eng.player.y - 236, global.I18n.t('ammoGain', { n: add }), '#a3e635', false, {
            kind: 'ammo', amount: add, format: (v) => global.I18n.t('ammoGain', { n: v })
          });
        } else {
          eng.lootCash += 15;
          vfx.addText(eng.player.x, eng.player.y - 236, global.I18n.t('cashGain', { n: 15 }), '#fde047', false, {
            kind: 'cash', amount: 15, format: (v) => global.I18n.t('cashGain', { n: v })
          });
        }
      }
    }
  };

  global.CombatSystem = CombatSystem;
})(window);
