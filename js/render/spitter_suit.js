// The chemist carries a glass reservoir on a leather yoke. The neck turns
// on the brass collar, the jaw opens underneath it, and the same painted
// mouth is the launch point used by Spitter.launch.
(function(global){
  'use strict';
  const {register,bolt,unit,pens,boot}=global.PatrolGear;
  const ink='#170f20',shadow='#30203c',blood='#832c34',cream='#ffedbb',white='#ffffed';
  const lime='#c8ff23',lemon='#fff890',green='#60930f';
  const steel=['#fcf3d9','#9095b3','#454467','#231526'];
  const skin=['#ffe59e','#c3c96e','#778348','#443345'];
  const slick=['#ffe073','#ff9b24','#d04927','#602038'];
  const oil=['#ffa957','#9c5248','#4d2b42','#24152c'];
  const cloth=['#bd8a61','#825044','#522e46','#261934'];

  function visor(c,x,y,k,a){
    const {paint,line,spot,g}=pens(c);
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);
    spot(0,0,29,25,ink);spot(0,-1,24,20,g(-14,-18,14,20,'#ffdea2','#a3acbb','#4c405b','#677899'));
    spot(0,0,20,17,ink);spot(-1,-1,17,14,g(0,-17,0,14,'#1c203c','#356399','#63c7e9','#4f7ca4'));
    paint('M-16 -5 Q-12 -17 -1 -15 L-14 3Z M-5 8 L6 -12 L11 -9 L4 4Z M8 6 L14 -3 L14 0Z','#ddf6f7');
    line('M-23 -5 Q-21 -23 -1 -21',lemon,4.6);
    c.restore();
  }
  function head(c){
    const {paint,line,spot,g}=pens(c);
    paint('M-71 -52 L-85 -75 L-66 -99 L-34 -107 L-36 -123 L-20 -114 L-16 -127 L1 -117 Q13 -124 26 -120 L18 -112 Q31 -112 44 -103 L33 -103 Q52 -93 55 -84 L44 -85 Q61 -73 61 -55 L49 -60 L53 -39 L40 -44 L45 -24 L20 -26 L3 -3Z',g(-17,-118,23,-54,'#e43f2a','#723044','#391f37','#1e132a'),5.9);
    paint('M-31 -112 L-21 -111 L-14 -122 L1 -112 L17 -119 L9 -109 L31 -106 L18 -103 L45 -90 L20 -91 L41 -78 L14 -82 L-12 -90Z','#ad5340');
    paint('M-22 -110 L-15 -124 L-8 -116 L13 -118 L5 -108 L-9 -111 L-17 -103Z',slick[0]);
    paint('M-91 -63 Q-87 -97 -41 -97 L10 -83 L24 -56 L15 -18 Q10 26 -36 23 L-56 17 L-67 4 L-87 -1 L-96 -12 L-84 -23 L-103 -40Z',g(-64,-94,-29,24,'#fee2a1','#c4b961','#b7b861','#645b50'),5.9);
    paint('M-76 -67 L-50 -86 L-64 -77 L-29 -84 L0 -66 L13 -46 L-7 -59 L-24 -69 L-52 -68 L-67 -60 L-72 -51 L-85 -53Z',skin[0]);
    paint('M-36 -55 L9 -66 L18 -44 L-1 -34 L-8 -16 L-27 -9 L-44 12 L-55 12 L-71 -2 L-80 -9 L-56 -17 L-35 -19Z',g(-37,-61,-19,9,'#43283e','#77554b','#68653e','#47433f'));
    paint('M-58 -8 L-36 -11 L-24 -22 L-11 -26 L-37 -2 L-50 7Z',skin[0]);
    paint('M-38 -96 L24 -96 L39 -75 L45 -52 L-14 -64Z',g(-2,-89,-1,-64,...oil),5.7);
    paint('M-20 -83 L24 -83 L37 -59 L-18 -69Z',oil[2]);
    paint('M6 -44 Q17 -69 35 -56 Q48 -46 34 -29 L11 -20 L1 -30Z',g(22,-60,32,-23,...skin),5.8);
    line('M9 -44 Q27 -63 33 -44 L23 -38 L16 -42 L12 -32',skin[3],5.4);
    line('M9 -46 Q19 -61 31 -55 M-42 9 Q-20 1 -12 -15',skin[0],3.9);
    line('M-28 4 Q-16 -1 -13 -9 M-2 -17 L-8 -11','#504542',2.8);
    bolt(c,15,-26,5.6,cream,steel[2]);
    // The asymmetric eyes leave a clear profile next to the twins
    // of the lineman's goggles and the green mask on the chem suit.
    function eye(x,y,s,r){
      c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);
      spot(-1,1,35.6,36.8,blood);
      spot(-2,0,34,35.2,ink);
      spot(-2,-1,28,30.4,g(2,-31,-12,28,'#74223b','#fa6e18','#ffd22c','#ff8313'));
      spot(-4,-2,25,26.8,g(-4,-26,-4,25,'#ffc125','#fff99c','#ffbc24'));
      spot(-8,-3,19.5,23.4,g(-21,-9,12,16,'#fffefa','#fff2c2','#ffe25b'));
      line('M-17 20 Q0 32 19 13','#fff494',2.2);
      spot(-14,1,5.6,8.2,ink);spot(-15,-2,1.8,1.8,white);
      spot(4,-14,5,3.8,white);
      c.restore();
    }
    eye(-93,-40,.54,-.22);
    eye(-47,-46,1.06,-.14);
    paint('M-75 -40 L-74 -23 L-69 -20 L-74 -10 L-96 -13 L-97 -20 L-87 -25Z',g(-87,-29,-79,-11,...skin),3.7);
    spot(-91,-19,3.8,4,ink);spot(-80,-18,3.9,5.1,ink);
    paint('M-95 -6 L-83 -12 L-65 -7 L-50 6 L-64 8 L-73 1 L-87 5Z',blood,4);
    paint('M-91 -7 L-83 -10 L-75 -6 L-90 -4Z',skin[0]);
    paint('M-5 -81 L13 -92 L27 -80 L16 -63 L-7 -67Z',oil[2],4.7);
    bolt(c,10,-75,6);
    visor(c,-78,-86,.77,-.7);
    visor(c,-35,-101,1.11,-.19);
  }
  function jaw(c){
    const {paint,g}=pens(c);
    paint('M-57 7 L-47 4 L-38 2 L-31 6 L-21 -4 L-8 -4 L2 2 L-8 22 Q-26 44 -39 42 Q-54 42 -50 19 L-61 16Z',g(-39,13,-21,36,...skin),5);
    paint('M-43 38 L-14 17 L-6 7 L-5 17 L-21 32Z',skin[2]);
    paint('M-59 8 L-51 1 L-41 0 L-21 7 L-36 14 L-50 17 L-60 13Z',ink,3.6);
    paint('M-58 5 L-50 1 L-47 10 L-44 2 L-39 2 L-40 8 L-49 12 L-56 11Z',cream,2.4);
    paint('M-54 15 L-41 14 L-36 9 L-26 12 L-43 20 L-55 20Z',blood,3.7);
    paint('M-49 24 L-37 23 L-43 27 L-40 35 L-47 30Z',skin[0]);
  }
  function drop(c){
    const {paint,line,g}=pens(c);
    paint('M-8 4 L-3 -3 L9 1 Q2 14 4 24 L8 35 Q5 43 -2 41 Q-11 38 -5 28 L-3 17Z',
      g(-7,1,6,3,lemon,lime,green,'#33601a'),2.85,'#273114');
    line('M-3 6 L-4 9 M-1 31 L-3 35',white,2.25);
  }

  function bottle(c,n){
    const {paint,line,wash,spot,g}=pens(c);
    // Highlight and rim stay fixed to the glass while the liquid rises
    // towards the stopper and tilts on the release.
    c.rotate(-.27);
    paint('M-51 -49 Q-49 -69 -26 -74 L25 -74 Q51 -71 52 -48 L53 43 Q54 69 37 75 L-34 75 Q-52 67 -52 47Z',
      g(-52,-25,54,-20,'#d4f1b6','#a6d699','#567565','#263343','#20283a','#658481'),5.9);
    line('M-39 -49 L-39 49 M41 -48 L41 54','#a3e9af',6);
    const side=n===5;
    if(side){c.save();c.rotate(-Math.PI/2);c.scale(1.33,.79);n=4;}
    const y=[6,-14,-32,-44,-13][n],d=side?0:[2,-4,-1,5,13][n];
    if(side){c.beginPath();c.roundRect(-48,-54,96,108,14);c.clip();}
    const liquid=g(-46,0,45,0,lemon,lime,'#94d70c','#487a12','#82b915');
    paint('M-45 '+(y-d)+'Q-17 '+(y+12)+' 42 '+(y+d)+'L46 43 Q46 64 28 68 L-28 68 Q-47 65 -46 41Z',liquid);
    c.save();c.translate(-1,y);c.rotate(d/44);
    spot(0,0,43.8,9.3,g(-41,1,43,3,'#fcffa3','#e5ff51','#82ce0b'));
    line('M-39 2 Q-6 15 34 4','#79bc0e',2.5);
    line('M-42 -2 Q-25 -14 11 -9 M19 -8 L34 -5',white,3);
    c.restore();
    for(let i=0;i<4;i++){
      const x=-29+((i*37+7)%61),v=y+((31*i+9+n*17)%(46-y)),r=i%3*2.9+4.4;
      spot(x,v,r+1.6,r+1,'#7db708');
      spot(x,v,r,r,lemon);spot(x-r*.36,v-r*.27,r*.41,r*.38,white);
    }
    if(side)c.restore();
    line('M-42 -44 L-42 -29 M-41 -17 L-42 17 M-43 30 L-41 37 M40 24 L39 39',white,3.8);
    line('M-41 -50 Q-39 -67 -9 -66 M9 -64 L26 -63',cream,4.1);
    paint('M-35 -56 Q-30 -63 -24 -62 L-21 56 L-28 59Z M18 -64 Q34 -63 37 -48 L36 48 L29 56Z','#c5f8ee35');
    line('M18 -60 L29 -54 L31 -47 M32 -40 L33 -34 M-25 -56 L-23 -37 M-22 -8 L-22 8','#eaffffe0',3);
    line('M-33 60 Q-6 69 29 60','#c7fb88',3.3);
    for(const k of [-22,36]){
      c.save();c.translate(0,k);
      paint('M-54 -9 Q-5 -2 53 -10 L57 8 Q0 20 -53 9Z',g(-46,-2,56,1,...oil,oil[2]),5.4);
      line('M-49 -5 L-28 -3 M8 -3 L37 -5',oil[0],2.65);
      bolt(c,11,3,4.6);bolt(c,36,1,2.7);
      c.restore();
    }
    paint('M-25 -86 L23 -86 L27 -76 L20 -70 L-25 -71 L-29 -77Z',wash(-23,-85,22,-76,...steel),4.8);
    paint('M-34 -94 L-24 -99 L22 -99 L33 -94 L31 -81 L-31 -81Z',wash(-32,-95,30,-87,...oil),5.8);
    line('M-26 -92 L-12 -94 M-8 -94 L-4 -94 M16 -82 L24 -84',cream,2.3);
    paint('M-28 72 L28 72 L18 81 L-12 81Z',wash(-23,78,16,75,...steel),4.5);
  }

  function coat(c){
    const {paint,line,spot,g}=pens(c);
    paint('M-31 -149 L26 -141 L34 -116 L51 -78 L50 -58 L57 -22 L43 1 L27 -3 L23 14 L-1 6 L-9 -10 L-26 7 L-29 -2 L-43 5 L-46 -15 L-57 -8 L-51 -49 L-60 -89 L-71 -100Z',g(-37,-83,9,10,'#ffc835','#ffb022','#e7731e','#882232'),5.8);
    paint('M-7 -26 Q19 -27 43 -49 L31 -28 L50 -32 L42 -19 L26 -13 L23 -3 L7 -12 L0 -10Z','#9c2c32');
    line('M-49 -38 Q-42 -52 -47 -68 M3 -19 L27 -22 M32 -26 L41 -31',slick[0],3.1);
    paint('M-35 -114 L-16 -84 L-16 -58 L-2 -40 L-19 -41 L-13 -21 L-2 2 L-9 -7 L-21 1 L-32 -36 L-42 -97Z',shadow,4.2);
    paint('M-59 -111 L-47 -78 L-43 -37 L-50 -19 L-47 -52Z',slick[0]);
    paint('M-68 -113 L-27 -143 L23 -132 L41 -102 L18 -106 L-9 -71 L-32 -95 L-46 -82Z',g(-51,-98,-9,-81,...slick),5.7);
    paint('M-62 -111 L-30 -117 L-47 -89Z',slick[0]);
    paint('M-57 -123 L-34 -153 L26 -137 L39 -119 L18 -120 L-30 -105Z',oil[2],4.7);
    paint('M-5 -127 L28 -147 L58 -147 L76 -123 L73 -37 L40 -27 L-7 -61Z',oil[2],6.1);
    paint('M0 -124 L30 -144 L60 -142 L73 -111 L50 -125 L34 -101 L8 -67Z',oil[1]);
    paint('M-21 -111 L27 -130 L41 -114 L-10 -93 L-2 -38 L33 -42 L39 -30 L-19 -25 L-27 -88Z',g(-13,-91,3,-30,...oil),5.3);
    line('M-22 -100 L-13 -104 M-22 -92 L-15 -51 M-15 -32 L6 -36',oil[0],4);
    paint('M-26 -81 L-5 -86 L1 -67 L-20 -61Z',g(-18,-83,-7,-66,...steel),4.5);
    paint('M-21 -76 L-9 -80 L-5 -70 L-17 -67Z',oil[3]);
    // The ridged hose runs from the ear fitting to the tank.
    const wire='M-11 -141 Q21 -116 42 -178 L76 -181';
    line(wire,ink,23);line(wire,steel[2],14);line(wire,steel[1],6.6);
    for(let i=0;i<5;i++){
      const f=i/5,x=(1-f)*(1-f)*-11+2*f*(1-f)*21+f*f*42;
      const y=(1-f)*(1-f)*-141+2*f*(1-f)*-116+f*f*-178;
      c.save();c.translate(x,y);c.rotate(Math.atan2(25-87*f,32-11*f));
      line('M0 -7 L0 7',ink,4.8);line('M3 -6 L3 -1',steel[0],3);c.restore();
    }
    spot(62,-182,18,18,ink);spot(62,-183,14,14,oil[1]);
    bolt(c,61,-183,8);
  }

  function sleeve(c,p,i){
    const {paint,g}=pens(c);
    const [x,y]=p.elbows[i];
    c.rotate(Math.atan2(y,x));c.scale(Math.hypot(x,y)/63,i?1:-.89);
    paint('M-28 3 Q-19 -37 18 -25 L43 -21 Q76 -32 77 5 Q76 25 43 19 Q15 34 -10 26 Q-29 21 -28 3Z',g(0,-24,18,31,...slick),6.4);
    paint('M-23 5 L-5 10 L-10 3 L15 9 L22 -2 L35 0 L58 12 L72 9 L68 18 L46 13 L34 21 L4 25Z',g(12,2,4,22,slick[2],slick[3]));
    paint('M-23 4 Q-16 -30 20 -21 L45 -19 L11 -14 L-10 -10Z',slick[0]);
    paint('M-12 -7 L5 -15 L20 -6 L15 8 L1 14 L-11 8Z',g(-7,-11,11,11,...oil),4.3);
    paint('M-7 -2 L4 -10 L13 -5 L8 0 L4 -4 L-7 5Z',lemon);
  }
  function glove(c,p,i){
    const {paint,spot,g}=pens(c);
    if(i)c.rotate(.04);
    global.DockSuit.forearm(c,0,p,!!i);
    if(!i)return;
    paint('M-21 -10 L-7 -16 Q23 -21 24 1 L18 9 L21 18 L14 26 L20 37 L11 48 L4 39 L1 46 L-7 37 L-19 41 L-17 26 L-24 13Z',g(16,-8,-16,28,...slick),5.7);
    paint('M-15 -2 L-2 -9 L-9 12 L0 18 L-2 10 L11 14 L6 24 L16 37 L3 34 L-15 33 L-12 21 L-19 14Z',g(-10,-9,2,35,slick[2],slick[3]));
    paint('M11 -12 L19 -1 L15 11 L9 1 L5 -10Z',slick[0]);
    spot(-11,46,5.8,5.5,green);spot(-11,43,3.7,3.3,lime);
  }

  function* paint(put,p){
    const {trousers,shin,waist}=global.HazardCrew;
    put('head',-121,-139,194,173,head);
    put('jaw',-68,-12,83,60,jaw);
    put('drop',-14,-9,28,58,drop);
    yield;
    put('coat',-80,-216,171,242,coat);
    put('waist',-57,-35,108,76,waist);
    yield;
    for(let i=0;i<6;i++){
      put('bottle'+(i+1),-84,-120,168,218,c=>bottle(c,i));
      if(i%2)yield;
    }
    for(let i=0;i<2;i++){
      put('sleeve'+i,-87,-41,179,128,c=>sleeve(c,p,i));
      put('fore'+i,-103,-43,198,195,c=>glove(c,p,i));
      put('thigh'+i,-40,-27,80,113,trousers,.98,p.upper/61);
      put('shin'+i,-42,-26,85,105,shin,.98,p.lower/61);
      yield;
    }
    put('shoe1',-85,-37,131,87,boot,.91,1.12);
    return {lips:[-157*scale,8*scale],tank:[152*scale,-331*scale],reservoir:true};
  }

  // Keep the original mouth position and two attack arcs all the way
  // through the telegraph, even on the first frame after a turn.
  const scale=146/816;
  register('spitter',{
    paint,home:[7*scale/unit,-290*scale/unit],eye:[-62*scale/unit,-278*scale/unit],
    hip:2.65,drop:2.25,stride:120,cheek:-1.47,width:728,
    shoulders:[[-40,-91],[37,-104]],elbows:[[-49,34],[28,50]],grasp:[42,110],
    chin:[-56*scale/unit,-5*scale/unit],upper:57.6,lower:60,face:skin,cloth,strip:slick,steel,shoe:oil,cap:false
  });
})(window);
