// The combat systems consume unscaled actor-space anchors. Each actor keeps
// its own snapshot so the pool can be sorted again before the next frame.
(function(global){
  'use strict';
  const M=global.DayZMotion;
  const {sin,cos,min,max,PI}=Math;
  const {offset,support,write,point}=M;
  function local(row,id,x,y,a=0){
    const p=row[id]||(row[id]=[0,0,0]);
    p[0]=x;p[1]=y;p[2]=a;return p;
  }
  function world(z,key,o,x,y,k){
    const q=z[key]||(z[key]={});
    q.x=o.x+(o.flipX||1)*x*k;q.y=o.y+y*k;
    q.frame=o.time;
  }
  function anchor(z,key,o,p,x,y,k){
    const a=cos(p.a),b=sin(p.a);
    world(z,key,o,p.x+x*a-y*b,p.y+x*b+y*a,k);
  }
  function marks(z,o,f,k,top){
    const p=f.p,n=f.rig.num,g=f.gear;
    const hand=f.palm[1],tool=g[n===26&&f.action!=='hook'?1:0];
    const hit=tool&&!f.hidden[tool.key];
    world(z,'crown',o,p.head.x,top,k);
    world(z,'weaponGrip',o,hand.x,hand.y,k);
    world(z,'deviceHand',o,f.palm[0].x,f.palm[0].y,k);
    world(z,'toolTip',o,hit?tool.tx:hand.x,hit?tool.ty:hand.y,k);
    anchor(z,'socket',o,p.chest,11,-17,k);
    anchor(z,'sternum',o,p.chest,-3,-18,k);
    if(n===27){
      world(z,'catchGrip',o,p.battleaxe.x,p.battleaxe.y,k);
      z.catchGrip.a=p.battleaxe.a;
    }
    if(n===26&&f.hidden.hook){
      // A flying hook is connected to its owner's chain hand throughout
      // the recovery, even when the next animation carries a cleaver.
      Object.assign(z.toolTip,z.deviceHand);
    }else if(n===20){
      anchor(z,'socket',o,p.reservoir,0,1,k);
      anchor(z,'bottle',o,p.reservoir,1,1,k);
    }else if(n===21){
      anchor(z,'sawRoot',o,p.saw,-12,14,k);
      anchor(z,'sawHub',o,p.saw,-38,15,k);
    }else if(n===22){
      anchor(z,'sight',o,p.launcher,-20,-8,k);
      world(z,'outlet',o,g[0].tx,g[0].ty,k);
    }else if(n===24){
      anchor(z,'conductor',o,p.shield,-10,-14,k);
      anchor(z,'arrester',o,p.shield,6,-17,k);
      anchor(z,'coilHub',o,p.shield,0,0,k);
      Object.assign(z.outlet||(z.outlet={}),z.deviceHand);
      if(f.action==='mortar')Object.assign(z.toolTip,z.deviceHand);
    }else if(n===25){
      anchor(z,'edge',o,p.saber,-32,0,k);
      world(z,'pistol',o,hand.x,hand.y,k);
      if(f.action==='mortar')Object.assign(z.toolTip,z.pistol);
    }else if(n===28){
      anchor(z,'valve',o,p.tank,3,-4,k);
      anchor(z,'jet',o,p.nozzle,-42,5,k);
    }else if(n===29||n===31){
      anchor(z,'mouth',o,p.jaw,-9,0,k);
      if(n===29)anchor(z,'gland',o,p.sacs,0,0,k);
      if(n===31){
        world(z,'emitter',o,p.core.x,p.core.y,k);
        world(z,'sternum',o,p.core.x,p.core.y,k);
      }
      if(f.action==='acid')Object.assign(z.toolTip,z.mouth);
      if(f.action==='beam')Object.assign(z.toolTip,z.emitter);
    }
  }
  function supportX(edge,a,flex){
    let bottom=-Infinity,left=0,right=0;
    const c=cos(a),s=sin(a);
    for(let i=0;i<edge.length;i+=2){
      const v=edge[i+1]+(flex?flex.shift+flex.amount*flex.guide.profile[i/2]:0);
      const x=c*edge[i]-s*v,y=s*edge[i]+c*v;
      if(y>bottom+.27){left=right=x;bottom=y;}
      else if(y>=bottom-.27){left=min(left,x);right=max(right,x);}
    }
    return (left+right)*.5;
  }
  function legs(row,f,k){
    const feet=row.legs||(row.legs=[{ankle:{}},{ankle:{}}]);
    for(let i=0;i<2;i++){
      const leg=feet[i],a=leg.ankle,key='shoe'+i;
      const shoe=f.p[key],sole=f.rig.edge[key],calf=f.p['calf'+i];
      const lift=max(0,-k*(shoe.y+support(sole,shoe.a)));
      a.x=k*shoe.x;a.y=k*shoe.y;a.r=shoe.a;a.lift=lift;
      a.tx=k*supportX(sole,shoe.a,f.foot[i].bend);a.hidden=!!f.hidden[key];
      a.phase=f.foot[i].t;a.planted=f.foot[i].lock&&lift<4;
      leg.kx=calf.x*k;leg.ky=calf.y*k;leg.b=calf.a;
    }
  }
  // A contact can be a paw, a supporting palm or the bottom corner of
  // a heavy tool. Measure it in the local pose, before the lane transform.
  const pawIds=['hand0','hand1','shoe0','shoe1'];
  const palms=['hand0','hand1'],sledge=['mallet'];
  function presses(row,f,k,ids){
    const pads=row.pads||(row.pads=[]),r=f.rig;
    for(let i=0;i<ids.length;i++){
      const id=ids[i],p=f.p[id],hull=r.edge[id],a=pads[i]||(pads[i]={});
      a.lift=100;
      if(f.hidden[id]||!p||!hull)continue;
      const bottom=support(hull,p.a);
      const lift=max(0,-k*(p.y+bottom));
      if(lift>13)continue;
      let left=Infinity,right=-Infinity;
      const co=cos(p.a),sn=sin(p.a);
      for(let j=0;j<hull.length;j+=2){
        if(sn*hull[j]+co*hull[j+1]<bottom-4.35)continue;
        const x=co*hull[j]-sn*hull[j+1];
        left=min(left,x);right=max(right,x);
      }
      a.x=k*(p.x+(left+right)*.5);
      a.width=max(4.4,min(15,(right-left)*.56))*k;
      a.lift=lift;
    }
  }
  function mouth(row,f,k){
    const p=f.p,v=f.targets[0],n=f.rig.num;
    if(n===15){
      local(row,'mouth',k*p.stream.x,k*p.stream.y);
      local(row,'tank',k*p.level.x,k*p.level.y);
      row.strand=f.stream;
      if(f.stream===8){
        const m=offset(v,p.stream,-13.158307,4.836452);
        local(row,'launch',k*m.x,k*m.y);
      }else row.launch=null;
    }
    if(n===16){
      local(row,'howl',k*f.howlX,k*f.howlY);
    }
    return row;
  }
  function emitWave(wave,raw,f,k){
    if(wave.life<wave.maxLife-.081)return;
    wave.x=raw.x+(raw.flipX||1)*f.howlX*k;
    wave.y=raw.y+f.howlY*k;
  }
  function capture(f,z,raw,input,k,scale,state){
    const row=state.pose||(state.pose=[]);
    const r=f.rig,p=f.p,n=r.num;
    const pool=state.rows||(state.rows=[]);
    let len=0;
    for(const node of f.nodes){
      const id=node[0],a=pool[len]||(pool[len]=['',0,0,0]);
      a[0]=id;a[1]=node[1]*k;a[2]=node[2]*k;a[3]=node[3];a.mesh=node.mesh;a.bend=node.bend;
      row[len++]=a;
    }
    row.length=len;
    row.cast=n;row.source=input;row.unit=k;
    row.phase=f.phase;row.movement=f.drive;
    row.detachable=n!==18&&n!==12&&n!==9;
    row.wounded=!!(input.armLost||input.legCrippled);
    local(row,'hip',p.root.x*k,p.root.y*k);
    local(row,'chest',k*(p.chest.x-(n===7?37:0)),k*p.chest.y);
    if(n!==7)legs(row,f,k);
    if(n===7)presses(row,f,k,pawIds);
    else if(n===8||n===12||n===30||n===31)presses(row,f,k,palms);
    else if(n===23)presses(row,f,k,sledge);
    let top=p.head.y-support(r.edge.head,p.head.a+PI);
    if(p.hat&&!f.hidden.hat){
      top=min(top,p.hat.y-support(r.edge.hat,p.hat.a+PI));
      local(row,'helmet',p.hat.x*k,p.hat.y*k,p.hat.a);
      if(n===10)anchor(z,'armorMark',raw,p.hat,-14.92,.17,scale);
    }else row.helmet=null;
    if(p.hair)top=min(top,p.hair.y-support(r.edge.hair,p.hair.a+PI));
    if(n===17){
      top=min(top,p.crest.y-support(r.edge.crest,p.crest.a+PI));
      const core=offset(f.targets[0],p.belly,-.089188,7.242965);
      local(row,'core',core.x*k,core.y*k);
      row.heat=f.heat;
    }
    row.crown=-top*scale;
    const hand=f.palm[1],item=f.gear[0];
    if(n===11){
      if(item&&!f.hidden[item.key]){
        local(row,'shield',item.x*k,item.y*k,item.a);
        anchor(z,'armorMark',raw,item,-13.1,-3.42,scale);
      }
      else row.shield=null;
    }
    if(n===12){
      const load=row.load=M.loadStone(f);
      const stone=local(row,'stone',k*(load?load.x:hand.x-2.6),k*(load?load.y:hand.y-3.1));
      if(load){load.worldX=raw.x;load.worldY=raw.y;load.unit=scale;load.flip=raw.flipX||1;}
      if(z.castSlab&&load?.slab){
        z.castSlab.handX=raw.x+stone[0]*(raw.flipX||1)*scale/k;
        z.castSlab.handY=raw.y+stone[1]*scale/k;
      }
    }
    if(n===18&&item)local(row,'fork',k*item.tx,k*item.ty);
    if(n===19){
      row.elapsed=z.helmetBash?.elapsed;
      if(item){
        // The glint belongs to the actual edge touching the street. The
        // marked combat tip is higher when the axe is being dragged.
        const vs=r.edge.axe,c=cos(item.a),s=sin(item.a);
        let x=0,y=-Infinity;
        for(let i=0;i<vs.length;i+=2){
          const h=vs[i]*s+vs[i+1]*c;
          if(h>y){y=h;x=vs[i]*c-vs[i+1]*s;}
        }
        local(row,'tip',(item.x+x)*k,(item.y+y)*k);
      }else row.tip=null;
    }
    if(z.ride||z.wire)local(row,'hook',hand.x*k,hand.y*k);
    else row.hook=null;
    if(z.raidCase||n===19)local(row,'grip',hand.x*k,hand.y*k,hand.a);
    else row.grip=null;
    if(n===15||n===16)mouth(row,f,k);
    if(n===16){
      if(z._cryWave){emitWave(z._cryWave,raw,f,scale);z._cryWave=null;}
      if(z._pullWave){emitWave(z._pullWave,raw,f,scale);z._pullWave=null;}
    }
    if(n>=20)marks(z,raw,f,scale,top);
    z._paintedPose=row;
    return row;
  }
  Object.assign(M,{capture,marks,mouth,supportX});
})(window);