'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight'),{ZRadio:G}=require('./radio');
const restore=p=>F.normalize(JSON.parse(JSON.stringify(p)));
let takes=0,misses=0,bonus=0,kept=0,noLoot=0;
function start(wave,model='ak47',seed=325){
 const p=F.create(seed),level=3+Math.floor(wave*.32);
 Object.assign(p,{wave,record:wave-1,draws:wave*2,xp:F.threshold(level),held:model});
 for(const key of F.slotKeys.slice(1))p.wear[key]=F.make(p,key,'',2,'',level);
 p.guns[model]=F.make(p,'gun',model,2,'',level);
 return p;
}
for(let n=1;n<=270;n++){
 const p=start(n*5-1);p.beaconWave=n*5-3;p.boosts=1;p.relayed=n-1;
 const marks=G.marks(p),initial=JSON.stringify(p);
 for(const kind of G.kinds){
   const natural=1+marks.filter(m=>m===kind).length;
   const a=G.preview(p,kind);
   assert.equal(a.rare,Math.min(3,natural+1));
   assert.equal(a.boosted,natural!==3);
   const other=restore(p);assert.deepEqual(G.preview(other,kind),a);
   const saved=JSON.stringify(other);assert(!G.claim(other,n+1,kind));assert.equal(JSON.stringify(other),saved);
   const result=G.claim(other,n,kind);
   assert(result);assert.equal(result.boosted,a.boosted);assert.equal(other.boosts,natural===3?1:0);
   if(other.boosts)kept++;else bonus++;
   const next=JSON.stringify(other);
   assert(!G.claim(other,n,kind));assert.equal(JSON.stringify(other),next);
   assert.deepEqual(restore(other),other);
 }
 assert.equal(JSON.stringify(p),initial);
}
for(let w=2;w<182;w+=5)for(let model of F.gunKeys){
 const p=start(w,model);
 let base=D.create(p);
 if(!base.beacon){assert.equal(D.create(restore(p)).beacon,null);continue;}
 for(const direction of [0,1,-1]){
   const s=D.create(restore(p)),b=s.beacon;let collected=0,burst=0;
   assert(b);assert.equal(s.book.boosts,0);
   assert(!D.create({...restore(p),boosts:3}).beacon);
   for(let j=0;j<390&&s.phase==='battle';j++){
     const x=s.p.x;D.tick(s,j>=24&&s.beacon?direction*b.side:0);
     for(const e of s.events){
       if(e.type==='beacon'){
         assert(Math.abs(s.p.x-b.x)<=b.reach);
         collected++;const saved=restore(s.book);
         assert.equal(saved.boosts,1);assert.equal(saved.beaconWave,w);
         assert(!D.create(saved).beacon);
         assert.equal(s.book.relayed,p.relayed);
         if(!G.available(p))noLoot++;
       }else if(e.type==='pulse'){burst++;assert(e.nodes.length&&e.nodes.length<=3);assert(e.amount>0);}
     }
   }
   assert(!s.beacon);assert(!s.pulse);
   if(direction===1){
     assert.equal(collected,1,'wave '+w+' '+model+' side '+b.side);
     assert.equal(burst,1);takes++;
   }else{
     assert.equal(collected,0);assert.equal(burst,0);assert.equal(s.book.boosts,0);misses++;
   }
 }
}
assert.equal(restore({...start(7),beaconWave:12,boosts:7}).boosts,0);
assert.equal(restore({...start(7),beaconWave:7,boosts:7}).boosts,2);
assert.equal(restore({...start(20),beaconWave:17,boosts:400}).boosts,3);
assert.equal(restore({...start(27),beaconWave:13,boosts:1}).boosts,0);
console.log('PASS', {takes,misses,bonus,kept,noLoot});
