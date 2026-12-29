// Sub-checkpoints belong to physical progress only. Never store a live
// enemy list or accept an arbitrary world coordinate from a save file.
(function(global){
  'use strict';
  function valid(o){
    if(!o || !Number.isInteger(o.n)||o.n<1||o.n>9)return null;
    const bounded=(a,max)=>Number.isInteger(a)&&a>0&&a<=max?a:0;
    return {n:o.n,bits:bounded(o.bits,511),weak:bounded(o.weak,511),
      spare:bounded(o.spare,4),cells:bounded(o.cells,3),
      railTime:bounded(o.railTime,6200),clean:bounded(o.clean,5),reflected:bounded(o.reflected,6),
      hull:bounded(o.hull,10000),kills:bounded(o.kills,100000),
      pierFocus:bounded(o.pierFocus,7),pierBlast:bounded(o.pierBlast,7),
      mini:!!o.mini,surge:!!o.surge,seconds:bounded(o.seconds,86400)};
  }
  function skipStreet(e,x){
    for(const g of e.route?.groups||[])if(g.x<x){
      g.wake=true;
      for(const s of g.sleepers)s.ready=true;
      if(g.rail)Object.assign(g.rail,{hp:0,triggered:true,exploded:true,brokenAt:-15});
    }
  }
  function resume(e,t,mem){
    const w=valid(mem?.way);
    if(!w||!mem.atSite||t.atBoss||e.onRoad)return;
    const n=w.n,p=e.player,q=t.push,m=e.dayConfig,ai=global.EnemySystem;
    const line=e.route?.posts,props=global.PropsSystem;
    if(e.shore){
      const s=e.shore;
      if(n!==1||m.missionId!=='d1_m0')return;
      const x=s.start+s.path.drum;
      s.beat='wreck';s.phase='advance';
      s.focusKills=w.pierFocus;s.barrelKills=w.pierBlast;
      s.blast={x,t:-9};
      s.farthest=s.path.drum+62;
      s.lastX=p.x=s.start+s.farthest;
      if(!t.returning){
        if(mem.hp>0)p.hp=Math.min(p.maxHp,mem.hp);
        if(mem.mags?.pistol!=null)
          p.mags.pistol=Math.min(global.GameData.getWeaponStats('pistol').magSize,Math.max(0,mem.mags.pistol));
      }
    }else if(t.roof){
      if(!global.RoofRun.resume(e,t,w))return;
    }else if(m.type==='reach' && line && n<=line.posts.length){
      const last=line.posts[n-1];
      for(const post of line.posts.slice(0,n)){
        post.count=post.total;
        post.start=post.openedAt=-15;
        post.next=post.waves.length;post.waiting=[];
        if(post.kind==='patrol'){post.driver=true;post.blast=-15;}
      }
      line.index=n;
      if(line.vehicle)line.vehicle.x=last.x;
      p.x=last.x+74;
      skipStreet(e,p.x);
    }else if(q?.dark&&n<q.nodes.length){
      for(const node of q.nodes.slice(0,n))node.lit=-12;
      const last=q.nodes[n-1];
      last.active=3.1;
      p.x=last.x+17;
      for(const h of q.hatches)if(h.x<p.x)h.spent=true;
      q.lastLit=q.index=n;
      e.night.lit=n+Math.min(w.spare,q.nodes.length-n);
      e.night.hits=w.cells;
      e.night.raid=e.night.plan.filter(a=>a[0]<=w.seconds).length;
    }else if(q?.carts&&n<=q.carts.length){
      const x=q.carts[n-1].x;
      p.x=x+235;
      q.furthest=p.x-t.site;
      q.run=Math.floor(q.furthest/q.span*m.target);
      for(const c of q.carts.slice(0,n)){
        c.from=c.x;c.x+=90;c.end=-15;c.hatch.spent=true;
      }
      e.blitz.next=e.blitz.runs.filter(a=>a[0]<=q.run).length;
    }else if(m.type==='bio_retrieval'&&n<e.bioCases.length){
      const box=e.bioCases[n],d=props.drone;
      for(const item of e.bioCases){
        item.collected=item.id<n;
        item.unlocked=item.id<=n;
      }
      e.bioCasesCollected=props.bioCasesCollected=n;
      props.bioDropZoneX=d.from=d.to=box.drop;
      p.x=e.bioCases[n-1].drop;
      if(m.day===2)ai.labPatrol=n;
    }else if(m.type==='purge_nests'&&n<e.nests.length){
      const done=e.nests.filter(a=>w.bits&(1<<a.id));
      if(done.length!==n)return;
      for(const a of done){
        a.destroyed=true;a.hp=0;a.removedAt=-15;
        a.ruptured=!!(w.weak&(1<<a.id));
      }
      e.nestsDestroyed=n;
      const first=e.nests.find(a=>!a.destroyed);
      const cleared=done.filter(a=>a.id<first.id);
      p.x=cleared.length?cleared[cleared.length-1].x+52:t.site;
    }else if(m.type==='defend'){
      if(!global.Dynamo.resume(e,w))return;
    }else if(m.type==='convoy'&&n===1){
      const v=e.convoyVan;
      v.x=Math.round(380+(v.targetX-380)*.52);
      v.hp=Math.min(v.maxHp,Math.max(w.hull,t.returning?Math.ceil(v.maxHp*.55):1));
      v.nextRaid=v.raids.filter(a=>a[0]<=v.x).length;
      p.x=v.x+73;
      skipStreet(e,v.x+261);
    }else return;
    t.way=w;
    t.fieldKills=w.kills;
    t.startSeconds=w.seconds;
    e.cameraX=p.x-e.viewWidth*.405;
    if(e.companion)e.companion.x=p.x-87;
    e._radioEvents.length=0;
    ai.miniBossSpawned=w.mini;
    ai.surgeTriggered=w.surge;
    ai._featuredEnemySpawned=ai.initialBurstDone=true;
    ai.spawnTimer=1.48;
    p.invuln=Math.max(p.invuln,1);
  }
  function update(e,t){
    const type=e.dayConfig.type,q=t.push,ai=global.EnemySystem,p=e.player;
    const prev=t.way?.n||0;
    let n=0,bits=0,weak=0,hull=0,x;
    if(e.shore){
      const s=e.shore;
      // The quay is quiet between the broken drum and the attack from
      // the rear. Save a fixed landing here, never a live explosive.
      x=s.start+s.path.drum+62;
      if(prev||s.beat!=='wreck'||!s.blast||p.x<x)return;
      n=1;
    }else if(t.roof){
      n=t.roof.index;
      if(n<=prev)return;
      x=t.roof.locks[n-1].back;
    }else if(type==='reach'){
      const line=e.route?.posts;
      if(!line||line.index<=prev)return;
      const last=line.posts[line.index-1];
      if(p.x<last.x+42)return;
      x=last.x;
      n=line.index;
    }else if(q?.dark){
      if(q.finished||q.index<=prev)return;
      n=q.index;x=q.nodes[n-1].x;
    }else if(q?.carts){
      const c=q.carts[prev];
      if(!c||p.x<(c.from??c.x)+235)return;
      n=prev+1;x=p.x;
    }else if(type==='bio_retrieval'){
      const count=global.PropsSystem.bioCasesCollected;
      if(count<=prev||count>=e.bioCases.length)return;
      x=e.bioCases[count-1].drop;n=count;
    }else if(type==='purge_nests'){
      n=e.nestsDestroyed;
      if(!n||n<=prev||n>=e.nests.length)return;
      for(const a of e.nests)if(a.destroyed){
        bits|=1<<a.id;
        if(a.ruptured)weak|=1<<a.id;
      }
      x=p.x;
    }else if(type==='defend'&&e.generator?.dynamo){
      const g=e.generator;
      n=global.Dynamo.checkpoint(g);
      if(!n||n<=prev)return;
      x=g.x;hull=Math.ceil(g.hp);bits=g.dynamo.shut;
    }else if(type==='convoy'){
      const v=e.convoyVan;
      if(prev||v.gripped||v.boarded||v.x<380+(v.targetX-380)*.52||Math.abs(p.x-v.x)>372)return;
      n=1;hull=Math.ceil(v.hp);x=p.x;
    }else return;
    t.way={n,bits,weak,hull,mini:ai.miniBossSpawned,surge:ai.surgeTriggered,
      seconds:Math.round((t.startSeconds||0)+e.elapsed),kills:(t.fieldKills||0)+e.kills};
    if(e.shore){
      t.way.pierFocus=e.shore.focusKills;
      t.way.pierBlast=e.shore.barrelKills;
    }
    if(q?.dark){
      t.way.spare=Math.max(0,Math.min(q.nodes.length,e.night.lit)-q.lastLit);
      t.way.cells=e.night.hits;
    }
    if(t.roof){
      t.way.railTime=Math.ceil(t.roof.clock*100);
      t.way.clean=e.rail.clean;
      t.way.reflected=e.rail.reflected;
    }
    t.pin={x,at:e.time};
    global.Journey.secure(e);
    global.EventBus.emit('journey:pin',t.pin);
  }
  global.Waypoints={valid,resume,update};
})(window);