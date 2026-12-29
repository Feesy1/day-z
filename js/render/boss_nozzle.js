// Fire brigade commander. The cylinder, gauge needle and breathing mask
// respond to pressure. A separate nozzle is built into the back of the axe.
(function(global){
  'use strict';
  const {register,pens,bolt,chrome,steel,amber,grey,ice,pitch,chain,
    arms,reach,support,smooth,turn,mix,clamp,tone}=global.BossInk;
  const {sin,cos,PI,min,max,atan2,hypot}=Math;
  const brass=['#fffdab','#f5b62a','#c36820','#693532'];
  const red=['#ff9b61','#e23824','#971e31','#521732'];
  const hide=['#ffdd88','#bd7144','#7d3b31','#391e2c'];
  const coat=['#a2b3b8','#556274','#34374b','#1c172b'];
  const flesh=['#d3d48f','#91a052','#556347','#2d273b'];
  const warm='#fff09e',pale='#fffdee',dome='#6accf8';

  function head(c){
    const {paint,line,wash,spot}=pens(c);
    // Thick smoke hood with a scratched visor. Fire glows under the
    // brow. Leave the far cheek visible behind the tinted glass.
    paint('M-100 -86 L-87 -137 Q-18 -175 64 -132 L100 -84 L96 -51 L107 -28 L94 -6 L66 -8 L48 12 L15 5 L-19 22 L-71 15 L-91 -4Z',
      wash(-60,-143,62,7,...hide),5.25);
    paint('M-85 -110 Q-37 -156 45 -123 L69 -89 L63 -42 L27 -12 L-5 -13 L-39 14 L-75 3 L-95 -24 L-108 -59Z',
      wash(-93,-93,31,-12,...flesh),4.45);
    paint('M-96 -47 L-68 -41 L-54 -49 L-28 -44 L-11 -52 L-1 -36 L-16 -23 L-56 -12 L-79 -31Z',
      wash(-64,-56,-49,-21,'#fd965c','#a65433','#563139'),3.15);
    line('M-39 -16 L-29 -27 L-17 -32 M-31 -11 L-24 -20 L-13 -21 M-13 -12 L-3 -23',flesh[0],2.42);
    paint('M-77 -33 L-49 -27 L-31 -33 L-14 -26 L-37 -4 L-60 -3 L-86 -12Z',
      tone,2.1);
    line('M-78 -28 L-73 -18 M-64 -25 L-62 -14 M-44 -25 L-41 -17',warm,4.3);
    for(const [x,y,a,k] of [[-89,-77,-1,.49],[-26,-82,1,1]]){
      c.save();c.translate(x,y);c.scale(k*a,1);
      paint('M-31 -10 L-8 -7 L21 -24 L33 -13 L20 11 L-3 15 L-23 7Z',
        wash(-17,-14,2,14,'#821934','#401524',tone),4.15);
      paint('M-23 -4 L17 -18 Q20 9 2 9 Q-13 9 -23 -4Z',wash(-2,-18,-3,12,...brass),2.65);
      spot(-3,-3,7.3,8.35,'#ffff94');spot(-4,-6,3.8,3.5,pale);
      line('M-20 15 L-4 19 L14 16 M12 24 L28 10',flesh[3],3.24);
      line('M-24 -16 L-11 -12 L14 -28',warm,3.65);
      c.restore();
    }
    paint('M-71 -85 L-57 -77 L-48 -57 L-61 -45 L-82 -49 L-85 -56 L-71 -66Z',
      wash(-82,-77,-64,-49,...flesh),3.7);
    line('M-75 -55 L-69 -52 L-65 -59',tone,3.7);
    paint('M27 -97 L40 -129 L76 -133 L93 -104 L89 -72 L99 -38 L82 -12 L62 -21 L38 -9 L22 -22 L30 -52Z',
      wash(36,-114,90,-37,...brass),4.8);
    line('M41 -98 L50 -79 L43 -36 L57 -43 L70 -33 L80 -39 M65 -67 L76 -45',hide[3],3);
    line('M85 -85 L80 -68 L90 -46 M58 -82 L53 -69 L52 -52',warm,2.95);
    // The mask sits under the brim, with two planes in the glass.
    const shield=paint('M-114 -124 Q-56 -126 47 -143 L58 -116 L48 -63 Q43 -46 15 -41 L-42 -38 L-57 -52 L-73 -52 L-83 -36 L-106 -41 Q-122 -49 -119 -91Z',
      wash(-87,-123,32,-44,'#c7fdff55','#3989b422','#16344a44','#9df9ff40'),5.1);
    c.save();c.clip(shield);
    paint('M-114 -102 L-41 -118 L-54 -96 L-99 -89 L-108 -65Z M16 -132 L47 -135 L-7 -50 L-21 -48Z M44 -103 L49 -103 L19 -53 L13 -54Z','#d4fcff3c');
    line('M-111 -97 L-108 -62 M-57 -108 L-24 -115 M36 -115 L33 -88 L27 -73',ice,3.45);
    line('M-101 -45 L-88 -43 M-35 -43 L6 -48 L27 -55 M45 -78 L50 -107',chrome,2.6);
    line('M22 -97 L8 -83 L16 -79 L4 -63 M8 -83 L-3 -81 M16 -79 L23 -79',ice,1.65);
    c.restore();
    bolt(c,39,-112,7,chrome,coat[1]);
    hat(c);
  }

  function hat(c){
    const {paint,line,wash}=pens(c);
    paint('M-109 -127 Q-99 -201 -27 -212 Q32 -229 76 -195 Q98 -177 104 -142 L119 -130 L99 -103 L32 -128 L-49 -117Z',
      wash(-33,-219,24,-117,...red),5.4);
    paint('M-59 -204 L-30 -222 L20 -221 L62 -198 L35 -197 L7 -207 L-20 -205 L-41 -185 L-46 -148 L-68 -147Z',
      wash(-59,-207,-13,-162,...brass),4.15);
    paint('M34 -202 L56 -203 L76 -188 Q96 -165 93 -140 L63 -134 L47 -145 L50 -173Z',
      wash(62,-200,80,-144,...red),3.96);
    paint('M-110 -145 Q-41 -158 12 -151 L49 -158 L62 -148 L103 -161 L104 -137 L44 -120 L-48 -114 L-111 -119Z',
      wash(-89,-151,-76,-118,...brass),3.75);
    paint('M-137 -101 L-127 -120 Q-84 -140 12 -142 L80 -148 L113 -160 L133 -158 L133 -141 Q92 -113 45 -114 L-32 -116 L-125 -95Z',
      wash(-25,-145,-20,-102,...red),5.4);
    line('M-130 -111 L-91 -126 L-56 -128 M42 -135 L82 -137 L111 -148 M70 -182 L78 -170 L84 -149',warm,3.3);
    line('M-112 -113 L-79 -120 M54 -127 L92 -130 M11 -143 L22 -147 M23 -198 L32 -185',tone,2.8);
    // Crossed axes identify the chief without a floating name tag.
    paint('M-98 -181 L-75 -184 L-57 -201 L-39 -187 L-15 -190 L-21 -166 L-13 -145 L-53 -121 L-88 -131 L-92 -160Z',
      wash(-94,-197,-39,-134,...brass),4.8);
    paint('M-87 -174 L-66 -176 L-55 -191 L-43 -178 L-27 -181 L-34 -163 L-25 -148 L-53 -132 L-80 -141Z',
      wash(-67,-184,-50,-131,...red),3.25);
    line('M-72 -168 L-43 -143 M-41 -174 L-67 -142',tone,9.25);
    line('M-72 -168 L-43 -143 M-41 -174 L-67 -142',warm,4.2);
    paint('M-78 -156 L-81 -165 L-72 -177 L-57 -178 L-62 -166Z M-51 -176 L-37 -182 L-29 -167 L-40 -166Z',
      wash(-42,-181,-40,-155,...ashPlate),2.75);
    line('M-49 -191 L-42 -185 L-34 -185 M-83 -179 L-68 -181 M-92 -155 L-89 -139',pale,2.05);
    for(const [x,y] of [[-95,-137],[2,-128],[45,-132],[107,-144]])bolt(c,x,y,4.8,warm,red[3]);
  }
  const ashPlate=[pale,'#b9d1c7','#526f78','#2a293c'];

  function mask(c){
    const {paint,line,wash}=pens(c);
    paint('M-120 -11 L-94 -21 L-70 -12 L-53 -27 L-29 -20 L14 -31 L21 -13 L2 4 L-49 14 L-71 37 L-112 35 L-129 25Z',
      wash(-84,-27,-51,39,...coat),4.1);
    paint('M-86 -8 L-23 -9 L-21 25 L-44 44 L-88 38Z',
      wash(-71,-16,-42,40,...red),3.64);
    bolt(c,-47,10,23,chrome,'#46475a');
    bolt(c,-47,10,15,'#ed7747','#612138');
    for(let i=0;i<3;i++)line('M-56 '+(4+i*6)+'h17',warm,2.5);
    paint('M-128 8 L-112 -4 L-89 -8 L-70 5 L-72 27 L-104 38 L-126 31Z',
      wash(-122,3,-97,36,...ashPlate),4.5);
    line('M-120 12 L-103 6 M-119 19 L-101 14 M-118 26 L-99 21 M-92 7 L-85 29',tone,3.15);
    bolt(c,5,-12,6.8);
  }

  function trim(c,x,y,width,h,a){
    const {paint,line,wash}=pens(c);
    c.save();c.translate(x,y);c.rotate(a);c.scale(width/56,h/18);
    paint('M-28 -11 L8 -7 L28 -10 L25 8 L0 12 L-29 5Z',wash(-22,-7,22,6,...brass),3.12);
    line('M-25 -5 L-3 -1 L15 -2',pale,3);
    line('M1 7 L8 0 L13 1 M21 4 L22 -2',tone,2.1);
    c.restore();
  }

  function tunic(c){
    const {paint,line,wash}=pens(c);
    paint('M-50 -168 L23 -173 L46 -159 L74 -161 L79 -133 L67 -108 L84 -78 L73 -26 L80 -8 L73 20 L35 35 L7 31 L-9 37 L-39 28 L-67 26 L-74 13 L-88 8 L-76 -33 L-84 -62 L-78 -114 L-54 -131Z',
      wash(-77,-100,59,-48,...coat),5.2);
    paint('M-81 -132 L-53 -148 L-27 -144 L16 -168 L57 -162 L56 -130 L31 -101 L-13 -83 L-50 -92 L-70 -109Z',
      wash(-45,-151,17,-104,...hide),4.6);
    paint('M-52 -116 L-13 -101 L-38 -79 L-29 -21 L-23 27 L-44 24 L-52 -14 L-61 -90Z',
      wash(-57,-71,-22,-73,...coat),3.35);
    line('M-69 -94 L-75 -75 L-70 -65 M-53 -76 L-47 -50 M-11 -92 L9 -109 M-10 -81 L2 -85 L13 -77 M66 -57 L69 -41 M38 12 L20 23',coat[0],3.05);
    line('M5 -95 L19 -69 L13 -64 L48 -53 M-4 -1 L-3 14 L-9 26 M41 -3 L51 3 M48 -96 L33 -88',tone,3.55);
    for(const y of [-81,-57,-35,3]){
      const x=-42+.19*(y+60);
      bolt(c,x,y,5.75,warm,brass[2]);
    }
    trim(c,-58,-31,39,19,.14);trim(c,17,-32,102,18,-.045);
    trim(c,6,14,145,15,.04);
    paint('M-33 -109 L-9 -113 L3 -83 L27 -56 L61 -32 L73 -41 L78 -21 L62 -12 L16 -31 L-12 -57 L-29 -88Z',
      wash(-9,-115,20,-21,...red),4.1);
    line('M-18 -99 L-6 -76 L21 -51 M28 -48 L38 -42',brass[0],2.65);
    paint('M-80 -25 L-50 -14 L5 -15 L62 -23 L73 -27 L76 -9 L48 0 L-41 7 L-85 -3Z',
      wash(-9,-19,-6,5,...pitch),4.1);
    paint('M-43 -17 L-10 -17 L-6 7 L-39 11Z',wash(-41,-20,-12,11,...steel),3.55);
    line('M-34 -11 L-15 -11 L-14 3 L-31 6Z',tone,2.95);
    line('M-27 -3 L-11 -5 M-37 -14 L-28 -15',chrome,2.2);
    paint('M-83 -51 L-59 -46 L-59 -8 L-84 -13Z M14 -35 L53 -34 L55 -3 L50 4 L18 3Z',
      wash(-64,-56,30,4,...hide),3.6);
    bolt(c,-73,-36,5.1);bolt(c,36,-21,6.5);
    line('M-78 -43 L-66 -41 M21 -28 L37 -29 M33 -7 L45 -6',warm,2.3);
    chain(c,-6,-120,49,-49,14,chrome,steel[1],pitch[3]);
  }

  function sleeve(c){
    const {paint,line,wash}=pens(c);
    paint('M-45 -13 Q-36 -50 2 -49 L26 -39 L43 -21 L40 -2 L47 16 L33 40 L37 60 L22 80 L-8 84 L-37 74 L-30 47 L-43 22Z',
      wash(-42,2,36,33,...coat),5.14);
    paint('M-47 -8 Q-46 -41 -16 -51 L19 -48 Q48 -33 46 -3 L32 4 L13 -1 L-5 8 L-38 2Z',
      wash(-16,-51,-7,5,...red),4.21);
    line('M-38 -21 Q-34 -36 -11 -44 L6 -42 M-22 -8 L-7 -5 M29 -31 L35 -23',warm,2.65);
    line('M-16 -23 L-12 -32 M-10 -28 L-5 -23 M21 -14 L33 -11 M-26 40 L-16 51 L-9 66 M29 24 L19 35 L24 43',tone,3.2);
    trim(c,1,18,77,16,-.05);
    trim(c,-2,36,65,11,.05);
    bolt(c,-25,-14,5.4);bolt(c,16,-17,5.35);
    paint('M-23 49 L1 43 L17 50 L14 67 L-9 76 L-26 67Z',wash(-12,39,5,72,...hide),3.15);
    line('M-17 54 L-6 52 M-4 60 L2 63',brass[0],2.4);
  }

  function glove(c){
    const {paint,line,wash}=pens(c);
    paint('M-31 -20 L-7 -30 L18 -25 L30 -8 L32 10 L17 23 L4 22 L-11 30 L-23 24 L-28 4 L-36 1 L-38 -12Z',
      wash(-21,-24,24,17,...hide),4.25);
    paint('M-32 -16 L-7 -27 L13 -18 L9 -7 L-9 -10 L-19 1 L-31 3Z',
      wash(-27,-24,7,-4,...red),3.7);
    line('M-26 10 L-14 8 L-5 -2 L5 3 L2 22 M-10 11 L-9 21 M8 -1 L19 -5 L25 9 L17 19',tone,3.55);
    line('M-28 -12 L-13 -19 M-16 10 L-10 7 M10 2 L16 2',warm,2.5);
    bolt(c,12,-14,5.55);
  }

  function cuff(c){
    const {paint,line,wash}=pens(c);
    paint('M-32 -10 L-8 -28 L17 -24 L35 -8 L28 36 L36 58 L20 80 L-23 79 L-35 45Z',
      wash(-28,15,27,45,...coat),4.6);
    line('M-24 -8 L-14 -17 L-7 -16 M-19 0 L-24 13 L-14 23 M16 6 L23 1',coat[0],3.35);
    paint('M-20 -7 L6 -14 L19 -2 L15 17 L-5 25 L-22 11Z',
      wash(-12,-14,-2,18,...red),3.6);
    line('M-14 -4 L-6 -7 L2 -6 M-18 2 L-12 8',brass[0],2.85);
    trim(c,-2,33,64,15,-.09);
    paint('M-31 47 L-6 49 L28 39 L32 52 L23 70 L-24 72 L-34 61Z',
      wash(-28,46,19,66,...hide),3.7);
    line('M-26 55 L-8 57 M-20 66 L-6 67',warm,2.55);
    bolt(c,11,57,6.65);
  }
  function left(c){
    cuff(c);
    c.save();c.translate(0,77);c.rotate(-.07);glove(c);c.restore();
  }

  function thigh(c){
    const {paint,line,wash}=pens(c);
    paint('M-34 -6 L-13 -19 L21 -18 L37 2 L32 17 L39 39 L21 64 L-24 64 L-36 51 L-32 31 L-38 11Z',
      wash(-38,3,26,34,...coat),4.2);
    paint('M-30 11 L4 9 L25 17 L18 38 L-10 41 L-26 34Z',wash(-17,11,14,42,...hide),3.75);
    line('M-24 19 L-17 17 L1 19 M26 1 L27 11 M21 43 L25 37',coat[0],2.9);
    trim(c,-1,42,67,13,.08);
    paint('M-41 41 L-26 34 L-1 35 L9 42 L11 62 L-20 69 L-35 65Z',
      wash(-32,33,6,61,...ashPlate),3.8);
    line('M-31 43 L-25 41 L-15 42',chrome,2.8);
    bolt(c,-22,54,6.2);
  }

  function gaiter(c){
    const {paint,line,wash}=pens(c);
    paint('M-29 -2 L-19 -15 L7 -16 L29 -2 L32 15 L26 32 L32 48 L17 58 L-20 64 L-31 47 L-26 26Z',wash(-26,12,23,42,...coat),4.35);
    line('M-22 2 L-14 -2 L-8 0 M22 11 L14 15 L19 20',coat[0],3.25);
    trim(c,2,23,58,14,.12);
    trim(c,-1,40,58,12,-.07);
    line('M-20 49 L2 55 L23 45',tone,3.28);
  }
  function boot(c){
    const {paint,line,wash}=pens(c);
    paint('M-63 7 L-34 -8 L-19 -20 L22 -21 L30 2 L25 33 L8 35 L3 30 L-26 33 L-56 34 L-68 25Z',
      wash(-26,-13,15,24,...coat),4.8);
    paint('M-64 4 L-30 -9 L-19 1 L-23 17 L-63 21 L-69 17Z',wash(-48,-14,-46,17,...red),3.65);
    paint('M-69 17 L-24 14 L4 18 L28 12 L31 26 L19 33 L10 33 L7 28 L-7 32 L-22 28 L-30 33 L-44 30 L-53 34 L-66 28Z',
      wash(-16,14,-16,33,...pitch),3.35);
    line('M-58 7 L-43 2 M-23 20 L-6 22 M4 22 L16 19',chrome,2.8);
    line('M-12 7 L-4 -4 L11 -1 M-42 12 L-34 10',tone,3.1);
    bolt(c,14,-6,8.15);
  }

  function axe(c){
    const {paint,line,wash,spot}=pens(c);
    // Pick, red axe blade and venturi nozzle share a steel head.
    paint('M-144 -11 L48 -11 L68 -3 L65 9 L-140 15Z',
      wash(-77,-13,-76,13,...hide),4.3);
    for(let i=0;i<5;i++){
      const x=-76+i*15;
      paint('M'+x+' -9l11 1l-9 19l-9 0Z',i%2?hide[0]:red[1],1.85);
    }
    paint('M-112 -15 L-79 -12 L-79 13 L-115 18Z M35 -12 L60 -15 L72 -5 L66 13 L35 12Z',
      wash(-19,-15,-19,18,...coat),3.7);
    line('M-108 -9 L-87 -7 M44 -8 L55 -8 L62 -3',chrome,2.4);
    paint('M-137 -41 L-108 -66 L-94 -68 L-101 -49 L-95 -24 L-85 -10 L-101 14 L-85 28 L-60 57 Q-108 78 -162 54 L-151 29 L-153 2 L-137 -4Z',
      wash(-137,-43,-96,47,...red),4.9);
    paint('M-137 -39 L-109 -65 L-93 -71 L-104 -55 L-119 -48 L-132 -21Z',
      wash(-128,-60,-105,-37,...steel),3.45);
    paint('M-158 32 Q-118 54 -81 37 L-62 55 L-70 64 Q-110 80 -164 55Z',
      wash(-126,32,-136,66,...ashPlate),4.6);
    line('M-154 53 Q-117 66 -79 59 M-112 -56 L-101 -63 M-123 33 L-99 31 L-94 26',chrome,3.12);
    paint('M-141 -23 L-112 -28 L-92 -7 L-106 20 L-145 26 L-151 -2Z',
      wash(-132,-21,-106,20,...coat),4.25);
    paint('M-179 -13 L-158 -19 L-134 -14 L-128 8 L-151 20 L-174 14Z',
      wash(-163,-14,-163,14,...ashPlate),4.3);
    paint('M-169 -14 L-157 -16 L-156 17 L-170 15Z',wash(-165,-15,-166,17,...brass),3.2);
    paint('M-186 -13 Q-178 -23 -169 -11 L-171 11 Q-180 23 -187 10Z',
      wash(-188,2,-167,1,...red),3.6);
    spot(-180,.5,5.1,10.8,tone);
    spot(-181,-.5,2.85,6.6,brass[0]);
    bolt(c,-115,-3,9.3,warm,red[3]);
    line('M-145 -9 L-135 -8 M-132 10 L-143 13 M-97 46 L-91 45',warm,2.25);
  }

  function cylinder(c){
    c.save();c.translate(-82,-146);
    c.lineJoin=c.lineCap='round';
    global.BossGear.tank(c);
    const {paint,line,wash,spot}=pens(c);
    // An enamel gauge and separate needle replace the static dial.
    spot(88,39,25,25,tone);spot(88,39,20,20,'#fff6bb');
    paint('M73 33 Q76 21 91 23 L90 34 L80 38Z','#b11f22');
    line('M99 48 L102 52 M103 37 L108 37 M98 29 L101 25 M81 47 L75 52',tone,2.4);
    paint('M101 220 L122 204 L148 212 L146 248 L124 258 L98 243Z',
      wash(124,211,124,251,...steel),4.3);
    paint('M129 211 L142 206 L153 209 L152 245 L141 249 L133 241Z',
      wash(143,206,144,249,...brass),3.9);
    line('M124 218 L142 224 M127 229 L144 234',tone,3.25);
    c.restore();
  }

  function needle(c){
    const {paint}=pens(c);
    paint('M-7 0 L0 -5 L18 -1 L18 2 L0 5Z',red[1],2);
    bolt(c,0,0,4.2,chrome,tone);
  }

  function hose(c){
    const {paint,line,wash}=pens(c);
    c.fillStyle=wash(0,-10,0,10,'#16111f','#c4b397','#75644f','#342430','#161120');
    c.fillRect(0,-10,216,20);
    for(let x=3;x<211;x+=13){
      line('M'+x+' -7q5 7 -1 13',tone,3.5);
      line('M'+(x+3)+' -6l1 3',chrome,1.9);
    }
    paint('M0 -9h12v18h-12Z M202 -9h14v18h-14Z',wash(0,-10,0,10,...brass),2.3);
  }
  // Each actor owns its own UV ribbon. The same 12 spans are projected
  // on the GPU and in Canvas. First and last points are rigid sockets.
  function attach(f,add,rec){
    f.pack=add('fuel',rec.torsoG,20.8,14.4);
    f.dial=add('dial',f.pack,.9,16.05);
    f.hose=add('feed',rec.torsoG,0,0);
    const mesh=f.links.feed.mesh;
    const geo=mesh.geometry=mesh.geometry.clone();
    delete geo.userData.costume;
    f.ribbon=geo.attributes.position;
    f.ribbon.setUsage(global.THREE.DynamicDrawUsage);
  }
  function tube(rec,f){
    const r=rec.headG.rotation.z;
    const q=r+f.jaw.rotation.z;
    const {x,y}=rec.headG.position;
    const u=f.jaw.position;
    const x0=x+u.x*cos(r)-u.y*sin(r)-8.5*cos(q)+2*sin(q);
    const y0=y+u.y*cos(r)+u.x*sin(r)-8.5*sin(q)-2*cos(q);
    const g=f.pack.rotation.z;
    const x1=f.pack.position.x-6.2*cos(g)-15.3*sin(g);
    const y1=f.pack.position.y-6.2*sin(g)+15.3*cos(g);
    const curve=f.ribbon;
    const n=curve.count/2-1;
    const length=hypot(x1-x0,y1-y0);
    const belly=clamp(23-.28*length,8,19);
    for(let j=0;j<=n;j++){
      const v=j/n,w=1-v,h=sin(PI*v);
      const x=x0*w+x1*v+1.52*sin(v*PI*2);
      const y=y0*w+y1*v-belly*h;
      const dx=x1-x0+3.04*PI*cos(v*PI*2),dy=y1-y0-belly*PI*cos(v*PI);
      const k=1.48/max(.01,hypot(dx,dy));
      curve.setXYZ(j*2,x-k*dy,y+k*dx,0);
      curve.setXYZ(j*2+1,x+k*dy,y-k*dx,0);
    }
    curve.needsUpdate=true;
  }

  function act(rec,o,f){
    const env=arms(rec,o),z=o.actor||{},d=z.duel||{};
    const time=o.time||0,step=f.step,run=o.moveBlend||0;
    const wind=z.state==='windup';
    const u=d.duration?clamp((time-d.since)/d.duration):0;
    const since=time-(d.releaseAt??-5);
    const after=since-(d.active||0);
    const spent=z.state==='chase'&&since>0&&after>=0&&after<=.34;
    const flame=d.action==='flame';
    const preparing=wind?smooth(.045,.65,u):0;
    const braced=flame?(wind?preparing:z.state==='breaker'?1:spent?1-smooth(.01,.34,after):0):0;
    const spray=flame?(wind?smooth(.6,.993,u):braced):0;
    const boost=z.state==='rocket_charge'?.99:0;
    const charge=z.state==='charge'||boost?1:!flame?preparing:0;
    const launch=d.action==='rocket'&&wind?preparing:boost;
    const weak=clamp((z.backWeakTimer||0)*2.12);
    const hit=clamp(o.flinch||0);
    const slip=sin(step+.33)*run,breath=sin(time*3.65);
    const strike=1-(o.attackLunge||0);
    const lift=smooth(.04,.31,strike)*(1-smooth(.34,.55,strike));
    const cut=smooth(.34,.56,strike)*(1-smooth(.6,.98,strike));
    // Fuel gauge and the exhaust move with the canister, including
    // knockback, loss of pressure and the final two-stage fall.
    const pressure=max(braced,launch,weak);
    f.pack.rotation.z=-.069+.045*slip+.054*pressure*sin(time*17)-.1*hit;
    f.dial.rotation.z=.36+1.85*pressure+.15*breath+pressure*.16*sin(56*time);
    f.pack.position.x=21.5+1.52*weak+1.2*hit;
    f.turn+=.18*braced-.31*spray+.07*charge;
    f.jaw.rotation.z+=.08*breath+.12*pressure;
    tube(rec,f);
    // Stow the pick diagonally across the coat. To light the street
    // the front nozzle sweeps out and down, away from the boot.
    let x=-8.54+2.63*slip-.7*hit+11.5*lift-16.5*cut;
    let y=25+1.12*breath+1.38*sin(step-.17)*run+23*lift+2.2*cut;
    let a=-.59-.12*slip-.027*breath-.87*lift+.77*cut;
    x=mix(x,-17.25,charge);
    y=mix(y,27.7,charge);
    a=turn(a,.093,charge);
    const raise=braced*(1-spray);
    x=mix(x,env.x+6.6,raise);y=mix(y,env.y+16,raise);
    a=turn(a,-1.7,raise);
    x=mix(x,-8.6,spray);y=mix(y,24.5,spray);
    a=turn(a,.255+.03*sin(time*27),spray);
    const bound=global.InkBinding.support(rec.tpl.rig.tool.edge,-a);
    y=max(y,bound+.95);
    const held=reach(rec,f,x-env.x,y-env.y,a);
    const hold=clamp(1-raise*1.52);
    rec.armBG.rotation.z=-.24-.48*raise;
    f.back.rotation.z=-1.24+.18*slip-.34*raise;
    support(rec,f,env.x+held[0]-12.5*cos(a),env.y+held[1]-12.5*sin(a),hold,1);
    f.impact=[-36.2,0];
  }
  function aim(rec,o,f,point){
    const z=o.actor;
    z.valve=point(z.valve||{},rec,o,f.dial,0,0);
    z.jet=point(z.jet||{},rec,o,f.pack,10.4,-12.1);
  }
  function drop(rec,o,f,t,k){
    f.pack.rotation.z=-.067-.17*k*sin(PI*t);
    f.pack.position.x=21.5-3*smooth(.28,.92,t);
    f.dial.rotation.z=mix(1.67,-.28,smooth(0,.64,t));
    tube(rec,f);
  }

  function* paint(put){
    put('head',-148,-233,294,265,head,7.58);
    put('jaw',-137,-40,170,96,mask,2.4);
    yield;
    put('torso',-100,-185,197,235,tunic,6.3);
    put('arm_weapon_1p',-55,-62,114,156,sleeve,3.55);
    put('arm_back_1p',-55,-62,114,156,sleeve,3.5);
    yield;
    put('bracer',-45,-37,92,129,cuff,2.8);
    put('backGlove',-47,-37,94,153,left,2.65);
    put('grip',-47,-37,90,77,glove,2.1);
    put('tool',-197,-81,280,161,axe,1.14);
    yield;
    put('thigh',-50,-28,98,110,thigh,2.64);
    put('shin',-43,-26,86,100,gaiter,2.1);
    put('shoe',-78,-30,120,75,boot);
    yield;
    put('fuel',-82,-146,160,301,cylinder,4.6,.15);
    put('dial',-25,-18,51,36,needle,0,.15);
    put('feed',0,-10,216,20,hose,5.1,.15);
  }
  register('fire_chief',{act,attach,paint,aim,drop,ankle:10.85,
    upper:13.6,lower:15.5,backUpper:13.6,backLower:15.4,jaw:[2.4,3.8],
    tip:[-36.2,0],balance:-17,skid:27,order:{fuel:3,dial:3.5,feed:14},
    rig:{track:'boss_cleave',thigh:{boneLen:9.55},torso:{neck:[-1.6,29.3],
      shF:[7.25,23.8],shB:[-4.9,22.5],hipF:[-4.46,4.9],hipB:[4.45,4.9]}}});
})(window);
