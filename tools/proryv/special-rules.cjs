'use strict';
// Combat rules exercised without painting. The range uses the same trigger as the road.
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight');
function lane(id,trait=''){
 const p=F.create(92);p.held=id;p.guns[id]=F.make(p,'gun',id,1,'',9);
 if(trait){p.mods[trait]=4;p.active=[trait];}
 return D.rangeState(F.config(p),3);
}
const step=(s,n)=>{while(n-->0)D.rangeTick(s)};
const shot=s=>s.events.find(e=>e.type==='shot'&&!e.again);
{
 const s=lane('minigun'),a=[];
 while(a.length<74&&s.tick<500){
   step(s,1);if(shot(s))a.push(s.tick);
 }
 assert.equal(a.length,74);
 assert.deepEqual(a.slice(1,14).map((t,j)=>t-a[j]),[8,8,8,7,7,7,6,6,6,5,5,5,4]);
 assert.equal(a[71]-a[12],4*59);
 assert.equal(a[72]-a[71],s.cfg.reload);
 assert.equal(a[73]-a[72],8);
 assert.equal(s.cfg.rate,Math.round(72*60*s.cfg.hit/(a[72]-a[0])));
}
for(const gap of [202,236,237,350]){
 for(const state of ['normal','plate','boss','spent']){
  const s=lane('doublebarrel'),z=s.zombies[0];
  s.zombies=[z];z.x=gap;z.attack=18;z.zone={end:60};
  if(state==='plate')z.armor=1e5;
  if(state==='boss')z.def.boss=true;
  if(state==='spent')z.used=true;
  step(s,9);
  assert(!shot(s).breach);assert.equal(z.attack,18);
  step(s,12);
  const breach=gap<=236,interrupt=breach&&state==='normal';
  assert.equal(shot(s).breach,breach);
  assert.equal(z.attack,interrupt?0:18);
  assert.equal(s.events.some(e=>e.type==='halt'),interrupt);
  assert.equal(s.p.reload,s.cfg.reload);
  if(state!=='plate')assert.equal(z.def.hp-z.hp,Math.round(s.cfg.hit)+Math.round(s.cfg.hit*(breach?1.5:1)));
  if(interrupt){assert.equal(z.stagger,24);assert.equal(z.zone,null)}
 }
}
for(const form of ['spit','shot','howl']){
 const s=lane('sniper'),[a,b,c]=s.zombies;
 assert.equal(D.sight(s),a);
 b.def.form=form;assert.equal(D.sight(s),b);
 c.def.boss=true;assert.equal(D.sight(s),c);
 c.x=s.cfg.def.reach+1;assert.equal(D.sight(s),b);
 c.x=s.cfg.def.reach;assert.equal(D.sight(s),c);
 a.x=201;assert.equal(D.sight(s),a);
 a.x=202;a.patrol='cover';a.armor=100;assert.equal(D.sight(s),a);
 a.armor=0;assert.equal(D.sight(s),c);
 c.enter=8;assert.equal(D.sight(s),b);
 b.rise=12;assert.equal(D.sight(s),a);b.rise=0;
 step(s,9);assert.equal(shot(s).z,b);
 assert.equal(a.hp,a.def.hp);assert.equal(b.hp,b.def.hp-Math.round(s.cfg.hit));
 assert.equal(c.hp,c.def.hp);
}
{
 const s=lane('sniper','pierce'),[a,b,c]=s.zombies;
 a.patrol='cover';a.armor=909;c.def.boss=true;
 step(s,9);assert.equal(shot(s).z,c);assert.equal(a.armor,909);assert.equal(b.hp,b.def.hp);
 s.zombies.length=0;assert.equal(D.sight(s),null);
}
// After defeat the fall is purely visual. A flying body carrying a
// detonator must not take more health from the boss after the report.
{
 const p=F.create(555);p.wave=10;p.record=9;p.xp=F.threshold(12);
 const s=D.create(p),b=s.boss;b.enter=b.rise=0;
 const z={...b,dead:true,id:'worker',serial:201,hp:0,def:{...b.def,boss:false},x:b.x-100,fall:0,into:b,ramPower:27,kick:0,
          payload:{range:240,amount:150,thrown:true,fromGun:true}};
 s.zombies.push(z);s.left=1;s.p.shot=9;
 D.tick(s);assert.equal(s.phase,'fall');
 const before=JSON.stringify([s.boss.hp,s.boss.armor,s.bossHits,p.report,p.kills]);
 for(let j=0;j<90;j++){
  D.tick(s);assert(!s.events.some(e=>['blast','ram','down'].includes(e.type)));
  assert.equal(JSON.stringify([b.hp,b.armor,s.bossHits,p.report,p.kills]),before);
 }
}
{
 const {DayRoad:R}=require('./route');
 for(let n=6;n<=180;n++){
   const where=R.location(n);
   if(where.isBoss)continue;
   for(const a of R.groups(where,false)){
    for(let i=1;i<a.length;i++){
     if(a[i].startsWith('worker'))assert.notEqual(a[i-1],a[i],'wave '+n);
    }
    for(const id of a)assert(R.modelList(where,false).includes(id));
   }
 }
}
console.log('PASS belt acceleration and reset, 16 two-barrel contacts, priority targets and shield walls');
