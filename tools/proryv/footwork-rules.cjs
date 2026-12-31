'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight');

function opener(input){
 const s=D.create(F.create(325));
 let cut=null,missed=0,reply=0,hit=0,kick=0,first=false,escaped=false;
 for(let t=1;t<=204;t++){
   D.tick(s,input(t));
   for(const e of s.events){
     if(e.type==='cut'){
       assert(!cut);assert(!e.z.zone&&e.z.attack&&!e.z.used);
       cut={start:t,x:s.p.x,target:e.z};
     }
     if(e.type==='slip'){
       assert(cut&&cut.target===e.z);assert(!e.z.dead||e.z.hitAt===t);
       assert.equal(e.z.id,'runner');assert(e.z.used);
       assert(cut.x-s.p.x>18);
       assert(!s.events.some(a=>a.type==='wound'&&a.z===e.z));
       escaped=true;first=!e.natural;missed++;
     }
     if(e.type==='readied')assert(first&&escaped);
     if(e.type==='counter'){
       assert(first&&escaped);assert(e.victims.length>=2);
       assert(e.amount>0);reply++;
     }
     if(e.type==='wound')hit++;
     if(e.type==='boot')kick++;
   }
 }
 assert(!s.p.cut);
 return {missed,reply,hit,kick,kills:s.kills,hp:s.p.hp};
}
const auto=opener(()=>0);
assert.equal(auto.missed,1);assert.equal(auto.reply,0);
for(let start=144;start<=157;start++){
 const r=opener(t=>t>=start&&t<=start+5?-1:0);
 assert.equal(r.reply,1);assert.equal(r.missed,1);assert.equal(r.hit,0);
 assert(r.kills>=4);
}
const late=opener(t=>t>162?-1:0);
assert.equal(late.reply,0);
const cancelled=opener(t=>t>=154&&t<169?1:0);
assert.equal(cancelled.reply,0);assert(cancelled.hit);
console.log('PASS footwork',auto,late,cancelled);
