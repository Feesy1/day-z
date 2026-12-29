(function(global){
  'use strict';
  const {register,pen,sky,city,car,lamp,rail,haze,disc,shadow,halo,edge,brass,cream,sign,layer}=global.DrawnDistrict;
  const {sin,cos,PI}=Math;
  const indigo='#3c3858',twilight='#474264';
  function streetSky(c){
    const {r,p,g,s}=pen(c);
    sky(c,['#403664','#ad5979','#ffab65','#ffe99b','#77577b','#e77972'],888,205,61);
    city(c,422,['#976489','#745678','#ffae70','#f19485']);
    p('M0 279Q278 333 511 290Q730 236 1034 328L1280 279V461H0Z','#735378');
    for(let i=0;i<8;i++){
      const x=70+i*160,y=291+35*sin(i*1.6);
      r(x,y,81,170,'#56476e');
      r(x+4,y-8,43,11,'#664e73');r(x+39,y-33,3,33,'#544665');
      for(let j=0;j<4;j++)for(let n=0;n<3;n++)r(x+8+n*28,y+15+j*25,11,17,j===i%4?'#df855e':'#8c7088');
    }
    r(0,346,1280,171,g(0,346,0,510,'#c38b8a00','#b0808c','#816479'));
    r(0,437,1280,85,'#785d7d');
    for(let x=0;x<1280;x+=114){
      p('M'+x+' 437l67 0l-92 82h-131Z','#976d7c');
      s(x,448,x+127,448,'#cb8f7e',3.4);
    }
  }
  function windowBox(c,x,y,w,h,lit,barred=false){
    const {r,v,s}=pen(c);
    const line='#3c3456';
    r(x-5,y-6,w+10,h+11,'#574465',line,2);
    r(x,y,w,h,lit?'#e98c5c':'#334061',line,3);
    v([x+2,y+2,x+w-1,y+2,x+w-3,y+h*.28,x+5,y+h*.73],lit?'#ffcd79':'#637297');
    v([x,y+h*.9,x+w*.68,y+h*.23,x+w,y+h*.25,x+w,y+h*.32,x+w*.25,y+h],lit?'#ffad65':'#47567b');
    r(x-8,y+h,w+16,8,'#987980',line,2.4);r(x-7,y+h+1,w+12,2,'#d28b74');
    r(x-1,y+h*.32,w+2,5,line);r(x+w*.5-2,y+1,4,h-1,line);
    if(barred)for(let i=0;i<2;i++)s(x-2,y+h-.29*h*i,x+w+3,y+h*.58-h*.29*i,line,6);
  }
  function shop(c,x,y,w,paint,accent,up,diner){
    const {v,r,s,l,p,e}=pen(c);
    c.save();c.translate(x,0);
    // A solid side wall and projecting cornices set the shop off from its alley.
    const bottom=496;
    v([w,y,w+55,y+34,w+55,bottom-19,w,bottom],indigo,edge,3);
    v([w-2,y,w+45,y+25,w+45,y+35,w-6,y+9],'#91576b',edge,2.4);
    for(let i=0;i<4;i++)r(w+18,y+61+i*21,22,12,'#272d50');
    r(0,y,w,bottom-y,paint,edge,3);r(0,y,13,bottom-y,accent);
    r(12,y,20,bottom-y,'#855a6988');
    r(0,y,w,23,'#4e32527c');r(-9,y-6,w+17,13,'#523955',edge,3);r(-7,y-5,w+11,4,accent);
    for(let i=0;i<w-72;i+=89){
      const on=(i===89&&diner)||(i===178&&!diner);
      windowBox(c,i+31,y+38,50,73,on,diner&&i===178);
    }
    if(!diner){
      r(58,y-58,98,50,indigo,edge,3);
      v([72,y-28,72,y-112,141,y-112,141,y-28],'#553650',edge,3);
      for(let i=0;i<2;i++)r(64,y-66-i*29,87,7,'#a8665d',edge,2);
      v([59,y-111,102,y-141,151,y-111],'#543955',edge,3);
      s(101,y-134,101,y-157,edge,3);
      p('M170 '+(y+6)+'l9 23l-13 12l18 11l-2 25l10 -28l-19 -10l11 -7Z',indigo);
    }
    // A recessed storefront, with two broad bands reflected in the glass.
    const ac=diner?'#b7494d':'#327888';
    r(17,325,w-31,170,indigo,edge,3);
    r(25,346,w-48,147,diner?'#774756':'#40516d');
    for(let i=0;i<3;i++){
      const z=30+i*(w-48)*.333;
      const span=(w-69)/3;
      r(z,351,span,99,diner?'#ac645c':'#4c7085',edge,3);
      v([z+3,354,z+span-4,354,z+span-4,371,z+3,419],diner?'#e09060':'#7390a0');
      v([z+4,431,z+span-2,367,z+span-2,391,z+36,441,z+5,446],'#f4b39b35');
      r(z+2,428,span-4,20,'#332f4f99');
      if(i===1)r(z+6,443,span-10,46,ac,edge,3);
      else r(z,453,span,25,ac,edge,2.8);
    }
    r(10,300,w-18,48,ac,edge,3);r(14,303,w-27,3,accent);
    r(12,338,w-22,7,'#35294679');
    // The veranda has a warm left return and a dark lip. Each shop tells
    // a different story even before the lettering is visible.
    v([22,360,w-21,360,w-21,423,w-51,388,22,374],'#2e234865');
    v([20,458,w-14,457,w-27,465,22,464],'#301f3b66');
    v([10,349,26,365,25,478,12,489],'#ffb96a81');
    l('M34 430L58 411L63 397L71 406L94 399L86 407L91 419L67 411L52 424','#f1c99b',1.65);
    p('M44 434L65 409L72 413L85 412L97 430Z','#393051b2');
    for(let i=0;i<5;i++){
      const side=i%2?34:w-26,a=233+i*14;
      r(side,a,15,7,'#4e324f54');
      r(side-9,a+8,15,7,'#46295052');
    }
    const bx=w-63;
    r(bx-5,365,9,92,'#422a42');r(bx-4,365,3,82,'#a25a55');
    if(diner){
      // A short row of stools and condiment bottles is visible through glass.
      for(let j=0;j<3;j++){
        const a=35+j*28;
        r(a+3,421,5,16,'#674457');r(a,419,18,6,'#50334b');
        r(a,417,19,3,'#ec8a5c');
      }
      r(w*.41,426,51,4,'#71435b');
      for(const x of [w*.43,w*.47]){
        r(x,412,7,14,'#61324e');r(x+1,407,4,7,'#803350');
      }
      s(w*.72,435,w-41,389,indigo,13);s(w*.72,433,w-42,387,'#bf715b',8);
      s(w*.73,405,w-32,439,indigo,15);s(w*.73,402,w-32,437,'#a85b4b',9);
      r(w*.5-29,285,58,18,indigo,edge,2);
      l('M143 284 Q165 258 184 285 M155 276Q153 267 154 265M175 276L173 265','#ffae66',2.2);
      l('M145 290H184','#df7362',3);
    }else{
      s(33,413,118,394,indigo,16);s(34,410,118,392,'#bb7259',11);
      s(63,431,119,399,indigo,13);s(63,429,117,397,'#985248',8);
      for(let j=0;j<3;j++){
        const y=380+j*18;
        r(216,y,52,4,indigo);
        r(222+j*5,y-9,24,7,j===1?'#966169':'#518093');
      }
      r(141,378,35,20,indigo);r(143,381,31,3,'#efbb7f');
    }
    r(w*.44,449,7,14,'#d09972',indigo,1);
    // Cloth, plaster and the lip of the water tank have broad cast shadows.
    v([0,y+7,w+3,y+7,w-7,y+16,w-66,y+16,w-94,y+13,18,y+28],'#44274860');
    v([14,335,w-5,340,w+24,352,w+24,383,w,402,8,355],'#37244856');
    if(diner){
      const step=w/10;
      for(let j=0;j<10;j++){
        const a=j*step;
        v([a+9-j*1.8,344,a+step+7-j*1.8,344,a+step,371,a,371],j%2?'#e5af85':'#c94d48',indigo,1.8);
        p('M'+a+' 371h'+step+'v5q-'+step/2+' 17 -'+step+' 0Z',j%2?'#d28977':'#a53f4b',2,indigo);
      }
    }else{
      r(3,346,w-4,13,'#387987',edge,3);r(10,347,w-19,4,'#82c8bc');
      l('M24 305L71 305L62 293L35 293Z',edge,4);
      for(const i of [36,56]){
        e(i,322,11,10,edge);e(i,322,7,6,'#afdbcc');
      }
      s(43,321,51,321,edge,4);
    }
    r(0,490,w,11,'#866374',indigo,2);
    for(let k=0;k<8;k++){
      const xx=k%2?7:w-18,yy=y+24+k*16;
      r(xx,yy,11,k%3?5:10,'#4b34566b');
    }
    if(up){
      r(w*.71,y-33,w*.2,27,indigo,edge,2.7);s(w*.8,y-27,w*.8,y-84,edge,3);
      s(w*.8-25,y-74,w*.8+27,y-70,edge,3);
    }
    c.restore();
  }
  function streetWall(c){
    const {r,v,l,s,e}=pen(c);
    r(0,473,1280,47,'#524260');
    shop(c,196,157,301,'#996071','#f29166',true,false);
    shop(c,673,139,337,'#715573','#d77c65',true,true);
    r(557,323,59,162,'#935763',edge,3);
    r(551,319,69,14,indigo,edge,2);
    r(567,348,41,97,'#40334f',edge,2);
    r(571,353,32,28,'#bf785d');
    v([574,354,591,355,572,374],'#f8be74');
    // Telephone pole and sagging wires pass behind the lit shop signs.
    r(1095,165,15,328,'#734452',edge,3);r(1096,168,4,311,'#bd6852');
    r(1061,185,92,7,'#673e4e',edge,2);
    l('M0 221Q130 238 195 198M0 239Q88 255 198 201M497 168Q618 246 923 72M495 181Q630 267 923 72M962 133Q995 200 1096 185Q1188 208 1280 221M965 139Q1039 219 1138 188Q1209 230 1280 239',edge,2.6);
    lamp(c,133,223,1,'#ffd678',499);lamp(c,983,247,-1,'#ffb452',503);
    r(1070,411,61,83,indigo,edge,3);r(1066,399,69,16,'#685476',edge,3);
    s(1071,402,1109,402,'#ef8865',2);
    for(let j=0;j<3;j++)r(1079+j*14,427,7,55,'#57567a');
    e(1098,446,12,12,brass);r(1096,438,5,11,edge);
    car(c,1210,494,.59,'#586183','#9a8292',-1);
    for(const x of [108,505,699,1007,1232]){
      v([x-33,497,x-13,480,x-7,484,x-18,467,x-3,472,x-4,454,x+10,475,x+28,459,x+21,481,x+34,481,x+44,498],'#34465b');
      v([x-9,493,x-7,482,x+7,490,x+21,477,x+20,493],'#527076');
      v([x-34,489,x-5,493,x+6,494,x+17,501,x-36,501],'#403556');
    }
    r(0,497,1280,24,indigo);r(0,500,1280,6,'#957a88');
    r(0,506,1280,4,'#725b76');
    for(let i=0;i<1280;i+=80)r(i+60,500,4,18,indigo);
    haze(c,'#867b9c',.41,280);
  }
  function litSigns(c,a,i){
    const ru=global.I18n?.getLang()!=='en',n=Math.abs(i)%3;
    const signboard=layer('street-sign-'+n+ru,860,52,b=>{
      const left=(ru?['ОПТИКА','ОЧКИ','ОПТИКА']:['OPTICS','GLASSES','OPTICS'])[n];
      sign(b,left,163,26,177,24,'#fcdd9f');
      sign(b,ru?'ЗАКУСОЧНАЯ':'DINER',648,26,280,25,'#ffe9b0');
    });
    c.drawImage(signboard,192,296);
    const frightened=Math.max(0,1-a.hit*1.4);
    if(n===1)shadow(c,802,443,21,59,'#5d344999',1);
    if(a.alarm<5||frightened)halo(c,586,373,64,'#ff883e',.58+.18*sin(12*a.time));
    if(a.shot<.17)halo(c,350,409,173,'#ffb150',.23*(1-a.shot/.17),61);
    const dx=39+sin(a.time*.86)*12;
    c.translate(1128,192);
    c.rotate(-.25+.14*sin(2.4*a.time)+frightened*.7);
    global.District.path(c,[0,0,7,6,12,18,dx,26,dx+18,43,dx-6,32,9,27],'#ed643a','#68304a',1.8);
  }
  register('suburbs',{speed:.295,top:'#403664',far:streetSky,wall:streetWall,live:litSigns});

  // The viaduct has a second, abandoned carriageway below the broken arch.
  function skyline(c){
    const {p,r,v,g,s}=pen(c);
    sky(c,['#51416a','#db5e63','#ffb555','#fff4a8','#a85b6b','#ff9861'],393,218,87);
    city(c,401,['#a96978','#8a5369','#ffb472','#ffaf6f'],56);
    const smoke='#884967';
    p('M748 234Q724 210 739 196Q702 199 706 177Q678 183 671 164Q629 154 642 133Q611 130 598 111Q577 90 531 94Q501 91 493 75Q486 53 447 52Q449 30 377 3L547 0Q570 8 576 28Q616 28 629 55Q676 51 683 82Q708 76 717 112Q761 119 745 154Q769 157 764 198L780 212Z',smoke+'c9');
    p('M722 175Q665 159 655 147Q661 157 684 154Q723 156 722 175M558 80Q551 54 479 53Q499 44 546 59Q593 54 603 84Z','#da7165');
    p('M663 401L672 273L716 273L722 243L703 221L725 231L736 215L769 239L797 233L802 211L828 219V406Z','#674460');
    p('M712 252L722 241L719 215L733 228L756 192L770 226L791 230L781 248Z','#fa6849');
    p('M726 246L732 230L741 236L754 212L761 235L772 242Z',brass);
    for(let i=0;i<4;i++){
      r(689+i*35,279,14,100,'#965372');
      for(let j=0;j<7;j++)r(690+i*35,281+j*14,9,7,'#f88569');
    }
    r(0,367,1280,151,g(0,367,0,510,'#c6797300','#bf7277','#826082'));
    for(let j=0;j<6;j++){
      const x=j*227;
      v([x,451,x+29,451,x+19,486,x+14,507,x,507,x+5,481],'#69445b');
    }
    p('M0 371Q254 425 568 361L597 379Q288 456 0 387ZM679 390Q904 319 1280 371V387Q893 338 703 407Z','#674560');
    s(586,369,632,402,'#4b3657',3.3);
    s(705,387,665,400,'#714562',4);
  }
  function viaduct(c){
    const {s,v,r,l,p,e}=pen(c);
    const base=390;
    r(0,371,1280,149,'#615068');
    rail(c,330,375,'#51405f','#db8471',80);
    // Upper cables are clean silhouettes against the city, with twin legs
    // and a broken suspension wire over the empty span.
    l('M0 185Q60 170 101 48M145 42Q532 424 1054 34M1102 49Q1173 173 1280 185',indigo,6);
    l('M0 182Q60 167 101 45M145 39Q532 421 1054 31M1102 46Q1173 170 1280 182','#ffa669',1.7);
    for(let i=0;i<15;i++){
      const u=i/14,a=1-u,x=145*a*a+1064*a*u+1054*u*u,y=42*a*a+848*a*u+34*u*u;
      s(x,y,x,i===8?294:374,indigo,3.8);
      s(x+2,y+2,x+2,i===8?293:374,'#bf726b',1.1);
    }
    l('M569 296L578 312L584 312M573 301L565 319',edge,2);
    for(const x of [98,1055]){
      v([x-25,369,x-16,9,x+42,9,x+66,369],'#61405e',edge,3);
      v([x-21,361,x-12,9,x+2,9,x+4,361],'#ce6254');
      r(x-17,12,16,354,'#ac5162');
      r(x+12,23,12,322,'#392c53');r(x+32,23,6,322,'#4b3453');
      for(const y of [83,264,341]){
        r(x-24,y,88,18,indigo,edge,2);r(x-23,y,86,3,'#ec8e66');
      }
    }
    r(0,377,1280,30,'#705466');r(0,390,1280,4,'#a87976');
    for(let i=0;i<8;i++)r(23+i*160,391,86,3,'#efaa78');
    car(c,262,395,.76,'#b24b51','#d7725c',-1);
    car(c,506,410,.91,'#b47648','#ffb452',1);
    for(let i=0;i<7;i++)r(443+i*19,381,9,6,'#50354c');
    r(480,328,31,10,'#ed9249',indigo,3);
    c.save();c.translate(894,401);c.rotate(-.08);car(c,0,0,.79,'#476076','#696f8e',-1);c.restore();
    for(const x of [161,522,827,1171])lamp(c,x,225,x>700?-1:1,brass,415);
    // Low retaining wall, with a large wedge of broken concrete.
    r(0,422,1280,100,'#6e5367',edge,3);
    r(0,422,1280,9,'#b27b71');r(0,433,1280,5,'#59425e');
    r(0,481,1280,40,'#584362');r(0,499,1280,6,'#ad7373');
    for(let i=0;i<8;i++){
      const x=i*160;
      s(x,425,x+3,513,indigo,2);
      r(x+3,423,25,5,brass);
      r(x+52,447,52,10,indigo,edge,2);
      r(x+56,449,35,3,i%3?brass:'#9c676c');
      if(i%2)s(x+111,481,x+126,464,'#614457',3);
    }
    p('M622 422L632 442L672 453L683 473L719 482L769 442L811 429L810 416L639 416Z',indigo);
    l('M643 422L660 447L668 437L691 457M693 452L713 471L726 444M718 467L712 480L718 494',edge,3);
    v([667,487,674,463,692,472,704,490],'#b2867e',indigo,2);
    haze(c,'#ad7989',.43,279);
  }
  function rotor(c){
    const {p,e,s}=pen(c);
    p('M16 14H68Q89 7 110 21L119 32L113 39L79 42L64 32L16 20L4 2L12 2Z','#453052');
    p('M97 19L106 22L113 31L98 31Z','#ffa05d');
    s(70,7,70,19,edge,3);s(19,5,125,5,edge,3);
    s(69,47,114,47,edge,2);s(79,35,87,46,edge,2);s(98,39,103,46,edge,2);
    e(8,15,4,4,brass);
  }
  function spanLive(c,a,n){
    const {time,hit}=a;
    const cue=Math.max(0,1-hit*.72);
    if(!a.still&&n%4===0){
      const x=(time*36%1580)-142;
      c.drawImage(layer('bridge-rescue',132,50,rotor),x,118+sin(time*.8)*11);
    }
    c.save();c.translate(566,292);c.rotate(.06*sin(time*1.6)+cue*.31*sin(hit*13));
    const {l}=pen(c);
    l('M-3 -1L4 12V37L-9 68','#38243c',3.6);
    c.restore();
    halo(c,498,330,37,'#ffb34e',.31+.2*sin(time*3));
  }
  register('overpass',{speed:.24,top:'#51416a',far:skyline,wall:viaduct,live:spanLive});

  function graveSky(c){
    const {p,r,v,e,s,g}=pen(c);
    sky(c,['#1f2758','#58548d','#57b7b2','#ffebbb','#344375','#7b8aba'],371,174,79,true);
    cloudNight(c);
    // Collapsed nave, a single belfry and rows of cypress.
    p('M417 476V341L477 275L536 337L568 326L619 286L668 301L697 277L766 325V479Z','#423f6e');
    p('M584 339L587 184L638 129L690 184V378ZM727 399L727 212L744 193L771 207L769 417Z','#37345f');
    p('M568 196L624 94L634 49L646 99L701 197L666 186L631 203Z','#302d57');
    s(634,53,634,16,'#302d57',4);s(624,26,645,26,'#302d57',4);
    for(let i=0;i<3;i++){
      const x=600+i*27;
      p('M'+x+' 261v-32q6 -20 14 0v32Z',i===1?'#e98e70':'#687490');
    }
    for(let i=0;i<15;i++){
      const x=i*84+42,y=351-81*sin(i*1.684);
      p('M'+(x-28)+' 450Q'+(x-40)+' '+(y+48)+' '+x+' '+(y-57)+'q23 35 17 67q18 33 12 81L'+(x+24)+' 450Z','#303968');
      if(i%2===0){r(x-11,375,7,82,'#42547a');r(x-26,393,38,7,'#42547a');}
    }
    r(0,340,1280,190,g(0,340,0,490,'#79bbbe00','#89b2beab','#497b94'));
  }
  function cloudNight(c){
    const {v,s}=pen(c);
    v([101,182,356,168,287,181,429,183,368,190,144,191],'#9582a5a9');
    v([333,222,461,190,625,195,512,198,550,205,486,212],'#707ba0a6');
    for(let i=0;i<3;i++){
      const x=440+i*21,y=97+i%2*13;
      v([x-9,y-4,x,y,x+12,y-7,x,y+5],indigo);
    }
  }
  function oldTree(c,x,y,dir,sc){
    c.save();c.translate(x,y);c.scale(sc*dir,sc);
    const {p,l}=pen(c);
    p('M-51 0Q-16 -32 -23 -111L-32 -179L-113 -212L-139 -247L-171 -266L-199 -304L-162 -272L-148 -269L-152 -292L-178 -342L-137 -296L-123 -251L-87 -222L-65 -220L-91 -266L-57 -237L-34 -222L-35 -256L-64 -310L-69 -337L-58 -345L-47 -310L-17 -271L-4 -293L-24 -343L-17 -410L-10 -350L4 -332L14 -370L56 -418L25 -357L23 -329L56 -345L35 -311L-6 -263L-9 -191L33 -238L60 -307L75 -319L72 -291L111 -314L128 -350L135 -326L164 -341L121 -303L66 -271L50 -230L79 -209L109 -219L153 -257L111 -201L71 -193L42 -198L1 -144L12 -49L47 1Z','#252b50');
    p('M-42 -9Q-19 -46 -24 -102L-24 -176L-91 -219L-39 -197L-33 -214L-16 -189L-20 -143L-13 -87Z','#655279');
    p('M13 -76L-5 -140L11 -178L31 -202L45 -212L-1 -147L7 -120Z','#3c4566');
    l('M-148 -270L-174 -282L-219 -285M-13 -362L5 -389L10 -415M87 -206L116 -252L119 -268M104 -306L111 -352L132 -374','#252b50',4);
    c.restore();
  }
  function stones(c){
    const {r,p,s,e,v,l}=pen(c);
    oldTree(c,233,476,-1,.91);oldTree(c,1146,497,1,1.08);
    for(let i=0;i<18;i++){
      const x=(i+.41)*71,y=459+sin(i*4.2)*23;
      c.save();c.translate(x,y);c.rotate(sin(i)*.19);
      const h=65+27*cos(i*2);
      if(i%4){
        p('M-21 0V-'+h+'q18 -29 41 0V0Z','#3b446e',2.45,'#2a2a51');
        l('M-18 -3V-'+h+'Q7 -'+(h+22)+' 19 -'+h,'#799ab2',3);
        s(-12,-h+18,11,-h+17,'#63779a',3);
      }else{
        r(-8,-h-33,16,h+33,'#30365e');r(-23,-h,46,13,'#30365e');r(-9,-h-33,2,h+33,'#738fa6');
      }
      c.restore();
    }
    for(let i=0;i<32;i++){
      const x=i*40+14,y=i<14||i>17?355+7*sin(i*.5):423;
      s(x,493,x,y,indigo,5);
      v([x-8,y+5,x,y-13,x+8,y+5,x,y+10],indigo);
    }
    for(let i=0;i<2;i++){
      const x=i?739:499;
      c.save();c.translate(x,0);c.scale(i?-1:1,1);
      l('M-510 382H14M-510 413H14M14 446V313Q56 253 109 250',indigo,7);
      r(-12,311,42,183,'#4e4b75',edge,3);r(-9,316,10,170,'#878093');
      r(-18,313,53,16,indigo,edge,2);r(-10,315,41,3,brass);
      p('M-15 309L11 283L35 309Z','#3f375a',2);
      s(18,298,54,252,indigo,4);
      r(38,225,20,36,indigo,edge,3);r(40,232,15,20,brass);
      r(-8,362,7,10,'#dfa86c');
      c.restore();
    }
    for(const x of [198,1177]){
      l('M'+x+' 306q18 1 36 7l13 -1',edge,4);
      r(x-13,303,26,31,indigo,edge,2);r(x-9,309,18,16,brass);r(x-2,308,3,18,indigo);
    }
    for(let i=0;i<28;i++){
      const x=20+45*i,y=486;
      e(x,y,41,21,'#2e4663');e(x-13,y-17,25,11,'#385977');
      v([x-35,y-5,x-36,y-50,x-10,y-21,x+1,y-22,x+20,y-52,x+13,y-13,x+1,y+2],'#355371');
    }
    r(0,489,1280,31,'#334965');r(0,492,1280,6,'#54768c');
    haze(c,'#759eb1',.58,274);
  }
  function cemetery(c,a,n){
    const {time,hit}=a;
    const k=sin(time*.61+n);
    const {s}=pen(c);
    for(let i=0;i<4;i++){
      const x=174+i*290+k*48;
      global.District.haze(c,x,464+(i%2)*31,294,39,.33);
    }
    const start=(n%2?1177:198);
    const x=start+sin(time*2.7)*3;
    halo(c,x,318,64,'#ffd56d',.56+.09*k);
    for(let j=0;j<5;j++){
      const q=hit<2?hit:0,y=263+sin(.73*time+j*3)*8;
      const bx=203+j*29-q*(70+j*7),by=y-j*10-Math.sqrt(q)*73;
      const f=1+3*sin(time*6+j);
      s(bx,by,bx+5,by+f,edge,2);s(bx+5,by+f,bx+10,by,edge,2);
    }
  }
  register('downtown',{speed:.28,top:'#1f2758',far:graveSky,wall:stones,live:cemetery});

  // The return to the port is a cold blue pre-dawn. The low beacon and
  // swinging cargo distinguish the working quay from the opening pier.
  function portSky(c){
    const {p,r,g,s,e,v}=pen(c);
    sky(c,['#273867','#7b6f9c','#ffbe82','#ffe49a','#82698c','#b9788b'],923,248,62);
    city(c,363,['#a7788e','#75678a','#ffc878','#f79273'],21);
    for(let i=0;i<4;i++){
      const x=28+i*320,y=211-42*sin(i*1.6);
      c.save();c.translate(x,y);
      v([5,138,20,0,33,0,21,148],'#56446d');
      r(18,16,241,16,'#685476');
      s(21,8,198,-43,'#594768',4);s(19,5,119,57,'#45395c',3);
      v([16,27,5,1,39,-27,46,19],'#5e4d72');
      latches(c,68,31,158,9,10);
      c.restore();
    }
    r(0,359,1280,161,g(0,359,0,498,'#756b8d','#37658a','#254368'));
    for(let i=0;i<16;i++){
      const x=931-i*5+sin(i*4.5)*39,y=362+i*8.6;
      v([x-70,y,x+44,y-3,x+121,y,x+16,y+3],i%3?'#eba57a':'#d58c75');
    }
    p('M17 339L174 348L213 312L301 314L354 348L529 327L504 384L61 384Z','#43385e',2.45,edge);
    r(258,287,40,58,'#43385e');r(252,285,53,9,'#a2545d');
    for(let j=0;j<7;j++){
      e(137+j*48,365,6,6,edge);e(136+j*48,364,4,4,j%3?brass:'#8c7c97');
    }
    s(404,328,404,245,edge,4);s(261,298,404,246,edge,2);s(399,245,507,332,edge,2);
    r(0,385,1280,36,g(0,385,0,421,'#55447474','#40608b00'));
  }
  function latches(c,x,y,w,h,n){
    const {r}=pen(c);
    for(let i=0;i<n;i++)r(x+i*w/n,y,w/n*.36,h,'#332e54c9');
  }
  function box(c,x,y,w,h,col,mid){
    const {r,v,s}=pen(c);
    r(x,y,w,h,col,edge,3);r(x+3,y+1,w-5,6,mid);
    r(x+4,y+h-14,w-10,9,'#3329488d');
    for(let i=0;i<9;i++){
      const b=x+16+i*(w-26)/9;
      v([b,y+14,b+6,y+14,b+5,y+h-20,b,y+h-17],'#3223445e');
      s(b+6,y+14,b+6,y+h-21,mid,1.66);
    }
    const a=x+w;
    v([a,y,a+26,y+12,a+26,y+h-5,a,y+h],indigo,edge,3);
    r(x+w-47,y+12,27,22,'#f1bc8e',indigo,1.4);
    s(x+w-42,y+23,x+w-27,y+23,edge,3);
  }
  function quay(c){
    const {p,r,v,l,s,e}=pen(c);
    r(0,446,1280,75,'#454469');r(0,448,1280,8,'#918099');
    for(let x=0;x<1280;x+=160){
      s(x,474,x+76,474,'#b57666',4);
      s(x+97,502,x+124,460,indigo,3);
      for(const o of [4,27])s(x+o,492,x+o+11,485,'#e0a674',4);
    }
    for(const x of [67,462,1189]){
      r(x-17,412,31,47,'#473851',edge,2);e(x,412,22,6,edge);e(x,410,19,4,brass);
      l('M'+x+' 420q42 15 69 44',indigo,8);
      l('M'+x+' 420q42 15 69 44','#ae806e',4);
    }
    s(67,417,67,446,indigo,5);e(67,412,7,5,cream);
    e(462,412,7,5,cream);
    box(c,128,330,200,119,'#ae4f53','#f07e4d');
    box(c,120,236,207,94,'#3e5b7a','#839bac');
    box(c,870,341,204,107,'#436983','#7da7a2');
    box(c,899,263,178,78,'#b4564e','#ff9254');
    // Cross-braced crane and black pulley. The hanging container is animated.
    p('M602 447L672 124L725 124L832 447H782L695 211L648 447Z','#94516a',4,edge);
    p('M606 447L676 134H690L636 447Z','#e4744e');
    s(649,412,766,307,edge,14);s(747,406,669,305,indigo,13);
    r(370,117,470,40,'#97556e',edge,3);r(375,119,463,8,'#f4884d');
    for(let i=0;i<12;i++){
      const x=376+37*i;
      v([x,129,x+18,151,x+36,129],indigo);
    }
    r(754,92,74,108,'#6e4668',edge,3);
    for(let j=0;j<4;j++)r(761,113+19*j,59,12,indigo);
    l('M373 116L678 32L828 94M572 115L678 32L698 117',indigo,4);
    r(466,153,108,70,'#bb5d49',edge,3);
    r(475,162,94,38,'#41446d',edge,3);r(507,165,5,37,edge);
    v([512,163,562,164,543,193,512,197],'#e49861');
    r(466,204,117,8,brass);
    r(681,134,25,240,'#3c365c');
    for(let y=147;y<380;y+=13)r(685,y,16,4,'#af7782');
    r(0,503,1280,17,edge);r(0,506,1280,6,'#80657b');
    haze(c,'#797ea6',.53,291);
  }
  function portLive(c,a){
    const {time,hit}=a;
    const k=sin(time*1.1)*.067+Math.max(0,1-hit*.45)*sin(hit*7)*.15;
    c.translate(411,151);c.rotate(k);
    const {s}=pen(c);
    s(0,0,0,63,edge,3.8);s(0,61,-56,90,indigo,2.4);s(0,61,55,90,indigo,2.4);
    c.drawImage(layer('harbor-cargo',175,89,ctx=>box(ctx,3,3,139,82,'#a15052','#f58a5b')),-70,88);
  }
  register('docks',{speed:.34,top:'#273867',far:portSky,wall:quay,live:portLive});

  function armySky(c){
    const {r,v,l,p}=pen(c);
    sky(c,['#472f5a','#c04758','#ff8051','#ffc462','#913c59','#d04d5d'],698,188,82);
    city(c,428,['#ac5669','#743e61','#ff9360','#ec7658'],143);
    for(let i=0;i<9;i++){
      const x=i*157,y=371+54*sin(i*1.9);
      v([x-101,431,x-44,y-27,x-36,y-77,x+22,y-45,x+122,420],'#593959');
      for(let j=0;j<3;j++){
        const s=x+46*j,k=y+sin(j*3.1+i)*46;
        p('M'+s+' '+k+'l-35 47l25 -7l-43 55h93l-27 -44l25 9Z','#543652');
      }
    }
    r(0,410,1280,121,'#573954');
    l('M0 430L482 438L954 422L1280 430','#b7605c',8);
  }
  function camp(c){
    const {r,v,p,e,l,s}=pen(c);
    for(let j=0;j<15;j++){
      const x=j*92;
      r(x,264,9,198,indigo);s(x+4,266,x-4,244,indigo,6);
      l('M'+(x-4)+' 244q52 14 92 0',indigo,1.8);
      for(let z=0;z<3;z++){
        const a=x+z*28+6;
        s(a,247,a+6,256,indigo,1.75);s(a,255,a+7,248,indigo,1.65);
      }
    }
    for(let j=0;j<6;j++)r(0,267+j*25,1280,2,'#48345199');
    p('M36 449L38 311L179 215L373 263L414 315L421 448Z','#724960',3,indigo);
    v([38,313,179,215,356,264,412,313,248,317,195,264,175,264,127,322],'#995865');
    v([52,442,56,313,180,228,124,326,122,442],'#bd6663');
    v([114,442,175,288,197,288,245,439],indigo,edge,3);
    s(178,219,315,344,indigo,3);
    v([177,273,197,279,219,319,254,369,207,362],'#61405e');
    r(294,341,63,41,'#473351',indigo,2);r(302,350,48,13,'#dc8060');
    // Scanner tower and a high folding stop arm.
    r(600,214,21,245,indigo);r(791,213,18,215,indigo);
    r(550,152,290,64,'#6d4762',edge,4);
    for(let i=0;i<8;i++)r(567+i*33,163,25,35,i%3?'#493956':'#d58168',edge,2);
    v([519,152,578,112,806,112,858,152],'#443654',edge,3);
    r(546,150,297,6,'#fd916b');r(563,214,251,10,'#ec7a58',edge,2);
    s(702,113,702,25,indigo,4);
    r(588,260,32,28,indigo,edge,2);e(603,274,10,9,brass);
    p('M885 436L1001 111L1020 118L907 450Z','#e35951',3);
    for(let j=0;j<7;j++){
      const x=893+17*j,y=410-48*j;
      v([x,y,x+6,y-19,x+27,y-12,x+20,y+4],cream);
    }
    r(0,443,1280,78,'#614365');
    box(c,971,354,205,101,'#566078','#829091');
    box(c,1017,262,162,92,'#814451','#b86858');
    r(684,338,142,107,'#865264',indigo,3);
    r(701,348,104,75,'#c7a9a0',indigo,2);
    r(743,354,21,60,'#ca4946');r(724,376,59,19,'#ca4946');
    r(0,491,1280,29,indigo);r(0,494,1280,8,'#bc706e');
    for(let x=4;x<1280;x+=70)v([x,481,x+38,481,x+58,468,x+20,468],'#9c586a');
    haze(c,'#996e89',.55,264);
  }
  function campLive(c,a,n){
    const {time,alarm,shot}=a;
    const {v,s}=pen(c);
    const y=212+sin(time*2.7+n)*7;
    const dx=710+sin(.87*time)*257;
    v([597,270,607,270,dx+127,479,dx-68,479],alarm<5?'#ff634042':'#ffce7628');
    halo(c,602,271,65,'#ffb74e',.43);
    s(703,47,757,49,'#592544',3);
    v([704,32,752,32,762,39,808,35+y-212,780,50,807,59+y-211,778,65,765,57,723,65,704,62],'#c12339',edge,2);
    if(alarm<5||shot<.18)halo(c,831,181,64,'#ff421c',.66+.3*cos(time*11));
    if(n%2===0)shadow(c,322,414,21,65,'#57314ab3');
  }
  register('quarantine',{speed:.288,top:'#472f5a',far:armySky,wall:camp,live:campLive});
})(window);
