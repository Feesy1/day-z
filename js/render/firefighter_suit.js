// The rescue crew has continuous knee cloth, a jaw set into a high collar
// and a rigid axe that can slide free of the glove. Paint the loose gear and
// the intact hold with the same transforms so the first frame always matches.
(function(global){
  'use strict';
  const {pens,bolt,boot,unit}=global.PatrolGear;
  const ink='#170f20',chrome='#fff0c8',gold='#ffb43c',lemon='#ffe375';
  const hide=['#ffbe5d','#c46b37','#73313a','#36182a'];
  const bootTone=['#98769a','#55364e','#322035','#201324'];
  const fresh=['#ffe9a2','#c9b57d','#797062','#43344b'];
  const fire=['#ff8849','#ef3523','#9e192f','#51132b'];
  const ash=['#9592b2','#535374','#313051','#211931'];
  const iron=['#fff2c8','#afb9c9','#665c80','#352341'];
  const socket=[-62,-157];

  function face(c){
    const {paint,line,spot,g}=pens(c);
    // The brow survives the cast shadow of the brim. Warm half of the
    // skull against cold soot, with a strap holding the jaw up.
    paint('M-86 -4 Q-85 -53 -34 -53 Q23 -54 45 -33 L44 -5 L32 28 L6 49 L-6 59 Q-24 74 -62 62 L-65 43 L-50 30 L-77 21Z',g(-71,-22,-9,48,'#fbd575','#e6c075','#7d745b','#473747'),6.1);
    paint('M-57 -2 L-46 -14 L13 -25 L35 -19 L26 19 L-12 51 L-40 56 L-17 42 L-13 12 L-38 15Z',g(-32,-9,8,47,'#38233a','#7f6d5f','#30233b'));
    paint('M-55 28 L-21 25 L-9 12 L12 6 L-1 35 L-21 47 L-26 54 L-60 56Z',fresh[0]);
    paint('M-62 51 Q-25 57 -13 43 L1 27 L7 37 Q-8 74 -61 60Z',g(-59,49,-13,64,chrome,fresh[0],fresh[1],fresh[2]));
    line('M-54 57 L-38 59 M-14 30 L-3 16',fresh[0],3.7);
    line('M-6 10 L3 6 M-55 23 L-48 18 M-36 59 L-24 56','#884738',3.3);
    paint('M-62 6 C-65 -33 -7 -53 3 -20 Q6 21 -34 23 L-51 17Z',g(-53,-8,-19,20,'#322134','#812730','#bc4526'));
    global.DockFaces.eyeBall(c,-78,-4,12,16,-.25);
    global.DockFaces.eyeBall(c,-34,-6,25,22,-.33);
    paint('M-92 -23 L-78 -29 L-60 -18 L-15 -47 L0 -30 L-35 -19 L-58 -5 L-78 -13Z',ink);
    paint('M-70 2 L-81 17 L-72 24 L-52 19 L-62 7Z',fresh[0],3.7);
    spot(-72,17,3.8,3.8,ink);spot(-61,15,3.4,3.5,ink);
    paint('M-75 29 Q-38 10 -24 29 L-16 40 Q-12 51 -33 54 L-61 54 L-59 42 L-52 37 L-62 38Z',ink,3.6);
    paint('M-48 46 Q-41 37 -31 46 L-23 42 L-20 49 L-34 51Z','#dd4a4b');
    paint('M-70 29 L-61 26 L-59 35 L-64 36Z M-56 25 L-45 23 L-44 32 L-52 34Z M-39 24 L-30 27 L-32 34 L-39 33Z M-56 51 L-54 42 L-46 43 L-45 51Z M-40 51 L-38 46 L-32 46 L-31 50Z',chrome,1.8);
    paint('M4 -18 L32 -8 L17 23 L0 30 L-8 49 L-14 40 L-6 21Z',g(2,1,16,16,...ash),4.7);
    bolt(c,3,21,5.1,chrome,iron[2]);
    paint('M9 -3 Q22 -29 40 -16 Q59 2 24 18 L14 16Z',g(26,-18,31,16,...fresh),5.4);
    paint('M16 -1 Q31 -20 38 -6 L33 1 L27 1 L22 9 L17 9Z',fresh[3]);
    line('M15 -7 Q23 -17 32 -14',lemon,3.8);
    helmet(c);
    paint('M-89 -16 Q-75 -18 -60 -9 Q-31 -28 -9 -22 Q-21 -10 -55 0 L-70 -4Z',ink);
  }

  function helmet(c){
    const {paint,line,g}=pens(c);
    paint('M-86 -37 Q-84 -111 -15 -116 Q64 -117 78 -61 L81 -35 L105 -25 L85 -14 L42 -13 L15 -23 L-18 -15 L-79 -21Z',g(-48,-98,21,-24,'#ffb747','#ff5327','#e32219','#94132c'),6.2);
    paint('M-79 -48 Q-77 -105 -22 -110 L28 -107 L-8 -98 Q-45 -96 -48 -61Z',g(-65,-78,-8,-102,'#ffc946','#ff971d','#fb5120'));
    paint('M23 -106 Q75 -93 75 -44 L80 -32 L97 -25 L80 -17 L33 -22 L12 -40 L35 -58 Q40 -87 23 -106Z',g(54,-103,57,-36,'#ff6032','#c71a28','#730f2b'));
    paint('M34 -96 Q69 -78 70 -53 L54 -64 L42 -62Z','#f33a22');
    line('M-77 -69 Q-57 -108 -23 -108 M55 -83 L60 -78',chrome,3.8);
    line('M-13 -87 Q-4 -79 0 -62 M42 -71 L56 -59 M57 -62 L66 -56','#a91828',2.4);
    paint('M-41 -105 L-31 -122 Q30 -131 36 -55 L19 -37 L9 -44 Q16 -89 -41 -105Z',g(-22,-112,26,-50,'#f06020','#cf1b21','#700f33'),4.8);
    paint('M-36 -106 L-29 -119 Q17 -124 26 -68 L11 -77 Q-3 -97 -36 -106Z',g(-30,-118,20,-68,'#ffe56e','#fd7b2c','#f34c25'));
    line('M-28 -115 Q-4 -117 7 -102 M35 -100 Q49 -94 58 -83',lemon,4.4);
    paint('M-64 -46 L-6 -54 L40 -47 L76 -47 L80 -30 L42 -26 L-6 -32 L-77 -24Z',ink,4.1);
    paint('M-19 -48 L2 -48 L4 -36 L-14 -36Z M46 -42 L64 -41 L66 -34 L44 -33Z',gold);
    bolt(c,28,-42,11,chrome,iron[2]);
    paint('M-81 -45 Q-37 -56 -17 -53 L21 -27 L15 -18 Q-16 -33 -59 -23 L-99 -9 L-113 -14 Q-107 -31 -81 -45Z',g(-87,-48,-1,-27,'#ffdd61','#ff7a21','#e3241d','#a2172b'),5.6);
    paint('M-110 -14 Q-67 -38 -24 -36 L16 -26 L10 -18 Q-20 -31 -91 -10Z',g(-83,-32,-32,-21,'#b82f22','#5c172a','#281025'),3.8);
    line('M-104 -22 Q-74 -44 -33 -44',lemon,5.5);
    // Flame badge.
    paint('M-79 -39 L-91 -77 L-74 -86 L-66 -99 L-51 -96 L-44 -87 L-25 -85 L-23 -66 L-30 -63 L-28 -46Z',g(-76,-88,-36,-46,chrome,lemon,gold,'#ca592b'),5.3);
    paint('M-73 -45 L-82 -73 L-61 -90 L-34 -73 L-36 -53Z',g(-60,-89,-44,-51,'#832533','#391329','#68132d'));
    paint('M-61 -51 Q-73 -57 -60 -72 L-59 -65 L-51 -80 Q-34 -58 -52 -53Z',g(-60,-78,-52,-53,chrome,lemon,'#ffa324'));
    paint('M-57 -54 Q-62 -59 -54 -66 L-51 -55Z',chrome);
    line('M-85 -76 L-70 -83 L-64 -94 L-55 -92 M-71 -43 L-49 -47',chrome,4.4);
  }

  function jacket(c){
    const {paint,line,g}=pens(c);
    c.save();c.translate(66,-103);c.rotate(-.25);
    paint('M-25 -37 Q-25 -62 -5 -68 Q25 -72 29 -41 L32 20 L19 35 L8 39 L-16 36 L-23 23Z',
      g(-25,13,31,9,lemon,gold,'#f7821b','#8b2437','#d05a27'),5.7);
    paint('M-15 -68 L-12 -81 L13 -81 L16 -67Z',iron[2],4.6);
    paint('M-21 -87 L22 -87 L21 -75 L-20 -75Z',iron[1],4.3);
    bolt(c,2,-80,6,lemon,hide[1]);
    line('M-7 -61 Q-16 -56 -17 -44',lemon,5.7);
    for(const y of [-30,13]){
      c.save();c.translate(0,y);
      paint('M-29 -10 Q-2 -3 32 -11 L34 7 Q0 16 -27 8Z',g(-24,-3,31,-4,...iron,iron[2]),4.8);
      line('M-7 -2 L7 -2',chrome,4.1);
      bolt(c,18,1,5);
      c.restore();
    }
    c.restore();
    paint('M-68 -113 L-65 -146 L-23 -158 L0 -142 Q68 -139 66 -95 L51 -55 L57 -31 L72 13 L62 25 L18 33 L-49 30 L-86 12 L-67 -21 L-65 -60 L-81 -85Z',g(-63,-72,32,-18,...ash),6);
    paint('M-36 -99 L-5 -90 L37 -119 L59 -90 L46 -54 L65 13 L34 27 L-36 20 L-25 -16 L-39 -33 L-19 -47 L-31 -52Z',g(-18,-99,19,-37,ash[1],ash[2],ash[3]));
    paint('M-41 -86 L-28 -86 L-36 -57 L-38 -19 L-44 -7Z M-63 -16 L-33 -12 L-59 10 L-19 7 L-9 -8 L10 -29 L23 -16 L41 -65 L66 8 L36 18 L-59 19Z',ash[3]);
    line('M-69 -73 L-63 -60 L-61 -41 M-73 -8 L-80 4',gold,5.3);
    paint('M-69 -64 L-42 -61 L-44 -34 L-68 -38Z',ash[2],3.8);
    paint('M-69 -65 L-41 -68 L-43 -55 L-54 -49 L-69 -53Z',g(-58,-67,-52,-50,...ash),3.9);
    bolt(c,-55,-54,4);
    paint('M-79 -101 L-90 -119 L-86 -137 L-58 -135 L-31 -123 L5 -149 L35 -139 L44 -120 L2 -100 L-16 -67 L-29 -78 L-36 -94Z',g(-42,-117,-16,-80,ash[3],ash[1],ash[3]),5.2);
    line('M-80 -127 L-60 -119 L-50 -111 M-23 -98 Q-10 -124 10 -127',ash[0],5);
    paint('M-34 -74 Q-7 -144 54 -127 L65 -104 Q17 -111 -12 -63 L-9 -30 L-26 -21Z',g(-28,-90,3,-62,...hide),4.4);
    line('M-28 -70 Q-21 -100 8 -117',hide[0],5.5);
    paint('M-32 -54 L-7 -60 L-1 -36 L-26 -31Z',g(-22,-55,-13,-34,...iron),4.4);
    paint('M-26 -49 L-12 -53 L-9 -41 L-23 -38Z',ink);
    line('M-26 -49 L-14 -52',chrome,3.8);
    paint('M-71 -38 L-21 -29 L47 -40 L55 -19 L-12 -7 L-40 -8 L-72 -18Z',g(-52,-33,31,-21,hide[0],hide[1],hide[2],hide[3]),4.8);
    paint('M-67 -34 L-26 -26 L2 -29 L-11 -18 L-32 -14 L-67 -22Z',hide[0]);
    paint('M-45 -34 L-16 -31 L-14 -8 L-44 -8Z',g(-37,-34,-23,-10,...iron),4.3);
    paint('M-39 -26 L-23 -26 L-22 -17 L-39 -16Z',ink);
    line('M-39 -29 L-28 -29 M-29 -21 L-20 -21',chrome,3.3);
    paint('M-80 -5 Q-11 18 65 -1 L72 17 Q-9 47 -85 14Z',g(-61,8,51,17,chrome,lemon,gold,'#c1641d'),4.7);
    paint('M-78 -1 Q-30 15 15 10 L8 24 Q-31 28 -80 11Z',lemon);
    line('M-74 4 Q-48 13 -25 14',chrome,5.1);
  }

  function reach(c){
    const {paint,line,g}=pens(c);
    paint('M12 -26 Q33 -25 28 1 L19 18 L-8 22 L-32 19 L-52 28 L-95 21 L-104 -11 L-89 -22 L-71 -19 L-48 -24 L-24 -21Z',
      g(-45,-20,-42,21,...ash),5.8);
    line('M-51 -19 L-30 -15 L-5 -21',ash[0],5);
    paint('M-84 -23 L-63 -24 L-66 -5 L-58 24 L-76 25 L-83 9Z',gold,4.7);
    line('M-75 -17 L-74 7 L-69 20',lemon,6);
    paint('M-93 -21 L-111 -19 Q-136 -21 -159 -8 Q-189 5 -173 23 Q-166 26 -154 10 L-143 9 Q-164 34 -156 45 Q-148 55 -138 33 L-128 22 Q-140 45 -128 47 Q-119 53 -103 26 L-91 19 L-79 13Z',g(-137,-17,-127,32,...hide),6.1);
    paint('M-162 9 Q-144 -4 -132 0 L-136 11 L-120 10 L-116 17 L-99 4 L-100 19 L-113 32 L-129 43 L-118 19 L-139 23 L-150 42 L-152 32 L-142 15 L-148 9 L-168 19Z',g(-142,2,-134,36,hide[1],hide[2],hide[3]));
    line('M-151 11 L-138 5 L-124 7 L-117 2 M-133 24 L-124 18 L-118 16 M-104 -15 L-97 15',ink,4.4);
    line('M-171 8 Q-157 -9 -131 -12 M-150 28 L-142 18',hide[0],5.2);
    line('M-152 31 Q-149 20 -143 17 M-127 36 L-119 25 M-112 -8 L-104 -7','#f59c4e',3.4);
    c.globalCompositeOperation='source-atop';c.fillStyle='#2316364c';c.fillRect(-186,-36,225,100);
  }

  function pants(c){
    const {paint,line,wash,g}=pens(c);
    // Rest coordinates correspond directly to the 25 bending strips.
    paint('M-22 8 Q-1 -4 21 9 Q40 29 30 61 L33 84 L24 109 Q32 130 21 156 Q28 174 23 190 L30 222 L26 271 L10 285 L-26 277 L-31 240 L-26 219 Q-32 190 -31 179 L-29 162 Q-46 135 -28 107 L-36 86 L-29 59 L-35 42Z',
      g(-36,139,31,135,ash[0],ash[1],ash[2],ash[3]),5.9);
    paint('M-32 79 L-11 92 L25 83 L0 105 L-27 111Z M-29 147 L19 144 L25 155 L-20 174 L16 177 L-17 185 L-24 181 L21 189 L-17 203Z',ash[3]);
    line('M-24 53 L-30 83 L-22 100 M-28 166 L-23 181 M-22 197 L-19 205',gold,5.6);
    paint('M-39 122 Q-26 93 9 111 Q29 135 7 157 Q-29 173 -39 148Z',g(-22,109,3,155,...iron),5);
    paint('M-35 117 Q-21 104 0 111 Q6 138 -15 150 L-31 145Z',g(-29,109,-14,149,iron[0],iron[1],iron[2]));
    line('M-31 122 L-21 112 L-13 112',chrome,4.5);
    line('M-9 152 Q4 146 6 136',ash[2],4);
    line('M-36 128 Q-38 144 -31 150',gold,4.2);
    bolt(c,4,127,6);
    paint('M-34 223 Q3 232 31 223 L31 247 Q10 259 -31 253Z',g(-31,231,23,245,lemon,gold,'#ad4621'),5.1);
    line('M-24 236 Q-8 241 9 238',lemon,6);
    paint('M-29 254 L28 251 L24 279 L3 286 L-28 278Z',wash(-23,266,16,274,...ash),4.6);
  }

  function tool(c){
    const {paint,line,g}=pens(c);
    // Axis passes through the palm (-99,-28) in blade coordinates.
    paint('M-174 -52 L-164 -58 L-143 -52 L32 -2 L28 20 L-152 -31 L-174 -34Z',
      g(-120,-47,-126,-25,...hide),5.7);
    line('M-157 -51 L-118 -40 M-77 -29 L-20 -13',hide[0],4.7);
    paint('M-175 -56 L-158 -53 L-160 -33 L-174 -33 L-179 -37Z',iron[2],4.8);
    bolt(c,-166,-43,5.4,iron[0],iron[2]);
    paint('M-31 -26 L-11 -24 L6 9 L-14 16 L-33 10 L-22 -8Z',g(-25,-14,-13,14,...iron),4.7);
    line('M-24 -20 L-14 -18 L-11 -10',chrome,4.2);
    paint('M-27 21 L-11 0 Q7 -29 -32 -90 Q3 -88 30 -54 Q53 -29 56 0 L69 25 L63 40 L44 46 L17 43 L11 49 L1 42 L-34 40Z',g(-16,-83,9,24,'#ffba3c','#ff601d','#e02019','#831833'),6);
    paint('M-22 -84 Q7 -69 27 -47 L44 -13 L15 -18 Q-1 -61 -22 -84Z',g(-15,-70,38,-36,'#ffed97','#ff932b','#f44c1f'));
    paint('M-5 -15 L11 -17 L6 -9 L22 -13 L24 -5 L41 -21 L54 2 L62 24 L28 29 L-17 24 L-11 9Z',g(23,-17,35,26,fire[2],fire[3]));
    line('M22 -23 L41 -5 L32 -8 M33 -17 L44 -8 M-13 13 L3 17',fire[0],2.7);
    line('M-16 -75 Q10 -45 15 -26','#9c1a28',2.8);
    paint('M-29 17 Q22 27 57 13 L61 21 L19 35 L-30 30Z','#4a142c');
    paint('M-29 21 Q0 32 31 26 L58 16 L69 25 L67 38 L56 42 L28 46 L19 43 L12 49 L-18 44 L-36 40Z',
      g(-21,51,54,24,iron[1],iron[3],iron[2],iron[1],chrome,iron[2]),4.6);
    paint('M-13 27 L-4 30 L-14 40 L-19 39Z M-1 30 L4 30 L-5 40 L-9 40Z','#ffdfae85');
    line('M-29 37 L-4 42 M24 41 L40 40 L58 36 M-21 -83 Q10 -69 26 -47',chrome,4.4);
    bolt(c,12,4,10,iron[0],iron[2]);
  }

  function arm(c){
    const {paint,line,g}=pens(c);
    paint('M-32 -4 Q-32 -39 3 -38 Q29 -38 46 12 L42 19 L55 31 L54 40 Q77 55 77 77 L70 90 L77 96 L70 121 L33 125 L23 105 L22 88 L11 69 L13 56 L-14 27Z',g(-6,-22,35,89,...ash),6.1);
    paint('M-23 -4 L-8 -22 L9 -23 Q26 -23 38 14 L28 16 L48 40 L40 50 L64 52 L69 69 L40 61 L56 79 L72 77 L67 109 L31 112 L25 86 L34 73 L17 67 L18 51 L-14 19Z',g(11,-13,18,57,ash[1],ash[2],ash[3],ash[2]));
    paint('M-25 -5 L-3 4 L21 -4 L35 23 L4 29 L-17 19Z M18 50 L40 37 L31 57 L55 71 L29 78Z',ash[3]);
    line('M-25 -10 Q-20 -30 -4 -31 M21 52 L33 49 M50 43 Q65 53 68 64',ash[0],5.3);
    line('M-26 -13 Q-23 -26 -12 -30',gold,5.7);
    paint('M-8 21 Q17 22 44 6 L54 24 Q35 40 4 41Z M20 86 Q46 87 73 72 L77 91 Q62 104 25 106Z',g(8,63,59,46,lemon,gold,'#b65228'),5);
    line('M1 29 Q13 32 31 23 M28 95 Q46 96 57 90',lemon,6.6);
    paint('M26 108 L67 97 L81 99 L83 117 L79 128 L36 134 L25 124Z',
      g(27,113,80,113,...ash),5);
    paint('M34 115 L53 119 L80 109 Q93 114 87 141 Q88 177 69 175 L59 170 Q42 177 38 164 Q14 160 23 141 Q7 124 34 115Z',g(39,117,69,169,...hide),6);
    paint('M19 126 L40 118 Q62 126 68 133 L64 144 L46 145 L29 157 L26 136Z',g(31,122,59,149,lemon,hide[0],hide[1]));
    paint('M31 143 L43 137 L67 138 L84 125 L83 148 L77 167 L57 165 L42 159 L29 156Z',g(38,136,68,170,hide[1],hide[2],hide[3]));
    line('M24 142 L38 132 L60 138 Q72 135 68 126 M30 153 L45 144 L54 149 L49 164 M60 164 L65 150 L76 146',ink,4.6);
    line('M22 129 Q34 118 48 124',lemon,4.8);
    line('M33 147 L42 142 M55 155 L58 149 M69 157 L73 151',hide[0],3.3);
    bolt(c,64,110,5.3,iron[0],iron[2]);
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
      put('shoe'+i,-87,-37,132,90,boot,.954,.93);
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
  global.PatrolGear.register('firefighter',{paint,bind,shoe:bootTone,cap:true,steel:iron,width:696});
})(window);
