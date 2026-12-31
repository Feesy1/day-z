// Local drawing helpers and attachment order for the 2D rig. A limb
// gets one continuous skin, and a sleeve, shoe or pad can obscure it.
(function(global){
  'use strict';
  const M=global.DayZMotion;
  const {min,max,sin,cos,PI,hypot}=Math;
  const ink='#150d20';
  const schemes={
    runner:['#ffe984','#ffba61','#ea8446','#ba5031','#81352b','#49202c'],
    grape:['#ffac49','#756289','#45335c','#302347','#231732','#110f23'],
    indigo:['#ffa553','#685784','#382548','#2b1d3d','#1b132e','#100a1c'],
    red:['#ffb955','#ff4735','#df1721','#b60b1b','#8b0d1f','#510c20'],
    denim:['#ffdd72','#8c8eb5','#515884','#31345c','#222344','#17172f']
  };
  function path(c,d,fill,w=0,stroke=ink){
    const p=typeof d==='string'?new global.Path2D(d):d;
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(w>0){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p);}
    return p;
  }
  function poly(c,fill,...coords){
    c.fillStyle=fill;c.beginPath();c.moveTo(coords[0],coords[1]);
    for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
    c.closePath();c.fill();
  }
  function oval(c,x,y,rx,ry,col,l=0,stroke=ink){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);
    if(col){c.fillStyle=col;c.fill();}
    if(l){c.lineWidth=l;c.strokeStyle=stroke;c.stroke();}
  }
  // Coordinates use one unit per percent of the standing height. The art
  // is stored upright in the atlas. Rotation stays with the skeleton.
  function tile(r,id,parent,dir,l,t,h,b,draw,res=7){
    const w=Math.ceil((h-l)*res),v=Math.ceil((b-t)*res);
    r.pieces[id]={w,h:v,x0:l,y0:t,x1:h,y1:b,draw(c){
      c.scale(100/(h-l),100/(b-t));c.translate(-(h+l)*.5,-(b+t)*.5);
      draw(c);
    }};
    r.skin.angle[id]=dir;r.skin.pivots[id]=parent;r.skin.drivers[id]=parent;
  }
  function edge(dir,samples){
    const q=[],c=cos(dir),s=sin(dir);
    for(const [x,y,a,b] of samples)for(let k=0;k<16;k++){
      const u=x+a*cos(k*PI/8),v=y+(b||a)*sin(k*PI/8);
      q.push(u*c-v*s,u*s+v*c);
    }
    return q;
  }
  function blend(c,x1,y1,x2,y2,stops){
    const g=c.createLinearGradient(x1,y1,x2,y2);
    for(const [k,col] of stops)g.addColorStop(k,col);
    return g;
  }
  function drape(f){
    const p=f.p,r=f.rig;
    if(r.skin.strand){
      // A hanging chain is attached at one end. Successive links lag
      // the chest in alternating directions without scaling the metal.
      const moving=(f.drive||0)*sin(((f.phase||0)-.038)*M.TAU);
      const u=f.u||0;
      const weight=f.action?M.pulse(u,.25,.505,.673)-.72*M.pulse(u,.598,.783,.98):0;
      const rest=p.chest.a+.18970864;
      let base=p.chest;
      for(let j=0;j<r.skin.strand.length;j++){
        const s=r.skin.strand[j],t=j/(r.skin.strand.length-1);
        const turn=.048*moving*cos(t*3.47)+weight*(.11*cos(t*3.06)+.049);
        base=M.offset(p[s.id],base,s.x,s.y,rest+turn);
      }
    }
    if(r.skin.plates)for(const link of r.skin.plates){
      const bone=p[link.parent],turn=p.chest.a;
      M.write(p[link.id],bone.x,bone.y,turn+sin(bone.a-turn)*link.bias);
    }
    for(const b of r.skin.cuffs){
      const v=p[b.lower],w=p[b.ankle],a=v.a+b.va;
      const ang=a+M.delta(w.a-a)*b.bias;
      const shaft=r.base[b.ankle].shaft||0;
      const len=f.gait?.depth?hypot(v.x-w.x,v.y-w.y):r.base[b.ankle].len;
      const drop=shaft+(len-shaft)*(1-b.y);
      M.write(p[b.id],w.x+sin(ang)*drop,w.y-cos(ang)*drop,ang);
    }
  }
  function vestEdge(c){
    path(c,'M-5.62 1.89 Q-7.66 -3 -3.1 -5.76 Q-.95 -6.86 2.98 -5.65 L5.3 -3.21 L4.04 -2.22 Q-1 -5.49 -5.62 1.89Z','#414574',.83);
    path(c,'M-5.51 .13 L-5.88 -2.67 Q-2.25 -6.76 2.56 -5.09 L5.28 -3.27 L3.91 -2.28 L3.12 -.77 L1.71 -2.9 L.17 -1.65 L.31 -3.32 L-2.4 -1.08 L-2.55 -2.56 L-4.81 .77Z','#efc49e',.57);
    path(c,'M-4.17 -2.97 L-1.42 -4.74 L1.65 -4.72 L-1.31 -3.96 L-2.3 -2.99 L-2.45 -3.66Z','#fff2c5');
    path(c,'M2.73 -4.27 L4.71 -3.2 L3.35 -1.71Z','#b8795b');
  }
  function turnedCuff(c,y,r,h,colors,w){
    const [rim,light,base,dark,shade,deep]=colors;
    c.save();c.translate(0,y);c.scale(r/100,h/100);
    const d='M-98 -29 Q-93 -49 -55 -55 Q26 -65 91 -45 Q106 -42 105 -19 L103 24 Q101 46 84 47 Q-16 31 -88 51 Q-107 54 -106 33Z';
    const p=path(c,d,blend(c,-99,0,101,-7,[[0,light],[.25,base],[.76,base],[1,shade]]),w*100/r*1.25);
    c.clip(p);
    path(c,'M18 -59 Q48 -33 42 -7 L19 12 L74 2 L74 21 L114 28 L114 -55Z',dark);
    path(c,'M-91 -48 Q-55 -54 -21 -52 L-55 -37 L-39 -23 L-61 12 L-17 20 L-81 24Z',light);
    path(c,'M-89 27 L-85 -34 L-68 -45 L-33 -54 L-68 -50 L-74 -23 L-81 15Z',rim);
    path(c,'M-110 49 Q-9 12 111 21 L115 74 L-110 61Z',shade);
    path(c,'M-72 -41 Q21 -67 85 -40 Q48 -42 10 -41 L-38 -37Z',light+'ad');
    c.restore();
  }
  function band(c,y,r,b,colors,line,fold=true){
    const [rim,light,base,dark,shade,deep]=colors;
    c.save();c.translate(0,y);
    const d='M'+[-r,-b*.5].join(' ')+' Q'+[-.13*r,-b*.97,r,-b*.55].join(' ')+
      ' Q'+[r*1.15,0,r,b*.48].join(' ')+' Q'+[.15*r,b*.17,-r,b*.63].join(' ')+
      ' Q'+[-r*1.14,0,-r,-b*.5].join(' ')+'Z';
    const s=path(c,d,base,line);c.clip(s);
    poly(c,dark,.24*r,-b,r,-b,1.3*r,b,-.12*r,b,.46*r,-.05*b);
    poly(c,shade,.8*r,-b*.54,r,-b,1.4*r,b,.56*r,b,.84*r,0);
    poly(c,light,-r*.91,-b*.5,-.35*r,-b*.74,.1*r,.54*b,-.41*r,.54*b);
    poly(c,rim,-r*.93,-b,-.59*r,-b,-.84*r,b*.22,-r,b*.52);
    if(fold){
      path(c,'M'+[-1.2*r,.11*b].join(' ')+' Q'+[-.37*r,-.23*b,.42*r,-.19*b].join(' '),null,line*.68,deep);
      poly(c,shade,.24*r,.39*b,.68*r,-.1*b,.41*r,.08*b,r,-.12*b,r,.54*b);
    }
    c.restore();
  }
  // This is a closed fist viewed from the side. The thumb curls towards
  // the index finger and the wrist has no line on the side of the arm.
  function punch(r,i,paint,radius,shadeBack){
    const id='hand'+i,arm=r.arms[i],dir=arm.gripA;
    const [rim,lit,skin,shade,dark,deep]=paint;
    const k=radius/5.78;
    function draw(c,outline){
      c.save();c.rotate(-PI*.5);c.scale(k,k);
      const hand='M1.3 -2.54 Q-1 -2.83 -2.47 -4.06 C-3.85 -5.81 -6.94 -5.21 -8.24 -4.8 Q-9.87 -4.55 -10.05 -3.48 Q-12.5 -2.92 -11.87 -.75 Q-13.08 .16 -11.78 2.08 Q-12.12 3.88 -10.31 4.16 Q-9.66 5.65 -7.01 5.4 Q-4.77 6.46 -2.51 4.83 L-.43 3.15 L1.56 2.43 Q2.97 .09 1.3 -2.54 Z';
      const shape=path(c,hand,outline?ink:skin,outline?1.65:0);
      if(!outline){
        c.clip(shape);
        path(c,'M-12 -3 Q-7 -5.89 -4.73 -4.96 L.22 -2.47 L-3.46 -2.15 L-5.8 -.34 L-7.33 -.56 L-7.18 2.6 L-9 5.05 L-13.6 3.99Z',dark);
        path(c,'M-6.94 -3.5 Q-7.41 -5.39 -5.4 -4.95 Q-2.9 -4.9 -1.54 -3.12 L-3.33 -3.53 L-2.22 -2.01 L-5.4 -.46 L-7.57 1.92 L-7.21 -1.59Z',lit);
        path(c,'M-12.22 2.75 Q-7.77 3.95 -3.69 2.43 L1 1.65 L-2.52 5.82 L-9.94 7.24Z',shade);
        path(c,'M-9.82 4.63 Q-5.47 5.42 -1.51 3.25 L-3.85 5.63 L-10.22 7.18Z',dark);
        path(c,'M-8.28 3.94 Q-7.24 2.71 -7.66 .58 Q-6.18 -1.4 -5.24 -.06 Q-4.51 1.47 -6.11 2.1 L-3.86 1.36 L-5.5 2.91Z',deep);
        for(let j=2;j>=0;j--){
          c.save();c.translate([-10.3,-10.65,-9.64][j],[-1.85,.76,3.04][j]);c.rotate([.37,.17,-.26][j]);c.scale(1-j*.085,1-j*.045);
          path(c,'M-1.6 -.58 Q-.75 -2.01 1.15 -1.36 Q2.73 -.75 2.1 .76 Q1.18 2.01 -1.06 1.32 Q-2.3 .79 -1.6 -.58Z',shade,.62,ink);
          path(c,'M-1.5 -.46 Q-1.08 -1.52 .34 -1.29 Q1.61 -1.16 1.9 -.14 L.57 .19 L-.25 .74 L-1.46 .44Z',skin);
          path(c,'M-1.55 -.12 Q-.86 -1.44 .87 -1.01 L-.42 -.66 L-.83 -.03Z',j?lit:rim);
          c.restore();
        }
        path(c,'M-1.51 -3.12 Q-3.5 -5.98 -7.47 -5.01 C-10.68 -4.48 -10.1 -1.49 -8.25 -1.38 L-6.48 -1.63 L-5.21 -.5 L-3.29 -1.35 L-1.29 -1.16Z',skin);
        path(c,'M-1.14 -3.44 Q-4.67 -6.91 -8.55 -4.17 Q-10.03 -2.97 -8.26 -2.48 L-6.31 -3.3 L-5 -2.63 L-3.74 -3.66Z',lit);
        path(c,'M-2.26 -3.96 Q-5.76 -5.88 -8.49 -3.88 L-7.34 -4.11 L-7.62 -3.59 L-5.77 -4.14Z',rim);
        path(c,'M-10.08 -3.2 Q-9.7 -1.14 -7.79 -1.81 L-6.65 -2.25 L-5.08 -.51 L-6.72 -1.35 Q-9.87 .12 -10.08 -3.2Z',deep);
        path(c,'M-4.24 2.63 L-2.29 1.25 L-.89 1.2 L-2.24 1.63Z',shade);
        if(shadeBack)path(c,hand,'#4207322e');
      }
      c.restore();
    }
    const bounds=[-7.5*k,-4.2*k,7.5*k,14.1*k];
    tile(r,'i_'+id,id,dir,...bounds,c=>draw(c,true),6.2);
    tile(r,id,id,dir,...bounds,c=>draw(c,false),10);
    const e=edge(dir,[[0,0,k*3.1],[0,6.41*k,6.48*k,5.75*k],[.3*k,9.43*k,4.92*k,3.72*k]]);
    r.edge['i_'+id]=r.edge[id]=e;
    const group=r.skin.groups.find(g=>g.arm&&g.i===i);
    group.closed=id;
  }
  function limb(r,i,arm,profile){
    const upper=(arm?'upper':'thigh')+i,lower=(arm?'fore':'calf')+i;
    const u=r.base[lower],v=r.base[(arm?'hand':profile.hock?'hock':'shoe')+i];
    const {width:w,paint,bare=false,line=.86,decoration,inside}=profile;
    const top={l:u.len,dir:u.dir,a:w[0],m:w[1],b:w[2],paint,bare,line,p:.47,lower:false,
      light:arm&&i===1};
    const bottom={l:v.len,shaft:v.shaft||0,dir:v.dir,a:w[2],m:w[3],b:w[4],paint,bare,line,p:.34,lower:true,
      light:false};
    if(!i&&profile.shadow!==false)top.dim=bottom.dim=profile.shadow||'#1f12331b';
    if(decoration)decoration(top,bottom,i);
    if(inside)inside(top,bottom,i);
    const group={upper,lower,arm,i};
    if(top.layer){
      const id='trim_'+upper,d=top.layer;
      const ex=(top.extra||top.m)+1.2,ey=(top.extraTop||top.a)+1.32,last=top.l+top.b+1.5;
      tile(r,id,upper,top.dir,-ex,-ey,ex,last,c=>{
        if(top.light)c.scale(-1,1);
        d(c,top);
      },8);
      group.detail=id;
    }
    if(!arm&&bottom.shaft){
      bottom.b*=.81;
      bottom.trim=-.21*bottom.shaft+(profile.bootInset||0);
    }
    if(bottom.cuff){
      const o=bottom.cuff,id='hem_'+lower;
      const ex=o.r*1.18+1,ey=o.h*.88+1;
      tile(r,id,lower,0,-ex,-ey,ex,ey,c=>o.paint(c,0,o.r,o.h,o.p),8);
      r.skin.drivers[id]=id;
      r.edge[id]=edge(0,[[0,0,o.r+.64,o.h*.55]]);
      r.skin.cuffs.push({id,lower,ankle:'shoe'+i,va:bottom.dir,y:o.y,bias:o.bias??.71});
      group.cuff=id;
    }
    M.bindLimb(r,group,top,bottom,profile);
    r.skin.groups.push(group);
  }
  function compose(r,order){
    const row=order.slice();
    for(const g of r.skin.groups){
      const {upper,lower,arm,i}=g,stamp='guard'+i;
      let hook=row.indexOf(upper);
      const ids=[upper,lower];
      if(hook<0||!row.includes(lower))continue;
      const guard=arm&&row.includes(stamp);
      if(guard)ids.push(stamp);
      if(!arm&&row.includes('shoe'+i))ids.push('shoe'+i);
      // A wrist can cross the chest. Draw its outline underneath the
      // inks of the entire arm, in the same layer as its own shoulder.
      const prior=row.slice(0,hook).filter(id=>!ids.includes(id)).length;
      for(const id of ids){const j=row.indexOf(id);if(j>=0)row.splice(j,1);}
      const list=[upper,...g.marks];
      // The material of tight sleeves is carried by the arm surface.
      if(!arm&&ids.includes('shoe'+i))list.push('shoe'+i);
      if(g.cuff)list.push(g.cuff);
      if(g.detail)list.push(g.detail);
      if(g.closed&&row.includes(g.closed))list.splice(0,0,'i_'+g.closed);
      if(guard)list.push(stamp);
      row.splice(prior,0,...list);
    }
    if(M.tailorOrder)M.tailorOrder(r,row);
    return row;
  }
  // Projected link lengths measured on the character sheet. Values are
  // in rig units, fixed at bind time. Far and near limbs can be
  // foreshortened differently. No artwork is rescaled during a stride.
  // Upper arm, forearm, palm centre, hip height below belt, thigh, shin.
  const anatomy={
    1:[[10.341,6.444,5.144,2.454,12.592,15.773],[12.592,9.706,6.487,2.914,11.905,14.041]],
    2:[[15.223,8.294,6.738,1.372,14.7,18.705],[16.24,13.485,5.355,1.982,14.7,18.705]],
    3:[[9.819,8.541,6.331,1.089,9.662,20.143],[15.875,12.758,7.215,1.711,13.394,12.349],{"head":[2.50669,-27.26907],"upper0":[-2.98473,-20.63494],"upper1":[21.11431,-19.74371]}],
    4:[[14.712,11.774,5.805,3.008,10.728,14.707],[19.736,11.774,6.182,4.06,14.596,13.93],{"head":[3.20846,-26.88523],"upper0":[-7.72937,-20.69871],"upper1":[17.87383,-21.76703]}],
    5:[[14.011,9.925,6.846,3.495,12.466,15.241],[16.152,15.162,7.352,3.343,14.555,14.556],{"head":[-2.19373,-25.94607],"upper0":[-11.12112,-24.34452],"upper1":[14.96244,-23.12122],"thigh0":[-8.3693,3.495],"thigh1":[10.54549,3.343]}],
    6:[[10.449,7.45,7.388,2.572,11.603,16.751],[13.301,13.21,8.907,4.085,13.971,13.348],{"wrench":[14.221,2.875],"driver":[19.516,0.908],"head":[-1.62886,-26.65677],"upper0":[-11.11949,-24.77963],"upper1":[14.10592,-19.87328]}],
    8:[[18.528,13.965,6.487,3.77,23.677,32.217],[20.455,17.945,8.157,2.976,14.928,30.318],{"head":[-8.77173,-29.92162],"upper0":[-24.07007,-30.32338],"upper1":[16.82621,-23.73696],"thigh0":[-7.73618,3.77],"thigh1":[6.94592,2.976]}],
    9:[[12.981,10.656,11.251,2.016,16.364,18.73],[12.838,11.42,10.111,3.256,14.271,18.08],{"head":[0.61292,-25.1785],"upper0":[-4.29267,-24.70905],"upper1":[17.69095,-18.18628],"thigh0":[-8.3255,2.016],"thigh1":[7.97891,3.256]}],
    10:[[9.736,9.414,8.362,4.874,12.158,17.242],[10.946,11.558,10.333,4.332,8.581,17.405],{"head":[-3.39141,-28.01354],"upper0":[-9.53231,-16.74337],"upper1":[10.79994,-19.51764]}],
    11:[[13.995,17.944,8.57,3.691,14.457,16.652],[16.594,15.711,7.009,3.02,9.98,17.585],{"head":[-1.84208,-31.75368],"upper0":[-10.36676,-19.8646],"upper1":[21.83216,-25.67328],"thigh0":[-8.9785,3.691],"thigh1":[9.49647,3.02]}],
    12:[[17.986,12.12,10.025,6.447,13.739,12.425],[15.721,12.19,11.151,4.585,10.738,13.713],{"head":[-2.02366,-30.48709],"upper0":[-24.41995,-31.14071],"upper1":[23.132,-27.48965],"thigh0":[-6.50361,6.447],"thigh1":[15.01923,4.585]}],
    13:[[15.113,9.755,6.733,3.994,11.674,19.443],[11.549,12.709,5.977,4.301,13.081,19.763],{"head":[6.38261,-30.84538],"upper0":[1.14821,-17.50188],"upper1":[13.75268,-22.70429]}],
    14:[[11.976,9.598,8.105,2.581,10.964,14.749],[9.827,11.008,9.047,0.968,13.694,16.13],{"head":[0.97358,-31.16886],"upper0":[-9.54155,-26.89534],"upper1":[20.98321,-22.39596]}],
    15:[[16.843,9.483,6.425,5.556,11.181,18.995],[18.984,13.317,7.36,5.229,11.169,19.837],{"thigh0":[-3.59477,5.556],"thigh1":[6.53595,5.229],"head":[1.94179,-30.07211],"upper0":[-4.7696,-20.71874],"upper1":[19.92868,-21.76547]}],
    16:[[15.032,9.363,3.567,6.431,17.043,17.115],[17.173,12.504,4.284,5.801,18.444,17.811],{"thigh0":[-4.035309,6.431],"thigh1":[7.818411,5.801],"head":[-4.68514,-27.13199],"upper0":[-8.81433,-13.62491],"upper1":[1.28933,-17.51057]}],
    17:[[18.218,7.008,6.533,0.635,13.624,12.622],[14.259,9.537,5.451,0.381,14.362,16.516],{"thigh0":[-9.61,0.635],"thigh1":[10.14,0.381],"head":[6.42935,-42.16911],"upper0":[-13.59526,-31.96373],"upper1":[22.53359,-36.19624]}],
  };
  // A third entry, if present, contains measured joint sockets in
  // parent space. These stay fixed for the full range of motion.
  function fit(n,base,pieces,edge){
    function length(id,scale){
      const o=base[id];
      o.len*=scale;o.x*=scale;o.y*=scale;
    }
    function shape(id,from,x,y){
      const old=pieces[from];
      pieces[id]={...old,x0:old.x0*x,x1:old.x1*x,y0:old.y0*y,y1:old.y1*y};
      edge[id]=edge[from].map((v,i)=>v*(i%2?y:x));
    }
    if(M.fitClothes)M.fitClothes(n,base,pieces,edge,shape,length);
    if(n===2){
      shape('chest','chest',1.117,1.005);
      shape('head','head',1.099,1.099);
      shape('jaw','jaw',1.099,1.099);
      length('jaw',1.099);
      base.head.x-=8.776;base.head.y-=1.8242;
      base.upper1.y-=5.238;base.upper1.x-=4.2236;
      base.upper0.y+=3.059;base.upper0.x+=2.2978;
      for(const i of [1,0]){
        length('calf'+i,i?1.57:1.52);length('shoe'+i,i?1.31:1.42);
        length('fore'+i,i?1.41:1.298);length('hand'+i,i?1.131:.852);
        shape('shoe'+i,'shoe0',1.056,.996);
      }
    }
    if(n!==7){
      const sockets=anatomy[n]?.[2];
      if(sockets)for(const id in sockets){
        const o=base[id];
        [o.x,o.y]=sockets[id];
        o.len=hypot(o.x,o.y);o.dir=M.angle(o.x,o.y);
      }
      for(const i of [0,1]){
        // The artwork was cut at the trouser hem. The physical ankle is
        // inside the boot, well below that cut, especially on tall boots.
        const id='shoe'+i,b=base[id],s=pieces[id];
        const high=M.support(edge[id],0);
        const shaft=M.gaits[n].shaft?.[i]??max(0,min(high*.396,high-8.8));
        const bone=anatomy[n]?.[i];
        if(bone){
          const [upper,fore,grip,hip,thigh,shin]=bone;
          if(upper)length('fore'+i,upper/base['fore'+i].len);
          if(fore)length('hand'+i,fore/base['hand'+i].len);
          if(grip){
            const key='grip'+i,p=edge[key],ratio=grip/hypot(...p);
            edge[key]=p.map(v=>v*ratio);
          }
          if(hip!=null){
            const joint=base['thigh'+i];
            joint.y=hip;joint.len=hypot(joint.x,hip);joint.dir=M.angle(joint.x,hip);
          }
          if(thigh)length('calf'+i,thigh/base['calf'+i].len);
          if(shin)length(id,(shin-shaft)/b.len);
        }
        b.paintLen=b.len;b.shaft=shaft;
        length(id,1+shaft/b.len);
        pieces[id]={...s,y0:s.y0-shaft,y1:s.y1-shaft};
        edge[id]=edge[id].map((x,i)=>i%2?x-shaft:x);
      }
    }
  }
  function surface(r){
    const n=r.num;
    if(n!==2&&!M.patterns?.[n])return;
    const skin=r.skin={angle:Object.create(null),pivots:Object.create(null),drivers:Object.create(null),groups:[],cuffs:[],orders:new Map()};
    if(n===2){
      M.runnerJacket?.(r);
      for(const i of [0,1]){
        limb(r,i,true,{width:i?[5.79,4.88,4.536,4.35,3.23]:[5.1,5.547,4.27,4.742,3.04],paint:schemes.runner,bare:true,line:.87,
          decoration(a,b){
            if(!i){
              a.extra=7.41;a.covered=true;
              const orange=['#fff092','#ffbf23','#ed4f14','#b12b15','#761621','#421420'];
              a.fabric={body:orange,hem:orange,end:-.391};
            }else{
              a.extra=10.63;a.extraTop=8.1;
              a.decor=(c,o)=>{
                c.save();c.scale(-1,1);c.rotate(1.74058);c.scale(1/6.56,1/6.56);c.translate(-329,-237);
                path(c,'M315 197 Q282 207 300 257 C316 292 342 304 371 298 L366 271 L353 284 Q337 283 331 249 L327 230Z','#38375d',5);
                path(c,'M297 220 C288 246 321 313 371 302 Q320 306 303 241Z','#717293');
                path(c,'M333 248 L352 279 L363 261 L370 257 L363 278 L357 294 L344 286Z','#25142a');
                path(c,'M339 237 L359 232 L370 251 Q351 264 352 277 L342 270Z','#823128');
                path(c,'M333 245 L342 222 L371 239 L357 246 L340 262Z','#ae4730');
                M.surfaceInk(c,'M313 200 Q326 188 346 184 Q337 194 324 216 L339 216 L324 232 L334 236 L325 248 L339 261 L335 265 L344 283 Q313 274 305 241 Q300 215 313 200Z',3.3);
                c.restore();
              };
            }
          }});
        limb(r,i,false,{width:i?[5.912,5.925,5.564,5.66,4.83]:[6.1,5.98,5.372,5.56,4.45],paint:i?['#ffc453','#665482','#403655','#2e2345','#221932','#110f23']:schemes.indigo,line:.86,
          decoration(a,b){
            b.trim=0;b.cuff={r:i?7.04:5.97,h:i?6.7:4.19,p:i?schemes.indigo:['#ffac49','#b35639','#763437','#532533','#391927','#190e1c'],y:i?.616:.982,bias:.21,paint:M.curvedHem};
          }});
      }
    }else M.tailor(r);
    M.costume?.(r);
    if(!r.cutBoots&&(n===1||n===2||n===3))M.strideBoots(r);
    // A sprite is stored in its local upright drawing frame. Collision
    // support still uses the bone's rest frame. Keep the two distinct.
    r.drawEdge={...r.edge};
    for(const id in skin.angle){
      const a=skin.angle[id],e=r.edge[id];
      if(!a||!e)continue;
      const c=cos(a),s=sin(a),v=[];
      for(let j=0;j<e.length;j+=2)v.push(e[j]*c+e[j+1]*s,e[j+1]*c-e[j]*s);
      r.drawEdge[id]=v;
    }
    for(const row of [r.body,r.armed])if(row)skin.orders.set(row,compose(r,row));
  }
  function surfaceOrder(f){
    const r=f.rig,skin=r.skin;
    drape(f);
    for(const id in skin.pivots){
      const pivot=skin.pivots[id];
      if(id!==pivot)f.hidden[id]=f.hidden[pivot];
    }
    let order=skin.orders.get(f.order);
    if(!order){order=compose(r,f.order);skin.orders.set(f.order,order);}
    return order;
  }
  Object.assign(M,{fit,surface,surfaceOrder,tailorKit:{limb,punch,blend,turnedCuff,band,oval,poly,path,tile,edge,schemes,ink}});
})(window);