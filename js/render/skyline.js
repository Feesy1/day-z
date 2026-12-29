// The riverfront seen beyond the suspension bridge. Clouds, blocks, the
// opposite bank and the aircraft move on separate lines of sight.
(function(global){
  'use strict';
  const D=global.District;
  const {layer,seed,clamp,glow,mist,mod,line,oval,path}=D;
  const {sin,cos,PI}=Math;
  let sky,far,near,craft;

  function clouds(){
    const w=768,h=205,c=layer(w,h),pixels=c.createImageData(w,h);
    const data=pixels.data;
    const random=seed(52357);
    const field=new Float32Array(128*128);
    for(let i=0;i<field.length;i++)field[i]=random()*2-1;
    function noise(x,y,period){
      const X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y;
      const i=(Y&127)*128,j=((Y+1)&127)*128;
      const l=X&(period-1),r=(X+1)&(period-1);
      const u=a*a*(3-2*a),v=b*b*(3-2*b);
      return (field[i+l]*(1-u)+field[i+r]*u)*(1-v)+
        (field[j+l]*(1-u)+field[j+r]*u)*v;
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=x/w,v=y/h;
      const a=noise(u*8,v*6,8);
      const b=noise(u*16,v*15+a*.84,16);
      const n=a*.5+b*.33+noise(u*32,v*20+b,32)*.17+
        noise(u*64,v*53+a+b,64)*.08+noise(u*128,v*97,128)*.044;
      const density=clamp(.19-.44*n+Math.sin(v*4.65)*.39);
      const fog=clamp((v-.26-n*.063)*1.57);
      const rim=clamp(1.7*n+.34)*clamp(1.7-v*2);
      const s=(y*w+x)*4;
      const light=(1-density)*24+rim*10+clamp(.65+n)*6-10+4*noise(u*128,v*111,128);
      data[s]=8+fog*68+light*.83;
      data[s+1]=20+fog*86+light*1.17;
      data[s+2]=36+fog*96+light*1.54;
      data[s+3]=255;
    }
    c.putImageData(pixels,0,0);
    return c.canvas;
  }
  function buildings(close){
    const w=2340,h=231,c=layer(w,h);
    const roll=seed(close?36725:78463);
    const width=close?64:42;
    let x=-6;
    while(x<w){
      const size=width*(.42+.71*roll()),z=size*(.18+roll()*.24);
      const group=.5+.5*cos(x*.011);
      const height=(close?49:29)+( .53+.47*group)*(20+roll()**2*(close?151:117));
      const y=h-height;
      const jagged=roll()<.79;
      const tone=roll();
      const left=close?(tone>.61?'#192333':'#172237'):(tone>.61?'#49637b':'#3e5b73');
      const front=close?(tone>.61?'#132034':'#0f1b30'):(tone>.61?'#39526b':'#33516c');
      const lineCol=close?'#0c182c':'#425d72';
      path(c,[x,h,x,y+7,x+z,y,x+z,h],left,lineCol,.85);
      let roof=y+4;
      c.beginPath();c.moveTo(x+z-.5,h);c.lineTo(x+z-.5,y);
      const div=Math.ceil((size-z)/7);
      const step=(size-z)/div;
      for(let j=1;j<=div;j++){
        roof=jagged && j>1 ? y+roll()*21+6 : y+5;
        c.lineTo(x+z+(j-1)*step,roof);
        c.lineTo(x+z+j*step,roof);
      }
      c.lineTo(x+size,h);c.closePath();c.fillStyle=front;c.fill();
      if(jagged && size>30){
        for(let j=0;j<3;j++){
          const px=x+z+(size-z)*j/3;
          const yy=y-4+roll()*16;
          line(c,px,y+21,px,yy,lineCol,1.3);
          if(j<2 && roll()>.28)line(c,px,yy,px+size*.26,yy+roll()*5,lineCol,1.5);
        }
      }else if(roll()>.55){
        const tx=x+size*.41;
        const ty=y-14-roll()*32;
        c.fillStyle=front;c.fillRect(tx,y-6,9,16);
        line(c,tx+4,y,tx+4,ty,front,1.4);
        line(c,tx-3,ty+8,tx+14,ty+8,front,1);
        if(close)oval(c,tx+4,ty,1.5,1.4,'#e27158');
      }
      if(close && height>132 && jagged && Math.sin(x*.024)>.27){
        const bx=x+z+3;
        c.fillStyle='#182234';c.fillRect(bx,y-6,9,38);
        line(c,bx+4,y-8,bx+18,y-39,lineCol,2);
        line(c,bx+8,y-7,bx+27,y-22,lineCol,2);
        line(c,bx+10,y-12,bx+size*.62,y+4,lineCol,4);
        for(let i=0;i<5;i++){
          const a=bx+i*4;
          line(c,a,y-3+i*2.7,a+2,y+22+i*1.3,front,1.3);
        }
      }
      const cols=close?8:6;
      for(let j=x+z+3;j<x+size-4;j+=cols){
        for(let k=y+(jagged?29:9);k<h-9;k+=close?11:8){
          const bright=roll();
          if(bright<.39)continue;
          c.fillStyle=bright>.964?(close?'#ffa464ba':'#f1ae778f'):
            close?'#33495d67':'#779bb23e';
          c.fillRect(j,k,close?4:2,close?4:3);
        }
      }
      if(close){
        line(c,x+z,y+1,x+z,h,'#67708549',1);
        if(roll()>.69){
          const ly=y+height*.56;
          c.fillStyle='#ff763489';c.fillRect(x+z,ly,10,4);
          glow(c,x+z+5,ly,50,73,'#ff5417',.3);
        }
      }
      x+=size-(roll()*5);
    }
    const haze=c.createLinearGradient(0,40,0,h);
    haze.addColorStop(0,'#48758700');haze.addColorStop(1,close?'#48758747':'#79abb476');
    c.fillStyle=haze;c.fillRect(0,0,w,h);
    return c.canvas;
  }
  function initialize(){
    if(!sky)sky=clouds();
    if(!far)far=buildings(false);
    if(!near)near=buildings(true);
  }
  function repeat(c,d,img,offset,bottom,width,height){
    const start=-mod(offset,width);
    for(let left=start;left<d.w;left+=width)c.drawImage(img,left,bottom-height,width+.7,height);
  }
  function smokeColumn(c,d,x,y,t){
    const n=d.low?8:13;
    for(let i=0;i<n;i++){
      const r=mod(i/n+t*.14,1);
      const grow=45+r*141;
      const xx=x+r*r*153+sin(11*r+t*.94)*13;
      mist(c,xx,y-r*338,grow*1.35,grow*1.55,1.1*(1-r*r));
      if(r<.43)glow(c,xx,y-r*338,grow,grow,'#e05923',.55*(1-r/.43));
    }
    glow(c,x,y,163,193,'#ff5622',.64+.07*sin(t*9));
    const sparks=d.low?5:12;
    for(let i=0;i<sparks;i++){
      const u=mod(i*.414+t*(.4+i%4*.11),1);
      const px=x+sin(i*7+u*5)*17+u*18;
      const py=y-u*108;
      line(c,px,py,px+1,py-2,'#ff9750',1.25);
    }
  }

  function buildCraft(){
    // A compact utility helicopter. Both rotors are separate from the
    // cabin so frame rate cannot change the path or pitch of the aircraft.
    const c=layer(241,104);
    const ink='#0f1929',edge='#445365';
    c.translate(142,57);c.lineJoin='round';
    path(c,[-29,-15,-122,-16,-124,-11,-51,6,9,19,60,15,68,6,62,-8,44,-27,6,-34,-22,-30],
      '#26374a',ink,3);
    path(c,[-37,-6,-117,-14,-115,-9,-41,10,27,19,55,14,32,8,-33,0],'#131f32');
    path(c,[-105,-14,-124,-38,-131,-38,-127,-10,-134,4,-125,4,-116,-10],edge,ink,2.4);
    path(c,[-126,-27,-116,-17,-125,-16],'#974d46');
    line(c,-101,-13,-101,-7,'#998558',2.2);
    line(c,-96,-13,-96,-6,'#998558',2.2);
    path(c,[-37,-14,-27,-32,-12,-39,19,-37,32,-27,-22,-18],edge,ink,2.5);
    path(c,[-20,-30,-16,-35,7,-34,11,-29],'#0f1929');
    for(let i=0;i<4;i++)line(c,-15+5*i,-34,-17+5*i,-30,'#516178',1.4);
    line(c,-34,-27,-14,-27,ink,6);
    path(c,[37,-25,54,-13,62,-1,41,-5,32,-22],'#617488',ink,2.4);
    path(c,[24,-27,30,-25,36,-6,20,-7,16,-24],'#44627a',ink,2);
    line(c,39,-22,54,-11,'#94aec0',1.4);
    c.fillStyle='#162638';c.strokeStyle=ink;c.lineWidth=2;
    c.fillRect(-18,-23,29,30);c.strokeRect(-18,-23,29,30);
    c.fillStyle='#546e80';c.fillRect(-14,-18,18,10);
    line(c,7,0,9,0,'#adb1ac',1.6);
    path(c,[34,7,58,8,66,2,63,12,39,12],'#1b2433');
    line(c,-26,13,-21,23,ink,3);
    line(c,34,11,39,23,ink,3);
    line(c,-29,24,51,24,ink,3);
    line(c,51,24,58,21,ink,2.5);
    line(c,-3,-35,-6,-43,ink,5);
    line(c,-21,-43,9,-43,ink,2);
    oval(c,49,15,6,4,ink);
    return c.canvas;
  }
  function helicopter(c,d,x,y,scale,dir,ground){
    if(x<-186||x>d.w+186)return;
    const t=d.t,depth=ground-y;
    const tilt=.04*sin(t*1.7)+.049*cos(t*.62);
    c.save();c.translate(x,y);
    c.scale(dir*scale,scale);
    const reach=depth/scale-16;
    const target=71+sin(t*.72)*105;
    // Keep the searchlight off the playable lane.
    if(reach>80){
      const beam=c.createLinearGradient(49,12,target,reach);
      beam.addColorStop(0,'rgba(255,235,166,.55)');
      beam.addColorStop(.34,'rgba(255,233,163,.16)');
      beam.addColorStop(1,'rgba(255,197,124,0)');
      path(c,[44,12,54,13,target+92,reach,target-83,reach],beam);
    }
    c.rotate(tilt);
    if(!craft)craft=buildCraft();
    c.drawImage(craft,-142,-57);
    const a=cos(28*t);
    oval(c,-6,-44,108,5,'#18243943');
    line(c,-112*a-6,-44-a*5,112*a-6,-44+a*5,'#182337',2.8);
    line(c,-82*sin(t*28)-6,-44+sin(t*28)*4,82*sin(t*28)-6,-44-sin(t*28)*4,'#1b273dba',2.1);
    line(c,-124+14*a,-11+sin(32*t)*14,-124-14*a,-11-sin(32*t)*14,'#142139',2.6);
    oval(c,-124,-11,15,15,'#15283d3d');
    oval(c,-124,-11,4,4,'#334760');
    if(mod(t,1.34)<.17){
      glow(c,-127,-38,37,35,'#f7362c',1);
      oval(c,-127,-38,3,2,'#ffd3c4');
    }
    glow(c,49,15,43,38,'#ffdf95',.85);
    oval(c,49,15,3.8,2.4,'#fff6b8');
    c.restore();
  }

  function horizon(c,d,bottom=354){
    initialize();
    repeat(c,d,sky,d.cam*.055+d.t*3.1,bottom,1678,bottom-Math.min(d.top-10,-12));
    const day=d.m?.day,night=day===7||day===15;
    const hue=day===30?'#ca265a':night?'#548dce':day===12?'#f5b037':'#f76b42';
    const sx=d.w*.63-d.cam*.059;
    glow(c,sx,bottom-110,1630,422,hue,day===30 ? .65 : night ? .24 : .42);
    if(day===12 || day===30){
      glow(c,sx,bottom-152,328,232,hue,.87);
      oval(c,sx,bottom-152,38,38,day===12?'#fad289':'#eb7869');
      if(day===30)oval(c,sx+3,bottom-158,35,35,'#623144');
      for(let i=0;i<3;i++)mist(c,sx+sin(i*2+d.t*.072)*55,bottom-132-33*i,218,49,.55);
    }
    const reach=Math.max(0,bottom-356);
    repeat(c,d,far,d.cam*.136,bottom,1965,191+reach*1.14);
    // Warm sky beyond the factory. Smoke is behind the near bank.
    for(let x=443-mod(d.cam*.31+891,1320);x<d.w+150;x+=1320)
      smokeColumn(c,d,x,bottom-67-reach*.85,d.t);
    repeat(c,d,near,d.cam*.31,bottom,2340,225+reach*.78);
    if(!d.low){
      const x=553-mod(d.cam*.31+134,1390);
      for(let dx=x;dx<d.w;dx+=1390){
        if(dx<-225)continue;
        glow(c,dx,bottom-39,336,142,'#fa621f',.37+.018*sin(d.t*7));
        for(let j=0;j<4;j++)mist(c,dx+sin(j*3+d.t*.54)*52,bottom-56-j*17,184,68,.38);
      }
    }
  }
  global.DistrictSky={horizon,helicopter,smokeColumn,cloudLayer(){return sky||(sky=clouds());}};
})(window);
