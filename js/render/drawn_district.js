// A district is made of two independent illustrated panoramas and the
// moving features in front of them. Art coordinates run from 0 to 1280
// horizontally. The pavement starts at y=520 in every drawing.
(function(global){
  'use strict';
  const F=global.FieldArt;
  const {pen,layer,cloud,seed,blocks,tile,roof}=F;
  const {max,min,sin,cos,floor,abs,PI}=Math;
  const edge='#302746',brass='#ffb958',cream='#ffeaad';
  const rooms=Object.create(null),width=1280,height=520;
  const register=(name,art)=>{ rooms[name]=art; };
  const enabled=e=>!!rooms[e?.biomeKey]&&!!e.player&&!e.shore&&global.ArtRemaster.isActive(e);
  const reduce=global.matchMedia?.('(prefers-reduced-motion: reduce)');
  function sign(c,str,x,y,w,font,color){
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
    c.font='900 '+font+'px Oswald, Impact, sans-serif';
    c.fillText(str,x,y,w);
  }
  function halo(c,x,y,rad,fill,alpha=.52,ry=rad){
    global.District.glow(c,x,y,rad,ry,fill,alpha);
  }
  function disc(c,x,y,d,col,rim){
    const {e,g,r}=pen(c);
    const glow=c.createRadialGradient(x,y,d*.25,x,y,d*2.15);
    glow.addColorStop(0,rim);glow.addColorStop(1,rim.slice(0,7)+'00');
    r(x-d*2.2,y-d*2.2,d*4.4,d*4.4,glow);
    e(x,y,d,d,col);
    e(x-d*.25,y-d*.48,d*.11,d*.09,'#fefad860');
    e(x-d*.45,y-d*.25,d*.16,d*.13,'#fffada40');
  }
  // The skyline drifts slowly through the gaps between streets. Closed
  // silhouettes and the two flat colour planes keep distant shapes quiet.
  function sky(c,tones,x,y,d,moon=false){
    const [top,mid,base,orb,lilac,haze]=tones;
    const {p,r,g,s}=pen(c);
    r(0,0,width,height,g(0,0,0,height*.85,top,mid,base));
    if(moon){
      const f=seed(867);
      for(let j=0;j<52;j++){
        const a=f()*width,b=f()*290,k=f()*1.7+.3;
        r(a,b,k,k,'#eeedc575');
      }
    }
    cloud(c,204,120,1.22,lilac+'80',haze+'87');
    cloud(c,543,96,.86,lilac+'92');
    cloud(c,1003,117,.8,lilac+'6b',haze+'8b');
    disc(c,x,y,d,orb,orb+'68');
    cloud(c,706,186,1.32,haze+'87',orb+'36');
    cloud(c,217,222,.86,haze+'5a',orb+'64');
    cloud(c,1075,209,.79,haze+'b0',base+'bb');
    p('M0 265L194 243L252 241L323 253L513 270L653 269L804 241L854 248L1010 236L1122 247L1280 265V521H0Z',lilac+'cc');
    p('M0 312L130 294L173 294L331 272L568 297L688 291L712 308L916 274L1092 298L1280 312V520H0Z',lilac);
    if(!moon)s(x-d-71,y+d*.42,x+d+63,y+d*.5,mid+'b8',6);
  }
  function city(c,floorY,palette,offset=0){
    const {r,g}=pen(c);
    const rnd=seed(71+offset),[bg,base,lit,fog]=palette;
    blocks(c,width,floorY,rnd,[bg,base],62,117);
    for(let i=0;i<11;i++){
      const x=17+i*113+rnd()*32,y=floorY-56-rnd()*135,w=30+rnd()*51;
      roof(c,x,y,w,floorY-y,base,bg,base);
      r(x+w*.36,y-14,w*.38,14,base);
      if(i%3===0)r(x+w*.55,y-43,2,39,base);
      for(let j=0;j<6;j++){
        const dy=y+9+j*14;
        for(let l=x+9;l<x+w-5;l+=11){
          if(dy+10>floorY)continue;
          if(rnd()<.44)r(l,dy,4.4,6,rnd()<.22?lit:bg);
        }
      }
    }
    r(0,floorY-87,width,88,g(0,floorY-87,0,floorY,fog+'00',fog+'b8'));
  }
  function lamp(c,x,y,ctr=1,col=brass,h=480){
    const {l,s,r,p}=pen(c);
    c.save();c.translate(x,y);c.scale(ctr,1);
    const high=h-y;
    l('M-34 '+high+'V-9Q-34 -21 -21 -21H-7Q0 -21 0 -12',edge,8);
    l('M-37 '+high+'V-9Q-37 -21 -26 -23','#87647b',2.45);
    r(-42,high-35,15,34,'#473957',edge,2);r(-44,high-9,19,10,edge);
    p('M-16 -5L-9 -14H9L16 -6L13 1L-14 1Z','#625678',2.5,edge);
    p('M-13 0L13 0L8 5L-9 5Z',col);
    s(-11,1,6,1,cream,2.7);
    c.restore();
  }
  function rail(c,y,base,col='#474563',lit='#967681',step=80){
    const {r}=pen(c);
    r(0,y,width,8,col,edge,2);
    r(0,y,width,2,lit);
    r(0,y+23,width,5,col);
    for(let x=22;x<width;x+=step){
      r(x,y-3,10,base-y+3,col,edge,1.8);
      r(x+1,y-2,2,base-y,lit);
    }
    r(0,base,width,8,col);r(0,base,width,2,lit);
  }
  function haze(c,color,amount=.49,at=280){
    const {r,g}=pen(c);
    c.save();c.globalAlpha=amount;
    r(0,at,width,521-at,g(0,at,0,515,color+'00',color+'aa',color,color));
    c.restore();
  }
  function shadow(c,x,y,w,h,coat,flip=1,arms=1){
    const {p,e}=pen(c);
    c.save();c.translate(x,y);c.scale(w/28*flip,h/80);
    e(-6,-65,11,13,coat);
    p('M-9 -56L9 -60L16 -52L21 -4L14 0L-13 0Q-20 -19 -14 -40Z',coat);
    if(arms)p('M-13 -50L-32 -54L-38 -68L-45 -72L-44 -64L-49 -62L-43 -59L-37 -45L-11 -33Z',coat);
    c.restore();
  }
  function car(c,x,y,k,coat,shine,reverse=1){
    const {p,r,s,l,e}=pen(c);
    c.save();c.translate(x,y);c.scale(reverse*k,k);
    e(0,1,119,10,'#262842a0');
    p('M-111 -18L-112 -42L-91 -49L-72 -79Q-51 -90 21 -83L65 -49L107 -40L117 -28L116 -11L97 -9L-101 -7Z',coat,3,edge);
    p('M-100 -43L62 -47L102 -36L112 -29H-98Z',shine);
    p('M-87 -49L-67 -76L17 -77L53 -49Z','#302c4a',2.6,edge);
    p('M-75 -53L-62 -72H-46L-58 -54ZM-24 -72L13 -73L37 -55L13 -55Z','#767196');
    p('M-108 -28L-44 -18L58 -20L98 -28L115 -23L114 -12L-100 -10Z','#322742a3');
    s(-21,-79,-27,-46,coat,6);l('M-30 -44V-19H31L48 -43',edge,1.8);
    r(-107,-38,11,10,'#fb6348',edge,2.6);r(96,-36,14,7,cream,edge,2);
    for(const a of [-68,68]){
      e(a,-19,23,23,edge);e(a,-18,14,14,'#635475');e(a,-17,9,10,'#333150');
      e(a-4,-23,4,3,shine);
    }
    c.restore();
  }
  // A train's track centre is higher in the viewport. The window heights
  // and lights shrink together while the combatants retain their size.
  function setPlate(plate,e){
    const train=e.dayConfig?.type==='subway_train';
    const scale=train?Math.max(.7,Math.min(.91,(e.groundY-16)/430)):1;
    const w=Math.round(width*scale);
    plate.tileW=plate.artWidth=w;
    plate.tileH=720*w/width;
    plate.floorY=e.groundY-(train?28:49);
    plate.drawY=plate.floorY-height*w/width;
  }
  function draw(c,e,w,h,scroll,plate,run){
    const art=rooms[e.biomeKey],scale=plate.tileW/width;
    const key='cels-'+e.biomeKey;
    const t=global.District.clock(e),time=reduce?.matches?0:t;
    const far=layer(key+'-far',width,height,art.far);
    const near=layer(key+'-wall',width,height,art.wall);
    const span=w/scale,delta=scroll/scale,parallax=delta*art.speed;
    const shot=t-run.shot,hit=t-run.blast,alarm=t-run.alarm;
    const coolant=e.biomeKey==='reactor'?max(0,1-(t-run.trip)*.24):0;
    (run.lighting??={}).coolant=coolant;
    c.save();
    c.translate(0,plate.drawY);c.scale(scale,scale);
    if(plate.drawY>-18){
      c.fillStyle=art.top;
      c.fillRect(-28,-(plate.drawY+23)/scale,span+56,(plate.drawY+23)/scale+3);
    }
    tile(c,far,-parallax,0,width,height+1,span,24);
    tile(c,near,-delta,0,width,height+1,span,24);
    if(art.live){
      const state={e,run,time,t,alarm,hit,shot,coolant,still:time===0};
      const first=floor((delta-24)/width),last=floor((delta+span+24)/width);
      for(let i=first;i<=last;i++){
        c.save();c.translate(i*width-delta,0);
        art.live(c,state,i+(e.dayConfig?.day||1));
        c.restore();
      }
    }
    // A brief flash travels with the actual bullet or detonation. State is
    // keyed to this district, including a reverse walk through a checkpoint.
    if(shot>=0&&shot<.104)halo(c,(run.shotX-e.cameraX)/scale+48*e.player.facing,413,186,'#ff9342',.21*(1-shot/.104),124);
    if(hit>=0&&hit<.44)halo(c,(run.blastX-e.cameraX)/scale,396,272,'#ff693b',.5*(1-hit/.44),216);
    c.restore();
  }
  global.DrawnDistrict={enabled,register,setPlate,draw,pen,seed,layer,cloud,sign,sky,disc,city,lamp,rail,haze,shadow,car,halo,edge,cream,brass};
})(window);
