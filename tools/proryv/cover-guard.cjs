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

let shots=0;
for(const gun of ['spas12','crossbow']){
 for(const mode of ['','pierce','counter','arc']){
  const p=setup(16,gun,6,mode==='pierce'||mode==='arc'?[mode]:[]);
  const s=D.create(p);
  const hits=[];
  for(let i=0;i<2000&&s.phase==='battle';i++){
    const z=s.zombies.find(z=>z.patrol==='cover');
    const y=s.zombies.find(z=>z.sentry);
    if(z&&!z.dead&&!hits.length){
      if(mode==='arc')s.p.sequence=3;
      if(mode==='counter')s.p.counterUntil=s.tick+170;
    }
    const before=z?.armor,hp=y?.hp;
    D.tick(s);
    const shot=s.events.find(e=>e.type==='shot'&&e.z.patrol==='cover');
    if(shot&&before&&hp){
      const block=s.events.find(e=>e.type==='block');
      assert.equal(!!block,mode!=='pierce');
      if(!mode){
        assert.equal(hp,y.hp);
        assert.equal(shot.victims.length,1);
      }
      if(!hits.length&&mode){
        assert(y.hp<hp,'No damage to rear despite '+mode);
        if(mode==='pierce')assert(shot.victims.includes(y));
        else assert(s.events.some(e=>e.type===mode));
      }
      hits.push([before,z.armor,hp,y.hp]);
      shots++;
    }
    if(shot&&!before&&hp&&!mode){
      assert(!s.events.some(e=>e.type==='block'));
      assert(y.hp<hp);
      hits.push('open');
    }
    s.events.length=0;
  }
  assert(hits.length);
  if(!mode){
    assert(hits.some(e=>e[1]===0));
    assert(hits.includes('open'));
  }
 }
}
for(const doubled of [true,false]){
 const p=setup(10,'spas12',8,doubled?['rush','ram']:['ram']);
 const gun=p.guns[p.held];
 gun.mod='rush';gun.from='boss';
 const s=D.create(p);
 for(let i=0;i<2040&&s.phase==='battle';i++)D.tick(s);
 assert.equal(p.report.bound,'rush');
 assert.equal(p.report.mods.includes('rush'),doubled);
 assert.deepEqual(F.normalize(p).report,p.report);
 assert(!F.normalize({...p,report:{...p.report,bound:'junk'}}).report.bound);
}
console.log('PASS',shots,'screen volleys, pierce, arc, counter, two trophy notes and save restore');
