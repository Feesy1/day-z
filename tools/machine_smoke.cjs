'use strict';
const assert=require('node:assert/strict');
const {eng:e,save:s,missions}=require('./scenario.cjs');

const roads=Itinerary.stops.filter(a=>['return','snare'].includes(a.kind));
const cases={electric:0,drum:0,cold:0};
function load(id){
  const m=Itinerary.mission(id);
  e.stopMission();
  s.resetAll();
  s.state.prologueDone=true;
  s.state.unlockedDay=m.day;
  for(const other of missions)if(other.day<m.day||other.day===m.day&&other.slot<m.slot)
    s.state.clearedPins[other.missionId]=true;
  e.startMission(Journey.options());
  assert.equal(e.journey.post.id,id);
  return e.journey;
}
let collisions=0,broken=0,shots=0,controls=0;
for(const hz of [20,30,60,120])for(const phone of [false,true])for(const row of roads){
  const dt=1/hz;
  e.setViewport(phone?1057:1280,phone?487:720,phone);
  const t=load(row.id),p=e.player,c=t.circuit;
  const go=x=>{p.x=x;e.time+=dt;Journey.update(e,dt);};
  cases[c.gear]++;
  const word=({drum:'лебёдке',cold:'вентилю',electric:'щитку'})[c.gear];
  go(c.x);assert.equal(c.fired,null);
  go(c.at);
  assert.equal(!!t.locked,c.forced);
  assert(c.live && c.fired==null);
  if(c.forced){
    assert(Journey.hud(e,true).goal.includes(word));
    controls++;
  }
  go(c.x+50);
  assert.equal(c.fired,null);
  // Fixed initial formation, including a shield bearer facing Alex.
  e.zombies.length=0;
  let pack=[];
  for(const [i,name] of ['walker','runner','riot','bucket','walker'].entries()){
    const z=EnemySystem.spawnZombieAt(c.x+177+119*i,name,3.8,e);
    z.facing=-1;
    pack.push(z);
  }
  go(c.x+28);
  assert(!t.locked && c.fired!=null);
  if(c.gear==='drum'&&c.forced){
    p.x=c.bar+10;
    March.move(e,c.x);
    assert(p.x<c.bar);
    p.x=c.x+28;
  }
  const fireAt=c.fired;
  for(let i=0;i<Math.ceil(.99*hz);++i)go(c.x+28);
  if(c.gear==='cold'){
    assert(pack.every(z=>z.freezeTimer>4&&z.brittle&&!z._dead&&z.stagger>4));
    assert.equal(c.contacts,5);
    assert.equal(c.shards||0,0);
    const riot=pack[2];
    CombatSystem.damageZombie(riot,1,1,1,false,{id:'pistol'},e);
    assert(riot._dead);
    shots++;
    for(let i=0;i<3*hz;i++)go(p.x+dt*248);
    assert.equal(c.shards,4);
    broken+=c.shards;
  }else{
    for(let i=0;i<2.6*hz;i++)go(c.x+28);
    if(c.gear==='drum'){
      assert(c.crash>fireAt && c.stopAt>c.crash);
      assert(Math.abs(c.tip-c.bar-396)<.0001);
      assert(c.spin>15);
      p.x=c.bar+41;
      March.move(e,c.x);
      assert(p.x>c.bar);
    }
  }
  assert.equal(c.contacts,5);
  assert(pack.every(z=>z._dead));
  assert.equal(c.fired,fireAt);
  assert(c.rewarded);
  collisions+=c.contacts;
}
// Standard freezers outside the vent zone never receive contact damage.
load('d5_m2');
const z=EnemySystem.spawnZombieAt(e.player.x+310,'tank',4,e);
z.freezeTimer=3;
CombatSystem.damageZombie(z,1,0,1,false,{id:'pistol'},e);
assert(!z._dead&&!z.brittle);
assert.equal(roads.length,17);
console.log({machines:cases,controls,collisions,broken,shots});
