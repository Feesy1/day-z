// Concrete roadblocks. Artwork and casting use the same local X and height.
// Each row in the atlas belongs to one height, including the battered slope.
(function(global){
  'use strict';
  const ink='#0e1422',night=0x111726;
  const sites={
    suburbs:   [[1460,7,168,0]],
    overpass:  [[687,2,194,1],[1647,2,194,2]],
    highway:   [[687,2,194,3],[1647,2,194,0]],
    quarantine:[[140,2,244,4],[780,2,244,2],[1420,2,244,5]]
  };
  const top=55,scale=1.5,baseline=344;
  function paint(c,key,r){
    const row=sites[key];
    if(!row)return;
    const camp=key==='quarantine';
    const color=camp?'#b74838':key==='overpass'?'#dca143':key==='highway'?'#beaf8e':'#c06244';
    function block(x,y,w,h,col){
      c.fillStyle=col;c.fillRect(x,y,w,h);
    }
    function shape(a,col,edge,size=1){
      c.beginPath();c.moveTo(a[0],a[1]);
      for(let j=2;j<a.length;j+=2)c.lineTo(a[j],a[j+1]);
      if(col){c.fillStyle=col;c.fill();}
      if(edge){c.lineWidth=size;c.strokeStyle=edge;c.stroke();}
    }
    function pit(x,y){
      shape([x-6,y+2,x+1,y+1,x+6,y-2,x+2,y-5,x-3,y-3],'#a79a87');
      shape([x-6,y+2,x-1,y+4,x+6,y-2,x+1,y-4,x-2,y-3],'#3e3a40');
      shape([x-3,y,x+2,y+2,x+1,y-2,x-1,y-2],ink);
      shape([x+3,y,x+8,y+8,x+13,y+8],0,'#1c2030',1.2);
    }
    for(const [x,,w,v] of row){
      c.save();
      c.translate(x,baseline);c.scale(1,-scale);
      c.beginPath();c.rect(-3,-2,w+6,top+5);c.clip();
      const f=c.createLinearGradient(0,0,0,top);
      for(const [at,col] of [[0,'#161c2b'],[.11,'#3b3d49'],[.2,'#565565'],[.22,'#726f75'],
        [.39,'#78747b'],[.59,'#5e5960'],[.62,'#44444f'],[.9,'#736d6b'],[1,'#928985']]){
        f.addColorStop(at,col);
      }
      block(-4,-2,w+8,top+8,f);
      block(0,1,w,3,'#151927');
      block(0,11,w,1.3,'#a6a199');
      block(0,33,w,1.6,'#a69788');
      for(const u of [18,w-46]){
        block(u,4,28,5,ink);
        block(u+2,4,25,1,'#464252');
        shape([u-1,4,u-1,10,u+29,10],0,'#292b35',1.3);
      }
      for(let j=0;j<15;j++){
        const s=r()*w,y=r()*53;
        shape([s,y,s+r()*24,y+r()*4,s+6,y-3,s+2,y-2],j%4?'#151d3224':'#c2af9e33');
      }
      // Worn enamel on a recessed face. The lifting bolts and the feet
      // belong to the geometry so they catch the side light independently.
      const a=camp?38:9,b=w-(camp?34:9);
      block(a-2,34,b-a+4,18,'#ada090');
      block(a-2,35,b-a+4,17,ink);
      c.save();c.beginPath();c.rect(a,36,b-a,14);c.clip();
      for(let i=0,u=a-11;u<b;i++,u+=22){
        const dx=v===2?-10:11;
        shape([u,36,u+11,36,u+11+dx,50,u+dx,50],i===1&&v===0?'#874237':color);
        block(u+dx,48,11,1,'#ffecbc62');
      }
      c.restore();
      if(camp){
        // Civil defence triangles stamped on different castings.
        shape([8,35,20,52,32,35,8,35],'#d2ac70',ink,2);
        shape([20,40,20,46],0,ink,2.4);block(19,37,2,1.6,ink);
      }
      for(let i=0;i<24;i++){
        const u=r()*w;
        shape([u,55,u-r()*4,48-r()*38,u+1+r()*6,55],i%4?'#261d1e23':'#121b2c61');
      }
      for(let i=0;i<260;i++){
        const u=r()*w,y=2+r()*54;
        block(u,y,.62+r()*3,.54+r()*1.7,i%3?'#131a2946':'#f1cb973d');
      }
      const q=notch(w,v);
      if(q>0){
        shape([q-5,56,q+3,42,q+13,32,q+21,45,q+37,55],'#51454a');
        shape([q-3,56,q+2,46,q+10,47,q+13,39,q+23,48,q+31,47,q+34,55],ink);
        shape([q-1,54,q+4,46,q+13,41,q+9,30,q+23,24,q+19,17],0,'#b8a78d',2.4);
        shape([q-2,54,q+3,46,q+12,41,q+8,30,q+22,24,q+18,17,q+19,12],0,'#231d29',1.8);
        shape([q+10,30,q+3,28,q-3,21,q-12,22],0,'#27202b',1.5);
      }
      if(v===1||v===3||v===4){
        for(const [u,y] of [[.28,24],[.31,38],[.52,17],[.57,27]])pit(u*w,y);
      }
      // Swept marks left by a tyre along the lower lip.
      const p=v%2===0?w*.45:12;
      for(let j=0;j<8;j++){
        const u=p+19*r(),y=16+14*r();
        shape([u,y,u+24,y+1,u+45+r()*30,y+7,u+13,y-1],j%2?'#211e2c99':'#d3bf9e63');
      }
      c.restore();
    }
  }
  function notch(w,v){return v===0||v===2||v===5?Math.floor(w*(v===2?.69:.29)):0;}
  function build(key,back,{box,lid,panel,face,rivet}){
    for(const [x,u,w,v] of sites[key]){
      const z=back+u;
      const cement=0x52505c,chip=0x8e8072,white=0xffffff;
      const q=notch(w,v);
      const points=q?[0,top,q-2,top,q+3,48,q+10,45,q+17,47,q+24,44,q+35,top,w,top]:[0,top,w,top];
      // The two sloping sides are closed, even at grazing angles.
      for(const side of [-1,1]){
        const a=side===1?x+w:x;
        face([a,0,z],[a,0,z+34],[a,12,z+34],[a,12,z],cement,.52,0,side);
        face([a,12,z],[a,12,z+34],[a,34,z+23],[a,34,z+7],cement,.68,0,side);
        face([a,34,z+7],[a,34,z+23],[a,top,z+23],[a,top,z+7],cement,.52,0,side);
      }
      panel(x,0,z+34,w,12,white,1,8);
      face([x,12,z+34],[x+w,12,z+34],[x+w,34,z+23],[x,34,z+23],white,1,8);
      for(let j=2;j<points.length;j+=2){
        const a=x+points[j-2],y=points[j-1],b=x+points[j],h=points[j+1];
        const damaged=y!==top||h!==top;
        face([a,y,z+7],[b,h,z+7],[b,h,z+23],[a,y,z+23],damaged?chip:0x98969b,damaged?.71:1);
        face([a,34,z+23],[b,34,z+23],[b,h,z+23],[a,y,z+23],white,1,8);
        if(!damaged)lid(a,h+.1,z+21,b-a,2,0xd4cabb);
      }
      if(q){
        for(let i=0;i<2;i++){
          const a=x+q+9+i*13,h=i?5:12;
          box(a,43,z+13,3,h+4,4,night);
          panel(a+.4,46,z+17.25,1.3,h,0xb68363);
          panel(a,46+h,z+17.35,3,7,0x353039,1,0,i?6:-4);
        }
      }
      for(const d of [x+8,x+w-12]){
        rivet(d+1,19,z+32);
        rivet(d+1,28,z+26.7);
      }
      for(const a of [x+17,x+w-31]){
        box(a,top,z+10,3,6,6,night);
        box(a+10,top,z+10,3,6,6,night);
        box(a,top+5,z+10,13,2.5,6,0x474351);
      }
      if(v===1||v===4){
        const a=x+w*.72;
        box(a,top,z+9,16,6,12,night);
        box(a+2,top+3,z+11,12,6,9,0xc45d2c);
        panel(a+3,top+4,z+20.4,10,3,0xffdb94,1,2);
      }
    }
  }
  global.RoadCast={sites,paint,build,baseline,scale};
})(window);
