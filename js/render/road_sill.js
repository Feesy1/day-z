(function(global){
  'use strict';
  // The cut edge, footings and top of the kerb occupy the last 256 rows of
  // the road texture. Reuse the same artwork on either rendering backend.
  function paint(c,key,w,mat,random){
    const city=key==='suburbs',park=key==='downtown',pier=key==='docks';
    const steel=key==='overpass'||key==='highway',soil=city||park;
    const accent='#'+mat[2].toString(16).padStart(6,'0');
    const ink='#060913';
    function tint(k){
      return 'rgb('+[16,8,0].map(n=>Math.round((mat[1]>>n&255)*k)).join(',')+')';
    }
    function block(x,y,dx,dy,color){
      c.fillStyle=color;c.fillRect(x,y,dx,dy);
    }
    function line(x,y,a,b,size,color){
      c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
    }
    function band(y,h,stops){
      const f=c.createLinearGradient(0,y,0,y+h);
      for(const [a,b] of stops)f.addColorStop(a,b);
      block(0,y,w,h,f);
    }
    function pipe(y,s,lit){
      band(y,s,[[0,ink],[.14,tint(.36)],[.32,tint(.68)],[.6,tint(.4)],[1,ink]]);
      if(lit){
        block(0,y+3,w,2,accent+'68');
        block(0,y+5,w,4,accent+'11');
      }
      for(let x=50;x<w;x+=320){
        block(x,y-2,18,s+5,ink);
        block(x+3,y-1,12,s+2,tint(.37));
        block(x+3,y+1,12,2,tint(.67));
        block(x+7,y+6,4,3,ink);
      }
    }
    function cables(x,y,span,sag){
      for(let i=0;i<3;i++){
        c.beginPath();c.moveTo(x,y);
        c.quadraticCurveTo(x+span*(.46+i*.06),y+2*sag+i*13,x+span,y+3);
        c.strokeStyle=i===1?tint(.27):ink;c.lineWidth=i===0?7:3;c.stroke();
      }
    }
    block(0,0,w,256,ink);
    if(soil){
      // Crumbling brick joints behind a torn curb, with old storm outlets.
      for(let j=0;j<7;j++){
        for(let x=-(j%2)*37;x<w;x+=80){
          const y=j*17;
          block(x,y,78,15,tint(.22+random()*.23));
          block(x,y,61+random()*17,2,'#8293ac20');
          if(random()<.18)line(x+22,y,x+12,y+15,2,ink);
        }
      }
      for(let x=135;x<w;x+=640){
        block(x,6,137,69,'#02040a');
        for(let i=6;i<130;i+=15){
          block(x+i,6,6,62,'#1c2431');
          block(x+i,6,2,46,'#475159');
        }
        block(x,44,137,6,'#151c2d');
        for(let i=0;i<9;i++){
          const a=x+154+random()*340;
          line(a,10,a+random()*4,21+random()*36,2+random()*9,'#04102076');
        }
        if(city)cables(x+240,9,180,22);
        if(park){
          for(let i=0;i<7;i++){
            const root=x+210+random()*340;
            let a=root,y=8,b=6+random()*7;
            for(let j=0;j<5;j++){
              const end=a+random()*28-14;
              line(a,y,end,y+14,b,'#080e13');
              line(a+1,y,end+1,y+14,b*.46,'#424032');
              line(a,y,end+24,y+17,b*.35,'#0e1114');
              b*=.7;y+=14;a=end;
            }
          }
        }
      }
    }else if(pier){
      block(0,8,w,65,'#08101d');
      for(let i=0;i<190;i++){
        const x=random()*w,y=22+random()*70;
        block(x,y,10+random()*57,1.3,random()<.75?'#576d8126':'#667c905b');
      }
      for(let x=0;x<w;x+=240){
        line(x,77,x+192,7,23,ink);line(x,73,x+192,4,13,'#24202a');
        cables(x+29,11,214,21+x%31);
      }
    }else if(steel){
      for(let x=0;x<w;x+=240){
        block(x+18,10,208,67,'#121927');
        line(x,10,x+115,57,15,'#2b2c39');
        line(x+115,57,x+240,10,15,'#2b2c39');
        line(x,9,x+115,56,2,'#54505b');
        line(x+115,56,x+240,9,2,'#54505b');
        block(x,58,240,15,tint(.64));block(x,60,240,2,tint(.9));
      }
      for(let x=72;x<w;x+=480)cables(x,12,258,37);
    }else{
      for(let x=0;x<w;x+=160){
        block(x+2,0,156,76,tint(.26));
        block(x+12,0,132,67,ink);
        for(let i=18;i<=135;i+=11)block(x+i,8,3,47,tint(.55));
      }
      pipe(16,12,false);pipe(31,20,true);
      for(let x=180;x<w;x+=640)cables(x,1,126+random()*80,36);
    }
    band(0,112,[[0,'#000410fc'],[.11,'#010818ad'],[.21,'#06091522'],[.41,'#06091569'],[1,ink]]);
    block(0,112,w,50,ink);
    // Warm grey upper stones and cold front bevel. Leave gutters for mipmaps.
    band(164,44,[[0,tint(.71)],[.08,tint(1.13)],[.13,tint(1.45)],[.35,tint(1.21)],[1,tint(1.06)]]);
    band(212,44,[[0,tint(1.22)],[.23,tint(.68)],[.41,tint(.59)],[.65,tint(.52)],[1,tint(.31)]]);
    for(let i=0;i<390;i++){
      const x=random()*w,y=166+random()*79,span=1+random()*(soil?18:49);
      const n=pier?random()*3:random()*6-3;
      line(x,y,x+span,y+n,1+random()*3,random()<.4?'#efddba26':'#090e202a');
    }
    for(let i=0;i<91;i++){
      const x=random()*w,y=197+random()*7,s=3+random()*12;
      line(x,y,x+s,204,s*.62,'#171f328e');
      line(x,203,x+s,203,1.5,'#c2b19073');
      line(x+3,218,x+s*.73,224+random()*19,s*.7,i%3?'#1a162046':'#62351a61');
    }
    if(soil){
      for(let i=0;i<47;i++){
        const a=random()*w,y=167+random()*22;
        line(a,y,a-7,y+9,3,'#151628aa');
        line(a-7,y+9,a+8,y+13,1.5,'#14152ab0');
        if(i%3===0)line(a-6,y+9,a-13,y+15,1.3,'#12162891');
      }
    }
    for(let i=0;i<68;i++){
      const x=random()*w,y=208+random()*39;
      block(x,y,3+random()*41,1+random()*3,'#04091a60');
    }
  }
  global.RoadSill={paint};
})(window);