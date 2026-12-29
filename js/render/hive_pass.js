(function(global){
  'use strict';
  function heart(g,n,t){
    const open=n.open||0, age=t-n.openingAt, beat=.5+.5*Math.sin(10*age);
    const wound=Math.min(1,(1-n.hp/n.maxHp)*1.6);
    if(wound<=0 && open<.01)return;
    g.save();
    g.translate(13,-113);
    g.rotate(.117);
    g.lineJoin='round';
    g.lineCap='round';
    const a=3*wound+16*open*(.94+.08*beat);
    // Fissures follow the curved shape of the parent sac.
    for(let i=0;i<5;i++){
      const side=i%2 ? 1 : -1;
      const cy=-23+i*12;
      const length=(wound*.61+.39*open)*(15+(i*11)%15);
      const x1=side*length, y1=cy+Math.sin(i*9+4)*8;
      g.strokeStyle='#4b1434';g.lineWidth=3.1;
      g.beginPath();g.moveTo(0,cy);g.lineTo(x1*.44,cy-5);
      g.lineTo(x1*.63,cy+4);g.lineTo(x1,y1);g.stroke();
      g.lineWidth=1.3;g.strokeStyle=open>.35?'#f4ef73':'#ffb661';g.stroke();
    }
    const cut=(w,h,colour,border)=>{
      g.beginPath();g.moveTo(0,-h);
      g.bezierCurveTo(-w*1.52,-h*.46,-w*1.14,h*.43,0,h);
      g.bezierCurveTo(w*.92,h*.4,w*1.55,-h*.24,0,-h);
      g.closePath();g.lineWidth=2.7;
      g.fillStyle=colour;g.fill();
      if(border){g.strokeStyle=border;g.stroke();}
    };
    cut(a+2,31+open*12,'#63203c','#310e28');
    cut(a,28+open*11,'#21152b','#d64355');
    if(open>.048){
      g.save();g.scale(open,open);
      cut(14,32,'#559636','#a5d752');
      cut(11,24+beat*2,'#bde764','#568a43');
      cut(5,17,'#feffbb');
      g.fillStyle='#fffee6';g.beginPath();g.ellipse(-6,-12,2.4,6,.22,0,Math.PI*2);g.fill();
      g.restore();
      for(let j=0;j<4;j++){
        const a=t*3+j*Math.PI*.5;
        g.fillStyle=j%2?'#ffffff':'#639b1c';g.beginPath();
        g.ellipse(6*Math.cos(a)-1,16*Math.sin(a)-3,1.8,3.3,a*.11,0,Math.PI*2);g.fill();
      }
      g.globalCompositeOperation='lighter';g.globalAlpha=(.36+.24*beat)*open;
      g.drawImage(global.GameRenderer._getGlowSprite('142, 246, 78'),-58,-85,116,161);
    }
    g.restore();
  }

  function ripple(g,n,t,l,r){
    const wave=n.ripple, end=wave.target;
    const sign=Math.sign(end.x-n.x);
    const x=end.x-(wave.arrival-t)*1060*sign;
    if(x<l-220 || x>r+220)return;
    const glow=global.GameRenderer._getGlowSprite('148, 228, 86');
    g.save();g.translate(x,n.y-1);g.scale(sign,1);
    g.globalCompositeOperation='lighter';
    g.globalAlpha=.6;g.drawImage(glow,-161,-18,203,32);
    g.globalAlpha=.85;
    for(let i=0;i<11;i++){
      const q=1-i/11;
      g.fillStyle=i%3?'#a1f680':'#fff79d';
      g.beginPath();g.ellipse(-i*15,-4+Math.sin(17*t+i*2.7)*6,12*q,2.4*q,0,0,Math.PI*2);g.fill();
    }
    g.restore();
  }

  // Split the actual painted shell along its seam. Both halves recoil away
  // from the core, rotate about the base and settle into the contact shadow.
  function husk(g,n,t,image) {
    if(!image?.width || t>2.8)return;
    const open=Math.min(1,t/.49), burst=open*(2-open);
    const alpha=1-Math.max(0,t-.86)/1.94;
    const w=178*image.width/image.height;
    g.save();g.translate(n.x,n.y);
    g.globalAlpha=alpha;
    g.drawImage(global.GameRenderer._getSoftShadowSprite(),-135,-12,270,27);
    for(const dir of [-1,1]){
      g.save();
      const f=dir>0 ? .98 : 1.12;
      g.translate(dir*(burst*42+(n.ruptured?14:3)*open),-4-4*open*(1-open)*32/f);
      g.rotate(dir*burst*f*.83);
      g.scale(1-burst*.5,1-burst*.41);
      g.beginPath();g.moveTo(-2,15);g.lineTo(4,-46);g.lineTo(-2,-76);g.lineTo(14,-105);
      g.lineTo(6,-135);g.lineTo(16,-196);g.lineTo(dir*142,-196);g.lineTo(dir*142,16);g.closePath();g.clip();
      g.drawImage(image,-w*.5,-172,w,178);
      g.restore();
    }
    if(t<.46){
      g.globalCompositeOperation='lighter';g.globalAlpha=Math.max(0,1-t/.46)*.83;
      const spr=global.GameRenderer._getGlowSprite(n.ruptured?'152, 242, 98':'255, 138, 69');
      g.drawImage(spr,-136,-167,272,210);
    }
    g.restore();
  }
  function draw(g,e,l,r,img){
    for(const n of e.nests){
      if(n.ripple)ripple(g,n,e.time,l,r);
      if(n.root?.pulse || (n.x>=l-760 && n.x<=r+760))global.RootsPass.draw(g,n,e.time);
      if(n.x<l-184 || n.x>r+184)continue;
      if(n.destroyed){
        if(n.removedAt!=null){
          if(global.Colony.supported(n))global.Colony.husk(g,n,e.time-n.removedAt);
          else husk(g,n,e.time-n.removedAt,global.RootsPass.skin(n,img));
        }
        continue;
      }
      const elapsed=e.time-n.flashAt;
      if(elapsed>=0 && elapsed<.3){
        const t=elapsed/.3, x=n.flashFrom+(n.x-n.flashFrom)*t;
        g.save();g.globalCompositeOperation='lighter';
        g.globalAlpha=.95-.53*t;
        g.drawImage(global.GameRenderer._getGlowSprite('178, 240, 98'),x-38,n.y-70-t*71,76,46);
        g.restore();
      }
    }
  }
  global.HivePass={heart,draw};
})(window);
