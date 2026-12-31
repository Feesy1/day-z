'use strict';
// node shield-rules.cjs
// Each pair starts in the same armour with the same gun and RNG. No
// invulnerability or edits after the start. Only the direction changes.
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight');

function duel(w,gun,level,skills,delay){
  const save=F.create(325);
  Object.assign(save,{wave:w,record:w-1,draws:w*2,xp:F.threshold(level),held:gun});
  for(const key of F.slotKeys.slice(1))save.wear[key]=F.make(save,key,'',2,'',level);
  save.guns[gun]=F.make(save,'gun',gun,2,'',level);
  for(const id of skills){save.mods[id]=3;save.active.push(id);}
  const p=F.normalize(save),s=D.create(p),b=s.boss;
  let cracked=0,offer=0,struck=0,landed=0,cancelled=0,start=-1,shown=false;
  while(s.phase==='battle'&&s.tick<=1680){
    const d=s.disc;
    if(!offer&&D.canReturn(s))offer=s.tick;
    const react=delay>=0&&d&&!d.kicked&&offer&&s.tick-offer>=delay;
    if(react&&start<0){start=s.tick;shown=D.canReturn(s);}
    D.tick(s,react?1:delay===-2&&d?-1:0);
    for(const e of s.events){
      if(e.type==='break'&&e.z===b){assert(!cracked&&e.disc);cracked=s.tick;}
      if(e.type==='rebound'){
        assert(cracked&&offer&&react&&!struck&&e.z===b);
        assert.equal(s.tick-s.p.swing.tick,8);
        assert(e.x-s.p.x>=32&&e.x-s.p.x<=122);
        struck=s.tick;
      }
      if(e.type==='clash'){
        assert(struck&&s.tick>struck&&!landed&&e.z===b);
        assert.equal(s.bossHits.return,e.amount);
        assert(e.amount>0&&e.amount<=Math.round(b.def.hp*.14));
        assert(!e.stopped||(!b.attack&&!b.zone&&b.stagger>0));
        landed=s.tick;cancelled=Number(e.stopped);
      }
    }
  }
  assert.notEqual(s.phase,'battle');
  assert.equal(!!s.special.return,!!struck);
  assert.equal(!!s.bossHits.return,!!landed);
  if(delay<0)assert(!landed&&!struck);
  if(shown&&s.tick>start+48)assert(landed,'missed prompt at '+[w,gun,level,delay]);
  assert.deepEqual(F.normalize(p).report,p.report);
  assert.equal(Object.values(s.bossHits).reduce((a,c)=>a+c,0),b.def.hp+b.def.armor-b.hp-b.armor);
  return {cracked,offer,struck,landed,cancelled};
}
let offers=0,early=0,stops=0,trials=0;
for(const w of [5,35]){
  const levels=w===5?[1,3,5]:[13,16,21];
  for(const gun of F.gunKeys)for(const [i,level] of levels.entries()){
    const skills=[[],['pierce'],['ram','frost']][i];
    const idle=duel(w,gun,level,skills,-1);
    if(idle.offer)offers++;
    for(const delay of [-2,0,9,21,30,45,56,70,95]){
      const q=duel(w,gun,level,skills,delay);trials++;
      assert.equal(q.cracked,idle.cracked);
      if(delay===30&&q.landed){early++;stops+=q.cancelled;}
    }
  }
}
assert(offers>=24&&early===offers&&stops>9);
console.log('PASS',trials,'shield reactions,',early,'returns at 30 ticks,',stops,'cancelled attacks');
