// The opposite bank is not attached to the pier. The sun, skyline,
// broken span, capsized ferry and berths have separate bearings.
// All drawing is in pier units; the return trip uses the same landmarks.
(function(global){
  'use strict';
  const D=global.District,S=global.SetPiece;
  const {path,line,oval,glow,haze,seed}=D;
  const {weather,block,grad,layer}=S;
  const {sin,cos,min,max,abs}=Math;
  const ink='#182337',brass='#ffc079',hull='#2a3c4d';
  const clamp=k=>min(1,max(0,k));
  const frame={};
  const pier=new S.Room();

  // A low copper strip is visible between two storm fronts. The darkest
  // billows use the sky strip of the original river plate as a material.
  function storm(c,w,h){
    const sheet=global.GameRenderer.images.pier_horizon;
    block(c,0,0,w,h,grad(c,0,h-260,0,h,'#152943','#632e50','#c85237','#ffa63f','#ff6a39'));
    block(c,230,0,w-230,h,grad(c,230,h,1070,h-140,'#ffb25400','#ad46650e','#476780c8','#254768'));
    const r=seed(733210),sun=474;
    glow(c,sun,h-23,642,334,'#ff7429',.85);
    for(let i=0;i<120;i++){
      const x=r()*w,y=h-8-r()*154,u=87+r()*154;
      if(x<sun+29&&x+u>sun-35&&y>h-68&&i%3)continue;
      const slope=(sun-x)*.025,thick=2+r()*9;
      const shade=x>820?'#f4af7640':i%3?'#94354875':'#ffc45296';
      path(c,[x,y,x+u*.36,y-thick,x+u,y-slope,x+u*.76,y-slope+1,x+u*.37,y-1],shade);
    }
    // Ink the underside in short overlapping strokes, lit from below.
    const bottom=(x)=>h-122-23*cos((x-600)*.0039)+12*sin(x*.016)+9*sin(x*.038);
    for(let i=0;i<2;i++){
      const arr=[-9,0,w+14,0];
      for(let x=w+14;x>=-15;x-=4)arr.push(x,bottom(x)-17*i+r()*5);
      const g=grad(c,0,h-190,0,h-95,'#283349','#703f56',i?'#b0424e':'#f97941');
      path(c,arr,g,'#fda75faa',.75);
    }
    if(sheet?.width){
      c.save();
      c.beginPath();c.moveTo(-2,0);c.lineTo(w+2,0);
      for(let x=w+6;x>=-9;x-=3)c.lineTo(x,bottom(x)-11+r()*3);
      c.closePath();c.clip();
      const f=sheet.width/2172;
      c.drawImage(sheet,610*f,0,1051*f,221*f,0,0,w,h-45);
      c.restore();
    }
    for(let i=0;i<137;i++){
      const x=r()*w,y=bottom(x)-13+r()*18;
      const dx=16+r()*68;
      const edge=x<750?'#ffbf728c':'#f3bf9294';
      path(c,[x-9,y-9,x+5,y-3,x+dx*.53,y+1,x+dx*.76,y+2,x+dx,y+4,
        x+dx*.52,y+3,x+8,y-1],i%3?'#6738406f':'#a44b425f');
      if(i%3===0)line(c,x+3,y,x+dx*.8,y+5,edge,.57+r()*.94);
    }
    for(let j=0;j<68;j++){
      const x=r()*w,y=h-r()*116-5;
      if(x<sun+35&&x+115>sun-30&&y>h-65)continue;
      c.beginPath();c.moveTo(x,y);
      const n=6+r()*24;
      for(let d=0;d<n;d++){
        const s=d*5;
        c.lineTo(x+s,y-2-r()*2.9-s*.02);
      }
      c.lineTo(x+7*n,y+1-n*.15);
      c.fillStyle=j%3?(x<604?'#ffbf5ea4':'#ffc98470'):'#983a4757';c.fill();
    }
    weather(c,w,h,2024,3100,'#ffd7bc09','#120e250b');
    glow(c,sun,h-35,443,238,'#ff852a',.91);
    // Shaft widths spread out from a gap between clouds.
    for(const z of [-2,-1,2,4,5]){
      const x=sun+z*46;
      path(c,[sun+z*19,h-101,sun+z*21,h-99,x+z*7,h,x,h],'#fff1c313');
    }
    glow(c,sun,h-33,107,89,'#ffdf76',.86);
    oval(c,sun,h-37,28,28,grad(c,0,h-61,0,h-8,'#ffffe4','#fff4ac','#ffc462'));
    for(let i=0;i<11;i++){
      const x=sun-26-52*r(),y=h-4-r()*29;
      path(c,[x,y,x+35,y-1,x+65,y-.8,x+168,y+1,x+38,y+.72+r()*1.7],
        i%2?'#ff985d99':'#ffd78b99');
    }
  }

  function skyline(c,w,h){
    const r=seed(55112);
    for(let i=0;i<3;i++){
      let x=-6;
      const g=grad(c,0,h,833,h-11,...[
        ['#6740504c','#71445085','#43445c8c','#386078'],
        ['#9050418e','#844347bf','#493650b5','#2a4158'],
        ['#603637','#5d3b49','#44334b','#203647']
      ][i]);
      while(x<w){
        const bw=8+Math.floor(r()*33);
        const t=clamp(abs(x-512)/218);
        const y=h-5-(8+t*(67-i*11))*(.16+.77*r())+i*2;
        block(c,x,y,bw,h-y,g);
        if(r()>.63)block(c,x+7,y-4,bw*.5,4.2,g);
        if(r()>.78)block(c,x+3,y-9,1,9,g);
        if(i>0){
          line(c,x,y,x+bw,y,'#eda5765e',.86);
          for(let a=4;a<bw-2;a+=4)
            for(let b=5;b<h-y;b+=5)
              if(r()>.27)block(c,x+a,y+b,1.43,2.1,r()<.045?'#ffbf789c':'#12213957');
        }
        x+=bw+3*r()-.15;
      }
    }
    block(c,0,h-64,w,64,grad(c,0,h-64,0,h,'#6d798900','#8aa7b927','#7db1bb69'));
    glow(c,516,h-32,456,143,'#ff5e39',.37);
  }

  // Empty blocks, the ferry terminal and the clock on the old customs
  // house are deliberately different silhouettes. The signal comes
  // from a real balcony on the roof of the latter.
  function terminal(c,w,h){
    const r=seed(951401);
    c.translate(0,h);const dark='#1a3146',gray='#5a7283',lit='#bd826d';
    function tower(x,y,b,n,cap=false){
      const f=grad(c,x,y-4,x,0,'#34445c','#456076','#22374b');
      block(c,x,y,b,-y,f,dark,1);
      path(c,[x,y,x+6,y-2,x+6,-2,x,0],lit);
      block(c,x+9,y+8,b-11,4,'#1c3442b3');
      for(let i=x+10;i<x+b-3;i+=n){
        block(c,i,y+3,1,-y-5,'#c7c1af67');
        for(let j=y+5;j<-5;j+=10){
          block(c,i+2,j,n*.34,6,r()<.04?'#e7b87f':dark);
          block(c,i+2,j+6,n*.39,.8,'#84919a');
        }
      }
      block(c,x-2,y-2,b+4,3,dark);
      line(c,x-1,y-2,x+b+2,y-2,'#ced4c6a9',1);
      if(cap){
        block(c,x+b*.28,y-7,b*.46,5,dark);
        line(c,x+b*.45,y,x+b*.45,y-12,gray,1.3);
      }
    }
    for(let i=6;i<29;i++){
      const x=i*58+r()*23;tower(x,-9-r()*32,56+r()*15,7,true);
    }
    // Ruins framing the first view of the suspension span.
    for(const x of [365,1120,1370]){
      const top=x===365?-45:-88;
      for(let j=0;j<7;j++){
        const y=top+4*(j%3)+cos(j*1.65)*10;
        block(c,x+j*9,y,5,-y,dark);
        for(let v=-7;v>y;v-=11){
          block(c,x+j*9-1,v,11,4,dark);
          line(c,x+j*9,v,x+j*9+4,v,lit,1);
        }
        line(c,x+j*9,y+1,x+j*9+1,y-r()*8,dark,1);
        line(c,x+j*9,y+1,x+j*9,y+17,lit,.9);
      }
    }
    for(const x of [661,705,941,980]){
      const y=x===705?-99:x===941?-82:-70;
      path(c,[x-12,0,x-6,y,x+6,y,x+11,0],dark);
      path(c,[x-11,0,x-6,y,x+4,y,x+6,0],grad(c,x-7,y,x+7,y,lit,'#435364','#26364b'));
      block(c,x-8,y-2,16,5,dark);
      for(let j=1;j<=4;j++)block(c,x-7,y+j*10,14,2,'#c4bcb77a');
    }
    tower(413,-51,192,9);
    tower(462,-74,94,9);
    tower(480,-116,56,8);
    tower(490,-138,36,7);
    path(c,[490,-141,508,-164,526,-141],dark,dark);
    path(c,[490,-141,508,-164,502,-141],lit);
    line(c,508,-143,508,-180,dark,1.5);
    oval(c,508,-171,2,2,gray);
    for(const x of [410,586])tower(x,-66,23,6,true);
    oval(c,508,-96,11,11,dark);oval(c,508,-96,9,9,'#b9bca1');
    oval(c,508,-96,8,8,'#55666c');
    line(c,508,-96,506,-102,dark,1.5);line(c,508,-96,514,-99,dark,1.5);
    const dome=827;
    oval(c,dome,-58,30,31,dark);
    for(let i=0;i<4;i++){
      c.beginPath();c.ellipse(dome,-58,4+i*8,30,0,Math.PI,2*Math.PI);
      c.lineWidth=1;c.strokeStyle='#889094';c.stroke();
    }
    block(c,dome-2,-94,4,5,dark);
    tower(dome-36,-60,72,8);
    for(let j=3;j<22;j++){
      const x=126+j*63;
      tower(x,-10-r()*14,54,9);
    }
    tower(539,-30,43,9);
    block(c,535,-24,52,5,dark);
    block(c,538,-38,3,14,dark);
    block(c,580,-38,3,14,dark);
    line(c,539,-37,581,-37,dark,1.2);
    block(c,0,-169,w,169,grad(c,0,-169,0,0,'#87a0ac00','#88abb21e','#89a3b549','#86b0bac2'));
    block(c,0,-4,w,4,'#2c4150');
    // Fade the shore into the mouth of the river behind the broken bridge.
    c.globalCompositeOperation='destination-in';
    block(c,0,-h,w,h,grad(c,204,0,379,0,'#00000000','#0000003c','#000000'));
    c.globalCompositeOperation='source-over';
  }

  function surface(c,w,h){
    const r=seed(411013);
    for(let i=0;i<620;i++){
      const v=r(),x=r()*w,y=h*v,d=4+r()*49+29*v;
      const s=.45+v*v*2.7;
      const color=v<.3?'#07193376':'#09183191';
      for(const sx of (x+d>w?[x,x-w]:[x])){
        path(c,[sx,y,sx+d*.5,y-s,sx+d*.83,y-1,sx+d,y,sx+d*.44,y+s,sx+d*.1,y],color);
        line(c,sx+3,y-1,sx+5+d*(r()*.47),y-s,i%6===0?'#99b3b690':'#7894a566',.46+s*.12);
      }
    }
  }

  function ripple(c,w,h){
    const r=seed(911);
    for(let i=0;i<430;i++){
      const v=r(),y=v*h;
      const x=w*.5+(r()-.5)*(r()+.13)*w*(.44+v*.54);
      const b=2+(6+v*34)*r(),a=1+r()*v;
      path(c,[x-b,y,x,y-a,x+b,y+.2,x+4,y+a,x-2,y+.68],
        i%9===0?'#fffca4ea':i%4?'#fc854882':'#ffc868c3');
    }
  }

  // The angle of the foundering ferry stays fixed. Its hull occludes
  // the terminal as the player approaches. The water cuts across it.
  function steamer(c){
    const plate=global.GameRenderer.images.pier_horizon;
    if(!plate?.width)return;
    const k=plate.width/2172;
    c.translate(-1440,-103);
    c.save();
    c.beginPath();c.moveTo(1450,476);
    for(const [x,y] of [[1472,455],[1486,410],[1502,396],[1546,399],[1555,344],
        [1552,336],[1571,330],[1601,328],[1670,334],[1684,322],[1728,340],
        [1753,345],[1806,355],[1903,371],[1910,344],[1933,343],[1956,350],
        [1957,383],[2058,415],[2073,424],[2079,476]])c.lineTo(x,y);
    c.closePath();c.clip();c.drawImage(plate,1440*k,103*k,697*k,366*k,1440,103,697,366);
    c.restore();
    // Mast, damaged stay and hand rails are thin enough to need continuous
    // lines, even at the far end of the pier.
    const wire='#182433';
    line(c,1678,336,1718,230,wire,5);
    for(let i=0;i<4;i++){
      const x=1712-i*8,y=245+i*22,l=13+5*i;
      line(c,x-l,y-l*.19,x+l,y+l*.15,wire,3);
    }
    line(c,1714,241,1651,334,wire,1.3);
    line(c,1713,243,1784,351,wire,1.4);
    line(c,1497,389,1465,470,wire,3);
    line(c,1497,389,1545,394,wire,2.7);
    for(let i=0;i<5;i++)line(c,1504+i*8,391,1505+i*8,403,wire,1.3);
    line(c,1711,331,2069,410,wire,2);
    for(let i=0;i<22;i++){
      const x=1721+i*16,y=333+i*3.54;
      line(c,x,y,x-2,y+14,wire,1.4);
    }
    // A broad, scorched plume rising from just behind the broken windows.
    const r=seed(112476);
    for(let i=0;i<68;i++){
      const v=(67-i)/67,radius=14+v*46+r()*11;
      const x=1796+v*143+sin(v*9.1)*12+(r()-.49)*radius*1.53;
      const y=361-314*v;
      glow(c,x,y,radius*1.21,radius*1.27,'#0c1625',.84);
      oval(c,x,y,radius*.8,radius,grad(c,x-radius,y,x+radius,y,
        v<.4?'#663934':'#463746','#263047','#18273b'));
      c.beginPath();c.ellipse(x,y,radius*.75,radius*.88,0,Math.PI,4.32);
      c.strokeStyle=v<.3?'#ef734885':'#8c65716b';c.lineWidth=1.7;c.stroke();
    }
    c.globalCompositeOperation='destination-in';
    block(c,1440,103,700,470,grad(c,0,103,0,228,'#00000000','#00000096','#000000'));
    c.globalCompositeOperation='source-over';
  }

  function river(c,w,top,h,t,cam,sun,ferry,scale){
    const g=grad(c,0,h,0,top,'#84615a','#30475b','#1f3648','#0b2233');
    block(c,-20,h,w+40,top-h+1,g);
    block(c,-16,h,w+32,top-h,grad(c,sun,h,sun+320,top,'#e76a352d','#2d435335','#1c374daa'));
    glow(c,sun,h+13,306,81,'#ff994a',.63);
    glow(c,ferry,h+14,172,46,'#ff7e37',.27);
    const sheet=layer('est-tide',640,176,surface);
    const sw=710*scale;
    // Successive bands of the river travel at different speeds.
    const height=top-h+1;
    for(let i=0;i<4;i++){
      const a=i/4,b=(i+1)/4;
      const x=-D.mod(cam*(.055+.065*i)+t*(.82+1.12*i),sw)-16;
      for(let j=x;j<w+16;j+=sw)
        c.drawImage(sheet,0,176*a,640,176*(b-a),j,h+height*a,sw+.6,height*(b-a)+.6);
    }
    const l=layer('est-reflection',352,154,ripple);
    c.globalAlpha=.94;
    c.drawImage(l,sun-164,h,328,height);
    c.globalAlpha=.27;
    if(ferry<w+300)c.drawImage(l,ferry-102,h+5,204,height);
    c.globalAlpha=1;
    line(c,-13,h+.8,w+13,h+.8,'#eaa576ab',.87);
    if(ferry<w+315*scale&&global.GameRenderer.images.pier_horizon?.width){
      const k=.48*scale;
      const fy=h+14*scale;
      // Recycling the painted hull as a projected object keeps the same
      // ship on the outward and return legs of the trip.
      const boat=layer('est-liner',700,470,steamer);
      const x=ferry-371*k;
      c.drawImage(boat,x,fy-366*k,700*k,470*k);
      for(let i=0;i<10;i++){
        c.globalAlpha=.38*(1-i*.09);
        c.drawImage(boat,0,360-i*5,700,5,x+sin(t*3+i*8)*5,fy+i*1.87,700*k,1.38);
      }
      c.globalAlpha=1;
      const vx=ferry-1811*k,vy=fy-469*k;
      global.Harbor.wreck(c,vx,vy,2172*k,724*k,t);
      for(let i=0;i<9;i++){
        const f=D.mod(t*.14+i*.111,1);
        D.mist(c,ferry+f*145*k,fy-k*(106+f*344),k*(98+210*f),
          k*(93+201*f),.46*sin(Math.PI*f));
      }
      line(c,x+30*k,fy,x+639*k,fy,'#191d2c',1.8);
      glow(c,ferry,fy-71*k,41,33,'#ff8b38',.55+sin(t*6)*.12);
    }
  }
  function deck(c,w){
    const r=seed(100386);
    // Through-girder, exposed reinforcement and the torn end of the slab.
    const tip=w-21;
    for(let i=0;i<18;i++){
      const x=tip-13-r()*14,y=r()*16+8;
      line(c,x,y,x+12+r()*31,y+r()*19-2,ink,.88);
    }
    path(c,[0,3,tip+6,3,tip+7,8,tip-3,10,tip-1,15,tip-17,19,tip-26,33,tip-49,31,tip-55,35,0,35],
      '#192231',ink,2);
    block(c,0,4,w-38,10,'#69423c');
    for(let x=10;x<w-94;x+=27){
      line(c,x,11,x,29,hull,2.4);
      line(c,x,31,x+23,12,'#82514c',3);
      line(c,x-1,29,x+21,11,'#181e2e',2);
      block(c,x+2,15,19,1,'#da744533');
    }
    block(c,0,3,tip+1,3,'#da8151');
    block(c,0,8,tip-4,2,'#aa6549');
    block(c,0,30,tip-42,2,'#4d3b3e');
    weather(c,w-52,33,10732,345);
  }
  function pylon(c,w,h){
    const r=seed(751);
    block(c,0,0,w,h,grad(c,0,0,w,h,'#684842','#443542','#28384b'));
    for(let i=0;i<68;i++){
      const x=r()*w,y=r()*h;
      const col=i%3?'#1c20342e':'#ffb17933';
      block(c,x,y,1+r()*6,4+r()*19,col);
      line(c,x,y,x+3,y+r()*13,col,.8);
    }
    for(let j=12;j<h-20;j+=60){
      block(c,0,j,w,3,'#131d31');
      block(c,0,j+3,w,1.3,'#bd8361');
      for(let x=4;x<w;x+=5)block(c,x,j-3,1.4,1.6,'#cf9879');
    }
    path(c,[w-3,0,w,0,w,h,w-4,h,w-3,117,w-9,108,w-4,109],grad(c,0,0,0,h,'#bc6454',brass,'#916656'));
    line(c,0,9,0,h,ink,3);
  }
  function bridge(c,w,q,t){
    const {horizon:h,k}=frame;
    const px=w*.156-q*.254,py=h+27*k;
    if(px+264*k<-16)return;
    const f=pier;
    c.save();c.translate(px,py);c.scale(k,k);
    f.c=c;f.cx=(w*.5-px)/k;f.cy=(h-py)/k;f.near=k/1080;
    c.lineJoin='round';
    const z=106;
    const end=184;
    const tower=layer('est-stone',38,291,pylon);
    const plate=layer('est-broken',533,49,deck);
    function leg(a){
      f.slab(-23,-288,37,278,a+18,18,'#3b3040','#b06747','#ff9d67','#231d2e',ink);
      f.print(tower,-23,-288,a,37,277);
      f.slab(-26,-13,43,11,a+23,24,'#2c3643','#6d5750','#745847','#1d2735',ink);
      f.slab(-37,-6,67,7,a+25,31,'#222b3b','#5b4746','#95614d','#1b293c',ink);
      f.slab(-28,-295,47,10,a+22,23,'#272e42','#8d5041','#976353','#101927');
      f.bar(-27,-294,a-1,17,-294,a-1,'#d78457',1);
      path(c,[f.x(-23,a),f.y(-112,a),f.x(14,a),f.y(-112,a),f.x(14,a),f.y(-72,a),f.x(-23,a),f.y(-65,a)],'#0d142987');
    }
    function cable(a,tip){
      const ps=(d)=>-274+170*(1-(1-d)**1.89);
      for(const dir of [-1,1]){
        let x=-6,y=-274;
        const n=dir>0?tip:330;
        for(let i=1;i<=16;i++){
          const dx=n*i/16,yy=ps(i/16),xx=-6+dir*dx;
          f.bar(x,y,a,xx,yy,a,ink,3.8);
          f.bar(x,y-1.6,a,xx,yy-1.6,a,'#9b6150',.85);
          if(!(i%2)){
            const cut=dir>0&&i>=10,dy=cut?14+16*abs(sin(i+5)):max(3,(dir>0?-113+dx*.17:-116)-yy);
            const shift=cut?3*sin(t*.81+i):0;
            f.bar(xx,yy,a,xx+shift,yy+dy,a,ink,1.25);
            if(cut)f.bar(xx+shift,yy+dy,a,xx+shift+2,yy+dy+4,a,ink,1);
          }
          x=xx;y=yy;
        }
      }
    }
    leg(z);cable(z,192);
    f.face(-18,-280,9,-280,z,0,'#1f2839',ink);
    f.face(9,-280,9,-249,z,0,'#8e4a3e',ink);
    f.face(-18,-249,9,-249,z,0,'#172436',ink);
    f.face(-342,-117,-14,-117,z,0,'#1d2937',ink);
    f.face(-14,-117,end,-86,z,0,'#904535',ink);
    for(let j=1;j<5;j++)f.bar(-12+j*35,-117+j*5.53,z,-12+j*35,-117+j*5.53,0,'#cb764b',2.3);
    f.panel(-347,-117,352,29,0,ink);
    f.panel(-347,-117,343,2,0,'#b26047');
    c.save();c.translate(-12,-119);c.rotate(.156);c.drawImage(plate,-318,0);c.restore();
    leg(0);cable(0,193);
    // One severed end hangs from the deck and sways in the wind.
    const dx=3.1*sin(t*1.52);
    c.beginPath();c.moveTo(103,-70);
    c.bezierCurveTo(109,-58,121+dx,-51,116+dx,-37);
    c.lineWidth=1.6;c.strokeStyle=ink;c.stroke();
    line(c,116+dx,-37,118+dx,-33,'#211d26',1.2);
    glow(c,2,-18,99,29,'#536579',.69);
    haze(c,27,-4,350,48,.25);
    for(let i=0;i<18;i++){
      const v=i/18,x=cos(i*71+t*1.65)*13;
      const b=31+sin(i*7)*12;
      line(c,x-b,v*38,x+b,v*38+.7,'#111a31a3',1.6);
      if(i%4===0)line(c,x-b,v*38,x+3,v*38+.3,'#dc95697a',1);
    }
    line(c,-46,1,29,1,'#9e7c6f',.94);
    c.restore();
  }

  // Lifeboat yard. Both ends of the sling share the same pendulum.
  // An explosion drives it out of equilibrium, then gravity takes over.
  function girder(c,w,h){
    const edge='#101727',rim='#ba704c';
    const steel=grad(c,0,0,0,h,'#8e5344','#3e343d','#302e3a');
    for(let i=11;i<w-19;i+=36){
      line(c,i,7,i+17,h-5,edge,5);
      line(c,i,7,i+17,h-5,rim,1.3);
      line(c,i+17,h-5,i+35,7,edge,5);
      line(c,i+17,h-5,i+35,7,'#794541',1.8);
      line(c,i,5,i,h-7,edge,2.4);
      line(c,i+1,7,i+1,h-8,'#525260',.9);
    }
    block(c,2,2,w-5,6,steel,edge,1.7);
    block(c,1,h-8,w-3,6,steel,edge,1.5);
    block(c,3,2,w-6,1,brass);
    for(let j=12;j<w-10;j+=18){
      block(c,j-2,4,4,2,edge);
      block(c,j-2,h-5,4,2,edge);
      block(c,j-1,h-6,1.6,1.1,'#da9a6f');
    }
    for(const x of [6,w-20]){
      block(c,x,2,11,h-6,steel,edge,1.3);
      for(let y=5;y<h-5;y+=5)block(c,x+3,y,2,1.5,'#c68653');
    }
    weather(c,w,8,913,141);
  }

  const boatProfile=[0,5,39,10,153,13,170,11,166,35,29,39,14,32];
  function boat(c){
    c.translate(0,4);
    path(c,boatProfile,grad(c,0,7,0,42,'#e1ba7d','#c9582b','#854130','#442d35'),ink,2.1);
    path(c,[12,21,55,26,166,25,166,34,32,39,14,31],grad(c,28,21,25,42,'#273445','#1b2532'),ink,1.5);
    path(c,[2,6,40,9,151,12,170,11,171,15,37,14,6,11],'#ebe1b9',ink,1.7);
    for(let i=0;i<5;i++){
      const x=21+28*i,y=12+i*.49;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+14,y+16-i,x+28,y);
      c.lineWidth=2;c.strokeStyle='#3b2830';c.stroke();
      block(c,x-1,y-2,3,4,'#121b2c');
      line(c,x,y,x+2,y,brass,.8);
    }
    path(c,[28,25,58,27,64,28,35,28],'#906c5d');
    for(const x of [41,139]){
      line(c,x,14,x,29,'#312333',3);
      line(c,x+2,14,x+1,29,brass,.93);
      oval(c,x,28,6,9,ink);
      oval(c,x,28,4,7,'#40455a');
      oval(c,x+1,28,3,5,'#111f2a');
    }
    block(c,67,16,30,9,'#a04a2a');
    block(c,80,16,3,9,'#eee4b3');block(c,77,19,9,3,'#eee4b3');
  }

  function hoist(c,e,w,top,q,t){
    const {horizon:h,k}=frame;
    const px=w*.52+(2265-q)*.565,py=h+(top-h)*.58;
    if(px-362*k>w+18||px+154*k<-24||e.shore.returnTrip)return;
    const f=pier;f.cx=(w*.5-px)/k;f.cy=(h-py)/k;f.c=c;f.near=k/1040;
    c.save();c.translate(px,py);c.scale(k,k);c.lineJoin='round';
    const dark='#121e2e',side='#3a333d',copper='#c47851',sun='#eda566';
    const deck=layer('est-gantry',332,33,girder);
    // Reflection broken by a wake. It spreads under the cantilever and
    // remains below the surface, even on a very short mobile viewport.
    for(let i=0;i<20;i++){
      const x=sin(i*39+2*t)*9,y=1+i*2.7;
      const len=39+sin(37*i)*24;
      block(c,x-len,y,len*2,.7+i%3,'#080d20ae');
      block(c,x-160-len*.85,y+1,len*1.83,1,'#19172576');
      if(i%3===0)line(c,x-141,y,x-130+len*.5,y,'#b76d4499',1);
    }
    const profile=[-57,0,-44,-63,-18,-179,11,-179,40,-61,44,0,10,0,8,-63,-4,-112,-14,-65,-24,0];
    const paint=grad(c,-40,-148,-10,-24,'#78413a','#443440','#233648');
    const back=87;
    const high=-238;
    const rb=layer('est-lifeboat',176,47,boat);
    f.slab(-74,-20,155,20,back+14,93,'#283245',dark,'#684d42',dark,dark);
    f.slab(-71,-18,152,5,16,18,'#71514b',side,copper,dark,dark);
    f.bar(-76,-17,-3,79,-17,-3,'#bb896d',1.2);
    for(let i=-66;i<84;i+=21){
      block(c,i,-14,5,14,dark);
      block(c,i,-13,1.4,8,'#646473');
    }
    f.bar(4,-268,back,-247,high+5,back,dark,2.4);
    f.bar(3,-278,back,-14,high+37,back,dark,10);
    f.print(deck,-257,high,back);
    f.face(-255,high+31,72,high+31,back,0,'#1d2131',dark);
    for(let j=-238;j<72;j+=34){
      f.face(j,high+29,j+6,high+29,back,0,'#46303a',dark);
      f.bar(j,high+31,back,j+1,high+31,0,'#6e4642',1);
    }
    f.bar(0,-281,back,0,-281,0,copper,4);
    f.slab(-19,-285,22,101,back,84,'#744239',dark,copper,dark,dark);
    f.slab(-55,-216,92,42,back,81,paint,side,copper,dark,dark);
    block(c,-32,-202,64,15,grad(c,-32,-202,-32,-187,'#242437','#512e30'),ink);
    for(let i=0;i<5;i++){
      const x=-25+12*i;
      path(c,[x,-200,x+5,-200,x+1,-189,x-4,-189],'#d59055');
    }
    block(c,1,-275,2,37,'#1d1b2b');block(c,-10,-275,2,37,'#453c46');
    block(c,-17,-282,2,38,copper);
    f.bar(-224,high+24,0,-29,-178,0,dark,8);
    f.bar(-224,high+22,0,-29,-180,0,'#714035',3);
    f.print(deck,-257,high,0);
    for(const [x,y,xx,yy] of [[-247,high,0,-280],[3,-280,67,high],[-128,high,-7,-273]]){
      line(c,x,y,xx,yy,dark,2.4);line(c,x,y-1,xx,yy-1,'#b8724c',.76);
    }
    f.shell(0,0,profile,38,0,[side,side,copper,side,side,side,dark,dark,dark,dark,dark]);
    path(c,profile,paint,dark,2);
    line(c,-49,-39,-17,-178,copper,2);
    line(c,-16,-175,-3,-175,brass,2);
    for(let j=0;j<8;j++){
      const y=-158+j*15;
      const a=-18-j*3.4,b=10+j*3.3;
      line(c,a,y,b,y,dark,3.8);line(c,a,y-1,b,y-1,'#885042',1.7);
      if(j<5)line(c,j%2?a:b,y,j%2?b:a,y+16,dark,2.3);
    }
    const cab=[-67,-195,-63,-205,-14,-205,-14,-157,-61,-157];
    f.shell(0,0,cab,40,-4,[copper,sun,side,dark,side]);
    path(c,cab,'#8f4735',dark,2);
    block(c,-67,-206,56,4,copper,dark);
    path(c,[-64,-196,-49,-196,-49,-179,-62,-179],hull,dark,2);
    for(const x of [-47,-32]){
      block(c,x,-196,15,17,grad(c,x,-194,x+4,-178,'#142234','#547b83'),dark,1.8);
      path(c,[x+1,-194,x+10,-194,x+1,-183],'#7db1ae59');
    }
    block(c,-59,-171,41,2,'#d7a364');
    for(let j=0;j<5;j++)block(c,-56+j*5,-167,2,6,dark);
    for(let i=0;i<12;i++){
      const y=-168+i*12,x=-22-i*2.52;
      line(c,x,y,x+8,y,dark,1.3);
      block(c,x+2,y,1.8,1.5,sun);
      line(c,x+7,y-1,x+6,y+7,'#34243157',1);
      block(c,8+i*2.35,y,2,6,'#a8664a');
    }
    path(c,[-51,-202,-49,-205,-23,-205,-29,-201,-44,-201],'#d7a065');
    for(let i=-54;i<-20;i+=10)block(c,i,-173,1,1,'#e19758');
    for(const x of [23,36,49,62])line(c,x,-51,x,-20,dark,2.2);
    line(c,17,-49,66,-49,dark,2);
    line(c,17,-36,66,-36,side,1);
    f.slab(-56,-29,113,11,60,74,'#473540',side,copper,dark,dark);
    // Fasten the sling at the centre, bridle legs at the bow and stern.
    const age=e.shore.blast&&t?e.time-e.shore.blast.t:40;
    const impulse=age>=0&&age<9?Math.exp(-age*.84)*sin(age*4.29):0;
    const swing=sin(t*1.1)*.06+impulse*.28;
    const x=-166,y=high+33,z=24;
    const length=47+2*sin(t*.71);
    f.slab(x-18,y-5,36,16,49,54,'#774030',side,copper,dark,dark);
    f.panel(x-17,y-3,33,3,-6,'#cb823e');
    f.panel(x-14,y+3,28,5,-6,side);
    for(const d of [-1,1]){
      f.bar(x+d*9,y+8,z,x+length*sin(swing)+d*4,y+cos(swing)*length,z,dark,1.7);
      f.panel(x+d*13,y+4,2,2,-6,'#c29b6b');
    }
    const bx=f.x(x+length*sin(swing),z),by=f.y(y+cos(swing)*length,z);
    c.save();c.translate(bx,by);c.rotate(swing*.42);
    block(c,-6,-2,12,12,copper,dark,1.8);
    line(c,-5,1,0,7,dark,2.6);
    line(c,1,1,5,6,dark,2.6);
    c.rotate(-.055);
    for(const a of [-57,53]){
      line(c,0,8,a,63,dark,2.1);line(c,-1,8,a-1,63,'#97614a',.6);
    }
    f.cx-=bx;f.cy-=by;
    f.shell(-87,53,boatProfile,38,0,['#643732','#375264','#dbc491','#48414b',ink,ink,ink]);
    f.face(-87,58,83,64,30,0,'#4c3730',dark);
    for(const i of [-52,4,43])f.face(i,61,i+8,61,29,0,copper,ink);
    c.drawImage(rb,-87,49);
    for(const a of [-57,53]){
      oval(c,a,62,2.6,2.7,dark);
      oval(c,a-1,61,1.5,1.4,copper);
    }
    f.cx+=bx;f.cy+=by;
    c.restore();
    // High-visibility lamp and faded paint catch the blast.
    oval(c,-221,high+37,4.4,3.7,dark);
    oval(c,-221,high+38,2.8,2.6,'#ffe093');
    glow(c,-221,high+37,58,53,'#ffb64f',.68);
    if(age>=0&&age<1)glow(c,-111,-66,501,307,'#ff6735',.7*(1-age));
    haze(c,-54,-17,377,113,.42);
    c.restore();
  }

  function paint(c,e,w,top,t){
    const s=e.shore;
    const q=e.cameraX-s.start+w*.31;
    const u=clamp(q/(s.returnTrip?4320:4296));
    const k=max(.75,w/1100,min(top/338,1.27)),b=max(k,w/920,top/540);
    const h=top*.63;
    const sun=w*(.454-.248*u),ferry=w*(1.37-u*.766);
    const bank=w*.756-508*k-u*w*.438;
    const station=bank+558*k;
    Object.assign(frame,{horizon:h,k,sun,ferry,station});
    c.save();
    block(c,-16,-16,w+32,h+17,'#243349');
    const material=global.GameRenderer.images.pier_horizon?.width?'wet':'dry';
    const sky=layer('est-storm-'+material,1680,340,storm);
    c.drawImage(sky,sun-474*b,h-340*b,1680*b,340*b+1);
    const city=layer('est-city',1728,112,skyline);
    c.drawImage(city,sun-512*b-w*.032*u,h-112*b,1728*b,112*b+1);
    const shore=layer('est-bank',1480,194,terminal);
    c.drawImage(shore,bank,h-194*k,1480*k,194*k+.5);
    glow(c,sun,h-31,241,121,'#ff8b38',.34);
    c.globalCompositeOperation='lighter';
    glow(c,sun,h-38*b,156,98,'#ffb13e',.31);
    glow(c,sun,h-47*b,185,39,'#ffca4f',.19);
    c.globalCompositeOperation='source-over';
    haze(c,station+sin(t*.19)*14,h-8,518,51,.59);
    haze(c,bank+210+cos(t*.16)*33,h-9,467,64,.28);
    river(c,w,top,h,t,q,sun,ferry,k);
    global.Harbor.current(c,w,h,top,q,sun,ferry,t);
    bridge(c,w,q,t);
    hoist(c,e,w,top,q,t);
    c.restore();
    return frame;
  }
  global.Estuary={paint};
})(window);
