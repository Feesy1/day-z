// The Warden carries a hinged visor and a three-cell surge arrester.
// The conductor is part of the shield in the left hand. The right hand
// lifts the stun launcher into the shell's actual departure position.
(function(global){
  'use strict';
  const {register,pens,bolt,glare,sun,gold,chrome,ice,steel,amber,tone,
    clamp,turn,smooth,mix,arms,reach,support}=global.BossInk;
  const {cos,sin,PI,max}=Math;
  const blue=['#b7efff','#5294b9','#365285','#1d233f'];
  const copper=['#ffe787','#e07e43','#96373b','#341633'];
  const skin=['#fff4b1','#b7d85a','#569e65','#295250'];
  const aqua=['#f1ffff','#32fbec','#179db0','#1b3d73'];

  function head(c){
    const {line,paint,wash}=pens(c);
    // Folded, sprung neck protection behind the ear pads.
    paint('M37 -75L88 -63Q97 -13 128 -5L126 24L101 33L60 23L24 -14Z',wash(83,-47,104,28,...steel),5.2);
    paint('M55 -50Q76 8 128 11L110 22L83 11L58 -14Z',tone);
    line('M80 -8L94 1M105 6L122 8M90 -28L102 -13',blue[0],3.1);
    // A long diagonal brow overlaps the broken left cheek.
    paint('M-100 -109L-35 -153L40 -117L40 -35L7 -17L1 14L-41 22L-77 11L-85 -15L-105 -26L-107 -61L-114 -84Z',
      wash(-98,-83,9,13,...skin),5.1);
    paint('M-92 -28L-99 -14L-90 4L-74 17L-40 11L-11 0L-3 -17L-23 -33L-58 -27L-84 -32Z',tone,3.8);
    paint('M-103 -65 Q-53 -90 -3 -72 L2 -39 L-37 -25 L-48 -22 L-90 -27 L-104 -37Z',wash(-71,-86,-50,-26,skin[3],skin[1],skin[2]));
    paint('M-103 -44 Q-82 -30 -59 -38 L-44 -34 L-18 -38 L-26 -21 L-87 -26Z',wash(-71,-38,-32,-21,skin[0],skin[1],skin[2]));
    line('M-44 -37 Q-22 -33 -14 -52 M-105 -49 L-99 -41',skin[3],3.4);
    glare(c,-91,-58,15,19,true);
    glare(c,-39,-60,29,21,false,true);
    paint('M-74 -53 L-68 -53 L-58 -39 L-63 -32 L-82 -32Z',wash(-77,-51,-61,-32,...skin),3.7);
    paint('M-74 -33 L-70 -42 L-67 -33Z',tone);
    paint('M-98 -23 Q-76 -32 -37 -26 L-21 -23 L-32 -19 L-96 -16Z','#d45757',2.4);
    paint('M-97 -23 L-84 -23 L-86 -10 L-92 -6Z M-82 -24 L-67 -24 L-68 -12 L-78 -12Z M-63 -24 L-50 -23 L-52 -16 L-60 -14Z M-47 -23 L-31 -26 L-34 -14 L-41 -9Z',
      wash(-62,-24,-61,-10,'#edbb6a','#fffad1','#ffe9b2'),2.45);
    // A broad crown with a warm enamel rim above the hinged visor.
    paint('M-112 -88Q-114 -153 -70 -173Q-32 -200 45 -181Q103 -166 105 -105L101 -69L63 -39L9 -46L-1 -84L-65 -92Z',
      wash(-67,-200,25,-67,...blue),6.1);
    paint('M-106 -102 C-92 -191 2 -201 62 -169 Q0 -183 -50 -153 Q-77 -140 -80 -105Z',gold);
    paint('M-92 -140 Q-60 -188 13 -181 Q-41 -169 -63 -142Z',sun);
    paint('M-34 -166 Q35 -181 65 -147 L91 -124 Q44 -157 -10 -140Z',wash(1,-176,17,-137,blue[0],blue[1],blue[2]));
    paint('M-65 -185 L-40 -189 Q-74 -150 -69 -105 L-95 -98 Q-99 -147 -65 -185Z',wash(-93,-166,-66,-156,...blue),3.9);
    line('M-86 -128 Q-83 -157 -65 -176 M-26 -176 L8 -177',chrome,4.2);
    // Shield badge carries the same lightning mark as the arm.
    paint('M-85 -149 L-54 -160 L-22 -154 L-21 -125 L-48 -104 L-72 -111Z',wash(-56,-159,-39,-106,...amber),4.3);
    paint('M-77 -145 L-53 -151 L-30 -148 L-30 -129 L-49 -112 L-68 -122Z',wash(-77,-149,-39,-121,...blue),2.6);
    paint('M-59 -147 L-41 -147 L-51 -134 L-42 -136 L-58 -116 L-56 -130 L-64 -128Z',sun,2.1);
    paint('M-16 -138 Q17 -142 66 -126 L42 -131 L57 -122 L-6 -121Z',blue[2]);
    line('M-3 -147 Q29 -150 42 -142 M6 -135 L25 -135 M74 -150 L82 -142',blue[0],2.65);
    line('M70 -151 Q92 -137 95 -108',ice,3.8);
    paint('M-123 -91L-111 -111Q-46 -125 24 -106L48 -90L36 -69L7 -74L-1 -84Q-50 -98 -103 -81L-123 -80Z',
      wash(-70,-123,-70,-78,...blue),5.3);
    paint('M-116 -98 L-108 -108 Q-51 -120 9 -106 Q-54 -111 -96 -99Z',sun);
    line('M-110 -104 Q-80 -111 -56 -111',chrome,4);
    paint('M26 -108L61 -123L89 -115L98 -80L92 -31L74 -16L34 -23L19 -42Z',wash(23,-115,93,-27,...blue),5);
    paint('M56 -104L75 -108L86 -97L81 -52L66 -37L49 -40L45 -58Z',wash(49,-99,77,-40,...steel),3.4);
    paint('M32 -106 L61 -117 L81 -111 L57 -108 L39 -96 L31 -57Z',gold);
    line('M55 -98L67 -101M86 -46L76 -30',ice,3.5);
    bolt(c,63,-55,5.6);bolt(c,36,-57,4.9);
  }
  function jaw(c){
    const {line,paint,wash}=pens(c);
    paint('M-3 -19L13 -12L-3 15L-33 42L-88 47L-106 36L-113 15L-99 4L-85 16L-71 15L-49 14L-34 10L-21 -5Z',wash(-91,0,-66,47,...skin),4.4);
    paint('M-98 9L-92 4L-83 15L-76 6L-67 13L-60 1L-51 9L-38 2L-30 3L-38 21L-91 22Z','#fff6bd',2.4);
    line('M-85 16L-83 21M-64 12L-63 20M-46 6L-47 19M-101 25L-88 29L-51 26L-28 15',tone,2.45);
    paint('M-14 -12L3 -16L11 7L-29 34L-55 52L-99 51L-113 37L-111 21L-91 33L-51 29L-26 13Z',wash(-92,24,-73,56,...blue),4.2);
    line('M-103 33L-90 42L-59 39M-20 13L-8 9',sun,4.25);bolt(c,-36,27,5);
  }
  function visor(c){
    const {line,paint,wash}=pens(c);
    // Local to the axle. Visor rocks forward as the shield takes a hit.
    paint('M-144 -9Q-95 -29 -19 -12L10 -7L9 6L-12 16L-28 53L-47 60L-55 51L-63 63L-107 65L-129 66L-139 58Z',
      wash(-115,-9,-50,60,'#4ef5fc50','#129fb71a','#4074a61f','#279aac72'),4.1,tone);
    paint('M-134 2L-116 -3L-130 33ZM-22 5L-13 3L-42 45L-53 50ZM-35 -6L-31 -6L-62 38Z','#baffff55');
    line('M-134 5L-130 46L-125 57M-115 58L-84 56M-44 53L-35 45L-31 34',ice,3.85);
    line('M-141 -8Q-89 -23 -27 -11L4 -6',blue[1],6.1);
    line('M-137 -8 Q-107 -18 -66 -15',chrome,3.2);
    bolt(c,0,0,13.3);bolt(c,0,0,6.8,ice,blue[2]);
  }
  function vest(c){
    const {paint,line,wash}=pens(c);
    paint('M-54 -145L-21 -178L31 -174L71 -146L90 -97L81 -48L91 -2L80 25L33 32L-46 28L-56 10L-74 13L-84 -12L-70 -59L-86 -104Z',
      wash(-77,-140,56,30,...blue),5.2);
    paint('M-52 -140L-42 -168L15 -157L24 -130L-11 -98L-39 -111Z',wash(-42,-139,-9,-105,...skin),3.7);
    paint('M-69 -167L-48 -173L-28 -121L14 -140L46 -181L77 -171L64 -123L16 -95L-37 -85L-58 -109Z',
      wash(-68,-152,-34,-86,...steel),4.6);
    line('M-58 -158L-41 -126M-14 -121L6 -135L30 -134M45 -162L66 -172',chrome,3);
    paint('M-65 -135L-46 -111L4 -121L59 -139L65 -80L54 -52L16 -36L-48 -37L-77 -63L-84 -105Z',
      wash(-78,-125,-29,-35,...blue),5.1);
    line('M-66 -111L-49 -96L6 -105M-76 -87L-69 -64L-49 -45M-7 -50L20 -55',chrome,2.7);
    paint('M-40 -88L-6 -94L-10 -69L-21 -58L-38 -67Z',wash(-36,-85,-19,-57,...amber),2.85);
    paint('M-79 -28L-45 -16L14 -20L64 -35L83 -32L88 -6L58 5L-28 15L-75 7L-84 -5Z',wash(-40,-31,-42,5,...steel),4.8);
    for(let i=0;i<3;i++){
      c.save();c.translate(i===0?-47:18+(i-1)*35,-4-i*5);
      paint('M-14 -13L13 -18L14 17L-14 20Z',wash(-9,-12,12,16,...blue),3.7);
      line('M-12 -6L-1 -1L14 -8',tone,3.8);bolt(c,0,1,3.6);c.restore();
    }
    bolt(c,62,-57,5.1);
  }
  function sleeve(c){
    const {paint,line,wash}=pens(c);
    paint('M-31 -25L14 -30L41 -4L43 50L35 83L8 94L-29 89L-39 60L-43 22Z',wash(-38,1,39,23,...steel),4.7);
    paint('M-37 33L-2 42L42 25L41 49L14 66L-32 58Z',wash(-18,34,32,63,...amber),4);
    line('M-35 42L-10 58M-11 38L13 63M15 36L31 49',tone,8.2);
    paint('M-44 19L-48 -8L-37 -38L-9 -52L18 -48L40 -34L51 -3L47 28L0 40L-31 34Z',wash(-35,-44,7,33,...blue),5.4);
    paint('M-30 -21L-5 -36L15 -32L32 -24L37 -2L21 12L-18 17L-34 2Z',wash(-15,-46,17,28,...steel),3.6);
    paint('M-42 -6 L-33 -34 L-8 -47 L26 -39 L-11 -37 L-29 -23 L-38 9Z',sun);
    line('M35 -13L37 -3M-19 25L1 27L30 20',blue[0],3.6);
    line('M-19 1L4 -14L23 -9M-14 10L5 -3L16 -1',gold,6.6);
    bolt(c,41,12);bolt(c,-22,78,5);
  }
  function cuff(c){
    const {paint,line,wash}=pens(c);
    paint('M-35 -13L-23 -29L6 -32L31 -17L38 19L31 72L8 86L-26 80L-36 59Z',
      wash(-34,29,33,41,...blue),4.8);
    paint('M-31 -10L-13 -23L13 -16L20 3L13 43L-14 51L-28 39Z',wash(-30,6,9,47,...steel),3.25);
    paint('M-15 -4L0 -10L-3 9L9 6L-7 32L-8 16L-17 19Z',wash(-15,0,4,36,...amber),2.6);
    paint('M-30 -11 L-22 -24 L2 -27 L-14 -20 L-25 -5 L-28 28Z',sun);
    line('M20 59L-1 67L-23 62',chrome,3.2);
    line('M-32 52L-15 58L11 56L31 48',tone,4);bolt(c,24,29,4.4);
  }
  function grip(c){
    const {paint,line,wash}=pens(c);
    paint('M-30 -19L-4 -29L21 -25L27 -13L30 9L15 26L-13 29L-30 20L-35 -4Z',wash(-18,-29,22,18,...blue),4.9);
    for(let i=0;i<3;i++){
      c.save();c.translate(i*13-24,2-i*1.1);
      paint('M-5 -10L5 -15L11 -11L12 12L5 19L-4 17L-6 10Z',wash(0,-11,6,18,...steel),3.15);
      line('M-1 -9L4 -10L6 -7',chrome,2.3);c.restore();
    }
    paint('M8 -19L17 -29L32 -15L29 0L17 6L6 -2L15 -10Z',wash(11,-24,24,9,...blue),3.6);
  }
  function gauntlet(c){
    cuff(c);c.translate(0,70);grip(c);
  }

  function thigh(c){
    const {paint,line,wash}=pens(c);
    paint('M-27 -25L6 -27L33 -24L38 12L33 50L24 69L-25 72L-36 59L-40 9Z',wash(-39,5,21,66,...steel),4.45);
    paint('M-34 -8L8 -10L34 -17L41 12L19 28L-12 30L-30 21Z',wash(-18,-11,8,36,...blue),3.3);
    line('M-23 -3L9 -4M16 -6L28 -9M-28 38L-10 49L16 47M10 26L25 21',chrome,2.6);
    bolt(c,18,3);bolt(c,-17,9);
  }
  function shin(c){
    const {paint,line,wash}=pens(c);
    paint('M-32 -6L-16 -23L24 -19L34 -5L33 27L26 48L29 69L-18 72L-31 41Z',wash(-27,13,35,23,...blue),4.7);
    paint('M-30 4L-20 -19L12 -14L14 15L-3 32L-22 26Z',wash(-11,-15,6,29,...steel),3.6);
    paint('M-29 20L-12 31L22 24L19 52L-8 61L-22 55Z',wash(-18,28,8,62,...steel),3.4);
    line('M-24 0L-19 -13L2 -11M-19 34L-13 49M18 37L15 48',chrome,2.6);bolt(c,24,4,4);
  }
  function boot(c){
    const {paint,line,wash}=pens(c);
    paint('M-28 -17L15 -22L33 -9L38 28L33 36L-63 35L-69 27L-65 9L-43 5Z',wash(-41,-15,1,35,...steel),5.2);
    paint('M-67 15L-51 8L-15 12L-5 25L-64 28Z',wash(-41,7,-38,30,...blue),3.4);
    paint('M-65 25L-22 28L35 20L36 36L14 36L7 32L-11 36L-62 36Z',tone,2.4);
    line('M-60 17 L-50 12 L-34 15 M-19 -6 L8 -11',sun,5.25);
    paint('M-62 28 L-28 31 L29 24 L31 31 L0 30 L-10 33 L-61 33Z',steel[2]);
    bolt(c,16,6,5.1);
  }
  function shield(c){
    const {paint,line,wash}=pens(c);
    // The wedge is thickest near the hand. Its lower edge is chamfered
    // to clear the front boot in the low, grounded stance.
    paint('M-54 -118L-8 -123L17 -107L18 76L7 106L-29 117L-75 111L-101 87L-106 -88L-94 -103Z',
      wash(-62,-116,16,-14,...steel),5.4);
    paint('M-22 -107L6 -103L13 -92L10 75L0 92L-28 107L-48 103L-37 43L-38 -73Z',
      wash(-30,20,7,24,...blue),4.4);
    paint('M-10 -59L4 -57L4 57L-15 72L-23 55L-23 -34Z',tone,2.4);
    line('M-1 -44L-2 17M-8 35L-8 56',steel[1],5);
    paint('M-97 -103L-64 -112L-48 -104L-36 70L-41 103L-69 114L-100 91L-111 58L-113 -76Z',
      wash(-103,-120,-50,89,...blue),5.75);
    paint('M-96 -99L-66 -104L-56 -89L-54 -60L-68 -50L-102 -55L-107 -79Z',
      wash(-87,-97,-77,-53,...steel),3.7);
    paint('M-101 -75L-66 -84L-65 -65L-99 -60Z',wash(-94,-78,-71,-61,...aqua),3.75);
    paint('M-105 -82 L-94 -99 L-68 -107 L-57 -104 L-93 -90Z M-38 -110 L-11 -119 L6 -109 L-19 -111 L-30 -90Z M-29 -57 L-24 -64 L-21 1 L-31 26Z',sun);
    line('M-97 -71L-83 -74 M-51 -111L-14 -115L1 -109',chrome,3.5);
    paint('M-107 43L-63 49L-49 90L-67 104L-89 84L-103 77Z',wash(-96,54,-66,104,...steel),3.65);
    paint('M-105 48L-57 58L-54 74L-99 66Z',wash(-91,50,-84,71,...amber),2.6);
    line('M-89 53L-96 64M-69 57L-76 68',tone,8.2);
    paint('M-111 -44L-73 -52L-50 -43L-47 34L-60 49L-97 46L-112 32Z',
      wash(-101,-47,-51,38,...copper),4.65);
    paint('M-92 -41L-65 -42L-57 -35L-56 34L-86 39L-98 31L-99 -31Z',tone,3.8);
    for(let i=0;i<3;i++){
      c.save();c.translate(-78,-25+i*24);
      paint('M-17 -8L-11 -10L13 -10L17 -6L17 5L10 9L-11 9L-17 5Z',wash(-17,-2,15,-5,...blue),2.55);
      line('M-10 -6L7 -6',chrome,2.4);c.restore();
    }
    line('M-107 -22L-107 5M-55 -41L-52 -26M-93 40L-70 42M-93 75L-84 81',chrome,2.8);
    for(const y of [-63,-23,18,64]){
      c.save();c.translate(-102,y);
      paint('M-3 -8L6 -6L10 8L4 15L-6 10L-12 4L-11 -4Z',wash(-11,-9,6,9,...steel),3.1);
      paint('M-7 -5L-34 6L-7 11L-3 5Z',wash(-16,-3,-14,11,...steel),3.6);
      line('M-28 5L-13 2',ice,2.55);c.restore();
    }
    for(const [x,y] of [[-21,-91],[0,-78],[-62,-52],[-49,87],[-23,90],[-68,85]])bolt(c,x,y,4.35);
  }
  function rod(c){
    const {paint,line,wash}=pens(c);
    paint('M-8 36L-7 -38L4 -39L8 33Z',wash(-8,-3,6,1,...steel),3.4);
    for(let i=0;i<4;i++){
      c.save();c.translate(0,-17+i*10);
      paint('M-13 1L-10 -5L10 -5L14 0L10 5L-12 5Z',wash(-8,-2,12,4,...aqua),2.7);
      c.restore();
    }
    paint('M-12 -32L0 -47L11 -31L7 -23L-6 -23Z',wash(-12,-37,6,-29,...amber),3.3);
    line('M-6 -32L-2 -39',chrome,2.55);
  }
  function launcher(c){
    const {line,paint,wash}=pens(c);
    paint('M-102 -10L-55 -12L-33 -6L37 -9L41 6L-22 8L-39 14L-102 11Z',wash(-21,-10,-20,9,...steel),4.1);
    line('M-33 -2L32 -2',chrome,2.3);
    paint('M20 -14L41 -15L47 -8L43 14L25 14Z',wash(26,-15,33,12,...copper),3.7);
    for(let i=0;i<5;i++){
      c.save();c.translate(-100+12*i,0);
      paint('M-5 -14L1 -19L6 -14L6 10L1 17L-6 15Z',wash(-3,-13,4,11,...aqua),3);
      c.restore();
    }
    paint('M-119 -12Q-75 -29 -41 -23L-17 -18L-21 -10L-94 -10L-112 -3Z',wash(-78,-25,-76,-8,...blue),3.5);
    paint('M-119 9L-56 9L-20 11L-24 19L-83 18L-108 14Z',wash(-91,9,-89,20,...steel),3.3);
    paint('M-125 -20L-112 -23L-98 -15L-98 16L-113 24L-124 16Z',wash(-115,-23,-113,23,...blue),4);
    paint('M-126 -10L-120 -16L-115 -9L-115 9L-123 15L-126 11Z',tone,2);
    paint('M-47 -22L-30 -20L-18 -14L-18 17L-32 19L-45 14Z',wash(-40,-20,-28,20,...copper),3.75);
    line('M-116 -16L-108 -14M-117 12L-113 14M-84 -15L-53 -18M-37 -14L-27 -12',ice,2.35);
    bolt(c,-31,2,6.6,chrome,aqua[2]);
  }
  function attach(f,add,rec){
    f.wall=add('wall',f.back,0,-13.7);
    f.pin=add('pin',f.wall,-9.6,17.4);
    f.glass=add('glass',rec.headG,4.7,16.9);
  }
  function act(rec,o,f){
    const z=o.actor,d=z?.duel||{},t=o.time,env=arms(rec,o);
    const s=t-d.releaseAt,wind=z?.state==='windup';
    const u=wind?clamp((t-d.since)/d.duration):0;
    const move=o.moveBlend||0;
    const sway=move*sin(f.step+.24),air=sin(3.1*t);
    const lock=d.action==='volt'||d.action==='wall';
    const recoil=clamp(o.flinch||0);
    const short=clamp(t-(d.breakAt??-5));
    const shock=sin(PI*smooth(0,.29,short));
    const broken=smooth(.008,.22,short)*(1-smooth(.61,1,short));
    const spark=z?.voltShieldTimer>0?smooth(0,.28,z.voltShieldTimer):0;
    const volt=lock&&wind?smooth(.02,.77,u):spark;
    const prime=d.action==='mortar'?(wind?smooth(.04,.8,u):s>=0?1-smooth(.085,.37,s):0):0;
    const kick=prime&&!wind?sin(PI*smooth(.018,.189,s)):0;
    const strike=(!prime&&!lock||s>.43)?clamp(o.attackLunge||0):0;
    const jolt=z?.duel?.coil?.grounded?sin(64*t):0;
    f.glass.rotation.z=-.064+.017*air-.042*sway-.072*recoil+.56*shock+.23*broken;
    f.jaw.rotation.z+=.13*volt+.21*prime+.14*shock;
    // The hand behind the rim bears the weight. Articulating the arm
    // first allows the shield to drop when the fuse discharges.
    const guard=-.084+.061*sway-.027*air-.09*volt+.11*recoil+.044*jolt-.49*prime+.69*shock+.34*broken;
    const low=global.InkBinding.support(rec.tpl.rig.wall.edge,-guard);
    const y=max(low+1.9,env.y-16.1+.66*air+1.34*sway+3.4*volt-3.74*prime+shock*2-broken*9);
    const x=rec.pelvis.position.x-8.85+sway-6.7*volt-3.2*strike+broken*5+prime*3.1;
    support(rec,f,x,y,1,1);
    f.wall.rotation.z=guard-rec.armBG.rotation.z-env.torso-f.back.rotation.z;
    f.pin.position.y=15.4+9.75*volt+1.25*jolt;
    const step=-.17*sway+.03*air;
    let a=-.42+.13*sway+.067*air-.63*volt-.31*recoil+.64*broken+.25*strike;
    let dx=-17+step*16-7.9*strike+13*volt+7.3*shock;
    let dy=-16.4+1.7*sway+5.23*strike+.81*air+1.6*volt-4.1*broken;
    if(prime){
      // Inverse shot from the shared departure point back to the grip.
      const m=global.BossAttacks.launchPoint(z);
      const aim=global.BossAttacks.launchAngle(z);
      a=mix(a,aim-.16*kick,prime);
      dx=mix(dx,-m.forward-env.x+25*cos(a)+3*kick,prime);
      dy=mix(dy,m.rise-env.y+25*sin(a)+1.2*kick,prime);
    }
    const minY=global.InkBinding.support(rec.tpl.rig.tool.edge,-a)+1.88;
    reach(rec,f,dx,max(dy,minY-env.y),a);
    f.turn+=.18*prime-.18*volt-.06*strike;
  }
  function aim(rec,o,f,point){
    const z=o.actor;
    z.coilHub=point(z.coilHub||{},rec,o,f.wall,-15.6,.2);
    z.conductor=point(z.conductor||{},rec,o,f.wall,-15.6,12.2);
    z.arrester=point(z.arrester||{},rec,o,f.pin,0,9.3);
  }
  function save(rec,o,f,p){
    p[25]=f.wall.rotation.z;p[26]=f.pin.position.y;p[27]=f.glass.rotation.z;
  }
  function drop(rec,o,f,t,k){
    const p=o.fallen?.rigPose,r=smooth(.04,.41,t);
    f.wall.rotation.z=turn(p?.[25]??-.34,-.55-.42*k,r);
    f.pin.position.y=mix(p?.[26]??15.4,15.4,r);
    f.glass.rotation.z=mix(p?.[27]??-.049,-.049,r)+.29*sin(PI*t);
  }
  function* paint(put){
    put('head',-130,-201,266,243,head);
    put('jaw',-120,-26,145,86,jaw);
    put('glass',-151,-26,172,99,visor);
    yield;
    put('torso',-96,-190,194,228,vest);
    put('arm_weapon_1p',-55,-58,113,160,sleeve);
    put('arm_back_1p',-55,-58,113,160,sleeve);
    yield;
    put('bracer',-45,-39,90,133,cuff);
    put('backGlove',-45,-39,90,145,gauntlet);
    put('grip',-41,-35,81,73,grip);
    put('tool',-133,-29,187,59,launcher);
    yield;
    put('thigh',-46,-34,94,113,thigh);
    put('shin',-39,-29,80,107,shin);
    put('shoe',-76,-29,122,73,boot);
    yield;
    put('wall',-143,-130,168,254,shield);
    put('pin',-18,-53,36,95,rod);
  }
  register('warden',{paint,act,attach,aim,drop,save,memory:3,ankle:10.8,upper:15.95,lower:16.55,backUpper:14,backLower:13.7,
    balance:-12.25,tip:[-25,0],jaw:[-.7,-1.7],order:{glass:17,wall:18,pin:17.5},
    rig:{track:'warden_shield',thigh:{boneLen:10.05},
      torso:{neck:[-2.6,30.75],hipF:[-4.9,4.8],hipB:[4.8,4.8],shF:[8,24.3],shB:[-7,22.2]}}});
})(window);
