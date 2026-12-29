// Work clothes stay registered to the existing shoulder, hip and ankle
// sockets. A single set of contours serves the small field mesh, the
// close-up and the separated pieces. No per-frame pixel recolouring.
(function(global){
  'use strict';
  const {pens,skin}=global.DockFaces;
  const ink='#170f1d',seam='#432a37',warm='#ffda8b',blood='#832228';
  const unit=.351;
  const elbows=[[-38*unit,35*unit],[34*unit,42*unit]];
  const outfits=[
    // Reflective jacket, canvas weave, worn strip and leather.
    {vest:['#ffce61','#ff8d24','#d44018','#782423','#351a28'],cloth:['#8e7c78','#5b5260','#363040','#211d2b'],strip:['#fff4cd','#dfc8b3','#9d817f'],boot:['#be8761','#89543e','#563438','#281b28']},
    {vest:['#b8edc8','#5ac5c7','#24738f','#24445f','#111a32'],cloth:['#89aac2','#536d85','#354057','#17223b'],strip:['#fffaca','#f2ca65','#ac723b'],boot:['#817563','#5c5050','#362935','#151628']},
    {vest:['#ffb25c','#fb5541','#b62738','#6b1b38','#31152a'],cloth:['#c69676','#976854','#54383f','#321e2d'],strip:['#fff7dd','#dbc5b0','#aa8270'],boot:['#cc9b64','#9c623f','#743b2f','#271924']},
    {vest:['#fff996','#d2d53c','#8f9b26','#555527','#24252a'],cloth:['#8c8981','#5c5b62','#3a3644','#262432'],strip:['#fff7ca','#cacdb9','#819197'],boot:['#d49c57','#ac6f3a','#63362b','#302125']},
    {vest:['#ffeeae','#c9beb0','#78898b','#4a494e','#302333'],cloth:['#a4aeb1','#62647b','#40405b','#272337'],strip:['#8dfceb','#43b3b0','#247578'],boot:['#af916f','#755448','#553337','#231e2f']},
  ];
  function paintCoat(c,n,p){
    const {paint,line,wash,spot}=pens(c);
    const [white,orange,flame,rust,edge]=p.vest;
    const [light,mid,shade,base]=p.cloth;
    const [silver,cream,dirt]=p.strip;
    const [,flesh,deep,cold]=skin[n];
    const plaid=wash(-40,-117,25,-25,light,mid,shade,base);
    // The high collar is behind the cheek. The shoulders and belt share
    // a dark lining so no holes appear on the downswing.
    paint('M-65 -102 L-44 -139 Q-6 -159 26 -139 L58 -110 L51 -78 L59 -36 L47 -5 L8 0 L-29 -10 L-53 -17 L-49 -62Z',plaid,4);
    paint('M-45 -87 L-14 -60 L8 -67 L-3 -55 L18 -61 L26 -28 L4 -13 L-32 -17 L-51 -58Z',base);
    paint('M-54 -69 L-35 -60 L-12 -52 L-14 -48 L0 -49 L-17 -41 L-38 -52Z M-34 -34 L-22 -35 L-7 -26 L-1 -28 L-13 -21 L-31 -26Z',mid);
    paint('M-42 -46 L-21 -39 L-13 -33 L-31 -37Z',light);
    line('M-36 -64 L-21 -56 M-13 -45 L-22 -47 M-29 -28 L-19 -25',ink,2.1);
    // Visible notch of the neck above the shirt.
    paint('M-58 -130 L-11 -151 L3 -135 L-16 -96 L-26 -80 L-32 -93 L-39 -92 L-45 -103 L-54 -104Z',
      wash(-50,-129,-27,-83,cold,deep,flesh,deep),3);
    line('M-42 -111 L-38 -104 L-35 -105 L-31 -95 M-28 -99 L-21 -111',cold,2.6);
    // Far lapel. A cut at the belt exposes the reverse side.
    paint('M-71 -121 L-55 -106 L-41 -76 L-33 -23 L-39 -9 L-52 -3 L-51 -11 L-68 -6 L-58 -20 L-62 -23 L-55 -35 L-64 -69 L-77 -73 L-78 -92Z',
      wash(-71,-62,-41,-68,rust,orange,white,flame),3.7);
    paint('M-58 -103 L-53 -107 L-46 -92 L-38 -65 L-39 -40 L-50 -43Z',rust,1.8);
    paint('M-56 -57 L-38 -51 L-36 -40 L-55 -44Z',wash(-55,-48,-37,-43,dirt,silver,cream),1.6);
    line('M-69 -94 L-58 -79 L-51 -61 M-55 -39 L-55 -32 M-61 -15 L-49 -23',white,2.1);
    // Near front and side panels follow the ribs. The darker side panel
    // turns away from the sky under the armpit.
    const left=wash(-36,-116,41,-19,white,orange,flame,rust);
    paint('M-24 -111 Q-13 -135 4 -149 Q30 -151 46 -133 L57 -115 L48 -87 L55 -64 L56 -47 L68 -34 L58 -31 L69 -17 L57 -19 L57 -4 L50 -10 L41 8 L36 -4 L29 4 L18 -4 L10 17 L3 6 L-2 13 L-9 -26 L-16 -69 L-34 -101Z',left,4.2);
    paint('M24 -137 Q44 -131 57 -113 L44 -93 L50 -63 L59 -37 L50 -39 L56 -23 L44 -23 L39 -7 L34 -15 L25 -10 L18 -20 L12 -45Z',
      wash(36,-114,39,-14,edge,rust,flame,rust));
    paint('M-21 -116 L5 -140 L-5 -107 L4 -82 L-12 -96 L-12 -77 L-29 -99Z',
      wash(-20,-120,-4,-87,white,orange,flame,rust),2.3);
    line('M-23 -106 L-16 -119 L-2 -135 M-17 -88 L-5 -31 M-5 -20 L1 5',white,2.1);
    line('M16 -42 L11 -33 L21 -36 M34 -13 L38 -32 L43 -36 L46 -50',rust,2.5);
    // Two bands cross on different planes. The seam breaks at the tear.
    paint('M1 -145 L13 -144 L8 -118 L13 -86 L28 -60 L17 -51 L3 -78 L-3 -95 L-6 -119Z',
      wash(5,-145,12,-62,silver,cream,silver,dirt),1.9);
    paint('M-8 -47 L11 -50 L40 -64 L51 -74 L57 -59 L32 -41 L7 -34 L-5 -32Z',
      wash(-9,-47,53,-58,silver,cream,silver,dirt),2);
    line('M-4 -46 L10 -49 L38 -62 M0 -107 L6 -89 M1 -137 L-2 -119','#fff7cd',2);
    line('M-8 -52 L9 -55 M26 -37 L37 -44 M49 -63 L44 -61 M18 -51 L23 -44',edge,1.45);
    paint('M-4 -48 L7 -52 L4 -43 L9 -41 L1 -40 L3 -35 L-4 -31Z',rust);
    paint('M-1 -43 L6 -42 L0 -39Z',white);
    spot(-16,-80,3.8,4,edge);
    spot(-16,-81,1.9,1.45,white);
    if(n===0){
      paint('M23 -71 L26 -63 L30 -64 L26 -57 L20 -59 L17 -51 L18 -44 L13 -47 L11 -41 L9 -50 L12 -56 L9 -63 L17 -63Z',blood);
      spot(3,-65,2.1,2.3,blood);spot(18,-76,2.7,3.8,rust);
      paint('M27 -23 L38 -33 L42 -31 L35 -19 L31 -16 L30 -8 L25 -12 L23 -7 L21 -20Z',edge);
    }else if(n===1){
      paint('M-16 -84 L4 -90 L12 -73 L7 -65 L-3 -61 L-12 -67Z',edge,2);
      paint('M-12 -80 L1 -85 L8 -75 L5 -69 L-2 -65 L-9 -69Z',cream);
      line('M-6 -76 L1 -78 L-2 -70',edge,2.3);
      line('M20 -25 L28 -24 L36 -28 M30 -20 L36 -23',cream,2.4);
    }else if(n===2){
      paint('M-13 -87 L11 -91 L16 -67 L-8 -63Z',silver,2);
      paint('M-5 -83 L1 -85 L3 -78 L9 -79 L11 -73 L4 -72 L5 -66 L-2 -65 L-3 -72 L-9 -70 L-10 -77 L-4 -78Z',blood);
    }else if(n===3){
      line('M-15 -85 L-8 -91 L9 -81 L2 -70 L-8 -71 L-7 -61 L10 -64',edge,3.7);
      spot(6,-80,2.3,2,warm);
      line('M6 -30 L10 -19 M14 -31 L18 -25 M21 -33 L25 -24',edge,2.9);
    }else{
      paint('M-26 -97 L-16 -103 L7 -94 L14 -72 L4 -62 L-9 -60 L-19 -76Z',shade,2.9);
      line('M-20 -95 L-13 -94 L-3 -89 L2 -80',light,1.8);
      line('M-12 -83 L-2 -85 M-9 -78 L0 -79 M-7 -72 L2 -73',cream,2.6);
      spot(7,-66,2.4,3,'#ff5533');
    }
  }

  function waist(c,n,p){
    const {paint,line,wash,spot}=pens(c),[lit,hide,rust,dark]=p.boot;
    const [,mid,shade,base]=p.cloth;
    paint('M-45 -24 L36 -25 L44 -3 L32 26 L13 32 L-4 22 L-12 25 L-48 12Z',
      wash(-33,-17,0,23,mid,shade,base),3.7);
    paint('M-49 -26 L7 -24 L37 -29 L40 -14 L-5 -6 L-47 -11Z',wash(-43,-25,17,-14,lit,hide,rust,dark),2.8);
    paint('M-26 -26 L-6 -24 L-4 -10 L-27 -12Z',lit,2.7);
    paint('M-23 -22 L-9 -21 L-8 -14 L-24 -15Z',rust);
    paint('M-52 -17 L-30 -17 L-34 -2 L-54 -5Z',wash(-43,-20,-46,-6,hide,rust,dark),3);
    line('M-50 -14 L-38 -13 L-34 -14 M-36 -27 L-32 -22',lit,2);
    spot(-44,-11,2,2,dark);
    line('M-40 1 L-32 4 L-19 -1 M-3 -4 L-8 9 L-16 12',mid,2.4);
  }
  function sleeve(c,n,p,front){
    const {paint,line,wash,spot}=pens(c);
    const [light,mid,shade,base]=p.cloth;
    const [top,side,lip,dark]=skin[n];
    const [silver,cream,dirt]=p.strip;
    if(!front){
      paint('M6 -11 Q-19 -16 -39 7 L-55 27 Q-60 39 -46 49 L-25 46 L-1 25 L14 5Z',
        wash(-45,2,-18,42,side,lip,dark),3.7);
      paint('M-42 17 L-30 6 L-19 9 L-27 21 L-37 34 L-44 33Z',side);
      line('M-47 21 L-39 14 M-34 34 L-28 24 M-32 27 L-29 27',dark,2.4);
      paint('M21 -18 L9 -30 Q-27 -20 -42 1 L-32 8 L-36 11 L-22 13 L-19 19 L-9 22 L-11 30 L-1 28 L1 36 L11 29 L19 12Z',
        wash(-29,-9,-3,19,mid,shade,base),3.4);
      line('M-34 -2 L-17 -12 Q-8 -7 -3 -12 M-25 4 L-19 9 L-12 8',light,2.4);
      return;
    }
    // Back of the upper arm stays overlapped by the hinged forearm.
    paint('M4 20 L8 0 L31 -2 Q45 2 50 19 L52 41 Q52 55 42 57 Q30 61 19 52 L15 39 L4 35Z',
      wash(11,44,47,19,dark,lip,side,top),3.9);
    paint('M17 25 L31 8 L41 9 L41 26 L36 32 L34 40 L32 26 L25 34 L23 28Z',
      wash(24,18,42,32,lip,side,top));
    paint('M10 23 L29 17 L26 23 L18 26 L25 37 L25 42 L20 45Z',dark);
    line('M45 14 L47 22 L47 31 M27 21 L31 19',top,2.3);
    line('M26 40 L26 34 L34 31 M27 34 L23 31',lip,1.9);
    if(n===0||n===3){
      paint('M35 32 L40 24 L45 27 L42 31 L46 33 L40 38 L39 34 L36 39Z',blood);
      spot(42,21,1.6,2.3,blood);
    }
    // Raglan cap in three planes with the turn of a ripped seam.
    paint('M-18 -14 Q-11 -30 12 -23 L32 -13 L34 -8 L42 -6 L43 1 L52 4 L46 12 L39 9 L32 17 L20 16 L20 23 L12 25 L12 31 L3 28 L-3 32 L-4 25 L-12 24 L-22 4Z',
      wash(-12,23,23,-15,base,shade,mid,light),4.3);
    paint('M-17 1 L-13 -12 Q-8 -23 10 -19 L31 -10 L19 -8 L10 -13 L-2 -12 L-12 -6Z',light);
    paint('M-13 9 L-2 17 L-6 7 L7 14 L21 12 L18 16 L10 23 L4 21 L4 26 L-8 22Z',base);
    paint('M1 -5 L21 -1 L31 7 L23 4 L12 6 L14 3 L4 1Z',shade);
    line('M-9 -14 Q0 -23 10 -20 L23 -14 M35 0 L42 3',n===0?'#d7ad87':silver,2.35);
    line('M-10 20 L-13 13 M-6 21 L-9 13 M-1 21 L-5 13 M18 9 L34 1 L39 3',mid,1.8);
    if(n===1||n===4){
      paint('M-9 -3 L10 -8 L18 -1 L17 10 L7 18 L-2 14Z',base,2.8);
      paint('M-4 0 L7 -4 L14 0 L12 9 L7 13 L1 10Z',wash(-4,1,7,13,silver,cream,dirt),1.3);
      if(n===1)paint('M4 1 L11 3 L9 6 L4 10 L5 6 L2 5Z',shade);
      else line('M1 3 L10 1 M3 7 L10 5',base,2);
    }
    if(n===2){
      line('M-8 -8 L4 -13 M-15 -1 L2 -8 M-12 5 L-3 4','#f8e6c6',3);
      line('M-7 -10 L-3 -7 L-2 4 M4 -7 L6 0',blood,2.7);
    }
    if(n===3){
      line('M-9 4 L2 9 L14 2 M-12 -3 L0 2 L10 -4',p.vest[1],3.7);
    }
  }

  function forearm(c,n,p,front){
    const {paint,line,wash,spot}=pens(c);
    const [top,side,lip,dark]=p.face||skin[n];
    const [silver,cream,dirt]=p.strip;
    const [light,mid,shade,base]=p.cloth;
    if(!front){
      // A claw with the palm turned inward. Separate negative spaces
      // between the three hooked fingertips keep the small pose legible.
      paint('M6 -12 Q13 -3 8 9 L-3 16 L-12 18 L-33 18 L-47 24 L-58 21 L-59 8 L-42 -2 L-36 -9 L-17 -12Z',
        wash(-22,-9,-25,19,top,side,lip,dark),3.6);
      paint('M-61 8 Q-58 2 -47 1 L-34 -3 L-26 6 L-38 17 L-45 24 L-54 21 L-69 27 L-68 37 L-62 43 L-66 48 L-74 46 L-80 39 L-79 22Z',
        wash(-72,7,-63,43,top,side,lip,dark),3.1);
      paint('M-57 14 L-51 9 L-40 12 L-52 28 L-52 38 L-46 43 L-48 48 L-54 48 L-63 39 L-64 25Z',
        wash(-62,17,-55,45,top,side,lip,dark),3.2);
      paint('M-48 17 Q-33 10 -29 14 L-38 26 L-36 34 L-31 38 L-33 43 L-42 42 L-49 32Z',
        wash(-42,14,-38,42,top,side,lip,dark),3.1);
      paint('M-33 5 L-24 13 L-20 23 L-26 33 L-31 30 L-30 24 L-40 17Z',lip,2.6);
      paint('M0 -7 L-7 -10 L-16 -9 L-24 -6 L-38 -5 L-49 3 L-39 1 L-34 6 L-22 1 L-16 5 L-6 -1 L-4 4Z',side);
      line('M-68 13 Q-56 4 -46 5 M-53 15 L-49 13 M-24 -6 L-8 -10 L-4 -9',top,2);
      line('M-73 26 L-76 33 M-61 28 L-58 25 M-45 24 L-42 22',side,2.25);
      line('M-6 8 L-17 8 L-26 13 M-34 4 L-41 12 M-70 39 L-68 42',dark,2.25);
      return;
    }
    paint('M-12 -3 Q-7 -14 5 -14 L13 -9 L18 0 L16 14 L12 28 L14 45 L-7 54 L-14 40 L-19 22 L-18 10Z',
      wash(-16,14,16,10,dark,lip,side,top),3.8);
    paint('M-14 4 L-8 0 L-12 13 L-9 23 L-10 35 L-6 40 L-12 45 L-17 29 L-20 19Z',lip);
    paint('M-5 -2 L5 -10 L13 -6 L12 3 L7 17 L3 24 L-4 30 L-2 16 L-7 14Z',
      wash(-2,13,11,7,side,top));
    line('M6 -9 L11 -5 L13 1 M7 9 L4 19 M8 29 L9 33',top,2.6);
    line('M-13 12 L-7 19 L-6 25 L-3 28 M-6 24 L-12 21 M5 1 L-1 3',dark,1.85);
    spot(-10,6,2.5,2.1,dark);spot(-6,8,1.3,1.6,blood);
    if(n===2){
      paint('M-20 9 L14 4 L17 23 L6 32 L-11 39 L-18 28Z',wash(-16,23,13,17,dirt,cream,silver),3);
      line('M-18 15 L14 9 M-20 22 L16 12 M-11 35 L12 20 M-16 25 L-2 29 M5 14 L12 18',shade,1.7);
      paint('M-14 20 L-4 14 L1 19 L-2 22 L2 25 L-10 28 L-8 23Z',blood);
    }else if(n===1||n===4){
      paint('M-17 28 L12 21 L16 35 L-12 44Z',wash(-11,25,11,34,base,mid,shade),3.4);
      paint('M-9 26 L1 23 L5 34 L-5 38Z',dirt,2.2);
      line('M-6 29 L0 27',silver,2);
    }else{
      line('M-12 31 L-7 34 L-4 40 M-6 32 L-2 31 L3 26',blood,2.4);
      line('M-10 38 L-9 42 M2 22 L5 16',lip,2);
    }
    // Thumb lies across the metacarpals. Each knuckle tapers into a
    // separate chipped nail to preserve a grasp even in silhouette.
    const glove=n===4;
    const a=glove?base:dark,b=glove?shade:lip,d=glove?mid:side,f=glove?light:top;
    paint('M-11 38 L10 30 L21 36 L26 48 L32 56 L31 65 L26 68 L23 62 L19 58 L14 62 L-1 59 L-11 57 L-16 51Z',
      wash(-12,45,24,51,b,d,f,b),3.35);
    paint('M-9 40 L-14 51 L-19 57 L-17 69 L-13 74 L-8 73 L-7 67 L-9 64 L-8 57 L-3 55 L1 45Z',
      wash(-19,52,-3,56,a,b,d),3.25);
    paint('M-1 43 L-5 54 L-11 62 L-8 74 L0 80 L5 78 L6 74 L1 66 L5 60 L9 53Z',
      wash(-9,57,3,69,d,f,b,a),3.4);
    paint('M8 45 L4 54 L1 61 L5 72 L11 76 L15 72 L12 66 L12 61 L17 55 L17 50Z',
      wash(2,54,13,64,d,f,b),3.3);
    paint('M15 44 L22 45 L23 53 L19 59 L21 65 L25 67 L24 72 L17 72 L12 65 L13 57 L16 53Z',
      wash(19,47,13,61,d,f,b),3);
    paint('M-10 40 L9 33 L21 39 L22 47 L17 50 L13 45 L5 50 L3 46 L-6 52 L-5 44Z',
      wash(-6,39,13,47,b,f,d));
    line('M-9 48 L-4 44 M-5 57 L-2 54 M6 56 L9 53 M17 54 L19 51 M24 51 L26 54',f,2);
    line('M-6 37 L-2 42 L5 41 L10 37 M-9 56 L-7 53 M2 52 L5 47 L7 47 M13 48 L15 46 M15 63 L18 62',b,1.8);
    line('M-11 71 L-14 67 M-1 76 L-3 72 M8 68 L10 71 M17 68 L20 70',glove?d:dirt,2.5);
    line('M-4 66 L-8 65 M4 62 L8 64 M20 59 L22 58',a,1.7);
  }
  function thigh(c,n,p,front){
    const {paint,line,wash,spot}=pens(c),[lit,mid,shadow,dark]=p.cloth;
    const [skinLit,skinMid,bruise]=skin[n];
    const weave=wash(-25,11,34,32,lit,mid,shadow,dark);
    paint('M-28 1 L-20 -17 L15 -18 Q30 -12 29 9 L25 18 L31 33 L25 32 L26 51 L20 61 L5 65 L-6 63 L-19 57 L-27 53 L-23 42 L-30 38 L-25 23Z',weave,3.8);
    paint('M-14 -6 L13 1 L3 5 L20 13 L14 16 L22 23 L12 26 L-10 14 L-3 15 L-13 9 L-23 18Z',shadow);
    paint('M9 35 L18 29 L19 35 L29 40 L18 41 L7 51 L8 55 L-8 59 L-19 52 L-30 39 L-13 48 L-3 47 L-10 42 L3 44Z',dark);
    paint('M-14 40 L-19 31 L-11 20 L-10 25 L-3 24 L7 35 L-7 32Z',mid);
    line('M-18 2 L-9 5 L3 4 M-23 37 L-19 39 M-13 46 L-4 49 M23 2 L23 14 L20 18',lit,2.4);
    if(!front||n===2){
      line('M-12 21 L3 30 L9 27 L15 30 L23 28 M-16 29 L-6 33',shadow,3.2);
      line('M-2 33 L11 35 M-25 12 L-19 17 M-24 34 L-15 39',mid,2);
      return;
    }
    if(n===1||n===4){
      paint('M-10 11 L24 9 L25 33 L15 44 L-11 42 L-14 30Z',wash(-5,9,21,34,lit,mid,shadow),2.6);
      paint('M-14 9 L23 4 L24 19 L-1 26 L-11 18Z',shadow,2.1);
      line('M-10 12 L16 8 M-8 25 L-5 37 L7 38',lit,2.2);
      spot(3,17,2.8,2.5,p.strip[1]);
      return;
    }
    // Frayed trouser knee with two layers of cloth turned outward.
    paint('M-19 23 L-10 14 L-2 19 L0 14 L12 20 L20 14 L16 23 L25 26 L12 31 L15 36 L3 34 L-5 42 L-7 34 L-17 37 L-12 29 L-21 27Z',dark,2.2);
    paint('M-14 24 L-8 20 L2 24 L5 19 L13 22 L12 26 L16 28 L8 31 L0 30 L-4 35 L-6 31 L-14 31 L-8 27Z',
      wash(-12,23,9,31,skinLit,skinMid,bruise));
    line('M-18 21 L-11 17 M-15 37 L-6 35 M0 38 L4 35 M17 35 L14 30 M-19 28 L-15 30',lit,1.8);
    line('M-4 22 L-2 30 M1 21 L6 24',bruise,1.6);
  }

  function shin(c,n,p,front){
    const {paint,line,wash}=pens(c),[lit,mid,shadow,dark]=p.cloth;
    const weave=wash(-27,13,22,18,lit,mid,shadow,dark);
    paint('M-25 -8 L-14 -14 L15 -14 L25 -4 L24 14 L28 22 L23 21 L23 39 L29 48 L20 55 L-21 55 L-22 48 L-28 41 L-26 30 L-29 17 L-26 3Z',weave,3.8);
    paint('M-22 6 L-9 7 L0 15 L12 6 L18 12 L5 24 L16 21 L8 28 L25 24 L16 37 L8 44 L0 41 L4 33 L-13 22 L-4 22 L-20 15Z',shadow);
    paint('M6 17 L19 14 L27 4 L20 13 L23 22 L12 20 L6 24 L1 21Z M-17 29 L-1 36 L17 34 L10 45 L-15 39Z',dark);
    line('M-23 11 L-22 19 L-13 25 M-16 14 L-8 18 M12 30 L22 27 M0 40 L4 37',lit,2.1);
    const [silver,cream,dirt]=p.strip;
    const roll=front?n===3||n===1?[silver,cream,dirt,dark]:[lit,mid,shadow,dark]:[mid,shadow,dark,ink];
    paint('M-27 35 L-11 38 L3 35 L18 35 L27 32 L31 35 L32 52 L23 58 L-14 63 L-29 59 L-30 50 L-34 47 L-31 45Z',
      wash(-27,42,29,53,...roll),3.7);
    paint('M-27 53 L-16 56 L0 55 L15 50 L29 45 L31 53 L22 57 L-15 61 L-25 58Z',dark+'a1');
    line('M-25 39 L-12 42 L9 39 M-27 44 L-23 50 M16 40 L24 37',front?cream:lit,2.4);
    line('M-15 45 L-14 51 M10 44 L15 49 M18 46 L21 48',shadow,1.8);
  }

  function boot(c,n,p){
    const {paint,line,wash,spot}=pens(c),[lit,leather,rust,dark]=p.boot;
    // The contact table is sampled from this sole, including each tooth.
    paint('M-65 27 L-59 13 L-39 9 L-20 -2 L-18 -9 L10 -11 L23 -7 L29 6 L31 17 L36 26 L35 35 L31 43 L16 45 L6 41 L-6 40 L-18 43 L-52 43 L-63 39Z',
      wash(-38,6,-23,41,lit,leather,rust,dark),4.3);
    paint('M-53 13 L-36 11 L-22 5 L-18 12 L-31 12 L-25 20 L-25 29 L-31 34 L-61 30 L-63 25Z',
      wash(-49,13,-46,36,'#efd09b',lit,leather,rust),2.6);
    paint('M-59 25 L-53 19 L-49 20 L-41 16 L-33 17 L-48 21 L-43 24 L-52 23Z',warm+'94');
    paint('M-59 30 L-44 32 L-23 29 L-19 16 L-12 11 L-7 19 L-15 30 L-3 30 L8 17 L4 29 L23 28 L20 34 L-39 38Z',dark);
    paint('M5 -4 L17 -6 L26 -1 L29 9 L36 20 L35 31 L25 36 L8 30 L12 21 L7 12 L13 6Z',
      wash(10,4,30,31,leather,rust,dark),2.4);
    line('M18 5 L13 15 L17 21 L11 27 M27 17 L32 22 L32 27 M-61 26 L-59 22 L-51 17',lit,2.15);
    line('M4 13 L12 11 M15 31 L31 30 M-50 30 L-32 31 M0 23 L-4 29',seam,2.7);
    // A broad tongue carries the eyelets. Alternate the cord over and under.
    paint('M-36 9 L-27 0 L-21 -12 L-10 -13 L-7 5 L-17 20 L-28 20Z',rust,2.25);
    for(let i=0;i<4;i++){
      const x=-31+4*i,y=12-i*5.4;
      spot(x+10,y+5,3.5,3.1,dark);
      spot(x+10,y+4,2.4,2.3,lit);
      line('M'+x+' '+y+'l10 4',ink,3.6);
      line('M'+x+' '+(y-.8)+'l9 3.3',lit,1.45);
    }
    paint('M-65 29 L-58 33 L-18 34 L-8 32 L3 33 L13 34 L32 31 L36 34 L36 46 L30 47 L28 51 L21 51 L19 47 L13 47 L10 50 L4 50 L2 42 L-13 42 L-22 51 L-29 51 L-31 47 L-38 47 L-41 51 L-48 51 L-49 47 L-57 46 L-61 43 L-66 42 L-69 36Z',
      wash(-32,33,-29,51,'#604047','#32212d','#14111d'),3.7);
    line('M-64 34 L-57 37 L-25 38 L-16 36 M-9 36 L-4 36 M15 37 L29 35',lit,1.8);
    line('M-49 38 L-49 43 M-37 38 L-37 43 M-25 38 L-25 44 M8 38 L8 45 M22 38 L22 45',ink,2.25);
    line('M-12 18 L-2 10 L3 10 M-62 28 L-51 27',lit,1.7);
  }
  // Logical drawing bounds around each socket. The field atlas keeps a
  // single copy of each boot. Higher density plates exist only in the menu.
  const plates=[
    ['coat',paintCoat,-85,-155,160,179],
    ['waist',waist,-60,-34,113,72],
    ['sleeve0',sleeve,-64,-36,94,93],
    ['sleeve1',sleeve,-28,-30,88,98],
    ['fore0',forearm,-87,-18,107,74],
    ['fore1',forearm,-25,-19,63,106],
    ['thigh0',thigh,-37,-22,74,95],
    ['thigh1',thigh,-37,-22,74,95],
    ['shin0',shin,-39,-18,78,88],
    ['shin1',shin,-39,-18,78,88],
    ['shoe1',boot,-75,-18,117,77]
  ];
  const closeups=new Map();
  function plate(piece,n,k){
    const [id,draw,x,y,w,h]=piece;
    const c=document.createElement('canvas');
    c.width=w*k;c.height=h*k;
    const g=c.getContext('2d',{willReadFrequently:k===1});
    g.scale(k,k);g.translate(-x,-y);
    draw(g,n,outfits[n],id.endsWith('1'));
    if(id.endsWith('0')){
      g.globalCompositeOperation='source-atop';
      g.fillStyle=id==='fore0'?'#27193121':'#1f1b3c45';g.fillRect(x,y,w,h);
    }
    return c;
  }
  function parts(n){
    const pieces=global.DockFaces.parts(n);
    for(const piece of plates){
      const [id,,x,y]=piece;
      const c=plate(piece,n,1);
      pieces[id]=global.InkBinding.cut(id,c,-x,-y,unit,unit);
    }
    return pieces;
  }
  function portrait(c,n,id){
    if(id==='head'||id==='jaw')return global.DockFaces.portrait(c,n,id);
    if(id==='shoe0')id='shoe1';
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
    const page=global.InkBinding.pack(Object.values(pieces),640);
    pieces.shoe0=pieces.shoe1;
    return {pieces,page};
  }
  global.DockSuit={elbows,dress,portrait,releasePortrait,forearm};
})(window);
