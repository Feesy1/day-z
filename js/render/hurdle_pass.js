// A folding crash fence in the road's perspective. The hinge and the
// moving rail share the same pivot as the swept collision in hurdle.js.
(function(global){
  'use strict';
  const {min,max,sin,cos,abs,PI}=Math;
  const {line,oval,path,glow}=global.District;
  const ink='#07111d',metal='#475160',silver='#a4b7bc',gold='#feb73e',teal='#74fff4';
  const clip=x=>max(0,min(1,x));

  function paint(c,e,b,front){
    const x=b.x+b.slide*b.dir;
    if(min(b.x,x)>e.cameraX+e.viewWidth+174||max(x,b.x)<e.cameraX-457)return;
    const m=global.VanFrame.forProp(e,b.x,1,0,0);
    const now=e.time,p=e.player,fall=b.fall!=null;
    const quiet=global.VfxSystem.reduced;
    const u=b.plant?clip((now-b.plant)/.3):1;
    const shake=fall?0:sin(u*2*PI)*(1-u)*.052;
    const angle=b.dir*b.angle+shake;
    const sn=sin(angle),cs=cos(angle),dx=x-b.x;
    const on=p.dashCdTimer<=0&&p.x<b.x-90&&!fall;
    const pulse=.5+.5*sin(now*8);
    const steel=e.dayConfig.day<9?'#4b596a':e.dayConfig.day<21?'#27636c':'#72413b';
    const stripe=e.dayConfig.day<9?gold:e.dayConfig.day<21?'#b0e8e4':'#ff8549';
    function point(u,v,d){
      return m.point(dx+cs*u-sn*v,cs*v+sn*u-11,d);
    }
    function bar(a,f,g,h,d,z,col,w){
      const U=point(a,f,d),V=point(g,h,z);
      line(c,...U,...V,ink,w+3);
      line(c,...U,...V,col,w);
      line(c,U[0]-1,U[1]-1,V[0]-1,V[1]-1,silver,1.3);
    }
    function side(a,b,h,k,d,z,col,edge=ink,w=1.5){
      const U=point(a,b,d),V=point(h,k,d),W=point(a,b,z);
      if((V[0]-U[0])*(W[1]-U[1])-(V[1]-U[1])*(W[0]-U[0])>=0)return;
      path(c,[...U,...V,...point(h,k,z),...W],col,edge,w);
    }
    function plate(a,f,g,h,d,z,col){
      side(a,h,a,f,d,z,col);
      side(g,f,g,h,d,z,col);
      side(a,f,g,f,d,z,silver);
      path(c,[...point(a,h,d),...point(a,f,d),...point(g,f,d),...point(g,h,d)],col,ink,1.9);
    }
    function disk(a,f,d,r,col){
      const j=point(a,f,d);
      oval(c,...j,r+1.6,r+1.6,ink);
      oval(c,...j,r,r,col);
      oval(c,...j,r*.38,r*.38,ink);
    }
    function foot(d){
      const a=m.point(-52,-1,d),r=m.point(51,-1,d),u=m.point(31,-13,d),v=m.point(-35,-13,d);
      path(c,[...a,...r,...u,...v],'#26303b',ink,2.1);
      line(c,v[0]+3,v[1]+1,u[0]-6,u[1]+1,silver,1.7);
      for(const i of [-32,32]){
        const j=m.point(i,-6,d);
        oval(c,...j,3,2,i<0?stripe:silver);
      }
    }
    c.save();c.translate(b.x,e.groundY);
    c.lineJoin='round';c.lineCap='round';
    if(!front){
      // Detached hatch and its raised lip stay in the ground plane.
      const count=b.list.length;
      const left=54,right=158+83*(count-1);
      const time=now-(b.raised??now);
      const open=clip((time+(b.lit?.11:0))*5.2)*clip((1.28-time)*3.2);
      path(c,[...m.point(left,0,-18),...m.point(right,0,-18),...m.point(right,0,36),...m.point(left,0,36)],'#0b111c',metal,3);
      for(let i=left+5;i<right-3;i+=13)m.stroke(c,i+4,0,i+4,0,-15,32-open*45,'#485764',6);
      m.stroke(c,left,0,right,0,-18,-18,silver,1.7);
      const hot=b.warn!=null&&!b.lit;
      for(const i of [left+9,right-23]){
        m.stroke(c,i,0,i+13,0,-19,-19,hot?'#ff643d':stripe,3);
        if(hot&&!quiet)glow(c,i+4,3,14,9,'#ff8159',.44+pulse*.45);
      }
      if(open>.01&&!quiet)glow(c,(left+right)*.5,-5,(right-left)*.67,15,'#ed7950',open*.24);
      oval(c,0,-7,97,26,'rgba(1,6,14,.30)');
      oval(c,0,1,66,14,'rgba(2,7,14,.43)');
      if(fall){
        oval(c,dx+sn*32,-9,82,24,'rgba(2,7,14,.38)');
        if(!b.down&&!quiet){
          for(let i=0;i<5;i++){
            const l=clip((now-b.fall-.036*i)*3.16);
            const q=dx+sn*52-b.dir*(27+72*l);
            line(c,q,11-43*l*(1-l)-i*2,q+b.dir*23,8-37*l*(1-l)-i*2,'rgba(255,182,72,'+(.86*(1-l))+')',2);
          }
        }
      }else if(on){
        // Echo the existing dash glyph directly on the road. No HUD label.
        for(let i=0;i<3;i++){
          const a=-258+i*36;
          const alpha=.24+.37*(.5+.5*sin(now*6-i));
          const col='rgba(117,238,235,'+alpha+')';
          path(c,[...m.point(a,0,25),...m.point(a+15,0,25),...m.point(a+41,0,0),
            ...m.point(a+15,0,-25),...m.point(a,0,-25),...m.point(a+26,0,0)],col);
        }
      }
      foot(100);
      // The deep face occupies the other half of the carriageway.
      plate(-9,-70,9,0,90,112,steel);
      bar(0,-53,0,-9,96,-33,metal,5);
      bar(0,-9,0,-53,96,-33,metal,5);
      plate(-7,-22,7,-4,-34,108,steel);
      plate(-11,-68,11,-38,-34,108,steel);
      for(let d=-29;d<98;d+=25){
        side(-11,-40,-11,-66,d,d+13,stripe,null,0);
        side(11,-66,11,-40,d,d+13,stripe,null,0);
        side(-10,-68,10,-68,d,d+13,stripe,null,0);
      }
      bar(-11,-66,-11,-66,-32,102,silver,2);
      bar(11,-66,11,-66,-32,102,silver,2);
      if(b.plant&&now-b.plant<.193&&!quiet){
        const j=point(0,-68,0);
        glow(c,...j,38,21,'#ffd57b',.58*(1-u));
      }
    }else{
      foot(-56);
      if(!fall){
        const top=m.point(0,-54,-55);
        for(const d of [-1,1]){
          const end=m.point(37*d,-9,-55);
          line(c,...top,...end,ink,10);
          line(c,...top,...end,steel,6);
          line(c,top[0]+d,top[1],end[0]+d,end[1],silver,1.3);
          line(c,end[0]-d*4,end[1]-4,end[0]-d*8,end[1]-10,stripe,6);
        }
      }
      plate(-12,-63,12,1,-57,-34,steel);
      plate(-19,-64,19,-26,-61,-55,ink);
      plate(-17,-72,17,-64,-60,-34,metal);
      bar(-12,-70,12,-70,-61,-61,stripe,3);
      disk(0,-3,-59,10,metal);
      disk(0,-3,-59,5.5,silver);
      if(!fall){
        const j=point(0,-46,-62);
        const light=on?teal:stripe;
        path(c,[...point(-2,-59,-61),...point(9,-59,-61),...point(2,-48,-61),...point(10,-48,-61),
          ...point(-7,-31,-61),...point(-2,-44,-61),...point(-10,-44,-61)],light);
        if(!quiet)glow(c,...j,21,24,light,on?.24+.26*pulse:.14);
      }else{
        bar(-13,-57,13,-57,-62,-62,stripe,5);
        bar(-13,-45,13,-45,-62,-62,stripe,5);
      }
      if(b.lit&&now-b.raised<1.32)m.stroke(c,52,0,160+83*(b.list.length-1),0,-20,-20,ink,3.8);
    }
    c.restore();
  }
  global.HurdlePass={paint};
})(window);
