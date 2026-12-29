'use strict';
// A single fire axis remains playable as the approach widens. Check both
// mirrors against the projection used by the road mesh, at phone/PC sizes.
const assert=require('node:assert/strict');
const {eng:e,save}=require('./scenario.cjs');
require('../js/render/road_deck.js');
const close=(a,b)=>assert(Math.abs(a-b)<.00001,`${a} != ${b}`);
let poses=0,landings=0;
for(const phone of [false,true])for(const train of [false,true])for(const dir of [-1,1]){
  e.stopMission();
  save.resetAll();
  Object.assign(save.state,{prologueDone:true,unlockedDay:1,journey:{id:'d1_m1',atSite:true}});
  save.state.clearedPins.d1_m0=true;
  e.setViewport(phone?885:1280,phone?409:720,phone);
  e.startMission(Journey.options());
  if(train)e.dayConfig={...e.dayConfig,type:'subway_train'};
  e.zombies.length=0;
  e.player.x=960;
  const p=e.player,dt=1/(phone?30:60),a=EnemySystem;
  for(let i=0;i<5;i++){
    const z=a.spawnZombieAt(p.x+dir*(277+52*i),i===2?'runner':'walker',1,e);
    z.walkDistance=2230;
  }
  const old=Math.random;
  Math.random=()=>{throw Error('Projection consumed gameplay randomness');};
  Crowd.stage(e,dt);
  Math.random=old;
  const probe=RoadDeck.probe(train);
  for(let j=0;j<e.zombies.length;j++){
    const z=e.zombies[j],d=z.floorOffset;
    if(j)assert(d*e.zombies[j-1].floorOffset<0);
    close(d,.345*z.roadZ/(1-z.roadZ/1080));
    close(z.y,e.groundY+d);
    close(z.roadScale,1+d/372.6);
    assert(d<probe.hi&&d>probe.lo);
    close((d*probe.shift-d)*probe.k,d);
    const cam={};
    RoadDeck.reflectCamera(cam,150,66,train);
    close((cam.top-(150-d+d*cam.shift))*cam.stretch,66*(probe.hi-d)/(probe.hi-probe.lo));
    const head=['head',-18.2,-114.3];
    z._paintedPose=[head];
    const hit=WeaponSystem.facePoint(z);
    close(hit.x,z.x-z.facing*head[1]*z.roadScale);
    close(hit.y,z.y+head[2]*z.roadScale);
    poses++;
  }
  const m=e.zombies[0];
  const initial=m.roadZ;
  m.freezeTimer=1;
  p.x=m.x-81*dir;
  Crowd.stage(e,.23);
  close(m.roadZ,initial);
  p.x=960;m.freezeTimer=0;
  m._isMoving=true;
  for(let i=0;i<220&&Math.abs(m.x-p.x)>63;i++){
    const prev=m.floorOffset,step=m.stepDistance;
    m.x-=dir*120*dt;
    m.walkDistance+=120*dt;
    Crowd.stage(e,dt);
    assert(Math.abs(m.floorOffset-prev)<=dt*108);
    assert(m.stepDistance>step&&m.stepDistance-step<dt*145);
    poses++;
  }
  assert(Math.abs(m.floorOffset)<1.6);
  landings++;
  const rear=e.zombies[4];
  e.setViewport(phone?963:1420,phone?467:771,phone);
  close(rear.y,e.groundY+rear.floorOffset);
  const c=CombatSystem;
  c.damageZombie(rear,50000,180,dir,false,{fixedDamage:true,id:'pistol'},e);
  const body=e.corpses.at(-1);
  close(body.y,rear.y);
  close(body.roadScale,rear.roadScale);
}
console.log({poses,landings});
