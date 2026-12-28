// A rail slug leaves a pressure trail and expanding compression rings.
// Plasma blooms at each contact. Keep both weapons readable at arm's length.
(function(global){
  'use strict';
  const clamp=k=>Math.min(1,Math.max(0,k));
  const tau=Math.PI*2;
  const {sin,cos}=Math;
  function beam(c,b){
    const fx=global.CombatSignals,low=global.VfxSystem.reduced;
    const k=clamp(b.life/b.maxLife),age=1-k;
    const v=k*k;
    const rail=b.isRailgun, tone=rail?'#329aff':'#ce36ff', rim=rail?'#aaf4ff':'#ffb9ee';
    const dx=b.x2-b.x1,dy=b.y2-b.y1;
    const width=Math.max(1,Math.hypot(dx,dy));
    const bright=clamp(k*(low?.83:1));
    c.save();c.translate(b.x1,b.y1);
    c.rotate(Math.atan2(dy,dx));
    c.globalCompositeOperation='lighter';
    c.lineCap='butt';
    const dash=(size,color,alpha)=>{
      c.globalAlpha=alpha;
      c.strokeStyle=color;c.lineWidth=size;
      c.beginPath();c.moveTo(0,0);c.lineTo(width,0);c.stroke();
    };
    // A soft edge from three narrow layers leaves the torsos visible.
    dash((rail?34:42)*(.55+v*.45),tone,bright*.16);
    dash((rail?17:23)*(.5+v*.5),tone,bright*.46);
    dash((rail?8:11)*(.33+v*.67),rim,bright*.57);
    dash(1.3+(rail?3.7:5.2)*v,'#fffbee',bright);
    c.lineJoin='round';
    c.lineCap='round';
    const span=Math.min(width,2350);
    if(rail){
      // A displaced air column follows the slug, not the shooter's recoil.
      for(let j=0;j<2;j++){
        c.strokeStyle=j?rim:tone;c.lineWidth=j?1.3:2.1;
        c.globalAlpha=(j?.55:.74)*bright;
        c.beginPath();c.moveTo(0,0);
        let i=1;
        for(let x=14-j*4;x<span;x+=25){
          const y=(8*sin(i*3.43+7*age+j)+4*sin(i*2.39+6*age))*clamp(x/86)*k;
          c.lineTo(x,y);i++;
        }
        c.lineTo(span,0);c.stroke();
      }
      for(let j=0,x=38+46*age;x<span-18;x+=j++?178:118){
        c.globalAlpha=.68*bright;
        c.strokeStyle=rim;c.lineWidth=1.5*k+.45;
        c.beginPath();c.ellipse(x,0,5+7*age,13+17*age,-.15,-1.23,1.56);c.stroke();
        c.globalAlpha=.45*bright;
        fx.streak(c,x-71,-9-age*17,x+5,-6-age*14,1.3,rim);
        fx.streak(c,x-47,5+age*7,x+4,10+age*11,1,tone);
      }
    }else{
      for(const sign of [-1,1]){
        c.globalAlpha=.53*bright;
        c.strokeStyle=rim;c.lineWidth=1.25+v*1.1;
        c.beginPath();c.moveTo(0,0);
        for(let x=10;x<span;x+=10){
          const y=sign*(6+age*9)*sin(x*.036-age*8)*clamp(x/80);
          c.lineTo(x,y);
        }
        c.lineTo(span,0);c.stroke();
      }
      for(let i=0,x=59+age*75;x<span;x+=127,i++){
        const d=19*sin(i*1.73+age*6);
        fx.glow(c,x,d*.43,83,39,tone,.39*bright);
        c.globalAlpha=.66*bright;
        fx.streak(c,x-39,d*.5,x,d,1.9*k,rim);
      }
    }
    const size=(rail?96:81)*(.55+.45*v);
    fx.glow(c,12,0,size*1.34,size,tone,.75*bright);
    c.globalAlpha=bright;
    for(let i=0;i<6;i++){
      const a=i*tau/6+age*.75, r=8+v*(i%2?34:19);
      fx.streak(c,Math.max(-7,r*cos(a)),r*sin(a),3,0,2.4*v+.5,i%2?rim:tone);
    }
    c.restore();

    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<b.contacts.length;i++){
      const h=b.contacts[i];
      const color=h.shield?'#ffb740':tone;
      const end=h.stop?1:.64;
      fx.glow(c,h.x,h.y,102*end,148*end,color,v*end);
      c.globalAlpha=bright*end;
      const count=low?5:9;
      for(let j=0;j<count;j++){
        const a=2.31*j+1.338*i, r=(19+19*(1+sin(j*3.7)))*(1+age*.83)*end;
        const x=(h.stop?-cos(a):.69+.87*cos(a))*b.dir*r;
        const y=sin(a)*r*(.67+age)+31*age*age;
        fx.streak(c,h.x+x*age,h.y+y*age,h.x+x,h.y+y,1.2+v*1.2,j%2?rim:'#fff2d6');
      }
    }
    c.restore();
  }

  // Follow each individual body's ballistic lift and contact. Effects become
  // sparse after landing, even when one shot clears a whole row of guards.
  function remains(c,body){
    const p=Math.min(1,body.age/body.fallTime);
    if(p>=1)return;
    const type=body.energy,rail=type==='railgun',plasma=type==='plasma';
    if(rail&&p>.66)return;
    const fx=global.CombatSignals;
    const fall=clamp((type==='tesla'?(p-.12)/.70:p/.82));
    const tilt=(rail?fall*(1.34-.34*fall):fall*(.2+.8*fall))*1.55;
    const lift=(body.jumpZ||0)*(1-fall)**2+(body.lift||0)*4*fall*(1-fall);
    const side=body.fallDir;
    const height=body.type==='hound_z'?43:Math.min(90,body.height*.57);
    const x=body.x+side*height*sin(tilt), y=body.y-height*cos(tilt)-lift-6;
    const k=1-p;
    const seed=body.phaseSeed;
    c.save();c.translate(x,y);c.scale(side,1);c.globalCompositeOperation='lighter';
    if(rail){
      c.globalAlpha=k*.64;
      for(let i=0;i<4;i++){
        const d=(i-2)*19+4*sin(11*p+i);
        fx.streak(c,-89-i*16,d-18*p,12,d,1.1*k+.38,i%2?'#beeaff':'#449eff');
      }
    }else if(plasma){
      fx.glow(c,0,0,132,119,'#b535ff',k*.47);
      for(let i=0;i<8;i++){
        const a=i*4.32+seed;
        const dx=32*cos(a)-71*p;
        const dy=28*sin(a)-69*p;
        c.globalAlpha=k*.77;
        fx.streak(c,dx+18,dy+13,dx,dy,2.2,i%2?'#ed93fa':'#ffcb8d');
      }
    }else{
      fx.glow(c,0,0,137,103,'#29bded',k*.45);
      c.rotate(tilt);
      const hops=Math.floor(body.age*22);
      for(const s of [-1,1]){
        c.beginPath();c.moveTo(0,-54);
        for(let j=0;j<7;j++){
          c.lineTo(s*(17+16*sin(hops*3+j*4.71+seed)+8*cos(j*2.11)),j*16-46);
        }
        c.strokeStyle='#4587ef';c.lineWidth=4;c.globalAlpha=k*.69;c.stroke();
        c.strokeStyle='#d2ffff';c.lineWidth=1.3;c.globalAlpha=k;c.stroke();
      }
    }
    c.restore();
  }
  global.EnergyPass={beam,remains};
})(window);
