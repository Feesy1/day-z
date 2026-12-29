// Roadside fittings sit at the exact marks used by Journey, Rescue and
// ReactorGrid. Mechanical state follows those systems, including a retry.
(function(global){
  'use strict';
  const D=global.District,S=global.SetPiece,H=global.Hardware;
  const {path,line,oval,glow,clamp,seed}=D;
  const {block,grad}=S;
  const {fixture:f,skin,armor,rivet,scars,edge,chevron,lens,ink,black,
    metal,gun,red,brass}=H;
  const {sin,cos,min,max}=Math;
  const mint='#6ff5cd',amber='#ffba48',bone='#ebd9b8';
  const ease=a=>{const t=clamp(a);return t*t*(3-2*t);};
  const calm=global.matchMedia?.('(prefers-reduced-motion: reduce)');
  const time=e=>calm?.matches?0:D.clock(e);

  function tile(c,w,h){
    const dark='#1a202e';
    block(c,2,2,w-4,h-4,grad(c,0,0,w,h,'#524951','#29293b','#505262'),black,4);
    block(c,6,6,w-12,h-12,dark,black,1.8);
    for(const x of [10,107]){
      block(c,x,11,24,52,'#594e50');
      for(const y of [16,24,32,40,48,56]){
        block(c,x+3,y,18,3,black);
        block(c,x+3,y+3,18,1,'#a39789');
      }
    }
    block(c,38,10,63,54,'#444253',ink,3);
    block(c,41,13,57,48,'#292337',ink,2);
    // Stamped high-voltage insignia on the sliding cover.
    path(c,[68,17,84,17,74,31,86,31,59,57,66,39,55,39],'#bd7753',ink,1.5);
    for(const x of [5,w-6])for(const y of [6,h-6])rivet(c,x,y,2.1);
    scars(c,4,4,w-8,h-8,238);
  }
  function socketBody(c,w,h){
    armor(c,2,3,w-4,h-5,['#80787d','#53434c','#382b3d']);
    armor(c,10,8,w-20,21,gun,1.4);
    block(c,15,12,w-30,14,black);
    for(let i=0;i<4;i++){
      armor(c,17+i*16,13,14,11,metal,1);
      block(c,19+i*16,14,10,9,'#282936');
    }
    for(const x of [5,w-10]){
      armor(c,x,1,6,h-3,metal);
      rivet(c,x+3,6,1.4);rivet(c,x+3,h-9,1.6);
    }
    block(c,15,32,w-30,3,'#201e29');
    scars(c,4,4,w-7,h-8,106,38);
  }
  function bushing(c,_,h){
    const ceramic=['#e6c6a9','#918a8a','#464058'];
    armor(c,9,1,8,h-3,metal);
    armor(c,6,4,14,11,brass);
    for(let j=0;j<4;j++){
      const y=13+j*8;
      path(c,[7,y,19,y,24,y+4,22,y+7,4,y+7,2,y+4],
        grad(c,2,y,25,y,...ceramic),ink,1.4);
      line(c,7,y+2,18,y+2,bone,1.1);
      line(c,4,y+5,23,y+5,'#4b3843',1.8);
    }
    armor(c,3,h-12,20,9,gun);
  }
  function contact(c,e,g,n){
    const live=n===g.active, firing=live&&n.pending;
    const age=e.time-(n.spent??-9),cool=age<.91,up=live||cool;
    const now=time(e);
    const color=live&&!firing?amber:mint;
    const amount=live?ease((e.time-n.lit)*3.95):cool?1-ease((age-.19)/.7):0;
    const power=live?.87+.13*cos(now*8):cool?clamp(1.11-age):0;
    const y=e.groundY+7;
    c.save();c.translate(n.x,y);c.lineJoin='round';
    f.at(c,e,n.x,y);
    f.contact(187,21,0,-6);
    const cover=skin('bus-cover',140,74,tile);
    f.pave(cover,-70,0,140,75,0,7);
    f.case(-67,-1,134,6,0,6,gun);
    for(let j=0;j<4;j++)block(c,-26+j*14,0,11,2.7,j<g.feeds?(up?color:'#ab5b44'):'#151929');
    for(const s of [-1,1]){
      const x=53*s;
      f.bar(x,-1,9,x,-1,65,ink,7);
      f.bar(x,-1,12,x,-1,62,up?color:'#775062',3);
      if(up)glow(c,x,-11,52,32,color,.53*power);
    }
    if(!up){c.restore();return;}
    // Doors separate in the depth plane. Two insulators extend BEFORE
    // the player reaches the lit step. Inactive contacts stay flush.
    const height=amount*41;
    const flash=age<.5?1-age*2:0;
    glow(c,0,-15,219,74,color,power*.57);
    glow(c,0,9,132,27,color,power*.28);
    if(amount>.01){
      f.face(-59,-2,59,-2,66,6,black,ink,1);
      const body=skin('bus',96,39,socketBody);
      const coil=skin('ceramic',26,55,bushing);
      const z=34,top=-height*1.94;
      // The well hides the lower part of the assembly as it travels.
      c.save();c.beginPath();c.rect(-103,-196,206,184);c.clip();
      for(const s of [-1,1]){
        const x=s*33;
        f.print(coil,x-13,top-5,z,26,55);
        lens(c,f.x(x,z),f.y(top,z),4.4,color,power);
      }
      f.case(-46,-height,92,41,21,37,metal);
      f.enamel(body,-48,-height,96,39,21);
      for(let j=0;j<g.feeds&&j<4;j++)f.panel(-29+j*16,-height+14,10,8,21,color);
      c.restore();
      for(const s of [-1,1]){
        const x=s*54;
        f.bar(x,-height+3,41,x,0,41,black,7);
        f.bar(x,-height+3,41,x,-4,41,'#968d88',3);
      }
      const y0=f.y(top,z),x0=f.x(-33,z),x1=f.x(33,z);
      if(amount>.77){
        glow(c,(x0+x1)*.5,y0,141,52,color,power*.36);
        for(let l=0;l<2;l++){
          c.beginPath();c.moveTo(x0,y0);
          for(let j=1;j<10;j++){
            const phase=now*18+j*7.1+l*81;
            c.lineTo(x0+(x1-x0)*j*.1,y0-sin(j*.314)*(5+4*l+5*cos(phase)+sin(j*3)*6));
          }
          c.lineTo(x1,y0);c.lineWidth=l?.95:1.55;c.strokeStyle=l?'#fff5cd':color;c.stroke();
        }
      }
      if(flash>0)glow(c,0,-55,142,133,color,flash*.72);
    }
    if(live){
      const offset=f.y(-119,33)-3*cos(now*4.4),xx=f.x(0,33);
      c.translate(xx,offset);
      path(c,[0,-26,24,0,0,25,-24,0],'#151822',color,2);
      path(c,[-1,-16,10,-16,3,-4,12,-4,-7,15,-2,2,-11,2],color);
      glow(c,0,4,68,64,color,.16*power);
      path(c,[-9,26,0,30,9,26,0,38],color,ink,1.3);
    }
    c.restore();
  }

  // Three kinds of scavenged supports share one paint code. A district
  // has its own materials, while the number and arrow stay predictable.
  const posts={
    suburbs:'wood',downtown:'wood',docks:'mooring',
    industrial:'enamel',slaughter:'enamel',reactor:'enamel',
    highway:'steel',overpass:'steel',factory:'steel',quarantine:'steel',subway:'rail'
  };
  function glyph(c,w,h){
    const white='#e9dab2';
    for(const x of [23,70]){
      path(c,[x,5,x+22,5,x+55,h*.5,x+22,h-5,x,h-5,x+33,h*.5],white);
    }
    block(c,2,1,136,3,white);block(c,2,h-4,136,3,white);
    const r=seed(751);
    c.globalCompositeOperation='destination-out';
    for(let i=0;i<652;i++){
      const x=r()*w,y=r()*h;
      line(c,x,y,x+r()*6,y-r()*3,i%4?'#0000006e':'#000000',.35+r()*2);
    }
    c.globalCompositeOperation='source-over';
  }
  function base(c,_,h,kind){
    c.translate(46,h-5);
    const wood=kind==='wood'||kind==='mooring',rail=kind==='rail',lab=kind==='enamel';
    const colors=wood?['#c28a57','#855444','#533737']:lab?metal:gun;
    // A concrete plinth, a reused harbour bollard or a bolted rail socket.
    if(wood){
      if(kind==='mooring'){
        path(c,[-23,-24,-14,-32,17,-32,22,-16,26,0,-23,0],
          grad(c,-23,-14,18,-20,...brass),ink,2.4);
        armor(c,-24,-35,47,9,brass);
        block(c,-20,-15,39,5,'#352932');
        for(let i=0;i<9;i++)line(c,-19+i*4,-14,-16+i*4,-10,'#b67e53',1.8);
      }else{
        path(c,[-29,0,-28,-12,-23,-15,-18,-29,19,-29,28,-13,28,0],
          grad(c,0,-30,2,0,'#a89277','#635655','#474957'),ink,2);
        path(c,[-23,-17,-17,-28,-4,-27,-13,-23,-14,-19],'#cdad84');
        path(c,[-23,-6,-5,-9,-19,-4,-26,-4],'#463535');
        line(c,17,-27,9,-14,ink,1.3);
        line(c,9,-14,13,-12,ink,1);line(c,13,-12,7,-4,ink,1);
        scars(c,-20,-24,36,23,37,43);
      }
    }else{
      armor(c,-24,-24,48,20,gun);
      chevron(c,-20,-21,40,9,lab?'#8fbbb5':'#cf9054',11);
      rivet(c,-17,-7,1.8);rivet(c,17,-7,1.8);
      armor(c,-28,-6,56,6,metal);
      scars(c,-23,-22,46,19,53);
    }
    const a=wood?-9:-7;
    const bw=wood?18:14;
    const tone=wood?grad(c,-9,0,9,0,'#815340','#a56a45','#624139','#342737'):
      grad(c,a,0,a+bw,0,'#424d5f','#98a3a1','#394151','#222838');
    block(c,a,-159,bw,133,tone,ink,1.65);
    const r=seed(32);
    if(wood){
      for(let j=0;j<20;j++){
        const x=-7+r()*14,y=-32-r()*91;
        line(c,x,y,x+r()*3-1.5,y-7-r()*14,'#291e2899',.44+r()*.7);
      }
      path(c,[-8,-34,-10,-62,-6,-44,-6,-33],'#b58157');
    }else{
      line(c,3,-149,3,-28,ink,1);
      block(c,-4,-97,8,66,'#14182942');
      for(let y=-39;y>-87;y-=12)block(c,-2,y,3,3,ink);
    }
    // A cable drawn as two strokes; its shaded side disappears into the box.
    c.beginPath();c.moveTo(6,-96);c.bezierCurveTo(32,-80,-4,-46,17,-25);
    c.strokeStyle=black;c.lineWidth=3.1;c.stroke();
    c.strokeStyle='#776356';c.lineWidth=.77;c.stroke();
    armor(c,-12,-38,24,8,gun);
    rivet(c,-8,-34);rivet(c,8,-34);
    armor(c,-11,-85,22,6,metal);
    if(lab){
      armor(c,-13,-72,25,19,gun);
      lens(c,-6,-63,3,'#ea8147',.23);
      for(let j=0;j<3;j++)block(c,1,-68+j*4,7,2,black);
    }else if(rail){
      armor(c,-18,-85,36,29,red);
      block(c,-15,-78,30,8,'#e1c89d');
      scars(c,-16,-85,33,26,22);
    }else{
      c.save();c.rotate(-.08);
      armor(c,-13,-59,28,8,wood?red:brass);
      rivet(c,-8,-55);c.restore();
    }
    const top=lab?-152:-154;
    if(wood){
      c.save();c.translate(0,-120);c.rotate(-.066);
      for(let j=0;j<3;j++){
        const x=-29+(j===2?3:-2),y=-30+j*21;
        armor(c,x,y,58,22,colors);
        scars(c,x,y,58,20,21,65+j);
      }
      path(c,[-31,-8,-37,-11,-29,-10,-28,4,-33,1,-31,10,-35,6],'#845037',ink,1.34);
      c.restore();
    }
    // Distressed rim around an enamel road number.
    path(c,[-26,top+7,-19,top,21,top,27,top+6,27,-94,20,-89,-20,-89,-26,-95],
      grad(c,0,top,10,-89,lab?'#b7d1c5':rail?'#c08847':'#b1815a',lab?'#527683':'#654f4b','#484252'),ink,2.7);
    block(c,-23,top+5,46,-94-top-5,'#1b2837',ink,1.65);
    block(c,-20,top+8,40,-97-top-8,grad(c,-22,top,-8,-93,'#193043','#15303a','#101d2c'),'#9caaa490',1.35);
    path(c,[-19,top+9,13,top+9,-19,top+32],'#badcc713');
    scars(c,-25,top+2,49,-91-top,81,412);
    for(const x of [-21,21])for(const y of [top+5,-95])rivet(c,x,y,1.32);
    if(!wood){
      armor(c,-30,-156,60,8,gun);
      block(c,-22,-154,44,1,'#c29d79');
    }
    armor(c,-12,-161,24,8,gun);
    block(c,-7,-166,14,9,'#35424c',ink,2);
  }

  function marker(c,e,t){
    const x=t.site,y=e.groundY;
    if(x<e.cameraX-191||x>e.cameraX+e.viewWidth+288||e.shore)return;
    const lit=!e.onRoad,col=lit?mint:amber;
    const age=lit?max(0,e.time-(t.fieldAt??0)):0;
    const heat=lit?clamp(1-age/1.26):.22+.12*sin(time(e)*5);
    const kind=posts[e.biomeKey]||'steel';
    c.save();c.translate(x,y);
    f.at(c,e,x,y);
    c.globalAlpha=lit?.36:.71;
    f.pave(skin('arrows',140,78,glyph),-70,0,140,68,-31,6);
    c.globalAlpha=1;
    // Two recessed reflectors replace the raised centre block.
    for(const z of [-29,68]){
      const w=f.k(z);
      f.case(-24,0,48,3,z,7,gun);
      f.panel(-14,0,28,2,z,col);
      glow(c,f.x(0,z),f.y(0,z),84*w,20*w,col,.13+.4*heat);
    }
    if(lit&&age<1&&!global.VfxSystem.reduced&&!calm?.matches){
      c.save();c.globalAlpha=(1-age)**1.4;
      c.beginPath();c.ellipse(0,0,36+Math.sqrt(age)*131,10+Math.sqrt(age)*17,0,0,Math.PI*2);
      c.strokeStyle=col;c.lineWidth=3.5;c.stroke();c.restore();
    }
    // Rear shoulder of the road. Collision and the save point stay on x.
    const z=91,px=f.x(-161,z),py=f.y(0,z),scale=f.k(z);
    c.translate(px,py);c.scale(scale,scale);
    f.at(c,e,x+px,y+py,scale);
    const post=skin('mile-'+kind,92,190,(a,b,d)=>base(a,b,d,kind));
    f.foot(post,92,190);
    f.case(-21,-26,42,23,0,41,kind==='mooring'?brass:gun);
    f.case(-23,-151,46,56,0,18,kind==='enamel'?metal:gun);
    f.case(-7,-159,15,134,3,16,gun);
    f.enamel(post,-46,-185,92,190);
    c.textAlign='center';c.font='bold 22px Oswald,"Arial Narrow",sans-serif';
    c.fillStyle='#ffedcd';c.fillText(String(t.number).padStart(2,'0'),0,-102,34);
    if(lit){
      line(c,-9,-133,-2,-127,col,4);line(c,-2,-127,10,-139,col,4);
    }else{
      line(c,-10,-134,10,-134,col,3.8);
      line(c,3,-141,10,-134,col,3.8);line(c,3,-127,10,-134,col,3.8);
    }
    lens(c,0,-166,7.1,col,.56+.44*heat);
    glow(c,0,-125,69,67,col,.06+.21*heat);
    c.restore();
  }

  // A hinged lid in the plane of the case. Each latch and stiffener
  // has its own distance from the hinge. Width contracts away from the eye.
  function lid(c,a,y,w,depth,top,seat,glint){
    const phi=a*1.76,dy=sin(phi),dz=cos(phi);
    const v=p=>y-p*dy,z=p=>depth-p*dz;
    const seam=(x,p,u,q,color,stroke)=>{
      f.bar(x,v(p),z(p),u,v(q),z(q),color,stroke);
    };
    const field=(l,r,b,t,fill,edge,size=1.35)=>{
      const v1=f.y(v(b),z(b)),v2=f.y(v(t),z(t));
      path(c,[f.x(l,z(b)),v1,f.x(r,z(b)),v1,f.x(r,z(t)),v2,f.x(l,z(t)),v2],fill,edge,size);
    };
    const up=phi>.29;
    field(-w,w,0,depth,up?seat:top,ink,2.4);
    field(7-w,w-7,5,depth-5,up?'#171c27':'#2f424351',ink);
    for(const dir of [-1,1]){
      const x=dir*(w-19);
      field(x-6,x+6,1,depth-2,up?'#354051':'#364048',ink);
      seam(x-3,2,x-3,depth-3,'#9b988b',1.32);
      for(const q of [4,depth-6])rivet(c,f.x(x,z(q)),f.y(v(q),z(q)),1.44);
    }
    const stroke=w>60?6.6:4.7;
    seam(1-w,depth,w-1,depth,ink,stroke+2.2);
    seam(1-w,depth,w-1,depth,up?'#655957':top,stroke);
    seam(2-w,depth-1,w-2,depth-1,up?glint:'#ded0a7',1.56);
    if(w>60){
      if(up){
        for(let x=-46;x<54;x+=9)seam(x,11,x,depth-12,'#423740',4.1);
        field(-49,49,depth*.34,depth*.55,'#252531','#716561');
      }else{
        field(-34,29,depth*.24,depth*.83,'#303a3f',ink);
        for(let i=0;i<5;i++){
          const x=-25+10*i;
          seam(x,depth*.39,x,depth*.72,'#b3bba4',3.3);
          seam(x,depth*.28,x,depth*.45,'#ca7d48',1.98);
        }
      }
    }
  }

  function medical(c,w,h){
    const green=['#a2ccb1','#366e67','#293647'];
    armor(c,1,2,w-2,h-4,green,3);
    block(c,4,7,w-9,6,'#67988a');
    block(c,4,h-9,w-8,5,'#2b4248');
    for(const i of [9,w-20]){
      armor(c,i,2,11,h-3,['#9da8ad','#475063','#292337']);
      armor(c,i-1,4,13,15,['#ecbc72','#986455','#5c3440']);
      rivet(c,i+5,h-10);
    }
    path(c,[24,9,62,9,62,38,24,38],'#235255',ink,2.1);
    block(c,38,12,10,23,'#fff5cd');block(c,31,19,24,9,'#fffadd');
    scars(c,3,3,w-6,h-6,18,357);
  }
  function cache(c,e,box){
    const age=box.used==null?-1:e.time-box.used;
    const k=age<0?0:ease(age/.43);
    c.save();c.translate(box.x,e.groundY+1);
    f.at(c,e,box.x,e.groundY+1);
    const front=skin('field-meds',86,46,medical);
    f.foot(front,86,46);
    f.case(-42,-42,84,38,0,48,['#313739','#343837','#384438']);
    f.face(-40,-43,40,-43,47,0,black,ink,1.35);
    for(const s of [-1,1]){
      const x=s*42;
      f.bar(x,-34,3,x,-34,45,'#151826',2);
      f.bar(x,-31,3,x,-31,45,'#8f794b',1.2);
      f.bar(x,-22,14,x,-22,34,ink,4);
      f.bar(x,-23,14,x,-23,34,'#ac8c63',1.3);
    }
    lid(c,k,-43,44,48,'#80a780','#30374f','#dfc488');
    f.enamel(front,-43,-46,86,46);
    for(const i of [-29,29]){
      armor(c,i-4,-44-k*3,8,11,brass);
      block(c,i-2.5,-39,5,2.8,k?'#786745':mint);
    }
    const power=age<0?.29+.11*sin(time(e)*5):clamp(1-age*1.8);
    glow(c,0,-29,97,62,mint,power);
    if(age>=0&&age<.54&&!calm?.matches){
      const offset=11+age*38;
      c.save();c.translate(f.x(3,29),-47-offset);c.rotate(-.43);
      c.globalAlpha=clamp(3-age*5.7);
      armor(c,-14,-13,28,21,['#efd6a5','#c1b087','#ae765c']);
      block(c,-2,-10,5,15,'#a63428');block(c,-7,-5,15,5,'#b53a27');
      c.restore();
    }
    c.restore();
  }

  const fieldBlue=['#799a9f','#476268','#24303e'];
  function locker(c,w,h,trial){
    const colors=trial?['#c69965','#765443','#372934']:fieldBlue;
    armor(c,2,1,w-4,h-4,colors,2);
    armor(c,1,2,w-2,10,gun);
    armor(c,1,h-10,w-2,7,gun);
    for(let i=-1;i<2;i+=2){
      const x=w*.5+58*i;
      armor(c,x-10,2,20,h-3,gun);
      armor(c,x-8,1,16,27,metal,2);
      armor(c,x-5,8,10,13,brass);
      rivet(c,x,36,3.8);rivet(c,w*.5+76*i,26,2.4);
      block(c,x-5,13,10,3,black);
      for(let j=0;j<3;j++)block(c,w*.5+71*i-1,16+6*j,4,2,ink);
    }
    block(c,w*.5-43,14,86,24,'#1d242f',black,2);
    for(let j=0;j<5;j++){
      const x=45+j*16;
      armor(c,x,17,14,17,metal,.96);
      block(c,x+2,18,10,14,'#182633',ink,1.25);
    }
    rivet(c,43,21);rivet(c,125,31);
    scars(c,5,3,w-10,h-6,191);
    chevron(c,28,h-8,20,5,'#ab865c',6);chevron(c,w-48,h-8,20,5,'#ab865c',6);
  }
  function delivery(c,e,d,open,raise,col){
    f.at(c,e,d.x,e.groundY+4);
    const image=skin('armory-'+(d.trial?'test':'standard'),168,52,
      (a,w,h)=>locker(a,w,h,d.trial));
    f.foot(image,168,52);
    f.contact(267,26,0,-8);
    for(let i=0;i<2;i++){
      const x=i?65:-75;
      f.case(x,-8,16,8,6,56,gun);
    }
    f.case(-83,-51,166,46,0,69,gun);
    const s=f.cx<0?-1:1;
    for(let z=9;z<58;z+=13){
      f.bar(83*s,-45,z,83*s,-11,z,ink,5);
      f.bar(83*s,-45,z+2,83*s,-13,z+2,'#61666c',1.2);
    }
    f.bar(83*s,-37,3,83*s,-37,65,ink,2);
    f.face(-81,-52,81,-52,2,67,'#101524',ink,2);
    lid(c,open,-52,85,69,d.trial?'#ae7c51':'#829393','#37464d',col);
    if(open>.06&&raise>.001){
      c.save();c.beginPath();c.rect(-109,-208,218,162);c.clip();
      const y=-7-86*raise;
      for(const i of [-1,1]){
        const x=i*52;
        f.bar(x,-42,37,x,y,27,ink,9.3);
        f.bar(x,-42,37,x,y,27,'#657484',4.4);
        f.bar(x+1,-42,37,x+1,y,27,'#d7cfa6',1.12);
        f.bar(x,-37,37,x,max(-57,y),35,ink,11);
        f.bar(x,-37,37,x,max(-57,y),35,'#744531',6.9);
      }
      f.case(-66,y-2,132,7,18,23,metal);
      for(const x of [-55,42])f.case(x,y-8,14,7,22,18,gun);
      if(!d.issued&&d.icon?.width){
        const w=min(d.id==='pistol'?91:145,58*d.icon.width/d.icon.height);
        const h=w*d.icon.height/d.icon.width;
        // Slide the last short distance onto the same grip the pickup
        // motion reaches. Immediately after transfer Alex draws the gun.
        const catchUp=e.player?ease(1-(d.x-e.player.x-59)/62):0;
        const tx=f.x(-18*catchUp,26),ty=f.y(y,26)+13*catchUp;
        glow(c,tx,ty-12,165,102,col,.36*raise);
        c.save();c.translate(tx,ty);c.rotate(-.051+.19*catchUp);
        global.PropLight.paint(c,d.icon,-w*.5,4-h,w,h,d.x);
        c.restore();
      }
      c.restore();
    }
    f.enamel(image,-84,-52,168,52);
    for(let i=0;i<5;i++){
      const x=-37+16*i;
      if(i<d.level){
        block(c,x,-32,9,10,col);
        block(c,x,-32,9,3,'#fff9e388');
      }else block(c,x,-32,9,10,'#425260');
    }
    for(const x of [-58,58]){
      block(c,x-4,-39,8,3,d.issued?'#565457':col);
      if(!d.issued)glow(c,x,-37,34,24,col,.43);
    }
  }

  const sea=['#6c9e9c','#345969','#1f3141'];
  function pedalRim(c,w,h){
    armor(c,1,1,w-2,h-2,gun);
    chevron(c,14,4,w-28,8,'#b7b299',10);
    rivet(c,7,9,2.4);rivet(c,w-7,9,2.4);
    scars(c,3,3,w-6,h-6,64);
  }
  function footpad(c,e,y,paw,color,phase){
    const t=time(e);
    const active=y.active,heat=active?.81+.16*sin(t*7):.24;
    const k=phase*6;
    f.at(c,e,y.pedal,e.groundY);
    f.contact(187,21);
    f.case(-57,-6,114,12,-7,79,gun);
    f.enamel(skin('pedal',116,16,pedalRim),-58,-6,116,15);
    f.case(-45,-20+k,90,13,5,50,metal);
    for(let i=0;i<5;i++){
      const z=11+9*i;
      f.bar(-39,-20+k,z,39,-20+k,z,ink,2.12);
      f.bar(-36,-20.3+k,z,36,-20.3+k,z,'#928883',.76);
    }
    f.panel(-34,-18+k,68,4,5,color);
    for(const i of [-50,50])f.bar(i,-7,3,i,-7,56,color,3);
    const post=f.x(-18,55);
    const height=active?ease((e.time-y.notice)*4):y.opened!=null?1-phase:0;
    const head=-71-height*19;
    c.save();c.translate(post,head);
    const bottom=-26-head;
    armor(c,-7,12,14,bottom-12,metal);
    armor(c,-11,bottom-12,22,12,sea);
    rivet(c,-6,bottom-6);rivet(c,6,bottom-6);
    path(c,[-32,-11,-19,-25,19,-25,32,-11,32,12,19,25,-20,25,-32,12],
      grad(c,-23,-10,16,24,...sea),ink,2.25);
    for(const i of [-1,1]){
      edge(c,i*23,-12,i*23,10,'#4c585e',3.3);
      rivet(c,i*23,-8);rivet(c,i*23,8);
    }
    oval(c,0,0,21,21,ink);oval(c,0,0,19,19,'#233243');
    paw(c,0,2,1.05,color);
    lens(c,0,-29,5.1,color,heat);
    c.restore();
    glow(c,post,head,76,71,color,heat*.34);
    glow(c,0,-16,151,31,color,heat*.65);
    if(active){
      const offset=head-49+sin(t*5)*3;
      path(c,[post-17,offset-8,post,offset,post+17,offset-8,post+17,offset,post,offset+12,post-17,offset],
        color,ink,2.2);
    }
  }

  function cageFront(c,w,h,paw){
    // Leave the entire opening clear for the puppy and moving bars.
    armor(c,1,2,w-2,32,sea,2.3);
    armor(c,3,1,w-6,5,metal,1);
    block(c,19,7,w-38,3,'#87aaa8');
    block(c,22,30,w-44,2,'#192e39');
    paw(c,36,19,.61,bone);
    scars(c,1,4,w-2,26,111);
    for(const x of [3,w-20]){
      armor(c,x,34,17,h-37,metal,2);
      block(c,x+3,37,2,h-48,'#ecdbb080');
      for(const y of [16,48,h-21]){
        armor(c,x-1,y-9,19,18,gun,1.28);
        rivet(c,x+8,y,3,'#b4a694');
      }
      scars(c,x,39,16,h-49,42);
    }
    for(const x of [13,144]){
      armor(c,x,119,42,13,sea,1.4);
      rivet(c,x+8,124);
    }
    armor(c,1,h-8,w-2,7,gun,1.65);
    chevron(c,9,h-7,46,5,'#c7a364',9);
    chevron(c,w-55,h-7,46,5,'#c7a364',9);
    scars(c,5,h-10,w-10,8,56);
  }
  function kennel(c,e,y,paw,color){
    f.at(c,e,y.x,e.groundY);
    const face=skin('kennel',202,142,(a,w,h)=>cageFront(a,w,h,paw));
    f.foot(face,202,142);
    f.contact(253,33,1,-1);
    const dark='#172738',s=f.cx<0?-1:1;
    f.surround(-97,-137,194,136,82,0,dark,'#596970',ink,black);
    for(let j=0;j<4;j++){
      const z=j*19+8;
      f.bar(-89,-137,z,89,-137,z,ink,3.8);
      f.bar(-89,-137,z+3,89,-137,z+3,'#afb3a2',1);
      f.bar(97*s,-123,z,97*s,-12,z,ink,5.5);
      f.bar(97*s,-123,z+4,97*s,-16,z+4,'#586b77',1.8);
    }
    for(const dx of [-83,71]){
      f.case(dx,-142,12,6,0,78,gun);
      f.bar(dx+3,-142,6,dx+3,-142,70,'#af8060',3);
    }
    // Inner space, back vent, blanket and signal lamp.
    f.panel(-98,-130,196,131,0,'#1a2331');
    f.open(-83,-108,166,108);
    f.panel(-104,-117,208,110,73,'#161d2a');
    for(let i=0;i<10;i++){
      const x=-92+19*i;
      f.bar(x,-103,73,x,-12,73,'#273146',9);
      f.bar(x,-98,73,x,-27,73,'#414858',1.2);
    }
    f.surround(-82,-108,164,101,0,73,dark,'#35424a','#654835',ink);
    f.face(-79,-7,80,-7,9,39,'#836146','#211c24',1.7);
    f.bar(-63,-7,20,60,-7,20,'#b7905f',1.54);
    const lampX=f.x(-43,41);
    f.panel(-66,-105,39,12,41,'#755742',black);
    f.panel(-64,-94,32,3,40,'#ffb35a');
    const light=y.opened==null?.43:.18;
    path(c,[lampX-14,-100,lampX+14,-100,lampX+73,-6,lampX-47,-6],'#f89b4928');
    glow(c,lampX,-68,165,146,'#ffba61',light);
    f.shut();
    f.enamel(face,-101,-137,202,142);
    c.fillStyle='#ffedc8';c.font='bold 17px Oswald,sans-serif';c.textAlign='center';
    c.fillText(global.I18n.getLang()==='ru'?'СПАСАТЕЛИ':'RESCUE',8,-111,108);
    f.case(-39,-145,78,9,7,28,gun);
    for(let i=0;i<4;i++)block(c,-29+i*16,-143,10,5,color);
  }

  global.RoadFixtures={contact,marker,delivery,cache,footpad,kennel};
})(window);
