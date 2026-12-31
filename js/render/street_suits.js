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
    p('M-52 -18Q-31 -17 -3 -15L6 -8L2 4Q-20 1 -37 -1L-53 -5Z',g(-44,-16,-36,-1,'#6e2929','#381526','#1a0f1d'),3.6,edge);
    p('M-50 -15Q-45 -16 -42 -13L-42 -4L-50 -6Z M-39 -13L-33 -11L-31 -3L-38 -4Z',g(-50,-14,-44,-3,'#f87824','#b63d20','#742125'));
    p('M-48 -16L-46 -15L-46 -7L-50 -7Z','#ff982d');
    p('M-74 -71L-56 -84L-28 -88Q-32 -54 5 -19L4 -7Q-12 0 -29 -5L-47 -14Q-54 -16 -54 -24Q-68 -35 -74 -71Z',g(-55,-52,-20,-6,'#a33728','#e86521','#b84420','#78272a'),3.2,edge);
    p('M-72 -66L-56 -58L-40 -68L-32 -74L-34 -46L-45 -49Q-57 -50 -66 -53Z','#74302d');
    p('M-68 -51Q-59 -47 -43 -47L-49 -46L-35 -44Q-42 -38 -58 -42L-52 -38L-61 -41Q-57 -34 -51 -29Q-63 -35 -68 -51Z',g(-69,-50,-46,-45,'#ffb334','#f47520','#d85420'));
    p('M-57 -37Q-43 -32 -35 -36L-27 -30Q-45 -22 -57 -37Z M-51 -21Q-32 -15 -19 -20Q-33 -12 -48 -16L-40 -13L-48 -15Z',g(-49,-39,-44,-28,'#a33923','#6d2023','#973225'));
    p('M-54 -29Q-39 -21 -27 -28L-22 -24Q-34 -19 -48 -23L-47 -21L-53 -24Z M-47 -17Q-37 -13 -25 -13Q-39 -11 -46 -14Z',g(-47,-31,-42,-20,'#ff8926','#f66520','#c34b25'));
    p('M-72 -85L-47 -103L-36 -89L-40 -68Q-43 -59 -53 -56L-67 -65L-70 -71Z',g(-65,-88,-42,-74,'#2d1220','#6c3340','#935153'),3.6,edge);
    p('M-66 -73L-47 -89L-50 -75L-55 -69L-49 -64L-56 -59L-64 -65Z','#1b0f1c');
    p('M-43 -94Q-28 -107 -7 -98L3 -92L-5 -69L10 -40L7 -17L-5 -10Q-49 -48 -43 -94Z',g(-36,-98,3,-17,'#676783','#454362','#2d2b45'),3.55,edge);
    p('M-40 -91L-23 -96L-10 -95L-20 -56L4 -26L0 -21L-18 -38Q-38 -63 -40 -91Z',g(-35,-94,2,-24,'#4e547c','#29293f','#191829'));
    p('M-41 -84Q-38 -55 -13 -36L-1 -22L-7 -15Q-38 -44 -41 -84Z',g(-32,-73,-12,-29,'#67658c','#37344d','#393956'));
    p('M-31 -62Q-28 -56 -23 -54L-27 -53Z M-11 -26Q-7 -29 -3 -24L-7 -19L-13 -23Z',g(-12,-27,-7,-20,'#817f99','#39324e'));
    p('M-16 -84L-15 -78L-19 -71L-18 -62L-23 -71Z','#101224');
    p('M-58 -36Q-47 -29 -33 -32Q-44 -24 -55 -33Z M-49 -18Q-33 -14 -21 -17Q-35 -11 -49 -18Z','#74232b');
    p('M-34 -58Q-30 -60 -29 -55L-32 -54L-35 -56Z M-21 -41L-17 -38L-20 -35L-24 -38Z','#ffbf3e',1.45,'#181426');
    l('M-43 -92Q-56 -69 -43 -52Q-50 -76 -32 -98',edge,2.4);
  }
  function leatherArm(c){
    const {p,l,g}=global.FieldArt.pen(c),edge='#09050e';
    p('M-22 -29Q0 -38 16 -23L25 -13L15 22L-3 24Q-48 -1 -22 -29Z',g(-23,-25,-15,13,'#a87541','#e2bf8e','#776579','#302944'),3.1,edge);
    p('M2 23Q-6 21 -13 14Q-27 -1 -15 -21Q-3 -36 14 -22Q31 -19 25 -3L19 19Z',g(5,-25,-9,15,'#d9b8a6','#a6a4b8','#8485a0','#393752'),3.3,edge);
    p('M-16 -7Q-12 0 -7 0L2 11L1 18Q-13 14 -16 -7Z','#747794');
    p('M-15 -19Q-8 -32 3 -27L15 -20Q22 -21 24 -14L18 -16L20 -11L12 -17L5 -14Q1 -22 -15 -19Z','#d5c6bf');
    p('M-28 1Q-37 -20 -17 -30L-8 -29Q-25 -20 -21 10Z',g(-26,-23,-22,2,'#c18648','#dab886','#786962'));
    p('M-1 -14Q1 -19 6 -15Z M18 -14L24 -10L23 -3Z','#2e2342');
    p('M-10 16Q-9 -5 11 -12Q24 -8 35 10L43 28L40 40L17 40L0 25Z',g(20,-6,4,24,'#f8bd84','#eb9d68','#a6534c','#603144'),3.3,edge);
    p('M-8 12Q-6 0 3 -4Q16 -2 23 10L20 13Q13 6 4 4Q0 4 -2 9L10 23L6 28Z','#904241');
    p('M-3 10Q-1 0 16 15L10 24Q1 19 -3 10Z','#e98757');
    p('M7 25Q13 8 30 6Q39 6 42 17Q26 19 19 36Z',g(20,7,30,30,'#dc181a','#ee1e16','#ad0c1a'),3,edge);
    p('M8 24Q16 10 29 7L33 8Q28 9 26 11L31 16L27 14Q16 14 9 27Z','#f94121');
  }
  function leatherFist(c){
    const {p,l,e,g}=global.FieldArt.pen(c),edge='#09050e';
    // Feather the elbow into the upper arm. Only its outer contour is inked.
    p('M0 -19Q13 -22 20 -10Q28 1 17 14L2 36L-15 31L-13 7Q-13 -9 0 -19Z',g(-7,-10,19,15,'#fdbe7d','#eea96b','#a55b50'));
    p('M-12 16Q-6 -3 10 -10L4 -11L-1 -21L10 -20Q22 -10 22 -4L13 -11L14 3L4 23Z','#f1ac6c');
    p('M1 27L3 15L8 16L11 19Q20 7 20 -6L22 3Q18 19 3 33Z M-10 14L-8 9L-5 10L-3 15L-9 16Z','#9f4840');
    p('M5 18L9 20L2 25Z M-8 11L-6 14L-8 15Z','#753143');
    l('M9 -21Q22 -13 23 -2Q24 6 3 33M-15 30L-13 9Q-13 -5 1 -10',edge,3.65);
    p('M-13 0Q-7 -12 3 -10L-7 -5L-12 3Z','#884141');
    l('M9 2L10 3','#98433c',2.2);
    p('M-15 30Q-7 21 5 29L4 39L-16 36Z','#432032',2.5,edge);
    p('M-14 22Q-2 17 5 25L4 31L-15 27Z','#d8965a',2.4,edge);
    p('M-11 23Q-4 20 1 25L-11 25Z','#ffd16e');
    p('M-26 55Q-39 59 -34 43Q-33 33 -19 28Q-4 21 8 34Q16 44 8 58Q5 64 -3 62Q-8 70 -15 65Q-23 71 -26 62Z',g(-10,28,-16,64,'#ffcf81','#efa969','#c97c52','#73404a'),3.6,edge);
    p('M-33 50Q-34 34 -14 29L-3 29Q-25 32 -33 50Z M-34 46L-30 47L-32 52L-34 51Z','#ffce7e');
    p('M-25 48L-21 42L-20 49Q-16 51 -13 49L-7 51L0 49L2 52L8 47Q10 59 3 60L-2 59Q-6 66 -15 62Q-24 69 -25 61Z',g(-23,47,-18,65,'#b36a53','#814440','#6a3b46'));
    l('M-28 55Q-27 46 -22 42Q-21 48 -25 58M-15 65Q-15 59 -12 51M-3 62Q-3 57 0 52M8 54L8 50',edge,2.7);
    p('M-33 48Q-33 43 -27 42L-31 50L-30 53L-33 52ZM-25 55L-21 48L-21 57L-24 60Z M6 56L9 50L8 56L3 60Z','#c4865a');
    p('M-7 32Q8 34 8 47L4 51Q6 39 -7 32Z','#d58d5b');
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
    p('M-10 -8L14 -2Q13 12 -8 23L-22 11Z',g(-18,0,5,13,'#ffdf76','#d98053','#633343'),3.3,edge);
    p('M-20 10L-9 -6L-1 -3L-13 12Z',g(-19,4,-11,11,'#ffec68','#fda240','#a35845'));
    p('M-41 26Q-34 3 -15 9Q1 12 0 24Q1 31 -4 34L-7 33Q-2 42 -10 46Q-14 54 -25 50Q-46 51 -41 26Z',g(-38,16,-11,28,'#ffcb71','#bd7650','#96534d','#623746'),3.45,edge);
    p('M-40 36Q-42 10 -23 10L-13 12Q-38 13 -37 41Z','#ffcf6a');
    p('M-35 33Q-35 15 -17 14Q-32 20 -30 34Z','#f0b467');
    p('M-30 27L-22 21L-13 21Q-16 33 -6 35L-13 39L-18 33L-21 37L-26 35Z','#1d101c',2.5,edge);
    p('M-37 34Q-36 29 -33 27Q-34 38 -27 42L-29 48Q-37 47 -37 34Z',g(-35,27,-29,46,'#b16948','#633342'));
    p('M-25 36L-21 33Q-21 40 -15 44Q-15 51 -25 48Z','#683949');
    p('M-17 31Q-15 34 -9 36L-10 41Q-16 41 -17 31Z','#693947');
    l('M-7 33Q-17 35 -13 23L-19 21L-18 18M-19 21Q-27 23 -24 36Q-24 41 -30 38Q-36 32 -31 23M-7 34Q-3 44 -12 44Q-20 41 -20 31M-27 50Q-26 42 -24 40',edge,2.7);
    l('M-32 25Q-34 34 -30 37','#d68b5c',2.05);
  }
  function leatherThigh(c){
    const {p,l,g}=global.FieldArt.pen(c),edge='#09050e';
    p('M-3 -26Q21 -20 14 9L-32 37Q-38 49 -55 46Q-70 41 -65 22Q-63 10 -41 -2Z',g(-57,8,-25,38,'#453d5d','#292948','#101026'),3.7,edge);
    p('M-64 30Q-66 15 -42 1L-50 10Q-62 20 -60 36L-55 43Q-62 38 -64 30Z',g(-63,22,-49,26,'#d76f51','#a65451','#594055'));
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
    const {g,e}=global.FieldArt.pen(c);
    const teal='#43cfbc',mid='#15889c',blue='#24416c',base='#171b3d',aqua='#a0fff0';
    paint('M-87 -108Q-71 -169 -13 -147L30 -133L46 -101L33 -75Q33 -57 48 -30L43 -21L60 3Q44 8 21 3L7 12L-3 3L-26 8L-40 5L-56 16L-48 -7Q-51 -28 -77 -71Z',g(-73,-73,34,-101,teal,mid,blue,base),5.87);
    paint('M-61 -131L23 -113L29 -58L42 -43L29 -46L44 -21L2 -28L19 -13L-17 -8L-37 -29L-48 -64Z',g(0,-75,-8,-12,base,blue,mid,blue));
    paint('M-73 -99L-57 -108L-56 -72L-36 -54L-43 -51L-20 -36Q-47 -43 -45 -8L-56 -20Z',g(-62,-76,-43,-45,aqua,teal,mid));
    paint('M-71 -113C-23 -185 27 -185 55 -138L65 -122L52 -123L69 -101Q40 -120 9 -89Q-7 -74 -31 -66L-55 -75Z',g(-7,-164,-6,-86,'#75fbdb',mid,blue,base),6.1);
    paint('M-42 -110C-22 -154 20 -170 44 -140L56 -126L34 -134L52 -116Q28 -128 0 -105L-25 -88Z',g(-19,-147,26,-114,'#87ffe4',teal,mid));
    paint('M-21 -132Q5 -166 35 -144Q10 -149 -21 -128Z',aqua);
    paint('M-71 -107 L-37 -86 L-18 -100 L-3 -118 L-1 -88 L-27 -73 L-51 -81 L-40 -61 L-66 -69Z',base,4.5);
    paint('M-79 -79 L-63 -66 L-53 -27 L-44 -8 L-54 -12Z',gold);
    paint('M-12 -103Q9 -130 42 -125Q12 -126 -3 -108L20 -116Q-8 -102 -14 -93Z','#235075');
    paint('M-72 -103Q-64 -113 -48 -129L-43 -123L-54 -84Z',mid);
    e(-45,-76,6.3,6.6,ink);e(-28,-78,6.3,6.6,ink);
    line('M-45 -76Q-35 -65 -33 -44M-28 -78Q-20 -67 -15 -48',base,8);
    line('M-45 -76Q-35 -65 -33 -44M-28 -78Q-20 -67 -15 -48',paper,4.5);
    e(-33,-45,3.8,5.1,warm);e(-15,-49,3.8,5.1,warm);
    paint('M-39 -23Q-29 -31 -14 -33L13 -25L25 -10L-6 -9L-23 1Z',g(-24,-31,-12,-6,mid,blue,base),4.45);
    line('M-32 -22L-22 -9M-14 -30L-3 -27','#4cb9bb',2.76);
    paint('M-55 -9Q-14 3 19 -6L40 -2L29 3Q-7 11 -43 1L-55 11Z',g(-43,-9,16,6,mid,blue),2.65);
    line('M-42 -2L-30 1','#6fe9d2',2.6);
  }

  // Draw the sleeve along its actual bone so changing an elbow never
  // produces a gap at the rolled cuff.
  function tunic(c,k,near){
    const {paint}=pens(c),p=roles[k];
    const {g,l}=global.FieldArt.pen(c);
    const [rim,tone,shade]=p.face;
    const lab=k==='scientist',fire=k==='exploder',vest=k==='bucket';
    const [light,mid,shadow,low]=lab?['#fff3d4','#ede6d9','#9490b2','#4a466a']:
      fire?['#fadc83','#bda13e','#8b563b','#4a2d37']:
      vest?['#ffb65b','#ff8634','#d1462a','#822f37']:['#7ffce8','#27a39f','#285c7e','#243453'];
    const [x,y]=p.elbows[+near];
    c.save();c.rotate(Math.atan2(y,x));c.scale(Math.hypot(x,y)/64,1);
    paint('M-6 -16 Q14 -26 33 -21 L69 -18 Q87 -13 79 11 Q73 19 64 19 L25 21L3 15Z',g(40,-17,50,21,rim,tone,shade),5.9);
    paint('M19 -12 L37 3 L64 11 L75 7 L68 15 L26 17Z',shade);
    paint('M43 -18 L61 -15 L75 -10 L66 -8 L52 -10Z',rim);
    paint('M-22 -8C-13 -34 12 -37 32 -25L41 -21L38 3L44 14L34 27Q-26 30 -22 -8Z',g(1,-29,18,23,light,mid,mid,shadow,low),5.7);
    paint('M-17 1 L-7 -1 L-4 5 L1 -2 L13 7 L22 4 L36 11 L37 16 L29 21Q-13 25 -17 1Z',g(-17,5,21,24,mid,shadow,low));
    paint('M-13 11 L12 15 L24 11 L35 19 L20 23 L1 21Z',low);
    paint('M-19 -5Q-8 -33 25 -24L35 -21Q-5 -19 -10 3Z',g(-11,-17,25,-20,light,light,mid));
    paint('M-18 7 Q-22 -13 -3 -20 L-10 -10 L-13 9Z',gold);
    paint('M33 -24Q42 -28 47 -16Q49 7 44 17L35 25L28 18Q38 -3 33 -24Z',vest?g(33,-18,46,16,'#ffb438','#dd3624','#842038'):g(40,-22,35,22,light,shadow,low),4.4);
    paint('M37 -22 L43 -16 L40 4 L36 8Z',vest?warm:light);
    l('M-16 -6Q-5 -26 18 -25',lab?'#fffadf':light,2.4);
    if(near){
      if(fire){
        paint('M-8 9L5 -12L16 -9L20 11L13 7L13 12Z','#6b2732',2.5);
        l('M1 4L5 -2L12 -2L17 -8','#ffce46',3.24);
      }else if(!lab&&!vest){
        paint('M-7 -5L4 -16L18 -8L18 8L2 11Z',low,2.8);
        paint('M-1 -5L9 -10L5 -3L13 -3L2 6L5 0Z',paper);
      }else if(vest)l('M-2 -13L16 -9L22 -13M-4 -5L15 0L21 -4',light,3.12);
      else{
        paint('M-9 5Q-4 -9 11 -9L17 2L5 12Z',shadow,2.7);
        paint('M-5 4Q1 -7 10 -6L12 1L4 8Z','#54cdd7');
      }
    }
    c.restore();
  }

  function trousers(c,k,near){
    c.save();c.scale(1,1.095);
    global.DockSuit.thigh(c,0,roles[k],near);
    c.restore();
  }
  function socks(c){
    const {paint,line}=pens(c);
    const {g}=global.FieldArt.pen(c);
    paint('M-22 -6Q9 -22 22 2Q25 23 16 55L13 63L-21 62L-26 12Z',g(-27,19,21,24,'#71648f','#39375f','#211c41'),5.4);
    paint('M-25 -12Q-5 -24 21 -15Q33 6 18 21Q-13 30 -28 20Z',g(-27,-9,24,16,'#e19770','#9154a5','#532a6f','#2b1f49'),5.4);
    paint('M-24 -9Q-19 -13 -10 -13Q-23 -4 -21 19L-25 16Z',warm);
    paint('M-16 -7Q-8 -16 8 -13Q22 -7 17 10Q12 21 -9 18Q-19 10 -16 -7Z',g(0,-14,5,14,'#975fa8','#5e3a79','#372049'),3);
    line('M-13 0Q-10 -12 3 -10','#efac94',2.45);
    line('M-20 32Q-6 34 14 29M-18 40Q-3 43 12 38','#ffdf81',3.84);
  }

  function shoe(c,k){
    const p=roles[k]||k;
    const {paint,line}=pens(c);
    const {g}=global.FieldArt.pen(c);
    const [top,side,shade,dark]=p.boot;
    const canvas=k==='leaper',sole=canvas?'#ead9b5':dark,tip=canvas?'#fff5cd':warm;
    paint('M-70 23C-69 7 -56 -1 -39 4L-23 -19Q-20 -29 -16 -27L4 -20L22 -24Q29 -26 29 -15L27 -7Q28 6 34 14L34 29L19 35L-9 31L-25 36L-63 32Z',g(-28,-20,-2,28,top,side,shade,dark),5.72);
    paint('M6 -18 L21 -20 L25 -17 Q18 -5 26 6 L32 17 L30 25 L11 29 L-17 23 L-5 14 L-14 6 L-8 -4 L-4 4 L9 0Z',g(19,-22,-9,23,dark,side,shade,dark));
    paint('M22 -3 L18 11 L25 17 L19 24 L28 21 L29 14Z',dark);
    paint('M-67 19Q-60 -3 -37 4Q-23 5 -19 25L-66 24Z',canvas?g(-58,4,-42,25,tip,'#ffd899','#9f6a58'):g(-51,4,-43,26,side,shade,dark),2.72);
    paint('M-65 20Q-63 4 -46 6L-36 9Q-57 7 -59 21Z',tip);
    paint('M-38 3L-19 -22L-12 -24L-10 -5L-18 13L-24 16Z',dark,4.4);
    line('M-31 2Q-22 1 -17 7M-25 -5Q-16 -5 -12 0M-20 -13L-9 -9',top,3.15);
    line('M-32 2L-29 1M-24 -5L-22 -5',tip,2.4);
    paint('M13 21Q12 9 23 4Q29 5 31 16Z',g(18,6,25,22,side,shade),2.46);
    if(canvas){
      paint('M-8 9 L19 -8 L11 8 L-16 20Z','#65dbcd');
      line('M-6 7 L12 -5',paper,3.5);
    }
    paint('M-73 21 Q-47 26 -20 23 Q-5 19 6 20 L29 17 L34 22 L33 36 L29 41 L11 41 L6 36 L-12 36 L-16 42 L-29 42 L-34 37 L-41 37 L-46 42 L-57 42 L-62 37L-72 35Z',g(-31,20,-28,41,canvas?'#fff5dc':shade,sole,canvas?'#ad8268':'#140e20'),5.26);
    paint('M-69 25Q-48 29 -24 27L-31 31L-67 32Z M7 24L30 21L27 25Z',canvas?'#c16f50':shade);
    paint('M-70 24L-57 26L-65 28L-66 34L-69 33Z',tip);
    line('M-53 40L-53 36M-23 39L-22 35M17 40L17 35M26 39V34',canvas?'#72514b':ink,2.53);
  }
  function belt(c,k){
    global.DockSuit.waist(c,0,roles[k]);
  }
  function laboratory(c){
    const {paint}=pens(c);
    const {g,l,e}=global.FieldArt.pen(c);
    // Faded hospital whites. The rear skirt and the tucked shirt turn
    // under the rib cage while the near lapel catches the sky.
    paint('M-80 -116L-51 -118L5 -65L-9 -18Q-29 17 -59 35L-82 29L-75 21L-87 20Q-60 -6 -62 -15Q-85 -62 -80 -116Z',g(-78,-89,-43,23,'#b69ea8','#625779','#9691b1','#544661'),5.86);
    paint('M-74 -95 L-51 -104 L-35 -52 L-25 -22 L-71 21 L-55 -13Z','#584d70');
    paint('M-65 -145 L-12 -150 L35 -110 L28 -42 L10 -17 L-30 -25 L-47 -78 L-66 -85Z','#705052',5.5);
    paint('M-66 -107L-26 -80L-13 -87L12 -92L19 -22L-24 -3L-56 -54Z',g(-47,-81,-32,-12,'#383450','#7a8aa8','#3b3d64'),5.2);
    paint('M-24 -73 L-11 -97 L19 -32 L-2 -37 L-19 -58 L-27 -50Z','#454361');
    paint('M-9 -141Q48 -126 59 -91L41 -56Q48 -26 79 15L54 10L62 39L37 27L23 42Q17 12 -8 -15L-36 -76L-24 -109Z',g(-10,-29,51,-58,'#b9b6c8','#f4eee2','#fff2dd','#afa1ad','#5f5e82'),5.95);
    paint('M15 -99 L46 -85 L37 -58 L68 5 L50 -2 L50 28 L33 17 L24 33 L13 3 L0 -18 L-16 -60L10 -43Z',g(8,-78,33,12,'#5d5478','#9a96b7','#c8c0c6','#777093'));
    paint('M26 -69 L58 -25 L31 -38 L33 -22 L9 -50Z M24 5 L42 17 L27 17Z','#625c83');
    paint('M-28 -118 L-11 -145 L21 -127 L1 -109 L5 -98 L-1 -88 L-2 -54 L-31 -81L-49 -76Z',g(-34,-126,-5,-60,'#ffecbd','#fff6e8','#c0b9cf'),4.68);
    paint('M-28 -114 L-13 -141 L11 -128 L-3 -126Z',gold);
    paint('M-33 -93 L-10 -69 L-13 -98Z','#a0abc9');
    paint('M-72 -83 L-57 -89 L-40 -77 L-53 -45 L-67 -62Z',paper,4.2);
    paint('M5 -57 L36 -61 L42 -47 L26 -30 L10 -32Z','#7896b3',3.3);
    paint('M11 -57L26 -56L29 -42L16 -41Z','#6cf1ea');
    l('M11 -57L31 -58M15 -54L20 -54','#e6fff6',2.6);
    l('M-5 -21Q11 2 22 23','#f5e1c4',2.8);
    l('M-74 -24L-65 -13L-80 17','#c3afaf',2.2);
    penCap(20,-68,.24,'#dc4933');penCap(28,-69,.025,'#2baea7');
    function penCap(x,y,a,tint){
      c.save();c.translate(x,y);c.rotate(-a);
      paint('M-3 -5H3V9H-3Z',tint,1.63);
      c.restore();
    }
    for(const [x,y] of [[4,-33],[16,-17],[26,-1]]){
      e(x,y,3.1,3.7,'#4e4b66');e(x-1,y-1,1.9,1.8,paper);
    }
  }
  function necktie(c){
    const {paint}=pens(c);
    const {g}=global.FieldArt.pen(c);
    paint('M-4 -5L8 -3Q17 20 10 42Q12 57 21 69L13 89L-1 75Q-6 59 2 31Z',g(-4,30,17,28,'#ff6935','#e82837','#75112c'),4.45);
    paint('M-10 -7 L-4 -12 L10 -10 L11 0 L6 8 L-3 7Z','#c12336',4.2);
    paint('M0 50 L10 40 L18 65 L12 83 L4 72Z','#a62042');
    paint('M-5 -6 L5 -7 L0 0 L-5 -2Z',warm);
  }

  function industry(c){
    const {paint}=pens(c);
    const {g,e,l}=global.FieldArt.pen(c);
    // Suspender straps wrap around the front of a broad barrel chest.
    paint('M-65 -162 L-29 -175 L-17 -145 L12 -128 L30 -119 L18 -78 L-32 -74 L-53 -101 L-53 -122Z','#915455',5.9);
    paint('M-45 -134 L-22 -118 L-21 -135 L-32 -163 L-49 -160Z','#533040');
    paint('M-83 -111Q-38 -139 3 -134Q54 -116 42 -35L-14 -14L-65 -28Q-88 -77 -83 -111Z',g(-73,-113,23,-60,'#ffb332','#ff8a1f','#df4220','#8c2631'),5.78);
    paint('M-48 -108Q-16 -157 23 -120L33 -101L35 -58L-9 -70L6 -52L-57 -73Z',g(-61,-85,20,-82,'#e94d20','#d04520','#b42b24','#791c2b'));
    paint('M-81 -80Q-57 -60 10 -58L42 -35L43 -1Q8 5 -46 -2Q-72 -7 -81 -80Z',g(-72,-24,36,-47,'#6993c1','#3d62a1','#253865','#15172e'),5.6);
    paint('M-61 -54Q-12 -40 16 -45L33 -23L28 -7L-39 -8L-55 -26Z',g(-55,-27,20,-36,'#28355d','#333969','#19182f'));
    paint('M-49 -54L-14 -50L-11 -27Q-22 -15 -46 -28Z',g(-41,-54,-25,-23,'#6382b5','#405f99','#263963'),4.15);
    l('M-53 -83Q-41 -75 -15 -75M-54 -76Q-37 -72 -26 -73','#aa3022',2.45);
    l('M-44 -49L-19 -46M-41 -32L-34 -29','#839acf',2.23);
    l('M-46 -17Q-5 -3 26 -18','#151129',3.24);
    paint('M6 -44Q34 -32 24 -14L1 -10Z','#182046',2.44);
    paint('M-39 -47L-34 -46L-34 -32L-38 -33Z','#ffac38');
    e(-24,-37,3.8,3.45,'#1c1732');e(-25,-38,2.1,2.25,'#ffc056');
    function strap(x,y,r,far){
      c.save();c.translate(x,y);c.rotate(r);
      paint('M-12 -59 Q-11 -78 19 -87 L34 -80 Q10 -74 10 -54 L11 -1L-11 0Z',g(-12,-38,14,-38,'#ffb439','#ff6d17','#9e2722'),4.85);
      paint('M-8 -59 Q-4 -79 15 -81 L0 -68 L-4 -10 L-9 -9Z',gold);
      paint('M-10 -31 L10 -32 L10 -19 L-10 -18Z',far?'#ac9687':paper,2.6);
      paint('M-13 -12Q-2 -15 13 -14L13 7L-11 8Z',g(1,-12,1,7,'#ad8b75','#644c65','#372944'),4.5);
      paint('M-7 -8L5 -8L4 -3L-6 -2Z',gold);
      l('M-6 2L5 2','#2e1d31',2.3);
      c.restore();
    }
    strap(-67,-55,-.2,true);
    strap(-4,-48,-.25,false);
  }

  function furnace(c){
    const {paint,line}=pens(c);
    const {g}=global.FieldArt.pen(c);
    // The canvas jacket is scorched from within. Molten fissures lead
    // down to the three blisters. Those are painted on their own hinge.
    paint('M-65 -164 L-23 -168 L-6 -148 L17 -141 L23 -103 L12 -67 L-3 -32 L-61 -15L-79 -51L-96 -99Z',g(-48,-107,-22,-55,'#70263a','#b13d34','#631126'),6);
    paint('M-81 -115 L-59 -106 L-44 -114 L-36 -133 L-39 -149 L-62 -154Z','#49263a');
    line('M-71 -119 L-61 -106 L-48 -107 L-58 -88 L-48 -74 L-48 -56','#ff7427',8.4);
    line('M-79 -141 L-61 -106 L-48 -107 L-58 -88 L-48 -74 L-48 -56','#ffce46',3.8);
    paint('M-99 -112L-69 -94L-75 -83Q-56 -44 -65 -23L-84 -4L-82 -27L-97 -17Q-108 -53 -99 -112Z',g(-102,-59,-66,-63,'#ffe160','#fdae39','#bf4927','#6a2530'),5.85);
    paint('M-96 -90 L-78 -85 L-91 -55 L-84 -35 L-96 -29Z','#ff7f29');
    paint('M-30 -105Q-8 -162 41 -141L62 -99L57 -77Q64 -56 86 -28L73 -26L80 -8L57 -17L41 8L28 -9L18 7L-9 -5L-28 -40Z',g(6,-108,44,-18,'#ffce61','#b18641','#a35c34','#572839'),5.96);
    paint('M-6 -122 L34 -126 L42 -88 L36 -76 L71 -36 L41 -39 L52 -31 L24 -7 L17 -23 L11 -12 L0 -18 L9 -63 L-10 -70Z','#763b3e');
    paint('M8 -125 L58 -101 L25 -91 L42 -60 L14 -67 L-4 -97Z','#462738');
    paint('M-39 -118Q-22 -141 -4 -142L5 -138Q-7 -120 -10 -104L2 -87L-12 -50L-32 -75Z',g(-32,-121,-6,-68,'#ffdd58','#e69e32','#c54824','#723038'),4.6);
    paint('M-36 -116Q-30 -127 -10 -138L-27 -109L-25 -86Z',gold);
    paint('M8 -42L34 -64L49 -55L33 -32L54 -23L31 -9L4 -22Z',g(26,-58,17,-32,'#612336','#8d2d2c','#c94322'));
    paint('M50 -47L60 -39L54 -35L41 -42ZM33 -27L39 -28L36 -19L31 -24Z','#592339');
    line('M-94 -96Q-97 -79 -96 -48','#ffcf59',3.54);
    line('M-6 -41 L9 -56 L32 -46 L23 -39 L37 -20','#ff7130',7);
    line('M-6 -41 L9 -56 L32 -46 L23 -39 L37 -20','#ffef72',3.6);
  }

  function coal(c,n){
    const {paint,line,spot}=pens(c);
    const {g}=global.FieldArt.pen(c);
    const hot=['#b44030','#ee441e','#ff8a24'][n];
    const core=['#ffad38','#ffef66','#fffaba'][n];
    // Hold the value at close range. No flashing full-screen effect.
    paint('M-32 -30Q-24 -60 1 -40L14 -46Q36 -49 26 -22L36 -11Q52 10 37 31L29 37L11 38L1 43Q-41 46 -44 19Q-43 -6 -32 -30Z',g(-23,-36,25,32,n===2?'#ff8b38':'#932334',hot,n===2?'#e83a1e':'#48172c'),5.4);
    paint('M-32 -9 L-19 -5 L-8 -11 L2 -1 L-3 -21 L8 -16 L12 -7 L21 -16 L17 2 L32 4 L18 9 L22 30 L8 17 L3 28 L-4 19 L-7 32Z',hot);
    line('M-30 -17 L-8 6 L-1 -5 L28 -20 M3 6 L10 28 M14 19 L32 29',core,3+n*2.7);
    for(const [x,y,r] of [[-13,-25,12],[-16,11,18],[21,12,10],[3,-12,4]]){
      const size=r*(1+n*.135);
      const shell=g(x-size*.54,y-size,x+size*.6,y+size,core,hot,'#70152c');
      spot(x,y+3,size+3,size+2,n===2?'#b43624':'#49182b');
      spot(x,y,size,size,shell);
      spot(x-1,y-2,size*(.48+n*.2),size*(.57+n*.15),g(x-size*.55,y-size*.62,x+size*.1,y+size*.5,core,hot));
      spot(x-size*.36,y-size*.39,size*.24,size*.18,n?'#ffffda':'#ffe6a3');
      if(r>9)spot(x+size*.54,y+size*.44,size*.1,size*.11,core);
    }
  }

  function fieldShin(c,k){
    global.DockSuit.shin(c,0,roles[k],true);
    if(k==='scientist')return;
    const {paint}=pens(c);
    const {g,l}=global.FieldArt.pen(c);
    const fire=k==='exploder';
    paint('M-27 -6Q-15 -24 9 -13Q20 3 8 22Q-16 32 -28 15Z',fire?g(-21,-12,-12,22,'#eca050','#973b25','#4b152a'):g(-21,-12,-12,22,'#e5a060','#737e9e','#242543'),4.85);
    paint('M-23 -5Q-16 -15 1 -11Q10 1 4 9L-6 14L-19 7Z',fire?g(-17,-9,-5,9,'#ffb03f','#bd522d'):g(-17,-9,-5,9,'#cec3b1','#545e84'));
    l('M-23 5Q-21 -10 -11 -12',gold,2.86);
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
    p('M-33 31Q-20 37 -2 32Q6 30 13 16Q22 6 25 -1Q32 4 35 15L25 28L20 24L15 28L12 36Q-7 49 -34 42Z',g(-3,21,5,39,'#702939','#512736','#251326'),3.85,edge);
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
    p('M-49 22Q-30 27 -8 24Q6 21 26 18L28 28L4 33L2 29Q-5 29 -4 33Q-30 38 -50 32Z',g(-31,20,-22,35,'#874436','#412436','#211324'),4.15,edge);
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
