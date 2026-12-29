// A horizontal pressure vessel. Unroll the illustrated centre sheet, then
// wrap it around the part of the cylinder visible from the current viewpoint.
// Fittings are attached to the shell or to the ground, never to its shadow.
(function(global){
  'use strict';
  const {path,oval,line,layer,glow,mist}=global.District;
  const {PI,cos,sin,abs}=Math;
  const R=52,Y=-70,L=83,Z=53,ink='#130e17';
  let tex,original;
  function material(img){
    if(img.fieldProp)return img;
    if(img===original&&tex)return tex;
    const g=layer(208,280);
    const w=img.width/227,h=img.height/180;
    for(let i=0;i<280;i++){
      const t=i*.014-2.125;
      const a=Math.max(-1.43,Math.min(1.43,t)), k=cos(a);
      const sy=(90+sin(a)*58)*h;
      const sx=(37+21*k)*w;
      g.drawImage(img,sx,sy-h,157*w,2*h,0,i,208,1.15);
    }
    const grad=g.createLinearGradient(0,0,0,280);
    for(const [t,col] of [[0,'#2d1f29'],[.11,'#8e483e80'],[.19,'#ffb25d35'],
         [.32,'#31122229'],[.44,'#be3d201a'],[.61,'#220d213d'],[.85,'#090d1bf0'],[1,'#0e111b']])
      grad.addColorStop(t,col);
    g.fillStyle=grad;g.fillRect(0,0,208,280);
    original=img;tex=g.canvas;
    return tex;
  }

  function mount(c,m,x){
    const soft=global.GameRenderer._getSoftShadowSprite();
    const [u,v]=m.point(x,0,55);
    c.drawImage(soft,u-47,v-10,94,20);
    c.drawImage(soft,x-35,-7,70,14);
    m.box(c,x-13,-15,x+13,-4,4,99,'#594449','#37242a');
    m.box(c,x-15,-7,x+15,0,-1,103,'#4e4b50','#221d29');
    path(c,[x-15,-6,x+15,-6,x+16,0,x-16,0],'#332831',ink,2.1);
    line(c,x-14,-5,x+15,-5,'#86736a',1.8);
    for(const s of [-1,1])oval(c,x+s*11,-5.7,1.8,1.5,'#aaa295');
  }

  function brace(c,x){
    path(c,[x-11,-8,x-4,-35,x-4,-44,x+5,-44,x+10,-8],
      '#423338',ink,2.3);
    path(c,[x-10,-9,x-3,-36,x-1,-40,x-2,-10],'#675a57');
    line(c,x-4,-42,x+5,-42,'#ada79d',2.2);
    oval(c,x,-38,2.3,2.3,ink);
    oval(c,x-.5,-38.5,1.4,1.3,'#9b8a78');
  }
  function cover(c,m,sign){
    const x=sign*L;
    // The projected circular end is oblique. Construct the ellipse in the
    // original cross section so the screws share its perspective.
    function at(t,r,push){
      return m.point(x+sign*push,Y+r*sin(t),Z-r*cos(t));
    }
    function ring(r,push,col,edge,n){
      const xy=[];
      for(let j=0;j<24;j++)xy.push(...at(j*PI/12,r,push));
      path(c,xy,col,edge,n);
    }
    ring(52,0,'#3e2d32',ink,2);
    if(Math.abs(m.cx-x)<35)return;
    ring(49,2,'#907163',ink,1.8);
    ring(45,4,'#423035',ink,1.8);
    ring(42,5,'#674a42','#a47a5e',1);
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      const [u,v]=at(a,38,5);
      oval(c,u,v,1.38,2.4,ink);oval(c,u-.23,v-1,.88,1.26,'#d3a26d');
    }
    const [u,v]=at(PI*.57,19,6);
    const w=Math.min(5.1,abs((m.cx-x)/m.f)*10);
    oval(c,u,v,w+1,9,ink);oval(c,u,v,w,7.3,'#9e6953');oval(c,u,v,w*.65,5.2,'#221922');
    if(m.detail)for(let i=0;i<12;i++){
      const [x,y]=at(i*4.29,3+(i*19)%31,6);
      line(c,x,y,x-.6,y+1.6+i%4,'#472a2aab',1.25);
    }
  }

  function drum(c,m,img){
    const tilt=Math.atan2(m.cy-Y,m.f+Z);
    const arc=Math.acos(R/Math.hypot(m.f+Z,m.cy-Y));
    const a=tilt-arc,b=tilt+arc,n=m.detail?28:16;
    const sheet=material(img);
    const pt=(t,s)=>m.point(s*L,Y+R*sin(t),Z-R*cos(t));
    let l=pt(a,-1),r=pt(a,1);
    const corner=[...l,...r];
    // Map a narrow ribbon between projected endpoints. Adjacent strips
    // overlap by half a pixel to avoid clear horizontal seams under motion.
    path(c,[...corner,...pt(b,1),...pt(b,-1)],'#622521');
    for(let j=0;j<n;j++){
      const u=a+(b-a)*j/n,v=a+(b-a)*(j+1)/n;
      const f=pt(v,-1),g=pt(v,1),h=f[1]-l[1];
      if(h>=.06){
        c.save();c.transform(1,0,(f[0]-l[0])/h,1,l[0],l[1]);
        c.drawImage(sheet,0,(u+2.125)/.014,208,(v-u)/.014+.25,
          -.38,-.1,(r[0]+g[0]-f[0]-l[0])*.5+.76,h+.55);
        c.restore();
      }
      l=f;r=g;
    }
    line(c,...corner,ink,2.5);
    line(c,...l,...r,ink,3.2);
    const lit=global.ArtRemaster;
    const near=lit?Math.max(0,1-Math.abs(lit._muzzleX-m.wx)/332)*lit._muzzleFloor:0;
    for(const s of [-1,1]){
      const coords=[];
      for(let j=0;j<=16;j++)coords.push(pt(a+(b-a)*j/16,s));
      c.beginPath();c.moveTo(...coords[0]);
      for(let i=1;i<coords.length;i++)c.lineTo(...coords[i]);
      c.strokeStyle=ink;c.lineWidth=5.1;c.stroke();
      c.strokeStyle='#81514a';c.lineWidth=2.2;c.stroke();
      if((m.cx-L*s)*s>0)cover(c,m,s);
    }
    const t=-.89;
    line(c,...pt(t,-.91),...pt(t,-.42),'#f69f6b8c',2.7);
    line(c,...pt(t,-.26),...pt(t,.65),'#f7dd9166',1.8);
    if(near>.02)glow(c,lit._muzzleX>m.wx?53:-53,-98,142,88,'#ff924f',near*.8);
  }

  function service(c,m,h,t){
    const [u,v]=m.point(-34,Y-R+4,52), [x,y]=m.point(35,Y-R+3,52);
    c.lineJoin='round';
    line(c,u,v,u,v-17,ink,9);line(c,u,v,u,v-17,'#896757',5);
    oval(c,u,v,12,4,ink);oval(c,u,v-1,10,3,'#897361');
    const k=global.VfxSystem.reduced?0:Math.sin(t*7)*.03;
    c.save();c.translate(u,v-17);c.rotate(k);
    oval(c,0,0,20,5.8,ink);oval(c,0,0,18,4.2,'#bf674c');
    oval(c,0,1,15,2.9,'#301a24');
    for(let i=0;i<3;i++)line(c,0,1,16*cos(i*2.094),3*sin(i*2.094),'#b57e6c',1.9);
    oval(c,0,.7,3.6,1.9,'#f3c683');c.restore();
    const intact=h.hp/h.maxHp, leak=intact<.99;
    line(c,x,y,x,y-12,ink,8);line(c,x,y,x,y-12,'#8d7259',3.3);
    oval(c,x,y-17,12,12,ink);oval(c,x,y-17,10,10,'#89735b');
    oval(c,x,y-17,8,8,leak?'#ff8b67':'#e9dfbc');
    const a=3.24+2.62*(1-intact)+k*5;
    line(c,x,y-17,x+cos(a)*6,y-17+sin(a)*6,'#511b1a',2.3);
    if(leak&&!global.VfxSystem.reduced)for(let i=0;i<3;i++){
      const k=(t*1.93+i*.33)%1;
      mist(c,u-k*33,v-11-62*k,18+29*k,18+k*55,.54*(1-k));
    }
  }
  function draw(c,h,img,t,lift){
    const m=global.VanFrame.forProp(global.GameEngine,h.x,1,0,0,lift);
    c.save();c.translate(0,6);c.lineJoin='round';
    mount(c,m,-54);mount(c,m,54);
    drum(c,m,img);
    brace(c,-54);brace(c,54);
    service(c,m,h,t);
    if(h.hitFlash>0){
      const age=Math.min(1,h.hitFlash/.08);
      glow(c,0,-67,216,185,'#ff9b37',age*(global.VfxSystem.reduced?.32:.85));
    }
    c.restore();
  }
  global.PressureVessel={draw};
})(window);
