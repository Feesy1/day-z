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
  const muscleRows=stations.concat([-.819,-.71,-.664,-.579,-.47,-.429,-.344,-.246,-.16,-.089,-.028,.025,.045,.098,.165,.257,.447]).sort((a,b)=>a-b);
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

      // The wrist is set back from the leading tendon. Follow each
      // outline separately, tapering to the common paw end point.
      if(bind.fur&&arm){
        const drop=cap?1-cap*cap:1;
        const tendon=gate(u,.31,.772),heel=gate(u,.48,1);
        row.left=drop*(bind.i?
          2.98*gate(u,-.58,-.026)*(1-gate(u,.17,.747))-1.15*tendon:
          -gate(u,-.35,-.054)*(.43+1.79*tendon));
        row.right=drop*(bind.i?
          .61*gate(u,-.18,.029)-2.36*gate(u,.194,.562)+1.55*heel:
          -2.46*gate(u,-.974,-.273)-1.21*gate(u,-.166,.177)+3.46*gate(u,.28,.81));
        row.ease=1-gate(abs(u),.2,.61);
      }
      if(bind.contour){
        // Cross-section offsets are in local units. Fade the correction
        // inside a closed joint before its two rails would intersect.
        const q=bind.contour;
        let i=1;
        while(i<q.length-1&&u>q[i][0])i++;
        const a=q[i-1],b=q[i],s=clamp((u-a[0])/(b[0]-a[0]));
        const power=cap?1-cap*cap:1;
        row.left=mix(a[1],b[1],s)*power;
        row.right=mix(a[2],b[2],s)*power;
        row.ease=1-gate(abs(u),.14,.81);
      }
      row.close=clamp(1-abs(u));
      row.compress=gate(row.close,.54,1);
      row.ridge=bind.fur&&bind.i?gate(u,-.67,-.22):1;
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
    const tip=profile.fur?(arm?b.b*1.14:0):arm?b.b*(profile.wristCap??.54):Math.max(-b.l*.22,b.trim||-.57);
    const paint=a.paint.slice();
    if(a.dim)for(let k=0;k<paint.length;k++){
      const n=parseInt(paint[k].slice(1),16);
      paint[k]='#'+[16,8,0].map((s,j)=>Math.round(((n>>s)&255)*.878+[3,3,7][j]).toString(16).padStart(2,'0')).join('');
    }
    const colors=[ink,paint[4],paint[3],paint[2],paint[1],paint[0],paint[5]];
    if(a.fabric)colors.push(...a.fabric.body,...a.fabric.hem);
    const half=max(1,min(min(a.l,b.l)*.64,radius0*1.72));
    const key=upper;
    const rootCap=profile.cap??(a.covered?.11:profile.fur&&i?.547:1);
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
      if(a.fabric&&u<a.fabric.end+(a.fabric.roll?.279:.051)){
        const {end,rip}=a.fabric;
        if(a.fabric.roll){
          const v=(u-end+.153)/a.fabric.roll;
          width+=a.fabric.plump*gate(v,-.463,-.217)*(1-gate(v,.119,.413))*(1-.112*gate(v,-.19,-.091)*(1-gate(v,-.082,.025)));
        }else{
          const roll=rip?.31:.72;
          width+=roll*gate(u,end-.33,end-.171)*(1-gate(u,end-.068,end+.047));
        }
      }
      if(r.num===2&&arm&&i){
        width+=.664*gate(u,-.744,-.51)*(1-gate(u,-.259,-.087));
      }
      append(u,z,width+line);
    }
    if(tip>0)for(const x of [.42,.77,.94,.9999]){
      append(1+x*.22,b.l+x*tip,sqrt(1-x*x)*(b.b+line),x);
    }
    const group={key,upper,lower,end:(arm?'hand':'shoe')+i,i,arm,rows,colors,a,b,line,radius0,half,tip};
    group.runner=r.num===2;group.fur=!!profile.fur;group.broad=a.bare&&arm&&(a.a>=8.07||r.num===2&&i===1);
    group.technician=arm&&r.num===6;group.lifter=arm&&r.num===12;group.medic=r.num===4;group.signal=r.num===5;
    group.contour=profile.contour;group.taper=profile.taper;
    group.deep=!!profile.deep||(!arm&&r.num===8);group.overlap=profile.overlap||.71;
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
  // The runner's musculature is drawn along the bend, including the
  // inside elbow crease, the wound, and the two folds of the armband.
  // All these marks are woven into the same deforming surface.
  function runningArms(skin,sweep,cross){
    if(!skin.i){
      sweep(4,4,-.511,.154,.154,-.442,.052,.319,-.313,.061,.469,-.202,.037,.403,-.119,.061,.244,-.073,.155,.155);
      sweep(5,4,-.38,.094,.094,-.337,.068,.208,-.259,.042,.192,-.138,.102,.102);
      sweep(2,4,-.403,.89,.89,-.319,.659,.986,-.243,.508,.942,-.083,.478,.937,.07,.63,.924,.225,.77,.77);
      sweep(1,4,-.376,.891,.891,-.239,.786,.951,-.154,.622,.949,-.051,.755,.923,.011,.811,.811);
      // The short wrinkle cuts in only as the upper arm closes.
      sweep(1,1,-.194,.036,.036,-.119,.002,.221,-.067,.116,.376,-.01,.285,.502,.087,.417,.542,.166,.589,.589);
      sweep(6,1,-.113,.069,.069,-.067,.028,.205,-.015,.104,.342,.052,.293,.471,.106,.573,.573);
      sweep(6,1,-.256,.006,.006,-.19,.002,.147,-.129,.026,.441,-.077,.206,.495,.005,.574,.574);
      sweep(2,1,-.124,.126,.126,-.083,.046,.362,-.041,.097,.385,.007,.21,.422,.161,.52,.52);
      sweep(3,4,-.073,.035,.035,.025,.02,.206,.179,.013,.412,.398,.022,.575,.641,.018,.49,.79,.087,.197,.884,.164,.164);
      sweep(4,4,-.018,.006,.006,.071,.016,.119,.196,.019,.287,.398,.031,.408,.507,.064,.339,.676,.042,.167,.755,.043,.043);
      sweep(5,4,.183,.081,.081,.35,.066,.148,.49,.057,.127,.596,.059,.059);
      sweep(2,4,.168,.56,.56,.303,.546,.683,.505,.487,.819,.634,.397,.73,.752,.291,.678,.85,.247,.247);
      sweep(3,4,.324,.435,.435,.455,.299,.56,.559,.449,.62,.672,.588,.588);
      return;
    }
    sweep(4,4,-1.092,.817,.817,-.983,.49,.963,-.91,.598,.963,-.733,.733,.965,-.557,.835,.939,-.418,.942,.942);
    sweep(5,4,-.965,.931,.931,-.883,.782,.971,-.792,.842,.984,-.695,.962,.962);
    sweep(2,4,-1.017,.214,.214,-.93,.074,.384,-.797,.018,.44,-.68,.016,.605,-.521,.047,.623,-.416,.118,.433,-.314,.116,.116);
    sweep(1,4,-.912,.165,.165,-.777,.008,.204,-.657,.002,.296,-.549,.034,.452,-.462,.003,.316,-.388,.16,.16);
    sweep(1,4,-.072,.434,.434,-.026,.018,.251,.051,.003,.165,.154,.076,.076);
    sweep(6,1,-.176,.062,.062,-.095,.072,.191,-.033,.132,.376,.031,.171,.524,.071,.497,.497);
    sweep(2,4,.05,.106,.106,.189,.006,.274,.261,.031,.29,.362,.005,.208,.501,.052,.271,.61,.039,.127,.813,.076,.076);
    sweep(4,4,-.248,.6,.6,-.143,.584,.944,-.074,.527,.952,.038,.684,.912,.167,.654,.928,.299,.827,.947,.509,.79,.79);
    sweep(5,4,-.206,.878,.878,-.084,.801,.943,-.013,.891,.927,.085,.917,.917);
    sweep(3,4,.213,.39,.39,.309,.286,.773,.554,.136,.853,.76,.197,.802,.973,.106,.739,1,.273,.507);
    sweep(2,4,.235,.881,.881,.336,.636,.784,.391,.61,.724,.512,.336,.498,.617,.195,.195);
    sweep(1,4,.327,.73,.73,.396,.533,.614,.544,.289,.289);
    sweep(1,4,.341,.341,.341,.422,.386,.455,.467,.509,.509);
    sweep(2,4,.51,.788,.788,.53,.645,.692,.558,.606,.606);
    skin.colors.push('#ffb749','#ff4b32','#ee1513','#ae0b16','#700f1b','#f99065');
    cross(0,0,-.565,-.179,.07,-.499,-.142,.18,-.457,-.111,.36,-.422,-.105,.54,-.437,-.117,.71,-.464,-.162,.9,-.548,-.226,1,-.619,-.314);
    cross(11,0,-.485,-.204,.11,-.419,-.179,.281,-.384,-.152,.49,-.379,-.167,.72,-.423,-.206,.91,-.492,-.286,1,-.586,-.366);
    cross(10,.057,-.429,-.279,.165,-.405,-.19,.281,-.384,-.158,.475,-.381,-.161,.65,-.415,-.179,.81,-.476,-.239,1,-.575,-.347);
    cross(9,.226,-.342,-.342,.36,-.378,-.255,.538,-.399,-.176,.73,-.431,-.233,.912,-.507,-.289,1,-.545,-.358);
    cross(12,.428,-.389,-.389,.601,-.418,-.394,.72,-.444,-.413,.836,-.47,-.434,.94,-.521,-.505,1,-.538,-.538);
    cross(7,.817,-.461,-.461,.901,-.502,-.466,1,-.562,-.428);
    cross(11,.011,-.393,-.393,.152,-.301,-.271,.28,-.262,-.225,.38,-.243,-.233,.482,-.225,-.225);
    cross(11,.804,-.34,-.34,.919,-.4,-.381,1,-.48,-.446);
  }
  function runningLegs(skin,sweep,cross){
    if(skin.i){
      sweep(2,4,-.367,.017,.017,-.281,.073,.21,-.202,.136,.339,-.101,.309,.581,.002,.491,.684,.122,.705,.705);
      sweep(3,4,-1.1,.426,.426,-.992,.025,.632,-.879,.14,.587,-.726,.163,.626,-.507,.057,.812,-.376,.069,.689,-.206,.14,.578,-.082,.457,.457);
      sweep(1,4,-.802,.913,.913,-.625,.828,.983,-.435,.723,.937,-.268,.712,.914,-.123,.626,.805,-.039,.591,.591);
      sweep(2,4,-1.049,.463,.463,-.934,.266,.534,-.877,.408,.634,-.768,.666,.666);
      sweep(4,4,-.73,.124,.124,-.489,.083,.162,-.298,.123,.193,-.16,.124,.124);
      sweep(4,4,-.053,.104,.104,.019,.055,.238,.101,.032,.17,.286,.024,.188,.348,.066,.066);
      sweep(1,4,-.29,.257,.257,-.193,.388,.427,-.142,.479,.655,-.056,.651,.781,.038,.774,.886,.093,.899,.899);
      sweep(6,4,-.19,.524,.524,-.091,.621,.717,-.017,.756,.871,.033,.866,.924,.076,.951,.951);
      sweep(1,4,-.089,.535,.535,.045,.576,.772,.142,.625,.793,.201,.747,.747);
      sweep(1,4,-.164,.588,.588,-.103,.595,.686,-.057,.623,.761,.045,.748,.91,.119,.861,.999,.217,.962,.962);
      sweep(6,4,-.111,.633,.633,-.053,.681,.749,.017,.737,.809,.048,.843,.999,.068,.968,.968);
      sweep(4,4,-.257,.273,.273,-.197,.209,.293,-.127,.182,.519,-.098,.637,.637);
    }else{
      sweep(6,4,-1.162,.289,.289,-.981,.053,.886,-.757,.054,.849,-.551,.108,.781,-.346,.213,.602,-.227,.546,.546);
      sweep(1,4,-.755,.856,.856,-.649,.641,.952,-.481,.374,.972,-.197,.621,.964,-.066,.817,.893,.167,.941,.941);
      sweep(3,4,-.418,.16,.16,-.291,.08,.314,-.184,.057,.594,-.01,.066,.761,.155,.051,.672,.274,.092,.587,.438,.181,.315,.569,.158,.158);
      sweep(1,4,-.215,.697,.697,-.049,.698,.884,.012,.652,.942,.097,.712,.949,.18,.782,.782);
      sweep(4,4,.103,.794,.794,.218,.776,.922,.301,.749,.955,.417,.908,.908);
      sweep(1,4,.201,.817,.817,.291,.489,.791,.368,.344,.702,.54,.242,.654,.734,.212,.212);
    }
  }
  function motifs(skin){
    const paths=[],{rows,a,arm}=skin;
    // A transverse stroke follows the circumference, so its two edges
    // can bow across several stations. Store the neighbouring rows for
    // each end of the stitch once, even on a deeply folded elbow.
    function cross(col,...v){
      let low=Infinity,high=-Infinity;
      const uv=[];
      for(let i=0;i<v.length;i+=3){
        const s=v[i],a=v[i+1],b=v[i+2];
        if((i&&s<=v[i-3])||a>b)throw Error('Crossed hem on '+skin.key);
        const j=clamp(rows.findLastIndex(row=>row.u<=a),0,rows.length-2);
        const h=clamp(rows.findLastIndex(row=>row.u<=b),0,rows.length-2);
        low=min(low,j);high=max(high,h);
        uv.push({j,h,s,t:clamp((a-rows[j].u)/(rows[j+1].u-rows[j].u)),
          v:clamp((b-rows[h].u)/(rows[h+1].u-rows[h].u))});
      }
      paths.push({col,side:6,uv,low,high});
    }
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
      if(side<4&&col<7&&a.fabric&&v[v.length-3]<a.fabric.end+.03)return;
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
    if(skin.runner){
      if(arm)runningArms(skin,sweep,cross);else runningLegs(skin,sweep,cross);
    }else if(skin.technician){
      sweep(4,0,-.55,.09,.09,-.46,.008,.274,-.27,.011,.197,-.143,.097,.097);
      sweep(4,0,-.196,.13,.13,-.126,.065,.201,.02,.018,.391,.174,.017,.427,.46,.076,.335,.65,.14,.192,.741,.164,.164);
      sweep(5,0,.026,.057,.057,.206,.003,.138,.311,.07,.155,.62,.124,.124);
      sweep(2,0,.115,.484,.484,.243,.415,.576,.351,.54,.572,.47,.603,.603);
      sweep(2,1,-.101,.086,.086,-.043,.015,.218,.001,.005,.375,.039,.316,.316);
      sweep(1,2,-.12,.093,.093,-.035,.152,.238,.024,.12,.19,.185,.167,.167);
    }else if(a.bare){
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
    }else if(arm){
      // A sealed sleeve stretches across the outer elbow and compresses
      // towards the inside. Keep the shoulder round and leave room for
      // the glove seal. There is no transverse seam over the upper arm.
      sweep(4,0,-1.181,.419,.419,-1.131,.128,.541,-1.046,.075,.395,-.959,.047,.271,-.813,.031,.168,-.739,.066,.103,-.683,.08,.08);
      sweep(5,0,-1.162,.166,.166,-1.082,.041,.197,-1.021,.013,.105,-.917,.063,.063);
      sweep(4,0,-.975,.47,.47,-.866,.229,.366,-.81,.248,.268,-.712,.092,.17,-.696,.079,.079);
      sweep(2,0,-.854,.927,.927,-.739,.752,.896,-.684,.661,.886,-.517,.794,.871,-.466,.809,.809);
      sweep(1,0,-.621,.264,.264,-.512,.073,.22,-.466,.028,.219,-.359,.071,.282,-.286,.303,.303);
      sweep(4,0,-.408,.805,.805,-.321,.626,.892,-.248,.625,.738,-.161,.672,.699,-.095,.606,.606);
      sweep(1,1,-.314,.062,.062,-.191,.02,.157,-.102,.031,.249,-.023,.01,.367,.064,.046,.162,.116,.095,.095);
      sweep(6,1,-.086,.081,.081,-.038,.017,.127,.005,.021,.235,.046,.276,.276);
      sweep(3,2,-.311,.313,.313,-.173,.049,.182,-.104,.023,.264,-.051,.174,.417,.027,.338,.338);
      sweep(2,0,.114,.733,.733,.178,.683,.924,.261,.741,.874,.314,.788,.788);
      sweep(4,0,.131,.176,.176,.206,.067,.219,.276,.12,.366,.331,.16,.263,.408,.12,.12);
      sweep(1,0,.368,.882,.882,.418,.659,.921,.492,.718,.87,.544,.813,.813);
      sweep(2,0,.679,.614,.614,.732,.644,.878,.813,.912,.912);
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
    if(skin.signal&&!arm&&!skin.i){
      sweep(4,4,-.967,.246,.246,-.902,.074,.424,-.797,.022,.315,-.66,.018,.126,-.563,.065,.411,-.507,.146,.146);
      sweep(5,4,-.95,.22,.22,-.86,.014,.189,-.716,.008,.079,-.573,.018,.043,-.402,.034,.034);
      sweep(6,4,-.796,.738,.738,-.51,.738,.829,-.427,.812,.878,-.243,.919,.919);
      sweep(4,4,-.434,.331,.331,-.343,.189,.403,-.141,.041,.311,.006,.014,.236,.08,.019,.084,.173,.033,.033);
      sweep(5,4,-.494,.052,.052,-.293,.007,.071,-.201,.014,.054,-.168,.017,.017);
      sweep(1,4,-.436,.401,.401,-.332,.435,.729,-.27,.593,.809,-.223,.635,.663,-.206,.634,.634);
      sweep(6,4,-.29,.446,.446,-.211,.5,.602,-.152,.651,.746,.019,.827,.827);
    }
    if(skin.medic&&!arm){
      if(!skin.i){
        // The left leg catches the sunset. This rim follows the thigh
        // down to the rolled trouser seam above the bandage.
        sweep(4,4,-.926,.26,.26,-.808,.053,.359,-.663,.032,.243,-.551,.063,.355,-.455,.038,.236,-.339,.125,.125);
        sweep(5,4,-.925,.182,.182,-.807,.029,.137,-.726,.012,.087,-.463,.012,.058,-.322,.043,.043);
        sweep(6,4,-.803,.568,.568,-.643,.711,.788,-.593,.76,.922,-.432,.838,.913,-.326,.91,.91);
        sweep(2,4,-.454,.194,.194,-.349,.118,.414,-.231,.095,.269,-.122,.141,.141);
        sweep(6,4,-.188,.388,.388,-.133,.551,.676,-.063,.727,.882,.029,.837,.88,.13,.888,.888);
        sweep(4,4,-.078,.119,.119,-.017,.024,.154,.067,.043,.195,.112,.081,.081);
        sweep(5,4,-.011,.086,.086,.064,.03,.137,.157,.045,.045);
      }else{
        sweep(6,4,-.583,.794,.794,-.406,.618,.903,-.169,.683,.901,-.091,.76,.787,-.027,.738,.738);
        sweep(2,4,-.368,.841,.841,-.242,.681,.918,-.153,.733,.782,-.129,.743,.743);
        sweep(4,4,-.417,.63,.63,-.322,.592,.71,-.277,.579,.68,-.184,.653,.653);
        sweep(4,4,-.23,.299,.299,-.179,.241,.419,-.046,.164,.424,.016,.271,.394,.033,.304,.304);
        sweep(6,4,.083,.891,.891,.213,.728,.836,.343,.417,.661,.389,.326,.326);
      }
    }
    if(a.fabric){
      // A sleeve, rolled edge and skin share the same rails. Including
      // each station around the cap keeps the fill inside the outline.
      const k=7,e=a.fabric.end;
      const cover=(col,from,to,l,h,side=4)=>{
        const v=[from,l,h];
        for(const row of rows)if(row.u>from+.003&&row.u<to-.003)v.push(row.u,l,h);
        sweep(col,side,...v,to,l,h);
      };
      cover(k+4,-1.1999,e+.011,0,1);
      cover(k+3,-1.187,e-.038,.02,.863,5);
      cover(k+2,-1.184,e-.129,.126,.683,5);
      sweep(k+1,5,-1.171,.33,.33,-1.142,.1,.591,-1.074,.042,.341,-.949,.019,.212,-.865,.122,.178,-.798,.068,.071);
      sweep(k,5,-1.164,.3,.3,-1.124,.077,.29,-1.077,.018,.116,-.993,.032,.066,-.94,.035,.035);
      sweep(k+3,4,-1.076,.745,.745,-.937,.652,.817,-.919,.621,.751,-.8,.544,.81,-.654,.74,.876,-.626,.836,.836);
      sweep(k+4,4,-.967,.86,.86,-.783,.644,.836,-.67,.536,.789,-.641,.62,.62);
      sweep(k+2,4,-.912,.313,.313,-.814,.304,.609,-.746,.29,.439,-.667,.254,.306,-.626,.387,.387);
      if(a.fabric.crease&&e>.1){
        sweep(k+3,1,-.28,.197,.197,-.124,.016,.344,-.025,.007,.467,.07,.159,.593,.121,.401,.401);
        sweep(k+4,1,-.075,.141,.141,-.027,.007,.332,.008,.077,.306,.073,.409,.409);
        sweep(k+1,0,.027,.668,.668,.108,.612,.979,.269,.712,.925,.303,.884,.884);
        sweep(k+3,0,.076,.073,.073,.154,.058,.227,.268,.147,.463,.304,.316,.316);
      }
      if(a.fabric.crease){
        sweep(k+3,4,-.452,.272,.272,-.382,.061,.274,-.293,.17,.398,-.211,.361,.361);
        sweep(k+3,4,-.464,.73,.73,-.356,.519,.948,-.213,.638,.776,-.166,.502,.502);
        sweep(k+4,4,-.341,.514,.514,-.24,.519,.673,-.116,.434,.434);
        // Fine compressed folds along the inside of a rolled lab coat.
        sweep(k+3,4,-.838,.857,.857,-.703,.684,.925,-.626,.508,.755,-.602,.363,.509,-.569,.153,.153);
        sweep(k+4,4,-.761,.821,.821,-.685,.718,.821,-.598,.441,.441);
        sweep(k+3,4,-.685,.914,.914,-.586,.731,.956,-.52,.804,.93,-.446,.611,.806,-.397,.308,.308);
        sweep(k+4,4,-.538,.953,.953,-.451,.842,.965,-.37,.573,.573);
        sweep(k+1,4,-.741,.345,.345,-.623,.101,.307,-.554,.094,.199,-.516,.134,.134);
      }
      if(a.fabric.plaid){
        // The red checks follow the same sleeve mesh through elbow flexion.
        for(const x of [.218,.613,.862])cover(k+3,-1.164,e-.17,x-.03,x+.045);
        for(const z of [-1.024,-.71,-.418]){
          sweep(k+3,4,z-.124,.008,.008,z-.082,.003,.84,z-.056,.031,1,z+.02,.444,.992);
          cover(k+1,z-.055,z-.031,.021,.699);
        }
      }
      if(a.fabric.stripe){
        skin.colors.push('#ffb224','#ffe984');
        cover(19,-1.156,e-.167,.13,.245);
        cover(20,-1.141,-.793,.135,.17);
      }
      if(a.fabric.roll){
        // The two lips of the rolled cloth cross the elbow. Both curves
        // travel along the same UV rails as the skin and compress inside
        // the fold. The dark lower edge casts a shadow on the forearm.
        const d=a.fabric.roll,s=e-.153;
        const lip=(color,...seq)=>{
          for(let t=0;t<seq.length;t+=3)seq[t]=s+seq[t]*d;
          sweep(k+6+color,4,...seq);
        };
        // Folds above the rolled edge catch a narrow strip of sunset.
        if(skin.i){
          sweep(k+3,4,-.92,.351,.351,-.812,.102,.281,-.709,.052,.147,-.555,.152,.294,-.361,.304,.304);
          sweep(k+4,4,-.863,.133,.133,-.766,.019,.098,-.692,.016,.106,-.516,.114,.114);
          sweep(k+3,4,-.548,.774,.774,-.499,.552,.798,-.429,.269,.582,-.265,.146,.234,-.201,.11,.11);
          sweep(k+1,4,-.473,.829,.829,-.419,.692,.871,-.327,.552,.752,-.297,.472,.472);
        }
        lip(-13,-.459,.59,.59,-.426,.338,.8,-.348,.167,.957,-.233,.043,1,-.101,0,1,.181,0,1,.264,.05,.97,.301,.104,.867);
        lip(4,-.381,.592,.592,-.344,.312,.828,-.276,.142,.935,-.17,.029,.979,-.086,0,1,.127,0,.982,.195,.09,.859);
        lip(2,-.375,.622,.622,-.329,.318,.826,-.235,.108,.941,-.15,.048,.972,-.102,.045,.953,-.047,.031,.742,.138,.059,.521,.169,.149,.191);
        lip(1,-.371,.574,.574,-.323,.307,.829,-.201,.074,.928,-.141,.053,.936,-.104,.097,.811,-.021,.17,.552,.033,.235,.355);
        lip(0,-.355,.519,.519,-.308,.284,.45,-.239,.159,.246,-.147,.072,.126,-.122,.079,.079);
        lip(3,-.264,.556,.556,-.209,.405,.451,-.128,.272,.272);
        lip(3,-.189,.797,.797,-.126,.758,.915,-.046,.947,.947);
        lip(5,-.106,.544,.544,-.051,.15,.391,.019,.027,.175,.096,.039,.127,.13,.084,.084);
        lip(2,-.117,.616,.616,-.083,.475,.781,-.012,.292,.886,.084,.139,.868,.155,.224,.526);
        lip(1,-.11,.598,.598,-.074,.391,.802,.018,.161,.902,.114,.046,.319,.188,.107,.194);
        lip(4,.031,.545,.545,.066,.358,.737,.133,.237,.914,.199,.171,.915,.232,.165,.894);
        // Two curved seams close on the underside of the sleeve.
        lip(4,-.131,.627,.627,-.104,.465,.529,-.041,.289,.355,.043,.115,.21,.122,.008,.072,.159,.008,.008);
        lip(2,-.103,.676,.676,-.067,.697,.793,-.011,.776,.934,.062,.971,.971);
        lip(1,-.114,.638,.638,-.065,.522,.793,-.01,.359,.876,.041,.271,.943,.1,.152,.991,.151,.078,.348,.224,.036,.185,.282,.097,.097);
        lip(3,.007,.651,.651,.018,.456,.794,.051,.365,.903,.102,.239,.971,.18,.144,.99,.253,.054,.181,.302,.113,.113);
        lip(-13,.095,.576,.576,.108,.435,.777,.154,.317,.887,.234,.197,.973,.278,.165,.869,.312,.202,.825);
        lip(-13,.151,.006,.006,.216,.013,.049,.289,.039,.159,.372,.088,.228,.413,.215,.215);
        lip(2,.019,.993,.993,.102,.878,.971,.192,.941,.992,.253,.945,.945);
        lip(-13,.143,.951,.998,.24,.895,.981,.313,.851,.968,.365,.828,.828);
        sweep(1,4,s+d*.207,.515,.515,s+d*.235,.373,.717,s+d*.278,.296,.804,s+d*.321,.222,.88,s+d*.4,.195,.879,s+d*.47,.362,.779,s+d*.538,.674,.674);
        sweep(2,4,s+d*.337,.424,.424,s+d*.389,.241,.619,s+d*.463,.155,.71,s+d*.595,.132,.408,s+d*.671,.241,.241);
        sweep(4,4,s+d*.454,.151,.151,s+d*.511,.114,.21,s+d*.598,.061,.341,s+d*.762,.052,.247,s+d*.85,.15,.15);
      }else if(a.fabric.rip){
        cover(0,e-.095,e+.029,0,1);
        for(let l=0;l<4;l++){
          const x=l*.248,d=e+[.103,.023,.121,.055][l];
          sweep(0,4,e-.054,x,x+.248,e+.007,x+.016,x+.225,d,x+.042,x+.042);
          sweep(k+(l===3?3:2),4,e-.148,x,x+.248,e-.076,x+.012,x+.195,d-.054,x+.041,x+.041);
        }
      }else{
        cover(0,e-.236,e+.025,0,1);
        cover(k+9,e-.179,e-.04,0,1);
        cover(k+8,e-.166,e-.062,.047,.721,5);
        sweep(k+7,5,e-.165,.088,.48,e-.132,.034,.337,e-.084,.183,.474,e-.071,.211,.211);
        sweep(k+6,5,e-.158,.053,.077,e-.148,.035,.158,e-.104,.076,.092);
      }
      sweep(2,1,e+.024,.15,.15,e+.081,.022,.743,e+.132,.321,.502,e+.151,.404,.404);
    }
    return paths;
  }
  function inlay(mesh,fold,turn){
    const {points:p,bands:o,marks}=mesh;
    // The hem, printed checks and torn edges stay sewn to the sleeve.
    // Paint the highlight on the side facing the sun as the shoulder turns.
    const light=clamp(mesh.firstSun,-1,1),fore=clamp(mesh.lastSun,-1,1);
    for(let i=0;i<marks.length;i++){
      const mark=marks[i],{design,xy}=mark,{side,uv}=design;
      if(side===6){
        mark.hide=false;
        for(let j=0;j<uv.length;j++){
          const cell=uv[j];
          for(let a=0;a<2;a++){
            const h=(a?cell.j:cell.h)*4,t=a?cell.t:cell.v,k=h*4;
            const x=mix(p[h],p[h+4],t),y=mix(p[h+1],p[h+5],t);
            const border=mix(o[k+2],o[k+18],t);
            const along=border+(1-2*border)*cell.s,m=4*j+2*a;
            xy[m]=x+along*(mix(p[h+2],p[h+6],t)-x);
            xy[m+1]=y+along*(mix(p[h+3],p[h+7],t)-y);
          }
        }
        continue;
      }
      const facing=side>=4?1:side===3?(mesh.bind.i?1:-1):side?(side===1?turn:-turn):mesh.bind.fur?-1:(uv[0].j<mesh.bind.hinge?mesh.firstSun:mesh.lastSun);
      const flip=facing<0;
      const span=side>=4?1:side===3?.92:side?fold:clamp(abs(facing)*1.6);
      mark.hide=span<.025;
      if(mark.hide)continue;
      for(let j=0;j<uv.length;j++){
        const {j:index,t,l,r}=uv[j],h=index*4,k=index*16;
        const x=mix(p[h],p[h+4],t),y=mix(p[h+1],p[h+5],t);
        const vx=mix(p[h+2],p[h+6],t)-x,vy=mix(p[h+3],p[h+7],t)-y;
        const a=mix(o[k+2],o[k+18],t);
        const mid=(r+l)*.5,delta=(r-l)*.5*span;
        const center=side===5?.5+(mid-.5)*mix(light,fore,mesh.bind.rows[index].w):mid;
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
    const sprint=!arm&&(f.rig.num===2||!!f.rig.legs[bind.i]?.depth);
    const projected=sprint||(f.rig.num===25||f.rig.num===15)&&upper==='upper0'||f.rig.num===4&&upper==='upper1';
    const topScale=sprint?hypot(hinge.x-first.x,hinge.y-first.y)/a.l:1;
    const end=projected?p[bind.end]:null;
    const projection=projected?hypot(end.x-hinge.x,end.y-hinge.y)/b.l:1;
    const nx0=cos(t0),ny0=sin(t0),nx1=cos(t1),ny1=sin(t1);
    const angle=delta(t1-t0),turn=angle<0?-1:1;
    const ca=max(.025,cos(angle*.5)),sa=abs(sin(angle*.5));
    const tangent=sa/ca;
    const reach=min(a.l*topScale,b.l*projection)*(bind.overlap||.71);
    const radius=a.fabric?.roll?rows[bind.hinge].width:radius0+line,fold=gate(abs(angle),.13,1.96);
    const back=radius*tangent*(1-.094*fold);
    const tuck=back<reach*.67?back:reach*.67+(reach*.33)*(1-1/(1+(back-reach*.67)/(reach*.33)));
    const socket=back>.001?tuck/tangent:radius;
    // Thick rolled sleeves can reach over the elbow. Align the inner
    // edge to the compression line early so its lip cannot fold inwards
    // over a neighbouring row. The outside keeps the full rolled profile.
    const contact=a.fabric?.end>-.08?gate(abs(angle),.18,.79):gate(abs(angle),.79,1.76);
    const open=ca/max(sa,.075);
    const proximal=min(1,a.l*topScale*open*.874/(a.a+line));
    const distal=min(1,(b.l*projection+min(0,bind.tip))*open*.874/(b.b+line));
    mesh.firstSun=nx0*.74+ny0*.91;mesh.lastSun=nx1*.74+ny1*.91;
    mesh.axis=t0+angle*.5;mesh.angle=angle;mesh.x=hinge.x;mesh.y=hinge.y;
    const contraction=bind.broad?a.m*(.044+.043*fold):0;
    // A broad forearm runs out of space at the crook sooner than a
    // sleeve. Its corrective silhouette must recede before that happens.
    // At full flexion the near deltoid rolls under the singlet. Slide
    // the outer contour along the humerus, keeping both joints fixed.
    const inset=bind.lifter&&bind.i?gate(-angle,1.63,2.38)*
      (1-gate(abs(delta(t0-(p.chest?.a??-.18970864)+1.0565)),.073,1.09)):0;
    const tuckAt=bind.taper;
    const compression=bind.deep?gate(abs(angle),.98,2.09):
      gate(abs(angle),tuckAt?tuckAt[0]:1.41,tuckAt?tuckAt[1]:2.14);
    const ease=.5*(1-contact)*(1-tuck/reach);
    const topRadius=(a.a+line)*proximal,endRadius=(b.b+line)*distal;
    for(let i=0;i<rows.length;i++){
      const row=rows[i],{u,w,cap}=row,j=i*4;
      const z=u<0?(cap?row.z+a.l*(1-topScale):row.z*topScale):row.z*projection;
      const width=row.width+fold*row.swell+contraction*row.muscle;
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
      if(bind.fur&&arm||bind.contour){
        const spanX=rx-lx,spanY=ry-ly;
        const power=(bind.deep?compression:1-row.ease*compression)/max(1,hypot(spanX,spanY));
        const l=row.left*power,r=row.right*power;
        points[j]=lx+l*spanX;points[j+1]=ly+l*spanY;
        points[j+2]=rx+r*spanX;points[j+3]=ry+r*spanY;
      }else{
        points[j]=lx;points[j+1]=ly;points[j+2]=rx;points[j+3]=ry;
      }
      if(inset&&u<0){
        // Compress in the shoulder's local frame. Both rails use the
        // same monotone map, including the rounded end of the muscle.
        for(let q=j;q<=j+2;q+=2){
          const z=(points[q]-first.x)*ny0-(points[q+1]-first.y)*nx0;
          const side=(points[q]-first.x)*nx0+(points[q+1]-first.y)*ny0;
          const along=inset*(.42-.0346*side)*max(0,z+6.56);
          points[q]-=ny0*along;points[q+1]+=nx0*along;
        }
      }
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
    if(f.hidden[lower])for(const a of mesh.marks)if((a.design.high??a.design.uv.at(-1).j)>=bind.hinge)a.hide=true;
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
        design:a.design,xy:shift(a.xy),hide:a.hide||(a.design.low??a.design.uv[0].j)<first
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
  function paintLimb(c,mesh,simple=false,impact=false,img=null){
    const {colors,material}=mesh.bind;
    if(material&&img&&!simple){
      layer(c,mesh,0);c.fillStyle=colors[0];c.fill();
      layer(c,mesh,1);c.fillStyle=colors[2];c.fill();
      c.save();c.clip();global.DayZMotion.paintMaterial(c,img,mesh);c.restore();
      c.beginPath();return;
    }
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
