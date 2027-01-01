'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight'),{DayRoad:R}=require('./route');

const streets=[6,17,28,34,38,42,49,56];
let count=0,early=0,saved=0,dodges=0,bands=0;
for(const wave of streets)for(const gun of F.gunKeys)for(const frost of [false,true])for(const delay of [-1,24,42]){
 const p=F.create(325),lv=Math.max(3,Math.floor(wave/2));
 p.held=gun;p.wave=wave;p.xp=F.threshold(lv);
 p.guns[gun]=F.make(p,'gun',gun,frost?3:1,'',lv);
 for(const key of F.slotKeys.slice(1))p.wear[key]=F.make(p,key,'',frost?3:1,'',lv);
 if(frost){p.mods.frost=4;p.active=['frost'];}
 const s=D.create(p);
 let flight,start,left,origin,seen=0,armed=0;
 while(s.tick<3600&&s.phase==='battle'){
   const q=D.danger(s);
   let dir=0;
   if(flight){
     assert(q&&q.type==='lid'&&q.band===flight);
     assert.equal(q.ticks,left--);
     assert(q.u>=0&&q.u<1);
     assert.equal(q.lo,origin-116);assert.equal(q.hi,origin+78);
     assert(!q.blocked);
     if(!D.safe(s.p,q)){
       assert.equal(q.side,1);
       if(delay>=0&&s.tick-start>=delay)dir=q.side;
     }
   }
   D.tick(s,dir);
   for(const e of s.events){
     if(e.type==='lift'){
       assert(!flight&&e.z.hatch&&e.z.patrol==='ambush');
       flight=e.h;start=s.tick;origin=s.p.x;left=flight.span;
       assert(flight.from>flight.to&&flight.span>=60);
       assert(Math.abs(flight.to-(flight.low+flight.high)/2)<1e-8);
       bands++;
     }else if(flight&&e.type==='readied')armed++;
     else if(e.type==='impact'&&e.h.type==='lid'){
       assert.equal(e.h,flight);assert.equal(left,0);assert.equal(s.tick-start,flight.span);
       assert(!s.hazards.includes(flight));
       assert.equal(e.miss,s.p.x<flight.low||s.p.x>flight.high);
       if(flight.z.dead)early++;
       if(delay>=0){
         assert(e.miss&&flight.escaped);assert.equal(armed,1);
         dodges++;
       }else{
         assert(!flight.escaped);assert.equal(armed,0);
         if(!e.miss)saved++;
       }
       seen++;
     }
   }
   if(seen)break;
 }
 assert.equal(seen,1);count++;
}
assert.equal(bands,count);
assert(early>0&&saved>0&&dodges===2*count/3);
for(const wave of [6,7,8,9]){
 for(const row of R.groups(R.location(wave),false)){
   for(let j=1;j<row.length;j++)assert(!(row[j].startsWith('worker')&&row[j]===row[j-1]));
 }
}
let falls=0,stagger=0;
for(const gun of ['spas12','crossbow']){
 const p=F.create(325);
 p.wave=6;p.held=gun;p.guns[gun]=F.make(p,'gun',gun,3,'',10);
 const s=D.create(p);
 const waiting=new Map();
 while(s.phase==='battle'&&s.tick<2800){
   D.tick(s);
   const multi=s.events.filter(e=>e.type==='down'&&e.z.scatter);
   if(multi.length>=2){
     const rows=new Set(multi.map(e=>e.z.fallRow));
     assert.equal(rows.size,2);
     if(new Set(multi.map(e=>e.z.fallLength)).size>1)stagger++;
     for(const e of multi){
       const z=e.z;
       assert(z.dead&&z.fallLength>=30&&z.fallLength<=44);
       waiting.set(z,s.tick+Math.round(z.fallLength*.71));
     }
   }
   for(const e of s.events)if(e.type==='touchdown'&&waiting.has(e.z)){
     assert.equal(s.tick,waiting.get(e.z));waiting.delete(e.z);falls++;
   }
 }
}
assert(falls>5&&stagger>2);
console.log({count,early,dodges,saved,falls,stagger});
