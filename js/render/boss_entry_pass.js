// Practical entrances for the roaming fights. Collision and the opening
// animation share the same world location, even when Alex turns around.
(function(global){
  'use strict';
  const D=global.District,{line,path,oval,glow,clamp}=D;
  const ink='#0e121f',rust='#87583a',metal='#536370';
  const char='#182032',white='#eaf3f7',brass='#ffb348',danger='#fa5c36';
  function rect(c,x,y,w,h,col){
    c.fillStyle=col;c.fillRect(x,y,w,h);
  }
  function box(c,x,y,w,h,col,lw=2){
    rect(c,x,y,w,h,col);
    c.strokeStyle=ink;c.lineWidth=lw;c.strokeRect(x,y,w,h);
  }
  function knob(c,x,y,r=3){
    oval(c,x,y,r+1.5,r+1.5,ink);oval(c,x,y-1,r,r,'#88959b');
    line(c,x-r+.5,y+.5,x+r-.5,y-1,'#324355',1.4);
  }
  function stripes(c,x,y,w,h){
    rect(c,x,y,w,h,ink);
    for(let i=0;i<w-23;i+=24)path(c,[x+i,y+h,x+i+11,y,x+i+22,y,x+i+11,y+h],brass);
  }
  function tube(c,a,t,h,open){
    const glass=a.day===24?'#51ecd4':'#ff9b43';
    const fade=1-open;
    for(const dir of [-1,1]){
      const x=dir*123;
      c.beginPath();c.moveTo(x,-h+6);c.bezierCurveTo(x*1.52,-h-21,x*1.13,-h-123,x*2,-h-129);
      c.lineWidth=20;c.strokeStyle=ink;c.stroke();c.lineWidth=11;c.strokeStyle='#36404d';c.stroke();
      box(c,x-13,-h+12,26,h-55,'#252d39');
      box(c,x-7,-h+27,15,h-90,'#475865');
      rect(c,x-5,-h+34,4,h-103,'#92a2a4');
      for(let j=0;j<4;j++)box(c,x-16,-h+47+j*53,32,12,char);
    }
    const g=c.createLinearGradient(-113,0,113,0);
    for(const [p,col] of [[0,'#080d17'],[.125,'#243238'],[.33,'#193134'],[.54,'#0e2429'],[.87,'#283b43'],[1,'#111a25']])g.addColorStop(p,col);
    rect(c,-109,-h,218,h-31,g);
    glow(c,0,-h*.5,162,h*.72,glass,.17);
    if(fade>0){
      c.save();c.globalAlpha=fade;
      const gr=c.createLinearGradient(0,-h,0,0);
      gr.addColorStop(0,glass+'b5');gr.addColorStop(.4,glass+'48');gr.addColorStop(1,glass+'a7');
      rect(c,-105,-h+7,210,h-26,gr);
      // A hunched silhouette and submerged hoses, distorted by the glass.
      c.save();c.translate(-8,-h*.61+Math.sin(t*2)*4);
      path(c,[-86,124,-89,0,-73,-36,-29,-52,-2,-51,45,-37,72,-9,80,21,79,123,48,147,-35,137],'#0a1422c7');
      oval(c,-36,-39,31,37,'#0e1821');
      for(let k=0;k<4;k++){
        c.beginPath();c.moveTo(-44,-28);c.bezierCurveTo(-43,43,-55+k*11,59,-91,70+k*13);
        c.strokeStyle='#102236';c.lineWidth=7;c.stroke();
        c.strokeStyle='#47767b';c.lineWidth=2;c.stroke();
      }
      glow(c,-57,-40,26,13,danger,a.warn==null?.24:.95);
      rect(c,-64,-41,13,3,a.warn==null?glass:'#ffe756');
      c.restore();
      for(let i=0;i<31;i++){
        const y=-24-((t*(16+i%5*7)+i*147.74)%(h-49)),x=Math.sin(38*i)*91+Math.sin(t*3+i)*3;
        oval(c,x,y,i%4+1,i%4+1,'#edfaff59');
      }
      rect(c,-95,-h+12,7,h-53,'#fffce661');rect(c,-82,-h+8,2,h-48,'#fffffe8f');
      path(c,[-103,-h+77,64,-h+21,103,-h+21,103,-h+42,-103,-h+108],'#ffffff24');
      if(a.warn!=null){
        const k=clamp((t-a.warn)*1.24);
        for(let i=0;i<9;i++){
          const x=Math.cos(i*.683)*77*k,y=Math.sin(i*.683)*104*k;
          const cx=-11+x*.64+i%5,cy=-h*.53+y*.54;
          line(c,-21,-h*.53,cx,cy,white,1.3);
          line(c,cx,cy,x-17,y-h*.53,white,.96);
          line(c,cx,cy,cx+22,cy-i*3,'#e1faff91',.87);
        }
      }
      c.restore();
    }
    for(const y of [-h,-34]){
      oval(c,0,y,151,18,ink);
      oval(c,0,y-3,148,15,metal);
      box(c,-149,y,298,23,'#263340',2.5);
      rect(c,-149,y+2,292,5,'#62717a');
      for(let i=-6;i<=6;i++){
        rect(c,i*21-5,y+11,11,6,i%2?glass:ink);
        if(i%2)glow(c,i*21,y+15,29,25,glass,.32);
      }
    }
    glow(c,0,-35,174,38,glass,.49);
    if(open>0)for(let i=0;i<6;i++){
      const x=(i%2?-1:1)*(83-i*5);
      path(c,[x,-37,x+11,-69+i*4,x+21,-37],glass+'6a','#acced2');
    }
  }
  function shutter(c,dock,h,u,color){
    const top=-h+29;
    const foot=-8-u*(h-35);
    if(foot>top){
      c.save();c.beginPath();c.rect(-106,top,212,-top);c.clip();
      for(let y=foot-32;y>=top-34;y-=30){
        box(c,-107,y,214,31,color);
        rect(c,-105,y+3,210,4,dock?'#b97d40':'#778895');
        rect(c,-101,y+21,202,5,'#131d2b88');
        for(let x=-90;x<=90;x+=60)knob(c,x,y+14,2);
      }
      box(c,-106,foot-41,212,41,'#253142');
      stripes(c,-105,foot-25,210,14);
      c.restore();
    }
    return foot;
  }
  function security(c,e,a,h,u){
    const dock=a.day===21;
    const m=global.VanFrame.forProp(e,a.x,1,0,10);
    const color=dock?rust:a.day===12?'#42545f':'#515564';
    box(c,-109,-h+14,218,h-13,'#0d1621');
    glow(c,0,-58,159,212,danger,.18);
    for(let i=0;i<6;i++){
      const d=(i-2.5)*35;
      box(c,d-3,-h+24,6,h-27,'#273543');
    }
    for(const left of [-1,1]){
      const x=left*127;
      m.box(c,x-19,-h+5,x+19,-14,-9,42,metal,char);
      box(c,x-19,-h+5,38,h-15,color,3);
      rect(c,x-15,-h+9,5,h-25,'#84909b');
      for(let i=0;i<4;i++){
        box(c,x-21,-h+38+i*63,42,26,char);
        knob(c,x-12,-h+49+i*63);knob(c,x+10,-h+49+i*63);
      }
      stripes(c,x-19,-53,38,32);
      m.box(c,x-28,-17,x+28,2,0,61,metal,char);
      box(c,x-28,-17,56,19,char);
    }
    const foot=shutter(c,dock,h,u,color);
    m.box(c,-163,-h-16,163,-h+35,0,69,metal,char);
    box(c,-163,-h-16,326,51,char,3);
    rect(c,-158,-h-13,316,5,'#879199');
    for(const side of [-1,1]){
      const x=side*122;
      box(c,x-29,-h-2,58,25,ink);
      rect(c,x-23,-h+2,46,16,a.hit?'#304349':'#962821');
      if(!a.hit){
        const f=a.warn!=null?.62+.36*Math.sin(e.time*15):.28;
        rect(c,x-21,-h+4,42,5,'#ffb666');glow(c,x,-h+8,90,66,danger,f);
      }
    }
    c.font='900 22px Oswald, sans-serif';c.textAlign='center';c.fillStyle='#ced6d8';
    c.fillText((dock?'D':'Z')+' – '+a.num,0,-h+18,158);
    if(a.trigger!=null&&u<1)glow(c,0,foot+2,175,48,'#ff6832',.47);
  }
  function cables(c,a,t,h,open){
    const hook=a.kind==='hook',warn=a.warn!=null&&a.hit==null;
    const stall=open*.67*h;
    for(const dir of [-1,1]){
      const x=dir*(hook?82:119);
      const pivot=-h-73;
      c.save();c.translate(x,pivot);
      c.rotate((.024+.11*open)*Math.sin(t*2.7+dir*.8));
      const len=h+3-stall+dir*27;
      if(hook){
        for(let i=8;i<len;i+=15){
          c.beginPath();c.ellipse(0,i,i%2?7:4,11,0,0,Math.PI*2);
          c.lineWidth=6;c.strokeStyle=ink;c.stroke();c.lineWidth=2;c.strokeStyle='#7b7f85';c.stroke();
        }
        box(c,-10,len-5,20,19,metal);knob(c,0,len+4);
        c.beginPath();c.moveTo(0,len+14);c.bezierCurveTo(26,len+22,17,len+63,-14,len+48);
        c.lineTo(-23,len+24);c.quadraticCurveTo(-3,len+49,3,len+35);
        c.quadraticCurveTo(9,len+27,-4,len+17);c.closePath();
        c.fillStyle='#98a6a8';c.fill();c.strokeStyle=ink;c.lineWidth=3.4;c.stroke();
        line(c,-16,len+36,-11,len+45,'#9b3432',5);
      }else{
        line(c,0,-410,0,len+4,ink,8);
        line(c,-1,-380,-1,len,'#636d74',3);
        box(c,-14,len-13,28,44,metal);
        stripes(c,-11,len-7,22,22);
        knob(c,-2,len+23);
      }
      c.restore();
    }
    if(warn){
      glow(c,0,-3,172,45,danger,.32+.18*Math.sin(t*11));
      global.CombatSignals.ground(c,0,2,127,clamp((t-a.warn)*.43),t,danger);
    }
  }
  function vent(c,t,h,a){
    for(let i=0;i<2;i++){
      const x=i?65:-42;
      box(c,x,-h-70,62,h+68,metal,4);
      rect(c,x+3,-h-68,7,h+55,'#99a5a3');
      rect(c,x+46,-h-68,12,h+57,'#263544');
      for(let j=0;j<5;j++){
        const y=-52-j*76;
        box(c,x-5,y,72,17,rust,2);
        for(let k=0;k<4;k++)knob(c,x+5+16*k,y+8);
      }
    }
    c.save();c.translate(-12,-134);c.rotate(Math.min(1,Math.max(0,t-(a.warn??t))*.56)*8);
    for(let i=0;i<6;i++){
      c.rotate(Math.PI/3);
      rect(c,-5,-49,10,49,ink);rect(c,-3,-47,6,47,'#cb4639');
    }
    c.beginPath();c.arc(0,0,47,0,Math.PI*2);c.strokeStyle=ink;c.lineWidth=15;c.stroke();
    c.strokeStyle='#d05136';c.lineWidth=9;c.stroke();oval(c,0,0,11,11,rust);knob(c,0,0,5);
    c.restore();
    const on=a.warn!=null&&a.hit==null;
    if(on)for(let i=0;i<8;i++){
      const u=(t*1.6+i*.125)%1;
      D.mist(c,-42-u*138,-137-u*84,26+83*u,20+56*u,.74*(1-u));
    }
  }
  function chrysalis(c,a,h,t,u){
    const lit=a.warn!=null;
    c.save();c.scale(1,h/309);
    for(let i=0;i<7;i++){
      const p=1-i/8;
      c.beginPath();c.moveTo(-2,-134);
      c.quadraticCurveTo(88-i*19,-24,233-p*511,-21+i*4);
      c.strokeStyle=ink;c.lineWidth=16;c.stroke();
      c.strokeStyle='#613948';c.lineWidth=8;c.stroke();
    }
    c.scale(1+.02*Math.sin(t*5)+u*.3,(1-.9*u)*(.959+.044*Math.sin(t*4)));
    const img=global.GameRenderer.images.prop_cocoon;
    if(img?.width){
      const size=304,w=size*img.width/img.height;
      global.PropLight.paint(c,img,-w*.5,-size+7,w,size,a.x);
      const pulse=lit?.55+.38*Math.sin(t*16):.19+.13*Math.sin(t*4);
      for(const [x,y,r] of [[-31,-238,27],[26,-118,20],[-66,-174,18]]){
        glow(c,x,y,r*3.1,r*3.6,'#fd9429',pulse);
      }
      c.restore();return;
    }
    path(c,[-114,-19,-83,-142,-55,-204,-11,-275,37,-247,74,-193,120,-58,101,-22,35,-7,-43,-6],'#471e36',ink,5);
    for(let i=0;i<9;i++){
      const x=(i%2?1:-1)*10*i,y=-229+i*20,r=35+i*.86;
      oval(c,x,y,r+3,r*1.43,ink);oval(c,x,y,r,r*1.34,'#734349');
      oval(c,x-7,y-14,r*.57,r*.67,'#bd6557');
      oval(c,x-12,y-17,6,12,'#ffa17b');
    }
    const tone=lit?'#ddff58':'#78c56a';
    for(let i=0;i<5;i++){
      const y=-205+i*39,x=Math.sin(i*42)*25;
      oval(c,x,y,18,24,ink);oval(c,x,y,14,20,tone);
      glow(c,x,y,72,84,tone,lit?.57:.19);
    }
    c.restore();
  }
  function draw(c,e,a=e.journey.approach){
    if(a.x<e.cameraX-379||a.x>e.cameraX+e.viewWidth+389)return;
    const t=e.time;
    const h=Math.round(Math.min(397,Math.max(255,e.groundY-92)));
    const u=a.trigger==null?0:clamp((t-a.trigger)/.57);
    const open=u*u*(3-2*u);
    c.save();c.translate(a.x,e.groundY-6);c.lineJoin='round';
    c.drawImage(global.GameRenderer._getSoftShadowSprite(),-205,-23,410,58);
    if(a.kind==='gate')security(c,e,a,h,open);
    else if(a.kind==='tube')tube(c,a,t,h,open);
    else if(a.kind==='steam')vent(c,t,h,a);
    else if(a.kind==='hive')chrysalis(c,a,h,t,open);
    else cables(c,a,t,h,open);
    c.restore();
  }
  function front(c,e){
    const a=e.journey.approach;
    if(a.release==null)return;
    if(a.kind==='gate'){
      const u=clamp((e.time-a.trigger)/.57);
      if(u>=1)return;
      const h=Math.round(Math.min(397,Math.max(255,e.groundY-92)));
      const dock=a.day===21,color=dock?rust:a.day===12?'#42545f':'#515564';
      c.save();c.translate(a.x,e.groundY-6);c.lineJoin='round';
      const foot=shutter(c,dock,h,u*u*(3-2*u),color);
      glow(c,0,foot+2,170,41,'#ed743d',.25);
      c.restore();
      return;
    }
    if(e.time-a.release>1.41||!a.fragments.length)return;
    const t=e.time-a.release;
    const glass=a.kind==='tube',bio=a.kind==='hive';
    c.save();c.translate(a.x,e.groundY);
    c.globalAlpha=clamp((1.41-t)*2.6);
    for(const f of a.fragments){
      const x=f.x+f.vx*t,y=Math.min(1,-f.h-f.vz*t+610*t*t);
      c.save();c.translate(x,y);c.rotate(y<0?f.angle+f.spin*t:.05);
      const r=f.r;
      if(glass)path(c,[-r,-r,r*1.6,0,r*.3,r*1.56],'#88dcff9d','#c2ecff',1.25);
      else if(bio)oval(c,0,0,r,r*.75,'#833c47');
      else box(c,-r,-r*.5,r*1.77,r,metal,1.3);
      c.restore();
    }
    c.restore();
  }
  global.BossEntryPass={draw,front};
})(window);