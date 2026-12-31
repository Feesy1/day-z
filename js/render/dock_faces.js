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
    // Cloth, glass and curved metal use a continuous ramp under the ink.
    const g=(...a)=>global.SetPiece.grad(c,...a);
    return {paint,line,wash,spot,g};
  }
  // One egg-shaped eyeball seen from two angles. The second lid hides
  // the top of the eye during a scowl. Keep the pupil full size on phones.
  function eyeBall(c,x,y,rx,ry,r,lit='#ffab32',iris='#fff398',pupil=-.32,shade='#d85420'){
    const {spot}=pens(c);
    const {g}=global.FieldArt.pen(c);
    c.save();c.translate(x,y);c.rotate(r);
    spot(0,0,rx+4.4,ry+4.5,ink);
    spot(0,0,rx,ry,g(-rx,0,rx,ry*.45,lit,shade,shade));
    spot(-rx*.04,-ry*.076,rx*.943,ry*.891,g(0,-ry,0,ry,lit,iris,lit));
    spot(-rx*.165,-ry*.095,rx*.797,ry*.774,g(-rx,-ry,rx*.72,ry*.28,'#fff6d8',iris,lit));
    spot(-rx*.362,-ry*.08,rx*.511,ry*.62,g(-rx,0,rx*.23,0,'#fff9de','#fff4c9',iris));
    const rad=Math.min(rx,ry),px=rx*pupil;
    spot(px,-ry*.06,Math.max(3,rad*.244),Math.max(4,rad*.307),'#100b13');
    if(rad>19)spot(px-2,-ry*.267,1.4,1.6,'#fff5b0');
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
    p('M-61 0Q-66 16 -53 23Q-42 28 -42 6Z','#781f1c',3,edge);
    p('M-60 1Q-63 17 -52 20Q-47 21 -44 9Z','#fa8921');
    p('M-59 3Q-62 15 -54 17Q-46 17 -46 6Z',g(-58,3,-53,19,'#ffe286','#fff7da','#ffc15b'));
    e(-52.45,10.24,2.25,2.8,edge);
    c.save();c.translate(-.47,-1.05);
    p('M-32 1C-21 -5 -9 -20 -1 -7C5 10 -21 21 -31 6Z',g(-23,-8,-9,15,'#fff479','#ffd251','#f47915','#ce3410'),2.65,'#31151b');
    p('M-30 2L-16 -7Q-5 -14 -3 -3Q-4 10 -20 11Q-27 11 -30 2Z',g(-28,0,-7,6,'#fff7cf','#ffef9f','#ffca41'));
    p('M-28 1L-14 -6Q-5 -9 -6 -2Q-10 -8 -15 -5L-24 3L-28 4Z','#fff2bd');
    e(-22,2.7,2.79,3.48,edge);
    c.restore();
    p('M-42 1Q-42 14 -54 29L-52 35L-39 32L-5 26L1 9Q-9 24 -26 18Q-35 15 -38 1Z',g(-46,20,-5,26,'#f0ce84','#bbad7b','#8b835e'));
    p('M-42 5Q-39 9 -34 11L-42 14L-49 27L-45 16Z','#e7c779');
    p('M0 8L6 3L3 21L-1 18L-9 34L-11 27L-17 23L-7 17L-4 12L-5 18Z','#982c36');
    p('M-65 3Q-64 -6 -58 -5L-44 0L-45 5Q-57 1 -65 3Z',g(-56,-8,-59,3,'#ffa035','#803427','#371324'),2.6,edge);
    p('M-61 -5L-56 -17L-51 -21L-54 -12Q-44 -9 -43 -3Z','#ffe39b');
    p('M-52 -6L-46 -6L-43 -4L-44 0Z','#e7b961');
    p('M-52 -20L-40 -28L-41 -21L-37 -21L-39 -16L-41 -19L-49 -14Z','#86755b');
    p('M-39 -6L-36 -3C-29 -4 -6 -33 2 -13L-6 -16Q-12 -15 -30 1Q-39 6 -39 -6Z',g(-19,-19,-11,-11,'#472233','#25101b','#120c17'),1.85,edge);
    l('M-36 -7Q-13 -28 -4 -19','#efd38e',2.78);
    p('M-43 23Q-42 17 -40 17L-38 22L-43 23ZM-36 18L-34 17Q-30 19 -31 21L-35 22Z',edge,1.34,edge);
    l('M-44 12Q-48 21 -54 27L-53 34','#120a11',2.25);
    p('M-32 7Q-26 14 -14 14Q-1 10 2 0L3 5Q-4 21 -25 17Z','#786149');
    l('M-27 13Q-8 20 1 3','#25111a',2.4);
    l('M-23 18Q-6 21 3 6','#d2c682',2.65);
    p('M-53 33Q-33 26 -20 23C-3 20 6 34 -9 46L-37 52L-44 48L-49 41Z','#1d0911',3.3,edge);
    p('M-50 34L-44 32L-41 38Q-48 43 -50 34Z M-40 31L-32 29L-30 36Q-38 41 -40 31Z M-27 28L-20 26L-18 32Q-25 37 -27 28Z',g(-38,28,-34,39,'#f9cd87','#ffefc3','#f1ce97'),1.8,edge);
    p('M-14 29Q-11 27 -8 28L-9 31L-12 32Z','#702128');
    e(-11.5,30,1.6,1.45,'#ba2e26');
    p('M3 -45L35 -27L31 -5L16 10L13 -12Q-1 -18 3 -45Z','#260f20',2.7,edge);
    p('M21 5C25 -17 44 -23 49 -6Q54 9 37 18Q28 24 20 15Z',g(30,-11,47,13,'#dfc384','#948660','#5f5c53','#463d44'),3.4,edge);
    p('M23 5Q33 -23 46 -11L48 -4Q39 -17 23 5Z','#e7c675');
    p('M28 9Q28 -1 37 -5Q42 -7 44 0Q35 -1 36 6L32 12L30 8Z','#29121b',1.95,edge);
    p('M24 6Q28 -12 42 -13L47 -10Q38 -12 33 -4L28 7Z','#c6bd85');
    p('M29 5Q37 -4 40 -1Q36 -1 36 4L38 8L34 11L33 8L29 10Z','#170e1a');
    p('M12 9L22 4L21 18L13 24L3 30L7 22L5 17Z','#575751');
    p('M-3 -18L5 -12L7 -9L10 8L14 12L9 16L4 13L3 6L5 2Z','#635950');
    p('M5 3L4 10L0 16L-7 21L-2 25L5 18L10 19L22 11L13 14L8 13L7 6Z','#732034');
    p('M16 12L22 7L23 10L26 10L24 15L20 16L18 22L-3 31L3 25L6 19Z','#605850');
    p('M24 8L30 -5L34 -7L30 0L28 9L26 12Z','#af9f76');
    p('M31 11Q33 2 35 6L37 10L32 14Z','#653542');
    p('M-38 7Q-34 13 -24 19L-34 15L-39 13Z','#bda978');
    p('M-60 -5L-57 -10Q-53 -8 -46 -3L-54 -4L-58 -5Z','#ffe68e');
    p('M6 4Q10 10 -2 19L5 20L10 15L12 17L19 11L9 12Z','#922b3c');
    c.save();c.translate(1.45,-3.15);hairline(c);c.restore();
  }
  function foremanJaw(c){
    const {p,l,g}=global.FieldArt.pen(c),edge='#0b0710';
    p('M-64 20Q-48 29 -25 11L-14 20L-41 39L-58 35Z','#1e0813',2,edge);
    p('M-52 33Q-47 16 -30 16L-25 23L-41 27Z','#720c25');
    p('M-47 22Q-41 19 -38 19L-40 22L-45 24Z','#aa2133');
    p('M-59 32L-59 25L-52 24L-48 30ZM-45 28Q-45 19 -40 21L-35 24L-35 26ZM-33 21Q-32 14 -28 15L-23 18L-25 21L-29 23Z','#ffe8b7',1.75,edge);
    p('M-64 32C-54 33 -38 32 -23 21Q-16 15 -16 4L-11 -9L3 -13L4 2Q4 21 -26 36Q-48 49 -60 44Q-66 42 -64 32Z',g(-64,34,-8,17,'#edc679','#bdb77e','#8d805e','#595842'));
    l('M-54 33Q-69 27 -64 39C-63 52 -33 43 -15 29Q7 14 4 -7',edge,3.55);
    p('M-16 7Q-12 3 -10 -4L-9 0L-1 -6L-1 8Q-6 14 -17 22L-15 16Z','#858467');
    p('M-17 4L-13 -6L-7 -11L-2 -12L4 -11Q6 10 -16 22L-9 7L-12 11Z','#635e50');
    p('M-13 6L-9 -3L-2 -10Q-1 3 -12 15Z','#848268');
    p('M-17 -4L-7 -12L-7 -9L-12 -4L-16 -1Z','#692235');
    p('M-15 11L-12 12L-17 23L-38 36L-55 40Q-31 31 -22 22Z','#beb782');
    p('M-37 34L-19 25L-10 15L2 1Q-6 23 -37 36Z','#575a50');
    p('M-63 33L-49 34L-60 35L-58 43L-63 41Z','#ffd574');
    p('M-56 43Q-30 39 -11 17L-13 24L-27 34L-45 42Z','#5a584d');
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
    p('M-56 -8Q-45 -8 -40 -1L-36 8L-39 18Q-54 28 -60 9Z','#613321',3,edge);
    p('M-34 -2Q-32 -9 -22 -14Q-9 -22 2 -13L6 -5Q5 14 -12 17Q-29 18 -32 9Z',g(-26,-6,5,-1,'#28202a','#160d18','#462433'),2.45,'#24101a');
    p('M-27 13L-6 10L7 -4Q4 14 -6 15Q-21 20 -27 13Z','#893224');
    // Charge-lit irises. The smaller pupil stays inside the eye at an angle.
    function eye(x,y,rx,ry,r,dx){
      c.save();c.translate(x,y);c.rotate(r);
      e(0,0,rx+2.9,ry+2.62,'#0b070d');
      e(0,0,rx,ry,g(-rx,0,rx,0,'#ffb129','#f7851f','#cf501c'));
      e(-.8,-.7,rx-1.65,ry-2.1,g(0,-ry,0,ry,'#ffb525','#ffdb71','#ed8217'));
      e(-rx*.22,-.91,rx*.72,ry*.76,g(-rx,-3,rx*.52,ry*.34,'#fff3c9','#ffeda3','#ffbd32'));
      e(-rx*.36,-ry*.13,rx*.48,ry*.54,g(-rx,0,rx*.16,0,'#fff9e0','#ffedb0'));
      e(dx,rx<10?.4:-2.3,rx<10?2.12:2.84,ry<11?2.55:3.23,'#0f0b0d');
      c.restore();
    }
    eye(-50.46,6.12,8.12,9.44,-.26,.2);
    eye(-12.15,-.59,14.58,12.25,-.361,-6.49);
    p('M-40 1Q-44 14 -50 22L-53 28Q-55 34 -47 31L-27 26Q-1 24 3 31L10 15Q-26 24 -32 7L-36 2Z',g(-54,15,-7,19,bright,'#d7c58c',light,'#959571'));
    l('M-41 2Q-45 15 -52 25Q-56 31 -51 33',edge,2.2);
    p('M-52.5 31Q-52 28 -43 13L-39 8L-48 24Z','#ffd574');
    p('M-43 22Q-42 17 -39.5 16L-37.6 21.7ZM-36 17Q-35 15 -33 17L-31 21L-34 20.7Z',edge,.95,edge);
    p('M-57 -6L-55 -17L-14 -25L-34 -4L-38 2Z',g(-41,-19,-38,3,'#383740','#817c69','#aea281'));
    p('M-59 -3Q-58 -11 -51 -9Q-37 -3 -41 1Q-53 -7 -59 -3ZM-36 -8Q-25 -14 -15 -19Q-6 -23 0 -17L5 -12Q-3 -18 -9 -15L-28 -.5Q-36 3 -36 -8Z','#100d10',2,edge);
    p('M-38 -10Q-19 -27 -4 -22Q-17 -19 -26 -10L-35 -4Z',g(-33,-18,-29,-6,'#424347','#716c5b','#9c9476'));
    p('M-35 -8Q-28 -11 -17 -19L-14 -19L-29 -7L-34 -5Z','#979077');
    p('M-6 -20L2 -22L11 -19L12 -7L6 -16Z','#585969');
    p('M-56 -10L-44 -9L-42 -4L-39 -2L-41 -10L-34 -14L-50 -16Z','#555456');
    p('M-30 10C-19 19 -2 17 7 6L10 6Q4 15 -4 20L4 18L-4 22L-8 21L-7 26Z',g(-19,16,6,9,'#b1aa7d','#c1be87'));
    l('M-26 12Q-10 22 3 10','#30201e',1.66);
    p('M-49.9 32Q-35 27 -15 23C-4 22 3 28 .5 37Q-5 44 -35 46L-37 40Q-49 44 -49.9 32Z','#150710',2.45,'#0e0710');
    p('M-47 33L-40.8 31.2L-38.4 38.1Q-42 40 -45 39.5Z M-39 30.7L-31 28.3L-28.5 35.7L-36.5 38Z M-28.4 27.8L-20.7 26.4L-21.4 31.2L-25.6 34.3Z',g(-39,28,-35,39,'#c79864','#fff0bc','#ffe3a2'),1.47,edge);
    p('M-19.23 27.44Q-13.23 25.44 -11.23 28.44Q-14.23 35.44 -18.23 32.44Z','#d43929',1.45,'#1c0814');
    p('M-4 22Q4 18 10 8L13 5L8 18L6 23L2 31L.2 25Z','#844151');
    p('M-6.23 37.44Q-6.23 31.44 -1.23 34.44L0.77 37.44L-4.23 40.44Z','#650e21');
    p('M12 -30L43 -24L42 -7L24 10L17 23L15 17L18 -8L12 -11Z','#331324',3.25,edge);
    p('M19 -4Q27 -17 38 -14L26 4L20 14Z','#290c1a');
    p('M22 9C24 -9 43 -19 50 -4Q58 13 37 21Q30 24 21 19Z',g(27,0,45,19,'#d7c489','#625e55','#4d4b52'),3.7,edge);
    p('M23 13Q29 -11 42 -9Q50 -6 50 1Q42 -13 23 13Z','#c7c498');
    p('M28 11Q30 -2 40 -4Q47 -5 46.5 3.6Q44 -3 36 4Q43 14 31 16L33 10Z',edge);
    p('M33 8Q38 6 38 11L35 14L32 14Z','#493343');
    p('M23 9Q27 -10 43 -9L47 -7Q33 -9 24 13L22 15L18 17L20 13Z','#aaa881');
    p('M10 6L16 3L15 14L7 18L4 21L-2 21Q4 16 10 6Z','#783044');
    c.restore();
  }
  const quaySkin={bright:'#ffe799',light:'#c0bd91',plane:'#6a6d57',shadow:'#3a3845'};
  function hairline(c){
    const {p,l,g}=global.FieldArt.pen(c),edge='#090611';
    p('M-77 -8Q-73 -30 -55 -43L-70 -40Q-61 -52 -47 -55L-54 -61Q-41 -65 -28 -62L-31 -66Q-25 -66 -17 -63Q-5 -74 11 -76L3 -65L20 -72L19 -61L35 -61L25 -57Q41 -57 51 -47L36 -44Q44 -37 47 -27L39 -30Q43 -22 42 -14L32 -13Q24 -7 21 5L13 10L13 -12Q-1 -22 3 -32L-23 -19L-19 -31L-45 -11L-42 -25Q-57 -21 -77 -8Z',g(-15,-63,3,-23,'#883441','#542343','#321731','#1b0f21'),3.8,edge);
    p('M-74 -14Q-65 -37 -47 -46L-63 -44L-37 -56L-46 -60L-26 -57L-28 -62L-18 -58Q-8 -68 6 -71L-7 -59L16 -67L12 -58L27 -59L19 -55Q35 -55 46 -49L22 -48L29 -40L17 -47L20 -36L7 -47L-16 -42L-10 -50L-42 -25L-35 -39Z',g(-33,-61,-20,-27,'#e87143','#9c3d4b','#481932'));
    p('M-74 -13Q-68 -38 -49 -43L-64 -43L-39 -56L-47 -60L-19 -57L-13 -63L5 -71L-11 -54L-22 -52L-42 -47L-37 -47Q-55 -42 -74 -13Z','#fa8538');
    p('M-72 -16Q-65 -36 -48 -42L-44 -45L-61 -44L-38 -53L-43 -59L-19 -56L-3 -67L-16 -54L-25 -55L-49 -47L-41 -47Q-60 -40 -72 -16Z','#ffd04d');
    p('M-57 -36L-40 -46L-31 -52L-40 -57L-20 -55L-4 -65L-12 -52Q-33 -52 -49 -34L-40 -45Z',g(-39,-58,-19,-41,'#cd6644','#a74445','#5d243b'));
    p('M-14 -53Q-9 -63 1 -67L-6 -57L15 -67L11 -56L22 -56L4 -54L-23 -38Z',g(-12,-63,12,-49,'#c85b59','#8c435e','#632443'));
    p('M-44 -15Q-39 -39 -16 -47L-25 -38L-14 -44Q-32 -30 -44 -15Z',g(-36,-44,-34,-23,'#b25147','#884041','#4b1f32'));
    p('M-38 -18Q-21 -38 -3 -46L-14 -32L-10 -31L-20 -28L-14 -36Z','#230f24');
    p('M-20 -25L-11 -43L6 -46L-7 -37L10 -44L3 -38Z',g(7,-41,-8,-30,'#502343','#30152e'));
    p('M36 -42L41 -37L43 -31L36 -35L38 -20Z M27 -24L34 -31L33 -17L26 -11Z','#1b1025');
    p('M26 -54L42 -49L31 -50L38 -48L28 -49L22 -52Z','#682b46');
    p('M-69 -20L-55 -37L-44 -40Q-62 -32 -74 -12Z','#f8973b');
    p('M-48 -40L-29 -48L-38 -40L-35 -44Z M-18 -56Q-8 -68 6 -70Q-7 -61 -8 -57Z','#d46446');
    l('M-60 -45L-42 -51M-25 -59L-17 -57L-7 -65','#ffdb5c',2.45);
    p('M-41 -25Q-37 -41 -23 -45Q-37 -37 -41 -25Z','#d6794b');
    p('M-33 -52Q-45 -51 -61 -38L-51 -41L-47 -43L-33 -49Z M-3 -59L14 -67L8 -62Z','#f99f47');
    p('M-8 -53Q9 -54 19 -38L17 -48L26 -44L19 -54Z','#55213d');
    p('M-20 -59Q-4 -73 8 -73L2 -70Q-7 -67 -14 -58Z','#ffa142');
    p('M-72 -16Q-63 -36 -44 -43Q-62 -31 -72 -16Z','#ffd15e');
    p('M32 -27Q37 -23 35 -13L32 -13Z','#562f52');
  }
  function lower(c){
    const {p,l,g}=global.FieldArt.pen(c),edge='#060407';
    const {bright,light,plane,shadow}=quaySkin;
    p('M-54 34L-54 20Q-45 16 -29 15L-17 12L-13 22Q-25 31 -45 35Z','#110610',2,edge);
    p('M-46 28C-52 17 -38 16 -34 17Q-21 7 -20 17L-41 30Z','#700b22');
    p('M-48 21Q-43 17 -37 20L-45 24Z','#9a1227');
    p('M-55 29Q-57 23 -52 22Q-48 22 -46 29Z M-43 27Q-44 19 -39 20L-33 25Z M-31 24L-31 18Q-30 13 -25 15L-21 19Z',g(-38,16,-38,27,'#f8c071','#fff1bb','#ffe6ab'),1.85,edge);
    // Keep an open ink line where the cheek passes in front of the ear.
    // The lower contour stays on the jaw through the bite and recovery.
    p('M-60 34Q-64 28 -60 28L-55 30Q-38 31.5 -20 19Q-15 14 -19 9L-20 3L-12 -4L3 -12Q13 -1 3 15Q-9 28 -30 39Q-45 46 -55 43Q-64 42 -60 34Z',g(-54,32,-4,6,'#ddc47b',light,'#818268','#4a4951'));
    l('M-57 30Q-64 26 -61 34Q-64 42 -55 43Q-44 47 -30 39Q-9 28 3 15Q9 7 6 -4',edge,3.8);
    p('M-20 3Q-14 3 -13 14Q-14 3 -23 -1L-14 -4L-6 -11L-9 -3L-13 3Z','#884051');
    p('M-18 1Q-15 4 -14 10L-15 1L-9 -3L-13 -3Z','#ab6160');
    p('M-22 0Q-15 2 -16 13Q-18 20 -39 24L-21 17Q-12 6 -29 1Z','#180911');
    p('M-25 16L-25 11Q-19 8 -19 15L-22 18Z','#680923');
    p('M-11 0Q-5 -2 1 -7L3 -5L2 3Q-3 13 -11 18L-12 9Z','#8a916f');
    p('M-47 42Q-24 34 -14 18L-13 21L-4 14Q6 3 4 -8Q11 2 -3 19Q-15 30 -32 38Z','#535655');
    p('M-60 30Q-44 32 -21 20Q-39 33 -56 32L-55 40L-59 40L-59 36Z',bright);
    l('M-57 30Q-40 32 -23 20',edge,1.67);
    l('M-60 30Q-58 34 -59 38L-56 41','#f8b149',2.2);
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
    const {p,l,e,g}=global.FieldArt.pen(c);
    const [lit,flesh,shade,dark]=skin[n];
    const medic=n===2,operator=n===3,tech=n===4;
    // Keep the eye socket registered across uniforms. The brow, cheekbone
    // and back of the skull, however, belong to three different people.
    const skull=medic
      ? 'M27 126C3 85 19 29 82 29C130 23 158 63 143 107Q132 160 85 158L41 150Z'
      : operator
        ? 'M18 121C-7 58 22 17 75 17C131 16 153 53 141 105L130 142Q108 168 48 155L21 139Z'
        : 'M29 122C4 70 33 23 92 27Q155 31 144 99L129 138Q102 165 49 151L30 141Z';
    p(skull,g(20,54,132,116,lit,flesh,shade,dark),5.8,ink);
    p('M26 114Q12 67 43 48Q94 29 123 67L111 112Q84 134 54 138Z',g(41,49,56,123,dark,shade,flesh,lit));
    p('M86 46Q137 30 144 83L135 120L111 143L102 134Q126 109 111 79Z',g(122,64,126,133,dark,shade,dark));
    p('M29 102L32 78Q65 57 88 55L111 73Q102 94 82 99L63 112L39 132Z',g(48,73,71,122,flesh,lit,flesh));
    p('M26 113L21 89Q29 74 52 68L46 90L38 102L47 121L35 128Z',lit);
    p('M32 128C67 123 85 129 116 107L110 141L42 149Z',g(67,117,95,144,shade,dark));
    if(medic){
      // A swollen, closed far lid under the loose end of the bandage.
      p('M11 96Q27 79 46 99L41 118Q22 129 14 116Z',g(23,87,28,122,'#6b2334','#341528','#8f3c3b'),4.5,ink);
      p('M13 105Q29 98 42 108L30 114L18 112Z','#9a5147');
      l('M12 108Q30 116 42 107',ink,4.7);
      l('M21 117Q27 120 34 117','#c0765d',2.4);
    }else{
      eyeBall(c,operator?24:31,operator?104:103,operator?15.7:13.6,operator?17.4:15.9,.125);
      p(operator?'M9 85Q25 78 43 96L40 102Q24 92 6 94Z':'M16 87Q36 82 45 97L41 101Q30 93 14 95Z',tech?'#c5c6c7':'#361925',3.3,ink);
    }
    const lid=operator?'M49 89Q69 61 99 68Q124 80 107 109Q88 129 64 116Z':
      tech?'M52 91Q78 59 104 73Q126 86 104 114Q79 130 58 111Z':
      'M46 86Q88 60 108 78C124 95 106 120 79 119Q56 120 46 86Z';
    p(lid,g(76,70,95,116,'#291126',dark,'#772e3d'),3.15,'#341426');
    if(tech){
      p('M58 110Q95 124 110 93Q108 118 92 121L101 120Q78 133 58 110Z','#2e8295');
      eyeBall(c,81,95,24.5,19.5,-.285,'#4adbea','#d9fffb',-.36,'#2269a2');
      p('M49 88Q78 58 94 66L87 70L112 70L103 78Q87 75 75 82L58 94Q51 95 49 88Z',g(74,65,78,95,'#fff4d8','#dfded3','#8a859e'),3.55,ink);
      l('M70 74Q83 68 89 68M96 72L103 73','#fffad5',2.2);
      p('M61 114Q88 126 107 104Q100 119 83 121Q70 120 61 114Z','#8adddc');
    }else if(operator){
      eyeBall(c,77.4,96.8,25.9,17.4,-.347,'#ffb222','#ffde77',-.358,'#d94c15');
      p('M43 83L50 87Q84 56 105 65L113 73C98 68 87 76 63 93Q49 103 43 83Z',g(80,65,79,94,'#41202a','#1c111b','#0e0710'),2.1,ink);
      l('M55 78Q80 57 99 61','#ffd489',3.6);
      p('M57 110Q81 131 107 102L115 95Q108 114 93 121Q67 130 57 110Z','#9f4935');
      l('M68 116Q87 126 105 108','#4a212c',2.9);
    }else{
      eyeBall(c,78.5,96,24.2,15.8,-.143,'#ff9e1d','#ffdc7f',-.41,'#cc3c1b');
      p('M47 77Q65 85 99 67L110 76Q100 74 84 84L58 94Q45 94 47 77Z',g(81,69,85,91,'#662634','#1c0c14'),2.63,ink);
      p('M54 101Q68 119 92 109L105 103L101 112Q87 124 67 116L64 122Z','#b64c3c');
      l('M60 106Q77 121 101 107','#57142a',2.7);
      p('M98 122Q114 111 113 99L117 107L123 105L112 124L110 120L103 130Z','#8f2438');
    }
    // The bridge is lit on the left. Keep the two nostrils far enough
    // apart to survive the half-size phone view.
    p(tech?'M49 97Q50 112 67 128L48 132L25 137Q22 132 35 119L44 101Z':
      operator?'M44 97Q47 107 63 124L50 130L23 138Q17 132 31 120L39 100Z':
      'M45 99L52 111L68 125L47 134L24 138Q19 131 31 122L39 106Z',g(28,114,57,132,lit,lit,flesh));
    l(operator?'M40 104Q36 115 24 126Q17 131 24 138':'M41 107Q37 117 27 126Q21 133 26 137',ink,3.8);
    l('M28 132Q29 128 35 123','#ffd568',2.65);
    p('M43 115Q47 119 44 126L36 128ZM51 116Q55 118 59 124L51 125Z',ink,1.95,ink);
    p(medic?'M26 137Q70 124 88 127Q113 127 105 149L91 162L46 166Q32 162 26 137Z':
      operator?'M24 137Q62 122 95 124Q119 128 105 149Q95 161 51 171L32 154Z':
      'M26 137Q52 127 88 131C118 132 103 160 82 165L45 167Q27 162 26 137Z',g(52,127,68,162,'#090712','#2c0c19','#150610'),5.1,ink);
    p('M63 162Q72 147 82 152Q90 141 99 151L94 160Z','#89112d');
    p('M73 157Q86 146 91 153L79 160Z','#c72536');
    const teeth=medic?
      'M34 137L47 134L48 145Q38 149 34 137ZM53 133L64 131L60 140L55 141ZM82 130L92 131L91 139L85 138Z':
      operator?'M31 137L43 133L48 146Q38 151 35 145ZM49 132L66 129L69 142L54 146ZM75 128L88 128L85 137L79 138Z':
      'M32 138L44 136L48 146Q37 151 32 138ZM63 133L77 133L78 143L69 144Z';
    p(teeth,g(64,130,68,146,'#d09a72',cream,'#ffde9a'),2.76,ink);
    if(!operator){
      p('M121 98C135 71 158 76 164 94Q170 115 147 127Q131 133 122 120Z',g(134,82,149,123,lit,flesh,shade,dark),5.45,ink);
      p('M124 108Q139 71 158 91Q163 96 162 102C154 89 138 88 124 108Z',lit);
      p('M130 112C133 94 155 89 155 106Q152 98 142 106Q148 121 133 120L136 111Z',ink);
      p('M136 114Q141 105 142 114Q141 118 135 118Z',dark);
      hair(c,n);
    }else{
      p('M13 76C14 31 57 13 95 23Q118 27 130 49C110 30 69 44 43 64L56 52L29 69L22 84Z',g(24,21,81,75,'#ffcd53','#ffe9a4','#e7a65a'));
      p('M18 62Q23 29 73 22Q38 30 18 62Z','#fff2ab');
      p('M35 64Q61 44 90 47Q55 50 35 64ZM42 72Q68 55 89 55Q59 59 42 72Z','#a26344');
      p('M93 26Q105 29 117 38L102 43L105 57L95 45L87 49Z','#af3939');
      p('M94 30L101 32L94 36Z','#de6945');
      e(67,35,3.1,1.6,'#e6a457');e(57,37,1.7,1.4,'#e29d55');
    }
    global.WorkerVariants.accessories(c,n);
  }

  function hair(c,n){
    const {p,l,g}=global.FieldArt.pen(c);
    if(n===2){
      p('M4 86Q7 67 21 51L1 39L31 35L20 16Q44 17 70 28L79 6L97 15Q111 8 129 7L120 22L157 19L142 33L166 42L145 53Q156 62 151 80Q131 83 126 102L115 106L115 85Q101 75 108 57L60 57Z',g(66,9,83,83,'#d26633','#963843','#532139','#270d21'),5.7,ink);
      p('M27 21Q54 22 70 35L81 12L96 21L120 11L112 24L142 22Q124 30 120 37L153 43L131 48L140 57L104 55L39 49L16 43L43 38Z',g(70,13,75,53,'#ffb643','#c45530','#6b2334'));
      p('M30 22Q51 22 75 33L81 14L94 21L118 11L102 27L105 22L92 28L85 22L82 35L43 32Z','#ffc856');
      p('M119 69L128 75L120 98L116 99Z','#3c1126');
      p('M137 35L155 43L142 41Z','#df6451');
      return;
    }
    p('M-3 85Q8 57 34 43L10 41Q31 26 54 25L31 11Q55 6 84 19Q104 1 124 2L117 16L148 10L141 24L167 30L148 38Q163 47 166 62L149 57L150 79Q131 79 123 109L115 110Q116 77 103 72L101 53L64 72L69 56L35 81L42 61Z',g(82,5,111,85,'#fffada','#b9beca','#717595','#44405f'),5.45,ink);
    p('M5 77Q20 49 51 39L25 38Q45 28 68 25L46 13Q68 11 84 23Q103 9 117 7L109 23L142 14L132 27L155 31L135 37L150 45L122 42L126 53L103 40L93 46L93 34L75 47L80 35L53 49L57 43Z',g(25,12,135,49,'#ffd961','#fff3c9','#f4f1df','#b2b9c9'));
    p('M14 68Q30 49 50 39L28 37L66 25L46 14L74 17L85 22Q106 9 116 8L90 32L81 26L56 35L63 37Z','#fff2ab');
    p('M114 57L131 68L129 83L120 103Q121 81 110 75ZM142 48L150 50L144 40L159 57L148 54Z','#6c6386');
    l('M60 14Q76 16 84 22M91 18L100 13','#fff9de',3);
  }

  function jaw(c,n){
    if(n===0||n===1){
      c.save();c.translate(...hinge);c.scale(1.34,1.34);c.rotate(n===1?.095:.109);
      if(n===0){
        c.translate(-3.1,2.4);c.scale(.98,.988);foremanJaw(c);
      }else lower(c);
      c.restore();return;
    }
    const {p,l,g}=global.FieldArt.pen(c),[lit,flesh,shade,dark]=skin[n];
    const medic=n===2,operator=n===3;
    // Keep the hinge tucked under the cheek. The dark overlap stays
    // inside the mouth at the high point of a bite.
    p('M36 147Q77 153 94 136L108 131L118 144L112 168L62 179L38 164Z','#1d0915',2,ink);
    p('M53 167Q59 152 77 153Q93 140 99 154L100 160L69 170Z',g(58,162,94,152,'#770d29','#b0182e','#5c1022'));
    p('M64 158Q75 150 85 155L81 162Z','#da3a39');
    p(medic?'M45 169Q41 151 53 154L59 167ZM63 166L65 156L72 154L77 163ZM88 157L86 149L93 146L100 155Z':
      operator?'M40 166Q37 149 53 153L57 167ZM59 166L62 151Q69 146 75 151L79 163ZM85 158L82 147L91 144L100 154Z':
      'M50 166Q51 152 61 153L67 164ZM84 156L84 147L91 145L97 153Z',
      g(64,148,65,167,'#ffc369',cream,'#f3c382'),2.75,ink);
    c.save();c.translate(0,4);
    const chin=medic?'M31 162C73 163 99 148 105 136L109 127L127 117Q135 149 104 164Q65 189 37 181Q27 178 31 162Z':
      operator?'M23 162Q91 164 105 135L107 126L127 116L135 127L129 153C105 181 62 191 33 183Q19 178 23 162Z':
      'M34 163Q96 160 105 138L110 124L128 116L132 135Q112 176 64 181L39 178Z';
    p(chin,g(37,161,124,154,'#f3b35a',flesh,flesh,shade,dark),5.5,ink);
    p('M65 177Q108 150 112 131L126 122L126 138Q110 170 65 177Z',g(112,130,86,163,shade,dark));
    p('M67 176Q98 168 118 145Q108 166 67 176Z',dark);
    p(operator?'M27 165L45 166L32 168L36 179Q26 177 27 165Z':'M35 165L52 165L43 168L45 177L36 174Z',warm);
    p('M44 165Q72 165 96 154Q80 166 51 169Z',lit);
    if(operator){
      p('M52 170Q82 164 98 155L94 166L102 162L96 175L83 183L80 191L74 187L55 194L56 184L44 187Z',g(61,164,78,189,'#9b5140','#572633','#2c1629'),4.2,ink);
      p('M54 171L78 166L65 174L72 172L52 184Z','#bc7352');
      l('M74 175L68 185M89 169L82 177','#3f1c2a',2.4);
    }else if(!medic){
      p('M37 167Q82 168 112 145Q105 171 99 176L94 171L77 190L74 181L53 197L51 185L41 190Z',g(65,164,93,187,'#eee0ca','#9b9fb7','#605771'),4.55,ink);
      p('M43 170Q78 171 102 156L91 169L85 164L69 181L66 175L47 182Z','#fff1d2');
      p('M42 169L62 171L47 175L44 181Z','#ffcb59');
    }else{
      p('M114 129L125 122L117 138L114 134L104 149Z','#962e3b');
      l('M55 177Q76 174 85 168','#ac7256',2.55);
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
