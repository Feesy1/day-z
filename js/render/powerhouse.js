// The coils float inside the three existing glass pipes. The neutralizer
// advances with the protected generator. Broken feeds leave dark coils on
// the last visit, including after a retry.
(function(global){
  'use strict';
  const D=global.District,V=global.Containment;
  const {path,oval,line,clamp,glow,mod}=D;
  const {sin,cos,PI}=Math;
  const pipes=[312,543,1020];
  const hot='#ff8537',cold='#81f6ed',red='#ff4430',edge='#251b2f';
  function disk(c,x,y,width,h,on,brilliant){
    const steel=on?'#783831':'#2e3842';
    c.fillStyle=edge;c.fillRect(x-width,y,width*2,h);
    oval(c,x,y+h,width,6,edge);
    c.fillStyle=steel;c.fillRect(x-width+1,y,width*2-2,h);
    oval(c,x,y+h,width-1,4.7,steel);
    line(c,x-width*.75,y,x-width*.75,y+h,on?'#bf6551':'#4d606a',2.2);
    oval(c,x,y,width,5.9,edge);
    oval(c,x,y-.3,width-1.6,4.4,on?'#a44730':'#4a545f');
    oval(c,x-1,y-.6,width*.83,2.7,on?brilliant:'#192535');
    c.save();c.beginPath();c.ellipse(x,y+h-5,width,6,0,0,PI);
    c.strokeStyle=on?brilliant:'#718185';c.lineWidth=1.5;c.stroke();c.restore();
  }
  function magnet(c,x,y,dir,on,brilliant){
    c.save();c.translate(x,y);c.scale(1,dir);
    c.fillStyle='#351e29';c.fillRect(-13,6,26,146);
    c.fillStyle=on?'#6a3132':'#3e424b';c.fillRect(-10,6,18,146);
    c.fillStyle='#c6a6918a';c.fillRect(-9,6,3,146);
    for(let i=0;i<3;i++)disk(c,0,11+i*14,28-4*i,8,on,brilliant);
    disk(c,0,0,18,7,on,brilliant);
    c.restore();
  }
  function arc(c,x,y,dy,amplitude,phase,colour,k){
    if(k<.005)return;
    const s=Math.floor(phase*24);
    c.save();c.globalAlpha=k;
    c.beginPath();c.moveTo(x,y);
    for(let i=1;i<13;i++){
      const u=i/13;
      const a=amplitude*sin(PI*u)*(.49*sin(11*u+phase)+.42*sin(i*84+s*54.3)+.33*cos(s*.14));
      c.lineTo(x+a,y+dy*u);
    }
    c.lineTo(x,y+dy);
    c.lineWidth=5.1;c.strokeStyle=colour+'55';c.stroke();
    c.lineWidth=2.2;c.strokeStyle=colour;c.stroke();
    c.lineWidth=.85;c.strokeStyle='#fffbcc';c.stroke();c.restore();
  }
  function neutral(c,x,k,t){
    if(k<.005)return;
    const h=k*257,level=360-h;
    c.fillStyle='#094057db';c.fillRect(x-60,level,120,h+11);
    glow(c,x,level+h*.5,130,h+2,'#21caff',.37);
    oval(c,x,level,57,6.9,'#73ffe9bb');
    glow(c,x,level,150,30,'#49fff4',.51);
    V.bubbles(c,x,level,108,h,t*.8,7,false);
  }
  function column(c,d,p,i){
    const x=pipes[i],t=d.t;
    if(x+p.x< -114||x+p.x>d.w+114)return;
    const index=mod(p.i*3+i,4);
    const on=d.shutdown<=index;
    const phase=t+1.6*i+mod(p.j,7);
    const age=t-d.run.trip;
    const trip=clamp(1-age*1.12);
    const warm=clamp(1-(t-d.run.charge)*1.13);
    const pulse=on?clamp(.24+.094*cos(phase*3.86)+.21*warm+.46*d.boost-.48*trip):0;
    const move=d.quiet?.32:1;
    const width=on?54+18*sin(phase*1.92*move)+trip*31-pulse*29:89;
    const centre=228+14*sin(.88*phase)*move;
    const cycle=clamp((d.purge-.07*i)*1.5);
    const level=d.purge>0?Math.max(cycle,d.injection*.54):d.injection*(on?.39:.89);
    const fluid=Math.max(d.neutral,level);
    const colour=fluid>(i+.5)/3?cold:'#ffb548';
    c.save();c.beginPath();c.rect(x-57,106,114,252);c.clip();
    if(on){
      c.fillStyle='#7e1d295f';c.fillRect(x-60,104,121,258);
      V.bubbles(c,x,123,110,219,t+.6*i,d.low?7:13,true);
    }else{
      c.fillStyle='#141e31ee';c.fillRect(x-60,104,121,258);
      glow(c,x,240,129,330,'#3488b0',.32);
    }
    magnet(c,x,centre-width,-1,on,colour);
    magnet(c,x,centre+width,1,on,colour);
    if(on){
      if(!d.reduced){
        arc(c,x,centre-width,width*2,28,phase,colour,.48+pulse*.45);
        if(!d.low)arc(c,x,centre-width,width*2,-45,phase*.83,colour,.41+pulse*.38);
      }else line(c,x,centre-width,x,centre+width,colour,2);
      glow(c,x,centre,112,3.8*width,'#ffb641',.34+pulse*.5);
      for(const sign of [-1,1]){
        glow(c,x,centre+width*sign,101,109,colour,.83);
        oval(c,x,centre+width*sign,6,5,'#fffaae');
      }
    }
    neutral(c,x,fluid,t);
    c.drawImage(V.wall(true),x-57,103,114,265);
    c.restore();
    glow(c,x,centre,226,344,colour,pulse*.57);
    glow(c,x,433,201,38,d.neutral>.63?cold:hot,pulse*.74);
    if(level>.06){
      glow(c,x,353-122*level,164,293*level,cold,.49*level);
      glow(c,x,412,276,88,cold,.62*level);
      if(!d.reduced && cycle>0 && cycle<1){
        arc(c,x,102,253-218*cycle,36,phase,'#95fffd',Math.sin(PI*cycle)*.71);
      }
    }
    if(!on||trip>.04||fluid>.42){
      D.haze(c,x,372-11*move*sin(t*2.7),185,75,.22+trip*.3);
    }
  }

  function bus(c,d){
    const n=d.shutdown;
    c.save();c.translate(819,142);
    for(let i=-1;i<=1;i+=2){
      line(c,i*43,-3,i*43,-172,edge,8);
      line(c,i*43-2,-3,i*43-2,-172,'#403441',2.1);
    }
    path(c,[-65,-17,-61,-22,61,-22,65,-17,65,21,-65,21],'#363543',edge,2.7);
    path(c,[-60,-15,60,-15,60,15,-60,15],'#141624','#625356',1.8);
    for(let i=0;i<4;i++){
      const x=-43+i*29;
      oval(c,x,0,11,11,'#484250');oval(c,x,0,9,9,'#0b1524');
      const working=i>=n;
      const cleared=d.purge>(i+1)*.172;
      const col=cleared?cold:working?red:'#518590';
      if(cleared){
        glow(c,x,0,45,43,cold,.74);
        oval(c,x,0,6.6,6.6,'#16aeab');oval(c,x-1,-1,4,4,'#affff0');
      }else if(working){
        glow(c,x,0,57,64,col,.7);
        oval(c,x,0,7.3,7.3,'#db3729');oval(c,x-1,-1,5.6,5.2,'#ffb756');
        oval(c,x-3,-3,2.1,2.3,'#ffd9a1');
      }else{
        line(c,x-5,5,x+5,-5,col,2);
        line(c,x+3,1,x+5,4,col,1.3);
      }
    }
    c.restore();
  }

  function facility(c,d,p){
    if(p.x>d.w+46||p.x+d.span< -50)return;
    const t=d.t;
    for(let i=0;i<3;i++)column(c,d,p,i);
    // The breaker panel belongs in front of the inspection hatch.
    for(const x of [133,816,655,35]){
      if(x===816&&mod(p.j,4)!==3)continue;
      const y=x===35||x===655?420:228;
      const col=d.neutral>.92||d.purge>.38?cold:red;
      const k=.48+.29*sin(t*3+p.i+x*.3)+.17*clamp(1-(t-d.run.charge));
      if(d.purge>.38)oval(c,x,y,8,7,'#8effea');
      glow(c,x,y,108,93,col,k);
      if(!d.reduced&&y===228){
        const z=sin(t*1.53+p.i);
        D.shaft(c,x,y,x+185*z,y+206,80,col,k*.61);
      }
    }
    const age=mod(t+mod(p.i,4),5.72);
    if(!d.reduced&&age<2.6){
      const k=sin(age*PI/2.6);
      D.haze(c,661+sin(age*3)*12,418-age*58,89+age*38,178,k*.48);
    }
  }
  global.SetPiece.cutFeedPanel=bus;
  function output(tile,light){
    if(this.purge>.04)return .084+.77*this.purge;
    return this.loss>mod(tile*3+light,4)?.085:this.power;
  }
  D.rooms.reactor=(c,d)=>{
    const boss=d.e.getActiveBoss();
    const end=d.e._finish;
    const final=d.m?.day===30;
    // The generator protected yesterday powers the coolant circuit. When
    // the heart stops, shut down the hot feeds before flooding the tubes.
    d.purge=final&&end?.duel?.final?clamp((end.time-.061)*1.19):0;
    d.injection=final?(d.purge>0?.96:boss?clamp(1-boss.hp/boss.maxHp):0):0;
    const feeds=final?(boss?.duel?.armorLoss??global.Roots.armorLoss(global.SaveManager))/20:0;
    d.shutdown=Math.max(feeds,Math.floor(d.purge*7.7));
    d.neutral=d.m?.type==='defend'?clamp(d.e.elapsed/(d.m.target||64)):0;
    d.boost=boss?.state==='beam_charge'||boss?.duel?.action==='reactor'&&boss?.stateTimer>0?1:0;
    const lighting=d.run.lighting??={output};
    lighting.loss=d.shutdown;
    lighting.power=.88+.12*d.boost-.48*clamp(1-(d.t-d.run.trip)*1.13);
    lighting.purge=d.purge;
    lighting.coolant=Math.max(clamp(1.44*d.neutral-.16),.43*d.injection,d.purge);
    lighting.loss=Math.min(4,lighting.loss);
    D.tiles(c,d,facility);
    D.drift(c,d,422,24,405,601,102,.14);
  };
})(window);
