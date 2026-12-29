// Close-up inventory paintings stay in the gallery. These smaller drawings use
// the same grip, supporting palm and muzzle of each edition in AlexMotion.
// The length of every drawing is 100. Its height follows the edition's crop.
(function (global) {
  'use strict';
  const ink='#170f22', shade='#33263e', dark='#54425f', steel='#83758c', silver='#c6c6d7';
  const ivory='#fff3c7', sun='#fff18a', brass='#ffb23e', amber='#db622c';
  const oak='#ae5032', bark='#6d3041', fire='#f74c20', red='#c62134';
  const aqua='#37ecff', blue='#2878cf', mint='#27ccac', lime='#c8fa57', frost='#deffff';
  const {sin,cos,PI,max,min}=Math;
  const tau=PI*2;

  // Rounded ink joints and bevels. Only called when baking a new cel.
  function pens(c){
    c.lineJoin=c.lineCap='round';
    function p(d,fill,w=0,k=ink){
      const shape=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(shape);}
      if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke(shape);}
    }
    function l(d,k=ink,w=1.7){p(d,null,w,k);}
    function e(x,y,a,b,k,w=0,edge=ink){
      c.beginPath();c.ellipse(x,y,a,b,0,0,tau);
      if(k){c.fillStyle=k;c.fill();}
      if(w){c.lineWidth=w;c.strokeStyle=edge;c.stroke();}
    }
    function at(x,y,paint,s=1,t=s){
      c.save();c.translate(x,y);c.scale(s,t);paint();c.restore();
    }
    // A broad light plane, warm upper edge and a continuous cool shadow.
    function bar(x,y,w,h,face=steel,lit=ivory,low=dark,edge=1.9){
      const r=min(2.2,h*.26,w*.22);
      c.save();c.translate(x,y);
      c.beginPath();c.moveTo(r,0);c.lineTo(w-r,0);c.lineTo(w,r);c.lineTo(w,h-r);
      c.lineTo(w-r,h);c.lineTo(r,h);c.lineTo(0,h-r);c.lineTo(0,r);c.closePath();
      c.fillStyle=face;c.fill();
      c.fillStyle=low;c.fillRect(.4,h*.58,w-.8,h*.36);
      c.fillStyle=lit;c.fillRect(r*.94,.65,w-2*r,min(h*.24,1.9));
      c.lineWidth=edge;c.strokeStyle=ink;c.stroke();c.restore();
    }
    function handle(x,y,h=15,k=dark){
      at(x,y,()=>{
        p('M2 0H11L7 9L7 14L-2 13L-3 10Z',k,2.1);
        p('M0 10L4 2L8 2L2 12Z',shade);
        l('M1 6L3 2',amber,1.4);
      },1,h/14);
    }
    function star(x,y,r,k=sun){
      at(x,y,()=>p('M0 -5L1.3 -1.3L6 0L1.3 1.3L0 5L-1.3 1.3L-6 0L-1.3 -1.3Z',k),r/5);
    }
    function cartridges(x,y,n,s=1){
      at(x,y,()=>{
        for(let i=0;i<n;i++)bar(i*5.7,0,5.2,12,red,brass,bark,1.5);
        l('M1 4H'+(n*5.7-1.5),brass,1.45);
      },s);
    }
    return {p,l,e,at,bar,handle,star,cartridges};
  }

  const drawings={
    // Sea foam climbs from the wrapped magazine to the top of the receiver.
    uzi({p,l,e,bar},v){
      bar(29,40,14,43,v>1?mint:steel,v>1?frost:silver,v>1?'#147181':dark,3.8);
      if(v>1)l('M31 70L41 65M31 78L41 73',shade,3);
      p('M17 25L50 22H60V39Q59 45 52 45H42L41 60H24L25 35Z',dark,4);
      p('M44 30H55V37Q54 41 45 40Z','#aaa1a6',2.4);
      bar(65,13,32,10,steel,ivory,dark,4);
      p('M3 9L8 4H14L16 9H53L56 4H61L63 9H75L84 13V25L77 30H16L3 25Z',v>1?'#698199':steel,4);
      p('M5 18L32 20L40 17L65 18L75 14L80 25L25 28L5 24Z',shade);
      l('M9 10L48 11',ivory,3);
      l('M32 14L48 14',ink,4);
      if(v>1)bar(66,4,11,26,dark,aqua,mint,3);
      if(v>2){
        p('M3 19Q12 30 28 24Q49 15 62 22Q51 19 29 30Q11 36 3 19Z',aqua,2.5);
        if(v>3)p('M5 18Q10 5 31 2L41 10L23 22Z',mint,3.3);
        if(v===5){
          p('M25 2Q5 15 18 18Q24 20 34 12Q49 1 61 14Q50 11 37 22Q10 35 3 18Q0 6 25 2Z',frost,3);
          p('M27 21Q49 1 61 14L53 11L31 24Z',mint);
        }
      }
      e(32,44,3,3,brass);
    },

    katana({p,l,e,at},v){
      // The four shorter blades and the final one have different glint
      // paths in WeaponSkins. Keep the reflection on the cutting edge.
      const tip=v===5?'Q95 6 90 8C76 14 51 14 30 14':'Q96 8 90 10.5C79 14 59 14.6 30 14.3';
      p('M25 6Q70 9 98.5 2'+tip+'Z',v>3?'#71314e':steel,1.65);
      p('M30 11Q79 12 97 4'+tip+'Z',v>3?brass:ivory);
      if(v>3)l('M38 12Q41 9 48 11T62 10T75 9L91 6',sun,1.35);
      if(v===5)p('M32 12L55 7L49 10L72 7L58 12L36 14Z',fire);
      p('M2 4L32 6V14L2 12Q0 8 2 4Z',v>1?oak:shade,1.9);
      for(let x=5;x<27;x+=5)at(x,8.5+x*.045,()=>p('M-2 0L0 -3L2 0L0 3Z',v>1?brass:red));
      if(v>1)p('M8 11L2 18L9 16L13 11Z',red,1.2);
      const x=v===5?27.5:32;
      if(v<3)p('M30 2H33L34 18L30 17Z',v===2?brass:silver,1.65);
      else{
        at(x,10,()=>{
          l('M-4 -7L4 7M-4 7L4 -7',ink,3.25);
          l('M-4 -7L4 7M-4 7L4 -7M-9 0H9M0 -9V9',brass,2.1);
          e(0,0,5.3,5.3,brass,1.6);e(0,0,3.25,3.25,fire);e(-1,-1.7,1.6,.9,sun);
        });
      }
    },

    doublebarrel({p,l,e,bar,cartridges},v){
      p('M4 28Q10 14 29 11L44 5L52 17Q39 19 29 23L14 38L4 37Z',oak,2.6);
      p('M4 29L17 23L41 16L26 24L13 37L5 36Z',bark);
      l('M6 27Q16 14 31 13L42 9',brass,2.15);
      l('M24 24Q35 33 41 18',ink,2.25);
      if(v>=2){
        p('M4 27Q5 37 22 35Q13 43 4 38L2 33Z',mint,2);
        l('M5 33L16 37',sun,2);
      }
      if(v>=4)cartridges(17,4,4,.96);
      bar(39,7,27,13,brass,ivory,oak);
      bar(v===5?67:46,3,v===5?31:52,11,v===1?steel:silver,ivory,'#4d506e',2.25);
      p('M59 13H96L92 18L67 21H61Z',v>=3?'#208778':oak,2);
      if(v>=3)l('M68 14L72 17L76 14L80 17L84 14L88 16L91 14','#7bffc3',1.8);
      if(v===5){
        p('M39 9Q41 1 50 2Q64 -1 72 8L61 13L44 13Z',mint,2);
        p('M42 8Q53 3 61 8L70 8L58 11L44 12Z','#125264');
        p('M46 6Q52 4 58 8Q55 13 46 6Z',brass,1.35);
        p('M49 13L55 13Q54 20 51 24Z',ivory,1.65);
        bar(88,2,5,12,brass,ivory,amber,1.4);
      }
      e(59,16,1.9,1.9,sun,1.2);
    },

    mp5({p,l,e,at,bar,handle},v){
      const last=v===5, x=last?52:v===4?50:47;
      handle(v>=4?24:27,20,17);
      at(x-4,17,()=>{
        p('M0 0H9Q10 13 18 23L9 28Q1 14 0 0Z',v>2?lime:dark,2.3);
        l('M3 6L9 5M5 12L11 10M8 18L14 16M11 23L15 21',shade,2);
      });
      p('M3 9L24 12L26 17L14 18L5 29L2 28Z',v===1?dark:silver,2.2);
      if(v>1)p('M4 11L13 15L7 18L10 20L4 25L6 20L3 18L8 15Z',lime,1.3);
      bar(66,12,32,9,dark,silver,shade,2.2);
      bar(38,2,11,10,dark,silver,shade);
      e(44,6,2,1.2,v>=2?lime:brass);
      p('M18 11L25 7L53 8L59 10H76L80 21L76 24L53 22L49 26H26L19 21Z','#655c7b',2.5);
      p('M20 17L38 19L50 16L60 17L76 14V22L51 21L47 24H27Z',shade);
      l('M25 10H49',silver,2);
      l('M30 14H43',ink,3);
      if(v<4)l('M61 12V19M67 12V19M73 12V19',ink,2.6);
      else{
        p('M55 10L72 8H78L82 14L77 26H65L60 20Z',ivory,2);
        l('M60 18H77M67 12L65 15M74 12L72 15',ink,3.1);
        l('M64 21L67 24H76',lime,2);
      }
      if(last){
        p('M17 15L24 7L42 10L39 6L62 11L47 16L50 12L35 13L40 16L24 13Z',lime,1.85);
        bar(89,11,6,12,lime,ivory,'#589252',1.7);
      }
    },

    ak47({p,l,e,bar,handle},v){
      p('M2 9L20 6L33 8L31 13L5 23Z',oak,2.25);
      p('M4 16L23 11L6 21Z',bark);
      l('M4 10L20 7',brass,2);
      if(v>=3){
        p('M7 11Q16 4 28 5L29 10L11 14Z',bark,1.5);
        for(let i=0;i<3;i++)e(14+i*5,10-i,1.25,1.25,brass);
      }
      handle(28,12,13,oak);
      p('M44 12H54Q55 20 66 27L58 33Q46 25 44 12Z',v>=4?amber:dark,2.35);
      l('M47 14Q50 24 59 29M51 13Q53 21 63 27',shade,1.75);
      if(v>=4)l('M50 14Q53 23 62 28L65 26',brass,1.65);
      bar(71,5,27,5,steel,ivory,shade);
      l('M88 7L94 1.5L95 8',ink,2.4);
      p('M28 6L33 3L56 3L65 7L58 14L30 15Z',steel,2.35);
      p('M30 10L50 9L60 6L56 13H32Z',shade);
      l('M34 5H49',ivory,1.7);
      l('M41 8H54',ink,2.25);
      bar(59,3,18,10,v===1?oak:amber,brass,bark);
      if(v>1)l('M61 8Q66 5 70 8L75 6',v>=4?brass:bark,1.8);
      if(v===5){
        p('M47 1L61 3Q66 1 73 4L81 8L72 8L66 13L55 14L60 10L49 7L56 6Z',fire,1.85);
        p('M51 2L69 5L76 8L68 6L59 11L64 7Z',sun);
        e(71,5,1.4,1.4,ivory);
      }
    },

    m4laser({p,l,e,bar,handle},v){
      p('M3 17L27 17V22L6 35L3 32Z',v===1?dark:ivory,2.4);
      p('M7 21H19L8 29Z',shade,v>1?1.8:0,blue);
      handle(26,26,15);
      p('M43 23H52L58 43L48 46Z',dark,2.2);
      l('M48 30L51 42',steel,1.8);
      bar(70,17,28,6,dark,ivory,shade);
      l('M78 19L83 11L84 23',ink,2.3);
      bar(25,14,51,13,dark,silver,shade,2.4);
      p('M21 19L31 14H53L57 21L54 28L27 29Z',steel,2);
      l('M28 23H52L49 26H33',shade,2.6);
      l('M34 18H47',ink,2.75);
      l('M30 14L33 10H50L52 14',ink,3.4);
      bar(32,2,18,7,dark,ivory,shade,1.8);
      e(49,5.5,2,3,aqua,1.4);
      if(v>=3){
        p('M55 16H76L75 21L61 24Z',ivory,1.4);
        l('M59 20L63 23L68 19L71 22L75 18',blue,2.3);
      }
      if(v>3){
        e(48,28,7.3,7.3,silver,2);
        e(48,28,5,5,blue);
        l('M43 29L44 25L48 23M53 27L52 31L48 33',aqua,2.1);
        e(48,28,2.5,2.5,v===5?brass:shade,1.2);
      }
      if(v===5)l('M29 14L33 10H50L53 14',aqua,1.8);
    },

    chainsaw({p,l,e,at,bar},v){
      const y=v>3?25:28;
      l('M26 20L5 32L4 38L29 37',ink,6.6);
      l('M26 20L5 32L4 38L29 37',v>=4?fire:dark,2.4);
      l('M8 30L21 23',silver,2.1);
      at(0,y,()=>{
        p('M44 -7H89C101 -7 101 7 89 7H44Z',steel,2.25);
        p('M46 1H88L90 5L46 6Z',dark);
        l('M52 -4H89',ivory,2);
        if(v===5)p('M48 4L65 -3L61 1L83 -4L76 0L91 -2L67 4L71 0Z',brass);
        else p('M59 3L65 -5H73L66 3Z',silver);
        e(90,0,2.8,2.8,shade);e(89,-1,1.3,1.3,silver);
      });
      if(v>3)bar(13,34,37,8,brass,sun,amber,2.1);
      p('M20 17L25 13L46 12L50 17V34L46 38H25L20 32Z',fire,2.5);
      p('M21 25L29 22L48 25V34L42 36H24Z','#ae2630');
      l('M23 18L28 15H43',brass,2.4);
      if(v>1){
        p('M42 20L47 4Q51 0 68 2L72 7L55 8L52 17Z',brass,2.1);
        l('M55 3L52 6M64 3L61 6',shade,2.4);
      }
      l('M30 38L31 31L40 17V5',ink,7);
      l('M30 38L31 31L40 17V5',dark,3.8);
      l('M39 13V6',ivory,1.9);
      if(v>2)e(41,y+4,8.7,8.7,ink);
      else {
        e(39,30,3.5,3.5,silver,1.7);
        e(46,30,1.8,1.8,brass,1);
      }
    },

    spas12({p,l,e,bar,at,handle,cartridges},v){
      const long=v===5;
      if(long){
        p('M2 5L35 8L11 9H6L5 21Z',steel,2);
        l('M4 20L28 8',ink,3);l('M5 19L28 8',silver,1.2);
        bar(2,4,5,21,bark,brass,red,1.7);
      }
      at(long?26:0,v===1?4:0,()=>{
        handle(12,17,v===1?11:13);
        bar(74,8,24,7,steel,ivory,dark);
        bar(44,13,51,7,dark,steel,shade);
        if(v>3)bar(83,14,15,7,red,brass,bark);
        p('M4 13L24 2H48L53 5H88L92 9V14L85 17H49L42 21H8Z',v>1?'#735880':steel,2.35);
        p('M4 16L29 10H90L84 15H48L43 19H9Z',shade);
        l('M8 13L24 4H44',silver,2.2);
        e(9,17,2,2,dark,1.4);
        for(let i=0;i<4;i++)e(58+i*8,9,2.75,2,ink);
        cartridges(v<3?26:18,5,v<3?3:5,1.13);
      },long?.74:1,long?1:1.48);
    },

    crossbow({p,l,e,bar,at},v){
      const y=v===1?16:18;
      p('M3 19L20 22L37 15H79L72 25L35 24L28 30L23 27L5 34Z',oak,2.4);
      p('M5 28L27 25L39 21H75L68 24L36 24L28 29L22 27L5 32Z',bark);
      l('M5 21L21 23L32 18',brass,1.8);
      at(0,y,()=>{
        l('M63 -14L32 0L61 17',ink,2.1);
        l('M35 0H93',ink,4.6);
        l('M35 0H93',brass,1.8);
        if(v>2){
          p('M33 -1L28 -9L41 -7L48 -1Z',ivory,1.9);
          l('M35 -5L40 -2',fire,1.6);
        }
        p('M58 -14Q63 -20 73 -9L82 0L73 11Q65 20 57 16Q70 8 71 0Q70 -7 58 -14Z',v>1?amber:dark,2.1);
        if(v>1){
          l('M61 -14L72 -7M76 4L64 15',brass,2);
          e(74,0,4.4,4.4,mint,1.7);
        }
        if(v>=4)p('M70 -2L58 -2L53 -6L58 -6L54 -13L64 -7L65 -10Z',ivory,1.65);
        if(v===5){
          p('M79 0L86 -9L99 0L86 9Z',brass,2.1);
          p('M82 0L86 -7L96 0H88L86 6Z',sun);e(85,-1,1.9,1.9,ivory);
        }else p('M85 -1L90 -5L99 0L90 5Z',fire,2);
      });
    },

    flamer({p,l,e,bar,handle},v){
      handle(12,15,16);
      l('M29 9V27H72V9',ink,5.9);
      l('M29 9V27H72V9',steel,2.4);
      bar(2,5,87,7,steel,ivory,shade);
      bar(11,3,24,12,red,brass,bark,2.1);
      if(v>1)bar(31,8,8,15,brass,ivory,amber);
      if(v===5){
        bar(40,14,26,10,fire,ivory,red,2);
        bar(40,24,26,10,red,ivory,bark,2);
        l('M15 5Q17 2 22 2L33 4',brass,2.4);
      }else{
        p('M35 16Q30 18 30 25Q30 35 37 35H64Q72 34 72 26Q72 16 64 16Z',red,2.2);
        p('M32 25L55 28L70 23Q70 33 64 33H37Q32 33 32 25Z',bark);
        l('M36 20H61',ivory,2.2);
      }
      for(const x of [38,60])bar(x,14,5,21,v>2?brass:dark,ivory,v>2?amber:steel,1.65);
      if(v>1)e(33,18,3.9,3.9,brass,1.7);
      if(v>3){
        p('M79 5L88 2H98L96 10L98 19L88 17L79 12Z',amber,2.2);
        p('M81 7L95 3L87 8L94 10L87 11L95 16L81 12Z',shade);
        l('M93 9L90 9M96 4V15',sun,2);
      }else p('M82 5L98 1L97 16L82 12Z',v>=2?brass:silver,2);
    },

    scar({p,l,e,at,bar,handle},v){
      handle(26,17);
      bar(41,15,9,18,oak,brass,bark);
      bar(63,11,35,5,dark,silver,shade);
      bar(92,10,6,7,steel,ivory,dark);
      p('M2 10L28 7V14L13 16L5 25Z',v>1?amber:oak,2.1);
      l('M4 11L19 9',brass,1.7);
      if(v>1)l('M3 9L4 24',shade,3.7);
      p('M22 8L27 5H68L73 8V17H54L49 21H25Z',v>2?brass:'#c88547',2.2);
      p('M24 13H40L48 10L70 12V16H52L46 19H26Z',oak);
      l('M27 7H62',ivory,2);
      l('M34 12H46',shade,2.4);
      if(v>2)for(let i=0;i<3;i++)at(55+i*7,12,()=>{
        p('M-3.5 0L-2 -3H2L3.5 0L2 3H-2Z',amber,1.5);
      });
      if(v>3){
        p('M24 18L33 13L43 15L50 12L44 20H31Z',steel,1.7);
        l('M29 18L36 16L41 17L46 15',ivory,1.3);
      }
      if(v===5)for(let i=0;i<4;i++)at(13+i*12,i===0?2:0,()=>{
        p('M0 9L7 2L20 1L13 8Z',brass,1.7);
        l('M5 7L10 3L17 2',ivory,1.35);
      });
    },

    cryo({p,l,e,at,bar,handle},v){
      const y=v>2?13.5:15;
      handle(18,16,14);
      at(0,y,()=>{
        bar(46,-4.5,48,9,'#285d99',aqua,shade);
        p('M2 -5L16 -7L26 -12L46 -11L54 0L47 9L26 7L16 4L8 9L3 9Z','#366898',2.3);
        p('M3 1L24 -3L31 2H48L47 7L22 4L13 4L6 8Z','#322f61');
        l('M5 -4L18 -6L25 -10H38',silver,2.1);
        if(v>2){
          bar(44,6,23,11,blue,frost,shade,1.9);
          p('M46 13Q52 10 57 12Q61 13 65 11L64 15L47 15Z',mint);
        }
        if(v===1)bar(45,-6,25,12,blue,frost,aqua,2.1);
        else{
          p('M39 -1L47 -8L55 -7L64 -13L72 -3L68 7H47Z',blue,2.2);
          p('M44 0L53 -6L65 -6L69 1L62 5L50 5Z',aqua,1.4,frost);
          p('M53 4L60 -5H65L60 2L63 -1L61 3Z',frost);
        }
        for(let x=72;x<86;x+=5){
          if(v<4)l('M'+x+' -5V5',dark,3.1);
          else at(x,0,()=>p('M0 6Q-3 -8 8 -11L5 0L6 6Z',silver,1.7));
        }
        if(v<5){
          p('M86 -8L98 -4V5L87 8Z',silver,2);
          l('M88 -6L96 -3',frost,1.9);
        }else{
          p('M86 -6L95 -10L92 -5L98 -6L94 -1L99 0L94 3L97 8L90 6L91 10L84 6Z',aqua,1.8);
          p('M87 -3L95 -8L89 0L95 6L86 3Z',frost);
          l('M4 4L10 -3L16 -1L25 -9L32 -5',aqua,1.65);
        }
      });
    },

    sniper({p,l,e,bar,handle,star},v){
      handle(22,16,12,oak);
      p('M2 12H30L26 16H7L6 23L20 21L18 24L3 27Z',v===5?ivory:dark,2.1);
      if(v>1)bar(5,8,15,6,oak,brass,bark,1.8);
      bar(50,12,47,4.7,steel,ivory,dark,1.8);
      bar(90,11,9,7,dark,steel,shade,1.8);
      p('M35 17H47V27L36 29Z',dark,2);
      p('M20 14L26 10H65L70 16L66 19H22Z',v===5?silver:steel,2.1);
      l('M26 12H61',ivory,1.65);
      l('M34 16H48',ink,2.2);
      bar(26,3,18,6,dark,silver,shade,1.85);
      if(v>=3){
        p('M42 4L54 1H58V10H54L42 8Z',v===5?ivory:silver,1.95);
        e(57,5.5,2.1,4.6,aqua,1.4);
      }else p('M41 4L52 2L53 9L42 8Z',steel,1.8);
      if(v>3){
        l('M61 18L79 25L81 24',ink,4.7);
        l('M62 18L78 24',silver,1.9);
      }
      if(v===5){
        l('M73 11L78 14L73 17M84 12V16',brass,2.6);
        star(39,20,4.9);
      }
    },

    grenadelauncher({p,l,e,bar,star},v){
      p('M2 8L22 11L29 14L41 6H49L47 18L37 19L27 25L21 23L4 29Z',oak,2.4);
      p('M4 20L20 17L26 19L44 11L46 16L30 21L26 24L21 22L5 27Z',bark);
      l('M6 10L20 12L27 16L39 9',brass,2);
      l('M34 18Q38 27 44 17',ink,2.15);
      if(v>=3)l('M7 20Q11 13 15 18Q20 21 21 16Q20 13 16 17Q10 22 7 20',brass,2.1);
      bar(56,12,33,10,oak,brass,bark,2.15);
      bar(58,5,39,11,steel,ivory,shade,2.25);
      bar(44,4,19,18,dark,ivory,shade,2.25);
      for(let y=6;y<19;y+=5)bar(49,y,11,4.8,v===5?fire:brass,sun,amber,1.6);
      if(v>=2){
        e(54,4,3.8,3.1,brass,1.7);
        l('M47 6V20M62 6V20',brass,1.8);
      }
      if(v>3){
        p('M87 5L96 2L98 3V18L95 20L87 16Z',amber,2);
        bar(91,2,5,17,brass,ivory,amber,1.6);
      }
      if(v===5){
        bar(76,6,12,10,blue,aqua,'#24365c');
        star(82,11,4.25);
      }
    },

    m249({p,l,e,at,bar,handle},v){
      handle(28,20,14);
      l('M80 17L78 36M81 17L86 37',ink,3.6);
      l('M81 18L86 36',steel,1.5);
      bar(67,12,31,5.5,steel,ivory,shade,1.9);
      bar(92,11,6,7,dark,ivory,shade);
      p('M2 10L13 12L29 9L32 19L14 23L3 29Z','#7f8744',2.4);
      p('M4 20L24 15L26 18L13 22L4 26Z','#4a443b');
      l('M5 12L12 14L23 11',sun,2);
      l('M57 11L59 3L69 8',ink,4.1);
      l('M59 3L68 7',brass,1.8);
      bar(24,9,58,14,'#889350',sun,'#445042',2.45);
      l('M63 16H74',shade,2.6);
      if(v>=4){
        p('M22 10L29 3H53L58 9Z','#898547',2);
        l('M31 5L29 8M38 5L36 8M45 5L43 8',shade,2);
      }
      bar(39,21,21,20,v===1?'#5c793d':'#aa7431',brass,'#503a3a',2.1);
      if(v>1){
        p('M38 24H61L58 31L48 34L40 31Z','#c39140',2);
        bar(47,29,5,8,brass,ivory,oak,1.4);
      }
      if(v<3){
        for(let i=0;i<4;i++)bar(44,8+i*3.9,10,3.7,brass,sun,oak,1.25);
      }else{
        l('M35 17Q42 29 51 20L54 11',ink,7.8);
        for(let i=0;i<6;i++)at(36+3.3*i,17+5*sin(i*.8),()=>bar(-2.2,-3.3,4.3,7,brass,sun,oak,1.2));
      }
      if(v===5){
        l('M48 17C35 4 28 24 40 23S54 5 61 15S52 22 48 17Z',ink,5.6);
        l('M48 17C35 4 28 24 40 23S54 5 61 15S52 22 48 17Z',brass,2.75);
      }
    },

    minigun({p,l,e,bar},v){
      l('M22 21H6L10 6L14 7M36 17V5L44 3V14',ink,6.6);
      l('M20 21H6L10 6L14 7',v>1?amber:brass,3.1);
      l('M36 12V5L44 3V11',silver,2.5);
      for(let i=0;i<3;i++)bar(39,11+i*7,59,7.5,steel,ivory,shade,1.9);
      bar(15,13,35,17,steel,ivory,dark,2.3);
      bar(13,27,26,15,dark,silver,shade,2.1);
      bar(40,9,7,23,brass,ivory,oak);
      bar(69,9,6,23,brass,ivory,amber);
      bar(87,10,7,22,v>1?brass:silver,ivory,oak);
      if(v>1){
        l('M91 11L95 14V27L92 31',ink,4.8);
        l('M91 11L95 14V27L92 31',amber,2.1);
      }
      if(v<3)bar(24,26,8,17,brass,ivory,amber);
      else e(27,34,10,10,ink);
      if(v>=4){
        p('M46 10H68L73 15H84V28L67 32L47 29Z',dark,2.1);
        l('M49 20H80',ink,4.3);
        l('M51 15L54 12M60 15L63 12M56 27L59 24M65 27L68 24',v===5?fire:ink,2.55);
        if(v===5)l('M49 20H80M80 12V29',brass,2.2);
      }
    },

    rpg({p,l,e,bar,handle,star},v){
      handle(51,17,13,'#767a48');
      if(v>1){
        p('M5 14L49 16Q47 27 19 29Q6 28 5 14Z',oak,2.2);
        l('M8 22L20 24L37 21',bark,3.5);
        l('M17 18L19 27M32 17L33 25',brass,2.2);
      }
      l('M45 10V4M70 10V4',ink,3.3);
      bar(4,8,76,11,'#767f46',sun,'#4e4442',2);
      p('M2 5L16 9L15 17L2 21Z',v>=3?brass:'#88904c',2.2);
      if(v>=3)l('M4 9L8 10M4 14H8M4 18L8 17',red,2.2);
      bar(25,7,17,13,brass,ivory,amber);
      bar(64,7,6,13,'#aa843a',ivory,oak,1.7);
      if(v>3)p('M71 13Q75 -1 89 4L93 12L89 24Q74 25 71 13Z',brass,2);
      p('M75 10L83 6L99 13L84 20L75 17Z',red,1.9);
      p('M77 11L84 7L97 13L84 11Z',fire);
      l('M80 10L84 9L91 12',ivory,1.5);
      if(v===5){
        p('M82 3Q90 2 89 20L84 24Q87 12 82 3Z',brass,1.6);
        star(93,12,4.2);
      }
    },

    lightsaber({p,l,e,at,bar},v){
      // Base and prism have a narrower image crop than the later guards.
      at(0,10,()=>{
        p('M35 -3L90 -3L99 0L91 3H35Z',aqua,1.4,'#0e71b0');
        p('M38 -1.7L92 -1.6L99 0L90 1.7H38Z',frost);
        bar(2,-3.6,39,7.2,dark,ivory,shade,1.65);
        bar(4,-4.5,5,9,steel,silver,shade,1.4);
        bar(28,-4.5,6,9,steel,silver,shade,1.4);
        if(v>1){
          p('M9 0L12 -3H20L24 0L18 3H13Z','#9852ef',1.25);
          l('M12 0L18 -2',frost,1.2);
        }
        if(v>=3){
          p('M34 0Q35 -13 46 -7Q39 -6 39 0Q39 6 46 7Q35 13 34 0Z',aqua,1.65);
          l('M36 0L39 -5M36 1L39 5',frost,1.4);
        }
        if(v===5)p('M86 -3L93 -2L99 0L93 2L86 3L95 0Z','#5d3adb');
      },1,v<3?1.56:1);
    },

    tesla({p,l,e,at,bar,handle},v){
      handle(12,18,17);
      bar(18,10,79,9,steel,ivory,shade,2.15);
      p('M2 15L6 8H16L21 5H43L49 11L46 24L40 27H21L16 22L6 22Z',dark,2.3);
      p('M4 15L23 12V21L40 19V25L20 25L16 21L6 21Z',shade);
      l('M6 12L9 10L18 10',silver,2);
      bar(20,7,21,19,v>1?brass:steel,ivory,v>1?amber:dark,2.1);
      l('M21 16H40M25 25V21M33 25V21',shade,2.1);
      if(v>=3){
        for(const x of [22,36])bar(x,2,5,7,silver,sun,amber,1.55);
      }
      for(let i=0;i<3;i++)at(54+13*i,14,()=>{
        bar(-3,-11,6,23,v>=2?amber:oak,ivory,bark,2.1);
        if(v>1)l('M-2 -3L2 -6M-2 2L2 -1M-2 7L2 4',brass,2);
      });
      if(v>=4){
        l('M83 11L94 6M83 17L94 23',ink,5.5);
        l('M83 11L94 6M83 17L94 23',brass,2.45);
        e(95,6,2.6,2.6,amber,1.3);e(95,23,2.6,2.6,amber,1.3);
      }
      if(v===5){
        e(11,14,4.3,4.3,aqua,1.6);e(95,14,4.4,4.4,blue,1.4);
        e(95,14,2.7,2.7,frost);
      }
    },

    plasma({p,l,e,bar,star},v){
      p('M8 16L22 14L51 25L55 36L40 52H12L5 46L15 30Z','#8848ae',2.4);
      p('M20 33H43L36 46H14Z',shade,2,brass);
      bar(3,8,88,21,'#9141bc',ivory,'#572a7a',2.6);
      bar(3,9,6,18,brass,sun,amber);
      bar(14,4,24,10,'#b054ce','#ffd0df','#69358b',2.1);
      bar(28,19,14,11,'#7935a4','#efd0ee','#432056',1.9);
      e(18,22,3.6,3.6,amber,1.8);
      bar(49,31,25,13,'#643670',brass,shade,2);
      bar(47,5,31,33,'#803235',brass,bark,2.45);
      if(v>1){
        p('M47 32H79L72 45L63 50L54 45Z',amber,2.2);
        l('M55 37L57 42M63 38V45M71 37L69 42',sun,2.5);
      }
      if(v<3){
        l('M54 9L60 30M65 9L71 30',fire,6);
        l('M54 9L60 30M65 9L71 30',sun,2.1);
      }
      if(v<4){
        p('M75 5L92 8L96 15V31L88 36L76 35L83 26L81 19L75 15Z','#ae47c9',2.2);
        l('M79 9L91 12M94 15V29',brass,2.3);
      }else{
        p('M76 22Q74 7 97 2Q96 14 84 19L95 22L84 25Q96 30 97 42Q74 37 76 22Z','#a537cd',2.1);
        l('M78 17L93 6M78 26L93 38',brass,2.3);
      }
      if(v===5){
        e(89,22,7.8,7.8,fire,2.2);
        e(89,22,5.2,5.2,brass);
        star(88,21,4.9);
      }
    },

    railgun({p,l,e,bar,at},v){
      p('M3 6L38 4L46 9V23H32L26 32L14 24L3 23Z',dark,2.25);
      p('M5 12L13 15L19 7H36L26 14L14 23L5 21Z',shade);
      l('M5 8H16M23 7H38',silver,2.1);
      p('M18 22L22 17H32L26 29Z','#755976',1.85);
      bar(39,10,59,10,blue,aqua,shade,1.85);
      if(v>=4){
        p('M39 8L47 1H84L94 8Z','#855736',2.2);
        l('M45 6L53 1L61 7L69 1L77 7L84 1L91 7',brass,2.2);
      }
      for(const side of [-1,1])at(0,15,()=>{
        bar(35,3,63,7,v>1?silver:steel,ivory,v>1?steel:dark,2.1);
        if(v>=2)for(let i=0;i<4;i++)at(53+i*11,4,()=>l('M0 0L4 5',brass,2.6));
      },1,side);
      if(v>=3){
        bar(40,4,11,22,brass,sun,amber);
        bar(42,8,7,14,aqua,frost,blue,1.5);
      }
      if(v===5){
        p('M86 10L92 6L98 10V20L92 24L86 20Z',brass,1.9);
        e(92,15,4.5,4.5,aqua,1.7);
      }
    }
  };

  // One shared sheet for the moving parts. The bottom two strips contain
  // three turns of a helix. Sliding the crop makes a smooth, continuous cycle.
  const tooth=0,fan=1,wheel=2,link=3,white=4,warm=5,cold=6,star=7;
  const bolt=8,plainPump=12,ribbedPump=13,bubble=14,flare=15;
  let moving;
  function makeParts(){
    const a=document.createElement('canvas');
    a.width=256;a.height=128;
    const c=a.getContext('2d'),{p,l,e,at,bar,star:shine}=pens(c);
    c.scale(.5,.5);
    function cell(index,draw){
      at((index%8)*64+32,(index>>3)*64+32,draw);
    }
    cell(tooth,()=>{
      p('M-21 6L-19 -5L-28 -27Q4 -26 22 4Z',steel,7);
      p('M-22 -23L-6 -19L8 -8L-12 -13Z',ivory);
    });
    for(const i of [fan,wheel])cell(i,()=>{
      e(0,0,29,29,i===fan?fire:shade,3);
      c.save();
      for(let j=0;j<6;j++){
        c.rotate(tau/6);
        p('M2 -5Q15 -4 23 -16Q23 -5 16 1L4 5Z',i===fan?shade:fire);
      }
      c.restore();
      e(0,0,9,9,brass,4);
      e(-3,-3,3,3,sun);
    });
    cell(link,()=>bar(-20,-24,40,48,amber,sun,oak,6));
    for(const [i,tint] of [[white,'216,253,255'],[warm,'255,141,32'],[cold,'23,184,255']]){
      cell(i,()=>{
        const g=c.createRadialGradient(0,0,0,0,0,31);
        g.addColorStop(0,'#fffada');
        g.addColorStop(.24,'rgba('+tint+',.83)');
        g.addColorStop(.55,'rgba('+tint+',.31)');
        g.addColorStop(1,'rgba('+tint+',0)');
        e(0,0,31,31,g);
      });
    }
    cell(star,()=>shine(0,0,25,frost));
    for(let i=0;i<4;i++)cell(bolt+i,()=>{
      const d=['M-30 0L-10 -12L-7 6L9 -4L14 12L30 0','M-30 0L-20 8L0 -16L5 10L20 4L30 0',
        'M-30 0L-13 12L2 -7L9 4L21 -14L30 0','M-30 0L-23 -7L-15 4L3 15L12 -8L30 0'][i];
      l(d,blue,11);l(d,aqua,7);l(d,frost,3.8);
    });
    for(const i of [plainPump,ribbedPump])cell(i,()=>{
      bar(-29,-25,58,50,i===plainPump?dark:steel,silver,shade,5);
      for(let x=-17;x<20;x+=17)at(x,0,()=>{
        if(i===plainPump)l('M0 -16V20',ink,5);
        else p('M-5 -14H6L4 14L-5 17Z',shade,2.4,ivory);
      });
    });
    cell(bubble,()=>{
      e(0,0,23,23,blue,5,aqua);
      e(-7,-8,9,9,frost);
    });
    cell(flare,()=>{
      p('M-29 -6H4L27 0L4 6H-29L-10 0Z',frost);
    });
    function helix(cy,hot){
      // A dark return and two bright threads, with rounded ends behind
      // the edge of the housing. The strip tiles at a period of 128px.
      for(let j=-1;j<8;j++){
        const front=j%2===0;
        for(const sign of [-1,1]){
          c.beginPath();
          for(let x=0;x<=64;x+=2){
            const y=cy+sign*20*cos(PI*x/64)*(front?1:-1);
            const sx=j*64+x+sign*8;
            if(x===0)c.moveTo(sx,y);else c.lineTo(sx,y);
          }
          c.strokeStyle=hot?(front?fire:'#bd3525'):(sign===1?'#942bff':'#0362d7');
          c.lineWidth=hot?13:10;c.stroke();
          c.strokeStyle=hot?(front?sun:brass):(sign===1?'#dd9aff':aqua);
          c.lineWidth=hot?7:4;c.stroke();
        }
      }
    }
    helix(160,false);helix(224,true);
    // Two straight chain runs share a short repeating strip. Only the
    // exposed links around the nose of the bar need individual rotation.
    c.clearRect(388,128,124,128);
    for(let i=0;i<5;i++)at(399+i*20,144,()=>{
      p('M-7 2L-6 -2L-9 -9Q1 -9 7 1Z',steel,2.4);
      p('M-7 -7L-2 -6L3 -2L-4 -5Z',ivory);
    });
    return a;
  }
  function stamp(c,i,x,y,w,h=w,r=0,a=1){
    if(a<=.01)return;
    const alpha=c.globalAlpha;
    if(a<1)c.globalAlpha=alpha*a;
    if(r){
      c.save();c.translate(x,y);c.rotate(r);
      x=y=0;
    }
    c.drawImage(moving,(i%8)*32,(i>>3)*32,32,32,x-w/2,y-h/2,w,h);
    if(r)c.restore();
    if(a<1)c.globalAlpha=alpha;
  }
  function pulse(c,i,x,y,w,h,a){
    if(a<=.01||global.SaveManager?.state?.reducedEffects)return;
    const mode=c.globalCompositeOperation;
    c.globalCompositeOperation='lighter';
    stamp(c,i,x,y,w,h,0,a);
    c.globalCompositeOperation=mode;
  }
  function power(s){
    const p=s.player;
    return max(p?.shotKickAnim||0,p?._prevWantShoot&&!p.reloading&&p.fireCooldown>0 ? .68 : 0);
  }
  function feed(s){
    const p=s.player;
    return p?.reloading?sin(PI*min(1,max(0,1-p.reloadTimer/max(.01,p.reloadTotal)))):0;
  }
  const drives=new WeakMap();
  function turn(s,t,idle,rpm){
    const p=s.player;
    if(!p)return t*idle;
    let v=drives.get(p);
    if(!v||v.id!==s.id||t<v.t){
      v={id:s.id,t,angle:t*idle};
      drives.set(p,v);
    }
    v.angle+=min(.08,t-v.t)*(idle+rpm*max(power(s),p.sawBite||0));
    v.t=t;
    return v.angle;
  }
  const motionParts={
    // The support hand and the pump follow the same stroke in AlexMotion.
    spas12(c,v,t,s){
      const f=sin(PI*min(1,max(0,((s.player?.pumpCycleAnim||0)-.12)/.7)));
      const x=(v===5?76:v===1?68:70)-11.4*f;
      stamp(c,v===1?plainPump:ribbedPump,x,v===5?18:v===1?30:26,v===5?26:32,v===5?12:16);
      const n=v<3?3:5, step=v===5?4.8:6.4;
      const charge=s.player?.reloading?1-s.player.reloadTimer/max(.01,s.player.reloadTotal):t/2.38%1;
      const head=min(n-.01,max(0,charge*n));
      const sx=(v===5?42:v<3?29:21)+Math.floor(head)*step;
      pulse(c,warm,sx,v===5?10:v===1?16:12,9,10,sin(PI*(head%1))*.9);
      pulse(c,warm,v===5?78:70,v===5?9:v===1?17:13,29,9,power(s)*.7);
    },
    chainsaw(c,v,t,s){
      const a=turn(s,t,1.58,5.6), y=v>3?25:28;
      const phase=a*1.6%1, r=7.35, pitch=PI*r/3;
      c.drawImage(moving,194.5,66,50,12,89-(5.5-phase)*pitch,y-r-.6*pitch,5*pitch,1.2*pitch);
      c.save();c.translate(89+(.5-phase)*pitch,y+r);c.rotate(PI);
      c.drawImage(moving,194.5,66,50,12,0,-.6*pitch,5*pitch,1.2*pitch);
      c.restore();
      for(let i=0;i<3;i++){
        const q=(i+phase)*PI/3;
        stamp(c,tooth,89+sin(q)*r,y-cos(q)*r,7,7,q);
      }
      if(v>=3)stamp(c,fan,41,y+4,15,15,a);
      pulse(c,warm,41,y+4,20,19,.14+power(s)*.5);
      pulse(c,white,53+39*(t/1.26%1),y-3.6,13,3,.78);
    },
    cryo(c,v,t,s){
      const u=t/2.5%1, hot=power(s), y=v>=3?13.5:15;
      pulse(c,cold,56,y,36,23,.32+hot*.53);
      if(v>1)stamp(c,star,47+18*u,y-2,7,7,0,sin(u*PI));
      if(v>=3){
        for(let i=0;i<3;i++)stamp(c,bubble,50+5.5*i,y+11+sin(t*3+i)-hot,4.6);
      }
      if(v===5){
        pulse(c,cold,92,y,23,25,.35+hot*.48);
        stamp(c,star,91,y-4,9,9,t,.6+.4*sin(t*4));
      }
    },
    m249(c,v,t,s){
      const a=turn(s,t,1.84,5.4), hot=power(s);
      if(v===5){
        for(let i=0;i<8;i++){
          const q=a+tau*i/8;
          stamp(c,link,48+12*sin(q),17-5*sin(2*q),4.6,4.6,q);
        }
      }
      if(v<3)pulse(c,warm,49,10+11*(t/1.5%1),16,7,.6+hot*.34);
      else {
        const f=t/1.75%1;
        stamp(c,star,36+17*f,17+5*sin(f*4),6,6,0,max(hot,sin(f*PI)));
      }
    },
    minigun(c,v,t,s){
      const a=turn(s,t,1.36,8.65), hot=power(s);
      if(v>=3){
        stamp(c,wheel,27,34,18,18,a);
        pulse(c,warm,27,34,22,22,.22+.41*hot);
      }
      for(let i=0;i<3;i++){
        const q=(a*.44+i/3)%1;
        const y=12+i*7+6*q;
        pulse(c,v===5?warm:white,59,y,26,3,.62*sin(PI*q));
        if(v>=4)pulse(c,warm,95,14+7*i,8,7,.16+sin(PI*q)*.43+hot*.38);
      }
    },
    lightsaber(c,v,t,s){
      const p=s.player, u=p?.meleeSwing?1-p.meleeSwing:0;
      const d=min(Math.abs(u-.16),p?.meleeStyleIdx===3?Math.abs(u-.56):1);
      const strike=max(0,1-d*9);
      pulse(c,cold,68,10,87,27,.57+.4*strike);
      if(v>=4)c.drawImage(moving,t*48%64,64,128,32,40,6.6,54,6.8);
      const f=t/1.3%1;
      pulse(c,white,39+57*f,10,22,9,sin(f*PI)*.7);
      if(v>1)stamp(c,star,98,10,6+6*strike,6+6*strike,.22,.35+.35*sin(t*5)+strike);
    },
    tesla(c,v,t,s){
      const f=Math.floor(t*15), k=power(s);
      for(let i=0;i<2;i++){
        stamp(c,bolt+((f+i)&3),60.5+13*i,7,9,10);
        stamp(c,bolt+((f+i+2)&3),60.5+13*i,21,9,9);
      }
      pulse(c,cold,54+26*(t/1.3%1),14,18,31,.54+k*.28);
      if(v>=3)stamp(c,bolt+(f&3),31,4,11,8);
      if(v>=4)stamp(c,bolt+((f+1)&3),95,14,15,11,PI/2);
      if(v===5){
        pulse(c,cold,95,14,27,28,.62+.35*k);
        stamp(c,star,95,14,11+4*k,11+4*k,t*2);
        stamp(c,star,11,14,7,7,-t);
      }
    },
    plasma(c,v,t,s){
      const k=power(s),f=t/2.09%1;
      if(v>=3){
        c.save();c.translate(62.5,21);c.rotate(PI/2);
        c.drawImage(moving,f*64,96,94,32,-13,-13,26,26);
        c.restore();
        pulse(c,warm,62.5,21,39,42,.53+.26*k+.12*feed(s));
        stamp(c,star,62.5,21,8+6*k,8+6*k,t);
      }else for(let i=0;i<2;i++){
        const u=(f*2+i*.4)%1;
        pulse(c,warm,54+i*11+u*6,10+u*19,14,14,.91);
      }
      if(v===5){
        pulse(c,warm,89,22,24,24,.51+.45*k);
        stamp(c,star,89,22,13,13,-t);
      }
    },
    railgun(c,v,t,s){
      const f=t/1.87%1, k=power(s), x=53+(v===5?36:43)*f;
      if(v>=3)pulse(c,cold,45.5,20-(f*2%1)*10,13,15,.55+.34*feed(s));
      pulse(c,cold,x,15,26,9,.69+.26*k);
      stamp(c,flare,x-4,15,18,10,0,sin(PI*f));
      if(v===5)stamp(c,star,92,15,12,12,0,k+f*f);
    }
  };

  const heights={
    uzi:85,katana:20,doublebarrel:42,mp5:46,ak47:34,m4laser:47,chainsaw:45,spas12:48,
    crossbow:38,flamer:37,scar:35,cryo:33,sniper:30,grenadelauncher:32,m249:43,
    minigun:46,rpg:32,lightsaber:20,tesla:38,plasma:55,railgun:34
  };
  const sheets=new Map();
  function bake(id,level,key){
    const sheet=document.createElement('canvas');
    const height=id==='spas12'&&level===5?32:heights[id];
    sheet.width=id==='uzi'?156:id==='katana'||id==='lightsaber'?330:238;
    sheet.height=Math.ceil(sheet.width*height/100);
    const c=sheet.getContext('2d');
    c.scale(sheet.width/100,sheet.height/height);
    drawings[id](pens(c),level);
    const entry={height,sheet};
    if(sheets.size>=6)sheets.delete(sheets.keys().next().value);
    sheets.set(key,entry);
    return entry;
  }

  function draw(c,item,img,skin,secondary){
    const id=skin?.id;
    if(!item||!Object.prototype.hasOwnProperty.call(drawings,id))return false;
    const level=max(1,min(5,skin.level|0));
    const key=id+level;
    const entry=sheets.get(key)||bake(id,level,key);
    const motion=motionParts[id];
    // Existing finish, dual-hand counters and break-action pivot all stay
    // registered to the same drawing. More costly moving parts use the atlas.
    const painted=!motion&&global.WeaponFX?.draw(c,item,entry.sheet,skin,secondary);
    if(!painted)c.drawImage(entry.sheet,0,0,item.w,item.h);
    if(motion){
      if(!moving)moving=makeParts();
      c.save();
      c.scale(item.w/100,item.h/entry.height);
      motion(c,level,skin.time||0,skin);
      c.restore();
    }
    return true;
  }
  // Paint only on a loadout change. The belt uses the same drawing as
  // the hands. No extra image request, file conversion or frame callback.
  function badge(id,level){
    const small=id==='pistol'||id==='deagle';
    if(!small&&!heights[id])return null;
    const canvas=document.createElement('canvas'),w=180;
    const h=Math.ceil(w*(small?70:id==='spas12'&&level===5?32:heights[id])/100);
    canvas.width=w+8;canvas.height=h+12;
    canvas.className='w-art-img';
    canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d');
    ctx.translate(4,6);
    const skin={id,level,small:true,time:1.94,player:{shotKickAnim:0}};
    if(small)global.WeaponSkins.draw(ctx,{w,h},null,skin,false);
    else draw(ctx,{w,h},null,skin,false);
    return canvas;
  }
  global.CelWeapons={draw,badge};
})(window);
