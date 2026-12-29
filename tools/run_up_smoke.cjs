'use strict';
// A shoulder strike needs a real run-up. Test distance and the painted pose
// on an overpass, indoors and on the roof, with no attack or dash button.
const assert=require('node:assert/strict');
const {eng:e,save:s,missions}=require('./scenario.cjs');
require('../js/render/alex_motion.js');
global.ZDPuppet={_resolveHeroKey:()=> 'ref_alex',visualHeight:z=>z.height};
function enter(id){
  const c=Itinerary.mission(id);
  e.stopMission();
  s.resetAll();
  GameUI.touchVisible=global.__IS_MOBILE_DEVICE__=true;
  s.state.prologueDone=true;
  s.state.unlockedDay=c.day;
  for(const x of missions){
    if(x.missionId===id)break;
    s.state.clearedPins[x.missionId]=true;
  }
  s.state.journey={id,atSite:false,arrived:true};
  e.setViewport(1138,474,true);
  e.startMission(Journey.options());
  return e.player;
}
let frames=0,contacts=0,tumbles=0;
function pose(p){
  const o={time:e.time,player:p,moving:Math.abs(p.vx)>15,moveBlend:p._moveBlend,
    airBlend:p._airBlend,leanBlend:p._leanBlend,animDir:p.animDir};
  const m=AlexMotion.posture(o);
  AlexMotion.equip(m,o,p.activeWeaponId,2.1,GameData.getWeaponStats(p.activeWeaponId));
  for(const l of m.legs){
    assert(l.ratio<1.00001&&l.sole.h>=-1.0001,'overextended leg');
    assert([...l.hip,...l.knee,...l.ankle].every(Number.isFinite));
  }
  for(const a of m.arms)assert([...a.elbow,...a.shoulder,...a.wrist,a.pitch].every(Number.isFinite));
  frames++;
  return m;
}
EventBus.on('journey:shoulder',v=>{
  const p=e.player;
  assert(v.x+13>=p.x&&v.x+13-p.x<=71.001);
  assert(v.low===p.runUp.low);
  contacts++;
});
for(const fps of [20,30,60,120]){
  const dt=1/fps;
  for(const id of ['d3_m0','d8_m1','d18_m0']){
    const p=enter(id),initial=p.hp,count=contacts;
    let top=0,impact=0,wind=0;
    while(e.onRoad&&e.time<6){
      Object.assign(e.touchState,{right:true,left:false,fire:false});
      e.update(dt);
      const m=pose(p);
      const r=p.runUp;
      top=Math.max(top,p.vx);
      impact=Math.max(impact,m.shoulder);
      if(r?.wind>.2){
        assert.equal(r.low,id==='d18_m0');
        wind++;
      }
      if(r?.hit>=0&&e.time-r.hit>.33)break;
    }
    assert(top>=370&&top<=427);
    assert.equal(contacts-count,1,id+' shoulder at '+fps);
    assert(impact>.9&&wind>=1,'did not lean into contact');
    assert.equal(p.hp,initial);
    for(const body of e.corpses)if(body.shoulder){
      assert(body.restDir===1&&body.x>body.pierThrow.start+62);
      tumbles++;
    }
  }
  const p=enter('d8_m1');
  e.touchState.right=true;
  for(let i=0;i<fps*1.6;i++)e.update(dt);
  assert(p.runUp.power>.86);
  e.touchState.right=false;
  e.update(dt);
  assert.equal(p.vx,0);
  assert.equal(p.runUp.clear,0);
  e.touchState.left=true;
  e.update(dt);
  assert(p.vx<0&&p.vx>-300);
  assert(e.triggerDash());
  e.update(dt);
  assert(p.dashFrom!=null&&!p.runUp.wind);
}
// Never accelerate on a lock, by holding still, or into a shield.
const p=enter('d8_m1'),t=e.journey;
const start=e.time;
e.zombies.length=0;
p.x=t.entry+490;
p.facing=1;
for(let i=0;i<90;i++)assert.equal(RunUp.speed(e,p,1/30,1,232),232);
t.locked=true;
for(let i=0;i<90;i++){
  p.x+=7;
  assert.equal(RunUp.speed(e,p,1/30,1,232),232);
}
t.locked=false;
for(const z of [{type:'tank'},{type:'exploder'},{type:'riot',armor:80,hasShield:true},{isBoss:true}]){
  e.zombies[0]={hp:120,x:p.x+60,...z};
  Object.assign(p.runUp,{power:1,wind:1,clear:425});
  p.vx=382;
  RunUp.speed(e,p,1/30,1,232);
  assert.equal(p.runUp.clear,0);
  assert.equal(p.runUp.wind,0);
  p.runUp.wind=1;
  RunUp.check(e,p.x-8);
  assert.equal(e.zombies[0].hp,120);
}
assert(start===e.time&&contacts===12&&tumbles>=4);
console.log('Run-up OK',frames,'poses,',contacts,'contacts,',tumbles,'forward tumbles.');
