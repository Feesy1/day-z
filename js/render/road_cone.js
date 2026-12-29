// A single painted cone pivots about the same point during a kick or a dash.
(function(global){
  'use strict';
  const rest=Math.PI*.5+Math.atan((22-4.1)/56);
  function paint(c){
    c.scale(2,2);c.translate(26,35);
    const {p,r,l,e}=global.FieldArt.pen(c);
    p('M-22 15L-15 12H14L22 15V23L16 26H-16L-22 23Z','#3c263a',2);
    r(-19,16,38,5,'#904734');r(-15,23,30,2,'#67405c');
    p('M-17 16L-5 -29L5 -29L17 16Q4 21 -17 16Z','#d74824',2.2);
    p('M-15 15L-4 -28H-1L-6 15Z','#fe8f27');
    p('M3 -28L15 15L6 16L3 6Z','#922734');
    p('M-6 -22L7 -22L8 -16L-8 -16ZM-10 -7L10 -7L13 1L-12 1Z','#ffedb9');
    p('M4 -22H6L8 -16H5ZM5 -7H10L12 1H6Z','#d79b82');
    l('M-5 -27L-14 11','#ffbc49',1.45);
    e(0,-29,5.3,1.9,'#301e31');e(-1,-30,3.8,.85,'#f87835');
  }
  function draw(c,o,mid){
    const scale=1080/(1080-o.z);
    const x=(o.x-mid)*scale,y=.345*o.z*scale;
    const a=Math.sin(o.angle),b=Math.cos(o.angle);
    const h=Math.max(Math.abs(a)*22+b*26,Math.abs(a)*4.1-b*30,Math.abs(a)*16+b*16);
    c.save();
    c.globalAlpha=.6/(1+.075*o.height);
    global.District.oval(c,x+3,y+1,23+Math.abs(a)*12,4,'#10132e');
    c.globalAlpha=1;
    c.translate(x,y-(h+o.height)*scale);c.scale(scale,scale);c.rotate(o.angle);
    c.drawImage(global.FieldArt.layer('traffic',104,130,paint),-26,-35,52,65);
    c.restore();
  }
  global.RoadCone={rest,draw};
})(window);
