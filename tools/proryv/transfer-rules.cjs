// Check the labels used before a dismantle and before a radio delivery
// against the exact saved result, including a second build for bosses.
'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{ZRadio:G}=require('./radio');
const eq=(a,b)=>assert.deepEqual(a,b);
let checks=0,calls=0;
for(const role of ['','road','boss'])for(const count of [0,1,2,3])for(const old of [0,1,2,4,7,23,24]){
 for(const k of F.traitKeys)for(const trophy of [false,true]){
   const p=F.create(425);p.wave=15;p.record=14;p.blocked=15;
   const picks=F.traitKeys.filter(t=>t!==k).slice(0,3);
   for(const a of picks)p.mods[a]=1;
   if(old)p.mods[k]=old;
   p.active=picks.slice(0,count);
   if(old&&old%2&&count===2)p.active[1]=k;
   if(role)p.other={role,held:'pistol',active:picks.slice(0,3-count)};
   const found=trophy?{...F.make(p,'gun','deagle',3,k,5),from:'boss'}:F.make(p,'boots','',1,k,2);
   if(!trophy&&count===2)found.counter=1;
   p.queue.push(found);
   const before=JSON.stringify(p),a=F.transfer(p,found);
   eq(JSON.stringify(p),before);eq(a.before,F.rank(p,k));eq(a.active,F.loadSlots(p,a.role).includes(k));
   const b=F.take(p,found.id,'extract').reward;
   eq(b.before,a.before);eq(b.after,a.after);eq(b.added,a.added);eq(b.role||'',a.role);
   eq(F.loadSlots(p,a.role).includes(k),a.active||a.added);eq(p.mods[k],a.amount);
   if(k==='fuse')assert(!a.added);
   const copy=F.normalize(p);eq(copy.active,p.active);eq(copy.other,p.other);
   checks++;
 }
}
for(const boosts of [0,2])for(let n=1;n<40;n++)for(const type of G.kinds){
 const p=F.create(347+n);p.wave=5*n+1;p.record=p.wave-1;p.relayed=n-1;p.boosts=boosts;
 const lv=n+2;p.xp=F.threshold(lv);
 for(const slot of F.slotKeys.slice(1))p.wear[slot]=F.make(p,slot,'',n%4,'',lv-1);
 for(const key of F.traitKeys)if(n%3===0)p.mods[key]=n>21?24:Math.min(23,n);
 const before=JSON.stringify(p),a=G.preview(p,type),plain=G.basic(p,a);
 eq(JSON.stringify(p),before);
 eq(a.boosted,a.rare>G.natural(p,type));eq(a.rare,Math.min(3,G.natural(p,type)+(boosts?1:0)));
 if(a.item){
    if(a.stat==='cycle')assert(a.after<=plain);else assert(a.after>=plain);
 }else if(a.key)assert(a.gain>=plain);
 else assert(a.after-a.before>=plain);
 const b=G.claim(p,n,type,a.key||'');eq(b.rare,a.rare);eq(p.relayed,n);eq(p.boosts,boosts-Number(!!a.boosted));
 if(a.item)eq(F.config(p)[a.stat],a.after);
 else if(a.key)eq(F.rank(p,a.key),a.after);
 else eq(F.level(p),a.after);
 assert(!G.claim(p,n,type,a.key||''));
 calls++;
}
console.log('PASS',checks,'salvage previews and',calls,'radio previews with occupied slots, repeated items and both builds');
