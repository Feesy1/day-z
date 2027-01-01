'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items.js'),{Breakthrough:D}=require('./fight.js'),{DayRoad:R}=require('./route.js');
const {decide}=require('./playtest.cjs');
const num=(n,hint)=>assert(Number.isFinite(n),String(hint)+' not finite');
const clone=b=>F.normalize(JSON.parse(JSON.stringify(b)));
function check(s){
 const p=s.book,hero=s.p;
 for(const n of [s.cfg.hit,s.cfg.max,s.cfg.rate,s.cfg.reload,hero.x,hero.hp,hero.round,hero.shot,hero.vx])num(n,s.tick);
 assert(hero.hp>=0&&hero.hp<=s.cfg.max);assert(hero.round>=0&&hero.round<=s.cfg.def.mag);
 assert(hero.gun===p.held&&p.guns[p.held]);assert(p.active.length<=F.sockets(p));
 assert.equal(new Set(p.active).size,p.active.length);
 assert(p.active.every(k=>F.rank(p,k)>0)&&p.queue.length<=8);
 assert.deepEqual(F.config(p),s.cfg);
 const combined=[...Object.values(p.guns),...Object.values(p.wear),...p.queue];
 assert.equal(new Set(combined.map(a=>a.id)).size,combined.length);
 const reference=clone(p);
 assert.deepEqual(reference,p);
 const live=s.zombies.filter(z=>!z.dead).sort((a,b)=>a.x-b.x);
 if(s.phase==='battle'){
  let front=-Infinity,leader=null;
  for(let z of live){
   for(const x of [z.x,z.hp,z.clock,z.step,z.hit,z.armor,z.def.wind])num(x,z.id);
   assert(z.hp>0&&z.hp<=z.def.hp&&z.armor>=0&&z.armor<=z.def.armor);
   if(leader&&(leader.pass===z||z.pass===leader)){
     assert(leader.depth*z.depth<0&&Math.abs(z.depth-leader.depth)>=2,'passing in one lane');
   }else assert(z.x>=front,'overlap: '+s.info.wave+' '+s.tick+' '+z.id+' '+(z.x-front));
   front=z.x+80;leader=z;
  }
 }
 const add=h=>Object.values(h).reduce((a,b)=>a+b,0);
 assert(Object.keys(s.hits).every(k=>F.hitSources.includes(k)));
 assert(add(s.hits)>=add(s.bossHits));
 if(s.boss){
   assert(D.progress(s)>=0&&D.progress(s)<=100);
   const b=s.boss;
   assert.equal(add(s.bossHits),b.def.hp-b.hp+b.def.armor-b.armor+s.leech);
   if(s.phase==='fall'||s.phase==='walk')assert.deepEqual(s.book.report.hits,s.bossHits);
 }
 const d=D.danger(s);if(d)assert(d.lo<d.hi&&(d.blocked?d.side===0:Math.abs(d.side)===1));
}
assert.equal(R.districts.length,12);assert.equal(R.specs.length,31);assert.equal(F.gunKeys.length,9);
assert.equal(F.slotKeys.length,5);assert.equal(F.traitKeys.length,9);
assert.equal(new Set(R.specs.map(t=>t.id)).size,31);
assert.equal(F.normalize(null),null);
const weird=F.normalize({format:1,held:'__proto__',xp:-22,parts:null,queue:[null,{slot:'gun',model:'__proto__',id:3}],guns:{},mods:{__proto__:1},active:['__proto__'],wear:{},wave:-1,report:{wave:5,gun:'wrong'}});
assert.equal(weird.held,'pistol');assert.equal(weird.wave,1);assert.equal(weird.xp,0);assert.equal(weird.queue.length,0);
for(let n=1;n<100;n++){
 const p=F.create(91);p.xp=F.threshold(n);assert.equal(F.level(p),n);p.xp=F.threshold(n+1)-1;assert.equal(F.level(p),n);
}
for(let n=1;n<=12;n++){
 const p=F.create();p.parts=F.forgeCosts[n-1];assert.equal(F.shopLevel(p),n);assert.equal(F.quality(n).reduce((a,b)=>a+b),100);
}
let p=F.create(453),s=D.create(p);
const item=F.make(p,'gun','uzi',1,'echo',1);F.offer(p,item);const ctx=F.preview(p,item);
const equip=D.change(s,'equip',item.id);assert(equip);assert.equal(s.cfg.rate,ctx.rate);assert.equal(p.mods.echo,undefined);
assert(!D.change(s,'equip',item.id));assert(!D.change(s,'strip','uzi'));assert(D.change(s,'gun','pistol'));assert(D.change(s,'strip','uzi'));
assert.equal(p.mods.echo,1);assert.equal(p.active[0],'echo');
assert(!D.change(s,'strip','uzi'));assert(!D.change(s,'gun','missing'));assert(!D.change(s,'fit','frost',0));
for(let slot of F.slotKeys.slice(1)){
 let item=F.make(p,slot,'',1,'mark',3);F.offer(p,item);let expected=F.preview(p,item);
 assert(D.change(s,'equip',item.id));assert.deepEqual(expected,s.cfg);assert(D.change(s,'remove',slot));
 assert(!D.change(s,'remove',slot));
}
assert.deepEqual(p.active,['echo','mark']);assert.equal(F.rank(p,'mark'),2);
let trait=F.make(p,'gun','pistol',1,'arc',2);F.offer(p,trait);D.change(s,'extract',trait.id);
assert(!p.active.includes('arc'));assert(!D.change(s,'fit','arc',2));
assert(D.change(s,'fit','arc',0));assert.equal(F.paired(p,'arc').id,'coil');assert(p.mods.echo);
assert(D.change(s,'fit','arc',1));assert.deepEqual(p.active,['mark','arc']);
check(s);
const once=F.create(993);once.last=1697259000000;once.kills=1;const time=once.last+1000*60*60*8;
assert.deepEqual(F.away(once,time),{dt:14400,parts:120,cases:12});assert(!F.away(once,time));assert.equal(once.offline,12);
const thisMany=new Set();
for(let wave=1;wave<=180;wave++){
 const info=R.location(wave),list=R.modelList(info,false);
 assert(list.every(k=>R.byID[k]));assert.equal(info.step,(wave-1)%5+1);
 if(wave<=60)list.forEach(k=>thisMany.add(k));
}
assert.equal(thisMany.size,31);
const legendary=new Set();
for(let n=1;n<=360;n+=5){
 const b=F.create(33),copy=F.create(33),g=F.trophy(n);
 assert.deepEqual(F.trophy(n+4),g);
 assert.deepEqual(b,copy);
 b.wave=g.wave+1;
 const a=F.award(b,'boss').item;
 assert(a.from==='boss'&&a.model===g.model&&a.mod===g.mod&&a.rare>=g.rare);
 if(g.rare===3)legendary.add(g.model);
}
assert.equal(legendary.size,F.gunKeys.length);
// Item discovery is read-only. Predicted donor and guaranteed trophy must be the same object type.
for(const k of F.traitKeys){
 let state=F.create(318),hint=F.source(state,k);
 assert(hint);
 if(hint.where==='early'){
   for(let i=1;i<hint.count;i++)F.award(state);
   assert.equal(F.source(state,k).count,1);
   const item=F.award(state).item;
   assert.equal(item.mod,k);assert.equal(item.model,hint.model);
   assert.equal(F.source(state,k).where,'queue');
 }
 for(let wave=1;wave<=360;wave++){
   const p=F.create(828);p.wave=wave;p.draws=250;
   const before=JSON.stringify(p);
   const loc=F.source(p,k);
   assert.equal(JSON.stringify(p),before);
   assert.equal(loc.where,'boss');assert.equal(loc.item.mod,k);
   assert(loc.item.wave>=wave&&loc.item.wave<=wave+44);
   p.wave=loc.item.wave+1;
   assert.equal(F.award(p,'boss').item.mod,k);
 }
}
for(let n=5;n<=120;n+=5){
 const p=F.create(n);
 p.wave=n;p.blocked=n;p.losses=2;p.draws=15;
 for(let i=0;i<36;i++){
   const desired=F.cachePlan(p);
   const a=F.award(p,'cache').item;
   for(const k of ['model','slot','mod'])assert.equal(a[k],desired[k]);
   if(i%3===0){assert.equal(a.model,p.held);assert.equal(a.mod,F.counterFor(p));}
   if(i%3===1)assert.notEqual(a.slot,'gun');
   if(i%3===2)assert.notEqual(a.model,p.held);
   assert.equal(p.sweeps,i+1);assert.deepEqual(clone(p),p);
 }
 const supply=p.queue.filter(a=>a.from==='cache');
 assert(supply.some(a=>a.slot==='vest'));
 assert.equal(new Set(supply.map(a=>a.model||a.slot)).size,supply.length);
}
console.log('property hints 3240, rotating caches 864, OK');
let pairs=0,allMods=new Set();
for(const gun of F.gunKeys){
 for(let a=0;a<9;a++)for(let b=a+1;b<9;b++){
   let p=F.create(42);p.wave=13;p.xp=F.threshold(6);
   p.guns[gun]=F.make(p,'gun',gun,1,'',5);p.held=gun;
   p.active=[F.traitKeys[a],F.traitKeys[b]];for(let key of p.active)p.mods[key]=3;
   let s=D.create(p);s.p.hp-=30;
   for(let i=0;i<1300;i++){
     D.tick(s);if(i%249===0)check(s);
     if(p.wave>13)break;
   }
   for(let name of Object.keys(s.special))allMods.add(name);
   pairs++;
 }
}
for(const k of [...F.traitKeys,...F.pairs.map(x=>x.id)])assert(allMods.has(k),'never triggered '+k);
console.log('equipment, save, offline, active skills OK',pairs,'pairs',Array.from(allMods).sort().join(' '));

let allDeaths=0,stages=0,avoided=0,hits=0,totalKills=0;
function journey(seed,style,end=120,move=true){
 let s=D.create(F.create(seed)),p=s.book,last=0,at=0,drops=0,retries=0,previous=0;
 const sightings=new Set();
 const clears=[];
 for(let i=0;i<end*3700+20000&&p.wave<=end;i++){
   if(i%261===0&&p.queue.length&&s.phase!=='fall')decide(s,style,true);
   if(D.canRetry(s)&&s.tick-at>530&&s.tick-last>680){D.retry(s);last=s.tick;retries++;}
   let alert=move?D.danger(s):null;
   D.tick(s,alert&&!D.safe(s.p,alert)?alert.side:0);
   if(i%329===0)check(s);
   if(i%100===0)assert(p.queue.length<=8);
   for(const e of s.events){
    if(e.type==='begin')check(s);
    if(e.type==='loot')drops++;
    if(e.type==='down')sightings.add(e.z.id);
    if(e.type==='wound')hits++;
    if(e.type==='lost'){at=s.tick;allDeaths++;}
    if(e.type==='won'&&!e.outcome.farm){
      if(e.outcome.boss){
        assert(p.report&&p.report.damage===100&&p.report.reason==='clear');
        assert.equal(e.outcome.wave%5,0);
        avoided+=s.evades;
      }
      assert.equal(p.wave,e.outcome.wave+1);
      assert.equal(e.outcome.wave,++previous);stages++;clears.push(s.tick);
    }
   }
 }
 assert.equal(p.wave,end+1,JSON.stringify([style,end,s.tick,p.wave,p.active,p.held,p.losses,p.best]));
 assert.equal(p.bosses,end/5);assert.equal(clears.length,end);
 totalKills+=p.kills;
 console.log(style,seed,move?'step':'auto','end',p.wave,'falls',s.falls,'time',Math.round(s.tick/60),'xp',p.xp,'lv',s.level,'drops',drops,'kills',p.kills,'mobs',sightings.size);
}
journey(325,'ram',60,false);
journey(325,'scatter',60,false);
journey(325,'tempo',60,false);
journey(518,'uzi',60,true);
journey(1141,'bow',60,true);
journey(6811,'ram',120,false);
journey(811,'tempo',120,true);
console.log('total', {stages,allDeaths,avoided,hits,totalKills});
