'use strict';
const assert=require('node:assert/strict');
const {start,eng:e}=require('./scenario.cjs');
const q=PropsSystem;
const events=[];
for(const name of ['alarm:flash','alarm:crush','alarm:burst','combat:explosion']){
  EventBus.on(name,ev=>events.push({name,x:ev.x,r:ev.radius,t:e.time}));
}
let setups=0;
function reset(kind){
  const p=start(3,'convoy'),a=q.streetHazards.find(o=>o.kind===kind);
  assert(a,kind);
  q.convoyVan=null;e.route=null;
  e.cameraX=a.x-e.viewWidth*.5;
  p.x=a.x-270;
  events.length=0;
  setups++;
  return {a,p};
}
function ready(kind,dir,rate){
  const {a,p}=reset('alarm_car');
  p.facing=p.dashDir=e.lastMoveDir=dir;
  p.x=a.x-270*dir;
  const damage=hit=>q.damageStreetHazard(a,hit,e);
  assert(damage(8));
  assert(!a.triggered);
  assert(damage(180));
  assert(a.triggered&&!a.exploded);
  assert(!damage(800));
  assert.equal(q.getActiveAlarmLure(a.x+337),a);
  assert.equal(q.getActiveAlarmLure(a.x-530),null);
  const x=a.x;
  const zs=[];
  if(kind==='crowd')for(const s of [-117,39,103]){
    zs.push(EnemySystem.spawnZombieAt(x+s,'walker',1,e));
  }
  const bystander=EnemySystem.spawnZombieAt(x+244*dir,'walker',1,e);
  const before=p.hp;
  let triggered=false;
  for(let f=0;f<rate*6;f++){
    const t=e.time=f/rate;
    if(kind==='dash'&&!triggered&&t>=.48){
      triggered=true;p.x=x-dir*109;
      assert(PlayerSystem.triggerDash(e));
    }
    if(kind==='dash')PlayerSystem.update(1/rate,e);
    if(kind==='arming'&&t<=.21){
      p.x=x;p.dashTimer=.21-t;p.dashFrom=x-dir*20;
    }else if(kind==='arming'){
      p.dashFrom=null;p.dashTimer=0;
    }
    q.update(1/rate,e);
    if(kind==='crowd'&&t<.22)assert(!a.finishMode);
  }
  assert(a.exploded);
  assert.equal(q.getActiveAlarmLure(x),null);
  assert.equal(events.filter(a=>a.name==='alarm:burst').length,1);
  assert.equal(events.filter(a=>a.name==='alarm:flash').length,1);
  assert.equal(events.filter(a=>a.name==='combat:explosion').length,1);
  assert.equal(events.filter(a=>a.name==='alarm:crush').length,kind==='crowd'?1:0);
  assert.equal(events.find(a=>a.name==='combat:explosion').r,kind==='dash'?265:225);
  assert.equal(!!bystander._dead,kind==='dash');
  assert.equal(p.hp,before);
  assert(zs.every(z=>z._dead));
  if(kind==='dash')assert(a.ruinedAt>=.5&&a.ruinedAt<.96);
  else if(kind==='crowd')assert(a.ruinedAt>=.72&&a.ruinedAt<.9);
  else assert(Math.abs(a.ruinedAt-5.5)<.065);
}
for(const dir of [-1,1])for(const rate of [20,30,60,120]){
  for(const kind of ['wait','arming','crowd','dash'])ready(kind,dir,rate);
}
const p=start(12,'convoy');
const tank=q.streetHazards.find(o=>o.kind==='fuel_tank');
if(!tank)throw Error('Missing fuel tank');
e.cameraX=tank.x-553;p.x=tank.x-165;
const t=e.time=2.7;
assert(q.damageStreetHazard(tank,80,e));
assert(!q.damageStreetHazard(tank,80,e));
assert.equal(tank.ruinedAt,t);
assert.equal(q.fires.length,1);
assert.equal(q.fires[0].life,6.5);
console.log('PASS timed lure, premature crossing, three pursuers, dash and fuel spill',setups);