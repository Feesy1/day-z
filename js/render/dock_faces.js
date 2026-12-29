(function(global){
  'use strict';
  // Registration is in the portrait's drawing space. The hinge and eye
  // socket are different points, so a bite cannot move the aiming point.
  const scale=.3496, eye=[88,99], hinge=[113,128];
  const ink='#0b0810',plum='#412438',warm='#ffda65',cream='#fff0c8';
  // Key, colour, turned plane and core shadow. The warm harbour light
  // follows the outside curve only and never surrounds the silhouette.
  const skin=[
    ['#fbe4a4','#c4b989','#747161','#494255'],
    ['#ffedab','#c7c795','#777f71','#4a4659'],
    ['#ffdfa1','#cfab82','#946259','#533949'],
    ['#ffe48e','#dfb16e','#9b6b51','#51394a'],
    ['#fff0c7','#c5d5ba','#7e9291','#474460']
  ];
  function pens(c){
    c.lineJoin='round';c.lineCap='round';
    function paint(d,fill,weight=0,col=ink){
      const shape=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(shape);}
      if(weight){c.lineWidth=weight;c.strokeStyle=col;c.stroke(shape);}
      return shape;
    }
    const line=(d,col=ink,w=1.8)=>paint(d,null,w,col);
    // Flat colour bands hold up when a sleeve is only a few pixels wide.
    function wash(x,y,a,b,...colors){
      const g=c.createLinearGradient(x,y,a,b);
      const n=colors.length;
      colors.forEach((v,i)=>{
        if(i)g.addColorStop((i+.04)/n,v);
        if(i<n-1)g.addColorStop((i+.96)/n,v);
      });
      return g;
    }
    function spot(x,y,rX,rY,col){
      c.fillStyle=col;c.beginPath();c.ellipse(x,y,rX,rY,0,0,2*Math.PI);c.fill();
    }
    return {paint,line,wash,spot};
  }
  // One egg-shaped eyeball seen from two angles. The second lid hides
  // the top of the eye during a scowl. Keep the pupil full size on phones.
  function eyeBall(c,x,y,rx,ry,r,lit='#ffab32',iris='#fff398',pupil=-.32,shade='#d85420'){
    const {spot}=pens(c);
    c.save();c.translate(x,y);c.rotate(r);
    spot(0,0,rx+4.4,ry+4.5,ink);
    spot(0,0,rx,ry,shade);
    spot(-rx*.032,-ry*.05,rx*.98,ry*.95,lit);
    spot(-rx*.109,-ry*.065,rx*.836,ry*.88,iris);
    spot(-rx*.267,-ry*.075,rx*.704,ry*.714,'#fff4bf');
    const rad=Math.min(rx,ry);
    spot(rx*pupil,-ry*.06,Math.max(3,rad*.244),Math.max(4,rad*.307),'#221525');
    if(rad>19)spot(rx*pupil-2,-ry*.267,1.4,1.6,'#fff5b0');
    c.restore();
  }

  // Paint relative to the eye socket. The lower teeth follow the jaw
  // hinge throughout the wind-up, bite, recoil and ragdoll fall.
  function foreman(c){
    const {p,l,e,g}=global.FieldArt.pen(c),edge='#0b0710';
    p('M-59 -11Q-65 -41 -26 -58Q31 -70 37 -19L30 20Q18 48 -28 58L-50 36L-60 15Z',g(-48,-34,8,38,'#f8cb70','#c3ae78','#756c59','#383140'),3.6,edge);
    p('M-59 -10L-54 -29L-19 -47L-2 -38L4 -21L2 -4Q-10 15 -30 16L-43 29L-51 16Z',g(-41,-34,-32,7,'#675d52','#c5af76','#ffe690'));
    p('M-61 -3L-56 -21L-53 -22L-55 -7L-44 -1L-47 1Z','#ffe195');
    p('M-2 -15Q13 6 -3 21L-12 30L-23 24L-33 28L-32 17Z','#5a2430');
    p('M2 -27Q4 -16 13 -10L13 7L5 24L-1 23L6 4L5 -12Z','#70684e');
    p('M-37 1Q-22 -20 -7 -20Q14 -10 -1 12Q-20 29 -36 8Z',g(-34,-8,0,18,'#392432','#211520','#7d3740'),2.1,edge);
    p('M-62 0Q-67 18 -52 27Q-43 27 -42 8Z','#781f1c',3,edge);
    p('M-60 1Q-64 18 -52 23Q-47 24 -43 9Z','#ffba39');
    p('M-59 3Q-62 16 -51 20L-46 8Z',g(-58,3,-53,19,'#ffec93','#fff6cd','#ffe096'));
    e(-52.3,12.4,1.91,2.35,edge);
    p('M-34 2C-27 -5 -6 -21 0 -4C4 11 -24 23 -34 6Z',g(-23,-8,-9,15,'#fff479','#ffd251','#f47915','#ce3410'),2.65,'#31151b');
    p('M-33 2L-18 -8Q-4 -15 -3 -2Q-4 11 -21 12Q-31 11 -33 2Z',g(-28,0,-7,6,'#fff7cf','#ffef9f','#ffca41'));
    p('M-28 1L-14 -7Q-5 -9 -6 -2Q-8 -7 -16 -4L-24 2L-30 5Z','#fff2bd');
    e(-22.8,4.35,2.45,3.04,edge);
    p('M-42 2Q-40 14 -55 31L-49 35L-37 32L-5 26L1 9Q-9 24 -26 18Q-35 15 -38 1Z',g(-46,20,-5,26,'#f0ce84','#bbad7b','#8b835e'));
    p('M-45 2L-40 8L-31 10L-35 17L-51 30L-45 20L-42 11Z','#ffe794');
    p('M0 8L6 3L3 21L-1 18L-9 34L-11 27L-17 23L-7 17L-4 12L-5 18Z','#982c36');
    p('M-65 2Q-63 -7 -57 -6L-44 0L-45 5L-57 2Z',g(-56,-8,-59,3,'#ffa035','#803427','#371324'),2.6,edge);
    p('M-59 -7L-56 -17L-52 -21L-54 -12L-46 -10L-42 -5Z','#ffe39b');
    p('M-52 -6L-46 -6L-43 -4L-44 0Z','#e7b961');
    p('M-52 -20L-40 -28L-41 -21L-37 -21L-39 -16L-41 -19L-49 -14Z','#86755b');
    p('M-39 -6L-36 -2C-29 -2 -9 -34 4 -13L-7 -15Q-14 -15 -31 2Q-40 6 -39 -6Z',g(-19,-19,-11,-11,'#472233','#25101b','#120c17'),1.85,edge);
    l('M-37 -6Q-13 -27 -3 -17','#c6b383',2.2);
    p('M-43 23L-40 17L-37 23L-43 24ZM-36 18L-33 17L-30 21L-35 22Z',edge,1.67,edge);
    l('M-43 13Q-46 25 -53 29L-51 36',edge,2.8);
    p('M-34 7Q-29 14 -14 14Q-1 10 2 0L3 5Q-4 23 -26 18Z','#6a5a46');
    l('M-28 15Q-10 21 1 3','#25111a',2.4);
    l('M-20 20Q-5 20 4 5','#c6bd83',2.7);
    p('M-55 32Q-33 24 -19 22C-1 19 9 39 -11 48L-38 57L-45 49L-46 40Z','#1d0911',3.3,edge);
    p('M-51 33L-44 31L-42 37L-48 40Z M-41 30L-33 28L-30 34L-38 37Z M-28 27L-21 25L-18 30L-25 33Z','#ffdd98',1.8,edge);
    p('M-15 29Q-10 25 -6 28L-8 33L-12 34Z','#702128');
    e(-11.5,30,2.55,2.2,'#d33e29');
    p('M3 -45L35 -27L31 -5L18 11L15 -9Q-1 -18 3 -45Z','#260f20',2.7,edge);
    p('M23 6Q32 -28 49 -11Q61 5 39 20Q28 27 21 18Z',g(30,-11,47,13,'#dfc384','#948660','#5f5c53','#463d44'),3.4,edge);
    p('M24 5Q32 -20 46 -10L49 -3Q41 -15 24 5Z','#e7c675');
    p('M30 11Q28 1 39 -3Q46 -5 45 4Q34 1 38 8L34 13L33 11Z','#29121b',1.95,edge);
    p('M26 8Q28 -10 42 -10L47 -8Q38 -10 33 -2L28 7Z','#c6bd85');
    p('M29 5Q37 -4 40 -1Q36 -1 36 4L38 8L34 11L33 8L29 10Z','#170e1a');
    p('M12 9L22 4L21 18L13 24L3 30L7 22L5 17Z','#575751');
    p('M-3 -18L5 -12L7 -9L10 8L14 12L9 16L4 13L3 6L5 2Z','#635950');
    p('M7 2L5 9L0 18L-8 22L-4 30L3 21L11 15L19 12L12 12L8 9L7 5Z','#732034');
    p('M16 12L22 7L23 10L26 10L24 15L20 16L18 22L-3 31L3 25L6 19Z','#605850');
    p('M24 8L30 -5L34 -7L30 0L28 9L26 12Z','#af9f76');
    p('M33 12Q33 5 38 6L38 8L35 11L40 10L37 13Z','#1d1019');
    c.save();c.translate(1.7,-2.25);hairline(c);c.restore();
  }
  function foremanJaw(c){
    const {p,l,g}=global.FieldArt.pen(c),edge='#0b0710';
    p('M-64 20Q-48 29 -25 11L-14 20L-41 39L-58 35Z','#1e0813',2,edge);
    p('M-53 34Q-49 14 -28 15L-24 23L-41 27Z','#ac1b2f');
    p('M-48 21Q-42 17 -38 18L-40 22L-46 25Z','#e74637');
    p('M-58 32L-58 24L-51 22L-47 29ZM-44 28L-44 22L-40 19L-35 22L-35 25ZM-33 20L-32 16L-28 14L-25 16L-25 20L-28 23Z','#ffe8b7',1.75,edge);
    p('M-65 31C-54 33 -38 31 -24 20Q-16 13 -16 4L-11 -9L3 -13L3 1Q2 21 -27 36Q-50 49 -62 44Q-68 41 -65 31Z',g(-64,34,-8,17,'#edc679','#bdb77e','#8d805e','#595842'),3.65,edge);
    p('M-16 7Q-12 3 -10 -4L-9 0L-1 -6L-1 8Q-6 14 -17 22L-15 16Z','#858467');
    p('M-17 4L-13 -6L-7 -11L-2 -12L2 -12Q6 10 -16 22L-9 7L-12 11Z','#635e50');
    p('M-13 6L-9 -3L-2 -10L-5 5L-10 14Z','#7e785e');
    p('M-17 -4L-7 -12L-7 -9L-12 -4L-16 -1Z','#692235');
    p('M-15 11L-12 12L-17 23L-38 36L-55 40Q-31 31 -22 22Z','#beb782');
    p('M-37 34L-19 25L-10 15L1 3Q-6 23 -37 36Z','#575a50');
    p('M-63 33L-49 34L-60 35L-58 43L-63 41Z','#ffd574');
    p('M-57 43Q-29 37 -9 18L-13 25L-28 35L-45 42Z','#46474a');
    l('M-60 34Q-44 36 -26 23','#f1dc99',2.2);
  }
  function watchman(c){
    const {p,l,g,e}=global.FieldArt.pen(c),edge='#06050a';
    const {bright,light,plane,shadow}=quaySkin;
    c.save();c.translate(1,-.8);
    p('M-51 26L-57 8Q-66 -17 -53 -34C-42 -55 0 -63 24 -41Q45 -24 34 8L24 25L10 37L-17 42L-47 37Z',g(-58,-30,10,26,light,plane,shadow),4,edge);
    p('M-53 18Q-63 2 -53 -12L-33 -26L8 -34Q6 -16 18 -12L15 0L10 16L7 29L-14 40L-47 34Z',g(-47,-11,-16,27,plane,light,light,plane));
    p('M-50 7L-46 -15L-38 -19L-29 -2L-15 5L-28 15L-31 31L-49 32Z',bright);
    p('M-55 -11L-43 -9L-40 -7L-51 -6L-57 -5Z','#f4be63');
    p('M-26 20L-11 20L3 15L11 7L14 -4L10 18L7 23L-4 27Z','#69333e');
    p('M-54 -6Q-44 -8 -40 -1L-37 9L-40 19Q-54 27 -59 8Z','#613321',3,edge);
    p('M-36 -2Q-34 -8 -22 -14Q-9 -22 2 -13L6 -6Q6 16 -13 18Q-29 19 -32 10Z','#3d202d',2.45,'#24101a');
    p('M-27 13L-6 10L7 -4Q4 14 -6 15Q-21 20 -27 13Z','#893224');
    // Charge-lit irises. The smaller pupil stays inside the eye at an angle.
    function eye(x,y,rx,ry,r,dx){
      c.save();c.translate(x,y);c.rotate(r);
      e(0,0,rx+2.35,ry+2.2,'#1b0c12');
      e(0,0,rx,ry,g(-rx,0,rx,0,'#ffb129','#f7851f','#cf501c'));
      e(-1,-1,rx-1.65,ry-2.1,g(0,-ry,0,ry,'#ffb92b','#ffdb71','#ef8619'));
      e(-rx*.22,-.91,rx*.72,ry*.76,g(-rx,-3,rx*.52,ry*.34,'#ffebac','#fff4ba','#ffc639'));
      e(dx,rx<10?.42:-2.1,rx<10?1.88:2.86,ry<11?2.34:3.22,'#140911');
      c.restore();
    }
    eye(-51.2,6.9,7.75,9.55,-.25,.42);
    eye(-12.5,-.35,14.95,12.12,-.38,-6.55);
    p('M-43 -2Q-42 12 -51 22L-54 27Q-56 34 -47 31L-27 26Q-1 24 3 31L10 15Q-27 25 -31 8L-35 3Z',g(-56,15,-26,20,bright,light,plane));
    l('M-42 9L-52 23Q-56 26 -51 32',edge,2.7);
    p('M-50 24Q-43 18 -42 12L-39 14L-43 26Z',bright);
    p('M-43 23Q-43 18 -40 16L-37 23ZM-36 17Q-36 13 -33 15L-29 20L-34 21Z',edge,.95,edge);
    p('M-57 -6L-55 -17L-14 -25L-34 -4L-38 2Z',g(-41,-19,-38,3,'#383740','#817c69','#aea281'));
    p('M-56 -4L-54 -9L-49 -9L-39 -2L-39 1L-51 -4L-57 -2ZM-36 -7Q-25 -14 -15 -19Q-8 -24 0 -22L4 -17Q-4 -20 -10 -16L-32 0Z','#201521',2.1,edge);
    p('M-38 -10Q-19 -27 -3 -22Q-15 -19 -25 -10L-35 -5Z','#88917e');
    p('M-34 -8Q-28 -11 -17 -19L-11 -19L-29 -6L-34 -5Z','#a49d83');
    p('M-6 -20L2 -22L11 -19L12 -7L6 -16Z','#585969');
    p('M-49 -7L-42 -6L-37 -3L-40 -12L-48 -13Z','#6c6464');
    p('M-28 15Q-7 23 5 5Q2 14 -5 19L6 17L-4 23L-8 22L-7 26Z','#a7aa78');
    l('M-24 16Q-8 21 3 10','#211516',1.9);
    p('M-50.5 32Q-33 26 -15 23.2Q2 21 2 37Q1 42 -35 46L-36 40Q-49 42 -50.5 32Z','#150710',2.45,'#0e0710');
    p('M-46.23 33.44L-40.23 32.44L-38.23 38.44L-44.23 39.44Z M-38.23 31.44L-30.23 29.44L-28.23 35.44L-35.23 37.44Z M-27.23 28.44L-20.23 27.44L-21.23 32.44L-25.23 34.44Z','#ffe7ad',1.72,edge);
    p('M-19.23 27.44Q-13.23 25.44 -11.23 28.44Q-14.23 35.44 -18.23 32.44Z','#d43929',1.45,'#1c0814');
    p('M-10.23 19.44Q2.77 15.44 7.77 6.44L11.77 3.44L7.77 19.44L4.77 25.44L1.77 32.44L-2.23 24.44L-6.23 22.44Z','#844151');
    p('M-6.23 37.44Q-6.23 31.44 -1.23 34.44L0.77 37.44L-4.23 40.44Z','#650e21');
    p('M9 -30L43 -24L42 -7L24 10L17 23L14 17L14 -11L8 -17Z','#331324',3.25,edge);
    p('M19 -4Q27 -17 38 -14L26 4L20 14Z','#290c1a');
    p('M22 5C25 -10 42 -20 51 -5Q60 12 38 22Q29 26 23 19Z',g(26,-2,49,21,light,plane,shadow),3.7,edge);
    p('M23 7Q28 -12 42 -9Q50 -6 50 0Q35 -10 23 7Z','#c7c498');
    p('M29 12Q30 -2 41 -3Q48 -2 46 5Q42 2 38 5Q45 13 32 15L35 11Z',edge);
    p('M35 10Q38 7 39 10L38 13L35 14Z','#6e4141');
    p('M22 5Q28 -13 43 -10L47 -8Q33 -10 24 9L23 14L18 17L20 13Z','#aaa881');
    p('M8 5L13 1L11 14L7 18L4 20L-2 17Q4 14 8 5Z','#782f41');
    c.restore();
  }
  const quaySkin={bright:'#ffe799',light:'#c0bd91',plane:'#6a6d57',shadow:'#3a3845'};
  function hairline(c){
    const {p,l,g}=global.FieldArt.pen(c);
    p('M-77 -10Q-74 -29 -56 -43L-73 -40Q-63 -51 -47 -55L-55 -60Q-41 -64 -27 -61L-33 -66Q-25 -66 -18 -62Q-4 -74 11 -74L4 -66L20 -71L20 -61L36 -61L29 -57Q43 -56 51 -47L37 -45L46 -32L38 -34L42 -16L33 -14Q25 -9 22 5L15 7L16 -16Q4 -20 3 -32L-20 -23L-14 -36L-45 -15L-41 -29Z',g(-15,-63,3,-23,'#893141','#4d213e','#2d142e','#1c1122'),3.7,'#06040e');
    p('M-71 -20Q-66 -38 -48 -45L-62 -44L-37 -56L-46 -60L-25 -57L-28 -62L-18 -58Q-11 -67 4 -70L-7 -59L16 -67L12 -58L27 -59L20 -55L43 -49L23 -48L34 -39L17 -47L21 -37L7 -47L-13 -41L-8 -49L-36 -29L-33 -40Z',g(-33,-61,-20,-27,'#ed7341','#973743','#4c1a35'));
    p('M-73 -17Q-68 -38 -50 -43L-63 -43L-39 -56L-47 -60L-19 -57L-13 -63L3 -71Q-13 -55 -13 -50L-21 -53L-45 -48L-38 -48Q-55 -42 -73 -17Z','#ff9341');
    p('M-74 -17Q-65 -36 -50 -41L-46 -44L-60 -44L-36 -52L-40 -58L-19 -56L-3 -67L-16 -54L-25 -55L-47 -48L-41 -48Q-60 -41 -74 -17Z','#ffd04d');
    p('M-64 -34L-51 -47L-34 -54L-42 -57L-19 -55L-4 -65L-12 -52Q-33 -52 -49 -34L-43 -43Z',g(-39,-58,-19,-41,'#c96145','#a73f46','#5a243b'));
    p('M-14 -53Q-9 -63 1 -67L-6 -58L15 -66L10 -57L22 -56L4 -54L-20 -44Z',g(-14,-63,12,-49,'#bd5956','#89405a','#602542'));
    p('M-38 -30L-9 -52L-13 -42L-8 -44L-25 -33L-21 -39Z','#210d20');
    p('M-13 -45L16 -57L10 -53L18 -46L26 -43L21 -45L27 -35L16 -48L10 -50Z','#5d2848');
    p('M37 -42L41 -37L38 -37L43 -32L36 -34L38 -22Z M27 -24L34 -31L33 -17L26 -11Z','#1b1025');
    p('M29 -54L42 -50L32 -51L40 -49L28 -49L23 -52Z','#692b46');
    p('M-71 -26Q-56 -48 -45 -45L-55 -41L-42 -43L-60 -34L-70 -18Z','#e98839');
    l('M-69 -27Q-56 -43 -48 -42M-61 -45L-42 -51M-25 -59L-17 -57L-7 -65','#ffd867',1.8);
    p('M-43 -19Q-39 -38 -19 -47L-27 -39L-16 -44Q-29 -37 -43 -19Z',g(-32,-42,-37,-20,'#a54048','#713042','#37162e'));
    p('M-18 -26L-9 -44L1 -49L-8 -38L13 -48L5 -40L-1 -37Z',g(7,-41,-8,-30,'#512043','#281527'));
    p('M-52 -32L-34 -39L-43 -31L-40 -35L-54 -28Z M-18 -56Q-7 -69 8 -71Q-7 -61 -8 -57Z','#db6948');
    l('M-41 -24L-38 -33L-35 -35M-20 -29L-15 -39M34 -24L34 -31','#71384f',1.38);
    p('M-39 -28Q-35 -43 -16 -49Q-35 -38 -39 -28Z','#9f4b51');
    l('M-7 -42L2 -47L11 -48','#441c38',1.8);
    p('M-69 -25Q-57 -44 -38 -45L-49 -41L-53 -41Z M-51 -58L-29 -56L-41 -55Z M-21 -56Q-9 -68 4 -70L-7 -64L-16 -55Z','#ffbf48');
    p('M-28 -52L-15 -51L-28 -47L-34 -42Z M-12 -54L11 -64L5 -58Z','#e8794b');
  }
  function lower(c){
    const {p,l,g}=global.FieldArt.pen(c),edge='#060407';
    const {bright,light,plane,shadow}=quaySkin;
    p('M-54 34L-54 20Q-45 16 -29 15L-17 12L-13 22Q-25 31 -45 35Z','#110610',2,edge);
    p('M-47 28Q-51 17 -37 19Q-19 7 -20 17L-41 30Z','#800d23');
    p('M-56 29Q-59 22 -54 21Q-49 21 -46 29Z M-43 27Q-45 20 -40 20L-34 25Z M-31 24L-31 18Q-31 13 -26 14L-21 19Z','#ffe8aa',1.85,edge);
    p('M-61 33Q-64 28 -60 27L-56 29Q-39 33 -19 19Q-15 14 -19 9L-20 3L-12 -4L1 -14Q14 -1 0 17Q-13 28 -33 40Q-45 47 -57 44Q-64 43 -61 33Z',g(-54,32,-4,6,light,light,plane,shadow),3.7,edge);
    p('M-18 2Q-12 7 -13 14Q-14 3 -23 -1L-14 -4L-6 -11L-9 -3L-13 3Z','#884051');
    p('M-18 1Q-15 4 -14 10L-15 1L-9 -3L-13 -3Z','#ab6160');
    p('M-22 0Q-15 2 -16 13Q-18 20 -39 24L-21 17Q-12 6 -29 1Z','#180911');
    p('M-25 16L-25 11Q-19 8 -19 15L-22 18Z','#680923');
    p('M-11 0Q-5 -2 -1 -9L2 -8L1 1Q-3 14 -11 18L-12 9Z','#8a916f');
    p('M-44 42Q-20 28 -14 16L-13 21L-4 16Q-11 22 -24 31L-37 40Z','#6d7160');
    p('M-59 29Q-43 33 -24 21Q-38 32 -57 33L-56 40L-60 40L-59 36Z',bright);
    l('M-60 30L-59 39L-56 41','#f8b149',2.2);
  }
  // Shift the angle and mouth corner of each skull inside a common neck.
  function features(c,n){
    if(n===0||n===1){
      c.save();c.translate(...eye);c.scale(1.34,1.34);c.rotate(n===1?.005:.016);
      if(n===0){
        c.translate(-3.1,2.4);c.scale(.98,.988);foreman(c);
      }else{
        watchman(c);global.WorkerVariants.accessories(c,n);
      }
      c.restore();return;
    }
    const {paint,line,spot}=pens(c),[lit,flesh,shade,dark]=skin[n];
    const bald=n===3,old=n===4;
    // The cranium, zygomatic arch and temple wrap around the near ear.
    const skull=[
      'M30 119 Q10 91 23 62 Q38 25 89 27 C127 27 157 55 146 99 L137 132 Q130 154 102 161 L48 152 L27 139Z',
      'M30 116 L24 84 Q25 37 87 36 C133 32 154 55 145 95 L136 135 Q131 154 109 160 L45 153 L28 136Z',
      'M25 121 Q14 113 15 80 Q19 35 81 30 Q143 27 148 79 L135 134 Q122 156 91 160 L39 152 L25 140Z',
      'M22 124 Q8 109 11 76 C10 37 42 17 81 20 Q142 24 146 77 L137 128 Q128 159 99 161 L37 154 L21 134Z',
      'M26 121 Q20 103 18 76 Q21 25 84 26 C139 27 158 57 143 106 L133 140 Q118 166 81 161 L37 151 L26 138Z'
    ];
    paint(skull[n],flesh,6.1);
    paint('M30 103 Q20 72 44 43 Q74 29 111 42 L123 94 L102 102 Q80 79 48 104Z',shade);
    paint('M87 35 Q139 32 145 76 L137 124 L117 134 L106 144 L103 137 Q122 124 120 102 L109 70Z',dark);
    paint('M30 114 Q22 86 31 73 L56 60 L91 53 L116 69 L102 92 L69 117 L49 133Z',flesh);
    paint('M23 110 L27 81 L60 72 L53 103 L42 124 L27 132Z',lit);
    paint('M34 128 Q62 135 87 115 L111 115 L103 144 L44 150Z',shade);
    // Far socket is foreshortened. The two eyes do not share a stamp.
    if(n===2){
      paint('M14 102 Q27 89 45 102 L40 123 L21 122Z',dark,4.2);
      line('M19 111 Q29 117 39 111',ink,5);
    }else{
      eyeBall(c,bald?25:32,n===1?103:105,bald?14:13.6,n===1?16:14.5,.15);
    }
    // Deep orbit and the rim below the eye. One temple is badly sunken.
    paint('M53 100 Q75 68 103 73 Q122 85 108 112 Q96 130 71 124Z',dark);
    paint('M62 112 Q89 123 109 99 L114 112 L96 126 L99 120 Q75 130 62 112Z','#9b4635');
    const orb=[[81,97,24,17,-.37],[81,96,24,18,-.34],[80,96,23,15,-.15],
      [78,98,24,16,-.33],[82,96,22,18,-.21]][n];
    eyeBall(c,...orb,old?'#54cfdc':'#ffb024',old?'#c6fff7':'#fff696',n===1?-.427:-.36,old?'#2271a5':'#e45c1f');
    // A single, tapered brow replaces the old hairline marks on the face.
    const brow=[
      'M49 85 Q75 75 94 58 Q107 58 112 71 Q101 67 86 78 L59 96 Q52 99 49 85Z',
      'M46 81 L60 81 Q77 68 92 66 Q88 74 61 91 Q52 95 46 81Z',
      'M48 80 Q72 82 97 70 L109 77 L61 94 Q50 94 48 80Z',
      'M45 87 Q82 65 100 64 L108 69 Q84 71 58 96 Q47 97 45 87Z',
      'M50 81 Q71 64 85 68 L78 72 L105 70 L92 78 L75 78 Q54 96 50 81Z'
    ];
    paint(brow[n],old?'#f3eadc':ink,old?3.7:1.75);
    if(n!==1)paint(bald?'M10 80 L39 90 L40 100 L11 90Z':'M17 81 Q31 79 45 92 L41 99 L17 90Z',old?'#f7efda':ink,2.5);
    paint('M45 105 L58 128 L43 134 L29 131 L37 123Z',lit);
    paint('M43 116 Q48 122 42 127 L35 127Z M51 118 L57 126 L51 126Z',ink,1.5);
    paint('M32 137 Q54 132 81 131 Q111 130 106 151 L103 163 L52 171 L34 150Z','#2e1024',5.5);
    paint('M62 164 Q73 147 82 156 Q90 145 99 153 L95 162Z','#e44945');
    const teeth=[
      'M34 137 L47 135 L51 145 L41 149 L35 146Z M52 135 L61 134 L63 143 L55 144Z M73 133 L83 133 L86 144 L76 143Z',
      'M35 137 L45 136 L50 147 L41 149 L37 146Z M51 135 L63 134 L64 145 L54 146Z M75 133 L83 133 L87 141 L76 143Z',
      'M36 138 L48 136 L50 147 L40 146Z M54 136 L65 134 L61 142 L54 143Z M82 133 L93 135 L92 144 L85 143Z',
      'M34 136 L46 136 L51 149 L39 149Z M55 136 L68 133 L71 144 L56 147Z M76 133 L88 135 L86 142 L81 143Z',
      'M34 137 L44 136 L49 146 L39 147Z M67 134 L80 133 L79 144 L71 144Z'
    ];
    paint(teeth[n],cream,2.9);
    // Ragged ear and inner helix.
    paint('M124 99 Q143 66 161 89 Q177 110 147 129 Q135 135 125 124Z',shade,5.7);
    paint('M129 102 Q143 76 159 91 Q164 95 164 105 Q151 89 129 108Z',lit);
    paint('M129 112 Q137 92 152 98 Q160 105 151 113 Q148 106 143 110 Q150 121 134 121Z',ink);
    if(n===0||n===2)paint('M101 117 L114 107 L111 119 L116 115 L110 128 L106 123 L99 128Z','#aa4845');
    if(bald){
      paint('M14 78 Q12 34 68 23 Q104 18 129 45 Q103 36 83 46 L95 40 Q36 45 14 78Z',lit);
      paint('M34 58 Q54 44 77 51 Q54 49 34 58Z M46 68 Q63 54 93 54Z',shade,2.7,shade);
      paint('M95 26 L87 47 L97 41 L105 57 L103 43 L119 36Z','#b44238');
    }
    hair(c,n);
    if(n)global.WorkerVariants.accessories(c,n);
  }

  function hair(c,n){
    const {paint}=pens(c),old=n===4;
    // Each of the silhouettes reads as a different occupation from afar.
    if(n===3)return;
    if(n===1){
      paint('M112 60 L145 71 L142 90 L129 106 L120 92 L118 80Z','#352539',5);
      return;
    }
    const tones=old?['#fff8d5','#d1d1cb','#81819a','#434260']:n===2?['#ffc664','#d06537','#913040','#472037']:['#fc9151','#af4a49','#66304a','#311e38'];
    const [rim,tone,shade,dark]=tones;
    paint(n===2?'M9 74 L15 53 L8 36 L39 34 L32 17 L71 26 L80 7 L96 16 L123 7 L120 22 L157 22 L143 38 L166 43 L148 55 L156 81 L123 73 L107 55 L52 70Z':
      'M3 83 Q6 60 39 39 L16 42 Q29 29 59 23 L35 13 Q65 7 85 17 Q109 1 124 4 L117 16 L146 10 L142 23 L169 31 L149 38 L166 60 L149 57 L151 81 L133 92 L123 110 L120 84 L105 68 L99 50 L64 72 L72 53 Q52 65 37 81 L43 60Z',dark,6.1);
    paint('M9 75 Q25 49 51 39 L29 38 Q44 29 69 25 L48 16 Q68 12 86 21 Q101 9 118 8 L108 23 L142 14 L132 27 L156 32 L136 37 L143 47 L106 35 L92 43 L94 34 L71 52 L80 40 L44 58 L51 49Z',shade);
    paint('M9 75 Q25 49 51 39 L29 38 Q44 29 69 25 L48 16 Q68 12 86 21 Q101 9 118 8 L100 29 Q83 25 68 38 L74 32 L34 53Z',tone);
    paint('M12 69 L35 45 L50 39 L29 38 L66 24 L46 16 L79 18 L86 22 Q105 8 118 8 L85 35 L85 28 L55 34 L64 38Z',rim);
    paint('M15 64 L35 46 L54 39 L43 38 L70 25 L56 19 L84 23 L104 14 L86 29 L75 28 L52 35 L63 36Z',warm);
    if(old)paint('M111 56 L127 66 L132 85 L121 107 L115 83Z',tone);
  }

  function jaw(c,n){
    if(n===0||n===1){
      c.save();c.translate(...hinge);c.scale(1.34,1.34);c.rotate(n===1?.095:.109);
      if(n===0){
        c.translate(-3.1,2.4);c.scale(.98,.988);foremanJaw(c);
      }else lower(c);
      c.restore();return;
    }
    const {paint}=pens(c),[lit,flesh,shade,dark]=skin[n];
    // Mouth cavity overlaps the upper rim even at the widest wind-up.
    paint('M37 149 Q75 151 94 137 L111 130 L122 142 L112 168 L60 179 L37 164Z','#241020',1.8);
    paint('M52 167 Q66 146 81 153 Q86 146 97 149 L101 160 L73 170Z','#db3940');
    paint(n===4?'M54 165 L56 155 L65 153 L69 163Z M85 156 L86 146 L93 145 L96 153Z':
      'M49 172 L46 153 L57 152 L62 169Z M64 171 L65 151 L74 151 L79 169Z M88 159 L85 147 L93 145 L100 156Z',cream,2.6);
    c.save();c.translate(0,4);
    const chin=[
      'M35 162 Q94 164 108 130 L129 117 L132 131 Q122 168 66 180 L46 180 Q37 179 35 172Z',
      'M36 162 Q94 163 106 139 L109 125 L126 114 L130 136 Q115 174 59 181 L40 179Z',
      'M32 163 Q95 161 107 136 L109 127 L128 117 L130 138 Q105 175 66 179 L37 183 L31 174Z',
      'M29 163 Q95 163 105 137 L108 129 L127 116 L135 127 L129 153 Q109 179 55 184 L36 182Z',
      'M34 163 Q96 161 105 139 L111 123 L128 116 L132 136 Q112 177 64 181 L38 179Z'
    ];
    paint(chin[n],flesh,5.8);
    paint('M62 177 Q112 165 114 130 L126 122 L126 138 Q110 170 62 177Z',shade);
    paint('M62 177 Q102 170 119 144 L111 159 Q91 172 62 177Z',dark);
    paint('M39 165 L53 165 L45 168 L47 177 L40 175Z',warm);
    paint('M48 165 Q72 165 96 154 Q82 165 51 169Z',lit);
    if(n===3||n===4){
      paint('M42 169 Q88 165 112 147 Q106 169 99 176 L95 171 L75 187 L75 181 L56 194 L52 185 L46 190Z',
        n===4?'#b3baca':'#563444',5);
      paint('M46 171 Q79 168 104 156 L92 168 L83 167 L69 179 L68 173 L52 182Z',n===4?cream:'#9d6151');
    }
    c.restore();
  }
  const cells=[
    ['head',-40,-11,220,192,eye,features],
    ['jaw',8,95,142,107,hinge,jaw]
  ];
  function parts(n){
    const parts={},d=1.2;
    for(const [name,x,y,w,h,pivot,draw] of cells){
      const source=document.createElement('canvas');
      source.width=Math.ceil(w*d);source.height=Math.ceil(h*d);
      const c=source.getContext('2d',{willReadFrequently:true});
      c.scale(d,d);c.translate(-x,-y);
      draw(c,n);
      parts[name]=global.InkBinding.cut(name,source,(pivot[0]-x)*d,(pivot[1]-y)*d,scale/d,scale/d);
    }
    return parts;
  }
  const chin=[(hinge[0]-eye[0])*scale,(hinge[1]-eye[1])*scale];
  // The cover camera gets close enough to resolve the ink. Repaint
  // the same contours at double density instead of enlarging the atlas.
  const plates=new Map();
  function portrait(c,n,id){
    const skull=id==='head',key=n*2+Number(skull);
    let sheet=plates.get(key);
    if(!sheet){
      const [,x,y,w,h,pivot,draw]=cells[skull?0:1];
      const g=global.District.layer(w*2,h*2);
      g.scale(2,2);g.translate(-x,-y);
      draw(g,n);
      sheet={img:g.canvas,x:(x-pivot[0])*scale,y:(y-pivot[1])*scale,w:w*scale,h:h*scale};
      plates.set(key,sheet);
    }
    c.drawImage(sheet.img,sheet.x,sheet.y,sheet.w,sheet.h);
  }
  function releasePortrait(){
    for(const {img} of plates.values())img.width=img.height=1;
    plates.clear();
  }
  global.DockFaces={parts,chin,portrait,releasePortrait,skin,pens,eyeBall};
})(window);
