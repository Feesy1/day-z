// Flames and the luminous pressure front pass behind the actors. Only the
// sparks, twisting scraps and brief contact flash cross their silhouettes.
(function(global){
  'use strict';
  const sin=Math.sin,cos=Math.cos,pi=Math.PI;
  const clamp=k=>Math.min(1,Math.max(0,k));
  const signals=()=>global.CombatSignals;
  const colors={
    fuel:   {rgb:[1,.46,.12],hot:'#ffb53b',light:'#fff2a1',glow:'#ff5421'},
    shell:  {rgb:[1,.64,.19],hot:'#ff9f3b',light:'#fff4bb',glow:'#ff5922'},
    plasma: {rgb:[.72,.23,1],hot:'#e879ff',light:'#fff0ff',glow:'#962aff'},
    arc:    {rgb:[.14,.79,1],hot:'#64ddff',light:'#d7ffff',glow:'#117eff'}
  };
  const color=ex=>colors[ex.kind]||colors.shell;
  const light={x:0,y:0,power:0,radius:1,tint:colors.fuel.rgb};

  // The same impulse drives the normal maps, road shader and prop edges.
  function frame(e){
    light.power=0;
    const fx=global.VfxSystem;
    for(const a of fx.explosions){
      const age=a.maxLife-a.life;
      if(age>.30||a.x<e.cameraX-376||a.x>e.cameraX+e.viewWidth+376)continue;
      const w=a.kind==='cluster' ? .55:a.kind==='plasma' ? .76:1;
      const p=clamp(1-age/.30)**2*(.64+a.radius/213)*w*(fx.reduced ? .56:1);
      if(p<=light.power)continue;
      light.power=p;
      light.x=a.x;
      light.y=a.y-19;
      light.radius=332+a.radius*.92;
      light.tint=color(a).rgb;
    }
  }

  // Three different lobed smoke volumes, each with a matching hot face.
  // Local fixed noise avoids both frame-to-frame flutter and gameplay RNG.
  const size=86;
  let atlas;
  function prepare(){
    if(atlas)return;
    const canvas=atlas=document.createElement('canvas'),s=size;
    const w=canvas.width=3*s;
    canvas.height=2*s;
    const c=canvas.getContext('2d'),img=c.createImageData(w,s*2),data=img.data;
    let seed=414521;
    const values=new Float32Array(64*64);
    for(let i=0;i<values.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      values[i]=seed/2147483648-1;
    }
    function noise(x,y){
      const X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y;
      const i=(Y&63)*64,j=((Y+1)&63)*64,l=X&63,r=(X+1)&63;
      const u=a*a*(3-2*a),v=b*b*(3-2*b);
      return (values[i+l]*(1-u)+values[i+r]*u)*(1-v)+(values[j+l]*(1-u)+values[j+r]*u)*v;
    }
    for(let k=0;k<3;k++){
      for(let y=0;y<s;y++)for(let x=0;x<s;x++){
        const u=(x+.5)/s*2-1,v=(y+.5)/s*2-1;
        const i=(y*w+x+k*s)*4,j=i+w*s*4;
        const nx=x*.068+k*13,ny=y*.064+k*5;
        const billow=noise(nx,ny);
        const curl=noise(nx*2.7+.25*billow,ny*2.7+billow);
        const detail=noise(nx*6.9,ny*6.5);
        const grain=billow*.31+curl*.14+detail*.055;
        const depth=1-u*u-v*v+grain;
        if(depth<.05)continue;
        // A broken ink edge, a dark rolling cap and a warm underbelly.
        const edge=clamp((depth-.18)*6);
        const l=clamp(.19-v*.21+depth*.24+.28*billow+.14*curl);
        data[j]=(21+l*65+clamp(v)*45)*(.58+.42*edge);
        data[j+1]=(23+l*52+clamp(v)*13)*(.53+.47*edge);
        data[j+2]=(33+l*53)*(.58+.42*edge);
        data[j+3]=clamp((depth-.11)*10)*clamp((1-u*u-v*v)*3.1)*227;
        const hot=clamp((depth+v*.21-.18)*1.18);
        const yellow=clamp((hot-.24)*2.36),white=clamp((hot-.73)*4);
        data[i]=148+clamp(hot*3.1)*107;
        data[i+1]=25+yellow*130+white*87;
        data[i+2]=7+yellow*21+white*132;
        data[i+3]=clamp((depth-.18)*5.7)*clamp((1-u*u-v*v)*4)*255;
      }
    }
    c.putImageData(img,0,0);
  }

  function smoke(c,a,t,low){
    prepare();
    const age=a.maxLife-a.life;
    const w=a.kind==='cluster' ? .57:a.kind==='shell' ? .77:.95;
    const n=low?Math.min(a.puffs.length,4):a.puffs.length;
    for(let i=n-1;i>=0;i--){
      const p=a.puffs[i];
      if(age<p.delay)continue;
      const u=clamp((age-p.delay)/(a.maxLife-p.delay));
      const growth=1-Math.pow(1-Math.min(1,u*2.34),3);
      const r=p.rad*w*(.41+growth*.77+u*.36);
      const x=p.ox*(.23+growth*.52)+p.vx*u*.79;
      const y=p.oy*(.53+growth*.53)+p.vy*u*.96-13*u*u;
      const alpha=clamp(1-u**1.5);
      const fire=clamp(1-u/.54);
      c.save();
      c.translate(x,y);
      c.rotate(sin(a.seed+i*5.36)*.95+u*(i%2 ? .97:-.95));
      const sx=(i%3)*size;
      if(u>.065){
        c.globalAlpha=clamp(u*4.5)*alpha*(low ? .76:.92);
        c.drawImage(atlas,sx,size,size,size,-1.23*r,-1.46*r,2.46*r,2.55*r);
      }
      if(fire>0){
        const scale=r*(.66+.73*fire);
        c.globalAlpha=clamp(fire*2.1);
        c.drawImage(atlas,sx,0,size,size,-scale,-scale*1.25,2*scale,2.35*scale);
      }
      c.restore();
    }
  }

  function ion(c,a,r,t,pal,low){
    const fx=signals(),n=low?3:6;
    const start=sin(t*pi*.83);
    c.save();
    c.globalCompositeOperation='lighter';
    fx.glow(c,0,0,r*(1.15+t),r*(1.15+t),pal.glow,.92*(1-t));
    for(let i=0;i<n;i++){
      const sign=i%2?-1:1;
      const phase=a.seed+i*2.4;
      const px=cos(phase)*r*.23,py=sin(phase)*r*.26;
      let x=0,y=0;
      c.globalAlpha=clamp((1-t)*1.52);
      for(let j=1;j<=7;j++){
        const q=j/7;
        const b=phase+sign*(t*.9+.36*q+.18*sin(39*t+i*3+j*5.4));
        const d=r*q*(.21+start*.85)*(.84+.2*sin(i+6.6));
        const nx=px*q+cos(b)*d,ny=py*q+sin(b)*d*.79;
        fx.streak(c,x,y,nx,ny,2.5*(1-q)+.85,pal.hot);
        x=nx;y=ny;
      }
      fx.glow(c,x,y,27,24,pal.hot,1-t);
    }
    c.restore();
  }

  function floor(c,a,ground,r,t,pal,low){
    const fx=signals(),dy=ground-a.y;
    if(dy<-20 || dy>r*1.65)return;
    const u=clamp(t/.54),reach=r*(1-(1-u)**3);
    const power=(1-u)*clamp(1.25-dy/329);
    c.save();
    c.translate(0,dy);
    c.globalCompositeOperation='lighter';
    fx.glow(c,0,5,r*2.63,r*.66,pal.glow,.82*power);
    fx.glow(c,0,18,r*.82,r*.86,pal.hot,.72*power);
    if(u<1){
      for(const sign of [-1,1]){
        const end=sign*reach,start=sign*reach*(.32+.46*u);
        c.globalAlpha=power;
        fx.streak(c,start,2,end,0,3.8*(1-u),pal.light);
        fx.streak(c,start*.79,11,end*.91,9,2*(1-u),pal.hot);
        fx.glow(c,end*.83,0,121,30,pal.hot,.51*power);
      }
      if(!low)for(let i=0;i<12;i++){
        const x=sin(a.seed*6+i*11)*r*.17;
        const y=i*5+9;
        c.globalAlpha=power*(.5-i*.036);
        fx.streak(c,x-r*.13,y,x+r*.23,y,1.3+1.6*sin(i*7)**2,pal.hot);
      }
    }
    c.restore();
  }

  function back(c,e,left,right){
    const fx=signals();
    for(const a of global.VfxSystem.explosions){
      if(a.x+337<left||a.x-337>right)continue;
      const low=global.__IS_MOBILE_DEVICE__ || global.ArtQuality?.level==='low';
      const pal=color(a),t=clamp(1-a.life/a.maxLife);
      const r=a.radius*(a.pierDrum ? .69:1);
      c.save();c.translate(a.x,a.y);
      if(t<.54)floor(c,a,e.groundY,r,t,pal,low);
      c.save();c.globalCompositeOperation='lighter';
      fx.glow(c,0,-12,r*2.7,r*2.2,pal.glow,clamp(1-t/.67)*.56);
      c.restore();
      if(a.kind==='plasma'||a.kind==='arc')ion(c,a,r,t,pal,low);
      else smoke(c,a,t,low);
      if(t<.39){
        c.globalCompositeOperation='lighter';
        const k=1-t/.39;
        fx.glow(c,0,-7,r*(.68+k*.82),r*1.22,pal.hot,.81*k);
        fx.glow(c,0,0,r*.98,r*.76,pal.light,k);
      }
      c.restore();
    }
  }

  // Heavy fragments follow the same arcs on every display. Each skips once
  // on the deck and continues to rotate for the short life of the effect.
  function scraps(c,a,ground,t,low){
    const n=low?4:8,dt=t*a.maxLife,dy=ground-a.y;
    const fx=signals(),g=921;
    c.save();c.lineWidth=1.3;
    for(let i=0;i<n;i++){
      const seed=i*7.837+a.seed;
      const vx=(i%2?-1:1)*(122+125*cos(seed)**2);
      const vz=133+238*sin(seed*2)**2;
      const hit=(vz+Math.sqrt(Math.max(0,vz*vz+2*g*dy)))/g;
      const tail=Math.max(0,dt-hit);
      const x=vx*(dt-tail*.61);
      let y=dt*(g*dt*.5-vz);
      if(tail>0)y=dy-Math.max(0,tail*((hit*g-vz)*.27-g*tail*.5));
      if(dy>0 && y>dy)y=dy;
      c.save();
      c.translate(x,y);
      c.globalAlpha=clamp((1-t)*5);
      if(tail>0&&tail<.07)fx.glow(c,0,0,18,14,'#ffb855',1-tail/.07);
      c.rotate(seed+(dt-tail*.5)*vx*.079);
      c.scale(1,.24+.81*Math.abs(sin(seed+dt*12)));
      c.fillStyle=i%3?'#1e2131':'#8c3928';c.strokeStyle=t<.21?'#ffc061':'#130f1e';
      c.beginPath();c.moveTo(-6,-1);c.lineTo(3,-4);c.lineTo(8,1);
      c.lineTo(2,2);c.lineTo(-2,4);c.closePath();c.fill();c.stroke();
      c.strokeStyle=t<.52?'#ff8b38':'#968678';
      c.beginPath();c.moveTo(-3,-1);c.lineTo(2,-3);c.lineTo(5,-1);c.stroke();
      c.restore();
    }
    c.restore();
  }

  function front(c,a,e){
    const pal=color(a),fx=signals();
    const low=global.VfxSystem.reduced || global.__IS_MOBILE_DEVICE__;
    const t=clamp(1-a.life/a.maxLife);
    const age=a.maxLife-a.life;
    const r=a.radius*(a.pierDrum ? .64:1);
    c.save();c.translate(a.x,a.y);
    if(a.kind==='fuel'||a.kind==='shell' && r>96)scraps(c,a,e.groundY,t,low);
    if(t<.58){
      c.globalCompositeOperation='lighter';
      const opacity=1-t/.58;
      const n=low?7:13;
      for(let i=0;i<n;i++){
        const k=a.seed*.57+i*2.39996,u=(1-opacity**2);
        const d=r*(.057+u*(.57+.48*sin(k*6)**2));
        const x=d*cos(k),y=-9+d*sin(k)*.69-112*age+252*age*age;
        if(y>e.groundY-a.y+13)continue;
        const length=opacity*(25+47*cos(k*8)**2);
        c.globalAlpha=opacity*(i%3 ? .91:.58);
        fx.streak(c,x-length*cos(k),y-length*sin(k)*.77,x,y,1.8+i%3,pal.hot);
        if(!low && i%3===0)fx.glow(c,x,y,24,16,pal.light,opacity);
      }
      const heat=clamp(1-age/.126);
      if(heat>0){
        c.globalAlpha=(low ? .48:.73)*heat;
        fx.glow(c,0,-7,r*.92,r*.76,pal.hot,.83);
        fx.glow(c,0,-4,r*.39,r*.32,pal.light,.96);
        fx.streak(c,-r*.51,0,r*.53,-3,r*.025*heat,pal.light);
      }
    }
    c.restore();
  }

  global.Detonation={prepare,frame,back,front,light};
})(window);
