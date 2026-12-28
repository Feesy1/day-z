'use strict';
// Power failures, repair routes and each of the five countermeasures.
// Exercise the same frame paths at low and high refresh rates.
const assert=require('node:assert/strict');
const {start,eng:e,tick,results}=require('./scenario.cjs');
const days=[4,5,11,19,29],rates=[20,30,60,120];
const P=PropsSystem,F=Defense;
let trips=0,steps=0,slams=0,counters=0,walks=0;
function setup(day){
 const p=start(day,'defend');
 const g=P.generator;
 assert.equal(e.generator,g);
 for(const h of g.hatches){
   assert(!P.streetHazards.some(trap=>Math.abs(h.x-trap.x)<290));
   assert(!P.barrels.some(drum=>Math.abs(h.x-drum.x)<110));
 }
 p.x=g.x;
 return g;
}
function advance(dt){
 e.time+=dt;e.elapsed+=dt;
 F.update(e,e.generator);
}
const counts={};
for(const name of ['defense:slam','defense:trip','defense:ground','defense:short','generator:pulse']){
 counts[name]=0;
 EventBus.on(name,()=>counts[name]++);
}
for(const day of days){
 const original=setup(day),m=original.plan;
 assert.equal(m.length,original.circuit.side.length);
 const {side,loss,seconds,kind}=original.circuit;
 for(let i=0;i<side.length;i++){
  const sign=side[i];
  if(!sign)continue;
  assert(m[i][sign===-1?1:2]);
  assert(m[i][0]+seconds+1.12<e.dayConfig.target);
  if(i+1<m.length)assert(m[i][0]+seconds+1.12<m[i+1][0]);
  for(const fps of rates){
   const dt=1/fps;
   function begin(){
     const g=setup(day),h=g.hatches[sign===1?1:0];
     g.plan=m.slice(0,i+1);
     g.wave=i;
     e.elapsed=e.time=m[i][0]-.0001;
     advance(dt);
     assert(h.queued && h.live && !g.short);
     assert.equal(g.wave,i+1);
     return {g,h,p:e.player};
   }
   function open(){
     const set=begin();
     for(let k=0;k<2*fps&&!set.g.short;k++)advance(dt);
     assert(set.g.short && set.g.short.h===set.h);
     assert.equal(set.h.queued,null);
     return set;
   }
   // Ignore the ground fault. There is exactly one drain, including
   // when the clock crosses its deadline between two simulation steps.
   {
    const {g,h}=open(),hp=g.hp,t=g.short.deadline;
    g.charge=3;
    while(e.time+dt<t)advance(dt);
    assert.equal(g.hp,hp);
    advance(dt);
    assert.equal(g.hp,hp-Math.ceil(g.maxHp*loss));
    assert(!g.short && !h.live && !g.charge);
    assert.equal(g.hitSide,sign);
    const newHP=g.hp;
    for(let k=0;k<3*fps;k++)advance(dt);
    assert.equal(g.hp,newHP);
    trips++;
   }
   {
    const {g,h,p}=open();
    g.hp-=80;
    p.x=h.x-89*sign;
    advance(dt);assert(g.short);
    p.x+=sign*2;
    advance(dt);
    assert(!g.short && !h.live && g.returning);
    assert.equal(g.hp,g.maxHp-80+Math.ceil(g.maxHp*.028));
    // Walk into a visible hatch. The real counter effect, not a visual
    // placeholder, must affect an enemy at the right distance and time.
    const z=EnemySystem.spawnZombieAt(h.x+140*sign,'tank',e.dayConfig.hpScale,e);
    const initial=z.hp;
    for(let k=0;k<Math.ceil(fps*1.5);k++)advance(dt);
    assert(z.hp<initial,kind+' missed at '+fps);
    if(kind==='steam')assert(z.burnTimer>0);
    if(kind==='rotor')assert(z.stagger>0);
    if(kind==='radar'||kind==='relay'||kind==='core')assert(z.shockTimer>0);
    const hit=z.hp;
    if(kind!=='radar')assert.equal(g.returning?.hit.has(z)??true,true);
    for(let k=0;k<fps*3;k++)advance(dt);
    assert.equal(z.hp,hit);
    assert(!g.short && !g.returning && !h.live);
    steps++;counters++;
   }
   {
    const {g,h,p}=begin();
    p.dashDir=sign;
    p.dashFrom=h.x-sign*111;p.x=h.x+sign*107;
    advance(dt);p.dashFrom=null;
    assert(!h.queued && !h.live && g.returning);
    for(let k=0;k<fps*5;k++)advance(dt);
    assert.equal(g.hp,g.maxHp);
    assert(!g.short && !h.emergedAt);
    assert.equal(e.lootCash,35);
    slams++;
   }
   {
    const {g,h,p}=open();
    p.x=g.x;
    e.keys[sign<0?'KeyA':'KeyD']=true;
    for(let k=0;k<Math.ceil(fps*seconds)&&g.short;k++)tick(1,dt);
    assert(g.returning && !g.short && !h.live,day+' walk '+fps);
    assert.equal(g.hp,g.maxHp);
    walks++;
   }
  }
 }
}
assert.equal(trips,17*rates.length);
assert.equal(counts['defense:trip'],trips);
assert.equal(counts['defense:ground'],steps+slams+walks);
assert.equal(counts['defense:slam'],slams);
assert.equal(counts['generator:pulse'],0,'hatch rewards cannot count as coil kills');
{
 const g=setup(4);
 g.hp=1;g.wave=1;
 e.elapsed=e.time=13;
 advance(1/60);
 for(let k=0;k<360&&!e._finish&&!e.ended;k++)advance(1/60);
 assert(g.hp===0);
 tick(210);
 assert.equal(results.length,1);
 assert.equal(results[0].victory,false);
}
console.log({trips,steps,counters,slams,walks,rates});