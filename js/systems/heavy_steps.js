// Reactor bosses share a 100-unit rig. Feet move along the ground by the
// exact distance the body advanced, including slow fields and charge ramps.
(function(global){
  'use strict';
  const {min,max,sin,cos,sqrt,acos,atan2,PI}=Math;
  const period=35.2, stride=26.4;
  const support=.6;
  const heel=7.1,calf=14.5;
  const limit=t=>min(1,max(0,t));
  const mix=(a,b,t)=>a+(b-a)*t;
  function scale(z){return (z.height||380)*.0108;}
  function active(z){return z.type==='colossus'||z.type==='overlord';}
  function advance(z,e,before){
    const dist=Math.abs(z.x-before);
    if(!(dist>0)||dist>z.height*.6||z.jumpZ>0||z.entrance||z.state==='overlord_jump')return;
    const huge=active(z);
    const span=huge?period:stride;
    const sc=scale(z),stepLength=span*.5;
    const prev=z.walkDistance||0;
    z.walkDistance=prev+dist;
    if(z.isMiniBoss)return;
    const step=Math.floor(z.walkDistance/(stepLength*sc));
    if(step<=Math.floor(prev/(stepLength*sc)))return;
    // The full face of the boot touches down before its centre passes
    // under the hip. The dust and the audio share this exact contact.
    const left=step%2===0;
    const after=z.walkDistance-step*stepLength*sc;
    const x=z.x+z.facing*((span*support*.5+2.6)*sc-after);
    if(x<e.cameraX-65||x>e.cameraX+e.viewWidth+65||e.time-z.lastTread<.108)return;
    z.lastTread=e.time;
    const rush=z.state!=='chase';
    global.VfxSystem.spawnDust(x,z.y+1,-z.facing*(rush?47:23),rush?9:6);
    if(!rush)e.addShake(huge?2.15:1.75,.064);
    global.EventBus.emit('boss:step',{x,y:z.y,side:left?-1:1,rush});
  }
  // Arcs are specified at the axle, so the sole can sit horizontal
  // independently of the direction of the shin. The stance has a short
  // double-support interval on either side of the change of weight.
  function target(out,u,front,motion,hip){
    const phase=u+(front?0:.5);
    const v=phase-Math.floor(phase);
    const t=limit((v-support)/(1-support));
    const s=t*t*t*(10+t*(6*t-15));
    const rise=sin(PI*t);
    const march=(v-support*.5-s)*period-hip;
    // As a wind-up starts, finish the free foot's arc into a braced
    // stance. Freezing mid-stride could put both boots on the same spot.
    const blend=motion*motion*(3-2*motion);
    const rest=front?-9.62:9.1;
    const shift=sin(PI*blend)*limit(Math.abs(rest-march)/10)*rise*rise;
    out.x=mix(rest,march,blend);
    out.lift=rise*rise*(6.65+.95*cos(t*PI))*motion+shift*(front?1.12:2.4);
    out.pitch=rise*rise*(.42-.7*t)*motion;
    out.planted=out.lift<.01;
    return out;
  }

  // Solve the two link lengths in the plane of the hips. Both bones
  // point down at rest. Positive flexion keeps the knee facing forward.
  function solve(out,dx,dy,thigh,shin=calf){
    const q=(dx*dx+dy*dy-thigh*thigh-shin*shin)/(2*thigh*shin);
    out.lower=acos(min(1,max(-1,q)));
    out.upper=atan2(dx,dy)-atan2(shin*sin(out.lower),thigh+shin*cos(out.lower));
    out.ankle=out.pitch-out.lower-out.upper;
  }

  function stance(state,rig,phase,motion,x,y){
    const f=target(state.front,phase,true,motion,rig.torso.hipF[0]);
    const b=target(state.back,phase,false,motion,rig.torso.hipB[0]);
    const len=rig.thigh.boneLen;
    const hip=rig.torso.hipF[1];
    const maxLeg=len+calf-.1;
    // Limit pelvis travel instead of stretching a planted leg. A hit,
    // a crouch and the recoil from a strike can all move the same joint.
    const largest=max(Math.abs(f.x-x),Math.abs(b.x-x));
    const shoe=rig.tread?.edge;
    const hf=shoe?global.InkBinding.support(shoe,-f.pitch):heel;
    const hb=shoe?global.InkBinding.support(shoe,-b.pitch):heel;
    const reach=min(hf,hb)-hip+sqrt(max(0,maxLeg*maxLeg-largest*largest));
    const load=cos(phase*PI*4);
    state.y=min(reach,y-.78-motion*(.38+load*.85));
    solve(f,f.x-x,state.y+hip-hf-f.lift,len);
    solve(b,b.x-x,state.y+hip-hb-b.lift,len);
    return state;
  }
  // Contact belongs to the dock, so losing a render frame cannot move it.
  function sawOffset(z){
    const x=global.DayZBattle?.ready('executioner')?global.DayZMotion.sawPin:31.5;
    return (z.height||282)*.0108*x;
  }
  global.HeavySteps={sawOffset,active,scale,advance,stance,period,calf,heel,solve,support,stride};
})(window);
