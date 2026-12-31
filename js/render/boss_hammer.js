// A demolition suit with a sliding lower guard and a chained steel head.
// The articulated hammer sweeps from the far shoulder onto a stone face.
(function(global){
  'use strict';
  const {register,pens,bolt,gold,sun,wine,glare,tone,base,chain,chrome,hot,ice,steel,grey,amber,pitch,
    clamp,turn,smooth,mix,arms,reach}=global.BossInk;
  const {sin,cos,PI,max}=Math;
  const ink='#170f1d',lemon='#fff890';
  const plate=['#b8d5fa','#648bc5','#434f88','#262345'];
  const oxide=['#dca276','#9a5437','#653244','#291b31'];

  function head(c){
    const {paint,line,spot,wash}=pens(c);
    // Plane of the dome, recessed furnace and rolled lip of the slot.
    paint('M-114 -65 Q-124 -165 -57 -181 C28 -204 92 -165 95 -108 L109 -38 Q107 -21 83 -17 L31 8 L-83 5 Q-125 -1 -114 -65Z',
      wash(-59,-157,51,-50,'#c4ddff','#638ac3','#3d4982','#1b1638'),5.7);
    paint('M-109 -107 Q-103 -169 -45 -177 Q-2 -189 41 -170 Q-46 -178 -60 -111Z',wash(-60,-186,-57,-122,'#d0ecff','#719bd1','#3d527c'));
    paint('M4 -181 Q71 -167 73 -83 L58 -34 L52 -4 L91 -26 L106 -36 L92 -116 Q80 -171 4 -181Z',wash(61,-173,81,-55,'#455f96','#332c52','#1a1734'));
    paint('M-110 -118 Q-94 -183 -26 -181 Q-77 -171 -94 -122Z',gold);
    paint('M-99 -140 Q-81 -176 -47 -177 Q-76 -166 -88 -142Z',sun);
    paint('M-62 -124 Q-48 -175 -14 -185 L4 -183 Q-32 -164 -37 -124Z','#34446a',4);
    paint('M-56 -128 Q-41 -174 -13 -182 Q-36 -159 -43 -131Z',sun);
    paint('M24 -178 Q65 -161 69 -107 L57 -108 Q57 -151 24 -178Z','#779ad7');
    paint('M-109 -102 Q-22 -127 48 -98 L50 -58 L11 -14 L-36 11 L-86 0 L-111 -44Z',wine,6);
    paint('M-105 -83 Q-53 -108 27 -89 L26 -56 L-7 -26 L-37 -10 L-89 -24 L-94 -42 L-107 -48Z',wash(-90,-94,-35,-42,'#941e2b','#df321d','#ff5e1b','#b6262a'));
    paint('M-100 -57 Q-80 -49 -66 -65 L-41 -59 L-14 -34 L-39 -25 L-80 -26Z','#ff9623');
    line('M-42 -156 Q-9 -171 20 -160 M-16 -147 L1 -152 M7 -153 L13 -152','#90aed3',3.3);
    paint('M-94 -51 Q-77 -42 -69 -52 L-64 -45 L-88 -33Z M-53 -56 Q-15 -28 13 -67 L-1 -37 L-29 -31Z','#88213b');
    line('M-39 -46 L-24 -42 L-7 -50 M-85 -45 L-76 -42',gold,3.8);
    glare(c,-85,-68,17,20,true,true);
    glare(c,-23,-72,32,25,false,true);
    paint('M-71 -40 L-63 -59 Q-59 -65 -54 -57 L-45 -38 L-57 -43Z',tone,3);
    paint('M-88 -22 Q-50 -40 -18 -27 L-3 -5 L-22 8 L-78 7 L-93 -9Z',tone,3);
    paint('M-85 -21 L-72 -25 L-66 -10 L-76 -6Z M-62 -29 L-49 -30 L-49 -18 L-59 -17Z M-41 -29 L-23 -26 L-32 -8Z','#fff2ab',2.2);
    paint('M-119 -103 L-119 -119 Q-43 -143 41 -132 L71 -115 L78 -65 L92 -29 L53 -11 L20 5 L9 -22 L12 -47 L34 -54 L28 -94 Q-43 -113 -104 -89 L-102 -55 L-84 -37 L-89 -15 L-111 -23 L-119 -48Z',
      wash(-78,-117,21,-12,...plate),5);
    paint('M-116 -114 Q-35 -139 34 -129 L69 -113 L70 -93 L43 -102 L32 -95 Q-38 -114 -114 -94Z',wash(-59,-132,-54,-96,'#bfd3fc','#849bcc','#434a71'));
    paint('M-116 -114 Q-44 -138 23 -128 Q-63 -124 -116 -101Z',sun);
    paint('M-116 -99 L-109 -98 L-111 -50 L-101 -33 L-115 -45Z',gold);
    paint('M44 -93 L69 -84 L74 -54 L59 -36 L38 -56Z','#262343');
    line('M80 -135 Q91 -118 94 -82',ice,3.8);
    line('M-68 -116 L-51 -121 M-14 -121 L5 -119 M36 -123 L63 -110 M48 -87 L50 -74',chrome,3);
    line('M61 -66 L69 -73 M50 -50 L64 -60','#434567',3.4);
    bolt(c,-93,-109,6,sun,steel[2]);
    bolt(c,-36,-120,6,chrome,steel[2]);
    bolt(c,22,-115,6,chrome,steel[2]);
    spot(38,-33,17.4,17.2,tone);spot(38,-33,13.5,13.4,steel[1]);
  }

  function guard(c){
    const {paint,line,wash}=pens(c);
    paint('M-137 4 L-111 10 L-81 4 L-48 8 L-25 -5 L-19 38 L-93 54 L-126 31Z',wine,4);
    paint('M-121 17 L-114 -4 L-104 3 L-104 16 L-95 15 L-90 4 L-78 3 L-74 13 L-62 13 L-57 -5 L-44 4 L-46 21 L-76 25 L-118 26Z',amber[0],3);
    paint('M-157 -2 Q-144 -32 -121 -7 L-113 15 Q-89 21 -56 15 L-38 -10 Q-14 -29 5 -17 L20 7 Q-4 58 -70 63 L-126 54 Q-164 44 -157 -2Z',
      wash(-116,-10,-78,58,'#b1cefc','#5e83ba','#424878','#201b3e'),5.4);
    paint('M-147 29 L-128 36 Q-54 57 -13 14 L2 27 Q-48 80 -123 51Z',wash(-84,30,-84,60,'#4a4b75','#15132b'));
    paint('M-153 15 L-153 -4 Q-142 -22 -124 -7 L-130 -6 Q-143 -8 -146 11Z',sun);
    paint('M-121 19 Q-82 29 -52 20 L-35 -5 L-19 -12 L-44 26 Q-88 38 -119 23Z','#89acde');
    line('M-142 1 Q-133 -11 -125 6 M-37 33 Q-28 30 -21 19 M-28 35 L-21 29','#96b5dc',3);
    for(let i=0;i<4;i++){
      const x=-126+i*22;
      line('M'+x+' 34l8 13',ink,9.4);
      line('M'+(x+2)+' 35l4 7',hot,4.4);
    }
    bolt(c,0,0,11.8,sun,steel[2]);bolt(c,-137,19,6);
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
    paint('M-25 -9 L22 -11 Q36 55 18 73 L1 82 L-20 74 L-25 46Z',
      wash(-16,29,25,48,'#ecb85c','#bf6440','#79303c',wine),4.6);
    paint('M-34 20 C-48 -33 -11 -56 18 -44 Q49 -32 48 10 L34 24 L28 40 L10 33 L-24 34Z',wash(-6,-26,4,36,...steel),5.2);
    paint('M-34 0 Q-31 -51 7 -43 Q44 -34 44 2 L10 -6Z',wash(-25,-39,28,2,...plate));
    paint('M-31 -1 Q-30 -44 8 -42 Q-14 -36 -16 -4Z',gold);
    paint('M-31 -11 Q-24 -42 6 -42 Q-18 -36 -23 -12Z',sun);
    paint('M-34 2 Q11 -17 46 5 L41 18 Q12 6 -27 21 L-37 16Z',wash(0,-7,7,17,plate[0],plate[1],plate[2]),3.9);
    line('M-27 4 Q-4 -4 16 -1',steel[0],4);
    line('M-7 -34 Q12 -41 26 -23 M21 -22 L30 -18',plate[0],3.7);
    bolt(c,-24,13,9.5,sun,steel[2]);
  }

  function bracer(c){
    const {paint,line,wash}=pens(c);
    paint('M-32 6 Q-25 -27 1 -24 Q33 -23 31 16 L22 76 L-16 84 L-24 67Z',wash(-16,-19,20,50,...steel),4.7);
    paint('M-29 1 Q-18 -27 9 -20 L20 -10 Q18 18 6 36 L-14 40Z',wash(-10,-20,7,31,...plate));
    paint('M-28 1 Q-20 -24 7 -21 Q-12 -17 -16 0 L-18 25Z',gold);
    line('M-24 -3 Q-17 -18 -3 -18',sun,3.8);
    bolt(c,2,14,7,chrome,steel[3]);
    band(c,0,56,54,23,-.025);
    paint('M-24 66 L21 61 L28 78 L-17 86 L-26 80Z',wash(-12,62,-8,84,plate[1],plate[2],steel[3]),3.65);
  }
  function grip(c){
    const {paint,line,wash}=pens(c);
    paint('M-24 -17 L-5 -25 L17 -22 L30 -11 L31 10 L22 28 L6 24 L-3 29 L-14 25 L-28 25 L-33 11 L-27 -3Z',
      wash(-29,-20,8,25,...grey),4.35);
    paint('M-25 -14 L-5 -19 L17 -16 L24 -5 L7 4 L-15 1 L-27 9 L-34 1Z',
      wash(-13,-21,0,3,...plate),3.65);
    line('M-20 18 L-20 10 L-9 4 L-2 9 L-5 23 M4 22 L6 8 L18 6 L19 18 M-30 11 L-22 10',ink,3.55);
    paint('M-28 -7 Q-11 -24 15 -14 L-4 -10 L-25 -2Z',gold);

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
    paint('M-65 74 Q-62 51 -36 48 L-12 44 L-6 39 L18 35 L29 46 L31 69 L-8 78 L-49 80Z',
      wash(-33,44,-2,72,...pitch),4.3);
    paint('M-60 61 Q-49 47 -30 47 Q-16 46 -12 69 L-32 74 L-60 71Z',
      wash(-37,46,-45,72,...plate),3.85);
    paint('M-57 63 Q-37 43 -24 52 L-37 56 L-56 68Z',sun);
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
      paint('M-124 44 L-118 38 L-84 42 L-109 47 L-120 54Z',dir<0?sun:steel[0]);
      line('M-113 53 L-67 53',dir<0?gold:hot,5);
      c.restore();
    }
    bolt(c,-63,0,9.25,chrome,steel[2]);
    line('M-121 -33 L-125 -15 L-116 26',sun,4.6);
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
    put('head',-127,-193,249,218,head);
    put('jaw',-166,-27,196,98,guard);
    yield;
    put('torso',-100,-191,198,219,cuirass);
    put('arm_weapon_1p',-53,-60,111,151,upper);
    put('arm_back_1p',-53,-60,111,151,upper);
    yield;
    put('bracer',-42,-32,84,124,bracer);
    put('backGlove',-53,-33,115,176,hand);
    put('grip',-41,-30,80,68,grip);
    put('tool',-139,-71,206,142,mallet);
    yield;
    put('thigh',-47,-31,96,109,thigh);
    put('shin',-39,-25,80,97,shin);
    put('shoe',-77,-27,120,71,c=>{c.translate(0,-53);boot(c);});
  }
  register('juggernaut',{paint,act,ankle:10.6,upper:12.45,lower:15.13,backUpper:12.45,backLower:16.2,balance:-9.75,
    jaw:[38*base,33*base],tip:[-18.6,0]});
})(window);
