// Each case has a pickup, a rendezvous and its own interception team.
// The drone relocates during the NEXT outbound leg, never while a player
// is carrying a sample. The introductory laboratory keeps a fixed beacon.
(function(global) {
  'use strict';
  const legs = {
    2:[[1040,300],[2380,300]],
    5:[[1130,300,'walker'],[2210,1110,'runner'],[3800,2230,'bucket','runner']],
    10:[[1170,300,'runner'],[2450,3770,'exploder','walker'],[1530,365,'hazmat','runner']],
    13:[[1240,2600,'spitter','riot'],[3850,1830,'spitter','walker'],[960,3140,'spitter','runner','riot']],
    20:[[1200,320,'hound_z'],[2160,3340,'hound_z','runner'],[4220,2130,'riot','walker'],[910,2960,'spitter','hound_z']],
    22:[[1110,2370,'hazmat'],[3520,2000,'runner','spitter'],[870,330,'exploder','runner'],[4210,1430,'tank','walker']],
    25:[[1170,310,'runner','walker'],[2190,3790,'firefighter','runner'],[1460,3100,'riot','walker'],[4250,720,'tank','exploder']]
  };
  function create(eng,props) {
    const rows = legs[eng.dayConfig.day];
    const count=Math.max(2,eng.dayConfig.target);
    for(let i=0;i<count;i++) {
      const [x,drop,...ambush]=rows?.[i] || [1120+(eng.worldWidth-1480)*i/(count-1),300,'runner'];
      props.bioCases.push({
        id:i,x,y:eng.groundY+2,drop,ambush,origin:i?props.bioCases[i-1].drop:eng.player.x,
        unlocked:i===0,collected:false,pulsePhase:i*1.4
      });
    }
    const home=props.bioDropZoneX=props.bioCases[0].drop;
    props.drone={from:home,to:home,t:0,turn:0,charge:0,pulseAt:-10,armed:false};
    if(eng.dayConfig.missionId==='d2_m0'){
      props.drone.vats=[1940,1260,676].map((x,i)=>({
        x,number:3-i,uniform:[4,2,1][i],phaseOffset:2.33+i*1.68,facing:1,
        warn:null,open:null,wind:.59+i*.025
      }));
    }
  }
  function position(drone,time) {
    const u=Math.max(0,Math.min(1,(time-drone.t-.56)/Math.max(.74,drone.turn)));
    return drone.from+(drone.to-drone.from)*u*u*(3-2*u);
  }
  function target(props) {
    return props.carryingBioCase ? props.bioDropZoneX : props.bioCases[props.bioCasesCollected]?.x;
  }
  function charge(eng,z) {
    const props=global.PropsSystem, d=props.drone;
    if(!d || !props.carryingBioCase || eng.dayConfig.day===2 || d.charge>=2 || d.spent ||
        Math.abs(eng.player.x-z.x)>545)return;
    d.charge++;
    if(d.charge===2)d.armed=true;
  }
  // A runner can reach an unguarded case before Alex. The carry is bounded
  // by the lane and the rendezvous. A hit releases the handle, contact
  // takes the case directly, and an escaped runner eventually drops it.
  const contested={10:[1,2],20:[0,2,3],22:[1,2],25:[0,2,3]};
  function populate(eng,props,box){
    if(box.attempted || !contested[eng.dayConfig.day]?.includes(box.id))return;
    if(Math.abs(eng.player.x-box.x)>1020)return;
    const ai=global.EnemySystem;
    if(ai.zombies.length>=eng.dayConfig.maxAlive+2)return;
    const dir=box.x<box.origin?-1:1;
    const edge=dir>0?eng.worldWidth-120:(eng.worldLeft||0)+120;
    const room=(box.drop-box.x)*dir;
    const trip=Math.min(480+box.id*57,Math.abs(edge-box.x),room>0?room-310:Infinity);
    if(trip<130)return;
    box.attempted=true;
    const z=ai.spawnZombieAt(box.x+dir*219,'runner',eng.dayConfig.hpScale,eng);
    z.raidCase={at:box.x,dir,end:box.x+dir*trip};
    box.raider=z;
    z.attackTimer=.57;
  }
  function letGo(eng,box,taken){
    const z=box.raider, run=z?.raidCase;
    if(!run)return;
    box.raider=null;
    z.raidCase=null;
    z.attackTimer=Math.max(z.attackTimer||0,.39);
    if(taken && z.hp>0){
      z.stagger=Math.max(z.stagger||0,.46);
      z.exposedTimer=Math.max(z.exposedTimer||0,.82);
    }
    if(!run.lift)return;
    if(!taken){
      // These render coordinates never influence the objective position.
      const hand=z._paintedPose?.grip;
      box.fall={at:eng.time,x:hand?z.x-z.facing*hand[0]:box.x,
        y:hand?hand[1]+24:-45,dir:z.facing};
      const aim=box.x-run.dir*92;
      box.x=Math.max((eng.worldLeft||0)+130,Math.min(eng.worldWidth-130,aim));
    }
    global.EventBus.emit('bio:recover',{x:box.x,taken});
  }
  function reached(p,x){
    return Math.abs(p.x-x)<76 || global.PlayerSystem.crossedOnDash(p,x-51,x+51);
  }
  function raider(eng,z,dt){
    const run=z.raidCase, q=global.PropsSystem;
    const box=q.bioCases[q.bioCasesCollected];
    if(!box||box.raider!==z||q.carryingBioCase){z.raidCase=null;return false;}
    // Player movement ran first. Resolve contact at the old position too,
    // before the runner can move the handle out of reach on a slow frame.
    if(reached(eng.player,box.x))return true;
    if(z.hp<z.maxHp||z.stagger>0||z.armLost||z.freezeTimer>0||z.shockTimer>0){
      letGo(eng,box,false);return false;
    }
    const last=z.x;
    z.y=eng.groundY;
    if(run.since==null){
      // Keep the grab in the playable part of a phone screen. An early shot
      // can stop the theft, even if a crowd slows Alex down.
      const distance=Math.abs(eng.player.x-run.at);
      const waiting=distance>Math.min(514,eng.viewWidth*.39);
      const gap=(z.x-run.at)*run.dir-34;
      z.x-=run.dir*Math.min(259*dt,Math.max(0,gap-(waiting?81:0)));
      z.facing=-run.dir;
      if(!waiting&&gap<=259*dt)run.since=eng.time;
    }else{
      const t=eng.time-run.since;
      if(t<.45){
        z.facing=-run.dir;
        run.reach=Math.sin(Math.PI*t/.45);
        if(t>=.22&&!run.lift){
          run.lift=eng.time;
          global.EventBus.emit('bio:snatch',z);
        }
      }else{
        run.reach=0;
        z.facing=run.dir;
        const pace=eng.dayConfig.day>=20?174:148;
        const gap=(run.end-z.x)*run.dir;
        z.x+=run.dir*Math.min(Math.max(0,gap),pace*dt*Math.min(1,(t-.45)*5));
        box.x=z.x-run.dir*31;
        if(gap<1||t>4.35){letGo(eng,box,false);return false;}
      }
    }
    const stride=Math.abs(z.x-last);
    z.walkDistance=(z.walkDistance||0)+stride;
    z._isMoving=stride>.001;
    z._moveBlend=(z._moveBlend||0)+((z._isMoving?1:0)-(z._moveBlend||0))*Math.min(1,dt*22);
    z.animTime+=stride/116+dt*.21;
    return true;
  }
  function unguarded(eng,props,box){
    if(box.fall&&eng.time-box.fall.at>.32)box.fall=null;
    populate(eng,props,box);
    const z=box.raider, p=eng.player;
    const touch=reached(p,box.x);
    if(z&&!touch&&(z._dead||z.hp<z.maxHp||!eng.zombies.includes(z)))letGo(eng,box,false);
    if(touch||reached(p,box.x)){
      if(box.raider)letGo(eng,box,true);
      collect(eng,props,box);
    }
  }
  // The second sample breaks the cold chain. Each seal gives way as
  // Alex approaches it. Nothing inside can attract aim or take damage
  // until the glass bursts. The same worker drops onto the play plane.
  function release(eng,vats){
    for(const v of vats){
      if(v.open!=null)continue;
      if(v.warn==null){
        const ahead=eng.player.x-v.x;
        if(ahead>Math.min(484,eng.viewWidth*.39)||ahead<-116)continue;
        v.warn=eng.time;
        global.EventBus.emit('lab:warn',v);
      }
      if(eng.time-v.warn<v.wind)continue;
      v.open=eng.time;
      const z=global.EnemySystem.spawnZombieAt(v.x,'walker',.91,eng);
      z.uniform=v.uniform;
      z.phaseOffset=v.phaseOffset;
      z.facing=1;
      z._postDrop=true;
      z.postBorn=z.labAt=eng.time;
      z.jumpZ=83;z.jumpVz=85;z.vx=213;
      z.stagger=.54;z.attackTimer=.87;z.exposedTimer=.85;
      global.EventBus.emit('lab:release',v);
    }
  }
  function collect(eng,props,box) {
    const d=props.drone;
    box.collected=props.carryingBioCase=true;
    d.socket=null;d.collectedAt=eng.time;d.collectX=box.x;
    global.EventBus.emit('bio:collect');
    d.charge=0;d.spent=false;d.armed=false;d.pulseAt=-10;d.field=null;
    global.EventBus.emit('pickup:collected',{type:'gem'});
    global.VfxSystem.spawnRing(box.x,box.y-36,100,'#4ade80');
    global.VfxSystem.spawnBurst(box.x,box.y-36,'#86efac',12,true);
    const ai=global.EnemySystem, cfg=eng.dayConfig;
    if(cfg.day===2) {
      if(!box.id)ai.spawnZombieAt(box.x-560,'walker',.90,eng);
      else ai.spawnZombieAt(box.x-975,'scientist',.90,eng);
    }else{
      const dir=box.drop>box.x ? 1 : -1;
      for(let j=0;j<box.ambush.length;j++){
        if(ai.zombies.length>=Math.min(17,cfg.maxAlive+2))break;
        if(cfg.day===13 && box.ambush[j]==='spitter'){
          // The factory spits down the return lane. Enter from beyond the
          // visible edge, take aim and lob over the guards in front.
          const edge=dir>0?eng.cameraX+eng.viewWidth:eng.cameraX;
          const range=Math.max(625,(edge-box.x)*dir+68);
          const x=Math.min(eng.worldWidth-75,Math.max((eng.worldLeft||0)+75,box.x+dir*range));
          const z=ai.spawnZombieAt(x,'spitter',cfg.hpScale,eng);
          z.attackRange=733;z.nextLob=true;z.attackTimer=0;
        }else ai.spawnZombie(box.ambush[j],cfg.hpScale,eng,j&&box.id%2 ? -dir : dir,140+j*104);
      }
    }
    eng.onHudUpdate?.(true);
  }
  function handOver(eng,props) {
    const p=eng.player, d=props.drone;
    const x=props.bioDropZoneX, y=eng.groundY;
    d.from=x;d.t=eng.time;d.handoff=true;
    // A view attachment is cosmetic only. An off-screen handoff or a
    // headless simulation can always proceed using the shoulder estimate.
    const anchor=d.socket;
    d.boxX=p.x+(anchor?.x??-34*p.facing);
    d.boxY=p.y-y+(anchor?.y??-77);
    d.boxAngle=anchor?.angle??.1*p.facing;d.boxDir=anchor?.dir??p.facing;
    props.carryingBioCase=false;
    props.bioCasesCollected++;
    global.EventBus.emit('bio:deliver');
    eng.bioCasesCollected=props.bioCasesCollected;
    global.EventBus.emit('pickup:collected',{type:'gem'});
    global.VfxSystem.spawnRing(x,y-22,129,'#74dbff');
    global.VfxSystem.spawnBurst(x,y-47,'#d7f6ff',12,true);
    const next=props.bioCases[props.bioCasesCollected];
    if(!next){
      props.bioCasesDelivered=true;
      d.to=x;d.turn=0;
    }else{
      next.unlocked=true;
      props.bioDropZoneX=d.to=next.drop;
      d.turn=Math.max(.77,Math.min(2.15,Math.abs(d.to-x)/1180));
      if(eng.dayConfig.day===2 && p.hp<p.maxHp){
        const heal=Math.min(p.maxHp-p.hp, Math.round(30*(p.stats?.healMult||1)));
        p.hp+=heal;
        global.VfxSystem.addText(p.x,p.y-210,'+'+Math.round(heal)+' HP','#4ade80',true);
      }
    }
    eng.onHudUpdate?.(true);
  }
  function update(eng,props) {
    const box=props.bioCases[props.bioCasesCollected];
    if(!box)return;
    const p=eng.player;
    box.y=eng.groundY+2;
    if(!props.carryingBioCase)unguarded(eng,props,box);
    // Resolve only after a complete volley. The burst itself can never
    // refill this case. Landed ice and incoming shells can outlive a handoff.
    if(props.drone.armed||props.drone.field)global.CaseEffect.update(eng,props);
    if(!props.carryingBioCase)return;
    if(box.id===1&&props.drone.vats)release(eng,props.drone.vats);
    if(Math.abs(p.x-props.bioDropZoneX)<=98)handOver(eng,props);
  }
  function progress(props,x) {
    const i=props.bioCasesCollected, box=props.bioCases[i];
    if(!box)return 1;
    const carry=props.carryingBioCase;
    const a=carry?box.x:box.origin, b=carry?box.drop:box.x;
    const margin=carry?98:76;
    const leg=Math.max(0,Math.min(1,(x-a)*Math.sign(b-a)/Math.max(1,Math.abs(b-a)-margin)));
    return (i+leg*.5+(carry?.5:0))/props.bioCases.length;
  }
  global.Extraction={create,update,position,target,charge,progress,raider};
})(window);
