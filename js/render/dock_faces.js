(function(global){
  'use strict';
  // Registration is in the portrait's drawing space. The hinge and eye
  // socket are different points, so a bite cannot move the aiming point.
  const scale=.3496, eye=[88,99], hinge=[113,128];
  const ink='#170f1d',plum='#412c38',warm='#ffdf97',blood='#702130';
  const skin=[
    ['#f3d9a1','#b7ab7b','#757061','#3c3438'],
    ['#daecb8','#96b39a','#526d69','#302938'],
    ['#efdaaa','#bb9f7a','#82624f','#463139'],
    ['#f2d18a','#b79a5e','#755740','#372634'],
    ['#e6ecd4','#a2b9a2','#677987','#302e49']
  ];
  function pens(c){
    c.lineJoin='round';c.lineCap='round';
    function paint(d,fill,weight=0,col=ink){
      const shape=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(shape);}
      if(weight){c.lineWidth=weight;c.strokeStyle=col;c.stroke(shape);}
      return shape;
    }
    const line=(d,col=ink,w=1.8)=>paint(d,null,w,col);
    function wash(x,y,a,b,...colors){
      const g=c.createLinearGradient(x,y,a,b);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
      return g;
    }
    function spot(x,y,rX,rY,col){
      c.fillStyle=col;c.beginPath();c.ellipse(x,y,rX,rY,0,0,2*Math.PI);c.fill();
    }
    return {paint,line,wash,spot};
  }

  // Shift the angle and mouth corner of each skull inside a common neck.
  function features(c,n){
    const {paint,line,wash,spot}=pens(c),[lit,flesh,shade,dark]=skin[n];
    const base=wash(32,55,123,136,lit,flesh,shade,dark);
    const planes=wash(88,63,100,147,shade,dark,plum);
    const edge=wash(46,114,64,160,lit,flesh,shade);
    const bald=n===3,old=n===4;
    // The cranium, zygomatic arch and temple wrap around the near ear.
    const skull=[
      'M29 117 L22 102 Q13 86 23 61 L38 43 Q74 15 118 36 Q149 51 149 81 L141 118 L126 143 L106 148 L57 146 L39 144 L28 133Z',
      'M23 118 Q22 110 17 102 L20 69 Q33 38 86 39 C117 36 148 47 142 86 L136 125 L123 151 L97 155 L47 145 L28 138Z',
      'M28 119 L17 111 L14 91 Q8 73 43 39 Q109 8 136 54 L143 92 L129 121 L119 141 L82 147 L58 146 L33 142Z',
      'M16 123 L10 105 L13 70 Q23 35 59 28 Q99 13 126 36 Q147 56 145 79 L135 121 L127 145 L105 157 L46 151 L20 145Z',
      'M31 117 L24 113 Q13 85 32 52 L56 35 Q91 19 128 35 L148 74 L144 108 L126 143 L106 159 L84 150 L64 150 L45 147 L28 131Z'
    ];
    paint(skull[n],base,4.2);
    paint('M32 79 L51 52 L87 43 L80 53 L110 46 L72 68 L61 83 L48 86Z',lit+'95');
    paint('M84 56 L115 36 Q147 60 139 98 L128 128 L113 142 L112 116 L100 105 L111 91 L109 75Z',planes);
    paint('M25 92 Q64 57 115 56 L134 72 L135 87 Q114 65 93 71 L52 88 L34 109Z','#2e1f314c');
    // Far socket is foreshortened. The two eyes do not share a stamp.
    const far=n===1?'M24 96 Q12 97 17 115 Q20 123 31 119 L39 103 Q37 94 24 96Z':
      bald?'M14 102 L35 106 L40 116 Q31 132 18 123 Q12 119 14 102Z':
      'M17 104 Q10 115 19 124 L31 129 L44 115 L39 104 Q28 95 17 104Z';
    paint(far,ink,3.8);
    if(n===2){
      line('M17 111 L27 115 L37 110 M22 121 L35 124',blood,3.2);
      line('M14 107 Q26 115 32 111',lit,2.4);
      paint('M12 102 L26 107 L18 115 L24 136 L20 145 L17 128 L13 120Z','#772931');
    }else{
      const k=n===1?-6:0;
      c.save();c.translate(0,k);
      paint('M17 109 L36 108 L34 117 Q31 126 22 121 L18 117Z',wash(21,108,26,121,'#ffe29b','#ee9c2c','#983f20'),2);
      spot(23,114,4.6,4.3,'#fff2b7');spot(21,115,1.58,2,ink);
      c.restore();
    }
    paint(bald?'M11 92 Q25 87 38 99 L44 110 L28 105 L10 103Z':
      'M18 90 L34 82 L45 93 L48 107 L38 109 L34 103 L16 103Z',edge,2.3);
    line('M19 97 L28 93 L33 96',lit,2.6);
    // Deep orbit and the rim below the eye. One temple is badly sunken.
    paint('M49 105 Q52 81 77 76 Q104 66 114 87 L106 109 L95 119 L73 122 L53 116Z',
      wash(59,89,85,123,ink,'#25161e','#71362d'),2.1,dark);
    paint('M56 110 L79 114 L95 107 L108 96 L104 114 L94 120 L72 121Z',shade,1.3,plum);
    line('M67 117 L85 115 L99 108 M95 114 L106 105',flesh,1.6);
    const orb=[
      'M53 98 L76 86 Q98 76 101 85 L96 100 Q89 110 73 111 L60 108Z',
      'M55 92 Q60 79 80 76 L93 81 Q107 98 88 107 L69 108 Q57 105 55 92Z',
      'M54 97 Q64 89 92 83 L100 88 L96 99 Q80 107 62 105Z',
      'M52 96 L80 89 L103 88 L96 100 Q81 116 59 106Z',
      'M58 91 Q64 73 86 75 L97 84 Q102 104 85 110 Q66 110 58 99Z'
    ];
    const live=n!==4;
    paint(orb[n],wash(65,84,86,109,...(live?['#a94421','#fff0a2','#ffbd39','#c66822']:['#58736f','#dae7c8','#f4e3bf','#a2ae85'])),3.6);
    const x=[68,68,76,73,71][n],y=[98,93,96,98,93][n];
    spot(x,y,7.2,6,live?'#fff5b6':'#f1ffee');
    spot(x-1,y+.5,n===1?3.5:2.4,n===1?4.8:3.1,live?ink:'#819792');
    spot(x+2,y-2,1.5,1.4,'#fffdeb');
    line('M87 102 L91 98',warm,1.45);
    const brow=[
      'M45 95 L49 84 L91 68 L111 74 L89 79 L66 91 L54 101 L45 101Z',
      'M43 91 L53 74 L79 67 L97 72 L77 73 L63 80 L53 92 L45 100Z',
      'M40 95 L69 82 L93 71 L115 73 L89 83 L57 99 L48 100Z',
      'M39 87 L50 75 L83 78 L106 71 L117 77 L104 83 L75 90 L62 99 L43 97Z',
      'M49 85 L68 69 L106 69 L114 78 L93 74 L74 74 L62 82 L53 96 L46 97Z'
    ];
    paint(brow[n],wash(57,73,62,95,shade,lit,flesh,shade),2.1);
    line(bald?'M52 80 L70 83 L93 77':'M52 84 L71 74',lit,2.5);
    line('M109 69 L117 72 M111 82 L120 79 M108 89 L113 87',dark,2);
    // Nose bridge projects past the far socket.
    paint('M44 97 L49 106 L57 115 L67 120 L61 130 L27 141 L26 131 L37 115Z',edge,1.4,dark);
    paint('M39 117 L43 119 L42 131 L30 136 L32 128Z M46 115 L51 116 L57 123 L53 128 L46 127Z',ink);
    line('M36 117 L42 104 M31 125 L35 122',lit,2.6);
    paint('M54 113 L76 122 L93 118 L105 111 L113 115 L103 130 L116 147 L108 152 L92 140 L71 132Z',edge);
    line('M65 122 L84 126 L96 121 M115 112 L111 122 M105 129 L112 137',dark,1.6);

    // Recessed mouth. The lower teeth and chin have a separate pivot.
    const bite=n===1||n===4;
    paint(bite?'M28 139 Q37 131 63 129 Q86 126 95 136 L111 153 L88 157 L68 147 L34 148Z':
      'M25 139 L37 132 L72 127 L91 132 Q103 138 110 149 L98 161 L80 152 L68 145 L44 146 L29 149Z',
      wash(66,129,71,167,ink,'#301420','#721d30'),3.6);
    paint('M32 141 L41 135 L60 132 L72 132 L81 136 L94 144 L75 138 L42 147 L31 148Z','#7e2a35');
    line('M42 139 L47 136 M69 133 L76 134','#e0714d',1.65);
    const teeth=[
      'M28 141 L37 137 L44 146 L41 152 L34 151Z M44 137 L52 134 L57 144 L52 148 L47 145Z M64 133 L72 133 L75 140 L68 143 L63 139Z M81 135 L88 138 L90 144 L84 142Z',
      'M33 140 L41 138 L43 146 L40 150 L35 146Z M43 136 L52 134 L58 143 L48 146Z M55 134 L62 133 L64 141 L60 143Z M76 131 L84 135 L85 142 L80 145Z',
      'M26 141 L38 136 L42 147 L36 151 L29 149Z M41 134 L56 132 L58 142 L45 147Z M60 132 L69 132 L72 142 L61 141Z M78 134 L83 138 L84 146Z',
      'M25 141 L33 136 L39 142 L37 151 L32 151Z M35 136 L45 133 L49 142 L45 149 L39 147Z M55 133 L67 130 L72 141 L60 145Z M75 132 L85 135 L88 143 L82 145Z',
      'M32 139 L40 136 L45 144 L43 150 L37 147Z M44 135 L53 133 L57 141 L46 144Z M74 131 L80 132 L83 144 L77 140Z'
    ];
    paint(teeth[n],wash(43,133,48,150,'#8e7357','#f7e3b2','#c9ad84'),2.2);
    line('M36 145 L38 148 M48 139 L50 141','#fff1c8',1.8);
    // Ragged ear and inner helix.
    paint('M123 101 Q136 72 153 85 Q167 94 156 112 L145 116 L146 120 L131 124 L123 119Z',
      wash(131,86,148,121,lit,flesh,shade,dark),3.7);
    paint('M129 106 Q140 84 152 94 L153 100 L147 97 L139 104 L141 111 L133 116 L131 109Z',dark,1.3);
    line('M130 94 Q139 82 150 88',lit,2.5);
    line('M142 109 L146 105 M127 105 L128 111 M79 129 L81 130',flesh,1.3);
    if(!bald)line('M88 61 L100 59 M26 75 L36 69 M30 78 L39 73 M119 125 L122 129',dark,1.62);
    if(n===0||n===4){
      line('M73 122 L78 124 M120 112 L125 106 M123 116 L129 111 M22 87 L29 81',dark,1.5);
      spot(109,91,1.6,1.3,shade);spot(117,87,1.2,1.2,dark);
    }
    if(!old)line('M103 118 L112 111 L115 102 L119 101',lit,2);
    if(n===0){
      paint('M84 126 L96 120 L106 105 L112 106 L112 102 L120 98 L116 108 L119 114 L113 119 L114 132 L107 124 L102 137 L101 129Z',blood);
      line('M94 124 L103 119 L116 110 M108 122 L109 134','#421327',2.4);
      line('M92 123 L101 116 L102 111 M119 96 L122 92','#cd4d36',2);
      line('M29 79 L40 68 L48 69 L57 59 M35 70 L39 75 M43 66 L46 71 M52 60 L54 65',plum,1.9);
    }else if(n===1){
      paint('M110 101 L121 107 L114 115 L111 115 L108 121 L104 117Z M89 113 L94 113 L91 117Z',blood);
      line('M113 126 L114 117 L124 109 M97 120 L104 113',plum);
    }else if(n===2){
      line('M25 92 L32 97 L28 101 L43 113 L44 120 M45 125 L48 132','#783337',3.3);
      paint('M96 109 L108 97 L121 98 L114 106 L112 120 L99 128 L92 125 L104 115Z',blood);
      line('M115 103 L104 119 L111 116 L105 131 L121 127','#4a1623',2.5);
    }else if(bald){
      line('M22 56 Q56 34 85 43 M25 63 L56 52 L82 55 M72 61 L90 62 M29 83 L37 81 L43 71',dark,2);
      paint('M91 46 L102 27 L109 37 L118 39 L109 46 L111 52 L105 49 L97 65 L97 50Z',blood);
      line('M118 51 L121 57 L115 83 L122 87 M113 64 L110 74 L113 86',ink,2.4);
      line('M103 115 L97 126 L101 130 M114 112 L109 124 L121 134',plum,2.3);
    }else{
      paint('M25 72 L40 65 L44 78 L53 92 L43 82 L39 85 L38 71Z',blood);
      paint('M112 98 L123 93 L119 108 L106 112 L103 124 L100 121Z',blood);
      line('M45 115 L50 110 M102 104 L115 99 M92 126 L103 134 L106 143 M30 94 L36 86',plum,1.8);
    }
    hair(c,n);
    if(n)global.WorkerVariants.accessories(c,n);
  }

  function hair(c,n){
    const {paint,line,wash}=pens(c);
    // Each of the silhouettes reads as a different occupation from afar.
    if(n===0){
      paint('M6 80 L16 60 L5 66 Q11 47 28 39 L16 41 L40 25 L37 16 L57 19 L66 8 L88 17 L104 4 L109 17 L128 12 L125 20 L151 19 L141 32 L160 42 L144 45 L156 66 L140 62 L139 84 L130 76 L125 97 L116 76 L103 66 L98 50 L76 61 L80 47 L59 64 L63 50 L36 63 L42 53Z',
        wash(61,14,92,77,'#db9472','#864749','#472b3a','#201d2a'),4.1);
      paint('M8 62 L25 44 L37 42 L31 37 L51 26 L49 23 L67 25 L67 17 L85 24 L62 39 L67 31 L46 41 L53 31Z','#ecae74');
      paint('M40 57 L68 39 L88 31 L78 48 L96 39 L88 51 L106 43 L119 63 L110 57 L119 77 L104 66 L99 50 L77 59 L81 47 L61 60 L63 50Z','#221929');
      line('M17 53 L40 33 M71 27 L90 18 L100 13 M102 26 L116 21','#ffd895',2.2);
      line('M44 45 L62 34 M75 26 L70 35 M124 29 L131 44 L143 55 M96 29 L114 38 L125 57','#342031',2.1);
    }else if(n===1){
      paint('M117 47 L153 50 L146 62 L156 83 L139 76 L126 94 L120 79 L110 84 L114 59Z',
        wash(127,47,146,91,'#79503f','#251c24','#0e1420'),3.1);
      line('M127 65 L132 77 M140 62 L148 70','#875748');
    }else if(n===2){
      paint('M12 75 Q1 57 20 46 L12 33 L41 34 L34 21 L64 25 L75 7 L89 18 L113 9 L107 20 L142 21 L135 31 L162 36 L145 41 L164 53 L146 56 L157 77 L128 64 L131 84 L92 51 L42 69Z',
        wash(55,17,100,64,'#ecba6c','#a85939','#542432','#271b26'),3.9);
      line('M24 42 L53 39 L45 31 L65 30 L72 21 M84 25 L107 15 M113 29 L133 25','#f7c37c',3.3);
      line('M77 21 L63 39 M108 28 L116 41 M124 33 L150 47',plum,2.45);
    }else if(n===3){
      paint('M116 46 L131 48 L143 72 L145 94 L125 99 L115 77 L121 67Z',wash(127,54,143,87,'#604047','#19131f'),3.5);
    }else{
      paint('M15 72 L23 52 L12 54 L29 37 L17 32 L49 26 L41 7 L72 16 L78 5 L106 17 L134 7 L131 18 L160 21 L148 31 L167 42 L150 43 L164 69 L145 62 L137 81 L124 74 L115 113 L104 108 L116 94 L118 67 L105 58 L80 50 L59 57 L49 53Z',
        wash(51,11,101,85,'#fff0c8','#afb6bd','#606478','#222536'),3.7);
      line('M17 49 L46 35 L65 32 M31 31 L59 27 L52 17 L76 22 M89 15 L98 25 M111 24 L129 16','#fff1d2',2.5);
      line('M140 47 L152 55 M132 48 L139 58 M116 68 L112 99 M104 38 L124 68','#363747',2.4);
    }
  }

  function jaw(c,n){
    const {paint,line,wash,spot}=pens(c);
    const [lit,flesh,shade,dark]=skin[n];
    const beard=n===3||n===4;
    paint('M35 165 Q49 156 68 152 L81 148 L87 141 L82 137 L96 131 L111 144 L103 158 L55 172Z',
      wash(49,154,88,150,'#55172a','#7f2831','#28121e'),2.1);
    paint('M42 164 Q52 151 73 153 L80 154 L57 164Z','#a73744');
    if(n===2){
      paint('M57 161 L56 155 L65 151 L68 158 M76 154 L80 144 L84 148 L83 154Z','#f3d9ac',2);
    }else{
      paint('M42 163 L43 154 L50 153 L55 160 L50 164Z M63 158 L60 153 L68 150 L72 155 M79 153 L74 148 L77 142 L83 142 L88 150Z',
        wash(63,147,67,156,'#fff5ce','#b08f72'),2.2);
    }
    const chin=[
      'M33 164 L48 162 L62 160 Q88 153 94 143 L101 134 L102 125 L112 123 L127 115 L128 129 L117 151 L96 169 L57 182 L42 181 L34 175Z',
      'M36 162 L47 162 L68 156 Q96 147 99 133 L115 121 L130 122 Q124 154 99 170 L64 178 L40 174Z',
      'M29 168 L43 163 L66 160 L95 147 L93 138 L110 122 L128 118 L121 140 L105 159 L79 170 L66 180 L44 185 L35 179Z',
      'M28 166 L48 161 L72 157 L99 140 L103 130 L118 117 L136 122 L133 143 L126 163 L86 178 L67 183 L36 181 L31 176Z',
      'M38 162 L54 162 L87 151 L102 140 L100 128 L126 115 L122 138 L115 160 L86 178 L60 187 L42 180Z'
    ];
    paint(chin[n],wash(49,153,75,182,lit,flesh,shade,dark),3.7);
    paint('M80 159 L99 142 L102 128 L111 122 L124 121 L119 137 L107 151 L102 148Z',shade);
    line('M39 168 L52 165 L75 160 L89 154 M111 129 L119 123',lit,2.8);
    line('M59 174 L64 170 L75 167 M102 148 L98 157',dark,1.9);
    if(n===2){
      paint('M32 167 L44 167 L54 161 L47 178 L42 171 L37 181Z',blood);
    }
    if(n===1||n===0){
      spot(70,170,1.4,1.6,dark);spot(77,167,1.1,1,dark);
      line('M51 172 L48 182 M53 172 L52 177',blood,2.4);
    }
    if(beard){
      paint(n===3?'M33 170 L52 174 L77 166 L99 154 L121 137 L123 156 L110 169 L113 173 L95 177 L80 189 L72 186 L48 193 L44 187 L34 185Z':
        'M49 172 L73 170 L93 163 L116 140 L112 161 L104 175 L99 170 L85 183 L69 193 L67 186 L57 198 L48 186 L44 189Z',
        wash(53,168,88,190,...(n===4?['#dbd7c0','#687183','#2c3041']:['#65444a','#372632','#161320'])),2.9);
      line('M55 175 L58 185 M69 173 L69 181 M92 164 L88 174 M106 156 L103 165',n===4?'#b8bfbd':'#977264',2.1);
    }
  }
  function parts(n){
    // Identical cell extents allow the same atlas layout for every shift.
    // Recompute the contour so a cap and a bearded chin land correctly.
    function make(name,paint,x,y,w,h,pivot){
      const source=document.createElement('canvas');
      source.width=w;source.height=h;
      const c=source.getContext('2d',{willReadFrequently:true});
      c.translate(-x,-y);
      paint(c,n);
      const px=pivot[0]-x,py=pivot[1]-y;
      const piece=global.InkBinding.cut(name,source,px,py,scale,scale);
      return {...piece,l:0,t:0,w,h,x0:-px*scale,y0:-py*scale,x1:(w-px)*scale,y1:(h-py)*scale};
    }
    return {
      head:make('head',features,-6,-6,182,188,eye),
      jaw:make('jaw',jaw,14,106,131,99,hinge)
    };
  }
  const chin=[(hinge[0]-eye[0])*scale,(hinge[1]-eye[1])*scale];
  // The cover camera gets close enough to resolve the ink. Repaint
  // the same contours at double density instead of enlarging the atlas.
  const plates=new Map();
  function portrait(c,n,id){
    const skull=id==='head',key=n*2+Number(skull);
    let sheet=plates.get(key);
    if(!sheet){
      const draw=skull?features:jaw;
      const pivot=skull?eye:hinge;
      const w=skull?182:131,h=skull?188:99;
      const x=skull?-6:14,y=skull?-6:106;
      const g=global.District.layer(w*2,h*2);
      g.scale(2,2);g.translate(-x,-y);
      draw(g,n);
      sheet={img:g.canvas,x:(x-pivot[0])*scale,y:(y-pivot[1])*scale,w:w*scale,h:h*scale};
      plates.set(key,sheet);
    }
    c.drawImage(sheet.img,sheet.x,sheet.y,sheet.w,sheet.h);
  }
  function releasePortrait(){
    for(const {img} of plates.values())img.width=img.height=1;
    plates.clear();
  }
  global.DockFaces={parts,chin,portrait,releasePortrait,skin,pens};
})(window);
