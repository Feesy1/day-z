'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight'),{DayRoad:R}=require('./route');
const clone=p=>F.normalize(JSON.parse(JSON.stringify(p)));
for(let w=5;w<=360;w+=5)for(let k=0;k<6;k++){
  assert.equal(R.groups(R.location(w),true,k).flat().length,8);
}
let pickups=0,drops=0,recovered=0;
for(const cut of [1,2,3,4,5,6,7]){
 let p=F.create(325);
 Object.assign(p,{wave:5,draws:8,record:4,blocked:5,losses:1,clue:5,assist:false});
 let s=D.create(p),total=0,caches=0,stops=0,saved=false;
 for(;stops<4&&s.tick<28000;){
   const f=s.farming;
   D.tick(s);
   if(f)for(const e of s.events){
     if(e.type==='down')total++;
     if(e.type==='loot'&&e.kind==='cache')caches++;
   }
   if(s.farming&&s.phase==='battle'){
     assert.equal(p.cacheKills,total%8);
     assert.equal(caches,Math.floor(total/8));
     if(s.stageKills>=cut){
       const carry=p.cacheKills;
       assert(D.retry(s));stops++;
       for(let i=0;i<38;i++)D.tick(s);
       assert(s.boss);
       const loaded=clone(p);
       assert.equal(loaded.cacheKills,carry);
       assert.equal(loaded.sweeps,caches);
       if(loaded.cacheKills)recovered++;
       s=D.create(loaded);p=s.book;
     }
   }
   if(p.wave>5)break;
 }
 assert.equal(stops,4,'a weak pistol still loses at the gate');
 drops+=total;pickups+=caches;
}
const p=F.create(48);Object.assign(p,{xp:F.threshold(22),wave:5,record:4,draws:9,blocked:5,losses:1,cacheKills:6,clue:5,held:'ak47'});
p.guns.ak47=F.make(p,'gun','ak47',3,'',35);p.mods.pierce=7;p.active=['pierce'];
const s=D.create(p);
assert(D.retry(s));
for(let t=0;t<2700&&p.wave===5;t++)D.tick(s);
assert.equal(p.wave,6);assert.equal(p.cacheKills,0);assert.equal(p.sweeps,0);
assert.deepEqual(clone(p),p);
console.log('PASS', {drops,pickups,recovered,reset:p.cacheKills});
