// Orthogonal faces for the supply box and sample case. The painter's
// original view includes a fixed left wall. Recover the front from it once,
// then project the lid, latches and side panels into the actual camera.
(function(global){
  'use strict';
  const {path,oval,line,layer,glow,clamp}=global.District;
  const {max,min,sin,cos,abs,PI}=Math;
  const metal='#111623',plates=new WeakMap();

  function front(img,bio){
    if(img.fieldProp)return img;
    let face=plates.get(img);
    if(face)return face;
    const w=bio?144:180,h=bio?118:179,g=layer(w,h);
    const sx=img.width/(bio?214:239),sy=img.height/(bio?202:205);
    for(let i=0;i<w;i++){
      const u=i/w,x=(bio?68:58)+i;
      const top=bio?82-46*u:26-10*u;
      const bottom=bio?198-39*u:203-12*u;
      g.drawImage(img,x*sx,top*sy,sx*1.6,(bottom-top)*sy,i,0,1.3,h);
    }
    const ramp=g.createLinearGradient(0,0,0,h);
    ramp.addColorStop(0,'#ffd7af1a');ramp.addColorStop(.54,'#26253911');ramp.addColorStop(1,'#0e111f59');
    g.globalCompositeOperation='source-atop';g.fillStyle=ramp;g.fillRect(0,0,w,h);
    plates.set(img,g.canvas);return g.canvas;
  }
  function handle(c,m,h){
    const l=m.point(-12,-h-2,12),r=m.point(12,-h-2,12);
    const a=m.point(-12,-h-10,12),b=m.point(12,-h-10,12);
    c.beginPath();c.moveTo(...l);c.lineTo(...a);c.lineTo(...b);c.lineTo(...r);
    c.strokeStyle=metal;c.lineWidth=6;c.stroke();
    c.strokeStyle='#657980';c.lineWidth=2.2;c.stroke();
    line(c,a[0],a[1]-1,b[0],b[1]-1,'#c7c5ad',1.2);
  }

  function box(c,m,img,bio){
    const w=bio?33:39,h=bio?50:66,d=bio?28:55;
    const x=-w,r=w,y=-h;
    const lid=bio?'#475866':'#bc992a',side=bio?'#243541':'#77571c';
    c.save();c.lineJoin='round';
    m.box(c,x,y,r,0,0,d,lid,side);
    if(m.cy>0)m.strip(c,r,0,x,0,0,d,'#332433');
    c.lineCap='butt';
    if(m.cy<y){
      m.stroke(c,x,y,r,y,d-4,d-4,bio?'#7b8d95':'#ead663',2);
      for(const s of [-1,1]){
        const u=(bio?22:29)*s;
        m.stroke(c,u,y,u,y,1,d,metal,bio?9:13);
        m.stroke(c,u,y,u,y,1,d,bio?'#70828d':'#4c4842',bio?6:9);
        m.stroke(c,u-2,y,u-2,y,1,d,bio?'#9eb1b0':'#847967',1.2);
      }
    }
    for(const s of [-1,1]){
      const u=s*w;
      if((m.cx-u)*s<=0)continue;
      m.stroke(c,u,y+14,u,y+14,0,d,metal,2.4);
      m.stroke(c,u,y+3,u,y+3,0,d,bio?'#75909b':'#b38b27',2.1);
      m.stroke(c,u,-4,u,-4,0,d,metal,2.8);
      if(bio){
        for(let i=0;i<2;i++){
          m.stroke(c,u,y+16+i*13,u,y+24+i*13,1,d-2,'#be8e2c',5);
        }
      }else{
        m.stroke(c,u,-41,u,-41,10,46,metal,9);m.stroke(c,u,-40,u,-40,14,42,'#514c40',2.8);
        m.stroke(c,u,-42,u,-42,14,42,'#9b8e63',1.1);
        m.stroke(c,u,-24,u,-24,8,47,'#422a1b',2.2);
        m.stroke(c,u,y,u,y+15,d-6,d-6,'#3f393b',8);
        m.stroke(c,u,-13,u,-2,d-6,d-6,'#362f33',8);
      }
    }
    c.fillStyle=metal;c.fillRect(x+.7,y+1,w*2-1.4,h-1.2);
    c.drawImage(front(img,bio),-w,y,w*2,h);
    c.strokeStyle='#0c101c';c.lineWidth=1.6;
    c.beginPath();c.moveTo(x,y+3);c.lineTo(x+3,y);c.lineTo(r-3,y);c.lineTo(r,y+3);
    c.lineTo(r,-3);c.lineTo(r-3,0);c.lineTo(x+3,0);c.lineTo(x,-3);c.closePath();c.stroke();
    const flash=global.ArtRemaster,dx=flash?._muzzleX-m.wx;
    const power=flash && max(0,1-abs(dx)/275)*flash._muzzleFloor;
    if(power>.01){
      c.save();c.globalAlpha*=power*.84;
      const a=dx>0?r:x;
      line(c,a,y,a,-5,'#ffb35c',2.5);
      line(c,x,y,r,y,'#ffd373',1.8);
      c.restore();
    }
    if(bio){
      c.lineCap='round';
      handle(c,m,h);
      const age=m.t;
      for(let j=0;j<3;j++){
        const x=-13.5+13*j;
        glow(c,x,-24,22,32,'#60ff64',.21+.095*sin(age*4-j));
      }
    }
    c.restore();
  }

  // Keep the latches and the three sample vials facing the same way when
  // a case leaves the ground, changes hands, or swings below the winch.
  function suspended(c,img,wx,offsetY,width,height,facing=1){
    const s=width/66;
    if(!img?.width||s<=.012||height<=1)return;
    const m=global.VanFrame.forProp(global.GameEngine,wx,s,0,0,
      max(-316,offsetY+height*.5),facing);
    c.save();
    c.translate(0,height*.5);
    c.scale(s,height/50);
    box(c,m,img,true);
    c.restore();
  }

  function sample(c,p,img,t){
    const e=global.GameEngine;
    const m=global.VanFrame.forProp(e,p.x,1,0,0,p.y-e.groundY);
    const k=sin(t*5.2+(p.pulsePhase||0));
    const soft=global.GameRenderer._getSoftShadowSprite();
    c.save();c.lineJoin='round';
    c.drawImage(soft,-57,-11,114,21);
    c.drawImage(soft,-39,-4.5,78,10);
    // The sample stands on the street. Its scanner moves up, not the box.
    const beam=c.createLinearGradient(0,-147,0,0);
    beam.addColorStop(0,'#84ffe400');beam.addColorStop(.62,'#57fc8e29');beam.addColorStop(1,'#4ef6966a');
    path(c,[-33,-7,-13,-153,13,-153,33,-7],beam);
    glow(c,0,-29,135,133,'#25e879',.22+.07*k);
    if(!global.VfxSystem.reduced){
      for(let j=0;j<5;j++){
        const u=(t*.61+.37*j)%1;
        const x=sin(5*j+u)*(32-u*15);
        c.globalAlpha=1-u;c.fillStyle='#abffb6';c.fillRect(x,-31-96*u,1.9,6.6);
      }
      c.globalAlpha=1;
    }
    box(c,m,img,true);
    c.translate(0,-76+k*3);
    c.beginPath();c.moveTo(-9,-5);c.lineTo(0,1);c.lineTo(9,-5);
    c.lineCap='round';c.lineWidth=7;c.strokeStyle='#05211f';c.stroke();
    c.lineWidth=3.6;c.strokeStyle='#99ffd2';c.stroke();
    c.restore();
  }
  function canopy(c,img,t,age){
    if(!img?.width)return;
    const fold=clamp(age/.56);
    if(fold>=1)return;
    const swing=sin(t*3.35);
    const slide=fold*fold;
    const x=10*swing+slide*95,y=-152+121*slide;
    const bend=4+33*fold,bank=-.07*swing+.68*fold;
    const sx=1-.48*slide,sy=1-.81*slide;
    c.save();
    c.globalAlpha*=1-clamp((fold-.42)/.57);
    for(const s of [-1,1]){
      for(let i=0;i<3;i++){
        const ax=(59-i*20)*s*sx,ay=(-20+i*4)*sy;
        c.beginPath();c.moveTo(x+ax*cos(bank)-ay*sin(bank),y+ay*cos(bank)+ax*sin(bank));
        c.quadraticCurveTo(x+(56-i*17)*s-bend,(y-69)*.5+bend,25*s,-65);
        c.strokeStyle='#171822';c.lineWidth=2.8;c.stroke();
        c.strokeStyle='#cab495';c.lineWidth=1.06;c.stroke();
      }
    }
    // Clip the opaque white triangles that used to join the suspension lines.
    c.translate(x,y);c.rotate(bank);c.scale(sx,sy);
    c.beginPath();c.moveTo(-70,-92);c.lineTo(70,-92);c.lineTo(70,-15);
    c.quadraticCurveTo(58,-6,46,-9);c.quadraticCurveTo(37,1,22,-4);
    c.quadraticCurveTo(0,4,-22,-4);c.quadraticCurveTo(-34,1,-47,-9);
    c.quadraticCurveTo(-57,-6,-70,-15);c.closePath();c.clip();
    c.drawImage(img,-68,-78,136,161);
    c.globalCompositeOperation='source-atop';c.fillStyle='#0c102331';c.fillRect(-68,-62,136,69);
    c.restore();
  }
  function supply(c,obj,img,chute,t){
    const air=obj.airY||0;
    const e=global.GameEngine;
    const m=global.VanFrame.forProp(e,obj.x,1,0,-air,obj.y-e.groundY);
    const y=obj.y+air, age=obj.landed?t-(obj.landedAt??-5):0;
    const special=obj.isOverdrive||obj.isTacticalSupply;
    c.save();c.translate(obj.x,y);c.lineJoin='round';c.lineCap='round';
    const sway=obj.landed?0:sin(t*4.5)*.11;
    c.rotate(sway);
    if(age<.56)canopy(c,chute,t,age);
    if(img?.width){
      if(obj.landed)glow(c,0,-31,163,151,special?'#80efff':'#ffc526',.33+.13*sin(t*7));
      box(c,m,img,false);
      if(special){
        line(c,-24,-53,24,-53,metal,6);
        for(let i=0;i<3;i++)line(c,-19+i*14,-53,-10+i*14,-53,'#79f8ff',2.7);
      }
    }
    if(obj.landed&&age>.19){
      const k=clamp((age-.19)/.27),dy=-102+sin(t*6.5)*3;
      c.globalAlpha*=k;
      path(c,[-9,dy,9,dy,0,dy+10],special?'#89ffff':'#8cff82','#111322',2.5);
    }
    c.restore();
  }
  global.Cargo={supply,sample,front,suspended};
})(window);
