'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight');
const str=JSON.stringify;
function identical(a,b){assert.equal(str(a),str(b));}
function state(wave=9){
 const p=F.create(325);
 p.wave=wave;p.record=wave-1;p.xp=F.threshold(8);
 p.mods=Object.fromEntries(F.traitKeys.map(k=>[k,3]));
 for(const id of F.gunKeys)if(!p.guns[id])p.guns[id]=F.make(p,'gun',id,2,'',4);
 p.active=['ram','fuse'];
 return D.create(p);
}
const plan=(role='boss',held='ak47',active=['echo','frost'])=>({role,held,active});
function role(s,gun,skills,other){
 assert.equal(s.cfg.gun,gun);assert.equal(s.book.held,gun);
 identical(s.book.active,skills);identical(s.book.other,other);
}
function advance(s,until){
 const limit=s.tick+3500;while(!until()&&s.tick<limit)D.tick(s);
 assert(until(),'timeout '+s.book.wave+' '+s.phase);
}
let s=state(),p=s.book;
const pick=plan();
assert(!D.change(state(5),'other',pick));
for(const bad of [{...pick,held:'cat'},{...pick,role:'other'},plan('boss','uzi',['echo','echo']),
  plan('boss','uzi',['echo','frost','drain']),plan('boss','ak47',['__proto__']),{},null,false]){
 const then=str(p);assert(!D.change(s,'other',bad));assert.equal(str(p),then);
 assert(!F.normalize({...p,other:bad}).other);
}
assert(!D.change(s,'other',plan('road')));
const before=str({gear:p.guns,mods:p.mods,xp:p.xp,hp:s.p.hp,shots:s.shots});
assert(D.change(s,'other',pick));pick.active[0]='ram';assert.equal(p.other.active[0],'echo');
assert.equal(str({gear:p.guns,mods:p.mods,xp:p.xp,hp:s.p.hp,shots:s.shots}),before);
const saves=raw=>D.create(F.normalize(JSON.parse(str(raw))));
const old=plan('road','pistol',['ram','fuse']);
role(saves(p),'pistol',p.active,plan());
advance(s,()=>p.wave===10);
role(saves(p),'ak47',plan().active,old);
advance(s,()=>s.boss);
role(s,'ak47',plan().active,old);
role(saves(p),'ak47',plan().active,old);
advance(s,()=>s.phase!=='battle');
assert.equal(s.last.reason,'clear');assert.equal(p.report.gun,'ak47');
identical(p.report.mods,plan().active);role(s,'pistol',old.active,plan());
role(saves(p),'pistol',old.active,plan());
assert.equal(F.sockets(p),3);
const keep=str(p.other);assert(D.change(s,'fit','drain',2));assert.equal(str(p.other),keep);
const pkg=F.make(p,'gun','ak47',3,'echo',39);pkg.from='boss';p.queue.unshift(pkg);
const shot=F.forecast(p,pkg);assert(shot.other);assert(shot.other.traits.echo===3);
assert.equal(shot.cfg.gun,'pistol');const result=D.change(s,'equip',pkg.id);
assert.equal(result.r.role,'boss');assert(!result.swapped);
assert.equal(s.cfg.rate,shot.cfg.rate);
identical(F.config(F.outfit(p,'boss')),shot.other);assert(p.guns.ak47.id===pkg.id);
assert(D.change(s,'strip','ak47'));assert.equal(p.other.held,'pistol');assert(!p.guns.ak47);
assert.equal(saves(p).book.other.held,'pistol');
assert(D.change(s,'same'));assert(!p.other);
assert(!D.change(s,'same'));
const lose=state(10),q=lose.book;
q.xp=0;q.active=[];D.configure(lose,true);
assert(D.change(lose,'other',plan('road','ak47',['ram','fuse'])));
advance(lose,()=>lose.phase==='fall');
const pistol=plan('boss','pistol',[]);
role(lose,'ak47',['ram','fuse'],pistol);
let farm=saves(q);
assert(farm.farming);role(farm,'ak47',['ram','fuse'],pistol);
assert.equal(F.cachePlan(farm.book).model,'pistol');
farm.book.losses=2;assert(F.rematch(farm.book));
assert(D.change(farm,'other',plan('boss','uzi',['arc','mark'])));
assert.equal(F.cachePlan(farm.book).model,'uzi');
assert(D.retry(farm));advance(farm,()=>farm.boss);
role(farm,'uzi',['arc','mark'],plan('road','ak47',['ram','fuse']));
const ready=state(15),a=ready.book;
a.xp=F.threshold(18);a.held='uzi';a.active=['arc','mark','pierce'];
a.guns.uzi.level=24;a.guns.uzi.rare=3;
D.configure(ready,true);
assert(D.change(ready,'other',plan('road','ak47',['ram','fuse'])));
a.blocked=15;a.clue=15;let f=saves(a);assert(f.farming);
advance(f,()=>!!f.returnAt);assert.equal(f.book.report,null);
const wrap=str(f.book.other);for(let i=0;i<30;i++)D.tick(f);
assert.equal(str(f.book.other),wrap);assert(f.returnAt&&f.book.held==='ak47');
const stamp=f.returnAt;
advance(f,()=>f.boss);assert.equal(f.tick,stamp);
assert.equal(f.cfg.gun,'uzi');advance(f,()=>f.phase!=='battle');
assert.equal(f.last.reason,'clear');assert.equal(f.book.held,'ak47');
assert.equal(f.book.report.gun,'uzi');
let n=0;
for(const main of F.gunKeys)for(const alt of F.gunKeys){
 let x=state(11);D.change(x,'gun',main);D.change(x,'other',plan('boss',alt,['frost','echo','mark']));
 const set=str(x.book.other);
 for(let i=0;i<14;i++){
   const it=F.make(x.book,'gun',alt,3,i%2?'frost':'echo',12+i*3);it.from='boss';x.book.queue.unshift(it);
   const preview=F.forecast(x.book,it),pre=str(x.book);
   F.advice(x.book,it);assert.equal(str(x.book),pre);
   assert(D.change(x,'equip',it.id));assert.equal(x.book.held,main);assert.equal(str(x.book.other),set);
   identical(x.cfg,preview.cfg);
   if(alt!==main)identical(F.config(F.outfit(x.book,'boss')),preview.other);
   n++;
 }
}
console.log('PASS loadouts, victory/fall/restore, boss probe, invalid sets, upgrades checked',n);
