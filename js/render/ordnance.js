// Boss projectiles. Each contour is centred on its combat coordinate.
// The blue edge and reversed sparks show when a parry changed ownership.
(function(global){
  'use strict';
  const fx=global.CombatSignals;
  const ink='#110f1b',shine='#fffbd9';
  const low=()=>global.VfxSystem.reduced;
  const sat=x=>x<=0?0:x>=1?1:x;
  const geometry=new Map();
  function draw(c,path,paint,w=0,line=ink){
    let shape=geometry.get(path);
    if(!shape){shape=new Path2D(path);geometry.set(path,shape);}
    if(paint){c.fillStyle=paint;c.fill(shape);}
    if(w){c.lineWidth=w;c.strokeStyle=line;c.stroke(shape);}
  }
  function line(c,path,color,w){draw(c,path,null,w,color);}
  function shade(c,y0,y1,...colors){
    const g=c.createLinearGradient(0,y0,0,y1);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function shineAt(c,x,y,color,s){
    c.save();c.globalCompositeOperation='lighter';
    fx.glow(c,x,y,48*s,43*s,color,.69);
    fx.streak(c,x-18*s,y,x+13*s,y,1.36*s,shine);
    fx.streak(c,x-3*s,y-9*s,x+2*s,y+7*s,1.12*s,shine);
    c.restore();
  }

  // Draw only a short connection from the finished hand pose. Spinning
  // steel and slashes then travel independently, even if the boss turns.
  function release(c,p,color){
    const hand=p.owner?.toolTip;
    if(!hand || p.returned || p.flight>.21)return;
    const u=sat(p.flight/.21);
    c.save();
    c.globalCompositeOperation='lighter';
    c.globalAlpha=1-u;
    fx.glow(c,hand.x,hand.y,108,76,color,.75);
    fx.streak(c,hand.x,hand.y,p.x,p.y,12*(1-u)+2,color);
    if(!low())fx.streak(c,hand.x,hand.y-3,p.x,p.y,3,shine);
    c.restore();
  }

  function closing(p){
    if(!global.Duel.parryable(p))return false;
    const dx=p.x-global.GameEngine.player.x;
    return dx*p.vx<0 && Math.abs(dx)<212;
  }

  function flyingSteel(c,p,scale,color,flash){
    const fighter=p.owner;
    const tpl=global.ZDPuppet?._templates[fighter?.type];
    const spec=tpl?.rig?.costume&&tpl.rig.tool;
    const img=tpl?.parts.tool?.frontMat?.map?.image;
    if(!spec||!img)return false;
    const alpha=fighter.type==='alpha_butcher';
    const catchUp=p.returning&&!p.returned?sat((195-Math.abs(p.x-fighter.x))/132):0;
    const u=sat((p.flight||0)/.145)*(1-catchUp);
    const sc=fighter.height*.0108/scale;
    // The rotation centre is the thick part of the blade. Pull it close
    // to the collision radius once clear of the hand.
    const k=sc+(1.53-sc)*u*u*(3-2*u);
    const x=-spec.w*spec.piv[0]+(alpha?0:5.8);
    const y=-spec.h*spec.piv[1]+20;
    c.save();
    if(catchUp)c.rotate(-p.rot*(p.vx<0?-1:1)*catchUp);
    c.scale(p.returning&&!p.returned?k:-k,k);
    c.rotate(-tpl.rig.costume.tossPitch*(1-u));
    c.drawImage(img,x,y,spec.w,spec.h);
    c.restore();
    shineAt(c,13*k,-5*k,color,flash?.95:.53);
    return true;
  }
  function cleaver(c,p){
    if(p.castFrom){
      const pose=p.owner?._paintedPose;
      if(pose?.cast===p.castFrom.number&&pose.source?.time===global.GameEngine?.time&&
        pose.some(row=>row[0]===p.castFrom.key))return;
    }
    const boom=p.isBoomerangCleaver,back=p.returned;
    const flash=boom&&closing(p);
    const color=back?fx.frost:flash?'#ffcf32':boom?'#ff3e22':'#ff912e';
    release(c,p,color);
    const weapon=global.DayZBattle?.thrown(p);
    if(weapon){
      c.save();c.globalCompositeOperation='lighter';
      fx.glow(c,weapon.x,weapon.y,87,68,color,flash?.71:.37);
      if(!low()){
        c.translate(weapon.x,weapon.y);
        c.scale(weapon.flip,1);c.rotate(weapon.angle);
        draw(c,'M16 -26 C-34 -43 -52 28 -3 32 Q-31 13 -15 -9 Q-5 -19 16 -14Z',color+'95');
        draw(c,'M15 -28 C-8 -36 -32 -19 -32 5 Q-31 -26 15 -23Z',color);
      }
      c.restore();
      global.DayZBattle.paintThrown(c,p,weapon);
      shineAt(c,weapon.x,weapon.y-11,color,flash?.93:.42);
      return;
    }
    c.translate(p.x,p.y);
    const dir=p.vx<0?-1:1, k=boom?1.18:1;
    const turn=boom&&!p.returning&&!back?sat((p.age-.52)*5):0;
    c.scale(k*dir,k);
    if(!low()){
      c.save();c.globalCompositeOperation='lighter';
      fx.glow(c,0,0,89,82,color,.33+.5*turn);
      fx.streak(c,-64,-9,-8,-14,2.1,color);
      fx.streak(c,-37,24,-10,18,1.4,color);
      c.restore();
    }
    c.rotate(p.rot*dir);
    c.save();
    c.globalAlpha=low()?.54:.91;
    draw(c,'M16 -26 C-34 -43 -52 28 -3 32 Q-31 13 -15 -9 Q-5 -19 16 -14Z',color+'95');
    draw(c,'M15 -28 C-8 -36 -32 -19 -32 5 Q-31 -26 15 -23Z',color);
    draw(c,'M7 -28 Q-12 -30 -25 -15 Q-9 -28 12 -23Z',shine);
    c.restore();
    if(flyingSteel(c,p,k,color,flash))return;
    const steel=shade(c,-28,3,'#ebdfc8','#a6abbb','#5d637b','#30354b');
    draw(c,'M-12 -24 L11 -29 L19 -22 L16 -13 L13 -12 L15 -9 L10 -1 L-6 2Z',steel,3.8);
    draw(c,'M11 -27 L18 -22 L15 -14 L11 -13 L14 -9 L10 -2 L6 -2 L11 -16Z','#fff2c7');
    line(c,'M-7 -23 L9 -26 M-4 -21 L-7 -18 M-2 -15 L6 -22','#e5dfc8',1.45);
    draw(c,'M-7 -7 L-5 -16 L-1 -12 L5 -15 L4 -11 L8 -9 L9 -5 L8 -1 L-4 0Z',back?'#23699b':'#831f27');
    line(c,'M-6 -23 L-1 -5','#50505f',2);
    draw(c,'M-7 -1 L1 -2 L5 23 L-3 26 L-6 15Z','#733421',3.3);
    line(c,'M-4 4 L1 5 M-4 11 L2 12 M-3 18 L3 19','#d98b4e',1.9);
    draw(c,'M-7 0 L2 -2 L3 3 L-7 6Z M-4 22 L5 20 L6 24 L-3 27Z','#8899a6',1.6);
    draw(c,'M-7 -20 L-3 -21 L-2 -18 L-6 -17Z',ink);
    shineAt(c,15,-22,color,(flash?.99:.48)+turn*.89);
  }

  function hook(c,p){
    const weapon=global.DayZBattle?.thrown(p);
    if(weapon){
      const hand=p.owner?.deviceHand;
      if(hand&&!p.owner._dead){
        const x=weapon.x-weapon.flip*weapon.k*p.castFrom.axisX*Math.cos(weapon.angle);
        const y=weapon.y-weapon.k*p.castFrom.axisX*Math.sin(weapon.angle);
        fx.cable(c,hand.x,hand.y,x,y);
      }
      global.DayZBattle.paintThrown(c,p,weapon);
      shineAt(c,weapon.x,weapon.y-7,fx.amber,.51);
      return;
    }
    const hand=p.owner?.toolTip||{x:p.owner?.x,y:p.owner?.y-106};
    if(p.owner&&!p.owner._dead)fx.cable(c,hand.x,hand.y,p.x,p.y);
    c.translate(p.x,p.y);c.scale(p.vx<0?-1:1,1);
    c.rotate(low()?0:Math.sin(p.flight*19)*.083);
    const metal=shade(c,-21,11,'#edd19e','#c6d3e2','#646880','#32374c');
    draw(c,'M-15 -1 L4 -1 C21 -2 23 -18 13 -19 Q8 -18 7 -14 L13 -10 L-9 -8 Q-6 -25 9 -27 C35 -31 36 7 11 9 L-14 9Z',metal,3.5);
    line(c,'M-9 2 L4 1 C21 0 25 -15 17 -20 M-4 -16 L4 -22 L13 -24','#fff5d5',2);
    draw(c,'M-20 -3 L-9 -4 L-7 12 L-20 11Z','#623828',2.4);
    line(c,'M-18 -1 L-15 9 M-13 0 L-11 7','#ef9944',2.5);
    draw(c,'M-8 -9 L-4 -17 L2 -18 L0 -14 L6 -13 L11 -11Z','#ac1c24');
    shineAt(c,23,-14,fx.amber,.63);
  }

  function arc(c,p){
    const back=p.returned,turn=p.reverseAt>0?sat(1-p.reverseAt/.15):0;
    const flash=closing(p);
    const color=back?fx.frost:flash?'#ffac29':'#ff273d';
    const hot=back?'#a0fffb':flash?'#fff39c':'#ff8957';
    release(c,p,color);
    c.translate(p.x,p.y);
    if(back)c.rotate(Math.atan2(p.vy,p.vx));
    else c.scale(p.vx<0?-1:1,1);
    const age=p.flight;
    c.rotate((p.high?-.19:.1)+(low()?0:Math.sin(age*12)*.065)+turn*.55);
    c.save();
    c.globalCompositeOperation='lighter';
    fx.glow(c,0,0,87,139,color,.68);
    if(!low()){
      fx.glow(c,-32,0,135,68,color,.35);
      for(let j=0;j<7;j++){
        const f=(j*.413+age*(2.3+j*.24))%1;
        const y=(j-3)*11+Math.sin(j*23+f*7)*4;
        const x=-f*62-y*y*.009;
        fx.streak(c,x-15-f*18,y-f*5,x,y,(1-f)*1.6+.38,j%3?color:hot);
      }
    }
    c.restore();
    // Fork the pressure wave. The narrow, bright leading edge is at the
    // actual hit position, rather than a full blade ahead of the collision.
    draw(c,'M-49 -64 Q3 -39 7 -6 L12 -12 Q13 14 -14 37 L-4 34 L-46 60 Q-23 39 -19 27 L-29 31 Q-7 5 -33 -25 L-22 -23Z',
      back?'#005496a1':'#860521c4');
    draw(c,'M-36 -60 Q17 -25 7 4 Q3 30 -43 60 Q-16 35 -11 9 L-19 17 Q-4 -7 -28 -38 L-14 -30Z',color);
    draw(c,'M-30 -53 Q42 0 -29 49 Q25 -4 -30 -53Z',hot);
    draw(c,'M-26 -45 Q34 -2 -32 53 Q23 -1 -26 -45Z',shine);
    line(c,'M-9 -38 Q4 -25 9 -17 M-16 44 L-30 54',hot,1.8);
    shineAt(c,5,-11,color,low()?.53:.73+turn*.72);
  }

  // A faulty regulator rides the clone's crest. The casing pulls apart
  // at interception range. Three lit segments show its remaining charge.
  function regulator(c,p){
    const t=global.GameEngine.time;
    const active=global.Duel.charged(p);
    const open=active?sat((308-Math.abs(p.x-global.GameEngine.player.x))/48):0;
    const u=sat(1-p.hp/p.maxHp),flash=sat(1-(t-p.flashAt)/.12);
    c.save();c.translate(0,-37);
    c.rotate(p.flight*2.7);
    for(let i=0;i<3;i++){
      c.save();c.rotate(i*2.0944);c.translate(0,-open*7);
      draw(c,'M-23 -9L-19 -19L-5 -26L8 -26L21 -16L22 -8L13 -12L-9 -13L-16 -9Z',
        shade(c,-25,-7,'#e1c993','#776466','#3a2a3c'),2.55);
      line(c,'M-18 -16L-6 -22L8 -22L17 -16',u<(3-i)/3?'#ffe75c':'#402735',3.3);
      c.restore();
    }
    const hot=active?'#ffe881':'#ff6234';
    draw(c,'M-16 -3L-9 -14L7 -15L16 -4L13 10L0 17L-13 9Z','#7f301d',2.4);
    draw(c,'M-13 -2L-7 -11L6 -11L12 -3L9 8L0 13L-10 7Z',hot);
    draw(c,'M-6 2L3 -9L0 -2L6 -2L-4 10L-1 2Z',active?'#744021':'#ffd765');
    if(u>.3)line(c,'M-14 -7L0 0L-8 0L-4 13','#9b2516',1.8);
    if(u>.61)line(c,'M13 5L4 2L9 -2L7 -8','#9b2516',2);
    c.globalCompositeOperation='lighter';
    fx.glow(c,0,0,active?92:58,active?92:58,active?'#ff9b17':'#d83625',active?.61:.42);
    if(flash)fx.glow(c,0,0,64,64,'#ffffcd',flash);
    c.restore();
  }

  function wave(c,p){
    const back=p.returned;
    const glow=back?fx.frost:'#ff7919';
    const bright=back?'#8affff':'#ffd153';
    release(c,p,glow);
    c.translate(p.x,p.y);
    if(back)c.rotate(Math.atan2(p.vy,p.vx));
    else c.scale(p.vx<0?-1:1,1);
    const t=p.flight;
    c.save();c.globalCompositeOperation='lighter';
    if(!back)fx.glow(c,-35,41,194,41,glow,.87);
    fx.glow(c,-2,9,147,132,glow,.71);
    if(!low()){
      for(let j=0;j<11;j++){
        const f=(t*3+j*.317)%1,x=-19-f*108;
        const y=40-f*(24+8*j)+27*f*f;
        fx.streak(c,x-9-f*17,y-f*13,x,y,(1-f)*2.3+.38,j%2?glow:bright);
      }
    }
    c.restore();
    if(!back){
      for(let i=0;i<5;i++){
        const f=(t*(2.1+.06*i)+i*.413)%1;
        const h=4*f*(1-f);
        c.save();c.translate(-f*93,41-h*(14+i*6));
        c.rotate(i*2+f*8);c.scale(.7+.07*i,.7+.07*i);
        draw(c,'M-9 5 L-3 -7 L7 -4 L10 3 L-2 7Z','#47434d',2.4);
        draw(c,'M-9 5 L-3 -7 L7 -4 L-2 -3Z',bright);
        c.restore();
      }
    }
    draw(c,'M-55 40 L-18 17 L-30 17 L-4 -10 L-12 -11 L14 -49 L26 -28 L16 -16 L26 -14 L7 13 L14 16 L0 38Z',
      back?'#003c68':'#5f1420',2);
    draw(c,'M-56 38 L-13 14 L-22 14 L5 -11 L-5 -11 L19 -51 L17 -21 L13 -11 L21 -13 L4 12 L10 13 L-5 36Z',glow);
    draw(c,'M-45 38 L-8 12 L-11 10 L9 -6 L5 -14 L19 -50 L13 -11 L17 -10 L-2 16 L5 14 L-10 34Z',bright);
    draw(c,'M-32 40 L13 -15 L4 6 L-9 21 L-8 27Z M-2 18 L23 -16 L13 4Z M15 -41 L21 -55 L18 -21Z',shine);
    if(!back)fx.streak(c,-93,40,36,41,3,bright);
    if(p.waveCore&&!back)regulator(c,p);
    shineAt(c,-6,25,glow,.89);
  }

  function render(c,p){
    c.save();c.lineJoin='round';c.lineCap='round';
    if(p.isSpinningCleaver||p.isBoomerangCleaver)cleaver(c,p);
    else if(p.isButcherHook)hook(c,p);
    else if(p.isEnergySlash)arc(c,p);
    else wave(c,p);
    c.restore();
  }
  global.Ordnance={render};
})(window);
