// Silhouette, folds, uniform trim and armour are authored in the local
// frame of each limb. All lengths are percentages of standing height.
(function(global){
  'use strict';
  const M=global.DayZMotion;
  const {min,max,sin,cos,abs,PI}=Math;
  const {limb,band,turnedCuff,oval,poly,path,tile,edge,schemes,ink,blend,punch}=M.tailorKit;
  const swatch=s=>s.split(' ').map(v=>'#'+v);
  const P={
    ash:swatch('fff2a1 e4c176 b89d65 846549 5c4439 332431'),
    olive:swatch('fff39e e1c575 b79d60 896445 604136 3d2630'),
    sick:swatch('ffe488 d5bc72 ab945c 785d43 503934 34212d'),
    sand:swatch('fff5be f5d98d ddac67 ad7248 754339 482934'),
    amber:swatch('ffef94 f6b969 e29146 a45737 713629 48232a'),
    rust:swatch('ffdc65 ff9449 d15931 a03622 752029 44182b'),
    shirt:swatch('ffd160 6983ca 304c91 24336d 1b2451 141834'),
    navy:swatch('ffba55 666999 3b4178 252954 1c1c40 15142e'),
    denim:swatch('ffba54 586798 333d73 282d5b 1c1d40 15132c'),
    ocean:swatch('dd8d47 46558d 293260 1b2045 171636 100e26'),
    pant:swatch('ffbc5f 685982 3b355e 2d2448 241a38 14112a'),
    plum:swatch('ae6156 4f4063 31274a 261b39 1d122d 120c22'),
    cuff:swatch('fff28f bfb4c4 948394 716072 4d3d58 27182f'),
    steel:swatch('ffe68c bbb4d3 8885ac 5d5881 3e3558 281d39'),
    brown:swatch('ffc365 8f6255 603d38 472c30 331a25 241221'),
    wine:swatch('ffb84c 8c4042 5d272f 471c2a 301625 200e1c'),
    khaki:swatch('ffbc5a 785457 50393d 38262f 2b1928 1a0e20'),
    umber:swatch('cf8252 5f3b3b 39252b 301c26 271421 170d1b'),
    scarlet:swatch('ffbb49 ff7647 d53428 9c191e 660f21 420e22'),
    cream:swatch('fff6ae fff1c0 f2c495 c59175 925b58 5c353e'),
    tape:swatch('fff4a8 f6d691 e8b583 c78861 884b44 482432'),
    gold:swatch('fff991 ffd853 ffa51b da5811 943013 501420'),
    yellow:swatch('ffff93 ffd835 ffae18 d66413 983118 4b1620')
  };
  const patterns=[],tweaks=[];
  function suit(n,shape,design){patterns[n]=design;tweaks[n]=shape;}
  function fitClothes(n,b,parts,hulls,scale,length){
    const t=tweaks[n];if(!t)return;
    const {head=1,body=1,arm=1,leg=1,sole=1,foot=1,wrist=1}=t;
    const size=(id,x,y=x)=>{if(parts[id])scale(id,id,x,y);};
    const link=(id,x,y=x)=>{
      if(!b[id])return;
      const o=b[id];o.x*=x;o.y*=y;
      o.len=Math.hypot(o.x,o.y);o.dir=M.angle(o.x,o.y);
    };
    if(head!==1){
      size('head',head);
      for(const id in b)if(b[id].parent==='head'){
        size(id,head);link(id,head);
      }
    }
    if(body!==1){
      size('chest',body,1);size('hips',body,1);
      for(const id in b)if(b[id].parent==='chest'&&id!=='head')link(id,body,1);
      if(b.pocket?.parent==='root')link('pocket',body,1);
    }
    for(const i of [1,0]){
      const x='shoe'+i;
      if(foot!==1||sole!==1)scale(x,t.boot?'shoe0':x,foot,sole);
      if(wrist!==1){
        size('hand'+i,wrist);
        hulls['grip'+i]=hulls['grip'+i].map(v=>v*wrist);
      }
      length('fore'+i,arm[0]||arm);length('hand'+i,arm[1]||arm);
      length('calf'+i,leg[0]||leg);length(x,leg[1]||leg);
      if(t.hip)link('thigh'+i,t.hip,1);
    }
    if(t.neck){
      b.head.x+=t.neck[0];b.head.y+=t.neck[1];link('head',1);
    }
    if(t.alter)t.alter({n,b,parts,hulls,scale,length,link,size});
  }
  function tailor(r){r.height+=(tweaks[r.num]?.rise||0);patterns[r.num]?.(r);}
  function tailorOrder(r,row){
    // Put the far palm over the end of its own forearm. Keep grips above
    // the weapon, and keep the near hand in front of the face on a reach.
    function move(id,to,after){
      if(!row.includes(id)||!row.includes(to)||id===to)return;
      row.splice(row.indexOf(id),1);
      row.splice(row.indexOf(to)+(after?1:0),0,id);
    }
    if(r.num!==7){
      const target=['trim_upper0','mark_fore0','mark_upper0','upper0'].find(id=>row.includes(id));
      if(target&&row.includes('hand0')&&row.indexOf('hand0')<row.indexOf('upper0'))move('hand0',target,true);
      for(const i of [0,1]){
        const id='pad'+i;
        if(row.includes(id)&&row.indexOf(id)<row.indexOf('thigh'+i))move(id,'shoe'+i,true);
      }
    }
    if(r.num===2){
      for(const id of ['i_hand1','upper1','mark_upper1'])move(id,'hand1',false);
    }
    if(r.num===4)move('hand1','head',false);
    if(r.num===5){
      move('upper1','chest',false);move('trim_upper1','chest',false);move('mark_fore1','hand1',false);
    }
    if(r.num===10){
      // A wrist which holds a headset or bucket passes in front of it.
      // Keep the outside ink behind the arm but over the head.
      for(const id of ['i_hand1','mark_upper1','upper1','trim_upper1','mark_fore1'])move(id,'hand1',false);
    }
    if(r.num===11){
      row.splice(row.indexOf('jaw')+1,0,'visor');
      if(row.includes('shield')){
        move('under0','visor',true);
        move('shield','under0',true);
        move('knuckle0','shield',true);
      }
    }
    if(r.num===12){
      for(const i of [0,1])row.splice(row.indexOf('thigh'+i),0,'tongue'+i);
      // Thread the edge-on links through the four broad loops.
      const strand=r.skin.strand;
      row.splice(row.indexOf('chain'),1,...[0,2,4,6,8,1,3,5,7].map(i=>strand[i].id));
      for(const id of ['upper0','mark_fore0','hand0'])move(id,'head',false);
      for(const id of ['upper1','mark_fore1'])move(id,'hand1',false);
    }
    tweaks[r.num]?.order?.(row,move);
  }
  // A sweatshirt is gathered at the waist even on the deep forward
  // crouch. Leave room inside the hem for both legs and the waistband.
  function carrier(r){
    // Steel backing attaches the air cylinder to the straps on the
    // turnout coat even when the axe is lifted past the brim.
    tile(r,'carriage','tank',0,-14,-1.8,13.13,16.91,c=>{
      path(c,'M-12 -1 L10.8 -.8 L11.38 12.02 L2.1 15.92 L-10.72 13.45Z',P.carbon[4],1.2);
      path(c,'M-10.19 10.77 L-9.61 .19 L9.22 1.28 L7.39 9.11 L2.66 9.69 L2.71 10.26Z',P.steel[3]);
      for(const x of [-7.72,5.28]){
        path(c,'M'+[x-1.42,5.21,x+1.79,4.35,x+1.65,11.29,x-1.45,12.31].join(' ')+'Z',P.steel[2],.54);
        oval(c,x,9.37,.78,.85,P.steel[0],.44);
      }
    });
    r.edge.carriage=edge(0,[[0,6.42,12.07,8.23]]);
  }
  function drawBadge(c,name,x,y,r){
    c.save();c.translate(x,y);c.scale(r/10,r/10);
    if(name==='bolt'){
      oval(c,0,0,10,10,'#22315e',1.8);
      oval(c,0,0,9.3,9.4,'#405ca9');
      path(c,'M-1 -8 L6 -8 L1 -1 L6 -1 L-5 9 L-1 2 L-6 2Z','#ffbf1c',.97,'#432329');
      path(c,'M-1 -8 L4 -8 L-1 -5 L-4 0Z','#fff789');
    }else if(name==='star'){
      path(c,'M0 -10 L3 -4 L10 -3 L5 2 L6 9 L0 6 L-6 9 L-5 2 L-10 -3 L-3 -4Z','#dfb868',1.9);
      path(c,'M0 -8 L2 0 L-5 5 L-4 2 L-8 -3 L-2 -3Z','#fff093');
      path(c,'M1 1 L8 -3 L4 1 L5 7 L0 5Z','#a86746');
    }else if(name==='medic'){
      oval(c,0,0,10,10,'#fff1c4',1.3,'#801121');
      path(c,'M-2.7 -7 H2.7 V-2.7 H7 V2.7 H2.7 V7 H-2.7 V2.7 H-7 V-2.7 H-2.7Z','#e12c20');
    }
    c.restore();
  }
  // A sewn sleeve stops above the elbow. Torn hem points fall along
  // the arm instead of staying upright when the actor raises a hand.
  function sleeve(c,r,len,p,badge='',rip=false,stripe=false){
    c.save();c.scale(r/100,len/100);
    const [rim,light,base,dark,shade,deep]=p;
    const d='M-101 70 Q-107 10 -87 -25 C-51 -84 43 -83 83 -38 Q106 -10 103 63 '+
      (rip?'L110 94 L73 72 L53 106 L30 88 L11 96 L-2 77 L-49 111 L-63 81 L-85 91 L-99 108Z':'Q101 86 91 91 Q11 73 -91 102 Q-106 105 -101 70Z');
    const shape=path(c,d,blend(c,-96,-35,87,68,[[0,light],[.33,base],[.64,base],[1,shade]]),11.7);
    c.clip(shape);
    path(c,'M53 -53 Q74 -15 53 24 L66 13 L25 57 L73 40 L37 86 L120 92 L129 -9Z',dark);
    path(c,'M-103 61 L-81 23 L-82 49 L-63 30 Q-80 -22 14 -62 Q-25 -78 -84 -17Z',light);
    path(c,'M-101 30 Q-78 -85 40 -62 Q-2 -58 -17 -42 L-16 -47 Q-69 -20 -99 38Z',rim);
    path(c,'M-112 91 L-14 68 L-31 81 L42 58 L31 69 L82 64 L56 75 L109 83 L117 133 L-120 128Z',shade);
    path(c,'M-88 85 Q-45 63 -6 61 Q-27 56 -55 62 L-42 51 L-74 62Z',dark);
    if(stripe){
      path(c,'M-79 -68 Q-101 -9 -86 104 L-55 105 Q-65 28 -40 -86Z','#f3a322',5.5,deep);
      path(c,'M-68 -59 L-58 -57 L-78 -5 L-80 32 L-90 21Z','#ffec7c');
    }
    c.restore();
    if(badge)drawBadge(c,badge,0,len*.055,.52*r);
  }
  function stitch(c,x,y,k,col='#e9cd9b'){
    c.save();c.translate(x,y);c.scale(k,k);
    path(c,'M-2 0 Q-.6 -.36 2 .17',null,.41,ink);
    for(const x of [-1.6,-.65,.3,1.3])poly(c,col,x-.26,-.59,x+.11,-.62,x+.46,.49,x+.23,.53);
    c.restore();
  }
  function hole(c,x,y,r,skin=P.sick){
    c.save();c.translate(x,y);c.scale(r/100,r/100);
    path(c,'M-94 -37 L-28 -29 L-21 -87 L33 -57 L69 -73 L66 -23 L97 8 L61 33 L75 66 L28 56 L0 92 L-29 54 L-68 58 L-55 27 L-102 -6 L-63 -16Z',skin[2],13);
    path(c,'M-84 -4 L-40 -17 L-45 0 L-19 -34 L-15 -69 L8 -28 L-30 30Z',skin[1]);
    path(c,'M-17 42 L61 -21 L47 24 L20 21 L2 65Z',skin[3]);
    path(c,'M-91 45 L-67 42 L-83 70Z M23 -96 L40 -108 L42 -82Z','#e9c483');
    c.restore();
  }
  function wrap(c,y,r,h,rows,p=P.tape){
    const [rim,light,base,dark,shade,deep]=p;
    c.save();c.translate(0,y);c.scale(r/100,h/100);
    const d='M-96 -43 Q-6 -62 93 -41 Q107 -33 97 -26 Q108 -16 97 -10 Q106 -2 96 10 Q102 17 95 26 L88 45 Q8 38 -83 54 Q-94 48 -91 28 L-99 8 L-98 -9 L-105 -27Z';
    const pth=path(c,d,blend(c,-92,0,94,0,[[0,light],[.39,base],[.76,base],[1,dark]]),9.2);
    c.clip(pth);
    path(c,'M56 -70 L122 -70 V70 H13 L46 33 L27 30 L50 22 L36 14 L66 -7 L36 -4 L67 -25 L53 -31Z',dark);
    path(c,'M-90 -64 L-38 -61 L-77 -18 L-54 -23 L-71 8 L-52 3 L-74 48 L-99 66Z',light);
    for(let i=0;i<rows;i++){
      const v=-47+(i+1)*94/rows;
      c.save();c.translate(0,v);if(i%3===0)c.scale(-1,1);
      path(c,'M-106 -4 Q-36 -14 101 4 L103 11 Q23 0 -24 0Z',dark+'a6');
      path(c,'M-106 -4 Q-23 -13 104 6',null,4.35,deep);
      if((i&1)===1)path(c,'M-72 -12 L-38 -17 L-53 -11 L12 -10Z',rim);
      c.restore();
    }
    c.restore();
  }
  function curvedHem(c,y,r,h,colors){
    const [rim,light,base,dark,shade,deep]=colors;
    c.save();c.translate(0,y);c.scale(r/100,h/100);
    const d='M-105 24 C-105 -5 -104 -41 -84 -48 Q-34 -73 31 -58 Q108 -49 106 -7 L103 35 Q102 61 85 61 Q64 48 36 42 Q-38 30 -85 53 Q-104 60 -105 24Z';
    const curve=path(c,d,blend(c,-97,8,90,-19,[[0,light],[.31,base],[.77,dark],[1,shade]]),11.1);
    c.clip(curve);
    path(c,'M-24 -57 Q34 -52 63 -38 Q95 -24 104 -9 L102 34 L80 23 Q75 -30 -24 -57Z',base);
    path(c,'M-96 25 L-98 -12 L-91 -32 Q-76 -53 -21 -52 L-50 -40 L-62 -15 L-70 -8 L-63 7 L-29 12 L-38 19Z',light);
    path(c,'M-96 34 Q-105 -38 -62 -45 Q-89 -24 -75 25Z',rim);
    path(c,'M-108 30 Q3 2 70 35 Q-35 15 -106 65Z',shade);
    path(c,'M-99 54 Q-8 12 95 52 L112 70 L-103 61Z',deep);
    path(c,'M-65 -43 Q-7 -74 72 -43 L43 -46 L32 -41 L-17 -51Z',light+'aa');
    path(c,'M-41 -26 L-37 -29 L-35 -22 L-40 -20Z',rim+'6e');
    c.restore();
  }
  function roll(c,y,r,h,p,w=.65){
    turnedCuff(c,y,r,h,p,w);
  }
  function cuff(o,r,h,p,y=.95,fn=roll){
    o.extra=max(o.extra||0,r*1.12);o.extraBottom=max(o.extraBottom||0,h*.66);
    o.trim=o.l*(y-1)+h*.19;
    o.extents=(o.extents||[]).concat([[0,o.l*y,r+.48,h*.56]]);
    o.trim=o.l*(y-1)+.14;
    o.cuff={r,h,p,y,paint:fn};
  }
  function shift(o,r,s=1){
    o.extra=max(o.extra||0,r*1.19);o.extraTop=max(o.extraTop||0,r*s);
    o.extents=(o.extents||[]).concat([[0,0,r+.52,r*s]]);
  }
  function limbs(r,arm,fn){
    for(const i of [0,1]){
      const profile=fn(i);if(profile)limb(r,i,arm,profile);
    }
  }
  function uniform(r,arm,leg){limbs(r,true,arm);limbs(r,false,leg);}
  function plainLeg(i,width,paint,ankle,h,shade=paint,decorate){
    return {width,paint,line:.83,decoration(a,b){
      if(ankle)cuff(b,ankle,h,shade,.93);
      if(decorate)decorate(a,b);
    }};
  }
  // A reaching hand and a closing grasp share the wrist and metacarpals.
  // Bake successive curls once into the same atlas. A frame selects a
  // silhouette, so fingers do not add bones or WebGL draw calls.
  function fingers(c,p,t,mirror,spread){
    const [rim,light,base,dark,shade,deep]=p;
    const points=(...xyz)=>xyz.join(' ');
    const reach=1-t,stretch=.66+.34*reach;
    const u=-4.5-2.7*reach-.32*spread*reach;
    c.save();if(mirror)c.scale(-1,1);
    // The wrist stays open along the top edge where it joins the arm.
    const palm='M-2.92 -.38 Q-3.14 1.52 -4.67 3.27 Q-6.24 4.79 -6.14 7.24 L-4.18 9.41 L.2 9.83 L3.7 8.6 L4.87 5.72 Q4.67 3.71 3.41 2.26 Q2.91 1.38 2.97 -.58';
    path(c,palm,blend(c,-3,1,2,9,[[0,light],[.59,base],[.8,dark],[1,shade]]),1.41,ink);
    function finger(n){
      const offset=n*(2.08+spread*reach);
      const x=u+offset+t*n*.18,y=7.12+.11*n;
      const end=y+(8.41-(n===0?.73:n===2?1.39:0))*stretch;
      const r=1.56-.076*n;
      const dx=1.76+1.79*t+(n===2?.37:0)-(2-n)*spread*reach;
      const target=x+dx, tip=end-t*1.15;
      const curve='M'+points(x+.85,y-2.42)+' Q'+points(x-r-.17,y-.04,x-r-.21,y+1.62)+
        ' Q'+points(x-r-.33,end-.27,target-.82,tip+.38)+
        ' C'+points(target+.75,tip+.91,target+1.74,tip-.8,target+.62,tip-1.8)+
        ' Q'+points(x+1.49,y+2.18,x+1.91,y+.36)+' L'+points(x+3.46,y-.73)+'Z';
      const shape=path(c,curve,n===0?base:dark,n===0?1.37:1.04,ink);
      c.save();c.clip(shape);
      c.translate(x,y);
      const v=tip-y;
      path(c,'M-2 0 Q1 3 2 1 L7 1 L7 10 L2 10 Q'+points(dx+.92,v-2.48,dx-.47,v-2.2)+' Q-1.9 6 -1.1 .63Z',n===0?dark:shade);
      path(c,'M-1.47 .21 Q-2.74 4 '+points(dx-1.04,v-.7)+' L'+points(dx-.35,v-.66)+' Q-.69 3.58 .73 .52Z',n===0?light:base);
      path(c,'M-1.61 2.46 Q-1.72 4.23 -.35 4.95 L.18 4.19 L-.86 3.21 L-.14 2.18Z',n===0?rim:light);
      path(c,'M-1.38 3.69 Q.41 3.08 1.41 2.57 L.42 3.87Z',shade);
      path(c,'M'+points(dx-.92,v-.89)+' Q'+points(dx-.2,v-1.67,dx+.5,v-.89)+' L'+points(dx+.05,v-.2)+'Z',deep);
      c.restore();
    }
    finger(2);finger(1);finger(0);
    const baseLine='M-3.38 .79 Q-4.33 2.37 '+points(u-.41,5.51)+' Q'+points(u-1.17,6.17,u-1.36,6.99)+
      ' L'+points(u+.94,7.88)+' L'+points(u+2,7.07,u+3.4,8.05,u+4.41,7.68,1.1,8.31,2.38,6.69,4.57,5.85,3.98,3.36,2.26,1.32,-1.34,.42)+'Z';
    path(c,baseLine,base);
    path(c,'M-2.6 .02 Q-2.94 1.78 '+points(u+.13,5.65)+' L'+points(u-.87,7.48,u+.21,7.08,u+1.87,5.93)+' L-2.44 3 L-.71 2.69 L-1.91 2.47 L-.5 -.32Z',light);
    path(c,'M-3.32 .42 Q-3.84 1.39 '+points(u-.42,5.45)+' L'+points(u-1.37,7.24,u+.19,5.76)+' Q-3.87 3.07 -3.32 .42Z',rim);
    path(c,'M'+points(u+1.22,7.53,u+2.58,5.15,u+2.38,6.34,u+4.38,5.95,u+3.14,6.86,u+3.11,8.25)+' L1.77 9.08 L2.07 6.43 L-.61 5.32 L-.4 6.73 L-2.18 6.12 L-1.94 5Z',dark);
    const x=6.72-1.96*t+spread*reach,tip=11.94-.7*t;
    const thumb='M2.81 1.28 Q'+points(x-.36,3.06,x+.61,5.8)+
      ' C'+points(x+1.29,8.27,x-.14,tip+.11,x-2.14,tip)+
      ' Q'+points(x-4.11,tip-.23,x-3.14,tip-2.23)+
      ' Q'+points(x-2.42,tip-3.91,x-3.19,7.57)+' L1.21 7.67';
    path(c,thumb,base,1.35);
    path(c,'M2.84 2.51 Q'+points(x+.21,4.17,x+.12,6.76)+' L'+points(x-1.39,5.88,x-1,7.27,x-2.46,6.61)+'Z',light);
    path(c,'M'+points(x+.21,6.34)+' Q'+points(x+.28,tip-1.26,x-2.24,tip-.56)+
      ' L'+points(x-2.83,tip-1.37,x-1.61,8.36,x-1.3,9.12)+'Z',dark);
    path(c,'M'+points(x-2.71,tip-.79,x-2.12,tip-1.43,x-1.03,tip-1.41,x-1.5,tip-.72)+'Z',shade);
    path(c,'M-.21 3.21 L.13 4.28 L-.69 4.91 L-1.11 4.17Z',dark);
    c.restore();
  }
  function grasp(r,i,paint,k=1,spread=.32,flip=!!i){
    const key='hand'+i,angle=r.arms[i].gripA;
    const count=5;
    const ids=[];
    for(let j=0;j<count;j++){
      const id=j===1?key:key+'_'+j,t=j/(count-1);
      const x0=-(10.62+spread*1.15)*k,x1=-x0,top=-1.96*k,end=(17.56-3.59*t)*k;
      tile(r,id,key,angle,x0,top,x1,end,c=>{
        c.save();c.scale(k,k);fingers(c,paint,t,flip,spread);c.restore();
      },6.4);
      const d=(flip?-1:1)*k;
      r.edge[id]=edge(angle,[[0,0,3.2*k],[-.18*d,5*k,7.63*k,4*k],[5.3*d,8.2*k,2.43*k,4.2*k],
        [(-5.09+3*t)*d,(12.54-2.93*t)*k,4.22*k,(4.32-.8*t)*k]]);
      ids.push(id);
    }
    (r.skin.grasps||(r.skin.grasps={}))[key]=ids;
  }
  // Three-quarter view of a reaching hand. The two far fingers remain
  // behind the palm. The index and thumb have different curl radii so
  // their silhouettes are still open at ordinary phone resolution.
  function reaching(r,p,k=1,angle=46){
    const key='hand0',dir=r.arms[0].gripA-angle*M.D,ids=[];
    const [rim,light,base,dark,shade,deep]=p;
    const points=(...xyz)=>xyz.join(' ');
    for(let j=0;j<5;j++){
      const id=j===1?key:key+'_'+j,t=j*.25;
      const x=-14.54+3.46*t,y=1.69-2*t;
      tile(r,id,key,dir,-19.67*k,-6.12*k,2.38*k,12.24*k,c=>{
        c.scale(k,k);
        // Long, darker fingers recede behind the lit index finger.
        for(let i=0;i<2;i++){
          const dx=x+2.25+i*2.88,dy=y+1.36+i*.51;
          c.save();c.translate(dx,dy);c.rotate(-.43*t-.31*i);
          const d='M-1.42 -1.72 C-2.23 .56 -2.37 5.67 -.19 6.29 Q1.29 6.86 1.74 5.29 L1.12 2.91 L2.1 .03 L1.76 -1.88Z';
          path(c,d,shade,1.22);
          path(c,'M-1.42 .78 L-.25 .13 L-.61 3.38 L.61 5.18 L-.41 5.78 L-1.56 4.12Z',dark);
          path(c,'M-.91 3.51 L.09 4.46 L-.52 4.71Z',base);
          c.restore();
        }
        const outline='M1.04 -2.52 Q-3.1 -4.46 -6.31 -3.72 L'+points(x+4.4,-3.04)+
          ' Q'+points(x+2.18,-2.61,x+.3,-.39)+
          ' C'+points(x-1.72,.44,x-2.78,2.13,x-2.19,3.98)+
          ' Q'+points(x-.98,5.38,x+.11,3.96,x+.94,2.22,x+1.92,1.98)+
          ' Q'+points(x+.96,4.87,x+2.19,5.41,x+4.1,5.84,x+4.49,3.03)+
          ' Q-8.51 .41 -5.99 1.31 L-3.99 3.04 Q-1.06 3.76 .94 2.69';
        path(c,outline,base,1.54);
        path(c,'M.56 -2.21 Q-2.93 -3.63 -5.51 -3.19 L'+points(x+3.91,-2.32,x+1.71,-.56,x-.98,.86,x-1.71,2.65,x-.81,3.58,x+.32,1.83,x+1.82,.74)+
          ' L'+points(x+2.04,3.91,x+2.69,4.75,x+3.11,4.12,x+3.26,.85,x+7.86,-1.62)+' L-3.6 -2.24 L-4.86 -1.22 L-1.82 -2.14Z',light);
        path(c,'M'+points(x-1.45,2.33)+' Q'+points(x-1.21,.33,x+1.37,-.35,x+4.42,-3.47,x+8.23,-2.77)+' L'+points(x+4.68,-1.69,x+2.2,-.25,x+1.66,1.05,x+.72,.72)+'Z',rim);
        path(c,'M'+points(x+3.17,4.53,x+3.52,2.15,x+5.23,.35,x+6.32,.81,x+7.42,-.33)+' L-5.8 -.22 L-1.26 1.11 L.31 .48 L.34 2.14 L-3.67 2.28 L-6.46 1.36 L-8.76 1.65 L'+points(x+4.2,3.83)+'Z',dark);
        path(c,'M'+points(x+2.49,4.62,x+2.69,3.04,x+3.44,2.87,x+3.45,4.08)+'Z',shade);
        path(c,'M'+points(x+.94,.44,x+2.29,-.16,x+1.4,1.18)+'Z',shade);
        // The thumb closes across the fingers, keeping a visible arch.
        const tx=-3.48-1.86*t,ty=6.14-2*t;
        const thumb='M-1.44 .12 Q'+points(tx+3.41,ty-.64,tx+.39,ty+.93)+
          ' L'+points(tx-1.63,ty+2.08)+' Q'+points(tx-3.51,ty+2.29,tx-3.26,ty+.19)+
          ' Q'+points(tx-3.07,ty-1.08,tx-1.74,ty-1.66)+' L-6.36 .92 L-7.59 .01';
        path(c,thumb,base,1.38);
        path(c,'M-1.64 .53 Q'+points(tx+1.18,ty-1.32,tx-.05,ty-.45)+' L'+points(tx-1.97,ty+.26,tx-.47,ty-1.94)+' L-4.84 1.36 L-4.41 2.72 L-3.81 1.71 L-3.63 3.33Z',dark);
        path(c,'M'+points(tx+1.09,ty-.96)+' Q'+points(tx+.89,ty+.24,tx-1.44,ty+1.33)+' L'+points(tx-2.2,ty+.62)+'Z',shade);
        path(c,'M'+points(tx-2.69,ty+.62,tx-1.86,ty-.73,tx-.65,ty-.97,tx-1.46,ty-.21)+'Z',light);
        path(c,'M-7.37 -.63 L-6.62 -1.67 L-5.8 -1.21 L-6.43 -.89Z',dark);
      },8.73);
      r.edge[id]=edge(dir,[[0,0,3.35*k],[-6*k,-.37*k,5.36*k,3.99*k],[(x+.35)*k,1.21*k,3.22*k,3.75*k],
        [(x+3.91)*k,(5.81-t)*k,4.12*k,4.28*k],[(-4.42-1.76*t)*k,(5.19-t)*k,3.64*k,3.76*k]]);
      ids.push(id);
    }
    (r.skin.grasps||(r.skin.grasps={}))[key]=ids;
  }
  // Back of the hand. Paint the four fingers from pinkie to index. Their
  // bases sink into a single palm, but the fingertips keep separate arcs.
  // Three different views of a bent hand. Author the metacarpal,
  // knuckle, middle joint and tip in the wrist frame. Shade a continuous
  // silhouette through those points and bake the grip into the atlas.
  // The thumb opposes the fingers instead of following their arc.
  function scoopHand(r,i,skin){
    const id='hand'+i,angle=r.arms[i].gripA-(skin?78:i?57:82)*M.D;
    const ids=(r.skin.grasps||(r.skin.grasps={}))[id]=[];
    const p=r.num===19?P.glove:r.num===10?P.blue:skin?P.olive:swatch('ffbf55 626592 373561 272441 1d1636 100c22');
    const [rim,light,base,dark,shade,deep]=p;
    const open=skin?[
      [-5,1,-9.6,2,-11.4,5,-10.77,7.48,1.49],
      [-5,0,-12.1,.24,-14.44,2.9,-14.61,6.48,1.5],
      [-4.6,-.6,-11.9,-1.23,-15.81,-.65,-17.18,2.61,1.84],
      [-4,-2.36,-9.42,-7.12,-13,-7.27,-15.51,-6.9,1.67],
      [-1,.14,-2.78,2.8,-2.28,6.32,-3.93,8.3,1.96]
    ]:i?[
      [-4,1,-6,3,-6.23,6.42,-5.51,8.5,1.38],
      [-5,.2,-8.32,3.25,-10,6.34,-10.07,9.43,1.52],
      [-5,-.88,-11.35,.61,-14.43,3.88,-15.81,7.15,1.76],
      [-4,-2,-11.02,-3,-15.65,-1.61,-18.52,.93,1.57],
      [-2.7,-1.03,-4.06,2.09,-2.42,5.1,-3.5,6.13,1.61]
    ]:[
      [-5,.25,-8.34,2.25,-10,5.64,-9.94,8.91,1.49],
      [-4.46,-.43,-11.52,1.37,-15.71,3.98,-17.98,6.52,1.52],
      [-4.59,-1.82,-10.92,-3.04,-15.86,-2.16,-18.54,-1.01,1.53],
      [-3.15,-1.64,-7.13,-6.86,-9.6,-7.86,-12.72,-6.32,1.52],
      [-.62,.39,-2.38,1.2,-3.22,3.07,-5.2,3.58,2.09]
    ];
    const closed=[
      [-4,.6,-6.63,3.82,-6.68,6.1,-5.14,6,1.53],
      [-4.18,-.18,-9.67,1.85,-10.02,5.67,-8.4,6.37,1.67],
      [-4.8,-1.28,-11.43,-.46,-12.02,2.83,-11.33,4.76,1.74],
      [-4.11,-2,-10.89,-3.15,-13.75,-1.58,-13.37,.76,1.69],
      [-1.22,-1.02,-3.03,1.92,-3.52,4.11,-5.75,4.71,2.18]
    ];
    const xy=(...v)=>v.join(' ');
    for(let b=0;b<6;b++){
      const key=b===1?id:id+'_'+b,t=b/5;
      const joints=open.map((points,k)=>{
        const flex=M.gate(t,.038*(4-k),.94+k*.015);
        return points.map((a,j)=>M.mix(a,closed[k][j],flex));
      });
      const samples=[[-3.4,.15,4.93,4.22],[-7,.33,4.66,4.53]];
      for(const q of joints)for(let h=2;h<=6;h+=2)samples.push([q[h],q[h+1],q[8]+.65]);
      r.edge[key]=edge(angle,samples);ids.push(key);
      tile(r,key,id,angle,-21.89,-10.82,2.92,12.76,c=>{
        function digit(q,n,outline=false){
          const [a,b,x,y,u,v,s,t,h]=q;
          c.lineJoin=c.lineCap='round';
          const d='M'+xy(a,b)+' Q'+xy(.31*a+.69*x,.31*b+.69*y,x,y)+' Q'+
            xy(.18*x+.82*u,.18*y+.82*v,u,v)+' Q'+xy(.42*u+.58*s,.42*v+.58*t,s,t);
          if(outline){path(c,d,null,h*2+2.01,ink);return;}
          path(c,d,null,2*h,n===0?shade:dark);
          const edge=n<=1?base:n===3?rim:light;
          const up=n===4?.57:.44;
          path(c,'M'+xy(a-.24,b-.43)+' Q'+xy(.3*a+.7*x-.35,.3*b+.7*y-.39,x-.37,y-.42)+
            ' Q'+xy(u-up,v-.25,s-.14,t-.12),null,h*1.52,n===0?dark:base);
          path(c,'M'+xy(.6*x+.4*a,.6*y+.4*b-h*.58)+' L'+xy(x-h*.12,y-h*.54)+
            ' Q'+xy(u-.89,v-.61,u-.92,v+.45),null,h*.56,edge);
          if(n>=2)path(c,'M'+xy(x-.53,y-h*.71,x+.91,y-h*.47,x+.48,y-.04,x-.89,y-.22)+'Z',light);
          if(n===4||n===2)path(c,'M'+xy(u-h*.61,v-.19,u+.68,v-.49,u+1.23,v-.11,u+.18,v+.28)+'Z',shade);
          oval(c,s-.1,t-.16,h*.62,h*.45,n===0?dark:n===4?light:base);
        }
        // Curved inside silhouette, with a web between each finger.
        const palm='M.95 -3 Q-1.6 -2.72 -4.07 -3.72 Q-8.52 -6.03 -10.73 -2.1 '+
          'Q-11.84 .74 -9.83 3.13 Q-7.16 5.79 -3.75 4.5 L-.6 2.98 L1.16 2.72';
        path(c,palm,shade,1.56);
        for(let l=0;l<4;l++){digit(joints[l],l,true);digit(joints[l],l);}
        path(c,palm,blend(c,-3,-3,-6,4,[[0,light],[.3,base],[.77,dark],[1,shade]]));
        path(c,'M.33 -2.29 Q-2.55 -2.04 -5.57 -3.56 L-7.26 -3.34 L-4.9 -1.78 L-6.15 -1.81 L-4.77 -.82 L-2 -.22 L-.86 -1.13 L.53 -.64Z',base);
        path(c,'M-3.1 -2.51 L-4.94 -3.19 L-7.42 -3.19 L-5.3 -2.53 L-4.78 -1.92Z',light);
        path(c,'M-8.19 1.26 L-6.9 .18 L-7.17 1.2 L-5.6 1.51 L-6.61 2.47 L-7.63 2.5Z',dark);
        const thumb=joints[4];
        path(c,'M'+xy(thumb[2],thumb[3])+' Q'+xy(thumb[4],thumb[5],thumb[6],thumb[7]),null,2*thumb[8]+1.85,ink);
        digit(joints[4],4);
        path(c,'M-.46 -2.41 Q-2.41 -2.94 -4.71 -.36 L-3.44 2.33 L-1.33 2.65 L.76 2.41Z',base);
        path(c,'M-4.39 -.2 L-3.63 -1.42 L-1.35 -2.14 L-.36 -1.8 L-2.24 -.99 L-2.39 -.36Z',light);
        path(c,'M-1.1 .33 L-1.45 1.67 L-3.24 2.68 L-4.12 2.55 L-2.51 1.91Z',dark);
      },6.64);
    }
  }
  function vestTear(c){
    c.save();c.scale(-1,1);c.rotate(.96648);c.scale(1/6.43,1/6.43);c.translate(-340,-269);
    path(c,'M313 250 Q329 220 351 233 Q370 229 386 256 L419 277 L414 298 L396 284 L381 282 L363 307 L348 331 C316 319 302 277 313 250Z','#31365e',4.4);
    M.surfaceInk(c,'M312 258 Q324 214 362 242 L383 258 L419 277 L414 296 L391 280 L376 279 L372 292 L354 301 L346 328 Q315 307 312 258Z',2);
    path(c,'M364 295 L377 289 L378 278 L402 288 L390 288 L385 294 L382 291 L372 302Z','#302437');
    path(c,'M351 297 L357 305 L357 317 L372 329 L347 328Z','#1b1738');
    path(c,'M378 294 L387 288 L399 294 L390 294 L413 313 L385 302 L394 302Z','#947349');
    path(c,'M380 291 L394 296 L410 309Z','#5d4838');
    c.restore();
  }
  function porterScratch(c,o){
    c.save();c.rotate(.15915);c.scale(1/6.43,1/6.43);c.translate(-424,-327);
    path(c,'M430 346 L426 362 L429 358 L427 370 L422 365Z','#99653d');
    path(c,'M427 355 L424 352 L423 360Z M429 373 L426 377 L429 385Z','#84402d');
    path(c,'M428 364 L431 361 L428 375 L431 373 L428 378Z','#cf9963');
    path(c,'M413 340 L420 353 L414 348Z','#deb668');
    c.restore();
  }
  function shop(r,kind){
    const electric=kind===1,porter=kind===3,medic=kind===4;
    if(electric){M.electricianHands(r);M.electricianCoat(r);}
    uniform(r,i=>{
      const skin=electric?swatch('ffdc71 dfb96d b6a064 947c55 695740 403334'):medic?P.olive:P.ash;
      return {width:electric?[4.75,5.08,4.07,4.07,3.13]:medic?(i?[7.59,6.466,4.924,5.043,4.73]:[5.42,5.6,4.12,4.522,3.595]):i?[5.44,4.21,3.04,3.14,2.29]:[4.11,4.318,3.384,3.056,2.763],
        paint:skin,bare:true,line:.87,
        decoration(a,b){
          const radius=electric?6.07:porter?(i?5.42:4.93):i?7.885:6.42;
          a.a=radius*(electric&&i?1.073:.963);a.m=radius*(electric?1.073:.968);
          const body=electric?P.shirt:porter?P.navy:P.scarlet;
          if(porter&&i){a.a=5.39;a.m=4.411;a.extra=11.2;a.extraTop=8.27;}
          a.fabric={body,hem:electric?(i?swatch('ffde8a e4c5b6 cdb0a6 9a7f95 624d69 35253f'):swatch('ffba42 32488c 2a3d79 1a2450 141a3b 111027')):body,rip:porter,
            roll:electric?(i?1:.882):0,plump:i?2.389:1.671,
            end:porter?(i?-.707:-.416):electric?(i?.314:.188):medic?(i?-.486:-.289):-.146};
          if(i&&electric)a.layer=(c,o)=>{
            c.save();c.scale(-1,1);c.translate(1.49,2.99);c.rotate(.343);c.scale(1,1.08);drawBadge(c,'bolt',0,0,3.04);c.restore();
          };
          else if(porter&&i)a.layer=vestTear;
          if(porter&&i)b.inner=porterScratch;
        }};
    },i=>plainLeg(i,electric?(i?[7.46,8.43,7.02,6.96,4.85]:[7.16,8.05,6.39,6.53,4.75]):medic?(i?[7.56,7.76,6.946,6.56,5.23]:[6.58,7.51,7.487,6.36,5.19]):i?[6.42,6.41,5.188,5.12,4.36]:[6.23,6.39,5.36,5.56,4.61],
      electric?(i?P.denim:swatch('ffcc57 5c70a9 2c396f 1b234c 141838 100c26')):medic?(i?swatch('ff983d 684243 3e2e3a 2b1f30 1b1225 100917'):swatch('ffab3d 946146 543842 382635 231a2d 130d1c')):swatch('ffbe4b 685683 373051 26203d 1b142c 101025'),
      electric?(i?6.7:7.49):medic?6.42:5.76,electric?5.58:4.85,medic?P.umber:electric?(i?P.denim:P.steel):P.cuff,(a,b)=>{
        if(electric||porter){
          b.cuff.y=electric?(i?.795:.785):.826;b.cuff.bias=electric?(i?.205:.332):.49;
          b.cuff.h*=1.046;
          if(electric){b.cuff.paint=curvedHem;b.cuff.y+=i?.052:.033;}
        }
        if(electric&&!i){
          a.layer=M.denimTear;
        }
        if(medic){
          if(!i){b.cuff.y=.491;b.cuff.bias=.28;}
          else{b.cuff.y=.46;b.cuff.bias=.436;}
        }
      }));
  }
  suit(1,{neck:[-2.64,2.859],rise:5.282,head:1.074,body:1.313,foot:1.027,sole:.961,wrist:.997,
    alter({b,parts,hulls,link}){
      b.pocket.x=7.055;b.pocket.y=-.612;link('pocket',1);
      const h=parts.head,dx=-1.24,dy=-.741;
      parts.head={...h,x0:h.x0+dx,x1:h.x1+dx,y0:h.y0+dy,y1:h.y1+dy};
      hulls.head=hulls.head.map((v,i)=>v+(i%2?dy:dx));
      b.jaw.x+=dx;b.jaw.y+=dy;link('jaw',1);
      b.upper0.x+=7.293;b.upper0.y-=2.53;b.upper1.x-=.43;b.upper1.y-=1.076;
    }},r=>shop(r,1));
  suit(3,{neck:[-2.85,.45],rise:3.16518,head:1.105,body:1.233,arm:[1.18,.932],leg:[1.286,1.174],foot:1.109,sole:.94,wrist:.996,alter({b}){b.upper1.x+=1.03;b.upper1.y-=1.1;}},r=>shop(r,3));
  suit(4,{neck:[-3.04,-.43],rise:4.10401,head:1.171,body:1.302,arm:[1.179,1.102],leg:[1.61,.91],foot:1.111,sole:.95,wrist:.95,alter({b,length}){b.upper1.x-=2.38;b.upper1.y-=.91;length('fore1',.869);b.upper0.y-=1.42;}},r=>shop(r,4));
  Object.assign(P,{
    teal:swatch('ffca5f 549eaa 246985 14445c 122841 11152a'),
    tealHem:swatch('ffe376 afded2 68a8ab 437084 224155 161833'),
    glove:swatch('ffb85b 585273 362f50 2d203b 1c142f 140e21'),
    violet:swatch('ffbf78 a861a5 703c77 462357 2f183e 160f24'),
    blue:swatch('ffca72 6082c5 374b9b 252c70 161c47 14102f'),
    blaze:swatch('fff165 ffb32a f97817 ce3b0d 7a2016 4c0e18'),
    copper:swatch('ff9b55 c05327 8f3022 661a1c 39111e 270f1e')
  });
  // Hand braced around a rounded object. The first joint of each finger
  // is seen from above and the tips curl behind the hard hat or ear cup.
  function brace(r,i,p,radius,gauntlet=false){
    const id='hand'+i,arm=r.arms[i],dir=arm.gripA;
    const [rim,light,base,dark,shade,deep]=p;
    const k=radius/7.2,h=arm.gripR/7.85;
    const d='M-3.5 -1 Q-3.38 1.67 -5.55 5.73 L-5.67 8.53 Q-6.05 11.42 -3.69 11.23 Q-3.6 13.42 -1.73 13.06 Q.06 15.03 1.58 12.85 Q4.58 13.65 4.47 10.02 L4.91 7.47 L6.54 9.11 Q8.79 9.96 8.3 7.12 Q7.64 5.03 5.39 3.47 L3.48 .82 L2.98 -1.39 Q-.29 -3 -3.5 -1Z';
    function draw(c,line){
      c.save();c.scale(k,h);
      const shape=path(c,d,line?ink:base,line?1.52:0);
      if(!line){
        c.save();c.clip(shape);
        path(c,'M-4 -1 L-2.8 1.55 L-.25 3.5 L-1.6 3.25 L1.5 9.44 L-6.7 12 L-5.4 3.2Z',dark);
        path(c,'M-5.88 8 L-4.1 4.76 L-3.41 6.3 L-1.32 9.72 L-5.44 12.1Z',shade);
        path(c,'M3.3 .99 L3.38 2.71 L6.81 6.2 L5.29 6.83 L4.21 5.26 L3.8 8.68 L1.21 6.53 L2 5.26 L.23 3.6Z',light);
        path(c,'M4.49 5.6 Q5.61 8.06 8.6 8.14 L8.93 9.91 L5.74 9.91 L4.28 8.52Z',shade);
        for(let j=0;j<4;j++){
          c.save();c.translate([-4.39,-1.98,.49,3.05][j],[8.93,10.48,10.86,10.03][j]);c.rotate([.15,-.04,-.11,-.19][j]);
          path(c,'M-1.35 -1.65 Q-2.19 2.72 -.95 2.94 Q1.92 3.61 1.39 -1.15',base,.61,deep);
          path(c,'M-1.26 -.5 Q-1.28 2.47 -.76 2.41 L.01 1.99 L-.49 .61Z',dark);
          path(c,'M-.6 .32 L.09 -1.86 L1.23 -.71 L.94 1.08 L.32 2.14Z',light);
          path(c,'M.2 1.72 L1.02 .69 L.61 2.19 L-.25 2.42Z',rim);
          c.restore();
        }
        c.restore();
        if(gauntlet)roll(c,.57,4.52,3.24,p,.72);
      }
      c.restore();
    }
    const box=[-7.5*k,-4.32*h,9.78*k,15.38*h];
    tile(r,'i_'+id,id,dir,...box,c=>draw(c,true),6.2);
    tile(r,id,id,dir,...box,c=>draw(c,false),8);
    const e=edge(dir,[[0,0,k*3.64],[0,6.51*h,6.04*k,5.63*h],[0,10.69*h,4.96*k,3.75*h],[6.58*k,7.36*h,2.24*k]]);
    r.edge['i_'+id]=r.edge[id]=e;
    r.skin.groups.find(g=>g.arm&&g.i===i).closed=id;
  }
  suit(5,{neck:[-3.85,1.01],head:1.164,body:1.184,rise:7.80384,leg:[1.415,1.241],foot:1.027,arm:[1.02,1.23],sole:.942,wrist:.91,alter({b,length}){b.upper1.x-=3.24;b.upper1.y+=2.32;b.upper0.x+=2.61;b.upper0.y-=.87;length('fore1',.883);length('hand1',1.546);length('hand0',1.151);}},r=>{
    const skin=swatch('ffdc6b e6b75d c49450 976645 6a4539 42212e');
    uniform(r,i=>({width:i?[7.32,7.214,6.41,6.502,4.925]:[7.263,7.752,5.86,5.46,4.513],paint:skin,bare:true,line:.904,
      decoration(a,b){
        if(i){a.covered=true;a.a=5.59;}
        a.fabric={body:P.pant,hem:P.cuff,end:i?-.316:-.363};
      }}),i=>plainLeg(i,i?[8.73,8.48,7.33,6.66,5.66]:[8.33,8.86,8.61,7.54,5.4],
        i?swatch('e99744 4a405e 312848 27213e 1b162b 0b0b19'):swatch('ffaf3c 62587f 443956 29213e 1d192b 120d1b'),7.23,5.62,P.plum));
  });
  suit(6,{neck:[-2.98,.49],head:1.113,body:1.322,arm:[1.488,1.017],leg:[1.294,1.137],rise:4.73198,foot:1.08,sole:.94,wrist:.92,alter({b}){b.upper0.y-=1.85;b.upper1.y+=1.3;},
    order(row,move){move('mark_fore1','hand1',true);}},r=>{
    uniform(r,i=>({width:i?[4.82,3.27,3.31,3.638,3.07]:[4.51,4.29,3.35,3.65,3.2],
      paint:swatch('ffec96 f2d474 c2a45e 917349 574133 34212d'),bare:true,line:.91,
      decoration(a,b){
        a.a=5.12;a.m=i?3.7:4.29;a.fabric={body:P.cream,hem:P.cream,end:i?-.678:-.27};
      }}),i=>plainLeg(i,i?[7.2,6.91,6.7,6.21,4.78]:[6.85,7.02,6.21,6.26,4.53],
        i?swatch('ff984b 53517b 37315c 242140 19172b 0b0c1b'):swatch('ffbe4f 645878 453c5e 302944 231931 120d1b'),6.15,4.74,P.pant));
  });
  suit(8,{rise:14.42,
    alter({hulls}){hulls.grip0=[-13/5.04,30/5.04];},
    order(row,move){
      for(const id of ['thigh1','mark_thigh1','mark_calf1','shoe1','pad1'])move(id,'streamer',false);
      row.splice(row.indexOf('head'),0,'hood');
    }
  },r=>{
    uniform(r,i=>({width:i?[8.29,6.02,4.52,4.3,3.68]:[8.47,7.92,5.235,5.74,4.1],paint:P.olive,bare:true,line:.93,
      contour:i?[[-1,.1,-.28],[-.88,.18,-1.11],[-.62,-.69,.13],[-.39,-.79,-1.97],[-.29,-.21,-1.39],[-.205,1.04,-.96],[-.08,.82,-.21],[0,.09,-.81],[.08,.08,-1.38],[.29,.49,-.05],[.51,1.79,.57],[.65,2.1,.12],[.85,1.77,-.15],[1,1.3,1.04]]:
        [[-1,2.37,-1.17],[-.62,.29,.88],[-.51,.02,.69],[-.29,-1.87,1.54],[-.205,-2.16,1.61],[-.128,-.92,-.53],[.08,-1.29,-.22],[.29,-.21,-1.27],[.39,.17,-1.59],[.62,.7,-1.03],[.85,.78,.28],[1,.09,.91]]}),
      i=>({
        ...plainLeg(i,i?[10.07,9.78,7.8,6.73,5.71]:[8.51,8.57,6.2,5.91,5.54],P.pant,0,0,P.pant),
        overlap:i?.967:.71,contour:i?[[-1,.05,0],[-.65,-.48,0],[-.38,-.48,0],[-.13,-.41,0],[0,.3,0],[.09,2.1,.42],[.25,2.5,2.1],[.36,3.8,3.53],[.47,5.93,4.35],[.66,6.32,3.96],[.82,4.54,2.91],[1,1.79,1.14]]:
          [[-1,0,0],[-.38,1.48,0],[-.14,1.94,0],[0,.37,0],[.11,.25,0],[.25,.78,0],[.54,2.38,.14],[.87,1.58,0],[1,.78,0]]
      }));
  });
  // Three steel picks set into separate leather knuckles. The middle
  // socket is also the contact point of the hand with the overhead line.
  function gripPicks(f){
    const r=f.rig,p=f.p;
    const cutting=f.action==='attack'?M.gate(f.u,.15,.43)*(1-M.gate(f.u,.562,.76)):0;
    const snag=f.action==='attack'?M.pulse(f.u,.503,.713,.952):0;
    const load=f.latch||0;
    for(const i of [0,1]){
      const m=p['hand'+i],a=m.a+r.arms[i].gripA,x=cos(a),y=sin(a);
      const weight=.082*sin(f.breathPhase+i*.4)*(1-f.drive)+.09*f.drive*sin((f.phase-.858)*M.TAU);
      for(let j=0;j<3;j++){
        const b=r.skin.digits[i][j],h=p[b.id],v=p[b.tip];
        const open=1+weight+.23*cutting-.35*snag-.38*f.fall;
        const turn=a+b.angle*M.mix(open,.53,load);
        const hook=M.mix(b.bend+.21*cutting-.42*snag-.33*f.fall+weight,-1.34+.23*(j-1),load);
        M.write(h,m.x+b.x*x-b.y*y,m.y+b.x*y+b.y*x,turn);
        M.offset(v,h,0,b.l,turn+hook);
      }
    }
  }
  M.gripPicks=gripPicks;
  suit(9,{rise:6.34585,
    order(row){
      row.splice(row.indexOf('chest')+1,0,'clip');
      for(const i of [0,1]){
        const j=row.indexOf('hand'+i);
        if(j<0)continue;
        const bones=[];
        for(const d of [2,0,1])bones.push('finger'+i+'_'+d);
        bones.push('glove'+i);
        for(const d of [2,0,1])bones.push('talon'+i+'_'+d);
        row.splice(j+1,0,...bones);
      }
    }},r=>{
    uniform(r,i=>({width:i?[7.27,7.33,6.42,6.78,5.48]:[6.55,5.82,5.53,5.87,4.76],paint:P.scarlet,line:.91,
      contour:i?[[-1,-.88,-1.96],[-.65,-1.12,-2.36],[-.29,-1.05,-2.55],[-.13,-.82,-1.86],[0,-.52,-.96],[.13,-.18,-.82],[.32,-.32,-.11],[.67,-.51,.59],[1,-.14,.07]]:
        [[-1,1.04,-.02],[-.66,2.77,-.98],[-.36,3.15,-.06],[0,2.2,-.01],[.21,2.1,.07],[.44,1.39,.38],[.72,.87,.96],[1,.44,.69]]
    }),i=>({
      ...plainLeg(i,i?[10.5,9.82,7.74,7.04,5.41]:[8.12,8.52,7.49,8.32,6.58],i?P.khaki:P.umber,0,0,P.brown),
      contour:i?[[-1,.09,-.02],[-.67,.33,-.77],[-.45,.88,-2.34],[-.14,.76,-1.23],[.01,.71,-1.25],[.26,2.32,2.11],[.48,2.69,2.04],[.74,3.5,3.32],[1,1.43,2.38]]:
        [[-1,1.77,.99],[-.67,4.21,.94],[-.41,3.69,.99],[-.22,2.12,.86],[-.07,1.14,1.1],[.12,.82,1.25],[.32,2.63,1.52],[.51,2.76,.66],[.69,4.12,1.03],[1,1.91,1.47]]
    }));
  });
  suit(10,{neck:[-3.4,.39],head:1.09,body:1.31,arm:[1.5,.963],leg:[1.56,1.405],rise:4.3794,foot:1.046,sole:.906,wrist:.994,alter({b,length}){b.upper1.x+=.85;b.upper0.x+=1.33;length('fore1',1.176);length('hand1',1.176);b.hat.y-=1.79;b.hat.a+=.067;}},r=>{
    uniform(r,i=>({width:i?[5.12,4.6,4.41,4.39,3.8]:[4.64,4,3.09,3.29,3.03],
      paint:P.sick,bare:true,line:.87,contour:i?[[-1,.32,-.18],[-.65,.32,-.21],[-.4,1.04,-.23],[-.24,.75,.32],[0,.39,.2],[.4,.33,.23],[.74,-.13,-.1],[1,.02,-.1]]:null}),i=>({
      ...plainLeg(i,i?[7.28,7.44,7.26,5.8,4.55]:[6.15,7.04,6.42,5.87,4.8],i?P.denim:P.ocean,7.79,5.77,P.steel),
      contour:i?[[-1,-1.62,-1.19],[-.5,-1.35,-.3],[-.39,-1.02,-.1],[-.07,-.2,.22],[.06,.15,.55],[.29,1.83,.21],[.5,2.1,.24],[.73,2.28,.71],[1,.44,.28]]:
        [[-1,.88,-1.82],[-.55,.56,-1.8],[-.29,.34,-.94],[-.129,.09,-.36],[0,-.52,.23],[.21,-.57,.58],[.28,-1.38,.22],[.46,-1.33,-.1],[.6,-.65,-.04],[1,-.12,.02]]
    }));
  });
  Object.assign(P,{
    tawny:swatch('ffea68 ffac25 ff7211 d3390c 94241a 591226'),
    auburn:swatch('ffd64d fe7c1d dc400c a8291a 671620 400e20'),
    flame:swatch('ffa83c e94c11 ad2d12 7c1d1b 561123 340d20'),
    sable:swatch('ffb335 c04412 8a2119 66161e 491320 2b091a')
  });
  suit(7,{
    alter(props){M.bindHound(props);},
    order(row){
      row.splice(0,row.length,'tail','thigh0','shoe0','upper0','feather','hand0','chest',
        'thigh1','shoe1','upper1','fluff','hand1','withers','collar','ring','head','jaw');
    }
  },r=>{
    for(const i of [0,1]){
      const paint=i?swatch('ffda51 ff9e23 e66218 b83f1a 762425 360e23'):swatch('ffc544 b55328 742429 592030 391427 1a0d1d');
      limb(r,i,true,{width:i?[14.9,14.61,8.29,6.94,5.61]:[9.82,9.49,6.93,5.65,4.87],
        fur:true,paint,line:1.04});
      limb(r,i,false,{width:i?[14.7,11.58,8.24,6.77,5.17]:[11.52,10.22,7.23,6.71,5.12],fur:true,
        paint,line:1.04,hock:i?[5.13,4.52,5.23]:[5.17,4.76,4.31]});
    }
  });
  Object.assign(P,{
    grey:swatch('ffcc74 767893 4d4d70 313653 25213e 181027'),
    armour:swatch('ffe35d 605f86 383956 2c2947 1c182f 100c22'),
    carbon:swatch('ffad55 463f68 30294c 211c37 151127 0f0b22'),
    pink:swatch('fff5c3 fdefdf e3c4c6 b7899e 735267 502844'),
    plasteel:swatch('fff290 cdb9c1 938192 674f68 51354e 31172c'),
    aqua:swatch('a2ffff 4bdaff 0496dd 065eaa 103872 142246'),
    wetsuit:swatch('fff75c ffd540 fda417 e75e14 963911 551625'),
    rubber:swatch('ffdc88 c765a2 863a8a 5f266a 401947 240c38'),
    pale:swatch('ffefaf bfd9dc 92a4b0 686e8c 45435d 261f36'),
    tights:swatch('ffac61 954078 5b245d 381544 231034 140b22'),
    burned:swatch('ffb750 af4560 793353 58213e 39142c 231026'),
    rot:swatch('fff576 f7cf62 c6a545 936731 65402e 392330'),
    hide:swatch('fff18d e6b159 b78745 805136 582e2c 361926')
  });
  function studs(c,r,y,a,b,shade){
    const dark=shade||'#4e3652';
    for(let i=0;i<a;i++){
      const d=(i/(a-1)-.5)*1.46;
      const x=d*r,cy=y+b*(d*d-.28)*.36,k=b*(1-.23*abs(d));
      oval(c,x,cy,k*.66,k*.73,dark,.38);
      oval(c,x-k*.12,cy-k*.07,k*.55,k*.58,'#b49597');
      oval(c,x-k*.16,cy-k*.21,k*.36,k*.29,'#ffe9a7');
    }
  }
  function shackle(c,y,r,h,p=P.plasteel){
    c.save();c.translate(0,y);
    band(c,0,r,h,p,.79,false);
    path(c,'M'+[-r*.92,-h*.35].join(' ')+' Q'+[0,-h*.66,r*.95,-h*.36].join(' '),null,.46,p[1]);
    path(c,'M'+[-r*.96,h*.41].join(' ')+' Q'+[0,h*.07,r*.97,h*.32].join(' '),null,.46,p[5]);
    studs(c,r,-.12*h,r>7?3:2,h*.297);
    c.restore();
  }
  function plate(c,y,r,h,p,bar=false){
    c.save();c.translate(0,y);c.scale(r/100,h/100);
    const [rim,light,base,dark,shade,deep]=p;
    const d='M-101 18 Q-107 -29 -68 -53 Q-9 -81 69 -53 Q104 -29 106 21 L86 46 L-20 32 L-102 51Z';
    const q=path(c,d,blend(c,-97,0,96,0,[[0,light],[.18,base],[.74,base],[1,dark]]),13);
    c.clip(q);
    path(c,'M-49 -55 Q-6 -65 56 -56 L95 -17 L57 -27 Q8 -49 -41 -37Z',light);
    path(c,'M-90 25 Q-89 -56 -12 -61 L-21 -48 L-57 -33 L-67 2Z',rim);
    path(c,'M-103 6 L-36 -15 L59 -6 L108 21 L103 54 L-7 32 L-101 59Z',shade);
    path(c,'M-102 16 L-27 -6 L47 0 L97 14 L93 33 L55 23 L-32 19 L-104 41Z',light);
    path(c,'M-101 31 L-36 11 L47 12 L103 28 L99 52 L-13 25 L-110 54Z',dark);
    if(bar){
      path(c,'M-70 -22 L-12 -43 L72 -38 L78 -21 L-11 -26 L-72 -4Z','#ffba18',4);
      path(c,'M-68 -1 L-12 -19 L81 -14 L83 1 L-13 -2 L-66 15Z','#ffa412',4);
    }
    c.restore();
  }
  // Body armour with a shield and a free fist. The discarded shield
  // reveals the same guarded arm and a complete gauntlet underneath.
  suit(11,{body:1.08,head:1.04,neck:[-2.6,.6],leg:[1.21,1.116],rise:5.87122,foot:.99,sole:.91,alter({b}){b.upper1.x-=2.38;b.upper1.y-=1.4;}},r=>{
    uniform(r,i=>({width:i?[8.53,8.35,6.99,7.36,5.55]:[7.93,7.64,6.76,6.79,5.26],
      paint:P.carbon,line:1.04,
      contour:i?[[-1,.1,-.61],[-.65,-.28,-1.34],[-.51,-.55,-1.67],[-.35,-.18,-2.61],[-.18,.43,-1.84],[0,.49,-.74],[.15,.85,-.82],[.33,.81,-.71],[.62,1.81,-.26],[1,.65,.3]]:null}),i=>({
      ...plainLeg(i,i?[10.17,10.64,8.95,7.34,6.24]:[8.83,8.78,7.86,7.62,6.08],P.carbon,8.2,5.43,P.armour),
      contour:i?[[-1,-1.4,-1.25],[-.78,-1.71,-.86],[-.53,-.42,-.57],[-.26,.14,-.27],[0,1.4,-.23],[.21,1.38,.46],[.49,1.85,1.6],[.76,1.67,1.58],[1,.11,.38]]:null}));
    for(const cuff of r.skin.cuffs){
      cuff.bias=.137;
      if(cuff.lower==='calf1')cuff.y=.647;
    }
  });
  suit(12,{head:1.162,neck:[-4.12,.08],body:1.116,arm:[.976,.86],leg:[1.21,1.09],foot:1.067,sole:.98,rise:6.39305,wrist:1.061,alter({b,size}){
    b.upper1.x-=2.29;b.upper1.y+=2.71;b.upper0.x-=.33;b.upper0.y-=6.68;
    b.chain.x-=1.93;b.chain.y-=.91;b.chain.a+=.04;size('chain',1.168,1.339);
  }},r=>{
    uniform(r,i=>({width:i?[9.14,11.14,8.48,9.78,8.63]:[11.74,11.47,9.21,11.49,8.39],
      paint:P.olive,bare:true,line:1.04,cap:i?.548:1,
      taper:i?[2.429,2.726]:[1.119,1.536],contour:i?[[-1,.85,0],[-.65,1.14,0],[-.45,2.15,.05],[-.33,.68,.05],[-.21,.46,.08],[-.16,1.01,.07],[-.128,1.05,.06],[-.089,.58,.04],[-.06,.15,.04],[-.028,-.19,.03],[0,-.2,.03],[.025,-.03,.02],[.045,.9,.03],[.06,1.42,.02],[.098,1.16,.01],[.13,1.23,0],[.207,1.99,.03],[.31,2.4,.06],[.44,2.84,.1],[.61,3.15,.06],[1,.49,-.25]]:
        [[-1.19,2.6,-2.4],[-1.07,2.06,-2.67],[-.96,1.49,-2.92],[-.79,1.18,-2.67],[-.67,1.29,-1.42],[-.54,3.62,-.91],[-.4,5.08,.04],[-.3,3.47,.74],[-.184,2.37,1.7],[.01,2.19,2.3],[.113,1.3,1.37],[.243,.25,.13],[.43,-.86,-1.01],[.6,-1.47,-1.99],[1,-.92,.1]]}),i=>({width:i?[10.25,10,7.77,7.32,5.47]:[10.33,10.07,8.45,8.67,6.91],
      paint:P.olive,bare:true,line:1.02,taper:[.63,1.43],
      contour:i?[[-1,4.03,-.74],[-.79,2.52,.23],[-.63,1.19,.6],[-.43,.68,.87],[-.31,-.12,1.32],[-.12,-1.15,2.43],[.03,-1,2.36],[.14,.91,1.14],[.285,2.2,.13],[.45,3.01,-.36],[.6,2.16,.11],[.84,.37,1.18],[1,.09,1]]:
        [[-1.11,4.1,-3.22],[-.88,3.2,-2.61],[-.61,2.84,-1.57],[-.36,2.04,-.96],[-.06,.78,-.46],[.13,1.08,-.14],[.37,1.44,.14],[.59,.78,1.12],[.74,.06,1.77],[1,.32,.5]]}));
  });
  suit(13,{body:1.321,head:1.091,leg:[1.38,1.254],neck:[-3.33,-.74],arm:[1.556,1.05],rise:-1.14913,foot:1.101,sole:.987,wrist:.91,
    alter({b,link}){
      b.tie.x=1.634064;b.tie.y=-15.21156;link('tie',1);
      b.flap.x=-4.53;b.flap.y=-.541;link('flap',1);
    },order(row,move){
      row.splice(row.indexOf('jaw')+1,0,'goggles');
      move('mark_fore1','hand1',true);
    }
  },r=>{
    uniform(r,i=>({width:i?[3.16,3.54,4.27,2.44,2.27]:[3.68,3.22,2.93,3.47,2.88],
      paint:P.olive,bare:true,line:.82,
      contour:i?[[-1,-1.45,-1.01],[-.83,-1.7,-.94],[-.54,-.48,-.07],[-.37,.14,.03],[-.2,.72,-.16],[-.103,.04,-.36],[0,-.02,-.33],[.11,-.17,.54],[.205,.39,1.54],[.293,1.48,.37],[.365,1.32,-.33],[.674,1.33,-.12],[1,.37,-.05]]:
        [[-1,.35,.74],[-.77,1.25,1.03],[-.59,1.91,.54],[-.425,2.1,.07],[-.216,2.34,-.24],[-.07,2.09,-.13],[0,1.68,-.06],[.12,1.81,-.23],[.25,2.12,-.22],[.42,1.74,2.07],[.61,1.47,3.54],[.74,1.74,3.21],[1,.98,1.47]]}),
      i=>({...plainLeg(i,i?[4.84,3.02,3.89,4.59,4.39]:[4.37,4.53,3.39,3.76,3.92],i?P.denim:P.ocean,4.42,3.54,P.pant),line:.83,cap:i?1.681:1,
        contour:i?[[-1.19,.02,.08],[-1.12,-.36,1.54],[-1,1.96,-.73],[-.84,1.247,-.932],[-.6,-.13,-.49],[-.46,-.27,-.59],[-.28,.8,-.81],[-.16,1.47,-.83],[-.08,1.73,.11],[.02,1.79,.65],[.165,1.75,.39],[.318,1.28,.31],[.438,.37,.18],[.6,-1.46,.77],[.81,-1.62,1.36],[1,-.38,.03]]:
          [[-1,-1.76,-1.33],[-.68,-2.36,-1.13],[-.483,-1.6,-1.57],[-.316,.11,-1.38],[-.158,1.15,-.65],[.02,1.56,.09],[.165,1.12,-.22],[.29,1.03,-.33],[.49,.18,.12],[.57,-.52,.46],[.78,-.19,.08],[1,.84,.13]]}));
    for(const rim of r.skin.cuffs){
      rim.bias=rim.lower==='calf0'?.088:.38;
      rim.y=rim.lower==='calf0'?.922:1;
    }
  });
  // Rounded wide trim on the pressure suit. Its underside is a dark
  // seam against the narrower rubber glove and the top of the boot.
  suit(14,{neck:[-3.75,.79],head:1.04,body:1.184,arm:[1.45,1.11],leg:[1.83,1.383],hip:.927,rise:7.7045,foot:1.114,sole:1.039,wrist:1.042,
    alter({b,link}){
      b.drip.x=-15.393212;b.drip.y=4.775404;link('drip',1);
      b.pouch.x=25.663081;b.pouch.y=1.244431;link('pouch',1);
    },order(row,move){
      row.splice(row.indexOf('head')+1,0,'iris0','iris1');
      row.unshift('tankPack');
      move('hips','thigh0',false);
    }
  },r=>{
    uniform(r,i=>({width:i?[8.81,10.27,10.66,8.52,6.85]:[7.93,8.33,8.47,7.86,6.43],paint:P.wetsuit,line:1.01,cap:i?.535:.79,taper:i?[.51,1.31]:[.6,1.28],overlap:.552,
      contour:i?[[-1.9,0.45,0.07],[-1.47,0.5,-1.66],[-1,0.64,-0.83],[-0.75,1.01,-0.9],[-0.396,0.38,-0.89],[-0.26,-0.34,-0.4],[0.03,-0.965,0.161],[0.186,-1.22,0.45],[0.316,-1.5,0.92],[0.5,-1.36,0.975],[0.74,-0.59,0.67],[1,0.81,-0.31]]:
        [[-1.28,0.5,-0.5],[-1,1.98,-1.34],[-0.7,2.77,-1.93],[-0.466,2.76,-1.9],[-0.2,2.294,-1.26],[0,1.7,-0.81],[0.205,1.39,-0.21],[0.39,0.656,0.25],[0.5,0.28,0.53],[0.61,-0.04,0.87],[0.73,-0.37,0.82],[1,1,0.05]]}),
      i=>({...plainLeg(i,i?[10.84,10.16,9.82,7.92,7.02]:[10.33,10.48,9.07,8.01,6.79],P.wetsuit,8.38,4.9,P.wetsuit),line:.985,cap:i?.84:.77,taper:i?[.393,1.34]:[.837,1.324],overlap:.612,
        contour:i?[[-1.24,-0.77,0.24],[-0.823,-2.61,0.91],[-0.56,-2.1,2.15],[-0.38,-1.365,3.15],[-0.265,-1.13,3.42],[-0.192,-0.492,3.69],[-0.127,0.622,3.61],[-0.03,2.315,3.58],[0.065,2.712,3.49],[0.298,1.92,2.17],[0.478,1.17,1.57],[0.655,0.38,1.38],[0.908,-0.22,0.94],[1,-0.12,0.51]]:
          [[-1.21,0.49,-0.43],[-0.85,1.719,0.64],[-0.56,1.98,0.16],[-0.36,1.55,0.14],[-0.21,0.33,0.673],[-0.106,-0.44,1.3],[0.03,-0.94,1.91],[0.127,-1.412,1.97],[0.192,-1.16,2.1],[0.345,0.18,2.16],[0.456,1.12,2.21],[0.592,1.37,2.1],[0.736,0.747,1.62],[0.97,-0.09,0.86]]}));
    for(const rim of r.skin.cuffs){
      rim.bias=.09;
      rim.y=rim.lower==='calf0'?.38:.154;
    }
  });
  suit(15,{body:1.29,head:1.073,arm:[.887,.972],leg:[1.24,1.19],rise:3.03659,neck:[-2.51,-.66],foot:1.046,sole:.962,wrist:.865,
    alter({b,link}){
      b.lips.x=-18.963173;b.lips.y=3.448162;link('lips',1);
      b.bottle.x=17.732489;b.bottle.y=.747002;link('bottle',1);
      b.pouch.x=10.068448;b.pouch.y=-.518903;link('pouch',1);
    },order(row,move){
      row.splice(row.indexOf('bottle')+1,0,'level','bubble','glass');
      row.splice(row.indexOf('lips')+1,0,'stream');
      row.splice(row.indexOf('head')+1,0,'iris0','iris1','cheek');
      move('hips','thigh0',true);
      for(const id of ['thigh1','shoe1','hem_calf1'])move(id,'thigh0',false);
    }
  },r=>{
    uniform(r,i=>({width:i?[5.55,5.63,3.54,3.61,2.83]:[4.51,4.11,3.22,3.36,2.74],paint:P.rot,bare:true,deep:!!i,line:.82,
      contour:i?[[-1.23,0.26,-0.32],[-0.83,0.463,-1.14],[-0.53,0.042,-1.63],[-0.41,0.03,-1.32],[-0.245,0.32,-1.468],[-0.13,0.91,-1.519],[-0.052,1.31,0.272],[0.006,1.49,1.422],[0.079,1.58,0.88],[0.175,1.66,0.321],[0.29,1.48,0.13],[0.434,1.37,0.14],[0.68,1.25,-0.09],[1,0.341,0.14]]:
        [[-1.28,0.6,-0.6],[-0.76,0.92,-0.9],[-0.41,1.15,-1.69],[-0.23,0.87,-2.14],[-0.135,0.609,-2.11],[-0.041,0.452,-1.878],[0.078,0.531,-1.709],[0.274,0.603,-1.462],[0.41,0.718,-0.839],[0.61,1.105,-0.582],[0.85,0.651,-0.612],[1,0.29,-0.209]]}),
      i=>({...plainLeg(i,i?[7.95,7.56,6.41,5.39,4.74]:[6.22,5.98,7.04,6.34,4.74],P.umber,6.56,4.78,P.wine),line:.88,
      contour:i?[[-1.276,0.54,-0.54],[-0.86,1.81,-1.54],[-0.582,1.91,-0.93],[-0.35,2.329,-0.399],[-0.123,1.768,0.073],[-0.021,1.233,0.14],[0.109,1.127,0.22],[0.226,1.733,0.73],[0.38,3.24,1.34],[0.51,3.816,2.29],[0.621,3.64,2.29],[0.819,1.679,0.817],[1,0.319,0.03]]:
        [[-1.2,0.53,-0.64],[-0.93,2.4,0.51],[-0.66,1.666,0.34],[-0.48,1.27,0.28],[-0.28,1.61,-0.04],[-0.15,1.88,-0.19],[-0.041,2.243,-0.14],[0.052,1.866,-0.052],[0.133,0.999,0.051],[0.22,0.151,0.21],[0.35,0.137,0.14],[0.669,0.611,0.21],[1,0.16,0.13]]}));
    for(const rim of r.skin.cuffs){
      rim.bias=.09;
      rim.y=rim.lower==='calf0'?.955:.901;
    }
  });
  suit(16,{head:1.12,body:1.32,neck:[-1.77,-.81],arm:[1.016,1.029],leg:[1.092,1.097],hip:1.29,rise:-2.71547,foot:1.15,sole:.981,
    alter({b,link}){
      b.chest.x-=1.16;
      b.jaw.x=1.045228;b.jaw.y=-2.462403;link('jaw',1);
      b.hair.x=-2.342964;b.hair.y=-13.878133;link('hair',1);
      b.belt.x=-4.665826;b.belt.y=-2.522068;link('belt',1);
      b.skirt.x=-1.639344;b.skirt.y=.504414;link('skirt',1);
    },order(row,move){
      move('hair','upper0',false);
      row.splice(row.indexOf('thigh1'),0,'lining');
      row.unshift('mane','plume');
      move('jaw','head',false);
      row.splice(row.indexOf('jaw'),0,'palate');
      row.splice(row.indexOf('head')+1,0,'iris0','iris1','echo0','echo1');
    }
  },r=>{
    uniform(r,i=>({width:i?[3.28,3.06,2.38,1.94,1.46]:[2.62,2.38,2.19,1.92,1.54],paint:P.pale,bare:true,line:.725,
      contour:i?[[-1.28,0.68,-0.17],[-1,0.84,-1.04],[-0.78,0.53,-1.86],[-0.5,0.51,-1.84],[-0.3,1.08,-1.29],[-0.138,1.56,-0.52],[-0.06,0.97,-0.19],[0,0.65,0.36],[0.093,0.57,0.53],[0.26,0.39,0.244],[0.39,0.52,-0.1],[0.5,0.81,-0.3],[0.65,0.49,-0.41],[0.777,0.29,-0.48],[1,0.08,-0.28]]:
        [[-1.28,0.19,-0.22],[-1,0.32,-0.61],[-0.65,0.42,-0.75],[-0.37,1.08,-1.16],[-0.24,1.28,-1.39],[-0.075,1.04,-1.29],[0,0.66,-1.06],[0.12,0.51,-0.71],[0.205,0.46,-0.46],[0.32,0.68,-0.21],[0.53,1.07,-0.2],[0.74,0.81,-0.245],[1,0.31,-0.17]]}),
      i=>({...plainLeg(i,i?[5.51,4.14,3.14,3.49,2.44]:[5.18,4.41,3.12,3.27,2.54],P.tights,0),line:.832,
      contour:i?[[-1.28,0.21,-0.37],[-1,0.3,-1.64],[-0.73,-0.17,-1.98],[-0.52,0.07,-1.37],[-0.36,0.41,-1.14],[-0.19,1.27,-1.06],[-0.056,1.54,-1],[0.04,1.55,-0.78],[0.128,1.88,-0.37],[0.206,2.25,0.04],[0.31,2.38,0.55],[0.5,2.43,1.68],[0.585,2.32,2.15],[0.74,1.74,1.5699999999999998],[0.88,0.75,0.19],[1,0.29,-0.05]]:
        [[-1.28,0.42,-0.3],[-1,2.4,0.69],[-0.81,2.446,1.233],[-0.58,1.892,1.337],[-0.45,1.687,0.832],[-0.31,1.376,0.143],[-0.164,1.151,-0.215],[0,0.999,-0.41],[0.093,1.17,-0.577],[0.197,1.566,-0.018],[0.34,1.249,0.346],[0.466,1.01,0.081],[0.61,0.838,-0.619],[0.772,0.579,-0.685],[1,0.16,-0.21]]}));
  });
  suit(17,{head:1.08,body:1.066,neck:[-4.9,.05],arm:[1.08,1.075],leg:[1.51,1.322],rise:2.68072,foot:1.077,sole:.938,
    alter({b,link}){
      b.jaw.x=.292392;b.jaw.y=-4.395503;link('jaw',1);
      b.belly.x=-5.410988;b.belly.y=-14.512642;link('belly',1);
      b.hem.x=-.696152;b.hem.y=-4.669096;link('hem',1);
    },order(row,move){
      row.splice(row.indexOf('belly')+1,0,'warmth');
      move('hand0','warmth',true);
      move('mark_calf0','shoe0',true);
      move('mark_calf1','shoe1',true);
      move('jaw','head',false);
      row.splice(row.indexOf('jaw'),0,'crest');
      row.splice(row.indexOf('head')+1,0,'iris0','iris1');
    }
  },r=>{
    uniform(r,i=>({width:i?[8.26,7.44,6.69,8.15,7.05]:[7.93,6.42,5.85,5.91,5.16],paint:P.burned,bare:true,wristCap:i?1.012:.54,line:1.014,
      contour:i?[[-1.28,0.48,-0.42],[-1,2.17,-1.24],[-0.87,2.72,-0.99],[-0.67,1.94,-0.38],[-0.45,1.79,-0.58],[-0.24,1.84,-0.74],[-0.085,1.65,-1.18],[0,1.04,-1.35],[0.093,1.09,-1.24],[0.24,1.34,-0.88],[0.39,1.65,0.23],[0.5,1.71,0.78],[0.66,1.76,1.44],[0.85,1.92,1.959],[1,2.2,2.173],[1.092,2.02,2.03],[1.17,2.01,2.69]]:
        [[-1.28,0.6,-0.38],[-1,2.4,-1.69],[-0.76,3.55,-1.95],[-0.5,3.6,-1.07],[-0.26,2.66,-0.584],[-0.06,1.79,-0.08],[0.106,1.93,0.06],[0.32,2.39,0.14],[0.57,2.47,0.239],[0.88,1.94,1.12],[1,1.26,1.24]]}),
      i=>({...plainLeg(i,i?[10.52,10.06,9.79,7.62,5.83]:[11.51,10.21,9.12,8.33,5.33],i?P.pant:P.plum,0),cap:i?.689:.806,taper:i?[1.21,1.72]:[.875,1.275],line:1.175,
      contour:i?[[-1.28,0.19,-0.49],[-1,-0.41,0.2],[-0.77,-0.971,0.56],[-0.51,-0.66,0.49],[-0.37,0.759,0.38],[-0.22,1.81,-0.32],[-0.076,2.05,-0.91],[0.06,2.16,-1.39],[0.128,2.34,-1.44],[0.21,2.65,-1.19],[0.31,3.16,-1.14],[0.44,3.41,-1.42],[0.583,2.86,-1.57],[0.71,2.05,-0.91],[0.85,1.15,-0.27],[1,0.56,0.11]]:
        [[-1.28,0.21,-0.57],[-1,2.1,-2.14],[-0.76,3.8,-1.47],[-0.53,4.1,-0.98],[-0.28,3.31,0.27],[-0.145,2.89,1.34],[-0.06,2.73,2.13],[0.04,2.32,2.35],[0.19,2.18,2.25],[0.37,1.77,1.78],[0.51,1.46,1.04],[0.61,1.34,0.66],[0.75,0.883,0.74],[1,0.48,0.42]]}));
  });
  Object.assign(P,{
    lilac:swatch('ffbf55 846bc9 483e88 342a69 231e52 161334'),
    police:swatch('ffca76 6b78a9 414e77 263558 222041 170f28'),
    oil:swatch('ffc85b 437286 274954 1d3040 161e2e 130e21'),
    jet:swatch('ffd36a 52506c 292440 201a38 14102c 0c0a20'),
    coat:swatch('ffc562 493744 291c2c 201529 180e25 0d091a'),
    clay:swatch('ffd88a f6b856 e09445 b46535 813526 421b2a'),
    sandSkin:swatch('fff6ac f5cd75 de9851 ac6134 723424 47232c'),
    neon:swatch('c4fffb 59ffed 10e5e6 008592 005073 0c2e41'),
    garnet:swatch('ffe160 f14339 c62123 851329 550e20 36091c')
  });
  function safety(c,o,y,r,h,red=false){
    band(c,o.l*y,r,h,P.yellow,.67,false);
    band(c,o.l*y,r*1.004,h*.292,red?P.cream:P.steel,.28,false);
  }
  function stripe(c,o,y,r,h,col){
    const yy=o.l*y;
    band(c,yy,r,h,col,.58,false);
    path(c,'M'+[-r*.87,yy-h*.37].join(' ')+' Q'+[-r*.19,yy-h*.67,r*.31,yy-h*.55].join(' '),null,.36,col[0]);
  }
  function crosses(c,y,dir){
    c.save();c.translate(.18,y);c.rotate(dir);c.scale(.79,.79);
    for(const i of [-1,1]){
      c.save();c.rotate(i*.78);
      path(c,'M-.8 7 L-.63 -4.8 L-1 -5.8 L.05 -6.8 L1.15 -5.84 L.76 -4.79 L.9 7Z','#553422');
      path(c,'M-4.9 -6 Q-2.37 -5.43 .3 -5.45 L4.17 -5.95 L4.4 -4.29 L.8 -3.61 Q-2.6 -3.6 -5.1 -1.32 Q-6.1 -3.74 -4.9 -6Z','#44212a');
      path(c,'M-4.66 -4.9 Q-5.22 -3.53 -4.87 -2.72 L-4.42 -3.16Z','#874327');
      c.restore();
    }
    c.restore();
  }
  function riveted(c,o,p,r,h){
    const y=o.l*.79;
    shackle(c,y,r,h,p);
    path(c,'M'+[-.93*r,y+h*.38].join(' ')+' Q'+[.01*r,y+h*.06,r*.99,y+h*.37].join(' '),null,.44,p[1]);
  }
  function cylinder(c,o,y,r,metal){
    const v=o.l*y;
    band(c,v,r,4.2,metal,.62,false);
    band(c,v,r*1.02,2.31,P.neon,.3,false);
    path(c,'M'+[-r*.91,v-.45].join(' ')+' Q'+[0,v-1.55,r*.57,v-.61].join(' '),null,.6,'#a6fffc');
  }
  suit(18,{head:1.115,neck:[-4.21,.69],body:1.22,arm:[1.274,.967],leg:[1.36,1.097],rise:2.86,foot:1.094,sole:.993,alter({b}){b.upper1.x-=2.1;b.upper1.y-=2.96;}},r=>{
    uniform(r,i=>({width:[5.94,5.78,4.35,4.18,3.12],paint:P.olive,bare:true,line:.87,
      decoration(a,b){
        a.fabric={body:P.garnet,hem:P.scarlet,end:-.1,plaid:true};
        if(i)a.layer=c=>stitch(c,-.74,1.3,1.1,'#ffb041');
        b.inner=(c,o)=>{path(c,'M.66 3.9 L1.13 5 L.84 7.68 L.51 5.4Z',P.olive[3]);};
      }}),i=>plainLeg(i,[7.06,7.37,5.64,5.22,4.52],i?P.denim:P.ocean,6.04,4.83,P.cuff,(a,b)=>{
        if(!i)a.layer=(c,o)=>hole(c,-1.05,o.l*.78,3.44);
      }));
  });
  suit(19,{head:1.061,body:1.189,arm:[1.204,.978],leg:[1.217,1.183],neck:[-3.62,.82],rise:3.34,sole:.955,foot:1.036,
    alter({size,b}){size('coat',1.081,.852);b.upper1.x-=2.71;b.tank.x-=5.22;b.tank.y-=1.5;b.tank.a+=M.D*13.1;},
    order(row){row.splice(row.indexOf('tank'),0,'carriage');}},r=>{
    carrier(r);
    scoopHand(r,0,true);
    uniform(r,i=>({width:[7.12,6.84,5.76,6.13,4.98],paint:P.navy,line:.91,decoration(a,b){
      shift(a,7.63,1.24);b.extra=7.6;
      a.decor=(c,o)=>safety(c,o,.47,7.03,4.21);
      b.decor=(c,o)=>{safety(c,o,.516,6.37,5.18);roll(c,o.l*.87,5.75,3.24,P.glove);};
    }}),i=>plainLeg(i,[8.22,8.4,6.65,7.35,5.69],i?P.navy:P.ocean,8.08,5.66,P.yellow,(a,b)=>{
      b.cuff.paint=(c,y,r,h)=>{band(c,y,r,h,P.yellow,.83,false);band(c,y,r,h*.28,P.cuff,.26,false);};
      b.cuff.y=.884;
    }));
  });
  // A flared canvas cuff. The lip in front of the glove has a different
  // curve from the nearer seam where the fabric turns back on itself.
  function doctorCuff(c,o){
    c.save();c.translate(0,o.l*.751);
    const d='M-5.22 -3.27 Q-2.06 -5 2.43 -3.95 Q5.18 -3.42 5.32 -2.29 L6.19 1.94 Q6.5 3.3 5.82 4.12 Q2.21 1.98 -3.89 3.19 L-6.18 4.18 L-6.52 2.48Z';
    const cuff=path(c,d,blend(c,-6,-2,5,1.3,[[0,'#ffdea1'],[.28,'#dc9f76'],[.56,'#b78379'],[.8,'#875460'],[1,'#4e324a']]),.81);
    c.clip(cuff);
    path(c,'M-7.06 .09 Q-4.47 -3.39 -2.69 -3.13 L-2.01 -1.86 L-3.74 -1.37 L-2.36 -.92 L-4.54 -.19 L-5.55 1.77 L-6.98 2.47Z','#ffde95');
    path(c,'M-4.65 -2.29 Q-2.36 -3 1 -2.68 L.08 -2.31 L-1.42 -2.3 L-1.86 -1.93Z','#f4be92');
    path(c,'M-5.72 -.81 Q-.01 -2.81 6.94 .31 L6.5 1.46 Q3.86 .11 .22 .34 L3.58 -.29 Q-.05 -1.67 -5.72 -.81Z','#633c55');
    path(c,'M-6.61 2.81 Q1.81 .23 6.19 3.21 L6.59 4.86 Q1.78 2.44 -4.11 4.57Z','#442038');
    path(c,'M-1.76 1.88 L.02 .29 L-.21 1.46 L1.6 1.59 L.24 1.9Z','#fac287');
    oval(c,-3.39,.77,.91,.72,'#714133',.45);
    oval(c,-3.6,.6,.51,.46,'#ffb74b');
    oval(c,-3.67,.43,.25,.19,'#fff591');
    c.restore();
  }
  suit(20,{head:1.058,neck:[-2.27,.55],body:1.18,arm:[1.204,.951],leg:[1.173,1.069],rise:2.86,sole:1.015,foot:1.147,
    alter({size,b}){
      b.upper1.x-=.36;b.upper1.y-=3.4;b.hat.y-=1.01;b.reservoir.x+=1.94;b.reservoir.y+=.59;
      b.reservoir.a+=M.D*7.84;size('reservoir',1.212);size('coat',1.12,.864);size('back',1.08,.835);
    }},r=>{
    grasp(r,0,P.brown,1.027,1.02,true);
    uniform(r,i=>({width:[5.27,5.47,4.12,4.84,3.77],paint:P.oil,line:.82,decoration(a,b){
      b.extra=7.65;b.decor=doctorCuff;
      a.inner=(c,o)=>{if(i)stitch(c,.35,1.84,.93,'#c89d60');};
    }}),i=>({...plainLeg(i,[6.39,6.35,4.87,4.72,4.18],i?P.coat:P.umber,0),bootInset:3.47}));
  });
  function apronChain(r){
    const id='beltLoop';
    tile(r,id,'flap',0,.56,-9.6,23.36,5.92,c=>{
      path(c,'M2.57 -6.92 Q10.81 -5.77 17.81 -8.34 L21.42 -.71 L15.25 3.84 L4.29 3.77Z',P.coat[2],.93);
      path(c,'M4.6 -6.61 Q13.05 -3.92 18.06 -7.72 L18.74 -5.22 Q11.08 -1.03 4.1 -3.3Z',P.coat[3]);
      for(let j=0;j<7;j++){
        const s=j/6,ang=-(.13+s*s*.68);
        c.save();c.translate(4.37+s*15.46,3.39-s*s*5.19);c.rotate(ang);
        const h=j%2?.54:1.04;
        oval(c,0,0,2.18,h,null,2.01,ink);
        oval(c,0,0,2.18,h,null,1.18,j%2?'#886370':'#bc8890');
        path(c,'M-2 -.48 Q-1.6 -1.25 .76 -.9',null,.51,j%2?'#e7aa85':'#ffe4a8');
        c.restore();
      }
    });
    r.edge[id]=edge(0,[[10,-2.16,7.44,7.24],[17,-2.6,5.7,6.31]]);
  }
  suit(21,{head:1.103,neck:[-4.19,.25],body:1.114,arm:[1.075,.981],leg:[1.29,1.14],rise:3.08,sole:.931,foot:1.017,
    alter({size,b,length}){b.upper0.x-=1.4;b.upper0.y-=1.8;b.upper1.x-=1.88;length('hand0',.784);size('flap',1.31,.882);},
    order(row,move){row.splice(row.indexOf('chest')+1,0,'beltLoop');}
  },r=>{
    apronChain(r);grasp(r,0,P.sandSkin,1.386,.95);
    uniform(r,i=>({width:i?[11.21,10.9,7.89,8.59,6.38]:[10.81,10.54,8.09,8.76,6.36],paint:P.sandSkin,bare:true,line:.98,decoration(a,b){
      b.p=.31;
      if(i)a.inner=(c,o)=>{crosses(c,-.35,.14);path(c,'M-5 7 L-3.18 8.29 L-2.06 8.43 L-2.34 9.17Z',P.sandSkin[4]);};
      b.extra=10.72;b.decor=(c,o)=>riveted(c,o,P.wine,8.92,8.19);
    }}),i=>plainLeg(i,[8.78,8.68,6.78,6.7,5.61],i?P.coat:P.umber,0,0,P.coat,(a,b)=>{
      if(i)a.inner=(c,o)=>stitch(c,-.8,4.1,1.37);
    }));
  });
  suit(22,{head:1.065,neck:[-3.16,-.87],body:1.185,arm:[1.141,.963],leg:[1.267,1.169],rise:3.37,sole:.955,foot:1.042,alter({b}){b.upper1.x-=2.46;b.upper0.x+=1.46;}},r=>{
    grasp(r,0,P.glove,1.123,1.12,true);
    uniform(r,i=>({width:[6.85,6.66,5.06,5.59,4.42],paint:P.jet,line:.85,decoration(a,b){
      shift(a,7.6,1.36);
      a.decor=(c,o)=>{plate(c,-.51,7.43,10.22,P.grey);band(c,o.l*.64,6.71,3.8,P.armour,.72);};
      b.inner=(c,o)=>{
        path(c,'M-6 2 H6 V13 H-6Z',i?P.garnet[2]:P.olive[2]);
        path(c,'M-4 3 H4 L2 9 L-1.1 8 L-1.2 11 L-5 7Z',i?P.garnet[1]:P.olive[1]);
      };
      b.extra=7;b.decor=(c,o)=>{roll(c,o.l*.15,5.53,3.91,P.armour);roll(c,o.l*.83,5.37,5.45,P.carbon);};
    }}),i=>plainLeg(i,[7.74,7.29,5.74,5.99,4.97],i?P.carbon:P.jet,6.73,4.25,P.armour));
  });
  // The distant cap is foreshortened in the original illustration.
  // Complete the hidden side so rotation never reveals a cut edge.
  function policeCap(r){
    tile(r,'guard0','guard0',0,-16,-15.5,10,12,c=>{
      const enamel=blend(c,-12,-12,6,9,[[0,'#9085d1'],[.29,'#4949a3'],[.59,'#30276a'],[1,'#1a143a']]);
      path(c,'M-13 6 C-13 -6 -5 -13.6 1 -13 Q7 -13.1 8.3 -5 L8.3 2 Q4 7 -3 10 Q-7 7 -13 6Z',enamel,1.42);
      path(c,'M-12.4 4 C-10 -5.8 -4 -12 .9 -11.9 Q-6.2 -8.3 -7.5 2Z','#635eb8');
      path(c,'M-11.56 -1 Q-7.5 -12.76 1.64 -12.53 Q-6 -10.27 -10 .22Z','#ffba41');
      path(c,'M5 -10 Q7.1 -7.6 7.3 -3.4 L6.9 1.67 L-1 6 Q4 -2 5 -10Z','#1d154d');
      path(c,'M1.16 -9 Q-1 -5 -2.13 2',null,.73,'#151337');
      for(const [x,y] of [[-5.3,-8.6],[-8.37,-4.77]]){
        c.save();c.translate(x,y);c.rotate(.42);
        path(c,'M-1.6 1 L-.9 -1.32 Q2.57 -1.58 5.11 -.69 L5.3 1.74 Q1.29 .79 -1.6 1Z','#f1a314',.8);
        path(c,'M-1 .64 L-.61 -.96 Q2 -1.14 4.65 -.63 Q.2 -.43 -1 .64Z','#ffef79');
        c.restore();
      }
      const steel=blend(c,-13,4,7,5,[[0,'#ffe690'],[.15,'#beb6cf'],[.41,'#8682b1'],[.75,'#645c89'],[1,'#37315b']]);
      path(c,'M-14.48 2.4 Q-9.7 2 -3.6 6.13 Q1 .9 7.54 -.96 L8.32 2.54 Q2.37 5.03 -3.3 10.1 Q-9.53 6 -14.3 6.38 Q-15.06 4.7 -14.48 2.4Z',steel,1.13);
      path(c,'M-14 3.14 Q-10.23 2.37 -3.55 6.84 Q.64 2.48 6.95 .04 Q.11 3.5 -3.6 7.8 Q-9.05 3.65 -14 3.14Z','#ffe7b0');
      oval(c,-10.07,5.08,.61,.66,'#c7bfd4',.51);
      oval(c,4.52,2.1,.61,.66,'#9b95b6',.48);
    },8.15);
    r.edge.guard0=edge(0,[[-1,-4,9.87,9.8],[-8,2,6.99,5.9],[-3,8.36,2.46]]);
  }
  function sledgeShaft(r){
    const sc=r.defs[0].scale;
    // The top ring and the two stops are fixed to the handle. The gloves
    // are free to travel between them during the lift and return.
    tile(r,'hammer','hammer',0,-42.37*sc,-6.76*sc,15.78*sc,6.76*sc,c=>{
      c.scale(sc,sc);
      const steel=blend(c,0,-3.3,0,3.54,[[0,'#ffb457'],[.15,'#af9dac'],[.36,'#665079'],[.72,'#382546'],[1,'#231831']]);
      path(c,'M-40.86 -3.48 L12 -3.48 L12 3.48 L-40.86 3.48Z',steel,1.23);
      path(c,'M-12 -1.42 L-6 -1.47 L-6.2 -.77 L-9.83 -.46Z','#f1b895');
      const brass=blend(c,0,-5,0,5,[[0,'#ffa926'],[.24,'#ffeb79'],[.43,'#ffb120'],[.78,'#bd6312'],[1,'#772e11']]);
      for(const x of [-32.44,-17.02,11.31]){
        c.save();c.translate(x,0);
        path(c,'M-2.85 -4.51 Q-.45 -6.68 2.98 -4.61 Q1.81 -.38 3.02 4.65 Q.46 6.25 -2.91 4.45 Q-3.65 .07 -2.85 -4.51Z',brass,1.05);
        path(c,'M-2.3 -3.96 Q-.83 -5.32 1.84 -4.13 Q-.16 -4.09 -2.48 -2.63Z','#fff2c2');
        c.restore();
      }
    },8.54);
  }
  suit(23,{head:1.066,body:1.089,arm:[1.093,1.132],leg:[1.27,1.72],rise:7.95,sole:.88,foot:1.02,
    alter({b,length}){b.upper1.x+=1.36;b.upper0.x-=5.01;b.key.y-=1.38;b.key.x-=1.09;length("hand0",.747);}},r=>{
    policeCap(r);sledgeShaft(r);
    uniform(r,i=>({width:[9.17,9.3,7.74,8.35,6.66],paint:P.sick,bare:true,line:1.03,decoration(a,b){
      a.a=9.79;a.m=9.22;
      a.fabric={body:P.navy,hem:P.lilac,end:-.379};
      b.extra=10.74;b.decor=(c,o)=>{
        band(c,o.l*.481,8.49,10.23,P.lilac,.98,false);
        roll(c,o.l*.8,8.27,5.1,P.lilac,.93);
        path(c,'M-7.66 3.32 Q-3.81 .89 .28 1.06 Q-5.27 1.91 -7.66 3.32Z','#ffce7d');
      };
    }}),i=>plainLeg(i,[9.39,9.56,7.65,7.86,6.29],i?P.carbon:P.jet,0,0,P.lilac));
  });
  suit(24,{head:1.015,neck:[-2.21,.36],body:1.063,arm:[1.17,.975],wrist:1.074,leg:[1.13,1.24],rise:3.76,sole:.91,foot:1.02,
    alter({length,hulls,size}){length("hand1",.839);hulls.grip1=hulls.grip1.map(x=>x*.69);size("hand1",.79);}},r=>{
    uniform(r,i=>({width:[6.05,6.11,5.2,5.64,4.33],paint:P.carbon,line:.91,decoration(a,b){
      a.decor=(c,o)=>roll(c,o.l*.705,6.08,4.65,P.jet);
      b.extra=7.22;
      b.decor=(c,o)=>{band(c,o.l*.57,6.38,8.22,P.steel,.83,false);cylinder(c,o,.56,6.4,P.armour);};
    }}),i=>plainLeg(i,[6.54,6.29,5.07,5.28,4.44],i?P.carbon:P.jet,0,0,P.jet,(a,b)=>{
      b.extra=5.94;b.decor=(c,o)=>cylinder(c,o,.42,5.28,P.carbon);
    }));
  });
  Object.assign(P,{
    parade:swatch('ffbf55 8663a2 482b62 321d4d 201534 130e22'),
    dusk:swatch('ffa83c 534570 30203c 21132c 190d21 100818'),
    hideGold:swatch('ffe873 f9c257 c09041 935329 653622 361422'),
    copperSkin:swatch('fff46c ffac42 f57228 bc4023 802022 451420'),
    rose:swatch('fff3ab ffbed8 e18ab1 ba557e 763461 46173f'),
    glacier:swatch('fff49c b9e5e9 73b8db 3e6894 223257 111534'),
    brine:swatch('f7ffae c1d7f0 7185b0 4c5681 2a2a4f 171434'),
    coal:swatch('fee163 534051 352330 261627 1e1021 120a1a'),
    forge:swatch('fff083 ffb253 f8802d bc4325 853021 451821')
  });
  // Parade jacket. A double gold braid runs all the way around the
  // cuff, so it remains continuous as the saber turns in the hand.
  function braid(c,o){
    const y=o.l*.79;
    band(c,y,4.52,6.53,P.garnet,.67,false);
    band(c,y-2.27,4.68,1.63,P.gold,.39,false);
    band(c,y+2.35,4.58,1.51,P.gold,.39,false);
    oval(c,-.46,y-.21,.64,.65,P.gold[1],.21);
  }
  function paradeBlade(r){
    const sc=r.defs[0].scale;
    tile(r,'saber','saber',0,-43.05*sc,-8.7*sc,10.5*sc,10.1*sc,c=>{
      c.scale(sc,sc);
      const glint=blend(c,-28,-1,-27,6,[[0,'#ffb426'],[.21,'#fff58a'],[.51,'#f87213'],[.77,'#d72c19'],[1,'#932229']]);
      const gilt=blend(c,-5,-5,-6,6,[[0,'#fff458'],[.42,'#e78a13'],[.73,'#ae4321'],[1,'#ffb326']]);
      path(c,'M-6.57 -2.52 C-18.9 -.14 -32.66 3.19 -41.46 -1.96 C-37.43 7.68 -22.56 7.42 -6.31 2.9Z',glint,1.05);
      path(c,'M-40.43 -.67 Q-34.67 6.62 -11.87 1.65 C-27.45 6.05 -37.36 6.45 -40.43 -.67Z','#fff7a4');
      path(c,'M-35.71 1.13 Q-27.61 2.96 -9.14 -.96 L-17.24 1.17 L-15.91 1.11 L-24.76 2.34 L-22.66 1.92Z','#ffe361');
      path(c,'M-22.3 4.65 L-6.32 .34 L-5.73 2.44Z','#fff098');
      path(c,'M-5.23 -.99 L8.48 -1.55 L8.12 1.45 L-5.43 1.67Z','#87231e',1);
      path(c,'M-6.55 -.16 Q-6.12 8.86 1.09 7.86 Q7.83 7.83 6.61 .95',null,4.27);
      path(c,'M-6.55 -.16 Q-6.12 8.86 1.09 7.86 Q7.83 7.83 6.61 .95',null,2.4,gilt);
      path(c,'M-5.86 4.91 Q-3.57 8.96 1.69 8.23',null,.61,'#fff398');
      oval(c,-6.47,0,2.04,6.43,gilt,1.01);
      path(c,'M-7.57 2.21 Q-8.51 -3.86 -6.72 -5.57 L-7 -3.49 L-6.66 .84Z','#fff4a8');
      oval(c,7.15,-.3,1.83,2.59,gilt,1.05);
      oval(c,6.75,-1.36,.74,.66,'#fff376');
    },9.42);
    r.edge.saber=[-41.9,-2.36,-38,3.8,-28,6.73,-17,5.96,-8,3.76,-4,9.12,2,9.83,7,6.8,9.38,1.8,8.23,-3.04,-6,-6.87,-10,-2.48,-31,1.18].map(x=>x*sc);
  }
  function marchBoots(r){
    // Expose a graduated amount of tread as the raised ankle turns
    // towards the camera. All views share the same heel and pivot.
    const book=r.skin.soles=[];
    for(let i=0;i<2;i++){
      const id='shoe'+i;
      book[i]=[id];
      for(let f=1;f<=4;f++){
        const key='march'+i+'v'+f,t=f/4;
        const L=-16.4+1.6*t,top=6.9-t*6.37;
        tile(r,key,id,0,-18.48,-10.71,7.06,13.21,c=>{
          const wine=blend(c,-15,2,5,-2,[[0,'#745064'],[.33,'#492e3e'],[.56,'#28162c'],[1,'#1c1128']]);
          const toe=blend(c,L,1,1,9,[[0,'#fa9c31'],[.15,'#855570'],[.39,'#43304e'],[1,'#201221']]);
          path(c,'M-5.77 -7.3 Q-1.42 -9.96 3.67 -7.4 L3.57 -.88 L5.3 4.26 L4.7 9.91 L-11.71 9.36 L-10.53 1.17 L-6.63 -1.42Z',wine,1.04);
          path(c,'M-4.91 -6.67 Q-3.3 -8.13 1.28 -7.63 L-.55 -6.96 L-3.4 -6.44 L-3.4 -3.71 L-2.85 -2.11 L-4.7 -2.56Z','#885272');
          path(c,'M-5.49 -7.65 Q-2.13 -8.45 3.52 -7.61',null,1.36,'#ffac34');
          path(c,'M-5.68 -2.68 L-4.97 -7.08 L-2.26 -7.29 L-4.32 -6.34Z','#ffb54d');
          path(c,'M-7.97 .12 Q-4.46 -2.31 -.11 -.94 L-3.46 -.59 L-1.66 1.2 L-5.24 1.76Z','#644769');
          c.save();c.translate(L,top);
          path(c,'M.05 2 Q-.92 -5.22 4.96 -6.14 Q8.59 -6.7 11.31 -4.18 L16.55 -2.63 L18.99 .41 L18.61 3.18 L1.76 4.49Z',toe,1.18);
          path(c,'M.47 -.63 Q.53 -5.07 6.02 -5.68 Q10.49 -5.54 11.53 -3.25 Q7.32 -5.27 4.66 -3.66Z','#ffae43');
          path(c,'M.22 -.31 Q.6 -4.87 5.86 -5.37 L3.71 -4.69 L1.74 -2.27Z','#fff39b');
          const h=3.49+6.23*t;
          const d='M.03 .34 Q1.29 -1.81 6.41 -1.75 Q9.17 -1.95 11.88 1.37 L13.17 4.53 L17.5 4.65 L19.13 2.18 L19.76 '+(h-.38)+' Q17.84 '+(h+1.87)+' 13.08 '+h+' L12.05 '+(h-1.36)+' L10.27 '+h+' L2.37 '+h+' Q-.28 '+(h-.58)+' .03 .34Z';
          const shape=path(c,d,'#241326',1.17);
          c.clip(shape);
          for(let j=0;j<3;j++){
            const y=.43+j*h*.314;
            path(c,'M.34 '+y+' L11.78 '+(y-.03)+' L12.87 '+(y+.71)+' L.28 '+(y+1.1)+'Z',j?'#533551':'#76516f');
          }
          path(c,'M14.11 4 L18.83 4.58 L18.47 9.22 L16.92 9.22 L16.48 6.81 L14.51 6.9Z','#5a3652');
          c.restore();
        },7.9);
        r.edge[key]=[L,top,L+3,top-5,L+10,top-6,5,-7,5.8,9.2,0,11.38,L+2.44,11.42];
        book[i].push(key);
      }
    }
  }
  function paradeTails(r){
    // Three pieces of the actual coat, all pinned to the same belt.
    // The lining is behind the marching legs, the lapel in front of them.
    tile(r,'flap','flap',0,-15.6,-4.8,14.87,34.98,c=>{
      const gold=blend(c,-8,6,6,31,[[0,'#ffb438'],[.38,'#e6902a'],[1,'#774032']]);
      path(c,'M-2.7 -3 Q-13.63 6.72 -13.13 13.85 L-9.16 10.77 Q-7.86 22.09 -4.87 29.63 Q.77 32.77 8.82 33.25 L4.65 29.17 L12.55 29.07 Q9.73 21.32 12.06 6.41 L6.98 -3.1Z',gold,.98);
      path(c,'M-.32 -2 Q-6.37 5.57 -7.88 8.68 L-7.91 7.03 L-11.21 9.89 Q-7.68 3.32 -.32 -2Z','#75152d',.56);
      path(c,'M-6.14 8.84 Q-5.22 21.58 .77 28.47 L-2.29 26.31 L6.34 32.09 L3.7 28.29 L11.52 28.45 Q8.83 16.61 11 4.35 L5.73 -.67Z','#37122c');
      path(c,'M-1.6 9.65 Q-1.33 22.11 6.89 27.1 L3.09 26.32 L-.69 18.37 L-2.53 17.4Z','#591431');
    });
    r.edge.flap=[-3,-3,-14,14,-5,30,9,33.7,13,29,12,2];
    tile(r,'back','back',0,-3.96,-5.86,40.5,26.99,c=>{
      const red=blend(c,4,0,31,19,[[0,'#711128'],[.56,'#db1e38'],[.81,'#b41f36'],[1,'#68132f']]);
      const gold=blend(c,2,1,39,14,[[0,'#ff8b23'],[.42,'#ffbd42'],[1,'#b14923']]);
      path(c,'M-2 -3.97 L6.51 -3.75 C12.06 2.82 19.13 3.48 25.56 2.75 Q36.48 1.33 38.41 10.52 L34.38 9.54 Q37.49 14.19 34.54 21.92 Q31.27 15.45 27.18 15.66 C28.49 19.25 24.44 21.6 24.91 24.68 C11.86 21.31 4.27 13.06 -2 -3.97Z',red,1.2);
      path(c,'M1.32 -.69 Q8.4 7.42 21.06 9.36 Q31.28 10.73 34.76 18.29 L34.47 20.48 Q30.17 13.23 21.26 12.44 Q9.9 11.88 5.81 6.63Z',gold,.36);
      path(c,'M5.24 5.96 Q10.41 11.71 20.85 12.72 Q26.11 13.58 28.87 14.79 L26.19 14.63 Q27.37 18.71 24.26 23.97 Q14.89 19.01 10.39 12.78 L16.74 16.87 L11.93 12.82Z','#46112c');
      path(c,'M9.12 -.79 Q16.41 5.16 27.68 3.96 Q34.76 3.48 36.88 9.32 L34.22 7.83 L35.06 9.64 Q30.07 6.38 27.36 6.38 L30.04 7.62 Q17.18 7.63 9.12 -.79Z','#de3142');
      path(c,'M9.41 4.71 Q17.59 8.59 24.69 8.58 Q21.64 9.31 19.46 8.92 Q13.34 8.26 9.41 4.71Z','#ff6640');
    },8.15);
    r.edge.back=[-2,-4,6,-4,32,1,39,8,35,22,25,25,18,24,7,17];
    tile(r,'coat','coat',0,-2.61,-4.67,33.73,37.28,c=>{
      const gold=blend(c,0,3,23,36,[[0,'#ffe760'],[.44,'#ff9b17'],[1,'#b55028']]);
      const navy=blend(c,6,8,19,18,[[0,'#211635'],[.41,'#38294e'],[1,'#1c1128']]);
      path(c,'M-1.06 -2.46 L5.25 -2.93 Q10.03 11.1 22.72 21.07 Q31.27 27.79 31.67 34.69 Q25.05 28.23 12.46 28.65 Q5.56 20.05 -1.06 -2.46Z',gold,1.23);
      path(c,'M.87 -.63 L4.9 -2.26 Q11.15 12.94 23.54 22.79 Q28.74 27.42 29.68 31.71 Q24.82 25.31 13.56 26.21 Q6.33 15.76 .87 -.63Z',navy,.53);
      path(c,'M3.08 1.43 Q5.84 11.69 13.77 21.52 L11.02 16.02 L15.36 20.22 Q10.73 15.07 3.08 1.43Z','#4f395f');
      path(c,'M-1.1 -1.44 L.73 -.67 Q5.36 16.62 12.94 27.12 Q5.58 18.16 -1.1 -1.44Z','#ffde57');
      for(const [x,y] of [[6.51,11.67],[11.26,17.92]]){
        oval(c,x,y,1.42,1.73,'#dc821f',.55);
        oval(c,x-.46,y-.46,.74,.91,'#ffe86c');
      }
    },8.53);
    r.edge.coat=[-1,-3,6,-3,24,21,32,30,32,35,12,29,6,17];
  }
  suit(25,{head:1.097,neck:[-2.09,1.34],body:1.292,arm:[1.21,.954],leg:[1.02,1.12],wrist:1.005,hip:1.16,rise:1.75,foot:1.074,sole:.94,
    alter({size,b}){
      size('guard0',1.31);size('guard1',1.32);
      b.upper0.x+=2.05;b.upper1.x-=2.68;b.upper1.y-=2.08;b.upper0.y-=2.61;
      b.back.y=.03;b.flap.y=-.83;
    },
    order(row,move){
      move('flap','hips',false);
      move('back','hips',false);
      for(const id of ['upper0','mark_upper0','mark_fore0'])move(id,'chest',false);
      move('guard0','chest',true);move('guard1','chest',true);
    }
  },r=>{
    paradeTails(r);paradeBlade(r);marchBoots(r);
    uniform(r,i=>({width:[4.53,4.98,3.55,3.99,3.27],paint:i?P.parade:P.dusk,line:.82,decoration(a,b){
      b.extra=5.1;b.decor=braid;
      a.inner=(c,o)=>{path(c,'M-3.42 4.81 Q-1.42 7.37 -2.37 8.44 L-3.22 7.45Z',P.parade[1]);};
    }}),i=>plainLeg(i,[5.24,5.13,4.1,3.96,3.63],i?P.parade:P.dusk,4.56,2.52,P.dusk,(a,b)=>{
      a.inner=(c,o)=>{path(c,'M-4.9 1.4 L-3.39 2.52 L-3.87 8.14 L-3.22 14.14 L-4.5 13.53Z',P.gold[2]);};
      b.cuff.paint=(c,y,r,h)=>{band(c,y,r,h,P.dusk,.66,false);band(c,y-1.16,r+.1,1.23,P.gold,.42,false);};
    }));
  });
  function blemish(c,x,y,k,p){
    c.save();c.translate(x,y);c.scale(k,k);
    path(c,'M-1.23 -1.65 Q.3 -2 1.22 -.55 L1.12 1.07 L-.79 .69 L-.56 -.52Z',p[3]);
    path(c,'M-3.54 1.37 Q-3.19 .51 -2.11 1.65 L-2.06 2.75Z',p[4]);
    c.restore();
  }
  // Three sections on one chain. All points live in the weapon frame.
  // The hand holds the first link and only the weighted head trails.
  function butcherHook(r){
    const dark='#452633',edgeGold='#f1ab59',iron='#916368',steel='#bc9282';
    function link(c,x,side){
      c.save();c.translate(x,0);
      if(side){
        const d='M-3.98 -.42 Q-3.54 -1.33 -1.81 -1.21 L2.58 -1.22 Q4.56 -1.18 4.12 .55 L3.79 1.07 L-3.42 1.14 Q-4.46 .44 -3.98 -.42Z';
        path(c,d,dark,.84);
        path(c,'M-3.72 -.78 L1.12 -.77 L2.37 .01 L-2.57 .19Z',iron);
        path(c,'M-3.72 -.78 L-1.11 -.93 L-.38 -.42 L-3.36 -.14Z',edgeGold);
      }else{
        const d='M-1.87 -2.94 L1.41 -2.84 C5.46 -2.66 5.41 2.71 1.53 2.77 L-1.61 2.88 C-5.73 2.78 -5.73 -2.69 -1.87 -2.94Z';
        path(c,d,dark,1.02);
        path(c,'M-3.96 -.04 Q-3.91 -2.72 -.84 -2.51 L2.74 -2.23 L3.52 -1.21 L-.32 -1.07 L-3.24 -.09Z',steel);
        path(c,'M-3.78 -1.01 Q-3.35 -2.73 -.12 -2.54 L-1.15 -1.79Z',edgeGold);
        path(c,'M-2.78 .24 Q-2.51 -.94 -1.2 -1.02 L2.21 -.81 L2.8 .07 L2.04 1.12 L-1.48 1.34Z',ink);
        path(c,'M.73 1.83 L2.64 1.15 L2.18 2.11 L.92 2.28Z',iron);
      }
      c.restore();
    }
    const add=(id,l,t,h,b,fn)=>{
      tile(r,id,'hook',0,l,t,h,b,fn,8);
      r.skin.drivers[id]=id;
    };
    add('hook',-14.14,-4.24,5.63,4.23,c=>{
      link(c,-8.4,false);link(c,-3.3,true);link(c,0,false);
    });
    add('trace',-10.57,-4.28,5.43,4.28,c=>{
      link(c,-5.01,false);link(c,0,true);
    });
    add('barb',-18.7,-8.85,4.88,9.23,c=>{
      const d='M1.16 -1.96 Q-1.25 -1.76 -2.21 -3.26 Q-3.52 -7.51 -7.48 -7.54 C-18.93 -8.13 -20.58 6.59 -10.21 7.59 Q-6.64 8.19 -4.01 4.26 L-8.47 4.93 C-15.31 4.95 -14.27 -3.81 -8.93 -3.45 Q-6.53 -3.31 -5.15 -.67 L-.17 2.16Z';
      path(c,d,'#b48476',1.22);
      path(c,'M-4.24 -5.4 C-11.48 -10.63 -19.71 -.34 -13.27 5.23 Q-9.83 8.04 -5.18 5.77 Q-12.14 7.32 -14.21 1.31 Q-15.31 -3.73 -10.35 -5.19 L-6.88 -5.54Z','#fbd188');
      path(c,'M-4.53 -5.72 L-8.58 -6.68 Q-13.72 -6.28 -15.36 -1.72 L-13.53 -3.56 L-11.27 -4.92Z','#fff2bc');
      path(c,'M-2.06 -2.39 L-5.91 -3.86 L-8.25 -3.74 L-6.89 -3.04 L-5.44 -.63 L-1.27 1.23Z',iron);
      path(c,'M-11.21 4.96 L-7.92 5.52 L-5.67 5.07 L-7.98 6.35Z','#fff4c0');
      oval(c,.4,0,3.35,3.06,iron,.98);oval(c,.37,0,1.56,1.52,dark,.51);
      link(c,0,true);
    });
    r.edge.hook=edge(0,[[0,0,4],[-14.56,0,4.1],[-31.81,0,9.3]]);
    r.edge.trace=edge(0,[[-2.8,0,6.83,3.49]]);
    r.edge.barb=edge(0,[[0,0,4.11],[-9.32,0,8.15,8.03]]);
  }
  function swingHook(f){
    const p=f.p,r=p.hook,v=p.trace,b=p.barb;
    const hand=r.a+PI*.5;
    const toss=f.action==='hook' ? M.gate(f.u,.395,.58)*(1-M.gate(f.u,.74,.96)):0;
    const still=(1-f.fall)*(1-toss);
    const lag=still*(-.29*hand+.079*f.wave-.096*f.swing);
    M.offset(v,r,-13.3,0,r.a+lag);
    M.offset(b,v,-9.45,0,r.a+lag*1.72+.043*f.cycle*still);
    const it=f.gear[0];
    if(it){
      it.tx=b.x-16.46*cos(b.a);it.ty=b.y-16.46*sin(b.a);
    }
  }
  M.swingHook=swingHook;
  suit(26,{head:1.08,neck:[-2.2,-.68],body:1.025,arm:[1.08,1.02],leg:[1.15,1.59],rise:3.98,foot:1.06,sole:.945,
    alter({size,b}){size('flap',1.08,1);b.upper0.x-=2.74;b.upper0.y+=6.74;b.upper1.x-=2.84;b.upper1.y+=1.38;size('guard1',1.13,1.085);},
    order(row){if(row.includes('hook'))row.splice(row.indexOf('hook')+1,0,'trace','barb');}},r=>{
    butcherHook(r);grasp(r,1,P.hideGold,1.51,.91);
    uniform(r,i=>({width:[8.54,8.87,6.93,7.24,5.88],paint:P.hideGold,bare:true,line:1.02,decoration(a,b){
      b.p=.31;a.inner=(c,o)=>blemish(c,1.85,o.l*.51,.98,P.hideGold);
      b.extra=9.18;b.decor=(c,o)=>wrap(c,o.l*.651,7.66,o.l*.595,4,P.tape);
      b.inner=(c,o)=>blemish(c,-.6,o.l*.18,.83,P.hideGold);
    }}),i=>plainLeg(i,[8.01,8.48,7.2,7.64,6.89],i?P.wine:P.coat,8.13,4.41,P.khaki));
  });
  suit(27,{head:1.02,neck:[-1.53,.81],body:1.158,arm:[1.14,1.01],leg:[1.29,2.14],hip:1.16,rise:5.63,foot:1.07,sole:.91,
    alter({size,b}){size('skirt',1.11,1.02);size('flap',1.095,1.128);b.upper0.x-=1.44;b.upper0.y-=3.9;b.upper1.y-=1.06;size('guard1',.973);}},r=>{
    grasp(r,0,P.copperSkin,1.286,.88);grasp(r,1,P.copperSkin,1.312,1.13);
    uniform(r,i=>({width:[8.14,8.59,5.6,6.68,4.68],paint:P.copperSkin,bare:true,line:.93,decoration(a,b){
      b.p=.31;
      b.extra=8.09;b.decor=(c,o)=>riveted(c,o,P.khaki,6.95,7.78);
    }}),i=>({width:[7.09,7.97,5.62,5.53,4.67],paint:P.copperSkin,line:.91,bare:true,decoration(a,b){
      a.inner=(c,o)=>{
        path(c,'M-2.2 6.5 L-.6 4.3 L-1.65 8.22 L-3.21 10.77Z',P.copperSkin[3]);
        path(c,'M-2.75 5.2 L-2.02 3.73 L-2.53 7Z',P.copperSkin[0]);
      };
      cuff(b,6.47,3.4,P.brown,.94);
    }}));
  });
  suit(28,{head:1.021,neck:[-2.71,1.21],body:1.128,arm:[1.073,.966],leg:[1.715,1.293],hip:1.06,rise:4.9,foot:1.013,sole:.9,
    alter({size,b}){size('coat',1.126,1.15);size('flap',1.135,1.04);b.upper0.x+=1.46;b.upper1.y-=.91;}},r=>{
    uniform(r,i=>({width:[7.95,7.55,6.53,7.54,5.95],paint:i?P.scarlet:P.garnet,line:.95,decoration(a,b){
      shift(a,8.48,1.15);b.extra=8.59;
      a.decor=(c,o)=>safety(c,o,.456,7.68,4.23,true);
      b.decor=(c,o)=>{safety(c,o,.566,7.54,5.51,true);roll(c,o.l*.874,7.27,3.8,P.glove);};
    }}),i=>plainLeg(i,[8.56,8.66,7.49,8.6,6.3],i?P.scarlet:P.garnet,8.58,5.51,P.yellow,(a,b)=>{
      b.cuff.paint=(c,y,r,h)=>{band(c,y,r,h,P.yellow,.84,false);band(c,y,r,h*.3,P.cream,.26,false);};
      b.cuff.y=.86;
    }));
  });
  function thorn(c,x,y,k){
    c.save();c.translate(x,y);c.scale(k,k);
    path(c,'M-.21 .36 Q-1.6 -1.58 -.51 -3.48 Q.16 -1.46 2.45 -.57 L1.7 .21Z',P.tights[3],.48);
    path(c,'M-.45 -2.37 L-.53 -1.22 L.58 -.54Z',P.violet[1]);
    c.restore();
  }
  // A knuckle carries the first bend. Each hooked nail trails its own
  // finger. Mirroring the palm must also reverse the curl of the thumb.
  function matriarchHands(r){
    const digits=r.skin.digits=[[],[]],paint=P.rose;
    for(const i of [0,1]){
      const key='hand'+i,flip=i?-1:1,angle=r.arms[i].gripA;
      tile(r,key,key,angle,-5.77,-2.16,5.61,8.29,c=>{
        c.scale(flip,1);
        path(c,'M-2.03 -.36 L-2.01 1.94 Q-3.04 2.76 -3.58 4.94 L-3.04 5.79 L-1.11 6.83 L1.59 6.6 L3.26 5.64 L3.08 3.28 L1.77 1.63 L1.73 -.31',paint[2],.87);
        path(c,'M-3.19 4.51 L-1.49 5.71 L.13 5.22 L.83 6.23 L2.12 5.21 L2.88 5.8 L2.78 4.06 L1.43 1.68 L1 .41 L-.21 3.54Z',paint[3]);
        path(c,'M-1.48 -.61 L-1.38 1.79 L-2.87 3.98 L-1.52 3.84 L-1.7 4.42 L-.39 3.49 L-.95 3.36 L-.38 1.79Z',paint[1]);
        path(c,'M-1.78 2.23 L-2.91 3.87 L-2.3 3.38 L-2.19 3.76 L-1.18 2.7Z',paint[0]);
      },9);
      const sizes=[[0,.18,2.4],[0,4.2,3.8]];
      const design=[
        [-2.57,4.37,58,5.41,7.23,1.04,-24],
        [-.94,5.47,26,5.98,8.72,1.12,-26],
        [1.32,5.21,-12,5.25,8.03,1,-17],
        [2.28,3.67,-57,4.79,6.12,.93,21]
      ];
      for(let j=0;j<4;j++){
        const [x,y,a,l,t,k,bend]=design[j],left=j===3?-1:1;
        const id='finger'+i+'_'+j,tip='talon'+i+'_'+j;
        const bone={id,tip,l,t,x:x*flip,y,angle:a*M.D*flip,bend:bend*M.D*flip,side:flip*left};
        digits[i].push(bone);
        const palmX=flip*x-l*sin(bone.angle),palmY=y+l*cos(bone.angle);
        sizes.push([palmX,palmY,1.87],[palmX-t*sin(bone.angle+bone.bend),palmY+t*cos(bone.angle+bone.bend),1.85]);
        tile(r,id,key,0,-3.3,-1.91,3.18,l+2.21,c=>{
          c.scale(k*bone.side,l/5.78);
          const d='M-1.38 -.31 Q-1.63 .47 -1.78 2.17 L-1.39 3.08 Q-1.57 6.97 -.05 7.07 Q1.29 6.97 1.34 5.72 L1.02 2.67 Q1.53 1.36 1.23 .36 L.89 -.74';
          path(c,d,paint[2],.82);
          path(c,'M.3 1.13 L.78 .78 L.67 2.54 L.96 5.89 L-.12 6.43 L-.61 3.35 L-.13 3.62 L-.16 2.91 L-.9 2.43 L.27 2.62Z',paint[3]);
          path(c,'M-1.57 2.04 L-.98 .14 L-.03 .6 L-.72 1.23 L-.57 2.02Z',paint[1]);
          path(c,'M-1.03 4.36 L-.74 3.44 L-.18 5.42 L-1.16 5.53Z',paint[1]);
        },10);
        tile(r,tip,key,0,-4.42,-1.81,4.94,t+1.49,c=>{
          c.scale(bone.side*k,t/8.2);
          path(c,'M-1.34 .15 Q-.41 -.58 .94 -.19 C1.92 1.49 -.41 3.16 2.91 8.29 Q-2.64 6.13 -1.34 .15Z','#82a41d',.87);
          path(c,'M-.91 .84 L.66 .17 Q-.09 1.74 .29 4.4 L1.54 6.82 Q-1.68 4.6 -.91 .84Z','#ceea23');
          path(c,'M-1.07 .74 L-.31 .42 L-.66 3.01 L-.08 4.83 Q-1.63 3.07 -1.07 .74Z','#fff69c');
          path(c,'M-1.23 .18 L-.01 -.16 L.87 .08',null,.52,paint[4]);
        },11);
        r.skin.drivers[id]=id;r.skin.drivers[tip]=tip;
        r.edge[id]=edge(0,[[0,.61,1.95],[0,l-.44,1.91]]);
        r.edge[tip]=edge(0,[[0,.64,1.93],[0,t*.55,1.6],[2.91*bone.side*k,t,.61]]);
      }
      r.edge[key]=edge(angle,sizes);
    }
  }
  function claws(f){
    const r=f.rig,p=f.p;
    for(let i=0;i<2;i++){
      const m=p['hand'+i],a=m.a+r.arms[i].gripA,x=cos(a),y=sin(a);
      const jolt=f.action==='attack'?M.gate(f.u,.22,.46)*(1-M.gate(f.u,.68,.94)):0;
      const rain=f.action==='rain'||f.action==='brood';
      const open=rain?M.gate(f.u,.31,.57)*(1-M.gate(f.u,.77,.94)):0;
      for(let j=0;j<4;j++){
        const b=r.skin.digits[i][j],h=p[b.id],v=p[b.tip];
        const rise=M.gate(f.u,.448+j*.025,.63+j*.022)*(1-M.gate(f.u,.73,.996));
        const tendril=.071*sin(f.breathPhase-.59*j+i*1.5)+.095*f.drive*sin(f.phase*M.TAU+i*PI-.47*j);
        const load=.09+.74*f.fall+jolt*(rise*.97-.25)+.43*open;
        const close=(.5-j*.061)*load;
        M.write(h,m.x+b.x*x-b.y*y,m.y+b.x*y+b.y*x,a+b.angle*.97+b.side*(tendril-close));
        M.offset(v,h,0,b.l,h.a+b.bend-b.side*(.56*load+.58*tendril));
      }
    }
  }
  M.claws=claws;
  suit(29,{head:1.064,body:1.128,neck:[-2.85,.29],arm:[1.295,1.097],leg:[1.285,1.221],rise:5.54,foot:1.174,sole:.937,wrist:1.03,
    alter({size,b}){size('sacs',1.27);size('skirt',1.21,1.058);size('back',1.44,1.21);b.upper0.y-=1.84;b.upper1.y-=1.83;},
    order(row,move){
      move('sacs','mark_fore1',true);
      for(const i of [0,1]){
        const j=row.indexOf('hand'+i);
        if(j>=0){
          const bones=[];
          for(let d=0;d<4;d++)bones.push('finger'+i+'_'+d,'talon'+i+'_'+d);
          row.splice(j,0,...bones);
        }
      }
    }},r=>{
    matriarchHands(r);
    uniform(r,i=>({width:[3.28,3.13,2.1,2.63,1.74],paint:P.rose,bare:true,line:.68,decoration(a,b){
      a.inner=(c,o)=>{path(c,'M.12 8.44 L.55 5.19 L1.29 6.42 L1.82 5.04 L1.39 9.18Z',P.rose[3]);};
      b.extra=3.79;b.decor=(c,o)=>{
        band(c,o.l*.592,2.96,6.13,P.tights,.65,false);
        roll(c,o.l*.373,3.22,2.18,P.violet,.57);
        band(c,o.l*.824,2.61,1.91,P.tights,.57,false);
      };
    }}),i=>plainLeg(i,[4.47,4.51,3.09,3.44,2.27],i?P.tights:P.plum,3.66,2.38,P.violet,(a,b)=>{
      b.extra=5.17;b.decor=(c,o)=>{roll(c,o.l*.48,3.66,3.18,P.tights);thorn(c,2.5,o.l*.29,.75);};
    }));
  });
  // Each heavy glove has a rigid light strip protected by the same
  // dark knuckle guard as the glove, with the piston ring further up.
  function piston(c,o){
    const y=o.l*.685;
    c.save();c.translate(0,y);
    band(c,-4.16,12.72,4.68,P.armour,.93,false);
    band(c,1.57,12.97,10.48,P.jet,1.15,false);
    band(c,2.41,12.48,6.31,P.brine,.59,false);
    path(c,'M-8.8 4.81 L-8.12 -.23 Q-.68 -1.8 8.52 -.15 L8.1 4.31Z',P.aqua[4],.69);
    for(let i=0;i<5;i++){
      const x=-6.66+i*3.23;
      c.save();c.translate(x,.27+.011*x*x);
      path(c,'M-1.1 .23 L1.31 -.19 L.85 3.48 L-1.23 3.72Z',P.aqua[1]);
      path(c,'M-1.1 .64 L1.35 .14 L1.23 1.52 L-1.22 1.96Z','#deffff');c.restore();
    }
    band(c,6.23,13.43,3.74,P.brine,.98,false);
    oval(c,-10.54,1.54,1.11,1.22,P.brine[1],.45);
    c.restore();
  }
  suit(30,{head:1.054,neck:[-1.75,1.84],body:1.071,arm:[.933,.973],leg:[1.281,1.19],rise:3.64,foot:1.087,wrist:1,hip:1.127,
    alter({b,size,length}){
      length('fore0',.85);length('hand0',.904);
      b.upper0.x-=3.63;b.upper0.y-=3.12;b.upper1.y+=2.72;
      size('guard0',1.112,1.025);size('guard1',.941);size('pad0',1.217);size('pad1',1.219);
    }},r=>{
    uniform(r,i=>({width:[12.37,12.93,9.77,12.16,10.88],paint:P.glacier,bare:true,line:1.18,decoration(a,b){
      b.p=.31;
      b.extra=14.32;b.decor=piston;
    }}),i=>plainLeg(i,[10.29,10.35,8.03,8.78,7.01],i?P.jet:P.carbon,8.39,4.22,P.armour,(a,b)=>{
      b.extra=10.62;b.decor=(c,o)=>{plate(c,o.l*.45,8.7,10.6,P.brine);};
    }));
  });
  function graft(c,o,y,t,k){
    c.save();c.translate(0,y);c.rotate(t);c.scale(k,k);
    path(c,'M-9.83 .46 Q-6.82 -1.11 -1.11 -.96 L.22 -.44 Q5.86 -.71 9.46 1.03',null,1.13,P.forge[4]);
    path(c,'M-7.22 1 Q-2.74 .17 -1.82 .55 L.57 .17 L6.54 .93',null,.51,P.forge[1]);
    for(let i=-2;i<=2;i++){
      const x=i*3.03,y=.035*x*x-.53;
      c.save();c.translate(x,y);c.rotate(x*.077+(i&1?-.22:.25));
      path(c,'M-.4 1.35 L-.25 -1.72 L.41 -1.47 L.28 1.55Z',P.coat[5],.25);
      path(c,'M-.44 -.56 L-.31 -1.37 L.1 -1.3 L.14 -.58Z',P.steel[1]);c.restore();
    }
    c.restore();
  }
  suit(31,{head:1.073,neck:[-2.45,-.27],body:1.087,arm:[1.112,1.107],leg:[1.13,1.301],rise:3.11,foot:1.004,sole:.92,wrist:1.083,
    alter({b,size}){b.upper0.x-=1.53;b.upper0.y-=3.61;b.upper1.x-=1.84;size('core',1.06);size('guard1',1.072);},
    order(row,move){move('hand1','head',false);}},r=>{
    uniform(r,i=>({width:[10.31,10.79,7.01,9.26,6.43],paint:P.forge,bare:true,line:1.03,decoration(a,b){
      b.p=.31;a.inner=(c,o)=>graft(c,o,o.l*.16,i?.13:-.11,.98);
      b.inner=(c,o)=>graft(c,o,o.l*.29,i?-.19:.31,.93);
      b.extra=10.35;b.decor=(c,o)=>riveted(c,o,P.khaki,8.8,6.14);
    }}),i=>plainLeg(i,[8.63,9.24,7.49,7.42,6.18],i?P.coal:P.coat,0,0,P.khaki,(a,b)=>{
      a.inner=(c,o)=>{
        path(c,'M4.6 6.4 L6.23 3.91 L5.87 6.42 L7.1 7.5 L4.16 9.37Z',P.coat[5]);
        path(c,'M5.28 6 Q5.93 5 5.47 7.31 L4.43 8.27Z',P.khaki[1]);
      };
    }));
  });
  Object.assign(M,{patterns,fitClothes,tailor,tailorOrder,curvedHem});
})(window);