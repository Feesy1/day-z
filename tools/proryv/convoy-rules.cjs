'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight'),{DayRoad:R}=require('./route');
const raw=a=>JSON.stringify(a);
const save=p=>F.normalize(JSON.parse(raw(p)));
const fresh=n=>{
 const p=F.create(23);
 Object.assign(p,{wave:n+1,record:n,kills:n*12,parts:12,spent:3,freight:n,xp:F.threshold(13),held:'spas12'});
 p.guns.spas12=F.make(p,'gun','spas12',3,'rush',9);p.guns.spas12.from='boss';p.guns.spas12.perfect=true;
 p.guns.uzi=F.make(p,'gun','uzi',2,'',7);
 p.other={held:'uzi',role:'boss',active:[]};
 return p;
};
const run=(p,action=()=>0)=>{
 const s=D.create(p),events=[];
 assert(s.truck);assert.equal(s.phase,'walk');
 const before=raw([p.xp,p.seed,p.draws,p.spent,p.active,p.other,p.mods,p.queue,p.record,p.wave,p.kills]);
 while(s.phase==='walk'&&s.tick<=297){
  const x=s.p.x;D.tick(s,action(s));
  assert(Math.abs(s.p.x-x)<7);
  for(const a of s.events){
    assert(!['shot','wound','lost','down','loot','won'].includes(a.type));
    if(a.type==='freight')events.push(a);
  }
  assert.equal(raw([p.xp,p.seed,p.draws,p.spent,p.active,p.other,p.mods,p.queue,p.record,p.wave,p.kills]),before);
  assert(s.p.hp===s.cfg.max&&s.p.hp>0);
 }
 assert.equal(s.phase,'battle');assert(!s.truck);assert(!s.tap);assert(!p.freight);
 assert.equal(s.info.wave,p.wave);assert.equal(events.length,1);assert(s.zombies.length);
 assert(!F.takeCrate(p,-1)&&!F.takeCrate(p,1));
 return events[0];
};
const stops=[6,16,21,31,36,46,56];
let count=0;
for(let n=1;n<=180;n++){
 const v=F.convoy(n),expect=stops.includes((n-1)%60+1);
 assert.equal(!!v,expect);if(!v)continue;
 assert(!R.location(n).isBoss&&!R.courier(R.location(n),false));
 const a=fresh(n);assert.equal(save(a).freight,n);
 for(let [side,time] of [[0,0],[1,1],[-1,0],[-1,25],[1,61],[-1,90],[-1,136]]){
  const p=save(a),base=F.wallet(p);
  assert.equal(p.freight,n);
  const event=run(p,s=>{if(s.tick===time)D.press(s,side);return 0});
  assert.equal(event.reward.side,side||1);
  assert.equal(F.wallet(p),base+(side<0?0:v));
  assert.equal(p.guns.spas12.level,side<0?10:9);
  assert.equal(p.guns.uzi.level,7);assert.equal(p.guns.spas12.perfect,true);
  assert.equal(F.native(p.guns.spas12),'rush');
  assert.equal(event.after>event.rate,side<0);
  assert(!D.create(save(p)).truck);count++;
 }
}
for(const t of [0,20,45,79,115,128,141,152]){
 const p=fresh(6),s=D.create(p);
 for(let j=0;j<t;j++)D.tick(s);
 assert(!s.truck.got);const q=save(p);assert.equal(q.freight,6);
 assert.equal(q.guns.spas12.level,9);
 assert.equal(run(q,()=>-1).reward.side,-1);
 assert.equal(save(q).guns.spas12.level,10);assert.equal(save(q).parts,p.parts);
}
for(const bad of [0,5,121,-1,6.1,'6',true,null]){
 const p=fresh(6);p.freight=bad;assert(!save(p).freight);
}
{
 const p=fresh(6),s=D.create(p);D.press(s,-1);
 for(let j=0;j<52;j++)D.tick(s);
 s.tap=null;
 while(!s.truck.got)D.tick(s);
 assert.equal(s.truck.got.side,1);
 assert.equal(save(p).parts,21);
}
{
 const p=fresh(6);const result=run(p,s=>{
   if(s.tick===64){assert(D.change(s,'gun','uzi'));D.press(s,-1);}
   return 0;
 });
 assert.equal(result.reward.gun,'uzi');
 assert.equal(p.guns.spas12.level,9);assert.equal(p.guns.uzi.level,8);
}
for(let n=0;n<12;n++){
 const p=fresh(16),r=run(p,s=>Math.floor(s.tick/(n+1))%2===0?1:-1);
 assert(r.reward.side===-1||r.reward.side===1);
}
{
 const p=F.create(31);p.wave=6;p.record=5;p.xp=F.threshold(14);
 p.held='ak47';p.guns.ak47=F.make(p,'gun','ak47',2,'',14);
 const s=D.create(p);while(s.phase==='battle'&&s.tick<3300)D.tick(s);
 assert.equal(s.phase,'walk');assert(s.truck);assert.equal(p.record,6);assert.equal(p.wave,7);
 const q=save(p),stash=raw(q.queue);assert.equal(q.freight,6);
 assert(run(q).reward.parts===9);assert.equal(raw(q.queue),stash);
 assert.equal(q.parts,p.parts+9);assert.equal(q.kills,p.kills);
}
console.log('PASS',count,'convoy crossings, late taps, cargo ownership, reload timing, old weapon and rapid changes');
