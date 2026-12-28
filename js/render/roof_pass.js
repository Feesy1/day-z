// Hardware on the coupled roofs. The moving cable is drawn in front of
// the belt, the winch, signal arm and turret are behind the fighters.
(function(global){
  'use strict';
  const {min,max,abs,sin,cos,PI}=Math;
  const {line,oval,path,glow}=global.District;
  const ink='#0b131e',amber='#ffb832',lime='#72ffcc',blue='#8eeaff';
  const clamp=k=>min(1,max(0,k));
  const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  function block(c,m,x,y,w,h,depth,tone,face){
    m.box(c,x,y,x+w,y+h,0,depth,tone,'#202d3f');
    rect(c,x,y,w,h,face);c.strokeStyle=ink;c.lineWidth=2.8;c.strokeRect(x,y,w,h);
    line(c,x+2,y+2,x+w-2,y+2,tone,1.8);
  }
  function rivet(c,x,y){
    oval(c,x,y,3.8,3.8,ink);oval(c,x-.5,y-1,2.1,2.1,'#b3c0be');
  }
  function stripes(c,x,y,n,tone){
    rect(c,x,y,16*n+9,13,ink);
    for(let i=0;i<n;i++,x+=16)path(c,[x+1,y+11,x+10,y+2,x+19,y+2,x+10,y+11],tone);
  }
  function chevron(c,x,y,dir,tone,k){
    c.save();c.translate(x,y);c.scale(dir*k,k);
    path(c,[-12,-14,0,-14,15,0,0,14,-12,14,2,0],tone,ink,3.1);
    c.restore();
  }

  function pad(c,e,g,age){
    const t=e.time;
    const active=g.live;
    if(!active&&age>1.17)return;
    const w=g.span;
    const color=age>=0?lime:active?amber:'#aa8c50';
    c.save();c.translate(g.x,e.groundY);
    const flash=.54+.46*sin(t*9);
    oval(c,-w,1,49,10,'#092335b3');
    path(c,[-w-26,-9,-w+20,-9,-w+23,9,-w-23,9],ink);
    rect(c,-w-18,-4,36,9,color);
    if(active){
      glow(c,-w,0,108,33,color,.47+.41*flash);
      const n=e.player.x-g.x;
      for(let j=0;j<3;j++){
        const d=(t*1.14+j/3)%1;
        const x=-12-d*(w-14);
        if(x>n+4)continue;
        chevron(c,x,-16,-1,amber,.62+.24*d);
      }
      chevron(c,-w+4*sin(11*t),-54+3*sin(t*6),-1,amber,1.27);
    }else if(age>=0){
      const f=clamp(1.7-age*1.51);
      c.globalAlpha=f;
      glow(c,0,0,255,42,lime,.33);
      for(let i=0;i<3;i++)chevron(c,-49+i*44+17*age,-16,1,lime,.84);
    }
    c.restore();
  }
  function arm(c,k,color){
    c.save();c.translate(130,-117);
    c.rotate(k*1.99);
    path(c,[-9,9,-88,9,-106,0,-88,-10,0,-10,8,2],color,ink,4);
    for(let j=0;j<4;j++)path(c,[-41-j*16,8,-32-j*16,8,-23-j*16,-9,-32-j*16,-9],ink);
    line(c,-91,-7,-13,-7,'#fff0bb',2.2);
    oval(c,0,0,12,12,ink);oval(c,0,0,7,7,'#8e9da5');
    c.restore();
  }
  function turret(c,g,t,age){
    const s=g.shot,turn=s?.dir||1;
    const shot=s?max(0,1-(t-s.at)*9):0;
    const height=clamp((age-.05)*6)*clamp((3.83-age)*3.5);
    if(!height)return;
    c.save();c.translate(79,-43-60*height);
    c.scale(turn,1);
    const a=s?Math.atan2(s.ty-s.y,max(50,abs(s.tx-s.x))):-.1;
    c.rotate(a);
    c.translate(-shot*15,0);
    rect(c,12,-10,98,19,ink);
    rect(c,12,-6,96,10,'#506275');rect(c,12,-6,96,3,'#9babb0');
    rect(c,88,-12,24,24,ink);
    for(let i=0;i<3;i++)rect(c,91+7*i,-6,3,12,'#8c9ca2');
    path(c,[-45,-21,-31,-32,22,-32,45,-15,45,11,30,19,-47,13],'#445663',ink,4);
    path(c,[-42,-20,-30,-29,21,-29,35,-20],'#b4bdb4');
    rect(c,-31,-11,48,17,ink);rect(c,-26,-6,35,6,lime);
    if(shot>0){
      c.globalAlpha=shot;
      glow(c,119,1,127,99,amber,.77);
      path(c,[108,0,132,-17,125,-6,160,1,124,7,132,17],'#fff4c0');
    }
    c.restore();
    if(shot&&abs(s.tx-s.x)>122){
      const x=s.tx-s.x,y=s.ty-s.y,f=109/Math.hypot(x,y);
      c.save();c.globalAlpha=shot;
      line(c,79+x*f,-103+y*f,79+x,-103+y,'#ffb75793',8);
      line(c,79+x*f,-103+y*f,79+x,-103+y,'#fff2b6',2.8);
      c.restore();
    }
  }
  function coil(c,x,t){
    rect(c,x-4,-126,8,93,ink);
    for(let i=0;i<4;i++){
      oval(c,x,-99+i*15,14,6,ink);oval(c,x,-101+i*15,12,4,'#567786');
      oval(c,x,-103+i*15,9,2,blue);
    }
    oval(c,x,-118,11,11,ink);oval(c,x,-118,8,8,blue);
    glow(c,x,-118,62,54,blue,.58+.21*sin(t*11));
  }
  function winch(c,e,g){
    const x=g.x,m=global.VanFrame.forProp(e,x,1,0,0),t=e.time;
    const age=g.open==null?-1:t-g.open;
    const open=age>=0,k=1-(1-clamp(age*4.2))**3;
    const tension=open?1:g.live?clamp((g.x-e.player.x)/g.span):0;
    const color=open?lime:g.live?amber:'#ff7046';
    pad(c,e,g,age);
    c.save();c.translate(x,e.groundY);
    oval(c,98,1,113,13,'#040f19b8');
    // Signal mast with a sprung interlock and hinged warning arm.
    block(c,m,116,-157,26,155,42,'#8797a0','#354452');
    rect(c,122,-122,10,109,ink);
    rect(c,125,-117,4,91,'#849191');
    if(g.type==='arc'){
      coil(c,36,t);coil(c,157,t);
      if(age>=0&&age<.56){
        const y=-135-39*abs(sin(t*51));
        const bolt=[36,-118,53,y,77,y+22,92,y-7,124,y-13,157,-118];
        c.beginPath();c.moveTo(36,-118);
        for(let i=2;i<bolt.length;i+=2)c.lineTo(bolt[i],bolt[i+1]);
        c.strokeStyle=blue;c.lineWidth=8;c.stroke();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();
      }
    }else if(g.type==='air'){
      for(let j=0;j<2;j++){
        const z=34+22*j;
        oval(c,z,-65,11,13,ink);rect(c,z-11,-64,22,44,ink);
        oval(c,z,-62,8,11,'#bd6638');rect(c,z-8,-60,16,39,'#9f4b2b');
        line(c,z-4,-68,z-4,-33,'#f9a750',3);
        rect(c,z-10,-50,20,10,'#273b48');
      }
    }
    arm(c,k,color);
    block(c,m,109,-179,40,37,42,'#8495a0','#26313a');
    oval(c,129,-160,15,15,ink);oval(c,129,-160,10,10,color);
    glow(c,129,-160,85,79,color,.46+.19*sin(12*t));
    block(c,m,16,-29,159,27,64,'#94a3a8','#3d4c58');
    stripes(c,24,-19,8,open?lime:amber);
    for(const a of [23,164])rivet(c,a,-22);
    // Reveal the countermeasure as the spool collapses.
    if(g.type==='gun'&&open)turret(c,g,t,age);
    if(k<1){
      c.save();c.translate(78,-70+k*59);c.scale(1,1-k*.63);
      oval(c,0,0,45,45,ink);oval(c,0,0,41,41,'#576373');
      oval(c,0,0,36,36,ink);
      c.beginPath();c.arc(0,0,40,PI,PI*1.65);c.strokeStyle='#bac8c5';c.lineWidth=2.2;c.stroke();
      for(let j=0;j<4;j++)rivet(c,cos(j*PI/2)*39,sin(j*PI/2)*39);
      c.rotate(tension*5.2);
      for(let i=0;i<7;i++){
        c.rotate(PI*2/7);
        path(c,[10,-4,31,-10,34,2,14,7],i%2?'#9c7d41':color);
      }
      oval(c,0,0,18,18,'#0e1a27');oval(c,0,0,12,12,'#89969b');
      oval(c,1,-1,7,7,ink);rivet(c,0,0);
      line(c,-7,11,7,9,'#51617a',1.8);
      glow(c,0,0,94,83,color,g.live?.36:.15);
      c.restore();
    }
    if(open&&age<.67){
      c.save();c.globalAlpha=clamp((.67-age)*2.8);
      glow(c,77,-96,167,135,color,.51);
      c.restore();
    }
    if(!open&&!g.live)chevron(c,6+sin(t*6)*4,-54,1,amber,1.1);
    if(g.type==='air'&&open&&age<.58){
      c.save();c.globalAlpha=clamp((.55-age)*5);
      for(const dir of [-1,1]){
        const a=g.radius*dir;
        glow(c,a,-38,244,126,'#95e4ff',.47);
        for(let j=0;j<13;j++){
          const y=-17-7*j+sin(t*19+j)*9,st=a-dir*(j%4)*19;
          line(c,st,y,st-dir*(126+23*(j%4)),y+7,'#bcf0ff9a',5-j%4);
        }
      }
      c.restore();
    }
    c.restore();
  }

  function tether(c,e,q){
    const g=q.locks[q.index];
    const b=q.bolt,t=e.time;
    if(!g?.live&&(!b||t-b.open>.205))return;
    const a=g?.live?g:b,p=e.player;
    const j=g?.live?0:clamp((t-a.open)*5.1);
    const y=e.groundY,dx=p.x-a.x;
    const pin=global.Alex2D.beltPin(p);
    const x1=44+((pin?.x??(p.x+9))-a.x-44)*(1-j*j);
    const y1=(pin?.y??(y-61-(p.jumpZ||0)))-y+sin(j*PI)*36;
    const tension=clamp(-dx/a.span),u=(x1+53)*.5,v=-66+(1-tension)*15+sin(t*23)*2;
    c.save();c.translate(a.x,y);
    c.beginPath();c.moveTo(50,-64);c.quadraticCurveTo(u,v,x1,y1);
    c.lineWidth=9;c.strokeStyle=ink;c.stroke();
    c.lineWidth=5;c.strokeStyle=j?lime:amber;c.stroke();
    c.lineDashOffset=-tension*60;
    c.setLineDash([6,8]);c.lineWidth=2.5;c.strokeStyle='#fff7bd';c.stroke();c.setLineDash([]);
    oval(c,x1,y1,9,9,ink);oval(c,x1,y1,6,6,j?lime:amber);oval(c,x1,y1,3,3,ink);
    c.restore();
  }

  function metal(c,y,h,top,face,low){
    const g=c.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,top);g.addColorStop(.21,face);g.addColorStop(1,low);
    return g;
  }
  // Reuse a transparent paint layer on steel faces. Weathering stays on
  // the part, including when a bearing moves. Never touch the combat RNG.
  let flecks;
  function scuff(c,x,y,w,h,offset=0){
    if(!flecks){
      const g=global.District.layer(400,216),rand=global.District.seed(3281);
      const colors=['#1718207a','#38281c8a','#c9dded4d','#d2864475'];
      for(let i=0;i<928;i++){
        const u=rand()*400,v=rand()*216;
        const col=colors[i%4];
        if(i%27===0){
          line(g,u,v,u+rand()*19,v-8,col,1+rand()*1.35);
          line(g,u+1,v+2,u+rand()*9,v-4,'#efe3c337',.9);
        }else if(i%11===0){
          const n=rand()*6;
          path(g,[u,v,u+3*n,v-n,u+n,v+4,u,v+2*n],col);
          rect(g,u,v+n,1,n*3,'#15141c45');
        }else rect(g,u,v,.4+rand()*3,.25+rand()*2,col);
      }
      flecks=g.canvas;
    }
    c.drawImage(flecks,offset,2,w,h,x,y,w,h);
  }
  function girder(c,x,y,width,hue,signal){
    const w=width;
    rect(c,x,y,w,54,ink);
    rect(c,x,y+3,w,48,metal(c,y,51,'#829299','#3c4956','#1c252f'));
    rect(c,x+8,y+12,w-16,28,ink);
    rect(c,x+11,y+20,w-22,18,metal(c,y+20,19,'#17202b','#263443','#465461'));
    line(c,x,y+3,x+w,y+3,'#b3bcb0',2);
    line(c,x+6,y+44,x+w-6,y+44,'#435561',2);
    for(const n of [x+8,x+w-9]){
      rect(c,n-6,y+2,12,48,'#323f49');
      rect(c,n-5,y+4,2,43,'#7f9094');
      rivet(c,n,y+8);rivet(c,n,y+41);
    }
    scuff(c,x,y+2,w,47,63);
    const mid=x+w*.5;
    rect(c,mid-33,y+10,66,33,'#141c27');
    rect(c,mid-30,y+12,60,24,'#283644');
    stripes(c,mid-28,y+17,3,hue);
    for(const start of [x+17,x+w-44]){
      rect(c,start,y+22,27,6,signal);
      rect(c,start,y+22,27,2,'#ced4bd');
    }
    for(let i=0;i<6;i++){
      const n=x+26+(i*53)%(w-45);
      line(c,n,y+8,n-6,y+12,i%3?'#1e2b38':'#a97950',1.8);
      line(c,n+9,y+49,n+3,y+43,'#101623',2);
    }
  }
  function piston(c,x,y,u,v){
    const w=Math.hypot(u-x,v-y);
    c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));
    rect(c,0,-12,w,24,ink);
    rect(c,3,-8,w-5,16,metal(c,-8,16,'#c7cdbc','#718996','#283744'));
    line(c,7,-4,w-2,-4,'#dbe1c8',2.4);
    rect(c,0,-17,w*.58,34,ink);
    rect(c,2,-14,w*.58-6,29,metal(c,-14,29,'#c09a6d','#88532e','#31252a'));
    scuff(c,5,-12,Math.min(w*.58-10,278),25,70);
    for(const a of [9,w*.58-18]){
      rect(c,a,-16,11,32,'#1b2430');rect(c,a,-14,3,28,'#71818a');
    }
    for(const a of [0,w]){
      oval(c,a,0,16,16,ink);oval(c,a,0,12,12,'#63707b');
      oval(c,a,0,9,9,'#35424a');rivet(c,a,0);
    }
    c.restore();
  }

  // The train ends at the joint after the last numbered coach. The dock
  // extends from the station on a pair of crossed hydraulic arms. Its travel
  // follows the same high-water mark as the brake, even if Alex retreats.
  function deck(c,e,q){
    const edge=q.finish;
    if(edge+147>e.cameraX+e.viewWidth||edge+1010<e.cameraX)return;
    const m=global.VanFrame.forProp(e,edge,1,0,0);
    const z=clamp((q.furthest-edge+546)/528),d=z*z*(3-2*z);
    const span=163*d,tip=653-2*span;
    const hue=d>.96?lime:amber,signal=d>.96?'#95ffd7':'#ffc264';
    c.save();c.translate(edge,e.groundY);
    // Air shaft behind the moving carriage. Cable runs sit in a deeper
    // plane so they move more slowly than the outriggers above them.
    const bottom=max(338,e.viewHeight-e.groundY+45);
    rect(c,202,26,1400,bottom,metal(c,26,258,'#101926','#263543','#080e18'));
    c.save();
    c.beginPath();c.rect(202,26,1330,bottom);c.clip();
    for(let j=0;j<5;j++){
      const a=195+241*j;
      const [x,y]=m.point(a,136,188);
      if(x+edge>e.cameraX+e.viewWidth+20||x+edge+260<e.cameraX)continue;
      rect(c,x-20,y,38,478,'#0e1925');
      rect(c,x-13,y,6,461,'#3b4c56');
      m.stroke(c,a,168,a+241,369,188,188,'#111a27',23);
      m.stroke(c,a,159,a+241,360,188,188,'#35404c',4);
      m.stroke(c,a,191,a+236,191,188,188,ink,18);
      m.stroke(c,a,188,a+236,188,188,188,'#4e5960',5);
      const [u,v]=m.point(a+129,225,188);
      rect(c,u-44,v-8,88,17,'#0a111b');
      rect(c,u-39,v-4,78,6,'#a1cfde');
      glow(c,u,v,141,104,'#6095bd',.26);
      for(let i=0;i<2;i++){
        c.beginPath();c.moveTo(x,y+47+i*12);
        c.quadraticCurveTo(x+95,y+196+i*35,x+211,y+37);
        c.strokeStyle='#080d17';c.lineWidth=i?3:6;c.stroke();
      }
    }
    c.restore();
    // Rounded nose, buffer beam and flange below the driver's bay.
    path(c,[199,18,317,18,327,165,294,212,182,214,199,154],
      metal(c,22,192,'#263543','#68767b','#263039'),ink,3.8);
    path(c,[207,68,314,68,316,117,204,117],'#15202b',ink,3);
    for(let i=0;i<5;i++){
      const y=70+i*9;
      line(c,210,y,312,y,'#485762',3);line(c,212,y,312,y,'#899492',1);
    }
    line(c,203,134,321,134,'#c58a43',13);line(c,200,129,322,129,'#ebbd76',2);
    line(c,218,49,259,47,'#979d97',2);
    line(c,214,56,235,54,'#262e3b',2);
    for(const x of [215,302]){
      rivet(c,x,40);rivet(c,x,149);
      rect(c,x-11,164,22,17,ink);rect(c,x-8,167,16,8,'#ffc471');
    }
    scuff(c,208,27,105,159,117);
    for(let i=0;i<3;i++){
      const n=221+i*26;
      line(c,n,188,n+21,188,'#111a24',3);
      line(c,n,190,n+21,190,'#b3b9ab',1);
      line(c,n+11,116,n+7,111,'#111925',1.8);
    }
    rect(c,181,203,148,19,ink);rect(c,186,205,141,6,'#59616a');
    rect(c,206,222,73,28,'#111722');
    for(let j=0;j<2;j++) {
      const x=259+j*27;
      rect(c,x,223,10,31,'#454e59');
      rect(c,x,231,10,6,'#252936');
    }
    // Shock-absorbing dock. The rear ram crosses the near ram at depth.
    const base=714,y=188-d*32;
    block(c,m,base-22,32,64,bottom,73,'#697c83','#283646');
    rect(c,base-11,52,16,bottom-18,'#121d28');
    line(c,base-16,54,base-16,bottom,'#89938f',3);
    piston(c,base,79,tip+31,y);
    piston(c,base,y,tip+35,72);
    m.strip(c,tip+6,172,tip+6,58,0,94,'#273543');
    rect(c,tip+4,47,51,134,ink);
    rect(c,tip+8,48,39,130,metal(c,50,130,'#768189','#43505a','#283746'));
    for(const h of [104,131])stripes(c,tip+11,h,2,'#d99a47');
    for(const h of [79,y])rivet(c,tip+29,h);
    // Sliding channels telescope into the last section at the arch.
    if(tip+185+edge>e.cameraX-9&&tip+edge<e.cameraX+e.viewWidth+9)girder(c,tip,22,185,hue,signal);
    if(837-span+edge>e.cameraX-9&&656-span+edge<e.cameraX+e.viewWidth+9)girder(c,656-span,26,181,hue,signal);
    if(662+edge<e.cameraX+e.viewWidth+9)girder(c,662,30,216,hue,signal);
    rect(c,tip,18,870-tip,6,ink);
    rect(c,tip,19,870-tip,2,'#b9c9c3');
    const light=tip+89;
    glow(c,light,49,137,69,signal,.15+.13*d);
    c.restore();
  }
  function cab(c,e,q){
    const t=e.time,x=q.finish,m=global.VanFrame.forProp(e,x,1,0,0);
    const k=clamp((q.furthest-x+355)/253);
    const pulse=.5+.5*sin(t*5);
    c.save();c.translate(x,e.groundY);
    oval(c,143,6,261,14,'#030815a8');
    // A ribbed cap with a separate windscreen, side pane and visor.
    const cap=metal(c,-143,128,'#859397','#435564','#1b2b35');
    m.strip(c,207,-137,303,-41,0,84,cap);
    m.strip(c,33,-137,207,-137,0,84,'#93a198');
    m.strip(c,33,-137,10,-97,0,84,'#45525c');
    for(let i=0;i<5;i++){
      const n=48+32*i;
      m.stroke(c,n,-137,n,-137,4,80,'#394456',3);
      m.stroke(c,n+2,-137,n+2,-137,4,82,'#d4d7b6',1.8);
    }
    block(c,m,65,-155,74,14,54,'#9bada8','#435464');
    for(let i=0;i<4;i++)line(c,73+15*i,-151,73+15*i,-144,ink,5);
    const shell=metal(c,-137,119,'#87969b','#536572','#2b3a43');
    path(c,[8,-96,33,-137,207,-137,304,-40,320,-10,16,-10],shell,ink,4);
    path(c,[34,-133,205,-133,215,-122,37,-126],'#b3bba3');
    path(c,[30,-96,51,-122,195,-122,257,-59,37,-59],'#0a1a24',ink,4);
    path(c,[146,-116,192,-116,240,-65,149,-65],metal(c,-116,51,'#2d4d68','#447386','#8db1ad'),'#819da6',2);
    path(c,[149,-112,181,-112,156,-67,151,-67],'#d2f3e43c');
    path(c,[191,-103,214,-79,202,-67,175,-67],'#edffff36');
    line(c,173,-70,202,-93,ink,3.8);
    line(c,185,-95,214,-89,ink,3);
    const light=metal(c,-116,55,'#412f29','#b07138','#ffd580');
    path(c,[43,-94,60,-115,138,-115,138,-65,48,-65],light);
    rect(c,44,-106,96,6,ink);
    for(const n of [60,79])rect(c,n,-98,3,33,'#674839');
    // A seated operator leans with the final approach to the station.
    c.save();c.translate(101+4*(1-k),-67);
    path(c,[-27,3,-23,-10,-15,-11,-13,-23,-7,-28,3,-28,10,-19,10,-14,14,-10,10,-9,9,-3,3,-3,3,2],ink);
    path(c,[-15,-24,-14,-30,6,-34,11,-29,19,-25,7,-24],ink);
    line(c,-12,-29,4,-32,'#675445',2);
    path(c,[14,3,23,-8,32,-7,37,2],ink);
    c.restore();
    // Lintel, inset service door and chipped lower pinstripe.
    path(c,[14,-51,287,-51,301,-39,15,-39],'#ba7a35',ink,1.8);
    line(c,24,-47,285,-47,'#e4ad55',2.2);
    for(let i=0;i<7;i++){
      const n=36+i*35;
      rivet(c,n,-31);
      line(c,n+4,-54,n+9,-58,'#172732',1);
      line(c,n+13,-45,n+16,-40,'#6a5346',3);
    }
    line(c,211,-126,289,-47,'#213443',4);
    line(c,224,-117,287,-54,'#9da9a0',2);
    for(const n of [210,235,263]){
      const y=n-338;
      rivet(c,n+4,y);
    }
    path(c,[249,-64,288,-64,308,-42,306,-31,266,-31],ink);
    path(c,[261,-57,288,-57,300,-46,276,-46],'#f4af4d');
    line(c,273,-51,293,-51,'#ffecb6',4);
    const [u,v]=m.point(287,-46,105);
    if(k<1){
      c.save();c.globalAlpha=.16*(1-k);
      path(c,[277,-55,643,-96,581,-9,u,v],'#ffda79');
      c.restore();
    }
    scuff(c,35,-132,167,10,113);
    scuff(c,24,-58,228,34,41);
    block(c,m,-86,-22,405,19,80,'#788794','#1f2c39');
    stripes(c,101,-17,11,k>.94?lime:amber);
    for(const n of [-41,82,302])rivet(c,n,-12);
    for(let j=0;j<2;j++){
      const n=-24+j*48+(j?27:-27)*k;
      block(c,m,n-24,-78,48,66,34,'#7795a7',metal(c,-76,62,'#78929b','#364651','#24323c'));
      rect(c,n-18,-71,36,51,'#101621');
      for(let i=0;i<4;i++)rect(c,n-13,-64+9*i,26,6,k>.94?lime:amber);
      scuff(c,n-22,-77,43,60,j*231);
      for(const h of [-74,-17])rivet(c,n-18,h);
    }
    glow(c,0,-36,199,124,lime,.11+k*.21);
    glow(c,280,-49,166,97,amber,.44+.1*pulse);
    if(e.player.x<q.finish+35)
      for(let i=0;i<2;i++)chevron(c,-56+i*39+6*sin(7*t),-41,1,lime,.92);
    c.restore();
  }
  function draw(c,e,q){
    const left=e.cameraX,right=left+e.viewWidth;
    for(const g of q.locks)if(g.x>left-880&&g.x<right+823)winch(c,e,g);
    if(q.finish>left-391&&q.finish<right+174)cab(c,e,q);
  }
  global.RoofPass={draw,tether,deck};
})(window);
