// Kills near the escort fill the three lamps on the driver's door.
// The driver engages the plough automatically. Stopping outside the escort
// radius preserves an earned charge and lets a slower survivor catch up.
(function (global) {
  'use strict';
  const escortRadius = 680;
  // Boarders run in from the blind side or jump onto the bonnet. Each
  // attack belongs to a living enemy and follows the actual vehicle.
  const attacks={
    3: [[1530,-1,'runner',1]],
    12:[[1080,-1,'runner'],[2470,1,'leaper',1],[2700,-1,'leaper',1]],
    16:[[980,1,'leaper',1],[1800,-1,'leaper'],[3040,1,'runner',1],[3200,-1,'runner',1]],
    23:[[1010,-1,'walker',1],[1800,1,'leaper'],[2520,-1,'runner',1],[3670,-1,'walker',1],[3850,1,'runner']],
    27:[[1160,-1,'leaper',1],[1370,1,'runner'],[2510,-1,'runner',1],[3360,1,'leaper'],[3980,-1,'leaper',1],[4070,1,'runner',1]]
  };
  function pursuit(eng,v) {
    const next=v.raids[v.nextRaid];
    if(!next || v.x<next[0] || v.needsEscort || eng.ended || eng._finish)return;
    const [,side,type,cable]=next;
    if(eng.zombies.some(z=>z.ride?.side===side && !z._dead))return;
    v.nextRaid++;
    const close=type==='walker';
    const sx=v.x+side*(cable?(side<0?309:488):close?397:side<0?518:566);
    const strength=(close?1.31:eng.dayConfig.day===3?1:1.14)*eng.dayConfig.hpScale;
    const z=global.EnemySystem.spawnZombieAt(sx,type,strength,eng);
    z.facing=-side;
    z.ride={side,stage:'run',clock:0,takeoff:0,grip:0,arc:0,
      blows:0,health:z.hp,offset:side<0?-235:219};
    if(cable){
      const a=z.ride;
      a.stage='vault';
      a.cable=true;
      a.takeoff=sx;
      z.jumpZ=eng.groundY+115;
      z._moveBlend=0;
      v.cables.push({rider:z,anchor:sx+side*64,x:sx,y:-120,release:null,side});
    }
    global.EventBus.emit('convoy:chase',z);
  }

  function dismount(eng,z,how) {
    const a=z.ride;
    if(!a)return;
    z.ride=null;
    z._moveBlend=0;
    z.jumpVz=how==='drop'?0:126;
    z.stagger=Math.max(z.stagger||0,how==='drop'?.32:.54);
    z.vx=a.side*(how==='drop'?117:367);
    z.recoilV=0;
    z.attackTimer=.87;
    z.attackAnim=0;
    z._skillCd=2.1;
    z._postDrop=true;
    z.postBorn=eng.time-.32;
    if(how!=='drop'){
      global.VfxSystem.spawnBurst(z.x,z.y-85-z.jumpZ,'#ffde87',6,true);
      global.EventBus.emit('convoy:clear',z);
    }
  }

  function rider(eng,z,dt) {
    const v=eng.convoyVan,a=z.ride;
    if(!v || v.delivered || v.hp<=0){dismount(eng,z,'drop');return false;}
    const side=a.side;
    // Shots can interrupt the approach. Once attached, a blow, a dash
    // through the hanging body or several small hits pry the claws loose.
    if(a.health-z.hp>=Math.max(1,z.maxHp*.29) ||
       z.stagger>.18 || z.freezeTimer>0 || z.shockTimer>0){
      dismount(eng,z,'impact');return false;
    }
    const last=z.x;
    const target=v.x+a.offset;
    a.clock+=dt;
    z.facing=-side;
    z.y=eng.groundY;
    if(a.stage==='run'){
      const advance=dt*(side>0?225:Math.min(390,v.curSpeed+166));
      z.x-=side*advance;
      z._isMoving=true;
      z._moveBlend=Math.min(1,(z._moveBlend||0)+dt*12);
      z.walkDistance=(z.walkDistance||0)+Math.abs(z.x-last);
      z.animTime+=dt*2.37;
      if((z.x-target)*side<136){
        a.stage='vault';
        a.clock=0;
        a.takeoff=z.x;
        global.VfxSystem.spawnDust(z.x,z.y,-side*185,5);
        global.EventBus.emit('enemy:leap',z);
      }
    }else if(a.stage==='vault'){
      const duration=a.cable?.91:.515;
      const u=a.arc=Math.min(1,a.clock/duration);
      const h=side<0?41:67;
      const end=target+v.curSpeed*duration*(1-u);
      const swing=a.cable?u*u*(2-u):u;
      z.x=a.takeoff+(end-a.takeoff)*swing;
      if(a.cable){
        const dist=eng.groundY+115-h;
        // The cable pays out quickly, then catches above the running board.
        z.jumpZ=h+dist*(1-u)**1.72;
        z.jumpVz=-1.72*dist*(1-u)**.72/duration;
        a.hang=Math.max(0,Math.min(1,(.94-u)*6));
      }else{
        z.jumpZ=u*h+4*84*u*(1-u);
        z.jumpVz=(h+336*(1-2*u))/.515;
      }
      z._moveBlend=Math.max(0,(z._moveBlend||0)-dt*7);
      a.grip=Math.max(0,(u-.72)/.28);
      if(u>=1){
        a.stage='grip';a.clock=0;a.grip=1;
        a.next=eng.dayConfig.day===3?1.24:.83;
        z.jumpVz=0;
        global.EventBus.emit('convoy:grip',z);
      }
    }else{
      const swing=Math.max(0,Math.min(1,(a.clock-a.next+.41)/.41));
      a.pull=Math.sin(Math.PI*swing);
      a.claw=Math.min(1,swing*1.6);
      z.x=target+side*a.pull*3;
      z.jumpZ=(side<0?41:67)+Math.sin(a.clock*13)*2+a.pull*7;
    }
    if(z.jumpZ<97 && global.PlayerSystem.crossedOnDash(eng.player,Math.min(z.x,last)-51,Math.max(z.x,last)+51)){
      dismount(eng,z,'dash');
      global.CombatSystem.damageZombie(z,Math.round(z.maxHp*.48),418,side,true,{isDomino:true,fixedDamage:true},eng);
      return true;
    }
    if(a.stage==='grip' && a.clock>=a.next){
      a.next+=1.04;
      a.blows++;
      a.lastClaw=eng.time;
      v.cuts[side<0?0:1]=eng.time;
      const amount=Math.round(v.maxHp*(eng.dayConfig.day===3?.041:.061));
      global.PropsSystem.damageConvoyVan(amount,eng,z.x);
      v.pitch=-side*.021;
      global.EventBus.emit('convoy:tear',z);
      if(a.blows>=3)dismount(eng,z,'drop');
    }
    return true;
  }
  function create(eng) {
    const hp = Math.round(680 * (1 + eng.dayConfig.day * .08));
    return {
      x:380, y:eng.groundY+4, targetX:Math.min(eng.evacX-60,380+eng.dayConfig.target),
      hp, maxHp:hp, speed:102, curSpeed:0, pitch:0, suspPhase:0, wheelRot:0,
      moving:false, blocked:false, delivered:false, hitFlash:0, dropTimer:10.5,
      charge:0, armTime:0, rush:0, rushId:0, reset:0, hits:0, impact:0, plough:0,
      raids:attacks[eng.dayConfig.day]||[],nextRaid:0,gripped:0,boarded:0,warning:0,
      cuts:[-100,-100],cables:[]
    };
  }
  function charge(eng, v, z, source) {
    if (v.hp <= 0 || v.delivered || v.charge >= 3 || v.rush || v.reset > 0 ||
        (source?.ram || source?.fromRam) || Math.abs(eng.player.x - v.x) > escortRadius || Math.abs(z.x - v.x) > 745) return;
    v.charge++;
    v.lampAt = eng.time;
    if (v.charge === 3) v.armTime = .26;
  }

  function plough(eng,v) {
    // Collision follows the blade, including a zombie pressed against the
    // radiator before the charge. Never hit the same body twice per run.
    const tip = v.x + 267 + v.plough * 17;
    const contacts = eng.zombies.filter(z => !z._dead && !z.isBoss && z.ramId !== v.rushId &&
      z.x > v.x + 92 && z.x < tip + Math.min(37, z.width*.36) && (z.jumpZ || 0) < 82);
    for (const z of contacts) {
      if (z._dead || z.hp <= 0) continue;
      z.ramId = v.rushId;
      const heavy = z.isMiniBoss || z.type === 'tank' || z.type === 'riot';
      const power = heavy ? .68 : 1;
      z._feralDash = false;
      v.hits++;
      global.EventBus.emit('convoy:ram',z);
      if (v.impact < .04) {
        global.EventBus.emit('convoy:impact',z);
        eng.addShake(heavy ? 5 : 3.8,.12);
        eng.hitstop = Math.max(eng.hitstop || 0, heavy ? .038 : .024);
      }
      v.impact = .14;
      v.curSpeed *= heavy ? .74 : .92;
      global.VfxSystem.addHitStar(z.x-9, z.y-59, false);
      global.VfxSystem.spawnBurst(z.x-10,z.y-34,'#ffd57b',6,true);
      // Large opponents survive the ram, leaving a window for the escort.
      const damage = Math.round(eng.dayConfig.hpScale * (z.isMiniBoss ? 52 : 183));
      global.CombatSystem.damageZombie(z, damage, 580*power, 1, true,
        {ram:true, fixedDamage:true, impactIndex:v.hits, _hitY:z.y-47}, eng);
      if (!z._dead) z.stagger = Math.max(z.stagger || 0, z.isMiniBoss ? .15 : .42);
    }
  }

  function update(dt,eng,v,props) {
    v.y = eng.groundY + 4;
    v.hitFlash = Math.max(0,v.hitFlash-dt);
    v.impact = Math.max(0,v.impact-dt);
    v.reset = Math.max(0,v.reset-dt);
    const gap = eng.player.x - v.x;
    v.needsEscort = Math.abs(gap) > escortRadius;
    if(v.aid)global.Roadside.update(eng,v,dt);
    pursuit(eng,v);
    for(let i=v.cables.length-1;i>=0;i--){
      const rope=v.cables[i],z=rope.rider;
      if(rope.release!=null){
        if(eng.time-rope.release>.58)v.cables.splice(i,1);
      }else if(z._dead || z.ride==null || z.ride.arc>.77){
        rope.release=eng.time;
        rope.rider=null;
      }else{
        rope.x=z.x+rope.side*(z.type==='walker'?22:35);
        rope.y=z.y-z.jumpZ-(z.type==='walker'?105:115);
      }
    }
    let blocking=0;
    v.gripped=v.boarded=v.warning=0;
    for (const z of eng.zombies) {
      if(z._dead || z.hp<=0)continue;
      if(z.ride){
        const a=z.ride;
        if(a.stage==='grip'){
          v.gripped++;
          v.boarded|=a.side<0?1:2;
          v.warning=Math.max(v.warning,a.pull||0);
        }
        continue;
      }
      const d=z.x-v.x;
      if(d>-254 && d<298 && (z.jumpZ||0)<90)blocking++;
    }
    if (v.charge === 3 && !v.job && !v.needsEscort && gap > -460) {
      v.armTime -= dt;
      if (v.armTime <= 0) {
        v.charge = 0;
        v.rush = 1.86;
        v.rushId++;
        v.hits = 0;
        global.EventBus.emit('convoy:throttle',v);
        global.VfxSystem.spawnDust(v.x-134,v.y,-170,6);
      }
    }
    const driving = v.rush > 0 && !v.needsEscort && !v.job;
    v.plough += ((driving ? 1 : 0)-v.plough) * (1-Math.exp(-dt*17));
    v.blocked = blocking >= 2 && !driving;
    const prev = v.curSpeed;
    const drag=v.gripped?Math.max(.49,1-v.gripped*.35):1;
    const target=v.blocked||v.needsEscort ? 0 : driving ? (gap < -375 ? 134 : 229) : v.speed*drag;
    const thrust = driving ? 465 : 145;
    const brake = v.needsEscort || v.blocked ? 355 : 215;
    v.curSpeed = v.job ? global.Roadside.speed(v,dt) : Math.max(prev-brake*dt, Math.min(target,prev+thrust*dt));
    const acceleration = (v.curSpeed - prev) / Math.max(.008,dt);
    const pitch = Math.max(-.026, Math.min(.035, -acceleration*.00011+v.impact*.26));
    v.pitch += (pitch - v.pitch) * Math.min(1,dt*10);
    v.moving = v.curSpeed > (v.job ? 0 : 2);
    if (v.moving) {
      const dx = v.curSpeed * dt;
      v.x += dx;
      for(const z of eng.zombies)if(z.ride?.stage==='grip')z.x+=dx;
      v.wheelRot += dx / 48;
      v.suspPhase += dx * .045;
      // A drum costs roughly half the speed of a van with a retracted blade.
      for (const bar of props.barrels) {
        const d = bar.x - v.x;
        if (d > 0 && d <= 272 + v.plough*17 && !bar.exploded) {
          v.curSpeed *= driving ? .92 : .48;
          v.pitch = .026;
          props.damageBarrel(bar,bar.hp,eng,true);
          break;
        }
      }
      if (driving && !eng._finish && !eng.ended) plough(eng,v);
      v.dropTimer -= dt;
      if (v.dropTimer <= 0) {
        v.dropTimer = 12.5;
        props.spawnBuffDrop(v.x-165,eng.groundY,Math.random()<.5 ? 'heal' : 'power');
      }
    }
    if (v.rush > 0) {
      v.rush = Math.max(0, v.rush-dt);
      if (!v.rush) v.reset = .58;
    }
    if (v.x >= v.targetX - 25) v.delivered = true;
  }
  global.Convoy = { create, charge, update, rider };
})(window);
