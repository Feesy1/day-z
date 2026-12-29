// A demolition suit with a sliding lower guard and a chained steel head.
// The articulated hammer sweeps from the far shoulder onto a stone face.
(function(global){
  'use strict';
  const {register,pens,bolt,base,chain,chrome,hot,ice,steel,grey,amber,pitch,
    clamp,turn,smooth,mix,arms,reach}=global.BossInk;
  const {sin,cos,PI,max}=Math;
  const ink='#170f1d',lemon='#fff890',coal='#221523',red='#a12226';
  const plate=['#cbd7dc','#8793a7','#4c5169','#252239'];
  const oxide=['#dca276','#9a5437','#653244','#291b31'];

  function port(c,x,y,k,a){
    const {line,paint,wash,spot}=pens(c);
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);
    paint('M-25 -14 L4 -12 L19 -17 L26 -7 L21 10 L11 17 L-8 21 L-21 13 L-27 4Z',
      wash(-16,-9,23,15,red,'#ed311a','#791022',coal),4.6);
    spot(-4,1,16.3,15.2,'#962024');
    spot(-3,.5,13.3,13.6,'#ff630d');
    spot(-3,.5,10,10.4,'#ffcf31');
    spot(-6,-2,7.3,6.6,'#fff78a');
    spot(-8,-3,3.8,4.2,'#fffef1');
    line('M-19 9 L-12 15 M8 -10 L15 -11 L20 -10',lemon,2.1);
    line('M-22 -13 L-13 -6 L-2 -3 L14 -9 L22 -14',coal,4.2);
    c.restore();
  }

  function head(c){
    const {paint,line,wash,spot}=pens(c);
    // Outer shell, crown and three pressed ribs. The far side catches
    // a line of cold sky even when the visor is lit from inside.
    paint('M-116 -104 L-110 -127 Q-93 -173 -43 -181 L-17 -186 L22 -183 Q77 -170 91 -118 L99 -69 L110 -42 L106 -23 L72 -8 L40 9 L-15 17 L-84 6 L-114 -23Z',
      wash(-92,-199,69,-37,...steel),5.6);
    paint('M34 -161 Q72 -142 80 -100 L84 -58 L98 -37 L87 -25 L67 -21 L64 -78 L53 -129Z',steel[3]);
    paint('M-108 -119 L-89 -146 Q-69 -172 -31 -174 L-15 -172 Q-60 -149 -61 -113Z',
      wash(-67,-171,-76,-120,plate[0],plate[1],steel[1]),2.8);
    paint('M-46 -118 Q-32 -179 -2 -186 L12 -180 Q-22 -149 -24 -114Z',
      wash(-46,-178,-18,-113,...plate),3.7);
    paint('M19 -181 Q56 -163 67 -112 L56 -109 Q53 -143 20 -170 L3 -174Z',steel[1],3.7);
    line('M-91 -146 Q-76 -165 -46 -170 M-39 -140 Q-29 -170 -11 -176 M10 -179 L30 -174 L43 -164',chrome,3.6);
    line('M48 -158 L60 -143 L66 -129 M78 -132 L86 -109 L91 -80 M98 -51 L103 -41',ice,2.5);
    line('M-7 -153 L8 -166 M10 -164 L16 -167 M-60 -137 L-74 -119 M16 -115 L31 -145',steel[2],2.65);
    bolt(c,-31,-149,5.25);
    bolt(c,-20,-167,3.9);
    bolt(c,56,-133,5.4);
    // Deep eye socket and the cheekbones behind the outer gasket.
    paint('M-107 -110 Q-51 -121 39 -111 L60 -86 L53 -39 L39 -17 L12 -17 L-11 0 L-93 -16 L-113 -33Z',
      wash(-81,-110,-14,-9,'#3f1522','#8a2227','#de3920','#952629'),6.2);
    paint('M-101 -89 L-70 -105 L-28 -99 L16 -113 L37 -101 L41 -64 L26 -53 L28 -42 L3 -40 L-12 -26 L-19 -14 L-60 -22 L-89 -17 L-96 -41 L-108 -47Z',
      wash(-49,-111,-45,-23,'#62171c','#ff6421','#f48026','#952325'),3.7);
    paint('M-80 -71 L-58 -58 L-51 -73 L-30 -66 L4 -46 L-23 -43 L-39 -32 L-61 -38 L-84 -39Z',
      wash(-70,-70,-41,-26,red,hot,'#933235'));
    port(c,-86,-70,.744,.32);
    port(c,-23,-72,1.19,-.18);
    paint('M-65 -65 L-50 -54 L-43 -38 L-58 -44 L-68 -38 L-73 -43Z',coal,2.6);
    paint('M-84 -24 L-70 -33 L-45 -34 L-27 -30 L-14 -14 L-14 3 L-83 8 L-92 -7Z',ink,3.3);
    paint('M-82 -23 L-70 -29 L-66 -20 L-73 -16 L-81 -17Z M-62 -29 L-48 -31 L-46 -23 L-58 -19Z M-42 -29 L-32 -25 L-34 -12 L-42 -17Z',
      '#ffc756',2.45);
    line('M-84 -43 L-76 -47 L-82 -53 M-29 -41 L-18 -47 L-6 -44 L1 -50 M4 -59 L12 -62 L14 -80',lemon,2.65);
    line('M-105 -53 L-96 -43 L-99 -36 M-25 -35 L-14 -33 L-10 -25 M-54 -96 L-38 -86',red,2.35);
    // Glass bevel on the sight slit and a central fracture.
    paint('M-92 -98 L-63 -104 L-81 -73 L-98 -59Z M-60 -104 L-51 -103 L-80 -58 L-85 -61Z','#fff2bc47');
    line('M-100 -99 L-57 -108 L-22 -106 M10 -103 L23 -100 L33 -88',lemon,2.3);
    line('M14 -95 L-2 -85 L-12 -86 L-15 -77 M-2 -85 L11 -78 L6 -63 L24 -56','#ffc070',1.8);
    // The brow and side plates project in front of the opening.
    paint('M-120 -92 L-119 -116 Q-59 -138 34 -132 L58 -126 L80 -113 L85 -65 L91 -31 L55 -7 L21 7 L8 -28 L13 -46 L36 -51 L33 -95 Q-29 -114 -99 -94 L-102 -55 L-84 -34 L-87 -20 L-107 -22 L-119 -43Z',
      wash(-77,-140,45,-59,...steel),5);
    paint('M-116 -112 Q-49 -131 30 -126 L54 -119 L43 -101 Q-25 -119 -110 -96Z',
      wash(-67,-126,-58,-101,plate[0],plate[2],plate[1]),2.9);
    line('M-109 -110 Q-73 -122 -51 -121 M-14 -124 L25 -122 M42 -116 L48 -113 M42 -96 L44 -47 L26 -41',chrome,3.3);
    line('M-96 -48 L-94 -42 M4 -42 L20 -44 M34 -72 L35 -53',hot,3.45);
    line('M65 -103 L71 -69 L79 -41 L52 -23 M49 -31 L43 -40 L53 -44 M74 -57 L84 -42',ink,3.65);
    for(const [x,y,r] of [[-98,-107,5.5],[-63,-116,6],[-9,-117,6.2],[32,-113,5.7],[64,-105,9.4],[55,-64,6.25],[66,-34,5.6]]){
      bolt(c,x,y,r,chrome,steel[2]);
    }
    spot(38,-33,17.4,17.2,ink);spot(38,-33,13.5,13.4,wash(30,-47,43,-23,...plate));
    bolt(c,38,-33,7.5,chrome,steel[3]);
  }

  function guard(c){
    const {paint,line,wash}=pens(c);
    paint('M-137 4 L-111 10 L-99 4 L-67 3 L-41 9 L-29 5 L-23 27 L-79 39 L-122 32Z',
      wash(-81,7,-91,32,red,hot,coal),3.35);
    paint('M-118 6 L-106 -4 L-97 7 L-89 2 L-86 10 L-76 -1 L-68 -2 L-69 7 L-60 2 L-53 12 L-74 17 L-109 13Z',amber[0],2.6);
    paint('M-156 -8 L-144 -18 L-124 -13 L-115 18 L-61 20 L-43 12 L-33 -14 L-10 -21 L7 -12 L20 5 L2 33 L-16 46 L-32 58 L-76 64 L-128 55 L-150 42 L-159 20Z',
      wash(-68,-16,-80,60,...steel),5.4);
    paint('M-152 18 L-139 11 L-124 24 L-113 35 L-55 38 L-26 20 L-24 43 L-65 57 L-129 48 L-151 32Z',steel[2],2.85);
    line('M-152 2 L-147 -10 L-134 -10 M-122 25 L-110 29 L-62 29 L-49 25 M-30 -5 L-25 -13 L-9 -16',plate[0],3.45);
    line('M-152 36 L-132 48 M-122 51 L-96 56 M-83 57 L-63 56',steel[1],2.9);
    for(let i=0;i<5;i++){
      const x=-130+i*19;
      line('M'+x+' 34l7 12',ink,6.6);
      line('M'+(x+3)+' 36l4 6',hot,2.5);
    }
    bolt(c,0,0,10.4,plate[0],steel[2]);bolt(c,-139,17,5.6);bolt(c,-16,27,6.8);
  }

  function band(c,x,y,width,h,a){
    const {paint,line,wash}=pens(c);
    c.save();c.translate(x,y);c.rotate(a);c.scale(width/120,h/30);
    paint('M-60 -15 L60 -15 L60 15 L-60 15Z',wash(-13,-16,-11,15,...amber),3.3);
    for(let i=-54;i<=18;i+=36){
      const k='M'+i+' -13l18 26h17l-18 -26Z';
      paint(k,steel[3]);
    }
    line('M-56 -10 L-43 -10 M-26 -10 L-14 -10 M11 -10 L22 -10 M48 -9 L56 -9',lemon,2.4);
    c.restore();
  }

  function cuirass(c){
    const {paint,line,wash}=pens(c);
    paint('M-77 -137 L-52 -163 L-24 -178 L13 -181 L51 -165 L80 -141 L90 -95 L76 -60 L78 -26 L65 5 L33 19 L-28 15 L-59 8 L-76 -12 L-74 -68 L-91 -108Z',
      wash(-77,-140,71,-34,...steel),5.5);
    paint('M-79 -121 L-62 -145 L-35 -153 L12 -154 L53 -138 L64 -101 L46 -80 L17 -67 L-48 -69 L-71 -88Z',
      wash(-63,-144,14,-61,...plate),4.4);
    paint('M-69 -122 L-48 -137 L-17 -131 L-5 -120 L-12 -90 L-24 -76 L-66 -92 L-73 -105Z',
      wash(-67,-144,-19,-79,...amber),3.4);
    paint('M-64 -130 L-48 -135 L-16 -96 L-26 -81 L-43 -93Z M-71 -117 L-60 -97 L-61 -92 L-69 -100Z',steel[3]);
    paint('M3 -122 L26 -142 L57 -131 L64 -106 L46 -83 L17 -78 L1 -86Z',
      wash(8,-129,36,-77,...amber),3.8);
    paint('M33 -137 L55 -132 L23 -79 L11 -81 L3 -92Z M60 -111 L50 -90 L39 -84 L46 -101Z',steel[3]);
    line('M-67 -125 L-59 -136 L-46 -138 M-42 -136 L-24 -133 M5 -124 L25 -139 M31 -140 L46 -135',chrome,3.55);
    line('M-59 -92 L-42 -85 M-26 -81 L-18 -93 M19 -83 L32 -83 M35 -99 L46 -112',hot,2.5);
    paint('M-10 -119 L4 -120 L6 -91 L-4 -80 L-13 -87Z',steel[2],3.75);
    for(const y of [-69,-49,-29]){
      c.save();c.translate(0,y);
      paint('M-67 -14 L-9 -5 L32 -8 L66 -23 L69 3 L29 19 L-7 21 L-70 6Z',
        wash(-63,-12,56,20,...steel),3.5);
      line('M-62 -9 L-16 -2 M14 -1 L29 -3 L51 -13',plate[1],3.2);
      line('M-33 -3 L-20 1 M40 -6 L49 -11',chrome,2.05);
      bolt(c,12,5,4.1);
      c.restore();
    }
    paint('M-75 -35 L-33 -26 L21 -26 L72 -42 L76 -22 L36 -4 L-34 -2 L-72 -12Z',
      wash(-27,-41,-30,-7,...grey),4.2);
    paint('M-49 -36 L-6 -27 L-7 0 L-53 -6Z',wash(-36,-32,-21,-8,...plate),3.55);
    paint('M-41 -27 L-14 -22 L-17 -10 L-43 -14Z',ink,2.3);
    line('M-41 -32 L-14 -26 M-30 -21 L-17 -18 M-66 -7 L-49 -1 L-20 5 M-6 7 L8 9',chrome,2.9);
    for(let i=0;i<3;i++)bolt(c,18+i*16,-16-i*3.4,3.75,chrome,oxide[1]);
    chain(c,-63,-141,67,-51,14,grey[0],grey[1],grey[3]);
    chain(c,-71,-50,64,-142,15,plate[0],grey[1],grey[3]);
    paint('M-54 -179 L25 -184 L60 -170 L76 -142 L39 -130 L6 -134 L-8 -123 L-34 -134 L-65 -133 L-74 -151Z',
      wash(4,-185,-7,-129,...steel),5.55);
    line('M-69 -152 L-49 -169 L-8 -167 M12 -164 L33 -158 M45 -143 L66 -144',plate[0],3.6);
    line('M-58 -142 L-23 -144 L-5 -136 L22 -147',ink,4.3);
  }

  function upper(c){
    const {paint,line,wash}=pens(c);
    paint('M-26 -9 L-22 -24 L11 -25 L29 -1 L30 15 L24 31 L29 46 L16 72 L-2 82 L-20 75 L-28 56 L-17 37Z',
      wash(-23,33,22,43,'#dbc786','#9d996a','#485049','#252437'),4.6);
    line('M-20 31 L-2 48 L-11 60 M6 28 L9 43 L1 50 M22 28 L16 41',red,3.75);
    line('M-5 53 L-1 48 L0 37 M15 31 L14 44',amber[0],2.65);
    paint('M-35 17 Q-45 -25 -15 -45 C21 -63 49 -20 48 10 L34 24 L28 40 L10 33 L-24 34Z',
      wash(-24,-49,17,28,...steel),5.2);
    paint('M-33 0 Q-28 -44 4 -39 Q33 -26 38 3 L12 -6 L-16 -2Z',
      wash(-13,-38,15,0,...plate),3.15);
    paint('M-34 2 L-6 -9 L26 -8 L46 5 L41 18 L14 11 L-27 21 L-37 16Z',
      wash(-19,-8,14,18,...steel),3.6);
    line('M-28 -13 Q-20 -34 -3 -36 M9 -33 L23 -23 M-22 0 L-3 -5 L9 -4 M27 -4 L40 2',chrome,3.4);
    line('M11 -27 L-2 -13 M12 -25 L10 -20 M20 -15 L16 -10 M26 23 L30 15',steel[3],2.6);
    bolt(c,-28,13,10);bolt(c,8,2,4.2);bolt(c,31,5,4.25);
  }

  function bracer(c){
    const {paint,line,wash}=pens(c);
    paint('M-24 -13 L-2 -26 L19 -17 L30 -3 L32 26 L21 47 L25 68 L18 79 L-8 87 L-24 80 L-24 56 L-33 41 L-28 29 L-35 6Z',
      wash(-26,38,26,34,...steel),4.7);
    paint('M-23 -3 L-2 -16 L14 -9 L20 12 L14 37 L3 50 L-17 43 L-26 20Z',
      wash(-17,-18,11,45,...plate),3.25);
    line('M-20 -3 L-5 -12 L5 -10 M-22 3 L-18 25 L-9 37 M27 17 L24 31',chrome,2.75);
    line('M-13 14 L4 1 M-7 25 L1 15 M-2 25 L11 8 M0 37 L9 35',steel[2],2.55);
    bolt(c,-3,-5,4.1);bolt(c,9,29,3.1);
    band(c,0,56,54,23,-.025);
    paint('M-24 66 L21 61 L28 78 L-17 86 L-26 80Z',wash(-19,71,10,75,...grey),3.65);
    bolt(c,-12,74,3.5);
  }
  function grip(c){
    const {paint,line,wash}=pens(c);
    paint('M-24 -17 L-5 -25 L17 -22 L30 -11 L31 10 L22 28 L6 24 L-3 29 L-14 25 L-28 25 L-33 11 L-27 -3Z',
      wash(-29,-20,8,25,...grey),4.35);
    paint('M-25 -14 L-5 -19 L17 -16 L24 -5 L7 4 L-15 1 L-27 9 L-34 1Z',
      wash(-13,-21,0,3,...plate),3.65);
    line('M-20 18 L-20 10 L-9 4 L-2 9 L-5 23 M4 22 L6 8 L18 6 L19 18 M-30 11 L-22 10',ink,3.55);
    line('M-29 -2 L-16 -10 M-22 14 L-15 9 M1 9 L11 6 M18 -14 L21 -6',chrome,2.55);
    bolt(c,4,-9,4.2);bolt(c,-12,-6,3.75);
  }

  function thigh(c){
    const {paint,line,wash}=pens(c);
    paint('M-34 -8 L-17 -23 L16 -21 L32 -8 L38 16 L27 30 L29 45 L16 60 L-22 60 L-36 45 L-29 21Z',
      wash(-33,4,36,32,...pitch),4.6);
    line('M-23 -4 L-18 17 L3 28 L11 22 M17 0 L23 12 L22 18',steel[0],3.7);
    line('M-30 4 L-12 1 L22 8 M-26 20 L-11 24 M-8 12 L-1 16 L9 14',ink,3.55);
    paint('M-30 -18 L8 -17 L30 -6 L33 14 L20 19 L-11 17 L-30 9Z',
      wash(-32,-12,28,12,...plate),3.7);
    bolt(c,16,6,4.2);bolt(c,-16,-2,4.1);
    line('M-22 -13 L-5 -12 M7 -8 L23 -2',chrome,2.4);
    paint('M-30 26 L1 24 L24 31 L29 49 L10 68 L-23 67 L-39 49Z',
      wash(-30,20,14,66,...steel),3.9);
    band(c,-7,44,47,24,.13);
    line('M-32 31 L-11 28 M-19 62 L-4 63',chrome,2.7);
    bolt(c,22,44,5.6);
  }
  function shin(c){
    const {paint,line,wash}=pens(c);
    paint('M-27 -12 L-2 -18 L20 -13 L28 6 L25 31 L28 54 L13 63 L-10 60 L-20 37Z',
      wash(-30,2,18,53,...steel),4.7);
    paint('M-29 -11 L-8 -16 L20 -12 L19 13 L14 37 L1 53 L-16 51 L-23 34Z',
      wash(-27,13,16,28,...plate),3.8);
    line('M-21 -10 L-3 -12 L15 -8 M-19 1 L-15 26 M-11 34 L-5 39',chrome,2.8);
    line('M-3 -7 L-5 17 L3 26 L2 41 M12 13 L7 21',steel[2],2.65);
    paint('M-29 26 L-6 28 L24 18 L28 35 L1 46 L-23 41Z',wash(-24,28,13,38,...grey),3.55);
    bolt(c,-9,34,4.4);bolt(c,18,28,3.7);
  }
  function boot(c){
    const {paint,line,wash}=pens(c);
    paint('M-65 74 L-61 61 L-44 53 L-26 44 L-12 44 L-6 39 L18 35 L29 46 L31 69 L-8 78 L-49 80Z',
      wash(-33,44,-2,72,...pitch),4.3);
    paint('M-60 61 L-39 48 L-24 47 L-14 54 L-12 69 L-32 74 L-60 71Z',
      wash(-37,46,-45,72,...plate),3.85);
    line('M-54 62 L-39 53 L-32 54 M-50 67 L-43 62 M-24 57 L-20 66',chrome,2.55);
    paint('M-15 54 L-6 41 L14 34 L29 48 L27 67 L8 70 L-4 63Z',
      wash(-9,38,12,65,...steel),3.6);
    bolt(c,12,53,7.3);
    paint('M-61 70 L-32 72 L-14 67 L0 70 L29 63 L33 74 L27 84 L14 84 L9 78 L-7 82 L-18 78 L-28 85 L-42 85 L-47 80 L-51 85 L-65 81 L-68 75Z',
      wash(-37,67,-36,84,...pitch),3.8);
    line('M-61 74 L-33 76 L-24 73 M0 75 L23 69',steel[0],2.5);
  }
  function hand(c){
    const {paint,line,wash}=pens(c);
    c.save();c.translate(0,81);c.rotate(-.08);
    paint('M-27 -11 L-3 -34 L20 -31 L35 -14 L39 11 L51 24 L42 32 L32 28 L28 50 L14 51 L3 34 L-2 52 L-14 55 L-25 34 L-32 45 L-42 32 L-39 12 L-24 8Z',
      wash(-11,-28,3,45,...grey),4.1);
    paint('M-25 -14 L-4 -26 L26 -17 L34 -1 L18 3 L12 -8 L5 3 L-14 7 L-24 4Z',
      wash(-12,-27,4,1,...steel),3.65);
    line('M-26 31 L-27 21 L-20 11 L-11 18 L-7 35 M0 30 L-1 12 L10 8 L17 21 L14 30 M26 35 L22 21 L25 11 L33 16',ink,3.6);
    line('M-32 12 L-23 8 M-17 14 L-12 18 M3 14 L9 10 M28 14 L30 18 M-19 -13 L-6 -20',amber[0],2.7);
    bolt(c,-10,-11,5.3);bolt(c,11,-14,5.1);
    c.restore();bracer(c);
  }

  function mallet(c){
    const {paint,line,wash}=pens(c);
    // The full-length shaft and both striking faces are on the wrist.
    paint('M-90 -12 L36 -11 L51 -9 L56 6 L44 14 L-88 12Z',
      wash(11,-12,11,12,...grey),4.2);
    paint('M-91 -12 L-57 -14 L-52 -9 L-52 9 L-57 14 L-89 12Z M33 -13 L50 -14 L57 -4 L53 12 L36 14Z',
      wash(-8,-11,-8,14,...plate),3.45);
    line('M-47 -7 L-14 -7 M24 -7 L31 -7 M36 -8 L46 -9 M-75 -8 L-59 -9',chrome,2.65);
    for(let i=0;i<5;i++)line('M'+(-36+i*15)+' -9l-7 18',grey[3],2.5);
    paint('M-120 -44 L-118 -56 L-63 -56 L-52 -44 L-54 -18 L-62 -11 L-62 11 L-56 22 L-52 48 L-61 54 L-111 54 L-124 41 L-120 16 L-130 -10Z',
      wash(-119,-45,-56,46,...plate),5.35);
    paint('M-111 -42 L-84 -48 L-73 -37 L-73 28 L-81 41 L-115 35Z',
      wash(-123,7,-73,10,...steel),3.9);
    line('M-68 -38 L-59 -32 L-64 -18 M-112 -34 L-114 -14 M-82 21 L-88 32 M-72 41 L-60 43',chrome,3.15);
    band(c,-101,1,39,39,-.06);
    for(const dir of [-1,1]){
      c.save();c.scale(1,dir);
      paint('M-129 43 L-119 34 L-78 38 L-65 36 L-52 39 L-50 57 L-57 62 L-111 62 L-124 58Z',
        wash(-114,36,-105,64,...steel),4.15);
      line('M-118 42 L-100 42 L-84 47 M-72 42 L-57 45 M-112 59 L-74 59',chrome,2.65);
      line('M-119 49 L-95 50 M-85 51 L-67 51',hot,3.1);
      bolt(c,-114,26,4.3);bolt(c,-77,28,4.15);
      c.restore();
    }
    bolt(c,-63,0,9.25,chrome,steel[2]);
    line('M-111 -12 L-103 10 M-86 -6 L-83 12',lemon,2.5);
  }

  function act(rec,o,f){
    const env=arms(rec,o),z=o.actor||{},d=z.duel||{};
    const time=o.time||0,t=time-(d.since??-3),s=time-(d.releaseAt??-3);
    const step=f.step,run=o.moveBlend||0;
    const wind=z.state==='windup',breaker=z.state==='breaker';
    const hammer=d.action==='rift'||d.action==='freight';
    const broken=time-(d.breakAt??-3);
    const stop=1-smooth(.11,.46,broken);
    const spent=d.action==='rift'?s-(d.active||0):s;
    const interrupted=d.cause==='rift'&&broken<.46;
    const recover=z.state==='chase'&&spent>=0&&spent<.34&&broken>.98;
    const late=breaker?1:interrupted?1-smooth(.015,.39,broken):
      recover?1-smooth(.015,.34,spent):0;
    const u=wind&&d.duration?clamp(t/d.duration):0;
    const pull=wind?smooth(.02,.62,u):0;
    const slam=wind?smooth(.66,.993,u):0;
    const effort=1-(o.attackLunge||0);
    const retract=smooth(0,.35,effort)*(1-smooth(.35,.55,effort));
    const melee=smooth(.36,.56,effort)*(1-smooth(.58,1,effort));
    const turnOver=wind&&hammer;
    const drive=z.state==='charge'?1:wind&&!hammer?smooth(0,.35,u):0;
    const snap=clamp(o.flinch||0);
    const idle=-.55+.16*sin(step+.2)*run-.78*melee+.14*stop+.39*retract;
    const hang=.085+.042*sin(time*4.6)+.07*sin(step-.91)*run;
    let theta=idle-.22*drive-.42*snap;
    let grip=hang-.25*drive+.28*melee-.22*snap-.55*retract;
    let r=22+2.9*drive+3.2*melee+1.5*stop;
    const strike=turnOver?slam:hammer?late:0;
    if(turnOver){
      // Bring the weight behind the spine first. The wrist follows
      // the elbow over the shoulder and rolls onto the lower corner.
      theta=mix(theta,2.24,pull)+3.27*smooth(.62,.95,u);
      grip=mix(grip,-2.62,smooth(.06,.68,u))+2.718*slam;
      r+=4.4*sin(PI*slam);
      f.raise=pull>.58&&u<.737;
      f.turn+=.37*pull-.63*slam;
    }else if(hammer&&late){
      theta=mix(theta,-.64,late);
      grip=turn(grip,.098-.042*sin(PI*smooth(.0,.13,s)),late);
      f.turn-=late*.27;
    }
    const a=cos(grip),b=sin(grip);
    const edge=rec.tpl.rig.tool.edge;
    let low=-Infinity,tx=0,px=0,py=0;
    for(let i=0;i<edge.length;i+=2){
      const h=edge[i+1]*a-edge[i]*b;
      if(h>low){low=h;tx=edge[i]*a+edge[i+1]*b;px=edge[i];py=-edge[i+1];}
    }
    const plant=turnOver?smooth(.81,1,u):strike;
    const mark=plant>0?-global.BossAttacks.hammerOffset(z)/rec.root.scale.y:0;
    const x=mix(sin(theta)*r,mark-env.x-tx,plant);
    const y=max(low-env.y,mix(-cos(theta)*r,low-env.y,plant));
    const held=reach(rec,f,x,y,grip);
    const brace=max(plant,smooth(.21,.5,env.torso));
    if(f.back)f.back.rotation.z=-1.15+.32*sin(step)*run+.26*pull-.34*brace;
    const back=rec.armBG.rotation;
    back.z=mix(back.z+.25*pull-.21*drive,-.92-env.torso,brace);
    const help=plant;
    if(help)global.BossInk.support(rec,f,env.x+held[0]-8.5*a,env.y+held[1]-8.5*b,help,1);
    f.impact=[mix(-18.6,px,plant),mix(0,py,plant)];
  }

  function* paint(put){
    put('head',-127,-193,249,218,head,7.6);
    put('jaw',-166,-27,196,98,guard,2.7);
    yield;
    put('torso',-100,-191,198,219,cuirass,6.3);
    put('arm_weapon_1p',-53,-60,111,151,upper,3.8);
    put('arm_back_1p',-53,-60,111,151,upper,3.7);
    yield;
    put('bracer',-42,-32,84,124,bracer,2.25);
    put('backGlove',-53,-33,115,176,hand,2.35);
    put('grip',-41,-30,80,68,grip,1.8);
    put('tool',-139,-71,206,142,mallet,2.9);
    yield;
    put('thigh',-47,-31,96,109,thigh,2.65);
    put('shin',-39,-25,80,97,shin,2.17);
    put('shoe',-77,-27,120,71,c=>{c.translate(0,-53);boot(c);});
  }
  register('juggernaut',{paint,act,ankle:10.6,upper:12.45,lower:15.13,backUpper:12.45,backLower:16.2,balance:-9.75,
    jaw:[38*base,33*base],tip:[-18.6,0]});
})(window);
