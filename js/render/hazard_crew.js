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
    const {paint,line,spot}=pens(c);
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,1);
    spot(0,0,36,37,ink);
    spot(0,-1,31,31,tin[1]);
    spot(0,0,25.9,26.9,ink);
    spot(0,0,22.2,22.6,'#89cc25');
    spot(-4,-2,18.3,20,lime);
    spot(-8,-3,10,16,'#e4ff7c');
    spot(-8,1,3.8,7.4,'#405534');
    paint('M-16 -7 Q-11 -22 5 -19 L-4 -9Z M2 6 L16 -8 L17 -1 L8 11Z',cream);
    line('M-31 -6 Q-25 -33 2 -31',gold,4.4);
    c.restore();
  }

  function hood(c){
    const {paint}=pens(c);
    // Cloth hood folds over the carrier and around the rigid rubber mask.
    paint('M-79 -18 Q-77 -96 -3 -96 Q74 -101 90 -34 L86 -9 L93 2 L84 22 L94 56 L72 58 L57 78 L42 66 L29 82 L1 67 L-39 61 L-81 9Z',yellow[1],6.1);
    paint('M14 -87 Q83 -79 86 -36 L75 -14 L88 1 L75 21 L86 50 L62 61 L46 53 L62 39 L32 6 L52 -8 L58 -34 L34 -54Z',yellow[2]);
    paint('M-75 -35 Q-58 -98 13 -92 L37 -85 Q-18 -86 -21 -67 L-55 -50Z',gold);
    paint('M-64 -53 Q-45 -85 -6 -90 L-29 -80 L-45 -66Z',cream);
    paint('M-75 -22 Q-50 -81 -7 -61 Q34 -52 63 -4 L50 39 L62 55 L26 74 L1 63 L-65 47Z',shadow,5.6);
    paint('M-56 -33 L-16 -62 L11 -50 L50 -7 L38 32 L18 40 L-55 13Z',gloves[2]);
    paint('M-68 -38 L-46 -54 L-11 -62 L15 -46 L-8 -49 L-35 -51Z',tin[1]);
    paint('M18 5 Q42 -15 66 -21 L73 -7 L31 16Z',tin[2],4.6);
    bolt(c,54,-7,7.3,steel[0],tin[1]);
    paint('M-47 4 Q-27 4 -14 14 L12 33 L-36 45 L-63 28Z',tin[2],5);
    lens(c,-60,-5,.68,.18);
    lens(c,0,-6,1,-.28);
    paint('M34 28 L63 11 L68 27 L60 42 L36 48 L26 43Z',tin[1],5.4);
    paint('M46 28 L56 24 L55 31 L33 40Z',tin[3]);
  }

  function filter(c,p){
    const {paint,line,spot}=pens(c);
    c.translate(-p.chin[0],-p.chin[1]);
    paint('M-69 29 L-42 16 L-12 15 L12 30 L27 30 L19 60 L-8 76 L-47 82 L-74 66Z',shadow,5.8);
    paint('M-66 37 L-34 25 L-9 24 L7 40 L10 57 L2 68 L-28 79 L-56 78Z',tin[1],4.6);
    for(let i=0;i<3;i++)line('M'+(-37+i*12)+' 29q24 12 13 40',ink,5.3);
    spot(-53,53,31,31,ink);
    spot(-53,53,26,26,tin[1]);
    spot(-53,53,21,21,ink);
    for(let i=0;i<3;i++)line('M-67 '+(47+i*9)+'l26 -5',i===1?lime:tin[1],4.3);
    line('M-75 41 Q-67 28 -55 27',gold,4.6);
    paint('M-62 64 L-49 57 L-43 59 L-31 54 L-30 68 Q-21 85 -34 88 L-38 77 L-42 69 L-44 86 Q-46 97 -54 93 L-55 87 L-53 72 L-61 71Z','#72d52c',3.3,'#25392b');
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
    const {paint,line}=pens(c);
    // Air bottle bolted to a frame, then rubberized canvas over its rig.
    paint('M20 -141 Q52 -168 81 -143 L90 -118 L92 -48 L83 -31 L50 -29 L36 -44Z',tin[1],6.3);
    paint('M47 -150 L72 -146 L81 -128 L74 -118 L55 -133Z','#6eeacb');
    paint('M59 -135 L62 -49 L44 -41 L40 -139Z',tin[2]);
    paint('M63 -132 L72 -132 L78 -77 L68 -62Z',tin[0]);
    paint('M52 -111 L91 -114 L94 -97 L58 -94Z M52 -66 L93 -71 L94 -53 L54 -51Z',tin[2],4.5);
    paint('M-90 -112 L-63 -145 L-17 -151 L33 -128 L60 -86 L53 -56 L61 -36 L48 -30 L39 1 L-49 -7 L-62 -14Z',yellow[1],6.6);
    paint('M-55 -130 L-12 -144 L31 -126 L57 -81 L47 -54 L57 -40 L41 -30 L35 -5 L22 -6 L15 -26 L-37 -29 L-10 -42 L-30 -57Z',yellow[2]);
    paint('M-89 -108 L-72 -128 L-59 -116 L-69 -94 L-50 -29 L-61 -24Z',gold);
    paint('M-63 -130 L-36 -145 L22 -135 L7 -110 L-31 -84Z',yellow[3],5.4);
    paint('M-28 -99 L-10 -88 L-15 -66 L-11 -20 L-25 -12 L-32 -68Z',tin[2],4.4);
    line('M-24 -83 L-18 -29',tin[0],3.7);
    paint('M-64 -35 L-30 -29 L9 -33 L50 -48 L58 -35 L1 -17 L-60 -19Z','#ffe988',4.2);
    leak(c,-46,-57,.7);
    leak(c,15,-26,.6);
  }

  function wail(c){
    const {paint,line,spot}=pens(c);
    // Locks flow away from the mouth, with the brightest contour at the ear.
    paint('M-65 -28 Q-24 -85 37 -59 L72 -16 L56 12 L57 47 L42 54 L38 68 L26 58 L14 77 L-54 70 L-68 5Z',ash[1],6.5);
    paint('M-60 -36 L-37 -49 L10 -40 L26 -25 L53 -37 L64 -12 L47 15 L52 40 L31 45 L12 31 L26 7 L10 8 L-15 19 L-43 -17 L-62 -6Z',ash[2]);
    paint('M-73 -14 L-96 -37 L-73 -48 L-82 -69 L-51 -61 L-59 -97 L-38 -86 L-39 -110 L-7 -94 L11 -115 L35 -98 L65 -111 L59 -90 L109 -94 L92 -70 L122 -52 L88 -45 L110 -18 L79 -20 L97 2 L61 10 L45 -4 L31 -31 L4 -57 L-13 -23 L-27 -43 L-66 -20Z','#7274ae',6.3);
    paint('M-69 -25 L-90 -36 L-63 -43 L-73 -62 L-48 -55 L-54 -88 L-32 -76 L-35 -103 L-6 -86 L12 -109 L34 -92 L60 -106 L46 -80 L98 -89 L76 -70 L108 -55 L77 -57 L80 -39 L52 -57 L51 -37 L1 -64 L-11 -30 L-28 -53Z','#b7edee');
    paint('M-68 -34 L-84 -39 L-60 -46 L-70 -62 L-43 -55 L-51 -86 L-32 -73 L-33 -101 L-8 -86 L10 -108 L28 -88 L56 -103 L37 -79 L70 -83 L45 -70 L18 -79 L5 -63 L-9 -52 L-25 -69Z','#f1fff0');
    paint('M-67 -29 L-89 -38 L-61 -44 L-75 -65 L-50 -57 L-54 -91 L-39 -66 L-44 -52 L-67 -58 L-50 -38Z',gold);
    paint('M28 0 Q54 -32 70 -13 Q83 13 52 24 L33 24Z',ash[2],5.5);
    paint('M33 8 Q57 -17 65 -9 Q68 -3 62 2 Q56 -4 46 7 L49 14 L40 16Z',ash[3]);
    paint('M-56 32 Q-26 14 16 24 L21 54 L-14 85 L-46 71Z','#161636',5.9);
    spot(-23,56,17,18,'#2579ba');
    spot(-25,56,9,13,sea);spot(-28,53,4,8,'#eaffff');
    paint('M-52 34 L-41 31 L-44 44Z M-34 29 L-24 26 L-29 40Z M-5 24 L8 25 L2 38Z',cream,2.1);
    eyeBall(c,-59,3,14,16,.20,'#31c8ff','#bbffff',-.23,'#1461b1');
    eyeBall(c,-4,-1,24,18,-.43,'#31c8ff','#bbffff',-.32,'#1461b1');
    paint('M-74 -17 L-58 -14 L-38 -7 L14 -34 L19 -27 L-29 0 L-41 -1 L-71 -11Z',ink,3.3);
    paint('M-41 12 L-44 20 L-50 21Z M-37 12 L-30 18 L-35 20Z',ink,2.2);
    line('M-17 19 L-3 16 L-10 33 M25 4 L16 16 L23 30',sea,4);
  }
  function lip(c,p){
    const {paint,line}=pens(c);
    c.translate(-p.chin[0],-p.chin[1]);
    paint('M-51 63 L-39 61 L-22 64 L-5 56 L11 45 L18 26 L31 22 L39 34 L32 57 L7 79 L-16 95 L-42 97 L-53 83Z','#1b2956',4.7);
    paint('M-48 61 L-42 57 L-36 69 L-45 72Z M-31 58 L-25 66 L-32 74 L-36 69Z M-9 65 L-8 52 L-3 61Z M3 55 L4 44 L11 50Z',ash[0],2.7);
    paint('M-53 71 L-35 74 Q0 67 22 31 L30 19 L41 15 Q50 60 -27 94 L-48 99 L-55 85Z',ash[1],6.3);
    paint('M-52 75 L-41 77 L-47 91 L-49 95Z',cream);
    paint('M-34 88 Q10 67 37 26 L36 46 L7 70Z',ash[2]);
    line('M-36 80 Q-13 80 7 61',sea,5);
  }
  function captive(c){
    const {paint,line}=pens(c);
    // The broken restraint has two metal keepers and one loose end.
    paint('M-83 -140 L-45 -152 L-21 -146 L1 -119 L-2 -68 L-59 -73 L-78 -108Z',ash[2],5.3);
    paint('M-43 -99 L-23 -116 L-12 -84 L-27 -71Z',ash[3]);
    paint('M-86 -104 L-55 -125 L-38 -90 L-7 -113 L-11 -133 L15 -135 Q48 -126 40 -72 L58 -11 L48 -15 L59 18 L33 13 L25 31 L17 10 L14 29 L-13 9 L-35 26 L-39 6 L-70 15 L-58 -12 L-85 -4 L-74 -41Z',canvas[1],6.2);
    paint('M-64 -112 L-39 -87 L-14 -111 L-12 -130 L7 -132 L1 -94 L-23 -60 L-34 -73Z',canvas[0]);
    paint('M-73 -42 L-37 -28 L-13 -54 L6 -113 L33 -86 L52 -15 L40 -19 L52 12 L26 -2 L29 17 L5 3 L-1 -13 L-27 8 L-19 -16 L-57 8 L-52 -18Z',canvas[2]);
    paint('M-86 -96 L-75 -106 L-75 -75 L-63 -44 L-71 -33Z',gold);
    for(const y of [-81,-45]){
      c.save();c.translate(-28,y);c.rotate(-.08);
      paint('M-41 -8 L-4 -3 L51 -8 L54 5 L-7 12 L-39 6Z','#884849',4.4);
      paint('M-11 -7 L8 -8 L13 9 L-9 12Z',steel[1],4.2);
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
    const {paint,line}=pens(c);
    paint('M-62 -14 L-54 -43 L-16 -57 L38 -41 L52 -18 L61 10 L43 33 L40 51 L20 69 L-13 57 L-42 34 L-59 30Z',field[1],6.1);
    paint('M12 -42 L51 -21 L47 25 L32 42 L11 48 L19 24 L16 15 L31 -4 L-8 -22 L-55 -15 L-56 -34Z',field[2]);
    paint('M34 1 Q50 -24 69 -9 Q80 17 45 26 L35 17Z',field[2],5.4);
    paint('M41 8 Q57 -11 63 0 L54 2 L48 15Z',shadow,3.8);
    eyeBall(c,-54,5,12,15,.07,'#ffb439','#ffea87',-.36);
    eyeBall(c,-5,2,22,17,-.23,'#ffb439','#ffea87',-.32);
    paint('M-56 -9 L-40 -9 L-20 -2 L-9 -18 L18 -24 L11 -17 L-11 -7 L-22 4 L-38 0Z',ink,3.9);
    paint('M-39 4 L-28 19 L-40 23 L-48 18Z',field[0],3.7);
    paint('M-55 33 Q-20 21 18 26 L23 42 L-18 65 L-50 54Z','#3c1128',5.7);
    paint('M-51 33 L-41 31 L-37 41 L-49 42Z M-34 29 L-21 27 L-20 37 L-31 38Z M0 26 L11 26 L10 33 L5 34Z',cream,2.8);
    // Two-tone trucker cap and a single broken check above the bill.
    paint('M-68 -38 C-63 -123 64 -132 74 -44 L70 -5 L39 -8 L23 -25Z','#db5330',6.3);
    paint('M-9 -97 Q61 -109 69 -47 L61 -21 L21 -34 L8 -62Z','#893047');
    paint('M-65 -43 Q-56 -104 -8 -104 Q21 -99 35 -66 L13 -25Z','#f3ac4b',4.6);
    paint('M-60 -55 Q-51 -94 -11 -100 L-2 -94 L-31 -81 L-49 -54Z',gold);
    paint('M-47 -62 L-35 -77 L-12 -72 L-16 -56 L-30 -53Z','#c33336',3.3);
    line('M32 -65 L48 -53 L54 -68 M34 -52 L46 -44 L55 -53','#451d36',4.6);
    paint('M-110 -22 Q-88 -64 -10 -43 L44 -21 Q7 -27 -36 -16 Q-81 -9 -110 -22Z','#46203a',5.9);
    paint('M-105 -23 Q-76 -55 0 -35 Q-18 -24 -54 -26 L-72 -20Z','#c25138');
    paint('M-105 -21 Q-79 -50 -25 -42 L-61 -38Z',gold);
  }
  function teeth(c,p){
    const {paint}=pens(c);
    c.translate(-p.chin[0],-p.chin[1]);
    paint('M-56 54 L-45 54 L-15 48 L-4 46 L17 29 L29 29 L27 48 L-9 71 L-51 73Z',blood,3.6);
    paint('M-54 60 L-52 46 L-45 45 L-40 56Z M-32 58 L-33 47 L-21 44 L-16 51Z M-9 54 L-7 41 L3 38 L3 47Z',cream,3.4);
    paint('M-60 55 Q-12 58 16 32 L36 17 L37 42 Q19 69 -39 78 L-57 73Z',field[1],5.7);
    paint('M-54 60 Q-28 61 -6 54 L-46 69 L-54 69Z',gold);
    paint('M-38 74 Q11 62 32 30 L31 43 Q4 70 -38 74Z',field[2]);
  }
  function farmer(c){
    const {paint,line}=pens(c);
    // Faded plaid, bib and a chain scavenged from a gate.
    paint('M-65 -143 L-37 -161 L-9 -144 L16 -134 L-8 -86 L-45 -88 L-69 -122Z',field[2],5.6);
    paint('M-84 -111 L-56 -121 L-38 -99 L-17 -117 L-12 -136 Q45 -153 49 -89 L26 -39 L38 -22 L35 4 L-53 -10 L-74 -34Z',cotton[1],5.7);
    paint('M-60 -118 L-40 -96 L-17 -114 L-16 -86 L24 -66 L20 -23 L-50 -43Z',cotton[2]);
    line('M-17 -124 L-8 -40 M5 -124 L18 -41 M-53 -106 L-39 -50 M-75 -81 L6 -92 M-66 -62 L22 -72',cotton[3],5.4);
    line('M-40 -92 L-29 -62 M-64 -72 L-16 -78',cotton[0],4.4);
    paint('M-68 -126 L-54 -124 L-57 -63 L-19 -58 L-28 -125 L-16 -136 L-3 -69 L36 -44 L44 -2 L-53 -14 L-70 -36Z',denim[1],5.5);
    paint('M-56 -57 L-12 -47 L-27 -43 L31 -29 L36 -12 L-38 -24Z',denim[2]);
    paint('M-63 -116 L-60 -116 L-61 -72 L-68 -68Z',gold);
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
    const {paint,line}=pens(c);
    const [rim,tone,shade]=p.strip;
    const [x,y]=p.elbows[i];
    c.rotate(Math.atan2(y,x));c.scale(Math.hypot(x,y)/63,i?1:-.89);
    paint('M-28 3 Q-19 -37 18 -25 L43 -21 L65 -24 L76 -9 L77 13 L68 21 L43 19 L30 26 L4 29 L-24 19Z',tone,6.1);
    paint('M-23 5 L-3 9 L-12 -1 L-2 2 L23 4 L18 -6 L33 -1 L68 7 L72 13 L28 15 L32 22 L12 25 L-22 15Z',shade);
    paint('M-24 1 Q-14 -26 18 -23 L42 -18 L10 -14 L-8 -13Z',rim);
    paint('M-23 -1 Q-11 -20 -1 -20 L-17 -3 L-20 7Z',gold);
    if(p.gas){
      paint('M12 -27 L31 -24 L35 21 L17 27Z',tin[2],4.2);
      paint('M18 -21 L24 -20 L28 15 L22 18Z',lime);
      if(i)leak(c,44,-5,.56);
    }else if(p.farmer){
      line('M-8 -13 L-5 17 M11 -21 L15 19 M-16 -6 L38 -8 M-19 9 L48 6',cotton[3],5.4);
      line('M2 -16 L4 17 M-15 1 L29 -1',rim,3);
      paint('M40 -18 L62 -21 L72 -13 L74 10 L62 18 L36 14Z',field[1],4.7);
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
    const {paint,line}=pens(c);
    global.DockSuit.forearm(c,p.voice?1:0,p,!!i);
    if(!i)return;
    if(p.gas){
      paint('M-23 6 Q-21 -23 10 -16 L21 -4 L17 11 L23 15 L13 32 L-4 39 L-16 36 L-23 23 L-19 18Z',yellow[1],5.4);
      paint('M-18 4 L-8 -6 L-9 21 L17 13 L11 31 L-10 34 L-17 20Z',yellow[2]);
      paint('M-16 32 L13 25 L17 34 L5 41 L-9 43Z',tin[2],4.3);
      line('M-11 38 L9 32',lime,3.6);
      line('M7 -12 L14 -9 L16 3',gold,5.5);
    }else if(p.voice){
      paint('M-20 1 L-4 -19 L15 -11 L23 3 L16 17 L20 28 L8 33 L12 23 L-1 24 L-12 37 L-19 31 L-13 22 L-22 8Z',canvas[1],5.6);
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
    const {paint}=pens(c);
    if(p.voice){
      paint('M-13 -6 L6 -9 L15 6 L21 18 L14 22 L12 33 L7 40 L8 64 L-12 69 L-13 53 L-16 31 L-21 20 L-17 15Z',ash[2],4.8);
      paint('M-14 6 L-5 2 L4 21 L-4 25 L-3 41 L-10 33Z',ash[0]);
      paint('M-19 48 L12 41 L17 62 L-7 67 L-19 62Z',canvas[1],4.4);
      return;
    }
    global.DockSuit.shin(c,0,p,true);
    const tone=p.gas?tin:oil;
    paint('M-23 -7 L-15 -19 L5 -15 L13 -5 L10 11 L-5 19 L-24 15 L-30 5Z',tone[1],5.2);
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
