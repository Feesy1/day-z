(function (global) {
  'use strict';

  const CombatSystem = {
    bullets: [],
    enemyProjectiles: [],
    grenades: [],
    pickups: [],

    reset() {
      this.bullets = [];
      this.enemyProjectiles = [];
      this.grenades = [];
      this.pickups = [];
    },

    update(dt, eng) {
      this._updateBullets(dt, eng);
      this._updateEnemyProjectiles(dt, eng);
      this._updateGrenades(dt, eng);
      this._updatePickups(dt, eng);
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

    _updateEnemyProjectiles(dt, eng) {
      const p = eng.player;
      const vfx = global.VfxSystem;
      for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
        const ep = this.enemyProjectiles[i];
        if (!ep.noGravity) ep.vy += 280 * dt;
        if (ep.isSpinningCleaver) ep.rot = (ep.rot || 0) + (ep.vx >= 0 ? 18 : -18) * dt;
        ep.x += ep.vx * dt;
        ep.y += ep.vy * dt;
        ep.life -= dt;

        if (Math.abs(ep.x - p.x) < (p.inMech ? 68 : 42) && ep.y >= p.y - (p.inMech ? 240 : 195) && ep.y <= p.y + 12) {
          global.PlayerSystem.damagePlayer(ep.damage, eng);
          vfx.spawnBurst(ep.x, ep.y, ep.isSpinningCleaver ? '#fb923c' : '#84ff2e', 10, true);
          this.enemyProjectiles.splice(i, 1);
          continue;
        }
        if (ep.y >= ep.groundY || ep.life <= 0) {
          const py = Math.min(ep.y, eng.laneBottom);
          if (ep.isIncendiaryMortar) {
            this.triggerExplosion(ep.x, py - 10, 125, ep.damage, true, '#f97316', { isExplosive: true }, eng);
            if (global.PropsSystem && global.PropsSystem.fires) {
              global.PropsSystem.fires.push({
                x: ep.x, y: py + 2, halfW: 118,
                life: 5.2, maxLife: 5.2, tickCd: 0.08,
                dps: Math.max(18, Math.round(ep.damage * 0.55))
              });
            }
          } else {
            vfx.addDecal(ep.x, py, 26, 'acid', 'rgba(132, 255, 46, 0.45)');
            if (global.PropsSystem) global.PropsSystem.addAcidPool(ep.x, py, 54);
            vfx.spawnBurst(ep.x, py, '#84ff2e', 8, true);
          }
          this.enemyProjectiles.splice(i, 1);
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

      if (hurtPlayer) {
        const pDist = Math.abs(eng.player.x - x);
        if (pDist <= radius * 0.85) {
          const blastDmg = Math.round(28 * (1 - pDist / radius));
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
        vfx.spawnBurst(z.x, z.y - z.height * 0.55, '#fb923c', 5, true);
      }
      if (!isSecondary && source && source.evoExplosiveBolt) {
        this.triggerExplosion(z.x, z.y - z.height * 0.5, 92, Math.round(rawDamage * 0.55), false, '#fb923c', { isExplosive: true }, eng);
      }
      let hitArmor = false;
      let hitPot = false;

      const hittingFront = (dir !== z.facing);
      const counterHit = !isSecondary && (z.exposedTimer > 0 || (z._counterGrace && eng.time < z._counterGrace));
      if (counterHit) {
        if (z.exposedTimer > 0) {
          vfx.addText(z.x, z.y - z.height - 20, global.I18n.getLang() === 'ru' ? 'КОНТР-УДАР!' : 'COUNTER HIT!', '#38bdf8', true);
          vfx.spawnBurst(z.x, z.y - z.height * 0.56, '#38bdf8', 12, true);
        }
        z.exposedTimer = 0;
        z._counterGrace = eng.time + 0.05;
        dmg = Math.round(dmg * 1.75);
        z.stagger = Math.max(z.stagger || 0, z.isBoss ? 0.10 : 0.26);
      }
      const bypassPot = counterHit || (source && (source.isSniper || source.isRailgun || source.isRocket || source.isPlasma || source.isFlame || source.isTesla || source.isExplosive || source.meleeStyle === 'lightsaber'));
      // Intact Riot Shield MUST be broken first before bullets/pierce/explosions hurt the shield bearer or allies behind him!
      const bypassRiotShield = counterHit || (source && (source.isFlame || source.isTesla || source.meleeStyle === 'lightsaber'));

      // 1. Bucket-Head Metal Saucepan Helmet (Day 5 signature mechanic!)
      if (z.hasPotHelmet && z.armor > 0 && !bypassPot) {
        hitArmor = true;
        hitPot = true;
        const absorbed = Math.min(z.armor, Math.round(dmg * 0.78));
        z.armor -= absorbed;
        dmg = Math.max(4, dmg - absorbed);
        vfx.spawnBurst(z.x, z.y - z.height * 0.84, '#fef08a', 6, true);
        if (z.armor <= 0 && !z.potLost) {
          z.potLost = true;
          vfx.spawnFlyingPot(z.x, z.y - z.height * 0.86, eng.groundY || eng.laneBottom, dir);
        }
      } else if (z.hasShield && z.armor > 0 && hittingFront && !bypassRiotShield) {
        hitArmor = true;
        const absorbed = Math.min(z.armor, Math.round(dmg * 0.90));
        z.armor -= absorbed;
        dmg = Math.max(2, Math.round(dmg * 0.10));
        if (z.armor <= 0 && !z.shieldLost) {
          z.shieldLost = true;
          z.hasShield = false;
          vfx.spawnFlyingShield(z.x + z.facing * 24, z.y - z.height * 0.56, eng.groundY || eng.laneBottom, dir);
          vfx.spawnBurst(z.x + z.facing * 24, z.y - z.height * 0.56, '#7dd3fc', 16, true);
          vfx.spawnRing(z.x + z.facing * 24, z.y - z.height * 0.56, 68, '#38bdf8');
          vfx.addText(z.x, z.y - z.height - 16, global.I18n.getLang() === 'ru' ? 'ЩИТ РАЗБИТ!' : 'SHIELD BROKEN!', '#38bdf8', true);
          if (global.EventBus) global.EventBus.emit('combat:pot_clang', {});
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
            z.y - z.height - 14,
            global.I18n.getLang() === 'ru' ? 'БРОНЯ Z-0 НЕУЯЗВИМА!' : 'Z-0 ARMOR IMPENETRABLE!',
            '#fb923c',
            true
          );
        }
        vfx.spawnBurst(z.x - dir * 48, z.y - z.height * 0.55, '#fbbf24', 5, true);
        if (global.EventBus) global.EventBus.emit('combat:pot_clang', {});
        return;
      }

      z.hp -= dmg;
      z.hitFlash = z.isBoss ? 0.036 : 0.045;
      z.flinchTimer = 0.17;
      z._hpBarTimer = 2.0;

      const hitX = z.x - dir * (z.width * 0.18) + (Math.random() - 0.5) * 16;
      const hitY = (source && source._hitY)
        ? (source._hitY + (Math.random() - 0.5) * 14)
        : (z.y - z.height * (hitPot ? 0.82 : (0.42 + Math.random() * 0.28)));

      // 2. Mad Scientist ("Очкарик-мутант") ENRAGES & Sprints on First Wound!
      if (!z.isBoss && z.hp > 0 && z.enragesOnHit && !z.enraged) {
        z.enraged = true;
        z.speed = (z.baseSpeed || z.speed) * (z.enrageMult || 1.72);
        vfx.spawnBurst(z.x, z.y - z.height * 0.82, '#ff3b4a', 10, true);
        vfx.addText(z.x, z.y - z.height - 18, global.I18n.getLang() === 'ru' ? 'ЯРОСТЬ!' : 'ENRAGE!', '#ff3b4a', true);
      }

      // Multi-Stage Progressive Live Dismemberment when Zombie survives hits!
      // Stage 1 (<= 82% HP on heavy/blade weapons or <= 68% HP on any weapon): Sever Front Arm -> 1-Armed Shambler!
      // Stage 2 (<= 44% HP): Shatter/Sever Lower Leg -> Hobbling Limping Cripple!
      if (!z.isBoss && !z.isMiniBoss && z.hp > 0) {
        const wid0 = source ? (source.id || source.weaponId || '') : '';
        const heavyLimber = !!(isCrit || (source && (source.isMelee || source.isExplosive || source.isSniper || wid0 === 'deagle' || wid0 === 'shotgun' || wid0 === 'doublebarrel' || wid0 === 'spas12' || wid0 === 'ak47' || wid0 === 'm4laser' || wid0 === 'scar')));
        const armThresh = heavyLimber ? 0.86 : 0.68;
        if (!z.armLost && !z.hasShield && z.hp <= z.maxHp * armThresh) {
          z.armLost = true;
          z.woundStage = Math.max(z.woundStage || 0, 1);
          if (!z.enraged) z.speed = Math.max(46, z.speed * 0.84);
          vfx.spawnFlyingArm({
            rigKey: z.type, type: z.type, x: z.x + z.facing * 20, y: z.y - z.height * 0.46,
            groundY: (eng.groundY || eng.laneBottom) + 6, dir: dir || 1,
            height: z.height, flipX: -z.facing, blood: z.blood
          });
          vfx.addBloodBurst(z.x + z.facing * 16, z.y - z.height * 0.46, dir, 42, z.blood);
        }
        if (!z.legCrippled && z.hp <= z.maxHp * 0.44) {
          z.legCrippled = true;
          z.woundStage = Math.max(z.woundStage || 0, 2);
          vfx.spawnFlyingLeg({
            rigKey: z.type, type: z.type, x: z.x - z.facing * 8, y: z.y - z.height * 0.22,
            groundY: (eng.groundY || eng.laneBottom) + 6, dir: dir || 1,
            height: z.height * 0.92, flipX: -z.facing, blood: z.blood
          });
          vfx.addBloodBurst(z.x - z.facing * 6, z.y - z.height * 0.20, dir, 40, z.blood);
        }
      }

      if (!z.isBoss && knockback >= 140) {
        z.vx = dir * knockback;
        z.stagger = Math.min(0.22, (knockback - 95) / 1150);
      } else if (!z.isBoss && knockback > 0) {
        z.x = Math.max(-360, Math.min(eng.worldWidth + 360, z.x + dir * (knockback * 0.15)));
      }

      if (!isSecondary) {
        const wid = source ? (source.id || source.weaponId) : null;
        global.EventBus.emit('combat:hit', { zombie: z, damage: dmg, isCrit: isCrit, hitArmor: hitArmor, isPot: hitPot, weaponId: wid });
        vfx.addImpactDecal(hitX, hitY, dir, z.blood, isCrit, hitArmor, hitPot);
      }

      if (hitPot || hitArmor) {
        const sparkCol = hitPot ? '#fde047' : '#60a5fa';
        for (let s = 0; s < 8; s++) {
          vfx.particles.push({
            x: hitX, y: hitY,
            vx: -dir * (80 + Math.random() * 190) + (Math.random() - 0.5) * 160,
            vy: -95 - Math.random() * 185,
            size: 2.8 + Math.random() * 2.8,
            color: sparkCol,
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
        vfx.spawnBloodSpray(hitX + dir * 18, hitY, dir, z.blood, dropCnt, isCrit ? 1.28 : 1.08);
        if (Math.random() < (isCrit ? 0.65 : 0.28)) {
          vfx.addDecal(z.x + dir * (16 + Math.random() * 28), z.y + 4, 18 + Math.random() * 18, 'splat', z.blood);
        }
        if (eng.player && Math.abs(z.x - eng.player.x) < 235) {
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
          z.y - z.height - 12,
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
      // Hazmat Bio-Zombie leaves a bubbling toxic puddle on death so you step out of the splash zone!
      const zDef = global.GameData.ZOMBIES[z.type];
      if (zDef && zDef.dropsAcidOnDeath && global.PropsSystem) {
        global.PropsSystem.addAcidPool(z.x, (eng.groundY || eng.laneBottom) + 4, 58);
      }
      eng.combo += (eng.blackoutTimer > 0 ? 2 : 1);
      eng.comboTimer = 4.0;

      // Killstreak Combo Cash Bonuses (rewarded in BOTH Campaign & Endless!)
      const streakMap = {
        5:  { key: 'streakSpree',   cash: 35 },
        12: { key: 'streakDom',     cash: 60 },
        20: { key: 'streakMega',    cash: 95 },
        30: { key: 'streakUnstop',  cash: 140 },
        45: { key: 'streakGodlike', cash: 200 }
      };
      if (streakMap[eng.combo]) {
        const st = streakMap[eng.combo];
        eng.furyTimer = 5.5;
        eng.lootCash += st.cash;
        const callout = global.I18n.t(st.key);
        global.EventBus.emit('mission:banner', { text: callout + ' ' + global.I18n.t('cashGain', { n: st.cash }) });
        vfx.addText(
          z.x, z.y - z.height - 34,
          global.I18n.t('comboCashPopup', { n: st.cash }),
          '#facc15', true,
          { kind: 'comboCash', amount: st.cash, format: (v) => global.I18n.t('comboCashPopup', { n: v }) }
        );
        vfx.addFlyingCoin(z.x - eng.cameraX, z.y - z.height * 0.5, false);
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
        vfx.spawnFlyingPot(z.x, z.y - z.height * 0.85, eng.groundY || eng.laneBottom, dir || 1);
      }

      const rigKey = z.crawlerRig || z.type;
      const isBladeSplit = !z.isBoss && source && (source.meleeStyle === 'katana' || source.meleeStyle === 'lightsaber');
      const isChainsaw = !z.isBoss && source && source.meleeStyle === 'chainsaw';
      const isCryoShatter = !z.isBoss && (z.freezeTimer > 0.3 || (source && source.isCryo));
      const isZapKill = !z.isBoss && source && (source.isTesla || source.isPlasma || source.isRailgun);
      const deathStyle = isCryoShatter ? 'cryo' : (isZapKill ? 'zap' : (isChainsaw ? 'shred' : 'normal'));
      const killedByWid = source ? (source.id || source.weaponId || null) : null;
      global.EventBus.emit('enemy:killed', { zombie: z, dir: dir, combo: eng.combo, deathStyle: deathStyle, weaponId: killedByWid });

      if (isCryoShatter) {
        vfx.spawnBurst(z.x, z.y - z.height * 0.5, '#7dd3fc', 24, true);
        vfx.spawnBurst(z.x, z.y - z.height * 0.5, '#e0f2fe', 14, true);
        vfx.spawnRing(z.x, z.y - z.height * 0.45, 76, '#38bdf8');
      } else {
        const wid = source ? (source.id || source.weaponId) : '';
        const shotgunOrBlast = !!(source && (source.isExplosive || source.isRocket || wid === 'shotgun' || wid === 'doublebarrel' || wid === 'spas12'));
        const heavyBlast = !!(shotgunOrBlast || wid === 'deagle' || wid === 'ak47' || wid === 'scar');
        const decap = !z.isBoss && !isZapKill && (wasCrit || isChainsaw || (source && source.isSniper) || (heavyBlast ? Math.random() < 0.62 : Math.random() < 0.36));
        const floorG = (eng.groundY || eng.laneBottom) + 8;

        // Tenacious Crawling Zombie Mechanic: non-crit body kill can blow a zombie's legs off and leave it crawling!
        const canBecomeCrawler = !z.isBoss && !z.isMiniBoss && !z.isCrawler && !wasCrit && !decap
          && !isBladeSplit && !isChainsaw && !(source && (source.isExplosive || source.isRocket || source.isSniper))
          && !z.explodes && z.type !== 'hound_z' && eng.mode !== 'prologue';
        if (canBecomeCrawler && global.EnemySystem && global.EnemySystem.spawnCrawlerFromZombie) {
          let activeCrawlers = 0;
          for (let ci = 0; ci < zombies.length; ci++) {
            if (zombies[ci].isCrawler) activeCrawlers++;
          }
          if (activeCrawlers < 3 && Math.random() < 0.28) {
            vfx.addBloodBurst(z.x, z.y - z.height * 0.28, dir || 1, 56, z.blood);
            vfx.spawnFlyingLeg({
              rigKey: rigKey, type: rigKey,
              x: z.x - z.facing * 8, y: z.y - z.height * 0.24,
              groundY: floorG, dir: dir || 1,
              height: z.height, flipX: -z.facing, blood: z.blood
            });
            global.EnemySystem.spawnCrawlerFromZombie(z, eng);
            return;
          }
        }

        // Huge Zombie Diary crimson arterial burst right on neck/torso!
        vfx.addBloodBurst(z.x, z.y - z.height * (decap ? 0.68 : 0.52), dir || 1, z.isBoss ? 92 : (heavyBlast ? 72 : 58), z.blood);

        if (decap) {
          vfx.spawnFlyingHead({
            rigKey: rigKey,
            type: rigKey,
            x: z.x,
            y: z.y - z.height * 0.72,
            groundY: floorG,
            dir: dir || 1,
            height: z.height * 1.06,
            flipX: -z.facing,
            blood: z.blood
          });
        }
        if (!z.isBoss && (heavyBlast || wasCrit || Math.random() < 0.55)) {
          if (!z.armLost) {
            vfx.spawnFlyingArm({
              rigKey: rigKey, type: rigKey,
              x: z.x + z.facing * 14, y: z.y - z.height * 0.48,
              groundY: floorG, dir: dir || 1,
              height: z.height, flipX: -z.facing, blood: z.blood
            });
          }
          if (!z.isCrawler && (heavyBlast || Math.random() < 0.48)) {
            vfx.spawnFlyingLeg({
              rigKey: rigKey, type: rigKey,
              x: z.x - z.facing * 10, y: z.y - z.height * 0.24,
              groundY: floorG, dir: dir || 1,
              height: z.height, flipX: -z.facing, blood: z.blood
            });
          }
        }

        // Persistent mangled corpse + Physical Domino Bowling ONLY on actual point-blank shotguns, explosives, or blade cleave (NEVER single-shot pistols/rifles like Deagle!)
        const distFromHero = eng.player ? Math.abs(z.x - eng.player.x) : 999;
        const dominoEligible = !z.isBoss && !z.isCrawler && distFromHero < 285
          && (shotgunOrBlast || isBladeSplit || (source && source.isCrossbow));
        vfx.addCorpse({
          spriteKey: z.spriteKey,
          rigKey: rigKey,
          type: rigKey,
          isCrawler: !!z.isCrawler,
          bossId: z.bossId || null,
          blood: z.blood || '#dc2626',
          decapitated: decap,
          splitHalf: isBladeSplit || heavyBlast,
          deathStyle: deathStyle,
          x: z.x, y: z.y,
          width: z.width, height: z.isCrawler ? 195 : z.height,
          facing: z.facing,
          vx: (dir || 1) * (z.isBoss ? 140 : (dominoEligible ? 485 : 210)),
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
        vfx.spawnBloodSpray(z.x, z.y - z.height * 0.5, '#dc1424', 12, 1.1);
        vfx.spawnGibs(z.x, z.y - z.height * 0.55, '#dc2626', 7, dir, eng.laneTop, eng.laneBottom);
      }

      // Only Bosses / Mini-Bosses drop bonus buff orbs (regular zombies NEVER spam endless buffs!)
      const allowBuffs = !eng.dayConfig || eng.dayConfig.allowCrates !== false;
      if (allowBuffs && global.PropsSystem && (z.isBoss || z.isMiniBoss)) {
        global.PropsSystem.spawnBuffDrop(z.x, z.y);
      }

      // Visceral blood spray + organic floor blood pool ONLY on ground plane (NEVER mid-air wallSplat circles!)
      vfx.spawnBloodSpray(z.x, z.y - z.height * 0.56, dir || 1, z.blood, z.isBoss ? 16 : 9, 1.08);
      vfx.spawnGibs(z.x, z.y - z.height * 0.58, z.blood, z.isBoss ? 5 : 2, dir, eng.laneTop, eng.laneBottom);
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
        const heal = Math.round(eng.player.maxHp * 0.30);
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
