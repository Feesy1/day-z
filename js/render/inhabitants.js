// People in windows and on the far side of the fence are part of the
// scenery. Their movements use time and position, not enemy animations.
(function(global){
  'use strict';
  const D=global.District;
  const {path,oval,line,clamp}=D;
  const {sin,cos}=Math;

  function silhouette(c,x,y,scale,dir,phase,colour,lean=0,reach=0){
    c.save();c.translate(x,y);c.scale(scale*dir,scale);
    const stride=phase==null?0:sin(phase);
    for(let i=-1;i<2;i+=2){
      const hip=i*2,foot=8*stride*i;
      const knee=hip+4*stride*i+1.6;
      line(c,hip,-19,knee,-9,colour,4.7);
      const h=phase==null?0:Math.min(0,cos(phase)*i)*3;
      line(c,knee,-9,foot,h,colour,3.8);
      line(c,foot-1,h,foot+3,h,colour,3);
    }
    c.translate(0,-19);
    c.rotate(lean);
    path(c,[-6,0,-6,-12,-4,-16,3,-17,6,-13,4,-3,6,1],colour);
    line(c,0,-14,1,-19,colour,4.35);
    oval(c,1,-21,4.8,5.9,colour);
    path(c,[4,-22,7,-19,5,-19,5,-16,2,-16],colour);
    for(let i=-1;i<2;i+=2){
      const arm=-5*stride*i;
      const j=reach*(i===1?1:.5);
      const elbow=i*4+.52*arm+5*j;
      const wrist=i*4+arm+8*j;
      line(c,i*4,-13,elbow,-6-7*j,colour,4);
      line(c,elbow,-6-7*j,wrist,1-18*j,colour,2.8);
      oval(c,wrist,1-18*j,1.8,2.3,colour);
    }
    c.restore();
  }

  // Weighted strips with a fixed, pinned end. Each edge shares vertices
  // with the next segment so the torn ends trail the gust.
  function ribbon(c,x,y,w,len,phase,wind,colour,shade){
    c.save();c.translate(x,y);
    let u=0,v=0,width=w;
    for(let i=1;i<=8;i++){
      const k=i*.125;
      const yaw=wind*(.58+.42*k)+(.27+.5*k)*sin(phase-5*k);
      const a=u+Math.sin(yaw)*len/8,b=v+Math.cos(yaw)*len/8;
      const next=w*(.78+.22*cos(phase-8*k))*(i===8?.29:1);
      const ink=cos(phase-9*k)>.51?shade:colour;
      path(c,[u-width*.5,v-.6,u+width*.5,v-.6,a+next*.5,b,a-next*.5,b],ink);
      line(c,u-width*.5,v,a-next*.5,b,'#100e246e',1);
      u=a;v=b;width=next;
    }
    c.restore();
  }

  // Crows sit on solid painted edges. A nearby noise latches one start
  // time for the whole flock. A late bird pushes off after the leader.
  function crow(c,x,y,size,dir,t,air){
    c.save();c.translate(x,y);c.scale(size*dir,size);
    const edge='#141426';
    if(air>0){
      const flap=Math.sin(air*19+t)*.87+.05;
      c.rotate(-.317-.098*flap);
      c.save();c.translate(-1,-6);
      c.rotate(-.44*flap);
      path(c,[-3,0,-16,flap*14-4,-28,flap*20-1,-14,flap*11+1,2,3],'#22283c');
      c.restore();
      path(c,[-1,-5,-19,-2,-18,-6,-7,-9],edge);
      oval(c,-.5,-7,8,4,edge);
      oval(c,7,-8,3.8,3.6,edge);
      path(c,[8,-10,15,-8.6,9,-7.3],edge);
      const bend=flap*15;
      path(c,[4,-6,-4,-12+bend,-13,-10+bend,-21,-8+bend*1.52,-16,-3+bend*1.34,
        -24,-4+bend*1.6,-17,-1+bend*1.4,-24,bend*1.67,-12,bend*.95,-4,-4,2,-4],edge);
      line(c,-1,-8,-7,bend-9,'#5a6681',1.25);
    }else{
      const dip=Math.pow(Math.max(0,cos(t*3)),5);
      c.translate(0,-4);
      line(c,0,0,1.5,4,edge,1.6);
      line(c,-3,0,-4,4,edge,1.4);
      c.rotate(.38*dip);
      path(c,[-2,-8,-17,1,-14,4,-2,-1],edge);
      oval(c,0,-4,7.3,5.4,edge);
      path(c,[-8,-2,2,-13,6,-5],edge);
      oval(c,5,-11,4.4,4.4,edge);
      path(c,[7,-13,14,-10,7,-9],edge);
      line(c,-7,-5,0,-8,'#515977',1.23);
      oval(c,6,-12,.72,.72,'#e4d3b5');
    }
    c.restore();
  }
  function flock(c,d,p,perches,centre,dir){
    if(d.reduced)return;
    const run=d.run;
    const wx=p.wx+centre*d.s;
    if(p.flight==null &&
       ((d.t-run.shot<.23&&Math.abs(wx-run.shotX)<585)||
        (d.t-run.blast<.6&&Math.abs(wx-run.blastX)<975)||
        (d.t-run.alarm<.6&&Math.abs(wx-d.e.player.x)<690))){
      p.flight=d.t;
    }
    if(d.t-p.flight>4.6)return;
    for(let i=0;i<perches.length;i++){
      const [x,y,size]=perches[i];
      const elapsed=d.t-(p.flight??1e6)-.137*i;
      const t=Math.max(0,elapsed);
      const side=i===2?-dir:dir;
      const a=x+t*(side*(123+18*i))+side*27*t*t;
      const b=y-t*(95+29*(i%3))-Math.min(1,t)*21+sin(t*19+i)*1.8*clamp(t*10);
      if(a+p.x< -37||a+p.x>d.w+37||b<d.top-34)continue;
      crow(c,a,b,size/(1+t*.18),t?side:i%2?-1:1,12*i+(t?i:d.t),t);
    }
  }
  global.Inhabitants={ribbon,silhouette,flock};
})(window);
