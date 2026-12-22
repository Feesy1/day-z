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
  function bind(img, canvas, cut, pack, support) {
    const pieces = {}, W=img.width, H=img.height;
    for(const [id,[x,y,w,h,px,py,sx,sy]] of Object.entries(layout)) {
      const c=canvas(w,h),g=c.getContext('2d',{willReadFrequently:true});
      g.drawImage(img,x,y,w,h,0,0,w,h);
      const p=pieces[id]=cut(id,c,px-x,py-y,sx*unit,sy*unit);
      p.u=x+p.l;p.v=y+p.t;
      p.pageW=W;p.pageH=H;
      p.uv=[p.u/W,1-p.v/H,(p.u+p.w)/W,1-(p.v+p.h)/H];
      delete p.source;
    }
    for (let i=0;i<2;i++) {
      const u=i?808:1096, v=688;
      pieces['leg'+i]={u,v,w:260,h:704,rows:clothRows(u,v)};
    }
    const page=img;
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
      roll,capacity:6+2*(pieces.leg1.rows.length-1)};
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
      put('shoe'+i,f.x,f.y,f.r);
      const key='leg'+i;
      nodes.push([key,l.kx*unit,l.ky*unit,l.a,skin(rig.pieces[key],l)]);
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
  function drawCloth(ctx,img,v) {
    const sx=img.width/1504,sy=img.height/1488;
    const m=ctx.getTransform(), pad=.71/max(.1,hypot(m.a,m.b));
    function triangle(i,j,k) {
      const [x,y,u,t]=v[i],b=v[j],c=v[k];
      const dw=b[2]-u,dh=c[3]-t;
      const a0=(b[0]-x)/dw,a1=(b[1]-y)/dw;
      const b0=(c[0]-x)/dh,b1=(c[1]-y)/dh;
      if(Math.abs(a0*b1-a1*b0)<1e-8)return;
      const cx=(x+b[0]+c[0])/3,cy=(y+b[1]+c[1])/3;
      ctx.save();
      ctx.beginPath();
      for(const p of [v[i],b,c]){
        const dx=p[0]-cx,dy=p[1]-cy,f=1+pad/max(.001,hypot(dx,dy));
        ctx.lineTo(cx+dx*f,cy+dy*f);
      }
      ctx.closePath();ctx.clip();
      ctx.transform(a0,a1,b0,b1,x,y);
      const ox=Math.min(dw,0),oy=Math.min(dh,0),w=Math.abs(dw),h=Math.abs(dh);
      ctx.drawImage(img,(u+ox)*sx,(t+oy-3)*sy,w*sx,(h+6)*sy,ox,oy-3,w,h+6);
      ctx.restore();
    }
    for(let i=0;i<v.length-2;i+=2){
      triangle(i,i+1,i+2);triangle(i+3,i+2,i+1);
    }
  }
  function sample(rig,o,scale=1) {
    if (o.strike || o.actor?.helmetBash) return global.HelmetBash.pose(rig,o,scale,o.strike||o.actor.helmetBash);
    return standing(rig,o,scale);
  }
  function headCanvas(img) {
    const c=document.createElement('canvas');
    c.width=532;c.height=487;
    const g=c.getContext('2d');
    g.clip(new Path2D('M0 0H532V322L479 340L452 322L403 351L346 389L319 443L268 480L226 487H0Z'));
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
  global.Firefighter2D={bind,sample,unit,drawCloth,headCanvas,scrape,
    standing,leg,skin,drag,rotate,pulse,smooth,lerp,fract,sat};
})(typeof window==='undefined'?globalThis:window);