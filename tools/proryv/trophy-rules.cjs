'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{DayRoad:R}=require('./route'),{Breakthrough:D}=require('./fight'),{ZRadio:G}=require('./radio');
const restore=p=>F.normalize(JSON.parse(JSON.stringify(p)));
let claims=0,placements=0,replays=0;
for(let w=5;w<=360;w+=5)for(const step of [0,1,2,3,7,10,14,23,24,41]){
 const p=F.create(w*12+step);
 p.wave=w+1;p.record=w;p.xp=F.threshold(1+Math.ceil(w/5));
 const guess=F.trophy(w);
 const k=guess.mod,level=F.charges.filter(x=>x<=step).length;
 if(step){p.mods[k]=step;p.active=[k];}
 const starter=guess.model==='pistol'?'ak47':'pistol';
 p.guns[starter]=F.make(p,'gun',starter,0,'',1);p.held=starter;
 const item=F.award(p,'boss').item,bonus=F.salvage(p,item);
 assert.equal(guess.model,item.model);assert.equal(F.native(item),guess.mod);
 assert(bonus>=1&&bonus<=10);assert.equal(F.rank(p,k),level);
 const raw=JSON.stringify(p),detail=F.preview(p,item);
 const hint=F.advice(p,item);
 const current=F.config(p);
 const summary=F.comparison(p,current,detail);
 if(w>10){
   assert(summary.before>0&&summary.after>0);
   assert.equal(hint,F.advice(p,item,current,detail,summary));
 }
 assert.equal(JSON.stringify(p),raw);
 // Equipping makes the effect live on this gun and does not add a free permanent rank.
 const a=restore(p),s=D.create(a);
 const won=D.change(s,'equip',item.id);
 assert(won);assert.equal(a.held,item.model);assert.deepEqual(detail,s.cfg);
 assert.equal(F.rank(a,k),level);assert(F.equipped(a,k));
 assert.equal(s.cfg.traits[k],level?level+1:1);
 assert.deepEqual(restore(a),a);assert(!D.change(s,'extract',item.id));
 assert(D.change(s,'gun',starter));
 assert.equal(s.cfg.traits[k]||0,level);assert.equal(s.cfg.traits[k]!==undefined,step>0);
 assert(D.change(s,'strip',item.model));
 assert.equal(F.rank(a,k),Math.min(5,level+1));assert.equal(a.mods[k],step+bonus);assert(!D.change(s,'strip',item.model));placements++;
 // Immediate extraction and dismantling the inactive gun pay exactly once.
 const b=restore(p),v=D.create(b);
 assert(D.change(v,'extract',item.id));assert.equal(b.mods[k],step+bonus);
 assert(!D.change(v,'extract',item.id));assert.deepEqual(restore(b),b);
 assert.equal(F.rank(b,k),Math.min(5,level+1));claims++;
 for(const g of F.gunKeys){
    const c=F.create(4);c.wave=w;c.held=g;c.guns[g]=F.make(c,'gun',g,3,'',61);
    c.xp=F.threshold(55);c.wear.pack=F.make(c,'pack','',3,'',55);
    c.mods[k]=Math.max(1,step);c.active=[k];const cfg=F.config(c);
    // Firing range includes reloads, echoes, chains, armor and ice.
    const before=JSON.stringify([c,cfg]);
    const one=D.drill(cfg),line=D.drill(cfg,3),shield=D.drill(cfg,1,3560);
    assert(one>0&&line>0&&shield>0);
    assert.equal(JSON.stringify([c,cfg]),before);
    assert.equal(D.drill(cfg),one);assert.equal(D.drill(cfg,1,3560),shield);replays++;
 }
}
for(const pair of F.pairs){
 for(const [a,b] of [[pair.a,pair.b],[pair.b,pair.a]]){
   const p=F.create(43);p.wave=17;
   p.mods[a]=1;p.active=[a];p.guns.uzi={...F.make(p,'gun','uzi',2,b,4),from:'boss'};
   assert(!F.paired(p,a));assert(F.switchGun(p,'uzi'));
   assert.equal(F.paired(p,b).id,pair.id);assert.equal(F.config(p).traits[b],1);
   const v=restore(p);assert.deepEqual(F.config(p),F.config(v));assert.equal(F.paired(v,a).id,pair.id);
   F.switchGun(p,'pistol');assert(!F.paired(p,a));
 }
}
const p=F.create(737);
p.record=189;p.wave=190;p.xp=F.threshold(33);
for(const [i,g] of F.gunKeys.entries())p.guns[g]=F.make(p,'gun',g,i%3,F.traitKeys[i],5+i*4);
const queued=F.make(p,'gun','uzi',3,'echo',10);F.offer(p,queued,true);
const alt=F.make(p,'gun','pistol',3,'ram',11);F.offer(p,alt,true);
for(let i=1;i<=29;i++){
 const show=G.preview(p,'gun');
 const raw=JSON.stringify(p.queue),oldGuns=Object.values(p.guns).map(x=>[x.id,x.model,x.mod,x.rare]);
 const got=G.claim(p,i,'gun');assert.equal(p.armory,got.item.level);
 assert.equal(show.after,F.config(p).rate);
 assert.equal(JSON.stringify(p.queue),raw);
 for(const [id,g,k,r] of oldGuns){
   const u=p.guns[g];assert(u.level>=p.armory);
   assert.equal(u.mod,k);assert.equal(u.rare,g===p.held?Math.max(r,got.rare):r);assert.equal(u.id,id);
 }
 assert.equal(F.tuned(p,queued).level,p.armory);
 assert(F.make(p,'gun','pistol',0,'',1).level>=p.armory);
 assert.equal(F.make(p,'vest','',0,'',1).level,1);
 assert.deepEqual(restore(p),p);
 assert.equal(G.claim(p,i,'gun'),null);
}
const current=F.preview(p,queued);
assert(F.take(p,queued.id,'equip'));assert.deepEqual(F.config(p),current);
const migration=restore({...p,armory:undefined});
assert(migration.armory>1&&migration.guns.pistol.level>=migration.armory);
assert.deepEqual(restore(migration),migration);
const noclaim=restore({...p,relayed:0,armory:undefined});
assert.equal(noclaim.armory,1);
for(const auto of [true,false]){
 const test=F.create(666);
 test.auto=auto;test.wave=30;test.xp=F.threshold(9)-5;test.record=29;
 const x=F.make(test,'vest','',2,'echo',10),y=F.make(test,'vest','',1,'',11);
 const waiting=F.make(test,'vest','',0,'frost',7);
 const prize={...F.make(test,'gun','pistol',0,'ram',1),from:'boss'};
 const prize2={...F.make(test,'vest','',1,'',6),from:'cache'};
 const counter={...F.make(test,'gun','pistol',0,'mark',1),from:'counter',counter:1};
 test.queue.push(x,y,waiting,prize,prize2,counter);assert(F.score(x)>F.score(y));
 const raw=JSON.stringify(test);
 const expected=F.preview(test,x);
 assert.equal(JSON.stringify(test),raw);
 const taken=F.take(test,x.id,'equip');
 assert.equal(test.stashed,Number(auto));
 assert.equal(!!taken.recycled,auto);assert.equal(test.queue.includes(y),!auto);
 for(const item of [waiting,prize,prize2,counter])assert(test.queue.includes(item));
 assert.deepEqual(F.config(test),expected);assert.deepEqual(restore(test),test);
}
{
 const p=F.create(),old=Object.assign(F.make(p,'gun','uzi',2,'ram',1),{from:'cache'});
 F.offer(p,old,true);F.calibrate(p,5);
 const next=Object.assign(F.make(p,'gun','uzi',1,'mark',7),{from:'cache'});
 assert(F.score(next)>F.score(old));
 assert(F.score(next)<F.score(F.tuned(p,old)));
 assert(F.offer(p,next,true).skip);assert.equal(p.queue[0].id,old.id);
 const x=F.forecast(p,old);F.take(p,old.id,'equip');
 assert.deepEqual(F.config(p),x.cfg);assert.equal(p.xp,x.xp);
}
console.log('PASS', {claims,placements,replays,calibration:p.armory});
