// The guards and the escaped prisoners share the same registration as the
// street crew. Each costume supplies its own proportions in drawing space.
// Geometry, shadows, loose armour and the dossier all use this painting.
(function(global){
  'use strict';
  const registry=Object.create(null);
  const unit=.351;
  const {pens}=global.DockFaces;
  const ink='#170f1d',chrome='#c3d4d0',sand='#fff0c1',deep='#26192b';

  function bolt(c,x,y,r=3.6,lit=chrome,base='#627181'){
    c.fillStyle=ink;c.beginPath();c.arc(x,y,r+1.5,0,Math.PI*2);c.fill();
    c.fillStyle=base;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    c.fillStyle=lit;c.beginPath();c.arc(x-.31*r,y-.38*r,r*.46,0,Math.PI*2);c.fill();
  }
  function chain(c,x,y,a,b,w,lit,metal,dark){
    const len=Math.hypot(a-x,b-y),count=Math.round(len/(w*1.04)),step=len/count;
    const {paint,line,wash}=pens(c);
    c.save();c.translate(x,y);c.rotate(Math.atan2(b-y,a-x));
    for(let i=0;i<count;i++){
      c.save();c.translate((i+.5)*step,0);c.rotate(.068*Math.sin(i*3.71));
      c.scale(step/20,w/20);
      if(i%2===0){
        paint('M-16 -2 Q-15 -11 -7 -11 L8 -11 Q16 -9 16 -1 Q17 11 7 11 L-5 11 Q-17 10 -16 -2Z',
          wash(0,-11,0,11,lit,metal,dark),3.3);
        paint('M-9 0 Q-8 -4 -5 -4 L6 -4 Q10 -4 10 0 Q10 4 5 4 L-5 4 Q-10 4 -9 0Z',deep,1.9);
        line('M-11 -6 L-8 -8 L2 -8 M-12 5 L-7 8',lit,2.1);
      }else{
        paint('M-15 -1 L-12 -5 L8 -5 Q16 -6 15 1 L11 5 L-12 5Z',wash(-9,-5,-11,4,lit,metal,dark),2.6);
        line('M-10 -2 L-2 -2',lit,1.8);
      }
      c.restore();
    }
    c.restore();
  }

  function panel(c,colors,outer,face,low,key,shadow,detail){
    const {paint,line,wash}=pens(c);
    const [rim,tone,shade,dark]=colors;
    paint(outer,wash(-25,13,25,24,tone,shade,dark),4.3);
    if(face)paint(face,wash(-19,4,8,42,rim,tone,shade),2.3);
    if(low)paint(low,dark);
    if(key)line(key,rim,2.7);
    if(shadow)line(shadow,dark,2.75);
    if(detail)line(detail,tone,1.9);
  }

  function boot(c,p){
    const {paint,line,wash,spot}=pens(c);
    const [rim,tone,shade,dark]=p.shoe;
    const [glint,metal,deepest,base]=p.steel;
    // Raised heel, toe cap and a split sole. The outsole contour is the
    // support function used for gait and hard landings on either foot.
    paint('M-74 13 L-64 8 L-41 5 L-28 -5 L-26 -21 L-17 -31 L1 -23 L21 -26 L30 -19 L26 -3 L33 14 L30 31 L10 38 L-5 36 L-17 29 L-35 36 L-62 33 L-73 26Z',
      wash(-16,-28,-1,31,rim,tone,shade,dark),4);
    paint('M-21 -23 L-5 -14 L4 -8 L-2 2 L12 1 L16 -8 L22 -10 L25 13 L11 18 L8 11 L-18 17 L-29 10 L-10 6Z',shade);
    line('M-69 17 L-61 12 L-46 11 M-22 -15 L-18 -21 M9 -14 L21 -17 M-3 15 L12 12 M18 6 L25 11',rim,2.3);
    paint('M-46 3 L-35 1 L-24 -20 L-11 -23 L-9 -15 L-20 1 L-22 11 L-38 15Z',dark,2.8);
    for(let i=0;i<4;i++){
      const x=-36+i*5,y=2-i*6.2;
      spot(x+12,y+5,3.8,3.8,base);
      line('M'+x+' '+y+'l12 5',ink,5.4);line('M'+x+' '+y+'l11 4',rim,2.55);
    }
    paint('M3 -15 L27 -22 L30 -10 L6 -7 L-4 0 L-10 -7Z',wash(2,-13,15,-9,metal,deepest,base),2.75);
    line('M6 -11 L20 -16',glint,1.9);
    bolt(c,4,-8,2.8,glint,metal);
    if(p.cap){
      paint('M-73 12 L-64 6 L-45 3 L-35 10 L-32 25 L-50 30 L-73 24 L-77 20Z',
        wash(-50,3,-47,29,glint,metal,deepest,base),3.4);
      line('M-71 15 L-61 10 L-49 10 M-64 20 L-54 15 M-45 14 L-41 19',glint,2.3);
      bolt(c,-40,21,2.9,glint,metal);
    }
    paint('M-76 21 L-52 26 L-37 22 L-22 23 L-12 19 L-4 23 L28 19 L34 24 L34 37 L28 41 L15 41 L12 37 L7 38 L4 42 L-7 42 L-10 35 L-19 35 L-24 42 L-33 42 L-36 37 L-41 38 L-43 42 L-61 42 L-64 37 L-73 36 L-78 27Z',
      wash(-7,21,-4,43,tone,dark,'#17101c'),4.4);
    line('M-74 26 L-56 30 L-36 27 M-26 27 L-17 25 M6 27 L28 23',rim,2.3);
    line('M-59 35 L-50 35 M-28 33 L-22 33 M2 32 L18 31 M25 29 L29 31',ink,2.5);
    line('M-50 29 L-43 28 M-6 28 L5 27 M21 25 L26 24',sand,1.65);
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
