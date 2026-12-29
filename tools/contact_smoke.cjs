'use strict';
const assert=require('node:assert/strict');
const {start,eng:e,tick}=require('./scenario.cjs');

function arrange(dir){
  const p=start(1,'reach');
  e.route=null;
  EnemySystem.day1Spawned=10;
  e.cameraX=0;
  p.x=684;
  p.facing=e.lastMoveDir=dir;
  return p;
}
function walker(d,dir,type='walker'){
  return EnemySystem.spawnZombieAt(e.player.x+dir*d,type,1,e);
}
for(const dir of [-1,1]){
  const p=arrange(dir);
  const a=walker(68,dir),b=walker(184,dir);
  let parries=0,hits=0;
  const off=EventBus.on('dash:counter',()=>parries++);
  const done=EventBus.on('dash:crash',()=>hits++);
  a.attackTimer=0;
  tick(3);
  assert(a.guardStrikePending);
  const before=p.hp;
  assert(PlayerSystem.triggerDash(e));
  assert.equal(parries,0,'at a distance a dash cannot hit');
  tick(1);
  assert.equal(parries,1,'contact belongs to the first actual crossing');
  assert.equal(a.guardStrikePending,false);
  assert(a.vx*dir>0 && a.exposedTimer>1);
  tick(13);
  assert.equal(p.hp,before);
  assert(b.hp<b.maxHp && b.vx*dir>0,'impulse travels through the second rank');
  tick(12);
  assert.equal(hits,1);
  assert.equal(parries,1);
  off();done();
}
for(const dir of [-1,1]){
  const p=arrange(dir);
  const a=walker(110,dir);
  assert(PlayerSystem.triggerDash(e));
  assert(!a.stagger);
  tick(6);
  assert(a.stagger>0 && a.vx*dir<0,'a free pass misses the counter window');
  assert(!(a.exposedTimer>0));
  const b=walker(61,dir,'riot');
  p.dashTimer=p.dashCdTimer=0;
  b.shieldBashRush=.22;
  PlayerSystem.triggerDash(e);
  tick(2);
  assert(b.shieldBashRush<=0 && b.exposedTimer>0);
  assert.equal(b.hp,b.maxHp);
}
for(const dir of [-1,1]){
  const p=arrange(dir);
  const line=[];
  for(let i=0;i<7;i++)line.push(walker(165+i*7,dir));
  tick(121);
  const xs=line.map(z=>(z.x-p.x)*dir).sort((a,b)=>a-b);
  assert(xs[0]<70 && xs[0]>=45 && xs[1]<86,'two bodies can share the attack');
  assert(xs.slice(1).every((x,i)=>x-xs[i]>21),'different silhouettes at rest');
  assert(p.hp<p.maxHp,'a pack can still reach the player');
  const x=p.x;
  p.x+=dir*4;Crowd.move(e,x,1/60);
  assert(Math.abs(p.x-x)<3 && Math.abs(p.x-x)>.1,'walking into the line slows, never locks');
}
for(const dir of [-1,1]){
  const p=arrange(dir);
  const slow=walker(215,dir),fast=walker(260,dir,'runner');
  slow.speed=78;fast.speed=212;
  tick(35);
  assert(Math.abs(fast.x-p.x)<Math.abs(slow.x-p.x),'a faster runner can slip past a walker');
}
for(const dir of [-1,1]){
  const p=arrange(dir);
  const a=walker(68,dir),b=walker(176,dir);
  a.attackTimer=0;
  tick(3);
  assert(PlayerSystem.triggerDash(e));
  tick(62);
  for(const z of [a,b])assert(Math.abs(z.x-p.x)>44,'no overlap when the dash ends');
  assert(Math.abs(a.x-b.x)>19);
}
for(const dir of [-1,1]){
  const p=arrange(dir);
  const a=walker(63,dir);
  p._prevWantShoot=true;
  const x=p.x;
  p.x=x+dir*6;
  Crowd.move(e,x,1/60);
  assert(Math.abs(a.x-p.x)>=61.9,'hold fire to keep the muzzle clear');
  p.x=x-dir*5;
  Crowd.move(e,x,1/60);
  assert.equal(p.x,x-dir*5,'no resistance when retreating');
}
for(const dir of [-1,1]){
  const p=arrange(dir);
  const a=walker(344,dir,'exploder');
  for(const [d,heat] of [[344,0],[205,1],[144,2],[212,1],[337,0],[82,2],[65,2]]){
    a.x=p.x+d*dir;
    EnemySystem._updateZombies(1/120,e);
    assert.equal(a._heat,heat,'Visible warning follows distance in both directions');
    assert.equal(!!a._dead,d<78,'Warning must not change the damage radius');
  }
}
console.log('PASS spacing, soft contact, overtaking, interrupted attacks and one impact per dash, both directions');
