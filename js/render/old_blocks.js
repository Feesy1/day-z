// The last inhabited street and the churchyard beyond it.
(function(global){
  'use strict';
  const D=global.District,I=global.Inhabitants;
  const {path,oval,line,clamp,glow,mod,fire}=D;
  const {sin,cos}=Math;
  const ink='#161625';
  const signs=[
    ['ПРОДУКТЫ','GROCERY','#b5a28a','#76472d'],
    ['БУЛОЧНАЯ','BAKERY','#725246','#ecd8ad'],
    ['РЕМОНТ','REPAIRS','#426078','#b6c1bd'],
    ['ЗАКУСОЧНАЯ','DINER','#7a3737','#dfc19d'],
    ['МАСТЕРСКАЯ','WORKSHOP','#4c4543','#caa476'],
    ['АПТЕКА','PHARMACY','#b5ac99','#39485b'],
    ['КЛИНИКА','CLINIC','#34474c','#97b4ab'],
    ['ПОЧТА','POST','#3f465b','#cfb793'],
    ['ОПТИКА','OPTICS','#3f5562','#e1cfa5']
  ];
  const boards=new Map();
  function fascia(c,n,x,y,w,lang){
    const key=2*n+lang;
    let art=boards.get(key);
    if(!art){
      const ctx=D.layer(w*2,64);
      const q=signs[n],r=D.seed(n*13+311);
      ctx.scale(2,2);
      ctx.fillStyle=q[2];ctx.fillRect(0,0,w,32);
      const g=ctx.createLinearGradient(0,0,9,32);
      g.addColorStop(0,'#1d112366');g.addColorStop(.31,'#fee6c425');
      g.addColorStop(1,'#302c443c');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,32);
      ctx.lineWidth=1.5;ctx.strokeStyle='#30222b86';ctx.strokeRect(1,1,w-2,30);
      ctx.font='900 24px "Arial Black",Arial,sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.strokeStyle='#151321';ctx.fillStyle=q[3];
      ctx.lineWidth=2.8;
      ctx.strokeText(q[lang],w*.5,18,w-19);
      ctx.fillText(q[lang],w*.5,18,w-19);
      for(let j=0;j<122;j++){
        const a=r()*w,b=r()*31;
        line(ctx,a,b,a+r()*5,b+r()*3,r()<.5?'#261b222e':'#ffe6c427',r()*1.7+.3);
      }
      for(let j=0;j<7;j++){
        const a=r()*w,b=r()*4+2;
        path(ctx,[a,0,a+b,0,a+b*.76,b*.7,a+b*.4,b*.5,a,b*.87],'#1f192457');
      }
      for(const u of [4,w-4]){
        for(const v of [4,27]){
          oval(ctx,u,v,1.43,1.43,'#16121a');
          oval(ctx,u-.3,v-.5,.82,.82,'#a39175');
        }
      }
      art=ctx.canvas;boards.set(key,art);
    }
    c.drawImage(art,x,y,w,32);
  }

  function windowLight(c,d,p,x,y,side){
    const dist=Math.abs(p.wx+x*d.s-d.run.shotX);
    if((d.t-d.run.shot<.13&&dist<420)||
       (d.t-d.run.blast<.22&&Math.abs(p.wx+x*d.s-d.run.blastX)<610)){
      if(!(d.t-p.hide<4.2))p.hide=d.t;
    }
    const age=d.t-(p.hide??-10);
    const duck=clamp(age*5.2)*clamp((2.29-age)*1.5);
    const angle=cos(d.t*1.52+p.i)*.075;
    const glowCol=side?'#a1cde7':'#ffc16e';
    const a=1-.6*duck;
    c.save();c.translate(x,y);
    glow(c,0,0,138,150,glowCol,.22*a);
    c.beginPath();c.rect(-13,0,26,58);c.clip();
    c.fillStyle=side?'#4c6780':'#986442';c.fillRect(-13,0,26,58);
    glow(c,1,39,66,100,glowCol,.92*a);
    c.fillStyle='#160f20';c.globalAlpha=.6*duck;c.fillRect(-13,0,26,58);
    c.globalAlpha=1;
    I.silhouette(c,-.7+2*sin(.97*d.t),77+38*duck,1.17,
      (d.e.player.x-p.wx)>x*d.s?1:-1,null,'#1a1b29',angle+.23*duck,.58+.31*sin(d.t*2.7));
    path(c,[-13,0,-13,58,-11,58,-10,38,-8,26,-4,8,-2,0],'#242338c4');
    path(c,[13,0,13,58,11,45,11,20,7,0],'#1c2633ce');
    line(c,-13,25,13,25,ink,2.4);
    line(c,-13,26.5,13,26.5,'#ad977a',.65);
    c.restore();
  }

  function plank(c,x,y,width,tilt){
    c.save();c.translate(x,y);c.rotate(tilt);
    c.fillStyle='#140d199b';c.fillRect(-width*.5,0,width,12);
    const w=width*.5;
    path(c,[-w,-5,w+2,-6,w,2,w+2,5,-w,5,-w-2,1],'#695045',ink,1.8);
    line(c,-w,-4,w,-5,'#a58164',1.8);
    line(c,-w+7,2,w-1,3,'#49302f',.7);
    line(c,-w*.7,-2,-w*.3,-1,'#af8f66',.8);
    for(const a of [-w+8,w-9]){
      oval(c,a,-.3,1.8,1.8,'#251824');oval(c,a-.3,-1,.86,.75,'#b3a995');
    }
    c.restore();
  }

  function cross(c,d,p){
    const t=d.t,age=t-(p.broken??-10);
    const flicker=mod(t+p.j*2.79,4.7);
    const intensity=(p.broken!=null?.12:1)*(flicker<.073||flicker>.17&&flicker<.23?.26:.85);
    c.save();c.translate(720,263);
    line(c,0,-25,-57,-25,ink,5);
    line(c,0,-25,-57,-25,'#635458',1.5);
    line(c,-3,-5,-26,-25,ink,3);
    line(c,-3,-32,-3,3,ink,5);
    c.beginPath();c.moveTo(-44,-24);c.quadraticCurveTo(-52,-1,-64,3);
    c.strokeStyle=ink;c.lineWidth=2;c.stroke();
    c.translate(-53,-24);
    const swing=d.reduced?0:Math.min(1,Math.exp(-age*2.3))*.22*sin(age*12);
    c.rotate(.035*sin(t*2.17+p.i)+swing);
    for(const u of [-5,5])line(c,u,0,u,12,ink,2);
    c.translate(0,30);
    const v=[-9,-22,9,-22,9,-9,21,-9,21,9,9,9,9,22,-9,22,-9,9,-21,9,-21,-9,-9,-9];
    c.translate(5,2);path(c,v,'#3b454c',ink,3);c.translate(-5,-2);
    path(c,v,'#193635',ink,3);
    c.scale(.81,.81);
    path(c,v,0,'#3b745f',4);
    glow(c,0,0,142,154,'#35ffc4',.51*intensity);
    c.globalAlpha=intensity;
    path(c,v,0,'#97ffbd',2.35);
    line(c,-11,7,-19,7,'#233c41',3);
    c.restore();
  }

  function sparks(c,x,y,t){
    if(t<0||t>1.3)return;
    for(let i=0;i<11;i++){
      const s=t-i*.024;
      if(s<=0||s>.8)continue;
      const a=sin(i*57)*60,b=cos(i*13)*45;
      line(c,x+s*a,y+s*(b+127*s),x+(s+.027)*a,y+(s+.027)*(b+127*(s+.027)),i%2?'#ee8c5a':'#ffe88b',1.5);
    }
  }

  function block(c,d,p){
    if(p.x>d.w+45||p.x+d.span< -15)return;
    const j=mod(p.j,20);
    const n=j%5,m=5+mod(j+1,4);
    const language=global.I18n.getLang()==='en'?1:0;
    const t=d.t;
    if(p.broken==null && d.t-d.run.blast<.4&&Math.abs(p.wx+883*d.s-d.run.blastX)<425){
      p.broken=d.run.blast;
    }
    fascia(c,n,191,300,218,language);
    fascia(c,m,708,307,187,language);
    if(!(n%2))windowLight(c,d,p,n===2?609:542,220,n===4);
    else windowLight(c,d,p,j%4===1?741:824,222,j%3===0);
    if(m===5||m===6)cross(c,d,p);
    if(j%3!==0){
      const x=j%2?744:260;
      plank(c,x,386,j%2?80:121,-.35);
      plank(c,x,397,j%2?86:135,.43);
    }
    if(j%3===0||n===4){
      plank(c,479,389,86,.23);
      plank(c,483,417,82,-.28);
      plank(c,481,405,78,-.056);
    }
    if(j%2){
      line(c,132,165,208,182,'#201e2a',2);
      I.ribbon(c,169,174,11,38,2+t*3.1,.44,'#81342d','#a55747');
      I.ribbon(c,189,178,7,58,1+t*3.1,.51,'#aa8c70','#c7aa83');
    }
    const out=p.broken!=null;
    const k=out?.09:.63+.32*sin(4*t+p.i);
    glow(c,1045,317,76,80,'#ff4322',k*.8);
    oval(c,1045,317,4.9,5.3,out?'#472327':'#ffb056');
    if(out && !d.reduced)sparks(c,1045,319,d.t-p.broken);
    if(p.x+953<d.w&&p.x+1190>0){
      // In the illustration the hood is already open and burning.
      fire(c,1097,421,n===3?.9:.62,t+j,d.low);
      glow(c,1094,487,126,17,'#ff7b32',.39+.08*sin(t*17));
    }
  }
  D.rooms.suburbs=(c,d)=>{
    D.tiles(c,d,block);
    D.drift(c,d,466,26,389,630,74,.106);
  };

  const perches=[
    [[350,324,.94],[275,360,1.07],[447,348,.86]],
    [[1079,307,1.1],[888,253,.79],[982,357,.91],[821,368,1.08]],
    [[245,104,.84],[332,193,.88],[207,107,.79]]
  ];
  function yard(c,d,p){
    const j=mod(p.j,6),t=d.t;
    const group=perches[mod(j,3)];
    if(p.x+d.span>0&&p.x<d.w){
      if(j%3!==1){
        const power=.75+.21*sin(5*t+j);
        for(let i=-1;i<=1;i+=2){
          const x=471+i*6;
          path(c,[x-2,150,x,145,x+2,150,x+2,160,x-2,160],'#ffc376');
          glow(c,x,156,25,38,'#ffb365',power*.47);
        }
      }
      // A slow procession descends the path through the opening. The
      // fence piers hide the silhouettes at either end of their walk.
      if(j!==4){
        c.save();c.beginPath();c.rect(568,220,140,183);c.clip();
        for(let i=0;i<4;i++){
          const phase=t+i*3.6+j*4.6;
          const local=mod(phase,19)/19;
          const x=555+167*(j%2?local:1-local);
          const far=i%2;
          c.globalAlpha=clamp((x-564)*.06)*clamp((710-x)*.06)*(far?.39:.49);
          I.silhouette(c,x,(far?347:367)+sin(phase*3)*.65,far?.61:.79,j%2?1:-1,
            phase*3.45,'#162439',.16+.1*sin(phase),.66);
        }
        c.restore();
        D.haze(c,636,357,254,69,.19);
      }
      if(!(j%2)){
        line(c,294,194,336,185,'#1c1e2b',1.3);
        I.ribbon(c,308,194,8,66,t*3.65+p.j,.32,'#702e41','#9b4842');
        I.ribbon(c,325,191,6,40,t*3.65+p.j-.85,.35,'#9b7955','#ae986f');
      }
      if(j===0||j===3){
        const key=mod(t+j,12.7);
        if(key<.95&&!d.reduced){
          const v=Math.exp(-key*5)*(.5+sin(key*11)*.4);
          glow(c,602,126,808,520,'#afd9ff',v*.76);
          path(c,[765,12,726,66,743,64,692,127,721,73,715,78],0,'#dbedff36',1.4);
        }
      }
    }
    I.flock(c,d,p,group,group[0][0],j%2?1:-1);
  }

  function leaves(c,d){
    if(d.reduced)return;
    const period=986,t=d.t;
    for(let i=0;i<(d.low?7:13);i++){
      const phase=t*(1.3+i%3*.38)+i*2.7;
      const age=mod(t*.14+i*.318,1);
      const x0=mod(97*i+age*(326+58*(i%3))-d.cam*.92+cos(phase)*28,period);
      const y=178+303*age+sin(phase*1.1)*12;
      for(let x=x0;x<d.w+8;x+=period){
        const u=clamp(Math.min(age,1-age)*9);
        c.save();c.translate(x,y);c.rotate(phase);
        c.scale(u,u*(.65+.35*sin(phase*1.56)));
        path(c,[-5,0,-1,-2,4,0,1,2,-2,2],i%3?'#744b31ad':'#cd8958b9');
        line(c,-5,0,5,0,'#deb88d7e',.7);
        c.restore();
      }
    }
  }
  D.rooms.downtown=(c,d)=>{
    D.tiles(c,d,yard,725);
    D.drift(c,d,412,29,381,698,155,.31,.825);
    if(!d.low)D.drift(c,d,473,63,308,550,98,.24,.962);
    leaves(c,d);
  };
})(window);
