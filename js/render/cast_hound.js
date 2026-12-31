// The gallop is registered to the extended stride on the field sheet.
// Each front leg is a two-link chain. A rear leg also has a metatarsal
// between the hock and toes. Its working angle sets the reachable span.
(function(global){
  'use strict';
  const M=global.DayZMotion;
  const {D,TAU,pulse,wrap,clamp,mix,gate,fade,write,bind,offset,solve,detail,support,nodes}=M;
  const {sin,cos,min,max,sqrt,PI,abs,hypot,atan2}=Math;
  const k=3.66;
  const landmarks={
    root:[380,184],chest:[380,184],head:[211,201],jaw:[187,220],
    upper0:[227,224],fore0:[181,306],hand0:[110,363],
    upper1:[333,174],fore1:[390,231],hand1:[323,327],
    thigh0:[398,181],calf0:[354,239],hock0:[421,283],shoe0:[389,326],
    thigh1:[433,163],calf1:[486,234],hock1:[548,259],shoe1:[573,324],
    ring:[252,248],collar:[250,209],tail:[451,141]
  };
  function bindHound({b}){
    for(const id in landmarks){
      const o=b[id],parent=landmarks[o.parent]||landmarks.root;
      o.x=(landmarks[id][0]-parent[0])/k;
      o.y=(landmarks[id][1]-parent[1])/k;
      o.len=hypot(o.x,o.y);o.dir=M.angle(o.x,o.y);o.a=0;
    }
  }
  const beat=[.003,.774,.692,.276],rest=[-61,-22,4,34];
  const ground=[0,15/k,21/k,44/k],scoop=[-4.1,18,8,-3];
  const tips=['hand0','hand1','shoe0','shoe1'];
  const duty=.305,raise=[9.4,18/k,37/k,8.35];
  const airTime=q=>clamp((q-duty)/(1-duty));
  function step(q,i,length){
    const t=airTime(q),h=sin(PI*t);
    return length*(q-fade(t))+scoop[i]*h*h;
  }
  const tracks=tips.map((key,i)=>{
    const goal=landmarks[key],t=airTime(beat[i]),lift=sin(PI*t)**2;
    const h=landmarks[i<2?'upper'+i:'thigh'+(i-2)];
    const moment=i<2?null:landmarks['hock'+(i-2)];
    const tilt=moment?M.angle(goal[0]-moment[0],goal[1]-moment[1])-M.angle(goal[0]-h[0],goal[1]-h[1]):0;
    return {key,tilt,x:(goal[0]-380)/k,travel:step(beat[i],i,108),
      height:raise[i]/(lift||1),swing:lift,fold:pulse(t,.05,.38,.84)};
  });
  // Bind incoming steps to the road. While braking, paws which were
  // already raised settle first. A loaded pair stays fixed until its
  // turn to recover. A hop has its own world-space trajectory.
  function gaitChange(f,o,go){
    const scale=o.pawUnit;
    if(!scale){f.runway=null;return null;}
    const road=f.runway||(f.runway={}),t=o.time,dt=t-road.time;
    const valid=dt>=0&&dt<.151&&scale*road.scale>0&&abs(o.strideX-road.origin)<abs(scale)*(2+dt*452);
    if(!valid)for(const foot of f.paws)foot.anchor=null;
    if(valid&&go!==road.go){
      const feet=f.paws;
      road.start=road.time;
      for(let i=0;i<4;i++){
        const a=feet[i];
        a.from=a.x+(road.origin-o.strideX)/scale;
        a.angle=a.a;a.high=a.height;
        a.delay=go||!a.lock?0:(i===0||i===3?.068:.104);
        a.period=go?.144:a.lock?.123:.152;
      }
    }else if(!valid)road.start=-2;
    road.time=t;road.origin=o.strideX;road.scale=scale;road.go=go;
    const contact=t-road.start;
    if(contact>.252)return null;
    road.t=contact;
    return road;
  }
  function bitePaw(foot,i,u){
    const near=i===1;
    const step=near?gate(u,.218,.549):gate(u,.124,.496);
    const out=near?gate(u,.699,.959):gate(u,.643,.919);
    foot.stretch=(near?16.2:20.9)*(step-out);
    foot.raise=(near?6.74:9.51)*4*(step*(1-step)+.63*out*(1-out));
    foot.pitch=(near?1.7:1.04)*foot.raise*(2*step-1);
  }
  function hound(f,o){
    const p=f.p,r=f.rig,b=r.base;
    const drive=f.drive,u=clamp(o.u||0),clock=f.breathPhase;
    f.action=o.action||'';f.u=u;f.track=null;
    const grip=o.action==='pounce',biting=grip||o.action==='attack';
    const wind=biting?pulse(u,.02,.29,.51):0;
    const dive=biting?pulse(u,.31,.565,.88):0;
    const snap=biting?pulse(u,.505,.591,.736):0;
    const air=max(f.air,grip?pulse(u,.3,.53,.81):0);
    const t=wrap(f.phase-.956);
    const swing=sin(TAU*t)*drive,fold=(1-cos(TAU*t))*drive;
    const hit=o.hit||0,breathe=.88*sin(clock)*(1-drive);
    const x=17+6*wind-(grip?9:16.5)*dive+5*hit;
    let y=-224/k+3.43*swing+2.1827*fold+4.4*wind-2.2*dive+1.2*(1-drive);
    const pitch=(-3*wind+5*dive+5*hit-0.55*swing+1.2*breathe)*D;
    const chestX=3.783*swing-0.5*fold,ca=cos(pitch),sa=sin(pitch);
    // During the hand-off from hind paw to forepaw a dog's scapula
    // glides over the ribs. The pelvis follows on a shorter arc.
    const dt=t<.5?t:t-1;
    const pass=drive*dt*(1-gate(abs(dt),0,0.249));
    const pull=drive*dt*(1-gate(abs(dt),0,0.262));
    const frontReach=29.1447*pass,frontRise=-44.6117*pass;
    const backReach=50.8705*pull,backRise=23.0279*pull;
    if(!f.paws)f.paws=[{},{},{},{}];
    const go=o.pawUnit?o.stepping:drive>.999;
    const road=gaitChange(f,o,go);
    for(let i=0;i<4;i++){
      const front=i<2,near=i%2,foot=f.paws[i],track=tracks[i];
      const q=wrap(t+beat[i]),v=airTime(q),lift=sin(PI*v)**2;
      const bone=b[front?'upper'+near:'thigh'+near];
      const bx=front?chestX+bone.x*ca-bone.y*sa+(near?0:frontReach):bone.x+1.5*swing+(near?backReach:0);
      const by=front?bone.y*ca+bone.x*sa+breathe+(near?0:frontRise):bone.y+(near?backRise:0)+(near?-.81:-1)*swing-(near?1.27:0)*fold;
      const sole=r.edge[track.key];
      const excess=pulse(v,.05,.38,.84)-lift*track.fold/(track.swing||1);
      let a=D*((front?-20:near?-11:-22)*drive*excess+air*(front?21:-26)-5*wind);
      const aim=track.x+step(q,i,f.gait.stride)-track.travel;
      let height=lift*drive*track.height+air*(front?9:near?7:10);
      let lx=x+mix(rest[i],aim,drive)+air*(front?-13:12)+(front?3:2)*wind-(front?9:5)*dive;
      if(!grip&&!air&&!go){
        if(front)bitePaw(foot,i,biting?u:0);
        const load=o.pawUnit?1:1-drive;
        a=mix(a,front?foot.pitch*D:0,load);
        lx=mix(lx,17+rest[i]-(front?foot.stretch:0),load);
        height=mix(height,front?foot.raise:0,load);
      }
      if(road){
        const weight=gate(road.t,foot.delay,foot.delay+foot.period);
        const arc=4*weight*(1-weight);
        const peak=min(6.6,1.3+abs(lx-foot.from)*.25);
        height=mix(foot.high,height,weight)+arc*peak;
        lx=mix(foot.from,lx,weight);
        a=mix(foot.angle,a,weight);
      }
      // Perspective scale can change while a paw still bears weight.
      // Keep that contact in world units until the toes start to lift.
      if(o.pawUnit&&height<.57){
        const scale=o.pawUnit;
        const roll=a*(5*support(sole,.1127*a)+8*support(sole,a*.5)+5*support(sole,.8873*a))/18;
        if(foot.anchor!=null){
          const prior=(foot.anchor-o.strideX)/scale+roll;
          const weight=1-gate(max(height,foot.height||0),.052,.54);
          if(abs(prior-lx)<4.4)lx=mix(lx,prior,weight);
        }
        foot.anchor=o.strideX+scale*(lx-roll);
      }else foot.anchor=null;
      const px=lx-x,py=-support(sole,a)-ground[i]-height;
      const first=b[front?'fore'+near:'calf'+near],second=b[front?'hand'+near:'hock'+near];
      const span=(first.len+second.len)*(front?.991:.981);
      const toe=front?0:b['shoe'+near].len;
      // The hock is measured relative to the hip-to-toe axis. Use the
      // resulting triangle to keep the paw planted while the pelvis moves.
      const bend=front?0:track.tilt+(near?-.029:.114)*drive*excess-.094*air;
      const limit=toe*cos(bend)+sqrt(span*span-(toe*sin(bend))**2);
      const dx=clamp(px-bx,-limit*.927,limit*.927);
      const low=py-by-sqrt(max(.05,limit*limit-dx*dx));
      const room=max(0,.67-abs(y-low));
      y=max(y,low)+room*room/2.68;
      Object.assign(foot,{x:x+bx+dx,y:py,bx,by,bend,a,height,lock:height<.001&&!air,q});
    }
    write(p.root,x,y);
    write(p.chest,x+chestX,y+breathe,pitch);
    bind(p.head,p.chest,b.head);
    p.head.x+=2*wind-(grip?4.1:6.62)*dive;
    p.head.y+=1.09*swing;
    p.head.a=D*(6*wind-2*dive-5*snap+17*hit+4*air-3*swing);
    for(let i=0;i<4;i++){
      const front=i<2,j=i%2,foot=f.paws[i];
      const top=p[front?'upper'+j:'thigh'+j],mid=p[front?'fore'+j:'calf'+j];
      const end=p[front?'hand'+j:'hock'+j],toe=p['shoe'+j];
      write(top,x+foot.bx,y+foot.by);
      const heel=front?0:b['shoe'+j].len;
      const angle=atan2(top.x-foot.x,foot.y-top.y)+foot.bend;
      const px=foot.x+sin(angle)*heel,py=foot.y-cos(angle)*heel;
      solve(top,mid,end,px,py,b[front?'fore'+j:'calf'+j],b[front?'hand'+j:'hock'+j],front?-1:1);
      end.a=foot.a;
      if(!front){
        end.a=angle-b['shoe'+j].dir;
        offset(toe,end,b['shoe'+j].x,b['shoe'+j].y,foot.a);
      }
    }
    f.twist.jaw=-2.3*breathe-16*dive+19*snap+2*wind-1.86*fold;
    f.twist.tail=9.81*sin(clock*.79)*(1-drive)+12*swing-3*fold+12*dive-13*wind+10*air;
    f.twist.ring=8.5*swing+3*fold+8*wind-12*dive-3*breathe;
    detail(f);
    if(M.finish)M.finish(f,o);
    return nodes(f);
  }
  Object.assign(M,{hound,bindHound,houndPose:landmarks});
})(window);