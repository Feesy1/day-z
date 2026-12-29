// Prison gallery. The painted upper handrail is re-applied across the
// passing guards. Recessed cells occupy the openings in the lower wall.
(function(global){
  'use strict';
  const D=global.District;
  const {path,oval,line,mod,clamp,glow,shaft}=D;
  const {sin,cos}=Math;
  const dark='#101322',blue='#6ac2ee',red='#ff473e';
  const openings=[[100,255,9],[445,568,7],[849,1090,14]];
  const bars=[54,178,264,360,485,600,683,778,861,952,1074,1178];

  function claw(c,u,y,dir,grip){
    c.save();c.translate(u,y);c.scale(dir,1);
    const tone=grip?'#6a6855':'#3e4651';
    line(c,16,22,6,6,dark,12);line(c,16,22,6,6,tone,8);
    oval(c,4,0,9,10,dark);
    oval(c,5,0,7,8,tone);
    for(let i=0;i<4;i++){
      const v=-7+4.4*i;
      line(c,3,v,-6,v+1,dark,5.3);
      line(c,2,v-.6,-5,v+.5,tone,3.55);
      line(c,-1,v-.9,-4,v-.5,'#c4a688',1.14);
    }
    c.restore();
  }

  const frame=new global.SetPiece.Room();
  function cell(c,d,p,a,b,count,index){
    const t=d.t,phase=t*1.25+p.j+index*14;
    const mid=(b+a)/2,step=(b-a)/count;
    const grip=mid+(count%2===0?-3:-.5)*step;
    if(p.x+b<0||p.x+a>d.w||!D.visible(d,p,a-36,b+36))return;
    const noisy=d.t-d.run.alarm<2.1||d.t-d.run.charge<.86;
    const active=(mod(p.j+index,3)!==1);
    const flood=noisy?red:blue;
    const width=b-a;
    c.save();c.beginPath();c.rect(a,390,width,173);c.clip();
    c.fillStyle='#0c1523';c.fillRect(a,390,width,173);
    const pan=(d.w*.5-mid-p.x)*.038;
    global.SetPiece.cells(c,frame,a,b,width,index,active);
    glow(c,mid+pan,461,246,254,flood,noisy?.48:.23);
    shaft(c,mid+pan,388,mid+pan*.43,535,79,flood,.45);
    line(c,mid-22+pan,392,mid+22+pan,392,noisy?'#ea634a':'#7899ae',2.7);
    if(active){
      // A separate silhouette stays well behind the inmates at the bars.
      if(index===2){
        c.save();c.globalAlpha=.62;
        global.Inhabitants.silhouette(c,mid+pan+62*sin(phase*.4),520,2.1,1,phase*2.7,dark,.24,.21);
        c.restore();
      }
      const k=sin(phase*(noisy?3.1:.88));
      const x=grip+step*.5+4*k;
      const y=450+4*cos(phase*1.45);
      c.save();c.translate(x,y);
      const muted=mod(index+p.j,4)===0;
      const tone=muted?'#324250':'#4a373a';
      path(c,[-19,21,-4,12,16,14,30,27,19,44,14,68,22,89,-18,84,-15,48,-27,34],tone,dark,3.8);
      path(c,[-12,14,16,16,7,41,-5,50],dark);
      line(c,0,36,3,68,dark,2.7);
      line(c,3,45,11,45,'#a98361',4);
      for(const side of [-1,1]){
        const v=side*17;
        line(c,v,34,side*27,45,dark,13);
        const hx=grip+side*step-x;
        line(c,side*27,45,hx,24,'#333844',8);
      }
      c.rotate(-.16*k);
      oval(c,0,-1,18,20,dark);
      oval(c,0,-6,16.3,14,'#33414a');
      path(c,[-17,-10,-20,-16,-11,-15,-10,-23,-5,-19,4,-24,8,-20,17,-23,14,-16,19,-13,15,-9,4,-11,-8,-7],dark);
      for(const u of [-7,6]){
        oval(c,u,-1,6.6,6.1,dark);
        oval(c,u,-2,2.7,2.6,noisy?'#ff6437':'#deb052');
        if(!d.low)glow(c,u,-2,22,18,'#ffb545',.46);
      }
      for(let j=0;j<4;j++)line(c,-7+3.7*j,9,-7+3.7*j,11,'#aa926e',2.3);
      c.restore();
    }
    const age=t-d.run.blast;
    const shake=age<.6&&!d.reduced?sin(age*28)*Math.exp(-age*5)*4:0;
    c.beginPath();
    for(let i=0;i<=count;i++){
      const x=a+i*step;
      c.moveTo(x,390);c.quadraticCurveTo(x+shake,463,x,565);
    }
    c.strokeStyle='#090e1b';c.lineWidth=6.4;c.stroke();
    c.strokeStyle='#303744';c.lineWidth=3.4;c.stroke();
    c.beginPath();
    for(let i=0;i<=count;i++){
      const x=a+i*step-1;
      c.moveTo(x,392);c.lineTo(x,560);
    }
    c.strokeStyle='#a2a3a557';c.lineWidth=1.35;c.stroke();
    for(const y of [429,484,525]){
      line(c,a,y,b,y,'#0d1320',7);
      line(c,a,y-1,b,y-1,'#3b414a',3.3);
      line(c,a,y-2,b,y-2,'#616674',1.27);
    }
    c.restore();
    if(active){
      const x=grip+shake*.42;
      const y=459+sin(phase)*5;
      claw(c,x-step,y,1,noisy);claw(c,x+step,y+sin(phase+2)*8,-1,noisy);
    }
    if(index===2){
      line(c,947,389,947,563,dark,8);
      line(c,946,390,946,563,'#464654',3.2);
      c.fillStyle=dark;c.fillRect(945,461,47,19);
      c.fillStyle='#4b4d51';c.fillRect(948,463,41,14);
      oval(c,981,469,3,4,dark);
    }
  }

  // Draw only the strips that physically pass in front of the upper walk.
  function rail(c,d,x,w,y,h){
    const scale=d.bg.height/720;
    c.drawImage(d.bg,x*scale,y*scale,w*scale,h*scale,x,y,w,h);
  }
  function guard(c,d,x,t,dir,depth){
    const alarm=d.alarm;
    const tone=alarm?red:'#c9dfef';
    const u=d.quiet?0:t;
    const y=256-1.6*cos(u*9.41);
    c.save();c.translate(x,y);c.scale(dir*depth,depth);c.globalAlpha=.89;
    global.Inhabitants.silhouette(c,0,0,2.44,1,u*4.704,'#131d2b',.09,.61);
    c.translate(5,-40);
    oval(c,4,-58,11,10,'#192333');
    path(c,[-8,-62,-6,-68,9,-70,15,-65,20,-58,-9,-57],'#394353',dark,2.2);
    line(c,-7,-59,16,-59,'#5b6673',1.6);
    path(c,[-18,-39,-3,-47,11,-43,12,-11,-19,-10],'#1b2433',dark,1.9);
    line(c,-10,-14,9,-14,dark,5.4);
    line(c,-17,-39,-17,-22,'#363e48',7.4);
    line(c,-15,-40,-7,-28,dark,8);
    line(c,-7,-28,18,-36,'#283441',8);
    line(c,14,-38,30,-38,'#0e1221',8);
    line(c,25,-40,30,-40,'#8e989e',1.3);
    c.restore();
    // Complete the rail even when the guard straddles the plate seam.
    const tile=Math.floor((d.offset+x-44)/d.span);
    for(let i=tile;i<=tile+1;i++){
      const origin=Math.floor(i*d.plate.tileW-d.scroll)/d.s;
      const a=Math.max(0,x-origin-44),b=Math.min(1203,x-origin+44);
      if(b<=a)continue;
      c.save();c.translate(origin,0);
      rail(c,d,a,b-a,188,7);rail(c,d,a,b-a,224,6);
      for(const post of bars){
        if(post>=a-4&&post<b+5)rail(c,d,post-3,6,190,67);
      }
      c.restore();
    }
    c.save();c.translate(x,y);c.scale(dir*depth,depth);
    const vel=cos(t*3);
    shaft(c,37,-78,263,7+vel*29,68,tone,.83);
    glow(c,37,-78,59,48,tone,.54);
    oval(c,36,-78,2.2,3.2,tone);
    c.restore();
  }
  function guards(c,d){
    if(d.top>268)return;
    const t=d.quiet?0:d.t;
    for(let k=0;k<(d.low?1:2);k++){
      const dir=k?1:-1;
      const shift=dir*t*(k?74:58)+(k?916:337)-d.offset;
      const gap=k?1890:1474;
      for(let x=mod(shift+263,gap)-263;x<d.w+263;x+=gap){
        guard(c,d,x,t+k*4.86,dir,k?1:.8);
      }
    }
  }
  function gallery(c,d,p){
    if(p.x>d.w+38||p.x+d.span< -122)return;
    const t=d.t;
    frame.set(c,d,p);
    const outside=mod(p.j,4)===3;
    for(let i=0;i<(outside?2:openings.length);i++)cell(c,d,p,...openings[i],i);
    frame.c=frame.d=frame.p=null;
    const number=mod(p.j*7,61)+10;
    if(D.visible(d,p,580,703))global.PortArt.stamp(c,639,478,24,String(number),'#888d855e');
    if(D.visible(d,p,264,370))global.PortArt.stamp(c,311,478,21,String(number-1),'#8e877658');
    if(!outside&&D.visible(d,p,899,1125))global.PortArt.stamp(c,1005,357,52,'B'+(mod(p.j,4)+1),'#b8ab9661');
    const k=sin(t*.72)*.51;
    const light=d.alarm?red:'#ffe09a';
    const sx=457,sy=79;
    c.save();c.translate(sx,sy);c.rotate(k+.36);
    path(c,[-13,-5,10,-7,14,14,-12,14],'#353e4c',dark,2);
    line(c,-10,11,11,11,light,2.4);
    shaft(c,0,11,18,389,151,light,d.alarm?.84:.43);
    glow(c,0,16,59,64,light,.53);
    c.restore();
    if(d.alarm){
      const f=.41+.28*sin(t*7+p.i);
      for(let i=0;i<2;i++){
        const a=i?797:390;
        oval(c,a,367,9,14,'#ef4e2f');glow(c,a,367,327,263,red,f);
      }
    }
  }

  D.rooms.highway=(c,d)=>{
    d.alarm=!!d.e.bossSpawned || d.t-d.run.alarm<3.6 || d.t-d.run.charge<.78;
    D.tiles(c,d,gallery,107);
    guards(c,d);
    D.drift(c,d,541,17,492,706,93,.105);
  };
})(window);
