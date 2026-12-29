// The dock slaughterman and the foundry champion use the same leather
// harness. Their masks, weapons, shoulder silhouette and tells differ.
(function(global){
  'use strict';
  const {register,pens,bolt,chain,tone,chrome,ice,steel,grey,pitch,amber,
    reach,arms,support,smooth,turn,mix,clamp,point}=global.BossInk;
  const {sin,cos,PI,max,min,atan2}=Math;
  const hide=['#ffcf92','#b47945','#694037','#372136'];
  const oxide=['#ffc491','#be6241','#753136','#3c1831'];
  const ash=['#dce4d5','#9aafa0','#546674','#303045'];
  const jade=['#d1d39c','#91a067','#58604f','#313045'];
  const rust=['#f5c48d','#b07550','#6b5144','#362333'];
  const red=['#ff9663','#dd4231','#932235','#4d1930'];
  const bone='#fff0b5',inc='#ff5434',cold='#7ce3f1';
  function eye(c,x,y,side,alpha){
    const {paint,line,spot,wash}=pens(c);
    c.save();c.translate(x,y);c.scale(side,1);
    paint('M-25 -9 L-6 -5 L21 -16 L23 -3 C20 15 3 19 -9 14 L-21 6Z',tone,4);
    paint('M-18 1 L19 -10 Q13 12 -6 9Z',wash(-7,-8,-2,11,'#e23922','#ff7015','#8b0a1f'),2.1);
    spot(-.5,2,6.7,5.5,alpha?'#ffcd1b':inc);
    spot(0,1.3,3.8,3.5,'#fff78c');
    line('M-23 -4 L-14 -7 L21 -19',alpha?amber[0]:'#e4c67f',3);
    line('M10 15 L16 11 L24 1','#6d2528',3);
    c.restore();
  }

  function head(c,kit){
    const {paint,line,wash,spot}=pens(c);
    const alpha=kit.alpha,flesh=alpha?rust:jade;
    const mask=alpha?red:hide;
    // The cranium is behind the lip of an asymmetrical iron mask. The
    // exposed ear and scalp face away from the muzzle flash.
    paint('M-101 -93 Q-105 -163 -36 -177 C16 -192 73 -161 86 -102 L80 -55 Q94 -25 64 -4 L17 11 L-32 19 L-96 -14 L-105 -49Z',
      wash(-98,-154,80,-61,...flesh),5);
    paint('M-12 -174 Q60 -178 81 -105 L69 -101 L55 -132 L25 -145 L15 -155 L-42 -154Z',
      wash(36,-178,44,-110,flesh[0],flesh[1],flesh[2]),2.2);
    paint('M68 -78 L79 -90 Q109 -97 105 -65 C99 -36 84 -26 64 -33Z',wash(74,-88,99,-42,...flesh),4.5);
    line('M78 -75 Q92 -91 96 -74 L90 -58 L78 -56 L81 -45 M72 -85 L61 -74',flesh[3],4);
    bolt(c,84,-42,5,bone,hide[2]);
    line('M-5 -161 L13 -162 L21 -157 M40 -153 L55 -143 M66 -134 L72 -120 M99 -79 L98 -69',bone,2.4);
    for(const [x,y,a] of [[32,-154,-.6],[52,-129,.26],[56,-68,-.9],[19,-22,.3]]){
      c.save();c.translate(x,y);c.rotate(a);
      line('M-18 -9 L-9 -6 L5 3 L21 10',tone,3.7);
      line('M-12 -10 L-18 1 M-3 -5 L-9 5 M8 0 L2 11 M17 6 L13 16',flesh[3],3.2);
      line('M-15 -9 L-17 -4 M-5 -5 L-7 -1 M6 1 L4 5 M15 7 L13 10',flesh[0],1.85);
      c.restore();
    }
    paint('M-91 -122 L-5 -122 L73 -130 L85 -108 L67 -97 L16 -90 L-99 -83Z',
      wash(61,-127,62,-95,...hide),4.1);
    line('M46 -122 L65 -124 L75 -126 M61 -103 L75 -111',bone,2.3);
    bolt(c,65,-114,5.3);
    paint('M-89 -65 Q-58 -79 -34 -71 L13 -98 L60 -96 L67 -68 L42 -43 L33 -13 L-12 5 L-74 -13 L-98 -31Z',
      wash(-50,-82,8,-17,flesh[0],flesh[1],flesh[2],flesh[3]),3.55);
    line('M13 -53 L25 -56 L38 -72 M22 -34 L31 -35 L34 -42 M-22 -35 L-30 -30',flesh[3],3.4);
    paint('M-95 -38 Q-62 -28 -32 -37 L-4 -46 L9 -36 L2 -24 L11 -14 L-4 9 L-87 -4 L-98 -17Z',tone,2.7);
    paint('M-84 -32 L-74 -30 L-75 -18 L-80 -15 L-86 -23Z M-66 -30 L-52 -30 L-52 -20 L-62 -18Z M-47 -30 L-36 -32 L-29 -21 L-36 -15 L-43 -17Z M-26 -34 L-15 -39 L-8 -25 L-19 -16Z',
      wash(-53,-36,-51,-13,bone,'#c38d51','#7b3b39'),3.2);
    // Hand-hammered sheet with a split temple and a narrow nose guard.
    paint('M-108 -87 L-106 -127 L-91 -153 L-58 -172 L-29 -178 L-12 -173 L1 -160 L-7 -147 L3 -137 L-4 -124 L-16 -119 L-12 -107 L-26 -101 L-33 -81 L-38 -52 L-62 -42 L-75 -49 L-72 -67 L-93 -71 L-94 -39 L-87 -28 L-92 -18 L-105 -26Z',
      wash(-109,-165,-29,-57,...mask),5.05);
    paint('M-63 -118 L-29 -125 L-32 -101 L-42 -84 L-42 -52 L-62 -48 L-73 -55 L-69 -94Z',
      wash(-71,-96,-39,-97,...rust),3.7);
    paint('M-109 -84 L-106 -120 L-76 -126 L-66 -88 L-75 -60 L-89 -66 L-94 -50 L-105 -47Z',
      wash(-112,-106,-69,-93,...mask),3.2);
    line('M-99 -130 Q-94 -154 -59 -163 L-42 -167 M-102 -114 L-90 -116 M-61 -111 L-64 -67 M-70 -55 L-61 -53',bone,2.85);
    paint('M-47 -102 L-41 -118 L-19 -117 L-8 -125 L17 -128 L30 -119 L49 -120 L56 -99 L45 -86 L45 -59 L32 -44 L10 -40 L-6 -54 L2 -74 L-21 -69 L-35 -73Z',
      wash(-43,-129,37,-58,...mask),4.45);
    line('M-31 -108 L-15 -108 L7 -118 L18 -120 M29 -50 L37 -58 L38 -74 M49 -113 L49 -104',bone,2.65);
    eye(c,-88,-87,-.56,alpha);eye(c,-12,-88,1.11,alpha);
    paint('M-59 -64 L-41 -67 L-36 -53 L-44 -52 L-60 -55Z',wash(-55,-66,-42,-53,grey[0],grey[1],grey[3]),2.55);
    for(const [x,y,r] of [[-98,-124,4.7],[-78,-129,5.2],[-54,-132,5.8],[-30,-134,4.9],[35,-106,6.6],[25,-59,5.3],[57,-88,4.7]]){
      bolt(c,x,y,r,bone,mask[2]);
    }
    line('M-83 -154 L-77 -147 L-81 -143 M-16 -147 L-29 -143 M15 -91 L11 -81 L17 -74 M-78 -53 L-83 -45',tone,2.7);
    if(alpha){
      paint('M-110 -132 L-98 -163 L-71 -187 L-32 -197 L7 -195 L40 -180 L63 -171 L76 -146 L82 -128 L63 -119 L19 -130 L-11 -140 L-26 -123 L-50 -126 L-62 -133 L-92 -127Z',
        wash(-69,-199,-12,-124,...red),4.7);
      paint('M-64 -134 L-51 -198 L-34 -215 L-16 -204 L-12 -185 L-24 -180 L-10 -160 L-35 -144 L-25 -134 L-44 -110 L-38 -136 L-53 -143 L-33 -160 L-44 -167 L-36 -177 L-42 -184 L-54 -153Z',
        wash(-51,-184,-24,-153,...amber),4.25);
      line('M-91 -164 L-79 -176 L-62 -182 M-26 -191 L-18 -186 M2 -186 L22 -177 M41 -171 L55 -163 L66 -141','#ffb46f',3);
      for(const [x,y,k] of [[25,-164,.79],[52,-147,.92],[70,-131,1.12]]){
        c.save();c.translate(x,y);c.rotate(k);
        paint('M-12 -5 L-4 -26 L3 -42 L11 -21 L14 0 L0 7Z',
          wash(-9,-25,13,0,...steel),3.9);
        line('M-5 -12 L-1 -27',ice,2.3);
        bolt(c,-1,1,6.1,bone,'#531823');c.restore();
      }
    }else{
      line('M-30 -175 L-21 -168 L-15 -169 M-25 -169 L-20 -165 L-24 -158 M57 -152 L66 -146 L63 -141',bone,2.3);
      for(const [x,y,r] of [[6,-151,2.4],[32,-142,2],[14,-164,3.5],[58,-127,1.9]])spot(x,y,r,r,flesh[3]);
    }
    line('M93 -86 Q107 -83 101 -65 M79 -31 L72 -28',cold,2.35);
  }

  function jaw(c,kit){
    const {paint,line,wash}=pens(c);
    const skin=kit.alpha?rust:jade;
    paint('M-124 16 L-97 19 L-67 16 L-37 16 L-20 -16 L-11 -23 L6 -16 L13 -4 L5 20 L-22 44 L-54 57 L-104 55 L-126 43Z',
      wash(-86,12,-26,45,...skin),4.75);
    paint('M-113 15 L-109 2 L-101 -3 L-94 13 L-81 17 L-78 3 L-66 3 L-62 12 L-49 10 L-45 -8 L-36 -12 L-33 12 L-55 28 L-104 26Z',
      wash(-69,-10,-78,23,bone,'#eed899','#997045'),3.1);
    paint('M-128 24 L-85 28 L-65 25 L-44 17 L-27 -2 L-10 -9 L5 -3 L-2 17 L-26 39 L-69 57 L-109 56 L-129 43Z',
      wash(-96,24,-29,48,...(kit.alpha?red:hide)),4.25);
    paint('M-114 31 L-85 36 L-69 33 L-49 28 L-52 39 L-76 48 L-106 46Z',
      wash(-84,33,-84,49,...steel),2.7);
    line('M-103 40 L-82 40 L-68 37 M-37 22 L-22 10',chrome,2.45);
    bolt(c,-116,40,4.5,bone,hide[2]);bolt(c,-11,6,8.4,bone,hide[1]);
  }

  function body(c,kit){
    const {paint,line,wash}=pens(c);
    const skin=kit.alpha?rust:jade;
    const leather=kit.alpha?red:hide;
    // Shoulder to broad rib cage to a tight butcher's apron.
    paint('M-42 -166 L10 -173 L56 -164 L84 -134 L70 -95 L59 -90 L62 -69 L54 -51 L60 -39 L57 -8 L34 9 L-32 15 L-70 -3 L-74 -62 L-90 -79 L-86 -117 L-60 -143Z',
      wash(-75,-157,42,-42,...skin),5.5);
    paint('M-81 -118 L-41 -128 L-28 -91 L-33 -68 L-75 -75 L-90 -99Z M-34 -126 L38 -142 L72 -122 L58 -76 L22 -66 L-27 -77Z',
      wash(-42,-139,1,-78,...skin),3.7);
    line('M-68 -113 L-49 -117 L-46 -109 M-15 -114 L12 -124 M-21 -94 L-3 -86 L5 -87',skin[0],3.7);
    paint('M-61 -148 L-37 -137 L14 -141 L37 -155 L52 -130 L43 -112 L41 -56 L61 -32 L65 28 L56 39 L43 33 L36 44 L16 39 L7 42 L-22 36 L-54 31 L-75 34 L-80 27 L-69 -25 L-78 -114Z',
      wash(-73,-97,47,19,...leather),5.35);
    paint('M-65 -103 L-31 -103 L-12 -111 L14 -105 L19 -64 L8 -36 L-49 -31 L-73 -55Z',
      wash(-46,-111,-31,-42,'#eed697','#ab7f51','#714037','#411d2d'),3.15);
    line('M-68 -81 L-63 -66 L-57 -61 M-22 -100 L-14 -99 M-57 -26 L-72 27 M-42 5 L-46 21 M10 13 L3 34 M37 14 L41 34',hide[0],3.35);
    line('M-41 -73 L-28 -66 L-35 -56 M4 -42 L16 -69 M-39 6 L-23 27 L-24 34 M-55 1 L-68 20 M-2 4 L-6 28 M53 -23 L55 20',tone,3.8);
    paint('M-74 -52 L-15 -39 L61 -55 L63 -27 L-32 -6 L-79 -21Z',
      wash(-7,-57,-8,-13,...pitch),4.6);
    paint('M-38 -45 L-2 -42 L2 -20 L-36 -14Z',wash(-29,-46,-6,-12,...ash),3.45);
    line('M-31 -37 L-10 -34 L-8 -25 L-27 -24 M-75 -43 L-51 -39 M18 -39 L47 -45',tone,3.55);
    line('M-31 -42 L-11 -39 M-19 -29 L-8 -29 M-75 -31 L-54 -27',bone,2.4);
    for(const x of [-65,-49,14,32,49])bolt(c,x,-29-Math.abs(x+17)*.21,3.8,bone,leather[2]);
    // The top chain leads to the actual launcher. A spare cleaver sits
    // under the sash, edge down, before the first throw.
    chain(c,-78,-123,32,-56,16,chrome,'#858893',pitch[3]);
    chain(c,-47,-68,12,-137,14,bone,'#a38561',tone);
    paint('M-82 -30 L-68 -37 L-47 -23 L-48 18 L-56 34 L-82 29Z',
      wash(-79,-21,-48,19,...hide),4);
    line('M-75 -25 L-67 -28 L-57 -23 L-58 -11 M-78 20 L-61 25',bone,2.75);
    bolt(c,-65,8,7.2);
  }

  function upper(c,kit){
    const {paint,line,wash}=pens(c);
    const skin=kit.alpha?rust:jade,plate=kit.alpha?red:oxide;
    paint('M-46 -15 L-29 -44 L-8 -51 L25 -40 L41 -17 L36 4 L42 19 Q40 52 15 71 L-14 83 L-35 62 L-40 23Z',
      wash(-44,13,32,35,...skin),4.6);
    paint('M-35 14 L-16 -1 L13 3 L21 19 L14 44 L-6 58 L-21 55 L-32 45Z',
      wash(-31,11,7,48,skin[0],skin[1],skin[2]),3.3);
    line('M-26 21 L-23 37 L-14 46 M27 21 L24 31',skin[0],3.6);
    line('M-6 40 L-1 35 L14 33 M9 53 L15 51 L21 42 M-27 53 L-16 62',skin[3],2.65);
    paint('M-54 -14 Q-52 -46 -13 -56 L12 -54 Q46 -45 49 -6 L44 10 L20 13 L12 23 L-15 17 L-30 20 L-52 7Z',
      wash(-43,-47,23,19,...plate),4.95);
    paint('M-50 -17 Q-32 -48 2 -49 L16 -44 L-10 -28 L-13 -16 L-39 -8Z',
      wash(-33,-39,-9,-18,...plate),2.65);
    paint('M-54 -4 L-22 -13 L-12 -9 L3 -16 L45 -18 L50 0 L6 3 L-13 13 L-30 9 L-52 15Z',
      wash(-34,-13,15,12,...ash),3.7);
    line('M-48 -20 Q-36 -37 -13 -42 M-48 -1 L-32 -7 M6 -9 L26 -13 M37 -37 L41 -24',bone,2.75);
    for(const [x,y] of [[-33,1],[-5,1],[32,-7]])bolt(c,x,y,5.9,bone,plate[2]);
    for(const [x,y,a] of [[-11,-40,-.12],[19,-34,.48],[41,-20,1.04]]){
      c.save();c.translate(x,y);c.rotate(a);
      if(kit.alpha)c.scale(1.05,1.38);
      paint('M-9 5 L-11 -8 L3 -33 L14 -1 L7 5Z',wash(-9,-12,14,-4,...ash),3.9);
      line('M-6 -6 L1 -23',chrome,2.65);c.restore();
    }
  }

  function bracer(c,kit){
    const {paint,line,wash}=pens(c);
    const skin=kit.alpha?rust:jade;
    paint('M-25 -14 C-8 -37 22 -33 32 0 L31 23 L22 42 L23 76 L-16 82 L-35 37Z',
      wash(-37,18,28,21,...skin),4.55);
    line('M-26 1 L-17 -10 L-9 -10 M-19 20 L-12 27 L-15 43 M6 -14 L15 -5',skin[0],3.1);
    line('M-22 0 L-11 0 L-3 -8 M16 6 L6 23 L9 42 M18 36 L16 22',skin[3],3.1);
    paint('M-34 34 L-13 39 L28 31 L29 46 L-17 58 L-33 53Z M-30 51 L3 54 L27 46 L27 65 L-20 72 L-28 66Z M-25 62 L0 68 L24 61 L28 80 L-20 86 L-28 80Z',
      wash(-22,53,20,51,...hide),3.9);
    line('M-28 40 L-16 44 L-6 43 M-22 56 L-7 58 M-17 69 L-8 71',bone,2.6);
    chain(c,-27,62,20,40,13,chrome,steel[1],pitch[3]);
    bolt(c,12,70,6.6);
  }

  function fist(c,kit){
    const {paint,line,wash}=pens(c);
    const skin=kit.alpha?rust:jade;
    paint('M-26 -21 L-2 -28 L18 -22 L30 -11 L36 9 L24 26 L6 23 L2 30 L-11 29 L-23 24 L-24 8 L-36 5 L-36 -9Z',
      wash(-34,-21,23,27,...skin),4.6);
    paint('M-32 -11 L-11 -22 L4 -21 L13 -14 L12 -5 L-8 -4 L-18 7 L-29 5Z',
      wash(-21,-23,-10,5,...skin),3.15);
    line('M-20 10 L-9 8 L3 -3 L9 5 L6 22 M-6 12 L-5 25 M15 0 L23 9 L19 18 M-30 -3 L-21 -8',tone,3.35);
    line('M-26 -11 L-12 -16 M-20 11 L-14 9 M1 5 L-2 10 M14 6 L18 12',skin[0],2.5);
  }
  function reel(c,kit){
    const {paint,line,wash}=pens(c);
    bracer(c,kit);
    c.save();c.translate(0,79);c.rotate(.17);fist(c,kit);c.restore();
    if(kit.alpha)return;
    paint('M-32 22 L12 11 L33 19 L31 82 L12 100 L-21 97 L-35 81Z',
      wash(-30,44,31,54,...steel),3.95);
    paint('M-17 25 L12 21 L25 30 L25 70 L11 79 L-19 76 L-27 67 L-29 42Z',
      wash(-35,24,16,70,...oxide),4);
    bolt(c,-3,51,19.5,chrome,'#424257');
    bolt(c,-4,52,10,amber[0],hide[1]);
    line('M-21 30 L-8 27 M9 29 L17 37 M-19 69 L-5 73 M-24 84 L7 88',ice,2.65);
    line('M-20 100 L-12 93 M-10 104 L0 95 M-3 107 L9 96',tone,3.6);
  }

  function leg(c,kit){
    const {paint,line,wash}=pens(c);
    paint('M-25 -14 L3 -23 L28 -16 L36 3 L29 17 L38 35 L28 54 L10 64 L-21 62 L-35 47 L-32 31 L-37 12Z',
      wash(-33,4,36,39,...(kit.alpha?oxide:pitch)),4.25);
    paint('M-31 13 L14 19 L32 13 L37 29 L19 38 L-32 31Z',
      wash(-26,12,22,32,...hide),3.7);
    bolt(c,-18,25,4.2);bolt(c,18,27,4.4);
    paint('M-36 37 L-27 28 L-4 32 L20 41 L20 55 L0 68 L-24 64 L-35 56Z',
      wash(-27,30,-15,63,...ash),3.7);
    line('M-29 36 L-23 32 L-4 35 M-28 43 L-26 52 L-16 58',chrome,2.4);
    bolt(c,4,50,5.1,bone,'#513745');
  }
  function calf(c){
    const {paint,line,wash}=pens(c);
    paint('M-24 -11 L8 -19 L26 -6 L25 13 L19 24 L25 62 L-18 66 L-30 20Z',
      wash(-29,4,20,34,...hide),4.6);
    paint('M-29 12 L25 -3 L31 8 L19 23 L-26 30Z M-27 32 L22 18 L28 32 L-23 46Z',
      wash(-12,13,19,46,...pitch),3.6);
    paint('M-26 46 L28 33 L28 53 L-22 60Z',
      wash(-25,38,27,45,...ash),4.1);
    line('M-21 15 L2 8 M-18 34 L-1 29 M-16 47 L10 41',chrome,2.65);
    bolt(c,7,9,5.9);bolt(c,11,45,5.6);
  }
  function boot(c,kit){
    const {paint,line,wash}=pens(c);
    paint('M-63 13 L-51 -4 L-28 -7 L-14 -20 L19 -18 L28 1 L27 26 L-12 30 L-42 28 L-57 28Z',
      wash(-48,-14,22,17,...hide),4.2);
    paint('M-68 17 L-40 20 L-25 16 L-8 17 L25 10 L32 22 L25 30 L13 32 L7 27 L-7 32 L-11 27 L-33 32 L-42 29 L-53 34 L-63 31 L-69 27Z',
      wash(-38,14,-34,32,...pitch),3.75);
    paint('M-64 4 L-51 -7 L-38 -10 L-30 -3 L-26 10 L-37 20 L-65 17Z',
      wash(-62,-6,-37,16,...(kit.alpha?red:ash)),3.66);
    line('M-57 4 L-47 -3 L-41 -2 M-53 22 L-40 24 M-11 21 L3 19',chrome,2.7);
    chain(c,-27,4,13,-13,13,chrome,steel[2],tone);
    bolt(c,11,3,7.4,bone,hide[2]);
    if(kit.alpha){
      paint('M-38 10 L-56 12 L-73 -7 L-52 -4Z',wash(-63,-6,-48,11,...steel),3.6);
      line('M-66 -3 L-55 2',ice,2.4);
    }
  }

  function blade(c,kit){
    const {paint,line,wash,spot}=pens(c);
    const alpha=kit.alpha;
    paint('M-12 -103 L12 -99 L11 -29 L17 10 L13 50 L-7 54 L-11 36 L-12 -28Z',
      wash(-14,-30,17,-32,...hide),4.5);
    for(let i=0;i<5;i++){
      const y=-50+i*18;
      paint('M-11 '+y+'l23 -6l2 11l-24 7Z',i%2?hide[0]:red[1],3.05);
    }
    paint('M-17 37 L16 35 L20 48 L11 56 L-13 57 L-20 50Z M-18 -62 L16 -61 L19 -48 L-16 -46Z',
      wash(-19,-8,14,-8,...steel),3.7);
    line('M-14 41 L7 39 M-13 -57 L-6 -57',chrome,2.4);
    if(alpha){
      // A paired hooked axe. The spine and two bezels carry the same
      // copper trim as the mask and flash as the blade spins.
      paint('M-63 -145 L-30 -136 L-14 -120 L2 -140 L13 -122 L34 -127 L51 -144 L60 -111 L52 -81 L60 -55 L28 -61 L14 -72 L2 -62 L-22 -63 L-44 -52 L-73 -55 L-63 -75 L-72 -86 L-65 -107Z',
        wash(-64,-136,53,-69,...ash),5.2);
      paint('M-53 -132 L-27 -124 L-2 -104 L21 -115 L44 -126 L38 -110 L46 -102 L27 -97 L42 -79 L23 -79 L0 -88 L-29 -77 L-53 -71 L-45 -88 L-52 -107Z',
        wash(-38,-128,4,-78,...red),4.1);
      paint('M-20 -123 L5 -133 L28 -114 L19 -66 L-15 -62 L-24 -89Z',
        wash(-24,-110,28,-76,...oxide),4.15);
      line('M-59 -138 L-53 -98 L-63 -86 M52 -126 L54 -113 L49 -99 M-62 -62 L-43 -59 L-31 -66',bone,3.8);
      line('M-31 -117 L-38 -101 L-33 -93 M30 -108 L35 -107 M8 -83 L17 -93',amber[0],2.65);
      bolt(c,0,-103,14,amber[0],'#91192e');
      bolt(c,0,-103,7.2,bone,inc);
    }else{
      paint('M-78 -133 L-49 -137 L-40 -131 L-28 -140 L12 -138 L26 -127 L21 -70 L6 -62 L-78 -61 L-81 -82 L-74 -88 L-83 -94Z',
        wash(-12,-134,-47,-54,...ash),5.15);
      paint('M-79 -127 L-58 -119 L-60 -82 L-68 -65 L-78 -64 L-78 -78 L-71 -88 L-81 -96Z',
        wash(-84,-101,-59,-95,chrome,ice,steel[1]),2.4);
      paint('M-62 -132 L-49 -134 L-42 -129 L-29 -137 L-18 -134 L-30 -113 L-37 -115 L-46 -103 L-47 -120 L-61 -115Z',
        wash(-47,-130,-51,-101,...red),2.85);
      paint('M-33 -75 L-19 -95 L-13 -91 L-8 -110 L2 -96 L18 -105 L13 -74 L1 -67 L-50 -68 L-44 -80Z',
        wash(-32,-100,-15,-67,'#cc462a','#933039','#471c34'),2.55);
      line('M-74 -120 L-77 -96 M-66 -79 L-70 -69 M-31 -130 L-11 -131 M-36 -93 L-19 -115 M-25 -96 L-17 -103',chrome,3.1);
      spot(-56,-90,3.7,3.7,'#882739');spot(-38,-100,4,6.6,'#7e1d23');
      bolt(c,6,-120,9);
    }
  }

  // A true front and back silhouette at the quarter turns. These views
  // have their own bevels so a face never turns into a flat vertical line.
  function visor(c){
    const {paint,line,wash}=pens(c);
    paint('M-87 -102 Q-106 -173 0 -188 Q103 -170 92 -99 L83 -58 L72 -10 L43 20 L-47 20 L-75 -6Z',
      wash(-77,-178,57,-19,...rust),5.6);
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      paint('M74 -71 Q112 -106 105 -60 L91 -37 L69 -35Z',wash(74,-88,99,-42,...rust),4.6);
      line('M81 -62 L98 -76 L91 -54',tone,3.8);
      bolt(c,89,-45,6);
      paint('M75 -132 L87 -174 L67 -161 L45 -185 L22 -164 L-3 -191 L-8 -123Z',wash(38,-182,54,-117,...steel),3.7);
      paint('M-6 -193 Q73 -190 88 -126 L80 -55 L57 -43 L26 -63 L16 -84 L-1 -104Z',
        wash(19,-182,79,-64,...red),4.7);
      paint('M64 -134 L43 -102 L53 -69 L68 -63 L82 -74 L88 -120Z',wash(51,-96,85,-75,...oxide),3.9);
      eye(c,38,-94,1.3,true);
      line('M12 -180 Q54 -171 68 -138 M57 -128 L26 -113 M73 -104 L70 -95',bone,3.3);
      bolt(c,72,-120,6);bolt(c,68,-73,5);
      c.restore();
    }
    paint('M-19 -200 L0 -217 L19 -200 L28 -158 L18 -140 L24 -124 L8 -98 L17 -71 L17 -50 L-1 -44 L-16 -54 L-11 -98 L-31 -123 L-21 -146 L-27 -172Z',
      wash(-29,-116,19,-118,...oxide),5);
    paint('M3 -210 L-15 -164 L3 -158 L-14 -130 L3 -126 L-10 -98 L20 -136 L5 -143 L20 -170 L3 -174Z',
      wash(-11,-204,2,-114,...amber),3.4);
    line('M-9 -83 L-10 -59 L-1 -53',bone,2.4);
    paint('M-54 -34 L-15 -26 L0 -29 L17 -25 L53 -36 L58 -17 L43 8 L0 21 L-37 12 L-61 -15Z',tone,4);
    for(let i=-2;i<3;i++){
      const x=17*i,y=-24-i*i*1.9;
      paint('M'+(x-8)+' '+y+'l15 0l-2 14l-11 0Z',bone,2.45);
    }
    paint('M-68 -30 L-41 -10 L-22 -13 L-17 -1 L13 -5 L32 -13 L49 -11 L66 -34 L66 -2 L43 19 L-39 22 L-71 2Z',
      wash(-21,-14,22,22,...red),4.5);
    line('M-42 -1 L-31 6 L3 10 L34 4 L44 -5',chrome,3.15);
    bolt(c,-60,-8,6);bolt(c,58,-10,6);
  }
  function nape(c){
    const {paint,line,wash}=pens(c);
    paint('M-76 -53 L-96 -120 Q-63 -185 0 -193 Q86 -181 94 -105 L75 -55 L52 -4 L39 19 L-39 19Z',
      wash(-82,-167,52,-12,...rust),5.25);
    paint('M-98 -112 Q-66 -202 10 -189 Q69 -187 91 -132 L96 -73 L77 -72 L65 -59 L44 -75 L-4 -64 L-46 -76 L-66 -64 L-87 -80Z',
      wash(-72,-183,53,-62,...red),4.6);
    paint('M-97 -108 L-59 -98 L-31 -105 L8 -94 L57 -101 L94 -110 L93 -77 L58 -72 L23 -61 L-25 -65 L-50 -72 L-88 -77Z',
      wash(-12,-107,-11,-64,...hide),4.2);
    for(const [x,y] of [[-71,-88],[-43,-88],[39,-83],[72,-87]])bolt(c,x,y,6);
    line('M-80 -125 Q-60 -161 -16 -176 M48 -164 L69 -143 M-52 -47 L-21 -38 L4 -42 L37 -33 M-31 -18 L-11 -21 L12 -12',rust[0],3.05);
    for(let i=0;i<4;i++){
      const y=-173+i*37;
      c.save();c.translate(0,y);
      paint('M-18 17 L-29 1 L-25 -13 L0 -20 L21 -16 L31 2 L16 18Z',wash(-21,-17,13,16,...oxide),3.7);
      paint('M-14 3 L0 '+(-45+11*i)+' L17 2 L3 12Z',wash(-9,-16,11,8,...ash),3.6);
      line('M-7 0 L1 '+(-27+7*i),chrome,2.65);
      c.restore();
    }
  }
  function harnessFront(c){
    const {paint,line,wash}=pens(c);
    paint('M-90 -115 Q-90 -164 0 -171 Q92 -172 93 -111 L76 -40 L85 31 L67 40 L45 31 L16 44 L-6 34 L-40 41 L-60 33 L-86 41 L-71 -26Z',
      wash(-81,-150,77,32,...red),4.8);
    paint('M-66 -144 L0 -131 L57 -142 L71 -70 L50 18 L4 29 L-65 25 L-69 -20Z',
      wash(-57,-99,54,-23,...hide),4);
    line('M-55 -99 L-44 -87 L-36 -76 M49 -91 L27 -80 L23 -72 M-27 -8 L-36 17 M11 -17 L27 15',bone,2.9);
    chain(c,-79,-130,58,-49,17,chrome,steel[1],tone);
    chain(c,-50,-51,65,-127,18,bone,hide[1],tone);
    paint('M-75 -53 L0 -45 L75 -52 L71 -24 L6 -15 L-71 -23Z',wash(0,-51,2,-17,...pitch),4.6);
    paint('M-20 -50 L21 -49 L26 -23 L-1 -13 L-24 -25Z',wash(-22,-47,29,-16,...ash),3.5);
    bolt(c,0,-34,9,bone,red[1]);
  }
  function harnessBack(c){
    const {paint,line,wash}=pens(c);
    paint('M-97 -118 L-58 -163 L21 -171 L75 -143 L99 -109 L71 -26 L76 32 L40 24 L4 45 L-22 33 L-66 37 L-73 -32Z',
      wash(-65,-123,65,-7,...hide),4.85);
    paint('M-82 -143 L-43 -166 L10 -142 L49 -164 L84 -132 L68 -64 L9 -50 L-38 -59 L-62 -88Z',
      wash(-81,-155,66,-50,...oxide),4.22);
    chain(c,-71,-140,59,-42,15,chrome,steel[1],tone);
    chain(c,42,-150,-57,-33,17,bone,hide[1],tone);
    paint('M-76 -60 L0 -48 L75 -55 L69 -18 L0 -20 L-72 -25Z',wash(-4,-56,6,-21,...pitch),3.78);
    for(const x of [-51,-22,27,51])bolt(c,x,-35,5.6);
    for(const y of [-129,-95,-61]){
      c.save();c.translate(0,y);
      paint('M-15 -15 L11 -17 L20 7 L0 17 L-20 8Z',wash(-17,-9,16,6,...ash),3.4);
      bolt(c,0,2,7,bone,red[2]);c.restore();
    }
    line('M-63 -43 L-45 -43 M-19 -13 L-34 20 M5 -9 L8 17 M37 -19 L45 15',hide[0],2.65);
  }
  function* sides(put){
    put('visor',-116,-226,234,264,visor,8.35);
    put('nape',-116,-226,234,264,nape,8.35);
    yield;
    put('chest',-113,-184,228,240,harnessFront,6.1);
    put('spine',-113,-184,228,240,harnessBack,6.1);
  }

  function attach(f,add,rec){
    const T=global.THREE;
    f.visor=add('visor',rec.headG,0,0);
    f.nape=add('nape',rec.headG,0,0);
    f.chest=add('chest',rec.torsoG,0,0);
    f.spine=add('spine',rec.torsoG,0,0);
    f.hub=new T.Group();
    f.inverse=new T.Matrix4();f.axis=new T.Matrix4();f.scale=new T.Vector3();
    rec.torsoG.add(f.hub);
    f.hub.add(rec.armFG);
    f.hub.add(rec.armBG);
    f.arms=[rec.armFM,rec.armBM,f.links.bracer.mesh,f.links.grip.mesh,
      f.links.tool.mesh,f.links.backGlove.mesh];
  }
  // The hand follows a circle in XZ around the spine. Compensate for
  // foreshortening across a limb's radius while keeping both endpoints
  // and its projected length on the real joint path.
  function rotateLink(f,node,roll,weight,minimum){
    const c=f.cos;
    const dx=c*sin(roll),dy=cos(roll);
    const length=Math.hypot(dx,dy);
    const turn=atan2(dx,dy);
    f.axis.makeRotationZ(turn);
    f.scale.set(1+.077*weight,max(minimum,length)*(1+.042*weight),1);
    node.matrixAutoUpdate=false;
    node.matrix.makeRotationZ(-roll).multiply(f.inverse).multiply(f.axis).scale(f.scale);
    node.matrixWorldNeedsUpdate=true;
  }
  function socket(rec,o,out,m,x,y){
    out.x=o.x+(m[12]-rec.root.position.x)+m[0]*x+m[4]*y;
    out.y=o.y-(m[13]-rec.root.position.y)-m[1]*x-m[5]*y;
    out.frame=o.time;
  }
  function spin(rec,o,f,order){
    const age=o.progress||0;
    const dying=o.fallen?.spinning;
    const yaw=dying&&age<.29?
      mix(dying,Math.ceil(dying/(2*PI))*PI*2,smooth(0,.29,age)):o.whirlSpin||0;
    const c=f.cos=cos(yaw),s=sin(yaw),side=Math.abs(c)>.69;
    rec.headM.visible=rec.torsoM.visible=f.jaw.visible=side;
    rec.headG.scale.x=rec.torsoM.scale.x=side&&c<0?-1:1;
    f.visor.visible=f.chest.visible=!side&&s>0;
    f.nape.visible=f.spine.visible=!side&&s<=0;
    f.hub.rotation.y=yaw;
    rec.armFG.position.z=yaw?12.4:0;
    rec.armBG.position.z=yaw?-12.4:0;
    if(!yaw){
      if(f.rotating)for(const m of f.arms)m.matrixAutoUpdate=true;
      f.rotating=false;
      return;
    }
    f.rotating=true;
    const z=o.actor;
    rec.torsoG.rotation.z*=c;
    rec.headG.rotation.z*=c;
    rec.headG.position.x*=c;
    const rear=c<0,angle=side?s*(rear?-1:1):-c*(s>0?1:-1);
    if(side){
      rec.headM.rotation.y=-.12+angle*.65;
      f.links.jaw.mesh.rotation.y=rec.headM.rotation.y;
      rec.torsoM.rotation.y=.11+angle*.47;
    }else{
      f.links.visor.mesh.rotation.y=f.links.nape.mesh.rotation.y=angle*.57;
      f.links.chest.mesh.rotation.y=f.links.spine.mesh.rotation.y=angle*.42;
    }
    const a=rec.armFG.rotation.z,b=a+f.elbow.rotation.z,w=b+f.grip.rotation.z;
    const left=rec.armBG.rotation.z;
    f.inverse.makeRotationY(-yaw);
    const kit=rec.tpl.rig.costume;
    const sh=12.4*c-s*rec.armFG.position.x;
    const opposite=-12.4*c-s*rec.armBG.position.x;
    const elbow=sh-kit.upper*s*sin(a);
    const hand=elbow-kit.lower*s*sin(b);
    const sword=hand+s*20*sin(w);
    const primary=sh+elbow>0,high=hand+elbow>0;
    const link=f.links;
    rotateLink(f,rec.armFM,a,clamp((sh+elbow)/50,-1,1),.47);
    rotateLink(f,rec.armBM,left,clamp(opposite/23,-1,1),.51);
    rotateLink(f,link.bracer.mesh,b,clamp(hand/35,-1,1),.48);
    rotateLink(f,link.backGlove.mesh,left+f.back.rotation.z,clamp(-hand/35,-1,1),.53);
    rotateLink(f,link.grip.mesh,w,clamp(hand/35,-1,1),.78);
    rotateLink(f,link.tool.mesh,w,clamp(sword/41,-1,1),.27);
    rec.armFM.renderOrder=order+(primary?19:3);
    rec.armBM.renderOrder=order+(opposite>0?18:4);
    link.bracer.mesh.renderOrder=order+(high?20:5);
    link.tool.mesh.renderOrder=order+(sword>0?21:6);
    link.grip.mesh.renderOrder=order+(hand>0?22:7);
    link.backGlove.mesh.renderOrder=order+(opposite>0?19:4);
    if(z){
      rec.root.updateMatrixWorld(true);
      socket(rec,o,z.weaponGrip,f.grip.matrixWorld.elements,0,0);
      socket(rec,o,z.toolTip,link.tool.mesh.matrixWorld.elements,0,20);
      socket(rec,o,z.sternum,rec.torsoG.matrixWorld.elements,0,21);
      socket(rec,o,z.crown,rec.headG.matrixWorld.elements,0,20);
      z.rigPose[19]=(z.weaponGrip.x-o.x)/rec.root.scale.x;
      z.rigPose[20]=(o.y-z.weaponGrip.y)/rec.root.scale.y;
    }
  }

  function act(rec,o,f){
    const kit=rec.tpl.rig.costume;
    const z=o.actor||{},d=z.duel||{},env=arms(rec,o);
    const time=o.time||0;
    const s=time-(d.releaseAt??-5);
    const t=time-(d.since??-5);
    const u=d.duration?clamp(t/d.duration):0;
    const step=f.step,motion=o.moveBlend||0;
    const wind=z.state==='windup';
    const hook=d.action==='hook';
    const axe=d.action==='axe'||d.action==='cleaver';
    const recovering=!wind&&s>=0&&s<.39;
    const tell=wind?smooth(.02,.56,u):recovering?1-smooth(.025,.39,s):0;
    const cast=wind?smooth(.64,.99,u):recovering?1-smooth(.08,.39,s):0;
    const crouch=smooth(0,.64,env.torso);
    const stagger=1-smooth(.05,.46,time-(d.breakAt??-5));
    const hit=clamp(o.flinch||0);
    const attack=1-(o.attackLunge||0);
    const back=smooth(.03,.37,attack)*(1-smooth(.37,.54,attack));
    const slice=smooth(.37,.557,attack)*(1-smooth(.58,.98,attack));
    const whirl=z.state==='whirlwind'?1:d.action==='whirl'?tell:0;
    const charge=z.state==='charge'?1:!hook&&!axe?tell:0;
    const broad=kit.alpha?-13:-11.15;
    let x=broad+2.55*motion*sin(step-.42)-3*hit+1.3*stagger;
    let y=23.55+1.85*sin(time*3.4)+motion*cos(step*2)*2.1+hit*4;
    let angle=.87+.11*motion*sin(step)+.056*sin(time*4.3)-.45*stagger;
    // The cleaver hand comes forward at the actual damage beat.
    x+=7.7*back-22*slice+5.7*charge;
    y+=18.8*back-2.5*slice+6*charge;
    angle+=.03*back+.78*slice-.82*charge;
    if(hook&&(wind||recovering)){
      x=mix(x,env.x+12,tell);y=mix(y,env.y-17,tell);
      angle=turn(angle,.17,tell);
    }
    const pitch=kit.tossPitch,cs=cos(pitch),sn=sin(pitch);
    if(axe&&(wind||recovering)){
      const pull=tell*(1-cast);
      x=mix(x,env.x+12.6,pull);
      y=mix(y,env.y+16.8,pull);
      angle=turn(angle,-.53,pull);
      // The hit detector and its painting both begin 76 road units
      // ahead of the body and 115 units high, even on a short phone.
      const k=rec.root.scale.y;
      const ex=kit.alpha?0:-5.8;
      x=mix(x,-76/k-ex*cs+20*sn,cast);
      y=mix(y,115/k-ex*sn-20*cs,cast);
      angle=turn(angle,pitch,cast);
      f.turn+=.24*pull-.37*cast;
    }
    const projectiles=global.CombatSystem?.enemyProjectiles;
    const air=projectiles?.find(a=>a.owner===z&&(a.isBoomerangCleaver||a.isSpinningCleaver)&&!a.vanished);
    const returning=air?.returning&&!air.returned;
    const recoiling=1-smooth(.015,.23,time-(d.caughtAt??-5));
    const catchIt=returning?1-smooth(63,195,Math.abs(air.x-z.x)):recoiling;
    const delay=kit.alpha?1.26:.61;
    if(!wind&&axe&&s>=0&&s<delay+.47){
      const fetch=smooth(.22,delay,s)*(1-smooth(delay,delay+.47,s));
      x=mix(x,-9,fetch);y=mix(y,19.5,fetch);angle=turn(angle,-.09,fetch);
    }
    if(catchIt>0){
      const k=rec.root.scale.y;
      const dx=returning?air.x-o.x:d.caughtX;
      const px=clamp(dx/rec.root.scale.x+20*sn,-25,19);
      x=mix(x,px,catchIt);y=mix(y,clamp(115/k-20*cs,14,34),catchIt);
      angle=turn(angle,pitch,catchIt);
    }
    if(whirl){
      const spin=o.whirlSpin||0;
      const side=sin(spin*.5);
      x=mix(x,env.x-24+3.1*side,whirl);
      y=mix(y,env.y-5.6+6.6*cos(spin),whirl);
      angle=turn(angle,1.21+.145*side,whirl);
      f.turn+=whirl*.2*cos(spin);
    }
    f.tool.visible=!air&&(wind||!axe||s<0||s>=delay||time-d.breakAt<.61);
    const edge=rec.tpl.rig.tool.edge;
    y=max(y,global.InkBinding.support(edge,-angle)+2);
    reach(rec,f,x-env.x,y-env.y,angle);
    if(f.jaw)f.jaw.rotation.z+=.11*tell+.14*slice+.13*hit+.12*whirl;
    const backAim=hook?max(tell,cast):0;
    // Keep the tip of the chain on the far wrist after the hook flies.
    const bx=mix(-22+motion*5.25*sin(step)+8.7*charge,
      mix(-4,-76/rec.root.scale.y,cast),backAim);
    const by=mix(22+4.4*crouch+3.4*sin(time*3.5)+15*whirl,
      mix(43,115/rec.root.scale.y,cast),backAim);
    support(rec,f,bx,by,1,1);
    f.hook=hook;
    f.impact=kit.alpha?[0,20]:[-5.8,20];
  }

  function aim(rec,o,f,point){
    const z=o.actor;
    if(f.hook)z.toolTip=point(z.toolTip||{},rec,o,f.back,0,-15.8);
    else if(!f.tool.visible)z.toolTip=point(z.toolTip||{},rec,o,f.grip,0,0);
  }
  function* paint(put,kit){
    put('head',-121,-226,237,259,head,7.35);
    put('jaw',-137,-31,160,97,jaw,3.8);
    yield;
    put('torso',-100,-185,196,248,body,6.45);
    put('arm_weapon_1p',-64,-98,156,194,upper,3.5);
    put('arm_back_1p',-64,-98,156,194,upper,3.2);
    yield;
    put('bracer',-46,-38,91,135,bracer,2.4);
    put('backGlove',-47,-38,99,157,reel,2.36);
    put('grip',-44,-38,88,77,fist,2.15);
    put('tool',-92,-155,kit.alpha?162:129,222,blade,.8);
    yield;
    put('thigh',-44,-32,95,111,leg,2.6);
    put('shin',-38,-25,78,100,calf,2.1);
    put('shoe',-80,-29,123,71,boot);
    if(kit.alpha){
      yield;
      yield* sides(put);
    }
  }
  const harness={paint,act,aim,tossPitch:.826,ankle:10.85,upper:13.6,lower:15.8,backUpper:13.6,backLower:15.8,
    jaw:[5.6,6.8],balance:-3,skid:29,tip:[-5.8,20]};
  register('butcher',harness);
  register('alpha_butcher',{...harness,alpha:true,upper:14.25,lower:16.05,attach,spin,
    order:{visor:15,nape:15,chest:12,spine:12}});
})(window);
