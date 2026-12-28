(function(global){
  'use strict';
  // The same strip is used as the mesh albedo and as the Canvas fallback.
  // Local coordinates are X along the road and Z across it, in game units.
  const materials={
    suburbs:    ['#323d51',0x515e72,0xb0934e],
    overpass:   ['#343944',0x565663,0xf5a333],
    downtown:   ['#303c55',0x505973,0x829866],
    highway:    ['#2d4248',0x47535d,0xc3b070],
    industrial: ['#294043',0x43575c,0x64d6a5],
    slaughter:  ['#2e4655',0x526c76,0xb7e5f1],
    docks:      ['#493e3a',0x634d46,0xe89c44],
    subway:     ['#33454d',0x445661,0xffbb4a],
    factory:    ['#443638',0x684d41,0xff9a32],
    quarantine: ['#323947',0x525965,0xff5a44],
    reactor:    ['#393342',0x544756,0xff5030],
    train:      ['#3f505b',0x637481,0xf3b24c]
  };
  // The pier painting is also the texture atlas for the vertical fascia.
  // Reserve its last 116 texels for the side, including the fastening strip.
  function pier(bg){
    const w=1920,back=-130,front=125,depth=front-back;
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=depth+116;
    const c=canvas.getContext('2d',{alpha:false});
    c.fillStyle='#132232';c.fillRect(0,0,w,depth+116);
    if(bg?.width){
      for(let i=0;i<2;i++){
        c.save();if(i){c.translate(w,0);c.scale(-1,1);}
        c.drawImage(bg,0,0,bg.width,495,0,0,w*.5,depth);
        c.drawImage(bg,0,494,bg.width,230,0,depth,w*.5,116);
        c.restore();
      }
    }
    const shade=c.createLinearGradient(0,0,0,depth);
    shade.addColorStop(0,'#00061866');
    shade.addColorStop(.28,'#22294c09');
    shade.addColorStop(.62,'#14253713');
    shade.addColorStop(1,'#0107205c');
    c.fillStyle=shade;c.fillRect(0,0,w,depth);
    // Faded landing marks across boards, interrupted at the joints.
    for(let i=0;i<2;i++){
      const x=80+i*960;
      for(let j=0;j<4;j++){
        c.fillStyle='#efbe6941';
        c.fillRect(x-18,24+j*52,11,45);
        c.fillRect(x+160,24+j*52,11,45);
        if(j===0||j===3)c.fillRect(x-7,24+j*52+(j===0?0:38),167,7);
      }
      c.lineJoin='bevel';
      c.strokeStyle='#e6b95e47';c.lineWidth=13;
      for(let j=0;j<2;j++){
        const a=x+21+54*j;
        c.beginPath();c.moveTo(a,74);c.lineTo(a+47,125);c.lineTo(a,176);c.stroke();
      }
    }
    for(let j=0;j<640;j++){
      const x=(j*481.629)%w,y=(j*128.33)%254;
      c.fillStyle=j%3?'#030f1e52':'#bde5f331';
      c.fillRect(x,y,5+j%21,j%2+1);
    }
    return {key:'pier',canvas,w,back,front,bg,mat:['#203444',0x474650,0xf5a534]};
  }
  function make(key,bg,plate){
    if(key==='pier')return pier(bg);
    const train=key==='train', w=train?1496:1920;
    const back=train?-88:-166, front=train?43:178;
    const mat=materials[key]||materials.suburbs;
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=front-back+(train?0:256);
    const c=canvas.getContext('2d',{alpha:false});
    c.translate(0,-back);
    let seed=341712;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function rect(x,y,a,b,col){
      c.fillStyle=col;c.fillRect(x,y,a,b);
    }
    function disk(x,y,r,col){
      c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    }
    function line(x,y,dx,dy,size,col){
      c.strokeStyle=col;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke();
    }
    function blot(x,y,a,b,col){
      c.fillStyle=col;
      c.beginPath();
      for(let j=0;j<20;j++){
        const s=j*Math.PI/10, r=.58+random()*.56;
        c.lineTo(x+r*Math.cos(s)*a,y+r*Math.sin(s)*b);
      }
      c.closePath();c.fill();
    }
    function rim(x,z,a,b,lite='#9daebd69',shade='#060d1ae8',t=3){
      rect(x,z,a,t,shade);rect(x,z,t,b,shade);
      rect(x+t,z+t,a-t,t*.56,lite);rect(x+t,z+t,t*.56,b-t,lite);
    }
    function bolt(x,z){
      disk(x,z+1,4,'#98a7af65');disk(x,z,3.8,'#080d18');
      disk(x+.3,z-.7,2.1,'#667281');
    }
    function grille(x,z,a,b){
      rect(x-3,z-3,a+6,b+6,'#71819183');
      rect(x-2,z-2,a+4,b+4,'#101726');
      rect(x,z,a,b,'#050913');
      for(let i=4;i<a-3;i+=10){
        rect(x+i,z,5,b,'#343c49');
        rect(x+i,z,1.5,b,'#60717a');
      }
      rect(x,z+b*.46,a,3,'#222935');
    }
    function stripes(x,z,a,b,ink){
      rect(x,z,a,b,'#131822');
      for(let i=0;i<a-b*.5-10;i+=28)line(x+i+7,z+b,b*.5,-b,13,ink);
    }
    // Start with a swatch from the actual painting. Weathering stays fixed to
    // this surface while the lamp glints travel independently in the shader.
    rect(0,back,w,front-back,mat[0]);
    if(bg?.width && plate && !train){
      const cut=Math.min(.91,(plate.floorY-plate.drawY+14)/plate.tileH);
      const h=bg.height*(.997-cut);
      const street=key==='suburbs'||key==='overpass'||key==='downtown';
      c.globalAlpha=key==='docks'?.44:street?.78:.62;
      c.drawImage(bg,0,cut*bg.height,bg.width,h,0,back,w,front-back);
      c.globalAlpha=1;
    }
    if(key==='suburbs'||key==='overpass'||key==='highway'){
      // Repaired asphalt, broad crosswalk and a pair of well-worn lane lines.
      const bridge=key==='overpass',prison=key==='highway';
      const buff=bridge?'#eabb645d':'#dbc47a72';
      for(let i=0;i<w;i+=320){
        rect(i+23,66,bridge?215:169,12,buff);
        rect(i+23,66,bridge?215:169,2,'#ffecb737');
        if(bridge)rect(i+23,84,215,4,'#f5c37653');
      }
      rect(0,-103,w,6,buff);
      if(!bridge){
        for(let i=0;i<6;i++)rect(492+i*62,-118,37,240,prison?'#131a2455':'#e8e4d44a');
        rect(460,-118,7,240,'#d9d4c345');
        rect(875,-118,7,240,'#d9d4c345');
      }
      // Drain covers and inspection manholes.
      for(const x of [271,1420]){
        const z=x<500?34:-43;
        disk(x,z,50,'#0a111ed9');disk(x,z,46,'#596372');
        disk(x,z-2,45,'#131926');disk(x,z-2,40,'#38404c');
        for(let j=-3;j<=3;j++){
          const a=Math.sqrt(1320-j*j*96);
          line(x-a,z+j*10,2*a,0,4,'#0c1422');
          line(x-a,z+j*10+2,2*a,0,1.6,'#677184');
        }
        for(const a of [-1,1])bolt(x+41*a,z);
      }
      grille(119,100,124,39);grille(1210,94,118,44);
      if(bridge){
        for(let i=0;i<w;i+=960){
          rect(i,back,28,front-back,'#0e111e');
          for(let j=0;j<2;j++){
            const x=i+2+13*j;
            rect(x,back,10,front-back,'#404a57');
            rim(x,back,10,front-back);
            for(let z=back+21;z<front;z+=50)bolt(x+5,z);
          }
          stripes(i+60,-145,270,24,'#da9a3a96');
        }
      }
      if(prison){
        stripes(0,106,w,26,'#d6b054b0');
        for(let x=28;x<w;x+=480){
          rect(x,-125,11,245,'#d3bf896d');rect(x+5,-124,165,10,'#d3bf896d');
        }
      }
      for(const z of [-55,42]){
        for(let i=0;i<24;i++)rect(random()*w,z+random()*15,25+random()*322,random()*7,'#0e12202c');
      }
    }else if(key==='downtown'){
      // Cemetery paving, chipped stones and moss growing through the joints.
      for(let row=0;row<8;row++){
        const y=back+row*46;
        for(let x=-row%2*48;x<w;x+=96){
          const dx=Math.round(random()*5);
          rect(x,y,96,46,'#090e1b8c');
          const tint=12+Math.floor(random()*22);
          c.fillStyle='rgba(104,123,150,'+tint/100+')';
          c.beginPath();c.roundRect(x+dx,y+2,93-dx,41,4+random()*7);c.fill();
          rect(x+7,y+3,39+random()*42,2,'#c7daff3c');
          if(random()<.18)blot(x+dx,y,24,17,'#59664479');
        }
      }
      for(let i=0;i<122;i++){
        const x=random()*w,y=random()*300-162;
        line(x,y,random()*13-5,random()*8+3,2+random()*4,random()<.45?'#91663d':'#514c32');
      }
    }else if(key==='docks'){
      for(let z=back,j=0;z<front;z+=47,j++){
        rim(0,z,w,47,'#d7a78065','#100e1cd4',4);
        for(let x=(j%3)*160-480;x<w;x+=480){
          rim(x,z,480,47,'#ddb3914f','#1a101686');
          bolt(x+11,z+13);bolt(x+11,z+37);bolt(x+469,z+13);bolt(x+469,z+37);
          for(let k=0;k<16;k++){
            const start=x+random()*335;
            line(start,z+random()*39+7,random()*144,random()*5-3,random()*2+1,k%3?'#1e101749':'#f1ae7c3d');
          }
        }
      }
      for(let x=120;x<w;x+=640){
        rect(x,back,22,front-back,'#28303a');
        rim(x,back,22,front-back);
        for(let z=back+25;z<front;z+=47)bolt(x+12,z);
      }
    }else if(train){
      for(let x=0;x<w;x+=748){
        const edge=x+369;
        for(let j=-3;j<=3;j++){
          const a=edge+j*104;
          rim(a,back,104,front-back);
          for(let z=-67;z<36;z+=21){
            rect(a+12,z,80,7,'#202633');
            rect(a+12,z+4,80,4,'#81909a');
          }
        }
        // The narrow concertina between cars now has a load-bearing bridge.
        rect(edge-75,back,150,front-back,'#141c27');
        for(let a=-68;a<73;a+=12){
          rect(edge+a,back,8,front-back,'#404453');
          rect(edge+a,back,3,front-back,'#8e999f');
        }
        for(const a of [edge-80,edge+63]){
          rect(a,back,17,front-back,'#394859');rim(a,back,17,front-back);
          for(let z=back+12;z<front;z+=34)bolt(a+9,z);
        }
        stripes(edge-63,20,126,17,'#bf8534');
      }
    }else{
      const platform=key==='subway', clinical=key==='slaughter';
      const width=platform?96:clinical?120:240;
      const depth=platform?85:clinical?98:152;
      for(let z=back;z<front;z+=depth){
        for(let x=0;x<w;x+=width){
          rim(x,z,width,depth);
          if(!platform&&!clinical){
            for(const a of [x+12,x+width-12]){
              bolt(a,z+12);bolt(a,z+depth-12);
            }
            rect(x+19,z+4,width-38,4,'#92a9be3f');
            if((x/width)%3===1)grille(x+29,z+62,width-58,30);
          }
        }
      }
      if(platform){
        rect(0,91,w,31,'#af8343');
        for(let x=8;x<w;x+=14)for(let y=98;y<120;y+=14)disk(x,y,3,'#654929');
      }else if(clinical){
        for(let x=31;x<w;x+=640){
          grille(x,67,168,49);
          blot(x+123,83,90,25,'#4f121b9a');
          for(let j=0;j<25;j++)disk(x+57+random()*185,25+random()*85,random()*6,'#47131bc9');
        }
      }else{
        const danger=key==='quarantine'||key==='reactor';
        const paint=danger?'#cb5b46aa':key==='industrial'?'#65ae9dba':'#d99b40bf';
        for(let x=0;x<w;x+=480){
          stripes(x+23,107,434,22,paint);
          rect(x,-124,480,7,paint);
          rect(x+89,-117,4,36,paint);
          rect(x+390,-117,4,36,paint);
        }
      }
    }
    // Ambient contact under fixed scenery is painted into the ground in
    // world space. The open ends fade into the asphalt instead of a black quad.
    function occlude(x,z,len){
      const f=c.createLinearGradient(0,z-8,0,z+58);
      f.addColorStop(0,'#02091a72');f.addColorStop(.24,'#020719eb');
      f.addColorStop(.5,'#03091585');f.addColorStop(1,'#03091700');
      c.beginPath();c.moveTo(x-3,z-13);c.lineTo(x+len+4,z-13);
      c.lineTo(x+len+29,z+58);c.lineTo(x+12,z+58);
      c.closePath();c.fillStyle=f;c.fill();
      rect(x-2,z-3,len+4,7,'#02081599');
    }
    if(key==='suburbs')occlude(1460,back+40,168);
    if(key==='overpass'||key==='highway'){
      for(let x=0;x<w;x+=960)occlude(x+687,back+36,194);
      for(let x=68;x<w;x+=480)occlude(x,back+19,24);
    }
    if(key==='quarantine')for(let x=140;x<w;x+=640)occlude(x,back+35,244);
    if(key==='downtown')for(let x=40;x<w;x+=320)occlude(x,back+41,47);
    if(key==='docks')for(let x=89;x<w;x+=640)occlude(x,back+48,60);
    if(['industrial','reactor','factory','slaughter'].includes(key)){
      for(let x=75;x<w;x+=480)occlude(x,back+28,270);
    }
    // Surface breaks and abrasion are authored once. No game RNG is consumed.
    if(!train && key!=='docks'){
      for(let j=0;j<19;j++){
        let x=40+random()*(w-210),z=back+random()*(front-back);
        for(let a=0;a<8;a++){
          const dx=4+random()*19,dz=random()*33-16;
          line(x,z+2,dx,dz,2,'#ced4d831');line(x,z,dx,dz,3-a*.25,'#020913b2');
          if(a===3)line(x,z,-11,25,1.7,'#050a16b6');
          x+=dx;z+=dz;
        }
      }
    }
    for(let i=0;i<(train?320:1580);i++){
      const x=random()*w,z=back+random()*(front-back),a=2+random()*13;
      line(x,z,a,(random()-.5)*a*.6,random()*4+.6,i%5?'#050d1940':'#b4d7e438');
    }
    for(let j=0;j<(train?6:23);j++){
      const x=random()*w,z=back+random()*(front-back);
      blot(x,z,25+random()*119,12+random()*33,'#040c1b42');
      line(x-10,z,random()*49+8,0,2,'#a5cfdd38');
    }
    const shade=c.createLinearGradient(0,back,0,front);
    shade.addColorStop(0,'#000617b5');shade.addColorStop(.24,'#07153325');
    shade.addColorStop(.56,'#09192c23');shade.addColorStop(.85,'#02061953');shade.addColorStop(1,'#030819e5');
    rect(0,back,w,front-back,shade);
    if(!train){
      c.translate(0,front);
      global.RoadSill.paint(c,key,w,mat,random);
    }
    return {key,canvas,w,back,front,mat,bg};
  }
  global.RoadSurface={make};
})(window);
