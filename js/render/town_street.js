(function(global){
  'use strict';
  const D=global.District,S=global.SetPiece;
  const {grad,layer,block,weather}=S;
  const {path,line,glow,oval,mod}=D;
  const ink='#0f1726',deep='#172436',rim='#617187';
  const {min,max,sin,abs}=Math;
  function city(c,w,h){
    const r=D.seed(903);
    for(let i=0;i<2;i++)for(let x=-72;x<w;){
      const size=43+Math.floor(r()*87);
      const y=90+r()*195+i*103;
      const col=i?'#354e6a':'#47607c';
      block(c,x,y,size,h-y,col);
      block(c,x+3,y-5,size*.41,6,col);
      if(r()>.51){
        const q=x+size*.7;
        line(c,q,y,q,y-27,col,2);line(c,q-13,y-22,q+11,y-22,col,2);
      }
      for(let j=x+11;j<x+size-12;j+=18)for(let k=y+12;k<h-60;k+=26){
        const a=r();
        if(a>.47)block(c,j,k,7,12,a>.955?'#e1ac6e':i?'#293952':'#384b63');
      }
      x+=size-2;
    }
    block(c,0,h-203,w,203,grad(c,0,h-203,0,h,'#6886a000','#84a4b9d1'));
  }
  function yardWall(f,x,sign){
    const c=f.c;
    const k=sign*(f.cx-x);
    if(k<0)return;
    const left=sign>0,col=left?'#344158':'#413848';
    const roof=left?161:148;
    f.face(x,roof,x,465,0,1240,grad(c,f.x(x,0),0,f.x(x,1240),0,'#1b2435',col,'#50617a'));
    f.bar(x,roof,0,x,roof,1240,ink,9);
    f.bar(x,roof-2.5,0,x,roof-2.5,1240,rim,1.9);
    for(let y=roof+19;y<452;y+=16)f.bar(x,y,0,x,y,679,'#090d2045',1.4);
    f.face(x,383,x,465,0,895,'#17233696');
    f.face(x,291,x,308,0,820,deep,ink,1.3);
    f.bar(x,290,0,x,290,820,'#666378',2);
    // Warm slit windows turn away from the viewer along both return walls.
    for(let j=4;j>=0;j--){
      const z=62+j*170;
      f.face(x,roof-4,x,465,z,z+22,'#1a2437b5',ink);
      f.bar(x,roof,z+22,x,465,z+22,'#65667b',2);
      if(k<78)continue;
      for(let i=0;i<2;i++){
        const top=i?322:190,a=z+48,b=z+133;
        const lit=left?i&&j===2:!i&&j===1;
        f.face(x,top,x,top+83,a,b,lit?'#d48855':j>2?'#2b3c58':ink,deep,1.7);
        f.bar(x,top+29,a,x,top+29,b,deep,2);
        f.bar(x,top,a+38,x,top+83,a+38,deep,2);
        f.bar(x,top+84,a-9,x,top+84,b+13,ink,5);
        f.bar(x,top+82,a-9,x,top+82,b+13,lit?'#c87955':rim,1.6);
      }
    }
    f.bar(x,463,0,x,463,1240,ink,6);
    f.bar(x,457,0,x,457,1240,'#69758a',1.8);
  }
  function stairs(c,w,h){
    // Steel stair and landing, painted once with an open silhouette.
    const bottom=h-29;
    for(let i=0;i<2;i++){
      const side=i*6;
      line(c,14+side,bottom,201+side,48,ink,8);
      line(c,14+side,bottom-41,201+side,7,deep,4);
      line(c,14+side,bottom-43,201+side,5,'#768398',1.4);
      for(let j=0;j<=12;j++){
        const x=14+187*j/12,y=bottom+(48-bottom)*j/12;
        block(c,x-4,y-8,20,6,'#333d52',ink,2);
        line(c,x+side,y-42,x+side,y-4,ink,j%3===0?4:2);
      }
    }
    block(c,0,bottom,w,14,ink);
    block(c,173,44,w-172,10,'#202534',ink,3);
    block(c,0,bottom+1,w,3,rim);
    block(c,175,44,w-174,2.4,rim);
    for(let x=208;x<w;x+=17)line(c,x,6,x,44,ink,3);
    line(c,206,6,w,6,deep,4);
    for(let i=0;i<3;i++)line(c,7,22+i*6,186+i*12,56+i*8,ink,1.5);
    for(let x=23;x<w;x+=91)block(c,x,bottom+14,6,15,deep);
  }
  function drain(c,w,h){
    const r=D.seed(771);
    block(c,0,9,w,h-12,grad(c,0,0,w,0,'#1b2435','#434452','#373d4f','#1c2234'),ink,3);
    for(let i=11;i<h;i+=12){
      line(c,0,i,w-1,i,'#0e122664',1.8);
      for(let x=i%24>10?3:12;x<w;x+=22){
        line(c,x,i,x,i+12,'#141829a6',1.6);
        if(r()>.66)block(c,x+1,i+1,19,10,r()>.5?'#1516256b':'#9e7b6e52');
      }
    }
    block(c,0,6,w,14,grad(c,0,6,0,20,'#777783','#222c40','#171d2c'),ink,2.4);
    block(c,5,19,7,h-21,grad(c,5,0,12,0,'#516178','#243049','#15182a'),ink,1.1);
    for(let i=29;i<h-13;i+=58){
      block(c,4,i,9,4,'#474451',ink,1);
      block(c,4,i,9,1,'#84828b');
      line(c,14,i,17,i+6,ink,1.5);
    }
    block(c,0,h-82,w,80,grad(c,0,h-82,0,h,'#10182500','#101827b5'));
    block(c,0,h-19,w,13,'#313547',ink,2);
    block(c,0,h-20,w,2,'#626574');
    weather(c,w,h,642,88);
  }
  function pavement(c,w,h){
    const r=D.seed(319);
    for(let j=0;j<90;j++){
      const left=r()*w,top=r()*h,size=6+r()*49;
      if(j%4===0)path(c,[left,top,left+size*.6,top-4,left+size,top,left+size*.7,top+2,left+12,top+2],'#09142870');
      line(c,left,top,left+size,top-2*r(),j%5?'#12203785':'#b0c5d261',r()*2+.3);
    }
    weather(c,w,h,19,245);
    for(let u=0;u<6;u++){
      let x=r()*w,y=r()*h;
      for(let j=0;j<5;j++){
        const nx=x+(r()-.47)*21,ny=y+r()*12;
        line(c,x,y,nx,ny,'#0e16267d',r()+.4);x=nx;y=ny;
      }
    }
    block(c,0,0,w,h,grad(c,0,0,w,0,'#070d1dba','#050d1600','#070d1dba'));
    path(c,[0,133,236,48,236,74,0,164],'#0609166b');
    for(let i=0;i<5;i++)line(c,0,89+9*i,w,25+9*i,'#0c152639',2.4);
  }
  function car(c,w,h){
    const g=global.GameRenderer;
    c.drawImage(g._streetCar(g.images.prop_alarm_car),0,0,w,h);
    c.globalCompositeOperation='source-atop';
    block(c,0,0,w,h,grad(c,0,0,0,h,'#758ca774','#27385293','#131f36c8'));
  }
  function rear(c,f,x){
    if(!global.GameRenderer.images.prop_alarm_car?.width)return;
    const frame=layer('wreckBack',272,132,car);
    const z=844;
    oval(c,f.x(x+120,z),f.y(465,z),75,7,'#0a1427cc');
    f.print(frame,x+13,363,z,215,104);
    block(c,f.x(x+12,z),f.y(348,z),217*f.k(z),116*f.k(z),
      grad(c,0,f.y(348,z),0,f.y(464,z),'#5f7c9f00','#5f7c9f46'));
  }

  function wire(c,f,x,y,z,X,Y,Z,h,width,col=ink){
    const a=f.x(x,z),b=f.y(y,z),u=f.x(X,Z),v=f.y(Y,Z);
    c.beginPath();c.moveTo(a,b);c.quadraticCurveTo((a+u)*.5,(b+v)*.5+h,u,v);
    c.lineWidth=width;c.strokeStyle=col;c.stroke();
  }
  function alley(c,f,x,w,landing){
    const right=x+w,t=f.t;
    const wash=layer('streetFog',330,355,(g,W,H)=>{
      block(g,0,0,W,H,grad(g,0,58,0,H,'#0e1e3400','#1b3049','#607a93','#879ba6'));
      g.globalCompositeOperation='destination-in';
      block(g,0,0,W,H,grad(g,0,0,W,0,'#00000000','#000','#000','#000','#000','#000','#000','#00000000'));
    });
    c.drawImage(wash,x-44,0,w+88,357);
    f.open(x,90,w,376);
    block(c,x,121,w,345,grad(c,x,121,x,220,'#192a4200','#405874'));
    const towers=layer('yards',1550,440,city);
    f.print(towers,-248,35,1130,1610,448);
    const far=f.y(464,1130);
    block(c,x,far-5,w,468-far,grad(c,x,far,x,461,'#697f93','#313e57','#1d273b'));
    for(let j=0;j<2;j++)f.bar(x+24+j*192,464,0,x+24+j*192,464,1120,'#9babc357',1.3);
    for(let z=1010;z>0;z-=113)f.bar(x,465,z,right,465,z,'#111b2f6b',1.6);
    c.drawImage(layer('yardFloor',242,176,pavement),x,far-5,w,468-far);
    rear(c,f,x);
    yardWall(f,x,1);yardWall(f,right,-1);
    f.panel(x,166,7,299,491,ink);
    f.panel(x,165,78,10,491,deep,ink);
    f.bar(x+3,204,491,x+40,169,491,ink,3);
    f.panel(x+49,167,30,9,491,'#d6ae81',ink);
    glow(c,f.x(x+66,491),f.y(177,491),62,48,'#ffb35f',.38);
    if(landing)f.print(layer('fireEscape',274,223,stairs),x-14,165,255,w+29,174);
    else{
      f.slab(x-6,248,w+12,14,411,61,'#35445c',deep,rim,ink);
      for(let j=0;j<w;j+=19)f.bar(x+j,214,349,x+j,249,349,ink,2.6);
      f.bar(x,214,349,right,214,349,ink,3.8);
    }
    wire(c,f,x,178,3,right,161,180,65,2.3);
    wire(c,f,x,189,0,right,163,180,95,1.3);
    wire(c,f,x,261,8,right,255,623,92,2.1);
    const x0=f.x(x+33,0);
    line(c,x0,189,x0,467,ink,6);
    wire(c,f,x,179,0,x+33,189,0,7,2);
    line(c,x0+2,198,x0+2,457,'#4e586a',2);
    f.bar(x+24,296,6,x+97,257,39,ink,6);
    f.bar(x+9,257,3,x+95,258,41,deep,9);
    f.panel(x+60,250,42,12,36,'#546478',ink,2);
    f.panel(x+64,262,34,4,36,'#fbd99d');
    const on=1-.73*Math.max(0,sin(t*16+f.j))**12;
    glow(c,f.x(x+77,36),f.y(265,36),67,50,'#ffc079',on*.32);
    block(c,x,408,w,55,grad(c,x,408,x,460,'#10192900','#0a1525ab'));
    f.shut();
    // Lintel and kerbs remain in the wall plane.
    const edging=layer('yardDrain',36,322,drain);
    f.slab(x-25,153,30,310,0,19,'#273348',ink,rim,ink);
    f.slab(right-5,151,35,312,0,18,'#3e4253',deep,rim,ink);
    f.print(edging,x-26,141,-19,34,329);
    f.print(edging,right-6,139,-18,36,329);
    wire(c,f,x-34,161,-16,right+36,145,-15,94,2.9);
    wire(c,f,x-34,149,-16,right+36,151,-15,144,1.4);
    block(c,x-3,461,w+10,5,'#131d30');
    block(c,x-5,466,w+16,2,'#8993a2');
  }
  function backRoom(c,w,h,clinic,n){
    const dark=clinic?'#17232e':'#271f2b';
    const bulb=clinic?'#7fd2bb':'#f1af68';
    const r=D.seed(414+n);
    block(c,0,0,w,h,grad(c,0,0,0,h,dark,clinic?'#4c635f':'#926046',dark));
    for(let i=0;i<5;i++){
      const x=5+i*79;
      block(c,x,14,73,111,dark,ink,3);
      block(c,x+2,15,68,64,grad(c,0,17,0,79,clinic?'#2f393f':'#784b36',dark));
      for(let j=0;j<3;j++){
        for(let q=x+6;q<x+62;q+=7+Math.floor(r()*6)){
          if(r()>.65)continue;
          const rh=6+r()*11,rw=5+r()*4,ry=38+j*22-rh;
          const bottle=r()<.61;
          const tint=clinic?['#647d72','#728790','#95998d','#657880']:['#ac815c','#684339','#885041','#72493e'];
          block(c,q,ry,rw,rh,tint[(q+j)%4],ink,1.3);
          if(bottle)block(c,q+1.6,ry-3,rw-3,4,dark);
          block(c,q+1,ry+rh*.6,rw-2,2,bulb);
          block(c,q+rw-3,ry+1,3,rh-1,'#0e122877');
        }
        block(c,x+1,38+j*22,70,6,'#403844',ink);
        block(c,x+1,38+j*22,68,1.2,'#878480');
      }
      block(c,x+6,91,61,31,clinic?'#384453':'#4b3432',ink,2.4);
      block(c,x+34,92,3,33,dark);
    }
    block(c,138,20,110,113,dark,ink,3);
    block(c,150,29,79,108,grad(c,149,25,196,91,bulb,clinic?'#427274':'#70463c','#252437'));
    block(c,182,29,5,106,deep);
    block(c,147,44,82,5,deep);
    line(c,143,12,264,12,ink,8);
    line(c,147,12,258,12,bulb,4);
    glow(c,189,19,114,58,bulb,.35);
    block(c,0,90,w,47,grad(c,0,89,0,134,'#090d2100','#071323b6'));
    weather(c,w,h,84+n,231);
  }
  function display(c,w,h,clinic,n){
    const r=D.seed(528+n),cold=clinic?'#526a70':'#5d4140';
    // The broken pane retains its gasket and a few oblique reflections.
    block(c,1,1,w-2,h-2,null,'#121722',4);
    const jamb=clinic?w*.45:w*.59;
    for(const x of [3,jamb,w-8]){
      block(c,x,0,7,h,cold,ink,2);
      block(c,x,2,1.5,h-3,'#939491');
    }
    block(c,1,20,w-2,6,cold,ink,2);
    block(c,3,20,w-5,1.4,'#959791');
    block(c,7,5,w-14,13,'#7283963e');
    block(c,0,0,w,5,ink);
    const x=clinic?jamb+8:10,ww=clinic?w-jamb-17:jamb-12;
    c.save();c.beginPath();c.rect(x,26,ww,h-30);c.clip();c.translate(x,26);
    block(c,0,0,ww,h,'#66779238');
    path(c,[0,0,ww,0,ww,13,16,104,0,94,0,60,55,0],'#8aa5bd27');
    line(c,0,93,89,0,'#a5b4b854',2);
    // A diagonal break leaves a gap through which the shelves are visible.
    const shard=[0,25,18,33,27,24,39,35,62,7,59,39,67,48,ww,35,ww,104,-4,105];
    c.globalCompositeOperation='destination-out';path(c,shard,ink);
    c.globalCompositeOperation='source-over';path(c,shard,null,'#a0b7bc91',1.45);
    line(c,30,31,11,8,'#d4ebf17d');
    line(c,39,35,28,2,'#d4ebf17d');
    c.restore();
    // Window sill, tiled bulkhead, and the skewed door beside it.
    block(c,x-4,h-29,ww+8,26,grad(c,0,h-29,0,h,cold,'#232a37'),ink,2);
    for(let j=15;j<ww;j+=23)line(c,x+j,h-27,x+j,h-3,'#171c2d');
    block(c,x-6,h-34,ww+12,7,'#3f4655',ink,2);
    block(c,x-5,h-34,ww+9,1.8,'#8e8676');
    const door=clinic?12:jamb+9;
    c.save();c.translate(door,h-9);c.rotate(n%2?-.08:.04);
    block(c,0,-h+39,37,h-37,null,ink,6);
    block(c,0,-h+39,37,h-37,null,cold,3);
    block(c,0,-27,37,29,cold,ink,2);
    line(c,2,-23,34,-23,'#8e8991',1.6);
    block(c,29,-43,4,13,'#9b9082',ink,1.4);
    c.restore();
    block(c,0,0,w,46,grad(c,0,0,0,45,'#0b1120c5','#0b112000'));
    for(let j=0;j<39;j++)block(c,4+r()*(w-11),h-9-r()*6,1+r()*7,1+r()*2,r()>.5?ink:'#88959b');
    block(c,0,h-7,w,6,'#444253',ink,2);
    block(c,0,h-7,w,1,'#727a81');
  }
  function shop(c,f,x,w,clinic,n){
    if(!f.visible(x,w,80))return;
    const y=clinic?339:333,b=464,h=b-y;
    if(!clinic&&(n===2||n===1)){
      grated(c,f,x,y,w,h,n);
      return;
    }
    const tone=clinic?'#7ab7b2':'#cd8955';
    const lit=clinic?'#7cf5c0':'#ffb461';
    const back=layer('backRoom'+clinic,403,134,(g,W,H)=>backRoom(g,W,H,clinic,clinic?6:1));
    const front=layer('pane'+clinic+n%2,w,h,(g,W,H)=>display(g,W,H,clinic,n));
    f.open(x,y,w,h);
    block(c,x,y,w,h,'#131b2b');
    f.print(back,x+w*.5-202,y,215,404,h);
    f.surround(x,y,w,h,0,215,clinic?'#233245':'#3e2f39','#151d2b','#223346',ink);
    const side=f.cx>x+w*.5?x:x+w;
    for(let i=0;i<4;i++){
      const z=42+i*41;
      f.face(side,y+18,side,b-13,z,z+6,'#0b1727');
      f.bar(side,y+24,z+7,side,b-37,z+7,'#445166',1.15);
    }
    f.bar(x,b,139,x+w,b,139,tone,1.6);
    f.bar(x,b-94,82,x+w,b-94,82,deep,5);
    f.slab(x+4,b-44,w*.67,41,95,21,clinic?'#2e4650':'#432f33',deep,tone,ink);
    f.slab(x+1,b-51,w*.68,7,98,28,'#69655d',ink,'#ad9878',ink);
    f.slab(x+w*.39,b-75,23,22,87,9,'#303847',ink,rim,ink);
    f.bar(x+w*.44,b-76,77,x+w*.44,b-87,77,deep,6);
    f.bar(x+w*.42,b-88,77,x+w*.47,b-88,77,ink,8);
    f.bar(x+w*.42,b-88,77,x+w*.47,b-88,77,lit,2);
    if(mod(n,3)){
      const u=x+w*.62;
      f.panel(u,y-1,2,29,94,ink);
      f.slab(u-13,y+20,26,10,106,19,'#222838',deep,rim,lit);
      f.panel(u-10,y+29,20,3,87,lit);
      glow(c,f.x(u,87),f.y(y+34,87),65,57,lit,.38);
    }
    f.shut();
    f.print(front,x,y,0);
    // Project the whole length of the marquee. Its end cap changes
    // sides when the player passes it.
    if(clinic)pharmacy(c,f,x,y,w,h,n);
    else diner(c,f,x,y,w,h,n===3?49:29);
    f.slab(x-5,b-3,w+10,6,0,23,'#343746',deep,'#736d6b',ink);
    f.bar(x,b-5,-23,x+w,b-5,-23,'#8e9296',1.6);
  }

  function shutter(c,w,h){
    block(c,2,1,w-4,h-4,grad(c,0,0,w,h,'#233348','#404355','#31384a','#1a2636'),ink,3);
    const r=D.seed(16);
    for(let i=8;i<h-16;i+=9){
      block(c,5,i,w-10,3,'#151826bd');
      block(c,5,i+3,w-10,1,'#85858a94');
      if(i%3===2)block(c,r()*131,i+2,r()*47,1.3,'#ac8c75b7');
    }
    block(c,6,h-41,w-11,37,grad(c,0,h-41,0,h,'#090d1e00','#050916bf'));
    for(let x of [3,w-8]){
      block(c,x,0,6,h,'#4e4b53',ink,2.4);
      block(c,x,0,2,h,rim);
    }
    block(c,1,h-8,w-2,7,'#353848',ink,2);
    block(c,1,h-7,w-2,2,'#848689');
    weather(c,w,h,176,403);
    c.beginPath();c.moveTo(12,66);c.quadraticCurveTo(87,87,w-10,33);
    c.strokeStyle='#1d1723';c.lineWidth=4;c.stroke();
    c.setLineDash([5,4]);c.strokeStyle='#a09587';c.lineWidth=1.4;c.stroke();
    c.setLineDash([]);
    path(c,[92,66,110,61,113,78,97,82],'#7c5542',ink,2);
    line(c,96,67,108,63,'#c38d51',2);
  }

  function awning(c,w,h){
    const tones=[['#c68271','#965045','#5e3142'],['#bcb79d','#867469','#443943']];
    for(let i=0;i<11;i++){
      const x=w*i/11,u=w*(i+1)/11;
      const end=i===3?10:i===8?12:h-4;
      const pigment=grad(c,x,1,u,16,...tones[i%2]);
      path(c,[x,1,u,1,u,end,u-5,end+2,x+7,end+2,x,end],pigment,ink,1.3);
      line(c,x+1,2,u-2,2,i%2?'#e7d2a7':'#ffc092',1.45);
      if(i===3)path(c,[x,7,u-4,8,x+6,21,x+1,19],pigment,ink,1.3);
    }
    weather(c,w,h,945,105);
  }
  function pharmacy(c,f,x,y,w,h,n){
    const z=-24;
    // Cross-lit narrow lobby with a partly open sliding door.
    block(c,x+10,y+24,w-15,h-35,grad(c,x,y,x+w,y,'#27575705','#42998e33','#1d555438'));
    f.slab(x-3,y-2,w+6,9,0,23,'#254448',ink,'#828582','#366a62');
    f.panel(x+19,y+6,w-38,3,z,'#498d82');
    const k=mod(f.j,4)===0?.34:.9;
    if(n===5||n===6){
      f.panel(x+27,y+6,w-55,2,z,'#9bedd3');
      const u=f.x(x+w*.53,z);
      glow(c,u,f.y(y+9,z),w*.56,36,'#37d5a5',.19*k);
      glow(c,u,f.y(y+102,0),92,22,'#43bcab',.11*k);
    }
    // A tilt of just a few degrees catches the ambient edge of the glass.
    const door=x+w*.42;
    f.surround(door-32,y+26,37,h-31,0,-12,'#3b575e',ink,ink);
    f.panel(door-32,y+26,37,h-33,-12,'#50839243','#172537',3.3);
    f.bar(door-28,y+28,-12,door-28,y+h-9,-12,'#73949c',2);
    f.bar(door-27,y+52,-12,door,y+29,-12,'#73949c77',3.7);
    f.bar(door-27,y+61,-12,door,y+37,-12,'#9ac7c897',1.5);
    f.bar(door-24,y+69,-12,door-24,y+88,-12,'#171c2a',3.7);
  }
  function diner(c,f,x,y,w,h,reach){
    const cloth=layer('dinerCloth',249,23,awning);
    const a=6;
    f.face(x-a,y+1,x+w+a,y+1,0,-reach,'#332334',ink,2);
    const segments=11,step=(w+12)/segments;
    for(let i=0;i<segments;i++){
      const u=x-a+i*step;
      f.face(u,y+2,u+step,y+2,0,-reach,i%2?'#938778':'#984b45',ink,.8);
    }
    f.print(cloth,x-6,y+2,-reach,w+12,21);
    line(c,x+17,y+27,x+w*.55,y+27,'#281f2c',5);
    line(c,x+19,y+27,x+w*.55-2,y+27,'#fcd39c',1.7);
    glow(c,x+w*.31,y+28,79,46,'#ff9944',.29);
    const red=grad(c,0,y+54,0,y+116,'#ffc17714','#ffb96a00');
    block(c,x+2,y+28,w-8,86,red);
  }
  function grated(c,f,x,y,w,h,n){
    const drop=h-(n===2?7:32);
    block(c,x,y,w,h,grad(c,x,y,x,y+h,'#151423','#08111e'),ink,2);
    f.print(layer('lockup',214,120,shutter),x-1,y,-4,w+2,drop);
    f.slab(x-6,y-2,w+12,10,0,15,'#413e47',ink,rim,ink);
    f.panel(x,y+5,w,2,-15,'#896757');
    if(n===1){
      for(let j=0;j<4;j++)f.panel(x+19+j*19,y+drop+2,15,h-drop-3,29,'#253144');
      glow(c,x+59,y+h-18,59,14,'#5d97bc',.2);
    }
  }
  function canopy(c,w,h){
    const g=grad(c,0,0,w,h,'#0f1b28','#344052','#2f3e52','#121d28');
    block(c,2,5,w-4,h-11,g,ink,4);
    for(let i=11;i<h-14;i+=13){
      block(c,7,i,w-15,2,'#192134');
      for(let x=i%2?7:24;x<w-10;x+=41)block(c,x,i,1.6,14,'#1b2435');
    }
    block(c,11,40,w-26,h-70,'#111a2a',ink,4);
    block(c,13,43,w-31,17,'#48566a');
    for(let x=15;x<w-26;x+=32){
      block(c,x,44,27,15,x%5?'#162438':'#635755');
      block(c,x+1,44,5,14,'#273749');
    }
    block(c,18,64,w-40,h-88,'#243143');
    for(let i=72;i<h-24;i+=11){
      block(c,20,i,w-46,4,'#101c2a');
      block(c,20,i+4,w-46,1,'#565265');
    }
    block(c,1,1,w-1,12,'#263345',ink,2);
    block(c,0,2,w,2,'#777581');
    weather(c,w,h,331,628);
    line(c,40,61,46,74,ink,3);
    path(c,[48,75,84,86,82,92,42,82],'#342a31',ink,3);
  }
  function garage(c,f,x,w,n){
    // The hanging lead starts on the neighbouring house, 126 units left.
    if(!f.visible(x-126,w+126,85))return;
    const floor=473,y=227;
    // Only the garage occupies this corner. A sideways rolling shutter
    // and the return of its portico occlude the car on the adjoining block.
    f.slab(x,y,w,242,0,29,'#384054','#202733','#716860',ink);
    f.print(layer('yardGarage',229,253,canopy),x-4,y-8,-29,w+6,251);
    f.slab(x+1,y+43,w-4,14,-28,49,'#384358',ink,'#927964',ink);
    f.slab(x-3,y+22,16,209,-21,25,'#253344',ink,rim,deep);
    f.slab(x+w-24,y+27,15,212,-21,25,'#253344',ink,rim,deep);
    f.bar(x+w*.4,y+56,-72,x+w*.73,y+56,-72,'#e1bd79',2.4);
    f.bar(x+w*.4,y+59,-72,x+w*.73,y+59,-72,ink,1.8);
    f.slab(x,y+239,w,8,0,47,'#413e44',ink,'#696271',ink);
    wire(c,f,x-126,y-16,0,x+w*.74,y-2,-30,73,3);
    const u=f.x(x+w*.6,-72),v=f.y(y+57,-72);
    glow(c,u,v,97,93,'#ff9949',.33);
    glow(c,x+w*.62,floor-9,w*.48,22,'#d87234',.16);
  }
  S.rooms.suburbs=(c,f,d,p)=>{
    const n=mod(p.j,20);
    if(mod(p.i,3)!==1&&f.visible(419,253,78))alley(c,f,424,241,p.i%2===0);
    if(mod(p.i,3)!==2)shop(c,f,194,214,false,n%5);
    if(n%4!==0)shop(c,f,702,200,true,5+mod(n+1,4));
    D.chemistSign(c,d,p);
    if(mod(p.i,2)===1)garage(c,f,976,199,n);
  };
})(window);
