'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight');

function setup(wave,model,freeze){
 const p=F.create(325),lv=Math.ceil(.42*wave);
 if(wave>1){
   Object.assign(p,{wave,record:wave-1,draws:wave*2,xp:F.threshold(lv),held:model});
   for(const key of F.slotKeys.slice(1))p.wear[key]=F.make(p,key,'',2,'',lv);
   p.guns[model]=F.make(p,'gun',model,2,'',lv);
 }
 if(freeze){p.mods.frost=3;p.active=['frost'];}
 return D.create(p);
}

let trials=0,casts=0,hit=0,clean=0,dragged=0,late=0;
function duel(wave,gun,delay,hold,freeze=false){
 const s=setup(wave,gun,freeze),b=s.boss;
 const kind=wave===15?'hook':'slab',mark=wave===15?-1:1;
 let first=0,issued=false,band,dir=0,lo=0,hi=0,commit=0,answered=0,shots=0,escape=false,wounds=0;
 let locked=false,begin=0,span=0,step=0,furthest=0;
 while(s.phase==='battle'&&s.tick<1100){
   const q=D.danger(s);
   if(q&&q.type===kind&&!commit){
     if(!first){
       first=s.tick;band=q.band;lo=q.lo;hi=q.hi;assert.equal(q.side,mark);
       assert.equal(q.who,b);assert(q.ticks>=39);
       wounds=s.wounds;
     }
     assert.equal(q.band,band);assert.equal(q.lo,lo);assert.equal(q.hi,hi);assert(q.ticks>=1);
     if(!issued&&s.tick-first>=delay){
       D.press(s,mark);issued=s.tick;dir=mark;assert(s.tap);
     }
   }
   const x=s.p.x;
   D.tick(s,issued&&s.tick-issued<hold?dir:0);
   if(s.p.hooked){
     assert(wave===15&&s.p.hooked.z===b&&s.wounds>wounds);
     if(!locked){locked=true;begin=s.p.hooked.from;span=s.p.hooked.span;}
     else {step++;assert(s.p.x-x>=-1e-6&&s.p.x-x<13.2);}
     furthest=Math.max(furthest,s.p.x-begin);
     assert(b.x-s.p.x>100);
   }
   for(const e of s.events){
     if(e.type==='cast'&&e.h.type==='slab'){
       assert.equal(e.h.band,band);assert.equal(e.h.z,b);
       assert.equal(e.h.low,lo);assert.equal(e.h.high,hi);casts++;
     }
     if(e.type==='snag'||e.type==='impact'&&e.h.type==='slab'){
       assert(!commit);commit=s.tick;
       assert.equal(e.miss,s.p.x<lo||s.p.x>hi);
       escape=e.miss;
       if(e.miss){assert.equal(s.wounds,wounds);clean++;}
       else {assert.equal(s.wounds,wounds+1);hit++;}
     }
     if(e.type==='readied'&&e.side===mark)answered++;
     if(e.type==='counter')shots++;
   }
   if(commit&&s.tick-commit>44)break;
 }
 assert(first&&commit);
 assert(!s.tap,'one signal lasted beyond its attack');
 if(delay===Infinity){
   assert(!answered&&!shots&&!s.manual);
   if(locked){
     assert.equal(step,span);
     assert(furthest>60&&furthest<=159);
     assert(!s.p.hooked);dragged++;
   }
 }else if(delay<=22){
   assert(escape&&answered===1&&!locked,JSON.stringify({wave,gun,delay,hold,freeze,escape,answered}));
   assert(s.manual>0&&s.manual<68);
 }else if(!escape)late++;
 trials++;
 return [escape,s.wounds,locked];
}
for(const w of [10,15])for(const gun of F.gunKeys)for(const cold of [false,true]){
 duel(w,gun,Infinity,0,cold);
 for(const delay of [0,11,22]){
   const instant=duel(w,gun,delay,0,cold);
   assert.deepEqual(duel(w,gun,delay,6,cold),instant);
 }
 duel(w,gun,w===15?51:76,0,cold);
}
assert(dragged>=5&&clean>100&&hit>=10&&casts>20&&late>0);

function first(held=0,stop=0){
 const s=setup(1,'pistol');
 let old=0,tapped=0;
 while(s.tick<370){
   if(!tapped&&D.firstSwing(s)){
     tapped=s.tick;old=s.p.x;D.press(s,-1);
     if(stop===1)D.press(s,0);
   }
   D.tick(s,tapped&&stop===2?1:tapped&&s.tick-tapped<held?-1:0);
 }
 assert(tapped>0&&old>0&&!s.tap);
 return [s.p.hp,s.special.counter||0,s.manual];
}
const instant=first();
assert.deepEqual(instant,first(7));
assert.equal(instant[1],1);
assert.deepEqual(first(0,1).slice(1),[0,0]);assert.equal(first(0,2)[1],0);
console.log({trials,casts,hit,clean,dragged,late,instant});
