// Side panels and close props are local 2D drawings. Each has the same
// sockets as the doors, signal, tyres, gauge and cargo it travels with.
(function(global){
  'use strict';
  const {pen,ink}=global.FieldArt;
  const {sin,cos,PI}=Math;
  const day='#ffe0a2',black='#16152b',rim='#f3ae67',red='#da4132';
  function wheel(c){
    const {p,e,r,s}=pen(c);
    e(40,40,39.5,39.5,black);
    e(40,40,36.5,36.5,'#3e3651');
    for(let j=0;j<14;j++){
      c.save();c.translate(40,40);c.rotate(j*PI/7);
      p('M-2 -38H6L2 -31H-6Z',ink);
      c.restore();
    }
    e(40,40,29,29,ink);e(40,40,24,24,'#7c7080');
    e(40,40,21,21,'#514c64',ink,2.8);
    e(40,40,13,13,'#263045');
    for(let j=0;j<5;j++){
      const t=PI*.4*j;
      const a=cos(t),b=sin(t);
      s(40+13*a,40+13*b,40+19*a,40+19*b,'#bfa695',4.4);
      e(40+9*a,40+9*b,2,2,'#ffe3a8');
    }
    e(40,40,6,6,'#a19393',ink,2.2);
  }
  function cruiser(c){
    const {p,r,e,l,s}=pen(c);
    // The tyres turn with the road rig at x=100 and 334. Windows align
    // with the moving highlights and the breakable patrol-car door.
    r(189,22,41,13,black,ink,3);
    p('M196 25L199 8Q210 3 220 8L224 25Z','#841e36',4);
    p('M199 20L201 9H217L219 18Z','#fb4435');
    s(204,11,212,11,'#ffd6b1',3);
    p('M6 148L12 117L22 97L80 86L122 39Q135 29 220 28L247 32L256 36L294 86L344 93L399 105L411 116L415 146L421 163L401 175H27L7 167Z','#364766',4.7);
    p('M19 115L25 101L90 88L307 91L399 106L403 119L283 110L188 110L135 105Z','#6890a6');
    p('M69 94L120 38Q130 31 219 29L252 34L266 49L298 92L246 99Z','#b9cfd0',3.2);
    p('M103 85L129 45L182 41L182 89ZM194 41L245 44L277 94L194 89Z','#292941',4.3);
    p('M120 73L134 48L169 46L139 72ZM196 45L242 48L260 76L226 67L198 71Z','#576484');
    p('M138 49L153 46L132 72L120 78ZM212 48L225 48L206 71L198 83V67Z','#b5cecf');
    l('M126 43L170 38L237 37L250 41M76 92H117',day,3);
    p('M110 95L186 98V162L153 159L146 141L135 127L115 120Z','#44567b',2.9);
    p('M190 98L281 101L282 132L272 163H188Z','#ebdac1',3);
    p('M191 134L221 143L275 126L272 162H191Z','#958795');
    p('M196 118L278 109L278 119L197 131Z','#b5acac');
    r(119,104,22,6,'#c39877',ink,2.8);r(198,105,23,6,'#796c78',ink,2.8);
    p('M256 92L254 83L270 81L277 95L269 102H252Z','#44546c',3);
    l('M21 103L78 95L102 96M303 95L383 106M190 99L227 100',day,2.5);
    p('M21 128L58 132L80 121L145 122L154 141L180 149L167 152L31 159L10 154ZM278 151L292 124L348 114L410 131L397 157Z','#21253a');
    r(19,158,381,15,'#423448',ink,3);
    r(153,161,126,6,'#768592');
    for(const x of [100,334]){
      e(x,164,46,46,black);
      c.beginPath();c.arc(x,166,44,PI,2*PI);
      c.strokeStyle='#72697c';c.lineWidth=5.5;c.stroke();
      c.beginPath();c.arc(x,166,46,PI*1.1,PI*1.56);
      c.strokeStyle='#dbb689';c.lineWidth=2.5;c.stroke();
      c.save();c.translate(x-40,130);wheel(c);c.restore();
    }
    p('M5 143L33 144L34 163L10 164Z','#88838c',3.6);
    p('M390 144L423 144L422 165L393 168Z','#736478',4);
    l('M8 148H29M395 149H420','#eadac2',3.3);
    p('M15 109L25 110L22 132L11 132Z',red,3.4);
    r(391,115,19,16,'#fb912d',ink,3.5);
    r(398,117,11,10,'#ffe2a2');
    l('M154 89L164 75L158 74L171 55M161 75L178 72','#e5d5ce',1.4);
    l('M245 159L273 139L262 152L285 133M30 130L52 112M41 129L56 124M160 141L153 136',black,2.2);
  }
  function van(c){
    const {r,p,e,l,s}=pen(c);
    // The old search party painted a paper boat over its side hatch.
    r(37,28,151,17,'#423347',ink,4);
    for(let j=0;j<3;j++){
      c.save();c.translate(43+j*47,4+(j===1?3:0));
      r(0,0,46,27,['#78413d','#707259','#bc7737'][j],ink,3);
      r(2,2,38,4,'#fac06d');r(2,19,42,6,'#351f344f');
      r(9,0,5,26,'#393344',ink,1.6);r(34,0,6,26,'#393344',ink,1.6);
      c.restore();
    }
    p('M195 40L201 25L240 23L252 39Z','#cc552c',3.5);
    l('M203 35L206 28H238L241 34','#ffcf60',6);
    p('M8 159L8 92L21 49L39 39H252L279 47L318 87L365 103L376 118L379 166L352 168H36Z','#42576a',4.5);
    p('M10 93L22 49L41 41H225V104H10Z','#687795');
    p('M37 42H221L212 51H46L26 64L24 52ZM227 43L248 42L277 49L295 67L269 57L231 55Z','#a9b3b3');
    l('M41 42H167M171 42H223M282 54L318 89L363 105',day,3);
    p('M9 129H299L369 116V154L364 164H23Z','#32374f');
    p('M228 51L273 55L308 94L228 96Z','#25223a',3.4);
    p('M233 55L271 59L293 84L268 80L257 89H234Z','#556287');
    p('M246 57L260 57L243 79H235V71ZM273 60L279 69L273 75L265 70Z','#a7bdd7');
    for(let j=0;j<4;j++)s(230,58+j*10,273+9*j,60+j*10,ink,3.6);
    r(12,97,303,29,'#893346',ink,3);
    p('M14 100H309L312 110H15Z','#ee593a');
    for(let x=16;x<75;x+=18)p('M'+x+' 123l12 -22h9l-13 22Z',day);
    l('M57 43L50 99V135M222 44L224 165M310 95L313 126M19 96V130',ink,3.2);
    r(34,105,12,24,'#ff6437',black,3.2);r(35,111,9,7,'#fff294');
    p('M62 55H207L213 64V113L201 123H69L58 110V62Z','#444b69',3.8);
    p('M63 65L77 59H203L198 66H159L140 76H70Z','#707d93');
    for(const x of [72,164]){
      r(x,66,34,12,black,ink,2.4);r(x+3,69,28,3,'#7b9aa8');
      r(x+3,83,16,6,'#766576',ink,2);
    }
    p('M102 94L130 77L126 96L146 84L157 101L128 115L113 108Z','#eee5bd',2.4);
    p('M104 95L125 102L156 100L129 113L113 107Z','#ffae53');
    l('M104 94L126 101L157 100M114 108L125 101L123 84',ink,2.5);
    p('M233 101H303L296 126L277 154L234 153Z','#596681',2.3);
    r(241,109,22,7,'#99838a',ink,3);
    r(300,78,11,22,'#47526a',ink,3.5);r(300,80,3,9,'#ccc1ac');
    p('M320 90L364 104L372 115L319 109Z','#bb8250',3.2);
    r(360,114,15,21,'#f27724',ink,3.1);r(365,117,9,12,day);
    p('M4 149L70 151L68 169L3 164Z','#616374',4);
    l('M6 153H36M168 158H217M236 155H274','#b0a19b',3);
    for(const x of [22,51,69,201,231,291,321])e(x,94,2,2,black);
    l('M68 113L93 97L79 111L96 108M169 100L178 98M260 144L286 119M275 140L282 137','#211e32',2.1);
  }
  function cases(c,bio){
    const {p,l,r,e,s}=pen(c);
    // Frontal panels. Cargo projects the other five faces during motion.
    const shade=bio?'#273149':'#6e322a',main=bio?'#517383':'#dc691f';
    const light=bio?'#bbd6cc':'#ffce52';
    r(1,1,76,64,shade,black,3);
    r(3,22,72,35,main,black,2.2);
    r(3,4,72,13,light,black,3);
    r(5,10,67,6,main);
    r(2,57,74,5,'#3a3046');
    for(const x of [7,62]){
      r(x,3,9,60,'#3d3949',black,2.4);
      r(x+1,5,3,51,'#65627a');
      r(x-2,14,13,11,'#ae946d',ink,2.4);
      r(x,16,10,2.5,day);
      e(x+4,21,1.7,1.7,black);
      r(x-2,53,13,8,'#433548',ink,2.2);
    }
    if(bio){
      r(17,20,44,35,black,ink,2);
      for(let x=22;x<59;x+=13){
        r(x,26,8,23,'#238570');
        r(x+1,33,6,14,'#86f531');
        r(x,23,8,5,'#82a6a4');
        s(x+1,31,x+1,43,'#d5ffbe',2);
        e(x+5,37,1,1,'#d6ffc4');
      }
    }else{
      r(20,24,37,31,'#5f4739',ink,2.4);
      p('M32 50V41H24V33H32V25H44V33H53V41H44V50Z',day,2);
      l('M18 13H34M43 12H59','#ffe879',2.5);
    }
  }

  function generator(c){
    const {r,p,l,s,e}=pen(c);
    for(const x of [10,85]){
      r(x,138,25,14,black,ink,3);r(x+2,145,21,3,'#56556d');
    }
    // Power coil axis (60,22) matches the simulation's corona.
    p('M41 67V15Q41 3 60 3Q76 3 77 12V67Z','#353452',3.6);
    r(44,16,30,38,'#0083be',black,3);
    p('M49 18H66L57 28H69L51 52L55 36H48Z','#49f9f7');
    l('M42 23L76 31M43 39L77 46',ink,7);
    l('M42 21L76 29M43 37L77 44','#ff9450',3.2);
    s(47,12,65,9,'#d1c8bb',3.2);
    r(38,54,43,12,'#726879',black,3);
    p('M107 97V65L113 56L118 55L118 63L114 66V97Z','#726579',3);
    p('M7 127L11 78L30 64H92L109 83V136H8Z','#595875',3.6);
    p('M12 79L32 65H90L100 78H29L21 104L11 109Z','#9d9fb0');
    r(22,77,77,47,'#c96a29',black,3);
    p('M27 80H91L86 89H38L32 108H27Z','#ffaf36');
    p('M26 105L89 93L96 96V122H25Z','#8a4335');
    e(47,99,15,15,black);e(47,99,10.7,11,'#ffefa4');
    p('M47 99L50 98L40 89Z',red);e(47,99,2.6,2.6,black);
    for(let j=0;j<3;j++)r(68,89+j*8,21,5,ink);
    r(2,120,116,21,'#393046',black,3.5);
    for(let x=6;x<99;x+=22)p('M'+x+' 138l12 -15h11l-12 15Z','#ffc23a');
    for(const x of [15,104])e(x,86,2.4,2.4,ink);
    l('M35 67L71 67M5 123H25',day,2.8);
  }

  function radio(c){
    const {r,p,l,s,e}=pen(c);
    s(23,39,11,3,black,4.8);s(21,32,11,3,'#ada9b9',1.6);
    e(11,4,3.4,3.4,red,ink,1.7);
    p('M23 39L25 22L58 22L63 34H56L53 28H31L29 36Z','#aa7659',2.5);
    p('M4 43L13 33L69 33L74 39V75L67 81H9L5 76Z','#784039',3.2);
    p('M7 43L14 35L67 35L57 42Z','#f89040');
    r(10,43,58,33,'#49415c',ink,2.6);
    r(15,50,26,21,'#27273a',ink,1.7);
    for(let i=0;i<4;i++)s(18,53+5*i,38,52+5*i,'#9d684e',2);
    r(33,39,26,10,'#1ca482',ink,2.4);r(37,41,17,4,'#87ffbc');
    e(56,62,10.6,10.6,black);e(56,62,7.1,7.1,'#b99c83');
    l('M60 56L56 62',ink,2.5);l('M13 37H25M62 36H68',day,2.8);
  }
  function pot(c){
    const {p,e,l}=pen(c);
    p('M2 38L11 5Q36 -2 62 10L65 33L97 40L95 46L65 39L62 47Z','#797a99',3);
    p('M6 32L13 8Q34 2 44 7L34 31Z','#c5cbe2');
    l('M16 25L22 8L37 8M55 12L56 25',day,3);
    e(33,39,31,8,ink,2.6);e(32,39,25,5,'#403351');
    e(90,42,2,1,black);
  }
  function canopy(c){
    const {p,l,e}=pen(c);
    for(const x of [9,42,85,126])l('M68 153L'+x+' 61',black,2);
    p('M2 66Q7 9 69 6Q123 5 134 66Q123 62 107 70Q78 87 66 70Q43 83 21 70L3 70Z','#793029',3.5);
    p('M2 66Q9 9 70 6Q120 5 134 66Q120 56 108 59Q87 54 67 60Q45 54 20 60Z','#f96928',3.6);
    p('M20 60Q21 24 65 6Q37 22 43 56ZM92 56Q94 18 70 6Q109 20 110 59Z','#ffdb85',2.6);
    l('M14 41Q23 20 46 15M55 16Q68 10 77 15','#ffe190',3);
    e(68,152,6,6,'#4f4c62',ink,2.5);
  }
  // The cylindrical face is unrolled once for PressureVessel. The dark
  // bottom band and straps follow its existing perspective and valve.
  function tank(c){
    const {p,e,r,l,s}=pen(c);
    r(4,4,200,272,'#702639',ink,4);
    r(5,39,198,138,'#cc3d29');
    r(5,52,198,55,'#ec5024');
    r(6,69,196,13,'#ff9f34');
    r(3,204,202,45,'#38243a');
    r(76,3,57,274,'#ffc23c',ink,4);
    for(let y=14;y<265;y+=65)p('M78 '+y+'l53 -39v33l-53 39Z',ink);
    for(const x of [19,166]){
      r(x,1,14,278,'#553349',ink,3);
      r(x+2,54,5,67,rim);
      r(x+9,81,4,75,black);
      for(const y of [112,152,188])e(x+7,y,3,3,day,black,2);
    }
    l('M43 96L59 82L53 109L71 89M181 193L198 181','#642537',3.5);
    s(36,73,66,73,day,4);s(139,73,158,73,day,4);
  }
  const sprites={
    prop_alarm_car:[428,210,cruiser,1.5],
    prop_convoy_van_body:[420,205,van,1.5],
    prop_convoy_wheel:[80,80,wheel,2.5],
    prop_crate:[78,66,c=>cases(c,false),2],
    prop_bio_case:[78,66,c=>cases(c,true),2],
    prop_generator:[120,154,generator,2],
    prop_parachute:[136,161,canopy,1.5],
    prop_field_radio:[78,84,radio,2],
    prop_pot:[100,50,pot,2],
    prop_fuel_tank:[208,280,tank,1]
  };
  const has=id=>!!sprites[id]&&global.ArtRemaster?.isActive();
  function paint(id){
    const [w,h,draw,scale]=sprites[id];
    const out=document.createElement('canvas');
    out.width=Math.ceil(w*scale);out.height=Math.ceil(h*scale);
    const c=out.getContext('2d');
    c.scale(scale,scale);
    draw(c);
    out.fieldProp=id;
    return out;
  }
  global.RoadGoods={paint,has};
})(window);
