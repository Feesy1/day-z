// Alex is drawn on paper at a fixed scale. Bake the clean ink once, then
// place each cel at its own pivot. The drawing is shared by the field,
// weapon preview, effects and portraits, including the Canvas-only renderer.
(function (global) {
  'use strict';
  const unit=2.64;
  const ink='#080410', shade='#421931', gold='#ffad28', sun='#ffe370';
  function pens(c){
    c.lineJoin=c.lineCap='round';
    function p(d,fill,weight=0,line=ink){
      const path=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(path);}
      if(weight){c.lineWidth=weight;c.strokeStyle=line;c.stroke(path);}
      return path;
    }
    const l=(d,k=ink,w=1.6)=>p(d,null,w,k);
    function oval(x,y,a,b,color){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill();
    }
    function g(x,y,u,v,...colors){
      const fill=c.createLinearGradient(x,y,u,v);
      colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v));
      return fill;
    }
    return {p,l,oval,g};
  }
  // Rasterising strokes only at load time makes their weight independent of
  // the canvas backing store. Extra space protects outside strokes at a turn.
  function cel(x,y,w,h,paint,k=unit,rest=0){
    const art=document.createElement('canvas'),sheet=document.createElement('canvas');
    // Resolve subpixel brushwork once before the character starts moving.
    // The compact plate is also cheaper to rotate on a phone.
    sheet.width=Math.ceil(w*1.6);
    sheet.height=Math.ceil(h*1.6);
    art.width=sheet.width*2;art.height=sheet.height*2;
    const g=art.getContext('2d');
    g.scale(art.width/w,art.height/h);
    g.translate(-x,-y);
    paint(pens(g),g);
    const dest=sheet.getContext('2d');
    dest.drawImage(art,0,0,sheet.width,sheet.height);
    art.width=art.height=1;
    return function draw(c,a,b,r=0,s=1,t=s){
      c.save();
      c.translate(a,b);
      if(r)c.rotate(r);
      c.scale(k*s,k*t);
      if(rest)c.rotate(-rest);
      c.drawImage(sheet,x,y,w,h);
      c.restore();
    };
  }
  // A part is drawn in the coordinate system of its rest pose. Scaling
  // along the bone before undoing that angle keeps the ink weight at bends.
  const lineUnit=2.94;
  const part=(x,y,w,h,paint,rest=0)=>cel(x,y,w,h,paint,lineUnit,rest);
  function face({p,l,g}){
    // The ear and cheek catch the sky. The neck turns back toward the
    // collar, with a warmer rim above the shirt and a deep jaw shadow.
    p('M-16 -23L11 -18L14 12L19 19L21 30Q17 33 11 30C2 27 -12 14 -19 6Z',g(-13,1,7,23,'#f37139','#c9502e','#88352d'),3.6);
    p('M-17 1Q-9 13 14 26L18 29C9 29 -15 12 -17 5Z','#f78340');
    p('M-33 -36L-40 -26L-34 -28L-35 -11L-28 -11Q-26 -2 -12 2L8 -10L31 -45Z','#341220',3.65);
    p('M-32 -30Q-34 -18 -27 -14L-25 -22L-15 -28Z',gold);
    p('M-16 -32Q-3 -42 32 -38L49 -31L49 -19L47 -8L43 1L41 10Q40 19 34 20L22 20Q16 20 9 16L-4 9Q-9 6 -10 -4C-22 2 -38 -11 -29 -25Q-24 -34 -16 -32Z',g(-18,-31,-2,8,'#ec7e43','#d46b3c','#bc5233','#c65d3b'),3.6);
    p('M2 -32L46 -25L47 -16L44 -8L41 7Q40 16 35 18Q31 20 22 18Q7 11 7 3L6 -3L1 -8Z',g(0,-26,1,18,'#ee8046','#ff9754','#ffa65f','#fa9b61'));
    p('M-1 -29L6 -30L8 -25L7 -17L1 -20L2 -12L-1 -9Z','#cf6035');
    p('M2 -22L16 -23L19 -15L25 -10Q15 -4 10 -12L8 -18L2 -19Z','#b85132');
    p('M9 -11Q15 -5 23 -6Q17 -4 12 -7Z','#e77844');
    p('M-13 -6Q-25 0 -29 -15C-28 -30 -18 -33 -14 -24L-10 -12L-11 -7Z',g(-24,-26,-19,-5,'#ffb34e','#f48d4a','#e97d45'));
    p('M-29 -14Q-31 -29 -21 -28Q-14 -28 -13 -18Q-19 -31 -29 -14Z','#ffcb5c');
    p('M-25 -20C-24 -26 -15 -25 -14 -16Q-19 -17 -16 -11Q-23 -9 -25 -20Z','#a13a2b');
    p('M-25 -18C-24 -27 -16 -27 -13 -18L-14 -15Q-20 -17 -16 -12L-17 -10Q-23 -13 -19 -18L-16 -19Q-20 -24 -25 -18Z','#300e18');
    p('M-17 -32L8 -36L1 -28Q-1 -21 0 -12Q-1 -7 -8 -10L-10 -25Z','#3c151e',2.45);
    p('M-8 -25L-3 -27L-3 -12L-6 -12Z','#56212a');
    p('M31 -4L36 -4L40 -5L40 -1L36 2L32 0Z','#eb793c');
    p('M30 -8L35 -11L38 -6L40 -6L36 -4Z','#ffae5d');
    p('M31 -2L36 -1L41 -3L38 0L36 2L35 0L32 0Z','#381015',.84,'#46131a');
  }
  function eyes({p,l,g,oval},mode){
    const shut=mode===1,tense=mode===2,low=mode===3;
    if(!shut){
      p('M11 -23C7 -17 12 -8 19 -8Q26 -7 32 -14L27 -18Z',g(0,-20,0,-9,'#a07466','#eee0d5','#fff9ec'),2.1);
      p('M10 -23Q18 -15 29 -14L25 -24Z','#915449');
      oval(low?21.4:23.9,low?-11.6:tense?-12.4:-13.65,3.8,4.14,'#090403');
      if(!tense)oval(low?23:26.4,low?-10.6:-12.85,.57,.65,'#d7c6bb');
      p('M38 -15Q37 -3 44 -6L47 -20Z','#fff2da',1.9);
      oval(41.8,low?-9.2:-11,1.3,3.02,ink);
    }else{
      l('M11 -15Q18 -8 30 -12M41 -12L46 -15',ink,3.05);
      l('M16 -8L24 -8M42 -9L45 -10','#ac4631',1.55);
    }
    p(tense?'M6 -25L9 -30Q21 -23 35 -16L34 -11Q19 -15 6 -25Z':'M6 -25L9 -31Q14 -30 20 -24Q29 -17 33 -16L35 -18L34 -13Q30 -14 27 -15L13 -22L9 -23Z','#090405',1.73);
    p('M38 -15L46 -21L50 -23L49 -19L44 -16L39 -13Z','#070407',1.9);
    if(tense){
      p('M20 6Q30 2 39 5L39 10L32 9L30 8L28 10L21 9Z','#fff5ce',1.9);
      l('M23 7L36 7','#cc8065',1);
    }else{
      p('M19 7Q21 2.5 38 5L38 6.5Q25 5 19 7Z','#230b0a',.48,'#281012');
      l('M31 10.7L36 11','#8a3624',1.9);
    }
  }
  function hair({p,l,g}){
    // Separate locks taper into the knot. Shade under the overlap,
    // a midtone along the ridge and a narrow strip facing the sun.
    p('M-29 -31L-40 -41L-35 -49L-48 -48L-46 -51L-30 -54L-45 -58Q-41 -67 -26 -73L-31 -78Q-9 -87 15 -78L0 -91Q32 -93 51 -68L47 -80Q61 -71 60 -54L65 -59Q69 -48 58 -45Q68 -42 62 -31L56 -38Q20 -43 -3 -38Z',g(-8,-88,0,-36,'#be4d2d','#81302b','#511b27','#170918'),3.15);
    p('M-39 -41C-27 -66 4 -61 27 -47Q8 -53 -10 -46L-25 -37Z',g(-18,-56,-14,-39,'#622333','#381120','#1b0a18'));
    p('M-43 -59Q-38 -66 -21 -72L-27 -78C-5 -90 30 -69 35 -47Q8 -71 -15 -63L-19 -66Z',g(-12,-79,-12,-55,'#ac3a22','#7d302b','#431423'));
    p('M-42 -60Q-35 -70 -19 -71L-28 -78Q-4 -84 17 -73Q1 -76 -11 -76L-5 -72Q-18 -74 -30 -66Z','#f98f25');
    p('M-25 -78Q-5 -82 9 -76L-18 -77L-14 -73Q-28 -71 -39 -62Q-35 -69 -20 -71Z','#ffdf54');
    p('M-37 -42Q-34 -54 -21 -57Q-30 -52 -35 -42Z','#ec7928');
    l('M-37 -43Q-34 -50 -31 -52','#ffba36',1.8);
    p('M-21 -59Q-3 -74 26 -49Q7 -58 -4 -56L-17 -57Z',g(1,-64,2,-54,'#be562a','#80322b','#3d1323'));
    p('M-19 -59Q-6 -66 14 -57Q-5 -63 -19 -59Z','#ea7233');
    p('M-18 -49Q-8 -57 7 -52L-3 -52Z','#873133');
    p('M-33 -54Q-20 -64 -10 -60L-27 -55L-38 -45Z','#2e1022');
    p('M-11 -61C2 -66 21 -57 27 -47Q12 -59 -11 -61Z','#63252b');
    p('M-1 -57Q9 -56 23 -49L10 -53L-6 -54Z','#461426');
    p('M4 -89Q47 -86 47 -46Q44 -67 24 -71L17 -79Z',g(0,-89,-2,-51,'#f08927','#aa4026','#451324'));
    p('M8 -88Q34 -86 44 -67Q35 -79 18 -82Z','#ffc33b');
    p('M46 -77Q64 -56 49 -46Q52 -58 47 -63Z',g(47,-68,58,-52,'#fb8c26','#ab392c','#411426'));
    p('M49 -73Q57 -64 57 -57L54 -64Z','#ffcc57');
    p('M58 -45Q66 -43 62 -35L60 -40L56 -43Z','#fa8731');
    p('M11 -82C32 -68 35 -61 36 -46L31 -45Q32 -62 11 -82ZM48 -75Q59 -54 48 -46Q54 -57 48 -75ZM55 -44L64 -54L61 -48Z','#1d0915');
    p('M18 -73Q32 -71 41 -58L34 -64Z','#81302c');
    // Keep an unbroken deep edge between band and brow at every tilt.
    p('M-31 -36Q-12 -46 15 -45Q41 -44 54 -38L53 -22Q11 -34 -17 -29L-30 -24Z',g(-30,-31,51,-34,'#861028','#950720','#ae071b','#e71720','#e11c22','#990c26'),3.12);
    p('M-29 -36L-16 -41L-25 -36L-28 -28L-30 -27Z',gold);
    p('M-8 -39L3 -43L11 -43L5 -38L8 -38L-2 -35L-11 -35Z','#c82027');
    p('M-4 -38L-1 -42L5 -43L2 -40Z','#ff6f36');
    p('M11 -43L40 -40L39 -28L18 -32L4 -35L12 -37Z','#ed1e22');
    p('M41 -40L47 -38L46 -29L41 -28Z','#ed4f20');
    p('M12 -43Q29 -43 46 -39L21 -41Z','#ff9235');
    l('M-10 -32L3 -34L-6 -35L7 -38','#68102a',1.75);
  }
  function scarf({p,l,g},low){
    if(low){
      p('M2 -3C-9 4 -14 15 -31 17Q-55 18 -66 34L-58 49Q-48 38 -34 37C-11 34 -4 17 2 6Z',g(-32,21,-24,36,'#db1a16','#82051c','#43091e'),3.25);
      p('M-3 5Q-12 21 -34 22Q-53 22 -63 34L-60 37C-37 23 -16 32 -3 5Z','#bd1020');
      p('M-64 34Q-54 22 -32 21Q-53 24 -62 36Z',gold);
      l('M-17 19Q-10 15 -7 10','#ff7340',1.45);
    }else{
      p('M3 -6C-13 -11 -22 3 -36 -2Q-53 -9 -61 -3Q-56 2 -60 12Q-52 7 -39 10C-21 15 -13 -3 3 2Z',g(-22,-7,-22,13,'#ea141b','#bc0015','#890327','#49051c'),3.3);
      p('M-60 -3C-42 -7 -37 5 -25 0Q-12 -6 -6 -5C-21 -1 -26 6 -39 2Q-53 -2 -58 2Z','#ff2a13');
      l('M-59 -3C-39 -6 -38 6 -22 0Q-14 -4 -8 -4','#ffcb42',2.25);
    }
  }
  let skull,fringe,looks,ends;
  function prepare(){
    if(skull)return;
    skull=part(-45,-51,103,92,face);
    fringe=part(-55,-98,128,83,hair);
    looks=[0,1,2,3].map(n=>part(-2,-36,60,54,q=>eyes(q,n)));
    ends=[false,true].map(n=>part(-71,-16,82,71,q=>scarf(q,n)));
  }
  function tails(c,m,h){
    const t=m.drift*2.7;
    const a=2*m.t,fall=m.motion,flap=Math.sin(t)*(1-fall)+Math.sin(a-1)*fall;
    const r=m.tilt+.033,dx=-30*lineUnit,dy=-26*lineUnit;
    const x=h[0]+dx*Math.cos(r)-dy*Math.sin(r),y=h[1]+dy*Math.cos(r)+dx*Math.sin(r);
    const wind=m.dash*.35+fall*.17;
    ends[1](c,x,y,r+wind*1.17-.024+(.069+.067*fall)*flap,1+fall*.13,1);
    ends[0](c,x,y,r+wind-.052+(.065+.09*fall)*(Math.sin(t+.72)*(1-fall)+Math.sin(a)*fall));
  }
  function draw(c,m,h){
    const p=m.actorPose?.player||{};
    const kick=Math.min(1,Math.max(m.armKick||0,m.oppositeKick||0,p.shotKickAnim||0));
    const look=m.blink?1:kick>.32||m.shove>.32||m.dash>.35?2:p.reloading||m.pat>.19?3:0;
    c.save();
    c.translate(h[0],h[1]);c.rotate(m.tilt+.033);
    skull(c,1.8*lineUnit,.82*lineUnit);
    looks[look](c,1.74*lineUnit-(m.turn||0)*6,.8*lineUnit+(look===3?4:0));
    fringe(c,0,-6*kick+.8*Math.sin(m.drift*3),-.016*kick);
    c.restore();
  }
  global.AlexCel={unit,lineUnit,ink,shade,gold,sun,cel,part,prepare,tails,draw};
})(window);
