// The dockside executioner has a stitched steel visor and a working
// chain drive. The nose of the bar is planted through the jam window.
(function(global){
  'use strict';
  const {register,pens,bolt,chain,glare,gold,sun,ice,tone,chrome,steel,pitch,grey,
    arms,smooth,mix,clamp,reach,support,turn}=global.BossInk;
  const {PI,max,min,cos,sin,atan2,hypot}=Math;
  const hide=['#ffdfa1','#cf774d','#7a3540','#31172f'];
  const oxide=['#fff090','#ff8a24','#d93a23','#6f2137'];
  const metal=['#fff3cb','#91d1db','#47729b','#242240'];
  const flesh=['#fff2ad','#ffa756','#e07546','#882d3e','#411733'];
  const lemon='#fff98e';
  function seam(c,spots){
    const {line}=pens(c);
    let s='M'+spots[0]+' '+spots[1];
    for(let i=2;i<spots.length;i+=2)s+='L'+spots[i]+' '+spots[i+1];
    line(s,tone,3.8);
    for(let i=2;i<spots.length-2;i+=2){
      c.save();c.translate(spots[i],spots[i+1]);
      c.rotate(atan2(spots[i+3]-spots[i-1],spots[i+2]-spots[i-2])+(i%4?.26:-.26));
      line('M-3 -8L-1 8',tone,4.6);line('M-2 -6L-1 -3',grey[0],1.9);
      c.restore();
    }
  }
  function head(c){
    const {paint,line,wash,spot}=pens(c);
    paint('M-77 -109Q-69 -185 19 -192Q91 -192 113 -134L113 -77L92 -38L72 -25L41 -4L47 14L-9 24L-46 -7Z',
      wash(21,-188,86,-40,...flesh),5.65);
    paint('M29 -182Q71 -183 86 -159L97 -129L88 -113L71 -133Z',wash(69,-184,72,-131,flesh[0],flesh[1],flesh[2]));
    paint('M37 -71L71 -77L107 -93L113 -69L79 -31L41 -4L32 -21Z',wash(77,-79,101,-22,...hide),3.7);
    paint('M50 -78L89 -91L112 -79L110 -53L97 -41L85 -30L62 -41Z',
      wash(67,-78,106,-41,...flesh),4.8);
    paint('M74 -67L94 -78L104 -63L93 -51L85 -55L87 -63L75 -57Z',flesh[3],2.65);
    line('M70 -72L91 -85L98 -79M91 -39L99 -51M97 -124L101 -119',flesh[0],2.7);
    bolt(c,84,-43,5.6,chrome,pitch[2]);
    seam(c,[61,-180,74,-165,84,-145,91,-127]);
    paint('M6 -110L65 -121L112 -132L124 -119L125 -98L81 -86L36 -72Z',
      wash(68,-114,90,-84,...grey),4.9);
    line('M81 -115L105 -121M111 -123L116 -118M103 -99L123 -106',metal[0],2.65);
    paint('M-39 -163Q-27 -193 -6 -198L22 -197L12 -173L-15 -144Z',
      wash(-16,-193,2,-157,...grey),4.4);
    // The mask sits in front of the straps. A ridge runs between the
    // eye holes, with a second side plate over the visible cheek.
    paint('M-116 -97Q-126 -150 -85 -171L-21 -180L33 -169L75 -120L70 -56L54 -23L40 -6L-21 6L-71 -18L-101 -23L-116 -67Z',
      wash(-94,-174,47,-21,...metal),6.1);
    paint('M-112 -116 Q-111 -154 -83 -165 L-25 -174 Q-47 -135 -80 -110 L-88 -77 L-113 -92Z',gold);
    paint('M-113 -111 Q-111 -150 -81 -164 L-44 -170 Q-65 -160 -79 -146 L-91 -149Z',sun);
    paint('M-100 -120 Q-84 -150 -42 -150 L-21 -161 L9 -158 L42 -137 L34 -123 L5 -116 L-13 -104 L-72 -90Z',wash(-68,-163,8,-107,metal[0],metal[1],metal[2]));
    paint('M-113 -81 L-101 -72 L-76 -49 L-45 -44 L0 -75 L45 -86 L36 -57 L16 -24 L-52 -19 L-93 -27 L-104 -37Z',wash(-63,-111,-17,-15,...metal),3.7);
    paint('M-108 -99 L-75 -83 L-64 -84 L-24 -108 L13 -118 L28 -95 L-10 -66 L-53 -55 L-84 -54Z',tone,4.1);
    paint('M-76 -138 L-53 -151 L-23 -155 L-33 -148 L-4 -153 L-63 -130Z','#effdfc6b');
    line('M-77 -142 L-55 -150 M-44 -153 L-36 -154 M-5 -124 L14 -131 M25 -71 L34 -75',chrome,3.5);
    line('M-44 -130 L-36 -138 M-38 -125 L-32 -131 M22 -86 L36 -99',metal[2],2.9);
    glare(c,-91,-80,16,19,true,true);
    glare(c,-24,-84,34,22,false,true);
    paint('M-72 -75 L-80 -43 L-55 -41 L-49 -50 L-56 -64Z',wash(-76,-69,-59,-39,...metal),3.6);
    line('M-71 -63 L-75 -47 M-101 -131 Q-95 -148 -69 -157 M-27 -118 L3 -129',chrome,4.5);
    line('M43 -142 L62 -121 L61 -83',ice,4);
    seam(c,[-24,-178,-39,-154,-43,-130,-48,-103]);
    seam(c,[35,-163,29,-136,38,-110,28,-85,24,-59,18,-32]);
    for(const [x,y] of [[-98,-131],[-92,-42],[-14,-148],[54,-99],[48,-54]])bolt(c,x,y,6.8);
    for(const [x,y] of [[-80,-124],[-64,-132],[-27,-48],[-10,-53],[6,-61]])spot(x,y,4.8,5.5,tone);
  }

  function jaw(c){
    const {paint,line,wash}=pens(c);
    paint('M-133 -17L-104 -2L-81 -9L-32 -19L4 -17L12 3L-9 14L-36 37L-111 40L-127 19Z',
      wash(-113,-18,-47,43,...metal),5.1);
    paint('M-121 -4 Q-79 4 -29 -14 L-32 6 Q-60 26 -108 29 L-117 21Z',tone,3.4);
    paint('M-115 2 L-99 4 L-95 21 L-105 23Z M-91 4 L-78 3 L-76 18 L-89 20Z M-71 2 L-57 -2 L-57 13 L-68 16Z M-50 -4 L-35 -9 L-39 4 L-49 10Z',
      wash(-75,-3,-74,19,grey[1],sun,'#fff6b8'));
    paint('M-127 -7 L-122 17 L-110 35 L-89 33 L-110 28 L-118 12Z',gold);
    line('M-95 32 Q-76 31 -43 21',chrome,3.8);
    bolt(c,0,0,9.1);bolt(c,-29,12,4.65);
  }
  function vest(c){
    const {paint,line,wash}=pens(c);
    paint('M-80 -135L-36 -168L22 -167L70 -152L92 -103L82 -48L89 24L44 33L-34 34L-74 23L-85 -45L-95 -100Z',
      wash(-77,-140,72,-31,...flesh),5.45);
    line('M-75 -119L-65 -102L-37 -87L-28 -73M-25 -117L-19 -99L-1 -108M61 -137L78 -110',flesh[3],3.75);
    paint('M-69 -167L-49 -173L-42 -113L5 -119L40 -175L61 -163L36 -110L48 -66L77 -19L76 23L53 42L7 30L-30 47L-72 26L-90 32L-85 -33L-96 -66L-71 -112Z',
      wash(-57,-166,16,24,...grey),4.95);
    paint('M-67 -95L6 -103L30 -58L13 -12L-17 1L-69 -16L-81 -57Z',wash(-77,-101,-31,-12,...hide),3.7);
    paint('M-77 -58 L-66 -83 L-50 -86 L-63 -58 L-62 -24Z',hide[0]);
    paint('M-69 -100L-29 -110L-13 -87L-24 -66L-30 -82L-43 -72L-45 -44L-49 -69L-66 -80Z','#89243a');
    line('M-50 -136L-52 -148M12 -106L35 -141M-73 22L-51 26L-25 16',chrome,2.95);
    paint('M-81 -2L-32 6L34 -9L87 -18L85 7L-25 30L-82 21Z',wash(-41,-5,-34,24,...grey),4.45);
    bolt(c,-60,-111,5.25);bolt(c,8,-114,5.25);
    chain(c,-81,-13,-23,10,14,chrome,metal[1],metal[3]);
    chain(c,-24,10,76,-16,14,chrome,metal[1],metal[3]);
  }
  function muscle(c){
    const {paint,line,wash}=pens(c);
    paint('M-42 -12 Q-35 -52 5 -51 Q43 -50 53 -12 Q58 10 43 34 L49 51 L35 87 L1 94 Q-43 77 -42 35Z',
      wash(-33,-23,44,55,...flesh),5.15);
    paint('M-43 23 Q-59 -15 -19 -35 Q13 -50 36 -20 L37 5 L20 24 L-15 33Z',wash(-33,-40,26,34,...flesh),3.6);
    paint('M-40 41 Q-35 22 -6 15 Q20 -7 42 13 Q46 45 26 61 Q-21 94 -40 41Z',wash(-25,7,23,61,...flesh),3.55);
    paint('M-46 6 Q-37 -29 -3 -34 L11 -33 Q-30 -18 -46 6Z M-34 40 L-25 28 L-4 18 L-11 29Z',sun);
    line('M-38 -10 Q-28 -27 -7 -28 M-22 52 L-13 57',flesh[0],4.6);
    seam(c,[34,-30,37,-9,34,6,40,22]);
  }
  function cuff(c){
    const {paint,line,wash}=pens(c);
    paint('M-40 3L-30 -20L-11 -33L17 -30L43 -13L46 29L22 70L14 83L-24 75L-35 47Z',wash(-35,4,36,49,...flesh),4.9);
    paint('M-35 2 L-25 -19 L-11 -27 L13 -25 L-9 -18 L-25 -6 L-31 16Z',sun);
    line('M-25 -8L-11 -20L11 -22 M27 -4L30 17',hide[0],4);
    paint('M-33 42L-12 48L30 33L35 54L18 76L-25 78Z',wash(-26,38,19,66,...grey),4.2);
    chain(c,-29,36,28,61,11,chrome,metal[1],metal[3]);
    chain(c,-31,56,28,34,11,chrome,metal[1],metal[3]);
  }
  function grip(c){
    const {paint,line,wash}=pens(c);
    paint('M-31 -28L2 -33L32 -21L37 4L16 29L-16 30L-35 9Z',wash(-28,-26,16,19,...flesh),4.35);
    for(let i=0;i<3;i++){
      c.save();c.translate(-24+i*12,5-2*i);
      paint('M-9 -10L1 -17L7 -13L12 12L6 19L-3 18Z',wash(-3,-17,4,19,...flesh),2.75);
      line('M-4 -9L0 -12L4 -10',hide[0],2.1);c.restore();
    }
    paint('M9 -21L17 -26L33 -7L12 5L4 2L5 -9L13 -14Z',wash(14,-25,19,1,...flesh),3.6);
    line('M20 -16L24 -10',hide[0],2.25);
  }
  function fist(c){cuff(c);c.translate(0,69);grip(c);}
  function thigh(c){
    const {paint,line,wash}=pens(c);
    paint('M-39 -20L1 -32L36 -21L41 6L32 51L30 73L-18 76L-34 54Z',wash(-31,11,30,40,...pitch),4.85);
    paint('M-41 -8L7 -17L32 -2L33 17L10 38L-7 25L-22 44L-27 21L-40 31Z',wash(-19,-18,28,26,...grey),3.7);
    line('M-30 7L-20 1L5 1M-22 48L-10 56L15 51',metal[0],2.85);
    bolt(c,12,9,4.4);
  }
  function shin(c){
    const {paint,line,wash}=pens(c);
    paint('M-31 -17L-6 -26L27 -11L31 8L24 45L26 67L-23 71L-33 48Z',wash(-34,3,33,24,...grey),4.7);
    for(let i=0;i<2;i++){
      c.save();c.translate(0,i*35);
      paint('M-36 -8L-3 -3L30 -10L35 9L25 17L-8 22L-36 13Z',wash(-21,-5,9,23,...metal),3.95);
      line('M-27 -1L-7 4L3 3',chrome,2.3);bolt(c,17,5,4.95);c.restore();
    }
  }
  function shoe(c){
    const {paint,line,wash}=pens(c);
    paint('M-28 -19L14 -24L32 -12L38 32L22 36L-72 36L-77 11L-63 2L-35 -1Z',wash(-23,-18,26,27,...grey),4.8);
    paint('M-78 7L-70 -2L-45 -3L-31 13L-33 30L-75 31Z',wash(-57,0,-52,32,...metal),3.95);
    paint('M-78 27L-34 26L31 21L35 37L10 37L4 33L-23 37L-74 37Z',tone,3.8);
    for(const [x,y] of [[-67,4],[-44,9],[24,-1]]){
      c.save();c.translate(x,y);
      paint('M-8 4L-13 -16L8 -3L7 5L1 8Z',wash(-13,-12,5,4,...metal),3.3);c.restore();
    }
    bolt(c,-8,6,6.6);
    line('M-70 14L-51 14M-23 -6L-13 -9M6 17L22 11',sun,4.4);
    paint('M-71 30 L-10 29 L28 25 L28 32 L9 30 L-15 34 L-68 33Z',metal[2]);
  }
  function machine(c){
    const {paint,line,wash}=pens(c);
    // Closed loop around two sprockets. Static teeth remain on the
    // dropped saw. During a live cut each link runs around the same bar.
    paint('M-87 -20L-165 -20C-198 -20 -199 22 -166 22L-87 22Z',wash(-124,-20,-125,22,...metal),6.2);
    paint('M-79 -12L-166 -12Q-179 -10 -179 2Q-177 14 -164 14L-87 14Z',wash(-149,-14,-146,15,...steel),3.7);
    bolt(c,-166,1,7.75);
    for(let i=0;i<6;i++)for(const dir of [-1,1]){
      c.save();c.translate(-156+i*12,1);c.scale(1,dir);
      paint('M-8 -18L-8 -24L-1 -27L4 -17Z',wash(-6,-26,4,-18,...metal),2.95);
      c.restore();
    }
    for(let i=0;i<5;i++){
      c.save();c.translate(-166,1);c.rotate(-.16-i*.7);
      paint('M-8 -19L-5 -26L1 -29L6 -18Z',metal[1],2.65);
      c.restore();
    }
    paint('M-151 1 L-141 -6 L-109 -6 L-121 2 L-131 2 L-137 8Z',gold);
    paint('M-91 -7L-112 -27L-106 -40L-85 -52L-49 -49L-30 -32L12 -28L24 -24L32 19L22 32L-55 32Z',
      wash(-66,-35,-42,33,...metal),4.8);
    paint('M-96 -29L-86 -40L-56 -38L-49 -23L-84 -12ZM-19 -12L12 -12L19 15L-25 16Z',tone,3.55);
    paint('M-103 -16L-93 -27L-45 -30L-25 -22L-20 23L-29 36L-83 40L-103 29Z',
      wash(-83,-31,-54,44,...oxide),5.5);
    paint('M-99 -7L-80 -22L-66 -12L-68 20L-81 29L-99 21Z',wash(-87,-20,-79,29,...metal),3.75);
    line('M-58 -9L-35 -13M-57 2L-32 -2M-56 14L-30 10M-54 24L-34 20',tone,5.25);
    line('M-91 -31L-81 -45L-62 -43 M-96 -10L-82 -18 M-62 -19L-46 -22',sun,4.75);
    bolt(c,-84,3,7.65);bolt(c,-64,28,4.7);
    paint('M-104 25L-111 34L-104 50L-95 43L-94 30Z',wash(-107,32,-95,44,...steel),3.3);
    paint('M-108 -26L-113 -41L-101 -48L-93 -34L-95 -24Z',wash(-108,-47,-94,-29,...grey),3.25);
  }

  function teeth(c,z,t,fx){
    const a=z.sawRoot,b=z.sawHub;
    if(!a||!b||b.frame!==t)return;
    const jam=z.sawStuckTimer>0;
    const state=z.eliteState;
    const boost=state==='rush'||state==='haul';
    const speed=boost||state==='rev';
    const heat=z.sawOverheat;
    const drive=jam?.04:speed?(heat?1.54:1):.16;
    const s=hypot(a.x-b.x,a.y-b.y)/75;
    const k=global.VfxSystem.reduced?0:t*drive*210;
    if(s<.1)return;
    c.save();
    c.translate(b.x,b.y);
    c.scale(-z.facing,1);
    c.rotate(atan2(a.y-b.y,(a.x-b.x)*-z.facing));
    c.scale(s,s);
    if(heat||speed){
      const on=heat?'#ff6029':'#ffb234';
      fx.glow(c,69,2,130,64,on,heat?.6:.36);
    }
    c.fillStyle=heat?'#ff923f':chrome;
    // A single path for both straight runs and the curved nose.
    c.beginPath();
    for(let i=0;i<16;i++){
      const span=62*2+21*PI,d=((i/16+k/span)%1)*span;
      let x,y,dx,dy;
      if(d<62){x=62-d;y=-21;dx=0;dy=-1;}
      else if(d>span-62){x=d-span+62;y=21;dx=0;dy=1;}
      else{const a=(d-62)/21;dx=-sin(a);dy=-cos(a);x=dx*21;y=dy*21;}
      c.moveTo(x+dy*3.1,y-dx*3.1);
      c.lineTo(x+dx*4.55+dy*2,y+dy*4.55-dx*2);
      c.lineTo(x-dy*3.6,y+dx*3.6);
      c.closePath();
    }
    c.fill();
    c.strokeStyle=heat?lemon:tone;c.lineWidth=2.7;
    c.beginPath();
    const u=k*.047;
    c.moveTo(-5*cos(u),-5*sin(u));c.lineTo(5*cos(u),5*sin(u));c.stroke();
    c.restore();
  }
  function attach(f,add,rec){
    f.knuckles=add('fingers',f.back,0,-13.8);
  }
  function shift(rec,o,f){
    if(o.sawStuck)rec.torsoG.rotation.z=min(.49,rec.torsoG.rotation.z);
  }
  function act(rec,o,f){
    const env=arms(rec,o),z=o.actor||{},a=z.ambush||{};
    const state=z.eliteState,t=o.time,sway=sin(f.step+.41)*(o.moveBlend||0);
    const air=sin(3.43*t),recoil=clamp(o.flinch||0);
    const rev=state==='rev',rush=state==='rush'||state==='haul';
    const wind=rev?smooth(0,.27,t-z.revAt):rush?1:0;
    const run=rush?smooth(0,.18,t-(z.rushAt??0)):0;
    const grit=sin(87*t)+.41*sin(37*t);
    const strike=rev||rush||z.sawStuckTimer>0?0:clamp(o.attackLunge||0);
    const push=sin(PI*smooth(.0,.83,strike));
    const broken=z.breakUntil>t?sin(PI*clamp((z.breakUntil-t)/.46)):0;
    const jam=z.sawStuckTimer||0;
    let x=env.x-10.9-2.27*sway+3.12*recoil+6.46*broken-8.6*push;
    let y=env.y-17.35+1.09*sway+1.02*air+3*push-4.77*broken;
    let pitch=-.168+.055*air+.082*sway-.26*recoil+.62*broken+.37*push;
    if(wind){
      x=mix(x,env.x-3.13-run*14,wind);
      y=mix(y,env.y-18+run*10,wind);
      pitch=turn(pitch,-.62+.54*run+.025*grit,wind);
      f.turn+=.18*wind-.25*run;
    }
    const hauling=a.stage==='wind'||a.stage==='recover';
    const pull=hauling?(a.stage==='wind'?smooth(.07,.82,(t-a.at)/a.wind):1):0;
    if(pull){
      x=mix(x,env.x+2,pull);
      y=mix(y,env.y-16.5,pull);
      pitch=turn(pitch,.45,pull);
    }
    let plant=0,chipX=0,chipY=0;
    if(jam>0){
      const pry=smooth(.3,1.8,jam);
      plant=smooth(0,.18,1.8-jam)*smooth(0,.24,jam);
      pitch=turn(pitch,.64+.13*pry+.031*grit-.043*sin(t*16),plant);
    }
    const edge=rec.tpl.rig.tool.edge;
    if(plant){
      const c=cos(pitch),s=sin(pitch);
      let low=-Infinity;
      for(let i=0;i<edge.length;i+=2){
        const h=edge[i+1]*c-edge[i]*s;
        if(h>low){low=h;chipX=edge[i];chipY=-edge[i+1];}
      }
      const mark=-global.HeavySteps.sawOffset(z)/rec.root.scale.y;
      x=mix(x,mark-chipX*c+chipY*s,plant);
      y=mix(y,low,plant);
      f.impact=[mix(-38.9,chipX,plant),mix(0,chipY,plant)];
    }
    y=max(y,global.InkBinding.support(edge,-pitch));
    const v=reach(rec,f,x-env.x,y-env.y,pitch);
    // The second hand is free only while throwing the anchor.
    const u=cos(pitch),w=sin(pitch);
    const bx=env.x+v[0]-13.4*u-8.2*w;
    const by=env.y+v[1]-13.4*w+8.2*u;
    const lift=a.stage==='recover'?1-smooth(.03,.31,t-a.device.start):1;
    const hand=global.HuntDevices.palm(z);
    const targetX=-hand.reach+6.6*(1-lift),targetY=hand.rise-9.4*(1-lift);
    support(rec,f,mix(bx,targetX,pull),mix(by,targetY,pull),1,1);
    f.knuckles.rotation.z=turn(pitch-env.torso-rec.armBG.rotation.z-f.back.rotation.z,0,pull);
    f.knuckles.visible=f.backStretch<2;
    f.jaw.rotation.z+=.13*wind+.093*plant+.042*grit*wind;
  }

  function aim(rec,o,f,point){
    const z=o.actor;
    z.sawRoot=point(z.sawRoot||{},rec,o,f.tool,-18.2,-.2);
    z.sawHub=point(z.sawHub||{},rec,o,f.tool,-33.2,-.2);
    z.deviceHand=point(z.deviceHand||{},rec,o,f.back,0,-13.8);
    z.socket=point(z.socket||{},rec,o,rec.torsoG,9.3,17);
  }
  function* paint(put){
    put('head',-128,-205,263,238,head);
    put('jaw',-142,-26,163,74,jaw);
    yield;
    put('torso',-102,-183,200,237,vest);
    put('arm_weapon_1p',-57,-60,118,163,muscle);
    put('arm_back_1p',-57,-60,118,163,muscle);
    yield;
    put('bracer',-47,-39,99,130,cuff);
    put('backGlove',-47,-39,99,146,fist);
    put('fingers',-35,-28,68,59,c=>{c.scale(.74,.67);grip(c);});
    put('grip',-41,-40,87,77,grip);
    put('tool',-204,-59,244,117,machine);
    yield;
    put('thigh',-47,-40,95,124,thigh);
    put('shin',-43,-33,87,113,shin);
    put('shoe',-85,-31,131,76,shoe);
  }
  function drop(rec,o,f){f.knuckles.visible=false;}
  register('executioner',{paint,shift,attach,act,aim,drop,order:{fingers:21.3},ankle:10.45,upper:14.6,lower:15.5,backUpper:14.6,backLower:13.8,
    tip:[-38.9,0],balance:-14.8,jaw:[4.8,4.75],skid:29,
    rig:{track:'boss_cleave',thigh:{boneLen:10.27},torso:{neck:[-2.6,30.5],shF:[8.4,24],
      shB:[-6.1,22.95],hipF:[-5.3,4.8],hipB:[5.3,4.8]}}});
  global.ExecSaw={teeth};
})(window);
