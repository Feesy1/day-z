'use strict';
// A single uninterrupted lane from the first shot to the shield. Rendering
// may skip ticks, while world-space positions and all impacts remain fixed.
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight');
function pier(control){
 const s=D.create(F.create(325)),started=new Set(),landed=new Set(),passes=new Map();
 let wind=0,steps=0,elbows=0,launch=0,lastAction=-1,maxGap=0,close=0,braces=0,grabs=0;
 for(;s.book.wave<5&&s.tick<5000;){
   const prev=s.phase,dir=control(s.tick);
   D.tick(s,dir);
   for(const z of s.zombies){
     if(z.pass&&!z.pass.dead&&!z.dead){
       const gap=z.x-z.pass.x,prev=passes.get(z);
       assert.equal(z.depth,1);assert.equal(z.pass.depth,-1);
       if(prev>0&&gap<=0)steps++;
       if(prev<0&&gap>0)assert(z.kick>0||z.pass.kick>0,'Reversed pass without impact');
       passes.set(z,gap);
     }
     if(z.grab)grabs++;
     if(!z.dead&&z.attack)wind++;
   }
   for(const e of s.events){
     if(e.type==='shot'){
       if(e.press){
         assert.equal(dir,1);
         assert(!e.z.def.boss&&!e.z.zone);
         assert(e.z.x-s.p.x<161);
         elbows++;
       }
       if(e.z.x-s.p.x<220)close++;
     }
     if(e.type==='wind'&&e.brace)braces++;
     if(e.type==='down'){
       assert(!started.has(e.z));
       started.add(e.z);
       assert(e.z.fallLength>=30&&e.z.fallLength<=44);
       if(e.z.ramPower||e.z.loft>10)launch++;
       if(lastAction>=0&&prev==='battle')maxGap=Math.max(maxGap,s.tick-lastAction);
       lastAction=s.tick;
     }
     if(e.type==='touchdown'){
       assert(started.has(e.z)&&!landed.has(e.z));
       assert(e.z.dead&&e.z.fall>=20&&e.z.fall<37);
       landed.add(e.z);
     }
   }
 }
 assert.equal(s.book.wave,5);assert(!s.falls);
 assert(started.size>=40&&landed.size>=started.size-2);
 assert(steps>0&&close>5&&grabs>0&&wind>120);
 return {hp:s.p.hp,steps,elbows,launch,maxGap,close,braces,ticks:s.tick};
}
const auto=pier(()=>0),advance=pier(()=>1),timed=pier(t=>t%117<48?1:0);
assert(!auto.elbows&&auto.braces>0);
assert(advance.elbows>0&&advance.launch>0);
assert(advance.ticks<auto.ticks&&timed.ticks<auto.ticks);
console.log({auto,advance,timed});
