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
  function face({p,l,g,oval}){
    // Separate planes for neck, sideburn, ear, cheek and lower jaw.
    p('M-19 -16L-9 -29L19 -15L16 9L22 28Q24 35 13 32Q-10 23 -17 4L-20 1Z','#ac4832',3.3);
    p('M-13 0Q-5 18 14 26L16 30C2 25 -17 13 -17 1Z','#f2733a');
    p('M-33 -36L-40 -25L-34 -29L-34 -9L-26 -13Q-26 -3 -12 2L8 -10L31 -45Z','#341220',3.6);
    p('M-32 -30Q-34 -18 -27 -14L-25 -22L-15 -28Z',gold);
    p('M-15 -32Q-5 -43 31 -38L49 -31L49 -18L46 -9L46 -5L44 -1L42 9Q40 20 34 20L19 19Q13 19 5 13L-8 3L-12 -4C-25 1 -38 -14 -29 -26Q-23 -34 -15 -32Z',g(-13,-14,25,9,'#fe9551','#d46940','#b94d36','#ee8f52'),3.45);
    p('M10 -30L46 -22L44 -10L45 -5L43 -2Q42 10 38 16L32 18L18 17L10 11L9 5L4 2Q2 -6 5 -12Z',g(0,-24,0,20,'#dc6837','#ff9651','#ffa860','#f6975d'));
    p('M-3 -19L4 -16L3 -5L10 2L9 7L4 5L-1 0Z','#bd4a2d');
    p('M-12 -7L-4 -6L-1 0L16 15L23 18L16 17L-8 1Z','#8d3025');
    p('M9 -7L16 -4L25 -4L18 -2L13 1L10 0Z','#ffb76a');
    p('M7 -28L44 -26L44 -16L39 -11L31 -13L28 -7Q18 -1 11 -7L7 -15L2 -18Z','#b94d32');
    p('M13 14L30 17L41 12L38 17L34 19L20 18Z','#d2673b');
    p('M-13 -6Q-25 -1 -29 -14Q-31 -25 -22 -28C-25 -24 -20 -10 -13 -6Z','#f9924c');
    p('M-30 -14Q-33 -30 -16 -28Q-26 -28 -30 -14Z',gold);
    p('M-14 -12C-20 -9 -27 -16 -22 -23Q-18 -22 -14 -18Z','#a53426');
    p('M-19 -19Q-17 -21 -13 -16Q-18 -15 -17 -12L-14 -10Q-18 -8 -20 -14Q-22 -16 -19 -19Z','#3c121b');
    l('M-24 -20C-24 -27 -17 -25 -14 -19','#210915',2.47);
    p('M-30 -19C-28 -29 -20 -32 -15 -25Q-23 -30 -30 -19Z','#ffcf69');
    p('M-16 -32L8 -36L1 -28Q-2 -23 -1 -11Q-2 -7 -8 -9L-10 -25Z','#3a121d',2.55);
    p('M-8 -25L-3 -26L-4 -11L-7 -12Z','#56212a');
    p('M30 -3L36 -3L39 -4L39 -1L36 1L34 0Z','#da6836');
    p('M28 -9L33 -10L37 -5L40 -5L37 -3L32 -4Z','#ffc477');
    l('M31 -3L37 -1L41 -3','#421414',2.3);
    l('M34 2L38 2','#94412e',1.6);
  }
  function eyes({p,l,g,oval},mode){
    const shut=mode===1,tense=mode===2,low=mode===3;
    if(!shut){
      p('M11 -24C6 -16 11 -8 19 -7Q27 -6 32 -13L27 -18Z',g(0,-22,0,-9,'#a87168','#fff5dc','#fff9ec'),2.25);
      p('M10 -23Q14 -17 28 -15L25 -24Z','#7e413a');
      oval(low?21:24.6,low?-11.5:tense?-12.3:-13.28,3.8,4.14,'#0c0509');
      oval(low?23:26.3,low?-10.2:tense?-11.2:-13.15,1.04,1.06,'#f3ecd5');
      p('M38 -15Q36.5 -3 43.5 -6L47 -20Z','#fff2ce',1.9);
      oval(41.8,low?-9.2:-11,1.1,2.88,ink);
    }else{
      l('M11 -15Q18 -8 30 -12M41 -12L46 -15',ink,3.05);
      l('M16 -8L24 -8M42 -9L45 -10','#ac4631',1.55);
    }
    p(tense?'M6 -25L10 -30Q20 -23 35 -16L34 -11Q19 -15 6 -25Z':'M5 -26L8 -30Q13 -30 24 -23L35 -18L35 -13L27 -16Q17 -18 5 -26Z','#080303',1.8);
    p('M38 -16Q44 -21 50 -24L49 -19L44 -16L39 -13Z','#070407',1.9);
    if(tense){
      p('M20 6Q30 2 39 5L39 10L32 9L30 8L28 10L21 9Z','#fff5ce',1.9);
      l('M23 7L36 7','#cc8065',1);
    }else{
      l('M19 7Q22 3.8 34 6L38.7 7.3','#160704',2.05);
      l('M32 11L36 11','#8a3624',1.7);
    }
  }
  function hair({p,l,g}){
    p('M-29 -31L-38 -40Q-37 -44 -33 -47L-47 -46Q-43 -53 -32 -56L-45 -58Q-42 -67 -26 -73L-31 -78Q-9 -87 16 -78L0 -91Q33 -92 51 -69L47 -80Q61 -71 60 -54L65 -59Q68 -47 58 -45Q68 -43 62 -30L57 -36Q26 -41 -4 -38Z',g(-4,-88,-2,-39,'#c15a32','#782c2a','#441627','#210917'),3);
    p('M-40 -42Q-14 -72 26 -48Q4 -55 -13 -47L-27 -38Z',g(-15,-53,-13,-37,'#622331','#35101e','#0f0913'));
    p('M-37 -59Q-6 -90 23 -65Q30 -60 34 -49Q11 -69 -10 -62L-20 -59L-13 -63Q-28 -65 -37 -59Z',g(1,-80,1,-57,'#f17c2f','#9a3823','#672629'));
    p('M-45 -48C-29 -63 -19 -61 -8 -61Q-27 -59 -32 -48L-26 -47L-29 -41L-35 -43L-33 -47Z','#462031');
    p('M-5 -78L-26 -76L-14 -70Q-32 -69 -42 -59Q-34 -74 -25 -71L-28 -76Z',gold);
    p('M-41 -59Q-22 -76 3 -67L-12 -66L-20 -63L-17 -67L-30 -63Z','#923523');
    p('M-42 -60Q-35 -70 -19 -71L-26 -77Q-3 -83 16 -74Q3 -77 -11 -76L-5 -72Q-18 -75 -28 -68Z','#ffd545');
    p('M-42 -48Q-40 -54 -29 -56Q-36 -53 -37 -47Z','#fc9c1a');
    p('M-39 -42L-34 -49Q-27 -57 -15 -56Q-30 -52 -35 -42Z','#f4952a');
    p('M5 -89Q49 -86 47 -46Q42 -68 25 -70L24 -74L12 -80Z',g(31,-90,26,-50,'#f69730','#aa442d','#431225'));
    p('M9 -88Q34 -85 43 -68L36 -74L36 -71L31 -78Z',gold);
    p('M47 -76Q67 -52 50 -45L55 -57L51 -58Z','#ec6c29');
    p('M59 -58L51 -73L57 -60L56 -54Z','#f9b935');
    p('M58 -45Q65 -43 62 -35L60 -40L56 -43Z','#ee8231');
    p('M-19 -60C-2 -68 20 -60 30 -47Q19 -57 -9 -59Z','#b25430');
    p('M-16 -60Q-4 -65 4 -62L12 -58Q-4 -62 -16 -60Z','#fa953c');
    l('M-22 -39Q5 -58 32 -45M10 -82Q33 -66 36 -46M48 -74Q56 -52 48 -46M56 -45L63 -51','#1c0814',2.6);
    p('M19 -76Q34 -74 40 -59L35 -63Z','#88322c');
    // Folds converge at the knot, with a bright edge above the shadow.
    p('M-31 -36Q-12 -46 15 -45Q41 -44 54 -38L53 -22Q11 -34 -17 -29L-30 -24Z',g(-30,-31,51,-34,'#861028','#950720','#ae071b','#e71720','#e11c22','#990c26'),3.05);
    p('M-29 -36L-15 -41L-27 -35L-30 -26L-30 -31Z',gold);
    p('M-8 -39L2 -43L11 -43L3 -38L7 -38L-1 -35L-3 -38L-12 -35Z','#dd2726');
    p('M-4 -38L0 -43L5 -43L2 -39Z','#ff8039');
    p('M21 -43Q39 -42 50 -37L48 -26L22 -31L16 -31L25 -34L17 -35L21 -37L14 -38Z','#ed2021');
    p('M41 -40L47 -38L46 -27L42 -28L42 -35Z','#ef5220');
    l('M30 -42L41 -41','#ff8d38',1.65);
    l('M-9 -32Q-4 -34 4 -34L-7 -35L7 -38','#68102a',1.65);
    p('M-41 -60Q-34 -69 -23 -70L-19 -69Q-35 -67 -41 -60Z','#ffe160');
    p('M-19 -58Q-11 -61 -6 -59Q-16 -58 -28 -50Z','#aa4233');
    p('M-36 -48Q-18 -58 -2 -54Q-20 -53 -28 -47L-34 -44Z','#541528');
    l('M-31 -47Q-18 -55 -8 -54','#2e1020',1.8);
    p('M-31 -50Q-27 -57 -15 -56Q-22 -54 -26 -50Z','#e98331');
    p('M-42 -52Q-33 -61 -8 -58Q-25 -56 -32 -53L-42 -48L-45 -48Z','#491725');
    l('M-44 -47Q-34 -47 -29 -50','#140a1a',2.4);
    p('M-41 -51Q-39 -55 -32 -56L-38 -51L-42 -49Z','#eb6e2d');
    p('M-29 -55C-14 -64 11 -58 27 -47Q19 -51 2 -55L-12 -56Z','#713039');
    p('M-27 -54Q-7 -61 11 -54Q0 -57 -9 -56L-15 -54Z','#522234');
    p('M17 -70Q28 -66 34 -49L28 -55Z','#6e2631');
    p('M16 -43L21 -40L32 -40L25 -41Z M41 -37L45 -35L45 -31L41 -33Z','#ff7731');
  }
  function scarf({p,l,g},low){
    if(low){
      p('M2 -3C-9 4 -14 15 -31 17Q-55 18 -66 34L-58 49Q-48 38 -34 37C-11 34 -4 17 2 6Z',g(-32,21,-24,36,'#db1a16','#82051c','#43091e'),3.25);
      p('M-3 5Q-12 21 -34 22Q-53 22 -63 34L-60 39C-37 23 -16 34 -3 5Z','#eb101a');
      p('M-64 34Q-54 21 -32 21Q-53 24 -61 36Z',gold);
      l('M-17 19Q-10 15 -7 10','#ff7340',1.45);
    }else{
      p('M3 -6C-13 -12 -22 3 -36 -2Q-53 -9 -63 -3Q-57 2 -62 12Q-53 7 -39 10C-21 15 -13 -3 3 2Z',g(-22,-7,-22,13,'#ea141b','#bc0015','#890327','#49051c'),3.3);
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
