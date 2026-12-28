'use strict';
const assert=require('node:assert/strict');
const {start,eng:e,tick,save}=require('./scenario.cjs');

const props=PropsSystem,cs=CombatSystem;
function stage(day){
  const p=start(day,'purge_nests');
  Roots.approach(e);
  const n=e.nests[0];
  return {p,n,r:n.root,z:n.root.host};
}
for(const day of [2,8,14,16,24,26,30]){
  const {p,n,r,z}=stage(day);
  assert(z && z.rootId===0 && z.type===r.guard);
  assert(e.nests.slice(1).every(q=>!q.root.awake));
  assert.equal(z.hp,z.maxHp);
  props.damageNest(n,20,e);
  assert(n.maxHp-n.hp<20);
  cs.killZombie(z,1,e,false,{id:'pistol'});
  assert.equal(r.how,'kill');
  assert(n.weakUntil>e.time);
  const hp=n.hp;
  props.damageNest(n,20,e);
  assert.equal(hp-n.hp,33);
  props.damageNest(n,n.maxHp,e);
  assert(n.destroyed&&n.ruptured);
  const cash=e.lootCash;
  props.damageNest(n,1000,e);
  assert.equal(e.lootCash,cash);
  assert.equal(e.nestsDestroyed,1);
  const next=e.nests[1];
  e.time=n.ripple.arrival+.01;
  Hive.update(e,1/60);
  assert(next.linked && next.cracked && !next.root.awake);
  p.x=next.x-401;
  Roots.approach(e);
  Hive.update(e,1/60);
  assert(next.weakUntil>e.time && !next.linked);
  assert.equal(next.hp,next.maxHp-Math.round(next.maxHp*.17));
}

{
  const {p,n,r,z}=stage(14);
  p.x=z.x-109;
  p.facing=e.lastMoveDir=1;
  PlayerSystem.triggerDash(e);
  assert.equal(r.cut,null);
  tick(8);
  assert.equal(r.how,'dash');
  assert.equal(n.maxHp-n.hp,Math.round(n.maxHp*.21));
  tick(8);
  assert.equal(n.maxHp-n.hp,Math.round(n.maxHp*.21),'cut once on crossing');
}
{
  const {p,n,z,r}=stage(30);
  const fire=()=>WeaponSystem._resolveInstantRay(p.x,p.x+70,p.y-89,1,920,20,5,45,{id:'railgun',isRailgun:true},e);
  fire();
  assert.equal(r.how,'shot');
  assert(z.hp<z.maxHp && n.hp<n.maxHp*.9);
  const before=n.hp;
  fire();
  assert.equal(before-n.hp,33,'one penetration bonus in a burst');
}
for(const dodge of [true,false]){
  const {p,n,r}=stage(24);
  e.time=1;Roots.update(e,n,.016);
  assert(r.arm);
  e.time=r.fire+.01;Roots.update(e,n,.016);
  assert(!r.arm && !r.pulse.friendly);
  const hp=p.hp;
  r.pulse.x=p.x+49;
  if(dodge)p.evadeUntil=e.time+.1;
  Roots.update(e,n,.016);
  if(dodge){
    assert(r.pulse.friendly && r.pulse.back);
    for(let i=0;i<36;i++){e.time+=1/60;Roots.update(e,n,1/60);}
    assert(p.hp===hp && n.hp<n.maxHp*.7);
  }else assert(!r.pulse && p.hp<hp);
}
{
  const {n,r}=stage(26);
  e.time=1;Roots.update(e,n,.016);
  e.time=r.fire+.01;Roots.update(e,n,.016);
  assert(r.air>1);
  Roots.snap(e,n,'blade');
  for(let i=0;i<75;i++){e.time+=1/60;Roots.update(e,n,1/60);}
  assert(n.hp<n.maxHp && r.air===0);
}
{
  const {p}=stage(30);
  assert(!Roots.armorLoss(save));
  for(const n of e.nests){
    p.x=n.x-190;
    Roots.approach(e);
    if(n.id!==2) Roots.snap(e,n,'blade');
    props.damageNest(n,n.maxHp*10,e);
  }
  tick(80);
  assert(e.ended&&save.isPinCleared('d30_m0'));
  assert.equal(Roots.armorLoss(save),60);
  save._mergeLoaded(JSON.parse(JSON.stringify(save.state)));
  assert.equal(Roots.armorLoss(save),60);
  const mission=GameData.getDayMissions(30)[1];
  e.stopMission();
  e.startMission({mode:'campaign',mission});
  EnemySystem.spawnBoss(mission.bossId,mission.hpScale,e);
  const z=e.getActiveBoss();
  assert.equal(z.armor,Math.round(z.maxArmor*.4));
  save.completeDay(30,2,1,10,0,'d30_m1',true);
  assert.equal(Roots.armorLoss(save),0);
  assert.equal(save.state.brokenFeeds,0);
  assert(!save.isPinCleared('d30_m0'));
}
console.log('PASS 7 broods, 29 connected cocoons, dash, penetration, rupture, return, extractor, reload and finale reset');
