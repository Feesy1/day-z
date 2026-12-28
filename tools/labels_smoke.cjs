'use strict';
// A dash can happen during a reload. Leave that time-critical gauge,
// the brake cue and the officer's health bar visible over the action.
const assert=require('node:assert/strict');
global.window=global;
global.GameUI={};
require('../js/render/combat_vfx_pass.js');
const r=GameRenderer;
r._getTextStamp=text=>({text,width:32+text.length*16,height:34});
const calls=[];
const ctx={drawImage:(stamp,x,y,w,h)=>calls.push({stamp,x,y,w,h})};
const text=(x,y,s,kind)=>({x,y,text:s,kind,big:true,life:1,maxLife:1});
let runs=0;
for(const width of [640,854,1280,1720])for(const layout of [null,{left:50,right:80,textTop:110}])
for(const phase of ['normal','warn','brake','radio'])for(const x of [3,width*.19,width*.5,width-3]){
  const cam=781,p=cam+x,ground=590;
  const e={time:2,groundY:ground,cameraX:cam,viewWidth:width,viewHeight:720,
    touchLayout:layout,trainBrakeState:phase,texts:[
      text(p,ground-162,'Рывок +$100'),text(p,ground-162,'+$120','comboCash'),
      text(p,ground-164,'×2','crit'),text(p,ground-165,'-18','hurt')
    ]};
  GameUI._radioVisibleUntil=phase==='radio'?3:0;
  calls.length=r._labelCount=0;
  r._reserveLabel(p-59,ground-177,118,27);
  r._reserveLabel(p+45,ground-259,148,38);
  r._drawFloatingTextsPass(ctx,e,cam,cam+width);
  assert(calls.length>=1&&calls.length<=(phase==='normal'?2:1));
  assert.equal(calls[0].stamp.text,'-18');
  assert.equal(ctx.globalAlpha,1);
  for(const [i,c] of calls.entries()){
    assert(c.x>=cam+(layout?.left||0));
    assert(c.x+c.w<=cam+width-(layout?.right||0));
    assert(c.y>=720*(phase==='normal'?0:phase==='radio'?.39:.32));
    assert.notEqual(c.stamp.text,'+$120');
    for(let j=0;j<i+2;j++){
      const b=r._textZones[j];
      assert(c.x+c.w<b.l||c.x>b.r||c.y+c.h<b.t||c.y>b.b);
    }
  }
  runs++;
}
console.log('Text overlaps OK',runs);
