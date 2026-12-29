'use strict';
// Play each roadside encounter on both sets of controls. Leave unrelated
// roadside spawns to the full playthrough. Here we can put a specific heavy
// target in the path of a chair, and check its actual contact frame.
const assert=require('node:assert/strict');
const {eng:e,save:s,missions,start}=require('./scenario.cjs');
require('../js/render/alex_motion.js');
global.ZDPuppet={_resolveHeroKey:()=> 'ref_alex',visualHeight:z=>z.height};
const days=[3,12,16,23,27];
const counts={3:1,12:1,16:1,23:2,27:2};
let handCount=0,maxMiss=0;
let events,contacts,complete=0,poses=0,towed=0,boosts=0,release=0,stops=0;
for(const kind of ['brake','hook','push','pull','catch','roll','snap','reel','load']){
  EventBus.on('convoy:'+kind,a=>{events.push(kind);if(kind==='roll')contacts.push([e.time,a.cart.x]);});
}
function enter(day,width,restore){
  const id='d'+day+'_m0';
  e.stopMission();
  s.resetAll();
  const mobile=width!==1280;
  GameUI.touchVisible=global.__IS_MOBILE_DEVICE__=mobile;
  s.state.prologueDone=true;
  s.state.unlockedDay=day;
  for(const x of missions){
    if(x.missionId===id)break;
    s.state.clearedPins[x.missionId]=true;
  }
  s.state.journey={id,atSite:true,arrived:true,way:restore?{n:1,hull:572}:undefined};
  e.setViewport(width,mobile?456:720,mobile);
  e.startMission(Journey.options());
  events=[];contacts=[];
  return e.convoyVan;
}
function pose(p){
  const o={time:e.time,player:p,moving:Math.abs(p.vx)>15,moveBlend:p._moveBlend,
    airBlend:p._airBlend,leanBlend:p._leanBlend,animDir:p.animDir,flipX:p.facing};
  const m=AlexMotion.posture(o);
  AlexMotion.equip(m,o,p.activeWeaponId,2.1,GameData.getWeaponStats(p.activeWeaponId));
  for(const l of m.legs){
    assert(l.ratio<1.00001&&l.sole.h>=-1.0001,'overextended leg');
    assert([...l.hip,...l.knee,...l.ankle].every(Number.isFinite));
  }
  for(const a of m.arms)assert([...a.elbow,...a.shoulder,...a.wrist,a.pitch].every(Number.isFinite));
  if(m.touching>.998&&p.cartGrip&&p.facing===1&&p.cartGrip.at===e.time){
    const arm=m.arms[0],A=arm.pitch,w=AlexMotion.pr(arm.wrist),s=AlexMotion.scale;
    const dx=(w[0]+65*Math.cos(A)+22*Math.sin(A))*s+p.x-p.cartGrip.x;
    const dy=(w[1]-22*Math.cos(A)+65*Math.sin(A))*s-p.jumpZ-p.cartGrip.y;
    maxMiss=Math.max(maxMiss,Math.hypot(dx,dy));handCount++;
  }
  poses++;
}
function control(dir){
  if(GameUI.touchVisible)Object.assign(e.touchState,{right:dir>0,left:dir<0});
  else Object.assign(e.keys,{KeyD:dir>0,KeyA:dir<0});
  if(dir)e.lastMoveDir=dir;
}
function encounter(day,n,width,hz,dash){
  const dt=1/hz;
  const v=enter(day,width,false);
  const p=e.player;
  v.nextRaid=v.raids.length;
  assert.equal(v.aid.plan.length,counts[day]);
  const [stop,kind,target]=v.aid.plan[n];
  v.aid.done=v.aid.n=n;
  v.x=stop-201;v.curSpeed=dash?221:101;v.charge=3;v.armTime=.18;
  p.x=v.x+74;
  const q={barrels:[],spawnBuffDrop:()=>{}};
  const tick=()=>{
    e.time+=dt;
    const px=p.x,x=v.x;
    PlayerSystem.update(dt,e);
    Convoy.update(dt,e,v,q);
    assert(v.x>=x&&v.x-x<=dt*552+1,'sudden move of chassis');
    assert(Math.abs(p.x-px)<1042*dt+1,'unexpected player warp at '+[day,n,width,hz,dash,e.time,p.x,px]);
    if(v.job?.cart){
      const c=v.job.cart;
      assert(Number.isFinite(c.x+c.lift+c.wheels+c.spin+c.dx));
      assert(c.lift>=-1e-6&&c.lift<252);
      if(v.job.phase==='haul'&&!v.job.reel)assert((c.x-p.x)*v.job.dir<=185);
    }
    if(v.job)for(const ru of [true,false]){
      const txt=Roadside.hint(e,v,ru);
      assert(txt&&txt.length<20);
    }
    pose(p);
  };
  control(0);tick();
  const a=v.job;
  assert(a&&a.kind===kind);
  for(let i=0;i<hz*3;i++)tick();
  assert.equal(v.job,a,'a time limit cleared the encounter');
  assert(Math.abs(v.x-stop)<.01&&v.curSpeed===0);
  assert.equal(v.charge,3);
  assert.equal(v.rushId,0);
  stops++;
  let sent=false,rested=false,backed=false,bandit;
  for(let i=0;i<hz*12 && v.job;i++){
    const spool=a.phase==='haul',press=a.kind==='push'&&a.far;
    const goal=Roadside.goal(v);
    const dir=Math.sign(goal-p.x);
    control(dir);
    if(!dash&&!rested&&(spool&&a.taut>.23||press&&v.x>stop+49)){
      rested=true;
      control(0);
      for(let j=0;j<hz*.48;j++)tick();
      assert.equal(a,v.job);
      control(dir);
    }
    if(!backed&&!dash&&press&&v.x>stop+66){
      backed=true;control(-1);
      const old=v.x;
      for(let j=0;j<hz*.31;j++)tick();
      assert.equal(v.x,old);control(1);
    }
    if(dash&&!sent&&(spool||press&&p.x>v.x-346)){
      if(spool){
        e.zombies.length=0;
        bandit=EnemySystem.spawnZombieAt(v.x+a.dir*281,'tank',10,e);
      }
      assert.equal(e.triggerDash(),true);
      sent=true;
    }
    tick();
  }
  const desc=[day,n,width,hz,dash,events,p.x,v.x];
  assert(!v.job,desc);
  assert.equal(v.aid.done,n+1);
  assert.equal(v.rushId,1);
  assert(v.rush>1.92);
  assert.equal(events.filter(x=>x==='hook').length,1,desc);
  if(kind==='push'){
    assert(v.x>=stop+target);
    assert.equal(events.filter(x=>x==='push').length,1);
    assert.equal(events.filter(x=>x==='snap').length,1);
    if(dash){assert(a.boost!=null);boosts++;}
    else assert(rested&&backed);
  }else{
    assert.equal(events.filter(x=>x==='load').length,1);
    assert.equal(events.filter(x=>x==='catch').length,1);
    assert(!p.tow);
    if(dash){
      assert.equal(events.filter(x=>x==='reel').length,1,desc);
      assert.equal(a.hits,1,desc);
      assert.equal(contacts.length,1,desc);
      assert.equal(bandit.roller,a);
      assert(bandit.hp<bandit.maxHp);
      assert(Math.abs(contacts[0][1]-bandit.x)<=90);
      release++;
    }else{
      assert(!a.reel&&rested);
      towed++;
    }
    if(day===3)assert(PropsSystem.shieldTimer>3);
    if(day===16)assert(v.aid.beam>e.time+6);
    if(day===23)assert(PropsSystem.dmgBoostTimer>5);
    if(day===27)assert.equal(events.filter(x=>x==='pull').length,1);
  }
  complete++;
}
for(const day of days){
  start(day,'convoy');
  assert(!e.convoyVan.aid,'classic encounter was replaced');
  for(const width of [885,1138,1280]){
    const v=enter(day,width,true);
    assert.equal(v.hp,572);
    const past=v.aid.plan.filter(a=>a[0]<v.x).length;
    assert.equal(v.aid.n,past);
    assert.equal(v.aid.done,past);
    assert(!v.job&&!e.player.tow);
    for(const hz of [20,30,60,120])for(const dash of [false,true])
      for(let n=0;n<counts[day];n++)encounter(day,n,width,hz,dash);
  }
}
assert.equal(complete,168);
assert(handCount>2400&&maxMiss<1);
console.log('Roadside escort OK',{complete,poses,stops,towed,boosts,release,handCount,maxMiss});
