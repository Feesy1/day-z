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
    if(r.num===5||r.num===10){
      // A wrist which holds a headset or bucket passes in front of it.
      // Keep the outside ink behind the arm but over the head.
      for(const id of ['i_hand1','mark_upper1','upper1','mark_fore1'])move(id,'hand1',false);
    }
    if(r.num===12){
      for(const id of ['i_hand0','upper0','mark_fore0','hand0'])move(id,'i_hand1',false);
      for(const id of ['i_hand1','upper1','mark_fore1'])move(id,'hand1',false);
    }
    tweaks[r.num]?.order?.(row,move);
  }
  // A sweatshirt is gathered at the waist even on the deep forward
  // crouch. Leave room inside the hem for both legs and the waistband.
  function deckHand(r){
    const [rim,light,base,dark,shade,deep]=P.olive;
    // The tips share a plane in the supporting pose. The heel of the hand
    // continues into the wrist band on the opposite side of the joint.
    tile(r,'hand0','hand0',0,-16,-4.88,7.96,12.76,c=>{
      path(c,'M-3.63 -1.65 Q-4.1 .72 -8.13 2.81 L-12.86 5.35 L-14.54 7.79 Q-15.67 10.1 -13.1 10.18 Q-12.48 10.32 -11.12 8.67 L-9.86 7.73 L-11 9.46 Q-11.81 11.91 -9.13 11.49 Q-7.61 11.03 -6.17 8.92 L-4.25 7.95 L-4.63 9.87 Q-4.82 12 -2.63 11.57 Q-1.42 11.59 -.9 9.56 L.59 6.79 L1.88 7.31 L3.07 9.58 Q4.31 11.67 6.05 10.6 Q7.31 9.48 5.56 7.46 L4.62 4.86 L2.97 1.71 L2 -2.59Z',base,1.22);
      path(c,'M-3.71 -.42 Q-4.33 1.12 -7.88 3.42 L-12.56 5.83 L-14.36 8.53 L-12.18 8 L-10.14 6.51 L-6.64 5.08 L-8.74 7.15 L-5.86 5.35 L-3.78 4.53 L-4.43 5.81 L-2.14 5.6 L-.1 2.56 L-1.58 2.65 L.01 -.77Z',light);
      path(c,'M-13.66 7.23 L-12.41 5.98 L-8.02 3.7 L-10.2 5.47Z M-5.83 3.7 L-4 1.46 L-2.62 1.85Z M-10.17 10.08 L-9 8.72 L-7.03 7.83 L-8.85 9.67Z',rim);
      path(c,'M-12.27 8.13 L-9.28 6.59 L-7.91 5.73 L-9.66 7.77 L-11.02 8.03 L-12.64 9.69 L-13.84 9.31Z M-8.21 9.67 L-6.51 7.94 L-3.41 6.75 L-1.91 5.06 L-2.79 7.06 L-3.78 7.48 L-5.83 8.31 L-7.77 10.19 L-9.9 11.06Z M-1.18 9.08 L.2 5.83 L1.63 5.24 L2.85 6.15 L4.34 8.96 L5.87 9.85 L4.69 10.39 L3.59 9.3 L2.32 6.92 L.37 6.26 L-1.14 9.46 L-2.79 11.24 L-4.11 10.74Z',dark);
      path(c,'M-.32 .1 L2.1 -.81 L3.57 4.31 L2.46 3.81 L2.66 4.85 L-.36 3.37 L-2.71 4.2 L-1.23 2.14 L-2.57 2.26Z',shade);
      path(c,'M-5.17 4.04 L-3.86 3.32 L-4.31 4.28Z M-.41 4.96 L-1.29 6.53 L-1.71 5.72Z',deep);
      path(c,'M-4.51 -.74 Q-3.92 -3.48 -2.97 -3.77 L2.73 -1.83 L3.05 .52 Q1.29 1.01 -4.51 -.74Z',P.tape[2],.72);
      path(c,'M-4.12 -.92 L-3.17 -3.47 L1.44 -1.95 L-1.87 -2.11 L-2.91 -.79Z',P.tape[0]);
    },8.7);
    r.edge.hand0=edge(0,[[0,0,3.8],[-11.47,7.96,3.62,2.38],[-8.9,9.52,2.69,2.46],[-2.63,9.61,2.22,2.55],[4.12,8.35,2.67,3.18],[-3.4,4.52,8.21,3.31]]);
  }
  function hoodie(r){
    const id='yoke';
    tile(r,id,'hips',0,-12.1,-11,13.1,5.9,c=>{
      path(c,'M-9.14 -7.3 Q-.4 -11.2 7.1 -7.7 L10.4 -6.3 L9.17 -5.2 Q12.22 -3.1 11.6 .1 L10.23 -.26 L10.3 2.26 Q.17 4.43 -10 1.1 Q-10.27 -2.02 -8.7 -3.27Z',P.teal[3],.93);
      path(c,'M-8 -4.7 L7.5 -6.6 L9 -5.5 L4.6 -4.8 Q10.91 -2.29 11.24 -.47 Q5.4 -3.2 .4 -1.35 L2.1 -2.56 L-7.5 -2.18Z',P.teal[2]);
      path(c,'M-6.02 .4 Q1.6 -2.6 9.84 .16 L9.97 1.78 L-4.77 2.31Z',P.teal[4]);
      path(c,'M7.1 -4.54 L9.86 -3.5 L10.71 -2.24Z',P.teal[1]);
    });
    r.edge[id]=edge(0,[[0,-2.62,11.67,6.35]]);
  }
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
    const p=r.num===10?P.blue:skin?P.olive:swatch('ffbf55 626592 373561 272441 1d1636 100c22');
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
  function dockPalm(r,p,k=1,side=1){
    const id='hand'+side,dir=r.arms[side].gripA;
    const [rim,light,base,dark,shade,deep]=p;
    const book=(r.skin.grasps||(r.skin.grasps={}))[id]=[];
    const xy=(...u)=>u.join(' ');
    for(let frame=0;frame<5;frame++){
      const t=frame*.25,key=frame===1?id:id+'_'+frame;
      const joints=[];
      tile(r,key,id,dir,-10.71*k,-2.36*k,10.22*k,17.92*k,c=>{
        c.scale(k,k);
        // Keep the brush open across the wrist, blending the knuckle
        // marks into the highlights already carried by the arm mesh.
        const palm='M-2.95 -.91 Q-2.86 .68 -4.7 2.67 Q-6.49 4.52 -6.13 7.21 L-4.25 8.86 L1.21 9.84 L5.87 8.24 Q6.57 6.26 4.08 2.35 Q2.77 .91 2.85 -.81';
        path(c,palm,blend(c,0,1.58,2.4,8.85,[[0,base],[.59,base],[.81,dark],[1,shade]]),1.42);
        for(let i=3;i>=0;i--){
          const q=M.gate(t,.016*i,.92+.026*i);
          const x=[-3.98,-.87,2.2,4.59][i]-(i-1)*.19*q;
          const y=[6.96,7.18,7.21,6.52][i];
          const w=[1.89,1.85,1.73,1.54][i];
          const h=([7.37,8.24,7.46,6.18][i]-[2.62,3.54,3.4,2.67][i]*q);
          const a=[.214,.062,-.158,-.28][i]+q*(.12+.05*i);
          c.save();c.translate(x,y);c.rotate(a);c.scale(w/2,h/8.32);
          const dx=-.86-q*1.03;
          const proto='M-1.11 -1.32 Q-2.06 .15 -1.85 2.28 L'+xy(dx-.82,4.83)+
            ' C'+xy(dx-.9,6.62,dx-1.98,7.43,dx-.71,8.06)+
            ' C'+xy(dx+1.01,8.91,dx+2.72,7.18,dx+2.86,5.08)+
            ' Q2.33 1.69 1.76 -.67Z';
          path(c,proto,i===3?dark:base,i===0?1.32:1.04);
          const sid=i===0?light:i===3?base:dark;
          path(c,'M-1.07 .42 Q-1.52 2.67 '+xy(dx+.11,4.85)+' L'+xy(dx-.36,7.35,dx+.86,6.77,dx+.91,4.99)+
            ' Q-.17 2.51 .41 1.47Z',sid);
          path(c,'M1.16 .51 Q1.81 2.34 '+xy(dx+2.18,4.91)+' Q'+xy(dx+1.73,7.96,dx+.21,7.61)+
            ' L'+xy(dx+.77,6.67,dx+.56,6.29,dx+1.1,5.28)+' L.32 3.11 L.83 3.43Z',i===3?shade:dark);
          path(c,'M'+xy(dx-.24,6.65,dx+.32,6.12,dx+1.18,6.69,dx+.74,7.36,dx-.46,7.63)+'Z',shade);
          path(c,'M-.91 3.88 Q-.51 3.29 .73 3.54 L.21 3.83Z',dark);
          c.restore();
        }
        // A broad span across the knuckles obscures the finger roots.
        path(c,'M-5.31 4.68 L-4.44 3.32 L3.56 2.71 Q5.08 4.11 5.49 6.2 L5.77 7.11 L4.17 6.54 L3.41 7.52 L2.1 7.05 L1.27 7.91 L.32 7.59 L-.78 7.28 L-2.13 7.84 L-3.73 7.16 L-5.21 8.35 L-5.6 6.62Z',base);
        path(c,'M-3.94 3.71 Q-2.13 1.42 -2.37 -.63 L-.73 -.18 L.36 1.7 L-.7 1.56 L1.22 3.61 L.33 3.39 L1.44 5.18 L-1.83 3.27 L-3.37 5.56Z',light);
        path(c,'M1.61 .63 Q1.91 2.06 3.67 3.03 L3.91 5.13 L2.69 4.54 L3.87 6.24 L2.24 5.53 L2.46 2.94 L1.02 2.25Z',dark);
        path(c,'M-2.52 5.73 L-3.84 8.39 L-4.22 6.98 L-5.32 7.13 L-5.04 5.44Z',light);
        path(c,'M-1.61 5.29 L.38 5.68 L-1.11 6.18 L-.88 7.02 L-2.17 6.16Z M.12 3.6 L.43 3.62 L1.49 4.77Z',dark);
        // Opposable thumb tucks into the palm at impact.
        const left=-8.51+2.15*t,tip=10.72-1.76*t;
        const thumb='M-2.87 .86 Q-3.49 2.12 -5.44 3.53 C'+xy(-7.74+1.71*t,4.74,left+.19,5.08,left,7.53)+
          ' Q'+xy(left-.58,tip-.21,left+.78,tip)+
          ' Q'+xy(left+2.73,tip+.59,left+3.09,tip-1.17)+' L-4.76 7.4 L-3.2 6.48';
        path(c,thumb,base,1.37);
        path(c,'M-3.21 2.21 Q'+xy(left+.08,5.09,left+.62,8.87-1.62*t)+' L'+xy(left+1.75,7.04-1.16*t,left+2.36,6.72-1.22*t)+' L-1.42 2.05Z',light);
        path(c,'M-3.56 2.42 Q'+xy(left+.51,5.21,left+.56,7.56-.95*t)+' L'+xy(left+1.48,5.76-.86*t,-4.71,3.86)+'Z',rim);
        path(c,'M-3.27 6.39 L-4.31 7.74 L'+xy(left+2.49,tip-1.02,left+1.1,tip-.55,left+1.59,tip-2.28)+'Z',dark);
        path(c,'M-3.71 5.27 L-4.79 5.48 L-5.04 4.73Z',shade);
      },8.34);
      joints.push([0,0,3.28*k],[0,5.14*k,6.72*k,4.13*k],[-6.34*k,7.57*k,2.96*k,3.76*k],
        [0,(11.17-2.11*t)*k,(7.39-1.11*t)*k,(5.62-1.49*t)*k]);
      r.edge[key]=edge(dir,joints);book.push(key);
    }
  }
  function shop(r,kind){
    const electric=kind===1,porter=kind===3,medic=kind===4;
    if(electric){reaching(r,P.sick,1.144,51.4);dockPalm(r,P.sick,1.092);}
    if(porter){reaching(r,P.ash,1.082,37);dockPalm(r,P.ash,1.043);}
    if(medic){dockPalm(r,P.olive,1.072,0);dockPalm(r,P.olive,.974,1);}
    uniform(r,i=>{
      const skin=electric?P.sick:medic?P.olive:P.ash;
      return {width:electric?[4.75,5.08,4.07,4.07,3.13]:medic?[5.42,5.6,4.24,4.79,3.55]:[4.63,4.22,3.33,3.86,2.99],
        paint:skin,bare:true,line:.87,
        decoration(a,b){
          const radius=electric?6.07:porter?5.91:6.42;
          a.a=radius*.963;a.m=radius*.968;
          const body=electric?P.shirt:porter?P.navy:P.scarlet;
          a.fabric={body,hem:electric&&i?P.cuff:body,rip:porter,stripe:electric,
            end:porter?-.466:electric&&!i?-.112:medic?-.18:-.146};
          if(i)a.layer=(c,o)=>drawBadge(c,electric?'bolt':medic?'medic':'star',0,o.l*.055,.554*radius);
          if(medic&&!i){
            b.extra=5.59;
            b.decor=(c,o)=>wrap(c,o.l*.52,5.1,o.l*.94,4);
          }
          if(porter&&i)b.inner=(c,o)=>{path(c,'M.52 3.78 L1.14 5.79 L.35 5.2Z',skin[4]);};
        }};
    },i=>plainLeg(i,electric?[7.16,7.52,6.01,6.39,4.62]:medic?[6.76,6.97,5.71,5.2,4.65]:[6.68,6.97,5.51,5.76,4.81],
      electric?(i?P.denim:P.ocean):medic?(i?P.khaki:P.umber):(i?P.pant:P.plum),
      electric?6.46:medic?6.42:5.76,electric?5.19:4.85,medic?P.umber:electric?P.steel:P.cuff,(a,b)=>{
        if(electric||porter){
          b.cuff.y=.826;b.cuff.bias=.49;
          b.cuff.h*=1.046;
        }
        if(electric&&!i){
          a.layer=(c,o)=>hole(c,-.47,o.l*.735,3.45);
        }
        if(medic&&!i){
          b.trim=.42;b.cuff=null;b.extra=6.3;
          b.decor=(c,o)=>{wrap(c,o.l*.67,5.36,o.l*.89,3);roll(c,o.l*.18,5.93,3.85,P.umber);};
        }
      }));
  }
  suit(1,{neck:[-3.5,.9],rise:2.4,head:1.094,body:1.295,arm:[1.045,1.19],leg:[1.38,1.21],foot:1.027,sole:.961,wrist:.997,alter({b,length}){b.upper0.x+=2.63;b.upper1.x+=2.36;b.upper1.y-=.91;length('fore0',.899);length('hand0',.872);length('hand1',.937);}},r=>shop(r,1));
  suit(3,{neck:[-2.85,.45],rise:1.7,head:1.105,body:1.233,arm:[1.18,.932],leg:[1.286,1.174],foot:1.109,sole:.94,wrist:.996,alter({b}){b.upper1.x+=1.03;b.upper1.y-=1.1;}},r=>shop(r,3));
  suit(4,{neck:[-3.04,-.43],rise:2.56,head:1.171,body:1.302,arm:[1.179,1.102],leg:[1.61,.91],foot:1.111,sole:.95,wrist:.95,alter({b,length}){b.upper1.x-=2.38;b.upper1.y-=.91;length('fore1',.869);b.upper0.y-=1.42;}},r=>shop(r,4));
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
  function rolledTop(a,p,r,h,trim,sleeveBadge='',stripe=false){
    shift(a,r,1.43);a.covered=true;
    a.extraTop=max(a.extraTop||0,a.l*.78+.7);
    a.layer=(c,o)=>{
      sleeve(c,r,o.l*.86,p,sleeveBadge,false,stripe);
      roll(c,o.l*.76,r+.25,h,trim,.79);
    };
  }
  function patchOnSleeve(c,x,y,r){
    c.save();c.translate(x,y);c.scale(r/10,r/10);
    oval(c,0,0,9.3,9.3,'#b54732',1.8);
    oval(c,0,0,7.68,7.8,'#efd198');
    path(c,'M-4.51 -1 L2 -5 L.7 0 L6 2 L-2 5 L.18 1.8Z','#bf3023');
    c.restore();
  }
  suit(5,{neck:[-3.85,1.01],head:1.164,body:1.184,rise:3.16,leg:[1.415,1.241],foot:1.027,arm:[1.02,1.23],sole:.942,wrist:.91,alter({b,length}){b.upper1.x-=3.24;b.upper1.y+=2.32;b.upper0.x+=2.61;b.upper0.y-=.87;length('fore1',.883);length('hand1',1.546);length('hand0',1.151);}},r=>{
    uniform(r,i=>({width:[6.9,6.54,4.74,5.17,3.86],paint:P.olive,bare:true,line:.93,
      decoration(a,b){
        if(i){
          a.a=5.56;a.m=5.89;a.fabric={body:P.pant,hem:P.cuff,end:-.288};
        }else a.fabric={body:P.pant,hem:P.cuff,end:-.154};
        if(i)b.inner=(c,o)=>{path(c,'M.35 .98 L1.33 1.83 L1.95 .37 L2.2 3.57 L.05 3Z',P.olive[3]);};
      }}),i=>plainLeg(i,[8.22,8.05,6.92,6.58,5.3],i?P.pant:P.plum,7.23,5.62,P.plum));
    brace(r,1,P.olive,7.63);scoopHand(r,0,true);
  });
  suit(6,{neck:[-2.98,.49],head:1.113,body:1.322,arm:[1.488,1.017],leg:[1.294,1.137],rise:2.63,foot:1.08,sole:.94,wrist:.92,alter({b}){b.upper0.y-=1.85;b.upper1.y+=1.3;}},r=>{
    uniform(r,i=>({width:[4.62,4.59,3.58,3.89,2.76],paint:P.sick,bare:true,line:.8,
      decoration(a,b){
        a.a=5.01;a.m=5.16;a.fabric={body:P.cream,hem:P.cream,end:-.276};
        if(i)a.layer=c=>{
          oval(c,.44,.62,2.19,2.22,'#1abacc',.39);
          path(c,'M-1.1 .41 L1.1 -.59 L1.34 .54 L-.42 1.43Z','#cdffef');
        };
        b.extra=5.4;b.decor=(c,o)=>roll(c,o.l*.94,4.69,4.19,P.glove);
      }}),i=>plainLeg(i,[6.7,6.2,5.45,5.54,4.53],i?P.denim:P.ocean,6.15,4.74,P.pant,(a,b)=>{
        if(!i){a.layer=(c,o)=>hole(c,-1.08,o.l*.89,3.19);}
      }));
    scoopHand(r,0,false);scoopHand(r,1,false);
  });
  suit(8,{neck:[-4.5,.4],head:1.125,body:1.16,arm:[1.546,.956],leg:[1.27,1.113],rise:2.63,foot:.98,sole:.89,wrist:.865,
    alter({b,length}){
      b.upper1.x-=2.56;b.upper1.y-=4.36;b.upper0.x-=1.45;b.upper0.y-=7.15;
      b.thigh1.y-=3.57;b.thigh0.x-=2.46;length('shoe1',1.319);
    },
    order(row,move){
      row.splice(row.indexOf('hips'),0,'yoke');
      for(const id of ['thigh1','mark_thigh1','mark_calf1','shoe1','pad1'])move(id,'streamer',false);
    }
  },r=>{
    deckHand(r);hoodie(r);grasp(r,1,P.sick,1.06,1.19);
    tile(r,'pad0','pad0',0,-5.17,-5.87,5.51,5.28,c=>{
      path(c,'M-4.1 -3.76 Q-1.6 -6.03 2.45 -3.94 L4.49 -.93 L2.9 3.37 Q-1.46 5.85 -4 1.81Z',P.plum[3],.71);
      path(c,'M-3.85 -3.33 Q-.94 -5.38 2.55 -2.94 L.26 -3.07 L1.51 -1.87 L-3.45 -1.96Z','#96555d');
      path(c,'M-3.67 -3.31 Q-2.67 -4.46 -.39 -4.05 L-2.11 -3.7 L-3.38 -2.58Z',P.ash[1]);
      path(c,'M2.82 -1.86 L4.14 -.8 L2.4 3.07 L.7 3.68 L2.34 1.63 L1.43 1.53Z',P.plum[4]);
    });
    r.edge.pad0=edge(0,[[0,0,4.85]]);
    uniform(r,i=>({width:[4.41,4.87,3.43,3.71,2.89],paint:P.olive,bare:true,line:.83,
      decoration(a,b){
        rolledTop(a,P.teal,6.42,4.23,P.teal);
        if(i){const first=a.layer;a.layer=(c,o)=>{first(c,o);hole(c,.3,.35,2.53);};}
        b.extra=4.45;b.decor=(c,o)=>wrap(c,o.l*.63,3.72,o.l*.735,4);
      }}),i=>plainLeg(i,[6.22,6.51,5.15,4.59,3.92],P.pant,0,3.9,P.plum,(a,b)=>{
        a.inner=(c,o)=>stitch(c,.26,o.l*.42,.85);
      }));
  });
  // Three steel picks set into separate leather knuckles. The middle
  // socket is also the contact point of the hand with the overhead line.
  function picks(r){
    const digits=r.skin.digits=[[],[]];
    const gold='#ffc267',rust='#a45b45',base='#653840',shade='#392331';
    for(const i of [0,1]){
      const key='hand'+i,angle=r.arms[i].gripA;
      tile(r,key,key,angle,-7.2,-2.61,7.19,9.85,c=>{
        c.save();if(i)c.scale(-1,1);
        path(c,'M-3.52 -.72 Q-5.67 .74 -5.56 4.12 L-4.29 6.17 Q-4.46 8.44 -2.13 8.72 L2.88 7.6 Q5.6 6.68 5.36 4.04 L3.72 .14 L2.99 -1.32 L-2.69 -1.24Z',base,.91);
        path(c,'M-3.51 1.77 L-1.42 .01 L2.46 1.12 L5.25 4.92 L4.18 6.74 L1.72 7.73 L-2.31 8.53 L-4.11 6.8 L-.91 5.62Z',shade);
        path(c,'M-5.18 2.92 Q-4.73 .81 -3.49 .39 L-1.71 -.19 L-2.86 1.56 L-1.55 4.11 L-3.96 5.31Z',rust);
        path(c,'M-4.41 .76 L-3.54 .23 L-4.27 1.55 L-4.93 2.61 L-4.48 3.17 L-5.18 4Z',gold);
        path(c,'M-2.81 1.1 Q-.23 .36 2.81 1.02 L2.95 3.36 L1.68 4.9 L-1.93 4.77 L-3.25 3.82Z','#80505a',.51);
        path(c,'M-2.62 1.38 L.13 .82 L2.29 1.27 L-.18 1.41 L-2.72 2.31Z',gold);
        path(c,'M-2.17 4.09 L1.89 3.64 L2.57 2.08 L2.54 3.72 L1.56 4.54 L-1.77 4.58Z',base);
        c.restore();
      },9);
      const sizes=[[0,.18,4.24],[0,4.6,6.37,4.36]];
      for(let j=0;j<3;j++){
        const [x,y,a,l,t,turn,k]=[[-3.39,4.17,33,4.22,8.29,11,.93],
          [0,5.51,0,4.49,9.21,-7,1.05],[3.26,3.98,-41,4.18,7.74,-11,.92]][j];
        const id='finger'+i+'_'+j,tip='talon'+i+'_'+j;
        const bone={id,tip,l,t,x,y,angle:a*M.D,bend:turn*M.D,side:1,offset:2.99*k};
        digits[i].push(bone);
        const px=x-l*sin(bone.angle),py=y+l*cos(bone.angle);
        sizes.push([px,py,2.38],[px+2-t*sin(bone.angle+bone.bend),py+t*cos(bone.angle+bone.bend),2.12]);
        tile(r,id,key,0,-3.28,-2.26,3.14,6.71,c=>{
          c.scale(k,l/4.49);
          path(c,'M-2.31 .74 Q-2.21 -1.51 -.32 -1.43 Q1.87 -1.44 2.34 .48 L2.19 3.01 Q2.37 5.63 .42 5.83 Q-2.39 5.77 -2.26 3.4Z',base,.74);
          path(c,'M.52 -.82 Q2.03 -.34 2.01 1.53 L1.75 4.32 L-.29 5.42 L-1.77 4.13 L-.28 3.51 L-.34 .06Z',shade);
          path(c,'M-1.87 -.04 Q-.65 -1.59 .73 -.79 L-.02 .14 L-1.38 .76 L-1.83 2.07Z',rust);
          path(c,'M-2.18 2.97 Q-1.16 1.35 .41 1.87 Q1.96 2 2.24 3.47 L1.91 4.67 L-1.91 4.97Z','#9a6554',.66);
          path(c,'M-2 2.91 L-.93 2.16 L.37 2.18 L-.89 2.71 L-1.83 4.37Z',gold);
          path(c,'M-2.04 3.87 Q-.01 2.76 2.22 3.94',null,.51,ink);
        },10);
        tile(r,tip,key,0,-3.06,-1.41,4.67,t+1.24,c=>{
          c.scale(k,t/9.21);
          path(c,'M-1.8 .31 Q-.14 -1.38 1.79 .09 C.55 3.13 1.1 6.76 2.99 9.21 Q-3.34 6.04 -1.8 .31Z','#917381',.89);
          path(c,'M-1.43 .64 Q-.18 -.61 1.32 .23 L.73 1.69 Q-.41 4.78 1.36 7.37 C-1.09 5.98 -2.31 3.39 -1.43 .64Z','#cdb2ae');
          path(c,'M-1.43 .71 L-.63 .27 Q-1.81 3.65 .06 5.69 L.44 6.78 Q-2.38 4.26 -1.43 .71Z','#ffe697');
          path(c,'M-.13 .99 L.29 .55 L-.21 3.05 L-.54 2.66Z','#fff2d6');
        },10);
        r.skin.drivers[id]=id;r.skin.drivers[tip]=tip;
        r.edge[id]=edge(0,[[0,.44,2.49],[0,l-.51,2.43]]);
        r.edge[tip]=edge(0,[[0,.32,2.14],[-.61,t*.45,1.64],[bone.offset,t,.45]]);
      }
      r.edge[key]=edge(angle,sizes);
    }
  }
  function gripPicks(f){
    const r=f.rig,p=f.p;
    const cutting=f.action==='attack'?M.gate(f.u,.15,.43)*(1-M.gate(f.u,.562,.76)):0;
    const snag=f.action==='attack'?M.pulse(f.u,.503,.713,.952):0;
    for(const i of [0,1]){
      const m=p['hand'+i],a=m.a+r.arms[i].gripA,x=cos(a),y=sin(a);
      const load=f.latch||0;
      const weight=.082*sin(f.breathPhase+i*.4)+.09*f.wave;
      for(let j=0;j<3;j++){
        const b=r.skin.digits[i][j],h=p[b.id],v=p[b.tip];
        const open=1+weight+.33*cutting-.46*snag-.49*f.fall;
        const turn=a+b.angle*M.mix(open,.39,load);
        const hook=M.mix(b.bend+.22*cutting-.51*snag-.51*f.fall+weight,-1.11,load);
        M.write(h,m.x+b.x*x-b.y*y,m.y+b.x*y+b.y*x,turn);
        M.offset(v,h,0,b.l,turn+hook);
      }
    }
  }
  M.gripPicks=gripPicks;
  suit(9,{neck:[-3.71,.78],head:1.07,body:1.19,arm:[1.23,.963],leg:[1.37,1.18],rise:2.16,foot:1.035,sole:.885,
    alter({b,hulls,size}){
      b.upper1.x-=5.73;b.upper1.y+=.48;b.upper0.x+=1.14;
      b.rope.x-=1.21;b.rope.y+=3.86;b.rope.a+=.733;size('rope',.91,1.21);
      for(const i of [0,1]){
        const v=hulls['grip'+i],k=10/Math.hypot(...v);
        hulls['grip'+i]=v.map(x=>k*x);
      }
    },
    order(row){
      for(const i of [0,1]){
        const j=row.indexOf('hand'+i);
        if(j<0)continue;
        const bones=[];
        for(const d of [2,0,1])bones.push('finger'+i+'_'+d,'talon'+i+'_'+d);
        row.splice(j+1,0,...bones);
      }
    }},r=>{
    picks(r);
    uniform(r,i=>({width:[6.39,5.73,4.85,4.97,3.85],paint:P.scarlet,line:.91,
      decoration(a,b){
        a.inner=(c,o)=>{
          if(i)patchOnSleeve(c,0,1.14,3.32);
          band(c,o.l*.57,5.56,2.79,P.blaze,.37,false);
        };
        b.extra=6.14;
        b.decor=(c,o)=>{
          band(c,o.l*.49,4.94,3.34,P.blaze,.42,false);
          roll(c,o.l*.85,5.3,4.4,P.wine);
        };
      }}),i=>plainLeg(i,[7.35,7.23,6.02,5.57,4.66],i?P.khaki:P.umber,6.17,4.34,P.brown,(a,b)=>{
        a.layer=(c,o)=>{roll(c,o.l*.75,6.19,2.04,P.umber);};
      }));
  });
  suit(10,{neck:[-3.4,.39],head:1.09,body:1.31,arm:[1.5,.963],leg:[1.56,1.405],rise:3.45,foot:1.046,sole:.906,wrist:.994,alter({b,length}){b.upper1.x+=.85;b.upper0.x+=1.33;length('fore1',1.176);length('hand1',1.176);b.hat.y-=1.79;b.hat.a+=.067;}},r=>{
    uniform(r,i=>({width:[4.63,4.21,3.39,3.85,2.78],paint:P.sick,bare:true,line:.88,
      decoration(a,b){
        if(i){
          a.a=5.31;a.m=5.42;a.fabric={body:P.blaze,hem:P.blaze,end:-.386};
        }else{a.a=5.28;a.m=5.09;a.fabric={body:P.blaze,hem:P.denim,end:-.176};}
        if(!i){
          b.extra=5.68;b.decor=(c,o)=>roll(c,o.l*.88,4.88,4.7,P.blue);
        }
      }}),i=>plainLeg(i,[6.48,6.89,5.65,5.91,4.15],i?P.denim:P.ocean,6.4,4.87,P.steel,(a,b)=>{
        if(!i)a.layer=(c,o)=>hole(c,-.83,o.l*.8,3.26);
      }));
    brace(r,1,P.blue,7.58,true);scoopHand(r,0,true);
  });
  Object.assign(P,{
    tawny:swatch('ffea68 ffac25 ff7211 d3390c 94241a 591226'),
    auburn:swatch('ffd64d fe7c1d dc400c a8291a 671620 400e20'),
    flame:swatch('ffa83c e94c11 ad2d12 7c1d1b 561123 340d20'),
    sable:swatch('ffb335 c04412 8a2119 66161e 491320 2b091a')
  });
  suit(7,{
    alter({b,size,length}){
      length('fore0',1.05);length('hand0',1.052);
      length('calf0',1.11);length('hock0',1.23);
      length('calf1',1.122);length('hock1',1.124);
      b.upper0.y-=.91;b.thigh1.x+=.38;
      for(const i of [0,1]){
        size('hand'+i,.916,.873);
        size('shoe'+i,.962,.921);
      }
    },
    order(row){
    row.splice(0,row.length,'tail','thigh0','shoe0','upper0','hand0','chest','ruff',
      'thigh1','shoe1','upper1','hand1','collar','ring','head','jaw');
  }},r=>{
    tile(r,'ring','ring',0,-8.5,-4.1,8.5,15,c=>{
      const gold=blend(c,-6,2,6,11,[[0,'#fffa8a'],[.22,'#ffb20d'],[.54,'#b6510a'],[.72,'#ffdc2f'],[1,'#e17403']]);
      oval(c,0,6.12,5.63,5.98,null,5.1,ink);
      oval(c,0,6.12,5.63,5.98,null,3.11,gold);
      path(c,'M-6 7.61 Q-6.97 1.86 -.54 .92 Q-4.9 1.94 -5.42 6.29Z','#ffffae');
      path(c,'M1 12.35 Q4.56 11.28 5.85 8.29 Q6.1 11.57 1 12.35Z','#fff681');
      path(c,'M-2.27 -2.02 Q.36 -3.76 2.52 -1.02 L2.01 2.41 Q.61 4.07 -2 2.64Z','#c37618',1.22);
      path(c,'M-1.42 -1.17 L.96 -1.8 L.31 1.75 L-1.41 1.45Z','#ffde2e');
    },6.8);
    r.edge.ring=edge(0,[[0,6.12,8.1,8.4],[0,-.8,2.4]]);
    tile(r,'ruff','chest',0,-52,-2,-12,28,c=>{
      path(c,'M-49 14 Q-41 5 -34 3 L-15 6 L-20 15 L-16 17 Q-20 23 -27 22 L-24 24 L-38 23 L-36 25 L-48 21Z','#581124',1.05);
      path(c,'M-48 16 Q-30 3 -14 5 L-16 9 L-18 17 L-26 15 L-23 20 L-38 15 L-34 20Z','#881e1a');
      path(c,'M-49 14 L-34 1 L-14 3 L-16 10 L-22 8 L-19 13 L-31 10 L-26 15 L-38 12 L-36 17Z','#b93413');
      path(c,'M-38 6 L-20 4 L-27 6 L-24 8 L-39 9Z','#e05413');
    },6.5);
    r.edge.ruff=edge(0,[[-34,14,16,11]]);
    for(const i of [0,1]){
      const paint=i?swatch('ffd348 f77416 d5450d 9b2016 661526 340f20'):P.sable;
      const decorate=(a,b)=>{a.extra=a.m*1.23;b.extra=b.m*1.1;};
      limb(r,i,true,{width:i?[11.3,11.8,6.91,6.44,4.39]:[8.76,8.48,5.91,5.75,4.02],fur:true,
        paint,decoration:decorate,line:1.04});
      limb(r,i,false,{width:i?[11.81,10.82,6.48,5.75,4.53]:[8.02,8.52,5.08,4.85,3.54],fur:true,
        paint,decoration:decorate,line:1.04,hock:i?[4.45,4.2,4.78]:[3.54,3.66,4.05]});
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
  function ridges(c,o,paint,r,count=3){
    c.save();c.scale(1,o.l/16);
    for(let j=0;j<count;j++){
      const y=2.65+(j+.53)*12.87/count;
      band(c,y,r*(1-(j*.06)),15/count,paint,.72,false);
    }
    c.restore();
  }
  function heavyFist(r,i,mat){
    const [rim,light,base,dark,shade,deep]=mat;
    const id='hand'+i,dir=r.arms[i].gripA;
    // Squared knuckles and a tucked thumb seen from the back and the
    // inside of the fist. The heel of the palm extends into the manacle.
    function draw(c,line){
      c.save();c.rotate(-PI*.5);
      if(!i)c.scale(1,-1);
      const hand='M2.71 -5.26 Q-.26 -5.73 -3.69 -7.76 Q-5.7 -9.56 -9.39 -9.51 L-14.26 -9.02 Q-17.02 -8.67 -16.81 -5.52 Q-19.85 -4.33 -18.76 -1.21 Q-20.4 .65 -18.6 3.32 Q-19.1 5.57 -16.76 6.68 Q-16.04 8.67 -13.27 8.92 L-8.62 9.16 Q-4.77 9.11 -.67 6.24 L2.91 5.66 Q4.65 .17 2.71 -5.26Z';
      const shape=path(c,hand,line?ink:base,line?2.19:0);
      if(!line){
        c.clip(shape);
        path(c,'M-21 -10 L-9.17 -4.7 L-5.14 -7.84 L-1 -5 L-3.54 -4.69 L-1.42 -3.14 L-6.46 -3.68 L-4.18 -1.47 L-6.56 -.76 L-5.08 .09 L-9.11 1.65 L-6.31 3.51 L-8 5.41 Q-4.18 5.81 -.35 2.8 L2.5 2 L3.91 -.14 L7.41 10 L-21 11Z',dark);
        path(c,'M-21 -7 L-12.31 -4.88 L-10.6 -2.72 L-8.22 -3.28 L-10.41 .76 L-8.17 4.3 L-9.15 7.59 Q-4.88 7.78 .9 4.59 L4.56 2.79 L5.3 7.2 L-9.71 11 L-22 8Z',shade);
        path(c,'M-8.52 -6.03 Q-4.84 -7.74 -1.88 -5.2 L-4.11 -5.66 L-2.37 -4.03 L-5.3 -4.79 L-8.1 -3.62Z M-7.9 -2.24 L-5.41 -2 L-4.98 -1.4 L-6.51 -1.6Z M-4.68 .68 L-1.37 -.48 L-1.68 1.64 L-2.75 1.04 L-5.23 3.23Z',light);
        for(let j=3;j>=0;j--){
          c.save();c.translate([-12.29,-12.17,-12.11,-11.54][j],[-3.91,-.39,3.29,6.79][j]);
          c.rotate([-.15,-.04,.05,.083][j]);c.scale(1.626-j*.049,1.104-j*.017);
          path(c,'M4.49 -.77 Q3.51 -2.16 .51 -2.31 L-2.49 -2.28 Q-5.28 -1.96 -4.73 .81 Q-4.27 2.86 .46 2.19 L5.88 2.01 Q4.13 1.35 4.49 -.77Z',deep);
          path(c,'M3.08 -1.34 Q4.61 .64 3.06 1.67 L-.24 1.62 L-1.6 1.45 Q-4.8 1.46 -4.12 -.65 Q-4.13 -2.04 -1.34 -2.05Z',j>1?dark:base);
          path(c,'M-4.14 -.19 Q-4.17 -2.44 .71 -1.87 L2.84 -1.33 L.59 -.9 L-1.17 -.85 L-.66 -.03 L-2.59 .24Z',j>1?base:light);
          path(c,'M-3.85 -.34 L-2.69 -1.56 L-1.24 -1.42 L-2.72 -.36Z',j>1?light:rim);
          path(c,'M1.89 .03 L3.15 .79 L2.51 1.19 L.05 .72Z',j===3?shade:dark);
          c.restore();
        }
        path(c,'M-1.8 -6.85 Q-5 -9.9 -9.18 -9.62 L-14.42 -8.92 Q-17.85 -8.46 -16.55 -5.51 L-10.42 -5.3 L-8.22 -3.43 L-6.43 -3.95 Q-5.1 -4.77 -7.72 -6.31 L-5.13 -5.63 L-3.2 -6Z',base);
        path(c,'M-15.91 -6.14 Q-16.17 -8.83 -9.87 -8.98 Q-7.17 -9.44 -5.09 -7.69 L-10.39 -7.8 L-13.42 -6.29Z',light);
        path(c,'M-16.34 -6.15 Q-16.48 -8.67 -10.21 -8.82 L-13.63 -7.69 L-14.65 -6.56Z',rim);
        path(c,'M-16.73 -6.09 L-12.77 -5.55 L-10.16 -5.46 L-7.63 -3.86 L-6.83 -4.61 L-7.27 -3.1 L-9.04 -3.26 L-10.48 -4.66 L-13.07 -5.14 L-17 -5.08Z',deep);
        if(!i)path(c,hand,'#340b3015');
      }
      c.restore();
    }
    for(const outline of [false,true]){
      const key=outline?'i_'+id:id;
      const w=i?1.146:1.144,h=i?1.067:1.086;
      tile(r,key,id,dir,-11.6*w,-5.43*h,11.63*w,21.8*h,c=>{
        c.scale(w,h);draw(c,outline);
      },outline?5.3:8);
      r.edge[key]=edge(dir,[[0,0,6.29*w,3.91*h],[0,9.23*h,10.81*w,10.13*h],[0,15.2*h,8.94*w,5.75*h]]);
    }
    r.skin.groups.find(g=>g.arm&&g.i===i).closed=id;
  }
  // Body armour with a shield and a free fist. The discarded shield
  // reveals the same guarded arm and a complete gauntlet underneath.
  suit(11,{body:1.08,head:1.04,neck:[-2.6,.6],leg:[1.21,1.116],rise:2.44,foot:.99,sole:.91,alter({b}){b.upper1.x-=2.38;b.upper1.y-=1.4;}},r=>{
    uniform(r,i=>({width:[8.4,8.35,6.17,6.95,5.51],paint:P.carbon,line:.95,decoration(a,b){
      shift(a,9.37);
      a.decor=(c,o)=>{plate(c,o.l*.025,9.45,12.5,P.armour);band(c,o.l*.68,7.98,3.54,P.armour,.8,false);};
      b.extra=8.21;b.decor=(c,o)=>ridges(c,o,P.armour,6.89);
    }}),i=>plainLeg(i,[8.21,8.57,6.84,7.49,5.92],P.carbon,7.8,4.35,P.armour));
  });
  suit(12,{head:1.162,neck:[-4.12,.08],body:1.116,arm:[.976,.86],leg:[1.21,1.09],foot:1.067,sole:.98,rise:2.14,wrist:1.061,alter({b,size}){
    b.upper1.x-=2.29;b.upper1.y+=2.71;b.upper0.x-=.33;b.upper0.y-=6.68;
    b.chain.x-=1.93;b.chain.y-=.91;b.chain.a+=.04;size('chain',1.168,1.339);
  }},r=>{
    uniform(r,i=>({width:[12.64,11.69,8.35,10.06,7.58],paint:P.olive,bare:true,line:1.096,decoration(a,b){
      b.p=.31;b.extra=12.5;
      b.decor=(c,o)=>shackle(c,o.l*.771,10.29,7.68,P.steel);
    }}),i=>({width:[9.45,9.28,7.64,7.57,5.83],paint:P.olive,bare:true,line:.93,decoration(a,b){
      b.p=.31;shift(a,9.83,1.3);a.covered=true;
      a.layer=(c,o)=>sleeve(c,9.45,o.l*.73,P.scarlet,'',true);
      b.inner=(c,o)=>path(c,'M1 3 L2.1 3.3 L1.65 4.65Z',P.olive[3]);
    }}));
    for(const i of [0,1])heavyFist(r,i,P.olive);
  });
  // Anchored at the seam just below the pocket. The underskirt remains
  // behind the running legs, the near tail and the red tie trail separately.
  function labTail(r){
    const p=P.pink;
    tile(r,'coat','coat',0,-3.9,-6.98,33.8,20.59,c=>{
      const d='M-1.6 -5.7 Q2.61 -1.3 7.61 -.78 C14.29 .14 28.7 .69 31.7 12.62 L26.19 10.74 L23.44 12.75 L25.27 14.37 L23.34 18.99 Q19.3 13.45 13.17 13.88 L12.88 15.58 Q2.65 13.36 -2.01 1.94Z';
      path(c,d,blend(c,12,.1,9,12.58,[[0,p[1]],[.33,p[2]],[1,p[3]]]),.93);
      path(c,'M-1.27 1.21 Q6.97 11.89 13.3 9.91 L12.63 11.17 L20.79 11.64 L23.42 13.96 L23.9 16.69 L22.91 17.46 Q19.59 12.78 12.71 13.47 L12.42 14.96 Q3.71 12.53 -1.27 1.21Z',p[3]);
      path(c,'M-1.94 -4.12 Q2.8 .83 8.42 1.92 L7.8 2.71 L14.3 4.54 L6.16 4.27 L8.67 6.09 Q2.19 4.14 -1.19 1.45Z',p[3]);
      path(c,'M.27 -3.07 Q2.2 -.78 9.22 -.26 Q27.16 1.17 29.45 9.13 Q23.71 3.03 15.31 3.12 L17.44 3.93 Q12 2.42 9.33 2.09Z',p[0]);
      path(c,'M1 3.07 Q7.29 6.96 12.66 6.51 L15.55 8.86 L11.78 8.62 Q7.1 9.29 1 3.07Z',p[1]);
      path(c,'M13.77 6.32 L14.48 4.8 L16.01 5.34 L16.54 4.65 L17.99 6.01 L18.72 7.2 L17.85 7.19 L17.88 8.69 L16.64 8.18 L16.08 8.97 L14.56 7.42 L13.56 7.44Z',p[5],.53);
      path(c,'M22.92 9.49 L21.42 8.42 L21.74 9.98Z M10.48 10.81 L11.99 11.98 L9.8 11.27Z',p[4]);
    });
    r.edge.coat=edge(0,[[0,.44,2.1,6.27],[11,7.23,9.12,8.35],[23,10.64,4,8.82],[26.64,8.39,5.61,4.78]]);
    tile(r,'back','back',0,-13,-5,25,17,c=>{
      path(c,'M-7.75 -3.1 Q-.26 -1.92 6.69 -1.53 L23.46 11.99 L18.81 10.8 L15.65 14.95 L4.31 10.71 L1.29 12.95 L-2.37 9.5 L-11.31 11.42Z',p[4],1);
      path(c,'M-9.76 9.29 L-6.73 .17 L1.07 6.87 L-.31 10.07 L-3.66 8.31Z',p[3]);
    });
    r.edge.back=edge(0,[[1,4,13,7.5],[14,8,9.9,7.62]]);
  }
  suit(13,{body:1.28,head:1.051,leg:[1.38,1.254],neck:[-3.55,-.84],arm:[1.552,1.081],rise:4.39,foot:1.08,sole:.96,wrist:.91,
    alter({b,size}){b.upper1.x-=1.06;b.upper1.y-=5.68;b.upper0.x+=1.38;b.upper0.y-=1.7;b.flap.y+=1.57;b.flap.x+=1.42;size('flap',.69,.67);size('tie',1.12,1.246);}
  },r=>{
    labTail(r);
    uniform(r,i=>({width:[4.08,4.24,2.89,2.97,2.42],paint:P.sand,bare:true,line:.76,decoration(a,b){
      rolledTop(a,P.pink,4.72,4.94,P.pink);
      const shirt=a.layer;
      a.layer=(c,o)=>{
        shirt(c,o);
        c.save();c.scale(4.72/100,o.l/100);
        path(c,'M-63 7 L-11 38 L-25 34 L-56 49 L-43 31 L-57 32 L-41 27Z M27 21 L76 0 L40 24 L76 13 L23 52 L49 25Z',P.pink[3]);
        path(c,'M49 -37 Q73 -19 61 12 L74 4 L24 76 L106 66 L93 2 L74 -28Z',P.pink[3]);
        path(c,'M35 64 L68 64 L47 85 L72 77 L53 86 L82 84 L91 64 L97 85 L77 91 L14 88Z',P.pink[4]);
        path(c,'M-34 41 Q-11 54 48 53 L52 59 L5 58Z',P.pink[4]);
        path(c,'M-63 77 L-9 59 L-22 70 L-49 73 L-11 73Z',P.pink[0]);
        c.restore();
      };
      b.extra=3.97;b.decor=(c,o)=>roll(c,o.l*.916,3.15,3.22,P.aqua);
    }}),i=>plainLeg(i,[4.94,5.21,4.02,4.15,3.31],i?P.denim:P.ocean,4.42,3.54,P.pant));
    for(const i of [0,1])punch(r,i,P.aqua,5.88,!i);
  });
  // Rounded wide trim on the pressure suit. Its underside is a dark
  // seam against the narrower rubber glove and the top of the boot.
  function seal(c,y,r,h,material,fabric){
    c.save();c.translate(0,y);c.scale(r/100,h/100);
    const [rim,light,base,dark,shade,deep]=material;
    const d='M-95 -40 C-72 -60 49 -68 96 -39 Q107 -31 99 -8 L91 45 Q-3 32 -87 49 L-99 -5 Q-104 -26 -95 -40Z';
    const p=path(c,d,blend(c,-97,0,96,0,[[0,light],[.28,base],[.66,base],[1,shade]]),9);
    c.clip(p);
    path(c,'M-108 -31 Q3 -62 106 -34 L107 8 Q38 -13 -108 7Z',blend(c,-90,0,81,0,
      [[0,rim],[.36,'#ffdea2'],[.76,'#cf9b80'],[1,'#886068']]));
    path(c,'M-104 7 Q0 -11 104 7',null,7,deep);
    path(c,'M-86 2 L-86 30 L-68 12 L-55 16 L-39 6Z',light);
    path(c,'M23 7 Q63 12 86 24 L76 29 L109 35 V54 H12 L45 31 L29 19 L54 19Z',dark);
    path(c,'M-77 -39 L-52 -44 L-58 -28 L-37 -29 L-82 -12Z',rim);
    path(c,'M-107 44 Q-4 18 105 40 L106 66 L-111 58Z',shade);
    if(fabric)path(c,'M-103 -31 Q2 -58 106 -32',null,6.6,deep);
    c.restore();
  }
  suit(14,{neck:[-2.39,.61],body:1.035,arm:[1.25,1.08],leg:[1.83,1.383],hip:.902,rise:4.34,foot:1.101,sole:1.027,
    alter({b,size}){b.upper1.x-=2.14;b.upper1.y+=.86;size('hips',1.32,.68);},
    order(row,move){move('hips','thigh0',false);}
  },r=>{
    r.pieces.hand1=r.pieces.hand0;r.edge.hand1=r.edge.hand0;
    Object.assign(r.arms[1],{grip:r.arms[0].grip,gripA:r.arms[0].gripA,gripR:r.arms[0].gripR});
    uniform(r,i=>({width:[7.13,7.23,5.87,6.41,4.86],paint:P.wetsuit,line:.9,decoration(a,b){
      a.inner=(c,o)=>{path(c,'M-6.64 .89 Q-.62 -3.1 7.07 1.65',null,.46,P.wetsuit[4]);};
      b.extra=8.14;b.decor=(c,o)=>seal(c,o.l*.736,7.28,13.43,P.rubber,true);
    }}),i=>plainLeg(i,[9.61,9.2,7.72,7.54,6.23],P.wetsuit,8.38,4.9,P.wetsuit,(a,b)=>{
      a.dim=i?'#69211528':'#48132942';
      b.dim=i?'#73340c19':'#4d183133';
      b.cuff={r:8.36,h:10.47,y:.819,p:P.wetsuit,bias:.41,paint:(c,y,r,h,p)=>seal(c,y,r,h,p,true)};
      b.inner=(c,o)=>path(c,'M-8 1.8 Q-1 -1.05 8 2.4 L9 10 H-9Z',P.wetsuit[2]);
    }));
  });
  suit(15,{body:1.29,head:1.073,arm:[.887,.972],leg:[1.24,1.19],rise:2.55,neck:[-2.51,-.66],foot:1.046,sole:.962,wrist:.865,alter({b}){b.upper1.x-=1.1;b.upper1.y-=.53;b.bottle.x+=1.46;b.bottle.y+=.32;b.bottle.a+=M.D*14.37;}},r=>{
    uniform(r,i=>({width:[4.25,4.18,3.04,3.37,2.55],paint:P.rot,bare:true,line:.79,decoration(a,b){
      shift(a,5.88,1.32);a.covered=true;
      a.layer=(c,o)=>sleeve(c,5.55,o.l*.61,P.blaze,'',true);
    }}),i=>plainLeg(i,[6.12,6.34,5.3,5.32,4.15],i?P.brown:P.umber,5.88,4.38,P.wine,(a,b)=>{
      if(!i)a.layer=(c,o)=>hole(c,-.69,o.l*.93,2.92,P.olive);
    }));
    brace(r,1,P.rot,6.19);grasp(r,0,P.rot,1.039,1.38,true);
  });
  function sirenHands(r){
    const p=P.pale;
    // At rest the last phalanx hooks back. At the peak of the cry,
    // the fingers spread and the light catches the edge of each nail.
    for(const i of [0,1]){
      const key='hand'+i,flip=i?-1:1,angle=r.arms[i].gripA,ids=[];
      for(let j=0;j<4;j++){
        const id=j===1?key:key+'_'+j,t=j/3;
        const fingers=[
          [-2.36,5.6,-7.07+t*1.52,8.77-t*1.74,2.1+t*.83,3.8-t*2.53],
          [-.46,5.91,-2.14+t*.6,10.31-t*1.46,1.52+t*.88,3.6-t*2.51],
          [1.73,5.31,3.27-t*.11,9.12-t*1.22,1.46-t*2.6,3.37-t*2.5],
          [1.78,3.4,6.17-t*.79,3.81-t*.5,.92-t*2.89,2.9-t*.99]
        ];
        const sizes=[[0,.07,1.81],[0,4.59,3.47,3.29]];
        tile(r,id,key,angle,-10.65,-2.61,10.71,16.54,c=>{
          c.save();c.scale(flip,1);
          const palm='M-1.79 -.7 L-1.83 1.53 Q-2.27 2.26 -3.1 3.78 Q-3.66 5.37 -2.94 6.44 L-1.34 6.76 L.5 7.24 L2.39 6.42 L2.83 4.18 L1.78 1.37 L1.7 -.77';
          path(c,palm,p[2],.91);
          c.lineJoin='round';c.lineCap='round';
          for(const [x,y,bx,by,v,w]of fingers){
            const left=x<0?-1:1,tx=bx+v,ty=by+w;
            const stroke='M'+[x,y].join(' ')+' Q'+[(x+bx)*.5+left*.81,(y+by)*.5-.92,bx,by].join(' ')+
              ' Q'+[bx+v*.11,by+w*.83,tx,ty].join(' ');
            path(c,stroke,null,3.18,ink);
            path(c,stroke,null,1.74,p[3]);
            path(c,'M'+[x,y].join(' ')+' Q'+[(x+bx)*.5+left*.61,(y+by)*.5-.9,bx,by].join(' '),null,1.25,p[2]);
            path(c,'M'+[bx-.31,by-.43].join(' ')+' L'+[bx-.27,by+.52].join(' '),null,.69,p[0]);
            poly(c,p[1],bx+v*.19,by+w*.63,tx-.06,ty+.29,tx+.18,ty-.26);
          }
          path(c,'M-2.81 3.41 Q-2.88 5.07 -3.18 5.64 L-2.65 6.74 L-1.58 6.21 L-.53 7.52 L.31 7.16 L1.81 6.42 L2.65 6 L3.07 4.5 L2.66 3.38 L1.16 2.03 L-1.38 1.89Z',p[2]);
          path(c,'M1.13 .05 Q.82 2.09 .12 3.29 L.8 3.06 L.13 4.44 L-.81 5.26 L.43 5.12 L-.64 6.21 L1.06 5.41 L1.69 5.89 L1.59 4.08 L2.57 3.17 L1.63 1.23Z',p[3]);
          path(c,'M-1.34 -.08 L-1.36 1.81 L-2.76 3.8 L-2.65 5.13 L-1.74 3.84 L-.5 3.37 L-1.19 3.18 L-.78 1.54Z',p[1]);
          c.restore();
        },7.4);
        for(const [x,y,bx,by,v,w] of fingers)sizes.push([bx*flip,by,1.61],[(bx+v)*flip,by+w,1.62]);
        r.edge[id]=edge(angle,sizes);
        ids.push(id);
      }
      (r.skin.grasps||(r.skin.grasps={}))[key]=ids;
    }
  }
  suit(16,{head:1.086,body:1.25,neck:[-1.36,-.23],arm:[1.06,1.07],leg:[1.092,1.097],hip:1.29,rise:1.69,foot:1.073,sole:.938,
    alter({b,size}){size('skirt',1.27,1.08);size('belt',1.22,1.08);b.upper1.x-=.76;b.upper1.y-=1.4;size('hair',1.091,1.04);}},r=>{
    sirenHands(r);
    uniform(r,i=>({width:[2.82,2.69,2.02,2.29,1.73],paint:P.pale,bare:true,line:.65,decoration(a,b){
      shift(a,4.43);a.covered=true;a.layer=(c,o)=>{
        sleeve(c,3.91,o.l*.444,P.pink,'',true);
        path(c,'M-3.75 -1.32 Q-3.3 .37 -2.47 2.58 L-3.29 1.83 L-3.83 5.45 L-4.1 .86Z',P.pink[3]);
        path(c,'M1.9 -.4 L1.3 2.72 L.91 1.77 L-.25 3.26 L1.01 2.87 L2.12 5.12 L1.91 2.89 L3.94 2.16 L2.64 1.76Z',P.pink[3]);
        path(c,'M-3.1 -1.29 Q-2.06 -3.52 1.19 -3.61 Q-1.23 -3.1 -1.67 -1.91 L-.93 -.78 L-2.19 -.71Z',P.pink[0]);
      };
    }}),i=>plainLeg(i,[4.28,4.03,3.12,3,2.62],i?P.tights:P.plum,0,3.27,P.brown,(a,b)=>{
      if(i)a.layer=(c,o)=>hole(c,.18,o.l*.62,1.87,P.pale);
    }));
  });
  suit(17,{head:1.08,body:1.066,neck:[-4.9,.05],arm:[1.08,1.075],leg:[1.51,1.322],rise:4.44,foot:1.077,sole:.938,wrist:.98,alter({b,size}){b.upper1.x-=2.48;b.upper1.y-=.71;size('belly',1.096,1.038);size('hem',1.082,1.045);}},r=>{
    uniform(r,i=>({width:[8.26,7.62,5.33,6.11,4.97],paint:P.burned,bare:true,line:1,decoration(a,b){
      b.p=.31;shift(a,9.63,1.26);a.covered=true;
      a.layer=(c,o)=>{
        sleeve(c,9.56,o.l*.71,P.blaze,'',true);
        path(c,'M-7.03 .02 Q-5.06 3.78 -6.91 7.64 L-4.29 6.01 L-5.33 8.67 L-1.6 6.08 L-3.22 6.26 L-1.3 2.69 L-4.52 4.93Z',P.blaze[4]);
        path(c,'M1.48 -2.04 L5.3 -2 L3.57 -.8 L5.29 1.48 L.14 .53Z','#712135',.52);
      };
      b.inner=(c,o)=>{
        path(c,'M-4.07 6 L-.06 4 L-1.26 6.7 L3.03 4.65 L-1.44 8.19 L-.86 6.06Z','#fc6b18');
        oval(c,2,1.5,.75,.72,'#ffb532');
      };
    }}),i=>plainLeg(i,[9.5,9.64,7.23,6.66,4.95],i?P.pant:P.plum,6.53,4.71,P.brown,(a,b)=>{
      a.layer=(c,o)=>hole(c,i?.35:-1.6,o.l*.7,i?4.12:2.43,P.burned);
    }));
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
  function checker(c,o,p){
    const {l,m}=o;
    c.save();c.scale(m/100,l/100);
    c.globalAlpha=.6;
    for(const x of [-57,18,81])poly(c,p[4],x-8,-69,x+11,-69,x+19,126,x-8,126);
    for(const y of [-27,13,51,83]){
      path(c,'M-128 '+y+' q95 -21 256 -9',null,10,p[4]);
      path(c,'M-128 '+(y+6)+' q95 -21 256 -9',null,2.4,p[1]);
    }
    c.restore();
  }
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
  suit(18,{head:1.067,neck:[-3.54,.8],body:1.22,arm:[1.266,.936],leg:[1.366,1.086],rise:2.61,foot:1.065,sole:.951,alter({b}){b.upper1.x-=2.96;b.upper1.y-=2.86;}},r=>{
    uniform(r,i=>({width:[5.47,5.1,3.98,3.81,2.76],paint:P.olive,bare:true,line:.82,
      decoration(a,b){
        shift(a,6.52,1.35);a.covered=true;
        a.layer=(c,o)=>{
          sleeve(c,5.72,o.l*.87,P.scarlet);
          c.save();c.beginPath();c.ellipse(0,o.l*.19,o.m*.96,o.l*.61,0,0,2*PI);c.clip();checker(c,o,P.garnet);c.restore();
          if(i)stitch(c,-.74,1.3,1.1,'#ffb041');
          roll(c,o.l*.814,5.97,4.85,P.scarlet);
        };
        b.inner=(c,o)=>{path(c,'M.66 3.9 L1.13 5 L.84 7.68 L.51 5.4Z',P.olive[3]);};
      }}),i=>plainLeg(i,[7.06,7.37,5.64,5.22,4.52],i?P.denim:P.ocean,6.04,4.83,P.cuff,(a,b)=>{
        if(!i)a.layer=(c,o)=>hole(c,-1.05,o.l*.78,3.44);
      }));
  });
  suit(19,{head:1.061,body:1.189,arm:[1.204,.978],leg:[1.217,1.183],neck:[-3.62,.82],rise:3.34,sole:.955,foot:1.036,
    alter({size,b}){size('coat',1.081,.852);b.upper1.x-=2.71;b.tank.x-=5.22;b.tank.y-=1.5;b.tank.a+=M.D*13.1;},
    order(row){row.splice(row.indexOf('tank'),0,'carriage');}},r=>{
    carrier(r);
    grasp(r,0,P.glove,1.087,.81);
    uniform(r,i=>({width:[7.12,6.84,5.76,6.13,4.98],paint:P.navy,line:.91,decoration(a,b){
      shift(a,7.63,1.24);b.extra=7.6;
      a.decor=(c,o)=>safety(c,o,.47,7.03,4.21);
      b.decor=(c,o)=>{safety(c,o,.516,6.37,5.18);roll(c,o.l*.87,5.75,3.24,P.glove);};
    }}),i=>plainLeg(i,[8.22,8.4,6.65,7.35,5.69],i?P.navy:P.ocean,8.08,5.66,P.yellow,(a,b)=>{
      b.cuff.paint=(c,y,r,h)=>{band(c,y,r,h,P.yellow,.83,false);band(c,y,r,h*.28,P.cuff,.26,false);};
      b.cuff.y=.884;
    }));
  });
  suit(20,{head:1.054,neck:[-3.6,.19],body:1.191,arm:[1.236,.975],leg:[1.24,1.126],rise:3.27,sole:.96,foot:1.046,
    alter({size,b}){b.upper1.x-=2.03;b.upper1.y-=2.49;b.reservoir.x+=.51;b.reservoir.a+=M.D*13.7;size('reservoir',1.153);size('coat',1.117,.821);size('back',1.08,.835);}},r=>{
    grasp(r,0,P.brown,1.027,1.02,true);
    uniform(r,i=>({width:[4.82,5.24,3.82,4.64,3.77],paint:P.oil,line:.82,decoration(a,b){
      b.extra=6.01;b.decor=(c,o)=>{roll(c,o.l*.82,5.47,6.78,P.cream,.8);studs(c,3.95,o.l*.81,2,.81);};
      a.inner=(c,o)=>{if(i)stitch(c,.35,1.84,.93,'#c89d60');};
    }}),i=>plainLeg(i,[5.02,5.02,4.35,4.29,3.5],i?P.coat:P.umber,0));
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
    tile(r,'hammer','hammer',0,-39.3*sc,-6.76*sc,15.78*sc,6.76*sc,c=>{
      c.scale(sc,sc);
      const steel=blend(c,0,-3.3,0,3.54,[[0,'#ffb457'],[.15,'#af9dac'],[.36,'#665079'],[.72,'#382546'],[1,'#231831']]);
      path(c,'M-37 -3.48 L12 -3.48 L12 3.48 L-37 3.48Z',steel,1.23);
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
  suit(23,{head:1.02,body:1.052,arm:[1.06,1.05],leg:[1.27,1.72],rise:7.95,sole:.88,foot:1.02,
    alter({b,length}){b.upper1.x+=1.36;b.upper0.x-=5.01;length("hand0",.747);}},r=>{
    policeCap(r);sledgeShaft(r);
    uniform(r,i=>({width:[9.17,9.3,7.74,8.35,6.66],paint:P.sick,bare:true,line:1.03,decoration(a,b){
      shift(a,10.43,1.22);a.covered=true;
      a.layer=(c,o)=>{
        sleeve(c,9.53,o.l*.55,P.navy);
        band(c,o.l*.45,9.84,5.09,P.lilac,1.09,false);
        path(c,'M-8.31 8.44 Q-4.1 7.07 2.38 7.34 Q-4.82 8.12 -8.31 9.02Z','#b9acfd');
      };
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
    alter({size,b}){size('flap',1.08,1);b.upper0.x-=2.74;b.upper0.y+=6.74;b.upper1.x+=.56;size('guard1',1.13,1.085);},
    order(row){if(row.includes('hook'))row.splice(row.indexOf('hook')+1,0,'trace','barb');}},r=>{
    butcherHook(r);grasp(r,1,P.hideGold,1.51,.91);
    uniform(r,i=>({width:[8.54,8.87,6.93,7.24,5.88],paint:P.hideGold,bare:true,line:1.02,decoration(a,b){
      b.p=.31;a.covered=!!i;a.inner=(c,o)=>blemish(c,1.85,o.l*.51,.98,P.hideGold);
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
  Object.assign(M,{patterns,fitClothes,tailor,tailorOrder});
})(window);