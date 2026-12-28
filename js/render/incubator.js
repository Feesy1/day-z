// On the sample run, three real workers wait in sealed vessels by the
// rear kerb. Door, liquid and seals share the same projected cylinder.
// The opening pose converges on the lane before the live actor takes over.
(function(global){
  'use strict';
  const {oval,path,line,glow,haze}=global.District;
  const {sin,cos,min,max,PI}=Math,ink='#101624',tau=PI*2;
  const clamp=x=>max(0,min(1,x));
  const H=208,R=57,Z=62,L=31;
  const steps=24;
  function point(m,a,y,r=R){
    return m.point(r*sin(a),y,Z-r*cos(a));
  }
  function disk(c,m,y,r,col,edge){
    const p=[];
    for(let i=0;i<steps;i++)p.push(...point(m,i*tau/steps,y,r));
    path(c,p,col,edge,1.8);
  }
  function metal(c,m,top,bottom,r,band){
    const mat=['#1b2430','#2c3b4a','#354b55','#48626b','#657979','#4f6467'];
    const delta=tau/steps;
    for(let i=-steps/2;i<steps/2;i++){
      const a=i*delta,b=a+delta,s=(b+a)/2;
      if(cos(s)*(m.f+Z)+sin(s)*m.cx<r)continue;
      const k=max(0,cos(s+.44)),v=mat[Math.floor(5.3*k*k)];
      const p=point(m,a,top,r),q=point(m,b,top,r);
      const x=point(m,a,bottom,r),y=point(m,b,bottom,r);
      path(c,[...p,...q,...y,...x],v,v,.9);
      line(c,...p,...q,'#9cc8c7',1.45);
      line(c,...x,...y,ink,2.4);
      if(!band)continue;
      line(c,...point(m,a,top+5,r),...point(m,b,top+5,r),'#0a1a29',2.4);
      if(i%2===0){
        const bolt=point(m,s,bottom-5,r+.5);
        oval(c,...bolt,2.15,2.3,'#151c2a');
        oval(c,bolt[0],bolt[1]-.65,1.27,1.19,'#9db0ac');
      }
    }
    disk(c,m,top,r,'#50656b',ink);
    disk(c,m,top,r-5,'#263847','#75908b');
  }
  function ribs(c,m){
    for(const dir of [-1,1]){
      const x=dir*53;
      m.box(c,x-7,-H,x+7,-7,68,93,'#556867','#25333f');
      const p=m.point(x,-H,68),q=m.point(x,-7,68);
      line(c,...p,...q,ink,16);
      line(c,...p,...q,'#314450',11);
      line(c,p[0]-2,p[1],q[0]-2,q[1],'#708588',2);
      for(let j=0;j<4;j++)line(c,...m.point(x-6,-H+20+52*j,67),...m.point(x+6,-H+20+52*j,67),ink,4);
    }
    // Return hoses end in the collar, even at oblique viewing angles.
    for(let j=0;j<3;j++){
      const x=(j-1)*23;
      const p=m.point(x,-H,92),q=m.point(x*.6,-11,91);
      const lo=m.point(x*.76+19,-H*.42,106),hi=m.point(x-9,-H*.78,106);
      c.beginPath();c.moveTo(...p);c.bezierCurveTo(...hi,...lo,...q);
      c.lineWidth=7;c.strokeStyle='#1c3539';c.stroke();
      c.lineWidth=2;c.strokeStyle='#45847b';c.stroke();
    }
  }
  function splits(c,x,shake,open){
    c.save();c.translate(x,-119);
    if(!open){
      for(let i=0;i<10;i++){
        const a=tau*i/10+.18,s=cos(a),t=sin(a);
        const zoom=clamp((shake-.22-i*.033)*3.2);
        if(zoom<=0)continue;
        c.save();c.scale(zoom,zoom);
        const scale=30+(i*19%45);
        c.beginPath();c.moveTo(0,0);
        c.lineTo(s*11,t*11);c.lineTo(s*19+5,t*21);c.lineTo(s*29,t*35);c.lineTo(s*scale,t*scale*1.35);
        if(i%2){c.moveTo(s*29,t*35);c.lineTo(s*27-12,t*34+8);}
        c.strokeStyle='#105356';c.lineWidth=2.9;c.stroke();
        c.strokeStyle='#cffff5';c.lineWidth=1.2;c.stroke();c.restore();
      }
    }else{
      // Two lips of glass still seated in the rubber gaskets.
      path(c,[-80,-95,-42,-79,-27,-61,-20,-83,-7,-75,22,-85,41,-56,46,-82,61,-72,
        79,-107,-79,-107],'#5bbab7a3','#96e2dc',1.4);
      path(c,[-80,79,-61,78,-52,36,-32,84,-10,62,-4,81,31,56,22,82,
        48,51,66,69,65,112,-71,112],'#3e918c9e','#94ddce',1.45);
    }
    c.restore();
  }
  function chamber(c,m,e,v,wake,age){
    const open=age>=0,t=e.time;
    const theta=Math.atan2(m.cx,m.f+Z),arc=Math.acos(R/Math.hypot(m.cx,m.f+Z));
    const a=theta-arc,b=theta+arc;
    const left=point(m,a,-10),right=point(m,b,-10);
    const x=left[0],x2=right[0],w=x2-x;
    const l=point(m,a,-H),r=point(m,b,-H);
    c.save();c.beginPath();c.moveTo(...l);c.lineTo(...r);c.lineTo(...right);
    for(let i=1;i<=16;i++)c.lineTo(...point(m,b-(b-a)*i/16,-10));
    c.closePath();c.clip();
    const cx=(x+x2)*.5,glass=c.createLinearGradient(x,0,x2,0);
    glass.addColorStop(0,'#0e454f');glass.addColorStop(.17,'#23676f');
    glass.addColorStop(.61,'#205257');glass.addColorStop(1,'#0c2731');
    c.globalAlpha=open?.43:.88;
    c.fillStyle=glass;c.fillRect(x-2,-254,w+4,265);
    c.globalAlpha=1;
    ribs(c,m);
    if(!open){
      const offset=sin(t*1.77+v.phaseOffset);
      const level=-186+1.44*offset+5*wake;
      const water=c.createLinearGradient(0,-195,0,-13);
      water.addColorStop(0,'#55e7d596');water.addColorStop(.37,'#27b3adbb');
      water.addColorStop(1,'#436e78cc');
      c.fillStyle=water;c.fillRect(x-1,level,w+3,204);
      disk(c,m,level,R,'#7bead6b3','#9ff8dfd2');
      c.save();
      const depth=1-wake*wake;
      c.translate(cx*depth,-83+L+(4.2*offset-6)*depth);
      const scale=1-.055*depth;
      c.scale(scale,scale);
      c.globalAlpha=.67+.33*wake;
      global.Walker2D.immersed(c,v,t,wake);
      c.restore();
      const light=c.createLinearGradient(x,0,x2,0);
      light.addColorStop(0,'#053c48cf');light.addColorStop(.07,'#56e7cd81');
      light.addColorStop(.24,'#45e9cc4d');light.addColorStop(.67,'#5caeb23b');
      light.addColorStop(.92,'#10585d7b');light.addColorStop(1,'#062435a8');
      c.fillStyle=light;c.fillRect(x,-H-14,w,H+23);
      for(let i=0;i<(global.VfxSystem.reduced?7:14);i++){
        const q=(t*(.22+.031*(i%5))+i*.618+v.phaseOffset+.35*wake)%1;
        const u=x+w*(.11+.78*((i*23%39)/38))+4*sin(11*q+i);
        const radius=1+(i%4)*.64;
        oval(c,u,-20-154*q,radius,radius*1.25,'#c7fff789');
        oval(c,u-.2,-19.8-154*q,radius*.61,radius*.84,'#218d858f');
      }
      // Incident light travels around the same surface as the wall.
      for(const [ang,wide,col] of [[-.87,.052,'#cffefcc9'],[-.72,.17,'#dbfff942'],[.93,.035,'#c6fefaaf']]){
        const s=ang+theta*1.35;
        path(c,[...point(m,s,-H),...point(m,s+wide,-H),...point(m,s+wide,-13),...point(m,s,-13)],col);
      }
    }
    splits(c,cx+7,wake,open);
    c.restore();
    for(const s of [a,b])line(c,...point(m,s,-H),...point(m,s,-12),open?'#57727c':'#a3ecea99',2.2);
  }
  function seal(c,m,v,wake,age){
    const open=age>=0,lo=global.ArtQuality?.level==='low';
    // The gasket seats the glass in the socket. Serum lights it from
    // above until the last drops drain into the broken base.
    disk(c,m,-26,55,'#112531','#0c1826');
    disk(c,m,-25,51,open?'#233a42':'#21756f','#53998d');
    if(!lo)for(let i=0;i<11;i++){
      const s=(i-5)*7.5,h=Math.sqrt(47*47-s*s);
      line(c,...m.point(s,-25,Z-h),...m.point(s,-25,Z+h),'#0c2731bf',2.45);
    }
    const a=clamp(1-age*3);
    const [x,y]=m.point(0,-29,Z);
    if(a){
      glow(c,x,y,140,54,'#77fad6',a*.47);
      glow(c,x,y-70,148,199,'#5ee4c8',a*.133);
      const n=1-min(1,Math.abs(m.cx)*.00057);
      if(!open){
        c.save();c.globalAlpha=a*.38*n;
        disk(c,m,-27,50,'#83ecce');
        c.restore();
      }
    }
    const active=age<0&&wake>0;
    for(const dir of [-1,1]){
      const u=dir*.8;
      const p=point(m,u,-22,65),q=point(m,u,-4,69);
      line(c,...p,...q,ink,13);
      line(c,...p,...q,'#515967',9);
      line(c,p[0]-1,p[1],q[0]-1,q[1],'#a2a094',2);
      line(c,...point(m,u-.14,-20,66),...point(m,u+.14,-20,66),'#111c27',3.3);
      if(!lo){
        const bolt=point(m,u,-12,71);
        oval(c,...bolt,2.4,2.4,ink);oval(c,bolt[0],bolt[1]-.65,1.35,1,'#ccc6a4');
      }
    }
    const tint=active?'#ff8a43':open?'#596467':'#82eed2';
    for(let i=-1;i<=1;i++){
      const t=i*.18;
      line(c,...point(m,t-.065,-9,70),...point(m,t+.065,-9,70),tint,2.15);
    }
    const light=global.ArtRemaster,dx=(light?._muzzleX||0)-v.x;
    const power=(light?._muzzleFloor||0)*clamp(1-Math.abs(dx)/303);
    if(power>.01){
      const edge=point(m,dx<0?-1.27:1.27,-139);
      glow(c,...edge,135,237,'#ffb354',min(.55,power*.53));
    }
  }
  function leak(c,v,t){
    const spread=clamp(t*1.77),life=clamp(1.38-t);
    // Spilt serum collects in the joints between the deck plates.
    c.save();c.translate(8,3+spread*10);
    if(spread>.001){
      c.save();c.scale(spread,spread);
      path(c,[-57,-10,24,-14,93,-2,75,3,118,9,92,12,98,15,62,18,39,13,22,16,-53,12,
        -75,8,-96,9,-108,4,-83,3], '#1d685fb8','#338274a6',1.6);
      line(c,8,7,28,6,'#75e4c592',1.7);
      line(c,57,13,83,12,'#8bd2ccad',1.4);
      line(c,-81,7,-66,6,'#7fd2c4cd',1.7);
      c.restore();
    }
    if(life>.001){
      glow(c,0,-94,165,216,'#8ffffa',.6*clamp(1-t*3));
      haze(c,0,-17-t*27,175+t*143,106,.67*life);
    }
    c.restore();
  }
  function spray(c,v,t){
    const quiet=global.VfxSystem.reduced;
    const pieces=quiet?10:global.__IS_MOBILE_DEVICE__?15:24;
    c.save();c.translate(8,3+clamp(t*1.77)*10);
    if(t<.58){
      const k=clamp(t/.46);
      // A low sheet of water rolls over the rim before the pool settles.
      c.save();c.globalAlpha=.75*(1-k);
      for(let i=-4;i<=4;i++){
        const s=i*11,f=sin(38.1*i+v.phaseOffset);
        const h=-23-k*69+f*k*22;
        const u=s*(1+k*.89);
        line(c,s,-31,u,h,'#58c8b87a',6+(i+4)%7);
        line(c,s-1,-31,u-3,h+8,'#a4f6dbba',2.2);
      }
      c.restore();
    }
    for(let i=0;i<pieces;i++){
      const s=i*6.814+v.phaseOffset;
      const duration=.24+.414*((i*7%25)/25);
      const u=clamp(t/duration);
      const height=121+sin(i*7.7)*62;
      const dx=(i%2?1:-1)*(51+59*Math.abs(cos(s)));
      const y=-height*(1-u)-u*(1-u)*110+7*sin(s*9);
      const x=34*cos(s)+u*dx;
      const rest=max(0,t-duration);
      const bounce=clamp(rest/.134);
      c.save();
      c.translate(x+dx*.17*bounce,y-7*sin(PI*bounce));
      c.rotate(u*(i*.67+.94)+bounce*1.2);
      c.scale(1-u*.32,1-u*.67);
      path(c,[-3,-7-i%7,4,0,1.3,6,-3.3,2],i%3?'#49adacbb':'#97dfda','#b9ffec',1.05);
      c.restore();
      if(t<.51&&(!quiet||i%2===0)){
        const p=t/.51;
        const yy=-(1-p)*(106+p*88);
        oval(c,dx*p*.85,yy+22*sin(s*2.7),2.6,4+p*4,'#75e2cca9');
      }
    }
    c.restore();
  }
  function draw(c,e,vats){
    c.save();c.translate(0,e.groundY-L);
    c.lineJoin='round';
    for(const v of vats){
      if(v.x<e.cameraX-209||v.x>e.cameraX+e.viewWidth+209)continue;
      c.save();c.translate(v.x,0);
      const m=global.VanFrame.forProp(e,v.x,1,0,0,-L);
      const age=v.open!=null?e.time-v.open:-1;
      const wake=v.warn!=null?clamp((e.time-v.warn)/v.wind):0;
      const [x,y]=m.point(0,0,Z);
      const alert=v.warn!=null&&v.open==null;
      const color=age>=0?'#39464e':alert?'#ff6339':'#86f9d5';
      c.drawImage(global.GameRenderer._getSoftShadowSprite(),x-125,y-22,250,51);
      disk(c,m,3,73,'#041626bf');
      if(age>=0)leak(c,v,age);
      metal(c,m,-19,0,69,true);
      if(!wake)glow(c,x,y+35,198,57,'#38d7ac',.28);
      chamber(c,m,e,v,wake,age);
      metal(c,m,-26,-17,63,false);
      seal(c,m,v,wake,age);
      if(age>=0)spray(c,v,age);
      metal(c,m,-H-14,-H+6,66,true);
      metal(c,m,-H-24,-H-13,55,false);
      const [u,h]=m.point(0,-H-6,0);
      path(c,[u-24,h-12,u+24,h-12,u+19,h+12,u-19,h+12],'#1b2b35',ink,2.4);
      for(const s of [-1,1]){
        const a=u+30*s;
        line(c,a,h-4,a+s*14,h-4,ink,8);
        line(c,a,h-4,a+s*14,h-4,color,4);
        if(age<0)glow(c,a+8*s,h-4,alert?108:45,alert?85:29,color,alert?.74:.39);
      }
      c.fillStyle=age<0?color:'#6b7b7f';
      c.textBaseline='middle';c.textAlign='center';c.font='bold 16px monospace';
      c.fillText('0'+v.number,u,h+1);
      if(alert){
        const f=global.VfxSystem.reduced?.68:.36+.51*sin(8*wake)**2;
        glow(c,u,h,144,122,'#ff401d',f);
        glow(c,x,y+19,209,59,'#ff5826',f*.59);
        line(c,-42,-8,42,-8,ink,5);
        line(c,-42,-8,-42+84*wake,-8,'#ffad56',3.1);
      }
      c.restore();
    }
    c.restore();
  }
  global.Incubator={draw};
})(window);
