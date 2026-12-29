// Field equipment remains readable at phone scale. The silhouettes do
// double duty as the timer: a bubbling flask, a tightening winch and
// a rotating antenna. No separate tactical text sits in the firing lane.
(function(global){
  'use strict';
  const {min,max,sin,cos,PI}=Math,tau=2*PI;
  const {line,oval,path,glow,haze}=global.District;
  const ink='#0b1020',mint='#6bfff1';
  const clamp=x=>max(0,min(1,x));
  const color={beacon:'#ff4934',serum:'#b7ef46',anchor:'#ffac37'};
  function shade(c,y,h,colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    for(let i=0;i<colors.length;i++)g.addColorStop(i/(colors.length-1),colors[i]);
    return g;
  }
  function timer(c,tone,u,x=0,y=0,r=17){
    c.save();c.translate(x,y);
    oval(c,0,0,r,r,'#0e1929');
    c.beginPath();c.arc(0,0,r-3,-PI*.5,tau*(1-u)-PI*.5);
    c.lineWidth=3.65;c.strokeStyle=tone;c.stroke();
    c.restore();
  }
  function serum(c,t,u,fly){
    const fill=shade(c,-25,59,['#61a555','#d8fa50','#4baf27','#163e31']);
    const light='#e9ff91';
    glow(c,0,-1,125,124,'#9bff32',.53);
    path(c,[-12,-31,12,-31,12,-23,27,-11,28,21,21,31,-21,31,-28,20,-28,-10,-12,-23],
      '#71a7a5',ink,3.8);
    path(c,[-10,-23,10,-23,24,-10,24,18,18,27,-18,27,-24,18,-24,-10],fill,'#225232',1.8);
    if(!fly){
      const f=clamp(.17+.85*u),h=-7+u*19;
      oval(c,0,18-h*.5,19+u*2,8+u*6,'#44643699');
      // Fingers push up through the serum as the fuse runs down.
      c.save();c.translate(1,20-21*f+3*sin(t*9));c.rotate(.19-.36*f);
      c.scale(.72+.28*f,.72+.28*f);
      path(c,[-5,6,-14,-2,-17,-9,-14,-10,-8,-5,-11,-19,-7,-19,-3,-9,-3,-23,1,-24,
        3,-10,7,-22,11,-20,8,-8,14,-15,17,-12,9,3,7,9], '#1d4730','#c1ed55',1.35);
      c.restore();
    }
    for(let i=0;i<7;i++){
      const v=(t*1.1+i*.617)%1,x=19*sin(i*7.58+t*.64);
      oval(c,x,21-29*v,1.66,2.1,'#e4ffb2b8');
    }
    line(c,-21,-7,-21,15,'#f5fff3d4',2.45);
    line(c,-17,-8,-17,5,'#e9fff579',1.35);
    path(c,[-17,-36,17,-36,17,-25,-17,-25], '#455058',ink,2.4);
    oval(c,0,-35,17,3.36,ink);
    oval(c,0,-35,14,2.1,'#9cafae');
    path(c,[-28,23,28,23,27,32,15,37,-16,37,-28,31],'#2d3843',ink,2.65);
    line(c,-24,24,24,24,'#9baca4',2);
    line(c,-15,30,15,30,ink,5);
    line(c,-15,30,15-30*u,30,light,2.55);
    line(c,-10,-30,10,-30,'#d7f358',2.4);
    glow(c,0,-27,62,47,'#bdff50',.37+u*.36);
  }
  function beacon(c,t,u,fly,flipped){
    const tone=flipped?mint:'#ff4f32',stripe=flipped?'#adfff2':'#ffb647';
    const angle=Math.sin(t*8.6);
    const open=fly?.17:clamp(.38+u*6.2);
    for(const dir of [-1,1]){
      const x=dir*(12+open*23);
      line(c,dir*9,13,x,34,ink,11);
      line(c,dir*9,13,x,34,'#536070',6);
      line(c,x-dir*5,35,x+dir*6,35,ink,6);
      line(c,x-dir*4,34,x+dir*5,34,'#ac9583',2);
    }
    path(c,[-25,3,-17,-6,16,-6,25,2,21,24,14,28,-14,28,-21,24],
      shade(c,-5,34,['#a19883','#535a61','#29313e']),ink,3.2);
    line(c,-18,0,18,0,'#dfd3b9',1.4);
    timer(c,stripe,u,0,10,15);
    oval(c,0,10,5,5,tone);oval(c,-1,9,2,2,'#fff5cd');
    for(const dir of [-1,1]){
      const x=dir*13,y=-13-open*(dir===1?27:16);
      line(c,x,-4,x+dir*5,y,ink,5.5);
      line(c,x,-4,x+dir*5,y,'#b3b99f',1.5);
      oval(c,x+dir*5,y,3.1,3.1,tone);
    }
    c.save();c.translate(0,-16);
    c.scale(.42+.58*Math.abs(angle),1);
    path(c,[-20,-1,-20,-9,21,-9,20,-2,7,9,-7,9],'#a9977f',ink,2.5);
    oval(c,0,-9,21,6,ink);oval(c,0,-9,18,4.4,'#636373');
    line(c,0,-6,4*angle,-23,ink,3);
    oval(c,4*angle,-22,5,4,tone);
    c.restore();
    glow(c,0,-38,74,78,tone,.65+.21*angle);
    if(!fly){
      for(let i=0;i<2;i++){
        const s=(t*1.76+i*.5)%1;
        c.save();c.globalAlpha*=1-s;
        c.beginPath();c.ellipse(0,-46-s*23,10+s*29,3.5+s*6,0,PI*1.11,PI*1.89);
        c.strokeStyle=stripe;c.lineWidth=2.3;c.stroke();c.restore();
      }
    }
  }
  function anchor(c,t,u,fly,dir){
    const cold='#cccfbc',brass='#ffab37';
    c.save();c.scale(dir,1);
    for(const s of [-1,1]){
      const h=fly?13:32;
      path(c,[s*11,7,s*h,20,s*(h+6),35,s*(h-5),35,s*(h-3),27,s*9,22],'#716660',ink,3);
      line(c,s*13,14,s*(h-1),23,'#d6b17c',2.1);
    }
    path(c,[-24,-16,-11,-26,14,-26,25,-11,21,19,-18,22],
      shade(c,-20,44,['#f0a939','#a9702c','#4f302a']),ink,3.6);
    for(let i=-1;i<2;i++)line(c,-15+i*11,-17,-7+i*11,-26,ink,4.3);
    oval(c,0,-4,23,23,'#333544');
    oval(c,0,-4,21,21,cold);
    timer(c,brass,u,0,-4,18.3);
    c.save();c.translate(0,-4);c.rotate(t*(fly?3:12));
    for(let i=0;i<3;i++){
      c.rotate(tau/3);line(c,0,-1,0,-9,'#929191',4);
    }
    c.restore();
    oval(c,0,-4,5.1,5.1,'#ffb052');
    glow(c,0,-4,77,64,brass,.37+u*.33);
    c.restore();
  }
  function link(c,e,d,pos){
    const t=e.time;
    const z=d.owner;
    const grip=z.deviceHand&&Math.abs(z.deviceHand.frame-t)<.1?z.deviceHand:null;
    const x=grip?.x??z.x+z.facing*47,y=grip?.y??z.y-109-(z.jumpZ||0);
    const len=Math.hypot(pos.x-x,pos.y-y);
    if(len<18||z._dead)return;
    const pull=d.phase==='pull',broken=d.phase==='spent';
    const snap=broken?clamp((t-d.end)*4.7):0;
    if(snap>=1)return;
    const links=Math.max(2,Math.floor(len/17));
    const drop=pull?12:Math.min(86,len*.164);
    const dot=u=>[x+(pos.x-x)*u,min(e.groundY-5,y+(pos.y-y)*u+4*u*(1-u)*drop-41*u*sin(PI*snap))];
    c.save();c.lineCap='round';c.globalAlpha*=1-snap;
    let prev=dot(0);
    for(let i=1;i<=links;i++){
      const b=dot(i/links*(1-snap));
      const w=i%2?7.3:5;
      line(c,...prev,...b,ink,w);
      line(c,prev[0],prev[1]-1,...b,pull?'#ffe199':i%2?'#b8b2a1':'#766b5d',w-3.1);
      prev=b;
    }
    const a=dot(((t*1.6)%1)*(1-snap));
    glow(c,...a,61,44,'#ffb92e',.76);
    oval(c,...a,3.8,3.5,'#fff7cd');
    c.restore();
  }
  function position(e,d){
    const u=clamp((e.time-d.start)/d.duration);
    const a=e.time-d.land;
    const hop=a>0&&a<.127?7*sin(PI*a/.127):0;
    return {x:d.x,y:d.y-35-(d.rise??d.h)-hop,u};
  }
  function wake(c,e,d,p){
    const flight=clamp((e.time-d.start)/d.duration),fx=global.CombatSignals;
    const tone=color[d.kind];
    for(let j=1;j<=7;j++){
      const u=flight-j*.035;
      if(u<=0)break;
      const x=d.x0+(d.tx-d.x0)*u;
      const y=d.y-35-d.h*(1-u)-4*(d.kind==='anchor'?22:101)*u*(1-u);
      c.save();c.globalAlpha*=1-j/8;
      fx.streak(c,p.x,p.y,x,y,6-j*.56,tone);
      glow(c,x,y,39,39,tone,.42);
      c.restore();p={x,y};
    }
  }
  function ground(c,e,list){
    const t=e.time,fx=global.CombatSignals;
    for(const d of list){
      const live=d.phase!=='spent';
      const flying=d.phase==='toss';
      const u=clamp(1-(d.until-t)/d.fuse);
      const p=position(e,d);
      const tone=color[d.kind];
      if(live){
        const y=e.groundY+3;
        c.save();
        if(d.kind==='anchor'){
          const z=d.owner,span=d.tx-z.x+97*d.dir;
          const sign=Math.sign(span)||1;
          const length=Math.abs(span);
          fx.ground(c,z.x+span*.5,y,length*.5,u,t,fx.heat);
          c.save();c.translate(z.x,y-3);c.scale(sign,1);
          const slide=(t*86)%62;
          for(let x=slide+13;x<length-15;x+=62){
            c.beginPath();c.moveTo(x-12,7);c.lineTo(x,0);c.lineTo(x-12,-7);
            c.strokeStyle=x<u*length?'#fff5b4':'#ffb657';c.lineWidth=2.7;c.stroke();
          }
          c.restore();
          if(d.phase==='pull'){
            const from=d.origin;
            line(c,from,y-1,z.x,y-1,'#0e1520',7);
            line(c,from,y-3,z.x,y-3,'#905949',2.2);
            fx.embers(c,z.x+z.facing*38,y-4,'#ff9834',t,66);
          }
        }else if(d.kind==='beacon'){
          if(d.phase==='redirect')glow(c,d.tx,y,176,46,mint,.79);
          else for(let j=0;j<d.tag;j++){
            const x=global.HuntDevices.mark(d,j);
            fx.ground(c,x,y,global.CombatSystem.mortarHalfWidth,u*.72,t);
            line(c,x,y,x,y-79,'#ff9b4e8e',1.45);
          }
        }else fx.ground(c,d.tx,y,93,u,t,fx.toxin);
        c.drawImage(global.GameRenderer._getSoftShadowSprite(),d.tx-62,y-13,124,27);
        glow(c,d.tx,y,131,45,d.broken!=null?mint:tone,.55);
        c.restore();
      }else if(d.broken==null){
        const fade=clamp(1-(t-d.end)*2.1);
        haze(c,d.tx,d.y-14,126,69,fade*.56);
      }
      if(d.kind==='anchor')link(c,e,d,p);
      if(flying)wake(c,e,d,p);
    }
  }
  function shatter(c,e,d,age){
    const u=clamp(age/.41);
    if(u>=1)return;
    const tone=color[d.kind];
    c.save();c.translate(d.tx,d.y-26);
    c.globalAlpha=clamp((1-u)*2);
    if(d.spray){
      for(const v of d.spray){
        const x=v.x-d.tx,y=v.y+26;
        const a=clamp(u*3.35),b=clamp(u*1.37-.37);
        for(let i=0;i<5;i++){
          const lift=20+27*sin(i*1.49);
          const spread=(i-2)*7;
          const spot=t=>[x*t,(y+spread)*t-4*t*(1-t)*lift];
          const n=min(1,a*(1-i*.064)+u*.28);
          const [sx,sy]=spot(n),[ex,ey]=spot(max(b,n-.17));
          line(c,sx,sy,ex,ey,i===2?'#cbff9a':'#79e139b1',i===2?3.5:2.4);
          glow(c,sx,sy,33,27,'#bcff41',.52);
        }
      }
    }
    for(let j=0;j<10;j++){
      const s=j+1.23;
      c.save();c.translate((22+u*94)*sin(s*4),u*24-4*u*(1-u)*(48+38*cos(s*5)));
      c.rotate(s+u*j);
      path(c,[-3,-7,4,0,2,7,-4,4],j%3?'#3c5363':tone,'#b5ced3',1.25);
      c.restore();
    }
    c.restore();
  }
  function front(c,e,list){
    const t=e.time;
    c.save();c.lineJoin='round';c.lineCap='round';
    for(const d of list){
      const p=position(e,d);
      const fly=d.phase==='toss';
      if(d.phase==='spent'){shatter(c,e,d,t-d.end);continue;}
      const u=clamp(1-(d.until-t)/d.fuse);
      const activated=d.phase==='redirect';
      const tone=activated?mint:color[d.kind];
      const f=clamp(1-(t-(d.hit??-1))/.16);
      c.save();
      c.translate(p.x,p.y);
      if(fly){
        const s=.68+.32*p.u;
        c.scale(s,s);c.rotate(d.dir*(-.64+tau*(p.u-1))*(1-p.u));
      }else{
        const settle=clamp((t-d.land)/.17);
        c.scale(1+.12*sin(PI*settle),1-.18*sin(PI*settle));
        if(f>.001)c.rotate(sin(t*59)*.13*f);
      }
      if(d.kind==='serum')serum(c,t,u,fly);
      else if(d.kind==='anchor')anchor(c,t,u,fly,d.dir);
      else beacon(c,t,u,fly,activated);
      if(f>.001)glow(c,0,0,105,116,'#fff5de',f*.88);
      if(!fly&&!activated){
        for(const dir of [-1,1]){
          const x=dir*(42-3*sin(t*9)), y=-5;
          path(c,[x,y-6,x-6*dir,y,x,y+6],tone,ink,1.3);
        }
      }
      c.restore();
    }
    c.restore();
  }
  // The object in the palm and the one in flight share shape, angle
  // and scale at the instant they change ownership.
  function held(c,z,t){
    const a=z.ambush,p=z.deviceHand;
    if(a?.stage!=='wind'||p?.frame!==t||!a.kind)return;
    const u=clamp((t-a.at)/a.wind),s=.68*clamp(u*4.75);
    if(!s)return;
    c.save();
    c.lineJoin='round';c.lineCap='round';
    c.translate(p.x,p.y);c.scale(s,s);c.rotate((.49-1.13*u)*a.dir);
    if(a.kind==='serum')serum(c,t,0,true);
    else if(a.kind==='anchor')anchor(c,t,0,true,a.dir);
    else beacon(c,t,0,true,false);
    c.restore();
  }
  global.HuntPass={ground,front,held};
})(window);
