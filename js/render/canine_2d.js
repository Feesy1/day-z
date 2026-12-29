(function(global) {
  'use strict';

  // One painted silhouette per animal. Legs are tapered curves through the
  // solved joints. No cut-out discs or ends of rigid sprites over the coat.
  const { cos, sin, hypot, min, max } = Math;
  const motion = global.CanineMotion;
  const ink = '#150f19';
  const lines = new Map();
  function paint(g, path, fill, edge, width = 1) {
    if (typeof path === 'string') {
      let line = lines.get(path);
      if (!line) { line = new Path2D(path); lines.set(path, line); }
      path = line;
    }
    if (fill) { g.fillStyle = fill; g.fill(path); }
    if (edge) { g.strokeStyle = edge; g.lineWidth = width; g.stroke(path); }
  }
  function grad(g, x, y, x1, y1, ...colors) {
    const f = g.createLinearGradient(x, y, x1, y1);
    colors.forEach((v, i) => f.addColorStop(i / (colors.length - 1), v));
    return f;
  }
  function spot(g, x, y, r, ...colors) {
    const f = g.createRadialGradient(x, y, 0, x, y, r);
    colors.forEach((v, i) => f.addColorStop(i / (colors.length - 1), v));
    return f;
  }
  function ellipse(g, x, y, w, h, fill, angle = 0) {
    g.beginPath();
    g.ellipse(x,y,w,h,angle,0,Math.PI*2);
    g.fillStyle = fill;
    g.fill();
  }
  // Avoid allocating an argument array for each segment of a moving limb.
  function move(path, p) { path.moveTo(p[0], p[1]); }
  function lineTo(path, p) { path.lineTo(p[0], p[1]); }
  function quad(path, a, b) { path.quadraticCurveTo(a[0], a[1], b[0], b[1]); }
  function cubic(path, a, b, c) { path.bezierCurveTo(a[0], a[1], b[0], b[1], c[0], c[1]); }

  // Scratch points are consumed immediately by Path2D, never held by the pose.
  const points = [];
  let cursor = 0;
  function point(x,y) {
    const p = points[cursor] || (points[cursor] = [0.0,0.0]);
    cursor++; p[0] = x; p[1] = y;
    return p;
  }
  function axes(a, b) {
    const dx = b[0]-a[0], dy = b[1]-a[1], k = 1 / max(.001, hypot(dx, dy));
    return (t, w) => point(a[0]+t*dx+w*dy*k, a[1]+t*dy-w*dx*k);
  }
  // Keep the brushwork attached to each moving part. Cache just the
  // painted surfaces, never a full pose or a quantised animation frame.
  function layer(dab, x, y, w, h, density=5) {
    let source;
    return function stamp(g) {
      if (typeof document === 'undefined') return dab(g);
      if (!source) {
        source = document.createElement('canvas');
        source.width = w*density;
        source.height = h*density;
        const ctx = source.getContext('2d',{willReadFrequently:true});
        ctx.lineJoin = ctx.lineCap = 'round';
        ctx.setTransform(density,0,0,density,-x*density,-y*density);
        dab(ctx);
      }
      g.drawImage(source,x,y,w,h);
    };
  }

  function toes(g, foot, ally, near) {
    g.save();
    g.translate(foot[0], foot[1]);
    g.rotate(foot[2]);
    if (ally) {
      paint(g,'M-2 -2.6 L1.7 -2.9 L3.1 .7 L2.1 2.4 L-6.1 2.4 L-6.5 .4 L-4.1 -1.6Z',
        near ? '#5d6670' : '#303441', ink, 1.15);
      paint(g,'M-6 .1 L-3.9 -1.4 L1.8 -1.9 L1 -.5 L-3.6 .1Z',near?'#b0c2c2':'#4c575c');
      paint(g,'M-6 1.6 L2.5 1.6 L1.8 2.6 L-5.8 2.6Z M-3.8 2 L-2.9 -.4 L-2.7 2Z',ink);
    } else {
      pads[near ? 1 : 0](g);
    }
    g.restore();
  }

  const pads = [false,true].map(near => layer(g => {
    // The first knuckles face forward. The outside toe catches less
    // light and the claws sweep down, ending at the ground plane.
    paint(g,'M-7.35 .81 C-7.18 -1.42 -5.9 -2.45 -4.18 -2.07 L-3.1 -2.48 Q-1 -3.4 .3 -1.37 Q2 -1.06 2.45 .38 Q1.4 2.34 -2.2 1.99 L-6.46 2.08Z',
      grad(g,-3,-2.62,-2.45,2.4,...(near ? ['#9e6544','#ab724b','#57332e','#251926'] : ['#59413c','#463033','#2f2028','#19151d'])));
    paint(g,'M-7.1 1.23 Q-6.61 -.49 -4.93 -.48 Q-5.22 -1.63 -3.45 -1.42 Q-5.06 -.25 -4.57 1.84 L-5.34 2.5 L-5.89 2.05 Q-5.97 .77 -5.57 .22Z M-2.95 2.2 C-3.67 .27 -2.12 -1.19 -.34 -1.47 Q-1.94 -.42 -1.2 1.87 L-.58 2.09 L-1.6 2.46Z M.17 -.95 Q2.06 -.39 1.9 1.23 L1.12 .43Z',near?'#371f25':'#211721');
    paint(g,'M-8.28 2.48 Q-8.02 .23 -6.21 .06 L-6.4 1.6Z M-5.89 2.64 Q-5.57 .13 -3.82 .28 L-4 1.78Z M-2.99 2.68 Q-2.57 .66 -.86 .51 L-1.42 2.06Z',
      grad(g,0,0,0,2.72,near?'#fff0c7':'#aa8971',near?'#be996f':'#786159','#544038'),ink,.53);
    if (near) {
      paint(g,'M-6.94 -.73 Q-6.18 -1.94 -4.72 -1.69 M-4.1 -.49 Q-3.61 -1.73 -2.25 -1.99 M-1.33 -.85 L-.47 -1.05',null,'#f2ba76a6',.54);
      paint(g,'M-5.4 1.58 L-4.7 .68 L-4.94 1.35 M-7.79 1.6 L-7.02 .6 L-7.22 1.41Z','#ffdfab');
    }
  },-10,-5,15,10,6));

  // Build two parameterised edges. Outer bends round the projecting
  // elbow or hock, while the inner edge follows the compressed muscle.
  function legOutline(limb,front,A,B,C,f) {
    const sign = front ? 1 : -1;
    const shoulder = front ? 7.8 : 9.05;
    const upper = front ? 7.45 : 9.35;
    const elbow = front ? 4 : 4.65;
    const heel = front ? 2.57 : 2.75;
    function edge(s) {
      const outside = s===sign;
      const a = outside ? .72 : .6;
      const b = outside ? .19 : .34;
      const mid = outside ? .85 : .73;
      const q = outside ? 1.12 : .83;
      const joint = outside ? elbow : elbow*.91;
      const nearHeel = outside ? 2.2 : heel;
      const z = front ? .52 : .39;
      const r = outside ? .93 : 1.13;
      return [
        A(-.08,s*shoulder),
        A(.15,s*(upper+1.23)), A(.46,s*(upper-.48)), A(a,s*(elbow+(outside ? .93 : 1.55))),
        A(q,s*joint), B(outside ? -.12 : .19,s*joint), B(b,s*elbow*.84),
        B(.47,s*elbow*.77), B(.58,s*2.23), B(mid,s*nearHeel),
        B(r,s*(heel+.21)), C(outside ? .18 : -.26,s*heel), C(z,s*2.29),
        C(.72,s*2.11)
      ];
    }
    const left=edge(-1), right=edge(1);
    move(limb, left[0]);
    for (let i=1;i<13;i+=3) cubic(limb, left[i],left[i+1],left[i+2]);
    // The paw is part of the continuous silhouette, including the heel.
    const ca=cos(f[2]),sa=sin(f[2]);
    const toe=(x,y)=>point(f[0]+ca*x-sa*y, f[1]+sa*x+ca*y);
    cubic(limb, left[13],toe(-2.87,-2.7),toe(-4.42,-2.13));
    cubic(limb, toe(-6.19,-2.27),toe(-8.1,-.72),toe(-7.23,1.66));
    quad(limb, toe(-6.9,2.38),toe(-5.41,2.34));
    lineTo(limb, toe(-.64,2.3));
    cubic(limb, toe(2.12,2.41),toe(3.21,1.48),toe(2.69,-.38));
    cubic(limb, toe(2.47,-1.62),right[13],right[12]);
    for (let i=11;i>0;i-=3) cubic(limb, right[i],right[i-1],right[i-2]);
  }

  // The highlights and flecks are fixed on each span. Rotate their original
  // artwork in the solved local axes, inside the continuously drawn outline.
  function spanPaint(length, dab, x, y, w, h) {
    const stamp=layer(g=>dab(g,(t,r)=>[t*length,-r]),x,y,w,h,7);
    return (g,from,to)=>{
      const dx=to[0]-from[0],dy=to[1]-from[1], n=hypot(dx,dy);
      if (n<.001) return;
      g.save();
      g.transform(dx/length,dy/length,-dy/n,dx/n,from[0],from[1]);
      stamp(g);
      g.restore();
    };
  }
  const upperFur = [false,true].map(front => spanPaint(front ? 15.4 : 15.95,(g,A)=>{
    const w=front ? 7.4 : 8.6;
    const fold=new Path2D();
    move(fold, A(-.2,-1));
    cubic(fold, A(-.17,-w*.45),A(.38,-w*1.16),A(.83,-3.4));
    lineTo(fold, A(.57,-2.67));
    lineTo(fold, A(.66,-1.67));
    lineTo(fold, A(.42,-3.34));
    lineTo(fold, A(.5,-1.4));
    cubic(fold, A(.35,-4.8),A(.08,-2.56),A(-.2,-1));
    paint(g,fold,grad(g,...A(-.2,0),...A(.91,0),'#dfab7012','#b6845c','#d99759','#5a302a'));
    const muscle=new Path2D();
    move(muscle, A(.05,-.91));
    cubic(muscle, A(.25,2.41),A(.71,.95),A(.91,-.6));
    lineTo(muscle, A(.49,-.41));
    lineTo(muscle, A(.68,-1.34));
    lineTo(muscle, A(.32,-2.82));
    lineTo(muscle, A(.42,-.8));
    quad(muscle, A(.27,-.35),A(.05,-.91));
    paint(g,muscle,'#341d25a6');
    const rim=new Path2D();
    move(rim, A(.13,-w*.68));
    quad(rim, A(.37,-w*.99),A(.63,-w*.58));
    lineTo(rim, A(.43,-w*.58));
    lineTo(rim, A(.48,-w*.69));
    lineTo(rim, A(.26,-w*.65));
    lineTo(rim, A(.31,-w*.74));
    paint(g,rim,'#ffc980a8');
    const wound=new Path2D();
    move(wound, A(.14,1.3));
    lineTo(wound, A(.46,-1.47));
    lineTo(wound, A(.43,-.33));
    lineTo(wound, A(.62,-1.12));
    lineTo(wound, A(.4,.8));
    lineTo(wound, A(.44,.22));
    wound.closePath();
    paint(g,wound,front?'#501620':'#351d21');
    const scratch=new Path2D();
    move(scratch, A(.17,1.13));
    lineTo(scratch, A(.42,-.94));
    move(scratch, A(.38,-.16));
    lineTo(scratch, A(.55,-.83));
    paint(g,scratch,null,front?'#b04832':'#a46243',.65);
    scuff(g,...A(.37,-.3),5.4,3.1,0,front);
  },-5,-6,22,18));
  const shinFur = [false,true].map(near=>spanPaint(18,(g,B)=>{
    const shin=new Path2D();
    move(shin, B(.06,-2.3));
    cubic(shin, B(.4,-3.6),B(.61,-1.9),B(.95,-1.57));
    lineTo(shin, B(.81,-.86));
    lineTo(shin, B(.68,-1.1));
    cubic(shin, B(.54,-1.4),B(.27,-.78),B(.06,-2.3));
    paint(g,shin,grad(g,...B(.06,-2),...B(.9,-1),near?'#885437':'#543b36',near?'#c08858':'#725148',near?'#674136':'#392633'));
    if (!near) return;
    const rim=new Path2D();
    move(rim, B(.28,-2.68));
    quad(rim, B(.49,-2.38),B(.63,-1.59));
    lineTo(rim, B(.38,-1.91));
    paint(g,rim,'#ffc980a8');
    scuff(g,...B(.53,.06),5.2,2.9,0);
  },-1,-5,21,11));

  function limbCoat(g,A,B,C,leg) {
    const {front,near,root:r,joint:j,wrist:k}=leg;
    // Brush shadows turn with the supporting limb. They never cross into
    // the other leg when the paws pass one another.
    const w=front ? 7.4 : 8.6;
    const under=new Path2D();
    move(under, A(-.22,-.8));
    cubic(under, A(-.18,w),A(.57,w*1.28),A(.78,4.2));
    quad(under, A(.91,2.65),B(.3,3.8));
    lineTo(under, B(.84,3.5));
    lineTo(under, C(.91,3.2));
    lineTo(under, C(1,-.2));
    quad(under, C(.48,.5),B(.82,.6));
    cubic(under, B(.54,.18),B(.19,.62),A(.87,1.1));
    cubic(under, A(.56,3.3),A(.03,3.4),A(-.22,-.8));
    paint(g,under,grad(g,...A(-.3,0),...A(1,0),'#1a142200','#2114209c','#19132285'));
    shinFur[near ? 1 : 0](g,j,k);
    const tendon=new Path2D();
    move(tendon, C(.03,-1.81));
    quad(tendon, C(.52,-2.48),C(.96,-1.87));
    quad(tendon, C(.41,-.5),C(.03,-1.81));
    paint(g,tendon,near?'#bc7747bd':'#92634470');
    if (near) upperFur[front ? 1 : 0](g,r,j);
  }

  function metalEdge(limb,A,B,C,top,thigh,elbow,taper,end) {
    const merge = (a,b) => [(a[0]+b[0])*.5,(a[1]+b[1])*.5];
    // Round each side of the elbow independently. The forearm continues
    // through the wrist to the top of the toe pad.
    const side = (p, s, reverse) => {
      const knee = merge(A(1,s*elbow),B(0,s*elbow));
      const wrist = merge(B(1,s*taper),C(0,s*taper));
      if (!reverse) {
        move(p, A(0,s*top));
        cubic(p, A(.24,s*(thigh+1)),A(.61,s*thigh),A(.78,s*elbow));
        quad(p, knee,B(.16,s*elbow*.88));
        cubic(p, B(.4,s*elbow*.82),B(.66,s*taper*.84),B(.87,s*taper));
        quad(p, wrist,C(.26,s*taper));
        lineTo(p, C(.94,s*end));
      } else {
        lineTo(p, C(.94,s*end));
        lineTo(p, C(.26,s*taper));
        quad(p, wrist,B(.87,s*taper));
        cubic(p, B(.66,s*taper*.84),B(.4,s*elbow*.82),B(.16,s*elbow*.88));
        quad(p, knee,A(.78,s*elbow));
        cubic(p, A(.61,s*thigh),A(.24,s*(thigh+1)),A(0,s*top));
      }
    };
    side(limb,-1,false);
    side(limb,1,true);
  }

  function leg(g, l, ally) {
    const {front,near,root:r,joint:j,wrist:k,paw:f} = l;
    cursor = 0;
    const A = axes(r,j), B = axes(j,k), C = axes(k,f);
    const top = ally ? (front ? 6.7 : 8.45) : (front ? 7.8 : 9.05);
    const thigh = front ? 6 : 8.7, elbow = front ? 3.75 : 4.9;
    const taper = front ? 2.15 : 2.46;
    const end = front ? 1.94 : 1.77;
    const limb = new Path2D();
    if (ally) metalEdge(limb,A,B,C,top,thigh,elbow,taper,end);
    else legOutline(limb,front,A,B,C,f);
    const skin = new Path2D(limb);
    cubic(skin, A(-.57,top*.7),A(-.57,-top*.7),A(ally ? 0 : -.08,-top));
    skin.closePath();
    // Let the coat show through at the shoulder and haunch. A solid cap
    // would read as a separate rotating piece when the foreleg folds up.
    const color = near ? g.createLinearGradient(...A(-.45,0),...A(1.7,0))
      : grad(g,r[0],r[1],f[0],f[1],'#171421','#2d232a',ally?'#4b5155':'#503837');
    if (near) {
      color.addColorStop(0, ally?'#71774000':'#86503a00');
      color.addColorStop(.21, ally?'#717740bb':'#704d3f85');
      color.addColorStop(.42, ally?'#62643f':'#664035');
      color.addColorStop(.72, ally?'#383931':'#46292d');
      color.addColorStop(1, ally?'#41494d':'#764332');
    }
    const rim = near ? spot(g,r[0],r[1],14,'#150f1900','#150f1900','#150f1966',ink) : ink;
    paint(g,limb,null,rim,1.98);
    paint(g,skin,color);
    if (!ally) {
      g.save();
      g.clip(skin);
      limbCoat(g,A,B,C,l);
      g.restore();
    } else if (near) {
      g.save();
      g.clip(skin);
      const volume = new Path2D();
      move(volume, A(-.14,-4));
      cubic(volume, A(-.44,2),A(-.20,thigh),A(.12,thigh));
      quad(volume, A(.67,thigh),B(.2,elbow));
      lineTo(volume, C(1,2.8));
      lineTo(volume, C(1,-.23));
      quad(volume, B(.24,-.41),B(.1,-1.7));
      cubic(volume, A(.77,3.8),A(.13,2.9),A(-.14,-4));
      paint(g,volume,grad(g,...A(-.2,0),...A(.66,0),'#18101e00','#21162299','#18101e8a'));
      const ridge = new Path2D();
      move(ridge, A(.76,-elbow+.5));
      quad(ridge, A(.18,-thigh-1.4),A(-.2,-1));
      quad(ridge, A(.2,-thigh+2.7),A(.76,-elbow+.5));
      paint(g,ridge,grad(g,...A(-.2,0),...A(.78,0),
        '#c3ba7377','#ccc782','#8f9958'));
      const streak = new Path2D();
      move(streak, B(.08,-elbow*.55));
      quad(streak, B(.41,-elbow*.8),B(.91,-taper*.3));
      quad(streak, B(.55,-.7),B(.08,-elbow*.55));
      paint(g,streak,'#b4bcc1');
      const cuff = new Path2D();
      move(cuff, B(.34,-3)); lineTo(cuff, B(.34,3.3));
      lineTo(cuff, B(.84,2.55)); lineTo(cuff, B(.84,-2.55)); cuff.closePath();
      paint(g,cuff,'#777c7d',ink,.76);
      const glint = new Path2D();
      move(glint, B(.4,-1.38));lineTo(glint, B(.68,-1.24));
      paint(g,glint,null,'#d8eff1',.83);
      const plate = new Path2D();
      move(plate, A(.03,-thigh*.8));
      quad(plate, A(.17,-thigh-.7),A(.51,-thigh+.6));
      lineTo(plate, A(.78,-1.7));
      lineTo(plate, A(.74,elbow*.48));
      lineTo(plate, A(.59,-1.6));
      lineTo(plate, A(.4,-thigh+1.6));
      paint(g,plate,'#35392be0','#211e23',.55);
      ellipse(g,...A(.53,-2.5),1.08,1.08,ink);
      ellipse(g,...A(.53,-2.6),.54,.56,'#dac997');
      ellipse(g,...B(.72,.93),.62,.65,'#21232e');
      g.restore();
    } else {
      const backLight = new Path2D();
      move(backLight, B(.21,-elbow*.56));
      quad(backLight, B(.45,-1.34),B(.91,-taper*.45));
      paint(g,backLight,null,'#929c9466',.82);
    }
    toes(g,f,ally,near);
  }

  // A fixed brush pattern follows each patch of fur. Reusing the paths
  // avoids both frame-to-frame shimmer and a new stipple pass per pixel.
  let flecks;
  function scuff(g,x,y,w,h,tilt,stain=false) {
    if (!flecks) {
      let state = 283;
      const rand = () => (state = Math.imul(state,1664525)+1013904223>>>0) / 4294967296;
      flecks = [new Path2D(), new Path2D(), new Path2D()];
      for (let i=0;i<86;i++) {
        const a=rand()*6.283, r=rand()**.57, u=cos(a)*r, v=sin(a)*r;
        const l=(.045+rand()**2*.23)*(1-r*.43), s=(.018+rand()**2*.052);
        const f=flecks[i%3];
        f.moveTo(u-l*.4,v-s);
        f.quadraticCurveTo(u-l,v+s*.58,u-.01,v+s*.77);
        f.lineTo(u+l*.7,v-s*.3);
        f.closePath();
      }
    }
    g.save();
    g.translate(x,y);
    g.rotate(tilt);
    g.scale(w,h);
    coatDust[stain ? 1 : 0](g);
    g.restore();
  }

  const coatDust = [false,true].map(stain => layer(g => {
    paint(g,flecks[0],stain?'#4c1119ca':'#18131b63');
    paint(g,flecks[1],stain?'#6a1e22a9':'#e8b17a50');
    paint(g,flecks[2],stain?'#300f1db3':'#27192366');
  },-1.2,-1.2,2.4,2.4,32));

  function brushTail(g,p) {
    const [x,y]=p.hip;
    // The base follows the pelvis, the tip describes a shallower delayed
    // curve. The final arc rests on the pavement after the animal falls.
    const lag = sin((p.phase||0)*Math.PI*2-1.6)*p.run;
    const w=1-p.death;
    const bend=w*(p.tail*13+1.35*lag);
    const mid=12+1.5*p.death-.58*bend;
    const end=6+8*p.death-bend;
    g.save();
    g.translate(x+5,y-5);
    const pat = new Path2D();
    pat.moveTo(-2,-3);
    pat.bezierCurveTo(10,-5-bend*.17,18,mid,27,end);
    pat.quadraticCurveTo(30,end-1.9,29,end+.3);
    pat.bezierCurveTo(26,end+5,20,mid+4,15,mid+1);
    pat.lineTo(16.1,mid+2.6);
    pat.quadraticCurveTo(10,mid+.3,6,6-bend*.26);
    pat.lineTo(7,7.8-bend*.26);
    pat.lineTo(0,5);
    pat.closePath();
    paint(g,pat,grad(g,0,1.4,25,mid,'#82513e','#573835','#3c2730','#211a24'),ink,1.5);
    g.save();
    g.clip(pat);
    const shadow=new Path2D();
    shadow.moveTo(6,1);
    shadow.bezierCurveTo(14,1-bend*.25,17,mid+2,30,end+1.3);
    shadow.lineTo(32,26);
    shadow.lineTo(2,20);
    shadow.closePath();
    paint(g,shadow,'#2117248f');
    const streak=new Path2D();
    streak.moveTo(4,-2);
    streak.bezierCurveTo(11,-.8-bend*.1,14,mid-3,21,mid-1.9);
    streak.quadraticCurveTo(15,mid-1.3,9,2-bend*.23);
    streak.lineTo(11,5-bend*.37);
    streak.closePath();
    paint(g,streak,'#b67d50ad');
    const edge=new Path2D();
    edge.moveTo(16,mid-2.6);
    edge.quadraticCurveTo(23,mid+.6,28,end+.4);
    paint(g,edge,null,'#dda96e9f',.8);
    scuff(g,12,mid*.42,4,1.9,.7-bend*.04);
    g.restore();
    g.restore();
  }

  function ribCage(g,p) {
    // Work along the spine. The two masses travel with the shoulder
    // and hip. Only the softer flank between them compresses in a stride.
    const [x,y]=p.chest, [u,v]=p.hip;
    const a=Math.atan2(v-y,u-x), length=hypot(u-x,v-y);
    const local=(X,Y)=>[(X-x)*cos(a)+(Y-y)*sin(a),(Y-y)*cos(a)-(X-x)*sin(a)];
    const {topX,topY,bottomX,bottomY}=neck(p);
    const [nx,ny]=local(topX,topY), [throat,chin]=local(bottomX,bottomY);
    const back=-16.6-.41*p.arch;
    const waist=length-12;
    const low=14.75-1.6*p.death;
    const outline=new Path2D();
    outline.moveTo(nx-3,ny+.4);
    outline.quadraticCurveTo(nx+1,ny,2,back);
    outline.lineTo(.1,back-1.6);
    outline.quadraticCurveTo(6,back-1.4,10,back+.3);
    outline.lineTo(8,back-1.5);
    outline.bezierCurveTo(14,back-1,waist-5,-11.6,waist,-11.4);
    outline.quadraticCurveTo(waist+4,-10.9,length-5,-11.75);
    outline.bezierCurveTo(length+5.8,-13.6,length+12.6,-6.8,length+11.1,1.9);
    outline.bezierCurveTo(length+10.2,9.3,length+3,11.8,length-3,10.2);
    outline.bezierCurveTo(length-10,8.5,waist+1.9,6.6,waist-2,7.55);
    outline.bezierCurveTo(waist-8,8.3,17,low+.4,5,low+.65);
    outline.quadraticCurveTo(-.5,low+.85,-6,low-1.45);
    outline.lineTo(-5.3,low+.28);
    outline.quadraticCurveTo(-10.2,low-1.95,-12,6);
    outline.lineTo(-12.4,7.8);
    outline.quadraticCurveTo(-13.5,5,throat,chin);
    outline.lineTo(throat-3,chin-1.3);
    outline.closePath();
    g.save();
    g.translate(x,y);
    g.rotate(a);
    paint(g,outline,grad(g,0,back,0,15,'#926d54','#574038','#392932','#573830','#211a26'),ink,1.55);
    g.save();
    g.clip(outline);
    ellipse(g,3,-.55,20,19,spot(g,3,-5,20,'#a47958','#725040','#52333b7a','#38222b00'));
    ellipse(g,15,0,15,15,spot(g,14,2,13,'#936347','#7a493561','#3d253100'));
    chestFur(g);
    g.translate(length,0);
    rumpFur(g);
    g.restore();
    const rim=new Path2D();
    rim.moveTo(nx+1,ny+.5);
    rim.quadraticCurveTo(nx+5,ny-.1,2,back+.72);
    rim.moveTo(5,back+.01);
    rim.lineTo(9,back+.77);
    rim.moveTo(10,back-.32);
    rim.bezierCurveTo(16,back+.16,waist-5,-10.7,waist-1,-10.77);
    rim.moveTo(length-7,-10.6);
    rim.quadraticCurveTo(length+4,-13.3,length+8.9,-5);
    paint(g,rim,null,'#edc18baf',.84);
    g.restore();
  }

  const chestFur=layer(g=>{
    // Dark saddle, soft lighter hackles and a broken edge of lamp light.
    paint(g,'M-15 -19 L15 -21 L29 -11 L36 -11 L33 -9 L36 -8 L26 -6.5 L23 -7.5 L25 -5 L21 -6.3 Q24 -3 24 -1.5 Q18 -7 12 -6 L15 -3 Q6 -10 1 -7 L3 -5 Q-2 -8 -9 -6Z',
      grad(g,0,-18,0,-4,'#745447','#483438','#261d29'));
    paint(g,'M-11 -17 Q-4 -18 3 -17 L2 -18 L8 -16 L6 -16 Q14 -15 20 -11 L14 -12 L16 -10 Q6 -13 1 -11 L3 -10 Q-6 -12 -11 -7Z',
      grad(g,-3,-18,-2,-9,'#ddb17f','#976747','#4d3430'));
    paint(g,'M-10 -15 Q-4 -17 1 -16 L-.5 -15 L7 -14.3 L2 -14 L4 -13 L-2 -14 L-.5 -13 L-8 -11 L-5 -14Z','#edc08a9c');
    paint(g,'M-7 -10 Q-4 -13 2 -12 L0 -11 L7 -11 L4 -10 L11 -8 L6 -8 L8 -6 Q2 -10 -4 -6 L-2 -8Z','#bf875561');
    paint(g,'M5 -14 L11 -13 L9 -14 Q14 -13 20 -9 L17 -9.5 L23 -6 Q15 -10 13 -9 L16 -7 Q10 -9 8 -12 L10 -11Z','#855d47');
    paint(g,'M-8 -12 L-5 -14 M2 -15 L6 -14.8 M7 -14 L9 -13.6 M11 -12.6 L15 -11.2 M6 -9.8 L10 -8 M16 -10.1 L19 -8.7',null,'#f1bc7d77',.6);
    // Folds project out of the side of the chest, with angled strokes
    // breaking the line between the rib cage and the belly.
    paint(g,'M-12 -6 Q-9 5 -2 6 L-4 3 Q.5 9 10 5 L8 8 L14 5 Q10 12 4 14 L-9 16 L-14 3Z',
      grad(g,-10,0,-2,14,'#5e3a34','#b67c53','#72432f','#39232a'));
    paint(g,'M-11 0 Q-8 6 -4 6 L-5 5 L1 9 Q-3 9 -5 8 L-3 11 Q-9 8 -11 0Z','#ce935d');
    paint(g,'M5 -5 Q13 -4 15 3 Q12 1 11 1 L13 3 Q10 7 5 9 L8 4 Q10 1 5 -5 M12 -7 Q19 -5 18.5 2 L17 0 L17 4 Q17 -3 12 -7 M17 -7 Q23 -5 21 2 Q20 -4 17 -7Z','#251822ab');
    paint(g,'M7 -6 Q15 -4 14.8 2 M14 -6 Q19 -4 18.5 .4 M19 -6 Q22 -4 21.7 -.6',null,'#d7985d69',.8);
    paint(g,'M12 7 Q18 6 22 3 L22 4 L30 2 L27 4 Q22 4 16 8 L18 6Z','#cf8c5899');
    paint(g,'M1 14 Q11 13 14 9 L13 11 L21 6 L19 8 L27 5 Q15 15 7 15Z','#231922ad');
    scuff(g,3,-13,7,2.4,.08);
    scuff(g,15,-3,6,6,.83);
    scuff(g,0,6,10,4,.9);
  },-18,-23,57,43);
  const rumpFur=layer(g=>{
    ellipse(g,0,-.8,11.9,12.1,spot(g,2,-6.8,16,'#a27859','#6a4b41','#4b3034','#2e1b2900'));
    paint(g,'M-10 -10 Q4 -14 10 -4 Q5 -8 -2 -5 L1 -7 Q-5 -7 -8 -3 L-7 -6 L-14 -5Z','#b37e5373');
    paint(g,'M-6 -11 Q1 -13 6 -8 Q2 -10 -2 -9 L-1 -10 L-8 -7Z','#ebbe847d');
    // Ragged wound with a dark recess and a narrow, uneven light edge.
    paint(g,'M-21 -10 L-17 -9 L-18 -7 L-14 -7 L-14 -9 L-9 -9 L-4 -11 L-5 -8 L-9 -6 L-11 -1 L-12 -3 L-14 -1 L-14 4 L-16 .5 L-15 -4 L-18 -5Z','#602125');
    paint(g,'M-19 -9 Q-14 -6 -6 -10 L-10 -7 L-13 -2 L-15 -5 L-17 -5Z','#260e15',ink,.65);
    paint(g,'M-19 -9 L-17 -6 L-16 -6.4 L-17 -8 M-14 -7 L-13 -3 L-12.4 -4.6 L-12.5 -6.9Z','#dda277');
    paint(g,'M-20 -9 L-18 -9 M-10 -9 L-7 -10.2 M-15 -4 L-13 -2 M-19 .2 L-18 1.6',null,'#c55936',.68);
    paint(g,'M-17 1 L-18 6 L-16 3 L-15 0 L-16 2 M-20 -2 L-19 2 L-23 5 L-20 1 L-21 0Z','#5d1b20');
    scuff(g,-15,-5,7,5.5,-.35,true);
    scuff(g,4,-3,5,6,.84);
  },-25,-16,41,33);

  function metalTail(g,p) {
    const [x,y] = p.hip;
    g.save();
    g.translate(x+5,y-5);
    g.rotate(-p.tail);
    const fur = grad(g,0,-6,0,9,'#88855b','#4f543a','#2b1f26','#170f1b');
    paint(g,'M1 4 Q10 7 19 1 L27 4 Q23 10 11 11 L0 9Z',fur,ink,1.3);
    paint(g,'M12 5 L14 10 M19 2 L21 7',null,ink,1.05);
    paint(g,'M19 1 L29 -1 L24 4 L20 5Z','#8a9fa2',ink,.9);
    g.restore();
  }

  function chassis(g,p) {
    const [x,y] = p.chest, [u,v] = p.hip, [a,b] = p.head;
    // The sloping neck, shoulder, tucked belly and haunch share one outline.
    // The back flexes between the two load-bearing points without resizing.
    const top = min(y-14, v-10) - p.arch;
    const c = new Path2D();
    c.moveTo(a-3,b+1);
    c.lineTo(a+4,b-8);
    c.quadraticCurveTo(x-7,top-3,x+2,top-1.6);
    c.bezierCurveTo(x+23,top-.6,u-12,v-10.7,u-4,v-11.2);
    c.bezierCurveTo(u+7,v-13.5,u+13,v-6.8,u+10.9,v+2.7);
    c.bezierCurveTo(u+9.1,v+10,u+1,v+11,u-6,v+7.8);
    c.bezierCurveTo(u-13,v+4,u-14,v+5,x+15,y+10.1);
    c.bezierCurveTo(x+9,y+15,x+1,y+15.35,x-5,y+12.3);
    c.quadraticCurveTo(x-15,y+1,a-3,b+1);
    c.closePath();
    const base=grad(g,x,top,x+2,y+14,'#b3af79','#676c44','#424731','#1b2226');
    paint(g,c,base,ink,1.56);
    g.save();
    g.clip(c);
    // Keep the rib cage lighter than the abdomen even at phone size.
    g.translate(x,y);
    ellipse(g,0,1,16,16,spot(g,-3,-5,18,'#aab072','#898b58','#492c2600'));
    paint(g,'M-9 -10 Q-6 -15 4 -14 L13 -13 L15 -7 L12 8 L5 13 L-9 10Z','#494e34',ink,1.2);
    paint(g,'M-8 -9 L-1 -12 L9 -11 L12 -8 L10 -3 L-8 -1Z','#8f955e',ink,.92);
    paint(g,'M-5 -9 L7 -10 L9 -8 L-5 -7Z','#c9ce88');
    paint(g,'M12 -10 L21 -9 L19 2 L14 8 L11 8 M17 -9 L15 4',null,ink,1.5);
    paint(g,'M-5 -12 L7 -12 M13 -8 L19 -7',null,'#e1ca8c',.84);
    paint(g,'M-3 -8 L-1 -8 L1 -7 L-3 -7 L-4 -5 M5 -9 L7 -9 L6.5 -8 M14 -6 L15 -5 L13 -5Z','#e7d5a39c');
    paint(g,'M4 -7 L7 -7 M2 -5 L6 -5 M18 -5 L17.5 -2',null,'#39362fcc',.64);
    for (const [px,py] of [[-5,-9],[9,-7],[14,-6],[19,-5]]) {
      ellipse(g,px,py,.82,.8,'#251f25');
      ellipse(g,px-.12,py-.2,.46,.39,'#e2cb8a');
    }
    g.translate(u-x,v-y);
    paint(g,'M-11 -7 L-6 -12 L4 -11 L10 -5 L7 3 L-6 7 L-10 2Z','#696f43',ink,1.24);
    paint(g,'M-8 -6 L-4 -9 L4 -8 M-8 -4 L-5 -7',null,'#d3c587',1.04);
    paint(g,'M-5 -6 L3 -6 L2 -4 L-6 -4Z','#92f6ef');
    g.restore();
    const edge = new Path2D();
    edge.moveTo(a+5,b-7);edge.quadraticCurveTo(x-5,top-1.85,x+2,top-.82);
    edge.moveTo(x+16,top+1.4);edge.bezierCurveTo(x+21,top,u-11,v-9.8,u-4,v-10.4);
    edge.moveTo(u+1,v-10.5);edge.quadraticCurveTo(u+7,v-10,u+9,v-5);
    paint(g,edge,null,'#d6ce91',1.06);
  }

  // The collar uses the same nape and throat points as the coat. It
  // follows the neck while the head tilts independently during a bite.
  function neck(p) {
    const [a,b] = p.head;
    const rise = p.chest[1]-b-9;
    return { topX:a+9.7+(p.chest[0]-a-17)*.13,
      topY:b-10.7+rise*.16, bottomX:a+3.45, bottomY:b+11.3+rise*.13 };
  }
  function strap(g,p) {
    const {topX:x,topY:y,bottomX:u,bottomY:v} = neck(p);
    g.save();
    g.translate((x+u)*.5,(y+v)*.5);
    g.rotate(Math.atan2(x-u,v-y));
    g.scale(1,hypot(u-x,v-y)/23);
    strapArt(g);
    g.restore();
  }
  const strapArt=layer(g=>{
    paint(g,'M-2 -10 Q4 -8 3 12 L.5 12 Q6 11 6 3 Q7 -6 3 -10Z','#150f19ad');
    paint(g,'M-3.4 -11.2 Q-1 -13 2.8 -12.3 C6.5 -6 6.4 6 3.2 12.1 Q-.5 13.3 -3.4 11.6 C-.6 6 -.4 -6 -3.4 -11.2Z',
      grad(g,-.1,-13,.8,13,'#b89979','#57454a','#302533','#452936','#261a23','#15101a'),ink,1.55);
    paint(g,'M2.4 -11.3 C5.7 -5 5.1 6 2.4 11.5',null,'#ad684a',.6);
    paint(g,'M-1 -11.7 Q2 -1 -.8 10.7',null,'#0e111b',.85);
    paint(g,'M-1 -11.3 L2 -11.7 L3 -9.8 L1.7 -10.6 L-.7 -10.5Z M3.1 -4.8 L4 -3.7 L2.8 -3.3Z','#ffde987d');
    for (const sign of [-1,1]) {
      const t=sign*3.86;
      ellipse(g,2.36,t,.92,.89,ink);
      ellipse(g,2.38,t-.2,.59,.56,'#ac7655');
      ellipse(g,2.23,t-.38,.35,.32,'#f1d491');
    }
    for (let i=-1;i<2;i++) {
      g.save();
      g.translate(i ? 1.65:2.9,i*7.9);
      g.rotate(i*.69);
      ellipse(g,0,.4,1.92,2.28,'#170f1b');
      paint(g,'M-1 -1.6 Q.1 -2.6 1.3 -1.6 L5.25 -.1 L.1 1.84 Q-1.6 1.4 -1 -1.6Z',
        grad(g,0,-1.7,.3,1.65,'#efddba','#938d90','#574c5b','#332633'),ink,.95);
      paint(g,'M-.4 -1.24 L.4 -1.68 L4.5 -.2 L1 -.54 L-.4 -.26Z','#fff2c3');
      paint(g,'M.1 .53 L3.7 .04 L-.02 1.4Z','#342737');
      g.restore();
    }
  },-7,-17,18,34);

  function lightBand(g) {
    g.save();
    g.translate(7, 2.5);
    g.rotate(.4);
    paint(g,'M-2 -12 L4 -11 C6 -4 5 7 3 12 L-3 13 C-1 6 0 -7 -2 -12Z',
      grad(g,0,-12,0,13,'#a49d97','#48404b','#211926','#372533'),ink,1.3);
    paint(g,'M3 -10 Q6 2 2 11',null,'#8aa5a4',.9);
    for(const y of [-7,0,7]) {
      g.save();g.translate(y===0?2.45:1.55,y);
      paint(g,'M-1 -2 L1 -2 L1 2 L-1 2Z','#67ebf1',ink,.8);
      g.restore();
    }
    g.restore();
  }

  function steelJaw(g,p) {
    g.save();
    g.translate(-3,4);
    const depth = 14 * sin(p.jaw);
    const throat = new Path2D();
    throat.moveTo(-2,-4);
    throat.lineTo(-14,-3);
    throat.lineTo(-14*cos(p.jaw)+1, depth+3);
    throat.quadraticCurveTo(-8, 6+depth, 2, 1);
    throat.closePath();
    paint(g,throat,'#202330',ink,.8);
    g.rotate(-p.jaw);
    paint(g,'M3 1 Q1 7 -5 7 L-14 6 Q-18 6 -18 2 L-11 .2 L-3 -2Z',
      '#717b80',ink,1.26);
    paint(g,'M-17 2 L-15 -1 L-14 1 L-12 -1 L-11 1 L-9 -3 L-7 .5 L-5 -2 L-4 1 L-2 -1 L0 2Z',
      '#bac6c7',ink,.72);
    paint(g,'M-16 3 Q-9 5 -4 3',null,'#384051',1.03);
    g.restore();
  }

  // Face details are inked at five times the pose scale. The gums belong
  // to their respective jaws, and the throat spans the opening between them.
  function lowerMuzzle(g) {
    paint(g,'M7 -17 Q18 -7 12 12 C5 32 -10 39 -33 36 Q-54 32 -79 33 C-101 34 -113 31 -111 12 L-105 4 L-70 4 Q-37 -2 -22 -12Z',
      grad(g,0,-13,0,37,'#1b1520','#2c1a21','#804633','#523133','#2b1f26'),ink,5.4);
    paint(g,'M-108 6 Q-92 -1 -70 2 Q-32 4 -14 -16 Q-6 -15 -3 -12 Q-20 13 -46 13 L-91 15 Q-111 17 -108 6Z',
      grad(g,0,0,0,14,'#5c151b','#b14b3d','#642024'),ink,3.8);
    paint(g,'M-105 10 Q-107 2 -102 -3 Q-94 1 -96 9 M-94 9 Q-94 0 -89 -3 Q-83 -1 -83 10 M-80 10 Q-83 -4 -75 -9 Q-69 1 -69 8 M-60 8 Q-58 1 -54 -1 L-47 8 M-45 8 Q-44 -5 -36 -6 L-31 6 M-31 5 Q-29 -6 -24 -8 L-18 0',
      grad(g,-89,-8,-88,11,'#fff6ca','#e9cfa2','#9e7052'),ink,3.5);
    paint(g,'M-77 -6 L-79 4 L-77 6 L-75 0 M-104 1 L-101 6 L-103 6 M-41 -1 L-42 5 L-39 2Z','#fff2c6');
    paint(g,'M-109 16 Q-96 12 -82 16 Q-62 19 -46 15 C-28 11 -22 5 -12 3 Q-22 20 -38 22 L-35 26 Q-54 19 -82 24 Q-97 27 -109 16Z','#321923');
    paint(g,'M-107 18 Q-93 26 -68 21 Q-50 19 -41 24 Q-58 21 -73 27 Q-100 31 -107 18Z','#a67456');
    paint(g,'M-105 20 Q-99 24 -90 23 M-78 24 L-70 23 M-34 25 L-29 22',null,'#d0996788',2.4);
    paint(g,'M-96 11 Q-95 4 -92 11 L-89 16 L-93 13 M-58 5 L-53 9 L-53 20 L-59 13 L-62 15Z','#651923');
    ellipse(g,-91,20,1.3,1.6,'#28141c');
    ellipse(g,-85,21,2.1,1.2,'#28141c');
  }

  function snarl(g,p) {
    const a = p.jaw;
    g.save();
    g.translate(0,22);
    const roof = new Path2D();
    // Only the cheek joins the two jaws. Leave open air between the
    // incisors as they separate, all the way to the front of the tongue.
    const inset = min(1,max(0,(a-.04)*3.9));
    const corner = 101-64*inset*inset*(3-2*inset);
    roof.moveTo(-corner,-13);
    roof.bezierCurveTo(-44,-25,-29,-29,-2,-21);
    roof.lineTo(13,15);
    roof.lineTo(-corner*cos(a)+6,corner*sin(a)+10);
    roof.quadraticCurveTo(-corner*.58,corner*sin(a)*.5,-corner,-13);
    roof.closePath();
    paint(g,roof,grad(g,-48,-16,-41,50,'#351017','#160d16','#4a131c'),ink,3);
    g.rotate(-a);
    if (a>.055) {
      paint(g,'M-79 7 Q-64 -4 -28 -10 Q-20 -6 -20 1 Q-42 9 -79 7Z','#842025',ink,2.4);
      paint(g,'M-66 3 Q-51 -3 -43 -3 L-56 2Z','#be5645');
    }
    chinArt(g);
    g.restore();
  }

  function bentEar(g) {
    paint(g,'M-20 15 C-24 -17 -7 -41 19 -43 Q44 -46 54 -38 Q43 -35 40 -27 L34 -29 L36 -23 C30 -2 28 11 5 18Z',
      grad(g,-6,-37,6,16,'#a18270','#735342','#39252c','#382a2d'),ink,5.4);
    paint(g,'M-12 5 Q-12 -22 11 -27 Q30 -32 39 -36 Q27 -19 25 -6 Q23 8 -1 12Z','#28151b','#1b1017',2);
    paint(g,'M-7 6 Q-7 -16 11 -23 L26 -28 Q18 -20 16 -9 L22 -13 Q18 -3 13 3 L14 -3 Q10 2 3 6 L6 -9Z',
      grad(g,-7,-25,6,1,'#994839','#641d23','#391720'));
    paint(g,'M-16 -11 Q-10 -38 21 -39 Q36 -42 47 -38 Q9 -35 -5 -20 L-4 -26Z','#c6a188');
    paint(g,'M-12 -22 Q0 -42 26 -39',null,'#ead2a7',2.5);
    paint(g,'M-18 10 L-11 -7 L-10 2 L-5 -3 L-9 10 L3 7 L-4 16 L-16 21Z','#493338');
    paint(g,'M28 -9 L34 -13 L29 -7 L32 -8 L23 4 M-16 -5 L-11 -12 L-12 -6Z','#171420');
  }

  function skull(g) {
    // Broad forehead and masseter. The snout projects past the far eye,
    // leaving a narrow sliver of it visible in three-quarter profile.
    paint(g,'M-86 -24 Q-87 -42 -74 -50 Q-63 -65 -41 -67 C-15 -76 16 -63 29 -41 L33 -46 Q41 -33 39 -21 L44 -26 L42 -6 L47 -9 L43 9 Q39 29 24 37 L25 31 Q18 53 -10 57 L-5 50 Q-14 54 -22 51 C-11 38 -21 19 -38 17 L-72 18 L-89 9Z',
      grad(g,-32,-67,6,48,'#a77b5d','#604139','#422832','#5b3c37','#372730','#251b22'),ink,6);
    paint(g,'M-68 -53 Q-32 -80 2 -59 L-7 -59 Q9 -56 17 -45 L7 -49 L10 -42 L-7 -46 Q-33 -52 -55 -31Z',
      grad(g,-47,-65,-29,-32,'#d6a377','#926446','#592e27'));
    paint(g,'M-65 -53 Q-41 -71 -17 -63 L-32 -62 L-21 -60 Q-40 -62 -57 -52 L-51 -53 L-62 -45Z','#e7ba8a');
    paint(g,'M-55 -53 Q-41 -60 -28 -55 M-43 -59 L-37 -59 M-3 -58 L2 -55',null,'#e5af79b5',2);
    paint(g,'M-54 -49 C-32 -64 -10 -57 0 -38 Q7 -29 18 -24 L6 -22 Q18 -13 26 -14 L19 -7 Q5 -8 -5 1 L-3 -7 L-25 13 L-42 2 L-60 -25Z','#311e23');
    paint(g,'M-1 -27 Q9 -18 25 -16 L14 -18 L23 -10 Q5 -12 -3 -5 M-53 -41 Q-57 -29 -48 -25 L-59 -23Z','#1b1019');
    paint(g,'M-24 -1 Q-9 -18 7 -13 L3 -9 L21 -15 L13 -5 L23 -8 L17 1 L25 -2 Q18 15 9 23 L13 13 Q2 23 -6 21Z',
      grad(g,-8,-12,7,23,'#785040','#a06243','#704130','#452a29'));
    paint(g,'M-20 3 Q-11 -9 5 -10 L0 -5 L12 -8 L2 0 L6 -1 L-10 13 L-12 5 L-20 6Z','#c182519d');
    paint(g,'M-12 6 Q1 0 2 -3 L-4 5 L1 5 L-10 11 M6 13 L16 4 L10 12 L11 8Z','#ebb57677');
    paint(g,'M-18 15 Q-2 17 10 5 L6 18 Q22 7 28 -3 L25 8 L34 3 Q22 34 8 38 L12 30 L-1 44 L0 37 L-17 48Z','#281c25');
    paint(g,'M4 28 L9 17 L8 23 L17 16 L12 26 L14 25 L6 31 M21 -11 L36 -20 L27 -10 L30 -10 L21 -2Z','#92614980');
    paint(g,'M-11 -11 Q1 -12 11 -31 L6 -13 L-1 -8 L2 -9 L-7 -1 L-8 -5 L-13 -2 M14 0 L6 10 L9 3 L0 9Z','#5d1b20');
    paint(g,'M-9 -9 L3 -17 M-11 -2 L-3 -7 M9 5 L13 1',null,'#b5422d',1.8);
  }

  function sockets(g,dead) {
    // Socket, lower lid and brow stay in place when the eyes close.
    paint(g,'M-83 -18 Q-89 -38 -81 -44 C-68 -52 -57 -36 -55 -20 L-55 -14 L-75 -11Z','#421b21',ink,4.2);
    paint(g,'M-62 -23 Q-39 -54 -22 -42 C-8 -35 -14 -6 -37 -5 Q-55 -4 -62 -23Z',
      grad(g,-16,-43,-34,-6,'#160d17','#490d19','#6a261e'),ink,4.7);
    if (!dead) {
      ellipse(g,-74,-22,7,10,'#ee3313',-.38);
      ellipse(g,-72,-23,4,8,'#ffc125',-.38);
      ellipse(g,-41,-24,36,32,spot(g,-41,-24,34,'#f91c00c9','#f91c005d','#fe310000'));
      paint(g,'M-58 -23 Q-41 -45 -26 -39 C-14 -26 -23 -9 -39 -9 Q-52 -9 -58 -23Z',
        spot(g,-41,-25,19,'#fff484','#ffbb1a','#fb3511','#a11b0d'),'#6a0d11',3);
      ellipse(g,-42.6,-22.2,9.3,9.6,'#ffec5a');
      ellipse(g,-46,-22,5.1,6.6,'#fffeac');
      ellipse(g,-39,-29,3.8,3.8,'#fff5b3');
      paint(g,'M-30 -36 Q-19 -34 -24 -22',null,'#ff931d',1.8);
    } else {
      paint(g,'M-59 -23 Q-40 -35 -20 -27 Q-26 -13 -50 -15Z','#382324');
      paint(g,'M-57 -21 Q-34 -12 -20 -29 M-80 -23 L-69 -20',null,ink,5.7);
    }
    paint(g,'M-84 -39 Q-79 -59 -66 -48 L-57 -29 L-61 -19 Q-72 -37 -84 -39Z',
      grad(g,-70,-52,-68,-25,'#b37750','#6e3627','#391e22'),ink,4);
    paint(g,'M-81 -41 Q-78 -50 -71 -46 M-71 -43 L-66 -38',null,'#e5a56a',2.4);
    paint(g,'M-63 -27 Q-48 -55 -31 -54 Q-10 -56 -6 -39 Q-22 -46 -37 -36 Q-47 -27 -59 -22 L-65 -21Z',
      grad(g,-48,-55,-37,-21,'#be8156','#7f3826','#552424','#27181d'),ink,3.9);
    paint(g,'M-59 -30 Q-37 -63 -17 -45 L-29 -48 L-25 -45 Q-41 -47 -52 -31 L-50 -37Z','#df9760');
    paint(g,'M-43 -46 Q-33 -54 -23 -49',null,'#ffd092',2.4);
    paint(g,'M-48 -5 Q-37 -2 -23 -11 Q-31 0 -45 0 M-25 -12 L-12 -20 L-18 -14 L-10 -17 L-22 -8Z','#180f16');
    paint(g,'M-42 -4 L-35 -4 M-28 -7 L-22 -11',null,'#bf6745',1.9);
  }

  function upperMuzzle(g) {
    paint(g,'M-109 19 Q-94 26 -68 18 Q-41 0 -26 2 Q-6 7 -8 34 L-14 40 Q-18 17 -38 16 L-79 32 L-103 29Z',
      grad(g,-42,6,-34,37,'#46131b','#a1352c','#59151d'),ink,4);
    // Stagger the two largest canines so they pass each other on closure.
    paint(g,'M-108 19 Q-105 34 -100 32 L-96 21 L-91 22 Q-88 34 -83 33 L-79 23 M-77 21 Q-76 31 -71 32 L-67 19 M-51 13 Q-49 27 -43 26 L-37 11 M-36 11 Q-34 25 -27 25 Q-25 16 -28 10',
      grad(g,-64,10,-61,34,'#ae7757','#eccb97','#fff1b1'),ink,3.6);
    paint(g,'M-67 17 Q-58 12 -52 14 Q-55 27 -51 39 Q-63 37 -67 17Z',
      grad(g,-60,14,-53,37,'#b4784c','#ffe5ae','#f5d399'),ink,4.1);
    paint(g,'M-63 18 L-59 17 Q-58 31 -54 34 Q-61 27 -63 18 M-48 14 L-44 20 L-45 16Z','#fff6cf');
    paint(g,'M-110 21 Q-119 9 -114 -4 C-109 -16 -99 -18 -88 -19 L-77 -19 Q-69 -25 -60 -23 L-62 -30 Q-52 -28 -47 -17 Q-40 -9 -30 -6 Q-9 -5 -8 21 L-12 16 L-9 30 L-16 21 Q-18 6 -29 5 C-47 4 -51 18 -70 21 Q-91 28 -110 21Z',
      grad(g,-74,-24,-71,24,'#684338','#c18657','#925434','#613529'),ink,4.7);
    paint(g,'M-101 -7 Q-93 -21 -78 -14 L-76 -16 Q-65 -14 -60 0 L-69 -4 L-68 -2 L-86 7 L-92 7Z',
      grad(g,-83,-15,-84,7,'#e4a96f','#935838','#693723'));
    paint(g,'M-97 11 Q-78 -4 -57 0 Q-44 5 -51 9 L-67 15 L-79 16 L-86 19 L-98 17Z',
      grad(g,-72,-1,-74,19,'#bf8453','#d59a68','#86422c'));
    paint(g,'M-63 -20 Q-49 -1 -26 -4 Q-14 -3 -12 12 Q-20 -2 -37 1 Q-56 4 -63 -20Z','#673326');
    paint(g,'M-98 -12 Q-87 -20 -77 -13 Q-68 -12 -64 -5 M-76 -16 Q-68 -23 -58 -10 M-60 -23 Q-54 -12 -46 -9',null,'#49241f',3.3);
    paint(g,'M-95 -13 Q-84 -18 -78 -12 M-71 -16 Q-64 -18 -58 -9 M-51 -6 L-42 -3 M-29 1 Q-18 0 -16 8',null,'#f9b979b5',2.3);
    paint(g,'M-114 9 Q-124 -2 -115 -11 Q-102 -21 -85 -9 Q-81 0 -91 6 L-101 15 L-108 14Z',
      grad(g,-101,-15,-99,13,'#665558','#362a34','#17121c','#0c0a10'),ink,4.2);
    paint(g,'M-116 -1 C-108 -5 -108 0 -109 7 L-115 3 M-100 5 Q-106 -4 -95 -4 Q-86 -1 -99 6Z','#090910');
    paint(g,'M-115 -7 Q-106 -17 -90 -9 Q-102 -11 -107 -5 L-111 -7Z','#bba696');
    paint(g,'M-115 -7 L-111 -9 M-105 -10 L-100 -11 M-91 3 L-95 6',null,'#e0cabe',1.7);
    paint(g,'M-106 10 Q-100 15 -102 22 L-107 22Z M-95 22 L-87 20 L-91 24Z','#1e111a');
    for (const [x,y,r] of [[-90,11,1.9],[-82,6,1.7],[-78,14,2],[-68,8,2],[-71,3,1.2],[-57,5,1.45],[-86,16,1.15]]) {
      ellipse(g,x,y,r,r*.79,'#291619',-.4);
    }
    paint(g,'M-81 21 L-78 24 L-79 27 L-84 23 M-36 9 L-32 5 L-30 11 L-27 9 L-25 14 L-31 13Z','#7e201f');
  }

  const chinArt = layer(lowerMuzzle, -116,-24,138,68,1);
  const skullArt = layer(skull, -96,-77,151,143,1);
  const earArt = layer(bentEar, -26,-50,89,80,1);
  const farEar = layer(g => {
    paint(g,'M-13 12 Q-18 -3 -34 -11 Q-17 -33 1 -21 L15 5Z',
      grad(g,0,-23,0,9,'#b58d71','#573735','#2a1e27'),ink,5);
    paint(g,'M-29 -11 Q-16 -23 -8 -20 L-17 -13 L-12 -7Z','#271923');
    paint(g,'M-27 -14 Q-15 -25 -6 -19',null,'#cd9c79',2.3);
  },-40,-31,62,52,1);
  const masks = [false,true].map(dead => layer(g => {
    sockets(g,dead);
    upperMuzzle(g);
  },-126,-63,127,111,1));

  function face(g,p) {
    g.save();
    g.scale(.2,.2);
    g.save();
    g.translate(-43,-58);
    g.rotate(p.ears*.74);
    farEar(g);
    g.restore();
    snarl(g,p);
    skullArt(g);
    g.save();
    g.translate(0,-52);
    g.rotate(p.ears*.84);
    earArt(g);
    g.restore();
    masks[p.death>=.42 ? 1 : 0](g);
    g.restore();
  }

  function helmet(g,p) {
    steelJaw(g,p);
    paint(g,'M-12 -4 L-13 -11 L-4 -9 L2 -16 L4 -8 L7 -3 L4 6 L0 9 L-8 7 L-13 1Z',
      grad(g,0,-11,0,8,'#b4b17a','#737742','#353d35'),ink,1.34);
    paint(g,'M-12 -5 L-16 -8 L-16 -4 L-12 -.4 L-5 2 L0 -1 L-2 -6Z','#30313c',ink,1.03);
    paint(g,'M-14.8 -6 L-4 -5 L-2 -2 L-5 0 L-14 -2Z','#00cddc');
    paint(g,'M-14.8 -6 L-4 -5 L-4.8 -3.7 L-12 -4.1Z','#b9ffff');
    ellipse(g,-9,-3,10,6,spot(g,-9,-3,9,'#09faff66','#15fff700'));
    paint(g,'M-21 -1 L-12 -2 L-5 3 L-9 4.6 L-12 3.2 L-15 4.5 L-21 3Z',
      grad(g,0,-1,0,5,'#e4f0e2','#8f9c9b','#3e4852'),ink,1.16);
    paint(g,'M-22 -.7 L-18 -.7 L-18.5 2.6 L-21 3Z M-15 .1 L-14.4 .3 L-14 2 L-15 2Z','#232532');
    paint(g,'M-4 1 L1 -5 L4 -3 L1 4 L-4 6Z','#818552',ink,1.12);
    paint(g,'M-11 -9 L-4 -8 L1 -13',null,'#f3d48c',1);
    paint(g,'M-10 -8 L-8 -8 L-9 -7 M1 -9 L2 -6 L.6 -7 M-3 3 L1 .4 L-.4 3Z','#dae2b3ae');
    paint(g,'M-12 -5 L-9 -5 L-12 -2 M-9 -2 L-7 -4.5 L-6 -4Z','#e9ffff93');
    ellipse(g,1,-1.9,1.35,1.35,ink);
    ellipse(g,.88,-2.1,.75,.73,'#bcc7b8');
    ellipse(g,-9.6,2.1,.57,.6,'#392b2c');
  }

  function draw(g,p,ally) {
    g.save();
    g.lineJoin = 'round';
    g.lineCap = 'round';
    if (ally) metalTail(g,p); else brushTail(g,p);
    leg(g,p.legs[0],ally);
    leg(g,p.legs[1],ally);
    if (ally) chassis(g,p); else ribCage(g,p);
    leg(g,p.legs[2],ally);
    leg(g,p.legs[3],ally);
    if (!ally) strap(g,p);
    g.translate(p.head[0],p.head[1]);
    g.rotate(p.head[2]);
    if (ally) {
      lightBand(g);
      helmet(g,p);
    } else face(g,p);
    g.restore();
  }

  // One pooled plane, with the same drawing and world transform in the
  // WebGL and Canvas stages. A settled body doesn't need another upload.
  const width = 160, height = 100, left = 84, top = 91;
  function surface() {
    const T = global.THREE;
    const d = global.__IS_MOBILE_DEVICE__ ? 2 : 2.5;
    const canvas = document.createElement('canvas');
    canvas.width = width*d;
    canvas.height = height*d;
    // A live pose is handed straight to the renderer. Asking for frequent
    // pixel reads forces software raster and a blocking upload per animal.
    const ctx = canvas.getContext('2d');
    const texture = new T.CanvasTexture(canvas);
    texture.encoding = T.sRGBEncoding;
    texture.magFilter = T.LinearFilter;
    const mip = !!global.SpineWebGL.renderer?.capabilities?.isWebGL2;
    texture.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter;
    texture.generateMipmaps = mip;
    const geo = new T.PlaneGeometry(width, height);
    geo.translate(width/2-left, top-height/2, 0);
    const root = new T.Mesh(geo, global.Walker2D.paintedMaterial(texture));
    root.frustumCulled = false;
    return { root, texture, ctx, d };
  }
  function queue(puppets, sp, o, ally = false) {
    const rec = puppets._acquire(ally ? 'canine_companion' : 'canine_hound', surface);
    if (!rec) return;
    const {root, texture, ctx:g, d} = rec;
    const settled = o.useWhite ? null : o.settledBody;
    if (!settled || rec.settled !== settled) {
      const pose = motion.sample(o, ally);
      if (o.actor) o.actor._paintedPose = pose;
      g.setTransform(d,0,0,d,d*left,d*top);
      g.clearRect(-left,-top,width,height);
      draw(g,pose,ally);
      if (o.useWhite) {
        g.save();
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = 'rgba(255,215,164,.27)';
        g.fillRect(-left,-top,width,height);
        g.restore();
      }
      texture.needsUpdate = true;
      rec.settled = settled;
    }
    const scale = ally ? motion.companionScale : o.actor?.railJump?.scale || o.actor?.roadScale || o.fallen?.roadScale || 1;
    root.userData.floorOffset=o.actor?.floorOffset||o.fallen?.floorOffset||0;
    root.scale.set((o.flipX || 1) * scale,scale,1);
    root.position.set(o.x-(sp._cameraX||0),sp.viewH-o.y-(o.riseFrac||0)*70,0);
    root.rotation.z = -(o.launchRot || 0);
    root.renderOrder = (o.zOrder !== undefined ? 100+o.zOrder : 120+(++sp._drawSeq))*30+9;
  }
  global.Canine2D = {queue, draw, stride:motion.stride, companionStride:motion.stride*motion.companionScale};
})(window);
