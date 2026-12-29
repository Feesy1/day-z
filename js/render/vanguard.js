// The correctional column from the overpass. The tank's broken shackles and
// the guard's battered shield reappear on the same road, on opposite sides.
(function(global){
  'use strict';
  const {register,pens,bolt,chain,panel,boot}=global.PatrolGear;
  const ink='#170f1d',shadow='#302034',blood='#83252c',cream='#ffedbb';
  const steel=['#ecdfba','#898795','#4a495c','#241b2a'];
  const gunmetal=['#b5dce1','#607e95','#334056','#171829'];
  const issue=['#8cabb9','#50627a','#2e334d','#191827'];
  const heavy=['#ffd468','#e86b25','#96312a','#4c1c30'];
  const zed=['#f0ebbb','#b1b779','#6c704e','#3d2c32'];
  const patrol=['#dee2c7','#979e91','#64646c','#322839'];

  function enamel(c,p,wide){
    const [rim,tone,shade]=p.skin;
    const {paint,line,spot,wash}=pens(c);
    // Reflected light in the sockets, pinched upper lids, asymmetric nose.
    function eye(x,y,s,r,near){
      c.save();c.translate(x,y);c.rotate(r);c.scale(near?s:s*.61,s);
      paint('M-28 1 L-19 -13 L-2 -18 L20 -23 L25 -12 L23 6 L16 15 L2 19 L-20 13Z',
        wash(0,-16,0,19,'#110e18','#2a1c2a','#612630'),3.1);
      const tint=c.createRadialGradient(-4,-2,2,-1,-1,37);
      tint.addColorStop(0,'#ffb239c4');tint.addColorStop(.7,wide?'#ff771f53':'#ffb02c45');tint.addColorStop(1,'#ff632000');
      spot(0,-2,37,32,tint);
      paint('M-21 -2 Q-13 -6 -3 -12 L11 -15 L18 -15 Q23 3 12 9 Q-2 17 -16 8Z',
        wash(2,-17,0,11,wide?'#fd6c21':'#fdb731','#fff798','#fffddb','#ffae26'),2,'#ffad38');
      spot(-8,0,3.8,5.1,wide?'#812726':'#553436');
      spot(-9,-1,2.1,2.7,ink);
      spot(-6,-3,1.8,1.6,'#fffee9');
      line('M-8 9 L0 11 L9 8 M-19 -2 L-9 -6',cream,2.1);
      c.restore();
    }
    eye(-58,0,.79,1.03,false);eye(-4,-1,wide?1.13:.88,.015,true);
    paint('M-69 -20 L-59 -23 L-45 -13 L-44 -9 L-37 -7 L-40 -1 L-53 -11 L-64 -14Z M-34 -8 L-27 -17 L-26 -21 L-12 -26 L-6 -30 L10 -29 L24 -34 L18 -24 L6 -23 L-5 -19 L-13 -14 L-21 -12 L-30 -3Z',
      wash(-41,-29,-33,-3,rim,tone,shade),3.3);
    line('M-29 -17 L-13 -25 M-20 -17 L-6 -24 L11 -27 M-64 -22 L-55 -20 L-50 -15',rim,2.15);
    line('M-42 -12 L-39 -17 L-33 -14 L-27 -21 M-45 -21 L-53 -27 M19 15 L5 21 L-1 20 M-19 15 L-7 18',shadow,2.1);
    paint('M-43 1 L-49 14 L-54 19 L-50 26 L-42 26 L-36 22 L-26 24 L-24 18 L-31 13 L-34 -1Z',
      wash(-48,13,-30,18,rim,tone,shade),2.6);
    paint('M-50 19 L-43 13 L-43 19 L-47 22Z M-37 16 L-36 11 L-29 17 L-28 21 L-33 20Z',ink);
    line('M-46 11 L-40 5 L-37 5 M-44 24 L-38 20',rim,2);
  }

  function brow(c,p){
    const {paint,line,spot,wash}=pens(c);
    const [rim,tone,shade,dark]=p.skin;
    // A low frontal bone, narrow temples and thick mandibular hinges.
    paint('M-65 -12 Q-72 -44 -55 -67 L-29 -84 Q-1 -94 27 -81 L57 -63 L70 -38 L67 -12 L58 4 L62 39 L32 70 L-15 58 L-52 40 L-66 26 L-72 7Z',
      wash(-62,-54,51,48,rim,tone,shade,dark),4.8);
    paint('M-54 -39 L-49 -62 L-24 -78 L1 -82 L22 -77 L11 -73 L-11 -71 L-24 -63 L-11 -60 L-23 -51 L-47 -50Z',rim);
    paint('M3 -79 L23 -75 L45 -59 L51 -48 L27 -55 L35 -48 L51 -38 L37 -33 L24 -40 L-1 -32 L10 -46 L-8 -44 L25 -58 L17 -64Z',shade);
    paint('M42 -30 L64 -33 L58 -18 L44 -5 L32 17 L44 20 L51 13 L58 32 L38 49 L24 45 L32 29 L16 29 L15 21 L27 11 L24 3Z',dark);
    line('M-39 -65 L-28 -73 L-8 -80 M-59 -48 L-57 -56 M-30 -54 L-19 -58',cream,2.4);
    // The cleft on the crown meets two rusty staples, below the rim light.
    paint('M-21 -81 L-15 -74 L-20 -66 L-16 -57 L-25 -60 L-23 -68 L-28 -73Z M16 -56 L23 -44 L8 -47 L15 -51Z',blood);
    line('M-16 -82 L-29 -75 M-28 -65 L-14 -67 M-44 -39 L-35 -49 L-34 -43 L-26 -45 L-22 -36 M-63 -29 L-49 -31 L-45 -25 M-15 -48 L-8 -53',dark,2.7);
    line('M-28 -76 L-16 -82 M-26 -66 L-14 -68',cream,1.3);
    for(const [x,y] of [[31,-63],[37,-60],[46,-49],[29,-28],[43,26],[4,-33],[-51,-47]]){
      spot(x,y,2,2.4,dark);spot(x-1,y-2,1.6,1.5,tone);
    }
    paint('M46 1 Q50 -24 68 -24 Q86 -21 78 -3 L74 10 L65 16 L58 29 L43 28 L38 18',
      wash(55,-24,67,22,rim,tone,shade,dark),3.7);
    paint('M48 4 Q57 -15 66 -14 L71 -9 L65 -5 L58 -6 L58 0 L64 3 L57 13 L45 20 L45 11 L53 6Z',dark,2.4);
    line('M50 -3 L54 -10 L65 -17 M52 18 L57 14 M26 23 L16 28',rim,2.3);
    paint('M-58 21 L-37 18 L-14 16 L4 23 L18 37 L25 46 L7 59 L-25 73 L-56 70 L-63 56Z',
      wash(-21,17,-28,68,ink,'#200e18','#711b28'),3.7);
    paint('M-65 9 L-53 9 L-31 13 L-13 12 L-4 18 L15 24 L16 32 L27 46 L8 39 L-8 31 L-34 34 L-44 30 L-60 39 L-66 32Z',
      wash(-40,10,-41,32,rim,tone,shade),3.1);
    paint('M-61 36 L-52 31 L-47 41 L-54 50 L-60 45Z M-51 30 L-42 28 L-36 37 L-40 45 L-46 43Z M-38 31 L-26 30 L-23 42 L-34 46Z M-25 30 L-16 29 L-11 38 L-12 44 L-21 45Z M-13 29 L-1 32 L4 44 L-7 41Z M1 33 L13 38 L13 48 L5 44Z',
      wash(-26,30,-25,48,'#a86849','#ffebaf','#bd885b'),2.55);
    paint('M-59 60 Q-31 49 -6 56 L-17 68 L-51 72 L-62 64Z','#a22d36',2.4);
    enamel(c,p,true);
    line('M-49 27 L-59 27 M-26 26 L-14 23 L1 28 M25 13 L37 -6 M26 18 L35 10',dark,2.7);
    line('M-26 23 L-17 20 M-54 30 L-60 33 M17 18 L25 9',rim,2.2);
  }

  function jaw(c,p){
    const {paint,line,wash,spot}=pens(c);
    const [rim,tone,shade,dark]=p.skin;
    const tank=p.heavy;
    c.translate(-p.chin[0],-p.chin[1]);
    paint('M-68 50 L-59 48 L-38 53 L-17 50 L-6 55 L22 32 L34 30 L43 46 L10 77 L-29 85 L-62 76Z',blood,3.8);
    paint(tank?'M-64 56 L-68 42 L-60 44 L-55 54Z M-55 59 L-54 48 L-45 44 L-43 55Z M-40 56 L-37 46 L-29 46 L-25 55Z M-23 55 L-22 48 L-11 43 L-9 55Z M-6 54 L-4 47 L5 42 L9 47 L2 55Z M9 49 L10 40 L18 35 L23 42Z':
      'M-60 55 L-58 44 L-53 46 L-50 52Z M-44 57 L-44 41 L-34 44 L-34 53Z M-29 50 L-28 43 L-22 39 L-19 50Z M-11 51 L-10 38 L-4 38 L-2 48Z M4 46 L7 33 L13 34 L15 41Z',
      wash(-28,44,-27,58,cream,'#b07851'),2.3);
    paint(tank?'M-69 56 L-56 52 L-34 55 L-15 52 L-2 54 L13 42 L23 29 L36 26 L42 42 L38 62 L20 69 L13 82 L-11 94 L-46 93 L-62 84 L-73 68Z':
      'M-66 58 L-47 51 L-36 54 L-11 50 L9 42 L22 26 L32 22 L36 37 L19 62 L-5 72 L-29 82 L-58 77Z',
      wash(-24,49,-18,91,rim,tone,shade,dark),4.5);
    paint('M-59 63 L-26 60 L-8 57 L-17 65 L-7 65 L-33 74 L-51 73Z',tone);
    line('M-63 62 L-54 57 L-36 60 M-50 68 L-42 64 L-35 65 M-7 57 L3 55 L17 43',rim,2.7);
    if(tank){
      paint('M-60 76 L-42 82 L-27 79 L-11 73 L-14 78 L4 68 L19 65 L10 78 L-16 89 L-44 89Z',dark);
      line('M-60 68 L-50 65 M-36 77 L-33 71 L-25 71 M-12 71 L2 63 M26 39 L31 33',shade,2.3);
      spot(-26,58,2,2,blood);spot(-20,63,1.7,2.1,dark);
    }else{
      line('M-45 68 L-34 71 L-20 66 M-22 72 L-12 68 M3 62 L19 55',dark,2.1);
    }
  }

  function vest(c,p){
    const {paint,line,spot,wash}=pens(c);
    // Opposing pulls in the two chains make the shoulders asymmetrical.
    paint('M-67 -192 L-28 -193 L17 -162 L58 -147 L58 -107 L-26 -80 L-86 -118Z',
      wash(-33,-170,-44,-111,shadow,'#787749','#b9ac6e'),4.4);
    paint('M-63 -173 L-27 -140 L-29 -127 L-47 -135 L-37 -115 L-72 -126Z M-14 -142 L17 -153 L-7 -128 L8 -126 L-16 -104Z','#443638');
    line('M-34 -139 L-43 -152 M-27 -127 L-5 -161 M-17 -111 L-10 -119 L27 -141','#d2c382',3.3);
    const [rim,tone,shade]=p.strip;
    paint('M-104 -105 L-93 -142 L-75 -156 L-64 -143 L-40 -131 L-32 -114 L-16 -127 L-9 -125 L11 -149 L38 -165 L60 -142 L73 -106 L68 -72 L60 -56 L61 -21 L69 -6 L43 -1 L29 -7 L19 5 L-1 -4 L-9 5 L-26 -5 L-37 7 L-53 -5 L-74 -1 L-79 -39 L-91 -49 L-91 -69 L-108 -87Z',
      wash(-39,-149,21,-21,rim,tone,shade,'#542132'),5);
    paint('M-101 -100 L-91 -127 L-77 -132 L-62 -126 L-44 -99 L-50 -86 L-42 -82 L-81 -78 L-91 -82 L-94 -94Z',
      wash(-89,-128,-75,-79,rim,tone,shade),2.6);
    paint('M-40 -92 L-18 -114 L13 -124 L33 -103 L28 -72 L21 -82 L4 -79 L-8 -73 L-28 -76Z',
      wash(-22,-117,-10,-78,rim,tone,shade),3.2);
    paint('M-89 -78 L-67 -64 L-34 -71 L-14 -64 L8 -68 L-7 -57 L-41 -50 L-36 -58 L-51 -54 L-79 -54Z M12 -48 L36 -68 L28 -45 L41 -56 L44 -41 L33 -29 L17 -26 L25 -12 L-7 -24 L6 -29Z','#702436');
    line('M-93 -112 L-81 -120 L-68 -113 M-39 -92 L-22 -105 L-4 -109 M-64 -38 L-59 -34 L-44 -34 M-30 -55 L-8 -60',rim,3.8);
    paint('M39 -80 L45 -116 L37 -136 L38 -164 L70 -151 L81 -130 L73 -83 L51 -71Z',shadow,3.7);
    line('M-92 -76 L38 -22 M-84 -23 L28 -147',ink,22);
    chain(c,-88,-72,40,-20,18,...steel);
    chain(c,-84,-21,28,-147,18,...steel);
    paint('M-48 -69 L-27 -73 L-14 -53 L-23 -37 L-48 -37 L-55 -54Z',
      wash(-43,-69,-25,-38,steel[0],steel[1],steel[2],ink),3.7);
    bolt(c,-35,-55,7.8,cream,'#b7673a');
    spot(-35,-55,3.8,4,ink);line('M-35 -53 L-36 -46',ink,4.7);
    paint('M-76 -140 L-68 -153 L-49 -143 L-31 -123 L-11 -144 L4 -153 L-23 -116 L-30 -105 L-48 -125 L-48 -121Z',
      wash(-57,-145,-18,-108,rim,shade,'#481c30'),3.2);
    line('M-66 -148 L-51 -139 L-41 -126 M-73 -63 L-55 -59 M-14 -40 L-6 -31 M-60 -14 L-50 -22','#ffb43d',2.4);
  }

  function visor(c,p){
    const {paint,line,spot,wash}=pens(c);
    const [rim,tone,shade]=p.skin;
    // The helmet shell flares behind the neck. A scratched visor is hinged
    // above the ear. Its glass sits in front of the active jaw.
    paint('M-65 -43 L26 -61 L67 -49 L79 -7 L77 20 L96 55 L72 52 L46 40 L32 71 L14 57 L-41 42 L-62 24Z',
      wash(-62,-37,52,6,rim,tone,shade,shadow),4.3);
    paint('M-65 26 L-37 18 L-2 17 L20 34 L5 49 L-25 63 L-55 61 L-66 44Z',
      wash(-19,18,-22,61,ink,'#240f1c','#661d29'),3.2);
    paint('M-67 4 L-48 12 L-29 10 L3 15 L15 24 L20 38 L1 27 L-17 27 L-25 32 L-40 29 L-63 35Z',
      wash(-36,8,-33,34,rim,tone,shade),2.6);
    paint('M-61 34 L-56 31 L-50 37 L-54 44 L-59 40Z M-50 30 L-41 28 L-39 37 L-46 36Z M-31 31 L-24 28 L-22 40 L-31 39Z M-19 29 L-13 25 L-9 33 L-13 38Z M-7 25 L1 25 L6 30 L1 35Z',
      wash(-28,27,-25,41,cream,'#b17f65'),2.3);
    enamel(c,p,false);
    line('M-56 32 L-46 28 M-27 22 L-11 20 L1 23 M22 -11 L20 3 L30 -5',shadow,2.4);
    paint('M5 18 L21 6 L17 16 L24 20 L21 34 L17 34 L15 24Z',blood);
    // Warm grey face against blue laminated steel.
    paint('M-76 -34 Q-74 -82 -39 -97 Q-20 -107 14 -102 Q59 -97 75 -57 L82 -9 L77 12 L98 57 L81 58 L51 46 L33 26 L35 -41Z',
      wash(0,-99,18,-5,'#8398a4','#50627e','#34415d','#141525'),5.1);
    paint('M-62 -54 L-46 -79 L-31 -89 L-7 -94 L-31 -78 L-36 -65 L-42 -71 L-40 -58Z M-13 -87 L11 -95 L36 -86 L50 -74 L23 -80 L26 -72 L9 -78Z',
      wash(-59,-86,9,-45,'#c8d6ca','#537087','#293652'));
    paint('M17 -66 L34 -78 L52 -65 L63 -42 L58 -31 L33 -47 L26 -45 L19 -56 L26 -56Z M-19 -61 L-27 -50 L-24 -68 L-4 -80 L-12 -69 L7 -69 L8 -60Z','#293451');
    line('M-65 -53 Q-58 -86 -17 -96 L-1 -97 M-48 -60 L-37 -72 M30 -89 L41 -82 M47 -77 L53 -69','#d2e0d9',2.45);
    line('M-30 -79 L-18 -89 M-26 -80 L-22 -83 M13 -59 L18 -67 M17 -58 L23 -63 M44 22 L75 36 L88 51',gunmetal[1],1.9);
    paint('M28 -41 L44 -53 Q66 -54 77 -31 L81 -8 L73 10 L51 24 L33 17 L29 1Z',
      wash(44,-51,62,20,gunmetal[1],gunmetal[2],gunmetal[3]),3.3);
    line('M36 -36 L47 -46 L57 -45 L64 -39 M65 9 L73 2 L75 -13','#8293a5',2.4);
    bolt(c,59,1,6.8);bolt(c,47,9,3.8);
    paint('M-84 -32 L-75 -48 Q-26 -55 18 -50 L51 -45 L59 -36 L54 -24 L11 -30 Q-25 -36 -83 -23Z',
      wash(-36,-51,-33,-28,gunmetal[1],gunmetal[2],ink),4.2);
    line('M-76 -41 L-54 -46 L-11 -46 M-5 -45 L18 -44 L45 -39',gunmetal[0],2.65);
    for(const [x,y] of [[-71,-35],[-38,-40],[-6,-40],[21,-37],[46,-34]])bolt(c,x,y,3.3);
    spot(48,-23,10,10,ink);bolt(c,48,-23,6.6);
    paint('M-46 -78 L-32 -77 L-33 -68 L-38 -65 L-31 -56 L-49 -56 L-46 -67 L-50 -77Z','#815139');
    line('M-43 -72 L-38 -74 L-38 -68 L-42 -61 L-35 -60',cream,2.3);
  }

  function glass(c){
    const {paint,line,wash}=pens(c);
    paint('M-79 -23 Q-36 -35 10 -29 L44 -24 L43 1 L29 41 L-2 61 L-52 67 L-72 60 L-84 39 L-85 0Z',
      wash(-83,12,10,11,'#ccfbff60','#80cbe726','#add6e405','#5fa9e62a'),2.8,'#13223c');
    paint('M-81 19 L-76 -16 L-48 -23Z M-75 38 L-77 29 L-51 -6 L-68 31Z M0 50 L14 30 L24 8 L36 -3 L27 30 L20 40Z',
      wash(-76,-23,37,44,'#e1fffba3','#76d6ff23','#a6f1ff81'));
    line('M-82 24 L-81 1 L-76 -18 L-55 -23 M21 44 L-5 59 L-49 64 M34 20 L39 1','#afdeef',2);
    line('M24 -15 L31 -18 M26 -11 L33 -14 M-44 59 L-39 54','#d4feef',1.8);
  }

  function uniform(c,p){
    const {paint,line,wash,spot}=pens(c);
    // Stiff upper collar, padded waist and a band of exposed retroreflector.
    const [rim,tone,shade]=p.cloth;
    paint('M-66 -168 L-24 -184 L22 -158 L39 -107 L-26 -80 L-51 -89 L-75 -126Z',
      wash(-62,-164,-6,-103,'#4e4656','#262433','#140d17'),4);
    paint('M-82 -104 L-72 -135 L-43 -124 L-16 -138 L13 -167 L53 -153 L68 -101 L54 -56 L61 -32 L49 -14 L11 -1 L-43 -10 L-53 -4 L-66 -13 L-75 -36 L-69 -52 L-89 -65Z',
      wash(-32,-144,36,-8,tone,shade,ink),4.8);
    paint('M-81 -129 L-49 -117 L-13 -121 L11 -142 L25 -145 L7 -108 L-34 -80 L-68 -90Z',
      wash(-35,-121,-30,-90,tone,shade,ink),3.7);
    line('M-77 -121 L-51 -111 L-21 -114 L-10 -119 M-42 -81 L-21 -84 L7 -102 M-65 -13 L-45 -12 M29 -50 L42 -47',rim,2.4);
    paint('M-81 -106 L-44 -95 L-13 -99 L4 -105 L10 -64 L-37 -45 L-75 -53 L-86 -68Z',
      wash(-53,-107,-31,-54,gunmetal[1],gunmetal[2],gunmetal[3]),4);
    paint('M-81 -90 L-49 -81 L-12 -85 L6 -91 L5 -78 L-24 -68 L-45 -67 L-79 -73Z',
      wash(-75,-79,4,-83,'#9f3b26','#ffb347','#f5dea6','#b96130'),2.3);
    paint('M-80 -79 L-65 -76 L-60 -67 L-63 -56 L-71 -60 L-69 -72 L-76 -67Z',blood);
    line('M-73 -99 L-46 -91 L-20 -95 M-53 -77 L-47 -76 L-13 -80 M-72 -55 L-69 -49',cream,2.3);
    for(let i=0;i<3;i++){
      const n=-66+i*29;
      c.save();c.translate(n,-29+Math.sin(i*2.7)*3);c.rotate(-.08*i);
      paint('M-15 -28 L9 -30 L14 -9 L10 12 L-12 15 L-17 1Z',
        wash(-14,-19,11,8,tone,shade,'#211d30'),3.1);
      paint('M-16 -29 L11 -30 L14 -20 L6 -11 L-7 -9 L-16 -14Z',tone,2.8);
      line('M-11 -24 L6 -26 M-12 -9 L-9 10',rim,1.8);
      bolt(c,0,-15,2.5);
      c.restore();
    }
    line('M29 -145 L45 -127 L50 -96 M22 -71 L34 -75 M17 -26 L45 -35',tone,2.7);
    spot(-35,-90,2,2,blood);
  }

  function waist(c,p){
    const {paint,line,wash}=pens(c);
    const [top,side,shade,dark]=p.cloth;
    paint('M-52 -14 L-32 -30 L18 -26 L48 -14 L50 11 L30 25 L-9 20 L-25 29 L-49 14Z',
      wash(-29,-22,27,17,top,side,shade,dark),4.5);
    paint('M-56 -19 L-22 -16 L4 -16 L45 -27 L50 -10 L24 -1 L-22 4 L-53 -3Z',shadow,3.8);
    paint('M-40 -21 L-12 -20 L-12 0 L-42 2Z',wash(-34,-19,-25,0,...p.steel),2.6);
    line('M-35 -14 L-19 -15 L-18 -6 L-36 -5',ink,2.8);
    line('M-37 -16 L-25 -17 M-12 7 L8 11 M8 -16 L13 -6 M26 -19 L29 -11',top,2.2);
  }

  function shield(c,worn=0){
    // Draw the left bevel, front sheet, bent right flange and ballistic
    // window in the same orientation as the face of the guard.
    const {paint,line,wash,spot}=pens(c);
    paint('M-54 -85 L-43 -96 L27 -106 L52 -99 L59 -90 L60 75 L43 97 L-28 107 L-50 99 L-58 91Z',
      wash(-62,-60,32,93,'#adbdcb','#4d617b','#171829','#34354a'),4.1);
    paint('M-52 -83 L-42 -93 L24 -103 L37 -95 L41 86 L27 96 L-39 103 L-53 93Z',
      wash(-46,-22,35,3,'#334761','#536782','#344459','#222538'),3.7);
    paint('M-44 -78 L-36 -85 L16 -93 L27 -86 L28 77 L21 87 L-36 94 L-46 85Z',
      wash(-43,-79,19,88,'#576782','#394965','#263045','#1f1f30'),2.8);
    paint('M37 -95 L52 -96 L57 -84 L54 73 L41 91 L35 79Z',
      wash(36,-13,55,-11,'#172337','#415472','#1e2133'),3.1);
    line('M-55 -76 L-46 -91 L27 -101 L41 -96 M-47 -78 L-41 -84 L-19 -88 M42 -84 L43 -21 L41 23 M-55 -56 L-56 -21','#a1b9c9',2.45);
    line('M-43 92 L-26 94 L14 88 M52 -13 L49 45 M22 11 L17 76 M-39 -25 L-38 -19',ink,2.4);
    // Warm sky and the optical edge in the inset glass.
    paint('M-47 -74 L24 -84 L32 -77 L30 -38 L-44 -30 L-49 -37Z',
      wash(-13,-83,-8,-34,'#91a6b0','#243047','#697787'),3.7);
    paint('M-39 -66 L22 -74 L21 -46 L-38 -41Z',
      wash(-21,-71,-18,-41,'#201726','#2f4d65','#57839a','#c98850'),4.8);
    paint('M-35 -56 L-23 -66 L-10 -67 L-29 -44 L-35 -45Z M-18 -44 L1 -67 L12 -70 L-10 -45Z','#b7dae773');
    line('M-35 -44 L4 -48 L17 -51 M-32 -61 L-21 -64 M-15 -54 L-6 -65','#dfefe5',1.8);
    for(const [x,y] of [[-48,-66],[-45,-34],[-52,-1],[-51,38],[-49,85],[29,-91],[32,-45],[32,-4],[34,42],[33,80],[-14,-90],[-12,96]])bolt(c,x,y,2.7);
    paint('M-55 14 L-25 2 L27 7 L37 5 L39 22 L29 23 L-26 18 L-54 31Z',
      wash(-54,18,40,9,'#b7552f','#ffca58','#e99b3a','#9a4f30'),2.2);
    paint('M39 4 L56 -2 L55 15 L39 21Z','#955234',2);
    paint('M-18 -28 L6 -32 L10 -25 L4 -15 L-5 -9 L-14 -14Z','#7594aa',2.4);
    paint('M-10 -22 L1 -25 L-1 -21 L4 -18 L-8 -15 L-5 -20Z',cream);
    line('M-40 14 L-26 8 L6 11 M-38 27 L-19 20 M-11 13 L13 16 M12 24 L16 20','#ffdf81',1.9);
    line('M-25 37 L-37 52 M-21 38 L-30 52 M11 34 L5 41 M12 39 L8 44 M-35 -1 L-31 -8 M16 -33 L20 -35 M-25 81 L-14 74','#70788a',2.25);
    paint('M-17 91 L-8 80 L-5 73 L0 82 L8 65 L12 79 L23 74 L22 83 L15 92Z M2 22 L5 11 L12 8 L8 17 L14 22Z','#662338');
    spot(5,69,2.7,3.8,blood);spot(18,64,1.9,1.7,blood);
    const dents=[[-28,56,4.7],[10,-5,5],[-28,-13,4.1],[12,48,6.6],[-15,22,6],[-6,-49,5],[2,62,7.8]];
    for(let i=0;i<2+2*worn;i++){
      const [x,y,r]=dents[i];c.save();c.translate(x,y);c.rotate(i*2.7);
      spot(0,0,r*1.6,r*1.45,'#0c102079');
      line('M-9 -7 L-3 -4 M3 6 L9 12 M-3 5 L-9 10 M3 -4 L6 -7','#9eaab6',1.8);
      spot(-1,1,r+1,r+1,'#9b95a1');spot(1,-1,r+.6,r+.6,ink);c.restore();
    }
  }
  let loose;
  function looseShield(){
    if(!loose){
      loose=document.createElement('canvas');loose.width=128;loose.height=220;
      const c=loose.getContext('2d');c.translate(64,110);
      shield(c,2);
    }
    return loose;
  }

  function leg(c,p,near){
    const t=p.cloth;
    const {paint,line,wash}=pens(c);
    panel(c,t,
      'M-30 -6 L-18 -24 L11 -27 L30 -12 L32 9 L28 18 L35 35 L23 52 L24 66 L3 79 L-24 68 L-28 46 L-38 40 L-31 34 L-33 18Z',
      'M-27 4 L-8 9 L8 0 L1 7 L12 18 L-2 17 L3 23 L-21 25Z',
      'M-31 27 L-7 32 L9 26 L1 34 L13 41 L-4 40 L-3 49 L-17 44 L-21 37Z',
      'M-26 8 L-16 12 M-30 31 L-19 35 M-25 46 L-18 50',
      'M-21 13 L-5 18 M-15 26 L4 24 M16 -5 L21 6 L21 21',
      'M-19 45 L-4 53 L15 48');
    if(near){
      paint('M-3 -6 L26 -13 L32 -8 L34 24 L16 36 L-2 35 L-9 31Z',
        wash(0,-6,9,38,t[1],t[2],t[3]),3.4);
      paint('M-6 -5 L30 -13 L35 2 L21 13 L-5 10Z',t[1],3.1);
      line('M-2 0 L21 -6 M0 17 L0 27 L8 29 M26 13 L27 23',t[0],1.9);
      bolt(c,15,4,2.7);
    }
    if(!p.heavy)return;
    paint('M-31 39 L-16 42 L3 51 L26 41 L34 46 L25 57 L30 71 L17 61 L8 76 L-3 66 L-21 74 L-18 63 L-32 58Z',
      wash(-16,37,-12,78,t[1],t[2],t[3]),3.6);
    line('M-21 45 L-7 53 L-16 62 M0 59 L13 50 M14 57 L20 52',t[0],2.2);
  }

  function shin(c,p){
    const {paint,line,wash}=pens(c);
    const colors=p.heavy?p.skin:p.cloth;
    panel(c,colors,
      'M-24 -6 L-11 -18 L8 -17 L21 -5 L27 16 L19 38 L19 68 L-16 69 L-19 42 L-29 17Z',
      'M-19 5 L-4 -9 L8 2 L1 22 L12 31 L-4 31 L-11 20 L-17 20Z',
      'M-21 16 L-7 28 L-13 31 L3 40 L-15 42Z',
      'M-23 13 L-18 21 M10 2 L13 16 L10 23',
      'M-14 3 L-8 7 L1 5 M-11 26 L-12 30 L-1 35');
    paint('M-25 30 L-8 37 L25 27 L30 32 L22 48 L27 58 L-14 68 L-23 63 L-21 53 L-29 46Z',
      wash(-21,32,28,45,...p.shoe),3.7);
    line('M-23 36 L-2 43 L16 39 M6 56 L23 51',p.shoe[0],2.6);
    line('M-19 44 L-9 49 L16 45 M-4 54 L24 48',ink,3);
    if(p.heavy){
      line('M-19 23 L-14 17 L-10 14 L-2 25 M3 9 L4 2 M15 25 L18 19',blood,2.5);
      bolt(c,9,46,3.8,cream,'#9b6150');
    }else{
      paint('M-32 -11 L-24 -19 L-4 -26 L15 -14 L13 7 L3 26 L-14 31 L-28 18Z',
        wash(-19,-18,2,24,...gunmetal),4);
      paint('M-29 -6 L-23 -14 L-5 -19 L4 -9 L-1 17 L-13 20 L-24 11Z',
        wash(-21,-14,-4,20,gunmetal[1],gunmetal[2],gunmetal[3]),2.8);
      line('M-25 -5 L-17 -12 L-8 -14 M-20 1 L-11 7',gunmetal[0],2.35);
      bolt(c,-24,14,2.5);bolt(c,4,-9,2.6);
    }
  }

  function fist(c,p,near){
    // Local Y runs from elbow to wrist. The palm faces the shield or
    // wraps around a piece of concrete, not the camera.
    const {paint,line,spot,wash}=pens(c);
    const [rim,tone,shade,dark]=p.heavy?p.skin:issue;
    paint('M-28 1 L-18 -14 L3 -20 L21 -16 L31 6 L26 21 L27 43 L16 60 L-19 57 L-26 41 L-31 31Z',
      wash(-33,23,29,17,dark,shade,tone,rim),4.3);
    paint('M-18 17 L-7 -4 L6 -9 L22 4 L17 2 L23 14 L12 33 L3 28 L0 37 L-4 18 L-11 24Z',
      wash(11,-5,-9,34,rim,tone,shade));
    line('M-21 -2 L-9 -12 M14 -8 L24 1 L27 14 M13 16 L9 23',rim,2.4);
    line('M-22 10 L-19 18 L-21 23 M2 3 L-5 15 L-5 23 M19 16 L21 8',dark,2.4);
    if(p.heavy){
      line('M12 17 L18 21 L13 25 L22 31 M-8 12 L-5 5 L-3 15 M-9 5 L-14 3','#ad7047',2);
      line('M-16 20 L-11 9 L-14 3 M8 -4 L1 8 L5 14 L-2 23',shade,2.65);
      paint('M-32 31 L-7 36 L11 29 L20 19 L30 23 L37 41 L21 59 L5 66 L-21 60 L-30 51Z',
        wash(-28,32,28,48,...steel),3.7);
      line('M-26 39 L-13 48 L3 49 L30 33 M-12 57 L4 60',ink,3.8);
      line('M-29 34 L-15 40 L-6 39 M12 35 L24 25',cream,2.6);
      bolt(c,16,46,5.1,cream,'#b07048');bolt(c,-19,44,4);
    }else{
      paint('M-31 4 L-8 9 L19 -3 L32 4 L26 24 L28 42 L11 56 L-19 56 L-28 43Z',
        wash(-27,31,34,11,ink,gunmetal[2],gunmetal[1],gunmetal[2]),3.4);
      line('M-21 16 L-7 20 L23 8 M-20 27 L-5 31 L24 19 M-16 41 L-1 44 L17 32',ink,4.7);
      line('M-5 17 L18 9 M1 26 L21 17 M-6 39 L7 35',gunmetal[0],2.35);
      bolt(c,-18,47,3.8);
    }
    const colors=p.heavy?p.skin:gunmetal;
    // The top knuckles share a common silhouette with four separately
    // foreshortened fingers curling back under the thumb.
    paint('M-24 52 L-1 45 L23 49 L33 60 L34 78 L19 95 L-9 96 L-28 87 L-35 65Z',
      wash(-6,43,9,92,...colors),4.2);
    paint('M-31 67 L-29 58 L-14 51 L-2 48 L7 53 L19 52 L27 59 L25 64 L13 61 L8 64 L-2 60 L-14 64 L-19 60Z',rim);
    for(let i=0;i<4;i++){
      c.save();c.translate(-22+i*14,71+Math.abs(i-2)*1.5);c.rotate(-.08+i*.065);
      paint('M-8 -3 L-2 -8 L7 -4 L9 4 L8 13 L3 18 L-5 17 L-9 10Z',wash(-1,-6,-2,19,tone,shade,dark),2.6);
      line('M-5 -2 L0 -5 L5 -3',rim,1.9);line('M-1 8 L5 7',dark,1.9);c.restore();
    }
    if(near){
      paint('M-38 66 L-34 51 L-24 44 L-11 46 L-7 58 L4 62 L-1 76 L-13 77 L-21 72 L-28 78Z',
        wash(-33,48,-18,78,rim,tone,shade,dark),3.7);
      line('M-31 59 L-25 51 L-16 51 M-7 65 L-3 65',rim,2.5);
      line('M-21 57 L-19 63 L-10 67 M-27 75 L-30 67',dark,2.2);
    }
    spot(19,63,2.4,2.8,p.heavy?blood:ink);
  }

  function arm(c,p,near){
    const {paint,line,wash}=pens(c);
    const [x,y]=p.elbows[+near];
    const [rim,tone,shade,dark]=p.heavy?p.skin:p.cloth;
    c.rotate(Math.atan2(y,x));c.scale(Math.hypot(x,y)/80,(near?1:-1)*(p.heavy?1.24:.83));
    paint('M-35 -7 Q-36 -30 -13 -37 Q11 -44 30 -28 L47 -28 L63 -19 L84 -20 L96 -8 L93 14 L76 25 L50 25 Q32 35 13 28 L-8 34 L-20 25Z',
      wash(24,-36,27,34,rim,tone,shade,dark),4.4);
    if(p.heavy){
      paint('M16 3 Q42 -37 63 -16 L79 -13 L72 3 L57 13 L36 16 L24 9Z',
        wash(34,-17,44,19,rim,tone,shade),2.8);
      paint('M15 5 L26 15 L39 19 L47 15 L65 16 L43 29 L39 25 L23 27 L8 21Z',shade);
      line('M29 -9 L40 -16 L51 -16 M39 -7 L50 -13 M63 3 L70 -5',rim,2.85);
      line('M42 8 L56 5 L62 1 M23 -19 L33 -13 L29 -1 M63 -23 L60 -14 L70 -10',dark,2.45);
      paint('M-38 -9 L-27 -34 L-12 -41 L19 -42 L32 -28 L45 -19 L26 -20 L29 -6 L15 -10 L19 9 L10 7 L14 25 L5 23 L2 36 L-22 31 L-36 13Z',
        wash(-25,-36,-12,28,...heavy),4.1);
      line('M-32 -19 L-20 -33 L-1 -36 M9 -34 L23 -25 M-11 8 L-17 19',heavy[0],2.8);
      line('M-3 -23 L16 -12 M-20 20 L-11 12 L-5 -4 M3 3 L10 12',heavy[2],3.7);
    }else{
      line('M32 -8 L41 4 L36 19 M49 -15 L59 -11 L66 -17 M52 18 L67 6',dark,3.5);
      paint('M-33 -12 L-26 -34 L-2 -42 L19 -38 L33 -26 L37 -8 L25 23 L2 33 L-24 19Z',
        wash(-28,-26,24,16,...gunmetal),4);
      paint('M-27 -13 L-18 -28 L-4 -34 L20 -29 L29 -17 L10 14 L-4 23 L-18 14Z',
        wash(-8,-33,0,9,gunmetal[1],gunmetal[2],gunmetal[3]),2.8);
      line('M-28 -18 L-19 -30 L-1 -37 M0 -22 L12 -20 L17 -14',rim,2.6);
      bolt(c,21,-24,3.5);bolt(c,-13,15,3.4);
      paint('M39 -22 L51 -25 L55 -10 L50 22 L36 27 L41 3Z',
        wash(33,-20,51,12,'#ffd265','#cb723a','#562932'),2.7);
    }
  }

  const {sin,cos,min,max,PI}=Math;
  const mix=(a,b,u)=>a+(b-a)*u;
  function ease(t){
    t=max(0,min(1,t));
    return t*t*(3-2*t);
  }
  function phase(t,start,end){return ease((t-start)/(end-start));}
  // Local to the animation. All timing comes from the actual enemy state,
  // so hit stop, interruptions, a dash and a reduced frame rate agree.
  function action(rig,z,o,time,w,move,breath,wind,reach,follow,hit){
    const v={x:0,y:0,a:0,neck:0,shrug:0,open:0,weight:0,move,w,breath,wind,reach,follow};
    if(rig.guard){
      v.cover=o.hasArmor!==false&&z?.hasShield!==false&&!z?.shieldLost;
      v.dented=(z?.armor??280)<.53*(z?.maxArmor||280);
      if(v.cover){
        const rushing=z?.shieldBashRush>0;
        const load=z?.shieldBashWindup>0?phase(.48-z.shieldBashWindup,0,.4):
          rushing?1-phase(.42-z.shieldBashRush,0,.15):0;
        const drive=rushing?phase(.42-z.shieldBashRush,0,.12)*phase(z.shieldBashRush,0,.09):0;
        const pushed=z?._bashAt!=null?phase(time-z._bashAt,-.03,.024)*phase(time-z._bashAt,.19,.04):0;
        const exposed=z?.exposedTimer>0?ease(z.exposedTimer/.2)*ease((1.7-z.exposedTimer)/.24):0;
        v.x=3*load-6.1*drive+2.25*pushed-2.7*reach;
        v.y=6.9*load+3.1*drive+3.6*pushed+6*exposed;
        v.a=-.11*load-.255*drive+.12*pushed-.09*exposed;
        v.neck=.09*load+.22*drive-.09*pushed-.085*exposed;
        v.shrug=2*load+2.25*drive;
        v.tilt=-.066+.025*move*sin(w)+.16*load-.18*drive+.23*pushed+.18*hit-.164*reach+.9*exposed;
        v.drive=drive;v.load=load;v.give=pushed+hit;v.open=exposed;
      }else if(z?._shieldAt!=null){
        const freed=time-z._shieldAt;
        const recoil=phase(freed,-.042,.05)*phase(freed,.36,.065);
        v.broken=phase(freed,.3,.001);
        v.a=.146*recoil;v.neck=-.147*recoil;v.x=4.26*recoil;
      }
    }else{
      const cast=z?.castSlab;
      const rock=z?.rockWindup>0;
      const toss=time-max(z?.slabRelease??-Infinity,z?._rockAt??-Infinity);
      const slam=z?.slamWindup>0,release=z?._slamAt!=null?time-z._slamAt:Infinity;
      if(cast||rock||(toss>=0&&toss<.32)){
        const u=cast?min(1,cast.age/cast.span):rock?1-z.rockWindup/.52:1;
        const pull=phase(u,0,.17);
        const lift=phase(u,.16,.68),fling=phase(u,.714,1);
        const settle=cast||rock?0:phase(toss,0,.32);
        const k=1-settle;
        v.lift=lift;v.fling=fling;v.cast=true;v.carry=!!cast;v.rock=rock;
        v.weight=k*pull;
        v.x=k*(-8.4*pull+13*lift-13*fling);
        v.y=k*(20*pull-23*lift+4*fling);
        v.a=k*(-.62*pull+.895*lift-.515*fling);
        v.neck=k*(.28*pull-.485*lift+.37*fling);
        v.shrug=k*(2.5*pull-9.15*lift+3.45*fling);
        v.finish=cast||rock?0:phase(toss,0,.135);
      }else if(slam||release>=0&&release<.345){
        const u=slam?1-z.slamWindup/.48:1;
        const charge=phase(u,.02,.56),drop=phase(u,.58,1);
        const k=slam?1:phase(release,.345,.051);
        v.slam=true;v.drop=drop;v.weight=k*charge;
        v.x=k*(4.7*charge-14*drop);
        v.y=k*(-3*charge+27*drop);
        v.a=k*(.18*charge-.855*drop);
        v.neck=k*(-.27*charge+.54*drop);
        v.shrug=k*(-5*charge+16.8*drop);
      }else{
        v.x=2.7*wind-5.8*reach;
        v.y=2.8*wind+2*reach;
        v.a=.086*wind-.057*reach;
        v.neck=.055*reach;
      }
    }
    return v;
  }

  function joint(v,front,arm,bend){
    const {w,move,wind,reach,breath}=v;
    let a=arm,b=bend;
    if(!v.cover){
      a+=(front?.226:-.54)*(1-.9*move)*(1-wind)*(1-reach);
      b+=(front?.14:-.045)*move;
      a+=(front?-.5:.48)*wind+(front?.17:-.68)*reach;
    }
    if(v.cover&&front){
      // The hidden knuckles stay inside the shield grip even when the
      // shoulder buckles. Elbow flex carries the plate into the chest.
      a=1.29+.062*move*sin(w-.4)+.034*breath-.16*v.load+.31*v.drive-.15*v.give-.35*v.open+.19*reach;
      b=.23+.56*v.load+.13*v.drive+.42*v.give-.22*v.open+.125*reach;
    }else if(v.broken&&front){
      a=mix(a,1.31+.26*sin(v.broken*PI),v.broken);
      b=mix(b,.39,v.broken);
    }else if(v.cast){
      // Sweep below the waist, then out behind the shoulder. The slab
      // clears the crown before the forearm accelerates into the throw.
      const k=v.weight;
      const upper=front?.82-2.95*v.lift-1.42*v.fling-.6*v.finish:-.68+.86*v.lift-.44*v.fling;
      const lower=front?.53-3.13*v.lift-.79*v.fling-1.05*v.finish:-.56+1.50*v.lift-.63*v.fling;
      a=mix(a,upper+(front&&v.finish>0?2*PI:0),k);
      b=mix(b,lower-upper,k);
    }else if(v.slam){
      const k=v.weight,u=v.drop;
      a=mix(a,front?3.53-2.52*u:1.55-2.24*u,k);
      b=mix(b,front?-.31-.08*u:.066-.21*u,k);
    }
    return [a,b];
  }

  // Brace on the actual crown of the rear fist. The heavy torso squats
  // below full arm extension before a ground pound or a slab pickup.
  function stop(rig,arm,bend,ay){
    const [x,y]=rig.elbows[0],edge=rig.pieces.fore0.edge;
    const floor=r=>ay+x*sin(r)+y*cos(r)+global.InkBinding.support(edge,r+bend);
    if(floor(arm)<=0)return arm;
    let lo=arm,hi=arm+.22;
    while(hi<arm+1.85&&floor(hi)>0)hi+=.22;
    for(let i=0;i<9;i++){
      const m=(lo+hi)*.5;
      if(floor(m)>0)lo=m;
      else hi=m;
    }
    return hi;
  }
  function equip(rig,v,z,nodes,scale){
    const fore=nodes.find(p=>p[0]==='fore1');
    if(!fore)return;
    const c=cos(fore[3]),s=sin(fore[3]);
    const ux=rig.hand[0]-rig.elbows[1][0],uy=rig.hand[1]-rig.elbows[1][1];
    const x=fore[1]+ux*c-uy*s,y=fore[2]+ux*s+uy*c;
    if(v.cover){
      const r=v.tilt;
      const ax=x-14*cos(r)+3*sin(r),ay=y-14*sin(r)-3*cos(r);
      nodes.push([v.dented?'scored':'shield',ax,ay,r]);
      nodes.shield=[ax,ay,r];
    }
    if(v.rock)nodes.stone=[x-3,y-5];
    if(v.carry&&z?.castSlab){
      const a=z.castSlab;
      a.handX=z.x-(z.facing||a.dir)*(x-4)*scale;
      a.handY=z.y-(z.jumpZ||0)+(y-7)*scale;
    }
    nodes.knuckles=[x,y];
  }

  function* paint(put,p){
    const t=p.heavy;
    put('head',-98,-119,205,202,t?brow:visor);
    put('jaw',-117,-21,150,99,jaw);
    if(!t){
      put('glass',-93,-37,145,111,glass);
      // A scuffed face, then a perforated face. Both share one collision
      // volume, the second is also the loose projectile after a break.
      put('shield',-64,-110,128,222,c=>shield(c,0));
      put('scored',-64,-110,128,222,c=>shield(c,2));
    }
    yield;
    put('coat',-119,-204,218,228,t?vest:uniform,t?1.16:1,t?1.065:1);
    put('waist',-67,-36,131,75,waist);
    for(let i=0;i<2;i++){
      const side=!!i;
      put('sleeve'+i,-115,-62,224,174,c=>arm(c,p,side));
      const [x,y]=p.elbows[i];
      const dx=side?p.grasp[0]-x:t?-73:-61,dy=side?p.grasp[1]-y:8;
      put('fore'+i,-117,-61,186,178,c=>{
        c.rotate(Math.atan2(-dx,dy));c.scale((side?1:.92)*(t?1.19:.73),Math.hypot(dx,dy)/70);
        fist(c,p,side);
      });
      put('thigh'+i,-48,-32,94,122,c=>leg(c,p,side),t?1.22:.9,p.upper/64);
      put('shin'+i,-41,-34,86,114,shin,t?1.25:.92,p.lower/61);
      yield;
    }
    put('shoe1',-85,-37,131,87,boot,t?1.23:.96);
    return {guard:!t,brute:t};
  }

  register('riot',{
    paint,home:[19,-137],eye:[-68,-172],hip:3.47,drop:1.75,stride:121,cheek:-1.355,
    shoulders:[[-66,-99],[29,-111]],elbows:[[-52,36],[40,50]],grasp:[48,126],chin:[24,32],
    upper:59,lower:56,skin:patrol,cloth:issue,steel:gunmetal,cap:true,
    shoe:['#9fa0a8','#585367','#2b2538','#15111c'],capacity:16
  });
  register('tank',{
    paint,heavy:true,home:[16,-157],eye:[-70,-205],hip:6.5,drop:2.5,stride:115,cheek:-1.596,
    shoulders:[[-86,-119],[54,-133]],elbows:[[-68,54],[66,62]],grasp:[70,141],chin:[31,37],
    upper:69,lower:66,skin:zed,cloth:['#8e98a5','#546071','#383545','#1e1627'],steel,
    strip:heavy,shoe:['#dfc494','#97583a','#6a3835','#2a1c2a'],cap:true
  });
  global.Vanguard={looseShield,action,joint,equip,stop};
})(window);