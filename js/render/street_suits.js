// Separate silhouettes use the running, braking and landing skeletons of
// the campaign. The final texture is baked once when a cast is prepared.
(function(global){
  'use strict';
  const unit=.351;
  const {pens}=global.DockFaces;
  const ink='#170f20',paper='#ffe9c2',warm='#ffac44',gold='#ffdf69',night='#302039';
  // Atlas widths include the transparent gutters used for rotated limbs.
  const roles={
    runner:{
      width:720,
      cloth:['#7e87b1','#424c7a','#2e325d','#171733'],
      boot:['#eea667','#9b4b42','#602a39','#2d1b32'],strip:['#fff3ca','#b3ac9b','#726b72'],
      elbows:[[-41,23],[54,41]],hand:[31.1,36.7]
    },
    scientist:{
      width:564,
      cloth:['#8c96c6','#535a8c','#383a67','#201a38'],
      boot:['#bd8b6a','#82403a','#542e2f','#301927'],strip:['#efe5c3','#b7b4af','#655b78'],
      elbows:[[-44,30],[48,41]],hand:[20.3,36.9]
    },
    bucket:{
      width:632,
      cloth:['#8caadb','#4768ad','#324079','#191535'],
      boot:['#c4764c','#8d4737','#532b2a','#321f29'],strip:['#ffdf95','#d17f2a','#793030'],
      elbows:[[-50,33],[58,35]],hand:[20.3,36.9]
    },
    exploder:{
      width:640,
      cloth:['#e49f66','#996048','#64364a','#2c1832'],
      boot:['#b69569','#775643','#4d3234','#271c25'],strip:['#ddae63','#a18746','#36302f'],
      elbows:[[-49,34],[53,44]],hand:[20.3,36.9]
    },
    leaper:{
      width:460,
      cloth:['#ba87d6','#884ca4','#4d2e6d','#241c40'],
      boot:['#94cfb1','#468690','#214156','#191d36'],strip:['#fff6d6','#d2c49f','#95706d'],
      elbows:[[-42,30],[46,39]],hand:[20.3,36.9]
    }
  };

  function leatherVest(c){
    const {p,l,e,g}=global.FieldArt.pen(c),edge='#09050e';
    // Back armhole and the folded edge of the collar meet behind the skull.
    p('M-82 -69L-41 -99Q-17 -112 1 -89L13 -36L5 -6L-36 -3L-67 -29Q-90 -32 -86 -48Z',g(-71,-83,-19,-24,'#686075','#37334e','#1c172b'),3.7,edge);
    p('M-85 -53L-81 -57Q-81 -40 -65 -37Q-75 -34 -82 -38Z',g(-85,-46,-69,-42,'#ffb343','#f08a3b','#7b4250'));
    p('M-81 -58L-77 -68Q-76 -49 -62 -38L-55 -29Q-75 -38 -81 -58Z','#726681',2,edge);
    p('M-51 -19Q-31 -17 -3 -15L6 -8L2 4Q-20 1 -37 -1L-53 -5Z',g(-44,-16,-36,-1,'#6e2929','#381526','#1a0f1d'),3.6,edge);
    p('M-50 -15Q-45 -16 -42 -13L-42 -4L-50 -6Z M-39 -12L-33 -10L-31 -3L-38 -4Z',g(-50,-14,-44,-3,'#f87824','#b63d20','#742125'));
    p('M-48 -16L-46 -15L-46 -7L-50 -7Z','#ff982d');
    p('M-75 -71L-56 -84L-28 -88Q-32 -54 3 -22L1 -6Q-10 -1 -26 -7L-46 -15Q-54 -17 -55 -24Q-68 -35 -75 -71Z',g(-55,-52,-20,-6,'#a33728','#e86521','#b84420','#78272a'),3.2,edge);
    p('M-72 -66L-56 -58L-40 -68L-32 -74L-34 -46L-45 -53Q-57 -54 -66 -56Z','#74302d');
    p('M-68 -55Q-59 -50 -43 -49L-49 -46L-37 -45Q-44 -41 -58 -45L-52 -39L-61 -42Q-57 -35 -51 -30Q-63 -36 -68 -55Z',g(-69,-50,-46,-45,'#ffb334','#f47520','#d85420'));
    p('M-57 -40Q-43 -34 -35 -40L-27 -33Q-45 -24 -57 -40Z M-51 -23Q-32 -18 -19 -22Q-33 -14 -48 -18L-40 -14L-48 -16Z',g(-49,-39,-44,-28,'#a33923','#6d2023','#973225'));
    p('M-54 -31Q-39 -23 -27 -30L-22 -26Q-34 -21 -48 -25L-47 -22L-53 -26Z M-47 -18Q-37 -15 -25 -15Q-39 -12 -46 -16Z',g(-47,-31,-42,-20,'#ff8926','#f66520','#c34b25'));
    p('M-72 -85L-47 -103L-36 -89L-40 -68Q-43 -59 -53 -56L-67 -65L-70 -71Z',g(-65,-88,-42,-74,'#2d1220','#6c3340','#935153'),3.6,edge);
    p('M-66 -73L-47 -89L-50 -75L-55 -69L-49 -64L-56 -59L-64 -65Z','#1b0f1c');
    p('M-35 -94Q-28 -107 -7 -98L3 -92L-5 -69L10 -40L6 -22L-7 -14Q-48 -52 -35 -94Z',g(-36,-98,3,-17,'#676783','#454362','#2d2b45'),3.55,edge);
    p('M-32 -90L-23 -96L-10 -95L-20 -56L4 -26L0 -21L-18 -38Q-36 -68 -32 -90Z',g(-35,-94,2,-24,'#4e547c','#29293f','#191829'));
    p('M-33 -81Q-30 -57 -13 -36L-2 -23L-7 -18Q-34 -45 -33 -81Z',g(-32,-73,-12,-29,'#67658c','#37344d','#393956'));
    p('M-31 -62Q-28 -56 -23 -54L-27 -53Z M-11 -26Q-7 -29 -3 -24L-7 -19L-13 -23Z',g(-12,-27,-7,-20,'#817f99','#39324e'));
    p('M-16 -84L-15 -78L-19 -71L-18 -62L-23 -71Z','#101224');
    p('M-60 -42Q-49 -32 -33 -34Q-44 -28 -55 -35Z M-49 -20Q-34 -18 -21 -20Q-35 -15 -49 -20Z','#74232b');
    p('M-29 -58Q-25 -57 -25 -54L-28 -53L-31 -56Z M-22 -40L-18 -38L-20 -35L-24 -37Z','#ffbf3e',1.45,'#181426');
    l('M-42 -92Q-55 -68 -37 -53Q-47 -80 -28 -99',edge,2.4);
  }
  function leatherArm(c){
    const {p,l,g}=global.FieldArt.pen(c),edge='#09050e';
    p('M-19 -29Q0 -35 16 -23L25 -13L15 22L-2 24Q-46 -1 -19 -29Z',g(-23,-25,-15,13,'#a87541','#e2bf8e','#776579','#302944'),3.1,edge);
    p('M2 23Q-6 21 -10 14Q-23 -1 -12 -21Q-5 -33 15 -22Q30 -21 24 -1L19 19Z',g(5,-25,-9,15,'#d9b8a6','#a6a4b8','#8485a0','#393752'),3.3,edge);
    p('M-16 -7Q-12 0 -7 0L2 11L1 18Q-13 14 -16 -7Z','#747794');
    p('M-14 -20Q-9 -29 3 -26L13 -20Q22 -21 24 -14L18 -16L19 -12L12 -17L5 -14Q1 -22 -14 -20Z','#d5c6bf');
    p('M-27 -1Q-34 -19 -16 -27L-9 -27Q-23 -17 -20 9Z',g(-26,-23,-22,2,'#c18648','#dab886','#786962'));
    p('M-1 -14Q1 -19 6 -15Z M18 -14L24 -10L23 -3Z','#2e2342');
    p('M-10 16Q-10 -4 13 -12Q24 -7 35 10L43 28L40 40L17 41L0 25Z',g(20,-6,4,24,'#f8bd84','#eb9d68','#a6534c','#603144'),3.3,edge);
    p('M-8 12Q-8 -1 4 -4Q17 -4 27 9L25 16Q17 5 4 4Q0 4 -2 9L10 23L6 28Z','#904241');
    p('M-3 10Q-1 0 16 15L10 24Q1 19 -3 10Z','#e98757');
    p('M6 25Q12 7 31 5Q39 5 42 17Q26 19 19 36Z',g(20,7,30,30,'#dc181a','#ee1e16','#ad0c1a'),3,edge);
    p('M8 24Q16 10 29 7L33 8Q28 9 26 11L31 16L27 14Q16 14 9 27Z','#f94121');
  }
  function leatherFist(c){
    const {p,l,e,g}=global.FieldArt.pen(c),edge='#09050e';
    // Feather the elbow into the upper arm. Only its outer contour is inked.
    p('M0 -19Q13 -22 20 -10Q28 1 17 14L2 36L-15 31L-13 7Q-13 -9 0 -19Z',g(-7,-10,19,15,'#fdbe7d','#eea96b','#a55b50'));
    p('M-12 16Q-6 -3 10 -10L4 -11L1 -17L10 -20Q22 -10 22 -4L13 -11L14 3L4 23Z','#f1ac6c');
    p('M1 27L3 15L8 16L11 19Q20 7 20 -6L22 3Q18 19 3 33Z M-10 14L-8 9L-5 10L-3 15L-9 16Z','#9f4840');
    p('M5 18L9 20L2 25Z M-8 11L-6 14L-8 15Z','#753143');
    l('M9 -21Q22 -13 23 -2Q24 6 3 33M-15 30L-13 9Q-13 -5 1 -10',edge,3.65);
    p('M-8 -7Q-3 -11 4 -10L-7 -4L-12 3Z','#884141');
    l('M9 2L10 3','#98433c',2.2);
    p('M-15 30Q-7 21 5 29L4 39L-16 36Z','#432032',2.5,edge);
    p('M-14 22Q-2 17 5 25L4 31L-15 27Z','#d8965a',2.4,edge);
    p('M-11 23Q-4 20 1 25L-11 25Z','#ffd16e');
    p('M-26 54Q-39 59 -34 43Q-33 34 -19 28Q-5 21 8 34Q16 44 8 58Q5 64 -3 62Q-8 70 -15 65Q-23 71 -26 62Z',g(-10,28,-16,64,'#ffcf81','#efa969','#c97c52','#73404a'),3.6,edge);
    p('M-33 50Q-34 34 -14 29L-3 29Q-25 32 -33 50Z M-34 46L-30 47L-32 52L-34 51Z','#ffce7e');
    p('M-25 48L-21 42L-20 49Q-16 51 -13 49L-7 51L0 49L2 52L8 47Q10 59 3 60L-2 59Q-6 66 -15 62Q-24 69 -25 61Z',g(-23,47,-18,65,'#b36a53','#814440','#6a3b46'));
    l('M-28 55Q-27 46 -22 42Q-21 48 -25 58M-15 65Q-15 59 -12 51M-3 62Q-3 57 0 52M8 54L8 50',edge,2.7);
    e(-13,43,1.3,1.3,'#9b503d');e(-5,45,1.6,1.4,'#a76445');
  }
  function leatherFar(c){
    const {p,g}=global.FieldArt.pen(c),edge='#09050e';
    p('M-10 -12L8 -10L6 18L0 38L-20 38L-26 23Z','#582837',3.3,edge);
    p('M-20 16L-10 -18L10 -15L10 22L-1 30L-24 25Z',g(-22,-4,9,1,'#ffb644','#6e6c85','#22213b'),3,edge);
    p('M-20 15Q-7 14 4 22L2 30Q-6 24 -22 22Z','#7c2839',2.3,edge);
    p('M-17 16L-15 17L-15 22L-18 21Z','#ffbb48');
  }
  function leatherClaw(c){
    const {p,l,g}=global.FieldArt.pen(c),edge='#09050e';
    p('M-10 -8L13 -2Q12 12 -8 23L-22 11Z',g(-18,0,5,13,'#ffdf76','#d98053','#633343'),3.3,edge);
    p('M-20 10L-9 -6L-1 -3L-13 12Z',g(-19,4,-11,11,'#ffec68','#fda240','#a35845'));
    p('M-41 26Q-32 4 -15 9Q-1 12 0 23Q2 31 -4 33L-7 33Q-2 40 -12 44Q-15 55 -25 50Q-45 51 -41 26Z',g(-38,16,-11,28,'#ffcb71','#bd7650','#96534d','#623746'),3.45,edge);
    p('M-40 36Q-42 12 -23 11L-13 12Q-38 13 -37 41Z','#ffcf6a');
    p('M-35 32Q-35 16 -18 15Q-31 20 -30 34Z','#f0b467');
    p('M-30 27L-22 21L-13 21Q-16 33 -6 35L-13 39L-18 33L-21 37L-26 35Z','#1d101c',2.5,edge);
    p('M-37 34Q-36 29 -33 27Q-34 38 -27 42L-29 48Q-37 47 -37 34Z',g(-35,27,-29,46,'#b16948','#633342'));
    p('M-25 36L-21 33Q-21 40 -15 44Q-15 51 -25 48Z','#683949');
    p('M-17 31Q-15 34 -9 36L-10 41Q-16 41 -17 31Z','#693947');
    l('M-7 33Q-17 35 -13 23L-19 21L-18 18M-19 21Q-29 23 -24 36Q-24 41 -30 38Q-38 34 -31 22M-7 34Q-4 43 -13 43Q-20 41 -20 31M-27 50Q-26 42 -24 40',edge,2.7);
    l('M-32 28Q-33 34 -30 36','#d68b5c',2.05);
  }
  function leatherThigh(c){
    const {p,l,g}=global.FieldArt.pen(c),edge='#09050e';
    p('M-3 -26Q21 -20 14 9L-32 37Q-38 49 -55 46Q-68 41 -65 23Q-64 13 -41 -2Z',g(-57,8,-25,38,'#453d5d','#292948','#101026'),3.7,edge);
    p('M-63 30Q-64 15 -42 1L-50 10Q-61 20 -59 36L-55 43Q-62 38 -63 30Z',g(-63,22,-49,26,'#d76f51','#a65451','#594055'));
    p('M-51 26L-38 11L-21 7L-29 12L-14 16Q-31 16 -45 27L-34 34L-36 43L-45 35L-47 43Z','#282949');
    p('M-48 30Q-37 34 -30 29L-12 21L-34 36L-35 42Q-36 35 -48 30Z','#100f26');
    p('M-28 1L-22 4L-20 11L-15 14L-25 11Z','#453450');
    l('M-29 4Q-24 13 -1 15','#110f25',2.4);
  }
  function leatherKnee(c){
    const {p,l,g}=global.FieldArt.pen(c),edge='#09050e';
    p('M-14 -7Q-19 8 -12 32Q1 40 14 33L17 15L14 6L-1 3Z',g(-15,-1,18,8,'#323259','#252748','#101027'));
    p('M-14 -5Q-16 5 -10 23Q-17 16 -14 -5Z','#b85b56');
    p('M-4 4Q8 10 14 3L17 13L13 22L5 22L7 18Q0 15 -4 4Z',g(6,5,8,19,'#110e28','#202243'));
    p('M-1 15Q4 19 14 19L13 24L3 25L6 22Z','#16142c');
    l('M-15 -6Q-20 6 -12 29M12 5Q21 12 14 30',edge,3.2);
  }
  function leatherRoll(c){
    const {p,l,g}=global.FieldArt.pen(c),edge='#09050e';
    c.scale(1.46,1.46);
    c.translate(-1,-42);
    p('M-17 24Q4 27 23 20Q27 24 26 35Q8 43 -14 38Q-20 35 -17 24Z',g(-18,30,26,22,'#ac5844','#46344f','#20192f'),3.65,edge);
    p('M-15 26Q-1 28 11 25Q5 29 -12 29L-10 36Q-18 35 -15 26Z',g(-16,28,12,26,'#f99349','#b56947','#5e3c4c'));
    p('M-9 30L15 25L13 31L18 35L1 37Q2 33 -9 30Z','#382d47');
    l('M-8 31Q0 32 0 38','#1c1427',1.8);
  }
  function leatherRear(c){
    const {p,l,g}=global.FieldArt.pen(c),edge='#09050e';
    p('M-20 -16L12 -17Q20 -13 23 28L30 45Q24 57 11 59Q-11 60 -14 31Z',g(-15,11,6,64,'#16102a','#252547','#14132a'),3.8,edge);
    p('M-15 14Q-14 51 9 55Q-7 48 -15 14Z','#853c4d');
    p('M-6 28L6 34L6 27L16 41L-2 49L-7 40Z','#272645');
  }
  function leatherCalf(c){
    const {p,l,g}=global.FieldArt.pen(c),edge='#09050e';
    p('M-7 -9Q-3 15 26 28Q44 29 44 6L23 -13L22 1L11 2Z',g(-2,-3,30,5,'#26284c','#101028'));
    l('M-7 -12Q-5 12 23 25M25 -8L42 9',edge,3.2);
    p('M-5 -9Q-4 2 7 11L0 1Z','#903449');
    p('M1 4Q13 11 22 1L16 11L32 10L20 22Q7 17 1 4Z','#25233e');
  }
  function leatherFold(c){
    const {p,g}=global.FieldArt.pen(c),edge='#09050e';
    c.scale(1.46,1.46);c.rotate(.277);
    c.translate(-36,-20);
    p('M10 15Q28 15 38 -8Q48 -8 52 3Q41 26 21 27Q14 26 10 15Z',g(20,10,45,19,'#6e5368','#332e4a','#211a31'),3.6,edge);
    p('M14 17Q31 18 42 -5L46 -3Q37 18 18 20Z','#443c5d');
    p('M14 17Q29 19 39 3Q31 19 17 20Z',g(15,17,34,11,'#aa6350','#55384d'));
  }
  function leatherBelt(c){
    const {p,g}=global.FieldArt.pen(c),edge='#09050e';
    p('M-28 -29Q11 -39 17 -16L18 3Q-2 17 -34 8Z',g(-15,-14,9,0,'#302746','#181228'),3.2,edge);
  }
  function biker(put){
    // Bake the illustrated links in their neutral angles. The gait
    // solver can now turn each plate about the actual cloth seam.
    function arm(id,rest,render){
      put(id,-153,-165,271,300,c=>{
        c.scale(1.46,1.46);c.rotate(-rest);render(c);
      });
    }
    arm('coat',-.102,leatherVest);
    arm('sleeve1',.224,leatherArm);
    arm('fore1',.718,leatherFist);
    arm('sleeve0',-.67,leatherFar);
    arm('fore0',-.539,leatherClaw);
    arm('waist',-.042,leatherBelt);
    arm('thigh1',1.038,leatherThigh);
    arm('shin1',-.02,leatherKnee);
    arm('thigh0',.135,leatherRear);
    arm('shin0',-1.167,leatherCalf);
    put('shoe0',-85,-65,160,142,leatherHeel);
    put('shoe1',-85,-62,145,131,leatherBoot);
    put('cuff0',-58,-57,114,96,leatherFold);
    put('cuff1',-58,-57,114,96,leatherRoll);
  }
  function hoodie(c){
    const {paint,line}=pens(c);
    const teal='#43cfbc',mid='#15889c',blue='#24416c',base='#171b3d',aqua='#a0fff0';
    paint('M-87 -108 L-67 -143 L-13 -147 L30 -133 L46 -101 L33 -75 L48 -30 L43 -21 L60 3 L29 6 L21 1 L7 12 L-3 3 L-26 8 L-40 5 L-56 16 L-48 -7 L-77 -71Z',mid,6.1);
    paint('M-61 -131 L23 -113 L29 -58 L42 -43 L29 -46 L44 -21 L2 -28 L19 -13 L-17 -8 L-37 -29 L-48 -64Z',blue);
    paint('M-73 -99 L-57 -108 L-56 -72 L-36 -54 L-43 -51 L-20 -36 L-41 -33 L-45 -8 L-56 -20Z',teal);
    paint('M-71 -113 Q-14 -204 42 -152 L64 -122 L52 -123 L69 -101 Q40 -120 9 -89 Q-7 -74 -31 -66 L-55 -75Z',blue,6.4);
    paint('M-42 -110 Q-5 -169 39 -147 L56 -126 L34 -134 L52 -116 Q28 -128 0 -105 L-25 -88Z',teal);
    paint('M-21 -132 Q5 -166 35 -144 Q10 -149 -21 -128Z',aqua);
    paint('M-71 -107 L-37 -86 L-18 -100 L-3 -118 L-1 -88 L-27 -73 L-51 -81 L-40 -61 L-66 -69Z',base,4.5);
    paint('M-79 -79 L-63 -66 L-53 -27 L-44 -8 L-54 -12Z',gold);
    line('M-45 -76 L-33 -44 M-28 -78 L-15 -48',base,8);
    line('M-45 -76 L-33 -44 M-28 -78 L-15 -48',paper,4.4);
    paint('M-39 -23 L-14 -33 L13 -25 L25 -10 L-6 -9 L-23 1Z',blue,4.7);
  }

  // Draw the sleeve along its actual bone so changing an elbow never
  // produces a gap at the rolled cuff.
  function tunic(c,k,near){
    const {paint}=pens(c),p=roles[k];
    const [rim,tone,shade]=p.face;
    const lab=k==='scientist',fire=k==='exploder',vest=k==='bucket';
    const [light,mid,shadow,low]=lab?['#fff3d4','#ede6d9','#9490b2','#4a466a']:
      fire?['#fadc83','#bda13e','#8b563b','#4a2d37']:
      vest?['#ffb65b','#ff8634','#d1462a','#822f37']:['#7ffce8','#27a39f','#285c7e','#243453'];
    const [x,y]=p.elbows[+near];
    c.save();c.rotate(Math.atan2(y,x));c.scale(Math.hypot(x,y)/64,1);
    paint('M-6 -16 Q14 -26 33 -21 L69 -18 Q87 -13 79 11 Q73 19 64 19 L25 21 L3 15Z',tone,5.9);
    paint('M19 -12 L37 3 L64 11 L75 7 L68 15 L26 17Z',shade);
    paint('M43 -18 L61 -15 L75 -10 L66 -8 L52 -10Z',rim);
    paint('M-22 -8 Q-9 -40 32 -25 L41 -21 L38 3 L44 14 L34 27 Q-26 30 -22 -8Z',mid,6.2);
    paint('M-17 1 L-7 -1 L-4 5 L1 -2 L13 7 L22 4 L36 11 L37 16 L29 21 Q-13 25 -17 1Z',shadow);
    paint('M-13 11 L12 15 L24 11 L35 19 L20 23 L1 21Z',low);
    paint('M-19 -5 Q-8 -33 25 -24 L35 -21 Q-5 -19 -10 3Z',light);
    paint('M-18 7 Q-22 -13 -3 -20 L-10 -10 L-13 9Z',gold);
    paint('M33 -24 L41 -25 L47 -16 L44 17 L35 25 L28 18 L32 9Z',vest?'#d93032':shadow,4.4);
    paint('M37 -22 L43 -16 L40 4 L36 8Z',vest?warm:light);
    c.restore();
  }

  function trousers(c,k,near){
    c.save();c.scale(1,1.095);
    global.DockSuit.thigh(c,0,roles[k],near);
    c.restore();
  }
  function socks(c){
    const {paint,line}=pens(c);
    paint('M-22 -6 L9 -13 L22 2 L16 55 L13 63 L-21 62 L-26 12Z','#343258',5.4);
    paint('M-25 -12 L21 -15 L27 11 L18 21 L-21 26 L-30 20Z','#865ba7',5.6);
    paint('M-25 -9 L-13 -10 L-14 21 L-24 19Z',warm);
    paint('M-8 -1 L17 -10 L23 7 L14 18 L-4 20Z','#552f6d');
    line('M-19 35 L11 29 M-15 44 L8 39','#ffe28e',4.2);
  }

  function shoe(c,k){
    const p=roles[k]||k;
    const {paint,line}=pens(c);
    const [top,side,shade,dark]=p.boot;
    const canvas=k==='leaper',sole=canvas?'#ead9b5':dark,tip=canvas?'#fff5cd':warm;
    paint('M-70 23 Q-67 3 -39 4 L-23 -19 L-16 -27 L4 -20 L22 -24 L29 -18 L27 -7 Q28 6 34 14 L34 29 L19 35 L-9 31 L-25 36 L-63 32Z',side,5.9);
    paint('M6 -18 L21 -20 L25 -17 Q18 -5 26 6 L32 17 L30 25 L11 29 L-17 23 L-5 14 L-14 6 L-8 -4 L-4 4 L9 0Z',shade);
    paint('M22 -3 L18 11 L25 17 L19 24 L28 21 L29 14Z',dark);
    paint('M-66 16 Q-56 1 -37 6 L-22 12 L-18 25 L-66 24Z',canvas?tip:shade);
    paint('M-65 21 Q-63 6 -46 7 L-36 11 Q-56 11 -57 23Z',tip);
    paint('M-38 4 L-19 -24 L-12 -24 L-10 -5 L-18 13 L-24 16Z',dark,4.4);
    line('M-30 3 L-18 7 M-24 -5 L-13 -1 M-19 -13 L-10 -9',top,3.2);
    if(canvas){
      paint('M-8 9 L19 -8 L11 8 L-16 20Z','#65dbcd');
      line('M-6 7 L12 -5',paper,3.5);
    }
    paint('M-73 21 Q-47 26 -20 23 Q-5 19 6 20 L29 17 L34 22 L33 36 L29 41 L11 41 L6 36 L-12 36 L-16 42 L-29 42 L-34 37 L-41 37 L-46 42 L-57 42 L-62 37 L-72 35Z',sole,5.3);
    paint('M-69 25 L-24 27 L-31 31 L-67 32Z M7 24 L30 21 L27 25Z',canvas?'#c16f50':shade);
    paint('M-70 24 L-60 26 L-62 33 L-69 32Z',tip);
  }
  function belt(c,k){
    global.DockSuit.waist(c,0,roles[k]);
  }
  function laboratory(c){
    const {paint}=pens(c);
    // Faded hospital whites. The rear skirt and the tucked shirt turn
    // under the rib cage while the near lapel catches the sky.
    paint('M-80 -116 L-51 -118 L5 -65 L-9 -18 L-59 35 L-82 29 L-75 21 L-87 20 L-62 -15 L-79 -54 L-83 -83Z','#8d80a0',6.1);
    paint('M-74 -95 L-51 -104 L-35 -52 L-25 -22 L-71 21 L-55 -13Z','#584d70');
    paint('M-65 -145 L-12 -150 L35 -110 L28 -42 L10 -17 L-30 -25 L-47 -78 L-66 -85Z','#705052',5.5);
    paint('M-66 -107 L-26 -80 L-13 -87 L12 -92 L19 -22 L-24 -3 L-56 -54Z','#727f9a',5.2);
    paint('M-24 -73 L-11 -97 L19 -32 L-2 -37 L-19 -58 L-27 -50Z','#454361');
    paint('M-9 -141 Q48 -126 59 -91 L41 -56 L79 15 L54 10 L62 39 L37 27 L23 42 L11 8 L-8 -15 L-36 -76 L-24 -109Z','#f4e6d3',6.4);
    paint('M15 -99 L46 -85 L37 -58 L68 5 L50 -2 L50 28 L33 17 L24 33 L13 3 L0 -18 L-16 -60 L10 -43Z','#9a96b7');
    paint('M26 -69 L58 -25 L31 -38 L33 -22 L9 -50Z M24 5 L42 17 L27 17Z','#625c83');
    paint('M-28 -118 L-11 -145 L21 -127 L1 -109 L5 -98 L-1 -88 L-2 -54 L-31 -81 L-49 -76Z','#eae5da',4.8);
    paint('M-28 -114 L-13 -141 L11 -128 L-3 -126Z',gold);
    paint('M-33 -93 L-10 -69 L-13 -98Z','#a0abc9');
    paint('M-72 -83 L-57 -89 L-40 -77 L-53 -45 L-67 -62Z',paper,4.2);
    paint('M5 -57 L36 -61 L42 -47 L26 -30 L10 -32Z','#7896b3',3.3);
    paint('M11 -57 L26 -56 L29 -42 L16 -41Z','#6cf1ea');
  }
  function necktie(c){
    const {paint}=pens(c);
    paint('M-4 -5 L8 -3 L14 29 L10 42 L21 69 L13 89 L-1 75 L-2 48 L2 31Z','#df3240',4.8);
    paint('M-10 -7 L-4 -12 L10 -10 L11 0 L6 8 L-3 7Z','#c12336',4.2);
    paint('M0 50 L10 40 L18 65 L12 83 L4 72Z','#a62042');
    paint('M-5 -6 L5 -7 L0 0 L-5 -2Z',warm);
  }

  function industry(c){
    const {paint}=pens(c);
    // Suspender straps wrap around the front of a broad barrel chest.
    paint('M-65 -162 L-29 -175 L-17 -145 L12 -128 L30 -119 L18 -78 L-32 -74 L-53 -101 L-53 -122Z','#915455',5.9);
    paint('M-45 -134 L-22 -118 L-21 -135 L-32 -163 L-49 -160Z','#533040');
    paint('M-83 -111 Q-38 -139 3 -134 Q54 -116 42 -35 L-14 -14 L-65 -28Z','#ff9623',5.9);
    paint('M-48 -108 L-12 -138 L33 -101 L35 -58 L-9 -70 L6 -52 L-57 -73Z','#c93e2b');
    paint('M-81 -80 L-57 -63 L10 -58 L42 -35 L43 -1 L-47 -2 L-66 -21Z','#4162a7',5.6);
    paint('M-61 -54 L4 -45 L33 -23 L28 -7 L-39 -8 L-55 -26Z','#252c58');
    paint('M-49 -54 L-14 -50 L-11 -27 L-26 -21 L-46 -28Z','#4763a0',4.4);
    function strap(x,y,r,far){
      c.save();c.translate(x,y);c.rotate(r);
      paint('M-12 -59 Q-11 -78 19 -87 L34 -80 Q10 -74 10 -54 L11 -1 L-11 0Z','#f76824',5.1);
      paint('M-8 -59 Q-4 -79 15 -81 L0 -68 L-4 -10 L-9 -9Z',gold);
      paint('M-10 -31 L10 -32 L10 -19 L-10 -18Z',far?'#ac9687':paper,2.6);
      paint('M-13 -12 L13 -14 L13 7 L-11 8Z','#554760',4.8);
      paint('M-7 -8 L5 -8 L4 -3 L-6 -2Z',gold);
      c.restore();
    }
    strap(-67,-55,-.2,true);
    strap(-4,-48,-.25,false);
  }

  function furnace(c){
    const {paint,line}=pens(c);
    // The canvas jacket is scorched from within. Molten fissures lead
    // down to the three blisters. Those are painted on their own hinge.
    paint('M-65 -164 L-23 -168 L-6 -148 L17 -141 L23 -103 L12 -67 L-3 -32 L-61 -15 L-79 -51 L-96 -99Z','#9a3336',6);
    paint('M-81 -115 L-59 -106 L-44 -114 L-36 -133 L-39 -149 L-62 -154Z','#49263a');
    line('M-71 -119 L-61 -106 L-48 -107 L-58 -88 L-48 -74 L-48 -56','#ff7427',8.4);
    line('M-79 -141 L-61 -106 L-48 -107 L-58 -88 L-48 -74 L-48 -56','#ffce46',3.8);
    paint('M-99 -112 L-69 -94 L-75 -83 L-61 -66 L-65 -23 L-84 -4 L-82 -27 L-97 -17 L-103 -69Z','#f5bd49',6);
    paint('M-96 -90 L-78 -85 L-91 -55 L-84 -35 L-96 -29Z','#ff7f29');
    paint('M-30 -105 Q-8 -162 41 -141 L62 -99 L57 -77 L86 -28 L73 -26 L80 -8 L57 -17 L41 8 L28 -9 L18 7 L-9 -5 L-28 -40Z','#b18641',6.4);
    paint('M-6 -122 L34 -126 L42 -88 L36 -76 L71 -36 L41 -39 L52 -31 L24 -7 L17 -23 L11 -12 L0 -18 L9 -63 L-10 -70Z','#763b3e');
    paint('M8 -125 L58 -101 L25 -91 L42 -60 L14 -67 L-4 -97Z','#462738');
    paint('M-39 -118 L-8 -141 L5 -138 L-10 -104 L2 -87 L-12 -50 L-32 -75Z','#e3b94f',4.9);
    paint('M-36 -116 L-10 -138 L-27 -109 L-25 -86Z',gold);
    line('M-6 -41 L9 -56 L32 -46 L23 -39 L37 -20','#ff7130',7);
    line('M-6 -41 L9 -56 L32 -46 L23 -39 L37 -20','#ffef72',3.6);
  }

  function coal(c,n){
    const {paint,line,spot}=pens(c);
    const hot=['#b44030','#ee441e','#ff8a24'][n];
    const core=['#ffad38','#ffef66','#fffaba'][n];
    // Hold the value at close range. No flashing full-screen effect.
    paint('M-30 -30 L-26 -45 L-17 -49 L1 -40 L14 -46 L31 -34 L26 -22 L36 -11 L46 18 L37 31 L29 37 L11 38 L1 43 L-19 37 L-37 34 L-44 19 L-40 -7Z',n===2?'#e83a1e':'#772336',5.9);
    paint('M-32 -9 L-19 -5 L-8 -11 L2 -1 L-3 -21 L8 -16 L12 -7 L21 -16 L17 2 L32 4 L18 9 L22 30 L8 17 L3 28 L-4 19 L-7 32Z',hot);
    line('M-30 -17 L-8 6 L-1 -5 L28 -20 M3 6 L10 28 M14 19 L32 29',core,3+n*2.7);
    for(const [x,y,r] of [[-13,-25,12],[-16,11,18],[21,12,10],[3,-12,4]]){
      const size=r*(1+n*.135);
      spot(x,y+3,size+3,size+2,'#571929');
      spot(x,y,size,size,hot);
      spot(x-1,y-2,size*(.58+n*.15),size*(.6+n*.15),core);
      spot(x-size*.32,y-size*.31,size*.26,size*.26,n?'#ffffda':'#ffed93');
    }
  }

  function fieldShin(c,k){
    global.DockSuit.shin(c,0,roles[k],true);
    if(k==='scientist')return;
    const {paint}=pens(c);
    const fire=k==='exploder';
    paint('M-27 -6 L-13 -17 L9 -13 L15 5 L8 22 L-18 25 L-28 15Z',fire?'#a55636':'#7682a0',5.2);
    paint('M-23 -5 L-12 -13 L1 -11 L-5 12 L-19 4Z',fire?warm:'#f1bb77');
    paint('M5 -8 L11 5 L3 20 L-12 21 L-6 15Z',night);
  }

  function field(k,put){
    const anchor=global.StreetHeads.stricken(k,put);
    const lab=k==='scientist',fire=k==='exploder',deep=k==='bucket';
    put('coat',-119,-181,221,240,lab?laboratory:fire?furnace:industry);
    if(lab){
      put('tie',-20,-21,48,119,necktie);
      anchor.tie=[-44*unit,-86*unit];
    }
    if(fire){
      for(let j=0;j<3;j++)put('coal'+j,-65,-63,133,126,c=>coal(c,j));
      anchor.coal=[-46*unit,-48*unit];
    }
    put('waist',-57,-36,105,73,c=>belt(c,k));
    for(let i=0;i<2;i++){
      const side=!!i;
      put('sleeve'+i,-86,-41,181,125,c=>tunic(c,k,side));
      put('fore'+i,-102,-33,185,170,c=>forearm(c,k,side));
      put('thigh'+i,-42,-28,85,115,c=>{
        c.scale(deep?1.09:1,fire?.85:1);
        trousers(c,k,side);
      });
      put('shin'+i,-37,-21,74,95,c=>{
        c.scale(1,lab?1:fire?.79:.84);
        fieldShin(c,k);
      });
    }
    put('shoe1',-81,-32,122,85,c=>{
      shoe(c,k);
      if(deep){
        const {paint,line,spot,wash}=pens(c);
        paint('M-71 21 Q-65 6 -45 6 L-32 12 L-28 24 L-52 28 L-72 24Z',
          wash(-65,8,-56,30,'#f1dab9','#8c8691','#554755','#2b1d2b'),3.1);
        line('M-68 20 L-58 13 L-48 12 M-64 23 L-56 17',paper,2.4);
        spot(-38,18,3.3,3,ink);
      }
    });
    return anchor;
  }

  function forearm(c,k,near){
    const p=roles[k];
    if(near){
      // Register the open hand to the exact rail/cable and crate sockets.
      // The rope remains inside the knuckles when the elbow flexes.
      const [x,y]=p.elbows[1],u=p.hand[0]/unit-x,v=p.hand[1]/unit-y;
      const ax=13.59,ay=55.44;
      const angle=Math.atan2(ay,ax)-Math.atan2(v,u);
      const ratio=Math.hypot(u,v)/Math.hypot(ax,ay);
      c.rotate(-angle);c.scale(ratio,ratio);
    }
    global.DockSuit.forearm(c,k==='leaper'?2:k==='scientist'?1:k==='bucket'?4:0,p,near);
    if(k==='exploder'){
      const {line}=pens(c);
      const mark=near?'M-6 2 L4 8 L1 21 L8 25 L-1 35 M1 21 L-11 20':'M-7 -4 L-23 5 L-34 -1 L-43 7';
      line(mark,'#c52a16',5.4);line(mark,'#ffb223',2.2);
    }
  }

  function leatherHeel(c){
    c.scale(1.46,1.46);c.rotate(.318);
    const {p,l,g}=global.FieldArt.pen(c),edge='#09050e';
    p('M-19 -5Q-21 -23 -5 -21Q11 -24 22 -8Q33 3 27 19L1 37L-28 38Q-37 35 -28 20L-17 14Z',g(-17,-7,28,14,'#80402f','#542035','#36162b'),3.7,edge);
    p('M-5 -9L7 -18Q22 -3 24 6L10 22L5 30L-24 32L-6 25L0 4Z',g(0,-11,11,20,'#36172b','#73343d','#411c2e'));
    p('M-18 17L-15 -6L-2 -6L3 6L-4 25Z','#3c1728',2.45,edge);
    l('M-15 9L-3 9M-18 15L-6 16',edge,5.45);
    l('M-15 8L-4 9M-17 14L-6 16','#a4482c',2.15);
    p('M-16 10L-14 7L-9 8Z M-18 15L-16 13L-12 14Z','#ffb33a');
    p('M-32 33Q-34 20 -16 16Q-2 15 3 27L0 34Q-22 37 -32 33Z',g(-19,18,-15,36,'#853b30','#682e34','#2e1728'),2.15,edge);
    p('M-31 31Q-30 16 -9 19Q-25 20 -27 33Z',g(-30,32,-14,18,'#de6126','#ffa139'));
    p('M-25 31Q-11 30 -1 23L2 28Q-4 35 -25 31Z','#34172a');
    p('M-33 31Q-20 37 -2 32Q6 30 13 16Q24 5 25 -1L35 15L25 28L20 24L15 28L12 36Q-7 49 -34 42Z',g(-3,21,5,39,'#702939','#512736','#251326'),3.85,edge);
    p('M-31 35Q-20 39 -4 35Q-14 39 -28 38L-28 41L-31 40Z',g(-31,38,-8,36,'#d76f32','#874143','#502138'));
    l('M-7 44L-7 40M0 43L2 40M14 31L18 21',edge,2.1);
  }
  function leatherBoot(c){
    c.scale(1.46,1.46);
    const {p,l,g}=global.FieldArt.pen(c),edge='#09050e';
    p('M-16 6Q-20 -7 -16 -12Q-10 -23 2 -22Q15 -23 20 -11L23 3Q30 15 26 27L-45 31L-47 24Q-45 6 -16 6Z',g(-21,-17,2,32,'#83402e','#552338','#2e182e'),4,edge);
    p('M-10 -6L18 -11Q31 22 13 19L-5 23Q12 6 -10 -6Z',g(8,-9,21,25,'#281225','#5e2a36','#32172e'));
    p('M-13 6L-6 5L-9 11L-3 9Q9 5 8 -4Q14 9 -9 17Z','#6a2e3b');
    p('M-22 9L-15 -9L-3 -8L1 4L-13 13Z','#3a1826',2.3,edge);
    l('M-15 2Q-8 1 -3 5 M-19 8Q-15 5 -9 10',edge,5.5);
    l('M-14 2Q-9 2 -5 5 M-18 8Q-13 6 -10 10','#aa4726',2.2);
    p('M-19 9L-16 6L-12 8Z M-15 4L-14 1L-9 2Z','#ee8d32');
    p('M-46 24Q-44 7 -25 8Q-10 7 -8 26L-25 28Q-43 28 -46 24Z',g(-25,7,-21,29,'#994835','#622735','#2d162b'),2.15,edge);
    p('M-45 22Q-42 5 -16 12Q-37 10 -41 24Z',g(-44,22,-24,8,'#ec7927','#ffab3c'));
    p('M-42 21Q-22 23 -11 17L-9 25L-35 25Z','#361a2c');
    p('M-49 22Q-30 27 -8 24L26 18L28 29L4 33L2 29Q-5 29 -4 33Q-30 38 -50 32Z',g(-31,20,-22,35,'#874436','#412436','#211324'),4.15,edge);
    p('M-47 24Q-32 28 -9 26Q-20 29 -44 28L-44 32L-47 31Z',g(-46,25,-25,26,'#ffb033','#ae5433','#65313a'));
    l('M-29 35L-29 31M-22 34L-21 32',edge,1.85);
  }
  function fast(k,put){
    const head=global.StreetHeads.fast(k,put);
    if(k==='runner'){
      biker(put);
      return head;
    }
    put('coat',-119,-178,200,208,hoodie);
    put('waist',-57,-36,105,73,c=>belt(c,k));
    for(let i=0;i<2;i++){
      const side=!!i;
      put('sleeve'+i,-76,-40,165,116,c=>tunic(c,k,side));
      put('fore'+i,-102,-32,185,158,c=>forearm(c,k,side));
      put('thigh'+i,-42,-28,85,115,c=>trousers(c,k,side));
      put('shin'+i,-40,-24,80,98,c=>socks(c));
    }
    put('shoe1',-79,-32,122,85,c=>shoe(c,k));
    return head;
  }

  function dress(k){
    const p=roles[k];
    p.face=global.StreetHeads.colors[k].face;
    const pieces={};
    function put(id,x,y,w,h,draw){
      const canvas=document.createElement('canvas');
      canvas.width=w;canvas.height=h;
      const c=canvas.getContext('2d',{willReadFrequently:true});
      c.translate(-x,-y);
      draw(c);
      if(k!=='runner'&&id.endsWith('0')){
        c.globalCompositeOperation='source-atop';
        c.fillStyle=id==='fore0'?'#27193121':'#1f1b3c45';
        c.fillRect(x,y,w,h);
      }
      pieces[id]=global.InkBinding.cut(id,canvas,-x,-y,unit,unit);
    }
    const head=k==='runner'||k==='leaper'?fast(k,put):field(k,put);
    const page=global.InkBinding.pack(Object.values(pieces),p.width);
    pieces.shoe0 ||= pieces.shoe1;
    const elbows=p.elbows.map(pair=>pair.map(v=>v*unit));
    return {pieces,page,sockets:{...head,elbows,hand:p.hand,capacity:16}};
  }
  global.StreetSuits={has:k=>!!roles[k],dress,shoe};
})(window);
