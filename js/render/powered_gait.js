// Powered greaves for the two reactor suits. Local panels, pins and
// tread share one drawing scale (ten texels per rig unit). The kneecap
// has its own bearing. The shoe is articulated below the lower leg.
(function(global){
  'use strict';
  const H=global.HeavySteps;
  const {min,max,sin,PI}=Math;
  const ink='#180f25',sun='#ffdf82',gold='#ffb440';
  const warm={line:'#fff2ad',light:'#ff8a24',
    metal:['#fff0c1','#e4ab5f','#ac5560','#52223e']};
  const cold={line:'#ddffff',light:'#49ebfc',
    metal:['#d8fbff','#83bee6','#536ba6','#2d294d']};
  const iron=['#acddff','#668abe','#384578','#221a37'];
  const dark=['#927394','#584771','#372b54','#20162c'];

  function pin(c,x,y,r=8){
    const {spot}=global.BossInk.pens(c);
    spot(x,y,r+3.4,r+3.4,ink);
    spot(x,y,r,r,iron[2]);
    spot(x-r*.28,y-r*.35,r*.51,r*.46,iron[0]);
  }

  function thigh(c,s){
    const {paint,line,wash,spot}=global.BossInk.pens(c);
    paint('M24 28 Q46 12 86 19 L129 23 Q153 25 156 53 L165 104 Q171 121 152 139 L151 180 L136 201 L134 228 Q98 269 46 236 L39 201 L23 180 L26 142 L10 93 L16 65Z',
      wash(10,78,151,154,...dark),10);
    paint('M25 51 L138 78 L72 88 L38 81 L93 128 L41 113 L30 150 L19 110Z',dark[2]);
    for(const y of [83,147]){
      c.save();c.translate(0,y);
      paint('M21 0 Q91 14 156 -5 L162 20 Q112 36 23 23Z',wash(83,-2,94,34,...iron),7);
      paint('M98 2 L129 -2 L130 26 L102 30Z',wash(99,2,130,26,...s.metal),5);
      line('M108 12 L123 10',s.line,5);
      c.restore();
    }
    paint('M8 77 L34 62 L69 66 L84 77 L87 173 L67 196 L22 190 L10 175Z',
      wash(12,75,82,160,...s.metal),9.2);
    paint('M15 111 L75 126 L76 169 L63 184 L21 178Z',iron[2],5);
    paint('M11 126 L33 130 L19 162 L14 154Z M45 132 L71 138 L48 168 L28 163Z',s.light);
    paint('M15 86 L37 69 L69 73 L35 82 L13 104Z',sun);
    pin(c,60,98);
    spot(88,219,40,40,ink);
    spot(88,219,30,30,iron[2]);
    pin(c,85,220,15);
  }

  function lower(c,s){
    const {paint,line,wash,spot}=global.BossInk.pens(c);
    // The bright piston sits behind the kneecap and above the heel.
    paint('M30 50 Q36 17 74 11 L125 18 L151 38 L164 77 L143 111 L135 183 L115 209 L63 211 L46 185 L31 128 L18 76Z',
      wash(22,82,163,71,...dark),10);
    const tube='M130 67 Q184 86 143 154 L121 176';
    line(tube,ink,23);
    line(tube,iron[1],9);
    paint('M113 83 L137 86 L126 168 L102 164Z',wash(111,118,134,121,...iron),5);
    paint('M100 48 L149 47 L143 98 L104 94Z',wash(107,48,141,54,...iron),7);
    line('M110 64 L143 68 M110 80 L140 84',ink,8);
    paint('M31 55 L88 51 L115 76 L109 129 L116 157 L96 178 L49 183 L34 168 L23 92Z',
      wash(18,76,114,124,...s.metal),9.3);
    paint('M32 79 L48 71 L79 74 L90 85 L87 152 L74 166 L54 164 L44 153Z',
      wash(35,81,91,164,...iron),6.2);
    paint('M29 97 L39 77 L57 78 L44 98 L52 144 L38 156Z',gold);
    line('M60 99 L65 141 M75 93 L80 136',ink,7.8);
    line('M56 99 L61 130',s.light,5.1);
    pin(c,100,148,6.8);
    paint('M40 166 Q95 173 134 153 L144 164 L139 184 Q69 206 42 184Z',
      wash(70,153,75,196,...dark),7.8);
    line('M51 173 Q107 178 135 162',s.line,5);
    spot(90,198,26,26,ink);
    spot(90,198,16,16,iron[2]);
  }

  function bearing(c,s){
    const {paint,line,wash,spot}=global.BossInk.pens(c);
    const mask=s===warm?'M9 23 L24 9 L86 7 L119 27 L119 71 L98 98 L39 108 L13 95Z':
      'M9 28 L38 7 L91 7 L117 35 L114 79 L82 106 L21 99 L9 85Z';
    paint(mask,wash(18,16,97,103,...s.metal),9.5);
    paint('M16 33 L32 19 L74 18 L87 27 L83 78 L58 94 L26 90 L17 75Z',
      wash(19,10,75,88,...iron),6.4);
    paint('M11 29 L33 13 L76 12 L61 23 L32 25 L15 44Z',gold);
    line('M19 27 L34 17 L64 15',sun,6.1);
    paint('M24 62 L68 50 L76 61 L61 78 L32 82Z',ink,4);
    line('M31 69 L63 60',s.light,10);
    line('M31 67 L49 62',s.line,4.6);
    spot(94,57,23,23,ink);
    spot(94,57,15,15,s.metal[2]);
    spot(90,52,7,7,s.line);
  }

  function boot(c,s){
    const {paint,line,wash}=global.BossInk.pens(c);
    paint('M7 93 L12 69 L34 55 L61 51 L90 36 L110 12 L152 9 L206 16 L220 32 L227 72 L233 89 L231 105 L153 110 L120 117 L43 117 L13 109Z',
      wash(88,19,109,116,...dark),8.6);
    paint('M127 12 Q118 55 108 69 L84 77 L146 80 L196 64 L211 21 L200 14Z',
      wash(142,12,199,70,...iron),8);
    paint('M142 19 Q108 32 111 53 L131 59 L122 78 L176 76 L192 40 L175 19Z',dark[3],7);
    for(let j=0;j<2;j++){
      c.save();c.translate(94-j*13,26+j*22);
      paint('M0 0 L11 -7 Q36 -3 56 13 L52 29 L-4 14Z',
        wash(3,0,51,19,...s.metal),5.2);
      line('M9 0 L32 8',s.line,6.2);
      c.restore();
    }
    paint('M14 72 L35 58 L72 50 L93 59 L109 94 L38 101 L10 90Z',wash(48,54,48,99,...iron),7.1);
    paint('M14 81 L32 64 L70 55 L85 62 L51 71 L27 82Z',gold);
    line('M23 74 L43 63 L69 58',sun,6.8);
    line('M68 81 L87 77',s.light,6.8);
    paint('M159 82 L167 59 L180 39 L213 26 L220 40 L226 76 L211 88Z',
      wash(165,52,224,45,...s.metal),7.6);
    pin(c,188,60,15.2);
    line('M209 38 L215 68',s.line,5.4);
    // The bottom of the tread, including ink, follows the contact plane.
    paint('M6 85 Q71 99 118 90 L142 82 L223 74 L231 80 L233 110 L228 119 H174 L160 115 L149 102 L114 119 H25 L6 108Z',
      wash(110,81,114,122,...dark),8.2);
    line('M17 92 Q74 104 113 96 L140 88 L218 80',iron[1],5);
    line('M45 119 L44 110 M83 119 L82 110 M196 118 L195 107',ink,8);
    line('M184 94 L188 100 M207 91 L212 98',s.light,6);
  }

  // The calf, knee and shoe share the same pivots in both renderers.
  const plates=new Map();
  function art(s,tex,material,flash){
    if(plates.has(s))return plates.get(s);
    function make(w,h,hx,hy,draw){
      const cn=document.createElement('canvas');
      cn.width=w;cn.height=h;
      const c=cn.getContext('2d',{willReadFrequently:true});
      c.lineJoin=c.lineCap='round';
      draw(c,s);
      const geo=new global.THREE.PlaneGeometry(w/10,h/10);
      geo.translate((w/2-hx)/10,(hy-h/2)/10,0);
      const texture=tex(cn,300);
      return {geo,near:material(texture),far:material(texture,0xbbc5d6),flash:flash(texture)};
    }
    const parts={thigh:make(176,272,88,62,thigh),shaft:make(180,226,90,54,lower),
      shoe:make(240,126,164,52,boot),knee:make(128,115,91,56,bearing)};
    plates.set(s,parts);
    return parts;
  }

  // Paint once per suit. Sharing the source outlines with the fall
  // solver keeps a rolling toe or a protruding knee on top of the deck.
  function* suit(put,kit){
    const s=kit.cold?cold:warm;
    const add=(name,w,h,hx,hy,draw)=>put(name,-hx,-hy,w,h,c=>{
      c.translate(-hx,-hy);
      c.lineJoin=c.lineCap='round';
      draw(c,s);
    },.1);
    add('thigh',176,272,88,62,thigh);
    add('shin',180,226,90,54,lower);
    yield;
    add('tread',240,126,164,52,boot);
    add('knee',128,115,91,56,bearing);
  }
  function fitted(tpl){
    const part=k=>{
      const p=tpl.parts[k];
      return {geo:p.geo,near:p.frontMat,far:p.backMat,flash:p.whiteMat};
    };
    return {thigh:part('thigh'),shaft:part('shin'),shoe:part('tread'),knee:part('knee')};
  }

  function build(rec,parts,key){
    const shin=rec['shin'+key+'G'];
    const T=global.THREE;
    const knee=new T.Mesh(parts.knee.geo,parts.knee.near);
    const shoe=new T.Mesh(parts.shoe.geo,parts.shoe.near);
    knee.frustumCulled=shoe.frustumCulled=false;
    const cap=new T.Group();
    shin.add(cap);cap.add(knee);
    knee.position.set(-2.2,0,0);
    shin.add(shoe);
    shoe.position.y=-H.calf;
    const thigh=rec['thigh'+key+'M'],shaft=rec['shin'+key+'M'];
    thigh.geometry=parts.thigh.geo;
    shaft.geometry=parts.shaft.geo;
    return {knee,cap,shoe,thigh,shaft,ankle:0,planted:false};
  }
  function bind(rec,tex,material,flash){
    if(rec.greaves)return;
    const parts=rec.tpl.rig.tread?fitted(rec.tpl):art(rec.tpl.id==='colossus'?cold:warm,tex,material,flash);
    rec.greaves={parts,front:build(rec,parts,'F'),back:build(rec,parts,'B')};
  }

  // Jump in the same space as the regulated walk. At take-off and
  // touchdown both soles are flat. In between, tuck the lead thigh and
  // let the other boot trail by bending around its own axle.
  function airborne(state,rig,torso,u){
    const flight=sin(u*PI);
    state.y=25.15+5.33*min(1,flight*3.1)-1.75*flight;
    for(let i=0;i<2;i++){
      const leg=i?state.front:state.back;
      const hip=i?rig.torso.hipF:rig.torso.hipB;
      leg.x=(i?-9.62:9.1)+(i?-4.1:5.7)*flight;
      leg.pitch=(i?.15:-.51)*flight;
      leg.lift=(i?10.7:5.7)*flight;
      const h=global.InkBinding.support(rig.tread.edge,-leg.pitch);
      H.solve(leg,leg.x-torso.x,state.y+hip[1]-h-leg.lift,rig.thigh.boneLen);
      leg.planted=false;
    }
  }

  function aim(rec,rig,opts){
    const state=rec.greaves;
    const z=opts.actor;
    state.live=false;
    const leap=rig.tread&&z?.state==='overlord_jump';
    if(!z||z.entrance||opts.launchRot||!leap&&(opts.jumpZ>0||!rig.tread&&opts.airBlend>.15))return;
    const base=rec.pelvis.position;
    const u=(opts.walkDistance||0)/(H.period*H.scale(z));
    const motion=limit(opts.moveBlend??(opts.moving?1:0));
    const loaded=max(0,31.75-base.y);
    // Keep weight shifts from attacks and drop a little after footfall.
    const impact=z.lastTread==null?0:limit((opts.time-z.lastTread)/.21);
    const settle=sin(PI*impact)*(1-impact);
    let y=32.55-loaded-1.6*settle+.24*sin(opts.time*2.9)*(1-motion);
    if(rig.costume?.stance)y=rig.costume.stance(rec,opts,state,y);
    if(leap)airborne(state,rig,base,state.flight);
    else H.stance(state,rig,u,motion*(1-(state.land||0)),base.x,y);
    base.y=state.y;
    rec.thighFG.rotation.z=state.front.upper;
    rec.shinFG.rotation.z=state.front.lower;
    rec.thighBG.rotation.z=state.back.upper;
    rec.shinBG.rotation.z=state.back.lower;
    rec.torsoG.rotation.z+=.041*settle+.018*motion*sin(PI*2*u);
    rec.headG.rotation.z-=.066*settle;
    state.live=true;
    // Pass the solved ankles to the contact shadow before the pool moves on.
    const marks=z.driveFeet||(z.driveFeet={});
    const k=rec.root.scale.x;
    marks.front=opts.x+k*(rig.torso.hipF[0]+state.front.x-2.6);
    marks.back=opts.x+k*(rig.torso.hipB[0]+state.back.x-2.6);
    marks.upF=state.front.lift;marks.upB=state.back.lift;
    marks.t=opts.time;
  }
  function limit(t){return min(1,max(0,t));}
  function pose(rec,opts,base){
    const a=rec.greaves;
    const p=a.parts;
    const yaw=limit(rec.root.position.x/(global.SpineWebGL.viewW||1280))-.5;
    const face=opts.flipX||1;
    for(let i=0;i<2;i++){
      const leg=i?a.front:a.back;
      const thigh=i?rec.thighFG:rec.thighBG;
      const shin=i?rec.shinFG:rec.shinBG;
      const key=opts.useWhite?'flash':i?'near':'far';
      leg.thigh.material=p.thigh[key];leg.shaft.material=p.shaft[key];
      leg.knee.material=p.knee[key];leg.shoe.material=p.shoe[key];
      leg.knee.renderOrder=base+(i?10:3);
      leg.shoe.renderOrder=base+(i?7:0);
      // Counter-rotate the greave over the locked heel. Let it return
      // towards the shin angle when in flight or lying on the floor.
      const bend=thigh.rotation.z+shin.rotation.z;
      const relax=opts.fallen?limit((opts.progress||0)*2):limit((opts.jumpZ||0)/60);
      leg.shoe.rotation.z=a.live&&opts.actor?leg.ankle:(-.72*bend-.18)*(1-.9*relax);
      leg.cap.rotation.z=-shin.rotation.z*.42;
      // Slide the lip over the piston as the knee bends. The two
      // contact points of the rigid sole never follow this offset.
      leg.knee.position.x=-2.2+1.32*sin(thigh.rotation.z)-yaw*1.6*face;
    }
  }
  function contact(c,z,t){
    const m=z.driveFeet;
    if(!m||m.t!==t||z.jumpZ>0)return;
    const k=H.scale(z);
    const spr=global.GameRenderer._getSoftShadowSprite();
    const prev=c.globalAlpha;
    for(let i=0;i<2;i++){
      const lift=i?m.upF:m.upB;
      const x=i?m.front:m.back;
      const w=(15+lift*.28)*k;
      const h=(2.84+lift*.18)*k;
      c.globalAlpha=prev*.92/(1+lift*.56);
      c.drawImage(spr,x-w,z.y-h*.45,w*2,h);
      if(lift<.18)c.drawImage(spr,x-w*.82,z.y-h*.24,w*1.64,h*.62);
    }
    c.globalAlpha=prev;
  }
  global.PoweredGait={bind,aim,pose,contact,suit};
})(window);
