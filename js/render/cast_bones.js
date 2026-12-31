// Skeleton and shared skin weights used both in the model lab and in
// the offline view. Read the actual sampler output, never a rest pose.
(function(global){
  'use strict';
  const M=global.DayZMotion;
  function showRig(c,f,k=1,skin=true){
    const p=f.p;
    function segment(a,b,w,color){
      c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
    }
    function dot(a,rad,color){
      c.beginPath();c.arc(a.x,a.y,rad,0,Math.PI*2);c.fillStyle=color;c.fill();
    }
    c.save();c.lineJoin='round';c.lineCap='round';
    const gold='#ffcf5f',blue='#6cf9fe',white='#fffcde',dark='#16132e',red='#ff8466';
    if(skin&&f.flex){
      for(const m of Object.values(f.flex)){
        if(f.hidden[m.bind.upper])continue;
        const {points:v,first,last,bind}=m;
        c.lineWidth=.25*k;
        for(let i=first;i<=last;i++){
          const j=i*4,t=(bind.allRows||bind.rows)[i].w;
          c.strokeStyle=t===0?'#62ffff92':t===1?'#ffe689ad':'#fcffedce';
          c.beginPath();c.moveTo(v[j],v[j+1]);c.lineTo(v[j+2],v[j+3]);
          if(i<last)c.lineTo(v[j+4],v[j+5]);c.stroke();
        }
        c.strokeStyle='#cef7ff';
        for(const x of [0,2]){
          const j0=first*4+x,j1=last*4+x;
          c.beginPath();c.moveTo(v[j0],v[j0+1]);
          for(let j=j0+4;j<=j1;j+=4)c.lineTo(v[j],v[j+1]);
          c.lineWidth=.4*k;c.stroke();
        }
      }
    }
    function bone(a,b,col,r=1.16){
      if(!a||!b)return;
      segment(a,b,k*1.52,dark);segment(a,b,k*.76,col);
      dot(a,r*k+.36,dark);dot(a,r*k,col);dot(a,.38*k,dark);
      dot(b,r*k+.36,dark);dot(b,r*k,col);dot(b,.38*k,dark);
    }
    if(f.rig.num===7){
      for(const [id,parent] of f.rig.s.bones)if(/^(head|neck|upper|fore|hand|thigh|calf|shoe|hock|chest|root|jaw|tail)/.test(id))bone(p[parent],p[id],id.endsWith('1')?blue:gold,.87);
    }else{
      if(f.rig.num===26&&f.gear[0]&&!f.hidden.hook){
        bone(p.hook,p.trace,gold,.75);bone(p.trace,p.barb,blue,.66);
        bone(p.barb,M.offset({},p.barb,-15.1,1.52),gold,.62);
      }
      const spine={x:(p.upper0.x+p.upper1.x)*.5,y:(p.upper0.y+p.upper1.y)*.5};
      const head={x:p.head.x+Math.sin(p.head.a)*13,y:p.head.y-Math.cos(p.head.a)*13};
      bone(p.root,spine,white);bone(spine,p.head,white);bone(p.head,head,white);
      for(const i of [0,1]){
        const arm=p['upper'+i],elbow=p['fore'+i],wrist=p['hand'+i];
        const thigh=p['thigh'+i],knee=p['calf'+i],ankle=p['shoe'+i];
        bone(spine,arm,white,.77);bone(p.root,thigh,white,.77);
        for(const [start,middle,end] of [[arm,elbow,wrist],[thigh,knee,ankle]]){
          bone(start,middle,blue);bone(middle,end,gold);
          dot(middle,1.66*k,dark);dot(middle,1.25*k,red);dot(middle,.56*k,white);
        }
        bone(wrist,M.offset({},wrist,...f.rig.arms[i].grip),gold,.78);
        const toe=f.rig.legs[i].toe,flex=f.foot[i].bend;
        if(toe){
          const roll=x=>toe.h*.55+(flex?flex.shift+flex.amount*M.soleHeight(toe,x):0);
          const ball=M.offset({},ankle,toe.pivot,roll(toe.pivot));
          bone(ankle,ball,gold,.78);
          bone(ball,M.offset({},ankle,toe.toe,roll(toe.toe)),blue,.73);
          if(flex)dot(ball,.83*k,red);
        }else bone(ankle,M.offset({},ankle,-9,4),gold,.78);
        if(f.latch&&f.hooks)dot(f.hooks[i],1.61*k,'#7dfecd');
        if(f.rig.skin.digits)for(const d of f.rig.skin.digits[i]){
          bone(p[d.id],p[d.tip],blue,.41);
          bone(p[d.tip],M.offset({},p[d.tip],d.offset??2.65*d.side,d.t),gold,.34);
        }
      }
    }
    c.restore();
  }
  // In the lab use a stationary segment of cable. The same 148-unit
  // offset and 1.46 scale are used by ClimberPass on the street.
  function showCable(c,f){
    if(!f.latch)return;
    const y=-148/1.46;
    c.save();c.globalAlpha*=M.gate(f.latch,0,.79);
    c.beginPath();c.moveTo(-59,y-.91);c.quadraticCurveTo(0,y+.95,59,y-.91);
    c.lineCap='round';c.lineWidth=3.91;c.strokeStyle='#101122';c.stroke();
    c.lineWidth=1.45;c.strokeStyle='#cb9357';c.stroke();
    c.lineWidth=.36;c.strokeStyle='#ffdb82';c.stroke();
    c.restore();
  }
  M.showCable=showCable;
  M.showRig=showRig;
})(window);
