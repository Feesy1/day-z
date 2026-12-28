'use strict';
const assert=require('node:assert/strict');
const {start,eng:e,tick,save}=require('./scenario.cjs');

const step=1/60;
function stage(day){
  const p=start(day,'reach');
  const line=e.route.posts,b=line.posts[0];
  p.x=b.x-309;
  e.cameraX=p.x-420;
  if(line.vehicle)line.vehicle.x=b.x-90;
  Checkpoint.update(e,step);
  assert.equal(line.current,b);
  return {p,b,line};
}
function at(t){
  while(e.time<t-.0001){
    e.time+=step;
    Checkpoint.update(e,step);
  }
}
function kill(z){
  CombatSystem.killZombie(z,1,e,false,{id:'pistol'});
}

// Exercise forced stops, retreat, emptying the group in a single frame and
// every follow-up. Immediate kills are the worst case for the wave queue.
const counts=[1,2,2,3,2,3],days=[1,7,10,15,19,28];
for(let i=0;i<days.length;i++){
  const {p,line}=stage(days[i]);
  assert.equal(line.posts.length,counts[i]);
  for(const b of line.posts){
    p.x=b.x+148;
    p.dashDir=1;p.dashTimer=.06;
    Checkpoint.move(e);
    assert.equal(p.x,b.x-69);
    p.x-=100;Checkpoint.move(e);
    assert.equal(p.x,b.x-169);
    const start=e.time;
    while(b.openedAt==null && e.time<start+22){
      e.time+=step;Checkpoint.update(e,step);
      for(const z of [...e.zombies])kill(z);
    }
    assert.equal(b.total,b.count);
    assert.notEqual(b.openedAt,null);
    assert.equal(line.current,null);
    assert.equal(line.index,b.index+1);
    p.x=b.x+135;Checkpoint.move(e);
    assert.equal(p.x,b.x+135);
  }
  assert.equal(Checkpoint.objective(e,true),null);
  assert.equal(line.index,line.posts.length);
}

{
  const {b}=stage(7);
  at(.69);
  const z=e.zombies.find(z=>z.perch);
  assert.equal(z.jumpZ,155);
  Checkpoint.perch(e,z,step);
  assert(z.spit?.lob);
  Spitter.interrupt(z,e,false);
  assert(z.vent>0);
  Checkpoint.perch(e,z,step);
  assert.equal(z.perch,null);
  assert.equal(z.attackRange,GameData.ZOMBIES.spitter.attackRange);
  assert.equal(b.vent,e.time);
  assert(PropsSystem.acidPools.some(pool=>pool.spit));
}

{
  const {p,b}=stage(10);
  at(.64);
  const z=e.zombies.find(z=>z.type==='riot');
  z.x=p.x+49;
  z.shieldBashRush=.2;
  p.facing=e.lastMoveDir=1;
  assert(PlayerSystem.triggerDash(e));
  Checkpoint.update(e,step);
  assert(!z.hasShield && !z.armor && z.shieldLost);
  assert.equal(b.count,1);
  kill(z);
  assert.equal(b.count,1,'an exposed guard may only count once');
}

{
  const {p,b,line}=stage(19);
  at(.78);
  const a=b.fall;
  assert(a && !a.hit);
  // A falling object can clear a gate during the update itself.
  const h=e.zombies[0];
  assert.equal(h.type,'hound_z');
  h.x=a.x;h.hp=1;h.jumpZ=0;
  b.count=b.total-1;
  p.x=a.x-190;
  const hp=p.hp;
  at(a.at+.04);
  assert(a.hit && h._dead);
  assert.equal(hp,p.hp);
  assert.equal(line.current,null);
  assert.equal(line.index,1);
  assert.equal(b.count,b.total);
  assert.equal(b.start,0);
}

for(const dodge of [false,true]){
  const {p,b}=stage(28);
  at(.37);
  assert(b.armed);
  at(b.fire-.14);
  const hp=p.hp;
  if(dodge)assert(PlayerSystem.triggerDash(e));
  at(b.fire+.02);
  assert(!b.armed);
  assert.equal(b.echo===b.beamAt,dodge);
  assert.equal(p.hp,hp-(dodge?0:17));
  if(dodge)assert(b.count>0);
}

// No upgrades, no aim assistance from a script. Holding right and fire must
// be sufficient at the first street, including on the slower simulation.
for(const fps of [30,60,120])for(const dash of [false,true])for(const width of [1137,1280,1420]){
  const p=start(1,'reach',{mobile:width!==1280,width});
  e.keys.KeyD=e.keys.Space=true;
  const post=e.route.posts.posts[0];
  const events=[];
  const off=['post:siren','post:bonnet','post:driver'].map(id=>EventBus.on(id,()=>events.push(id)));
  for(let i=0;i<40*fps && !e.ended;i++){
    if(dash && i===Math.round(fps*46/30))e.triggerDash();
    e.update(1/fps);
  }
  off.forEach(f=>f());
  assert(e.ended&&p.hp>0);
  assert.deepEqual(events,['post:siren','post:bonnet','post:driver']);
  assert(post.alarmAt<post.blast);
  assert.equal(post.count,9);
  assert.equal(e.route.posts.index,1);
  assert(save.isPinCleared('d1_m1'));
}
{
  start(1,'reach');
  e.keys.KeyD=true;
  tick(2100);
  assert(!save.isPinCleared('d1_m1'));
}
console.log('PASS 13 posts, 6 routes, shooter perch, phalanx, crane, beam, cruiser, starter at 30/60/120 Hz');
