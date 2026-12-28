(function(global){
  'use strict';
  // Static level geometry. Y is height above the actor plane, Z points toward
  // the viewer. Positions are shared by all repetitions of the strip.
  function build(surface,emit){
    const {w,back,front,key,mat}=surface;
    const steel=mat[1], signal=mat[2], ink=0x080e19, dark=0x1a202e;
    const points=[],indices=[];
    function face(a,b,c,d,color,shade=1,material=0,side=0){
      if(emit){
        emit.face(a,b,c,d,color,shade,material,side);
        return;
      }
      const offset=points.length/7;
      const r=(color>>16)*shade/255,g=(color>>8&255)*shade/255,v=(color&255)*shade/255;
      points.push(...a,r,g,v,material,...b,r,g,v,material,...c,r,g,v,material);
      indices.push(offset,offset+1,offset+2);
      if(d){
        points.push(...d,r,g,v,material);
        indices.push(offset+2,offset+3,offset);
      }
    }
    function lid(x,y,z,dx,dz,col,s=1,m=0,skew=0){
      face([x,y,z],[x+dx,y,z],[x+dx+skew,y,z+dz],[x+skew,y,z+dz],col,s,m);
    }
    function panel(x,y,z,dx,dy,col,s=1,m=0,skew=0){
      face([x,y,z],[x+dx,y,z],[x+dx+skew,y+dy,z],[x+skew,y+dy,z],col,s,m);
    }
    function box(x,y,z,dx,dy,dz,col,s=1,lip=false){
      const a=x+dx,b=y+dy,f=z+dz;
      lid(x,b,z,dx,dz,lip?0xffffff:col,lip?s:s*1.35,lip?6:0);
      panel(x,y,f,dx,dy,lip?0xffffff:col,lip?s:s*.76,lip?7:0);
      face([x,y,z],[x,b,z],[x,b,f],[x,y,f],col,s*.51,0,-1);
      face([a,y,z],[a,b,z],[a,b,f],[a,y,f],col,s*.62,0,1);
      if(!emit)face([x,y,z],[x,y,f],[a,y,f],[a,y,z],col,s*.44);
    }
    function post(x,y,z,r,rt,h,col,n=10){
      if(emit){emit.post(x,y,z,r,rt,h,col,n);return;}
      for(let j=0;j<n;j++){
        const a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n;
        const t=[x+rt*Math.cos(a),y+h,z+rt*Math.sin(a)];
        const u=[x+rt*Math.cos(b),y+h,z+rt*Math.sin(b)];
        const s=.45+.45*Math.max(0,Math.sin(a+.8))+(j===0?.34:0);
        face([x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],u,t,col,s);
        face(t,u,[x,y+h,z],null,col,1.3);
      }
    }
    function rivet(x,y,z){
      panel(x-2,y-2,z,4,4,ink);panel(x-1,y-.5,z+.18,2,2,0xa2acb0);
    }
    function hazard(x,y,z,span,h,col){
      panel(x,y,z,span,h,ink);
      for(let a=5;a<span-18;a+=25)panel(x+a,y+1,z+.2,11,h-2,col,.93,0,9);
    }
    function bumper(x,z,span,col){
      box(x,0,z,span,10,34,0x383d49);
      box(x+3,9,z+2,span-6,9,29,0x606574);
      face([x+3,18,z+31],[x+span-3,18,z+31],[x+span-5,38,z+22],[x+5,38,z+22],0x383c46);
      box(x+5,38,z+7,span-10,15,15,0x575560);
      hazard(x+8,39,z+22.4,span-16,13,col);
      panel(x+4,11,z+31.5,span-8,3,dark);
      for(let i=14;i<span-10;i+=span-28)rivet(x+i,16,z+32);
    }
    function drain(x,y,z,len){
      lid(x,y,z,len,23,ink);
      for(let a=3;a<len-2;a+=10)lid(x+a,y+.3,z,5,23,steel,1.2);
      lid(x,y+.6,z+9,len,2,steel,1.1);
    }
    function guard(x,z){
      box(x-12,0,z-6,24,7,22,dark);
      box(x-7,6,z,14,55,9,steel);
      box(x-10,61,z-2,20,5,13,dark);
      box(x-7,64,z+1,14,7,9,signal);
      panel(x-5,66,z+10.3,10,3,0xffdb94,1,2);
    }
    // A single, properly perspective-correct road plane, including the underside
    // of the near kerb. It continues behind the HUD on tall phones.
    lid(0,0,back,w,front-back,0xffffff,1,1);
    if(key==='pier'){
      // Slim beveled joints, a raised timber lip, and the original rusty
      // fascia with iron knee straps. Front and back parallax independently.
      panel(0,-190,front-1,w,190,ink);
      panel(0,-37.4,front,w,37.4,0xffffff,1,4);
      box(0,-10,back,w,14,8,0x263244);
      lid(0,4.2,back+1,w,3,0x899785);
      for(let x=0;x<w;x+=120)lid(x+4,4.4,back,31,6,0xe8a44a,1,2);
      for(let j=1;j<5;j++){
        const z=back+j*50.6;
        lid(0,.35,z,w,2,ink);
        for(let i=0;i<6;i++)lid(i*320+j*7,.46,z-1.6,155+(j*29+i*13)%127,1.4,0x557483,.85);
      }
      for(let x=0;x<w;x+=320){
        const edge=x+28;
        box(x+1,-4,front-8,318,7,9,0x3e3d42);
        lid(x+1,3.3,front-5,318,3,0x8c785f);
        lid(x+8,3.6,front-7,105,1.5,0xd18d59);
        box(edge,-52,front-11,23,58,18,0x292d37);
        box(edge+2,1,front-22,19,5,28,0x524c48);
        rivet(edge+11,-4,front+7.5);rivet(edge+11,-20,front+7.5);
        box(edge-12,-57,front-7,48,13,12,dark);
        box(edge-7,-180,front-14,38,122,16,steel,.6);
      }
    }else if(key==='train'){
      box(0,-6,back,w,10,9,steel);
      box(0,-6,front-7,w,9,7,dark);
      for(let x=0;x<w;x+=748){
        const edge=x+369;
        panel(x,-13,front-1,748,8,ink);
        for(let i=-1;i<2;i++){
          const a=edge+i*235-72;
          box(a,-8,front-6,144,11,8,steel);
          lid(a,3.2,front-6,144,2,0xb7c7d0);
          for(let j=0;j<4;j++)rivet(a+8+43*j,-2,front+2.3);
        }
        hazard(edge-63,-10,front+3,126,12,signal);
        for(const a of [edge-86,edge+71]){
          box(a,-10,front-7,15,15,12,dark);
          panel(a+3,-6,front+5.4,9,7,0xffad48,1,3);
        }
        for(const a of [edge-288,edge+140]){
          box(a,0,-85,144,15,41,dark);
          box(a+3,14,-84,138,4,38,steel);
          panel(a+6,3,-43.8,132,9,steel,.74);
          for(let i=10;i<135;i+=11)panel(a+i,4,-43,5,7,ink);
        }
      }
    }else{
      const docks=key==='docks',city=key==='suburbs',cemetery=key==='downtown';
      const bridge=key==='overpass',prison=key==='highway',lab=key==='industrial',red=key==='reactor';
      const cold=key==='slaughter',factory=key==='factory',platform=key==='subway',camp=key==='quarantine';
      const step=cemetery?96:docks||bridge?240:160;
      // The leading edge is a cutaway, with support beams below the walking surface.
      panel(0,-250,179,w,250,0xffffff,1,5);
      panel(0,-14,182,w,7,steel,.35);
      for(let i=0,x=0;x<w;x+=step,i++){
        const y=cemetery?8+(i*17%6):docks?13:9;
        const tint=1-(i*11%5)*.045;
        box(x+1,-9,143,step-2,y+9,37,steel,tint,true);
        lid(x+1,y+.14,177,step-2,2,0xb2b8bc,.73*tint);
        panel(x+2,4,180.2,step-4,2,ink,.91);
        panel(x+2,-8,180.2,step-4,2,ink);
        if(city||cemetery){
          if(i%3===0)drain(x+8,y+.3,150,step-16);
          else{
            const a=x+19+i*137%(step-37);
            lid(a,y+.3,145,3,17,dark,1,0,-6);
            lid(a-6,y+.31,162,4,17,ink,1,0,14);
            panel(a+8,y-7,180.25,4,8,dark,1,0,3);
            lid(x+2,y+.2,144,step*.6,5,0xa4adbc,.72);
            if(cemetery)lid(x+3,y+.32,145,19,17,signal,.68,0,6);
          }
          if(i%4===2)box(x+14,-26,178,step-28,16,5,dark);
        }else if(docks){
          for(let j=0;j<5;j++)lid(x+11+j*29,y+.15,148+(j*17%26),38+j*7,1.7,0x302728,1,0,j-2);
          box(x+4,-28,142,36,y+30,44,dark);
          for(let a=10;a<40;a+=24)rivet(x+a,0,186.5);
          box(x+9,-130,161,26,101,17,steel,.62);
        }else{
          if(cold||lab||red||factory)drain(x+12,y+.3,149,step-24);
          else if(platform){
            lid(x+1,y+.2,149,step-2,23,signal,.8);
            for(let a=8;a<step-3;a+=12)lid(x+a,y+.4,154,6,9,ink);
          }else if(bridge){
            box(x+1,-31,143,26,43,43,dark);
            lid(x+4,12.5,145,20,37,steel);
            lid(x+12,12.7,145,4,37,ink);
            lid(x+32,y+.25,147,step-40,25,dark);
            panel(x+40,-6,181,64,10,ink);
            panel(x+45,-4,181.3,54,6,signal,.85,2);
          }else{
            lid(x+1,y+.25,147,step-2,19,(i%2&&!prison)?0x9ca5af:signal,.9);
            lid(x+21,y+.35,147,18,19,steel,1,0,11);
          }
          rivet(x+8,-2,180.5);rivet(x+step-8,-2,180.5);
          if(lab||red||factory||cold){
            panel(x+14,-6,180.4,step-28,7,ink);
            panel(x+19,-4,180.6,step-38,3,signal,.81,2);
          }
          box(x+3,-57,177,13,48,8,dark);
          if(i%2===0)panel(x+17,-47,181,14,33,steel,.43,0,37);
        }
      }
      // Far fixtures sit behind both combatants and the interactable props.
      if(bridge||prison){
        for(let x=80;x<w;x+=480)guard(x,back+5);
        for(let x=0;x<w;x+=960){
          box(x,27,back+16,630,17,6,steel);
          panel(x,32,back+22.5,630,4,dark);
          panel(x,42,back+22.5,630,2,0x95989f);
          panel(x,26,back+22.5,630,2,ink);
          bumper(x+687,back+2,194,signal);
        }
      }else if(city){
        bumper(1460,back+7,168,0xa14d39);
      }else if(cemetery){
        for(let x=40;x<w;x+=320){
          box(x,0,back+4,47,10,38,dark);
          box(x+4,10,back+7,39,7,31,steel,.76);
          box(x+10,17,back+10,27,31,24,steel,.65);
          box(x+7,48,back+7,33,6,30,steel);
          post(x+24,54,back+22,9,2,13,steel,6);
          for(let j=0;j<8;j++){
            const dz=back+26;
            const y=30-13*Math.sin(Math.PI*j/8),dy=30-13*Math.sin(Math.PI*(j+1)/8);
            face([x+35+j*38,y,dz],[x+73+j*38,dy,dz],[x+73+j*38,dy+3,dz],[x+35+j*38,y+3,dz],ink);
          }
        }
      }else if(docks){
        for(let x=119;x<w;x+=640){
          box(x-30,0,back+4,60,8,47,ink);
          post(x,8,back+28,19,12,31,dark);
          post(x,39,back+28,24,21,8,steel);
          for(let j=0;j<3;j++)post(x,12+6*j,back+28,19-j,19-j,4,0xab8761);
        }
      }else if(camp){
        for(let x=140;x<w;x+=640){
          bumper(x,back+2,244,signal);
          guard(x+222,back+6);
        }
      }else if(!platform){
        // Recessed service conduits. Their luminous band changes with location.
        for(let x=75;x<w;x+=480){
          box(x,0,back+4,270,24,23,dark);
          panel(x+4,9,back+27.3,262,9,steel,.94);
          panel(x+4,15,back+27.6,262,3,signal,.97,2);
          for(let a=0;a<3;a++){
            box(x+a*125,0,back+1,20,33,31,steel,.76);
            rivet(x+10+a*125,21,back+32.4);
          }
        }
      }
    }
    if(emit)return;
    return {points:new Float32Array(points),indices:new Uint16Array(indices)};
  }
  global.RoadMesh={build};
})(window);
