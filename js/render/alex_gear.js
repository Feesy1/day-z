// Foreground fittings of the original suit. Glove sockets, steel plates
// and webbing are drawn in the same local space as the joint solver.
(function(global){
  'use strict';
  const {pr,clip,mix}=global.AlexMotion;
  const {max,sin,cos}=Math;
  const edge='#100e17',shine='#fff5bd';
  const paths=new Map();
  function mark(c,d,f,k,w=1.6){
    let p=paths.get(d);
    if(!p){
      p=new Path2D(d);
      paths.set(d,p);
    }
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
  function rivet(c,x,y,r){
    oval(c,x,y+1,r+.94,r+1.4,edge);
    oval(c,x,y,r,r,'#767277');
    oval(c,x-1,y-.82,r*.86,r*.56,'#b3a68e');
    oval(c,x-1,y-r*.48,r*.57,r*.18,shine);
  }

  // Paint an invariant patch just once at a higher density than the
  // animated 0.45x canvas. Apply joint rotation and compression afterwards.
  const plates=new Map();
  function patch(c,id,x,y,w,h,body,near){
    let sheet=plates.get(id);
    if(!sheet){
      sheet=document.createElement('canvas');
      sheet.width=Math.ceil(w*1.25);sheet.height=Math.ceil(h*1.25);
      const q=sheet.getContext('2d',{willReadFrequently:true});
      q.scale(sheet.width/w,sheet.height/h);q.translate(-x,-y);
      q.lineJoin='round';q.lineCap='round';
      body(q,near);
      plates.set(id,sheet);
    }
    c.drawImage(sheet,x,y,w,h);
  }

  // Positions relative to the wrist. The controls on the drawings have
  // different heights, even between two versions of the same model.
  // X, Y, position of the curled fingers, alternate X/Y for other skins.
  const touch={
    pistol:[108,-17,1],deagle:[94,-15,-2],uzi:[96,-18,0,97,-17],
    doublebarrel:[105,-7,0,98,-2],spas12:[99,-30,-2,110,-12],
    mp5:[95,-9,0],ak47:[98,-20,-4,97,-19],m4laser:[101,-14,0],
    crossbow:[112,-8,3,95,-5],flamer:[92,-22,-3],
    scar:[96,-17,-3],cryo:[93,-12,-6,94,-13],sniper:[88,-14,-2],
    grenadelauncher:[108,-9,3,105,-8],m249:[106,-14,4,103,-13],
    minigun:[88,-9,-5],rpg:[85,-15,-3],railgun:[104,-17,4],
    tesla:[89,-13,-5,86,-10],plasma:[111,-25,2],
  };
  function wrap(c,near){
    // Wound red cotton rotates over a dark cuff. Leave a strip of shadow
    // under each turn of cloth, including when the palm turns downwards.
    mark(c,'M-24 -20 Q-18 -26 18 -25 L23 23 L-18 25Z','#3c1722',edge,2.1);
    const dye=near ? grad(c,0,-28,0,29,'#ffb054','#e4452c','#a41a20','#6b1121','#350f21')
      : grad(c,0,-28,0,29,'#b86a43','#892f25','#5c1420','#260e1b');
    for(let j=2;j>=0;j--){
      c.save();c.translate(-20+10*j,0);c.rotate(-.083+.103*j);
      mark(c,'M1 -22 Q6 -29 14 -26 C9 -11 9 10 16 24 L6 26 Q-4 19 1 -22Z',dye,edge,2.2);
      mark(c,'M4 -22 L12 -25 L5 -18 L2 -12 Z',near?'#ef8045':'#b45333');
      mark(c,'M3 9 L9 1 L4 14 L11 12 L4 20Z','#460d224c');
      c.restore();
    }
  }

  function fit(c,near){
    const hi=near?'#9b7955':'#665961';
    mark(c,'M17 -24 Q24 -36 43 -40 L66 -39 Q77 -21 71 16 L62 29 Q28 31 14 18 Q9 -4 17 -24Z',
      grad(c,33,-41,45,33,hi,'#443037','#241b28','#120f1b'),edge,3.8);
    mark(c,'M21 -22 L29 -15 L29 19 L20 13 L22 4 L17 -6Z','#140f19');
    mark(c,'M18 -21 Q31 -38 54 -38 L33 -30 L21 -15 Z',near?'#cc874a':'#704e45');
    // Moulded guard, stitched gusset and catches on the back of the hand.
    mark(c,'M22 -13 L44 -28 L51 -25 L50 14 L44 18 L23 15Z',
      grad(c,21,-24,36,13,'#66565b','#38313e','#211d2b'),edge,2.2);
    mark(c,'M24 -12 L43 -25 L48 -23 L42 -22 L24 -9Z','#ad8664');
    mark(c,'M27 8 L42 10 L42 13 L27 11Z M28 0 L40 -1 L41 2 L28 3Z','#110c18');
    mark(c,'M37 -16 L31 -10 L36 -9 L40 -12 L42 -19 Z','#26232c');
    rivet(c,43,9,2.8);
    mark(c,'M21 19 L44 23 L34 25 L27 24Z','#574042');
    mark(c,'M36 -28 L50 -32 L52 3 L45 21 L43 29 L57 30 L72 21 L69 -30 L59 -36 L41 -36Z','#1d1422');
  }
  function curled(c,near){
    const t=near?grad(c,0,-8,0,7,'#ffba7b','#f59759','#c5673a','#762521')
      :grad(c,0,-8,0,7,'#bf8657','#9c523b','#692721','#351721');
    const pad=grad(c,51,-8,73,4,'#615358','#3f3135','#1a1420');
    mark(c,'M51 -10 L81 -10 Q93 -9 93 -2 L91 5 Q87 11 66 8 L53 8Z',edge,edge,2.9);
    mark(c,'M65 -8 L83 -8 Q92 -7 91 0 Q91 7 82 7 L64 6Z',t);
    mark(c,'M82 6 Q89 2 89 -4 Q93 5 87 7Z','#57251c');
    mark(c,'M82 -7 L87 -6 L89 -2 L82 -4 Z','#ffcc87');
    mark(c,'M51 -10 H75 L79 -5 L77 7 L71 9 H52Z',pad,edge,1.9);
    mark(c,'M74 -8 Q75 2 72 8',null,'#17101c',2);
    mark(c,'M76 -6 Q78 1 74 6',null,'#987454',1.25);
    oval(c,62,-1.8,10.6,8.4,edge);oval(c,62,-1.7,9,7,pad);
    mark(c,'M53 -3 Q59 -12 68 -5 L61 -6Z','#926f58');
  }
  function trigger(c,tx,ty,near,power,heat){
    c.save();c.translate(55,-26);
    // Straight when carried. The middle joint bends and the fingertip
    // moves inward when the shot goes off.
    const dx=tx-55,dy=ty+26;
    const angle=Math.atan2(dy,dx);
    const reach=Math.sqrt(dx*dx+dy*dy);
    const fold=clip(power*.84+.039*max(0,51-reach));
    c.rotate(angle-.19*fold);c.scale(clip(reach/50,.58,1.35),1);
    mark(c,'M-4 -9 L25 -10 L31 -6 L30 8 L18 9 L-1 8Z',
      grad(c,0,-9,0,9,'#806155','#453438','#211622','#120f16'),edge,2.4);
    mark(c,'M-2 -8 H25 M23 -6 Q29 0 23 7',null,near?'#a48162':'#6d5645',1.37);
    c.save();c.translate(25,-.2);c.rotate(.42*fold);
    mark(c,'M-1 -8 L16 -8 Q26 -7 27 1 L24 8 L-2 7 Q2 -1 -1 -8Z',
      grad(c,0,-9,0,9,heat>.4?'#ffeaa6':'#ffb576','#f19657','#b25331','#65232a'),edge,2.3);
    mark(c,'M7 -6 L17 -6 L24 -2 L15 -4Z','#ffd489');
    mark(c,'M12 1 L15 6 L12 5Z M20 6 L24 0 L24 6Z','#8d3926');
    c.restore();
    oval(c,6,-1,11,9,edge);oval(c,6,-1,9.3,7.3,grad(c,0,-9,2,7,'#785849','#362832','#17141d'));
    mark(c,'M0 -4 Q4 -9 12 -5 L5 -6Z','#c28852');
    c.restore();
  }

  function palm(c,near){wrap(c,near);fit(c,near);}
  function hand(c,m,a){
    const skin=m.skin,id=skin?.id;
    const row=touch[id];
    if(!row||a.hand!=='fist'||!(a.near?m.gun:m.second))return false;
    const near=a.near;
    const p=skin.player||{};
    const own=!m.dual||!!((p.kickPhase||0)%2)===!near;
    const click=own?clip(p.shotKickAnim||0):0;
    const flash=own?clip((p.muzzleFlash||0)/.074):0;
    const aim=p.reloading||p.downPose ? 0:clip((p.shotIdleTimer||0)*6+click+flash);
    const newArt=skin.level>1&&row.length>3;
    const x=(newArt?row[3]:row[0])-click*4;
    const y=(newArt?row[4]:row[1])+click*1.9;
    const grip=row[2];
    const w=pr(a.wrist);
    c.save();c.translate(w[0],w[1]);c.rotate(a.pitch);
    c.lineJoin='round';c.lineCap='round';
    if(!near)c.globalAlpha=.97;
    patch(c,near?'palm':'backhand',-28,-44,115,82,palm,near);
    for(let i=2;i>=0;i--){
      c.save();c.translate(grip-i*1.35-click*(1+i*.36),-9+13.65*i);
      c.translate(61,0);c.rotate(.024+.038*i-.04*click);c.scale(1-i*.063,1-.114*i);c.translate(-61,0);
      patch(c,near?'knuckle':'farKnuckle',46,-14,54,30,curled,near);c.restore();
    }
    trigger(c,mix(105+grip,x,aim),mix(-32,y,aim),near,click,flash);
    if(flash>.07&&global.VfxSystem?.reduced!==true){
      c.globalAlpha=flash*.74;
      mark(c,'M19 -24 L39 -37 L58 -38 M-16 -23 L8 -26',null,'#ffba64',2.8);
    }
    c.restore();
    return true;
  }

  // The sleeve rolls underneath the guard. Position both from the upper
  // arm itself so the chevrons never slide onto an exposed elbow.
  function sleeve(c){
    const seam=grad(c,-57,-54,45,11,'#4e3632','#443237','#221d29','#171420','#211b26');
    mark(c,'M-41 56 C-50 38 -65 22 -55 -13 Q-43 -54 -4 -52 Q45 -56 53 -15 Q61 18 42 57 Q-11 38 -41 56Z',seam,edge,4);
    mark(c,'M-52 -16 L-39 24 L-12 17 L-40 36 L-47 50 L-57 24Z','#12121d');
    mark(c,'M-51 -19 L-52 14 L-45 18 L-54 23 L-55 -4Z','#ac7951');
    // Soft hem of the black shirt. The folds shorten on the inside of
    // the elbow. Opposite and near sleeves are intentionally different.
  }
  function hem(c){
    c.save();
    for(let i=0;i<2;i++){
      c.save();c.translate(i*2,13*i);c.scale(1-.062*i,1);
      mark(c,'M-48 21 Q-24 8 24 19 L47 15 Q58 31 44 45 C23 31 -21 29 -49 44 Q-63 30 -48 21Z',
        grad(c,-49,17,50,24,'#553c38','#2a212d','#17131c','#44313a'),edge,3.8);
      mark(c,'M-54 30 Q-32 10 5 21 Q-30 20 -52 35Z','#795045');
      mark(c,'M-52 36 Q-15 17 21 29 Q-14 23 -49 40Z','#322530');
      mark(c,'M-52 32 Q-44 24 -29 23 L-43 27 L-51 36Z','#fbab5a');
      mark(c,'M15 22 L44 18 L39 26 L51 26 L43 33 Q40 26 15 22Z','#110f19');
      c.restore();
    }
    c.restore();
  }

  // Cylindrical steel shoulder piece. The local y axis runs down the arm.
  // Turning exposes a different part of the convex surface. The two
  // stripes, outer lip and fasteners are all projected on that surface.
  function shoulder(c,m,a,s,phi){
    c.save();c.translate(s[0],s[1]);c.rotate(phi-.075);
    c.lineJoin='round';c.lineCap='round';
    patch(c,'shirt',-63,-60,125,124,sleeve);
    c.save();c.translate(0,clip((a.pitch+.3)*.116,-.27,.27)*8);
    patch(c,'seam',-62,11,122,53,hem);c.restore();
    const yaw=clip(-.012*m.yaw-.22*m.turn+.09*m.pat+.13*m.brace+.092*m.shove,-.51,.56);
    const bend=.09+.051*m.lean-.058*phi;
    const px=(angle,b=0)=>(55+b)*sin(yaw+angle)-1.9;
    const py=(angle,y,b=0)=>y+(44+b)*cos(yaw+angle)*bend;
    function trace(seq,fill,line,width=2,b=0){
      c.beginPath();
      for(let j=0;j<seq.length;j+=2){
        const angle=seq[j],x=px(angle,b),y=py(angle,seq[j+1],b);
        if(!j)c.moveTo(x,y);else c.lineTo(x,y);
      }
      if(fill){c.closePath();c.fillStyle=fill;c.fill();}
      if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke();}
    }
    const hot=m.cast.hot,shine=m.cast.key,back=m.cast.near;
    const roll=clip(-.41-.56*yaw+.37*hot+.27*shine-.34*back,-.86,.64)*48;
    const front=grad(c,roll-41,-19,roll+56,-1,'#241b28','#60433c','#4f4747','#3a3541','#2c2835','#241b29','#121220');
    // Cast the lower edge across the soft shirt.
    trace([-1.26,-34,-.88,-51,-.25,-53,.72,-49,1.21,-33,1.21,6,.83,19,.17,26,-.77,22,-1.23,9],
      '#0e0a17bb',edge,2.2,-1);
    trace([-1.25,-34,-1.08,-41,-.56,-50,-.13,-53,.44,-51,.94,-43,1.20,-31,
      1.18,7,.71,16,.22,20,-.77,16,-1.18,8],front,edge,3.8,1);
    trace([-1.23,-26,-.98,-37,-.67,-43,-.25,-49,.47,-46,.94,-40,1.18,-29,
      .76,-42,.07,-48,-.41,-45,-.92,-32,-1.12,-6],'#c1926a',null,0,1.2);
    trace([-1.12,3,-.56,13,.17,16,.71,12,1.13,3,.78,15,.19,19,-.74,15,-1.13,7],
      '#685047',edge,1.1,1.4);
    trace([-.91,-33,-.57,-39,.02,-43,.63,-37,.93,-27,.88,0,.49,9,.09,13,-.54,10,-.91,3],
      grad(c,-39,-31,41,-5,'#392c33','#4b3b37','#322b33','#241f2a'),edge,2.1,1.6);
    trace([-.76,1,-.76,-27,-.33,-39,.13,-40],null,'#ad7f59',1.45,1.8);
    for(let n=0;n<2;n++){
      const y=-35+n*16;
      trace([-.514,y,.013,y+12,.53,y-1,.514,y+12,.03,y+25,-.514,y+13],
        grad(c,px(-.49),y,px(.55),y+9,'#b36324','#f1a42b','#ffca45','#d88825'),edge,2.5,2.8);
      trace([-.45,y+3,.01,y+14,.48,y+2],null,'#ffe081',1.75,3.1);
      trace([-.45,y+10,.018,y+22,.48,y+10],null,'#a7642e',1.2,3.3);
    }
    for(const dir of [-1,1]){
      const k=dir*1.013;
      rivet(c,px(k,2),py(k,-21,2),3.14);rivet(c,px(k,2),py(k,.25,2),2.72);
    }
    trace([-.74,-23,-.52,-32,-.67,-22,-.59,-24,-.71,-18],'#d49c6d',null,0,3.4);
    trace([.24,6,.44,0,.38,0,.31,5],'#ad886e',null,0,3.42);
    trace([-1.11,-37,-.84,-45,-.52,-49],null,'#ffa852',2.8,2);
    if(hot>.03||shine>.07){
      c.globalAlpha=clip(hot+.63*shine);
      trace([.39,-47,.88,-43,1.16,-29,1.14,1],null,'#ffb152',3.3,2);
      trace([.43,-40,.77,-36,.98,-28],null,'#ffd680',1.98,2.7);
      trace([.11,-18,.48,-28],null,'#fffaae',1.87,3.8);
    }
    c.restore();
  }

  // A pair of ceramic inserts rides over the flexible undershirt.
  // The chest, waist and upper arm have separate axes at full stride.
  function clasp(c,light){
    c.save();
    mark(c,'M-19 -13 H12 L19 -8 L17 16 L13 19 H-16 L-22 13 Z',
      '#281822',edge,2.4);
    mark(c,'M-20 -17 H14 L20 -10 V12 L14 16 H-16 L-21 12 Z',
      grad(c,-5,-16,11,14,'#b39473','#6c6464','#544952','#3d3544'),edge,2.1);
    mark(c,'M-18 -14 L13 -14 L16 -11 H-16 L-17 10 L-19 9 Z',light>.48?'#ffe5a7':'#dbc6a0');
    mark(c,'M-13 -8 L13 -8 L12 8 L-14 8 Z',edge,edge,2);
    mark(c,'M-12 -4 L12 -5 L11 4 L-12 5 Z',
      grad(c,0,-6,0,6,'#56212a','#aa2823','#651627'));
    rivet(c,15,10,1.84);c.restore();
  }

  function mail(c,glints){
    const brass=grad(c,9,-145,70,-52,'#927053','#6a5353','#514248','#332839');
    for(let i=0;i<3;i++){
      c.save();c.translate(i*1.14,-148+i*54);c.scale(1-.077*i,i?.78:1);
      mark(c,'M-4 9 L6 0 L64 1 L75 10 L76 32 L69 46 L7 51 L-3 42Z',edge,edge,3.8);
      mark(c,'M1 7 L8 0 L64 1 L72 9 L70 36 L64 42 L9 46 L0 37Z',brass,'#170f18',2);
      mark(c,'M2 9 L8 1 L64 2 L70 8 L62 6 L9 5 L4 14 L3 28Z',
        glints?'#fac581':'#a78868');
      mark(c,'M1 30 L9 39 L64 37 L70 30 L68 39 L63 43 L8 46 L2 39Z','#1a1924');
      mark(c,'M42 3 L45 40 M9 15 L26 13 M12 20 L24 19',null,'#18131d',3);
      mark(c,'M45 6 L48 39 M11 17 L24 15',null,'#86664ebd',1.45);
      if(!i){rivet(c,58,14,2.56);rivet(c,59,28,2.6);}
      c.restore();
    }
  }
  function straps(c){
    // Two red straps, with light catching the woven outer edge.
    mark(c,'M-32 -170 L-1 -170 C6 -100 -17 -42 -15 12 L-45 12 Q-24 -102 -32 -170Z',
      grad(c,-39,-99,-3,-95,'#4e1422','#972622','#b72d25','#671222'),edge,2.7);
    mark(c,'M-29 -153 Q-24 -133 -33 -52 L-30 -113Z','#ee6643');
    mark(c,'M73 -166 L94 -164 Q107 -134 85 -54 L76 -2 L58 4 Q80 -108 73 -166Z',
      grad(c,74,-119,99,-111,'#5d1622','#972421','#651526'),edge,2.7);
    mark(c,'M92 -154 Q99 -116 84 -62 Q95 -121 88 -150Z','#f35f36');
    // Needle highlights run along the outside stitch of both straps.
    mark(c,'M-27 -142 Q-26 -80 -39 -16 M-20 -140 Q-18 -81 -31 -40 M81 -125 Q91 -117 71 -17',
      null,'#f791664f',1.03);
    mark(c,'M-28 -44 L-24 -47 L-29 -42 L-25 -37 L-34 -42Z','#e47442');
    mark(c,'M-11 -105 L-10 -119 L-11 -80 L-20 -34 L-15 -47Z','#4a101d');
    mark(c,'M78 -61 L88 -53 L77 -57Z','#d75231');
  }

  function bib(c,m,p){
    const y=clip(m.yaw/39,-1,1),t=m.drift;
    const rise=sin(t*1.264)*2.71*(1-m.motion)-2.5*m.brace;
    const light=m.cast;
    c.save();c.translate(p[0],p[1]);c.rotate(m.lean);
    c.lineJoin='round';c.lineCap='round';
    c.save();c.translate(y*4,0);
    // Upper mounting seam. The webbing moves against the belt.
    mark(c,'M-7 -160 Q37 -172 85 -155 L80 -75 L62 1 L-3 -1Z','#201823',edge,2.91);
    mark(c,'M-2 -158 Q36 -165 72 -155 L70 -150 L7 -152 Z','#5c4337');
    c.save();c.translate(y*4,rise);
    c.transform(1+.024*y,-.026*y,.023*y,1,0,0);
    patch(c,light.hot>.48?'litMail':'mail',-9,-157,93,163,mail,light.hot>.48);
    c.restore();
    patch(c,'harness',-49,-176,160,197,straps);
    c.save();c.translate(-16+y*1.4,-153+rise);
    patch(c,light.near>.48?'nearBrass':'left',-26,-20,49,44,clasp,light.near);c.restore();
    c.save();c.translate(83,-148+rise);c.scale(.74,1);
    patch(c,light.key>.48?'nearBrass':'left',-26,-20,49,44,clasp,light.key);
    c.restore();
    c.restore();
    // The projected arm and the head cast moving shadows onto the cloth.
    const arm=m.arms[1],s=pr(arm.shoulder),elbow=pr(arm.elbow),wrist=pr(arm.wrist);
    c.clip(mark(c,'M-105 -186 L-73 -240 L20 -239 L70 -200 Q114 -135 81 -69 L68 4 L-74 4Z'));
    const e=cos(m.lean),j=sin(m.lean);
    c.transform(e,-j,j,e,-e*p[0]-j*p[1],j*p[0]-e*p[1]);
    const d=(light.near-light.key)*19-light.hot*13;
    c.beginPath();c.moveTo(s[0]+d,s[1]+13);c.lineTo(elbow[0]+d,elbow[1]+12);c.lineTo(wrist[0]+d,wrist[1]+13);
    c.strokeStyle='#100c1e49';c.lineWidth=83;c.stroke();
    c.strokeStyle='#0a081944';c.lineWidth=58;c.stroke();
    const neck=pr(m.head);
    c.translate(neck[0],neck[1]);c.rotate(.19*m.tilt);
    oval(c,20+d,-4,109,66,'#150c1b67');oval(c,31+d,-14,97,62,'#110e194c');
    c.restore();
  }

  global.AlexGear={hand,shoulder,bib};
})(window);
