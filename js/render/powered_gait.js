// Powered greaves for the two reactor suits. Local panels, pins and
// tread share one drawing scale (ten texels per rig unit). The kneecap
// has its own bearing. The shoe is articulated below the lower leg.
(function(global){
  'use strict';
  const H=global.HeavySteps;
  const {min,max,sin,PI}=Math;
  const ink='#100f17',black='#0c101b',edgeColor='#efdbac';
  const warm={line:'#fff2ad',light:'#ffae2b',oxide:'#9e4c29',braid:'#cf8643',
    metal:['#442c42','#b48d62','#ffeab7','#95684b','#391c31']};
  const cold={line:'#ddffff',light:'#49ebfc',oxide:'#77534c',braid:'#588bba',
    metal:['#23324d','#738ab2','#c9eee7','#657ea1','#1c1932']};
  const iron=['#15152c','#485478','#a0b6ca','#404564','#1d1b32'];
  const dark=['#15141c','#45405a','#78788a','#383853','#151326'];

  function enamel(c,x,y,u,v,palette){
    const g=c.createLinearGradient(x,y,u,v);
    palette.forEach((v,i)=>g.addColorStop(i/(palette.length-1),v));
    return g;
  }
  function path(c,d,col=null,border=ink,k=4){
    const p=new Path2D(d);
    if(col){c.fillStyle=col;c.fill(p);}
    if(border){c.strokeStyle=border;c.lineWidth=k;c.stroke(p);}
    return p;
  }
  function line(c,d,paint,k=2){path(c,d,null,paint,k);}
  function disk(c,x,y,r,col,border=ink,k=2.5){
    c.beginPath();c.arc(x,y,r,0,PI*2);
    c.fillStyle=col;c.fill();
    if(border){c.strokeStyle=border;c.lineWidth=k;c.stroke();}
  }
  function pin(c,x,y,r=5){
    disk(c,x,y,r+1.4,black,ink,1.8);
    disk(c,x,y,r*.75,'#707176',null);
    disk(c,x-r*.17,y-r*.27,r*.39,'#eedabb',null);
    line(c,'M'+(x-r*.5)+' '+(y+r*.37)+'l'+r+' -'+r*.63,'#30232a',1.45);
  }
  function seam(c,d,w=2){line(c,d,black,w+3);line(c,d,'#d7c9ae8a',w);}
  function chips(c,shape,w,h,s,seed){
    c.save();c.clip(shape);
    let r=seed;
    const random=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<Math.round(w*h*.0016);i++){
      const x=random()*w,y=random()*h,a=(random()-.1)*10,b=(random()-.7)*9;
      const d='M'+x+' '+y+'l'+a+' '+b;
      line(c,d,i%8?'#0c17264c':s.oxide,.6+random()*2);
      if(i%5===0)line(c,'M'+x+' '+(y+1.7)+'l'+a*.64+' '+b*.64,'#ddd7be65',1);
      if(i%13===0){
        disk(c,x,y,1.6+random()*2.5,'#12111ac4',null);
        disk(c,x+1,y+1,1.3,s.oxide,null);
      }
    }
    c.restore();
  }
  function warning(c,shape,x,y,n,pitch,s){
    c.save();c.clip(shape);
    for(let i=0;i<n;i++){
      const u=x+i*pitch;
      path(c,'M'+u+' '+y+'l-23 32h'+pitch*.5+'l23 -32Z',s.braid,ink,1.7);
      line(c,'M'+u+' '+y+'l-23 32',s.line,2);
    }
    c.restore();
  }

  function thigh(c,s){
    const fabric=s===warm ? ['#18191d','#524d35','#676348','#3c3b32','#1c1f23'] :
      ['#191825','#3b3e50','#565964','#313543','#131622'];
    const shell=path(c,'M24 28Q45 14 84 19L128 23 Q153 25 156 53L165 104Q171 121 152 139L151 180L136 201L134 228Q98 269 46 236L39 201L23 180L26 142L10 93L16 65Z',enamel(c,10,106,167,95,fabric),ink,6);
    path(c,'M22 60L113 72L74 79L35 75L102 112L63 108L35 84L29 155L16 120Z','#1d1b25a9',null);
    path(c,'M149 74L132 169L112 178L99 212L129 206L137 239L45 239L46 199L87 194L73 181L117 171Z','#14121da8',null);
    line(c,'M58 67L96 71L126 60M38 193L88 191L76 186M91 96L138 80','#ada68888',2);
    // Two straps wrap the same holster instead of stopping at its edge.
    for(const y of [83,147]){
      c.save();c.translate(0,y);
      path(c,'M21 0Q91 14 156 -5L162 20Q112 36 23 23Z',enamel(c,5,0,165,11,dark),ink,5);
      seam(c,'M29 4Q91 17 158 -1');
      line(c,'M80 20Q120 28 158 11','#605951',2);
      path(c,'M94 3L124 0L127 28L96 30Z','#807975',ink,3.8);
      path(c,'M100 8L119 7L120 20L101 22Z','#302c2c',ink,2.1);
      line(c,'M116 14L126 13',edgeColor,3);
      c.restore();
    }
    const guard=path(c,'M8 77L34 62L69 66L84 77L87 173L67 196L22 190L10 175Z',enamel(c,-2,118,86,111,s.metal),ink,5);
    path(c,'M13 85L32 75L59 76L66 82L69 163L55 180L25 173L19 157Z',enamel(c,12,101,70,91,iron),ink,3);
    path(c,'M26 76L43 76L35 102L27 108L28 126L18 112L16 87Z','#f1e4bf64',null);
    const wrap=path(c,'M9 123L83 130L84 151L9 145Z','#14151a',ink,2);
    warning(c,wrap,15,120,5,23,s);
    line(c,'M9 117L12 81L37 67L65 69','#fff6cfab',3.3);
    line(c,'M82 150L80 168L65 188L22 185','#0b111caa',6);
    for(const pair of [[21,88],[64,84],[63,164],[24,161]])pin(c,...pair,4);
    chips(c,shell,172,267,s,7159);
    chips(c,guard,126,207,s,3699);
    disk(c,88,219,38,enamel(c,50,207,129,207,dark),ink,5.6);
    disk(c,87,219,27,'#0e111a',ink);
    disk(c,85,220,16,'#3b3d42',ink);
    pin(c,85,220,7);
    line(c,'M62 197Q74 183 97 187','#b9ae98a3',3);
  }

  function lower(c,s){
    // A hollow rear channel exposes the steel piston and a return hose.
    const wrap=path(c,'M30 50 Q36 17 74 11L125 18L151 38L164 77L143 111L135 183L115 209L63 211L46 185L31 128L18 76Z',enamel(c,22,82,163,71,dark),ink,6);
    path(c,'M92 84L142 69L147 104L125 186L88 192Z','#0e101d');
    const lineTube='M130 67Q184 86 143 154L121 176';
    line(c,lineTube,ink,18);
    line(c,lineTube,'#44444a',9);
    line(c,'M140 74Q175 98 142 148','#b7ab92',1.8);
    path(c,'M113 83L137 86L126 168L102 164Z',enamel(c,111,118,134,121,['#343745','#f0dcc1','#656877','#20202a']),ink,4);
    path(c,'M100 48L149 47L143 98L104 94Z',enamel(c,107,48,141,54,iron));
    for(let i=0;i<5;i++){
      const y=55+i*7;
      line(c,'M110 '+y+'l34 4',black,3.8);
    }
    const l=path(c,'M31 55L88 51L115 76L109 129L116 157L96 178L49 183L34 168L23 92Z',enamel(c,18,101,114,92,s.metal),ink,5.6);
    path(c,'M32 79L48 71L79 74L90 85L87 152L74 166L54 164L44 153Z',enamel(c,35,102,90,90,iron),ink,3.3);
    path(c,'M47 75L60 75L65 118L55 138L49 149L43 106Z','#f4e3b844',null);
    line(c,'M35 88L41 136L48 158L57 163','#c7bfa9',2.4);
    path(c,'M91 91L110 77L106 150L90 161L95 122Z','#292731',null);
    for(let j=0;j<3;j++){
      const x=59+j*8;
      line(c,'M'+x+' 97l3 36',ink,4.7);
      line(c,'M'+(x+2)+' 100l1.5 24',s.braid,1.3);
    }
    for(const pair of [[37,82],[85,78],[101,147],[53,155]])pin(c,...pair,4);
    path(c,'M40 166Q95 173 134 153L144 164L139 184Q69 206 42 184Z',enamel(c,70,153,75,196,dark));
    line(c,'M46 169Q107 173 135 158','#c3b9a2bb',3.3);
    chips(c,wrap,172,212,s,1810);
    chips(c,l,124,201,s,594);
    disk(c,90,198,23,enamel(c,70,192,109,189,iron),ink,4.7);
  }

  function bearing(c,s){
    const mask=s===warm?'M4 23L24 9L86 6L119 27L119 71L98 98L39 108L13 95Z':
      'M4 28L38 4L91 6L117 35L114 79L82 106L21 99L9 85Z';
    const cap=path(c,mask,enamel(c,4,50,119,38,s.metal),ink,5.8);
    path(c,'M13 30L30 16L73 13L86 22L82 82L58 96L26 93L16 75Z',
      enamel(c,19,10,75,88,iron),ink,3.7);
    path(c,'M20 32L31 21L65 17L74 24L65 47L27 57L31 46L19 53Z','#eee5cb4e',null);
    path(c,'M21 71L62 62L69 66L61 80L31 84Z','#151623',ink,3);
    line(c,'M28 75L60 69',s.light,7);
    line(c,'M20 31L32 20L65 17',s.line,3.8);
    line(c,'M32 74L52 70','#ffefc2',1.75);
    for(const p of [[26,29],[64,27],[33,88]])pin(c,...p,3.7);
    disk(c,94,58,22,enamel(c,81,39,109,76,s.metal),ink,4.3);
    disk(c,94,58,15,ink);
    disk(c,94,58,10,s.braid,null);
    seam(c,'M88 64L100 52',2.3);
    line(c,'M8 28L26 13L74 9','#ede6cfbf',3.1);
    line(c,'M33 47L50 35L47 42L54 39','#121019be',1.5);
    chips(c,cap,124,108,s,567);
  }

  function boot(c,s){
    const outline=path(c,'M5 93L12 69L34 55L61 51L90 36L110 12L152 9L206 16L220 32L227 72L236 89L231 105L153 110L120 119L43 118L13 109Z',
      enamel(c,88,19,109,116,dark),ink,5.7);
    path(c,'M127 12Q118 55 108 69L84 77L146 80L196 64L211 21L200 14Z',enamel(c,142,12,199,70,iron),ink,5.1);
    path(c,'M142 19Q108 32 111 53L131 59L122 78L176 76L192 40L175 19Z','#161820',ink,4.6);
    for(let j=0;j<3;j++){
      const x=94-j*8,y=25+j*15;
      path(c,'M'+x+' '+y+'l11 -7q25 4 41 22l-5 9q-25 -14 -48 -13Z',
        enamel(c,x+3,y,x+51,y+19,s.metal),ink,3.6);
      line(c,'M'+(x+12)+' '+(y-3)+'l20 8','#dddacd9d',1.9);
      pin(c,x+37,y+12,3);
    }
    path(c,'M14 72L35 58L72 50L93 59L109 94L38 101L10 90Z',enamel(c,48,54,48,99,iron),ink,4.7);
    path(c,'M23 70Q46 56 70 56L85 62L65 69L44 67L25 77Z','#ffe8bbe0',null);
    line(c,'M20 86L64 88L91 83','#121219',5);
    line(c,'M16 81L23 71L42 61',s.line,3.3);
    line(c,'M69 81L84 77',s.light,4.2);
    path(c,'M159 82L167 59L180 39L213 26L220 40L226 76L211 88Z',enamel(c,165,52,224,45,s.metal),ink,4.3);
    disk(c,183,62,18,ink);
    disk(c,182,61,13,'#6b6462',ink,2.4);
    pin(c,182,61,7.8);
    line(c,'M209 34L214 68','#ded6bb8c',2.7);
    for(const pair of [[209,70],[95,81],[144,72]])pin(c,...pair,3.9);
    chips(c,outline,222,107,s,428);
    // Flat rubber teeth occupy the exact contact plane at y=122.
    path(c,'M6 85Q71 99 118 90L142 82L223 74L233 80L236 110L228 121H174L160 115L149 102L114 121H25L4 108Z',
      enamel(c,110,81,114,122,['#555354','#272731','#1b1924','#100f16']),ink,5.4);
    line(c,'M12 89Q74 102 113 94L140 86L222 78','#c5b9a1ad',2.9);
    for(const x of [25,43,61,79,97,170,191,212]){
      path(c,'M'+x+' 121l-3 -12l9 -3l3 15Z','#0c0d13','#0c0d13',2);
      line(c,'M'+(x+9)+' 108l3 8','#564e4c',1.5);
    }
    for(const x of [181,197,213])line(c,'M'+x+' 92l5 8',s.braid,4);
  }

  // Orthographic scene. A bearing sits in front of the piston on a
  // separate plane, so the two faces shift as the shin turns in depth.
  // Keep the pivot of each surface in rig units for both renderers.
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
    const add=(name,w,h,hx,hy,draw,depth)=>put(name,-hx,-hy,w,h,c=>{
      c.translate(-hx,-hy);
      c.lineJoin=c.lineCap='round';
      draw(c,s);
    },depth,.1);
    add('thigh',176,272,88,62,thigh,2.1);
    add('shin',180,226,90,54,lower,1.9);
    yield;
    add('tread',240,126,164,52,boot,0);
    add('knee',128,115,91,56,bearing,1.4);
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
    knee.position.set(-1.25,0,4.35);
    shin.add(shoe);
    // Apply yaw after the shin and ankle cancel. Their combined pitch
    // must not change with the foot's position on the player's screen.
    shoe.rotation.order='ZYX';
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
      leg.shoe.rotation.y=(i?.095:-.095)-yaw*.23*face;
      leg.cap.rotation.z=-shin.rotation.z*.42;
      leg.cap.rotation.y=-.23+.32*sin(thigh.rotation.z)-yaw*.55*face;
      leg.thigh.rotation.y=leg.cap.rotation.y*.48;
      leg.shaft.rotation.y=leg.cap.rotation.y*.27;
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
