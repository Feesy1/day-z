// Convoys of marked officers. The power cell carried by the escort is
// a real part of the fight. A dash through the cable also shorts it out.
(function(global){
  'use strict';
  const doc='plague_doc', saw='executioner', gun='commando_z';
  // Officer, entrance side, cell carrier, optional crossfire. A negative
  // final offset puts the cell behind the officer (piercing or a dash).
  const squads={
    4: [[doc,1,'scientist'],[doc,-1,'walker','firefighter']],
    6: [[saw,1,'walker','hound_z'],[saw,-1,'firefighter','runner']],
    8: [[gun,-1,'walker','runner'],[gun,1,'walker','spitter',-1]],
    14:[[gun,1,'walker','hound_z'],[saw,-1,'walker','tank',-1],[gun,1,'walker','spitter']],
    17:[[saw,-1,'bucket','runner'],[doc,1,'walker','exploder',-1],[saw,-1,'bucket','hound_z']],
    20:[[doc,1,'hazmat','riot'],[gun,-1,'walker','screamer',-1],[doc,1,'riot','runner']],
    25:[[gun,-1,'riot','runner'],[saw,1,'walker','spitter',-1],[gun,-1,'walker','tank',-1]],
    29:[[saw,1,'hazmat','hound_z'],[gun,-1,'walker','screamer',-1],[doc,-1,'hazmat','tank'],[saw,1,'walker','runner',-1]]
  };

  function update(ai,eng,dt){
    const cfg=eng.dayConfig,truck=eng.journey?.raid;
    global.HuntDevices.update(eng);
    let active=0;
    for(const z of ai.zombies){
      if (!z.isHuntTarget) continue;
      active++;
      if (z.cell&&!z.raidDrop) sync(eng,z);
    }
    const count=ai.huntSpawnedCount;
    if (count>=cfg.target) return;
    if(truck){
      if(active||!global.Intercept.ready(truck))return;
    }else{
      ai.huntNextTimer-=dt;
      if (ai.huntNextTimer>0 || active>=2) return;
    }
    const step=squads[cfg.day]?.[count]||[cfg.featuredElite,count%2 ? -1 : 1,'walker'];
    const [type,side,carrier,flank,order=1]=step;
    ai.huntSpawnedCount++;
    ai.huntNextTimer=15.5;
    const z=ai.spawnMiniBoss(cfg.hpScale,eng,true,count+1,type,side);
    z.eliteCd=1.65;
    z.maxHp=z.hp=Math.round(z.maxHp*(cfg.day===4?2.45:cfg.day===6?2.72:cfg.day<14?1.74:cfg.day<26?1.86:1.66));
    // Enter together. Keep the leading runner entirely outside the viewport.
    z.x+=side*124;
    const id=ai._pickWeightedZombie([carrier],eng.time,cfg)||'walker';
    attach(ai,eng,z,order*side,id,cfg.hpScale);
    global.HuntDevices.prepare(eng,z,count);
    if(truck)global.Intercept.unload(eng,truck,z,order);
    if (flank && ai.zombies.length<Math.min(cfg.maxAlive,16) && ai._pickWeightedZombie([flank],eng.time,cfg))
      ai.spawnZombie(flank,cfg.hpScale,eng,-side,168);
    ai.spawnTimer=Math.max(ai.spawnTimer,1.05);
    global.EventBus.emit('hunt:arrival',z);
  }

  function attach(ai,eng,z,side,id,scale){
    const guard=ai.spawnZombieAt(z.x-side*157,id,scale,eng);
    z.cell=guard;
    z.order=side;
    z.charge=z.capacity=Math.round(z.maxHp*.45);
    guard.guardOf=z.uid;
    guard.speed=guard.baseSpeed=z.speed;
  }

  function sync(eng,z){
    const guard=z.cell;
    const gap=(z.x-guard.x)*z.order;
    // Match speed but keep the patrol free to collide, stagger and turn.
    guard.formation=1+Math.max(-.36,Math.min(.4,(157-gap)*(guard.facing===-z.order ? .006 : -.006)));
    if (guard._dead || Math.abs(gap)>515) disconnect(eng,z,'carrier');
    else if (global.PlayerSystem.crossedOnDash(eng.player,
        Math.min(z.x,guard.x)-32,Math.max(z.x,guard.x)+32)) disconnect(eng,z,'dash');
  }

  function disconnect(eng,z,how){
    const guard=z.cell;
    if (!guard) return;
    guard.approach=1;
    if(z.ambush&&how!=='burnout'&&how!=='dead')global.HuntDevices.disconnect(eng,z);
    z.cell=null;
    guard.guardOf=null;guard.formation=1;
    z.charge=0;
    if (how==='dead') return;
    const fx=global.VfxSystem;
    const y=z.y-z.height*.52-(z.jumpZ||0);
    z.disconnectAt=eng.time;
    z.breakOrigin={x:guard.x,y:guard.y-(guard.jumpZ||0)-(global.ZDPuppet?.visualHeight(guard)??guard.height)*.53};
    if (how!=='burnout'){
      z.armor=0;
      z.overloadUntil=eng.time+1.65;
      z.eliteCd=Math.max(z.eliteCd,1.52);
      // A landed hit cannot be undone. Cancel a wind-up or a running saw,
      // but never leave a jumping actor suspended in the air.
      if (z.eliteState!=='backflip' && z.eliteState!=='smoke_hop'){
        z.breakUntil=eng.time+.46;
        z.strikePending=false;
        z.eliteState=null;
        z.attackAnim=0;
        z.attackTimer=.78;
        z.hitDir=-z.facing;
        z.flinchTimer=.19;
        z.flinchWeight=.88;
      }
      eng.hitstop=Math.max(.046,eng.hitstop);
      eng.addShake(3,.13);
      if (!guard._dead){
        guard.stagger=.53;
        guard.vx=guard.x>z.x ? 154 : -154;
      }
    }
    fx.spawnBurst(z.x,y,'#85efff',14,true);
    global.EventBus.emit('hunt:break',{x:z.x,how});
  }

  function onKill(eng,z){
    const ai=global.EnemySystem;
    if (z.guardOf){
      const leader=ai.zombies.find(lead=>lead.uid===z.guardOf);
      if (leader) disconnect(eng,leader,'carrier');
    }
    if (!z.isHuntTarget) return;
    disconnect(eng,z,'dead');
    if (eng.survival) return;
    if(eng.journey?.raid)global.Intercept.killed(eng,eng.journey.raid,z);
    ai.huntNextTimer=Math.min(ai.huntNextTimer,eng.dayConfig.day<10 ? 4.2 : 3.65);
    eng.elitesKilled=(eng.elitesKilled||0)+1;
  }

  function damage(eng,z,dmg,secondary){
    if (z.cell) {
      // Firing straight through the protection is always viable.
      const drain=Math.min(z.charge,Math.round(dmg*.63));
      z.charge-=drain;
      z.chargeHitAt=eng.time;
      if (z.charge<=0) disconnect(eng,z,'burnout');
      return Math.max(1,dmg-drain);
    }
    return z.overloadUntil>eng.time && !secondary ? Math.round(dmg*1.5) : dmg;
  }

  function roster(day,cast){
    for(const [officer,,guard,flank] of squads[day]||[]){
      cast.add(officer);cast.add(guard);
      if(flank)cast.add(flank);
    }
    if(day===20)cast.add('scientist');
  }

  global.Hunt={update,onKill,damage,attach,sync,disconnect,roster};
})(window);
