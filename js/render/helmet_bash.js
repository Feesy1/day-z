(function(global){
  'use strict';
  const F=global.Firefighter2D;
  const {unit,standing,rotate,lerp,smooth,pulse,sat}=F;
  const {min,max,sin,cos,hypot,sqrt,PI,atan2,abs}=Math;
  const hit=.603, end=1.42;
  // Monotone cubic tracks. The same time in seconds is used for the helmet,
  // the feet, the mass of the trunk and the hit test.
  function path(frames) {
    const slopes=frames.map((v,i)=>v.map((q,j)=>{
      const a=frames[i-1],b=frames[i+1];
      if(!a||!b)return 0;
      const l=(q-a[j])/(v[0]-a[0]),r=(b[j]-q)/(b[0]-v[0]);
      return l*r>0?2*l*r/(l+r):0;
    }));
    return t=>{
      let k=1;
      while(k<frames.length-1 && t>frames[k][0]) k++;
      const a=frames[k-1],b=frames[k],d=b[0]-a[0],x=sat((t-a[0])/d),v=[];
      for(let j=1;j<b.length;j++)
        v.push(lerp(a[j],b[j],x*x*(3-2*x))+d*x*(1-x)*((1-x)*slopes[k-1][j]-x*slopes[k][j]));
      return v;
    };
  }
  // Brace on the trailing foot, take a short step and drive the helmet
  // forward. The glove and the axe stay in the original walking drawing.
  const body=path([
    [0,0,-353,0,0],[.16,24,-320,.035,-.054],[.324,51,-310,.127,-.052],
    [.425,48,-303,.084,-.085],[.506,4,-295,-.101,-.379],
    [.603,-95,-278,-.52,-.612],[.66,-104,-269,-.572,-.708],
    [.816,-87,-277,-.431,-.732],[1.028,-47,-296,-.312,-.595],
    [1.25,4,-338,-.034,-.172],[end,0,-353,0,0]
  ]);
  function pose(rig,o,scale,attack) {
    const t=max(0,min(end,attack.elapsed));
    const base=attack.start||standing(rig,{...o,moveBlend:1},scale);
    const [bx,by,bend,loose]=body(t);
    const match=1-smooth(0,.184,t)+smooth(1.194,end,t);
    const x=lerp(bx,base.hip[0],match),y=lerp(by,base.hip[1],match);
    const r=lerp(bend,base.find(n=>n[0]==='coat')[3],match);
    function at(u,v){const [x0,y0]=rotate(u,v,r);return[x+x0,y+y0];}
    const R=at(-92,-198);
    const far=lerp(loose,base.find(n=>n[0]==='reach')[3],match);
    const nodes=[['reach',R[0]*unit,R[1]*unit,far]];
    nodes.legs=[];nodes.phase=base.phase;nodes.movement=0;
    const rearIndex=base.legs[1].f.x>base.legs[0].f.x?1:0;
    for(let i=0;i<2;i++) {
      const l=base.legs[i],f=l.f,rear=i===rearIndex;
      const load=pulse(.376,.646,1.226,t);
      const target=rear?-.29-.546*load:0;
      const step=rear?smooth(0,.222,t)*(1-smooth(1.16,end,t)):smooth(.217,.561,t)*(1-smooth(.92,1.225,t));
      const offset=f.x-rig.roll(f.r);
      const rest=rear?min(275,max(242,offset)):-221;
      const swingLift=sin(PI*step)**2*min(56,.48*abs(rest-offset));
      const pitch=lerp(target,f.r,match),lift=f.lift*(1-step)+swingLift;
      const ankle={x:lerp(offset,rest,step)+rig.roll(pitch),y:-rig.sole(pitch)-lift,r:pitch,lift,grounded:lift<=.001};
      const h=F.leg(x+lerp(rear?33:-21,l.hx-base.hip[0],match),y+match*(l.hy-base.hip[1]),ankle);
      nodes.legs.push(h);
      nodes.push(['shoe'+i,ankle.x*unit,ankle.y*unit,ankle.r]);
      const id='leg'+i;
      nodes.push([id,h.kx*unit,h.ky*unit,h.a,F.skin(rig.pieces[id],h)]);
    }
    nodes.push(['coat',x*unit,y*unit,r]);
    const entry=base.find(n=>n[0]==='coat');
    const local=rotate(base.shoulder[0]-base.hip[0],base.shoulder[1]-base.hip[1],-entry[3]);
    const [sx,sy]=at(...local);
    const [a,dx]=F.drag(rig,sy);
    const [gx,gy]=rotate(163*.852,350*.984,a);
    nodes.push(['axe',sx*unit,sy*unit,a]);
    nodes.grip=[sx+gx,sy+gy,a];nodes.hip=[x,y];nodes.shoulder=[sx,sy];
    nodes.tip=[(sx+dx)*unit,0];nodes.tank=at(122,-413);nodes.elapsed=t;
    nodes.movement=.89*pulse(.425,.577,.707,t);
    nodes.phase+=.32*smooth(.42,.71,t);
    return nodes;
  }
  global.HelmetBash={pose,hit,end};
})(typeof window==='undefined'?globalThis:window);