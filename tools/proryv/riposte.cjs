'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight');
function fight(wave,model,delay,keep=false){
 const p=F.create(325);
 p.wave=wave;p.held=model;p.draws=10;
 p.guns[model]=F.make(p,'gun',model,1,'',1);
 const s=D.create(p);
 const armed=new Set(),zones=new Set();let hit=0,n=0,readied=0,spent=0,blocked=0,ready=0,rows=0,shots=0,chargedTick=0,total=0;
 for(;s.tick<2000&&s.phase==='battle';){
   const d=D.danger(s);
   if(d?.blocked){blocked++;assert.equal(d.side,0);}
   if(d?.band)zones.add(d.band);
   n=d&&!D.safe(s.p,d)?n+1:0;
   let dir=keep?-1:n>delay?d.side:0;
   const hold=s.p.dodge?.band;
   D.tick(s,dir);
   for(const e of s.events){
     if(e.type==='readied'){
       const unit=s.p.dodge?.band||hold;
       assert(unit&&unit.escaped&&!armed.has(unit));
       assert(s.manual>0&&s.tick>=ready);armed.add(unit);
       ready=s.tick+54;chargedTick=s.tick;readied++;
     }
     if(e.type==='shot'){
       shots++;
       if(e.counter){assert(!e.again&&chargedTick&&s.tick-chargedTick<169);chargedTick=0;}
     }
     if(e.type==='counter'){
       spent++;
       assert(readied>=spent&&spent>0&&s.p.counterUntil===0);
       assert(e.victims.length>=1&&e.victims.length<=3);
       assert(Number.isInteger(e.amount)&&e.amount>=0);total+=e.amount;
       rows+=e.victims.length;
       assert(s.events.some(x=>x.type==='shot'&&x.counter));
     }
     if(e.type==='wound')hit++;
   }
 }
 assert.equal(total,s.hits.counter||0);
 assert.equal(!!spent,!!s.special.counter);
 assert.equal(spent,s.special.counter||0);
 assert.equal(shots,s.shots);
 if(!Number.isFinite(delay)&&!keep)assert.equal(readied,0);
 assert.equal(s.wounds,hit);
 assert(p.report);
 assert.deepEqual(F.normalize(p).report,p.report);
 return {wave,model,delay,zones:zones.size,blocked,shots,readied,spent,rows,total,hit,w:p.report.reason==='clear',d:p.report.damage};
}
const base=fight(5,'ak47',Infinity),active=fight(5,'ak47',15),late=fight(5,'ak47',53),held=fight(5,'ak47',Infinity,true);
assert(active.hit===0&&active.w&&active.spent>=2&&base.hit>0&&!base.w);
assert(late.hit>0);assert(held.blocked&&held.hit);
console.log('First shield (no mods)',JSON.stringify({base,active,late,held}));
const all=[];
for(const model of F.gunKeys)for(const d of [Infinity,0,15,29,44])for(let w=5;w<=120;w+=5)all.push(fight(w,model,d));
for(const w of [5,10,15,20,25,30,35,40,45,50,55,60])assert(all.some(a=>a.wave===w&&a.spent),'no counter vs '+w);
const sum=k=>all.reduce((n,a)=>n+a[k],0);
console.log('boss cases',all.length,'manually armed',sum('readied'),'live shots',sum('spent'),'extra targets',sum('rows')-sum('spent'),'actual damage',sum('total'));
