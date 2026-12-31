// Bind the separated artwork once. All distances in this file are measured
// against the full standing height, independent of atlas resolution.
(function (global) {
  'use strict';
  const {sin,cos,hypot,sqrt,acos,atan2,abs,min,max,PI,floor}=Math;
  const D=PI/180, TAU=2*PI;
  const clamp=(x,l=0,h=1)=>max(l,min(h,x)), mix=(a,b,t)=>a+(b-a)*t;
  function fade(t){t=clamp(t);return t*t*(3-2*t);}
  function gate(t,a,b){return fade((t-a)/(b-a));}
  function pulse(t,a,b,c){return gate(t,a,b)*(1-gate(t,b,c));}
  function wrap(t){return t-floor(t);}
  function angle(x,y){return atan2(-x,y);}
  function delta(t){return t-TAU*floor(t/TAU+.5);}
  function write(p,x,y,a=0){p.x=x;p.y=y;p.a=a;return p;}
  function offset(p,q,x,y,a=q.a){
    const c=cos(q.a),sn=sin(q.a);
    return write(p,q.x+x*c-y*sn,q.y+y*c+x*sn,a);
  }
  function bind(p,b,ref,twist=0){return offset(p,b,ref.x,ref.y,b.a+ref.a+twist*D);}
  function support(edge,a){
    const sn=sin(a),c=cos(a);
    let far=-Infinity;
    for(let i=0;i<edge.length;i+=2)far=max(far,sn*edge[i]+c*edge[i+1]);
    return far;
  }
  function point(){return {x:0,y:0,a:0};}
  const cache=[];
  function prepare(s) {
    if(cache[s.num]?.s===s)return cache[s.num];
    const k=100/s.stand[3], origin=global.DayZRest.resolve(s);
    const base=Object.create(null),pieces=Object.create(null),links=[];
    const edge={...global.DayZContactShapes[s.num]},[width,height]=edge.dim;
    const body=s.layers||s.order,items=s.tools.filter(id=>!body.includes(id));
    for(const [id,parent] of s.bones){
      const o=origin[id],b=origin[parent]||origin.root;
      const x=(o.x-b.x)*k,y=(o.y-b.y)*k;
      base[id]={id,parent,x,y,s:o.s,a:o.a-b.a,len:hypot(x,y),dir:angle(x,y)};
      if(!/^(root|chest|head|upper[01]|fore[01]|hand[01]|thigh[01]|calf[01]|shoe[01]|hock[01])$/.test(id))links.push(base[id]);
    }
    for(const id in s.rects){
      const [u,v,w,h,l,t,r,b]=s.rects[id], unit=k*(base[id]?.s||1);
      pieces[id]={u,v,w,h,pageW:width,pageH:height,x0:l*unit,y0:t*unit,x1:r*unit,y1:b*unit,
        uv:[u/width,1-v/height,(u+w)/width,1-(v+h)/height]};
    }
    // The A stance toes out. On a side-on stride both soles point towards
    // travel. Keep the two distinct drawings where both already face left.
    if([1,5,10,11,13,16,17,18,19,20,22,23,24,25,26,27,28,31].includes(s.num)){
      pieces.shoe1=pieces.shoe0;edge.shoe1=edge.shoe0;
    }
    global.DayZMotion.fit?.(s.num,base,pieces,edge);
    const layers=body.slice();
    if(s.num!==7){
      const cover=layers.filter(id=>/^(upper1|fore1|hand1|guard1)$/.test(id));
      for(const id of cover)layers.splice(layers.indexOf(id),1);
      const above=layers.findIndex(id=>id==='head');
      const front=cover.includes('guard1')?['upper1','guard1','fore1','hand1']:['upper1','fore1','hand1'];
      layers.splice(above<0?layers.length:above,0,...front);
    }
    if([1,2,3,4,5,6,8,9,10,12,13,14,15,16,17,29,30,31].includes(s.num)){
      for(const id of ['fore1','hand1']){layers.splice(layers.indexOf(id),1);layers.push(id);}
    }
    const legs=[],arms=[];
    for(let i=0;i<2;i++){
      const leg={hip:base['thigh'+i],knee:base['calf'+i],ankle:base['shoe'+i],sole:edge['shoe'+i]};
      // Both soles roll on the same road. Keep each contact line at the
      // depth painted for that stance even when the feet exchange leads.
      leg.plane=global.DayZMotion.gaits?.[s.num]?.planes?.[i]??(i?0:1.55);
      leg.depth=global.DayZMotion.gaits?.[s.num]?.depth;
      leg.turn=leg.depth?.[3+i];
      leg.profile=global.DayZMotion.gaits?.[s.num]?.passing?.[i];
      leg.max=leg.depth?leg.depth[0]+leg.depth[1]:leg.knee.len+leg.ankle.len;
      // Minimum hip-to-ankle distance at 140 degrees of flexion.
      leg.fold2=leg.max*leg.max-2*leg.knee.len*leg.ankle.len*(1-cos(140*D));
      leg.h=leg.hip.y+leg.max+support(leg.sole,0);
      legs.push(leg);
      const grip=edge['grip'+i],a=angle(...grip);
      arms.push({shoulder:base['upper'+i],elbow:base['fore'+i],wrist:base['hand'+i],
        grip,gripA:a,gripR:hypot(...grip)});
    }
    const hipHeight=100*(s.stand[1]+s.stand[3]-origin.root.y)/s.stand[3];
    const rig=cache[s.num]={s,k,num:s.num,base,edge,pieces,links,items,body:layers,legs,arms,height:hipHeight+(s.num===2?6.0046:0),
      page:{width,height:edge.dim[1]},key:'cast_'+s.id};
    const M=global.DayZMotion;
    M.hands?.(rig);M.gears?.(rig);M.surface?.(rig);M.finalize?.(rig);
    // Articulated costume pieces share the traversal used for impacts,
    // falls and dismemberment, even if the neutral sheet lacks that joint.
    rig.bones=s.bones.slice();
    for(const {id,parent} of links)if(!base[id])rig.bones.push([id,parent]);
    bindSoles(rig);bindDrapes(rig);
    return rig;
  }
  // Persistent scratch storage belongs to a single actor, never to the type.
  function create(s) {
    const rig=prepare(s),p=Object.create(null);
    for(const id in rig.base)p[id]=point();
    for(const id in rig.pieces)if(!p[id])p[id]=point();
    const f={rig,p,foot:[{},{}],palm:[point(),point()],targets:[point(),point()],
      arm:[new Float64Array(3),new Float64Array(3)],gear:[],twist:Object.create(null),
      nodes:[],pool:[],hidden:Object.create(null),meta:{},contacts:[],order:rig.body};
    for(let j=0;j<48;j++)f.pool.push(['',0,0,0]);
    return f;
  }
  // Rotate a rigid link from its painted rest direction. Its joint is
  // shared with the next link even at full extension.
  function solve(top,mid,end,x,y,u,v,bend=1,span=1,l=u.len,m=v.len) {
    const dx=x-top.x,dy=y-top.y;
    const d=clamp(hypot(dx,dy),abs(l-m)+.0001,(l+m)*span-.0001);
    const a=angle(dx,dy)+bend*acos(clamp((l*l+d*d-m*m)/(2*d*l),-1,1));
    const b=a-bend*acos(clamp((d*d-l*l-m*m)/(2*l*m),-1,1));
    top.a=a-u.dir;
    write(mid,top.x-l*sin(a),top.y+l*cos(a),b-v.dir);
    write(end,mid.x-m*sin(b),mid.y+m*cos(b),end.a);
    return a;
  }
  // Integrate the rotating sole around its supporting vertex. Matching
  // the stance travel to world distance keeps planted boots stationary.
  function roll(edge,a){
    return a*(support(edge,a*.1127)*5+support(edge,a*.5)*8+support(edge,a*.8873)*5)/18;
  }
  // A second foot link bends at the ball of the foot. The stored boot
  // is a single illustration. Four adjacent strips share a smooth change
  // of slope between the loaded toe and the heel, with no seam layer.
  // Compute one binding per atlas, not per actor or animation frame.
  function bindSoles(r){
    const n=r.num;
    if(n===7||n===9||n===29)return; // paws, rigid crampons and naked talons
    const flex=n===11||n===21||n===23||n===24||n>=30?.47:n===12||n===27?.68:.913;
    for(let i=0;i<2;i++){
      const leg=r.legs[i],edge=leg.sole,h=support(edge,0);
      let toe=0;
      for(let j=0;j<edge.length;j+=2){
        if(edge[j+1]>h-1.83)toe=min(toe,edge[j]);
      }
      if(toe>-8)continue;
      const pivot=toe*.613,blend=-toe*.129;
      const a=pivot-blend,b=pivot+blend;
      const slope=1-toe/pivot;
      const crown=pivot-toe-(1-slope)*blend*.25;
      const map=leg.toe={toe,pivot,h,flex,a,b,slope,crown,blend,
        left:(crown-(a-toe))/blend,right:(b*slope-crown)/blend};
      const shape=map.profile=new Float32Array(edge.length/2);
      for(let j=0;j<edge.length;j+=2)shape[j/2]=soleHeight(map,edge[j]);
      // Texture edges can differ when a boot has alternate sole views.
      for(const id of r.skin.soles?.[i]||['shoe'+i]){
        const v=r.pieces[id];
        const cut=[v.x0,a,pivot,b,v.x1],width=v.x1-v.x0;
        if(a<=v.x0||b>=v.x1)continue;
        v.strip={cut,st:cut.map(x=>(x-v.x0)/width),shape:cut.map(x=>soleHeight(map,x))};
      }
    }
  }
  function soleHeight(g,x){
    if(x<=g.a)return x-g.toe;
    if(x>=g.b)return x*g.slope;
    return g.crown+(x-g.pivot)*(x<g.pivot?g.left:g.right);
  }
  function flexSole(f,i,id){
    const r=f.rig,leg=r.legs[i],g=leg?.toe,foot=f.foot[i];
    if(!g||!r.pieces[id].strip||f.fall||f.latch||f.air>=.25)return null;
    const a=f.p['shoe'+i].a;
    if(a>=-.014||a< -1.02||foot.height>=7.4)return null;
    const bend=-a-(leg.soleBend||0);
    const amount=min(.65,bend)*g.flex*gate(bend,.014,.134)*(1-gate(-a,.65,1.02))*
      (1-gate(foot.height||0,.18,7.4))*(1-gate(f.air,0,.25));
    if(amount<.001)return null;
    const flex=foot.flex||(foot.flex={});
    const edge=leg.sole,c=cos(a),s=sin(a);
    let initial=-Infinity,ground=-Infinity;
    for(let j=0;j<edge.length;j+=2){
      const h=s*edge[j]+c*edge[j+1];
      initial=max(initial,h);
      ground=max(ground,h+c*g.profile[j/2]*amount);
    }
    flex.amount=amount;flex.shift=(initial-ground)/c;
    flex.guide=g;
    return flex;
  }
  // Bind the waist seam and the tie knot to the first panel. Three
  // progressively softer panels carry the free end. The same strip is
  // used for GPU rendering, canvas, and the forward and reverse scrub.
  function bindDrapes(r){
    const map=r.skin?.drapes;
    if(!map)return;
    for(const id in map){
      const v=r.pieces[id],pin=map[id],width=v.x1-v.x0;
      // Keep the fold at a fixed distance from the pin. Transparent atlas
      // margins change when packing, while the actual fabric does not.
      let hem=pin;
      const edge=r.edge[id];
      for(let j=0;j<edge.length;j+=2)hem=max(hem,edge[j]);
      const cut=[v.x0,pin,mix(pin,hem,.33),mix(pin,hem,.684),v.x1];
      const tail=.493+.507*(v.x1-cut[3])/(hem-cut[3]);
      v.strip={cut,st:cut.map(x=>(x-v.x0)/width),shape:[0,0,.095,.493,tail]};
    }
  }
  function drape(f,id){
    const bends=f.drapes||(f.drapes=Object.create(null));
    const bend=bends[id]||(bends[id]={amount:0,shift:0});
    bend.amount=f.twist[id+'Bend']||0;
    return abs(bend.amount)>.001?bend:null;
  }
  function stripShift(v,b,x){
    const {cut,shape}=v.strip;
    const i=x<cut[2]?(x<cut[1]?0:1):(x<cut[3]?2:3);
    return b.shift+b.amount*mix(shape[i],shape[i+1],(x-cut[i])/(cut[i+1]-cut[i]));
  }
  function paintStrip(c,img,v,flex,sx=1,sy=1){
    const {cut,shape,st}=v.strip;
    for(let j=0;j<4;j++){
      const x=cut[j],w=cut[j+1]-x;
      const angle=(shape[j+1]-shape[j])*flex.amount/w;
      const offset=shape[j]*flex.amount+flex.shift-angle*x;
      // A subpixel overdraw prevents cracks from independent Canvas
      // edge antialiasing. Both sides share the same source UV at the join.
      const bleed=j?min(.346,(x-v.x0)*.5):0;
      const u=bleed/(v.x1-v.x0);
      c.save();c.transform(1,angle,0,1,0,offset);
      c.drawImage(img,(v.u+v.w*(st[j]-u))*sx,v.v*sy,(st[j+1]-st[j]+u)*v.w*sx,v.h*sy,
        x-bleed,v.y0,w+bleed,v.y1-v.y0);
      c.restore();
    }
  }
  // A walk and an attack do not share foot phase. During braking the
  // supporting ankle must keep its road coordinate while the other boot
  // finishes the swing. When walking resumes it stays there until toe-off.
  // Clip inspection and projectile sampling have no motion history.
  function stageSteps(f,o){
    const scale=o.strideUnit,x=o.strideX,go=o.stepping;
    f.review=o.review??0;
    f.pace=f.review>0?1:null;f.balance=null;f.leading=0;
    if(!scale){if(f.road)f.road.valid=false;return;}
    const road=f.road||(f.road={pins:[{},{}]});
    const dt=o.time-road.time,g=f.gait;
    const valid=road.valid&&dt>=0&&dt<.158&&scale*road.scale>0&&
      abs(scale/road.scale-1)<.167&&abs(x-road.x)<abs(scale)*(2+dt*g.stride*(o.surge?7.2:3.1));
    if(!valid){
      road.mode=0;road.lead=road.front=0;road.plantedPalm=false;
    }else if(go!==road.go){
      const pins=road.pins;
      road.mode=go?1:-1;road.start=road.time;road.origin=road.x;
      road.lead=0;road.name=o.action;
      for(let i=0;i<2;i++){
        const a=pins[i];
        a.x=a.end;a.a=a.angle;a.h=a.height;a.bias=0;a.inAir=a.released=false;
      }
      if(go){
        // Begin on the same foot as the preceding lunge. Choose its
        // phase from the actual support instead of resetting the march.
        const side=road.front,leg=f.rig.legs[side];
        const from=(pins[side].x-x)/scale;
        const center=leg.run?leg.run.contact+.5*g.duty*g.stride:mix(leg.hip.x*.23+(side?1:-1)*g.track*.2,-abs(leg.hip.x)-.64*g.width,g.guard||0)+(g.advance||0);
        o.phase=side*.5+clamp(.5*g.duty+(from-center)/g.stride,.008,.198);
      }else{
        // Stop on the foot that was already ahead. Forcing the far
        // foot to lead on every attack would cross the knees mid-stride.
        const n=f.rig.num,exchange=g.trackHips||n===16||n===25||n===9;
        const lead=road.front=exchange&&(pins[0].x-pins[1].x)/scale>1.8?1:0;
        const back=1-lead;
        const first=road.first=pins[lead].h>1e-5&&pins[lead].h>pins[back].h?lead:back;
        const anchor=pins[first],target=(first===lead?-1:1)*(g.width+abs(f.rig.legs[first].hip.x));
        road.delay=(g.brake??(n===2?.094:.071))+clamp(abs(target-(anchor.x-x)/scale)*.00136,0,.055);
        road.end=road.delay+.103+(n>=20?.025:0);
        // Long telegraphs have room to finish the braking step before
        // the lunge. A quick attack lands directly on its leading heel.
        road.direct=n<20&&n!==12&&(n!==19||o.action==='bare');
        road.y=f.p.root.y;
        road.wait=0;
      }
    }
    if(f.rig.num===12&&(!valid||o.action!=='slam'||o.u<.575||o.u>.75))
      road.pins[0].braced=road.pins[1].braced=false;
    road.dt=dt;road.time=o.time;road.x=x;road.scale=scale;road.go=go;road.valid=true;
    f.balance=road;
    f.pace=go?1:0;
    f.leading=go?0:road.front;
  }
  function balance(f,i,foot,leg){
    const state=f.balance;
    if(!state?.mode)return;
    const pin=state.pins[i],t=f.time-state.start;
    const from=(pin.x-state.x)/state.scale;
    let x=foot.x-roll(leg.sole,foot.a),h=foot.height,a=foot.a;
    if(state.mode<0){
      const first=state.first===i;
      const progress=first?gate(t,0,state.delay):gate(t,state.delay,state.end);
      if(i===f.leading&&first&&state.direct&&state.name===f.action){
        const step=global.DayZMotion.catalogue[f.rig.num][f.action]?.step;
        // An airborne lead boot can land directly in the attacking
        // stance. There is no second shuffle between two planted feet.
        if(step&&f.u<step.land){
          x-=f.destination-f.lead;h=0;a-=f.tip;
          state.lead=1;
        }else state.lead=0;
      }else if(i===f.leading)state.lead=0;
      const arc=min(4.62,.206*abs(x-from))*4*progress*(1-progress);
      a=mix(pin.a,a,progress);
      const startHeight=first?pin.h:pin.h*(1-gate(t,0,.053));
      h=mix(startHeight,h,progress)+arc;
      x=mix(from,x,progress);
      if(t>=state.end&&!state.lead&&i)state.mode=0;
    }else{
      const k=max(gate(t,0,.123),gate(abs(state.x-state.origin)/abs(state.scale),0,17.4));
      if(foot.air>0&&foot.air<1&&!pin.released){
        if(!pin.inAir){pin.at=t;pin.begin=foot.air;pin.inAir=true;}
        if(foot.air>.712||t-pin.at>.18)pin.released=true;
      }
      if(pin.inAir&&!foot.air)pin.released=true;
      // Only carry the difference at toe-off into the flight arc.
      // Holding an airborne toe at the launch point would tuck the
      // runner's heel into the knee as the shin rotates through vertical.
      if(!pin.inAir)pin.bias=from-x;
      const free=pin.released?1:pin.inAir?max(gate(foot.air,pin.begin,max(.58,pin.begin+.18)),gate(t-pin.at,0,.18)):0;
      x=mix(from,x+pin.bias*(1-free),k);
      h=mix(pin.h,h,k);
      a=mix(pin.a,a,k);
      if(i&&k===1&&state.pins[0].released&&state.pins[1].released)state.mode=0;
    }
    foot.x=x+roll(leg.sole,a);foot.a=a;
    foot.height=h;foot.lock=h<1e-5;
    foot.y=-support(leg.sole,a)-h-leg.plane;
  }
  // An inspection clip can be scrubbed in either direction. At each
  // end of a complete stride, plant the boots in sequence using the
  // same sole pivots as the road solver, without retaining its history.
  function reviewLeg(f,i,leg,foot,origin){
    const t=f.review,lead=i===f.leading;
    const k=i?gate(t,0,.49):gate(t,.49,1);
    const a=foot.a,to=lead?f.tip:-f.push;
    const old=foot.x-roll(leg.sole,a);
    let goal=origin-(lead?f.lead:0);
    if(f.rig.num===30)goal+=i?2.16:11.97;
    if(f.rig.num===8)goal+=2.42;
    const h=max(0,-support(leg.sole,a)-foot.y-leg.plane);
    const arc=min(4.62,.206*abs(goal-old))*4*k*(1-k);
    foot.a=mix(a,to,k);
    foot.x=mix(old,goal,k)+roll(leg.sole,foot.a);
    foot.height=mix(h,lead?f.toeLift:0,k)+arc;
    foot.y=-support(leg.sole,foot.a)-foot.height-leg.plane;
    foot.lock=foot.height<1e-5;
    foot.air*=1-k;
  }
  // Timed cubic arcs. A key stores position and speed per cycle. The
  // runner rolls off his toes before the sprint pose and sweeps the foot
  // back under his centre of mass before heel strike.
  function arcValue(t,curve){
    let i=1;
    while(i<curve.length-1&&curve[i][0]<t)i++;
    const a=curve[i-1],b=curve[i],span=b[0]-a[0],u=clamp((t-a[0])/span);
    return mix(a[1],b[1],fade(u))+u*(1-u)*span*((1-u)*a[2]-u*b[2]);
  }
  const runRoll=[
    [0,24,-134],[.1253,0,0],[.1844,-8.5357,-164.2693],
    [.302,-28,-275],[.46,-115.942703,-409.5897],[.5331,-129,0],
    [.607,-113.1867,403.006],[.7396,-42.248,576.4528],[.8708,1.4705,148.8],
    [.96,26.704739,0],[1,24,-134]
  ];
  const runClearance=[
    [.302,0,0],[.3883,5.1,163.644],[.46,19.48669,156.3366],
    [.5185,23.1056,0],[.6116,14.013,-125.792],[.7066,6.386,-62.6858],
    [.793,4.926,5.7369],[.96,.533562,-37.4],[1,0,0]
  ];
  const runPath=[
    [[.302,0,0],[.46,17.322,44.004],[.4959,17.7694,0],[.7024,1.6401,-139.067],
    [.8275,-18.5443,-92.9738],[.9084,-20.2328,0],[.96,-17.625,86.7302],[1,0,0]],
    [[.302,0,0],[.46,14.7898,41.7594],[.526,16.3764,0],[.683,3.4403,-119.6593],
    [.8092,-18.8935,-150.28],[.9043,-21.76,0],[.96,-19.416013,57.2636],[1,0,0]]
  ];
  function bindRun(leg,i,g){
    const flight=runPath[i].map(a=>a.slice());
    const contact=i?-22.27:-21.22;
    const a=-28*D,b=24*D;
    const off=flight[0],land=flight[flight.length-1];
    off[1]=contact+g.stride*g.duty+roll(leg.sole,a);
    off[2]=g.stride-275*D*support(leg.sole,a);
    land[1]=contact+roll(leg.sole,b);
    land[2]=g.stride-134*D*support(leg.sole,b);
    leg.run={contact,flight};
  }
  function race(f,i,leg,foot,origin,k){
    const {t}=foot,angle=arcValue(t,runRoll)*D;
    const g=f.gait,land=t<=g.duty;
    if(!leg.run)bindRun(leg,i,g);
    const x=land?leg.run.contact+t*g.stride+roll(leg.sole,angle):arcValue(t,leg.run.flight);
    const h=land?0:arcValue(t,runClearance);
    foot.a=angle*k;
    foot.height=max(0,h-(2-f.liftAdd)*.7*pulse(t,.36,.53,.9))*k;
    foot.x=mix(origin,x,k);
    foot.y=-support(leg.sole,foot.a)-leg.plane-foot.height;
  }
  function target(f,i){
    const leg=f.rig.legs[i],foot=f.foot[i],g=f.gait,front=i?1:-1;
    const t=wrap(f.phase+i*.5), k=f.pace??f.drive, duty=g.duty, v=clamp((t-duty)/(1-duty));
    const air=sin(PI*v), scoop=air*air;
    const lift=scoop*(1+g.late*(.5-v));
    const stride=g.stride, swing=t*stride-stride*fade(v)-duty*stride*.5;
    const heel=g.heel*(1-gate(t,0,.135))+g.heel*gate(v,.67,1);
    const toe=-g.toe*gate(t,duty*.60,duty)*(1-gate(v,.24,.89));
    const a=(heel+toe-g.fold*lift)*k*D;
    const limp=f.rig.num===4&&i===1;
    const bias=limp?.29:1;
    const h=((g.lift+f.liftAdd)*lift*bias)*k;
    // During support, lift is zero and the sole sits at precisely y=0.
    foot.t=t;foot.swingPhase=v;foot.air=k>0?v:0;foot.a=a;foot.plane=leg.plane;
    foot.height=h;
    // The screamer straightens both knees as she braces for the note.
    // Always release the extension before returning to a moving stride.
    if(f.rig.num===16)foot.brace=(f.brace||0)*(1-f.drive);
    // The carrier spreads his feet before pushing. As his weight
    // transfers the hips turn and the bent knees come into side view.
    if(f.rig.num===15)foot.hipsOpen=f.action==='attack'?pulse(f.u,.056,.592,.918):0;
    const lead=i===f.leading;
    const origin=(lead?-1:1)*(f.width+abs(leg.hip.x));
    const slide=v>0?mix(roll(leg.sole,-g.toe*D),roll(leg.sole,g.heel*D),fade(v)):roll(leg.sole,a);
    const arc=lift*(g.kick*(1-2*v)+g.fold*.15);
    const stepX=mix(leg.hip.x*.23+front*g.track*.20,front*(abs(leg.hip.x)+.64*f.width),g.guard||0)+swing+slide+arc;
    foot.x=mix(origin,stepX,k);
    if(g.advance)foot.x+=g.advance*k;
    if(f.rig.num===30)foot.x+=i?2.16:11.97;
    if(f.rig.num===13)foot.x+=3.61*k;
    if(f.rig.num===8)foot.x+=(i?4.8:4.1-9.28*gate(v,.017,.23)*(1-gate(v,.36,.714)))*k+2.42;
    foot.y=-support(leg.sole,a)-h-leg.plane;
    if(f.rig.num===9&&v>0){
      const high=gate(v,.38,.648)*(1-gate(v,.775,.98))*k;
      // Let the spikes clear the ledge. Present them downward before
      // landing, instead of sliding an upright boot over the ground.
      foot.a=mix(foot.a,-1.3*D,high);
      foot.x+=high*(i?1.26:3.34);
      foot.y=min(foot.y-2.67*high,-support(leg.sole,foot.a)-leg.plane);
    }
    if(g.hurry&&v>0){
      const curve=g.hurry;
      const flick=gate(v,0,curve[5])*(1-gate(v,curve[6],curve[7]))*k;
      const front=gate(v,curve[8],curve[9])*(1-gate(v,curve[10],1))*k;
      foot.a-=flick*curve[0]*D;
      foot.height+=flick*curve[1]+front*curve[2];
      foot.y=-support(leg.sole,foot.a)-leg.plane-foot.height;
      foot.x-=flick*curve[3]-front*curve[4];
    }
    if(f.rig.num===2)race(f,i,leg,foot,origin,k);
    if(f.rig.num===25&&v>0){
      const high=gate(v,.32,.699)*(1-gate(v,.782,.997))*k;
      const snap=gate(v,.49,.729)*(1-gate(v,.878,.999))*k;
      foot.x-=9.45*high;
      foot.a+=29*snap*D;
      foot.y=min(foot.y-4.1*high,-support(leg.sole,foot.a)-leg.plane);
    }
    // Change the boot angle around the support patch, never the ankle
    // centre. On the return stroke the opposite foot owns the weight.
    const tip=f.pace===1?0:lead?f.tip:-f.push;
    if(tip){
      const angle=foot.a+tip;
      foot.x+=roll(leg.sole,angle)-roll(leg.sole,foot.a);
      foot.y+=support(leg.sole,foot.a)-support(leg.sole,angle);
      foot.a=angle;
    }
    if(f.lead>0&&lead&&f.pace!==1){
      foot.x-=f.lead;foot.y-=f.toeLift;
      foot.height+=f.toeLift;
    }
    foot.lock=(k===0||!scoop)&&(!lead||f.pace===1||!(f.toeLift>0));
    if(f.review>0)reviewLeg(f,i,leg,foot,origin);
    else balance(f,i,foot,leg);
    return foot;
  }
  function avoidLock(a,b,width){
    const t=max(0,width-abs(a-b));
    return max(a,b)+t*t/(4*width);
  }
  // The heel may leave the road before the toe. Limit the relative boot
  // angle by rolling it around the contact patch. A rigid ankle on a flat
  // foot would otherwise fold through the shin as the hips pass it.
  // An orthographic side view of the sprint. Both legs keep identical
  // femur and tibia lengths. As the knee swings towards the viewer the
  // screen sees less of the thigh. As the foot flicks away it sees less
  // of the shin. The effective lengths come from removing the depth
  // component of each bone, never from scaling a rendered limb.
  // A stride can turn a foreshortened leg into the image plane. The
  // drawing gives projected lengths, the common bone lengths bound the
  // other end of the range. Release depth smoothly before the knee locks.
  function unfold(foot,leg,hip,drive){
    const l=leg.knee.len,m=leg.ankle.len;
    const d=hypot(foot.x-hip.x,foot.y-hip.y),span=l+m;
    const q=leg.turn;
    const t=q&&foot.t<q[0]&&q[2]>1?foot.t+1:foot.t;
    let open=q?drive*q[3]*pulse(t,q[0],q[1],q[2]):0;
    if(q?.length>4){
      const swing=foot.t<q[4]&&q[6]>1?foot.t+1:foot.t;
      open+=drive*q[7]*pulse(swing,q[4],q[5],q[6]);
    }
    // Ease the shin into view before the extended knee approaches its
    // limit. A straight-leg passing pose is brief and belongs to a
    // particular stride phase. Braking and falls use the mobile joint.
    let reach=leg.depth[2]||.958,blend=0;
    if(foot.hipsOpen)reach-=.068*foot.hipsOpen;
    if(foot.brace)reach=mix(reach,.99759,foot.brace);
    if(leg.profile){
      const diff=abs(foot.t-leg.profile[0]);
      blend=drive*(1-gate(min(diff,1-diff),0,leg.profile[2]||.154));
      reach=mix(reach,leg.profile[1],blend);
    }
    // A deeply foreshortened passing leg can keep turning toward the
    // viewer on its way into extension. Let its projected length cross the
    // reference length continuously, with the same slope on both sides.
    const tuck=leg.profile?.[3]||0;
    const softness=leg.profile?mix(1.745,tuck||.022,blend):foot.brace!=null?mix(1.812,.022,foot.brace):.234+3.75*(foot.hipsOpen||0);
    const base=span-tuck*blend;
    const wanted=avoidLock(base+open,d/reach,softness);
    const weight=min(1,(wanted-span)/max(.001,leg.max-span));
    foot.thigh=mix(l,leg.depth[0],weight);
    foot.shin=mix(m,leg.depth[1],weight);
    foot.fold2=(foot.thigh+foot.shin)**2-2*foot.thigh*foot.shin*(1-cos(140*D));
  }
  function projectRun(f,leg,foot,hip){
    const t=foot.t,k=f.drive*(1-f.air);
    const rear=pulse(t,.255,.46,.746)*k;
    const lead=(t>=.5?gate(t,.706,.958):1-gate(t,.012,.22))*k;
    const l=leg.knee.len,m=leg.ankle.len;
    const lz=rear*sqrt(l*l-11.98*11.98)+lead*sqrt(l*l-11.103*11.103);
    const mz=rear*sqrt(m*m-12.408*12.408);
    const u=sqrt(l*l-lz*lz),w=sqrt(m*m-mz*mz);
    // During braking the sole may already be pinned on the road.
    // Unwind the rotation towards the viewer before hyperextension.
    const d=hypot(foot.x-hip.x,foot.y-hip.y);
    const limit=(l+m-d-.43)/max(.001,l+m-u-w);
    const blend=max(0,1-avoidLock(0,1-limit,.073));
    foot.thigh=mix(l,u,blend);foot.shin=mix(m,w,blend);
    foot.fold2=(foot.thigh+foot.shin)**2-2*foot.thigh*foot.shin*(1-cos(140*D));
  }
  function heel(leg,foot,hip,side){
    const l=foot.thigh??leg.knee.len,m=foot.shin??leg.ankle.len;
    const dx=foot.x-hip.x,dy=foot.y-hip.y,d2=dx*dx+dy*dy;
    const aim=angle(dx,dy)-acos(clamp((d2+m*m-l*l)/(2*m*sqrt(max(.01,d2))),-1,1));
    const a=foot.a,excess=a-aim-D*43;
    if(excess<=0)return;
    const turn=softLimit(excess*gate(excess,0,14*D)*.73,D*37);
    const next=max(-D*66,a-turn);
    const slide=roll(leg.sole,next)-roll(leg.sole,a);
    const unweighted=foot.lock?0:gate(foot.height,0,leg.max*.178);
    foot.x+=slide*(foot.lock?1:(.75+.25*cos(foot.air*TAU))*(1-.723*unweighted));
    foot.y+=support(leg.sole,a)-support(leg.sole,next);
    foot.a=next;
    if(!foot.lock){
      const limit=min(hip.y+leg.max*.346-abs(foot.x-hip.x)*.215,-support(leg.sole,next)-side);
      foot.y=max(foot.y,limit);
    }
  }
  function plant(f) {
    const {rig:r,p}=f,legs=r.legs,g=f.gait;
    target(f,0);target(f,1);
    let y=-r.height+f.sink+(g.bob*cos((f.phase-.07)*2*TAU)-(g.rise||0))*f.drive;
    let low=-Infinity,high=Infinity;
    const road=f.balance;
    const starting=road?.mode===1;
    const k=starting?max(f.drive,gate(f.time-road.start,.03,.221)):f.drive;
    const spread=1-(.24+.32*(1-f.swing))*k*(1-(g.guard||0));
    const turn=starting?road.front*(1-gate(f.time-road.start,.03,.22)):
      road?.mode===-1&&!g.trackHips?f.leading*gate(f.time-road.start,0,road.delay):f.leading;
    for(let i=0;i<2;i++){
      const foot=f.foot[i],x=mix(legs[i].hip.x,legs[1-i].hip.x,turn)*spread;
      if(r.num===8){
        foot.hip=mix(x,legs[i].hip.x,f.drive);
      }else if(g.trackHips){
        const hip=g.hipTrack??(r.num===2?1.57:3.74);
        foot.hip=mix(x,(g.hipOffset||0)-hip*cos(TAU*(foot.t-.02)),k);
      }else foot.hip=x;
    }
    for(let i=0;i<2;i++){
      const leg=legs[i],foot=f.foot[i],a=leg.max*.831;
      if(!foot.lock&&foot.air>0&&foot.air<1){
        const edge=a;
        const over=abs(foot.x-foot.hip-f.shift)-edge;
        if(over>0)foot.x-=Math.sign(foot.x-foot.hip-f.shift)*over*gate(over,0,4)*gate(foot.air,0,.23)*(1-gate(foot.air,.81,1));
      }
      if(f.balance){
        // Save the requested angle before the heel solver. Feeding its
        // output back as a command on the next step rolls the ankle twice.
        const s=f.balance,pin=s.pins[i];
        pin.end=s.x+(foot.x-roll(leg.sole,foot.a))*s.scale;pin.angle=foot.a;
        pin.height=max(0,-foot.y-support(leg.sole,foot.a)-leg.plane);
      }
      low=max(low,foot.x-foot.hip-a);high=min(high,foot.x-foot.hip+a);
    }
    const x=clamp(f.shift,low,high);
    for(let i=0;i<2;i++){
      const leg=legs[i],foot=f.foot[i],d=foot.x-foot.hip-x;
      const reach=leg.max*(g.extension||.978);
      const softness=road?.mode===-1?1.37+3.89*(1-gate(f.time-road.start,0,road.end)):1.37;
      y=avoidLock(y,foot.y-leg.hip.y-sqrt(max(.01,reach*reach-d*d)),softness);
    }
    if(road?.mode===-1){
      // A loaded heel releases the hips gradually. The reach constraint
      // still has priority if the opposite leg is already straight.
      y=max(y,mix(road.y,y,gate(f.time-road.start,0,.095)));
    }else if(starting&&road.dt>0){
      // A stretched rear leg can release several units of compression
      // at once. Keep the pelvis from popping upward on that one frame.
      y=max(y,p.root.y-168*road.dt);
    }
    write(p.root,x,y);
    for(let i=0;i<2;i++){
      const leg=legs[i],foot=f.foot[i],a=p['thigh'+i],b=p['calf'+i],end=p['shoe'+i];
      write(a,x+foot.hip,y+leg.hip.y);
      // In a passed-leg pose the boot must remain below the hip.
      // Ease into the limit before the two-link triangle can reverse.
      if(foot.height>0){
        const sideways=abs(foot.x-a.x);
        const recovery=r.num===2?gate(foot.swingPhase,.01,.16)*(1-gate(foot.swingPhase,.31,.49))*f.drive:0;
        const limit=min(-support(leg.sole,foot.a)-leg.plane,a.y+leg.max*(r.num===8?.302:.367)-.245*sideways-5.31*recovery);
        const overflow=limit-foot.y;
        if(overflow>0)foot.y+=overflow;
      }
      if(r.num===2)projectRun(f,leg,foot,a);
      if(leg.depth)unfold(foot,leg,a,f.drive);
      heel(leg,foot,a,leg.plane);
      if(leg.depth)unfold(foot,leg,a,f.drive);
      // A wide boot can roll towards the hip as it leaves the road.
      // Keep space for the calf even with a strongly unequal leg pair.
      if(!foot.lock){
        const dx=foot.x-a.x,dy=foot.y-a.y;
        const fold2=foot.fold2??leg.fold2;
        if(dx*dx+dy*dy<fold2)foot.y=min(a.y+sqrt(fold2-dx*dx),-support(leg.sole,foot.a)-leg.plane);
      }
      end.a=foot.a;
      solve(a,b,end,foot.x,foot.y,leg.knee,leg.ankle,1,1,foot.thigh,foot.shin);
      if(f.air>0){
        const air=f.air,front=i?1:-1;
        a.a+=D*air*(i?-13:22);
        b.a+=D*air*(i?-32:-12);
        if(r.num===8){
          const flex=delta(b.a+leg.ankle.dir-a.a-leg.knee.dir);
          const relax=avoidLock(0,-141*D-flex,.118);
          a.a-=relax*.41;b.a+=relax*.59;
        }
        end.a+=D*air*(-19-front*8);
        bind(b,a,leg.knee,(b.a-a.a-leg.knee.a)/D);
        bind(end,b,leg.ankle,(end.a-b.a-leg.ankle.a)/D);
      }
    }
  }
  function torso(f){
    const {p,rig:r}=f;
    const b=r.base;
    bind(p.chest,p.root,b.chest,-f.lean);
    p.chest.y+=f.breath;
    // A pickup starts with the hips, then the spine folds and the
    // shoulder descends. Neither forearm can grow to meet a low object.
    let scoop=0,slab=0,pound=0;
    if(r.num===12){
      const u=f.u;
      if(f.action==='throw')scoop=gate(u,.009,.151)*(1-gate(u,.206,.346));
      if(f.action==='slab')slab=gate(u,.005,.143)*(1-gate(u,.241,.414));
      if(f.action==='slam')pound=gate(u,.405,.566)*(1-gate(u,.667,.841));
      p.chest.y+=11.96*scoop+7.86*slab+8.83*pound;
      p.chest.x+=3.26*scoop-1.6*pound;
    }
    bind(p.head,p.chest,b.head);
    p.head.a=D*f.look;
    if(r.num===4&&f.action==='attack'){
      const bite=pulse(f.u,.338,.577,.782);
      p.head.x-=3.84*bite;
      p.head.y-=1.52*bite;
    }
    if(r.num===13&&f.action==='attack'){
      const recoil=gate(f.u,.346,.539)*(1-gate(f.u,.66,.797));
      p.head.x+=1.91*recoil;
      p.head.y-=2.22*recoil;
    }
    if(f.latch){
      // Move the entire head socket before resolving its jaw and eyes.
      p.head.y+=7.24*f.latch;p.head.x-=10.8*f.latch;
    }
    for(let i=0;i<2;i++){
      const src=r.arms[i].shoulder, arm=p['upper'+i];
      offset(arm,p.chest,src.x,src.y);
      arm.x+=f.twistBody*(i?-1:1);
      if(i)arm.y+=max(0,f.lean-10)*.148+max(0,f.twistBody)*.38;
      if(r.num===2){
        const reach=gate(f.arm[1][0],-31,68);
        const drive=f.action?gate(f.u,.33,.57)*(1-gate(f.u,.721,.917)):0;
        if(i){
          arm.x-=(.33+2.84*f.drive)*reach;
          const rear=gate(-f.arm[1][0],44,93);
          arm.x-=1.29*rear;arm.y-=2.93*rear;
          arm.y+=3.8*reach+1.35*drive;
        }else{
          const punch=gate(f.arm[0][0],-14,22)*f.drive;
          arm.x+=3.45*drive-1.6*gate(f.arm[0][0],8,24)-2.57*punch;
          arm.y-=4.36*punch;
          arm.y-=4.19*drive;
          const backswing=gate(-f.arm[0][0],29,98)*f.drive;
          arm.x+=3.8*backswing;arm.y-=6.9*backswing;
        }
      }
      if(r.num===12){
        arm.y+=scoop*(i?10.32:1.04)+slab*(i?7.04:1.74)+pound*(i?15.61:-.98);
        arm.x+=scoop*(i?3.9:-1.6);
      }
      if(r.num===30&&i&&f.action==='attack'){
        const step=pulse(f.u,.346,.58,.892);
        arm.y+=step*6.78;arm.x-=step*2.7;
      }
      if(r.num===31&&(f.action==='wave'||f.action==='leap')){
        const wave=f.action==='wave';
        const k=wave?gate(f.u,.39,.58)*(1-gate(f.u,.73,.92)):gate(f.u,.65,.8)*(1-gate(f.u,.841,.993));
        if(i){arm.y+=13.35*k;arm.x-=2.2*k;}
        else arm.x-=4.6*k;
      }
    }
  }
  function softLimit(d,limit){
    const t=abs(d),k=limit*.83;
    if(t<=k)return d;
    const h=limit-k;
    return Math.sign(d)*(k+h*(t-k)/(t-k+h));
  }
  function arm(f,i,angles){
    const {p,rig:r}=f,a=p['upper'+i],b=p['fore'+i],e=p['hand'+i],m=r.arms[i];
    const u=angles[0]*D,v=u+softLimit(delta((angles[1]-angles[0])*D),154*D);
    const hand=v+softLimit(delta((angles[2]-angles[1])*D),54*D);
    a.a=u-m.elbow.dir;
    offset(b,a,m.elbow.x,m.elbow.y,v-m.wrist.dir);
    // In the spit pose the far forearm points towards the viewer. As
    // the palm pushes forward its full side length comes into view.
    if(r.num===15&&!i&&f.action==='attack'){
      const extend=1+.436*pulse(f.u,.312,.589,.868);
      offset(e,b,m.wrist.x*extend,m.wrist.y*extend,hand-m.gripA);
    }else offset(e,b,m.wrist.x,m.wrist.y,hand-m.gripA);
    offset(f.palm[i],e,...m.grip);
  }
  // Two-bone reach with the palm included in the lower link. The user of
  // a tool specifies its handle, never two unrelated wrist rotations.
  function reach(f,i,x,y,curl=0,bend=-1,blend=1,projection=1) {
    const m=f.rig.arms[i], u=f.p['upper'+i],v=f.p['fore'+i],w=f.p['hand'+i];
    const c=curl*D, a=m.elbow.len, h=m.wrist.len*projection, r=m.gripR;
    const k=h+cos(c)*r, l=sin(c)*r;
    const b=hypot(k,l),off=atan2(l,k);
    const dx=x-u.x,dy=y-u.y,dist=hypot(dx,dy);
    const d=clamp(dist,abs(a-b)+.002,a+b-.002);
    const ua=angle(dx,dy)+bend*acos(clamp((a*a+d*d-b*b)/(2*d*a),-1,1));
    const fa=ua-bend*acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1))-off;
    const hand=fa+c;
    const bend0=delta(v.a+m.wrist.dir-u.a-m.elbow.dir);
    const wrist0=delta(w.a+m.gripA-v.a-m.wrist.dir);
    let change=delta(ua-m.elbow.dir-u.a);
    // The upper hook leaves the overhead line in a forward arc. When
    // the shoulder passes under the anchor, the instantaneous shortest
    // path changes sign and would send the elbow back through the ribs.
    if(!i&&f.latch&&change<-PI*.64)change+=TAU;
    u.a+=change*blend;
    const fore=u.a+m.elbow.dir+mix(bend0,delta(fa-ua),blend);
    offset(v,u,m.elbow.x,m.elbow.y,fore-m.wrist.dir);
    const q=mix(1,projection,blend);
    offset(w,v,m.wrist.x*q,m.wrist.y*q,fore+mix(wrist0,c,blend)-m.gripA);
    offset(f.palm[i],w,...m.grip);
    return dist-d;
  }
  function touch(f,i,x,y,palm,bend,blend=1){
    const arm=f.rig.arms[i],p=f.p;
    const a=p['upper'+i],b=p['fore'+i],c=p['hand'+i];
    const oldA=a.a,oldB=b.a,oldC=c.a;
    solve(a,b,c,x,y,arm.elbow,arm.wrist,bend,.974+.026*gate(blend,.94,1));
    const oldUpper=oldA+arm.elbow.dir,oldFore=oldB+arm.wrist.dir;
    const goalFore=b.a+arm.wrist.dir;
    const turn=mix(delta(oldFore-oldUpper),delta(goalFore-a.a-arm.elbow.dir),blend);
    const wrist=mix(delta(oldC+arm.gripA-oldFore),delta(palm-goalFore),blend);
    a.a=oldA+delta(a.a-oldA)*blend;
    const fore=a.a+arm.elbow.dir+turn;
    offset(b,a,arm.elbow.x,arm.elbow.y,fore-arm.wrist.dir);
    offset(c,b,arm.wrist.x,arm.wrist.y,fore+wrist-arm.gripA);
    offset(f.palm[i],c,...arm.grip);
  }
  // A climber's hips swing beneath his loaded hand. Unlike the posing
  // clips the live cable supplies both sockets, including the sag and
  // rebound of the section of line currently under the actor.
  function hang(f,o){
    if(f.action!=='climb'||o.groundClimb||!global.Climber)return;
    const u=f.u,live=!!o.cable;
    const load=f.latch=live?1-gate(o.letGo,0,.369):gate(u,.041,.226)*(1-gate(u,.732,.935));
    if(!load)return;
    const p=f.p,r=f.rig;
    const travel=live?o.travel:96*1.68*clamp((u-.223)/.515);
    const wave=TAU*travel/96,hitch=live?o.wind:0;
    const hooks=f.hooks||(f.hooks=[{},{}]);
    for(let i=0;i<2;i++){
      const target=hooks[i],q=live?o.cable[i]:target;
      if(!live){
        global.Climber.gripStep(q,travel,i);
        q.y=-148+q.lift;
      }
      target.x=q.x/1.46;target.y=q.y/1.46;target.free=q.lift/16;target.twist=q.twist;
    }
    const mid=(hooks[0].x+hooks[1].x)*.5;
    const x=-1.02+mid*.68-.84*sin(wave);
    let y=-46.85+1.12*cos(wave*2)-.76*hitch+f.breath;
    // The clavicles turn towards the bearing hand. Raise the ribcage
    // with them when the line sags, instead of pulling the shoulders
    // out of their sockets to satisfy two distant constraints.
    for(let i=0;i<2;i++){
      const target=hooks[i],d=i?1:-1,m=r.arms[i];
      const cross=gate((x-target.x)*d,-14,16);
      const curl=target.curl=d*(19-target.free*17+10*cross);
      const len=m.elbow.len+hypot(m.wrist.len+cos(curl*D)*m.gripR,sin(curl*D)*m.gripR)-.84;
      const sx=target.sx=d*((i?9.6:8)-12.3*cross);
      const sy=target.sy=-24.64-2.76*cross+1.31*target.free;
      const dx=target.x-x-sx;
      const top=target.top=target.y+sqrt(max(.1,len*len-dx*dx));
      y-=avoidLock(0,y+f.breath+sy-top-2,4.78);
    }
    for(const t of hooks){
      t.anchorX=x+t.sx;
      const origin=y+f.breath+t.sy;
      t.anchorY=origin-avoidLock(0,origin-t.top,4.68);
    }
    const dx=(x-p.root.x)*load,dy=(y-p.root.y)*load;
    p.root.x+=dx;p.root.y+=dy;
    f.lean=mix(f.lean,-4.18+3.1*sin(wave),load);
    f.look=mix(f.look,-18.5+3.1*cos(wave)-8*hitch,load);
    f.twistBody=mix(f.twistBody,3.8,load);
    for(let i=0;i<2;i++){
      const a=p['thigh'+i],v=p['calf'+i],w=p['shoe'+i],leg=r.legs[i];
      f.foot[i].lock=false;
      a.x+=dx;a.y+=dy;
      const swing=(i?-1:1)*cos(wave-.48);
      const thigh=(i?39:73)+32*swing+19*hitch;
      const shin=(i?-71:-36)+17*swing+8*hitch;
      a.a+=delta(thigh*D-leg.knee.dir-a.a)*load;
      offset(v,a,leg.knee.x,leg.knee.y,v.a+delta(shin*D-leg.ankle.dir-v.a)*load);
      offset(w,v,leg.ankle.x,leg.ankle.y,mix(w.a,(i?-29:-14)*D+sin(wave)*.13,load));
    }
  }
  function latch(f){
    const p=f.p;
    if(f.latch>.41){
      const r=f.rig;
      if(!r.overhead){
        r.overhead=r.body.filter(k=>k!=='upper1'&&k!=='fore1'&&k!=='hand1');
        r.overhead.push('upper1','fore1','hand1');
      }
      f.order=r.overhead;
    }
    for(let i=0;i<2;i++){
      const t=f.hooks[i],a=p['upper'+i],d=i?1:-1;
      const ease=f.latch,curl=t.curl;
      a.x=mix(a.x,t.anchorX,ease);
      a.y=mix(a.y,t.anchorY,ease);
      // Solve on the loaded shoulder and carry its bend into the drop.
      // Solving from the falling body first would suddenly straighten
      // the elbow as the cable moves out of reach.
      reach(f,i,a.x+t.x-t.anchorX,a.y+t.y-t.anchorY,curl,d,ease);
    }
  }
  // The leaper walks on the whole left palm for part of each stride.
  // Match *velocity* as well as position on entry and release. Let the
  // scapula drop to absorb weight rather than dragging the fingertips.
  const vaultSweep=[[0,0,1],[.157,.112,0],[.386,.015,-.71],[.657,-.119,-.38],[.782,-.165,0],[.896,-.104,1]];
  const vaultRise=[[0,0,0],[.092,5.84,66],[.264,14,9],[.456,14,-4],[.697,11,-20],[.783,6.11,-68],[.896,0,0]];
  function vaultPalm(f,keep){
    const t=wrap(f.phase-.621),a=f.p.upper0,arm=f.rig.arms[0];
    const k=f.drive,g=f.gait;
    const dx=t>=.896?t-.951:.049+arcValue(t,vaultSweep);
    const lift=k*arcValue(t,vaultRise);
    const swing=.019*lift+.55*pulse(t,.216,.446,.641)*k;
    let x=-48.125+dx*g.stride*k;
    const state=f.balance;
    if(state?.plantedPalm){
      const lock=(state.grasp-state.x)/state.scale;
      // Preserve the actual last contact while braking, then release
      // the offset as the palm rises into the reach.
      const free=max(gate(lift,.018,3),gate(1-keep,.005,.45),gate(abs(lock-x),8,16));
      x=mix(lock,x,free);
      if(free===1)state.plantedPalm=false;
    }
    const floor=-support(f.rig.edge.hand0,swing);
    const soft=gate(lift,.69,6.86);
    const reach=(arm.elbow.len+arm.wrist.len)*(.996-.067*soft);
    const span=sqrt(max(1,reach*reach-(x-a.x)**2));
    const y=floor-lift;
    const dip=avoidLock(0,y-a.y-span,.063+soft*5.56);
    const give=min(4.81,dip)*(1-soft)*keep;
    a.y+=give;
    touch(f,0,x,y-dip+give,arm.gripA+swing,-1,keep);
    if(state&&lift<.034&&keep>.997&&abs(f.p.hand0.y-floor)<.055){
      if(!state.plantedPalm)state.grasp=state.x+f.p.hand0.x*state.scale;
      state.plantedPalm=true;
    }
  }
  function anchors(f,o){
    if(f.latch)latch(f);
    const n=f.rig.num,k=f.drive,m=f.rig,p=f.p,b=f.twistBody;
    const layer=f.rig.body;
    const keep=(1-(f.free||0))*(1-f.air);
    if(n===5||n===10){
      if(n===10&&(o.armLost||o.bare&&!o.hatGrip))return;
      f.order=layer;
      const mark=offset(f.targets[1],p.head,n===5?18.400077:15.518068,n===5?-12.621714:-14.462012);
      if(n===5){
        // Keep the receiver on the ear during the flinch. The shoulder
        // drops under the skull before the wrist can crush the elbow.
        const shoulder=p.upper1;
        const space=hypot(mark.x-shoulder.x,mark.y-shoulder.y);
        shoulder.y+=keep*avoidLock(0,11.38-space,.56);
      }
      const grip=n===10&&o.bare?o.hatGrip*(1-f.air):keep;
      reach(f,1,mark.x,mark.y,n===5?13.224:11.647,1,grip);
    }
    if(n===15){
      // Keep the near hand on the tank harness during the far palm strike.
      const tug=f.action==='attack'?pulse(f.u,.28,.59,.92):0;
      const grasp=offset(f.targets[1],p.chest,5.545443,-10.044884-1.22*tug);
      reach(f,1,grasp.x,grasp.y,8.885+4*tug,-1,1-f.air);
    }
    if(n===4){
      // The medic cradles the red sleeve. The near forearm returns
      // towards the lens and unfolds as he pitches into the bite.
      const mark=offset(f.targets[1],p.chest,-5.55085,7.14471);
      mark.x+=p.upper1.x-p.chest.x;mark.y+=p.upper1.y-p.chest.y;
      reach(f,1,mark.x,mark.y,-9.782,1,keep,6.997/11.774);
    }
    if(n===25){
      const mark=offset(f.targets[1],p.chest,3.83,-.23);
      reach(f,1,mark.x,mark.y,16,-1,keep);
    }
    if(n===8)vaultPalm(f,keep);
    if(n===30){
      const a=p.upper0;
      const palm=.162,rotation=palm-m.arms[0].gripA;
      const press=support(m.edge.hand0,rotation);
      const carry=wrap(f.phase-.946);
      const lift=7.3*gate(carry,.523,.728)*(1-gate(carry,.762,.993));
      const vy=-press-lift*k;
      const len=(m.arms[0].elbow.len+m.arms[0].wrist.len)*.995;
      const span=sqrt(max(0,len*len-(vy-a.y)**2));
      const bracing=f.action==='attack'?pulse(f.u,.29,.58,.89):0;
      const follow=gate(carry,.509,1);
      const x=max(a.x-span,mix(a.x-10.23+bracing*6.86,-55.14+f.gait.stride*(carry-follow),k));
      const braced=f.action==='attack'||f.action==='charge';
      touch(f,0,min(x,a.x-2),vy,palm,1,braced?1-f.air:keep);
    }
  }
  function clearance(f,i) {
    const r=f.rig,key='hand'+i,h=f.p[key],a=f.p['upper'+i],b=f.p['fore'+i];
    const arm=r.arms[i],dist=support(r.edge[key],h.a);
    const y=-dist-.24,over=h.y-y;
    if(r.num===8&&!i&&over<=.2401)return;
    if(over<=-.8)return;
    const goal=over>.8?y:h.y-(over+.8)**2/3.2;
    const pole=(r.num===30&&!i)||delta(b.a+arm.wrist.dir-a.a-arm.elbow.dir)<0?1:-1;
    touch(f,i,h.x,goal,h.a+arm.gripA,pole);
  }
  // Bind the palms to the two opposite ends of the same slab. Its
  // centre and tilt come from one keyed track. The wrists are solved
  // from that track before the fingers uncurl on the follow-through.
  function lift(f,o){
    const u=f.u;
    const weight=gate(u,.002,.181)*(1-gate(u,.583,.687));
    const slab=f.load||(f.load=point());
    write(slab,-10,-16.78,1);
    global.DayZMotion.weaponMove(f,o,slab,0);
    slab.a*=D;
    slab.hold=weight;
    for(let i=0;i<2;i++){
      const target=offset(f.targets[i],slab,i?15:-15,1.9);
      reach(f,i,target.x,target.y,i?-14:15,i?-1:1,weight);
    }
  }
  function loadStone(f){
    const slab=f.action==='slab';
    if(f.rig.num!==12||(!slab&&f.action!=='throw')||f.u>.58)return null;
    const q=f.payload||(f.payload=point()),u=f.u;
    q.slab=slab;
    q.time=u/.58;
    q.lift=gate(u,.168,.251);
    q.grip=gate(u,.134,.186)*(1-gate(u,.54,.58));
    if(slab){
      write(q,f.load.x,f.load.y+8.1*(1-q.lift),f.load.a);
    }else{
      const hand=f.palm[1],a=f.p.hand1.a+f.rig.arms[1].gripA;
      const lift=gate(u,.14,.181);
      const x=hand.x-5.73*sin(a),y=hand.y+5.73*cos(a);
      q.palm=a;
      write(q,mix(18.34,x,lift),mix(-6.3,y,lift),lift*.76*sin(q.time*PI));
    }
    return q;
  }
  function rests(f,o){
    const n=f.rig.num,r=f.rig,p=f.p;
    if(n===12&&f.action==='slab')lift(f,o);
    if(n===12&&f.action==='throw'){
      const hold=gate(f.u,.015,.151)*(1-gate(f.u,.211,.357));
      if(hold){
        const angle=-.17,depth=5.73+r.arms[1].gripR;
        const x=18.34+sin(angle)*depth,y=-6.3-cos(angle)*depth;
        const high=p.upper1.y+23.95;
        touch(f,1,x,-avoidLock(-y,-high,1.35),angle,1,hold);
      }
      // The unladen fist takes the weight while the other lifts a rock.
      const down=gate(f.u,.028,.157)*(1-gate(f.u,.211,.298));
      if(down){
        const q=-.194,h=support(r.edge.hand0,q-r.arms[0].gripA);
        const mid=p.upper0;
        const goal=-avoidLock(h+.18,-mid.y-17.37,.78);
        touch(f,0,-51.34,goal,q,1,down);
      }
    }
    if(n===12&&f.action==='slam'){
      const drive=gate(f.u,.481,.575)*(1-gate(f.u,.651,.823));
      for(let i=0;i<2;i++){
        const a=p['upper'+i],q=i?.554:.31,turn=q-r.arms[i].gripA;
        const edge=r.edge['hand'+i],height=support(edge,turn);
        const span=.974*(r.arms[i].elbow.len+r.arms[i].wrist.len);
        const side=sqrt(max(1,span*span-(a.y+height+.18)**2));
        let x=max(i?-22.51:-51.22,a.x-side);
        const road=f.balance;
        if(road&&drive>0){
          // The charge resumes just after contact. Keep each knuckle on
          // its own patch of road until the shoulders actually rise.
          const pin=road.pins[i];
          if(pin.braced){
            const hold=(pin.punch-road.x)/road.scale-pin.dx;
            const free=max(gate(f.u,.651,.746),gate(abs(hold-x),8,12));
            x=mix(hold,x,free);
          }
          if(!pin.braced&&drive===1){
            const sn=sin(turn),cs=cos(turn);
            for(let j=0;j<edge.length;j+=2)if(sn*edge[j]+cs*edge[j+1]>=height-.00001){
              pin.dx=cs*edge[j]-sn*edge[j+1];
              pin.punch=road.x+(x+pin.dx)*road.scale;
              pin.braced=true;break;
            }
          }
        }
        touch(f,i,x,-height-.18,q,-1,drive);
      }
    }
    if(n===30&&f.action==='wave'){
      const drive=gate(f.u,.46,.575)*(1-gate(f.u,.73,.889));
      const height=support(r.edge.hand0,.18-r.arms[0].gripA);
      touch(f,0,p.upper0.x-18,-height-.18,.18,1,drive);
    }
    if(n===31&&(f.action==='wave'||f.action==='leap')){
      const wave=f.action==='wave';
      const drive=wave?gate(f.u,.522,.58)*(1-gate(f.u,.73,.91)):gate(f.u,.665,.8)*(1-gate(f.u,.823,.916));
      for(let i=0;i<2;i++){
        const a=p['upper'+i],q=i?.39:.43;
        const height=support(r.edge['hand'+i],q-r.arms[i].gripA);
        touch(f,i,a.x-(i?12:22),-height-.18,q,i?-1:1,drive);
      }
    }
    for(let i=0;i<2;i++){
      if(n===12&&(f.action==='slam'&&f.u>=.575&&f.u<=.651||
          !i&&f.action==='throw'&&f.u>=.157&&f.u<=.211))continue;
      if(!r.defs||o.bare||!r.defs.some(d=>i?d.near:d.far))clearance(f,i);
    }
  }
  function detail(f){
    const n=f.rig.num;
    if(n===9){
      // A loaded carabiner swings independently from the coil.
      f.twist.clip=8.5*f.drive*sin((f.phase-.858)*TAU)+5*(1-f.drive)*sin(f.breathPhase);
      if(f.action==='attack')f.twist.clip-=17*pulse(f.u,.288,.562,.729)-12*pulse(f.u,.654,.81,.98);
      if(f.latch)f.twist.clip+=f.latch*(21+9*sin(f.time*8));
    }
    if(n===11){
      const u=f.u;
      const rattle=f.action==='attack'?4.1*pulse(u,.426,.545,.696)-1.4*pulse(u,.6,.722,.804):
        f.action==='ram'?4.6*pulse(u,.322,.566,.646)+1.55*pulse(u,.64,.706,.835):0;
      f.twist.visor=1.14*f.drive*sin((f.phase-.065)*TAU)+rattle;
    }
    if(n===13){
      const u=f.u;
      const jolt=f.action==='attack'?1.09*pulse(u,.428,.575,.684)-.73*pulse(u,.641,.715,.898):
        f.action==='mutagen'?-1.35*pulse(u,.335,.564,.664)+.71*pulse(u,.655,.718,.839):0;
      f.twist.goggles=.81*f.drive*sin((f.phase-.508)*2*TAU)+jolt;
      const sway=sin((f.phase-.508)*TAU),tail=sin((f.phase-.508)*TAU*2);
      const rush=f.action==='attack'?pulse(u,.294,.588,.714):0;
      const flash=f.action==='mutagen'?pulse(u,.236,.581,.837):0;
      f.twist.coatBend=f.drive*(3.48*sway-1.42*tail)-3.3*rush-4.9*flash;
      f.twist.backBend=f.drive*(1.93*sway-.83*tail)-1.9*rush-3.61*flash;
      f.twist.tieBend=f.drive*(1.1*sway+2.29*tail)-3.8*rush-3.18*flash;
      f.twist.coat+=12.8*(1-f.drive)-5.8*rush-10.2*flash;
      f.twist.tie+=34.4*(1-f.drive)-22*rush-30.5*flash;
    }
    if(n===14){
      const u=f.u,march=sin((f.phase-.033)*TAU)*f.drive;
      const wind=f.action==='attack'?pulse(u,.086,.374,.564):0;
      const press=f.action==='attack'?pulse(u,.426,.656,.922):0;
      const recoil=f.action==='attack'?pulse(u,.665,.799,.966):0;
      // The drop hangs from the valve. The backpack follows changes of
      // direction later than the hood, as do the tools on the belt.
      f.twist.drip+=-6.1*march-10.4*wind+19.2*press-6.8*recoil;
      f.twist.tankPack=2.2*march+3.16*wind-5.3*press+3.31*recoil;
      f.twist.pouch+=3.21*march-5.3*wind+7.61*press-3.1*recoil;
      f.sightX=.41*march-.81*wind-.615*press+.27*recoil;
      f.sightY=-.16*march+.22*wind-.829*press+.81*recoil;
    }
    if(n===15){
      const u=f.u,fire=(f.action==='spit'||f.action==='lob')&&!f.dry;
      const inhale=fire?pulse(u,.031,.414,.58):0;
      const recoil=fire?pulse(u,.58,.67,.91):0;
      const step=f.drive*sin(TAU*f.phase);
      const sway=step*2.18-3.74*inhale+2.99*recoil;
      f.twist.bottle+=1.57*step+3.85*inhale-6.25*recoil;
      f.twist.pouch+=5.76*step+5.33*inhale-8.74*recoil;
      f.twist.cheek=-7.19*inhale+4.08*recoil+1.39*step;
      f.cheekShift=1.46*inhale-.83*recoil+.23*step;
      f.slush=sway*D;
      f.bubbleX=.53*step+.93*inhale-.43*recoil;
      f.bubbleY=-.49*step-1.11*inhale+.69*recoil;
      f.sightX=.42*step+.793*inhale-.41*recoil;
      f.sightY=-.21*step-.32*inhale+.45*recoil;
      f.stream=fire&&u<=.58?Math.round(gate(u,.491,.58)*8):0;
    }
    if(n===6&&f.action==='attack'){
      // Belt tools lag the forward lunge and overtake the body as it stops.
      // The larger wrench hangs longer from its own loop.
      const u=f.u;
      f.twist.wrench+=-14*pulse(u,.267,.519,.627)+12*pulse(u,.556,.71,.876)-6*pulse(u,.774,.91,1);
      f.twist.driver+=-9*pulse(u,.288,.463,.598)+8*pulse(u,.545,.663,.821)-3*pulse(u,.731,.848,.979);
    }
    if(n===17){
      const rock=sin((f.phase-.05)*TAU)*f.drive;
      const breath=sin(f.breathPhase)*(1-f.drive);
      const u=f.action==='attack'?f.u:0;
      const squeeze=pulse(u,.019,.329,.549);
      const vent=gate(u,.354,.572)*(1-gate(u,.876,.99));
      const recoil=sin((u-.58)*67)*vent;
      f.twist.jaw-=1.46*rock+5.51*vent-2.37*squeeze;
      f.twist.crest=-3.6*rock-1.6*breath+4.3*squeeze-4.9*vent+.69*recoil;
      f.sightX=.357*rock-.64*squeeze+.17*vent+.2*breath;
      f.sightY=-.153*rock-.451*squeeze+.39*vent+.104*recoil;
      // The heavy, swollen abdomen trails the hip on every footfall.
      // No radial scaling. The open shirt keeps its own belt anchor.
      const jig=sin((f.phase-.05)*2*TAU)*f.drive;
      f.twist.belly=1.09*rock+.426*breath+2.06*squeeze-.674*vent;
      f.twist.hem=1.48*rock-.84*jig-.68*squeeze+1.23*vent;
      f.swellX=.64*rock-.427*breath+.791*squeeze-1.42*vent;
      f.swellY=.743*jig+.49*breath+1.16*squeeze-.43*vent+.16*recoil;
      f.heat=Math.round(5*gate(u,.036,.565)*(1-gate(u,.74,.951)));
    }
    if(n===16){
      const u=f.note||0,cry=f.cry||0;
      const shock=sin((u-.58)*52)*cry,drift=sin((u-.58)*9.4)*cry;
      const wind=sin(f.breathPhase-.36)*2+f.wave*3.18;
      const toss=f.action==='attack'?pulse(f.u,.307,.58,.815):0;
      const rest=(1-cry)*(1-toss);
      f.twist.jaw=mix(28.6+1.6*wind,8.35,toss);
      f.twist.jaw=mix(f.twist.jaw,-5+1.15*shock,cry);
      // The roots ride with the skull. The longer rear locks settle later
      // than the crown and each tip can bend without opening a seam.
      const fan=(f.p.head.a/D-22)*.39;
      const tail=wind*rest+drift;
      f.twist.hair=-22-fan+6.51*rest+tail+9.32*toss;
      f.twist.mane=5.1*rest-2.03*tail+7.61*toss-.44*shock;
      f.twist.plume=-4.61*rest+1.16*tail+2.56*drift-8.91*toss;
      f.twist.hairBend=.646*tail-2.74*toss-.878*shock;
      f.twist.maneBend=-.738*tail+3.09*toss-1.08*drift;
      f.twist.plumeBend=.924*tail-2.19*toss-.622*shock;
      f.twist.skirt=-7.65+3.1*f.wave+4.14*rest+1.45*drift-6.57*toss;
      f.twist.skirtBend=.478*tail+3.89*toss+.392*shock;
      f.twist.belt=-8.23-2.41*f.swing+.94*wind*rest+1.48*drift-2.66*toss;
      f.sightX=.48*tail+.61*toss+.186*shock;
      f.sightY=-.06*tail+.571*toss+.122*drift;
    }else if(n===29){
      const wind=sin(f.breathPhase-.36)*2+f.wave*3.18;
      f.twist.hair=-4.3-f.p.head.a/D*.87-4.9*f.drive+wind;
      f.twist.skirt+=2.9*f.wave-2.6*f.drive;
    }
    for(const b of f.rig.links){
      const p=f.p[b.id],parent=f.p[b.parent];
      bind(p,parent,b,f.twist[b.id]||0);
      if(n===15){
        if(b.id==='level'){
          // Keep the liquid inside the glass while the carrier turns.
          const tilt=delta(parent.a+b.a);
          p.a=tilt-clamp(tilt,-.164,.164)+f.slush;
        }else if(b.id==='bubble'){
          p.x+=f.bubbleX;p.y+=f.bubbleY;
        }else if(b.id==='cheek'){
          p.y+=f.cheekShift;p.x-=f.cheekShift*.64;
        }else if(b.id==='stream'&&f.action==='lob'){
          p.a+=.63*gate(f.u,.421,.555);
        }
      }
      if((n>=14&&n<=17)&&(b.id==='iris0'||b.id==='iris1')){
        const k=(b.id==='iris0'?.715:1)*(n===16?.26:n===17?.6:1),c=cos(parent.a)*k,s=sin(parent.a)*k;
        p.x+=c*f.sightX-s*f.sightY;
        p.y+=s*f.sightX+c*f.sightY;
      }
      if(n===17&&b.id==='belly'){p.x+=f.swellX;p.y+=f.swellY;}
      if(n===16&&b.id==='jaw'){
        // The condyle slides forward on opening. On closing, set the
        // lower row just inside the upper incisors instead of crossing it.
        const shut=clamp((f.twist.jaw+5)/33.6,0,1.31);
        const x=2.84*shut,y=1.48*shut*shut,c=cos(parent.a),s=sin(parent.a);
        p.x+=x*c-y*s;p.y+=y*c+x*s;
      }
      if(n>=30&&(b.id==='guard1'||b.id==='guard0')){
        const near=b.id==='guard1',ch=f.p.chest;
        // The pad rides the scapula. A full wind-up can carry the arm
        // above the skull but cannot turn the spikes into the ribs.
        const tilt=delta(parent.a-ch.a);
        const turn=.32*ch.a+.36*sin(tilt)+(n===30?(near?.139:-.18):-.014);
        const dx=n===30?(near?-1.42:-5.02):1.47;
        const dy=n===30?(near?-4.41:-1.05):-2.38;
        write(p,parent.x+dx+sin(tilt)*1.21,parent.y+dy-1.6*(1-cos(tilt)),turn);
      }
      if(n===29&&b.id==='sacs'){
        const a=f.p.chest.a+.08*sin(f.breathPhase)+.19*sin(parent.a);
        write(p,parent.x+2.42+sin(a)*2,parent.y-1.47+.47*f.cycle,a+.29);
      }
      if(b.id==='pad0'||b.id==='pad1'){
        const side=b.id==='pad1'?1:0;
        const thigh=f.p['thigh'+side],leg=f.rig.legs[side];
        const bend=delta(thigh.a+leg.knee.dir-parent.a-leg.ankle.dir);
        // Straps wrap around the kneecap. Let the plate tilt between the
        // thigh and the shin so it cannot turn edge-on under a deep squat.
        const tilt=parent.a+leg.ankle.dir+bend*.424;
        const a=.71*tilt;
        write(p,parent.x-1.95*cos(a),parent.y-1.95*sin(a),a);
        if(n>=30&&p.y>-13){
          const rim=support(f.rig.edge[b.id],a)+.18;
          p.y=-avoidLock(-p.y,rim,1.12);
        }
      }
    }
  }
  function soundFront(f){
    const p=f.p;
    const lip=offset(f.targets[0],p.head,-12.136087,-1.761041);
    const chin=offset(f.targets[1],p.jaw,-10.276552,7.361547);
    const x=f.howlX=(lip.x+chin.x)*.5,y=f.howlY=(lip.y+chin.y)*.5;
    const u=f.note||0;
    f.echo=!f.fall&&f.cry>.462;
    if(!f.echo)return;
    const turn=p.head.a-22*D;
    const beat=sin((u-.58)*31);
    const t=(u-.58)*19.9+.68*beat;
    const s=(u-.58)*8.72-.362*beat;
    write(p.echo0,x-t*cos(turn),y-t*sin(turn),turn);
    write(p.echo1,x-s*cos(turn),y-s*sin(turn),turn);
  }
  function nodes(f){
    const {p,pool,nodes,hidden,rig}=f;
    if(rig.num===16)soundFront(f);
    if(rig.num===26)global.DayZMotion.swingHook(f);
    if(rig.num===9)global.DayZMotion.gripPicks(f);
    if(rig.num===29)global.DayZMotion.claws(f);
    const order=rig.skin?global.DayZMotion.surfaceOrder(f):f.order;
    let n=0;
    for(let j=0;j<order.length;j++){
      let id=order[j];
      if(hidden[id]||(id==='stream'&&!f.stream))continue;
      if((id==='echo0'||id==='echo1')&&!f.echo)continue;
      if(id==='warmth'&&!f.heat)continue;
      if(f.deploy>.065&&id==='knuckle0')id='hand0';
      if(f.toss>.09&&(id==='knuckle1'||rig.num===27&&id==='knuckle0')){
        id=id==='knuckle0'?'hand0':'hand1';
        if(hidden[id])continue;
      }
      const b=p[rig.skin?.drivers[id]||id],q=nodes[n]=pool[n++];
      const gestures=rig.skin?.grasps?.[id];
      let image=id==='stream'?rig.skin.jet[f.stream-1]:id==='warmth'?rig.skin.embers[f.heat-1]:id;
      if(gestures){
        const right=id==='hand1';
        const medic=rig.num===4&&right;
        let curl=medic?.78:.19+f.drive*(right?.15:-.14)*f.wave;
        if(rig.num===1)curl=.084+f.drive*(right?.064:-.16)*f.wave;
        if(rig.num===5)curl=right?.217:.222+f.drive*.066*f.wave;
        if(rig.num===6)curl=.225+f.drive*.084*f.wave;
        if(rig.num===8)curl=right?.226+.13*f.drive*f.wave:.245+f.drive*.15*gate(-p.hand0.y,18,24);
        if(rig.num===10)curl=.231+f.drive*.097*f.wave;
        if(rig.num===19)curl=.062+f.drive*.078*f.wave;
        if(f.action){
          const open=gate(f.u,.08,.395)*(1-gate(f.u,.821,.992));
          const seize=pulse(f.u,right?.447:.488,right?.617:.67,.937);
          curl=mix(curl,0,open)+(!right&&rig.num===5?0:seize);
        }
        if(rig.num===10&&right&&!hidden.hat)curl=.231;
        if(rig.num===8&&right&&f.action)curl=.16+.18*pulse(f.u,.536,.711,.904);
        if(rig.num===16){
          const wind=f.action==='attack'?pulse(f.u,right?.136:.264,right?.316:.378,.46):0;
          const grab=f.action==='attack'?pulse(f.u,.53,right?.719:.772,.929):0;
          const draw=f.action==='scream'?pulse(f.u,.043,right?.239:.299,.514):0;
          const reach=f.action==='scream'?pulse(f.u,.304,right?.436:.459,.58):0;
          curl=.25+f.drive*(right?.22:-.181)*f.wave+.57*wind+.67*grab+.48*draw-.282*reach;
        }
        if(rig.num===15){
          const wind=f.action==='attack'?pulse(f.u,.119,.306,.49):0;
          const pull=f.action==='spit'||f.action==='lob'?pulse(f.u,.026,.356,.58):0;
          curl=right?.25+.46*wind+.417*pull:
            .245+.19*f.wave+.66*wind+.52*pull-(f.action==='attack'?.276*pulse(f.u,.378,.575,.799):0);
        }
        if(rig.num===14){
          const a=f.action==='attack'?pulse(f.u,right?.434:.418,right?.554:.519,.647):0;
          const b=f.action==='attack'?pulse(f.u,right?.554:.571,right?.736:.701,.957):0;
          curl=.25+.153*f.drive*(right?-1:1)*sin((f.phase-.033)*TAU)-.36*a+.72*b;
        }
        if(rig.num===13){
          const open=f.action==='mutagen'?gate(f.u,right?.264:.228,right?.552:.51)*(1-gate(f.u,.672,.923)):0;
          curl=.25+.75*open;
          if(f.action==='attack')curl+=right?.31*pulse(f.u,.417,.645,.812):0;
        }
        if(rig.num===12){
          const toss=f.action==='slab'||right&&f.action==='throw';
          curl=toss?.25+.72*pulse(f.u,.536,.643,.896):.25;
        }
        if(rig.num===17){
          const u=f.action==='attack'?f.u:0;
          const scoop=pulse(u,right?.04:.129,right?.28:.34,right?.485:.518);
          const release=gate(u,.381,.54)*(1-gate(u,.851,.975));
          const hold=sin((f.phase-.05)*TAU)*f.drive;
          curl=.25+(right?.117:-.148)*hold+.75*scoop-.45*release;
        }
        if(f.toss)curl=1-f.toss*.95;
        if(f.deploy&&!right)curl=1-gate(f.u,.492,.607)*(1-gate(f.u,.806,.973));
        if(f.fall)curl=mix(curl,.8,f.fall);
        image=gestures[Math.round(clamp(curl)*(gestures.length-1))];
      }
      if(rig.skin?.soles&&(id==='shoe0'||id==='shoe1')&&!f.fall){
        const i=id==='shoe0'?0:1,boot=f.foot[i];
        const set=rig.skin.soles[i];
        if(set.length===7){
          const angle=boot.a/D;
          const heel=gate(angle,5,28),roll=gate(-angle,32,104)*gate(boot.height,0,5);
          image=set[3+Math.round(3*(heel-roll))];
        }else{
          const rise=gate(boot.a/D,14,34)*gate(boot.height,2,6)*(1-gate(boot.air,.85,.987));
          image=set[Math.round(4*rise)];
        }
      }
      q[0]=image;q[1]=b.x;q[2]=b.y;q[3]=b.a+(rig.skin?.angle[id]||0);
      if(rig.num===25&&id==='mark_fore0'){
        const v=p.fore0,w=p.hand0;
        const dz=(hypot(v.x-w.x,v.y-w.y)-rig.arms[0].wrist.len)*.794;
        q[1]-=sin(q[3])*dz;q[2]+=cos(q[3])*dz;
      }
      q.bend=null;
      if(id==='shoe0'||id==='shoe1'){
        const foot=id==='shoe0'?0:1;
        q.bend=f.foot[foot].bend=flexSole(f,foot,image);
      }else if(rig.skin?.drapes?.[image]!==undefined)q.bend=drape(f,image);
      const binding=rig.skin?.bindings?.[id];
      q.mesh=binding?global.DayZMotion.skinLimb(f,binding):null;
      if(f.tether&&id==='hook'){
        const grip=f.palm[0],x=b.x-grip.x,y=b.y-grip.y;
        const span=hypot(x,y),dir=Math.atan2(-y,-x),links=Math.ceil(span/9.45);
        for(let l=0;l<links;l++){
          const link=nodes[n]=pool[n++],v=l/links;
          link[0]='trace';link[1]=grip.x+v*x;link[2]=grip.y+v*y;link[3]=dir;
          link.mesh=null;link.bend=null;
        }
      }
    }
    nodes.length=n;
    if(f.toss>.09){
      const blade=rig.num===27?'battleaxe':'cleaver';
      // In flight the edge passes in front of both open palms. The
      // fingers only cover the shaft when they close around it again.
      for(let j=0;j<n-1;j++)if(nodes[j][0]===blade){
        const row=nodes[j];
        for(let l=j+1;l<n;l++)nodes[l-1]=nodes[l];
        nodes[n-1]=row;break;
      }
    }
    return nodes;
  }
  function paint(c,img,f){
    const parts=f.rig.pieces;
    const sx=img.width/f.rig.page.width,sy=img.height/f.rig.page.height;
    for(const node of f.nodes){
      if(node.mesh){global.DayZMotion.paintLimb(c,node.mesh,false,false,img);continue;}
      const [id,x,y,a]=node;
      const b=parts[id],sn=sin(a),cs=cos(a);
      c.save();c.transform(cs,sn,-sn,cs,x,y);
      if(node.bend)paintStrip(c,img,b,node.bend,sx,sy);
      else c.drawImage(img,b.u*sx,b.v*sy,b.w*sx,b.h*sy,b.x0,b.y0,b.x1-b.x0,b.y1-b.y0);
      c.restore();
    }
  }
  // Frame the visible, deformed silhouette, including articulated
  // fingertips and tools which do not exist in the original pose order.
  function limits(f,ids) {
    let l=Infinity,b=-Infinity,t=l,r=b;
    const edge=f.rig.drawEdge||f.rig.edge;
    for(const node of f.nodes){
      const [id,x,y,a]=node;
      if(ids&&!ids.includes(id))continue;
      if(node.mesh){
        const m=node.mesh,q=m.points;
        for(let j=m.first*4;j<=m.last*4+2;j+=2){
          l=min(l,q[j]);r=max(r,q[j]);t=min(t,q[j+1]);b=max(b,q[j+1]);
        }
        continue;
      }
      const e=edge[id];
      if(!e)continue;
      if(node.bend){
        const c=cos(a),s=sin(a),v=f.rig.pieces[id];
        for(let i=0;i<e.length;i+=2){
          const u=e[i],w=e[i+1]+stripShift(v,node.bend,u);
          const px=x+c*u-s*w,py=y+s*u+c*w;
          l=min(l,px);r=max(r,px);t=min(t,py);b=max(b,py);
        }
        continue;
      }
      l=min(l,x-support(e,a-PI/2));r=max(r,x+support(e,a+PI/2));
      t=min(t,y-support(e,a+PI));b=max(b,y+support(e,a));
    }
    return {l,t,r,b};
  }
  global.DayZMotion={D,TAU,clamp,mix,fade,gate,pulse,wrap,angle,delta,write,offset,bind,support,
    prepare,create,solve,stageSteps,plant,hang,loadStone,torso,arm,reach,touch,anchors,rests,clearance,detail,nodes,paint,limits,point,target,paintStrip,stripShift,soleHeight};
})(window);