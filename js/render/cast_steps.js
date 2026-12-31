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
      leg.max=leg.knee.len+leg.ankle.len;
      leg.h=leg.hip.y+leg.max+support(leg.sole,0);
      legs.push(leg);
      const grip=edge['grip'+i],a=angle(...grip);
      arms.push({shoulder:base['upper'+i],elbow:base['fore'+i],wrist:base['hand'+i],
        grip,gripA:a,gripR:hypot(...grip)});
    }
    const hipHeight=100*(s.stand[1]+s.stand[3]-origin.root.y)/s.stand[3];
    const rig=cache[s.num]={s,k,num:s.num,base,edge,pieces,links,items,body:layers,legs,arms,height:hipHeight+(s.num===2?6.6:0),
      page:{width,height:edge.dim[1]},key:'cast_'+s.id};
    const M=global.DayZMotion;
    M.hands?.(rig);M.gears?.(rig);M.surface?.(rig);M.finalize?.(rig);
    bindSoles(rig);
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
  function solve(top,mid,end,x,y,u,v,bend=1,span=1) {
    const dx=x-top.x,dy=y-top.y;
    const l=u.len,m=v.len,d=clamp(hypot(dx,dy),abs(l-m)+.0001,(l+m)*span-.0001);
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
        v.ball={cut,st:cut.map(x=>(x-v.x0)/width),shape:cut.map(x=>soleHeight(map,x))};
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
    if(!g||!r.pieces[id].ball||f.fall||f.latch||f.air>=.25)return null;
    const a=f.p['shoe'+i].a;
    if(a>=-.014||a< -1.02||foot.height>=7.4)return null;
    const amount=min(.65,-a)*g.flex*gate(-a,.014,.134)*(1-gate(-a,.65,1.02))*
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
  function paintSole(c,img,v,flex,sx=1,sy=1){
    const {cut,shape,st}=v.ball;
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
  function target(f,i){
    const leg=f.rig.legs[i],foot=f.foot[i],g=f.gait,front=i?1:-1;
    const t=wrap(f.phase+i*.5), k=f.drive, duty=g.duty, v=clamp((t-duty)/(1-duty));
    const air=sin(PI*v), scoop=air*air;
    const lift=scoop*(1+g.late*(.5-v));
    const stride=g.stride, swing=t*stride-stride*fade(v)-duty*stride*.5;
    const heel=g.heel*(1-gate(t,0,.135))+g.heel*gate(v,.67,1);
    const toe=-g.toe*gate(t,duty*.60,duty)*(1-gate(v,.24,.89));
    const a=(heel+toe-g.fold*lift)*k*D;
    const limp=f.rig.num===4&&i===1;
    const bias=limp?.29:1;
    const flight=f.rig.num===2?14.64*gate(v,.015,.157)*(1-gate(v,.26,.56))+3.9*gate(v,.525,.77)*(1-gate(v,.86,1)):0;
    const h=((g.lift+f.liftAdd)*lift*bias+flight)*k;
    // During support, lift is zero and the sole sits at precisely y=0.
    foot.t=t;foot.air=v;foot.a=a;
    foot.height=h;
    const origin=front*(f.width+abs(leg.hip.x));
    const slide=v>0?mix(roll(leg.sole,-g.toe*D),roll(leg.sole,g.heel*D),fade(v)):roll(leg.sole,a);
    const arc=lift*(g.kick*(1-2*v)+g.fold*.15)+(f.rig.num===2?13.38*gate(v,0,.208)*(1-gate(v,.24,.63)):0);
    const stepX=mix(leg.hip.x*.23+front*g.track*.20,front*(abs(leg.hip.x)+.64*f.width),g.guard||0)+swing+slide+arc;
    foot.x=mix(origin,stepX,k)+f.shiftFeet;
    if(g.advance)foot.x+=g.advance*k;
    if(f.rig.num===30)foot.x+=i?2.16:11.97;
    if(f.rig.num===13)foot.x+=3.61*k;
    if(f.rig.num===8)foot.x+=(i?4.8:4.1-9.28*gate(v,.017,.23)*(1-gate(v,.36,.714)))*k+2.42;
    foot.y=-support(leg.sole,a)-h-(i?0:1.55);
    if(f.rig.num===9&&v>0){
      const high=gate(v,.38,.648)*(1-gate(v,.775,.98))*k;
      // Let the spikes clear the ledge. Present them downward before
      // landing, instead of sliding an upright boot over the ground.
      foot.a=mix(foot.a,-1.3*D,high);
      foot.x+=high*(i?1.26:3.34);
      foot.y=min(foot.y-2.67*high,-support(leg.sole,foot.a)-(i?0:1.55));
    }
    if(f.rig.num===13&&v>0){
      const flick=gate(v,0,.24)*(1-gate(v,.305,.69))*k;
      const front=gate(v,.52,.76)*(1-gate(v,.91,1))*k;
      foot.a-=flick*22*D;
      foot.y=min(foot.y-flick*2.35-2.67*front,-support(leg.sole,foot.a)-(i?0:1.55));
      foot.x+=flick*5.16-front*1.75;
    }
    if(f.rig.num===2&&v>0){
      const kick=gate(v,0,.183)*(1-gate(v,.287,.715))*k;
      foot.a-=kick*85*D;
      const frontLift=gate(v,.55,.81)*(1-gate(v,.9,1))*k;
      foot.y=min(foot.y-kick*4.55-1.42*frontLift,-support(leg.sole,foot.a)-(i?0:1.55));
      foot.x-=frontLift*6.86;
      foot.a+=frontLift*8*D;
    }
    if(f.rig.num===25&&v>0){
      const high=gate(v,.32,.699)*(1-gate(v,.782,.997))*k;
      const snap=gate(v,.49,.729)*(1-gate(v,.878,.999))*k;
      foot.x-=9.45*high;
      foot.a+=29*snap*D;
      foot.y=min(foot.y-4.1*high,-support(leg.sole,foot.a)-(i?0:1.55));
    }
    if(f.lead>0&&!i){
      foot.x-=f.lead;foot.y-=f.toeLift;
      foot.height+=f.toeLift;
    }
    foot.lock=(k===0||!scoop)&&(i!==0||!(f.toeLift>0));
    return foot;
  }
  function avoidLock(a,b,width){
    const t=max(0,width-abs(a-b));
    return max(a,b)+t*t/(4*width);
  }
  // The heel may leave the road before the toe. Limit the relative boot
  // angle by rolling it around the contact patch. A rigid ankle on a flat
  // foot would otherwise fold through the shin as the hips pass it.
  function heel(leg,foot,hip,side){
    const l=leg.knee.len,m=leg.ankle.len;
    const dx=foot.x-hip.x,dy=foot.y-hip.y,d2=dx*dx+dy*dy;
    const aim=angle(dx,dy)-acos(clamp((d2+m*m-l*l)/(2*m*sqrt(max(.01,d2))),-1,1));
    const a=foot.a,excess=a-aim-D*43;
    if(excess<=0)return;
    const turn=softLimit(excess*gate(excess,0,14*D)*.73,D*37);
    const next=max(-D*66,a-turn);
    const slide=roll(leg.sole,next)-roll(leg.sole,a);
    foot.x+=slide*(foot.lock?1:.75+.25*cos(foot.air*TAU));
    foot.y+=support(leg.sole,a)-support(leg.sole,next);
    foot.a=next;
    if(!foot.lock){
      const limit=min(hip.y+leg.max*.414-abs(foot.x-hip.x)*.18,-support(leg.sole,next)-side);
      foot.y=max(foot.y,limit);
    }
  }
  function plant(f) {
    const {rig:r,p}=f,legs=r.legs,g=f.gait;
    target(f,0);target(f,1);
    let y=-r.height+f.sink+g.bob*f.drive*cos((f.phase-.07)*2*TAU);
    let low=-Infinity,high=Infinity;
    const spread=1-(.24+.32*(1-f.swing))*f.drive*(1-(g.guard||0));
    for(let i=0;i<2;i++){
      const foot=f.foot[i],x=legs[i].hip.x*spread;
      if(r.num===8){
        foot.hip=mix(x,i?1.07:-8.28,f.drive);
      }else if(g.trackHips){
        const hip=r.num===2?1.57:3.74;
        foot.hip=mix(x,-hip*cos(TAU*(foot.t-.02)),f.drive);
      }else foot.hip=x;
    }
    for(let i=0;i<2;i++){
      const leg=legs[i],foot=f.foot[i],a=leg.max*.831;
      if(foot.air>0&&foot.air<1){
        const edge=a;
        const over=abs(foot.x-foot.hip-f.shift)-edge;
        if(over>0)foot.x-=Math.sign(foot.x-foot.hip-f.shift)*over*gate(over,0,4)*gate(foot.air,0,.23)*(1-gate(foot.air,.81,1));
      }
      low=max(low,foot.x-foot.hip-a);high=min(high,foot.x-foot.hip+a);
    }
    const x=clamp(f.shift,low,high);
    for(let i=0;i<2;i++){
      const leg=legs[i],foot=f.foot[i],d=foot.x-foot.hip-x;
      const reach=leg.max*.978;
      y=avoidLock(y,foot.y-leg.hip.y-sqrt(max(.01,reach*reach-d*d)),1.37);
    }
    write(p.root,x,y);
    for(let i=0;i<2;i++){
      const leg=legs[i],foot=f.foot[i],a=p['thigh'+i],b=p['calf'+i],end=p['shoe'+i];
      write(a,x+foot.hip,y+leg.hip.y);
      // In a passed-leg pose the boot must remain below the hip.
      // Ease into the limit before the two-link triangle can reverse.
      if(foot.height>0){
        const sideways=abs(foot.x-a.x);
        const recovery=r.num===2?gate(foot.air,.01,.16)*(1-gate(foot.air,.31,.49))*f.drive:0;
        const limit=min(-support(leg.sole,foot.a)-(i?0:1.55),a.y+leg.max*.437-.22*sideways-5.31*recovery);
        const overflow=limit-foot.y;
        if(overflow>0)foot.y+=overflow;
      }
      heel(leg,foot,a,i?0:1.55);
      end.a=foot.a;
      solve(a,b,end,foot.x,foot.y,leg.knee,leg.ankle);
      if(f.air>0){
        const air=f.air,front=i?1:-1;
        a.a+=D*air*(i?-13:22);
        b.a+=D*air*(i?-32:-12);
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
    bind(p.head,p.chest,b.head);
    p.head.a=D*f.look;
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
      if(i&&r.num===12&&f.action==='slam')arm.y+=13*gate(f.u,.43,.58)*(1-gate(f.u,.7,.84));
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
    offset(e,b,m.wrist.x,m.wrist.y,hand-m.gripA);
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
    u.a+=delta(ua-m.elbow.dir-u.a)*blend;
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
    const x=1.77+mid*.74-1.11*sin(wave);
    const y=-44.05+1.15*cos(wave*2)-1.17*hitch+f.breath;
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
      const t=f.hooks[i],a=p['upper'+i],m=f.rig.arms[i],d=i?1:-1;
      const lift=t.free;
      const cross=gate((a.x-t.x)*d,5,26);
      const ease=f.latch;
      a.x-=d*ease*(9.52*cross+1.21);
      a.y+=ease*(2.62*lift-1.9);
      const curl=d*(19-lift*17+10*cross);
      const len=m.elbow.len+hypot(m.wrist.len+cos(curl*D)*m.gripR,sin(curl*D)*m.gripR)-.84;
      const top=t.y+sqrt(max(.1,len*len-(t.x-a.x)**2));
      if(a.y>top)a.y+=ease*(top-a.y);
      reach(f,i,t.x,t.y,curl,d,ease);
    }
  }
  function anchors(f,o){
    if(f.latch)latch(f);
    const n=f.rig.num,k=f.drive,m=f.rig,p=f.p,b=f.twistBody;
    const layer=f.rig.body;
    const keep=(1-(f.free||0))*(1-f.air);
    if(n===5||n===10){
      if(n===10&&(o.bare||o.armLost))return;
      f.order=layer;
      const mark=offset(f.targets[1],p.head,n===5?18.37:17.44,n===5?-12.67:-15.53);
      reach(f,1,mark.x,mark.y,n===5?-17:-9,1,keep);
    }
    if(n===15){
      const grasp=offset(f.targets[1],p.chest,-3.47,-12.24);
      const hold=f.action==='attack'?keep:(1-f.air);
      reach(f,1,grasp.x,grasp.y,17,-1,hold);
    }
    if(n===4){
      const left=p.upper0;
      const mark=offset(f.targets[1],left,6.45,-1.7);
      reach(f,1,mark.x,mark.y,-12,-1,keep);
    }
    if(n===25){
      const mark=offset(f.targets[1],p.chest,3.83,-.23);
      reach(f,1,mark.x,mark.y,16,-1,keep);
    }
    if(n===8||n===30){
      const big=n===30;
      const a=p.upper0;
      const stride=m.num===8?f.gait.stride:0;
      const phase=wrap(f.phase-.537),swing=gate(phase,.181,.958);
      const high=gate(phase,.18,.483)*(1-gate(phase,.594,.964));
      const palm=big?.162:m.arms[0].gripA+high*.256*k, rotation=palm-m.arms[0].gripA;
      const press=support(m.edge.hand0,rotation);
      const carry=wrap(f.phase-.946);
      const lift=big?7.3*gate(carry,.523,.728)*(1-gate(carry,.762,.993)):8.37*high;
      const vy=-press-lift*k;
      const len=(m.arms[0].elbow.len+m.arms[0].wrist.len)*.995;
      const span=sqrt(max(0,len*len-(vy-a.y)**2));
      const bracing=big&&f.action==='attack'?pulse(f.u,.29,.58,.89):0;
      const follow=gate(carry,.509,1);
      const x=big?max(a.x-span,mix(a.x-10.23+bracing*6.86,-55.14+f.gait.stride*(carry-follow),k)):max(a.x-span,mix(a.x-15.31,-43.1+stride*(phase-swing),k));
      const braced=big&&(f.action==='attack'||f.action==='charge');
      touch(f,0,min(x,a.x-2),vy,palm,big?1:-1,braced?1-f.air:keep);
    }
  }
  function clearance(f,i) {
    const r=f.rig,key='hand'+i,h=f.p[key],a=f.p['upper'+i],b=f.p['fore'+i];
    const arm=r.arms[i],dist=support(r.edge[key],h.a);
    const y=-dist-.24,over=h.y-y;
    if(over<=-.8)return;
    const goal=over>.8?y:h.y-(over+.8)**2/3.2;
    const pole=(r.num===30&&!i)||delta(b.a+arm.wrist.dir-a.a-arm.elbow.dir)<0?1:-1;
    touch(f,i,h.x,goal,h.a+arm.gripA,pole);
  }
  function rests(f,o){
    const n=f.rig.num,r=f.rig,p=f.p;
    if(n===12&&f.action==='slam'){
      const drive=gate(f.u,.481,.575)*(1-gate(f.u,.651,.823));
      for(let i=0;i<2;i++){
        const a=p['upper'+i],q=i?.49:.31;
        const height=support(r.edge['hand'+i],q-r.arms[i].gripA);
        const span=.977*(r.arms[i].elbow.len+r.arms[i].wrist.len);
        const side=sqrt(max(1,span*span-(a.y+height+.18)**2));
        const laid=(i?17:19);
        touch(f,i,a.x-(laid-max(0,laid-side)*gate(drive,.59,1)),-height-.18,q,-1,drive);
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
      if(!r.defs||o.bare||!r.defs.some(d=>i?d.near:d.far))clearance(f,i);
    }
  }
  function detail(f){
    const n=f.rig.num;
    if(n===16||n===29){
      const yell=n===16&&f.action==='scream'?gate(f.u,.29,.51)*(1-gate(f.u,.78,.967)):0;
      const wind=sin(f.breathPhase-.36)*2+f.wave*3.18;
      // The neck arches back during the cry. Hair trails the head in
      // world space, lifting in the shock wave instead of following the jaw.
      f.twist.hair=(n===16?-3.8:-4.3)-f.p.head.a/D*.87-4.9*f.drive+wind-8.97*yell;
      f.twist.skirt+=2.9*f.wave-2.6*f.drive-3.74*yell;
    }
    for(const b of f.rig.links){
      const p=f.p[b.id],parent=f.p[b.parent];
      bind(p,parent,b,f.twist[b.id]||0);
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
  function nodes(f){
    const {p,pool,nodes,hidden,rig}=f;
    if(rig.num===26)global.DayZMotion.swingHook(f);
    if(rig.num===9)global.DayZMotion.gripPicks(f);
    if(rig.num===29)global.DayZMotion.claws(f);
    const order=rig.skin?global.DayZMotion.surfaceOrder(f):f.order;
    let n=0;
    for(let j=0;j<order.length;j++){
      let id=order[j];
      if(hidden[id])continue;
      if(f.deploy>.065&&id==='knuckle0')id='hand0';
      if(f.toss>.09&&(id==='knuckle1'||rig.num===27&&id==='knuckle0')){
        id=id==='knuckle0'?'hand0':'hand1';
        if(hidden[id])continue;
      }
      const b=p[rig.skin?.drivers[id]||id],q=nodes[n]=pool[n++];
      const gestures=rig.skin?.grasps?.[id];
      let image=id;
      if(gestures){
        const right=id==='hand1';
        const medic=rig.num===4&&right;
        let curl=medic?.78:.19+f.drive*(right?.15:-.14)*f.wave;
        if(rig.num===5||rig.num===6||rig.num===10||rig.num===15)curl=.062+f.drive*.078*f.wave;
        if(rig.num===16)curl=.45+f.drive*(right?.19:-.21)*f.wave;
        if(f.action){
          const open=gate(f.u,.08,.395)*(1-gate(f.u,.821,.992));
          const seize=pulse(f.u,right?.447:.488,right?.617:.67,.937);
          curl=mix(curl,0,open)+(!right&&(rig.num===5||rig.num===15)?0:seize);
        }
        if(rig.num===16&&f.action==='scream')curl*=1-gate(f.u,.22,.48)*(1-gate(f.u,.796,.969));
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
      q.sole=null;
      if(id==='shoe0'||id==='shoe1'){
        const foot=id==='shoe0'?0:1;
        q.sole=f.foot[foot].bend=flexSole(f,foot,image);
      }
      const binding=rig.skin?.bindings?.[id];
      q.mesh=binding?global.DayZMotion.skinLimb(f,binding):null;
      if(f.tether&&id==='hook'){
        const grip=f.palm[0],x=b.x-grip.x,y=b.y-grip.y;
        const span=hypot(x,y),dir=Math.atan2(-y,-x),links=Math.ceil(span/9.45);
        for(let l=0;l<links;l++){
          const link=nodes[n]=pool[n++],v=l/links;
          link[0]='trace';link[1]=grip.x+v*x;link[2]=grip.y+v*y;link[3]=dir;
          link.mesh=null;link.sole=null;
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
    for(const node of f.nodes){
      if(node.mesh){global.DayZMotion.paintLimb(c,node.mesh);continue;}
      const [id,x,y,a]=node;
      const b=parts[id],sn=sin(a),cs=cos(a);
      c.save();c.transform(cs,sn,-sn,cs,x,y);
      if(node.sole)paintSole(c,img,b,node.sole);
      else c.drawImage(img,b.u,b.v,b.w,b.h,b.x0,b.y0,b.x1-b.x0,b.y1-b.y0);
      c.restore();
    }
  }
  function limits(f,ids=f.order) {
    let l=Infinity,b=-Infinity,t=l,r=b;
    for(const id of ids){
      if(f.hidden[id])continue;
      const a=f.p[id],edge=f.rig.edge[id];
      l=min(l,a.x-support(edge,a.a-PI/2));r=max(r,a.x+support(edge,a.a+PI/2));
      t=min(t,a.y-support(edge,a.a+PI));b=max(b,a.y+support(edge,a.a));
    }
    return {l,t,r,b};
  }
  global.DayZMotion={D,TAU,clamp,mix,fade,gate,pulse,wrap,angle,delta,write,offset,bind,support,
    prepare,create,solve,plant,hang,torso,arm,reach,touch,anchors,rests,clearance,detail,nodes,paint,limits,point,target,paintSole,soleHeight};
})(window);