'use strict';
const assert=require('node:assert/strict');
const {eng:e,save:s,missions}=require('./scenario.cjs');

const days=[4,6,8,9,13,16,19,23,28];
const eligible=m=>!['boss','convoy','subway_train'].includes(m.type);
let runs=0,delayed=0;
function load(m,i){
  e.stopMission();
  s.resetAll();
  s.state.unlockedDay=m.day;
  s.state.prologueDone=true;
  s.state.signals=i;
  for(const other of missions)if(other.day<m.day||other.day===m.day&&other.slot<m.slot)
    s.state.clearedPins[other.missionId]=true;
  s.state.journey={id:m.missionId,atSite:true};
  e.startMission(Journey.options());
  e.journey.wait=false;
  e.journey.cue=null;
}
function resume(){
  const raw=JSON.parse(JSON.stringify(s.state));
  e.stopMission();
  s._mergeLoaded(raw);
  e.startMission(Journey.options());
  return e.journey;
}
for(const hz of [20,30,60,120])for(const phone of [false,true])for(const [i,d] of days.entries()){
  const m=missions.find(x=>x.day>=d&&eligible(x));
  e.setViewport(phone?1057:1280,phone?487:720,phone);
  load(m,i);
  const a=e.player,r=e.relay,dt=1/hz;
  assert(r&&r.index===i);
  const gems=s.state.gems;
  a.hp-=35;
  const hp=a.hp;
  // A dash and an ordinary walk must both trigger the recording exactly once.
  const v=phone?1150:260;
  for(let dx=-310;dx<301;dx+=v*dt){
    a.x=r.x+dx;
    e.time+=dt;
    Transmissions.update(e,dt);
  }
  assert(r.received && e.journey.tape.n===i+1);
  assert(a.hp>hp);
  assert.equal(s.state.gems,gems+1);
  assert.equal(s.state.signals,i+1);
  assert.equal(s.state.journey.tape,i+1);
  a.x=r.x;
  for(let k=0;k<6*hz;k++)Transmissions.update(e,dt);
  assert.equal(s.state.gems,gems+1);
  const t=resume();
  assert(t.wait&&!e.relay&&t.tape.n===i+1);
  t.wait=false;t.cue=null;
  e._radioEvents=[];
  e.blackoutFlickerTimer=0;
  e.zombies.length=0;
  const target=EnemySystem.spawnZombieAt(e.player.x+129,'walker',1,e);
  const next=secs=>{
    for(let k=0;k<hz*secs;k++){e.time+=dt;Transmissions.playback(e,dt);}
  };
  next(1);
  assert(!t.cue&&t.tape);
  target.x+=623;
  t.locked=true;
  next(1);
  assert(!t.cue&&t.tape);
  t.locked=false;
  next(.7);
  assert.equal(t.cue.station,i+1);
  assert.equal(t.cue.line,Transmissions.brief(i+1,true));
  next(3.43);
  assert(!t.tape && !s.state.journey.tape);
  assert(!resume().tape);
  assert.equal(s.state.gems,gems+1);
  assert.equal(s.state.signals,i+1);
  runs++;
}
for(const i of [1,3,7]){
  const m=missions.find(x=>x.day>=days[i-1]&&eligible(x));
  load(m,i-1);
  const r=e.relay;
  e.player.x=r.x;
  Transmissions.update(e,.01);
  assert(e.journey.tape);
  e.journey.mode='out';
  Transmissions.playback(e,1);
  assert(e.journey.tape);
  delayed++;
}
console.log({whileWalking:runs,preservedOnExit:delayed});
