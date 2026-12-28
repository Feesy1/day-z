// A cocoon can be destroyed with any weapon at any time. A kill close to
// it exposes the soft centre. Hitting an exposed centre ruptures the brood
// and transmits a single impulse to the nearest surviving cocoon.
(function(global) {
  'use strict';
  const broods = {
     2:['walker','runner','walker'],
     8:['runner','spitter','walker','screamer'],
    14:['walker','runner','riot','spitter'],
    16:['leaper','exploder','firefighter','runner'],
    24:['leaper','runner','hazmat','spitter','walker'],
    26:['screamer','hazmat','spitter','runner','walker'],
    30:['hound_z','spitter','runner','riot']
  };
  function create(props,e) {
    const cfg=e.dayConfig, count=Math.max(2,cfg.target||3);
    const hp=Math.round(280*cfg.hpScale*(1+cfg.day*.06));
    const pool=broods[cfg.day]||cfg.pool;
    for(let i=0;i<count;i++){
      const n={
        id:i,x:680+(e.worldWidth-980)*i/(count-1),y:e.groundY+4,
        hp,maxHp:hp,hitFlash:0,destroyed:false,pulsePhase:i*1.7,
        brood:pool[i%pool.length],open:0,weakUntil:-1,openingAt:-1,
        spawnCd:cfg.day===2 ? 4.7 : 3.2+i*.19,hatches:0
      };
      global.Roots.create(n,cfg.day);
      props.nests.push(n);
    }
  }

  function expose(eng,n,seconds) {
    if(n.weakUntil<eng.time) {
      n.openingAt=eng.time;
      global.VfxSystem.spawnBurst(n.x+12,n.y-107,'#c7ff70',5,true);
    }
    n.weakUntil=Math.max(n.weakUntil,eng.time+seconds);
  }

  function nearbyKill(e,z,source) {
    if(z.rootId!=null){
      const own=e.nests[z.rootId];
      if(own && !own.destroyed)global.Roots.snap(e,own,'kill');
    }
    if(source?.rupture)return;
    for(const n of e.nests) {
      if(n.destroyed || Math.abs(n.x-z.x)>346)continue;
      expose(e,n,2.1);
      n.flashFrom=z.x;
      n.flashAt=e.time;
    }
  }

  function hatch(eng,n,burst){
    const ai=global.EnemySystem, cfg=eng.dayConfig;
    const space=Math.min(17,cfg.maxAlive+2)-ai.zombies.length;
    const count=Math.min(space,burst ? (cfg.day>=14?3:2) : 1);
    if(count<=0)return;
    const side=eng.player.x<n.x?-1:1;
    for(let i=0;i<count;i++){
      const dir=i%2?-side:side;
      const type=i===0 ? n.brood : i===1 ? 'walker' : 'runner';
      const x=n.x+dir*(burst?32+i*26:59);
      const z=ai.spawnZombieAt(x,type,cfg.hpScale*(burst?.81:.93),eng);
      z.stagger=.29+.06*i;
      z.attackTimer=Math.max(.76,z.attackTimer||0);
      z.vx=dir*(burst?225+i*30:169);
      if(type==='runner'||type==='walker'||type==='leaper'||type==='exploder'||type==='spitter'){
        z._wokeAt=eng.time;z._stoodFrom=.42;
      }
    }
    n.hatches++;
    global.VfxSystem.spawnBurst(n.x,n.y-46,'#ff9348',8,true);
  }

  function release(eng,n) {
    n.removedAt=eng.time;
    const final=eng.nestsDestroyed>=eng.dayConfig.target;
    n.ruptured=n.weakUntil>=eng.time;
    global.Roots.release(eng,n);
    if(n.weakUntil<eng.time) {
      if(!final)hatch(eng,n,true);
      return;
    }
    global.EventBus.emit('nest:rupture',n);
    const fx=global.VfxSystem;
    fx.spawnRing(n.x,n.y-67,215,'#d7ff70');
    eng.hitstop=Math.max(eng.hitstop||0,.046);
    for(const z of eng.zombies.slice()){
      if(z._dead || z.isBoss || Math.abs(z.x-n.x)>380)continue;
      const dir=z.x<n.x?-1:1;
      const strength=1-Math.abs(z.x-n.x)*.00075;
      const damage=Math.round((z.isMiniBoss?52:176)*eng.dayConfig.hpScale*strength);
      global.CombatSystem.damageZombie(z,damage,445*strength,dir,true,
        {fixedDamage:true,isExplosive:true,rupture:true},eng);
    }
    if(final)return;
    let next;
    for(const other of eng.nests)if(!other.destroyed &&
      (!next || Math.abs(n.x-other.x)<Math.abs(n.x-next.x)))next=other;
    if(!next)return;
    n.ripple={target:next,arrival:eng.time+Math.abs(next.x-n.x)/1060};
  }

  function update(eng,dt){
    for(const n of eng.nests){
      n.y=eng.groundY+4;
      global.Roots.update(eng,n,dt);
      if(n.destroyed) {
        const wave=n.ripple;
        if(wave && wave.arrival<=eng.time){
          const next=wave.target;
          if(!next.destroyed && !next.cracked){
            next.cracked=true;
            next.hp=Math.max(1,next.hp-Math.round(next.maxHp*.17));
            next.hitFlash=.12;
            // Do not waste the opening while the next nest is out of sight.
            next.linked=true;
          }
          n.ripple=null;
        }
        continue;
      }
      n.hitFlash=Math.max(0,n.hitFlash-dt);
      const distance=Math.abs(eng.player.x-n.x);
      if(distance<752) {
        if(n.linked){
          expose(eng,n,2.45);n.linked=false;
        }
        n.spawnCd-=dt;
        if(n.spawnCd<=1.05 && n.spawnCd>0 && n.weakUntil<eng.time)expose(eng,n,n.spawnCd);
        if(n.spawnCd<=0){
          if(n.weakUntil<=eng.time+.02)hatch(eng,n,false);
          n.spawnCd=5.1+(n.id%3)*.65;
        }
      }
      const target=n.weakUntil>eng.time?1:0;
      n.open+=(target-n.open)*(1-Math.exp(-dt*(target?16:9)));
    }
  }
  global.Hive={create,update,nearbyKill,release,expose};
})(window);
