// Pigment is baked from the painted cocoon, keeping the original highlights
// and black ink. Tendons, support ribs and floor vents move independently.
(function(global){
  'use strict';
  const skins=new WeakMap();
  const palette={
    grave:['#883251','#fe9441','#ffd879'],
    spore:['#527932','#aadd36','#faff98'],
    shell:['#535865','#bbac8c','#fff0ad'],
    forge:['#752122','#ff6c17','#ffda6f'],
    reactor:['#982641','#ff3132','#ffb33a'],
    vent:['#2c667a','#3ce2b2','#ccffdc'],
    feed:['#493970','#a380ff','#ffd5fe']
  };
  const pigment={
    spore:[102,148,60,205,252,95],shell:[112,112,119,255,177,71],
    forge:[137,51,36,255,155,27],reactor:[240,49,53,255,109,66],
    vent:[39,148,150,78,251,178],feed:[86,71,160,197,135,255]
  };
  const tau=Math.PI*2;
  const {sin,cos,min,max}=Math;
  const clamp=k=>max(0,min(1,k));
  const ink='#170f23';
  const fx=()=>global.CombatSignals;
  function skin(n,img){
    const type=n.root?.type, mix=pigment[type];
    if(!mix||!img?.width)return img;
    let group=skins.get(img);
    if(!group){group={};skins.set(img,group);}
    if(group[type])return group[type];
    const c=document.createElement('canvas'),w=c.width=img.width,h=c.height=img.height;
    const g=c.getContext('2d');
    g.drawImage(img,0,0);
    try{
      const data=g.getImageData(0,0,w,h),a=data.data;
      for(let i=0;i<a.length;i+=4){
        if(!a[i+3])continue;
        const v=a[i],u=a[i+1],b=a[i+2];
        const shade=clamp((v-33)/132)*.89;
        const patch=clamp((u-b*.5-25)/49);
        const lum=clamp(v/191)*(.82+.21*u/90);
        const gloss=clamp((u-72)/128)*clamp(b/121)*151;
        for(let j=0;j<3;j++){
          const base=mix[j]+(mix[j+3]-mix[j])*patch;
          a[i+j]=a[i+j]*(1-shade)+shade*(base*lum+gloss);
        }
      }
      g.putImageData(data,0,0);
    }catch(_){return group[type]=img;}
    return group[type]=c;
  }
  function dot(c,x,y,rx,ry,col,ang=0,line=0){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,ang,0,tau);c.fill();
    if(line){c.lineWidth=line;c.strokeStyle=ink;c.stroke();}
  }
  function tendon(c,dx,dy,p,t,w,stretch){
    // Cubic centerline shared by the outline, muscle and moving impulse.
    const a=dx*.49,b=dy*.18-21-9*sin(8*t),
      d=dx*.64,e=dy+stretch+sin(7*t+2)*7;
    c.lineCap=c.lineJoin='round';
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(a,b,d,e,dx,dy);
    for(let i=0;i<3;i++){
      c.lineWidth=i===0?w+3:i===1?w:w*.27;
      c.strokeStyle=i===0?ink:p[i-1];c.stroke();
    }
    const u=(t*1.72)%1, q=1-u, x=3*q*q*u*a+3*q*u*u*d+u*u*u*dx,y=3*q*q*u*b+3*q*u*u*e+u*u*u*dy;
    fx().glow(c,x,y,66,54,p[1],.67);
    dot(c,x,y,6,3,p[2]);
  }
  function cord(c,n,t){
    const r=n.root;
    if(!r.awake||!r.host)return;
    const u=r.cut==null?0:clamp((t-r.cut)/.28);
    if(u>=1)return;
    const side=r.side;
    const x=(r.cut==null?r.host.x:r.endX)-n.x;
    const y=r.cut==null?-(r.host.jumpZ||0)-min(91,r.host.height*.54):-r.endH;
    c.save();c.translate(n.x+side*42,n.y-45);
    const p=t<n.weakUntil?['#498242','#8be951','#f9ffdc']:palette[r.type];
    const lean=1-u*u;
    const lift=109*sin(u*Math.PI);
    const dx=(x-side*42)*lean,dy=(45+y)*lean-lift;
    c.globalAlpha=1-u*.48;
    tendon(c,dx,dy,p,t,9,47);
    if(Math.abs(x)>110){
      c.translate(0,-16);
      tendon(c,dx+8*lean,dy+7,p,t+.8,4,77);
    }
    c.restore();
  }

  function organ(c,n,t){
    const r=n.root;
    if(!r)return;
    const p=palette[r.type],breathe=sin(5*t+n.pulsePhase);
    const live=r.cut==null?1:1-clamp((t-r.cut)/.55);
    const flash=clamp(1-(t-r.flash)*6);
    const calcified=r.type==='shell'||r.type==='feed';
    c.save();
    c.lineJoin=c.lineCap='round';
    if(calcified || r.type==='reactor'){
      for(const s of [-1,1]){
        c.save();c.scale(s,1);
        for(let j=0;j<3;j++){
          const x=58-5*j,y=-51-36*j;
          c.save();
          c.translate(x,y);
          c.rotate(-(j-1)*.18+.13*breathe+.56*(1-live));
          const f=1-.28*j;
          c.scale(f,1-.08*j);
          c.fillStyle=calcified?'#262339':'#7a403e';
          c.strokeStyle=ink;c.lineWidth=3.3;
          c.beginPath();c.moveTo(-2,17);c.lineTo(-7,-8);
          c.quadraticCurveTo(10,-16,28,-42);c.quadraticCurveTo(32,-14,19,3);
          c.lineTo(13,11);c.closePath();c.fill();c.stroke();
          c.fillStyle=calcified?'#737488':'#ad764e';
          c.beginPath();c.moveTo(-5,-6);c.quadraticCurveTo(7,-8,26,-37);
          c.lineTo(20,-19);c.lineTo(2,2);c.closePath();c.fill();
          c.strokeStyle='#cdbea0';c.lineWidth=1.6;
          c.beginPath();c.moveTo(10,-16);c.lineTo(25,-35);c.stroke();
          dot(c,5,4,6,5,p[1],0,2);
          dot(c,3,2,2,1.3,p[2]);
          if(live>.01)fx().glow(c,8,2,41,33,p[1],.46*live+.35*flash);
          c.restore();
        }
        c.restore();
      }
    }else if(r.type==='spore'||r.type==='vent'){
      for(let j=0;j<7;j++){
        const a=tau*(j+.53)/7;
        const x=-2+54*cos(a),y=-96+57*sin(a),v=6+2.7*sin(j*6.35+t*3.2);
        dot(c,x,y,v+1,v*.84,p[0],a,1.9);
        dot(c,x-1,y-2,v*.73,v*.48,p[1],a);
        dot(c,x-3,y-3,2,1.5,p[2]);
      }
    }else if(r.type==='forge'){
      fx().embers(c,12,-100,fx().amber,t,55);
      for(const s of [-1,1]){
        c.save();c.scale(s,1);c.translate(37,-68);
        tendon(c,6,-74,p,t+.3,6,18);c.restore();
      }
    }
    if(live>.01 && r.awake){
      const size=live*(1-.84*n.open);
      c.save();c.translate(10,-109);
      const shell=calcified?'#37334c':p[0];
      const rim=calcified?'#b3ac9d':p[1];
      // The ribs curl around the core in opposing pairs. The seam between
      // each pair widens as the cord unravels and the core shines through.
      for(const s of [-1,1]){
        c.save();c.scale(s,1);
        for(let j=0;j<3;j++){
          c.save();
          const f=1-.12*Math.abs(j-1);
          c.translate(25+(1-size)*13,-27+j*23+breathe*1.1);
          c.rotate(.15*(j-1)-(1-size)*.58);
          c.scale(size*f,f);
          c.fillStyle=shell;c.strokeStyle=ink;c.lineWidth=2.2;
          c.beginPath();c.moveTo(6,7);
          c.bezierCurveTo(-3,4,-21,5,-25,19);
          c.bezierCurveTo(-26,-6,-10,-16,11,-14);
          c.quadraticCurveTo(22,-6,6,7);c.closePath();c.fill();c.stroke();
          c.beginPath();c.moveTo(-22,8);c.quadraticCurveTo(-14,-9,10,-11);
          c.lineWidth=2.1;c.strokeStyle=rim;c.stroke();
          dot(c,5,-5,4,3.8,rim,0,1.3);
          dot(c,4,-6,1.4,1.1,p[2]);
          c.restore();
        }
        c.restore();
      }
      c.restore();
      if(flash>0)fx().glow(c,0,-103,126,150,p[2],.54*flash);
    }
    if(r.arm){
      const k=clamp((t-r.alarm)/(r.fire-r.alarm));
      c.globalCompositeOperation='lighter';
      fx().glow(c,0,-46,202,99,'#ff401e',.27+.54*k);
      for(let i=0;i<5;i++){
        const a=i*16-32,h=(1-k)*(27+i%2*43);
        fx().streak(c,a*2,-18-h,a,-23,k*3,p[2]);
      }
    }
    c.restore();
  }
  function fan(c,n,t,p){
    const r=n.root;
    c.save();c.translate(n.x,n.y-1);c.scale(1,.26);
    dot(c,0,0,144,131,ink);
    dot(c,0,0,126,121,'#2f4249',0,4);
    c.save();c.rotate(t*4.8);
    for(let i=0;i<8;i++){
      c.rotate(tau/8);
      dot(c,71,14,55,24,'#74828c',-.29,3);
      dot(c,86,8,38,5,'#829ea1',-.24);
    }
    c.restore();
    for(let j=-4;j<=4;j++){
      const x=j*26;
      const len=Math.sqrt(131*131-x*x);
      c.fillStyle=ink;c.fillRect(x-6,-len,10,len*2);c.fillStyle='#485259';c.fillRect(x-4,-len,7,len*2);
    }
    c.restore();
    if(!r.air)return;
    const flow=r.cut!=null?1:-1;
    c.save();c.translate(n.x,n.y);c.globalCompositeOperation='lighter';
    for(let i=0;i<14;i++){
      const s=i%2?1:-1,u=(i*.618+t*1.9)%1, v=flow>0?u:1-u;
      const x=s*(95+v*273),y=-14-121*(i*.273%1)*v;
      c.globalAlpha=.72*sin(u*Math.PI)*clamp(r.air*4);
      fx().streak(c,x-56*flow*s,y+14*flow,x,y,2.4,p[2]);
    }
    c.restore();
  }

  function draw(c,n,t){
    const r=n.root;
    if(!r)return;
    const p=palette[r.type];
    const age=t-n.removedAt;
    if(!n.destroyed||age<1.6){
      c.save();
      const f=n.destroyed?clamp(1-age/1.6):1;
      c.globalAlpha=f;
      if(r.type==='vent')fan(c,n,t,p);
      c.translate(n.x,n.y);
      for(const s of [-1,1]){
        c.save();c.scale(s,1);
        // Long shadows settle into the road before the silk retracts.
        dot(c,71,4,111*f,9,'#0e0716a1');
        c.translate(32,-12);
        tendon(c,143*f,14,p,t*n.id*.05+t,6,11);
        c.translate(-3,-8);
        tendon(c,107*f,38,p,t+.4,4,21);
        c.restore();
      }
      c.restore();
      cord(c,n,t);
    }
    if(r.arm){
      const k=clamp((t-r.alarm)/(r.fire-r.alarm));
      const spit=r.type==='spore';
      const x=spit?r.aim:n.x+r.dir*200;
      fx().ground(c,x,n.y+3,spit?73:201,k,t);
    }
    const a=r.pulse;
    if(!a)return;
    const col=a.friendly?'#5effd7':p[1];
    c.save();c.translate(a.x,n.y);c.scale(a.dir,1);
    const k=clamp((1.82-a.age)*4);
    c.globalAlpha=k;
    dot(c,-19,-2,56,9,'#1c0c16a6');
    c.save();c.globalCompositeOperation='lighter';
    fx().glow(c,-36,-13,216,44,col,.82);fx().glow(c,0,-38,119,127,col,.81);
    for(let j=0;j<9;j++){
      const y=-13-j*5-sin(26*t+j)*7;
      fx().streak(c,-61-j*11,y-4,9,y,j%2?1.55:2.5,col);
    }
    c.restore();
    for(let j=0;j<4;j++){
      const x=-58+j*18,h=36+j*7+sin(t*26+j)*11;
      c.fillStyle=col;c.lineWidth=1.9;c.strokeStyle=ink;
      c.beginPath();c.moveTo(x,-3);c.quadraticCurveTo(x+5,-22,x+20,-h);
      c.lineTo(x+24,-6);c.lineTo(x+15,-13);c.closePath();c.fill();c.stroke();
      fx().streak(c,x+8,-7,x+19,-h+6,3,a.friendly?'#f3ffff':'#ffeba0');
    }
    c.restore();
  }
  global.RootsPass={skin,draw,organ};
})(window);
