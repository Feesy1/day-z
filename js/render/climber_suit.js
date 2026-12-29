// The lineman's grip in ClimberRig is measured from the inside bend of the
// steel talons. Boots, hooks and the horn of the reel have physical outlines
// for landings, detached pieces and the travelling light.
(function(global){
  'use strict';
  const {bolt,panel,pens,boot}=global.PatrolGear;
  const ink='#170f1d',pearl='#fff6d8',gold='#ffd164',lemon='#fff782',blood='#702536',red='#bf483e';
  const steel=['#fcf5dd','#9aa1b3','#554d69','#2c2239'];
  const hide=['#d79460','#ac5332','#582839','#2c192a'];
  const suit=['#ff9159','#cd4a41','#742139','#35142a'];
  const denim=['#977085','#564057','#33293e','#21182a'];
  const p={cap:true,shoe:hide,steel};
  function lens(c,x,y,k){
    const {paint,line,wash,spot}=pens(c);
    c.save();c.translate(x,y);c.scale(k,k);
    paint('M-28 -8 L-21 -23 L-5 -29 L13 -25 L23 -18 L29 -1 L24 15 L14 23 L-1 27 L-19 20 L-27 10Z',
      wash(-12,-27,8,24,pearl,'#db9241','#703136',ink),4.3);
    spot(0,-1,22.4,22.5,ink);
    spot(-.4,-1,19.5,19.5,wash(-8,-20,7,18,'#d75618',gold,lemon));
    spot(-4,-2,13,15,wash(2,11,-7,-13,gold,lemon,'#ffffd8'));
    line('M-9 -24 L-3 -26 L6 -24 M-24 1 L-21 7',pearl,2.4);
    spot(-5,-10,5.6,4.7,'#ffffed');
    spot(-12,-4,2.1,2.4,pearl);
    line('M8 16 L14 10',pearl,2.25);
    c.restore();
  }

  function head(c){
    const {paint,line,wash,spot}=pens(c);
    // Cold pale shock of hair above two warm work lights.
    paint('M-50 -47 L-70 -67 L-55 -70 Q-65 -90 -50 -110 L-41 -96 Q-28 -119 3 -134 L-8 -110 Q14 -130 44 -128 L27 -113 Q51 -121 81 -105 L54 -101 Q82 -99 93 -73 L76 -77 L87 -57 L69 -62 L73 -37 L57 -40 L52 -13 L-12 -19Z',
      wash(10,-131,28,-34,'#fffce7','#dddde6','#9589a7','#433553'),4.6);
    paint('M-48 -78 L-32 -105 L-38 -86 Q-28 -93 4 -104 L-11 -90 Q18 -102 47 -103 L26 -94 L62 -99 L45 -86 L75 -76 L60 -75 L76 -65 L56 -70 L50 -59Z','#817894');
    paint('M-35 -70 L-10 -81 L22 -78 L59 -86 L51 -78 L70 -68 L56 -70 L62 -50 L35 -53 L28 -37Z','#493550');
    line('M-55 -82 L-53 -95 M-35 -94 L-12 -119 M-20 -98 Q7 -117 23 -120 M7 -103 L36 -108 M50 -109 L63 -107 M68 -92 L80 -85',pearl,3.8);
    line('M-48 -64 L-39 -83 M-5 -91 L27 -98 M39 -88 L62 -87',ink,2.25);
    paint('M-51 -56 Q-13 -87 33 -66 L52 -53 L40 -24 L35 -2 L13 9 L-1 26 L-22 33 L-49 28 L-57 18 L-54 9 L-62 -14 L-75 -20 L-67 -30Z',
      wash(-37,-67,22,22,'#f1d5bc','#b48694','#67495e','#352039'),4.45);
    paint('M-52 -22 L-11 -19 L-6 -1 L13 3 L-1 19 L-24 23 L-52 15Z','#7f526a');
    paint('M-53 -7 Q-36 -14 -21 -7 L-10 5 L-19 22 L-46 22 L-56 17 L-46 13 L-51 8Z',ink,3.55);
    paint('M-49 14 Q-41 7 -26 11 L-22 18 L-41 20Z','#c84c55');
    paint('M-51 -8 L-43 -9 L-44 1 L-38 -4 L-34 -8 L-25 -5 L-28 3 L-34 2 L-41 5 L-51 3Z M-51 22 L-45 15 L-39 16 L-39 20 L-31 16 L-26 20 L-32 25 L-48 24Z',
      '#f9dfae',1.8);
    line('M-48 29 L-32 30 M-51 -15 L-57 -17 M-6 -11 L-2 -15 M3 -19 L16 -26','#f7ccb5',2.6);
    paint('M-60 -34 L-44 -32 L-49 -16 L-61 -15 L-73 -20Z','#e7b6ac',2.1);
    spot(-65,-20,3.4,3.1,ink);spot(-54,-19,3.8,2.2,ink);
    paint('M-18 -62 Q17 -67 47 -70 L60 -57 L54 -43 L6 -29Z',
      wash(15,-67,16,-38,'#aa6549','#5a2c39',ink),3.7);
    line('M11 -57 L42 -62 L48 -59 M19 -41 L32 -44',gold,2.3);
    paint('M30 -39 Q46 -60 59 -45 L57 -28 L48 -16 L31 -13 L23 -22Z',wash(39,-44,50,-14,'#e1b6ab','#7a5066','#47324d'),3);
    line('M32 -32 Q49 -49 50 -36 L43 -28 L38 -32 L33 -22','#4c2946',3.3);
    paint('M16 -60 L32 -65 L41 -45 L30 -38 L23 -40Z','#95624c',3.35);
    bolt(c,28,-53,4.15,pearl,'#db8e50');
    lens(c,-60,-45,.71);
    lens(c,-17,-46,1.14);
    line('M-12 -8 L0 -11 L-1 -5 L11 -1 L3 2 M12 -18 L20 -23',blood,2.4);
    line('M-1 12 L8 7 L12 8 M-19 25 L-8 22 M-32 -6 L-36 0',ink,1.7);
  }

  function jacket(c){
    const {paint,line,wash}=pens(c);
    // Folded leather collar and crossed rope harness.
    paint('M-42 -61 L-61 -105 L-31 -128 L4 -137 L33 -131 L46 -111 L30 -90 L45 -64 L39 -19 L48 8 L40 19 L-9 24 L-49 14 L-54 -1 L-47 -28 L-57 -46Z',
      wash(-38,-107,26,-32,suit[0],suit[1],suit[2],suit[3]),4.5);
    paint('M-30 -82 L6 -113 L37 -120 L17 -95 L19 -67 L-1 -44 L18 -50 L-3 -32 L19 -33 L-1 -5 L-26 -21 L-20 -39Z',suit[3]);
    paint('M-55 -99 L-31 -112 L-22 -88 L-27 -57 L-41 -58Z',blood,2.4);
    paint('M-44 -52 L-30 -54 L-28 -29 L-38 -19 L-43 -30Z',red);
    line('M-53 -48 L-39 -42 L-29 -44 M-48 -33 L-37 -29 M-49 -1 L-31 6 M-21 -114 L-16 -84 L-21 -60',suit[0],2.65);
    line('M-31 -69 L-35 -39 L-28 -22 M-6 -30 L18 -26 M4 -26 L21 -18',ink,2.7);
    paint('M-61 -57 L-31 -51 L-20 -56 L42 -70 L45 -58 L-14 -43 L-33 -36 L-58 -42Z',
      wash(-24,-62,0,-41,lemon,gold,'#a04732'),2.55);
    line('M-54 -53 L-37 -49 M-8 -55 L7 -58',pearl,2.6);
    paint('M-6 -107 L5 -108 L12 -56 L-17 -11 L-32 -14 L-10 -59Z',wash(-21,-54,8,-38,...hide),3.7);
    line('M-27 -17 L-5 -57 L1 -86',hide[0],2.4);
    paint('M-26 -38 L-14 -55 L2 -47 L-10 -29Z',steel[1],3);
    paint('M-19 -41 L-13 -50 L-5 -45 L-10 -36Z',ink);
    line('M-20 -42 L-14 -52 L-3 -47 M-17 -40 L-9 -44',pearl,2.4);
    paint('M-49 -22 L-11 -15 L39 -25 L46 -3 L17 2 L4 11 L-18 7 L-55 -4Z',wash(-40,-31,-29,6,...hide),3.1);
    line('M-42 -18 L-11 -12 L23 -18',hide[0],1.9);
    paint('M-25 -19 L-2 -18 L-5 4 L-29 0Z',steel[1],3);
    paint('M-20 -14 L-7 -13 L-9 -3 L-23 -4Z',ink);
    line('M-22 -16 L-7 -15 M-13 -7 L-5 -8',pearl,2.8);
    bolt(c,4,-10,2.1);
    paint('M9 -21 L27 -27 L42 -28 L49 -2 L39 11 L18 9 L10 3Z',hide[2],3.4);
    paint('M7 -24 L41 -30 L44 -19 L26 -8 L10 -10Z',hide[1],2.7);
    bolt(c,26,-14,3.8);
    line('M12 -22 L33 -26 M19 -4 L21 3',hide[0],2);
  }

  function spool(c){
    const {paint,line,wash,spot}=pens(c);
    paint('M-37 -34 L19 -46 L36 -41 L39 -9 L48 5 L39 22 L41 33 L14 45 L-17 42 L-34 34 L-44 17Z',
      wash(-33,-39,31,26,...hide),4.6);
    paint('M-32 6 L-8 -3 L23 6 L27 23 L14 33 L-30 30Z',blood,3.5);
    line('M-27 21 L8 25 L18 19',red,2);
    paint('M16 -33 L10 -46 L14 -55 L26 -55 L36 -48 L37 -33Z',steel[2],3.7);
    spot(23,-42,7,8,ink);
    line('M16 -47 Q19 -56 28 -50',steel[0],2.8);
    spot(-14,-10,23,29,ink);
    for(let i=0;i<6;i++){
      const x=-27+i*8,y=-33+i*.15;
      line('M'+x+' '+y+'q-16 20 1 43','#4f1b1b',10.4);
      line('M'+x+' '+y+'q-16 20 1 43',gold,6.6);
      line('M'+x+' '+y+'l-6 10',lemon,3.8);
      line('M'+(x-7)+' '+(y+28)+'l4 9','#b45927',3.3);
    }
    spot(21,-12,21,30,ink);
    spot(21,-12,17.5,26.5,wash(16,-39,32,12,...steel));
    spot(22,-12,11,20,steel[3]);
    line('M24 -36 L32 -28 L35 -19 M8 -22 L14 -31',pearl,2.1);
    bolt(c,23,-12,6);
    paint('M17 25 L18 -14 L27 -16 L34 21 L31 33 L21 34Z',wash(15,9,38,10,...steel),3.2);
    bolt(c,25,-10,4.7);
    bolt(c,26,25,3.4);
  }
  function hook(c){
    const {paint,line,wash}=pens(c);
    paint('M-7 -6 L2 -7 L5 -4 L5 4 L9 14 L8 23 L4 30 L-4 32 L-11 27 L-13 22 L-9 10 L-3 15 L-5 21 L-2 23 L2 21 L2 16 L-6 6Z',
      wash(-11,11,7,23,...steel),2.7);
    line('M-7 12 L-5 4',gold,3.8);
    line('M-10 22 L-7 28 L-3 29 M2 6 L6 17',pearl,1.9);
    bolt(c,-1,0,3.1);
  }

  function sleeve(c){
    panel(c,suit,
      'M-28 3 L-23 -17 L-12 -26 L10 -25 L23 -16 L31 8 L25 15 L31 26 L25 33 L30 55 L23 67 L14 74 L-6 69 L-13 57 L-18 30 L-27 21Z',
      'M-25 3 L-15 -15 L-5 -19 L8 -14 L13 1 L4 14 L-11 20 L-17 26Z',
      'M8 16 L23 1 L27 11 L16 18 L28 19 L19 26 L22 49 L8 55 L-8 40 L10 42 L3 33 L11 29 L-8 27Z',
      'M-20 1 L-15 -12 L-5 -16 M-20 18 L-11 24 M-11 43 L-7 54','M15 -8 L21 -4 L25 4 M-16 29 L-3 33');
    const {paint,line,wash}=pens(c);
    paint('M-16 31 L10 29 L28 19 L31 34 L12 44 L-12 44Z',wash(-9,33,26,37,lemon,gold,'#a24e32'),3.1);
    line('M-11 35 L6 34',pearl,2.4);
    paint('M-15 58 L5 55 L24 45 L32 55 L30 65 L8 75 L-11 70Z',blood,2.85);
    bolt(c,12,62,2.7);
  }
  function fore(c){
    const {paint,line,wash}=pens(c);
    paint('M-17 6 L-14 -7 L-5 -13 L9 -12 L15 4 L11 25 L-9 68 L-12 80 L-36 74 L-40 51 L-27 19Z',
      wash(-34,25,8,47,'#fee6ba','#b58f73','#73475b','#473148'),4.4);
    paint('M2 -3 L14 1 L11 13 L3 29 L-5 25 L-12 35 L-10 45 L-22 55 L-18 71 L-7 71 L11 19Z','#704056');
    line('M-18 6 L15 10 M-19 11 L8 21 M-25 27 L8 24 M-28 30 L-4 44 M-33 42 L-23 39 M-35 45 L-14 56 M-37 52 L-14 57','#482535',2.45);
    line('M-14 2 L-2 4 M-18 18 L-4 22 M-23 29 L-14 32 M-31 45 L-24 47','#fff2c9',2.4);
    paint('M-42 50 L-7 61 L-8 79 L-16 85 L-42 73 L-46 65Z',wash(-41,55,-12,71,...hide),3.7);
    bolt(c,-31,65,4.4);
    line('M-43 56 L-19 63',hide[0],2.65);
  }
  function claw(c){
    const {paint,line,wash}=pens(c);
    paint('M-20 -7 L-6 -19 L14 -9 L22 4 L15 16 L0 21 L-21 45 L-41 47 L-56 34 L-59 13 L-46 3Z',
      wash(-36,3,-7,34,...hide),4);
    line('M-51 8 L-28 3 L-20 8 M-19 11 L-11 15 L-14 21 M-40 9 L-36 18',hide[0],2.65);
    paint('M-14 -13 L2 -20 L19 -10 L22 1 L12 15 L-4 13 L-15 4Z',wash(-10,-13,13,14,...steel),3.1);
    bolt(c,4,-3,4.7);
    line('M-7 -13 L2 -16 L10 -11',pearl,2.5);
    // Closed talons cradle the wire at (-51,-32 rotated with the hand).
    for(let i=0;i<3;i++){
      c.save();c.translate(-55+15*i,15+10*i);c.rotate(-.05*i);
      paint('M-11 -7 L-4 -14 L7 -12 L12 -2 L10 11 L0 15 L-13 12Z',wash(-12,-15,3,14,...hide),2.65);
      paint('M-12 0 L6 2 L9 10 Q-6 20 -4 40 Q-24 29 -21 19Z',wash(-22,8,4,36,pearl,'#c9b380','#a66134',ink),3.2);
      line('M-17 21 L-11 10 L3 7 M-14 -3 L-7 -10',pearl,2.25);
      c.restore();
    }
  }
  function thigh(c){
    const {paint,line,wash}=pens(c);
    panel(c,denim,
      'M-20 -8 Q-6 -29 15 -14 L21 1 L17 27 L-17 61 L-29 75 L-50 86 L-65 76 L-66 53 L-54 31 L-37 16Z',
      'M-60 54 L-51 28 L-31 19 L-11 7 L1 16 L-14 36 L-38 49Z',
      'M-15 28 L11 8 L17 21 L-3 42 L-13 51 L-19 44 L-34 51 L-49 57 L-47 42 L-31 36 L-33 32Z',
      'M-47 34 L-39 24 L-24 19 M-13 6 L-2 3','M-25 32 L-4 20 M-34 45 L-11 34');
    paint('M-26 7 L-15 5 L-18 29 L-7 36 L9 26 L-2 43 L-21 50 L-35 33Z',wash(-28,17,3,47,...hide),2.7);
    line('M-22 10 L-26 28 L-15 41',hide[0],2.45);
    paint('M-27 24 L-9 18 L-5 29 L-24 36Z',steel[1],3);
    bolt(c,-19,28,2.85);
    paint('M-57 43 L-38 48 L-31 68 L-43 82 L-62 83 L-74 70 L-71 55Z',wash(-57,44,-40,77,...steel),3.4);
    line('M-65 55 L-56 48 L-44 53 M-49 78 L-42 74',pearl,2.4);
    bolt(c,-39,65,3.8);
  }
  function shin(c){
    panel(c,denim,
      'M-16 -8 L-4 -18 L16 -14 L21 1 L14 10 L25 19 L22 37 L28 48 L24 70 L13 83 L-2 80 L-14 69 L-18 34 L-22 22Z',
      'M-16 -1 L-6 -12 L6 -9 L-4 12 L-9 18 L-3 29 L-10 37 L-19 23Z',
      'M4 13 L15 12 L20 16 L5 29 L22 24 L14 41 L-9 49 L-10 38 L1 33Z',
      'M-15 30 L-9 38 M-16 7 L-10 -3','M-9 15 L-3 22 L12 21 M-13 43 L2 47 M-3 57 L12 50');
    const {paint,line,wash}=pens(c);
    paint('M-17 60 L22 47 L30 62 L27 72 L-7 81 L-18 74Z',wash(-8,57,4,79,...hide),3);
    line('M-11 62 L13 54',hide[0],2.55);
    bolt(c,13,64,3.9);
  }
  function shoe(c){
    boot(c,p);
    const {paint,line,wash}=pens(c);
    for(const x of [-65,-42,-23,10,26]){
      c.save();c.translate(x,40);
      paint('M-8 -3 L6 -3 L2 11 L-6 20Z',wash(-7,-3,6,9,...steel),3);
      line('M-5 0 L-4 9',pearl,1.9);c.restore();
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
