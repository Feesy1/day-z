// Boss timing and counters. A decision is committed at the start of the
// wind-up: the warning, pose and simulation use the same facing and target.
(function(global){
  'use strict';
  const patterns={
    juggernaut:[['rift','charge'],['double','rift','charge']],
    butcher:[['hook','cleaver','charge'],['hook','charge','cleaver']],
    fire_chief:[['flame','charge'],['rocket','flame']],
    matriarch:[['brood','acid'],['rain','brood','acid']],
    warden:[['volt','mortar'],['wall','mortar','volt']],
    general_z:[['slash','blade'],['command','slash','blade']],
    alpha_butcher:[['axe','charge'],['whirl','axe']],
    colossus:[['wave','charge'],['reactor','wave','charge']],
    overlord:[['acid','charge','wave'],['beam','charge','acid'],['leap','beam','wave']]
  };
  const repeats={
    21:[['freight','charge','rift'],['double','freight','rift']],
    27:[['cross','blade'],['command','cross','mortar']]
  };
  const duration={
    rift:.8,charge:.71,double:.78,hook:.69,cleaver:.62,flame:.86,rocket:.73,
    brood:.62,acid:.76,rain:.58,volt:.63,wall:.62,mortar:.53,
    slash:.72,blade:.62,command:.71,axe:.76,whirl:.83,wave:.77,
    reactor:.68,beam:1.04,leap:.54,freight:.78,cross:.87
  };
  const clamp=(a,b,x)=>Math.min(b,Math.max(a,x));
  const dash=(eng)=>eng.player.dashTimer>0 || eng.player.evadeUntil>eng.time;
  function init(z,eng){
    const day=eng.mode==='campaign' ? eng.dayConfig?.day : 0;
    const rematch=eng.survival && Math.floor((eng.endlessWave-1)/45)%2;
    const variant=rematch ? (z.type==='juggernaut'?21:z.type==='general_z'?27:0) : day;
    z.duel={
      day:variant,phase:1,sequence:repeats[variant]||patterns[z.type]||patterns.juggernaut,index:0,
      action:null,serial:0,since:eng.time,opened:false,plates:variant===21 ? 2 : 0,
      plateHp:0,weakUntil:-1,breakAt:-5,phaseAt:-5,releaseAt:-5,
      travel:0,recoverUntil:-1,skid:0
    };
    if(day===30 && z.type==='overlord'){
      const percent=global.Roots.armorLoss(global.SaveManager);
      if(percent>0){
        z.duel.armorLoss=percent;
        z.armor=Math.round(z.maxArmor*(1-percent/100));
      }
    }
    z.abilityCd=1;
  }

  function vulnerable(eng,z,how){
    if (!z?.duel || z._dead || z.prologueUnkillable || z.hp<=0) return false;
    const d=z.duel;
    // One payoff per action, including a volley of reflected rounds.
    if (eng.time-d.breakAt<1.46 || z.state==='overlord_jump') return false;
    d.breakAt=eng.time;
    d.weakUntil=eng.time+1.62;
    d.cause=how;
    d.bonus=true;
    d.follow=null;
    d.firstDodge=false;
    d.energy=0;
    // A hit from behind or a broken physical shield grounds a bolt
    // already in the air. Cancelling the wind-up leaves no bolt.
    if(d.coil?.released) d.coil.grounded=true;
    else d.coil=null;
    d.recoverUntil=eng.time+.92;
    if (d.plates>0 && how!=='plate') { d.plates--;d.plateHp=0; }
    z.exhaustedTimer=.92;
    z.exposedTimer=0;
    z.strikePending=false;
    z.attackAnim=0;
    z.voltShieldTimer=0;
    z.reactorShieldTimer=0;
    z.reactorShieldHp=0;
    z.whirlSpin=0;
    z.state='chase';
    z.stateTimer=0;
    z.attackTimer=1.46;
    z.abilityCd=2.65;
    z.flinchWeight=.83;
    z.flinchTimer=.2;
    z.hitDir=-z.facing;
    for(const beam of global.CombatSystem.bossBeams) if (beam.owner===z) beam.active=0;
    eng.hitstop=Math.max(eng.hitstop,.066);
    eng.addShake(5,.16);
    const fx=global.VfxSystem;
    fx.addHitStar(z.x+z.facing*41,z.y-z.height*.52,45,'#9bfff2');
    fx.spawnBurst(z.x,z.y-z.height*.5,'#91ffff',16,true);
    fx.spawnDust(z.x,z.y+2,-z.facing*23,8);
    global.FieldAmmo?.offer(eng,z,true);
    global.EventBus.emit('boss:break',{x:z.x,type:z.type,how});
    return true;
  }

  // Back away from a committed lunge with the sights on the General.
  // The firing line has to be clear. A dash still uses its own counter.
  function turnBlade(eng,z){
    const d=z.duel,a=d.steel,p=eng.player;
    if(!a||z.state!=='windup'||dash(eng)||!p||p.hp<=0)return false;
    const stride=(p.x-d.markX)*z.chargeDir;
    if(a.force<a.need||stride<(d.repeat?32:55)||p.facing===z.chargeDir)return false;
    if(!vulnerable(eng,z,'blade'))return false;
    const fx=global.VfxSystem;
    const tip=z.toolTip?.frame>=eng.time-.1?z.toolTip:{x:z.x+z.chargeDir*91,y:z.y-143};
    fx.spawnBurst(tip.x,tip.y,'#ffe9a8',12,true);
    fx.addHitStar(tip.x,tip.y,43,'#fff8dd');
    fx.spawnDust(z.x,z.y-3,-z.chargeDir*110,9);
    global.EventBus.emit('boss:clash',tip);
    return true;
  }
  function impact(eng,z,dmg,dir,secondary,source){
    const d=z.duel;
    if (d.weakUntil>eng.time || source?.returned) return dmg;
    const front=dir!==z.facing;
    if(d.steel && front && z.state==='windup' && dmg>0 &&
       !source?.burnTick && !source?.isBarrel && (!secondary||source?.weaponId||source?.id)){
      const steel=d.steel;
      steel.force=Math.min(steel.need,steel.force+dmg);
      steel.at=eng.time;
    }
    const c=d.coil;
    if(c && !c.grounded && front && !source?.burnTick && !source?.isBarrel &&
       (!secondary || source?.id || source?.weaponId) && dmg>0){
      c.charge=Math.min(c.capacity,c.charge+dmg);
      c.hit=eng.time;
      if(c.charge>=c.capacity){
        c.grounded=true;
        global.EventBus.emit('boss:ground',{x:z.x});
      }
    }
    if (d.energy>0 && !source?.burnTick){
      d.energy=Math.max(0,d.energy-dmg);
      if (!d.energy) vulnerable(eng,z,'core');
    } else if (d.plates && front) {
      // The dock rematch has two shoulder plates. A dodge strips one
      // instantly. Sustained frontal fire also cuts through a plate.
      if (!d.plateHp) d.plateHp=Math.ceil(z.maxHp*.39);
      const absorbed=Math.min(d.plateHp,Math.round(dmg*.76));
      d.plateHp-=absorbed;
      if (!d.plateHp) {
        d.plates--;
        vulnerable(eng,z,'plate');
      }
      return Math.max(1,dmg-absorbed);
    } else if (z.voltShieldTimer>0 && !front && !secondary) {
      vulnerable(eng,z,'volt');
    }
    return dmg;
  }

  function bonus(eng,z,dmg,source,secondary){
    const d=z.duel;
    if (d.weakUntil<=eng.time || source?.returned || source?.burnTick || source?.isBarrel) return dmg;
    if (secondary && !source?.id && !source?.weaponId) return dmg;
    const extra=d.bonus ? Math.round(z.maxHp*(d.day===30 ? .063 : .052)) : 0;
    d.bonus=false;
    return Math.round(dmg*1.52)+extra;
  }

  function begin(z,eng,move,dir,repeat=false){
    const d=z.duel, p=eng.player;
    z.facing=dir;
    z.chargeDir=dir;
    z.state='windup';
    d.action=move;
    d.since=eng.time;
    d.repeat=repeat;
    d.serial++;
    d.sweep={rank:0};
    // Frontal shots energise the three insulators during wind-up and
    // while the bolt is falling. Keep the timing independent of frame rate.
    d.coil=move==='volt'||move==='wall' ? {
      capacity:clamp(295,810,Math.ceil(z.maxHp*.038)),charge:0,hit:-2,
      released:false,grounded:false
    } : null;
    d.energy=d.total=0;
    d.steel=eng.journey && z.type==='general_z' && (move==='blade'||move==='command')
      ? {need:repeat?104:197,force:0,at:-1}:null;
    d.follow=null;
    d.markX=p.x;
    d.markY=p.y;
    d.travel=0;
    z.stateTimer=d.duration=repeat ? .41:duration[move];
    z.strikePending=false;
    z.attackDur=.8;
    z.attackAnim=0;
    global.BossAttacks.prepare(eng,z,move);
    global.EventBus.emit('boss:tell',{x:z.x,id:z.type,move,repeat});
  }

  function phase(z,eng){
    const d=z.duel, hp=z.hp/z.maxHp, final=z.type==='overlord';
    if (z.prologueUnkillable || !d.opened) return;
    if (d.phase===1 && hp <= (final ? .65:.5)) {
      d.phase=2;
      z.phase2Triggered=true;
    } else if (d.phase===2 && final && hp<=.30) {
      d.phase=3;
      z.phase3Triggered=true;
      eng.bossPhase3Red=true;
      z.armor=0;
      z.speed*=1.24;
    } else return;
    d.index=0;
    d.phaseAt=eng.time;
    z.abilityCd=0;
    if (z.type==='juggernaut') z.sirenActive=true;
    if (z.type==='butcher') {
      z.bloodlust=true;z.speed*=1.3;z.attackCd*=.78;
    }
    eng.addShake(6,.19);
    global.VfxSystem.spawnBurst(z.x,z.y-z.height*.49,final?'#e787ff':'#ffaf50',14,true);
    global.EventBus.emit('boss:phase',{x:z.x,phase:d.phase,id:z.type});
  }

  function step(eng,z,dt,dir,dist,slow){
    const d=z.duel;
    z.abilityCd-=dt;
    if (z.exhaustedTimer>0) z.exhaustedTimer=Math.max(0,z.exhaustedTimer-dt);
    if (eng.time<d.recoverUntil || z.exhaustedTimer>0) {
      z.animTime+=dt*.32;
      return;
    }
    if (d.follow) return begin(z,eng,d.follow,dir,true);
    if (d.steel && turnBlade(eng,z))return;
    if (z.state!=='chase') return global.BossAttacks.step(eng,z,dt,slow);
    if (z.strikePending) return;
    if (z.attackAnim<=0) {
      z.facing=dir;
      phase(z,eng);
      const visible=z.x>=eng.cameraX+57 && z.x<=eng.cameraX+eng.viewWidth-57;
      const seq=d.sequence[d.phase-1];
      const move=seq[d.index%seq.length];
      const range=global.BossAttacks.range(z,move);
      if (visible && z.abilityCd<=0 && dist<=range &&
          (dist>138 || !d.opened || d.index===0 || z.abilityCd< -1.35)) {
        d.index++;
        z._skillCycle=(z._skillCycle||0)+1;
        return begin(z,eng,move,dir);
      }
    }
    if (dist>z.attackRange-14) {
      const entering=z.x<eng.cameraX || z.x>eng.cameraX+eng.viewWidth;
      const speed=(entering ? 1.65 : z.attackAnim>0 ? .42:1)*slow;
      z.x+=dir*z.speed*speed*dt;
      z.animTime+=dt*speed;
      z._isMoving=true;
      const heavy=z.height>370;
      z._stompCd=(z._stompCd||0)-dt*speed;
      if (z._stompCd<=0) {
        z._stompCd=heavy ? .52:.6;
        if(!entering){
          eng.addShake(heavy?3:1.85,.075);
          global.VfxSystem.spawnDust(z.x,z.y+4,-dir*18,7);
        }
      }
    } else {
      z.animTime+=dt*.58;
      if (dist>88) z.x+=dir*z.speed*.22*slow*dt;
    }
    if (dist<=z.attackRange+10 && z.attackTimer<=0 && z.attackAnim<=0){
      z.attackDur=z.attackAnim=z.bloodlust ? .66:.8;
      z.attackTimer=z.attackCd+.35;
      z.strikePending=true;
      d.opened=true;
    }
  }

  // A landed heavy hit carries the player out of the attacker's feet.
  // This motion is additive. Turning, firing and walking are still live,
  // and a dash cancels the rest of the skid immediately.
  function shove(eng,z,dir,length){
    const p=eng.player;
    if((!z.duel&&!z.wire&&!z.runaway&&!z.slab) || z.prologueUnkillable || p.inMech || p.hp<=0 || p.dashTimer>0 || !dir)return;
    const margin=eng.mode==='campaign'?(dir>0?eng.worldWidth-p.x-68:p.x-(eng.worldLeft||0)-68):length;
    const distance=Math.min(length,Math.max(0,margin));
    p.hurtUntil=Math.max(p.hurtUntil||0,eng.time+.49);
    if(p.struck)p.struck.slide=Math.min(1,distance/130);
    if(distance<3)return;
    p.shove={dir,distance,u:0,span:.212+distance*.00065,scuffed:0};
    eng.hitstop=Math.max(eng.hitstop||0,.041);
    eng.cameraImpulse=(eng.cameraImpulse||0)*.32+dir*94;
  }

  function slide(eng,dt){
    const p=eng.player,k=p.shove;
    if(p.dashFrom!=null || p.hp<=0 || p.hookPullTimer>0 || p.inMech){
      p.shove=null;
      return;
    }
    const u=k.u,x=p.x;
    k.u=Math.min(1,u+dt/k.span);
    const step=k.dir*k.distance*((1-u)**1.72-(1-k.u)**1.72);
    p.x+=step;
    if(eng.mode==='campaign')p.x=clamp((eng.worldLeft||0)+68,eng.worldWidth-68,p.x);
    // Stagger the first rank behind Alex. No damage or score for being hit.
    for(const a of eng.zombies){
      if(a._dead || a.isBoss || a.isMiniBoss || a.ride || a._bumped===k || a.jumpZ>84)continue;
      if((a.x-x)*k.dir< -8 || (a.x-p.x)*k.dir>65)continue;
      a._bumped=k;
      a.guardStrikePending=false;
      a.attackAnim=0;
      a.attackTimer=Math.max(a.attackTimer||0,.6);
      a.stagger=Math.max(a.stagger||0,.42);
      a.vx=k.dir*(a.armor>0?252:517);
      a.hitDir=k.dir;a.hitHeight=.43;
      a.flinchWeight=.74;a.flinchTimer=.19;
    }
    if(k.u>=k.scuffed){
      k.scuffed+=.24;
      global.VfxSystem.spawnDust(p.x-k.dir*17,p.y-2,k.dir*93,3);
    }
    if(k.u>=1 || Math.abs(step)>Math.abs(p.x-x)+.01)p.shove=null;
  }

  function cocoon(eng,cc){
    if (cc.owner) vulnerable(eng,cc.owner,'nest');
  }

  // A dash that crosses the actual projectile, not a generic invulnerability
  // timer, can send it back. Shots of a volley share the same serial.
  function charged(ep,eng=global.GameEngine){
    if(!ep.waveCore || !ep.owner || ep.owner._dead || ep.hp<=0 ||
       ep.returned || ep.vanished || ep.delay>0 || !ep.flight || ep._hitPlayer)return false;
    const dx=ep.x-eng.player.x;
    return dx*ep.vx<0 && Math.abs(dx)<=308;
  }

  function hitWave(eng,ep,damage,source){
    if(!charged(ep,eng)||damage<=0)return;
    const fx=global.VfxSystem;
    const precise=source?.volley?.rested;
    const blade=source?.meleeStyle==='katana' || source?.meleeStyle==='lightsaber';
    const scale=source?.meleeStyle==='chainsaw'?2:source?.isFlame||source?.isCryo?1.24:1;
    // The pistol's deliberately spaced first shot and the short blade
    // contact both crack the regulator immediately, even at level one.
    ep.hp=precise||blade?0:Math.max(0,ep.hp-Math.round(damage*scale));
    ep.flashAt=eng.time;
    fx.spawnBurst(ep.x,ep.y-37,'#ffe8a6',ep.hp?4:9,true);
    if(ep.hp>0)return;
    ep.disrupted=true;
    deflect(eng,ep,true);
  }

  function parryable(ep){
    const z=ep.owner;
    return (ep.isBoomerangCleaver||ep.isEnergySlash) && z?.duel && !z._dead &&
      z.duel.lastReturn!==ep.serial && !ep._hitPlayer && !ep.returned && !ep.vanished;
  }

  function clash(eng,ep,dt){
    const p=eng.player,b=p.blastGuard;
    if(!b || b.until<eng.time || p.hp<=0 || p.dashTimer>0 || b.dir!==p.facing ||
        b.id!==p.activeWeaponId || !parryable(ep) || ep.vx*b.dir>=0)return false;
    const dist=(ep.x-p.x)*b.dir;
    if(dist>b.width || dist-ep.vx*dt*b.dir<39)return false;
    // A front-rank enemy or shield can absorb the shot. A kill on this
    // very frame opens the line before the blade arrives at the muzzle.
    for(const a of eng.zombies){
      const offset=(a.x-p.x)*b.dir;
      if(a!==ep.owner && !a._dead && a.jumpZ<130 && offset>4 && offset<dist-9)return false;
    }
    if(!deflect(eng,ep,true))return false;
    ep.disrupted=true;
    p.blastGuard=null;
    global.VfxSystem.addHitStar(ep.x,ep.y,33,'#f8ffed');
    global.EventBus.emit('boss:clash',{x:ep.x,y:ep.y});
    return true;
  }

  function deflect(eng,ep,parry=false){
    const z=ep.owner;
    if (!z?.duel || z.prologueUnkillable || z._dead || (!parry && !dash(eng)) || ep.isIncendiaryMortar) return false;
    if (ep.isButcherHook) {
      vulnerable(eng,z,'hook');
      ep.vanished=true;
      return true;
    }
    if (z.duel.lastReturn===ep.serial) {ep.vanished=true;return true;}
    z.duel.lastReturn=ep.serial;
    if(ep.waveCore){
      for(const other of global.CombatSystem.enemyProjectiles){
        if(other===ep || !other.waveCore || other.owner!==z || other.serial!==ep.serial)continue;
        if(!other.delay)global.VfxSystem.spawnBurst(other.x,other.y-24,'#7dfbff',5,true);
        other.vanished=true;
      }
      global.EventBus.emit('boss:invert',ep);
    }
    ep.returned=true;ep.noGravity=true;
    ep.vx=-ep.vx;ep.vy=0;ep._hitPlayer=true;
    ep.life=1.6;
    eng.hitstop=Math.max(eng.hitstop,.041);
    global.VfxSystem.spawnBurst(ep.x,ep.y,'#76faff',10,true);
    global.EventBus.emit('boss:reflect',ep);
    return true;
  }

  function flyBack(eng,ep,dt){
    const z=ep.owner;
    ep.life-=dt;
    if(z._dead || z.hp<=0 || ep.life<=0)return true;
    const dx=z.x-ep.x,dy=z.y-z.height*.47-(z.jumpZ||0)-ep.y,len=Math.hypot(dx,dy);
    if(eng.journey && ep.isEnergySlash){
      // A returning cut shatters the approaching blades of its own volley
      // at their crossing. Do not cancel a later attack or an earlier hit.
      for(const other of global.CombatSystem.enemyProjectiles){
        if(!other.isEnergySlash||other===ep||other.vanished||other.owner!==z||other.serial!==ep.serial||
           other.returned||other.delay>0||other._hitPlayer)continue;
        if(Math.abs(other.x-ep.x)>41+dt*1560)continue;
        other.vanished=true;
        global.VfxSystem.spawnBurst(other.x,other.y,'#c5ffff',7,true);
      }
    }
    if(len<=dt*960+z.width*.23){
      vulnerable(eng,z,'return');
      const damage=Math.max(80,Math.round(z.maxHp*(ep.disrupted?.026:.043)));
      global.CombatSystem.damageZombie(z,damage,280,dx<0?-1:1,true,{returned:true,fixedDamage:true},eng);
      return true;
    }
    ep.vx=960*dx/len;ep.vy=960*dy/len;
    ep.rot=(ep.rot||0)+dt*Math.sign(dx)*23;
    ep.x+=ep.vx*dt;ep.y+=ep.vy*dt;
    return false;
  }

  function sky(eng,s){
    const z=s.owner,c=s.coil;
    if(!z || z._dead || z.hp<=0)return false;
    if(c && z.duel.coil===c)z.duel.coil=null;
    if(c?.grounded){
      // Turn the strike into a short circuit across the Warden's line.
      // No extra break, reward or new shield if a rear hit did it first.
      s.x=z.x;
      if(!vulnerable(eng,z,'volt'))return true;
      const fx=global.VfxSystem,cs=global.CombatSystem;
      const targets=eng.zombies.filter(a=>a!==z&&!a.isBoss&&!a._dead&&
        Math.abs(a.x-z.x)<=284).sort((a,b)=>Math.abs(a.x-z.x)-Math.abs(b.x-z.x));
      for(const a of targets.slice(0,4)){
        if(a._dead)continue;
        const dir=Math.sign(a.x-z.x)||1;
        const y=a.y-(a.jumpZ||0)-a.height*.56;
        fx.spawnLightning([{x:z.x,y:z.y-z.height*.53},
          {x:(z.x+a.x)*.5,y:y-58},{x:a.x,y}],.18);
        a.stagger=Math.max(a.stagger||0,.59);
        cs.damageZombie(a,Math.round((eng.dayConfig?.hpScale||eng.survival?.hpScale||1)*112),
          434,dir,true,{fixedDamage:true,isTesla:true},eng);
      }
      cs.damageZombie(z,Math.round(z.maxHp*.031),0,-z.facing,true,
        {fixedDamage:true,returned:true,isTesla:true},eng);
      return true;
    }
    if (!dash(eng))return false;
    if (Math.abs(eng.player.x-s.x)>s.radius+12) return false;
    vulnerable(eng,s.owner,'volt');
    return true;
  }

  // This runs only after a victory is locked. No damage, new kills,
  // item collection or extra XP can result from the visual shockwave.
  function end(eng,body){
    const c=global.CombatSystem,p=eng.player,fx=global.VfxSystem;
    const final=body.bossId==='overlord';
    eng._finish.duel={body,final,at:eng.time,side:body.fallDir,landed:false};
    p.hookPullTimer=p.screamerPullTimer=p.flashblindTimer=p.burnTimer=p.bleedTimer=0;
    p.hookPullSource=null;
    p.reloading=false;
    for(const ep of c.enemyProjectiles) {
      if(!ep.delay && ep.x>eng.cameraX && ep.x<eng.cameraX+eng.viewWidth)
        fx.spawnBurst(ep.x,ep.y,'#9de9ec',4,true);
    }
    c.enemyProjectiles.length=c.bossBeams.length=c.skyStrikes.length=0;
    c.bullets.length=c.grenades.length=0;
    for (const cc of c.bioCocoons)fx.spawnBurst(cc.x,cc.y-38,'#a8e855',6,true);
    c.bioCocoons.length=0;
    eng.hurtFlash=eng.screenSplatter=eng.cameraImpulse=0;
    for(const z of eng.zombies){
      z._moveBlend=0;
      z._isMoving=z.strikePending=z.guardStrikePending=false;
      z.eliteState='';
      z.attackAnim=0;
    }
    global.EventBus.emit('boss:collapse',{x:body.x,id:body.bossId});
    eng.addShake(5.5,.1);
  }

  function after(eng,dt){
    const f=eng._finish,d=f.duel,body=d.body;
    const t=f.time;
    const final=d.final;
    eng.recoilX=(eng.recoilX||0)*Math.exp(-dt*13);
    const landAt=body.fallTime*.82;
    const dx=d.side*(body.height*.47-(body.foldOffset||0));
    const targetX=body.x+dx;
    if(!d.landed && t>=landAt){
      d.landed=true;
      const fx=global.VfxSystem;
      const n=final?12:8;
      fx.spawnDust(targetX,body.y,141,n);
      fx.spawnDust(targetX,body.y,-107,n);
      eng.addShake(final?10:7.7,.19);
      fx.spawnBurst(targetX,body.y-12,final?'#bc96ef':'#e2af6a',n+4,true);
    }
    if(t<.68){
      const midpoint=(body.x+dx*.74+eng.player.x)*.5;
      const shift=clamp(-88,88,midpoint-(eng.cameraX+.5*eng.viewWidth));
      eng.cameraX+=shift*(1-Math.exp(-dt*2.7));
    }
    for(const z of eng.zombies){
      if(z.x<eng.cameraX-210 || z.x>eng.cameraX+eng.viewWidth+210)continue;
      z.hitFlash=Math.max(0,(z.hitFlash||0)-dt);
      z.flinchTimer=Math.max(0,(z.flinchTimer||0)-dt);
      z.jumpZ=Math.max(0,(z.jumpZ||0)-dt*351);
      if(z._blownBack){
        z.x+=z.vx*dt;
        z.vx*=Math.exp(-dt*6.4);
        const flight=Math.max(0,1-(t-z._blownBack)/.57);
        z.jumpZ=Math.sin(flight*Math.PI)*(z.isMiniBoss ? 17:55);
        z._airBlend=flight;
        z.walkDistance=(z.walkDistance||0)+Math.abs(z.vx)*dt*.43;
      }else {
        const offset=z.x-body.x;
        const radius=(t-.06)*(final?2270:1660);
        if(radius>Math.abs(offset)) {
          z._blownBack=t;
          z.hitDir=offset<0?-1:1;
          const clearance=z.hitDir===d.side ? Math.max(0,body.height*.94+67-Math.abs(offset)) : 0;
          z.vx=z.hitDir*Math.max(clearance*6.14,z.isMiniBoss ? 328 : final?872:591);
          z.flinchTimer=.2;
          z.flinchWeight=.81;
        }
      }
    }
  }

  global.Duel={init,step,begin,dash,shove,slide,charged,hitWave,vulnerable,impact,bonus,parryable,clash,deflect,flyBack,cocoon,sky,end,after,
    limit:(eng,x)=>eng.mode==='campaign' ? clamp((eng.worldLeft||0)+77,eng.worldWidth-77,x) : x};
})(window);
