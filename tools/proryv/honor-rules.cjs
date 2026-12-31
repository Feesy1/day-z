const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{DayRoad:R}=require('./route'),{Breakthrough:D}=require('./fight');
const clone=a=>JSON.parse(JSON.stringify(a)),same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
let stages=0,checks=0;
function win(w,marks,injured=false){
 const p=F.create(w*71);p.medals=marks.slice();p.wave=w;p.record=w-1;p.xp=F.threshold(w*3+100);
 p.held='ak47';p.guns.ak47=F.make(p,'gun','ak47',3,'',w*3+100);
 const s=D.create(p);
 // One earlier hit, even if a vest or healing brought Alex back to max.
 s.wounds=Number(injured);
 while(s.phase==='battle'&&s.tick<2200)D.tick(s);
 assert.equal(s.phase,'walk');assert.equal(s.wounds,Number(injured));
 assert.equal(!!s.last.perfect,!injured);assert.equal(!!p.report.perfect,!injured);
 const a=p.queue[0];
 assert.equal(a.from,'boss');assert.equal(!!a.perfect,!injured);assert(injured||a.rare===3);
 const copy=F.normalize(clone(p));
 same(copy.medals,p.medals);assert.equal(copy.queue[0].perfect,a.perfect);
 assert.equal(!!copy.report.perfect,!injured);assert.equal(D.create(copy).info.wave,w+1);
 if(!injured)stages++;
 return p;
}
let kept=[];
for(let w=5;w<=R.span*3;w+=5){
 const basic=win(w,kept,true),flawless=win(w,kept);
 assert.equal(basic.seed,flawless.seed);assert.equal(basic.draws,flawless.draws);
 assert.equal(basic.misses,flawless.misses);same(basic.medals,kept);
 assert.equal(flawless.medals.length,Math.min(w/5,12));kept=flawless.medals;
}
for(const model of F.gunKeys)for(const mod of F.traitKeys)for(const n of [0,1,7,24])for(const equipped of [true,false]){
 const p=F.create(710);
 p.record=34;p.wave=35;p.mods[mod]=n;if(n&&equipped)p.active=[mod];
 const prize=Object.assign(F.make(p,'gun',model,3,mod,17),{from:'boss',perfect:true});
 p.queue=[prize];
 const raw=F.preview(p,prize);
 const gain=F.salvage(p,prize);
 const expected=(p.active.includes(mod)?F.rank(p,mod)+1:Math.max(F.rank(p,mod),1))+1;
 assert.equal(raw.traits[mod],expected);
 const take=F.take(p,prize.id,'equip');assert(take);
 const saved=F.normalize(clone(p));assert.equal(F.config(saved).traits[mod],expected);
 assert.equal(F.salvage(saved,prize),gain);
 const auto=F.config(saved);
 const dmg=D.drill(auto,3,428,6,true);assert(dmg>0&&Number.isFinite(dmg));
 const plain={...prize};delete plain.perfect;
 saved.guns[model]=plain;
 assert.equal(F.config(saved).traits[mod],expected-1);
 assert(F.useful(saved,prize));assert.equal(F.advice(saved,prize),'equip');
 checks++;
}
const dual=win(10,[]);
F.take(dual,dual.queue[0].id,'equip');
dual.wave=15;dual.record=14;
const battle=D.create(dual);while(battle.phase==='battle'&&battle.tick<1800)D.tick(battle);
assert(dual.report.bonus);
assert.equal(dual.report.bound,'echo');
assert.deepEqual(F.normalize(clone(dual)).report,dual.report);
const stale=F.create();delete stale.medals;stale.wave=45;stale.record=44;
same(F.normalize(stale).medals,[]);
stale.medals=[-1,0,2,2,3.8,45,7,8,'6',null];same(F.normalize(stale).medals,[0,2,7]);
console.log('PASS clean victory, healing, 3 circuits, migration, trophy rank and drill',{stages,checks});
