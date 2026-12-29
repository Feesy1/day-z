// Alex's drawn head. Coordinates are in the same 857-unit scale as the
// bones in alex_motion. The bridge of the nose, ear, temples and jaw turn
// in depth around the base of the skull. The outline is rebuilt after
// projection. Nothing here changes the rifle socket or the collision box.
(function(global){
  'use strict';
  const {max,sin,abs}=Math;
  const {clip}=global.AlexMotion;
  const dark='#181019', black='#0d0b14';
  const paths=new Map();
  function pen(c,d,f,k,w=2){
    let p=paths.get(d);
    if(!p){p=new Path2D(d);paths.set(d,p);}
    if(f){c.fillStyle=f;c.fill(p);}
    if(k){c.strokeStyle=k;c.lineWidth=w;c.stroke(p);}
    return p;
  }
  function grad(c,x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v);
    for(let i=0;i<colors.length;i++)g.addColorStop(i/(colors.length-1),colors[i]);
    return g;
  }
  function oval(c,x,y,u,v,f){
    c.fillStyle=f;c.beginPath();c.ellipse(x,y,u,v,0,0,6.28319);c.fill();
  }
  function lighting(m){
    const o=m.actorPose,p=o?.player||m.skin?.player||{};
    // A local flash lights the underside of the face even on Canvas.
    const flash=global.VfxSystem?.reduced ? .26 : 1;
    const active=clip((p.muzzleFlash||0)/.058)*flash;
    const zone=global.ArtRemaster;
    let left=0,right=0;
    if(o?.x!=null&&zone?.isActive()){
      const wx=o.x+(o.flipX||1)*m.head[0]*global.AlexMotion.scale;
      for(const lamp of zone._lampsCache){
        const dx=(lamp.x-wx)*(o.flipX||1);
        const f=lamp.intensity*clip(1-abs(dx)/410);
        const flank=clip(.5+.0031*dx);
        left+=f*(1-flank);right+=f*flank;
      }
    }
    const key=clip(right);
    return {near:clip(left),key,hot:active,bounce:clip(.68*active+.25*key)};
  }

  // 3, 6 or 9 coordinates per path segment. X and Y in the original
  // three-quarter pose, Z towards the viewer. Keep cubic handles in the
  // same coordinate system as their respective control points.
  class Head {
    x(x,z){return 132+(x-132)*this.cs+z*this.sn;}
    contour(fill,line,size,...arcs){
      const c=this.c;
      c.beginPath();
      for(let i=0;i<arcs.length;i++){
        const a=arcs[i];
        const x=this.x(a[0],a[2]);
        if(!i)c.moveTo(x,a[1]);
        else if(a.length===3)c.lineTo(x,a[1]);
        else if(a.length===6)c.quadraticCurveTo(x,a[1],this.x(a[3],a[5]),a[4]);
        else c.bezierCurveTo(x,a[1],this.x(a[3],a[5]),a[4],this.x(a[6],a[8]),a[7]);
      }
      if(fill){c.closePath();c.fillStyle=fill;c.fill();}
      if(line){c.lineWidth=size;c.strokeStyle=line;c.stroke();}
    }
    plane(x,y,z,side,tilt=0,stretch=1){
      const c=this.c;
      const w=max(.17,this.cs+this.sn*side);
      c.save();c.translate(this.x(x,z),y);
      c.transform(w,0,tilt,stretch,0,0);
    }
    set(c,m){
      this.c=c;
      const o=m.actorPose,p=o?.player||m.skin?.player||{};
      const hit=o?.hurt||p.downPose>.65;
      const pain=clip((m.flap||0)-m.turn-.36*m.stop);
      const focus=clip((p.shotIdleTimer||0)*4.7);
      const dash=m.dash||0;
      const blow=clip(m.boot+.75*m.shove+m.shoulder+1.6*max(0,m.race));
      const cutting=clip((p.meleeSwing||0)*2.1)*clip((1-(p.meleeSwing||0))*4.2);
      const reload=p.reloading?clip(1-(p.reloadTimer||0)/max(.01,p.reloadTotal||1)):0;
      const check=sin(3.14159*reload);
      const look=clip(m.turn*1.1+.36*m.stop+.21*check+.45*m.pat);
      this.heat=clip(.9*m.q+.75*dash+.56*m.brace+.21*focus+.83*blow+pain+cutting);
      this.jaw=clip(.83*cutting+.9*blow+.42*pain+.17*m.q*(1+sin(m.t*2)));
      this.sn=sin(-.033+.05*focus-.282*look-.08*pain+.022*m.q*sin(m.t+.9)
        +.013*(1-m.motion)*sin(m.drift*.93)+(o?.headYaw||0));
      this.cs=Math.sqrt(1-this.sn*this.sn);
      this.tension=clip(.15+.73*this.heat-.21*m.pat);
      const idle=(m.drift/2.1+.8)%3.4;
      const blink=!m.motion?clip(1.34-abs(idle-.062)*19):0;
      this.squint=hit?1:max(blink,clip(.24*m.brace+.16*dash+.36*pain));
      this.gazeX=clip(.78-.19*look-.21*check+.13*focus+.071*sin(m.drift*1.8),.16,.94);
      this.gazeY=clip(.9*check+m.pat-.18*focus+.19*blow,-.22,.93);
      this.wind=clip(.36*m.motion+.55*dash+.24*m.brace+.44*blow+.17*abs(pain));
      this.wave=(1.45+this.wind*4.6)*sin(m.drift*1.27+.3+m.motion*sin(m.t*2));
      const light=m.cast||lighting(m);
      this.near=light.near;this.key=light.key;
      this.hot=light.hot;this.bounce=light.bounce;
    }
  }
  const face=new Head();

  function skin(c,r){
    const jaw=r.jaw;
    const base=grad(c,112,208,210,165,'#693023','#b85b39','#e59055','#ffc580','#f6a15f');
    // Far brow ridge and cheekbone, then chin, mandible and back of skull.
    r.contour(base,dark,5.8,[83,141,56],[117,76,59,192,71,55,225,129,15],
      [227,141,16,230,149,10],[229,157,11,220,165,18],[219,175,21,222,181,9],
      [227,194,16,215,203,21],[211-jaw*3,219+jaw*5,25],
      [209-jaw*3,229+jaw*9,33,202-jaw*4,234+jaw*9,38,190-jaw*4,232+jaw*9,44],
      [163,230+jaw*7,62,138,217+jaw*3,75,124,201,81],[110,182,70],[85,181,54]);
    c.save();c.clip();
    // Separate the warm plane of the face from the cooler reflected light
    // under the jaw. Groove below the band wraps around the temple.
    r.contour(grad(c,97,145,185,225,'#451826bb','#843733b0','#9034368c'),null,0,[92,143,58],[139,152,91],[143,186,92],
      [142,210,86,174,220+jaw*5,64],[201,236+jaw*7,40],[136,259,71],[81,193,68]);
    r.contour('#ffd49c8f',null,0,[163,198,84],[183,181,67],[201,177,52],
      [211,201,46],[201,220+jaw*7,39],[184,214+jaw*6,59]);
    r.contour('#74332e99',null,0,[196,160,52],[209,158,43],[204,182,53],[178,185,69],[157,175,82],[151,158,83]);
    r.contour('#8e3927ba',null,0,[117,137,80],[125,122,87],[229,129,15],[238,143,2],
      [226,159,12],[198,151,64,160,148,89,145,152,91],[124,178,88]);
    r.contour('#ffc584',null,0,[148,180,89],[168,183,83],[183,187,78],
      [165,195,84],[153,194,86]);
    r.contour(null,'#7f3022a8',2.8,[128,197,91],[141,219+jaw*4,77,180,228+jaw*6,62]);
    r.contour(null,'#ffc079',2.2,[186,225+jaw*7,58],[194,228+jaw*7,48,202,225+jaw*7,35]);
    r.contour(null,'#ffe7aab0',4.6,[225,138,10],[218,183,19],[229,191,21],
      [214,203,28],[207-jaw*3,226+jaw*7,36],[201,235+jaw*8,40,176,229+jaw*8,52]);
    if(r.bounce>.01){
      c.save();c.globalAlpha=r.bounce;
      r.contour(grad(c,179,187,209,221,'#f77c2c00','#ffa64282','#ffedb9f4'),null,0,
        [132,202,78],[177,180,69],[232,170,22],[220,232,42],[190,246,41],[144,229,67]);
      c.restore();
    }
    if(r.key>.02){
      c.save();c.globalAlpha=r.key;
      r.contour(null,'#fff2b7',4.1,[227,142,12],[220,164,18],[221,181,31],[224,192,42],
        [215,204,22],[206,228+jaw*5,36]);c.restore();
    }
    c.restore();
    // Healed split over the cheekbone, recognisable in the larger portraits.
    r.plane(160,187,86,-.22);
    pen(c,'M-12 5 L11 -1 L-10 10 Z M-6 10 L9 6 L-4 14 Z','#f6b471');
    pen(c,'M-12 4 L11 -2 L-10 8 Z M-6 9 L9 5 L-4 12 Z','#9c4635');
    c.restore();
  }

  function eyes(c,r){
    // Far eye recedes around the bridge, with its own horizontal scale.
    const u=r.tension,blink=r.squint;
    r.plane(213,166,19,-1.62);
    c.scale(1,max(.08,1-blink));
    pen(c,'M-2 2 L12 -11 Q13 7 6 13 Q2 15 -2 2Z','#dbcebb',dark,2.4);
    oval(c,4.2,3.8+r.gazeY*1.1,3.41,6.12,black);
    oval(c,5.3,1.77+r.gazeY,1.1,1.29,'#ffe6c3');
    c.restore();
    r.contour(black,null,0,[208,163+4*u,33],[222,147,11],[228,150,5],[216,167,19],[209,172,26]);
    r.plane(181,166,73,-.48);
    pen(c,'M-26 -7 Q-14 -14 5 -4 L21 6 Q15 19 -1 17 Q-19 14 -26 -7Z','#b35332');
    if(blink<.91){
      c.save();
      c.translate(0,7*blink);
      c.scale(1,(1-blink)*(1-.11*u));
      const sclera=pen(c,'M-23 -10 Q-14 -15 12 0 L23 4 C15 22 -21 19 -23 -10 Z',
        grad(c,0,-13,0,13,'#877780','#fcf4e3','#fffdf7'),dark,3.2);
      c.clip(sclera);
      const ix=-4+15*r.gazeX,iy=1.5+5.3*r.gazeY;
      oval(c,ix,iy,10.4,11.8,'#281515');
      oval(c,ix+.8,iy+.25,8.5,9.7,grad(c,ix,iy,ix,iy+11,'#211315','#cd6c28','#ffbc52'));
      oval(c,ix+1.6,iy-1,6.73,8.92,black);
      oval(c,ix-2.7,iy-3.1,2.84,2.25,'#fff0d3');
      oval(c,ix+6.6,iy+4.4,1.35,1.18,'#fff3d4');
      pen(c,'M-25 -9 Q-3 -13 26 1 L22 10 Q-1 -5 -25 -5Z','#591b1b5b');
      c.restore();
    }else{
      pen(c,'M-20 -4 Q-3 10 20 5 Q6 23 -16 10Z','#bd5b38');
      pen(c,'M-21 -6 Q-9 10 21 5 Q7 18 -15 6Z',black);
      pen(c,'M-18 7 L-29 10 L-17 4Z M-13 13 L-20 18 L-11 13Z','#652326');
    }
    // A single thick, tapered eyebrow remains clear at a 40px head size.
    c.translate(0,-3.3+3.4*u-2.3*blink);
    c.rotate(-.16+.178*u);
    pen(c,'M-33 -14 L-21 -15 L-27 -22 Q-19 -28 -11 -23 L9 -5 Q22 7 25 -4 Q29 13 14 9 Q8 8 -2 0 Q-16 -12 -33 -14 Z',black);
    pen(c,'M-22 -21 L-16 -21 L-4 -9 L-16 -17Z','#41262a');
    pen(c,'M13 -8 L20 -1 L21 -4Z M22 -11 L23 -6 L25 -12Z','#96422f');
    c.restore();
    r.contour('#d16b40',null,0,[206,167,47],[212,163,39],[216,179,45],[226,189,39],
      [208,197,46],[199,193,55],[195,188,61]);
    r.contour('#ffca87',null,0,[209,169,41],[216,179,45],[224,188,42],[201,189,62],[204,184,55]);
    r.contour(null,dark,3.3,[214,173,38],[215,180,41,224,186,41],[228,188,40,217,193,44]);
    r.contour(null,'#743028',2.3,[201,191,62],[206,188,61,210,192,57]);
    r.contour(null,'#ffecb3',2.42,[210,184,53],[221,187,47]);
  }
  function mouth(c,r){
    const jaw=r.jaw,grit=clip((r.heat-.34)*1.6+jaw);
    r.plane(197-jaw*1.7,205+jaw*.75,58,-.52);
    c.translate(0,-.8*grit);c.rotate(-.046*grit);
    c.save();c.translate(1,8.7+7.8*jaw);
    pen(c,'M-12 -2 Q-6 3 6 -1 L3 3 L-7 3Z','#af5631');
    pen(c,'M-8 4 L3 4 L-3 6Z','#ffcf98');c.restore();
    if(grit>.27){
      c.save();c.scale(1,max(.19,grit+.54*jaw));
      const m=pen(c,'M-23 3 Q-19 -8 -9 -7 Q5 -6 15 -2 L12 6 Q3 4 -8 6 Q-26 11 -23 3Z','#351625',dark,2.6);
      c.clip(m);
      pen(c,'M-25 9 L-15 0 L-8 3 L1 0 L15 4 L15 9Z','#ef9c7e');
      c.translate(0,-1.73*jaw);
      pen(c,'M-19 1 Q-16 -10 1 -10 L19 -7 L19 2 L6 2 L3 0 L3 2 L-9 1 L-12 -2 L-12 1Z','#fff8e4');
      if(jaw<.66)pen(c,'M-18 6 Q-14 3 -8 3 L12 4 L12 7Z','#ffe4c7');
      c.restore();
    }
    if(grit<.39){
      pen(c,'M-22 -4 Q-14 0 15 -2 L14 1 Q-6 4 -19 0 L-23 2 Z','#44151a');
      pen(c,'M-18 2 Q-9 5 9 2 Q3 9 -18 2Z','#ee9462');
    }
    c.restore();
  }

  function back(c,r){
    // Silhouette at the nape, tied below the far edge of the headband.
    const tip=r.wave*.81;
    r.plane(104,158,53,.13);
    pen(c,'M-27 -43 L43 -50 L45 -24 L16 18 L14 42 Q9 59 -19 65 L-13 59 Q-25 64 -33 57 Q-22 55 -20 48 Q-32 52 -41 41 Q-31 42 -27 32 L-37 33 Q-28 25 -29 14 Z',
      grad(c,-23,-10,5,57,'#453032','#150f1a','#30222b','#15111b'),black,5);
    pen(c,'M-32 43 Q-19 45 -16 28 Q-12 42 -24 47 Z M-12 48 L-5 38 Q-7 54 -26 58Z','#6e4140');
    pen(c,'M-33 42 L-23 42 L-18 37 L-25 46Z M-25 58 L-14 55 L-20 59Z','#eb9453');
    c.restore();
    // The highest locks lean backwards under acceleration. These points
    // are further from the camera than the fringe above the eyes.
    const drift=-r.wind*13-tip;
    r.contour(grad(c,106,38,172,140,'#493338','#251d27','#160f19'),black,5.9,
      [67,151,15],[69,125,24],[53,119,15,34,105+tip,5],[49,107+tip,5,59,94,12],
      [41,96,26,29+drift,77-tip,9],[61,82,12,72,65,21],
      [57,55,17,51+drift,39-tip,8],[73,50,12,101,46,16],
      [85,37,18,79+drift,20-tip,10],[110,32,14,132,22,18,151,34,22],
      [142,19,21,128+drift,8-tip,7],[155,10,14,183,27,19,193,35,15],
      [192,20,1,181+drift,11+tip,8],[208,26,10,221,50,4],
      [231,44,9,229+drift*.5,31+tip,0],[246,59,8,239,83,2],
      [249,78,6,254,64,5],[257,85,11,245,98,8],[255,102,6,257,123+tip,2],
      [248,116,7,238,115,7],[246,126,9,236,144,6],[216,120,18],[145,96,61],[91,135,49]);
    const edge=grad(c,109,25,121,88,'#f6ac65','#bd7243','#8a4c34','#663830');
    r.contour(edge,null,0,[37+drift*.53,81-tip,11],[65,87,18,81,62,20],
      [71,86,24,52,87,20],[81,90,19],[59,99,16,45,91,16]);
    r.contour(edge,null,0,[58+drift*.72,45-tip,10],[91,57,23,114,42,23],
      [84,64,22,67,62,15]);
    r.contour(edge,null,0,[85+drift,26-tip,11],[116,36,19,134,17,17,172,49,32],
      [144,36,29,128,44,24,101,41,20],[113,49,26]);
    r.contour(grad(c,141,16,182,54,'#ffb869','#a8663d','#553139'),null,0,[138+drift,13-tip,15],[167,19,33,190,36,43,207,69,34],
      [184,40,44,147,29,27]);
    r.contour(edge,null,0,[191+drift*.68,22+tip,10],[216,45,31,222,72,23],
      [205,49,29],[207,55,24]);
    r.contour(edge,null,0,[232+drift*.44,38+tip,10],[243,74,14,226,82,21],
      [232,68,25,224,53,19]);
    r.contour(edge,null,0,[250,77,9],[248,98,14,225,102,32],[235,97,30,240,92,25]);
    r.contour('#ffc477',null,0,[233,107,17],[253,103,23,254,117+tip,12],
      [249,111,19,237,112,23]);
    r.contour('#845342',null,0,[39,107+tip,8],[83,110,24,95,84,38],
      [69,120,24,52,115,13]);
    // Taper individual copper reflections along the direction of growth.
    c.save();c.globalAlpha=.64+.36*r.near;
    r.contour('#f9c785',null,0,[40+drift*.77,80-tip,11],[57,82,16,69,76,15],[54,87,18]);
    r.contour('#edac6b',null,0,[60+drift*.78,47-tip,11],[74,52,16,91,53,18],[75,59,23]);
    r.contour('#ffcc77',null,0,[91+drift*.87,29-tip,11],[107,36,23,126,30,26,145,35,39],
      [112,34,36,104,41,20]);
    r.contour('#ffe299',null,0,[142+drift*.97,15-tip,9],[165,20,19,179,32,28],[158,21,32,150,22,28]);
    r.contour(null,'#683832',1.8,[83,37-tip,21],[127,44,36,154,16,29,181,47,37]);
    r.contour('#301620',null,0,[71,60,18],[87,62,24,107,48,29],[122,49,32],[85,71,26]);
    r.contour(null,'#241421',2.4,[50,88,21],[80,91,25,80,54,23,119,63,38]);
    r.contour(null,'#1c1020',1.4,[42,110,15],[76,107,21,76,85,31,104,79,41]);
    r.contour(null,'#fcaf63',2.1,[42,108,15],[55,114,15,62,111,24]);
    c.restore();
    c.save();c.globalAlpha=.56+.44*max(r.key,r.hot);
    r.contour('#ffcc77',null,0,[197+drift*.61,26+tip,12],[214,47,19,219,66,33],
      [211,50,27],[212,57,38]);
    r.contour(null,'#ffa852',2.66,[232+drift*.44,40+tip,11],[244,63,16,234,80,23]);
    r.contour(null,'#ffb867',2.2,[251,77,5],[245,95,24,234,99,31]);
    c.restore();
  }

  function temples(c,r){
    // Ear, inner helix and short lock in front of it.
    r.plane(104,172,90,-.02);
    pen(c,'M-10 -25 C-29 -17 -16 18 2 23 Q16 29 24 12 L21 -1 Q9 -33 -10 -25Z',
      grad(c,-12,6,14,-9,'#a6462c','#ed8950','#ffc18b','#df793e'),dark,4.6);
    pen(c,'M-9 0 C-8 -18 4 -14 12 0 Q1 0 11 11 Q2 14 0 3 Q-4 -1 4 -4 Q-4 -7 -9 0Z','#622520',dark,2.1);
    pen(c,'M-14 -7 Q-11 -22 1 -18 L9 -12 Q-8 -20 -14 -7Z','#ffde93');
    pen(c,'M-2 15 Q7 19 13 12 Q9 23 -2 15Z','#f4ac72');
    pen(c,'M-5 16 L-8 12 L-7 16Z','#9f4b39');
    c.restore();
    r.contour(grad(c,117,129,130,176,'#0e0b14','#4c3030','#25151a'),black,3.6,
      [76,137,58],[139,121,82],[132,146,91,133,173,93],
      [123,168,92],[128,178,94],[119,174,94,115,159,99],
      [109,148,91,98,143,84,90,155,83],[84,162,69],[82,147,65]);
    r.contour('#684242',null,0,[124,143,90],[130,138,88],[127,162,94]);
  }

  function band(c,r){
    // Cloth in three-quarter view. The folds converge towards the knot.
    r.contour('#781722',black,4.6,[64,134,35],[74,130,46],[89,147,64],
      [72,158,54],[62,158,31],[56,149,25]);
    r.contour('#f65239',null,0,[61,144,29],[69,135,47],[66,153,41]);
    r.contour(grad(c,67,142,234,116,'#61152b','#a71924','#bf1622','#e1271f','#be1722'),dark,5.2,
      [68,133,55],[96,110,79,157,93,76,210,106,47],[229,108,27,234,117,12],
      [234,130,12,230,146,15],[195,135,56,131,129,98,68,155,51]);
    c.save();c.clip();
    r.contour('#741420',null,0,[66,133,61],[106,116,89,138,116,84],
      [113,119,87],[170,110,84],[129,112,88,102,130,84],[121,129,87],[71,146,59]);
    r.contour('#5e1326',null,0,[59,150,56],[96,137,87,146,130,90,174,132,80],
      [150,132,87],[201,132,67,226,141,23],[238,143,8],[232,152,12],[131,156,94],[68,164,50]);
    r.contour('#ff5f38',null,0,[72,134,55],[107,107,91,182,99,80,219,110,33],
      [168,107,78,126,114,96,72,139,56]);
    r.contour('#e9583a',null,0,[72,148,66],[101,137,86,133,132,89],[73,151,58]);
    // Cloth, turn-back seam and a thread pulled out by the knot.
    r.contour(null,'#fc684766',1.8,[75,143,58],[139,116,94,189,136,68]);
    r.contour(null,'#680f25aa',1.3,[122,127,83],[162,125,94,205,127,64]);
    r.contour('#991627',null,0,[119,117,86],[141,112,89],[157,103,84],[129,124,89]);
    r.contour(null,'#ff9348',1.4,[79,131,69],[91,126,78]);
    for(let i=0;i<5;i++){
      const x=86+i*8,y=142-2.67*i,z=76+i*4;
      r.contour(null,'#fd90745e',1.23,[x,y,z],[x+5,y-1.6,z+3]);
    }
    for(const delta of [0,11]){
      const z=53-delta*1.6,u=211+delta;
      r.contour('#80161a',null,0,[u-4,106,z+3],[u+5,108,z],[u+1,145,z],[u-8,144,z+6]);
      r.contour('#e99929',null,0,[u-2,106,z+4],[u+5,107,z],[u+1,143,z],[u-6,141,z+7]);
      r.contour('#ffdf6e',null,0,[u,106,z+1],[u+5,109,z],[u+1,138,z],[u-3,136,z+6]);
    }
    c.restore();
  }

  function crest(c,r){
    // Locks crossing the front of the band. The tips lag behind the roots.
    const d=r.wind*6,w=r.wave;
    r.contour(grad(c,134,42,158,124,'#4e3535','#392634','#281a22','#160e1b'),black,3.8,
      [77,112+w,65],[110,89,85,91,67,48,143,54,60],[112,66,73],
      [149,30,61,195,53,56,216,94,34],[231,81,35,233,78,26],
      [226,93,26,231,96,23,215,110,37],[180,99,81,158,105,95,137-d,128+w,86],
      [136,113,89,144,106,91],[119,109,91,99-d,125+w,88],
      [96,119,79,99,111,85],[65,135+w,51],[68,124,61,85,106,72]);
    r.contour(grad(c,142,38,195,113,'#7d5140','#553836','#31202a'),null,0,
      [102,84,66],[146,33,66,183,43,48,207,96,49],[193,72,65,161,65,73,137,69,69],
      [153,70,72],[118,71,77]);
    r.contour('#946042',null,0,[125,58,66],[160,35,62,185,52,54,199,70,49],
      [168,47,63,148,52,71],[155,55,72]);
    r.contour('#35252b',null,0,[111,82,85],[172,71,84,191,79,79,201,101,64],
      [158,85,84,135,94,83,104-d,115+w,86],[113,101,81],[80,118+w,63]);
    r.contour('#67413a',null,0,[116,83,79],[162,61,74,186,72,79,195,90,64],[169,77,85,131,81,84]);
    r.contour(null,'#1b111b',2.45,[99-d,115+w,87],[126,88,84,175,79,81,189,105,74]);
    r.contour('#4c2c32',null,0,[140-d*.44,119+w*.3,85],[156,82,92,198,84,74,194,105,70],[172,98,88,155,105,91]);
    r.contour('#ad664a',null,0,[148,108,87],[165,89,87,181,99,77],[163,98,86]);
    r.contour('#47292a',null,0,[230,68,31],[211,76,45,218,101,42],[219,92,39]);
    r.contour(null,'#f3a761',2.25,[231,75,27],[211,87,43,219,92,33,214,105,40]);
    r.contour(null,'#231721',2.2,[110,90,81],[142,69,87,164,88,84,168,89,82]);
    r.contour(null,'#28141f',1.7,[152,66,79],[182,58,65,191,85,72]);
    r.contour(null,'#22121b',1.6,[146,70,69],[118,69,78,100,103,78,87,111,67]);
    r.contour(null,'#6e413c',2.1,[106,95,84],[134,84,81,161,85,92]);
    r.contour(null,'#955843',1.8,[124,64,76],[141,54,76,164,61,73]);
    r.contour(null,'#62403d',2.4,[105,76,67],[94,87,64,83,103,65]);
    r.contour(null,'#714534',1.7,[119,107,94],[130,99,93,144,102,88]);
    if(r.near>.02){
      c.save();c.globalAlpha=r.near*.78;
      r.contour(null,'#ffca73',3.3,[48,108+w*.8,29],[69,111,32,89,90,46]);
      r.contour(null,'#ffc075',2.7,[72,129+w,61],[81,104,75,92,101,77]);
      r.contour(null,'#ffb85c',2.91,[67,143,43],[85,132,71]);
      r.contour(null,'#efa460',2.8,[78,161,64],[77,179,73,71,186,57]);
      c.restore();
    }
    const hot=r.bounce;
    if(hot>.03){
      c.save();c.globalAlpha=hot;
      r.contour('#ffe091',null,0,[223,86,24],[243,74,18],[228,96,23]);
      r.contour(null,'#ffe9a7',3.2,[233,113,18],[228,146,17],[203,141,56]);
      r.contour(null,'#fff6b8',2.9,[216,179,45],[224,188,42],[219,191,44]);
      r.contour(null,'#ffc274',3.4,[99,188,88],[109,196,94,125,185,92]);
      c.restore();
    }
  }

  function draw(c,m,p,k){
    const r=face;
    r.set(c,m);c.save();c.translate(p[0],p[1]);c.rotate(m.tilt);
    c.scale(k,k);c.translate(-132,-204);
    c.lineJoin='round';c.lineCap='round';
    back(c,r);
    skin(c,r);eyes(c,r);mouth(c,r);
    temples(c,r);band(c,r);crest(c,r);
    c.restore();r.c=null;
  }

  global.AlexSculpt={draw,lighting};
})(window);
