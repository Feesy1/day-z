// A rolling mill behind the fire shutters. A billet travels into view,
// stops under the press, then leaves with a larger footprint. The crank,
// delivery rollers, platen and bloom follow a single mechanical phase.
(function(global){
  'use strict';
  const D=global.District,S=global.SetPiece,M=global.Machinery;
  const {oval,path,line,mod,glow,shaft,seed,clamp}=D;
  const {block,layer,grad,weather}=S;
  const {sin,cos,min,max,PI}=Math;
  const ink='#0e1420',metal='#333444',rim='#78696a';
  const frame=new S.Room();
  function stone(c,w,h){
    const r=seed(147);
    const tone=['#3c3438','#31333d','#37323c','#473439'];
    for(let i=0;i<16;i++){
      const y=i*19;
      for(let x=i%2?-21:0;x<w;x+=42){
        block(c,x,y,42,19,tone[~~(r()*4)],'#191824',1.8);
        if(r()>.44)line(c,x+2,y+2,x+19,y+1,'#76564e',1.1);
        line(c,x+4,y+17,x+39,y+17,'#171725',.72);
      }
    }
    block(c,0,0,w,h,grad(c,0,0,0,h,'#10152288','#1c172566','#ff67253a'));
    path(c,[92,h,92,102,121,55,297,55,330,97,330,h],ink,'#6e463d',6);
    path(c,[115,h,114,122,135,81,285,81,307,125,307,h],
      grad(c,0,72,0,h,'#271a26','#632922','#c35220','#eb812f'),ink,5);
    for(let x=129;x<307;x+=22){
      block(c,x,129,8,h-129,'#352932',ink,2.4);
      line(c,x-1,132,x+2,h,'#ec7336',1.7);
    }
    for(const x of [51,359]){
      block(c,x,0,22,h,metal,ink,2.9);line(c,x+5,0,x+5,h,rim,1.9);
      for(let y=21;y<h;y+=46)M.bolt(c,x+10,y,6,1);
    }
    line(c,17,7,398,7,rim,4.1);
    weather(c,w,h,148,1744,'#ffb16d26','#07152382');
  }
  function lip(c,w,h){
    const shade=grad(c,0,0,0,h,'#52434a','#292735','#181827','#3a2f35');
    block(c,1,1,w-2,h-2,shade,ink,3.8);
    block(c,6,5,w-13,5,'#625556');
    block(c,7,11,w-14,4,ink);
    for(let x=0;x<w-37;x+=48){
      M.bolt(c,x+27,10,5.1,1);
      block(c,x+5,17,43,6,'#423640',ink,1.8);
    }
    line(c,4,h-4,w-2,h-4,'#8e5940',1.9);
    weather(c,w,h,367,416,'#deb68c41','#0a132855');
  }
  function ram(c,w,h){
    const metal=grad(c,2,6,0,h,'#76615d','#42414d','#2d2b37','#201827','#55362e');
    block(c,2,1,w-3,h-2,metal,ink,4);
    block(c,8,7,w-16,h-23,'#21202d',ink,2.2);
    for(let i=0;i<10;i++){
      const x=22+16*i;
      path(c,[x,10,x+11,10,x+1,h-18,x-10,h-18],'#b77434',ink,1.2);
    }
    for(const x of [9,w-9]){
      M.bolt(c,x,8,5.4,1);
      M.bolt(c,x,h-11,4.6,1);
    }
    line(c,9,h-7,w-6,h-7,'#8f5e4d',2.2);
    line(c,13,h-3,w-12,h-3,'#fd8c33',1.7);
    weather(c,w,h,541,436,'#c7afa239','#0c132583');
  }
  function post(c,w,h){
    block(c,3,1,w-6,h-1,grad(c,3,8,w,0,'#1d1b27','#66504a','#49434a','#282a38','#151623'),ink,3.1);
    block(c,13,5,21,h-16,'#292734',ink,1.7);
    line(c,15,7,15,h-12,rim,1.7);
    for(let y=12;y<h-16;y+=37){
      for(const x of [8,w-8])M.bolt(c,x,y,4.1,1);
      if(y%3)path(c,[15,y+4,32,y+4,19,y+16],'#171826');
    }
    for(const y of [2,68,h-47]){
      block(c,1,y,w-2,25,metal,ink,2.5);
      line(c,3,y+2,w-5,y+2,'#76625a',2);
      M.bolt(c,9,y+13,5.9,1);
      M.bolt(c,w-9,y+13,5.9,1);
    }
    weather(c,w,h,764,344,'#fda47535','#11131e8d');
  }
  function supports(c,f,x,y,w,h){
    const p=layer('millColumn',47,335,post);
    for(const u of [x,x+w]){
      const a=u-22;
      f.slab(a,y,44,h,30,76,metal,'#201e2b','#88503a',ink);
      f.print(p,a,y,-46,44,h);
      f.slab(a-9,y+h-31,63,29,44,106,'#3b333a','#252235','#62493f',ink);
      f.slab(a-3,y+h-14,53,9,0,66,'#141829',ink,'#514347',ink);
      for(const side of [-1,1])M.bolt(c,f.x(u+side*16,-62),f.y(y+h-22,-62),5,1);
      const hand=u===x?1:-1;
      f.bar(u+hand*14,y+11,41,u+hand*15,y+h-33,41,'#8b4637',3.3);
      f.bar(u+hand*56,y+34,8,u+hand*20,y+103,8,ink,15);
      f.bar(u+hand*56,y+34,8,u+hand*20,y+103,8,'#41404a',7);
    }
    f.slab(x-28,y-3,w+57,34,11,57,'#252434','#1c1926','#7c6360',ink);
    f.print(layer('millBand',420,34,lip),x-28,y-3,-47,w+57,34);
  }
  function chamber(c,f,x,y,w,h,n){
    const end=854,b=y+h,mid=x+w*.5;
    f.open(x,y,w,h);
    block(c,x,y,w,h,'#191826');
    f.print(layer('brickHearth',422,301,stone),x,y,end,w,h);
    const wall=grad(c,0,y,0,b,'#171828','#35313c','#311c28','#522822','#331820');
    const floor=grad(c,0,f.y(b,end),0,b,'#ad4b27','#723523','#1a1927');
    f.surround(x,y,w,h,0,end,wall,'#121826',floor,ink);
    for(const side of [-1,1]){
      const u=mid+side*(w*.5-5);
      for(let i=0;i<7;i++){
        const v=179+27*i;
        f.bar(u,v,0,u,v,end,'#151324',1.67);
        f.bar(u,v+1,0,u,v+1,end,'#96625158',.98);
      }
      f.bar(u,y+51,1,u,y+51,end,ink,16);
      f.bar(u,y+52,1,u,y+52,end,'#473442',11);
      f.bar(u,y+54,1,u,y+54,end,'#a6704f',2.4);
      f.bar(u,y+193,1,u,y+193,end,'#ac5933',4.4);
    }
    for(let i=4;i>=0;i--){
      const z=111+i*167;
      for(const u of [x+18,x+w-18]){
        f.slab(u-12,y+11,25,h-11,z,29,'#3a3541','#201827','#744330',ink);
        f.bar(u-3,y+28,z-29,u-3,b,z-29,'#895442',2.4);
        f.panel(u-6,y+82,11,59,z-29,'#dd8147',ink);
      }
      f.bar(x+14,y+27,z,x+w-17,y+27,z,ink,12);
      f.bar(x+12,y+26,z,x+w-13,y+26,z,'#63504e',4);
      f.bar(x+16,b,z,x+w-17,b,z,ink,4.3);
    }
    const u=f.x(mid,end-18),v=f.y(b-55,end-18);
    glow(c,u,v,343,294,'#ff6428',.74+.09*cos(f.t*4));
    f.shut();
  }
  function press(c,f,x,y,w,h,t,sparks){
    const mid=x+w*.5,b=y+h;
    const age=mod(t,5),warm=f.d.heat;
    const press=clamp(min((age-1.6)*2.4,(2.75-age)*1.84));
    const k=press*press*(3-2*press);
    const squeeze=clamp((k-.84)/.16);
    const spread=clamp((age-1.89)*8.5);
    const feed=clamp(age/1.49);
    const out=clamp((age-2.94)/1.77);
    const z=284+478*(1-feed*(2-feed))-206*out*out;
    const radius=49+28*spread;
    const drive=feed*12+out*6;
    const ground=b-61,mouth=284;
    // Keep the billet and bottom edge of the ram tangent at impact.
    const bottom=ground-(114-98*k);
    const thickness=min(32-spread*16,ground-bottom);
    f.open(x-12,y,w+24,h);
    f.panel(mid-142,ground,284,70,6,'#242333',ink);
    f.bar(mid-133,ground+39,6,mid+133,ground+39,6,'#151826',17);
    for(let i=12;i>=0;i--){
      const a=i*60+38;
      f.face(mid-119,ground,mid+119,ground,a,a+42,metal,ink);
      f.bar(mid-116,ground,a,mid+116,ground,a,'#262635',8);
      f.bar(mid-115,ground,a+18,mid+115,ground,a+18,'#867466',2.4);
      f.bar(mid-88,ground,a+27,mid+88,ground,a+27,'#ab5837',2);
    }
    for(const dir of [-1,1]){
      const u=mid+dir*111;
      f.bar(u,ground-1,15,u,ground-1,746,ink,8);
      f.bar(u,ground-3,15,u,ground-3,746,'#bc633a',2);
      f.slab(u-12,y+7,25,ground-y,390,201,metal,'#222330','#77594d',ink);
      f.bar(u+6,y+51,189,u+6,ground,189,rim,3);
      f.bar(u-6,y+51,189,u-6,ground,189,'#171725',4);
      M.bolt(c,f.x(u,190),f.y(ground-32,190),6.7,1);
    }
    f.slab(mid-120,y+9,240,54,378,223,metal,'#201e2a','#6a4b41',ink);
    f.print(layer('millBand',420,34,lip),mid-120,y+21,154,240,36);
    // The flywheels sit under the first roller.
    for(const u of [mid-88,mid+88]){
      const a=f.x(u,0),b=f.y(ground+26,0);
      oval(c,a,b,24,24,ink);
      oval(c,a,b,19,19,'#664c40');
      for(let j=0;j<4;j++){
        const angle=j*PI*.5+drive;
        line(c,a+cos(angle)*5,b+sin(angle)*5,a+cos(angle)*17,b+sin(angle)*17,ink,5.4);
      }
      M.bolt(c,a,b,9,1);
    }
    f.bar(mid-56,ground+19,0,mid+56,ground+19,0,ink,12);
    f.bar(mid-56,ground+18,0,mid+56,ground+18,0,'#2d3242',5);
    const glowX=f.x(mid,z),glowY=f.y(ground,z);
    c.save();c.globalAlpha=clamp(min(age,4.87-age)*5);
    f.slab(mid-radius,ground-thickness,2*radius,thickness,z+62,124,
      '#dc5224','#a33420','#ffb33f','#973124','#542027');
    f.bar(mid-radius,ground-thickness,z-62,mid+radius,ground-thickness,z-62,'#ffec7c',3.3);
    glow(c,glowX,glowY-6,213+57*spread,147,'#ff6926',.81);
    glow(c,glowX,glowY-3,152,42,'#ffc347',.71);
    c.restore();
    for(const side of [-1,1]){
      const x=mid+side*47;
      f.slab(x-12,y+58,24,bottom-41-y-58,mouth,62,'#4d5155',ink,'#78614a',ink);
      f.bar(x-3,y+60,222,x-3,bottom-43,222,'#bec0ab',5);
    }
    f.slab(mid-97,bottom-51,194,51,356,152,metal,'#241d26',rim,ink);
    f.print(layer('ram',194,49,ram),mid-97,bottom-50,204,194,49);
    if(!f.d.reduced&&squeeze>.01){
      for(const side of [-1,1])sparks(c,glowX+side*62,glowY-3,age+side*31,9,squeeze);
    }
    glow(c,glowX,glowY,337,193,'#ff6434',.43*squeeze+warm*.21);
    f.shut();
  }
  function trough(c,f,x,y,w,h,t,sparks){
    const mid=x+w*.5,b=y+h;
    const temp=.74+.13*sin(t*4.25)+f.d.heat*.2;
    const base=350,z=521;
    f.open(x,y,w,h);
    // The barge of liquid metal drains along a channel to a refractory well.
    f.face(mid-85,b-39,mid+85,b-39,37,721,'#cd4d23',ink);
    f.face(mid-52,b-39,mid+59,b-39,37,721,'#ffad38');
    for(let j=0;j<14;j++){
      const a=mod(26*j+t*78,598)+42;
      const u=mid-35+16*sin(t*2.7+j*21);
      f.bar(u,b-39,a,u+24+32*cos(t+j*.42),b-39,a,'#fff37c',1.8);
    }
    for(const s of [-1,1]){
      const v=mid+s*95;
      f.face(v,b-83,v,b-34,32,710,'#874029',ink);
      f.face(v,b-83,v+s*21,b-83,32,710,'#945034',ink);
      f.bar(v,b-79,31,v,b-79,699,'#ffc14c',3);
    }
    f.panel(mid-143,b-58,286,64,26,'#36242a',ink,2.1);
    for(let i=0;i<5;i++){
      const x=mid-133+54*i;
      f.slab(x,b-46,47,51,22,28,'#432b2e','#291d26','#67372d',ink);
      f.panel(x+7,b-42,31,34,-6,metal,ink);
    }
    f.bar(mid-136,b-58,26,mid+135,b-58,26,'#d47743',3);
    for(let j=0;j<3;j++){
      const a=mod(t*.32+j/3,1),v=mid+45*sin(6.3*a);
      D.mist(c,f.x(v,221),f.y(b-93,262)-a*98,85+139*a,91+123*a,.5*(1-a));
    }
    glow(c,f.x(mid,z),f.y(base,z),353,251,'#ff7b32',temp);
    glow(c,f.x(mid,97),f.y(b-84,97),213,86,'#fc5b27',.72);
    if(!f.d.reduced)sparks(c,f.x(mid,205),f.y(b-79,205),t,11,.73);
    f.shut();
  }
  S.forging=(c,d,p,t,sparks)=>{
    const f=frame.set(c,d,p);
    const n=mod(p.j,4),x=435,y=110,w=418,h=328;
    const stamp=n===1;
    const stationary=d.quiet?1.16:t;
    if(stamp||n===3){
      chamber(c,f,x,y,w,h,n);
      if(stamp)press(c,f,x,y,w,h,stationary,sparks);
      else trough(c,f,x,y,w,h,stationary,sparks);
      supports(c,f,x,y,w,h);
      glow(c,672,408,429,156,'#ff632b',stamp?.13:.34);
    }else{
      // The old furnace door is behind a pair of steel shoes.
      for(const u of [497,887]){
        const sign=u===497?1:-1;
        f.slab(u-17,320,31,118,0,59,metal,'#271d2a','#78604c',ink);
        f.print(layer('millColumn',47,335,post),u-17,320,-59,32,119);
        f.slab(u-23,406,46,29,15,85,'#453538',ink,'#75584d',ink);
        f.bar(u,318,-43,u+sign*64,431,-43,ink,11);
        f.bar(u,318,-43,u+sign*64,431,-43,'#704537',6.3);
      }
    }
    frame.c=frame.d=frame.p=null;
    return n;
  };
})(window);
