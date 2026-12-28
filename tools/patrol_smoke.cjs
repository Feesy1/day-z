'use strict';
const assert=require('node:assert/strict');
const {eng:e,save:s,tick,results}=require('./scenario.cjs');

function tour(n,id){
  e.stopMission();
  s.resetAll();
  s.state.prologueDone=true;
  s.state.unlockedDay=30;
  s.state.heroLevel=14;
  for(const p of Itinerary.stops)s.state.clearedPins[p.id]=true;
  s.state.journey={id:id||Patrol.stop(n).id,patrol:n};
  results.length=0;
  e.startMission(Journey.options());
  assert.equal(e.journey.patrol,n);
  return e.journey;
}
function reload(){
  const raw=JSON.parse(JSON.stringify(s.state));
  e.stopMission();
  s._mergeLoaded(raw);
  e.startMission(Journey.options());
  return e.journey;
}
const story=[new Set(),new Set()];
let varied=0;
const areas=new Set(),biomes=new Set(),events=new Set(),stops=new Set();
for(let n=1;n<=96;n++){
  const t=tour(n),j=t.post;
  assert.equal(t.number,n+63);
  assert.equal(t.main,'m249');
  assert.equal(t.levels.m249,5);
  assert.equal(e.player.maxHp,305);
  assert.equal(s.state.journey.id,j.id);
  assert.equal(j.number,n);
  assert.equal(j.leg,(n-1)%6);
  assert.equal(!!j.ferry,n===1);
  assert(Journey.story(j,n,true).length>5 && Journey.story(j,n,false).length>5);
  if(n<=48){
    assert(j.brief);
    story[0].add(Journey.story(j,n,true));
    story[1].add(Journey.story(j,n,false));
  }else if(j.kind!==Itinerary.byId[j.id].kind)varied++;
  areas.add(j.area[0]);
  events.add(e.dayConfig.type);
  biomes.add(e.dayConfig.biome);
  stops.add(j.id);
  const old=Journey.memory(s.state.journey);
  assert.equal(old.patrol,n);
  assert.equal(old.id,j.id);
  assert.equal(Journey.further(old,{id:'d30_m1',atSite:true}).id,j.id);
}
assert.equal(story[0].size,48);
assert.equal(story[1].size,48);
assert(varied>=24);
for(let n=49;n<=48*11;n++){
  const route=Patrol.stop(n);
  if(route.kind==='return'||route.kind==='snare'){
    assert(['cold','drum','electric'].includes(route.gear));
    assert(route.length>1640);
  }
  assert.equal(Patrol.stop(n,route.id).id,route.id);
}
assert.equal(stops.size,48);
assert.equal(areas.size,8);
assert.equal(biomes.size,11);
assert(events.size>=10);
assert(!tour(1,'d18_m1').ferry);
assert.equal(reload().post.id,'d18_m1');
assert.equal(Journey.memory({id:'d30_m1',patrol:1}),null);
let checks=0;
for(const hz of [20,30,60,120])for(const phone of [false,true]){
  const dt=1/hz;
  e.setViewport(phone?1057:1280,phone?487:720,phone);
  const t=tour(1),p=e.player,c=t.circuit;
  const go=x=>{p.x=x;e.time+=dt;Journey.update(e,dt);};
  assert(t.ferry && e.onRoad && !t.ferry.reply && !t.locked);
  go(c.x-67);
  assert.equal(c.firstAt,undefined);
  go(c.x);
  const lit=c.firstAt;
  assert(lit>0&&!t.locked);
  go(c.at);
  assert(t.locked&&!s.state.journey.beacons);
  p.x=c.bar+84;
  March.move(e,c.at);
  assert(p.x<c.bar&&p.x>c.at);
  assert.equal(c.fired,null);
  go(c.x+68);
  assert(t.locked);
  go(c.x+35);
  assert(!t.locked&&t.ferry.reply&&s.state.journey.beacons);
  assert(!s.state.journey.atSite);
  const ready=c.fired;
  assert.equal(c.firstAt,lit);
  go(c.at);
  assert.equal(c.fired,ready);
  const back=reload();
  assert(back.wait&&back.ferry.reply&&!back.locked&&e.onRoad);
  assert(Math.abs(e.player.x-back.circuit.x)<88);
  tick(3*hz,dt);
  assert.equal(e.time,0);
  e.keys.KeyD=true;
  tick(1,dt);
  e.keys={};
  assert(e.time>0&&!back.wait);
  e.zombies.length=0;
  const actor=e.player,ship=back.ferry;
  e.cameraX=actor.x-421;
  actor._prevWantShoot=false;actor.shotKickAnim=0;
  ship.tug=actor.x+220;
  const z=EnemySystem.spawnZombieAt(actor.x+313,'runner',2,e);
  const hp=z.hp;
  FerryRun.follow(e,back,dt);
  assert(!ship.shot);
  actor._prevWantShoot=true;
  FerryRun.follow(e,back,dt);
  assert(ship.shot&&ship.shot.foe===z);
  actor._prevWantShoot=false;
  assert.equal(z.hp,hp);
  for(let i=0;i<hz*4;++i){e.time+=dt;FerryRun.follow(e,back,dt);}
  assert(z.hp<hp && back.circuit.contacts===1 && !ship.shot);
  const old=JSON.parse(JSON.stringify(s.state.journey));
  const less={...old,beacons:false};
  assert(Journey.further(less,old).beacons);
  Journey.fall(e);
  tick(2*hz,dt);
  assert(e.journey.wait && e.journey.returning && e.journey.ferry.reply);
  assert(Math.abs(e.player.x-back.circuit.x)<88);
  assert.equal(e.journey.attempt,1);
  assert.equal(results.length,0);
  e.keys.KeyD=true;tick(1,dt);e.keys={};
  e.player.x=e.journey.site+1;
  Journey.update(e,dt);
  assert(e.journey.mode==='field'&&s.state.journey.atSite&&s.state.journey.beacons);
  const landing=reload();
  assert(landing.wait&&landing.ferry.reply&&landing.mode==='field');
  checks++;
}
console.log({patrol:'ok',stops:stops.size,areas:areas.size,biomes:biomes.size,events:events.size,checks});

// Legacy players who finished day 30 had both replay pins reset on v96.
// Their first Continue must lead to the rescue, without a new story reward.
e.stopMission();s.resetAll();
s.state.prologueDone=true;
s.state.unlockedDay=30;
s.state.dayStars[30]=2;
let legacy=JSON.parse(JSON.stringify(s.state));
const destination=Journey.cover(true);
assert.equal(destination.name,'Обратный рейс');
assert.equal(destination.tour,1);
assert.deepEqual(JSON.parse(JSON.stringify(s.state)),legacy);
e.startMission(Journey.options());
assert.equal(e.journey.patrol,1);
assert.equal(e.journey.post.id,'d19_m0');
assert.equal(s.state.coins,legacy.coins);
assert.equal(s.state.dayStars[30],2);
e.stopMission();
s._mergeLoaded(legacy);
s.state.clearedPins.d30_m0=true;
assert.equal(Journey.options().mission.missionId,'d30_m1');
assert.equal(Journey.cover(false).tour,0);
s._mergeLoaded(legacy);
s.state.journey={id:'d30_m0',atSite:true};
assert.equal(Journey.options().mission.missionId,'d30_m0');
assert.equal(Journey.cover(false).tour,0);
s.resetAll();
s.state.unlockedDay=30;
assert.equal(Journey.options().mission.missionId,'d30_m0');
assert.equal(Journey.cover(true).tour,0);
console.log('v96 completed story, unfinished replay and active day 30 checkpoint OK');
