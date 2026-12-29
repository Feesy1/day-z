// Loose surface objects have no hit boxes. An impulse is animated from the
// event time, so lower frame rates cannot change the path or its endpoint.
(function(global){
  'use strict';
  const {min,max,abs,cos,sin,PI}=Math;
  const {seed,clamp,line,oval,path}=global.District;
  const coneSites={
    suburbs:[[154,-121],[580,-100],[1334,-115],[1402,-108]],
    highway:[[904,-113],[1864,-116]],
    overpass:[[904,-110],[1864,-117]],
    quarantine:[[66,-114],[706,-122],[1346,-113]]
  };
  // The wall on the other side of a gate owns a different origin.
  // Keep the old debris spinning there while the player walks away.
  const states=new WeakMap();
  function follow(e,v){
    const a=states.get(e.player);
    if(a)states.set(v.player,a);
  }
  function state(e){
    let run=states.get(e.player);
    if(!run){
      run={tiles:new Map(),events:[],lastVan:0};
      states.set(e.player,run);
    }
    return run;
  }
  function push(x,radius,force,dir=0,delay=0){
    const e=global.GameEngine;
    if(!e?.active||!e.player||e.shore||!Number.isFinite(x))return;
    const queue=state(e).events;
    if(queue.length>=22)queue.shift();
    queue.push({x,radius,force,dir,t:e.time+delay});
  }
  global.EventBus.on('combat:explosion',o=>push(o.x,138+(o.radius||165),1.2));
  global.EventBus.on('road:breach',o=>push(o.x,194,.94));
  global.EventBus.on('combat:land',o=>push(o.landingX,o.bossId?364:o.heavy?145:83,o.bossId?1:o.heavy?.54:.27,o.fallDir));
  global.EventBus.on('boss:collapse',o=>push(o.x,285,1.04));
  global.EventBus.on('post:drop',o=>push(o.x,246,1));
  global.EventBus.on('player:dash',o=>{
    const p=global.GameEngine?.player;if(!p)return;
    for(let i=0;i<3;i++)push(p.x+o.dir*75*i,109,.56,o.dir,i*.064);
  });
  function makeTile(e,key,w,n){
    const rng=seed(n*63104+(e.dayConfig?.day||1)*713+(e.dayConfig?.slot||0)*6933+49117);
    const out=[];
    const train=key==='train',forest=key==='downtown';
    function object(kind,at,z){
      const x=w*n+at;
      out.push({kind,x,z,home:x,startZ:z,height:0,angle:0,yaw:(rng()-.5)*.8,seed:rng(),turn:rng(),last:-5});
    }
    const cones=coneSites[key];
    if(cones)for(const [x,z] of cones)object('cone',x,z);
    const count=train?3:forest?12:5;
    for(let i=0;i<count;i++){
      const x=(i+.18+rng()*.65)*w/count;
      const z=train?-44+rng()*60:(i%3===0?68+rng()*34:-64+rng()*69);
      const kind=forest?'leaf':train||i%3===0?'can':i%3===1?'flyer':'strip';
      object(kind,x,z);
    }
    return out.sort((a,b)=>a.z-b.z);
  }
  function sample(o,t){
    const k=o.motion;
    if(!k||t<k.t)return;
    const u=clamp((t-k.t)/k.time);
    // One ballistic flight, a short rebound, then a slide.
    const s=u<.64?u/.64:u<.87?(u-.64)/.23:(u-.87)/.13;
    const h=u<.64?1:u<.87?.13:.027;
    const amount=u<.64?u*1.25:.8+.2*(1-((1-u)/.36)**2);
    o.height=k.up*h*4*s*(1-s);
    o.x=k.x+k.dx*amount;
    o.z=k.z+k.dz*amount;
    o.angle=k.a+(k.b-k.a)*amount;
    if(u>=1)o.motion=null;
  }
  function kick(o,t,power,dir){
    if(t-o.last<.18||power<.12||(o.kind==='cone'&&power<.36))return;
    sample(o,t);
    if(o.height>8)return;
    const cone=o.kind==='cone',paper=o.kind==='flyer'||o.kind==='leaf';
    const k=power*(.81+o.seed*.42);
    const slide=dir*(paper?161:cone?189:215)*k;
    const end=max(o.home-416,min(o.home+416,o.x+slide));
    if(abs(end-o.x)<11)return;
    const rest=global.RoadCone.rest*dir;
    const fall=rest+Math.round((o.angle-rest)/(2*PI))*2*PI;
    const b=cone?fall+(k>.72?dir*2*PI:0):
      o.angle+dir*(paper?3.7:8.7)*k;
    const up=(paper?82:cone?67:44)*k;
    o.motion={x:o.x,z:o.z,dx:end-o.x,dz:o.startZ-o.z+clamp(.5+(o.turn-.5)*1.6)*23-10,
      a:o.angle,b,up,t,time:max(.33,Math.sqrt(8*up/(paper?592:1160))/.64)};
    o.last=t;
  }
  function lightAt(x,e){
    const art=e.previewLight||global.ArtRemaster,blast=global.Detonation.light;
    let light=.85+.52*blast.power*clamp(1-abs(x-blast.x-(e.localOffset||0))/358);
    light+=art._muzzleFloor*.36*clamp(1-abs(x-art._muzzleX)/320);
    for(const l of art._lampsCache)light+=l.intensity*.36*clamp(1-abs(x-l.x)/347);
    return min(1.48,light);
  }
  function paper(c,o,t,h,light){
    const phase=t*3+o.seed*23;
    const lift=2.2*sin(phase)+sin(phase*1.87)-h*.28;
    const angle=o.yaw*.82+sin(o.angle)*.58;
    c.translate(0,-h);c.rotate(angle);
    const flip=cos(o.angle),u=lift*(1-o.seed*.84);
    if(o.kind==='leaf'){
      c.scale(1,.34+.66*abs(flip));
      path(c,[-12,0,-6,-2,-4,-7,0,-4,6,-6,5,-2,10,0,2,4,-4,3],o.seed>.5?'#b46c37':'#7b7244','#342426');
      line(c,-14,0,6,-1,'#d5a862',1.1);return;
    }
    if(o.kind==='strip'){
      c.fillStyle='#775e42';c.fillRect(-10,-2,23,4);
      line(c,7,0,15,lift-2,'#9b7955',3);
      c.fillStyle='#c39876';c.fillRect(-8,-2,11,1.2);return;
    }
    c.scale(1,.47+.53*abs(flip));
    const white=light>1.17?'#c2baa4':'#918d86';
    path(c,[-15,-6,4,-6,14,-4+u,11,6,6,5,-15,6],white,'#0b1323',1.5);
    c.fillStyle='#4e4b4d';c.fillRect(-12,-4,9,2.4);
    c.fillRect(-11,1,13,1.3);c.fillRect(-11,3.4,8,1);
    path(c,[4,-6,14,-4+u,11,6,6,4],'#615d58');
    line(c,4,-5,13,-4+u,'#e1d8b8',1.5);
  }
  function small(c,o,camera,t,e){
    const k=1080/(1080-o.z),x=(o.x-camera)*k,y=.345*o.z*k;
    c.save();c.translate(x,y);c.scale(k,k);
    const h=o.height;
    c.globalAlpha=.75/(1+h*.058);
    oval(c,1,2,o.kind==='can'?13:16,3.6,'#010815');
    const light=lightAt(o.x,e);
    c.globalAlpha=min(1,.8*light);
    if(o.kind==='can'){
      c.translate(0,-6-h);c.rotate(o.yaw+sin(o.angle)*.32);
      c.fillStyle='#111627';c.fillRect(-10,-6,21,13);
      c.fillStyle=o.turn>.5?'#883730':'#627780';c.fillRect(-9,-5,18,10);
      c.fillStyle='#b9b8a4';c.fillRect(-9,-4,2,8);c.fillRect(-3,-4,4,8);
      c.fillStyle='#33161783';c.fillRect(-8,1,17,4);
      c.fillStyle='#fff9db79';c.fillRect(-9,-4,17,2);
      oval(c,9,0,3.4,6.6,'#999a8e');oval(c,9,0,2.4,4.7,'#333133');
      oval(c,9,2.2*cos(o.angle),1.4,2,'#101019');
    }else paper(c,o,t,h,light);
    c.restore();
  }
  const loose={small:[],cones:[],top:0};
  function prepare(e,surface){
    if(!e.player || e.shore)return;
    const {w,key}=surface;
    const a=state(e),first=Math.floor((e.cameraX-504)/w),last=Math.floor((e.cameraX+e.viewWidth+504)/w);
    const camera=e.cameraX+e.viewWidth*.5;
    const reduced=global.VfxSystem.reduced,low=global.ArtQuality?.level==='low';
    const t=e.time,age=global.District.clock(e);
    const van=e.convoyVan;
    const seam=e.preview?e.gate:e.atExit?e.journey.gate:e.journey?.post?.length?e.journey.entry:null;
    const leftOf=e.preview?!e.ahead:e.atExit;
    loose.small.length=loose.cones.length=0;
    loose.camera=camera;loose.time=age;loose.top=0;
    for(let n=first;n<=last;n++){
      let row=a.tiles.get(n);
      if(!row){
        row=makeTile(e,key,w,n);a.tiles.set(n,row);
        if(a.tiles.size>16)a.tiles.delete(a.tiles.keys().next().value);
      }
      for(const o of row){
        if(low&&o.kind!=='cone')continue;
        const energy=reduced?.83:1;
        for(const q of a.events)if(q.t<=t&&t-q.t<.31){
          const dx=o.x-q.x;
          if(abs(dx)<q.radius)kick(o,q.t,energy*q.force*(1-abs(dx)/q.radius*.77),q.dir||Math.sign(dx)||1);
        }
        if(van?.moving&&o.x>=a.lastVan&&o.x<=van.x+265&&o.x>van.x+209)
          kick(o,t,energy*(van.rush?.91:.48),1);
        if(o.kind!=='cone'&&abs(e.player.vx)>80&&abs(o.x-e.player.x)<21&&abs(o.z)<40&&t-o.last>1.5)
          kick(o,t,energy*.248,Math.sign(e.player.vx));
        sample(o,t);
        if(abs(o.x-camera)>e.viewWidth*.59+66)continue;
        if(seam!=null&&(leftOf?o.x>seam+51:o.x<seam-51))continue;
        if(o.kind==='cone'){
          o.lux=lightAt(o.x,e);loose.cones.push(o);
          if(o.height>0)loose.top=max(loose.top,Math.ceil(o.height+113));
        }else loose.small.push(o);
      }
    }
    if(van)a.lastVan=van.x+265;
    let kept=0;
    for(const q of a.events)if(q.t>t)a.events[kept++]=q;
    a.events.length=kept;
    return loose;
  }
  function draw(c,e,surface,items=prepare(e,surface),hardware=false){
    if(!items)return;
    const {camera,time}=items;
    c.save();c.translate(camera,e.groundY);
    if(!hardware)for(const o of items.cones)global.RoadCone.draw(c,o,camera,o.lux);
    for(const o of items.small)small(c,o,camera,time,e);
    c.restore();
  }
  global.RoadScatter={draw,prepare,follow};
})(window);
