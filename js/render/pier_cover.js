// The crossing outside Pier 04. Draw the far shore and the pier once
// for the current camera. The two planes scroll by different amounts.
// Positions at the actor plane use the same perspective as the boards.
(function(global){
  'use strict';
  const D=global.District,S=global.SetPiece;
  const {path,line,oval,glow,seed,clamp}=D;
  const {grad,block}=S;
  const {min,max,sin,cos,abs,PI}=Math;
  const ink='#111322',stone='#202737',wine='#35263a';
  const tones=[
    {sky:['#44355c','#7e4569','#d76368','#ff8450','#ffb764'],haze:'#ff9666',lamp:'#ffb050',
      cloud:'#673c5a',far:'#9e5d6c',bank:'#4e4c6b',water:'#1c4663',ray:'#ffed84'},
    {sky:['#122f45','#3d6175','#9d9792','#e1b06d','#ffbf6b'],haze:'#c37c4b',lamp:'#ff9245',
      cloud:'#253143',far:'#724454',bank:'#312c3e',water:'#223044',ray:'#ffd07f'},
    {sky:['#0d162d','#45395c','#945065','#cf7048','#ffca73'],haze:'#e25d35',lamp:'#ff9129',
      cloud:'#382638',far:'#6d3944',bank:'#3f2536',water:'#211427',ray:'#ffa858'},
    {sky:['#0a1427','#25384c','#476286','#638099','#fea261'],haze:'#b5755e',lamp:'#ff7449',
      cloud:'#181f34',far:'#524967',bank:'#2c3049',water:'#132842',ray:'#e5f3ff'},
    {sky:['#070c19','#1e384a','#3e6375','#2a908f','#a1ffc3'],haze:'#4cceae',lamp:'#f36640',
      cloud:'#142032',far:'#345163',bank:'#21253c',water:'#0a2133',ray:'#8cffe1'},
  ];
  const paths=new Map();
  function pen(c,d,f,k,w=1){
    let p=paths.get(d);
    if(!p){p=new Path2D(d);paths.set(d,p);}
    if(f){c.fillStyle=f;c.fill(p);}
    if(k){c.strokeStyle=k;c.lineWidth=w;c.stroke(p);}
    return p;
  }
  function world(w,portrait,day,r){
    const act=day<=1?0:day<9?1:day<19?2:day<27?3:4;
    const sun=portrait?w*.537:w*.693;
    const cy=332,eye=289,lens=max(1075,w*.81);
    const yaw=.113,cx=(portrait ? .51:.695)*w;
    const sn=sin(yaw),cs=cos(yaw);
    const scale=clamp(w/(portrait?776:1212));
    return {
      w,portrait,r,act,sun,cy,eye,lens,cx,sn,cs,ink:tones[act],scale,
      project(x,z,up=0){
        const d=lens/(lens-x*sn+z*cs);
        return {x:cx+(x*cs+z*sn)*d,y:cy+(eye-up)*d,d};
      },
      at(x,z,up=0){
        const dx=x-cx;
        return this.project((dx*lens+z*(dx*cs-lens*sn))/(cs*lens+dx*sn),z,up);
      },
    };
  }
  function sheet(v,y,h){
    const c=D.layer(Math.ceil((v.w+54)*v.r),Math.ceil(h*v.r));
    c.setTransform(v.r,0,0,v.r,27*v.r,-y*v.r);
    c.lineJoin='round';c.lineCap='round';
    return c;
  }
  // Banked clouds. Dark closures sit under a translucent ochre lining.
  function cirrus(c,v,x,y,s,r){
    const {ink:p}=v;
    c.save();c.translate(x,y);c.scale(s,abs(s));
    const cloud=grad(c,0,-94,8,2,p.cloud,'#743d51',p.haze);
    pen(c,'M215 -218 H595 V-57 Q560 -34 512 -49 Q471 -32 424 -43 Q360 -13 321 -19 C302 3 253 7 211 -1 Q177 -16 143 -10 Q114 0 61 -6 Q34 -2 -1 -14 Q26 -25 43 -23 Q68 -54 108 -54 Q125 -76 151 -86 Q138 -116 227 -137Z',cloud);
    pen(c,'M224 -209 H591 V-69 Q551 -46 509 -62 Q476 -37 424 -54 Q395 -35 350 -31 Q318 -42 301 -25 C268 0 231 -1 204 -15 Q172 -28 131 -17 Q74 -1 41 -17 L12 -15 Q37 -21 54 -20 Q74 -49 113 -46 Q133 -73 162 -79 Q168 -129 249 -129Z',p.cloud);
    pen(c,'M191 -101 Q207 -117 252 -123 Q264 -109 281 -105 Q268 -112 272 -94 Q344 -76 399 -84 Q493 -54 586 -98 L586 -220 H283Z','#1b192d65');
    pen(c,'M39 -19 Q104 -8 146 -25 Q200 -24 226 -10 Q249 -5 272 -12 Q241 0 199 -15 Q166 -27 111 -12 L55 -10Z',p.far);
    pen(c,'M304 -28 Q309 -38 348 -34 Q333 -40 321 -37 L302 -31Z M386 -40 Q410 -61 457 -54 L432 -56 L422 -62Z',p.far);
    for(let i=0;i<38;i++){
      const a=r()*352+188,b=-r()*68-55;
      const length=5+r()*39;
      path(c,[a,b,a+length,b-r()*4,a+length*.3,b+1.6],'#17142765');
    }
    c.restore();
  }

  function sky(c,v){
    const {sun:x,cy,w,ink:p,act}=v;
    const rand=seed(16871);
    block(c,-35,-5,w+70,cy+100,grad(c,0,0,0,cy+22,...p.sky));
    const y=act===3?148:act===4?162:236;
    const r=act===3?33:act===4?68:74;
    const aura=act===3?'#aaf4ff':act===4?'#64ffd2':'#ffb74a';
    glow(c,x,y,775,566,aura,act===0?.34:.56);glow(c,x,y,382,343,p.ray,act===0?.26:.42);
    oval(c,x,y,r,r,grad(c,0,y-r,0,y+r,p.ray,act===3?'#9eb4da':act===4?'#f6ffe4':'#ffdc7f'));
    oval(c,x,y,r-3,r-3,p.ray+'ab');
    // Fine halftone and hand-broken streaks at the edges of the light.
    for(let j=0;j<90;j++){
      const px=rand()*(w+100)-50,h=86+rand()*224;
      const a=rand()*89+9;
      path(c,[px,h,px+a*.23,h-rand()*3,px+a,h-1,px+a*.67,h+1],
        rand()>.49?p.ray+(act===0?'3e':'62'):p.far+'42');
    }
    for(let j=0;j<6;j++){
      const u=x+(j%2?1:-1)*r*(.94+.08*rand()),h=y+j*5.87+16;
      const d=(j%2?-1:1)*r*(1.17-.52*rand());
      path(c,[u-d*.44,h-2,u+d,h-1,u+d*.34,h+3,u-d*.32,h+3.1],p.haze+'5a');
    }
    // A diagonal break in the overcast frames the actors.
    const rad=min(w*.24,231);
    cirrus(c,v,x-rad*.56,108, -1.32,rand);
    cirrus(c,v,x+rad*.37,55,1.43,rand);
    c.save();c.globalAlpha=.72;
    cirrus(c,v,x-rad*1.6,167,-.92,rand);cirrus(c,v,x+rad*1.27,149,1.05,rand);
    c.restore();
    for(let i=0;i<12;i++){
      const px=x+(i%2?-1:1)*(119+rand()*w*.36),h=104+rand()*133;
      const a=rand()*78+17;
      path(c,[px-a,h+3,px-13,h-6,px+9,h-7,px+a,h,px+23,h+3],p.cloud+'78');
      line(c,px-21,h+4,px+30,h+4,p.haze,1.6);
    }
    // Storm shafts recede towards the waterline.
    for(let i=0;i<6;i++){
      const pos=x-199+rand()*440,h=133+rand()*65;
      const width=10+rand()*110;
      path(c,[pos,h,pos+width,h-12,pos+width-117,cy+14,pos-117,cy+14],
        grad(c,0,h,0,cy+14,p.ray+'00',p.ray+'20'));
    }
  }

  function town(c,v,shift,k,tone,near){
    const {w,sun,cy,ink:p}=v,r=seed(shift);
    const y=cy+16;
    c.save();c.translate(sun,y);c.scale(k,k);
    let at=-(sun+47)/k;
    const end=(w-sun+42)/k;
    while(at<end){
      const size=26+r()*81,h=(48+r()*157)*(.63+.45*min(1,abs(at)/236));
      const b=min(19,size*.24);
      const side=at>0;
      block(c,at,-h,size,h+6,tone);
      block(c,side?at:at+size-b,-h,b,h,side?p.haze+'30':'#09101a31');
      block(c,at+size*.28,-h-9,size*.46,9,tone);
      if(r()>.66){
        const x=at+r()*size;line(c,x,-h-2,x,-h-27,tone,1.9);
        line(c,x-4,-h-20,x+4,-h-20,tone,1.15);
        oval(c,x,-h-28,1.3,1.3,p.lamp);
      }
      for(let j=13;j+6<h;j+=near?16:21){
        for(let i=side?b+4:6;i<size-(side?5:b+4);i+=near?11:15){
          const n=r();
          if(n>.59)block(c,at+i,-h+j,5,7,n>.91?'#ffbf6aab':'#16142b70');
        }
      }
      if(near){
        line(c,at-2,-h,at+size+2,-h,ink,3.8);
        for(let j=22;j<h-9;j+=28)line(c,at,-h+j,at+size,-h+j,ink+'72',2.2);
      }
      at+=size+r()*9-3;
    }
    c.restore();
  }

  // The clock tower seen across the playable pier. Different projections
  // on the two faces, fixed time of the city's last broadcast.
  function clocktower(c,v,x,k){
    const {ink:p}=v;
    c.save();c.translate(x,v.cy+22);c.scale(k,k);
    const body=grad(c,-20,-215,15,-26,'#664350','#4d3545','#2a293c');
    path(c,[-49,0,-49,-166,-32,-178,-31,-260,15,-264,32,-252,33,-176,52,-159,57,0],body,ink,2.4);
    path(c,[-48,-165,-30,-173,-29,-257,-16,-255,-22,-161,-20,1,-49,0],p.far);
    path(c,[14,-262,32,-254,32,-170,50,-161,52,1,13,1],'#252033');
    path(c,[-39,-257,-15,-301,-12,-313,6,-308,37,-252,13,-259],stone,ink,2.35);
    path(c,[-38,-258,-15,-302,-7,-307,-22,-260],p.far);
    for(let i=0;i<4;i++){
      const n=-21+i*10;
      line(c,n,-262,-9+3*i,-307,'#130e2299',1.8);
    }
    block(c,-15,-315,21,11,wine,ink,2);
    line(c,-5,-315,-5,-350,ink,3);
    oval(c,-5,-350,3.6,3.6,p.lamp);glow(c,-5,-350,34,34,p.lamp,.68);
    for(const d of [0,4,22,72,81]){
      path(c,[-37,-257+d,16,-261+d,35,-254+d,34,-249+d,16,-256+d,-36,-252+d],d===22?stone:ink);
      line(c,-37,-257+d,15,-261+d,p.haze,1.4);
    }
    for(let j=0;j<4;j++){
      const x=-25+10*j;
      block(c,x,-248,6,9,ink);
      block(c,x+1,-247,2,7,p.haze);
    }
    const u=-9;
    c.save();c.translate(u,-212);
    oval(c,0,0,21,23,ink);oval(c,0,0,18,19.5,'#974d34');
    oval(c,0,0,15,16.9,p.ray);
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      line(c,14*sin(a),15*cos(a),11*sin(a),12*cos(a),wine,1.38);
    }
    line(c,-2,2,7,-10,ink,2.3);line(c,1,-1,4,8,ink,2.9);oval(c,0,0,2.3,2.3,ink);
    glow(c,0,0,62,54,p.lamp,.35);
    c.restore();
    for(let j=0;j<7;j++){
      const u=-40+j*12;
      block(c,u,-151,7,137,ink);
      for(let row=0;row<8;row++){
        const top=-142+row*16;
        block(c,u,top,7,4,wine);
        if((row*7+j)%5===0)block(c,u,top+5,4,7,p.lamp);
      }
    }
    for(const side of [-1,1]){
      const x=47*side;
      block(c,x-4,-159,9,162,body,ink,1.6);
      line(c,x-4,-149,x-4,-28,p.haze,1.6);
      line(c,x-3,-158,x-4,-183,ink,1.65);
    }
    c.restore();
  }

  function stack(c,v,x,k){
    c.save();c.translate(x,v.cy+17);c.scale(k,k);
    const col=v.ink;
    path(c,[-19,0,-11,-238,13,-237,20,0],grad(c,-18,0,17,0,col.far,'#393146',ink),ink,2.82);
    for(let j=0;j<6;j++){
      const y=-239+36*j;
      const r=12+j*1.1;
      block(c,-r,y,2*r,5.3,ink);line(c,-r,y,r,y,col.haze,1.69);
      if(j%2)block(c,-r,y+7,2*r,15,'#af5e4366');
    }
    for(let i=0;i<30;i++)line(c,-8,-220+7*i,1,-220+7*i,ink,1.76);
    line(c,-7,-232,-7,-9,ink,1.8);line(c,2,-231,2,-9,ink,1.46);
    line(c,-11,-223,-31,-223,ink,3.7);
    line(c,-31,-222,-12,-197,ink,2.2);
    oval(c,0,-241,13,3,col.lamp);
    glow(c,1,-241,113,91,'#ff7429',.61);
    c.restore();
  }

  function lattice(c,v,x,k,flip){
    c.save();c.translate(x,v.cy+30);c.scale(k*flip,k);
    const iron='#362e42',red=v.ink.lamp;
    for(let j=0;j<7;j++){
      const y=-j*23-37;
      for(const d of [-1,1]){
        line(c,13*d,y-23,-13*d,y,iron,2.67);
        line(c,13*d,y-23,13*d,y,iron,5.2);
      }
      line(c,-13,y,13,y,iron,3);
    }
    path(c,[-32,-167,-32,-199,7,-199,25,-171,20,-158],iron,ink,2.6);
    block(c,-29,-194,12,15,'#a38565');
    line(c,10,-181,-135,-237,iron,6);
    line(c,0,-196,-135,-245,iron,3);
    line(c,-136,-246,-136,-210,iron,2);
    line(c,-127,-233,51,-175,iron,2.5);
    for(let i=1;i<13;i++){
      const u=-10*i;
      line(c,u,-195-i*3.46,u-6,-183-i*3.89,iron,1.6);
    }
    line(c,0,-195,-12,-231,iron,5.6);line(c,-11,-232,55,-170,iron,1.85);
    line(c,-11,-232,-135,-244,iron,1.9);line(c,-135,-237,-135,-148,iron,1.2);
    block(c,-141,-146,11,11,iron);
    block(c,44,-181,22,26,iron);
    oval(c,-135,-245,3.2,3.2,red);glow(c,-135,-245,32,31,red,.47);
    c.restore();
  }

  function oppositeBank(c,v){
    const {w,cy,ink:p,sun,act}=v;
    town(c,v,9231,.51,p.far,false);
    block(c,-31,cy-68,w+62,96,grad(c,0,cy-46,0,cy+21,p.haze+'00',p.haze+'c7'));
    town(c,v,137,.78,p.bank,false);
    if(act<2)clocktower(c,v,sun+(v.portrait?72:62),.82);
    else{
      for(let j=0;j<3;j++)stack(c,v,sun+94+46*j,j===1?1.06:.84);
      lattice(c,v,sun-84,.75,1);
    }
    lattice(c,v,sun-(v.portrait?124:312),.91,-1);
    lattice(c,v,w-49,.84,1);
    block(c,-29,cy-64,w+60,108,grad(c,0,cy-52,0,cy+36,p.haze+'00',p.haze+'95'));
    c.save();c.globalAlpha=.91;town(c,v,311,.411,'#272139',true);c.restore();
    for(let x=-32;x<w+28;x+=61){
      block(c,x,cy+11,8,70,wine,ink,1.9);
      block(c,x-8,cy+11,24,12,stone);
      line(c,x+7,cy+18,x+24,cy+41,ink,2.5);
    }
    block(c,-29,cy+9,w+59,8,wine,ink,2);
    line(c,-30,cy+10,w+30,cy+10,p.lamp+'80',1.5);
    glow(c,sun,cy-17,497,160,p.haze,.38);
  }
  function water(c,v){
    const {w,sun,cy,ink:p}=v;
    const r=seed(9514),level=cy+23;
    const port=v.act===0;
    block(c,-32,level,w+64,304,grad(c,0,level,0,level+221,
      port?'#546289':'#393349',port?'#305776':p.bank,port?'#244f69':'#243047',p.water,'#101827'));
    c.save();
    for(let i=0;i<1090;i++){
      const dx=r()*(w+66)-33;
      const d=r(),u=d*d;
      const y=level+u*204;
      const len=(3+u*56)*(r()+.31);
      const color=r()>.5?p.haze+(port?'34':'61'):(port?'#0c294577':'#0e122acc');
      path(c,[dx-len,y,dx,y-u*2.7-.58,dx+len*.73,y,dx-len*.38,y+1.1*u],color);
    }
    const a=grad(c,sun-136,0,sun+136,0,p.haze+'00',p.lamp+'29',p.haze+'ae',p.lamp+'3d',p.haze+'00');
    block(c,sun-136,level,272,228,a);
    for(let i=0;i<209;i++){
      const d=r(),u=d*d;
      const dx=sun+(r()+r()-1)*(.73+d)*95;
      const y=level+u*176;
      const len=(9+43*u)*r();
      line(c,dx-len,y,dx+len,y-.35,i%3?p.ray+'c4':p.lamp,1+u*4);
    }
    glow(c,sun,level+42,231,141,p.lamp,.31);
    c.restore();
  }

  function cutter(c,v){
    // K-4 moored in the lee of the clock. The bow and the cabin have
    // separate visible planes. The antenna carries the rescue light.
    const {ink:p}=v;
    const hull=grad(c,8,-61,0,9,'#522c30','#773131','#a0452c','#482936');
    path(c,[-111,-42,60,-45,116,-64,97,-15,75,-2,-65,0,-103,-14],hull,ink,3.8);
    path(c,[-111,-42,-71,-44,-63,0,-102,-13],stone,ink,2.1);
    path(c,[-59,-6,106,-41,101,-30,-24,-4],p.ray+'70');
    path(c,[-69,-45,55,-49,111,-65,107,-58,51,-42,-68,-37],'#edb473',ink,2);
    line(c,-83,-48,-89,-72,ink,4.2);line(c,-76,-48,-77,-72,ink,3.6);
    block(c,-65,-71,114,22,p.bank,ink,3);
    block(c,-51,-69,95,16,'#bd7753');
    path(c,[-30,-105,19,-105,29,-70,-31,-70],'#d5996a',ink,2.3);
    block(c,-50,-103,20,33,'#553c40',ink,2.3);
    block(c,-55,-108,79,6,stone,ink,1.9);
    for(let j=0;j<4;j++)block(c,-43+16*j,-98,11,15,j===1?p.lamp:'#302337',ink,1.3);
    for(let j=0;j<5;j++)block(c,-45+19*j,-66,12,8,wine,ink,1.6);
    line(c,-11,-109,-11,-147,ink,3.3);
    line(c,-26,-136,6,-136,ink,3.3);line(c,-15,-144,20,-109,ink,1.2);
    line(c,-13,-140,-82,-70,ink,1.05);line(c,-10,-134,77,-65,ink,1.2);
    for(let j=-54;j<67;j+=18)line(c,j,-44,j,-59,ink,1.9);
    line(c,-72,-59,56,-59,ink,2);
    line(c,56,-59,110,-75,ink,1.7);
    line(c,109,-75,109,-62,ink,1.8);
    for(const x of [-43,41]){
      oval(c,x,-35,12.5,13.7,ink);oval(c,x,-36,6.6,7.1,'#763b38');
      line(c,x,-40,x-4,-56,ink,2);
    }
    pen(c,'M69 -46 L65 -29 H76 M74 -43 L71 -24',null,'#ffd994',3);
    oval(c,0,-3,111,3.5,'#120f23bd');
    line(c,-84,-2,-31,-2,p.lamp,2);line(c,73,-3,113,-3,p.ray,2.6);
  }

  function animateRiver(c,v,t){
    const {sun,cy,ink:p}=v;
    const y=cy+23;
    for(let i=1;i<=53;i++){
      const n=(t*.22+(i*.3174))%1;
      const x=sun+sin(i*4.77)*93+cos(i+t)*7;
      const r=sin(n*PI);
      const w=(13+cos(i*13.4)*12)*r;
      const v=y+n*n*205;
      if(r>.1)line(c,x-w,v,x+w,v,i%2?p.ray+'98':p.lamp+'77',.6+r*2.1);
    }
    const pos=sun+(v.portrait ? -26:-47+(1-v.scale)*51)+cos(t*.16)*7;
    const high=y+55+(v.portrait ? 10:(1-v.scale)*91)+sin(1.59*t)*2.1;
    const k=(v.portrait ? .371 : .404)*v.scale;
    c.save();c.translate(pos,high);c.scale(k,k);c.rotate(sin(t*1.13)*.017);
    c.save();c.scale(1,-.737);c.globalAlpha=.24;cutter(c,v);c.restore();
    cutter(c,v);
    const q=.42+.42*max(0,sin(t*2.34))**5;
    glow(c,-11,-147,72,65,'#ff401e',q);
    oval(c,-11,-147,3,3,'#ffda80');
    glow(c,-23,-89,67,56,p.lamp,.34);
    c.restore();
    // Birds share a flight path but bank on separate phases.
    c.save();
    for(let i=0;i<7;i++){
      const x=sun+39*cos(t*.27)-80+i*20;
      const q=sin(t*(3+i*.32)+i*2.17);
      const y=118+23*sin(.16*t+i*.88)+4*sin(t*1.6+i)+i*3.1;
      const a=i%3+4;
      path(c,[x-a,y-2*q,x-a*.5,y-a*.6*q,x,y,x+a*.33,y-3*q,
        x+a,y-4*q,x+a*.6,y-a*.15*q,x,y+2.2,x-a*.7,y-q],ink);
    }
    c.restore();
  }

  function cache(v){
    const c=sheet(v,0,617);
    sky(c,v);oppositeBank(c,v);water(c,v);
    return c.canvas;
  }
  function quad(c,v,a,b,h,u,d,fill,outline,sw=1){
    const p=v.project(a,b,h),q=v.project(u,b,h),r=v.project(u,d,h),s=v.project(a,d,h);
    path(c,[p.x,p.y,q.x,q.y,r.x,r.y,s.x,s.y],fill,outline,sw);
  }
  function mark(c,v,x,z,a,b,h,col,l){
    const p=v.project(x,z,h),q=v.project(a,b,h);
    line(c,p.x,p.y,q.x,q.y,col,l*p.d);
  }
  // Hull of the jetty. The nail holes, safety paint and cleat shadows
  // are laid out in world coordinates before projection.
  function boards(v){
    const {w,ink:p}=v,rand=seed(54901);
    const c=sheet(v,408,340);
    const tones=['#4a3535','#483639','#32313b','#373342','#2c2938','#362c36'];
    const end=854;
    for(let j=0;j<18;j++){
      const z=end-90*j;
      const p1=v.project(-w,z),p2=v.project(w,z-89);
      if(max(p1.y,p2.y)<406||min(p1.y,p2.y)>750)continue;
      let start=-w*1.36+(j%4)*131;
      while(start<w*.79){
        const len=420+rand()*380;
        const h=tones[Math.floor(rand()*tones.length)];
        quad(c,v,start,z,0,start+len,z-89,h,ink,3.6);
        mark(c,v,start+2,z-86,start+len-1,z-86,0,rand()>.35?'#977568':'#6d5351',1.8);
        mark(c,v,start,z-9,start+len,z-9,0,'#1c1c2a',3.3);
        mark(c,v,start,z-5,start+len,z-5,0,'#c5997148',1.8);
        for(let l=0;l<24;l++){
          const a=start+rand()*len,b=z-10-rand()*71;
          const size=rand()*109+6;
          mark(c,v,a,b,min(start+len,a+size),b+1,0,l%5?'#0c09185f':'#9e7d6a64',.55+rand()*3);
        }
        for(const x of [start+17,start+len-17]){
          for(const d of [22,66]){
            const p=v.project(x,z-d);
            oval(c,p.x,p.y,p.d*5.2,p.d*2.05,'#171521');
            oval(c,p.x,p.y-1,p.d*3.3,p.d*.97,'#8e756a');
          }
        }
        start+=len;
      }
    }
    quad(c,v,-w*2,end,0,w*1.2,end-51,'#171825',ink,3.4);
    for(let a=-w*1.5;a<w*.82;a+=62){
      quad(c,v,a,end-4,0,a+31,end-44,a%3?'#ac6b32':'#c1853d');
    }
    // A broad wet trail below the reflected sun and clipped pools of rain.
    c.save();c.globalCompositeOperation='source-atop';
    const sun=v.sun;
    block(c,-28,411,w+60,342,grad(c,0,449,0,738,p.haze+'80','#17243930','#090f1d59'));
    block(c,sun-244,410,489,358,grad(c,sun-244,0,sun+245,0,p.haze+'00',p.lamp+'34',p.haze+'00'));
    for(let i=0;i<94;i++){
      const x=sun+(rand()+rand()-1)*(127+i*1.26),y=483+rand()*239;
      const l=7+rand()*65;
      path(c,[x-l,y+1,x,y-1,x+l*.4,y,x+l*.22,y+rand()*5.13],i%3?p.lamp+'62':p.ray+'77');
    }
    for(let j=0;j<56;j++){
      const x=rand()*w,y=456+rand()*279,t=rand()*89;
      path(c,[x,y,x+t*.32,y-1.6,x+t,y+1,x+t*.3,y+rand()*5],j%4?'#7c909c69':'#110e23ae');
    }
    c.restore();
    return c.canvas;
  }

  function bollard(c,v,x,z){
    const pos=v.at(x,z),k=pos.d;
    c.save();c.translate(pos.x,pos.y);c.scale(k,k);
    const yellow=grad(c,-19,0,21,0,'#47232c','#a85134','#e39a46','#b66630','#502335');
    oval(c,6,2,70,6,'#0e0a1ecc');
    block(c,-39,-9,80,11,stone,ink,2.8);
    oval(c,0,-9,40,7,stone);
    block(c,-23,-63,46,53,yellow,ink,2.9);
    oval(c,0,-10,23,4,'#653032');
    for(let j=0;j<3;j++){
      oval(c,0,-24-7*j,29,6,ink);oval(c,0,-25-7*j,27,4,'#644336');
      for(let i=0;i<9;i++){
        const a=i*6-26,y=-24-7*j+4.8*max(0,1-a*a/726);
        line(c,a,y,a+4,y-4,i%2?'#b58661':'#815342',2);
      }
    }
    block(c,-33,-74,66,15,yellow,ink,2.3);
    oval(c,0,-73,33,5.2,ink);oval(c,0,-73,31,4.6,'#d49157');
    oval(c,0,-73,19,3.7,'#915135');
    c.restore();
    return {x:pos.x,y:pos.y-36*k};
  }
  // A small folded page is the first clue at the pier. The damp edge
  // touches a real puddle, which catches the warm and cool sides of the hull.
  function letter(c,v,t){
    const p=v.ink;
    const a=v.at((v.portrait ? .543:.713)*v.w,v.portrait?136:-77);
    const k=a.d*v.scale;
    c.save();c.translate(a.x,a.y);c.scale(k,k);
    path(c,[-69,3,-47,-3,-11,-4,21,-5,37,-3,58,-4,43,0,66,2,43,7,23,6,14,9,-35,7,-46,5],
      '#101928b8',p.haze+'72',1.25);
    oval(c,0,1,31,3,'#151326');
    path(c,[-33,3,-4,10,26,6,22,1],p.lamp+'64');
    path(c,[-14,6,-6,16,6,7],p.ray+'41');
    c.rotate(-.048+cos(t*3.1)*.012);
    const side=grad(c,3,-26,11,1,'#ffefb0','#f4e3b2','#ce9573','#89635f');
    path(c,[-41,-21,4,-14,44,-26,27,-4,4,0,-24,-2],side,ink,1.9);
    path(c,[-42,-21,3,-13,44,-26,19,-9,-21,-9],'#875454',ink,1.2);
    path(c,[-27,-11,0,-38,30,-12,4,-7],p.ray,ink,1.6);
    path(c,[0,-37,4,-7,31,-12],side,ink,1.1);
    line(c,0,-35,12,-15,p.ray,1.8);
    path(c,[-43,-22,4,-8,44,-26,27,-4,4,0,-24,-2],side,ink,1.7);
    line(c,-40,-20,4,-7,'#fff6ca',1.8);line(c,7,-8,42,-24,p.ray,1.7);
    line(c,4,-9,4,-1,wine,.84);
    path(c,[-26,-14,-13,-10,-14,-8,-21,-7,-13,-6,-14,-4,-27,-6,-27,-8,-21,-10,-27,-11],'#c63728');
    c.restore();
  }

  function wire(c,x,y,u,h,sag,k){
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo((x+u)*.5,(y+h)*.5+sag*2,u,h);
    c.strokeStyle=ink;c.lineWidth=k;c.stroke();
  }
  function overhead(c,v){
    const w=v.w;
    c.save();c.globalAlpha=.89;
    wire(c,-40,79,w*.554,-66,72,5.5);
    wire(c,-40,88,w*.57,-80,73,3.8);
    wire(c,-20,101,w*.45,-10,105,1.9);
    wire(c,w*1.12,-6,w*.602,-83,111,4.35);
    wire(c,w*1.12,-6,w*.576,-77,102,2.77);
    wire(c,w*1.12,-6,w*.774,-40,147,1.6);
    c.restore();
  }

  function foreground(c,v,t,dx){
    c.save();
    c.translate(dx*1.07,0);
    letter(c,v,t);
    c.restore();
    // Spray catches the sun at different distances. Drift is tied to
    // world time so the scene stays still with reduced motion enabled.
    c.save();
    for(let i=0;i<33;i++){
      const n=(i*.9417+t*(.21+.047*cos(i*7.336)))%1;
      const d=cos(i*13.85);
      const x=v.w*(.426+(i*.373)% .585)-n*64+sin(7*n+i)*6+dx*(.8+.2*d);
      const y=321+sin(i*3.63)*183+n*165;
      const k=max(.18,.95+d*.72)*sin(n*PI);
      c.globalAlpha=k*.51;
      line(c,x,y,x+k*.9,y-k*.16,i%2?v.ink.ray:'#ffb36b',k*1.5);
    }
    c.restore();
  }

  function render(c,v,t,dx){
    c.save();c.translate(dx*.086,0);
    c.drawImage(v.sky,-27,0,v.sky.width/v.r,v.sky.height/v.r);
    animateRiver(c,v,t);
    c.restore();
    c.save();c.translate(dx*.72,0);
    c.drawImage(v.boards,-27,408,v.boards.width/v.r,v.boards.height/v.r);
    const a=bollard(c,v,v.w*.427,742);
    const b=bollard(c,v,v.w*.706,736);
    const d=bollard(c,v,v.w*.951,726);
    for(const [u,w] of [[a,b],[b,d]]){
      const x=(u.x+w.x)*.5;
      c.beginPath();c.moveTo(u.x,u.y);c.quadraticCurveTo(x,u.y+44,w.x,w.y);
      c.strokeStyle=ink;c.lineWidth=7;c.stroke();
      c.strokeStyle='#855542';c.lineWidth=3.54;c.stroke();
      c.strokeStyle='#ffcb74';c.lineWidth=.85;c.stroke();
    }
    c.restore();
    c.save();c.translate(dx*1.52,0);
    overhead(c,v);
    c.restore();
  }

  function build(w,portrait,day,r){
    const v=world(w,portrait,day,r);
    v.sky=cache(v);v.boards=boards(v);
    return v;
  }
  global.PierCover={build,render,foreground};
})(window);
