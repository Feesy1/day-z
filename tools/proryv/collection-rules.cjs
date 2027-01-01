'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight');
const plain=p=>JSON.stringify(p);
const fresh=()=>{const p=F.create(551);p.wave=36;p.record=35;p.xp=F.threshold(21);p.mods={ram:3,fuse:8,echo:7,mark:4};
 p.active=['ram','fuse','echo'];p.guns.pistol=F.make(p,'gun','pistol',3,'',28);
 p.guns.ak47=F.make(p,'gun','ak47',2,'',21);p.other={held:'ak47',role:'boss',active:['mark']};
 return p};
const names=['spas12','uzi','deagle','crossbow','doublebarrel','ak47','sniper','pistol','spas12','minigun','deagle','ak47'];
for(let i=0;i<names.length;i++)assert.equal(F.trophy(5*i+5).model,names[i]);
for(let cycle=0;cycle<16;cycle++){
 const prizes=new Set();for(let i=1;i<=12;i++)prizes.add(F.trophy(cycle*60+i*5).model);
 assert.equal(prizes.size,9);
}
assert.equal(F.prizeFor(11,'invalid'),null);
for(let wave=1;wave<=612;wave+=2){
 for(const k of F.gunKeys){
   const f=F.prizeFor(wave,k);
   assert.equal(f.model,k);assert(f.wave>=wave&&f.wave<wave+120);assert.deepEqual(f,F.trophy(f.wave));
   for(let j=wave;j<f.wave;j+=5){const r=F.trophy(j);if(r.wave!==f.wave)assert.notEqual(r.model,k)}
 }
}
// Winning an exact match to an over-levelled weapon must still let
// the player choose the perfect trophy and keep that model's level.
for(const wave of [5,10,20,25,30,35,50,60,65,125]){
 const p=F.create(122);p.wave=wave+1;p.record=wave;p.xp=F.threshold(wave+1);
 const id=F.trophy(wave).model;p.held=id;
 p.guns[id]=F.make(p,'gun',id,3,'',wave+15);
 const a=F.award(p,'boss',true).item;
 assert.equal(a.level,wave+15);assert(F.useful(p,a));assert(F.native(a));
 assert(F.take(p,a.id,'equip'));assert.equal(p.guns[id].level,wave+15);
 assert(saveGun(p,id).perfect);
}
function saveGun(p,id){return F.normalize(JSON.parse(JSON.stringify(p))).guns[id];}
let claims=0;
for(const k of F.gunKeys){
 for(const trophy of [false,true])for(const tier of [1,2,3]){
  const p=fresh(),s=D.create(p);
  F.calibrate(p,23);D.configure(s);
  s.p.round=3;s.p.reload=27;s.p.fuseKills=2;s.p.echo=6;s.p.shot=7;
  const gun=F.make(p,'gun',k,tier,'mark',15);
  if(trophy){gun.from='boss';if(tier===3)gun.perfect=true}
  if(!p.guns[k])p.target=k;
  F.offer(p,gun,true);const copy=plain(p);
  const old=plain([s.p,s.cfg,p.other,p.held,p.mods,p.active,p.spent,p.xp,p.parts,s.level,s.changed]);
  const result=D.change(s,'storeGun',gun.id);
  if(k==='pistol'||k==='ak47'){assert(!result);assert.equal(copy,plain(p));continue}
  assert(result&&!result.swapped);assert.equal(p.target,'');assert.equal(p.queue.length,0);
  assert.equal(plain([s.p,s.cfg,p.other,p.held,p.mods,p.active,p.spent,p.xp,p.parts,s.level,s.changed-1]),old);
  assert.equal(p.guns[k].level,p.armory);assert.equal(p.guns[k].mod,gun.mod);assert.equal(p.guns[k].id,gun.id);
  assert(!D.change(s,'storeGun',gun.id));assert(!D.change(s,'extract',gun.id));
  const saved=F.normalize(JSON.parse(plain(p)));assert.deepEqual(saved.guns[k],p.guns[k]);assert.deepEqual(saved.other,p.other);
  assert.equal(saved.held,'pistol');assert.equal(F.native(saved.guns[k]),trophy?'mark':'');
  const z=D.create(saved);assert(D.change(z,'gun',k));assert.equal(z.cfg.gun,k);
  assert.equal(!!z.cfg.traits.mark,trophy);assert.equal(F.wallet(p),F.wallet(saved));claims++;
 }
}
{
 const p=fresh(),s=D.create(p),vest=F.make(p,'vest','',3,'',47);F.offer(p,vest,true);
 const copy=plain(p);assert(!D.change(s,'storeGun',vest.id));assert(!D.change(s,'storeGun',-4));assert.equal(plain(p),copy);
 const q=F.make(p,'gun','sniper',3,'mark',25);q.from='boss';q.perfect=true;F.offer(p,q,true);D.configure(s);
 const token={cfg:s.cfg};s.returnAt=1234;s.probe=token;
 assert(D.change(s,'storeGun',q.id));assert.equal(s.returnAt,1234);assert(s.probe===token&&s.cfg===token.cfg);
}
console.log('PASS',claims,'new weapon saves, correct first boss source, no charges for duplicates, both loadouts unchanged');
