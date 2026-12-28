// Concrete quarantine wall. Each door reveals a deeper road. The lookout
// follows nearby gunfire until the camera loses power in a blast.
(function(global){
  'use strict';
  const D=global.District;
  const {path,oval,line,mod,clamp,glow,shaft}=D;
  const {sin,cos,PI}=Math;
  const ink='#101725',steel='#454654',warm='#ffb860',danger='#ff473f';
  const {stamp}=global.PortArt;
  const ease=a=>a*a*(3-2*a);
  function pin(c,x,y){
    oval(c,x,y,3.8,3.8,ink);oval(c,x-.52,y-.7,2.4,2.28,'#5b6472');
    oval(c,x-1,y-2,1.51,.74,'#b29a80');
  }
  function warning(c,x,y,scale,opacity){
    c.save();c.translate(x,y);c.scale(scale,scale);c.globalAlpha*=opacity;
    path(c,[0,-35,39,32,-39,32],'#d3933b',ink,4.7);
    path(c,[0,-28,31,27,-31,27],null,'#62432f',1.9);
    c.translate(0,7);
    oval(c,0,0,3.4,3.4,ink);
    for(let i=0;i<3;i++){
      c.rotate(PI*2/3);
      c.beginPath();c.arc(0,0,17,-2.14,-1.03);c.arc(0,0,6,-1.03,-2.14,true);
      c.closePath();c.fillStyle=ink;c.fill();
    }
    c.restore();
  }

  let panels;
  function doorPanels(){
    if(panels)return panels;
    panels=[];
    for(const dir of [-1,1]){
      const q=D.layer(179,274),rand=D.seed(1029+dir);
      const gradient=q.createLinearGradient(0,0,176,276);
      gradient.addColorStop(0,'#383943');gradient.addColorStop(.31,'#454a52');gradient.addColorStop(.76,'#2c303c');
      gradient.addColorStop(1,'#202432');
      q.fillStyle=gradient;q.fillRect(0,0,179,274);
      for(let i=0;i<3;i++){
        const y=25+i*79;
        path(q,[9,y,156,y,156,y+73,9,y+73],'#141929',ink,1.6);
        path(q,[10,y+6,150,y+6,150,y+68,10,y+68],'#333744','#65616a',1.4);
        for(let a=0;a<3;a++){
          line(q,14+a*30,y+63,59+a*30,y+11,'#181e2a',7);
          line(q,17+a*30,y+64,62+a*30,y+12,'#66616a',2);
        }
        pin(q,16,y+11);pin(q,145,y+63);
      }
      q.fillStyle='#594435';q.fillRect(0,239,163,16);
      for(let x=0;x<159;x+=25)path(q,[x,239,x+11,239,x+20,255,x+9,255],'#d28c36');
      q.fillStyle=ink;q.fillRect(157,0,22,274);
      q.fillStyle='#5e5654';q.fillRect(160,0,10,274);q.fillRect(173,0,3,274);
      q.fillStyle='#181a26';q.fillRect(0,107,162,71);
      q.fillStyle='#454855';q.fillRect(2,109,155,66);
      q.strokeStyle='#282837';q.strokeRect(4,112,150,60);
      warning(q,92,139,.77,.94);
      for(let j=0;j<5;j++)pin(q,165,33+49*j);
      for(let i=0;i<1090;i++){
        const x=rand()*179,y=rand()*274;
        line(q,x,y,x+1-rand()*3,y+rand()**3*13,rand()<.52?'#0c18262c':'#d197622b',rand()*2);
      }
      panels.push(q.canvas);
    }
    return panels;
  }

  let jeepBody;
  function jeep(){
    if(jeepBody)return jeepBody;
    const c=D.layer(228,105);
    const green='#3d4c47';
    path(c,[7,75,9,47,19,33,74,30,91,9,143,9,165,33,210,39,224,69,219,83,9,83],green,ink,3.65);
    path(c,[7,47,7,10,76,7,78,47],'#465149',ink,3.4);
    for(let i=0;i<4;i++)line(c,14+i*18,14,14+i*18,43,'#273332',2.4);
    path(c,[84,42,96,15,113,15,113,42],ink,ink,2.8);
    path(c,[120,15,139,15,158,36,154,42,120,42],'#71919f',ink,2.8);
    line(c,127,18,139,34,'#c7c28c',2);
    line(c,124,18,134,30,'#c7c28c',.8);
    line(c,159,38,206,43,'#8e7958',2.8);
    line(c,114,42,114,77,ink,1.6);line(c,153,41,153,77,ink,1.8);
    line(c,121,49,131,49,'#9b8d73',2.5);
    c.fillStyle='#1b2832';c.fillRect(6,72,217,14);
    c.fillStyle='#df8e3d';c.fillRect(216,54,6,9);
    c.fillStyle='#b13930';c.fillRect(8,51,5,8);
    line(c,6,67,211,67,'#354136',5);
    for(const x of [36,76,188]){
      oval(c,x,82,21,21,ink);
      oval(c,x,82,12.4,12.4,'#485249');oval(c,x,82,7,7,'#222c35');
      path(c,[x-25,75,x-15,58,x+13,58,x+25,74],null,ink,6);
      line(c,x-15,56,x+13,56,'#635a4f',2.1);
    }
    jeepBody=c.canvas;
    return jeepBody;
  }
  function patrol(c,x,t,dir){
    c.save();c.translate(x,414);c.scale(dir*.79,.79+cos(t*27)*.008);
    oval(c,0,6,136,9,'#06131e8e');
    c.drawImage(jeep(),-114,-103);
    for(const u of [-78,-38,74])line(c,u-7*cos(t*9),-21-7*sin(t*9),u+7*cos(t*9),-21+7*sin(t*9),'#757660',2.5);
    glow(c,105,-46,72,61,warm,.59);
    shaft(c,107,-46,356,6,72,'#ebc782',.78);
    glow(c,-104,-47,43,33,danger,.6);
    glow(c,0,-94,83,78,danger,.44+.29*cos(t*8));
    oval(c,1,-96,6,4,'#fe6c43');
    c.restore();
  }

  function passage(c,d,p,t){
    const j=mod(p.j,4);
    const gateCentre=683;
    const pan=(d.w*.5-gateCentre-p.x)*.063;
    const emergency=d.m?.type==='boss'&&d.e.bossSpawned;
    const pulse=clamp(1-(d.t-d.run.alarm)*.54);
    const period=mod(t+j*2.7,14);
    let unlocked=ease(clamp(Math.min((period-.84)/1.44,(11.5-period)/1.77)));
    if(d.reduced)unlocked=j%3?1:.27;
    if(emergency){
      d.run.lockAt??=d.t;
      unlocked*=1-ease(clamp((d.t-d.run.lockAt)*1.24));
    }
    c.save();
    c.beginPath();c.moveTo(522,263);c.lineTo(545,233);c.lineTo(820,233);
    c.lineTo(846,263);c.lineTo(846,497);c.lineTo(521,497);c.closePath();c.clip();
    if(unlocked>.005){
      const carTime=mod(t+j*3,8.2);
      // The vanishing point shifts gently with the viewpoint outside the wall.
      for(let i=0;i<5;i++){
        const y=429+68*(i/4)**1.37;
        line(c,523,y,847,y,'#111a2b75',.85+i*.44);
      }
      for(let i=-1;i<=1;i+=2){
        line(c,682+i*114,499,682+pan+i*41,416,'#a087644a',2.5);
        for(let k=0;k<4;k++){
          const a=k*.25;
          line(c,682+i*129+(pan-i*87)*a,499-80*a,682+i*129+(pan-i*87)*(a+.105),499-80*(a+.105),'#d0a97766',2.3);
        }
      }
      if(!d.reduced&&carTime<4.2){
        const dir=j%2?1:-1;
        patrol(c,682+(carTime*142-298)*dir+pan,t,dir);
      }
      const beam=cos(t*1.35);
      shaft(c,594,273,689+beam*118,472,82,danger,.63);
      shaft(c,820,284,704+beam*114,477,85,warm,.61);
      D.haze(c,661+sin(t*.72)*54,428,451,137,.29);
      glow(c,601,459,112,36,'#ff4245',.26);
      glow(c,768,480,119,23,'#fdb054',.24);
    }
    if(unlocked<.999){
      const k=unlocked*166;
      const plates=doorPanels();
      for(const dir of [-1,1]){
        c.save();c.translate(gateCentre+dir*k,224);c.scale(-dir,1);
        c.drawImage(plates[dir===1?1:0],-179,0);
        const a=.46+.23*sin(t*8);
        oval(c,-13,149,2.3,4.9,danger);
        glow(c,-13,149,43,55,danger,a);
        c.restore();
      }
    }
    c.restore();
    // Occlusion from the front concrete reveal stays over the moving door.
    for(let i=-1;i<=1;i+=2){
      const x=gateCentre+161*i;
      path(c,[x,260,x-i*(11+i*pan*.21),270,x-i*(11+i*pan*.21),487,x,499],'#141a29a8');
    }
    line(c,542,237,822,237,'#0c152199',7);
    const flashing=pulse>0||emergency||unlocked<.999&&unlocked>.05;
    const color=flashing?danger:'#ffb45c';
    const a=flashing?.45+.38*sin(t*8):.42;
    c.fillStyle=ink;c.fillRect(667,180,31,13);
    oval(c,683,178,10,10,ink);oval(c,683,178,8,7.6,flashing?'#c23926':'#a2642b');
    oval(c,683,175,5,4,'#ffbf6a');glow(c,683,177,116,111,color,a);
    if(flashing&&!d.reduced)shaft(c,683,178,683+181*sin(t*4.4),368,85,danger,.62);
    stamp(c,571,212,16,('0'+(mod(p.j*13,58)+12)).slice(-2),'#232b33c9');
  }

  function scanner(c,d,p,x,dir){
    if(p.x+x< -244||p.x+x>d.w+244)return;
    const t=d.t,world=p.wx+x*d.s;
    if(p.off==null&&t-d.run.blast<.22&&Math.abs(world-d.run.blastX)<236)p.off=d.run.blast;
    const dt=t-(p.off??-71);
    const active=p.off==null;
    const track=!d.reduced&&(t-d.run.shot<1.6||t-d.run.alarm<2.2);
    const sweep=sin(t*.85+p.j);
    const target=track?clamp(.5+(d.e.player.x-world)*dir/481)*2-1:sweep;
    const step=p.lastAim==null?1:1-Math.exp(-7*Math.max(0,d.t-p.lastAim));
    p.aim=(p.aim??target)*(1-step)+step*target;
    p.lastAim=d.t;
    const tilt=active?-.61*p.aim:1.04+sin(dt*8)*.46*Math.exp(-dt*2);
    c.save();c.translate(x,259);c.scale(dir,1);
    path(c,[-12,-14,9,-14,9,36,-12,43],'#171826a1');
    c.fillStyle=ink;c.fillRect(-10,-19,18,59);
    c.fillStyle=steel;c.fillRect(-8,-16,11,54);
    pin(c,-3,-9);pin(c,-3,32);
    line(c,0,9,36,9,ink,8);line(c,0,7,35,7,'#666473',3.3);
    line(c,3,28,27,9,ink,3.8);
    c.translate(37,10);
    c.rotate(tilt);
    c.fillStyle=ink;c.fillRect(-5,-6,10,26);
    path(c,[-19,15,-9,6,10,6,19,15,18,37,-19,37],steel,ink,3);
    line(c,-14,16,-14,35,'#9b8970',2.2);
    line(c,-6,12,8,12,ink,1.8);
    line(c,-7,16,8,16,ink,1.7);
    oval(c,1,37,19,8,ink);
    oval(c,0,37,15,5,active?'#e4b976':'#313346');
    if(active){
      const col=track?'#ffc66d':'#bbdcff';
      shaft(c,0,37,0,287,125,col,track?.81:.59);
      glow(c,0,39,83,76,col,.78);
      oval(c,0,38,12,2.9,'#fffada');
    }
    c.restore();
    if(active){
      const u=x+dir*37+dir*213*Math.tan(-tilt);
      glow(c,u,484,153,30,track?warm:'#a9daff',.46);
    }else if(dt<.78){
      for(let i=0;i<12;i++){
        const u=(dt-i*.011)*1.48;
        if(u<0||u>1)continue;
        const a=x+dir*(14+u*50*sin(i*8)),b=278+170*u*u;
        line(c,a,b,a+1,b+9,i%2?'#ff9b48':'#ffe6b1',1.67);
      }
    }
  }

  function compound(c,d,p){
    if(p.x>d.w+63||p.x+d.span< -121)return;
    const t=d.t;
    if(p.x+496<d.w&&p.x+884>0)passage(c,d,p,t);
    const left=mod(p.j,2)===0;
    const x=left?213:1022;
    if(p.x+x> -116&&p.x+x<d.w+116){
      c.save();c.translate(x,361);c.rotate(-.07+mod(p.j,3)*.06);
      if(mod(p.j,3)===0){
        c.fillStyle='#1a202e99';c.fillRect(-43,-30,96,78);
        c.fillStyle='#514439';c.fillRect(-45,-35,94,77);
        warning(c,0,0,.94,.87);
        pin(c,40,-30);pin(c,-40,36);
      }else{
        stamp(c,-1,-1,53,'Z-'+(mod(p.j*4,9)+1),'#161c2b9c');
        line(c,-67,-38,55,-38,'#1c263095',3);
        line(c,-63,31,62,31,'#1c263095',4);
        for(let j=0;j<12;j++){
          const a=cos(j*32)*63;
          line(c,a,32,a-1,33+sin(j*3.6)**2*23,'#18223395',1+j%2);
        }
      }
      c.restore();
    }
    scanner(c,d,p,left?1009:195,left?-1:1);
    if(!d.low){
      D.haze(c,579,464,232,121,.18);
      global.Inhabitants.ribbon(c,313,232,10,73,t*3.1,.44,'#853832','#ad6c54');
      global.Inhabitants.ribbon(c,306,227,6,54,t*3.1+.61,.48,'#99584a','#c89569');
    }
  }
  D.rooms.quarantine=(c,d)=>{
    D.tiles(c,d,compound,148);
    D.drift(c,d,487,-29,362,611,116,.15);
  };
})(window);
