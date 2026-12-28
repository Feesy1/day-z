(function(global){
  'use strict';
  // Keep the worker's original inks, damage, seams and specular highlights.
  // Bake work clothes once, before the first frame. No per-actor color filters.
  const outfits=[
    // Reflective vest in shadow and light, trousers, skin, hair.
    [[10,35,55],[45,193,204],[.74,.99,1.14],[.92,1.03,1.04],[.66,.61,.72]],
    [[95,11,25],[235,65,56],[1.12,.93,.76],[1,1.02,.92],[1.14,.91,.65]],
    [[48,57,20],[176,184,68],[.79,.96,.93],[.90,.83,.76],[.55,.47,.45]],
    [[49,57,66],[210,205,170],[.9,.87,1.02],[.84,.98,.93],[1.32,1.4,1.46]]
  ];
  const clamp=x=>x<0?0:x>1?1:x;
  function dye(data,width,p,cloth){
    const [shade,light,denim,skin,hair]=cloth;
    const head=p.name==='head',coat=p.name==='coat';
    const arm=p.name.startsWith('sleeve');
    const hasVest=coat||p.name==='waist'||p.name==='thigh0';
    for(let y=0;y<p.h;y++){
      let i=4*((p.v+y)*width+p.u);
      for(let x=0;x<p.w;x++,i+=4){
        const r=data[i],g=data[i+1],b=data[i+2];
        if(!data[i+3]||r+g+b<48)continue;
        if(hasVest && r>g*1.14 && r-b>21 && g>b*.94 && (!coat||x<47||x>56&&y>5)){
          const t=clamp((r*.72+g*.28-85)/134),k=clamp((r-b-18)*.025);
          const f=clamp(r/111),glare=Math.max(0,g-138)*.84;
          for(let j=0;j<3;j++)
            data[i+j]+=(f*(shade[j]+t*(light[j]-shade[j]))+glare-data[i+j])*k;
          continue;
        }
        let tint=denim;
        if(head){
          // Preserve the eye sockets, amber pupils, mouth and wounds.
          if(y<55-x*.15 || (y<84&&x>117&&g<b+8))tint=hair;
          else if(y>140||g<r*.66||b<g*.54||x<55&&y>96&&y<143||x>62&&x<119&&y>70&&y<122)continue;
          else tint=skin;
        }else if(arm&&r-b>12)tint=skin;
        else if(r-b>23||Math.abs(r-b)<8&&r>165)continue;
        data[i]=r*tint[0];data[i+1]=g*tint[1];data[i+2]=b*tint[2];
      }
    }
  }

  const ink='#150f19';
  function accessories(c,n){
    const gradient=(x,y,X,Y,...colors)=>{
      const g=c.createLinearGradient(x,y,X,Y);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
      return g;
    };
    const path=(spec,color,weight=0,line=ink)=>{
      const p=new Path2D(spec);
      if(color){c.fillStyle=color;c.fill(p);}
      if(weight){c.lineWidth=weight;c.strokeStyle=line;c.stroke(p);}
    };
    const line=(spec,color,w=1.6)=>path(spec,null,w,color);
    c.lineJoin='round';c.lineCap='round';
    if(n===1){
      // Soft peak, rubbed seams and a torn port authority badge.
      c.clearRect(0,0,169,30);
      path('M17 79 Q49 54 88 53 L141 78 L145 57 L127 39 L70 35Z','#210d1c8c');
      path('M18 62 C14 18 72 -5 109 10 Q146 20 148 67 Q118 59 98 50 Q54 45 18 68Z',
        gradient(41,9,131,75,'#9babab','#447181','#2d435e','#152333'),3.6);
      path('M19 54 Q48 34 94 36 L128 48 L147 52 L149 66 Q107 52 92 48 Q59 44 18 65Z','#24364e',2.4);
      line('M24 45 Q36 17 74 13 M26 55 Q63 33 103 43','#ebd9b8',2.5);
      line('M92 37 Q93 15 69 11 M126 46 Q119 23 98 15','#132439',2);
      path('M21 53 Q8 50 2 65 L9 72 Q24 75 78 53 L98 49 Q72 35 21 53Z',
        gradient(26,45,33,73,'#96a39d','#43647a','#1a2636','#121222'),3);
      line('M4 62 Q23 48 62 47 L75 48','#efd3a7',2);
      path('M44 28 L63 19 L74 33 L55 40 L45 37Z','#e7af52',2);
      line('M55 29 L62 26 L58 34 M130 52 L138 50','#332031',2.5);
    }
    if(n===2){
      // Dirty gauze wrapped around the skull, with the loose end under the ear.
      path('M3 75 Q31 38 116 25 Q141 34 151 73 L148 86 L136 80 Q122 58 99 53 Q41 61 11 94Z',
        gradient(13,42,138,80,'#fff2ca','#d9c8a9','#a2867b','#4a383b'),3.3);
      path('M10 82 Q52 40 127 36 L143 57 Q79 38 12 88Z','#ffebc4a8');
      line('M9 85 Q46 39 127 36 M129 40 L141 72 L144 69 M15 83 Q32 70 59 62 M97 30 L112 53','#58403f',1.8);
      line('M11 73 Q39 42 100 31 M46 53 L62 47 M84 45 L103 44','#fff2c3',2.3);
      path('M59 43 L70 42 L71 37 L90 34 L89 41 L94 44 L83 46 L79 56 L75 54 L74 62 L68 48 L58 50Z','#79222a');
      path('M63 43 L84 37 L77 45 L70 48Z M100 49 L104 48 L104 52Z','#441521');
      line('M80 53 L78 61 M62 40 L57 42','#b43c34',2);
    }
    if(n===3){
      path('M18 51 Q27 17 70 14 Q116 4 136 37 Q152 56 152 85 L139 91 Q133 51 115 38 Q85 11 38 47Z',
        gradient(49,12,105,73,'#9f9180','#463949','#241c2a','#161223'),3);
      line('M30 35 Q64 9 99 19 M120 27 Q143 41 147 74','#cfac79',2.4);
      path('M131 77 Q145 62 159 75 Q172 89 161 112 Q147 128 131 114 Q120 97 131 77Z','#25212c',3.4);
      path('M139 78 Q159 66 165 85 Q169 105 156 114 Q141 121 132 108 Q123 91 139 78Z',
        gradient(135,74,159,115,'#ffecc0','#fac03f','#cc6923','#632f27'),2.4);
      path('M141 86 L153 80 L160 89 L156 104 L142 109 L135 102Z','#cc7029',2);
      line('M129 89 L138 77 L148 74 M138 94 L143 87 L151 84','#ffe598',2.5);
      line('M149 88 L145 101 M154 91 L150 101 M143 46 L141 68','#59372a',2.5);
    }
    if(n===4){
      path('M9 59 Q86 5 146 41 L156 74 Q113 55 74 54 L23 84Z','#322a35',3);
      line('M21 61 Q91 19 140 43 M127 48 L153 60','#907468',3);
      path('M13 55 L52 35 L65 37 L73 29 Q105 18 126 36 L121 61 L90 60 L75 57 L67 49 L59 53 L50 65 L26 82Z',
        gradient(35,25,53,78,'#f4d6a5','#938376','#433c4b','#25212d'),3);
      const glass=gradient(69,29,79,64,'#94bfbb','#29475a','#142632','#568081');
      path('M20 57 L49 42 L55 47 L48 60 L28 73Z M76 35 Q97 27 117 38 L113 53 L86 52 L79 49Z',glass,2.4);
      line('M24 57 L41 48 M81 37 L96 34 M126 41 L138 46','#e1e8c1',2);
      path('M30 57 L44 48 L39 61 L26 68Z M87 39 L95 35 L85 48Z','#adffff70');
      line('M94 33 L100 42 L94 45 L100 52 M99 42 L107 44 L114 42','#dbffe8',1.6);
    }
  }
  function bake(rig){
    const {page,pieces}=rig;
    const source=page.getContext('2d').getImageData(0,0,page.width,page.height);
    return outfits.map((cloth,index)=>{
      const copy=document.createElement('canvas');
      copy.width=page.width;copy.height=page.height;
      const c=copy.getContext('2d');
      const pixels=c.createImageData(copy.width,copy.height);
      pixels.data.set(source.data);
      for(const p of new Set(Object.values(pieces))){
        if(!p.name.startsWith('shoe'))dye(pixels.data,copy.width,p,cloth);
      }
      c.putImageData(pixels,0,0);
      const head=pieces.head;
      c.translate(head.u,head.v);c.scale(head.w/170,head.h/189);
      accessories(c,index+1);
      return {...rig,page:copy};
    });
  }
  global.WorkerVariants={bake};
})(window);
