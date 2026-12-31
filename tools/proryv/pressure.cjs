'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight'),{DayRoad:R}=require('./route');
const known=['ambush','drive','cover','drum'];
for(let w=1;w<=360;w++){
 const info=R.location(w),modelSet=new Set(R.modelList(info,false)),packs=R.groups(info,false);
 const q=R.incident(info,false);
 assert.equal(R.incident(info,true),null);
 assert.equal(!q,w<6||info.isBoss);
 if(q){
   assert(known.includes(q.scene));assert(q.beat>0&&q.beat<packs.length-1);
   assert.deepEqual(packs[q.beat],q.signature);
   assert.equal(R.formation(info,q.beat,false).scene,q.scene);
   for(const name of q.signature)assert(R.byID[name]&&modelSet.has(name));
   if(info.pursuit)assert(packs.flat().includes(info.pursuit.leader));
 }
}
for(const key of F.gunKeys){
 const p=F.create(),g=F.guns[key];
 p.guns[key]=F.make(p,'gun',key,1,'',4);p.held=key;
 p.wave=30;p.mods.echo=1;p.active=['echo'];const s=D.create(p);
 let primary=0,repeat=0,precise=0,streak=0,target=null;
 while(s.phase==='battle'&&s.tick<1350){
   const round=s.p.reload===1?0:s.p.round;
   D.tick(s);
   for(const e of s.events){
     if(e.type!=='shot')continue;
     if(e.again){repeat++;assert(!e.precise);continue;}
     primary++;
     if(g.chain){
       if(key==='ak47'){
         if(round%3===0){target=e.z;streak=1;}
         else if(target===e.z)streak++;
         else streak=0;
       }else{
         streak=e.z===target?streak+1:1;
         target=e.z;
       }
       assert.equal(e.precise,streak===g.chain);
       if(e.precise){target=null;streak=0;}
     }else assert(!e.precise);
     if(e.precise)precise++;
   }
 }
 assert.equal(precise,s.special.precision||0);
 assert.equal(primary+repeat,s.shots);
 assert.equal(!!g.chain,precise>0);
 assert(repeat>0);
 assert.deepEqual(F.normalize(p).report,p.report);
 console.log(key,{primary,repeat,precise});
}
function run(active){
 const p=F.create(325),s=D.create(p);
 let last=0,wait=0,tease=0,hurts=0,ready=0,volumes=0,damage=0,misses=0,barrels=0;
 const tracked=new Map(),types=new Set();
 while(p.wave<=60&&s.tick<137000){
   const a=p.queue[0];
   if(a&&a.id!==last){last=a.id;wait=s.tick+81;}
   if(a&&s.tick>=wait&&s.phase!=='fall')D.change(s,F.advice(p,a,s.cfg),a.id);
   if(D.canRetry(s)&&p.sweeps>0&&s.tick-s.stageAt>55)D.retry(s);
   const d=D.danger(s);
   tease=d&&!D.safe(s.p,d)?tease+1:0;
   D.tick(s,active&&d&&tease>15?d.side:0);
   if(s.boss||s.farming)continue;
   for(const e of s.events){
     if(e.type==='wound')hurts++;
     if(e.type==='readied')ready++;
     if(e.type==='roll'){
       const h=e.h;
       assert(h.z.hatch&&h.z.rise===h.span&&h.left>60&&h.to>h.low&&h.to<h.high);
       tracked.set(h.to,s.tick);
     }
     if(e.type==='fuel'){
       assert(tracked.has(e.x));assert.equal(s.tick-tracked.get(e.x),86);
       tracked.delete(e.x);
       if(e.miss)misses++;
       barrels++;damage+=e.amount;
     }
   }
   for(const z of s.zombies)if(z.patrol&&!z.tracked){
     z.tracked=true;volumes++;types.add(z.patrol);
   }
 }
 assert(p.wave>60);assert(volumes>=44);assert.equal(types.size,4);assert(!tracked.size);
 assert(barrels>=11&&damage>1000);
 return {active,hurts,ready,volumes,barrels,misses,damage};
}
const base=run(false),steer=run(true);
console.log({base,steer});
assert(!base.ready&&steer.ready>0);
assert(steer.hurts<base.hurts&&steer.misses>base.misses&&steer.misses>=9);
