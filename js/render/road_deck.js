(function(global){
  'use strict';
  let buffer;
  // Match the actual location art: "downtown" is the old cemetery and
  // "highway" is the prison. Length and height are measured in world units.
  const surfaces={
    suburbs:    {length:147,height:8, top:'#414958',front:'#212735',lip:'#b6bdb875',wet:.32},
    highway:    {length:192,height:5, top:'#39454b',front:'#182529',lip:'#a0c1ba73',wet:.35},
    industrial: {length:175,height:5, top:'#354746',front:'#132428',lip:'#9cccc680',wet:.34},
    downtown:   {length:103,height:8, top:'#39435a',front:'#192133',lip:'#9ab3e278',wet:.37},
    slaughter:  {length:156,height:3, top:'#344851',front:'#13202a',lip:'#abdaec8c',wet:.38},
    overpass:   {length:238,height:6, top:'#3b414b',front:'#1e2330',lip:'#bbc2cb77',wet:.33},
    factory:    {length:196,height:7, top:'#4c413d',front:'#261f22',lip:'#e3ae8388',wet:.30},
    subway:     {length:132,height:5, top:'#3f4749',front:'#182832',lip:'#c2cec17d',wet:.34},
    docks:      {length:228,height:10,top:'#484340',front:'#252126',lip:'#b3b0a970',wet:.36},
    quarantine: {length:184,height:8, top:'#3e4452',front:'#21242e',lip:'#a0adc278',wet:.35},
    reactor:    {length:174,height:6, top:'#423a45',front:'#201e2c',lip:'#f38f827a',wet:.34}
  };
  function draw(ctx,e,w,h){
    const floor=e.groundY, cx=e.cameraX+w/2;
    if(h-floor<45)return;
    const key=e.biomeKey, mat=surfaces[key]||surfaces.suburbs;
    const {length,height,top,front,lip}=mat;
    const low=global.ArtQuality?.get().reflections==='none';
    const stone=key==='suburbs'||key==='downtown';
    // The actor line is z=0. Project both ends of a face so grate bars,
    // pavement seams and raised edges share a single vanishing point.
    function face(x,y,z,dx,dy,dz,color,skew=0){
      const far=900/(900-z), near=900/(900-z-dz);
      const x0=cx+(x-cx)*far, x1=cx+(x+skew-cx)*near;
      const y0=floor+(y+z*.44)*far, y1=floor+(y+dy+(z+dz)*.44)*near;
      ctx.fillStyle=color;ctx.beginPath();
      ctx.moveTo(x0,y0);ctx.lineTo(x0+dx*far,y0);
      ctx.lineTo(x1+dx*near,y1);ctx.lineTo(x1,y1);ctx.fill();
    }
    const y=-height;
    // Slabs meet at a shared, world-locked joint even on negative camera X.
    function joint(i){
      return i*length+(stone?((i*37+71) & 31)-16:0);
    }
    ctx.save();
    face(e.cameraX,0,89,w,0,72,'#040a1666');
    face(e.cameraX,y,110,w,0,29,'#080e19');
    face(e.cameraX,y,139,w,height+8,0,'#080e19');
    const start=Math.floor((cx-w*.45-16)/length), end=Math.ceil((cx+w*.45+16)/length);
    for(let i=start;i<end;i++){
      const x=joint(i)+1, len=joint(i+1)-x-1;
      const wear=Math.imul(i+19,0x9e3779b1)>>>0, chip=10+wear%(len-48);
      const dy=y+(stone?wear%3:0);
      face(x,dy,111,len,0,28,top);
      face(x,dy,139,len,height+5,0,front);
      face(x,dy,136,len,0,3,lip);
      if(!low && (wear & 3)){
        face(x+chip,dy,135,13+wear%13,0,4,'#10142688',4);
        face(x+chip+14,dy,131,8+wear%17,0,2,'#efebdf44',-3);
      }
      if(stone){
        // Rough granite and smaller, darker graveyard setts.
        face(x,dy,111,len,0,13+wear%9,i%3?'#131a2d4d':'#11182678');
        if(wear%5<3)face(x+chip,dy,139,8,4+wear%5,0,'#080d1966',-4);
        if(!low && wear%7<3){
          const bend=(wear & 4)?-5:8;
          face(x+chip,dy,112,2,0,12,'#0e1221a6',bend);
          face(x+chip+bend,dy,124,2,0,12,'#0e12218c',-bend*.6);
        }
        if(key==='downtown' && i%3===0)face(x+3,dy,112,23,0,11,'#62785a88',-3);
        continue;
      }
      const drain=(key==='slaughter' && i%2===0) ||
        ((key==='industrial'||key==='highway'||key==='reactor') && i%4===0);
      if(drain){
        face(x+10,y,114,len-20,0,20,'#060d18');
        const step=low?16:10;
        for(let j=14;j<len-12;j+=step)face(x+j,y,114,step*.42,0,20,top);
        if(key==='slaughter')face(x+10,y,123,len-20,0,3,'#485a60');
        continue;
      }
      if(key==='docks'){
        // Tarred timber with a splice plate and a pair of steel pins.
        face(x+4,y,116,len-10,0,2,'#130d13a6',3);
        face(x+chip,y,128,len-chip-4,0,3,'#1b11198c',-7);
        face(x+1,y,139,len-1,4,0,'#74584b66');
        face(x+5,y,111,25,0,28,'#242f39');
        face(x+8,y,120,5,0,8,'#080e19');
        face(x+21,y,120,5,0,8,'#080e19');
      }else if(key==='overpass'){
        // Steel bridge expansion joint, occasional inset amber reflector.
        face(x+2,y,112,12,0,24,'#0a1422');
        face(x+6,y,112,3,0,24,'#47505b');
        face(x+19,y,114,len-24,0,16,'#151c2d61');
        if(i%2){
          face(x+22,y,139,34,10,0,'#090e16');
          face(x+26,y+1,139,26,6,0,'#b27434');
        }
      }else if(key==='subway'){
        face(x,y,115,len,0,15,'#997437');
        if(!low)for(let j=7;j<len-5;j+=14)face(x+j,y,119,6,0,6,'#33251eaa');
      }else if(key==='quarantine'){
        face(x,y,117,len,0,14,i%2?'#813d3d':'#747887');
        face(x+chip,y,117,19,0,14,top,10);
        face(x+chip+22,y,117,6,0,14,top,10);
      }else if(key==='highway'){
        face(x,y,114,len,0,6,'#ad8e458c');
        face(x+9,y,124,len-18,0,8,'#1a2631');
      }else{
        // Recessed service panel with two sunken fasteners.
        face(x+14,y,116,len-28,0,15,'#10182788');
        face(x+6,y,121,5,0,8,'#0e1925');
        face(x+len-11,y,121,5,0,8,'#0e1925');
        if(key==='industrial'){
          face(x+16,y,139,len-32,3,0,'#53957d');
          face(x+24,y,139,14,3,0,'#a5e8b3');
        }else if(key==='slaughter'){
          face(x+chip,y,114,14+wear%14,0,19,'#71382867',-9);
          if(wear%3)face(x+chip,y,139,13,7,0,'#773c3366',-6);
        }else if(key==='reactor'){
          face(x+20,y,119,len-40,0,8,'#0e101a');
          face(x+25,y,121,len-50,0,4,'#ad463c');
          face(x+38,y,121,17,0,4,'#ff977d');
        }else if(key==='factory' && i%2){
          for(let j=17;j<len-22;j+=24)face(x+j,y,116,11,0,15,'#bb8036b8',8);
        }
      }
    }
    // Carry light already used for the street onto the wet bevel.
    const art=global.ArtRemaster, glow=art?._glowOrange;
    if(!low && glow){
      ctx.globalCompositeOperation='lighter';
      function glint(wx,strength){
        const x=cx+(wx-cx)*900/(900-137);
        ctx.globalAlpha=strength;
        ctx.drawImage(glow,x-118,floor+55-height,236,26);
        ctx.drawImage(glow,x-49,floor+66-height,98,8);
      }
      for(const lamp of art._lampsCache)if(lamp.intensity>0)glint(lamp.x,.18*lamp.intensity);
      if(art._muzzleFloor>.04)glint(art._muzzleX,(global.VfxSystem?.reduced ? .16 : .36)*art._muzzleFloor);
    }
    ctx.restore();
  }
  function reflect(ctx,e){
    const sp=global.SpineWebGL;
    if(!sp?.ready || !sp.scene || !sp._usedCount || e.zombies.length>14)return;
    if(global.ArtQuality && global.ArtQuality.get().reflections!=='full')return;
    if(!buffer){
      const canvas=document.createElement('canvas');
      canvas.height=54;
      buffer={canvas,g:canvas.getContext('2d'),stage:global.createCanvasStage(true),camera:{left:0,top:0}};
    }
    const {canvas,g,stage,camera}=buffer,w=e.viewWidth,rw=Math.ceil(w*.34),y=e.groundY;
    if(canvas.width!==rw)canvas.width=rw;
    g.clearRect(0,0,rw,54);stage.setPixelRatio(rw/w);
    camera.top=sp.viewH-y+54*w/rw;
    stage.render(sp.scene,camera,g);
    ctx.save();ctx.translate(e.cameraX,y+1);ctx.scale(1,-1);
    // Keep soles attached, break up the reflection towards the gutter.
    // Fade as the crowd grows before dropping the extra pass entirely.
    const mat=surfaces[e.biomeKey]||surfaces.suburbs;
    const opacity=mat.wet*Math.min(1,(15-e.zombies.length)/5);
    const t=global.VfxSystem?.reduced?0:e.time*2;
    const step=(47-mat.height*.8)/9;
    for(let i=0;i<9;i++){
      const gap=i%3===2;
      ctx.globalAlpha=opacity*(1-i/10)*(gap ? .58 : 1);
      ctx.drawImage(canvas,0,48-i*6,rw,6,Math.sin(i*4+t)*i*.25,-(i+1)*step,w,gap?step-1:step);
    }
    ctx.restore();
  }
  global.RoadDeck={draw,reflect};
})(window);
