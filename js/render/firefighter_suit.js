// The rescue crew has continuous knee cloth, a jaw set into a high collar
// and a rigid axe that can slide free of the glove. Paint the loose gear and
// the intact hold with the same transforms so the first frame always matches.
(function(global){
  'use strict';
  const {pens,bolt,boot,unit}=global.PatrolGear;
  const ink='#170f1d',chrome='#e1ecdd',gold='#ffd245',lemon='#fff88e',coal='#25192b';
  const hide=['#ffc16b','#b06439','#583232','#291723'];
  const bootTone=['#8b8486','#504759','#2e2438','#14101d'];
  const fresh=['#e3cf9b','#ac9559','#776048','#432944'];
  const fire=['#ff9361','#ed382a','#9b192a','#441226'];
  const ash=['#9d9692','#626171','#383447','#20172c'];
  const iron=['#fff2c8','#aebbbc','#596078','#262237'];
  const belt=['#fff99f','#edc630','#ac6b23','#844026'];
  const plate=['#eddd96','#ad9679','#6d575c','#382136'];
  const socket=[-62,-157];

  function face(c){
    const {paint,line,wash,spot}=pens(c);
    // Soot on the jaw, a broad scar and short chin strap to distinguish
    // a crouched charge from a head-on walking pose.
    paint('M-80 -11 Q-80 -52 -13 -50 L51 -42 L51 -16 L39 8 L36 32 L10 47 L-3 63 L-35 65 L-58 57 L-61 41 L-54 31 L-76 25 L-69 17 L-84 6Z',
      wash(-65,-39,19,43,...fresh),4.6);
    paint('M-41 -11 L19 -18 L29 -2 L10 1 L11 8 L-13 9 L-19 18 L-54 23 L-48 12 L-36 7Z','#793f38');
    paint('M-39 19 L-28 4 L1 2 L-5 8 L-24 13 L-31 23 L-23 27 L-15 24 L-12 30 L-28 40 L-50 30Z','#ddbb77');
    paint('M-25 43 L-8 39 L3 15 L11 16 L21 6 L28 33 L12 33 L-1 48 L-14 53 L-26 60Z',fresh[3]);
    line('M-19 9 L-5 6 M-55 54 L-39 60 M-50 28 L-37 33',lemon,2.4);
    line('M-20 1 L-8 11 L-8 18 L-1 23 M-12 5 L-22 14 L-20 20 L-25 23','#9e1d28',3.3);
    line('M-26 23 L-14 28 M1 26 L-3 32 L2 35 M-36 25 L-48 22',ink,2.4);
    function eye(x,y,s,a){
      c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
      spot(-1,1,25,24,ink);
      spot(0,0,21,20,wash(-13,-16,11,18,'#b82e18','#f08914',gold,lemon));
      spot(-5,3,14,15,wash(-10,1,3,17,gold,'#fffa8a','#ffeca1'));
      spot(-12,4,4.2,5.9,ink);spot(-13,2,2,2,chrome);
      spot(1,-8,6.1,4.8,lemon);
      line('M13 10 L8 15 M-16 -9 L-7 -15',chrome,2.2);
      c.restore();
    }
    eye(-73,-6,.626,-.16);eye(-33,-9,1.14,-.3);
    paint('M-67 -6 L-68 5 L-79 13 L-72 21 L-54 14 L-51 8Z',
      wash(-67,5,-58,17,...fresh),2.65);
    spot(-72,14,3,2.8,ink);spot(-61,12,4,3.8,ink);
    paint('M-71 27 Q-51 17 -38 28 L-23 43 L-31 54 L-58 49 L-61 40 L-54 37 L-62 33Z',ink,3.65);
    paint('M-53 40 Q-43 34 -35 41 L-42 45 L-36 49 L-51 47Z','#ca3d47');
    paint('M-66 26 L-55 24 L-52 34 L-56 37 L-60 31Z M-51 24 L-41 27 L-43 32 L-48 34Z M-39 29 L-31 36 L-36 39 L-40 36Z M-60 50 L-58 40 L-53 43 L-52 48 L-47 41 L-42 46 L-38 42 L-34 51 L-40 55Z','#fff2c1',1.8);
    paint('M12 -19 L37 -12 L23 24 L5 31 L-2 49 L-9 37 L7 22 L13 3Z',
      wash(7,-9,23,1,...ash),3.7);
    bolt(c,12,18,4,chrome,iron[2]);
    paint('M15 -8 Q28 -23 42 -9 L43 1 L32 14 L18 16 L8 9Z',wash(17,-14,31,9,...fresh),3.7);
    line('M17 0 Q28 -13 35 -5 L32 2 L24 0 L19 7',fresh[3],3.7);
    line('M18 -3 L24 -10 L32 -10',fresh[0],2.65);
    helmet(c);
  }
  function helmet(c){
    const {paint,line,wash,spot}=pens(c);
    paint('M-83 -38 Q-87 -85 -38 -106 L-33 -119 L-20 -123 L5 -119 L29 -109 Q73 -93 75 -44 L80 -32 L99 -25 L91 -13 L62 -12 L28 -24 L16 -14 L-5 -19 L-42 -27 L-77 -19Z',
      wash(-7,-118,23,-22,...fire),4.55);
    paint('M-77 -45 Q-60 -90 -28 -92 L-6 -116 L23 -108 L-8 -103 L-18 -89 Q18 -82 7 -39 L-24 -35Z',fire[1]);
    paint('M22 -109 Q63 -90 62 -46 L50 -34 L57 -27 L77 -26 L64 -13 L34 -29 L13 -25 L4 -32 Q26 -56 10 -77 L30 -64Z',fire[2]);
    paint('M-34 -107 L-29 -118 Q12 -126 24 -90 L34 -59 L23 -40 L9 -44 Q16 -89 -18 -99Z',
      wash(-4,-117,21,-45,...fire),3.3);
    line('M-28 -113 L-11 -114 L1 -107 M15 -96 L22 -77 M36 -104 Q54 -95 60 -77 M-74 -59 L-68 -72 L-53 -83',chrome,2.7);
    line('M43 -82 L52 -59 L50 -47 M65 -45 L66 -34 L84 -31 M-8 -88 L-2 -60',fire[3],3.2);
    paint('M-65 -43 L9 -51 L18 -42 L72 -40 L76 -27 L25 -25 L7 -33 L-66 -24Z',
      wash(-15,-54,-14,-24,...ash),3.75);
    paint('M-17 -50 L3 -53 L8 -36 L-11 -35Z M42 -40 L61 -38 L63 -29 L42 -31Z',gold,2.3);
    line('M-12 -48 L-7 -38 M47 -37 L57 -36',lemon,2.2);
    spot(31,-42,13.4,14.4,ink);spot(31,-43,10.6,11.9,wash(26,-56,32,-32,...iron));
    bolt(c,30,-43,6,chrome,plate[2]);
    paint('M-77 -44 L-45 -48 L-14 -53 L2 -39 L26 -29 L18 -17 L-14 -28 L-53 -25 L-91 -13 L-110 -14 L-107 -24Z',
      wash(-60,-47,-55,-11,...fire),3.8);
    paint('M-105 -19 L-65 -31 L-33 -37 L-5 -33 L8 -27 L14 -16 L-14 -22 L-52 -20 L-90 -10 L-103 -10Z',coal,3);
    line('M-99 -21 L-64 -33 L-24 -39 L0 -33 M-3 -27 L10 -25',chrome,2.85);
    paint('M-87 -64 L-91 -79 L-75 -87 L-68 -98 L-56 -97 L-47 -87 L-30 -87 L-23 -72 L-31 -66 L-29 -47 L-55 -41 L-79 -38Z',
      wash(-73,-91,-51,-40,...belt),4.25);
    paint('M-79 -68 L-60 -88 L-35 -73 L-38 -53 L-65 -47 L-76 -49Z',fire[3],3.2);
    paint('M-61 -54 L-57 -70 L-51 -66 L-50 -79 Q-37 -72 -41 -60 L-47 -56Z',gold);
    line('M-80 -75 L-62 -92 M-71 -44 L-39 -50 M-33 -83 L-28 -73',lemon,2.85);
    line('M3 -69 L8 -57 M-9 -79 L-3 -68 M49 -88 L53 -79',fire[0],3.2);
  }

  function jacket(c){
    const {paint,line,wash,spot}=pens(c);
    // Air bottle in a double strapped cradle behind the shoulder.
    c.save();c.translate(66,-103);c.rotate(-.25);
    paint('M-25 -37 L-19 -58 L-10 -64 L8 -67 L24 -56 L26 -39 L29 19 L19 35 L8 39 L-16 36 L-23 23Z',
      wash(-25,13,25,-2,lemon,gold,'#e5891f','#954424'),4);
    paint('M-15 -68 L-12 -81 L13 -81 L16 -67Z',iron[2],3.2);
    paint('M-19 -86 L20 -86 L19 -77 L-18 -77Z',wash(-18,-87,20,-79,...iron),3.7);
    bolt(c,2,-80,5.4,lemon,hide[1]);
    line('M-12 -57 L-17 -41 L-15 -12 M-12 -7 L-14 3',chrome,3.8);
    for(const y of [-30,13]){
      c.save();c.translate(0,y);
      paint('M-30 -9 Q-2 -3 29 -11 L31 6 Q1 13 -27 8Z',wash(-24,-3,30,7,...iron),3.75);
      line('M-8 -3 L14 -3 M18 -5 L21 -5',chrome,2.1);
      bolt(c,17,1,3.9);
      c.restore();
    }
    c.restore();
    paint('M-67 -118 L-63 -146 L-23 -158 L0 -142 L41 -126 L65 -92 L49 -55 L56 -31 L72 13 L62 25 L18 33 L-49 30 L-86 12 L-66 -20 L-62 -59 L-79 -84Z',
      wash(-68,-123,60,-63,...ash),4.4);
    paint('M-33 -114 L-16 -96 L-11 -64 L-2 -64 L-9 -51 L-13 -32 L-2 -13 L-18 17 L-40 23 L-56 17 L-43 -4 L-56 -17 L-35 -20 L-29 -71Z',ash[2]);
    line('M-71 -79 L-61 -65 L-42 -61 M-58 -43 L-43 -36 L-34 -40 M-40 10 L-32 -2 L-9 10 M31 -58 L42 -47',ash[0],3.35);
    line('M-41 -86 L-31 -53 L-31 -6 L-36 11 M-20 -66 L-16 -52 L-1 -53 M-51 -31 L-64 -19 M2 13 L12 -5 L19 0',ink,3.4);
    paint('M-53 -65 L-45 -61 L-42 -26 L-50 -19 L-71 -29 L-67 -57Z',ash[2],2.65);
    paint('M-68 -59 L-42 -63 L-44 -52 L-56 -42 L-69 -52Z',ash[1],3.05);
    bolt(c,-55,-52,3.1);
    paint('M-78 -108 L-89 -119 L-86 -137 L-58 -135 L-31 -123 L5 -149 L35 -139 L44 -120 L2 -100 L-16 -67 L-29 -78 L-36 -94Z',
      wash(-66,-134,30,-101,...ash),4.2);
    line('M-87 -127 L-68 -122 L-51 -114 M-19 -102 L-8 -118 L12 -126 L34 -125',ash[0],3.55);
    paint('M-32 -77 Q-7 -144 54 -127 L65 -104 Q17 -111 -15 -63 L-11 -30 L44 -29 L35 -13 L-12 -10 L-30 -23Z',
      wash(-18,-110,19,-83,...hide),3.4);
    line('M-25 -70 Q-22 -105 12 -120 M-23 -63 L-17 -27 M14 -27 L32 -28',hide[0],2.65);
    paint('M-31 -53 L-8 -59 L-1 -36 L-26 -31Z',iron[1],3.4);
    paint('M-26 -49 L-12 -53 L-9 -41 L-23 -38Z',ink);
    line('M-26 -49 L-13 -52 M-21 -44 L-12 -45',chrome,2.4);
    paint('M-71 -37 L-20 -27 L47 -37 L55 -19 L-12 -8 L-40 -9 L-72 -18Z',wash(-46,-38,-18,-3,...hide),3.8);
    line('M-64 -32 L-41 -29 M-11 -24 L16 -28 M-35 -14 L-6 -15',hide[0],2.4);
    paint('M-44 -32 L-19 -31 L-16 -9 L-44 -10Z',iron[1],3.2);
    paint('M-39 -26 L-24 -26 L-22 -17 L-39 -16Z',ink);
    line('M-40 -29 L-28 -29 M-30 -21 L-21 -21',chrome,2.3);
    for(const x of [-12,0,13])bolt(c,x,-18,2.45);
    paint('M-79 -1 Q-12 21 65 1 L71 15 Q-9 45 -83 14Z',wash(-67,15,67,13,...belt),3.9);
    line('M-73 7 Q-36 21 14 17 M23 16 L53 12',chrome,3.5);
    spot(-67,6,2.3,1.9,coal);
  }

  function reach(c){
    const {paint,line,wash}=pens(c);
    paint('M15 -24 L29 -7 L18 13 L-7 21 L-32 19 L-53 28 L-95 21 L-104 -11 L-89 -22 L-71 -19 L-48 -24 L-24 -21Z',
      wash(-45,-20,-42,21,...ash),4.1);
    line('M-88 -12 L-78 -17 L-60 -11 M-46 -17 L-36 -19 M-28 -12 L-1 -18',ash[0],2.6);
    line('M-59 8 L-39 4 L-41 12 L-25 8 M-20 1 L-12 5 M-48 -15 L-43 -3 L-27 4',ink,3.3);
    paint('M-81 -22 L-64 -23 L-66 -6 L-60 24 L-76 25 L-83 9Z',wash(-74,-20,-66,23,...belt),3.15);
    line('M-75 -17 L-74 7 L-70 20',chrome,3.15);
    paint('M-90 -18 L-105 -19 L-112 -11 L-143 -8 L-165 1 L-175 17 L-171 24 L-164 23 L-153 12 L-142 10 L-154 25 L-158 43 L-153 48 L-146 45 L-136 27 L-126 23 L-133 41 L-128 45 L-120 40 L-109 23 L-97 13 L-90 22 L-79 13Z',
      wash(-140,-16,-134,32,...hide),4.2);
    line('M-145 5 L-131 7 L-119 -3 M-138 17 L-128 16 L-120 9 M-123 28 L-118 17 L-109 10 M-101 -13 L-94 15',ink,3.1);
    line('M-168 13 L-158 3 L-138 -3 M-149 30 L-139 20 M-114 -9 L-108 -5',hide[0],2.3);
    c.globalCompositeOperation='source-atop';c.fillStyle='#1b162c46';c.fillRect(-186,-36,225,100);
  }
  function pants(c){
    const {paint,line,wash}=pens(c);
    // Rest coordinates correspond directly to the 25 bending strips.
    paint('M-22 8 Q-1 -4 21 9 L35 35 L26 61 L30 84 L19 108 L27 134 L20 156 L28 181 L24 197 L32 224 L26 271 L10 285 L-26 277 L-31 240 L-23 219 L-31 183 L-27 162 L-39 138 L-28 107 L-33 86 L-25 59 L-33 42Z',
      wash(-36,139,31,135,...ash),4.7);
    paint('M-31 78 L-14 94 L21 85 L0 105 L-20 100 L17 119 L-27 111Z M-24 166 L17 159 L0 179 L-24 181 L20 191 L-18 199Z',ash[3]);
    line('M-26 57 L-16 79 L3 84 M-26 91 L-16 98 M-21 166 L-2 173 M-22 181 L-15 194 M18 138 L8 149',ash[0],3.45);
    line('M-24 35 L-1 48 L21 43 M-8 71 L14 67 M-22 155 L3 161 L15 156 M-21 212 L-2 204 L16 207',ink,3.1);
    paint('M-36 112 L-17 105 L3 108 L14 118 L17 139 L6 153 L-27 158 L-38 145Z',
      wash(-28,105,-4,150,...iron),3.8);
    line('M-27 119 L-12 111 L3 115 M-32 125 L-32 133 M-23 144 L2 141',chrome,2.7);
    bolt(c,5,129,4.2);
    paint('M-30 226 L16 229 L29 224 L30 248 L14 255 L-27 253Z',wash(-30,247,28,239,...belt),3.8);
    line('M-22 237 L6 241 L24 237',chrome,4.2);
    paint('M-26 256 L28 254 L24 279 L3 286 L-28 278Z',wash(-23,266,16,274,...ash),3.65);
  }

  function tool(c){
    const {paint,line,wash}=pens(c);
    // Axis passes through the palm (-99,-28) in blade coordinates.
    paint('M-174 -52 L-164 -58 L-143 -52 L32 -2 L28 20 L-152 -31 L-174 -34Z',
      wash(-120,-47,-126,-25,...hide),4);
    line('M-157 -52 L-118 -41 M-81 -31 L-23 -15 M-16 -13 L9 -6',hide[0],2.65);
    line('M-162 -44 L-139 -36 M-78 -17 L-46 -10 M-37 -6 L-8 3',hide[3],2.55);
    paint('M-175 -56 L-158 -53 L-160 -33 L-174 -33 L-179 -37Z',wash(-174,-54,-164,-32,...iron),3.7);
    bolt(c,-166,-43,3.8,iron[0],iron[2]);
    paint('M-31 -26 L-11 -24 L6 9 L-14 16 L-33 10 L-22 -8Z',wash(-24,-24,-23,14,...iron),3.6);
    line('M-21 -20 L-7 -16 L-10 2',chrome,2.4);
    // A chipped wedge, notched poll and a thin honed lower edge.
    paint('M-27 21 L-11 0 Q7 -29 -32 -90 Q3 -88 30 -54 Q53 -29 56 0 L69 25 L63 40 L44 46 L17 43 L11 49 L1 42 L-34 40Z',
      wash(-17,-67,17,45,...fire),4.4);
    paint('M-20 -81 L0 -66 L13 -42 L16 -31 L10 -36 L12 -14 L4 -3 L14 -9 L22 8 L36 3 L32 23 L64 29 L19 34 L-16 29 L-8 6 L-4 -28Z',fire[2]);
    paint('M-29 21 Q0 32 31 26 L58 16 L69 25 L67 38 L56 42 L28 46 L19 43 L12 49 L-18 44 L-36 40Z',
      wash(7,22,10,46,...iron),3.5);
    line('M-30 38 L-6 42 M18 41 L33 43 L61 36 M-22 -84 Q11 -69 27 -47 M28 -38 L36 -25',chrome,2.85);
    line('M-18 31 L-7 35 M25 37 L30 31 M39 30 L44 29 M9 -42 L16 -36',iron[0],2.15);
    line('M22 -45 L30 -24 L35 -25 L43 -7 M-13 12 L-5 8 L-8 22 M16 -2 L26 -7 L21 6',fire[0],2.65);
    bolt(c,12,4,8.2,iron[0],iron[2]);
  }

  function arm(c){
    const {paint,line,wash}=pens(c);
    paint('M-30 -3 L-26 -21 L-11 -35 L7 -36 L21 -28 L34 -11 L44 9 L42 19 L54 32 L53 39 L68 50 L76 77 L70 90 L77 96 L70 121 L33 125 L23 105 L23 88 L11 69 L13 56 L-12 26Z',
      wash(5,60,57,38,...ash),4.4);
    paint('M-17 1 L6 -9 L16 -2 L23 -7 L30 15 L45 21 L35 35 L52 27 L50 41 L39 48 L66 56 L59 78 L69 56 L68 84 L42 102 L32 82 L45 76 L27 71 L16 60 L26 58 L14 39Z',ash[2]);
    line('M-23 -14 L-9 -29 L5 -31 M-16 6 L-8 22 M16 49 L21 45 M24 77 L31 86 M43 42 L60 55 L63 66',ash[0],3.7);
    line('M-6 12 L21 15 L33 6 M25 34 L38 26 L48 27 M27 70 L39 64 L54 70 M67 81 L56 76 L48 80 M21 51 L43 55',ink,3.45);
    paint('M-4 22 L12 23 L44 10 L51 25 L21 42 L3 40Z M21 88 L54 83 L70 75 L75 90 L60 101 L25 105Z',
      wash(12,48,59,25,...belt),3.9);
    line('M3 30 L18 31 L42 20 M29 95 L49 92 L69 84',chrome,3.25);
    paint('M30 108 L67 97 L81 99 L83 117 L79 128 L36 134 L25 124Z',
      wash(27,113,80,113,...ash),3.65);
    paint('M34 116 L53 121 L78 110 L84 126 L79 148 L84 160 L77 171 L65 172 L57 166 L48 169 L41 161 L33 161 L24 150 L27 137 L20 128Z',
      wash(28,114,64,174,...hide),4.3);
    paint('M49 123 L63 127 L67 137 L59 147 L34 138 L33 129Z',hide[1],3.1);
    line('M34 150 L46 141 L53 149 L49 163 M58 160 L59 149 L68 144 L75 148 L68 163 M77 126 L74 139',ink,3.15);
    line('M31 136 L42 128 L54 130 M35 150 L43 146 M65 150 L70 148 M57 117 L70 115',hide[0],2.75);
    bolt(c,64,110,4.2,iron[0],iron[2]);
  }
  function axe(c){
    c.save();c.translate(158,175);tool(c);c.restore();
    arm(c);
  }

  function* paint(put){
    put('head',-121,-130,232,206,face);
    put('coat',-99,-203,217,248,jacket);
    yield;
    put('axe',-40,-46,282,280,axe);
    put('tool',-186,-102,269,165,tool);
    put('hand',-43,-46,141,235,arm);
    put('reach',-185,-37,225,95,reach);
    yield;
    for(let i=0;i<2;i++){
      put('shoe'+i,-87,-37,132,90,boot,.84,.83);
      put('leg'+i,-54,0,108,294,pants);
      yield;
    }
  }

  function bind(pieces,page){
    const [x,y]=socket.map(v=>v*unit);
    // The full torso is supported by the helmet or the air bottle.
    // Once the head is lost only the collar can carry that load.
    pieces.jacket={...pieces.coat,name:'jacket'};
    pieces.coat.edge=pieces.coat.edge.concat(pieces.head.edge.map((v,i)=>v+(i%2?y:x)));
    const rig=global.Firefighter2D.bind(pieces,page);
    rig.neck=[x,y];
    return rig;
  }
  global.PatrolGear.register('firefighter',{paint,bind,shoe:bootTone,cap:true,steel:iron,width:828});
})(window);
