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
  // Rain-darkened workwear. These drawings use one common set of
  // shoulder, elbow and wrist seams. Rotate into the local bone at bake.
  function jacket(c,n){
    const {p,l,g,e}=global.FieldArt.pen(c),edge='#06050d';
    const vest=n===0;
    p('M-51 -91Q-55 -111 -34 -115L1 -116Q31 -119 38 -94L55 -46L65 -17L50 -8L38 -13L2 -7L-42 -12L-40 -41Z',g(-26,-98,33,-47,vest?'#4c4866':'#3265aa',vest?'#312e55':'#2e538d',vest?'#18132b':'#192a52'),3.7,edge);
    p('M-37 -86Q-23 -61 -5 -51Q-23 -56 -28 -61L-4 -31L-8 -25L-36 -40Z',vest?'#4c476f':'#22407c');
    p('M-34 -40L-13 -32L-2 -31L-14 -36L8 -34L23 -36L17 -26L42 -22L16 -19L-17 -21Z',vest?'#27223d':'#1b2c57');
    if(vest){
      // A broad shadow rolls from the ear into the open collar. Keep it
      // solid as the jaw pivots clear of the shoulder during a bite.
      p('M-51 -109L-17 -126L-3 -124L-13 -87L-35 -65Q-54 -77 -51 -109Z',g(-38,-94,-21,-78,'#0e0b15','#37323e','#56514f'),3.25,edge);
      p('M-44 -95L-16 -115Q-18 -92 -29 -87L-35 -87L-31 -82L-39 -83Z','#0a0913');
      p('M-36 -61L-31 -58L-12 -32L-34 -43Z','#363458');
      l('M-34 -45L-21 -31L-9 -28M-34 -38L-23 -29','#24203d',2.2);
      // Reflective tape wraps behind the armhole and turns down at the seam.
      p('M-60 -80L-52 -88Q-48 -66 -33 -33Q-29 -18 -34 -5L-44 -10L-56 -12L-48 -24Q-49 -47 -64 -74Z',g(-55,-64,-33,-65,'#ffb522','#eb4313','#bc2a12','#711123'),3.6,edge);
      p('M-61 -77L-55 -84Q-52 -61 -39 -38L-44 -39Q-57 -57 -61 -77Z','#ff971d');
      p('M-59 -78L-57 -79Q-55 -62 -44 -47L-45 -44Z','#ffe297');
      p('M-51 -45L-33 -40L-30 -28L-48 -34Z',g(-44,-44,-42,-28,'#fff5cf','#ffeeb1','#efb874'),1.85,'#963b29');
      p('M-47 -32L-32 -26L-39 -22L-48 -25L-54 -17Z','#ffa324');
      p('M-51 -24Q-44 -26 -35 -19L-37 -11L-42 -16L-54 -16Z','#f47d19');
      p('M-35 -73Q-18 -43 -3 -46L-2 -38Q-17 -38 -24 -54L-30 -53Z','#252342');
      p('M-30 -47L-5 -33L-4 -28L-17 -33Z','#5a506f');
      p('M-32 -28L-12 -20L-8 -14L-28 -18Z','#1b1024',2.45,edge);
      p('M-27 -75Q-23 -116 3 -120C26 -126 41 -107 47 -96L30 -84L39 -21Q22 -3 -4 3Q-13 -34 -27 -75Z',g(-22,-81,31,-36,'#c03e19','#fc7712','#ec4d19','#b23625','#781b26'),3.45,edge);
      p('M-16 -85L-8 -89L2 -67L35 -62L25 -56L12 -54L-3 -46L-13 -63Z','#e35417');
      p('M-25 -77L-8 -72L-12 -65L-20 -69L-11 -34L-6 -10L-13 -34Z','#ffac1d');
      l('M0 -117Q19 -123 36 -106','#ffbf44',3);
      p('M-10 -35Q11 -37 36 -54L38 -41Q16 -23 -7 -25Z',g(-7,-32,36,-49,'#fff1c8','#f1e4ce','#d3ada5','#af7a72'),1.9,'#752131');
      p('M-7 -33L4 -35L3 -27L-5 -26Z','#ffefc3');
      p('M-23 -76Q-9 -73 -8 -69L-15 -68L-15 -61L-18 -68L-23 -71Z','#68202b',1.8,'#251321');
      p('M-12 -43L-6 -34L-2 -8L3 -2L-3 0Z','#ffc338');
      p('M3 -21Q18 -27 36 -40L36 -29L29 -28L24 -14L4 -8Z','#bc3120');
      p('M9 -49L18 -55L21 -56L27 -62L35 -64Q23 -50 9 -49Z','#af2e18');
      p('M4 -45L14 -47Q6 -42 -6 -40L-8 -42Z','#7e211e');
      l('M-13 -52L-10 -43L-8 -36','#fa621a',2.7);
      l('M-14 -55L-8 -33L-5 -19','#ffac25',2.4);
      p('M-24 -78L-22 -88Q-21 -81 -9 -74L-21 -76L-14 -68L-16 -60Z','#bb341b');
      p('M-27 -77Q-26 -90 -19 -98L-22 -83L-20 -74L-16 -50L-23 -66Z','#f98f1c');
      l('M-32 -11L-42 -16L-52 -16','#8b281c',2.1);
      p('M-2 -94L30 -82L32 -55L15 -53L9 -57L24 -65L13 -64Z','#a6232494');
      p('M14 -56L22 -59L9 -52L4 -65Z','#942421');
      p('M-7 -120L6 -120C-12 -103 -14 -84 10 -53L4 -48Q-17 -73 -16 -93Q-16 -110 -7 -120Z',g(-11,-115,0,-55,'#ffecce','#fff2de','#dec2ae','#c29a8d'),1.8,'#76202a');
      p('M-8 -116L-2 -119Q-13 -102 -10 -86L-13 -90Q-16 -100 -8 -116Z','#fff8d8');
      l('M-18 -37Q-8 -36 2 -43L4 -49L10 -53','#461425',2.2);
      p('M-28 -76L-14 -73L-11 -70L-19 -72L-19 -67Z','#73182a');
      l('M-21 -75L-12 -72','#471224',2.2);
    }else{
      p('M-39 -101Q-28 -65 -12 -39L-15 -28L-35 -54L-43 -84Z','#183569');
      p('M-30 -74Q-28 -83 -16 -76L-5 -54Q-20 -58 -30 -74Z','#365e97');
      l('M-29 -77Q-17 -53 -2 -45L4 -27','#10112a',2.4);
      p('M-35 -46L-20 -39L-17 -31L-35 -38Z','#416bb0');
      p('M-43 -34L-6 -20L30 -22L50 -33L54 -13Q29 -3 -12 -12L-44 -21Z','#261324',3.2,edge);
      p('M41 -41L54 -48L65 -20L58 -14Z','#681932',3,edge);
      p('M-39 -111Q-43 -95 -36 -73L-25 -45L-23 -22L-26 -9L-49 -17Q-36 -30 -42 -48L-57 -84L-48 -101Z',g(-49,-77,-30,-66,'#5093df','#244b8d','#1b3870'),3.4,edge);
      p('M-46 -103Q-56 -83 -33 -48L-30 -43L-40 -45Q-58 -84 -52 -99Z','#ffb627');
      p('M-50 -86L-46 -77L-33 -51L-36 -48Q-50 -72 -50 -86Z','#fff0ad');
      p('M-43 -44L-26 -40L-24 -23L-41 -31Z','#ffbf50',1.75,'#532436');
      p('M-41 -39L-26 -36L-25 -31L-40 -34Z','#ffeaaf');
      l('M-41 -42L-30 -39','#ffe28c',2.1);
      p('M-44 -29L-28 -24L-24 -16L-27 -10L-45 -16L-40 -19Z','#4264a5');
      p('M-3 -113L10 -116Q32 -119 42 -104L47 -94L28 -85L38 -40L23 -22L2 -19L-12 -59L-17 -86Z',g(-9,-97,38,-62,'#4678af','#25529c','#1d3e74','#101739'),3.2,edge);
      p('M7 -114L23 -113Q3 -86 24 -47L16 -44Q-7 -81 7 -114Z',g(6,-103,19,-45,'#ffb72b','#ffdd8f','#cf906a','#b37766'),1.65,'#311431');
      p('M9 -112L15 -112Q1 -87 18 -53L13 -55Q-5 -84 9 -112Z','#fff0a0');
      p('M13 -43L40 -54L43 -42L16 -33Z','#ffbf50',2.2,'#602132');
      p('M-13 -65L3 -70Q10 -64 8 -56Q0 -46 -7 -50Z',g(-8,-66,6,-52,'#ffb328','#ffc63b','#de782a'),2.75,edge);
      l('M-10 -63L0 -66','#ffdf61',1.8);
      p('M-5 -62L2 -65L-1 -60L2 -58L-2 -54L-5 -55L-4 -59Z','#301026');
      l('M-14 -64L-10 -53L-5 -49','#121326',1.6);
      l('M-14 -77L-7 -75','#0d1523',3.6);
      p('M-42 -69Q-24 -40 -18 -33L-33 -55Z','#4162a0');
      p('M-17 -55Q-13 -42 4 -36L7 -32Q-9 -34 -19 -45Z','#12294a');
      p('M-32 -90Q-20 -77 -16 -77L-17 -69Q-27 -78 -32 -90Z','#132347');
      e(-12,-44,1.9,1.9,'#0e1020');
      p('M-49 -96L-42 -99L-42 -83Q-41 -72 -34 -63L-40 -71L-45 -84L-48 -79Z','#e18541');
      p('M-30 -86Q-27 -109 -9 -112L-12 -94L-4 -80L-23 -78Q-28 -81 -30 -86Z','#1b396e');
      p('M-39 -113L-13 -120L-3 -117L-19 -69L-34 -78Z',g(-33,-105,-14,-77,'#0a0913','#25232e','#514c4e'),2.8,edge);
      p('M-34 -92Q-19 -115 -9 -109Q-11 -98 -20 -89L-25 -92L-22 -88Z','#0a0911');
      p('M-17 -82Q-6 -100 -3 -116Q-8 -92 -12 -80L-18 -71L-23 -81Z','#564b45');
      l('M-5 -111Q-8 -97 -14 -86L-21 -69L-27 -81',edge,2.4);
      p('M-43 -87Q-38 -79 -34 -64L-24 -44Q-29 -47 -36 -68Z',g(-37,-85,-27,-48,'#ac724f','#6b4c42','#285794'));
      l('M-41 -82Q-37 -62 -24 -48','#de9661',1.45);
      p('M-36 -84Q-31 -87 -29 -81Q-26 -63 -14 -54L-24 -61Z','#486193');
      l('M-41 -77Q-37 -84 -32 -77Q-23 -55 -8 -46','#121529',2.2);
      p('M-40 -35L-25 -30L-25 -26L-41 -31Z','#a56a45');
      l('M-42 -28Q-33 -27 -23 -21','#ffea97',2.4);
      p('M-23 -33Q-19 -32 -12 -30L-4 -24L-16 -27L-20 -28Z','#596394');
      p('M-8 -57L-4 -53L3 -55L0 -52L-6 -51Z','#bf6738');
      l('M16 -113Q33 -113 40 -102','#ffcb50',3);
    }
  }
  function armCap(c,n,front){
    const {p,l,g}=global.FieldArt.pen(c),edge='#090611';
    const blue=n===1;
    if(!front){
      p('M6 -25Q-13 -28 -34 -1Q-29 14 -18 26Q-1 32 11 5Z',g(-31,-13,-2,15,'#ffb13a',blue?'#42639d':'#666291',blue?'#1a3567':'#333451'),3.6,edge);
      p('M-33 -1Q-30 -7 -22 -7Q-10 0 -8 19L-14 25Q-23 8 -33 -1Z',g(-31,-2,-12,23,blue?'#3f5b98':'#6f6578',blue?'#1e2d55':'#39324c'),2.55,edge);
      p('M-34 0L-33 -5L-24 -11L-14 -13L-20 -9L-17 -5L-24 -6Z','#ffba4c');
      p('M-22 -6Q-15 -1 -9 14L-8 22L-15 17L-18 4L-24 -1Z',blue?'#324d7b':'#675772');
      return;
    }
    if(blue){
      p('M-18 -1Q-18 -22 -4 -26C9 -29 20 -17 25 -5L28 12L-1 21Q-14 18 -18 -1Z',g(-7,-26,7,11,'#77a9df','#3c6dab','#274c8a','#212958'),3.65,edge);
      p('M-12 -5Q-5 -26 10 -18L18 -9Q-4 -21 -12 -5Z','#5894c9');
      p('M-13 -9Q-19 14 1 18L27 1L9 7Q1 -3 -4 -3Q-2 7 1 8L-1 12Q-10 6 -13 -9Z','#1d356c');
      p('M-13 4Q-9 11 0 9L-2 17L-9 14Z','#304d81');
      p('M-5 -8Q-1 -5 6 -8L10 -4L4 1Q-3 1 -5 -8Z','#ffb33a',1.8,'#281524');
      l('M-2 -7L3 -5','#ffdf61',1.85);
      p('M-3 14Q6 -9 30 -5Q42 3 35 14Q18 -2 5 22Z',g(1,1,13,18,'#446faf','#2d5291','#192955'),3.45,edge);
      l('M1 12Q12 -8 32 -1','#6585bc',2.45);
      return;
    }
    p('M-22 -11Q-17 -30 1 -26Q27 -20 35 1L20 20L14 18Q-27 14 -22 -11Z',g(1,-24,-6,19,'#d1b3ac','#68739d','#424975','#201e3c'),3.8,edge);
    p('M-18 -4Q-14 -29 12 -18L20 -14L-4 -12L-11 -10Z','#7c779c');
    p('M-14 -19C-9 -30 11 -23 23 -14L9 -18L3 -18L-9 -21Z','#edc8a9');
    p('M-10 1Q-9 -7 1 -5L13 -1L11 12L-1 10Z','#414e7e');
    p('M1 12C5 -5 20 -22 33 -7L37 1Q25 -5 13 18Z',g(9,-9,27,13,'#87829c','#45557f','#2a294b'),3.4,edge);
    l('M7 9Q10 -3 24 -6','#7882a8',2.65);
    p('M-16 -9C-11 -18 6 -20 20 -13Q7 -16 3 -13L-8 -14Z','#9486a0');
    p('M-14 -1Q-8 -4 3 2L0 8L-5 5Z','#303b61');
  }
  function claw(c,n,front){
    const {p,l,e,g}=global.FieldArt.pen(c),edge='#06050d';
    const pale=n?'#adac85':'#c3ac76',light=n?'#ffde84':'#ffce71',shade=n?'#66695c':'#736456';
    if(!front){
      p('M-42.5 6L-7.5 -14Q4.5 -19 11.5 -6Q19.5 9 4.5 14L-26.5 23Z',g(-8.5,-15,1.5,16,light,pale,shade,'#292632'),3.7,edge);
      p('M-36.5 6L-7.5 -12Q3.5 -16 5.5 -9L-4.5 -9L-27.5 5Z',g(-18.5,-7,1.5,-4,'#ffb643',light,'#f49a47'));
      p('M-29.5 11Q-20.5 14 -11.5 5Q4.5 2 7.5 -4L10.5 0Q13.5 6 4.5 12L-18.5 20Z',g(-12.5,2,-8.5,17,'#5f5a4f','#34323a'));
      p('M-67.5 33C-73.5 13 -42.5 -16 -22.5 0Q-6.5 15 -20.5 25Q-24.5 29 -27.5 26Q-19 42 -34 39Q-36 49 -46 43.5L-53.5 36Q-61.5 48 -67.5 33Z',g(-42,-4,-42,38,light,n?'#a29871':pale,n?'#575751':'#5c544d','#323038'),3.9,edge);
      p('M-54.5 24Q-45.5 23 -39.5 10Q-34.5 4 -29.5 7L-25.5 12L-20.5 12L-15.5 18Q-20.5 31 -26.5 25L-31.5 19L-35.5 20L-31.5 31L-26.5 34L-28.5 36L-34.5 35L-41.5 26Q-45.5 31 -48.5 27Z',g(-33.5,6,-36.5,37,'#626259','#413f43','#2e2c36'));
      p('M-45.5 22Q-39.5 14 -34.5 12L-33.5 8L-31.5 13Q-22.5 10 -27.5 18L-28.5 24L-33.5 19L-38.5 23L-37.5 29L-43.5 26L-44.5 30L-48.5 31Z','#0a0911');
      l('M-53.5 37Q-59.5 22 -44.5 14M-34.5 38Q-40.5 34 -39.5 25M-26.5 27Q-31.5 22 -29.5 18Q-25.5 13 -32.5 13M-52.5 32Q-44.5 36 -44.5 26Q-44.5 19 -35.5 15L-33.5 12',edge,3.8);
      p('M-66.5 30Q-71.5 11 -47.5 0Q-31.5 -8 -21.5 4L-31.5 0L-42.5 2L-55.5 9L-55.5 13L-58.5 15L-61.5 12Z','#ff9b2b');
      p('M-60.5 32Q-70.5 20 -52.5 7Q-38.5 -5 -28.5 0Q-38.5 0 -52.5 11Q-60.5 19 -60.5 32Z M-49.5 25Q-50.5 12 -33.5 7L-37.5 11Q-45.5 14 -49.5 25Z',light);
      p('M-37.5 3Q-21.5 0 -18.5 15Q-32.5 3 -37.5 3Z',pale);
      l('M-57.5 12L-58.5 14M-35.5 7Q-41.5 9 -44.5 14','#ffe9b0',2.4);
      p('M-64 25L-60 32Q-55 33 -57 36Q-61 41 -64 32Z M-51 34Q-49 37 -42 37L-39 39Q-41 46 -46 41Z M-36 27L-30 30L-27 34Q-31 40 -36 32Z','#353337');
      p('M-32 19Q-20 15 -20 12Q-15 18 -21 23Q-26 27 -30 20Z','#4a4546');
      l('M-56 34Q-56 16 -45 14M-33 38Q-39 34 -39 28M-27 26L-30 21',edge,3.55);
      l('M-63 25L-63 29M-48 21L-47 19','#d49339',1.85);
      return;
    }
    p('M-28.5 10L-15.5 -13Q-6.5 -33 10.5 -19Q28.5 -2 -0.5 21L-15.5 32Z',g(-18.5,-8,6.5,24,light,pale,pale,shade),3.7,edge);
    p('M-21.5 0Q-8.5 -35 10.5 -17L14.5 -4Q8.5 -19 -7.5 -12Z',g(-16.5,-16,10.5,-12,'#877558',shade,'#433542'));
    p('M-20.5 3Q-13.5 -16 -1.5 -11L-8.5 -9L-13.5 -1Z',light);
    l('M-14.5 -11Q-2.5 -23 8.5 -15','#261828',2.5);
    p('M13.5 2Q11.5 14 -11.5 25L-8.5 19L7.5 9Z',shade);
    p('M-44.5 20Q-41.5 5 -20.5 5Q-8.5 7 -5.5 21L-13.5 29Z',g(-25.5,5,-17.5,18,'#ffc98a','#af5050','#682038'),3.25,edge);
    p('M-37.5 10Q-23.5 3 -11.5 12Q-24.5 9 -34.5 14Z',n?'#ffcd90':'#f2b36b');
    p('M-46 39Q-55 41 -52 28Q-48 13 -31 10Q-13 6 -7 21Q-4 30 -9 36Q-9 43 -15 48Q-20 51 -24 47Q-31 55 -37 48Q-47 51 -46 39Z',g(-30.5,12,-24.5,47,n?'#f3d996':'#e9c574',pale,pale,shade,'#4e4b47'),3.8,edge);
    p('M-50 37L-49 34L-40 29L-36 24L-40 36L-33.5 34L-26 28L-29 37L-22 38L-16 34L-10 29L-11 38Q-15 52 -22 45L-26 44Q-32 52 -36 44Q-45 49 -44 38Z',g(-35.5,31,-25.5,49,shade,'#464640'));
    l('M-46 39Q-44 32 -39 27M-36.5 48Q-38 39 -33 32M-24 47Q-26 42 -22.5 35M-12 40L-10 37',edge,3.55);
    p('M-50.5 35Q-50.5 24 -39.5 17Q-26.5 9 -17.5 17L-30.5 16Q-47.5 22 -50.5 35Z',light);
    l('M-49.5 31L-45.5 23L-38.5 17','#ffad34',2.6);
    l('M-48 24Q-37 10 -24 13','#ffe48d',1.9);
    e(-0.5,-2,1.43,1.14,shade);e(-23.5,27,1.15,1.1,'#856550');
    if(!n){
      p('M-5.5 -5L.5 -3L-.5 -1L-4.5 -2Z M-11 9L-8 8L-6 10L-7 12Z','#903b32');
      p('M-13 8L-10 5L-6 6L-5 9L-7 9L-9 8L-12 12Z','#bf8056');
      p('M-10 -14L-2 -17L5 -14L8 -10L1 -14Z','#ecce89');
      p('M-8 -14L0 -16L5 -14L9 -10L14 -4L10 2L5 -11Z','#ddc486');
      p('M-12 6Q-15 -1 -4 -10L-10 -9L-18 -1Z','#8a7358');
      p('M-15 9L-10 5L-9 10L-5 11L-8 12Z','#ce8859');
    }
    p('M-44 37Q-40 35 -38 31Q-42 34 -42 44L-46 39Z M-35 42Q-34 36 -31 33L-32 40Z','#a2976c');
    p('M-35 45Q-28 47 -26 43L-28 48L-33 48Z M-22 45L-17 46L-20 48Z','#35313b');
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
      if(front)c.translate(n?-1.2:.17,n?-1.6:.85);
      else c.translate(n?-.4:-2,n?-.3:-1.4);
      claw(c,n,front);
    }
    c.restore();
  }
  function paintCoat(c,n,p){
    const {paint,line,spot}=pens(c);
    const [white,orange,flame,rust]=p.vest;
    const [,mid,shade,base]=p.cloth;
    const [silver,cream,dirt]=p.strip;
    const [,flesh,deep,cold]=skin[n];
    const officer=n===1,lab=n===4;
    // The high collar is behind the cheek. The shoulders and belt share
    // a dark lining so no holes appear on the downswing.
    paint('M-65 -112 Q-53 -144 -15 -147 Q26 -152 53 -125 L61 -103 L49 -54 L56 -14 L49 -1 L29 -6 L12 1 L-43 -6 L-53 -30Z',officer?orange:mid,5.9);
    paint('M-62 -113 L27 -139 L44 -5 L21 -8 L-20 -66 L-29 -64 L-44 -87Z',officer?flame:shade);
    paint('M-47 -61 Q-18 -38 28 -43 L43 -16 L4 -13 L-13 -21 L-4 -28 L-28 -29Z',officer?rust:base);
    paint('M-65 -112 L-48 -142 L-15 -144 L31 -126 L-21 -87Z',base,4.6);
    paint('M-58 -137 L-39 -149 L9 -146 L0 -121 L-20 -99 L-36 -113Z',deep,4.7);
    paint('M-37 -115 L-16 -128 L8 -146 L-5 -116 L-21 -102Z',cold);
    paint('M-49 -132 L-41 -140 L-27 -118 L-32 -114Z',flesh);
    paint('M-53 -131 L-32 -117 L-23 -101 L-38 -109 L-46 -99Z M-19 -100 L2 -138 L22 -125 L2 -96 L-7 -103 L-18 -92Z',shade,4.2);
    // Warm facing on the narrow far flap. The near side casts a single
    // broad shape on the lower shirt, above the belt.
    paint('M-62 -130 L-48 -130 L-39 -82 L-24 -44 L-12 -7 L-29 -11 L-45 0 L-45 -16 L-56 -12 L-53 -45 L-75 -94Z',orange,5.4);
    paint('M-69 -94 L-59 -123 L-50 -122 L-43 -76 L-25 -26 L-37 -36 L-47 -68Z',white);
    paint('M-55 -48 L-30 -44 L-26 -34 L-49 -37Z',flame);
    paint('M-57 -129 L-63 -118 L-67 -94 L-56 -57 L-53 -28 L-48 -30 L-50 -67 L-60 -96Z',light);
    paint('M-57 -116 L-46 -83 L-35 -49 L-45 -54 L-60 -99Z',silver);
    paint('M-53 -51 L-32 -43 L-26 -28 L-52 -35Z',cream,2.4,rust);
    paint('M-52 -51 L-37 -46 L-33 -36 L-52 -43Z',silver);
    const end=officer?'L55 -4 L34 4 L13 1 L-4 -12':lab?'L55 7 L29 -1 L16 14 L5 -3 L-2 -12':'L58 0 L41 -4 L34 10 L25 4 L9 14 L-3 -8';
    paint('M-6 -127 Q9 -151 36 -138 L63 -106 L52 -73 L61 -35 '+end+' L-15 -68 L-12 -108Z',orange,5.7);
    paint('M21 -137 Q70 -121 57 -102 L48 -74 L57 -36 L51 -9 L22 -5 L28 -25 L14 -31 L1 -80Z',flame);
    paint('M20 -75 L45 -89 L49 -53 L59 -36 L34 -29 L31 -45 L23 -46Z M29 -17 L57 -22 L52 -9 L28 -7Z',rust);
    paint('M15 -72 L51 -82 L56 -62 L17 -56Z',dirt);
    paint('M-4 -126 Q3 -141 25 -138 Q-6 -117 7 -85 L21 -33 L8 -25 L-9 -87Z',cream,2.6,rust);
    paint('M-6 -125 Q8 -139 22 -137 Q2 -124 1 -94 L14 -55 L7 -53 L-8 -98Z',silver);
    paint('M-8 -39 Q22 -34 55 -55 L58 -40 Q34 -23 -4 -23Z',cream,2.5,rust);
    paint('M-7 -37 L9 -37 L10 -25 L-4 -25Z',silver);
    paint('M30 -39 L54 -51 L56 -42 L33 -30Z',dirt);
    if(officer){
      paint('M-16 -77 L1 -80 L8 -64 L0 -51 L-13 -56Z','#ffb433',4.2);
      paint('M-10 -72 L0 -75 L-5 -68 L1 -68 L-6 -60 L-5 -67Z',ink,1.3);
      spot(-24,-75,2.4,2.6,base);
      spot(-19,-56,2.4,2.6,base);
    }else if(n===2){
      paint('M-4 -86 L20 -91 L27 -63 L2 -60Z',silver,4.1);
      line('M9 -84 L13 -67 M3 -75 L21 -79','#d92938',6);
    }else if(lab){
      paint('M-17 -86 L1 -83 L8 -55 L-8 -57Z',base,3);
      line('M-12 -79 L-2 -77 M-10 -72 L0 -70 M-8 -65 L2 -64',cream,3.8);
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
    const [top,side,lip,dark]=skin[n];
    const [silver,cream]=p.strip;
    const [lit,mid,shade,base]=p.cloth;
    if(!front){
      paint('M-36 4 L9 3 L-20 45 Q-28 55 -44 51 Q-62 45 -53 25Z',lip,5.6);
      paint('M-48 24 L-24 8 L-22 28 L-42 38 L-52 36Z',side);
      paint('M14 -26 Q-18 -36 -44 -2 Q-50 13 -15 30 L19 12Z',shade,5.5);
      paint('M8 -24 Q-19 -28 -39 -1 L-31 6 Q-23 -13 8 -24Z',warm);
      paint('M-45 1 Q-26 -1 -9 24 L-20 32 L-50 12Z',base,4.4);
      return;
    }
    // Back of the upper arm stays overlapped by the hinged forearm.
    paint('M-1 16 L28 3 Q54 8 53 41 Q52 62 32 59 Q21 59 12 38Z',side,5.3);
    paint('M5 24 L30 13 L47 27 L31 26 L23 47 L26 52 L18 44Z',lip);
    paint('M14 31 L31 18 L46 24 L31 26 L21 36Z',dark);
    paint('M45 24 L51 38 L45 44 L39 28Z',top);
    // Raglan cap in three planes with the turn of a ripped seam.
    paint('M-21 -13 Q-10 -34 22 -19 Q39 -12 45 4 L26 7 L4 29 L-9 24 Q-28 13 -21 -13Z',mid,5.7);
    paint('M-18 -10 Q-6 -33 25 -14 L37 -2 Q13 -13 -14 5Z',lit);
    paint('M-20 0 Q-18 25 4 25 L18 14 L14 4 L6 11 L-4 3 L-9 10Z',shade);
    paint('M-20 -9 Q-5 -37 29 -12 Q-3 -23 -20 1Z',warm);
    paint('M-18 -12 Q-5 -27 13 -21 Q-5 -20 -18 -6Z',light);
    paint('M-1 24 Q12 -2 43 2 L50 11 Q21 11 8 35Z',shade,4.4);
    paint('M11 19 Q24 4 40 6 L43 10 L26 12Z',lit);
    if(n===1||n===4){
      paint('M-13 0 L3 -6 L12 -1 L9 12 L-3 17 L-11 11Z',cream,3.8);
      paint(n===1?'M-8 3 L4 0 L0 5 L6 4 L-4 12 L-1 6Z':'M-6 2 L2 0 L2 9 L-6 11Z',base);
    }else if(n===2){
      line('M-9 2 L6 -2 M-3 -6 L0 8',silver,5);
    }else if(n===3){
      line('M-12 0 L-3 4 L8 -3 M-10 8 L-2 12 L8 5',p.vest[1],3.7);
    }
  }

  function forearm(c,n,p,front){
    const {paint,line}=pens(c);
    const [top,side,lip,dark]=p.face||skin[n];
    const [silver,,dirt]=p.strip;
    const [lit,mid,shade,base]=p.cloth;
    if(!front){
      // A claw with the palm turned inward. Separate negative spaces
      // between the three hooked fingertips keep the small pose legible.
      paint('M7 -13 Q19 -4 9 10 Q-1 19 -43 23 L-56 4 L-36 -10 Q-16 -19 7 -13Z',side,5.7);
      paint('M9 -5 Q-11 6 -33 4 L-48 11 L-39 20 Q4 17 9 8Z',lip);
      paint('M-36 -7 L-11 -12 L0 -10 L-29 -2Z',top);
      paint('M-46 -4 Q-32 -7 -28 6 L-36 17 L-26 29 Q-24 40 -35 40 L-31 46 Q-32 56 -43 52 L-51 49 Q-53 57 -64 52 L-68 48 Q-78 54 -84 42 Q-92 10 -46 -4Z',side,5.8);
      paint('M-74 29 Q-64 4 -46 8 L-45 14 L-34 11 L-38 17 L-30 30 L-36 37 L-50 24 L-44 37 L-35 45 L-43 50 L-56 41 L-54 50 L-62 49 L-73 39 L-75 45 L-81 41 L-82 24Z',lip);
      paint('M-80 17 Q-65 0 -43 0 Q-64 9 -68 22 L-75 32 L-77 43 L-83 37Z',warm);
      paint('M-81 21 Q-77 7 -53 2 L-66 10 L-73 22 L-82 31Z',light);
      paint('M-67 50 Q-77 21 -54 14 Q-71 30 -62 52Z M-53 51 Q-65 18 -44 16 Q-58 24 -48 40 L-42 48Z M-31 40 Q-47 34 -47 23 L-41 19 Q-36 31 -31 40Z',ink);
      line('M-45 3 Q-31 5 -33 14 L-39 25',ink,5.2);
      line('M-42 5 Q-34 5 -36 14',top,4.8);
      return;
    }
    paint('M-16 -2 Q-10 -21 9 -13 Q24 -7 19 14 L11 35 L16 43 L-11 55 L-19 35 Q-26 17 -16 -2Z',side,5.7);
    paint('M-15 1 L-9 -4 L-10 8 L-6 18 L-5 29 L-9 44 L-16 34 Q-22 16 -15 1Z',lip);
    paint('M1 -10 Q17 -14 16 6 Q12 20 1 32 L6 15 L1 19 L5 3Z',top);
    paint('M9 -10 Q20 -7 16 4 L12 13 L11 0Z',warm);
    if(n===2){
      paint('M-21 7 L19 2 L16 22 L6 32 L-16 39Z',silver,4.6);
      paint('M-19 11 L-3 11 L-8 33 L-16 36Z',dirt);
      line('M-17 21 L13 8 M-13 31 L13 18',shade,2.7);
    }else if(n===1||n===4){
      paint('M-19 27 L13 21 L17 36 L-13 45Z',n===1?'#8c3c47':shade,4.6);
      line('M-5 27 L10 24',n===1?warm:silver,4.5);
    }
    // Thumb lies across the metacarpals. Each knuckle tapers into a
    // separate chipped nail to preserve a grasp even in silhouette.
    const glove=n===4;
    const a=glove?base:dark,b=glove?shade:lip,d=glove?mid:side,f=glove?lit:top;
    paint('M-17 40 Q-4 31 12 32 Q29 31 35 48 Q40 57 32 69 Q27 79 19 77 Q14 88 5 81 Q-5 89 -13 79 Q-22 84 -25 70 Q-28 55 -17 40Z',d,5.9);
    paint('M-18 51 L-3 45 L-8 57 L7 51 L4 58 L18 52 L18 57 L32 53 L34 64 L24 74 L17 75 L10 80 L4 78 L-9 78 L-21 68Z',b);
    paint('M-21 68 L-6 68 L-3 73 L9 72 L14 76 L24 65 L34 60 L29 69 L24 75 L18 75 L11 81 L6 79 L-11 78Z',a);
    paint('M-14 40 Q9 26 25 42 Q9 37 2 44 L3 40 L-11 46Z',f);
    paint('M10 34 Q32 35 35 55 L29 50 L24 48 L21 42Z',warm);
    paint('M-14 82 Q-21 66 -8 57 Q-15 71 -8 78Z M8 58 Q1 69 10 81 L3 82 Q-3 69 8 58Z M24 53 Q18 64 22 78 L16 77 Q11 62 24 53Z',ink);
  }
  function thigh(c,n,p,front){
    const {paint}=pens(c),[lit,mid,shadow,dark]=p.cloth;
    paint('M-29 1 Q-30 -17 -16 -18 L16 -17 Q32 -12 30 10 L25 23 L31 33 L25 35 L27 51 Q20 70 0 66 Q-35 65 -29 34 L-32 31Z',mid,5.7);
    paint('M-26 8 Q-32 -19 -9 -14 L17 -12 L27 0 L23 22 L27 31 L20 34 L23 47 L13 48 L-5 41 L-9 31 L-1 35 L-7 17Z',shadow);
    paint('M-25 6 Q-25 -14 -12 -15 L11 -13 L27 2 L21 18 L14 11 L9 23 L-5 7 L-14 3Z',dark);
    paint('M-25 6 L-8 15 L-15 17 L-5 33 L-23 23 L-26 37 L-29 30Z',lit);
    paint('M-25 30 L-23 11 L-15 16 L-22 44 L-17 55 L-26 48Z',front?warm:lit);
    paint('M-25 37 L-12 44 L-7 41 L1 47 L16 46 L22 40 L22 59 L2 64 L-11 60Z',shadow);
    if(front&&(n===3||n===4)){
      paint('M-4 14 L24 11 L25 32 L16 41 L-4 37Z',shadow,4.3);
      paint('M-5 14 L24 10 L23 20 L8 26 L-6 21Z',mid,3.8);
    }
  }

  function shin(c,n,p,front){
    const {paint}=pens(c),[lit,mid,shadow,dark]=p.cloth;
    paint('M-24 -2 Q-19 -19 6 -14 L22 -2 L25 12 L21 22 L28 40 L23 58 L-20 62 L-29 43 L-26 25Z',shadow,5.6);
    paint('M-14 0 L20 -1 L22 11 L17 20 L25 37 L19 41 L10 23 L-12 32 L-2 19 L-20 19Z',dark);
    paint('M-23 7 L-12 24 L-12 29 L9 27 L-11 38 L-25 35 L-22 23Z',mid);
    paint('M-21 7 L-18 17 L-17 31 L-23 34Z',front?warm:lit);
    const rim=front&&(n===3||n===1)?'#83738a':mid;
    paint('M-30 30 Q-12 37 20 29 Q31 27 31 38 L29 49 Q15 59 -25 52 Q-36 51 -30 30Z',rim,5.7);
    paint('M-26 34 L-15 36 L-18 51 L-26 48 L-28 44Z',front?warm:lit);
    paint('M-24 34 Q-10 39 15 33 L5 40 L-19 41Z',lit);
    paint('M7 39 L26 32 L26 46 L16 52 L0 52 L6 49 L2 46 L13 46Z',dark);
  }

  function trouser(c,n,cloth,front,low){
    const {p,l,g}=global.FieldArt.pen(c),edge='#06050d';
    const blue=n===1,high=blue?'#335290':n?'#4b4357':'#292949';
    const plane=blue?'#233c72':n?'#37283f':'#16172f',shade=blue?'#14214a':'#10122d';
    const flash=n<2?'#ffad40':cloth[0];
    if(!low){
      if(front){
        p('M-16 -23Q11 -27 21 5L13 12L-25 22Q-19 35 -33 40L-63 33C-69 16 -57 -2 -40 -10Z',g(-53,-3,-5,18,high,plane,shade),3.7,edge);
        p('M-48 -1L-14 -12L-7 0L-12 4L-1 8Q-21 7 -39 18L-47 8L-35 33L-58 30Q-60 11 -48 -1Z',g(-54,2,-30,29,high,plane));
        p('M-28 15L-36 17Q-24 19 -21 27L-23 16L1 8Z',shade);
        if(n<2){
          p('M-47 4Q-43 16 -29 18Q-22 21 -24 30L-30 27L-30 23Q-42 21 -47 4Z',shade);
          p('M-41 8Q-29 -2 -5 -1L-14 3L-2 8L-26 11Z',blue?'#1a3166':'#191a36');
          l('M-21 -6Q-17 -1 -13 1L4 7',shade,1.8);
        }
        p('M-62 31Q-66 7 -43 -6L-29 -11L-38 -5L-48 6Q-59 17 -58 32Z',flash);
        l('M-46 5L-41 17L-37 20M-35 26L-31 29','#100c20',2.45);
        l('M-61 24Q-61 10 -49 2','#ffda7e',1.8);
      }else{
        p('M-29 -8L-8 -26L25 -23Q34 0 42 17L45 22Q42 36 29 43Q13 51 3 40L-10 24L-31 13Z',g(-2,-4,-1,50,shade,plane,shade),3.45,edge);
        p('M-7 8Q14 20 32 11L40 28Q29 42 9 38L-2 28Z',plane);
        p('M3 26L15 30L22 29L33 38L16 39L7 36Z',high);
        if(n<2){
          p('M-1 16Q17 24 37 15L34 23L39 26L26 25L29 30Q17 34 8 26Z',shade);
          p('M9 33Q17 38 26 33L32 36L24 42L15 40Z',plane);
        }
        p('M-6 25L2 34L13 40L6 40L1 36Z','#8a4051');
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
  function rim(c,blue,front){
    const {p,l,g}=global.FieldArt.pen(c),edge='#06050d';
    const high=blue?'#335290':'#342d4c';
    c.save();
    if(front){
      c.translate(14,-38);
      p('M-32 21Q-31 12 -22 14L11 21Q20 23 10 43L3 44L-16 40L-16 34L-30 33Q-33 31 -32 21Z',g(-32,15,12,35,'#ffb42c',blue?'#a67449':'#7a5471','#3d2c49','#281c30'),3.7,edge);
      p('M-30 22Q-27 13 10 26L-10 23L-24 21L-30 30Z',blue?'#ffe287':'#f3a965');
      p('M-26 24L-16 26L-8 31L-8 40L-16 39L-16 34L-17 29L-29 27Z','#2e1929');
      p('M-2 32L9 32L7 39L-4 37Z','#221528');
    }else{
      c.translate(-36,-9);
      p('M-1 9C10 10 21 -10 26 -18Q36 -18 45 -10Q48 1 38 14Q27 29 10 29Q0 24 -1 9Z',g(1,2,23,23,high,blue?'#2d4277':'#362e49','#1e162e'),3.65,edge);
      p('M4 13Q18 7 27 -14L30 -12Q24 7 12 17Z',blue?'#535780':'#514865');
      p('M15 22Q35 18 42 -6Q39 14 25 21L30 21L17 26Z','#191931');
      p('M12 16Q32 10 38 -10L42 -7Q34 16 15 21Z',blue?'#263358':'#33213c');
      l('M3 16Q7 24 11 25','#ad6653',1.87);
    }
    c.restore();
  }
  function outerSole(c,n,palette){
    const {p,l,g}=global.FieldArt.pen(c),edge='#07040b';
    const warm=palette.boot[0],mid=n===1?'#432339':n===0?'#572837':palette.boot[2];
    p('M-24 -5Q-11 -32 21 -11L20 12Q30 25 20 37L-58 26Q-62 7 -44 2Q-35 2 -29 4Z',g(-34,2,11,28,'#ad5339',mid,'#291729','#130a1b'),3.7,edge);
    p('M-11 -7L15 -3L13 6L21 31L-8 31L-20 21L-31 12L-6 14Z',mid);
    p('M3 10Q-2 27 -32 19L-9 30L20 30L20 22L12 12L8 19Z','#281023');
    p('M-58 15Q-53 -2 -35 2Q-15 5 -18 26L-34 24Z',g(-34,2,-38,24,'#b65542',mid,'#1c1020'),2.55,edge);
    p('M-56 14Q-50 -5 -31 5L-26 9Q-44 2 -52 15Z','#ffb438');
    p('M-50 13Q-40 6 -26 11L-33 12L-40 11Z','#a64935');
    l('M-53 11Q-50 5 -45 5','#ffdf84',1.8);
    p('M-29 4L-24 -11L-6 -12L-1 6L-16 11Z','#371621',2.45,edge);
    c.save();c.translate(3.75,2.1);
    l('M-24 -5L-9 -1M-26 -1L-12 3M-29 4L-18 8',edge,4.35);
    l('M-22 -5L-16 -3M-24 -1L-18 1M-28 4L-22 6',warm,2.1);
    p('M-26 0L-23 -2L-20 1Z M-29 4L-26 2L-23 5Z','#ffb745');c.restore();
    p('M16 13Q27 19 22 32L2 32Q3 17 16 13Z','#37192e',2.45,edge);
    p('M-59 13Q-26 26 0 26L25 30L23 42L-7 41L-8 36Q-17 35 -19 40L-29 38L-30 34L-34 33L-36 37L-43 34L-44 31L-47 30L-49 32L-62 26Z',g(-45,11,-54,37,'#512940','#251629','#110b1b'),3.7,edge);
    p('M-58 26L-57 16L-36 22L-54 20L-55 27Z','#ff9632');
    l('M7 38L7 41M16 41L16 38M-5 29L0 30',edge,2.45);
  }
  function innerSole(c,n,palette){
    const {p,l,g}=global.FieldArt.pen(c),edge='#07040b';
    const mid=n===0?'#5c2935':n===1?'#392236':palette.boot[2];
    p('M-19 5L-1 -21Q21 -14 32 6Q22 27 13 40Q-3 52 -36 44Q-40 28 -19 22Z',g(-10,-8,10,42,mid,'#281629','#170f1e'),3.7,edge);
    p('M-1 -1L15 -5L27 2L14 17L10 30L1 36L2 22L-9 17Z',g(-3,-3,23,22,mid,'#41233a','#271328'));
    p('M-20 29L-15 3L1 -1L5 7L-4 23L-8 34Z','#2e1829',2.6,edge);
    p('M-36 40Q-34 26 -19 24Q-4 22 3 32Q-9 47 -35 43Z',g(-25,22,-17,45,'#933835',mid,'#180b1d'),3.25,edge);
    p('M-33 40Q-34 23 -12 25L-6 28Q-27 25 -30 41Z','#ffa136');
    p('M-29 43Q-8 42 1 33Q-4 45 -28 46Z','#210f20');
    l('M-15 14L-4 13M-18 20L-8 20L-4 21',edge,5.25);
    l('M-15 14L-5 13M-17 20L-9 20L-6 21','#af5c3c',2.35);
    p('M-16 15L-14 12L-9 13Z M-18 21L-16 18L-11 20Z','#ffc346');
    p('M-12 25Q-6 14 12 10L7 16L-6 24Z','#2e1124');
    p('M-36 41Q-2 46 12 26L20 13L30 3L40 16L33 24L30 23L26 29L23 26L19 28L15 39Q-2 58 -35 52Z',g(-10,25,4,55,'#612f3f','#35233a','#180d20'),3.75,edge);
    l('M-31 50L-32 46L-25 47','#db6b35',2.55);
    l('M-13 52L-13 49M-4 51L-4 48M8 45L6 42M19 28L24 20',edge,2.45);
  }
  function pants(c,n,palette,id){
    const front=id.endsWith('1'),low=id.startsWith('shin');
    c.save();c.scale(1.34,1.34);
    if(id==='shoe1'){c.rotate(-.125);outerSole(c,n,palette);rim(c,n===1,true);}
    else if(id==='shoe0'){c.rotate(.378);innerSole(c,n,palette);rim(c,n===1,false);
      const {l}=global.FieldArt.pen(c);
      l('M-17 16L-9 15M-19 21L-9 21','#190c18',4.3);
      l('M-17 16L-11 15M-18 21L-11 21','#e48238',2.08);}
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
