// Once broken free by a direct blow, a helmet or riot shield can carry the
// blow into the next rank. This short flight belongs to combat. Only after
// the last possible contact does the effect pool take over the bounce.
(function(global){
  'use strict';
  const {min,max,abs}=Math;
  const flying=[];
  const reset=()=>{flying.length=0;};
  function throwFrom(e,z,kind,x,y,d,strong){
    const shield=kind==='shield';
    const dir=d||-z.facing||1,groundY=(e.groundY||e.laneBottom)+6;
    const g={kind,x,y,groundY,dir,owner:z,vy:shield?-84:-70,
      vx:dir*(shield?554:617)*(strong?1.13:1),age:0,
      size:shield?26:19,rot:shield?dir*.18:0,vrot:dir*(shield?8:12.5),
      life:shield?9.5:11.5,bounced:false,first:null};
    g.flip=-z.facing||dir;
    // The logical hit volume stays independent of render frequency. Ease
    // out the small difference between a bobbing brim and the flight centre.
    if(global.DayZBattle?.releaseGear?.(z,g)){
      flying.push(g);
      return;
    }
    if(shield&&z._paintedPose?.shield){
      const [u,v,r]=z._paintedPose.shield;
      const k=z.roadScale||1;
      g.launchDX=z.x+g.flip*k*u-x;
      g.launchDY=z.y-(z.jumpZ||0)+k*v-y;
      g.rot=r*g.flip;
    }else if(!shield){
      const h=z._paintedPose?.find?.(p=>p[0]==='head');
      if(h){
        const a=h[3],k=z.railJump?.scale||z.roadScale||1;
        g.launchDX=z.x+g.flip*k*(h[1]+2.35*Math.cos(a)+17.5*Math.sin(a))-x;
        g.launchDY=z.y-(z.jumpZ || 0)+k*(h[2]+2.35*Math.sin(a)-17.5*Math.cos(a))-y;
        g.rot=a*g.flip;
      }
    }
    flying.push(g);
  }
  function strike(e,g,z){
    const c=global.CombatSystem,vfx=global.VfxSystem;
    const shield=g.kind==='shield',armored=z.armor>0;
    const power=shield?(g.first?39:55):36;
    const hp=e.dayConfig?.hpScale||max(1,e.endlessScale||1);
    const originY=max(z.y-(z.jumpZ||0)-(global.ZDPuppet?.visualHeight(z)??z.height),g.y);
    const x=g.x+g.dir*(shield?16:9),y=originY;
    c.damageZombie(z,Math.round(power*hp),shield?212:138,g.dir,true,
      {id:'loose_armor',fixedDamage:true,_hitX:x,_hitY:y},e);
    vfx.addImpactDecal(x,y,g.dir,z.blood,false,true,!shield,false,z.uid);
    global.EventBus.emit('gear:contact',{x:g.x,kind:g.kind,z,second:!!g.first});
    if(!z._dead&&z.hp>0&&!armored){
      z.stagger=max(z.stagger||0,shield?.49:.29);
      z.exposedTimer=max(z.exposedTimer||0,shield?1.15:.83);
      z.guardStrikePending=false;z._swingTarget=null;
      z.attackTimer=max(z.attackTimer||0,.39);
    }
    // A solid plate stops the flight. A shield can plough through one
    // unarmoured body, losing angular and linear speed on the first hit.
    if(!armored&&shield&&!g.first){
      g.first=z;g.vx*=.79;g.vrot*=.88;g.vy=-38;
      return false;
    }
    g.vx*=-.23;g.vy=shield?-196:-237;g.vrot*=-.8;
    return true;
  }
  function release(g){
    g.owner=null;g.first=null;
    global.VfxSystem.settleMetal(g);
  }
  function update(e,dt){
    for(let i=flying.length-1;i>=0;i--){
      const g=flying[i],shield=g.kind==='shield';
      let span=min(dt,.508-g.age),done=false;
      // Split only at an actual contact. Checking the entire segment prevents
      // skipping a narrow target on slow displays and gives both hits time
      // to resolve on frames where the pack is tightly bunched.
      for(let contact=0;span>1e-8 && contact<3;contact++){
        const d=g.dir,g0=shield?706:776;
        const distance=span*abs(g.vx);
        let hit=null,horizon=span;
        for(const z of global.EnemySystem.zombies){
          if(!z||z===g.owner||z===g.first||z._dead||z.hp<=0||z.isMiniBoss||z.isBoss||
             z._postDrop||z.hatch||z.ride||z.railJump?.stage==='waiting')continue;
          const reach=(shield?19:11)+min(22,z.width*.24);
          const edge=(z.x-g.x)*d;
          if(edge<0||edge>distance+reach)continue;
          const when=max(0,(edge-reach)/abs(g.vx));
          if(when>horizon)continue;
          const foot=z.y-(z.jumpZ||0);
          const y=g.y+when*(g.vy+.5*g0*when),r=shield?23:14;
          if(y>foot+r||y<foot-(global.ZDPuppet?.visualHeight(z)??z.height)-r)continue;
          if(hit&&when===horizon&&(z.x-hit.x)*d>=0)continue;
          hit=z;horizon=when;
        }
        g.x+=g.vx*horizon;
        g.y+=horizon*(g.vy+.5*g0*horizon);g.vy+=horizon*g0;
        g.rot+=horizon*g.vrot;g.age+=horizon;span-=horizon;
        if(!hit)break;
        if(strike(e,g,hit)){done=true;break;}
      }
      if(done||g.age>=.508-1e-7||g.y>=g.groundY-3){
        flying.splice(i,1);
        release(g);
      }
    }
  }
  global.LooseArmor={flying,throwFrom,update,reset};
})(window);
