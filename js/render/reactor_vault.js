// Reactor vault. The chamber shares the projection and clock of the
// street. Reuse the live suit's painted parts while its owner is still
// submerged. Only the current actor is visible after the breach.
(function(global){
  'use strict';
  const H=global.Hardware,D=global.District,S=global.SetPiece;
  const {fixture:f,skin,armor,rivet,scars,chevron,lens,ink,black,metal,gun}=H;
  const {path,line,oval,glow,seed,clamp}=D;
  const {block,grad}=S;
  const {min,max,sin,cos,abs,PI}=Math;
  const bronze={id:'ember',light:'#ff9954',dark:'#6c2724',cool:'#d97745',
    red:'#ff543a',case:['#998377','#65504e','#292734']};
  const steel={id:'ice',light:'#6bebdf',dark:'#1f4a54',cool:'#408e9e',
    red:'#8ce8ff',case:['#8e9da8','#586470','#202d42']};
  const white='#f6f1db',cord='#2e3444';
  const reduced=global.matchMedia?.('(prefers-reduced-motion: reduce)');

  function hose(c,x,y,u,v,j,k,a,b,r,mid,edge){
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(u,v,j,k,a,b);
    c.strokeStyle=black;c.lineWidth=r+3.4;c.stroke();
    c.strokeStyle=mid;c.lineWidth=r;c.stroke();
    c.save();c.translate(-r*.21,-r*.25);
    c.strokeStyle=edge;c.lineWidth=max(.7,r*.13);c.stroke();c.restore();
  }

  // The ribbed rear plate stays behind the figure, including when a
  // window looks into the chamber from the opposite side.
  function well(c,w,h,s){
    const glowCol=s.cool;
    block(c,0,0,w,h,grad(c,0,0,w,0,'#090e19','#1f2938','#121928','#070f21','#101924','#28333b','#101122'));
    for(let i=0;i<6;i++){
      const y=18+i*54;
      block(c,0,y,w,37,'#1b24318c',black,1.56);
      line(c,0,y+1,w,y+1,'#c7ccb734',1.4);
      line(c,0,y+32,w,y+32,'#7c8e8d68',.72);
    }
    block(c,94,0,74,h,'#101722',ink,3.8);
    for(let i=0;i<10;i++){
      const x=103+5.88*i;
      block(c,x,0,4,h,grad(c,x,0,x+4,0,'#33313a','#473d3a','#0d141e'));
    }
    for(const dir of [-1,1]){
      c.save();c.translate(w/2,0);c.scale(dir,1);
      const pipe=grad(c,37,0,59,0,'#191a2b','#586171','#283540','#0c1421');
      block(c,37,0,22,h,pipe,black,2.4);
      line(c,44,0,44,h,glowCol+'53',2);
      for(let j=0;j<5;j++){
        const y=12+j*69;
        armor(c,33,y,32,14,gun);rivet(c,46,y+6.6);
        block(c,37,y+12,21,5,'#0105158d');
      }
      for(let i=0;i<2;i++){
        const y=53+i*171;
        armor(c,73,y,31,86,gun);
        block(c,78,y+7,20,73,black,ink);
        for(let j=0;j<5;j++){
          armor(c,78,y+12+j*13,18,8,gun);
          if((i+j)%3===0)block(c,82,y+21+j*13,14,1.7,glowCol);
        }
      }
      for(let i=0;i<4;i++){
        const y=i*81;
        hose(c,102,y-13,122,y+72,56,y+14,60,y+69,3.5,cord,'#9b8e73');
      }
      c.restore();
    }
    for(const y of [81,241]){
      armor(c,78,y,99,29,gun);
      chevron(c,84,y+7,84,7,s.cool,13);
      for(let i=0;i<4;i++)rivet(c,86+i*27,y+21,1.8);
    }
    const hub=w/2,y=h*.49;
    for(const [r,hue] of [[48,black],[45,'#48555b'],[43,ink],[39,s.case[1]],[36,'#0e111b']])
      oval(c,hub,y,r,r,hue);
    for(let j=0;j<12;j++){
      c.save();c.translate(hub,y);c.rotate(j*PI/6);
      path(c,[12,-13,28,-19,34,-8,16,1],j%3?s.case[1]:'#303846',ink,2);
      line(c,28,-18,33,-8,'#c1d9cc6a',1.33);
      if(j%2)rivet(c,1,-41,2.5);
      c.restore();
    }
    oval(c,hub,y,15,14,ink);
    oval(c,hub,y,13,12,s.dark);
    oval(c,hub,y,10,9,black);
    block(c,0,0,w,h,grad(c,0,0,0,h,'#080d19c4',s.dark+'20','#09122275'));
    scars(c,0,0,w,h,496,713);
  }

  function stile(c,w,h,s){
    block(c,2,2,w-4,h-4,grad(c,3,1,w-3,1,'#171c27',s.case[1],s.case[0],s.case[1],black),ink,3);
    block(c,6,9,4,h-11,'#181f2b',ink,1.25);
    block(c,14,3,2,h-7,'#f9efce6c');
    for(let y=21;y<h-16;y+=62){
      armor(c,1,y,w-2,17,s.case,1.9);
      block(c,4,y+12,w-8,3,black);
      for(const x of [6,w-6])rivet(c,x,y+7,2.4);
      block(c,7,y+24,4,27,s.light+'a6');
    }
    scars(c,1,1,w-2,h-2,72,160);
  }
  function collar(c,w,h,s,top){
    armor(c,3,1,w-6,h-4,s.case,2.4);
    block(c,4,5,w-8,h-12,grad(c,0,0,w,0,'#12151ccc',s.case[1]+'82','#eee9d01a',s.case[1]+'22','#0b1628aa'));
    const y=top?h-13:7;
    line(c,8,y-2,w-8,y-2,black,4.6);
    for(let j=0;j<13;j++){
      const x=28+j*21;
      block(c,x-4,y-4,11,3.4,s.light,black,1);
    }
    for(const dir of [-1,1]){
      c.save();c.translate(w/2,0);c.scale(dir,1);
      armor(c,46,top?5:12,60,14,gun);
      for(let j=0;j<9;j++){
        block(c,51+j*5.9,top?8:15,3.3,8,black);
        block(c,52+j*5.9,top?8:15,1,3,'#696967');
      }
      armor(c,116,1,29,h-4,gun);
      for(let j=0;j<2;j++)rivet(c,130,9+14*j,3);
      c.restore();
    }
    chevron(c,w/2-36,top?5:13,72,11,s===steel?'#639798':'#c3813a',19);
    scars(c,7,3,w-14,h-6,99,39);
  }
  // A sealed blind covers a late suit texture on a cold connection.
  // Leave gameplay timing and the game's save state entirely alone.
  const shuttered=new WeakMap();
  function blind(c,h,s,op){
    const y=-h+22+(h-67)*(1-op);
    c.save();c.beginPath();c.rect(-117,-h+18,234,h-53);c.clip();
    block(c,-118,-h+16,236,h+12+y,black);
    for(let i=0;i<16;i++){
      const high=y-26*i;
      if(high<-h)break;
      armor(c,-118,high-26,236,23,gun);
      block(c,-92,high-23,184,11,'#181d29');
      line(c,-91,high-12,90,high-12,'#bfc9bf59',1.8);
      for(const d of [-1,1])rivet(c,d*104,high-13,2.1);
    }
    armor(c,-120,y-14,240,23,metal);chevron(c,-92,y-10,184,12,s.cool,16);
    for(const dir of [-1,1])lens(c,dir*99,y-4,4.2,s.light,.8);
    c.restore();
  }

  // Let the shoulder, the breathing mask and the floating chain move
  // separately. Retrieve the current maps so a late HD load still applies.
  function specimen(c,a,t,s,h,panic,hit){
    const type=a.day===24?'colossus':'overlord';
    const model=global.ZDPuppet?._templates[type];
    const w=118;
    const k=min(3.92,(h-57)/94)*(1+hit*.17);
    const breath=sin(t*2.7)*1.24;
    const x=8+sin(t*.72)*1.4-hit*11;
    const y=-37-(h-53)*.305+breath*k-hit*14;
    if(!model?.parts.head||!model.parts.torso){
      shuttered.set(a,t);
      blind(c,h,s,hit);
      return;
    }
    const parts=model.parts;
    const part=(name,x,y,r,sx=1,sy=1)=>{
      const p=parts[name],im=p?.frontMat.map.image;
      if(!im)return;
      const [u,v]=model.rig[name].piv;
      c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);
      c.drawImage(im,-p.w*u,-p.h*v,p.w,p.h);c.restore();
    };
    c.save();c.translate(x,y);c.scale(k,k);
    const swivel=panic*.076*sin(t*9.1);
    // Suspended boots and bent knees, before the rig touches the deck.
    for(const dir of [1,-1]){
      const root=dir*6.2,rot=dir===1?.06:.65;
      c.save();c.translate(root,-6);c.rotate(rot);
      part('shin',0,15.7,-rot-.6-breath*.05+dir*.14);
      part('thigh',0,0,0);c.restore();
    }
    const lean=-.19-.018*breath+panic*.07+hit*.18;
    c.rotate(lean);
    part('arm_back_1p',-9,-27,-1.62+swivel+hit*.67);
    part('torso',0,0,0);
    part('head',-5.3,-33.1,-.28+.07*breath+.43*panic+swivel);
    part('arm_weapon_1p',11.1,-27.5,-.84+swivel+hit*.54);
    c.restore();

    const dy=y-35.3*k;
    for(const dir of [1,-1]){
      const ax=x+(dir===1?10:-12)*k;
      hose(c,dir*w,-62,dir*37,-41,dir*(73+7*sin(t*2)),-109,ax,y-4*k,6,cord,'#9b7955');
    }
    // A pressure line enters the muzzle. It pulls clear with the head.
    const tip=x-k*(26-3*panic),py=dy+4.4*k-4*panic;
    hose(c,-110,-h*.58,-54,dy+137,-85,dy+61,tip,py,8,cord,s.cool);
    hose(c,112,-h*.29,88,-h*.54,23,dy+112,tip+6,py+5,4,'#352932','#93654a');
    for(let i=0;i<2;i++){
      const d=i*8;
      line(c,tip-6+d,py+7,tip+3+d,py+3,black,4.2);
      line(c,tip-6+d,py+6,tip+2+d,py+2,'#907966',1.45);
    }
    if(panic>0){
      const eye=x-(20.9-.83*panic)*k,high=dy-k*(8.1+panic*2.1);
      glow(c,eye,high,50,37,s.red,panic*.48);
    }
    if(shuttered.has(a)){
      const op=clamp((t-shuttered.get(a))*4.7+hit);
      if(op<1&&!reduced?.matches)blind(c,h,s,op);
      else shuttered.delete(a);
    }
  }

  function spider(c,h,t,a){
    if(a.warn==null)return;
    const time=reduced?.matches?.57:t-a.warn;
    const r=seed(842),phase=clamp(.19+time*.72);
    const x=-19,y=-h*.46;
    c.save();c.lineJoin='round';
    for(let k=0;k<11;k++){
      const theta=(k+r()*.61)*.573;
      const dx=cos(theta)*phase*(49+76*r()),dy=sin(theta)*phase*(h*.22+64*r());
      let px=x,py=y;
      for(let j=0;j<4;j++){
        const w=r()*12-6,fx=x+dx*(j+1)*.25+w,fy=y+dy*(j+1)*.25+r()*12-6;
        line(c,px,py,fx,fy,'#bbddecbf',1.5-j*.23);
        if(j===0||j===2){
          line(c,fx,fy,fx+dy*.166,fy-dx*.09,'#f1ffff91',.87);
          line(c,px+1,py+.5,fx+1,fy+.5,'#132234be',1);
        }
        px=fx;py=fy;
      }
    }
    c.restore();
  }

  function water(c,a,t,h,s,panic,done){
    const k=max(0,1-done);
    const surface=-h+24+(h-62)*done;
    const y=surface+2*sin(t*2.65);
    const light=s.light;
    c.save();
    if(k>0){
      c.globalAlpha=k;
      block(c,-118,y,236,-y,
        grad(c,0,y,0,-34,light+'47',s.dark+'36',s.dark+'72',light+'66'));
      oval(c,0,y,118,4.3,light+'57');
      oval(c,0,y+1,111,1.9,white+'78');
      glow(c,0,y+16,214,44,light,.47);
      const n=panic>0?47:23;
      for(let j=0;j<n;j++){
        const high=h-57;
        const up=((j*132.4+t*(28+33*panic+j%5*11))%high);
        const x=sin(j*3.67)*99+sin(t*3+j)*4;
        const py=-38-up;
        if(py<y)continue;
        const r=1+(j%8)*.41;
        oval(c,x,py,r,r,light+'4f');
        oval(c,x-r*.28,py-r*.48,r*.44,r*.24,'#edfdfc9c');
      }
    }
    c.restore();
    if(!k)return;
    c.save();c.globalAlpha=k;
    block(c,-116,-h+18,232,h-45,grad(c,-116,0,116,0,
      black+'f0',light+'4b',light+'07','#fbd5cd0a',light+'1a',light+'25',black+'bf'));
    const shift=max(-11,min(10,f.cx*.027));
    block(c,-90+shift,-h+31,7,h-76,'#fff8df55');
    block(c,-81+shift,-h+27,1.4,h-61,'#fffdf77f');
    block(c,88+shift,-h+17,3,h-55,'#fff6e822');
    path(c,[-114,-h+81,72,-h+17,111,-h+19,111,-h+30,-114,-h+118],'#f0fcfe14');
    line(c,-116,-h+131,104,-h+45,'#f3ffff30',3.1);
    spider(c,h,t,a);
    c.restore();
  }

  function draw(c,e,a,h,op){
    const s=a.day===24?steel:bronze;
    const t=e.time;
    const quiet=reduced?.matches;
    const age=a.trigger==null?-1:t-a.trigger;
    const clock=quiet?.71:t;
    const panic=a.warn==null?0:clamp((t-a.warn)*1.5);
    const hit=clamp(age/.36);
    const air=age<.16?0:clamp((age-.16)*1.87);
    const light=s.light;
    f.at(c,e,a.x,e.groundY-6);
    // Bolt the top supply lines to a ring, with enough length for the
    // projection when the camera leans across to the other side.
    for(const dir of [-1,1]){
      const x=dir*106;
      hose(c,x,-h+31,x*1.52,-h-21,x*1.13,-h-128,x*2,-e.groundY-46,14,cord,'#7e8379');
      hose(c,x-14,-h+31,x*.85,-h-17,x*1.15,-h-107,x*1.1,-e.groundY-22,9,'#432f2d',s.cool);
    }
    const rear=skin('well-'+s.id,256,342,(g,w,d)=>well(g,w,d,s),1.5);
    const base=skin('top-'+s.id,310,36,(g,w,d)=>collar(g,w,d,s,true),1.5);
    const foot=skin('foot-'+s.id,310,36,(g,w,d)=>collar(g,w,d,s,false),1.5);
    const pillar=skin('bolt-'+s.id,38,330,(g,w,d)=>stile(g,w,d,s),1.5);
    f.surround(-131,-h+3,262,h-13,16,145,'#26293b','#0e101d','#363a48');
    f.print(rear,-132,-h+2,144,264,h-13);
    f.surround(-120,-h+21,240,h-64,5,142,'#1b2032','#191827','#313a4b');
    for(let i=1;i<=5;i++){
      const z=24*i;
      for(const d of [-1,1])f.bar(d*120,-h+21,z,d*120,-42,z,'#7a85892e',2.76);
      f.bar(-120,-42,z,120,-42,z,'#090e1b',2);
    }
    f.case(-150,-47,300,42,-5,119,gun);
    f.case(-144,-h-5,288,29,-5,109,s.case);
    // Drain runs back to the pump. The reflections follow the same
    // projection as the piston runners and screws on either side.
    const pool=grad(c,0,f.y(-47,112),0,f.y(-47,0),black,'#243146',s.dark,s.cool);
    f.face(-146,-47,146,-47,-4,115,pool,black,1.8);
    for(let i=-6;i<=6;i++){
      const x=i*18;
      f.face(x-5,-47,x+5,-47,23,95,black,'#b1aa8d8a',1.1);
      f.bar(x-4,-47,23,x+4,-47,23,s.light+'84',1.6);
    }
    for(const z of [14,56,104]){
      f.bar(-136,-47,z,136,-47,z,black,3.8);
      f.bar(-136,-47,z-2,136,-47,z-2,'#bbd9e480',1.12);
    }
    c.save();c.beginPath();c.rect(-117,-h+15,234,h-47);c.clip();
    for(const dir of [-1,1]){
      const x=f.x(dir*76,71);
      const n=dir*6*sin(t*4.4)*air;
      const wy=-h+22+h*(.25+.039*dir);
      const sway=quiet?0:sin(t*3+dir)*6+sin(max(0,age-.095)*12)*23*(1-air);
      hose(c,dir*68,-h+10,dir*47,-h+37,dir*107,-h+42,x+sway,wy,5.4,cord,s.case[0]);
      armor(c,x-5+sway,wy-5,9,16,metal);
      if(!quiet&&air>.1){
        const p=(t*1.73+(dir>0?.5:0))%1;
        const rad=1.4+sin(p*3.1);
        oval(c,x+sway+n*p,wy+12+p*p*(-wy-49),rad,rad*2,light+'bb');
      }
    }
    glow(c,0,-h*.55,239,h*.96,light,.094+.11*(1-air));
    if(a.release==null){
      c.save();c.globalAlpha=.89-.22*hit;
      specimen(c,a,clock,s,h,panic,hit);
      c.restore();
    }
    water(c,a,clock,h,s,panic,air);
    if(age>=0){
      const f=clamp(1-abs(age-.36)*3.94);
      glow(c,-26,-h*.5,354,h*1.35,light,f*.84);
      glow(c,-26,-h*.5,189,h*.72,white,f*.39);
    }
    if(air>0){
      for(const d of [-1,1]){
        for(let i=0;i<5;i++){
          const r=(113-i*8)*d;
          const y=-52-(i%3)*7;
          path(c,[r,-35,r+(1-i*2)*d,y,r+d*6,y+5,r+d*10,-39],light+'4f','#bde3edbf',1.17);
          path(c,[r,-h+11,r+d*11,-h+11,r+4,-h+28+17*sin(i*1.3)],light+'71','#daeeed93',1);
        }
      }
      const lift=quiet?.33:clamp(1-max(0,age-.36)*.62);
      D.haze(c,0,-41-lift*17,264,44+72*lift,.09+lift*.36);
    }
    c.restore();
    for(const dir of [-1,1]){
      const x=dir*130;
      f.case(x-16,-h+10,32,h-29,3,68,s.case);
      f.print(pillar,x-19,-h+8,1,38,h-29);
      const above=-h+66;
      const ageGlow=quiet?.8:.66+.34*sin(t*(panic?13:3));
      const led=air>.6?'#f6573c':panic>.2?'#ffcb56':light;
      lens(c,x,above,5.8,led,ageGlow);
      armor(c,x-11,-83,22,32,s.case);rivet(c,x,-62,3.8);
      const turn=op*dir;
      c.save();c.translate(x,-h*.52);c.rotate(turn*1.13);
      armor(c,-14,-13,28,26,gun);chevron(c,-11,-6,22,10,s.cool,10);
      c.restore();
    }
    f.print(foot,-155,-46,-6,310,39);
    f.print(base,-155,-h-5,-6,310,39);
    f.bar(-112,-h+19,-8,112,-h+19,-8,light,2.4);
    glow(c,0,-h+24,265,50,light,.25);
    glow(c,0,-35,260,36,light,.34);
    if(air>0){
      c.save();c.globalAlpha=clamp((air-.03)*1.9);
      const span=163*air;
      const level=-2;
      for(let j=0;j<13;j++){
        const d=cos(j*31.7);
        oval(c,d*span,level+3*sin(j),13+j*3,3+1.6*cos(j*2.7),s.cool+'5e');
        line(c,d*span-10,level+j%4,d*span+9,level+j%4-.6,light+'79',.86);
      }
      for(let i=0;i<11;i++){
        const x=(i%2?1:-1)*air*(73+i*12);
        path(c,[x,-2,x+11,-6-i%3*(i*.84),x+17,-3,x+4,0],light+'82','#cde4e4b7',.96);
      }
      c.restore();
    }
  }
  global.ReactorVault={draw};
})(window);
