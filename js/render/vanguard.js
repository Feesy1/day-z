// The correctional column from the overpass. The tank's broken shackles and
// the guard's battered shield reappear on the same road, on opposite sides.
(function(global){
  'use strict';
  const {register,pens,bolt,chain,panel,boot}=global.PatrolGear;
  const ink='#170f20',shadow='#302034',blood='#832536',cream='#fff0c8',sun='#ffb54d';
  const steel=['#fff1c8','#a8a6ac','#605572','#321e3c'];
  const gunmetal=['#d7f0ff','#71a1c9','#364d77','#1c1934'];
  const issue=['#8aaade','#415989','#2e355d','#1b172d'];
  const heavy=['#ffd364','#ff752b','#c73729','#661b35'];
  const zed=['#f8eca9','#bfc776','#75794f','#443342'];
  const patrol=['#f5edbd','#b8c2ac','#688282','#423754'];

  function enamel(c,p,wide){
    const [rim,tone,shade]=p.skin;
    const {paint,line,spot,g}=pens(c);
    // Keep the focus inside the glass while the head recoils.
    paint('M-71 -6 L-47 -15 L-39 19 L-54 31 L-66 24Z M-39 -8 Q-9 -44 31 -21 Q42 0 23 22 Q-7 38 -34 11Z',g(0,-24,2,24,'#362235',blood,'#cb4429'));
    paint('M-25 16 L-7 22 L12 18 L28 6 Q23 28 9 29 L16 34 L2 32 L-4 26 L-21 25Z',shade);
    line('M-8 22 Q16 25 26 9 M17 27 L27 23 M-61 24 L-52 25','#7e2a35',3.3);
    global.DockFaces.eyeBall(c,-59,0,wide?15:13,17,.39);
    global.DockFaces.eyeBall(c,-5,0,wide?28:25,wide?21:19,-.24);
    paint('M-70 -26 L-58 -27 L-38 -14 L-34 -17 Q-12 -40 13 -39 L29 -31 Q23 -24 15 -23 Q3 -15 -25 -1 L-39 1 Q-69 -8 -74 -19Z',ink);
    paint('M-71 -26 L-58 -30 L-38 -17 L-26 -24 L-12 -37 L9 -44 L24 -35 L-1 -33 L-38 -9Z',g(-19,-45,-24,-8,shade,tone,rim));
    line('M-67 -25 L-59 -25 L-40 -13 M-34 -14 L-17 -27 L-3 -33',rim,4.6);
    paint('M-43 0 L-57 19 L-52 27 L-37 23 L-24 24 L-23 18 L-34 2Z',g(-45,3,-34,27,rim,tone,shade),3.8);
    paint('M-42 5 L-52 18 L-43 16 L-37 21 L-34 13Z',rim);
    spot(-46,17,3.8,4.5,ink);spot(-34,16,3.9,4.3,ink);
    line('M-22 20 L-17 26 M-29 8 L-24 14',shade,2.4);
    line('M-32 19 L-29 20',shade,2.4);
  }

  function bite(c,p,wide){
    const {paint,g}=pens(c);
    paint('M-67 28 Q-38 17 -2 22 L19 35 L30 49 L8 57 L-26 72 L-61 66 L-65 48Z',g(-21,25,-25,64,'#201224','#2b0d1f','#62112e'),4.6);
    paint('M-52 60 Q-43 42 -26 52 L-17 49 L-10 55 L-30 65Z','#dd4a4b');
    paint(wide?
      'M-63 35 L-51 30 L-47 44 L-54 49 L-60 45Z M-48 29 L-35 27 L-31 39 L-44 42Z M-31 27 L-17 26 L-13 39 L-27 41Z M-12 26 L0 28 L4 42 L-7 38Z M5 32 L14 37 L15 46 L7 42Z':
      'M-62 32 L-52 29 L-49 39 L-56 43Z M-46 28 L-34 26 L-32 36 L-41 39Z M-27 28 L-18 25 L-14 37 L-25 39Z M-13 27 L-2 28 L0 36 L-9 37Z M1 30 L9 32 L9 39 L2 38Z',g(-28,25,-28,43,'#cc9f74',cream,'#fffada'),2.1);
    enamel(c,p,wide);
  }

  function brow(c,p){
    const {paint,line,g}=pens(c);
    const [rim,tone,shade,dark]=p.skin;
    // A wide, domed skull with a stapled seam across its lit side.
    paint('M-72 -12 C-76 -69 -46 -92 -7 -93 C42 -99 76 -69 73 -18 L58 4 L62 39 L32 70 L-15 58 L-52 40 Q-75 21 -73 7Z',g(-38,-81,20,19,'#ffec92','#d1c57b','#adb269','#685c56','#41293e'),6.1);
    paint('M-67 -27 Q-64 -86 -7 -88 Q27 -88 37 -66 L13 -73 L25 -58 L-5 -64 L-25 -45 L-22 -35 L-47 -40Z',g(-45,-78,0,-55,'#fff5b4',rim,tone));
    paint('M26 -80 Q60 -69 68 -43 L65 -16 L39 1 L35 21 L-2 41 L-9 28 L17 12 L21 -16 L7 -30 L43 -46 L25 -52 L46 -50Z',g(33,-76,38,19,'#a8a069','#686a48','#4b3847'));
    paint('M-56 -34 Q-41 -52 -20 -45 L-13 -50 Q-3 -57 21 -47 L7 -44 Q-25 -47 -32 -28Z',shade);
    line('M-67 -24 Q-52 -42 -37 -39 M-13 -49 Q4 -56 21 -49',rim,3);
    line('M-59 -50 L-56 -52 M-52 -56 L-51 -58 M33 -43 L38 -39 M49 -36 L46 -33','#8c6250',3.4);
    paint('M41 -29 L62 -33 L58 -18 L44 -5 L32 17 L44 20 L51 13 L58 32 L38 49 L24 45 L32 29 L16 29 L15 21 L27 11 L24 3Z',dark);
    line('M-67 -28 Q-61 -68 -31 -79',sun,6.4);
    line('M-65 -37 Q-61 -53 -52 -61',cream,4.1);
    paint('M-28 -88 L-15 -77 L-22 -67 L-9 -51 L-23 -60 L-29 -69 L-23 -74Z',g(-24,-86,-16,-53,'#863941',blood,'#b67a46'));
    line('M-33 -75 L-15 -81 M-31 -61 L-15 -66',dark,7.3);
    line('M-32 -76 L-16 -82 M-31 -62 L-15 -67',cream,2.8);
    paint('M44 0 Q54 -34 75 -22 Q93 -7 73 11 Q65 15 58 26 Q43 36 38 18Z',g(61,-23,58,27,rim,tone,shade,dark),5.4);
    paint('M48 4 Q57 -15 66 -14 L71 -9 L65 -5 L58 -6 L58 0 L64 3 L57 13 L45 20 L45 11 L53 6Z',dark,2.5);
    line('M50 -3 Q59 -23 71 -17',rim,4.1);
    bite(c,p,true);
  }

  function jaw(c,p){
    const {paint,line,g}=pens(c);
    const [rim,tone,shade,dark]=p.skin;
    const tank=p.heavy;
    c.translate(-p.chin[0],-p.chin[1]);
    paint('M-68 50 L-59 48 L-38 53 L-17 50 L-6 55 L22 32 L34 30 L43 46 L10 77 L-29 85 L-62 76Z',blood,4.3);
    paint(tank?'M-64 56 L-68 42 L-59 44 L-55 54Z M-55 59 L-54 48 L-45 44 L-43 55Z M-40 56 L-37 46 L-27 46 L-25 55Z M-23 55 L-22 48 L-11 43 L-9 55Z M-6 54 L-4 47 L5 42 L9 47 L2 55Z M9 49 L10 40 L18 35 L23 42Z':
      'M-60 55 L-58 44 L-53 46 L-50 52Z M-44 57 L-44 41 L-34 44 L-34 53Z M-29 50 L-28 43 L-22 39 L-19 50Z M-11 51 L-10 38 L-4 38 L-2 48Z M4 46 L7 33 L13 34 L15 41Z',cream,2.1);
    paint(tank?'M-69 56 L-56 52 L-34 55 L-15 52 L-2 54 L13 42 L23 29 L36 26 Q51 56 20 69 Q0 99 -46 94 Q-68 88 -73 68Z':
      'M-66 58 L-47 51 L-36 54 L-11 50 L9 42 L22 26 L32 22 L36 37 Q12 76 -29 82 L-58 77Z',g(-53,49,-7,94,rim,tone,shade,dark),5.8);
    paint('M-65 61 Q-49 57 -23 59 L-2 58 L21 43 Q4 63 -23 68 L-60 73Z',g(-61,60,-6,66,cream,rim,tone));
    line('M-65 62 L-60 72 L-55 74',sun,5.2);
    if(tank){
      paint('M-60 76 Q-38 87 -11 73 L-14 78 L4 68 L19 65 Q-8 98 -44 89Z',dark);
      line('M-49 74 L-39 75 M-33 74 L-27 73 M-5 67 L4 61',shade,2.6);
      line('M-44 63 L-28 62 M4 55 L12 51',rim,3.8);
      paint('M27 33 L34 31 L39 49 L31 62 L-12 79 L10 65Z',shade);
    }else{
      paint('M-53 75 L-23 72 L4 57 L10 58 L29 37 L24 49 L-12 72 L-36 78Z',shade);
    }
  }

  function vest(c,p){
    const {paint,line,spot,g}=pens(c);
    const [rim,tone,shade]=p.strip;
    paint('M-67 -192 L-28 -193 L17 -162 L58 -147 L58 -107 L-26 -80 L-86 -118Z',g(-24,-184,-12,-132,p.skin[3],p.skin[2],p.skin[1]),5.9);
    paint('M-63 -173 L-27 -140 L-29 -127 L-47 -135 L-37 -115 L-72 -126Z M-14 -142 L17 -153 L-7 -128 L8 -126 L-16 -104Z',p.skin[3]);
    paint('M-104 -105 L-93 -142 L-75 -156 L-64 -143 L-40 -131 L-32 -114 L-16 -127 L-9 -125 L11 -149 L38 -165 L60 -142 L73 -106 L68 -72 L60 -56 L61 -21 L69 -6 L43 -1 L29 -7 L19 5 L-1 -4 L-9 5 L-26 -5 L-37 7 L-53 -5 L-74 -1 L-79 -39 L-91 -49 L-91 -69 L-108 -87Z',
      g(-39,-149,21,-21,rim,tone,shade,heavy[3]),6);
    paint('M-101 -100 Q-91 -139 -77 -132 L-62 -126 L-44 -99 L-50 -86 L-42 -82 L-81 -78 L-91 -82 L-94 -94Z',g(-83,-123,-78,-74,rim,tone,shade),4.3);
    paint('M-40 -92 Q-18 -120 13 -124 L33 -103 L28 -72 L21 -82 L4 -79 L-8 -73 L-28 -76Z',g(-20,-118,2,-69,rim,tone,shade),4.9);
    paint('M-89 -78 L-67 -64 L-34 -71 L-14 -64 L8 -68 L-7 -57 L-41 -50 L-36 -58 L-51 -54 L-79 -54Z M12 -48 L36 -68 L28 -45 L41 -56 L44 -41 L33 -29 L17 -26 L25 -12 L-7 -24 L6 -29Z',heavy[3]);
    line('M-96 -110 Q-84 -125 -65 -113 M-39 -92 L-22 -105 L-4 -109 M-64 -38 L-56 -33',rim,5.4);
    paint('M39 -80 L45 -116 L37 -136 L38 -164 L70 -151 L81 -130 L73 -83 L51 -71Z',shadow,4.7);
    // Crossed chains, broken links and a lock in front of the V collar.
    line('M-92 -76 L38 -22 M-84 -23 L28 -147',ink,24);
    chain(c,-88,-72,40,-20,21,...steel);
    chain(c,-84,-21,28,-147,21,...steel);
    paint('M-49 -71 L-27 -74 L-12 -53 L-23 -34 L-48 -34 L-57 -54Z',
      g(-43,-69,-25,-38,steel[0],steel[1],steel[2],ink),5);
    bolt(c,-35,-55,9.3,cream,'#d9762a');
    spot(-35,-55,3.8,4,ink);line('M-35 -53 L-36 -46',ink,5.3);
    paint('M-76 -140 L-68 -153 L-49 -143 L-31 -123 L-11 -144 L4 -153 L-23 -116 L-30 -105 L-48 -125 L-48 -121Z',g(-37,-149,-39,-112,rim,tone,shade,heavy[3]),4.7);
    line('M-66 -148 L-51 -139 L-41 -126',sun,4.5);
  }

  function visor(c,p){
    const {paint,line,g}=pens(c);
    // The glass sits in front of the active jaw.
    paint('M-68 -43 L26 -61 L67 -49 L79 -7 L77 20 L96 55 L72 52 L46 40 L32 71 L14 57 L-41 42 L-67 24Z',g(-37,-39,-12,43,...p.skin),5.6);
    paint('M-66 -24 L27 -34 L16 -7 L8 19 L-63 34Z',p.skin[0]);
    bite(c,p,false);
    paint('M-76 -34 Q-74 -93 -20 -103 Q51 -117 75 -57 L82 -9 L77 12 L98 57 L81 58 L51 46 L33 26 L35 -41Z',g(-19,-102,28,-19,gunmetal[1],issue[1],issue[2],issue[3]),6.1);
    paint('M-69 -52 Q-59 -95 -15 -98 Q21 -100 45 -79 L23 -85 L39 -71 Q8 -87 -16 -68 L-18 -55Z',g(-52,-87,23,-59,'#ffdea6',gunmetal[1],issue[1]));
    paint('M4 -99 Q60 -95 70 -53 L76 -9 L72 11 L91 52 L58 41 L46 17 L45 -18 L23 -61 L44 -61Z',g(15,-103,57,-19,issue[1],issue[2],issue[3]));
    line('M-12 -89 Q18 -82 27 -57 M53 -75 L62 -61 M70 21 L78 36',issue[3],3.7);
    line('M-6 -90 Q18 -82 25 -63 M33 -70 L45 -65 M50 -65 L56 -62','#839fce',2.4);
    line('M-70 -55 Q-53 -100 -11 -99 L5 -99',sun,6.6);
    line('M-66 -63 Q-60 -78 -43 -87',cream,4.2);
    paint('M28 -41 L44 -53 Q66 -54 77 -31 L81 -8 L73 10 L51 24 L33 17 L29 1Z',g(47,-51,72,8,...gunmetal),4.6);
    line('M36 -36 L47 -46 L57 -45 L64 -39 M65 9 L73 2 L75 -13',gunmetal[1],4.3);
    bolt(c,59,1,7.4);bolt(c,47,9,4.6);
    paint('M-84 -32 L-75 -48 Q-26 -55 18 -50 L51 -45 L59 -36 L54 -24 L11 -30 Q-25 -36 -83 -23Z',g(-19,-51,-20,-25,issue[2],issue[3],'#171426'),5.6);
    line('M-76 -42 Q-22 -53 22 -44',gunmetal[1],4.7);
    for(const [x,y] of [[-71,-35],[-38,-40],[-6,-40],[21,-37]])bolt(c,x,y,4.1);
    bolt(c,48,-29,9.2);
    paint('M-53 -64 Q-46 -86 -30 -87 Q-13 -84 -20 -59 L-28 -52 L-49 -53Z',g(-46,-80,-23,-57,cream,'#ffca44','#f08420'),4.4);
    paint('M-34 -81 L-46 -69 L-38 -68 L-41 -56 L-27 -72 L-34 -72Z',ink);
  }

  function glass(c){
    const {paint,line,g}=pens(c);
    paint('M-79 -23 Q-36 -35 10 -29 L44 -24 L43 1 L29 41 L-2 61 L-52 67 L-72 60 L-84 39 L-85 0Z',
      g(-77,-7,36,13,'#6acce539','#acfafa06','#8dcff90d','#528ee037'),4.4,ink);
    paint('M-81 19 L-76 -16 L-48 -23Z M0 50 L14 30 L24 8 L36 -3 L27 30 L20 40Z','#b7fdff8a');
    paint('M-56 -22 L-39 -25 L-78 24 L-79 9Z M-30 -25 L-24 -26 L-62 22 L-68 26Z M29 -17 L39 -21 L12 33 L3 38Z','#e7ffff52');
    line('M-67 -19 L-47 -22 M29 10 L32 -2','#fffbcd',3.4);
    line('M-82 24 L-81 1 L-76 -18 L-55 -23 M21 44 L-5 59 L-49 64 M34 20 L39 1','#afdeef',4.4);
  }

  function uniform(c,p){
    const {paint,line,g}=pens(c);
    // Stiff upper collar, padded waist and a band of exposed retroreflector.
    const [rim,tone,shade]=p.cloth;
    paint('M-66 -168 L-24 -184 L22 -158 L39 -107 L-26 -80 L-51 -89 L-75 -126Z',shade,5.7);
    paint('M-82 -104 L-72 -135 L-43 -124 L-16 -138 L13 -167 L53 -153 L68 -101 L54 -56 L61 -32 L49 -14 L11 -1 L-43 -10 L-53 -4 L-66 -13 L-75 -36 L-69 -52 L-89 -65Z',
      g(-32,-144,36,-8,tone,shade,ink),6.1);
    paint('M-81 -129 L-49 -117 L-13 -121 L11 -142 L25 -145 L7 -108 L-34 -80 L-68 -90Z',
      g(-35,-121,-30,-90,tone,shade,ink),5);
    line('M-77 -121 L-51 -111 L-21 -114 L-10 -119 M-42 -81 L-21 -84 L7 -102',rim,4.4);
    paint('M-81 -106 L-44 -95 L-13 -99 L4 -105 L10 -64 L-37 -45 L-75 -53 L-86 -68Z',
      g(-53,-107,-31,-54,gunmetal[1],gunmetal[2],gunmetal[3]),5);
    paint('M-81 -90 L-49 -81 L-12 -85 L6 -91 L5 -78 L-24 -68 L-45 -67 L-79 -73Z',sun,3.8);
    line('M-53 -77 L-47 -76 L-13 -80',cream,4.1);
    for(let i=0;i<3;i++){
      const n=-66+i*29;
      c.save();c.translate(n,-29+Math.sin(i*2.7)*3);c.rotate(-.08*i);
      paint('M-15 -28 L9 -30 L14 -9 L10 12 L-12 15 L-17 1Z',g(-6,-22,5,11,tone,shade,ink),4.5);
      paint('M-16 -29 L11 -30 L14 -20 L6 -11 L-7 -9 L-16 -14Z',g(-11,-29,0,-8,rim,tone,shade),4.1);
      line('M-11 -24 L6 -26',rim,3.9);
      bolt(c,0,-15,4);
      c.restore();
    }
    line('M29 -145 L45 -127 L50 -96 M17 -26 L45 -35',tone,5.4);
  }

  function waist(c,p){
    const {paint,line,g}=pens(c);
    const [top,side,shade,dark]=p.cloth;
    paint('M-52 -14 L-32 -30 L18 -26 L48 -14 L50 11 L30 25 L-9 20 L-25 29 L-49 14Z',
      g(-29,-22,27,17,top,side,shade,dark),5.9);
    paint('M-56 -19 L-22 -16 L4 -16 L45 -27 L50 -10 L24 -1 L-22 4 L-53 -3Z',shadow,4.5);
    paint('M-40 -21 L-12 -20 L-12 0 L-42 2Z',g(-34,-19,-25,0,...p.steel),4.3);
    line('M-35 -14 L-19 -15 L-18 -6 L-36 -5',ink,4.2);
    line('M-37 -16 L-25 -17',top,4.1);
  }

  function shield(c,worn=0){
    // Identical silhouette in both states. Damage is visible through a
    // broken sight glass and two through-holes at the reflective stripe.
    const {paint,line,g,spot}=pens(c);
    paint('M-54 -85 L-43 -96 L27 -106 L52 -99 L59 -90 L60 75 L43 97 L-28 107 L-50 99 L-58 91Z',g(-56,-51,58,25,...gunmetal),5.7);
    paint('M-52 -83 L-42 -93 L24 -103 L37 -95 L41 86 L27 96 L-39 103 L-53 93Z',
      g(-46,-22,35,3,gunmetal[1],gunmetal[2],gunmetal[3]),4.3);
    paint('M-44 -78 L-36 -85 L16 -93 L27 -86 L28 77 L21 87 L-36 94 L-46 85Z',
      g(-43,-79,19,88,issue[1],issue[2],issue[3]),3.5);
    paint('M-41 -28 L25 -36 L23 -14 L-34 -5 L-22 -10 L-41 -8Z',g(-24,-36,-20,-9,issue[3],issue[1]));
    paint('M-43 31 L-24 23 L25 26 L21 34 L-28 30 L-42 41Z M-42 56 L-20 46 L-33 56 L-42 70Z',issue[3]);
    line('M-37 -17 L-13 -24 M-26 -16 L-1 -24 M-37 81 L-21 74 M6 70 L15 65 M14 76 L22 72','#5b7094',2.6);
    paint('M37 -95 L52 -96 L57 -84 L54 73 L41 91 L35 79Z',gunmetal[3],4.6);
    line('M-51 -76 L-43 -91 L20 -101 M-51 -62 L-53 -19 M-51 29 L-53 84',sun,5.8);
    line('M-48 -84 L-42 -91 L-17 -95',cream,4.1);
    line('M42 -84 L45 -73 L45 -21 M46 26 L46 69',issue[1],5);
    paint('M-47 -74 L24 -84 L32 -77 L30 -38 L-44 -30 L-49 -37Z',g(-42,-74,24,-33,gunmetal[0],gunmetal[1],gunmetal[2],gunmetal[1]),5.3);
    paint('M-39 -66 L22 -74 L21 -46 L-38 -41Z',
      g(-21,-71,-18,-41,ink,gunmetal[2],gunmetal[1]),4.8);
    paint('M-35 -56 L-23 -66 L-10 -67 L-29 -44 L-35 -45Z M-18 -44 L1 -67 L12 -70 L-10 -45Z','#b7dae773');
    line('M-31 -44 L5 -48 L17 -51',cream,3.8);
    for(const [x,y] of [[-45,-34],[-49,85],[29,-91],[32,-45],[32,-4],[33,80]])bolt(c,x,y,4.6);
    paint('M-55 14 L-25 2 L27 7 L37 5 L39 22 L29 23 L-26 18 L-54 31Z',
      g(-54,18,40,9,'#ff9348','#ffca58','#e99b3a','#9a4f30'),3.7);
    paint('M39 4 L56 -2 L55 15 L39 21Z','#a04f38',3.3);
    paint('M-27 36 L-7 29 L15 32 L12 55 L-8 71 L-24 59Z',g(-20,34,8,66,gunmetal[1],issue[1],issue[2]),4.7);
    paint('M-6 34 L-18 50 L-9 49 L-12 64 L4 43 L-7 45Z',g(-18,41,3,58,cream,'#ffc635','#ed7421'));
    line('M-45 16 L-26 8 L0 11',cream,4);
    if(worn){
      line('M-39 -62 L-17 -56 L-25 -42 L-7 -27 L-17 8 L2 31 L-4 55 L23 85 M-15 -56 L-8 -68 L9 -80 M-12 -31 L18 -15 L31 -34',ink,5);
      line('M-38 -61 L-21 -54 L-28 -43 M-11 -22 L-22 8 L-9 22 M-8 58 L17 84',gunmetal[1],3.7);
      for(const [x,y,r] of [[-17,-55,8],[9,-11,11],[-22,16,8],[-1,51,9]]){
        spot(x+1,y+2,r+2,r+2,gunmetal[1]);
        spot(x,y,r+1,r+1,ink);
      }
    }
  }
  let loose;
  function looseShield(){
    if(!loose){
      loose=document.createElement('canvas');loose.width=128;loose.height=220;
      const c=loose.getContext('2d');c.translate(64,110);
      shield(c,2);
    }
    return loose;
  }

  function leg(c,p,near){
    const t=p.cloth;
    const {paint,line,g}=pens(c);
    panel(c,t,
      'M-30 -6 L-18 -24 L11 -27 Q37 -21 28 18 L35 35 L23 52 Q30 71 3 79 L-24 68 L-28 46 L-38 40 L-31 34 L-33 18Z',
      'M-27 4 L-8 9 L8 0 L1 7 L12 18 L-2 17 L3 23 L-21 25Z',
      'M-31 27 L-7 32 L9 26 L1 34 L13 41 L-4 40 L-3 49 L-17 44 L-21 37Z',
      'M-26 8 L-16 12 M-30 31 L-19 35 M-25 46 L-18 50');
    line('M-27 0 L-28 27 L-32 37',sun,5.6);
    if(near){
      paint('M-3 -6 L26 -13 L32 -8 L34 24 L16 36 L-2 35 L-9 31Z',g(0,-7,18,37,...t),4.4);
      paint('M-6 -5 L30 -13 L35 2 L21 13 L-5 10Z',g(-2,-5,9,15,t[0],t[1],t[2]),4.2);
      line('M-2 0 L21 -6',t[0],4.1);
      bolt(c,15,4,4.4);
    }
    if(!p.heavy)return;
    paint('M-31 39 L-16 42 L3 51 L26 41 L34 46 L25 57 L30 71 L17 61 L8 76 L-3 66 L-21 74 L-18 63 L-32 58Z',t[2],4.9);
    line('M-21 45 L-7 53 L-16 62',t[0],4.3);
  }

  function shin(c,p){
    const {paint,line,g}=pens(c);
    const colors=p.heavy?p.skin:p.cloth;
    panel(c,colors,
      'M-24 -6 Q-12 -28 11 -16 Q34 -2 19 38 L19 68 L-16 69 L-19 42 L-29 17Z',
      'M-19 5 L-4 -9 L8 2 L1 22 L12 31 L-4 31 L-11 20 L-17 20Z',
      'M-21 16 L-7 28 L-13 31 L3 40 L-15 42Z',
      'M-23 13 L-18 21 M10 2 L13 16 L10 23');
    paint('M-25 30 L-8 37 L25 27 L30 32 L22 48 L27 58 L-14 68 L-23 63 L-21 53 L-29 46Z',
      g(-21,32,28,45,...p.shoe),5.1);
    line('M-23 36 L-2 43 L16 39',p.shoe[0],4.1);
    if(p.heavy){
      line('M-16 -3 Q-4 -19 11 -9 M-20 4 L-19 8',colors[0],3.6);
      line('M-6 28 L5 23 M0 31 L10 25',colors[3],3);
      bolt(c,9,46,5.1,cream,'#9b6150');
    }else{
      paint('M-32 -11 L-24 -19 L-4 -26 L15 -14 L13 7 L3 26 L-14 31 L-28 18Z',
        g(-19,-18,2,24,...gunmetal),5.1);
      paint('M-29 -6 L-23 -14 L-5 -19 L4 -9 L-1 17 L-13 20 L-24 11Z',g(-21,-13,-5,19,gunmetal[1],gunmetal[2],gunmetal[3]),3.9);
      line('M-25 -5 L-17 -12 L-8 -14',gunmetal[0],4.1);
      bolt(c,4,-9,4.4);
    }
  }

  function fist(c,p,near){
    // Local Y runs from elbow to wrist. The palm faces the shield or
    // wraps around a piece of concrete.
    const {paint,line,g}=pens(c);
    const [rim,tone,shade,dark]=p.heavy?p.skin:issue;
    // Leave room for the rear wrist to roll under full body weight.
    if(p.heavy&&!near)c.scale(.88,.94);
    paint('M-29 1 Q-26 -21 3 -20 Q29 -18 33 7 L28 22 L29 45 L16 60 L-19 57 L-26 41 L-32 31Z',
      g(-33,23,29,17,dark,shade,tone,rim),5.8);
    paint('M-18 17 L-7 -4 L6 -9 L22 4 L17 2 L23 14 L12 33 L3 28 L0 37 L-4 18 L-11 24Z',
      g(11,-5,-9,34,rim,tone,shade));
    line('M-21 -2 L-9 -12 M14 -8 L24 1 L27 14',rim,4.6);
    if(p.heavy){
      paint('M-32 31 L-7 36 L11 29 L20 19 L30 23 L37 41 L21 59 L5 66 L-21 60 L-30 51Z',
        g(-28,32,28,48,...steel),5.1);
      paint('M16 -8 Q35 5 21 15 L14 20 L19 9Z',rim);
      line('M-12 9 L-7 15 L0 17 M-12 18 L-4 22',shade,2.5);
      line('M-26 39 L-13 48 L3 49 L30 33',ink,4.7);
      line('M-27 35 L-14 40 M12 35 L24 25',cream,4.2);
      bolt(c,16,46,6.1,cream,'#b07048');bolt(c,-19,44,5.1);
    }else{
      paint('M-31 4 L-8 9 L19 -3 L32 4 L26 24 L28 42 L11 56 L-19 56 L-28 43Z',
        g(-27,31,34,11,ink,gunmetal[2],gunmetal[1],gunmetal[2]),5.1);
      line('M-21 16 L-7 20 L23 8 M-20 27 L-5 31 L24 19 M-16 41 L-1 44 L17 32',ink,5.7);
      line('M-5 17 L18 9 M1 26 L21 17 M-6 39 L7 35',gunmetal[0],3.7);
      bolt(c,-18,47,5.1);
    }
    const colors=p.heavy?p.skin:gunmetal;
    // Foreshortened fingers curling back under the thumb.
    paint('M-28 52 Q-4 37 25 48 Q43 64 34 85 L19 97 L-9 98 L-30 90 L-37 65Z',
      g(-6,43,9,92,...colors),5.7);
    paint('M-31 67 L-29 58 L-14 51 L-2 48 L7 53 L19 52 L27 59 L25 64 L13 61 L8 64 L-2 60 L-14 64 L-19 60Z',rim);
    for(let i=0;i<4;i++){
      c.save();c.translate(-24+i*16,72+Math.abs(i-2)*1.5);c.rotate(-.08+i*.065);
      paint('M-10 -3 Q-4 -14 7 -6 Q13 1 9 14 Q-1 28 -10 14Z',g(-1,-6,-2,19,tone,shade,dark),4.1);
      line('M-5 -2 L0 -5 L5 -3',rim,3.8);c.restore();
    }
    if(near){
      paint('M-39 66 Q-40 41 -18 42 L-10 48 L-7 58 L4 62 L-1 76 L-13 77 L-21 72 L-28 78Z',
        g(-33,48,-18,78,rim,tone,shade,dark),5.4);
      line('M-32 59 L-25 51 L-16 51',rim,4.8);
      line('M-21 57 L-19 63 L-10 67',dark,4.4);
    }
  }

  function arm(c,p,near){
    const {paint,line,g}=pens(c);
    const [x,y]=p.elbows[+near];
    const [rim,tone,shade,dark]=p.heavy?p.skin:p.cloth;
    c.rotate(Math.atan2(y,x));c.scale(Math.hypot(x,y)/80,(near?1:-1)*(p.heavy?1.24:.83));
    paint('M-35 -7 Q-36 -30 -13 -37 Q11 -44 30 -28 L47 -28 L63 -19 L84 -20 L96 -8 L93 14 L76 25 L50 25 Q32 35 13 28 L-8 34 L-20 25Z',
      g(24,-36,27,34,rim,tone,shade,dark),5.7);
    if(p.heavy){
      paint('M16 3 Q42 -37 63 -16 L79 -13 L72 3 L57 13 L36 16 L24 9Z',
        g(34,-17,44,19,rim,tone,shade),4.2);
      paint('M15 5 L26 15 L39 19 L47 15 L65 16 L43 29 L39 25 L23 27 L8 21Z',shade);
      line('M29 -9 L40 -16 L51 -16',rim,4.3);
      paint('M-38 -9 Q-31 -47 9 -43 L19 -42 L32 -28 L45 -19 L26 -20 L29 -6 L15 -10 L19 9 L10 7 L14 25 L5 23 L2 36 L-22 31 L-36 13Z',
        g(-25,-36,-12,28,...heavy),5.6);
      line('M-32 -19 Q-23 -37 -1 -37',heavy[0],5.4);
      paint('M-27 -12 Q-24 -29 -7 -30 Q9 -33 25 -24 L6 -27 L15 -17 L-5 -24Z',heavy[0]);
      paint('M-31 6 L-24 -3 L-26 5 L-5 -8 L-18 17 L3 9 L-1 30 L-18 26Z','#832032');
      line('M-18 -18 L-11 -22 M-6 -24 L2 -24',cream,3.5);
      line('M-20 20 L-11 12 L-5 -4',heavy[2],5.1);
    }else{
      line('M32 -8 L41 4 L36 19 M49 -15 L59 -11 L66 -17 M52 18 L67 6',dark,4.9);
      paint('M-33 -12 Q-33 -40 -2 -42 Q35 -43 37 -8 Q36 26 2 33 L-24 19Z',
        g(-28,-26,24,16,...gunmetal),5.8);
      paint('M-27 -13 L-18 -28 L-4 -34 L20 -29 L29 -17 L10 14 L-4 23 L-18 14Z',
        g(-8,-33,0,9,gunmetal[1],gunmetal[2],gunmetal[3]),4.3);
      line('M-28 -18 L-19 -30 L-1 -37 M0 -22 L12 -20 L17 -14',rim,4.4);
      bolt(c,21,-24,5.1);bolt(c,-13,15,4.6);
      paint('M39 -22 L51 -25 L55 -10 L50 22 L36 27 L41 3Z',
        g(33,-20,51,12,'#ffd265','#cb723a','#562932'),4.4);
    }
  }

  const {sin,cos,min,max,PI}=Math;
  const mix=(a,b,u)=>a+(b-a)*u;
  function ease(t){
    t=max(0,min(1,t));
    return t*t*(3-2*t);
  }
  function phase(t,start,end){return ease((t-start)/(end-start));}
  // Local to the animation. All timing comes from the actual enemy state,
  // so hit stop, interruptions, a dash and a reduced frame rate agree.
  function action(rig,z,o,time,w,move,breath,wind,reach,follow,hit){
    const v={x:0,y:0,a:0,neck:0,shrug:0,open:0,weight:0,move,w,breath,wind,reach,follow};
    if(rig.guard){
      v.cover=o.hasArmor!==false&&z?.hasShield!==false&&!z?.shieldLost;
      v.dented=(z?.armor??280)<.53*(z?.maxArmor||280);
      if(v.cover){
        const rushing=z?.shieldBashRush>0;
        const load=z?.shieldBashWindup>0?phase(.48-z.shieldBashWindup,0,.4):
          rushing?1-phase(.42-z.shieldBashRush,0,.15):0;
        const drive=rushing?phase(.42-z.shieldBashRush,0,.12)*phase(z.shieldBashRush,0,.09):0;
        const pushed=z?._bashAt!=null?phase(time-z._bashAt,-.03,.024)*phase(time-z._bashAt,.19,.04):0;
        const exposed=z?.exposedTimer>0?ease(z.exposedTimer/.2)*ease((1.7-z.exposedTimer)/.24):0;
        v.x=3*load-6.1*drive+2.25*pushed-2.7*reach;
        v.y=6.9*load+3.1*drive+3.6*pushed+6*exposed;
        v.a=-.11*load-.255*drive+.12*pushed-.09*exposed;
        v.neck=.09*load+.22*drive-.09*pushed-.085*exposed;
        v.shrug=2*load+2.25*drive;
        v.tilt=-.066+.025*move*sin(w)+.16*load-.18*drive+.23*pushed+.18*hit-.164*reach+.9*exposed;
        v.drive=drive;v.load=load;v.give=pushed+hit;v.open=exposed;
      }else if(z?._shieldAt!=null){
        const freed=time-z._shieldAt;
        const recoil=phase(freed,-.042,.05)*phase(freed,.36,.065);
        v.broken=phase(freed,.3,.001);
        v.a=.146*recoil;v.neck=-.147*recoil;v.x=4.26*recoil;
      }
    }else{
      const cast=z?.castSlab;
      const rock=z?.rockWindup>0;
      const toss=time-max(z?.slabRelease??-Infinity,z?._rockAt??-Infinity);
      const slam=z?.slamWindup>0,release=z?._slamAt!=null?time-z._slamAt:Infinity;
      if(cast||rock||(toss>=0&&toss<.32)){
        const u=cast?min(1,cast.age/cast.span):rock?1-z.rockWindup/.52:1;
        const pull=phase(u,0,.17);
        const lift=phase(u,.16,.68),fling=phase(u,.714,1);
        const settle=cast||rock?0:phase(toss,0,.32);
        const k=1-settle;
        v.lift=lift;v.fling=fling;v.cast=true;v.carry=!!cast;v.rock=rock;
        v.weight=k*pull;
        v.x=k*(-8.4*pull+13*lift-13*fling);
        v.y=k*(20*pull-23*lift+4*fling);
        v.a=k*(-.62*pull+.895*lift-.515*fling);
        v.neck=k*(.28*pull-.485*lift+.37*fling);
        v.shrug=k*(2.5*pull-9.15*lift+3.45*fling);
        v.finish=cast||rock?0:phase(toss,0,.135);
      }else if(slam||release>=0&&release<.345){
        const u=slam?1-z.slamWindup/.48:1;
        const charge=phase(u,.02,.56),drop=phase(u,.58,1);
        const k=slam?1:phase(release,.345,.051);
        v.slam=true;v.drop=drop;v.weight=k*charge;
        v.x=k*(4.7*charge-14*drop);
        v.y=k*(-3*charge+27*drop);
        v.a=k*(.18*charge-.855*drop);
        v.neck=k*(-.27*charge+.54*drop);
        v.shrug=k*(-5*charge+16.8*drop);
      }else{
        v.x=2.7*wind-5.8*reach;
        v.y=2.8*wind+2*reach;
        v.a=.086*wind-.057*reach;
        v.neck=.055*reach;
      }
    }
    return v;
  }

  function joint(v,front,arm,bend){
    const {w,move,wind,reach,breath}=v;
    let a=arm,b=bend;
    if(!v.cover){
      a+=(front?.226:-.54)*(1-.9*move)*(1-wind)*(1-reach);
      b+=(front?.14:-.045)*move;
      a+=(front?-.5:.48)*wind+(front?.17:-.68)*reach;
    }
    if(v.cover&&front){
      // The hidden knuckles stay inside the shield grip even when the
      // shoulder buckles. Elbow flex carries the plate into the chest.
      a=1.29+.062*move*sin(w-.4)+.034*breath-.16*v.load+.31*v.drive-.15*v.give-.35*v.open+.19*reach;
      b=.23+.56*v.load+.13*v.drive+.42*v.give-.22*v.open+.125*reach;
    }else if(v.broken&&front){
      a=mix(a,1.31+.26*sin(v.broken*PI),v.broken);
      b=mix(b,.39,v.broken);
    }else if(v.cast){
      // Sweep below the waist, then out behind the shoulder. The slab
      // clears the crown before the forearm accelerates into the throw.
      const k=v.weight;
      const upper=front?.82-2.95*v.lift-1.42*v.fling-.6*v.finish:-.68+.86*v.lift-.44*v.fling;
      const lower=front?.53-3.13*v.lift-.79*v.fling-1.05*v.finish:-.56+1.50*v.lift-.63*v.fling;
      a=mix(a,upper+(front&&v.finish>0?2*PI:0),k);
      b=mix(b,lower-upper,k);
    }else if(v.slam){
      const k=v.weight,u=v.drop;
      a=mix(a,front?3.53-2.52*u:1.55-2.24*u,k);
      b=mix(b,front?-.31-.08*u:.066-.21*u,k);
    }
    return [a,b];
  }

  // Brace on the actual crown of the rear fist. The heavy torso squats
  // below full arm extension before a ground pound or a slab pickup.
  function stop(rig,arm,bend,ay){
    const [x,y]=rig.elbows[0],edge=rig.pieces.fore0.edge;
    const floor=r=>ay+x*sin(r)+y*cos(r)+global.InkBinding.support(edge,r+bend);
    if(floor(arm)<=0)return arm;
    let lo=arm,hi=arm+.22;
    while(hi<arm+1.85&&floor(hi)>0)hi+=.22;
    for(let i=0;i<9;i++){
      const m=(lo+hi)*.5;
      if(floor(m)>0)lo=m;
      else hi=m;
    }
    return hi;
  }
  function equip(rig,v,z,nodes,scale){
    const fore=nodes.find(p=>p[0]==='fore1');
    if(!fore)return;
    const c=cos(fore[3]),s=sin(fore[3]);
    const ux=rig.hand[0]-rig.elbows[1][0],uy=rig.hand[1]-rig.elbows[1][1];
    const x=fore[1]+ux*c-uy*s,y=fore[2]+ux*s+uy*c;
    if(v.cover){
      const r=v.tilt;
      const ax=x-14*cos(r)+3*sin(r),ay=y-14*sin(r)-3*cos(r);
      nodes.push([v.dented?'scored':'shield',ax,ay,r]);
      nodes.shield=[ax,ay,r];
    }
    if(v.rock)nodes.stone=[x-3,y-5];
    if(v.carry&&z?.castSlab){
      const a=z.castSlab;
      a.handX=z.x-(z.facing||a.dir)*(x-4)*scale;
      a.handY=z.y-(z.jumpZ||0)+(y-7)*scale;
    }
    nodes.knuckles=[x,y];
  }

  function* paint(put,p){
    const t=p.heavy;
    put('head',-98,-119,205,202,t?brow:visor);
    put('jaw',-117,-21,150,99,jaw);
    if(!t){
      put('glass',-93,-37,145,111,glass);
      // A scuffed face, then a perforated face. Both share one collision
      // volume, the second is also the loose projectile after a break.
      put('shield',-64,-110,128,222,c=>shield(c,0));
      put('scored',-64,-110,128,222,c=>shield(c,2));
    }
    yield;
    put('coat',-119,-204,218,228,t?vest:uniform,t?1.16:1,t?1.065:1);
    put('waist',-67,-36,131,75,waist);
    for(let i=0;i<2;i++){
      const side=!!i;
      put('sleeve'+i,-115,-62,224,174,c=>arm(c,p,side));
      const [x,y]=p.elbows[i];
      const dx=side?p.grasp[0]-x:t?-73:-61,dy=side?p.grasp[1]-y:8;
      put('fore'+i,-117,-61,186,178,c=>{
        c.rotate(Math.atan2(-dx,dy));c.scale((side?1:.92)*(t?1.19:.73),Math.hypot(dx,dy)/70);
        fist(c,p,side);
      });
      put('thigh'+i,-48,-32,94,122,c=>leg(c,p,side),t?1.22:.9,p.upper/64);
      put('shin'+i,-41,-34,86,114,shin,t?1.25:.92,p.lower/61);
      yield;
    }
    put('shoe1',-85,-37,131,87,boot,t?1.23:.96);
    return {guard:!t,brute:t};
  }

  register('riot',{
    paint,width:732,home:[19,-137],eye:[-68,-172],hip:3.47,drop:1.75,stride:121,cheek:-1.355,
    shoulders:[[-66,-99],[29,-111]],elbows:[[-52,36],[40,50]],grasp:[48,126],chin:[24,32],
    upper:59,lower:56,skin:patrol,cloth:issue,steel:gunmetal,cap:true,
    shoe:['#9fa0a8','#585367','#2b2538','#15111c'],capacity:16
  });
  register('tank',{
    paint,heavy:true,width:616,home:[16,-157],eye:[-70,-205],hip:6.5,drop:2.5,stride:115,cheek:-1.596,
    shoulders:[[-86,-119],[54,-133]],elbows:[[-68,54],[66,62]],grasp:[70,141],chin:[31,37],
    upper:69,lower:66,skin:zed,cloth:['#8e98a5','#546071','#383545','#1e1627'],steel,
    strip:heavy,shoe:['#dfc494','#97583a','#6a3835','#2a1c2a'],cap:true
  });
  global.Vanguard={looseShield,action,joint,equip,stop};
})(window);
