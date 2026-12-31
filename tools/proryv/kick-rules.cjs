// Real 60 Hz simulation. The automatic intercept needs a live swing and a gap in fire.
// Late presses, a reload, a retreat and guarded targets are exercise cases.
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight');
const assert=require('node:assert/strict');
function opening(policy,seed=325) {
 const s=D.create(F.create(seed)),p=s.p,stats={attacks:0,hit:0,dead:0,bump:0,reload:0,lowest:1e6};
 let start=-1,last=-1;
 for(;s.book.wave<5&&s.tick<5000;){
   const input=policy(s),old=p.reload;
   D.tick(s,input);
   for(const e of s.events){
     if(e.type==='wind'){
       assert(!e.z.def.boss);assert(!e.z.dead);
       if(e.brace){assert.equal(input,0);assert(e.z.attack&&(!e.z.zone||e.z.skill==='vault'&&p.swing.catchable));assert(old>=8||p.shot>=7);}
       else assert.equal(input,1);
       if(last===s.round)assert(s.tick-start>=92);
       start=s.tick;last=s.round;stats.attacks++;
     }
     if(e.type==='boot'){
       assert.equal(s.tick-start,8);
       assert(!e.z.def.boss);
       const gap=e.z.x-p.x;
       assert(gap<=(p.swing.catchable?124:116)&&gap>80,'contact '+gap);
       assert(!e.z.attack);
       stats.hit++;if(e.z.dead)stats.dead++;if(old>0)stats.reload++;stats.lowest=Math.min(stats.lowest,gap);
     }
     if(e.type==='ram'&&e.source==='boot')stats.bump++;
     if(e.type==='shot'&&p.swing)assert(s.tick-p.swing.tick>=16);
   }
   assert(p.round<=s.cfg.def.mag);
   if(s.phase==='fall')break;
 }
 return {s,stats};
}
const auto=opening(()=>0),pilot=opening(()=>1);
assert(auto.stats.hit>=1&&auto.stats.hit<=auto.stats.attacks);
assert(pilot.stats.attacks>auto.stats.attacks);
assert(pilot.stats.hit>=6&&pilot.stats.bump&&pilot.stats.reload);
assert.equal(pilot.s.book.wave,5);
for(const seed of [1,581,325,9753,884333,2147483645]){
 const paired=opening(s=>s.tick%117<48?1:0,seed);
 assert(paired.stats.hit>=2);
}
function near(){
 const s=D.create(F.create(91)),p=s.p,z=s.zombies[0];s.zombies=[z];
 z.x=p.x+106;z.enter=z.rise=z.kick=0;z.hp=z.def.hp=800;z.armor=z.def.armor=190;z.cool=36;
 p.round=s.cfg.def.mag;p.reload=41;return {p,s,z};
}
for(const mode of ['close','cancel','turn','boss','echo','escape','step']){
 const {p,s,z}=near();
 if(mode==='boss')z.def.boss=true;
 if(mode==='echo')p.echo=6;
 if(mode==='escape')p.counterUntil=90;
 for(let i=0;i<20;i++)D.tick(s,(mode==='cancel'&&i>=5)?-1:mode==='step'&&i>=1?0:mode==='turn'&&i>=4?0:1);
 if(['turn','close'].includes(mode)){
   assert.equal(s.special.boot,1);assert(z.armor<190&&z.hp===800);
   assert(z.x-p.x>130);assert(p.reload===21);
 }else assert(!s.special.boot);
 if(mode==='cancel')assert(p.x<-45);
}
const saved={wave:5,gun:'ak47',mods:[],damage:10,best:10,time:122,hp:3,reason:'health',shield:0,evades:0,hits:{boot:27},wounds:3,left:3};
let profile=F.create(303);profile.wave=5;profile.record=4;profile.report=saved;
assert.equal(F.normalize(JSON.parse(JSON.stringify(profile))).report.hits.boot,27);
console.log('Kicks',JSON.stringify(pilot.stats),'hp',pilot.s.p.hp,'auto',auto.s.p.hp);
