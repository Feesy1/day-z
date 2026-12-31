// Work clothes stay registered to the existing shoulder, hip and ankle
// sockets. A single set of contours serves the small field mesh, the
// close-up and the separated pieces. No per-frame pixel recolouring.
(function(global){
  'use strict';
  const {pens,skin}=global.DockFaces;
  const ink='#170f20',warm='#ffb54d',light='#ffe57b';
  const unit=.351;
  const elbows=[[-38*unit,35*unit],[34*unit,42*unit]];
  const outfits=[
    // Reflective jacket, canvas weave, worn strip and leather.
    {vest:['#ffd75e','#ff9223','#ed4f21','#8d2b37'],cloth:['#9292be','#57567a','#353452','#221b36'],strip:['#fff4cd','#ffdfbb','#b28a8c'],boot:['#ffa952','#874550','#4c2941','#2c1832']},
    {vest:['#8bbcec','#4478d6','#334f93','#1a2751'],cloth:['#91bdeb','#406cbd','#2c4483','#1c2147'],strip:['#ffeb99','#ffbb37','#c26338'],boot:['#ec9054','#7d4050','#48253c','#29182f']},
    {vest:['#ffb25c','#f44a36','#c52236','#691e36'],cloth:['#cd9077','#995459','#562e49','#291831'],strip:['#fff7dd','#ffe0c0','#b17a7b'],boot:['#faab66','#a45341','#672c38','#341e34']},
    {vest:['#ffef6d','#bdd944','#649f40','#2a4351'],cloth:['#92a1bb','#51687d','#333b55','#1a1c3c'],strip:['#fff7ca','#d6e5c4','#859d96'],boot:['#faba4b','#a55e34','#652941','#2a192a']},
    {vest:['#fff2c2','#cccfbf','#7c8fa1','#474464'],cloth:['#a4ced1','#50628e','#304166','#211b35'],strip:['#b9fff4','#56e6ec','#2789b1'],boot:['#f0ab73','#775164','#47324d','#1b192e']},
  ];
  // Paint through the shoulder socket. The rear sleeve sits under the
  // collar, while the near sleeve covers the far edge of the armhole.
  function jacket(c,n){
    const {p,l,g}=global.FieldArt.pen(c),edge='#090612';
    if(n===0){
      // Undershirt, collar and the edge of the belt between the open panels.
      p('M-54 -92L-3 -119Q20 -119 33 -94L44 -36L38 -9L3 -1L-14 -4L-42 -13Z',g(-38,-94,-17,-13,'#5d5771','#302f57','#4a466b','#201a36'),3.7,edge);
      p('M-42 -88L-30 -90L-13 -50Q-31 -60 -42 -88Z','#18142e');
      p('M-43 -72Q-23 -45 -6 -49L3 -39L-15 -44L-9 -36Q-33 -46 -43 -72Z','#211e3c');
      p('M-37 -50L-13 -33L6 -25L-13 -26L-30 -35Z','#574c6b');
      p('M-38 -25Q-20 -17 -5 -18L-1 -5L-28 -8Z','#180f20',2.55,edge);
      l('M-28 -20L-12 -17','#392238',2.1);
      p('M-51 -107L-15 -126L-2 -122L-12 -97L-34 -68Q-49 -76 -51 -107Z',g(-39,-103,-21,-78,'#0c0914','#25212c','#5a5352'),3.6,edge);
      p('M-46 -94L-14 -116Q-18 -103 -30 -91L-36 -88L-31 -83L-42 -86Z','#090713');
      p('M-43 -88L-33 -82L-37 -89L-33 -88L-13 -109L-23 -83L-32 -77L-36 -73Z','#686255');
      // Thin, foreshortened side of the vest folds up at the hem.
      p('M-63 -83L-53 -90Q-46 -60 -34 -39Q-26 -20 -35 -6Q-47 -15 -58 -13L-49 -25Q-50 -43 -64 -74Z',g(-56,-54,-35,-62,'#ffb127','#f36b0d','#d13311','#7f1727'),3.5,edge);
      p('M-61 -80L-56 -84Q-50 -59 -38 -40Q-52 -50 -61 -80Z','#ff971d');
      p('M-59 -82L-56 -84Q-52 -65 -45 -50Q-51 -54 -59 -82Z','#ffe691');
      p('M-51 -44L-33 -40L-31 -29L-48 -34Z',g(-47,-42,-32,-33,'#fae3c1','#fff2c7','#e7b181'),1.8,'#932e21');
      p('M-49 -33L-33 -29L-35 -11Q-46 -18 -54 -16L-47 -25Z','#ff8716');
      p('M-48 -32L-39 -30L-37 -25Q-41 -27 -50 -28Z','#ffe09a');
      // Rolled binding, upper pocket and reflective strip share one curve.
      p('M-28 -70Q-24 -113 -6 -118C21 -127 43 -104 46 -91L34 -70L41 -21Q20 -5 -5 3Q-10 -25 -28 -70Z',g(-19,-77,23,-34,'#c64722','#ff8013','#e34917','#a82121','#6c1629'),3.65,edge);
      p('M-23 -76L-11 -106L-4 -99L10 -59L-4 -55L-23 -66Z','#ba321a');
      p('M-24 -69L-12 -66L-7 -61L-3 -45L-11 -42Z','#fa7513');
      p('M-23 -75Q-15 -70 -7 -70L-16 -67L-16 -61Z','#512031',2.15,edge);
      p('M-25 -69Q-10 -30 -5 0L-2 -1L-7 -34L-12 -38L-19 -60Z','#ffaf23');
      p('M-6 -22Q13 -21 38 -40L36 -30L30 -29L25 -17L2 -6Z','#b4281e');
      p('M-11 -39Q2 -36 32 -59L36 -48Q16 -30 -7 -25Z',g(-9,-36,36,-58,'#fff2d6','#ecd4b6','#dbbba5','#91657c'),1.7,'#832020');
      p('M-8 -37L-5 -37L-2 -29L-5 -29Z','#fffae5');
      p('M3 -117C-17 -98 -5 -76 11 -49L3 -45C-11 -62 -22 -100 -6 -117Z',g(-14,-117,-14,-47,'#9b635e','#ffe7ca','#fcebd4','#c59685'),2.1,'#67232a');
      p('M-5 -113C-14 -96 -8 -80 1 -63C-9 -74 -20 -98 -5 -113Z','#fff2cd');
      p('M-2 -115Q15 -126 38 -100Q15 -117 5 -111Z','#ffbe40');
      l('M-10 -42Q-3 -43 3 -47L11 -50','#4c1426',2.25);
      p('M-20 -70L-7 -62L3 -48L-11 -42Z','#fa7514');
      p('M-25 -78L-17 -75L-10 -72L-17 -70L-17 -65Z','#922029',2.2,edge);
      l('M-19 -53L-15 -39L-12 -26','#fa9426',2.2);
      p('M24 -76L35 -70L33 -60L27 -55L23 -59Z','#691329');
      p('M14 -42L33 -55L33 -46L12 -34Z','#ad8891');
      l('M-7 -34L-5 -26M-37 -76L-32 -78','#3b293e',1.8);
      return;
    }
    // A single lapel shadow reads through the two gold safety bands.
    p('M-52 -86L-28 -114L5 -116Q33 -116 44 -92L53 -49L65 -17L52 -9L32 -16L4 -9L-35 -16L-45 -40Z',g(-32,-73,12,-16,'#3b70a4','#315994','#243f76','#18254a'),3.65,edge);
    p('M-40 -46L-25 -33L17 -29L13 -12L-33 -19Z','#1b2c57');
    p('M-39 -28Q-12 -21 25 -21L31 -9L-39 -14Z','#241121',3.05,edge);
    l('M-27 -24L-7 -21','#53333c',2.25);
    p('M37 -39L54 -45L64 -19L54 -13Z','#652538',3,edge);
    p('M-40 -99L-21 -88L-28 -71L-8 -53L3 -27Q-20 -30 -38 -48L-46 -70Z',g(-35,-84,-16,-43,'#122041','#315d97','#254475'));
    p('M-33 -66Q-21 -46 -4 -39L-3 -33Q-17 -36 -31 -46Z','#3965a2');
    l('M-32 -61Q-20 -46 -5 -41M-24 -36L-7 -31','#13142b',2.2);
    // The hem curls away from the torso instead of ending in a flat band.
    p('M-48 -100L-29 -98L-37 -72Q-18 -32 -26 -9Q-36 -16 -49 -18Q-35 -34 -44 -55L-55 -80Z',g(-52,-61,-20,-41,'#436ba4','#285091','#304f86','#1d305d'),3.45,edge);
    p('M-48 -92L-40 -94Q-45 -74 -33 -48L-37 -49Q-52 -73 -48 -92Z',g(-52,-91,-35,-46,'#ffad29','#ffe5a0','#de8839'));
    p('M-47 -87L-44 -89L-44 -75L-40 -60Q-47 -66 -47 -87Z','#fff0ad');
    p('M-42 -47Q-32 -44 -24 -43L-23 -33Q-33 -35 -40 -37Z',g(-39,-42,-23,-35,'#f8ac40','#fff0ac','#ffcf69'),1.55,'#542238');
    p('M-40 -35L-24 -29L-24 -17L-30 -21L-34 -25L-45 -27Z',g(-40,-34,-32,-20,'#ffef9f','#ffb748','#786b77'));
    p('M-46 -22Q-42 -29 -33 -24L-26 -15L-27 -11L-42 -18L-47 -19Z','#4264a5');
    p('M-42 -74Q-34 -86 -29 -67L-33 -70L-38 -71Z','#201326',2.1,edge);
    p('M-38 -71Q-32 -73 -28 -62L-25 -54L-31 -60Z','#635659');
    // Shoulder seam, shadow of the skull, badge and reflective piping.
    p('M-20 -79L-8 -112Q13 -120 30 -110L48 -90L35 -64L40 -43L2 -24L-10 -46Z',g(-10,-94,32,-53,'#426ba8','#32609d','#224881','#142751'),3.2,edge);
    p('M19 -106Q2 -88 18 -59L32 -48L36 -79Z','#132955');
    p('M-43 -96L-29 -120L0 -117Q-4 -98 -21 -68Q-25 -81 -43 -96Z',g(-31,-102,-13,-79,'#080710','#1c1724','#534d45'),2.9,edge);
    p('M-36 -90Q-17 -100 -10 -112L-12 -103L-25 -83L-31 -84Z','#08060e');
    p('M-33 -87Q-26 -76 -7 -107L-9 -98L-19 -82L-24 -80Z','#595759');
    p('M-26 -80Q-21 -77 -16 -82L-22 -71Z','#5d5653');
    l('M-28 -82Q-20 -77 -16 -85M-37 -68Q-28 -54 -10 -42','#10101c',2.2);
    p('M9 -114L28 -112C6 -108 1 -80 23 -47L15 -43C-2 -69 -7 -93 9 -114Z',g(11,-112,11,-46,'#ec9836','#ffdf96','#faf0cb','#b4836f'),1.9,'#432134');
    p('M15 -111L23 -110Q5 -100 8 -81L6 -84Q4 -100 15 -111Z','#fff1ac');
    p('M10 -44L34 -54L41 -43L14 -33Z','#ffbf57',2,'#432134');
    p('M-10 -66L4 -72L10 -59Q10 -51 1 -49Q-6 -48 -10 -66Z',g(-3,-68,5,-50,'#ffe05c','#ffbe33','#dd7324'),2.9,edge);
    l('M-5 -63L-4 -62M2 -65L3 -62L-1 -58L1 -56','#411321',2.1);
    l('M-14 -76L-7 -74','#081027',3.8);
    l('M22 -113Q35 -111 39 -103','#ffc55b',2.4);
    l('M-23 -38L-11 -32L0 -29M-42 -59Q-40 -51 -39 -47M-37 -72Q-28 -65 -24 -41','#111225',2.1);
    p('M-14 -104L-7 -110L-3 -112Q-10 -91 -20 -84Z','#535251');
  }
  function armCap(c,n,front){
    const {p,l,g}=global.FieldArt.pen(c),edge='#090611';
    const blue=n===1;
    if(!front){
      p('M6 -25Q-13 -28 -34 -1Q-29 14 -18 26Q-1 32 11 5Z',g(-31,-13,-2,15,'#ffb13a',blue?'#42639d':'#666291',blue?'#1a3567':'#333451'),3.6,edge);
      p('M-34 2Q-29 -6 -23 -5Q-4 5 -9 19L-14 25Q-23 7 -34 2Z',g(-31,-2,-12,23,blue?'#3f5b98':'#6f6578',blue?'#1e2d55':'#39324c'),2.55,edge);
      p('M-33 2L-32 -2L-22 -10L-12 -14L-20 -6L-16 -2L-26 -2Z','#ffba4c');
      p('M-24 -3Q-14 2 -9 14L-11 20L-18 11L-23 3L-29 1Z',blue?'#324d7b':'#675772');
      return;
    }
    if(blue){
      p('M-18 -1Q-18 -22 -4 -26C9 -29 20 -17 25 -5L28 12L-1 21Q-14 18 -18 -1Z',g(-7,-26,7,11,'#6793cd','#3963a1','#25447f','#192951'),3.65,edge);
      p('M-9 -6Q-10 -25 6 -20L19 -7Q3 -20 -9 -6Z','#4a82bb');
      p('M-13 -9Q-19 14 1 18L27 1L9 7Q1 -3 -4 -3Q-2 7 1 8L-1 12Q-10 6 -13 -9Z','#1d356c');
      p('M-13 4Q-9 11 0 9L-2 17L-9 14Z','#304d81');
      p('M-5 -8Q-2 -5 4 -8L10 -4L4 1Q-1 0 -5 -8Z','#ffae32',1.7,'#622437');
      l('M-1 -6L3 -4','#ffdf61',1.85);
      p('M-9 -23Q3 -24 13 -15L4 -17L0 -16L-6 -13Z','#77a3d355');
      p('M-3 14Q6 -9 30 -5Q42 3 35 14Q18 -2 5 22Z',g(1,1,13,18,'#446faf','#2d5291','#192955'),3.45,edge);
      l('M1 12Q12 -8 32 -1','#6585bc',2.45);
      return;
    }
    p('M-23 -9Q-16 -30 1 -26Q24 -22 34 -2L22 18L15 14L9 19Q-20 11 -23 -9Z',g(1,-24,-6,19,'#d1b3ac','#68739d','#424975','#201e3c'),3.8,edge);
    p('M-18 -4Q-14 -29 12 -18L20 -14L-4 -12L-11 -10Z','#7c779c');
    p('M-14 -20C-9 -30 15 -22 24 -13L11 -16L1 -18L-9 -21Z','#edc8a9');
    p('M-10 1Q-9 -7 1 -5L13 -1L11 12L-1 10Z','#414e7e');
    p('M1 12C5 -5 20 -22 33 -7L37 1Q25 -5 13 18Z',g(9,-9,27,13,'#87829c','#45557f','#2a294b'),3.4,edge);
    l('M5 10Q11 -4 24 -6','#7786ad',2.25);
    p('M-21 -10Q-18 -26 0 -24L-7 -22L-13 -18L-16 -11L-17 -6Z','#ccada5');
    p('M-16 -9C-11 -18 6 -20 20 -13Q7 -16 3 -13L-8 -14Z','#9486a0');
    p('M-14 -3Q-11 0 8 7L6 12L-7 6Z','#202341');
  }
  function claw(c,n,front){
    const {p,l,e,g}=global.FieldArt.pen(c),edge='#06050d';
    const pale=n?'#b8b286':'#c7af79',light=n?'#ffe38e':'#ffda77',shade=n?'#666958':'#706759';
    if(!front){
      p('M-42 6Q-25 -9 -8 -16C3 -20 11 -10 14 0Q18 14 4 15L-25 23Z',g(-8,-15,2,16,light,pale,shade,'#292632'),3.7,edge);
      p('M-37 5L-9 -14Q-2 -18 5 -10L-3 -10L-28 4Z',g(-18,-7,2,-4,'#ffb643',light,'#f49a47'));
      p('M-27 6Q-21 6 1 -3L-2 -11L6 -8Q19 8 4 12L-19 20Z',g(-12,2,-8,17,'#625f55','#393845'));
      l('M-28 0Q-16 -9 -6 -12','#ffdd72',2.4);
      p('M-38 0L-23 -7L-29 -2L-22 -4L-32 2Z','#ffd15d');
      // A hooked thumb in front of three short fingers. Keep the rim
      // on the back of the hand, and reflected blue in the curled tips.
      p('M-65 37C-76 21 -54 -8 -33 -5C-17 -4 -10 8 -14 22Q-16 31 -25 28Q-19 35 -24 39Q-26 42 -32 40Q-33 47 -41 46Q-47 46 -53 37Q-58 45 -63 39Z',g(-42,-4,-42,38,'#ffe7a4',n?'#acaa7e':pale,n?'#555751':'#5c544d','#323038'),3.78,edge);
      p('M-65 32Q-64 19 -54 14L-51 26L-47 20L-37 9L-35 5L-31 13L-23 13L-19 16Q-15 24 -22 27L-31 20L-34 25Q-26 35 -32 38L-41 30Q-45 33 -42 37L-44 42Q-50 38 -53 33Q-59 41 -65 32Z',g(-32,8,-35,41,'#56554f','#3c3b42','#35333a'));
      p('M-45 22Q-42 15 -35 12L-34 8L-31 13Q-22 13 -27 18L-29 25L-33 20L-39 24L-38 30L-42 28L-46 32L-50 30Z','#090713');
      p('M-66 30Q-70 11 -47 0Q-31 -8 -20 4Q-33 -2 -47 4Q-61 12 -66 30Z','#ff9629');
      p('M-65 32C-67 16 -48 -4 -28 0Q-41 0 -47 6L-56 13L-61 20Z',light);
      p('M-55 28C-57 12 -38 3 -32 5C-44 10 -49 17 -50 24Q-52 29 -55 28Z',g(-46,7,-53,28,'#ffeb9e','#ffc255','#836548'));
      p('M-38 4Q-22 -1 -18 13Q-31 4 -38 4Z',pale);
      p('M-65 24Q-62 13 -53 8L-57 15L-61 13Z','#d58e49');
      p('M-58 11Q-54 8 -48 5L-54 11L-57 14Z','#ffdf85');
      p('M-64 25L-60 32Q-55 33 -57 36Q-61 41 -64 32Z M-51 34Q-49 37 -42 37L-39 39Q-41 46 -46 41Z M-36 27L-30 30L-27 34Q-31 40 -36 32Z','#38363d');
      p('M-30 19Q-24 13 -20 11Q-14 17 -18 24Q-24 30 -28 22Z','#44434a');
      p('M-41 27L-34 25Q-31 31 -24 32Q-21 36 -26 38Q-34 41 -41 27Z',g(-34,27,-29,40,'#555355','#3b3a43'));
      p('M-50 32Q-45 33 -40 30L-35 40Q-37 47 -44 43Z',g(-45,32,-42,44,'#4e4b4c','#363640'));
      l('M-53 37Q-58 19 -45 11M-32 40Q-39 36 -39 25M-25 28Q-34 24 -28 15M-53 30Q-46 36 -44 26Q-43 19 -34 15L-33 12',edge,3.22);
      p('M-65 28Q-63 13 -58 12L-54 15L-59 18L-61 27Z',light);
      l('M-55 12Q-50 5 -40 4M-51 26L-51 21','#fff0ad',1.8);
      p('M-36 2Q-22 2 -19 13Q-22 8 -32 8L-35 12L-36 6Z',n?'#b8b183':'#c8af7b');
      l('M-65 21L-65 27M-51 22Q-50 15 -42 11','#ffde79',1.9);
      return;
    }
    p('M-28 10L-16 -13C-5 -32 12 -23 16 -11Q27 8 -1 21L-15 32Z',g(-18,-8,7,24,light,pale,pale,shade,'#45404c'),3.7,edge);
    p('M-22 0C-12 -26 5 -28 12 -16L15 -4Q11 -15 -3 -12Q-12 -10 -22 0Z',g(-16,-16,11,-12,'#877558',shade,'#433542'));
    p('M-21 4Q-12 -16 0 -10Q-9 -9 -16 2Z',light);
    l('M-14 -12Q-3 -23 10 -16','#261828',2.2);
    p('M16 -5Q19 11 -11 24L-8 19Q9 11 16 -5Z',shade);
    p('M-44 19Q-42 5 -22 3Q-8 4 -4 21L-13 29Z',g(-26,5,-18,18,'#ffc98a','#af5050','#682038'),3.25,edge);
    p('M-37 10Q-23 3 -11 12Q-24 9 -34 14Z',n?'#ffcd90':'#f2b36b');
    // The wrist stays tucked in with the bent elbow of the night shift.
    // The other jacket leaves room for a relaxed, outward-facing palm.
    c.save();c.translate(n?-27:-24,n?11:10);c.rotate(n?.082:.57);c.translate(28,-11);
    p('M-46 38C-54 42 -55 35 -51 27Q-47 12 -31 10C-14 7 -4 15 -6 28L-7 35Q-5 42 -13 46Q-20 50 -24 46Q-31 55 -37 46Q-48 50 -46 38Z',g(-30,12,-24,47,n?'#efe0a0':'#eac576',pale,pale,shade,'#414049'),3.55,edge);
    p('M-51 37L-48 31L-41 28L-40 31Q-34 34 -30 31L-31 34L-21 34Q-12 34 -8 26L-9 38Q-15 49 -21 45L-25 44Q-31 53 -36 44Q-45 49 -44 38Z',g(-36,31,-26,49,shade,'#3f3d45'));
    p('M-25 16L-17 17Q-7 20 -12 30Q-15 18 -25 16Z',n?'#bdb288':'#bea975');
    p('M-44 39L-40 33L-42 40L-45 39Z M-35 42L-33 34L-33 38Z','#756e5e');
    p('M-35 45Q-28 47 -26 43L-28 48L-33 48Z M-22 45L-17 46L-20 48Z','#35313b');
    l('M-46 38Q-45 31 -39 25M-37 46Q-38 40 -33 32M-24 46Q-26 40 -22 33M-7 35Q-9 39 -13 39',edge,3.15);
    p('M-51 35Q-50 24 -40 17Q-26 9 -18 17C-34 11 -47 23 -51 35Z',light);
    l('M-50 31Q-47 21 -40 17','#ffad34',2.6);
    l('M-48 24Q-37 10 -24 13','#ffe48d',1.94);
    e(-24,27,1.35,1.12,'#856550');
    p('M-51 36Q-54 31 -46 24Q-48 35 -46 37Z','#676257');
    p('M-43 45Q-45 38 -40 33L-40 37L-41 42Z','#807965');
    p('M-43 17Q-30 8 -19 13Q-32 11 -43 20Z',n?'#cbc28f':'#e0c782');
    p('M-48 29Q-47 21 -39 19Q-45 25 -45 29L-47 34Z',n?'#efcb77':'#f6b562');
    p('M-35 42Q-35 35 -31 33L-33 39Z M-21 42Q-22 37 -20 35L-18 37Z','#8d805b');
    if(!n)e(-32,26,1.14,1.46,'#806452');
    e(-14,38,1.5,1.15,'#27202c');
    c.restore();
    e(-.5,-2,1.43,1.14,shade);
    if(!n){
      p('M-6 -5L.5 -3L-.5 -1L-4 -2Z M-11 9L-8 8L-6 10L-7 12Z','#903b32');
      p('M-13 8L-10 5L-6 6L-5 9L-7 9L-9 8L-12 12Z','#bf8056');
      p('M-10 -14Q6 -21 14 -5L10 2Q5 -15 -10 -14Z','#e7c889');
      p('M-15 9L-10 5L-9 10L-5 11L-8 12Z','#ce8859');
      p('M-44 14Q-39 5 -33 7L-29 10L-35 13Z','#cdac70');
      p('M-14 -7Q-8 -15 4 -14L-5 -11L-8 -7Z','#f3d37e');
    }else{
      p('M-30 6Q-10 2 -6 18L-12 13L-18 10Z','#9a4f49');
      p('M-26 6Q-15 5 -10 12L-17 9Z','#ffde99');
    }
  }
  function fitted(c,id,n){
    const front=id.endsWith('1');
    const arm=id.startsWith('sleeve'),fore=id.startsWith('fore');
    c.save();
    const scale=n===0?1.32:1.34;
    c.scale(scale,scale);
    if(id==='coat'){
      c.translate(n?-1.35:1.1,n?.5:-.6);
      c.rotate(n===1?-.045:.019);
      jacket(c,n);
    }else if(arm){
      c.rotate(n===1?(front?-.115:-.116):(front?.294:-.044));armCap(c,n,front);
    }else if(fore){
      c.rotate(front?-.813:.041);
      if(front)c.translate(n?-1.2:.26,n?-.26:2.55);
      else c.translate(n?-1:-2.2,n?-.4:-1.25);
      claw(c,n,front);
    }
    c.restore();
  }
  function paintCoat(c,n,p){
    const {paint,line,spot}=pens(c);
    const {g}=global.FieldArt.pen(c);
    const [white,orange,flame,rust]=p.vest;
    const [,mid,shade,base]=p.cloth;
    const [silver,cream,dirt]=p.strip;
    const [,flesh,deep,cold]=skin[n];
    const lab=n===4;
    // The high collar is behind the cheek. The shoulders and belt share
    // a dark lining so no holes appear on the downswing.
    paint('M-65 -112 Q-53 -144 -15 -147 Q26 -152 53 -125 L61 -103 L49 -54 L56 -14 L49 -1 L29 -6 L12 1 L-43 -6 L-53 -30Z',g(-59,-142,38,-28,mid,shade,mid,shade,base),5.9);
    paint('M-62 -113 L27 -139 L44 -5 L21 -8 L-20 -66 L-29 -64 L-44 -87Z',g(-42,-108,13,-16,base,shade,mid,shade));
    paint('M-47 -61 Q-18 -38 28 -43 L43 -16 L4 -13 L-13 -21 L-4 -28 L-28 -29Z',base);
    paint('M-44 -86Q-18 -62 12 -57Q-14 -53 -34 -69L-21 -53Q-35 -61 -44 -86Z',g(-38,-73,-6,-58,shade,base));
    paint('M-36 -53Q-10 -38 17 -38L-12 -35L-18 -39L-14 -41Z',mid);
    line('M-25 -79L-17 -67L-10 -43',base,2.4);
    spot(-14,-53,2.6,2.7,mid);
    paint('M-65 -112 L-48 -142 L-15 -144 L31 -126 L-21 -87Z',base,4.6);
    paint('M-58 -137 L-39 -149 L9 -146 L0 -121 L-20 -99 L-36 -113Z',g(-42,-126,-21,-104,cold,deep,flesh),4.7);
    paint('M-37 -115 L-16 -128 L8 -146 L-5 -116 L-21 -102Z',cold);
    paint('M-49 -132 L-41 -140 L-27 -118 L-32 -114Z',flesh);
    paint('M-53 -131 L-32 -117 L-23 -101 L-38 -109 L-46 -99Z M-19 -100 L2 -138 L22 -125 L2 -96 L-7 -103 L-18 -92Z',shade,4.2);
    // Warm facing on the narrow far flap. The near side casts a single
    // broad shape on the lower shirt, above the belt.
    paint('M-62 -130L-49 -130Q-44 -82 -25 -47Q-18 -31 -13 -8Q-28 -12 -38 0L-41 -11L-56 -9Q-45 -42 -75 -94Z',g(-68,-81,-29,-89,flame,orange,white,orange,flame),5.34);
    paint('M-69 -94L-59 -123L-51 -122Q-51 -91 -25 -26L-38 -37L-47 -68Z',g(-54,-122,-58,-39,white,orange,white));
    paint('M-55 -48 L-30 -44 L-26 -34 L-49 -37Z',flame);
    paint('M-57 -129Q-70 -106 -67 -94L-56 -57L-53 -28L-49 -30L-52 -67L-62 -96Z',light);
    paint('M-57 -116 L-46 -83 L-35 -49 L-45 -54 L-60 -99Z',silver);
    paint('M-53 -51Q-39 -44 -32 -44L-26 -28L-52 -35Z',g(-53,-51,-25,-30,silver,cream,dirt),2.4,rust);
    paint('M-52 -51 L-37 -46 L-33 -36 L-52 -43Z',silver);
    const end=lab?'Q64 -12 54 12L37 5L21 23Q12 18 2 -7':n===2?
      'Q63 -16 56 -7L43 -9L32 10L20 5L3 15L-3 -8':'Q62 -9 58 3L43 -4L13 7L-3 -12';
    paint('M-6 -127Q9 -151 36 -138L63 -106Q49 -72 61 -35'+end+'Q-22 -83 -6 -127Z',g(-15,-74,59,-89,flame,orange,orange,flame,rust),5.7);
    paint('M21 -137Q70 -121 57 -102L48 -74L57 -36L51 -9L22 -5L28 -25L14 -31L1 -80Z',g(29,-84,44,-26,rust,flame,orange,flame));
    paint('M20 -75 L45 -89 L49 -53 L59 -36 L34 -29 L31 -45 L23 -46Z M29 -17 L57 -22 L52 -9 L28 -7Z',rust);
    paint('M15 -72Q34 -72 51 -82L54 -64L17 -56Z',g(13,-63,46,-71,cream,dirt,rust));
    paint('M-4 -126Q3 -141 25 -138Q-6 -117 7 -85L21 -33L8 -25Q-12 -66 -9 -87Z',g(4,-138,1,-29,dirt,silver,cream,dirt),2.6,rust);
    paint('M-6 -125 Q8 -139 22 -137 Q2 -124 1 -94 L14 -55 L7 -53 L-8 -98Z',silver);
    paint('M-8 -39Q22 -34 55 -55L58 -40Q34 -23 -4 -23Z',g(-8,-36,53,-50,silver,cream,dirt),2.5,rust);
    paint('M-7 -37 L9 -37 L10 -25 L-4 -25Z',silver);
    paint('M30 -39 L54 -51 L56 -42 L33 -30Z',dirt);
    line('M-10 -92Q-10 -65 -2 -47M0 -21L6 -6',white,2.75);
    paint('M5 -17Q24 -22 44 -34Q33 -23 15 -17L29 -16L13 -12L7 -7Z',flame);
    if(n===2){
      // A soft-sided field pouch on the belt and a sewn badge.
      paint('M-8 -85Q4 -92 20 -91L27 -63L1 -58Z',g(3,-89,15,-62,silver,cream,dirt),3.7);
      line('M8 -84L12 -66M2 -74L21 -79','#c22433',5.8);
      paint('M28 -30L51 -40Q62 -40 63 -28L61 -3L38 4Q29 5 28 -6Z',g(32,-30,62,-4,'#c14732','#812437','#501732'),4.35);
      paint('M29 -31L56 -40Q62 -38 62 -29Q57 -17 32 -17Z',g(36,-31,55,-19,'#ea5540','#ac2635'),3.1);
      line('M32 -30L47 -35','#ffa655',2.36);
      spot(47,-24,3.8,4.05,ink);spot(47,-25,2.14,2.06,'#ffb253');
    }else if(n===3){
      // A short utility vest, bound at the waist.
      paint('M7 -16Q37 -18 56 -30L61 -17Q41 -3 9 -3Z',g(6,-16,55,-16,'#534553','#27192c','#131222'),3.98);
      paint('M15 -19L34 -24L37 -9L17 -4Z',g(16,-19,33,-7,'#ffcb50','#bc7d37','#663146'),3.1);
      paint('M20 -16L30 -18L31 -12L21 -10Z',base);
      paint('M-10 -79L10 -83L14 -68L4 -57L-6 -64Z',g(-9,-81,14,-63,'#35445c','#1a2034'),3.1);
      line('M-4 -72L3 -68L8 -76',white,4.1);
    }else if(lab){
      paint('M-17 -86L1 -83L8 -55L-8 -57Z',g(-14,-83,3,-58,shade,base),3);
      line('M-12 -79L-2 -77M-10 -72L0 -70M-8 -65L2 -64',cream,3.8);
      paint('M11 -26Q40 -29 56 -40Q63 -20 54 8L37 1L21 19Z',g(13,-16,58,-20,white,orange,flame,rust));
      line('M17 -19L43 -25M23 7L34 -1','#555372',2.6);
      paint('M32 -25L54 -33L52 -20L35 -15Z',shade,2.3);
      line('M38 -21L48 -25',silver,2.6);
    }
  }

  function waist(c,n,p){
    const {paint}=pens(c);
    const [,mid,shade,base]=p.cloth;
    paint('M-49 -14 L-24 -28 L20 -24 L39 -8 L38 14 L19 26 L1 19 L-20 27 L-45 13Z',shade,5.7);
    paint('M-43 -6 Q-21 -7 18 2 L16 17 L3 10 L-22 16Z',base);
    paint('M-46 -24 L8 -15 L37 -19 L36 -4 L-3 3 L-45 -7Z','#36253a',4.9);
    paint('M-35 -22 L-11 -18 L-11 -1 L-34 -3Z',warm,3.8);
    paint('M-30 -15 L-18 -14 L-18 -7 L-30 -9Z',base);
    paint('M14 -18 L27 -19 L26 -7 L16 -5Z',mid);
  }

  function sleeve(c,n,p,front){
    const {paint,line}=pens(c);
    const {g}=global.FieldArt.pen(c);
    const [top,side,lip,dark]=skin[n];
    const [silver,cream]=p.strip;
    const [lit,mid,shade,base]=p.cloth;
    if(!front){
      paint('M-36 4L9 3L-20 45Q-28 55 -44 51Q-62 45 -53 25Z',g(-47,16,-31,47,side,lip,dark),5.6);
      paint('M-48 24 L-24 8 L-22 28 L-42 38 L-52 36Z',side);
      paint('M14 -26Q-18 -36 -44 -2Q-50 13 -15 30L19 12Z',g(-27,-22,-9,29,mid,shade,base),5.5);
      paint('M8 -24 Q-19 -28 -39 -1 L-31 6 Q-23 -13 8 -24Z',warm);
      paint('M-45 1 Q-26 -1 -9 24 L-20 32 L-50 12Z',base,4.4);
      return;
    }
    // Back of the upper arm stays overlapped by the hinged forearm.
    paint('M-1 16L28 3Q54 8 53 41Q52 62 32 59Q21 59 12 38Z',g(7,22,47,42,dark,lip,side,top),5.3);
    paint('M5 24 L30 13 L47 27 L31 26 L23 47 L26 52 L18 44Z',lip);
    paint('M14 31 L31 18 L46 24 L31 26 L21 36Z',dark);
    paint('M45 24 L51 38 L45 44 L39 28Z',top);
    // Raglan cap in three planes with the turn of a ripped seam.
    paint('M-22 -13C-17 -33 27 -34 46 3L26 7L4 29L-9 24Q-28 13 -22 -13Z',g(-12,-22,5,20,lit,mid,shade),5.7);
    paint('M-18 -10Q-6 -33 25 -14L37 -2Q13 -15 -14 5Z',g(-4,-21,3,1,lit,mid));
    paint('M-20 0Q-16 23 4 25L18 14L14 4L6 11L-4 3L-9 10Z',g(-15,0,9,23,mid,shade,base));
    paint('M-20 -9 Q-5 -37 29 -12 Q-3 -23 -20 1Z',warm);
    paint('M-18 -12 Q-5 -27 13 -21 Q-5 -20 -18 -6Z',light);
    paint('M-1 24Q12 -2 43 2L50 11Q21 11 8 35Z',g(12,9,35,27,mid,shade,base),4.4);
    paint('M11 19 Q24 4 40 6 L43 10 L26 12Z',lit);
    if(n===1||n===4){
      paint('M-13 0 L3 -6 L12 -1 L9 12 L-3 17 L-11 11Z',cream,3.8);
      paint(n===1?'M-8 3 L4 0 L0 5 L6 4 L-4 12 L-1 6Z':'M-6 2 L2 0 L2 9 L-6 11Z',base);
    }else if(n===2){
      paint('M-16 -4L4 -11L13 2L1 14L-12 11Z',g(-11,-9,6,8,'#ce4537','#86102a'),2.6);
      line('M-10 2L6 -3M-4 -8L0 8',silver,5);
    }else if(n===3){
      line('M-12 0 L-3 4 L8 -3 M-10 8 L-2 12 L8 5',p.vest[1],3.7);
    }
  }

  function forearm(c,n,p,front){
    const {paint,line,spot}=pens(c);
    const {g}=global.FieldArt.pen(c);
    const [top,side,lip,dark]=p.face||skin[n];
    const [silver,,dirt]=p.strip;
    const [lit,mid,shade,base]=p.cloth;
    if(!front){
      // A claw with the palm turned inward. Separate negative spaces
      // between the three hooked fingertips keep the small pose legible.
      paint('M7 -13C23 1 11 19 -43 23L-56 4L-36 -10Q-16 -19 7 -13Z',g(-16,-13,-10,17,top,side,side,lip),5.7);
      paint('M9 -5Q-11 6 -33 4L-48 11L-39 20Q4 17 9 8Z',g(-22,1,-17,20,lip,dark));
      paint('M-36 -7 L-11 -12 L0 -10 L-29 -2Z',top);
      paint('M-46 -4 Q-32 -7 -28 6 L-36 17 L-26 29 Q-24 40 -35 40 L-31 46 Q-32 56 -43 52 L-51 49 Q-53 57 -64 52 L-68 48 Q-78 54 -84 42 Q-92 10 -46 -4Z',g(-70,4,-42,45,top,side,lip,dark),5.8);
      paint('M-74 29 Q-64 4 -46 8 L-45 14 L-34 11 L-38 17 L-30 30 L-36 37 L-50 24 L-44 37 L-35 45 L-43 50 L-56 41 L-54 50 L-62 49 L-73 39 L-75 45 L-81 41 L-82 24Z',g(-53,16,-58,48,lip,lip,dark));
      paint('M-80 17 Q-65 0 -43 0 Q-64 9 -68 22 L-75 32 L-77 43 L-83 37Z',warm);
      paint('M-81 21 Q-77 7 -53 2 L-66 10 L-73 22 L-82 31Z',light);
      paint('M-67 50 Q-77 21 -54 14 Q-71 30 -62 52Z M-53 51 Q-65 18 -44 16 Q-58 24 -48 40 L-42 48Z M-31 40 Q-47 34 -47 23 L-41 19 Q-36 31 -31 40Z',ink);
      line('M-45 3 Q-31 5 -33 14 L-39 25',ink,5.2);
      line('M-42 5Q-34 5 -36 14',top,4.8);
      paint('M-70 33Q-68 14 -54 10L-63 17L-69 36Z',top);
      paint('M-49 14L-40 12L-48 24L-54 21Z',ink);
      line('M-51 26L-47 20M-36 29L-39 24',dark,2.1);
      spot(-62,9,1.9,1.44,lip);
      spot(-55,7,1.1,1.55,lip);
      return;
    }
    paint('M-16 -2Q-10 -21 9 -13Q24 -7 19 14L11 35L16 43L-11 55L-19 35Q-26 17 -16 -2Z',g(-21,9,15,17,dark,lip,side,side,top),5.7);
    paint('M-15 1L-9 -4L-10 8Q0 21 -9 44L-16 34Q-22 16 -15 1Z',g(-18,10,-10,33,lip,dark));
    paint('M1 -10 Q17 -14 16 6 Q12 20 1 32 L6 15 L1 19 L5 3Z',top);
    paint('M9 -10 Q20 -7 16 4 L12 13 L11 0Z',warm);
    if(n===2){
      paint('M-21 7Q-8 9 19 2L16 22L6 32L-16 39Q-24 23 -21 7Z',g(-17,5,17,12,dirt,'#f3d9b7',silver),4.4);
      paint('M-19 11 L-3 11 L-8 33 L-16 36Z',dirt);
      line('M-19 21Q-4 17 15 8M-16 32L13 18',shade,2.62);
      line('M-9 22L6 14M-5 30L6 23',silver,2.14);
      paint('M-21 14L-15 16L-17 23L-12 22L-13 27L-20 30Z','#a14140');
    }else if(n===1||n===4){
      paint('M-19 27 L13 21 L17 36 L-13 45Z',n===1?'#8c3c47':shade,4.6);
      line('M-5 27 L10 24',n===1?warm:silver,4.5);
    }
    // Thumb lies across the metacarpals. Each knuckle tapers into a
    // separate chipped nail to preserve a grasp even in silhouette.
    const glove=n===4;
    const a=glove?base:dark,b=glove?shade:lip,d=glove?mid:side,f=glove?lit:top;
    paint('M-17 40 Q-4 31 12 32 Q29 31 35 48 Q40 57 32 69 Q27 79 19 77 Q14 88 5 81 Q-5 89 -13 79 Q-22 84 -25 70 Q-28 55 -17 40Z',g(9,32,-2,80,f,d,d,b,a),5.8);
    paint('M-18 51 L-3 45 L-8 57 L7 51 L4 58 L18 52 L18 57 L32 53 L34 64 L24 74 L17 75 L10 80 L4 78 L-9 78 L-21 68Z',g(-4,49,9,75,b,b,a));
    paint('M-21 68 L-6 68 L-3 73 L9 72 L14 76 L24 65 L34 60 L29 69 L24 75 L18 75 L11 81 L6 79 L-11 78Z',a);
    paint('M-16 43Q9 23 25 42Q9 37 2 44L3 40L-11 46Z',f);
    paint('M10 34Q32 35 35 55Q24 38 10 34Z',warm);
    paint('M-22 60Q-17 47 -8 48Q-18 53 -19 66Z M-6 61Q-4 54 3 49L-1 58ZM14 56L21 48L19 53Z',d);
    paint('M-9 78Q-9 72 -6 71L0 74L-1 79ZM9 77L11 70L15 71L17 76ZM24 69L27 64L30 65L27 71Z',b);
    if(glove){
      paint('M-14 44L5 38L17 43L10 51L-10 55Z',shade,2.2);
      line('M-6 45L4 43L10 46',silver,2.6);
    }else{
      spot(3,47,1.4,1.76,b);spot(9,46,2.06,1.46,b);
      line('M-16 53L-12 49',b,2.24);
    }
    paint('M-14 82 Q-21 66 -8 57 Q-15 71 -8 78Z M8 58 Q1 69 10 81 L3 82 Q-3 69 8 58Z M24 53 Q18 64 22 78 L16 77 Q11 62 24 53Z',ink);
  }
  function thigh(c,n,p,front){
    const {paint,line}=pens(c),[lit,mid,shadow,dark]=p.cloth;
    const {g}=global.FieldArt.pen(c);
    paint('M-29 1 Q-30 -17 -16 -18 L16 -17 Q32 -12 30 10 L25 23 L31 33 L25 35 L27 51 Q20 70 0 66 Q-35 65 -29 34L-32 31Z',g(-26,12,24,46,lit,mid,shadow,dark),5.7);
    paint('M-26 8 Q-32 -19 -9 -14 L17 -12 L27 0 L23 22 L27 31 L20 34 L23 47 L13 48 L-5 41 L-9 31L-1 35L-7 17Z',g(-26,21,19,3,mid,shadow,dark));
    paint('M-25 6Q-25 -14 -12 -15L11 -13Q30 -8 26 10L21 18L14 11L9 23Q-6 7 -25 6Z',g(-14,-4,9,16,dark,shadow));
    paint('M-25 6 L-8 15 L-15 17 L-5 33 L-23 23 L-26 37 L-29 30Z',lit);
    paint('M-25 30Q-26 14 -23 11L-18 17Q-24 34 -22 44L-17 55L-26 48Z',front?warm:lit);
    paint('M-25 37 L-12 44 L-7 41 L1 47 L16 46 L22 40 L22 59 L2 64 L-11 60Z',shadow);
    line('M-16 24Q-12 33 -4 35M11 29L17 23',dark,2.4);
    if(front&&(n===3||n===4)){
      paint('M-4 14 L24 11 L25 32 L16 41 L-4 37Z',shadow,4.3);
      paint('M-5 14 L24 10 L23 20 L8 26 L-6 21Z',mid,3.8);
    }
  }

  function shin(c,n,p,front){
    const {paint,line}=pens(c),[lit,mid,shadow,dark]=p.cloth;
    const {g}=global.FieldArt.pen(c);
    paint('M-24 -2 Q-19 -19 6 -14 L22 -2 L25 12 L21 22 L28 40L23 58L-20 62L-29 43L-26 25Z',g(-23,11,26,32,mid,shadow,dark),5.6);
    paint('M-14 0 L20 -1 L22 11 L17 20 L25 37 L19 41 L10 23 L-12 32 L-2 19 L-20 19Z',dark);
    paint('M-23 7 L-12 24 L-12 29 L9 27 L-11 38 L-25 35 L-22 23Z',mid);
    paint('M-21 7 L-18 17 L-17 31 L-23 34Z',front?warm:lit);
    const rim=front&&(n===3||n===1)?'#83738a':mid;
    paint('M-30 30Q-12 37 20 29Q31 27 31 38L29 49Q15 59 -25 52Q-36 51 -30 30Z',g(-31,34,27,42,lit,rim,rim,shadow,dark),5.56);
    paint('M-26 34 L-15 36 L-18 51 L-26 48 L-28 44Z',front?warm:lit);
    paint('M-24 34 Q-10 39 15 33 L5 40 L-19 41Z',lit);
    paint('M7 39L26 32L26 46L16 52L0 52L6 49L2 46L13 46Z',dark);
    line('M16 37L15 43M21 36L20 42',shadow,2.4);
  }

  function trouser(c,n,cloth,front,low){
    const {p,l,g}=global.FieldArt.pen(c),edge='#06050d';
    const blue=n===1;
    const high=blue?'#35558e':n===2?'#744354':n===3?'#455069':n===4?'#485a87':'#303056';
    const plane=blue?'#233c71':n===2?'#402538':n===3?'#293147':n===4?'#283259':'#191a35';
    const shade=blue?'#101632':n===2?'#210f25':'#0d0e25';
    const flash=n<2?'#ffad40':cloth[0];
    if(!low){
      if(front){
        p('M-16 -23Q11 -27 21 4L13 10Q-4 14 -25 23Q-18 37 -31 40L-63 33C-69 16 -57 -2 -40 -10Z',g(-53,-3,-5,18,high,plane,shade),3.7,edge);
        p('M-48 -1Q-32 -11 -14 -12L-7 0L-12 4L-1 8Q-21 6 -39 18L-47 8Q-45 21 -34 33L-58 30Q-60 11 -48 -1Z',g(-54,2,-30,29,high,plane));
        p('M-31 16L-40 16Q-26 20 -23 28L-25 19L5 9Q-14 10 -31 16Z',shade);
        if(n<2){
          p('M-47 3Q-43 16 -29 18Q-21 21 -24 30L-30 27L-30 23Q-44 21 -47 3Z',shade);
          p('M-39 9Q-22 1 -12 6L-19 1L4 9Q-20 9 -34 15Z',blue?'#1a3064':'#191a36');
          p('M-18 -1Q-11 0 0 6L-5 0L9 8L5 11Q-9 7 -18 -1Z',shade);
          p('M-7 -8L-3 -7L2 5Q-4 1 -7 -8Z',blue?'#3c5285':'#3e334b');
        }
        p('M-62 31Q-66 7 -43 -6L-29 -11Q-61 7 -58 29L-55 33Z',n<2?g(-55,-5,-49,31,flash,'#ffb23f','#e4863e'):flash);
        l('M-46 5Q-43 17 -37 20M-35 26L-31 29','#100c20',2.45);
        l('M-61 24Q-61 10 -49 2','#ffda7e',1.8);
        if(n===2){
          p('M-60 12Q-44 17 -31 26L-32 32Q-55 23 -62 20Z',g(-58,17,-29,30,'#f8cb8f','#cd9783','#73516d'),1.8,'#281328');
          l('M-59 16L-52 19','#fff1b1',1.9);
          p('M-48 18L-40 22L-43 27L-50 24Z','#9a2330');
        }else if(n===3){
          p('M-55 6Q-47 2 -39 10L-35 22L-43 33L-58 30Q-61 13 -55 6Z',g(-58,9,-45,29,'#82635c','#404053','#211932'),3,edge);
          p('M-54 9L-43 11L-40 18L-45 26H-55Z',g(-52,10,-49,27,'#788199','#35334a'));
          l('M-56 17L-54 10L-48 11','#ffbb4a',2.4);
          l('M-51 17L-45 18M-51 21L-45 22','#1d1c30',1.8);
        }else if(n===4){
          p('M-36 4L-14 -7L-6 7L-26 17Z',g(-27,-3,-18,14,'#5b6d84','#2d3156'),2.4,edge);
          p('M-35 4L-14 -6L-14 3L-22 8Z','#58658a',1.9,edge);
          l('M-27 4L-17 -.5','#80d7df',1.75);
        }
      }else{
        p('M-26 -8L-8 -26L25 -23Q34 0 42 17L45 22Q42 36 29 43Q13 51 3 40L-9 19L-22 8Z',g(-2,-4,-1,50,shade,plane,shade),3.45,edge);
        p('M-7 7Q14 17 32 9L40 28Q29 42 9 38L-2 28Z',plane);
        p('M2 25Q15 31 22 28L30 36Q21 42 13 39L7 36Z',high);
        if(n<2){
          p('M-2 12Q18 19 29 12L35 25L39 28L27 25L29 28Q17 23 10 25Z',blue?'#18244d':'#11132d');
          p('M8 31Q17 36 23 32L29 37L24 42L15 40Z',plane);
        }
        p('M-5 23Q3 33 11 42L5 39L1 35Z','#8a4051');
        if(n>1)l('M-26 7L-5 17L-10 10M13 21L18 24L24 20',edge,2.4);
      }
    }else if(front){
      p('M-22 -8Q-6 -19 11 -1L0 34Q-3 50 -20 47Q-37 47 -32 29Z',plane,3.8,edge);
      p('M-25 -9L-13 1L4 9L11 -1L5 20L-28 18Z',shade);
      p('M-29 17Q-30 6 -26 2L-26 16L-23 23L-28 22Z',flash);
    }else{
      p('M-15 -4Q-4 -21 19 -17L45 -5Q60 8 50 22Q42 35 15 25L-1 21Z',shade,3.4,edge);
      p('M-5 9Q14 10 24 -14L32 -13L33 -1Q31 15 9 20Z',plane);
    }
  }
  function boot(c,n,palette){
    const {p,l,g}=global.FieldArt.pen(c),edge='#070509';
    const warm=palette.boot[0],mid=n===1?'#341a2b':n===0?'#46202c':palette.boot[2];
    p('M-58 33Q-59 9 -27 13L-23 -7Q-9 -16 18 -8L16 9Q26 16 24 33L16 38L-28 40Q-56 43 -58 33Z',g(-51,16,19,29,'#844232',mid,'#291729','#130a1b'),3.45,edge);
    p('M-20 1Q-12 8 4 9L12 5L12 21L-17 28L-25 16L-18 17Z',mid);
    p('M-57 30C-54 9 -26 9 -20 26L-18 33Z',g(-37,13,-37,32,'#bf6340',mid,'#200e1e'),3.25,edge);
    p('M-55 27Q-47 5 -26 19Q-43 13 -50 28Z',warm);
    p('M-56 28Q-53 11 -36 15Q-50 17 -52 28Z','#ffba41');
    l('M-26 -7L-13 -6L-11 0L-6 2M-27 2L-12 4M-31 8L-15 10M-30 14L-20 15',edge,3.1);
    l('M-24 -4L-18 -4M-24 0L-19 1M-26 7L-21 8M-30 13L-24 14',warm,2.3);
    p('M13 10Q18 14 21 24L19 28L8 30Q7 17 13 10Z','#34182d');
    l('M10 28L10 21L14 16',edge,2.4);
    p('M-58 29L-30 30Q-7 32 22 27L27 31L27 40L19 41L18 38L14 39L13 42L4 42L1 37L-9 37L-13 41L-19 42L-21 39L-24 39L-27 42L-33 42L-35 39L-38 39L-43 41L-51 40L-57 37Z',g(0,29,0,42,'#4d2841','#26152c','#100917'),3.8,edge);
    l('M-55 37L-54 31L-47 32',warm,2.8);
  }
  // Leather rims turn with the boot around the ankle. A loose trouser
  // leg bends behind them when a walker leans into a strike.
  function rim(c,n,front){
    const blue=n===1;
    const {p,l,g}=global.FieldArt.pen(c),edge='#06050d';
    const high=blue?'#335290':n>1?outfits[n].cloth[2]:'#342d4c';
    c.save();
    if(front){
      c.translate(14,-38);
      p('M-33 22Q-33 13 -23 14L13 22Q22 23 14 42Q11 46 4 44L-16 40L-16 34L-30 33Q-33 31 -33 22Z',g(-32,16,12,34,'#ffc038',blue?'#b57e51':'#966371',blue?'#725258':'#614b69','#2d223b'),3.7,edge);
      p('M-31 22Q-31 12 11 25Q-1 24 -7 23L-19 20Q-30 17 -29 30L-31 29Z',blue?'#ffe287':'#ffb043');
      p('M-28 24Q-20 21 -15 29L-12 37L-17 39L-17 34Q-15 26 -28 26Z','#301929');
      p('M-3 32Q-1 29 9 32L7 37L-3 36Z',blue?'#342236':'#302036');
      if(n===2){
        p('M-17 19Q-3 24 11 25L9 39L-10 36Z',g(-13,19,1,39,'#ffecad','#d5a180','#7e525d'),2.03,'#291729');
        p('M-7 24L-1 25L-1 30L3 31L3 34L-8 32Z','#99212c');
      }else if(n>2){
        p('M-14 19Q-1 21 11 25L9 39L-9 37Z',g(-11,20,7,37,outfits[n].cloth[1],outfits[n].cloth[3]),2.24,edge);
        l('M-7 28L5 31',n===3?'#f9b634':'#6fceea',2.72);
      }
    }else{
      c.translate(-36,-9);
      p('M-5 8C8 10 21 -10 26 -18Q36 -18 44 -10Q48 1 37 14Q27 27 9 26Q-1 22 -5 8Z',g(1,2,23,23,high,blue?'#334574':'#362e49','#1e162e'),3.65,edge);
      p('M-.5 11Q17 8 27 -14L30 -12Q20 6 6 15Z',blue?'#515580':'#514865');
      p('M15 22Q35 18 42 -6Q39 14 25 21L30 21L17 24Z','#191931');
      p('M12 16Q32 10 38 -10L42 -7Q34 16 15 21Z',blue?'#263358':'#33213c');
      p('M24 13Q31 3 34 -9Q34 5 24 13Z',edge);
      if(n>1){
        l('M4 13Q18 12 30 -9',n===2?'#db976d':n===3?'#ebb248':'#6194b7',2.55);
        p('M10 19L22 14L18 20L13 22Z',outfits[n].cloth[2]);
      }
    }
    c.restore();
  }
  function outerSole(c,n,palette){
    const {p,l,g}=global.FieldArt.pen(c),edge='#07040b';
    const warm=palette.boot[0],mid=n===1?'#3b1e33':n===0?'#49212d':palette.boot[2];
    p('M-22 -5Q-11 -32 21 -11L20 12Q30 25 20 37L-58 26Q-62 7 -44 2Q-35 2 -29 5Z',g(-34,2,11,28,'#ad5339',mid,'#291729','#130a1b'),3.7,edge);
    p('M-11 -7L15 -3Q14 12 21 31L-8 31L-20 21L-31 12L-6 14Z',g(-8,-4,8,24,'#1c1022',mid,'#241124'));
    p('M5 10Q1 23 -28 19L-9 30L20 30L20 22L12 12L8 19Z','#281023');
    p('M-58 15Q-53 -2 -35 2Q-16 5 -17 26L-34 24Z',g(-34,2,-38,24,'#9b493b',mid,'#1c1020'),2.35,edge);
    p('M-56 14Q-50 -4 -31 5L-26 9Q-44 2 -52 15Z','#ffb438');
    p('M-50 13Q-40 6 -24 11L-34 10L-40 10Z',n===1?'#52283a':'#763338');
    l('M-53 11Q-50 5 -45 5','#ffdf84',1.8);
    p('M-28 4L-19 -9L-4 -9L-2 6Q-8 13 -17 12Z','#301322',2.35,edge);
    c.save();c.translate(4.5,2.7);
    l('M-23 -5Q-17 -6 -9 1M-26 -1L-13 6M-29 3L-19 9',edge,4.35);
    l('M-22 -5L-16 -3M-24 -1L-18 3M-28 3L-22 7',n<2?'#b96839':warm,1.9);
    p('M-25 -1L-23 -2L-20 2Z M-29 4L-26 3L-23 7Z','#ffb745');c.restore();
    if(n===3){
      p('M-57 14Q-53 1 -37 2L-30 6L-31 21Z',g(-48,3,-50,20,'#ffc450','#b75f27','#613135'),2,edge);
      l('M-53 11L-48 6L-40 5','#ffe794',2.23);
      p('M-36 10L-34 11L-35 17L-38 16Z',edge);
    }else if(n===4){
      p('M-55 14Q-48 0 -33 4L-25 10L-32 19Z',g(-43,6,-45,22,'#708db5','#33415e','#24203a'),2.25,edge);
      l('M-50 12Q-45 6 -39 7','#ffcf69',1.86);
    }
    p('M16 13Q27 19 22 32L2 32Q3 17 16 13Z',g(11,14,9,32,mid,'#1b0e1e'),2.3,edge);
    p('M-59 13Q-26 26 0 26L25 30L23 42L-7 41L-8 36Q-17 35 -19 40L-29 38L-30 34L-34 33L-36 37L-43 34L-44 31L-47 30L-49 32L-62 26Z',g(-45,11,-54,37,'#512940','#251629','#110b1b'),3.7,edge);
    p('M-58 26L-57 16L-36 22L-54 19L-55 27Z',g(-58,17,-37,23,'#ffb438','#b34d33'));
    l('M7 38L7 41M16 41L16 38M-5 29L0 30',edge,2.45);
    p('M-54 29L-42 34L-39 32L-34 34L-31 38L-22 39L-20 36L-11 38L-9 40L14 40L21 38L20 41L-8 41L-10 37L-17 37L-19 41L-30 39L-33 35L-36 38Z','#130b18');
  }
  function innerSole(c,n,palette){
    const {p,l,g}=global.FieldArt.pen(c),edge='#07040b';
    const mid=n===0?'#5c2935':n===1?'#392236':palette.boot[2];
    p('M-19 5L-1 -21Q21 -14 32 6Q22 27 13 40Q-3 52 -36 44Q-39 30 -19 25Z',g(-10,-8,10,42,mid,'#281629','#170f1e'),3.7,edge);
    p('M-1 -1L15 -5L27 2L14 17L10 30L1 36L2 22L-9 17Z',g(-3,-3,23,22,mid,'#41233a','#271328'));
    p('M-20 29L-15 3L1 -1L5 7L-4 23L-8 34Z','#2e1829',2.6,edge);
    p('M-36 42Q-35 27 -19 26Q-3 24 3 33Q-6 46 -35 44Z',g(-25,25,-17,45,'#994333',mid,'#180b1d'),2.85,edge);
    p('M-34 40Q-33 24 -13 27L-8 29Q-29 28 -30 43Z',g(-32,42,-20,26,'#eb7729','#ffbc48'));
    p('M-29 43Q-8 41 1 33Q-4 45 -28 46Z','#210f20');
    p('M-8 21Q-5 6 6 4L12 8L1 10Z','#482535');
    p('M-8 25Q-2 14 12 10L7 16L-4 26Z','#2e1124');
    p('M-30 41Q-18 29 -6 30L-2 32Q-11 40 -30 41Z',n===1?'#44233a':'#5f2e3e');
    if(n===3||n===4){
      p('M-34 41Q-32 25 -17 27Q-13 34 -15 43Z',n===3?g(-30,25,-20,44,'#ffd265','#b16031','#743336'):g(-32,30,-21,44,'#6a89b5','#2a3357'),2.22,edge);
      l('M-31 38Q-28 31 -22 31','#ffcf69',2.23);
    }
    p('M-36 43Q-1 50 12 26L20 13L30 3L40 16L33 24L30 23L26 29L23 26L19 28L15 39Q-2 57 -35 52Z',g(-10,25,4,55,'#612f3f','#35233a','#180d20'),3.75,edge);
    l('M-31 50L-32 46L-25 47','#db6b35',1.9);
    l('M-13 52L-13 49M-4 51L-4 48M8 45L6 42M19 28L24 20',edge,2.45);
  }
  function pants(c,n,palette,id){
    const front=id.endsWith('1'),low=id.startsWith('shin');
    c.save();c.scale(1.34,1.34);
    if(id==='shoe1'){c.rotate(-.125);outerSole(c,n,palette);rim(c,n,true);}
    else if(id==='shoe0'){c.rotate(.378);innerSole(c,n,palette);rim(c,n,false);
      const {l}=global.FieldArt.pen(c);
      l('M-16 17L-4 16M-19 22Q-11 21 -5 23','#140914',5.55);
      l('M-16 17L-6 16M-18 22Q-11 21 -6 23',n===1?'#87483a':'#ae623d',2.05);
      l('M-16 17L-14 17M-18 22L-14 22','#ffab39',1.8);}
    else{
      c.rotate(low?(front?-.35:1.215):(front?-1.14:.56));
      trouser(c,n,palette.cloth,front,low);
    }
    c.restore();
  }
  // The inner and outer profiles use different silhouettes and support
  // curves. Only menu close-ups request higher density plates.
  const plates=[
    ['coat',paintCoat,-90,-181,188,216],
    ['waist',waist,-60,-34,113,72],
    ['sleeve0',sleeve,-75,-48,118,116],
    ['sleeve1',sleeve,-45,-52,118,119],
    ['fore0',forearm,-105,-31,137,104],
    ['fore1',forearm,-56,-49,112,159],
    ['thigh0',thigh,-74,-61,148,158],
    ['thigh1',thigh,-75,-58,150,166],
    ['shin0',shin,-65,-43,130,148],
    ['shin1',shin,-67,-38,129,132],
    ['shoe0',innerSole,-94,-54,164,151],
    ['shoe1',outerSole,-99,-54,164,151]
  ];
  const closeups=new Map();
  function plate(piece,n,k){
    const [id,draw,x,y,w,h]=piece;
    const c=document.createElement('canvas');
    c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);
    const g=c.getContext('2d',{willReadFrequently:k<2});
    g.scale(k,k);g.translate(-x,-y);
    const coat=n<2&&(id==='coat'||id.startsWith('sleeve')||id.startsWith('fore'));
    const leg=id.startsWith('thigh')||id.startsWith('shin')||id.startsWith('shoe');
    if(leg)pants(g,n,outfits[n],id);
    else if(id==='waist'){
      g.save();g.scale(.86,.61);draw(g,n,outfits[n],false);g.restore();
    }
    else if(coat)fitted(g,id,n);
    else draw(g,n,outfits[n],id.endsWith('1'));
    if(!leg&&!coat&&id.endsWith('0')){
      g.globalCompositeOperation='source-atop';
      g.fillStyle=id==='fore0'?'#27193121':'#1f1b3c45';g.fillRect(x,y,w,h);
    }
    return c;
  }
  function parts(n){
    const pieces=global.DockFaces.parts(n);
    for(const piece of plates){
      const [id,,x,y]=piece;
      const d=1.07,c=plate(piece,n,d);
      pieces[id]=global.InkBinding.cut(id,c,-x*d,-y*d,unit/d,unit/d);
    }
    return pieces;
  }
  function portrait(c,n,id){
    if(id==='head'||id==='jaw')return global.DockFaces.portrait(c,n,id);
    const key=n+id;
    let art=closeups.get(key);
    if(!art){
      const piece=plates.find(a=>a[0]===id);
      const [,,x,y,w,h]=piece;
      art={img:plate(piece,n,2),x:x*unit,y:y*unit,w:w*unit,h:h*unit};
      closeups.set(key,art);
    }
    c.drawImage(art.img,art.x,art.y,art.w,art.h);
  }
  function releasePortrait(){
    global.DockFaces.releasePortrait();
    for(const {img} of closeups.values())img.width=img.height=1;
    closeups.clear();
  }
  function dress(n){
    const pieces=parts(n);
    const page=global.InkBinding.pack(Object.values(pieces),736);
    return {pieces,page};
  }
  global.DockSuit={elbows,dress,portrait,releasePortrait,forearm,thigh,shin,boot,waist};
})(window);
