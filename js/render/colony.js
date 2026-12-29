// Distinct silhouettes for the seven colonies. All cavities share the same
// world-space centre. The two movable valves open around its articulated heart.
(function(global){
  'use strict';
  const {min,max,sin,cos,abs,exp,PI}=Math;
  const {glow,clamp,line,oval,path,seed}=global.District;
  const fx=()=>global.CombatSignals;
  const quiet=global.matchMedia?.('(prefers-reduced-motion: reduce)');
  const ink='#170f20',night='#100e1d',fossil='#948677',bone='#ebcf9b',steel='#3e4859';
  const species={
    grave:  {hide:'#502940',mid:'#884751',light:'#ba6a5a',pore:'#ec8c48',flame:'#ffdb83',w:1,h:.94,seed:7807},
    spore:  {hide:'#343b39',mid:'#62703d',light:'#91a443',pore:'#c8dd35',flame:'#fff69b',w:.92,h:1.04,seed:1074},
    shell:  {hide:'#36334a',mid:'#716775',light:'#ac9a8d',pore:'#ee9544',flame:'#ffe396',w:1.07,h:.93,seed:183},
    forge:  {hide:'#3a2638',mid:'#703636',light:'#ae5040',pore:'#fa6527',flame:'#ffc06a',w:1,h:.96,seed:8753},
    reactor:{hide:'#411e32',mid:'#882e38',light:'#d34d48',pore:'#ff3734',flame:'#ffbd53',w:1.01,h:1,seed:9347},
    vent:   {hide:'#203049',mid:'#35616a',light:'#469895',pore:'#40d4b8',flame:'#daffdf',w:1,h:.92,seed:3117},
    feed:   {hide:'#2f233e',mid:'#55416e',light:'#8266ac',pore:'#b397f6',flame:'#f9ddff',w:1.03,h:1.02,seed:7516}
  };
  const assets=new Map(),scale=2;
  function layer(w,h,x,y,fn){
    const c=global.District.layer(w*scale,h*scale);
    c.scale(scale,scale);c.translate(x,y);
    c.lineCap=c.lineJoin='round';
    fn(c);
    return c.canvas;
  }
  function shape(c,d,col,edge=ink,width=2.2){
    const s=new Path2D(d);
    if(col){c.fillStyle=col;c.fill(s);}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(s);}
  }
  function hatch(c,d,col,w=1.3){shape(c,d,null,col,w);}
  function ramp(c,x,y,u,v,...tones){
    const f=c.createLinearGradient(x,y,u,v);
    for(let i=0;i<tones.length;i++)f.addColorStop(i/(tones.length-1),tones[i]);
    return f;
  }
  function disk(c,x,y,r,p){
    oval(c,x,y,r+1.6,r+1.3,ink);
    oval(c,x,y,r,r,p.hide);oval(c,x-.7,y-.9,r*.78,r*.68,p.pore);
    oval(c,x-1,y-1.6,r*.47,r*.38,p.flame);
  }
  function screws(c,x,y,r){
    oval(c,x,y,r+1,r+1,ink);oval(c,x,y,r,r,steel);
    line(c,x-r*.6,y-r*.6,x+r*.35,y-r*.63,'#adb1ae',1.35);
    line(c,x,y-r*.46,x,y+r*.48,night,1.3);
  }
  function wear(c,p,x,y,w,h,n){
    const r=seed(p.seed+n);
    for(let j=0;j<n;j++){
      const a=x+r()*w,b=y+r()*h;
      const col=j%6===0?'#ffe7c224':'#12091d4f';
      line(c,a,b,a+r()*5,b-r()*4,col,.6+r()*1.7);
    }
  }
  function cavity(c,p){
    const f=ramp(c,-48,0,45,0,p.hide,p.mid,ink,p.hide);
    shape(c,'M-23 -4 Q-51 -9 -52 -35 C-77 -88 -42 -143 -16 -165 Q-6 -172 10 -169 C43 -162 75 -76 50 -42 Q51 -21 19 -7Z',f,ink,4);
    shape(c,'M-5 -161 C-36 -149 -61 -73 -31 -39 L-16 -23 4 -29 25 -46 C55 -87 28 -156 -5 -161Z',night,p.light,2);
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      const rib=ramp(c,0,-94,32,-94,p.hide,ink,p.mid);
      for(let j=0;j<5;j++){
        c.save();c.translate(13+9*sin(j*.7),-140+j*21);c.rotate((j-2)*.24);
        shape(c,'M-3 -8 C22 -12 23 0 18 11 Q9 4 -11 8 Q-15 -1 -3 -8Z',rib);
        hatch(c,'M-7 -4 Q8 -11 17 -1',p.light,1.5);
        c.restore();
      }
      c.restore();
    }
    hatch(c,'M-9 -32 C10 -67 -35 -77 -17 -120 M13 -31 Q27 -63 5 -86',ink,12);
    hatch(c,'M-9 -32 C10 -67 -35 -77 -17 -120 M13 -31 Q27 -63 5 -86',p.mid,6.8);
    hatch(c,'M-11 -33 C6 -66 -38 -77 -20 -121 M10 -31 Q24 -62 3 -85',p.pore,1.6);
  }
  function roots(c,p,id){
    const r=seed(p.seed+1178);
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      const f=ramp(c,0,-51,0,4,ink,p.mid,p.hide,night);
      shape(c,'M-13 3 C9 -17 13 -39 45 -68 Q53 -65 53 -42 Q70 -26 65 -15 C74 -7 98 -11 106 3 Q74 -3 54 4 Q22 9 -13 3',f,ink,3.8);
      shape(c,'M23 -6 Q34 -13 39 -44 Q29 -15 5 -14 L13 -5 -8 3 Q7 10 54 3 Q77 0 97 6 Q74 -8 57 -7 L47 -16 49 -6Z',p.hide);
      hatch(c,'M17 -8 Q28 -19 33 -28 M58 -13 Q71 -5 85 -7 M55 -40 L60 -30 62 -22',p.light,2.1);
      hatch(c,'M33 -6 Q49 -12 43 -28 Q59 -12 78 -9 M34 -28 Q37 -36 38 -37',ink,1.4);
      for(let j=0;j<4;j++){
        const a=20+r()*41,b=-10-r()*16;
        oval(c,a,b,5+r()*4,2+r()*4,p.hide);
      }
      if(id==='feed'||id==='reactor'||id==='forge'||id==='vent'){
        path(c,[20,6,26,-18,47,-25,67,-13,70,6],steel,ink,3.2);
        path(c,[23,6,27,-14,44,-18,64,-10,66,6],'#2d2b37',ink,1.3);
        line(c,26,-17,44,-23,'#ac9882',2);
        line(c,31,-12,56,-8,p.pore,3.6);
        screws(c,59,-1,3.7);screws(c,30,-2,3.3);
      }
      c.restore();
    }
    shape(c,'M-24 3 Q-12 -6 -21 -24 L6 -48 14 -29 Q33 -13 24 -5 L8 6 -19 8Z',p.hide,ink,2.6);
    hatch(c,'M-15 -19 Q-3 -14 -9 -3 M-15 -21 L-4 -28',p.light,2);
    hatch(c,'M-6 2 Q11 -8 7 -23 L19 -18',ink,2);
    disk(c,4,-14,6,p);
  }
  function bark(c,p,s){
    const wax=ramp(c,0,-169,62,-57,p.light,p.mid,p.hide,ink);
    shape(c,'M-4 -91 Q-1 -99 0 -117 L-2 -141 Q13 -158 9 -174 C24 -173 41 -154 47 -132 C68 -116 60 -93 66 -72 L56 -47 29 -15 7 -39 12 -59Z',wax,ink,3.8);
    shape(c,'M1 -116 Q21 -132 16 -164 Q38 -151 36 -132 L23 -127 16 -114 7 -112Z',p.light,null);
    shape(c,'M16 -161 L25 -145 25 -131 33 -150 Q22 -162 14 -167Z','#d58d68',null);
    shape(c,'M15 -72 Q32 -101 26 -129 L34 -142 Q58 -132 51 -100 Q34 -82 27 -57 L20 -48Z',p.mid);
    shape(c,'M16 -75 Q34 -108 29 -126 L38 -134 35 -117 42 -123 39 -103 Q31 -98 16 -75',p.light,null);
    shape(c,'M27 -42 L36 -75 Q53 -87 60 -112 L61 -74 72 -95 70 -69 52 -43 34 -30Z',p.hide);
    hatch(c,'M19 -152 Q24 -139 20 -124 M30 -108 L32 -118 M35 -120 L36 -128 M42 -71 L56 -91 M60 -65 L68 -81','#dda178',1.8);
    hatch(c,'M42 -106 L35 -97 39 -94 32 -78 M44 -52 Q54 -61 56 -79 M3 -128 L11 -136 8 -141',ink,1.3);
    const horn=ramp(c,41,-142,60,-140,fossil,'#5d3839',ink);
    if(s>0){
      shape(c,'M40 -112 L49 -147 42 -162 54 -154 63 -173 62 -152 56 -132 68 -140 55 -124 51 -113Z',horn,ink,2.4);
      hatch(c,'M46 -120 L54 -143 52 -150 M56 -151 L60 -160',bone,1.4);
    }else{
      shape(c,'M43 -124 Q59 -124 59 -145 L68 -152 65 -139 56 -122 63 -121 48 -114Z',horn,ink,2.6);
      hatch(c,'M51 -122 L60 -135 M62 -143 L66 -148',bone,1.6);
    }
    for(const [x,y,a] of [[11,-116,5],[34,-98,3.7],[45,-70,4.4]])disk(c,x,y,a,p);
  }
  function blister(c,x,y,r,p){
    const g=c.createRadialGradient(x-.32*r,y-.38*r,r*.12,x,y,r);
    g.addColorStop(0,p.flame);g.addColorStop(.22,p.pore);g.addColorStop(.83,p.mid);g.addColorStop(1,p.hide);
    oval(c,x,y,r+2,r*1.14+2,ink);oval(c,x,y,r,r*1.14,g);
    oval(c,x-r*.36,y-r*.56,r*.25,r*.29,'#fff6b8');
    oval(c,x-r*.25,y+r*.49,r*.36,r*.17,'#513a237a');
  }
  function pod(c,p,s){
    const wax=ramp(c,-5,-130,59,-97,p.light,p.mid,p.hide,night);
    shape(c,'M-2 -134 C4 -154 34 -146 43 -124 C54 -119 69 -107 65 -94 C76 -68 54 -38 48 -31 Q31 -6 21 -34 L5 -65 3 -103Z',wax,ink,3.8);
    shape(c,'M6 -125 Q11 -150 32 -133 Q42 -125 35 -111 Q19 -117 11 -81 L3 -92Z',p.light,null);
    shape(c,'M5 -95 Q20 -117 33 -115 Q23 -83 16 -79 L21 -60 Q3 -75 5 -95Z','#a9953c',ink,2);
    shape(c,'M5 -114 Q20 -140 31 -133 L14 -119 9 -102Z',p.flame,null);
    hatch(c,'M17 -69 Q39 -80 35 -123 M20 -65 L34 -79 49 -82 M9 -112 L12 -128',ink,2);
    hatch(c,'M34 -107 Q34 -95 29 -86 M20 -70 L26 -75','#deeb79',2.4);
    for(const [x,y,r] of [[40,-125,11],[50,-105,13],[25,-100,9],[39,-85,8],
      [53,-77,14],[20,-63,7],[37,-57,10],[46,-43,6],[59,-52,7]]){
      blister(c,x,y+(s>0?4*sin(x):0),r,p);
    }
    shape(c,'M31 -19 Q25 -38 12 -69 Q26 -67 31 -48 L45 -59 44 -34 54 -38 48 -19Z',p.hide,ink,2.3);
    hatch(c,'M34 -35 L42 -54 M28 -43 L19 -62',p.light,2.1);
  }
  function shield(c,p,s){
    const dense=ramp(c,0,-145,50,-84,p.light,p.mid,p.hide,ink);
    shape(c,'M-4 -150 L16 -172 33 -166 59 -140 73 -82 63 -43 27 -19 11 -42 1 -76Z',dense,ink,4);
    for(let i=0;i<4;i++){
      c.save();c.translate(1+i*3,-139+i*29);c.rotate(-.07+i*.09);
      c.scale(1+sin(i)*.19,1);
      const shell=ramp(c,0,-33,0,20,'#a69b88','#696271','#4e4359','#201728');
      shape(c,'M-3 -18 L8 -26 31 -29 56 -47 53 -31 46 -20 56 -11 54 7 28 11 19 2 3 4 -2 9Z',shell,ink,3);
      shape(c,'M-2 -18 L9 -24 32 -27 52 -42 34 -22 8 -18 13 -15 -3 2Z',bone,null);
      shape(c,'M12 -5 L32 -10 41 -17 32 -4 48 -4 45 4 25 6 19 -1 4 1Z',p.hide,null);
      hatch(c,'M5 -9 L26 -20 35 -21 M35 -12 L42 -20',fossil,2);
      if(i===(s>0?0:1))hatch(c,'M12 -23 L16 -16 11 -11 21 -6 22 2 M15 -15 L24 -15',ink,1.6);
      disk(c,18,-10,4.4,p);
      c.restore();
    }
  }
  function hearth(c,p,s){
    const coal=ramp(c,9,-155,47,-47,p.mid,'#4e2836','#2c2230');
    shape(c,'M1 -141 L14 -159 41 -158 55 -129 62 -102 72 -49 52 -23 12 -25 -3 -59Z',coal,ink,3.2);
    for(let j=0;j<5;j++){
      c.save();c.translate(4+j*2,-132+j*19);c.rotate(-.18+j*.09);
      shape(c,'M-5 -6 L12 -10 36 -6 40 14 29 10 5 7 -5 14Z',night);
      shape(c,'M-3 6 L8 0 34 3 29 6 5 4 -3 10Z',p.pore,null);
      line(c,8,2,23,3,p.flame,1.5);
      shape(c,'M-4 -9 L4 -15 34 -12 40 -6 4 -10 -4 -3Z',steel,ink,1.7);
      line(c,4,-14,31,-12,'#b67351',1.4);c.restore();
    }
    shape(c,'M3 -141 L13 -173 29 -166 32 -174 48 -142 22 -139Z',p.hide,ink,3.1);
    shape(c,'M9 -147 L14 -167 21 -161 31 -166 36 -157 23 -157 15 -161Z',p.light,null);
    shape(c,'M37 -131 L57 -141 65 -128 58 -112 71 -104 62 -83 68 -38 30 -22 43 -73Z','#312c3b',ink,3.6);
    shape(c,'M43 -126 L56 -135 51 -115 65 -101 51 -98 42 -46 43 -83Z','#925144',null);
    hatch(c,'M52 -122 L47 -100 58 -82 51 -71 57 -62 52 -49 M47 -99 L65 -103',p.pore,2.6);
    hatch(c,'M38 -36 L55 -47 61 -66 M9 -146 L16 -155',bone,1.4);
    screws(c,50,-42,5);
  }
  function pressure(c,p,s){
    const rib=ramp(c,2,-140,47,-83,p.light,p.mid,p.hide,ink);
    shape(c,'M-1 -129 Q4 -174 31 -175 L25 -159 Q36 -138 45 -137 Q79 -98 59 -47 L40 -27 12 -26 3 -83Z',rib,ink,3);
    shape(c,'M10 -127 Q10 -151 26 -170 Q19 -151 33 -139 L21 -108 7 -89Z','#b3403a',ink,2);
    hatch(c,'M20 -151 Q16 -141 19 -127 M9 -104 L13 -119',p.flame,2.3);
    for(let j=0;j<3;j++){
      c.save();c.translate(31-6*abs(1-j),-129+j*33);
      c.rotate((j-1)*.34);
      const shell=ramp(c,0,-20,0,16,'#db9472','#924039','#4f2734',ink);
      shape(c,'M-21 -9 L-3 -21 14 -16 Q34 -24 52 -41 L46 -16 32 -6 27 3 8 15 -7 9 -17 15Z',shell,ink,3.3);
      shape(c,'M-15 -10 L-4 -19 12 -14 24 -19 47 -35 36 -20 9 -9 -6 -15Z',p.light,null);
      hatch(c,'M26 -19 L46 -34 M-14 -9 L-4 -17 5 -13',bone,1.4);
      shape(c,'M-15 2 Q12 6 36 -12 Q25 -1 15 1 L6 11 -3 5 -13 8Z',ink,null);
      disk(c,3,-4,7,p);disk(c,14,-8,3.4,p);
      c.restore();
    }
  }
  function turbine(c,p,s){
    const green=ramp(c,11,-150,44,-57,p.mid,p.hide,steel,ink);
    shape(c,'M-3 -126 L16 -149 39 -144 56 -120 61 -75 Q71 -43 34 -19 L15 -28 0 -76Z',green,ink,3.8);
    shape(c,'M6 -99 Q9 -117 13 -135 Q23 -122 33 -124 L30 -98 17 -54 8 -76Z',p.light,null);
    hatch(c,'M8 -103 L15 -126 24 -125 M13 -80 L20 -106',p.flame,1.8);
    for(let i=0;i<5;i++){
      c.save();c.translate(25+5*sin(i*.87),-128+i*21);c.rotate(-.64+.24*i);
      const f=ramp(c,0,-12,0,13,'#718984','#2f515e','#283646',night);
      shape(c,'M-5 -3 Q-2 -18 13 -14 L57 -5 43 3 12 3 1 11Z',f,ink,2.8);
      shape(c,'M5 -8 L15 -11 49 -6 22 -6Z','#a0bab0',null);
      path(c,[6,3,14,-4,40,-2,31,2,14,2],night);
      line(c,14,-2,29,-1,p.pore,1.9);
      screws(c,4,-4,3);
      c.restore();
    }
    hatch(c,'M16 -139 Q24 -159 13 -170 Q32 -167 40 -142','#141622',6);
    hatch(c,'M16 -139 Q24 -159 13 -170 Q32 -167 40 -142',p.light,2.6);
  }
  function spine(c,p,s){
    const silver=ramp(c,3,-171,40,-53,'#79678c','#42334f','#222037','#162136');
    shape(c,'M-3 -153 L13 -171 31 -166 47 -129 64 -69 52 -28 15 -17 -2 -67Z',silver,ink,3.6);
    shape(c,'M5 -137 L5 -155 13 -169 23 -157 23 -143 18 -137 19 -95 8 -63Z',p.mid,ink,1.7);
    shape(c,'M8 -145 L13 -163 16 -123 13 -96Z',p.pore,null);
    for(let j=0;j<4;j++){
      c.save();c.translate(23+4*sin(j),-129+j*29);
      c.rotate(-.3+j*.26);
      shape(c,'M-11 -7 L2 -20 36 -20 48 -32 51 -17 34 3 5 9 -9 5Z',steel,ink,3);
      shape(c,'M-6 -7 L3 -18 37 -18 27 -12 7 -13Z','#928c9e',null);
      shape(c,'M-4 -1 L8 -11 28 -9 40 -15 30 -1 3 6Z',p.hide,ink,1.4);
      line(c,12,-6,25,-5,p.pore,4);line(c,12,-7,22,-6,p.flame,1.4);
      screws(c,3,-1,3.2);
      c.restore();
    }
    hatch(c,'M33 -37 C65 -99 35 -129 25 -163',ink,9.3);
    hatch(c,'M33 -37 C65 -99 35 -129 25 -163',p.mid,4.6);
    hatch(c,'M33 -37 C65 -99 35 -129 25 -163',p.light,1.4);
  }
  const glyphs={grave:bark,spore:pod,shell:shield,forge:hearth,reactor:pressure,vent:turbine,feed:spine};
  const floor=12,h=216,w=112,left=16;
  function paint(c,p,id,s){
    glyphs[id](c,p,s);
    wear(c,p,13,-140,23,108,s>0?109:117);
    const k=seed((s>0?936:105)+p.seed);
    for(let j=0;j<6;j++){
      const x=9+k()*24,y=-120+k()*60;
      line(c,x,y,x+1+k()*2,y-2,p.light,1.3);
    }
    // A thick, shaded seal behind the joint, visible after a cord snaps.
    hatch(c,'M-1 -124 Q-4 -102 4 -80 L6 -65',ink,3.6);
    hatch(c,'M1 -123 Q-2 -102 6 -80 L8 -65',p.light,1.35);
  }

  function library(id,p){
    if(assets.has(id))return assets.get(id);
    const back=layer(156,192,78,180,c=>cavity(c,p));
    const lhs=layer(w,h,left,h-floor,c=>paint(c,p,id,-1));
    const rhs=layer(w,h,left,h-floor,c=>paint(c,p,id,1));
    const foot=layer(226,103,113,85,c=>roots(c,p,id));
    const shade=layer(218,202,109,188,c=>{
      c.drawImage(back,-78,-180,156,192);
      c.drawImage(rhs,-left,floor-h,w,h);
      c.scale(-1,1);c.drawImage(lhs,-left,floor-h,w,h);
      c.drawImage(foot,-113,-85,226,103);
    });
    const data={back,lhs,rhs,foot,shade};
    if(assets.size>=2)assets.delete(assets.keys().next().value);
    assets.set(id,data);
    return data;
  }

  // Cylindrical shell with two pivots. A spoke has a signed X and a real
  // depth. Opening the shell turns the textured plates out of the way.
  const columns=12;
  const projected=new Float32Array((columns+1)*3);
  function valve(c,img,p,side,camera,turn,lift,dx,tilt){
    const width=p.w,cs=cos(turn),sn=sin(turn),pivot=58*width;
    for(let i=0;i<=columns;i++){
      const u=i*w/columns-left;
      const x=u*width-pivot;
      const z=36-.0084*u*u;
      const X=side*(pivot+x*cs+z*sn);
      const Z=8+z*cs-x*sn;
      const k=1080/(1080-Z);
      const j=i*3;
      projected[j]=(camera+X)*k-camera;
      projected[j+1]=(.345*Z+floor-h)*k;
      projected[j+2]=k;
    }
    c.save();c.translate(side*dx,-lift);
    c.rotate(side*tilt);c.scale(1,p.h);
    const m=c.getTransform(),unit=w/columns,step=img.width/columns;
    for(let i=0;i<columns;i++){
      const j=i*3,x=projected[j],y=projected[j+1],k=projected[j+2];
      c.setTransform(m);
      c.transform((projected[j+3]-x)/unit,(projected[j+4]-y)/unit,0,k,x,y);
      const pad=(i+1===columns?0:.46);
      c.drawImage(img,step*i,0,step+pad*scale,img.height,0,0,unit+pad,h);
    }
    c.restore();
  }
  function gland(c,n,p,t,x,y){
    const open=clamp(n.open||0),damage=clamp(1-n.hp/n.maxHp);
    const dt=t-(n.openingAt??0);
    const phase=quiet?.matches?0:dt*8.2;
    const beat=sin(phase)+sin(phase*2)*.34;
    c.save();c.translate(x,y);
    const a=clamp(open*1.35);
    const size=.79+.23*open+.042*beat;
    c.scale(size,size);
    if(open>.04){
      glow(c,0,0,162,183,'#94e04f',(.53+.09*beat)*open);
    }
    const mid=open>.28?'#88d849':p.mid;
    const hot=open>.28?'#d8fc77':p.pore;
    const core=open>.28?'#faffbf':p.flame;
    c.lineJoin=c.lineCap='round';
    c.beginPath();c.moveTo(-2,-31);
    c.bezierCurveTo(19,-39,30,-6,16,19);
    c.lineTo(3,37);c.bezierCurveTo(-3,38,-24,8,-20,-11);
    c.bezierCurveTo(-19,-24,-14,-32,-2,-31);
    c.fillStyle=mid;c.fill();c.strokeStyle=night;c.lineWidth=4;c.stroke();
    oval(c,-3,-9,14,18,hot);
    oval(c,1,7,9,15,hot);
    line(c,-7,-22,-9,-18,core,3.8);
    oval(c,-3,-4,6+2*a,13+beat,core);
    line(c,-3,-1,0,15,core,5);
    c.beginPath();c.moveTo(-1,-33);c.quadraticCurveTo(1,-21,10,-16);
    c.quadraticCurveTo(17,-15,17,-1);c.lineWidth=2;c.strokeStyle='#45172f98';c.stroke();
    for(let i=0;i<3;i++){
      const q=phase*.3+2.01*i;
      oval(c,10*sin(q),-6+21*cos(q),1.2,2.1,core);
    }
    if(damage>.36)path(c,[-1,-17,4,-12,1,-7,7,-4,0,-6,2,-12],p.hide);
    if(open>.02){
      c.globalCompositeOperation='lighter';
      glow(c,-5,-5,64,100,'#b4e56a',open*(.41+.13*beat));
    }
    c.restore();
  }

  // The actual spore launch point is also the centre of its pressure valve.
  function spout(c,n,p,dir,t,arm){
    const a=arm*(dir===n.root.dir?1:.21);
    c.save();c.scale(dir,1);
    const x=56,y=-151;
    c.translate(x,y);c.rotate(.74-.28*a);
    const k=sin(t*4+dir);
    c.scale(1+a*.23,.98+.03*k);
    c.lineJoin='round';
    path(c,[-5,6,6,-3,20,19,23,39,12,56,-1,50,5,31],p.hide,ink,3.3);
    path(c,[-6,3,-1,-5,14,21,17,31,9,26],p.mid);
    line(c,7,4,14,22,p.light,2.2);
    oval(c,0,2,16,21,ink);oval(c,0,2,13,18,p.mid);
    oval(c,1,2,10,14,p.pore);oval(c,2,2,8,11,ink);
    oval(c,1,0,3+a*5,4+a*7,a>.5?p.flame:p.pore);
    oval(c,-5,-10,3.3,4,p.flame);
    c.restore();
    if(a>.08)glow(c,dir*x,y,80,89,p.pore,.7*a);
  }
  function coil(c,n,p,side,t,charge){
    const k=sin(t*4+side)*2;
    c.save();c.scale(side,1);
    c.lineCap=c.lineJoin='round';
    c.beginPath();c.moveTo(32,-138);
    c.bezierCurveTo(106,-162+k,89,-112,82,-93);
    c.bezierCurveTo(70,-68,96,-59+k,79,-22);
    c.quadraticCurveTo(76,-17,59,-7);
    for(const [w,col] of [[15,ink],[9,p.mid],[4,charge>.3?p.flame:p.pore]]){
      c.lineWidth=w;c.strokeStyle=col;c.stroke();
    }
    for(const [x,y,angle] of [[73,-138,-.975],[84,-101,.24],[82,-50,-.08]]){
      c.save();c.translate(x,y);c.rotate(angle);
      path(c,[-10,-6,10,-6,10,6,-10,6],steel,ink,2.5);
      line(c,-6,-5,4,-5,fossil,1.5);line(c,-5,2,3,2,p.pore,2.5);
      c.restore();
    }
    if(charge>0)glow(c,84,-128,49,139,p.pore,charge*.41);
    c.restore();
  }
  function mast(c,n,p,side,t,arm){
    c.save();c.scale(side,1);
    const hot=.3+.6*arm;
    const h=32+9*side;
    c.translate(29,-147);
    c.rotate(.28+arm*.14+.03*sin(t*4.52));
    path(c,[-9,-h+6,10,-h+6,10,27,-11,28],steel,ink,2.7);
    path(c,[-8,-h+8,7,-h+8,8,8,-7,12],night);
    for(let i=0;i<4;i++){
      const y=5-(h-3)*i*.25;
      line(c,-6,y,6,y-2,p.pore,3.1);
    }
    line(c,-5,-h+7,-5,2,p.flame,1.5);
    path(c,[-13,-h,13,-h,13,6-h,-14,8-h],steel,ink,2.4);
    line(c,-10,1-h,10,1-h,fossil,1.8);
    oval(c,-2,1-h,8,2,ink);
    glow(c,0,-h*.5,42,66,p.pore,hot*.55);
    c.restore();
  }
  function vent(c,p,side,t,arm,suction){
    c.save();c.scale(side,1);c.translate(55,-106);c.rotate(-.7+arm*.12);
    const w=17+4*arm+2*suction;
    path(c,[-13,-20,11,-20,18,4,4,39,-17,21],p.hide,ink,3.3);
    oval(c,0,0,w+3,28,ink);oval(c,0,0,w,25,steel);
    oval(c,0,0,w-3,20,p.pore);oval(c,0,0,w-5,17,night);
    c.scale(.72,1);c.rotate(t*(suction?8.6:1.75));
    for(let i=0;i<5;i++){
      c.rotate(PI*.4);
      path(c,[0,0,2,-8,12,-11,15,-5,5,2],p.mid,ink,1.3);
      line(c,3,-7,12,-10,p.light,1.45);
    }
    disk(c,0,0,4,p);
    c.restore();
  }
  function foot(c,dir,n,p,t,arm){
    c.save();c.scale(dir,1);c.translate(38,-13);
    const f=clamp(arm*(dir===n.root.dir?1:.06));
    const s=n.root.type;
    c.rotate(s==='forge'?.34+f*.42:.22+f*.29);
    const tone=s==='shell'?fossil:p.light;
    c.beginPath();c.moveTo(6,5);
    c.quadraticCurveTo(47,-5,24,-65-11*f);
    c.quadraticCurveTo(18,-31,-13,-9);
    c.closePath();c.fillStyle=p.hide;c.fill();c.strokeStyle=ink;c.lineWidth=3.1;c.stroke();
    line(c,2,-11,19,-27,tone,3.4);
    line(c,18,-26,24,-56-9*f,tone,2.6);
    line(c,24,-48-10*f,24,-62-9*f,p.flame,1.32);
    disk(c,9,-9,5.1,p);
    if(f>.05)glow(c,14,-11,81,73,p.pore,.82*f);
    c.restore();
  }
  function alive(c,n,time){
    const r=n.root,id=r.type,p=species[id];
    const kit=library(id,p);
    const e=global.GameEngine,off=n.x-e.cameraX-e.viewWidth*.5;
    const t=quiet?.matches?0:time;
    const phase=t*3.1+n.pulsePhase;
    const open=clamp(n.open||0);
    const arm=r.arm?clamp((time-r.alarm)/(r.fire-r.alarm)):0;
    const strain=r.cut==null?0:clamp((time-r.cut)/.52);
    const color=open>.35?'#aeff64':p.pore;
    const damage=1-clamp(n.hp/n.maxHp);
    const flash=clamp(n.hitFlash*9);
    const beat=sin(phase)+sin(phase*1.7)*.4;
    const turn=.025+.018*beat+.46*open+.071*strain+.045*damage;
    const tilt=.064*open-.017*beat;
    global.PropDepth.ground(c,n.x,n.y+4,kit.shade,188,109,false);
    c.save();c.translate(n.x,n.y);
    c.lineJoin=c.lineCap='round';
    glow(c,4,-83,214,226,color,.22+.051*beat+.15*arm);
    glow(c,0,3,226,28,color,.25+.14*open+.18*arm);
    for(const dir of [-1,1]){
      if(id==='feed')coil(c,n,p,dir,t,arm);
      if(id==='forge'||id==='reactor')mast(c,n,p,dir,t,arm);
    }
    const lift=(r.awake?1.7:.73)*beat;
    const press=quiet?.matches?0:flash*3.8;
    c.drawImage(kit.back,-78*p.w-off*.022,-180*p.h-lift+press,156*p.w,192*p.h+lift-press);
    gland(c,n,p,quiet?.matches?n.openingAt:time,off*.017,-106*p.h-lift);
    for(const dir of [-1,1]){
      const v=turn+.021*sin(phase+dir*1.16);
      valve(c,dir===-1?kit.lhs:kit.rhs,p,dir,off,v,lift-press,open*4,tilt);
    }
    for(const dir of [-1,1]){
      if(id==='spore')spout(c,n,p,dir,t,arm);
      if(id==='vent')vent(c,p,dir,t,arm,clamp(r.air));
    }
    c.drawImage(kit.foot,-113,-85,226,103);
    for(const dir of [-1,1])foot(c,dir,n,p,t,arm);
    if(arm){
      const x=r.dir*56;
      if(id!=='spore'){
        glow(c,x,-34,94,105,'#ff401e',.27+.54*arm);
        line(c,x-4,-23,x+7,-25,p.flame,1.9+arm*2);
      }
    }
    if(flash>0){
      const k=global.VfxSystem.reduced?.27:.65;
      glow(c,-21,-78,165,204,color,flash*k);
      if(time-r.flash<.19)glow(c,28,-108,134,176,p.flame,.45*flash);
    }
    if(open>.35){
      glow(c,off*.017,-111*p.h,100,121,'#aff665',open*.25);
    }
    // Read the same muzzle and blast light as the barrel and road.
    const art=global.ArtRemaster,blast=global.Detonation.light;
    const a=art._muzzleX-n.x,b=blast.x-n.x;
    const shot=art._muzzleFloor*clamp(1-abs(a)/345),heat=blast.power*clamp(1-abs(b)/391);
    if(shot>.01||heat>.01){
      const dir=shot>heat?a:b;
      glow(c,dir>0?45:-45,-84,125,189,'#ffad65',min(.46,.51*shot+.53*heat));
    }
    if(damage>0){
      const y=id==='forge'||id==='reactor'?-214:-196;
      c.fillStyle='#100a1aeb';
      global.GameRenderer._roundRectPath(c,-49,y,98,9,3);c.fill();
      c.fillStyle=damage<.65?'#fc5971':'#facc15';
      c.fillRect(-46,y+2,92*(1-damage),5);
    }
    c.restore();
  }

  function husk(c,n,t){
    if(t<0||t>=3.3)return;
    const id=n.root.type,p=species[id],kit=library(id,p);
    const e=global.GameEngine,off=n.x-e.cameraX-e.viewWidth*.5;
    const k=quiet?.matches?1:clamp(t/.54);
    const a=k*(2-k),fade=1-clamp((t-1.42)/1.88);
    c.save();c.translate(n.x,n.y);c.globalAlpha*=fade;
    c.drawImage(global.GameRenderer._getSoftShadowSprite(),-172,-13,344,32);
    if(t<.5)glow(c,0,-84,222,215,n.ruptured?'#aaf96a':p.pore,.77*clamp(1-2*t));
    for(const dir of [-1,1]){
      const swing=.97+(dir>0?.19:.05);
      const bounce=a*(1-a)*87;
      const start=(dir>0?.17:.11);
      c.save();c.translate(0,-bounce);c.scale(1,1-a*.79);
      valve(c,dir<0?kit.lhs:kit.rhs,p,dir,off,start+a*.3,41*a,
        a*(n.ruptured?44:23),a*swing);
      c.restore();
    }
    c.drawImage(kit.foot,-113,-85*(1-a*.7),226,103*(1-a*.7));
    if(n.ruptured)glow(c,0,-12,193,52,'#aeff79',.82*clamp(1-t*.58));
    c.restore();
  }
  function supported(n){
    return !!species[n.root?.type]&&!global.ArtRemaster?._classic;
  }
  global.Colony={supported,alive,husk};
})(window);
