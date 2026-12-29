// Cutaway rooms under the city. Broad light shapes and architecture bake
// into the district's two moving planes. Only loose objects and reactions
// to the actual state of the fight draw on top at frame time.
(function(global){
  'use strict';
  const A=global.DrawnDistrict;
  const {register,pen,seed,layer,sign,haze,shadow,halo,edge,cream,brass}=A;
  const {sin,cos,PI,max,min}=Math;
  const deep='#252444',mint='#99ffe4';
  const spin=n=>n-Math.floor(n);
  function wall(c,...cols){
    const {r,g}=pen(c);
    r(0,0,1280,520,g(0,0,0,520,...cols));
  }
  function sill(c,col,lip,n=10){
    const {r,s}=pen(c);
    r(0,476,1280,44,col);r(0,475,1280,8,deep);r(0,483,1280,4,lip);
    for(let i=0;i<n;i++){
      const x=1280*(i+.33)/n;
      s(x,490,x-9,518,deep,3);
    }
    r(0,511,1280,12,edge);r(0,513,1280,3,lip);
  }
  function pipe(c,d,col,lip,t=24,line=deep){
    const {l}=pen(c);
    l(d,line,t+6);l(d,col,t);
    c.save();c.translate(-t*.16,-t*.23);l(d,lip,t*.23);c.restore();
  }
  function beam(c,x,y,w,fill=cream,anchor=0){
    c.save();c.translate(x,y);
    const {s,v,r,g}=pen(c);
    for(const a of [-w*.31,w*.31])s(a,anchor-y,a,-10,deep,3);
    v([-w*.52,0,-w*.44,-16,w*.44,-16,w*.52,0],'#555473',deep,3);
    r(-w*.5,-4,w,6,fill,deep,2);r(-w*.44,-4,w*.88,4,'#fff6cf');
    v([-w*.5,2,w*.5,2,w,260,-w,260],g(0,2,0,244,fill+'55',fill+'00'));
    halo(c,0,1,w*.86,fill,.4,36);
    c.restore();
  }
  function warning(c,x,y,size,fill=brass){
    const {p}=pen(c);
    c.save();c.translate(x,y);c.scale(size/24,size/24);
    p('M-25 16L0 -23L25 16Z',fill,3,deep);
    p('M-5 -2L0 -12H7L1 -3H9L-4 12L0 2H-7Z',edge);
    c.restore();
  }
  // The flooded laboratory has a glass corridor behind the sample line.
  function labFar(c){
    const {r,g,l,e,v,s}=pen(c);
    wall(c,'#222748','#267581','#60c8bc','#22677c');
    for(let i=0;i<8;i++){
      const x=i*160;
      r(x,84,144,370,'#327385','#314062',4);
      r(x+7,93,131,268,g(0,90,0,388,'#3c7393','#60e4ce','#66bcbe'));
      r(x+7,336,132,27,'#69dfca');r(x+32,95,20,265,'#57c6bc');
      v([x+70,94,x+127,94,x+7,295,x+7,207],'#92f3d54a');
      r(x+5,219,134,6,'#408ca3');r(x+7,287,130,6,'#3e8293');
      if(i%3===0)shadow(c,x+81,364,31,93,'#257c88',-1,i%2);
      r(x+24,373,104,11,'#406484');
      for(let j=0;j<3;j++)r(x+31+j*19,375,12,5,j%2?'#ffb680':'#43f3b7');
      r(x-17,58,26,413,'#365675');
    }
    l('M0 11H1280M0 44H1280M0 65H1280','#304262',12);
    r(0,412,1280,114,'#285574');r(0,424,1280,6,'#40abaf');
    for(const x of [115,470,911]){
      const y=x===470?48:79;
      s(x,0,x,y,'#2b4662',4);e(x,y,31,9,'#94eeda');
    }
  }
  function vessel(c,x,y,k,broken,reverse=1){
    const {r,e,p,l,v,g,s}=pen(c);
    c.save();c.translate(x,y);c.scale(k*reverse,k);
    pipe(c,'M-27 -354V-408Q-27 -428 -52 -428H-104V-599','#456283','#85aac6',21);
    pipe(c,'M51 -349V-451Q51 -464 80 -464H104V-602','#4d7193','#89bfd0',15);
    r(-96,-334,192,319,g(-88,0,88,0,'#2e7180','#72e9b5','#59d9b6','#259599'),edge,5);
    r(-86,-310,174,279,broken?'#17465ac0':g(0,-307,0,-34,'#1b748c','#229e98','#81eab3'));
    e(0,-303,91,16,broken?'#325170':'#62ffd2');
    e(0,-299,76,8,broken?'#365b78':'#95ffe0');
    if(!broken){
      p('M-57 -21Q-51 -90 -30 -134L-25 -172Q-40 -174 -43 -195L-48 -236L-27 -247L-24 -258L7 -252L24 -239L32 -249L28 -219L16 -192L24 -170L49 -156L61 -90L54 -52L21 -37L11 -18Z','#24747b',3,'#28606b');
      p('M-42 -196L-28 -191L-20 -211L-4 -189L-8 -173L-24 -170L-38 -177Z','#246576');
      p('M-21 -156L-1 -169L15 -139L24 -127L45 -118L55 -144L66 -146L69 -116L53 -96L20 -102L8 -42L-24 -27L-36 -90Z','#276271');
      l('M-28 -151L-6 -137L29 -145L28 -172L14 -174M-32 -132L-13 -121L3 -122','#50b296',5);
      p('M-43 -221L-24 -212L-34 -206L-42 -210Z','#e7f898');
      l('M-93 -28Q-33 -23 -23 -79T-10 -119M-21 -213Q33 -226 56 -254T78 -308','#225268',6);
      e(-12,-123,15,12,'#275e6d');e(-13,-126,10,7,'#68e6b2');
    }else{
      p('M-93 -280L-14 -225L17 -169L83 -264L90 -316L-93 -316Z','#64afa877');
      p('M-96 -47L-72 -104L-56 -41L6 -136L22 -72L79 -137L95 -145L94 -19H-95Z','#66dfbbac',2,mint);
      l('M-91 -119L-28 -183L-71 -217L-22 -207L-10 -256M-28 -183L28 -183L61 -202L78 -201M-32 -181L-15 -137L4 -135',mint,2.4);
    }
    p('M-91 -289L-70 -286L-68 -52L-88 -77Z','#94ffe296');
    p('M9 -303L86 -304L87 -277L-87 -139V-218ZM62 -179L87 -203V-132L-13 -53H-73Z','#c6ffed35');
    for(const a of [-334,-31]){
      r(-106,a,212,37,'#395374',edge,4);r(-103,a+1,206,7,'#7096a9');
      r(-64,a+14,113,8,'#24365b');r(-49,a+15,82,5,broken?'#ff7b5b':mint);
      r(73,a+9,13,22,'#202d4e');r(-94,a+9,14,22,'#243152');
    }
    r(-104,-356,201,22,'#416381',deep,4);
    r(-100,-355,56,4,'#9bccc6');r(-83,-334,16,39,'#9aabb7',deep,2);
    r(-108,5,216,18,'#2b385e',deep,3);
    c.restore();
  }
  function tanks(c){
    const {r,p,s,l,e}=pen(c);
    r(0,0,1280,77,'#242444');
    pipe(c,'M-30 47H1310','#445374','#767fac',19);
    l('M0 61Q161 226 338 47Q421 91 487 70Q762 193 1014 49Q1144 112 1280 61',deep,6);
    r(0,410,1280,97,'#344360');
    for(let i=0;i<16;i++){
      const x=i*80;
      r(x+4,414,71,53,'#42657f',deep,3);r(x+4,414,69,6,'#58a1a1');
    }
    vessel(c,426,454,1.03,false);
    vessel(c,866,454,.86,true,-1);
    vessel(c,1088,454,.83,false,-1);
    r(70,296,197,173,'#4e738f',deep,4);r(73,315,190,144,'#394e6d');
    r(86,322,162,94,'#263453',deep,4);
    l('M92 379H123L128 368L135 396L144 350L152 380H164L175 373L189 380H236',mint,3);
    r(115,436,74,7,'#74f3c9');r(201,436,16,8,'#ff815a');
    s(148,274,148,291,deep,17);e(148,268,16,9,brass);
    r(576,332,152,145,'#5e8294',deep,4);
    r(588,344,128,119,'#46617c',deep,2);
    for(let j=0;j<3;j++)r(599,357+j*7,100,4,deep);
    warning(c,648,419,25);
    for(const [x,y] of [[203,216],[627,130],[1128,216]])beam(c,x,y,98);
    sill(c,'#385771','#6abaa8');
    haze(c,'#5e9dae',.52,336);
  }
  function specimen(c,a,i){
    const {e,s}=pen(c);
    const {time,hit,shot,still}=a;
    const kick=still?0:max(0,1-shot*2.7)+max(0,1-hit*.72);
    for(const x of [426,1088]){
      const k=x===426?1:.8;
      halo(c,x,370,135,'#2cffae',.22+.07*sin(time*1.7+x)+kick*.14,159);
      for(let j=0;j<9;j++){
        const phase=spin(time*(.14+.045*(j%4))+j*.367+i*.25);
        const y=427-253*phase*k;
        const u=x+(57*sin(j*4+x)+cos(time*2.1+j)*(3+kick*9))*k;
        const rad=1.6+j%4;
        e(u,y,rad,rad,'#c4ffe27f');
        s(u-rad*.69,y-1,u,y-rad*.8,'#b3ffde',1.33);
      }
    }
    if(kick>.1)halo(c,148,268,84,'#ff6132',kick*.48);
  }
  register('industrial',{speed:.34,top:'#222748',far:labFar,wall:tanks,live:specimen});

  // A through station: vaulted roofs, two tracks, a clock and the old
  // interchange logo. Car windows stay at the sockets used by RailPass.
  function hall(c){
    const {r,p,s,l,e,g,v}=pen(c);
    wall(c,'#22223f','#3d5069','#94b9b8','#405475');
    for(let i=0;i<5;i++){
      const x=256*i;
      c.save();c.translate(x,0);
      p('M0 413V219Q0 74 126 78Q256 75 256 219V413Z',g(0,98,0,423,'#292a4d','#2d4265','#82a6aa'),8,'#5e7090');
      p('M26 413V222Q25 124 126 120Q230 122 230 220V413Z','#253756',8,'#465b7c');
      r(37,194,183,12,'#617791');r(43,198,174,3,'#ebc382');
      v([47,203,205,203,228,358,29,358],g(0,197,0,338,'#fcd18654','#fbbb5200'));
      r(52,219,35,135,'#3e5a72');r(182,220,12,126,'#3e5270');
      for(let j=0;j<3;j++){
        r(98+j*23,236,16,63,'#395d76');
        r(107+j*23,244,4,43,'#5e8a9c');
      }
      r(75,303,116,8,'#182446');r(75,311,5,39,'#20264a');r(169,311,5,39,'#20264a');
      if(i%2===0)shadow(c,147,349,32,89,'#373355',1,0);
      r(-14,224,28,149,'#425c72','#222950',3);
      c.restore();
    }
    for(let i=0;i<7;i++){
      r(0,352+i*18,1280,17,'#485d78');r(0,352+i*18,1280,4,i%2?'#638fa4':'#80acae');
    }
    r(0,442,1280,79,'#272b4f');
    l('M0 467H1280M0 506H1280','#647a99',4);
  }
  function platform(c){
    const {r,p,l,e,s,v,g}=pen(c);
    p('M0 0H1280V107H1178L1051 129L954 174H331L260 132L191 107H0Z','#24233f');
    r(0,59,1280,11,'#414666');r(0,73,1280,3,'#69718c');
    for(let j=0;j<2;j++){
      c.save();c.translate(j*1280,0);c.scale(j?-1:1,1);
      p('M-1 75H177Q279 79 284 182V519H209V202Q200 116 100 118H-1Z','#465274',4,deep);
      p('M283 492V205Q292 84 411 81H643V126H469Q364 126 355 238V501Z','#515e7b',4,deep);
      l('M-3 116H109Q220 120 224 207L225 488M351 468V221Q363 125 481 118H643','#8194a2',8);
      r(200,218,163,264,'#5a6686',deep,4);
      r(202,225,17,257,'#a1acae');r(317,226,43,245,'#384665');
      for(let y=231;y<467;y+=35)s(201,y,354,y,'#2c3658',2);
      r(187,207,193,23,'#426280',deep,4);r(188,209,187,6,'#efaa56');
      r(188,429,192,50,'#3d526f',deep,4);r(190,433,187,7,'#778ea4');
      r(205,273,143,54,'#2c435a',deep,3);r(210,277,135,6,'#45b9c9');
      s(276,289,276,315,'#e9b86c',7);
      s(253,289,253,315,'#e9b86c',7);
      c.restore();
    }
    for(const x of [348,932])beam(c,x,198,84,cream,125);
    beam(c,640,115,177,cream,81);
    s(467,139,467,206,deep,8);s(819,139,819,205,deep,8);
    r(407,185,468,75,'#34738a',deep,5);r(413,188,456,8,'#85d5ca');
    r(414,235,450,16,'#2e566b');
    sign(c,'ПЕРЕХОД',640,218,270,30,'#f5ebc7');
    v([799,203,828,218,799,234,801,224,765,224,765,212,801,212],cream);
    e(469,224,31,31,'#203653');e(469,224,27,27,'#f1bd76');
    p('M449 237L454 210L468 227L483 210L488 237H480L478 227L468 238L459 227L457 237Z','#9a4f55');
    // Free-standing clock at the gap between spans.
    s(91,118,91,191,edge,5);
    e(90,203,43,43,edge);e(90,203,38,38,'#427484');e(90,203,33,33,'#f6d991');
    for(let i=0;i<12;i++){
      const u=sin(i*PI/6),q=cos(i*PI/6);
      s(90+u*26,203+q*26,90+u*31,203+q*31,edge,2.4);
    }
    l('M73 198L90 203L108 189',edge,4);
    r(0,414,1280,54,'#426883',deep,3);
    for(let x=28;x<1280;x+=64){
      r(x,423,33,11,'#6f98a2');r(x+1,445,11,12,'#a08a86');
    }
    haze(c,'#7f989c',.48,311);
    sill(c,'#424e70','#87a2a3');
  }
  function station(c,a){
    const {s}=pen(c);
    const {time,e,t}=a;
    const brake=e.trainBrakeState==='brake';
    const k=brake?.51+.14*sin(time*8):.24;
    for(const x of [348,932])halo(c,x,211,113,brake?'#ff572a':'#ffe19b',k,92);
    halo(c,645,225,236,'#5eecff',.18,62);
    s(90,203,90+25*sin(time*.105),203-25*cos(time*.105),'#d55241',1.8);
  }
  register('subway',{speed:.43,top:'#22223f',far:hall,wall:platform,live:station});

  function coach(c){
    const {r,p,l,s,e,g,v}=pen(c);
    r(0,167,960,64,'#201e35');r(0,172,960,8,'#75617a');
    for(const x of [9,918]){
      r(x,43,32,188,'#302e49',deep,4);
      for(let i=0;i<4;i++)r(x+i*8,43,4,181,'#56546a');
    }
    r(80,219,795,67,'#24223a',deep,4);
    for(const x of [83,570]){
      r(x,277,290,43,'#1c1c37',edge,3);r(x+5,281,283,8,'#514860');
      for(let j=0;j<5;j++)r(x+127,284+j*6,39,3,'#817087');
    }
    for(const x of [159,309,642,793]){
      e(x,306,44,45,'#141526');e(x,306,39,39,'#514c64');
      e(x,306,32,33,'#282742');e(x,306,21,21,'#191a32');e(x,306,15,15,'#69697b');
      e(x-3,302,9,7,'#9b95a1');
    }
    p('M31 246L26 45L42 11L85 5H875L913 10L936 43L929 251L906 276H57Z','#244669',5,'#201b37');
    p('M35 220H926L925 247L909 267H55L36 251Z','#233656');
    r(31,59,899,139,g(0,59,0,199,'#3c7f93','#4f9fa4','#3a8695'));
    p('M28 45L45 13L86 8H872L909 13L931 45Z','#54617e',4,deep);
    p('M40 23L52 13L111 10H885L905 15L909 22Z','#9097ab');
    r(53,16,852,5,'#ffdea0');r(43,42,875,5,'#242642');
    for(let i=0;i<8;i++){
      const x=78+105*i;
      v([x,13,x+16,13,x+9,37,x-4,38],'#34374e');
      r(x+54,22,6,6,'#e6b778');
    }
    r(33,50,893,8,'#789eb0');r(42,172,878,22,'#1d334f');
    r(38,175,886,15,'#daa05c');r(38,176,881,5,'#ffe692');
    for(const y of [206,220,235]){
      r(44,y,873,9,'#263b5b');r(46,y,868,3,'#548493');
    }
    for(const x of [210,609]){
      r(x,60,150,197,'#1c233a',edge,4);
      for(let j=0;j<2;j++){
        const a=x+6+70*j;
        r(a,62,66,187,'#416583','#202139',3);r(a+2,66,60,9,'#648b9e');
        r(a,174,66,16,'#db924f');r(a+1,176,65,4,'#ffe3a2');
        r(a+8,205,49,32,'#325473','#243053',3);
        r(a+8,206,47,5,'#2a4165');
      }
      r(x-1,252,151,9,'#9c8b87',deep,4);
    }
    const panes=[[105,76,51,78],[240,84,29,69],[300,84,28,69],[408,76,151,78],
      [639,84,29,69],[699,84,28,69],[804,76,51,78]];
    for(const [x,y,w,h] of panes){
      c.beginPath();c.roundRect(x-2,y-2,w+4,h+4,10);
      c.fillStyle=g(0,77,0,154,'#f8eab1','#ec9851');c.fill();
      c.strokeStyle='#202138';c.lineWidth=7;c.stroke();
      s(x+2,y+h+7,x+w-2,y+h+7,'#88bda8',3);
      s(x+6,y+4,x+w-5,y+4,'#ffe3aa',5);
    }
    for(const x of [57,377,584,884]){
      r(x,70,6,93,'#38607a');r(x+6,72,3,87,'#73ada8');
    }
    for(const x of [74,871]){
      e(x,182,11,11,deep);e(x,182,7,7,'#ff7651');e(x,180,4,3,'#ffe898');
    }
    r(391,248,172,38,'#2b2b47',deep,4);
    for(let i=0;i<11;i++)r(400+i*14,252,7,25,'#494c63');
    l('M325 257H361L395 267M817 267L841 252H888','#4e546e',4);
  }
  A.train=()=>layer('metro-coach',960,354,coach);

  // Prison. A searchlight slowly crosses two tiers of cells. Its direction
  // is tied to the alarm. Hands move on this side of the iron bars.
  function cells(c){
    const {r,p,s,l,e,g}=pen(c);
    wall(c,'#202142','#4f5c80','#5b6285','#364963');
    for(let i=0;i<8;i++){
      const x=160*i+8;
      for(let j=0;j<2;j++){
        const y=49+j*211;
        r(x,y,138,169,'#657089','#262846',6);
        r(x+7,y+6,125,162,g(0,y,0,y+147,'#243253','#283b5b','#668d9a'));
        r(x+10,y+65,117,6,'#293350');
        if((i+j)%3===0)shadow(c,x+72,y+160,37,105,'#323c5b',i%2?1:-1);
        for(let l=0;l<6;l++){
          const a=x+18+20*l;
          r(a,y+6,7,160,'#292e51');r(a,y+6,2,160,'#556885');
        }
        r(x+8,y+5,120,7,'#292945');
        r(x+47,y+12,55,17,'#414968','#282b48',2);
        r(x+55,y+17,36,6,i%4?'#78929f':'#e8956e');
      }
    }
    for(const y of [212,427]){
      r(0,y,1280,29,'#303454');r(0,y,1280,7,'#7c7c97');
      for(let i=0;i<32;i++)r(18+i*40,y-42,6,43,'#394266');
      r(0,y-48,1280,8,'#2c3457');r(0,y-48,1280,2,'#848aa7');
    }
    r(0,456,1280,69,'#424e69');
    p('M44 471L403 218H514L168 475ZM812 455L1126 217H1233L927 454Z','#474c6b',4,edge);
    l('M87 451L420 216M853 434L1140 218','#9c8995',5);
  }
  function wing(c){
    const {p,r,l,s,e,g}=pen(c);
    r(0,0,1280,50,'#242440');
    pipe(c,'M-23 45H1305','#5f5f7c','#88829a',23);
    l('M0 64Q231 151 386 71Q541 98 612 46Q646 128 865 64Q991 171 1280 64',deep,6);
    r(0,102,1280,16,'#3f4868',deep,4);
    for(let i=0;i<3;i++){
      const x=98+i*416;
      c.save();c.translate(x,0);
      p('M-34 474L-31 185L-85 132V63H92V137L42 196V486Z','#626c80',4,deep);
      p('M16 477V186L66 130V66H87V132L39 189V474Z','#363854');
      p('M-78 133V69H-60L-48 141L-14 186V450H-27V183Z','#8d9496');
      r(-100,55,213,36,'#45526c',deep,4);r(-97,60,205,5,'#8b92a6');
      r(-48,176,112,23,'#33425a',deep,4);r(-44,178,104,4,'#737b91');
      r(-29,236,64,76,'#323756',deep,4);
      sign(c,'Б'+(i+1),2,271,53,34,'#f3bf85');
      r(-44,409,104,65,'#3d4862',edge,4);r(-40,412,95,9,'#697c93');
      c.restore();
    }
    // A tall holding cell, its rearmost figures remain behind the grid.
    r(578,181,267,300,g(0,181,0,482,'#263452','#33425f','#72a2a3'),edge,5);
    r(578,179,268,27,'#494c68',deep,4);
    r(661,168,96,39,'#534765',deep,3);
    sign(c,'13',709,187,78,27,cream);
    shadow(c,646,464,61,156,'#343c5c',-1,0);shadow(c,770,470,69,199,'#202947',1,1);
    e(746,303,7,4,'#eeb877');e(760,301,6,4,'#ffd57a');
    for(let j=0;j<8;j++){
      const x=580+j*37;
      r(x,206,11,266,'#252643',deep,3);r(x+1,207,3,259,'#7587a1');
    }
    r(574,388,274,23,'#333952',deep,4);r(577,389,269,6,'#76829c');
    for(const x of [390,800,1162])beam(c,x,367,62,'#ffc079',106);
    r(516,82,63,29,'#2c304a',deep,4);r(523,88,48,13,'#ec6749');
    sill(c,'#3e4c69','#949891');
    haze(c,'#7c92a9',.48,305);
  }
  function hand(c){
    const {p,l}=pen(c);
    p('M4 54L18 38L13 23L5 13L9 7L22 14L21 1L25 -12L32 -10L31 8L38 -16L44 -15L43 7L52 -9L57 -5L52 16L61 1L67 5L58 29L44 39L39 58Z','#627677',3,deep);
    p('M10 56L21 41L36 42L48 35L41 58Z','#394564');
    l('M23 13L28 21L42 15','#9ab395',3);
  }
  function alarm(c,a,i){
    const {time,alarm,hit}=a;
    const {v}=pen(c);
    const panic=alarm<4||hit<2;
    const hot=panic?'#ff6436':'#ffb95a';
    const dx=449*sin(time*.95+i);
    v([523,100,573,101,702+dx,483,483+dx,483],panic?'#ff805533':'#ffbc5f20');
    halo(c,546,102,101,hot,panic?.5+.15*cos(time*8):.24);
    const palm=layer('cell-hand',80,84,k=>{ k.translate(0,22);hand(k); });
    for(const x of [654,782]){
      c.save();c.translate(x,395);c.rotate((x===782?.26:-.43)+sin(time*2.7+x)*(panic?.33:.17));
      c.drawImage(palm,-39,-79);c.restore();
    }
  }
  register('highway',{speed:.37,top:'#202142',far:cells,wall:wing,live:alarm});

  // The freezer shares the overhead rail with the processing line.
  function freezer(c){
    const {r,p,l,e,v,g,s}=pen(c);
    wall(c,'#251e39','#60334f','#9f657e','#86748a');
    for(let i=0;i<5;i++){
      const x=256*i;
      r(x+26,108,193,335,'#394567',deep,6);
      r(x+30,116,181,314,g(0,106,0,387,'#204365','#3d7e94','#7ad1d0'));
      r(x+33,121,174,16,'#9bebe4');
      r(x+59,189,122,127,'#397895','#336389',2);
      for(let j=0;j<7;j++)r(x+75,198+14*j,94,5,'#62a6b0');
      if(i%2===0)shadow(c,x+157,421,48,136,'#437e95',1,1);
      r(x+118,130,9,306,'#376884');r(x+124,124,3,309,'#82c4cd');
      p('M'+(x+31)+' 135h181l-20 12l-12 53l-4 -46l-14 21l-11 -28l-18 17l-15 -16l-12 41l-12 -41l-16 20l-5 -22l-20 17Z','#8fdee1');
    }
    for(let j=0;j<7;j++){
      const x=50+j*181,y=125+(j%3)*32;
      s(x,104,x,y+34,deep,5);
      c.save();c.translate(x,y);
      p('M-38 39L-10 15H11L36 45L21 77L32 139L6 178L-21 143L-26 72Z','#69435e',3,'#493752');
      p('M-12 20L3 22L-14 46L-2 89L-9 152L-21 124L-28 50Z','#a26573');
      l('M-28 62L20 74M-25 98L24 106','#492d48',5);
      c.restore();
    }
    r(0,427,1280,115,'#505478');r(0,426,1280,13,'#7b869b');
    for(let x=14;x<1280;x+=64)r(x,458,41,9,'#323955');
    haze(c,'#80b6c4',.51,232);
  }
  function chill(c){
    const {r,v,e,l,s,p,g}=pen(c);
    r(0,0,1280,63,'#30243e');
    r(0,95,1280,29,'#6b4c62',deep,4);
    r(0,98,1280,5,'#c27e77');r(0,115,1280,5,'#443048');
    for(let x=43;x<1280;x+=160){
      s(x,91,x+16,60,edge,10);r(x-7,97,12,16,edge);
      e(x-1,103,4,4,'#ca9088');
    }
    for(const x of [185,628,870])beam(c,x,75,136,'#c8faec',20);
    for(const x of [379,1007]){
      r(x,118,64,362,'#784660',deep,4);r(x+3,126,14,345,'#b67073');r(x+46,125,11,338,'#4e3553');
      for(let i=0;i<3;i++){
        r(x-8,161+i*130,81,31,'#4f415e',deep,4);
        r(x-5,164+i*130,75,6,'#866478');
        e(x+1,179+i*130,4,4,'#9f8197');e(x+59,179+i*130,4,4,'#9f8197');
      }
    }
    // Tiled counter with a frosted top and a red valve.
    r(0,384,1280,106,'#976775');
    for(let i=0;i<23;i++){
      const x=i*58;
      r(x,399,54,49,i%4?'#bb8991':'#997484','#644662',3);
      r(x+1,399,51,7,'#e1ac9c');r(x,446,54,40,'#8f5a70','#5a354b',3);
    }
    r(0,379,1280,25,'#4b435e',edge,4);r(0,381,1280,8,'#7abfc7');
    for(const x of [11,333,809,1058]){
      c.save();c.translate(x,382);
      p('M0 3L22 -8L38 -4L56 -11L109 -5L141 0L175 3L162 13L133 9L111 30L101 12L74 43L68 16L51 11L43 24L24 28L19 9Z','#9cd1d8');
      c.restore();
    }
    pipe(c,'M1150 442V236Q1150 201 1185 201H1244V132','#596181','#ae8c9a',42);
    r(1212,114,64,28,'#805f73',deep,4);r(1216,120,54,6,'#cb937d');
    r(1118,424,65,41,'#554864',deep,4);r(1124,432,51,6,'#ac6a72');
    e(1151,315,38,38,deep);e(1151,315,33,33,'#bf4755');e(1151,315,25,25,'#4b3b57');
    for(let j=0;j<6;j++)s(1150,315,1150+28*cos(j*PI/3),315+28*sin(j*PI/3),'#d36459',6);
    e(1150,315,11,11,'#764c64');e(1148,313,6,6,'#e9996f');
    sill(c,'#604563','#c38187');
    haze(c,'#8188af',.41,336);
  }
  function hook(c){
    const {e,r,l,p}=pen(c);
    r(30,0,42,29,'#755263',edge,3);r(32,2,36,6,'#cb937d');
    for(let i=0;i<5;i++){
      const x=50,y=30+i*18;
      e(x,y,9,14,'#323050');e(x,y,4,9,'#76627a');
      r(x-3,y+1,6,16,'#2e2b45');
    }
    p('M42 113H59V139Q89 160 70 185Q57 205 35 193Q13 185 23 153L36 144Q26 183 49 181Q72 179 56 154L43 144Z','#44516c',3,deep);
    l('M54 120V141Q71 152 70 165M31 180Q42 198 61 184','#b9bec8',4);
  }
  function frost(c,a,n){
    const {time,hit,shot,still}=a;
    const jerk=still?0:max(0,1-hit*.4)*sin(hit*6)*.18+max(0,1-shot*2)*.037;
    const body=layer('meat-hook',97,204,hook);
    for(const x of [98,262,566,869,1136]){
      c.save();c.translate(x,109);c.rotate(.083*sin(time*1.6+n+x*.21)+jerk);
      c.drawImage(body,-51,0);c.restore();
    }
    for(let i=0;i<3;i++)global.District.haze(c,260+399*i+sin(time*.61+i)*76,415+i%2*52,314,49,.46);
  }
  register('slaughter',{speed:.31,top:'#251e39',far:freezer,wall:chill,live:frost});

  function foundryFar(c){
    const {r,l,s,v,p,g}=pen(c);
    wall(c,'#301e3b','#7a3346','#d35031','#ff952b','#922e36');
    for(let i=0;i<5;i++){
      const x=127+i*256,y=237+70*sin(2.5*i);
      c.save();c.translate(x,y);
      p('M-74 219L-101 82L-51 9L-43 -370L28 -372L32 2L83 67L71 216Z','#592942');
      r(-53,-12,97,47,'#92364a','#502940',5);
      r(-94,56,177,23,'#732b42','#583249',3);
      r(-31,-269,14,251,'#76364b');
      r(-48,91,89,82,g(0,89,0,166,'#cc392b','#ffac38'));
      for(let j=0;j<4;j++)r(-42+j*23,92,7,82,'#a2372b');
      r(-63,174,128,9,'#ffb13c');
      c.restore();
    }
    r(0,28,1280,32,'#45243e');r(0,174,1280,32,'#632d41');
    for(let i=0;i<12;i++){
      const x=i*107;
      v([x-9,46,x+15,46,x+115,174,x+84,174],'#542941');
      r(x,131,7,60,'#4d2643');
    }
    s(0,136,1280,136,'#4f2e46',5);
    r(0,357,1280,117,g(0,357,0,476,'#bd332900','#ff9418','#ffcb44','#fa711e'));
    l('M0 400L128 408L250 389L399 402L577 389L785 406L890 398L1101 391L1280 400','#ffda64',6);
    r(0,422,1280,120,'#6d334a');
    for(let i=0;i<15;i++){
      const x=i*88;
      r(x,394,13,60,'#5e2c43');r(x,394,12,5,'#ffb349');
    }
    r(0,407,1280,9,'#682640');
  }
  function furnace(c){
    const {r,v,e,s,l,p,g}=pen(c);
    r(0,0,1280,60,'#311e37');
    for(let j=0;j<2;j++){
      c.save();
      c.translate(j?1280:0,0);c.scale(j?-1:1,1);
      pipe(c,'M-40 98H161Q238 98 238 174V445','#66314b','#b5574a',53);
      pipe(c,'M-42 173H107Q163 173 163 212V427','#4b2a46','#865058',25);
      r(20,33,91,453,'#532c47',deep,5);
      r(25,41,12,428,'#885059');r(88,60,21,403,'#2f223f');
      for(const y of [65,221,361]){
        r(9,y,118,46,'#724050',deep,4);r(13,y+1,109,6,'#ad534a');
        for(const x of [25,109]){e(x,y+21,7,7,deep);e(x,y+18,5,4,'#976058');}
      }
      r(196,250,81,39,'#573148',deep,5);r(200,254,73,4,'#ad5145');
      r(181,373,118,72,'#452541',deep,4);
      for(let i=0;i<4;i++)r(192+i*25,384,13,48,'#a13e37');
      l('M210 51Q401 141 510 33M211 50Q306 101 489 24',deep,6);
      c.restore();
    }
    // A refractory crucible with lifting eyes and a broken spout.
    r(583,0,38,200,'#48273e',deep,4);
    r(856,0,35,194,'#53283f',deep,4);
    for(const x of [578,851]){
      r(x,78,48,31,'#633046',edge,4);r(x+1,81,43,5,'#cf5741');
      e(x+26,149,34,32,deep);e(x+26,151,23,20,'#9b4346');e(x+26,151,14,11,deep);
    }
    p('M490 193L564 131L899 133L950 184L891 371L543 383Z','#662941',5,deep);
    p('M496 193L568 135H609L559 193L586 373L544 372Z','#b4483b');
    p('M547 194L593 146L855 148L901 192Z','#842d39');
    for(let i=0;i<6;i++)r(590+i*45,168,26,13,'#ed5230');
    p('M460 188L961 188L941 248H493Z','#7e3244',5,deep);
    r(481,192,457,12,'#d1533e');
    r(509,213,408,19,'#421e3b');r(516,217,393,9,'#a33f38');
    p('M600 371L598 247H847L822 368L771 368L753 329L658 327L656 367Z','#431e37',4,'#2c1934');
    p('M560 245H601L623 329L646 340H799L822 257H857L835 385H584Z','#923439',3,deep);
    p('M639 268L779 268L771 325L646 325Z','#fa6e23');
    p('M647 298L666 273L670 298L711 285L718 299L763 280L758 326H648Z','#ffdc5e');
    p('M636 320L707 327L781 319L762 351H653Z','#6e2640',4,deep);
    p('M674 318L749 318L737 395L751 440L667 440L686 390Z',g(0,321,0,438,'#fff291','#ffba39','#fd5e23','#ffcf54'));
    p('M692 318H718L704 365L709 420L699 436H687L694 391Z','#ffef91');
    p('M390 409H594L630 428H796L838 406H1013L990 462H438Z','#622e46',4,deep);
    p('M414 408H595L628 417L788 415L827 403L984 407L943 424L487 425Z','#ff9337');
    p('M498 415L681 404L715 395L744 410L844 409L802 420Z','#ffda64');
    for(const x of [315,973])beam(c,x,183,83,'#ffd77c',50);
    A.rail(c,431,489,'#422338','#bc5641',80);
    sill(c,'#5d3448','#ad544b');
    haze(c,'#985061',.43,319);
  }
  function sparks(c,a,n){
    const {time,hit,still}=a;
    const {s}=pen(c);
    const kick=still?0:max(0,1-hit*.45);
    halo(c,706,328,197,'#ff962e',.38+.08*sin(time*4)+.23*kick,152);
    halo(c,705,410,329,'#ff6227',.47+.09*cos(time*2.7),39);
    for(let j=0;j<27;j++){
      const q=spin(j*.413+time*(.34+.064*(j%4)));
      const x=706+(j%2?-1:1)*(39+q*(j*9+kick*88)+sin(j+time)*7);
      const y=411-q*(118+(j%7)*23+kick*133)+q*q*85;
      s(x,y,x+(j%2?-1:1)*3,y-3-j%6,j%3?'#ff8b38':'#ffce57',1+j%2);
    }
  }
  register('factory',{speed:.33,top:'#301e3b',far:foundryFar,wall:furnace,live:sparks});

  function coreFar(c){
    const {r,p,e,s,v,g}=pen(c);
    wall(c,'#261f41','#641f45','#ee3e45','#623859','#483353');
    for(let j=0;j<6;j++){
      const x=32+j*213;
      r(x,0,131,420,'#3b385d',deep,6);
      r(x+8,0,115,416,g(0,0,0,419,'#212545','#514066','#bf4767','#902d57'));
      for(let i=0;i<3;i++){
        const u=x+15+i*38;
        r(u,137,26,257,'#37284d',deep,4);r(u+5,149,17,228,'#ef4754');
        r(u+7,151,5,223,'#fa8874');
        r(u+2,174+i*41,23,18,'#413558');r(u,338,24,18,'#543254');
      }
      for(const y of [74,392]){
        r(x-16,y,164,42,'#58365b',deep,4);r(x-12,y+5,157,6,'#ad4c5b');
        for(let i=0;i<4;i++)r(x+12+i*27,y+19,17,12,'#9a3b57');
      }
    }
    r(0,323,1280,199,g(0,337,0,471,'#fe435400','#f3555e76','#a95066'));
    r(0,401,1280,72,'#543357');r(0,414,1280,9,'#b24056');
    for(let i=0;i<12;i++){
      const x=i*109;
      v([x,411,x+23,411,x+57,473,x+24,473],'#362741');
    }
  }
  function control(c,x,flip){
    const {r,p,s,l,e,v}=pen(c);
    c.save();c.translate(x,0);c.scale(flip,1);
    pipe(c,'M104 -15V183Q104 208 70 208H-51V379','#424366','#93607d',56);
    pipe(c,'M159 -15V279Q159 317 129 317H-60V406','#664365','#c0727c',27);
    p('M-58 473L-75 330L-43 306H120L153 329V475Z','#4e3c60',4,deep);
    r(-50,330,176,86,'#302e4e',deep,4);
    r(-43,338,106,73,'#1d3748');r(72,340,46,39,'#612843');
    for(let j=0;j<7;j++){
      const y=352+24*sin(j*1.33)**2;
      r(-36+j*13,y,9,402-y,j<5?'#52dfc5':'#ffc254');
    }
    for(let j=0;j<3;j++)r(79,347+11*j,31,4,'#f4535b');
    e(82,395,7,7,brass);e(104,395,7,7,'#f4675a');
    r(-37,438,100,9,'#322849');
    r(-20,419,80,9,'#80597a');
    c.restore();
  }
  function core(c){
    const {r,e,l,s,v,p,g}=pen(c);
    r(0,0,1280,68,'#241e3c');
    pipe(c,'M-50 53H1331','#704266','#976273',36);
    l('M0 27Q120 107 244 57Q390 148 554 19Q694 88 839 68Q983 179 1091 46Q1157 94 1280 27',deep,8);
    for(const x of [314,1031])beam(c,x,274,94,'#ff9670',57);
    control(c,110,1);control(c,1133,-1);
    // Three coolant pipes converge on the circular shield.
    c.save();c.translate(544,293);
    for(let j=0;j<6;j++){
      c.rotate(PI/3);
      const len=j===5?321:246;
      r(-37,-len,74,len-114,'#594164',deep,6);r(-33,-len,8,len-114,'#966679');
      r(-17,-len,28,len-114,'#33294b');r(-14,-len,19,len-114,'#a94761');
      r(-48,-228,96,37,'#674565',deep,4);r(-44,-226,87,8,'#b45d6b');
      e(32,-207,5,5,'#2c2341');e(-31,-207,5,5,deep);
    }
    for(const [d,tone] of [[192,deep],[184,'#90617d'],[173,'#4d355b'],[148,deep],[137,'#9e334a'],[132,'#f15650'],[116,'#532442'],[102,'#bd2843'],[85,'#ff6541'],[64,'#ffbd58'],[53,'#ffe59f']]){
      e(0,0,d,d,tone);
    }
    for(let j=0;j<12;j++){
      c.rotate(PI/6);
      p('M-44 -167L-33 -195L33 -195L43 -167L35 -155H-36Z','#684362',4,deep);
      r(-19,-187,38,11,'#28213e');
      r(-16,-185,31,6,j%3?'#f85356':'#ffbb78');
      e(0,-163,5,5,'#301f43');e(-1,-165,3,3,'#bd7281');
      v([-18,-131,-37,-144,-21,-146,25,-133,9,-116],deep);
    }
    c.restore();
    p('M358 421H733L817 467H284Z','#4b3d5c',5,deep);
    r(311,447,464,38,'#664662',deep,5);
    for(let i=0;i<12;i++)r(330+i*36,455,22,17,'#303052');
    A.rail(c,430,486,'#493353','#c76972',128);
    sill(c,'#5d4260','#b65e71');
    haze(c,'#884b72',.45,340);
  }
  function iris(c){
    const {p,r,e}=pen(c);
    c.translate(117,117);
    for(let j=0;j<3;j++){
      c.rotate(2*PI/3);
      p('M-72 -72Q-30 -112 34 -99L7 -37Q-9 -43 -26 -26Z','#51233c',4,'#ff9859');
      p('M-56 -76L-30 -83L-18 -45L-28 -39Z','#ad3940');
    }
    e(0,0,27,27,'#63223a');e(0,0,18,18,'#ffa751');e(0,0,13,13,'#fff9bc');
  }
  function resonance(c,a){
    const {time,alarm,hit,coolant,t,run,still}=a;
    const {e}=pen(c);
    const surge=max(0,1-(t-run.charge)*.74);
    const warn=max(0,1-alarm*.32);
    c.save();c.translate(544,293);
    if(coolant>0){
      c.globalAlpha=min(1,coolant*2.5);
      e(0,0,137,137,'#3db2ca');e(0,0,126,126,'#1b7289');e(0,0,103,103,'#5fdee5');e(0,0,83,83,'#aeffff');
      c.globalAlpha=1;
    }
    const power=.27+.23*surge+.11*warn+.06*cos(time*2.8);
    c.rotate(time*.34+(still?0:coolant*.45));
    c.drawImage(layer('vessel-iris',234,234,iris),-117,-117);
    c.restore();
    const col=coolant>.24?'#6bf3ff':'#ff5d37';
    halo(c,544,293,287,col,power);
    for(const x of [314,1031])halo(c,x,274,86,col,power);
    if(coolant>0)for(const x of [355,711])global.District.haze(c,x,405-coolant*34,234,90,coolant*.67);
  }
  register('reactor',{speed:.324,top:'#261f41',far:coreFar,wall:core,live:resonance});
})(window);
