// The menu uses the actual Alex and worker joints. It has no connection
// to the game clock, audio engine, input state or the random loot stream.
(function(global){
  'use strict';
  const {oval}=global.District;
  const {grad,block}=global.SetPiece;
  const {sin,cos,min,max}=Math;
  const reduced=global.matchMedia?.('(prefers-reduced-motion: reduce)');
  const view=global.PierCover;
  const tmp={};
  let scene=null,day=0,next=0,last=0,elapsed=0,dx=0,pointer=0,armed=false,weapon=null;

  function hero(c,t){
    const p={activeWeaponId:'pistol',facing:1,bodyClock:.37,
      shotIdleTimer:1,_lowAim:{id:'pistol',dir:1,angle:-.082+.017*sin(1.63*t)},shotKickAnim:0,x:0,pressure:.51+.09*sin(t*1.94)};
    const options={time:t,coverArt:weapon,headYaw:-.077+sin(t*.72)*.046,moveBlend:0,stance:71,player:p};
    c.save();c.scale(1/857,1/857);global.Alex2D.illustration(c,options);c.restore();
  }
  function walker(c,t,uniform){
    const actor={uniform,facing:-1};
    const z={actor,flipX:1,time:t,phaseSeed:.83+2.17*uniform,moveBlend:0,walkDistance:0};
    z.stance=12;
    z.attackLunge=.482+.043*sin(t*1.19)+.047*cos(t*.75);
    c.save();c.scale(1/146,1/146);
    global.Walker2D.illustration(c,'walker',z);
    c.restore();
  }

  function buffer(name,w,h){
    let c=tmp[name];
    if(!c||c.canvas.width<w||c.canvas.height<h)c=tmp[name]=global.District.layer(max(w,c?.canvas.width||0),max(h,c?.canvas.height||0));
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,c.canvas.width,c.canvas.height);
    return c;
  }
  function actor(c,v,x,z,h,t,dx,uniform){
    const p=v.at(v.w*x,z);
    const k=h*p.d;
    const px=p.x+dx*p.d,py=p.y;
    const lead=uniform===-1;
    const res=Math.ceil(min(1080,k*v.r*1.64));
    const ax=Math.ceil((lead ? .457:.853)*res),ay=Math.ceil(res*1.081);
    const w=ax+Math.ceil((lead ? .657:.43)*res),b=ay+Math.ceil(res*.063);
    const q=buffer('ink',w,b),m=buffer('shade',w,b);
    q.save();q.setTransform(res,0,0,res,ax,ay);
    if(lead)hero(q,t);
    else walker(q,t,uniform);
    q.restore();
    // Colours on the upper edge come from the sky, the shirt is colder
    // below waist height.
    const film=grad(q,0,0,res*.14,b,'#fdb27405','#6c37530d','#19254524','#0d173d4a');
    q.save();q.globalCompositeOperation='source-atop';
    block(q,0,0,w,b,film);
    const hot=lead?1:-1;
    const radio=grad(q,ax-hot*res*.17,0,ax+hot*.242*res,res*.076,'#221b3381','#090f2609',v.ink.lamp+'5b');
    q.globalAlpha=(lead ? .48:.62)*(v.act===0 ? .6:1);
    block(q,0,0,w,b,radio);
    q.restore();

    const unit=k/res;
    const draw=(dst,src)=>dst.drawImage(src.canvas,0,0,w,b,-ax*unit,-ay*unit,w*unit,b*unit);
    m.drawImage(q.canvas,0,0,w,b,0,0,w,b);
    m.save();m.globalCompositeOperation='source-in';block(m,0,0,w,b,'#0b0c1a');m.restore();
    c.save();c.translate(px,py);
    c.save();
    c.transform(1,0,(v.sun-p.x)/max(123,py-v.cy)*.38,-.196,0,0);
    c.globalAlpha=.54;draw(c,m);
    c.restore();
    c.save();c.scale(1,-.923);c.globalAlpha=.32;draw(c,q);c.restore();
    oval(c,0,2,k*.297,k*.024,'#0e111da1');
    oval(c,0,-1,k*.224,k*.015,'#11101ee1');
    // Use the entire silhouette, including gaps between limbs, to
    // recover a sunward rim and a little reflected light from the wet deck.
    m.save();m.globalCompositeOperation='source-in';
    block(m,0,0,w,b,grad(m,0,0,0,b,'#ffe182',v.ink.lamp,'#d56b33','#f39a5c'));
    m.globalCompositeOperation='destination-out';
    m.drawImage(q.canvas,-hot*res*.0046,res*.0038);m.restore();
    draw(c,q);
    c.globalAlpha=lead ? .78:.69;draw(c,m);
    c.restore();
  }

  function paint(c,v,t,side){
    const tall=v.portrait;
    const r=v.r;
    c.setTransform(r,0,0,r,0,0);
    c.lineJoin='round';c.lineCap='round';
    view.render(c,v,t,side);
    const k=v.scale;
    actor(c,v,tall ? .875:.895,96,491*k,t,side,v.act);
    actor(c,v,tall ? .269:.514,-14,537*k,t,side,-1);
    view.foreground(c,v,t,side);
  }
  function setup(canvas,w,h,day,ratio){
    const portrait=h>=w;
    const area=portrait?min(h*.66,w*1.1):h;
    const scale=min(ratio,2,Math.sqrt(2760000/(w*area)));
    const width=Math.ceil(w*scale),height=Math.ceil(area*scale);
    canvas.width=width;canvas.height=height;
    canvas.style.height=area+'px';
    const v=view.build(720*width/height,portrait,day,height/720);
    const c=canvas.getContext('2d',{alpha:false});
    return {v,c};
  }
  function setRoute(route){
    if(day!==route.day)next=0;
    day=route.day;
  }
  function follow(e){
    if(e.pointerType==='mouse'&&scene)pointer=(.5-e.clientX/scene.w)*32;
  }
  function release(){
    if(!scene)return;
    const canvas=scene.c.canvas;
    canvas.hidden=true;
    canvas.width=canvas.height=1;
    for(const layer of [scene.v.sky,scene.v.boards])layer.width=layer.height=1;
    scene=null;
  }
  function stop(){
    if(!day&&!armed)return;
    release();
    for(const name in tmp){
      const canvas=tmp[name].canvas;
      canvas.width=canvas.height=1;
      delete tmp[name];
    }
    global.DockSuit.releasePortrait();
    global.removeEventListener('pointermove',follow);
    next=last=elapsed=day=pointer=dx=0;
    armed=false;weapon=null;
  }
  // The main frame loop already stops when the document is hidden.
  // Wait for the first paint of the buttons before baking the scenery.
  function frame(now,w,h,mobile){
    if(!day||now<next)return;
    if(!armed){
      armed=true;
      next=now+70;
      if(global.Walker2D.ready('walker')&&global.ZDPuppet?._templates?.ref_alex){
        const level=max(global.SaveManager.state.ownedWeapons?.pistol||1,global.GameEngine?.journey?.levels?.pistol||1);
        weapon=global.WeaponGallery.preview('pistol',level);
      }
      return;
    }
    if(weapon&&!weapon.aspect&&!weapon.failed)return;
    const ratio=global.devicePixelRatio||1;
    const still=!!reduced?.matches;
    const step=mobile?(global.MobileControls?.rate==='eco'?100:50):1000/30;
    next=max(now+step*.67,next+step);
    if(scene&&scene.w===w&&scene.h===h&&scene.day===day&&scene.ratio===ratio&&still&&scene.still)return;
    if(global.YandexSDK?.adActive||global.WeaponTest?.visible||document.querySelector('.modal-backdrop:not(.hidden)')){
      next=now+142;return;
    }
    if(!global.Walker2D.ready('walker')||!global.ZDPuppet?._templates?.ref_alex){
      next=now+450;return;
    }
    if(!scene||scene.w!==w||scene.h!==h||scene.day!==day||scene.ratio!==ratio){
      release();
      const canvas=document.getElementById('pier-cover');
      scene={...setup(canvas,w,h,day,ratio),w,h,day,ratio};
      if(!mobile)global.addEventListener('pointermove',follow,{passive:true});
    }
    const dt=last?min(.146,(now-last)*.001):0;
    last=now;
    if(!still)elapsed+=dt;
    dx=still?0:dx+(pointer+sin(.51*elapsed)*6-dx)*(1-Math.exp(-dt*5.2));
    paint(scene.c,scene.v,still?1.04:elapsed+1.04,dx);
    scene.c.canvas.hidden=false;
    scene.still=still;
  }
  global.TitleScreen={setRoute,frame,stop};
})(window);
