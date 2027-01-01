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

// An early retreat during a magazine change opens a real gap between
// the claw and the left edge of the player. No band or iframe is involved.
function underClaw(){
 const b=F.create(325);
 Object.assign(b,{wave:16,record:15,draws:32,xp:F.threshold(4),held:'pistol'});
 for(const key of F.slotKeys.slice(1))b.wear[key]=F.make(b,key,'',2,'',4);
 b.guns.pistol=F.make(b,'gun','pistol',1,'',4);
 const s=D.create(b);
 let swipe=0,evaded=0;
 for(let i=0;i<1000&&s.phase==='battle';i++){
    D.tick(s);
    for(const e of s.events){
       if(e.type==='cut'&&e.z.id==='leaper'&&s.p.reload>0)swipe=s.tick;
       if(e.type==='slip'&&e.z.id==='leaper'&&swipe&&s.tick-swipe<17){
          assert(s.p.reload>0);
          assert(e.z.x-s.p.x>122);
          assert(!s.events.some(a=>a.type==='wound'&&a.z===e.z));
          evaded++;
       }
    }
 }
 assert(evaded>0);
}
underClaw();

// Confirm that the instruction points at an actual attack and does not
// grant armor, a free counter or a special pause to a passive player.
function atTheLine(delay,seed=325,gloves=false,hold=45) {
 const b=F.create(seed),s=D.create(b);
 let cue=0,who=null,hit=0,kick=0,retaliation=0,miss=0,amount=0;
 for(let t=0;t<560&&b.wave===1;t++){
   if(gloves&&t===225&&b.queue.length)D.change(s,'equip',b.queue[0].id);
   const foe=D.firstSwing(s);
   if(foe&&!cue){
     cue=s.tick;who=foe;
     assert(!who.zone&&!who.used&&who.attack>0);
     assert(s.p.brace>s.tick);
   }
   const held=delay===-1?s.tick>=295:cue>0&&s.tick>=cue+delay;
   D.tick(s,(held&&s.tick<(delay===-1?295:cue+delay)+hold)?-1:0);
   for(const e of s.events){
     if(e.z===who&&e.type==='wound')hit++;
     if(e.z===who&&e.type==='slip'&&!e.natural)miss++;
     if(e.z===who&&e.type==='boot')kick++;
     if(e.type==='counter'&&(e.z===who||delay<0)){assert(miss===1);retaliation++;amount=e.amount;}
   }
 }
 if(delay>=0){assert(cue>0);assert(who);}assert(!D.firstSwing(s));
 return {cue,hit,kick,miss,retaliation,amount,hp:s.p.hp};
}
const passive=atTheLine(Infinity);
assert.equal(passive.hit,1);assert.equal(passive.retaliation,0);
for(const [seed,gloves] of [[325,false],[291,true],[941,false]]) {
 for(let delay=0;delay<=26;delay++){
   const a=atTheLine(delay,seed,gloves);
   assert.equal(a.hit,0);assert.equal(a.retaliation,1);
   assert.equal(a.miss,1);assert(a.amount>0);
   assert(a.hp>passive.hp);
 }
}
for(const delay of [-1,28,32,39,50]){
 const r=atTheLine(delay);
 assert.equal(r.retaliation,0);if(delay>0)assert.equal(r.hit,1);
}
assert.equal(atTheLine(2,325,false,1).retaliation,0);
console.log('PASS first-wave contact and 81 deliberate countershots',passive);
