'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight'),{ZRadio:G}=require('./radio');
const restore=p=>F.normalize(JSON.parse(JSON.stringify(p)));
const opening=F.create(0);
assert(!G.available(opening));assert.equal(G.nextWave(opening),3);
assert.equal(G.claim(opening,1,'gun'),null);
for(let record=0;record<=400;record++){
 const p=F.create(record);p.record=record;p.wave=record+1;
 assert.equal(F.calls(p),Math.floor((record+2)/5));assert(G.nextWave(p)>record&&G.nextWave(p)<=record+5);
 const n=G.available(p);delete p.radioSeed;delete p.relayed;
 const migrated=restore(p);assert.equal(G.available(migrated),Math.min(n,1));
 assert.equal(G.available(restore(migrated)),Math.min(n,1));
}
let picks=0,tests=0,all=[];
for(let seed=0;seed<64;seed++){
 const p=F.create(Math.imul(0x9e3779b1,seed));
 for(let begin=3;begin<39;begin+=9){
  const marks=new Set();for(let i=0;i<9;i++)marks.add(G.marks(p,begin+i).join(''));
  assert.equal(marks.size,9);
 }
 for(let w=4;w<=123;w+=5){
   p.wave=w;p.record=w-1;p.xp+=46+w*3;
   assert.equal(G.available(p),1);
   const name=F.gunKeys[(w+seed)%6];
   p.held=name;
   if(!p.guns[name])p.guns[name]=F.make(p,'gun',name,seed%4,'ram');
   const tx=G.targets(p);
   while(p.queue.length<8){const a=F.make(p,'gun','uzi',2,'echo');F.offer(p,a,true);}
   const raw=JSON.stringify(p),base=G.marks(p);
   assert.equal(G.claim(p,p.relayed+1,'__proto__'),null);assert.equal(G.claim(p,p.relayed+1,'trait','bad!'),null);
   assert.equal(G.claim(p,NaN,'gun'),null);assert.equal(G.claim(p,p.relayed,'kit'),null);
   for(const kind of G.kinds){
     const x=G.preview(p,kind);assert(x&&x.kind===kind);
     const num=x.index;
     assert.equal(x.rare,1+base.filter(t=>t===kind).length);
     assert.deepEqual(G.preview(restore(p),kind),x);
     assert.equal(JSON.stringify(p),raw);
     const q=restore(p),got=G.claim(q,num,kind);
     assert.equal(G.available(q),0);assert.equal(G.claim(q,num,kind),null);
     if(kind==='trait'){
       if(got.training){assert.equal(F.level(q),x.after);assert(x.after>F.level(p));}
       else assert.equal(F.rank(q,got.key),got.after);
     }else{
       const prev=F.config(p),now=F.config(q);
       assert.equal(F.gear(q,x.slot).level,x.item.level);assert.equal(x.before,prev[x.stat]);assert.equal(x.after,now[x.stat]);
       assert(x.stat==='cycle'?x.after<x.before:x.after>x.before,JSON.stringify([kind,w,x]));
       assert.equal(F.gear(q,x.slot).mod,F.gear(p,x.slot)?.mod||'');
       if(x.old)assert(x.old.rare<=x.item.rare&&x.old.level<x.item.level);
     }
     assert.deepEqual(q.queue,p.queue);
     for(const k of ['seed','draws','misses','parts','opened','stashed','offline'])assert.equal(p[k],q[k]);
     assert.deepEqual(restore(q),q);
     tests++;
   }
   for(const k of tx){
     const test=restore(p),a=G.claim(test,test.relayed+1,'trait',k);
     assert.equal(a.key,k);assert(a.before<a.after&&a.after===F.rank(test,k));
     assert(test.active.includes(k)||test.active.length===F.sockets(test));picks++;
   }
   G.claim(p,p.relayed+1,seed%4===0?'kit':G.kinds[(seed+w)%3]);
 }
}
const full=F.create(654);full.record=58;full.wave=59;
for(let k of F.traitKeys)full.mods[k]=24;
assert.equal(G.targets(full).length,0);
while(G.available(full)){
 const count=G.available(full),a=G.claim(full,full.relayed+1,'trait');
 assert.equal(a.training,true);assert.equal(F.level(full),a.after);
 assert.equal(G.available(full),count-1);assert.deepEqual(restore(full),full);
}
const p=F.create(81);p.wave=5;p.record=4;p.blocked=5;p.clue=5;p.losses=2;
// Stay on this sweep, including when a rematch could now be won.
p.hold=p.wave;
const s=D.create(p);s.p.hp=s.cfg.max;
const before=JSON.stringify(G.marks(p));
for(let i=0;i<11500;i++)D.tick(s,0);
assert.equal(G.available(p),1);assert.equal(JSON.stringify(G.marks(p)),before);assert.equal(p.wave,5);assert(p.sweeps>=3);
console.log('Radio direct claims',tests,'specific trait requests',picks,'seeded decks 256, migrations 401, no extra calls in sweeps.');
