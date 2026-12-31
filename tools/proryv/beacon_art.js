// Field radio. The front telescoping feet sit on the origin's ground line.
(function(global){
'use strict';
const {min,max,sin,PI}=Math;
const ink='#140f28',steel='#727899',sun='#ffb749',glint='#fff1aa';
const mint='#58ffc7',hot='#dcffbb',plain=[];
function paint(c,fill,stroke,w){
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}
}
function line(c,x,y,u,v,col,w){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(c,null,col,w);
}
function disk(c,x,y,r,fill,stroke,w){
  c.beginPath();c.arc(x,y,r,0,PI*2);paint(c,fill,stroke,w);
}
function oval(c,x,y,w,h,fill){
  c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);paint(c,fill);
}
function shape(c,p,fill,stroke,w){
  c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();paint(c,fill,stroke,w);
}

function legs(c){
  oval(c,1,-.4,22,3.8,'#100d2e76');
  oval(c,-1,-.6,17,2.25,'#0e0a25ad');
  // Shorter central foot recedes away from the viewer.
  line(c,1,-12,1,-6.8,ink,6.6);
  line(c,.5,-12,.5,-7.2,'#73647d',2.45);
  line(c,-1.7,-6.7,3.8,-6.7,ink,4.7);
  line(c,0,-7.2,3.5,-7.2,'#6e4a51',1.45);
  for(let s=-1;s<=1;s+=2){
    line(c,8*s,-14,17*s,-2.8,ink,6.6);
    line(c,8*s,-14,17*s,-2.8,s<0?'#ec8550':steel,2.8);
    line(c,9*s,-13,15*s,-5.5,s<0?glint:'#b3b0c6',1.45);
    line(c,9*s,-13,11.3*s,-10.65,ink,9.3);
    line(c,9*s,-13,11.3*s,-10.65,'#253552',5);
    line(c,8.2*s,-12,10.6*s,-10.2,s<0?sun:'#5b708f',1.8);
    line(c,14.4*s,-2.4,19.5*s,-2.4,ink,4.8);
    line(c,15*s,-3,19*s,-3,s<0?sun:'#997979',1.75);
  }
}

// The lens sits on a short telescoping aerial. Its signal radiates to the right.
function aerial(c,light,pulse){
  line(c,-9,-38,-14.5,-54.5,ink,5.6);
  line(c,-9.5,-39,-14.5,-54.5,sun,2.35);
  line(c,-12.7,-48.3,-14.8,-54.3,glint,1.3);
  line(c,-9,-38,-10.65,-43,ink,8);
  line(c,-9,-38,-10.65,-43,steel,4);
  line(c,-10.6,-40,-11.55,-43,sun,1.65);
  disk(c,-14.5,-54.5,4.65,ink);
  disk(c,-14.5,-54.5,2.65,'#387577');
  if(light<=0)return;
  const a=c.globalAlpha;
  c.globalAlpha=a*light*.23;disk(c,-14.5,-54.5,6.8,mint);
  c.globalAlpha=a*light;disk(c,-14.5,-54.5,2.95,mint);
  disk(c,-15.1,-55.15,1.65,hot);
  for(let i=0;i<2;i++){
    const r=9+i*6.7;
    c.globalAlpha=a*light*(i ? .68+.32*pulse : 1);
    c.beginPath();c.arc(-14.5,-54.5,r,-.38,.63);
    paint(c,null,ink,5.4);paint(c,null,i?mint:hot,2.7);
  }
  c.globalAlpha=a;
}

const cover=[-5,-38,-4,-43,4,-43,6,-41,6,-38];
const leftPad=[-18.1,-29,-18.1,-35,-14,-39,-8,-39,-8,-35,-13.1,-34.4,-14,-29];
const rightPad=[6,-38.7,12.7,-38.7,16,-35.3,16,-30.4,12.3,-30.4,11,-34.1,6,-34.5];
const lowerPad=[-15,-22,-11.5,-22,-10,-16.3,-6,-16.3,-6,-12.1,-11.4,-12.1,-14.2,-15];
const darkPad=[6,-12.1,10.7,-12.1,14.2,-15,15,-22,11.3,-22,9.8,-16.4,6,-16.3];
function body(c){
  shape(c,cover,'#364c6e',ink,2.4);
  line(c,-3,-42,2.4,-42,'#e1a36c',1.6);
  // A folded edge catches violet fill light from the road.
  c.beginPath();c.moveTo(-14,-37);
  c.quadraticCurveTo(-13,-40,9,-40);c.quadraticCurveTo(19,-40,18.6,-32);
  c.lineTo(16.7,-19);c.quadraticCurveTo(15.6,-11.7,8,-11.7);
  c.lineTo(-9,-12);c.closePath();paint(c,'#22203e',ink,2.6);
  line(c,17,-32,15.2,-20,'#36516f',2.2);
  line(c,10,-39,14.4,-38.1,'#ae88a0',1.3);
  line(c,16.9,-36.4,17.4,-33,'#907793',1.6);
  c.beginPath();c.moveTo(-17.7,-31);
  c.quadraticCurveTo(-19.1,-38.7,-11,-38.7);
  c.lineTo(8.5,-38.7);c.quadraticCurveTo(16.4,-38.7,15,-30.6);
  c.lineTo(12.8,-17.5);c.quadraticCurveTo(12.2,-11.9,6.4,-11.9);
  c.lineTo(-9,-11.9);c.quadraticCurveTo(-14,-11.9,-15.3,-17.6);
  c.closePath();paint(c,'#14617a',ink,2.8);
  line(c,-11,-37,10,-37,'#4096b4',2.1);
  line(c,-8,-37.4,-2,-37.4,'#b3dcb9',1.05);
  line(c,-16.5,-31,-14.6,-21,sun,1.6);
  line(c,-12.7,-19.3,-10.2,-14.4,'#308299',2.7);
  line(c,-8,-14.5,4,-14.5,'#235477',2.15);
  shape(c,leftPad,sun,ink,1.8);
  line(c,-16.4,-34.1,-13.2,-37.4,glint,1.8);
  line(c,-13.2,-37.4,-10,-37.4,glint,1.8);
  shape(c,rightPad,'#e8822c',ink,1.8);
  line(c,7.7,-37.1,12,-37.1,sun,1.8);
  line(c,13.2,-36,14.55,-34.2,'#ffd165',1.4);
  shape(c,lowerPad,'#f89d35',ink,1.8);
  shape(c,darkPad,'#be5d2f',ink,1.8);
  line(c,-13,-20,-12,-16.8,glint,1.5);
  line(c,8,-14,10.45,-14,'#ffc34a',1.75);
  line(c,11.8,-15.6,13,-20,'#dc8233',1.6);
  // Speaker grille and a single knurled tuning wheel below the scale.
  line(c,-8,-20.3,1,-20.3,ink,2.15);
  line(c,-7.2,-16.9,.7,-16.9,ink,2.15);
  disk(c,6.2,-18.3,3.45,steel,ink,2.1);
  disk(c,6.7,-17.8,1.92,'#43446c');
  line(c,5.2,-19.5,6.6,-18.2,glint,1.45);
}
function meter(c,energy,light){
  line(c,-9,-28.3,6.6,-28.3,'#48889c',12.1);
  line(c,-9,-29,6.6,-29,ink,11.9);
  line(c,-9,-29,6.6,-29,'#093a3e',8.4);
  const a=c.globalAlpha;
  if(light>0){
    c.globalAlpha=a*light*.28;line(c,-9,-29,6.6,-29,mint,9.5);
    c.globalAlpha=a;
  }
  for(let i=0;i<5;i++){
    const x=-10.4+i*4.57,y=-29-i*.8;
    line(c,x,-26.9,x,y,'#26665c',2.93);
    const f=min(1,max(0,energy*5-i));
    if(f>0){
      c.globalAlpha=a*f*light;
      line(c,x,-26.9,x,y,i<2?hot:mint,3.05);
      c.globalAlpha=a;
    }
  }
}
function draw(c,{x=0,y=0,scale=1,t=0,low=false,energy=1}){
  if(!(scale>0))return;
  const e=min(1,max(0,energy));
  const pulse=low ? 1 : .5+.5*sin(t*PI*2.1);
  const light=min(1,e*3.1)*(.78+.22*pulse);
  c.save();c.translate(x,y);c.scale(scale,scale);
  c.lineCap='round';c.lineJoin='round';c.setLineDash(plain);
  legs(c);aerial(c,light,pulse);body(c);meter(c,e,light);
  c.restore();
}
global.ZBeacon={draw};
})(window);
