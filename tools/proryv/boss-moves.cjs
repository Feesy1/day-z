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
function tryBoss(initial,delay){
 const p=F.normalize(initial),s=D.create(p),b=s.boss;
 const actors=new Set(R.modelList(s.info,false)),moves=new Set();
 const bands=new Set(),awards=new Set();
 let badRoll=0,barrel=0,pack=0,shot=0,warn=0,primes=0,healed=0,sweeps=0,lastD=null,turn=0,inside=0;
 let firstOrder=[],snapshots=[],charge=0,answered=0,projectiles=0,fastest=1e6;
 while(s.phase==='battle'&&s.tick<=1680){
   const d=D.danger(s);
   if(d){
     assert(d.ticks>=0&&d.lo<d.hi&&d.u>=0&&d.u<=1);
     if(!bands.has(d.band)){bands.add(d.band);warn++;fastest=Math.min(fastest,d.ticks);}
     if(!D.safe(s.p,d)){
       inside=lastD===d.band?inside+1:1;
     }else inside=0;
   }else inside=0;
   lastD=d?.band;
   const control=inside>delay?(d?.side||0):0;
   const keep=s.p.dodge?.band;
   const band=b.zone,lo=band?.lo,hi=band?.hi,before=b.x;
   D.tick(s,control);
   if(s.p.back>=13)assert(!s.events.some(e=>e.type==='shot'),'fired through a heavy impact');
   if(band&&b.zone===band)assert(band.lo===lo&&band.hi===hi,'windup moved its own warning');
   if(!b.dead&&b.attack&&b.steps){
     assert(Number.isFinite(b.x)&&b.x-s.p.x>98,'overlap with Alex');
     assert(Math.abs(before-b.x)<22,'boss jumped to another position');
   }
   if(b.turn&&turn!==b.turn){
     turn=b.turn;moves.add(b.skill);firstOrder.push(b.skill);
     snapshots.push([s.tick,b.skill,Math.round(b.x-s.p.x),b.hp]);
   }
   for(const z of s.zombies)assert(actors.has(z.id),'atlas '+z.id+' at '+s.info.wave);
   for(const e of s.events){
     if(e.type==='danger'&&e.z===b)primes++;
     if(e.type==='roll'&&e.z===b)barrel++;
     if(e.type==='fuel')badRoll+=Number(!e.miss);
     if(e.type==='leech')healed+=e.amount;
     if(e.type==='emerge'){
       assert(e.z.x>s.p.x+91);pack++;
     }
     if(e.type==='cast'&&e.h.z===b){
       if(e.h.type==='shock')sweeps++;
       if(e.h.type==='shot'){projectiles++;if(e.h.refocus)shot++;}
     }
     if(e.type==='readied'){
       const unit=s.p.dodge?.band||keep;
       assert(unit?.escaped&&!awards.has(unit));awards.add(unit);charge++;
     }
     if(e.type==='counter'){
       answered++;
       assert(answered<=charge);
     }
   }
 }
 assert.notEqual(s.phase,'battle');assert(p.report);
 assert.equal(healed,s.leech);
 assert.deepEqual(F.normalize(p).report,p.report);
 assert.equal(Object.values(s.bossHits).reduce((a,c)=>a+c,0),b.def.hp+b.def.armor-b.hp-b.armor+s.leech);
 return {wave:p.wave,order:firstOrder.join(','),moves,dead:b.dead,primes,fastest,seen:bands.size,shot,sweeps,healed,barrel,badRoll,pack,answered,projectiles,hits:s.wounds,damage:p.report.damage,hp:s.p.hp,secs:Math.round(s.tick/6)/10};
}
let trials=0,stages=[],auto=0,armed=0,hero=0;
const windows=[0,12,15,21,27,33,42],samples=Object.fromEntries(windows.map(n=>[n,{hits:0,wins:0,counters:0}]));
const late=[];
for(let w=5;w<=120;w+=5){
 const all=[];
 for(const model of F.gunKeys){
    const p=setup(w,model,Math.max(1,Math.round(w*.34)),['pierce','frost']);
    const base=tryBoss(p,Infinity);all.push(base);auto+=base.hits;assert.equal(base.answered,0);
    for(const n of windows){
      const x=tryBoss(p,n);all.push(x);trials++;samples[n].hits+=x.hits;samples[n].wins+=Number(x.dead);samples[n].counters+=x.answered;
      if(n===27&&x.hits>=base.hits*.5&&x.hits>=2)late.push([w,model,x.hits,base.hits]);
      if(n===15){hero+=x.hits;armed+=x.answered;}
    }
    const weak=tryBoss(setup(w,model,2),15);
    all.push(weak);
 }
 const features=new Set(all.flatMap(a=>[...a.moves]));
 if(w===10||w===35||w===45||w===60)assert(features.has('charge'),'charge '+w);
 if(w===25)assert(all.some(a=>a.pack>=2&&a.moves.has('howl')));
 if(w===30)assert(all.some(a=>a.sweeps));
 if(w===40)assert(all.some(a=>a.shot>=2&&a.projectiles>=5));
 if(w===45)assert(all.some(a=>a.healed));
 if(w===50)assert(all.some(a=>a.barrel&&a.badRoll===0)&&all.some(a=>a.badRoll>0));
 if(w===60)assert(['shot','fire','charge'].every(q=>features.has(q)));
 if(w<=60)stages.push(w+' '+[...features].join('/'));
}
assert(armed>0&&hero<auto*.38);
console.log(stages.join(' · '));
console.log({trials,auto,hero,armed});console.log(JSON.stringify({samples,late}));
