(function(global){
  'use strict';
  const D=global.District,S=global.SetPiece;
  const {min,max,sin,cos,abs,PI}=Math;
  const {line,oval,path,glow,mod,seed,haze}=D;
  const {block,layer,grad,weather}=S;
  const ink='#0b1524';
  const iron='#263344';
  const frame=new S.Room();
  function paint(c,d,fill,edge,width=1.5){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p);}
  }

  function moon(c,w,h){
    const r=seed(4115);
    c.beginPath();c.arc(98,98,66,0,PI*2);
    c.fillStyle=grad(c,71,41,108,155,'#e1fff6','#bee0dc','#739fb1');c.fill();
    c.save();c.clip();
    for(let i=0;i<38;i++){
      const a=r()*PI*2,v=63-r()**2*43;
      const x=98+cos(a)*v,y=98+sin(a)*v,size=2+r()**3*16;
      oval(c,x,y,size*.8,size,'#577e9c2c');
    }
    c.restore();
    for(let i=0;i<3;i++){
      const y=123+9*i;
      path(c,[4,y+1,154,y-3,193,y+5,117,y+2,46,y+6],'#486784a4');
    }
  }
  function stack(c,w,h){
    const r=seed(4841);
    // Faint houses and chimneys on the far side of the valley.
    for(let j=0;j<2;j++)for(let x=-12;x<w;){
      const size=28+~~(r()*65),y=36+~~(r()*51)+j*38+21*sin(.016*x+j);
      const color=j?'#304968':'#4a697e';
      const side=j?'#1f3551':'#385575';
      const roof=j?'#243c5a':'#415c73';
      const vl=x+size*.7;
      block(c,x,y,size,h-y,color);
      block(c,vl,y,size*.3,h-y,side);
      const z=4+r()*14;
      path(c,[x-2,y,x+13,y-z,vl-8,y-z-2,vl+6,y-z,vl+11,y-z-3,x+size+5,y+2,vl,y+1],roof);
      path(c,[vl,y+1,vl+8,y-z,x+size,y+1],side);
      const stack=x+9+r()*12;
      if(r()>.3){
        block(c,stack,y-z-9,3,14,side);
        block(c,stack-1,y-z-9,6,2,side);
        if(r()>.53)block(c,stack+8,y-z-6,4,13,color);
      }
      if(r()>.65){
        line(c,x+size*.56,y,x+size*.54,y-z-12,color,1.3);
        line(c,x+size*.54-4,y-z-10,x+size*.54+7,y-z-8,color,1);
      }
      for(let u=x+6;u<vl-4;u+=10)for(let v=y+5;v<y+43;v+=13){
        const k=r();
        if(k<.48)continue;
        block(c,u,v,3,6,k>.96?'#dca572':j?'#253754':'#355672');
        if(k>.96)line(c,u,v+3,u+3,v+3,'#765c54',1);
      }
      x+=size-2;
    }
    c.globalCompositeOperation='source-atop';
    weather(c,w,h,6854,2600,'#83adc416','#0a1c353b');
    block(c,0,0,w,h,grad(c,0,0,0,h,'#52718922','#5c79903b','#81a5afdd'));
  }
  function spire(c,x,y,a,scale){
    c.save();c.translate(x,y);c.scale(scale,scale);
    const metal='#294862',side='#223953';
    block(c,-32,0,64,185,metal,side,2.4);
    block(c,14,0,19,188,side);
    block(c,-30,3,5,188,'#526884');
    for(let i=-1;i<2;i++){
      const u=i*19;
      c.beginPath();c.moveTo(u-6,43);
      c.lineTo(u-6,17);c.quadraticCurveTo(u,3,u+6,17);c.lineTo(u+6,43);c.closePath();
      c.fillStyle='#779099';c.fill();c.strokeStyle=side;c.lineWidth=2;c.stroke();
      block(c,u-1,15,2,23,side);
    }
    // A bell hung on the exposed frame.
    paint(c,'M-7 32 Q-4 30 -4 24 Q0 16 4 24 Q4 30 7 32 L9 36 L-9 36Z',side);
    oval(c,0,37,2,2,side);
    line(c,0,-103,0,-70,side,3);
    line(c,-10,-94,10,-94,side,3);
    line(c,-6,-86,5,-83,side,1.8);
    paint(c,'M-39 1 Q-30 -8 -22 -23 L-5 -74 L0 -83 L4 -72 L19 -22 L36 0Z',
      grad(c,-24,-39,26,-32,'#597888','#2c4965',side),side,2);
    path(c,[3,-61,15,-9,24,0,36,0,15,-33],side);
    for(const z of [-1,46,57,110])block(c,-37,z,73,6,'#385671',side,2.4);
    line(c,-35,-1,30,-1,'#829897',1.8);
    for(let i of [-1,1])block(c,i*27-3,58,5,108,side);
    oval(c,-4,82,16,16,'#3c5570',side,3.8);
    oval(c,-4,82,12,12,'#273b50');
    line(c,-4,83,-4,74,'#b3a584',2);line(c,-4,83,4,87,'#b3a584',2);
    path(c,[14,68,25,55,18,77,23,92,16,85,11,101,12,84,7,82,17,78],'#192c43');
    line(c,20,78,26,81,'#7c8186',1.2);
    for(let i=0;i<8;i++)oval(c,-4+cos(i*.785)*11.5,82+sin(i*.785)*11.5,1.1,1.1,'#a09a81');
    if(a)for(let u of [-15,2]){
      block(c,u,123,8,26,'#d7a162',side,2);
      line(c,u,132,u+7,132,side,2);
    }
    c.restore();
  }
  function chapel(c,w,h){
    const dark='#20344b',brick='#354e64';
    block(c,215,201,252,159,brick,dark,3);
    path(c,[202,202,256,158,392,158,398,167,410,171,427,164,437,169,445,158,481,202],dark);
    block(c,405,201,62,136,'#2c4157');
    line(c,217,206,468,206,'#628298',3);
    for(let x=255;x<463;x+=35){
      block(c,x,210,7,109,dark);
      block(c,x+3,210,3,100,'#4e677e');
      block(c,x+14,237,14,34,dark);
      oval(c,x+21,237,7,7,dark);
      block(c,x+17,238,8,26,x%2?'#eeaa65':'#718493');
      line(c,x+21,233,x+21,264,dark,2);
      line(c,x+15,244,x+26,244,dark,2);
    }
    spire(c,340,131,1,.74);
    path(c,[276,191,340,137,402,191],brick,dark,5);
    oval(c,337,173,9,9,dark);oval(c,337,173,6.1,6,'#778a94');
    block(c,82,224,205,107,brick,dark,3);
    path(c,[66,220,125,179,255,179,278,223],dark);
    spire(c,192,109,1,1);
    path(c,[124,327,119,255,185,209,248,255,247,327],brick,dark,3);
    line(c,109,258,185,204,dark,9);line(c,185,204,258,255,dark,9);
    block(c,167,278,35,49,dark);oval(c,184,277,17.4,17.4,dark);
    line(c,158,253,180,236,'#5e7583',3);
    path(c,[147,231,175,216,169,196,186,202,192,201,194,228,206,227,199,244,197,225,172,221],'#273649');
    // Fallen slate and a splintered eave.
    paint(c,'M72 220 L124 178 L152 180 L155 193 L163 192 L146 203 L136 198 L123 213 L112 206 L93 220Z','#31435b',dark,2.4);
    for(let x=95;x<=137;x+=9)line(c,x,217,x+25,183,dark,2);
    const r=seed(41);
    for(let i=0;i<410;i++){
      const u=163+r()*53,y=158+r()*57;
      block(c,u,y,4+r()*6,1+r()*2,i%4?'#152c4652':'#716e747e');
    }
    for(let x=0;x<w;x+=9){
      const y=319+11*sin(x*.016)+19*r();
      oval(c,x,y,23+r()*17,14+r()*31,'#334c62');
    }
    c.globalCompositeOperation='source-atop';
    weather(c,w,h,36,2750,'#a0b6c346','#14203864');
    block(c,0,0,w,h,grad(c,0,74,0,h,'#49698840','#5277986e','#91b2bede'));
  }
  function row(c,d,image,dx,y,w,h,space=w){
    let x=-mod(dx,space);
    while(x+w>0)x-=space;
    for(x+=space;x<d.w;x+=space)c.drawImage(image,x,y,w+.75,h);
  }
  function sky(c,d){
    const span=d.span,post=528;
    const top=d.top-6,lift=max(0,d.top-59)*.33;
    const lineY=323+lift,scale=min(.85,max(.46,(lineY-d.top-8)/319));
    const dusk=grad(c,0,top,0,post,'#12253e','#304e6c','#7495a7','#a7bdb2','#516d76','#142336');
    block(c,-12,top,d.w+24,post-top+24,dusk);
    row(c,d,global.DistrictSky.cloudLayer(),d.cam*.074-2*d.t,top-5,1536,1.23*(lineY-top));
    const mx=mod(870-d.cam*.039+d.w*.13,2014)-202;
    const my=top+(lineY-top)*.34;
    glow(c,mx,my,412,332,'#d5ebe1',.58);
    const disk=141*scale;
    c.drawImage(layer('autumnMoon',196,196,moon),mx-disk*.5,my-disk*.5,disk,disk);
    haze(c,mx+sin(d.t*.07)*103,my+19,475,71,.34);
    row(c,d,layer('valley',1276,196,stack),d.cam*.148,lineY-129*scale,1410*scale,164*scale);
    D.drift(c,d,lineY-53*scale,5,493,716,90,.18,.18);
    const church=layer('steeple',536,378,chapel);
    const width=547*scale;
    const x=mod(328-d.cam*.213+width,1914)-width;
    for(let u=x;u<d.w;u+=1914){
      if(u+width<0)continue;
      c.drawImage(church,u,lineY-314*scale,width,367*scale);
      glow(c,u+186*scale,lineY-178*scale,47*scale,50*scale,'#ffd57f',.36+.07*sin(d.t*4));
    }
    D.drift(c,d,lineY+3,-6,521,785,90,.32,.29);
  }
  function trunk(c,w,h,side){
    const r=seed(523+side*7);
    function branch(x,y,len,rad,a,n){
      if(rad>1.3)oval(c,x,y,rad,rad,'#211d2b');
      const cross=cos(a),fall=sin(a);
      let xx=x+len*cross,yy=y+len*fall;
      if(xx<3||xx>w-4||yy<6||yy>h-3){
        xx=max(3,min(w-4,xx));yy=max(6,min(h-3,yy));n=0;
      }
      const bend=(r()-.53)*len*.56;
      const mx=(x+xx)*.5-fall*bend,my=(y+yy)*.5+cross*bend;
      const wx=(x+mx)*.5+fall*bend*.31,wy=(y+my)*.5-cross*bend*.31;
      const size=n?rad*.61:.2;
      const ex=xx+fall*size,ey=yy-cross*size;
      c.beginPath();c.moveTo(x+fall*rad,y-cross*rad);
      c.bezierCurveTo(wx+fall*rad,wy-cross*rad,mx+fall*rad*.8,my-cross*rad*.8,ex,ey);
      c.lineTo(xx-fall*size,yy+cross*size);
      c.bezierCurveTo(mx-fall*rad*.78,my+cross*rad*.78,wx-fall*rad,wy+cross*rad,x-fall*rad,y+cross*rad);
      c.closePath();
      c.fillStyle=rad>5?'#302935':'#151d2b';c.fill();
      if(rad>1.3){c.lineWidth=min(2.6,.37*rad);c.strokeStyle=ink;c.stroke();}
      if(rad>1.8){
        c.beginPath();c.moveTo(x-fall*rad*.46,y+cross*rad*.46);
        c.bezierCurveTo(wx-fall*rad*.63,wy+cross*rad*.63,mx-fall*rad*.56,my+cross*rad*.56,xx,yy);
        c.strokeStyle=fall<.35?'#716474':'#454050';c.lineWidth=rad*.23;c.stroke();
      }
      if(n){
        oval(c,xx,yy,size+.2,size+.2,rad>3?'#241c2a':'#151d2b');
        const d=side?1:-1;
        branch(xx,yy,len*(.64+.16*r()),rad*.58,a+(r()-.47)*.98,n-1);
        branch(xx,yy,len*(.41+.36*r()),rad*.48,a+(.46+r()*.73)*(r()>.43?d:-d),n-1);
        if(n===2)branch((x+xx+mx*2)*.25,(y+yy+my*2)*.25,len*.44,rad*.28,a+(r()-.5)*2.1,1);
      }else if(xx>15&&xx<w-18&&r()>.74){
        path(c,[xx,yy,xx+4,yy-3,xx+9,yy-3,xx+4,yy+1],r()>.5?'#8a5546':'#864747',ink,.8);
      }
    }
    const bark=grad(c,184,234,292,264,'#161c2e','#5d4c55','#40333b','#13182b','#724948');
    branch(257,184,79,13,-1.7+side*.4,5);
    branch(252,149,93,13,-.68,6);
    branch(210,266,77,14,-2.62,5);
    branch(251,289,67,10,-.33,5);
    branch(227,267,95,11,-1.13,5);
    branch(196,192,73,11,-2.2,5);
    branch(237,199,72,8,-.22,5);
    paint(c,'M76 426 Q138 391 149 402 Q208 384 199 345 C197 281 236 300 201 262 Q202 209 192 189 L188 167 L204 181 Q231 236 226 161 Q244 167 250 137 L257 131 Q265 165 241 188 Q270 175 274 154 L284 155 Q283 199 266 205 Q249 223 268 265 C278 296 233 322 278 356 Q306 400 346 393 L402 407 Q334 401 306 413 L354 433 L267 414 L237 425 L222 417 L163 434 L184 415Z',bark,ink,4.2);
    paint(c,'M144 408 Q224 385 206 356 C194 318 242 303 220 257 Q216 209 202 189 L225 214 L234 184 L230 232 Q246 229 267 190 Q242 229 244 246 C274 280 210 310 240 352 L266 379 Q246 373 228 358 L239 388 L202 411 L218 381Z','#5d4851');
    paint(c,'M204 395 Q232 374 212 334 Q213 303 230 291 Q240 261 229 232 L246 209 C238 254 271 253 231 314 Q216 332 242 373 L239 382 L229 365Z','#a26a5c');
    paint(c,'M235 283 L250 260 Q257 285 233 303 Q242 315 230 325 Q225 302 235 283Z',ink);
    for(let i=0;i<24;i++){
      const x=218+r()*32,y=274+r()*95;
      line(c,x,y,x+sin(i)*5,y+5+r()*14,i%4?'#141c2c':'#97716b',.5+r()*1.7);
    }
    line(c,185,391,217,373,'#9b7564',2.4);
    line(c,217,373,209,336,'#80686b',1.2);
    line(c,253,330,268,361,'#101427',4.2);
    line(c,270,363,315,386,'#17192a',4.1);
    line(c,248,151,237,182,'#82909a',1.7);
    paint(c,'M274 361 Q305 389 338 393 L326 394 L352 400 Q306 388 291 385Z','#915645');
    paint(c,'M98 419 Q174 387 185 398 M169 416 Q213 398 218 388 M225 358 L218 373 Q226 395 203 408',null,ink,2.1);
    paint(c,'M260 281 Q232 325 259 363 L289 391 M242 389 Q217 406 186 418 M233 250 L226 222 L243 195',null,'#907578',1.9);
    paint(c,'M254 275 Q241 307 236 321 Q229 306 240 302 Q248 299 254 275',null,'#201721',2.1);
    c.globalCompositeOperation='source-atop';
    weather(c,w,h,475,1900,'#dfa7914d','#06102266');
  }

  function hill(c,w,h){
    const r=seed(54);
    for(let row=0;row<3;row++){
      const col=['#4f7084','#354f69','#2d4058'][row];
      for(let x=0;x<w+36;x+=19+r()*36){
        const y=123+row*24+18*sin(x*.023+row);
        c.save();c.translate(x,y);c.rotate((r()-.54)*.59);
        const size=19+r()*44;
        if(r()>.65){
          block(c,-5,-size,10,size,col);block(c,-18,-size*.76,36,9,col);
        }else{
          block(c,-10,-size*.72,20,size,col);
          oval(c,0,-size*.72,10,9,col);
        }
        c.restore();
        oval(c,x,y+19,58,31,col);
        for(let i=0;i<6;i++)line(c,x+i*4-12,y+6,x+i*4+r()*17-17,y-r()*18,col,2);
      }
    }
    block(c,0,h-31,w,32,grad(c,0,h-32,0,h,'#354e68','#3d5a71'));
  }
  function grave(c,w,h,n){
    const col=['#52617a','#47556b','#5b626e','#425565'][n];
    const stone=grad(c,16,19,64,129,'#859199',col,'#343d51','#182235');
    const rim='#97a0a4',plinth='#343c4c';
    const r=seed(402+n);
    if(n===1){
      paint(c,'M38 6 L63 7 L62 39 L90 40 L90 62 L63 62 L65 138 L36 141 L37 64 L11 62 L9 42 L36 41Z',stone,ink,3.8);
      paint(c,'M42 14 L55 14 L54 46 L82 46 L81 54 L54 53 L56 126 L43 127 L44 55 L16 55 L16 49 L43 48Z','#364050',ink,1.3);
      line(c,38,10,62,11,rim,1.4);line(c,12,44,37,44,rim,2);
    }else if(n===3){
      path(c,[20,128,26,47,18,45,17,37,40,18,53,4,81,39,82,47,74,47,80,129],stone,ink,3);
      path(c,[24,39,51,13,71,39],col,plinth,2);
      block(c,25,48,53,6,plinth);
      line(c,28,47,76,47,rim,1.8);
      block(c,39,58,21,62,plinth,ink,1.4);
      line(c,31,59,28,123,rim,2);
    }else{
      paint(c,n?'M14 137 L11 69 L20 61 L15 35 L24 25 L44 21 L61 10 L80 23 L86 55 L78 61 L84 72 L84 136Z':
        'M9 138 L9 64 L14 59 L13 41 Q17 11 46 7 Q81 5 87 36 L87 55 L78 60 L90 66 L87 139Z',stone,ink,3.7);
      paint(c,'M23 118 L21 54 Q21 28 45 26 Q71 24 74 53 L76 116Z','#212c4059',plinth,3);
      paint(c,'M15 54 L16 38 Q23 10 54 12',null,rim,2.6);
      line(c,14,68,17,123,rim,2);
      if(n===0){
        line(c,48,36,48,78,plinth,7);
        line(c,32,49,65,49,plinth,6);
        line(c,44,35,44,46,rim,1);
        line(c,32,46,43,46,rim,1.5);
      }
      if(n===2)paint(c,'M42 64 L57 38 L55 56 L64 63 L56 69 L64 86 L48 71 L31 77Z',plinth);
      for(let y=88;y<=109;y+=6){
        const x=28+r()*11;
        line(c,x,y,66-r()*8,y,'#2a3749',2.5);
        line(c,x,y+1,60-r()*8,y+1,'#84909b68',.9);
      }
    }
    // Chipped faces take moonlight. Only the upper stones pick up moss.
    c.save();c.globalCompositeOperation='source-atop';
    weather(c,w,h,783+n,134,'#9db6c133','#0f162645');
    const start=n===1?52:39;
    for(let i=0;i<14;i++){
      const x=start-24+r()*42,y=10+r()*15;
      line(c,x,y,x+1,y+2+r()*13,'#42544d',r()*6);
      line(c,x,y,x+1,y+2,'#829365',2);
    }
    for(let i=0;i<2;i++){
      const x=28+r()*32,y=20+r()*65;
      line(c,x,y,x-5,y+11,plinth,1.8);line(c,x-5,y+11,x+4,y+19,plinth,1);
    }
    c.restore();
    block(c,6,129,88,17,'#303b4f',ink,3);
    block(c,6,129,87,3,'#828693');
  }
  function fence(c,w,h){
    const r=seed(79);
    for(let u=0;u<w;u+=98){
      block(c,u,114,97,46,grad(c,u,113,u,169,'#475266','#253447',ink),ink,2.6);
      block(c,u,106,97,14,'#323d51',ink,3);
      block(c,u,107,94,2,'#758596');
      if(r()>.4)line(c,u+12,123,u+22,139,ink,2);
    }
    for(let i=0;i<=w;i+=24){
      const drop=i%120===0?0:8;
      if(r()<.05)continue;
      block(c,i+4,18+drop,5,89-drop,'#233040',ink,2);
      block(c,i+5,18+drop,1,86-drop,'#617084');
      path(c,[i+7,2+drop,i+13,17+drop,i+11,25+drop,i+3,25+drop,i,16+drop],iron,ink,2);
      line(c,i+7,7+drop,i+4,16+drop,'#898b92',1.7);
      oval(c,i+7,29+drop,5,4,'#1c2633');
    }
    for(const y of [41,93]){
      block(c,0,y,w,6,iron,ink,2.5);
      block(c,0,y,w,1.5,'#627480');
    }
    c.globalCompositeOperation='source-atop';
    weather(c,w,h,62,254);
  }
  function grass(c,w,h){
    const r=seed(193);
    for(let x=0;x<w;x+=22){
      const b=57+12*sin(x*.024);
      oval(c,x,b,54,23,'#202e3a');
      for(let j=0;j<14;j++){
        const a=x-14+29*r(),y=b-5-r()*32,dx=r()*32-16;
        path(c,[a-3,b,a+dx*.5,y+7,a+dx,y,a+dx*.5+2,y+7,a+4,b],
          j%4===0?'#34434a':j%3===0?'#3e4a4b':j%2?'#253744':'#162434');
      }
    }
    block(c,0,h-41,w,41,grad(c,0,h-41,0,h,'#15182600','#14202b','#111b25'));
  }
  function mason(c,w,h,id){
    const r=seed(id*333);
    const colors=['#525c6b','#3e4c60','#474d58','#464f62','#4c5365'];
    const ly=['#696d72','#636363','#75808e','#687784','#535870'];
    block(c,0,0,w,h,'#161d2e');
    for(let y=0;y<h;y+=26){
      const join=y===52||y===0?w:y===104?8+~~(r()*33):14+~~(r()*26);
      for(const [x,u] of [[0,join-1],[join+1,w]]){
        if(x>u-3)continue;
        const k=~~(r()*colors.length);
        const offset=2+r()*13;
        const outline=[x+1,y+5,x+4,y,x+9,y+2,x+10,y,u-5,y+1,u,y+5,
          u-2,y+12,u,y+22,u-2,y+24,x+offset,y+23-r()*4,x+2,y+25,x,y+21];
        path(c,outline,grad(c,x,y,x+6,y+23,ly[k],colors[k],colors[k],'#2d3747'),ink,1.2);
        line(c,x+3,y+3,u-6,y+2,'#acb8b878',1.8);
        if(r()>.4){
          const a=Math.min(x+offset+1,u-2);
          path(c,[a,y+1,a-3,y+11,a+1,y+8,a-2,y+17,a+3,y+5,a,y+6],'#2b3240');
          line(c,a+1,y+10,a,y+15,'#abb8c292',.85);
        }
        for(let i=0;i<5;i++){
          const a=x+r()*(u-x),b=y+r()*22+1;
          path(c,[a,b,a+2,b-2,a+5,b+1,a+2,b+1],i%2?'#91959566':'#111a3252');
        }
      }
    }
    block(c,0,0,w,h,grad(c,0,0,0,h,'#15141c','#ffd69330','#759aab1a','#07132960'));
    for(let i=0;i<47;i++){
      const x=r()*w,y=i<22?1:26*~~(r()*4);
      const len=(i<22?1:.6)*r()**1.3*24;
      const col=i%3?'#3e4a37':'#586138';
      line(c,x,y+1,x+r()*3,y+len,col,r()*6+1);
      line(c,x,y,x+1,y+len*.5,'#88945b',r()*2+1);
    }
    weather(c,w,h,id,180,'#e1d3b54a','#131b3066');
  }
  function cornice(c,w,h,seedId){
    const r=seed(441+seedId);
    block(c,0,0,w,h,grad(c,0,0,3,h,'#ffb96a','#916d51','#564f4e','#3d3c4f'));
    for(let j=0;j<3;j++){
      const a=10+~~(r()*47);
      path(c,[a-3,0,a+2,0,a+12,14,a+2,7,a+4,11],'#221d2363');
    }
    for(let i=0;i<16;i++){
      const a=~~(r()*w),b=r()*10+6;
      line(c,a,b,a-2,b+r()*7,i%3?'#645734':'#75653b',4);
    }
    line(c,7,3,47,2,'#efbe81',1.6);
    weather(c,w,h,117,43,'#ffcf756d','#15162394');
  }
  function gateLight(c,f,x,seed,t){
    // On wide phones the upper courses sit below the safe top edge.
    const inset=max(0,min(49,f.d.top-177)),top=258+inset;
    const glowX=f.x(x,23),glowY=f.y(219+inset,23);
    f.slab(x-28,top,55,176-inset,112,89,'#3e4c5a','#283447','#808786',ink);
    f.slab(x-32,402,63,38,89,82,'#333d50','#252f41','#6a737d',ink);
    f.slab(x-31,400,61,6,90,81,'#545260','#151f33','#93909a',ink);
    f.slab(x-33,419,66,8,90,85,'#2d3946','#151f33','#5f6b77',ink);
    f.print(layer('gatepost'+seed,57,139,(c,w,h)=>mason(c,w,h,seed)),x-27,top+9,23,53,135-inset);
    for(let j=0;j<5;j++){
      const y=top+9+(135-inset)*.176*(j+1);
      const side=f.cx>x?x+27:x-28;
      f.bar(side,y-1,24,side,y-1,112,'#161c2b',2.2);
      f.bar(side,y+1,24,side,y+1,112,'#566277',1.2);
    }
    f.slab(x-32,top-13,65,21,99,87,'#59616a','#324057','#8c8a83',ink);
    f.slab(x-26,top+2,52,10,57,38,'#283440','#1a2636','#50555d',ink);
    f.print(layer('cap'+seed,62,18,(c,w,h)=>cornice(c,w,h,seed)),x-31,top-12,12,63,18);
    const spill=glowY+27;
    glow(c,glowX,spill-16,127,128,'#ffb35a',.26);
    line(c,glowX-28,glowY+29,glowX+24,glowY+29,'#e1ae6d',1.9);
    if(seed===4&&mod(f.j,2)===0){
      const x0=f.x(x-26,12),y=f.y(top+5,12);
      global.Inhabitants.ribbon(c,x0,y,8,66,t*3.65+f.j,.32,'#702e41','#9b4842');
      global.Inhabitants.ribbon(c,x0+6,y-2,6,40,t*3.65+f.j-.85,.35,'#9b7955','#ae986f');
    }
    // Lamp enclosure and iron foot.
    c.save();c.translate(glowX,glowY);
    block(c,-12,21,24,10,iron,ink,3);
    block(c,-8,14,16,11,'#8e5c40',ink,2);
    path(c,[-16,-10,16,-10,11,16,-11,16],grad(c,0,-10,0,16,'#e69041','#ffdfa0','#d47335'),ink,3);
    path(c,[-21,-11,-13,-18,-5,-22,0,-30,6,-21,14,-17,21,-11],iron,ink,3);
    line(c,-13,-18,-5,-21,'#8d8a82',1.8);
    line(c,-6,-10,-4,17,'#483732',2.2);line(c,7,-10,5,16,'#483732',2.2);
    line(c,-13,4,12,4,'#aa7241',1.3);
    const pulse=.83+.11*sin(t*4.9+seed);
    glow(c,0,1,71,81,'#ff9348',pulse*.57);
    glow(c,0,1,29,46,'#ffcd85',pulse);
    path(c,[0,14,-3,9,-2,7,-2,4,0,-5,2,4,1,6,3,7,2,13],'#fff4c2');
    line(c,-7,14,7,14,'#e79550',1.3);
    c.restore();
    glow(c,glowX,glowY+34,114,64,'#fc993f',.33);
  }
  function monument(c,f,x,y,z,n,ratio,lean){
    const w=104*ratio,h=148*ratio;
    const art=layer('stone'+n,99,150,(c,w,h)=>grave(c,w,h,n));
    const k=f.k(z);
    const u=f.x(x,z),v=f.y(y,z),width=w*k;
    if(!f.visible(u-width,width*2,16))return;
    const side=layer('back'+n,99,150,c=>{
      c.drawImage(art,0,0);
      c.globalCompositeOperation='source-atop';
      block(c,0,0,99,150,grad(c,0,0,0,150,'#16263ae6','#172337b8','#101b2cfa'));
    });
    const depth=25*ratio;
    oval(c,u,v,width*.85,14*ratio,'#0c182b6d');
    for(let j=2;j>=0;j--){
      const b=z+depth*j*.5,scale=f.k(b);
      c.save();c.translate(f.x(x,b),f.y(y,b));c.rotate(lean);
      c.drawImage(j?side:art,-w*.5*scale,-h*scale,w*scale,h*scale);
      c.restore();
    }
    f.slab(x-w*.5,y-6,w,13*ratio,z+24,z<90?43:32,'#252e3d','#151c2d','#535f6c',ink);
  }
  function burialPath(c,f,x,y){
    f.face(x,y,x+151,y,100,774,grad(c,0,f.y(y,774),0,y,'#80989d59','#4b5a68','#263447'));
    for(let j=0;j<7;j++){
      const z=140+83*j;
      const a=x+sin(j*3.1)*12;
      f.bar(a,y,z,a+142,y,z,'#1b2b4259',1.5);
      f.bar(a+6,y,z+1,a+93,y,z+1,'#88919a71',1.1);
    }
  }
  function wall(c,d,p){
    if(p.x>d.w+122||p.x+d.span< -122)return;
    const f=frame.set(c,d,p),n=mod(p.j,4);
    const outer=layer('churchFence',492,149,fence);
    if(f.visible(488,303)){
      burialPath(c,f,561,453);
    }
    for(let j=0;j<6;j++){
      const x=88+j*181+33*sin(p.j*5+j);
      if(x>505&&x<745)continue;
      monument(c,f,x,449,277+78*sin(j),mod(n+j,4),.84+.12*sin(p.j+j),.22*sin(j*13+p.j));
    }
    D.haze(c,534,389,926,136,.15);
    const x0=f.x(-2,100),postL=f.x(534,23),postR=f.x(745,23),x1=f.x(d.span+2,100);
    c.drawImage(outer,x0,f.y(287,100),postL-x0,148*f.k(100));
    c.drawImage(outer,postR,f.y(287,100),x1-postR,148*f.k(100));
    gateLight(c,f,546,1,d.t);
    gateLight(c,f,733,4,d.t);
    for(const z of [128,107,76,41]){
      f.bar(506,321,z,529,345,z,iron,2.3);
    }
    const a=mod(p.i,2);
    if(f.visible(0,320,135)){
      const tree=layer('beech'+a,495,460,(c,w,h)=>trunk(c,w,h,a));
      if(a)f.print(tree,-45,72,8,421,434);
      else f.print(tree,-112,-3,-9,517,496);
    }
    c.drawImage(layer('weedBank',1232,91,grass),0,387,d.span+1,107);
    for(let i=0;i<5;i++){
      const x=[285,376,477,848,995][i]+22*cos(n+i*1.41);
      const style=mod(i+3*n,4);
      const scale=(i%2?.83:1.04)+sin(n+i)*.14;
      monument(c,f,x,477+8*sin(n+i),28+i*7,style,scale,.17*sin(n+7*i));
    }
    c.drawImage(layer('churchGrass',1232,91,grass),0,412,d.span+1,96);
    for(const x of [546,733]){
      const u=f.x(x,23);
      glow(c,u,445,143,73,'#ffb264',.16+.03*sin(d.t*4));
    }
    block(c,0,498,d.span+1,13,'#192333');
    block(c,0,505,d.span+1,5,'#4e5864');
    for(let x=0;x<d.span;x+=157){
      block(c,x,509,156,15,'#354053',ink,2);
      block(c,x+2,511,154,2,'#687384');
      line(c,x+41,510,x+49,523,'#151e34',1.4);
      line(c,x+49,519,x+58,516,'#1c2943',1.2);
    }
    block(c,0,524,d.span+1,14,ink);
    if(f.visible(762,271)){
      const u=852+7*cos(n*8),v=472;
      glow(c,u,v,71,44,'#ef7f38',.41);
      for(let j=0;j<3;j++){
        const x=u+j*12;
        block(c,x,v,7,10,'#95492f',ink,1.4);
        oval(c,x+3.5,v-2,2.4,4+sin(d.t*4+j),'#ffdf8a');
        glow(c,x,v,22,32,'#ff9b37',.71);
      }
    }
  }
  function paintYard(c,d){
    sky(c,d);
    row(c,d,layer('burialHill',1512,205,hill),d.cam*.487,221,1668,222);
    block(c,-6,433,d.w+12,89,grad(c,0,432,0,523,'#2c415499','#182632'));
    D.drift(c,d,369,13,299,524,119,.33,.68);
    c.save();c.globalAlpha=.52;
    row(c,d,layer('beech1',495,460,(c,w,h)=>trunk(c,w,h,1)),d.cam*.563+421,84+max(0,d.top-59)*.72,346,322-max(0,d.top-59)*.72,1408);
    c.restore();
    D.tiles(c,d,wall,205);
    frame.c=frame.d=frame.p=null;
  }
  global.Churchyard={paint:paintYard};
})(window);
