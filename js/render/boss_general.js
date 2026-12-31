// The General, before and after the crossing. The same beret and
// articulated skull remain under the damage on his second appearance.
(function(global){
  'use strict';
  const {register,pens,bolt,glare,sun,gold,ice,chrome,amber,tone,
    clamp,turn,smooth,mix,arms,reach,support}=global.BossInk;
  const {cos,sin,PI,max,abs}=Math;
  const berry=['#ffb242','#fa343a','#b0123b','#581733'];
  const scarlet=['#ffe9bd','#ff7841','#f42635','#9d1638','#451831'];
  const blue=['#fff9cd','#8ca8dc','#485681','#261e3e'];
  const cloth=['#8c9ecd','#425988','#2a335b','#191830'];
  const medal=['#fff9af','#faac41','#b34439','#531e2b'];
  const fox='#ffd775',fire='#ff472b',glint='#fff9df';

  function beret(c){
    const {paint,line,wash}=pens(c);
    // Cloth bunches at the temple and catches the light on the seam.
    paint('M-105 -97Q-138 -123 -111 -152Q-90 -178 -60 -188Q-5 -199 37 -191Q76 -185 112 -138Q138 -107 135 -85Q127 -64 92 -68L29 -76L-71 -88Z',
      wash(-77,-197,0,-80,...cloth),5.95);
    paint('M-115 -127 Q-100 -157 -67 -178 Q-2 -204 67 -175 Q-18 -192 -76 -147 L-101 -108Z',gold);
    paint('M-106 -135 Q-91 -166 -49 -184 Q-47 -171 -80 -159Z M-28 -187 Q16 -200 64 -176 L35 -183Z',sun);
    paint('M-30 -157 Q44 -189 96 -137 Q70 -150 31 -147 L55 -141 L-5 -130Z',wash(-3,-179,22,-127,'#7c96d4',cloth[1],cloth[2]));
    paint('M-105 -107 L-96 -138 L-74 -146 L-64 -103 L-37 -115 Q-47 -141 -19 -155 Q-8 -123 16 -118 Q92 -86 112 -91 L86 -72Z',tone);
    paint('M-28 -144 Q9 -128 56 -115 Q86 -103 120 -98 Q98 -71 57 -83 L-25 -117Z',wash(40,-120,36,-86,...cloth),3.6);
    line('M-101 -138 Q-82 -164 -57 -168 M-20 -177 L10 -182',chrome,3.8);
    paint('M-28 -159 C-24 -133 35 -140 55 -127 Q31 -144 12 -144 L31 -152 Q-5 -149 -28 -159Z','#25305e');
    line('M7 -166 Q35 -170 56 -160 M60 -158 L69 -154 M109 -105 L117 -100',cloth[0],3.3);
    line('M78 -158 Q120 -120 124 -99',ice,3.3);
    paint('M-111 -111Q-51 -128 16 -113L55 -96L55 -80L-75 -94L-109 -84L-116 -98Z',
      wash(-78,-116,-78,-89,...blue),4.4);
    line('M-109 -95Q-32 -111 34 -94',fire,5.2);
    line('M-103 -104 Q-57 -117 -2 -109',gold,4);
    paint('M-91 -149L-66 -168L-29 -155L-26 -124L-48 -99L-69 -101L-87 -117Z',
      wash(-85,-163,-32,-100,...medal),4.9);
    paint('M-79 -143L-64 -155L-39 -147L-38 -128L-54 -111L-70 -116Z',
      wash(-73,-152,-41,-110,...berry),2.6);
    paint('M-62 -151L-55 -141L-42 -141L-50 -131L-49 -117L-61 -123L-73 -117L-70 -132L-80 -139L-67 -140Z',wash(-63,-144,-59,-115,glint,sun,gold),2.1);
    line('M-84 -140L-81 -126M-62 -158L-41 -151M-35 -130L-41 -121',glint,2.1);
  }
  function head(c){
    const {paint,line,wash}=pens(c);
    paint('M-79 -95L-37 -128L63 -114L96 -89L97 -62L78 -40L65 -8L25 14L-41 19L-74 5Z',wash(32,-98,48,3,...blue),4.95);
    paint('M31 -62L78 -84L103 -74L97 -43L82 -27L58 -20L35 -28Z',wash(60,-82,92,-14,...cloth),4.1);
    paint('M50 -53L71 -63L85 -57L71 -36L50 -38Z',wash(59,-55,74,-32,...blue),3.6);
    bolt(c,69,-46,5.75,fox,berry[3]);
    paint('M-106 -93L-87 -119L-11 -144L51 -117L57 -74L43 -45L33 -24L7 -15L-11 0L-17 15L-51 26L-91 16L-102 -21L-114 -39L-109 -58L-119 -73Z',
      wash(-63,-118,2,-5,...scarlet),6.2);
    paint('M-108 -87 Q-53 -109 15 -86 L28 -42 L-5 -24 L-52 -27 L-103 -48Z',wash(-34,-88,-53,-28,berry[3],berry[2],berry[1],berry[2]));
    paint('M-91 -87 Q-36 -113 5 -87 L-50 -73 L-61 -69 L-81 -80Z',wash(-63,-102,-57,-73,berry[3],berry[2],berry[1]));
    line('M-104 -86L-91 -83L-81 -76M-53 -73L-38 -82M-31 -86L-6 -94',fox,4.35);
    glare(c,-91,-60,18.75,21.5,true,true);
    glare(c,-23,-62,32,23.5,false,true,['#ff3e1a','#ff8e1e','#fff898']);
    paint('M-43 -28 Q-12 -26 16 -45 L31 -38 L16 -21 L-4 -15 L-23 4 L-36 0 L-21 -15Z',
      wash(-33,-39,8,-9,...berry),3.6);
    paint('M-78 -33L-94 -37L-109 -44L-102 -21L-84 -17L-79 -5L-67 -11L-75 -28Z',wash(-98,-39,-92,-11,...scarlet),3.7);
    paint('M-78 -28 Q-71 -51 -60 -46 L-45 -24 L-51 -17 L-60 -24 L-71 -18Z',tone,2.9);
    line('M-104 -36 L-94 -31 M-33 -25 Q-10 -25 11 -39',fox,3.85);
    paint('M-94 -15 Q-61 -9 -23 -21 L-19 6 L-36 20 L-77 24 L-94 15Z',tone,3);
    paint('M-92 -11 L-78 -11 L-79 7 L-89 2Z M-74 -11 L-60 -11 L-60 1 L-72 2Z M-56 -12 L-44 -14 L-45 -1 L-54 1Z M-40 -15 L-25 -18 L-31 6 L-41 0Z',
      wash(-61,-15,-60,2,'#ee7932',glint,sun),2.3);
    paint('M17 -87 L36 -86 L40 -64 L26 -51 L33 -75Z',berry[2]);
    line('M27 -72 L17 -61 M33 -59 L22 -47 M1 -19 L8 -26',berry[3],3.15);
    line('M-86 -29 L-82 -26 M-25 -22 L-18 -23',scarlet[1],3.3);
    bolt(c,26,-32,5.4,fox,berry[3]);
    beret(c);
  }

  function jaw(c){
    const {paint,line,wash}=pens(c);
    paint('M-116 21L-97 27L-56 26L-39 14L-13 9L-6 -13L9 -16L16 -2L0 25L-26 40L-47 41L-65 54L-92 55L-113 46Z',
      wash(-92,7,-59,66,...berry),4.7);
    paint('M-110 26 L-111 10 L-100 19 L-96 30Z M-94 28 L-93 17 L-80 17 L-79 28Z M-76 28 L-76 15 L-64 16 L-63 25Z M-60 24 L-53 11 L-48 21 L-52 26Z',wash(-90,13,-89,28,sun,glint,'#ffd19d'),2.54);
    paint('M-107 35L-53 33L-44 38L-66 48L-92 48Z',berry[1]);
    paint('M-110 31 L-94 36 L-62 35 L-93 44 L-110 40Z',gold);
    line('M-36 24L-16 20',berry[0],3.2);
    bolt(c,0,0,7.8,chrome,blue[2]);
  }
  function wound(c){
    const {paint,line,spot,wash}=pens(c);
    // A replacement optic sits on the exposed bracket on his return.
    paint('M-33 -29 L-6 -42 L7 -32 L13 -37 L15 -23 L32 -28 L28 -12 L21 6 L30 13 L16 23 L14 33 L2 24 L-7 32 L-14 16 L-27 17 L-26 7 L-34 -3 L-26 -13Z',
      wash(-27,-22,14,21,...blue),4.3);
    spot(-2,-3,24,24,tone);
    spot(-2,-3,19,19,berry[2]);
    spot(-4,-2,14.4,14.4,fire);
    spot(-6,-2,9,9,fox);
    spot(-8,-3,5.4,5.4,glint);
    line('M-24 -20 Q-14 -34 0 -31 M22 4 L16 16',chrome,3.8);
    bolt(c,20,-12,4.4);bolt(c,-7,-30,3.8);
  }
  function vest(c){
    const {paint,line,wash}=pens(c);
    paint('M-51 -153L-15 -171L43 -167L74 -142L81 -117L71 -57L86 -6L72 33L16 24L-1 35L-45 26L-71 29L-65 -24L-78 -85L-71 -124Z',wash(-42,-144,76,15,...cloth),5.5);
    paint('M-57 -148L-85 -177L-52 -181L-29 -158L-6 -121L27 -151L67 -180L76 -160L53 -122L16 -101L4 -77L-11 -56L-44 -95Z',
      wash(-33,-177,6,-75,...berry),5.15);
    paint('M56 -159L19 -111L-11 -71L-14 -34L34 -77L29 -93L52 -106L48 -126L67 -162Z',wash(52,-153,-9,-79,...blue),3.7);
    paint('M-61 -147L-38 -99L-24 -79L-23 -38L-52 -69L-48 -89L-68 -92Z',wash(-67,-124,-36,-54,...blue),3.7);
    line('M-46 -147L-25 -114M7 -113L47 -162M-44 -100L-31 -77M40 -125L27 -99L11 -81',fox,2.7);
    paint('M-19 -95L-6 -91L2 -80L-10 -69L-24 -83Z',wash(-20,-94,4,-78,...medal),2.6);
    for(let i=0;i<3;i++){
      c.save();c.translate(7+i*14,-58-i*2);
      paint('M-7 -8L6 -11L7 3L0 10L-6 7Z',i===1?fire:blue[1],2);
      bolt(c,2,9,5.75,chrome,medal[2]);c.restore();
    }
    line('M-17 -78L-17 -39M-56 -54L-32 -42M36 -28L50 -41L65 -45',tone,3);
    paint('M-70 -35L-24 -24L73 -43L78 -15L-1 5L-68 -9Z',wash(-24,-40,-13,6,...blue),4.4);
    paint('M-45 -34L-11 -35L-5 -7L-42 -5Z',wash(-40,-39,-9,-6,...medal),3.35);
    line('M-34 -25L-19 -25L-30 -14L-18 -14',tone,3.8);
    paint('M29 -43L62 -48L69 -9L64 6L34 11Z',wash(27,-43,59,-3,...cloth),3.75);
    line('M38 -21L48 -19L61 -23M41 -2L56 -6',chrome,2.65);
    bolt(c,48,-17,4.7);
  }
  function sleeve(c){
    const {paint,line,wash}=pens(c);
    paint('M-37 -29L6 -43L38 -19L36 24L30 53L40 61L29 85L-14 91L-28 79L-35 42Z',wash(-36,13,39,21,...cloth),5.35);
    paint('M-29 19L-5 24L6 42L30 49L20 64L-18 46Z',tone);
    paint('M-33 10L5 16L35 8L34 27L9 39L-32 31Z',wash(-28,12,16,33,...berry),3.75);
    line('M-21 25L1 29L16 24M-19 53L4 58M12 61L25 61',berry[0],2.65);
    paint('M-44 10L-42 -19L-20 -39L11 -48L42 -38L56 -18L50 14L30 26L-3 21L-34 25Z',
      wash(-10,-52,-2,28,...berry),4.65);
    paint('M-35 -14L-15 -35L10 -40L32 -33L44 -22L32 -2L6 6L-25 7Z',
      wash(-26,-42,21,6,...blue),3.6);
    paint('M-45 -6L-25 -5L22 -14L43 -23L56 -22L51 -8L11 7L-12 11L-42 6Z',
      wash(-13,-12,-6,9,...medal),3.65);
    paint('M-39 -17 L-21 -36 L5 -44 L30 -39 L-12 -30 L-28 -16Z',gold);
    line('M-28 -18L-12 -30M-9 -32L12 -34 M-36 0L-21 2L5 -3M30 -13L43 -18',glint,3.8);
    bolt(c,-27,15);bolt(c,36,12);bolt(c,19,72,5.55);
  }
  function bracer(c){
    const {paint,line,wash}=pens(c);
    paint('M-31 -8L-11 -28L18 -24L33 -8L34 25L27 58L24 72L-19 81L-34 60Z',
      wash(-31,-3,24,46,...blue),4.9);
    paint('M-27 4L-2 -12L24 -6L19 30L5 45L-18 46Z',wash(-29,-9,24,37,...berry),3.65);
    paint('M-27 -7 L-12 -21 L14 -19 L-13 -13 L-24 0Z',sun);
    line('M-17 13L-12 31M-17 8L-2 -3L19 0',berry[0],3.8);
    line('M-29 50L-3 58L21 48M-24 63L-2 68L23 59',tone,5.25);
    line('M-14 56L-3 60L18 52M-15 67L2 70L22 62',medal[1],2);
    bolt(c,14,26,4.35);
  }
  function grip(c){
    const {paint,line,wash}=pens(c);
    paint('M-29 -17L-8 -27L21 -20L30 -4L22 20L3 25L-22 20L-35 7Z',wash(-36,-21,18,24,...blue),4.5);
    for(let i=0;i<3;i++){
      c.save();c.translate(-22+11*i,-3*i);
      paint('M-8 -4L-3 -13L6 -10L10 15L1 18L-5 14Z',wash(-10,-12,6,17,...cloth),2.7);
      line('M-4 -5L-1 -8L3 -6',chrome,2.4);c.restore();
    }
    paint('M1 -17L12 -25L25 -15L19 -4L11 4L2 -3L6 -9Z',wash(5,-21,21,-4,...berry),3.1);
  }
  function hand(c){
    bracer(c);
    c.translate(0,69);grip(c);
  }

  function thigh(c){
    const {paint,line,wash}=pens(c);
    paint('M-27 -17L12 -27L33 -14L35 37L24 74L-17 76L-30 65L-36 17Z',wash(-28,7,30,51,...cloth),5.35);
    paint('M-6 -12L8 -14L15 69L4 68Z',wash(8,3,20,65,...berry),2.4);
    paint('M-33 5L27 0L31 16L-34 26Z',wash(-33,0,9,26,...blue),3.6);
    line('M-26 11L6 9M-25 33L-15 46M19 36L24 28',chrome,2.7);
    bolt(c,-8,14,4.5);
  }
  function gaiter(c){
    const {paint,line,wash}=pens(c);
    paint('M-31 6L-24 -21L19 -18L31 -9L25 35L32 54L14 70L-16 67L-26 43Z',wash(-26,12,25,36,...blue),4.7);
    paint('M-35 -9L-17 -25L6 -22L15 -7L11 8L-17 31L-30 22Z',wash(-23,-19,4,22,...berry),3.75);
    line('M-29 -4L-17 -19L-2 -18M-23 13L-15 19M23 7L20 19',berry[0],2.85);
    paint('M-24 37L-6 29L23 21L28 36L1 46L-20 51Z',wash(-10,26,16,45,...cloth),2.95);
    line('M-14 43L9 33',chrome,2.65);
    bolt(c,12,2,5.25);
  }
  function boot(c){
    const {paint,line,wash}=pens(c);
    paint('M-25 -21L18 -24L32 -15L39 26L28 34L-62 35L-73 26L-68 7L-40 1Z',wash(-36,-24,18,37,...cloth),4.7);
    paint('M-70 11L-53 4L-34 4L-20 23L-70 29Z',wash(-46,2,-44,27,...berry),3.4);
    paint('M-66 14 L-53 7 L-38 8 L-49 13 L-64 19Z',sun);
    line('M-25 -6L-3 -4 M-11 5 L9 4',chrome,3.65);
    paint('M-72 23L-31 22L5 24L36 16L38 35L14 35L8 32L-8 36L-64 36Z',tone,3.3);
    paint('M-66 27 L-14 28 L32 21 L31 31 L16 29 L-8 32 L-61 32Z',blue[2]);
    bolt(c,20,-9,5.15);
  }
  function sabre(c){
    const {paint,line,wash}=pens(c);
    // The projected wave leaves the red ridge, between the guard and
    // the tip. It never follows the free end once it has been cast.
    paint('M-42 -9L32 -7L43 1L37 10L-36 11Z',wash(-5,-9,-5,9,...blue),3.7);
    for(let i=0;i<4;i++)line('M'+(-17+i*11)+' -8l7 17',tone,3.8);
    paint('M22 -13L35 -15L47 -8L48 7L42 15L23 10Z',wash(21,-16,48,13,...medal),3.55);
    paint('M-27 -17Q-96 -5 -155 -22Q-136 23 -73 19L-34 16Z',
      wash(-110,-18,-114,21,...scarlet),5.15);
    paint('M-38 -5Q-94 1 -146 -15Q-122 5 -86 9L-43 7Z',
      wash(-129,-12,-71,9,'#ffb451','#fffad5','#fff5dc','#ff733c'),1.8,'#ff7063');
    paint('M-149 -12Q-113 17 -38 11L-42 17Q-118 26 -149 -12Z','#f94f41');
    line('M-142 -13Q-120 12 -84 13L-45 13','#fff0a5',3.65);
    line('M-133 -10L-99 -5M-78 -4L-47 -9',berry[0],2.65);
    paint('M-58 -16L-37 -17L-26 -34L-13 -36L-16 -12L-14 3L-19 29L-29 34L-38 15L-57 14L-43 0Z',
      wash(-46,-26,-25,33,...medal),4.6);
    paint('M-43 0L-34 -11L-25 -5L-28 6L-36 7Z',wash(-38,-6,-32,7,...berry),2.95);
    line('M-29 -21L-19 -31M-29 24L-32 13M28 -8L40 -6',glint,2.4);
  }
  function flare(c){
    const {paint,line,wash}=pens(c);
    paint('M-112 -16L-85 -21L-18 -14L10 -23L28 -20L27 5L18 8L22 44L-2 48L-15 17L-49 14L-55 7L-112 13Z',
      wash(-52,-19,-44,23,...blue),4.9);
    paint('M-103 -10L-92 -18L-29 -14L-21 7L-41 13L-101 8Z',
      wash(-61,-18,-57,8,...berry),3.6);
    paint('M-115 -20L-96 -24L-94 14L-101 21L-115 18Z',wash(-113,-18,-108,18,...medal),3.65);
    paint('M-111 -14L-106 -8L-105 8L-112 15Z',tone,2);
    paint('M-37 -19L-22 -24L-8 -15L-8 9L-29 13Z',wash(-22,-19,-17,13,...blue),3.3);
    line('M-107 -15L-101 -16M-83 -11L-49 -9M-34 -14L-25 -17M0 -12L13 -12',glint,2.8);
    bolt(c,-20,-2,6,fox,berry[3]);bolt(c,8,35,3.4);
  }
  function attach(f,add,rec){
    f.mask=add('wound',rec.headG,-4.5,11.3);
    f.launcher=add('flare',f.back,0,-13.75,true);
  }
  function handAim(rec,o,f,effort,kick){
    const z=o.actor,env=arms(rec,o);
    f.launcher.visible=(z?.duel?.day||z?.day)===27;
    if(!f.launcher.visible)return;
    const muzzle=global.BossAttacks.launchPoint(z);
    const a=turn(-.97+.1*sin(o.time*4.2),global.BossAttacks.launchAngle(z)-.17*kick,effort);
    const x=-muzzle.forward+22.6*cos(a)+2.4*kick;
    const y=muzzle.rise+22.6*sin(a);
    support(rec,f,x,y,effort,1);
    f.launcher.rotation.z=a-env.torso-rec.armBG.rotation.z-f.back.rotation.z;
  }
  function act(rec,o,f){
    const env=arms(rec,o),z=o.actor||{},d=z.duel||{};
    const t=o.time,s=t-(d.releaseAt??-5),wind=z.state==='windup';
    const u=d.duration?clamp((t-d.since)/d.duration):0;
    const run=o.moveBlend||0,sway=sin(f.step+.6)*run,air=sin(t*3.91);
    const hurt=clamp(o.flinch||0),strike=o.attackLunge||0;
    const dash=d.action==='blade'||d.action==='command';
    const advancing=z.state==='blitz_dash';
    const hold=wind?smooth(.02,.65,u):advancing?1:s>=0?1-smooth(0,.29,s-(dash?d.active||0:0)):0;
    const target=d.action==='mortar'?hold:0;
    const kick=target&&!wind?sin(PI*smooth(.018,.19,s)):0;
    const broken=t-(d.breakAt??-5);
    const recoil=1-smooth(.36,.86,broken);
    const shock=sin(PI*smooth(0,.34,broken));
    f.mask.visible=d.day===27;
    rec.armBG.rotation.z=-.37-.5*sway+.15*air+.23*hurt+.36*shock;
    f.back.rotation.z=-.93+.12*air-.78*recoil-.31*hurt;
    if(advancing){
      rec.armBG.rotation.z=.92-.06*sway;
      f.back.rotation.z=-.21;
    }
    handAim(rec,o,f,target,kick);
    f.jaw.rotation.z+=.13*hold+.27*shock+.23*strike;
    let a=-.21-.11*air+.14*sway-.17*hurt;
    let x=env.x-15.5-6.8*strike-3.1*sway;
    let y=env.y-17.4+.88*air+3.4*sway+2.55*strike;
    if(dash&&hold){
      const thrust=wind?smooth(.83,1,u):1;
      const windBack=sin(PI*thrust);
      const power=hold*(1-recoil);
      x=mix(x,env.x-11-15.5*thrust+5*windBack,power);
      y=mix(y,env.y-12.5+2.33*thrust+3.4*windBack,power);
      a=turn(a,-1.07+1.16*thrust-.08*windBack,power);
      f.turn+=.18*power-.54*thrust*power;
    }else if(target){
      // Drop the saber below the bore, leaving a clear line for the shot.
      x=mix(x,env.x+5.25,target);
      y=mix(y,env.y-19,target);
      a=mix(a,.41+.08*kick,target);
    }else if(d.action==='slash'||d.action==='cross'){
      const cross=d.action==='cross',pace=cross?.245:.166;
      const after=s-2*pace;
      const release=wind?smooth(.72,.995,u):s>=0?1-smooth(.02,.32,after):0;
      const pull=wind?smooth(.06,.68,u):0;
      const height=rec.root.scale.y;
      // The wrist cuts down, returns high, then sweeps the lane again.
      // Height and reach come from the same world coordinates as the
      // three casts, including the second, taller cut on the bridge.
      const flow=clamp(s/pace,0,2);
      const high=wind?0:sin(PI*.5*flow)**2;
      const lift=cross?high:0;
      const drift=wind?0:sin(PI*flow);
      const draw=wind?0:sin(PI*flow)**2;
      const down=.80+.25*clamp((height-2.3)/1.8);
      const up=cross?-.48+.55*clamp((height-2.3)/1.8):.25;
      const pitch=mix(down,up,high)-.5*drift+.15*draw;
      const h=(75+61*lift)/height;
      const px=-76/height+22*cos(pitch)-13.5*draw;
      const py=h+22*sin(pitch)+4.65*draw;
      x=mix(mix(x,env.x-10.7,pull),px,release);
      y=mix(mix(y,env.y+4.2,pull),py,release);
      a=turn(turn(a,-1.36,pull),pitch,release);
      f.turn+=.28*pull-.19*release+.32*drift*release;
      if(release>.56)f.impact=[-22,0];
    }
    if(recoil){
      x=mix(x,env.x+5*shock-9,recoil);
      y=mix(y,env.y-16+7*shock,recoil);
      a=turn(a,.48-.86*shock,recoil);
    }
    const low=global.InkBinding.support(rec.tpl.rig.tool.edge,-a);
    reach(rec,f,x-env.x,max(low+.71,y)-env.y,a);
  }
  function aim(rec,o,f,point){
    const z=o.actor;
    z.edge=point(z.edge||{},rec,o,f.tool,-30.7,3.8);
    if(f.launcher.visible){
      z.pistol=point(z.pistol||{},rec,o,f.launcher,-22.6,0);
      if(z.duel?.action==='mortar'&&(z.state==='windup'||o.time-z.duel.releaseAt<.33)){
        z.toolTip.x=z.pistol.x;z.toolTip.y=z.pistol.y;
      }
    }
  }
  function save(rec,o,f,p){
    p[25]=f.launcher.rotation.z;
  }
  function drop(rec,o,f,t,side){
    const b=o.fallen;
    f.mask.visible=f.launcher.visible=b?.day===27;
    f.launcher.rotation.z=turn(b?.rigPose?.[25]??-.46,.48*side,smooth(.06,.55,t));
  }
  function* paint(put){
    put('head',-133,-204,278,236,head);
    put('jaw',-124,-22,146,84,jaw);
    put('wound',-39,-53,80,98,wound);
    yield;
    put('torso',-92,-188,188,234,vest);
    put('arm_weapon_1p',-53,-55,116,153,sleeve);
    put('arm_back_1p',-53,-55,116,153,sleeve);
    yield;
    put('bracer',-41,-36,84,124,bracer);
    put('backGlove',-41,-36,84,138,hand);
    put('grip',-41,-34,80,66,grip);
    put('tool',-163,-43,218,85,sabre);
    put('flare',-120,-31,154,86,flare);
    yield;
    put('thigh',-43,-34,87,118,thigh);
    put('shin',-43,-33,85,110,gaiter);
    put('shoe',-80,-31,126,75,boot);
  }
  register('general_z',{act,attach,paint,aim,save,drop,ankle:10.76,upper:14.75,lower:15.42,backUpper:14.75,backLower:13.75,
    memory:1,tip:[-30.7,3.8],jaw:[3.8,2.9],balance:-12.25,order:{wound:17,flare:4.7},
    rig:{track:'boss_cleave',thigh:{boneLen:10.44},
      torso:{neck:[-1.6,31.2],hipF:[-4.9,4.35],hipB:[4.96,4.41],shF:[7.4,23.5],shB:[-6,22.7]}}});
  // Ribbon between two samples of the actual cutting edge. On a dash
  // the cloth and sparks trail behind the back rather than piercing it.
  function blade(ctx,z,d,t,fx){
    const p=z.edge;
    if(p?.frame!==t)return;
    const h=z.weaponGrip,advancing=z.state==='blitz_dash';
    const warm=z.state==='windup';
    const cut=d.action==='slash'||d.action==='cross';
    const late=t-d.releaseAt,active=z.state==='chase'&&late>=0&&late<(d.action==='cross'?.64:.52);
    const power=warm?1-clamp(z.stateTimer/d.duration):advancing||active&&cut?1:0;
    const speed=z.facing;
    if(d.action==='mortar'&&late>=0&&late<.132&&z.pistol?.frame===t){
      const gun=z.pistol;
      fx.glow(ctx,gun.x,gun.y,64,58,fx.amber,.91*(1-late/.132));
      fx.embers(ctx,gun.x,gun.y,fx.amber,t,22);
    }
    const a=z.cutTrail||(z.cutTrail=[]);
    if(!power||!cut&&!advancing||global.VfxSystem.reduced){
      a.length=0;
      if(!power)return;
    }
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    const size=z.height*.17;
    fx.glow(ctx,p.x,p.y,size*1.35,size,'#ff4538',.22+power*.33);
    if((cut||advancing)&&!global.VfxSystem.reduced){
      if(a.length&&(a[0].t>t||a[0].t<t-.078||a[0].side!==speed))a.length=0;
      if(!a.length||a[0].t<t-.005){
        const q=a.length<7?{}:a.pop();
        q.x=p.x;q.y=p.y;q.t=t;q.side=speed;
        q.ax=p.x*.48+h.x*.52;q.ay=p.y*.48+h.y*.52;
        a.unshift(q);
      }
      for(let i=1;i<a.length;i++){
        const s=a[i-1],r=a[i];
        const k=1-(t-r.t)/.095;
        if(k<=0||Math.abs(r.x-s.x)+Math.abs(r.y-s.y)<.8)continue;
        ctx.globalAlpha=k*power;
        ctx.fillStyle='#ff493a6a';ctx.strokeStyle='#ff9852';ctx.lineWidth=1.6;
        ctx.beginPath();ctx.moveTo(r.x,r.y);ctx.lineTo(s.x,s.y);ctx.stroke();
        ctx.lineTo(s.ax,s.ay);ctx.lineTo(r.ax,r.ay);ctx.closePath();ctx.fill();
      }
      if(advancing){
        for(let i=0;i<5;i++){
          const phase=(t*5+i*.39)%1;
          const x=z.x-speed*z.height*(.26+phase*.47);
          const y=z.y-z.height*(.105+i*.075)+sin(i*4.54+phase*1.17)*9;
          ctx.globalAlpha=(1-phase)*.82;
          fx.streak(ctx,x,y,x+speed*(17+i*8),y-1.6,1.76-i*.1,i%2?fire:fox);
        }
      }
    }
    ctx.restore();
  }
  global.GeneralPass={blade};
})(window);
