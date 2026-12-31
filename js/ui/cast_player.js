// Playback for the model inspector. Only the selected enemy owns a bitmap.
// The pose sampler and all artwork are shared with the combat renderer.
(function(global){
  'use strict';
  function mount(main,api){
    const M=global.DayZMotion,{t,lang,btn,ico,schedule,resetZoom,update}=api;
    const root=document.createElement('div'),$=s=>root.querySelector('.cv-'+s);
    root.className='cv-controls cv-playback';root.hidden=true;
    main.querySelector('.cv-work').append(root);
    root.innerHTML=
      '<div class="cv-timing">'+
      btn('play','pause',t('Пауза','Pause'))+
      btn('earlier','earlier',t('На кадр назад','Previous frame'))+
      '<div class="cv-track"><i></i><input aria-label="'+t('Ход движения','Motion position')+'" type="range" min="0" max="1000" value="0" step="1"></div>'+
      btn('later','later',t('На кадр вперёд','Next frame'))+
      '<output class="cv-readout">0%</output>'+
      btn('impact','impact',t('Ключевой кадр','Key frame'))+'</div>'+
      '<div class="cv-scene">'+
      '<select class="cv-clips" aria-label="'+t('Движение','Motion')+'"></select>'+
      btn('speed','plus',t('Скорость повтора','Playback speed'))+
      btn('beside','split',t('Рядом с референсом','Show reference'))+
      btn('turn','swap',t('Отразить','Mirror'))+
      btn('debug','bones',t('Суставы','Joints'))+'</div>';
    const track=$('track').querySelector('input'),readout=$('readout'),clips=$('clips');
    const read=()=>clip?.[lang]||'';
    const rate=[1,.5,.25];
    let running=true,compare=false,reverse=false,bones=!!api.rig;
    let shown=false,stamp=0,ratio=0,speed=Math.max(0,rate.indexOf(Number(api.rate))),frame=null,texture=null,box=null,clip=null;
    let selected=api.initial||'cycle',number=0,source=null,active=false;
    function pressed(id,yes){$(id).setAttribute('aria-pressed',String(yes));}
    function play(value){
      running=value;stamp=0;
      const title=running?t('Пауза','Pause'):t('Смотреть','Play');
      $('play').title=title;$('play').setAttribute('aria-label',title);
      $('play').innerHTML=ico(running?'pause':'play');
      main.dataset.playing=String(running&&shown);
      schedule();
    }
    function seek(at){
      play(false);
      ratio=M.clamp(at);
      track.value=Math.round(ratio*1000);
      schedule();
    }
    function speedLabel(){
      $('speed').textContent=String(rate[speed]).replace('.',lang==='ru'?',':'.')+'×';
    }
    function setup(){
      const cards=M.cards[number];
      clip=cards.find(q=>q.id===selected)||cards[0];
      selected=clip.id;clips.value=clip.id;box=null;
      ratio=0;stamp=0;resetZoom();
      main.dataset.clip=clip.id;
      const within=clip.cue!=null;
      $('impact').disabled=!within;
      const notch=$('track').querySelector('i');notch.hidden=!within;
      if(within)notch.style.left=(clip.cue*100)+'%';
      api.change?.(clip.id);
    }
    function bind(s){
      if(number===s.num)return;
      frame=source=box=texture=null;
      number=s.num;
      clips.replaceChildren();
      for(const row of M.cards[number])clips.add(new Option(row[lang],row.id));
      setup();
    }
    function show(value,s){
      bind(s);
      if(shown!==value){
        shown=value;stamp=0;
        main.dataset.playing=String(shown&&running);
        root.hidden=!value;
        if(!shown)stamp=0;
      }
      main.classList.toggle('cv-pair',shown&&compare);
    }
    function step(dir){seek(ratio+dir/(60*clip.dur));}
    clips.onchange=()=>{selected=clips.value;setup();play(true);update();};
    track.oninput=()=>seek(+track.value*.001);
    track.onpointerdown=()=>play(false);
    $('earlier').onclick=()=>step(-1);$('later').onclick=()=>step(1);
    $('play').onclick=()=>play(!running);
    $('speed').onclick=()=>{speed=(speed+1)%rate.length;speedLabel();schedule();};
    $('impact').onclick=()=>{if(clip.cue!=null)seek(clip.cue);};
    $('beside').onclick=()=>{compare=!compare;pressed('beside',compare);resetZoom();update();};
    $('turn').onclick=()=>{reverse=!reverse;pressed('turn',reverse);schedule();};
    $('debug').onclick=()=>{bones=!bones;pressed('debug',bones);schedule();};
    speedLabel();pressed('turn',false);pressed('debug',bones);pressed('beside',false);
    function tick(now){
      if(running&&stamp){
        ratio+=M.clamp((now-stamp)*.001,0,.085)*rate[speed]/clip.dur;
        if(ratio>1)ratio=M.wrap(ratio);
      }
      stamp=now;
      const milli=Math.round(ratio*1000);
      if(+track.value!==milli)track.value=milli;
      const pct=Math.round(ratio*100)+'%';
      if(readout.textContent!==pct)readout.textContent=pct;
      const peak=clip.cue!=null&&Math.abs(ratio-clip.cue)<.023;
      if(active!==peak){active=peak;$('impact').classList.toggle('cv-active',active);}
    }
    function shadow(c,f,o){
      const dog=number===7,fall=o.fall||0;
      function oval(x,y,a,b,color){
        c.beginPath();c.ellipse(x,y,a,b,0,0,2*Math.PI);c.fillStyle=color;c.fill();
      }
      c.save();
      const depth=M.clamp((o.liftPose||0)/60+f.latch*.79);
      c.globalAlpha*=1-.62*depth;
      const len=(dog?68:29+fall*22)*(1-.18*depth);
      oval(dog?0:f.p.root.x,0,len,4.2,'#1410276b');
      oval(dog?0:f.p.root.x,0,len*.73,2.4,'#0a0a23a3');
      if(!fall){
        for(const id of dog?['hand0','hand1','shoe0','shoe1']:['shoe0','shoe1']){
          const part=f.rig.pieces[id],v=f.p[id];
          const ground=v.y+M.support(f.rig.edge[id],v.a);
          const height=M.clamp((ground+17)/15);if(height<=0)continue;
          const x=v.x+.5*((part.x1+part.x0)*Math.cos(v.a)-(part.y1+part.y0)*Math.sin(v.a));
          const l=(part.x1-part.x0)*.51;
          oval(x,Math.min(0,ground*.19),l*(.72+.35*height),2.25*height,'#090921b5');
        }
      }
      c.restore();
    }
    // Reuse the campaign drawing pass for the hand-off. In a portrait
    // view the remainder of the flight continues off the left edge.
    function device(c,f,o){
      const kind=o.action,dir=-1,t=o.time,k=number===21?2.236:2.08;
      c.save();c.scale(1/k,1/k);
      if(o.u<=.58){
        const hand=f.palm[0];
        global.HuntPass.held(c,{deviceHand:{frame:t,x:hand.x*k,y:hand.y*k},
          ambush:{stage:'wind',kind,at:0,wind:.58*clip.dur,dir}},t);
      }else{
        const start=.58*clip.dur,duration=kind==='anchor'?.395:.535;
        const u=(t-start)/duration,land=start+duration;
        c.globalAlpha=1-M.gate(u,.17,.312);
        const rise=(-box.socket.y*k-35)*(1-u)+4*(kind==='anchor'?22:101)*u*(1-u);
        if(c.globalAlpha>0)global.HuntPass.front(c,{time:t},[{
          kind,dir,x:k*(box.socket.x-u*103),y:0,phase:'toss',start,duration,land,rise,until:land+1,fuse:1
        }]);
      }
      c.restore();
    }
    function effect(c,f,o){
      if(box.socket&&global.HuntPass)device(c,f,o);
      const cargo=box.cargo;
      if(cargo&&global.RubblePass){
        const load=M.loadStone(f);
        if(load)global.RubblePass.carry(c,load);
        else{
          // Show the release arc without adding a target to the pose viewer.
          const t=(o.u-.58)*clip.dur,slab=cargo.slab;
          if(t<.211){
            c.save();c.globalAlpha*=M.clamp((.211-t)/.065);
            global.RubblePass.carry(c,{slab,x:cargo.x-192*t,
              y:cargo.y-(slab?227:44)*t+(slab?304:164)*t*t,a:-11*t,time:1,lift:1});
            c.restore();
          }
        }
      }
      // A timing cue for a blast or launch. The game supplies its own
      // damage, particles and projectile trajectories.
      if(number===17&&o.burst>0&&o.burst<1){
        const q=o.burst;
        c.save();c.translate(f.p.chest.x,f.p.chest.y-13);c.globalAlpha=1-q;
        for(let i=0;i<14;i++){
          c.save();c.rotate(i*2.4);c.translate(4+q*48,0);
          c.beginPath();c.moveTo(0,-5);c.lineTo(12+i%4*4,0);c.lineTo(0,6);c.closePath();
          c.fillStyle=i%3?'#ffd367':'#ed6539';c.fill();c.restore();
        }
        c.beginPath();c.arc(0,0,13+q*35,0,2*Math.PI);c.fillStyle='#ffdc7f';c.fill();
        c.beginPath();c.arc(0,0,10+q*19,0,2*Math.PI);c.fillStyle='#fffee2';c.fill();
        c.restore();
      }
    }
    function atlas(s,img){
      if(img!==source){
        frame=M.create(s);texture=M.page(frame.rig,img);source=img;
      }
      return texture;
    }
    function draw(c,s,img,w,h,zoom,theme){
      if(!shown||!img)return;
      atlas(s,img);
      if(!box){box=M.trialBounds(frame,clip);stamp=0;}
      tick(performance.now());
      const o=M.trial(number,clip.id,ratio);
      M.sample(frame,o);
      const fit=Math.min((w-10)/(box.right-box.left),h*.87/(box.bottom-box.top));
      const z=fit*zoom.ratio;
      const side=reverse?-1:1;
      const ox=w*.5+zoom.x-.5*(box.right+box.left)*z*side;
      const floor=theme==='pier'?Math.max(.845*h,.5*h+.47*(box.bottom-box.top)*fit):.5*h-.5*(box.top+box.bottom)*fit;
      const oy=.5*h+zoom.y+(floor-h*.5)*zoom.ratio;
      c.save();c.translate(ox,oy);c.scale(z*side,z);
      c.globalAlpha=o.fade;
      if(theme==='pier')shadow(c,frame,o);
      if(frame.latch)M.showCable(c,frame);
      M.paint(c,texture,frame);c.globalAlpha=1;
      effect(c,frame,o);c.restore();
      if(bones){
        c.save();
        c.translate(ox,oy);c.scale(z*side,z);
        M.showRig(c,frame,Math.max(.63,Math.min(1.34,3.8/z)),true);
        c.restore();
      }
      if(running&&!document.hidden) schedule();
    }
    const resume=()=>{stamp=0;if(!document.hidden&&shown)schedule();};
    document.addEventListener('visibilitychange',resume);
    return {
      draw,read,show,atlas,shadow,
      beside:()=>shown&&compare,
      tap:()=>play(!running),
      key(e){
        if(!shown)return false;
        if(e.key===' '&&!e.target.closest('button'))play(!running);
        else if(e.key===','||e.key==='.')step(e.key===','?-1:1);
        else return false;
        e.preventDefault();return true;
      },
      destroy(){
        document.removeEventListener('visibilitychange',resume);
        shown=running=false;source=texture=box=frame=null;
      }
    };
  }
  global.DayZCastPlayer={mount};
})(window);