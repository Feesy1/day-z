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
    p('M-40 -46L-29 -58L-14 -34L23 -22L33 -14Q1 -10 -3 -12Q-29 -17 -34 -8Z','#160b17');
    p('M-35 -19L-29 -14L-28 -7L-36 -9Z','#833425');
    p('M14 -74L26 -73L33 -64L35 -51L24 -39L18 -52Z','#5d1426',3);
    p('M-14 -89Q-1 -91 18 -77L23 -61Q3 -62 -22 -83Z','#b64b2c',2.4);
    l('M-18 -81Q2 -55 20 -59L22 -72','#130a13',6);
    l('M-15 -76Q4 -55 16 -59','#674948',2.6);
    p('M30 -63L38 -63L42 -59L42 -46L30 -46Z','#4d2e37',2.45);
    p('M5 -58L17 -56L23 -57L27 -40L12 -37Z','#34242e');
    l('M31 -56L36 -57M40 -56L42 -56','#ea885e',2.4);
    p('M-40 -51L-28 -64L-18 -49L-28 -9L-34 -11L-42 -36Z','#211523');
    p('M-43 -51Q-39 -39 -33 -28L-30 -14L-33 -14Q-39 -31 -43 -34Z','#ff9d2d');
    l('M-39 -34L-35 -28L-31 -18',gold,1.5);
  }
  function belt({p,l,g}){
    p('M-34 -13C-10 -10 18 -8 35 -14Q42 -13 40 4L33 8Q-4 9 -34 4Z','#481423',3.3);
    p('M21 -11H33Q37 -9 36 7L30 7L28 -4H17Z','#1d0919');
    p('M-26 -7L7 -7V4L-29 1Z','#461122');
    l('M-2 -9L-5 5',ink,3.8);
    p('M8 -8L25 -8L25 6L7 6Z',g(9,-9,19,7,'#ebc4a4','#ac9081','#796461'),2.7);
    p('M12 -5L22 -5L22 2L11 2Z','#523339',1.8);
    p('M33 -5Q45 -1 42 10Q33 14 33 8Z','#37111b',2.55);
    p('M-42 -15Q-40 -18 -33 -17L-8 -13Q-1 -11 -4 0L-7 14Q-9 19 -15 18L-46 13Q-50 13 -48 7Z',g(-40,-20,-16,11,'#cc301c','#8c2720','#661922','#471024'),3.15);
    p('M-39 -13L-23 -12L-26 -2L-41 -4Z','#c82718');
    p('M-27 4L-17 4L-18 15L-29 12Z','#932320');
    p('M-14 3L-9 0L-11 13L-15 16Z','#491021');
    l('M-42 -3L-19 1L-14 0L-9 -4M-23 -10L-27 13',ink,2.75);
    p('M-43 -5L-40 -15L-26 -12L-36 -12L-39 -5ZM-45 -2L-41 -1L-44 10L-47 9Z',gold);
    l('M-42 -6L-40 -12L-34 -12M-44 1L-46 8','#ffdb5b',2.55);
    l('M-29 -10L-26 -9L-27 -5','#d15826',1.8);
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
      p('M-30 -10Q-21 -23 -5 -20L19 -15Q25 2 15 23L-6 55Q-14 66 -32 63L-49 47L-43 35L-40 22Z',g(-32,14,12,27,'#674051','#46314e','#342743','#19132c'),3.45);
      p('M-32 4L-6 -4L13 2L8 16L4 13L-7 32L-14 32L-21 42L-36 32Z','#392a48');
      p('M14 -5L18 -4L13 17L9 16L2 36L-5 46L-2 28L-7 32Z','#251b37');
      p('M-34 10L-6 16L-9 22L-35 18Z','#160f23',1.9);
      p('M-32 11L-6 16L-9 20L-35 17Z',g(-30,11,-8,18,'#845054','#452d47'));
      p('M-41 37Q-40 18 -33 3L-29 2L-30 10L-26 14L-33 13L-37 33Z',piping[shadow]);
      l('M-33 18L-36 28','#b97d4a',2.45);
      p('M-44 37L-39 31L-26 33L-35 36L-37 40Z','#80494a');
      p('M-44 39L-41 32L-39 27L-37 32L-29 35L-38 34Z',shadow?piping[shadow]:'#f2932e');
      l('M-34 29L-22 32','#1c1025',2.7);
    }else{
      p('M-19 -5L-9 -18L14 -19Q23 -18 31 -6L52 20L54 43L46 58Q20 61 19 50L-4 34L-20 27Z',g(26,-2,8,47,'#38294a','#271e3e','#1b152d'),3.4);
      p('M8 -2L19 -5L23 6L36 18L31 16L35 26L26 27Q17 18 2 17Z','#332443');
      p('M15 5Q15 16 1 24L9 23L17 16Z','#110c20');
      p('M16 20L25 14L39 22L34 36L21 36L12 28Z','#2e2342');
      p('M-2 29Q15 42 27 42L15 34L18 34L9 26L20 26L15 21Z','#171027');
      p('M16 43Q28 44 38 38L29 46L28 50L41 49Q30 56 24 52L22 49Z','#0d0a1a');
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
      p('M-33 -5L-19 -11L16 4Q16 24 9 25Q-10 26 -33 8Z',g(-11,1,-17,18,'#53364f','#281c38','#15122a'),3.6);
      p('M-30 0Q-22 11 -8 16L-19 13L-32 8Z','#59384d');
      p('M-31 -5L-22 -8L-25 0Q-28 4 -29 10L-32 10Q-33 5 -31 -5Z',piping[shadow]);
      p('M-33 8Q-29 12 -23 14L-29 15Q-34 21 -34 26L-38 28Z','#451126');
      p('M-34 9L-30 11L-32 25L-38 31L-36 24Z',sheen[shadow]);
      p('M-23 13Q-7 25 11 22Q-3 27 -23 16Z','#170e26');
    }else{
      p('M-23 8L12 6L8 33L8 53L3 67L-27 67L-29 55L-26 43Z',g(-26,26,2,34,'#81132a','#570324','#31031d'),3.45);
      p('M-23 27L-8 27L-15 37L-11 48L-19 59L-26 58Z','#5a1027');
      p('M-26 19L-23 24L-24 45L-26 49L-25 53L-29 51L-27 42Z','#f68b2a');
      l('M-3 28L7 28M-4 33L5 32M-5 39L4 37M-4 46L5 43',ink,2.5);
      p('M-27 11L11 12Q17 14 16 26Q11 36 -21 33Q-36 33 -28 15Z',g(-7,12,-7,34,'#422a42','#1e152e','#2c223c'),3.6);
      p('M-27 15L-22 18L-25 21L-24 29L-27 25Z','#f69038');
    }
  }
  function knee({p,l,g},near){
    if(near){
      p('M-33 5Q-30 -7 -23 -10L-13 -15L-10 -18L13 -12L8 16Q-15 16 -30 5Z',g(-21,-14,-10,9,'#744a4f','#423149','#29203c','#170f26'),2.3);
      p('M-33 4Q-31 -8 -23 -10Q-15 -13 -13 -17L-9 -15L-12 -11L-24 -6L-21 0L-26 -4L-29 5Z',gold);
      l('M-30 -1Q-27 -9 -20 -10',sun,2.25);
    }
    const edge=near?'M-8 -5Q-4 -18 9 -18C29 -18 29 2 16 14Q6 21 -4 13Q-12 9 -8 -5Z':'M-5 -7Q1 -22 13 -17C26 -6 23 16 10 17Q-7 17 -5 -7Z';
    p(edge,g(5,-16,11,15,'#714353','#4c3149','#30213c','#160f25'),3.45);
    p(near?'M-2 -10Q3 -18 13 -16L19 -9Q15 0 3 -2Z':'M-2 -9Q4 -19 12 -14L16 -7Q8 3 2 -1Z',near?'#603e51':'#58354a');
    p(near?'M0 5Q15 6 21 -3Q20 4 14 9L5 10Z':'M-2 3Q9 11 15 1L12 9L5 12Z','#281832');
    if(near){
      p('M1 -8Q7 -14 14 -11L14 -7Q8 -3 0 -5Z','#714853');
      l('M-6 0Q-4 -14 9 -15','#d97f42',2.12);
    }else{
      p('M5 13Q-6 6 2 -10Q-3 5 9 12L13 12Q8 15 5 13Z','#794356');
      l('M10 -15Q17 -12 18 -5','#b67978',1.75);
    }
    if(near)l('M-2 -10Q4 -16 10 -15','#da995a',1.55);
  }
  function shoe({p,l,g},near){
    if(near){
      p('M-15 -17Q-13 -21 -7 -28Q3 -34 11 -29L26 -24L22 -13Q44 -9 46 8L41 17L14 21L-19 8Z',g(-11,-18,31,9,'#98112a','#89132a','#631029','#390b21'));
      l('M-14 -20Q-19 -9 -19 6M22 -23L22 -13Q44 -9 46 8',ink,3.2);
      p('M-14 -17L-6 -24L-1 -22L-1 -13L10 7L-3 4L-14 -4Z',g(-13,-22,5,4,'#cc211c','#981226','#6e102a'));
      p('M-11 -15L-3 -8L1 3L-4 1Z','#60122b');
      p('M2 -15L8 -10L16 7L6 4Z','#6a0a23');
      p('M4 5Q9 -12 29 -10Q45 -10 46 5L43 12L13 12Z',g(26,-10,28,11,'#c61a24','#740b26','#370d26'),3);
      p('M7 1Q13 -10 31 -8L37 -5Q15 -5 9 2Z','#c52224');
      p('M9 1Q18 -6 33 -5L24 -3L13 1Z','#df3127');
      p('M17 6L23 3L42 -1L44 5L35 7Z','#610d29');
      l('M-8 -15L-4 -9L-2 -3','#490d21',1.8);
      p('M6 -29Q11 -34 23 -26L24 -12L11 -8Q6 -18 6 -29Z','#200c1a',2.2);
      l('M10 -27L20 -25M10 -22L20 -21M10 -18Q16 -20 20 -18M11 -14Q18 -16 21 -14','#be2b28',1.9);
      l('M9 -25L23 -22M6 -20Q12 -20 23 -19M7 -16Q13 -16 21 -16M10 -12Q16 -13 21 -13',ink,2.15);
      p('M6 -28L8 -29L6 -11L2 -15Z','#6c0a23');
      l('M12 -27L22 -25M10 -22L20 -21M12 -18L19 -18M13 -14L19 -15','#ca3530',1.82);
      p('M-16 -17L-10 -27L-7 -28L-13 -14L-14 -6L-16 -9L-17 -10Z',gold);
      l('M-15 -9Q-14 -17 -7 -27','#ffae28',1.75);
      p('M-15 -8Q-4 1 7 6Q22 12 46 6L49 10L49 20Q25 26 -1 19L-2 14L-8 11L-10 16L-20 11L-20 5Z',g(1,5,0,20,'#4e283f','#322039','#1d142b'),3.3);
      l('M-16 -3L-18 6','#ffab33',2.4);
      l('M8 19L9 16M19 21L19 17M29 22L29 18M38 21L38 17',ink,2.5);
    }else{
      p('M-16 -20L3 -26L19 -20L27 -9Q44 -10 51 3L49 11L-20 12Q-23 1 -16 -12Z',g(-14,-13,36,7,'#74112c','#620821','#470721'),3.35);
      p('M21 13Q22 -6 37 -5Q50 -6 53 7L52 12Z',g(34,-9,36,10,'#b81828','#79122d','#5f0f27'),2.7);
      l('M28 -1Q36 -6 45 -2','#f98029',1.8);
      p('M-16 -16L-6 -7L1 -4L6 5L-6 2Z','#4a0c23');
      l('M-9 -16Q-2 -12 1 -7','#982138',2);
      p('M25 5Q35 -1 48 0L42 2L36 3Z','#931128');
      p('M6 -24L18 -26Q20 -13 29 -8L20 -3L8 -10Z','#1b0718');
      l('M9 -22L16 -23M10 -16L18 -19M13 -11L20 -15M18 -6L25 -10','#cd2c2d',1.9);
      l('M6 -19L17 -21M9 -13L20 -17M11 -8L24 -14M15 -5L27 -10',ink,2.45);
      l('M-17 -27L-16 -10Q-21 -5 -20 3','#f79328',2.4);
      l('M-11 -7Q-5 -5 1 4','#400723',1.68);
      l('M12 -21L16 -22M13 -16L17 -18M16 -11L20 -14M20 -7L24 -9','#cd5031',1.46);
      p('M-20 5L0 6Q28 15 54 7L57 11L56 19L47 20L14 23L0 19L-1 15L-6 14L-7 20L-21 18Z',g(0,6,0,21,'#47213b','#2d1b32','#1c1224'),3.4);
      l('M-19 8L-19 14','#e88b36',2.35);
      l('M26 21L26 18M42 20L42 17',ink,2.5);
    }
  }
  function sleeve({p,l,g},near){
    const seam=g(-26,-13,1,16,near?'#581221':'#2e1120','#170b17',ink);
    p('M-16 24C-28 12 -35 -6 -23 -19Q-10 -35 5 -25Q17 -22 27 -6L28 5Q8 4 -5 30L-11 30Z',g(-21,-18,8,15,near?'#75423c':'#452439','#39252e','#21151f','#0d0a11'),3.7,seam);
    p('M-24 -1Q-16 -29 3 -22Q12 -18 23 -6Q-3 -1 -15 21Z',g(-8,-19,4,8,'#513138','#35232e','#211321'));
    p('M-14 23C-16 10 5 -15 22 -8L27 1L24 3Q7 -2 -5 27L-8 29Z',g(-9,12,23,-4,'#46303d','#48303d','#604b4d'),2.65);
    p('M-10 27C-4 9 10 -3 24 2C7 3 2 14 -6 28Z','#1b0f18');
    if(near){
      p('M-23 13C-42 -14 -8 -44 11 -22Q-7 -32 -19 -13C-26 -5 -25 4 -20 16Z','#983221');
      p('M-23 13C-40 -10 -12 -42 9 -21C-12 -35 -33 -5 -22 14Z',gold);
      p('M-27 4Q-31 -18 -9 -25Q-28 -16 -27 4Z',sun);
      l('M-18 -5L-14 0Q-9 -6 2 -9M-18 -6Q-13 -13 -4 -17M-16 -3Q-10 -10 -1 -13','#ffab21',2.24);
      l('M-18 -6L-14 0M-15 -4L-12 -7','#ffcf59',1.3);
    }
  }
  function muscle({p,l,g},near){
    p('M-7 22Q1 -2 17 1Q25 2 30 16L42 25L33 41Q17 49 9 33Q4 29 -7 22Z',g(4,4,23,37,near?'#ef773b':'#954438',near?'#ffa859':'#b45336','#be4d32','#80252b'),3.5);
    p('M-4 22Q1 8 15 3L29 16L38 19L25 35L13 31Z',near?'#ff9b53':'#ad4536');
    p('M3 16Q12 1 21 5L27 14L21 18L18 26L14 23Z',near?'#ffae63':'#bc593d');
    p('M-5 21L1 17L11 25L23 34L19 39L9 32Z',near?'#d85e39':'#863037');
    p('M-3 20Q1 11 7 9L1 17L12 26L9 32L-5 23Z',near?'#bc4e35':'#6d2b2e');
    p('M3 12Q11 2 17 4L21 7L16 5L11 9Z',near?'#ffc271':'#ce683b');
    p('M8 32L11 23L13 25L11 33Z','#812b29');
  }
  function forearm({p,l,g},near){
    p('M-16 -10Q0 -22 27 -17L41 -14L42 11Q28 14 -1 12Q-13 9 -16 -2Z',g(0,-18,0,13,near?'#ffbd67':'#e17d3d',near?'#ff9953':'#bc5c3a',near?'#f68c4e':'#933231',near?'#af4636':'#69232c'));
    p('M-17 -19L-5 -20Q1 -16 8 -16L18 -15L26 -4L13 -3L-2 -3L-12 -11Z',near?'#ffa45c':'#bb5638');
    p('M-13 -6Q-3 6 11 3L37 1L38 10L17 12L-4 10Q-13 6 -13 -6Z',near?'#b84d38':'#6d202c');
    p('M-5 -15Q12 -25 36 -13L35 -7Q21 -15 -5 -15Z',near?'#ffbf6a':'#ce683b');
    p('M-5 -8Q3 -3 20 -4C14 -2 1 -1 -5 -8Z',near?'#bc4f3c':'#8c3431');
    l('M5 -19Q17 -23 34 -14L36 9Q29 13 0 11Q-6 10 -15 3',ink,3.2);
    p('M-4 -16Q1 -20 7 -20L5 -18L-4 -15Z',near?'#8b3920':'#6d2431');
    if(near){
      p('M-3 -15Q5 -20 17 -18Q9 -19 3 -15L-4 -14Z','#ffd270');
      l('M5 -18Q14 -21 29 -15','#ffdd80',2.25);
      p('M-3 -8Q7 -4 22 -4Q11 -3 3 -4Z','#c26036');
      p('M-12 -5L4 2L20 3Q4 6 -3 3Z','#d67846');
    }
  }
  function mitt({p,l,g},near,open){
    p('M-2 -14L12 -18L31 -13L41 -8L40 10Q40 22 24 22Q14 22 -2 11Z',g(22,-12,13,17,near?'#503541':'#32162a','#29202e','#0f0b18'),3.6);
    p('M-4 -8L11 -14L19 -5L17 8L8 4L11 9Z','#392835');
    p('M2 5L15 10L18 8L24 15L34 16L26 21L15 18L4 13Z','#1d0d21');
    p('M7 6L15 10L22 13L15 12Z','#362435');
    p('M8 -16L15 -19L25 -17L17 -16L8 -13Z',near?gold:'#d96130');
    p('M-6 -14Q6 -16 7 -9Q8 9 2 14L-9 16Q-4 6 -6 -14Z',g(0,-12,0,12,'#ef3921','#af142a','#6b0c22'),2.65);
    p('M-5 -5L3 -3L4 2Q3 10 0 11L-6 14L-5 5Z','#87051d');
    p('M-8 15L-6 6L3 5L4 2Q5 10 0 12Z','#52071e');
    p('M-5 -12L-1 -12L1 -2L-4 -4Z','#c6121d');
    l('M-4 -12L1 -11L3 -9','#ff8a2c',2.4);
    l('M13 -5L14 1','#774640',1.6);
    if(open){
      p('M1 7Q16 17 31 16Q26 26 9 20L0 15Z','#850924',2.6);
      l('M12 18L15 19M23 18L25 17','#d44e2e',2.75);
      p('M13 0Q29 -15 39 -12L39 -7L25 8L16 11Z','#b0472e',2.4);
      l('M24 -5L29 0',shade,1.9);
    }else{
      p('M31 -13Q36 -14 44 -11Q49 -7 45 -2Q40 0 33 -3Z','#c24a22',2.9);
      p('M33 -5L41 -3L42 4L39 13L35 18L27 16L31 8Z','#cc4e23',2.75);
      l('M31 2L41 4M29 9L38 11M22 -8L32 -4L26 16',ink,2.55);
      l('M34 -11L40 -10','#ffae54',2.2);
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
      cap:cut(knee,-39,-26,73,55,n,0),
      boot:cut(shoe,-30,-44,93,76,n,0)
    }));
    arms=[false,true].map(n=>({
      sleeve:cut(sleeve,-39,-39,78,79,n,-.637),
      upper:cut(muscle,-21,-21,77,78,n,-.637),
      fore:cut(forearm,-26,-28,77,53,n,-1.611),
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
    s.cap(c,b[0]+(l.near?3.5:0),b[1]-(l.near?2:0),.22*(top-(l.near?.47:-.787))+.14*(bottom-(l.near?.518:.162)),l.near?.94:.96,l.near?.93:1);
  }
  function arm(c,a){
    const q=arms[+a.near],u=pr(a.shoulder),v=pr(a.elbow),w=pr(a.wrist);
    const t=atan2(u[0]-v[0],v[1]-u[1]);
    q.sleeve(c,u[0],u[1],t);
    bone(c,q.upper,u,v,41);
    bone(c,q.fore,v,w,37);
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
