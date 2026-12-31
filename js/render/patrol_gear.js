// The guards and the escaped prisoners share the same registration as the
// street crew. Each costume supplies its own proportions in drawing space.
// Geometry, shadows, loose armour and the dossier all use this painting.
(function(global){
  'use strict';
  const registry=Object.create(null);
  const unit=.351;
  const {pens}=global.DockFaces;
  const ink='#170f20',chrome='#c3d4d0',sand='#ffdb75',deep='#26192b';

  function bolt(c,x,y,r=3.6,lit=chrome,base='#627181'){
    c.fillStyle=ink;c.beginPath();c.arc(x,y,r+1.5,0,Math.PI*2);c.fill();
    c.fillStyle=base;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    c.fillStyle=lit;c.beginPath();c.arc(x-.31*r,y-.38*r,r*.46,0,Math.PI*2);c.fill();
  }
  function chain(c,x,y,a,b,w,lit,metal,dark){
    const len=Math.hypot(a-x,b-y),count=Math.round(len/(w*1.04)),step=len/count;
    const {paint,line,g}=pens(c);
    c.save();c.translate(x,y);c.rotate(Math.atan2(b-y,a-x));
    for(let i=0;i<count;i++){
      c.save();c.translate((i+.5)*step,0);c.rotate(.068*Math.sin(i*3.71));
      c.scale(step/20,w/20);
      if(i%2===0){
        paint('M-16 -2 Q-15 -11 -7 -11 L8 -11 Q16 -9 16 -1 Q17 11 7 11 L-5 11 Q-17 10 -16 -2Z',
          g(0,-11,0,11,lit,metal,dark),3.3);
        paint('M-9 0 Q-8 -4 -5 -4 L6 -4 Q10 -4 10 0 Q10 4 5 4 L-5 4 Q-10 4 -9 0Z',deep,1.9);
        line('M-11 -6 L-8 -8 L2 -8 M-12 5 L-7 8',lit,2.1);
      }else{
        paint('M-15 -1 L-12 -5 L8 -5 Q16 -6 15 1 L11 5 L-12 5Z',g(-9,-5,-11,4,lit,metal,dark),2.6);
        line('M-10 -2 L-2 -2',lit,1.8);
      }
      c.restore();
    }
    c.restore();
  }

  function panel(c,colors,outer,face,low,key,shadow,detail){
    const {paint,line,g}=pens(c);
    const [rim,tone,shade,dark]=colors;
    paint(outer,g(-25,13,25,24,tone,shade,dark),5.7);
    if(face)paint(face,g(-23,2,12,23,rim,tone,tone,shade));
    if(low)paint(low,dark);
    if(key)line(key,rim,4.2);
    if(shadow)line(shadow,dark,3.8);
    if(detail)line(detail,tone,1.9);
  }

  function boot(c,p){
    // Raised heel, toe cap and a split sole. The outsole contour is the
    // support function used for gait and hard landings on either foot.
    global.StreetSuits.shoe(c,{boot:p.shoe});
    if(!p.cap)return;
    const {paint,g}=pens(c);
    const [rim,tone,shade]=p.steel;
    paint('M-76 21 Q-72 0 -41 2 Q-25 8 -25 26 L-72 25Z',g(-61,4,-47,26,rim,tone,shade,p.steel[3]),4.7);
    paint('M-61 20 Q-52 11 -36 9 L-30 16 L-27 23 L-56 23Z',g(-47,8,-40,24,tone,shade,p.steel[3]));
    paint('M-73 21 Q-68 5 -46 5 L-53 11 L-62 13 L-66 23Z',sand);
    paint('M-47 15 L-35 13 L-36 17 L-55 20Z',rim);
    paint('M-65 12 Q-55 3 -44 6 L-55 8Z M-62 15 L-59 13 L-62 18Z','#fff2c4');
  }

  function register(key,p){
    global.InkFrames[key]=true;
    registry[key]=p;
  }
  function* steps(key){
    const p=registry[key],pieces={};
    const scaled=pair=>pair.map(v=>v*unit);
    function put(id,x,y,w,h,draw,sx=1,sy=sx){
      const texture=document.createElement('canvas');
      texture.width=w;texture.height=h;
      const c=texture.getContext('2d',{willReadFrequently:true});
      c.translate(-x,-y);
      draw(c,p);
      if(id.endsWith('0')){
        c.globalCompositeOperation='source-atop';
        c.fillStyle='#24203a46';c.fillRect(x,y,w,h);
      }
      pieces[id]=global.InkBinding.cut(id,texture,-x,-y,unit*sx,unit*sy);
    }
    const sockets=yield* p.paint(put,p);
    const page=global.InkBinding.pack(Object.values(pieces),p.width||768);
    yield;
    if(p.bind)return p.bind(pieces,page);
    pieces.shoe0=pieces.shoe1;
    // The visor belongs to the head, even while the jaw moves behind it.
    if(p.gas){
      // A filter bears weight on the pavement just like the hood. Its
      // idle valve travel has returned to zero by the time the body rests.
      const valve=pieces.jaw.edge.map((v,i)=>v+p.chin[i%2]*unit);
      pieces.head.edge=pieces.head.edge.concat(valve);
    }
    if(pieces.glass){
      const combined=[...pieces.head.edge,...pieces.glass.edge];
      pieces.head.edge=combined;
    }
    const legs=[0,1].map(i=>global.InkBinding.leg(
      pieces.shoe1,[i?-p.hip:p.hip,-p.drop],0,unit*p.upper,0,unit*p.lower,true));
    return {key,pieces,page,home:scaled(p.home),eye:scaled(p.eye),shoulders:p.shoulders.map(scaled),
      elbows:p.elbows.map(scaled),hand:scaled(p.grasp),chin:scaled(p.chin),cheek:p.cheek,
      stride:p.stride,fast:!!p.fast,capacity:p.capacity||16,legs,...sockets};
  }
  global.PatrolGear={register,steps,unit,pens,bolt,chain,panel,boot};
})(window);
