// The dock surgeon. The glass, beak, hat, bellows and wrists move
// independently. The charge that leaves his injector travels on the
// same ballistic arcs used by the rest of the encounter.
(function(global){
  'use strict';
  const {register,pens,bolt,glare,gold,sun,chrome,steel,pitch,tone,
    arms,smooth,mix,clamp,reach,support,turn}=global.BossInk;
  const {PI,max,cos,sin}=Math;
  const indigo=['#b0c3ff','#6467a5','#443779','#28183e'];
  const leather=['#95e6e1','#287e8a','#25456a','#201d3e'];
  const vial=['#f4ffd5','#bbff2f','#40bb58','#215d66'];
  const brass=['#fff2ad','#ffb43d','#ad5033','#532341'];
  const green='#b5ff59',spark='#fcffa8',felt='#1d1832',cyan='#98ffff';

  function lens(c,x,y,w,h){
    const {paint,line,wash,spot}=pens(c);
    c.save();c.translate(x,y);c.scale(w/45,h/45);
    paint('M-42 -18Q-28 -52 14 -43Q50 -31 45 9Q32 57 -13 45Q-56 34 -42 -18Z',wash(-29,-46,36,32,...brass),5.2);
    spot(0,0,39,39,tone);
    spot(0,0,34,35,wash(-5,-33,2,34,vial[0],vial[1],vial[2],vial[3]));
    glare(c,0,0,26,23,x<-50,false,[vial[2],vial[1],vial[0]]);
    paint('M-34 7 Q-39 -21 -12 -33 L2 -33 L-16 -18Z M9 31 L29 10 Q28 26 9 31Z','#a7fff589');
    line('M-36 -18Q-24 -36 -11 -37M16 31L24 23',chrome,3.85);
    paint('M17 -26 L24 -21 L-4 30 L-14 29Z M27 -17 L30 -12 L15 11Z','#ddffff40');
    spot(-14,-17,6.2,4.05,'#fbfff7');spot(20,18,3.7,3.1,cyan);
    c.restore();
  }

  function hood(c){
    const {paint,line,wash}=pens(c);
    paint('M-81 -120L-67 -140L11 -172L76 -152Q109 -123 106 -64L116 -26L99 -6L87 -18L99 7L42 25L-35 22L-61 7L-75 -25L-93 -71Z',
      wash(-62,-134,77,-27,...leather),5.8);
    paint('M75 -124L90 -96L83 -63L100 -40L78 -18L59 3L86 -10L68 6L23 13L-31 0L-56 -27L11 -53L71 -91Z',
      wash(10,-66,40,17,...indigo),3.7);
    paint('M-83 -116L-32 -128L37 -112L63 -74L46 -32L12 -8L-14 -7L-56 -22L-86 -54L-94 -88Z',
      wash(-73,-108,24,-15,...leather),4.6);
    paint('M23 -92L94 -97L102 -84L99 -59L18 -52Z',
      wash(55,-92,58,-52,...brass),4.6);
    line('M-26 -25L9 -21L29 -39M73 -117L88 -102M95 -51L101 -36M64 -14L84 -26M49 -83L84 -88',
      chrome,2.7);
    paint('M-83 -15Q-45 21 5 -11L31 -20L-5 7L-34 25L-73 14Z',tone,3.6);
    paint('M45 -88L73 -93L90 -77L80 -44L44 -40L34 -54Z',wash(53,-92,74,-41,...indigo),4.3);
    bolt(c,62,-64,12.8,brass[0],brass[2]);bolt(c,62,-64,5.25);
    line('M-14 3Q40 13 68 -35',tone,7.2);
    line('M-6 2Q29 5 54 -18',leather[1],3.05);
    lens(c,-85,-68,23,35);lens(c,-21,-68,39,41);
    paint('M-99 -107L-71 -113L-43 -95L-51 -85L-73 -99L-104 -93Z',
      wash(-87,-112,-80,-91,...leather),3.2);
    paint('M-51 -105L-2 -121L42 -116L10 -104L-40 -90Z',wash(-27,-119,-22,-99,...leather),3.6);
    line('M-42 -110L-14 -115M-85 -107L-73 -104',chrome,2.75);
  }

  function beak(c){
    const {paint,line,wash,spot}=pens(c);
    paint('M11 -14L21 -4L13 14Q-21 25 -63 24Q-107 25 -144 77Q-144 19 -103 -22L-89 -35L-78 -33L-58 -14L-34 -4Z',
      wash(-95,-31,-69,44,...indigo),5.25);
    paint('M-131 38Q-112 -4 -87 -18L-72 -12L-96 2L-117 32L-137 63Z',wash(-108,-11,-87,23,...leather),2.85);
    paint('M-125 50Q-102 18 -77 19L-41 22L-66 26L-91 35Z',felt,2.2);
    paint('M-138 45 Q-122 -3 -89 -30 L-70 -17 Q-106 -9 -138 45Z',gold);
    line('M-129 25 Q-114 -7 -92 -20 M-25 16L4 10',sun,4.35);
    line('M-87 -9 Q-69 1 -47 -3 M-32 6 L-13 3',indigo[0],3.05);
    line('M-126 42 Q-115 26 -108 22 M-77 16 L-33 13',leather[3],3.3);
    for(let i=0;i<4;i++){
      const x=-103+17*i,y=12-i*4+i*i*.55;
      spot(x,y,5.35,6.55,tone);spot(x-1,y-2,3,2.5,brass[1]);
    }
    bolt(c,6,0,5.2,brass[0],brass[2]);
    bolt(c,-92,-13,4.55,brass[0],brass[2]);
  }

  function hat(c){
    const {paint,line,wash}=pens(c);
    paint('M-85 0L-87 -35L-103 -69Q-59 -103 31 -88L84 -74L88 -60L78 -39L71 -6L54 9L-52 15Z',
      wash(-77,-74,52,-19,...leather),5.6);
    paint('M-97 -68 Q-38 -102 67 -76 Q-18 -81 -59 -53 L-76 -34Z',gold);
    paint('M-94 -68 Q-45 -94 25 -84 L-21 -81 Q-40 -76 -60 -65 L-80 -51Z',sun);
    paint('M-62 -44 Q-25 -78 32 -74 L74 -65 L28 -64 L-3 -47Z',wash(-48,-68,58,-42,leather[0],leather[1],leather[2]));
    paint('M18 -35 L53 -64 L75 -60 L51 -33 L-10 -12Z',felt);
    line('M-10 -67 Q16 -75 32 -69 M39 -69 L52 -66','#84babf',2.45);
    line('M-84 -62 Q-50 -82 -19 -80 M71 -64 L63 -51',chrome,3.55);
    paint('M-87 -37L-32 -48L71 -44L79 -35L73 -12L20 0L-81 1Z',wash(-35,-44,-28,-2,...indigo),4.5);
    paint('M-67 -50 L-49 -62 L-26 -51 L-23 -20 L-42 -9 L-65 -17Z',wash(-61,-48,-40,-12,...brass),4.3);
    paint('M-58 -45 L-47 -54 L-33 -47 L-32 -28 L-54 -23Z',wash(-47,-51,-47,-29,...vial),3.7);
    line('M-48 -47 L-45 -34 M-52 -40 L-39 -42',vial[0],4);
    paint('M-151 0Q-89 -22 -21 -26Q69 -33 127 -14Q155 2 113 11L81 12L9 2L-77 9L-126 14L-154 9Z',
      wash(-66,-29,-65,11,...leather),5.7);
    paint('M-148 3 Q-46 -32 75 -19 Q-4 -21 -65 -4 L-121 2 L-146 8Z',gold);
    line('M-134 3 Q-90 -12 -38 -19',sun,4.7);
    line('M71 -18 L102 -12',cyan,3.7);
  }
  function vest(c){
    const {paint,line,wash}=pens(c);
    paint('M-51 -152L-13 -168L50 -151L67 -111L56 -46L75 35L46 32L19 49L-10 34L-40 54L-68 42L-55 -8L-73 -88Z',
      wash(-62,-128,49,32,...leather),5.05);
    paint('M-71 -169L-41 -157L-28 -132L5 -146L33 -169L59 -168L67 -141L30 -113L-13 -84L-48 -69L-61 -98Z',
      wash(-48,-162,39,-96,...indigo),5.2);
    paint('M8 -125L29 -149L54 -152L27 -116L20 -96L-26 -80Z',wash(-14,-134,6,-93,...brass),3.7);
    line('M-58 -147L-53 -121L-35 -102M-18 -106L15 -134M-39 -74L-21 -48M-32 -19L-29 17M-46 6L-53 34M21 -72L24 -41',
      leather[0],3.05);
    line('M-40 -46L-20 -18L-21 26M40 -38L45 5L36 24',tone,4);
    paint('M-59 -47L-16 -32L52 -51L64 -31L46 -12L-11 -7L-53 -19Z',wash(-55,-49,-27,-3,...indigo),3.65);
    bolt(c,-31,-80,9.3,brass[0],brass[2]);bolt(c,-31,-80,5.25,spark,vial[2]);
    for(let i=0;i<3;i++){
      c.save();c.translate(-30+24*i,-22-3*i);c.rotate(.17-.071*i);
      paint('M-7 -20L7 -19L7 -10L12 -3L13 14L0 22L-12 15L-11 -2L-6 -9Z',
        wash(-8,-11,11,14,...leather),3.44);
      paint('M-8 2L8 -2L9 12L3 17L-8 13Z',wash(-5,3,7,17,...vial));
      line('M-5 -16L5 -15',brass[0],3.3);line('M-7 -1L-5 9',chrome,2.4);c.restore();
    }
  }
  function flap(c){
    const {paint,line,wash}=pens(c);
    paint('M-21 -14L22 -8L45 20L61 83L45 76L47 93L11 77L-17 84L-27 21Z',wash(-26,-13,36,83,...indigo),4.6);
    paint('M2 -1Q20 31 16 70L35 53L40 74L49 71L36 13Z',leather[3]);
    line('M-13 12L-4 60L-12 74L7 70M38 31L44 46',leather[1],3.35);
  }
  function sleeve(c){
    const {paint,line,wash}=pens(c);
    paint('M-32 -16L-22 -36L12 -38L34 -19L42 25L33 71L21 89L-21 89L-40 59L-42 14Z',wash(-32,-14,23,72,...leather),4.8);
    paint('M-38 12L-43 -8L-29 -32L-1 -44L28 -33L42 -9L41 21L31 35L-3 42L-28 29Z',
      wash(-31,-39,19,45,...indigo),4.75);
    paint('M-32 13L4 25L37 9L34 22L3 38L-29 24Z',wash(-17,11,7,36,...brass),3.7);
    paint('M-39 -5 L-28 -29 L-6 -38 L16 -34 L-1 -32 L-24 -20Z',sun);
    line('M35 -5L33 7M-22 42L-11 60 M-16 74L1 81',leather[0],3.7);
    bolt(c,-4,-1,14.95,brass[0],brass[2]);bolt(c,-4,-1,10.45,spark,vial[2]);
  }
  function cuff(c){
    const {paint,line,wash}=pens(c);
    paint('M-33 -12L-13 -31L17 -27L32 -12L38 8L22 49L25 79L-23 81L-39 33Z',wash(-36,-9,34,22,...leather),4.85);
    paint('M-33 25L-7 32L30 15L36 36L12 53L-18 59L-38 45Z',wash(-27,20,24,61,...indigo),4.45);
    line('M-18 -12L-5 -19L8 -16M-29 33L-14 40L14 34M-18 61L0 58L27 47',chrome,2.5);
    line('M-27 43L-11 50L13 43',brass[1],4.6);
    bolt(c,15,37,4.7);
  }
  function grip(c){
    const {paint,line,wash}=pens(c);
    paint('M-27 -12L-16 -26L19 -21L31 -9L31 10L18 22L-13 24L-34 7Z',wash(-26,-24,24,25,...indigo),3.9);
    for(let i=0;i<3;i++){
      c.save();c.translate(-23+12*i,-i*.86);
      paint('M-7 -9L-4 -14L6 -11L10 15L5 20L-3 15Z',wash(-6,-11,8,16,...leather),3.1);
      line('M-4 -8L-1 -10L4 -8',chrome,2.05);c.restore();
    }
    paint('M6 -14L14 -23L29 -11L29 0L13 5L4 0L10 -10Z',wash(9,-24,19,5,...leather),3.6);
    line('M-5 -4L6 -6',brass[0],3.5);
  }
  function claw(c){
    const {paint,line,wash}=pens(c);
    cuff(c);
    paint('M-24 66L-7 51L19 59L29 75L18 99L-12 108L-37 83Z',wash(-39,63,29,100,...indigo),4.15);
    for(let i=0;i<3;i++){
      c.save();c.translate(-20+16*i,78+4*i);c.rotate(.19-i*.35);
      paint('M-7 -3L9 -6L11 12L6 25L12 38L23 43L11 47L-4 37L-9 24L-4 11Z',
        wash(-11,2,20,37,...leather),3.8);
      line('M-4 3L-2 17M1 26L6 34L15 41',brass[0],2.35);c.restore();
    }
    bolt(c,-3,71,5.65,brass[0],brass[2]);
  }
  function thigh(c){
    const {paint,line,wash}=pens(c);
    paint('M-32 -15L-12 -26L26 -19L37 12L26 68L-11 80L-28 65L-33 24Z',
      wash(-32,14,27,42,...indigo),4.5);
    paint('M-29 20L-7 34L31 16L32 32L14 53L-11 45Z',wash(-21,22,9,47,...leather),3.55);
    line('M-27 9L-21 16M-13 62L4 63L20 50',chrome,2.65);
  }
  function shin(c){
    const {paint,line,wash}=pens(c);
    paint('M-27 -13L-12 -24L26 -13L24 35L29 65L8 71L-23 68L-33 25Z',wash(-26,12,23,49,...leather),4.5);
    paint('M-35 -8L-6 -17L33 -9L28 17L3 25L-27 18Z',wash(-21,-14,21,19,...indigo),3.9);
    line('M-19 31L-8 55M18 22L21 53M-28 6L-14 11L13 14',leather[0],2.7);bolt(c,9,4,5.5,brass[0]);
  }
  function boot(c){
    const {paint,line,wash}=pens(c);
    paint('M-23 -21L16 -23L28 -14L36 29L22 34L2 28L-22 36L-64 32L-74 17L-81 6L-62 7L-33 -2Z',
      wash(-42,-15,3,36,...leather),4.7);
    paint('M-71 21L-32 26L35 19L37 35L17 36L9 31L-13 36L-59 35Z',tone,2.6);
    paint('M-31 -8L-11 -14L-5 12L-21 18Z',wash(-29,-9,-11,13,...brass),3.3);
    paint('M-72 10 L-57 11 L-36 5 L-43 13 L-61 16Z',sun);
    paint('M-64 25 L-27 29 L30 23 L29 32 L11 29 L-11 33 L-58 32Z',indigo[2]);
    line('M-16 -10L-12 9 M-1 -5L21 -11',chrome,3.55);
    bolt(c,4,10,3.8);
  }
  function injector(c){
    const {paint,line,wash}=pens(c);
    // Graduated glass ampoule above the trigger.
    paint('M-144 -1L-101 -9L-98 5Z',wash(-124,-6,-120,4,...steel),3.7);
    paint('M-112 -13L-91 -15L-86 -19L-29 -21L-10 -25L8 -14L23 -9L25 14L18 37L1 41L-12 20L-35 16L-94 18L-112 12Z',
      wash(-62,-22,-55,19,...indigo),5.05);
    paint('M-117 -10L-101 -12L-99 11L-117 12Z',wash(-111,-12,-108,10,...brass),3.3);
    paint('M-103 -16L-89 -23L-72 -15L-72 15L-85 21L-100 16Z',wash(-89,-22,-85,24,...brass),3.9);
    paint('M-77 -20L-31 -22L-21 -12L-21 10L-31 16L-77 15Z',
      wash(-49,-21,-48,19,...vial),3.7);
    paint('M-74 -9L-26 -13L-32 1L-74 5Z',green);
    line('M-69 -12L-45 -15M-107 -5L-114 -5M-94 -10L-87 -15M-16 -14L5 -12',chrome,2.7);
    for(let i=0;i<5;i++)line('M'+(-68+8*i)+' 5v8',i%2?tone:chrome,2.05);
    paint('M-68 20L-26 20L-16 31L-34 46L-79 47L-96 35L-81 27Z',wash(-81,23,-59,51,...steel),3.8);
    paint('M-90 36L-79 29L-48 27L-65 41L-77 42L-80 49L-89 46L-96 52Z',
      wash(-83,30,-84,53,...vial),3);
    line('M-61 36L-39 33',chrome,2.15);
    bolt(c,-18,20,6.35,brass[0],brass[2]);
    bolt(c,12,0,6.4,spark,vial[2]);
  }
  function plunger(c){
    const {paint,line,wash}=pens(c);
    paint('M-35 -6L11 -6L15 -13L24 -12L25 10L14 12L9 6L-35 6Z',wash(-12,-10,-14,8,...brass),3.35);
    line('M-13 0L6 0M18 -6L19 3',chrome,2.2);
  }
  function bottle(c){
    const {paint,line,wash}=pens(c);
    paint('M-51 -55L-23 -80L-23 -95L19 -94L25 -73L49 -59L50 62L34 91L-36 86L-49 57Z',
      wash(-52,-16,48,20,...leather),5.3);
    paint('M-37 -86L24 -92L39 -81L36 -61L-33 -58Z',wash(-31,-83,21,-64,...brass),3.75);
    paint('M-39 -52L-15 -59L26 -57L40 -49L40 53L32 62L-34 62L-40 37Z',
      wash(-43,14,47,17,...leather),3.7);
    line('M-28 -78L2 -82M21 -78L29 -73M37 67L25 73L-20 72',chrome,3.8);
  }
  function fluid(c){
    const {paint,line,wash,spot}=pens(c);
    paint('M-35 -114Q-19 -128 35 -113L35 -11L24 -1L-25 -1L-36 -14Z',wash(-34,-29,36,-61,...vial),2.6);
    spot(0,-114,34.3,6.2,spark);
    paint('M15 -99 L24 -108 L22 -47 L15 -34Z',leather[0]);
    line('M20 -106L20 -43 M-22 -82L-22 -43',chrome,3.8);
    for(const [x,y,r] of [[-13,-58,7],[6,-36,4],[-12,-88,5],[3,-68,2.7],[15,-24,5.3]])
      spot(x,y,r,r*1.14,vial[0]);
  }
  function bands(c){
    const {paint,line,wash}=pens(c);
    for(const u of [-1,1]){
      c.save();c.scale(1,u);
      paint('M-47 41L-1 48L42 42L50 51L40 62L1 67L-47 61Z',wash(-28,37,29,71,...indigo),4.4);
      line('M-35 52L-17 55M13 57L37 53',chrome,2.8);
      bolt(c,33,53,4.4,brass[0],brass[2]);c.restore();
    }
    line('M27 -36L27 17M28 24L28 34',chrome,3.6);
    line('M21 -32L22 9',cyan,1.3);
  }

  function sigil(c,z,t,fx){
    const q=z.toolTip;
    if(q?.frame!==t)return;
    const kick=t-z.firedAt;
    if(kick>=0&&kick<.12){
      fx.glow(c,q.x,q.y,72,61,fx.toxin,.92*(1-kick/.12));
      fx.embers(c,q.x,q.y,fx.toxin,t,24);
    }
    if(z.eliteState!=='raise')return;
    const u=clamp(1-z.eliteTimer/.65);
    const h=z.deviceHand;
    c.save();
    c.globalCompositeOperation='lighter';
    for(let i=0;i<2;i++){
      const pt=i?q:h;
      const x=z.x+z.facing*(72+i*64),y=z.y-5;
      const k=sin(u*PI),phase=i*PI+t*13;
      const dx=(x-pt.x),dy=y-pt.y;
      const puff=4+3*sin(phase);
      fx.glow(c,x,y,52+u*34,27+u*54,fx.toxin,.25+u*.53);
      c.lineWidth=1.6;c.strokeStyle='#cdff88';
      c.beginPath();c.ellipse(x,y,13+14*u,4+4*u,0,0,2*PI);c.stroke();
      if(global.VfxSystem.reduced)continue;
      c.beginPath();c.moveTo(pt.x,pt.y);
      c.bezierCurveTo(pt.x+dx*.33-z.facing*47,pt.y+dy*.36,x+22*cos(phase),y-27-puff,x,y);
      c.globalAlpha=.12+.48*k;
      c.lineWidth=2.24;c.stroke();
      c.globalAlpha=.43+k*.53;
      fx.embers(c,x,y-4,fx.toxin,t,17+11*u);
      c.globalAlpha=1;
    }
    c.restore();
  }
  function attach(f,add,rec){
    f.pack=add('bottle',rec.torsoG,17.4,15.2,true);
    f.fill=add('fluid',f.pack,0,-12.1);
    f.belts=add('bands',f.pack,0,0);
    f.hat=add('hat',rec.headG,0,20.4);
    f.flap=add('tail',rec.torsoG,7.8,2.4);
    f.stem=add('plunger',f.tool,.3,2);
  }

  function act(rec,o,f){
    const env=arms(rec,o),z=o.actor||{},a=z.ambush||{};
    const state=z.eliteState,t=o.time,sway=sin(f.step+.33)*(o.moveBlend||0);
    const air=sin(3.43*t),recoil=clamp(o.flinch||0);
    const mixTime=state==='brew',age=t-(z.firedAt??-5);
    const dose=mixTime?smooth(.0,.42,t-z.brewAt):age>=0?1-smooth(.039,.34,age):0;
    const kick=mixTime?0:sin(PI*smooth(.018,.28,age));
    const u=state==='raise'?clamp(1-z.eliteTimer/.65):0;
    const ritual=sin(PI*u);
    const hop=state==='smoke_hop'?sin(PI*z.eliteTimer/.46):0;
    const strike=dose?0:clamp(o.attackLunge||0);
    const push=sin(PI*smooth(.02,.81,strike));
    const broken=z.breakUntil>t?sin(PI*clamp((z.breakUntil-t)/.46)):0;
    const pull=a.stage==='wind'?smooth(.07,.82,(t-a.at)/a.wind):
      a.stage==='recover'?1-smooth(.03,.14,t-a.device.start):0;

    // The flask fills through the seals between volleys. The plunger
    // rises as a fresh dose is drawn, then retracts against the palm.
    f.hat.rotation.z=-.048+.025*air+.04*sway-.17*recoil+.18*kick;
    f.pack.rotation.z=-.16+.03*sway+.068*air+.17*kick+.16*broken;
    const reserve=mixTime?.87-.28*dose:.39+.49*smooth(.17,2.14,age);
    f.fill.scale.y=reserve+.027*air+.037*sway-.16*ritual;
    f.stem.position.x=.7+(mixTime?5.8*dose:5.8*(1-smooth(0,.1,age)))-.82*kick;
    f.flap.rotation.z=.14+.26*(o.moveBlend||0)+.16*sway+.38*hop+.44*ritual;
    f.jaw.rotation.z+=.13*push+.11*broken+.12*ritual+.09*kick-.37*dose;
    rec.headG.rotation.z-=.24*dose;
    f.hat.rotation.z+=.13*dose;
    f.turn+=.18*dose-.14*ritual;
    let x=env.x-13.2-2.33*sway+3.38*recoil+6.46*broken-9.68*push;
    let y=env.y-14.2+1.23*sway+1.43*air+3*push-4.77*broken;
    let pitch=-.07+.047*air+.069*sway-.15*recoil+.5*broken+.25*push;
    if(dose){
      const k=rec.root.scale.y;
      const shot=-.38;
      pitch=turn(pitch,shot-.18*kick,dose);
      x=mix(x,-83/k+28.6*cos(shot)+4.65*kick,dose);
      y=mix(y,131/k+28.6*sin(shot)+.8*kick,dose);
    }
    if(ritual){
      x=mix(x,env.x-12.4,ritual);
      y=mix(y,env.y-15,ritual);
      pitch=turn(pitch,.71+.14*sin(t*16),ritual);
    }
    if(hop||pull){
      const lift=max(hop,pull);
      x=mix(x,env.x+.25,lift);
      y=mix(y,env.y-17.35,lift);
      pitch=turn(pitch,.37,lift);
    }
    y=max(y,global.InkBinding.support(rec.tpl.rig.tool.edge,-pitch)+1.4);
    reach(rec,f,x-env.x,y-env.y,pitch);

    rec.armBG.rotation.z=-.49-.31*sway+.16*air-.48*ritual;
    f.back.rotation.z=-1.05+.14*air-.56*ritual-.55*broken-.34*strike;
    const hand=global.HuntDevices.palm(z);
    if(pull)support(rec,f,-hand.reach,hand.rise,pull,1);
    if(mixTime)f.back.rotation.z-=.14*dose;
  }
  function aim(rec,o,f,point){
    const z=o.actor;
    z.deviceHand=point(z.deviceHand||{},rec,o,f.back,0,-15.4);
    z.socket=point(z.socket||{},rec,o,f.pack,1.3,-9.6);
    z.bottle=point(z.bottle||{},rec,o,f.pack,0,-2.25);
  }
  function save(rec,o,f,p){
    p[25]=f.stem.position.x;p[26]=f.flap.rotation.z;p[27]=f.pack.rotation.z;
    p[28]=f.fill.scale.y;p[29]=f.hat.rotation.z;
  }
  function drop(rec,o,f,t,k){
    const p=o.fallen?.rigPose;
    f.hat.rotation.z=turn(p?.[29]??0,.22*k,smooth(.0,.79,t))-.13*sin(PI*t);
    f.flap.rotation.z=turn(p?.[26]??0,-.8*k,smooth(.12,.75,t));
    f.pack.rotation.z=turn(p?.[27]??-.16,.18*k,smooth(.0,.74,t));
    f.stem.position.x=p?.[25]??1;
    f.fill.scale.y=p?.[28]??.84;
  }
  function* paint(put){
    put('head',-120,-178,241,211,hood);
    put('jaw',-151,-41,179,126,beak);
    put('hat',-162,-104,320,126,hat);
    yield;
    put('torso',-80,-179,164,241,vest);
    put('tail',-34,-21,102,120,flap,.2,.17);
    put('arm_weapon_1p',-49,-52,99,149,sleeve);
    put('arm_back_1p',-49,-52,99,149,sleeve);
    yield;
    put('bracer',-46,-37,92,126,cuff);
    put('backGlove',-55,-38,121,186,claw);
    put('grip',-41,-31,79,64,grip);
    put('tool',-152,-32,185,91,injector);
    put('plunger',-40,-19,71,38,plunger);
    yield;
    put('thigh',-39,-32,84,119,thigh);
    put('shin',-43,-30,84,110,shin);
    put('shoe',-88,-33,130,79,boot);
    yield;
    put('bottle',-57,-102,116,200,bottle);
    put('fluid',-42,-127,86,134,fluid);
    put('bands',-54,-75,113,151,bands);
  }
  register('plague_doc',{act,attach,paint,aim,save,drop,ankle:10.8,upper:14.55,lower:15.73,
    backUpper:14.55,backLower:15.4,memory:5,balance:-11,tip:[-28.6,0],jaw:[4.2,6.9],
    order:{bottle:3.1,fluid:3.3,bands:3.5,hat:17,tail:8.3,plunger:20.9},
    rig:{track:'boss_cleave',thigh:{boneLen:10.45},torso:{neck:[-1.6,30.5],shF:[6.24,21.5],
      shB:[-6,21.6],hipF:[-4.6,5.2],hipB:[4.6,5.2]}}});
  global.SurgeonPass={sigil};
})(window);
