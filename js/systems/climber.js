// Climbers travel hand over hand, out of the flat firing line. The lamp
// and flares can break their grip. Only a body in the lane joins the pack.
(function(global){
  'use strict';
  const {min,max,abs,sign,sin,PI}=Math;
  const clamp=(n,lo,hi)=>max(lo,min(hi,n));
  const unit=n=>clamp(n,0,1);
  const smooth=n=>(n=unit(n),n*n*(3-2*n));
  const emit=(key,h)=>global.EventBus.emit('climber:'+key,h);
  // Offsets are measured from the street checkpoint. Negative entries
  // approach from behind. Ignore any lines already passed after a retry.
  const stations={
    4:[792,3160,-5520],
    11:[867,-2690,5410,-7920],
    17:[869,-2970,5210,-7120,9120],
    22:[-783,2760,-4990,7390,-9050,10510]
  };
  function install(e,t,q){
    const deck=stations[q.day];
    if(!deck)return;
    const after=q.nodes[q.index-1]?.x??t.site;
    q.cables=deck.map((n,i)=>{
      const x=t.site+abs(n),side=sign(n);
      return {x,side,i,passed:x<=after,left:x-507,right:x+1199,
        height:250+((i+q.day)%3)*8};
    });
  }
  function lineY(e,b,x,h){
    const w=b.right-b.left;
    const u=unit((x-b.left)/w);
    let load=0;
    if(h&&h.line===b){
      const k=clamp((h.x-b.left)/w,.06,.94);
      const envelope=h.phase==='drop'?1-smooth(h.u*5):1;
      load=(u<k?u/k:(1-u)/(1-k))*envelope*(9+1.6*sin(h.sway));
    }else if(b.sprung!=null){
      const t=e.time-b.sprung;
      if(t<.78)load=-7*sin(23*t)*(1-t/.78)*sin(PI*u);
    }
    return e.groundY-b.height+73*u*(1-u)+load;
  }
  // Shared by the overhead line and the model viewer. Supporting hands
  // advance at the same speed as the actor, keeping a fixed world point.
  function gripStep(hand,travel,i){
    const n=travel/96+i*.5;
    const p=n-Math.floor(n);
    const swing=unit((p-.57)/.43),high=sin(PI*swing)**2;
    hand.x=96*(p-.285-smooth(swing));
    hand.lift=16*high;
    hand.twist=high*(i?.54:-.4);
  }
  function hang(e,h){
    const y=lineY(e,h.line,h.x,h);
    h.y=y+148;
    for(let i=0;i<2;i++){
      const hand=h.hands[i];
      gripStep(hand,h.travel,i);
      hand.y=lineY(e,h.line,h.x-h.dir*hand.x,h)-h.y+hand.lift;
    }
  }
  // The handhold belongs to the street, independent of screen width.
  // Sleeper and live actor use the same coordinates on the trigger step.
  function perch(e,b){
    const x=b.x+(b.side>0?518:-298);
    const h={line:b,phase:'crawl',at:e.time,x,dir:-b.side,sleep:true,
      travel:0,light:0,wind:0,sway:0,lit:false,hands:[{},{}]};
    hang(e,h);
    return h;
  }
  function start(e,b){
    const h=e.night.high=perch(e,b);
    h.sleep=false;emit('start',h);
  }
  function mark(e,h){
    const p=e.player;
    h.phase='mark';h.pin=e.time;
    // The amber landing patch stops following the player on the windup.
    h.aim=clamp(p.x+clamp(p.vx*.48,-114,114),h.x-478,h.x+478);
    h.dir=sign(h.aim-h.x)||h.dir;
    emit('mark',h);
  }
  function release(e,h,blind){
    const p=e.player;
    h.line.sprung=h.drop=e.time;
    h.phase='drop';h.blind=blind;h.u=0;h.start=h.x;h.y0=h.y;
    h.dir=sign(p.x-h.x)||h.dir;
    h.span=blind?.58:.476;
    if(blind){
      // A stunned climber lands a stride ahead of the light. The fall
      // is ballistic from here. Reversing never drags the target along.
      const d=sign(h.x-p.x)||p.facing;
      const vx=clamp(p.vx,-312,312);
      const touch=p.x+vx*h.span+d*66;
      h.aim=clamp(touch,h.x-264,h.x+264);
    }
    h.aim=clamp(h.aim,(e.worldLeft||0)+85,e.worldWidth-120);
    h.arc=blind?175:138;
    h.light=blind?1:0;
    emit(blind?'blind':'dive',h);
    global.VfxSystem.spawnBurst(h.x,h.y-145,blind?'#b8fffc':'#e78449',6,true);
  }
  function beam(e,n,h,dt){
    const p=e.player;
    const flare=n.flare;
    const x=h.x-p.x,forward=x*p.facing;
    const f=flare&&flare.glow>.31&&abs(h.x-flare.x)<254;
    const light=forward>26&&global.Night.inBeam(e,h);
    const pole=e.journey.push.nodes.some(a=>a.active>0&&abs(h.x-a.x)<282);
    h.lit=light||!!f||pole;
    h.direct=light;
    const time=e.dayConfig.day<=4?.30:e.dayConfig.day<17?.375:.424;
    h.light=unit(h.light+dt*((pole||f)?4.85:light?1/time:-1.55));
    return h.light>=1;
  }
  function fall(e,h){
    const p=e.player;
    const u=h.u=unit((e.time-h.drop)/h.span);
    h.x=h.start+(h.aim-h.start)*u;
    h.y=h.y0+(e.groundY-h.y0)*u-h.arc*u*(1-u);
    const gap=h.x-p.x,d=sign(gap)||p.facing;
    if(h.blind&&u>.642&&abs(gap)<138&&d*p.vx>26&&d===p.facing&&p.hp>0&&
       !p.frontKick&&p.dashFrom==null&&!p.inMech&&!h.heel&&!p.meleeSwing){
      h.heel=e.time;
      p.frontKick={at:e.time-.026,dir:d,x0:p.x,airCatch:true};
      p.stepOut=null;p.kickReady=e.time+.78;
      global.EventBus.emit('journey:windup',p);
    }
    const near=abs(gap)<93;
    const dash=near&&(p.dashFrom!=null||p.dashTimer>0||p.evadeUntil>e.time);
    const heel=near&&p.frontKick?.airCatch&&p.frontKick.dir===p.facing&&e.time-h.heel>.044;
    if(u<.815||u<1&&!dash&&!heel)return;
    const z=global.EnemySystem.spawnZombieAt(h.x,'climber',e.dayConfig.hpScale,e);
    z.climberAt=e.time;z.blinded=h.blind;z.stalker=true;
    z.jumpZ=max(0,e.groundY-h.y);z.jumpVz=0;
    z._paintedPose=h._paintedPose;
    z.facing=h.dir;z._moveBlend=0;
    z.attackTimer=h.blind?1.27:.66;
    e.night.high=null;
    if(dash||heel){
      const direction=dash?p.dashDir||d:p.facing;
      if(heel)p.frontKick.hit=e.time;
      h.counter=dash?'dash':'heel';
      z.fromWire=true;
      global.CombatSystem.damageZombie(z,z.maxHp+1,812,direction,true,
        {fixedDamage:true,boot:true,airCatch:true,_hitY:z.y-66},e);
      global.VfxSystem.spawnBurst(h.x-direction*12,z.y-69,'#fff0b4',8,true);
      e.addShake(4.7,.115);
      e.hitstop=max(e.hitstop,.052);
      e.cameraImpulse=clamp((e.cameraImpulse||0)-direction*146,-312,312);
      emit('kick',h);
    }else{
      if(h.blind){
        z.blindUntil=e.time+1.22;
        z.stagger=max(z.stagger||0,1.05);
        z.vx=-h.dir*49;
        z.exposedTimer=1.36;
      }else if(abs(gap)<83&&p.hp>0&&p.jumpZ<53){
        global.PlayerSystem.damagePlayer(12+Math.floor(e.dayConfig.day*.55),e,h.x-h.dir*47);
        h.struck=true;
      }
      emit('land',h);
      global.VfxSystem.spawnDust(h.x,e.groundY,161*h.dir,7);
      e.addShake(2.4,.086);
    }
  }
  function update(e,n,dt){
    const t=e.journey,q=t?.push;
    if(!q?.dark||q.finished||e._finish||e.travelling||e.player.hp<=0){
      n.high=null;return;
    }
    if(!q.cables)install(e,t,q);
    if(!q.cables)return;
    const h=n.high,p=e.player;
    if(!h){
      const b=q.cables.find(b=>!b.passed);
      if(!b||p.x<b.x)return;
      b.passed=true;
      if(p.x>b.x+681||e.zombies.length>=16||t.pressure>.8&&p.hp<.35*p.maxHp)return;
      start(e,b);
      return;
    }
    if(h.phase==='drop'){
      fall(e,h);
      return;
    }
    const age=e.time-h.at;
    h.sway=age*10.4;
    if(h.phase==='crawl'){
      const d=p.x-h.x;
      const speed=(h.line.side===1?138:313)+(q.day>11?37:0);
      const delta=min(speed*dt,max(0,d*h.dir-157));
      h.travel+=delta;
      h.x+=delta*h.dir;
      if(age>.62&&(abs(d)<260||age>1.24||h.x<h.line.left+109||h.x>h.line.right-119))mark(e,h);
    }else{
      h.wind=unit((e.time-h.pin)/(q.day<11?.82:q.day<22?.695:.578));
    }
    hang(e,h);
    if(age>.159&&beam(e,n,h,dt))release(e,h,true);
    else if(h.wind>=1)release(e,h,false);
  }
  function dislodge(e,h){
    if(!h||h!==e.night?.high||h.phase==='drop')return false;
    release(e,h,true);
    return true;
  }
  global.Climber={install,perch,update,lineY,dislodge,gripStep};
})(window);
