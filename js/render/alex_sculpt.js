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
    p('M-16 -23L11 -18L14 12L19 19L21 28Q20 33 15 31C6 28 -12 14 -19 6Z',g(-13,1,7,23,'#f37139','#c9502e','#88352d'),3.6);
    p('M-17 1Q-12 8 15 25L19 27Q19 31 15 29C9 27 -15 12 -17 5Z',g(-13,10,14,30,'#ed8751','#d75c34','#cd532d','#f07a42'));
    p('M-33 -36L-39 -26L-34 -28L-33 -15Q-34 -5 -29 -6Q-22 0 -13 1L8 -10L31 -45Z','#341220',3.65);
    p('M-32 -30Q-34 -18 -27 -14L-25 -22L-15 -28Z',gold);
    // A continuous curve from the temple to the point of the chin. The
    // shadow below the cheek turns into the warm bounce under the jaw.
    p('M-16 -32Q-3 -42 32 -38L49 -31L49 -19Q46 -9 46 -1L43 5C41 14 41 20 32 20Q21 22 12 17C-3 10 -8 9 -10 -3C-24 0 -37 -11 -29 -25Q-24 -34 -16 -32Z',g(-21,-25,-7,14,'#dc7941','#c95632','#b44a30','#dd693b'),3.72);
    p('M3 -32L47 -26L45 -14L44.5 -4C45 0 42 3 41 8Q40 16 35 17.5Q30 19.5 24 18C14 14 7 11 7 -3Q2 -9 2 -15Z',g(0,-29,0,17,'#dd7641','#ffb76b','#ffa95d','#fa9f64','#f59961'));
    p('M1 -10C5 -5 7 -3 8 -2C8 8 17 15 23 18Q6 13 6 0Z',g(3,3,14,2,'#bd5231','#ca5835','#dc733c'));
    p('M2 -30L46 -25L43 -21.5Q25 -26 9 -26L5 -20L2 -21Z','#bd5031');
    p('M2 -23L16 -24L23 -14L26 -9Q15 -4 10 -12L7 -18L2 -20Z',g(2,-24,8,-11,'#aa4129','#ce5932','#ed8745'));
    p('M8 -14Q15 -6 27 -8C22 -4 12 -5 8 -14Z','#eb7d45');
    p('M-10 -5C-21 0 -30 -9 -28 -20Q-24 -34 -14 -26Q-11 -23 -10 -15Z',g(-25,-26,-20,-5,'#ffb74c','#f28b43','#ee7a42'));
    p('M-29 -15C-30 -25 -18 -37 -11 -20Q-21 -31 -29 -15Z','#ffc159');
    l('M-31 -17C-30 -32 -15 -36 -11 -21',ink,2.65);
    p('M-25 -20C-24 -27 -16 -25 -13 -16Q-19 -18 -15 -10C-19 -7 -25 -11 -25 -20Z',g(-19,-20,-23,-10,'#963125','#b74130','#ed8141'));
    p('M-25 -19C-25 -26 -17 -26 -13 -17.4L-13.8 -15.3Q-19 -16 -14 -11L-15.6 -9.6C-18.7 -10 -22 -18 -16.7 -17.9Q-21 -24 -25 -19Z','#280a12');
    p('M-16 -32L6 -34Q-1 -26 -1 -11C-1 -8 -8 -9 -9 -13L-11 -25Z',g(-9,-12,-1,-13,'#311120','#521c25','#351024'),2.45);
    p('M-8 -25L-2 -27L-4 -12Q-8 -12 -8 -17Z','#531e2a');
    p('M31 -4L37 -3L41 -4L40 0L36 2L32 0Z','#f2934f');
    p('M31 -7L35 -11L39 -4L35 -3Z','#ffb464');
    p('M31 -2L36 -1L40.4 -2.8L38 -.2L36 1.6L34.7 0L32 -.2Z','#321013',.75,'#441219');
  }
  function eyes({p,l,g,oval},mode){
    const shut=mode===1,tense=mode===2,low=mode===3;
    if(!shut){
      p('M11 -23C8 -16 12 -7.5 20 -7.5Q27 -7 32 -14L28 -18Z',g(0,-21,0,-10,'#a8665c','#e3d2c2','#fff9ec'),1.92);
      p('M11 -22Q15 -17 30 -14L26 -22Z','#a77060');
      oval(low?21.4:24.06,low?-11.6:tense?-12.4:-13.89,3.67,4.05,'#0b0706');
      if(!tense)oval(low?23:26.4,low?-10.6:-12.85,.52,.52,'#d7c6bb');
      p('M37.1 -15Q36.9 -5.2 44 -6.45L47.27 -20Z',g(39,-16,39,-8,'#955748','#f0e2d7','#fffff7'),1.71);
      oval(41.47,low?-9.9:-12.25,1.51,3.26,ink);
    }else{
      l('M11 -15Q18 -8 30 -12M41 -12L46 -15',ink,3.05);
      l('M16 -8L24 -8M42 -9L45 -10','#ac4631',1.55);
    }
    p(tense?'M6 -25L9 -30Q21 -23 35 -16L34 -11Q19 -15 6 -25Z':'M6 -25L8 -31Q12 -31 19 -25.6Q28 -18 33 -16.9L35 -19.3L33.8 -13.6Q25 -15 16 -20L8 -22Z','#090405',1.66);
    p('M38 -15L46 -21L50 -23L49 -19L44 -16L39 -13Z','#070407',1.9);
    if(tense){
      p('M20 6Q30 2 39 5L39 10L32 9L30 8L28 10L21 9Z','#fff5ce',1.9);
      l('M23 7L36 7','#cc8065',1);
    }else{
      p('M18.5 6.8Q20.6 3.6 37.5 5.7L38 7Q26 5 18.5 6.8Z','#260d0f',.75,'#281012');
      l('M30.6 10.6Q33.2 10.1 35.1 10.9','#8d3926',1.8);
    }
  }
  function hair({p,l,g}){
    // Separate locks taper into the knot. Shade under the overlap,
    // a midtone along the ridge and a narrow strip facing the sun.
    p('M-29 -31L-40 -41L-35 -51L-48 -49L-47 -52L-31 -54L-45 -58Q-40 -69 -23 -73L-30 -79Q-9 -87 13 -79L1 -91Q28 -92 47 -69L46 -81Q63 -68 58 -54L64 -59Q68 -48 60 -46Q68 -42 62 -31Q58 -40 54 -38L17 -41L-4 -38Z',g(-8,-88,0,-36,'#d75c30','#993b2b','#682330','#190918'),3.18);
    // The short locks lead into a single dark turn over the brow.
    p('M-43 -52L-19 -58L-32 -53Z','#56212a');
    p('M-39 -41C-29 -65 3 -63 33 -47Q3 -51 -22 -39L-28 -36Z',g(-18,-57,-14,-39,'#723136','#3a1424','#170817'));
    p('M-39 -41Q-34 -54 -19 -57Q-30 -53 -36 -41Z','#cf5623');
    p('M-37.5 -42Q-35 -50 -27 -54Q-33 -49 -36 -41Z','#ffba36',.65,'#ffa222');
    p('M-43 -59Q-38 -66 -18 -73L-27 -78C-5 -87 31 -75 33 -47Q11 -69 -15 -63L-19 -66Z',g(-12,-79,-12,-55,'#ac3a22','#7e2e2b','#491621'));
    p('M-44 -58Q-37 -69 -18 -72L-28 -78Q-5 -84 17 -73Q1 -76 -11 -76L-5 -69Q-17 -73 -34 -63Z','#f78d27');
    p('M-26 -78Q-5 -82 14 -75Q-3 -78 -17 -76L-12 -71Q-24 -70 -42 -59Q-35 -68 -17 -72Z','#ffdf54');
    p('M-34 -55Q-22 -62 -7 -61Q-21 -60 -31 -54Z','#2e1022');
    p('M-12 -61C2 -68 22 -63 33 -47Q12 -53 -12 -61Z','#260d1c');
    p('M-11 -61C7 -69 27 -54 31 -48Q16 -46 7 -54Q-2 -59 -11 -61Z',g(4,-66,2,-51,'#bc4e2c','#81342d','#5f202a','#311022'));
    p('M-11 -61Q2 -68 17 -59Q3 -63 -11 -61Z','#ea7936');
    p('M-18 -50Q-9 -57 7 -52Q-4 -54 -18 -50Z','#883938');
    p('M4 -89Q46 -86 43 -46Q42 -61 24 -71L15 -77Z',g(10,-89,12,-51,'#ffb127','#af4028','#64242a','#411223'));
    p('M5 -89Q34 -86 45 -68Q36 -78 19 -83Z','#ffd044');
    p('M15 -78Q31 -67 32 -47L36 -46C37 -65 27 -68 21 -73Z','#1d0915');
    l('M5 -89Q16 -82 23 -73','#371120',1.45);
    p('M22 -72Q34 -64 40 -52Q36 -64 27 -68Z','#913831');
    p('M16 -79Q33 -73 39 -56Q34 -66 26 -68L29 -68L19 -76Z','#b44828');
    p('M-28 -56Q-8 -68 14 -57Q-3 -63 -14 -59Z','#8c3530');
    p('M-25 -52Q-16 -57 0 -55L-11 -54L-23 -50Z','#532032');
    p('M48 -77Q63 -60 46 -45Q52 -58 47 -66Z',g(47,-69,55,-49,'#fc9e27','#b1412b','#641e29'));
    p('M49 -73Q57 -66 57 -57L54 -64Z','#ffcc57');
    p('M46 -77Q56 -58 43 -45Q50 -61 46 -77Z','#240919');
    p('M45 -44L62 -55Q64 -49 58 -48Z','#722738');
    p('M58 -45Q66 -43 62 -35L60 -40L56 -43Z','#fa8731');
    // Keep an unbroken deep edge between band and brow at every tilt.
    p('M-31 -36Q-12 -47 15 -45.8Q41 -44.8 54 -38L53 -22Q10 -34 -17 -28L-30 -23Z',g(-30,-31,51,-34,'#85132a','#89091a','#b5091f','#e60f1d','#ed1e22','#910c26'),3.12);
    p('M-29 -35L-24 -37L-27 -33L-29 -26Z',gold);
    p('M-26 -34Q-17 -40 2 -42L-2 -38L7 -39L-18 -33Z','#a10b20');
    p('M-9 -38Q-6 -42 3 -44L1 -40L-8 -36Z','#bc1621');
    p('M-8 -38L-7 -41L2 -43Z','#ff7136');
    p('M9 -44Q24 -45 43 -40L40 -29Q23 -32 5 -33L10 -36L3 -36L9 -39Z',g(6,-35,39,-32,'#df1222','#f11820','#ee1c22'));
    p('M40 -39.5L46 -38Q47 -32 42 -29L40 -29Z','#ec5020');
    p('M9 -44Q27 -44 46 -39L22 -42Z','#ff8a2c');
    p('M39 -40L44 -39L42 -31L41 -35L39 -31Z','#fd5927');
    p('M-13 -34L-3 -37L-6 -35Z','#dd1f20');
    p('M-9 -32L3 -35L-9 -35L2 -40L3 -44L4 -39L10 -39L2 -36L7 -36Z','#660c23');
  }
  function scarf({p,l,g},low){
    if(low){
      p('M2 -3C-9 4 -14 15 -31 17Q-54 18 -65 33L-57 48Q-50 37 -34 35C-12 32 -4 15 2 6Z',g(-32,21,-24,36,'#db1a16','#82051c','#43091e'),3.25);
      p('M-3 5Q-12 21 -34 22Q-53 22 -63 34L-60 37C-37 23 -16 32 -3 5Z','#bd1020');
      p('M-63 33Q-54 22 -32 21Q-53 24 -62 36Z',gold);
      p('M-26 20Q-11 14 -8 8Q-12 16 -26 20Z','#ff542e');
    }else{
      p('M3 -6C-13 -12 -22 1 -36 -4Q-53 -10 -60 -3Q-56 2 -60 12Q-52 5 -39 8C-21 13 -13 -3 3 2Z',g(-22,-7,-22,13,'#ea141b','#bc0015','#890327','#49051c'),3.3);
      p('M-60 -3C-42 -7 -37 5 -25 0Q-12 -6 -6 -5C-21 -1 -26 6 -39 2Q-53 -2 -58 2Z','#ff2a13');
      l('M-58 -3C-43 -8 -38 5 -22 -1Q-14 -5 -8 -4','#ffcb42',2.25);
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
    skull(c,1.95*lineUnit,1*lineUnit);
    looks[look](c,1.92*lineUnit-(m.turn||0)*6,1.02*lineUnit+(look===3?4:0));
    fringe(c,.78,-6*kick+.8*Math.sin(m.drift*3),-.016*kick);
    c.restore();
  }
  global.AlexCel={unit,lineUnit,ink,shade,gold,sun,cel,part,prepare,tails,draw};
})(window);
