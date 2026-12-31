// CanineMotion solves the stance and bite. The same set of inked parts
// follows those joints in combat, in the dossier and during a takedown.
(function(global){
  'use strict';
  const {sin,cos,hypot,atan2,PI,min,max}=Math;
  const motion=global.CanineMotion;
  const ink='#170f25',sun='#ffe588',gold='#ffae35',cream='#ffeaac';
  const fur='#b55532',mane='#76313b',saddle='#401f38',dark='#271831';
  const olive='#829455',moss='#526347',steel='#3e4568',slate='#24213c';
  const blue='#7188ae',glass='#b1d4e4',led='#2ceffc',smoke='#0b789f';

  // Artwork is drawn once, at four samples per world unit. Unlit areas
  // have a violet cast and the warm, upper edges face the harbour sun.
  function inks(c){
    function fill(d,color,k=0,line=ink){
      const shape=new Path2D(d);
      if(color){c.fillStyle=color;c.fill(shape);}
      if(k){c.lineWidth=k;c.strokeStyle=line;c.stroke(shape);}
    }
    const edge=(d,color=ink,k=.8)=>fill(d,null,k,color);
    function oval(x,y,w,h,color){
      c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fillStyle=color;c.fill();
    }
    function g(x,y,u,v,...colors){
      const ramp=c.createLinearGradient(x,y,u,v);
      colors.forEach((color,i)=>ramp.addColorStop(i/(colors.length-1),color));
      return ramp;
    }
    return {fill,edge,oval,g};
  }
  function tail(c,ally){
    const {fill,edge,g}=inks(c);
    if(ally){
      fill('M-3 -5 Q6 -6 15 1 L22 4 L30 2 L37 -1 Q36 9 29 11 Q21 15 10 11 L-3 5Z',g(9,-2,7,10,blue,steel,slate,dark),1.5);
      fill('M1 -4 L9 -3 L14 1 L12 6 L4 4Z M16 2 L22 5 L20 9 L14 8Z',g(8,-5,4,8,blue,steel,slate));
      fill('M24 4 L32 1 L39 -4 L36 7 L30 11 L24 9Z',g(27,1,33,12,glass,blue,steel),1.2);
      fill('M26 4 L32 2 L37 -1 L33 4 L27 6Z',led);
      edge('M3 -3 L7 -2 L10 0 M15 3 L19 5',gold,.95);
      return;
    }
    fill('M-4 -5 Q6 -8 12 -2 L10 -5 Q21 5 26 5 L24 3 Q32 8 39 1 Q37 11 28 13 L30 15 Q19 18 10 12 L13 16 Q6 14 2 9 L-5 5Z',g(22,2,18,16,fur,mane,saddle,dark),1.5);
    fill('M-2 -4 Q5 -6 11 1 L11 -1 Q22 9 33 6 Q25 13 13 8 L14 10 L3 5Z',g(18,1,14,10,'#da6937',mane,saddle));
    fill('M-1 -4 Q5 -6 11 0 Q4 -3 2 0Z',gold);
    edge('M10 3 Q18 8 24 8 M23 14 L27 13','#b44c38',.83);
    fill('M29 6 Q34 6 37 4 Q35 8 30 10 L26 10 L29 9 L26 8Z','#dc7642');
  }
  function trunk(c,ally){
    const {fill,edge,g}=inks(c);
    if(ally){
      fill('M-16 -9 L-4 -15 L13 -14 L23 -10 Q50 -14 50 -2 Q51 10 39 10 L26 9 L9 14 Q-11 20 -17 5Z',g(11,-9,16,13,blue,steel,slate,'#151326'),1.6);
      fill('M15 -8 L36 -9 L44 -5 L42 4 L21 6 L10 9Z',g(27,-7,31,9,blue,steel,slate));
      fill('M27 -8 L37 -8 L42 -4 L37 -4 L33 -5 L26 -4Z',blue);
      fill('M-15 -11 L-4 -16 L9 -15 L25 -10 L22 4 L13 11 L1 12 L-11 8Z',g(9,-12,11,9,olive,moss,'#313449'),1.25);
      fill('M-14 -11 L-3 -15 L9 -14 L21 -10 L12 -6 L-9 -5Z',g(-2,-15,2,-6,'#edc44a',olive,moss));
      fill('M-13 -10 L-3 -15 L8 -14 L17 -11 L4 -11 L-11 -7Z',sun);
      fill('M5 -12 L18 -9 L15 6 L8 11 L3 10 L7 4Z',g(11,-9,12,8,blue,steel,slate),1);
      fill('M10 -9 L16 -8 L13 3 L9 6 L11 -1Z',slate);
      edge('M6 -11 L16 -8 M16 -6 L15 -4 M11 7 L8 9',glass,.82);
      edge('M23 -8 L20 2 L17 5 M26 -6 L24 1','#26203a',.84);
      edge('M12 -6 L14 -5 M12 -3 L13 -2 M11 0 L12 1',led,1);
      fill('M28 -9 Q41 -15 47 -7 L47 1 L36 6 L24 1Z',g(37,-12,37,5,sun,olive,moss,slate),1);
      fill('M28 -8 L38 -10 L43 -8 L36 -7 L29 -6Z',gold);
      return;
    }
    // The back flexes between the two load-bearing points. Overlap the
    // shoulder and haunch to hide the change in span on the long stride.
    fill('M-15 -7 L-11 -12 L-14 -15 L-1 -14 L-4 -18 Q9 -17 16 -12 L14 -16 Q23 -13 26 -11 C34 -8 42 -16 49 -6 Q56 6 40 10 Q28 5 19 11 L21 14 L12 12 Q-6 22 -15 10 L-13 12 Q-20 1 -15 -7Z',g(13,-17,14,15,'#ed793e',fur,mane,saddle),1.65);
    fill('M-12 -9 L-2 -10 L-4 -14 Q11 -16 18 -8 L17 -11 Q24 -8 33 -8 L38 -10 L34 -1 L22 2 L25 4 L16 4 Q1 11 -9 3Z',g(10,-16,11,5,'#ffc252','#e37238',fur,'#89313a'));
    fill('M-9 -11 L-1 -10 L-3 -16 Q8 -15 12 -11 L9 -12 L14 -8 L5 -10 L6 -8Z',gold);
    fill('M10 -14 L17 -10 L16 -13 L29 -8 L21 -7 L24 -5 L16 -6Z','#e98344');
    fill('M-9 10 Q7 9 19 3 L26 -1 L32 1 L23 6 L18 9 L17 7 Q5 17 -8 14Z',saddle);
    fill('M-14 -1 Q-10 5 4 5 L0 11 L-4 9 L-3 14 L-10 11 L-13 8 L-14 10 L-16 5Z','#e78044');
    fill('M4 3 Q8 -2 6 -8 L12 -5 L8 -6 L13 1 L11 4 L16 2 L10 8 L3 9Z','#7e2c34');
    edge('M4 -13 L11 -11 M14 -7 L16 -6 M26 -8 L30 -8','#ffb04a',.92);
    edge('M17 -3 L14 -3 M15 -1 L13 0 M22 6 L25 5',mane,.84);
    fill('M17 -8 L20 -6 L24 -5 L26 -2 L23 -3 L22 2 L20 -3 L18 -3Z',dark);
    fill('M19 -6 L20 -6 L24 -5 L22 -4 L21 -2Z','#db3837');
  }

  // Far limbs have their own blue shadow. A crease ends before the joint
  // so the leg can fold without leaving a circle behind the elbow.
  function thigh(c,ally,front,near){
    const {fill,edge,oval,g}=inks(c);
    if(ally){
      fill('M-7 -4 L-5 -9 L5 -9 L9 -5 L8 5 L4 17 L0 19 L-4 16 L-7 7Z',near?g(3,3,7,17,olive,moss,slate):slate,1.4);
      fill('M-5 9 L3 5 L6 9 L3 15 L-3 16Z',slate);
      fill('M-9 -4 Q-4 -14 5 -10 L9 -6 L8 3 L4 9 L-4 9 L-9 3Z',near?g(-5,-10,5,8,'#c7ca6a',olive,moss,slate):steel,1.3);
      if(near){
        fill('M-8 -4 L-4 -9 L4 -10 L7 -7 L-2 -6 L-7 -1Z',gold);
        fill('M-5 4 L5 0 L7 -3 L7 3 L3 8 L-4 8Z',moss);
        oval(1,-1,4,4,g(-1,-5,3,3,glass,blue,slate,ink));
        oval(1,-1,3.15,3.15,slate);
        oval(1,-1,2.1,2.1,front?led:glass);
        oval(.35,-1.8,.85,.82,'#eaffff');
        edge('M-2 -7 L2 -8 M5 1 L5 3',sun,.72);
        edge('M-4 6 L1 6',glass,.9);
      }
      return;
    }
    const shape=front?'M-8 -3 Q-7 -9 -1 -9 Q9 -9 8 4 L6 12 Q5 21 -1 20 L-5 17 L-6 10 Q-11 3 -8 -3Z':
      'M-10 -4 Q-4 -15 6 -10 Q16 -5 9 7 L7 15 Q5 21 -3 19 L-8 12 Q-14 3 -10 -4Z';
    fill(shape,near?g(-7,-8,2,17,'#db6d34','#af462a',mane,saddle):g(-8,-5,4,16,mane,saddle,dark),1.55);
    if(!near){
      fill('M-7 3 Q-5 8 -1 9 L4 10 L2 17 L-3 16Z',dark);
      return;
    }
    fill(front?'M-7 -4 Q-1 -12 6 -5 L2 -2 L4 2 L1 2 L-2 12 L-3 7 L-5 6Z':
      'M-9 -4 Q-4 -14 6 -9 Q8 -6 9 -3 L4 -4 L5 -1 L-1 -2 L-6 9 L-7 4 L-9 6Z',g(-6,-9,-3,6,'#ffb541','#e56c2e','#a93c35'));
    fill(front?'M-7 -2 Q-5 -8 1 -8 L-2 -5 L-5 1Z':'M-9 -4 Q-5 -12 4 -10 L-3 -7 L-8 1Z',gold);
    edge(front?'M-4 3 L-3 6 M-1 14 L0 16':'M-7 0 L-4 -5 L0 -7 M-8 9 L-6 13',front?'#e06c3d':'#ffb84b',.92);
    fill('M7 0 L5 11 Q4 19 0 18 L-2 16 L1 14 L0 11 L3 12Z',saddle);
  }
  function shank(c,ally,near){
    const {fill,g}=inks(c);
    if(ally){
      fill('M-4 -1 L0 -4 L4 -1 L3 15 L0 20 L-3 17Z',near?steel:dark,1.25);
      fill('M-5 1 L0 -2 L5 0 L4 11 L-3 15Z',near?g(-3,4,4,7,glass,blue,steel,slate):steel,1.15);
      if(near)fill('M-4 2 L0 -1 L3 0 L-2 4 L-2 12Z',glass);
      return;
    }
    fill('M-4 2 Q-4 -5 2 -4 L5 0 Q3 9 3 18 Q2 21 -2 20 L-3 10Z',near?g(-3,9,3,10,fur,mane,saddle):dark,1.4);
    if(near)fill('M-3 1 Q-1 -4 3 -2 L0 4 L1 4 L-2 14Z',fur);
  }
  function heel(c,ally,near){
    const {fill,g}=inks(c);
    fill('M-3 -1 Q0 -4 3 -1 L2 9 L-3 10Z',near?(ally?steel:mane):dark,1.25);
    if(near)fill('M-2 0 L1 -1 L-1 6Z',ally?glass:fur);
  }
  function paw(c,ally,near){
    const {fill,edge,g}=inks(c);
    // The first knuckles face forward. The outside toe catches less
    // light and the claws sweep down, ending at the ground plane.
    if(ally){
      fill('M-8 1 L-7 -2 L-2 -4 L2 -4 L4 -1 L3 2 L-8 2Z',near?g(-4,-3,0,2,glass,blue,steel):steel,1.35);
      fill('M-7 0 L-2 -3 L2 -3 L-1 0Z',near?glass:blue);
      edge('M-5 .3 L-5 1.8 M-2 0 L-2 2',ink,.8);
    }else{
      fill('M-8 2 Q-9 -1 -6 -2 L-2 -4 Q4 -5 4 1 L2 2.4 L-8 2.4Z',near?g(-4,-3,2,3,fur,mane,saddle):saddle,1.25);
      fill('M-7 0 Q-6 -2 -1 -3 L2 -2 L-3 -.5Z',near?fur:mane);
      for(const x of [-7,-4,-1]){
        c.save();c.translate(x,0);
        fill('M-1 2.5 L-.6 .2 Q1 -1 1.4 .6 L1.6 2Z',near?cream:'#9f6771',.58);
        c.restore();
      }
    }
  }

  function collar(c,ally){
    const {fill,edge,oval,g}=inks(c);
    // The collar uses the same nape and throat points as the coat. It
    // follows the neck while the head tilts independently during a bite.
    fill('M-3 -10 Q11 -14 20 -8 L17 -.5 L18 5 Q16 10 -1 9Z',ally?moss:mane);
    fill('M14 -10 Q17 -9 19 -8 L15 -4 L13 -5Z',ally?olive:fur);
    if(!ally){
      for(const [x,y,a] of [[11,-9,-.08],[14,-3,.88],[14,6,1.92],[9,11,2.52]]){
        c.save();c.translate(x,y);c.rotate(a);
        fill('M-3 1 L0 -7 L3 0Z',glass,1.1);
        fill('M-2 0 L0 -5 L.4 -1Z',sun);
        c.restore();
      }
    }
    fill('M3 -12 Q9 -13 14 -11 Q19 2 11 13 L3 12 Q9 4 3 -12Z',ally?g(10,-12,12,12,blue,steel,slate):g(9,-12,13,12,'#ff9132','#e71e28','#8d1635'),1.45);
    fill('M4 -11 L8 -11 L10 -5 L8 7 L7 10 L5 11 Q9 3 4 -11Z',ally?blue:'#ff6039');
    fill('M12 -10 L14 -9 Q17 3 10 12 L7 12 Q15 2 12 -10Z',ally?slate:'#7c1d3d');
    if(ally){
      edge('M10 -9 L10 -6 M11 -3 L11 .5 M10 3 L9 6 M8 8 L7 10',ink,2.7);
      edge('M10 -9 L10 -6 M11 -3 L11 .5 M10 3 L9 6 M8 8 L7 10',led,1.8);
    }else{
      oval(11,2,2.6,2.6,ink);oval(11,2,1.75,1.75,g(10,.5,12,3,cream,gold,'#ad4235'));
      oval(10.6,1.55,.8,.8,sun);
      fill('M6 11 L9 13 L7 17 L3 14Z',gold,1.1);
    }
  }
  function ear(c,ally,far){
    const {fill,g}=inks(c);
    if(ally){
      fill('M-4 3 L-3 -4 L3 -11 L5 2 L0 4Z',far?moss:g(-1,-8,3,2,gold,olive,moss),1.3);
      fill('M-1 -2 L2 -7 L3 0 L-.5 1Z',far?steel:slate);
      if(!far)fill('M-.2 -2 L1 -4 L2 -2 L1 0Z',led);
    }else if(far){
      fill('M-5 3 Q-7 -4 -10 -8 L-6 -7 L-8 -10 Q2 -10 6 1Z',mane,1.4);
      fill('M-5 -7 Q-2 -8 3 -1 L-3 -4Z',gold);
    }else{
      fill('M-6 2 Q-4 -9 11 -10 L7 -6 L11 -6 Q6 -2 5 3 L2 2 L1 6Z',g(2,-10,5,4,fur,mane,saddle,dark),1.35);
      fill('M-4 0 Q0 -8 9 -9 L3 -4 L6 -5 L0 2Z',g(2,-8,4,1,gold,fur,mane));
      fill('M-3 -3 Q-1 -8 8 -9 L2 -6Z',gold);
      fill('M-2 1 L5 -3 L1 4Z',g(0,-1,1,4,'#e16148','#a63f49','#62203a'));
    }
  }
  function jaw(c,ally){
    const {fill,edge,g}=inks(c);
    // Only the cheek joins the two jaws. Leave open air between the
    // incisors as they separate, all the way to the front of the tongue.
    if(ally){
      fill('M-18 2 L-10 2 L0 -4 L5 -1 L3 4 L-3 6 L-17 6Z',g(-5,0,-6,6,blue,steel,slate),1.4);
      fill('M-16 2 L-15 -1 L-12 2 L-9 2 L-7 -1 L-6 2 L-13 4Z',glass,1.05);
      edge('M-14 5 L-3 4',led,.8);
      return;
    }
    fill('M-19 2 Q-9 1 -3 -5 L5 -3 L5 4 Q0 9 -15 8 Q-20 8 -19 2Z',g(-9,1,-9,8,dark,mane,saddle),1.45);
    fill('M-17 4 Q-8 3 1 -2 L-1 1 L-6 5 L-15 6Z',g(-9,1,-9,5,'#f77a51','#dd3141','#891332'));
    fill('M-17 3 L-16 -.4 L-13 2 L-12 4 L-14 5Z M-11 3 L-9 -.5 L-7 3Z M-6 2 L-4 -3 L-2 1Z',cream,.84);
    fill('M-17 5 Q-11 7 -2 3 L-7 6 L-13 7Z','#de8e56');
  }
  function muzzle(c,ally,dead){
    const {fill,edge,oval,g}=inks(c);
    if(ally){
      fill('M-17 -2 Q-16 -12 -6 -13 L4 -12 L10 -6 L9 4 L3 9 L-7 9 L-15 6Z',g(-11,-9,1,9,sun,olive,moss,slate),1.55);
      fill('M-16 -2 Q-13 -13 -3 -12 L5 -10 L7 -7 L0 -3 L-5 -2Z',olive);
      fill('M-15 -6 L-11 -10 L-3 -12 L3 -10 L-7 -9Z',sun);
      fill('M-21 -10 L-4 -7 L1 -4 L-4 2 L-18 1 L-22 -4Z',g(-16,-9,-15,0,blue,steel,slate),1.35);
      fill('M-20 -8 L-5 -6 L-2 -4 L-5 .3 L-17 -.5 L-20 -4Z',smoke);
      fill('M-19 -7 L-5 -5 L-4 -4 L-6 -1 L-17 -2Z',g(-13,-6,-13,-1,smoke,'#1ad9f8','#a6fffd'));
      fill('M-15 -6 L-9 -5 L-11 -2 L-17 -3Z','#e7ffff');
      fill('M-24 0 L-17 -1.5 L-9 1 L-5 4 L-11 6 L-23 5Z',g(-15,-1,-15,5,glass,blue,steel),1.3);
      fill('M-22 0 L-17 -.6 L-10 2 L-16 2 L-22 1Z',glass);
      fill('M-22 5 L-18 5 L-20 8Z M-16 5 L-12 5 L-13 7.6Z',glass,1);
      fill('M-3 .5 L4 -6 L9 -4 L6 4 L-2 7 L-6 4Z',g(3,-4,-1,6,'#ccc957',olive,moss,slate),1.2);
      fill('M-3 4 L6 -3 L5 3 L0 6Z',moss);
      oval(4,-2,2.1,2.1,ink);oval(4,-2,1.14,1.14,led);
      edge('M-19 -9 L-7 -7 M-8 -3 L-7 -4 M0 3 L3 0',glass,.72);
      edge('M-24 .5 L-21 .5 L-21 4 L-23.5 4Z M-17 1 L-16 3',ink,1.45);
      return;
    }
    // Broad forehead and masseter. The snout projects past the far eye,
    // leaving a narrow sliver of it visible in three-quarter profile.
    fill('M-17 -1 Q-19 -14 -5 -15 Q2 -16 7 -11 L12 -8 L10 -7 L13 -5 L9 -4 L10 -.5 L7 6 L8 7 L2 8 L-2 11 L-8 7 L-15 6Z',g(-9,-14,0,8,'#ffc157',fur,mane,saddle),1.7);
    fill('M-16 -1 C-18 -9 -12 -14 -5 -14 L4 -12 L0 -7 L-6 .5 L-10 1Z',g(-12,-12,-6,-2,'#fea12d',fur,mane));
    fill('M-15 -7 Q-12 -14 -5 -14 L-1 -12 L-8 -11 L-12 -7Z',gold);
    fill('M-10 -12 L-6 -14 L-3 -13 L-7 -12Z',sun);
    fill('M-1 1 L9 -5 L7 0 L9 -.5 L5 3 L6 5 L0 8 L-3 7 L-2 4Z',saddle);
    fill('M-6 1 Q0 3 5 -1 L1 3 L3 3 L-1 5Z',g(0,0,2,5,gold,'#e58048',fur));
    if(dead){
      edge('M-12 -6 L-5 -1 M-12 -1 L-5 -7 M-17 -6 L-14 -2 M-14 -6 L-17 -2',ink,1.65);
    }else{
      oval(-16,-4,3.8,4.35,ink);
      oval(-16,-4,2.7,3.2,'#ef6525');oval(-16.5,-4,1.8,2,cream);
      oval(-17.2,-4,.83,1.23,dark);
      fill('M-14 -4 Q-8 -5 -2 -11 Q4 -8 .5 -2 Q-4 3 -11 -.2Z',saddle,1.5);
      fill('M-13 -4 Q-7 -6 -2 -10 C2 -7 -1 .9 -7 -.1 Q-12 -.4 -13 -4Z',g(-8,-9,-6,-.2,'#922336','#ff7219','#ffb825'));
      fill('M-12 -4 L-3 -8 C-2 -3 -6 -1 -9 -1.5Z',g(-9,-6,-6,-1,'#ffb929','#fffbbe',sun));
      oval(-9.6,-3.6,1.47,1.88,ink);oval(-9.81,-4.1,.42,.53,cream);
      edge('M-20 -8 L-14 -4 Q-7 -6 -2 -11',ink,1.55);
      fill('M-15 -6 L-10 -9 L-11 -7 L-6 -8 L-12 -5Z',gold);
    }
    fill('M-24 1 Q-12 -4 -6 1 L-1 .4 Q-1 5 -4 7 L-19 6Z',dark,1.34);
    fill('M-22 3 L-18 4 L-20 8Z M-17 3 L-13 3 L-14 6.7Z M-11 3 L-6 2 L-8 9Z',cream,.91);
    fill('M-25 1 L-18 -2 Q-12 -3 -8 -.4 L-5 2 L-9 2 Q-14 1 -19 4Z',g(-18,-2,-13,4,cream,'#f09a34',fur),1.18);
    fill('M-23 1 Q-15 -3 -11 0 L-15 0 L-19 2Z',sun);
    edge('M-1 1 L2 0 M-1 6 L2 5 M-12 -11 L-10 -12','#fba754',.72);
    fill('M-26 1 Q-24 -2 -20 -.4 L-19 2 L-23 5 L-26 3Z',dark,1.1);
    edge('M-25 1 L-22 .4',glass,.9);
    oval(-16.6,.8,.72,.72,ink);oval(-13,.05,.6,.6,ink);
  }

  // Four pieces per limb, numbered from the far hind leg to the near
  // foreleg. The page is immutable. A running pack of hounds shares both
  // texture and materials, including the hit flash.
  const TAIL=16,BODY=17,NECK=18,EAR=19,CHIN=20,FACE=21,CLOSED=22,TIP=23;
  const pages=[];
  function atlas(ally){
    const type=ally?1:0;
    if(pages[type])return pages[type];
    const page=document.createElement('canvas'),parts=[];
    const d=4,gap=6;
    const add=(id,x0,y0,x1,y1,paint)=>parts.push({id,x0,y0,x1,y1,w:(x1-x0)*d,h:(y1-y0)*d,paint});
    add(TAIL,-7,-9,42,19,c=>tail(c,ally));
    add(BODY,-21,-21,56,20,c=>trunk(c,ally));
    add(NECK,-5,-19,29,20,c=>collar(c,ally));
    add(EAR,-12,-14,8,7,c=>ear(c,ally,true));
    add(CHIN,-22,-7,7,10,c=>jaw(c,ally));
    add(FACE,-28,-18,16,13,c=>muzzle(c,ally,false));
    if(!ally)add(CLOSED,-28,-18,16,13,c=>muzzle(c,false,true));
    add(TIP,-8,-14,14,9,c=>ear(c,ally,false));
    for(let i=0;i<4;i++){
      const front=!!(i%2),near=i>=2;
      add(i*4,-15,-14,15,23,c=>thigh(c,ally,front,near));
      add(i*4+1,-7,-6,7,23,c=>shank(c,ally,near));
      add(i*4+2,-5,-5,5,12,c=>heel(c,ally,near));
      add(i*4+3,-11,-7,6,5,c=>paw(c,ally,near));
    }
    // Widths fit complete shelves of the current artwork. The live
    // and closed-eyed hound share the same page and the same UV grid.
    page.width=ally?528:536;
    let x=gap,y=gap,rowH=0;
    parts.sort((a,b)=>b.h-a.h);
    for(const part of parts){
      if(x+part.w+gap>page.width){x=gap;y+=rowH+2*gap;rowH=0;}
      part.u=x;part.v=y;
      x+=part.w+2*gap;
      rowH=max(rowH,part.h);
    }
    page.height=y+rowH+gap;
    const g=page.getContext('2d');
    g.lineJoin=g.lineCap='round';
    const pieces=[];
    for(const part of parts){
      const {id,u,v,w,h,x0,y0,x1,y1}=part;
      g.setTransform(d,0,0,d,u-x0*d,v-y0*d);
      part.paint(g);
      pieces[id]={u,v,w,h,x0,y0,x1,y1,
        uv:[u/page.width,1-v/page.height,(u+w)/page.width,1-(v+h)/page.height]};
    }
    const art={page,pieces,key:ally?'canine_companion':'canine_hound',create:()=>surface(art)};
    return pages[type]=art;
  }
  function frame(art){
    // Each pooled slot owns only its transforms. None are shared with a
    // different animal or with the saved pose used to start a fall.
    const pieces=art.pieces.map(p=>({...p}));
    // Both eye states occupy the same draw slot.
    const nodes=Array.from({length:23},()=>[0,0,0,0]);
    return {art,key:art.key,pieces,nodes};
  }
  function arrange(r,p,ally){
    let idx=0;
    function put(id,x,y,angle,sx=1,sy=1){
      const node=r.nodes[idx++];
      node[0]=id;node[1]=x;node[2]=y;node[3]=angle;
      const source=r.art.pieces[id],rect=r.pieces[id];
      rect.x0=source.x0*sx;rect.x1=source.x1*sx;
      rect.y0=source.y0*sy;rect.y1=source.y1*sy;
    }
    function limb(id,a,b,rest){
      const x=b[0]-a[0],y=b[1]-a[1];
      put(id,a[0],a[1],atan2(-x,y),1,max(.07,hypot(x,y)/rest));
    }
    function leg(i){
      const {root,joint,wrist,paw}=p.legs[i],k=4*i;
      // The short connecting pieces tuck behind the overlap in the
      // shoulder. Preserve toe rotation separately from the wrist.
      limb(k+2,wrist,paw,9);
      limb(k+1,joint,wrist,18);
      limb(k,root,joint,16);
      put(k+3,paw[0],paw[1],paw[2]);
    }
    const [hx,hy,tilt]=p.head,[cx,cy]=p.chest,[px,py]=p.hip;
    const co=cos(tilt),si=sin(tilt);
    function face(id,x,y,a=0){
      put(id,hx+x*co-y*si,hy+x*si+y*co,tilt+a);
    }
    // The base follows the pelvis. The tip trails the second half of a
    // stride, then comes to rest behind the haunch as the animal falls.
    put(TAIL,px+5,py-3,.04-.61*p.tail-.19*p.death);
    leg(0);leg(1);
    put(BODY,cx,cy,atan2(py-cy,px-cx),hypot(px-cx,py-cy)/38,1+.019*p.arch-.14*p.death);
    leg(2);leg(3);
    const reach=hypot(cx-hx,cy-hy);
    put(NECK,hx,hy,atan2(cy-hy,cx-hx),min(1.24,max(.89,reach/20)),1-.24*p.death);
    face(EAR,-9,-10,.68*p.ears);
    face(CHIN,-4.5,4.5,-p.jaw+.095);
    face(!ally&&p.death>=.42?CLOSED:FACE,0,0);
    face(TIP,1,-10,.92*p.ears);
  }

  const preview=[];
  function draw(g,p,ally=false){
    const index=ally?1:0;
    const r=preview[index]??=frame(atlas(ally));
    arrange(r,p,ally);
    for(const [id,x,y,angle] of r.nodes){
      const a=r.pieces[id];
      g.save();g.translate(x,y);g.rotate(angle);
      g.drawImage(r.art.page,a.u,a.v,a.w,a.h,a.x0,a.y0,a.x1-a.x0,a.y1-a.y0);
      g.restore();
    }
  }

  function surface(art){
    const rig=frame(art);
    art.materials??=global.Walker2D.makeInkAtlas(art.page);
    const geo=global.Walker2D.geometry(rig.nodes.length);
    const root=new global.THREE.Mesh(geo,art.materials.mat);
    root.frustumCulled=false;
    return {root,rig};
  }
  function queue(puppets,sp,o,ally=false){
    const art=atlas(ally);
    const rec=puppets._acquire(art.key,art.create);
    if(!rec)return;
    const {root,rig}=rec;
    if(!o.settledBody||rec.settled!==o.settledBody){
      const pose=motion.sample(o,ally);
      if(o.actor)o.actor._paintedPose=pose;
      arrange(rig,pose,ally);
      global.Walker2D.update(root.geometry,rig,rig.nodes);
      rec.settled=o.settledBody||null;
    }
    root.material=o.useWhite?art.materials.flash:art.materials.mat;
    const scale=ally?motion.companionScale:o.actor?.railJump?.scale||o.actor?.roadScale||o.fallen?.roadScale||1;
    root.userData.floorOffset=o.actor?.floorOffset||o.fallen?.floorOffset||0;
    root.scale.set((o.flipX||1)*scale,scale,1);
    root.position.set(o.x-(sp._cameraX||0),sp.viewH-o.y-(o.riseFrac||0)*70,0);
    root.rotation.z=-(o.launchRot||0);
    root.renderOrder=(o.zOrder!==undefined?100+o.zOrder:120+(++sp._drawSeq))*30+9;
  }
  global.Canine2D={queue,draw,stride:motion.stride,companionStride:motion.stride*motion.companionScale};
})(window);
