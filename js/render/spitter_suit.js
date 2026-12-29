// The chemist carries a glass reservoir on a leather yoke. The neck turns
// on the brass collar, the jaw opens underneath it, and the same painted
// mouth is the launch point used by Spitter.launch.
(function(global){
  'use strict';
  const {register,bolt,unit,pens,boot}=global.PatrolGear;
  const ink='#170f1d',shadow='#302034',blood='#832c34',cream='#ffedbb',white='#ffffed';
  const lime='#dafe31',lemon='#fff890',green='#60930f';
  const steel=['#fcf3d9','#919b98','#4e4959','#231526'];
  const skin=['#e6dc93','#b2ac68','#797049','#493440'];
  const slick=['#ffe482','#f1a025','#a64925','#502036'];
  const oil=['#d9b171','#836145','#492c37','#221528'];
  const cloth=['#bd965f','#73503c','#442b35','#24182a'];

  function visor(c,x,y,k,a){
    const {paint,line,wash,spot}=pens(c);
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);
    spot(0,0,29,25,ink);
    spot(1,-2,25,21,wash(-13,-21,8,19,...oil));
    spot(-1,-6,23,20,ink);
    spot(-1,-7,19,16,wash(2,-23,-10,11,white,'#9cced5','#627595','#452f4a'));
    line('M-16 -11 L-5 -19 M-17 -3 L1 -17 M-12 12 L-3 15 M3 -24 L11 -22',cream,2.4);
    if(k>1){
      paint('M6 -24 L3 -9 L19 -7 L5 -3 L0 10 L-4 -1 L-14 -1 L-1 -8Z','#322536');
      line('M-2 -17 L-2 -9 L-7 -4 M11 -7 L3 -7 L0 -1',white,1.3);
    }
    c.restore();
  }

  function head(c){
    const {paint,line,wash,spot}=pens(c);
    paint('M-73 -55 L-84 -76 L-66 -99 L-34 -107 L-36 -123 L-20 -114 L-16 -127 L1 -117 L23 -122 L18 -112 L41 -105 L33 -103 L55 -84 L44 -85 L61 -55 L49 -60 L53 -39 L40 -44 L45 -24 L20 -26 L3 -3Z',
      wash(-16,-124,34,-50,'#c7ae83','#846344','#503444','#261627'),4.6);
    paint('M-28 -99 L-4 -112 L-17 -96 L18 -106 L4 -93 L38 -96 L23 -84 L43 -78 L12 -76 L39 -53 L26 -51 L40 -30 L9 -52Z','#493043');
    line('M-15 -117 L-5 -110 M2 -110 L10 -115 M24 -107 L34 -104 M18 -92 L35 -91 M39 -82 L52 -66','#efd0a4',2.45);
    line('M15 -99 L23 -105 M34 -84 L43 -79 M22 -71 L34 -65',ink,2.6);
    paint('M-91 -63 Q-87 -97 -41 -97 L10 -83 L24 -56 L15 -18 L8 0 L-5 14 L-36 23 L-56 17 L-67 4 L-87 -1 L-96 -12 L-84 -23 L-103 -40Z',
      wash(-48,-81,7,8,...skin),4.4);
    paint('M-76 -67 L-50 -86 L-64 -77 L-29 -84 L0 -66 L13 -46 L-7 -59 L-24 -69 L-52 -68 L-67 -60 L-72 -51 L-85 -53Z','#fff2ab');
    paint('M-36 -55 L9 -66 L18 -44 L-1 -34 L-8 -16 L-27 -9 L-44 12 L-55 12 L-71 -2 L-80 -9 L-56 -17 L-35 -19Z','#706044');
    paint('M-59 -15 L-43 -17 L-23 -36 L-9 -32 L-20 -23 L-12 -20 L-36 -10 L-46 6 L-60 -3Z',skin[0]);
    line('M-45 0 L-42 -10 L-36 -11 M-27 -8 L-21 -10 M-86 -58 L-77 -67',cream,2.35);
    line('M-15 -17 L-11 -9 L-19 -5 L-22 4 M-23 -23 L-22 -16 L-5 -20 M-48 -17 L-44 -11 L-38 -19',blood,2.65);
    paint('M-38 -96 L24 -96 L39 -75 L45 -52 L-14 -64Z',wash(-6,-94,3,-50,...oil),3.7);
    line('M-11 -85 L20 -87 L31 -74 M32 -59 L40 -57',oil[0],2.65);
    paint('M8 -49 Q19 -69 35 -56 Q48 -46 34 -29 L11 -20 L2 -30Z',wash(21,-57,8,-33,...skin),3.9);
    line('M11 -44 Q29 -63 33 -44 L23 -38 L16 -42 L12 -32',skin[3],3.7);
    bolt(c,15,-26,4.2,cream,steel[2]);
    // The asymmetric eyes leave a clear profile next to the twins
    // of the lineman's goggles and the green mask on the chem suit.
    function eye(x,y,s,r){
      c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);
      paint('M-30 4 Q-34 -26 -7 -34 Q20 -41 31 -15 Q43 12 20 29 Q-6 44 -26 22Z',
        wash(-21,-37,24,24,'#675d3c',blood,'#783132',ink),4);
      spot(-1,0,29.3,30.7,ink);
      spot(-2,-1,26.8,27.7,wash(-13,-26,9,23,'#cb3c18','#ffbf23','#fff46a','#ffecb3'));
      spot(-14,1,6.1,7.7,ink);spot(-15,-1,2.5,2.5,white);
      spot(4,-14,8,6,white);spot(-4,-8,2.6,2.8,lemon);
      line('M17 16 L11 22 M-20 11 L-18 17',lemon,2.5);
      c.restore();
    }
    eye(-93,-40,.54,-.22);
    eye(-47,-46,1.08,-.14);
    paint('M-75 -40 L-74 -23 L-69 -20 L-74 -10 L-96 -13 L-97 -20 L-87 -25Z',wash(-93,-30,-66,-16,skin[0],skin[1],skin[2]),2.35);
    spot(-91,-19,3.8,4,ink);spot(-80,-18,3.9,5.1,ink);
    paint('M-95 -6 L-83 -12 L-65 -7 L-50 6 L-64 8 L-73 1 L-87 5Z',blood,2.65);
    line('M-93 -6 L-82 -9 L-73 -6','#f4ac74',2);
    paint('M-5 -81 L13 -92 L27 -80 L16 -63 L-7 -67Z',oil[2],3.5);
    bolt(c,10,-75,5.2);
    visor(c,-78,-86,.77,-.7);
    visor(c,-35,-101,1.11,-.19);
  }
  function jaw(c){
    const {paint,line,wash}=pens(c);
    paint('M-57 7 L-47 4 L-38 2 L-31 6 L-21 -4 L-8 -4 L2 2 L-8 22 L-24 37 L-39 42 L-49 37 L-52 29 L-50 19 L-61 16Z',
      wash(-39,12,-24,42,...skin),3.55);
    paint('M-59 8 L-51 1 L-41 0 L-21 7 L-36 14 L-50 17 L-60 13Z',ink,1.8);
    paint('M-58 5 L-50 1 L-47 10 L-44 2 L-39 2 L-40 8 L-49 12 L-56 11Z',cream,1.7);
    paint('M-54 15 L-41 14 L-36 9 L-26 12 L-43 20 L-55 20Z',blood,2.1);
    line('M-47 24 L-45 31 L-38 35 M-25 24 L-15 18',cream,2.3);
    line('M-20 6 L-9 13 M-33 27 L-24 23',skin[3],2.1);
  }
  function drop(c){
    const {paint,line,wash}=pens(c);
    paint('M-8 4 L-3 -3 L9 1 Q2 14 4 24 L8 35 Q5 43 -2 41 Q-11 38 -5 28 L-3 17Z',
      wash(-7,1,6,3,lemon,lime,green),2.85,'#273114');
    line('M-3 6 L-4 9 M-1 31 L-3 35',white,2.25);
  }

  function bottle(c,n){
    const {paint,line,wash,spot}=pens(c);
    // Highlight and rim stay fixed to the glass while the liquid rises
    // towards the stopper and tilts on the release.
    c.rotate(-.27);
    paint('M-51 -49 Q-49 -69 -26 -74 L25 -74 Q51 -71 52 -48 L53 43 Q54 69 37 75 L-34 75 Q-52 67 -52 47Z',
      wash(-52,-25,54,-8,'#d4f1b6','#567565','#263343','#658481'),4.6);
    line('M-39 -49 L-39 49 M41 -48 L41 54','#a3e9af',6);
    const side=n===5;
    if(side){c.save();c.rotate(-Math.PI/2);c.scale(1.33,.79);n=4;}
    const y=[6,-14,-32,-44,-13][n],d=side?0:[2,-4,-1,5,13][n];
    if(side){c.beginPath();c.roundRect(-48,-54,96,108,14);c.clip();}
    const g=c.createLinearGradient(-46,0,45,0);
    g.addColorStop(0,lemon);g.addColorStop(.24,lime);g.addColorStop(.61,'#94d70c');g.addColorStop(1,'#55830b');
    paint('M-45 '+(y-d)+'Q-17 '+(y+12)+' 42 '+(y+d)+'L46 43 Q46 64 28 68 L-28 68 Q-47 65 -46 41Z',g);
    c.save();c.translate(-1,y);c.rotate(d/44);
    spot(0,0,43.8,9.3,'#e1ff49');
    line('M-42 -2 Q-25 -14 11 -9 M19 -8 L34 -5',white,3);
    c.restore();
    for(let i=0;i<6;i++){
      const x=-29+((i*37+7)%61),v=y+((31*i+9+n*17)%(46-y)),r=i%3*2.7+3.1;
      spot(x,v,r+1.6,r+1,'#7db708');
      spot(x,v,r,r,lemon);spot(x-r*.36,v-r*.27,r*.41,r*.38,white);
    }
    if(side)c.restore();
    line('M-42 -44 L-42 -29 M-41 -17 L-42 17 M-43 30 L-41 37 M40 24 L39 39',white,3.8);
    line('M-41 -50 Q-39 -67 -9 -66 M9 -64 L26 -63',cream,4.1);
    for(const k of [-22,36]){
      c.save();c.translate(0,k);
      paint('M-54 -9 Q-5 -2 53 -10 L57 8 Q0 20 -53 9Z',wash(-46,-2,56,1,...oil),3.7);
      line('M-49 -5 L-28 -3 M8 -3 L37 -5',oil[0],2.65);
      bolt(c,11,3,4.6);bolt(c,36,1,2.7);
      c.restore();
    }
    paint('M-25 -91 L23 -91 L27 -76 L20 -70 L-25 -71 L-29 -77Z',wash(-23,-88,22,-81,...steel),3.2);
    paint('M-34 -99 L-24 -104 L22 -104 L33 -99 L31 -86 L-31 -86Z',wash(-32,-100,30,-92,...oil),3.8);
    line('M-26 -97 L-12 -99 M-8 -99 L-4 -99 M16 -87 L24 -89',cream,2.3);
    paint('M-28 72 L28 72 L18 84 L-12 84Z',wash(-23,78,16,75,...steel),3.6);
  }

  function coat(c){
    const {paint,line,wash,spot}=pens(c);
    paint('M-31 -149 L26 -141 L34 -116 L51 -78 L50 -58 L57 -22 L43 1 L27 -3 L23 14 L-1 6 L-9 -10 L-26 7 L-29 -2 L-43 5 L-46 -15 L-57 -8 L-51 -49 L-60 -89 L-71 -100Z',
      wash(-52,-47,34,-63,...slick),4.4);
    paint('M-35 -114 L-16 -84 L-16 -58 L-2 -40 L-19 -41 L-13 -21 L-2 2 L-9 -7 L-21 1 L-32 -36 L-42 -97Z',shadow,3.5);
    line('M-27 -90 L-19 -62 L-21 -48 L-12 -44 M-53 -31 L-37 -21 M-45 -44 L-48 -57 M-2 -11 L19 -22 L5 -24 M-41 -70 L-46 -81',slick[0],2.8);
    line('M-38 -49 L-38 -31 L-33 -22 M-48 -13 L-43 -27 M-13 -67 L-1 -51 L-10 -52 M-8 -40 L5 -31',slick[3],2.75);
    paint('M-68 -113 L-27 -143 L23 -132 L41 -102 L18 -106 L-9 -71 L-32 -95 L-46 -82Z',wash(-61,-101,1,-100,...slick),3.6);
    paint('M-57 -123 L-34 -153 L26 -137 L39 -119 L18 -120 L-30 -105Z',wash(-40,-109,6,-149,...oil),4);
    paint('M-5 -127 L28 -147 L58 -147 L76 -123 L73 -37 L40 -27 L-7 -61Z',
      wash(-5,-123,64,-53,...oil),3.8);
    line('M34 -138 L59 -138 L65 -118 M55 -72 L52 -45 L41 -40',oil[0],2.9);
    paint('M-21 -111 L27 -130 L41 -114 L-10 -93 L-2 -38 L33 -42 L39 -30 L-19 -25 L-27 -88Z',
      wash(-26,-98,30,-94,...oil),3.2);
    line('M-22 -100 L-13 -104 M-22 -92 L-15 -51 M-15 -32 L6 -36',oil[0],2.4);
    paint('M-26 -81 L-5 -86 L1 -67 L-20 -61Z',steel[1],3);
    paint('M-21 -76 L-9 -80 L-5 -70 L-17 -67Z',oil[3]);
    line('M-21 -78 L-11 -82 M-14 -73 L-7 -75',cream,2.15);
    // The ridged hose runs from the ear fitting to the tank.
    const wire='M-11 -141 Q21 -116 42 -178 L76 -181';
    line(wire,ink,21);line(wire,steel[2],14);line(wire,steel[1],6.6);
    for(let i=0;i<8;i++){
      const f=i/8,x=(1-f)*(1-f)*-11+2*f*(1-f)*21+f*f*42;
      const y=(1-f)*(1-f)*-141+2*f*(1-f)*-116+f*f*-178;
      c.save();c.translate(x,y);c.rotate(Math.atan2(25-87*f,32-11*f));
      line('M0 -7 L0 7',ink,3.1);line('M3 -6 L3 -1',steel[0],2);c.restore();
    }
    spot(62,-182,18,18,ink);spot(62,-183,15,14,wash(56,-197,76,-175,...oil));
    bolt(c,61,-183,8);
  }

  function sleeve(c,p,i){
    const {paint,line,wash}=pens(c);
    const [x,y]=p.elbows[i];
    c.rotate(Math.atan2(y,x));c.scale(Math.hypot(x,y)/63,i?1:-.88);
    paint('M-28 1 L-19 -21 L-4 -28 L15 -25 L23 -19 L31 -20 L34 -15 L59 -23 L72 -16 L79 -1 L70 12 L60 19 L45 17 L42 21 L27 17 L23 21 L8 26 L-12 20Z',
      wash(-16,-23,-9,25,...slick),4.3);
    paint('M-11 0 L5 -6 L15 -3 L14 -9 L22 -2 L43 -7 L55 -10 L45 6 L60 6 L69 15 L43 17 L25 13 L14 19 L-4 14 L2 10Z',slick[2]);
    line('M-22 -8 L-10 -21 L2 -20 M-8 -14 L4 -13 M14 -15 L23 -7 M28 -12 L35 -9 M45 -11 L63 -13',slick[0],2.65);
    line('M-12 10 L-3 15 L5 11 M6 13 L22 8 M34 -13 L44 -5 L56 -2 M50 1 L64 7',slick[3],2.35);
    paint('M23 -19 L34 -21 L45 -14 L40 19 L28 22 L25 9Z',wash(22,-12,40,9,...steel),3.1);
    line('M30 -14 L33 6',cream,2.4);
    if(i){
      paint('M-17 -5 L-10 -16 L4 -19 L13 -5 L4 9 L-12 4Z',oil[3],2);
      line('M-10 -5 L-1 -13 L4 -9 L-6 -1 L-2 2 L5 0',slick[0],2.25);
    }
  }
  function glove(c,p,i){
    const {paint,line,wash,spot}=pens(c);
    if(i)c.rotate(.04);
    global.DockSuit.forearm(c,0,p,!!i);
    if(!i)return;
    paint('M-21 -10 L-7 -16 L16 -14 L24 1 L18 9 L21 18 L14 26 L20 37 L11 48 L4 39 L1 46 L-7 37 L-19 41 L-17 26 L-24 13Z',
      wash(-17,4,22,6,...slick),3.6);
    line('M-13 25 L-9 12 L-5 25 L5 27 M13 16 L6 24 M-7 0 L8 4',slick[3],2.3);
    line('M-14 -5 L-2 -12 L11 -9 M-20 1 L-17 13 M-9 31 L0 33',slick[0],2.85);
    spot(-11,46,3.8,4,green);spot(-11,43,2.7,2.3,lime);
    spot(-3,48,1.8,1.8,lime);
  }

  function* paint(put,p){
    const {trousers,shin,waist}=global.HazardCrew;
    put('head',-121,-139,194,173,head);
    put('jaw',-68,-12,83,60,jaw);
    put('drop',-14,-9,28,58,drop);
    yield;
    put('coat',-80,-216,171,242,coat);
    put('waist',-53,-31,104,72,waist);
    yield;
    for(let i=0;i<6;i++){
      put('bottle'+(i+1),-84,-120,168,218,c=>bottle(c,i));
      if(i%2)yield;
    }
    for(let i=0;i<2;i++){
      put('sleeve'+i,-87,-41,179,128,c=>sleeve(c,p,i));
      put('fore'+i,-97,-38,187,172,c=>glove(c,p,i));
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
    hip:2.65,drop:2.25,stride:120,cheek:-1.47,width:757,
    shoulders:[[-40,-91],[37,-104]],elbows:[[-49,34],[28,50]],grasp:[42,110],
    chin:[-56*scale/unit,-5*scale/unit],upper:57.6,lower:60,face:skin,cloth,strip:slick,steel,shoe:oil,cap:false
  });
})(window);
