'use strict';
const assert=require('node:assert/strict');
const {eng:e,save}=require('./scenario.cjs');
require('../js/render/alex_motion.js');
global.ZDPuppet={_resolveHeroKey:()=> 'ref_alex',visualHeight:z=>z.height};
const A=AlexMotion;
let last,hits=0,stacks=0,poses=0,touch=0;
EventBus.on('journey:kick',h=>{last=h;hits++;});
EventBus.on('dash:crash',()=>stacks++);
function begin(dir,phone){
  e.stopMission();
  save.resetAll();
  Object.assign(save.state,{prologueDone:true,unlockedDay:1,journey:{id:'d1_m1',atSite:true}});
  save.state.clearedPins.d1_m0=true;
  e.setViewport(phone?1057:1280,phone?487:720,phone);
  e.startMission(Journey.options());
  e.route=null;e.journey.wait=false;
  EnemySystem.spawnTimer=1e6;
  EnemySystem.day1Spawned=10;
  e.player.x=695;e.player.facing=dir;e.cameraX=122;
  e.journey.lastX=e.player.x;
  e.zombies.length=0;
  e.streetHazards.length=0;
  last=null;
  return e.player;
}
function sample(p){
  const o={time:e.time,player:p,moving:Math.abs(p.vx)>15,moveBlend:p._moveBlend,
    airBlend:p._airBlend,leanBlend:p._leanBlend,animDir:p.animDir};
  const m=A.posture(o);
  A.equip(m,o,p.activeWeaponId,2.1,GameData.getWeaponStats(p.activeWeaponId));
  for(const l of m.legs){
    assert(l.ratio<1.00001 && l.sole.h>=-1.0001,JSON.stringify({leg:l,t:e.time}));
    assert([...l.hip,...l.knee,...l.ankle].every(Number.isFinite));
  }
  assert([...m.muzzle,m.muzzlePitch].every(Number.isFinite));
  const lead=m.legs[1];
  if(p.frontKick&&e.time-p.frontKick.at>.111&&e.time-p.frontKick.at<.15){
    assert(m.legs[0].sole.h<1.2,'support boot off road');
    assert(A.pr(lead.ankle)[0]*A.scale>43,'short extension');
  }
  poses++;
}
for(const phone of [false,true])for(const dir of [-1,1])for(const hz of [20,30,60,120]){
  const dt=1/hz;
  function go(mx,n,fire=false){
    for(let i=0;i<n;i++){
      if(phone)Object.assign(e.touchState,{right:mx>0,left:mx<0,fire});
      else Object.assign(e.keys,{KeyD:mx>0,KeyA:mx<0,Space:fire});
      e.lastMoveDir=mx;
      e.update(dt);sample(e.player);
    }
  }
  const spawn=(d,type='walker')=>{
    const z=EnemySystem.spawnZombieAt(e.player.x+d*dir,type,1,e);
    z.attackTimer=1;
    return z;
  };
  const n=Math.ceil(.25*hz);
  let p=begin(dir,phone);
  const c=spawn(129),d=spawn(224);
  const reach=stacks;
  go(-dir,n);
  assert(p.stepOut?.ready,'no charge');
  go(dir,Math.ceil(.71*hz));
  assert(last&&last.dir===dir&&last.solid===false,'missed '+[phone,dir,hz]);
  assert(c.hp<c.maxHp&&c.exposedTimer>0);
  assert(d.hp<d.maxHp&&stacks===reach+1,'second body');
  assert.equal(p.hp,p.maxHp);
  assert(save.state.tutorialsDone.boot);
  assert(!p.frontKick);
  if(phone)touch++;
  const count=hits;
  go(-dir,n);go(dir,Math.ceil(.42*hz));
  assert.equal(count,hits);
  p=begin(dir,phone);
  const shield=spawn(135);
  shield.hasShield=true;shield.armor=207;
  go(-dir,n);go(dir,Math.ceil(.51*hz));
  assert(last?.solid&&shield.armor>0&&!shield._dead);
  assert(shield.exposedTimer>0);
  p=begin(dir,phone);
  const old=spawn(120);
  go(dir,hz);
  assert(!last&&!p.frontKick&&old.hp===old.maxHp);
  p=begin(dir,phone);
  spawn(137);
  go(-dir,Math.max(1,Math.floor(.12*hz)));go(dir,Math.ceil(.7*hz));
  assert(!last&&!p.frontKick,'tap is too short');
  p=begin(dir,phone);
  spawn(157);
  go(-dir,n);go(0,hz);go(dir,Math.ceil(.72*hz));
  assert(!last&&!p.frontKick,'late step');
  p=begin(dir,phone);
  spawn(118);
  go(-dir,n);go(dir,Math.ceil(.35*hz));
  assert(last);
  go(0,Math.ceil(.25*hz),true);
  assert(e.player._prevWantShoot);
  p=begin(dir,phone);
  const slipping=spawn(126);
  go(-dir,n);
  for(let i=0;i<hz&&!p.frontKick;i++)go(dir,1);
  assert(p.frontKick);
  slipping.x+=dir*418;
  go(dir,Math.ceil(.65*hz));
  assert(!last&&slipping.hp===slipping.maxHp,'miss counted as a hit');
  p=begin(dir,phone);
  spawn(122);
  go(-dir,n);e.triggerDash();go(dir,hz);
  assert(!last&&!p.frontKick,'dash stacks with kick');
  p=begin(dir,phone);
  const boss=spawn(122);boss.isMiniBoss=true;
  go(-dir,n);go(dir,Math.ceil(.51*hz));
  assert(!last&&!p.frontKick);
  p=begin(dir,phone);
  spawn(122);
  go(-dir,n);
  Crowd.footwork(e,p.x,dir,true);
  assert(!p.stepOut&&!p.frontKick);
}
console.log('Footwork', {hits,stacks,poses,touch});
