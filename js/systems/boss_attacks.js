// Boss moves share a timeline. All distances are in lane coordinates.
// Repeated charges get their own warning and never retarget in mid-flight.
(function(global){
  'use strict';
  const rushes={
    // State, maximum travel, travel time, hit radius, damage multiplier
    charge: ['charge',389,.70,116,1.12],
    double: ['charge',412,.68,119,1.08],
    rocket: ['rocket_charge',507,.68,117,1.15],
    blade:  ['blitz_dash',408,.41,108,.91],
    command:['blitz_dash',461,.43,106,.92],
    whirl:  ['whirlwind',514,1.26,138,.70]
  };
  const beamTime=.92;
  const jumpTime=.91;
  const clamp=(a,b,x)=>Math.min(b,Math.max(a,x));
  function shot(z,data){
    const ep={
      owner:z,serial:z.duel.serial,flight:0,x:z.x+z.facing*76,y:z.y-115,
      vx:z.facing*540,vy:0,groundY:z.y+82,radius:20,noGravity:true,life:1.55,
      damage:Math.round(z.damage*.90),...data
    };
    if(ep.isSpinningCleaver||ep.isBoomerangCleaver||ep.isButcherHook){
      ep.castFrom=global.DayZBattle?.release(z,z.duel.action);
      ep.startX=ep.x;ep.startY=ep.y;
    }
    global.CombatSystem.enemyProjectiles.push(ep);
  }
  const sky=(z,kind,x,radius,power,timer)=>global.CombatSystem.skyStrikes.push({
    kind,x,radius,timer,maxTimer:timer,owner:z,damage:Math.round(z.damage*power)
  });

  function range(z,move) {
    // Don't start a swing that cannot reach a stationary player.
    const rush=rushes[move];
    if (rush) return Math.min(544,rush[1]+rush[3]-59);
    if (move==='rift'||move==='flame')return z.duel.day===21 ? 476 : 422;
    if (move==='leap')return 497;
    return z.duel.opened ? 547 : 484;
  }

  function prepare(eng,z,move){
    const d=z.duel;
    const fx=global.VfxSystem;
    if (rushes[move]) {
      const r=rushes[move];
      d.targetX=global.Duel.limit(eng,z.x+z.facing*r[1]);
      d.travel=Math.abs(d.targetX-z.x);
      d.radius=r[3];
      if(move==='command'){
        for(const other of eng.zombies) if(!other.isBoss)other._generalBuffTimer=5.5;
      }
    } else if (move==='leap'){
      d.targetX=global.Duel.limit(eng,z.x+clamp(-520,520,d.markX-z.x));
      d.radius=160;
    } else if(move==='beam') {
      z.state='beam_charge';
      d.energy=d.total=Math.round(z.maxHp*.026);
      global.CombatSystem.bossBeams.push({
        owner:z,x:z.x+z.facing*66,y:z.y-z.height*.48,dir:z.facing,length:820,
        charge:d.duration,warmup:d.duration,active:beamTime,damage:Math.round(z.damage*.46),tickCd:0
      });
      if(!d.escort && eng.zombies.length<13) {
        d.escort=true;
        const hp=(eng.dayConfig?.hpScale||eng.survival?.hpScale||1)*.52;
        global.EnemySystem.spawnMiniBoss(hp,eng,false,1,'executioner',z.facing);
      }
    } else if (move==='rift' || move==='flame'){
      d.reach=d.day===21?520:478;
    } else if (move==='reactor'){
      z.reactorShieldTimer=4.8;
      z.reactorShieldHp=Math.round(z.maxHp*.108);
      fx.spawnBurst(z.x,z.y-126,'#ffb835',13,true);
    }
  }

  function recover(eng,z,cooldown,hold=.34){
    const d=z.duel;
    d.opened=true;
    z.state='chase';z.stateTimer=0;
    z.whirlSpin=0;
    z.abilityCd=cooldown;
    d.energy=0;
    d.recoveryStarted=eng.time;
    d.recoverUntil=eng.time+hold;
    z.attackTimer=Math.max(z.attackTimer,.44+hold);
    z.attackDur=.8;z.attackAnim=Math.min(.325,hold);
  }

  // The head of the hammer hits inside the first slab, clear of the
  // leading boot. Damage still uses the full width of every slab.
  function hammerOffset(z){
    const d=z.duel;
    const span=(d.reach||range(z,'rift'))/(d.day===21?4:3);
    const contact=global.DayZBattle?.release(z,'rift');
    if(contact)return Math.min(Math.abs(contact.x-z.x),span*.92);
    return Math.min((z.height||310)*.0108*32.5,span*.92);
  }
  // Shared by the Warden's two physical shells and the visible muzzle.
  function launchPoint(z){
    const palm=global.DayZBattle?.release(z,'mortar');
    if(palm)return palm;
    const k=(z.height||310)*.0108,forward=45.4,rise=47.1;
    return {forward,rise,x:z.x+(z.chargeDir||z.facing)*k*forward,y:z.y-k*rise};
  }
  function launchAngle(z){
    const m=launchPoint(z);
    const dx=Math.abs((z.duel?.markX??z.x)-m.x);
    return -clamp(.43,.81,Math.atan2(4*(78+Math.min(58,dx*.12))-(z.y-m.y),dx));
  }
  function command(eng,z){
    const d=z.duel,fx=global.VfxSystem,cs=global.CombatSystem;
    const dir=z.chargeDir;
    const move=d.action;
    d.releaseAt=eng.time;
    d.opened=true;
    z.attackAnim=0;
    global.EventBus.emit('boss:release',{x:z.x,type:z.type,move});
    if (rushes[move]){
      const r=rushes[move];
      z.state=r[0];
      d.hurt=false;d.dodged=false;
      d.fromX=z.x;
      z.stateTimer=d.active=r[2];
      fx.spawnDust(z.x,z.y-3,-dir*158,12);
      return;
    }
    if(move==='leap'){
      z.state='overlord_jump';
      d.fromX=z.x;
      z.stateTimer=d.active=jumpTime;
      z.jumpVz=566;
      fx.spawnDust(z.x,z.y+1,0,17);
      return;
    }
    if (move==='rift' || move==='flame'){
      z.state='breaker';
      d.pillar=0;d.hurt=false;
      d.pieces=d.day===21?4:3;
      z.stateTimer=d.active=.165*d.pieces;
      z.attackAnim=.36;
      eng.addShake(7.5,.20);
      const contact=move==='rift'?z.x+dir*hammerOffset(z):
        (global.DayZBattle?.release(z,'flame')?.x??z.x+dir*68);
      global.EventBus.emit('combat:explosion',{x:contact,y:z.y});
      return;
    }
    let cd=3.45;
    switch(move) {
      case 'hook':
        shot(z,{vx:dir*595,isButcherHook:true,damage:z.damage,radius:18,life:1.1});
        break;
      case 'cleaver':
        shot(z,{isSpinningCleaver:true,rot:0,vy:-14,radius:22});
        break;
      case 'axe':
        shot(z,{isBoomerangCleaver:true,rot:0,age:0,vx:dir*609,radius:26,life:2.1});
        break;
      case 'brood':
        if (cs.bioCocoons.length<3){
          for(let i=0;i<2;i++){
            const cx=global.Duel.limit(eng,z.x+dir*(139+i*128));
            cs.bioCocoons.push({x:cx,y:z.y,hp:195,maxHp:195,timer:4.2,maxTimer:4.2,hitFlash:0,owner:z});
            fx.spawnBurst(cx,z.y-12,'#97ee56',7,true);
          }
        }
        cd=3.95;
        break;
      case 'acid':
        // Spaced droplets have separate visible trajectories and a shared
        // parry. Their origins all stay at the mouth, even on a short screen.
        for(let i=0;i<4;i++) {
          const delay=i*.092;
          const mouth=global.DayZBattle?.release(z,'acid',delay);
          const y=mouth?.y??z.y-z.height*.64, target=Math.abs(d.markX-z.x);
          const start=mouth?(mouth.x-z.x)*dir:54;
          const range=clamp(128,785,target+(i-1.5)*105);
          const life=.68+i*.105;
          shot(z,{x:z.x+dir*start,y,groundY:z.y,delay,noGravity:false,
            vx:dir*(range-start)/life,vy:(z.y-y)/life-404*life,gravity:808,
            damage:Math.round(z.damage*(z.type==='overlord'?.42:.68)),radius:11,life:life+.12});
        }
        global.EventBus.emit('enemy:attack',{type:'spitter'});
        break;
      case 'rain':
        for(let i=0;i<6;i++) sky(z,'acid_rain',d.markX+(i-2.5)*151,63,.74,.83+i*.18);
        cd=3.82;
        break;
      case 'volt': case 'wall': {
        z.voltShieldTimer=2.62;
        sky(z,'lightning',d.markX,94,.95,.93);
        if(d.coil){
          d.coil.released=true;
          cs.skyStrikes[cs.skyStrikes.length-1].coil=d.coil;
        }
        if (move==='wall'){
          const hp=(eng.dayConfig?.hpScale||eng.survival?.hpScale||1)*.61;
          for(const side of [-1,1])global.EnemySystem.spawnZombie('riot',hp,eng,side,132);
        }
        cd=4.2;break;
      }
      case 'mortar': {
        const muzzle=launchPoint(z);
        for(let i=0;i<2;i++) {
          const tx=d.markX+dir*(i===0?-49:126);
          cs.launchMortar(muzzle.x,muzzle.y,tx,z.y,.84+i*.29,Math.round(z.damage*.83),13);
        }
        break;
      }
      case 'slash': case 'cross':
        // The rematch alternates high and low cuts. The last one returns.
        for(let i=0;i<3;i++){
          const high=move==='cross' && i===1;
          shot(z,{isEnergySlash:true,high,vx:dir*(high?625:545),y:z.y-(high?136:75),
            delay:i*(move==='cross'?.245:.166),radius:24,life:1.62,reverseAt:move==='cross'&&i===2 ? .82:0,
            damage:Math.round(z.damage*.7)});
        }
        break;
      case 'wave': case 'reactor':
        for(let i=0;i<(move==='reactor'?2:1);i++) {
          // Only the clone's unstable wave carries a regulator. The
          // final Behemoth still requires a dodge, as in the early duels.
          const core=z.type==='colossus' && !z.prologueUnkillable;
          const capacitor=core?{waveCore:true,hp:160,maxHp:160,flashAt:-2}:{};
          shot(z,{isReactorWave:true,vx:dir*(522+i*86),delay:i*.44,y:z.y-42,radius:34,life:1.8,...capacitor});
        }
        eng.addShake(7,.15);
        break;
      case 'freight':
        // Distinct from the prison encounter: dropping loads close the
        // escape on alternate sides, leaving space between the impacts.
        for(let i=0;i<3;i++) sky(z,'debris',d.markX+dir*[0,-294,294][i],84,.86,.92+i*.22);
        cd=2.7;
        break;
    }
    recover(eng,z,cd);
  }

  function fracture(eng,z,dt){
    const d=z.duel, fx=global.VfxSystem;
    z.stateTimer-=dt;
    const half=d.reach/d.pieces*.5;
    while(d.pillar<d.pieces && d.active-z.stateTimer>=d.pillar*.165){
      const x=z.x+z.facing*half*(1+d.pillar*2);
      const flame=d.action==='flame';
      d.pillar++;
      if(!flame)global.Crowd.sweep(eng,z,x-half,x+half,z.facing,116,d.sweep);
      const contact=!flame&&d.pillar===1?z.x+z.facing*hammerOffset(z):x;
      fx.spawnDust(contact,z.y+2,z.facing*86,9);
      fx.spawnBurst(contact,z.y-7,flame?'#ff9b48':'#ffe99b',7,true);
      if (flame) global.PropsSystem.fires.push({x,y:z.y+2,halfW:half,life:3.2,maxLife:3.2,tickCd:.44});
      if(!d.hurt && Math.abs(eng.player.x-x)<=half+12){
        if(global.Duel.dash(eng)) {
          global.Duel.vulnerable(eng,z,'rift');
          return;
        }
        d.hurt=true;
        global.PlayerSystem.damagePlayer(Math.round(z.damage*(flame ? .78:1.05)),eng,z.x);
      }
    }
    if (z.stateTimer<=0) {
      // Walking clear is enough for the first hammer duel. A dash
      // through the crack still interrupts the following slabs early.
      if(!d.hurt && d.day===3 && global.Duel.vulnerable(eng,z,'rift'))return;
      if (!d.hurt) z.exposedTimer=1.18;
      recover(eng,z,2.7,.45);
    }
  }

  function rush(eng,z,dt,slow){
    const d=z.duel,move=d.action,dir=z.chargeDir;
    const r=rushes[move],p=eng.player;
    const prev=z.x;
    z.stateTimer=Math.max(0,z.stateTimer-dt);
    const u=1-z.stateTimer/d.active;
    const acceleration=1-(1-u)*(1-u)*(.83*u+1);
    // The travel forecast is an upper bound. Ice still slows the attack.
    const dest=d.fromX+(d.targetX-d.fromX)*acceleration;
    z.x+=Math.sign(dest-z.x)*Math.min(Math.abs(dest-z.x),dt*2*d.travel/d.active*Math.min(1,slow));
    z.animTime+=dt*2.7;
    z._isMoving=true;
    if (move==='whirl') z.whirlSpin=u*8*Math.PI;
    global.Crowd.sweep(eng,z,prev-dir*38,z.x+dir*r[3],dir,
      z.type==='colossus'||z.type==='overlord'?157:128,d.sweep);
    const contact=p.x>=Math.min(z.x,prev)-r[3] && p.x<=Math.max(z.x,prev)+r[3];
    if (contact && !d.hurt && !d.dodged){
      if(global.Duel.dash(eng)) {
        d.dodged=true;
        global.VfxSystem.spawnBurst(p.x,p.y-57,'#9bfbff',8,true);
      } else if(!(p.invuln>0)){
        d.hurt=true;
        const hp=p.hp;
        global.PlayerSystem.damagePlayer(Math.round(z.damage*r[4]),eng,z.x);
        if (move==='rocket' && !p.inMech && p.hp<hp) {p.burnTimer=2;p.burnTick=.42;}
      }
    }
    if (z.stateTimer>0) return;
    const combo=!d.repeat && ['command','double'].includes(move);
    if(move==='rocket'){
      z.backWeakTimer=2.65;
      global.PropsSystem.fires.push({x:z.x-dir*88,y:z.y+2,halfW:93,life:3.7,maxLife:3.7});
    }
    global.VfxSystem.spawnDust(z.x+dir*49,z.y-2,dir*160,12);
    eng.addShake(4.5,.135);
    d.skid=eng.time;
    const rest=move==='whirl'||d.repeat;
    // A reactor titan has too much momentum to stop cleanly after
    // missing its entire charge, even if the player escaped on foot.
    if(move==='charge' && !d.hurt && !d.dodged && (d.day===24||d.day===30) &&
       global.Duel.vulnerable(eng,z,'skid'))return;
    if(!combo && (d.dodged || d.firstDodge)) {
      d.firstDodge=false;
      if(global.Duel.vulnerable(eng,z,'dash'))return;
    }
    recover(eng,z,rest?3.65:2.75,combo?0:rest?1.18:.53);
    if(combo) {d.firstDodge=d.dodged; d.follow=move;return;}
    if(rest || !d.hurt) z.exposedTimer=1.58;
    if(rest) z.exhaustedTimer=1.18;
  }

  function jump(eng,z,dt){
    const d=z.duel,fx=global.VfxSystem;
    z.stateTimer=Math.max(0,z.stateTimer-dt);
    const u=1-z.stateTimer/d.active;
    z.x=d.fromX+(d.targetX-d.fromX)*u*(2-u);
    z.jumpZ=4*128*u*(1-u);
    z.jumpVz=512*(1-2*u)/d.active;
    if(z.stateTimer>0)return;
    z.jumpZ=z.jumpVz=0;
    z.impactAt=eng.time;
    global.Crowd.sweep(eng,z,z.x-d.radius,z.x+d.radius,0,168,d.sweep);
    eng.addShake(11,.26);
    fx.spawnDust(z.x,z.y+3,0,22);
    global.EventBus.emit('combat:explosion',{x:z.x,y:z.y});
    const near=Math.abs(eng.player.x-z.x)<=d.radius;
    const missed=!near || global.Duel.dash(eng);
    if(!missed)global.PlayerSystem.damagePlayer(Math.round(z.damage*.86),eng,z.x);
    recover(eng,z,3.8,.52);
    if (!d.repeat) {
      d.firstDodge=missed;
      d.follow='leap';
    } else {
      for (const i of [-2,-1,1,2]) sky(z,'debris',z.x+i*190,74,.72,.95+.11*Math.abs(i));
      if (missed && d.firstDodge) global.Duel.vulnerable(eng,z,'land');
      d.firstDodge=false;
    }
  }

  function step(eng,z,dt,slow){
    const d=z.duel;
    switch(z.state){
      case 'windup':
        z.stateTimer-=dt;
        if(z.stateTimer<=0)command(eng,z);
        break;
      case 'beam_charge':
        z.stateTimer-=dt;
        if(z.stateTimer<=0 && d.energy) {
          d.energy=0;d.opened=true;d.releaseAt=eng.time;
          global.EventBus.emit('boss:release',{x:z.x,type:z.type,move:'beam'});
        }
        if (z.stateTimer<=-beamTime)recover(eng,z,3.95,.58);
        break;
      case 'breaker':fracture(eng,z,dt);break;
      case 'overlord_jump':jump(eng,z,dt);break;
      default:rush(eng,z,dt,slow);
    }
  }
  global.BossAttacks={prepare,step,rushes,range,hammerOffset,launchPoint,launchAngle};
})(window);
