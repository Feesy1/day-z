'use strict';
// A single shot can either release the cable or detonate a packed barrel.
// Drive the real input simulation from the foot of the pier through the blast.
const assert=require('node:assert/strict');
const {eng:e,save}=require('./scenario.cjs');
const counts={},scenes=[];
for(const k of ['latch','ram','splash']){
  EventBus.on('pier:'+k,()=>counts[k]=(counts[k]||0)+1);
}
function play(width,rate,mobile,style){
  e.stopMission();
  save.resetAll();
  counts.ram=counts.latch=counts.splash=0;
  GameUI.touchVisible=global.__IS_MOBILE_DEVICE__=mobile;
  e.setViewport(width,Math.round(width*(mobile?.459:.5625)),mobile);
  e.startMission(Journey.options());
  const s=e.shore,p=e.player,dt=1/rate;
  const ready=style==='wait',ram=style==='ram',back=style==='back';
  let onScreen=NaN, killed=0, gap=0, n=0, group=0, lastX=0;
  for(let i=0;i<rate*23&&!e.ended;i++){
    const drum=s.beat==='drum';
    const move=drum&&!s.blast?(ram?1:back&&s.haul?-1:0):1;
    const fire=drum&&!s.blast?(!ready||s.ready):e.zombies.some(z=>z.x-p.x<474);
    if(mobile)Object.assign(e.touchState,{right:move===1,left:move===-1,aim:1,fire});
    else Object.assign(e.keys,{KeyD:move===1,KeyA:move===-1,Space:fire});
    e.update(dt);
    if(s.haul){
      assert(s.drum.x>=lastX,'cart moved backwards');
      lastX=s.drum.x;
    }
    if(s.ready&&ready){
      const tail=Math.max(...e.zombies.map(z=>z.x));
      group=Math.round(width+e.cameraX-tail);
    }
    if(s.blast&&!n){
      onScreen=Math.round(width+e.cameraX-s.blast.x);
      killed=s.barrelKills;
      gap=Math.round(s.blast.x-p.x);
      n=1;
    }
    if(s.blast&&e.time-s.blast.t>1.3)break;
  }
  const proof={width,rate,mobile,style,n,group,onScreen,killed,gap,dx:Math.round(s.haul?.dx||0),...counts};
  scenes.push(proof);
  const check=(c,msg)=>assert(c,msg+' '+JSON.stringify(proof));
  check(n,'missing blast');
  check(counts.ram===+!ready&&counts.ram===counts.latch,'detonated twice or skipped the stop');
  check(killed===(ready?4:2),'wrong number hit');
  check(counts.splash===(ready?2:1),'wrong number of splashes');
  check(!PropsSystem.barrels.includes(s.drum),'live barrel');
  check(!e.corpses.some(b=>b.waterFlight),'floating corpse');
  check(onScreen>32,'hidden collision');
  if(ready)check(group>=5,'last zombie hidden at the aim cue');
}
for(const width of [814,885,1138,1280]){
  for(const rate of [20,30,60,120]){
    for(const style of ['hold','wait','ram','back'])play(width,rate,width!==1280,style);
  }
}
console.log('Pier',scenes.length,'runs, nearest collision to edge',Math.min(...scenes.map(s=>s.onScreen)));