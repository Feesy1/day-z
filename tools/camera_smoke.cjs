'use strict';
const assert=require('node:assert/strict');
const {start,eng:e}=require('./scenario.cjs');
const rates=[20,30,60,90,120],layouts=[[1280,720,false],[1138,526,true],[798,665,true]];
let samples=0,runs=0,minRoom=1,maxRoom=0,minForward=1;
for(const hz of rates)for(const [width,height,mobile] of layouts)for(const type of ['bio_retrieval','purge_nests'])for(const reduced of [true,false]){
  const p=start(2,type,{width,height,mobile});
  VfxSystem.reduced=reduced;
  const dt=1/hz;
  p.x=244;e.cameraX=p.x-.45*width;
  function travel(v,n,forward=false){
    for(let i=0;i<Math.round(hz*n);i++){
      p.x+=dt*v;
      e.time+=dt;
      e._followObjective(dt);
      const x=(p.x-e.cameraX)/e.viewWidth;
      minRoom=Math.min(minRoom,x);maxRoom=Math.max(maxRoom,x);
      assert(x>.205&&x<.795,'occluded by controls '+[hz,width,v,x]);
      if(forward&&i>hz*.61){
        const ahead=v>0?1-x:x;
        minForward=Math.min(minForward,ahead);
        assert(ahead>.51,'too little space to see the next enemy '+[hz,width,v,x]);
      }
      samples++;
    }
  }
  p.facing=1;
  travel(325,1.8,true);
  travel(1040,.21);
  p.facing=-1;
  if(type==='bio_retrieval')PropsSystem.carryingBioCase=true;
  travel(-302,2,true);
  travel(0,.92);
  const x=e.cameraX;
  for(let i=0;i<20;i++){
    p.facing*=-1;
    p._lastFireAt=e.time;
    travel(0,.2);
  }
  assert(Math.abs(e.cameraX-x)<width*.104,'camera keeps hunting while turning in place');
  travel(0,1.8);
  const settled=e.cameraX;
  travel(0,2);
  assert(Math.abs(e.cameraX-settled)<.02);
  e.setViewport(height+455,width*.61,true);
  travel(0,.65);
  p.facing=1;
  travel(345,1.3,true);
  runs++;
}
console.log('PASS objective camera', {samples,runs,minRoom,maxRoom,minForward});