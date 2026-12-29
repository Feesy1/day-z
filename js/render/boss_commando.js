// A field commando with a hinged porcelain face plate, live sights
// and a drum launcher. He tucks the gun under his chest on a backflip.
(function(global){
  'use strict';
  const {register,pens,bolt,tone,chrome,hot,steel,pitch,amber,
    arms,smooth,mix,clamp,reach,support,turn}=global.BossInk;
  const {PI,max,min,cos,sin,atan2,abs,hypot}=Math;
  const red=['#ffae79','#c83444','#711637','#370d31'];
  const flint=['#e3eee9','#929bb3','#39415a','#241a34'];
  const helmet=['#b5ced0','#606d87','#2f364d','#14162b'];
  const ivory=['#fff5ce','#e6e2d9','#9499a7','#434461'];
  const khaki=['#f4cb70','#95855f','#52475b','#271c37'];
  const flare='#ff532e',pearl='#ffe995',cold='#7edcff';
  function head(c){
    const {paint,line,wash,spot}=pens(c);
    // Hood and bone plate, with no markings printed over the lenses.
    paint('M-97 -104L-80 -125L29 -145L78 -110L85 -76L64 -18L31 16L-9 24L-45 18L-79 7L-101 -26L-112 -83Z',
      wash(-90,-94,60,8,...helmet),6.1);
    paint('M-114 -96Q-71 -124 11 -109L39 -96L45 -57L28 -25L3 -21L-9 -3L-47 15L-95 11L-108 -5L-103 -31L-115 -45Z',
      wash(-74,-106,17,0,...ivory),5.4);
    paint('M-104 -67L-94 -53L-72 -50L-61 -54L-38 -61L13 -74L34 -67L12 -28L-20 -21L-24 -6L-83 -2L-96 -37Z',ivory[2]);
    paint('M-108 -30L-89 -38L-73 -55L-53 -49L-12 -42L7 -49L-4 -28L-24 -25L-35 -1L-85 7Z',
      wash(-83,-63,-48,3,...ivory),2.9);
    paint('M-112 -79L-107 -92L-75 -81L-66 -56L-78 -43L-98 -47L-110 -57Z',tone,4.35);
    paint('M-61 -63L-34 -86L0 -91L16 -80L14 -55L-4 -41L-32 -36L-54 -49Z',tone,4.8);
    paint('M-103 -79L-87 -77L-75 -61L-82 -51L-96 -53L-103 -64Z',
      wash(-99,-80,-92,-48,...red),2.25);
    paint('M-51 -61L-32 -79L-8 -82L7 -72L3 -56L-17 -46L-40 -48Z',
      wash(-44,-83,-7,-45,...red),2.85);
    for(const [x,y,a,b] of [[-89,-64,10,11],[-22,-62,19,14]]){
      const g=c.createRadialGradient(x+2,y,1,x,y,a);
      g.addColorStop(0,'#fff6b8');g.addColorStop(.25,'#ffb54d');
      g.addColorStop(.52,'#ff2629');g.addColorStop(1,'#e9083944');
      spot(x,y,a,b,g);
      spot(x-4,y-4,a*.21,b*.26,'#fffef1');
    }
    line('M-111 -88L-88 -87L-69 -62L-56 -76L-34 -89L1 -98M8 -42L-12 -35L-25 -37M-106 -44L-93 -39',tone,3.8);
    line('M-96 -91L-84 -87M-59 -84L-48 -92M25 -63L22 -48L7 -35M-43 -34L-30 -30',chrome,3.15);
    paint('M-85 -23L-72 -45L-62 -40L-53 -20L-58 -16L-67 -24L-72 -17Z',tone,3.15);
    paint('M-99 -14L-87 -11L-44 -11L-16 -23L-3 -18L-13 1L-54 16L-89 13L-101 4Z',tone,3.5);
    for(let i=0;i<5;i++){
      c.save();c.translate(-94+12*i,-14-max(0,i-2)*2.1);
      paint('M0 0L11 -1L10 9L4 13L0 9Z',i===4?ivory[2]:ivory[1],2);c.restore();
    }
    line('M21 -79L19 -64L27 -59L16 -47M-91 -32L-99 -22L-95 -16M-36 -30L-26 -21L-24 -14',tone,2.4);
    paint('M17 -51L39 -67L65 -31L37 1L12 8L1 0L15 -20Z',
      wash(26,-58,51,3,...helmet),3.7);
    bolt(c,24,-14,6.45);
    // Rolled gun-metal rim, rubberized ear cup and red service stripe.
    paint('M-120 -102Q-118 -162 -78 -181Q-37 -208 33 -190Q99 -176 110 -114L113 -77L128 -55Q112 -34 75 -33L49 -46L23 -85L-79 -84L-107 -79Z',
      wash(-87,-198,3,-74,...helmet),6.4);
    paint('M-36 -181Q42 -186 76 -149Q95 -133 96 -98L86 -83L48 -106Q37 -155 -36 -181Z','#11182c');
    paint('M-82 -144Q-72 -186 -34 -196L-4 -195L15 -187Q-31 -164 -36 -99L-94 -90Z',
      wash(-64,-195,-63,-90,...red),4.3);
    line('M-72 -144Q-61 -175 -39 -187M-68 -130L-71 -116M-113 -115L-107 -141M29 -182L52 -169M87 -142L94 -124',
      ivory[1],3.05);
    paint('M-124 -100L-107 -108Q-41 -119 18 -114L53 -107L70 -86L83 -63L113 -69L126 -57L111 -43L73 -40L55 -47L26 -88L15 -94Q-41 -96 -109 -82L-126 -86Z',
      wash(-49,-116,-45,-84,...flint),5.05);
    line('M-113 -99L-64 -106L-29 -107M-12 -109L17 -107L42 -101M-96 -89L-67 -94M66 -61L75 -51L94 -52',chrome,2.9);
    paint('M62 -106L86 -117L109 -107L116 -77L110 -57L81 -52L66 -67Z',wash(77,-114,117,-53,...helmet),4.4);
    paint('M76 -96L92 -103L103 -92L104 -71L89 -65L78 -79Z',wash(80,-99,91,-62,...red),3.1);
    line('M80 -89L87 -96M97 -90L99 -77',pearl,2.35);
    bolt(c,48,-90,5.94);
    line('M88 -59Q89 -15 63 -12L36 -15',tone,8.75);
    line('M89 -52Q87 -16 63 -16',flint[1],2.65);
  }
  function jaw(c){
    const {paint,line,wash}=pens(c);
    paint('M-122 5L-101 18L-63 13L-42 7L-13 -13L8 -14L16 -3L1 22L-28 35L-84 47L-112 40L-124 23Z',
      wash(-87,-8,-49,48,...ivory),4.55);
    for(let i=0;i<5;i++){
      c.save();c.translate(-113+i*12,6-max(0,i-3)*2.3);
      paint('M0 13L1 0L10 1L11 11Z',ivory[1],2.3);c.restore();
    }
    paint('M-118 26L-92 35L-60 29L-33 13L-11 0L1 -12L14 0L-4 24L-38 44L-81 54L-115 42Z',wash(-100,31,-43,49,...helmet),3.5);
    line('M-109 32L-92 39M-76 38L-62 35M-39 24L-25 16',chrome,2.5);
    bolt(c,-1,1,7.15,chrome,red[2]);
  }
  function vest(c){
    const {paint,line,wash}=pens(c);
    // Protective plates over a burgundy jacket. The angled belt and
    // high pouch on the back remain visible when the gun is shouldered.
    paint('M-54 -153L-15 -171L38 -164L75 -135L77 -83L72 -61L82 -3L68 29L-40 29L-74 6L-75 -48L-87 -116Z',
      wash(-81,-110,62,7,...red),5.35);
    paint('M30 -152L66 -159L92 -143L95 -51L82 -33L46 -35Z',wash(59,-154,101,-70,...helmet),5.1);
    line('M74 -146L84 -137L87 -114M75 -90L82 -84L83 -63',flint[1],3.1);
    paint('M-74 -146L-80 -169L-30 -158L-6 -124L35 -168L74 -166L65 -133L43 -122L60 -64L20 -43L-31 -37L-77 -48L-86 -105Z',
      wash(-52,-163,14,-37,...helmet),5.5);
    paint('M-71 -115L-38 -99L12 -121L27 -94L7 -64L-52 -56L-73 -76Z',wash(-77,-127,-6,-64,...red),3.7);
    line('M-58 -99L-47 -78L-19 -83M-52 -153L-28 -132M8 -125L29 -145M41 -50L63 -64',flint[0],3.2);
    paint('M-74 -13L2 -23L70 -47L84 -14L55 -3L-55 18L-75 7Z',wash(-74,-28,-10,17,...helmet),4.6);
    for(let i=0;i<6;i++){
      c.save();
      if(i<4){c.translate(-66+i*19,-141+i*22);c.rotate(-.69);}
      else{c.translate(21+i*12-36,-19-i*2);c.rotate(-.04);}
      paint('M-9 -18L-3 -26L8 -24L11 -14L11 17L-10 18Z',wash(-7,-23,10,9,...khaki),3.55);
      paint('M-9 0L10 0L10 18L-9 18Z',wash(-10,1,7,10,...red),2.6);
      line('M-4 -16L-4 -7',pearl,2.4);c.restore();
    }
    bolt(c,-31,-12,6.6);
  }
  function sleeve(c){
    const {paint,line,wash}=pens(c);
    paint('M-34 -12L-11 -33L30 -20L44 25L34 71L15 91L-32 84L-39 39Z',
      wash(-39,11,36,64,...red),4.86);
    paint('M-41 11L31 -9L41 6L30 44L4 57L-32 50Z',wash(-29,13,23,54,...helmet),4.1);
    line('M-25 43L-8 47L20 39M-26 60L-9 69L18 60M24 50L26 34',flint[1],2.65);
    paint('M-44 10L-45 -16L-29 -40L-4 -48L26 -41L45 -26L52 4L33 24L-1 35L-30 27Z',
      wash(-38,-51,20,33,...red),5.15);
    paint('M-34 2L-32 -19L-16 -32L8 -37L26 -27L36 -5L22 15L-1 23L-27 16Z',
      wash(-30,-36,12,16,...helmet),4.4);
    line('M-39 -10L-26 -34L-10 -40M-22 -13L-14 -24L2 -27M16 -26L25 -16M32 13L23 22L5 27',chrome,3.06);
    line('M-17 1L-7 -12L12 -7M-11 10L0 -3L13 1',red[0],4.05);bolt(c,36,5,4.2);
  }
  function cuff(c){
    const {paint,line,wash}=pens(c);
    paint('M-37 -6L-27 -25L10 -31L37 -10L40 22L26 44L25 79L-19 82L-37 47Z',wash(-23,-24,24,64,...helmet),4.85);
    paint('M-19 -15L5 -20L23 -12L24 19L13 43L-18 50L-32 12Z',wash(-24,-15,17,31,...flint),3.65);
    line('M-18 -5L-9 33M-8 -9L2 29M4 -12L12 26',tone,4.3);
    paint('M-27 46L25 34L29 55L-23 67Z',wash(-21,45,24,52,...red),3.6);
    line('M-20 1L-14 24M-19 53L3 49',chrome,2.65);
    bolt(c,12,47,5.25);
  }
  function glove(c){
    const {paint,line,wash}=pens(c);
    paint('M-36 -8L-26 -22L-7 -26L12 -22L27 -12L30 11L5 23L-21 26L-34 15Z',
      wash(-24,-27,21,19,...flint),4.65);
    for(let i=0;i<3;i++){
      c.save();c.translate(i*12-24,-i*1.6);
      paint('M-9 -8L-1 -13L7 -8L10 14L-1 19L-8 13Z',wash(-3,-14,2,18,...helmet),2.65);
      line('M-6 -6L-2 -8L2 -6',chrome,2.35);c.restore();
    }
    paint('M6 -14L17 -26L33 -11L31 1L16 4L10 -2L17 -7Z',wash(15,-26,31,2,...red),3.45);
  }
  function thigh(c){
    const {paint,line,wash}=pens(c);
    paint('M-37 -16L-8 -27L21 -25L33 -10L34 45L21 72L-19 75L-30 52Z',wash(-28,-10,38,34,...helmet),4.3);
    paint('M-38 2L-11 13L19 5L35 -2L39 31L13 49L-28 41Z',wash(-24,11,18,38,...red),4.1);
    line('M-26 18L-9 24L6 19M-21 52L-11 58L11 53',flint[0],2.25);bolt(c,18,18,4.7);
  }
  function shin(c){
    const {paint,line,wash}=pens(c);
    paint('M-34 2L-15 -23L20 -20L34 -7L23 46L28 63L-21 67L-33 42Z',wash(-26,17,27,42,...helmet),4.5);
    paint('M-29 -13L-11 -20L9 -14L15 1L-3 24L-21 22L-30 5Z',wash(-21,-18,8,22,...flint),3.55);
    line('M-23 23L-9 32L19 25M-23 35L-10 43L17 37M-18 47L-5 55L18 49',tone,4.65);
    line('M-23 -6L-11 -14M-23 9L-18 15M-16 42L-9 45',chrome,2.6);
    bolt(c,18,13,4.4);
  }
  function boot(c){
    const {paint,line,wash}=pens(c);
    paint('M-25 -20L17 -23L33 -6L36 24L29 35L4 33L-33 37L-66 32L-70 8L-46 -1Z',wash(-34,-20,10,32,...helmet),4.85);
    paint('M-67 13L-57 7L-29 7L-19 25L-63 28Z',wash(-47,8,-40,28,...flint),3.15);
    paint('M-68 25L-29 26L34 18L35 35L12 36L2 32L-15 36L-64 36Z',tone,2.85);
    line('M-58 13L-40 13M-23 -6L-1 -9M-14 3L11 -2M-5 13L14 10',chrome,2.47);
    bolt(c,18,-6,5.3);
  }
  function gun(c){
    const {paint,line,wash}=pens(c);
    // Drum turns behind a pair of steel ears, sight above the bore.
    paint('M-144 -11L-81 -14L-68 -26L28 -26L42 -19L76 -27L85 -19L80 26L64 25L40 10L18 10L31 50L4 53L-13 22L-80 22L-101 13L-139 13Z',
      wash(-12,-27,-14,22,...flint),5.4);
    paint('M-138 -14L-92 -18L-83 -7L-85 12L-137 15Z',wash(-124,-16,-121,16,...khaki),3.7);
    paint('M-150 -18L-133 -22L-126 -13L-126 14L-138 22L-151 15Z',
      wash(-142,-22,-137,19,...flint),4.4);
    paint('M-149 -13L-144 -5L-143 11L-150 13Z',tone,2.4);
    paint('M-94 -21L-93 -32L-34 -40L-12 -37L-9 -23L-33 -15L-73 -14Z',wash(-78,-37,-76,-13,...helmet),3.85);
    paint('M-71 -33L-74 -47L-56 -52L-49 -38Z',wash(-74,-51,-56,-39,...red),2.95);
    paint('M-100 -15L-74 -21L-57 -6L-52 30L-65 41L-95 34Z',wash(-95,8,-54,10,...khaki),4.05);
    paint('M-49 -16L13 -20L23 -9L21 6L2 12L-54 9Z',wash(-25,-20,-22,5,...helmet),3.65);
    paint('M39 -8L72 -15L72 15L58 0Z',tone,2.55);
    line('M-142 -13L-135 -14M-120 -9L-101 -9M-89 -23L-62 -26M-39 -30L-15 -28M-36 -9L-19 -10M22 -13L42 -12M70 -20L78 -16',
      chrome,2.6);
    for(let i=0;i<3;i++)line('M'+(-89+i*10)+' -3l3 25',tone,3.8);
    // The magazine rotates inside the frame. The fixed lip also carries
    // the weight of the weapon when it lands on its magazine.
    paint('M-87 12Q-86 -28 -48 -28Q-7 -26 -7 14Q-9 54 -48 55Q-85 54 -87 12Z',
      wash(-77,-8,-31,47,...flint),4.4);
    line('M-79 32L-72 41L-58 49M-24 43L-13 30',chrome,2.4);
    bolt(c,12,-7,4.2);bolt(c,-99,-25,4.55,pearl,red[1]);
  }
  function drum(c){
    const {paint,line,wash}=pens(c);
    paint('M-30 -16L-14 -29L6 -34L23 -23L34 -3L30 15L16 29L-8 32L-26 16Z',wash(-12,-32,7,32,...khaki),4.65);
    for(let i=0;i<6;i++){
      c.save();c.rotate(i*PI/3);
      paint('M-6 -15L-6 -26L6 -27L9 -16L2 -13Z',tone,2.1);
      line('M-2 -23L4 -24',i===2?flare:chrome,2.4);
      c.restore();
    }
    bolt(c,0,0,10.45,pearl,red[2]);bolt(c,0,0,5.75);
  }
  function pack(c){
    const {paint,line,wash}=pens(c);
    for(let i=0;i<2;i++){
      c.save();c.translate(i*24-12,9-i*9);
      paint('M-14 -49L12 -49L15 25L10 48L-13 43Z',wash(-14,-3,14,1,...khaki),3.45);
      paint('M-16 -43L-14 -54L11 -54L17 -49L14 -37L-14 -36Z',wash(-11,-55,9,-38,...flint),3.4);
      line('M-9 -50L7 -49',chrome,2.35);
      line('M-12 -21L12 -24M-10 -13L12 -15',tone,3.4);
      c.restore();
    }
    paint('M-38 0L25 -8L35 2L38 53L17 68L-39 61Z',wash(-35,9,26,58,...red),4.6);
    paint('M-28 16L26 11L29 37L-31 45Z',wash(-18,10,26,42,...helmet),3.85);
    line('M-16 22L9 19M23 18L24 25M9 49L27 47',chrome,2.8);
    bolt(c,11,26,4.85);
  }
  function attach(f,add,rec){
    f.pack=add('pods',rec.torsoG,17.4,18.3,true);
    f.drum=add('drum',f.tool,-9.6,-2.9);
    f.frontGrip=add('fingers',f.back,0,-13.7);
  }

  function sight(c,z,t,fx){
    const q=z.sight,s=z.toolTip,m=z.mortarTargetX;
    if(s?.frame!==t)return;
    const kick=t-z.firedAt;
    if(z.eliteState==='aim'&&q?.frame===t&&Number.isFinite(m)){
      const u=clamp(1-z.eliteTimer/global.CombatSystem.mortarAimTime);
      c.save();
      const p=z.y-4;
      c.globalAlpha=.42+.47*u;
      c.strokeStyle='#ff4944';c.lineWidth=1.6;
      c.beginPath();c.moveTo(q.x,q.y);
      c.lineTo(m,p);c.stroke();
      fx.glow(c,q.x,q.y,36,32,'#ff4328',.88);
      fx.glow(c,m,p,46,16,'#ff2b32',.88);
      c.restore();
    }
    if(kick>=0&&kick<.108){
      fx.glow(c,s.x,s.y,78,65,fx.amber,.91*(1-kick/.108));
      fx.embers(c,s.x,s.y,fx.amber,t,22);
    }
    const burst=t-z.rackFired;
    if(burst>=0&&burst<.27&&z.outlet?.frame===t){
      const o=z.outlet;
      fx.glow(c,o.x,o.y,85,81,fx.amber,.92*(1-burst/.27));
      fx.embers(c,o.x,o.y,fx.heat,t,30);
    }
  }
  function shift(rec,o,f){
    const z=o.actor,hip=rec.pelvis;
    f.roll=0;
    if(z?.eliteState!=='backflip')return;
    // Keep the centre of mass near the sternum. Local +X is behind the
    // gunner, irrespective of how the root is mirrored on the street.
    const u=clamp(1-z.eliteTimer/.44);
    const a=hip.rotation.z=-2*PI*smooth(0,1,u);
    const curl=f.roll=sin(PI*u);
    const x=-1.85,y=23.45;
    hip.position.x=x-x*cos(a)+y*sin(a);
    const push=(1.31+2.56*smooth(.0,.092,u))*(1-smooth(.112,.236,u));
    hip.position.y=22.3+push+y-y*cos(a)-x*sin(a);
    rec.torsoG.rotation.z=mix(rec.torsoG.rotation.z,.24,curl);
    rec.headG.rotation.z+=.27*curl;
    rec.thighFG.rotation.z=mix(rec.thighFG.rotation.z,-1.69,curl);
    rec.shinFG.rotation.z=mix(rec.shinFG.rotation.z,1.94,curl);
    rec.thighBG.rotation.z=mix(rec.thighBG.rotation.z,-1.24,curl);
    rec.shinBG.rotation.z=mix(rec.shinBG.rotation.z,1.71,curl);
  }
  function act(rec,o,f){
    const env=arms(rec,o),z=o.actor||{},a=z.ambush||{};
    const state=z.eliteState,t=o.time,sway=sin(f.step+.36)*(o.moveBlend||0);
    const air=sin(3.43*t),recoil=clamp(o.flinch||0);
    const aim=state==='aim',delay=t-(z.firedAt??-5);
    const s=aim?smooth(.03,.44,t-z.aimAt):delay>=0?1-smooth(.047,.31,delay):0;
    const kick=aim?0:sin(PI*smooth(.0,.21,delay));
    const firing=aim||delay>=0&&delay<.34;
    const strike=firing?0:clamp(o.attackLunge||0);
    const push=sin(PI*smooth(.0,.81,strike));
    const broken=z.breakUntil>t?sin(PI*clamp((z.breakUntil-t)/.46)):0;
    const rack=t-(z.rackFired??-2);
    const pull=a.stage==='wind'?smooth(.067,.81,(t-a.at)/a.wind):
      a.stage==='recover'?1-smooth(.03,.14,t-a.device.start):0;
    f.jaw.rotation.z+=.17*push+.11*broken-.067*s;
    f.pack.rotation.z=-.31+.084*sway+.053*air+.31*sin(PI*smooth(0,.27,rack));
    f.drum.rotation.z=(z.cartridge||0)*PI/3-PI/3*(1-smooth(0,.244,delay));
    f.turn+=.18*s-.11*f.roll;
    let x=env.x-13.6-2.61*sway+3.16*recoil+6.46*broken-8.6*push;
    let y=env.y-14.4+1.36*sway+1.11*air+3*push-4.77*broken;
    let pitch=-.034+.045*air+.047*sway-.17*recoil+.56*broken+.37*push;
    if(s){
      const bore=global.CombatSystem.mortarBore(z);
      const dx=abs((z.mortarTargetX??z.x)-bore.x);
      const lift=4*(78+min(58,dx*.12))-(z.y-bore.y);
      const a=-clamp(atan2(lift,dx),.34,.73);
      pitch=turn(pitch,a-.16*kick,s);
      x=mix(x,-bore.reach+30*cos(a)+3.6*kick,s);
      y=mix(y,bore.rise+30*sin(a)+1.55*kick,s);
    }
    if(f.roll){
      x=mix(x,env.x-4.1,f.roll);
      y=mix(y,env.y-12.6,f.roll);
      pitch=turn(pitch,-1.34,f.roll);
    }
    if(pull){
      x=mix(x,env.x-.35,pull);
      y=mix(y,env.y-18.2,pull);
      pitch=turn(pitch,.29,pull);
    }
    y=max(y,global.InkBinding.support(rec.tpl.rig.tool.edge,-pitch)+1.05);
    const v=reach(rec,f,x-env.x,y-env.y,pitch);
    // The support hand slides up the receiver when a target is close.
    const u=cos(pitch),w=sin(pitch);
    const bx=env.x+v[0]-15.44*u+2.35*w;
    const by=env.y+v[1]-15.44*w-2.35*u;
    const hand=global.HuntDevices.palm(z);
    support(rec,f,mix(bx,-hand.reach,pull),mix(by,hand.rise,pull),1,1);
    f.frontGrip.rotation.z=turn(pitch-env.torso-rec.armBG.rotation.z-f.back.rotation.z,0,pull);
    f.frontGrip.visible=f.backStretch<2;
  }
  function aim(rec,o,f,point){
    const z=o.actor;
    z.deviceHand=point(z.deviceHand||{},rec,o,f.back,0,-13.7);
    z.sight=point(z.sight||{},rec,o,f.tool,-20,4.9);
    z.socket=point(z.socket||{},rec,o,f.pack,1.2,-4.5);
    z.outlet=point(z.outlet||{},rec,o,f.pack,2,10.6);
  }
  function drop(rec,o,f,t){
    f.pack.rotation.z=-.3;
    f.frontGrip.visible=false;
    f.drum.rotation.z=.38*sin(PI*t);
  }
  function* paint(put){
    put('head',-134,-207,269,239,head,7.88);
    put('jaw',-131,-21,156,81,jaw,2.38);
    yield;
    put('torso',-94,-180,196,217,vest,6.1);
    put('arm_weapon_1p',-53,-55,114,155,sleeve,3.55);
    put('arm_back_1p',-53,-55,114,155,sleeve,3.48);
    yield;
    put('bracer',-46,-37,94,126,cuff,2.35);
    put('backGlove',-46,-37,94,143,c=>{cuff(c);c.translate(0,69);glove(c);},2.35);
    put('grip',-41,-33,81,68,glove,1.81);
    put('fingers',-35,-28,68,59,c=>{c.scale(.79,.76);glove(c);},1.42);
    yield;
    put('tool',-159,-58,250,118,gun,1.84);
    put('drum',-42,-41,84,82,drum,1.67);
    put('pods',-46,-63,92,139,pack,2.7);
    yield;
    put('thigh',-44,-34,91,117,thigh,2.65);
    put('shin',-43,-31,85,110,shin,2.1);
    put('shoe',-78,-30,124,75,boot);
  }
  register('commando_z',{act,attach,paint,shift,aim,drop,ankle:10.58,upper:14.65,lower:15.7,backUpper:14.65,backLower:13.7,
    balance:-8.5,tip:[-30,0],jaw:[3.8,1.65],order:{pods:3.74,drum:21.2,fingers:21.6},
    rig:{track:'boss_cleave',hideBackArm:false,thigh:{boneLen:10.32},
      torso:{neck:[-2.15,30.23],shF:[7.35,23],shB:[-6.46,22.95],hipF:[-4.8,5],hipB:[4.8,5]}}});
  global.CommandoPass={sight};
})(window);
