'use strict';
// A non-blocking road split with the same saves, input and damage as the
// rest of the route. Exercise both clocks, both roles and spent supplies.
const assert=require('node:assert/strict');
const {eng:e,save:s,missions}=require('./scenario.cjs');
const api=LiftCrew;
let trips=0,shots=0,healed=0,reloads=0,ignored=0;
EventBus.on('crew:lift',()=>trips++);
EventBus.on('crew:shot',b=>{
  shots++;
  const u=e.journey.crew,r=api.socket(e,u);
  assert(Math.abs(b.from-r.x)<.001&&Math.abs(b.h-r.y)<.001);
  assert((b.from-u.x)*u.dir>20);
});
EventBus.on('crew:heal',()=>healed++);
function init(id,mem={}){
  e.stopMission();
  s.resetAll();
  const m=Itinerary.mission(id);
  Object.assign(s.state,{prologueDone:true,unlockedDay:m.day,journey:{id,arrived:true,...mem}});
  for(const other of missions)if(other.day<m.day||other.day===m.day&&other.slot<m.slot)
    s.state.clearedPins[other.missionId]=true;
  e.startMission(Journey.options());
  assert.equal(e.journey.post.id,id);
  e.journey.wait=false;
  return e.journey;
}
function restart(){
  const raw=JSON.parse(JSON.stringify(s.state));
  e.stopMission();
  s._mergeLoaded(raw);
  e.startMission(Journey.options());
  reloads++;
  e.journey.wait=false;
  return e.journey;
}
assert.equal(api.mask(-2),0);
assert.equal(api.mask('1'),0);
assert.equal(api.mask(1024),0);
assert.equal(api.count(1023),10);
assert.equal(api.count(Journey.further({id:'d12_m0',people:7},{id:'d13_m1',people:10}).people),4);
assert.equal(Journey.memory({id:'d3_m2',support:999}).support,undefined);
for(const hz of [20,30,60,120])for(const phone of [false,true]){
  const dt=1/hz;
  e.setViewport(phone?1057:1280,phone?487:720,phone);
  const step=(dur=dt)=>{
    for(let i=0;i<Math.round(dur*hz);i++){
      e.time+=dt;
      if(!e.travelling)e.elapsed+=dt;
      api.update(e,e.journey,dt);
    }
  };
  for(const id of api.posts){
    let t=init(id),u=t.crew,p=e.player;
    assert(e.onRoad&&u&&!u.saved);
    assert(u.dock>t.entry+620&&u.start<t.site-340);
    assert(!t.circuit);
    assert(!t.cache||Math.abs(t.cache.x-u.start)>200);
    p.x=u.start-135;step();
    assert(u.able&&api.hint(e,u,true).startsWith('←'));
    for(const ru of [true,false]){
      const head=March.hud(e,t,ru);
      assert.equal(head.lead,api.badge(u.i,ru));
      assert(head.goal.startsWith('←')&&!head.goal.includes('→'));
    }
    const quiet=e.zombies.length;
    p.x=u.start+446;step();
    assert(!t.locked&&!u.able&&!u.saved&&!api.hint(e,u,false));
    assert.equal(e.zombies.length,quiet);
    p.x=t.site+1;Journey.update(e,dt);
    assert(!u.saved&&!e.onRoad);
    t=restart();assert(!t.crew);
    ignored++;
    t=init(id);p=e.player;u=t.crew;
    p.x=u.start-110;step();
    p.x-=75;step();
    assert.equal(u.phase,'escort');
    assert(e.zombies.length>=2);
    e.zombies.length=0;
    const body=EnemySystem.spawnZombieAt(u.x-87,'walker',1,e);
    step(1);
    assert(u.paused&&api.hint(e,u,false).includes('path'));
    body._dead=true;
    p.x=u.dock+9;
    e.cameraX=p.x-.59*e.viewWidth;
    step(2);
    if(u.i>=3){
      assert(u.flank&&e.zombies.length>=3);
      for(const z of e.zombies)z._dead=true;
    }
    step(7);
    assert.equal(u.phase,'safe');
    assert(u.saved&&!u.paused&&!u.able&&u.lift===1);
    assert.equal(!!u.flank,u.i>=3);
    const flag=1<<u.i;
    assert.equal(t.people,flag);
    assert.equal(s.state.journey.people,flag);
    t=restart();u=t.crew;p=e.player;
    assert(u.saved&&u.lift===1);
    const x0=p.x;
    const steps=Math.ceil((t.site-x0)*hz/230);
    for(let i=1;i<=steps;i++){
      p.x=x0+(t.site-x0)*i/steps;step();
    }
    assert(Math.abs(u.carX-p.x)<405);
    p.x=t.site;Journey.update(e,dt);
    assert(!e.onRoad);
    e.zombies.length=0;
    e.cameraX=p.x-e.viewWidth*.44;
    e.elapsed=2;
    if(u.medic){
      const prev=healed;
      step(1);
      assert(PropsSystem.shieldTimer>=5&&healed===prev+1);
      assert.equal(u.boxes,1);
      Journey.secure(e);
      t=restart();u=t.crew;p=e.player;
      assert.equal(u.boxes,1);
      p.hp-=66;
      const cut=p.hp;
      step(2);
      assert(p.hp>cut&&healed===prev+2);
      step(12);
      assert.equal(healed,prev+2);
    }else{
      const prev=shots;
      const z=EnemySystem.spawnZombieAt(p.x+279,'walker',1,e);
      z.hp=z.maxHp=5100;
      if(t.approach){
        e.bossSpawned=true;
        t.approach.release=e.time-1;
        z.isBoss=true;
      }
      step(.2);
      assert.equal(u.target,z);
      const point=api.socket(e,u);
      assert([point.x,point.y,point.tilt].every(Number.isFinite));
      step(.32);
      assert.equal(shots,prev+1);
      assert(z.hp<z.maxHp);
      assert(u.fire&&u.fire.at>0);
      assert.equal(u.boxes,2);
      step(11);
      assert.equal(shots,prev+3);
      assert.equal(u.boxes,0);
    }
    Journey.secure(e);
    t=restart();u=t.crew;
    assert.equal(u.boxes,0);
    assert(t.people===flag&&u.saved);
    t.mode='out';step(1.3);
    assert(u.left);
  }
}
assert(!init('d1_m1').crew);
console.log('Rescue lifts',{trips,shots,healed,reloads,ignored});
