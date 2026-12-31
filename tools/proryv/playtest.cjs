'use strict';
const {Breakthrough:D}=require('./fight.js'),{DayForge:F}=require('./items.js'),{DayRoad:R}=require('./route.js');
const assert=require('node:assert/strict');
function decide(s,pattern,auto=true){
 const p=s.book;
 const item=p.queue[0];
 const prefer=pattern==='scatter'?'spas12':pattern==='uzi'?'uzi':pattern==='bow'?'crossbow':'ak47';
 if(item){
   const b=item;
   const want=b.slot!=='gun'||b.model===prefer||F.score(b)>F.score(F.gear(p,'gun'))*(p.held===prefer?1.38:1.04);
   const getMod=b.mod&&(!F.rank(p,b.mod)||b.counter);
   const opt=F.useful(p,b)&&want&&(!getMod||b.model===prefer&&!p.guns[b.model]&&!b.counter);
   const res=D.change(s,opt?'equip':'extract',b.id);
   assert(res);
 }
 if(!auto)return;
 const priority=pattern==='scatter'?['rush','fuse','mark','pierce','ram']:pattern==='tempo'?['rush','echo','mark','arc','drain']:pattern==='bow'?['arc','drain','echo']:['ram','fuse','pierce','echo','rush','drain'];
 if(p.blocked)priority.unshift(F.counterFor(p));
 const list=[...new Set(priority)].filter(k=>p.mods[k]).slice(0,F.sockets(p));
 list.forEach((v,i)=>{if(p.active[i]!==v)D.change(s,'fit',v,i);});
}
function run(pattern,goal,seed=325,step=234,autofit=true,control=null){
 const s=D.create(F.create(seed)),p=s.book,events=[],bad=[];
 let last=-1,clean=0,live=0,bank=0,n=0;
 const sums=Array.from({length:goal},()=>({hits:0,loss:0,kills:0,elapsed:0,gun:'',mods:'',best:-1}));
 const cap=goal*4000+8000;
 while(s.tick<cap&&p.wave<=goal&&s.falls<45){
   if(s.tick%step===0&&p.queue.length&&s.phase!=='fall')decide(s,pattern,autofit||!!p.blocked);
   if(D.canRetry(s)&&s.tick-s.stageAt>248&&s.tick-last>528){last=s.tick;D.retry(s);}
   D.tick(s,control?control(s):0);
   if(s.phase==='battle'){
     live++;
     if(Math.abs(s.p.vx)<15)bank++;
     if(!s.zombies.some(z=>!z.dead&&z.x-s.p.x<740))clean++;
   }
   for(const e of s.events){
     const idx=s.info.wave-1,o=sums[idx];
     if(e.type==='wound')o.hits++;
     if(e.type==='down')o.kills++;
     if(e.type==='lost'){o.loss++;o.best=Math.max(o.best,s.last.damage);bad.push([idx+1,F.level(p),p.held,s.last.damage,p.active.join('+')]);}
     if(e.type==='won'&&!e.outcome.farm){
       o.elapsed=+e.outcome.seconds.toFixed(1);
       o.gun=p.held;o.mods=p.active.join('+');
       o.hp=s.p.hp+' / '+s.cfg.max;o.lvl=F.level(p);o.rate=s.cfg.rate;o.best=100;
     }
   }
   n++;
 }
 console.log(pattern,goal,'@',seed,step,'end',s.info.wave,s.phase,'tick',s.tick,'kills',p.kills,'lost',s.falls,'sec',Math.round(s.tick/60),'lv',F.level(p),'forge',F.shopLevel(p),'quiet',Math.round(100*clean/live),'idle',Math.round(100*bank/live),'gear',p.held,p.active.join('+'),'details',JSON.stringify(bad.slice(0,6)));
 return {sums,s,events,bad};
}
if(require.main===module){
 for(const pattern of (process.argv[2]||'ram,scatter,tempo,uzi,bow').split(',')){
  const r=run(pattern,+process.argv[3]||60,+process.argv[4]||325,+process.argv[5]||234,!process.argv.includes('--nofit'));
  if(process.argv.includes('--details'))console.table(r.sums.filter((_,i)=>i<8||i%5===4));
 }
}
module.exports={run,decide};
