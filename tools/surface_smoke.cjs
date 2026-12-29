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
for(const name of ['district','set_piece','field_art','road_cone','road_scatter','road_world','ground_contact','road_cast','road_mesh','alex_motion','alex_sculpt','alex_gear']){
  const file=path.resolve(__dirname,'../js/render',name+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
}
let saved=0,painted=0;
const ctx={
  save(){saved++;},restore(){assert.ok(--saved>=0);},
  stroke(){painted++;},fill(){painted++;},beginPath(){},closePath(){}
};
for(const name of ['translate','rotate','scale','moveTo','lineTo','fillRect','strokeRect','ellipse','quadraticCurveTo'])
  ctx[name]=(...args)=>{if(!args.every(Number.isFinite))throw Error(name+args);};
sandbox.document={createElement(){
  return {getContext(){const g=Object.create(ctx);g.canvas=this;g.globalAlpha=1;return g;}};
}};
sandbox.Path2D=class Path2D{
  constructor(path){assert.ok(!/NaN|Infinity/.test(path));}
};
ctx.globalAlpha=1;
for(const name of ['transform','arc','bezierCurveTo','rect']){
  ctx[name]=(...args)=>{assert.ok(args.every(Number.isFinite),name+args);};
}
ctx.createLinearGradient=()=>({addColorStop(){}});
ctx.clip=()=>{};
ctx.drawImage=(img,...args)=>{
  assert.ok(img.width>0&&img.height>0);
  assert.ok(args.every(Number.isFinite));
  if(args.length===8){
    assert.ok(args[0]>=0&&args[1]>=0&&args[0]+args[2]<=img.width+.01&&args[1]+args[3]<=img.height+.01);
  }
  painted++;
};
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
  const train=key==='train';
  const surface=w.RoadWorld.prepare(e,null,train);
  // The river planks use a shorter repeat and a double-density ink layer.
  assert.equal(surface.width,key==='pier'?1070*2:options.w);
  if(key==='pier')assert.equal(surface.height,126*2);
  assert.ok(surface.height>=65);
  const before=w.RoadWorld.passes;
  for(let i=-6;i<=20;i++){
    e.time=i+7;e.cameraX=i*984;
    fire('combat:land',{landingX:e.cameraX+131,heavy:true,fallDir:1});
    w.RoadWorld.draw(ctx,e,e.viewWidth,720,null,train);
    w.GroundContact.draw(ctx,e);
    assert.equal(saved,0);
  }
  assert.equal(w.RoadWorld.passes-before,27);
  assert.equal(w.RoadWorld.prepare(e,null,train),surface);
  assert.equal(w.RoadWorld.triangles,0);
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

// Check the drum as the camera passes its centre. No renderer may use
// combat RNG, change the barrel's collider or carry fragments into a retry.
const motion={matches:false};
w.matchMedia=()=>motion;
w.CombatSignals={glow(){}};
w.PropDepth={ground(){}};
const drumFile=path.resolve(__dirname,'../js/render/fuel_drum.js');
vm.runInContext(fs.readFileSync(drumFile,'utf8'),sandbox,{filename:drumFile});
let cans=0;
for(const motionless of [true,false])for(const reduced of [true,false]){
  motion.matches=motionless;w.VfxSystem.reduced=reduced;
  e.player={x:170};
  e.barrels=[];
  e.time=2.3;
  for(const key of ['suburbs','docks','pier','quarantine']){
    e.biomeKey=key;
    for(const delta of [-896,-580,-232,0,287,600,896]){
      for(const hp of [1,26,42]){
        const b=Object.freeze({x:873,y:490,pier:key==='pier',hp,maxHp:42,
          hitFlash:hp===1?.06:0,strikeAt:2.22,strikeFrom:delta<0?-1:1});
        e.cameraX=b.x-delta-e.viewWidth*.5;
        w.FuelDrum.draw(ctx,b,e.time);
        assert.equal(saved,0);
        const t=w.FuelDrum.target(e,b.x,b.y);
        assert.ok(Math.abs(t.x-b.x)<=28&&t.y>b.y-55&&t.y<b.y-38);
        cans++;
      }
    }
  }
  fire('barrel:break',{x:220,strikeFrom:1});
  for(let j=0;j<=79;j++){
    const n=painted;e.time=2.3+j/60;
    w.FuelDrum.debris(ctx,e,-50,600);
    assert.ok(painted>n);
    assert.equal(saved,0);
  }
  e.barrels=[];
  const old=painted;
  w.FuelDrum.debris(ctx,e,-50,600);
  assert.equal(painted,old,'empty checkpoint inherited an exploded barrel');
}
console.log('Fuel drums and tread marks OK',{cans});
