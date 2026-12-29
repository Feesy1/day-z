// The buried machines share a chassis with the same powered legs.
// The clone has a locked visor. The original grew out of the chassis.
(function(global){
  'use strict';
  const {register,pens,bolt,chrome,hot,steel,tone,amber,
    clamp,turn,smooth,mix,arms,reach,support}=global.BossInk;
  const {cos,sin,PI,max,min,atan2,abs,hypot,acos}=Math;
  const plate=['#d9f3eb','#7d9bac','#40516e','#1c1932'];
  const gun=['#99b3bd','#526481','#272d48','#120f24'];
  const iron=['#efe2ad','#a9906d','#66414a','#241127'];
  const azure=['#ddffff','#49ebfc','#068dcb','#193461'];
  const fire=['#ffffac','#ffb22f','#f4362a','#74062d'];
  const green=['#eef4ab','#a7b677','#696643','#412332','#251726'];
  const bone=['#fff2c2','#c6bd83','#905957','#4b2037','#28122b'];
  const scar=['#ff9371','#be434a','#702342','#34132d'];
  const white='#fffde3',night='#100e20',mouth=[-19.8,1.3];
  function crown(c,k){
    const {paint,line,wash,spot}=pens(c);
    // Neck, ruptured cheek and black mouth with a receding second row.
    paint('M-29 17L-81 -9L-98 -29L-82 -81L25 -96Q47 -74 40 -32L34 -9L22 7Z',
      wash(-19,-50,21,6,...k.skin),5.5);
    paint('M-98 -42Q-76 -68 -21 -34L-8 9L-64 25L-79 13L-70 -3L-101 -13Z',night,4);
    paint('M-89 16Q-72 -12 -30 -19L-29 16L-68 25Z',wash(-77,-8,-38,22,...scar),2.6);
    line('M-75 7L-46 -7L-49 10',scar[0],3);
    if(k.cold)mask(c,k);
    else scalp(c,k);
    paint('M-96 -43L-60 -34L-27 -35L-26 -21L-83 -29L-106 -27Z',wash(-59,-43,-58,-22,...scar),3.7);
    for(let i=0;i<6;i++){
      const x=-103+i*10.6,y=-34+Math.min(i*2,8);
      c.save();c.translate(x,y);
      const h=([19,12,22,10,14,9])[i];
      paint('M-1 0L8 -2L9 4L5 '+h+'L1 9Z',wash(0,0,9,1,...(k.cold?plate:bone)),2.55);
      line('M2 3L4 7',white,1.6);c.restore();
    }
    const skew=k.cold?-4:0;
    c.translate(0,skew);
    paint('M-107 -47Q-82 -64 -62 -57L-19 -34L-11 -7L-31 2L-46 -26L-75 -40L-110 -32Z',
      wash(-93,-66,-69,-21,...k.frame),4.4);
    line('M-105 -45L-79 -53L-63 -52L-31 -35',k.frame[0],2.7);
    for(const [x,y] of [[-96,-44],[-76,-48],[-53,-39],[-34,-26]])bolt(c,x,y,3.8);
    paint('M-27 -39L-10 -69L17 -57L23 -32L-9 -14Z',wash(-13,-61,-6,-19,...k.frame),3.7);
    spot(-12,-34,11,12,tone);bolt(c,-12,-35,7,k.light,k.frame[1]);
  }
  function mask(c,k){
    const {paint,line,wash,spot}=pens(c);
    paint('M-95 -100L-71 -127Q-8 -154 42 -117L55 -62L44 -33L14 -19L-23 -37L-66 -51L-99 -65Z',
      wash(-67,-123,-17,-37,...gun),6);
    paint('M-101 -98L-9 -118L28 -91L-2 -59L-30 -45L-104 -63Z',night,5.2);
    paint('M-104 -86L-11 -107L-31 -72L-82 -61L-104 -68Z',wash(-40,-99,-39,-53,...azure),4.35);
    paint('M-100 -77L-31 -91L-44 -80L-75 -72Z','#ebffff');
    line('M-60 -86L-84 -76M-44 -90L-57 -80',white,4.6);
    paint('M-112 -85L-100 -104L-92 -118Q-66 -154 -11 -152Q27 -154 53 -124L66 -90L44 -57L21 -49L12 -76L-5 -81L-20 -66L-32 -67L-23 -94L-91 -77Z',
      wash(-56,-153,-9,-66,...plate),5.5);
    paint('M-110 -86L-97 -103L-58 -116L-32 -144Q9 -147 41 -128L-13 -121L-34 -107L-86 -85Z',
      wash(-80,-146,-31,-96,...plate),3.2);
    paint('M-19 -101L38 -118L49 -104L40 -94L3 -90L-11 -78L-26 -77Z',wash(-20,-112,34,-93,...gun),3.4);
    line('M-97 -103L-58 -115L-39 -138M-93 -121Q-67 -147 -20 -147M-16 -104L34 -118M-106 -84L-92 -83L-26 -98',
      '#eef5ed',3.4);
    line('M-57 -104L-35 -112L-12 -138M4 -132L17 -130M18 -86L46 -91L61 -101',tone,2.1);
    line('M-81 -118L-70 -131L-57 -136',k.light,2.9);
    paint('M3 -85L25 -96L48 -82L54 -52L32 -33L4 -39L-7 -61Z',
      wash(8,-94,32,-40,...plate),4.8);
    spot(21,-66,18,19,night);spot(21,-66,14,15,gun[1]);
    spot(21,-66,11,12,night);spot(21,-66,6,6,k.glow);
    line('M1 -79L12 -87L28 -87M35 -42L41 -47L45 -57',k.light,2.7);
    for(const [x,y] of [[-86,-95],[-50,-108],[47,-103],[8,-47],[38,-76]])bolt(c,x,y,3.15);
  }
  function scalp(c,k){
    const {paint,line,wash,spot}=pens(c);
    paint('M-96 -51L-94 -67L-104 -79L-95 -103L-87 -111Q-79 -138 -48 -143Q-6 -157 23 -132L35 -118L42 -95L37 -74L41 -53Q37 -24 6 -19L-26 -31L-47 -40L-66 -45Z',
      wash(-39,-149,13,-37,...bone),5.7);
    paint('M-89 -104Q-66 -142 -26 -135L-46 -131L-38 -125L-54 -104L-64 -112L-72 -99Z','#fee8a879');
    paint('M-12 -139L18 -126L33 -104L25 -92L30 -74L8 -80L-6 -63L-16 -77L-32 -71L-35 -92L-13 -108L-24 -123Z',
      '#5c233e85');
    paint('M-96 -95L-80 -82L-56 -88Q-21 -114 -9 -96L-30 -70L-41 -52L-69 -52L-78 -71L-92 -62L-101 -70Z',
      wash(-73,-100,-55,-58,'#542439',night,'#180f1d'),4);
    paint('M-102 -93L-87 -113L-69 -105L-60 -96L-85 -80L-101 -84Z',
      wash(-91,-112,-88,-84,...bone),3.8);
    paint('M-75 -98L-50 -106L-11 -116L-1 -99L-30 -97L-71 -80L-82 -86Z',
      wash(-43,-114,-41,-81,...bone),4.1);
    line('M-90 -106L-80 -101M-72 -96L-50 -104L-27 -108M-52 -132L-61 -126L-52 -116',
      white,2.45);
    paint('M-65 -74Q-56 -90 -30 -84L-40 -69L-57 -66Z',wash(-49,-89,-43,-64,...fire),2.7);
    spot(-51,-77,5.5,6.1,white);spot(-92,-75,4.2,5.1,fire[1]);
    paint('M-72 -89L-84 -83L-105 -57L-106 -50L-95 -46L-79 -58L-68 -54L-62 -66Z',
      wash(-93,-81,-69,-51,...bone),3.6);
    paint('M-103 -58L-93 -69L-91 -57L-96 -52Z',night);
    paint('M-61 -60L-30 -66L-8 -84L-9 -52L-33 -42Z',wash(-46,-72,-23,-43,...bone),3.1);
    line('M-57 -57L-31 -62L-23 -68',bone[0],2.9);
    paint('M7 -73Q21 -94 36 -81Q58 -62 20 -37L0 -47Z',wash(15,-86,21,-40,...bone),3.8);
    line('M15 -65Q30 -86 32 -67L18 -54L23 -65',tone,3.6);
    const seam='M-53 -141L-34 -124L-22 -127L-10 -113L5 -114L10 -97L23 -91';
    line(seam,tone,7);line(seam,scar[1],3.7);
    for(const [x,y] of [[-46,-136],[-35,-125],[-21,-123],[-11,-114],[3,-112],[10,-101]]){
      const p='M'+(x-4)+' '+(y+6)+'l9 -12';
      line(p,night,5.6);line(p,plate[0],2.3);
    }
    line('M12 -125L20 -116L19 -109L28 -97M-80 -119L-71 -121L-66 -115M-3 -94L-8 -86',tone,2.35);
    line('M-69 -128L-61 -135L-53 -136M-38 -144L-25 -144M1 -134L9 -131',white,3);
  }
  function jaw(c,k){
    const {paint,line,wash}=pens(c);
    paint('M-95 34L-65 27L-34 25Q-26 -1 -6 -10L13 -3L6 19L-8 36L-52 57L-83 55Z',wash(-42,14,-43,53,...k.skin),4.6);
    paint('M-92 32Q-50 37 -27 13L-38 34L-66 44L-93 40Z','#962b4a',2.45);
    for(let i=0;i<6;i++){
      const x=-94+i*9.1,y=34+Math.sin(i*.94)*4.7;
      c.save();c.translate(x,y);
      const h=([17,11,15,9,14,17])[i];
      paint('M0 0L-1 -'+h+'L8 -5L8 1Z',wash(-1,0,9,1,...(k.cold?plate:bone)),2.7);
      c.restore();
    }
    paint('M-96 35L-79 42L-51 36L-30 30L-25 9L-9 -9L14 -6L11 21L-4 36L-50 62L-78 64L-95 51Z',
      wash(-76,33,-11,53,...k.frame),4.8);
    paint('M-88 45L-69 49L-49 42L-57 55L-75 59L-85 54Z',wash(-77,43,-76,58,...gun),2.5);
    line('M-29 37L-44 45L-41 51L-12 33L-4 26',k.glow,3.75);
    for(const [x,y] of [[-81,51],[-65,49],[-12,23],[0,0]])bolt(c,x,y,y===0?8:3.3,k.light,k.frame[1]);
  }

  // The frame surrounds a recessed rotary core. It is an actual stack of
  // separate plates, including the moving vanes, with no light painted over
  // an intervening arm.
  function shell(c,k){
    const {paint,line,wash}=pens(c);
    paint('M-42 27L-83 -7L-101 -72L-118 -123L-104 -169L-60 -193L-2 -185L20 -197L54 -167L94 -139L97 -67L81 -30L83 11L43 34L-7 46Z',
      wash(-62,-160,53,21,...gun),6);
    paint('M-87 -103L-37 -166L-51 -189L-17 -203Q42 -176 64 -132L50 -79L12 -63L-3 -17L-51 -27L-75 -48Z',
      wash(-70,-154,12,-30,...k.skin),4.3);
    paint('M-47 -192Q-5 -188 35 -144L4 -135L-47 -156L-60 -175Z',wash(-24,-196,-14,-136,...k.skin),4.1);
    line('M-44 -187Q4 -177 10 -162M-41 -173L-15 -164L-7 -151',k.skin[0],3.7);
    for(let i=0;i<3;i++){
      c.save();c.translate(i*6,20*i);
      paint('M-61 -71Q-13 -65 21 -83L43 -73L31 -63L-14 -44L-34 -47L-56 -57Z',
        wash(-45,-78,0,-41,...k.frame),3.7);
      line('M-42 -64L-18 -62L5 -70',k.frame[0],3.4);c.restore();
    }
    paint('M-78 -133L-109 -150L-119 -111L-94 -54L-79 -39L-66 -41L-65 -75Z',wash(-113,-124,-84,-45,...k.frame),4.7);
    line('M-112 -132L-115 -111L-105 -88M-87 -62L-78 -56',k.light,3);
    const guard='M-5 -189L23 -185L49 -168L62 -123L38 -71L18 -81L16 -123L-12 -159Z';
    paint(guard,wash(-6,-163,39,-122,...k.frame),4.2);
    for(let i=0;i<3;i++)line('M'+(6+i*7)+' '+(-178+i*8)+'l-6 10',tone,5.25);
    paint('M-79 -151L-50 -158L-5 -151L24 -133L23 -90L13 -69L-38 -45L-70 -47L-92 -64L-103 -118Z',
      wash(-67,-155,-23,-43,...k.frame),5.5);
    paint('M-78 -131L-58 -145L-17 -142L9 -127L9 -87L-39 -56L-73 -62L-91 -97Z',
      wash(-25,-55,-64,-147,...gun),4.8);
    line('M-91 -134L-78 -147L-50 -154L-20 -150M-81 -57L-69 -52L-54 -53M-1 -142L11 -134',k.light,3.8);
    for(const [x,y] of [[-90,-114],[-72,-140],[8,-119],[-74,-65],[-4,-78],[10,-170]])bolt(c,x,y,4.4,k.light);
    paint('M-25 -37L-14 -21L13 -28L50 -75L80 -108L87 -53L71 -33L56 -1L31 7L-33 -7Z',
      wash(26,-56,46,3,...k.frame),4);
    paint('M-39 -30L-65 -54L-89 -38L-73 -8L-49 14L11 38L55 28L75 1L58 -17L-4 -3Z',
      wash(-77,-40,14,24,...gun),5.15);
    paint('M-68 -23L-41 -24L-7 -13L2 7L-12 37L-54 42L-75 22L-82 -5Z',wash(-70,-34,-32,37,...k.frame),5.3);
    paint('M-68 -15L-36 -14L-19 0L-30 27L-52 28L-68 12Z',wash(-64,-14,-25,19,...gun),2.9);
    line('M-78 -8L-67 -19L-45 -20M-11 -7L-3 6L-14 30',chrome,3.2);
    line('M-63 -7L-36 -5L-43 5L-59 5Z',k.glow,3.6);
    for(let i=0;i<3;i++){
      c.save();c.translate(12+i*16,9-i*i*3);c.rotate(-.08*i-.13);
      paint('M-6 -19L7 -18L9 -5L5 20L-8 17Z',wash(-7,-12,7,9,...k.frame),2.9);
      line('M-3 -14L4 -14',k.light,3.6);c.restore();
    }
    for(const [x,y] of [[-68,-10],[-58,23],[-22,11],[47,-28],[68,-64]])bolt(c,x,y,3.45);
    line('M-57 -35L-45 -32L-34 -19M-22 -13L-8 -3M-14 -53L5 -66M-86 -79L-71 -88',tone,2.4);
  }
  function rack(c,k){
    const {paint,line,wash}=pens(c);
    paint('M-22 -36Q-5 -51 18 -48L43 -19L55 40L41 103L28 126L-26 112L-16 46L-40 -24Z',
      wash(5,-44,50,27,...gun),5.4);
    for(let i=0;i<5;i++){
      c.save();c.translate((i===4?15:sin(i*.79)*28)+5,i*32-13);
      c.rotate(i*.31-.72);
      if(!k.cold){
        paint('M-14 -13L10 -22L42 -19L56 -9L32 -3L13 19L-6 13Z',wash(2,-23,14,13,...bone),4.7);
        line('M16 -16L36 -15L45 -12',white,2.7);
      }
      paint('M-42 -24Q-6 -35 15 -18L26 7L9 28L-37 34L-50 13Z',wash(-16,-28,13,16,...k.frame),4.6);
      paint('M-11 -14L9 -11L17 4L9 16L-17 10Z',night,2.6);
      line('M-8 -8L6 -6L11 5',k.glow,4.5);
      line('M-30 -21L-10 -23L7 -18',k.frame[0],3.25);
      c.restore();
    }
  }
  function well(c,k){
    const {spot,line,paint,wash}=pens(c);
    spot(0,0,45,46,night);spot(0,0,40,41,wash(-21,-43,18,40,...k.frame));
    spot(0,0,35,36,night);spot(0,0,30,31,wash(8,-33,-9,32,...k.tint));
    paint('M-30 0L-4 -22L9 -16L26 -8L29 14L-8 25L-27 21Z',wash(0,-17,0,27,...k.tint),2.7);
    spot(-1,1,16,16,k.light);spot(-1,0,10,9,white);
    for(let i=0;i<6;i++){
      c.rotate(PI/3);
      line('M-10 -37L10 -37',i%2?k.frame[1]:k.light,2.8);
    }
  }
  function valve(c,k){
    const {paint,line,wash}=pens(c);
    paint('M-16 -23Q6 -29 25 -15L22 -8L0 8L-24 -2L-30 -12Z',wash(-7,-25,0,7,...k.frame),3.5);
    paint('M-21 -15L-11 -18L12 -14L18 -10L0 2L-18 -6Z',wash(-12,-19,12,-6,...gun),2.4);
    line('M-12 -19L8 -17L17 -13M-18 -6L-7 -1',k.light,2.45);
    bolt(c,3,-11,3.9);
  }
  function iris(c,k){
    const {paint,line,wash}=pens(c);
    for(let i=0;i<3;i++){
      c.rotate(PI*2/3);
      paint('M-26 -34L-13 -39L16 -36L26 -27L19 -23L-11 -27L-29 -19Z',
        wash(-12,-46,17,-22,...k.frame),2.85);
      line('M-21 -32L-9 -35L11 -33',k.light,3.3);
      bolt(c,20,-28,2.94);
    }
  }

  function sleeve(c,k){
    const {paint,line,wash,spot}=pens(c);
    // Upper arm is visible in the space between the shoulder and collar.
    paint('M-28 -27Q-66 16 -45 63L-34 83L-28 116Q3 149 31 116L39 81Q55 60 41 13L38 -16Q17 -53 -28 -27Z',
      wash(-45,16,36,93,...k.skin),5.5);
    paint('M-15 24Q-40 62 -30 85Q-11 110 11 88Q26 61 24 33L6 10Z',wash(-16,37,11,101,...k.skin),3.7);
    line('M-34 51Q-46 66 -32 78M-21 73Q-18 50 -11 46M-17 63Q-8 43 -2 41',k.skin[0],3.8);
    line('M33 53L20 69L18 86L5 99L-1 116M-11 79L-1 68L11 73',tone,3.8);
    line('M31 49L16 65L14 81L1 94',scar[1],3.25);
    paint('M-50 38L-62 7L-46 -36L-7 -54L41 -45L61 -16L64 25L47 63L16 67L-12 44Z',
      wash(-20,-55,19,64,...k.frame),6.2);
    paint('M-53 12Q-44 -47 -3 -46Q49 -46 53 18L42 52L11 33L-50 27Z',
      wash(-30,-50,-1,42,...k.frame),3.8);
    paint('M-45 6Q-25 -37 1 -37Q27 -37 33 -13L10 -20L-18 0Z','#f0f7df65');
    paint('M-53 30Q-21 17 18 37L43 52L36 66L8 49L-49 42Z',wash(-19,25,-20,60,...gun),3.7);
    line('M-52 -4L-42 -23L-24 -38L-3 -44L17 -41M-49 30Q-22 20 9 34M32 44L41 49',k.light,3.2);
    line('M-12 -6L1 -3L10 -11L13 -3L24 -5M-26 8L-38 13M-10 5L-21 19L-5 14M34 -22L45 -8',tone,2.55);
    if(k.cold){
      paint('M-36 19L-8 -21L13 -25L-15 11L-3 15L-19 21Z',night);
      line('M-27 14L-5 -16L5 -19L-19 12',k.glow,4.1);
    }else{
      paint('M-39 11L-21 -23L-9 -28L-25 12L-33 17ZM-7 -15L8 -23L-12 15L-22 15Z',scar[2],2);
      line('M-35 10L-17 -21M-16 7L2 -18',hot,2.75);
    }
    for(const [x,y] of [[-45,35],[-9,37],[20,48],[51,25],[28,-39]])bolt(c,x,y,3.5);
    spot(2,106,32,31,tone);
    spot(2,106,26,25,wash(-17,93,26,118,...k.frame));
  }
  function vambrace(c,k){
    const {paint,line,wash,spot}=pens(c);
    paint('M-21 5Q-55 27 -47 66L-32 89L-30 111L18 120L30 96Q57 44 31 8L6 -16Z',
      wash(-42,37,37,89,...k.skin),4.8);
    paint('M-14 -20L11 -36L37 -21L49 12L47 64L28 85L-18 89L-37 74L-53 55L-46 18Z',
      wash(-29,-26,14,84,...k.frame),5.25);
    paint('M-36 0L-10 -21L26 -12L36 15L22 59L-19 67L-41 37Z',wash(-20,-23,14,56,...gun),3.7);
    paint('M-30 11L-14 -10L13 -7L23 10L15 48L-5 55L-21 42Z',wash(-28,0,13,51,...k.frame),3.3);
    const pipe='M-39 43L-22 66L7 65L27 57L39 25';
    line(pipe,night,11);line(pipe,k.glow,5.4);line('M-20 65L-7 64L6 64',k.light,2.16);
    for(let i=0;i<3;i++){
      const x=-17+i*11;
      line('M'+x+' 10l2 24',night,6);
      line('M'+x+' 14l2 14',k.glow,2.86);
    }
    line('M-47 20L-47 35M-25 13L-14 -4L-4 -5M33 68L24 75M-30 75L-14 81',k.frame[0],3.85);
    for(const [x,y] of [[-26,-9],[25,8],[23,68],[-23,75]])bolt(c,x,y,3.65);
    if(!k.cold){
      for(const [x,y] of [[34,49],[35,14]]){
        c.save();c.translate(x,y);
        paint('M-4 -8L21 -13L37 -42L34 -3L18 10L-1 12Z',wash(17,-23,31,3,...bone),4.4);
        line('M5 -5L22 -8L30 -21',white,2.9);c.restore();
      }
    }
    spot(2,0,21,21,tone);spot(2,0,16,16,wash(-4,-13,11,14,...k.frame));
    bolt(c,2,0,8,k.light,k.frame[1]);
    paint('M-35 87L31 79L29 100L12 112L-20 110L-36 100Z',wash(-29,78,18,110,...gun),4.4);
    line('M-31 93L-12 96L14 92L26 87',k.light,3.8);
  }
  function gauntlet(c,k){
    const {paint,line,wash,spot}=pens(c);
    paint('M-32 -11Q-9 -26 22 -12L41 9L46 39L33 59L-30 62L-43 38Z',wash(-33,-12,9,65,...k.skin),5);
    paint('M-31 -5L-8 -13L20 -6L33 25L23 42L-17 40L-36 11Z',wash(-8,-18,11,37,...k.frame),3.85);
    spot(-2,14,17,17,tone);spot(-2,14,13,13,wash(-13,10,9,24,...k.tint));
    spot(-4,12,6,6,k.light);
    paint('M-24 0Q-48 12 -46 35Q-38 51 -28 40L-19 24L-16 11Z',wash(-44,6,-18,29,...k.skin),4.3);
    line('M-42 24L-34 12M-29 1L-14 -6M12 -5L21 -1',k.light,2.8);
    for(let i=0;i<4;i++){
      const x=-28+17*i;
      c.save();c.translate(x,39-abs(1-i)*3.2);c.rotate(-.07+i*.024);
      paint('M-3 -5Q7 -9 14 2L15 19L7 27L-5 24L-9 12L-10 4Z',wash(-6,-3,11,22,...k.skin),3.7);
      line('M-5 7L-2 2L5 2',k.skin[0],2.65);
      line('M-3 18L10 15',tone,2.2);c.restore();
    }
  }
  function finger(c,k){
    const {paint,line,wash}=pens(c);
    paint('M-9 -4L-3 -9L10 -1L8 19L-4 35L-17 38L-7 22L-13 9Z',wash(-11,1,7,23,...k.skin),3.62);
    paint('M-8 18L6 18L-3 32L-17 37L-9 26Z',wash(-8,18,1,38,...(k.cold?plate:bone)),2.8);
    line('M-6 2L-3 11M-6 23L-11 30',white,2.1);
  }

  function attach(f,add,rec){
    f.fan=add('rack',rec.torsoG,10,30,true);
    f.well=add('well',rec.torsoG,-8.25,20.23);
    f.iris=add('iris',f.well,0,0);
    f.north=add('valve',f.well,0,0);
    f.south=add('valveB',f.well,0,0,false,'valve');
    f.south.rotation.z=PI;
    f.fist=add('fist',f.back,0,-rec.tpl.rig.costume.backLower,true,'grip');
    f.digits=[];
    for(let i=0;i<4;i++){
      const n=add('tip'+i,f.grip,-5+i*3.1,-9.6+.38*abs(1-i),false,'finger');
      f.digits.push(n);
    }
  }
  function clutch(f,spread){
    f.spread=spread;
    for(let i=0;i<4;i++){
      const n=f.digits[i];
      n.visible=spread>.015;
      n.rotation.z=(-1.5+i)*.235-.29+.31*spread;
      n.rotation.x=-1.24*(1-spread);
      n.position.y=-9.65+.38*abs(1-i)+2.25*(1-spread);
    }
  }
  function valveMotion(f,size,angle){
    f.iris.rotation.z=angle;
    f.north.position.y=size;f.south.position.y=-size;
    f.well.scale.x=.92;
  }
  // Body mass moves before the elbows. Solve the legs only once using
  // the lower of the reach limit and the requested height of the hips.
  function stance(rec,o,s,y){
    const z=o.actor,d=z.duel||{};
    const a=d.action,t=o.time;
    const wave=a==='wave'||a==='reactor';
    const wind=z.state==='windup';
    const u=d.duration?clamp((t-d.since)/d.duration):0;
    const age=t-(d.releaseAt??-5);
    const follow=z.state==='chase'&&age>=0&&t-(d.breakAt??-1)>.98;
    const impact=wave&&follow?age-(a==='reactor'?.44:0):0;
    const release=wind?smooth(.61,.993,u):follow?1-smooth(.072,.38,impact):0;
    const jab=a==='reactor'&&follow?sin(PI*smooth(.042,.414,age)):0;
    const thump=wave?max(0,release-.79*jab*jab):0;
    const charge=wind?smooth(0,.37,u):follow?1-smooth(.06,.38,impact):0;
    s.liftArm=wave?charge*(1-thump):0;
    s.slam=thump;s.jab=jab;
    s.acid=a==='acid'?(wind?smooth(.32,.954,u):follow?1-smooth(.299,.57,age):0):0;
    s.beam=z.state==='beam_charge'?smooth(0,.58,u):0;
    s.ram=z.state==='charge'?1:wind&&a==='charge'?smooth(.05,.81,u):0;
    const flying=z.state==='overlord_jump';
    s.flight=flying?clamp(1-z.stateTimer/(d.active||.91)):0;
    s.coil=a==='leap'&&wind?smooth(.12,.89,u):flying?1-smooth(0,.27,s.flight):0;
    s.land=1-smooth(.065,.39,t-(z.impactAt??-1));
    const base=rec.pelvis.position;
    if(flying)base.x=-1.42-.83*sin(s.flight*PI);
    else if(s.coil)base.x=mix(base.x,-1.42,s.coil);
    if(s.land)base.x=mix(base.x,-1.42,s.land);
    if(s.acid)base.x=mix(base.x,7,s.acid);
    if(thump)base.x=mix(base.x,-5.7,thump);
    y=mix(y,27.5,s.acid);
    y=mix(y,26.8,s.beam);
    y=mix(y,25.93,max(s.coil,s.land));
    return max(25.1,mix(y,25.25,thump));
  }
  // Both enemies are the same rig size, regardless of the viewport.
  // Localising the attack first also keeps a mirror-facing beam on axis.
  function spit(rec,o,f){
    const {x,y}=rec.pelvis.position;
    const neck=rec.tpl.rig.torso.neck;
    const dx=-54/rec.root.scale.y-x;
    const dy=o.actor.height*.64/rec.root.scale.y-y;
    const a=hypot(...neck),b=hypot(...mouth);
    const h=clamp(hypot(dx,dy),abs(a-b)+.02,a+b-.02);
    const r=atan2(dy,dx);
    const body=r-acos(clamp((a*a+h*h-b*b)/(2*a*h),-1,1))-atan2(neck[1],neck[0]);
    const head=r+acos(clamp((b*b+h*h-a*a)/(2*b*h),-1,1))-atan2(mouth[1],mouth[0]);
    rec.torsoG.rotation.z=turn(rec.torsoG.rotation.z,body,f.acid);
    rec.headG.rotation.z=turn(rec.headG.rotation.z,head-body,f.acid);
  }
  function act(rec,o,f){
    const z=o.actor||{},d=z.duel||{};
    const s=rec.greaves,base=rec.pelvis.position;
    const k=rec.root.scale.y;
    const stride=PI*2*(o.walkDistance||0)/(global.HeavySteps.period*k);
    const t=o.time||0,run=o.moveBlend||0;
    const free=sin(stride+.3)*run;
    const breath=sin(t*2.85+.9);
    const hit=clamp(o.flinch||0);
    const release=t-(d.releaseAt??-4);
    const pulse=.5+.5*sin(t*(z.bloodlust?12.8:5.72));
    const heavy=1-(o.attackLunge||0);
    const back=smooth(.03,.25,heavy)*(1-smooth(.28,.55,heavy));
    const punch=smooth(.25,.55,heavy)*(1-smooth(.57,.98,heavy));
    const lift=s.live?s.liftArm:0,slam=s.live?s.slam:0,ram=s.live?s.ram:0;
    const beam=s.live?s.beam:0,coil=s.live?s.coil:0;
    const air=z.state==='overlord_jump';
    const flying=air?sin(PI*s.flight):0;
    const landing=s.live?s.land:0;
    const tuck=air?smooth(.74,1,s.flight):landing;
    const shock=1-smooth(.37,.95,t-(d.breakAt??-4));
    const cracked=z.exhaustedTimer>0?smooth(0,.39,z.exhaustedTimer):shock;
    f.acid=s.live?s.acid:0;
    // Keep the skull facing the player when the weight transfers forward.
    const lean=rec.torsoG.rotation,head=rec.headG.rotation;
    lean.z+=.038*free-.07*back+.09*punch;
    lean.z=mix(lean.z,.34,coil);
    lean.z=mix(lean.z,.39,tuck);
    lean.z=mix(lean.z,-.21,lift);
    lean.z=mix(lean.z,.51,slam);
    lean.z=mix(lean.z,.18+.02*breath,beam);
    head.z+=.093*back-.083*punch-.16*flying-.059*free+.13*hit;
    head.z=mix(head.z,-.143,coil);
    head.z=mix(head.z,-.08+.08*sin(PI*landing),tuck);
    head.z=mix(head.z,.047,lift);
    head.z=mix(head.z,-.33,slam);
    // Drive the chest forward in the air. Let the brow lead the
    // shoulders, instead of carrying a standing pose above the HUD.
    const dive=air?smooth(.012,.31,s.flight)*(1-smooth(.68,.995,s.flight)):0;
    lean.z=mix(lean.z,1.04,dive);
    head.z=mix(head.z,-.69+.14*s.flight,dive);
    if(f.acid)spit(rec,o,f);
    rec.armFG.position.x-=3.9*slam;
    const env=arms(rec,o);
    // Fists track the world-space contacts. Lead with the knuckles in
    // melee, the entire forearm guards the head during the charge.
    let x=env.x-18-8.8*free+2*breath+14*back-22*punch-1.6*hit;
    let y=env.y-28+4.4*free+1.12*breath+9*back+24.5*punch-6*hit;
    let wrist=-.31-.38*free+.37*back-1.28*punch;
    x=mix(x,env.x-9,cracked);
    y=mix(y,env.y-39.2,cracked);
    x=mix(x,env.x-28.2,ram);y=mix(y,env.y-5,ram);wrist=mix(wrist,-1.77,ram);
    x=mix(x,env.x+12,coil);y=mix(y,env.y-23,coil);
    x=mix(x,env.x+30.5,flying)+12*sin(PI*flying);
    y=mix(y,env.y-13.6,flying)-8*sin(PI*flying);
    wrist=mix(wrist,-.13,flying);
    x=mix(x,env.x-14,tuck);y=mix(y,16.9,tuck);
    x=mix(x,env.x+19,lift)+15*sin(PI*lift);
    y=mix(y,env.y+18.4,lift)-8*sin(PI*lift);
    wrist=mix(wrist,-.54,lift);
    y=max(y,14.4+3.4*abs(sin(wrist)));
    x=mix(x,-76/k,slam);
    y=mix(y,13.5,slam);wrist=mix(wrist,0,slam);
    const open=-1.09;
    const bx=-66/k+.4*cos(open)-2.8*sin(open);
    const by=min(100,(z.height||378)*.4)/k+.4*sin(open)+2.8*cos(open);
    x=mix(x,bx,beam);y=mix(y,by,beam);wrist=mix(wrist,open,beam);
    reach(rec,f,x-env.x,y-env.y,wrist);
    let farX=base.x-39.5+7*free-4*lift-6*slam+5*ram+6*punch;
    let farY=base.y+8.8-4*free+1.6*breath+6*lift+1.55*slam+12.4*beam+5*ram;
    farX=mix(farX,env.x-27,flying);farY=mix(farY,env.y-16,flying);
    support(rec,f,farX,farY,1,1);
    f.fist.rotation.z=.27+.16*free-.2*lift;
    clutch(f,max(beam,.72*flying*(1-tuck),.48*f.acid));
    const hot=beam||z.reactorShieldTimer>0;
    const openCore=hot?beam||.78:max(.34+.23*pulse,.86*lift,.62*slam,.96*f.acid);
    const active=hot?1:.4+pulse*.26;
    valveMotion(f,.45+openCore*4,1.72*t+.36*sin(t*4.85)-.5*lift-.31*cracked+3.1*beam);
    f.fan.rotation.z=.08+.039*breath+.085*free-.24*lift+.23*slam-.13*active;
    f.turn=.142*free+.044*breath+.16*back-.24*punch-.23*ram+.28*lift-.17*slam;
    const gulp=sin(PI*clamp(release/.283)*6);
    f.jaw.rotation.z=.054+.036*breath+.09*hit+.12*cracked+.25*slam+.25*punch+.17*lift+.14*ram+.3*flying+.09*beam
      +(.36-.036*gulp)*f.acid;
  }
  function aim(rec,o,f,point){
    const z=o.actor;
    z.sternum=point(z.sternum||{},rec,o,f.well,0,0);
    z.crown=point(z.crown||{},rec,o,rec.headG,-9,16.3);
    z.mouth=point(z.mouth||{},rec,o,rec.headG,...mouth);
    z.emitter=point(z.emitter||{},rec,o,f.grip,-.4,-2.8);
    if(f.acid>.1)Object.assign(z.toolTip,z.mouth);
    if(z.state==='beam_charge')Object.assign(z.toolTip,z.emitter);
  }
  function save(rec,o,f,p){
    p[25]=f.south.position.y;p[26]=f.iris.rotation.z;p[27]=f.fan.rotation.z;p[28]=f.fist.rotation.z;
    p[29]=f.spread;p[30]=rec.greaves.front.ankle;p[31]=rec.greaves.back.ankle;
    p[32]=rec.armFG.position.x;
  }
  function drop(rec,o,f,t,k){
    const p=o.fallen?.rigPose;
    const fold=smooth(0,.72,t),fall=sin(t*PI);
    if(p?.length>32)rec.armFG.position.x=mix(p[32],rec.armFG.position.x,fold);
    f.fan.rotation.z=mix(p?.[27]??0,k*.46,fold)-k*.29*fall;
    f.fist.rotation.z=mix(p?.[28]??0,-.34,fold)-.43*fall;
    clutch(f,(p?.[29]??0)*(1-fold));
    valveMotion(f,-(p?.[25]??-2)*(1-smooth(.02,.38,t)),(p?.[26]??0)+fold*.49);
  }
  function spin(rec,o,f,order){
    global.PoweredGait.pose(rec,o,order);
    const p=o.fallen?.rigPose;
    if(p?.length>31){
      const blend=1-smooth(.03,.62,o.progress||0);
      const {front,back}=rec.greaves;
      front.shoe.rotation.z=turn(front.shoe.rotation.z,p[30],blend);
      back.shoe.rotation.z=turn(back.shoe.rotation.z,p[31],blend);
    }
    const a=rec.torsoM.rotation.y;
    f.well.rotation.y=-.21+a*.89;
    f.fan.rotation.y=-.19+.57*f.turn;
    f.links.fist.mesh.rotation.y=.27-.36*f.turn;
  }

  function* paint(put,k){
    put('head',-121,-164,197,200,crown,6.65);
    put('jaw',-106,-22,127,93,jaw,3.8);
    put('rack',-56,-51,169,221,rack,5.48);
    yield;
    put('torso',-131,-211,242,266,shell,8.35);
    put('well',-54,-54,108,108,well,2.1);
    put('valve',-43,-34,86,65,valve,1.55);
    put('iris',-53,-53,106,106,iris,1.9);
    yield;
    put('arm_weapon_1p',-71,-65,145,215,sleeve,5.44);
    put('arm_back_1p',-71,-65,145,215,sleeve,5.44);
    put('bracer',-63,-46,149,179,vambrace,4.52);
    put('backGlove',-63,-46,149,179,vambrace,4.52);
    put('grip',-52,-28,108,106,gauntlet,3.9);
    put('finger',-24,-15,44,58,finger,1.6);
    yield;
    yield* global.PoweredGait.suit(put,k);
  }
  for(const cold of [true,false]){
    const tint=cold?azure:fire;
    register(cold?'colossus':'overlord',{paint,act,aim,attach,drop,spin,save,stance,cold,tint,
      glow:tint[1],light:tint[0],frame:cold?plate:iron,skin:cold?green:bone,
      memory:8,jaw:[-2.4,6.8],upper:21.25,lower:21.1,backUpper:21.2,backLower:21.1,tip:[0,-13.5],
      order:{fist:5.45,rack:3.14,well:12.1,iris:12.2,valve:12.3,valveB:12.35,
        tip0:21.5,tip1:21.6,tip2:21.7,tip3:21.8},
      rig:{track:'hulk_titan',torso:{neck:[-5.8,33],shF:[10.4,25.9],shB:[-9.2,26.7],hipF:[-3.4,4],hipB:[3.8,4]},
        thigh:{boneLen:15.8},shin:{soleDrop:21.6}}});
  }
})(window);
