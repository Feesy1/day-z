// The lineman's grip in ClimberRig is measured from the inside bend of the
// steel talons. Boots, hooks and the horn of the reel have physical outlines
// for landings, detached pieces and the travelling light.
(function(global){
  'use strict';
  const {bolt,panel,pens,boot}=global.PatrolGear;
  const ink='#170f20',pearl='#fff6d8',gold='#ffb54d',lemon='#ffe978';
  const steel=['#fcf5dd','#a9bece','#625b82','#302039'];
  const hide=['#ffab5d','#b55234','#6e263b','#30182c'];
  const suit=['#ff9b50','#eb4238','#9c2743','#4c1634'];
  const denim=['#896280','#4e405d','#2d2740','#21182a'];
  const p={cap:true,shoe:hide,steel};

  function lens(c,x,y,k){
    const {paint,line,spot}=pens(c);
    c.save();c.translate(x,y);c.scale(k,k);
    spot(0,0,33,33,ink);
    spot(0,0,28,28,hide[2]);
    spot(-3,-4,25,24,gold);
    spot(0,0,24,24,ink);
    spot(0,0,20,20,'#ff9128');
    spot(-3,2,16.9,17,lemon);
    spot(-7,1,6,8,ink);
    spot(-8,-2,2.4,2.4,pearl);
    paint('M-16 -9 Q-10 -20 2 -19 L17 -3 L14 7Z','#ffffe5af');
    line('M-20 -17 Q-12 -26 1 -26 M7 24 L16 20',pearl,4);
    c.restore();
  }

  function head(c){
    const {paint,line,spot}=pens(c);
    // Cold pale shock of hair above two warm work lights.
    paint('M-50 -47 L-70 -67 L-55 -70 Q-65 -90 -50 -110 L-41 -96 Q-28 -119 3 -134 L-8 -110 Q14 -130 44 -128 L27 -113 Q51 -121 81 -105 L54 -101 Q82 -99 93 -73 L76 -77 L87 -57 L69 -62 L73 -37 L57 -40 L52 -13 L-12 -19Z','#dadce9',6);
    paint('M-51 -72 L-36 -85 L-10 -104 L-15 -92 Q22 -109 53 -106 L34 -97 L57 -94 L46 -85 L81 -79 L65 -80 L78 -64 L59 -71 L62 -47 L35 -49Z','#9788b2');
    paint('M-35 -70 L-10 -81 L22 -78 L59 -86 L51 -78 L70 -68 L56 -70 L62 -50 L35 -53 L28 -37Z','#493550');
    paint('M-51 -78 L-52 -101 L-44 -90 L-5 -125 L-16 -101 L32 -124 L4 -102 L28 -108 L-17 -86 L-14 -97 L-38 -78 L-38 -88Z',pearl);
    line('M-53 -90 L-51 -102 L-44 -89 M-36 -99 L-9 -122 M44 -110 L60 -109',gold,4.7);
    paint('M-57 -56 Q-13 -87 33 -66 L52 -53 L40 -24 L35 -2 L13 9 L-1 26 Q-23 45 -56 32 L-61 16 L-52 7 L-63 -16 L-73 -20 L-67 -30Z','#af838c',6.3);
    paint('M-45 -25 L-9 -58 L45 -47 L31 -4 L-12 15 L-8 3Z','#694663');
    paint('M-57 -20 L-13 -13 L-22 -8 L-40 -5 L-12 3 L1 5 L-9 12 L-55 19Z','#e5aba0');
    paint('M-61 -9 Q-23 -21 -12 -3 Q-7 10 -24 22 L-55 21 L-48 12 L-53 2Z',ink,3.8);
    paint('M-47 15 Q-34 7 -26 14 L-20 11 L-24 18 L-47 19Z','#df515b');
    paint('M-58 -8 L-48 -10 L-46 1 L-52 2Z M-44 -10 L-33 -12 L-34 -2 L-41 0Z M-30 -10 L-21 -8 L-25 -1 L-31 -2Z M-55 20 L-49 14 L-43 15 L-42 21Z M-39 21 L-37 15 L-28 15 L-26 20Z',pearl,1.8);
    paint('M-58 23 L-28 25 L-5 14 L-13 25 L-24 31 L-56 29Z','#ffd4ae');
    paint('M-61 -36 L-45 -33 L-47 -16 L-65 -14 L-76 -19Z','#f3c1a8',3.3);
    spot(-66,-20,3.9,3.9,ink);spot(-54,-19,3.8,3.1,ink);
    paint('M-18 -62 Q17 -67 47 -72 L60 -57 L55 -41 L6 -29Z',hide[2],5.1);
    line('M11 -57 L42 -65 L49 -61',hide[0],4.5);
    paint('M29 -39 Q46 -60 59 -45 Q69 -23 44 -13 L31 -12 L22 -21Z','#b6818f',5.2);
    paint('M31 -30 Q49 -49 52 -36 L46 -27 L39 -29 L35 -21 L29 -21Z','#51314f');
    line('M34 -36 Q46 -48 53 -40',gold,3.3);
    paint('M12 -62 L32 -67 L42 -45 L30 -38 L23 -40Z',hide[1],4.1);
    bolt(c,28,-53,6,pearl,hide[1]);
    lens(c,-62,-45,.687);
    lens(c,-16,-46,1.095);
  }

  function jacket(c){
    const {paint,line,wash}=pens(c);
    // Folded leather collar and crossed rope harness.
    paint('M-42 -61 L-61 -105 L-31 -128 L4 -137 L33 -131 L46 -111 L30 -90 L45 -64 L39 -19 L48 8 L40 19 L-9 24 L-49 14 L-54 -1 L-47 -28 L-57 -46Z',
      wash(-38,-107,26,-32,...suit),6);
    paint('M-30 -82 L6 -113 L37 -120 L17 -95 L19 -67 L-1 -44 L18 -50 L-3 -32 L19 -33 L-1 -5 L-26 -21 L-20 -39Z',suit[3]);
    paint('M-55 -99 L-31 -112 L-22 -88 L-27 -57 L-41 -58Z',suit[2],3.7);
    paint('M-44 -52 L-30 -54 L-28 -29 L-38 -19 L-43 -30Z',suit[1]);
    line('M-51 -46 L-45 -34 M-47 -1 L-28 10 M-26 -93 L-23 -65',suit[0],5.4);
    paint('M-61 -59 L-31 -53 L-20 -56 L42 -70 L45 -58 L-14 -41 L-33 -34 L-58 -40Z',
      wash(-24,-62,0,-41,lemon,gold,'#a04732'),4.1);
    line('M-54 -53 L-37 -49 M-8 -55 L7 -58',pearl,4.2);
    paint('M-7 -111 L6 -113 L13 -56 L-17 -11 L-34 -14 L-10 -59Z',hide[1],4.5);
    line('M-27 -17 L-5 -57 L1 -86',hide[0],3.8);
    paint('M-28 -38 L-14 -58 L5 -47 L-10 -26Z',steel[1],4.1);
    paint('M-19 -41 L-13 -50 L-5 -45 L-10 -36Z',ink);
    line('M-23 -42 L-14 -54 L-7 -50',pearl,4.1);
    paint('M-49 -22 L-11 -15 L39 -25 L46 -3 L17 2 L4 11 L-18 7 L-55 -4Z',hide[2],4.4);
    line('M-42 -17 L-11 -12 L23 -18',hide[0],4.2);
    paint('M-26 -21 L1 -19 L-4 5 L-30 0Z',steel[1],4.3);
    paint('M-20 -14 L-7 -13 L-9 -3 L-23 -4Z',ink);
    line('M-22 -16 L-12 -15 M-13 -7 L-5 -8',pearl,3.5);
    paint('M9 -21 L27 -27 L42 -28 L49 -2 L39 11 L18 9 L10 3Z',hide[2],4.6);
    paint('M7 -24 L41 -30 L44 -19 L26 -8 L10 -10Z',hide[1],4.4);
    bolt(c,26,-14,5.1);
    line('M13 -21 L32 -25',hide[0],4);
  }

  function spool(c){
    const {paint,line,wash,spot}=pens(c);
    paint('M-37 -34 L19 -46 L36 -41 L39 -9 L48 5 L39 22 L41 33 L14 45 L-17 42 L-34 34 L-44 17Z',
      wash(-33,-39,31,26,...hide),5.9);
    paint('M-32 6 L-8 -3 L23 6 L27 23 L14 33 L-30 30Z',suit[2],4.5);
    paint('M16 -33 L10 -46 L14 -55 L26 -55 L36 -48 L37 -33Z',steel[2],4.8);
    spot(23,-42,7,8,ink);
    line('M16 -47 Q19 -56 28 -50',steel[0],4.1);
    spot(-14,-10,23,29,ink);
    for(let i=0;i<4;i++){
      const path='M'+(-27+i*12)+' -33';
      line(path+'q-16 20 1 43',ink,16);
      line(path+'q-16 20 1 43',gold,10.5);
      line(path+'l-6 10',lemon,6);
    }
    spot(21,-12,23,32,ink);
    spot(21,-12,17.5,26.5,wash(16,-39,32,12,...steel));
    spot(22,-12,11,20,steel[3]);
    line('M24 -36 L32 -28 L35 -19',pearl,3.8);
    paint('M15 25 L16 -14 L28 -16 L36 21 L33 33 L19 34Z',wash(15,9,38,10,...steel),4.6);
    bolt(c,25,-10,6);
    bolt(c,26,25,4.6);
  }

  function hook(c){
    const {paint,line,wash}=pens(c);
    paint('M-7 -6 L2 -7 L5 -4 L5 4 L9 14 L8 23 L4 30 L-4 32 L-11 27 L-13 22 L-9 10 L-3 15 L-5 21 L-2 23 L2 21 L2 16 L-6 6Z',
      wash(-11,11,7,23,...steel),3.7);
    line('M-7 12 L-5 4',gold,4.1);
    line('M-10 22 L-7 28 L-3 29 M2 6 L6 17',pearl,3.1);
    bolt(c,-1,0,3.8);
  }

  function sleeve(c){
    panel(c,suit,
      'M-29 3 Q-30 -24 -8 -26 Q18 -32 30 -1 L29 17 L32 26 L27 33 L31 55 L23 67 L14 74 L-6 69 L-13 57 L-19 30 L-27 21Z',
      'M-25 3 L-15 -15 L-5 -19 L8 -14 L13 1 L4 14 L-11 20 L-17 26Z',
      'M6 17 L23 1 L27 11 L16 18 L28 19 L19 26 L22 49 L8 55 L-8 40 L10 42 L3 33 L11 29 L-8 27Z',
      'M-23 5 Q-21 -15 -6 -20 M-20 18 L-11 24');
    const {paint,line,wash}=pens(c);
    paint('M-18 29 L10 27 L28 17 L32 34 L12 44 L-12 44Z',wash(-9,33,26,37,lemon,gold,'#a24e32'),4.6);
    line('M-11 35 L6 34',pearl,4.2);
    paint('M-15 58 L5 55 L24 45 L32 55 L30 65 L8 75 L-11 70Z',suit[2],4);
    bolt(c,12,62,4.1);
  }
  function fore(c){
    const {paint,line,wash}=pens(c);
    paint('M-18 6 Q-9 -22 9 -12 L16 4 L14 25 L-9 68 L-12 80 L-36 74 L-41 51 L-29 19Z',
      wash(-33,23,9,47,'#ffe6b0','#daa27b','#955664','#473148'),5.8);
    paint('M2 -3 L14 1 L8 18 L3 26 L-5 25 L-12 35 L-10 45 L-22 55 L-18 71 L-7 71 L11 19Z','#704056');
    line('M-18 6 L8 13 M-26 26 L8 21 M-32 40 L-6 55','#60364b',4.4);
    line('M-13 2 L-2 4 M-23 30 L-17 31 M-31 45 L-24 47',pearl,5);
    paint('M-42 50 L-7 61 L-8 79 L-16 85 L-42 73 L-46 65Z',wash(-41,55,-12,71,...hide),5);
    bolt(c,-31,65,5.3);
    line('M-41 56 L-17 64',hide[0],4.6);
  }
  function claw(c){
    const {paint,line,wash}=pens(c);
    paint('M-22 -8 L-6 -19 L14 -9 L22 4 L15 16 L0 21 L-21 45 L-41 47 L-56 34 L-59 13 L-46 3Z',
      wash(-36,3,-7,34,...hide),5.7);
    line('M-51 8 L-28 3 L-20 8',hide[0],4.6);
    paint('M-16 -13 L2 -20 L19 -10 L22 1 L12 15 L-4 13 L-15 4Z',wash(-10,-13,13,14,...steel),4.3);
    bolt(c,4,-3,6.1);
    line('M-7 -13 L2 -16 L10 -11',pearl,4.6);
    // Closed talons cradle the wire at (-51,-32 rotated with the hand).
    for(let i=0;i<3;i++){
      c.save();c.translate(-55+15*i,15+10*i);c.rotate(-.05*i);
      paint('M-13 -7 L-4 -14 L7 -12 L12 -2 L10 11 L0 15 L-13 12Z',hide[1],4);
      paint('M-12 -1 L6 2 L9 10 Q-6 20 -4 40 Q-24 29 -21 19Z',wash(-22,8,4,36,pearl,'#ffb556','#b15b34','#632435'),4.6);
      line('M-17 21 L-11 10 L3 7',pearl,4.3);
      c.restore();
    }
  }

  function thigh(c){
    const {paint,line,wash}=pens(c);
    panel(c,denim,
      'M-20 -8 Q-6 -29 15 -14 L21 1 L17 27 L-17 61 L-29 75 L-50 86 Q-82 74 -59 38 L-37 14Z',
      'M-60 54 L-51 28 L-31 19 L-11 7 L1 16 L-14 36 L-38 49Z',
      'M-15 28 L11 8 L17 21 L-3 42 L-13 51 L-19 44 L-34 51 L-49 57 L-47 42 L-31 36 L-33 32Z',
      'M-55 38 L-39 24 L-24 19');
    paint('M-26 7 L-15 5 L-18 29 L-7 36 L9 26 L-2 43 L-21 50 L-35 33Z',wash(-28,17,3,47,...hide),4);
    line('M-22 10 L-26 28 L-15 41',hide[0],4.2);
    paint('M-27 24 L-9 18 L-5 29 L-24 36Z',steel[1],4.2);
    bolt(c,-19,28,4);
    paint('M-57 43 L-38 48 L-31 68 L-43 82 L-62 83 L-74 70 L-71 55Z',wash(-57,44,-40,77,...steel),5.2);
    line('M-65 55 L-56 48 L-44 53',pearl,4);
    bolt(c,-39,65,5.3);
  }
  function shin(c){
    panel(c,denim,
      'M-16 -8 L-4 -18 L16 -14 L21 1 L14 10 L25 19 L22 37 L28 48 L24 70 L13 83 L-2 80 L-14 69 L-18 34 L-22 22Z',
      'M-16 -1 L-6 -12 L6 -9 L-4 12 L-9 18 L-3 29 L-10 37 L-19 23Z',
      'M4 13 L15 12 L20 16 L5 29 L22 24 L14 41 L-9 49 L-10 38 L1 33Z',
      'M-15 30 L-9 38 M-16 7 L-10 -3');
    const {paint,line,wash}=pens(c);
    paint('M-17 59 L22 46 L30 62 L27 72 L-7 81 L-18 74Z',wash(-8,57,4,79,...hide),4.8);
    line('M-11 62 L13 54',hide[0],4.2);
    bolt(c,13,64,5.2);
  }
  function shoe(c){
    boot(c,p);
    const {paint,line,wash}=pens(c);
    for(const x of [-65,-42,-23,10,26]){
      c.save();c.translate(x,40);
      paint('M-9 -3 L7 -3 L3 11 L-6 20Z',wash(-7,-3,6,9,...steel),3.7);
      line('M-5 0 L-4 9',pearl,3.8);c.restore();
    }
  }

  function* paint(put){
    put('head',-88,-143,192,185,head);
    put('jacket',-68,-145,124,178,jacket);
    put('spool',-53,-62,111,118,spool);
    put('hook',-19,-12,38,53,hook);
    yield;
    for(let i=0;i<2;i++){
      put('sleeve'+i,-34,-32,73,112,sleeve);
      put('fore'+i,-52,-20,74,112,fore);
      put('claw'+i,-85,-27,114,112,claw);
      yield;
      put('thigh'+i,-80,-26,110,120,thigh);
      put('shin'+i,-28,-25,67,118,shin);
      put('shoe'+i,-84,-38,129,106,shoe,.83,1);
      yield;
    }
  }
  function bind(pieces,page){
    const legs=[0,1].map(i=>global.InkBinding.leg(pieces['shoe'+i],[i?8:-8,-1],-16.5,23.36,3.55,25.656,false));
    // Keep the glove on the arm when the whole limb separates.
    return {key:'climber',page,pieces,capacity:16,legs,
      glove:[1.89,21.72,-6.76,47.3],
      eye:global.ClimberRig.eye};
  }
  global.PatrolGear.register('climber',{paint,bind,width:590});
})(window);
