// Direction convention: zero points down, 90 points to the left.
// Angles describe the visible direction of a bone, not its atlas rotation.
(function(global){
  'use strict';
  const motion=global.DayZMotion;
  const {D,TAU,mix,clamp,gate,pulse,wrap,bind,offset,write,plant,torso,arm,detail,nodes}=motion;
  const {sin,cos,min,max,abs,PI}=Math;
  const gaits=[null];
  function step(id,legs,body,far,near){
    // Full travel per stride, support fraction, lift, heel, toe, fold,
    // advance of the raised knee, stance track, bob and late-swing bias.
    const [stride,duty,lift,heel,toe,fold,kick,track,bob,late]=legs;
    const [width,sink,lean,look,sway,tilt,breath,hz]=body;
    gaits[id]={stride,duty,lift,heel,toe,fold,kick,track,bob,late,width,sink,lean,look,sway,tilt,breath,hz,far,near};
  }
  // Arm triples give upper arm, forearm and palm, followed by their swings.
  step(1,[95,.568,6.6,21,20,12.5,4,2.8,1.34,-.16],[10,2.18,13,-4,1.2,3.8,.44,.77],
    [69,102,49,6,9,7],[-34,-3,6,6,5,6]);
  step(2,[106,.368,11.8,24,36,18,6,1,1.37,.52],[8,2.4,19,-7,1.45,3.4,.65,1.27],
    [29,123,128,14,18,14],[-47,43,32,12,8,7]);
  step(3,[92,.578,8.3,22,21,13,3,3.4,1.3,-.52],[11,2.68,19,-7,2.4,4,.56,.58],
    [41,92,32,8,9,11],[-49,-5,1,7,8,8]);
  step(4,[79,.631,7.1,19,15,12,4,4.2,1.45,-.04],[11,2.38,14,-4,1.2,3.4,.48,.74],
    [39,52,15,4,8,6],[6,108,90,3,6,4]);
  step(5,[82,.61,7.2,14,17,11.3,4,2.3,1.35,.03],[13,3.93,19,-1,1.6,3.1,.38,.65],
    [65,111,73,8,6,8],[-62,166,154,3,6,4]);
  step(6,[86,.557,8.2,20,16,13,4,3.3,1.15,.25],[9.3,1.9,17,-8,1.27,3.8,.46,1.11],
    [96,107,84,7,7,8],[21,73,54,8,7,8]);
  step(7,[108,.32,16,0,0,0,0,0,2,.4],[0,0,0,0,0,0,.7,1.55],[0,0,0,0,0,0],[0,0,0,0,0,0]);
  step(8,[78,.455,10,9,21,11,6,2,1.86,.42],[10,7.81,49,-6,1.58,4,.65,1.4],
    [14,29,-1,7,10,8],[-116,-56,-22,13,14,12]);
  step(9,[82,.514,14.22,7,17,7,2,3.5,1.48,-1.34],[8,4.71,23,-7,1.1,3,.47,.86],
    [60,116,69,7,5,8],[-21,76,31,9,10,9]);
  step(10,[86,.558,7.8,20,19,11,3.2,2.1,1.5,-.4],[9.63,2.16,15,-6,1.8,4,.57,1.08],
    [71,114,83,10,9,10],[-60,166,174,2,2,3]);
  step(11,[33,.635,3.51,4,9,3,2,2,.75,.19],[12.4,3.72,15,-5,.9,1.9,.35,.79],
    [24,108,102,3,3,1],[-43,89,85,5,7,5]);
  step(12,[45,.58,6.53,16,14,9,4,3,1.9,-.47],[12,3.3,9,-3,1.9,3.5,.75,.67],
    [36,-43,-65,5,6,6],[-69,164,141,6,6,5]);
  step(13,[109,.418,12.9,22,32,14,7,.2,1.81,.69],[9,2.1,21,-4,1.13,3.8,.65,1.37],
    [-38,61,79,63,86,82],[-45,34,52,66,85,76]);
  step(14,[77,.6,6.9,22,12,8,4,2.5,1.11,-.34],[10,2.86,7,-4,1.87,2.3,.47,.54],
    [52,103,63,9,13,13],[-21,79,59,12,10,12]);
  step(15,[91,.556,7.77,17,19,10,3.68,2,1.59,-.34],[9.6,2.79,18,2,1.59,3.4,.52,.86],
    [34,108,76,15,15,18],[-32,94,104,4,4,5]);
  step(16,[80,.565,7.36,8,11,8,4,2,1.21,.06],[14,2.11,-9,16,1.54,2.2,.65,.59],
    [57,57,21,5,8,10],[-52,-43,-46,6,6,12]);
  step(17,[76,.619,7.01,21,17,9,3,3,1.85,-.56],[12,1.47,-9,6,3,4.7,.89,.82],
    [54,110,93,13,14,11],[-72,14,42,11,15,12]);
  step(18,[88,.567,9.2,19,23,11,4.6,2.45,1.31,.45],[10,3.43,17,-3,1.4,3.36,.47,.89],
    [47,95,90,3,6,5],[0,61,56,5,4,4]);
  step(19,[78,.57,9.03,20,20,13,4,2.1,1.46,.35],[10.5,2.44,15,-5,1.56,2.9,.61,.8],
    [69,113,68,9,10,9],[-58,-20,-36,8,6,4]);
  step(20,[87,.554,8.68,15,29,12,5,1.7,.98,-.25],[8.44,4.2,16,-2,1,2.2,.53,.87],
    [43,80,54,4,5,3],[8,65,60,6,4,3]);
  step(21,[46,.615,5.2,14,12,9,3,3.7,1.95,-.64],[12.86,3.54,13,-7,1.7,2.9,.8,.58],
    [22,59,33,3,7,2],[-10,51,63,5,5,3]);
  step(22,[89,.521,7.6,12,24,12,4,1.6,1.1,.64],[10.42,5.08,14,-3,.9,1.4,.51,1.14],
    [44,86,71,2,3,2],[-3,92,102,6,2,3]);
  step(23,[32,.646,5.5,8,10,7,2,2.2,1.2,-.53],[17.85,4.84,11,-4,2.4,3,.49,.59],
    [31,79,59,5,3,3],[2,51,37,3,4,2]);
  step(24,[49,.6,5.6,6,17,12,3,1.3,.7,.39],[20.12,6.46,17,-8,1.06,2.11,.38,.98],
    [14,131,103,7,7,9],[-8,71,85,5,7,5]);
  step(25,[70,.548,9.3,17,12,1,7.1,1.4,1.26,-1],[10.72,1.2,1.17,4.1,.69,1.14,.36,.53],
    [9,104,75,9,8,7],[-63,52,61,6,9,9]);
  step(26,[35,.65,5,13,12,7,1,2.6,1.5,-.3],[8.73,2.12,1.5,-3,2.7,3.1,.84,.64],
    [47,114,93,12,17,8],[-28,23,35,13,22,10]);
  step(27,[43,.56,7,12,16,8,4,2,1.33,.77],[18.71,6.89,14,-5,2.44,4.3,.67,1.19],
    [27,66,79,7,6,8],[-10,71,91,9,2,4]);
  step(28,[82,.586,8.91,20,19,10,5.2,2,1.84,.37],[10.61,3.54,12,-3,1.26,2.3,.63,.79],
    [34,96,98,3,4,7],[-4,62,65,3,3,6]);
  step(29,[64,.55,7,12,23,11,5,2.7,.74,.38],[15.47,4.2,17,-6,2.1,3.3,.54,.73],
    [46,115,41,7,7,5],[-83,-37,-31,10,7,6]);
  step(30,[44,.66,6,10,14,9,4,2.6,1.6,-.46],[14.23,4.14,21,-4,1.48,3.8,.96,.46],
    [68,8,13,5,5,7],[-89,-5,24,7,12,12]);
  step(31,[55,.6,8.5,16,16,9,5,2.4,2.1,-.68],[13.37,3.21,1,6,2.28,3.4,1.05,.65],
    [54,157,148,12,10,9],[-46,36,37,8,11,9]);
  // Wide guards advance by moving the lead boot first and then closing
  // with the other one. They keep the same lead instead of crossing knees.
  for(const [id,stride,track] of [[5,61,.87],[8,71,.534],[9,75,.735],[10,84,.05],[11,38,.887],[12,56,.98],
    [14,81,.235],[16,80,.356],[17,64,.702],[18,90,.098],[19,78,.164],[20,87,.055],[21,41,1.079],[22,89,.094],
    [23,31,.973],[24,46,1.065],[26,43,1.04],[27,42,1.21],[28,82,.199],[29,51,1.12],[30,39,1.13],[31,45,1.107]]){
    gaits[id].stride=stride;gaits[id].guard=track;
  }
  // A low guard keeps the pelvis side-on. The running and shambling
  // silhouettes exchange leading hip each time the feet pass each other.
  for(const n of [1,2,3,4,6,10,13,14,15,18,19,20,22,28]){
    gaits[n].trackHips=true;
    if(n!==2&&n!==13)gaits[n].advance=2.76;
  }
  function begin(f,o) {
    const n=f.rig.num,g=f.gait=gaits[n],t=f.time=o.time||0;
    const k=f.drive=clamp(o.move??1),p=f.phase=wrap(o.phase??t);
    const b=f.breathPhase=t*g.hz*TAU+n*.805+(o.seed||0);
    const z=f.swing=cos((p-.025)*TAU)*k;
    const w=f.wave=sin(p*TAU)*k;
    const impact=f.impact=gate(k,0,.7)*pulse(wrap(p*2),0,.19,.56);
    const c=f.cycle=cos(2*TAU*p)*k,j=f.twist;
    f.air=clamp(o.air||0);f.fall=clamp(o.fall||0);f.free=f.liftAdd=f.shiftFeet=0;
    f.width=g.width;f.breath=sin(b)*g.breath*(1-.57*k);
    f.sink=g.sink+impact*.65+.16*cos(b);
    f.shift=-g.sway*w;f.lean=g.lean+g.tilt*(.52*c+.48*z)+.8*cos(b);
    f.look=g.look+2.2*sin(b-.42)+g.tilt*(w-.4*c)*.56;
    f.twistBody=.63*z;
    f.order=f.rig.body;
    f.tool=null;f.latch=0;f.toss=0;f.deploy=0;f.tether=false;f.anchored=false;f.gear.length=0;f.contacts.length=0;
    for(const id in f.hidden)delete f.hidden[id];
    for(const id in j)j[id]=0;
    const e=sin(b-.2)*1.6;
    for(let i=0;i<2;i++){
      const a=f.arm[i],q=i?g.near:g.far,d=i?1:-1;
      a[0]=q[0]+q[3]*d*z+e;
      a[1]=q[1]+q[4]*d*(z*.95+w*.21)+e*1.35;
      a[2]=q[2]+q[5]*d*(z*.89+w*.34)+e*1.66;
    }
    const a=f.arm[0],h=f.arm[1];
    // Secondary parts follow the preceding joint and lag the direction change.
    j.jaw=-2.3-1.6*sin(b-.55)-1.4*impact;
    j.tie=5*e-13*k-7*z;j.flap=-2*k-1.7*w;j.back=-2.5*k-2*w;
    j.key=-8*w-2*e;j.pocket=2*w;j.pouch=2*z;j.bag=3.7*w;
    j.tape=5*z+2*e;j.ribbon=-9*k+5*c+3*e;j.streamer=-6*k-6*w;
    j.hair=4.7*k+3.4*w+2*e;j.skirt=2.1*w;j.drip=4*e-7*w;
    j.wrench=7*w+3*z;j.driver=-8*z+3*w;j.rope=3*z;j.tank=1.8*c;
    j.chain=-2*c;j.bottle=-3*c;j.reservoir=2*w;
    switch(n){
      case 1:f.lean+=2*max(0,w);h[2]+=5*w;break;
      case 2:{
        const quick=clamp(o.sprint||0);
        f.lean+=6*quick+3.45*k;
        f.look+=quick*2.7+1.41*k;f.liftAdd=quick*2;
        const turn=TAU*(p+.025);
        const drive=cos(turn),lag=sin(turn);
        f.twistBody+=k*(1.46*drive+.12);
        for(let i=0;i<2;i++){
          const d=i?1:-1,reach=drive*d,trail=lag*d;
          const arm=f.arm[i];
          arm[0]=mix(arm[0],-37.1+64*reach-4.3*trail,k);
          arm[1]=mix(arm[1],42.4+74.1*reach-8.7*trail-(i?15*max(0,reach):0),k);
          arm[2]=mix(arm[2],60+70*reach-5.8*trail-(i?10*max(0,reach):0),k);
          const pump=k*(1-reach*reach);
          arm[0]+=pump*(i?-6.34:17.2)-k*(i?9.47*max(0,-reach):0);
          arm[1]+=pump*(i?8.82:56.2)-k*(i?9.13*max(0,-reach):5*max(0,reach));
          arm[2]+=pump*(i?4.71:42.9)-k*(i?5.5*max(0,-reach):11.62*max(0,reach));
          if(!i){
            const tucked=gate(drive,.17,.97)*k;
            const lift=gate(-drive,.18,.98)*k;
            arm[1]+=5.55*lift;arm[2]+=1.53*lift;
            arm[0]-=13.7*tucked;
            arm[1]-=36.8*tucked;
            arm[2]-=36.1*tucked;
          }
        }
        f.sink+=k*(3.74*f.impact-3.2);
        j.jaw-=1.4*k;break;
      }
      case 3:f.shift-=.98*w;f.lean+=3*w;h[1]+=7*sin(b);break;
      case 4:f.sink+=2.9*max(0,-w);f.lean+=3*max(0,-w);j.bag=4*w+1.5*c;break;
      case 5:case 10:f.look-=3*w;break;
      case 6:f.look+=3*e;h[2]+=8*w;break;
      case 8:f.lean+=2.2*c;f.look+=5*c;f.shift-=1;break;
      case 9:{
        // High steps over debris. Both hooks come up as the weight
        // transfers to the boot on the other side of the body.
        const lift=.5*k+.5*cos(TAU*(p+.149))*k;
        a[0]+=6.47*lift;a[1]+=12.6*lift+5*w;a[2]+=20.12*lift;
        h[0]+=9.25*lift;h[1]+=8.13*lift;h[2]+=20.15*lift;
        f.shift-=1.38*lift;j.rope+=8.2*w;
        break;
      }
      case 11:h[2]-=6*w;f.sink+=.75*max(0,w);break;
      case 12:f.shift-=2*w;f.sink+=1.3*impact;f.lean-=3*w;break;
      case 13:
        f.lean+=4.57*k;f.look+=2.8*c;h[2]+=6*max(0,-w);
        f.sink+=2.4*impact-1.6*k;
        f.twistBody+=1.29*z+.71*w;
        j.coat=12-17*k+6.6*w+6.9*c+1.6*e;
        j.flap-=8.8*k+11*w;j.back+=3.8*w;
        j.tie+=-3*k-6*w+4.4*c;
        break;
      case 14:f.look-=1.65*w;f.shift+=1.5*z;break;
      case 15:j.lips=-2.7*sin(b);f.look+=3*w;j.bottle=1.6*w-1.28*c;break;
      case 16:f.look+=3*e;j.jaw-=.8*sin(b);j.hair-=2.2*c;break;
      case 17:f.sink+=max(0,-w)*1.5;f.lean+=2.4*sin(b);break;
      case 18:f.lean+=1.46*z+.7*w;f.sink+=.7*impact;break;
      case 19:f.sink+=.6*impact;f.look-=1.4*impact;j.coat=1.5*z+2.8*w;j.tank=3.1*c;break;
      case 20:f.look+=.94*e;j.hat=-1.9*w;j.coat=-14.84*k-4.9*w-1.6*c;j.back=-9.92*k-2.85*z;break;
      case 21:f.twistBody+=1.2;f.lean+=2*c;f.look-=1.8*w;j.flap=-2.9*w+3.46*z;break;
      case 22:f.lean+=.6*k;f.look*=.6;j.ribbon=9.6-2.97*k+4*w+2.2*e;break;
      case 23:f.twistBody+=3.8;f.shift-=1.2*w;f.sink+=.7*impact;break;
      case 24:
        f.twistBody-=1.4;f.lean+=1.4*c+1.05*w;
        f.shift-=1.69*z;f.sink+=.75*max(0,w);
        break;
      case 25:
        f.look+=1.2*cos(b+.9);f.sink+=.75*impact;
        j.back+=13.42-14.9*k+5.25*w+2.3*c;
        j.coat=5.8-8.47*k-4.81*w+2.15*c;j.flap-=1.9*k+3.46*w;
        break;
      case 26:f.shift-=1.2*w;f.lean+=1.8*w;break;
      case 27:f.look+=w*1.8;f.lean+=1.3*c;break;
      case 28:f.twistBody+=1.7;f.sink+=.65*impact;break;
      case 29:f.look+=2.3*e;h[2]+=5*c;j.back-=10*k+6.48*w;j.skirt-=4*k;break;
      case 30:f.sink+=2.1*max(0,w);f.lean+=3.1*max(0,w);break;
      case 31:f.lean+=2.4*z;f.sink+=1.55*impact;j.jaw-=2*z;break;
    }
  }
  function sample(f,o){
    begin(f,o);
    if(f.rig.num===7&&motion.hound)return motion.hound(f,o);
    if(motion.act)motion.act(f,o);
    plant(f);
    if(f.rig.num===9)motion.hang(f,o);
    torso(f);
    arm(f,0,f.arm[0]);arm(f,1,f.arm[1]);
    detail(f);motion.anchors(f,o);motion.rests(f,o);
    if(motion.grip)motion.grip(f,o);
    if(motion.finish)motion.finish(f,o);
    return nodes(f);
  }
  Object.assign(motion,{gaits,sample,begin});
})(window);