'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight');
const clone=p=>F.normalize(JSON.parse(JSON.stringify(p)));
const seeds=[325,6811,518,1141,811,17,4096,109,941,881,104,8873,55,9178,143,127];
let won=0,announced=0,pass=0,span=0,protectedGear=0;
for(const seed of seeds){
 const p=F.create(seed),s=D.create(p);
 const starter=JSON.stringify(p.guns);
 let returning=false,prior=0;
 for(;s.tick<60*1100&&p.wave<26;){
    const was=s.farming&&s.phase==='walk'&&!!s.returnAt,retained={...p.wear},active=p.active.slice();
    D.tick(s);span++;
    if(s.probe?.q)assert.notEqual(s.probe.q.book,p);
    if(p.active.length!==active.length)assert(p.active.length>active.length);
    for(let i=0;i<active.length;i++)assert.equal(active[i],p.active[i]);
    for(const k in retained){assert.equal(p.wear[k],retained[k]);protectedGear++;}
    for(const e of s.events){
      if(e.type==='ready'){
        assert(s.farming&&p.blocked);assert.equal(s.phase,'walk');
        assert.equal(s.returnAt-s.tick,134);
        assert.equal(s.probe.q,null);
        assert.equal(p.wave,p.blocked);
        assert.deepEqual(clone(p),p);
        assert.equal(JSON.stringify(p.guns),starter);announced++;
      }
      if(e.type==='begin'&&e.boss){returning=was;prior=p.wave;}
      if(e.type==='lost'&&e.outcome.boss&&returning)assert.fail('predicted win failed: '+seed+' wave '+p.wave);
      if(e.type==='won'&&e.outcome.boss){
        assert(p.wave===prior+1);
        assert.equal(p.blocked,0);if(returning)won++;
      }
      if(e.type==='loot'&&e.auto?.worn)assert(p.wear[e.auto.worn]&&!retained[e.auto.worn]);
    }
 }
 assert.equal(JSON.stringify(p.guns),starter);
 assert.equal(p.held,'pistol');assert(p.record>=10);pass++;
}
const base=F.create(325),s=D.create(base);
while(!s.returnAt&&s.tick<15000)D.tick(s);
assert(s.returnAt);const wave=base.wave;
assert(D.defer(s));assert(!D.defer(s));assert.equal(base.hold,wave);
const held=D.create(clone(base));
for(let t=0;t<4000;t++)D.tick(held);
assert.equal(held.book.wave,wave);assert(held.farming&&!held.returnAt);assert(D.retry(held));
for(let t=0;t<40;t++)D.tick(held);
assert.equal(held.book.hold,0);assert(held.boss);
const off=F.create(17);off.assist=false;
const manual=D.create(off);
for(let t=0;t<13000;t++)D.tick(manual);
assert(off.blocked===5&&off.sweeps>0);
assert(!manual.returnAt&&!manual.probe);
assert(!off.active.length&&!Object.keys(off.wear).length);
let old=F.create(10);delete old.assist;delete old.hold;old.auto=false;
assert(!clone(old).assist&&!clone(old).hold);old.auto=true;assert(clone(old).assist);
console.log('PASS', {pass,won,announced,span,protectedGear,hold:wave});
