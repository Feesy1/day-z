// Angled skulls for the fast infected. Coordinates are measured from the
// visible eye, which also anchors aim, hits and the launch of the head.
(function(global){
  'use strict';
  const unit=.351;
  const {pens}=global.DockFaces;
  const ink='#170f1d',maroon='#4d2028',cream='#ffedbf',red='#aa2d2c';
  const colors={
    runner:{face:['#ffddac','#c68c6d','#874c41','#452635'],glare:['#fffbab','#ffbe37','#ff3a12','#a11b21']},
    scientist:{face:['#fff1c9','#c7b995','#81726d','#493648'],glare:['#fffff0','#c3fff4','#45c8df','#15558b']},
    bucket:{face:['#fbe2a3','#baa275','#80644e','#463342'],glare:['#fffcbc','#ffd26a','#fb911d','#a12c23']},
    exploder:{face:['#ffce87','#ba7756','#834142','#412137'],glare:['#ffffb3','#ffc430','#ff6412','#d9230e']},
    leaper:{face:['#f4edbf','#bbbd82','#647568','#32304a'],glare:['#fff8ff','#f998ff','#b839ff','#702bc7']}
  };
  function iris(c,x,y,k,light,tilt,small){
    const {paint,line,spot,wash}=pens(c);
    const [white,fill,edge,low]=light;
    c.save();c.translate(x,y);c.rotate(tilt);c.scale(k,small?k*1.36:k);
    const socket=small?'M-14 -16 Q-23 4 -14 11 L-5 16 L11 9 L19 -1 L17 -14 L4 -21Z':
      'M-29 -6 Q-25 16 -7 18 Q12 19 24 6 L28 -6 L25 -21 L8 -24 L-12 -13Z';
    paint(socket,wash(-4,-15,3,14,ink,low,maroon),3.7);
    const shape=small?'M-12 -9 Q-15 0 -8 8 L1 11 Q18 6 13 -7 L2 -15Z':
      'M-22 -3 Q-19 10 -7 12 Q14 14 19 1 Q23 -9 16 -17 Q-5 -16 -22 -3Z';
    paint(shape,wash(0,-17,-1,18,edge,fill,white,edge),2.3,edge);
    const lamp=c.createRadialGradient(-4,-2,2,-1,-1,34);
    lamp.addColorStop(0,fill+'a2');lamp.addColorStop(.58,edge+'77');lamp.addColorStop(1,edge+'00');
    spot(0,-1,36,33,lamp);
    c.save();c.clip(new Path2D(shape));
    spot(-6,-2,11,12,white+'a2');
    spot(-9,-1,3.8,5.3,low);
    spot(-10,-2,1.5,2.1,ink);
    spot(-6,-4,1.84,2.13,'#fffada');
    line('M-16 5 Q-11 13 1 11',white,2.3);
    c.restore();c.restore();
  }

  function threat(c,key){
    const jump=key==='leaper';
    const {paint,line,wash,spot}=pens(c);
    const {face,glare}=colors[key];
    const [light,flesh,mid,deep]=face;
    const dome=wash(-52,-53,51,43,light,flesh,mid,deep);
    const skull=jump?'M-65 4 Q-69 -38 -39 -57 Q-9 -81 21 -70 Q59 -52 63 -23 Q72 4 57 17 L44 25 L47 34 L32 53 L20 69 L13 68 L-7 32 L-46 44 L-61 36Z':
      'M-68 1 Q-74 -28 -52 -55 L-30 -70 Q18 -82 51 -54 L66 -34 L67 -4 L56 20 L57 32 L47 36 L41 56 L23 68 L0 60 L-5 27 L-45 33 L-59 31 L-68 20Z';
    paint(skull,dome,4.6);
    paint('M10 -55 Q57 -44 64 -33 L58 -5 L32 26 L42 23 L28 47 L10 54 L-6 34 L5 21 L19 12 L20 -13Z',
      wash(36,-44,22,18,mid,deep,ink));
    paint('M-62 -14 L-54 -34 L-28 -51 L-2 -58 L-20 -40 L-6 -44 L-19 -30 L-14 -23 L-33 -6Z',light+'d8');
    paint('M-41 -20 L-36 -30 L-46 -28 L-25 -45 L-28 -38 L1 -50 L-11 -31 L-3 -32 L-23 -21 L-36 -5Z',mid+'ba');
    paint('M-68 -16 L-60 -12 L-38 -5 L-30 -1 L-13 -6 L31 -34 L40 -27 L15 10 L-9 22 L-20 23 L-32 19 L-47 27 L-62 19Z',deep);
    // Outer cheekbone catches the key light. Short hatching curves
    // around its plane instead of repeating straight detail marks.
    paint('M6 17 Q18 14 24 4 L34 0 L28 13 L14 26 L21 27 L15 37 L3 36 L-14 26Z',
      wash(16,6,9,38,light,flesh,mid),2.4);
    paint('M19 48 L29 37 L29 25 L43 11 L53 15 L49 25 L35 35 L31 49 L27 55Z',mid);
    line('M39 16 L28 27 L26 33 M17 18 L14 22 M12 20 L8 24',deep,2.1);
    line('M23 13 L15 20 L11 20 M-57 -27 L-51 -36 L-43 -38',light,2.3);
    // Recess behind the upper teeth, tongue and back molars.
    paint('M-58 27 L-41 19 L-12 11 L3 18 L18 26 L25 42 L17 56 L0 66 L-30 75 L-51 63 L-44 48Z',
      wash(-33,23,-14,68,'#130e1b','#2c0f1b',maroon,'#100d17'),3.6);
    paint('M-53 42 L-49 57 L-40 65 L-39 49 L-30 41Z',maroon);
    paint('M-45 57 Q-33 42 -20 48 L-11 52 L-3 50 L6 49 L-15 65 L-33 67Z',wash(-36,46,-28,67,'#c54f46',red,maroon),2.1);
    line('M-37 52 L-32 50 L-27 51 M-22 55 L-17 58','#ff9066',1.8);
    const enamel=wash(-24,17,-16,44,'#88635a',cream,'#dfba88');
    paint('M-56 34 L-46 29 L-42 41 L-49 44Z M-41 26 L-33 24 L-30 32 L-32 38 L-38 38Z M-28 22 L-18 17 L-18 29 L-22 36 L-27 34Z M-15 16 L-4 18 L2 27 L-4 32 L-11 28Z M4 24 L14 32 L11 41 L4 35Z',
      enamel,2.6);
    if(jump){
      paint('M-48 38 L-44 51 L-41 45 L-43 35Z M-18 25 L-13 40 L-9 37 L-9 23Z M0 26 L5 38 L8 32Z',
        wash(-19,25,-24,47,'#9b8272','#e1e9ab','#f4e3bf'),2.1);
      line('M-14 27 L-12 34 M-47 41 L-45 44','#f9f4ce',1.45);
    }
    else paint('M-54 36 L-47 33 L-46 40 L-50 47Z M-14 20 L-6 20 L-7 32 L-13 37Z',cream,1.9);
    // Deep sockets lead into a pinched nasal bridge.
    paint('M-69 7 L-63 -10 L-44 1 L-32 -5 L-24 13 L-20 21 L-34 25 L-49 39 L-59 40 L-62 33Z',flesh,2.7);
    iris(c,-54,9,jump?.68:.615,glare,.39,true);
    iris(c,jump?1:-3,jump?1:-1,jump?.868:1.04,glare,jump?-.394:-.23,false);
    // The brow sits on top of each iris like a visor.
    paint(jump?'M-66 -22 L-49 -20 L-33 -9 L-18 -16 L18 -42 L37 -37 L22 -30 L32 -28 L-7 -12 L-28 7 L-37 7 L-49 -4 L-62 -7Z':
      'M-69 -20 L-59 -15 L-52 -21 L-39 -8 L-27 -12 Q-8 -25 4 -38 L29 -41 L19 -31 L30 -30 L18 -23 L-7 -14 L-22 -1 L-30 7 L-37 8 L-50 -2 L-66 -4Z',
      wash(-39,-30,-24,2,light,flesh,mid),3.8);
    paint('M-32 -4 L-14 -14 L-6 -25 L0 -24 L17 -35 L-1 -17 L-14 -13Z M-66 -13 L-47 -5 L-55 -13Z',light);
    line('M-41 -16 L-35 -11 M-25 -20 L-22 -16 M-10 -25 L-5 -21 M0 -32 L6 -29 M5 -35 L10 -32',deep,2.1);
    paint('M-40 1 L-34 8 L-26 5 L-19 15 L-3 20 L-3 25 L-27 24 L-46 35 L-59 36 L-47 26Z',
      wash(-41,9,-36,31,light,flesh,mid),2.5);
    paint('M-42 13 L-38 9 L-40 24 L-50 28 L-46 22Z M-34 11 L-24 19 L-31 22 L-36 19Z',ink);
    line('M-43 5 L-46 16 M-19 18 L-13 21',light,2.45);
    line('M-32 26 L-29 28 M-38 27 L-36 31 M-46 32 L-44 34',deep,1.9);
    if(!jump){
      // A healed tear in the cheek and two sunlit bits of metal.
      paint('M32 6 L28 18 L17 27 L19 32 L9 36 L7 45 L3 40 L5 32 L0 30 L17 23 L17 18 L29 13Z',red);
      line('M9 29 L16 27 L20 23 M22 22 L25 19','#ff7e4f',2.2);
      spot(25,4,2.4,1.9,red);spot(18,34,2,2.2,maroon);
    }else{
      paint('M10 19 L25 13 L39 -4 L43 1 L36 18 L28 22 L22 33 L12 33 L17 27 L5 29Z',
        wash(19,10,32,31,'#ccd892',mid,deep),2.3);
      paint('M10 24 L28 18 L36 9 L32 16 L26 19 L18 26Z',light);
      line('M24 -5 L21 6 L28 3 L22 14 L12 23 M32 9 L23 23 L24 31','#361f4d',3);
      line('M24 7 L21 14 L12 23 M29 16 L24 24','#b55fea',1.8);
    }
    paint('M44 3 Q51 -24 69 -20 Q92 -11 73 12 L62 22 L49 22 L41 15Z',
      wash(49,-17,64,16,light,flesh,mid),3.9);
    paint('M49 4 Q57 -17 69 -11 L70 -5 L62 -4 L63 2 L55 13 L50 12 L55 4Z',deep);
    line('M46 8 L49 16 L57 18 M58 -13 L64 -15',light,2.3);
    if(jump){
      paint('M57 -12 L72 -16 L84 -31 L80 -8 L68 5 L68 -5 L56 0Z',
        wash(71,-20,79,6,light,mid,deep),3.1);
      line('M64 -8 L74 -11 L80 -18',deep,2.4);
      line('M-34 40 L-32 43 M-21 38 L-19 41',deep,2.5);
    }
    if(!jump){
      for(const [x,y] of [[63,18],[71,12]]){
        spot(x,y,5.4,5.4,ink);spot(x,y-1,3.8,3.8,'#ce8963');spot(x-1,y-2,1.9,1.9,cream);
      }
    }
    if(jump)hood(c);
    else quiff(c);
  }

  function quiff(c){
    const {paint,line,wash}=pens(c);
    // Asymmetrical rusty crest. Spines follow one sweep from the temple
    // to the crown, with a much shorter buzz cut over the ear.
    paint('M-65 -20 L-73 -21 L-64 -33 L-71 -37 L-62 -40 L-68 -53 L-46 -52 L-43 -72 L-36 -61 L-17 -93 L-16 -75 L9 -109 L7 -88 L44 -106 L31 -89 L73 -91 L57 -79 L86 -72 L69 -62 L90 -50 L73 -40 L78 -29 L68 -33 L65 -22 L51 -16 L45 -3 L37 -16 L26 -16 L31 -30 L19 -30 L30 -42 L9 -40 L17 -51 L-15 -39 L-12 -49 L-29 -32 L-32 -44 L-45 -30 L-46 -40 L-59 -25Z',
      wash(-16,-97,22,-24,'#eb9953','#73362b','#392132','#1e1528',ink),4.4);
    paint('M-49 -56 L-44 -67 L-43 -56 L-27 -69 L-19 -83 L-21 -69 L-9 -78 L1 -95 L-5 -76 L17 -90 L9 -80 L35 -88 L19 -78 L51 -82 L39 -71 L-2 -60 L8 -70 L-15 -61 L-12 -71 L-33 -54 L-31 -66Z',
      wash(-25,-85,14,-63,'#ffecb3','#e47a3e','#a74834'));
    paint('M19 -56 L62 -70 L51 -62 L73 -55 L57 -53 L70 -41 L43 -43 L51 -35 L37 -37 L24 -53Z',
      wash(30,-59,52,-41,'#382130','#625065','#271c31'));
    paint('M-39 -42 L-35 -53 L-34 -47 L-14 -64 L-21 -48 L0 -60 L-5 -54 L19 -62 L4 -49 L-15 -43 L-9 -50 L-29 -36 L-29 -45Z',ink);
    line('M-61 -49 L-53 -44 M-44 -57 L-41 -60 M-27 -71 L-24 -76 M-7 -81 L3 -97 M15 -90 L31 -98 M38 -86 L55 -88','#ffe5a7',2.4);
    line('M-10 -69 L-3 -74 M3 -73 L31 -83 M13 -69 L45 -79 M54 -69 L69 -68','#ff9d59',2.2);
    line('M38 -38 L49 -43 L46 -38 L60 -39 L51 -30 M36 -25 L43 -25 M58 -28 L65 -34','#514053',2.6);
    line('M34 -15 L34 -11 M39 -7 L38 -3 M33 -7 L32 -3','#281b27',1.9);
  }
  function hood(c){
    const {paint,line,wash}=pens(c);
    // Two rows of folded cloth catch the colour of the charged eyes.
    paint('M-56 -41 L-65 -68 L-51 -58 L-43 -90 L-24 -79 L-20 -98 L-1 -88 L27 -100 L23 -86 L47 -92 L46 -78 L77 -84 L64 -68 L88 -63 L75 -55 L84 -49 L75 -40 L79 -27 L64 -21 L47 -12 L42 -2 L28 -16 L28 -48Z',
      wash(-27,-96,37,-31,'#b1aad0','#64547d','#34204f','#170f26'),4.6);
    paint('M-44 -81 L-32 -75 L-36 -70 L-18 -74 L-18 -92 L-7 -82 L9 -78 L7 -84 L19 -90 L13 -79 L34 -84 L28 -74 L59 -81 L39 -65 L-10 -55 L-8 -63 L-51 -52Z',
      wash(-22,-94,8,-71,'#e3cebe','#8a78a9','#3a2a57'));
    paint('M-72 -2 L-68 -31 L-58 -53 Q-6 -73 31 -67 Q60 -64 78 -40 L76 -21 L64 -21 L44 -29 L21 -29 L8 -33 L-21 -28 L-47 -19 L-60 -5Z',
      wash(-68,-33,62,-57,'#9b69b1','#633674','#4b275f','#351a4c','#1f1436'),4);
    paint('M-64 -31 Q-24 -59 15 -56 L-1 -53 Q27 -52 55 -38 L23 -42 L0 -40 L7 -46 L-23 -41 L-44 -28 L-33 -37 L-63 -15Z','#a763bd');
    line('M-61 -46 Q-40 -58 -17 -61 M-41 -83 L-36 -80 M-20 -91 L-16 -85 M7 -88 L18 -92','#edd3d9',2.6);
    line('M-25 -49 L-9 -52 L-5 -57 M4 -57 L27 -53 M45 -47 L57 -44 M-63 -37 L-55 -41','#d091d2',2);
    line('M7 -34 L15 -43 L19 -40 L27 -48 M50 -30 L42 -44 M62 -31 L55 -41','#311b44',2.2);
    paint('M-38 -19 L-27 -37 L-35 -40 L-21 -55 L-24 -46 L-16 -42 L-33 -22Z',cream);
  }
  function bite(c,key){
    const {paint,line,wash}=pens(c);
    const [light,flesh,mid,dark]=colors[key].face;
    const jump=key==='leaper';
    paint('M-46 60 L-35 48 L-23 51 L-10 42 L3 42 L16 31 L29 26 L34 43 L19 58 L-15 76Z',maroon,2.9);
    paint('M-51 63 L-51 54 L-46 52 L-41 56 L-38 62 L-44 66Z M-34 60 L-37 52 L-31 50 L-26 52 L-24 59Z M-23 55 L-27 47 L-21 45 L-15 53Z M-12 51 L-14 40 L-8 39 L-1 48Z M4 42 L1 34 L7 34 L12 38Z',
      wash(-35,47,-27,62,cream,'#b37a61'),2.1);
    paint(jump?'M-59 67 L-47 60 L-32 58 L-18 50 L2 45 L18 33 L34 27 L29 46 L13 58 L-24 73 L-46 81 L-58 78Z':
      'M-56 64 L-43 58 L-28 55 L-18 51 L-8 52 L3 43 L17 37 L25 23 L37 27 L35 45 L10 62 L-7 65 L-28 79 L-51 80 L-55 73Z',
      wash(-16,49,-7,77,light,flesh,mid,dark),3.6);
    paint('M-50 67 L-34 63 L-19 57 L-27 64 L-43 71 L-48 71Z',light);
    paint('M-33 75 L-24 70 L-20 66 L-11 65 L1 54 L-2 61 L18 49 L27 40 L17 53 L7 59 L-12 66 L-22 75Z',dark);
    line('M-51 62 L-36 60 M-32 59 L-24 56 M14 41 L23 35',cream,2.4);
    line('M-43 72 L-41 76 M-39 70 L-37 74 M-33 69 L-31 72 M-27 67 L-25 69',mid,1.6);
    if(!jump){
      paint('M-6 55 L4 47 L8 46 L1 53 L4 56 L-5 60 L-8 66 L-10 61Z',red);
      line('M-19 64 L-16 67 M-15 62 L-12 65','#512131',2.1);
    }
  }

  function fissure(c,key){
    const {paint,line,wash}=pens(c);
    const [rim,tone,mid,deep]=colors[key].face;
    const lab=key==='scientist',fire=key==='exploder';
    const skin=wash(-43,-45,47,29,rim,tone,mid,deep);
    const skull=lab?
      'M-56 -12 Q-70 -55 -36 -69 Q-3 -86 32 -60 Q64 -44 58 -12 L48 10 L42 15 L43 42 L23 69 L13 69 L-5 41 L-40 41 L-56 34Z':
      fire?'M-65 -3 Q-67 -54 -40 -70 Q-17 -86 24 -71 Q52 -64 60 -27 L62 -13 L44 15 L49 22 L41 42 L44 53 L20 74 L1 42 L-37 34 L-59 12Z':
      'M-64 -2 Q-75 -43 -45 -63 Q-22 -80 10 -77 Q58 -71 63 -26 Q69 -1 52 13 L45 31 L48 45 L28 68 L18 73 L-5 41 L-54 39 L-61 24Z';
    paint(skull,skin,4.4);
    // Temple, zygomatic arch and the hollow under the visible ear.
    paint('M-16 -57 L22 -56 L43 -37 L39 -19 L31 -14 L25 -21 L12 -11 L19 8 L9 14 L3 22 L11 29 L19 31 L12 33 L2 31 L26 61 L38 43 L35 35 L40 24 L28 16 L41 12 L49 -11 L53 -49 L22 -67Z',mid);
    paint('M21 -44 L38 -32 L42 -11 L33 -13 L36 3 L29 19 L25 15 L22 21 L19 10 L26 -11 L17 -24 L16 -31 L35 -23Z M36 32 L32 38 L18 34 L33 47 L45 29 L46 14 L33 18Z',deep);
    paint('M39 -6 Q53 -29 70 -17 Q83 -4 68 13 L58 17 L52 27 L41 27 L35 20 L36 11',
      wash(49,-17,54,23,rim,tone,mid,deep),3.7);
    paint('M44 3 L51 -9 Q64 -18 66 -4 L61 0 L54 2 L55 10 L47 15 L42 14 L47 7Z',deep,2.1);
    line('M46 -2 Q54 -14 61 -12 M48 19 L52 13 M42 27 L35 26 M35 31 L40 35',rim,2.3);
    line('M66 2 L60 11 L57 13 M30 27 L21 31 L15 28 M13 16 L10 23 M15 18 L14 24',deep,1.9);
    // Recessed mouth. Its far lip has to extend behind the hinged lower jaw.
    paint('M-51 26 L-37 21 L-20 23 L-10 18 L9 23 L18 34 L21 44 L4 54 L-24 64 L-49 61 L-54 52Z',
      wash(-33,28,-27,62,'#1d0f18','#220e19','#561723'),3.1);
    paint('M-49 57 L-41 48 L-33 50 Q-18 40 -16 53 L-4 52 L-13 62 L-44 66Z',fire?'#e35221':'#b0373c',2.4);
    line('M-34 51 L-27 49 M-46 56 L-42 54','#ee8969',2.6);
    paint('M-60 12 L-37 7 L-29 13 L-19 9 L-1 16 L15 16 L13 24 L19 30 L14 34 Q5 24 -7 25 L-22 30 L-38 28 L-54 37 L-62 28Z',
      wash(-33,10,-29,36,rim,tone,mid),2.6);
    const teeth=lab?'M-54 31 L-46 27 L-43 38 L-46 42 L-50 37Z M-39 28 L-34 28 L-33 33 L-38 35Z M-28 29 L-21 27 L-19 35 L-25 34Z M-17 27 L-9 24 L-4 35 L-13 39Z M-7 24 L4 25 L7 30 L1 33Z':
      fire?'M-55 33 L-47 28 L-43 44 L-51 40Z M-46 27 L-35 26 L-34 35 L-39 40Z M-30 28 L-18 27 L-23 42 L-28 38Z M-16 26 L-6 24 L-4 40 L-12 33Z M-4 24 L5 25 L8 33 L1 33Z':
      'M-55 32 L-46 27 L-41 35 L-49 40Z M-41 27 L-33 27 L-32 35 L-37 35Z M-28 28 L-19 27 L-18 34 L-24 37Z M-13 25 L-3 23 L-2 31 L-11 34Z M0 24 L8 26 L12 30 L4 34Z';
    const tooth=fire?wash(-35,27,-32,41,'#57262c','#260f1b','#ff8123'):wash(-11,25,-9,39,'#9b6160',cream,'#d7aa83');
    paint(teeth,tooth,2.2);
    paint('M-42 1 L-32 -9 L-27 -2 L-28 13 L-21 17 L-30 19 L-34 16 L-37 22 L-46 20 L-53 24 L-53 16Z',
      wash(-46,7,-24,14,rim,tone,deep),2.1);
    paint('M-48 18 L-42 11 L-40 18 L-44 19Z M-35 14 L-31 13 L-27 17 L-32 17Z',ink);
    line('M-48 12 L-42 5 M-37 12 L-32 8 M-22 22 Q-8 12 6 19',rim,1.9);
    line('M-12 13 L-5 10 M2 23 L10 28 M-56 24 L-55 26',deep,1.9);
    if(lab){
      lenses(c,colors[key]);
      return;
    }
    iris(c,-58,2,fire?.94:.78,colors[key].glare,.09,true);
    iris(c,-4,-1,fire?1.07:.94,colors[key].glare,.066,false);
    paint('M-68 -21 L-58 -19 L-55 -17 L-48 -15 L-38 -9 L-41 -2 L-49 -10 L-63 -15Z M-36 -9 L-30 -19 L-24 -20 L-18 -26 L-6 -29 L-4 -32 L13 -29 L21 -24 L2 -24 L-9 -21 L-17 -16 L-26 -13 L-29 -6Z',
      wash(-43,-30,-24,-7,rim,tone,mid),2.9);
    line('M-29 -17 L-16 -27 L-6 -29 M-61 -20 L-51 -17 M-23 11 L-13 18 L-1 18',rim,2.2);
    line('M-46 -16 L-38 -13 L-38 -17 M-25 -26 L-12 -34 M16 11 L10 16 L3 17 M-52 7 L-43 8',deep,1.8);
    if(fire)ember(c);
    else bruised(c);
  }

  function lenses(c,p){
    const {paint,line,spot,wash}=pens(c);
    // The flyaway locks taper in the same direction as the swinging tie.
    paint('M-54 -18 L-72 -34 L-65 -37 L-79 -59 L-62 -54 L-64 -73 L-54 -68 L-41 -96 L-35 -86 L-8 -111 L-10 -98 L26 -109 L23 -100 L62 -103 L45 -90 L89 -83 L71 -72 L104 -61 L81 -54 L101 -38 L72 -35 L87 -21 L62 -23 L49 -16 L39 1 L30 -9 L31 -34 L12 -52 L-1 -51 L-22 -35 L-30 -30 L-41 -45 L-48 -40Z',
      wash(-12,-107,42,-20,'#fff6df','#dad9dd','#948baf','#473d62','#241931'),4.1);
    paint('M-28 -44 L-42 -61 L-40 -84 L-33 -77 L-33 -55 L-30 -64 L-21 -81 L-14 -87 L-24 -63 L-7 -79 L21 -91 L-13 -65Z M-18 -53 L8 -78 L50 -84 L31 -74 L5 -65 L47 -68 L72 -60 L39 -59 L20 -62 L4 -58 L21 -55 L13 -54 L-5 -54Z','#f4e9dc');
    paint('M20 -58 L47 -60 L69 -49 L42 -52 L28 -49 L54 -47 L78 -38 L52 -40 L41 -36 L38 -21 L34 -29 L33 -44Z M-49 -64 L-47 -50 L-57 -56 L-67 -55 L-55 -41 L-54 -32 L-61 -38Z','#504062');
    line('M-39 -46 L-45 -63 L-42 -84 M-27 -57 L-19 -78 L-12 -88 M0 -82 L13 -90 L32 -95 M56 -80 L71 -80 M-59 -47 L-70 -55','#fff9de',3);
    line('M-50 -43 L-50 -53 M-24 -42 L-18 -53 L-6 -62 M28 -64 L50 -64 M44 -32 L61 -32 M29 -50 L37 -44 L52 -46','#443a59',1.9);
    paint('M-57 -19 L-52 -30 L-40 -22 L-39 -17 L-33 -17 L-31 -28 L-16 -23 L1 -36 L14 -31 L-7 -21 L-37 -11Z',p.face[1],2);
    // Bent steel frame. Two broken sight lines meet inside the near lens.
    paint('M-69 7 L-65 -4 L-32 -11 L20 -13 L44 -13 L53 -20 L55 -10 L25 -5 L-46 6Z',
      wash(-58,-17,-52,3,'#e1fff0','#57838b','#222637'),3.5);
    function lens(x,y,w,h,near){
      c.save();c.translate(x,y);c.rotate(-.16);
      spot(0,0,w+3,h+4,ink);spot(0,-1,w,h,'#52778c');
      spot(-1,-1,w-2,h-3,'#1b2435');
      spot(-1,0,w-5,h-6,wash(-13,-16,11,19,'#fffce7','#89f4ef','#35beda','#147395'));
      spot(-5,-1,w*.49,h*.51,'#f8ffedb9');
      spot(-7,-3,3.8,5.2,'#17415c');spot(-5,-5,1.9,2.1,'#fafef4');
      line(near?'M-22 -14 Q-10 -30 11 -23 M21 -17 L24 -11':'M-14 -10 Q-6 -23 6 -19',cream,2.5);
      if(near){
        paint('M-14 -13 L-5 -19 L-18 -3 L-21 -6Z M-19 0 L-1 -18 L6 -16 L-14 3Z M0 17 L15 4 L12 12 L8 17Z','#fffeeaad');
        line('M3 19 L0 11 L7 6 L3 1 L12 -3 L14 -12 L19 -15 M7 6 L16 10 M3 1 L-3 -3 L-4 -9','#20374e',1.9);
        line('M1 12 L10 5 M-12 13 L-5 17','#c6ffff',1.4);
      }else line('M-6 13 L6 11 L11 4 M-11 -7 L-8 -12','#caffff',2.2);
      c.restore();
    }
    lens(-55,4,19,23,false);lens(-4,-5,28,27,true);
    paint('M-38 4 L-39 -3 L-30 -7 L-27 -4 L-28 1 L-35 0Z','#93c2cc',2.3);
    paint('M14 18 L28 1 L25 13 L33 12 L23 23 L23 35 L18 26 L11 24Z',red);
    line('M16 21 L22 16 M-31 16 L-33 11','#fff1c8',1.7);
  }

  function bruised(c){
    const {paint,line,spot,wash}=pens(c);
    // Flat of the impact and two rows of sutures under the hard hat.
    paint('M-29 -58 L-3 -71 L34 -60 L55 -33 L44 -21 L42 -30 L32 -28 L34 -40 L22 -37 L20 -48 L17 -42 L10 -56 L-9 -63Z',
      wash(-16,-67,44,-34,'#c7aa7b','#76645b','#433344'));
    paint('M-49 -42 Q-37 -65 -12 -69 L8 -67 L-22 -62 L-35 -51 L-33 -40 L-41 -48Z','#f3d695');
    paint('M7 16 L22 6 L17 13 L23 15 L17 21 L23 25 L18 37 L13 32 L9 23 L7 26 L1 21Z',red);
    line('M-50 -40 L-26 -45 L-23 -50 L-7 -50 L0 -58 M-13 22 L-1 20',maroon,3.8);
    line('M-42 -46 L-38 -36 M-34 -48 L-30 -39 M-24 -53 L-19 -42 M-14 -55 L-12 -46 M-5 -57 L0 -50',ink,2.4);
    for(const [x,y] of [[-56,-28],[-21,-60],[11,-42],[51,-26],[35,14]]){
      spot(x,y,2,2.35,'#623d3e');
      spot(x+4,y-5,1.35,1.35,'#86644c');
    }
    line('M-55 -24 L-49 -25 M-54 -33 L-49 -37 M-17 -41 L-9 -41 L-4 -46 M20 34 L23 27',cream,1.6);
  }

  function hardHat(c,loose){
    const {paint,line,spot,wash}=pens(c);
    if(loose){
      // A rotating dark lining becomes visible on the loose prop only.
      paint('M-91 -25 Q-1 -51 88 -18 Q76 0 27 -3 Q-66 4 -91 -25Z',
        wash(-61,-38,55,-1,'#270e16','#883b21','#2c1521'),4);
      line('M-53 -13 Q-31 -5 1 -11 M56 -8 L73 -12','#d2681e',2.2);
    }
    paint('M-75 -32 Q-76 -80 -37 -99 L-24 -103 L-18 -109 L10 -110 L15 -106 Q62 -105 76 -61 L81 -33 L76 -21 L24 -21 L-3 -28Z',
      wash(-59,-92,59,-33,'#ffe58f','#ffa337','#e46814','#a63a22','#662536'),4.1);
    paint('M-60 -55 L-55 -70 Q-37 -102 4 -102 L-21 -93 L-28 -86 L-41 -83 L-47 -68 L-51 -65 L-50 -60Z',
      '#fff4af');
    paint('M-47 -53 Q-26 -93 -1 -91 L-16 -84 L-15 -79 L21 -91 L9 -84 L33 -88 L47 -80 L29 -78 L23 -73 L-5 -78 L-11 -64 L-34 -66Z','#ffd056');
    paint('M17 -82 L40 -80 L57 -68 L64 -53 L56 -58 L44 -55 L35 -62 L28 -53 L25 -58 L13 -49 L0 -56 L7 -58 L-12 -62 L17 -63 L35 -71Z','#ce5019');
    paint('M-2 -104 L11 -110 L24 -103 Q-5 -91 -18 -68 L-23 -49 L-29 -47 L-35 -48 Q-27 -87 -2 -104Z',
      wash(-18,-92,1,-62,'#fee588','#ffae3c','#e85614'),3.1);
    line('M-28 -54 Q-21 -90 4 -104 M-54 -73 Q-40 -95 -21 -99 M43 -94 L57 -82','#fff4ba',2.7);
    line('M-71 -38 Q-55 -51 -28 -52 M-17 -52 Q27 -57 72 -37','#813221',3);
    paint('M-93 -27 L-89 -35 Q-66 -49 -19 -47 Q45 -48 88 -28 L88 -20 L79 -13 L44 -17 Q-13 -33 -65 -24 L-86 -20Z',
      wash(-15,-45,-18,-17,'#ffd658','#ee8214','#9d3a1c','#481c23'),4);
    line('M-83 -34 Q-50 -44 3 -41 M23 -39 L39 -37 M62 -29 L81 -24','#ffe289',2.6);
    line('M-66 -28 L-47 -32 L-23 -34 M-76 -37 L-68 -40 M14 -30 L34 -28 M54 -25 L72 -21','#682029',2);
    paint('M28 -63 L35 -75 L45 -71 L48 -63 L62 -60 L58 -52 L68 -46 L50 -49 L47 -45 L34 -50 L38 -58Z','#772024');
    line('M33 -63 L38 -68 L47 -58 M55 -49 L52 -48','#e3481a',2.2);
    for(const [x,y] of [[-61,-43],[-31,-48],[1,-47],[24,-45],[67,-34]]){
      spot(x,y,4.1,3.7,'#5e261c');
      spot(x-.4,y-.5,2.35,2.35,'#e49338');
      spot(x-1,y-1.6,.92,.92,cream);
    }
  }

  function helmet(){
    const a=document.createElement('canvas');
    a.width=194;a.height=113;
    const c=a.getContext('2d');
    c.translate(100,112);
    hardHat(c,true);
    return a;
  }

  function ember(c){
    const {paint,line,spot,wash}=pens(c);
    // Singed crest, the glow travels up into the roots.
    paint('M-67 -14 L-78 -29 L-70 -28 L-87 -58 L-67 -47 L-73 -81 L-51 -65 L-50 -100 L-34 -83 L-22 -107 L-6 -90 L19 -113 L20 -97 L60 -111 L52 -96 L81 -96 L64 -80 L95 -64 L81 -56 L89 -32 L73 -37 L69 -27 L76 -17 L58 -22 L44 -13 L39 -1 L31 -9 L28 -37 L19 -48 L-4 -45 L-22 -50 L-39 -34 L-56 -48 L-63 -31Z',
      wash(-33,-95,27,-26,'#d18449','#71363a','#3e2233','#21162a'),4.5);
    paint('M-36 -69 L-35 -56 L-56 -81 L-47 -78 L-47 -90 L-34 -75 L-30 -80 L-28 -99 L-23 -81 L-10 -64 L0 -78 L13 -84 L10 -99 L24 -90 L48 -102 L20 -79 L19 -71 L62 -90 L37 -63 L17 -64 L25 -75 L-1 -63 L-10 -69 L-20 -60 L-23 -52Z','#814439');
    paint('M-63 -58 L-68 -72 L-49 -56 L-44 -52 L-47 -61Z M-30 -72 L-23 -92 L-22 -74 L-16 -72 L-18 -62Z M-4 -70 L6 -91 L11 -103 L12 -83Z M10 -80 L28 -92 L44 -100 L26 -83Z M30 -55 L49 -70 L79 -69 L55 -61 L67 -54 L46 -57 L45 -48Z','#e68541');
    line('M-64 -67 L-51 -58 M-47 -91 L-36 -82 M-18 -84 L-24 -98 M4 -91 L13 -101 M24 -93 L43 -102 M46 -68 L65 -70','#fff0a5',2.4);
    line('M-51 -52 L-55 -62 M-2 -67 L-3 -74 M7 -56 L30 -60 L39 -64 M45 -35 L69 -38 M54 -46 L65 -43','#301b2b',2.7);
    function crack(d){
      line(d,'#fb360f77',9);line(d,'#ff6216',4.2);line(d,'#ffe160',1.8);
    }
    crack('M-49 -47 L-43 -31 L-50 -26 L-40 -11');
    crack('M18 -3 L31 -12 L23 -25 L27 -41 L19 -58 L33 -63');
    crack('M14 13 L25 19 L20 27 L29 37 L25 51 M24 19 L36 22 L41 13');
    paint('M-51 26 L-38 23 L-26 24 L-12 21 L0 21 L-12 24 L-32 28Z','#ff811d');
    spot(5,9,13,9,'#ff5b154a');
    spot(22,28,5,4,'#ffdd45a6');
  }

  function lowerJaw(c,key){
    const {paint,line,spot,wash}=pens(c);
    const fire=key==='exploder',lab=key==='scientist';
    const [rim,tone,mid,deep]=colors[key].face;
    const edge=fire?'#e95018':'#a32e32';
    paint('M-54 57 L-41 56 L-31 50 L-18 54 L-6 44 L7 40 L21 31 L33 33 L28 47 L-26 74 L-49 70Z',edge,3.2);
    paint(fire?'M-50 60 L-51 44 L-45 47 L-42 58Z M-37 60 L-34 45 L-26 57Z M-22 55 L-20 41 L-13 51Z M-7 50 L-7 37 L0 46Z M4 42 L3 34 L12 38Z':
      'M-49 61 L-51 52 L-47 46 L-42 47 L-40 57Z M-36 58 L-31 47 L-26 47 L-25 55Z M-24 55 L-24 43 L-18 42 L-13 53Z M-6 50 L-7 40 L0 35 L8 44Z M9 39 L11 33 L18 33 L19 37Z',
      wash(-5,38,-3,58,fire?'#93313a':cream,fire?'#1f1621':'#a96452'),2.1);
    const shape=lab?'M-54 64 L-35 56 L-30 58 L-13 51 L-2 50 L18 35 L29 26 L33 35 L27 51 L12 62 L-4 68 L-24 79 L-48 83 L-57 71Z':
      fire?'M-59 58 L-42 57 L-18 52 L-1 48 L19 33 L28 25 L37 29 L34 48 L12 64 L-28 79 L-52 77 L-58 71Z':
      'M-56 58 L-44 56 L-17 53 L-1 48 L18 33 L24 24 L36 27 L35 45 L16 60 L10 69 L-10 82 L-28 85 L-49 83 L-58 71Z';
    paint(shape,wash(-22,53,-9,81,rim,tone,mid,deep),4.4);
    paint('M-48 64 L-14 56 L-25 64 L-9 60 L-26 70 L-41 74 L-36 69 L-47 71Z',rim);
    line('M-5 61 L5 57 L13 48 M-42 78 L-31 76 L-24 72 M24 34 L29 32',deep,2.1);
    line('M-49 63 L-26 58 M12 44 L22 34',cream,2.4);
    if(lab){
      paint('M-51 76 L-34 71 L-28 74 L-24 68 L-9 65 L-17 77 L-34 93 L-35 87 L-48 94Z',
        wash(-44,66,-31,87,cream,'#bdbacc','#60567a'),2.9);
      line('M-39 84 L-36 78 M-32 80 L-22 71',cream,1.8);
    }else if(fire){
      line('M-40 62 L-28 64 L-31 68 L-21 73 M-3 50 L0 54 L9 57','#ffb427',2.7);
    }else{
      spot(-7,60,2,2,maroon);
      line('M-19 71 L-17 66 M-12 69 L-10 65 M-4 66 L-2 63 M0 63 L3 60 M6 61 L8 56',deep,1.7);
    }
  }

  function stricken(key,put){
    const anchor=[25,33];
    put('head',-102,-119,213,205,c=>{
      fissure(c,key);
      if(key==='bucket')hardHat(c,false);
    });
    if(key==='bucket')put('bare',-81,-85,164,166,c=>fissure(c,key));
    put('jaw',-91,-16,112,key==='scientist'?84:78,c=>{
      c.translate(-anchor[0],-anchor[1]);lowerJaw(c,key);
    });
    return {chin:anchor.map(v=>v*unit),cheek:key==='scientist'?-1.395:key==='bucket'?-1.335:-1.36};
  }

  function flag(c){
    const {paint,line,wash}=pens(c);
    // Cloth peels off the knot, two frayed ends with separate folds.
    paint('M-3 -8 L15 -18 L39 -17 L57 -27 L76 -25 L89 -7 L77 -12 L72 -8 L58 -17 L36 -4 L20 -3 L14 1 L44 13 L72 9 L94 18 L70 32 L53 22 L36 26 L10 12 L-3 10 L-9 2Z',
      wash(12,-18,46,24,'#edbebf','#9a60ac','#48235f','#2b1d3d'),4);
    paint('M4 -2 L32 -12 L52 -13 L15 4 L36 12 L55 15 L77 13 L57 21 L27 15 L4 9Z','#2e173a');
    line('M-4 -5 L8 -11 L19 -15 M12 4 L39 17 L51 17 M44 -17 L58 -23 L69 -22','#d397d9',2.2);
    paint('M-8 -3 L8 -12 L20 -6 L15 8 L0 12 L-9 7Z','#824483',3.3);
    line('M-3 3 L4 6 L11 4 M2 -4 L14 -9','#d08dd5',2);
  }

  function fast(key,put){
    const anchor=[25,33];
    put('head',-91,-115,192,198,c=>threat(c,key));
    put('jaw',-91,-16,112,72,c=>{c.translate(-anchor[0],-anchor[1]);bite(c,key)});
    const bits={chin:anchor.map(v=>v*unit),cheek:key==='leaper'?-1.436:-1.345};
    if(key==='leaper'){
      put('tail',-13,-32,114,71,flag);
      bits.ribbon=[67*unit,-33*unit];
    }
    return bits;
  }
  global.StreetHeads={colors,fast,stricken,helmet};
})(window);
