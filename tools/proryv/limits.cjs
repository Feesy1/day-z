'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{DayRoad:R}=require('./route'),{Breakthrough:D}=require('./fight');
function setup(wave,model,level,traits=[]){
 const p=F.create(325);
 Object.assign(p,{wave,record:wave-1,draws:wave*2,xp:F.threshold(level),held:model});
 for(const key of F.slotKeys.slice(1))p.wear[key]=F.make(p,key,'',2,'',level);
 p.guns[model]=F.make(p,'gun',model,2,'',level);
 for(const key of traits){p.mods[key]=3;p.active.push(key);}
 return p;
}
const opts={times:[-1,-2,15,27],goal:180};
const rows=[],detailed=[];
 for(let delay of opts.times||[-1,-2,15,27]){
   let row={d:delay,wins:0,loss:0,hits:0,evades:0,counters:0,blocked:0,stuck:0,bad:0,best:0,noAtk:0,total:0};
   for(let w=5;w<=(opts.goal||120);w+=5)for(let model of F.gunKeys){
    const p=setup(w,model,Math.max(1,Math.round(w*.34)),['pierce','frost']),s=D.create(p),b=s.boss,seen=new Set();let prev=null,n=0,stuck=false,ret=0,first=s.p.x,spent=0;
    while(s.phase==='battle'&&s.tick<=1680){
      const d=D.danger(s);
      if(b.id==='general_z'&&s.hazards.some(h=>h.refocus))assert(!b.attack||b.used,'new volley started during refocus');
      if(d&&!D.safe(s.p,d)){
         n=prev===d.band?n+1:1;
         if(d.blocked&&!seen.has(d.band)){stuck=true;row.blocked++;seen.add(d.band)}
      }else n=0;
      prev=d?.band;
      const dir=delay===-1?0:delay===-2?(s.tick%18<6?-1:0):n>delay?d?.side||0:0;
      D.tick(s,dir);ret=Math.max(ret,Math.round(first-s.p.x));
      for(let e of s.events){
       if(e.type==='slam'&&e.z.skill==='charge'&&e.miss&&!D.safe(s.p,e.zone))row.bad++;
       if(['slam','howl','cast','leech'].includes(e.type)&&e.z===b)spent++;
      }
    }
    row.best=Math.max(row.best,ret);row.total++;if(!spent)row.noAtk++;row.hits+=s.wounds;row.evades+=s.evades;row.counters+=s.special.counter||0;
    if(stuck)row.stuck++;
    if(b.dead)row.wins++;else row.loss++;
    detailed.push({w,delay,model,h:s.wounds,r:ret,v:s.evades,dead:b.dead,stuck})
   }
   rows.push(row);
 }

const [auto,blind,timed,late]=rows;
assert(!rows.some(a=>a.bad),'charge missed inside the danger zone');
assert(blind.best<=600&&blind.noAtk<blind.total*.13,'cannot kite past the rear limit');
assert(timed.counters>0&&!timed.stuck&&timed.hits<auto.hits*.15,'alert path must remain open');
assert(late.hits<auto.hits*.24);
console.log('PASS 4 approaches',JSON.stringify(rows));
