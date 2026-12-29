// Armoured carrier. Painted near faces and moving hatches are cached once.
// Extrude the far faces in road space. Each axle travels independently of
// the sprung chassis and its tyre angle is actual distance divided by radius.
(function(global){
  'use strict';
  const {min,max,sin,cos,abs,PI}=Math,turn=PI*2;
  const edge='#0a0c15',rust='#9d5031',lip='#dfae66',steel='#72909c';
  const clip=x=>max(0,min(1,x));
  const axles=[-164,-76,159];
  function shape(c,fill,w,p,stroke=edge){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill();}
    if(w){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}
  }
  function disk(c,x,y,r,fill,line=0,ink=edge){
    c.beginPath();c.arc(x,y,r,0,turn);c.fillStyle=fill;c.fill();
    if(line){c.lineWidth=line;c.strokeStyle=ink;c.stroke();}
  }
  function bar(c,x,y,w,h,fill,line=0){
    c.fillStyle=fill;c.fillRect(x,y,w,h);
    if(line){c.strokeStyle=edge;c.lineWidth=line;c.strokeRect(x,y,w,h);}
  }
  function alloy(c,y,h,top,face,dark){
    const g=c.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,top);g.addColorStop(.21,face);g.addColorStop(1,dark);
    return g;
  }
  function pin(c,x,y,r=2){
    disk(c,x,y,r,'#3a3b42',1.2);
    disk(c,x-.5,y-.64,r*.54,'#ccccac');
  }
  function stripes(c,x,y,w,h,col){
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    bar(c,x,y,w,h,edge);
    for(let i=-16;i<w+16;i+=24)
      shape(c,col,0,[x+i,y,x+i+12,y,x+i+3,y+h,x+i-9,y+h]);
    c.restore();
  }
  function texture(w,h,paint,zoom=2.5){
    const a=document.createElement('canvas');
    a.width=w*zoom;a.height=h*zoom;
    const c=a.getContext('2d');c.scale(zoom,zoom);
    c.lineJoin='round';c.lineCap='round';
    paint(c);return a;
  }
  function tyre(c){
    c.translate(44,44);
    const rim=alloy(c,-30,60,'#deb073','#836049','#332c31');
    disk(c,0,0,38,'#13151e',3.3);
    for(let i=0;i<24;i++){
      c.rotate(turn/24);
      shape(c,'#22232c',1.7,[-5,-35,-6,-40,1,-41,6,-36,3,-32]);
      bar(c,-4,-39,6,1.3,'#45414a');
    }
    disk(c,0,0,31,'#15141c',1.5,'#4e4442');
    disk(c,0,0,24,rim,3);
    disk(c,0,0,19,'#303342',2.4);
    for(let i=0;i<8;i++){
      c.rotate(PI/4);
      disk(c,0,-15,3.8,edge);
      pin(c,0,-9,1.8);
    }
    disk(c,0,0,7,'#704334',2);
    disk(c,0,0,4,lip);
    shape(c,'#1b2431',0,[-3,-.4,4,-1,3,1,-2,2]);
  }
  function hatch(c){
    const door=alloy(c,0,104,'#7c909d','#45495a','#262936');
    const danger=alloy(c,0,104,'#fa8144','#b33e30','#7b2121');
    shape(c,door,4,[2,4,138,4,138,103,2,103]);
    for(const k of [0,70]){
      shape(c,'#29303e',2,[k+9,13,k+60,13,k+64,68,k+49,85,k+12,82]);
      bar(c,k+11,18,49,11,'#08101b',2);
      bar(c,k+12,19,45,2,'#c24c2c');
      shape(c,danger,2,[k+3,39,k+66,39,k+66,63,k+18,63,k+3,57]);
      bar(c,k+4,41,60,2,'#e88652');
      bar(c,k+3,70,62,12,'#414352',2);
      pin(c,k+8,75);pin(c,k+60,75);
    }
    // A circular split seal. Its halves separate with the armoured door.
    disk(c,70,52,27,'#803228',3);
    disk(c,70,52,22,'#1e2131',2,'#ef8c45');
    shape(c,'#f3955a',0,[72,34,56,55,67,54,63,69,83,48,73,49]);
    stripes(c,5,92,130,8,'#dca751');
    bar(c,68,4,4,100,edge);
    for(let i=9;i<137;i+=20)pin(c,i,9,1.6);
  }
  function side(c){
    c.translate(253,12);
    const blue=alloy(c,13,139,'#b3b0a4','#566779','#222432');
    const trim=alloy(c,24,76,'#657584','#485060','#303340');
    const skirt=alloy(c,119,63,'#7f7271','#423c45','#292431');
    const dark='#151b28',tile='#39404f';
    // Axle well, tow hooks, exhaust and the welded armour shell.
    shape(c,dark,5,[-226,144,-216,124,206,125,221,157,205,182,-216,183]);
    bar(c,-213,161,402,9,'#231c22',3);
    bar(c,-237,16,11,117,dark,3);
    bar(c,-238,10,13,15,'#696973',3);
    bar(c,-234,25,2,91,steel);
    shape(c,blue,5.1,[-224,144,-224,36,-209,15,62,15,88,31,147,31,186,83,211,91,222,140,212,159,-213,159]);
    shape(c,null,2.2,[-219,51,-219,37,-207,19,60,19,86,35,144,35,181,86],lip);
    shape(c,trim,2.8,[-213,39,-200,25,-91,25,-91,120,-214,120]);
    shape(c,'#232e3b',2,[-209,43,-202,32,-145,32,-145,77,-209,77]);
    for(let y=38;y<76;y+=7){
      bar(c,-204,y,53,4,'#0f1422');bar(c,-204,y,52,1,steel);
    }
    bar(c,-143,32,12,43,'#20202f',2);
    for(let y=37;y<72;y+=9)bar(c,-141,y,7,5,'#93553c');
    // Ribbed rear plate crossed by the fading red unit stripe.
    shape(c,'#8a3229',1.6,[-222,90,-84,90,-84,112,-223,112]);
    shape(c,null,2,[-221,93,-84,93],'#da7040');
    for(let x=-206;x<=-130;x+=25){
      shape(c,'#414653',1.8,[x,80,x+6,80,x+5,118,x,118]);
      pin(c,x+3,84,1.3);pin(c,x+3,113,1.3);
    }
    // Chamfered cabin with slotted visor and gold sky reflections.
    shape(c,trim,3,[89,35,145,35,181,87,166,131,89,132]);
    shape(c,dark,3,[103,43,143,43,168,81,104,81]);
    shape(c,alloy(c,49,25,'#ea8f43','#653032','#271f2d'),0,[107,48,141,48,161,77,107,77]);
    shape(c,'#ffc067',0,[137,48,141,48,160,76,151,73]);
    shape(c,'#ad5340',0,[113,48,127,48,109,66,108,58]);
    for(let i=0;i<3;i++)bar(c,105,53+i*9,40+i*6,5,dark);
    bar(c,89,91,85,19,'#88332a',2);
    bar(c,90,93,82,2,'#d17845');
    bar(c,131,95,21,6,dark,1.7);
    shape(c,trim,2,[180,90,209,94,216,122,174,122]);
    bar(c,196,101,15,13,'#fe9a41',2);
    bar(c,201,102,7,7,'#ffe8aa');
    shape(c,skirt,3,[-231,125,212,125,222,141,212,164,203,142,-212,142,-216,160,-229,157]);
    bar(c,-232,127,430,4,'#b7794d');
    bar(c,-229,104,11,26,'#6a1925',3);
    bar(c,-228,107,9,11,'#ef5f39');
    for(let i=-210;i<210;i+=43)pin(c,i,136);
    // Door frame and black hold. The red overhead strip remains visible
    // inside the moving leaves while the officer descends.
    shape(c,dark,3.2,[-83,128,-83,37,-69,23,67,23,82,39,82,127]);
    bar(c,-74,33,148,91,'#090d18',2);
    bar(c,-61,34,122,47,alloy(c,34,47,'#781b26','#3f131f','#0a0d18'));
    for(let i=-61;i<69;i+=24)bar(c,i,38,5,75,'#1b121e');
    for(let i=-57;i<60;i+=40)bar(c,i,39,28,5,'#ed5230',1.8);
    shape(c,'#53505a',2.2,[-64,112,64,112,76,126,-76,126]);
    // Fender cut-outs follow each independent axle.
    for(const x of axles){
      shape(c,'#161421',3,[x-47,164,x-42,137,x-26,123,x+29,123,x+44,140,x+49,169]);
      shape(c,skirt,2.6,[x-48,162,x-44,136,x-27,120,x+28,120,x+45,139,x+49,163,x+38,152,x+24,130,x-23,130,x-38,150]);
      shape(c,null,2.1,[x-42,137,x-26,122,x+26,122],steel);
    }
    bar(c,-26,138,134,37,'#1a1b28',3);
    for(let i=0;i<4;i++){
      bar(c,-19+i*31,142,24,24,'#3d3a43',1.6);
      bar(c,-16+i*31,146,18,4,edge);
    }
    shape(c,'#3d3842',3,[205,129,223,127,234,119,245,162,210,165]);
    stripes(c,213,147,24,11,lip);
    for(let i=-221;i<217;i+=25){
      const x=i+2*sin(232*i),y=31+(i*13+3113)%78;
      if(abs(x)<88||x>182)continue;
      shape(c,null,1.2,[x,y,x+12+3*sin(i),y-6],(i%3)?'#131827':'#8b7b62');
    }
    for(let i=-82;i<=82;i+=164){
      bar(c,i-5,25,10,99,tile,2.4);
      for(let j=31;j<125;j+=16)pin(c,i,j,1.5);
    }
    bar(c,-196,8,198,9,dark,2);
    for(let i=-187;i<-10;i+=31)bar(c,i,7,16,5,steel,1);
    bar(c,-48,1,78,14,'#291e2b',2);
    bar(c,-43,3,68,8,'#741826',1.5);
  }
  let kit;
  function prepare(){
    if(kit)return;
    const glow=texture(84,84,c=>{
      const g=c.createRadialGradient(42,42,2,42,42,41);
      g.addColorStop(0,'#ffb467');g.addColorStop(.24,'rgba(250,61,24,.76)');
      g.addColorStop(.64,'rgba(255,31,34,.21)');g.addColorStop(1,'rgba(255,40,37,0)');
      bar(c,0,0,84,84,g);
    },1);
    kit={glow,side:texture(510,212,side),tyre:texture(88,88,tyre),hatch:texture(140,106,hatch)};
    kit.mirror=texture(510,55,c=>{
      c.save();c.translate(253,53);c.scale(1,-.248);
      c.drawImage(kit.side,-253,-12,510,212);
      c.drawImage(kit.hatch,-70,24,140,106);
      for(const x of axles)c.drawImage(kit.tyre,x-44,128,88,88);
      c.restore();c.globalCompositeOperation='destination-in';
      bar(c,0,0,510,55,alloy(c,0,55,'rgba(0,0,0,.62)','rgba(0,0,0,.42)','rgba(0,0,0,0)'));
    },1);
    kit.beam=texture(255,132,c=>{
      const g=c.createLinearGradient(0,0,255,0);
      g.addColorStop(0,'rgba(255,177,96,.43)');
      g.addColorStop(.34,'rgba(255,156,76,.17)');
      g.addColorStop(1,'rgba(255,180,118,0)');
      shape(c,g,0,[0,9,255,0,255,130,0,19]);
      shape(c,g,0,[0,12,230,41,230,88,0,13]);
    },1);
  }

  function hull(c,cam){
    // Local heights measured from the road. Fade out edge-on planes to
    // avoid a flicker when the camera crosses the vertical end cap.
    function at(x,y,d){
      const k=1080/(1080+d);
      return [cam+(x-cam)*k,214+(y-214-.345*d)*k];
    }
    const a=132;
    const face=(x1,y1,x2,y2,inner,outer,tint,line=2)=>
      shape(c,tint,line,[...at(x1,y1,inner),...at(x1,y1,outer),...at(x2,y2,outer),...at(x2,y2,inner)]);
    if(cam < -222){
      face(-224,34,-224,160,1,a,'#302d39');
      face(-226,51,-226,137,19,a-19,'#1c202c');
      face(-228,90,-228,112,3,a-2,'#733231');
      if(cam< -292){
        for(let i=12;i<115;i+=22)face(-228,52,-228,80,i,i+16,'#0b1321',.9);
        face(-229,47,-229,146,63,69,'#566069',1.8);
        face(-229,121,-229,134,11,21,'#df623a',1);
        face(-229,121,-229,134,109,119,'#df623a',1);
      }
    }
    if(cam>191){
      face(211,91,224,152,0,a,'#342c32');
      face(214,100,221,132,22,110,edge);
      for(let i=0;i<5;i++)face(216+i,105+i*5,217+i,106+i*5,24,107,'#57565c',.4);
      face(224,116,245,162,0,a,'#63544d');
      face(228,135,237,151,1,a,'#271d22');
      face(219,102,220,117,6,17,'#ffdf95');
      face(219,102,220,117,111,125,'#ffdf95');
    }
    face(-224,35,-209,15,0,a,'#525e68');
    face(-209,15,62,15,0,a,'#465461',2.8);
    face(62,15,88,31,0,a,'#313b50');
    face(88,31,147,31,0,a,'#5e6f79');
    face(147,31,186,83,0,a,'#313747');
    if(cam>95){
      face(151,39,180,78,7,a-6,'#532e28');
      for(let i=0;i<3;i++)face(153+8*i,43+10*i,157+8*i,48+10*i,8,a-7,'#141521',1);
      face(186,83,211,91,0,a,'#655052');
    }
    for(let i=-159;i<75;i+=49)face(i,14,i+7,14,9,119,'#262d3c',1);
    face(-193,6,-74,6,22,104,'#414858');
    face(-193,6,-74,6,22,28,'#a6a396',1);
    face(-46,1,29,1,0,38,'#ad4236');
  }

  function light(c,x,y,w,h,a){
    c.save();c.globalAlpha=a;c.globalCompositeOperation='lighter';
    c.drawImage(kit.glow,x-w*.5,y-h*.5,w,h);c.restore();
  }
  function step(c,e,r,dir,dy){
    const p=e.player,x=-dir*151,hot=global.Intercept.possible(e,r)&&dir===r.dir&&!p.hitch;
    const grip=dir===r.dir&&p.hitch?.plant>0;
    const active=hot||grip;
    const y=175+dy;
    const hook=x+dir*28;
    const col=hot?'#ffe87c':grip?'#8bffef':'#be6e30';
    shape(c,null,8,[x-dir*22,y,hook,y,hook,64,hook+dir*9,55],edge);
    shape(c,null,3.8,[x-dir*21,y,hook,y,hook,64,hook+dir*9,55],col);
    for(let i=0;i<3;i++)bar(c,hook-4,56+i*33,8,7,'#2c303c',2);
    bar(c,x-36,y-1,72,9,'#171624',2.7);
    stripes(c,x-34,y,68,6,col);
    bar(c,x-33,y-2,66,2,active?'#fffbd9':'#ab9e77');
    if(!hot)return;
    light(c,x,y,191,91,.59+.14*sin(e.time*7.7));
    const a=3*sin(e.time*5);
    for(let j=0;j<2;j++){
      const b=y-31+a-j*13;
      const v=[x-13,b,x,b+8,x+13,b];
      shape(c,null,9,v);shape(c,null,4.7,v,'#ffe577');
    }
  }
  // Use the nearest real flashing beacon to light the character meshes.
  // Leave the two nearest street lights intact on reflective paving.
  function lamps(e,r,lamps,accent){
    const x=r.x-9,dy=e.groundY,range=abs(x-e.player.x);
    if(range>837||r.phase==='clear')return;
    const k=clip((837-range)/286);
    const pulse=.44+.5*max(0,sin(e.time*11.6));
    const slot=lamps[2];
    if(k>0&&range<slot.dist){
      slot.x=x;slot.y=dy-207;slot.radius=416;
      slot.intensity=(.38+.63*pulse)*k;slot.dist=range;
    }
    const a=accent||kit.accent||(kit.accent={});
    a.x=x;a.y=dy-201;a.radius=385;a.intensity=k*(.43+.58*pulse);
    return a;
  }
  function paint(c,e,r){
    const camera=e.cameraX+e.viewWidth*.5,x=r.x,y=e.groundY,t=e.time;
    if(abs(camera-x)>e.viewWidth*.5+344)return;
    if(!kit)prepare();
    const speed=min(1.3,abs(r.v)/590),stop=t-(r.brake??-5),brake=stop<1;
    const damp=brake?Math.exp(-5.4*stop)*sin(stop*17):0;
    const load=e.player.hitch?.plant||0;
    const settled=r.phase==='clear';
    const bounce=.75*speed*cos(r.spin*1.83)+6.8*damp+.58*load;
    const roll=r.dir*(damp*.044+speed*.0069);
    const beam=settled?0:.44+.5*max(0,sin(t*11.6));
    c.save();c.translate(x,y);
    c.lineJoin=c.lineCap='round';
    if(global.ArtQuality?.get().reflections!=='none'){
      const ripple=2*sin(t*3.1+x*.07);
      c.save();c.globalAlpha=.77;
      c.drawImage(kit.mirror,-253,1,510,54);
      c.drawImage(kit.mirror,0,16,510,5,-255+ripple,14,510,3);
      c.restore();
      if(!settled)light(c,0,29,186,34,beam*.32);
    }
    if(!settled){
      c.save();c.globalCompositeOperation='lighter';
      c.drawImage(kit.beam,211,-121+bounce+roll*201,255,132);
      c.restore();
    }
    c.beginPath();c.ellipse(0,-11,247,26,0,0,turn);c.fillStyle='rgba(4,5,14,.64)';c.fill();
    c.beginPath();c.ellipse(0,-13,227,17,0,0,turn);c.fillStyle='rgba(7,6,15,.8)';c.fill();
    if(!settled)light(c,186,-13,268,41,.37);
    c.save();c.translate(0,-214+bounce);c.rotate(roll);
    hull(c,camera-x);
    c.drawImage(kit.side,-253,-12,510,212);
    if(r.hatch<1){
      c.save();c.beginPath();c.rect(-70,24,140,106);c.clip();
      const dx=r.hatch*69.99;
      const w=kit.hatch.width*.5,h=kit.hatch.height;
      c.drawImage(kit.hatch,0,0,w,h,-70-dx,24,70,106);
      c.drawImage(kit.hatch,w,0,w,h,dx,24,70,106);
      c.restore();
    }
    const bend=-r.v*.018+sin(t*12)*.85;
    shape(c,null,2.4,[-187,15,-188,2,-187+bend,-32]);
    bar(c,-189+bend,-36,4,8,'#bb512a',1.2);
    if(!settled){
      const n=sin(t*10)>0;
      const glow=n?-29:11;
      bar(c,glow-11,4,22,6,n?'#ffd391':'#fc653e');
      light(c,glow,6,167,84,beam);
      light(c,204,107,105,73,beam*.45);
      if(brake||r.v<0)light(c,-223,111,94,83,.93);
    }else{
      const k=clip((t-r.at)*2);
      light(c,88,65,112,85,(.19+.23*abs(sin(t*9)))*k);
      for(let i=0;i<6;i++){
        const a=((t-r.at)*.93+i/6)%1;
        c.globalAlpha=clip(k-a)*.64;
        disk(c,88+sin(t*5+i)*6-a*16,70-a*122,8+a*18,'#211d26');
      }
    }
    c.restore();
    for(let i=0;i<3;i++){
      const ax=axles[i];
      c.save();c.translate(ax,-42+speed*sin(r.spin*3+i*5)*.8);
      c.scale(1,.977);c.rotate(r.spin+i*.88);
      c.drawImage(kit.tyre,-44,-44,88,88);
      c.restore();
    }
    c.save();c.translate(0,-214);
    step(c,e,r,1,cos(r.spin*2)*-1.6);
    step(c,e,r,-1,cos(r.spin*2)*-1.6);
    c.restore();
    c.restore();
  }
  function front(c,e,r){
    const strike=r.hit;
    if(!strike)return;
    const u=(e.time-strike.at)/.34;
    if(u<0||u>1)return;
    c.save();c.translate(strike.x,strike.y);c.scale(strike.dir,1);
    c.globalAlpha=(1-u)**1.4;
    for(let i=0;i<8;i++){
      const a=i*.97;
      const d=(39+22*cos(87*i))*u;
      c.save();c.rotate(a);
      const n=41+26*sin(i*38.3);
      shape(c,'#f1ffee',2.4,[d+13,-4,d+n,0,d+13,5],'#44c4c6');
      c.restore();
    }
    c.restore();
  }
  global.InterceptPass={prepare,lamps,paint,front};
})(window);
