// A swept wing, two intakes and a centreline rack. The far wing rolls
// behind the fuselage, and the near wing passes in front of the engine.
(function(global){
  'use strict';
  function fighter(c,t,angle=.32,exhaust=true){
    const {path,line,glow}=global.District;
    const cs=Math.cos(angle),sn=Math.sin(angle),ink='#080f19';
    function pt(x,y,z){
      const zz=z*cs-y*sn,scale=810/(810-zz);
      return [(x+zz*.123)*scale,(y*cs+z*sn)*scale];
    }
    function plate(fill,l,data){
      const points=[];
      for(let i=0;i<data.length;i+=3)points.push(...pt(data[i],data[i+1],data[i+2]));
      path(c,points,fill,l?ink:null,l);
    }
    function mark(col,w,...q){
      const a=pt(q[0],q[1],q[2]),b=pt(q[3],q[4],q[5]);
      line(c,...a,...b,col,w);
    }
    function wing(s){
      plate(s>0?'#697986':'#41515b',3,[
        37,2,13*s,-97,1,146*s,-142,0,148*s,-78,0,42*s,-97,0,15*s
      ]);
      plate(s>0?'#aab6b7':'#6d8189',0,[30,2,16*s,-98,1,144*s,-76,0,77*s]);
      plate('#243449',1.8,[-33,0,74*s,-61,1,104*s,-112,1,104*s,-92,2,74*s]);
      plate('#fea52f',0,[-96,0,142*s,-111,0,146*s,-87,0,110*s,-70,0,111*s]);
      mark('#233343',1.5,-11,0,s*55,-85,0,s*55);
      mark('#ffc564',3,-45,1,s*84,-85,1,s*84);
      // Horizontal stabilizer and canted tail fin.
      plate('#485966',2.4,[-105,0,s*12,-155,0,s*62,-186,0,s*64,-157,0,s*15]);
      plate('#394550',2.8,[-82,-3,14*s,-142,-55,23*s,-171,-55,23*s,-137,-1,18*s]);
      plate('#e4802e',0,[-130,-43,22*s,-142,-53,23*s,-168,-53,23*s,-163,-43,23*s]);
      plate('#8796a0',0,[-99,-11,17*s,-122,-31,20*s,-150,-31,20*s,-138,-16,18*s]);
      mark('#e5debd',1.7,-143,-27,20*s,-113,-24,18*s);
    }
    c.save();c.lineJoin='round';c.lineCap='round';
    if(exhaust){
      const tail=c.createLinearGradient(-512,0,-157,0);
      tail.addColorStop(0,'#e6f4ff00');tail.addColorStop(.71,'#bae8ff5a');tail.addColorStop(1,'#ffb541dc');
      for(const s of [-1,1]){
        const [x,y]=pt(-162,7,s*10);
        path(c,[x,y-6,-532,y+20,-210,y+10,x,y+6],tail);
        path(c,[x,y-5,x-58-9*Math.cos(t*42),y+3,x,y+6],'#ffb537');
        glow(c,x-3,y,114,64,'#ff8324',.82);
        line(c,x,y,x-30,y+1,'#fff5b4',4);
      }
    }
    wing(-1);
    plate('#21313e',3,[-161,1,-17,-57,-16,-18,54,-8,-16,174,2,0,132,9,9,21,21,13,-127,18,16,-161,11,15]);
    plate('#728594',2,[-155,-8,0,-65,-18,0,42,-14,0,140,-5,2,189,4,0,121,7,10,-55,8,19,-155,3,16]);
    plate('#c7d2ca',0,[-134,-8,0,-62,-16,0,69,-11,3,121,-4,4,14,-5,8]);
    plate('#203040',0,[124,-5,3,190,4,1,123,7,11,131,1,11]);
    mark('#b7c8c0',2,189,4,0,203,4,0);
    plate('#112539',2.5,[4,-16,7,44,-34,3,71,-34,4,105,-11,5,71,-6,9,16,-9,10]);
    plate('#4ba1c4',0,[29,-18,9,47,-31,8,68,-31,8,88,-16,8,53,-16,9]);
    mark('#dbf8fc',3,48,-31,8,67,-31,8);
    mark('#0c1a28',4,53,-30,10,57,-12,10);
    plate('#0c1e30',2,[39,-1,17,57,14,15,-26,24,17,-58,11,14]);
    plate('#445769',1.7,[24,1,18,38,14,16,-31,19,20,-68,12,16]);
    mark('#eb9951',4,8,-2,18,22,17,16);
    for(let i=0;i<4;i++)mark('#101c25',3,-130+i*12,-6,13,-124+i*12,6,13);
    wing(1);
    plate('#131f2e',2,[-154,-6,14,-164,-4,14,-169,13,16,-149,13,16]);
    const [x,y]=pt(-166,4,16);
    glow(c,x,y,49,33,'#ffb14d',.87);
    mark('#ffe3a2',3,-166,-1,15,-168,11,15);
    c.restore();
  }

  const release=i=>.32+i*.134;
  function pose(e,f,t){
    const lift=Math.max(0,t-.57),y=Math.max(120,e.groundY*.235)+21*Math.sin(t*5)-lift*lift*480;
    return {x:f.x+f.dir*(2040*t-803),y:y-e.groundY,roll:.32+.16*Math.cos(t*6.28),pitch:.084-lift*.91};
  }
  function draw(c,e,f){
    const {path,line,glow}=global.District;
    const age=e.time-f.start;
    const jet=pose(e,f,age);
    if(jet.x>e.cameraX-231 && jet.x<e.cameraX+e.viewWidth+231){
      c.save();c.translate(jet.x,jet.y);c.scale(f.dir*.66,.66);c.rotate(jet.pitch);
      fighter(c,e.time,jet.roll);
      c.restore();
    }
    for(let i=f.step;i<f.marks.length;i++){
      const m=f.marks[i],start=release(i);
      if(age<start)continue;
      const p=pose(e,f,start);
      const u=Math.min(1,(age-start)/(m.at-f.start-start));
      const h=-18-p.y-14;
      const dy=h*(.39+1.22*u);
      const x=p.x+(m.x-p.x)*u,y=p.y+14+h*u*(.39+.61*u);
      c.save();c.translate(x,y);
      c.rotate(Math.atan2(dy,m.x-p.x)-Math.PI/2);
      const length=(global.VfxSystem.reduced?48:146)*Math.min(u*4.4,1);
      const trail=c.createLinearGradient(0,-length-14,0,-13);
      trail.addColorStop(0,'#c7e9ff00');trail.addColorStop(.77,'#7ecbff9e');trail.addColorStop(1,'#fdffd6');
      path(c,[-3,-13,-10,-length-14,12,-length-14,3,-13],trail);
      path(c,[0,16,-6,9,-6,-10,-11,-18,-3,-16,0,-20,4,-16,10,-19,6,-10,6,8],'#466485','#091323',1.9);
      path(c,[0,14,-4,8,-4,-12,0,-11],'#c9eeff');
      line(c,-5,2,6,2,'#f4bd52',3);glow(c,0,-18,43,59,'#90dcff',.94);
      c.restore();
    }
    return jet.x;
  }
  global.AirSupport={fighter,draw};
})(window);
