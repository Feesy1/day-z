// Four blackout holds. Reinforcements move when the beam is turned away.
// The light sticks stay on the street even if Alex changes direction.
(function(global){
  'use strict';
  const raids={
    // Time, blind-side lead, trailing support, optional diversion in front.
    4: [[7,'runner','walker'],[17,'screamer','walker'],[27,'runner','runner','walker'],[36,'screamer','runner']],
    11:[[6,'riot','walker'],[15,'leaper','runner','riot'],[24,'riot','screamer'],[32,'runner','runner','leaper'],[41,'riot','leaper','screamer']],
    17:[[5,'tank','walker'],[13,'leaper','runner'],[21,'screamer','tank','runner'],[31,'tank','screamer'],[39,'runner','leaper','tank'],[47,'leaper','runner','runner']],
    22:[[4,'riot','tank'],[12,'leaper','runner','riot'],[20,'tank','screamer','runner'],[28,'riot','leaper','tank'],[36,'leaper','tank','riot'],[43,'screamer','riot','tank'],[51,'runner','leaper','runner']]
  };

  function create(eng){
    const cfg=eng.dayConfig;
    if (cfg?.type!=='blackout_hold') return null;
    return {hits:0, goal:4, flare:null, raid:0, plan:raids[cfg.day]||[], lit:0};
  }

  function inBeam(eng,z){
    const p=eng.player, d=(z.x-p.x)*(p.facing||1);
    const blade=!p.inMech && global.GameData.WEAPON_MAP[p.activeWeaponId]?.isMelee;
    // Include point-blank kills, where the muzzle can be inside the body.
    return d >= (blade ? -115 : -18) && d < (blade ? 302 : Math.max(652,eng.viewWidth*.54));
  }

  function charge(eng,z){
    const n=eng.night;
    if (!n || !(eng.blackoutTimer>0) || !inBeam(eng,z)) return;
    if (n.flare) {
      // Bank at most half a charge. A fresh shot must set off the next flare.
      n.hits=Math.min(n.goal/2,n.hits+1);
      return;
    }
    n.hits+=z.fromWire?2:1;
    if(n.hits<n.goal)return;
    const p=eng.player, side=-(p.facing||1);
    n.hits=0;
    n.lit++;
    n.flare={x:p.x+side*22, h:(p.inMech ? 164 : 96)+(p.jumpZ||0), vx:side*322,
      vz:192, age:0, life:4.7, spin:side*18, angle:side*.8, bounce:0, glow:1};
    global.EventBus.emit('blackout:flare',n.flare);
  }

  function flight(eng,n,dt){
    const f=n.flare;
    f.life-=dt;
    f.age+=dt;
    if (f.life<=0) {n.flare=null; return;}
    f.glow=Math.min(1,f.life*2.7)*(.955+.025*Math.sin(f.age*34)+.02*Math.sin(f.age*73));
    if (f.bounce>=2) return;
    f.x+=f.vx*dt;
    f.angle+=f.spin*dt;
    f.h+=dt*(f.vz-520*dt);
    f.vz-=1040*dt;
    if (f.h<=4){
      f.h=4;
      f.vz=-f.vz*.24;
      f.vx*=.43;
      f.bounce++;
      if (f.bounce===2) f.angle=f.vx>0 ? -.07 : Math.PI+.07;
      else global.EventBus.emit('blackout:land',f);
      global.VfxSystem.spawnBurst(f.x,eng.groundY-5,'#ffb75a',f.bounce===1 ? 7 : 3,true);
    }
  }

  function raid(eng,n){
    const wave=n.plan[n.raid], ai=global.EnemySystem, cfg=eng.dayConfig;
    if (!wave || (eng.elapsed??eng.time)<wave[0]) return;
    n.raid++;
    const running=eng.journey?.push;
    const side=running && n.raid%2===1?1:-(eng.player.facing||1);
    for(let i=1;i<wave.length && ai.zombies.length<Math.min(cfg.maxAlive,16);i++){
      const type=ai._pickWeightedZombie([wave[i]],eng.time,cfg);
      if (!type) continue;
      ai.spawnZombie(type,cfg.hpScale,eng,i===3 ? -side : side,i===2 ? 262 : 132);
      const z=ai.zombies[ai.zombies.length-1];
      z.stalker=true;
      if(running && z.x<eng.player.x && (z.type==='runner'||z.type==='leaper')){
        z.speed=z.baseSpeed=297;
      }
    }
    ai.spawnTimer=Math.max(ai.spawnTimer,cfg.spawnRate*1.35);
  }

  function update(eng,dt){
    const n=eng.night;
    if (!n || !(eng.blackoutTimer>0)) return;
    if (n.flare) flight(eng,n,dt);
    raid(eng,n);
    if(eng.journey?.push?.dark)global.Climber.update(eng,n,dt);
    const f=n.flare;
    for(const z of global.EnemySystem.zombies){
      const inLight=f && f.glow>.29 && Math.abs(z.x-f.x)<214;
      const blind=z.stalker && !inLight && !inBeam(eng,z);
      if (inLight && z.lastFlare!==n.lit){
        z.lastFlare=n.lit;
        if (!z.isMiniBoss && !z.isBoss && !z.jumpZ){
          z.stagger=Math.max(z.stagger||0,.25);
          z.vx=z.x>f.x ? 88 : -88;
        }
      }
      z.inFlare=!!inLight;
      z.nightSpeed=inLight ? .51 : blind ? 1.24 : 1;
    }
  }
  global.Night={create,charge,inBeam,update};
})(window);
