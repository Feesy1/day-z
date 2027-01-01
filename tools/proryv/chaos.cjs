'use strict';
const assert=require('node:assert/strict');
const {Breakthrough:D}=require('./fight.js'),{DayForge:F}=require('./items.js');
const {decide}=require('./playtest.cjs');
const upTo=(profile)=>[...Object.values(profile.guns),...Object.values(profile.wear),...profile.queue];
let actions=0,loads=0,moved=0,caches=0,allFalls=0,swaps=0,stations=0,hits=0;
const tryGun=new Set(),tryMod=new Set();
for(const seed of [13,325,42,741,883,993,969,1850]){
 let r=seed;
 const pick=n=>Math.floor((r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296*n);
 const one=a=>a[pick(a.length)];
 let p=F.create(seed),s=D.create(p),dir=0,mode=one(['ram','bow','tempo','uzi','scatter']);
 const action=(a,b,c)=>{const d=D.change(s,a,b,c);if(d)actions++;if(d?.swapped)swaps++;return d;};
 const verify=()=>{
   const all=upTo(p),ids=new Set(all.map(a=>a.id));
   assert(p.guns[p.held]&&s.p.gun===p.held&&p.queue.length<=8);
   assert.equal(ids.size,all.length);
   for(const a of all){assert(a.id<=p.id);assert(a.level>=1&&a.rare>=0&&a.rare<=3);}
   assert(s.p.hp>=0&&s.p.hp<=s.cfg.max);assert(Number.isFinite(s.p.x));
   assert.deepEqual(F.config(p),s.cfg);
   assert.equal(new Set(p.active).size,p.active.length);
   assert(p.active.length<=F.sockets(p)&&p.active.every(k=>F.rank(p,k)));
   assert.deepEqual(F.normalize(JSON.parse(JSON.stringify(p))),p);
   tryGun.add(p.held);p.active.forEach(k=>tryMod.add(k));
 };
 for(let i=1;i<=91200;i++){
   if(i%37===0)dir=pick(6)?0:pick(2)?-1:1;
   if(i%143===0){
     if(p.queue.length&&pick(5)!==0){
       if(pick(7)<3){
         const a=one(p.queue);
         if(action(pick(2)?'equip':'extract',a.id)){
           assert.equal(action('extract',a.id),undefined);
         }
       }else decide(s,mode,true);
     }
     if(pick(23)===0)action('gun',one(Object.keys(p.guns)));
     if(pick(37)===0)action('strip',one(Object.keys(p.guns)));
     if(pick(49)===0)action('remove',one(Object.keys(p.wear)));
     if(pick(13)===0)action('tidy');
     if(pick(9)===0)action('fit',one(Object.keys(p.mods)),pick(3));
     if(pick(5)===0)action('reserve');
     if(pick(48)===0)p.auto=!p.auto;
     if(pick(38)===0)mode=one(['ram','bow','tempo','uzi','scatter']);
     verify();
   }
   if(i%7217===0){
     verify();let past=p;
     p=F.normalize(JSON.parse(JSON.stringify(p)));
     const now=1700000000000+loads*100000000;p.last=now-pick(14400)*1000;
     F.away(p,now);assert(!F.away(p,now));s=D.create(p);loads++;verify();
     assert.equal(p.wave,past.wave);
   }
   if(D.canRetry(s)&&s.tick-s.stageAt>210&&pick(93)===0){assert(D.retry(s));assert(!D.retry(s));}
   D.tick(s,dir);if(dir)moved++;
   for(const e of s.events){
     if(e.type==='loot'&&e.kind==='cache')caches++;
     if(e.type==='wound')hits++;
     if(e.type==='begin'||e.type==='lost'||e.type==='won')verify();
   }
 }
 verify();allFalls+=p.allFalls;stations+=p.wave-1;
}
assert.equal(tryGun.size,F.gunKeys.length);assert.equal(tryMod.size,9);
console.log('random sessions OK',JSON.stringify({actions,loads,moved,caches,allFalls,swaps,stations,hits}));
