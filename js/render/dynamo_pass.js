// The power plant is shared. Each district drives a different mechanism
// behind its coil. Work in the same three axes and lens as the road props.
(function(global){
  'use strict';
  const {min,max,cos,sin,abs,PI}=Math,tau=PI*2;
  const {path,line,oval,glow,mist}=global.District;
  const ink='#07111d',metal='#435265',rim='#a8c3c4',heat='#efae53',ice='#89faff';
  const clamp=x=>max(0,min(1,x));

  function strut(c,m,x,y,u,v,d,z,w=7,steel=metal){
    m.stroke(c,x,y,u,v,d,z,ink,w+3.5);
    m.stroke(c,x,y,u,v,d,z,steel,w);
    m.stroke(c,x,y-1.6,u,v-1.6,d,z,rim,1.3);
  }
  function block(c,m,x,y,u,v,d,z,fill=metal){
    m.box(c,x,y,u,v,d,z,rim,'#192634');
    const a=m.point(x,y,d),b=m.point(u,v,d);
    c.fillStyle=fill;c.strokeStyle=ink;c.lineWidth=2.1;
    c.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);
    c.strokeRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);
    line(c,a[0]+1,a[1]+1,b[0]-1,a[1]+1,rim,1.4);
  }
  function fastener(c,x,y,r){
    oval(c,x,y,r+1.6,r+1.6,ink);
    oval(c,x,y,r,r,'#6e8187');
    oval(c,x-r*.23,y-r*.38,r*.57,r*.43,'#ffdea2');
  }
  function beacon(c,m,x,y,d,a,col){
    const p=m.point(x,y,d);
    const ox=p[0],oy=p[1];
    oval(c,ox,oy,6,6,ink);oval(c,ox,oy,4.2,4.2,col);
    if(a>.04){
      glow(c,ox,oy,62,54,col,a);
      oval(c,ox-1,oy-1,2.4,2.1,'#fffae5');
    }
  }
  function relay(c,m,t,k,burst,quiet){
    const d=93;
    const y=-167-53*k;
    strut(c,m,-42,-58,-17,y+18,d,d,7);
    strut(c,m,39,-58,16,y+18,d,d,7);
    for(let i=0;i<5;i++){
      const lo=-66+(y+84)*i/5,hi=lo+(y+84)/5;
      const sign=i%2?1:-1;
      strut(c,m,(37-i*4)*sign,lo,-(33-i*4)*sign,hi,d,d,3.8);
    }
    strut(c,m,-31,y+18,31,y+18,d,d,6.4);
    strut(c,m,0,-142,0,y-18,87,87,4,'#785133');
    for(let s=-1;s<=1;s+=2){
      strut(c,m,s*5,y+5,s*48,y+5,d,d,4.7);
      strut(c,m,s*58,y-9,s*32,y+21,d-23,d+28,3.8);
      strut(c,m,s*42,y-10,s*17,y+23,d-23,d+28,3.8);
    }
    block(c,m,-16,y-2,16,y+17,d-14,d+14,'#923d32');
    const pulse=quiet ? .46:.49+.4*cos(t*8.6);
    beacon(c,m,0,y-18,87,pulse,'#ff6043');
    if(burst>.01&&!quiet){
      const p=m.point(0,y-18,87);
      c.save();c.globalAlpha=.88*burst;c.strokeStyle='#b4feff';c.lineWidth=3.1;
      for(const sign of [-1,1])for(let i=0;i<2;i++){
        c.beginPath();c.arc(p[0],p[1],12+i*13+34*(1-burst),
          -1.02+(sign<0?PI:0),1.02+(sign<0?PI:0));c.stroke();
      }
      c.restore();
    }
  }
  function boiler(c,m,t,k,burst,quiet){
    for(const s of [-1,1]){
      const x=s*56,h=150+16*s;
      strut(c,m,x*.88,-71,x,-h,81,76,15,'#974d2e');
      strut(c,m,x,-h,x+29*s,-h-9,76,76,16,'#a85e3b');
      const [u,v]=m.point(x+30*s,-h-9,76);
      oval(c,u,v,6.7,14,ink);
      oval(c,u-s,v,4.7,9,'#30191c');
      for(const y of [-96,-123,-h+13])block(c,m,x-13,y-5,x+13,y+4,65,87,'#65402b');
      if(!quiet){
        for(let i=0;i<4;i++){
          const a=(t*1.73+i*.25)%1,b=16+43*a;
          mist(c,u+s*a*(21+64*burst),v-42*a+5*sin(6*t+i),b,b*1.11,(1-a)*(.28+.7*burst));
        }
      }
    }
    const [x,y]=m.point(-33,-162,87);
    oval(c,x,y,32,32,ink);
    oval(c,x,y,28,28,'#91402e');oval(c,x,y,22,22,'#1c181b');
    oval(c,x,y,19,19,'#ffde98');
    for(let i=0;i<=7;i++){
      const a=PI*.79+i*.607;
      line(c,x+12*cos(a),y+12*sin(a),x+17*cos(a),y+17*sin(a),i>4?'#ca3428':'#2e2925',1.8);
    }
    const a=2.4+4.1*k+.38*burst;
    line(c,x,y,x+13*cos(a),y+13*sin(a),'#8e1c23',3.3);
    fastener(c,x,y,3);
  }
  function wheel(c,m,t,k,burst,a){
    // Rim and hub share the same shaft in depth. Blade rotation follows
    // integrated shaft speed, including through pauses and hit stop.
    const [u,v]=m.point(0,-126,118),[x,y]=m.point(0,-126,78);
    strut(c,m,-67,-41,-35,-98,76,76,10);
    strut(c,m,67,-41,35,-98,76,76,10);
    oval(c,u,v,82,82,ink);
    oval(c,u,v,78,78,'#303646');
    oval(c,x,y,82,82,ink);oval(c,x,y,78,78,'#788794');
    oval(c,x,y,74,74,'#343641');oval(c,x,y,67,67,'#090d18');
    c.save();c.translate(x,y);
    for(let i=0;i<10;i++){
      c.rotate(tau/10);fastener(c,70,0,2.4);
    }
    c.rotate(a.theta||0);
    for(let i=0;i<9;i++){
      c.rotate(tau/9);
      const active=i<Math.ceil(k*9);
      path(c,[12,-13,61,-22,65,-10,62,3,44,12,16,6],active?'#90482a':'#314254',ink,2.7);
      path(c,[25,-8,58,-18,62,-8,58,-5],active?heat:'#82969b');
      line(c,17,5,55,3,'#151826',2);
      if(burst>.04)line(c,55,-16,61,-7,'#ffdc7f',3.3);
    }
    fastener(c,0,0,15);c.restore();
    if(burst>.03)glow(c,x,y,204,186,'#ff8432',burst*.47);
  }

  function radar(c,m,t,k,burst,quiet){
    const y=-177,x=4,d=94;
    strut(c,m,-42,-70,x,y-1,d,d,12);
    strut(c,m,39,-60,x,y,d,d,12);
    const yaw=quiet ? .54:sin(t*.94)*1.48;
    const a=cos(yaw),b=sin(yaw),elevation=.43;
    const w=sin(elevation),h=cos(elevation);
    // Rotate a shallow parabolic reflector about its azimuth bearing.
    const point=(u,v,z)=>m.point(x+u*a+(v*w+z*h)*b,y+v*h-z*w,d+u*b-(v*w+z*h)*a);
    const lip=[],inner=[];
    for(let i=0;i<24;i++){
      const p=tau*i/24;
      lip.push(...point(71*cos(p),40*sin(p),19));
      inner.push(...point(41*cos(p),24*sin(p),6));
    }
    const root=point(0,0,0),tip=point(0,0,58);
    path(c,[...root,...lip],'#213346',ink,3.8);
    path(c,lip,'#516579',ink,3.3);
    path(c,inner,'#223346','#b3c2b9',1.8);
    for(let i=0;i<24;i+=3){
      line(c,...root,lip[i*2],lip[i*2+1],'#92a7a5',1.9);
    }
    line(c,...point(-43,-3,11),...tip,ink,4.7);
    line(c,...point(46,-1,12),...tip,ink,4.7);
    line(c,...root,...tip,heat,4.6);
    fastener(c,...root,5.1);
    oval(c,...tip,7,5.8,ink);oval(c,...tip,5,4,ice);
    glow(c,...tip,45+55*burst,37+61*burst,'#4de2ff',.46+burst*.51);
  }
  function rods(c,m,t,k,burst,quiet){
    const wave=quiet?0:sin(t*3)*4;
    const cols=['#ff5837','#f48039','#7efbff'];
    for(let i=0;i<3;i++){
      const x=(i-1)*60,y=-165-14*(1-abs(i-1))-(27*k+14*burst)+wave*(i-1);
      const d=108-i*14;
      block(c,m,x-18,y,x+18,-41,d,d+26,'#242333');
      const col=cols[i];
      const p=m.point(x,y,d);
      c.save();c.translate(...p);
      const h=abs(y)-64;
      path(c,[-12,8,12,8,12,h,-12,h],'#0e2331',ink,2.4);
      const size=h*(.33+.67*k);
      const a=quiet ? .5:.48+.14*cos(t*5+i);
      c.globalAlpha=clamp(a+.24*burst);
      c.fillStyle=col;c.fillRect(-10,6+h-size,20,size);
      glow(c,0,h*.53,61,h*1.6,col,.71);
      c.globalAlpha=1;
      line(c,-7,11,-7,h,'#ffefe1',1.7);
      for(let j=17;j<h;j+=21)line(c,3,j,11,j,ink,2.1);
      c.restore();
      block(c,m,x-22,y-1,x+22,y+9,d-6,d+32,metal);
      beacon(c,m,x,y-5,d,burst+.46,col);
    }
    if(burst>.01){
      c.save();c.globalAlpha=burst;
      const p=m.point(0,-208,88);
      for(const s of [-1,1]){
        const v=m.point(s*60,-197,107);
        path(c,[...v,p[0]+s*29,p[1]+wave*4,...p],null,'#55fcff',4);
      }
      c.restore();
    }
  }

  function draw(c,e,g,t){
    const a=g.dynamo;
    if(!a)return;
    const m=global.VanFrame.forProp(e,g.x,1,0,0);
    const k=a.n/a.total;
    const quiet=global.VfxSystem.reduced;
    const burst=clamp(1-(t-g.pulseAt)/.83);
    c.save();c.lineJoin='round';c.lineCap='round';
    block(c,m,-52,-75,52,-58,78,111,metal);
    switch(g.circuit.kind){
      case 'relay':relay(c,m,t,k,burst,quiet);break;
      case 'steam':boiler(c,m,t,k,burst,quiet);break;
      case 'rotor':wheel(c,m,t,k,burst,a);break;
      case 'radar':radar(c,m,t,k,burst,quiet);break;
      case 'core':rods(c,m,t,k,burst,quiet);break;
    }
    c.restore();
  }
  global.DynamoPass={draw};
})(window);