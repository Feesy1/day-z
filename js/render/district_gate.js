// The checkpoint sits on the seam between two projected roads. Build it
// from the arriving neighbourhood's materials on BOTH sides of the
// handoff, even when the previous camera is reconstructed after a reload.
(function(global){
  'use strict';
  const H=global.Hardware,D=global.District,S=global.SetPiece;
  const {fixture:f,skin,armor,rivet,scars,edge,chevron,lens,ink,black,
    metal,gun,red,brass}=H;
  const {path,line,oval,glow,seed}=D;
  const {block,grad}=S;
  const {min,max,sin,cos}=Math;
  const bone='#ede2c2';
  const quiet=global.matchMedia?.('(prefers-reduced-motion: reduce)');
  // Timber, masonry, rail steel, pressure doors, salvage yards and
  // military checkpoints use the same numbering and their own supports.
  const quay={kind:'quay',paint:['#95623f','#67433b','#282735'],trim:'#efbf74',panel:'#37353a'};
  const stone={kind:'stone',paint:['#737381','#505267','#262a3d'],trim:'#d8ba83',panel:'#333746'};
  const rail={kind:'rail',paint:['#918c83','#615458','#262c3d'],trim:'#f9b251',panel:'#16293b'};
  const lab={kind:'lab',paint:['#809699','#3a5964','#212b38'],trim:'#79ead1',panel:'#102834'};
  const ice={...lab,trim:'#94d7ef',panel:'#182b3c',cold:true};
  const mill={kind:'mill',paint:['#a1644c','#673d39','#352635'],trim:'#f79245',panel:'#44252c'};
  const army={kind:'army',paint:['#838573','#52564c','#292e38'],trim:'#ffd05e',panel:'#28312f'};
  const road={kind:'rail',paint:gun,trim:'#d89f65',panel:'#222d3e'};
  const green='#64eec1';
  const sites={suburbs:quay,docks:quay,downtown:stone,highway:army,overpass:road,industrial:lab,
    subway:rail,slaughter:ice,factory:mill,quarantine:army,reactor:mill};
  function site(e,post){
    const type=global.Itinerary.mission(post.id)?.biome||e.biomeKey;
    // The arch belongs to the entry being named. Nothing depends on the
    // outbound boss or on which side currently owns the player.
    return sites[type]||road;
  }
  function jamb(c,w,h,s){
    const kind=s.kind,r=seed(9102);
    const gradX=grad(c,1,0,w-2,0,...s.paint);
    block(c,2,0,w-4,h,gradX,ink,2.1);
    if(kind==='quay'){
      for(const x of [6,25,48]){
        const brown=x===25?'#50302b':'#60433a';
        block(c,x,0,20,h,grad(c,x,0,x+20,0,'#a16a43',brown,'#392734'),ink,1.4);
        for(let i=0;i<36;i++){
          const a=x+3+r()*15,y=r()*h;
          const tone=i%4?'#261c2d7a':'#e0986261';
          line(c,a,y,a+sin(i*7)*1.5,y+6+r()*43,tone,r()*1.7+.3);
        }
      }
      for(const x of [8,47,51])line(c,x,0,x,h,'#c2875b',.9);
      for(const y of [6,86]){
        armor(c,1,y,w-2,18,gun);
        for(const x of [9,35,59])rivet(c,x,y+9,3.4,'#a87b61');
      }
      path(c,[26,28,30,61,28,66,33,81,27,73,25,46],'#281a24');
      for(let j=0;j<4;j++)edge(c,8,121+4*j,w-4,106+4*j,'#826046',3.3);
    }else if(kind==='stone'){
      for(let i=0;i<5;i++){
        const y=30*i;
        const split=i%2?46:17;
        for(const [x,span] of [[4,split],[split+4,w-8-split]]){
          const k=r()<.5?'#545365':'#494e61';
          block(c,x,y,span,29,grad(c,x,y,x+12,y+30,'#69697a',k,'#2d3349'),ink,1.46);
          path(c,[x+1,y+1,x+span-1,y+1,x+span-5,y+4,x+2,y+5],'#d2c8a05c');
          block(c,x+2,y+4,2,22,'#1c29406e');
          const a=x+span*.43;
          if(i%2)path(c,[a,y,a+6,y+3,a-2,y+13,a+2,y+4,a-2,y+2],'#262737');
          for(let j=0;j<3;j++){
            const l=x+r()*(span-6);
            block(c,l,y+22+r()*4,7,3,'#212b3f75');
          }
        }
      }
      armor(c,1,1,w-2,8,metal);
      line(c,19,19,28,97,'#323f38',2);
      for(let i=0;i<24;i++){
        const y=22+r()*72,x=25+i%2*4-7+r()*8;
        path(c,[x,y,x+3,y-4,x+6,y+1,x,y+6],i%2?'#606143':'#444b37');
      }
    }else if(kind==='lab'||kind==='mill'){
      const clean=kind==='lab';
      const pipe=clean?metal:red;
      for(const x of [6,41]){
        block(c,x,0,20,h,grad(c,x,0,x+21,0,...pipe),ink,1.75);
        line(c,x+4,0,x+4,h,'#eed0ac73',1.45);
        for(let j=0;j<2;j++){
          armor(c,x-2,27+j*75,24,13,gun);
          rivet(c,x+4,34+j*75);rivet(c,x+16,34+j*75);
        }
      }
      block(c,26,0,15,h,'#11192a');
      block(c,32,0,2,h,s.trim);
      for(let j=0;j<7;j++){
        const y=11+20*j;
        block(c,29,y,9,13,'#273241');
        line(c,29,y+2,37,y+2,'#84868d',1);
      }
      armor(c,1,68,w-2,16,gun);
      for(const a of [9,58])rivet(c,a,76,3.3);
      chevron(c,18,73,32,6,s.trim,8);
    }else{
      block(c,9,0,w-18,h,'#1d283c');
      for(let j=0;j<2;j++){
        const x=j*44+3;
        block(c,x,0,14,h,grad(c,x,0,x+12,0,...s.paint),ink,1.8);
        block(c,x+3,0,2,h,'#f1e7c44d');
        const y=j*75;
        const u=j?14:56;
        edge(c,68-u,y+2,u,y+67,s.paint[1],11);
        armor(c,1,y,w-2,15,s.paint);
        for(const a of [9,57])rivet(c,a,y+7,2.6);
      }
      if(kind==='army'){
        for(const j of [16,49]){
          line(c,j,25,j,144,ink,2.7);
          for(let y=24;y<146;y+=16)line(c,j-2,y,j+3,y+3,'#999a84',1.5);
        }
      }
    }
    scars(c,4,0,w-8,h,142,2017);
  }

  function plaque(c,w,h,s){
    const {paint,trim,kind}=s;
    const enamel=s.panel;
    armor(c,3,3,w-6,h-6,paint,2.5);
    block(c,8,7,w-16,h-14,grad(c,9,7,w-5,h-10,enamel,'#131d29',enamel),ink,2);
    block(c,11,10,w-22,h-20,null,kind==='stone'?'#d8bb82':'#baccca91',1);
    block(c,13,12,w-26,3,'#080e2182');
    for(const a of [5,w-6]){
      for(const j of [7,h-8])rivet(c,a,j,2.1);
    }
    const l=17;
    if(kind==='lab'){
      block(c,l,15,37,29,trim,black,1.3);
      line(c,l,16,l+36,16,bone,1.6);
    }else if(kind==='rail'||kind==='army'){
      oval(c,l+19,29,20.2,19.5,ink);
      oval(c,l+19,29,18,17.4,trim);
    }else{
      path(c,[l+2,14,l+35,14,l+39,19,l+39,40,l+35,44,l+2,44,l-2,40,l-2,18],
        grad(c,l,14,l+9,43,bone,trim),ink,1.44);
      if(kind==='quay'){
        for(const j of [14,41])block(c,62,j,167,.81,'#856247');
      }
    }
    block(c,63,14,1.3,30,'#9681679e');
    path(c,[237,20,244,20,254,29,244,39,237,39,246,29],trim);
    for(const x of [14,w-19])for(const y of [14,h-16])block(c,x,y,3,1.35,'#d7c78c66');
    scars(c,5,4,w-9,9,27);
    scars(c,6,h-9,w-12,5,46);
    scars(c,59,15,163,25,28);
  }

  function bracket(c,w,h,s){
    c.translate(0,h-10);
    const kind=s.kind;
    if(kind==='stone'){
      c.beginPath();c.moveTo(20,-12);c.lineTo(180,-12);
      c.bezierCurveTo(95,-19,84,-43,73,-75);
      c.quadraticCurveTo(68,-97,41,-109);
      c.lineTo(20,-110);c.closePath();
      c.fillStyle='#414558';c.fill();c.strokeStyle=ink;c.lineWidth=3;c.stroke();
      for(let j=0;j<4;j++){
        line(c,35,-86+17*j,60+j*8,-81+19*j,'#141d2a',2.2);
        line(c,35,-84+17*j,58+j*8,-79+19*j,'#b3a982',.84);
      }
      edge(c,75,-61,82,-23,'#785f45',3);
      edge(c,34,-91,34,-16,'#292533',4);
      for(let n=0;n<3;n++)edge(c,89+9*n,-19,89+9*n,-32+n*2,'#191a28',2);
      c.beginPath();c.moveTo(49,-110);c.bezierCurveTo(159,-92,109,-24,169,-15);
      c.lineWidth=4;c.strokeStyle='#121925';c.stroke();c.lineWidth=1.6;c.strokeStyle='#97745b';c.stroke();
    }else if(kind==='lab'){
      path(c,[20,-14,20,-72,55,-72,131,-22,162,-22,162,-10,16,-10],s.paint[1],ink,2.4);
      edge(c,52,-73,130,-22,s.paint[0],5);
      edge(c,45,-54,85,-28,gun[2],11);
      for(let i=0;i<4;i++)edge(c,46+i*10,-46+i*6,42+i*10,-39+i*6,'#57616a',2.2);
      chevron(c,39,-24,45,7,s.trim,12);
      for(const x of [32,111])rivet(c,x,-38+(x-30)*.22,2.8);
    }else if(kind==='mill'){
      for(const x of [37,53]){
        const end=x===37?152:129;
        const h=x===37?59:96;
        const tone=x===37?brass:red;
        c.beginPath();c.moveTo(x,-h-21);c.lineTo(end-35,-h-21);
        c.quadraticCurveTo(end,-h-21,end,-h+16);c.lineTo(end,-7);
        c.strokeStyle=ink;c.lineWidth=17;c.stroke();
        c.strokeStyle=tone[1];c.lineWidth=12;c.stroke();
        c.strokeStyle=tone[0];c.lineWidth=2;c.stroke();
        armor(c,end-10,-49,20,11,metal);
        armor(c,x,-h-31,10,20,gun);
      }
      edge(c,17,-90,105,-15,'#703935',11);
      edge(c,17,-91,105,-16,'#b86f4a',2);
    }else if(kind==='quay'){
      for(let j=0;j<12;j++){
        const x=42+j*10,y=-102+j*7.7;
        oval(c,x,y,8,7.4,black);oval(c,x,y,5.7,4.7,'#493338');
        line(c,x-4,y-4,x+3,y+1,'#b48e66',1.25);
        line(c,x-5,y-1,x+6,y+5,ink,2);
      }
      edge(c,25,-67,96,-10,'#915439',13);
      line(c,25,-72,101,-11,'#cc8450',2);
      edge(c,114,-40,114,-5,'#352932',4);
      armor(c,119,-31,39,13,gun);
      for(let i=0;i<7;i++)line(c,121+5*i,-29,123+5*i,-19,'#9b7959',2.55);
    }else{
      const gold=kind==='army';
      for(let j=0;j<6;j++){
        const x=34+18*j;
        edge(c,x,-13,x,-104+j*14,s.paint[1],5);
        edge(c,x,-96+j*14,x+17,-12,s.paint[1],3);
      }
      edge(c,25,-110,156,-12,gold?'#616957':'#5c5961',14);
      line(c,33,-110,155,-18,'#c7c4a0',2);
      for(let j=0;j<4;j++)rivet(c,46+j*27,-94+20*j,2.3);
      if(gold)chevron(c,50,-23,76,8,'#ccb073',12);
    }
    armor(c,17,-16,160,14,s.paint);
    for(const x of [25,64,123,169])rivet(c,x,-9,2.2);
    scars(c,21,-16,152,13,88);
  }

  function lamp(c,x,y,s,t,strength){
    const warm=s===stone||s===quay;
    c.save();c.translate(x,y);
    if(warm){
      const swing=quiet?.matches?0:sin(t*2.15+x)*.035;
      c.rotate(swing);
      edge(c,0,0,0,17,'#845946',3);
      path(c,[0,8,11,20,11,23,-11,23,-11,20],'#3e2e33',ink,2);
      path(c,[-8,23,8,23,6,40,-5,40],'#ffd078',ink,1.8);
      block(c,-3,25,5,12,'#fff6b8');
      line(c,-7,31,7,31,'#964925',1.5);
      armor(c,-9,38,18,6,red);
      glow(c,0,31,103,127,'#ffb74b',.59*strength);
      glow(c,0,29,39,45,'#ffea94',.43);
    }else{
      armor(c,-11,3,22,44,s.paint);
      block(c,-7,9,14,30,black);
      lens(c,0,18,5,green,strength);
      lens(c,0,31,4.6,'#ff8340',0);
      glow(c,0,21,48,54,green,.37*strength);
    }
    c.restore();
  }

  function panel(c,e,x,y,post,number,signH,t,s){
    const yy=-signH;
    const k=quiet?.matches?.85:.78+.14*cos(t*4.4);
    const old=s===quay||s===stone;
    const id=s.kind+(s.cold?'-ice':s===road?'-road':'');
    f.at(c,e,x,y);
    f.near=(1-44/372.6)/1080;
    f.contact(172,16,0,1);
    // The full height of the divider belongs to the physical joint.
    // Continue its sides to the top edge on a tall viewport.
    f.case(-29,-y-35,58,y+34,8,113,s.paint);
    const side=skin('jamb-'+id,68,150,(ctx,w,h)=>jamb(ctx,w,h,s),1.5);
    for(let i=0;i<y+156;i+=150)f.print(side,-34,-151-i,0,68,151);
    const arm=skin('brace-'+id,184,164,(ctx,w,h)=>bracket(ctx,w,h,s),1.5);
    const outer=184;
    // Utility lines start on the side of the bracket and leave through
    // the top edge. A short wire can otherwise end in the middle of the sky.
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      const bump=quiet?.matches?0:3*sin(t*.71+dir);
      c.beginPath();c.moveTo(169,yy-43);
      c.bezierCurveTo(295,yy+8+bump,334,yy-110,507+dir*94,-y-81);
      c.strokeStyle=black;c.lineWidth=3.1;c.stroke();
      c.strokeStyle='#b594645a';c.lineWidth=.85;c.stroke();
      c.drawImage(arm,0,yy-197,184,164);
      if(!old){
        for(let i=0;i<2;i++)edge(c,58+i*39,yy-50,58+i*39,yy-26,'#716154',5);
      }
      c.restore();
    }
    f.case(-outer+3,yy-48,2*outer-6,9,1,39,gun);
    if(old){
      for(const j of [-83,83])edge(c,j,yy-51,j,yy-28,'#725844',4.5);
    }
    const sign=skin('arch-'+id,274,58,(a,b,d)=>plaque(a,b,d,s));
    const top=yy-38;
    f.case(-132,top+4,264,49,-2,25,s.paint);
    f.print(sign,-137,top,-4,274,58);
    c.textAlign='center';c.font='bold 20px Oswald,"Arial Narrow",sans-serif';
    c.fillStyle=ink;
    c.fillText(String(number).padStart(2,'0'),f.x(-101,-4),f.y(top+36,-4),31);
    c.fillStyle='#fff0d4';
    const name=post.name[global.I18n.getLang()==='ru'?0:1].toUpperCase();
    c.fillText(name,f.x(10,-4),f.y(top+36,-4),157);
    for(const dir of [-1,1]){
      lamp(c,dir*153,yy-39,s,t,k);
      f.case(dir*24-4,-87,8,35,0,6,gun);
      f.panel(dir*24-2,-83,4,26,-1,green);
      glow(c,dir*24,-69,28,47,green,.13*k);
    }
    f.case(-37,-34,74,32,1,67,s.paint);
    armor(c,-37,-34,74,23,s.paint);
    chevron(c,-30,-29,60,8,s.trim,12);
    armor(c,-44,-14,88,16,gun);
    for(const x of [-36,36])rivet(c,x,-6,2.81);
    block(c,-17,-9,34,4,green);glow(c,0,-13,82,27,green,.43);
    if(s.cold){
      for(const x of [-117,-58,-49,78,100,119]){
        const y=top+55;
        path(c,[x-4,y,x+1,y+11+sin(x)*7,x+4,y],'#82aab9','#183346',1);
        line(c,x,y+1,x,y+6,'#d7f0dc',1.1);
      }
    }
  }
  global.DistrictGate={site,panel};
})(window);
