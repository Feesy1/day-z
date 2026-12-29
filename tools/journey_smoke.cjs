'use strict';
// State contracts. The full route is also played with real inputs outside
// this focused test. These fixtures place actors directly at contact points.
const assert=require('node:assert/strict');
const {eng:e,save:s,missions,results,tick}=require('./scenario.cjs');
const I=Itinerary;
const load=(id,change,atSite=false)=>{
  e.stopMission();
  s.resetAll();
  const m=I.mission(id);
  assert(m,id);
  s.state.prologueDone=true;
  s.state.unlockedDay=m.day;
  for(const other of missions)if(other.day<m.day||other.day===m.day&&other.slot<m.slot)
    s.state.clearedPins[other.missionId]=true;
  if(atSite)s.state.journey={id,atSite,arrived:true};
  if(change)change(s.state);
  results.length=0;
  e.startMission(Journey.options());
  assert.equal(e.journey.post.id,id);
  return e.journey;
};
const reload=()=>{
  const saved=JSON.parse(JSON.stringify(s.state));
  e.stopMission();
  s._mergeLoaded(saved);
  e.startMission(Journey.options());
  return e.journey;
};
assert.deepEqual(I.stops.map(x=>x.id),missions.map(x=>x.missionId));
assert.equal(new Set(I.stops.map(x=>x.id)).size,63);
assert.equal(I.stops.filter(x=>x.kind==='return').length,8);
const ai=EnemySystem;
const go=x=>{e.player.x=x;Journey.update(e,1/60)};
let resets=0,switches=0,boxes=0,posts=0;
for(const hz of [20,30,60,120])for(const phone of [false,true]){
  const dt=1/hz;
  e.setViewport(phone?1057:1280,phone?487:720,phone);
  const t=load('d2_m0'),p=e.player;
  assert.equal(p.activeWeaponId,'pistol');
  assert(!p.equipped.includes('uzi'));
  const box=t.delivery;
  assert(box&&box.id==='uzi');
  p.hp-=18;
  const hp=p.hp,cash=s.state.coins;
  go(box.x-110);
  assert(!box.issued);
  go(box.x);
  assert.equal(p.activeWeaponId,'uzi');
  assert.equal(p.hp,hp);
  assert.equal(s.state.coins,cash);
  assert(!s.state.ownedWeapons.uzi);
  // Ignore the independent health pickup half way along this street.
  t.cache.used=e.time;
  p.mags.uzi-=8;p.trialAmmo.uzi-=8;
  go(box.x+34);go(box.x-85);go(box.x);
  assert.equal(p.mags.uzi,40);
  assert.equal(s.state.coins,cash);
  const stock=p.trialAmmo.uzi;
  const count=s.state.totalKills, gems=s.state.gems;
  e.kills=7;e.lootCash=113;e.lootGems=1;
  go(t.site);
  assert.equal(t.mode,'field');
  assert.equal(s.state.totalKills,count+7);
  assert.equal(s.state.coins,cash+113);
  assert.equal(s.state.gems,gems+1);
  assert.equal(e.lootCash+e.lootGems+e.kills,0);
  const back=reload();
  assert.equal(back.mode,'field');
  assert.equal(e.player.hp,hp);
  assert.equal(e.player.mags.uzi,40);
  assert.equal(e.player.trialAmmo.uzi,stock);
  assert(back.wait);
  tick(6*hz,dt);
  assert.equal(e.time,0);
  assert.equal(e.zombies.length,0);
  e.keys.KeyD=true;
  tick(1,dt);
  assert(!back.wait&&e.time>0);
  e.keys={};
  e.kills=3;e.lootCash=77;
  Journey.fall(e);
  tick(2*hz,dt);
  assert.equal(s.state.totalKills,count+10);
  assert.equal(s.state.coins,cash+190);
  assert(e.journey.wait&&e.journey.returning);
  assert.equal(e.player.hp,e.player.maxHp);
  assert.equal(e.journey.attempt,1);
  tick(hz*20,dt);
  assert.equal(e.journey.attempt,1);
  assert.equal(results.length,0);
  resets++;
  const r=load('d4_m1');
  go(r.circuit.at+2);
  assert(r.locked);
  e.player.x=r.circuit.bar+90;
  March.move(e,r.circuit.at);
  assert(e.player.x<r.circuit.bar);
  go(r.circuit.x+11);
  assert(!r.locked);
  const fired=r.circuit.fired;
  assert.notEqual(fired,null);
  for(let i=0;i<2*hz;i++){e.time+=dt;Journey.update(e,dt);}
  assert.equal(fired,r.circuit.fired);
  assert(r.circuit.contacts>0);
  switches++;
}
for(const row of I.stops.slice(1)){
  const t=load(row.id),p=e.player;
  assert(e.onRoad&&t.entry<t.site&&t.entry===p.x);
  const main=t.main;
  if(t.delivery){
    const money=s.state.coins,gems=s.state.gems,hp=p.hp;
    go(t.delivery.x);
    assert(t.delivery.issued);
    assert(p.equipped.includes(t.delivery.id));
    assert.equal(p.activeWeaponId,t.delivery.id);
    assert.equal(p.hp,hp);
    assert.equal(s.state.coins,money);
    assert.equal(s.state.gems,gems);
    assert.equal(p.equipped.length,new Set(p.equipped).size);
    assert(p.equipped.length<=4&&p.equipped.includes('pistol'));
    boxes++;
  }else assert.equal(t.main,main);
  if(t.circuit?.forced){go(t.circuit.at);go(t.circuit.x);}
  go(t.site);
  assert(!e.travelling&&s.state.journey.atSite);
  assert.equal(s.state.journey.id,row.id);
  if(t.push){
    if(t.push.dark){
      e.elapsed=e.dayConfig.target+21;
      e._checkMissionObjective();
      assert.equal(t.mode,'field');
      const n=t.push.nodes[0];
      p.x=n.x+140;
      Breakthrough.move(e,n.x-22);
      assert(p.x<=n.x+60);
      e.night.lit++;
      go(n.x);
      assert.equal(t.push.index,1);
      const foe=ai.spawnZombieAt(n.x+35,'walker',1,e);
      Breakthrough.step(e,t,1/30);
      assert(foe.stagger>0);
      assert.equal(t.push.index,1);
    }else{
      e.kills=e.dayConfig.target+7;e._checkMissionObjective();
      assert.equal(t.mode,'field');
      const c=t.push.carts[0];
      p.vx=243;p.x=c.x-72;
      const foe=ai.spawnZombieAt(c.x+175,'walker',1,e);
      for(let i=0;i<17;i++)Breakthrough.step(e,t,1/30);
      assert(c.hit.has(foe)&&foe.hp<=0);
      assert(t.push.hit>0);
    }
  }
  posts++;
}
// Crossing an arch does not despawn a wounded runner, hide the brass,
// duplicate an award, or cancel a grenade already in the air.
for(const post of I.stops){
  const t=load(post.id,null,true);
  e.time=26;
  e.endMission(true);
  assert(e.atExit);
  e.player.x=t.gate+4;
  e.cameraX=t.gate-412;
  const s0=e.player.x-e.cameraX;
  const wreck={x:t.gate-261,y:e.groundY-19,kind:'alarm_car',exploded:true,ruinedAt:e.time-1.6};
  e.streetHazards.push(wreck);
  const oldLane=!!e.convoyVan;
  e.player.hp=.19*e.player.maxHp;
  e.screenSplatter=.13;
  const edge=Crossing.blood(e);
  const rig=e.player._alexMotion={cycle:.761,lastX:e.player.x,contactX:e.player.x-51,
    turn:{feet:[{x:e.player.x+15},{x:e.player.x-67}]}};
  e.player.struck={t:e.time-.13,side:-1,strength:.6};
  const actor=ai.spawnZombieAt(t.gate-114,'runner',1,e);
  actor.hp=12;
  actor.climbAt=e.time-.43;
  actor._swingTarget=e.player;
  const bolt={x:t.gate+155,prevX:t.gate+97,vx:671,y:e.groundY-101};
  const grenade={x:t.gate-30,y:e.groundY-70,vx:40,groundY:e.groundY,from:17};
  CombatSystem.bullets.push(bolt);
  CombatSystem.grenades.push(grenade);
  // Compare the flying packet with the same throw on an uninterrupted street.
  const side=post.index%2?1:-1;
  const packet={type:'ammo',x:t.gate-172*side,y:e.groundY,age:0,dx:110*side,
    from:t.gate-172*side,launch:81,lift:33,life:10};
  const medkit={type:'medkit',x:t.gate+145,y:e.groundY,life:16,from:23};
  const loose={type:'ammo',x:t.gate-139,y:e.groundY,life:10};
  for(let i=0;i<4;i++)FieldAmmo.flight(packet,.03);
  const control={...packet};
  CombatSystem.pickups.push(packet,medkit,loose);
  const c={x:t.gate-108,y:e.groundY,life:1.88,pierThrow:{start:t.gate-60,contactX:t.gate-65,travel:-88}};
  VfxSystem.corpses.push(c);
  const cash=s.state.coins;
  const kills=s.state.totalKills;
  const h=e.groundY;
  const dir=e.keys;
  dir.ArrowRight=true;
  const next=t.after;
  Journey.update(e,1/60);
  const b=e.journey,origin=b.entry;
  assert.equal(e.keys,dir);
  assert.equal(e.journey.post.id,next.id);
  assert.ok(e.onRoad);
  assert.equal(e.player.x,origin+4);
  assert(e.streetHazards.includes(wreck));
  assert.equal(wreck.x,origin-261);
  assert.equal(wreck.vanLane,oldLane);
  assert.equal(Crossing.blood(e),edge);
  e.time=.51;
  assert(Crossing.blood(e)<edge);
  e.time=0;
  assert(Math.abs(wreck.ruinedAt+1.6)<1e-6);
  assert.equal(e.player._alexMotion,rig);
  assert.equal(rig.contactX,origin-47);
  assert.equal(rig.lastX,origin+4);
  assert.equal(rig.turn.feet[1].x,origin-63);
  assert.equal(e.player.bodyClock,26);
  assert(Math.abs(e.player.struck.t+.13)<1e-6);
  delete e.player._alexMotion;
  assert(Math.abs(e.player.x-e.cameraX-s0)<.00001);
  assert.equal(e.zombies.filter(v=>v===actor).length,1);
  assert.equal(actor.hp,12);
  assert.equal(actor._swingTarget,e.player);
  assert.equal(actor.x,origin-114);
  assert(Math.abs(actor.climbAt+.43)<1e-6);
  assert.equal(bolt.x,origin+155);
  assert.equal(bolt.prevX,origin+97);
  assert.equal(grenade.x,origin-30);
  assert.equal(grenade.groundY,h);
  assert.equal(grenade.from,17);
  assert(CombatSystem.pickups.includes(medkit)&&CombatSystem.pickups.includes(loose));
  assert.equal(medkit.x,origin+145);
  assert.equal(medkit.from,23);
  assert.equal(loose.x,origin-139);
  assert(!('from' in loose));
  assert.equal(CombatSystem.pickups.filter(it=>it===packet).length,1);
  assert.equal(packet.from,origin-172*side);
  assert.equal(packet.dx,control.dx);
  for(let i=0;i<14;i++){
    assert(Math.abs((packet.x-origin)-(control.x-t.gate))<1e-6);
    assert.equal(packet.age,control.age);
    assert.equal(packet.height,control.height);
    assert.equal(FieldAmmo.flight(packet,.03),FieldAmmo.flight(control,.03));
  }
  assert.equal(packet.x,origin-62*side);
  assert(e.corpses.includes(c));
  assert.equal(c.pierThrow.start,origin-60);
  assert.equal(c.pierThrow.contactX,origin-65);
  assert.equal(s.state.coins,cash);
  assert.equal(s.state.totalKills,kills);
  go(origin+238);
  assert.equal(b.closed,0);
  e.time=.45;
  actor.x=origin+2;actor.facing=1;
  go(origin+366);
  assert.equal(actor.climbAt,.45);
  e.time=.73;
  go(origin+355);
  assert.equal(actor.climbAt,.45);
  assert(e.worldLeft+68>origin);
}
// The field gun never purchases cartridges or replaces a manual selection.
{
  const t=load('d3_m2',st=>{
    st.equipped=['pistol','spas12','katana','plasma'];
    st.ownedWeapons.spas12=4;st.ownedWeapons.katana=2;st.ownedWeapons.plasma=2;
    st.lastWeaponId='spas12';st.ammo.spas12=137;
  });
  const p=e.player;
  assert.equal(p.activeWeaponId,'spas12');
  e.selectWeaponSlot(p.equipped.indexOf('katana'));
  go(t.delivery.x);
  assert.equal(p.activeWeaponId,'katana');
  assert.equal(p.equipped[p.slotIndex],'katana');
  assert.equal(s.state.ammo.spas12,137);
  assert.equal(s.state.ownedWeapons.ak47,undefined);
  e.selectWeaponSlot(p.equipped.indexOf('pistol'));
  go(t.site);reload();
  assert.equal(e.player.activeWeaponId,'pistol');
}
{
  const t=load('d17_m0');
  go(t.delivery.x);
  const p=e.player;
  assert.equal(p.activeWeaponId,'cryo');
  p.mags.cryo=p.trialAmmo.cryo=0;
  WeaponSystem.fireActive(e);
  assert.equal(p.activeWeaponId,'scar');
  assert.equal(s.state.lastWeaponId,'pistol');
  assert(!s.state.ownedWeapons.scar);
}
// Restore the identical enemy, not a second enemy with a fresh health bar.
{
  const t=load('d9_m0',null,true);
  const z=ai.spawnZombieAt(e.player.x-2050,'walker',1,e);
  z.hp=3;
  const count=e.kills;
  Journey.before(e,1/30);
  assert(!e.zombies.includes(z)&&t.parked.includes(z));
  e.cameraX=z.x-40;
  Journey.before(e,1/30);
  assert(e.zombies.includes(z)&&!t.parked.includes(z));
  assert.equal(z.hp,3);
  assert.equal(e.kills,count);
}
{
  const t=load('d30_m1',st=>{st.brokenFeeds=4;},true);
  assert.equal(t.grid.feeds,4);
  ai.spawnBoss('overlord',1,e,1);
  const b=e.getActiveBoss();
  b.x=e.player.x+411;e.time=5;
  ReactorGrid.tick(e,t);
  const n=t.grid.active;
  assert(n&&n.x<e.player.x);
  assert(e.barrels.every(v=>Math.abs(v.x-n.x)>137));
  e.player.x=n.x-70;
  ReactorGrid.tick(e,t);
  assert.equal(t.grid.spent,1);
  assert.equal(b.duel.cause,'bus');
  assert(b.hp<b.maxHp);
  ReactorGrid.tick(e,t);
  assert.equal(t.grid.spent,1);
  // Return over the same contacts. Each new circuit needs its own
  // footfall, even if the player already crossed that plate on the way out.
  for(let turn=0;turn<4;turn++){
    e.time=t.grid.nextAt+.02;
    const px=turn%2?n.x+411:n.x;
    e.player.x=t.lastX=px;
    b.x=px+(turn%2?277:-277);
    e.cameraX=px-e.viewWidth*.5;
    const before=b.hp;
    ReactorGrid.tick(e,t);
    assert.equal(t.grid.spent,1+turn,'discharge without a new contact');
    const active=t.grid.active;
    assert(active&&active.x===(turn%2?n.x:n.x+411));
    assert(!active.pending);
    assert.equal(b.hp,before);
    e.player.x=active.x;
    ReactorGrid.tick(e,t);
    assert.equal(t.grid.spent,2+turn);
    assert(b.hp<before);
  }
}
{
  // A killing blow on the walk out of a cleared arena is different
  // from failing the next boss. Its loot and the objective bank once.
  const t=load('d24_m1',null,true);
  e.keys.KeyD=true;tick(1);e.keys={};
  assert(!t.wait);
  const c=s.state.coins;
  e.endMission(true);
  assert(e.atExit);
  assert.equal(t.after.id,'d25_m0');
  const bank=s.state.coins;
  assert(bank>c);
  const count=s.state.totalKills;
  e.kills=3;e.lootCash=27;e.player.hp=0;
  Journey.fall(e);Journey.fall(e);
  tick(120);
  assert.equal(e.journey.post.id,'d25_m0');
  assert(e.journey.wait&&e.onRoad);
  assert.equal(e.journey.attempt,0);
  assert(e.journey.cue.line.includes(t.after.name[0]));
  assert.equal(s.state.totalKills,count+3);
  assert.equal(s.state.coins,bank+27);
}
// Cloud clocks can run ahead. Reset boundaries still take priority.
{
  load('d30_m1',null,true);
  const sdk=global.YandexSDK;
  require('../js/yandex.js');
  const old={...s.state,updatedAt:81,journey:{id:'d30_m1',atSite:true,hp:79},heroLevel:12,heroXp:652};
  const late={...s.state,updatedAt:999,journey:{id:'d30_m1',atSite:false},heroLevel:11,heroXp:1111,clearedPins:{}};
  const picked=YandexSDK._mergeMonotonicSaves(old,late);
  assert.equal(picked.journey.atSite,true);
  assert.equal(picked.journey.hp,79);
  assert.equal(picked.heroLevel,12);assert.equal(picked.heroXp,652);
  assert(picked.clearedPins.d30_m0);
  assert.equal(YandexSDK._mergeMonotonicSaves(old,{...late,journey:null,resetAt:1e15}).journey,null);
  assert.equal(Journey.memory({id:'invalid'}),null);
  assert.equal(Journey.memory({id:'d1_m0',patrol:33}),null);
  global.YandexSDK=sdk;
}
console.log({resets,switches,boxes,posts});
