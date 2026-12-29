// Generator encounters use two fixed service hatches and an external
// patrol. The hatch shakes before it opens. Dashing over it then can trap
// that group underneath. No damage is dealt before a climber is on its feet.
(function(global){
  'use strict';
  // Seconds, left and right hatch contents, supporting attack from the edge.
  const attacks={
    4:[[5,'walker',null,'hound_z'],[13,null,'runner'],[21,'walker','walker'],[29,null,'runner','hazmat']],
    5:[[4,null,'bucket'],[10,'runner',null,'exploder'],[19,'exploder','walker'],[26,null,'runner','bucket'],[34,'bucket',null,'runner'],[40,'runner','exploder']],
    11:[[6,'walker','runner'],[12,'exploder',null,'riot'],[20,null,'spitter'],[29,'runner',null,'spitter'],[37,'spitter','exploder'],[45,null,'runner','riot']],
    19:[[4,null,'walker','screamer'],[12,'exploder','runner'],[19,'walker',null,'tank'],[25,null,'exploder'],[34,'runner',null,'hazmat'],[42,'exploder','exploder'],[49,'runner','walker','tank']],
    29:[[4,'spitter',null,'riot'],[10,null,'exploder'],[18,'runner','spitter','tank'],[25,'exploder','walker'],[32,null,'runner'],[39,'walker','exploder','riot'],[48,'spitter','spitter'],[54,'runner',null,'tank'],[59,'exploder','runner']]
  };

  // A short travels along the lead of a particular hatch. An early dash
  // stops it at the source. Walking onto the rim while the cable is hot
  // also trips the breaker. Empty beats leave both hatches independent.
  const circuits={
    4: {kind:'relay',side:[0,1,-1,0],loss:.09,seconds:4.15},
    5: {kind:'steam',side:[1,0,-1,0,0,1],loss:.10,seconds:3.58},
    11:{kind:'rotor',side:[-1,0,1,0,1,0],loss:.12,seconds:3.54},
    19:{kind:'radar',side:[1,-1,0,1,0,-1,0],loss:.125,seconds:3.25},
    29:{kind:'core',side:[0,1,-1,0,1,0,-1,0,1],loss:.14,seconds:2.86}
  };

  function create(eng) {
    const day=eng.dayConfig.day, maxHp=Math.round(520*(1+day*.08));
    const x=eng.worldWidth*.5;
    const hatches=[-1,1].map(side=>({
      side,x:x+side*(side>0?304:346),climbAt:0,openedAt:-8,shutAt:-8,queued:null
    }));
    return {x,y:eng.groundY,hp:maxHp,maxHp,hitFlash:0,charge:0,hatches,
      circuit:circuits[day],short:null,returning:null,tripAt:-10,plan:attacks[day]||[],wave:0,pulseAt:-10,coilReadyAt:0};
  }

  function seal(eng,gen,h) {
    h.queued=null;
    if(h.live)ground(eng,gen,h);
    h.shutAt=eng.time;
    const fx=global.VfxSystem;
    fx.spawnBurst(h.x,eng.groundY-5,'#ffb73c',11,true);
    fx.spawnDust(h.x,eng.groundY-4,eng.player.dashDir*118,5);
    eng.addShake(3,.09);
    eng.lootCash+=35;
    fx.addText(h.x,eng.groundY-79,'+$35','#ffd873',false);
    global.EventBus.emit('defense:slam',h);
  }

  function vent(eng,gen){
    const ai=global.EnemySystem, cfg=eng.dayConfig, t=eng.time;
    const next=gen.plan[gen.wave];
    const max=Math.min(cfg.maxAlive+2,17);
    if(next && eng.elapsed>=next[0]){
      gen.wave++;
      const [,left,right,patrol]=next;
      for(const h of gen.hatches){
        const type=h.side<0 ? left : right;
        if(!type)continue;
        h.live=gen.circuit?.side[gen.wave-1]===h.side;
        h.queued=type;
        h.openedAt=t;
        h.climbAt=t+1.12;
        global.EventBus.emit('defense:knock',h);
      }
      if(patrol && ai.zombies.length<max) {
        ai.spawnZombie(patrol,cfg.hpScale,eng,left&&!right?1:-1,128);
      }
    }
    for (const h of gen.hatches) {
      if(!h.queued)continue;
      if(global.PlayerSystem.crossedOnDash(eng.player,h.x-84,h.x+84)){
        seal(eng,gen,h);continue;
      }
      if(t>=h.climbAt) {
        if(h.live){
          const seconds=gen.circuit.seconds;
          gen.short={h,start:t,deadline:t+seconds};
          global.EventBus.emit('defense:short',h);
        }
        if(ai.zombies.length<max) {
          const z=ai.spawnZombieAt(h.x,h.queued,cfg.hpScale,eng);
          z.climbAt=t;
          z.facing=-h.side;
          z.attackTimer=1.03;
          z._skillCd=1.2;
          h.emergedAt=t;
          global.EventBus.emit('defense:open',h);
        }
        h.queued=null;
      }
    }
  }

  function ground(eng,gen,h){
    const t=eng.time;
    h.live=false;
    gen.short=null;
    h.closedAt=t;
    gen.hp=Math.min(gen.maxHp,gen.hp+Math.ceil(gen.maxHp*(gen.dynamo ? .008 : .028)));
    gen.returning={start:t,h,kind:gen.circuit.kind,hit:new Set(),step:0};
    global.VfxSystem.spawnBurst(h.x,gen.y-10,'#7df8ff',10,true);
    global.EventBus.emit('defense:ground',{x:h.x,kind:gen.circuit.kind});
    eng.addShake(2.6,.09);
  }

  function liveCable(eng,gen){
    const fault=gen.short;
    if(!fault)return;
    const {h,deadline}=fault;
    const t=eng.time, p=eng.player;
    if(Math.abs(p.x-h.x)<=88 || global.PlayerSystem.crossedOnDash(p,h.x-88,h.x+88)){
      ground(eng,gen,h);
      return;
    }
    if(t<deadline){
      if(!fault.warned && deadline-t<=1.05){
        fault.warned=true;
        global.EventBus.emit('defense:short',{x:gen.x+h.side*98,late:true});
      }
      return;
    }
    gen.short=null;
    h.live=false;
    gen.charge=0;
    gen.coilReadyAt=t+1.9;
    gen.tripAt=t;
    global.VfxSystem.spawnLightning([{x:gen.x+h.side*54,y:gen.y-7},
      {x:gen.x+h.side*77,y:gen.y-70},{x:gen.x,y:gen.y-132}],.29);
    eng.addShake(4,.13);
    global.EventBus.emit('defense:trip',gen);
    global.PropsSystem.damageGenerator(Math.ceil(gen.maxHp*gen.circuit.loss),eng,h.x);
  }

  function groundedAttack(eng,gen){
    const wave=gen.returning;
    if(!wave)return;
    const {kind,start,h,hit}=wave;
    const age=eng.time-start;
    const steam=kind==='steam',rotor=kind==='rotor',core=kind==='core',radar=kind==='radar';
    // The vent heats a stretch of floor. The turbine and core send a
    // travelling front. The radar sweeps pick up new arrivals at range.
    const source=rotor||core||radar?gen.x:h.x;
    const bound=steam?211:core?865:rotor?692:radar?1100:803;
    const range=rotor||core ? Math.min(bound,Math.max(0,age-.095)*1090) : bound;
    if(age>(steam?2.54:radar?2.28:core?1.36:rotor?.94:.75)){
      gen.returning=null;
      return;
    }
    if(steam && age<.07 || radar && (wave.step>=3 || age<wave.step*.65+.12))return;
    const candidates=eng.zombies.filter(z=>!z._dead && !z.isBoss && !z.isMiniBoss &&
      !hit.has(z) && z.hp>0 && Math.abs(z.x-source)<range &&
      (z.climbAt==null || eng.time-z.climbAt>.54) && (!steam || !(z.jumpZ>125)));
    if(!candidates.length)return;
    if(radar || kind==='relay'){
      const limit=radar?2:4-hit.size;
      if(limit<1)return;
      candidates.sort((a,b)=>Math.abs(a.x-source)-Math.abs(b.x-source));
      if(candidates.length>limit)candidates.length=limit;
      wave.step++;
      global.EventBus.emit('defense:bolt',{x:source});
    }
    const scale=eng.dayConfig.hpScale;
    const force=wave.linked?1140:rotor?950:core?670:398;
    const damage=Math.round(scale*(wave.linked?1.42:1)*(steam?61:rotor?119:core?153:radar?138:116));
    const extra=steam?{isFlame:true,burnDps:Math.round(21*scale)}:
      rotor?{isDomino:true}:{isTesla:true,shockSlow:1.55};
    const shot={...extra,fixedDamage:true};
    let x=source,y=gen.y-(radar?131:28);
    for(const z of candidates){
      if(z._dead || eng.ended || eng._finish)continue;
      hit.add(z);
      const dir=Math.sign(z.x-gen.x)||h.side,zy=z.y-62-(z.jumpZ||0);
      if(shot.isTesla){
        if(core)x=z.x-dir*82;
        global.VfxSystem.spawnLightning([{x,y},{x:x+(z.x-x)*.58,y:zy-46},{x:z.x,y:zy}],.19);
        x=z.x;y=zy;
      }
      z._feralDash=false; z.attackAnim=0;
      z.strikePending=z.guardStrikePending=false;
      z.stagger=Math.max(z.stagger||0,rotor?.64:.42);
      global.CombatSystem.damageZombie(z,damage,force,dir,true,shot,eng);
    }
  }

  function onKill(eng,gen,z) {
    if(gen?.dynamo)return global.Dynamo.charge(eng,gen,z);
    if(!gen || gen.hp<=0 || gen.pulseAt===eng.time || gen.charge>=5)return;
    const covering=Math.abs(eng.player.x-gen.x)<246;
    if(Math.abs(z.x-gen.x)>(covering?675:375))return;
    gen.charge++;
    gen.fedAt=eng.time;
    gen.fedSide=z.x>gen.x?1:-1;
  }
  function update(eng,gen) {
    if(!gen || gen.hp<=0)return;
    if(gen.dynamo)return global.Dynamo.update(eng,gen,ground,groundedAttack);
    vent(eng,gen);
    liveCable(eng,gen);
    if(eng.ended || eng._finish || gen.hp<=0)return;
    groundedAttack(eng,gen);
    if(gen.charge<5 || eng.time<gen.coilReadyAt)return;
    const targets=[];
    const p=eng.player,covering=Math.abs(p.x-gen.x)<246;
    for(const z of eng.zombies){
      const dx=z.x-gen.x;
      // Guard the unattended side while the player stands by the machine.
      // A walker climbing up must clear the iron rim before being thrown.
      if(z._dead || z.hp<=0 || z.isBoss || z.isMiniBoss ||
          z.climbAt!=null && eng.time-z.climbAt<.56)continue;
      const back=covering && dx*p.facing<0;
      if(Math.abs(dx)<(back?515:300))targets.push(z);
    }
    if(!targets.length)return;
    gen.charge=0;
    gen.coilReadyAt=eng.time+4;
    gen.pulseAt=eng.time;
    gen.hp=Math.min(gen.maxHp,gen.hp+Math.ceil(gen.maxHp*.016));
    targets.sort((a,b)=>Math.abs(a.x-gen.x)-Math.abs(b.x-gen.x));
    global.EventBus.emit('generator:pulse',{x:gen.x,targetX:targets[0].x});
    for(const z of targets.slice(0,5)) {
      if(z._dead)continue;
      const dx=z.x-gen.x, side=dx<0?-1:1;
      z._feralDash=false; z.attackAnim=0;
      z.strikePending=z.guardStrikePending=false;
      z.stagger=Math.max(z.stagger||0,.42);
      global.VfxSystem.spawnLightning([
        {x:gen.x,y:gen.y-128},{x:gen.x+dx*.32,y:gen.y-78},
        {x:gen.x+dx*.68,y:gen.y-122},{x:z.x,y:z.y-63-(z.jumpZ||0)}
      ],.18);
      global.CombatSystem.damageZombie(z,Math.round(65*eng.dayConfig.hpScale),425,side,true,
        {isTesla:true,fixedDamage:true},eng);
    }
  }

  global.Defense={create,onKill,update};
})(window);
