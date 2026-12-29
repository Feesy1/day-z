(function(global){
  'use strict';
  const {min,max,sin,cos,PI}=Math;
  const metal=['subway','reactor','factory','industrial'];
  let soft;
  function stamp(){
    if(soft)return soft;
    const c=document.createElement('canvas');
    c.width=192;c.height=42;
    const b=c.getContext('2d');
    b.scale(96,21);
    const r=b.createRadialGradient(1,1,0,1,1,1);
    r.addColorStop(0,'rgba(8,5,13,.95)');
    r.addColorStop(.47,'rgba(10,8,18,.74)');
    r.addColorStop(1,'rgba(9,8,21,0)');
    b.fillStyle=r;b.fillRect(0,0,2,2);
    return soft=c;
  }
  // The hero, foes and road share one footprint. Project a loose shadow
  // under the airborne hips, then tighten it along the settling shoulders.
  function shadow(ctx,e,b,t){
    const dog=b.type==='hound_z',h=b.bossId?b.height:dog?86:146;
    const dir=b.restDir||b.fallDir||1;
    const v=min(1,t/.82);
    const air=max(0,(b.jumpZ||0)*(1-v*v)+4*(b.lift||0)*v*(1-v));
    const fall=sin(v*v*(2-v)*PI*.5);
    if(v<1&&(e.shore||e.journey?.ferry))global.GroundContact.falling(ctx,e,b,fall,air);
    const x=b.x+(dog?4:dir*h*.23*fall), y=b.y+3+fall*(b.impact?.lead||0)*2;
    const w=dog?68:h*(.31+.416*fall)+min(22,air*.31);
    const height=10+min(8,air*.085)+fall*3;
    ctx.globalAlpha=(.73-.0037*min(130,air))*min(1,b.life*5);
    ctx.drawImage(stamp(),x-w,y-height,w*2,height*2);
  }

  // A low fan breaks on the actual landing frame. The particles are
  // sampled from flight time, so neither the simulation RNG nor audio
  // changes if a device draws only every second frame.
  function strike(ctx,e,b){
    const age=b.age-b.landedAt;
    if(!(age>=0&&age<.34) || b.bossId)return;
    const reduced=global.VfxSystem.reduced;
    const wet=!!global.GameData.BIOMES[e.biomeKey]?.rain || e.biomeKey==='suburbs'||!!e.shore;
    const steel=!!e.rail || (!wet && metal.includes(e.biomeKey));
    const energy=b.energy==='railgun'||b.energy==='plasma';
    const color=energy ? (b.energy==='plasma'?'#ffb4ed':'#b8f5ff') :
      steel ? '#ffce80' : wet ? '#c1e4f6' : '#f0d7b6';
    const x=b.landingX,y=b.y+3;
    const seed=b.phaseSeed||0;
    const power=(b.impact?.power||.54)*(b.heavy?1:.76);
    const u=min(1,age/(reduced?.205:.34));
    const weight=(1-u)*(reduced?.68:.84);
    if(u>=1)return;
    ctx.save();ctx.translate(x,y);
    ctx.scale(b.fallDir||1,1);
    ctx.strokeStyle=color;ctx.fillStyle=color;
    ctx.globalAlpha=weight*(.57+power*.4);
    if(wet){
      ctx.beginPath();
      const r=28+u*(56+48*power);
      ctx.ellipse(0,0,r,r*.122,0,.19,1.56);
      ctx.moveTo(r*.79*cos(1.86),r*.149*sin(1.86));
      ctx.ellipse(0,0,r*.79,r*.149,0,1.86,3.55);
      ctx.lineWidth=1.6-u;
      ctx.stroke();
    }
    const n=reduced?4:(b.heavy?12:7);
    for(let i=0;i<n;i++){
      const side=i%2?-1:1;
      const a=.5+.5*cos(seed+7.13*i);
      const t=u*(.95+.58*a);
      if(t>=1)continue;
      const q=sin(seed*2.7+1.85*i);
      const dx=side*((23+q*12)+(29+40*a+32*power)*t)+27*t*power;
      const height=(5+power*7+(q+1)*6);
      const dy=-4*height*t*(1-t)+a*8-2;
      ctx.globalAlpha=weight*(.72+.21*q);
      if(wet || steel || energy){
        ctx.beginPath();
        ctx.moveTo(dx,dy);
        ctx.lineTo(dx-side*(3+power*6)*(1-t),dy+(1-t*2)*4);
        ctx.lineWidth=(steel?1.45:2.1)-t*.75;
        ctx.stroke();
      }else{
        const r=(.9+power+a)*(1-t*.58);
        ctx.fillRect(dx,dy,2*r,r);
      }
    }
    ctx.restore();
  }
  function draw(ctx,e,left,right){
    if(!e.corpses?.length)return;
    ctx.save();
    for(const c of e.corpses){
      if(c.waterFlight||c.x<left-80 || c.x>right+80)continue;
      shadow(ctx,e,c,min(1,c.age/(c.fallTime||.47)));
      if(c.landed)strike(ctx,e,c);
    }
    ctx.restore();
  }
  global.Landing={draw};
})(window);
