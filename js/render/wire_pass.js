// Power span, collector and landing footprint. The steel moves with the
// street; only the coil and hand tether travel with the airborne actor.
(function(global){
  'use strict';
  const ink='#0b1120',brass='#ed9839',hot='#ffe6a2',aqua='#8dfff6',tau=2*Math.PI;
  const {sin,cos,min,max}=Math;
  function line(c,x,y,u,v,col,size){
    c.strokeStyle=col;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  function disc(c,x,y,r,h,col){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fill();
  }
  function box(c,x,y,w,h,col){
    c.fillStyle=col;c.fillRect(x,y,w,h);
  }
  function light(c,x,y,r,h,k,blue){
    const src=global.GameRenderer._getGlowSprite(blue?'40,255,235':'255,143,35');
    c.save();c.globalAlpha*=k;c.globalCompositeOperation='lighter';
    c.drawImage(src,x-r,y-h,r*2,h*2);c.restore();
  }
  function support(c,e,x,side,h){
    const center=e.cameraX+e.viewWidth*.5;
    const foot=center+(x-center)*.944,base=e.groundY-27;
    const y=e.groundY-h;
    // The span is over the lane. Each head cantilevers forward from
    // a bolted mounting in the rear verge.
    c.save();c.translate(foot,base);c.scale(side,1);
    disc(c,0,2,43,6,'#080e2099');
    const t=y-base,offset=(x-foot)*side;
    line(c,0,0,-12,t-22,ink,23);
    line(c,-2,0,-14,t-20,'#364656',14);
    line(c,3,-4,-9,t-20,'#87949a',3);
    line(c,-8,-72,-14,t-14,'#5d6a76',4);
    for(let i=0;i<5;i++){
      const a=i*-18-13;
      line(c,-10,a,7,a-8,ink,14);
      line(c,-9,a,6,a-8,i===4?'#b5462a':'#d09136',8);
    }
    box(c,-18,-17,34,19,ink);box(c,-15,-15,28,12,'#364556');
    box(c,-15,-15,28,3,'#86939a');
    for(const dx of [-10,8])disc(c,dx,-8,2,2,ink);
    box(c,-21,-151,27,42,ink);box(c,-17,-147,19,32,'#973f2a');
    box(c,-15,-146,3,28,brass);
    line(c,-10,-135,-3,-132,hot,2);line(c,-3,-132,-9,-124,hot,2);
    line(c,-12,t+62,offset,t,ink,10);
    line(c,-11,t+61,offset,t,'#6c7377',4);
    const left=min(-22,offset-8),right=max(15,offset+9);
    box(c,left,t-8,right-left,15,ink);
    box(c,left+2,t-6,right-left-5,6,'#7f7061');
    box(c,left+3,t-6,right-left-7,1.8,'#e5bf89');
    for(let i=0;i<3;i++){
      box(c,offset-9,t-14-i*6,18,6,ink);
      box(c,offset-7,t-13-i*6,14,2,'#90ada2');
    }
    disc(c,offset,t,11,11,ink);disc(c,offset,t,8,7,'#87633c');
    disc(c,offset,t,4,4,hot);
    light(c,offset,t,43,33,.52,false);
    c.restore();
  }
  function span(c,e,a){
    const left=max(e.cameraX-65,a.left),right=min(e.cameraX+e.viewWidth+65,a.right);
    if(right<=left)return;
    const from=a.left,to=a.right,y=e.groundY;
    const at=x=>y-global.Wire.height(e,a,x);
    const visible=x=>x>e.cameraX-76&&x<e.cameraX+e.viewWidth+76;
    c.save();c.lineJoin='round';
    const n=Math.ceil((right-left)/75);
    for(let j=0;j<2;j++){
      c.beginPath();
      for(let i=0;i<=n;i++){
        const x=left+(right-left)*i/n;
        const h=j?at(x):a.twin?y-global.Wire.height(e,a.twin,x):at(x)+13+14*sin((x-from)/(to-from)*Math.PI);
        if(!i)c.moveTo(x,h);else c.lineTo(x,h);
      }
      c.strokeStyle=j?'#0c1220':'#0a1422c4';c.lineWidth=j?6:2.5;c.stroke();
      if(j){c.translate(0,-1.3);c.lineWidth=1.5;c.strokeStyle='#ad8865';c.stroke();c.translate(0,1.3);}
    }
    const units=Math.ceil((to-from)/263);
    for(let i=1;i<units;i++){
      const x=from+(to-from)*i/units;if(!visible(x))continue;
      const u=at(x);
      line(c,x,u-2,x,a.twin?y-global.Wire.height(e,a.twin,x):u+13+14*sin(Math.PI*i/units),ink,2.1);
      box(c,x-4,u-5,8,11,ink);box(c,x-2,u-3,4,6,brass);
      if(i%3===0){
        line(c,x,u+6,x+6,u+19,'#384150',2);
        line(c,x+6,u+19,x+4,u+30,ink,2);
      }
    }
    if(visible(from))support(c,e,from,1,y-at(from));
    if(visible(to))support(c,e,to,-1,y-at(to));
    c.restore();
  }
  function mark(c,e,x,r,f,burst,hit){
    const danger=hit?'#ff633a':'#fcb442';
    const q=burst?1-f:1;
    c.save();c.translate(x,e.groundY+1);
    c.globalAlpha*=q;
    light(c,0,-3,r*1.76,51,.55,false);
    disc(c,0,2,r,12,burst?'#ffb552bb':'#811e18ad');
    c.lineWidth=3.5;c.strokeStyle=danger;c.stroke();
    if(!burst){
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        for(let i=0;i<3;i++){
          const u=r-11-i*17;
          line(c,u,-5,u-7,7,'#ffc554cb',7);
        }
        line(c,r+4,-13,r+4,10,ink,6);
        line(c,r+4,-12,r+4,9,hot,2.6);
        c.restore();
      }
      disc(c,0,1,max(2,r*(1-f)),max(1,11*(1-f)),'#ffb737ab');
    }else{
      for(let i=0;i<11;i++){
        const d=(i/10-.5)*2;
        const k=sin(f*Math.PI);
        line(c,d*(26+f*r),-6,d*(39+f*r*1.37),-9-k*(7+i*19%26),hot,2.1);
      }
    }
    c.restore();
  }
  function wheel(c,x,y,spin,alive,side){
    c.save();c.translate(x,y);
    box(c,-16,-7,31,20,ink);box(c,-13,-5,25,15,brass);
    box(c,-12,-4,23,3,hot);box(c,-13,6,25,4,'#853727');
    for(const d of [-1,1]){
      disc(c,d*10,-3,7.8,7.8,ink);
      disc(c,d*10,-3,5.3,5.3,'#565971');
      line(c,d*10,-3,d*10+4*cos(spin),-3+4*sin(spin),'#efc980',2);
    }
    box(c,-6,9,12,10,ink);box(c,-4,10,8,6,alive?aqua:'#e67631');
    light(c,0,14,38,28,.76,alive);
    const count=!side?0:global.VfxSystem.reduced?3:7;
    for(let i=0;i<count;i++){
      const t=((Math.abs(spin)*.17+i*.618)%1);
      const u=t*(21+i*10)*side,v=t*(i%2===0?17:-7)+t*t*18;
      line(c,u*.61,v*.65,u+3*side,v,i%2?hot:aqua,1.7);
    }
    c.restore();
  }
  function back(c,e,a){
    if(a.twin)back(c,e,a.twin);
    if(!a.lower)span(c,e,a);
    for(const h of a.hatch)if(h.x>=e.cameraX-151&&h.x<e.cameraX+e.viewWidth+150)
      global.DefensePass.hatch(c,h,h,e.groundY,e.time);
    const w=a.active?.wire;
    if(w?.locked)mark(c,e,w.land,w.radius,(w.age-w.warn)/(w.ride+w.fall-w.warn),false,true);
    const d=a.impact;
    if(d&&e.time-d.at<.32)mark(c,e,d.x,d.r,(e.time-d.at)/.32,true,d.hit);
    for(const b of a.spent){
      if(b.h>0)disc(c,b.x,e.groundY,15,3,'#07111b91');
      else light(c,b.x,e.groundY,86,20,.72,true);
    }
  }
  function front(c,e,a){
    if(a.twin)front(c,e,a.twin);
    const z=a.active,w=z?.wire;
    if(a.wheel){
      const car=a.wheel,t=e.time-car.at;
      const s=min(1,t/1.35);
      const x=max(a.left+16,min(a.right-16,car.x-car.side*car.speed*1.35*s*(1-.5*s)));
      if(x>=e.cameraX-91&&x<=e.cameraX+e.viewWidth+91){
        const y=e.groundY-global.Wire.height(e,a,x);
        const swing=22*Math.exp(-t*3)*sin(16*t);
        line(c,x,y,x+swing,y+26,ink,3.8);
        line(c,x,y,x+swing,y+26,brass,1.3);
        wheel(c,x,y,-car.side*(x-car.x)/6,false,t<.36?car.side:0);
      }
    }
    if(w?.locked){
      // These small corner marks sit on the near lip, in front of shadows
      // and the reflection pass. They stay legible in a pile of bodies.
      const f=(w.age-w.warn)/(w.ride+w.fall-w.warn);
      const pulse=global.VfxSystem.reduced?.6:.5+.5*cos(f*Math.PI*5);
      const x=w.land,y=e.groundY+6;
      c.save();c.lineJoin='round';
      for(const side of [-1,1]){
        c.save();c.translate(x+side*(w.radius+3),y);c.scale(side,1);
        c.beginPath();c.moveTo(-26,5);c.lineTo(0,0);c.lineTo(0,-17);
        c.strokeStyle=ink;c.lineWidth=7;c.stroke();
        c.strokeStyle=hot;c.lineWidth=3.1;c.stroke();
        c.fillStyle=pulse>.5?'#ff4c29':'#ffb14d';
        c.beginPath();c.moveTo(-12,-13);c.lineTo(-27,-5);c.lineTo(-12,0);c.closePath();c.fill();
        c.restore();
      }
      c.globalAlpha=.72+.27*pulse;
      disc(c,x,y+5,Math.max(1,w.radius*(1-f)),3.6,'#ff4322');
      c.restore();
    }
    if(w?.hang>0){
      const hand=z._paintedPose?.hook,x=z.x;
      const top=e.groundY-global.Wire.height(e,a,x);
      const hx=hand?x+w.side*hand[0]:x,hy=hand?z.y-z.jumpZ+hand[1]:top+37;
      c.save();c.globalAlpha*=w.hang;
      line(c,x,top+9,hx,hy,ink,6.6);
      line(c,x,top+9,hx,hy,'#edbb6a',2.4);
      line(c,hx-7,hy,hx+7,hy,ink,6);line(c,hx-5,hy-2,hx+6,hy-2,hot,1.9);
      if(!w.released)wheel(c,x,top,w.age*26,true,w.side);
      c.restore();
    }
    for(const b of a.spent){
      const f=b.discharge==null?0:min(1,(e.time-b.discharge)/.34);
      c.save();c.translate(b.x,e.groundY-b.h-9);c.globalAlpha*=1-f;
      c.rotate(b.spin);
      if(b.coil){
        box(c,-8,-11,16,24,ink);box(c,-5,-9,10,19,brass);
        for(let i=0;i<3;i++)box(c,-8,-7+6*i,16,3,aqua);
        light(c,0,0,49,41,.85,true);
      }else wheel(c,0,0,e.time*21,f===0,-Math.sign(b.vx));
      c.restore();
      if(f)light(c,b.x,e.groundY-12,237,142,1-f,true);
    }
  }
  global.WirePass={back,front};
})(window);