(function(global) {
  'use strict';
  const {min,max,sin,cos,atan2,acos,hypot,sqrt,PI} = Math;
  const tau = 2*PI, unit = 146 / 980, stride = 862, release = .602;
  const sat = v => max(0, min(1,v));
  const lerp = (a,b,t) => a+(b-a)*t;
  const fract = x => x-Math.floor(x);
  const rotate = (x,y,r) => [cos(r)*x-sin(r)*y, sin(r)*x+cos(r)*y];
  function smooth(a,b,t) {
    t=sat((t-a)/(b-a));
    return t*t*(3-2*t);
  }
  function pulse(a,b,c,t) { return smooth(a,b,t) * (1-smooth(b,c,t)); }
  // Scale at the standard game height. The neck and collar share a drawing.
  // The sleeve, glove, short handle and blade share another.
  const layout = {
    coat:  [0,0,756,887, 443,790,.886,.804],
    axe:   [765,0,731,645, 765+165*731/812,109*645/708, .852*812/731,.984*708/645],
    reach: [8,907,779,318, 667,1021,.631,.655],
    shoe1: [10,1247,276,198,196,1328, .837,.796],
    shoe0: [324,1247,276,198,510,1328,.837,.796],
  };
  const headOutline='M0 0H532V322L479 340L452 322L403 351L346 389L319 443L268 480L226 487H0Z';
  const pageWidth=2048, pageHeight=1488;
  // Reuse the walking art. The hand can let go on impact without changing
  // the live silhouette or rotating the whole axe through the helmet.
  function* looseAxe(c,canvas,save) {
    const [, ,w,h,x,y,sx,sy]=layout.axe;
    const hand=canvas(w,h),tool=canvas(w,h);
    const g=hand.getContext('2d'),a=tool.getContext('2d');
    g.save();
    g.clip(new Path2D('M0 0H401V340L370 370L368 412Q366 434 353 464L347 488H164L203 421L206 421L221 371L192 319L0 315Z'));
    g.drawImage(c,0,0);
    g.restore();
    // Complete the hidden side of the thumb with the painted leather.
    g.save();
    g.clip(new Path2D('M222 372Q204 387 205 429Q225 419 238 430L243 378Z'));
    g.drawImage(c,250,403,28,47,202,372,43,61);
    g.restore();
    g.beginPath();g.moveTo(222,373);g.quadraticCurveTo(203,385,205,426);
    g.lineWidth=5;g.strokeStyle='#120c09';g.stroke();
    a.save();
    a.clip(new Path2D('M0 336H193V426H0Z M372 402H471V248H731V645H372Z'));
    a.drawImage(c,0,0);
    a.restore();
    // Continue the same grain across the short section hidden in the fist.
    a.save();
    a.translate(192,368);
    a.transform(181/94,.29,0,.936,0,0);
    a.drawImage(c,380,404,94,98,0,-13,94,98);
    a.restore();
    save('hand',hand,x-765,y,sx,sy,1510,637);
    yield;
    save('tool',tool,541,480,sx,sy,1380,1128);
  }
  function* steps(img, canvas, cut, pack, support) {
    // Keep the intact drawing for all normal poses. If the helmet is already
    // in flight, the same collar outline leaves only the jacket and air tank.
    const pieces = {}, W=pageWidth, H=pageHeight;
    const page=canvas(W,H), paint=page.getContext('2d');
    paint.drawImage(img,0,0);
    yield;
    function save(id,c,px,py,sx,sy,u,v) {
      const q=pieces[id]=cut(id,c,px,py,sx*unit,sy*unit);
      q.u=u;q.v=v;q.pageW=W;q.pageH=H;
      paint.drawImage(c,q.l,q.t,q.w,q.h,u,v,q.w,q.h);
      q.uv=[u/W,1-v/H,(u+q.w)/W,1-(v+q.h)/H];
      delete q.source;
    }
    for(const [id,[x,y,w,h,px,py,sx,sy]] of Object.entries(layout)) {
      const c=canvas(w,h),g=c.getContext('2d',{willReadFrequently:true});
      g.drawImage(img,x,y,w,h,0,0,w,h);
      const p=pieces[id]=cut(id,c,px-x,py-y,sx*unit,sy*unit);
      p.u=x+p.l;p.v=y+p.t;
      p.pageW=W;p.pageH=H;
      p.uv=[p.u/W,1-p.v/H,(p.u+p.w)/W,1-(p.v+p.h)/H];
      delete p.source;
      yield;
      if (id==='coat') {
        g.globalCompositeOperation='destination-out';
        g.fill(new Path2D(headOutline));
        save('jacket',c,px,py,sx,sy,1510,8);
      }
      if (id==='axe') yield* looseAxe(c,canvas,save);
      yield;
    }
    // Sample the painted trouser boundaries once. Mesh margins are transparent
    // and cannot be used as ground contact points for a folded knee.
    const swatch=canvas(260,704).getContext('2d',{willReadFrequently:true});
    swatch.drawImage(img,808,688,260,704,0,0,260,704);
    const cloth=swatch.getImageData(0,0,260,704).data;
    img=null;
    const profile=Array.from({length:25},(_,i)=>{
      const y=min(703,Math.round(704*i/24));
      let left=260,right=-1;
      for(let x=0;x<260;x++) if(cloth[(y*260+x)*4+3]>=115){
        left=min(left,x);right=x;
      }
      return right>=left ? [left/260,(right+1)/260] : null;
    });
    for (let i=0;i<2;i++) {
      const u=i?808:1096, v=688;
      pieces['leg'+i]={u,v,w:260,h:704,rows:clothRows(u,v)};
    }
    const sole = a => support(pieces.shoe1.edge,a)/unit;
    // The ankle rolls around the painted outsole. Its displacement cancels
    // the local speed of the contact point even on heel strike and toe-off.
    const rollTable = new Float64Array(801);
    for (let sign of [-1,1]) for (let i=1;i<=400;i++) {
      let j=400+i*sign;
      rollTable[j]=rollTable[j-sign]+sign*sole((i-.5)*sign/400)/400;
    }
    function roll(r) {
      let x=Math.max(0,Math.min(799.9999,r*400+400)),i=x|0;
      return lerp(rollTable[i],rollTable[i+1],x-i);
    }
    const groundX = p => stride*p - 186 + roll(curve(p,pitch));
    const delta = 1e-5, r=release;
    const sweep = [[r,groundX(r),(groundX(r)-groundX(r-delta))/delta],
      [.672,groundX(r)+5,-520],[.77,98,-2395],[.886,-135,-1220],[.952,-187,0],[1,groundX(0),stride]];
    return {key:'firefighter', page,pieces,support,sole,groundX,sweep,stride:stride*unit,
      roll,cut,profile,settled:new WeakMap(),capacity:6+2*(pieces.leg1.rows.length-1)};
  }

  // Positions and derivatives per cycle. The final pose and first derivative
  // at t=1 agree with t=0, including the ankle and toe roll.
  function curve(t,k) {
    let i=1;
    while (i<k.length-1 && t>k[i][0]) i++;
    const [x0,y0,v0]=k[i-1],[x1,y1,v1]=k[i],d=x1-x0,u=sat((t-x0)/d);
    return lerp(y0,y1,u*u*(3-2*u))+d*u*(1-u)*((1-u)*v0-u*v1);
  }
  const pitch = [[0,.22,0],[.105,0,0],[.334,0,0],[.478,-.183,-2.62],[release,-.634,-2.55],
    [.65,-.707,0],[.78,-.236,5.5],[.912,.226,1.05],[.956,.251,0],[1,.22,0]];
  const clearance = [[release,0,0],[.71,26,354],[.802,57,0],[.9,25,-470],[1,0,0]];
  function foot(rig,p,sign,m,limp,air) {
    const grounded = p<=release;
    const a=curve(p,pitch)*m-.26*air;
    const x=grounded ? rig.groundX(p) : curve(p,rig.sweep);
    const lift=m*(grounded?0:curve(p,clearance))*(limp?.47:1)+air*(sign===1?52:78);
    return {x:lerp(sign*114,x+sign*13,m),y:-rig.sole(a)-lift,r:a,lift,grounded};
  }
  // Rest cross-sections follow a single continuous painting from hip to cuff.
  // UV coordinates never change when the seam of the trousers bends.
  const L1=166,L2=164;
  function clothRows(u,v) {
    const centres=[301,302,299,303,300,292,279,267,261,254,248,241,235,241,253,261,268,274,276,274,273,271,270,269,270];
    return centres.map((cx,i)=>{
      const y=9+995*i/24;
      const s=y<497?(y-497)*L1/338:(y-497)*L2/524;
      return [(91-cx)*.637,(473-cx)*.637,s, v+i*704/24];
    });
  }
  // Two rigid bones and a shared knee. Envelope rotation about the joint
  // preserves thickness on the outside and gathers the inside cloth.
  function skin(item,l) {
    const {kx,ky,a,b}=l, spread=Math.min(157,50+51*Math.abs(a-b));
    const vertices=[];
    for(const [x0,x1,offset,v] of item.rows) {
      const angle=lerp(a,b,smooth(-spread,spread,offset));
      const c=cos(angle),s=sin(angle);
      const x=kx-s*offset,y=ky+c*offset;
      vertices.push([(x+x0*c)*unit,(y+x0*s)*unit,item.u,v],
                    [(x+x1*c)*unit,(y+x1*s)*unit,item.u+item.w,v]);
    }
    return vertices;
  }
  function leg(hx,hy,f) {
    const dx=f.x-hx,dy=f.y-hy,dist=hypot(dx,dy),axis=atan2(-dx,dy);
    const a=axis+acos(min(1,(L1*L1+dist*dist-L2*L2)/(2*dist*L1)));
    const b=axis-acos(min(1,(L2*L2+dist*dist-L1*L1)/(2*dist*L2)));
    const kx=f.x+L2*sin(b),ky=f.y-L2*cos(b);
    return {hx:kx+L1*sin(a),hy:ky-L1*cos(a),kx,ky,a,b,f,dist};
  }
  function drag(rig,sy) {
    const edge=rig.pieces.axe.edge;
    // The rightmost cutting edge rests on the pavement. Solve its angle
    // around the shoulder rather than changing the handle length.
    let a=0,dx=500;
    for(let n=0;n<6;n++) {
      const c=cos(a),s=sin(a);
      let bottom=-Infinity;
      for(let j=0;j<edge.length;j+=2) {
        const y=(edge[j]*s+edge[j+1]*c)/unit;
        if(y>bottom){bottom=y;dx=(edge[j]*c-edge[j+1]*s)/unit;}
      }
      a-=max(-.32,min(.32,(sy+bottom)/max(dx,120)));
    }
    return [a,dx];
  }
  function standing(rig,o,scale) {
    const seed=o.phaseSeed||0,time=o.time||0;
    const u=fract(o.walkDistance==null?(o.stridePhase||0)/tau:o.walkDistance/(rig.stride*scale)+seed/tau);
    const t=u*tau, m=smooth(0,1,o.moveBlend??(o.moving?1:0)),idle=1-m;
    const weight=cos(2*t-1.024), breath=sin(time*2.7+seed), limp=!!o.legCrippled;
    const hit=(o.flinch||0)*(o.hitDir||o.flipX||1)*(o.flipX||1);
    const air=sat((o.jumpZ||0)/70);
    const x= m*(3.7*sin(t-.76)+1.8*sin(2*t)) + hit*12;
    const y= -354 + m*(11.7*weight+3.1*sin(t-.16))+idle*3.4*breath + (limp?12:0) + 10*air;
    const lean=-.016 + m*(.023*sin(t*2-2.37)-.018*sin(t+.22)) + idle*.011*breath + hit*.108;
    function back(dx,dy) {
      const [rx,ry]=rotate(dx,dy,lean);
      return [x+rx,y+ry];
    }
    const nodes=[];
    function put(id,x,y,a) { nodes.push([id,x*unit,y*unit,a]); }
    const legs=[];
    for (let i=0;i<2;i++) {
      const sign=i?1:-1, p=fract(u+(i?0:.5));
      const f=foot(rig,p,sign,m,limp,air);
      const l=leg(x+sign*(12-19*cos(t-.03)*m),y+3*sign*m*sin(t-.43),f);
      legs.push(l);
      const missing=i===1 && limp;
      if(!missing)put('shoe'+i,f.x,f.y,f.r);
      const key='leg'+i;
      const cloth=skin(rig.pieces[key],l);
      if(missing)cloth.length=26;
      nodes.push([key,l.kx*unit,l.ky*unit,l.a,cloth]);
    }
    const [farX,farY]=back(-92,-198);
    const far=-.011+m*(.198*cos(t-.63)+.029*sin(2*t-1.11))+idle*.028*breath;
    nodes.unshift(['reach',farX*unit,farY*unit,far]);
    put('coat',x,y,lean);
    const [sx,sy]=back(56+6*m*cos(t-.65),-221+5*m*sin(t-.35));
    const [r,dx]=drag(rig,sy+air*43);
    if(!o.armLost) put('axe',sx,sy,r);
    const [gx,gy]=rotate(163*.852,350*.984,r);
    nodes.legs=legs;nodes.phase=u;nodes.movement=m;
    nodes.grip=[sx+gx,sy+gy,r];nodes.hip=[x,y];nodes.shoulder=[sx,sy];nodes.tip=[(sx+dx)*unit,-air*43*unit];
    nodes.tank=back(122,-413);
    return nodes;
  }
  // Canvas 2D follows the same vertices as the main renderer. A slight
  // overlap inside each triangle keeps its shared edges opaque.
  function drawCloth(ctx,img,v,cutout=false) {
    const sx=img.width/pageWidth,sy=img.height/pageHeight;
    const m=ctx.getTransform(), pad=.71/max(.1,hypot(m.a,m.b));
    function corner(p,cx,cy) {
      const dx=p[0]-cx,dy=p[1]-cy,f=1+pad/max(.001,sqrt(dx*dx+dy*dy));
      ctx.lineTo(cx+dx*f,cy+dy*f);
    }
    function triangle(i,j,k) {
      const a=v[i],b=v[j],c=v[k],x=a[0],y=a[1],u=a[2],t=a[3];
      const dw=b[2]-u,dh=c[3]-t;
      const a0=(b[0]-x)/dw,a1=(b[1]-y)/dw;
      const b0=(c[0]-x)/dh,b1=(c[1]-y)/dh;
      if(Math.abs(a0*b1-a1*b0)<1e-8)return;
      const cx=(x+b[0]+c[0])/3,cy=(y+b[1]+c[1])/3;
      ctx.save();
      ctx.beginPath();
      corner(a,cx,cy);corner(b,cx,cy);corner(c,cx,cy);
      ctx.closePath();ctx.clip();
      ctx.transform(a0,a1,b0,b1,x,y);
      const ox=Math.min(dw,0),oy=Math.min(dh,0),w=Math.abs(dw),h=Math.abs(dh);
      ctx.drawImage(img,(u+ox)*sx,(t+oy-3)*sy,w*sx,(h+6)*sy,ox,oy-3,w,h+6);
      ctx.restore();
    }
    for(let i=0;i<v.length-2;i+=2){
      const a=v[i],b=v[i+1],c=v[i+2],d=v[i+3];
      const dx=b[0]-a[0],dy=b[1]-a[1];
      // On a straight section both triangles have the same affine mapping.
      // Keep every row, but sample it once without a diagonal clip. Retain
      // the original triangles at the bend and for the static cutout.
      if(!cutout && Math.abs(dx-d[0]+c[0])<1e-8 && Math.abs(dy-d[1]+c[1])<1e-8) {
        const w=b[2]-a[2],h=c[3]-a[3];
        const overlap=min(3,pad*h/max(.001,sqrt(dx*dx+dy*dy)));
        ctx.save();
        ctx.transform(dx/w,dy/w,(c[0]-a[0])/h,(c[1]-a[1])/h,a[0],a[1]);
        ctx.drawImage(img,a[2]*sx,(a[3]-overlap)*sy,w*sx,(h+2*overlap)*sy,0,-overlap,w,h+2*overlap);
        ctx.restore();
      }else{
        triangle(i,i+1,i+2);triangle(i+3,i+2,i+1);
      }
    }
  }
  // Match the exact stance that received the hit, even during a helmet bash.
  // Local right is behind this left-facing drawing. Flip once into that space.
  function collapse(rig,o,scale) {
    const t=sat(o.fall), side=(o.fallDir||o.flipX||1)*(o.flipX||1);
    const from=o.previous?.hip ? o.previous : standing(rig,o,scale);
    const coat=from.find(n=>n[0]==='coat'), reach=from.find(n=>n[0]==='reach');
    const axe=from.find(n=>n[0]==='axe');
    const back=side>0, torso=o.headless?'jacket':'coat';
    const end=back ? 1.99 : (o.headless?-1.49:-1.218);
    const low=(key,a)=>rig.support(rig.pieces[key].edge,a)/unit;
    const k=t*(1.32-.32*t), drop=smooth(.008,.94,t);
    const r=lerp(coat[3],end,k)+side*.098*pulse(0,.14,.46,t);
    const x=from.hip[0]+side*(back?108:146)*smooth(.03,.94,t);
    const h=low(torso,end);
    // Rotate each thigh, shin and boot independently. Ground support changes
    // from boot soles to bent knees, then to the air tank or helmet rim.
    let support=low(torso,r);
    const legs=[];
    for(let i=0;i<2;i++){
      const l=from.legs[i],f=l.f;
      const swing=smooth(i?.09:.015,i?.973:.91,t);
      const hipX=x+lerp(l.hx-from.hip[0],side*(i?-16:13),swing);
      const hipY=lerp(l.hy-from.hip[1],i?-7:4,swing);
      const rest=back?(i?1.39:.38):(i?-1.15:-.82);
      const boot=lerp(f.r,rest,swing);
      const dy=h+(i?7:-4)-rig.sole(rest);
      const dx=back?(i?-207:-77):(i?311:266);
      const target=leg(0,0,{x:dx,y:dy});
      const fold=back ? .544*pulse(0,.485,.99,t) : (i?.36:.52)*pulse(0,i?.31:.45,.98,t);
      const a=lerp(l.a,target.a,swing)+fold;
      const b=lerp(l.b,target.b,swing)-fold;
      const kx=hipX-L1*sin(a),ky=hipY+L1*cos(a);
      const fx=kx-L2*sin(b),fy=ky+L2*cos(b);
      const missing=i===1 && o.legCrippled;
      const cloth=skin(rig.pieces['leg'+i],{kx,ky,a,b});
      if(missing)cloth.length=26;
      else support=max(support,fy+rig.sole(boot));
      for(let j=0;j<cloth.length;j+=2){
        const edge=rig.profile[j/2];
        if(!edge)continue;
        const left=cloth[j][1],right=cloth[j+1][1];
        support=max(support,lerp(left,right,edge[Number(right>left)])/unit);
      }
      legs.push({kx,ky,a,fx,fy,boot,cloth,missing});
    }
    const y=lerp(min(from.hip[1],-support),-support,smooth(0,.15,t));
    const nodes=[];
    function put(id,x,y,a){nodes.push([id,x*unit,y*unit,a]);}
    // Bring a sleeve to rest against the pavement using its painted contour.
    function arm(part,id,a,lo,hi) {
      const [dx,dy]=rotate((part[1]-coat[1])/unit,(part[2]-coat[2])/unit,r-coat[3]);
      const u=x+dx,v=y+dy;
      if(v+low(id,a)>0) {
        for(let i=0;i<14;i++){
          const mid=(lo+hi)/2;
          if(v+low(id,mid)>0)hi=mid;
          else lo=mid;
        }
        a=lo;
      }
      put(id,u,v,a);
    }
    arm(reach,'reach',lerp(reach[3],-.95,smooth(.05,.81,t)),.42,-1.23);
    for(let i=0;i<2;i++){
      const l=legs[i],id='leg'+i;
      if(!l.missing)put('shoe'+i,l.fx,l.fy+y,l.boot);
      for(const row of l.cloth)row[1]+=y*unit;
      nodes.push([id,l.kx*unit,(l.ky+y)*unit,l.a,l.cloth]);
    }
    put(torso,x,y,r);
    if(axe && !o.armLost){
      // The heavy blade is already on the ground. The haft tips out of the
      // fingers and lands on the end cap with one small rebound.
      const [, ,,,px,py,sx,sy]=layout.axe;
      const [dx]=rotate((765+541-px)*sx,(480-py)*sy,axe[3]);
      const a=lerp(axe[3],-.475,smooth(.02,.59,t))+.076*pulse(.59,.704,.87,t);
      // Let the blade skid clear of the tank before the body rolls onto it.
      const start=axe[1]/unit+dx;
      const tx=lerp(start,back?902:591,1-(1-smooth(0,.9,t))**2);
      put('tool',tx,-low('tool',a),a);
      arm(axe,'hand',lerp(axe[3],.1,drop)-.185*pulse(0,.21,.56,t),-1.42,.34);
    }
    return nodes;
  }
  function sample(rig,o,scale=1) {
    if(o.fall!=null){
      if(o.fall===0 && o.previous?.hip && !o.headless && !o.armLost && !o.legCrippled)return o.previous;
      if(o.fall<1 || !o.previous)return collapse(rig,o,scale);
      // A settled body can stay on screen for several seconds.
      const state=[o.fallDir,o.flipX,o.headless,o.armLost,o.legCrippled].join(',');
      const old=rig.settled.get(o.previous);
      if(old?.state===state)return old.pose;
      const pose=collapse(rig,o,scale);
      rig.settled.set(o.previous,{state,pose});
      return pose;
    }
    if (o.strike || o.actor?.helmetBash) return global.HelmetBash.pose(rig,o,scale,o.strike||o.actor.helmetBash);
    return standing(rig,o,scale);
  }
  // Match detached pieces to their original pivots, including a kill in the
  // middle of the lunge. Other characters continue to use their own rigs.
  function fragmentPose(z,part) {
    const pose=z._paintedPose;
    if(z.type!=='firefighter'||!pose?.hip)return;
    const flip=-z.facing;
    let node,px,py;
    if(part==='leg'){
      const l=pose.legs[1];
      node=[null,l.kx*unit,l.ky*unit,l.b];
      px=-24;py=133;
    }else if(part==='arm'){
      node=pose.find(n=>n[0]==='axe');
      if(!node)return;
      const [, ,,,cx,cy,sx,sy]=layout.axe;
      px=(765+391-cx)*sx;py=(301.5-cy)*sy;
    }else{
      node=pose.find(n=>n[0]==='coat');
      px=(266-443)*.886;py=(243.5-790)*.804;
    }
    const [dx,dy]=rotate(px,py,node[3]);
    return {x:z.x+flip*(node[1]+dx*unit),y:z.y+node[2]+dy*unit,rot:node[3]*flip};
  }
  function fragment(rig,part) {
    const c=document.createElement('canvas'),p=rig.pieces.axe;
    let w,h;
    if(part==='arm'){
      w=p.x1-p.x0;h=p.y1-p.y0;
      c.width=p.w;c.height=p.h;
      c.getContext('2d',{willReadFrequently:true}).drawImage(rig.page,p.u,p.v,p.w,p.h,0,0,p.w,p.h);
    }else{
      c.width=276;c.height=266;
      w=c.width*unit;h=c.height*unit;
      const g=c.getContext('2d',{willReadFrequently:true}),shoe=rig.pieces.shoe1;
      g.translate(162,0);g.scale(1/unit,1/unit);
      g.drawImage(rig.page,shoe.u,shoe.v,shoe.w,shoe.h,shoe.x0,L2*unit+shoe.y0,
        shoe.x1-shoe.x0,shoe.y1-shoe.y0);
      drawCloth(g,rig.page,skin(rig.pieces.leg1,{kx:0,ky:0,a:0,b:0}).slice(24),true);
    }
    const {edge}=rig.cut(part,c,c.width/2,c.height/2,w/c.width,h/c.height);
    return {c,w,h,edge};
  }
  function headCanvas(img) {
    const c=document.createElement('canvas');
    c.width=532;c.height=487;
    const g=c.getContext('2d',{willReadFrequently:true});
    g.clip(new Path2D(headOutline));
    g.drawImage(img,0,0);
    return c;
  }
  // Trail particles use travelled distance, so they stop with the zombie.
  function scrape(g,pose,reduced=false) {
    if(!pose?.tip || pose.movement<.1 || pose.tip[1]<-.1) return;
    const u=pose.phase, power=pose.movement;
    g.save();
    g.translate(pose.tip[0]-.2,-.25);
    g.lineCap='round';
    function glow(x,y,r,color) {
      const gradient=g.createRadialGradient(x,y,0,x,y,r);
      gradient.addColorStop(0,color);gradient.addColorStop(1,'rgba(255,87,0,0)');
      g.fillStyle=gradient;g.fillRect(x-r,y-r,2*r,2*r);
    }
    let heat=.22+.083*cos(u*tau*7);
    const bursts=[.021,.17,.36,.484,.527,.68,.886];
    for(let i=0;i<bursts.length;i++) {
      const dt=fract(u-bursts[i]);
      if(dt>.2)continue;
      heat+=.89*Math.exp(-dt*38);
      const n=reduced?1:3+i%3;
      for(let j=0;j<n;j++){
        const q=i*8.15+j*2.7;
        const age=dt-j*.006,life=.118+.067*cos(q);
        if(age<0||age>=life)continue;
        const t=age/life, last=max(0,t-.11);
        const L=(140+53*cos(q*2.13))*life, H=(40+24*sin(q*3.47))*life;
        const x=L*t, y=-4*H*t*(1-t);
        g.globalAlpha=power*(1-t*t);
        if(!reduced)glow(x,y,2.4,'#ff7606ae');
        g.lineWidth=.48+.2*cos(q);g.strokeStyle=j%3===0?'#ff8b22':'#ffd370';
        g.beginPath();g.moveTo(L*last,-4*H*last*(1-last));g.lineTo(x,y);g.stroke();
        g.fillStyle='#ffefb0';g.fillRect(x-.28,y-.27,.56,.54);
      }
    }
    g.globalAlpha=power*min(1,heat);
    glow(0,0,6.6,'#ff7e0b');glow(0,0,2.8,'#ffeca4');
    g.restore();
  }
  function bind(...args){ return global.InkBinding.finish(steps(...args)); }
  global.Firefighter2D={bind,steps,sample,unit,drawCloth,headCanvas,fragmentPose,fragment,scrape,
    standing,leg,skin,drag,rotate,pulse,smooth,lerp,fract,sat};
})(typeof window==='undefined'?globalThis:window);
