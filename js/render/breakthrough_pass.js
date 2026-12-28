// Hardware on the running route. Position all feet at the existing
// roadway surface and paint the backs before the actor pass.
(function(global){
  'use strict';
  const {path,line,oval,glow}=global.District;
  const edge='#10131f',ochre='#ffc159', green='#71ffe0',cold='#7adfff';
  function rect(c,x,y,w,h,col){
    c.fillStyle=col;c.fillRect(x,y,w,h);
  }
  function box(c,x,y,w,h,col,lw=2){
    rect(c,x,y,w,h,col);c.strokeStyle=edge;c.lineWidth=lw;c.strokeRect(x,y,w,h);
  }
  function stud(c,x,y){
    oval(c,x,y,3.8,3.8,edge);oval(c,x,y-1,2.1,2.1,'#c7c2ae');
  }
  function stripes(c,x,y,w,col){
    rect(c,x,y,w,10,edge);
    for(let i=0;i<w-19;i+=17)path(c,[x+i,y+9,x+i+8,y+1,x+i+17,y+1,x+i+9,y+9],col);
  }
  function lamp(c,e,q,n){
    const t=e.time,x=n.x,g=e.groundY,dx=x-e.cameraX;
    if(dx< -394||dx>e.viewWidth+345)return;
    const on=n.lit!=null,lit=n.active>0;
    const ready=e.night.lit>q.lastLit&&q.index===n.i;
    const charged=on||ready;
    const col=on?(q.day===17?cold:q.day===11?green:'#ffe69b'):ready?green:ochre;
    const k=on?Math.max(.35,Math.min(1,(t-n.lit)*8)):0;
    const a=lit?Math.min(1,n.active*.72)*k:0;
    const sway=Math.sin(t*2.7+n.i*7)*.021;
    c.save();c.translate(x,g);
    oval(c,40,5,129,15,'#070e1bcc');
    if(on)glow(c,0,3,259,41,col,.22+.38*a);
    const raised=on?Math.min(1,(t-n.lit)*2.65):0;
    c.save();c.translate(103,-69);
    c.rotate(raised*1.41);
    box(c,-115,-7,112,14,'#dc9c36');
    stripes(c,-114,-5,112,on?green:ochre);
    c.restore();
    // Portable generator, counterweight and telescoping light mast.
    path(c,[55,-31,67,-54,122,-54,152,-26,134,-15,75,-18],edge);
    box(c,65,-67,64,59,'#5e676a',3);
    box(c,71,-53,51,39,'#263541');
    for(let i=0;i<4;i++)line(c,86,-44+6*i,116,-44+6*i,'#0c1820',3);
    rect(c,74,-50,5,27,col);
    for(let i=0;i<2;i++){
      const x=74+i*51;
      oval(c,x,-11,15,15,edge);oval(c,x,-11,8,8,'#465064');stud(c,x,-11);
    }
    const pole=q.day===22?11:7;
    box(c,90,-253,pole*2,191,'#374953');
    rect(c,92,-249,3,178,'#94a9ac');
    for(let j=0;j<3;j++)box(c,85,-90-j*65,pole*2+10,10,'#7e7562');
    line(c,96,-196,35,-253,edge,9);
    line(c,96,-196,35,-253,'#485862',4);
    box(c,-18,-266,132,15,'#4e646d',3);
    c.beginPath();c.moveTo(107,-65);c.bezierCurveTo(145,-138,71,-188,103,-246);c.quadraticCurveTo(14,-297,0,-253);
    c.strokeStyle=edge;c.lineWidth=4;c.stroke();
    if(charged){c.strokeStyle=col;c.lineWidth=1.6;c.stroke();}
    c.save();c.rotate(sway);
    box(c,-50,-256,107,31,'#334655',3);
    for(let i=0;i<4;i++){
      const x=-43+i*24;
      const active=charged || n.i===q.index && i<e.night.hits;
      box(c,x,-251,21,21,active?col:'#4a5555');
      if(active){
        rect(c,x+3,-247,14,9,'#fff7dd');
        glow(c,x+11,-240,42,38,col,.52);
      }
    }
    if(on){
      const gr=c.createLinearGradient(0,-242,0,20);
      gr.addColorStop(0,col+'93');gr.addColorStop(.58,col+'35');gr.addColorStop(1,col+'00');
      path(c,[-44,-225,47,-225,225,12,-239,12],gr);
      glow(c,2,-226,188,121,col,.39+.32*a);
      if(a>.12){
        for(let i=0;i<17;i++){
          const fl=(t*(q.day===17?.37:-.28)+i*.437+19)%1;
          const vx=Math.sin(i*724+t*.91)*(48+70*fl);
          c.globalAlpha=.76*Math.sin(fl*3.141)*a;
          line(c,vx,-211+210*fl,vx+1,-207+210*fl,col,1.9);
        }
      }
    }
    c.restore();
    if(!on){
      const pin=ready?green:ochre;
      for(let j=0;j<2;j++){
        const d=13*j+6*Math.sin(t*5);
        path(c,[-21,-141+d,0,-130+d,21,-141+d,21,-132+d,0,-119+d,-21,-132+d],pin,edge,2);
      }
      glow(c,0,-120,70,44,pin,.29);
    }
    c.restore();
  }
  function undercarriage(c,m,n,t,paint){
    // Far axle, wheel treads, back edge and the open bucket. The near
    // wheel faces are drawn later. Each surface uses the road perspective.
    for(const z of [-1,1]){
      const x=48*z;
      const back=m.point(x,-16,69);
      oval(c,...back,16.9,16.9,edge);oval(c,...back,10,10,'#4e5864');
      m.stroke(c,x,-16,x,-16,67,0,edge,10);
      m.stroke(c,x,-18,x,-18,67,0,'#67737c',3);
      for(let j=0;j<16;j++){
        const a=n.angle+j*Math.PI/8,b=a+Math.PI/8;
        const x1=x+18*Math.cos(a),y1=-16+18*Math.sin(a);
        const x2=x+18*Math.cos(b),y2=-16+18*Math.sin(b);
        m.strip(c,x1,y1,x2,y2,0,16,j%2?'#464d59':'#303744',edge,.8);
      }
    }
    m.box(c,-78,-38,82,-23,0,71,'#657889','#32404c');
    m.strip(c,-58,-39,-74,-104,0,68,'#362f31');
    m.strip(c,74,-104,61,-39,0,68,'#553b32');
    const rail=(x,y,u,v,d,k,tone,w)=>{
      m.stroke(c,x,y,u,v,d,k,edge,w+4);
      m.stroke(c,x,y,u,v,d,k,tone,w);
    };
    rail(-68,-33,-92,-99,66,66,paint,6);
    rail(-90,-99,-114,-99,66,66,'#626974',8);
    rail(-114,-99,-114,-99,65,0,'#889297',8);
    m.stroke(c,-114,-102,-114,-102,65,0,'#ffecb6',1.8);
    m.box(c,-79,-111,82,-99,0,73,'#748290','#1c252e');
    path(c,[...m.point(-70,-110,6),...m.point(-70,-110,65),...m.point(73,-110,65),...m.point(73,-110,6)],'#111828',edge,1.3);
    for(let i=0;i<5;i++){
      const x=-59+26*i,y= -108-4*(i%3);
      const base=m.point(x,y,38);
      const dx=base[0],dy=base[1];
      path(c,[dx-10,dy+5,dx,dy-9,dx+18,dy-6,dx+27,dy+5],i%2?'#53535c':'#424e53',edge,2);
      line(c,dx,dy-8,dx+13,dy-6,'#858983',1.7);
      if(n.bang!=null && t-n.bang<.4){
        const f=(t-n.bang)*2.5;
        const u=dx-28*f,v=dy-14*(1+i%3)*Math.sin(f*Math.PI);
        oval(c,u,v,6,5,edge);oval(c,u,v-1,4,3,'#81634f');
      }
    }
    for(const x of [-76,76])rail(x,-109,x,-109,6,66,'#8e9490',3);
    m.strip(c,80,-82,100,-18,1,69,'#888884',edge,2.4);
    for(let j=0;j<4;j++)m.stroke(c,80,-82,99,-18,6+j*15,6+j*15,'#414145',3);
  }
  function cart(c,e,q,n){
    const dx=n.x-e.cameraX,age=e.time-(n.end??e.time);
    if(dx< -205||dx>e.viewWidth+166||age>3)return;
    const t=e.time,roll=n.speed>0,spent=n.end!=null;
    const paint=q.day===9?'#d18a34':q.day===23?'#b84235':'#339b9a';
    c.save();c.translate(n.x,e.groundY+1);
    c.globalAlpha*=Math.min(1,Math.max(0,3-age));
    oval(c,6,0,135,13,'#030913ae');
    c.save();
    const m=global.VanFrame.forProp(e,n.x,1,0,1);
    const bang=n.bang==null?1:Math.min(1,(t-n.bang)*5.7);
    if(spent){
      c.translate(48,-16);c.rotate(Math.min(.26,age*1.78)+.13*Math.sin(age*21)*Math.exp(-age*5));c.translate(-48,16);
    }else if(roll){
      c.translate(0,Math.sin(n.angle*.7)*1.6-6*Math.sin(Math.PI*bang));
      c.rotate(-.08*Math.sin(Math.PI*bang));
    }
    undercarriage(c,m,n,t,paint);
    for(const i of [-1,1]){
      const x=i*48;
      c.save();c.translate(x,-16);c.rotate(n.angle);
      oval(c,0,0,18,18,edge);oval(c,0,0,12,12,'#586b73');
      line(c,0,-11,0,11,edge,3);line(c,-11,0,11,0,edge,3);
      stud(c,0,0);c.restore();
    }
    path(c,[-69,-26,-94,-94,-118,-94,-118,-104,-86,-104,-59,-31],paint,edge,3);
    box(c,-122,-105,30,11,'#303744',2);
    rect(c,-120,-104,26,2,'#aaa688');
    box(c,-78,-38,160,14,'#4c5c6e',3);
    path(c,[-74,-104,74,-104,61,-39,-58,-39],paint,edge,4);
    path(c,[-73,-103,-47,-102,-38,-41,-57,-41],'#0e233e70');
    box(c,-79,-111,161,13,'#556576');
    rect(c,-76,-108,151,3,'#bfc4b7');
    for(let j=0;j<36;j++){
      const x=-55+(j*61.18)%105,y=-97+(j*71.85)%48;
      line(c,x,y,x+Math.sin(j)*4,y+1,j%3?'#1a263987':'#ffce9884',.8+j%2*.5);
    }
    line(c,-72,-95,-61,-50,'#f8deb18a',2);
    line(c,71,-94,60,-46,'#17263ca1',4);
    stripes(c,-59,-57,120,ochre);
    for(let i=-1;i<2;i++){
      const x=-31+i*30;
      path(c,[x,-91,x+10,-91,x+28,-76,x+12,-63,x+1,-63,x+15,-76],edge);
    }
    for(const i of [-1,1])stud(c,57*i,-89);
    path(c,[55,-46,79,-86,99,-18,67,-29],edge);
    path(c,[63,-46,78,-75,92,-25,67,-33],'#788892');
    line(c,78,-71,91,-27,'#d7e5df',2);
    glow(c,64,-45,60,46,ochre,roll?.53:spent?0:.19);
    if(!roll&&!spent && n.braced==null){
      const x=-135+6*Math.sin(t*5);
      path(c,[x-4,-105,x+11,-93,x-4,-82,x-12,-82,x+2,-93,x-12,-105],green,edge,2);
      glow(c,x,-92,54,38,green,.31);
    }
    if(roll||age>0&&age<.45){
      for(let k=0;k<8;k++){
        const u=(t*4+k*.371)%1;
        const x=79-128*u,y=-6-23*Math.sin(Math.PI*u)*(k%3+.45)*.34;
        line(c,x,y,x-9,y+2,ochre,1.7);
      }
    }
    c.restore();c.restore();
  }
  function draw(c,e){
    const q=e.journey.push;
    for(const h of q.hatches)if(h.x>=e.cameraX-151&&h.x<e.cameraX+e.viewWidth+150)
      global.DefensePass.hatch(c,h,h,e.groundY,e.time);
    if(q.dark)for(const n of q.nodes)lamp(c,e,q,n);
    else for(const n of q.carts)cart(c,e,q,n);
  }
  global.BreakthroughPass={draw};
})(window);