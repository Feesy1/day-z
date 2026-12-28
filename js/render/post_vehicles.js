// Upper traffic lane. Use the same van and cruiser artwork as the rest of
// the city. Tyres stay on the projected surface as the bodies settle.
(function(global){
  'use strict';
  const clamp=k=>Math.min(1,Math.max(0,k));
  const sin=Math.sin,tau=Math.PI*2;
  const ink='#10101d';

  function pin(c,x,y,r,col){
    c.fillStyle=col;
    c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function place(c,e,x,z,w){
    const sc=1080/(1080-z),cx=e.cameraX+e.viewWidth*.5;
    c.translate(cx+(x-cx)*sc,e.groundY+.345*z*sc);
    c.scale(sc,sc);
    c.drawImage(global.GameRenderer._getSoftShadowSprite(),-w*.62,-24,w*1.25,44);
    c.drawImage(global.GameRenderer._getSoftShadowSprite(),-w*.46,-22,w*.91,30);
  }
  function chips(c,points){
    for(const [x,y,r] of points){
      pin(c,x,y+1.3,r+1.5,'#bdb291');
      pin(c,x,y,r+1,ink);
      pin(c,x-.9,y-1,r*.48,'#794528');
    }
  }
  function fire(c,x,y,t){
    const fx=global.CombatSignals;
    c.save();c.translate(x,y);
    // Smouldering paint, separate rising soot plumes and forked tongues.
    const low=global.VfxSystem.reduced;
    for(let i=0;i<8;i++){
      const u=(t*.46+i*.618)%1, r=28+38*u;
      const dx=16*i%37-15+83*u*u+14*sin(i*3+t*4);
      fx.glow(c,dx,-12-205*u,r*2,r*2.35,i%2?'#191321':'#282033',.88*(1-u));
    }
    const a=low?.73:1;
    fx.glow(c,0,-13,310,219,'#ff6d17',a*(.53+.07*sin(8*t)));
    for(let i=0;i<10;i++){
      const p=(t*1.45+i*.424)%1;
      const dx=i*8-34,h=24+(i%3)*16+(1-Math.abs(i-6)/6)*(31+23*sin(19*i+8*t));
      const len=h*(.84+.16*sin(p*tau));
      const w=8+6*sin(3*i+4*t);
      const bend=4+sin(i+5.4*t)*10;
      c.save();c.translate(dx,1);
      for(let j=0;j<3;j++){
        const s=[1,.77,.48][j], k=w*s, v=len*s;
        c.fillStyle=['#b8370bd1','#ff8313ec','#ffe777'][j];
        c.beginPath();c.moveTo(-k,0);
        c.bezierCurveTo(-k*1.1,-v*.42,3+bend,-v*.65,bend,-v);
        c.quadraticCurveTo(bend+7,-v*.69,bend+6,-v*.31);
        c.lineTo(k+5,-v*.6);
        c.quadraticCurveTo(k+9,-v*.27,k*.77,0);
        c.closePath();c.fill();
      }
      c.restore();
    }
    c.globalCompositeOperation='lighter';
    fx.glow(c,6,-13,137,82,'#ffa629',a*.8);
    for(let j=0;j<(low?6:15);j++){
      const u=(t*.86+j*.732)%1, dx=(j*31.4)%66-33+42*u+10*sin(t*9+j);
      c.globalAlpha=1-u;
      fx.streak(c,dx,-34-99*u,dx+3,-39-107*u,1.3,'#ffcb64');
    }
    c.restore();
  }

  function door(c,body,b,t){
    const delay=b.blast==null ? -1 : t-b.blast;
    const age=delay-.27;
    if(age<=0){
      if(!b.lure)return;
      // The driver turns towards the alarm behind the cracked glass.
      const k=clamp((t-b.alarmAt)*2), px=30+5*sin(6*t);
      c.save();c.translate(px,-128-7*k);c.rotate(-.16*sin(t*8));
      c.fillStyle='#192532';
      c.beginPath();c.ellipse(0,0,15,19,-.22,0,tau);c.fill();
      c.fillRect(-15,-12,33,4);
      c.fillStyle='#061522';c.fillRect(-12,-9,34,2);
      pin(c,10,-3,2.4,'#a24e24');
      pin(c,10,-4,1.3,'#ffb749');
      c.restore();return;
    }
    const progress=clamp(age/.23);
    const open=1-Math.pow(1-progress,3);
    const angle=open*1.03+.16*sin(age*23)*Math.exp(-3.2*age);
    c.save();
    c.fillStyle='#141926';
    c.beginPath();c.moveTo(4,-164);c.lineTo(39,-164);c.lineTo(70,-114);
    c.lineTo(67,-44);c.lineTo(2,-46);c.closePath();c.fill();
    c.fillStyle='#323544';c.fillRect(6,-79,57,17);c.fillStyle='#41333a';c.fillRect(9,-101,7,30);
    c.strokeStyle='#5e6970';c.lineWidth=2;c.strokeRect(5,-113,61,64);
    // Rotate about the front hinge. Foreshortening leaves a dark doorway.
    c.translate(69,-49);
    c.transform(Math.cos(angle),-.31*sin(angle),.05*open,1+.08*open,0,0);
    c.translate(-69,49);
    c.beginPath();c.moveTo(2,-166);c.lineTo(44,-165);c.lineTo(72,-115);c.lineTo(69,-45);
    c.lineTo(1,-44);c.closePath();c.strokeStyle=ink;c.lineWidth=5;c.stroke();c.clip();
    c.drawImage(body,-214,-209,428,210);
    c.fillStyle='#20253b48';c.fillRect(0,-168,71,125);
    c.fillStyle='#c9a158';c.strokeStyle=ink;c.lineWidth=2;
    c.beginPath();c.moveTo(20,-97);c.lineTo(53,-96);c.lineTo(49,-76);
    c.lineTo(35,-67);c.lineTo(20,-77);c.closePath();c.fill();c.stroke();
    c.fillStyle='#213148';c.fillRect(22,-90,26,6);
    c.restore();
  }

  function bonnet(c,e,b,t){
    const dt=t-b.blast;
    const lift=clamp(dt/.15);
    const angle=-lift*(.82+.63*Math.exp(-dt*3.4)*sin(19*dt));
    // The crumple zone and hinge remain attached when the car rocks.
    c.save();
    c.fillStyle='#211c28';c.strokeStyle=ink;c.lineWidth=3;
    c.beginPath();c.moveTo(68,-121);c.lineTo(183,-108);c.lineTo(195,-93);
    c.lineTo(172,-96);c.lineTo(131,-102);c.lineTo(104,-97);
    c.lineTo(73,-96);c.closePath();c.fill();c.stroke();
    for(let i=0;i<5;i++){
      c.fillStyle=i%2?'#ce5a2c':'#663931';
      c.fillRect(97+13*i,-114+i*2,9,10);
    }
    c.translate(80,-115);c.rotate(angle);
    c.beginPath();c.moveTo(-2,-5);c.lineTo(49,-3);c.lineTo(73,5);
    c.lineTo(98,3);c.lineTo(128,18);c.lineTo(121,28);
    c.lineTo(82,12);c.lineTo(62,16);c.lineTo(34,7);c.lineTo(0,8);c.closePath();
    c.fillStyle='#374659';c.fill();c.stroke();
    c.strokeStyle='#e98747';c.lineWidth=2;
    c.beginPath();c.moveTo(2,7);c.lineTo(47,5);c.lineTo(68,13);c.lineTo(94,10);
    c.lineTo(122,23);c.stroke();
    c.strokeStyle='#a1b3b5';c.lineWidth=1.3;
    c.beginPath();c.moveTo(6,-3);c.lineTo(45,0);c.lineTo(62,4);c.stroke();
    c.restore();
    c.save();
    c.translate(148,-92);c.scale(.79,.76);
    fire(c,0,0,t+.21);c.restore();
    // A fan of glass reflects the last blue flash.
    if(dt<.85 && !global.VfxSystem.reduced){
      for(let i=0;i<14;i++){
        const x=48+dt*((i*107)%475-150);
        const y=-135-dt*(117+i*83%247)+dt*dt*510;
        if(y>4)continue;
        c.save();c.translate(x,y);c.rotate(i+dt*(6+i));
        c.fillStyle=i%2?'#bad9e6':'#edc698';
        c.beginPath();c.moveTo(4,-2);c.lineTo(-2,-1);c.lineTo(-4,4);
        c.closePath();c.fill();c.restore();
      }
    }
  }

  function patrol(c,e,b){
    const body=global.GameRenderer._streetCar(global.GameRenderer.images.prop_alarm_car);
    if(!body?.width)return;
    const t=e.time;
    const fx=global.CombatSignals;
    const age=t-b.spawnAt;
    const live=b.blast==null && b.openedAt==null;
    const on=b.start!=null&&live;
    const siren=b.lure?.until>t;
    const flicker=sin(t*(siren?17:on?10.3:4.7));
    const x=b.x+248;
    c.save();
    place(c,e,x,-94,430);
    c.scale(-1,1);
    // Water reflects the roof strobes and the engine fire even after the
    // barricade has folded. Keep the brightest field under the actual wheel.
    c.save();c.scale(1,-.28);c.globalAlpha=.19;
    c.drawImage(body,-214,-207,428,208);c.restore();
    if(live){
      fx.glow(c,5,21,192,42,flicker>0?'#377ef9':'#f32818',.36);
      fx.glow(c,7,18,35,64,flicker>0?'#69bfff':'#ff533a',.26);
    }
    fx.glow(c,-149,13,170,51,'#ff6825',.34);
    fire(c,-154,-119,t);
    c.save();
    const dt=t-b.blast;
    const dip=b.blast!=null && dt<1.6 ? -39*sin(dt*17)*Math.exp(-dt*4.4) :
      age>0&&age<.6?Math.sin(age*20)*Math.exp(-age*5)*4.5:0;
    c.translate(0,dip*.52);c.rotate(-dip/210);
    global.Cruiser.car(c,body,e,x,1080/1174,-.345*94*1080/1174,-1,siren);
    c.strokeStyle='#e7e2c47d';c.lineWidth=1.2;
    c.beginPath();c.moveTo(6,-139);c.lineTo(17,-159);c.lineTo(46,-170);
    c.moveTo(17,-159);c.lineTo(11,-171);c.lineTo(17,-183);c.moveTo(17,-159);c.lineTo(47,-140);c.stroke();
    chips(c,[[-70,-84,3],[-87,-77,2],[-61,-68,2],[48,-126,2],[31,-114,2],[-118,-102,3]]);
    // Worn shield on the side door.
    c.fillStyle='#283649';c.strokeStyle='#b8aa76';c.lineWidth=1.6;
    c.beginPath();c.moveTo(5,-96);c.lineTo(41,-96);c.lineTo(38,-74);c.lineTo(23,-64);c.lineTo(8,-74);c.closePath();
    c.fill();c.stroke();
    c.beginPath();
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5-Math.PI/2, r=j%2?4:11;
      c.lineTo(23+r*Math.cos(a),-82+r*sin(a));
    }
    c.closePath();c.fillStyle='#d3b565';c.fill();
    door(c,body,b,t);
    if(b.blast!=null)bonnet(c,e,b,t);
    else if(b.lure){
      const k=clamp((t-b.alarmAt)*.85);
      fx.glow(c,142,-108,202,80,'#f67926',.22+.54*k);
      for(let j=0;j<5;j++){
        const u=(t*2.7+j*.617)%1;
        pin(c,125+j*13+sin(7*j+5*t)*9,-107-u*(16+k*75),1.9-u,'#ffd966');
      }
    }
    c.fillStyle=ink;c.fillRect(-51,-206,84,17);
    for(const side of [-1,1]){
      const blue=side<0;
      const k=live?clamp(.19+flicker*side*1.14):0;
      const col=blue?'#ff3a23':'#438dff';
      c.fillStyle=blue?'#a12422':'#256080';
      c.fillRect(-9+side*20-17,-203,34,11);
      c.fillStyle=col;c.fillRect(-9+side*20-14,-201,28,5);
      if(k>0){
        c.save();c.globalAlpha=k*(global.VfxSystem.reduced?.67:1);
        c.globalCompositeOperation='lighter';
        fx.glow(c,-8+side*23,-199,229,161,col,.82);
        fx.streak(c,-140*side,-195,31*side,-198,2.1,col);
        c.fillStyle='#fff9da';c.fillRect(-9+side*20-9,-203,16,6);
        c.restore();
      }
    }
    c.restore();
    c.globalCompositeOperation='lighter';
    if(siren){
      const beam=sin((t-b.alarmAt)*6.8);
      fx.glow(c,beam*144,-192,268,131,beam<0?'#279aff':'#f82d22',.21);
      fx.glow(c,beam*180,9,174,26,beam<0?'#419cff':'#ff4126',.59);
    }
    if(live)fx.glow(c,184,-80,80,54,'#ffd680',.68);
    fx.glow(c,-138,-102,207,147,'#f76014',.47);
    c.restore();
  }

  function column(c,e,v){
    const images=global.GameRenderer.images;
    const body=images.prop_convoy_van_body,wheel=images.prop_convoy_wheel;
    if(!body?.width||!wheel?.width)return;
    const t=e.time, fx=global.CombatSignals;
    const x=v.x+296;
    const u=clamp(v.v/268);
    c.save();
    place(c,e,x,-114,476);
    c.scale(1.13,1.13);
    const frame=new global.VanFrame(e,x,1.13,-114);
    frame.runningGear(c,wheel,v,v.travel/45);
    const age=t-v.bump;
    const rocking=age<.7?Math.sin(age*19)*Math.exp(-age*4)*6:0;
    for(let i=0;i<6;i++){
      const k=(i*.618+t*1.26)%1;
      const r=28+44*k;
      fx.glow(c,-189-k*(47+u*134),-34-k*48+14*sin(k*7+i),r*1.9,r,'#131622',(.9-k*.87)*(.53+.47*u));
    }
    c.save();
    c.translate(0,rocking*.5+sin(v.travel*.036)*u*1.6);
    c.rotate(-rocking*.005+u*sin(v.travel*.049)*.006);
    frame.body(c,body,v,true);
    // Distinct armoured troop carrier. Cover the escort's amber markings,
    // bolt on a vented blast door and pivot the commander's roof optic.
    c.fillStyle=ink;c.fillRect(-148,-101,300,30);
    c.fillStyle='#652b2a';c.fillRect(-145,-98,294,24);
    c.fillStyle='#b94729';c.fillRect(-144,-97,291,4);
    c.fillStyle='#181e29';c.fillRect(-138,-154,142,82);
    c.fillStyle='#454655';c.fillRect(-134,-151,134,75);
    for(let i=0;i<6;i++){
      c.fillStyle=ink;c.fillRect(-129,-141+10*i,52,5);
      c.fillStyle='#827462';c.fillRect(-130,-142+10*i,53,2);
    }
    c.fillStyle='#b4402d';c.fillRect(-68,-148,65,68);
    for(const x of [-144,-74,-12,32,146]){
      c.fillStyle='#7d4938';c.fillRect(x,-98,2,22);
      pin(c,x,-97,2,ink);
    }
    // Command insignia with crossed chevrons, scratched down to primer.
    for(let j=0;j<3;j++){
      const y=-131+j*12;
      c.strokeStyle=j===1?'#dea761':'#f1cf9d';c.lineWidth=6;
      c.beginPath();c.moveTo(-54,y+9);c.lineTo(-37,y);c.lineTo(-19,y+9);c.stroke();
    }
    for(let j=0;j<46;j++){
      c.fillStyle=j%3?'#120f2536':'#fcca853e';
      c.fillRect(-134+(j*33.6)%135,-78-(j*11.83)%78,3+j%9,1.4);
    }
    for(const q of [-1,1])for(const j of [0,1])pin(c,-36+q*26,-143+j*57,2.1,ink);
    for(let k=0;k<4;k++){
      c.fillStyle='#bb9f7d';c.fillRect(40+k*15,-95,6,18);
    }
    c.fillStyle='#111522';c.fillRect(-185,-170,26,118);
    c.fillStyle='#4b3b39';c.fillRect(-184,-163,8,105);
    c.fillStyle=ink;c.fillRect(-105,-213,86,33);
    c.fillStyle='#424152';c.fillRect(-101,-211,80,21);
    c.save();c.translate(-74,-208);c.rotate(-.16+.1*sin(t*2.8));
    c.fillStyle=ink;c.fillRect(-102,-7,120,14);
    c.fillStyle='#777681';c.fillRect(-98,-5,96,4);
    c.fillStyle='#1f1923';c.fillRect(-110,-10,28,20);
    c.fillStyle='#3c4553';c.fillRect(-22,-17,71,29);
    c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(-22,-17,71,29);
    c.fillStyle='#857672';c.fillRect(-18,-15,64,3);
    for(let i=0;i<5;i++){
      c.fillStyle=ink;c.fillRect(10+i*7,-6,4,10);
    }
    const k=.58+.24*sin(t*7.4);
    pin(c,-16,-7,4.5,'#ff9b72');
    c.globalCompositeOperation='lighter';fx.glow(c,-16,-7,88,49,'#ff2a22',k);
    fx.streak(c,-133,-7,-13,-7,1.25,'#ff3c26');
    c.restore();chips(c,[[-114,-66,2],[68,-127,3],[82,-103,2]]);
    c.restore();
    frame.tyres(c,wheel,v,v.travel/45,u);
    c.globalCompositeOperation='lighter';
    fx.glow(c,-150,-84,124,80,'#ff3f1f',.73-.45*u);
    fx.glow(c,-157,11,101,32,'#ff552a',.54-.25*u);
    c.restore();
  }
  global.PostVehicles={column,patrol};
})(window);
