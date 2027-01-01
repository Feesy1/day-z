// Play starts on the road with the starter pistol. The shop, drops, trophies
// and radio remain independent paths, all using the same profile.
'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight'),{ZRadio:G}=require('./radio');
const restore=p=>F.normalize(JSON.parse(JSON.stringify(p)));
const eq=(a,b)=>assert.deepEqual(a,b);
let checks=0;
const fresh=F.create(325);
eq(Object.keys(fresh.guns),['pistol']);
eq(F.wallet(fresh),0);eq(F.nextGun(fresh).model,'uzi');
eq(F.catalogue.map(a=>a.model).slice().sort(),F.gunKeys.slice().sort());
for(const {model:id,price,found} of F.catalogue){
 const p=F.create(315);
 p.target=id;
 if(id==='pistol'){p.held='uzi';p.guns.uzi=F.make(p,'gun','uzi',1);delete p.guns.pistol;}
 p.parts=price-1;p.xp=F.threshold(12);p.armory=21;
 const s=D.create(p),before=JSON.stringify(p);
 const a=F.stock(p,id);
 assert(!a.drop&&!a.owned&&a.price===price&&found>0);
 eq(a.item.level,21);
 for(let i=0;i<32;i++)F.catalogue.forEach(b=>F.stock(p,b.model));
 assert(!D.change(s,'buy',id));eq(JSON.stringify(p),before);
 p.kills++;
 const smith=F.shopLevel(p),random=p.seed,amount=p.parts;
 const result=D.change(s,'buy',id);assert(result&&result.swapped);
 const item=p.guns[id];eq(p.held,id);eq(s.cfg.gun,id);eq(s.p.gun,id);
 eq(item.level,a.item.level);eq(item.rare,a.item.rare);eq(p.target,'');
 eq(p.spent,price);eq(F.wallet(p),0);eq(F.shopLevel(p),smith);
 eq(p.parts,amount);eq(p.seed,random);eq(p.draws,0);
 const bought=JSON.stringify(p);
 assert(!D.change(s,'buy',id));eq(JSON.stringify(p),bought);
 const resumed=restore(p);eq(resumed.held,id);eq(resumed.spent,price);eq(F.wallet(resumed),0);
 eq(F.stock(resumed,id).owned,true);
 assert(!F.dismantle(p,id));
 checks++;
}
for(const id of ['toString','constructor','__proto__',null,7,['uzi'],'']){
 const p=F.create();p.parts=999;
 assert(!F.stock(p,id));assert(!F.order(p,id));
 eq(F.wallet(p),999);eq(restore({...p,target:id}).target,'');
}
const old=F.create(42);
old.wave=15;old.record=14;old.kills=127;old.parts=83;old.mods={ram:3,fuse:7,mark:3};
old.guns.ak47=F.make(old,'gun','ak47',2,'ram',3);old.held='ak47';
old.active=['ram','fuse'];old.other={role:'boss',held:'pistol',active:['mark']};
delete old.spent;delete old.target;
const oldCopy=restore(old);eq(oldCopy.other,old.other);eq(oldCopy.active,old.active);
eq(oldCopy.held,'ak47');eq(F.wallet(oldCopy),210);
const goal=restore({...old,target:'crossbow'});eq(F.nextGun(goal).model,'crossbow');
eq(restore({...old,target:'ak47'}).target,'');
eq(restore({...old,spent:3e9}).spent,210);
eq(restore({...old,spent:-1000}).spent,0);
eq(F.wallet(F.normalize({...old,spent:Infinity})),210);
const alt=JSON.stringify(goal.other),id=goal.id;
assert(F.order(goal,'crossbow'));eq(F.wallet(goal),56);eq(goal.id,id+1);eq(JSON.stringify(goal.other),alt);
eq(restore(goal).other,goal.other);eq(restore(goal).spent,154);
const queued=F.create();queued.parts=211;queued.target='spas12';
const prize=F.make(queued,'gun','spas12',3,'rush',2);
queued.queue.push(prize);queued.armory=18;
eq(F.stock(queued,'spas12').item.level,18);assert(F.stock(queued,'spas12').drop);
assert(!F.order(queued,'spas12'));eq(F.wallet(queued),211);
assert(F.take(queued,prize.id,'equip'));eq(queued.target,'');eq(queued.held,'spas12');eq(queued.guns.spas12.level,18);
// An unavailable shop item is not granted by a field drop. A model the
// player bought early is eligible for duplicates in the field.
const draws=F.create();
draws.auto=false;
const start=[];
for(let n=0;n<11;n++){
 const a=F.award(draws,'field').item;start.push(a);draws.queue.length=0;
}
eq(start[0].slot,'gloves');eq(start[1].mod,'ram');eq(start[4].mod,'fuse');
assert(!start.some(a=>a.model==='ak47'));
const seen=new Set();
for(let wave=1;wave<=Math.max(...F.catalogue.map(g=>g.found))+4;wave++){
 draws.wave=wave;
 for(let i=0;i<220;i++){
   const a=F.award(draws,'field').item;draws.queue.length=0;
   if(a.slot!=='gun')continue;
   assert(wave>=F.rack[a.model].found);seen.add(a.model);
 }
}
eq([...seen].sort(),F.gunKeys.slice().sort());
const saved=F.create();saved.parts=204;
const r=D.create(saved);r.p.round=3;r.p.reload=27;
const oldReload=r.p.reload/r.cfg.reload;
assert(D.change(r,'buy','ak47'));assert(r.p.reload>0);
assert(r.p.reload/r.cfg.reload>=oldReload-.001);eq(r.p.round,r.cfg.def.mag);
assert(D.change(r,'gun','pistol'));assert(r.p.reload>0);
const pinned=restore({...saved,target:'crossbow'});
eq(F.nextGun(pinned).model,'crossbow');eq(F.wallet(pinned),120);
const tried=F.create();tried.record=3;tried.wave=4;tried.kills=21;
const expected=G.preview(tried,'gun'),base=G.basic(tried,expected);
assert(expected.after>=base);eq(expected.rare,2);
assert(G.claim(tried,1,'gun'));assert(!G.claim(tried,1,'gun'));
eq(F.config(tried).rate,expected.after);eq(F.wallet(tried),21);
assert(F.order(tried,'uzi'));assert(tried.guns.uzi.level>=expected.item.level);
eq(tried.held,'uzi');eq(F.wallet(restore(tried)),7);
console.log('PASS armoury ·',checks,'weapons, rewards, early drops, prices, reload, old saves, queued items and radio');

// A stronger weapon can be several cards down when a passive run first
// stalls. Browsing a hint must neither consume loot nor equip anything.
{
 const idle=F.create(325),s=D.create(idle);
 while(s.tick<32400&&idle.wave<=15)D.tick(s);
 // Check the idle wall at nine minutes, then wait for the next observed
 // cache tick. Optional road encounters change arrival times by a few seconds.
 if(!s.farming||idle.wave!==15)throw Error('Missing idle rematch');
 while(s.tick<33000&&s.farming&&idle.wave===15&&(idle.sweeps<25||s.phase!=='battle'))D.tick(s);
 assert.equal(idle.wave,15);assert(s.farming&&idle.blocked===15);
 const a=idle.queue.findIndex(g=>g.model==='pistol'&&g.level===15);
 assert(a>=0);
 idle.queue.push(...idle.queue.splice(a,1));
 const before=JSON.stringify(idle);
 const plan=F.rematchFind(idle,F.rematch(idle));assert(plan);
 assert.equal(JSON.stringify(idle),before);
 assert.equal(plan.gun,'pistol');assert(plan.after>plan.before*1.25);
 assert.equal(F.rematchFind({...idle,sweeps:1}),null);
 assert.equal(F.rematchFind({...idle,hold:idle.wave}),null);
 assert.equal(F.rematchFind({...idle,blocked:0}),null);
 function replay(accept){
   const b=restore(idle),run=D.create(b);D.tick(run);
   if(accept){
     const idx=b.queue.findIndex(g=>g.id===plan.id);assert(idx>0);
     b.queue.unshift(...b.queue.splice(idx,1));
     assert(D.change(run,'equip',plan.id));assert.equal(F.test(b,F.config(b),plan.scene),plan.after);
   }
   assert(D.retry(run));
   for(let i=0;i<2000;i++){
     D.tick(run);
     const o=run.events.find(e=>(e.type==='lost'||e.type==='won')&&e.outcome.boss);
     if(o)return o.outcome;
   }
   throw new Error('rematch timed out');
 }
 const defeat=replay(false),retry=replay(true);
 assert.equal(defeat.reason,'health');assert.equal(retry.reason,'clear');
 assert.equal(JSON.stringify(idle),before);
 const second=restore(idle);
 second.guns.uzi=F.make(second,'gun','uzi',1,'',1);
 second.other={held:'uzi',role:'boss',active:['ram','pierce']};
 second.queue=second.queue.filter(a=>a.model!=='uzi');
 assert.equal(F.rematchFind(second),null,'No suggestion aimed at a different kit');
 console.log('PASS rematch without & with suggested card',defeat.damage,retry.damage,plan.before,plan.after);
}
