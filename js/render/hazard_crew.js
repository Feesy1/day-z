// The respirator, resonance and fork are all attached to the bone being
// animated. The same sockets locate player-facing warnings in the FX pass.
(function(global){
  'use strict';
  const {register,pens,unit,bolt,chain,panel,boot}=global.PatrolGear;
  const ink='#170f1d',shadow='#302034',blood='#83252c',cream='#ffedbb';
  const lime='#befe4b',sea='#55e1f3';
  const steel=['#efdebe','#909599','#444656','#251729'];
  const tin=['#afc4ce','#677d8c','#364150','#19192b'];
  const oil=['#a38565','#534141','#322935','#171420'];
  const canvas=['#f7edd1','#cbbda5','#868596','#403548'];
  const yellow=['#ffef87','#f6b224','#b15123','#562338'];
  const denim=['#91c3cd','#517a91','#3d5069','#222438'];
  const cotton=['#f8bb79','#bd513c','#88333c','#341f31'];
  const gloves=['#849e99','#4b535d','#2b2838','#151221'];
  const ash=['#d7e9d4','#aebfc2','#657994','#30274b'];
  const field=['#f0e2b2','#aca375','#736553','#422c38'];

  function shine(c,x,y,w,h,tint){
    const g=c.createRadialGradient(x-.1*w,y-.1*h,.03*w,x,y,w);
    g.addColorStop(0,tint+'e8');g.addColorStop(.47,tint+'7b');g.addColorStop(1,tint+'00');
    c.fillStyle=g;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
  }
  function lens(c,x,y,s,r){
    const {paint,line,spot,wash}=pens(c);
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,1);
    spot(0,0,34,36,ink);
    spot(-1,-1,30.5,31.7,wash(-13,-31,10,26,...tin));
    spot(0,0,26,27,ink);
    spot(-1,-1,22.7,23.2,wash(-15,-17,13,16,'#135351','#52b445','#c4ff56','#64b937'));
    shine(c,-4,-1,36,35,lime);
    spot(-6,-2,7.2,12.4,'#c6fb89');
    spot(-8,-2,3.8,5.1,'#317255');spot(-9,-3,1.65,3,ink);
    paint('M-16 -10 Q-6 -23 5 -19 L-15 -5Z M-18 1 L7 -19 L13 -14 L-14 8Z','#ffffcf9f');
    line('M-21 -20 Q-3 -38 16 -24 M-12 22 L-2 26 L9 23','#e9ffcf',2.4);
    line('M13 18 Q23 10 18 -6 M-17 -12 L-12 -16',lime,2.1);
    c.restore();
  }

  function hood(c){
    const {paint,line,wash,spot}=pens(c);
    // Cloth hood folds over the carrier and around the rigid rubber mask.
    paint('M-78 -17 L-76 -36 L-69 -52 L-54 -76 L-24 -94 L3 -97 L42 -90 L74 -69 L90 -33 L85 -1 L92 17 L87 43 L98 59 L75 62 L63 84 L42 78 L23 91 L-7 73 L-45 67 L-65 33Z',
      wash(-62,-77,65,57,...yellow),4.8);
    paint('M-62 -54 L-49 -74 L-24 -85 L-13 -83 L-17 -75 L20 -80 L49 -69 L33 -68 L57 -58 L67 -45 L50 -49 L48 -43 L29 -51 L-13 -55 L-8 -63 L-28 -60 L-34 -51Z',
      wash(-17,-87,-5,-42,cream,'#faca3c','#e07c20'));
    paint('M67 -54 L82 -32 L73 -29 L69 -6 L76 4 L66 24 L55 28 L71 32 L55 53 L44 58 L54 68 L47 77 L28 72 L28 49 L41 34 L34 14 L45 -19 L45 -46Z','#903827');
    line('M-57 -63 L-41 -76 L-23 -81 M-9 -90 L8 -91 L27 -87 M41 -80 L57 -72 L68 -62 M69 24 L75 11',cream,2.6);
    line('M-62 -49 L-58 -60 L-33 -69 L-19 -73 L18 -67 L47 -54 L55 -39 M76 -27 L71 -12 L79 -1 M73 38 L62 46 L72 49 M41 64 L28 61',shadow,3.1);
    paint('M-79 -12 L-62 -43 L-38 -59 L5 -54 L34 -42 L51 -25 L43 1 L52 21 L43 42 L36 62 L5 81 L-40 73 L-68 44Z',
      wash(-40,-39,19,49,'#556261','#272d39',ink),4.8);
    paint('M-54 -36 L-49 -44 L-22 -54 L2 -45 L27 -41 L27 -27 L6 -32 L-2 -31 L-17 -37 L-25 -33 L-31 -37 L-44 -30Z',
      wash(-18,-50,-15,-26,...field),2.6);
    line('M-38 -45 L-33 -40 L-25 -46 L-23 -38 M-11 -46 L-6 -37 L-3 -44',shadow,2.3);
    paint('M28 -14 L76 -38 L80 -21 L41 6 L35 35 L77 20 L78 36 L34 53 L19 12Z',
      wash(38,-24,67,13,...gloves),3.7);
    line('M58 -18 L73 -28 M58 33 L71 28',tin[0],2.2);
    bolt(c,62,-17,4.2);bolt(c,60,37,3.9);
    lens(c,-62,0,.62,.08);lens(c,2,-2,1,-.12);
    paint('M-41 -17 L-29 -17 L-19 4 L-27 21 L-23 42 L-58 45 L-50 13Z',
      wash(-49,1,-26,20,gloves[0],gloves[2],ink),3.3);
    line('M-38 -11 L-32 -11 L-26 3 M-37 -4 L-42 14',tin[0],2.1);
    paint('M18 29 L39 11 L51 7 L64 13 L72 35 L62 49 L45 53 L23 47Z',wash(39,7,53,44,...tin),3.6);
    spot(51,30,17,20,shadow);
    for(let i=0;i<4;i++)line('M'+(39+6*i)+' '+(23-i*1.1)+'l4 15',ink,3.5);
    line('M43 14 L53 12 M60 17 L66 29 M45 45 L54 46','#8eacb4',2.1);
  }
  function filter(c,p){
    const {paint,line,spot,wash}=pens(c);
    c.translate(-p.chin[0],-p.chin[1]);
    paint('M-69 29 L-42 16 L-12 15 L12 30 L27 30 L19 60 L-8 76 L-47 82 L-74 66Z',
      wash(2,20,-28,85,gloves[0],gloves[1],gloves[2],ink),4.2);
    paint('M-66 37 L-34 25 L-9 24 L7 40 L10 57 L2 68 L-28 79 L-56 78Z',
      wash(-21,32,-13,70,...tin),3.6);
    for(let i=0;i<3;i++)line('M'+(-38+i*10)+' 30q24 12 13 40',ink,3.2);
    spot(-53,53,29,30,ink);
    spot(-52,52,25,26,wash(-61,29,-43,76,...tin));
    spot(-52,53,20,21,ink);
    for(let i=0;i<4;i++)line('M'+(-68+Math.abs(i-1)*3)+' '+(47+i*6)+'l26 -5',i===2?lime:gloves[1],2.9);
    line('M-72 41 Q-67 30 -55 29 M-75 57 L-72 61',tin[0],2.6);
    paint('M-62 64 L-49 57 L-43 59 L-31 54 L-30 68 L-27 71 L-28 82 L-33 86 L-37 80 L-37 72 L-43 69 L-45 82 L-46 93 L-53 93 L-55 87 L-53 72 L-61 71Z',
      wash(-54,61,-42,86,'#327c45','#90d839','#d4ff64'),2.3,'#25392b');
    line('M-46 66 L-49 73 L-50 85 M-36 64 L-32 73','#f3ffac',2.3);
  }

  function leak(c,x,y,scale){
    const {paint,line,spot,wash}=pens(c);
    c.save();c.translate(x,y);c.scale(scale,scale);
    paint('M-28 4 L-11 -7 L-10 -14 L4 -8 L15 -14 L13 -5 L32 -2 L13 3 L10 12 L-1 9 L-14 16Z',
      wash(-12,-9,4,12,'#191826','#3c3337','#345a35'),2.3);
    paint('M-21 7 L-4 -1 L-3 -6 L5 -4 L18 -6 L14 0 L6 3 L7 11 L16 18 L14 34 L10 36 L7 31 L10 23 L4 19 L0 22 L-3 13 L-9 13 L-11 24 L-17 25 L-17 17 L-13 9Z',
      wash(-9,2,6,25,'#4e8d25','#99e422','#e3fc42'),2.6,'#426220');
    line('M-15 9 L-7 6 L-2 2 M2 6 L1 12 L9 19 M12 24 L11 29','#ffffaf',2.4);
    spot(-14,31,2.4,3.8,lime);c.restore();
  }

  function chemical(c){
    const {paint,line,spot,wash}=pens(c);
    // Air bottle bolted to a frame, then rubberized canvas over its rig.
    paint('M20 -141 L38 -152 L67 -151 L85 -138 L90 -118 L92 -48 L83 -31 L50 -29 L36 -44Z',
      wash(38,-88,92,-94,...tin),4);
    paint('M66 -133 L87 -136 L97 -116 L99 -55 L92 -41 L81 -42 L75 -55Z',
      wash(69,-91,100,-95,'#233034','#66a6a0','#376267','#1e2131'),3);
    line('M79 -122 L86 -123 L91 -103 M92 -87 L94 -62','#9edde2',2.6);
    line('M69 -102 L96 -100 M76 -65 L98 -64',ink,9.3);
    line('M72 -103 L93 -102 M80 -66 L93 -66',tin[0],2.35);
    paint('M-77 -140 L-45 -149 L-9 -143 L20 -136 L39 -119 L58 -104 L53 -59 L61 -35 L53 -13 L44 -8 L53 6 L18 9 L-14 0 L-48 5 L-64 -18 L-59 -32 L-72 -52 L-89 -78 L-89 -105Z',
      wash(-70,-92,51,-42,...yellow),4.3);
    paint('M-68 -127 L-42 -135 L-28 -121 L-42 -104 L-12 -102 L-34 -80 L-50 -86 L-36 -59 L-62 -68 L-66 -84 L-73 -81 L-83 -90Z','#ffcf4b');
    paint('M33 -115 L35 -72 L16 -47 L26 -51 L42 -43 L19 -30 L18 -20 L40 -29 L29 -7 L-1 -14 L-28 -9 L-41 -27 L-47 -50 L-20 -37 L-4 -55 L0 -95Z','#8e3828');
    // Zip curves across the belly, with a folded flap and cooling hose.
    line('M-62 -119 L-60 -90 L-52 -54 L-46 -25 L-33 -4',ink,12);
    line('M-61 -113 L-58 -86 L-50 -53 L-44 -25 L-34 -7','#806452',5.7);
    for(let i=0;i<9;i++){
      const x=-62+i*2.35,y=-87+i*7.7;
      line('M'+x+' '+y+'l6 -2',cream,1.9);
    }
    line('M36 -117 Q-8 -98 5 -69 Q6 -39 31 -24',ink,14);
    line('M37 -118 Q-10 -98 4 -70 Q6 -37 29 -23',tin[2],8.3);
    for(let i=0;i<6;i++)line('M'+(1+Math.abs(i-2)*1.3)+' '+(-94+i*8)+'l8 -2',tin[1],2);
    line('M-74 -117 L-76 -97 M-47 -72 L-34 -64 L-26 -80 M-46 -29 L-35 -19',cream,2.6);
    // Three black lobes around an unpainted centre survive phone scale.
    c.save();c.translate(-22,-67);c.rotate(-.43);
    for(let i=0;i<3;i++){
      c.rotate(Math.PI*2/3);
      paint('M-2 -3 Q-19 -13 -10 -23 Q-21 -12 -13 -5 Q-11 -2 -5 1Z M3 -3 Q17 -13 8 -22 Q20 -15 12 -5 L6 -1Z',ink);
      spot(0,-8,4,3.2,ink);
    }
    spot(0,0,4,4,ink);c.restore();
    leak(c,-16,-31,.9);leak(c,-74,-74,.59);
    paint('M-80 -23 L-39 -24 L11 -18 L50 -29 L54 -16 L31 -9 L-28 -6 L-58 -11Z',
      wash(-40,-20,-35,-6,...tin),3.7);
    bolt(c,-31,-15,4.8);bolt(c,18,-15,3.6);
  }

  function wail(c){
    const {paint,line,spot,wash}=pens(c);
    // Locks flow away from the mouth, with the brightest contour at the ear.
    paint('M-71 -26 L-96 -37 L-73 -48 L-82 -69 L-51 -61 L-59 -97 L-38 -86 L-39 -110 L-7 -94 L11 -115 L35 -98 L65 -111 L63 -95 L97 -91 L79 -76 L118 -62 L93 -50 L124 -27 L103 -24 L118 -4 L85 -1 L92 17 L71 24 L96 37 L59 42 L36 32 L-4 3Z',
      wash(-16,-105,28,21,'#fff6dc','#d3ede6','#99b1cf','#695788','#2d213f'),4.6);
    paint('M-61 -46 L-76 -40 L-49 -47 L-70 -59 L-51 -56 L-30 -38 L-46 -65 L-45 -83 L-30 -64 L-25 -88 L-12 -65 L5 -66 L13 -95 L25 -91 L23 -68 L38 -74 L51 -92 L70 -90 L40 -64 L65 -73 L86 -66 L57 -56 L13 -45Z',
      wash(-38,-93,17,-57,'#fffbe4','#b3dfdf','#789ebf'));
    paint('M39 -50 L65 -60 L90 -57 L84 -49 L100 -37 L74 -40 L54 -24 L83 -34 L107 -12 L72 -16 L68 0 L48 6 L72 29 L39 22 L25 -14Z','#675384');
    line('M-61 -45 L-75 -48 M-37 -57 L-50 -86 M-20 -66 L-31 -96 L-17 -88 M5 -78 L14 -104 L21 -99 M37 -83 L50 -93 L59 -96 M72 -70 L84 -65','#ffffe9',3.3);
    line('M69 4 L58 12 L78 31 M54 -29 L74 -46 L63 -47 M18 -60 L24 -78 M-11 -54 L-11 -70','#4e435e',2.4);
    paint('M-58 -39 L-44 -60 L-23 -50 L-13 -36 L2 -56 L28 -62 L47 -36 L40 -11 L54 8 L42 27 L45 53 L19 65 L-12 55 L-54 42 L-63 25 L-69 -3Z',
      wash(-55,-32,45,35,...ash),4.4);
    paint('M-55 -41 L-40 -52 L-30 -44 L-33 -42 L-23 -33 L-31 -20 L-17 -19 L3 -40 L23 -52 L15 -31 L1 -23 L-33 -7 L-59 -30Z',ash[0]);
    paint('M38 -36 L35 -13 L15 6 L25 13 L23 23 L31 33 L14 28 L22 48 L36 58 L46 43 L35 25 L44 10 L38 -1 L47 -17Z',ash[3]);
    paint('M45 -8 Q60 -21 71 -12 L68 2 L54 15 L50 24 L39 25 L34 19 L37 7Z',
      wash(46,-17,50,21,...ash),3.7);
    line('M43 2 Q60 -16 63 -7 L54 -2 L50 8 L45 13',ash[3],3.7);
    bolt(c,49,19,4.7,sea,'#366597');
    // A resonating chamber behind the tongue. The opening is animated by
    // a separate mandible. Its dark rim stays legible against cyan light.
    paint('M-58 20 L-43 15 L-18 17 L2 12 L14 24 L22 47 L5 76 L-24 93 L-46 88 L-58 59Z',
      wash(-6,13,-21,87,ink,'#201535','#225383','#202146'),4.7);
    spot(-23,56,22,28,'#175578');
    shine(c,-22,58,33,38,'#65f6ff');
    spot(-24,52,10,16,'#7deaff');spot(-27,48,4.6,8,'#d0fff8');
    paint('M-57 26 L-47 20 L-46 36 L-52 31Z M-44 20 L-35 22 L-39 29Z M-33 20 L-23 16 L-29 28Z M-12 17 L-3 15 L-4 31Z M1 15 L10 23 L11 29 L4 25Z',
      wash(-18,17,-21,34,cream,ash[0],ash[2]),2.3);
    paint('M-47 -4 L-54 13 L-48 21 L-37 16 L-29 19 L-20 12 L-30 -4Z',
      wash(-45,2,-23,14,...ash),2.6);
    paint('M-46 13 L-41 7 L-38 12 L-45 16Z M-34 10 L-32 6 L-27 13 L-31 13Z',ink);
    function light(x,y,s,r){
      c.save();c.translate(x,y);c.rotate(r);c.scale(s,1);
      paint('M-31 -10 L-5 -14 L13 -24 L31 -26 L22 -15 L21 -2 Q14 23 -4 17 Q-23 14 -31 -10Z',
        wash(-3,-22,5,21,ink,shadow,'#0c6585'),2.7);
      paint('M-22 -7 L-7 -8 L11 -18 L16 -19 Q22 -1 8 9 L-3 12 L-14 8Z',
        wash(-4,-16,3,11,'#1083b7','#5ef6fa','#daffed','#72f7ff'),2.1,'#23abc0');
      shine(c,-2,0,33,29,'#38dfff');
      spot(-5,-1,5,8,'#e7fffb');spot(-8,-1,1.9,4.6,'#278abd');
      line('M-14 6 L-10 9 L-2 10 M-12 -6 L-2 -8',cream,2.1);c.restore();
    }
    light(-59,0,-.52,.42);light(-4,-1,1,.05);
    line('M-60 -20 L-50 -21 L-43 -15 M-35 -13 L-31 -23 L-24 -20 L-8 -28 L9 -30 M19 6 L13 13 L15 24',ash[3],2.65);
    line('M-11 -23 L-2 -27 L15 -30 M-51 -14 L-45 -8 M16 12 L21 6',cream,2.6);
    paint('M12 12 L20 21 L17 28 L25 36 L21 44 L15 33 L16 27 L9 23Z','#3e4881');
    line('M8 14 L12 23 L14 23 M20 26 L21 33',sea,2.4);
  }
  function lip(c,p){
    const {paint,line,wash}=pens(c);
    c.translate(-p.chin[0],-p.chin[1]);
    paint('M-51 63 L-39 61 L-22 64 L-5 56 L11 45 L18 26 L31 22 L39 34 L32 57 L7 79 L-16 95 L-42 97 L-53 83Z',
      wash(11,37,-3,93,ash[3],'#236982','#78dced',ash[3]),4.1);
    paint('M-46 65 L-45 55 L-38 60 L-37 69Z M-35 68 L-28 55 L-24 66Z M-16 63 L-15 52 L-9 60Z M-3 57 L-2 46 L5 51Z',
      wash(-27,52,-26,68,cream,ash[0],ash[2]),2.1);
    paint('M-55 71 L-28 69 L-6 63 L15 48 L26 25 L41 23 L41 40 L37 57 L18 72 L-14 95 L-32 100 L-49 90Z',
      wash(-31,69,-19,101,...ash),3.7);
    paint('M-48 76 L-17 74 L4 65 L-12 79 L-40 83Z',ash[0]);
    line('M-42 89 L-26 94 L-9 82 M9 69 L24 56 L21 62 M29 50 L33 36',ash[3],2.4);
    line('M-46 79 L-35 77 L-29 81 L-20 77 M15 55 L22 49',sea,2.2);
  }

  function captive(c){
    const {paint,line,wash,spot}=pens(c);
    // The broken restraint has two metal keepers and one loose end.
    paint('M-80 -141 L-58 -154 L-21 -146 L1 -119 L-2 -68 L-59 -73 L-78 -108Z',
      wash(-62,-139,-26,-79,...ash),3.5);
    line('M-54 -128 L-47 -115 L-37 -106 L-32 -86 M-9 -119 L-28 -99',ash[3],2.7);
    paint('M-82 -121 L-56 -108 L-27 -115 L-4 -141 L22 -136 L48 -110 L36 -59 L51 -9 L59 9 L42 7 L49 23 L25 13 L14 30 L-1 16 L-14 27 L-31 16 L-46 35 L-53 20 L-62 26 L-55 -17 L-64 -50 L-83 -72 L-88 -99Z',
      wash(-52,-129,26,-6,...canvas),4.6);
    paint('M-73 -99 L-51 -87 L-55 -77 L-42 -62 L-23 -66 L1 -92 L8 -106 L27 -95 L19 -58 L-14 -48 L-23 -29 L-35 -31 L-46 -16 L-55 -35 L-48 -48 L-63 -56 L-71 -76Z',
      wash(-60,-86,-19,-44,'#fffde0','#d3c7b1','#8c8899'));
    paint('M-41 -105 L-38 -73 L-31 -66 L-30 -57 L-38 -33 L-25 -9 L-32 19 L-21 -9 L-25 -37 L-19 -73 L-33 -80 L-32 -105Z M23 -84 L18 -60 L1 -45 L19 -48 L23 -25 L9 -10 L25 -12 L46 6 L35 -56 L46 -78Z',ash[3]);
    line('M-66 -111 L-56 -106 L-42 -105 M-28 -75 L-13 -87 M-38 -53 L-44 -52 M-46 -31 L-41 -17 M-6 -19 L8 -25',cream,2.4);
    line('M-82 -110 L-59 -96 L-28 -98 L-2 -128 L12 -130 M-46 18 L-41 8 M34 2 L25 -14',ash[3],2.1);
    function belt(x,y,r){
      c.save();c.translate(x,y);c.rotate(r);
      paint('M-34 -8 L-4 -3 L37 -8 L38 5 L-7 12 L-36 6Z',
        wash(-4,-9,0,9,'#b17f5c','#663f3f','#302133'),2.8);
      paint('M-11 -7 L8 -8 L13 9 L-9 12Z',wash(-5,-6,9,13,...steel),2.6);
      paint('M-6 -3 L4 -3 L6 5 L-4 6Z',oil[1],1.6);
      line('M-10 -4 L3 -5 M0 1 L9 -1 M-31 -4 L-18 -1',cream,1.7);
      spot(18,0,1.7,1.9,ink);spot(26,-1,1.8,1.9,ink);
      c.restore();
    }
    belt(-42,-81,-.085);belt(-24,-34,-.16);
    paint('M-59 8 L-50 -2 L-51 9 L-45 8 L-48 18 L-54 15 L-59 20Z M3 -10 L14 4 L11 9 L1 5 L4 1Z',blood);
    spot(-14,8,2.8,2.4,blood);
  }

  function clasp(c){
    const {paint,line,wash}=pens(c);
    paint('M-3 -5 L8 -7 L12 23 L5 49 L10 68 L-6 71 L-7 46 L2 21Z',
      wash(-3,4,9,55,'#906351','#473044','#985843'),2.8);
    paint('M-9 60 L6 56 L11 70 L-4 76Z',wash(-6,62,7,72,...steel),2.7);
    paint('M-5 63 L3 61 L6 67 L-1 70Z',shadow,1.7);
    line('M2 -1 L6 14 M6 28 L3 37 M-5 54 L-6 43',canvas[1],1.8);
  }

  function raider(c){
    const {paint,line,spot,wash}=pens(c);
    paint('M-62 -14 L-54 -43 L-16 -57 L38 -41 L52 -18 L61 10 L43 33 L40 51 L20 69 L-13 57 L-42 34 L-59 30Z',
      wash(-59,-12,34,32,...field),4.3);
    paint('M23 -19 L38 -2 L23 23 L33 19 L29 37 L11 26 L22 49 L27 61 L38 45 L40 22 L57 4 L47 -19Z','#45323b');
    paint('M37 -2 L52 -14 Q74 -20 73 -4 L68 6 L60 11 L47 25 L34 20Z',
      wash(49,-13,48,21,...field),3.5);
    line('M44 4 Q57 -9 63 -6 L60 0 L54 2 L50 9 L47 13',field[3],3.7);
    paint('M-54 20 L-17 10 L10 20 L17 37 L-9 51 L-41 63 L-58 52Z',
      wash(-31,19,-26,61,ink,'#521627','#991c26'),3.5);
    paint('M-61 8 L-48 3 L-20 1 L-3 13 L11 18 L16 29 L-5 24 L-24 33 L-43 27 L-59 37Z',
      wash(-34,3,-37,33,field[0],field[1],field[2]),2.7);
    paint('M-55 33 L-46 27 L-44 37 L-50 42Z M-42 28 L-36 27 L-31 36 L-38 36Z M-28 31 L-18 28 L-17 40 L-25 43Z M-3 24 L5 25 L9 34 L3 35Z',
      wash(-30,25,-30,42,'#e1ba75',cream,'#a46741'),2.4);
    function lamp(x,y,s,r){
      c.save();c.translate(x,y);c.rotate(r);c.scale(s,1);
      paint('M-27 -10 L-9 -16 L8 -23 L28 -24 L25 0 L15 12 L3 18 L-21 13 L-29 1Z',ink,3.8);
      paint('M-22 -4 L-7 -12 L11 -17 L21 -16 L19 -2 Q14 14 -6 11 L-17 8Z',
        wash(0,-16,0,13,'#ffb937','#ffeb86','#fffde3','#ffa72e'),2.3,'#e58428');
      shine(c,0,-1,34,34,'#ffd85d');spot(-9,0,4.2,5.3,'#6c422c');spot(-8,0,2.4,2.4,ink);spot(-6,-2,1.5,1.6,'#ffffcd');
      line('M-17 6 L-8 9 L0 10',cream,2);c.restore();
    }
    lamp(-57,0,-.565,.36);lamp(-4,-2,1,.1);
    paint('M-47 -5 L-32 -2 L-31 12 L-27 21 L-37 18 L-44 23 L-55 20Z',
      wash(-50,8,-33,17,...field),2.2);
    paint('M-43 10 L-42 17 L-49 19Z M-37 11 L-34 10 L-31 17 L-36 17Z',ink);
    line('M-47 8 L-41 1 M-65 17 L-57 21 M5 18 L12 14 L18 9 M17 12 L20 15 L26 13',cream,2);
    line('M-19 15 L-7 18 M16 20 L23 22 M16 24 L29 30 M37 9 L29 15',field[3],2.3);
    // Patched mesh trucker cap and the sun-bleached band underneath.
    paint('M-67 -26 L-68 -41 L16 -56 L55 -21 L51 -10 L33 5 L17 -18 L2 -24 L-23 -12 L-35 -10 L-51 -20Z',
      wash(-31,-39,-27,-7,'#762d39','#ebd2a3','#873636'),3.5);
    paint('M-72 -31 L-66 -65 Q-57 -92 -20 -99 L-9 -106 L7 -103 L12 -97 Q65 -86 76 -47 L76 -21 L58 -17 L34 -11 L11 -34Z',
      wash(-43,-91,24,-15,'#ffdf95','#c79659','#76403a','#392235'),4.6);
    paint('M17 -87 L35 -80 L60 -62 L65 -46 L56 -47 L34 -33 L18 -44 L5 -40 L-5 -54Z','#9b6b46');
    line('M-3 -49 L12 -86 L22 -88 M11 -42 L37 -81 M22 -36 L46 -74 M35 -28 L57 -63 M51 -29 L64 -51 M21 -76 L61 -32 M13 -69 L45 -30 M10 -56 L30 -33 M37 -75 L65 -43','#512133',2.4);
    paint('M-59 -50 L-54 -76 L-24 -90 L2 -77 L-12 -43Z',
      wash(-17,-87,-31,-42,'#fff0ae','#dea657','#b16136'),2.4);
    paint('M-47 -63 L-42 -74 L-31 -77 L-24 -68 L-13 -71 L-31 -55 L-36 -61Z','#9c3530',1.8);
    paint('M-111 -23 L-94 -39 L-77 -49 Q-35 -59 5 -46 L48 -21 L41 -12 L-20 -26 L-75 -25 L-98 -15Z',
      wash(-43,-54,-52,-17,'#f9d991','#c58941','#783737','#331b28'),4.1);
    line('M-99 -32 L-72 -45 L-47 -48 L-17 -46 M-67 -64 L-59 -77 L-42 -87 M41 -74 L55 -60',cream,2.6);
    line('M-74 -34 L-52 -37 L-30 -34 M-23 -42 L3 -35 L22 -25 M29 -20 L34 -17','#632434',2.5);
    spot(-11,-37,3.6,2.8,blood);spot(-4,-34,1.7,2.3,blood);
  }
  function teeth(c,p){
    const {paint,line,wash}=pens(c);
    c.translate(-p.chin[0],-p.chin[1]);
    paint('M-56 54 L-45 54 L-15 48 L-4 46 L17 29 L29 29 L27 48 L-9 71 L-51 73Z',blood,2.6);
    paint('M-55 60 L-51 46 L-45 45 L-44 55Z M-42 56 L-37 46 L-32 49 L-28 56Z M-19 51 L-16 42 L-7 40 L-3 48Z M2 45 L6 35 L13 36 L13 40Z',
      wash(-28,44,-26,54,cream,'#d7aa69'),2.35);
    paint('M-59 58 L-43 54 L-30 56 L-13 47 L-6 49 L17 36 L25 26 L37 29 L29 50 L14 55 L1 68 L-13 70 L-30 81 L-51 79 L-61 66Z',
      wash(-16,49,-8,83,...field),3.8);
    line('M-56 63 L-37 59 L-31 61 M6 48 L20 38 M-48 68 L-39 66',cream,2.2);
    line('M-43 72 L-41 68 M-35 70 L-32 65 M-21 69 L-17 61 M-11 65 L-6 60 M8 54 L15 50',field[3],2.35);
  }

  function farmer(c){
    const {paint,line,wash,spot}=pens(c);
    // Faded plaid, bib and a chain scavenged from a gate.
    paint('M-65 -143 L-37 -161 L-9 -144 L16 -134 L-8 -86 L-45 -88 L-69 -122Z',
      wash(-62,-130,-14,-102,...field),4.4);
    paint('M-68 -113 L-49 -101 L-38 -86 L-20 -107 L-8 -136 L27 -141 L48 -109 L39 -53 L34 -33 L-47 -31 L-64 -51 L-83 -85Z',
      wash(-48,-124,24,-33,...cotton),4.6);
    line('M-72 -103 L-47 -48 M-57 -107 L-22 -51 M-12 -103 L11 -73 M-73 -81 L-31 -103 M-55 -61 L3 -97 M-26 -45 L13 -71',cotton[3],3);
    line('M-69 -87 L-48 -61 M-41 -78 L-1 -104 M-22 -70 L6 -91','#ea9557',2);
    paint('M-70 -132 L-41 -96 L-48 -77 L-75 -99Z M-18 -125 L-15 -144 L10 -142 L-31 -70 L-39 -92Z',
      wash(-42,-123,-21,-81,...cotton),3.7);
    paint('M-69 -71 L-50 -67 L-16 -75 L45 -93 L43 -52 L54 -16 L45 -9 L53 6 L24 1 L15 19 L-12 8 L-25 16 L-37 5 L-58 11 L-52 -4 L-73 -2 L-67 -21 L-79 -50Z',
      wash(-63,-71,51,3,...denim),4.1);
    line('M-61 -59 L-19 -66 L34 -84 M-49 -5 L-39 -6 L-35 2 M-24 8 L-13 0 M38 -1 L29 -7',denim[0],2.65);
    paint('M-90 -91 L-75 -123 L-73 -121 L-77 -97 L-61 -52 L-75 -48Z M-19 -56 L-7 -117 L-12 -131 L10 -140 L22 -136 L5 -119 L-2 -57Z',
      wash(-18,-135,6,-65,...denim),3.6);
    paint('M-52 -49 L-20 -56 L-15 -31 L-25 -17 L-46 -21Z',denim[1],2.9);
    line('M-46 -45 L-28 -49 M-38 -24 L-24 -28 M-6 -116 L-13 -72',denim[0],1.9);
    for(const [x,y] of [[-71,-59],[-12,-64]])bolt(c,x,y,5.1,cream,'#bf8753');
    chain(c,-74,-100,-55,-68,12,...steel);chain(c,-55,-68,8,-22,13,...steel);chain(c,7,-22,39,-20,12,...steel);
    spot(-35,-44,2.4,2.5,blood);
  }

  function fork(c){
    const {paint,line,spot,wash}=pens(c);
    // Grip at zero. Blades point left, so the charge can line up with a
    // target without swinging the whole torso or altering the hitbox.
    paint('M-122 -8 L60 -7 L69 -3 L69 5 L60 8 L-127 8Z',
      wash(0,-8,0,9,'#ffb873','#c77647','#7f3834','#442032'),3.6);
    line('M-100 -4 L-48 -3 L-26 -5 M16 -4 L57 -3',cream,1.9);
    paint('M-118 -13 L-88 -10 L-86 10 L-119 13 L-133 4Z',wash(-107,-14,-107,11,...steel),3.2);
    line('M-103 -10 L-104 10 M-97 -10 L-96 9',ink,2.4);
    bolt(c,-112,-2,3.8);
    paint('M-125 -8 L-126 -18 L-134 -24 L-176 -24 L-187 -26 L-179 -30 L-135 -33 L-120 -29 L-112 -16 L-109 13 L-118 29 L-131 34 L-178 31 L-187 26 L-177 22 L-132 23 L-125 17Z',
      wash(-156,-33,-158,31,...steel),3.8);
    paint('M-121 -4 L-175 -5 L-193 0 L-174 6 L-119 5Z',
      wash(-145,-6,-145,6,...steel),3.2);
    line('M-177 -28 L-132 -29 L-126 -26 M-180 -1 L-134 -1 M-172 26 L-142 27 M-118 14 L-123 25',cream,2.1);
    paint('M-166 -32 L-159 -28 L-163 -23 L-162 -11 L-166 -10 L-169 -24 L-175 -26Z M-156 -5 L-147 -2 L-149 4 L-159 6Z M-160 24 L-143 22 L-156 30Z',blood);
    // A band of dark glove over the handle anchors it to the leading palm.
    for(let i=0;i<3;i++){
      const n=-10+i*8;
      c.save();c.translate(n,0);c.rotate(-.08+i*.1);
      paint('M-5 -7 L-3 -10 L3 -9 L5 -6 L5 7 L1 12 L-5 10Z',wash(-2,-9,4,8,...field),2.1);
      line('M-3 -5 L2 -6',cream,1.65);c.restore();
    }
    spot(-169,0,1.5,2.4,blood);
  }

  function sleeve(c,p,i){
    const {paint,line,wash}=pens(c);
    const [rim,tone,shade,dark]=p.strip;
    const [x,y]=p.elbows[i];
    c.rotate(Math.atan2(y,x));c.scale(Math.hypot(x,y)/63,i?1:-.89);
    paint('M-28 3 L-26 -13 Q-15 -32 9 -26 L25 -21 L41 -15 L59 -19 L71 -12 L79 0 L72 14 L53 20 L35 18 L27 23 L17 20 L2 27 L-17 20Z',
      wash(-16,-23,-9,25,rim,tone,shade,dark),4.3);
    paint('M-18 2 L-9 -17 L11 -17 L19 -7 L12 -11 L20 2 L11 0 L18 9 L-1 3 L-2 12 L-12 11Z',tone);
    paint('M15 14 L27 2 L35 7 L42 2 L53 11 L47 15 L26 19Z',shade);
    line('M-22 -8 L-10 -21 L2 -20 M-8 -14 L4 -13 M14 -15 L23 -7 M28 -12 L35 -9 M45 -11 L63 -13',rim,2.4);
    line('M-12 10 L-3 15 L5 11 M6 13 L22 8 M34 -13 L44 -5 L56 -2 M49 2 L64 7',dark,2.1);
    if(p.gas){
      paint('M27 -23 L39 -21 L40 -6 L33 18 L35 24 L16 24 L12 17Z',wash(21,-26,34,21,...tin),3.7);
      line('M29 -19 L34 -17 L31 -5 L22 14',tin[0],2.65);
      paint('M55 -18 L65 -24 L78 -15 L84 1 L78 14 L65 20 L56 15 L59 5 L58 -5Z',
        wash(72,-21,68,17,...yellow),3);
      if(i)leak(c,1,-1,.49);
    }else if(p.farmer){
      line('M-13 -21 L-4 22 M9 -22 L12 14 M26 -15 L-24 -6 M26 6 L-14 14',dark,3.55);
      line('M-4 -21 L3 18 M-13 0 L22 -6',rim,2.25);
      paint('M31 -20 L48 -20 L42 4 L44 10 L41 21 L25 25 L21 17 L28 5 L24 1Z',
        wash(30,-19,41,20,...cotton),3.6);
      paint('M39 -17 L56 -19 L70 -16 L75 -10 L80 6 L73 14 L53 17 L46 12 L41 23 L36 17 L43 1Z',
        wash(40,-13,60,21,...field),3.1);
      line('M49 -12 L64 -12 L70 -7 M54 -7 L61 -6',cream,2.3);
      line('M45 6 L53 -2 L50 13 L64 7',field[3],2.6);
    }else{
      paint('M41 -19 L49 -24 L54 -16 L66 -23 L63 -15 L75 -14 L77 20 L68 27 L64 18 L55 28 L54 19 L44 23 L50 8 L42 2 L53 -3Z',
        wash(40,-17,73,22,...canvas),3.5);
      line('M45 -15 L53 -6 L62 -15 M46 10 L54 5 L57 17',cream,2.3);
      paint('M-13 -20 L-25 1 L-12 13 L-13 4 L2 4 L2 -9 L-4 -4Z',blood);
    }
  }

  function fore(c,p,i){
    if(i){
      const [x,y]=p.elbows[i],dx=p.grasp[0]-x,dy=p.grasp[1]-y;
      const ratio=Math.hypot(dx,dy)/Math.hypot(13.59,55.44);
      c.rotate(Math.atan2(dy,dx)-Math.atan2(55.44,13.59));c.scale(ratio,ratio);
    }
    const {paint,line,spot,wash}=pens(c);
    global.DockSuit.forearm(c,p.voice?1:0,p,!!i);
    if(!i)return;
    if(p.gas){
      paint('M-18 -9 L-4 -17 L11 -13 L22 -5 L17 11 L23 15 L13 32 L-4 39 L-16 36 L-23 23 L-19 18 L-24 13Z',
        wash(-21,32,14,-4,yellow[3],yellow[2],yellow[1],yellow[0]),3.5);
      line('M-19 29 L-8 22 L12 15 M-18 20 L-10 15 L3 14 M-9 4 L-3 12 M2 22 L13 19',yellow[2],2.6);
      line('M-5 -11 L10 -9 L16 -4 M11 7 L14 3 M-9 25 L0 22',cream,2.2);
      paint('M-16 32 L13 25 L17 34 L5 41 L-9 43Z',tin[2],2.8);
      line('M-11 38 L9 32',lime,2);
      spot(-8,51,3.1,2.5,lime);spot(-12,61,1.9,3.2,lime);
    }
    if(p.voice){
      paint('M-20 1 L-4 -19 L15 -11 L23 3 L16 17 L20 28 L8 33 L12 23 L-1 24 L-12 37 L-19 31 L-13 22 L-22 8Z',
        wash(-19,22,18,-2,canvas[3],canvas[2],canvas[1],canvas[0]),3.65);
      line('M-12 24 L-9 10 L-15 6 M-2 7 L10 3 L6 -9 M5 18 L14 11',canvas[2],2.1);
      line('M-1 -12 L12 -6 L14 1 M-3 15 L2 13',cream,2.35);
      line('M-2 56 L0 42 L3 44 L7 40',sea,1.9);
    }
  }

  function trousers(c,p){
    const {paint,line,wash}=pens(c);
    panel(c,p.cloth,'M-27 -12 L-3 -21 L18 -15 L24 -6 L28 20 L24 27 L31 33 L20 48 L19 62 L10 72 L-14 74 L-26 64 L-26 44 L-30 28 L-24 13Z',
      'M-19 0 L-7 -4 L9 6 L-5 5 L-3 15 L16 14 L1 27 L-19 22Z',
      'M-25 34 L-15 30 L-1 35 L14 28 L23 27 L16 33 L20 37 L3 48 L-9 47 L-3 41Z',
      'M-22 8 L-15 11 M-20 21 L-11 27 M-21 38 L-5 44 M-17 55 L0 56',
      'M-11 29 L1 31 L10 24 M-11 12 L0 18 L14 18 M-19 51 L-13 57');
    if(p.gas){
      line('M3 -1 L17 10 L21 23 M16 27 L22 33 L14 47',shadow,3.8);
      line('M7 0 L19 14 M17 33 L13 41',yellow[1],1.9);
    }else if(p.farmer){
      paint('M-3 -9 L22 -6 L25 18 L17 28 L-5 24 L-8 13Z',wash(-1,-10,5,21,...denim),2.6);
      paint('M-4 -9 L24 -5 L21 5 L9 8 L-6 2Z',denim[1],2.65);
      bolt(c,12,2,2.4,cream,'#b1915c');
    }else{
      paint('M-25 23 L-5 28 L28 19 L24 35 L27 45 L22 73 L14 63 L7 77 L-1 64 L-13 70 L-16 62 L-26 68 L-24 45Z',
        wash(-31,34,27,42,...p.cloth),3.7);
      line('M-22 40 L-15 51 L-9 50 M-4 60 L4 50 L16 46 M21 29 L17 35',p.cloth[2],2.4);
    }
  }

  function shin(c,p){
    const {paint,line,wash}=pens(c);
    if(p.voice){
      paint('M-13 -6 L6 -9 L15 6 L21 18 L14 22 L12 33 L7 40 L8 64 L-12 69 L-13 53 L-16 31 L-21 20 L-17 15Z',
        wash(-21,32,14,30,...ash),3.3);
      line('M-5 8 L1 18 L-2 27 M3 25 L-3 38 L0 45',ash[3],2.5);
      line('M-9 21 L-4 31 L-8 37 M-9 42 L-7 54',sea,1.8);
      paint('M-19 48 L12 41 L17 62 L-7 67 L-19 62Z',
        wash(-18,50,21,51,...canvas),3.2);
      line('M-15 53 L9 49 M-8 58 L10 54',shadow,2.2);
      return;
    }
    const t=p.cloth;
    paint('M-22 -8 L8 -11 L20 -3 L24 16 L19 29 L26 41 L16 56 L11 62 L-18 66 L-21 40 L-27 19Z',
      wash(-16,14,23,20,...t),4.1);
    line('M-22 22 L-11 24 L1 21 L19 27 M-17 34 L-1 28 L16 37',t[3],2.7);
    line('M-17 19 L-13 20 M-16 30 L-4 26 L6 30',t[0],2.4);
    paint('M-23 -7 L-15 -19 L5 -15 L13 -5 L10 11 L-5 19 L-24 15 L-30 5Z',
      wash(-18,-16,11,14,...(p.gas?tin:oil)),3.9);
    line('M-24 1 L-16 -11 L0 -10 M-19 6 L-9 0',p.gas?tin[0]:oil[0],2.1);
    bolt(c,1,7,3.1);
    paint('M-27 33 L6 39 L21 32 L26 48 L20 63 L-11 71 L-23 63Z',
      wash(-22,43,20,44,...p.shoe),3.45);
    line('M-22 41 L0 46 L21 40 M-14 62 L16 54',p.gas?yellow[1]:denim[0],2.6);
    line('M-4 42 L-4 61 M6 44 L10 57',ink,2.6);
  }

  function waist(c,p){
    const {paint,line,wash}=pens(c);
    const t=p.cloth;
    paint('M-41 -12 L-25 -25 L14 -24 L39 -14 L45 1 L33 17 L15 23 L-5 18 L-26 25 L-46 12Z',
      wash(-29,-20,22,17,...t),4.1);
    paint('M-47 -15 L-9 -15 L33 -21 L40 -10 L15 0 L-21 3 L-45 -3Z',shadow,2.9);
    line('M-33 -9 L-13 -10 M15 -9 L34 -15 M-32 10 L-20 13 M12 14 L32 9',t[0],2.1);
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
    put('waist',-53,-31,104,72,waist);
    if(p.voice)put('tie',-16,-11,35,94,clasp);
    if(p.farmer)put('fork',-201,-39,278,82,fork);
    yield;
    for(let i=0;i<2;i++){
      put('sleeve'+i,-87,-41,179,128,c=>sleeve(c,p,i));
      put('fore'+i,-97,-38,187,172,c=>fore(c,p,i));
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
    paint,voice:true,home:[18,-138],eye:[-72,-162],hip:2.4,drop:1.65,stride:136,cheek:-1.47,
    shoulders:[[-61,-90],[21,-112]],elbows:[[-49,39],[46,38]],grasp:[55,107],chin:[25,32],
    upper:58,lower:62,face:ash,cloth:['#ddc9b2','#94878d','#625367','#362439'],strip:canvas,steel,shoe:oil
  });
  register('raider',{
    paint,farmer:true,home:[21,-140],eye:[-87,-167],hip:3.12,drop:1.75,stride:142,cheek:-1.4,
    shoulders:[[-71,-93],[25,-110]],elbows:[[-47,25],[45,45]],grasp:[62,109],chin:[24,33],
    upper:59,lower:58,face:field,cloth:denim,strip:cotton,steel,shoe:['#ca964f','#8a4532','#572a33','#291822'],cap:true
  });
})(window);