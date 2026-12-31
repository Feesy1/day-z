// A single atlas holds the retained artwork, articulated silhouettes and
// hand grips. Layout and drawing run once on load, never during a pose.
(function(global){
  'use strict';
  const M=global.DayZMotion;
  const ink='#150e1c';
  const flesh=['#ffcf6a','#d69c54','#ac6635','#67392d','#462036'];
  const tan=['#ffb957','#e78a48','#c0542f','#883127','#552029'];
  const gold=['#fff093','#ddba65','#a76e39','#714031','#46223a'];
  const plum=['#ad90a3','#70566c','#4f384d','#332034','#201428'];
  const slate=['#a5a7c7','#666f94','#484e73','#2e2f52','#222039'];
  const lavender=['#9085ca','#6856a5','#443679','#281e55','#190f33'];
  const materials={
    11:[slate,8.3],18:[gold,7.49],19:[plum,8.26],
    20:[['#fbbe76','#c58459','#835047','#47232b','#221725'],5.81],21:[flesh,9.36],
    22:[slate,6.8],23:[lavender,10.3],25:[['#fff2a1','#f5ce71','#c08d4a','#815036','#49292b'],6],
    26:[gold,9.6],27:[tan,8.755],28:[plum,7.79]
  };
  function path(c,d,fill,l=0,border=ink){
    const s=new global.Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(s);}
    if(l){c.strokeStyle=border;c.lineWidth=l;c.stroke(s);}
  }
  // A soft-sided bridge runs from the wrist into the palm. Its open
  // end is buried in the forearm. The handle sits above the bridge and
  // below the folded fingers, so neither the palm nor the tool floats.
  function base(c,palette,width){
    const [sun,top,face,dark,deep]=palette;
    c.save();c.scale(width,1);
    const d='M-21 -31 Q-18 -9 -31 14 L-34 27 Q-26 46 -7 46 Q19 47 33 32 Q36 17 26 6 L20 -32';
    path(c,d,face,6.6);
    path(c,'M-20 -29 L-8 -31 L-9 -6 L-1 -14 L-3 6 L-22 21 L-27 30 L-28 15 L-21 1Z',top);
    path(c,'M14 -29 L19 -30 L18 -19 L23 -2 L20 -5 L32 21 Q28 41 2 43 L-6 28 L7 1 L7 11Z',dark);
    path(c,'M-32 19 Q-11 -7 20 1 L-3 8 L-13 22Z',dark);
    c.restore();
  }
  function fist(c,palette,side,glove){
    const [sun,top,face,dark,deep]=palette;
    if(side)c.scale(-1,1);
    c.scale(.963,1.005);
    path(c,'M-43 -13 C-37 -29 -15 -41 7 -39 Q29 -38 40 -17 L40 19 Q30 34 8 37 Q-8 43 -31 30 Q-43 26 -43 -13Z',dark,6);
    path(c,'M-37 -20 Q-14 -42 17 -35 L-1 -25 L23 -17 L-30 -8Z',top);
    path(c,'M-39 6 Q-21 -2 -5 12 L25 15 L31 23 Q24 36 -2 38 Q-30 30 -39 24Z',deep);
    path(c,'M-36 13 Q-29 3 -18 13 L3 23 L24 22 L13 32 L-4 33 Q-32 29 -36 13Z',face);
    path(c,'M-35 12 L-25 11 L-13 20 L-25 19 L-22 25Z',top);
    for(let i=3;i>=0;i--){
      c.save();c.translate(-30+19.7*i,[-4,-6,-3,2][i]);
      c.rotate([.15,.06,-.041,-.19][i]);c.scale(1,[.88,1,.97,.77][i]);
      path(c,'M-12 -14 Q-12 -26 -4 -28 Q7 -30 11 -19 L11 4 L8 17 Q3 25 -6 22 Q-12 21 -12 7Z',dark,4.4);
      path(c,'M-10 -16 Q-9 -26 -3 -26 Q8 -29 10 -16 L9 -4 L3 10 L-9 10Z',face);
      path(c,'M-10 -18 Q-7 -26 2 -25 Q8 -23 8 -14 L4 -11 L8 -8 L-2 -10 L-8 -3Z',top);
      path(c,side?'M-4 -24 L6 -22 L8 -13 L4 -19 L-6 -21Z':'M-11 -15 L-7 -24 L3 -24 L-4 -21 L-9 -12Z',sun);
      path(c,'M-9 6 L5 3 L8 -3 L7 12 L2 16 L-7 11 L-4 10Z',dark);
      path(c,'M-9 14 Q1 21 7 11 Q6 23 -4 20Z',deep);
      if(glove)path(c,'M-9 -3 L6 -6 L7 0 L-8 3Z',dark);
      c.restore();
    }
    path(c,'M27 29 Q20 31 16 24 L16 14 L27 11 L39 -7 Q47 -5 44 11 Q42 30 27 29Z',dark,4.6);
    path(c,'M21 25 L18 22 L18 17 L27 16 L40 -1 Q43 8 37 15 L28 22 L26 19Z',face);
    path(c,'M19 19 L28 15 L39 1 Q34 15 19 19Z',top);
  }
  function add(r,key,x0,y0,x1,y1,draw){
    const w=Math.ceil((x1-x0)*11),h=Math.ceil((y1-y0)*11);
    r.pieces[key]={w,h,x0,y0,x1,y1,draw};
    const edge=[];
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      edge.push((x0+x1)/2+(x1-x0)*.44*Math.cos(a),(y0+y1)/2+(y1-y0)*.44*Math.sin(a));
    }
    r.edge[key]=edge;
  }
  function hands(r) {
    const cloth=materials[r.num];
    if(cloth){
      const [color,radius]=cloth;
      for(let i=0;i<2;i++){
        const boot=[11,19,20,22,23,28].includes(r.num);
        add(r,'knuckle'+i,-radius,-radius,radius,radius,c=>fist(c,color,i,boot));
        const w=Math.min(1.13,Math.max(.7,r.arms[i].gripR/radius));
        add(r,'under'+i,-radius,-radius,radius,radius,c=>base(c,color,w));
      }
      r.pieces.palm=r.pieces.under0;r.edge.palm=r.edge.under0;
    }
  }
  // Lay out only the cells still in use. Shared boots and hand backs
  // keep one source rectangle even if their pivots or scale differ.
  const pad=4;
  function arrange(tiles,width){
    const spans=[{x:0,end:width,y:0}];
    let height=0,right=0;
    for(const t of tiles){
      const w=t.w+2*pad,h=t.h+2*pad;
      let y=Infinity,index=0,tail=0;
      for(let i=0;i<spans.length;i++){
        const end=spans[i].x+w;
        if(end>width)break;
        let j=i,top=spans[i].y;
        while(spans[j].end<end)top=Math.max(top,spans[++j].y);
        if(top<y){y=top;index=i;tail=j;}
      }
      const x=spans[index].x;
      t.x=x+pad;t.y=y+pad;
      const end=x+w,base=y+h;
      if(spans[tail].end>end)spans[tail--].x=end;
      spans.splice(index,tail-index+1,{x,end,y:base});
      right=Math.max(end,right);
      height=Math.max(height,base);
    }
    return {width:right,height};
  }
  // Pixel margins measured outside the ink of the local vector cells.
  // Reserve three pixels on all sides in addition to the atlas gutter.
  // A change in the cell size invalidates its measurements.
  const margins=[
    null,
    {"hand1":[191,185,14,3,23,21],"hand0":[221,184,25,11,2,24],"hand0_0":[221,184,17,11,2,17],"hand0_2":[221,184,34,11,2,30],"hand0_3":[221,184,43,11,2,37],"hand0_4":[221,184,51,11,2,44],"hand1_0":[191,185,9,3,21,16],"hand1_2":[191,185,17,3,28,35],"hand1_3":[191,185,16,3,28,48],"hand1_4":[191,185,16,3,28,53],"trim_upper1":[114,207,24,30,24,111],"trim_thigh0":[140,241,33,118,42,59],"hem_calf0":[138,93,8,15,8,18],"hem_calf1":[138,93,8,15,8,18],"shoe0vb3":[227,171,16,7,5,6],"shoe0vb2":[227,171,13,7,5,5],"shoe0vb1":[227,171,10,7,6,3],"shoe0va1":[227,171,9,7,6,2],"shoe0va2":[227,171,11,7,6,2],"shoe0va3":[227,171,13,7,6,2]},
    {"chest":[417,437,72,14,39,14],"shoe1":[225,186,6,8,6,2],"hand1":[189,220,22,19,22,43],"hand0":[189,220,10,19,17,31],"mark_upper0":[150,212,18,6,21,85],"hem_calf0":[143,107,7,16,8,20],"mark_upper1":[147,231,14,0,15,83],"hem_calf1":[143,107,7,16,8,20],"i_hand1":[128,149,7,5,7,21],"shoe0vb3":[225,186,16,8,5,7],"shoe0vb2":[225,186,13,8,5,5],"shoe0vb1":[225,186,10,8,6,4],"shoe0va1":[225,186,9,8,6,2],"shoe0va2":[225,186,11,8,6,2],"shoe0va3":[225,186,13,8,6,2]},
    {"hand1":[183,177,13,3,22,20],"hand0":[209,174,24,10,2,22],"hand0_0":[209,174,16,10,2,16],"hand0_2":[209,174,32,10,2,28],"hand0_3":[209,174,40,10,2,35],"hand0_4":[209,174,48,10,2,42],"hand1_0":[183,177,8,3,20,15],"hand1_2":[183,177,16,3,27,33],"hand1_3":[183,177,15,3,27,46],"hand1_4":[183,177,15,3,27,50],"trim_upper1":[111,194,23,29,23,103],"mark_fore1":[92,190,45,69,33,97],"hem_calf0":[125,88,7,14,7,17],"hem_calf1":[125,88,7,14,7,17],"shoe0vb3":[224,171,16,7,5,6],"shoe0vb2":[224,171,13,7,5,5],"shoe0vb1":[224,171,9,7,5,3],"shoe0va1":[224,171,9,7,6,2],"shoe0va2":[224,171,11,7,6,2],"shoe0va3":[224,171,13,7,6,2]},
    {"hand1":[171,165,12,3,21,18],"hand0":[188,182,13,3,23,21],"hand0_0":[188,182,9,3,20,15],"hand0_2":[188,182,17,3,28,34],"hand0_3":[188,182,15,3,28,48],"hand0_4":[188,182,15,3,28,52],"hand1_0":[171,165,8,3,18,13],"hand1_2":[171,165,15,3,25,31],"hand1_3":[171,165,14,3,25,43],"hand1_4":[171,165,14,3,25,47],"mark_fore0":[121,202,11,44,12,32],"trim_upper1":[119,207,26,32,26,108],"mark_calf0":[132,257,7,64,8,13],"hem_calf1":[138,85,8,14,8,17]},
    {"hand1":[147,174,12,16,8,9],"hand0":[165,157,11,5,3,9],"mark_fore1":[115,228,54,53,36,142],"hem_calf0":[153,96,8,16,9,19],"hem_calf1":[153,96,8,16,9,19],"hand0_2":[165,157,21,12,3,15],"hand0_3":[165,157,30,20,3,21],"hand0_4":[165,157,33,27,3,21],"hand0_5":[165,157,33,30,3,21]},
    {"hand1":[165,157,4,31,3,3],"mark_fore0":[116,203,10,133,11,20],"trim_upper1":[102,192,25,33,32,114],"mark_fore1":[116,205,10,135,11,20],"trim_thigh0":[119,230,20,131,38,39],"hem_calf0":[133,83,7,13,8,16],"hem_calf1":[133,83,7,13,8,16],"hand0_2":[165,157,16,13,3,10],"hand0_3":[165,157,31,21,3,17],"hand0_4":[165,157,36,27,3,21],"hand0_5":[165,157,33,30,3,21],"hand1_0":[165,157,2,32,3,2],"hand1_2":[165,157,13,31,3,7],"hand1_3":[165,157,23,30,3,14],"hand1_4":[165,157,32,30,3,20],"hand1_5":[165,157,33,30,3,21]},
    {"ruff":[260,195,13,16,10,13]},
    {"hand1":[163,127,20,1,15,4],"yoke":[177,119,8,5,3,13],"hand1_2":[163,121,25,1,20,4],"hand1_3":[163,115,30,1,26,5],"hand1_4":[163,109,36,1,31,6],"trim_upper0":[142,260,7,27,7,44],"mark_fore0":[101,238,13,73,14,25],"trim_upper1":[142,263,7,27,7,44],"mark_fore1":[101,239,13,73,14,25],"mark_thigh0":[135,241,51,108,47,119],"mark_thigh1":[135,244,51,109,47,120]},
    {"mark_upper0":[134,216,13,99,13,76],"mark_fore0":[130,221,12,88,12,40],"mark_upper1":[134,217,13,45,13,76],"mark_fore1":[130,214,12,84,12,38],"trim_thigh0":[135,237,8,136,9,74],"hem_calf0":[133,78,7,13,8,15],"trim_thigh1":[135,239,8,137,9,75],"hem_calf1":[133,78,7,13,8,15]},
    {"hand1":[146,180,12,17,8,9],"hand0":[165,157,11,5,3,9],"mark_fore0":[122,175,12,97,12,22],"trim_thigh0":[130,247,26,133,41,54],"hem_calf0":[137,85,7,14,8,17],"hem_calf1":[137,85,7,14,8,17],"hand0_2":[165,157,21,12,3,15],"hand0_3":[165,157,30,20,3,21],"hand0_4":[165,157,33,27,3,21],"hand0_5":[165,157,33,30,3,21]},
    {"knuckle0":[183,183,7,10,5,11],"under0":[183,183,28,24,29,0],"knuckle1":[183,183,5,10,7,11],"under1":[183,183,29,24,30,0],"mark_upper0":[213,256,19,15,16,72],"mark_fore0":[165,257,15,69,15,48],"mark_upper1":[213,263,16,16,19,74],"mark_fore1":[165,244,15,68,15,49],"hem_calf0":[164,78,9,13,9,16],"hem_calf1":[164,78,9,13,9,16]},
    {"hand0":[213,237,19,11,16,16],"hand1":[213,233,16,11,19,16],"mark_fore0":[238,322,22,153,21,68],"mark_fore1":[238,321,22,152,21,68],"trim_thigh0":[207,324,18,33,12,90],"mark_calf0":[155,273,82,99,57,154],"trim_thigh1":[207,318,18,36,12,89],"mark_calf1":[155,287,82,99,57,168]},
    {"back":[266,154,5,6,4,7],"coat":[264,193,7,2,8,4],"hand1":[153,187,19,17,14,13],"hand0":[153,187,19,17,14,13],"trim_upper0":[110,264,5,27,5,36],"mark_fore0":[92,186,12,121,12,23],"trim_upper1":[110,262,5,27,5,36],"mark_fore1":[92,189,12,124,12,23]},
    {"mark_upper0":[148,234,14,60,10,142],"mark_fore0":[163,241,15,81,14,25],"mark_upper1":[148,232,10,60,14,140],"mark_fore1":[163,252,15,90,14,28],"hem_calf0":[174,164,13,26,12,34],"mark_calf0":[182,281,14,78,14,118],"hem_calf1":[174,164,13,26,12,34],"mark_calf1":[182,290,14,78,14,127]},
    {"hand1":[119,147,9,13,6,7],"hand0":[163,124,20,1,16,3],"trim_upper0":[132,223,14,16,11,65],"trim_upper1":[132,219,11,18,14,64],"trim_thigh0":[121,215,26,125,38,35],"hem_calf0":[128,78,7,13,8,15],"hem_calf1":[128,78,7,13,8,15],"hand0_2":[163,118,25,1,21,4],"hand0_3":[163,112,31,1,26,5],"hand0_4":[163,106,36,1,32,6]},
    {"hand1":[159,142,20,7,16,14],"hand0":[159,142,15,7,20,14],"hand0_0":[159,142,11,7,12,4],"hand0_2":[159,142,19,7,22,24],"hand0_3":[159,142,23,7,24,34],"hand1_0":[159,142,11,7,12,4],"hand1_2":[159,142,22,7,19,24],"hand1_3":[159,142,24,7,23,34],"trim_upper0":[104,183,15,6,12,77],"trim_upper1":[104,192,12,3,15,81],"trim_thigh1":[84,220,24,111,22,71]},
    {"trim_upper0":[203,289,15,36,9,73],"mark_fore0":[131,221,29,62,37,91],"trim_upper1":[203,287,9,37,15,73],"mark_fore1":[131,223,29,62,38,93],"trim_thigh0":[174,277,50,146,76,83],"hem_calf0":[140,83,8,14,8,16],"trim_thigh1":[174,277,50,132,46,70],"hem_calf1":[140,83,8,14,8,16]},
    {"knuckle0":[165,165,6,9,4,10],"under0":[165,165,23,21,23,0],"knuckle1":[165,165,4,9,6,10],"under1":[165,165,15,21,16,0],"trim_upper0":[144,235,14,4,15,38],"mark_fore0":[93,204,47,75,34,91],"trim_upper1":[144,232,15,7,14,38],"mark_fore1":[93,201,47,75,34,88],"trim_thigh0":[138,260,27,140,45,56],"hem_calf0":[131,85,7,14,8,16],"hem_calf1":[131,85,7,14,8,16]},
    {"hand0":[161,130,13,1,19,4],"knuckle0":[182,182,7,10,5,11],"under0":[182,182,19,23,19,0],"knuckle1":[182,182,5,10,7,11],"under1":[182,182,18,23,19,0],"hand0_2":[161,124,18,1,24,5],"hand0_3":[161,118,23,1,29,5],"hand0_4":[161,111,29,1,34,6],"mark_upper0":[178,270,21,115,21,95],"mark_fore0":[154,239,15,87,14,52],"mark_upper1":[178,261,21,110,21,90],"mark_fore1":[154,250,15,92,14,54],"hem_calf0":[169,96,8,7,8,13],"hem_calf1":[169,96,8,7,8,13]},
    {"hand0":[156,123,19,1,14,3],"hand0_2":[156,117,24,1,19,4],"hand0_3":[156,111,28,1,24,5],"hand0_4":[156,105,33,1,29,5],"mark_fore0":[127,215,8,107,8,30],"mark_upper1":[114,225,34,61,40,149],"mark_fore1":[127,218,8,109,8,31]},
    {"hand0":[208,166,19,3,26,6],"knuckle0":[206,206,8,12,6,13],"under0":[206,206,46,27,46,0],"knuckle1":[206,206,6,12,8,13],"under1":[206,206,46,27,46,0],"hand0_0":[208,174,12,3,20,5],"hand0_2":[208,158,25,3,32,7],"hand0_3":[208,150,32,3,39,8],"hand0_4":[208,142,39,3,45,9],"mark_fore0":[207,256,18,109,18,41],"mark_upper1":[215,327,55,52,57,141],"mark_fore1":[207,288,18,134,18,48],"mark_thigh1":[172,285,51,110,64,156]},
    {"hand0":[172,134,21,1,16,4],"under0":[150,150,12,19,12,0],"under1":[150,150,16,19,16,0],"hand0_0":[172,141,15,2,10,3],"hand0_2":[172,128,27,1,21,5],"hand0_3":[172,121,32,1,27,5],"hand0_4":[172,115,38,1,32,6],"mark_upper0":[177,273,19,30,16,72],"mark_fore0":[143,216,17,48,17,39],"mark_upper1":[177,279,16,30,19,74],"mark_fore1":[143,217,17,48,17,39],"hem_calf0":[144,76,8,13,8,15],"hem_calf1":[144,76,8,13,8,15]},
    {"guard0":[212,225,2,11,5,7],"knuckle0":[227,227,9,14,7,15],"under0":[227,227,39,30,40,0],"knuckle1":[227,227,7,14,9,15],"under1":[227,227,36,30,36,0],"trim_upper0":[218,336,17,46,16,123],"mark_fore0":[208,247,22,56,21,60],"trim_upper1":[218,348,16,41,17,129],"mark_fore1":[208,275,22,69,21,68]},
    {"mark_upper0":[130,217,5,103,5,60],"mark_fore0":[148,242,11,77,11,58],"mark_upper1":[130,233,5,115,5,65],"mark_fore1":[148,222,11,65,11,50],"mark_calf0":[126,252,10,88,10,104],"mark_calf1":[126,253,10,88,10,105]},
    {"saber":[485,171,6,13,6,0],"coat":[310,358,5,6,9,13],"flap":[214,279,10,5,9,5],"back":[363,268,8,7,9,11],"under0":[132,132,13,16,13,0],"under1":[132,132,15,16,15,0],"march0v1":[202,189,11,9,6,8],"march0v2":[202,189,14,9,6,8],"march0v3":[202,189,17,9,6,8],"march0v4":[202,189,20,9,6,9],"march1v1":[202,189,11,9,6,8],"march1v2":[202,189,14,9,6,8],"march1v3":[202,189,17,9,6,8],"march1v4":[202,189,20,9,6,9],"mark_upper0":[110,204,23,87,69,80],"mark_fore0":[112,208,9,95,9,27],"mark_upper1":[110,207,69,87,23,83],"mark_fore1":[112,213,9,99,9,28],"mark_thigh0":[114,231,13,65,80,54],"mark_thigh1":[114,233,13,65,80,56]},
    {"hand1":[226,180,28,3,20,7],"knuckle0":[212,212,9,13,6,13],"under0":[212,212,39,28,39,0],"knuckle1":[212,212,6,13,9,13],"under1":[212,212,40,28,41,0],"hand1_0":[226,189,22,3,13,6],"hand1_2":[226,172,35,3,28,8],"hand1_3":[226,163,42,3,35,9],"hand1_4":[226,154,49,3,42,10],"mark_upper0":[177,276,72,129,60,105],"mark_fore0":[182,278,18,83,20,60],"mark_upper1":[177,267,60,124,72,100],"mark_fore1":[182,270,18,81,20,61],"hem_calf0":[170,79,9,14,10,16],"hem_calf1":[170,79,9,14,10,16]},
    {"hand1":[201,157,25,2,19,5],"hand0":[192,154,17,2,24,5],"knuckle0":[193,193,8,11,5,12],"under0":[193,193,34,25,34,0],"knuckle1":[193,193,5,11,8,12],"under1":[193,193,29,25,30,0],"hand0_0":[192,161,10,2,18,4],"hand0_2":[192,146,23,2,30,6],"hand0_3":[192,139,29,2,35,7],"hand0_4":[192,132,35,2,41,8],"hand1_0":[201,164,19,2,12,4],"hand1_2":[201,149,32,2,25,6],"hand1_3":[201,142,38,2,32,7],"hand1_4":[201,134,45,2,38,8],"mark_fore0":[163,261,13,123,13,37],"mark_fore1":[163,246,13,110,13,34],"mark_thigh0":[160,264,50,100,82,99],"mark_thigh1":[160,263,50,100,82,98]},
    {"knuckle0":[172,172,6,10,4,10],"under0":[172,172,26,22,27,0],"knuckle1":[172,172,4,10,6,10],"under1":[172,172,38,22,38,0],"mark_upper0":[196,260,24,107,24,93],"mark_fore0":[171,269,13,106,13,60],"mark_upper1":[196,285,24,118,24,106],"mark_fore1":[171,265,13,104,13,59],"hem_calf0":[178,94,9,7,8,12],"hem_calf1":[178,94,9,7,8,12]},
    {"talon0_0":[103,116,22,9,13,8],"talon0_1":[103,133,20,8,10,7],"talon0_2":[103,125,23,8,14,7],"talon0_3":[103,104,11,10,30,9],"talon1_0":[103,116,7,9,28,8],"talon1_1":[103,133,4,8,26,7],"talon1_2":[103,125,8,8,29,7],"talon1_3":[103,104,24,10,17,9],"mark_upper0":[79,169,37,78,21,50],"mark_fore0":[88,169,9,52,10,31],"mark_upper1":[79,170,21,78,37,52],"mark_fore1":[88,170,9,53,10,31],"mark_calf0":[113,208,18,53,16,82],"mark_calf1":[113,216,18,56,16,86]},
    {"mark_fore0":[269,389,9,154,8,87],"mark_fore1":[269,424,9,178,8,98],"hem_calf0":[175,76,9,13,10,15],"mark_calf0":[202,259,20,66,17,72],"hem_calf1":[175,76,9,13,10,15],"mark_calf1":[202,269,20,70,17,78]},
    {"mark_upper0":[209,314,18,100,20,164],"mark_fore0":[201,316,16,95,16,67],"mark_upper1":[209,316,22,101,17,166],"mark_fore1":[201,301,16,97,16,63],"mark_thigh0":[180,288,121,114,28,122],"mark_thigh1":[180,293,121,114,28,128]}
  ];
  function trimCell(cell,box){
    if(!box||!cell.draw||box[0]!==cell.w||box[1]!==cell.h)return;
    const [w,h,l,t,r,b]=box,nw=w-l-r,nh=h-t-b;
    const sx=(cell.x1-cell.x0)/w,sy=(cell.y1-cell.y0)/h;
    cell.x0+=l*sx;cell.y0+=t*sy;cell.x1-=r*sx;cell.y1-=b*sy;
    const draw=cell.draw;
    cell.w=nw;cell.h=nh;
    cell.draw=function(c){
      c.translate((r-l)*50/nw,(b-t)*50/nh);
      c.scale(w/nw,h/nh);draw(c);
    };
  }
  function finalize(r){
    const tiles=[],sources=new Map(),placed=new Set();
    // Skip the bind-pose cutouts that have been replaced by surfaces.
    // The rest and test views use the exact same set of cells as combat.
    const live=new Set();
    for(const order of r.skin.orders.values())for(const id of order)live.add(id);
    for(const set of [r.skin.grasps,r.skin.soles])if(set)for(const alternatives of Object.values(set)){
      for(const id of alternatives)live.add(id);
    }
    let area=0,widest=0;
    for(const id of live){
      const cell=r.pieces[id];
      if(placed.has(cell))continue;
      placed.add(cell);
      trimCell(cell,margins[r.num]?.[id]);
      const key=cell.draw||[cell.u,cell.v,cell.w,cell.h].join(',');
      let item=sources.get(key);
      if(!item){
        const w=Math.ceil(cell.w),h=Math.ceil(cell.h);
        item={w,h,src:cell.draw?null:[cell.u,cell.v,cell.w,cell.h],draw:cell.draw,cells:[]};
        tiles.push(item);sources.set(key,item);
        area+=(w+2*pad)*(h+2*pad);widest=Math.max(widest,w+2*pad);
      }
      item.cells.push(cell);
    }
    tiles.sort((a,b)=>b.h-a.h||b.w-a.w);
    let cost=Infinity,width=0;
    for(const factor of [1,1.055,1.1,1.147]){
      const target=Math.max(widest,Math.ceil(Math.sqrt(area)*factor));
      const {width:w,height:h}=arrange(tiles,target);
      const score=Math.max(w,h)+.23*Math.abs(w-h);
      if(score<cost){cost=score;width=target;}
    }
    r.page=arrange(tiles,width);
    const {width:w,height:h}=r.page;
    for(const t of tiles){
      const u=t.x,v=t.y;
      const uv=[u/w,1-v/h,(u+t.w)/w,1-(v+t.h)/h];
      for(const b of t.cells){
        b.u=u;b.v=v;b.w=t.w;b.h=t.h;b.uv=uv;b.pageW=w;b.pageH=h;
      }
    }
    r.tiles=tiles;
  }
  function page(r,img,factory,limit=0){
    const {width:w,height:h}=r.page;
    const k=limit?Math.min(1,limit/Math.max(w,h)):1;
    const width=Math.round(w*k),height=Math.round(h*k);
    const a=factory?factory(width,height):document.createElement('canvas');
    if(a.width!==width)a.width=width;
    if(a.height!==height)a.height=height;
    const c=a.getContext('2d');
    c.scale(width/w,height/h);
    c.lineJoin='round';c.lineCap='round';
    c.imageSmoothingQuality='high';
    for(const b of r.tiles){
      if(b.src){
        c.drawImage(img,...b.src,b.x,b.y,b.w,b.h);
        continue;
      }
      c.save();
      c.beginPath();c.rect(b.x,b.y,b.w,b.h);c.clip();
      c.translate(b.x+b.w/2,b.y+b.h/2);
      c.scale(b.w/100,b.h/100);b.draw(c);c.restore();
    }
    return a;
  }
  Object.assign(M,{hands,page,finalize,add,materials});
})(window);
