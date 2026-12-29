// Shared insignia on the carrier, the falling cells, Alex's kit and the
// status strip. All cells use a prepainted 2D surface. The live effects
// read the outcome of combat. They never find a victim or apply damage.
(function(global){
  'use strict';
  const {pen,layer}=global.FieldArt;
  const {glow}=global.District;
  const {cos,sin,min,max,ceil,abs,PI,floor}=Math;
  const kit=global.Trophies,ink='#1b152c',ivory='#fffae0';
  const fills={
    arc:['#93412b','#fa861a','#ffdf66'],
    frost:['#284085','#269dc7','#97fffc'],
    blast:['#8d213b','#e34132','#ffaf56'],
    plate:['#126459','#1eaa7d','#96ffc6']
  };
  const symbols={
    arc:'M1 -14H11L4 -3L12 -3L-5 15L-2 4L-12 4Z',
    frost:'M-2 -14H2V-7L8 -10L11 -7L4 -2L13 1L12 5L4 3L8 10L5 12L0 5L-5 12L-8 10L-4 3L-12 5L-13 1L-4 -2L-11 -7L-8 -10L-2 -7Z',
    blast:'M-14 -6L-6 -6L-8 -14L1 -7L9 -13L8 -5L15 -5L9 2L13 11L2 7L-4 14L-6 6L-13 7L-9 0Z',
    plate:'M0 -14L12 -9L10 4Q8 10 0 15Q-10 9 -11 0L-12 -9ZM0 -8V8Q6 4 6 -5Z'
  };
  const motion=global.matchMedia?.('(prefers-reduced-motion: reduce)');
  const clamp=v=>min(1,max(0,v));
  function seal(c,kind,x,y,scale){
    const {p}=pen(c);
    c.save();c.translate(x,y);c.scale(scale,scale);
    p('M-18 -8L-8 -19H8L18 -8V8L8 18H-8L-18 8Z',ink,2.4,fills[kind][2]);
    p(symbols[kind],kit.colors[kind]);
    c.restore();
  }
  function cartridge(c,kind,n){
    c.scale(2,2);c.translate(48,41);
    const {r,p,l,e}=pen(c);
    const [dark,body,light]=fills[kind];
    // Raised handle, raised back plate, two steel feet and a coloured
    // port. The chevrons remain visible on a monochrome display too.
    p('M-14 -13L-10 -26H10L15 -13Z','#53485b',3);
    l('M-8 -17L-6 -23H6L8 -18',light,3);
    p('M-35 13V-10L-25 -20L28 -19L36 -11V12L30 20H-26Z',dark,3.3);
    p('M-32 -8L-24 -18L27 -17L33 -10L25 -6L-32 -5Z',light,1.9);
    p('M-31 0H32L29 14L23 17H-24L-31 11Z',body);
    for(const x of [-24,19]){
      r(x,-14,7,32,'#474259',ink,2);
      r(x+1,-13,4,7,'#a9adba');
      r(x-2,11,11,11,'#4d5268',ink,2.6);
      r(x,11,7,3,'#b3afa4');
    }
    e(0,-1,22,22,ink);
    seal(c,kind,0,-1,.96);
    for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*12;
      c.save();c.translate(x,22);
      p('M-6 -3L0 -1L6 -3V2L0 6L-6 2Z',n===3?'#fff189':light,1.8,ink);
      c.restore();
    }
    l('M-30 -11L-25 -17H-12M17 -16H24',ivory,1.7);
  }
  function stamp(kind,n){
    return layer('trophy-'+kind+n,192,150,c=>cartridge(c,kind,n));
  }
  function post(c,e,q,box,kind,x,dir){
    const t=e.time-box.at;
    const dest=e.groundY+8;
    const flying=clamp(t/.377);
    const still=motion?.matches;
    const color=kit.colors[kind],start=box.from;
    const h=box.height,travel=still?1:1-(1-flying)**2;
    const xx=start+(x-start)*travel;
    const bounce=still?0:sin(clamp((t-.377)*5.4)*PI)*9;
    const yy=dest-25-(still?0:(1-flying)*(h+241*flying)+bounce);
    const {e:ellipse,v}=pen(c);
    c.save();
    c.globalAlpha=min(1,t*14);
    ellipse(x,dest+3,42,9,'#140e2d9e');
    ellipse(x,dest+1,32,5,color+'86');
    if(t>.34){
      const wave=still?.5:.5+.5*sin((t-.34)*5);
      glow(c,x,dest-34,73,61,color,.22+.09*wave);
      v([x-19,dest,x-16,dest-57,x+16,dest-57,x+19,dest],color+'28');
      if(!still)for(let i=0;i<3;i++){
        const f=(t*1.1+i*.33)%1;
        const sx=x+(i===1?-1:1)*(12+f*22),sy=dest-23-f*65;
        if(f<.86)ellipse(sx,sy,1.9,3.8,color);
      }
    }
    c.save();c.translate(xx,yy);
    const land=still?0:sin(PI*clamp((t-.36)/.09));
    if(flying<1&&!still)c.rotate(dir*(1-flying)*-.52+sin(flying*PI)*.23);
    c.scale(1+.09*land,1-.18*land);
    c.drawImage(stamp(kind,box.quality),-48,-41,96,75);
    c.restore();
    if(t>.24&&!global.GameUI?.touchVisible){
      const ru=global.I18n.getLang()==='ru';
      const count=kit.charge(q,box,kind);
      const name=kit.label(kind,ru);
      const badge=layer('trophy-tag-'+ru+kind+count,320,76,g=>{
        const {p,v}=pen(g);
        g.scale(2,2);g.translate(80,19);
        g.textAlign='center';g.textBaseline='middle';
        g.font='850 19px Golos, Arial, sans-serif';
        const word=name+' ×'+count,w=min(75,ceil(g.measureText(word).width*.51)+12);
        v([-w,-15,w,-15,w-4,14,-w+4,14],ink);
        v([-w+4,10,w-5,10,w-5,14,-w+4,14],color);
        p('M-6 -14L0 -19L6 -14Z',ink);
        g.fillStyle=ivory;g.fillText(word,0,-.6,128);
      });
      c.globalAlpha*=clamp((t-.24)*7);
      const cx=min(e.cameraX+e.viewWidth-83,max(e.cameraX+83,x));
      c.drawImage(badge,cx-80,dest+9,160,38);
    }
    c.restore();
  }
  function track(c,e,q){
    const z=q.carrier;
    if(!z||z._dead||z.hp<=0||!q.upcoming||z.x<e.cameraX-48||z.x>e.cameraX+e.viewWidth+48)return;
    const y=z.y-(z.jumpZ||0)-(global.ZDPuppet?.visualHeight(z)??z.height);
    const x=z.x+(z.facing||1)*7;
    const kind=q.upcoming.mod,k=motion?.matches?0:3*cos(4*e.time);
    // Follow the same hip socket as the belt instead of pinning the
    // stolen case to a nominal body height as the carrier runs or recoils.
    const pose=z._paintedPose,hip=pose?.hip;
    if(hip&&z.type!=='hound_z'&&!(z.ride||z.railJump||z.trainLaunched||z.riseTimer>0)){
      const flip=-z.facing||1,scale=z.roadScale||1;
      const t=motion?.matches?0:sin((pose.phase||0)*PI*2);
      const bag=stamp(kind,q.upcoming.quality);
      c.save();
      c.translate(z.x+flip*(hip[0]+22)*scale,z.y-(z.jumpZ||0)+(hip[1]-9+t*2)*scale);
      c.rotate(flip*(.16+.10*t));c.scale(scale,scale);
      c.drawImage(bag,-23,-22,46,36);
      c.restore();
    }
    // Keep the mark clear of a health bar, armour number and hit arc.
    const yy=y-61-k;
    const icon=layer('field-lead-'+kind,100,116,g=>{
      g.scale(2,2);seal(g,kind,25,23,1);
      const {p}=pen(g);
      p('M16 43L25 46L34 43L25 56Z',kit.colors[kind],2);
    });
    c.drawImage(icon,x-21,yy-19,42,48);
  }
  function pickup(c,e,q){
    const claim=q.claim;
    if(!claim?.kind)return;
    const age=e.time-claim.at;
    if(age>.74)return;
    const f=clamp(age/.47),col=kit.colors[claim.kind],star=claim.core;
    const p=e.player;
    const x=claim.x+(p.x-claim.x)*f-p.facing*(star?0:32)*f;
    const spread=star?136:min(45,18+abs(x-p.x)*.18);
    const y=e.groundY-24-f*((star?62:42)+(p.jumpZ||0))-(motion?.matches?0:sin(f*PI)*spread);
    const size=(1-.72*f)*(star?1.37:.82);
    c.save();c.globalAlpha=clamp((.74-age)*4.4);
    glow(c,x,y,64,64,col,.48);
    if(f<1)c.drawImage(stamp(claim.kind,claim.quality),x-48*size,y-41*size,96*size,75*size);
    if(star&&f<1){
      const {s}=pen(c);
      for(let j=0;j<7;j++){
        const a=PI*2*j/7+f*.51;
        s(x+cos(a)*42,y+sin(a)*42,x+cos(a)*61,y+sin(a)*61,'#fff1a5',3.1);
      }
    }
    c.restore();
  }

  // The flash bridges the two measured contacts, irrespective of camera
  // motion or the recoil of either actor after the shot.
  function pulse(c,e,m){
    const a=clamp((e.time-m.at)/.37);
    if(a>=1)return;
    const col=kit.colors[m.kind];
    c.save();c.globalAlpha=min(1,1.58-1.58*a);
    const {v,s}=pen(c);
    const x=m.x,y=m.y,u=m.u,w=m.v;
    if(m.kind==='arc'){
      const phase=motion?.matches?0:floor(6*a);
      const dx=u-x,dy=w-y,d=max(1,Math.hypot(dx,dy));
      const count=min(13,max(4,ceil(d/21)));
      const amp=min(19,d*.144);
      c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
      c.beginPath();c.moveTo(0,0);
      for(let i=1;i<count;i++){
        const seed=phase*7+i*54;
        const xx=d*(i+.19*sin(seed*3))/count;
        const yy=(i%2?1:-1)*amp*(.22+.78*abs(sin(seed)));
        c.lineTo(xx,yy);
        if(i%4===2&&d>63){
          c.lineTo(xx+9,yy*1.77);c.lineTo(xx+3,yy*1.89);
          c.lineTo(xx+22,yy*2.74);c.moveTo(xx,yy);
        }
      }
      c.lineTo(d,0);
      c.lineJoin='bevel';c.strokeStyle='#ec6121';c.lineWidth=7*(1-a)+2;c.stroke();
      c.strokeStyle='#fffab2';c.lineWidth=3*(1-a)+1;c.stroke();
      c.restore();
      if(a<.5)glow(c,(x+u)/2,(y+w)/2,max(38,abs(dx)*.62),30,col,.32);
    }else if(m.kind==='frost'){
      for(let j=0;j<6;j++){
        const d=j*PI/3+.144;
        const r=20+53*a,k=6+9*a;
        const sx=u+cos(d)*r,sy=w+sin(d)*r+22*a*a;
        v([sx,sy-k,sx+5,sy,sx-1,sy+k*.57,sx-6,sy+1],j%2?'#b4ffff':'#5acfea','#426a99',1.7);
      }
    }else{
      c.save();c.translate(u,w);c.scale(m.dir,1);
      const r=51*a;
      for(const dy of [-27,-3,24]){
        v([-88+r,dy,-26+r,dy-6,27+r,dy,-26+r,dy+5],dy===-3?'#fff5b4':'#fd7446');
      }
      c.restore();
    }
    glow(c,u,w,67+19*a,58,col,.51);
    for(let i=0;i<5;i++){
      const d=PI*.4*i+m.dir;
      const s1=7+23*a,r=s1+13*(1-a);
      s(u+cos(d)*s1,w+sin(d)*s1,u+cos(d)*r,w+sin(d)*r,ivory,2.8);
    }
    c.restore();
  }
  function deflect(c,e,b){
    const v=(e.time-b.at)/.45;
    if(v>=1)return;
    c.save();c.translate(b.x,e.groundY-80);c.scale(b.side,1);
    c.globalAlpha=clamp(1-v*v);
    const x0=24+v*56;
    glow(c,x0+33,0,93,89,kit.colors.plate,.54);
    c.translate(x0,0);
    c.beginPath();c.moveTo(-35,-71);c.quadraticCurveTo(95,-25,65,25);
    c.quadraticCurveTo(53,59,-27,72);
    c.quadraticCurveTo(99,-13,-35,-71);
    c.fillStyle='#6bffbddd';c.fill();c.lineWidth=3.1;c.strokeStyle=ivory;c.stroke();
    c.restore();
  }
  // A real socket on the gun travels with recoil and the wrist. No extra
  // overlay on the crosshair or the character's face.
  function socket(c,item,skin){
    const e=global.GameEngine,q=skin?.previewKit||e?.fieldKit;
    if(!q?.charge||(!skin?.previewKit&&skin?.player!==e.player)||item.w<66)return;
    const col=kit.colors[q.mod],w=item.w;
    const x=min(w-27,w*.58),y=item.h*(skin.id==='katana'||skin.id==='lightsaber'?.51:.31);
    const t=clamp(1-(q.cool-e.time)*1.25);
    c.save();c.translate(x,y);
    c.fillStyle=ink;c.fillRect(-17,-10,36,19);
    c.fillStyle=col;c.fillRect(-12,-6,25,11);
    c.fillStyle=t>.82?ivory:fills[q.mod][0];c.fillRect(-7,-6,12,5);
    c.restore();
  }
  function ice(c,e,b){
    if(!b.armed)return;
    const patch=layer('frost-plate',264,128,g=>{
      const {e,p,l}=pen(g);
      g.scale(2,2);g.translate(66,49);
      e(0,4,58,8,'#20274c9e');
      p('M-59 4L-32 -6L-16 -5L-9 -10L33 -7L61 1L41 6L18 6L14 10L-32 8Z','#54d7f0',2.2,'#203762');
      p('M-50 1L-14 -6L-9 -3L14 -5L44 0L14 6L-15 4Z','#c6feff');
      for(const [x,w,h] of [[-33,.72,.56],[-12,1,1],[9,.78,.62],[24,.8,.84],[39,.62,.44]]){
        g.save();g.translate(x,2);g.scale(w,h);
        p('M-10 0L-8 -23L6 -42L12 -14L8 -2Z','#80f8ff',2.8,'#183b61');
        p('M1 -10L6 -37L10 -13L7 -3L-6 0Z','#3c99e2');
        l('M-6 -15L-6 -22L3 -33','#fff',3.3);
        g.restore();
      }
      l('M-32 4L-17 1L-10 5L4 2M21 5L45 1','#fff',2.7);
    });
    c.save();c.translate(b.x,e.groundY);
    const f=clamp((e.time-b.at)*7);
    c.globalAlpha=clamp((b.until-e.time)*4);
    glow(c,0,-8,76,43,kit.colors.frost,.4);
    c.scale(b.dir,motion?.matches?1:.22+.78*f);
    c.drawImage(patch,-66,-49,132,64);
    c.restore();
  }
  function lesson(c,e,b){
    const t=e.time-b.at;
    if(t<.27||t>3.1)return;
    const ru=global.I18n.getLang()==='ru',kind=b.kind;
    const plate=layer('kit-gate-'+kind+ru,920,112,g=>{
      const {v}=pen(g);
      g.scale(2,2);g.translate(230,28);
      g.font='850 20px Golos, Arial, sans-serif';
      g.textAlign='center';g.textBaseline='middle';
      const text=ru?b.ru:b.en;
      const w=min(220,ceil(g.measureText(text).width*.5)+38);
      v([-w+7,-19,w+4,-19,w-4,19,-w-3,19],ink,kit.colors[kind],2);
      seal(g,kind,24-w,-.5,.87);
      g.fillStyle=ivory;
      g.fillText(text,19,-.4,2*w-61);
    });
    const k=min(1,e.viewWidth/510);
    c.save();c.globalAlpha=clamp(min((t-.27)*9,(3.1-t)*4));
    c.translate(e.cameraX+e.viewWidth*.5,e.viewHeight*.259);
    c.scale(k,k);c.drawImage(plate,-230,-28,460,56);
    c.restore();
  }
  function draw(c,e){
    const q=e.fieldKit;
    if(!q)return;
    c.save();
    if(q.rime)ice(c,e,q.rime);
    if(q.marks.length)for(const m of q.marks)pulse(c,e,m);
    if(q.block)deflect(c,e,q.block);
    if(q.mod&&e.time-q.chargedAt<.36){
      const a=clamp((e.time-q.chargedAt)/.36),p=e.player;
      c.save();c.globalAlpha=1-a*a;
      const x=p.x+(1-a)*q.block.side*63+a*p.facing*45;
      const y=p.y-78-11*a-(motion?.matches?0:56*sin(a*PI));
      glow(c,x,y,40,40,kit.colors[q.mod],.6);
      seal(c,q.mod,x,y,.75-.48*a);c.restore();
    }
    track(c,e,q);
    if(q.box){
      const box=q.box;
      if(!box.solo)post(c,e,q,box,box.alt||'plate',box.back,-1);
      post(c,e,q,box,box.mod,box.front,1);
    }
    pickup(c,e,q);
    if(q.lesson)lesson(c,e,q.lesson);
    c.restore();
  }
  global.TrophyPass={socket,draw,symbols};
})(window);
