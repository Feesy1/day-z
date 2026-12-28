'use strict';
// Reversing with the thumb held on the trigger is a common mobile gesture.
// Exercise the same postures used by the shot socket and the painted rig.
const assert=require('node:assert/strict');
const {start,eng:e,save}=require('./scenario.cjs');
require('../js/render/alex_motion.js');
global.ZDPuppet={_resolveHeroKey:()=> 'ref_alex'};
const A=AlexMotion;
let frames=0,worst=0,longest=0,stops=0,backs=0,expected=0;
function sample(p,id){
  const o={time:e.time,player:p,moving:Math.abs(p.vx)>15,moveBlend:p._moveBlend,
    airBlend:p._airBlend,leanBlend:p._leanBlend,animDir:p.animDir};
  const m=A.posture(o);
  A.equip(m,o,id,2.1,GameData.getWeaponStats(id));
  for(const l of m.legs){
    assert(l.ratio<1.00001 && l.sole.h>=-1.0001,JSON.stringify({leg:l,id,t:e.time}));
    assert([...l.hip,...l.knee,...l.ankle].every(Number.isFinite));
    longest=Math.max(longest,l.ratio);
  }
  for(const l of m.arms)assert([...l.elbow,...l.shoulder,...l.wrist,l.pitch].every(Number.isFinite));
  if(m.muzzle)assert([...m.muzzle,m.muzzlePitch].every(Number.isFinite));
  assert(m.head.every(Number.isFinite));
  if(m.dash>.98 && m.dashBack>.98)backs++;
  if(!o.moving && p._alexMotion.stop?.age>=.065){
    const lower=Math.min(...m.legs.map(l=>l.sole.h*A.scale));
    worst=Math.max(worst,lower);
    assert(lower<.5,'no planted boot '+lower);
    stops++;
  }
  frames++;
  return m;
}
for(const {id} of GameData.WEAPONS)for(const fps of [30,60,120])for(const direction of [-1,1]){
  const p=start(1,'reach');
  e.route=null;
  e.keys={};
  EnemySystem.day1Spawned=10;
  p.x=1120;
  p.facing=e.lastMoveDir=direction;
  save.state.ammo[id]=850;
  save.state.ownedWeapons[id]=5;
  p.equipped=[id];p.activeWeaponId=id;
  p.mags=WeaponSystem.initMagazines([id],null,null);
  Object.assign(save.state.tutorialsDone,{activeReload:true,dashDone:true});
  PropsSystem.barrels.length=PropsSystem.streetHazards.length=0;
  const dt=1/fps;
  for(let i=0;i<fps*3;i++){
    const t=i/fps;
    e.touchState.fire=t>=.42 && t<1.59;
    e.touchState.aim=-direction;
    const move=t<.95?direction:t<1.87?-direction:t<2.2?0:t<2.69?direction:0;
    e.touchState.left=move===-1;
    e.touchState.right=move===1;
    if(i===Math.round(.63*fps))assert(e.triggerDash());
    if(i===Math.round(1.48*fps)){
      p.invuln=0;
      PlayerSystem.damagePlayer(34,e,p.x-170*direction);
      expected++;
      assert.equal(p.struck.side,-direction);
    }
    if(i===Math.round(1.68*fps))e.triggerReload();
    e.time=e.elapsed=(i+1)/fps;
    PlayerSystem.update(dt,e);
    const m=sample(p,id);
    if(t>.72&&t<.8)assert(m.dashBack>.97);
    if(t>2.968)assert(Math.abs(m.turn)+m.stop+m.dash<.01);
  }
}
assert(stops>500&&backs>250&&expected===138);
console.log('Alex pose checks',{frames,stops,backs,longest,worst});