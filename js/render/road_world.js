// A 2D ribbon at the characters' walking line. Camera offset is applied
// once per layer. Paint is cached by district, shared across the two
// halves of a checkpoint, and never sampled back from a GPU canvas.
(function(global){
  'use strict';
  const {pen,layer,tile,seed,ink,brass,light}=global.FieldArt;
  const palettes={
    pier:['#4a4566','#363657','#242745','#8e6269','#ffa954'],
    docks:['#5c5268','#454762','#2c304f','#987076','#ffbf67'],
    suburbs:['#545777','#444968','#2c3251','#9a8189','#ffb253'],
    overpass:['#575773','#494964','#292e4a','#c08878','#ffc05d'],
    downtown:['#48606c','#3c5264','#223a4e','#788990','#d8e78a'],
    highway:['#526672','#405162','#273550','#8f9591','#ffc764'],
    factory:['#6d4c61','#4c405a','#32253e','#ba7160','#ff964e'],
    industrial:['#43667b','#33516a','#213750','#7db1ae','#4ff8c9'],
    slaughter:['#704e62','#503e5a','#372744','#bb7267','#ff7160'],
    subway:['#4f5674','#414864','#292945','#777991','#54dddb'],
    quarantine:['#655270','#514763','#332e4e','#967286','#ff7a56'],
    reactor:['#615273','#413e5b','#262744','#a4708d','#ff6248'],
    train:['#5f6279','#43455c','#303049','#9a828b','#ffd067']
  };
  // Lay the joints out in the perspective of the distant edge. The irons
  // repeat with the ground, while the path of light slides across them.
  function quay(c,w,h){
    const {p,r,l,e,g}=pen(c);
    c.scale(w/2200,h/259);
    r(0,10,2200,249,'#11172e');
    // Each run of boards reflects a slightly different slice of sky.
    // These are static washes inside the cached pier tile.
    r(0,10,2200,174,g(0,10,0,180,'#353d63','#363d62','#373b60','#31385e'));
    r(0,36,2200,28,g(0,36,0,64,'#3f4166','#383e62','#353d61','#34395f'));
    r(0,71,2200,36,g(0,71,0,107,'#3b3e63','#393e61','#353c60','#33395f'));
    r(0,114,2200,35,g(0,114,0,149,'#2d345a','#343b60','#343a60','#333b60'));
    r(0,156,2200,24,g(0,156,0,180,'#383b62','#34385c','#31375e','#2f3457'));
    r(0,9,2200,5,g(0,0,2200,0,'#a46252','#d68450','#87605e','#ae6054','#f39a50','#ac654b','#985262','#a46252'));
    r(0,13,2200,1.1,'#e5814e8a');
    const lip=g(0,180,0,199,'#191e3c','#292545','#312e50');
    r(0,180,2200,18,lip);
    r(0,183,2200,8,g(0,0,2200,0,'#ae6054','#c9694d','#8d525a','#ad6158','#da7049','#9b5854','#b96958','#985750','#ae6054'));
    r(0,183,2200,1.65,'#e08051ac');
    r(0,193,2200,3.8,'#2c2e54');
    for(const [y,b]of [[30,6],[64,7],[107,7],[149,7],[180,4]]){
      r(0,y,2200,b,g(0,y,0,y+b,'#1b203d','#171b35','#141936'));
      r(0,y+b,2200,1.45,b>=6?'#454269':'#524568');
    }
    const orange=g(0,0,0,10,'#ffc554','#ff9b35','#d95a2e');
    const bolt=g(0,207,0,225,'#ba6958','#323252','#272a47');
    function bracket(x,d){
      c.save();c.translate(x,0);c.scale(d,1);
      const steel='#0b1026';
      p('M2 255L2 187L22 160Q24 157 28 157H86Q94 158 93 164L81 190L78 258Z',steel,4,steel);
      p('M4 191L24 161H87L71 191Z','#6e5169');
      p('M4 188L22 161L28 159H84L82 166L27 166L9 190Z','#ff9e44');
      p('M5 190L70 190Q74 190 73 195L72 258H5Z','#1e2242');
      p('M73 190L92 163L88 207L77 245L74 253Z','#161932');
      p('M5 190L24 162L27 161L8 195L8 239L5 228Z','#87526a');
      p('M4 192L8 187L14 198L14 250L5 251Z','#171a36');
      p('M70 190L87 164L75 190L71 225Z','#292846');
      l('M7 189L70 190L87 164','#18162f',1.8);
      e(30,214,5.2,3.8,'#181a34');
      c.restore();
    }
    for(const a of [-695,1505]){
      c.save();c.translate(a,0);
      // The sky-facing planes are lighter. Hairline seams and contrails
      // run along the grain and do not break up the contact silhouettes.
      p('M147 148L208 114L223 114L154 148ZM-424 63L-360 38L-351 38L-414 63ZM1842 108L1809 72H1822L1854 108Z','#171e3c');
      p('M163 48L323 53L250 55L303 56L118 54L164 52L67 51ZM10 24L193 25L224 27L155 26ZM430 166L586 162L680 167L653 169L726 174L571 172ZM1351 88L1511 83L1472 87L1623 93L1314 95ZM822 47L1009 42L957 48L1108 49L1105 55L982 55Z','#252b4c54');
      p('M48 128L127 127L222 119L358 120L178 123L116 132ZM368 95L506 92L640 98L543 98ZM1294 23L1412 19L1504 23L1465 24L1443 27L1348 24Z','#53436168');
      for(const [x,b] of [[48,95],[267,89],[482,81],[731,74],[949,90],[1179,68],[1384,95],[1595,85],[1821,82],[2040,99]]){
        c.save();c.translate(x-2,2);c.scale((b+4)/96,1);
        p('M-3 13L16 2L83 1L94 7L70 17H1Z','#212241');
        p('M1 8L17 1H88L75 9Z',orange);
        p('M7 6L19 1H87L82 3L24 4Z','#ffd15d');
        p('M0 9L72 9L70 14L-4 14Z','#322c50');
        c.restore();
      }
      p('M123 39Q319 34 473 40L352 42L341 43L377 44L141 42ZM169 69L320 69L463 73L231 74ZM222 94L352 86L492 91L489 94L285 96ZM250 142L357 139L462 137L554 142L411 144L317 143L255 146ZM2 160L151 158L123 161L311 161L287 166L92 164Z','#ac696524');
      p('M136 84L195 83L178 84L253 85L216 87L169 87ZM198 27L342 23L397 25L311 25L263 27ZM244 137Q409 130 525 133L449 136L287 135Z','#5639522d');
      p('M103 122L164 117L211 118L172 120L187 120L121 124ZM236 52L279 49L336 52L373 54L238 56L181 56ZM1301 144L1622 135L1711 137L1523 141L1590 143L1357 148Z','#191e3d43');
      for(const x of [734,1931]){
        c.save();c.translate(x,51);
        p('M-91 1H-39L41 40L-32 75L-76 75L-12 40Z','#ba784891');
        p('M-2 0L42 1L152 41L63 77L31 77L101 41Z','#cf874df0');
        p('M-2 1H39L104 24L86 24Z','#efa0557d');
        c.restore();
      }
      p('M420 194L433 184L441 184L424 197ZM1106 185H1116L1130 196H1124Z','#161834');
      for(const x of [77,757,1793]){
        const u=x===757?-1:1;
        c.save();c.translate(x,0);c.scale(u,1);
        p('M1 238L82 204H196L113 238Z','#71412f');
        p('M3 238L82 204H143L115 209L47 233Z','#a45a373a');
        c.restore();
      }
      for(const x of [21,389,828,1164,1524,1904,2170]){
        e(x,220,19.5,9.5,'#090e22');e(x,218,16,6.4,bolt);
        p('M'+(x-12)+' 216q8 -5 25 0l-14 -1Z','#a36156');
      }
      bracket(464,1);bracket(1302,-1);bracket(1945,1);
      c.restore();
    }
  }
  function sunPath(c,w,h){
    const {p,g}=pen(c);
    // Each plank reflects a different length of the orange sky. Keep
    // dark seams between them even as the pool of light travels.
    const soft=g(47,0,782,0,'#ff815000','#c57b502b','#bc725d9e','#bd73559c','#c17a4c67','#df775000');
    const deep=g(81,0,751,0,'#bf6e4000','#c27c5453','#b76c5796','#b66e555e','#bf6e4000');
    const glow=g(103,0,686,0,'#f5824000','#e08a5b78','#f3904f93','#ff904c28','#f3824100');
    p('M2 5L166 3L245 4L278 2L403 6L622 4L722 9L568 10L477 12L646 16L519 21L304 19L340 16L142 19L82 16L221 9L90 10L0 8Z',deep);
    p('M3 32L112 27L206 28L280 26L525 27L510 30L687 27L742 29L673 33L752 33L694 36L786 41L693 44L610 43L691 50L613 53L404 52L505 55L211 54L109 55L183 51L154 48L249 44L137 38L175 37Z',soft);
    p('M40 53L160 50L279 52L377 51L526 55L626 48L754 47L768 54L705 56L361 55L302 54L189 56L52 55Z',deep);
    p('M154 33L235 32L324 36L272 40L125 36ZM244 51L366 51L390 54L285 53ZM331 30L422 28L523 30L391 31Z',glow);
    p('M98 64L328 62L704 62L781 67L692 69L752 73L645 77L720 79L652 83L755 88L648 90L622 86L530 92L574 96L374 97L302 92L339 89L247 93L123 94L201 88L121 85L264 81L112 70L222 68Z',soft);
    p('M49 73L224 69L219 73L482 78L328 80L214 82L140 79L193 77L105 77ZM203 95L351 93L405 96L265 97Z',deep);
    p('M153 63L375 63L404 64L383 66L314 67L232 65L113 66ZM101 84L189 80L264 84L239 86Z',glow);
    p('M94 111L327 105L681 106L586 110L653 113L629 117L738 121L676 125L722 131L619 134L704 137L402 140L277 139L151 134L225 131L93 127L304 124L172 120L247 114Z',deep);
    p('M86 29L283 26L465 28L440 32L301 32L338 35L218 32L64 32ZM91 66L407 62L649 66L461 70L379 70L408 68L260 67L172 68ZM171 86Q236 81 386 88L538 82L611 88L417 92L351 90L268 91Z',g(67,0,572,0,'#db6f3300','#e9884b36','#bf6d3e28','#e38d5300'));
    p('M148 41L229 40L292 43L209 48L172 44ZM401 94L507 92L641 94L452 96ZM101 70L339 68L250 72L182 72Z','#31294025');
    p('M260 62L548 62L483 65L311 65ZM184 27L478 27L518 29L357 29Z','#ff924752');
  }

  // On tall displays the camera sees the shaded water beneath the apron.
  // Cache the joists and reflected pilings together as a single repeat.
  function underside(c,w,h){
    const {p,r,e,g}=pen(c);
    r(0,0,w,h,g(0,0,0,h,'#10142a','#122743','#142840','#112139','#0c1a31'));
    const deep=g(0,108,0,251,'#070e2299','#10192f66','#08132700');
    const shine=g(0,125,0,240,'#3c5a7644','#43668122','#38496400');
    r(0,83,w,50,g(0,82,0,134,'#24445e','#173452','#182f4b'));
    for(let i=0;i<3;i++){
      c.save();c.translate(i*204,0);
      p('M0 114Q37 107 93 112L76 117L137 116L200 122L164 123L0 116ZM27 144L97 139L188 146L132 150L42 149L65 147ZM4 185L80 178L142 185L187 184L145 191L24 190Z',shine);
      p('M7 111L51 116L49 122L56 129L33 140L53 142L38 148L59 159L44 160L48 172L26 192L50 197L33 205L7 193L14 183L10 172L19 163L5 159L15 153L3 141L18 136L9 130Z',deep);
      p('M7 6H49L47 109L19 114L6 108Z','#0a1024',3,'#060d20');
      p('M8 16L20 21L17 106L9 104Z','#25304b');
      p('M11 49L16 43L13 95Z M35 13L42 14L39 84Z','#462b41');
      p('M23 81L111 11L139 11L26 96Z M128 12H154L201 65V83Z','#161c37',3,'#070c20');
      p('M24 80L109 12H118L26 83Z','#392843');
      r(1,54,51,13,'#12182c','#070b20',2);
      r(2,54,18,3,'#654050');
      e(13,60,3,3,'#070d1d');e(41,60,3,3,'#070d1d');
      p('M4 110L18 108L56 113L34 114L46 118L16 116Z M3 132L26 130L44 132L16 134Z','#38506991');
      p('M11 115L20 114L27 116L12 117Z M15 123L32 121L25 124Z','#ca714a5a');
      c.restore();
    }
    r(0,6,w,13,'#0a0f26');
    r(0,20,w,8,'#202744');
    r(0,24,w,1.3,'#694054');
    r(0,0,w,65,g(0,0,0,65,'#091022f0','#0b0e2540','#161c3000'));
    r(0,h-50,w,50,g(0,h-50,0,h,'#0c1a3100','#0c1a31'));
  }
  function wood(c,w,key,col){
    const {r,v,e,s}=pen(c);
    const [main,face,deep,trim,sun]=col;
    const random=seed(471);
    const board=25;
    r(0,0,w,124,deep);
    for(let i=0;i<4;i++){
      const y=3+i*board;
      r(0,y,w,board-2,i===0?deep:i%2?face:main);
      r(0,y,w,2,i===0?trim:'#7a6878');
      for(let j=0;j<4;j++){
        const x=17+(i*141+481*j)%1833,u=y+board-2;
        const b=62+random()*54;
        v([x,y,x+12,y,x-5,u,x-16,u],deep);
        s(x+1,y,x-14,u,ink,1.9);
        v([x+44,y+2,x+64+b,y+2,x+45+b*.54,y+4,x+49+b*.37,y+7],trim);
        v([x+107,u-6,x+156+b,u-3,x+238,u,x+104,u,x+70,u-2,x+174,u-3],deep);
        s(x+132,y+10,x+105+b,y+10,'#2c284657',1);
        e(x+22,y+6,3,1.4,ink);e(x+22,y+5,2.7,.8,'#92849b');
      }
    }
    r(0,0,w,3,'#201e37');
    for(let x=14;x<w-30;x+=120){
      v([x,3,x+5,0,x+60,0,x+65,3,x+64,7,x-2,7],ink);
      v([x,2,x+5,0,x+59,0,x+57,3,x,4],sun);
      r(x,4,58,1,'#b06149');
    }
    // Painted direction arrows follow the deck instead of the HUD.
    for(let x=364;x<w;x+=640){
      const y=board*2+4;
      for(let j=0;j<2;j++){
        const a=x+j*55;
        v([a,y-16,a+24,y-16,a+59,y,a+24,y+17,a,y+17,a+34,y],j?'#dc8750ad':'#a86957ad');
      }
    }
    const y=board*4+3;
    r(0,y,w,93,'#191a32');r(0,y,w,4,trim);r(0,y,w,1,sun);
    for(let x=0;x<w;x+=240){
      v([x+44,y+9,x+129,y+9,x+95,y+31,x+13,y+31],'#8b4f46');
      v([x+17,y+29,x+56,y+11,x+128,y+9,x+76,y+20],'#c66d3d');
      r(x+171,y-5,46,87,ink);
      r(x+176,y-2,36,81,face);r(x+176,y-2,36,6,main);r(x+178,y-2,34,2,trim);
      e(x+192,y+13,5,4,ink);e(x+192,y+12,4,3,trim);
      e(x+148,y+21,10,5,'#0e1227');e(x+149,y+19,8,2,main);
    }
  }
  function street(c,w,key,col){
    const {r,v,e,s}=pen(c);
    const [top,road,shadow,trim,shine]=col,random=seed(296);
    const earth=key==='downtown',army=key==='highway';
    r(0,0,w,123,road);
    r(0,2,w,13,shadow);r(0,17,w,5,top);
    // Asphalt repairs are overlaid on broad colour planes. Large chips
    // survive phone scale without any noise or gradients.
    for(let j=0;j<12;j++){
      const x=Math.floor(random()*(w-265)),y=19+Math.floor(random()*78);
      const d=19+random()*87;
      v([x,y,x+d*.38,y-4,x+d*.72,y-2,x+d,y-7,x+d*2,y-2,x+d*1.6,y+1,x+d*1.75,y+4,x+d,y+2,x+d*.76,y+5,x-8,y+3],j%4?top:shadow);
      v([x,y+3,x+d*.76,y+5,x+15,y+5,x-16,y+11],shadow);
      if(!earth)v([x+d,y-3,x+2*d,y-2,x+1.6*d,y-1],trim);
    }
    r(0,0,w,4,'#1e2139');r(0,4,w,3,trim);
    for(let x=0;x<w;x+=320){
      if(!earth){
        v([x+18,24,x+29,20,x+151,20,x+154,23,x+120,23,x+131,24],army?shine:'#baa697');
        s(x+138,24,x+169,24,trim,1.7);
      }
      if(army){
        for(let j=0;j<5;j++){
          const a=x+52+j*38;
          v([a,79,a+17,79,a+46,92,a+26,92],j%2?'#293147':'#e8a64d');
        }
      }else if(earth){
        for(let j=0;j<6;j++){
          const k=x+37+j*43;
          v([k,17,k-6,9,k+1,13,k+9,4,k+6,13,k+21,13,k+11,16],j%3?'#344d5c':'#588276');
          e(k,105,19,4,shadow);e(k-8,103,7,3,'#779586');
        }
      }
      if(x%960===0&&!earth){
        e(x+172,75,59,15,shadow);e(x+172,71,55,14,ink);
        e(x+172,71,51,12,trim);e(x+172,70,48,11,road);
        for(let t=-1;t<=1;t++)s(x+137,70+t*4,x+206,70+t*4,ink,1.8);
      }
    }
    // Back lip, bevel and fascia. Repetition matches the impulse field.
    for(let x=0;x<w;x+=160){
      const n=x/160;
      r(x,104,161,22,ink);r(x+2,105,156,15,top);r(x+3,105,154,3,trim);
      if(n%4===0){
        r(x+12,108,136,10,shadow);
        for(let q=0;q<12;q++)s(x+22+10*q,109,x+18+10*q,116,ink,4);
      }else{
        v([x+6,110,x+87,109,x+113,114,x+130,115,x+54,114],trim);
        v([x+87,105,x+102,105,x+87,112,x+75,113],shadow);
        if(n%3===0)r(x+23,118,48,3,shine);
      }
      r(x,126,161,12,shadow);
    }
  }
  function metal(c,w,key,col){
    const train=key==='train',width=train?187:240;
    const {r,v,e,s}=pen(c);
    const [main,face,deep,trim,sun]=col;
    const edge=train?44:107;
    for(let x=0;x<w;x+=width){
      const k=x/width;
      r(x,0,width,152,ink);
      r(x+1,3,width-4,edge-5,face);
      r(x+1,5,width-4,4,deep);r(x+1,9,width-4,2,trim);
      const n=train?2:4;
      for(let j=0;j<n;j++){
        const y=13+(edge-12)*j/n;
        const h=(edge-12)/n;
        r(x+6,y,width-14,h-3,main);
        v([x+7,y+1,x+width-9,y+1,x+width-34,y+6,x+width-81,y+4,x+21,y+6],trim);
        v([x+7,y+2,x+19,y+6,x+128,y+5,x+width-9,y+2,x+width-8,y+h-2,x+5,y+h-2],face);
        r(x+6,y+h-2,width-11,1.8,deep);
        if(k%3===0&&j===n-1){
          r(x+53,y+4,width-100,h-6,deep);
          for(let i=0;i<width-118;i+=12)s(x+66+i,y+6,x+60+i,y+h-4,ink,4);
        }
      }
      r(x+1,2,width-4,2,trim);
      for(let j=0;j<4;j++){
        const u=x+17+13*j;
        v([u,2,u+9,2,u+4,7,u-4,7],sun);
      }
      for(const u of [x+12,x+width-12]){
        e(u,edge-8,5,2.4,ink);e(u,edge-9,3,1,trim);
      }
      r(x,edge+1,width,3,trim);r(x+4,edge+7,width-8,8,deep);
      r(x+13,edge+8,45,2,sun);r(x+62,edge+8,13,2,sun);
      if(!train){
        r(x+18,edge+22,width-36,5,face);
        r(x+23,edge+22,width-46,2,trim);
      }
    }
  }
  const surfaces={};
  function style(e,train){
    const key=train?'train':e.shore?'pier':e.biomeKey;
    let m=surfaces[key];
    if(!m){
      if(key==='pier')return surfaces[key]={key,w:1070,h:126,top:44,ratio:2,paint:quay};
      const draw=key==='docks'?wood:
        ['highway','overpass','suburbs','downtown'].includes(key)?street:metal;
      const palette=palettes[key]||palettes.suburbs;
      m=surfaces[key]={key,w:train?1496:1920,h:train?65:155,top:train?29:49,
        paint:(c,w)=>draw(c,w,key,palette)};
    }
    return m;
  }
  function prepare(e,bg,train){
    const m=style(e,train);
    const k=m.ratio||1;
    return layer('walk-'+m.key,m.w*k,m.h*k,m.paint);
  }
  let passes=0;
  function draw(c,e,w,h,bg,train){
    const m=style(e,train),surface=prepare(e,bg,train);
    const loose=global.RoadScatter.prepare(e,m);
    const y=e.groundY-m.top;
    c.save();c.translate(e.cameraX,0);
    if(!train&&h+14>y+m.h){
      c.fillStyle='#16172c';c.fillRect(-18,y+m.h-13,w+36,h-y-m.h+30);
    }
    if(m.key==='pier'&&h>y+m.h-5){
      const base=y+m.h-5;
      const under=layer('quay-beams',612,276,underside);
      if(h>base+275){
        c.fillStyle='#0c1a31';c.fillRect(-18,base+274,w+36,h-base-268);
      }
      tile(c,under,-e.cameraX,base,612,276,w);
    }
    tile(c,surface,-e.cameraX,y,m.w,m.h,w);
    if(m.key==='pier'){
      const sun=e.shore?.waterSun??w*.42;
      c.drawImage(layer('walk-light',832,186,sunPath),sun-203,y+4,405,90.5);
    }
    if(train&&(e.trainBrakeState==='warn'||e.trainBrakeState==='brake')){
      c.fillStyle=e.trainBrakeState==='warn'?'#ff9b35':'#ff4333';
      c.globalAlpha=e.trainBrakeState==='brake'?1:.68+.3*Math.sin(e.time*15);
      c.fillRect(-18,y+47,w+36,3);
    }
    c.restore();
    global.RoadScatter.draw(c,e,m,loose,false);
    passes++;
  }
  global.RoadWorld={draw,prepare,get passes(){return passes;},triangles:0};
})(window);
