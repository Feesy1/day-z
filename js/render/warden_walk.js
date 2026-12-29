// The warden's passage. The yard, bunks and moving gates sit behind
// the bars. The alarm and flashlights still use the real combat clock.
(function(global){
  'use strict';
  const D=global.District,S=global.SetPiece;
  const {oval,path,line,mod,glow,shaft,seed}=D;
  const {block,layer,grad,weather}=S;
  const {sin,cos,min,max}=Math;
  const ink='#0b1421',gunmetal='#323e50',rim='#81919b';
  function masonry(c,w,h){
    const r=seed(8429);
    block(c,0,0,w,h,grad(c,0,23,0,h,'#101728','#22364b','#1d2c3b','#0a1525'));
    for(let i=0;i<11;i++){
      const y=i*22;
      for(let x=i%2?-22:-4;x<w;x+=46){
        block(c,x,y,45,21,r()<.52?'#54647425':'#0e122c1a',ink,1.3);
        line(c,x,y+1,x+42,y+1,'#57768557',1);
      }
    }
    for(let i=0;i<35;i++){
      const x=w*r();
      line(c,x,0,x+r()*3,16+r()*70,'#0e162741',5*r()+3);
    }
    for(let j=0;j<20;j++){
      const x=37+j*4+~~(j/4)*4;
      const y=145+~~(r()*6);
      if(j%4===3)line(c,x-12,y+4,x+2,y-1,'#697078',1);
      else line(c,x,y-5,x,y+8,'#77777c',1.2);
    }
    path(c,[225,0,215,34,217,46,203,65,191,91,197,72,194,71,211,41,216,36,212,15],ink);
    weather(c,w,h,441,1078,'#8e9b9257','#12111e63');
  }
  function bunk(c,w,h){
    // Folded mattress and a patched blanket.
    block(c,9,16,96,24,'#333844',ink,2.1);
    path(c,[7,25,11,13,24,7,48,8,55,14,92,12,105,19,104,28,12,30],'#596873',ink,2.6);
    path(c,[39,27,51,13,61,9,72,10,78,13,90,12,96,25,92,40,81,39,73,43,43,41],'#3d4d52',ink,1.8);
    line(c,17,14,39,12,'#8b8d85',2);
    line(c,48,36,56,17,'#778478',1.5);
    line(c,70,37,71,18,'#243642',1.7);
    block(c,3,33,106,5,gunmetal,ink,1.6);
    for(const x of [5,105])block(c,x,13,5,39,gunmetal,ink,2);
    c.globalCompositeOperation='source-atop';
    weather(c,w,h,4127,68);
  }
  function watch(c,w,h){
    const sky=global.DistrictSky.cloudLayer();
    c.drawImage(sky,77,18,458,186,0,0,w,h);
    block(c,0,0,w,h,'#30628d42');
    for(let j=0;j<2;j++){
      const r=seed(312+j);
      for(let x=0;x<w;){
        const n=r()*51+19,y=106+31*j+r()*64;
        const col=j?'#192a3a':'#314b60';
        block(c,x,y,n,h-y,col);
        block(c,x+5,y-7,17,8,col);
        if(r()>.58){
          line(c,x+19,y-5,x+19,y-24,col,2);
          line(c,x+14,y-19,x+26,y-19,col,2);
        }
        for(let i=0;i<7;i++)block(c,x+r()*n,y+r()*48+7,2,4,r()>.87?'#ffc376':'#1f3546');
        x+=n-1;
      }
    }
    block(c,0,177,w,h-177,'#192f3e');
    line(c,0,177,w,177,'#6e8898',2);
    for(let x=3;x<w;x+=31){
      line(c,x,175,x,154,'#122434',2.4);
      line(c,x,158,x+31,159,'#142335',1.2);
      line(c,x,163,x+31,164,'#1b2b38',1.7);
    }
    weather(c,w,h,29,701,'#bacdef19','#020f283d');
  }
  function tower(c,w,h){
    const x=w*.5;
    c.translate(x,0);
    for(const sign of [-1,1]){
      const a=sign*34;
      line(c,a,81,a*1.63,h,'#142638',12);
      line(c,a-3,81,a*1.63-3,h,'#4e6373',2);
      line(c,a*1.4,158,-a,89,'#152637',6);
      line(c,a,90,-a*1.4,159,'#152637',6);
      line(c,a*1.48,159,-a*1.64,h,'#152637',6);
    }
    block(c,-47,43,94,46,'#385163',ink,3.8);
    block(c,-41,47,82,24,grad(c,0,46,0,73,'#69473d','#ffc66f','#e39352'),ink,3);
    line(c,-21,48,-21,71,ink,4);line(c,18,47,18,71,ink,4);
    oval(c,-4,57,4,4,ink);path(c,[-12,71,-8,62,-4,59,3,64,5,71],ink);
    block(c,-56,83,112,7,gunmetal,ink,2);
    path(c,[-58,44,-37,32,28,31,56,43],'#283846',ink,3.3);
    line(c,-28,21,-28,31,ink,3);
    line(c,-26,21,-17,13,ink,2.7);
    line(c,32,12,32,37,ink,2);
    oval(c,32,10,2.5,2.5,'#ff4533');
    line(c,-33,34,24,33,'#697987',2);
    block(c,-48,153,96,7,gunmetal,ink,2.6);
  }
  function grating(c,w,h){
    // Diamond mesh, salvaged on the far side of the exercise yard.
    for(let i=-h;i<w+h;i+=23){
      line(c,i,0,i+h*.7,h,'#283847',1.4);
      line(c,i,0,i-h*.7,h,'#142438',1.5);
    }
    for(const x of [8,135,260,382]){
      block(c,x,0,5,h,gunmetal,ink,1.7);
      line(c,x+1,0,x+1,h,'#6c777f',1.4);
    }
    line(c,0,h-2,w,h-2,ink,8);
  }
  function lookout(c,f,mid,alert,open=false){
    const x=f.x(mid,408),v=f.y(open?352:403,325),angle=f.t*.74+f.j;
    c.drawImage(layer('prisonYard',512,217,watch),x-348,v-47,696,open?287:249);
    const spot=f.x(mid,219),y=f.y(566,219)-(open?179:135);
    c.drawImage(layer('prisonTower',126,204,tower),spot-53,y,106,185);
    glow(c,spot,y+52,76,45,'#f9b36b',.58);
    glow(c,spot+27,y+9,36,37,'#e4442e',sin(angle*9)>.3?.82:.13);
    const phase=alert?angle*3:angle;
    const beam=spot+119*sin(phase);
    shaft(c,spot+13,y+70,beam,553,57,alert?'#ff634e':'#c6ebff',.85);
    glow(c,spot+13,y+70,42,37,'#d9f4ff',.78);
    glow(c,beam,542,89,29,'#ade3ff',.41);
    if(!open)f.print(layer('prisonNet',391,195,grating),mid-205,354,91,414,204);
  }
  function berth(c,f,a,b,width,index,active){
    const rear=index===2?312:239;
    const mid=(b+a)/2,ground=565,top=320;
    const k=mod(f.j+index,4);
    const seeYard=index===1&&k===2;
    if(seeYard)lookout(c,f,mid,f.d.alarm);
    else f.print(layer('prisonStone',267,241,masonry),a,top,rear,width,ground-top);
    const fade=grad(c,0,f.y(ground,rear),0,ground,'#22364b','#243445','#0e1a2a');
    f.surround(a,top,width,ground-top,0,rear,'#1a2636',ink,fade,ink);
    for(const x of [a,b]){
      const sign=x===a?1:-1;
      f.bar(x,ground-6,0,x,ground-6,rear,ink,4);
      f.bar(x,ground-8,0,x,ground-8,rear,'#455365',1.4);
      f.bar(x+sign*7,top+83,0,x+sign*7,top+83,rear,ink,6);
      f.bar(x+sign*7,top+82,0,x+sign*7,top+82,rear,'#3f505b',2.4);
      for(let i=0;i<4;i++)f.bar(x+sign,413+i*29,0,x+sign,413+i*29,rear,'#0e1622',1);
    }
    for(let j=0;j<4;j++)f.bar(a,ground,61*j+31,b,ground,61*j+31,'#151e2f',1.4);
    if(!seeYard){
      const cot=layer('prisonCot',114,54,bunk);
      const x=(k===2?a+8:b-106);
      for(let j=0;j<2;j++){
        const y=444+j*65;
        f.slab(x+1,y+34,99,5,rear-5,85,gunmetal,ink,'#4b5360',ink);
        f.print(cot,x,y,rear-89,102,49);
      }
      for(const post of [x+4,x+95])f.bar(post,454,rear-91,post,ground,rear-91,ink,3.2);
      if(!active&&k===2){
        const x=f.x(mid,116);
        global.Inhabitants.silhouette(c,x,f.y(ground,106),1.96,1,f.t*.61,ink,.2,.04);
      }
    }
    // Sliding steel frame throws a narrow shadow on the return walls.
    f.surround(a,385,width,178,-3,26,'#2d3844',gunmetal,'#4b5358',ink);
  }
  function latch(c,w,h){
    const r=seed(1219);
    block(c,1,1,w-2,h-2,grad(c,0,0,w,0,'#1c2537','#50555e','#2a3440'),ink,3.8);
    block(c,9,13,w-18,54,gunmetal,ink,2.7);
    block(c,17,20,w-34,38,ink,'#515961',1.8);
    for(let i=0;i<5;i++){
      const x=21+i*10;
      block(c,x,21,4,36,gunmetal,ink,1);
      line(c,x,22,x,54,'#78787a',1);
    }
    block(c,10,95,w-19,61,'#25313d',ink,2.1);
    block(c,11,113,35,13,'#57616a',ink,2.4);
    block(c,13,116,29,6,'#151c2a');
    for(let i=0;i<4;i++){
      const u=16+r()*38;
      line(c,u,90,u-1,102,'#6c483d',r()*3);
    }
    line(c,7,5,7,h-13,'#647888',1.5);
    block(c,0,161,w,6,ink);
    weather(c,w,h,452,284,'#afb4a930','#1b191e65');
  }
  function ajar(c,f,x){
    f.open(x,388,91,178);
    const mid=x+45.5;
    f.panel(x-96,342,274,254,0,ink);
    f.surround(x,334,92,232,0,154,'#203245',ink,'#6c6958',ink);
    f.print(layer('prisonStone',267,241,masonry),x-37,374,154,166,191);
    glow(c,f.x(mid,154),f.y(465,154),168,169,'#ffb151',.71);
    for(const i of [1,2,3])f.bar(x+23*i,363,94,x+23*i,567,94,ink,3.4);
    f.shut();
    const swing=.52+.04*cos(f.t*1.72+f.j);
    const u=f.x(x,-1),v=f.x(x+91*(1-swing),-69);
    const a=f.y(388,-1),b=f.y(388,-69),width=v-u;
    const h=f.y(565,-1)-a,dh=f.y(565,-69)-b;
    const door=layer('prisonDoor',86,176,latch);
    if(Math.abs(width)>1){
      c.save();c.transform(width/86,(b-a)/86,0,(h+dh)/352,u,a);
      c.drawImage(door,0,0);
      c.restore();
    }
    f.bar(x+91*(1-swing),388,-69,x+91*(1-swing),565,-69,ink,5);
    f.bar(x+91*(1-swing),389,-68,x+91*(1-swing),564,-68,'#936d4b',2.4);
  }
  function strut(c,w,h){
    const stain=grad(c,0,3,w,3,'#334252','#515456','#313b4b','#252732');
    block(c,1,0,w-2,h,stain,ink,2);
    block(c,4,3,7,h,'#4e5864');
    line(c,7,1,7,h,'#869392',1.3);
    block(c,22,3,5,h,ink);
    for(const y of [5,128,228]){
      block(c,0,y,w,16,gunmetal,ink,2.2);
      line(c,1,y+2,w,y+2,'#6e747c',1.7);
      oval(c,7,y+6,3,3,ink);
      oval(c,6,y+5,1.3,1.3,'#92949b');
    }
    weather(c,w,h,5328,192);
  }
  function brace(c,f,x){
    const foot=x-14;
    f.slab(foot,322,29,244,1,68,gunmetal,'#1a2836','#776556',ink);
    f.print(layer('prisonStrut',31,253,strut),foot,322,-67,29,243);
    f.slab(x-18,554,36,11,0,74,'#343c47',ink,'#657274',ink);
    const g=layer('vaultBracket',90,69,bracket);
    c.save();c.translate(f.x(x,-67),f.y(272,-67));
    c.drawImage(g,-19,0,86,67);
    c.scale(-1,1);c.drawImage(g,-19,0,86,67);c.restore();
    f.slab(x-20,327,39,12,1,80,'#504447','#252531','#7f735b',ink);
    const lamp=f.x(x,-78),v=f.y(361,-78);
    block(c,lamp-9,v-17,18,33,'#513424',ink,2.4);
    block(c,lamp-6,v-13,12,24,'#ad6233','#453630',1.3);
    block(c,lamp-3,v-11,6,20,'#fff5b4');
    for(let j=0;j<4;j++)line(c,lamp-7,v-9+5*j,lamp+7,v-9+5*j,'#62443d',1.6);
    glow(c,lamp,v,108,119,'#ff983d',.49);
    glow(c,lamp,v,48,64,'#ffb748',.61);
  }
  function balustrade(c,w,h){
    block(c,0,76,w,24,grad(c,1,76,3,99,'#505764','#233241','#131a27'),ink,3.1);
    for(let x=14;x<w;x+=23){
      oval(c,x,87,3.2,3.4,ink);oval(c,x-.5,86,1.7,1.6,'#808381');
    }
    c.globalCompositeOperation='source-atop';
    weather(c,w,h,623,561,'#ffe9b528','#12121b8c');
  }
  function courtyard(c,f){
    const x=846,top=378,w=248,h=186,r=76;
    const end=x+w,mid=x+w*.5;
    const door=(x0,y,width)=>{
      const p=new Path2D();
      p.moveTo(x0,565);p.lineTo(x0,y);
      p.bezierCurveTo(x0+18,y-r-15,x0+width-18,y-r-15,x0+width,y);
      p.lineTo(x0+width,565);p.closePath();
      return p;
    };
    const arch=door(x,top,w);
    c.save();c.clip(arch);
    block(c,x,top-r,w,h+r,ink);
    lookout(c,f,mid,f.d.alarm,true);
    f.surround(x,271,w,294,0,133,'#344657',ink,'#444a55',ink);
    f.bar(x,544,0,x,544,130,'#77808b',1.8);
    f.bar(end,544,0,end,544,130,'#77808b',1.8);
    f.bar(x,514,130,end,514,130,ink,6);
    for(let i=0;i<5;i++){
      const u=x+i*42-1,phase=f.t*1.14+i*1.6;
      global.Inhabitants.silhouette(c,f.x(u+29+18*sin(phase),109),f.y(564,109),1.2+.22*cos(phase*.14),i%2?1:-1,phase*1.51,ink,.19,.41);
    }
    const grid=layer('prisonNet',391,195,grating);
    f.print(grid,mid-152,422,51,305,135);
    f.bar(x,421,50,end,421,50,ink,6);
    for(let i=0;i<23;i++){
      const u=x+9+i*11;
      f.bar(u,422,50,u+5,412,50,gunmetal,1.44);
      f.bar(u+6,419,50,u+1,412,50,ink,1.54);
    }
    c.restore();
    // Ring of individually chipped blocks, with a second reveal on the back.
    c.strokeStyle=ink;c.lineWidth=28;c.stroke(arch);
    c.strokeStyle='#40505a';c.lineWidth=21;c.stroke(arch);
    c.strokeStyle='#23303f';c.lineWidth=9.8;c.stroke(arch);
    for(let i=0;i<19;i++){
      const a=i/18*Math.PI,co=cos(a),si=sin(a);
      const u=mid+121*co,v=top-68*si;
      line(c,u-9*co,v+6*si,u+14*co,v-15*si,ink,2.4);
      if(i%3!==0)line(c,u+1-8*co,v+6*si,u+1+8*co,v-13*si,'#6d7172',1.54);
    }
    for(const a of [x,end]){
      f.slab(a-16,top-5,32,14,0,14,'#5b5854','#293242','#a08b77',ink);
      for(let j=0;j<6;j++)line(c,a-10,top+14+j*32,a+10,top+14+j*32,'#101d2d',2.4);
    }
    f.slab(mid-12,295,24,32,0,17,'#5a5552','#343841','#788081',ink);
    f.bar(mid-8,312,-18,mid+9,312,-18,'#2a2e3c',4);
  }
  function bracket(c,w,h){
    const r=seed(472);
    path(c,[4,1,86,1,71,11,59,13,39,44,36,64,5,65,1,33],grad(c,3,7,72,48,
      '#1a2231','#595559','#444450','#232d3d'),ink,3.8);
    path(c,[37,10,63,8,37,42],ink,'#686664',2);
    path(c,[8,21,31,16,30,61,13,58],'#252d3b');
    block(c,2,2,77,8,gunmetal,ink,2.1);
    line(c,7,13,7,59,'#847464',1.8);
    line(c,36,47,51,24,'#766858',1.7);
    for(const x of [18,58,68])oval(c,x,6,2.1,2.3,'#828587');
    for(let y=21;y<=55;y+=13){
      oval(c,20,y,4.1,4.2,ink);oval(c,19,y-1,2.4,2.5,r()>.5?'#b38764':'#777676');
    }
    c.globalCompositeOperation='source-atop';
    weather(c,w,h,555,126);
  }
  function postPipe(c,w,h){
    const rust=grad(c,3,0,42,0,'#1c202e','#574739','#8e6e52','#554238','#2c2832','#1b202b','#635041');
    block(c,0,0,w,h,'#101825');
    block(c,3,0,22,h,rust,ink,2);
    block(c,20,0,17,h,grad(c,21,0,37,0,'#1c2231','#83715d','#444246','#1c252f'),ink,1.7);
    for(const y of [26,107,196,265]){
      block(c,1,y,w-2,14,'#514c4b',ink,2.4);
      line(c,2,y+2,w-3,y+1,'#887f72',1.6);
      for(const x of [5,14,26,34]){
        oval(c,x,y+7,2.5,2.6,ink);oval(c,x-1,y+6,1.4,1.5,'#818277');
      }
    }
    weather(c,w,h,51,399,'#ae82614d','#18162c80');
  }
  function valve(c,w,h){
    const x=w/2,y=h/2;
    oval(c,x,y,17,17,'#171722');
    oval(c,x,y,15,15,'#803731');
    oval(c,x,y,12,12,ink);
    for(let i=0;i<4;i++){
      const a=i*1.57+.5;
      line(c,x,y,x+14*cos(a),y+14*sin(a),'#8f4c38',3.3);
    }
    oval(c,x,y,4,4,'#423743');oval(c,x,y,2,2,'#b48461');
    line(c,x-11,y-11,x-4,y-15,'#c07043',1.6);
  }
  function front(c,f,d,p){
    if(mod(p.j,4)===3&&f.visible(810,326))courtyard(c,f);
    if(f.visible(252,132,62)&&mod(p.j,4)===1)ajar(c,f,264);
    if(f.visible(569,132,62)&&mod(p.j,4)===0)ajar(c,f,590);
    // Project the whole balcony before posts so a rail never cuts a guard.
    const n=mod(p.j,3);
    const slab=layer('wardenWalk',276,101,balustrade);
    if(d.top<278){
      f.face(-1,260,d.span+1,260,0,-94,'#1d2331',ink);
      f.face(-1,279,d.span+1,279,0,-94,'#0c1826',ink);
      for(let i=0;i<4;i++)f.print(slab,d.span*i/4,182,-94,d.span/4+.85,100);
      for(let i=0;i<8;i++){
        const x=i*d.span/8+7;
        f.bar(x,278,-6,x,278,-89,'#555258',3);
        f.bar(x+6,278,-6,x+6,278,-89,'#161d27',3);
      }
    }
    if(n===0||n===2)brace(c,f,385);
    if(n!==2)brace(c,f,800);
    if(n===1){
      f.slab(375,278,34,287,3,49,'#272c3c',ink,gunmetal,ink);
      f.print(layer('prisonPipes',41,286,postPipe),372,276,-46,40,287);
      f.print(layer('prisonValve',38,38,valve),372,393,-61);
    }
  }
  S.cells=berth;
  S.rooms.highway=front;
})(window);
