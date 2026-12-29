// Separate silhouettes use the running, braking and landing skeletons of
// the campaign. The final texture is baked once when a cast is prepared.
(function(global){
  'use strict';
  const unit=.351;
  const {pens}=global.DockFaces;
  const ink='#170f1d',paper='#ffe0a6',blood='#832228',night='#292032';
  const roles={
    runner:{
      cloth:['#989ab0','#5f5e73','#393843','#1f1b28'],
      boot:['#eea667','#a3563c','#713830','#2d1e2b'],strip:['#fff3ca','#b3ac9b','#726b72'],
      elbows:[[-41,23],[54,41]],hand:[31.1,36.7]
    },
    scientist:{
      cloth:['#989aad','#555669','#39374a','#201d30'],
      boot:['#bd8b6a','#82403a','#542e2f','#301927'],strip:['#efe5c3','#b7b4af','#655b78'],
      elbows:[[-44,30],[48,41]],hand:[20.3,36.9]
    },
    bucket:{
      cloth:['#929bb6','#505b76','#2d354c','#171625'],
      boot:['#c4764c','#8d4737','#532b2a','#321f29'],strip:['#ffdf95','#d17f2a','#793030'],
      elbows:[[-50,33],[58,35]],hand:[20.3,36.9]
    },
    exploder:{
      cloth:['#db9865','#8b513d','#5f3b33','#301f29'],
      boot:['#b69569','#775643','#4d3234','#271c25'],strip:['#ddae63','#a18746','#36302f'],
      elbows:[[-49,34],[53,44]],hand:[20.3,36.9]
    },
    leaper:{
      cloth:['#aa789e','#73446e','#463453','#201d35'],
      boot:['#94cfb1','#468690','#214156','#191d36'],strip:['#fff6d6','#d2c49f','#95706d'],
      elbows:[[-42,30],[46,39]],hand:[20.3,36.9]
    }
  };

  function biker(c){
    const {paint,line,wash,spot}=pens(c);
    const jeans=wash(-11,-139,1,-29,'#98a9af','#627788','#42475e','#252237');
    const stitch='#acada9',shade='#332736',denim='#435264';
    // Dark lining and the far strip of faded denim.
    paint('M-110 -94 L-58 -151 L4 -137 L34 -114 L28 -72 L42 -40 L35 3 L-17 10 L-68 -25 L-84 -12 L-76 -67Z',
      wash(-62,-116,27,-40,'#55566c','#323042',ink),4.6);
    paint('M-108 -95 L-73 -70 L-53 -31 L-77 -10 L-74 -23 L-84 -21 L-79 -38 L-91 -48 L-82 -48Z',jeans,3.8);
    line('M-96 -80 L-83 -67 L-78 -57 M-76 -45 L-75 -40 M-70 -32 L-72 -24',stitch,2.4);
    // The tattered jersey bunches towards the weight-bearing hip.
    paint('M-89 -108 L-50 -127 L-25 -88 L19 -8 L2 10 L-23 4 L-45 11 L-45 -8 L-61 -6 L-56 -27 L-72 -36 L-69 -52 L-81 -59Z',
      wash(-82,-54,-2,-70,'#e09966','#bb4b2c','#823027','#421f2a'),3.6);
    paint('M-77 -70 L-63 -56 L-44 -53 L-54 -61 L-25 -51 L-41 -50 L-32 -44 L-57 -47 L-70 -56Z M-62 -37 L-51 -36 L-46 -29 L-20 -26 L-37 -21Z M-51 -17 L-42 -19 L-27 -12 L-6 -15 L-13 -6 L-42 -8Z',shade);
    line('M-76 -79 L-63 -70 L-49 -68 M-69 -48 L-61 -43 M-47 -23 L-40 -20','#f5a764',2.4);
    paint('M-98 -127 L-61 -156 L-31 -140 L-45 -109 L-58 -83 L-73 -103 L-80 -100Z',
      wash(-86,-119,-48,-80,'#271a29','#7f4639','#df966f'),3.7);
    line('M-80 -105 L-68 -107 L-63 -97 M-49 -121 L-51 -113',shade,2.2);
    // Frayed vest. Wide shoulder and the flick of its trailing corner
    // are visible behind the arm even mid sprint.
    paint('M-56 -138 L-23 -158 L6 -145 L40 -129 L34 -113 L27 -80 L68 -62 L53 -59 L70 -41 L44 -42 L58 -14 L26 -20 L6 1 L-12 -20 L-35 -49 L-45 -84 L-56 -95Z',jeans,4.7);
    paint('M20 -126 L35 -120 L23 -93 L41 -77 L53 -64 L43 -70 L27 -66 L34 -51 L1 -67 L13 -62 L5 -85Z',night);
    paint('M-51 -132 L-21 -156 L-26 -115 L-37 -96 L-16 -96 L-20 -75 L-34 -80 L-16 -58 L-14 -34 L-44 -74 L-53 -103Z',
      wash(-38,-139,-26,-68,'#b3b0a7','#757e83','#4b5161',shade),3.3);
    line('M-49 -107 L-43 -92 L-35 -82 M-34 -74 L-27 -63 M-22 -56 L-18 -51 M6 -9 L22 -22 L36 -22',stitch,2.2);
    line('M29 -135 L32 -127 L40 -126 M22 -140 L26 -131 M-28 -152 L-31 -136',paper,2.1);
    // Brass rivets and a patch split by the shoulder seam.
    for(const [x,y] of [[-36,-89],[-26,-59],[-13,-31],[9,-14]]){
      spot(x,y,4.4,4.2,ink);spot(x,y-1,2.9,2.9,'#b88c57');spot(x-1,y-2,1.3,1.6,paper);
    }
    paint('M-10 -64 L21 -79 L31 -53 L26 -44 L7 -36 L-5 -39Z',denim,3);
    paint('M-13 -67 L18 -82 L24 -72 L12 -56 L-8 -55Z',shade,2.8);
    line('M-9 -63 L10 -74 M3 -49 L8 -44 L21 -51',stitch,2);
    spot(5,-62,3.8,3.4,'#daa351');
    paint('M34 -36 L50 -35 L45 -24 L37 -29 L42 -30Z',blood);
    line('M-5 -111 L2 -124 L22 -116 M-15 -103 L-6 -92 M0 -86 L-3 -96',ink,3.7);
  }
  function hoodie(c){
    const {paint,line,wash,spot}=pens(c);
    const teal='#63bdb0',mid='#297481',blue='#163044',base='#0f1d2b',aqua='#b4dec3';
    paint('M-91 -100 L-67 -143 L-13 -147 L30 -133 L46 -101 L33 -75 L45 -48 L36 -44 L51 -27 L44 -21 L60 3 L29 6 L21 1 L7 12 L-3 3 L-26 8 L-40 5 L-56 16 L-48 -7 L-59 -1 L-55 -25 L-69 -52 L-64 -77Z',
      wash(-77,-74,20,-79,'#75ceb2',mid,'#144453',blue),4.4);
    paint('M-71 -100 L-63 -118 L-11 -144 L16 -134 L28 -127 L22 -109 L7 -116 L-13 -104 L-12 -82 L6 -61 L22 -54 L4 -54 L-7 -61 L-21 -87 L-41 -96 L-58 -75Z',base);
    paint('M-55 -59 L-39 -43 L-33 -49 L-12 -46 L-23 -50 L-29 -64 L-21 -56 L-7 -51 L-2 -40 L-19 -41 L-26 -34 L-44 -34Z',mid);
    paint('M-58 -35 L-43 -27 L-33 -33 L-45 -21 L-51 -19 L-49 -7 L-55 -3 L-52 -24Z',teal);
    paint('M-23 -12 L-4 -28 L9 -44 L19 -41 L25 -21 L40 -13 L15 -18 L9 -15 L11 -11 L-5 -14 L-11 -8Z',blue,2.4);
    line('M-20 -17 L-7 -28 L-3 -39 M25 -39 L29 -27 M14 -36 L17 -28 L16 -23',mid,3.8);
    line('M-17 -21 L-8 -35 M-56 -62 L-50 -47 M-51 -32 L-45 -32',teal,2.6);
    // Hood and piping curve around a dark inner rim.
    paint('M-52 -132 Q-42 -163 -7 -170 L26 -168 L39 -157 L36 -146 L49 -140 L50 -129 L44 -116 L29 -104 L6 -108 L-5 -99 L-12 -85 L-23 -79 L-43 -91 L-75 -86 L-91 -98 L-89 -119Z',
      wash(-3,-169,12,-95,aqua,mid,'#0e555f',base),4.4);
    paint('M-64 -126 Q-44 -156 -16 -153 Q24 -154 30 -140 L15 -139 L21 -135 L-8 -132 Q-27 -118 -25 -97 L-47 -96 L-74 -106Z',base,2.3);
    paint('M-40 -150 L-24 -164 L10 -166 L25 -156 L5 -160 L14 -155 L-4 -157 L-27 -146Z',teal);
    paint('M-23 -93 L-19 -118 L-9 -129 L-3 -124 L-8 -113 L3 -104 L-3 -100 L-16 -84Z',mid);
    line('M-16 -164 Q23 -172 36 -153 M-25 -108 L-24 -128 L-12 -141 M27 -120 L40 -128',aqua,2.7);
    line('M-47 -143 L-22 -154 M36 -143 L42 -137 M-28 -99 L-38 -111',teal,2.7);
    paint('M-74 -142 L-43 -146 L-22 -133 L-49 -113 L-49 -93 L-67 -101 L-73 -113Z',wash(-63,-140,-65,-92,base,'#61715f','#bec47d'),3);
    // Braided drawstrings and metal tips, clear of the fastening arm.
    for(const [x,y,j] of [[-60,-91,1],[-33,-90,0]]){
      spot(x,y,5,5,ink);spot(x,y,3.4,3.4,'#c7a781');
      const d=j?'M-60 -90 Q-63 -62 -57 -48':'M-33 -89 Q-37 -72 -17 -53';
      line(d,ink,8.4);line(d,'#d7c69a',4.6);
      if(j)paint('M-61 -54 L-54 -57 L-51 -43 L-59 -41Z',paper,2.1);
      else paint('M-23 -56 L-17 -61 L-9 -51 L-15 -46Z',paper,2.1);
    }
    line('M-50 -12 L-35 -19 L-16 -9 L3 -12 M14 -11 L27 -7',mid,3.3);
    line('M-36 -14 L-33 -9 M-29 -12 L-26 -8 M-20 -9 L-19 -5',teal,2);
  }

  function upper(c,k,near){
    const p=roles[k];
    const {paint,line,wash,spot}=pens(c);
    const [light,flesh,shade,dark]=p.face;
    if(!near){
      paint('M5 -13 L12 -2 L13 9 L-9 27 L-18 25 L-27 36 L-45 38 L-57 27 L-49 14 L-29 1 L-13 -14Z',
        wash(-50,8,-33,34,flesh,shade,dark),3.7);
      line('M-38 12 L-24 6 L-13 9 M-47 20 L-35 15',light,2.2);
      line('M-38 29 L-20 21 L-15 17 M-12 13 L-9 22',dark,2.1);
      return;
    }
    const punk=k==='runner';
    paint(punk?'M-18 -14 Q-13 -31 10 -24 L28 -15 L43 -1 L43 7 Q68 16 70 35 L65 52 L53 59 L34 51 L24 33 L11 29 L6 24 Q-20 19 -22 3Z':
      'M-17 -12 Q-4 -27 13 -17 L28 -11 L39 4 L38 9 L53 15 L62 39 Q55 61 34 52 L19 35 L16 27 L1 21 L-15 20 L-23 6Z',
      wash(-7,23,22,-9,dark,shade,flesh,light),4.1);
    paint('M-13 8 Q-9 -11 9 -10 L25 0 L31 13 L20 11 L9 6 L1 10 L7 18 L-1 16Z',flesh);
    paint('M-11 -10 L-3 -16 L9 -15 L21 -8 L15 -3 L3 -7 L-1 -5 L-1 -12Z',light);
    paint('M-16 9 L4 14 L25 11 L20 22 L36 32 L39 48 L29 39 L18 26 L-3 23Z',shade);
    line('M-10 3 L-4 0 L11 1 L22 8 M20 24 L28 26 L38 38',dark,2.3);
    line('M33 8 L40 16 L48 20 M47 26 L52 35',light,2.4);
    if(punk){
      paint('M-11 -23 L-5 -31 L1 -23 L15 -27 L12 -18 L-2 -16 L-15 -3 L-22 8 L-20 18 L-28 15 L-31 -5 L-25 -2 L-23 -17Z',
        wash(-15,-27,-14,10,'#b4b1a3','#5b6276','#2c2232'),3);
      // A faded red armband at a different angle from the cap sleeve.
      paint('M9 29 L21 21 L32 2 L41 -4 L46 4 L44 10 L54 17 Q45 37 25 43 L16 37Z',
        wash(19,33,45,6,'#561a2d','#ba282f','#fb5737','#ffab5d'),3.6);
      line('M15 30 L29 24 L39 10 M31 36 L45 21 L42 17','#661d29',2.4);
      line('M22 30 L32 21 M37 14 L42 6','#ff975c',2.5);
      spot(4,-9,3.7,2.1,blood);
    }else{
      paint('M-27 21 L-36 11 L-30 -8 L-22 -21 L-4 -28 L18 -19 L16 -11 L0 -13 L-10 -10 L-16 8 L-10 17 L-20 24Z',
        wash(-17,-28,-14,19,'#9bceb7','#267680','#183745'),3);
      line('M-28 14 L-23 -5 L-13 -16 L-2 -19','#9cd1b9',2.7);
      line('M39 37 L32 29 L23 28 M41 32 L32 22 L35 17','#773843',2.5);
    }
  }
  function trousers(c,k,near){
    const p=roles[k];
    const {paint,line,wash,spot}=pens(c);
    const [light,mid,shade,dark]=p.cloth;
    const runner=k==='runner';
    paint('M-28 1 L-22 -13 L-13 -19 L9 -18 L26 -14 L28 4 L24 15 L31 27 L24 27 L25 40 L20 48 L19 62 Q4 81 -18 69 L-24 55 L-22 48 L-28 42 L-25 34 L-28 25 L-24 18Z',
      wash(-25,22,22,14,mid,shade,dark),4.3);
    paint('M-20 1 L3 6 L-2 8 L14 17 L3 14 L12 23 L-5 18 L-14 10 L-22 16Z M-18 25 L-1 35 L12 31 L6 39 L18 35 L-1 50 L-20 41 L-17 37 L0 40Z',shade);
    line('M-18 4 L-6 7 M-15 18 L-6 25 M-25 31 L-19 38 M19 -4 L20 7',light,2.2);
    line('M24 23 L17 20 L8 24 M-24 22 L-11 30 L-4 30 M-19 45 L-3 49',dark,2.5);
    if(!near)return;
    if(runner||k==='bucket'||k==='exploder'){
      paint('M-6 4 L22 -2 L28 28 L21 36 L-5 39 L-10 35Z',wash(-9,6,5,39,mid,shade,dark),3.3);
      paint('M-10 6 L24 0 L25 11 L9 19 L-9 16Z',mid,2.5);
      line('M-6 9 L17 4 M-5 24 L-4 34 L3 33',light,2.2);
      spot(9,12,3,3,dark);
      spot(9,11,1.9,1.7,paper);
    }
    if(!runner&&k!=='leaper')return;
    const pad=runner?['#ecc483','#957059','#633f38','#342129']:['#da89c1','#82407f','#472950','#22162f'];
    paint('M-19 48 L-1 42 L7 45 L17 56 L14 68 L4 74 L-15 73 L-28 65 L-28 53Z',wash(-19,45,11,66,...pad),3.7);
    paint('M-20 50 L-5 45 L3 49 L8 63 L3 67 L-14 66 L-21 62Z',
      wash(-21,45,-8,67,pad[0],pad[1],pad[2]),2.4);
    line('M-20 55 L-14 49 L-7 48 M-17 58 L-14 54',pad[0],2.1);
    spot(-21,63,2.9,2.4,pad[3]);spot(8,56,2,2.2,pad[3]);
  }
  function socks(c,k,near){
    const {paint,line,wash}=pens(c);
    const [lit,mid,shadow,dark]=roles[k].cloth;
    paint('M-21 -10 L14 -9 L22 -2 L26 19 L17 42 L16 60 L-19 63 L-19 39 L-26 8Z',
      wash(-21,22,19,21,lit,mid,shadow,dark),3.9);
    paint('M-19 2 L-9 9 L-1 7 L8 12 L17 10 L14 17 L6 20 L3 17 L10 23 L-5 23 L-18 16 L-8 13Z',shadow);
    if(k==='runner'){
      paint('M-22 19 L-2 23 L17 22 L22 18 L28 24 L21 34 L24 48 L-15 51 L-22 46 L-21 36 L-29 28Z',
        wash(-20,25,24,44,'#987467','#514451','#302e40','#231e2c'),3.5);
      line('M-20 25 L-10 30 L0 29 M-15 40 L-7 43 L0 40 M14 41 L19 39 M-13 12 L-3 17',lit,2.27);
      line('M18 28 L14 36 L1 38 M-11 32 L-4 37 L-16 36',shadow,3.8);
    }else{
      paint('M-21 13 L22 9 L21 54 L-18 61Z',wash(-19,19,21,23,'#d7cdb5','#828280','#483849'),3.7);
      line('M-16 32 L16 28 M-16 40 L17 37 M-16 48 L14 45','#544051',3.3);
      line('M-9 28 L-8 53 M2 23 L3 47','#f1e2b9',1.8);
      paint('M-27 4 L-7 11 L21 5 L26 12 L26 24 L12 29 L-20 31 L-27 27Z',
        wash(-18,10,19,20,lit,mid,shadow),3.4);
      line('M-21 9 L-12 14 L-5 14 M-20 17 L-15 21 L13 18',near?lit:mid,2.3);
    }
  }

  function shoe(c,k){
    const {paint,line,wash,spot}=pens(c);
    const [top,side,shade,dark]=roles[k].boot;
    const canvas=k==='leaper',sole=canvas?'#e1c498':'#543635',tip=canvas?'#f8eaca':'#dc9560';
    paint('M-67 18 L-52 10 L-34 7 L-16 -21 L-7 -26 L3 -16 L23 -22 L30 -19 L27 4 L32 17 L33 31 L14 37 L-19 35 L-53 40 L-69 27Z',
      wash(-20,4,0,31,top,side,shade,dark),3.8);
    // Laminated heel wraps around the visible side of the foot.
    paint('M-20 26 L-11 7 L5 3 L19 -11 L22 2 L10 11 L8 17 L28 16 L31 29 L-23 32Z',
      wash(-2,10,8,26,side,shade,dark),2.6);
    paint('M-43 8 L-23 9 L-22 19 L-29 27 L-48 24 L-68 25 L-68 18 L-59 13Z',
      wash(-40,10,-43,32,tip,canvas?'#ccb59a':side,canvas?'#92705f':shade),2.6);
    line('M-61 20 L-52 14 L-38 12 M-20 -9 L-13 -15 M12 -5 L21 -10 M24 8 L19 13',tip,2.2);
    paint('M-37 5 L-22 -14 L-17 -21 L-2 -18 L-6 -4 L-15 13 L-27 18Z',shade,2.7);
    for(let i=0;i<4;i++){
      const x=-31+4.9*i,y=6-i*5.9;
      spot(x+10,y+6,3.8,3.8,ink);
      line('M'+x+' '+y+'l11 6',ink,4.7);
      line('M'+x+' '+y+'l10 5',canvas?paper:top,2.3);
    }
    if(canvas){
      line('M-10 21 L-3 13 L5 9 M1 22 L13 11',top,3.7);
      spot(11,-1,5.7,5.7,dark);spot(11,-2,3.6,3.8,sole);
      line('M-17 23 L-12 17',sole,1.5);
    }else{
      paint('M-3 -8 L26 -17 L30 -5 L13 -1 L-6 6Z',shade,2.6);
      paint('M0 -7 L12 -11 L14 -1 L1 2Z',sole,2.8);
      line('M2 -5 L9 -8 M16 -9 L25 -12',tip,1.9);
      line('M9 10 L-2 15 L-5 25',side,2.4);
    }
    paint('M-70 23 L-55 27 L-22 25 L-12 23 L-3 26 L16 24 L33 20 L36 32 L32 39 L22 39 L19 44 L15 44 L12 40 L7 40 L5 43 L-3 43 L-5 36 L-17 37 L-22 43 L-30 43 L-31 39 L-37 40 L-39 44 L-53 44 L-58 40 L-67 39 L-73 33Z',
      wash(-19,21,-14,46,sole,canvas?tip:shade,dark),3.9);
    line('M-69 27 L-58 32 L-24 30 M-16 28 L-10 28 M15 30 L28 27',tip,1.9);
    line('M-61 35 L-52 36 L-23 35 M-1 34 L28 32',dark,2);
  }
  function belt(c,k){
    const {paint,line,wash}=pens(c);
    const [top,side,shade,dark]=roles[k].cloth;
    paint('M-41 -12 L-33 -23 L16 -21 L33 -13 L35 7 L15 25 L-12 18 L-20 26 L-42 12Z',
      wash(-7,-16,6,17,side,shade,dark),4.2);
    paint('M-43 -17 L6 -15 L34 -22 L37 -8 L2 0 L-42 -3Z',dark,3.2);
    paint('M-3 -18 L14 -18 L18 -2 L-1 1Z',top,2.1);
    line('M2 -13 L11 -13 L12 -6 L5 -6 M-35 -7 L-19 -5',dark,2.6);
    line('M-21 -11 L-18 -4 M27 -16 L28 -11',side,4.6);
  }

  function laboratory(c){
    const {paint,line,wash,spot}=pens(c);
    // Faded hospital whites. The rear skirt and the tucked shirt turn
    // under the rib cage while the near lapel catches the sky.
    paint('M-80 -116 L-51 -118 L5 -65 L-9 -18 L-59 35 L-82 29 L-75 21 L-87 20 L-62 -15 L-79 -54 L-83 -83Z',
      wash(-77,-86,-20,2,'#9b95a1','#544860','#302436'),4.1);
    paint('M-72 -100 L-67 -112 L-54 -53 L-44 -8 L-75 20 L-52 -21 L-71 -52Z','#e7dfc8');
    paint('M-81 -143 L-46 -148 L-14 -112 L33 -106 L46 -59 L32 -2 L-22 -8 L-53 -15 L-54 -49 L-66 -80 L-80 -94Z',
      wash(-63,-130,15,-42,'#879b9b','#50616e','#2f354b','#1f1b30'),4);
    paint('M-73 -143 L-59 -153 L-20 -123 L-8 -99 L-35 -82 L-64 -109Z',
      wash(-54,-126,-38,-87,'#372238','#855b56','#ceb387'),3.6);
    paint('M-65 -107 L-46 -93 L-19 -113 L3 -105 L-32 -66 L-44 -80 L-54 -67Z','#415361',2.9);
    line('M-41 -63 L-19 -49 M-25 -53 L-18 -38 L5 -29 M-29 -19 L-13 -21','#6f7984',2.9);
    paint('M3 -128 L30 -119 L56 -93 L51 -45 L75 -3 L60 -7 L81 18 L67 16 L67 35 L54 28 L31 50 L16 29 L10 42 L3 11 L-24 -64 L-21 -87Z',
      wash(-8,-99,54,-38,'#fffae7','#f7eed4','#d6d4c6','#a29fac','#615a77'),4.6);
    paint('M17 -87 L33 -66 L19 -41 L31 -43 L48 -53 L36 -25 L53 -28 L48 -8 L64 3 L33 -6 L25 0 L23 -7 L15 4 L16 -16 L4 -30Z','#adaab0');
    paint('M5 -126 L20 -106 L12 -76 L27 -76 L5 -22 L-11 -64 L-26 -97Z',
      wash(-11,-95,17,-48,'#fff7e2','#f6e5ca','#a6b0bd'),3.6);
    line('M-9 -107 L5 -115 L12 -99 M6 -68 L-7 -91 M20 4 L28 28 M55 -8 L60 -2','#fffbec',2.7);
    line('M-4 -87 L4 -76 M1 -59 L7 -48 M5 -19 L25 19 M48 24 L46 12 M47 -33 L38 -31','#756d81',2.2);
    paint('M26 -22 L45 -35 L53 -20 L51 3 L37 11 L28 5Z','#8a8796',2.9);
    paint('M24 -29 L45 -37 L48 -28 L29 -18Z','#e4dfc8',2.1);
    // Badge sleeve with a chipped cyan vial inside.
    paint('M13 -48 L19 -51 L21 -47 L26 -28 L22 -22 L16 -25Z',
      wash(14,-38,24,-39,'#16506c','#87ffff','#1fa9b7'),2.1);
    line('M12 -49 L19 -52 M17 -35 L23 -37','#fffcdf',2.5);
    paint('M33 5 L45 -7 L45 7 L52 3 L48 16 L51 24 L41 19 L32 26 L35 12 L28 11Z M22 11 L25 9 L26 19Z',blood);
    for(const [x,y] of [[15,14],[29,2],[9,-19],[56,11]])spot(x,y,2.1,2.6,'#a23837');
  }
  function necktie(c){
    const {paint,line,wash}=pens(c);
    paint('M-4 -5 L8 -3 L14 29 L10 42 L21 69 L13 89 L-1 75 L-2 48 L2 31Z',
      wash(-2,22,17,18,'#8a1b29','#ef4833','#6d1831'),3);
    paint('M-10 -7 L-4 -12 L10 -10 L11 0 L6 8 L-3 7Z','#bf302c',2.8);
    line('M0 13 L3 29 M5 61 L9 72 M-5 -6 L1 -7','#ff9051',2.2);
    line('M1 43 L7 40 M4 55 L11 51 M2 -3 L7 2','#67152a',2.1);
  }
  function industry(c){
    const {paint,line,wash,spot}=pens(c);
    // Suspender straps wrap around the front of a broad barrel chest.
    paint('M-65 -162 L-29 -175 L-17 -145 L12 -128 L30 -119 L18 -78 L-32 -74 L-53 -101 L-53 -122Z',
      wash(-62,-142,2,-99,'#523142','#9c6d54','#c0915f','#67434b'),4.1);
    line('M-47 -135 L-31 -123 L-34 -107 M-17 -137 L-12 -123 L-1 -124',night,2.4);
    paint('M-61 -105 L-38 -99 L-29 -93 L-23 -116 L2 -134 L28 -127 L50 -104 L51 -78 L34 -29 L-58 -19 L-77 -44 L-86 -79Z',
      wash(-59,-101,34,-39,'#ffc056','#c67231','#93482e','#482539'),4.2);
    paint('M-82 -82 L-66 -104 L-55 -115 L-28 -96 L-28 -82 L-53 -89 L-69 -75Z M-28 -91 L-15 -121 L2 -126 L29 -127 L2 -107 L-13 -76Z',
      wash(-18,-122,-17,-78,'#ffd56d','#bd6330','#743331'),3.5);
    line('M-31 -77 L-28 -58 M-35 -70 L-53 -77 L-64 -77 M-41 -63 L-55 -65 M-1 -99 L-12 -84','#672937',2.4);
    paint('M-65 -50 L-20 -61 L-19 -73 L-7 -74 L37 -75 L45 -50 L41 -21 L49 -11 L20 -3 L-20 -6 L-36 1 L-68 -12 L-71 -26Z',
      wash(-68,-55,19,-18,'#7c8798','#48546a','#2e334d','#231e31'),4.1);
    paint('M-51 -41 L-17 -48 L-14 -23 L-26 -13 L-43 -17Z',wash(-45,-43,-35,-16,'#778092','#35334d'),2.8);
    line('M-48 -35 L-28 -39 M-46 -29 L-42 -21 L-28 -18 M-62 -15 L-56 -12 M11 -17 L27 -22','#b7aca0',2.1);
    // Each clasp has a folded overhang, rivet and steel highlight.
    function strap(x,y,r,far){
      c.save();c.translate(x,y);c.rotate(r);
      paint('M-10 -59 Q-11 -78 19 -87 L34 -80 Q10 -74 10 -54 L11 -1 L-8 0Z',
        wash(-12,-37,12,-38,'#ffb742','#ff7527','#9c3523'),3.5);
      paint('M-10 -31 L10 -32 L10 -19 L-10 -18Z',far?'#ac9687':paper,1.8);
      line('M-5 -54 Q-8 -66 4 -73 M-5 -42 L-5 -38',paper,2.2);
      paint('M-13 -9 L13 -9 L15 5 L9 10 L9 19 L0 25 L-9 19 L-10 10 L-13 7Z',
        wash(-12,-9,7,8,'#aabcca','#566271','#251927'),3.4);
      paint('M-8 -4 L9 -4 L8 3 L-8 3Z','#af4728',1.8);
      spot(0,15,4.1,4.1,ink);spot(0,15,3.1,3.1,'#da833e');
      line('M-10 -6 L4 -6 M-1 13 L2 12','#fff2bc',2.1);c.restore();
    }
    strap(-61,-51,-.21,true);
    strap(-9,-60,-.27,false);
    line('M-52 -12 L-19 -9 M-2 -34 L5 -27 L24 -31',ink,3.6);
    spot(-26,-29,2.9,2.7,'#ad9040');
  }
  function furnace(c){
    const {paint,line,spot,wash}=pens(c);
    // The canvas jacket is scorched from within. Molten fissures lead
    // down to the three blisters. Those are painted on their own hinge.
    paint('M-65 -164 L-23 -168 L-6 -148 L17 -141 L23 -103 L12 -67 L-3 -32 L-61 -15 L-79 -51 L-96 -94 L-75 -122Z',
      wash(-62,-116,-27,-51,'#663128','#ad5532','#e67f32','#6e2b30'),4.5);
    paint('M-54 -118 L-41 -124 L-8 -123 L-34 -107 L-27 -80 L-42 -86 L-60 -82 L-43 -91 L-62 -99 L-48 -98Z M-82 -94 L-63 -104 L-69 -94 L-75 -92 L-70 -76 L-79 -85Z','#6a2c2f');
    line('M-62 -139 L-33 -122 L-43 -111 L-39 -87 M-77 -79 L-57 -92 L-51 -89 L-42 -70 M-46 -99 L-25 -108 L-14 -99','#ff6616',6);
    line('M-65 -139 L-33 -122 L-43 -111 L-39 -89 M-67 -86 L-57 -92 L-49 -89 L-42 -70 M-45 -99 L-25 -108 L-13 -99','#ffcd37',2.2);
    paint('M-84 -131 L-67 -113 L-91 -84 L-77 -53 L-86 -50 L-107 -92 L-92 -118Z M4 -156 L36 -146 L61 -117 L51 -92 L81 -44 L70 -48 L92 -19 L65 -16 L62 3 L45 -5 L32 18 L14 5 L-3 15 L-8 -27 L-22 -62 L-22 -89 L-40 -120Z',
      wash(-12,-134,55,-11,'#aa9d55','#615f3b','#484539','#271e2c'),4.6);
    paint('M7 -142 L37 -135 L20 -122 L-1 -119 L18 -106 L26 -75 L45 -69 L33 -43 L19 -33 L12 -17 L10 -55 L-8 -68 L-4 -80 L-16 -96 L-17 -126Z','#393431');
    paint('M-16 -144 L16 -155 L42 -137 L11 -136 L-5 -122 L-1 -85 L-20 -71 L-24 -104 L-47 -115 L-37 -133Z',
      wash(-23,-139,-10,-82,'#e1bc6e','#838047','#443632'),3.7);
    line('M-18 -137 L7 -148 L16 -149 M-36 -118 L-24 -115 L-17 -93 M2 -19 L7 -2 M14 -72 L26 -67','#d7bb6e',2.5);
    line('M-11 -71 L-3 -57 L3 -34 M19 0 L23 -11 L36 -18 M44 -26 L36 -37 M41 -78 L53 -66','#27172a',3.3);
    paint('M7 -64 L35 -71 L43 -52 L23 -32 L9 -38Z',
      wash(7,-66,40,-37,'#a78e4d','#3a2f31'),3.5);
    paint('M3 -71 L34 -79 L37 -64 L16 -52 L6 -58Z','#857746',2.6);
    spot(18,-63,3.8,3.4,ink);spot(18,-64,2.4,2.2,'#d7ad60');
    paint('M44 -38 L50 -56 L61 -57 L65 -48 L57 -48 L52 -33 L59 -36 L47 -22Z','#a14123');
    line('M46 -31 L54 -51 L61 -51','#ef712b',1.8);
  }

  function coal(c,n){
    const {paint,line,spot,wash}=pens(c);
    const hot=['#95302a','#db4a16','#f57b1e'][n];
    const core=['#ffaf25','#ffef66','#ffffb0'][n];
    // Hold the value at close range. No flashing full-screen effect.
    paint('M-30 -30 L-26 -45 L-17 -49 L1 -40 L14 -46 L31 -34 L26 -22 L36 -11 L46 18 L37 31 L29 37 L11 38 L1 43 L-19 37 L-37 34 L-44 19 L-40 -7Z',
      wash(-34,-26,22,32,'#7f3027',hot,'#bd3521','#521828'),3.7);
    paint('M-20 1 L-32 -9 L-19 -5 L-8 -11 L2 -1 L-3 -21 L8 -16 L12 -7 L21 -16 L17 2 L32 4 L18 9 L22 30 L8 17 L3 28 L-4 19 L-7 32Z',hot);
    line('M-29 17 L-40 24 M-29 7 L-29 -19 L-16 -29 M5 10 L14 28 L12 33 M-3 -5 L12 -11 L16 -20 L27 -22 M21 8 L36 18',core,1.9+n*.68);
    for(const [x,y,r] of [[-13,-25,11],[-16,11,18],[21,12,10],[3,-12,4]]){
      const size=r*(1+n*.09);
      spot(x,y+3,size+3,size+2,'#571929');
      const bloom=c.createRadialGradient(x,y,0,x,y,size*1.98);
      bloom.addColorStop(0,'#fffa64');bloom.addColorStop(.51,'#ff6615b6');bloom.addColorStop(1,'#ff3e1000');
      spot(x,y,size*2,size*2,bloom);
      spot(x,y,size,size,wash(x-3,y-size,x+4,y+size,hot,core,'#ff6717','#7e2825'));
      spot(x-1,y-2,size*.64,size*.62,core);
      spot(x-size*.32,y-size*.31,size*.26,size*.26,n?'#ffffda':'#ffed93');
    }
    line('M-29 28 L-20 32 L-12 30 M-19 -38 L-10 -37 M19 26 L27 23',core,2.1);
  }
  function tunic(c,k,near){
    const {paint,line,spot,wash}=pens(c);
    const [rim,tone,shade]=roles[k].strip;
    const lab=k==='scientist',fire=k==='exploder';
    const [x,y]=roles[k].elbows[+near];
    c.save();
    // Draw the sleeve along its actual bone so changing an elbow never
    // produces a gap between a cuff and its forearm.
    c.rotate(Math.atan2(y,x));c.scale(Math.hypot(x,y)/66,near?1:-.88);
    paint('M-16 -19 Q-3 -32 18 -26 L37 -16 L56 -17 L68 -11 L80 -8 L82 8 L64 21 L43 20 L27 23 L4 29 L-20 19 L-29 3Z',
      wash(11,-27,20,24,rim,tone,shade,night),4.3);
    paint('M-18 6 L-9 -10 L1 -16 L17 -14 L13 -8 L23 -7 L34 1 L27 3 L39 11 L5 3 L-6 10Z',tone);
    paint('M-15 -11 L-1 -22 L12 -20 L6 -15 L20 -10 L2 -11 L-5 -14Z',rim);
    line('M-22 9 L-18 15 L-5 19 M3 11 L22 14 L13 17 M25 -13 L32 -2 L50 4 M7 -23 L19 -19',shade,2.4);
    line('M-2 -17 L8 -18 M-8 -10 L-17 1 M23 -9 L33 -5 M44 -14 L57 -9',rim,2.4);
    if(fire){
      paint('M35 -13 L52 -23 L48 -9 L63 -19 L69 -6 L76 -9 L75 15 L51 24 L46 18 L28 29 L33 19 L47 7Z',
        wash(44,-20,61,23,'#d7843c','#984026','#4f2725'),3.6);
      line('M39 21 L58 4 L48 -1 L53 -11 M58 4 L68 2 L74 7','#ffc048',2.4);
      line('M30 -8 L33 2 L10 -1 L26 19','#9d3c28',4);
    }else{
      paint('M33 -13 L41 -19 L50 -15 L60 -21 L71 -14 L68 5 L74 17 L61 23 L48 19 L34 24 L29 17 L36 5Z',
        wash(36,-12,56,24,rim,tone,shade,night),3.7);
      line('M41 -13 L49 -2 L43 6 L46 17 M50 15 L57 13 L58 6 M50 -5 L56 -9 L63 -14',shade,2.5);
      line('M38 -10 L43 -2 M50 -12 L55 -15 L64 -16 M41 12 L42 15',rim,2.9);
      if(lab){
        paint('M-18 -16 L-7 -26 L4 -26 L-6 -13 L-10 -1 L-8 9 L-14 3 L-17 16 L-28 11 L-22 1Z',night);
        paint('M48 -14 L52 -5 L60 -10 L63 -6 L60 -1 L65 5 L56 6 L48 3 L52 1 L45 -2Z',blood);
        spot(39,-7,2.3,1.8,blood);
      }else{
        line('M14 -18 L25 -10 M-6 -2 L1 -4 L16 3 M38 -14 L33 -18','#98502b',2.3);
        paint('M-19 18 L-11 20 L-17 23 L-26 13 L-30 4 L-27 -12 L-19 -18 L-8 -22 L-18 -8Z','#bf5d23',2.3);
      }
    }
    c.restore();
  }

  function fieldShin(c,k){
    const {paint,line,wash,spot}=pens(c);
    const [rim,tone,shade,dark]=roles[k].cloth;
    paint('M-23 -7 L9 -11 L20 -6 L24 4 L22 17 L27 29 L22 42 L23 53 L15 67 L-14 67 L-22 55 L-20 39 L-27 30 L-18 21 L-24 14Z',
      wash(-20,25,24,17,rim,tone,shade,dark),4);
    paint('M-17 15 L-7 12 L-2 17 L10 12 L6 24 L12 30 L-6 26 L-6 31 L-19 28Z M-11 39 L-3 43 L16 35 L8 49 L1 52 L-13 48Z',shade);
    line('M-21 25 L-9 20 L-6 22 M-14 35 L-8 38 L1 36 M-18 48 L-1 54',rim,2);
    if(k==='scientist')return;
    if(k==='exploder'){
      paint('M-21 30 L-9 34 L20 28 L25 40 L20 47 L24 54 L8 61 L-15 58 L-26 54 L-23 42 L-29 36Z',tone,3.8);
      line('M-20 38 L-10 42 L19 35 M-13 50 L16 45',dark,2.9);
      line('M-15 36 L-8 37 L3 35 M-10 45 L3 43',rim,2.4);
      return;
    }
    paint('M-26 -10 L-9 -18 L10 -14 L17 -8 L16 10 L9 26 L-7 32 L-23 20 L-29 6Z',
      wash(-22,-7,5,21,'#c7c6bb','#717480','#3c374a','#251c31'),3.6);
    paint('M-22 -8 L-7 -11 L6 -7 L0 21 L-16 13Z',wash(-12,-7,3,7,'#f3d9ad','#6c6468'),2.1);
    line('M-13 12 L-9 -6 M7 12 L10 1','#393141',2.6);
    spot(-23,6,2.4,2.5,dark);spot(9,-7,2.7,2.8,dark);
    line('M-19 37 L3 45 L23 39',dark,6);
    line('M-14 37 L1 42 L18 38','#b97c47',3.3);
  }

  function field(k,put){
    const anchor=global.StreetHeads.stricken(k,put);
    const lab=k==='scientist',fire=k==='exploder',deep=k==='bucket';
    put('coat',-119,-181,221,240,lab?laboratory:fire?furnace:industry);
    if(lab){
      put('tie',-16,-16,45,113,necktie);
      anchor.tie=[-44*unit,-86*unit];
    }
    if(fire){
      for(let j=0;j<3;j++)put('coal'+j,-65,-63,133,126,c=>coal(c,j));
      anchor.coal=[-46*unit,-48*unit];
    }
    put('waist',-53,-29,103,63,c=>belt(c,k));
    for(let i=0;i<2;i++){
      const side=!!i;
      put('sleeve'+i,-86,-41,181,125,c=>tunic(c,k,side));
      put('fore'+i,-92,-33,185,170,c=>forearm(c,k,side));
      put('thigh'+i,-36,-25,73,109,c=>{
        c.scale(deep?1.09:1,fire?.85:1);
        trousers(c,k,side);
      });
      put('shin'+i,-37,-21,74,95,c=>{
        c.scale(1,lab?1:fire?.79:.84);
        fieldShin(c,k);
      });
    }
    put('shoe1',-81,-32,122,85,c=>{
      shoe(c,k);
      if(deep){
        const {paint,line,spot,wash}=pens(c);
        paint('M-71 21 Q-65 6 -45 6 L-32 12 L-28 24 L-52 28 L-72 24Z',
          wash(-65,8,-56,30,'#f1dab9','#8c8691','#554755','#2b1d2b'),3.1);
        line('M-68 20 L-58 13 L-48 12 M-64 23 L-56 17',paper,2.4);
        spot(-38,18,3.3,3,ink);
      }
    });
    return anchor;
  }

  function forearm(c,k,near){
    const p=roles[k];
    if(near){
      // Register the open hand to the exact rail/cable and crate sockets.
      // The rope remains inside the knuckles when the elbow flexes.
      const [x,y]=p.elbows[1],u=p.hand[0]/unit-x,v=p.hand[1]/unit-y;
      const ax=13.59,ay=55.44;
      const angle=Math.atan2(ay,ax)-Math.atan2(v,u);
      const ratio=Math.hypot(u,v)/Math.hypot(ax,ay);
      c.rotate(-angle);c.scale(ratio,ratio);
    }
    global.DockSuit.forearm(c,k==='leaper'?2:k==='scientist'?1:k==='bucket'?4:0,p,near);
    if(k==='exploder'){
      const {line}=pens(c);
      const mark=near?'M-6 2 L4 8 L1 21 L8 25 L-1 35 M1 21 L-11 20':'M-7 -4 L-23 5 L-34 -1 L-43 7';
      line(mark,'#c52a16',5.4);line(mark,'#ffb223',2.2);
    }
  }

  function fast(k,put){
    const head=global.StreetHeads.fast(k,put);
    put('coat',-119,-178,200,208,k==='runner'?biker:hoodie);
    put('waist',-53,-29,103,63,c=>belt(c,k));
    for(let i=0;i<2;i++){
      const side=!!i;
      put('sleeve'+i,-64,-36,144,105,c=>upper(c,k,side));
      put('fore'+i,-92,-32,185,158,c=>forearm(c,k,side));
      put('thigh'+i,-36,-25,73,109,c=>trousers(c,k,side));
      put('shin'+i,-36,-18,72,88,c=>socks(c,k,side));
    }
    put('shoe1',-79,-32,122,85,c=>shoe(c,k));
    return head;
  }

  function dress(k){
    const p=roles[k];
    p.face=global.StreetHeads.colors[k].face;
    const pieces={};
    function put(id,x,y,w,h,draw){
      const canvas=document.createElement('canvas');
      canvas.width=w;canvas.height=h;
      const c=canvas.getContext('2d',{willReadFrequently:true});
      c.translate(-x,-y);
      draw(c);
      if(id.endsWith('0')){
        c.globalCompositeOperation='source-atop';
        c.fillStyle=id==='fore0'?'#27193121':'#1f1b3c45';
        c.fillRect(x,y,w,h);
      }
      pieces[id]=global.InkBinding.cut(id,canvas,-x,-y,unit,unit);
    }
    const head=k==='runner'||k==='leaper'?fast(k,put):field(k,put);
    const page=global.InkBinding.pack(Object.values(pieces),k==='runner'||k==='leaper'?640:768);
    pieces.shoe0=pieces.shoe1;
    const elbows=p.elbows.map(pair=>pair.map(v=>v*unit));
    return {pieces,page,sockets:{...head,elbows,hand:p.hand,capacity:16}};
  }
  global.StreetSuits={has:k=>!!roles[k],dress};
})(window);
