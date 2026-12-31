(function(global){
  'use strict';
  const {sin,cos,hypot,min,max,abs,PI}=Math, tau=2*PI;
  const {glow,embers,ground,toxin}=global.CombatSignals;
  const ink='#192613', edge='#4e7808', green='#84be05', lime='#c8ed14', light='#ecff64', spec='#ffffd2';
  const sat=t=>max(0,min(1,t));
  const fract=x=>x-Math.floor(x);
  const small=()=>global.VfxSystem.reduced || global.__IS_MOBILE_DEVICE__;
  function ease(t){t=sat(t);return t*t*(3-2*t);}
  function dot(g,x,y,w,h,c,tilt=0) {
    g.beginPath();g.ellipse(x,y,w,h,tilt,0,tau);
    g.fillStyle=c;g.fill();
  }
  function finish(g,color,stroke,width) {
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
    g.fillStyle=color;g.fill();
  }
  function line(g,x,y,u,v,a,b,w,c){
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(u,v,a,b);
    g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
  // Lit on the upper side in world space regardless of which way the
  // shot travels. Smaller droplets have a dark rim so they survive glare.
  function bead(g,x,y,r,stretch=1,angle=0) {
    if(r<.38)return;
    const rx=r*stretch;
    dot(g,x,y,rx+.75,r+.76,ink,angle);
    dot(g,x,y,rx,r,green,angle);
    dot(g,x,y-r*.16,rx*.83,r*.71,lime,angle);
    if(r>1.3)dot(g,x-r*.22,y-r*.42,r*.42,r*.23,spec,-.36);
  }
  function pressure(g,z,time) {
    const a=z.spit,pose=z._paintedPose;
    if((!a && !(z.vent>0)) || !pose?.tank || !pose?.mouth)return;
    const [x,y]=global.Spitter.point(z,pose,'tank');
    const [mx,my]=global.Spitter.point(z,pose,'mouth');
    if(z.vent>0){embers(g,x,y-18,lime,time,25*z.vent);return;}
    if(a.released)return;
    const u=sat(a.elapsed/a.wind),v=ease((u-.12)/.76);
    const strength=(a.lob?.32+.66*u:.21+.39*u);
    g.save();
    g.globalCompositeOperation='lighter';
    glow(g,x,y,76,83,'#84cb07',strength*.66);
    glow(g,x-z.facing*4,y-13,36,35,'#d7f550',strength);
    for(let i=0;i<6;i++){
      const t=fract(i*.415+time*1.3+u*.44);
      g.globalAlpha=sin(t*PI)*strength;
      dot(g,x+5*sin(i*9+t*2)-z.facing*(t-.5)*8,y+18-34*t,1+t*1.5,1.3+t*1.9,spec);
    }
    g.globalAlpha=v;
    glow(g,mx,my,38,33,'#acfa10',.82);
    if(pose.strand){g.restore();return;}
    g.globalCompositeOperation='source-over';
    g.translate(mx,my);g.scale(z.facing,1);g.lineCap='round';
    const r=(a.lob?6.7:5.2)*v;
    const sag=(a.lob?13:9)*v*(1-ease((u-.74)/.26));
    const dx=r*.62+1.6*sin(time*12);
    if(sag>1){
      line(g,1,1,dx*.6,sag*.36,dx,sag,3.8,edge);
      line(g,1,1,dx*.6,sag*.36,dx,sag,2,lime);
      bead(g,dx,sag,1.1+v*1.1,1.4,1.5);
    }
    bead(g,r*.35,.7,r,1.22,-.1);
    bead(g,r*.87,2.4,r*.51);
    if(v>.25)dot(g,1,1,r*.48,r*.36,light);
    g.restore();
  }

  // The strand is a ribbon along the actual travelled arc. Its centre
  // stays continuous even as the leading droplet rounds the apex.
  function flight(g,e) {
    const t=e.time;
    const speed=max(.001,hypot(e.vx,e.vy)),s=e.lob?1:.73;
    // Only the high arc leaves a pool. Keep its full damage width visible
    // while the two highlights sweep towards the fixed landing point.
    if(e.lob){
      const u=sat(t/e.duration);
      ground(g,e.targetX,e.groundY+2,e.reach,u,t,toxin);
      // A moving reflection converges with the warning as the drop falls.
      const near=1-sat((e.groundY-e.y)/195);
      glow(g,e.x,e.groundY+2,74-34*near,16-7*near,light,.12+.56*near*near);
    }
    // On the handoff frame the leading drop is still part of the jet.
    if(!t&&e.strand)return;
    const length=min(t,.211,(55*s+6)/max(1,speed));
    const gravity=4*e.arc/(e.duration*e.duration);
    const rad=s*(6.1+8.8*ease(t/.082));
    const nx=-e.vy/speed,ny=e.vx/speed;
    const sign=e.vx<0?-1:1;
    g.save();g.translate(e.x,e.y);g.lineJoin='round';g.lineCap='round';
    glow(g,-6*ny,6*nx,rad*6.4,rad*6.4,'#94ec08',.5);
    if(length>.006){
      const samples=small()?10:17;
      const pts=[];
      for(let i=0;i<=samples;i++){
        const u=i/samples,b=length*u;
        const dy=e.vy-2*gravity*b,d=max(.001,hypot(e.vx,dy));
        const w=(sin(9*u-21*t)*3.6+sin(21*u-35*t)*2.3)*s*u;
        const x=-e.vx*b-w*dy/d,y=-e.vy*b+gravity*b*b+w*e.vx/d+5*u*u;
        const R=rad*(.8*Math.exp(-3.2*u)+.19*(1-u)+.12*sin(u*16-t*20)*sin(PI*u)+.044*sin(27*u-19*t)*sin(PI*u));
        pts.push([x,y,-dy*R/d,e.vx*R/d]);
      }
      const ribbon=(factor,off,color,outline)=>{
        g.beginPath();
        for(const [x,y,px,py] of pts)g.lineTo(x+px*(factor+off),y+py*(factor+off));
        for(let i=samples;i>=0;i--){
          const [x,y,px,py]=pts[i];g.lineTo(x+px*(off-factor),y+py*(off-factor));
        }
        g.closePath();finish(g,color,outline,3);
      };
      ribbon(1,0,edge,ink);
      ribbon(.77,-.105*sign,green);
      ribbon(.49,-.24*sign,lime);
      ribbon(.115,-.43*sign,light);
      // Stripped flecks lose speed relative to the main mass and then sag.
      if(t>.061){
        for(let i=0;i<3;i++){
          const [x,y,a,b]=pts[Math.round(samples*(.36+i*.215))];
          const side=i===1 ? -1 : 1;
          const size=rad*(.325-.065*i);
          bead(g,x+side*a*.94,y+side*b*.94,size,1.14,Math.atan2(-a,b));
        }
      }
      const count=small()?9:17;
      for(let i=0;i<count;i++){
        const q=fract(t*3.4+.618*i),lag=(.025+.206*q)*s;
        if(lag>t)continue;
        const spread=(i%2?-1:1)*(8+12*fract(i*.374)+3*sin(7*i))*sin(q*PI)*s;
        const dx=-lag*e.vx+nx*spread;
        const dy=-lag*e.vy+(gravity+340)*lag*lag+ny*spread;
        const r=s*(2.2+3.4*fract(i*.765))*(1-q*.7)*ease((1-q)*6)*ease(q*8);
        bead(g,dx,dy,r,1+.69*(1-q),Math.atan2(e.vy-2*(gravity+340)*lag,e.vx));
      }
    }
    // A soft-sided head with a translucent edge, suspended gas and a
    // broken reflection. Its small ripples don't change the hit area.
    g.save();
    const stretch=1+.09*sin(t*24)+.17*sat((speed-350)/440);
    g.rotate(Math.atan2(e.vy,e.vx));g.scale(rad*stretch,rad/stretch*sign);
    const wave=sin(29*t)*.087;
    g.beginPath();g.moveTo(-1.51,-.39);
    g.bezierCurveTo(-1.21,-.83,-.69,-.61+wave,-.39,-.9+wave);
    g.bezierCurveTo(.12,-1.23,.86,-.87,1.02,-.31);
    g.bezierCurveTo(1.25,.25,1.04,.94,.33,.92+wave);
    g.bezierCurveTo(.1,1.23,-.52,1.02,-.71,.76);
    g.quadraticCurveTo(-1.17,.69,-1.49,.37);
    g.bezierCurveTo(-.64,.52,-.73,-.51,-1.51,-.39);g.closePath();
    const body=g.createLinearGradient(0,-1.03,0,1.06);
    body.addColorStop(0,'#eaff45');body.addColorStop(.28,'#bde60d');
    body.addColorStop(.64,'#94cf04');body.addColorStop(1,'#477308');
    finish(g,body,ink,(e.lob?3.2:4.2)/rad);
    // Keep a bright leading edge on the faster, thinner chest shot.
    if(!e.lob){
      const glint=.5+.5*sin(18*t);
      line(g,.79,-.56,1.19,-.12,.91,.38,.14+.05*glint,spec);
    }
    dot(g,.07,-.12,.8,.67,'#c7eb09',.17);
    dot(g,.34,-.23,.47,.44,'#e6fb30');
    dot(g,-.62,-.09,.61,.3,lime,-.13);
    line(g,-.62,-.56,-.39,-.96,.28,-.78,.11,spec);
    dot(g,.58,-.54,.215,.106,spec,.56);
    dot(g,.82,-.23,.078,.071,spec);
    line(g,.69,.52,.27,.87,-.03,.62,.086,'#ecff4a');
    dot(g,-.43,.45,.16,.13,'#6d9d06');
    dot(g,-.46,.39,.09,.062,'#f1ff81');
    dot(g,.14,.21,.115,.098,'#fbff88');
    g.restore();
    if(t>.02){
      bead(g,-.86*rad*ny-.57*rad*nx*sign,.86*rad*nx-.57*rad*ny*sign,rad*.28);
      bead(g,-1.22*rad*ny+.38*rad*nx*sign,1.22*rad*nx+.38*rad*ny*sign,rad*.19);
    }
    g.restore();
  }

  // A small number of pooled, inked surfaces. Coordinates are expressed
  // in units of the 62px gameplay radius. The bright edge hugs that limit.
  const surfaces=[];
  function surface(variation){
    if(surfaces[variation])return surfaces[variation];
    const c=document.createElement('canvas'),s=3;
    c.width=164*s;c.height=64*s;
    const g=c.getContext('2d');
    g.scale(s,s);g.translate(82,31);g.lineCap='round';g.lineJoin='round';
    const rnd=k=>fract(sin(k*45.241+variation*38.85)*27437.365);
    // Flattened lobes overlap like shallow liquid in uneven pavement.
    const outline=new Path2D();
    outline.moveTo(-62,-1);
    outline.bezierCurveTo(-62,-4,-57,-5,-54,-5.7);
    outline.bezierCurveTo(-63,-10,-42,-10,-40,-11);
    outline.bezierCurveTo(-36,-12,-45,-14,-32,-14.5);
    outline.bezierCurveTo(-18,-16,-23,-12,-12,-13);
    outline.bezierCurveTo(-7,-14,-10,-18,2,-17);
    outline.bezierCurveTo(14,-17,11,-14,18,-14.1);
    outline.bezierCurveTo(35,-18,42,-14,39,-12);
    outline.bezierCurveTo(33,-9,59,-11,53,-7);
    outline.bezierCurveTo(49,-4,63,-7,62,.7);
    outline.bezierCurveTo(61,5,50,4,50,6.6);
    outline.bezierCurveTo(52,10,57,9,53,12);
    outline.bezierCurveTo(49,15,37,11,34,13);
    outline.bezierCurveTo(31,15,42,19,24,18);
    outline.bezierCurveTo(15,18,16,15,9,15.7);
    outline.bezierCurveTo(6,16,5,19,-1,18);
    outline.bezierCurveTo(-14,17,-20,22,-28,18);
    outline.bezierCurveTo(-32,16,-24,14,-33,14);
    outline.bezierCurveTo(-48,16,-56,13,-50,10);
    outline.bezierCurveTo(-44,7,-63,9,-59,5);
    outline.bezierCurveTo(-56,2,-63,3,-62,-1);outline.closePath();
    const coat=(sx,sy,y,fill,stroke,width)=>{
      g.save();g.scale(sx,sy);g.translate(0,y);
      if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(outline);}
      g.fillStyle=fill;g.fill(outline);g.restore();
    };
    coat(1.02,1.08,1.6,'rgba(11,21,12,.66)','#152016',1.8);
    coat(1,1,1.3,'#467304','#203405',1.8);
    const wet=g.createLinearGradient(0,-18,0,20);
    wet.addColorStop(0,'#608c04');wet.addColorStop(.25,'#9cc802');
    wet.addColorStop(.57,'#bdda05');wet.addColorStop(.89,'#dbf72a');wet.addColorStop(1,'#94bf04');
    coat(1,1,0,wet,light,1.1);
    g.save();g.clip(outline);
    for(let i=0;i<36;i++){
      const x=(rnd(i)-.5)*121,y=(rnd(i+200)-.5)*29;
      dot(g,x,y,5+rnd(i+77)*18,1+rnd(i+44)*5,
        ['#6c9e06a6','#a5d400ce','#eaff18be','#426c05a0','#cded138c'][i%5],(rnd(i+7)-.5)*.24);
    }
    for(let i=0;i<63;i++){
      const x=rnd(i+50)*119-60,y=rnd(i+12)*31-14;
      const len=rnd(2*i+170)*8+1.4;
      const color=['#f8ff95','#658408','#84ac04','#eafb26','#a2d603'][i%5];
      line(g,x-len*.5,y,x,y+.55,x+len*.5,y-.23,.56+rnd(i+109)*1.17,color);
    }
    g.restore();
    line(g,-57,2,-54,5,-45,5,1.1,spec);
    line(g,-48,11,-45,13,-35,12.7,1.3,spec);
    line(g,-26,17,-22,18.7,-13,17,1.25,spec);
    line(g,15,15,25,18.4,31,16,1.1,spec);
    line(g,40,11,45,11.3,48,11.8,1,spec);
    line(g,53,-4,57,-4,59,-2,1.1,spec);
    for(let i=0;i<29;i++){
      const a=i*2.4001+variation,rr=1.09+rnd(3*i)*.19;
      const x=rr*cos(a)*61,y=rr*sin(a)*19;
      const r=.55+rnd(i+9)*2;
      dot(g,x,y+1,r*1.63+.8,r*.68+.87,'#172711');
      dot(g,x,y+.38,r*1.57,r*.74,i%3===0?green:lime);
      if(r>1.3)dot(g,x-.6,y-.05,r*.8,.47,spec);
    }
    surfaces[variation]=c;
    return c;
  }

  function pool(g,p){
    const t=max(0,p.maxLife-p.life),k=p.r/62,alpha=ease(p.life/.32);
    const reach=1-.82*(1-sat(t/.164))**3;
    const depth=1-.8*(1-sat(t/.193))**3+.09*sin(t*24)*Math.exp(-t*3.1);
    g.save();g.translate(p.x,p.y);g.scale(k*(p.spitDir||1),k);
    g.globalAlpha=alpha;
    glow(g,0,2,211,69,'#99f313',.58);
    glow(g,12,8,128,63,'#baff05',.41);
    // Impact damages the full width immediately. A thin wet film spans
    // this footprint while the thicker centre spreads out over it.
    const film=surface(Math.floor(abs(p.x)*.039)%3);
    if(reach<1){
      g.globalAlpha=.81*(1-reach);
      g.drawImage(film,-82,-10,164,21);
    }
    // Vapour and glow can die away early, but the liquid still hurts
    // until the final simulation tick, even on a last-second crossing.
    g.globalAlpha=.42+.58*alpha;
    g.drawImage(film,-82*reach,-31*depth,164*reach,64*depth);
    g.globalAlpha=alpha;
    if(t>.06){
      g.globalCompositeOperation='lighter';
      glow(g,0,2,124,39,'#97df07',.11+.045*sin(t*6));
      g.globalCompositeOperation='source-over';
      for(let i=0;i<(small()?6:13);i++){
        const f=fract(t*.9+i*.618),x=sin(i*7.31)*47,y=sin(i*3.01)*10;
        g.globalAlpha=alpha*sin(f*PI)*.91;
        dot(g,x+3*f,y,1.55+3.3*f,.59,spec);
      }
    }
    g.restore();
  }

  // The main sheet folds back on itself. The leading lip moves further
  // than the trailing one, in the direction the shot was travelling.
  function sheet(g,t) {
    if(t>=.339)return;
    const rise=1-(1-sat(t/.106))**2.05,fall=ease((t-.097)/.242);
    const spread=.24+.76*(1-(1-sat(t/.241))**2.8);
    g.save();
    g.translate(5*fall,2);
    g.scale(spread,max(.02,rise*(1-.98*fall)));
    g.transform(1,0,-.17*sin(PI*t/.34),1,0,0);
    g.globalAlpha=1-ease((t-.255)/.084);
    g.beginPath();
    g.moveTo(-44,5);
    g.bezierCurveTo(-52,-1,-50,-8,-65,-14);
    g.bezierCurveTo(-72,-18,-65,-22,-58,-17);
    g.bezierCurveTo(-49,-14,-44,-10,-39,-12);
    g.bezierCurveTo(-34,-15,-44,-30,-49,-31);
    g.bezierCurveTo(-58,-35,-54,-44,-46,-39);
    g.bezierCurveTo(-35,-31,-37,-21,-28,-18);
    g.bezierCurveTo(-24,-17,-24,-26,-20,-25);
    g.bezierCurveTo(-14,-24,-22,-15,-15,-13);
    g.bezierCurveTo(-8,-10,-5,-21,-9,-32);
    g.bezierCurveTo(-14,-43,-23,-43,-26,-48);
    g.bezierCurveTo(-31,-57,-19,-54,-16,-50);
    g.bezierCurveTo(-4,-38,-2,-36,3,-27);
    g.bezierCurveTo(9,-20,9,-45,15,-42);
    g.bezierCurveTo(21,-40,9,-26,15,-23);
    g.bezierCurveTo(23,-17,21,-45,34,-53);
    g.bezierCurveTo(39,-59,48,-55,44,-49);
    g.bezierCurveTo(40,-44,31,-47,30,-32);
    g.bezierCurveTo(30,-23,41,-38,47,-31);
    g.bezierCurveTo(51,-25,38,-27,38,-19);
    g.bezierCurveTo(37,-12,50,-20,55,-23);
    g.bezierCurveTo(61,-27,70,-31,73,-26);
    g.bezierCurveTo(79,-18,65,-21,61,-15);
    g.bezierCurveTo(54,-10,55,-5,50,0);
    g.bezierCurveTo(59,-1,66,2,61,6);
    g.bezierCurveTo(57,9,47,3,41,7);
    g.bezierCurveTo(32,14,30,7,18,9);
    g.bezierCurveTo(8,13,-4,9,-14,9);
    g.bezierCurveTo(-24,10,-35,12,-44,5);g.closePath();
    const water=g.createLinearGradient(0,-54,0,10);
    water.addColorStop(0,'#eafa41');water.addColorStop(.33,'#a9db08');
    water.addColorStop(.74,'#779e03');water.addColorStop(1,'#b8e507');
    finish(g,water,ink,3.8);
    g.beginPath();g.moveTo(-46,4);
    g.bezierCurveTo(-44,-6,-53,-9,-57,-14);
    g.bezierCurveTo(-37,-6,-36,1,-29,-6);
    g.quadraticCurveTo(-25,-14,-39,-26);
    g.bezierCurveTo(-17,-13,-23,-2,-9,-9);
    g.bezierCurveTo(4,-17,-6,-34,-10,-39);
    g.bezierCurveTo(4,-25,-2,-14,10,-15);
    g.bezierCurveTo(25,-15,23,-34,33,-41);
    g.bezierCurveTo(24,-23,27,-10,40,-21);
    g.bezierCurveTo(25,-3,49,-7,61,-18);
    g.quadraticCurveTo(51,-9,45,2);
    g.bezierCurveTo(31,9,19,3,7,7);
    g.bezierCurveTo(-14,4,-33,11,-46,4);g.closePath();
    finish(g,'#d7f713');
    line(g,-48,-36,-41,-34,-37,-25,2.1,light);
    line(g,-21,-50,-13,-46,-8,-38,2.3,spec);
    line(g,38,-52,31,-52,27,-36,2.2,spec);
    line(g,67,-25,61,-25,51,-17,1.9,light);
    line(g,10,-24,14,-32,14,-38,1.4,light);
    line(g,-40,-4,-27,3,-21,-5,2.25,light);
    line(g,24,-19,20,-7,8,-4,3.1,light);
    dot(g,-25,-14,2.2,1.5,edge,.57);dot(g,29,-10,2.4,3.9,edge,.58);
    dot(g,3,-19,1.5,3.3,light,-.17);dot(g,-2,-11,2.9,3.7,green,.56);
    dot(g,-50,-37,2,1.12,spec,.21);dot(g,42,-30,2.2,1.2,spec,-.5);
    g.restore();
  }

  function crown(g,t){
    if(t>=.61)return;
    g.save();g.lineJoin='round';g.lineCap='round';
    g.globalCompositeOperation='lighter';
    glow(g,1,-7,197,122,'#a4f309',.73*(1-ease(t/.302)));
    glow(g,5,-12,128,64,'#f1ff41',.76*(1-ease(t/.18)));
    g.globalCompositeOperation='source-over';
    sheet(g,t);
    if(t<.375){
      const f=1-(1-sat(t/.196))**2;
      g.save();g.translate(1,6);g.scale(.25+.75*f,.18+.82*sin(PI*t/.375));
      g.globalAlpha=(1-ease((t-.23)/.145));
      g.beginPath();g.moveTo(-43,2);
      g.bezierCurveTo(-46,1,-54,-6,-59,-7);
      g.bezierCurveTo(-68,-7,-61,-14,-54,-11);
      g.bezierCurveTo(-47,-8,-29,1,-31,-9);
      g.bezierCurveTo(-33,-17,-45,-18,-39,-23);
      g.bezierCurveTo(-34,-28,-29,-12,-23,-11);
      g.bezierCurveTo(-18,-10,-23,-24,-18,-23);
      g.bezierCurveTo(-14,-23,-18,-7,-6,-9);
      g.bezierCurveTo(0,-10,1,-16,11,-24);
      g.bezierCurveTo(18,-29,24,-20,18,-18);
      g.bezierCurveTo(12,-17,8,-12,11,-9);
      g.bezierCurveTo(21,-2,32,-14,39,-16);
      g.bezierCurveTo(46,-17,48,-11,42,-10);
      g.bezierCurveTo(35,-8,31,0,45,-3);
      g.bezierCurveTo(50,-5,55,-3,58,0);
      g.bezierCurveTo(55,4,36,0,29,3);
      g.bezierCurveTo(20,8,7,1,-6,5);
      g.bezierCurveTo(-22,8,-31,3,-43,2);g.closePath();finish(g,lime,'#54720a',2.4);
      line(g,-35,-17,-26,1,-9,-2,2.3,spec);
      line(g,16,-22,9,-22,3,-11,2.1,spec);
      line(g,1,1,25,1,38,-13,1.9,light);
      dot(g,-14,2,6.2,1.2,spec);dot(g,7,1,3.1,.95,spec);dot(g,31,-2,2.6,.9,spec);
      g.restore();
    }
    for(let i=0;i<(small()?14:30);i++){
      const d=.27+.286*fract(i*.618+.07),u=(t-.006*(i%9))/d;
      if(u<=0 || u>=1)continue;
      const dx=(i%2?-1:1)*(13+76*fract(i*.3819+.23));
      const end=sin(i*13.4)*14, h=(22+58*fract(i*.1364+.71))*(1-abs(dx)/229);
      const x=(dx*.49+7)*u+dx*.49*(1-(1-u)**3);
      const y=end*u-4*h*u*(1-u);
      const r=(1.44+2.83*fract(i*.788+.29))*(1-.42*u);
      const ang=Math.atan2(end+4*h*(2*u-1),dx*(.49+1.47*(1-u)**2)+7);
      const stretch=1+1.22*abs(2*u-1);
      bead(g,x,y,r,stretch,ang);
    }
    g.restore();
  }
  function splash(g,p){
    const t=max(0,p.maxLife-p.life),k=p.r/62,alpha=ease(p.life/.32);
    g.save();g.translate(p.x,p.y);g.scale(k*(p.spitDir||1),k);
    g.lineCap='round';
    crown(g,t);
    if(t>.086){
      const opacity=alpha*ease((t-.086)/.209);
      g.globalCompositeOperation='lighter';
      glow(g,0,-8,140,69,'#94d716',opacity*.32);
      for(let i=0;i<(small()?3:6);i++){
        const f=fract(t*.93+i*.382);
        const x=sin(i*21.81+.7)*41+sin(f*6+i)*7;
        const y=-6-f*(41+17*sin(i*2.31));
        const strength=opacity*sin(PI*f);
        glow(g,x,y,17+33*f,29+21*f,'#b3ed32',.27*strength);
        if(!small()){
          g.globalAlpha=strength*.21;
          line(g,x,y+11,x+10*cos(i+f*5),y,x+2,y-13,1.2+f*3,'#daff86');
          g.globalAlpha=1;
        }
      }
      g.globalCompositeOperation='source-over';
      // Bubbles swell until the film bursts. Two tiny beads then separate.
      const seed=fract(p.x*.0817);
      for(let i=0;i<(small()?7:13);i++){
        const f=fract(t*(1.09+fract(i*.713)*.98)+i*.387+seed);
        const x=sin(i*23.89+seed)*51,y=sin(i*3.771+seed)*9+2;
        const r=2.2+4.3*fract(i*.753+.51);
        g.globalAlpha=opacity;
        if(f<.78){
          const q=sat(f/.78),b=r*(.19+.81*ease(q));
          const by=y-b*(.95+.56*q);
          dot(g,x,y,b*1.43,b*.32,'#739b04');
          dot(g,x,y-.5,b*1.21,b*.26,light);
          bead(g,x+.98*sin(i+q*7),by,b,1.08,-.13);
          dot(g,x+b*.38,by+b*.37,b*.23,b*.14,light);
        } else {
          const u=(f-.78)/.22;
          g.globalAlpha=opacity*(1-u);
          dot(g,x,y,r*(.66+u),1.12,spec);
          for(let s=-1;s<=1;s+=2){
            const dy=u*(13+5*s);
            bead(g,x+s*(1+u*5),y-r*1.6-dy+10*u*u,1.1*(1-.52*u),1.28,-s*.85);
          }
        }
      }
    }
    g.restore();
  }
  global.SpitFX={pressure,flight,pool,splash};
})(window);
