// Weight transfer and weapon handling on the existing articulated rigs.
// Calculate a weapon socket from the finished pose, including facing and
// pelvis rotation. The render passes can then put sparks on a moving blade.
(function(global){
  'use strict';
  const smooth=t=>t<=0 ? 0 : t>=1 ? 1 : t*t*(3-2*t);
  const mix=(a,b,t)=>a+(b-a)*t;
  function toParent(p,g){
    const c=Math.cos(g.rotation.z),s=Math.sin(g.rotation.z), x=p.x,y=p.y;
    p.x=g.position.x+c*x-s*y;
    p.y=g.position.y+s*x+c*y;
  }

  function anchor(rec,opts,out,arm,dx,dy){
    out.x=dx;out.y=dy;
    if (arm) toParent(out,rec.armFG);
    toParent(out,rec.torsoG);
    toParent(out,rec.pelvis);
    out.x=opts.x+out.x*rec.root.scale.x;
    out.y=opts.y-out.y*rec.root.scale.y;
    out.frame=opts.time;
    return out;
  }

  function bend(rec,rig,angle){
    // Recompute the floor constraint after moving the knees.
    const sole=(upper,lower,hip)=>hip[1]-rig.thigh.boneLen*Math.cos(upper.rotation.z)-
      rig.shin.soleDrop*Math.cos(upper.rotation.z+lower.rotation.z);
    const floor=()=>Math.min(sole(rec.thighFG,rec.shinFG,rig.torso.hipF),
      sole(rec.thighBG,rec.shinBG,rig.torso.hipB));
    const a=floor();
    rec.thighFG.rotation.z-=angle;
    rec.shinFG.rotation.z+=angle*1.65;
    rec.thighBG.rotation.z-=angle*.38;
    rec.shinBG.rotation.z+=angle*1.35;
    rec.pelvis.position.y+=a-floor();
  }

  // Set a world pitch rather than a local shoulder angle. This keeps the
  // weapon on target while the spine braces against its recoil.
  function brace(rec,alpha,lean,pitch,nod,elbow){
    const spine=rec.torsoG.rotation;
    spine.z=mix(spine.z,lean,alpha);
    rec.headG.rotation.z=mix(rec.headG.rotation.z,nod-spine.z*.68,alpha);
    rec.armFG.rotation.z=mix(rec.armFG.rotation.z,-pitch-spine.z,alpha);
    rec.armBG.rotation.z=mix(rec.armBG.rotation.z,elbow,alpha);
  }

  function elite(rec,rig,opts){
    const z=opts.actor, state=z.eliteState, t=opts.time, h=rec.pelvis.position;
    const kick=t-(z.firedAt??-1);
    let dx=-34, dy=-11;
    if (z.breakUntil>t){
      const u=1-(z.breakUntil-t)/.46;
      const a=smooth(u*6)*smooth((1-u)*3);
      bend(rec,rig,a*.52);
      brace(rec,a,-.3+.64*u,.21-u*.63,-.43+.75*u,.65);
      h.x+=Math.sin(u*Math.PI*2)*4;
    } else if(z.ambush?.stage==='wind'){
      const u=smooth((t-z.ambush.at)/z.ambush.wind);
      const draw=Math.sin(Math.PI*u);
      const chain=state==='anchor';
      const go=smooth((u-.56)*2.28);
      bend(rec,rig,draw*.39+go*.25);
      brace(rec,smooth(u*4),-.32*draw+.29*go,chain?.53-.48*go:.32+.71*draw-.08*go,
        -.19*draw+.18*go,.38*draw-.73*go);
      h.x+=draw*3.1-go*4.8;
    } else if (z.type==='executioner'){
      const rev=state==='rev', run=state==='rush'||state==='haul';
      if (rev||run){
        const wind=rev ? smooth((t-z.revAt)/.21) : 1;
        const u=run ? smooth((t-z.rushAt)/.15) : 0;
        const jitter=Math.sin(t*89)*.034+Math.sin(t*42)*.014;
        bend(rec,rig,wind*(1-u)*.55);
        h.x+=wind*(2.5-u*8);
        brace(rec,wind,-.15+u*.48,.6-.37*u+jitter,.19-.18*u,.48-u*.66);
      } else if (z.ambush?.stage==='recover'){
        const d=z.ambush.device;
        const u=smooth((t-d.start)/.24),tug=smooth((t-d.land)/d.fuse);
        bend(rec,rig,.49*u);
        brace(rec,u,.09-.42*tug,-.28+.47*tug,.06+.11*tug,-.82+.87*tug);
        h.x+=(-4+9*tug)*u;
      } else if (z.sawStuckTimer>0){
        const f=smooth((1.8-z.sawStuckTimer)/.15)*smooth(z.sawStuckTimer/.24);
        bend(rec,rig,.56*f);
        brace(rec,f,.71,-.91+Math.sin(t*49)*.045,.23,-.33);
        h.x-=5*f;
      }
    } else if (z.type==='plague_doc'){
      dx=-34;dy=-16;
      if (state==='brew' || kick<.3) {
        const a=state==='brew' ? smooth((t-z.brewAt)/.21) : smooth(1-kick/.3);
        const recoil=kick<.3 ? Math.sin(kick*12)*a : 0;
        bend(rec,rig,a*.32);
        brace(rec,a,.19-.32*recoil,.48+.08*recoil,.08,-.2);
        h.x+=a*(-2.6+6*recoil);
      } else if (state==='smoke_hop'){
        const f=Math.sin(Math.PI*z.eliteTimer/.46);
        brace(rec,f,-.27,.66,-.13,-.54);
        rec.thighFG.rotation.z-=.36*f;
      }
    } else if (z.type==='commando_z'){
      dx=-30;dy=-14;
      if (state==='aim'||kick<.3){
        const a=state==='aim' ? smooth((t-z.aimAt)/.22) : smooth(1-kick/.30);
        const recoil=kick<.24 ? Math.sin(Math.PI*kick/.24) : 0;
        bend(rec,rig,a*.35);
        brace(rec,a,.18-.4*recoil,.72+.33*recoil,.05-.2*recoil,-.62);
        h.x+=a*(-2+6*recoil);
      }
    }
    z.toolTip=anchor(rec,opts,z.toolTip||{},true,dx,dy);
    if (z.cell || t-z.disconnectAt<.4)
      z.socket=anchor(rec,opts,z.socket||{},false,9,16);
  }

  const tools={
    juggernaut:[-19,-22],butcher:[-23,-9],alpha_butcher:[-23,-9],
    warden:[-23,-12],general_z:[-36,-17],fire_chief:[-26,-11],
    matriarch:[-24,-10],colossus:[-37,-5],overlord:[-37,-5]
  };
  function boss(rec,rig,opts) {
    const z=opts.actor,d=z.duel,t=opts.time,move=d.action;
    const base=rec.pelvis.position, front=rec.armFG.rotation;
    const age=t-d.since, release=t-d.releaseAt;
    const cutting=move==='slash'||move==='cross';
    const salvo=move==='cross'?.245:.166;
    const fracture=rig.costume && (move==='rift'||move==='flame');
    const follow=cutting ? salvo*2 : move==='reactor'?.44:fracture?(d.active||0):0;
    const recovering=z.state==='chase' && release>=0 && release<.34+follow;
    const wind=z.state==='windup';
    const u=d.duration ? Math.min(1,Math.max(0,age/d.duration)) : 0;
    const w=wind ? smooth(u*(move==='rift'?2.58:4)) : recovering ? smooth(1-(release-follow)/.34) : 0;
    const breath=Math.sin(t*7.3);
    const hammer=z.type==='juggernaut';
    const plated=z.type==='warden';
    const heavy=z.type==='colossus'||z.type==='overlord';
    const tumble=global.BossAttacks.rushes[move];
    const broken=t-d.breakAt;
    if(z.entrance || z.entranceLanded!=null && t-z.entranceLanded<.32){
      const landing=z.entranceLanded!=null;
      const weight=landing?1-smooth((t-z.entranceLanded)/.32):smooth((t-z.entrance.release)*5.3);
      bend(rec,rig,weight*(landing?.91:.49));
      rec.thighFG.rotation.z-=weight*(landing?.63:.45);
      rec.shinFG.rotation.z+=weight*.54;
      rec.thighBG.rotation.z+=weight*.18;
      brace(rec,1,.28-.3*weight,-.2-.48*weight,.06,-.66*weight);
    }else if (broken<.98 || z.exhaustedTimer>0){
      const f=broken<.98 ? smooth(broken*13)*smooth((.98-broken)*4) : smooth(z.exhaustedTimer*3);
      bend(rec,rig,.64*f);
      const shock=broken<.29 ? Math.sin(Math.PI*broken/.29) : 0;
      brace(rec,f,.56+.052*breath-.88*shock,-.32+shock*.75,
        .49-.56*shock,.44+.1*breath);
      base.x+=f*(shock*6-4);
    } else if (z.state==='overlord_jump'){
      const v=1-z.stateTimer/d.active, tuck=Math.sin(v*Math.PI);
      rec.thighFG.rotation.z-=tuck*.58;
      rec.shinFG.rotation.z+=tuck*.5;
      rec.thighBG.rotation.z+=tuck*.32;
      brace(rec,1,.28-.38*tuck,-.7*tuck-.39,-.13+.34*v,-.93*tuck);
    } else if (z.state==='beam_charge'){
      const fire=z.stateTimer<=0;
      const a=smooth(u*4);
      const vibrate=fire ? Math.sin(t*72)*.04 : .024*Math.sin(t*48)*u;
      bend(rec,rig,.46*a);
      brace(rec,a,(fire ? -.12 : .12)+vibrate,-.69+.14*u,.22,-.44);
      base.x+=a*(fire?4.7:-1.4);
    } else if (tumble && (wind || z.state===tumble[0])){
      const f=wind ? smooth(u*4) : 1;
      const run=wind ? 0 : smooth(release*9);
      const lean=.06+.35*run;
      bend(rec,rig,(1-run)*f*.65);
      base.x+=f*(3.3-run*10);
      let pitch=hammer ? .52 : heavy ? -.28 : .23;
      if (move==='whirl') pitch=.54+Math.cos(t*18)*.21;
      if (move==='blade'||move==='command')pitch=.36;
      brace(rec,f,lean,pitch+run*.12,-.07+.15*run,run*.51-.12);
    } else if (z.state==='breaker' || (w && (move==='rift'||move==='flame'||move==='freight'))){
      // A low centre of mass at contact, with the hammer trailing the hips.
      const fall=wind ? smooth((u-.7)/.3) : 1;
      const hold=z.state==='breaker' ? (fracture?1:smooth(z.stateTimer/.22)) : w;
      bend(rec,rig,(.3+fall*.52)*hold);
      const pull=wind ? smooth((u-.22)*2.1) : 1;
      const back=hammer ? 3.08+pull*.57 : .05+pull*.27;
      const armed=hammer&&rig.costume;
      brace(rec,hold,-.08-.12*pull+fall*(armed?.68:.89),back*(1-fall)-fall*.58,.07+.03*pull+fall*.16,.26-.46*fall);
      base.x+=hold*(3-(armed?6.6:10)*fall);
    } else if (w) {
      const cast=wind ? smooth((u-.72)/.28) : 1;
      const hook=move==='hook'||move==='axe'||move==='cleaver';
      const slash=cutting;
      const ready=move==='leap' ? -.44 : hook ? -.48 : slash ? 1.1 : plated ? .42 : heavy ? -1.30 : .8;
      let end=move==='leap' ? -.36 : slash ? .48 : hook ? .47 : heavy ? -.06 : -.14;
      if(recovering && cutting) {
        const flow=Math.min(2,release/salvo);
        end+=.56*(.5-.5*Math.cos(Math.PI*flow));
        base.x+=1.2*Math.sin(Math.PI*flow*2);
      }else if(recovering && move==='reactor'){
        end-=.61*Math.sin(Math.PI*Math.min(1,release/.44));
      }
      bend(rec,rig,(move==='leap' ? .65 : .26)*w);
      const anticipate=wind ? smooth((u-.2)*2) : 1;
      brace(rec,w,-.09-.09*anticipate+cast*.53,mix(ready-.14+.16*anticipate,end,cast),.08+.085*cast,
        move==='brood'||move==='rain' ? -.88 : -.11);
      base.x+=w*(3-8*cast);
    } else if (!z.attackAnim && z.bloodlust) {
      front.z+=.17+.06*breath;
    }
    if (wind && (move==='rift'||move==='freight') && hammer && !rig.costume && u<.64) {
      // The hammer is on the far side of the helmet until it swings past.
      rec.armFM.renderOrder=rec.headM.renderOrder-1;
    }
    if(rec.greaves)global.PoweredGait.aim(rec,rig,opts);
    const tip=tools[z.type];
    if (tip) z.toolTip=anchor(rec,opts,z.toolTip||{},true,tip[0],tip[1]);
    z.socket=anchor(rec,opts,z.socket||{},false,rig.torso.shF[0],rig.torso.shF[1]);
    z.sternum=anchor(rec,opts,z.sternum||{},false,heavy?-3.3:-4,heavy?21:rig.torso.shF[1]-.5);
    if(plated)z.conductor=anchor(rec,opts,z.conductor||{},true,-23,0);
    if(z.type==='fire_chief') z.valve=anchor(rec,opts,z.valve||{},false,16.3,12);
    z.crown=anchor(rec,opts,z.crown||{},false,rig.torso.neck[0],rig.torso.neck[1]+rig.head.h*.5);
  }
  // Copy the last rendered joints, not the pooled mesh. The next frame
  // may already have handed this rig to another enemy.
  const joints=['pelvis','torsoG','headG','armFG','armBG','thighFG','shinFG','thighBG','shinBG'];
  function remember(rec,z){
    const pose=z.rigPose||(z.rigPose=new Float32Array(11));
    for(let i=0;i<joints.length;i++)pose[i]=rec[joints[i]].rotation.z;
    pose[9]=rec.pelvis.position.x;pose[10]=rec.pelvis.position.y;
  }

  function collapse(rec,rig,opts){
    const b=opts.fallen, t=opts.progress;
    const k=opts.fallDir*opts.flipX, a=opts.fall;
    const f=smooth((t-.05)/.32),hit=t<.36?Math.sin(t*Math.PI/.36):0;
    const weight=b.type==='overlord'||b.type==='colossus';
    const p=b.rigPose;
    if (b.spinning && !rig.costume?.spin && t<.24) {
      const turn=b.spinning+Math.PI*2*smooth(t/.24);
      const width=Math.cos(turn);
      rec.root.scale.x*=mix(width<0 ? Math.min(-.3,width) : Math.max(.3,width),1,smooth((t-.13)/.11));
    }
    const s=smooth((t-.16)/.44)*(1-smooth((t-.61)/.24));
    // Hips give way, the near shoulder carries the hit. Hands lag behind
    // the centre of mass, then roll back onto the armour on impact.
    bend(rec,rig,s*(weight?.72:.51));
    const tip=tools[b.type];
    const rest=tip ? Math.atan2(-tip[0],-tip[1]) : 1.09;
    const relax=smooth((t-.52)/.37);
    rec.armFG.rotation.z=mix(rec.armFG.rotation.z,rest+(k>0?-.19:.06),relax);
    rec.armBG.rotation.z=mix(rec.armBG.rotation.z,k>0 ? 1.68:1.39,relax);
    rec.thighBG.rotation.z=mix(rec.thighBG.rotation.z,k*.53,relax);
    rec.shinBG.rotation.z=mix(rec.shinBG.rotation.z,-k*.23,relax);
    rec.thighFG.rotation.z=mix(rec.thighFG.rotation.z,-k*.33,relax);
    rec.shinFG.rotation.z=mix(rec.shinFG.rotation.z,k*.92,relax);
    rec.torsoG.rotation.z+=k*(.15*s-(weight?.34:.145)*a);
    rec.headG.rotation.z+=k*(.26*s-(weight?.17:.09)*a);
    if(p && f<1){
      for(let i=0;i<joints.length;i++){
        const joint=rec[joints[i]].rotation;
        const alpha=i===3 || i===4 ? f*f : f;
        const delta=joint.z-p[i];
        joint.z=p[i]+alpha*Math.atan2(Math.sin(delta),Math.cos(delta));
      }
      rec.pelvis.position.x=mix(p[9],rec.pelvis.position.x,f);
      rec.pelvis.position.y=mix(p[10],rec.pelvis.position.y,f);
    }
    rec.torsoG.rotation.z-=hit*.21*k;
    rec.headG.rotation.z-=hit*.16*k;
    rec.armFG.rotation.z-=hit*.30;
    rec.pelvis.position.x+=hit*k*1.6;
    if (b.bossId) {
      // The torso is thicker than the crown on the two reactor models.
      const scale=rec.root.scale.y;
      rec.root.position.y+=scale*a*a*(weight ? 7.5 : b.type==='matriarch'?3.2:1.1);
      const tremor=t>.82?Math.sin(Math.PI*(t-.82)/.18):0;
      rec.headG.rotation.z+=k*tremor*.23;
      rec.armFG.rotation.z-=tremor*.24;
      const pt=b.chest||(b.chest={});
      pt.x=weight ? -3.3 : 0;
      pt.y=weight ? 21 : rig.torso.shF[1]*.83;
      toParent(pt,rec.torsoG);toParent(pt,rec.pelvis);
      pt.x*=rec.root.scale.x;pt.y*=scale;
      toParent(pt,rec.root);
      pt.x+=global.SpineWebGL._cameraX||0;
      pt.y=global.SpineWebGL.viewH-pt.y;
    }
  }

  global.FoeMotion={elite,boss,remember,collapse};
})(window);
