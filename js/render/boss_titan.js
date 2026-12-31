// The buried machines share a chassis with the same powered legs.
// The clone has a locked visor. The original grew out of the chassis.
(function(global){
  'use strict';
  const {register,pens,bolt,glare,gold,sun,ice,chrome,hot,tone,
    clamp,turn,smooth,mix,arms,reach,support}=global.BossInk;
  const {cos,sin,PI,max,min,atan2,abs,hypot,acos}=Math;
  const plate=['#d8fbff','#83bee6','#536ba6','#2d294d'];
  const gun=['#99baff','#466196','#323260','#181530'];
  const iron=['#fff0c1','#e4ab5f','#ac5560','#52223e'];
  const azure=['#ddffff','#49ebfc','#068dcb','#193461'];
  const fire=['#ffffac','#ffb22f','#f4362a','#74062d'];
  const green=['#fbffbe','#aecc6a','#578266','#393850'];
  const bone=['#fff9bf','#ebae6c','#b3544c','#5e2540'];
  const scar=['#ffb486','#ee474e','#85204a','#40112d'];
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
    paint('M-104 -34 L-90 -37 L-93 -15 L-97 -10Z M-87 -35 L-73 -32 L-76 -18 L-84 -18Z M-69 -31 L-57 -29 L-57 -16 L-66 -18Z M-53 -28 L-38 -25 L-48 -6 L-53 -14Z',
      wash(-62,-31,-63,-9,k.cold?plate[1]:iron[1],white,k.cold?plate[0]:sun),2.65);
    const skew=k.cold?-4:0;
    c.translate(0,skew);
    paint('M-107 -47Q-82 -64 -62 -57L-19 -34L-11 -7L-31 2L-46 -26L-75 -40L-110 -32Z',
      wash(-93,-66,-69,-21,...k.frame),4.4);
    line('M-103 -45 L-79 -54 L-63 -52 L-31 -35',sun,3.8);
    for(const [x,y] of [[-94,-44],[-68,-47],[-38,-30]])bolt(c,x,y,4.7);
    paint('M-27 -39L-10 -69L17 -57L23 -32L-9 -14Z',wash(-13,-61,-6,-19,...k.frame),3.7);
    spot(-12,-34,11,12,tone);bolt(c,-12,-35,7,k.light,k.frame[1]);
  }
  function mask(c,k){
    const {paint,line,wash,spot}=pens(c);
    paint('M-95 -100 L-71 -127 Q-8 -154 42 -117 L55 -62 L44 -33 L14 -19 L-23 -37 L-66 -51 L-99 -65Z',
      wash(-67,-123,-17,-37,...gun),6);
    // Cold light sits behind a single uninterrupted plate of glass.
    paint('M-106 -95 L-13 -115 L28 -91 L-2 -59 L-30 -45 L-108 -57Z',night,5.2);
    paint('M-103 -90 L-12 -103 L-18 -62 L-40 -51 L-103 -61Z',
      wash(-68,-99,-64,-53,gun[2],azure[3],night),3.2);
    glare(c,-91,-75,13.4,16,true,false,[azure[2],azure[1],azure[0]]);
    glare(c,-48,-77,23.5,17,false,false,[azure[2],azure[1],azure[0]]);
    paint('M-102 -72 L-89 -93 L-73 -93 L-96 -64Z M-58 -93 L-46 -94 L-68 -59 L-78 -60Z','#c5ffff37');
    paint('M-112 -89 L-100 -104 L-92 -118 Q-66 -154 -11 -152 Q27 -154 53 -124 L66 -90 L44 -57 L21 -49 L12 -76 L-5 -81 L-20 -66 L-21 -87 L-12 -103 L-72 -86 L-98 -83Z',
      wash(-56,-153,-9,-66,...plate),5.5);
    paint('M-107 -92 L-96 -104 L-58 -116 L-32 -144 Q9 -147 41 -128 L-13 -121 L-34 -107 L-86 -89Z',
      wash(-80,-146,-31,-96,...plate),3.2);
    paint('M-19 -101 L38 -118 L49 -104 L40 -94 L3 -90 L-11 -78 L-24 -77Z',wash(-20,-112,34,-93,...gun),3.4);
    paint('M-102 -102 Q-80 -152 -11 -148 Q-57 -137 -80 -110Z',gold);
    paint('M-92 -114 Q-74 -146 -27 -144 L-61 -127Z',sun);
    line('M-98 -98 L-64 -112 L-44 -133 M-15 -104 L34 -118 M-96 -88 L-73 -91 L-28 -102',white,3.55);
    line('M-23 -131 Q-3 -144 21 -133 M-4 -126 L16 -128',plate[0],3.3);
    line('M6 -99 L18 -106 M19 -102 L27 -106 M40 -80 L48 -74',gun[1],3.35);
    line('M20 -141 Q39 -134 47 -120',ice,3.4);
    paint('M3 -85L25 -96L48 -82L54 -52L32 -33L4 -39L-7 -61Z',
      wash(8,-94,32,-40,...plate),4.8);
    spot(21,-66,18,19,night);spot(21,-66,13,14,wash(12,-77,28,-52,...azure));
    spot(21,-66,8,8,k.glow);spot(19,-68,4,4,k.light);
    line('M1 -79 L12 -87 L28 -87 M35 -42 L41 -47 L45 -57',k.light,3.4);
    for(const [x,y] of [[-49,-109],[45,-104],[8,-47]])bolt(c,x,y,4.35);
  }
  function scalp(c,k){
    const {paint,line,wash}=pens(c);
    paint('M-96 -51 L-94 -67 L-106 -79 L-95 -103 L-87 -111 Q-79 -138 -48 -143 Q-6 -157 23 -132 L35 -118 L42 -95 L37 -74 L41 -53 Q37 -24 6 -19 L-26 -31 L-47 -40 L-66 -45Z',
      wash(-39,-149,13,-37,...bone),5.7);
    paint('M-87 -106 Q-62 -151 -15 -137 L-32 -129 L-29 -123 L-50 -102 L-64 -112 L-72 -99Z',wash(-65,-139,-57,-110,white,bone[0],bone[1]));
    paint('M-70 -115 Q-50 -142 -16 -139 L2 -132 L-41 -125 L-32 -122 L-39 -110Z',gold);
    paint('M-12 -139 L18 -126 L33 -104 L25 -92 L30 -74 L8 -80 L-6 -63 L-16 -77 L-32 -71 L-35 -92 L-13 -108 L-24 -123Z',wash(3,-132,7,-66,bone[1],bone[2],bone[3]));
    paint('M-101 -95 L-80 -82 L-56 -88 Q-21 -114 -9 -96 L-17 -69 L-41 -51 L-72 -52 L-78 -71 L-92 -62 L-104 -70Z',night,4);
    glare(c,-92,-77,13.7,17,true,true);
    glare(c,-43,-78,25,19,false,true);
    paint('M-104 -96 L-87 -113 L-71 -105 L-63 -88 L-85 -95 L-101 -86Z',
      wash(-91,-112,-88,-84,...bone),3.8);
    paint('M-74 -97 Q-38 -113 -14 -111 L-2 -101 L-19 -102 L-60 -84 L-73 -83Z',
      wash(-43,-114,-41,-81,...bone),4.1);
    line('M-92 -104 L-81 -102 M-64 -97 Q-50 -106 -30 -107',white,3.75);
    paint('M-79 -77 L-70 -81 L-59 -65 L-64 -51 L-78 -49 L-87 -53Z',
      wash(-85,-79,-66,-51,...bone),3.6);
    paint('M-81 -57 L-73 -68 L-71 -57 L-76 -54Z',night);
    paint('M-53 -54 Q-22 -57 -8 -84 L-9 -52 L-31 -40Z',wash(-46,-72,-23,-43,...bone),3.1);
    line('M-42 -53 L-27 -57 L-15 -69',bone[0],3.2);
    paint('M7 -73 Q21 -94 36 -81 Q58 -62 20 -37 L0 -47Z',wash(15,-86,21,-40,...bone),3.8);
    line('M15 -65 Q30 -86 32 -67 L18 -54 L23 -65',tone,3.6);
    line('M-31 -47 L-21 -53 M-24 -44 L-12 -52 M-57 -132 L-41 -122',bone[3],3.45);
    line('M9 -68 Q17 -86 30 -81 M-58 -138 L-48 -135',bone[0],3.35);
    const seam='M-53 -141 L-34 -124 L-22 -127 L-10 -113 L5 -114 L10 -97 L23 -91';
    line(seam,tone,8);line(seam,scar[1],4.8);
    for(const [x,y] of [[-43,-133],[-24,-124],[-8,-115],[10,-105]]){
      const p='M'+(x-4)+' '+(y+6)+'l9 -12';
      line(p,night,7);line(p,plate[0],3.5);
    }
    line('M-66 -128 L-58 -135 M-31 -142 Q-8 -147 8 -136',white,3.65);
  }
  function jaw(c,k){
    const {paint,line,wash}=pens(c);
    paint('M-95 34L-65 27L-34 25Q-26 -1 -6 -10L13 -3L6 19L-8 36L-52 57L-83 55Z',wash(-42,14,-43,53,...k.skin),4.6);
    paint('M-92 32Q-50 37 -27 13L-38 34L-66 44L-93 40Z','#962b4a',2.45);
    paint('M-94 34 L-96 12 L-84 31 L-82 36Z M-78 36 L-79 22 L-67 28 L-66 37Z M-62 35 L-60 25 L-49 23 L-48 34Z M-45 33 L-36 11 L-32 19 L-34 31Z',
      wash(-72,17,-68,37,white,k.cold?plate[0]:sun,k.cold?plate[1]:iron[1]),2.77);
    paint('M-96 35L-79 42L-51 36L-30 30L-25 9L-9 -9L14 -6L11 21L-4 36L-50 62L-78 64L-95 51Z',
      wash(-76,33,-11,53,...k.frame),4.8);
    paint('M-88 45L-69 49L-49 42L-57 55L-75 59L-85 54Z',wash(-77,43,-76,58,...gun),2.5);
    line('M-29 37L-44 45L-41 51L-12 33L-4 26',k.glow,3.75);
    line('M-92 43 L-87 51 M-78 59 L-58 58',sun,4.2);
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
    paint('M-114 -112 L-108 -139 L-98 -127 L-99 -110 L-88 -74Z',gold);
    line('M-112 -123L-113 -111L-105 -88M-87 -62L-78 -56',sun,4);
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
    line('M-57 -35L-46 -33L-34 -22 M-14 -53 L5 -66',tone,3.6);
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
    paint('M-44 50 L-30 47 L-35 63 L-28 85 L-40 68Z',sun);
    line('M-19 71 Q-18 51 -10 46',k.skin[0],4.7);
    paint('M-50 38L-62 7L-46 -36L-7 -54L41 -45L61 -16L64 25L47 63L16 67L-12 44Z',
      wash(-20,-55,19,64,...k.frame),6.2);
    paint('M-53 12Q-44 -47 -3 -46Q49 -46 53 18L42 52L11 33L-50 27Z',
      wash(-30,-50,-1,42,...k.frame),3.8);
    paint('M-42 -9 Q-11 -64 31 -21 L8 -28 L-22 -6Z',k.frame[1]);
    paint('M-53 30Q-21 17 18 37L43 52L36 66L8 49L-49 42Z',wash(-19,25,-20,60,...gun),3.7);
    paint('M-57 12 L-42 -32 L-9 -49 L31 -42 L12 -40 Q-36 -45 -57 12Z',gold);
    paint('M-45 -2 Q-15 -47 16 -37 L4 -30 L-23 -21Z',sun);
    line('M-50 -9 Q-37 -36 -3 -44 M-44 30 Q-22 20 9 34 M32 44 L41 49',k.light,3.8);
    line('M30 -34 Q49 -21 48 7',ice,3.5);
    if(k.cold){
      paint('M-36 19L-8 -21L13 -25L-15 11L-3 15L-19 21Z',night);
      line('M-27 14L-5 -16L5 -19L-19 12',k.glow,5.25);
    }else{
      paint('M-39 11L-21 -23L-9 -28L-25 12L-33 17ZM-7 -15L8 -23L-12 15L-22 15Z',scar[2],2);
      line('M-35 10L-17 -21M-16 7L2 -18',hot,4.1);
    }
    for(const [x,y] of [[-41,34],[1,40],[51,25],[28,-39]])bolt(c,x,y,4.65);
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
    paint('M-48 30 L-41 17 L-16 -14 L-36 21 L-48 51Z',sun);
    line('M-25 13L-14 -4L-4 -5M33 68L24 75M-30 75L-14 81',k.frame[0],4.35);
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
    line('M-42 24L-34 12M-29 1L-14 -6M12 -5L21 -1',sun,3.7);
    for(let i=0;i<4;i++){
      const x=-28+17*i;
      c.save();c.translate(x,39-abs(1-i)*3.2);c.rotate(-.07+i*.024);
      paint('M-3 -5Q7 -9 14 2L15 19L7 27L-5 24L-9 12L-10 4Z',wash(-6,-3,11,22,...k.skin),3.7);
      paint('M-7 12 L-4 0 L6 -2 L-2 5Z',sun);c.restore();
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
      n.scale.y=cos(1.24*(1-spread));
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
    // The rack lags behind the turn, while the core stays on its socket.
    f.fan.position.x=10+.9*f.turn;
    f.links.fist.mesh.scale.x=.96+.05*f.turn;
  }

  function* paint(put,k){
    put('head',-121,-164,197,200,crown);
    put('jaw',-106,-22,127,93,jaw);
    put('rack',-56,-68,169,238,rack);
    yield;
    put('torso',-131,-211,242,266,shell);
    put('well',-54,-54,108,108,well);
    put('valve',-43,-34,86,65,valve);
    put('iris',-53,-53,106,106,iris);
    yield;
    put('arm_weapon_1p',-71,-65,145,215,sleeve);
    put('arm_back_1p',-71,-65,145,215,sleeve);
    put('bracer',-63,-46,149,179,vambrace);
    put('backGlove',-63,-46,149,179,vambrace);
    put('grip',-52,-28,108,106,gauntlet);
    put('finger',-24,-15,44,58,finger);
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
