// Production simulation, deterministic line of enemies. No injected combat
// helpers. The bullet, kick and corpse all travel through Breakthrough.tick.
'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{DayRoad:R}=require('./route'),{Breakthrough:D}=require('./fight');
function line(gun='pistol',traits=['ram','fuse'],charge=2,rank=1){
 const p=F.create(325);
 if(gun!=='pistol')p.guns[gun]=F.make(p,'gun',gun,1);
 p.held=gun;p.active=traits;
 for(const k of traits)p.mods[k]=rank;
 const s=D.create(p);
 s.p.fuseKills=charge;s.p.shot=0;s.next=1e6;
 const first=s.zombies[0];
 s.zombies=Array.from({length:6},(_,i)=>({...first,x:s.p.x+152+68*i,serial:i+1,hp:i?2e4:1,rise:0,armor:0,cool:99,enter:0,attack:0}));
 return s;
}
const play=(s,n=5,dir=0)=>{
 const events=[];
 for(let i=0;i<n;i++){D.tick(s,dir);events.push(...s.events);}
 return type=>events.filter(e=>e.type===type);
};
let volleys=0;
for(const gun of F.gunKeys)for(const level of [1,3,5])for(const traits of [[],['ram'],['fuse'],['ram','fuse']]){
 for(const charge of [0,1,2,3]){
  const fuse=traits.includes('fuse'),ram=traits.includes('ram');
  const s=line(gun,traits,fuse?charge:0,F.charges[level-1]);
  const events=play(s),loaded=fuse&&charge>=2;
  const blasts=events('blast'),bodies=events('ram');
  assert.equal(events('shot').length,1);assert.equal(events('down').length,1);
  assert.equal(blasts.length,loaded?1:0);assert.equal(bodies.length,ram?1:0);
  assert.equal(s.p.fuseKills,!fuse||loaded?0:charge+1);
  if(loaded){
    const e=blasts[0];
    assert(e.fromGun);assert.equal(e.source,'detonator');assert.equal(e.thrown,ram);
    assert.equal(e.victims.length,2);assert.equal(new Set(e.victims).size,2);
    assert.equal(e.amount,Math.round(s.cfg.hit*(.63+.08*level))*2);
    assert.equal(s.hits.detonator,e.amount);assert(!s.hits.burst);
    assert.equal(s.special.fuse,1);assert.equal(s.special.shell||0,ram?1:0);
  }
  if(ram)assert.equal(s.hits.ram,Math.round(s.cfg.hit*(.58+.07*level)*(loaded?.5:1)));
  volleys++;
 }
}
// One blast on the third qualifying volley, never one per pellet or per kill.
for(const gun of F.gunKeys){
 const s=line(gun,['ram','fuse'],0);
 for(const z of s.zombies)z.hp=1;
 const f=play(s);
 assert.equal(f('blast').length,0);assert.equal(s.p.fuseKills,1);
 assert(f('ram').length<=1);
 assert(f('down').length<=f('shot')[0].victims.length+1);
}
for(const k of ['ram','fuse','both']){
 const b=line('pistol',k==='both'?['ram','fuse']:[k],2);
 b.p.shot=90;
 for(const z of b.zombies){z.x-=50;z.hp=1;}
 const e=play(b,18,1);
 assert.equal(e('boot').length,1);assert.equal(e('ram').length,1);
 assert.equal(e('blast').length,0);assert.equal(e('down').length,2);
 assert.equal(b.p.fuseKills,2);
}
const quiet=line('pistol',['fuse']);
quiet.zombies.length=1;
assert.equal(play(quiet)('blast').length,0);assert.equal(quiet.p.fuseKills,3);
const spent=line();
spent.zombies.length=2;spent.zombies[1].hp=1;
const throwLog=play(spent);
assert.equal(throwLog('ram').length,1);
assert.equal(throwLog('blast').length,0);assert.equal(spent.p.fuseKills,3);
const swapped=line();
swapped.zombies.length=2;swapped.zombies[1].hp=1;
play(swapped,1);assert(swapped.zombies.some(z=>z.payload));
swapped.book.kills=100;assert(D.change(swapped,'buy','uzi'));
play(swapped,4);assert.equal(swapped.p.fuseKills,0);
const tubes=line();
for(const z of tubes.zombies){
 z.def=R.stats(tubes.info,'exploder');z.id='exploder';z.hp=1;
}
const flash=play(tubes);
assert.equal(flash('blast').length,1);
assert.equal(flash('blast')[0].source,'burst');assert(!flash('blast')[0].fromGun);
assert.equal(tubes.p.fuseKills,2);assert(!tubes.hits.detonator);
assert(tubes.hits.burst>0&&!tubes.special.shell&&!tubes.special.fuse);
const legacy=F.create();
legacy.report={wave:5,gun:'pistol',mods:['fuse'],hits:{bullet:8,fuse:11,burst:9,detonator:9}};
assert.deepEqual(F.normalize(legacy).report.hits,legacy.report.hits);
console.log('PASS blast balance ·',volleys,'volleys, pellets, one corpse, empty charges, kicks, weapon swaps and explosive enemies');
