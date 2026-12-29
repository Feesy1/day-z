(function (global) {
  'use strict';

  // These distances are in the same world units as Alex's feet. No timer
  // starts a fight while the player is still looking for the controls.
  const path = { first:165, drum:1850, cross:2220, crate:3110, last:3790, lamps:4400 };
  const walkSpeed = 236;
  const closeRange = 238;
  const pick = (ru, a, b) => ru ? a : b;

  function stage(eng, beat, phase) {
    const s = eng.shore;
    s.beat = beat;
    s.phase = phase;
    s.since = eng.time;
    s.focus = null;
    global.EventBus.emit('pier:beat', {beat});
  }

  function pack(eng, enemies, types, speeds, offset, spacing) {
    // Keep the first silhouette beyond the visible edge even when a player
    // has stopped short. A compact group fans out while moving onto the pier.
    const front = Math.max(eng.cameraX + eng.viewWidth + 58, eng.player.x + offset);
    for (let i=0; i<types.length; i++) {
      const type = types[i] === 'r' ? 'runner' : 'walker';
      enemies.spawnZombieAt(front + i*spacing, type, type === 'runner' ? .92 : .90, eng);
      const z = enemies.zombies[enemies.zombies.length - 1];
      z.speed = z.baseSpeed = speeds[i];
    }
  }

  function reach(eng, x) {
    return eng.player.x - eng.shore.start >= x;
  }

  function ahead(eng) {
    let nearest = null, dist = Infinity;
    const p = eng.player;
    for (const z of eng.zombies) {
      const dx = (z.x - p.x) * p.facing;
      if (dx >= 0 && dx < dist && !z._dead && z.hp > 0) {
        nearest = z;
        dist = dx;
      }
    }
    return nearest;
  }

  // The two shells belong to the scene. The player's inventory, loadout,
  // purchased reserves and selected weapon are never written here.
  function equip(eng, id) {
    const p = eng.player;
    p.activeWeaponId = p.equipped[0] = id;
    p.slotIndex = 0;
    p.trialWeapon = id === 'doublebarrel' ? id : null;
    p.shotStanceShots = p.shotStanceIdx = p._burstStreak = p.gunSpinTimer = 0;
    p.shotHandSide = p.shotIdleTimer = p.barrelHeat = 0;
    p._pendingPostBurstSpin = false;
    p.fireCooldown = id === 'doublebarrel' ? .52 : .14;
    p.reloading = false;
    global.EventBus.emit('weapon:switched', { slotIndex:0, weaponId:id });
    eng.onHudUpdate?.(true);
  }

  const Shore = {
    path,
    departure:735,
    // At a saved entry the original scene no longer exists. Reconstruct
    // the quiet end of the pier, with both lights on, behind the player.
    past(gate){
      return {start:gate-this.departure-(path.lamps-104),path,bands:{},
        phase:'advance',beat:'signal',pickAt:-9,answerAt:-7,reply:true,
        farthest:path.lamps+this.departure,shots:1,birdsAt:-25};
    },
    init(eng) {
      const active = eng.mode === 'campaign' && eng.dayConfig?.missionId === 'd1_m0';
      eng.shore = null;
      eng.firstRun = active && !eng.isReplay && !global.SaveManager.isPinCleared('d1_m0');
      if (!active) return;
      const p = eng.player;
      p.x = 360;
      p.moveSpeed = walkSpeed;
      const s = eng.shore = {
        start:p.x, path, beat:'approach', phase:'walk', since:0,
        drum:null, blast:null, pickAt:null, spentAt:null, answerAt:null,
        shot:null, lastShot:-10, impact:null, focus:null, focusKills:0,
        barrelKills:0, bestVolley:0, shots:0, lastX:p.x, farthest:0,
        slowUntil:0, waiting:0, secondLit:false, reply:false, knock:0, cameraKick:0, cameraV:0
      };
      eng.cameraX = s.start - eng.viewWidth*.31;
      global.PierStage.prepare(eng);
    },

    move(eng, dt) {
      const p = eng.player, s = eng.shore;
      const recoil = s.knock*(1-Math.exp(-dt*13));
      s.knock -= recoil;
      p.x -= recoil;
      // Do not let the sprite walk through a live body or a sealed fuel drum.
      for (const z of eng.zombies) {
        if (z._dead) continue;
        if (z.rear) p.x = Math.max(p.x,z.x+63);
        else p.x = Math.min(p.x,z.x-63);
      }
      if (s.drum && !s.drum.exploded) p.x = Math.min(p.x, s.drum.x-98);
      if (s.beat==='crossfire') p.x = Math.min(p.x, s.start+path.crate-62);
      const back = Math.max(-65, s.farthest - Math.min(780,eng.viewWidth*.84));
      p.x = s.answerAt == null
        ? Math.max(s.start+back, Math.min(p.x, s.start+path.lamps-104))
        : s.start+path.lamps-104;
      s.farthest = Math.max(s.farthest,p.x-s.start);
    },

    separate(eng) {
      // Preserve silhouettes at contact. Enemies can bunch up for a blast
      // but never occupy the exact same spot or pass through Alex.
      const mob = eng.zombies, s=eng.shore, b=s.drum;
      if (s.beat==='drum' && !b.exploded && !s.haul && mob.length && mob[0].x<=b.x+46) {
        // The front zombie catches on the drum. Give the player time to
        // recognise the group before it squeezes past the obstruction.
        s.caughtAt ??= eng.time;
        if (eng.time-s.caughtAt<.86) {
          mob[0].x=b.x+46;
          mob[0]._isMoving=false;
        }
      }
      for (let i=0; i<mob.length; i++) {
        const z=mob[i];
        if (z.rear) {
          z.x=Math.min(z.x,eng.player.x-63);
          continue;
        }
        const limit = i && !mob[i-1].rear ? mob[i-1].x + 51 : eng.player.x + 63;
        if (z.x < limit) {
          if (i) z.walkDistance = Math.max(0, (z.walkDistance||0) - (limit-z.x));
          z.x = limit;
        }
      }
    },

    update(dt, eng, enemies) {
      const s=eng.shore, p=eng.player, t=eng.time, age=t-s.since;
      const empty = !enemies.zombies.length;
      s.waiting = Math.abs(p.x-s.lastX) > .05 ? 0 : s.waiting+dt;
      s.lastX = p.x;
      if (s.spentAt != null && t-s.spentAt>.42 && p.activeWeaponId==='doublebarrel') equip(eng,'pistol');

      switch (s.beat) {
        case 'approach':
          if (reach(eng,path.first)) {
            stage(eng,'contact','fight');
            pack(eng,enemies,'w',[121],530,0);
          }
          break;
        case 'contact':
          if (empty) {
            stage(eng,'footsteps','advance');
          }
          break;
        case 'footsteps':
          if (reach(eng,605)) {
            stage(eng,'rush','fight');
            pack(eng,enemies,'rw',[224,160],535,97);
          }
          break;
        case 'rush':
          if (empty) stage(eng,'fuse','advance');
          break;
        case 'fuse':
          if (reach(eng,path.drum-Math.min(472,eng.viewWidth*(eng.journey ? .47 : .55)))) {
            stage(eng,'drum','fight');
            const b = s.drum = { uid:'pier_drum', pier:true, x:s.start+path.drum, y:eng.groundY, hp:1, maxHp:1, hitFlash:0, exploded:false };
            global.PropsSystem.barrels.push(b);
            pack(eng,enemies,'wwwr',[117,124,145,174],eng.journey?Math.min(770,eng.viewWidth*.793):770,85);
          }
          break;
        case 'drum':
          if (s.haul && !s.blast) global.Mooring.advance(eng);
          if (empty && s.drum.exploded) stage(eng,'wreck','advance');
          break;
        case 'wreck':
          if (reach(eng,path.cross)) {
            stage(eng,'crossfire','fight');
            const left=Math.min(eng.cameraX-67,p.x-365);
            enemies.spawnZombieAt(left,'runner',.92,eng);
            const rear=enemies.zombies[0];
            rear.rear=true;
            rear.speed=rear.baseSpeed=241;
            pack(eng,enemies,'w',[111],740,0);
          }
          break;
        case 'crossfire':
          if (empty) stage(eng,'supply','advance');
          break;
        case 'supply':
          if (reach(eng,path.crate-51)) {
            s.pickAt=t;
            p.trialAmmo = {doublebarrel:2};
            p.mags.doublebarrel = 2;
            stage(eng,'firstSalvo','fight');
            equip(eng,'doublebarrel');
            pack(eng,enemies,'rww',[204,214,220],665,79);
          }
          break;
        case 'firstSalvo':
          if (empty) stage(eng,'push','advance');
          break;
        case 'push':
          if (reach(eng,path.last)) {
            stage(eng,'lastStand','fight');
            pack(eng,enemies,'rwww',[211,219,229,237],670,78);
          }
          break;
        case 'lastStand':
          if (empty) stage(eng,'switch','advance');
          break;
        case 'switch':
          if (reach(eng,path.lamps-105)) {
            s.answerAt=t;
            stage(eng,'signal','signal');
          }
          break;
        case 'signal':
          if (!s.secondLit && age>=.38) {
            s.secondLit=true;
            global.EventBus.emit('pier:beat', {beat:'second'});
          }
          if (!s.reply && age>=1.15) {
            s.reply=true;
            global.EventBus.emit('pier:beat', {beat:'reply'});
          }
          break;
      }
      s.ready = s.beat==='drum' && !s.drum.exploded && !s.haul &&
        (!eng.zombies.length || eng.zombies.every(z=>z.x>=s.drum.x-4 && z.x<=s.drum.x+244));
      const z=ahead(eng);
      const ready = p.activeWeaponId==='doublebarrel' ? p.mags.doublebarrel>0 && p.fireCooldown<=0 : t-s.lastShot>.57;
      s.focus = ready && z && Math.abs(z.x-p.x)<=closeRange && (!s.drum || s.drum.exploded || z.x<s.drum.x) ? z : null;
      s.turn = s.beat==='crossfire' && eng.zombies.some(z=>z.rear) && p.facing>0 ? -1 :
        s.phase==='fight' && !z && p.facing<0 ? 1 : 0;
    },

    camera(eng,dt) {
      const s=eng.shore, p=eng.player;
      let fraction=s.answerAt!=null ? .40 : eng.zombies.length ? .345 : .305;
      if (s.focus) fraction=.365;
      if (s.beat==='crossfire' && eng.zombies.some(z=>z.rear)) fraction=p.facing===-1 ? .58 : .48;
      if (eng.journey && s.drum && (s.beat==='drum' || s.blast && eng.time-s.blast.t<1.38)) fraction=global.Mooring.camera(eng,fraction);
      const target = p.x - eng.viewWidth*fraction;
      // Limit follow lag so the next threat stays visible while sprinting.
      eng.cameraX += (target-eng.cameraX)*(1-Math.exp(-dt*7.6));
      const decay=Math.exp(-22*dt);
      const c=s.cameraV+22*s.cameraKick;
      s.cameraKick=(s.cameraKick+c*dt)*decay;
      s.cameraV=(s.cameraV-22*c*dt)*decay;
    },

    prepareShot(eng,ws) {
      const s=eng.shore, p=eng.player;
      const shotgun=ws.id==='doublebarrel';
      const z=ahead(eng);
      const focused = ws.id==='pistol' && eng.time-s.lastShot>.57 && z && Math.abs(z.x-p.x)<=closeRange;
      s.lastShot=eng.time;
      s.shots++;
      s.shot={t:eng.time, x:p.x, y:p.y, dir:p.facing, shotgun, focused:!!focused, kills:eng.kills};
      s.focus=null;
      if (shotgun && p.mags.doublebarrel===0) s.spentAt=eng.time;
      if (shotgun) {
        s.shot.count=0;
        return {...ws, pierVolley:s.shot};
      }
      if (!focused) return ws;
      return {...ws, pierFocus:true, damage:Math.max(ws.damage, z.maxHp), knockback:202};
    },

    afterShot(eng) {
      const s=eng.shore, shot=s.shot, p=eng.player;
      if (!shot) return;
      const count=shot.shotgun ? shot.count : eng.kills-shot.kills;
      if (shot.shotgun) {
        s.knock+=p.facing*19;
        s.cameraV+=p.facing*264;
      }
      if (!count) return;
      if (shot.focused && s.blast?.t!==eng.time) s.focusKills++;
      if (shot.focused || shot.shotgun || count>=2) {
        eng.hitstop=Math.max(eng.hitstop,.052);
        s.slowUntil=eng.time+(count>=2 ? .18 : .095);
        const barrel=s.blast?.t===eng.time;
        s.impact={t:eng.time,count,dir:p.facing,x:barrel?s.blast.x:shot.impactX||p.x+p.facing*115,y:shot.impactY,barrel};
        if (!shot.shotgun) s.cameraV+=p.facing*142;
      }
    },

    blast(eng,b,radius=245) {
      const s=eng.shore, n=eng.kills;
      if (s.blast) return;
      global.CombatSystem.triggerExplosion(b.x,b.y-46,radius,395,false,'#ffb731',{isExplosive:true,isBarrel:true},eng);
      s.blast={t:eng.time,x:b.x};
      s.barrelKills=eng.kills-n;
      if(s.haul){
        s.impact={t:eng.time,count:s.barrelKills,dir:1,x:b.x,barrel:true};
        eng.hitstop=Math.max(.052,eng.hitstop);
      }
      eng.shakeTime=0;
      s.cameraV+=375;
      s.slowUntil=eng.time+.215;
      if (Math.abs(eng.player.x-b.x)<158) {
        s.knock+=47;
        global.PlayerSystem.damagePlayer(15,eng);
      }
    },

    hint(eng,touch,ru) {
      const s=eng.shore, age=eng.time-s.since;
      const mouse=eng.pointerShooting;
      const fire=pick(ru,touch?'Огонь':mouse?'ЛКМ':'Пробел',touch?'Fire':mouse?'Click':'Space');
      const move=pick(ru,touch?'Вперёд  →':'Вперёд  D  →',touch?'Move  →':'Move  D  →');
      if (s.turn && eng.touchState.fire && eng.touchState.aim) {
        return s.turn<0 ? pick(ru,'Сдвинь прицел влево','Drag the sight left') :
          pick(ru,'Сдвинь прицел вправо','Drag the sight right');
      }
      if (s.turn<0 && mouse) return pick(ru,'Сзади! Наведи мышь влево','Behind you! Aim left');
      if (s.turn>0 && mouse) return pick(ru,'Наведи мышь вправо  →','Aim right  →');
      if (s.turn<0) return pick(ru,touch?'Сзади! Жми влево':'Сзади! Нажми A',touch?'Behind you! Turn left':'Behind you! Press A');
      if (s.turn>0) return pick(ru,touch?'Развернись  →':'Развернись  D  →',touch?'Turn right  →':'Turn right  D  →');
      if (s.focus) return fire+'!';
      switch(s.beat) {
        case 'approach': return move;
        case 'contact':
          return s.shots ? fire+'!' : pick(ru,'Подпусти ближе','Let it get close');
        case 'footsteps': return s.waiting>.6 ? move : '';
        case 'rush':
        case 'crossfire': return pick(ru,'Подпусти ближе','Let them get close');
        case 'wreck': return move;
        case 'push': return move;
        case 'fuse': return s.waiting>.6 ? move : '';
        case 'drum':
          if (s.haul && !s.blast) return pick(ru,'За бочкой  →','Move up  →');
          if (s.drum.exploded || (eng.zombies.length && eng.zombies[0].x<s.drum.x-4)) return fire+'!';
          return s.ready
            ? pick(ru,'Стреляй в бочку!','Shoot the barrel!')
            : pick(ru,'Дождись толпы у бочки','Wait for the crowd');
        case 'supply': return pick(ru,'К ящику  →','To the crate  →');
        case 'firstSalvo':
        case 'lastStand':
          if (eng.player.activeWeaponId==='doublebarrel' && eng.player.mags.doublebarrel>0)
            return pick(ru,'Подпусти ближе','Let them close in');
          return age>2.6 ? pick(ru,'Пистолет  ·  '+fire,'Pistol  ·  '+fire) : '';
        case 'switch': return pick(ru,'Зажги огни  →','Light the beacon  →');
        case 'signal': return s.reply ? pick(ru,'Нам ответили!','They answered!') : '';
        default: return '';
      }
    },

    draw(ctx,eng) {
      if (eng.shore) global.PierStage.drawAction(ctx,eng);
    }
  };
  global.Shore=Shore;
})(window);
