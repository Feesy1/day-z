// Friendly ordnance is painted behind the silhouettes. Only the slim tracer
// and the cable termination touch the upper pass. All y offsets use the lane.
(function(global){
  'use strict';
  const clamp=x=>Math.min(1,Math.max(0,x));
  const tau=Math.PI*2;
  const quiet=()=>global.VfxSystem.reduced;
  const low=()=>quiet()||global.__IS_MOBILE_DEVICE__;
  function frost(c,e,f){
    const {path,line,glow,oval,haze}=global.District;
    const t=e.time;
    for(const a of f.pads){
      const age=t-a.at;
      if(age<0||a.x+a.r<e.cameraX-44||a.x-a.r>e.cameraX+e.viewWidth+44)continue;
      const life=clamp((1.63-age)*2.65);
      const r=a.r*clamp((age+.04)*6);
      c.save();c.translate(a.x,0);c.globalAlpha=life;
      oval(c,0,4,r*1.04,14,'#07162590');
      const shine=c.createLinearGradient(0,-12,0,17);
      shine.addColorStop(0,'#2ea4c3a6');shine.addColorStop(.36,'#a6f7ffbf');
      shine.addColorStop(.73,'#267ea4ad');shine.addColorStop(1,'#153f63ad');
      const panel=[-r,-1,-r*.55,-11,-7,-9,r*.33,-13,r*.84,-5,r,1,r*.48,11,r*.17,9,-r*.12,14,-r*.73,8];
      path(c,panel,shine,'#7ae4ff8c',1.8);
      for(let j=0;j<7;j++){
        const s=Math.sin(a.x*.19+j*7.7),d=Math.cos(a.x*.07-j*2.7),x=(j-3)*r*.267;
        const q=d*6;
        line(c,x,q,x+s*r*.21,q+3,'#ecffffcf',1.5);
        if(j%2&&low())continue;
        const h=(8+Math.abs(d)*22)*clamp((age-.05*j+.1)*8);
        if(!h)continue;
        const w=Math.min(r*.09,h*.42),u=x+s*h*.52;
        path(c,[x-w,q-1,u,q-h,x+w,q+1,x,q+3],'#458ab2','#0c2942',1.05);
        path(c,[x-w,q-1,u,q-h,x+1,q-3],'#bcfaff');
        line(c,x,q+2,x+w,q+1,'#dcfaff',1);
      }
      if(!low()){
        haze(c,age*14,-11-age*4,r*2.6,74,life*.55);
        for(let i=0;i<8;i++){
          const p=(age*1.45+i*.41)%1;
          const x=(Math.sin(i*2.7)*.81+p*.16)*r;
          c.globalAlpha=life*(1-p);c.fillStyle='#e7ffff';
          c.fillRect(x,-p*36-7,1.8,2.4);
        }
      }
      c.globalAlpha=life;
      glow(c,0,1,r*2.7,53,'#79daff',.4);
      c.restore();
    }
  }

  function wave(c,e,f){
    const {line,glow,oval}=global.District;
    const t=e.time-f.start, power=clamp((f.reach-Math.abs(f.front-f.x))/113);
    c.save();c.translate(f.front,0);c.scale(f.dir,1);
    c.globalAlpha=power;
    oval(c,-24,0,81,10,'#4e275c91');
    glow(c,-26,0,282,48,'#d779ff',.9);
    glow(c,-14,-89,150,276,'#b849ff',.48);
    const k=quiet()?0:Math.sin(t*23)*4;
    const sheet=c.createLinearGradient(-115,0,18,0);
    sheet.addColorStop(0,'#7c29ff00');sheet.addColorStop(.7,'#8e51ff55');sheet.addColorStop(1,'#ec8affe7');
    c.fillStyle=sheet;
    c.beginPath();c.moveTo(-92,0);
    c.quadraticCurveTo(25+k,-42,-23,-116);
    c.lineTo(-128,-156);c.lineTo(-65,-146);c.lineTo(-114,-194);
    c.quadraticCurveTo(34,-160,12+k,-45);c.lineTo(-8,-2);c.closePath();c.fill();
    c.globalCompositeOperation='lighter';
    for(let i=0;i<(low()?2:4);i++){
      c.globalAlpha=power*(i?.22:.9);
      c.beginPath();c.moveTo(-32-i*9,2);c.bezierCurveTo(37-i*12,-34,24+k-i*15,-153,-92-i*10,-187);
      c.strokeStyle=i?'#b57fff':'#ffe6ff';c.lineWidth=i?5.7:3.1;c.stroke();
    }
    for(let i=0;i<(low()?5:12);i++){
      const u=(t*3.1+i*.617)%1,x=-u*(88+i%5*11)-10,y=-9-(i*41)%147;
      c.globalAlpha=power*(1-u)*.74;
      line(c,x,y,x-9-i%4*6,y-2,'#ffcaff',1+i%3);
    }
    c.restore();
  }

  function air(c,e,f){
    const {path,line,glow,oval}=global.District;
    const t=e.time;
    const age=t-f.start;
    const start=global.AirSupport.draw(c,e,f);
    if(!low()&&age<.86){
      c.save();c.translate(start,0);c.scale(f.dir*.97,.31);
      path(c,[196,0,123,14,66,21,-25,146,-55,142,-25,22,-110,17,-151,66,-170,63,-141,8,-144,-9,-167,-65,-150,-67,-113,-22,-25,-23,-55,-146,-31,-147,64,-22,122,-15],'#070b1c8b');
      c.restore();
    }
    for(let i=f.step;i<f.marks.length;i++){
      const m=f.marks[i],remaining=m.at-t;
      if(remaining<0||remaining>.78)continue;
      const power=clamp(1-remaining/.76);
      c.save();c.translate(m.x,0);c.scale(f.dir,1);
      // A cyan landing strip is distinct from hostile red mortar rings.
      c.globalAlpha=.52+.48*power;
      glow(c,0,0,249,50,'#61d6ff',power*.7);
      oval(c,0,0,80,10,'#296ba86b');
      for(const s of [-1,1]){
        const v=(88-62*power)*s;
        line(c,v,0,v+s*13,-7,'#90eeff',2.8);
        line(c,v,0,v+s*14,7,'#90eeff',2.8);
      }
      for(let j=-2;j<=2;j++)line(c,j*24-6,0,j*24+5,0,'#d6ffff',1.6);

      c.restore();
    }
  }

  function cord(c,e,d,f){
    const {path,line,glow,oval}=global.District;
    const p=global.CaseEffect.socket(e,d),age=e.time-f.start;
    const x=f.anchor, length=p.x-x;
    const phase=clamp(age*6);
    const y=(1-phase)*(p.y-e.groundY)-14*phase;
    const end=p.y-e.groundY;
    c.save();c.globalAlpha=clamp((2.1-age)*7);
    oval(c,x,0,22,6,'#03172191');
    glow(c,x,y,102,77,'#54fdda',.59);
    path(c,[x-9,y+8,x-7,y-14,x-4,y-18,x+5,y-18,x+9,y-14,x+7,y+9,x,y+17],'#293344','#09121f',2);
    line(c,x-4,y-16,x-5,y+5,'#adb4ad',3);
    for(let i=0;i<3;i++)line(c,x-8,y-i*5,x+8,y-i*5,'#7ffbdb',2.8);
    const sag=Math.min(45,Math.abs(length)*.15);
    const n=Math.max(2,Math.min(low()?14:31,Math.ceil(Math.abs(length)/22)));
    const a=quiet()?0:Math.floor(age*24);
    c.beginPath();c.moveTo(x,y-12);
    for(let j=1;j<=n;j++){
      const k=j/n,s=k*(1-k)*4;
      const offset=s*(sag+Math.sin(j*13.39+a*5.38)*13);
      c.lineTo(x+length*k,Math.min(0,y-12+(end-y+12)*k+offset));
    }
    c.strokeStyle='#09162ad1';c.lineWidth=7;c.stroke();
    c.strokeStyle='#28d8ca';c.lineWidth=4;c.stroke();
    c.strokeStyle='#efffff';c.lineWidth=1.6;c.stroke();
    for(let i=0;i<4;i++){
      const k=(i*.25+age*.88)%1;
      glow(c,x+length*k,2,107,21,'#33ead9',.48);
    }
    // Visible pulses travel away from the pack. Keep their brightness
    // steady with reduced effects and never flash across the entire lane.
    if(!quiet()&&Math.abs(length)>66){
      const offset=age*2.35;
      const split=i=>{
        const u=Math.min(1,Math.max(0,i/n)),j=Math.floor(a*.8);
        return Math.min(0,y-12+(end-y+12)*u+4*u*(1-u)*(sag+Math.sin(i*13.39+j*5.38)*12));
      };
      c.globalCompositeOperation='lighter';
      for(let j=0;j<2;j++){
        const u=1-((offset+j*.5)%1),px=x+length*u;
        const py=split(u*n);
        const s=Math.sign(length);
        const dy=Math.sin(a*7+j)*8;
        glow(c,px,py,102,77,'#38dede',.92);
        line(c,px-13*s,py,px,py-15+dy,'#6bf9ed',2.2);
        line(c,px,py-15+dy,px+9*s,py-10+dy,'#b5fdeb',1.9);
        line(c,px+8*s,py-10+dy,px+28*s,py,'#75ecf8',1.6);
        line(c,px,py,px-s*12,py+5+dy,'#e1fff7',1.85);
      }
    }
    c.restore();
  }

  function gun(c,e,d,xx,yy){
    const f=d.field,{path,line,glow}=global.District;
    const a=global.CaseEffect.turret(e,d),t=e.time;
    const aim=f?.aim;
    const b=aim?{x:aim.x,y:aim.y-(aim.jumpZ||0)-e.groundY-Math.min(79,aim.height*.51)}:f?.shot?.b;
    const kick=f?.shot?clamp(1-(t-f.shot.at)*11):0;
    const angle=b?Math.atan2(b.y-a.y,b.x-a.x):Math.PI*.5;
    c.save();c.translate(xx,yy);c.rotate(angle);
    const u=b?35-kick*9:16;
    path(c,[0,-6,u-2,-4,u,-3,u,3,u-3,5,0,6],'#42617a','#0d1728',2);
    line(c,3,-3,u-4,-2,'#bcd4d8',1.6);
    c.fillStyle='#192e49';c.fillRect(u-9,-6,11,12);
    c.fillStyle='#efb143';c.fillRect(u-7,-6,3,12);
    glow(c,u+1,0,27,24,'#ffb957',aim?.6:.15);
    if(kick){
      c.globalAlpha=kick;
      path(c,[u,-3,u+21,-10,u+15,-3,u+54,0,u+16,4,u+21,10,u,4],'#ffe8a5');
      glow(c,u,0,84,78,'#ffc96b',.85);
    }
    c.restore();
  }
  function tracer(c,e,d,f){
    const s=f.shot,a=s?.a||global.CaseEffect.turret(e,d);
    const z=f.aim,b=s?.b||(z?{x:z.x,y:z.y-(z.jumpZ||0)-e.groundY-Math.min(79,z.height*.51)}:null);
    if(!b)return;
    const {line,glow}=global.District;
    const h=e.groundY;
    const k=s?clamp(1-(e.time-s.at)/.15):0;
    const len=Math.max(37,Math.hypot(b.x-a.x,b.y-a.y));
    const x=a.x+(b.x-a.x)*32/len, y=a.y+(b.y-a.y)*32/len+h;
    c.save();c.globalCompositeOperation='lighter';
    if(s){
      c.globalAlpha=k;
      line(c,x,y,b.x,b.y+h,'#d89b5952',7);
      line(c,x,y,b.x,b.y+h,'#ffe899',2.25);
      glow(c,b.x,b.y+h,75,75,'#ffad38',k);
    }else{
      c.globalAlpha=.65;
      c.setLineDash([6,10]);
      line(c,x,y,b.x,h+b.y,'#ffdf84',1.55);
      glow(c,b.x,b.y+h,30,30,'#ffd85e',.82);
    }
    c.restore();
  }
  function ground(c,e,d){
    if(d.vats&&!e.atExit)global.Incubator.draw(c,e,d.vats);
    const f=d.field;
    if(!f)return;
    c.save();c.translate(0,e.groundY);c.lineJoin='round';
    if(f.kind==='coolant')frost(c,e,f);
    else if(f.kind==='plasma')wave(c,e,f);
    else if(f.kind==='strike')air(c,e,f);
    else if(f.kind==='tesla')cord(c,e,d,f);
    c.restore();
  }
  function front(c,e,d){
    if(d.field?.kind==='tungsten')tracer(c,e,d,d.field);
  }
  global.CasePass={ground,front,gun};
})(window);
