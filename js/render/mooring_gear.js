// Pier fixtures share the projected deck coordinates. The track is fixed
// to the sleepers while the winch, wheels and guide cable follow the drum.
(function(global){
  'use strict';
  const {fixture:f,skin,armor,edge,scars,ink,black,metal,gun,red,brass,
    wheel,chevron,rivet}=global.Hardware;
  const {oval,path}=global.District;
  const {block,grad}=global.SetPiece;

  function deckRail(c,w,h){
    block(c,0,0,w,h,grad(c,0,0,0,h,'#98897d','#534134','#2d2731','#473845'),ink,.85);
    for(let i=0;i<5;i++){
      const x=27+49*i;
      block(c,x-11,0,22,h,'#25253188');
      block(c,x-9,1,18,h-2,'#957354');
      rivet(c,x,4,1.3);
    }
    block(c,2,1,w-3,1.28,'#efc485');
    scars(c,0,0,w,h,221);
  }
  function capstan(c,w){
    block(c,10,9,38,33,grad(c,9,9,42,38,'#d7a364','#9c492c','#6a433d'),ink,2);
    armor(c,2,42,w-5,10,gun);
    rivet(c,7,47,2);rivet(c,w-8,47,2);
    path(c,[12,6,40,6,46,17,50,43,9,43,12,17],grad(c,20,7,17,43,'#a97556','#4e3840'),ink,2);
    armor(c,16,16,27,17,metal);
    armor(c,4,40,50,5,red);
    for(const x of [9,40]){
      block(c,x,32,8,11,'#664541',ink,1);
      rivet(c,x+3.8,38);
    }
    oval(c,29,21,21,21,black);
    oval(c,29,21,19,19,'#664046');
    oval(c,29,21,17,17,'#191a28');
    scars(c,5,10,46,39,73);
  }
  function track(c,e,bx,y,dx){
    c.save();c.translate(bx,y);
    f.at(c,e,bx,y);
    f.contact(555,23,176,-4);
    // Stagger rail ends as the viewing angle changes. Both rails meet
    // the same pair of bearings, including on a phone in portrait mode.
    for(let i=0;i<10;i++){
      const x=-52+i*50;
      f.face(x,-1,x+13,-1,56,-9,i%2?'#493537':'#5f4537',ink);
      f.bar(x+2,0,56,x+2,0,-9,'#b37951',1);
      f.bar(x+9,0,55,x+9,0,-7,'#231d24',1);
      f.panel(x,0,13,3,-8,ink);
    }
    const rail=skin('pier-run',244,8,deckRail);
    f.case(-61,-6,476,7,37,8,gun);
    f.print(rail,-60,-5,37,237,7);
    f.print(rail,177,-5,37,237,7);
    f.case(-61,-3,476,4,-3,8,gun);
    f.print(rail,-60,-4,-3,237,5);
    f.print(rail,177,-4,-3,237,5);
    const x=bx+435;
    c.translate(435,-28);f.at(c,e,x,y-28);
    const machine=skin('pier-capstan',58,55,capstan);
    f.foot(machine,58,55);
    f.case(-24,-12,48,9,4,20,gun);
    f.case(-19,-42,38,34,2,23,red);
    f.case(-21,-47,42,9,2,24,brass);
    f.enamel(machine,-29,-54,58,55);
    wheel(c,0,-33,17,-dx/17,'#b27148');
    c.save();c.translate(0,-33);c.rotate(-dx/17);
    edge(c,-11,0,11,0,'#c49968',2);
    rivet(c,0,0,4);rivet(c,13,0,2.4);
    c.restore();c.restore();
  }

  function wagon(c,w,h){
    armor(c,1,1,w-2,h-2,red);
    armor(c,7,4,w-14,h-7,gun,1.05);
    chevron(c,28,5,39,5,'#bd8246',8);
    for(const x of [4,18,77,91])rivet(c,x,7);
    scars(c,2,1,w-4,h-1,86);
  }
  function trolley(c,e,x,y,by,dx){
    c.save();c.translate(x,y);
    f.at(c,e,x,y);
    f.contact(116,16);
    for(const side of [-1,1]){
      const ax=side*30;
      wheel(c,f.x(ax,46),f.y(-6,46),8.6,dx/8.7);
      f.bar(ax,-7,44,ax,-7,5,ink,4);
    }
    const h=by-y;
    f.case(-46,h-5,92,9,5,42,metal);
    for(let j=0;j<4;j++)f.bar(-44,h-5,8+j*10,44,h-5,8+j*10,ink,.96);
    c.restore();
  }
  function rollers(c,e,x,y,by,dx){
    c.save();c.translate(x,y);
    f.at(c,e,x,y);
    const side=skin('pier-axle',96,14,wagon);
    f.enamel(side,-48,by-y-6,96,13);
    for(const i of [-1,1]){
      const ax=i*30;
      f.contact(22,5,ax,4);
      wheel(c,ax,-5,9.3,dx/9.3,'#997352');
    }
    c.restore();
  }

  function booth(h){
    const x=h*.413,y=-h*.73;
    const end=h*.4;
    const w=104;
    f.case(-end,y,2*end,h*.693,0,w,gun);
    const side=f.cx>0?1:-1;
    const endX=side*x;
    // The kiosk window continues round the corner under the awning.
    f.face(endX,y+19,endX,-48,3,w-7,'#203044',ink,2);
    f.face(endX,y+29,endX,-59,5,w-13,'#485059','#172234',2);
    for(let j=0;j<4;j++){
      const z=5+j*28;
      f.bar(endX,y+24,z,endX,-46,z,'#1b2029',2.2);
      f.bar(endX,y+24,z+2,endX,-46,z+2,'#9b755a',1.45);
    }
    for(let j=0;j<5;j++)f.bar(endX,-46+j*9,0,endX,-46+j*9,w,ink,.81);
    f.face(endX,y+6,endX+side*13,y+19,0,w,ink,black);
    for(let j=0;j<5;j++){
      f.face(endX,y+5,endX+side*13,y+18,j*21,(j+1)*21,j%2?'#963e28':'#ae8763',ink,.65);
      f.face(endX+side*13,y+18,endX+side*13,y+26,j*21,(j+1)*21,j%2?'#743327':'#846145',ink,.65);
    }
    f.case(-end-2,-44,end*2+4,6,0,w,red);
    f.case(-end-4,-10,end*2+8,8,0,w,gun);
    f.case(-end-10,y-7,end*2+20,7,0,w,metal);
  }

  // Return faces are tucked under the painted fronts; posts keep their
  // warm rim and reflection while their visible side changes with travel.
  function back(c,e,id,x,y,h){
    c.save();c.translate(x,y);f.at(c,e,x,y);
    if(id==='booth')booth(h);
    else if(id==='case'){
      f.case(-57,-57,114,52,5,47,['#77684a','#3e4938','#303633']);
      for(const a of [-52,39])f.case(a,-59,12,12,1,47,metal);
    }else if(id==='lifering'){
      f.case(-h*.112,-h*.756,h*.224,h*.735,0,22,['#aa7355','#674338','#342935']);
      for(const j of [24,57])f.case(-h*.13,-j,h*.26,5,3,23,gun);
    }else if(id==='rail'){
      f.case(-h*1.17,-h*.76,h*2.34,h*.19,0,18,brass);
      for(const a of [-1,0,1])f.case(h*1.22*a-16,-11,32,8,0,21,red);
    }else if(id==='beacon'){
      f.case(-31,-12,62,11,1,29,gun);
      f.case(1,-125,27,48,6,22,metal);
    }else if(id==='cleat'){
      f.case(-h*.417,-h*.146,h*.834,h*.093,0,h*.54,brass);
    }
    c.restore();
  }
  global.MooringGear={track,trolley,rollers,back};
})(window);
