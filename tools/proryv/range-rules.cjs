// An interactive trial must agree with the inventory simulator for every
// supported trigger, including reloads, penetrating rounds and extra shots.
'use strict';
const assert=require('node:assert/strict');
const {DayForge:F}=require('./items'),{Breakthrough:D}=require('./fight');
const clone=p=>JSON.stringify(p);
let checks=0;
for(const gun of F.gunKeys){
 for(const active of [[],['ram','fuse'],['echo','frost','mark'],['arc','mark','pierce']]){
   const p=F.create(454);
   p.wave=22;p.record=21;p.xp=F.threshold(23);p.held=gun;
   p.guns[gun]=F.make(p,'gun',gun,3,'',22);p.wear.pack=F.make(p,'pack','',2,'',21);
   for(const k of active)p.mods[k]=7;
   p.active=active;
   const live=D.create(p),before=clone(p),cfg=F.config(p),weapon=clone(cfg);
   for(const width of [1,3])for(const armor of [0,660])for(const field of [false,true]){
      const t=D.rangeState(cfg,width,armor,field);
      assert(!t.book);assert.notEqual(t.p,live.p);
      for(let i=0;i<360;i++)D.rangeTick(t,true);
      assert(t.shots>0);
      assert.equal(Object.values(t.hits).reduce((a,b)=>a+b,0),D.drill(cfg,width,armor,6,field));
      assert.equal(live.tick,0);assert.equal(before,clone(p));assert.equal(weapon,clone(cfg));
      checks++;
   }
   const idle=D.rangeState(cfg,3);
   for(let i=0;i<300;i++)D.rangeTick(idle,false);
   assert.equal(idle.shots,0);
   D.rangeTick(idle,true);assert.equal(idle.shots,1);
   for(let i=0;i<180;i++)D.rangeTick(idle,false);
   assert.equal(idle.shots,1);
 }
}
for(const state of [F.create(1),F.create(17)]){
 for(let n=0;n<11;n++){
   const snap=clone(state),next=F.upcoming(state);
   assert(next);assert.equal(clone(state),snap);
   const item=F.award(state,'field').item;
   for(const k of ['slot','model','mod','rare'])assert.equal(next[k],item[k]);
   state.queue.length=0;
 }
 assert.equal(F.upcoming(state),null);
}
console.log('PASS',checks,'range simulations, input release, unchanged active save and all disclosed drops');
// Instantiating the firing comparison must not start a renderer or a
// sound source. Compare it to independent trigger pulls, including the
// last two rounds of a short AK burst after the player releases the gun.
{
 const fs=require('node:fs'),vm=require('node:vm');
 const sandbox={Breakthrough:D,window:{addEventListener(){}},document:{addEventListener(){}}};
 vm.runInNewContext(fs.readFileSync(require.resolve('./range.js'),'utf8'),sandbox);
 for(const active of [[],['echo','arc','pierce'],['ram','fuse']]){
   const b=F.create(325);
   b.wave=19;b.record=18;b.xp=F.threshold(23);
   for(const g of F.gunKeys)b.guns[g]=F.make(b,'gun',g,2,'',21);
   for(const k of active)b.mods[k]=7;
   b.active=active;
   const before=clone(b);
   for(const held of F.gunKeys)for(const chosen of F.gunKeys){
     const x=F.config({...b,held}),y=F.config({...b,held:chosen});
     const trial=sandbox.window.ZRange.trainer(y,x);
     const list=held===chosen?[y]:[x,y];
     const lanes=list.map(cfg=>[[1,0],[3,0],[1,1e12]].map(([n,plate])=>{
       const a=D.rangeState(cfg,n,plate);
       a.p.shot=1;return a;
     }));
     for(let i=0;i<460;i++){
       const heldNow=i===0||i>98&&i<218||i>303&&i<367;
       trial.tick(heldNow);
       for(const row of lanes)for(const a of row)D.rangeTick(a,heldNow||a.cfg.gun==='ak47'&&a.p.round%3!==0);
       if(i===18||i===167||i===249||i===459){
         const totals=lanes.map(row=>[row[0].cfg.gun,...row.map(a=>Object.values(a.hits).reduce((u,v)=>u+v,0))]);
         assert.equal(clone(trial.scores()),clone(totals));
         assert.equal(trial.actual.cfg.gun,chosen);
         assert.equal(trial.actual.zombies.reduce((u,z)=>u+z.def.hp-z.hp,0),totals.at(-1)[2]);
       }
     }
     assert.equal(clone(b),before);
   }
 }
 console.log('PASS '+(F.gunKeys.length**2*3)+' side-by-side trials, held trigger, short taps and armour totals');
}
