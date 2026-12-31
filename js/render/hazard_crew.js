// The respirator, resonance and fork are all attached to the bone being
// animated. The same sockets locate player-facing warnings in the FX pass.
(function(global){
  'use strict';
  const {register,pens,unit,bolt,chain,boot}=global.PatrolGear;
  const {eyeBall}=global.DockFaces;
  const ink='#170f20',shadow='#30203c',blood='#83253c',cream='#fff0c8',warm='#ffb54d',gold='#ffe072';
  const lime='#bcfe43',sea='#55f1fb';
  const steel=['#fff2cd','#8795af','#4b4c71','#251729'];
  const tin=['#afdfde','#557da0','#363961','#191932'];
  const oil=['#d79460','#814457','#4a2240','#201432'];
  const canvas=['#fff5cd','#ebd9bd','#9e96b8','#473e63'];
  const yellow=['#ffef87','#ffb82a','#da5a26','#762338'];
  const denim=['#94ccee','#507ac2','#354d8a','#211d49'];
  const cotton=['#ffb867','#e74e32','#a0293e','#4b1935'];
  const gloves=['#9fb5bd','#635b7a','#3e3455','#1b1630'];
  const ash=['#dffff4','#abd5d8','#777dab','#30274b'];
  const field=['#f5e1ab','#c4b575','#7b6e5d','#493552'];

  function lens(c,x,y,s,r){
    const {paint,line,spot,g}=pens(c);
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,1);
    spot(0,0,36,37,ink);
    spot(0,-1,31,31,g(-19,-24,19,24,'#ffecaf','#779aba','#364773','#192235','#8aaabc'));
    spot(0,0,25.9,26.9,ink);
    spot(0,0,22.2,22.6,g(-11,-22,5,21,'#192835','#237747','#9dea20','#d2f857'));
    spot(-4,-1,18.3,19.5,g(2,-19,-4,20,'#4ab72f','#bdff39','#f6fe9b'));
    spot(-8,-1,11,15,'#edff92');
    spot(-9,0,4.3,7.8,'#172420');
    spot(-11,-3,1.3,1.7,'#f1ffff');
    line('M-16 13 Q2 30 18 10','#f0ffa8',2.4);
    paint('M-17 -8 Q-9 -21 7 -18 Q-2 -15 -10 -8Z M6 4 L17 -7 L17 -2 L10 7Z',cream);
    line('M-31 -6 Q-25 -33 2 -31',gold,4.4);
    c.restore();
  }

  function hood(c){
    const {paint,line,g}=pens(c);
    // Cloth hood folds over the carrier and around the rigid rubber mask.
    paint('M-79 -18 Q-77 -96 -3 -96 C69 -99 97 -48 84 -12 L92 2 L82 23 Q86 42 94 56 L72 58 L57 78 L42 66 L29 82 L1 67 L-39 61 L-81 9Z',g(-56,-83,59,46,'#fff688','#ffba24','#f87918','#a52730'),6.1);
    paint('M-12 -89 C51 -99 96 -53 76 -19 L82 1 L70 19 L86 50 L62 61 L46 53 L62 39 L32 6 L52 -8 Q59 -66 -12 -89Z',g(41,-86,65,56,'#ffa51c','#dd461c','#752338'));
    paint('M4 -75 Q49 -62 62 -22 Q47 -36 32 -39 L40 -31 L1 -55Z','#ffba2e');
    line('M13 -87 Q42 -83 60 -65 M82 1 L74 16 M86 49 L75 44',warm,3.5);
    line('M44 -47 Q58 -39 65 -25 M72 23 L64 32 L76 32','#8a2834',3.3);
    paint('M-75 -35 Q-58 -98 13 -92 L37 -85 Q-18 -86 -21 -67 L-55 -50Z',gold);
    paint('M-64 -53 Q-45 -85 -6 -90 L-29 -80 L-45 -66Z',cream);
    paint('M-75 -22 Q-50 -81 -7 -61 Q34 -52 63 -4 L50 39 L62 55 L26 74 L1 63 L-65 47Z',g(-37,-66,40,36,'#363859','#3e2f45','#181629','#110d1f'),5.6);
    paint('M-56 -33 L-16 -62 L11 -50 L50 -7 L38 32 L18 40 L-55 13Z',g(-22,-59,18,-2,'#8485a0','#413951','#2b2339'));
    paint('M-68 -38 L-46 -54 L-11 -62 L15 -46 L-8 -49 L-35 -51Z',tin[1]);
    paint('M18 5 Q42 -15 66 -21 L73 -7 L31 16Z',g(52,-21,56,-4,tin[0],tin[1],tin[3]),4.6);
    bolt(c,54,-7,7.3,steel[0],tin[1]);
    paint('M-47 4 Q-27 4 -14 14 L12 33 L-36 45 L-63 28Z',tin[2],5);
    lens(c,-60,-5,.68,.18);
    lens(c,0,-6,1,-.28);
    paint('M34 28 L63 11 L68 27 L60 42 L36 48 L26 43Z',g(47,20,61,45,tin[0],tin[1],tin[2]),5.4);
    paint('M46 28 L56 24 L55 31 L33 40Z',tin[3]);
  }

  function filter(c,p){
    const {paint,line,spot,g}=pens(c);
    c.translate(-p.chin[0],-p.chin[1]);
    paint('M-69 29 L-42 16 L-12 15 L12 30 L27 30 L19 60 L-8 76 L-47 82 L-74 66Z',shadow,5.8);
    paint('M-66 37 L-34 25 L-9 24 L7 40 L10 57 L2 68 L-28 79 L-56 78Z',g(-2,24,6,71,'#a8c8d7','#556f95','#302747','#162034'),4.6);
    for(let i=0;i<3;i++)line('M'+(-37+i*12)+' 29q24 12 13 40',ink,5.3);
    spot(-53,53,31,31,ink);
    spot(-53,53,26,26,g(-56,25,-49,78,'#f5cb91','#6f95bf','#2d3856','#7c8aa4'));
    spot(-53,53,21,21,ink);
    for(let i=0;i<3;i++)line('M-67 '+(47+i*9)+'l26 -5',i===1?lime:tin[1],4.3);
    line('M-75 41 Q-67 28 -55 27',gold,4.6);
    paint('M-62 64 L-49 57 L-43 59 L-31 54 L-30 68 Q-21 85 -34 88 L-38 77 L-42 69 L-44 86 Q-46 97 -54 93 L-55 87 L-53 72 L-61 71Z',g(-55,65,-35,83,'#d7f63b','#70cc1d','#237924'),3.3,'#25392b');
    line('M-46 66 L-49 73 L-50 85 M-36 64 L-32 73','#efffa6',3.7);
  }

  function leak(c,x,y,u){
    const {paint,spot}=pens(c);
    c.save();c.translate(x,y);c.scale(u,u);
    paint('M-28 4 L-11 -7 L-10 -14 L4 -8 L15 -14 L13 -5 L32 -2 L13 3 L10 12 L-1 9 L-14 16Z',ink);
    paint('M-12 5 L12 -5 L7 20 Q0 32 -2 17 L-3 10 L-9 14Z',lime,3.2,'#32672e');
    spot(0,5,4,3.5,cream);
    c.restore();
  }
  function chemical(c){
    const {paint,line,g}=pens(c);
    // Air bottle bolted to a frame, then rubberized canvas over its rig.
    paint('M20 -141 Q52 -168 81 -143 L90 -118 L92 -48 L83 -31 L50 -29 L36 -44Z',g(47,-91,93,-96,...tin),6.3);
    paint('M47 -150 L72 -146 L81 -128 L74 -118 L55 -133Z','#6eeacb');
    paint('M59 -135 L62 -49 L44 -41 L40 -139Z',tin[2]);
    paint('M63 -132 L72 -132 L78 -77 L68 -62Z',tin[0]);
    paint('M52 -111 L91 -114 L94 -97 L58 -94Z M52 -66 L93 -71 L94 -53 L54 -51Z',tin[2],4.5);
    paint('M-90 -112 L-63 -145 L-17 -151 L33 -128 L60 -86 L53 -56 L61 -36 L48 -30 L39 1 L-49 -7 L-62 -14Z',g(-63,-111,3,7,'#ffb62b','#ffea75','#f58513','#af3224'),6.6);
    paint('M-55 -130 L-12 -144 L31 -126 L57 -81 L47 -54 L57 -40 L41 -30 L35 -5 L22 -6 L15 -26 L-37 -29 L-10 -42 L-30 -57Z',g(-12,-134,6,-14,'#792142','#bd3122','#ef7c17','#882432'));
    paint('M6 -99 Q32 -86 37 -55 L7 -48 L26 -63 Q6 -60 -10 -74 L12 -71Z','#761e33');
    line('M-57 -53 L-36 -45 L-50 -46 M0 -37 L22 -47','#ab3b27',3.3);
    paint('M-89 -108 L-72 -128 L-59 -116 L-69 -94 L-50 -29 L-61 -24Z',gold);
    paint('M-63 -130 L-36 -145 L22 -135 L7 -110 L-31 -84Z',yellow[3],5.4);
    paint('M-28 -99 L-10 -88 L-15 -66 L-11 -20 L-25 -12 L-32 -68Z',tin[2],4.4);
    line('M-24 -83 L-18 -29',tin[0],3.7);
    paint('M-64 -35 L-30 -29 L9 -33 L50 -48 L58 -35 L1 -17 L-60 -19Z',g(-53,-27,52,-34,'#fffaca','#ffda50','#b75224'),4.2);
    leak(c,-46,-57,.7);
    leak(c,15,-26,.6);
  }

  function wail(c){
    const {paint,line,spot,g}=pens(c);
    // Locks flow away from the mouth, with the brightest contour at the ear.
    paint('M-65 -28 Q-24 -85 37 -59 L72 -16 L56 12 L57 47 L42 54 L38 68 L26 58 L14 77 L-54 70 L-68 5Z',g(-61,-21,28,58,...ash),6.5);
    paint('M-60 -36 L-37 -49 L10 -40 L26 -25 L53 -37 L64 -12 L47 15 L52 40 L31 45 L12 31 L26 7 L10 8 L-15 19 L-43 -17 L-62 -6Z',g(-17,-31,10,37,'#52668e','#5275ae','#2b2949'));
    // Sweep the tufts away from the face. A continuous dark root follows
    // the brow, so the white silhouette holds up against the pale sky.
    paint('M-73 -14 Q-92 -26 -92 -43 L-66 -46 L-78 -74 Q-58 -73 -51 -64 Q-61 -84 -52 -103 Q-42 -90 -27 -89 L-26 -108 Q-7 -103 0 -95 Q18 -115 48 -115 L36 -99 Q60 -111 83 -103 L68 -89 Q97 -90 113 -74 L90 -66 Q112 -59 121 -39 L86 -42 Q106 -27 111 -11 L80 -14 L93 2 L58 12 L42 -4 L25 -35 L7 -48 L-11 -25 L-27 -41 L-64 -19Z',g(-11,-95,33,1,'#e1fff5','#a0d4ef','#65649b','#2d1f45'),6.3);
    paint('M-69 -20 L-87 -40 L-63 -44 L-73 -71 L-45 -59 L-51 -94 L-25 -80 L-22 -103 L1 -90 Q18 -107 41 -111 L22 -87 Q37 -98 72 -101 L52 -85 L89 -83 L57 -74 Q93 -72 110 -46 L69 -56 L89 -35 Q57 -57 39 -56 L50 -39 Q18 -62 5 -56 L-9 -34 L-27 -51Z',g(-53,-87,65,-42,'#fffebe','#eeffff','#acebed','#7ab7d9'));
    paint('M-74 -34 L-84 -39 L-60 -46 L-68 -65 L-42 -55 L-49 -86 L-24 -73 L-22 -100 L-2 -86 Q9 -101 35 -108 L12 -80 L54 -93 L23 -71 Q-4 -80 -20 -65 L-19 -58 L-33 -68Z','#ffffea');
    paint('M-69 -27 L-88 -41 L-61 -43 L-72 -70 L-49 -60 L-51 -93 L-39 -68 L-44 -52 L-64 -60 L-51 -39Z',gold);
    line('M-14 -36 Q13 -75 53 -66 M57 -31 L72 -17 L62 -21 M-75 -25 L-57 -29','#44345f',3.3);
    line('M47 -86 L73 -92 M84 -70 L96 -73 M-18 -89 L-16 -84',cream,3.8);
    paint('M28 0 C56 -43 88 -18 69 11 Q54 31 33 21 L43 9Z',g(54,-21,53,24,'#fff1c1','#afe1ed','#646188','#373158'),5.5);
    paint('M37 9 Q50 -16 63 -11 Q70 -8 63 1 Q55 -1 49 6 L51 12 L41 17Z',ash[3]);
    line('M37 3 Q46 -16 57 -16',cream,3.1);
    paint('M-56 32 Q-26 14 16 24 L21 54 L-14 85 L-46 71Z',g(-22,25,-20,73,'#130d22','#192645','#10365d'),5.9);
    paint('M-45 63 Q-28 37 -9 51 Q1 47 7 38 Q2 59 -39 72Z','#2267a3');
    spot(-23,56,16,16,g(-20,42,-20,71,'#154073','#33d6ea','#2b587c'));
    spot(-25,55,9,11,sea);spot(-28,53,4,7,'#eaffff');
    paint('M-52 34 L-41 31 L-44 44Z M-34 29 L-24 26 L-29 40Z M-5 24 L8 25 L2 38Z',cream,2.1);
    paint('M-45 12 L-36 6 L-19 18 L14 0 Q10 26 -6 21 L-20 23 L-39 17Z',ash[0]);
    paint('M-72 -11 Q-57 -22 -39 -16 L4 -36 Q30 -40 23 -6 Q16 10 -7 18 L-30 13 L-46 22 L-65 19Z',ash[3]);
    eyeBall(c,-59,3,14,16,.20,'#31c8ff','#bbffff',-.23,'#1461b1');
    eyeBall(c,-4,-1,24,18,-.43,'#31c8ff','#bbffff',-.32,'#1461b1');
    paint('M-74 -17 Q-53 -21 -38 -7 Q-17 -23 14 -34 L19 -27 Q-13 -6 -32 0 L-41 -1 L-71 -11Z',ink,3.3);
    paint('M-41 10 L-44 20 L-51 21Z M-37 12 L-30 18 L-35 20Z',ink,2.2);
    line('M-17 19 L-3 16 L-10 33 M25 4 L16 16 L23 30',sea,4);
  }
  function lip(c,p){
    const {paint,line,g}=pens(c);
    c.translate(-p.chin[0],-p.chin[1]);
    paint('M-51 63 L-39 61 L-22 64 L-5 56 L11 45 L18 26 L31 22 L39 34 L32 57 L7 79 L-16 95 L-42 97 L-53 83Z','#1b2956',4.7);
    paint('M-48 61 L-42 57 L-36 69 L-45 72Z M-31 58 L-25 66 L-32 74 L-36 69Z M-9 65 L-8 52 L-3 61Z M3 55 L4 44 L11 50Z',ash[0],2.7);
    paint('M-53 71 L-35 74 Q0 67 22 31 L30 19 L41 15 Q50 60 -27 94 Q-53 109 -55 85Z',g(-36,67,0,96,cream,ash[0],ash[1],ash[2],ash[3]),6.3);
    paint('M-52 75 L-41 77 L-47 91 L-49 93Z',gold);
    paint('M-34 88 Q10 67 37 26 L36 46 L7 70Z',ash[2]);
    line('M-36 80 Q-13 80 7 61',sea,5);
  }
  function captive(c){
    const {paint,line,g}=pens(c);
    // The broken restraint has two metal keepers and one loose end.
    paint('M-83 -140 L-45 -152 L-21 -146 L1 -119 L-2 -68 L-59 -73 L-78 -108Z',ash[2],5.3);
    paint('M-43 -99 L-23 -116 L-12 -84 L-27 -71Z',ash[3]);
    paint('M-86 -104 L-55 -125 L-38 -90 L-7 -113 L-11 -133 L15 -135 Q48 -126 40 -72 L58 -11 L48 -15 L59 18 L33 13 L25 31 L17 10 L14 29 L-13 9 L-35 26 L-39 6 L-70 15 L-58 -12 L-85 -4 L-74 -41Z',g(-68,-81,7,9,'#ffecbf','#fff0d6','#b2979c','#68476c'),6.2);
    paint('M-64 -112 L-39 -87 L-14 -111 L-12 -130 L7 -132 L1 -94 L-23 -60 L-34 -73Z',canvas[0]);
    paint('M-73 -42 L-37 -28 L-13 -54 L6 -113 L33 -86 L52 -15 L40 -19 L52 12 L26 -2 L29 17 L5 3 L-1 -13 L-27 8 L-19 -16 L-57 8 L-52 -18Z',g(-23,-75,23,2,'#ac8f98','#9795ae','#545070'));
    paint('M-7 -27 Q10 -45 8 -64 L23 -72 L26 -39 L10 -25 L10 -8 L-11 0Z','#564468');
    line('M-62 -34 Q-50 -26 -29 -30 M-19 -87 L-13 -98 M-50 -10 L-37 -16','#8b656d',3);
    line('M-70 -38 L-59 -32 M-52 -23 L-57 -9',cream,3.7);
    paint('M-86 -96 L-75 -106 L-75 -75 L-63 -44 L-71 -33Z',gold);
    for(const y of [-81,-45]){
      c.save();c.translate(-28,y);c.rotate(-.08);
      paint('M-41 -8 L-4 -3 L51 -8 L54 5 L-7 12 L-39 6Z',g(-31,0,34,11,'#cc784d','#994749','#4c2332','#7c3f4d'),4.4);
      paint('M-11 -7 L8 -8 L13 9 L-9 12Z',g(-5,-7,7,11,...steel),4.2);
      line('M-8 -5 L6 -6',cream,3.7);c.restore();
    }
  }
  function clasp(c){
    const {paint}=pens(c);
    paint('M-3 -5 L8 -7 L12 23 L5 49 L10 68 L-6 71 L-7 46 L2 21Z','#9b5748',4.4);
    paint('M-9 60 L6 56 L11 70 L-4 76Z',steel[1],4.6);
    paint('M-6 62 L4 59 L1 66 L-5 69Z',gold);
  }
  function raider(c){
    const {paint,line,g}=pens(c);
    paint('M-62 -14 Q-52 -67 -9 -55 Q35 -60 52 -18 L61 10 L43 33 Q41 57 20 69 L-13 57 L-42 34 L-59 30Z',g(-50,-22,27,56,...field),6.1);
    paint('M12 -42 L51 -21 L47 25 L32 42 L11 48 L19 24 L16 15 L31 -4 L-8 -22 L-55 -15 L-56 -34Z',g(6,-26,21,41,'#38243a','#665c52','#41404a'));
    paint('M34 1 C54 -29 87 -10 66 16 Q58 27 44 26 L35 16Z',g(56,-14,62,26,...field),5.4);
    paint('M41 8 Q57 -11 63 0 L54 2 L48 15Z',shadow,3.8);
    line('M43 0 Q55 -14 65 -9',gold,3.6);
    paint('M-58 -21 Q-37 -13 -24 -15 Q20 -41 22 -2 Q25 16 -4 23 L-19 14 L-47 20 L-58 20Z','#552435');
    paint('M-44 23 L-9 17 L3 21 L16 14 L20 20 L3 25 L-12 25 L-19 34Z',field[0]);
    line('M12 19 Q24 17 26 1 M13 30 L27 23 M-57 24 L-52 29','#90423a',3.4);
    eyeBall(c,-54,5,12,15,.07,'#ffb439','#ffea87',-.36);
    eyeBall(c,-5,2,22,17,-.23,'#ffb439','#ffea87',-.32);
    paint('M-56 -9 L-40 -9 L-20 -2 L-9 -18 L18 -24 L11 -17 L-11 -7 L-22 4 L-38 0Z',ink,3.9);
    paint('M-39 4 L-27 19 L-40 23 L-48 18Z',field[0],3.7);
    paint('M-39 11L-40 19L-45 17Z M-35 12L-30 17L-34 18Z',ink);
    paint('M-55 33 Q-20 21 18 26 L23 42 L-18 65 L-50 54Z',g(-21,31,-13,56,'#1c1122','#3b112b','#9e2940'),5.7);
    paint('M-51 33 L-41 31 L-37 41 L-49 42Z M-34 29 L-21 27 L-20 37 L-31 38Z M0 26 L11 26 L10 33 L5 34Z',cream,2.8);
    // Two-tone trucker cap and a single broken check above the bill.
    paint('M-68 -38 C-63 -123 64 -132 74 -44 L70 -5 L39 -8 L23 -25Z',g(23,-98,50,-7,'#ffb341','#df3f2a','#7f1e32'),6.3);
    paint('M-9 -97 Q51 -101 69 -47 L61 -21 L19 -32 L8 -62Z',g(41,-96,33,-29,'#fd6343','#b32930','#601c37'));
    paint('M-65 -43 Q-56 -104 -8 -104 Q21 -99 35 -66 L13 -25Z',g(-45,-91,9,-35,'#ffea9b','#ffc450','#dc6926','#9a3724'),4.6);
    paint('M-60 -55 Q-51 -94 -11 -100 L-2 -94 L-31 -81 L-49 -54Z',gold);
    paint('M-47 -62 L-35 -77 L-12 -72 L-16 -56 L-30 -53Z',g(-36,-74,-22,-55,'#ff6633','#c33336','#7d1a2e'),3.3);
    line('M-37 -69 L-29 -64 L-21 -69 M24 -93 Q42 -83 47 -72',gold,3.4);
    line('M12 -51 Q8 -83 -16 -95 M55 -40 L63 -32','#80212b',2.4);
    line('M32 -65 L48 -53 L54 -68 M34 -52 L46 -44 L55 -53','#451d36',4.6);
    paint('M-110 -22 Q-88 -64 -10 -43 L44 -21 Q7 -27 -36 -16 Q-81 -9 -110 -22Z','#46203a',5.9);
    paint('M-105 -23 Q-76 -55 0 -35 Q-18 -24 -54 -26 L-72 -20Z',g(-96,-35,-16,-24,'#ffb13e','#ee4930','#9f2341'));
    paint('M-105 -21 Q-79 -50 -25 -42 L-61 -38Z',gold);
  }
  function teeth(c,p){
    const {paint,g}=pens(c);
    c.translate(-p.chin[0],-p.chin[1]);
    paint('M-56 54 L-45 54 L-15 48 L-4 46 L17 29 L29 29 L27 48 L-9 71 L-51 73Z',blood,3.6);
    paint('M-54 60 L-52 46 L-45 45 L-40 56Z M-32 58 L-33 47 L-21 44 L-16 51Z M-9 54 L-7 41 L3 38 L3 47Z',cream,3.4);
    paint('M-60 55 Q-12 58 16 32 L36 17 L37 42 Q19 69 -39 78 Q-59 79 -60 64Z',g(-45,46,3,83,...field),5.7);
    paint('M-54 60 Q-28 61 -6 54 L-46 69 L-54 69Z',gold);
    paint('M-38 74 Q11 62 32 30 L31 43 Q4 70 -38 74Z',field[2]);
  }
  function farmer(c){
    const {paint,line,g}=pens(c);
    // Faded plaid, bib and a chain scavenged from a gate.
    paint('M-65 -143 L-37 -161 L-9 -144 L16 -134 L-8 -86 L-45 -88 L-69 -122Z',field[2],5.6);
    paint('M-84 -111 L-56 -121 L-38 -99 L-17 -117 L-12 -136 Q45 -153 49 -89 L26 -39 L38 -22 L35 4 L-53 -10 L-74 -34Z',g(-58,-124,24,-51,...cotton),5.7);
    paint('M-60 -118 L-40 -96 L-17 -114 L-16 -86 L24 -66 L20 -23 L-50 -43Z',cotton[2]);
    line('M-17 -124 L-8 -40 M5 -124 L18 -41 M-53 -106 L-39 -50 M-75 -81 L6 -92 M-66 -62 L22 -72',cotton[3],5.4);
    line('M-40 -92 L-29 -62 M-64 -72 L-16 -78',cotton[0],4.4);
    paint('M-68 -126 L-54 -124 L-57 -63 L-19 -58 L-28 -125 L-16 -136 L-3 -69 L36 -44 L44 -2 L-53 -14 L-70 -36Z',g(-61,-87,-7,-13,...denim),5.5);
    paint('M-56 -57 L-12 -47 L-27 -43 L31 -29 L36 -12 L-38 -24Z',denim[2]);
    paint('M-63 -116 L-60 -116 L-61 -72 L-68 -68Z',gold);
    paint('M-55 -49 L-14 -48 L-10 -25 L-43 -22 L-56 -29Z',g(-38,-51,-25,-23,...denim),4.4);
    line('M-53 -41 L-32 -36 L-14 -41 M-25 -104 L-19 -67',denim[0],2.7);
    bolt(c,-60,-56,6);bolt(c,-12,-55,5.6);
    chain(c,-63,-30,23,-7,14,steel[0],steel[1],steel[2]);
  }
  function fork(c){
    const {paint,line,spot,wash}=pens(c);
    // Grip at zero. Blades point left, so the charge can line up with a
    // target without swinging the whole torso or altering the hitbox.
    paint('M-122 -8 L60 -7 L69 -3 L69 5 L60 8 L-127 8Z',
      wash(0,-8,0,9,'#ffb873','#c77647','#7f3834','#442032'),5.4);
    line('M-100 -4 L-48 -3 L-26 -5 M16 -4 L57 -3',cream,1.9);
    paint('M-118 -13 L-88 -10 L-86 10 L-119 13 L-133 4Z',wash(-107,-14,-107,11,...steel),4.6);
    line('M-103 -10 L-104 10 M-97 -10 L-96 9',ink,2.4);
    bolt(c,-112,-2,3.8);
    paint('M-125 -8 L-126 -18 L-134 -24 L-176 -24 L-187 -26 L-179 -30 L-135 -33 L-120 -29 L-112 -16 L-109 13 L-118 29 L-131 34 L-178 31 L-187 26 L-177 22 L-132 23 L-125 17Z',
      wash(-156,-33,-158,31,...steel),5.7);
    paint('M-121 -4 L-175 -5 L-193 0 L-174 6 L-119 5Z',
      wash(-145,-6,-145,6,...steel),3.2);
    line('M-177 -28 L-132 -29 L-126 -26 M-180 -1 L-134 -1 M-172 26 L-142 27 M-118 14 L-123 25',cream,2.1);
    paint('M-166 -32 L-159 -28 L-163 -23 L-162 -11 L-166 -10 L-169 -24 L-175 -26Z M-156 -5 L-147 -2 L-149 4 L-159 6Z M-160 24 L-143 22 L-156 30Z',blood);
    // A band of dark glove over the handle anchors it to the leading palm.
    for(let i=0;i<3;i++){
      const n=-10+i*8;
      c.save();c.translate(n,0);c.rotate(-.08+i*.1);
      paint('M-5 -7 L-3 -10 L3 -9 L5 -6 L5 7 L1 12 L-5 10Z',wash(-2,-9,4,8,...field),3.1);
      line('M-3 -5 L2 -6',cream,1.65);c.restore();
    }
    spot(-169,0,1.5,2.4,blood);
  }


  function sleeve(c,p,i){
    const {paint,line,g}=pens(c);
    const [rim,tone,shade]=p.strip;
    const [x,y]=p.elbows[i];
    c.rotate(Math.atan2(y,x));c.scale(Math.hypot(x,y)/63,i?1:-.89);
    paint('M-28 3 Q-19 -37 18 -25 L43 -21 Q74 -33 77 3 Q78 24 43 19 Q6 41 -24 19Z',g(9,-27,17,28,rim,tone,tone,shade,p.strip[3]),6.1);
    paint('M-23 5 L-3 9 L-12 -1 L-2 2 L23 4 L18 -6 L33 -1 L68 7 L72 13 L28 15 L32 22 L12 25 L-22 15Z',g(11,1,19,22,shade,p.strip[3]));
    paint('M-24 1 Q-14 -26 18 -23 L42 -18 L10 -14 L-8 -13Z',rim);
    paint('M-23 -1 Q-11 -20 -1 -20 L-17 -3 L-20 7Z',gold);
    if(p.gas){
      paint('M12 -27 L31 -24 L35 21 L17 27Z',tin[2],4.2);
      paint('M18 -21 L24 -20 L28 15 L22 18Z',lime);
      if(i)leak(c,44,-5,.56);
    }else if(p.farmer){
      line('M-8 -13 L-5 17 M11 -21 L15 19 M-16 -6 L38 -8 M-19 9 L48 6',cotton[3],5.4);
      line('M2 -16 L4 17 M-15 1 L29 -1',rim,3);
      paint('M40 -18 L62 -21 L72 -13 L74 10 L62 18 L36 14Z',g(54,-18,57,15,...field),4.7);
      paint('M48 -15 L66 -14 L63 -6 L48 -8Z',field[0]);
    }else{
      paint('M40 -21 L51 -9 L60 -21 L66 -5 L71 -10 L67 20 L60 16 L53 24 L49 14 L42 17 L48 6Z',shade,3.7);
      paint('M-9 -18 L-1 -16 L5 2 L-11 -1Z',blood);
    }
  }
  function fore(c,p,i){
    if(i){
      const [x,y]=p.elbows[i],dx=p.grasp[0]-x,dy=p.grasp[1]-y;
      const ratio=Math.hypot(dx,dy)/Math.hypot(13.59,55.44);
      c.rotate(Math.atan2(dy,dx)-Math.atan2(55.44,13.59));c.scale(ratio,ratio);
    }
    const {paint,line,g}=pens(c);
    global.DockSuit.forearm(c,p.voice?1:0,p,!!i);
    if(!i)return;
    if(p.gas){
      paint('M-23 6 Q-21 -23 10 -16 Q23 -11 17 11 L23 15 L13 32 L-4 39 L-16 36 L-23 23 L-19 18Z',g(15,-9,-18,18,'#ffed97','#ffba18','#942035'),5.4);
      paint('M-18 4 L-8 -6 L-9 21 L17 13 L11 31 L-10 34 L-17 20Z',yellow[2]);
      paint('M-16 32 L13 25 L17 34 L5 41 L-9 43Z',tin[2],4.3);
      line('M-11 38 L9 32',lime,3.6);
      line('M7 -12 L14 -9 L16 3',gold,5.5);
    }else if(p.voice){
      paint('M-20 1 L-4 -19 L15 -11 L23 3 L16 17 L20 28 L8 33 L12 23 L-1 24 L-12 37 L-19 31 L-13 22 L-22 8Z',g(7,-14,-13,28,...canvas),5.6);
      paint('M-17 4 L-10 -2 L-14 11 L0 9 L6 24 L-2 19 L-13 33 L-12 20Z',canvas[2]);
      line('M-1 -12 L12 -6 L14 1',cream,4.2);
    }
  }

  function trousers(c,p){
    c.save();c.scale(1,1.08);global.DockSuit.thigh(c,0,p,true);c.restore();
    const {paint}=pens(c);
    if(p.gas){
      paint('M7 3 L24 13 L23 32 L6 40 L-6 34 L-9 12Z',tin[2],4.5);
      paint('M-4 14 L4 9 L15 15 L4 21Z',lime);
    }else if(p.farmer){
      paint('M-6 -7 L22 -6 L25 18 L17 28 L-5 24 L-8 13Z',denim[2],4.2);
      paint('M-4 -9 L24 -5 L21 5 L9 8 L-6 2Z',denim[1],3.9);
      bolt(c,12,2,4.3,cream,'#b1915c');
    }else if(p.voice){
      paint('M-25 23 L-5 28 L28 19 L24 35 L27 45 L22 73 L14 63 L7 77 L-1 64 L-13 70 L-16 62 L-26 68 L-24 45Z',canvas[2],5.3);
      paint('M-22 36 L-9 29 L18 26 L6 33 L-3 48 L-21 54Z',canvas[1]);
    }
  }
  function shin(c,p){
    const {paint,g}=pens(c);
    if(p.voice){
      paint('M-13 -6 L6 -9 L15 6 L21 18 L14 22 L12 33 L7 40 L8 64 L-12 69 L-13 53 L-16 31 L-21 20 L-17 15Z',g(-17,5,12,16,...ash),4.8);
      paint('M-14 6 L-5 2 L4 21 L-4 25 L-3 41 L-10 33Z',ash[0]);
      paint('M-19 48 L12 41 L17 62 L-7 67 L-19 62Z',canvas[1],4.4);
      return;
    }
    global.DockSuit.shin(c,0,p,true);
    const tone=p.gas?tin:oil;
    paint('M-23 -7 Q-14 -27 5 -15 Q19 -9 10 11 Q-1 24 -24 15 L-30 5Z',g(-16,-19,7,13,...tone),5.2);
    paint('M-25 1 L-16 -15 L3 -11 L-11 -4 L-17 11Z',tone[0]);
    bolt(c,1,7,3.5);
  }
  function waist(c,p){
    global.DockSuit.waist(c,0,p);
  }
  const {sin,cos,min,max,PI}=Math;
  const mix=(a,b,u)=>a+(b-a)*u;
  function fade(t,start,end){
    t=max(0,min(1,(t-start)/(end-start)));
    return t*t*(3-2*t);
  }

  function pose(rig,z,time,w,move,sway,wind,reach,hit){
    const v={x:0,y:0,a:0,neck:0,gape:0,sway,w,move,wind,reach};
    if(rig.voice){
      const sound=z?._voice||0;
      const sing=fade(sound,1.5,1.35)*fade(sound,0,.24);
      const note=fade(z?._screechCd??0,1.85,1.74)*fade(z?._screechCd??0,1.29,1.73);
      const pull=fade(z?._pullCd??1,.69,.085);
      const edge=sing*(.85+.15*sin(19*time));
      const cry=max(note,edge);
      v.x=2.3*pull-2.7*cry;
      v.y=3.1*pull-1.6*cry;
      v.a=.076*pull-.082*cry;
      v.neck=.235*cry+.047*pull;
      v.gape=.29*cry+.05*pull;
      v.voice=cry;
    }else if(rig.gas){
      v.gas=true;
      v.y=1.5*wind+.9*reach;
      v.a=-.032*reach+.028*wind;
      v.neck=.025*sway-.027*wind+.072*hit;
    }else{
      const age=z?._lungeAt==null?1:time-z._lungeAt;
      const rushing=z?.lungeRush>0;
      const u=rushing?max(0,.28-z.lungeRush):age;
      const drive=fade(u,0,.075)*fade(u,.44,.28);
      const ready=z?.lungeWindup>0?fade(z.lungeWindup,.55,.13):fade(u,.089,0);
      const hurt=fade(z?.exposedTimer||0,.1,.4);
      const strike=max(reach,drive);
      const draw=max(wind,ready);
      v.fork=true;v.draw=draw;v.strike=strike;v.hurt=hurt;
      v.x=3.5*draw-7*drive-2*reach;
      v.y=6.5*ready+3.75*drive+1.6*hurt;
      v.a=.083*draw-.296*drive-.076*reach-.133*hurt;
      v.neck=.055*draw+.172*strike+.061*hurt;
      // The tines are level by the time the lunge reaches its hit window.
      v.angle=mix(.36+.055*sway+.091*move*sin(w-.31),.06+.041*draw,
        max(strike,.65*draw))-.18*hurt+.14*hit;
    }
    return v;
  }
  function joint(v,i,arm,bend){
    if(v.fork){
      const {move,w,draw,strike,hurt}=v;
      if(i){
        arm=mix(1.09+.085*v.sway+.17*move*sin(w),.29,draw);
        arm=mix(arm,1.452,strike)-.18*hurt;
        bend=mix(.725-.115*move*cos(w),1.19,draw);
        bend=mix(bend,.345,strike);
      }else{
        arm+=.66*draw-.95*strike;
        bend-=.32*draw;
      }
    }else if(v.gas){
      arm+=(i?-.124:-.41)*v.reach;
      bend+=(1-v.reach)*(.095+.16*v.sway)*(i?1:-1);
    }else{
      arm+=(i?.34:-.33)*v.voice+(i?-.337:-.38)*v.reach;
      bend+=(i?.54:-.21)*v.voice;
    }
    return [arm,bend];
  }
  function tool(rig,v,fore,nodes){
    const a=fore[3],x=rig.hand[0]-rig.elbows[1][0],y=rig.hand[1]-rig.elbows[1][1];
    const px=fore[1]+x*cos(a)-y*sin(a),py=fore[2]+x*sin(a)+y*cos(a);
    const r=v.angle;
    // The rear hand slides along the clear shaft, never over the tines.
    // Reconstruct its elbow after locating the wrist of the front hand.
    const shoulder=nodes.find(p=>p[0]==='sleeve0');
    const back=nodes.find(p=>p[0]==='fore0');
    if(shoulder&&back){
      const U=rig.elbows[0],V=[-53*unit,15*unit];
      const A=Math.hypot(...U),B=Math.hypot(...V);
      const ox=px-shoulder[1],oy=py-shoulder[2];
      const along=ox*cos(r)+oy*sin(r),off=oy*cos(r)-ox*sin(r);
      const span=Math.sqrt(max(0,(A+B-.25)**2-off**2));
      const grip=min(29,max(10,min(along+span,27.5)));
      const dx=ox-grip*cos(r),dy=oy-grip*sin(r);
      const d=max(.001,Math.hypot(dx,dy));
      const q=Math.atan2(dy,dx)-Math.acos(min(1,max(-1,(d*d+A*A-B*B)/(2*A*d))));
      const ex=A*cos(q),ey=A*sin(q);
      const alpha=q-Math.atan2(U[1],U[0]);
      const beta=Math.atan2(dy-ey,dx-ex)-Math.atan2(V[1],V[0]);
      shoulder[3]=Math.atan2(sin(alpha),cos(alpha));
      back[1]=shoulder[1]+ex;back[2]=shoulder[2]+ey;
      back[3]=Math.atan2(sin(beta),cos(beta));
      nodes.shaft=grip;
    }
    nodes.push(['fork',px,py,r]);
    nodes.fork=[px-193*unit*cos(r),py-193*unit*sin(r)];
  }
  function drop(rig,t,x,y,a,side){
    // Leave the palm on impact. The released tool has its own floor
    // support, so a tine cannot prop up the whole fallen character.
    const u=min(1,t/.78),land=fade(t,.15,.78);
    const turn=mix(a,-.048*side,land)+side*.32*sin(PI*u);
    const h=-global.InkBinding.support(rig.pieces.fork.edge,turn);
    const bloom=3.4*sin(PI*fade(t,.78,1));
    return ['fork',x+side*(17*land+8*t),min(h,mix(y,h,u*u)-8*sin(PI*u))-bloom,turn];
  }

  global.HazardCrew={pose,joint,tool,drop,trousers,shin,waist};

  function* paint(put,p){
    put('head',-121,-122,254,228,p.gas?hood:p.voice?wail:raider);
    put('jaw',-117,-39,164,119,p.gas?filter:p.voice?lip:teeth);
    yield;
    put('coat',-103,-166,211,213,p.gas?chemical:p.voice?captive:farmer);
    put('waist',-56,-34,108,76,waist);
    if(p.voice)put('tie',-18,-16,38,100,clasp);
    if(p.farmer)put('fork',-201,-39,278,82,fork);
    yield;
    for(let i=0;i<2;i++){
      put('sleeve'+i,-96,-44,192,132,c=>sleeve(c,p,i));
      put('fore'+i,-103,-43,198,195,c=>fore(c,p,i));
      put('thigh'+i,-40,-27,80,113,trousers,p.voice?.81:p.gas?1.09:1,p.upper/61);
      put('shin'+i,-42,-26,85,105,shin,p.voice?.91:1,p.lower/61);
      yield;
    }
    put('shoe1',-85,-37,131,87,boot,p.voice?.816:p.gas?1.015:.95,p.voice?.89:1);
    return p.gas?{gas:true}:p.voice?{voice:true,tie:[-19*unit,-37*unit]}:{fork:true};
  }
  register('hazmat',{
    paint,gas:true,home:[18,-138],eye:[-75,-170],hip:3.3,drop:1.75,stride:123,cheek:-1.45,
    shoulders:[[-66,-99],[29,-111]],elbows:[[-49,34],[42,44]],grasp:[54,112],chin:[15,30],
    upper:59,lower:57,face:gloves,cloth:yellow,strip:yellow,steel:tin,shoe:oil,cap:true
  });
  register('screamer',{
    paint,voice:true,width:564,home:[18,-138],eye:[-72,-162],hip:2.4,drop:1.65,stride:136,cheek:-1.47,
    shoulders:[[-61,-90],[21,-112]],elbows:[[-49,39],[46,38]],grasp:[55,107],chin:[25,32],
    upper:58,lower:62,face:ash,cloth:['#ddc9b2','#94878d','#625367','#362439'],strip:canvas,steel,shoe:oil
  });
  register('raider',{
    paint,farmer:true,width:616,home:[21,-140],eye:[-87,-167],hip:3.12,drop:1.75,stride:142,cheek:-1.4,
    shoulders:[[-71,-93],[25,-110]],elbows:[[-47,25],[45,45]],grasp:[62,109],chin:[24,33],
    upper:59,lower:58,face:field,cloth:denim,strip:cotton,steel,shoe:['#ca964f','#8a4532','#572a33','#291822'],cap:true
  });
})(window);
