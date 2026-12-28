'use strict';
// A door starts its fight on foot contact. Verify both triggers and
// checkpoint banking using the real campaign, including the old replay.
const assert=require('node:assert/strict');
const {eng:e,save:s,missions,results,tick,start}=require('./scenario.cjs');
const ai=EnemySystem;
const fights=missions.filter(m=>m.type==='boss');
assert.equal(fights.length,11);
let checked=0;
for(const hz of [20,60,120])for(const phone of [true,false])for(const m of fights){
  const dt=1/hz,id=m.missionId;
  e.stopMission();
  s.resetAll();
  s.state.prologueDone=true;
  s.state.unlockedDay=m.day;
  for(const prev of missions){
    if(prev.missionId===id)break;
    s.state.clearedPins[prev.missionId]=true;
  }
  s.state.journey={id,atSite:true,arrived:true};
  e.setViewport(phone?1057:1280,phone?487:720,phone);
  e.startMission(Journey.options());
  const t=e.journey,p=e.player,a=t.approach;
  assert.ok(a && a.goal>p.x+950);
  assert.ok(!t.atBoss&&t.wait);
  if(t.grid){
    const drums=e.barrels;
    assert.equal(new Set(drums.map(d=>d.x)).size,drums.length);
    assert.ok(t.grid.panels.every(n=>n.x>130&&n.x<e.worldWidth-130&&drums.every(d=>Math.abs(d.x-n.x)>137)));
  }
  e.keys.ArrowRight=true;tick(1,dt);e.keys={};
  e.elapsed=35;e.kills=m.killQuota||50;
  ai._updateSpawning(dt,e);
  assert.ok(!e.getActiveBoss()&&!e.bossSpawned);
  p.x=a.goal-20;
  Journey.update(e,dt);
  assert.notEqual(a.warn,null);
  assert.equal(a.trigger,null);
  p.x=a.goal+2;
  const count=e.kills+s.state.totalKills,coins=s.state.coins;
  e.lootCash=12;
  Journey.update(e,dt);
  assert.ok(s.state.journey.atSite&&s.state.journey.atBoss);
  assert.equal(s.state.totalKills,count);
  assert.equal(s.state.coins,coins+12);
  for(let i=0;i<hz&&!e.bossSpawned;i++)tick(1,dt);
  const z=e.getActiveBoss();
  assert.ok(z?.entrance && Math.sign(z.x-p.x)===a.side);
  assert.equal(z.entrance,a);
  assert.equal(a.hit,null);
  for(let i=0;i<hz&&z.entrance;i++)tick(1,dt);
  assert.ok(!z.entrance);
  assert.equal(z.jumpZ,0);
  assert.ok(a.hit>=a.release+a.duration-1e-5);
  assert.equal(e.zombies.filter(x=>x.isBoss).length,1);
  assert.equal(s.state.coins,coins+12);
  Journey.fall(e);tick(2*hz,dt);
  const again=e.journey;
  assert.ok(again.wait&&again.atBoss&&again.returning);
  assert.equal(e.player.x,again.approach.goal-127);
  assert.equal(e.bossSpawned,false);
  const paid=s.state.coins,k=s.state.totalKills;
  tick(hz*5,dt);
  assert.equal(e.time,0);
  e.keys.ArrowRight=true;
  for(let i=0;i<hz*3&&!e.bossSpawned;i++)tick(1,dt);
  e.keys={};
  assert.ok(e.getActiveBoss(),id);
  assert.equal(s.state.coins,paid);
  assert.equal(s.state.totalKills,k);
  assert.equal(results.length,0);
  checked++;
}
for(const m of fights){
  start(m.day,'boss');
  e.elapsed=17;
  ai._updateSpawning(1/60,e);
  assert.ok(e.getActiveBoss());
  assert.ok(!e.journey&&!e.getActiveBoss().entrance);
}
console.log({checked,archive:fights.length});