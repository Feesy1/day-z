// A deforming skin for two-bone chains. A link defines its transform,
// never the edge of a visible sprite. The same cross-sections drive the
// GPU, the Canvas fallback, the inspector and the weight display.
(function(global){
  'use strict';
  const M=global.DayZMotion;
  const {min,max,sin,cos,abs,sqrt,hypot,PI}=Math;
  const {clamp,mix,gate,delta}=M;
  const {tile,edge,ink}=M.tailorKit;
  // Each station has two weighted bones, a rest radius and an arclength.
  // The sleeve and the boot can limit the surface at either endpoint.
  const stations=[-1,-.88,-.75,-.62,-.51,-.39,-.29,-.205,-.128,-.06,
    0,.06,.128,.205,.29,.39,.5,.61,.73,.85,.93,1];
  const muscleRows=stations.concat([-.819,-.71,-.664,-.579,-.47,-.429,-.344,.257,.447]).sort((a,b)=>a-b);
  function radius(a,t){
    const u=t<a.p?t/a.p:(t-a.p)/(1-a.p),start=t<a.p?a.a:a.m,end=t<a.p?a.m:a.b;
    return mix(start,end,u*u*(3-2*u));
  }
  // Only fold and light vary with the two live bone transforms. Evaluate
  // the longitudinal muscle, fabric and rim-light profiles once at bind.
  function profileRows(bind){
    const {arm,a,b,line}=bind;
    for(const row of bind.rows){
      const {u,cap}=row;
      const knee=1-gate(abs(u),.037,.19);
      row.swell=arm?-.29*knee+.22*(1-gate(abs(u+.27),0,.22)):
        .61*knee+.73*(1-gate(abs(u-.39),0,.135))-.12*(1-gate(abs(u-.55),0,.15));
      row.muscle=bind.broad?gate(u,-.76,-.48)*(1-gate(u,-.41,-.2))-.43*(1-gate(abs(u+.69),.025,.16)):0;
      if(bind.lifter){
        row.muscle=.82*row.muscle-.53*(1-gate(abs(u+.649),.008,.168));
        row.swell+=.786*(1-gate(abs(u+.434),.013,.187));
      }
      row.tuft=bind.fur?max(0,1-abs(u+.51)*13)*a.m*.16:0;
      row.close=clamp(1-abs(u));
      row.compress=gate(row.close,.54,1);
      row.ridge=bind.fur&&bind.i?.49+.51*gate(u,-1.03,-.49):1;
      row.rim=line*(1+.69*cap);
      row.limit=line+(u<0?a.a:b.b);
      row.bulge=arm?0:.044*sin(23*u+.42)*(1-gate(abs(u),.52,1));
      row.sheen=.105+.044*sin(11*u-2.8)+.06*cos(5.47*u+.85);
      row.light=1-.63*(1-gate(abs(u),0,.365));
      row.streak=clamp((cos(u*12.7+1.57)+.26)*.46);
      if(bind.rim){
        const edge=gate(u,-1,-.74)*(1-gate(u,-.04,.26));
        row.light+=edge*.12;
        row.sheen+=edge*(arm?.012:.017);
        row.streak=max(row.streak,(arm?.56:.71)*edge);
      }
      row.dark=bind.paw?gate(u,-1,.5):bind.fur?gate(u,-.04,1)*.81:0;
    }
  }
  function bindLimb(r,g,a,b,profile){
    const {upper,lower,arm,i}=g;
    const rows=[],radius0=a.b,line=a.line;
    const leg=b;
    if(profile.hock)b={...leg,l:leg.l*.5,b:radius(leg,.5),p:.68};
    const tip=profile.fur?(arm?b.b*1.14:0):arm?b.b*.54:Math.max(-b.l*.22,b.trim||-.57);
    const paint=a.paint.slice();
    if(a.dim)for(let k=0;k<paint.length;k++){
      const n=parseInt(paint[k].slice(1),16);
      paint[k]='#'+[16,8,0].map((s,j)=>Math.round(((n>>s)&255)*.878+[3,3,7][j]).toString(16).padStart(2,'0')).join('');
    }
    const colors=[ink,paint[4],paint[3],paint[2],paint[1],paint[0],paint[5]];
    if(a.fabric)colors.push(...a.fabric.body,...a.fabric.hem);
    const half=max(1,min(min(a.l,b.l)*.64,radius0*1.72));
    const key=upper;
    const rootCap=a.covered?.11:1;
    const append=(u,z,width,cap=0)=>{
      const w=gate(z,-half,half);
      rows.push({u,z,width,cap,w});
    };
    for(const x of [.9999,.924,.7071,.3827]){
      append(-1-x*.2,-a.l-x*(a.a+line)*rootCap,sqrt(1-x*x)*(a.a+line),x);
    }
    for(const u of (arm&&r.num===12?muscleRows:stations)){
      const o=u<0?a:b;
      const z= u<0?u*a.l:u*(b.l+min(0,tip));
      let width=radius(o,u<0?1+u:u);
      if(a.fabric&&u<0){
        const {end,rip}=a.fabric;
        const roll=rip?.31:.72;
        width+=roll*gate(u,end-.33,end-.171)*(1-gate(u,end-.068,end+.047));
      }
      append(u,z,width+line);
    }
    if(tip>0)for(const x of [.42,.77,.94,.9999]){
      append(1+x*.22,b.l+x*tip,sqrt(1-x*x)*(b.b+line),x);
    }
    const group={key,upper,lower,end:(arm?'hand':'shoe')+i,i,arm,rows,colors,a,b,line,radius0,half,tip};
    group.fur=!!profile.fur;group.broad=a.bare&&arm&&(a.a>=8.07||r.num===2&&i===1);
    group.lifter=arm&&r.num===12;
    group.rim=r.num<4||group.lifter;
    group.hinge=rows.findIndex(o=>o.u===0);
    profileRows(group);
    group.motifs=motifs(group);
    g.mesh=group;
    (r.skin.bindings||(r.skin.bindings=Object.create(null)))[key]=group;
    // The small swatch also keeps each skin in the actor's existing
    // material. A whole moving character is submitted in one draw.
    const ex=max(a.a,a.m,a.b)+line;
    // Only the centre texel of each colour is sampled. Do not allocate
    // an arm-sized rectangle for seven flat swatches.
    r.pieces[upper]={x0:-ex,y0:-ex,x1:ex,y1:a.l+a.b,w:colors.length*16,h:16,
      draw(c){
        for(let j=0;j<colors.length;j++){
          c.fillStyle=colors[j];
          c.fillRect(-50+100*j/colors.length,-50,100/colors.length,100);
        }
      }};
    r.edge[upper]=edge(a.dir,[[0,0,a.a+line],[0,a.p*a.l,a.m+line],[0,a.l,a.b+line],...(a.extents||[])]);
    r.edge[lower]=edge(b.dir,[[0,0,b.a+line],[0,b.p*b.l,b.m+line],[0,b.l+min(0,tip),b.b+line],...(b.extents||[])]);
    if(profile.hock)hindJoint(r,group,leg,profile.hock);
    if(g.detail)r.edge[g.detail]=r.edge[upper];
    g.marks=[];
    function marking(id,o){
      if(!o.inner&&!o.decor)return;
      const name='mark_'+id;
      const w=max(o.a,o.m,o.b,o.extra||0)+line+.85;
      const t=-max(o.a,o.extraTop||0)-line-.86,z=o.l+max(o.b,o.extraBottom||0)+line+.86;
      tile(r,name,id,o.dir,-w,t,w,z,c=>{
        if(o.light)c.scale(-1,1);
        if(o.inner)o.inner(c,o);
        if(o.decor)o.decor(c,o);
      },8.21);
      r.edge[name]=r.edge[id];g.marks.push(name);
    }
    marking(upper,a);marking(lower,b);
    return true;
  }
  // A crease is a stroke of paint on the same bound skin. Its vertices
  // have longitudinal and transverse coordinates on that surface, not
  // an angle or pivot of their own. Pinches only open when a joint bends.
  function motifs(skin){
    const paths=[],{rows,a,arm}=skin;
    function sweep(col,side,...v){
      let j=0;
      const uv=[];
      for(let i=0;i<v.length;i+=3){
        const u=v[i];
        if(i&&u<=v[i-3])throw Error("Crossed crease in "+skin.key);
        while(j+2<rows.length&&rows[j+1].u<u)j++;
        const t=clamp((u-rows[j].u)/(rows[j+1].u-rows[j].u));
        uv.push({j,t,l:v[i+1],r:v[i+2]});
      }
      if(side!==4&&a.fabric&&v[v.length-3]<a.fabric.end+.03)return;
      paths.push({col,side,uv});
    }
    if(skin.fur){
      // Pointed tufts cross the outside rail. Light travels over the
      // shoulder blade while the underside remains the colour of the paw.
      sweep(4,0,-1.16,.47,.47,-1.11,.25,.631,-1,.14,.407,-.903,.113,.366,-.799,.043,.514,-.74,.19,.427,-.692,.11,.44,-.63,.151,.208,-.514,.067,.067);
      sweep(5,0,-1.138,.29,.29,-1.07,.126,.31,-.989,.079,.186,-.88,.087,.134,-.807,.062,.062);
      sweep(4,0,-.8,.47,.47,-.698,.347,.572,-.486,.499,.499);
      sweep(4,0,-.635,.211,.211,-.554,.121,.254,-.469,.141,.196,-.401,.092,.092);
      sweep(2,0,-.972,.761,.761,-.75,.569,.945,-.65,.641,.979,-.56,.441,.909,-.495,.658,.987,-.342,.631,.99,-.237,.343,.937,-.085,.572,.842,-.051,.674,.674);
      sweep(1,0,-.715,.915,.915,-.53,.76,.978,-.462,.815,.971,-.413,.63,.983,-.31,.719,.983,-.218,.593,.991,-.145,.813,.942,-.083,.725,.725);
      sweep(2,0,-.471,.069,.069,-.331,.142,.34,-.279,.513,.513);
      sweep(1,1,-.289,.269,.269,-.21,.02,.223,-.07,0,.485,.08,.04,.205,.164,.087,.087);
      sweep(6,1,-.106,.013,.013,.011,.01,.214,.121,.423,.423);
      sweep(2,0,-.12,.7,.7,.082,.321,.906,.323,.136,.996,.64,.074,.981,.875,.045,.995,.98,.15,.839,1,.409,.409);
      sweep(4,0,-.106,.122,.122,.086,.073,.267,.164,.247,.322,.218,.14,.338,.42,.136,.136);
      sweep(1,0,.155,.86,.86,.29,.546,.987,.394,.364,.845,.466,.622,.873,.786,.293,.997,1,.682,.692);
      return paths;
    }
    if(skin.lifter){
      // A large rounded deltoid and a second, shorter belly above the
      // elbow. Keep the crease open at one end as the flexion changes.
      sweep(4,0,-1.167,.37,.37,-1.128,.128,.666,-1.071,.063,.436,-.97,.044,.227,-.82,.122,.163,-.771,.141,.141);
      sweep(5,0,-1.172,.38,.38,-1.117,.076,.259,-1.042,.057,.127,-.925,.057,.057);
      sweep(2,0,-1.044,.702,.702,-.986,.672,.858,-.883,.568,.922,-.766,.673,.952,-.659,.796,.848,-.631,.811,.811);
      sweep(1,0,-.856,.909,.909,-.728,.727,.936,-.645,.513,.871,-.604,.307,.837,-.536,.151,.391,-.512,.043,.043);
      sweep(2,0,-.952,.401,.401,-.88,.263,.505,-.763,.208,.402,-.722,.186,.273,-.699,.184,.184);
      sweep(4,0,-.547,.648,.648,-.486,.218,.622,-.387,.171,.42,-.33,.183,.372,-.192,.21,.21);
      sweep(5,0,-.522,.244,.244,-.414,.068,.181,-.329,.065,.132,-.279,.08,.08);
      sweep(2,3,-.513,.286,.286,-.451,.165,.273,-.292,.041,.197,-.167,.249,.274,-.147,.277,.277);
      sweep(1,1,-.324,.114,.114,-.216,.006,.218,-.141,.041,.353,-.056,.03,.591,.05,.009,.621,.192,.013,.234,.288,.073,.073);
      sweep(6,1,-.196,.044,.044,-.074,.015,.227,.006,.04,.418,.078,.115,.115);
      sweep(4,0,.063,.34,.34,.125,.116,.476,.235,.114,.316,.399,.412,.412);
      sweep(2,0,.166,.616,.616,.269,.538,.814,.351,.617,.906,.482,.68,.827,.55,.749,.749);
      sweep(4,0,.368,.22,.22,.473,.064,.148,.664,.186,.31,.771,.24,.24);
      return paths;
    }
    if(a.bare){
      if(skin.broad){
        // The deltoid and triceps overlap in a three-quarter view. The
        // taper belongs to the flesh, so it travels on the skin even at
        // grazing light and compresses on the inner elbow.
        sweep(2,3,-.933,.93,.93,-.824,.814,.962,-.692,.737,.979,-.614,.631,.994,-.48,.748,.964,-.351,.84,.945,-.278,.91,.91);
        sweep(1,3,-.828,.949,.949,-.69,.874,.981,-.636,.781,.934,-.598,.52,.826,-.55,.47,.47);
        sweep(2,3,-.72,.89,.89,-.61,.574,.783,-.551,.299,.679,-.497,.382,.485,-.466,.426,.426);
        sweep(4,3,-.606,.285,.285,-.565,.185,.294,-.486,.11,.41,-.386,.125,.25,-.345,.109,.398,-.274,.135,.255,-.205,.143,.143);
        sweep(5,3,-.505,.248,.248,-.42,.09,.171,-.352,.068,.068);
        sweep(2,3,-.465,.792,.792,-.317,.712,.768,-.269,.583,.724,-.243,.617,.786,-.197,.29,.492,-.171,.22,.22);
        sweep(1,3,-.288,.702,.702,-.229,.662,.733,-.185,.454,.624,-.119,.476,.557,-.061,.618,.71,.011,.791,.791);
        sweep(4,3,-.161,.517,.517,-.129,.264,.441,-.077,.193,.287,-.045,.055,.178,.044,.094,.094);
        sweep(2,3,.047,.623,.623,.116,.506,.716,.171,.683,.767,.267,.588,.734,.305,.491,.579,.41,.42,.42);
      }
      // A broken rim on the deltoid and a sliver across the biceps.
      sweep(4,0,-1.092,.32,.32,-1,.067,.4,-.92,.026,.29,-.841,.04,.193,-.786,.16,.29,-.65,.117,.117);
      sweep(4,0,-.7,.364,.364,-.58,.12,.3,-.48,.078,.147,-.32,.08,.08);
      sweep(2,0,-.85,.85,.85,-.71,.66,.97,-.66,.51,.93,-.62,.75,.9,-.47,.932,.932);
      sweep(4,0,-.511,.06,.06,-.34,.067,.348,-.296,.115,.47,-.27,.14,.319,-.19,.25,.25);
      sweep(4,0,.117,.244,.244,.19,.156,.448,.29,.098,.377,.39,.066,.235,.498,.144,.144);
      sweep(4,0,.42,.056,.056,.482,.065,.187,.565,.16,.24,.68,.283,.283);
      sweep(2,0,.195,.716,.716,.315,.669,.863,.37,.548,.78,.53,.74,.74);
      sweep(1,0,.529,.866,.866,.58,.735,.909,.658,.724,.884,.701,.633,.797,.77,.737,.737);
      sweep(2,0,.714,.376,.376,.754,.36,.46,.773,.392,.454,.823,.446,.446);
      sweep(1,1,-.256,.112,.112,-.146,.017,.155,-.067,.01,.356,0,0,.41,.062,.015,.266,.121,.113,.155,.166,.207,.207);
      sweep(6,1,-.06,.08,.08,-.021,.001,.101,.017,.009,.247,.067,.34,.34);
      sweep(3,2,-.18,.34,.34,-.08,.27,.39,-.042,.16,.22,.025,.221,.371,.086,.311,.311);
    }else{
      // Tailor the folds across the two trouser panels. Dark triangles
      // run into the crotch, never all the way around the thigh.
      sweep(1,0,-1.09,.11,.11,-.975,.107,.949,-.81,.43,.98,-.73,.67,.95,-.61,.91,.91);
      sweep(4,0,-.87,.323,.323,-.692,.051,.244,-.566,.076,.137,-.5,.11,.11);
      sweep(3,0,-.684,.757,.757,-.55,.427,.76,-.42,.23,.337,-.295,.134,.134);
      sweep(1,0,-.607,.866,.866,-.444,.568,.848,-.373,.526,.775,-.276,.665,.665);
      sweep(2,0,-.51,.931,.931,-.394,.605,.941,-.266,.501,.653,-.216,.176,.436,-.131,.072,.072);
      sweep(4,0,-.196,.059,.059,-.111,.083,.281,-.042,.106,.445,.024,.342,.342);
      sweep(1,1,-.31,.126,.126,-.166,.021,.149,-.1,.033,.302,.027,.02,.417,.081,.037,.315,.131,.042,.127,.25,.062,.062);
      sweep(6,1,-.107,.011,.011,-.038,.001,.083,.049,.051,.25,.15,.42,.42);
      sweep(2,2,-.173,.16,.16,-.122,.048,.172,-.071,.11,.249,.031,.42,.478,.071,.556,.556);
      sweep(3,2,.084,.093,.093,.141,.066,.265,.27,.11,.71,.39,.89,.89);
      sweep(4,0,.13,.106,.106,.181,.074,.201,.244,.088,.149,.369,.111,.111);
      sweep(1,0,.227,.854,.854,.287,.529,.845,.387,.255,.562,.452,.194,.194);
      sweep(2,0,.428,.12,.12,.46,.08,.39,.54,.12,.684,.589,.409,.554,.662,.429,.429);
      sweep(4,0,.519,.24,.24,.58,.137,.26,.623,.059,.103,.681,.07,.07);
    }
    if(a.fabric){
      // A sleeve, rolled edge and skin share the same rails. Including
      // each station around the cap keeps the fill inside the outline.
      const k=7,e=a.fabric.end;
      const cover=(col,from,to,l,h)=>{
        const v=[from,l,h];
        for(const row of rows)if(row.u>from+.003&&row.u<to-.003)v.push(row.u,l,h);
        sweep(col,4,...v,to,l,h);
      };
      cover(k+4,-1.1999,e+.011,0,1);
      cover(k+3,-1.187,e-.038,.02,.863);
      cover(k+2,-1.184,e-.129,.126,.683);
      sweep(k+1,4,-1.171,.33,.33,-1.142,.1,.591,-1.074,.042,.341,-.949,.019,.212,-.865,.122,.178,-.798,.068,.071);
      sweep(k,4,-1.164,.3,.3,-1.124,.077,.29,-1.077,.018,.116,-.993,.032,.066,-.94,.035,.035);
      sweep(k+3,4,-1.076,.745,.745,-.937,.652,.817,-.919,.621,.751,-.8,.544,.81,-.654,.74,.876,-.626,.836,.836);
      sweep(k+4,4,-.967,.86,.86,-.783,.644,.836,-.67,.536,.789,-.641,.62,.62);
      sweep(k+2,4,-.912,.313,.313,-.814,.304,.609,-.746,.29,.439,-.667,.254,.306,-.626,.387,.387);
      if(a.fabric.stripe){
        skin.colors.push('#ffb224','#ffe984');
        cover(19,-1.156,e-.167,.13,.245);
        cover(20,-1.141,-.793,.135,.17);
      }
      if(a.fabric.rip){
        cover(0,e-.095,e+.029,0,1);
        for(let l=0;l<4;l++){
          const x=l*.248,d=e+[.103,.023,.121,.055][l];
          sweep(0,4,e-.054,x,x+.248,e+.007,x+.016,x+.225,d,x+.042,x+.042);
          sweep(k+(l===3?3:2),4,e-.148,x,x+.248,e-.076,x+.012,x+.195,d-.054,x+.041,x+.041);
        }
      }else{
        cover(0,e-.236,e+.025,0,1);
        cover(k+9,e-.179,e-.04,0,1);
        cover(k+8,e-.166,e-.062,.047,.721);
        sweep(k+7,4,e-.165,.088,.48,e-.132,.034,.337,e-.084,.183,.474,e-.071,.211,.211);
        sweep(k+6,4,e-.158,.053,.077,e-.148,.035,.158,e-.104,.076,.092);
      }
      sweep(2,1,e+.024,.15,.15,e+.081,.022,.743,e+.132,.321,.502,e+.151,.404,.404);
    }
    return paths;
  }
  function inlay(mesh,fold,turn){
    const {points:p,bands:o,marks}=mesh;
    for(let i=0;i<marks.length;i++){
      const mark=marks[i],{design,xy}=mark,{side,uv}=design;
      const facing=side===4?1:side===3?(mesh.bind.i?1:-1):side?(side===1?turn:-turn):mesh.bind.fur?-1:(uv[0].j<mesh.bind.hinge?mesh.firstSun:mesh.lastSun);
      const flip=facing<0;
      const span=side===4?1:side===3?.92:side?fold:clamp(abs(facing)*1.6);
      mark.hide=span<.025;
      if(mark.hide)continue;
      for(let j=0;j<uv.length;j++){
        const {j:index,t,l,r}=uv[j],h=index*4,k=index*16;
        const x=mix(p[h],p[h+4],t),y=mix(p[h+1],p[h+5],t);
        const vx=mix(p[h+2],p[h+6],t)-x,vy=mix(p[h+3],p[h+7],t)-y;
        const a=mix(o[k+2],o[k+18],t);
        const center=(r+l)*.5,delta=(r-l)*.5*span;
        const left=a+(1-2*a)*(flip?1-center-delta:center-delta);
        const right=left+(1-2*a)*2*delta;
        const m=j*4;
        xy[m]=x+vx*left;xy[m+1]=y+vy*left;
        xy[m+2]=x+vx*right;xy[m+3]=y+vy*right;
      }
    }
  }
  // Back paws have a third bone. Split the bind interval halfway along
  // the tibia and share the middle edge, including the ink on both sides.
  // This is a continuous strip through the knee AND the hock.
  function hindJoint(r,skin,base,foot){
    const lower='hock'+skin.i;
    const end='shoe'+skin.i;
    const a=skin.b,line=skin.line;
    const start=a.l;
    const lengths=r.base[end];
    const b={l:lengths.len,dir:lengths.dir,a:foot[0],m:foot[1],b:foot[2],p:.4};
    const thigh={l:base.l-start,dir:base.dir,a:a.b,m:(a.b+b.a)*.5,b:b.a,p:.52};
    const rows=[],radius0=b.a;
    const half=max(1,min(min(thigh.l,b.l)*.64,radius0*1.72));
    for(const u of stations){
      const o=u<0?thigh:b,z=u*o.l;
      const width=radius(o,u<0?1+u:u)+line;
      rows.push({u,z,width,w:gate(z,-half,half),cap:0});
    }
    const tip=b.b*1.07;
    for(const x of [.42,.77,.94,.9999]){
      rows.push({u:1+x*.22,z:b.l+x*tip,width:sqrt(1-x*x)*(b.b+line),w:1,cap:x});
    }
    const next={upper:skin.lower,lower,end,a:thigh,b,tip,line,radius0,rows,arm:false,paw:true,
      key:lower,colors:skin.colors,half,hinge:rows.findIndex(o=>o.u===0),motifs:[]};
    profileRows(next);
    skin.hind=next;
    skin.allRows=skin.rows.concat(rows.slice(1));
    r.edge[skin.lower]=edge(base.dir,[[0,0,base.a+line],[0,base.l*.54,base.m+line],[0,base.l,base.b+line]]);
    r.edge[lower]=edge(b.dir,[[0,0,b.a+line],[0,b.l*.45,b.m+line],[0,b.l,b.b+line]]);
  }
  function instance(binding){
    const n=(binding.allRows||binding.rows).length;
    const tail=binding.hind?instance(binding.hind):null;
    if(tail){
      tail.outer=tail.points.subarray(4);
      tail.ink=tail.bands.subarray(16);
    }
    const marks=binding.motifs.map(design=>({design,xy:new Float32Array(design.uv.length*4)}));
    return {bind:binding,marks,tail,points:new Float32Array(n*4),bands:new Float32Array(n*16),n};
  }
  // Apply the bone weights in model space. Normalise the blended frame
  // before adding the perpendicular offset to retain volume. Fold the
  // inner rail at its line of contact rather than flipping triangles.
  function skinLimb(f,bind){
    const active=f.flex||(f.flex=Object.create(null));
    const mesh=active[bind.key]||(active[bind.key]=instance(bind));
    weigh(f,bind,mesh);
    if(mesh.tail&&!f.hidden[bind.lower]){
      const tail=mesh.tail;
      weigh(f,tail.bind,tail);
      const i=bind.rows.length;
      mesh.points.set(tail.outer,4*i);
      mesh.bands.set(tail.ink,16*i);
      mesh.last=mesh.n-1;
    }
    return mesh;
  }
  function weigh(f,bind,mesh){
    const {p}=f,{points,bands}=mesh;
    const {rows,arm,upper,lower,a,b,line,radius0}=bind;
    const first=p[upper],hinge=p[lower];
    const t0=first.a+a.dir,t1=hinge.a+b.dir;
    const projected=f.rig.num===25&&upper==='upper0';
    const end=projected?p[bind.end]:null;
    const projection=projected?hypot(end.x-hinge.x,end.y-hinge.y)/b.l:1;
    const nx0=cos(t0),ny0=sin(t0),nx1=cos(t1),ny1=sin(t1);
    const angle=delta(t1-t0),turn=angle<0?-1:1;
    const ca=max(.025,cos(angle*.5)),sa=abs(sin(angle*.5));
    const tangent=sa/ca;
    const reach=min(a.l,b.l*projection)*.71;
    const radius=radius0+line,fold=gate(abs(angle),.13,1.96);
    const back=radius*tangent*(1-.094*fold);
    const tuck=back<reach*.67?back:reach*.67+(reach*.33)*(1-1/(1+(back-reach*.67)/(reach*.33)));
    const socket=back>.001?tuck/tangent:radius;
    const contact=gate(abs(angle),.79,1.76);
    const open=ca/max(sa,.075);
    const proximal=min(1,a.l*open*.874/(a.a+line));
    const distal=min(1,(b.l*projection+min(0,bind.tip))*open*.874/(b.b+line));
    mesh.firstSun=nx0*.74+ny0*.91;mesh.lastSun=nx1*.74+ny1*.91;
    mesh.angle=angle;mesh.x=hinge.x;mesh.y=hinge.y;
    const contraction=bind.broad?a.m*(.044+.043*fold):0;
    const ease=.5*(1-contact)*(1-tuck/reach);
    const topRadius=(a.a+line)*proximal,endRadius=(b.b+line)*distal;
    for(let i=0;i<rows.length;i++){
      const row=rows[i],{u,w,cap}=row,j=i*4;
      const z=row.z*(u>0?projection:1);
      const width=row.width+fold*row.swell+contraction*row.muscle+row.tuft;
      const tx=mix(nx0,nx1,w),ty=mix(ny0,ny1,w);
      const s=1/sqrt(tx*tx+ty*ty),nx=tx*s,ny=ty*s;
      const upperSide=z<0,kx=upperSide?nx0:nx1,ky=upperSide?ny0:ny1;
      const t=row.close;
      // The outside glides over the elbow, while the inside compresses.
      // The caps remain rigid and follow a single parent.
      const along=z*(1-fold*.28*row.compress);
      const outerX=hinge.x-ny*along+turn*nx*width;
      const outerY=hinge.y+nx*along+turn*ny*width;
      const shift=tuck*t*(1-ease*(1-t));
      const ratio=upperSide?proximal:distal;
      const outerRadius=upperSide?topRadius:endRadius;
      const shape=row.width+(socket-radius)*t*t;
      const spread=t>0?mix(shape,mix(outerRadius,socket,t),contact):width*ratio;
      const slide=z+(upperSide?-shift:shift);
      const innerX=hinge.x-ky*slide-turn*kx*spread;
      const innerY=hinge.y+kx*slide-turn*ky*spread;
      const lx=turn>0?innerX:outerX,ly=turn>0?innerY:outerY;
      const rx=turn>0?outerX:innerX,ry=turn>0?outerY:innerY;
      points[j]=lx;points[j+1]=ly;points[j+2]=rx;points[j+3]=ry;
      const shade=clamp(.5+.32*nx+.392*ny);
      const h=cap?max(.031,width/row.limit):1;
      const border=min(.5,row.rim/(2*width*h))*row.ridge;
      const span=max(0,1-2*border),bulge=row.bulge;
      const direct=shade*shade,shadow=(1-shade)*(1-shade);
      const idx=i*16;
      bands[idx]=0;bands[idx+1]=1;
      bands[idx+2]=border;bands[idx+3]=1-border;
      bands[idx+4]=border+span*(.02+.18*shadow);
      bands[idx+5]=1-border-span*(.023+.18*direct);
      bands[idx+6]=border+span*(.08+.245*shadow+bulge);
      bands[idx+7]=1-border-span*(.105+.25*direct-bulge);
      const gloss=clamp((abs(shade-.5)-.069)*1.93)*row.sheen*row.light;
      const side=shade>.5?border:1-border;
      bands[idx+8]=shade>.5?side:side-span*gloss;
      bands[idx+9]=shade>.5?side+span*gloss:side;
      const slash=gloss*row.streak,fade=side;
      bands[idx+10]=shade>.5?border:fade-span*slash;
      bands[idx+11]=shade>.5?fade+span*slash:fade;
      if(bind.paw||bind.fur){
        const dark=row.dark;
        const keeps=1-dark*.79;
        bands[idx+6]=border+span*(.049+.138*shadow+.31*dark);
        bands[idx+7]=1-border-span*(.095+.18*direct+.39*dark);
        bands[idx+8]=mix(side,bands[idx+8],keeps);
        bands[idx+9]=mix(side,bands[idx+9],keeps);
        if(bind.paw){
          bands[idx+6]=min(.6,bands[idx+6]);bands[idx+7]=max(bands[idx+6],bands[idx+7]);
          bands[idx+4]=border+span*(.04+.23*dark);
          bands[idx+5]=1-border-span*(.08+.082*dark);
        }
        bands[idx+10]=mix(side,bands[idx+10],keeps);
        bands[idx+11]=mix(side,bands[idx+11],keeps);
      }
    }
    mesh.first=0;mesh.last=f.hidden[lower]?bind.hinge:rows.length-1;
    inlay(mesh,fold,turn);
    if(f.hidden[lower])for(const a of mesh.marks)if(a.design.uv.at(-1).j>=bind.hinge)a.hide=true;
    return mesh;
  }
  function layer(c,mesh,col){
    const {first,last,points:v,bands:o}=mesh,end=last*4,from=first*4;
    c.beginPath();
    // Canvas fill implicitly closes the rails. Start with a lineTo on the
    // empty path, so neither rail needs a branch on each individual point.
    if(!col){
      for(let j=from;j<=end;j+=4)c.lineTo(v[j],v[j+1]);
      for(let j=end+2;j>from;j-=4)c.lineTo(v[j],v[j+1]);
      return;
    }
    const offset=col*2;
    for(let j=from;j<=end;j+=4){
      const w=o[j*4+offset];
      c.lineTo(v[j]+(v[j+2]-v[j])*w,v[j+1]+(v[j+3]-v[j+1])*w);
    }
    for(let j=end;j>=from;j-=4){
      const w=o[j*4+offset+1];
      c.lineTo(v[j]+(v[j+2]-v[j])*w,v[j+1]+(v[j+3]-v[j+1])*w);
    }
  }
  // A pickup or a severed limb must outlive the actor's next pose. Only
  // those infrequent cases need a copy of the deformed vertex positions.
  function copySkin(m,dx=0,dy=0,lower=false){
    const shift=v=>{
      const q=v.slice();
      for(let j=0;j<q.length;j+=2){q[j]+=dx;q[j+1]+=dy;}
      return q;
    };
    const first=lower?m.bind.hinge:m.first;
    return {...m,first,x:m.x+dx,y:m.y+dy,points:shift(m.points),
      bands:m.bands.slice(),marks:m.marks.map(a=>({
        design:a.design,xy:shift(a.xy),hide:a.hide||a.design.uv[0].j<first
      }))};
  }
  function skinSupport(m,a){
    const x=sin(a),y=cos(a),q=m.points;
    let extent=-Infinity;
    for(let j=m.first*4;j<=m.last*4+2;j+=2)extent=max(extent,q[j]*x+q[j+1]*y);
    return extent;
  }
  function skinPick(m,x,y){
    // Crossing parity on the actual outer rails also works in a crouch.
    const v=m.points;
    let hit=false,j=m.first*4;
    for(let d=0;d<2;d++)for(let i=m.first;i<=m.last;i++){
      const index=(d?m.last+m.first-i:i)*4+d*2;
      if((v[index+1]>y)!==(v[j+1]>y)&&x<(v[j]-v[index])*(y-v[index+1])/(v[j+1]-v[index+1])+v[index])hit=!hit;
      j=index;
    }
    const last=m.first*4;
    if((v[last+1]>y)!==(v[j+1]>y)&&x<(v[j]-v[last])*(y-v[last+1])/(v[j+1]-v[last+1])+v[last])hit=!hit;
    return hit;
  }
  function paintLimb(c,mesh,simple=false,impact=false){
    const {colors}=mesh.bind;
    for(let k=0;k<6;k++){
      if(simple&&k!==0&&k!==3&&k!==4)continue;
      layer(c,mesh,k);
      c.fillStyle=colors[k];c.fill();
    }
    if(simple){c.beginPath();return;}
    for(const mark of mesh.marks)if(!mark.hide){
      const xy=mark.xy;
      c.beginPath();c.moveTo(xy[0],xy[1]);
      for(let j=4;j<xy.length;j+=4)c.lineTo(xy[j],xy[j+1]);
      for(let j=xy.length-2;j>=0;j-=4)c.lineTo(xy[j],xy[j+1]);
      c.fillStyle=colors[mark.design.col];c.fill();
    }
    if(impact){layer(c,mesh,2);c.fillStyle='#ffcb9324';c.fill();}
    // Do not transform the previous path again as the atlas pieces move.
    c.beginPath();
  }
  Object.assign(M,{bindLimb,skinLimb,paintLimb,copySkin,skinSupport,skinPick});
})(window);
