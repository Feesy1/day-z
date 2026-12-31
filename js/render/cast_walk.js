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
  step(1,[83.160,.58,6.6,22,6,12.5,4,2.8,1.34,-.16],[10,2.18,7.36,-4,1.2,3.8,.44,.77],
    [59.473,95.995,84.481,6,9,7],[-41.241,-11.997,-2.027,6,5,6]);
  step(2,[106,.302,11.8,24,36,18,6,1,1.37,.52],[8,2.4,19,-7,1.45,3.4,.65,1.27],
    [29,123,128,14,18,14],[-47,43,32,12,8,7]);
  step(3,[80.27525,0.579,8.3,17,7,13,3,3.4,1.3,-0.52],[8.22,2.68,19,-7,2.4,4,0.56,0.58],
    [36.21901,86.81258,70.69713,8,9,11],[-63.55497,-22.76435,-17.02177,7,8,8]);
  step(4,[79.1189,0.566,7.1,19,11.06684,12,4,4.2,1.45,-0.04],[11,2.38,14,-4,1.2,3.4,0.48,0.74],
    [45.05989,36.50319,22.7745,4,8,6],[51.859,-104.342,-111.953,3,6,4]);
  step(5,[53.48924,0.587,7.2,22,10,11.3,4,2.3,1.35,0.03],[11.3,3.93,19,-1,1.6,3.1,0.38,0.65],
    [58.359,72.31473,97.51922,8,6,8],[-71.842,132.704,148.336,3,6,4]);
  step(6,[94.05471,0.557,8.2,36,13,13,4,3.3,1.15,0.25],[9.3,1.9,17,-8,1.27,3.8,0.46,1.11],
    [42.97549,111.89774,110.73057,7,7,8],[12.86259,72.08609,63.29589,8,7,8]);
  step(7,[108,.32,16,0,0,0,0,0,2,.4],[0,0,0,0,0,0,.7,1.55],[0,0,0,0,0,0],[0,0,0,0,0,0]);
  step(8,[101.32163,0.455,7.19813,9,47.3,13.5,6,2,1.86,0.42],[10,7.81,49,-6,1.58,4,0.65,1.4],
    [3.805,13.41,16.485,7,10,8],[-95.00977,-40.03521,-27.99679,13,14,12]);
  step(9,[74.53196,0.514,4.42806,7,17,7,2,3.5,1.48,-1.34],[8,4.71,23,-7,1.1,3,0.47,0.86],
    [26.8372,91.8848,84.07341,7,5,8],[-60.67859,37.7478,33.43612,9,10,9]);
  step(10,[91.15111,.558,5.1,9,10,8,2.4,2.1,1.5,-.38],[9.63,2.16,15,-6,1.8,4,0.57,1.08],
    [87.73216,101.23463,110.76632,10,9,10],[-106.908,137.242,147.506,2,2,3]);
  step(11,[43.45903,0.635,3.51,4,9,3,2,2,0.75,0.19],[12.4,3.72,15,-5,0.9,1.9,0.35,0.79],
    [24,108,102,3,3,1],[-29.90056,62.22869,75.41757,5,7,5]);
  step(12,[43.88419,0.608,5.51,20,7,9,3,3,1.52,-0.22],[12.34,3.3,9,-3,1.93,3.5,0.75,0.67],
    [36.0671,-26.37586,-52.51313,5,6,6],[-76.94757,138.2462,122.01837,6,6,5]);
  step(13,[103.67255,0.539,5.743,23.21,29,6.14,-.428,.2,1.58,.71],[8.6,2.1,21,-4,1.13,3.8,0.65,1.37],
    [-31.35397,46.38491,59.56355,57,76,94],[-35.49439,18.40049,41.63662,70,75,71]);
  step(14,[100.5291,0.537,4.11,30,15.7445713,0.642,-4.093,1.3,1.18,-0.01],[12.5,2.1,10,-3,1.53,2.25,0.44,0.77],
    [56.07053,80.12885,99.30692,9,13,13],[-33.64722,43.10139,69.73526,12,10,12]);
  step(15,[76,0.558,7.77,17,19,10,3.68,2,1.59,-0.34],[16.59604,2.79,18,2,1.59,3.4,0.52,0.86],
    [36,99,94,14,10,9],[-32,94,104,4,4,5]);
  step(16,[77,0.554,7.36,8,11,8,4,2,1.21,0.06],[16.07818,2.11,-9,16,1.54,2.2,0.65,0.59],
    [27,49,44,12,16,13],[-33,-49,-53,8,12,16]);
  step(17,[80.76667,0.55,4.54,19,9.94199,0.41,-3.51,3,1.63,1.3],[14,1.67,-9,6,2.4,4.7,0.89,0.82],
    [35.29018,102.18481,126.38908,10,9,10],[-65.15964,-38.27418,2.69937,6,11,7]);
  step(18,[90,.562,9.62,22,25,11,4.6,2.45,1.31,.45],[10,3.43,17,-3,1.4,3.36,.47,.89],
    [47,95,90,3,6,5],[0,61,56,5,4,4]);
  step(19,[78,.57,9.03,20,20,13,4,2.1,1.46,.35],[10.5,2.44,15,-5,1.56,2.9,.61,.8],
    [59,124,80,10,9,10],[-58,-20,-36,8,6,4]);
  step(20,[87,.586,8.68,12,24,12,5,1.7,1.47,-.25],[8.44,6.67,16,2,1,2.2,.53,.87],
    [43,80,54,4,5,3],[8,65,60,6,4,3]);
  step(21,[41,.615,5.2,14,12,9,3,3.7,1.95,-.64],[12.86,3.54,13,-7,1.7,2.9,.8,.58],
    [22,59,33,3,7,2],[-10,51,63,5,5,3]);
  step(22,[89,.521,7.6,12,24,12,4,1.6,1.1,.64],[10.42,5.08,14,-3,.9,1.4,.51,1.14],
    [44,86,71,2,3,2],[-3,92,102,6,2,3]);
  step(23,[31,.646,5.5,8,10,7,2,2.2,1.2,-.53],[17.85,4.84,11,-4,2.4,3,.49,.59],
    [31,79,59,5,3,3],[2,51,37,3,4,2]);
  step(24,[46,.6,5.6,6,17,12,3,1.3,.7,.39],[20.12,6.46,17,-8,1.06,2.11,.38,.98],
    [14,131,103,7,7,9],[-8,71,85,5,7,5]);
  step(25,[70,.548,9.3,17,12,1,7.1,1.4,1.26,-1],[10.72,1.2,1.17,4.1,.69,1.14,.36,.53],
    [9,104,75,9,8,7],[-63,52,61,6,9,9]);
  step(26,[43,.65,5,13,12,7,1,2.6,1.5,-.3],[8.73,2.12,1.5,-3,2.7,3.1,.84,.64],
    [47,114,93,12,17,8],[-28,23,35,13,22,10]);
  step(27,[42,.56,7,12,16,8,4,2,1.33,.77],[18.71,6.89,14,-5,2.44,4.3,.67,1.19],
    [27,66,79,7,6,8],[-10,71,91,9,2,4]);
  step(28,[82,.586,8.91,20,19,10,5.2,2,1.84,.37],[10.61,3.54,12,-3,1.26,2.3,.63,.79],
    [34,96,98,3,4,7],[-4,62,65,3,3,6]);
  step(29,[51,.55,7,12,23,11,5,2.7,.74,.38],[15.47,4.2,17,-6,2.1,3.3,.54,.73],
    [46,115,41,7,7,5],[-83,-37,-31,10,7,6]);
  step(30,[39,.66,6,10,14,9,4,2.6,1.6,-.46],[14.23,4.14,21,-4,1.48,3.8,.96,.46],
    [68,8,13,5,5,7],[-89,-5,24,7,12,12]);
  step(31,[45,.6,8.5,16,16,9,5,2.4,2.1,-.68],[13.37,3.21,1,6,2.28,3.4,1.05,.65],
    [54,157,148,12,10,9],[-46,36,37,8,11,9]);
  // Wide guards advance by moving the lead boot first and then closing
  // with the other one. They keep the same lead instead of crossing knees.
  for(const [id,track] of [[5,0.634],[8,0.534],[9,0.735],[10,0.05],[11,0.887],[12,0.98],[14,0.235],[16,0.356],
    [17,0.702],[18,0.098],[19,0.164],[20,0.055],[21,1.079],[22,0.094],[23,0.973],[24,1.065],
    [26,1.04],[27,1.21],[28,0.199],[29,1.12],[30,1.13],[31,1.107]]){
    gaits[id].guard=track;
  }
  // A low guard keeps the pelvis side-on. The running and shambling
  // silhouettes exchange leading hip each time the feet pass each other.
  for(const n of [1,2,3,4,6,10,13,14,15,18,19,20,22,28]){
    gaits[n].trackHips=true;
    if(n!==2&&n!==13)gaits[n].advance=2.76;
  }
  Object.assign(gaits[1],{depth:[14.533,17.933,.998,[.835,.944,1.027,3.54],[.539,.645,.801,3.1,.832,.951,1.033,4.76]],advance:-1.713,extension:.994,brake:.113,hipTrack:5.854,hipOffset:.154,planes:[0,1.78],shaft:[1.79,2.81]});
  Object.assign(gaits[2],{hipTrack:3.935,hipOffset:-1.372,shaft:[3.15,3.98],instep:[1.55,.56],extension:.992});
  Object.assign(gaits[3],{depth:[13.394,20.143,.958,[.835,.946,1.03,3.54],[.53,.645,.801,4.52]],brake:.108,advance:-0.73183,hipTrack:6.62281,hipOffset:-0.07792,extension:0.994,planes:[0.0003,2.64666],shaft:[3.35,3.8]});
  Object.assign(gaits[4],{depth:[16.11,18.05,0.956,[0.805,0.932,1.034,4.105,0.131,0.32,0.502,3.546],[0.557,0.691,0.826,2.822]],passing:[[0.042,0.99256,0.181],[0.542,0.99045,0.147]],extension:0.968,hipTrack:6.22479,hipOffset:-0.3008,planes:[0,3.15782],shaft:[3.89,3.79],advance:1.43715});
  Object.assign(gaits[5],{depth:[16.4,17.844,.957,[.773,.921,1.055,2.41],[.592,.698,.846,1.346]],passing:[[0.068,0.959,0.17],[0.568,0.997,0.177]],extension:0.965,planes:[0,3.03928],shaft:[4.12,3.89],advance:0.3838});
  Object.assign(gaits[6],{depth:[15.67,18.212,0.956,[0.784,0.915,1.007,2.63],[.537,.641,.829,3.37,.777,.912,1.015,3.4]],passing:[[0.02,0.987,0.155],[0.52,0.9897,0.165]],extension:0.97,hipTrack:7.18605,hipOffset:0.52961,planes:[0.00001,2.87457],shaft:[4.12,3.94],advance:-2.9036});
  Object.assign(gaits[8],{advance:9.35252,shaft:[8.8,8.75],planes:[2.69,1.98417]});
  Object.assign(gaits[9],{advance:2.70379,planes:[1.55,0.00053],shaft:[5.6,5.1],depth:[18.9,19.5,0.942],passing:[null,[0.358,0.9942,0.205]],extension:0.978});
  Object.assign(gaits[10],{advance:-2.75395,hipTrack:7.79643,hipOffset:0.18054,shaft:[5.55,5.08],planes:[0,1.8054],depth:[13.41,18.3,.951,[.77,.98,1.035,2.72],[.535,.907,1.052,2.56]],passing:[[.035,.951,.195],[.535,.9788,.142]],extension:0.98});
  Object.assign(gaits[11],{planes:[0.00009,0.83876],shaft:[5.58,5.23],depth:[15.45,17.92,0.946],passing:[null,[0.565,0.9935,0.173]],extension:0.988,advance:-0.14185,hipTrack:3.74,hipOffset:0});
  Object.assign(gaits[12],{guard:0.69,depth:[16.58,16.56,0.946],passing:[[0.038,0.98846,0.185],[0.538,0.9926,0.174]],planes:[0.00048,3.86827],shaft:[6.72,6.12],extension:0.987,advance:-3.01431,hipTrack:3.74,hipOffset:0});
  Object.assign(gaits[13],{hipTrack:2.38776,hipOffset:0.07679,planes:[0.92168,0],shaft:[8.72,7.54],extension:0.975,depth:[15.57,20.36,0.951,[.645,.936,1.239,4.327]],hurry:[20.647,.29,1.754,2.498,1.733,.208,.303,.529,.568,.687,.787],advance:-1.38615});
  Object.assign(gaits[14],{hipTrack:9.62899,hipOffset:2.66135,planes:[0,1.45166],shaft:[6.42,6.34],extension:0.975,depth:[16.438,16.28,0.951,[0.796,0.91,1.033,5.616]],passing:[[0.033,0.936,0.166],[0.533,0.98850907,0.138,2.52]],advance:3.8676816});
  Object.assign(gaits[15],{shaft:[5.58,5.83],planes:[0,1.9607843],depth:[18.5,20.55,.976],extension:0.968,hipTrack:6.14,hipOffset:1.04,advance:2.05});
  Object.assign(gaits[16],{shaft:[7.11,7.26],planes:[0,0],depth:[20.14,21.41,0.953],extension:0.975,advance:0.91});
  Object.assign(gaits[17],{shaft:[6.11,5.723],planes:[0.25389,1.6501],depth:[19.319,17.13,0.952,[0.715,0.95,1.034,4.097]],passing:[[0.05,0.936,0.154],[0.55,0.98954946,0.354,4.65]],hipTrack:11.04607,hipOffset:0.06376,trackHips:true,extension:0.98,advance:2.78948});
  // Charging covers more road per stride than a shamble. Shorten the
  // support interval rather than asking either leg to stretch farther.
  function surge(id,stride,duty,lift,heel,toe,fold,guard,rise=0){
    const g=gaits[id];
    g.surge={...g,stride,duty,lift,heel,toe,fold,guard,rise};
  }
  surge(11,63.645,.331,5.741,12.09,9.621,7.518,.626,2.103);
  Object.assign(gaits[11].surge,{late:-.05,kick:2.886});
  surge(18,114,.349,12.58,18,28,17,.079);
  surge(21,71,.42,8.84,12,16,14,.788);
  surge(23,91,.295,8.46,7,17,13,.701);
  surge(25,141,.264,11.46,21,32,14,.108);
  surge(26,94,.338,10.06,9,23,17,.729);
  surge(27,98,.327,9.23,11,15,7,.784);
  surge(28,117,.337,10.94,19,16,6,.17,3.54);
  surge(30,88,.298,8.64,6,18,14,.97);
  surge(31,96,.33,9.12,12,19,11,.831);
  function begin(f,o) {
    const n=f.rig.num,g=f.gait=o.surge&&gaits[n].surge||gaits[n],t=f.time=o.time||0;
    motion.stageSteps(f,o);
    const k=f.drive=clamp(o.move??1),p=f.phase=wrap(o.phase??t);
    const b=f.breathPhase=t*g.hz*TAU+n*.805+(o.seed||0);
    const z=f.swing=cos((p-.025)*TAU)*k;
    const w=f.wave=sin(p*TAU)*k;
    const impact=f.impact=gate(k,0,.7)*pulse(wrap(p*2),0,.19,.56);
    const c=f.cycle=cos(2*TAU*p)*k,j=f.twist;
    f.air=clamp(o.air||0);f.fall=clamp(o.fall||0);f.free=f.liftAdd=0;
    f.width=g.width;f.destination=f.lead=f.toeLift=f.tip=f.push=0;
    f.breath=sin(b)*g.breath*(1-.57*k);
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
          // As the runner drives off the ground his near elbow comes
          // level with the shoulder. The far hand tucks under the chin.
          const extension=gate(-drive,.05,.98)*k;
          arm[0]+=extension*(i?10.977:5.562);
          arm[1]-=extension*(i?1.508:10.957);
          arm[2]+=extension*(i?10.77:7.071);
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
        f.sink+=.706*impact-1.6*k;
        f.twistBody+=1.59*z+.71*w;
        h[1]+=6.1*max(0,-z)-10.85*max(0,z);h[2]-=5.9*max(0,-z)+4.69*max(0,z);
        a[1]-=4.52*max(0,-z);a[2]+=6.47*max(0,-z);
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
      case 20:f.look+=.94*e;j.hat=-6.37-1.42*w;j.coat=-14.84*k-4.9*w-1.6*c;j.back=-9.92*k-2.85*z;break;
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