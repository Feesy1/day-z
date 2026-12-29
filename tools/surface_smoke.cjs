// Run with node tools/surface_smoke.cjs. No GPU or game save is needed.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const vm=require('node:vm');
const fs=require('node:fs');
const listeners={};
const e={active:true,time:0,groundY:520,viewWidth:1150,cameraX:0,player:{x:343,vx:0}};
const w={
  GameEngine:e,VfxSystem:{reduced:false},GameData:{BIOMES:{suburbs:{rain:false}}},
  EventBus:{on(id,fn){(listeners[id] ||= []).push(fn);}},
  Detonation:{light:{power:0,x:0}},ArtRemaster:{_lampsCache:[],_muzzleFloor:0,_muzzleX:0}
};
const sandbox=vm.createContext({window:w,console});
vm.runInContext("Math.random=()=>{throw Error('Rendering changed gameplay RNG')}",sandbox);
for(const name of ['district','road_cone','road_scatter','ground_contact','road_cast','road_mesh','alex_motion']){
  const file=path.resolve(__dirname,'../js/render',name+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
}
let saved=0,painted=0;
const ctx={
  save(){saved++;},restore(){assert.ok(--saved>=0);},
  stroke(){painted++;},fill(){painted++;},beginPath(){},closePath(){}
};
for(const name of ['translate','rotate','scale','moveTo','lineTo','fillRect','ellipse','quadraticCurveTo'])
  ctx[name]=(...args)=>{if(!args.every(Number.isFinite))throw Error(name+args);};
function fire(name,payload){
  for(const fn of listeners[name]||[])fn(payload);
}
const draw=w.RoadCone.draw;
let last;
w.RoadCone.draw=(c,p,...args)=>{
  if(p.home===580)last={x:p.x,z:p.z,a:p.angle,h:p.height};
  draw(c,p,...args);
};
function fly(fps,reduced){
  w.VfxSystem.reduced=reduced;e.player={x:390,vx:0};
  const surface={w:1920,key:'suburbs'};
  function step(t){
    e.time=t;w.RoadScatter.draw(ctx,e,surface);
    assert.equal(saved,0);assert.ok(last);
    return last;
  }
  const start=step(.02);
  e.time=.25;
  fire('combat:explosion',{x:530,radius:204});
  for(let i=1;i<fps*.25;i++)step(.25+i/fps);
  const mid=step(.5);
  assert.deepEqual(step(.5),mid);
  assert.ok(mid.h>17&&mid.x>start.x+40);
  for(let i=1;i<fps*1.25;i++)step(.5+i/fps);
  const end=step(2);
  assert.equal(end.h,0);
  assert.ok(Math.abs((end.a%(2*Math.PI))-w.RoadCone.rest)<1e-6);
  e.player={x:300,vx:0};
  assert.deepEqual(step(.02),start,'retry inherited previous damage');
  return [mid,end];
}
for(const reduced of [true,false]){
  const expected=fly(30,reduced);
  for(const rate of [60,120])assert.deepEqual(fly(rate,reduced),expected);
}
for(const key of ['suburbs','downtown','industrial','slaughter','factory','reactor','highway','overpass','quarantine','subway','train','docks','pier']){
  const options={key,w:key==='train'?1496:1920,mat:['',0x909394,0xdedbc3],
    back:key==='train'?-88:key==='pier'?-130:-166,front:key==='train'?43:key==='pier'?125:178};
  const {points,indices}=w.RoadMesh.build(options);
  assert.equal(points.length%7,0);
  assert.ok(points.every(Number.isFinite));
  assert.ok(points.length/7<65536,'strip exceeded index buffer');
  const sites=w.RoadCast.sites[key];
  const hits=new Set();
  for(let i=0;i<points.length;i+=7){
    if(points[i+6]!==8)continue;
    const slot=sites?.find(([x,,len])=>points[i]>=x&&points[i]<=x+len);
    assert.ok(slot,'geometry outside painted area');
    const y=w.RoadCast.baseline-points[i+1]*w.RoadCast.scale;
    assert.ok(y>=256&&y<352,'casting overlaps the kerb');
    hits.add(slot);
  }
  assert.equal(hits.size,sites?.length||0,key);
  assert.ok(indices.length%3===0 && indices.every(id=>id<points.length/7));
  e.player={x:368,vx:0};e.biomeKey=key;
  for(let i=-6;i<=20;i++){
    e.time=i+7;e.cameraX=i*984;
    fire('combat:land',{landingX:e.cameraX+131,heavy:true,fallDir:1});
    w.RoadScatter.draw(ctx,e,options);
    w.GroundContact.draw(ctx,e);
    assert.equal(saved,0);
  }
}
let hits=0,err=0,lift=0;
for(const fps of [30,60,120])for(const facing of [-1,1])for(const speed of [103,172,251,-148,-215]){
  const motion=w.AlexMotion;
  const p={activeWeaponId:'ak47',x:0,y:500,vx:speed*facing,facing,animDir:Math.sign(speed),_moveBlend:1};
  const dt=1/fps;
  for(let f=0;f<3*fps;f++){
    const dx=p.vx*dt;
    p.x+=dx;
    const step=motion.advance(p,Math.abs(dx),dt);
    if(!step)continue;
    const pose=motion.posture({player:p,moving:true,time:f*dt,moveBlend:1});
    const sole=pose.legs[step>0?1:0].sole;
    const expected=p.x+facing*motion.scale*(motion.pr(sole.point)[0]+sole.tx);
    err=Math.max(err,Math.abs(p._alexMotion.contactX-expected));
    lift=Math.max(lift,Math.abs(sole.h)*motion.scale);
    w.GroundContact.alex(ctx,p,pose);hits++;
  }
}
assert.ok(err<.01&&lift<.2,JSON.stringify({err,lift}));
assert.ok(painted>0&&hits>190);assert.equal(saved,0);
console.log('Road surfaces and movable cones OK',{hits,err,lift});