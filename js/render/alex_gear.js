// Draw each limb as independently posed paper cels. The joint positions
// come from the combat gait, so feet, glove, chamber and muzzle still agree.
(function(global){
  'use strict';
  const face=global.AlexCel;
  const {cel,ink,shade,gold,sun,unit,lineUnit,part}=face;
  const {pr}=global.AlexMotion;
  const {atan2,hypot,min,max}=Math;
  const cool='#554266',plum='#271d38';
  function jacket({p,l,g}){
    p('M-42 -61C-44 -79 -30 -93 -11 -91L17 -82Q36 -72 37 -60Q46 -40 38 3H-32L-39 -25Z',g(-8,-79,21,-4,'#352932','#35252d','#261925','#1b0d1b'),3.6);
    p('M-40 -46L-29 -58L-14 -34L23 -22L33 -14Q7 -7 -10 -11Q-29 -17 -34 -8Z',g(-8,-22,-9,-9,'#0c0913','#1f0f1f','#2f192e'));
    p('M-35 -20L-29 -13L-28 -7L-36 -9Z','#833425');
    p('M11 -74L25 -73Q34 -68 35 -51L26 -38Q25 -59 11 -74Z',g(21,-70,33,-49,'#421426','#731c2d','#42091d'),2.73);
    p('M-14 -89Q-1 -91 18 -77L23 -61Q3 -62 -22 -83Z','#b64b2c',2.4);
    l('M-18 -81Q2 -55 20 -59L22 -72','#130a13',6);
    l('M-15 -76Q4 -55 16 -59','#674948',2.6);
    p('M27 -59L39 -61Q45 -59 46 -54L44 -45L29 -43Z','#4a232c',2.6);
    p('M26 -57Q31 -60 36 -57L36 -43L27 -42Z',g(29,-55,31,-43,'#a13829','#762127','#2f111d'),2.1);
    p('M5 -58L17 -56L23 -57L27 -40L12 -37Z','#34242e');
    l('M29 -55L34 -55M39 -56L44 -56','#e67f59',1.9);
    p('M39 -52Q39 -55 46 -52V-46L40 -47Z','#776054',1.75);
    p('M7 -13L22 -14L20 -10L7 -10Z','#392039');
    p('M-40 -51L-28 -64L-18 -49L-28 -9L-34 -11L-42 -36Z','#211523');
    p('M-42 -46Q-39 -37 -34 -29L-29 -15L-32 -15Q-38 -32 -42 -33Z','#ff9d2d');
    l('M-38 -34Q-33 -28 -31 -16','#ffcb43',1.9);
  }
  function belt({p,l,g}){
    p('M-34 -13Q14 -6 35 -14Q42 -13 40 4L33 8Q1 9 -34 4Z',g(-28,-3,31,-1,'#340b19','#571929','#220714'),3.35);
    p('M20 -11H33Q37 -9 36 7L30 7L28 -4H17Z','#1d0919');
    l('M-4 -9L-6 4',ink,3.54);
    p('M8 -8L25 -8L25 6L7 6Z',g(9,-9,17,7,'#ebc4a4','#ac9081','#796461'),2.7);
    p('M11 -5L22 -5L22 2L11 2Z',g(13,-6,19,3,'#51282b','#704849'),1.47,'#38202a');
    l('M10 3L22 3','#ad8d81',1.35);
    p('M33 -5Q45 -1 42 10Q33 14 33 8Z','#37111b',2.55);
    p('M-41 -15Q-39 -18 -33 -17L-8 -13Q-3 -12 -6 -2L-9 13Q-10 18 -15 17L-46 12Q-50 11 -48 6Z',g(-40,-20,-16,11,'#cc301c','#8c2720','#661922','#471024'),3.15);
    p('M-43 -13Q-40 -17 -34 -16L-8 -12Q-6 -8 -12 0Q-27 1 -44 -4Z',g(-40,-14,-13,-5,'#da3021','#ac2422','#75202c'),1.33,'#561022');
    p('M-27 2L-15 2L-18 15L-31 12Z',g(-23,2,-27,12,'#832026','#a02d24','#812026'));
    p('M-14 3L-9 0L-12 12L-16 15Z','#491021');
    l('M-44 -4Q-31 0 -16 .5Q-11 1 -9 -5M-26 -10L-31 12',ink,2.4);
    p('M-43 -5L-40 -15L-26 -12L-36 -12L-39 -5ZM-45 -2L-41 -1L-44 10L-47 9Z',gold);
    l('M-42 -6L-40 -13L-30 -12M-44 1L-46 8','#ffdb5b',2.25);
    l('M-25 -14L-12 -12','#b35231',1.35);
  }
  function seat({p,l,g}){
    p('M-36 -10L31 -12Q41 8 21 24L-9 31L-30 22Z',g(-8,0,9,23,'#30213c','#312341','#1d162d'));
    p('M10 3L30 0L26 12L19 19L16 20L19 11L13 16Z','#352944');
    l('M24 -2L23 14M3 32Q22 26 29 12','#0e081a',2.25);
    l('M19 11L18 17','#634455',2.05);
  }
  // Sunlight on the seam fades as the left leg crosses behind the right.
  const piping=[gold,'#dc8141','#a65848','#633349'];
  const sheen=['#ffd05a','#ed9c52','#ae6448','#844146'];
  function thigh({p,l,g},near,shadow=0){
    if(near){
      p('M-30 -10Q-21 -23 -5 -20L19 -15Q25 2 15 23L-6 55Q-14 66 -32 63L-49 47Q-43 39 -41 30Q-38 14 -30 -5Z',g(-32,14,12,27,'#674051','#46314e','#342743','#19132c'),3.45);
      p('M-32 4L-6 -4L13 2L8 16L4 13L-7 32L-14 32L-21 42L-36 32Z',g(-21,4,-18,32,'#33243f','#433251','#312542'));
      p('M14 -5L18 -4L13 17L9 16L2 36L-5 46L-2 28L-7 32Z','#251b37');
      p('M-32 11Q-16 13 -6 17Q-6 23 -11 23L-34 19Z','#130c1f',1.95);
      p('M-30 11L-6 16Q-7 21 -10 21L-34 18Z',g(-30,11,-8,18,'#9b6152','#664052','#392844'));
      p('M-40 36Q-38 19 -29 5L-28 11L-25 16L-30 14Q-34 21 -38 33Z',piping[shadow]);
      l('M-31 19L-34 29','#cf8c58',2.12);
      p('M-44 37L-39 31L-26 33L-35 36L-37 40Z','#80494a');
      p('M-43 39L-41 32L-39 28L-37 32L-29 35L-38 34Z',shadow?piping[shadow]:'#f2932e');
      l('M-34 29L-22 32','#1c1025',2.7);
    }else{
      p('M-19 -5L-9 -18L14 -19Q23 -18 31 -6L52 20L54 43L46 58Q22 61 19 46Q10 43 -4 31L-20 27Z',g(26,-2,8,47,'#38294a','#271e3e','#1b152d'),3.4);
      p('M8 -2L19 -5L23 6L36 18L31 16L35 26L26 27Q17 18 2 17Z','#332443');
      p('M15 5Q15 16 1 24L9 23L17 16Z','#110c20');
      p('M16 20L25 14L39 22L34 36L21 36L12 28Z','#2e2342');
      p('M-2 29Q15 42 27 42L15 34L18 34L9 26L20 26L15 21Z','#171027');
      p('M14 41Q25 45 34 39L27 46L26 49L36 47Q28 54 21 51L19 49Z','#0d0a1a');
      l('M1 -1L0 22L4 25M-8 26Q8 23 14 13','#130e21',2.2);
    }
  }
  function shin({p,l,g},near,shadow=0){
    if(near){
      p('M-28 -3L-6 -4L14 0L10 15L-4 31L-8 44L-15 58L-44 66L-51 49L-43 34L-37 26Z',g(-40,25,-9,45,'#e12526','#be0c26','#700b26','#3c1025'),3.5);
      p('M-29 8L-11 20L-16 30L-25 46L-25 58L-36 56L-35 32Z','#9f0926');
      p('M-34 11L-24 23L-33 24L-40 42L-48 54L-45 40L-39 30Z','#db211c');
      p('M-44 32L-38 28L-33 10L-30 12L-33 26L-38 32L-44 46L-48 44Z',shadow?piping[shadow]:'#f6992c');
      l('M-22 20L-6 24M-24 26L-9 30M-25 32L-12 36M-29 38L-14 42',ink,2.55);
      p('M-36 3Q-34 -8 -19 -11L12 4Q14 24 6 26Q-11 27 -36 9Z',g(-11,1,-17,18,'#53364f','#281c38','#15122a'),3.6);
      p('M-32 1Q-22 11 -8 16L-21 13L-34 8Z','#59384d');
      p('M-31 -2L-25 -5L-29 1Q-31 4 -31 9L-34 8Q-34 4 -31 -2Z',piping[shadow]);
      p('M-34 9Q-29 13 -23 15L-29 16Q-32 22 -33 26L-38 28Z','#451126');
      p('M-32 12L-30 13L-35 27L-39 31L-37 24Z',sheen[shadow]);
      p('M-23 14Q-7 25 9 22Q-3 28 -23 16Z','#170e26');
    }else{
      p('M-23 8L12 6L8 33L8 53L3 67L-27 67L-29 55L-26 43Z',g(-26,26,2,34,'#81132a','#570324','#31031d'),3.45);
      p('M-23 27L-8 27L-15 37L-11 48L-19 59L-26 58Z','#5a1027');
      p('M-26 19L-23 24L-24 45L-26 49L-25 53L-29 51L-27 42Z','#f68b2a');
      l('M-3 28L7 28M-4 33L5 32M-5 39L4 37M-4 46L5 43',ink,2.5);
      p('M-27 11L11 12Q17 14 16 26Q11 36 -21 33Q-36 33 -28 15Z',g(-7,12,-7,34,'#422a42','#1e152e','#30213c'),3.6);
      p('M-24 17Q-2 26 15 20Q2 28 -20 25Z','#170f26');
      p('M-27 16L-24 19Q-28 22 -24 29L-27 27Q-30 21 -27 16Z','#f69038');
    }
  }
  function knee({p,l,g},near,shadow=0){
    if(near){
      p('M-36 8Q-33 -9 -24 -11Q-15 -13 -14 -18L12 -12L8 16Q-14 23 -30 3L-33 10Z',g(-21,-14,-10,9,'#744a4f','#423149','#29203c','#170f26'),2.3);
      p('M-37 8Q-33 -8 -24 -10Q-17 -12 -15 -19L-12 -17L-14 -12L-28 -5L-25 3L-31 -2L-34 10Z',piping[shadow]);
      l('M-33 5Q-30 -6 -21 -10',shadow?sheen[shadow]:sun,2.24);
    }
    const edge=near?'M-8 -5Q-3 -18 10 -19C29 -19 29 2 16 12Q6 20 -4 13Q-13 9 -8 -5Z':'M-4 -7Q1 -21 13 -17C25 -7 24 15 11 16Q-7 17 -4 -7Z';
    p(edge,g(5,-16,11,15,'#714353','#4c3149','#30213c','#1d142a'),3.45);
    p(near?'M-2 -10Q3 -18 13 -16L19 -9Q15 1 4 -3L1 -1Z':'M-1 -9Q4 -19 12 -14L17 -6Q9 2 3 -1Z',near?'#603e51':'#58354a');
    p(near?'M0 5Q15 6 21 -3Q20 4 14 9L5 10Z':'M-2 3Q9 11 15 1L12 9L5 12Z','#281832');
    if(near){
      p('M1 -9Q7 -14 14 -11L15 -7L12 -9L10 -5L1 -4Z','#714853');
      l('M-6 2Q-4 -15 10 -16',shadow>1?'#8f5043':'#c66b3b',2.12);
    }else{
      p('M5 13Q-5 6 3 -10Q-2 5 9 12L13 12Q8 15 5 13Z','#553045');
      l('M10 -15Q17 -12 18 -5','#b67978',1.75);
    }
    if(near)l('M-3 -8Q4 -19 14 -15',shadow>1?'#b46c50':'#de9a55',1.64);
  }
  function shoe({p,l,g},near){
    if(near){
      p('M-15 -17Q-13 -22 -7 -28Q3 -36 11 -30L28 -26Q23 -18 25 -11Q44 -9 46 7L41 17L14 21L-19 8Z',g(-11,-18,31,9,'#98112a','#89132a','#631029','#390b21'));
      l('M-8 -29Q-16 -23 -19 -5L-20 6M28 -26Q22 -18 26 -11Q44 -9 46 7',ink,3.2);
      p('M-14 -17L-6 -27Q4 -28 10 -21L11 7L-3 4L-16 -6Z',g(-13,-22,5,4,'#cc211c','#981226','#6e102a'));
      p('M-6 -24Q0 -18 2 -6L-1 -11Z','#71112a');
      p('M-13 -11Q-6 -26 1 -21L5 -12L-7 -16L-13 -6Z','#bb1320');
      p('M2 -15L8 -10L16 7L6 4Z','#6a0a23');
      p('M6 6Q10 -12 29 -10Q46 -9 46 5L43 12L13 12Z',g(26,-10,28,11,'#c61a24','#740b26','#370d26'),3);
      p('M9 0Q15 -10 32 -8L40 -5Q25 -5 17 1Z','#c52224');
      p('M11 -1Q20 -6 35 -5L24 -3L17 1Z','#df3127');
      p('M17 6L23 3L42 -1L44 5L35 7Z','#610d29');
      l('M-5 -23Q-1 -18 2 -9','#4f0e20',1.7);
      p('M14 -33Q23 -30 29 -27Q23 -20 26 -11L14 -9Q8 -16 14 -33Z','#220c19',2.45);
      l('M14 -32L27 -28M12 -27L25 -24M11 -22Q15 -24 25 -21M12 -17Q15 -20 25 -17M14 -12Q17 -16 25 -14',ink,2.77);
      l('M17 -32L25 -30M15 -28L24 -26M14 -23Q18 -24 23 -22M14 -19Q19 -21 23 -20M15 -15Q19 -17 24 -16M17 -12L23 -13','#9f251f',1.53);
      p('M-16 -13Q-12 -26 -3 -29L-9 -21Q-13 -15 -14 -7L-17 -10Z',gold);
      l('M-14 -12Q-12 -21 -5 -29','#ffce45',1.76);
      p('M-16 -10Q-4 -1 7 5Q20 11 46 6L49 9L49 20Q26 26 -1 19L-2 14L-7 10L-10 16L-20 11Q-20 0 -16 -10Z',g(1,5,0,20,'#4e283f','#322039','#1d142b'),3.3);
      l('M-9 -3L-15 -6L-18 4','#ffa731',1.99);
      l('M8 19L9 16M19 21L19 17M29 22L29 18M38 21L38 17',ink,2.5);
    }else{
      p('M-18 -26Q-1 -33 17 -26L30 -6Q45 -9 51 3L49 11L-20 12Q-24 0 -16 -12Z',g(-14,-13,36,7,'#74112c','#620821','#470721'),3.35);
      p('M19 13Q21 -6 37 -5Q51 -6 53 7L52 12Z',g(34,-9,36,10,'#b81828','#79122d','#5f0f27'),2.7);
      l('M29 -2Q37 -5 45 -1','#f58028',1.76);
      p('M-16 -16Q-2 -8 3 6L-5 5Z','#5d0c23');
      l('M-10 -13Q-4 -11 -1 -6','#82172d',1.7);
      p('M25 5Q35 -1 48 0L42 2L36 3Z','#931128');
      p('M7 -24L19 -26Q21 -14 30 -8L20 -3L7 -10Z','#1b0718');
      l('M9 -22L16 -23M10 -16L18 -19M13 -11L20 -15M18 -6L25 -10','#a62528',1.56);
      l('M6 -19L17 -21M9 -13L20 -17M11 -8L24 -14M15 -5L27 -10',ink,2.45);
      l('M-16 -25L-15 -13Q-20 -9 -18 3','#f79328',2.32);
      l('M-11 -7Q-5 -5 1 4','#400723',1.68);
      l('M12 -21L16 -22M13 -16L17 -18M16 -11L20 -14M20 -7L24 -9','#c84d31',1.28);
      p('M-21 5Q-10 5 1 8Q28 16 54 8L57 11L56 19Q37 24 14 23L7 22L5 18L1 16L0 21L-21 18Z',g(0,6,0,21,'#47213b','#2d1b32','#1c1224'),3.4);
      l('M-16 8L-19 8L-19 15','#e88b36',2.35);
      l('M26 21L26 18M42 20L42 17',ink,2.5);
    }
  }
  function sleeve({p,l,g},near){
    const seam=g(-26,-13,1,16,near?'#581221':'#2e1120','#170b17',ink);
    p('M-16 24C-31 10 -36 -6 -24 -20Q-11 -35 5 -25Q17 -22 27 -6L28 5L-4 32Q-12 30 -16 24Z',g(-21,-18,8,15,near?'#814339':'#452439','#39252e','#21151f','#0d0a11'),3.7,seam);
    p('M-23 2C-18 -26 -4 -28 6 -22Q15 -16 21 -7Q-5 -3 -15 20Z',g(-9,-17,2,12,'#60363b','#382731','#1b111f'));
    p('M-14 23C-16 10 5 -13 22 -6Q26 -4 27 3Q9 -1 -5 28L-9 29Z',g(-9,12,23,-4,'#553c41','#43373f','#625259'),2.55);
    p('M-11 25C-7 8 10 -4 24 2C7 3 2 14 -6 28Z','#1b0f18');
    l('M-10 15Q-2 0 15 -5','#75626b',1.4);
    p('M-13 22Q-9 5 1 3Q-11 13 -10 26Z','#6e5052');
    if(near){
      p('M-23 13C-42 -14 -8 -44 11 -22Q-7 -32 -19 -13C-26 -5 -25 4 -20 16Z','#983221');
      p('M-21 15C-42 -10 -12 -42 9 -21C-12 -36 -34 -3 -21 15Z',gold);
      p('M-26 8Q-32 -19 -9 -25Q-28 -16 -26 8Z',sun);
      p('M-23 -10Q-13 -23 -6 -21L-10 -23Q3 -27 13 -15L8 -19L4 -17Q-5 -22 -23 -10Z','#251220');
      p('M-20 -6Q-10 -18 -1 -18L3 -9Q-9 -4 -12 1L-16 0Z','#7c3626',1.8,'#251321');
      l('M-18 -7L-13 0Q-6 -7 1 -10M-18 -7Q-12 -14 -3 -17M-16 -4Q-9 -11 -1 -13','#ffab21',2.24);
      l('M-18 -7L-14 -1M-15 -4L-12 -7','#ffcf59',1.3);
    }
  }
  function muscle({p,l,g},near){
    p('M-6 24C-7 13 8 0 17 2Q25 2 30 16L42 25L33 41Q17 49 9 33Q1 29 -6 24Z',g(4,4,23,37,near?'#ef773b':'#954438',near?'#ffa859':'#b45336','#be4d32','#80252b'),3.4);
    p('M-4 23Q-1 9 15 3L29 16L38 19L25 35L13 31Z',near?'#ff9b53':'#ad4536');
    p('M3 16Q12 1 21 5L27 14L21 18L18 26L14 23Z',near?'#ffad62':'#bc593d');
    p('M-4 22L2 17Q7 24 23 32L19 39L9 32Z',near?'#d85e39':'#863037');
    p('M-4 23Q-3 15 7 9Q3 13 1 18L11 26L9 31Z',near?'#bd4f36':'#6d2b2e');
    p('M3 12Q11 2 17 4L21 7Q15 4 11 8Z',near?'#ffc271':'#ce683b');
    p('M8 31L10 25L11 26L10 32Z','#963229');
  }
  function forearm({p,l,g},near,folded=false){
    const flesh=near?'#ffa55b':'#bb5638';
    const root=folded?'M-12 -7Q-9 -16 3 -18':'M-14 -10Q-6 -17 3 -18';
    const end=folded?'C-12 11 -16 1 -12 -7Z':'Q-11 8 -14 -3Z';
    p(root+'Q14 -20 27 -17L41 -14L42 11Q28 14 -1 12'+end,g(0,-18,0,13,near?'#ffbd67':'#e17d3d',near?'#ff9953':'#bc5c3a',near?'#f68c4e':'#933231',near?'#af4636':'#69232c'));
    if(!folded)p('M-15 -14Q-11 -20 -6 -20L2 -16L18 -15L26 -4L13 -3L-2 -3Z',g(-10,-12,-6,-5,flesh,near?'#ffa361':'#c35f3a'));
    else p('M-10 -7Q-6 -17 9 -15L26 -4L10 -3Q-6 -3 -10 -7Z',flesh);
    p(folded?'M-12 -4Q-7 3 2 2L37 1L38 10Q12 14 -4 10Q-14 7 -12 -4Z':'M-14 -5Q-8 3 2 2L37 1L38 10Q10 14 -4 10Q-11 7 -14 1Z',near?'#b84d38':'#6d202c');
    p('M-6 -15C7 -23 27 -18 36 -13L35 -7Q22 -16 -6 -15Z',near?'#ffbf6a':'#ce683b');
    p('M-3 -9C0 -5 8 -4 19 -3Q-1 -1 -3 -9Z',near?'#bc4f3c':'#8c3431');
    l('M3 -19Q17 -23 34 -14L36 9Q26 12 5 12'+(folded?'C-9 12 -15 7 -13 -5':'Q-8 12 -15 1'),ink,3.18);
    p('M-2 -16Q1 -20 7 -20L5 -18L-2 -15Z',near?'#8b3920':'#6d2431');
    if(near){
      p('M-3 -15Q5 -20 17 -18Q9 -19 3 -15L-4 -14Z','#ffd270');
      l('M4 -18Q14 -21 29 -15','#ffdd80',2.25);
      p('M-3 -8Q7 -4 22 -4Q11 -3 3 -4Z','#c26036');
      p('M-11 -5L4 2L20 3Q4 5 -3 3Z','#c7623b');
      p('M-1 -8Q5 -5 17 -4Q5 -2 -1 -8Z','#aa4232');
      p('M8 -19Q21 -20 31 -14L21 -16L13 -18Z','#ffe697');
    }
  }
  function mitt({p,l,g},near,open){
    p('M-2 -14Q11 -22 32 -14L40 -8L38 12C35 26 19 25 -2 11Z',g(22,-12,13,17,near?'#503541':'#32162a','#29202e','#0f0b18'),3.55);
    p('M-4 -8Q7 -18 19 -11L26 -7L21 7L13 4L14 7Z',g(7,-10,17,8,'#372333','#513741','#2f202e'));
    p('M2 5Q15 15 24 15L34 16L26 21Q12 18 4 13Z','#150c19');
    p('M7 -14Q15 -20 24 -17Q16 -17 7 -12Z',near?gold:'#d96130');
    p('M-6 -14Q6 -16 7 -9Q9 9 2 13L-9 16Q-2 7 -6 -14Z',g(0,-12,0,12,'#ed391f','#a9091e','#730a26'),2.65);
    p('M-5 -5L4 -3L4 2Q3 10 0 11L-6 14L-5 5Z','#8d071a');
    p('M-7 14L-5 3Q2 0 4 2Q5 10 0 12Z','#65091f');
    p('M-4 -12L-1 -12L1 -2L-4 -4Z','#c6121d');
    l('M-4 -12Q2 -12 3 -9','#ff8a2c',2.4);
    p('M13 -3L16 -1L15 5Z','#81524c');
    if(open){
      p('M1 9Q16 19 31 18Q26 27 9 22L0 16Z','#630e23',2.6);
      l('M12 20L15 21M23 20L25 18','#942829',1.8);
      p('M13 0Q29 -15 39 -12L39 -7L25 8L16 11Z','#b0472e',2.4);
      l('M24 -5L29 0',shade,1.9);
    }else{
      // Each curled finger overlaps the next. The index extends through
      // the trigger guard and stays above the other knuckles on recoil.
      const finger=g(35,-14,31,17,'#e6722d','#c84721','#e26027','#9b2b1d');
      p('M26 11L36 13Q36 21 29 20Q24 19 26 11Z',finger,2.7);
      p('M29 4L39 5Q41 15 34 14L27 12Z',finger,2.65);
      p('M32 -5Q45 -4 40 4Q38 8 30 4Z',finger,2.7);
      p('M34 -14Q49 -14 47 -7Q46 -1 40 -3L33 -4Z',finger,2.9);
      l('M25 -8L33 -4Q30 8 25 16',ink,2.6);
      l('M35 -12L41 -11','#ffad54',1.94);
      l('M34 -3L37 -2M32 6L35 7','#ed7937',1.3);
    }
  }
  let suitTop,waist,under,legs,arms,wrap;
  function cut(fn,x,y,w,h,near,rest,open){
    return part(x,y,w,h,q=>fn(q,near,open),rest);
  }
  function prepare(){
    if(wrap)return;
    face.prepare();
    suitTop=part(-50,-101,100,115,jacket,.043);
    waist=part(-57,-23,108,49,belt);
    under=part(-46,-22,91,56,seat);
    legs=[false,true].map(n=>({
      top:n?piping.map((_,j)=>cut(thigh,-56,-27,94,97,true,.47,j)):cut(thigh,-30,-27,94,97,false,-.787),
      low:n?piping.map((_,j)=>cut(shin,-58,-18,86,94,true,.518,j)):cut(shin,-40,-18,86,94,false,.162),
      cap:n?piping.map((_,j)=>cut(knee,-39,-26,73,55,true,0,j)):cut(knee,-39,-26,73,55,false,0),
      boot:cut(shoe,-30,-44,93,76,n,0)
    }));
    arms=[false,true].map(n=>({
      sleeve:cut(sleeve,-39,-39,78,79,n,-.637),
      upper:cut(muscle,-21,-21,77,78,n,-.637),
      fore:cut(forearm,-26,-28,77,53,n,-1.611),
      folded:cut(forearm,-26,-28,77,53,n,-1.611,true),
      fist:cut(mitt,-16,-28,72,60,n,.045),
      palm:cut(mitt,-16,-28,72,60,n,.045,true)
    }));
    wrap=cel(4,-25,45,36,({p,l})=>{
      p('M13 -7Q14 -18 22 -17L34 -14L31 -5L22 1Z','#d1643a',2.25);
      l('M21 -15L19 -5M27 -14L24 -3M33 -13L29 -5',ink,1.8);
    });
  }
  function bone(c,draw,start,end,length){
    const x=end[0]-start[0],y=end[1]-start[1];
    const a=atan2(-x,y);
    draw(c,start[0],start[1],a,1,max(.52,min(1.59,hypot(x,y)/(length*lineUnit))));
    return a;
  }
  // Outer tread including the line weight. The far boot has a flatter
  // heel, and the two toes compress differently at the end of the roll.
  // Compute the correction relative to the gait's common ankle path.
  function outsole(near){
    const edge=near
      ? [[-21,6],[-21,12],[-11,17],[0,20],[9,22.5],[21,24],[31,24],[41,23],[50,21],[50,10],[47,6],[45,0],[39,-8]]
      : [[-22,7],[-22,19],[-6,21],[14,24],[23,24],[35,23],[48,22],[57,20],[58,12],[55,6],[48,-4]];
    const count=240,D=new Float32Array(count*2+1);
    // Radius of the painted sole and the loaded contact patch. Blend
    // adjacent tread blocks to keep the shadow steady on the flat.
    function sample(a,contact){
      const xScale=1-min(1,Math.abs(a)*1.5)*(near?.14:.24);
      const c=Math.cos(a),s=Math.sin(a);
      let h=-Infinity;
      for(let j=0;j<edge.length;j++){
        const pt=edge[j];
        h=max(h,pt[0]*xScale*s+pt[1]*c);
      }
      if(contact){
        let px=0,weight=0;
        for(let j=0;j<edge.length;j++){
          const pt=edge[j],u=pt[0]*xScale,v=pt[1];
          const w=max(0,1-(h-u*s-v*c)*.32);
          px+=(u*c-v*s)*w*w;weight+=w*w;
        }
        contact.tx=lineUnit*px/weight;
        contact.center=lineUnit*((near?13.5:17.5)*xScale*c-16*s);
        contact.width=xScale;
      }
      return lineUnit*h;
    }
    for(const d of [-1,1])for(let i=1;i<=count;i++){
      const n=count+d*i;
      D[n]=D[n-d]+d*sample(d*(i-.5)/120)/120;
    }
    return l=>{
      const a=l.sole.a,shoe={};
      const h=sample(a,shoe);
      const t=max(0,min(2*count-.0001,count+a*120)),i=Math.floor(t);
      const [x]=pr(l.ankle);
      const travel=D[i]+(t-i)*(D[i+1]-D[i]);
      const planted=1-min(1,l.sole.h/90);
      shoe.floor=(l.floor||0)*1.047+.078*(l.ankle[2]-47);
      shoe.x=x+(travel-(l.sole.roll||0))*planted;
      shoe.y=shoe.floor-l.sole.h-h;
      return shoe;
    };
  }
  const soles=[outsole(false),outsole(true)];
  const contact=l=>l.tread??=soles[+l.near](l);
  function leg(c,l){
    const s=legs[+l.near],a=pr(l.hip),b=pr(l.knee),foot=contact(l);
    b[0]+=(l.near?9.7:2.5);
    b[1]+=(l.floor||0)*.39;
    const light=l.near?min(3,max(0,Math.round((b[0]-a[0]+5)*.032))):0;
    const bottom=bone(c,l.near?s.low[light]:s.low,b,[foot.x,foot.y],l.near?65:61);
    s.boot(c,foot.x,foot.y,l.sole.a,foot.width,1);
    const top=bone(c,l.near?s.top[light]:s.top,a,b,l.near?59:55);
    (l.near?s.cap[light]:s.cap)(c,b[0]+(l.near?3.5:0),b[1]-(l.near?2:0),.22*(top-(l.near?.47:-.787))+.14*(bottom-(l.near?.518:.162)),l.near?.94:.96,l.near?.93:1);
  }
  function arm(c,a){
    const q=arms[+a.near],u=pr(a.shoulder),v=pr(a.elbow),w=pr(a.wrist);
    const t=atan2(u[0]-v[0],v[1]-u[1]);
    q.sleeve(c,u[0],u[1],t);
    bone(c,q.upper,u,v,41);
    // The foreshortened forearm shows the round end of the elbow
    // when the gun is pulled back. The two bones still share a pivot.
    const folded=(u[0]-v[0])*(w[0]-v[0])+(u[1]-v[1])*(w[1]-v[1])>-1900;
    bone(c,folded?q.folded:q.fore,v,w,37);
    const brace=a.hand==='support';
    (brace?q.palm:q.fist)(c,w[0],w[1],a.pitch,brace?.8:1,brace?.684:1);
  }
  // A field case grows with salvaged parts. Its lower edge lags by a
  // fraction of a stride. The active plate is carried in the outer pocket.
  const packs=[];
  function pack(style){
    return cel(-82,-87,67,98,({p,l,oval})=>{
      const lining=style>=2?'#e79231':'#a44930';
      if(style>0){
        if(style>1){
          p('M-67 -59L-68 -72L-61 -79L-44 -78L-38 -62Z',style>2?gold:'#9e5455',3);
          l('M-62 -72L-45 -72',sun,2.4);
        }
        p('M-67 -5L-74 -23L-71 -55L-65 -66L-49 -70L-26 -63L-21 -10L-35 -1Z',plum,3.8);
        p('M-69 -52L-65 -61L-49 -64L-49 -17L-62 -10L-69 -24Z',cool);
        p('M-69 -55L-66 -63L-46 -65L-44 -57L-50 -54Z',lining);
        l('M-65 -60L-51 -62',sun,2.8);
        l('M-63 -56V-26M-51 -62L-54 -27',ink,3.6);
        if(style>2){
          p('M-78 -33L-74 -50L-64 -51L-65 -26L-75 -25Z','#d89137',2.4);
          l('M-73 -45L-69 -46',sun,3);
        }
      }
      p('M-63 -29L-56 -34L-36 -30L-30 -19L-36 -1L-56 2L-64 -5Z',style>1?'#7b3440':shade,3);
      p('M-62 -27L-55 -31L-34 -27L-38 -15H-57Z',lining,2.7);
      l('M-58 -27L-45 -25',style>1?sun:gold,2.4);
      oval(-51,-17,3.5,4,ink);oval(-51,-18,2,2,gold);
    });
  }
  const plateSleeves=[];
  function plateSleeve(n){
    return cel(-81,-57,40,58,({p,l})=>{
      if(n>1)p('M-72 -51L-63 -54L-54 -47L-56 -21L-72 -23Z','#1d9479',3);
      p('M-74 -41L-65 -45L-55 -42L-55 -23Q-56 -13 -64 -10L-72 -17Z','#28817c',3.3);
      l('M-71 -38L-64 -41L-59 -39L-59 -28','#beffd2',3.1);
      l('M-69 -34L-65 -23L-60 -25','#70ffab',2.8);
    });
  }
  function loadout(c,m,x,y){
    const e=global.GameEngine,preview=m.actorPose?.previewKit,q=preview||e?.fieldKit;
    if(!q||!q.parts||(!preview&&m.actorPose?.player!==e.player))return;
    const i=q.rank>=8?3:q.rank>=5?2:q.rank>=3?1:0;
    const swing=m.motion*Math.sin(m.drift*2.7);
    const a=m.lean*.86+swing*.062-.055*m.dash;
    const dy=(1.9*swing+1.6*m.shove)*unit;
    (packs[i]??=pack(i))(c,x,y+dy,a);
    if(q.plate)(plateSleeves[q.plate]??=plateSleeve(q.plate))(c,x,y+dy,a);
  }
  function overlap(c,m){
    const far=m.legs[0],near=m.legs[1];
    if(!m.motion||m.motion<.02)return;
    const a=contact(far),b=contact(near);
    const reach=1-Math.abs(a.x-b.x+a.center-b.center)/230;
    if(reach<=0)return;
    // This pass runs only on the transparent character layer. Darken
    // the rear leg through the crossing before painting the near one.
    const flex=Math.min(1,reach*m.motion*1.6);
    c.save();
    c.globalCompositeOperation='source-atop';
    c.globalAlpha=.53*flex;
    c.fillStyle='#160f2e';
    c.beginPath();c.ellipse(b.x+b.center+17,b.y+11,137,161,-.34,0,Math.PI*2);c.fill();
    c.restore();
  }
  function draw(c,m,img,weapon,supply,isolated=false){
    const [far,near]=m.arms;
    const h=pr(m.head),p=pr(m.waist);
    const hipX=p[0],hipY=p[1];
    global.WeaponFX?.trail(c,m);
    face.tails(c,m,h);
    weapon(c,m.second,img,m.skin,true);
    arm(c,far);
    leg(c,m.legs[0]);
    if(isolated)overlap(c,m);
    under(c,hipX,hipY,m.bank);
    leg(c,m.legs[1]);
    loadout(c,m,hipX,hipY);
    suitTop(c,hipX,hipY,m.lean);
    waist(c,hipX+2.55,hipY+4.15,m.bank);
    face.draw(c,m,h);
    weapon(c,m.gun,img,m.skin);
    supply(c,m.supply);
    if(far.wrap){
      const w=pr(far.wrist);
      wrap(c,w[0],w[1],far.pitch);
    }
    arm(c,near);
  }
  global.AlexGear={prepare,draw,contact};
})(window);
