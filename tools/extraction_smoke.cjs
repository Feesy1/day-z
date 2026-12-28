'use strict';
// A theft changes where the active case is, never the number of cases.
// Exercise every contested leg without relying on the renderer or the timer
// frequency. An ordinary shot, touch and the final dash step must all work.
const assert=require('node:assert/strict');
const {start,eng:e}=require('./scenario.cjs');
const q=PropsSystem,a=Extraction;
let taken=0,loose=0,snatched=0,collected=0,delivered=0;
EventBus.on('bio:snatch',()=>snatched++);
EventBus.on('bio:recover',r=>r.taken?taken++:loose++);
EventBus.on('bio:collect',()=>collected++);
EventBus.on('bio:deliver',()=>delivered++);
const legs={10:[1,2],20:[0,2,3],22:[1,2],25:[0,2,3]};
const modes=['early','shot','kill','wait','dash','touch'];
let runs=0;
for(const hz of [20,30,60,120])for(const mobile of [false,true]){
 for(const [key,slots] of Object.entries(legs))for(const slot of slots)for(const mode of modes){
  const day=+key,dt=1/hz;
  const p=start(day,'bio_retrieval',mobile?{mobile,width:961,height:540}:{});
  e.zombies.length=q.barrels.length=q.streetHazards.length=0;
  q.bioCasesCollected=slot;
  const box=q.bioCases[slot],home=box.x,dir=Math.sign(home-box.origin);
  q.bioDropZoneX=box.drop;q.drone.to=box.drop;
  box.unlocked=true;
  for(let i=0;i<slot;i++)q.bioCases[i].collected=true;
  p.x=box.x-dir*332;
  const before=snatched,saveCount=collected,last=delivered;
  a.update(e,q);
  const z=box.raider;
  assert(z&&z.raidCase&&z.hp>0);
  const step=()=>{
    e.time+=dt;
    if(z.raidCase&&!z._dead)a.raider(e,z,dt);
    a.update(e,q);
    assert(Number.isFinite(box.x+z.x+z.y));
    assert(box.x>=96&&box.x<=e.worldWidth-90);
    assert(a.progress(q,p.x)>=0&&a.progress(q,p.x)<=1);
  };
  if(mode==='early'){
    CombatSystem.damageZombie(z,1,1,dir,true,{fixedDamage:true},e);
    step();
    assert.equal(snatched,before);
    assert.equal(box.x,home);
  }else{
    for(let i=0;i<2.4*hz&&snatched===before;i++)step();
    assert.equal(snatched,before+1);
    for(let i=0;i<Math.floor(.6*hz);i++)step();
    assert(dir*(box.x-home)>0);
    assert.equal(a.target(q),box.x);
    if(mode==='wait'){
      for(let i=0;i<hz*5&&box.raider;i++)step();
      assert(Math.abs(home-box.x)<670);
      assert(Math.abs(box.drop-box.x)>210);
    }else if(mode==='touch')p.x=box.x-dir*68;
    else if(mode==='dash'){
      p.dashFrom=box.x-dir*108;p.x=box.x+dir*94;p.dashTimer=0;
    }else CombatSystem.damageZombie(z,mode==='shot'?1:z.maxHp*10,3,dir,true,{fixedDamage:true},e);
    step();
  }
  assert(!z.raidCase&&!box.raider,JSON.stringify({day,slot,hz,mobile,mode,gap:box.x-p.x,grab:z.raidCase}));
  if(mode==='touch'||mode==='dash')assert(q.carryingBioCase);
  else{
    assert(!q.carryingBioCase);
    p.x=box.x;
    step();
  }
  assert.equal(collected,saveCount+1);
  assert(q.carryingBioCase&&box.collected);
  p.dashFrom=null;
  p.x=box.drop;
  step();
  assert.equal(delivered,last+1);
  assert(!q.carryingBioCase);
  assert.equal(q.bioCasesCollected,slot+1);
  assert.equal(!!q.bioCasesDelivered,slot+1===q.bioCases.length);
  assert.equal(q.bioCases.length,e.dayConfig.target);
  runs++;
 }
}
assert.equal(snatched,taken+loose);
assert.equal(taken,160);
assert.equal(loose,240);
assert.equal(runs,480);
console.log('PASS case delivery',{runs,snatched,taken,loose,collected,delivered});
