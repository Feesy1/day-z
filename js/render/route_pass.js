// The same plank geometry draws the fixed rails and their loose pieces.
// Effects derive from simulation time, so pausing freezes broken wood in air.
(function (global) {
  'use strict';
  function poly(c,fill,pts,line=0) {
    c.fillStyle=fill;
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();c.fill();
    if(line){c.lineWidth=line;c.strokeStyle='#171821';c.stroke();}
  }
  function bolt(c,x,y){
    c.fillStyle='#24232b';c.beginPath();c.arc(x,y,3.8,0,Math.PI*2);c.fill();
    c.fillStyle='#c2b9a2';c.beginPath();c.arc(x-.3,y-.85,2.4,0,Math.PI*2);c.fill();
    c.fillStyle='#45424a';c.fillRect(x-1,y-.6,2,1.3);
  }
  function plank(c,side,blue) {
    c.save();c.scale(side,1);
    poly(c,blue?'#354652':'#70412d',[0,-12,60,-12,61,13,0,14,9,7,3,2,10,-4],2.7);
    poly(c,blue?'#83939b':'#cb8551',[0,-13,4,-17,56,-17,60,-13],1.7);
    c.fillStyle=blue?'#aabac4':'#ac6841';c.fillRect(10,-10,48,19);
    c.fillStyle=blue?'#26303b':'#723923';c.fillRect(9,8,50,3);
    c.fillStyle='#fff4c975';c.fillRect(8,-12,50,2);
    const signal=blue?'#68d4e4':'#ffc154';
    poly(c,'#22232c',[10,-10,57,-10,57,7,10,7]);
    for(let j=0;j<2;j++) {
      const x=11+20*j;
      poly(c,signal,[x,-10,x+11,-10,x+18,7,x+7,7]);
    }
    c.fillStyle='#f9ddaf7f';c.fillRect(15,-9,41,2);
    c.fillStyle='#282031ad';c.fillRect(17,2,21,1);c.fillRect(32,5,21,1);
    bolt(c,42,-2);
    c.restore();
  }
  function post(c,s,blue){
    c.save();c.scale(s,1);
    poly(c,'#2c303a',[22,-5,32,-46,45,-45,60,-6],2.6);
    poly(c,'#161b25',[29,-1,50,-7,68,-7,69,-2,52,5,30,5],2.7);
    poly(c,blue?'#5e7886':'#b77543',[29,-124,43,-125,52,0,35,0],2.8);
    poly(c,blue?'#364758':'#5d3527',[43,-125,48,-122,56,-3,52,0],1.3);
    poly(c,'#f1d8a287',[31,-122,34,-122,39,-4,36,-4]);
    c.fillStyle='#666672';c.fillRect(35,-15,17,5);
    c.fillStyle='#313039';c.fillRect(35,-10,17,4);
    c.restore();
  }
  function light(c,x,y,blue,level){
    const glow=global.GameRenderer._getGlowSprite(blue?'75, 203, 249':'255, 104, 22');
    c.save();c.globalCompositeOperation='lighter';
    c.globalAlpha=level*.8;c.drawImage(glow,x-48,y-41,96,82);
    c.globalAlpha=level*.38;c.drawImage(glow,-113,-14,226,39);
    c.restore();
  }
  function rail(c,h,time) {
    const blue=h.material==='cell', load=Math.min(1,h.strain/.82);
    c.save();c.translate(h.x,h.y+1);c.lineJoin='round';
    c.drawImage(global.GameRenderer._getSoftShadowSprite(),-98,-11,196,26);
    c.transform(1,0,-.065*load+(h.hitFlash>0?-.044:0),1,0,0);
    post(c,-1,blue);post(c,1,blue);
    for(let i=0;i<2;i++){
      c.save();c.translate(0,i===0?-97:-49);
      c.rotate((i===0?-.025:.05)+(i===0?1:-1)*load*.059);
      plank(c,-1,blue);plank(c,1,blue);
      if(!blue) {
        poly(c,'#cc8756',[-9,-12,12,-11,5,-4,12,1,6,6,10,11,-9,12,-6,4,-13,-5]);
        poly(c,'#62331f',[2,-12,8,-12,-1,0,3,-2,-5,8,0,-3,-5,-1]);
        c.fillStyle='#ebba79';c.fillRect(-6,-9,3,4);
      }
      c.restore();
    }
    if(blue){
      c.strokeStyle='#0c1521';c.lineWidth=7;
      c.beginPath();c.moveTo(-44,-95);c.bezierCurveTo(-52,-65,-24,-39,18,-57);c.stroke();
      c.strokeStyle='#91bace';c.lineWidth=2;c.stroke();
      poly(c,'#263744',[-22,-114,-15,-121,17,-121,22,-115,22,-39,-22,-39],3);
      c.fillStyle='#718fa2';c.fillRect(-20,-111,40,58);
      c.fillStyle='#203242';c.fillRect(-17,-108,34,52);
      c.fillStyle='#38a4c4';c.fillRect(-15,-106,30,48);
      poly(c,'#fff9ce',[4,-102,-11,-79,-2,-79,-6,-62,12,-87,3,-87,10,-102],2);
      for(let j=0;j<4;j++){c.fillStyle='#c1f5ff';c.fillRect(-15+j*8,-49,5,5);}
      light(c,0,-78,true,.56+.22*Math.sin(time*5));
    }else{
      const k=.48+.45*Math.sin(time*5+h.x);
      poly(c,'#232a36',[-54,-118,-49,-126,-25,-126,-20,-118,-20,-113,-54,-113],2.5);
      poly(c,'#9b3417',[-49,-126,-47,-140,-42,-144,-32,-144,-27,-139,-26,-126],2.3);
      c.fillStyle='#ff892a';c.fillRect(-46,-138,17,11);
      c.fillStyle='#fff99a';c.fillRect(-43,-139,6,10);
      light(c,-37,-135,false,k);
    }
    if(h.hitFlash>0 || h.hp<h.maxHp*.55){
      c.strokeStyle=h.hitFlash>0?'#fff3b7':'#170f14';c.lineWidth=2.2;
      c.beginPath();c.moveTo(-18,-110);c.lineTo(-26,-98);c.lineTo(-20,-99);c.lineTo(-29,-84);c.stroke();
    }
    c.restore();
  }
  function fragments(c,h,t,y){
    if(t>5.5)return;
    const blue=h.material==='cell', hard=h.brokenBy==='ram'||h.brokenBy==='dash';
    c.save();c.translate(h.x,y);
    c.globalAlpha=Math.min(1,(5.5-t)*2);
    for(let i=0;i<6;i++) {
      const dir=i%2 ? 1 : -1;
      const duration=.48+.042*i+(hard?.17:0);
      const age=Math.min(1,t/duration), stay=age>=1 ? Math.min(1,(t-duration)*4) : 0;
      const len=i<4?30:49, startY=i<2?97:i<4?49:66;
      const peak=hard?74+i*5:27+i*3;
      const distance=dir*(42+i*12)+(hard?106:29);
      const rot=(dir*(i<4?1:1.5)*Math.PI*2)*age*(2-age)+(i>=4?1.57:0)+dir*.095;
      const x=dir*32+distance*(age*.89+.11*age*(2-age))+(1-(1-stay)**2)*distance*.13;
      const bottom=Math.abs(Math.sin(rot+(i<4?0:Math.PI*.5)))*len;
      const dy=-startY*(1-age)-4*peak*age*(1-age)-(9+bottom)*age-8*Math.sin(stay*Math.PI)+i*.8;
      c.save();c.translate(x,dy);c.rotate(rot);
      if(i<4){c.translate(-30,0);plank(c,1,blue);}
      else{
        poly(c,blue?'#556376':'#975434',[-6,-49,5,-49,6,48,-5,48],2);
        c.fillStyle=blue?'#9db0bb':'#eda568';c.fillRect(-4,-48,3,94);bolt(c,0,-19);
      }
      c.restore();
    }
    c.restore();
  }
  function draw(c,e,l,r){
    for(const g of e.route.groups) {
      if(g.x+410<l || g.x-250>r)continue;
      if(g.rail?.triggered)fragments(c,g.rail,e.time-g.rail.brokenAt,e.groundY);
      for(const s of g.sleepers){
        if(s.ready)continue;
        const alpha=1-s.open;
        c.save();c.globalAlpha=.74;
        c.drawImage(global.GameRenderer._getSoftShadowSprite(),s.x-54,e.groundY-10,134+59*alpha,21);
        c.restore();
        const d=global.GameData.ZOMBIES[s.type];
        global.ZDPuppet?.queueZombie(s.type,{
          actor:s,x:s.x,y:e.groundY,height:(d.height || d.h || 148)*1.08,flipX:-s.facing,
          moving:false,hasArmor:s.hasArmor,walkDistance:0,stridePhase:s.phaseSeed,
          phaseSeed:s.phaseSeed,time:e.time,waking:s.open,fallDir:s.fallDir,
          settledBody:s.open===0?s:null,zOrder:-52
        });
      }
    }
  }
  global.RoutePass={draw,rail};
})(window);
