// The Matriarch shares her pigment and membrane pattern with the eggs.
// Hair, lower jaw, shoulders, palms and toes have separate moving pivots.
(function(global){
  'use strict';
  const {register,pens,bolt,glare,sun,gold,chrome,steel,grey,ice,pitch,amber,
    arms,reach,support,smooth,turn,mix,clamp,tone}=global.BossInk;
  const {sin,cos,PI,max,atan2,acos,hypot}=Math;
  const flesh=['#ffd0cc','#ec78bd','#a34495','#572454'];
  const scar=['#ff9f95','#ef4267','#9c275e','#3b1834'];
  const hair=['#de70d3','#903da0','#582574','#281737'];
  const light=['#fbffaf','#d0ff44','#70be37','#245141'];
  const linen=['#fffae5','#aed9f1','#777abe','#4e376a'];
  const suit=['#bdaae0','#695197','#403266','#231735'];
  const tooth='#fcffd0',bright='#f7ff6a',toxin='#abed37';
  const mouth=[-17.85,1.9];

  function sac(c,x,y,r){
    const {paint,wash,spot}=pens(c);
    c.save();c.translate(x,y);c.scale(r/18,r/18);
    paint('M-16 4 Q-23 -13 -3 -20 Q15 -20 19 -3 C22 9 9 22 -6 15Z',
      wash(-12,-19,7,17,...scar),2.9);
    paint('M-13 3 Q-19 -11 -3 -15 C13 -18 17 2 7 11 Q-6 16 -13 3Z',
      wash(-11,-15,6,14,...light),2.75);
    paint('M-8 7 Q4 12 13 0 Q10 15 -4 12Z',light[3]);
    spot(-6,-7,4.35,3.8,tooth);spot(2,-11,2.1,1.9,bright);
    c.restore();
  }

  function eye(c,x,y,far){
    c.save();c.translate(x,y);
    const {paint,line}=pens(c);
    // The pupils sit below the heavy lashes, visible between blinks.
    c.scale(far?-.5:1,1);
    paint('M-32 -6 Q2 -10 32 -33 L28 -24 L44 -28 L34 -12 L46 -13 L32 4 L-6 14Z',tone,2);
    line('M-33 -12 Q-8 -15 12 -30',flesh[0],5);
    c.restore();
    glare(c,x,y,far?17:34,far?19.5:22,far,false,[light[2],light[1],light[0]]);
  }

  function skull(c){
    const {paint,line,wash}=pens(c);
    paint('M-117 -109 Q-109 -177 -34 -180 Q40 -184 71 -126 Q88 -62 35 -37 L22 -3 L-11 0 L-45 -16 L-64 -28 L-95 -29 L-110 -55 Q-123 -68 -117 -109Z',
      wash(-98,-154,46,-46,...flesh),5);
    paint('M-88 -122 Q-60 -145 -15 -137 L23 -122 L8 -98 L-45 -72 L-106 -81Z',wash(-71,-139,-67,-82,flesh[2],flesh[1],flesh[0]));
    paint('M-100 -59 L-75 -69 L-35 -46 L9 -71 L23 -64 L16 -49 L-28 -29 L-64 -41 L-99 -45Z',wash(-41,-74,-33,-42,flesh[0],flesh[1],scar[2]));
    paint('M38 -75 Q62 -122 79 -104 C102 -81 63 -43 46 -61Z',
      wash(69,-109,59,-61,...scar),4.5);
    line('M52 -79 Q66 -101 71 -92 L64 -82 L57 -81',tone,4);
    bolt(c,62,-62,6.6,sun,gold);
    paint('M-109 -30 Q-101 -58 -67 -54 Q-32 -55 -8 -29 L-2 -15 L-10 -1 L-79 4 L-110 -8Z',
      wash(-91,-50,-24,-14,tone,'#3f1035','#771b4e'),4.15);
    paint('M-110 -34 Q-75 -65 -28 -34 L-15 -27 Q-48 -40 -88 -29Z',scar[1],3);
    paint('M-106 -38 L-92 -42 L-94 -24 L-97 -10Z M-90 -42 L-75 -42 L-74 -28 L-84 -26Z M-70 -42 L-55 -41 L-57 -26 L-68 -28Z M-51 -41 L-32 -36 L-44 -9 L-51 -23Z',
      wash(-72,-42,-74,-19,'#ffdea1',tooth,'#ffd289'),3.1);
    line('M-38 -62 Q-11 -64 1 -84 M-31 -56 L-15 -61 M-92 -61 L-97 -58',scar[2],3.3);
    line('M-30 -58 L-20 -61 M-60 -55 L-54 -57 M-116 -55 L-112 -52',flesh[0],2.7);
    eye(c,-102,-92,true);eye(c,-40,-92,false);
    paint('M-84 -85 L-71 -88 L-60 -66 L-65 -50 L-89 -51 L-92 -60Z',
      wash(-84,-80,-65,-53,...flesh),3.7);
    paint('M-86 -54 L-79 -68 L-74 -54Z M-70 -62 L-65 -56 L-71 -54Z',tone,1.9);
    line('M-105 -68 L-102 -59 M-44 -57 Q-22 -57 -10 -67',flesh[1],4);
    sac(c,17,-62,9.7);sac(c,29,-48,5.7);
    // Three locks are fixed to the forehead. The rest trails the turn.
    paint('M-120 -113 Q-136 -162 -97 -174 L-111 -193 Q-75 -197 -60 -181 Q-46 -201 -17 -210 L-25 -185 Q48 -218 107 -173 L82 -167 L98 -127 Q94 -112 64 -105 Q46 -93 46 -59 L29 -76 L24 -110 L4 -137 Q-42 -131 -77 -110 L-84 -138Z',
      wash(-41,-199,-24,-97,...hair),5.24);
    paint('M-116 -128 Q-127 -153 -92 -165 L-99 -182 Q-60 -166 -81 -136 L-86 -147Z',hair[1]);
    paint('M-72 -126 Q-66 -183 -31 -197 L-37 -179 Q28 -208 77 -171 C18 -187 -39 -140 -72 -126Z',
      wash(-37,-200,-31,-129,hair[0],hair[1],hair[2]),3.55);
    paint('M-117 -133 Q-125 -151 -101 -167 L-93 -166 Q-115 -153 -117 -133Z M-102 -186 L-79 -181 L-74 -172 L-88 -174Z M-66 -158 Q-52 -190 -28 -202 L-34 -189Z M-35 -180 Q17 -208 75 -177 Q23 -191 -3 -181 L-16 -169Z',sun);
    paint('M-23 -160 Q16 -179 45 -169 Q22 -170 8 -156 L7 -161 L-9 -151Z',hair[0]);
    line('M-98 -175 L-90 -172 M-65 -159 L-44 -189 M-32 -181 Q4 -198 24 -192',flesh[0],4);
    line('M34 -152 Q65 -144 54 -106',hair[1],6.2);
    line('M78 -163 L88 -147 L88 -137',ice,3.8);
  }
  function jaw(c){
    const {paint,line,wash}=pens(c);
    paint('M-114 21 L-91 16 L-74 17 L-62 12 L-38 13 L-10 -16 L10 -19 L18 3 L7 25 L-23 42 L-61 52 L-90 48 L-109 52 L-116 41Z',
      wash(-67,5,-45,51,...flesh),4.3);
    paint('M-110 21 L-112 2 L-106 -4 L-97 15 L-90 14 L-91 -3 L-82 -5 L-78 15 L-70 15 L-66 3 L-60 2 L-58 13 L-46 6 L-36 -14 L-31 6 L-41 27 L-88 30Z',
      wash(-87,-8,-83,27,tooth,light[0],grey[1]),2.55);
    paint('M-116 23 L-96 18 L-72 21 L-51 15 L-24 0 L-30 20 L-59 33 L-99 31 L-111 36Z',scar[2],2.83);
    paint('M-113 35 L-101 31 L-63 35 L-95 39 L-105 46 L-112 43Z',sun);
    line('M-35 33 Q-11 22 -6 9',flesh[1],5);
    paint('M-49 14 Q-41 25 -54 32 L-57 43 L-56 58 L-62 65 L-67 58 L-63 39 L-69 30 L-91 28 L-102 21 L-73 26 L-58 18Z',
      wash(-63,17,-60,62,...light),2.65);
    line('M-59 32 L-59 46 M-80 27 L-73 28',tooth,2.1);
  }

  function gorge(c){
    const {paint,line,wash}=pens(c);
    c.fillStyle=wash(42,0,54,67,'#150e19','#2c1330','#651238','#9c2c50');
    c.fillRect(0,0,120,68);
    paint('M6 57 Q66 28 91 56 L112 67 L29 69Z',
      wash(49,44,55,66,scar[0],scar[1],scar[3]),3.12);
    line('M19 54 L48 50 L64 56 M88 64 L82 54',scar[0],2.65);
    line('M28 0 Q28 26 32 50 L37 64 M91 0 Q82 23 84 54',light[2],2.73);
  }
  function throat(f){
    const curve=f.membrane;
    const a=f.jaw.rotation.z,C=cos(a),S=sin(a);
    const j=f.jaw.position;
    const n=curve.count/2-1;
    for(let i=0;i<=n;i++){
      const u=i/n,x=-21.8+20*u,h=5.68-4.1*u*u;
      curve.setXYZ(i*2,-20.4+17.9*u,6.2-2*u,0);
      curve.setXYZ(i*2+1,j.x+x*C+h*S,j.y+x*S-h*C,0);
    }
    curve.needsUpdate=true;
  }

  function mane(c){
    const {paint,line,wash}=pens(c);
    paint('M-42 -53 Q-26 -97 47 -79 C92 -66 122 -117 153 -96 Q125 -94 112 -74 Q168 -88 193 -56 L164 -50 Q149 -12 183 -3 L151 9 Q174 26 201 15 Q193 57 133 65 L117 79 Q76 106 54 74 Q17 111 -18 88 L-27 53 L-44 25Z',
      wash(-19,-87,95,71,...hair),5.2);
    paint('M-36 -61 C8 -88 49 -46 96 -66 Q83 -54 73 -47 L121 -56 Q103 -29 56 -39 L24 -56Z',
      wash(21,-77,14,-28,hair[0],hair[1],hair[2]),3.2);
    paint('M-6 -26 Q53 -10 100 -29 L150 -48 Q122 -25 119 -4 Q91 14 56 1 L27 -7 L59 18 Q2 10 -6 -26Z M27 21 C79 46 89 6 132 18 Q135 47 156 34 Q127 71 52 48Z',
      wash(22,-35,115,53,...hair),3.7);
    paint('M26 -80 Q73 -61 118 -94 L134 -96 Q117 -87 101 -74 Q68 -65 26 -80Z M106 -64 Q151 -81 181 -60 Q155 -69 147 -61 L142 -64Z',gold);
    paint('M58 -15 Q91 -8 134 -38 Q107 -3 90 -7 L94 -11Z M44 28 Q76 41 102 20 L118 22 L109 26 Q75 48 44 28Z',hair[0]);
    line('M155 -16 L164 -10 M160 50 Q185 40 191 24',ice,3.4);
  }
  function curl(c){
    const {paint,line,wash}=pens(c);
    paint('M-16 -23 C38 -52 63 -7 115 -33 Q99 -16 81 -11 Q130 -12 140 17 Q109 2 76 16 C54 27 45 4 25 6 Q56 34 92 32 C39 64 -19 32 -33 4Z',
      wash(63,-36,52,41,...hair),4.5);
    line('M-4 -21 Q8 -29 34 -20 L55 -14 M63 -9 L79 -13 M25 21 L47 36 L68 34',hair[0],3);
    paint('M17 -26 Q37 -12 78 -15 Q61 -6 52 -9 L59 -11 L36 -11Z',flesh[0]);
  }

  function torso(c){
    const {paint,line,wash}=pens(c);
    paint('M-29 -182 L14 -160 L46 -153 L64 -130 L52 -84 L38 -49 L43 -21 L61 10 L42 21 L8 17 L-46 4 L-50 -40 L-74 -96 L-68 -127 L-41 -140Z',
      wash(-71,-122,37,-31,...flesh),4.95);
    paint('M-48 -108 L-27 -85 L13 -92 L37 -119 L56 -93 L33 -32 L42 -14 L13 1 L-43 -17 L-55 -62Z',
      wash(-30,-97,-3,-9,...suit),3.75);
    paint('M-38 -82 L-26 -73 L4 -75 L-16 -64Z',hair[1]);
    paint('M-48 -150 L-28 -159 L-5 -140 L-11 -114 L-27 -94 L-38 -79 L-51 -97 L-47 -115 L-72 -125Z',
      wash(-57,-160,-35,-82,...scar),2.95);
    line('M-40 -138 L-36 -122 L-24 -117 M-20 -140 L-17 -126',flesh[0],3.1);
    // The remains of a double-breasted laboratory coat wrap around a
    // dark high collar. The two tails flutter independently of the hips.
    paint('M-81 -145 L-62 -159 L-48 -142 L-55 -123 L-34 -99 L-36 -61 L-21 -31 L-36 12 L-53 34 L-59 13 L-68 30 L-75 9 L-65 -15 L-79 -50 L-85 -107Z',
      wash(-78,-125,-22,14,...linen),4.34);
    paint('M-65 -150 L-51 -145 L-54 -121 L-39 -105 L-38 -74 L-60 -100 L-57 -111 L-76 -113Z',
      wash(-68,-125,-42,-92,...linen),3.5);
    paint('M26 -158 L53 -164 L72 -148 L81 -119 L69 -76 L61 -55 L65 -26 L78 6 L60 1 L67 27 L52 19 L32 26 L1 -23 L-5 -76 L10 -129Z',
      wash(7,-153,45,-8,...linen),4.82);
    paint('M19 -156 L53 -145 L32 -120 L43 -111 L9 -66 L-7 -50 L-3 -86Z',
      wash(1,-129,41,-89,...linen),3.66);
    line('M-72 -92 L-74 -67 L-61 -52 M-57 -46 L-53 -41 M14 -132 L4 -94 M12 -49 L21 -38 M27 0 L38 16',chrome,3.06);
    paint('M-78 -114 L-69 -94 L-68 -65 L-59 -53 L-74 -56 L-80 -77Z M10 -67 L28 -89 L22 -66Z',sun);
    paint('M-64 -30 L-31 -21 L23 -25 L59 -36 L66 -15 L18 -5 L-22 3 L-64 -9Z',
      wash(-40,-31,17,0,...pitch),3.9);
    paint('M-35 -26 L-10 -25 L-9 -5 L-32 -4Z',wash(-30,-25,-14,-8,...steel),3.3);
    bolt(c,-21,-15,4.7);
    paint('M-40 -9 L-8 -4 L37 -16 L57 8 L36 49 L5 38 L-5 50 L-19 39 L-31 45 L-47 18Z',
      wash(-24,-12,41,46,...suit),3.4);
    line('M-29 1 L-17 19 L3 16 M12 14 L32 7 M30 32 L34 20',suit[0],2.51);
    // A medic patch matches the laboratory coat.
    paint('M-81 -73 L-54 -72 L-53 -52 L-64 -48 L-78 -57Z',linen[1],2.6);
    line('M-74 -62 L-61 -62 M-67 -68 L-67 -56',scar[1],5);
    for(const [x,y,r] of [[30,-116,15],[47,-93,9],[26,-93,6],[-38,-128,7]])sac(c,x,y,r);
  }
  function coatTail(c){
    const {paint,line,wash}=pens(c);
    paint('M-13 -11 L41 -13 L49 25 L86 53 L63 62 L89 91 L67 91 L81 106 L45 96 L21 112 L20 93 L4 87 L7 51 L-13 40Z',
      wash(-3,-8,45,103,...linen),4.45);
    paint('M45 32 L81 54 L54 56 L29 46Z M25 85 L64 96 L46 89Z',linen[1]);
    line('M8 3 L18 27 M27 60 L34 67 M43 32 L59 48',chrome,2.45);
  }

  function arm(c){
    const {paint,line,wash}=pens(c);
    paint('M-34 -23 Q-21 -49 4 -46 L25 -40 L30 -24 L37 -21 L34 4 L31 15 L32 27 L16 61 L8 77 L-9 80 L-30 65 L-26 50 L-34 40 L-37 12Z',
      wash(-36,-21,23,47,...flesh),4.3);
    paint('M-33 -36 L-14 -43 L20 -48 L38 -31 L45 -18 L36 -4 L37 12 L21 4 L15 17 L-1 6 L-36 15 L-32 -4 L-42 -14Z',
      wash(-21,-47,22,10,...linen),3.5);
    paint('M-37 -15 L-28 -33 L15 -40 L-19 -28Z',sun);
    for(const [x,y,r] of [[-13,24,10],[9,9,13],[15,34,8],[28,-11,6]])sac(c,x,y,r);
    line('M-29 35 L-21 45 M-8 54 L-6 69 M-34 -18 L-22 -35',flesh[0],2.72);
  }
  function brood(c){
    const {paint,line,wash}=pens(c);
    paint('M-38 -4 L-26 -26 L-11 -30 Q4 -52 21 -34 L35 -27 L43 -7 L33 12 L11 22 L-12 25 L-35 11Z',
      wash(-24,-39,19,21,...scar),3.9);
    sac(c,-4,-12,20);sac(c,21,-4,12.5);sac(c,-24,1,8.5);
    line('M-26 -18 L-15 -25 M10 13 L17 12 M32 -19 L37 -11',flesh[0],3.15);
  }

  function forearm(c){
    const {paint,line,wash}=pens(c);
    paint('M-25 -14 Q-11 -30 11 -23 L20 -10 L18 3 L29 23 L20 61 L15 85 L-12 94 L-24 80 L-20 62 L-33 33Z',
      wash(-33,0,25,25,...flesh),4.6);
    paint('M-23 22 Q-18 -1 -4 -1 L8 17 L3 38 L-9 68 L-12 40Z',
      wash(-27,6,9,38,flesh[0],flesh[1],scar[1]),2.8);
    paint('M-29 31 L-19 -2 L-10 -5 L-18 28 L-20 53Z',sun);
    line('M16 20 L22 26 L14 49',flesh[1],4);
    sac(c,11,12,10);sac(c,-23,18,6.1);
    paint('M-17 68 L17 57 L21 69 L-17 79Z',wash(-18,70,21,65,...linen),2.85);
    line('M-7 69 L8 64',tone,2.4);
  }

  function finger(c,x,y,a,k){
    const {paint,line,wash}=pens(c);
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);
    paint('M-9 -6 Q-5 -14 5 -9 L10 8 L6 24 L16 46 L7 49 L-6 34 L-12 23 L-7 9Z',
      wash(-11,11,7,24,...flesh),3.17);
    paint('M7 39 L16 41 Q32 51 24 72 L20 57 L6 48Z',
      wash(11,40,26,64,tooth,'#e5bf7c','#763944'),2.81);
    line('M-5 5 L-3 14 M-4 24 L1 32',flesh[0],2.45);
    paint('M11 45 L21 48 L25 57Z',sun);
    c.restore();
  }

  function palm(c){
    const {paint,line,wash}=pens(c);
    finger(c,18,26,-.32,.68);
    finger(c,7,35,-.11,.86);
    finger(c,-14,31,.135,.99);
    paint('M-17 -12 L-1 -18 L17 -11 L19 7 L31 19 L25 31 L10 38 L4 35 L-7 42 L-21 39 L-29 30 L-32 19 L-23 5Z',
      wash(-28,-7,19,30,...flesh),4.15);
    finger(c,-25,27,.28,1);
    paint('M-6 3 Q11 5 25 14 L41 23 L52 40 L43 44 L32 33 L16 28 L1 28Z',
      wash(-3,6,37,29,...flesh),3.66);
    paint('M39 36 L51 34 L54 45 L49 62 L43 47Z',wash(39,37,49,60,tooth,grey[0],grey[2]),2.55);
    line('M-17 -8 L-15 9 L-21 16 M-10 21 L-7 28 M19 15 L28 19',flesh[0],2.5);
    line('M-20 2 L-26 20',sun,4.2);
    sac(c,-10,5,8.35);
  }
  function rear(c){
    forearm(c);
    c.save();c.translate(0,81);c.rotate(-.08);palm(c);c.restore();
  }

  function thigh(c){
    const {paint,line,wash}=pens(c);
    paint('M-32 -19 L9 -21 L32 -2 L27 23 L32 35 L21 56 L9 72 L-15 69 L-28 52 L-34 34Z',
      wash(-33,6,23,55,...flesh),4.21);
    paint('M-34 -11 L-13 -21 L30 -8 L33 34 L22 58 L3 52 L-7 63 L-10 49 L-27 53 L-36 37Z',
      wash(-26,-6,16,50,...suit),3.7);
    line('M-25 16 L-22 27 L-14 40 M-4 14 L9 22 M16 32 L14 44',suit[0],2.75);
    paint('M-28 1 L-24 24 L-13 43 L-28 36Z',linen[2]);
  }
  function shin(c){
    const {paint,line,wash}=pens(c);
    paint('M-19 -15 L7 -21 L26 -3 L19 13 L23 27 L12 52 L18 75 L-12 80 L-17 60 L-10 42 L-24 24 L-31 6Z',
      wash(-26,-3,26,14,...flesh),4.2);
    paint('M-23 -7 L-4 -14 L9 3 L-1 16 L-20 12Z',
      wash(-16,-11,5,12,...scar),2.8);
    line('M-22 0 L-17 -5 L-12 -4 M-12 22 L-5 27 L-4 48 M-9 56 L-7 61',flesh[0],2.87);
    line('M-26 4 L-20 20 L-11 33',sun,4.6);
    sac(c,11,8,7.35);sac(c,17,18,4.7);
  }
  function foot(c){
    const {paint,line,wash}=pens(c);
    paint('M-56 7 L-32 1 L-20 -6 L-15 -19 L13 -22 L22 3 L24 15 L8 24 L-5 20 L-17 23 L-37 30 L-53 28 L-67 31 L-71 21Z',
      wash(-38,-8,4,26,...flesh),4.26);
    paint('M-67 14 L-54 15 L-48 21 L-52 29 L-70 30 L-78 35Z M-44 20 L-33 20 L-34 28 L-52 33Z',
      wash(-65,16,-63,33,tooth,grey[0],grey[2]),2.79);
    line('M-53 11 L-32 6 L-17 -4',sun,5);
    line('M-24 4 L-9 -6 M-55 12 L-47 9 M1 -7 L9 -2',flesh[0],2.53);
    sac(c,4,5,6.43);
  }

  // Roots stay put while the lips of the sac part. Only the damaged
  // membrane gets an HP strip. The amber arc records progress to hatch.
  let cache=null;
  function paintEgg(){
    function tile(fn){
      const canvas=document.createElement('canvas');
      canvas.width=264;canvas.height=244;
      const c=canvas.getContext('2d');
      c.translate(132,216);fn(c);
      return canvas;
    }
    const root=tile(c=>{
      const {paint,line,wash}=pens(c);
      paint('M-122 5 L-93 -9 L-85 -28 L-60 -34 L-49 -64 L-37 -25 L-9 -44 L25 -21 L63 -47 L81 -23 L112 -9 L128 10 L80 -2 L50 11 L9 6 L-36 11 L-89 2Z',
        wash(-12,-47,3,7,...scar),5.2);
      line('M-99 -4 L-82 -14 L-78 -24 M-41 -40 L-30 -25 M75 -15 L99 -7 L106 -2',flesh[0],3.7);
      line('M-76 -7 L-65 -17 L-40 -18 M26 -6 L45 -19 L81 -11',tone,4.7);
      sac(c,-71,-14,12.5);sac(c,82,-10,8.65);
    });
    const pod=tile(c=>{
      const {paint,line,wash,spot}=pens(c);
      paint('M-70 -25 Q-100 -64 -62 -134 C-43 -166 -11 -192 9 -191 Q61 -171 77 -91 L74 -54 L59 -11 L20 5 L-40 -1Z',
        wash(-59,-142,69,-37,...scar),6.2);
      paint('M-63 -48 Q-82 -97 -52 -131 C-21 -180 27 -197 55 -116 C82 -57 39 -5 5 -12 L-38 -20Z',
        wash(-33,-161,25,-25,light[0],light[2],light[1],light[3]),5.16);
      paint('M-55 -131 L-37 -155 L-4 -164 L-24 -139 L-39 -138 L-48 -104Z',
        '#ffffff5e');
      line('M-63 -81 Q-64 -119 -45 -138 M-38 -146 L-18 -160 M52 -81 L53 -69',tooth,4.1);
      for(const [x,y,r] of [[-36,-112,5],[26,-127,3],[40,-92,7],[-34,-60,7]]){
        spot(x,y,r,r,'#506a3566');spot(x-1,y-2,r*.46,r*.51,light[0]);
      }
    });
    const core=tile(c=>{
      const {paint,line,wash,spot}=pens(c);
      paint('M-38 -97 Q-42 -138 4 -131 L23 -120 L26 -105 L14 -93 L21 -80 L36 -75 L45 -56 L26 -44 L-11 -45 L-33 -66 L-30 -92Z',
        wash(-25,-134,14,-53,'#426339','#1f3a38','#39213e'),4.4);
      paint('M-34 -103 L-18 -106 L-16 -96 L-26 -94Z M-11 -95 L-3 -111 L14 -114 L9 -96Z',light[1],2);
      line('M-32 -86 L-24 -89 L-14 -82 L-5 -87 M25 -63 L10 -75 L-8 -68 L-12 -72',scar[0],3.2);
      paint('M27 -56 L12 -64 L-6 -54 L-11 -43 L20 -37 L42 -47Z',scar[3],2.65);
      spot(-8,-100,4,3.8,bright);
    });
    const lip=tile(c=>{
      const {paint,line,wash}=pens(c);
      paint('M-8 -182 L5 -186 L31 -152 L20 -129 L34 -114 L23 -91 L43 -70 L28 -53 L48 -39 L57 -79 L70 -70 L77 -38 L67 -12 L33 3 L-6 -8 L12 -41 L-9 -68 L7 -90 L-7 -117 L7 -136Z',
        wash(4,-151,27,-16,...scar),5.2);
      paint('M-5 -182 L8 -169 L20 -148 L9 -132 L23 -109 L7 -94 L11 -119 L1 -130 L5 -157Z',
        wash(21,-167,1,-105,...light),3.3);
      line('M21 -138 L26 -151 M23 -78 L12 -66 L27 -55 M61 -56 L60 -37 L53 -26',flesh[0],3.3);
      sac(c,37,-20,11.3);sac(c,14,-24,7.75);
    });
    const sparks=tile(c=>{
      const {paint,line}=pens(c);
      paint('M-45 -53 L-49 -112 L-29 -123 L5 -147 L41 -130 L18 -120 L-4 -125 L-32 -97Z',tooth);
      line('M-12 -28 L-43 -64 L-48 -72 L-76 -85 M27 -48 L10 -61 L21 -83 L7 -102 L42 -143',tooth,6);
    });
    return {root,pod,core,lip,sparks};
  }
  function egg(c,cc,time){
    const art=cache||(cache=paintEgg());
    const fx=global.CombatSignals;
    const t=clamp(1-cc.timer/cc.maxTimer);
    const hp=clamp(cc.hp/cc.maxHp);
    const age=t*cc.maxTimer;
    const wave=sin(time*8.15+t*t*23+cc.x*.018);
    const seed=cc.x%3>1?1:-1;
    const hit=clamp(cc.hitFlash/.08);
    const scale=.393;
    const opening=smooth(.41,1,t)*.35+(1-hp)*.159;
    const bounce=.15*sin(PI*clamp((age-.091)/.29));
    const rise=.59+.41*smooth(0,.15,age)+bounce;
    c.save();c.translate(cc.x,cc.y);
    c.drawImage(global.GameRenderer._getSoftShadowSprite(),-58,-9,116,24);
    c.scale(scale*seed,scale);
    c.drawImage(art.root,-132,-216);
    c.scale(1+wave*.044+.065*hit,rise*(1-.016*wave-.083*hit));
    c.rotate(.018*wave-.056*hit);
    c.drawImage(art.pod,-132,-216);
    c.save();
    c.globalAlpha=.66+.25*t;c.translate(wave*3,-7*t+2*wave);
    c.rotate(.052*wave);c.drawImage(art.core,-132,-216);
    c.restore();
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      c.rotate(opening+.033*wave);
      c.drawImage(art.lip,-132,-216);c.restore();
    }
    if(hit>0){c.globalAlpha=.89*hit;c.drawImage(art.sparks,-132,-216);c.globalAlpha=1;}
    c.restore();
    c.save();c.translate(cc.x,cc.y);
    if(t>.72)fx.glow(c,0,-36,91,107,fx.toxin,(t-.72)*(.96+.29*wave));
    c.lineCap='round';
    const y=-52*rise;
    const start=-PI*.854,span=PI*.71;
    c.beginPath();c.arc(0,y,35,start,start+span);c.strokeStyle=tone;c.lineWidth=7;c.stroke();
    if(t>0){
      c.beginPath();c.arc(0,y,35,start,start+span*t);
      c.strokeStyle=t>.74?'#ff8b22':'#ffd645';c.lineWidth=3.45;c.stroke();
    }
    if(hp<1){
      c.fillStyle=tone;c.fillRect(-28,y-46,56,7);
      c.fillStyle=toxin;c.fillRect(-26,y-44,52*hp,3);
    }
    c.restore();
  }

  function acid(c,z,d,t,fx){
    const m=z.mouth;
    if(!m||m.frame!==t)return;
    const spit=d.action==='acid',cast=d.action==='brood';
    const elapsed=t-d.releaseAt;
    const wind=z.state==='windup';
    const released=!wind&&elapsed>=0&&elapsed<.42;
    if(!(spit||cast)||!(wind||released))return;
    if(cast){
      const pt=z.gland;
      if(!pt||pt.frame!==t)return;
      const a=wind?clamp((t-d.since)/d.duration):clamp(1-elapsed/.27);
      fx.glow(c,pt.x,pt.y,83,81,fx.toxin,.63*a);
      return;
    }
    if(wind)return;
    const wave=elapsed<.277?sin(PI*(elapsed%.092)/.092):0;
    fx.glow(c,m.x,m.y,67+21*wave,57,fx.toxin,(1-elapsed/.42)*(.51+.28*wave));
    if(elapsed<.28&&!global.VfxSystem.reduced){
      for(let i=0;i<5;i++){
        const q=(t*5+i*.2)%1;
        const x=m.x+z.facing*(q*43+6);
        const y=m.y+q*(i*8-14)+q*q*19;
        fx.streak(c,x,y,x-z.facing*6,y-2,(1-q)*2.1,light[i%3]);
      }
    }
  }
  global.BroodPaint={egg,acid};

  function attach(f,add,rec){
    f.tail=add('tail',rec.torsoG,6.15,3.8);
    f.gorge=add('gorge',rec.headG,0,0);
    f.membrane=global.BossInk.ribbon(f.links.gorge.mesh,6);
    f.mane=add('mane',rec.headG,8.5,17.4);
    f.curl=add('curl',rec.headG,11.3,25.9);
    f.lock=add('lock',rec.headG,11,11,true,'curl');
    f.bud=add('bud',rec.armFG,.56,1.92);
  }
  function shift(rec,o,f){
    const z=o.actor||{},d=z.duel||{};
    const wind=z.state==='windup';
    const u=d.duration?clamp((o.time-d.since)/d.duration):0;
    const age=o.time-(d.releaseAt??-5);
    const follow=z.state==='chase'&&age>=0&&o.time-d.breakAt>=.98;
    f.breathe=sin(o.time*4.32+(o.phaseSeed||0));
    f.air=wind?smooth(.03,.55,u):follow?1-smooth(.03,.42,age):0;
    f.lay=wind?smooth(.62,.999,u):follow?1-smooth(.12,.45,age):0;
    f.spit=d.action==='acid'?(wind?smooth(.36,.97,u):follow?1-smooth(.298,.53,age):0):0;
    f.brood=d.action==='brood'?f.air:0;
    f.rain=d.action==='rain'?f.air:0;
    f.beat=f.spit*max(0,sin(PI*clamp(age/.287)*6));
    if(f.spit){
      const base=rec.pelvis.position;
      base.x=mix(base.x,-.4,f.spit);
      base.y=mix(base.y,rec.preBend,f.spit);
      rec.torsoG.rotation.z=mix(rec.torsoG.rotation.z,.06,f.spit);
    }
    if(f.brood)rec.pelvis.position.y-=4.2*f.lay;
  }
  // Two links from the hips to the mouth. The target is the same in
  // world units as the four real acid droplets, independent of screen.
  function spit(rec,o,f){
    const z=o.actor;
    const {x,y}=rec.pelvis.position;
    const neck=rec.tpl.rig.torso.neck;
    const dx=-54/rec.root.scale.y-x;
    const dy=z.height*.64/rec.root.scale.y-y;
    const a=hypot(...neck),b=hypot(...mouth);
    const h=clamp(hypot(dx,dy),Math.abs(a-b)+.02,a+b-.02);
    const r=atan2(dy,dx);
    const body=r-acos(clamp((a*a+h*h-b*b)/(2*a*h),-1,1))-atan2(neck[1],neck[0]);
    const head=r+acos(clamp((b*b+h*h-a*a)/(2*b*h),-1,1))-atan2(mouth[1],mouth[0]);
    rec.torsoG.rotation.z=turn(rec.torsoG.rotation.z,body,f.spit);
    rec.headG.rotation.z=turn(rec.headG.rotation.z,head-body,f.spit);
  }
  function act(rec,o,f){
    const time=o.time||0,step=f.step,run=o.moveBlend||0;
    const {air,brood,rain,lay,breathe,beat}=f;
    const stand=1-(o.attackLunge||0);
    const reachBack=smooth(.03,.32,stand)*(1-smooth(.32,.54,stand));
    const cut=smooth(.29,.55,stand)*(1-smooth(.62,1,stand));
    const hit=clamp(o.flinch||0);
    const root=rec.torsoG.rotation;
    const forward=sin(step+.35)*run;
    const pulse=.5+.5*sin(time*5.73-.21);
    root.z+=.028*forward-.053*reachBack+.052*cut-.22*rain;
    rec.headG.rotation.z-=.18*air+.04*forward-.11*cut;
    if(f.spit)spit(rec,o,f);
    const env=arms(rec,o);
    // The palms thrust in opposite directions. A downward palm points to
    // the eggs, an overhead gesture launches the rain.
    let x=-25.5+forward*7.45+17*reachBack-7.5*cut+5.52*hit;
    let y=25.3+2.86*breathe+6.6*reachBack+13.2*cut+5.1*hit;
    let wrist=-.86-.21*breathe+.19*forward+.25*reachBack-.43*cut;
    const summon=brood+rain;
    const high=rain+brood*(1-lay);
    const far=brood*lay;
    x=mix(x,env.x+16-39*lay,summon);
    y=mix(y,env.y+16,high);
    y=mix(y,21.2,far);
    wrist=turn(wrist,-2.36-.4*breathe,high);
    wrist=turn(wrist,-.38,far);
    y=max(y,global.InkBinding.support(rec.tpl.rig.grip.edge,-wrist)+.81);
    reach(rec,f,x-env.x,y-env.y,wrist);
    const bx=mix(-22.2-5.8*forward-14.9*cut,-27-8.67*lay,summon);
    const by=mix(28.7-2.2*breathe+3.1*cut,env.y+12.25,high)-5.33*far;
    support(rec,f,bx,by,1,1);
    f.turn+=.18*air-.22*lay+.12*hit;
    f.mane.rotation.z=.12+.057*sin(time*3.74)+.05*forward+.11*run-.23*hit+.12*cut-.19*high;
    f.curl.rotation.z=.07+.14*sin(time*4.35-.8)-.22*hit+.15*run-.27*lay+.29*cut;
    f.lock.rotation.z=-.19+.083*sin(time*5.13-.4)+.17*forward-.32*hit+.12*run-.26*lay;
    const clothTilt=.25+.073*breathe+.31*run-.11*hit+.26*cut+.08*forward;
    const room=rec.pelvis.position.y+f.tail.position.y*cos(root.z)+f.tail.position.x*sin(root.z)-.65;
    let drag=clothTilt+.18*root.z;
    // The hem skims the road as the hips sink into a crouch.
    const edge=rec.tpl.rig.tail.edge;
    for(let i=0;i<edge.length;i+=2){
      const x=edge[i],y=edge[i+1];
      if(y*cos(drag)-x*sin(drag)>room){
        drag=max(drag,acos(clamp(room/hypot(x,y),-1,1))-atan2(x,y));
      }
    }
    f.tail.rotation.z=drag-root.z;
    f.jaw.rotation.z=.084+.07*breathe+.23*air+.182*f.spit+.15*beat+.25*cut+.19*hit;
    throat(f);
    const swell=1+.066*pulse+brood*(.43+.13*sin(time*19))+.1*rain;
    f.bud.scale.set(swell,swell,1);
    f.bud.rotation.z=.06+.09*breathe-.12*lay;
    f.impact=[-5.8,-14.5];
  }

  function aim(rec,o,f,point){
    const z=o.actor;
    z.mouth=point(z.mouth||{},rec,o,rec.headG,...mouth);
    z.crown=point(z.crown||{},rec,o,rec.headG,-5,21);
    z.sternum=point(z.sternum||{},rec,o,rec.torsoG,-4.1,19.5);
    if(f.spit>.1||z.duel?.action==='acid'&&z.state==='windup')Object.assign(z.toolTip,z.mouth);
    if(f.brood>0)z.gland=point(z.gland||{},rec,o,f.bud,-1.2,2);
  }

  function drop(rec,o,f,t,k){
    const bend=smooth(.05,.72,t),lift=sin(PI*t);
    f.mane.rotation.z=.1-k*.13*lift+(.19-.34*k)*bend;
    f.curl.rotation.z=.23-.18*lift+(.27-.47*k)*bend;
    f.lock.rotation.z=-.09-.25*lift+(.06-.32*k)*bend;
    f.tail.rotation.z=.13+.33*lift-.17*k*bend;
    throat(f);
    const size=1-.28*bend;
    f.bud.scale.set(size,size,1);f.bud.rotation.z=.09;
  }
  function* paint(put){
    put('head',-140,-220,258,254,skull);
    put('gorge',0,0,120,68,gorge);
    put('jaw',-128,-28,159,102,jaw);
    yield;
    put('mane',-53,-120,268,237,mane);
    put('curl',-42,-51,196,108,curl);
    put('tail',-23,-21,124,159,coatTail);
    yield;
    put('torso',-95,-191,189,251,torso);
    put('arm_weapon_1p',-50,-56,105,155,arm);
    put('arm_back_1p',-50,-56,105,155,arm);
    put('bud',-48,-50,101,87,brood);
    yield;
    put('bracer',-44,-38,88,143,forearm);
    put('grip',-67,-31,132,165,palm);
    put('backGlove',-75,-38,155,247,rear);
    yield;
    put('thigh',-46,-30,91,112,thigh);
    put('shin',-43,-30,79,123,shin);
    put('shoe',-86,-31,121,73,foot);
  }
  register('matriarch',{paint,act,aim,attach,drop,shift,ankle:13.12,jaw:[.92,5.03],
    upper:14.2,lower:16.5,backUpper:14.2,backLower:16.2,tip:[-5.8,-14.5],
    order:{tail:2.5,mane:3,curl:11,lock:3.1,bud:19.5,gorge:14.5}});
})(window);
