// The sun, clock tower, boats and working crane each have their own
// horizontal tracking rate. Both trips share the same shoreline.
(function(global){
  'use strict';
  const {pen,layer,seed,tile,brass,light,ink}=global.FieldArt;
  const {max,min,sin,cos}=Math;
  const frame={};
  // Panorama planes are painted once. The sun and the cloud banks share a
  // vanishing line. Distant factories, the broken bridge and water slide at
  // different depths, including on the long return crossing.
  // Only fixed outlines from the sky and bridge enter this small table.
  const outlines=new Map();
  function panoramaInk(c){
    const tools=pen(c);
    tools.p=(d,fill,width=0,col=ink)=>{
      let path=outlines.get(d);
      if(!path)outlines.set(d,path=new Path2D(d));
      if(fill){c.fillStyle=fill;c.fill(path);}
      if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke(path);}
    };
    tools.l=(d,col,width)=>tools.p(d,null,width,col);
    return tools;
  }
  function sky(c,w,h,disc=1){
    const {p,r,g,e}=panoramaInk(c);
    c.translate(264,0);
    r(-264,0,w,h,g(0,0,0,282,'#46375d','#49385d','#533d60','#6a4463','#934d62','#c45c66','#e97560'));
    p('M-300 164V76Q-192 79 -120 39Q-66 16 28 57Q42 29 85 48Q105 25 139 32Q180 17 229 30Q293 40 277 68L282 71Q316 61 337 82L336 88Q365 84 386 92Q402 62 450 61Q477 61 500 76L498 78Q511 78 520 81C532 64 566 73 579 65Q569 63 564 58C575 31 649 9 698 32Q723 49 700 61L709 68Q757 55 764 81L762 85Q802 89 789 105Q841 109 843 126L819 134Q821 140 799 136Q763 132 744 146L726 153Q803 152 845 164Q870 155 893 161L906 156L892 150Q904 136 938 134Q935 124 957 116Q920 114 934 105C940 84 974 55 1016 58Q1035 59 1030 66L1042 64C1074 33 1159 67 1148 80L1142 89L1154 88L1176 82L1172 79Q1210 68 1228 84L1234 83C1244 71 1263 72 1270 66Q1255 63 1254 59Q1263 33 1313 34Q1358 39 1340 51Q1383 47 1370 61Q1399 64 1409 77L1386 100L1432 104L1454 87Q1506 132 1516 134Q1574 152 1623 133Q1721 31 1788 112Q1856 74 1926 77Q1965 55 2028 95Q2150 9 2297 81V458H-300Z',g(0,25,0,272,'#784566','#844968','#934d65','#ac5667','#d26867','#f57b59'));
    // The high cloud bank is cooler on the seaward side of the tower.
    c.save();c.translate(0,68);c.scale(1,.217);
    const overcast=c.createRadialGradient(1332,70,35,1359,82,550);
    overcast.addColorStop(0,'#1b245922');overcast.addColorStop(.63,'#1b255716');overcast.addColorStop(1,'#24305500');
    r(738,-322,1240,980,overcast);c.restore();
    // Coral backlit edges and cool violet undersides.
    p('M-273 190Q-157 106 -65 166Q-1 116 96 165Q154 164 212 176L223 174C215 161 250 140 282 142Q317 99 388 119C426 68 538 104 527 124L538 126Q569 123 592 142L600 143Q641 140 659 157L660 160L707 169L604 166L586 162L518 153Q545 149 507 141Q489 137 468 142L478 148Q417 143 390 158Q445 161 555 181Q462 183 398 194L365 195L372 191Q337 185 306 197L314 199H279Q223 190 190 196Q79 203 -4 197L-273 213Z',g(0,104,0,211,'#f7755b','#f7775a','#fb7c58'));
    p('M984 240C1119 208 1160 170 1314 189Q1429 130 1539 184Q1610 151 1720 210L1822 281Q1298 235 984 240Z',g(1290,178,1291,248,'#c45d65','#e26966','#dc686900'));
    p('M602 231L674 219Q688 200 727 200L732 197L729 197C739 176 805 146 854 181Q871 174 879 184Q894 177 916 179C923 165 979 138 1030 153H1037Q1071 119 1151 129Q1167 128 1177 134C1242 118 1302 145 1281 159L1309 165Q1323 150 1350 150C1381 123 1446 132 1450 160Q1475 159 1485 179Q1534 159 1584 193Q1623 182 1674 198C1720 182 1764 177 1791 189Q1807 164 1844 173Q1908 123 1986 152Q2101 89 2235 139V234L2012 207L1809 223L1661 206Q1613 199 1499 212C1497 201 1477 196 1456 194Q1469 183 1454 174C1422 150 1358 151 1344 187L1334 186Q1297 175 1234 179L1277 167Q1249 145 1182 156Q1069 152 1084 188Q1021 180 979 193L994 196Q936 192 901 201L868 204C893 192 811 189 786 212L799 212L774 217Q737 212 697 225L701 226Z',g(727,199,1640,218,'#ff8555','#fb7957','#fa7758','#f57b64'));
    p('M636 231L714 215L789 216L893 191Q931 191 965 196C1072 202 1086 177 1163 185Q1241 169 1351 190Q1367 149 1430 158Q1484 163 1457 194Q1504 191 1501 214L1579 205L1687 217L1791 210L1879 235L1467 265L1020 219L934 214L832 231L769 222Z',g(1219,165,1223,269,'#cd6368','#e77361','#e6746a00'));
    p('M-300 210L-44 229Q96 218 161 223L145 226Q253 210 396 228L219 241L4 240L-300 246ZM278 287L319 278Q352 274 373 275Q384 253 428 262L442 266Q454 254 483 256C469 247 512 209 562 236Q577 233 592 247L591 253Q621 248 637 257L689 266Q510 266 505 279L524 279Q436 287 278 287ZM462 305L560 293L548 292Q579 276 748 285Q631 290 577 299L590 301L518 305ZM1147 246Q1184 234 1254 227Q1272 215 1288 221C1309 201 1408 224 1386 237L1478 251L1330 250Q1302 242 1147 246ZM1581 269L1691 251Q1732 215 1801 236Q1864 203 1944 248L2220 250V277Z',g(0,213,0,301,'#fd8c5c','#ff994f','#ff9d50'));
    p('M848 227L1007 218L934 213L885 220ZM-240 318L-103 306L156 318L398 300L210 327L-200 345Z','#ff97685a');
    const heat=c.createRadialGradient(683,435,8,689,460,295);
    heat.addColorStop(0,'#ffb155');heat.addColorStop(.4,'#ff994a96');heat.addColorStop(.79,'#ff814a21');heat.addColorStop(1,'#ff7d4600');
    r(220,0,923,456,heat);
    r(-264,215,w,241,g(0,215,0,427,'#ff784800','#ff793812','#ffae4684'));
    r(-264,216,w,240,g(0,216,0,456,'#fc7b4d00','#ff955a20','#ffc58354','#ffbb716c'));
    const warmth=c.createRadialGradient(679,387,11,641,401,339);
    warmth.addColorStop(0,'#ff82402a');warmth.addColorStop(.52,'#ff764121');warmth.addColorStop(1,'#ff752e00');
    r(216,0,862,456,warmth);
    const violet=c.createRadialGradient(1642,521,8,1582,489,620);
    violet.addColorStop(0,'#afa0c994');violet.addColorStop(.43,'#b991c063');violet.addColorStop(.74,'#be83aa1d');violet.addColorStop(1,'#c1839900');
    r(911,0,1337,456,violet);
    p('M-275 320Q51 283 204 312Q298 324 399 356Q482 374 542 426L-274 450Z',g(25,294,39,408,'#f9757a00','#d5709425','#b7749b5b'));
    p('M984 253Q1051 212 1165 213L1232 224L1094 224Z M1290 243Q1366 211 1416 230L1390 236L1642 256Q1476 246 1352 252Z','#ff866c30');
    e(689,380,70*disc,69.8,g(0,310,0,451,'#ffed7d','#ffeb7e','#ffe179','#ffbf70'));
    p('M558 381L610 376L779 378L742 385L683 388L604 386ZM619 391L718 394L762 395Q751 418 724 438L653 438Q626 423 619 391Z',g(0,377,0,433,'#ff9855a4','#ffac5977','#ffa95b1a'));
    p('M-270 374L4 363Q95 358 179 379Q236 342 296 371Q354 368 437 377Q532 388 601 426L690 477Q749 404 814 393Q893 372 948 363Q1052 312 1204 343Q1307 312 1399 340Q1492 330 1550 316L1655 305L2078 343L2228 303V463H-270Z',g(0,335,0,455,'#d9789779','#b184a5a6','#9a739dae'));
  }
  function clocktower(c,w,h){
    const {p,r,s,e,g,l}=pen(c);
    // Harbour haze is deeper on the unlit, east-facing walls.
    c.translate(462,-80);
    const rng=seed(13571);
    const base=456,back='#95759b',edge='#ad7893',dusk='#5d567c';
    const west=g(0,346,0,456,'#956b8c','#846c92','#7d658d');
    const lightWall=g(0,283,0,456,'#70618a','#6e648f','#746e98');
    const wall=g(0,158,0,458,'#545079','#5d547e','#65628e','#766e98');
    const haze=g(0,362,0,456,'#96729500','#9278a13f','#9a8dbb9c');
    function windows(x,y,n,m,dx=14,dy=21){
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){
        const a=rng(),b=rng()*3;
        if(a<.29)continue;
        const left=x+i*dx+(b-1.6)*.73,top=y+j*dy+(a-.6)*3.2;
        r(left,top,3+b,4+b*1.46,a>.87?'#df9d9494':'#b18c9fb0');
        if(b>1.92)r(left,top,1.24,2.1+b,'#efa1866e');
        if(a<.52)r(left,top+3.1,3+.4*b,1.4,'#42365d3b');
      }
    }
    function wing(x,y,b,col,top=true){
      r(x,y,b,base-y,col);r(x,y,Math.min(9,b*.17),base-y-39,edge);
      r(x+b*.58,y,3.6,Math.min(base-y,79),'#504e7936');
      if(top)r(x-4,y-5,b+7,6,dusk);
      windows(x+12,y+11,Math.floor((b-9)/15),Math.floor((409-y)/20));
    }
    function stack(x,y,n,b){
      c.save();c.translate(x,y);c.scale(b/28,1);
      const h=base-y;
      p('M2 5H25L32 '+h+'H-8Z',lightWall);
      p('M2 7H6L5 '+h+'H-8Z',edge);
      r(-4,0,35,11,dusk);
      for(let j=0;j<n;j++){
        r(4-j*.51,26+j*23,22+j,4,'#c7929a');
        r(4-j*.51,30+j*23,14,9,'#554c7352');
      }
      c.restore();
    }
    // Smaller buildings on the far shore deliberately leave a valley
    // around the sunset. This silhouette survives behind the moving ferry.
    for(let i=-525;i<2500;){
      const b=17+rng()*73,y=402+rng()*33;
      if(i<90||i>850)r(i,y,b,base-y,back);
      i+=b-1;
    }
    p('M-27 393L59 389L129 369L158 381H196L214 397H243L258 380L278 375L295 378L312 369L327 371L337 407H380V451H-27Z',g(0,368,0,418,'#ab728a35','#95658a81','#a9769ab0'));
    p('M-481 415H-450V348H-400V379H-352V353H-300V398H-211V325H-184V387H-127V368H-79V396H-4V375H8V390H30V396H88V382H96V388H126V425H153V406H174V420H197V421H206V418H227V433H248V408H282V408H293V405H306V430H329V421H346V430H363V419H392V357H437V408H449V399H471V415H499V437H518V427H537V406H564V424H571V421H608V431H695V428H719V417H746V426H767V422H778V400H811V414H852V378H882V399H917V458H-481Z',west);
    p('M104 394H126V431H151V408H166V421H183V429H210V421H226V433H247V419H289V404H303V410H310V431H328V425H363V421H391V436H433V424H458V410H473V419H502V439H535V432H565V422H579V444H740V421H781V411H802V423H822V416H851V397H876V426H902V456H109Z',g(0,403,0,458,'#876994','#817097','#87769b'));
    r(60,384,13,16,west);r(449,406,33,12,west);
    p('M281 408Q281 383 292 382Q318 378 323 404V432L308 429L306 408Z','#88698981');
    p('M151 405Q174 411 196 404L197 417H224L226 434H151Z','#8a698e64');
    windows(405,371,2,1);r(406,371,5,7,'#b88396');
    r(851,407,10,15,'#926687');r(863,379,2,27,'#ab7689');
    r(894,350,14,9,lightWall);r(913,345,3,8,dusk);
    r(893,349,25,11,lightWall);r(914,345,2,5,dusk);
    r(892,353,79,78,lightWall);wing(865,369,98,lightWall);
    r(997,340,86,116,lightWall);windows(1005,354,5,2);
    r(1003,339,51,2,'#ac889494');r(1042,339,9,65,'#534e7526');
    p('M860 365L874 362L886 364H897L906 359L907 364H951V367H881V375H870V367H861Z','#79618c');
    r(1250,339,91,89,lightWall);windows(1262,352,5,3);
    r(1266,345,48,3,'#a7819075');r(1309,348,6,56,'#5e537633');
    p('M1365 408V336L1390 330H1406V346H1413V332H1436V363H1467V410L1495 412V385H1518V362H1533V352H1555V411H1585V399H1609V354H1681V386H1683V379H1709V454H1365Z',lightWall);
    windows(1617,365,3,2);
    for(const [x,y] of [[1379,350],[1395,357],[1417,345],[1427,345],[1269,371],[1248,392],[1446,380],[1522,374],[1644,387]]){
      r(x,y,4.2,5.3,'#c89aa28b');
    }
    for(const [x,y,b]of [[1685,308,90],[1781,329,56],[1864,299,89],[2011,368,51],[2092,306,81],[2230,344,79],[2330,362,60],[2393,324,89]]){
      wing(x,y,b,lightWall);
      r(x+9,y-12,31,9,dusk);
    }
    stack(1472,298,3,26);stack(1558,236,4,28);
    stack(1843,262,3,24);stack(1981,236,5,32);stack(2037,246,4,25);stack(2317,309,3,22);
    for(const x of [951,1323]){
      wing(x,312,47,wall);
      r(x+13,295,23,11,wall);r(x+23,286,1,9,'#ae7587');r(x+22,321,3,82,'#ad8b9b93');
      r(x+34,321,2,18,'#b88895a8');
    }
    wing(1360,365,108,lightWall,false);
    r(1370,361,97,4,'#b891a27c');
    wing(1060,296,43,wall);wing(1210,295,52,wall);
    wing(1101,206,27,wall);wing(1199,207,26,wall);
    // The thin west faces turn into the same gold as the river.
    p('M1101 209L1113 207L1114 403L1103 413L1103 293L1100 291Z',g(1101,206,1106,396,'#e57567','#dc7a73','#d87f79','#be7587'));
    r(1105,227,1.65,14,'#97556888');r(1103,214,1.4,74,'#f888647c');
    s(1113,210,1114,369,'#b06975',1.45);
    p('M1098 203L1118 201L1122 205L1097 208Z','#e98a70');
    p('M1097 207L1121 205L1120 209L1097 212Z','#514875');
    wing(1216,385,107,lightWall,false);
    r(1236,382,69,3,'#b18da5ab');
    // Signal station, including the clock hands and copper-lit west gable.
    r(1122,160,79,295,wall);r(1126,161,11,245,g(1131,163,1130,406,'#df7669','#cf7475','#ce797e','#b67a8e'));
    r(1126,163,1.3,217,'#b16b78ac');
    r(1139,164,45,5,'#4d476b6b');r(1141,165,4.3,108,'#5c537c');
    r(1176,164,10,242,'#433e6529');r(1198,164,3,242,'#57456d');
    p('M1131 154L1163 102L1201 154Z','#444066');
    p('M1131 154L1161 104L1151 133L1142 154Z','#fb8b53');
    l('M1163 108V92M1162 103L1175 102L1165 107','#504066',1.7);
    r(1134,152,74,9,'#a67991');r(1114,158,94,5,'#4f456e');
    s(1120,157,1206,157,'#ce7882',1);
    for(const x of [1156,1171,1186]){
      r(x,170,3.1,50,'#80678a');r(x,280,3.35,x===1171?110:96,'#9b7899b8');
    }
    for(const x of [1148,1163,1186]){
      for(let i=0;i<11;i++){
        const y=182+i*21;
        if(y>219&&y<280)continue;
        const u=x===1163?-1.5:x===1186?.5:.2;
        r(x+u,y+.42*u,i<2?3:4.7,i===5?8:i%2?4:6,i%3?'#ae829d':'#c795a5a9');
      }
    }
    e(1167,248,25,24.5,'#4b4266');e(1167,247.5,21.5,20.7,g(1147,237,1182,262,'#d39387','#ab8599','#a988a1'));
    p('M1149 255Q1143 240 1156 232Q1163 226 1174 229Q1151 231 1149 255','#f0b1858c');
    for(let i=0;i<12;i+=3){
      const a=i*Math.PI/6;e(1167+16*cos(a),247+16*sin(a),1.1,1.35,dusk);
    }
    p('M1150 253L1179 232L1181 234L1155 262Z','#eb9d811c');
    l('M1167 232L1167 249L1177 243','#454266',2.8);
    l('M1167 249L1157 258','#806480',1.4);e(1167,249,2.4,2.4,'#484266');
    // The lower blocks and second line of roofs are close in value.
    // Small silhouettes on the far bank leave breaks in the haze.
    p('M719 429H758V425H782V415H802V423H842V414H863V402H881V420H925V408H946V393H957V410H991V399H1034V406H1074V391H1094V405H1162V415H1181V405H1218V411H1273V399H1295V411H1343V398H1381V405H1416V398H1433V405H1475V392H1528V411H1612V405H1690V458H719Z',g(0,395,0,456,'#72598555','#70648c88','#87779caa'));
    r(866,378,4,19,'#9b7896');r(879,371,66,2,'#9a82a055');
    for(let i=0;i<39;i++){
      const x=871+i*14.2,y=378+rng()*26;
      if(rng()<.45||x>1095&&x<1228)continue;
      r(x,y,3+rng()*3,4+rng()*2.2,'#c598a473');
    }
    c.globalCompositeOperation='source-atop';
    r(-462,362,w,94,haze);
    r(-462,355,w,102,g(0,356,0,457,'#9180a600','#86799f46','#897fa4d4'));
    r(-462,387,w,69,g(0,387,0,456,'#81759f00','#82749b8b','#9186ac70'));
    c.globalCompositeOperation='source-over';
    r(-462,409,w,47,g(0,409,0,456,'#8e82ad00','#8f85a920','#917fa760'));
    p('M-481 428Q-51 444 229 427L424 421Q635 459 836 427Q1131 399 1308 426Q1459 411 1874 421V457H-481Z',g(0,409,0,454,'#ac85a600','#8676a04b','#8179a075'));
    p('M-482 444L54 435Q281 449 396 438Q605 448 823 441L947 431Q1118 404 1326 438L1532 426L1781 439V458H-482Z',g(0,419,0,454,'#9886b015','#ac9bbc20','#a497b54a'));
    const low=c.createRadialGradient(672,466,5,672,466,206);
    low.addColorStop(0,'#fa934d53');low.addColorStop(1,'#e7956300');r(397,197,553,260,low);
    p('M-462 431H330Q419 443 519 444L649 456H-462Z',g(0,431,0,456,'#725d8f00','#7059874c'));
  }
  function ripple(c,w,h){
    const {p,r,g}=pen(c);
    // The change in hue between bands is deliberate. Pale, overlapping
    // crests near the skyline open into longer calm patches in front.
    const deep=c.createLinearGradient(0,0,0,h);
    for(const [at,col] of [[0,'#50678d'],[31,'#405e82'],[43,'#32587a'],
      [78,'#285374'],[92,'#1f4a69'],[145,'#1a4563'],[199,'#16405d'],[258,'#153f5c']]){
      deep.addColorStop(at/258,col);
    }
    r(0,0,w,h,deep);
    const crest=g(0,14,0,212,'#536e92','#3d6080','#315b79','#2e597a','#2e5e7d');
    const hollow=g(0,22,0,197,'#264e7345','#183f6368','#102f4d47');
    for(let i=-1;i<=1;i++){
      c.save();c.translate(i*w+74,0);
      p('M-263 12Q-113 4 38 11L97 12Q208 4 283 12L406 7L367 13L512 12Q427 17 314 18L181 12L93 15L-95 12Z M494 25Q575 17 614 21L712 21L764 16Q817 20 901 16L1102 22L1033 33L835 27L754 32L733 29Z',hollow);
      p('M-91 18Q38 27 81 20L123 20Q213 26 250 22L356 24L302 27Q270 31 204 29L111 30L123 27L-58 24Z M-21 38Q64 37 95 39L120 40L238 32Q356 24 390 35L568 33L482 44L329 39L156 44Z M401 26Q499 20 531 23L605 22L550 28L611 30L456 32Z M610 38L836 34L768 39L879 44L697 39L646 45Z',crest);
      p('M-181 47Q-52 34 83 40Q130 48 183 44L293 39Q391 35 459 47L337 49L271 52L134 49L-10 49L8 46Z','#2e577b');
      p('M-149 63Q-45 54 46 61Q101 70 173 68Q259 67 298 63L402 64L326 69L261 70L222 76L132 71L30 74L-67 70Z',crest);
      p('M-73 78Q42 74 71 83L135 83L186 76Q284 66 425 71L561 66L532 71L666 69L580 78Q487 75 405 78L490 85L368 88L438 93L285 86Q236 86 264 96L342 109Q260 107 220 112L168 121L142 122Q179 117 253 110L202 97L141 88L-33 86Z',g(0,63,0,112,'#396281','#315b7b','#2d5878'));
      p('M240 61Q274 58 357 60Q431 65 487 58L532 57L501 62L575 60L483 67Q388 64 298 64Z M688 67Q741 54 847 55L812 60L984 59L912 65L1028 72Q930 84 819 72L778 68L652 75Z','#3c6382');
      p('M-35 121Q11 120 44 117L146 124Q218 109 335 109L486 105L447 111L494 114L586 112L484 123Q410 121 344 128L399 136L493 142Q436 149 369 152L334 153L368 159Q411 162 429 168L362 171Q296 168 273 161Q257 150 422 150L377 144Q362 140 287 143Q190 149 101 139L195 132L92 130Q2 137 -46 131Z',crest);
      p('M-77 181Q-32 174 38 181L95 177Q122 172 163 177Q226 185 317 182Q382 180 439 173L544 177L635 176L546 184Q522 190 489 191L453 198L507 201L433 202Q297 198 211 200Q130 199 170 191L192 187Q117 192 53 187L5 190L68 185Z',g(0,173,0,202,'#31607e','#2a5978'));
      p('M80 191Q150 185 247 194L182 189L260 189L184 185L155 190Z M539 217Q603 194 654 202L713 204L885 202L784 215Q754 220 620 218Z',hollow);
      p('M-199 96Q-119 88 -49 93L6 89L104 91L37 96Q-15 101 -39 103L32 110L-16 112L-179 109Q-221 101 -95 98Z M537 108Q598 93 665 98L770 96L817 91Q892 100 913 100Q953 103 1048 107L869 110Q841 107 793 114Q693 121 590 114L677 109Z M563 156Q679 151 713 142L785 137Q857 137 922 147L1094 140L1148 149Q1081 153 984 156Q857 171 819 165L852 157L764 160Q699 172 597 163L693 160Z',crest);
      p('M667 191Q752 183 799 188L948 178Q1004 184 1022 181L1137 181L1058 192Q1009 204 945 198L986 194L929 193L826 204L735 202Z M523 214Q663 192 748 197L795 204L757 211L842 214L702 218L655 222L484 219Z','#2a5673');
      p('M86 46L135 42L249 42L210 44L310 41L244 45L111 46Z M570 114L665 116L741 111L720 118L612 120Z M151 193L215 193L247 191L206 197Z','#7790a226');
      c.restore();
    }
    r(0,0,w,17,g(0,0,0,17,'#947fa54a','#876e9b18','#84699300'));
  }
  function shimmer(c,w,h){
    c.translate(-252,-454);
    const {r,p,g}=pen(c);
    c.save();c.translate(678,498);c.scale(1.37,1);
    const halo=c.createRadialGradient(0,0,5,0,0,187);
    halo.addColorStop(0,'#ffb3784d');halo.addColorStop(.51,'#ffa86229');halo.addColorStop(1,'#ffad5c00');
    r(-220,-44,440,275,halo);
    c.restore();
    p('M255 456L471 454L734 454L905 462L710 461L672 474L543 470L322 472L498 465ZM355 491L583 483L667 486L907 484L807 488L690 489L717 493L537 495ZM302 515L489 507L771 511L941 508L906 512L771 516L714 522L643 519L412 514ZM264 552L326 551L443 544L683 543L726 548L591 550L509 560L377 555ZM503 572L685 558L877 564L711 566L713 572L579 569ZM401 590L584 578L809 592L619 592L558 598ZM348 609L423 600L539 606L471 611ZM717 611L881 605L912 607L778 613Z',g(0,454,0,666,'#ffab5d42','#ffb66721','#ffcc7313'));
    p('M273 464L517 461L643 462L812 461L646 463L422 463ZM421 480L541 478L637 480L497 481ZM545 512L781 501L876 504L679 507ZM484 537L584 531L786 542L657 539ZM327 549L459 545L418 550ZM757 554L806 553L836 555L778 557ZM486 587L816 588L758 590L602 589ZM517 598L594 598L555 600ZM403 610L543 607L568 609L471 611ZM679 621L835 619L771 622Z','#f3ac5c48');
    const gold=g(0,454,0,683,'#ffb85f','#ffa95a','#ffa853','#f69850');
    const flare=g(427,0,843,0,'#d58c78','#e69569','#ffbd5b','#ffb555','#f29e59','#b77f70');
    // Narrow at the horizon, then split into asymmetric curling edges.
    // These are reflections on separate waves, with blue water between.
    p('M451 455L636 453L892 454Q854 456 804 456L726 458L805 459L706 461L740 462L609 463L542 462L579 460L632 458L545 456Z',flare);
    p('M631 463L726 463Q749 466 827 466Q780 469 731 472Q706 474 658 475Q693 477 776 479L790 480L605 478Q539 476 451 474Q414 473 461 471Q608 468 631 463Z',flare);
    p('M506 472Q581 469 628 474L674 475L647 476L679 478L557 476Z','#e79368');
    p('M532 463L634 462L680 462L636 465L614 464L584 464Z M639 475Q667 475 685 473L747 474L695 477Z',g(546,460,744,467,'#756a8daa','#98678673','#d77c5d6e','#524f8b97','#436287ad'));
    p('M487 490Q544 487 607 483L678 479Q808 479 842 482L781 487L715 489L775 491L706 494L647 495L609 495L566 494L584 492Z',gold);
    p('M498 489L680 480L776 480L847 481L720 482L597 487L686 488L617 489Z','#ffc05d85');
    p('M434 515Q581 503 716 502L841 506Q831 510 727 514L746 516L705 517L656 519L579 521L525 519Z',gold);
    p('M516 532Q602 527 674 524L722 525Q758 527 804 529L739 533L750 534L716 537L675 538L626 538L567 535Z',gold);
    p('M303 552L384 549L441 548Q489 543 517 545L642 553L737 556L816 562L874 564L811 567L768 570L707 572L645 571L601 568L632 558L503 559L418 556L406 555Z',gold);
    p('M421 589Q482 584 562 581L729 591Q712 593 621 593L572 599Q529 597 480 592Z',gold);
    p('M349 607L389 604L423 603L498 606L464 609L407 610Z M402 640L450 637L504 640L457 644Z M739 666Q797 658 824 662L871 664L814 669Z',gold);
    p('M342 514L421 512L393 515Z M747 607Q806 600 865 606L811 610Z M815 508L921 508L856 510ZM796 482L888 483L852 485ZM508 636L608 636L598 640L564 640ZM236 581L313 580L274 583Z','#fea557e0');
  }
  function span(c,w,h){
    const {p,r,l,s,g}=panoramaInk(c);
    // The asymmetric suspension cables and the loose ends hang from the
    // same crossing; its pier descends into the moving water below.
    c.translate(411,0);
    const shadow=g(0,0,0,460,'#332854','#402e52','#322b51','#2e284e');
    const beam=g(0,163,0,359,'#87425b','#8b4960','#70405f');
    r(40,335,20,158,shadow);r(48,356,9,131,'#52365c');
    p('M44 342L57 355V481L51 472V397L48 371H44Z','#72416274');
    s(57,367,57,478,'#73405e',2.4);
    p('M37 485V480H62L67 485Z','#4a3659');
    p('M-29 486L92 485V504L-33 508Z','#49345d',4,'#31274e');
    p('M-26 490L20 489L24 507L45 504L-26 507Z','#664262');
    l('M49 486V500H70V486M18 491L19 505M-116 512L31 512','#2e274c',3.3);
    p('M44 488H65L64 491H51L51 497H47ZM0 487H26V490Z','#88557187');
    p('M148 360Q198 394 184 439L189 438Q202 398 160 363Z',shadow);
    l('M145 357L164 375M253 354Q291 374 307 396M263 351L282 363L314 387M271 357L282 363Q307 371 333 389M270 352L303 362L340 377M259 340L327 367',shadow,5.1);
    p('M269 358L282 360L315 379L292 370L299 377Z M289 353L326 366L322 369L295 359Z','#37294d');
    p('M-429 272L-155 264L309 330V351L282 355L250 379L60 360L-40 383L-414 325Z',shadow);
    p('M-425 283L-1 343L189 368L234 367L253 376L44 361L-412 307Z','#49345d');
    // Uneven spans at the fractured end of the deck.
    const spacing=[-5,52,112,192];
    for(let i=-6;i<spacing.length;i++){
      const x=i<0?-11+i*63:spacing[i],y=343+i*8;
      p('M'+(x-8)+' '+(y-5)+'l55 -37 1 8 -45 32Z',i===3?'#443254':beam);
    }
    p('M-415 208L327 331L327 341L313 343L-412 232Z',beam);
    p('M-62 275L106 299L221 321L179 318L312 339L318 341L126 313L-24 290Z',g(-61,289,320,344,'#905065','#804661','#975467'));
    p('M281 323L311 328L324 332L306 330L285 328Z','#b66161');
    l('M-410 210L119 295M125 296L218 311M231 313L312 326','#f38a5d',2.35);
    p('M-418 199L-113 251L221 308L376 334L378 340L225 312L-417 205Z',shadow);
    p('M46 109L58 122V283L46 280Z',g(51,122,52,280,'#3b2a50','#4a3158','#55395f'));
    p('M53 119L56 121L56 279L54 277Z','#a45a6f69');
    // The pair of main cables separates at the old tower and converges
    // towards the damaged abutment. Hangers end on the deck below.
    l('M-429 233C-302 218 -80 85 -24 -54',shadow,7);
    p('M-14 -36C22 23 64 77 105 124C170 201 238 251 284 273C319 289 350 296 374 298L377 306Q330 305 287 286C238 267 171 216 105 141Q18 42 -27 -32Z',shadow);
    p('M-29 -12Q-10 34 31 88Q88 165 149 206C216 259 274 283 372 299L376 305C296 294 215 269 146 215C88 172 32 111 -11 43L-33 0Z',shadow);
    l('M-15 -36C32 31 72 92 128 157Q224 259 286 279Q334 299 374 301','#522f5056',2);
    for(const [x,y,b,d] of [[-291,170,234],[-237,144,236],[-186,121,248],[-141,86,254],[-87,52,268],[-30,16,269],[28,87,278],[48,116,279],[58,130,282],[74,95,286],[97,124,290],[124,154,294],[143,175,295],[179,209,301,3],[190,217,303],[228,245,310],[239,251,312],[278,277,319,-5],[281,278,320,2],[329,294,329,-3]]){
      s(x,y,x+(d||0),b,shadow,x===48?4.8:x===143||x===74||x===58?4.25:3.05);
    }
    l('M330 295Q336 348 337 352M372 301L377 355L380 361M179 223Q179 280 185 288',shadow,2.9);
  }
  function ship(c){
    const {p,r,l,e,g}=pen(c);
    // Keep the horizon visible through the funnel plume and rigging.
    p('M100 48Q103 36 85 34Q64 36 61 24Q35 31 16 15L28 17Q18 14 14 2Q32 17 51 9Q67 7 76 17Q85 12 96 23Q107 24 106 48Z',g(40,19,104,40,'#65406132','#6442598c','#523757c2'));
    const wire='#563853';
    l('M37 67Q75 29 105 27L170 14L239 61M167 35L177 14M196 58L218 42M74 63L71 31M45 62L46 52H66',wire,1.3);
    r(169,9,3,44,wire);r(155,19,31,2,wire);
    e(170.5,9,2,2,'#ffb866');
    p('M172 11Q181 8 196 14L217 12L209 17L217 21Q198 25 193 21Q180 17 172 20Z',g(172,9,211,20,'#fb8755','#cb5048','#a04652'));
    p('M91 54L89 33L106 33L111 55Z','#433553',1.7,wire);
    p('M90 41L91 35H105L107 41Z','#b46159');
    l('M88 33H107','#4f3652',3);
    p('M56 59H80V51H124L131 43H153L155 35H188L194 46H201L212 62H63Z',g(137,37,142,60,'#a85e56','#674056','#413450'),2,wire);
    p('M127 53L131 44H200L202 49H138L135 58H125Z','#4a3049');
    l('M124 44H200M78 52H116M152 35H187','#d67856',2.4);
    l('M78 52H103M125 44H157M152 35H169','#ffc872',1.36);
    for(let i=0;i<5;i++)r(139+12*i,48,8,7,i%3?'#ffc162':'#332644');
    for(let i=0;i<3;i++)r(90+10*i,55,6,4,i===1?'#e98a55':'#281e3a');
    l('M36 65V55H71V65M214 60V49L253 42V53M228 57V46M242 57V45',wire,1.5);
    p('M18 61Q161 65 260 48Q244 63 237 78L229 88H51Z',g(126,56,128,88,'#984751','#7c3e52','#3a2a46'),2.1,'#392c48');
    p('M34 73Q175 74 246 63L235 83L181 86L209 78L47 82Z','#392e49');
    p('M166 63L250 52L232 59L239 59L207 66L216 62L183 68Z','#aa5956');
    for(let i=0;i<10;i++)e(72+14*i,67-(i<4?0:i-4),2.35,2.1,i%3?'#472541':'#ed8c5c');
    l('M20 61Q158 65 258 48','#efa55e',2.7);
    l('M20 61L102 62M193 56L235 51','#ffce7d',1.55);
    p('M1 83L36 85L24 80L64 84H208L231 82L242 76L240 81L269 77L251 83L266 85L222 88H29Z','#44648a');
    p('M5 84L62 84L47 87L78 88L15 88L37 86Z M210 85L244 81L238 84L269 84L227 87Z','#95829a');
    p('M46 89H219L194 91L218 92L103 94L119 92Z','#243b5bbd');
  }
  function wake(c){
    const {p}=pen(c);
    p('M2 5L87 1L128 2L152 0L212 3L271 2L194 8L196 11L126 11L84 9Z M49 14L134 13L205 15L131 19Z M127 22L218 21L194 25L147 24Z','#2f3c5aab');
    p('M125 5L181 4L190 6L166 8Z M157 11L191 11L166 13H146Z M132 17L158 16L172 18H130Z M166 25L201 25L194 26L155 27Z M107 32L157 30L148 33Z','#e8895180');
    p('M141 7L197 4L166 7Z M151 18L159 17L164 18L152 19Z','#ffd58899');
  }
  function gantry(c){
    const {r,p,s,l,e,g}=pen(c);
    c.translate(288,292);
    const steel='#342442',shadow='#25203d',rust='#744054';
    // Riveted legs, breezeways and the cross braces behind the ladder.
    l('M-42 -38L16 -94L-26 -145L13 -171 M-40 -98L-10 -81L31 -34',steel,7);
    l('M-40 -41L7 -87M-30 -146L9 -168','#995061',2.2);
    p('M-61 -17L-41 -94L-23 -207H8L35 -91L49 -15L21 -16L-6 -152L-34 -14Z',g(-59,-142,39,-126,'#9b4650','#64324c','#392a47'),3.25,steel);
    p('M-19 -194L-22 -131L-50 -23L-58 -19Z M-3 -169L9 -167L14 -105L23 -45L33 -24H23Z','#e06643');
    p('M-36 -108L-42 -66L-54 -30Z M-6 -166L-1 -153L1 -141Z','#ffb04d');
    p('M-17 -206H11L38 -64L21 -109L11 -152H-19Z','#33243e');
    p('M-71 -7V-27H-25V-9M12 -5V-26H59L63 -8Z',rust,3,steel);
    for(let i=0;i<11;i++){
      const x=-29-2.34*i,y=-159+i*12;
      s(x,y,x+15,y,steel,4.2);s(x+2,y-1,x+13,y-1,'#ffb367',1.8);
    }
    l('M-30 -165L-56 -27M-13 -165L-39 -27',steel,3.8);
    l('M-31 -164L-57 -29','#e97e51',1.64);
    l('M-240 -232L-6 -274L99 -229M-105 -229L-6 -274L18 -232',steel,2.7);
    p('M-26 -234L-12 -275H-2L11 -233H0L-8 -260L-14 -234Z',rust,2.6,steel);
    l('M-24 -238L-12 -273','#ffb85a',2);
    r(-14,-278,13,5,'#c75341',steel,1.8);r(-12,-283,6,6,'#ff9650');
    // Open lattice. The sun and parallax skyline show through the jib.
    for(let x=-263;x<92;x+=27){
      s(x,-232,x+13,-211,steel,5.25);s(x+13,-211,x+27,-232,steel,5.25);
      s(x,-232,x+13,-211,'#a04c51',2.6);s(x+13,-211,x+27,-232,'#73354d',2.6);
    }
    r(-268,-235,379,6,'#cc563d',steel,2.65);
    r(-267,-235,378,2.1,'#ffae4d');
    r(-268,-212,379,6,'#854153',steel,2.5);
    r(-265,-212,327,1.7,'#e27755');
    r(-269,-235,6,28,'#9c4644',steel,1.85);
    for(let x=-262;x<64;x+=54){
      e(x,-232,2.1,2.1,steel);e(x+13,-209,1.7,1.7,'#ff9453');
    }
    r(-169,-216,29,16,rust,steel,2.5);r(-168,-214,26,3.2,'#ee6d46');
    for(const x of [-162,-148])e(x,-206,4,4,steel);
    l('M65 -239V-258H108V-243M87 -257V-244',steel,2.33);
    r(54,-245,60,55,'#463454',steel,3);
    r(55,-244,59,5,'#b65550');
    r(55,-231,7,40,'#794859');
    for(let j=0;j<4;j++)r(64,-237+11*j,43,5,j===0?'#ab5560':'#713652');
    r(91,-215,26,25,shadow,steel,2.4);
    l('M-6 -206L10 -183L0 -179H-55',shadow,6);
    p('M-66 -202L-53 -217H-14L-9 -166H-69Z',g(-66,-212,-34,-166,'#ee8347','#bc4741','#63334e'),3,steel);
    p('M-60 -200L-50 -212H-21L-19 -184H-62Z',g(-51,-214,-33,-187,'#aa5965','#4a3659','#2c2846'),3,steel);
    p('M-59 -199L-49 -210L-37 -210L-59 -187Z M-53 -187L-29 -210L-24 -210L-47 -187Z','#e58156');
    l('M-36 -212V-185',steel,2.8);
    l('M-68 -170L-65 -200L-52 -215H-17','#ffaf50',2.45);
    p('M-69 -172H-19V-167H-69Z M-40 -180H-21L-26 -176H-38Z','#55314b');
    r(-73,-222,60,5,'#a7423f',steel,2);
    l('M-69 -222H-21','#ffc55e',2.2);
    r(-94,-24,178,21,'#442d46',shadow,3.2);r(-93,-23,174,4,'#c95947');
    r(-92,-23,74,2,'#ffa04c');
    for(let i=0;i<6;i++)r(-83+i*26,-15,21,6,'#342341');
    p('M-118 -4H138L114 19H-102Z',g(-81,-8,-83,19,'#773853','#302941','#232341'),2.4,shadow);
    l('M-115 -3H75','#934852',2.6);
    for(const x of [-90,-48,66,100]){e(x,7,6,6,shadow);e(x,7,3,3,'#49324e');}
    p('M-170 17L-86 14L-42 17L31 16L45 18L141 15L114 19L152 21L64 22L83 26L-38 25L-146 29L-110 25L-130 21L-68 20Z','#22334ec9');
    p('M-153 16H-94L-87 18H-111Z M-97 22L-77 21L-61 23H-84Z M95 18H140L109 20Z','#837189');
  }
  function cradle(c){
    c.translate(94,0);
    const {r,p,l,e,g}=pen(c),rope='#362342';
    l('M-7 0L-6 50M7 0L6 50',rope,2.6);
    p('M-12 44H12L10 56L3 62H-3L-10 56Z','#bd5143',2.55,rope);
    r(-10,46,19,3,'#ffb74e');
    p('M-9 49L-5 49L-9 56Z M-1 49L4 49L-3 59H-6Z M9 49L9 55L3 60Z',rope);
    e(0,63,4,4,rope);
    l('M-59 101L0 63L49 100',rope,2.4);
    p('M-44 97L-32 89H-21L-14 80H14L26 94L37 96L38 102H-55Z',g(-16,81,1,98,'#ffc661','#c05e4a','#8e4053'),2.5,rope);
    p('M-20 92L-13 83H-3V92Z M2 83H11L18 92H2Z','#453353');
    p('M-17 91L-12 84H-8L-14 91Z','#ff8d51');
    p('M-84 91Q-38 98 18 98L80 94L58 118L32 121L-56 120Z',g(-17,96,-18,121,'#e87143','#994250','#4c2947'),3,rope);
    p('M-66 105Q-31 111 68 103L57 118L-55 119Z','#65304a');
    l('M-80 94Q-17 102 75 96','#ffb24c',2.6);
    l('M-55 98L-49 120M45 97L41 120',rope,5);
    l('M-53 100L-48 118M47 98L43 118','#b36655',1.7);
    l('M-61 111L-26 113L60 110','#422344',2.2);
  }
  // Stretch only the outer scenery on landscape phones. The sun and
  // clock occupy the central section of their respective scenery strips.
  function panorama(c,sheet,anchor,pivot,y,sx,sy,radius,offset=0,full=sheet.width){
    const sw=sheet.width,sh=sheet.height;
    const left=anchor-pivot*sx,dh=sh*sy;
    if(sx<=sy*1.004){
      c.drawImage(sheet,left+offset*sx,y,sw*sx,dh);
      return;
    }
    // Measure both stretched wings on the complete panorama. Cropping
    // its offscreen end must not move any building on a wide phone.
    const a=pivot-radius-offset,b=pivot+radius-offset;
    const x0=anchor-radius*sy,x1=anchor+radius*sy;
    const lw=(x0-left)*a/(pivot-radius);
    const rw=(left+full*sx-x1)*(sw-b)/(full-pivot-radius);
    c.drawImage(sheet,0,0,a,sh,x0-lw,y,lw,dh);
    c.drawImage(sheet,a,0,b-a,sh,x0,y,x1-x0,dh);
    c.drawImage(sheet,b,0,sw-b,sh,x1,y,rw,dh);
  }
  function paint(c,e,w,top,t){
    const q=e.cameraX-e.shore.start+w*.31;
    const u=min(1,max(0,q/(e.shore.returnTrip?4320:4296)));
    const k=max(.51,min(w/1180,top/407));
    const h=top*.6392,sun=w*(.448-.248*u),ferry=w*(1.37-u*.766);
    const station=w*(.7468-.336*u);
    const z=h/454,skyWidth=max(w/1860,z),cityWidth=max(w/1780,min(w/1188,z));
    // Keep the spire and clock inside short, wide phone viewports.
    const cityHeight=min(cityWidth,z*1.025);
    Object.assign(frame,{horizon:h,k,sun,ferry,station});
    c.save();
    // At a crossing both streets share the same 4.75 MP canvas cache.
    // Keep the sky as paths here. Otherwise a single 2512 × 456 sheet
    // evicts the other side of the crossing on every frame of the dolly.
    const crossing=e.preview||e.atExit||(e.shore.returnTrip&&e.cameraX<e.shore.start+400);
    if(crossing||skyWidth>z*1.004){
      c.save();
      c.translate(sun-953*skyWidth,0);
      c.scale(skyWidth,z);
      sky(c,2512,456,z/skyWidth);
      c.restore();
    }else{
      panorama(c,layer('bay-sky',2512,456,sky),sun,953,0,skyWidth,z,154);
    }
    // The camera never sees the upstream end of the skyline from the
    // exit gate, or the downstream end from the ferry entrance. Translate
    // the painter, keeping the original pixel density and parallax pivot.
    const offset=u>.86?704:0;
    const right=u<.3?2336:2952;
    const city=layer(offset?'bay-east':right<2952?'bay-west':'bay-clock',right-offset,376,g=>{
      g.translate(-offset,0);
      clocktower(g,2952,376);
    });
    panorama(c,city,station,1629,h-374*cityHeight,cityWidth,cityHeight,168,offset,2952);
    const water=layer('bay-water',1200,258,ripple);
    tile(c,water,-q*.063+4*sin(t*.48),h-.2,1200*z,top-h+2,w);
    const stripe=layer('bay-line',696,256,shimmer);
    const a=min(z,w/943)*(1+.012*sin(t*1.35)),sw=sun+sin(t*.72)*3;
    c.drawImage(stripe,sw-437*a,h,696*a,(top-h)*(1.004+.006*sin(t*2.35)));
    // A tall viewport sees a longer wake. Split the oblique highlights
    // with wavelets before the smaller points of light pass over them.
    const tall=min(1,max(0,(z-a)*2));
    if(tall>.01){
      c.save();c.translate(sw,h);c.scale(a,(top-h)/256);
      const {p}=pen(c);c.globalAlpha=.72*tall;
      p('M-220 19L-86 18L-21 20L65 19L113 22L20 22L-61 21ZM-280 37L-93 34L-121 37L-14 36L-48 38L-121 39ZM-127 55L13 54L112 52L62 56L33 56L74 57L-54 57ZM-245 60L-85 58L-12 61L-195 63ZM-136 78L6 76L115 74L72 78L2 80ZM-309 99L-173 95L-90 97L-121 100L-57 100L-143 102ZM-98 109L41 106L94 111L12 109L23 112L-12 111L-75 113ZM-265 132L-84 131L-28 134L-154 134L-127 136L-245 134ZM-303 153L-225 150L-171 153L-213 154ZM13 154L121 152L176 155L57 157Z','#284966');
      c.restore();
    }
    c.fillStyle='#ffbc7866';
    for(let i=0;i<5;i++){
      const r=i*73,tick=t+r,y=h+(top-h)*(.11+i*.116);
      c.fillRect(sw+(32+i*12)*sin(r+tick*.24)+5*cos(tick*2.1),y,28+17*cos(tick),.78);
    }
    if(ferry<w+165*k){
      const boat=layer('bay-ship',272,96,ship);
      const dy=h+k*(18+1.55*sin(t*1.35));
      c.drawImage(layer('bay-wake',272,36,wake),ferry-(136+5*sin(t*.71))*k,dy-1,272*k,36*k);
      c.save();c.translate(ferry,dy);c.scale(k,k);c.rotate(.008*sin(t*.8));
      c.drawImage(boat,-136,-87);c.restore();
    }
    const overflow=max(0,332*z-w*.226);
    const bx=w*.146-q*.152-overflow*.58,sx=z-overflow*.57/332;
    if(bx+352*sx>-15){
      if(crossing){
        // The bridge is visible next to the reactor on the return trip.
        // Its few paths replace a 417k pixel sheet during the overlap.
        c.save();c.translate(bx-460*sx,h-454*z);c.scale(sx,z);
        c.beginPath();c.rect(0,0,802,520);c.clip();
        span(c,802,520);
        c.restore();
      }else c.drawImage(layer('bay-span',802,520,span),bx-460*sx,h-454*z,802*sx,520*z);
    }
    const lift=w*.52+(2265-q)*.565;
    if(lift-288*k<w+16&&lift+160*k>-24&&!e.shore.returnTrip){
      const base=h+(top-h)*.56;
      c.drawImage(layer('bay-crane',450,322,gantry),lift-288*k,base-292*k,450*k,322*k);
      const age=e.shore.blast&&t?e.time-e.shore.blast.t:40;
      const swing=sin(t*1.1)*.056+(age>=0&&age<9?Math.exp(-age*.84)*sin(age*4.29)*.28:0);
      c.save();c.translate(lift-155*k,base-205*k);c.scale(k,k);c.rotate(swing);
      c.drawImage(layer('bay-sling',188,132,cradle),-94,0);
      c.restore();
    }
    c.restore();
    return frame;
  }
  global.Estuary={paint};
})(window);
