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
  function sky(c,w,h){
    const {p,r,g,e}=pen(c);
    c.translate(264,0);
    r(-264,0,w,h,g(0,0,0,282,'#46375d','#49385d','#533d60','#6a4463','#934d62','#c45c66','#e97560'));
    p('M-300 164V76Q-192 79 -120 39Q-66 16 28 57Q42 29 85 48Q105 25 139 32Q180 17 229 30Q293 40 277 68L282 71Q316 61 337 82L336 88Q365 84 386 92Q402 62 450 61Q477 61 500 76L498 78Q511 78 520 81C532 64 566 73 579 65Q569 63 564 58C575 31 649 9 698 32Q723 49 700 61L709 68Q757 55 764 81L762 85Q802 89 789 105Q841 109 843 126L819 134Q821 140 799 136Q763 132 744 146L726 153Q803 152 845 164Q870 155 893 161L906 156L892 150Q904 136 938 134Q935 124 957 116Q920 114 934 105C940 84 974 55 1016 58Q1035 59 1030 66L1042 64C1074 33 1159 67 1148 80L1142 89L1154 88L1176 82L1172 79Q1210 68 1228 84L1234 83C1244 71 1263 72 1270 66Q1255 63 1254 59Q1263 33 1313 34Q1358 39 1340 51Q1383 47 1370 61Q1399 64 1409 77L1386 100L1432 104L1454 87Q1506 132 1516 134Q1574 152 1623 133Q1721 31 1788 112Q1856 74 1926 77Q1965 55 2028 95Q2150 9 2297 81V458H-300Z',g(0,25,0,272,'#784566','#844968','#934d65','#ac5667','#d26867','#f57b59'));
    // Coral backlit edges and cool violet undersides.
    p('M-273 190Q-157 106 -65 166Q-1 116 96 165Q154 164 212 176L223 174C215 161 250 140 282 142Q317 99 388 119C426 68 538 104 527 124L538 126Q569 123 592 142L600 143Q641 140 659 157L660 160L707 169L604 166L586 162L518 153Q545 149 507 141Q489 137 468 142L478 148Q417 143 390 158Q445 161 555 181Q462 183 398 194L365 195L372 191Q337 185 306 197L314 199H279Q223 190 190 196Q79 203 -4 197L-273 213Z',g(0,104,0,211,'#f7755b','#f6765b','#f6795a'));
    p('M984 240C1119 208 1160 170 1314 189Q1429 130 1539 184Q1610 151 1720 210L1822 281Q1298 235 984 240Z',g(1290,178,1291,248,'#ba5969','#d96a6e','#d8687100'));
    p('M602 231L674 219Q688 200 727 200L732 197L729 197C739 176 805 146 854 181Q871 174 879 184Q894 177 916 179C923 165 979 138 1030 153H1037Q1071 119 1151 129Q1167 128 1177 134C1242 118 1302 145 1281 159L1309 165Q1323 150 1350 150C1381 123 1446 132 1450 160Q1475 159 1485 179Q1544 159 1584 193Q1623 182 1674 198C1720 182 1764 177 1791 189Q1807 164 1844 173Q1908 123 1986 152Q2101 89 2235 139V234L2012 207L1809 223L1661 215Q1613 199 1499 214C1497 201 1477 196 1456 194Q1469 183 1454 174C1422 150 1358 151 1344 187L1334 186Q1297 175 1234 179L1277 167Q1249 145 1182 156Q1067 158 1096 190Q1011 176 979 194L994 196Q936 192 901 201L868 204C893 192 811 189 786 212L799 212L774 217Q737 212 697 225L701 226Z',g(727,199,1640,218,'#ff8555','#f9795b','#f77860','#f77961'));
    p('M636 231L714 215L789 216L893 191Q931 191 965 196C1072 202 1086 177 1163 185Q1241 169 1351 190Q1367 149 1430 158Q1484 163 1457 194Q1504 191 1501 214L1579 205L1687 217L1791 210L1879 235L1467 265L1020 219L934 214L832 231L769 222Z',g(1219,165,1223,269,'#cd636b','#dc6b6b','#e6746a00'));
    p('M-300 210L-44 229Q96 218 161 223L145 226Q253 210 396 228L219 241L4 240L-300 246ZM278 287L319 278Q352 274 373 275Q384 253 428 262L442 266Q454 254 483 256C469 247 512 209 562 236Q577 233 592 247L591 253Q621 248 637 257L689 266Q510 266 505 279L524 279Q436 287 278 287ZM462 305L560 293L548 292Q579 276 748 285Q631 290 577 299L590 301L518 305ZM1147 246Q1184 234 1254 227Q1272 215 1288 221C1309 201 1408 224 1386 237L1478 251L1330 250Q1302 242 1147 246ZM1581 269L1691 251Q1732 215 1801 236Q1864 203 1944 248L2220 250V277Z',g(0,213,0,301,'#fd8c5c','#ff994f','#ff9d50'));
    p('M848 227L1007 218L934 213L885 220ZM-240 318L-103 306L156 318L398 300L210 327L-200 345Z','#ff97685a');
    const heat=c.createRadialGradient(683,435,8,689,460,295);
    heat.addColorStop(0,'#ffb155');heat.addColorStop(.4,'#ff954689');heat.addColorStop(.79,'#ff814a21');heat.addColorStop(1,'#ff7d4600');
    r(220,0,923,456,heat);
    r(-264,215,w,241,g(0,215,0,427,'#ff784800','#ff793812','#ffae4684'));
    r(-264,216,w,240,g(0,216,0,456,'#fc7b4d00','#ff7a5320','#ff946e4c','#ffaf666c'));
    const warmth=c.createRadialGradient(679,387,11,641,401,339);
    warmth.addColorStop(0,'#ff82402a');warmth.addColorStop(.52,'#ff764121');warmth.addColorStop(1,'#ff752e00');
    r(216,0,862,456,warmth);
    const violet=c.createRadialGradient(1642,521,8,1582,489,620);
    violet.addColorStop(0,'#be91c994');violet.addColorStop(.43,'#be83aa63');violet.addColorStop(.74,'#c585941d');violet.addColorStop(1,'#c1839900');
    r(911,0,1337,456,violet);
    p('M-275 320Q51 283 204 312Q298 324 399 356Q462 367 540 448L-274 450Z',g(25,294,39,408,'#f9757a00','#d5709425','#b7749b85'));
    p('M984 253Q1051 212 1165 213L1232 224L1094 224Z M1290 243Q1366 211 1416 230L1390 236L1642 256Q1476 246 1352 252Z','#ff866c30');
    e(689,380,70,69.8,g(0,310,0,451,'#ffee78','#ffeb75','#ffe56f','#ffbf69'));
    p('M556 380L607 376L777 378L778 385L687 388L594 387ZM594 391L724 394L795 394L746 430L610 433Z',g(0,377,0,433,'#ff9855b0','#ffac598e','#ffa95b27'));
    p('M-270 374L4 363Q95 357 179 379Q236 342 296 371Q354 368 437 377Q532 394 601 426L690 477Q749 404 814 393Q893 372 948 363Q1052 312 1204 343Q1307 312 1399 340Q1492 330 1550 316L1655 305L2078 343L2228 303V463H-270Z',g(0,335,0,455,'#d9779079','#ad7aa1a6','#9a739dae'));
  }
  function clocktower(c,w,h){
    const {p,r,s,e,g,l}=pen(c);
    // Harbour haze is deeper on the unlit, east-facing walls.
    c.translate(462,-80);
    const rng=seed(13571);
    const base=456,back='#95759b',edge='#ad7893',dusk='#5d567c';
    const west=g(0,346,0,456,'#906b8e','#876e92','#816d95');
    const lightWall=g(0,283,0,456,'#76618a','#72638c','#7a7099');
    const wall=g(0,158,0,458,'#524e76','#5a557f','#6c658e','#766e98');
    const haze=g(0,362,0,456,'#96729500','#9278a13f','#9a8dbb9c');
    function windows(x,y,n,m,dx=14,dy=21){
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){
        const a=rng(),b=rng()*3;
        if(a<.29)continue;
        r(x+i*dx,y+j*dy,3+b,4+b*1.6,a>.87?'#e2a590bf':'#ae8b9fc2');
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
      if(i<122||i>788)r(i,y,b,base-y,back);
      i+=b-1;
    }
    p('M-481 415H-450V348H-400V379H-352V353H-300V398H-211V325H-184V387H-127V368H-79V396H-4V375H8V390H30V396H86V392H119V426H154V420H198V418H226V433H248V418H283V429H307V435H323V421H364V418H392V357H437V408H449V399H471V415H499V437H518V427H537V406H564V424H571V421H608V431H695V428H719V417H746V426H767V422H778V400H811V413H852V378H882V399H917V458H-481Z',west);
    p('M109 390H140V405H159V418H172V414H191V420H226V433H247V419H279V402H297V408H308V431H328V425H363V419H391V436H433V424H458V410H473V419H502V439H535V432H565V422H579V444H740V421H781V411H802V423H822V416H851V397H876V426H902V456H109Z',g(0,403,0,458,'#876994','#817097','#87769b'));
    r(60,384,13,16,west);r(449,406,33,12,west);r(233,417,12,25,west);
    windows(405,371,2,1);r(406,371,5,7,'#b88396');
    r(851,407,10,15,'#926687');r(863,379,2,27,'#ab7689');
    r(894,350,14,9,lightWall);r(913,345,3,8,dusk);
    r(893,349,25,11,lightWall);r(914,345,2,5,dusk);
    r(892,353,79,78,lightWall);wing(865,369,98,lightWall);
    r(997,340,86,116,lightWall);windows(1005,354,5,2);
    r(1250,339,91,89,lightWall);windows(1262,352,5,3);
    p('M1365 408V330H1406V346H1413V332H1436V363H1467V410L1503 405V386H1517V352H1555V413H1609V354H1669V386H1683V379H1709V454H1365Z',lightWall);
    windows(1617,365,3,2);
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
    p('M1098 203L1118 201L1122 205L1097 208Z','#e98a70');
    p('M1097 207L1121 205L1120 209L1097 212Z','#514875');
    wing(1216,385,107,lightWall,false);
    r(1236,382,69,3,'#b18da5ab');
    // Signal station, including the clock hands and copper-lit west gable.
    r(1122,160,79,295,wall);r(1124,161,13,258,g(1124,163,1139,164,'#c98485','#b77b8f','#966d8b'));
    r(1124,163,1.65,176,'#da897b');
    r(1139,164,45,7,'#4d476b');r(1142,165,5,109,'#5b537c');
    r(1176,164,10,242,'#433e6529');r(1198,164,3,242,'#57456d');
    p('M1131 154L1163 102L1201 154Z','#444066');
    p('M1131 154L1161 104L1151 133L1142 154Z','#fb8b53');
    l('M1163 108V92M1162 103L1175 102L1165 107','#504066',1.7);
    r(1134,152,74,9,'#a67991');r(1114,158,94,5,'#4f456e');
    s(1120,157,1206,157,'#ce7882',1);
    for(const x of [1156,1171,1186]){
      r(x,170,3.6,50,'#836c90');r(x,280,3.2,110,'#987496ab');
    }
    for(const x of [1148,1163,1186]){
      for(let i=0;i<11;i++){
        const y=182+i*21;
        if(y>219&&y<280)continue;
        r(x,y,i<2?3:5.5,i===5?11:i%2?4:6,i%3?'#a77b98':'#c795a5a9');
      }
    }
    e(1167,248,25,24.5,'#4b4266');e(1167,247.5,21.5,20.7,g(1147,237,1182,262,'#d4918a','#a0819c','#ab89a0'));
    p('M1149 255Q1143 240 1156 232Q1163 226 1174 229Q1151 231 1149 255','#f0b1858c');
    for(let i=0;i<12;i+=3){
      const a=i*Math.PI/6;e(1167+16*cos(a),247+16*sin(a),1.1,1.35,dusk);
    }
    l('M1167 232L1167 249L1178 242','#454266',2.8);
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
    r(-462,387,w,69,g(0,387,0,456,'#81759f00','#82769d91','#9186ac70'));
    c.globalCompositeOperation='source-over';
    r(-462,409,w,47,g(0,409,0,456,'#8e82ad00','#8f85a920','#917fa760'));
    p('M-481 428Q-51 444 229 427L424 421Q635 459 836 427Q1131 399 1308 426Q1459 411 1874 421V457H-481Z',g(0,409,0,454,'#ac85a600','#8676a04b','#8179a075'));
    p('M-482 444L54 435Q281 449 396 438Q605 448 823 441L947 431Q1118 404 1326 438L1532 426L1781 439V458H-482Z',g(0,419,0,454,'#9886b015','#ac9bbc20','#a497b558'));
    const low=c.createRadialGradient(672,466,5,672,466,206);
    low.addColorStop(0,'#fa934d53');low.addColorStop(1,'#e7956300');r(397,197,553,260,low);
    p('M-462 431H330Q419 443 519 444L649 456H-462Z',g(0,431,0,456,'#725d8f00','#7059874c'));
  }
  function ripple(c,w,h){
    const {p,r,g}=pen(c);
    // Wide swells give the water a slower rhythm than the narrow highlights.
    r(0,0,w,h,g(0,0,0,h,'#55688c','#365d7e','#224f6e','#1a4966','#194563','#143c59'));
    const flash=g(0,9,0,253,'#7493b031','#5c8ca934','#5c8aa342');
    const shade=g(0,8,0,256,'#193e6247','#12365939','#0d3a5a21');
    for(let i=-1;i<=1;i++){
      c.save();c.translate(i*w,0);
      p('M-54 21Q209 22 367 13L683 9L854 14L1119 22L880 29L742 21L546 26L399 23L220 24L192 26L80 25L22 24L-54 23ZM-25 45L0 44Q242 34 449 50Q591 33 723 37L978 41L1126 45L960 52Q814 60 732 49L515 59Q359 45 12 57L-25 51ZM143 74L259 67L342 68Q578 43 827 75L1033 71L991 84L813 86L679 77L474 84Q367 76 351 81L210 82ZM-17 112Q19 103 85 109Q206 111 345 102L536 115L322 117L236 112L129 123L86 118L-19 118ZM-156 150L90 142L205 145L466 140L577 152L453 160L369 152L218 164L95 156L17 159L-156 156ZM531 111L661 98L934 97L1087 107L903 105L838 114L640 115Z',shade);
      p('M-96 12L152 16L342 12L429 15L568 16L398 22L34 20L-96 17ZM-26 40L153 41Q335 27 467 38L551 40L444 43L236 40L153 46L-23 45ZM470 68L585 68L757 52L1008 63L919 66L827 64L730 72L560 75ZM-18 83Q34 74 119 83L247 82L171 89L73 88L41 95L-16 86ZM-92 133L71 120L166 120L121 124L337 116L271 127L482 132L328 138L230 142L252 139L95 140L162 133L37 129L-43 134ZM211 163L344 151L417 153L495 142L555 141L641 152L614 156L865 163L584 181L509 178L532 172L357 175L275 168L377 167ZM551 104L615 96L706 99L853 91L1030 97L984 105L813 98L703 113L609 108ZM567 201L712 194L803 194L887 186L1087 190L955 205L772 201L690 207ZM-36 176L84 181Q196 170 309 182L124 185L134 191L87 194L-36 188ZM161 194Q271 199 380 192Q494 186 552 190L730 215L659 225L426 221L470 214L527 210L379 202L234 203Z',flash);
      p('M-122 16Q40 18 153 13L233 13L167 20L349 24Q204 26 98 21L37 22ZM208 36Q306 30 447 34L484 39Q329 45 228 40L153 41ZM811 68Q954 65 1130 70L1181 85L1055 76L862 87L896 82L775 78L943 73ZM-143 134Q-16 117 118 121Q156 115 251 117Q336 118 395 128L307 129L222 124L295 131L200 133L148 129Q116 135 20 132ZM134 181Q224 174 290 180L473 173L492 177L406 183L248 183L207 188L161 185Z','#19456968');
      p('M-42 26Q74 14 177 20L308 18L256 23L331 25L220 27L97 23L55 29ZM442 45Q547 39 646 43L857 41L693 50Q559 43 447 54L375 48ZM132 92Q260 79 383 84L489 90L413 99L410 95L338 94L366 101L216 101L260 98L176 96ZM86 119L187 116L256 120L305 111Q355 107 435 118L556 113L638 123L539 127L368 122L353 128L223 127L145 123L85 130L11 128ZM648 145Q788 134 890 144L954 148L1100 139L1072 151L820 166L744 157L616 154L739 149ZM103 181Q172 170 246 178Q325 185 359 183L465 185L597 191Q489 200 350 193L280 203L196 200L242 193L154 190L79 193L33 185ZM756 206Q818 200 973 204L1071 200L986 216L871 212L923 210L742 210L650 204Z',g(0,0,0,217,'#6d8daf22','#688fb327','#65a4b83a'));
      p('M-30 6L34 5L76 9L255 4L246 7L351 9L398 12L214 13L87 12ZM241 41L339 38L432 41L405 42L312 42L345 44L261 44ZM73 114L185 114L231 117L171 119L136 116ZM460 107L600 106L564 108L484 108ZM131 184L171 180L245 185L162 183ZM981 162L1080 157L1119 159L1047 165Z','#7990b52c');
      c.restore();
    }
    // A soft violet strip joins the foot of the skyline to the open water.
    r(0,0,w,17,g(0,0,0,17,'#927ea543','#826d9b21','#83699300'));
  }
  function shimmer(c,w,h){
    c.translate(-252,-454);
    const {r,p,g}=pen(c);
    c.save();c.translate(678,498);c.scale(1.37,1);
    const halo=c.createRadialGradient(0,0,5,0,0,187);
    halo.addColorStop(0,'#ffb65f78');halo.addColorStop(.51,'#ffac5533');halo.addColorStop(1,'#ffad5c00');
    r(-220,-44,440,275,halo);
    c.restore();
    p('M255 456L471 454L734 454L905 462L710 461L672 474L543 470L322 472L498 465ZM355 491L583 483L667 486L907 484L807 488L690 489L717 493L537 495ZM302 515L489 507L771 511L941 508L906 512L771 516L714 522L643 519L412 514ZM264 552L326 551L443 544L683 543L726 548L591 550L509 560L377 555ZM503 572L685 558L877 564L711 566L713 572L579 569ZM401 590L584 578L809 592L619 592L558 598ZM348 609L423 600L539 606L471 611ZM717 611L881 605L912 607L778 613Z',g(0,454,0,666,'#ffab5d52','#ffaf5323','#ffcc7312'));
    p('M273 464L517 461L643 462L812 461L646 463L422 463ZM421 480L541 478L637 480L497 481ZM545 512L781 501L876 504L679 507ZM484 537L584 531L786 542L657 539ZM327 549L459 545L418 550ZM757 554L806 553L836 555L778 557ZM486 587L816 588L758 590L602 589ZM517 598L594 598L555 600ZM403 610L543 607L568 609L471 611ZM679 621L835 619L771 622Z','#f3ac5c48');
    const gold=g(0,454,0,683,'#ffbc62','#ffab58','#f79b4e','#f09049');
    p('M531 454L598 453L840 454L774 457L727 459L790 460L571 463L538 462L637 458L584 456ZM437 474L554 469L662 463L822 466L726 473L681 474L742 478L627 478L544 475ZM488 489L688 479L846 481L786 487L715 489L774 492L626 497L670 499L570 496L577 494L488 490ZM434 515Q547 504 711 502L847 506L821 509L722 515L749 517L590 522L517 519ZM510 532L681 524L813 529L722 537L734 538L640 542L628 537ZM283 552L394 548L479 545L551 544L697 556L722 556L888 564L747 571L598 568L634 560L423 557L392 555ZM432 588L560 581L743 590L627 592L578 601ZM341 606L422 602L501 606L431 610ZM401 641L454 636L508 640L461 645ZM740 666L806 661L868 665L804 670Z',gold);
    p('M352 513L393 511L429 513L394 515ZM717 608L817 603L880 606L812 611ZM820 508L921 508L856 510ZM806 482L895 483L852 485ZM544 635L602 635L575 639ZM258 581L336 580L308 583Z','#ffaa57cc');
  }
  function span(c,w,h){
    const {p,r,l,s,g}=pen(c);
    // The asymmetric suspension cables and the loose ends hang from the
    // same crossing; its pier descends into the moving water below.
    c.translate(411,0);
    const shadow=g(0,0,0,460,'#332550','#35294d','#2d274a','#292447');
    const beam=g(0,163,0,359,'#7c3d5a','#7f445a','#66405e');
    r(40,335,20,158,shadow);r(48,356,9,131,'#52365c');
    s(57,367,57,478,'#73405e',2.4);
    l('M36 485V476H66V486','#332749',4);
    p('M-29 486L92 485V504L-33 508Z','#49345d',4,'#31274e');
    p('M-26 490L20 489L24 507L45 504L-26 507Z','#664262');
    l('M49 486V497H72V486M18 491L19 505M-116 512L31 512','#2e274c',4);
    l('M149 360Q201 399 186 437',shadow,5);
    l('M145 357L164 375M258 356L284 375L307 396M264 357L314 387M280 354L332 389M289 355L340 377M259 340L327 367',shadow,5);
    p('M-429 272L-155 264L309 330V351L281 354L250 379L61 360L-40 383L-414 325Z',shadow);
    p('M-425 283L-1 343L200 365L253 376L44 361L-412 307Z','#423059');
    for(let i=-6;i<4;i++){
      const x=-11+i*63,y=343+i*8;
      p('M'+(x-8)+' '+(y-5)+'l55 -37 1 8 -45 32Z',beam);
    }
    p('M-415 208L327 331L327 341L313 343L-412 232Z',beam);
    l('M-410 210L312 326','#e9835b',2.45);
    p('M-418 199L-113 251L221 309L376 334L378 340L225 313L-417 205Z',shadow);
    // The pair of main cables separates at the old tower and converges
    // towards the damaged abutment. Hangers end on the deck below.
    l('M-429 233C-302 218 -80 85 -24 -54',shadow,7);
    p('M-14 -36C22 23 64 77 105 124C170 201 238 251 284 273C319 289 350 296 374 298L377 306Q330 305 287 286C238 267 171 216 105 141Q18 42 -27 -32Z',shadow);
    p('M-29 -12Q-10 34 31 88Q88 165 149 206C216 259 274 283 372 299L376 305C296 294 215 269 146 215C88 172 32 111 -11 43L-33 0Z',shadow);
    l('M-15 -36C32 31 72 92 128 157Q224 259 286 279Q334 299 374 301','#522f5056',2);
    for(const [x,y,b,d] of [[-291,170,234],[-237,144,236],[-186,121,248],[-141,86,254],[-87,52,268],[-30,16,269],[28,87,278],[48,116,279],[59,130,282],[74,95,286],[98,124,290],[124,154,294],[143,175,297],[180,209,304,3],[190,217,306],[228,245,312],[239,251,314],[278,277,319,-5],[281,278,320,2],[329,294,329,-3]]){
      s(x,y,x+(d||0),b,shadow,x===48||x===59?5.8:x===143||x===74?4.4:3.3);
    }
    l('M330 295Q335 351 337 352M372 301L377 355L380 361M180 228Q179 280 185 288',shadow,2.9);
  }
  function ship(c,w,h){
    const {p,r,l,e}=pen(c);
    p('M89 61C28 54 71 33 37 31C24 30 10 9 23 0Q35 16 69 11Q109 13 106 40L137 65Z','#55385389');
    r(91,44,21,34,'#3f304b');r(87,41,28,8,'#875060');
    r(171,13,3,68,'#463454');l('M108 22L172 19L246 55','#463454',1);
    p('M174 13L221 23L203 29L209 32L174 24Z','#d45242');
    p('M16 74L51 75L68 62L134 61L143 44L196 45L211 71L260 63L232 96L44 96Z','#513a54',2);
    p('M15 75L131 74L258 64L247 75L210 84L37 85Z','#8a454f');
    for(let i=0;i<4;i++)r(147+12*i,50,8,7,i%3?'#ffc162':'#331f3d');
    for(let i=0;i<10;i++)e(80+14*i,68,2.4,2.4,i%2?'#de7954':'#231f38');
    l('M14 75L131 73L255 64','#ffc871',2.45);
    p('M38 85L241 78L229 88L112 91L51 90Z','#302c4b');
  }
  function gantry(c){
    const {r,p,s,l}=pen(c);
    c.translate(288,292);
    p('M-64 0L-46 -65L-23 -214H11L36 -69L46 0H19L-5 -149L-27 0Z','#55344a',3);
    p('M-58 -1L-41 -64L-18 -209L-13 -193L-34 -43L-33 -6Z','#e86b3d');
    l('M-225 -232L-8 -281L99 -229M-105 -229L-8 -281L18 -232',ink,3.5);
    l('M-28 -152L13 -109L-44 -52L20 -18M-19 -137L23 -58',ink,7);
    r(-265,-235,378,27,'#cb4e36',ink,3);
    r(-264,-234,374,6,brass);
    r(-265,-215,378,7,'#723245');
    for(let x=-261;x<92;x+=27){
      s(x,-231,x+13,-211,ink,3);s(x+13,-211,x+27,-232,ink,3);
    }
    r(58,-245,53,54,'#43314b',ink,3);
    for(let j=0;j<4;j++)r(65,-239+10*j,44,4,'#89404d');
    p('M-61 -204L-49 -215L-14 -216L-11 -169L-65 -169Z','#a7423f',3);
    p('M-56 -200L-49 -210H-20L-18 -184H-58Z','#302a49',2);
    p('M-54 -199L-48 -208L-36 -207L-54 -190Z','#e0714b');
    for(let j=0;j<10;j++)s(-30,-142+j*13,-11,-142+j*13,brass,2.4);
    s(-30,-147,-37,-20,'#8e4351',3);
    r(-90,-21,176,22,'#442d46',ink,3);
    r(-84,-19,168,4,'#f77a3f');
    p('M-118 -1H138L114 19H-102Z','#2e2342');
  }
  // Stretch only the outer scenery on landscape phones. The sun and
  // clock occupy the central section of their respective scenery strips.
  function panorama(c,sheet,anchor,pivot,y,sx,sy,radius){
    const sw=sheet.width,sh=sheet.height;
    const left=anchor-pivot*sx,dh=sh*sy;
    if(sx<=sy*1.004){
      c.drawImage(sheet,left,y,sw*sx,dh);
      return;
    }
    const a=pivot-radius,b=pivot+radius;
    const x0=anchor-radius*sy,x1=anchor+radius*sy;
    c.drawImage(sheet,0,0,a,sh,left,y,x0-left,dh);
    c.drawImage(sheet,a,0,b-a,sh,x0,y,x1-x0,dh);
    c.drawImage(sheet,b,0,sw-b,sh,x1,y,left+sw*sx-x1,dh);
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
    panorama(c,layer('bay-sky',2512,456,sky),sun,953,0,skyWidth,z,154);
    const city=layer('bay-clock',2952,376,clocktower);
    panorama(c,city,station,1629,h-374*cityHeight,cityWidth,cityHeight,168);
    const water=layer('bay-water',1088,258,ripple);
    tile(c,water,-q*.063+4*sin(t*.48),h-.2,1088*z,top-h+2,w);
    const stripe=layer('bay-line',696,256,shimmer);
    const a=min(z,w/943)*(1+.022*sin(t*1.35)),sw=sun+sin(t*.72)*5;
    c.drawImage(stripe,sw-437*a,h,696*a,(top-h)*(1.01+.013*sin(t*2.35)));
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
      c.save();c.translate(ferry,h+14*k);c.scale(k,k);c.rotate(-.07+.01*sin(t));
      c.drawImage(boat,-136,-96);c.restore();
    }
    const overflow=max(0,332*z-w*.226);
    const bx=w*.146-q*.152-overflow*.58,sx=z-overflow*.57/332;
    if(bx+352*sx>-15)c.drawImage(layer('bay-span',802,520,span),bx-460*sx,h-454*z,802*sx,520*z);
    const lift=w*.52+(2265-q)*.565;
    if(lift-288*k<w+16&&lift+160*k>-24&&!e.shore.returnTrip){
      const base=h+(top-h)*.56;
      c.drawImage(layer('bay-crane',450,322,gantry),lift-288*k,base-292*k,450*k,322*k);
      const age=e.shore.blast&&t?e.time-e.shore.blast.t:40;
      const swing=sin(t*1.1)*.056+(age>=0&&age<9?Math.exp(-age*.84)*sin(age*4.29)*.28:0);
      c.save();c.translate(lift-155*k,base-212*k);c.scale(k,k);c.rotate(swing);
      const {r,s,v}=pen(c);
      s(-7,0,-6,50,ink,2.5);s(7,0,6,50,ink,2.5);
      r(-12,47,24,14,'#dc623c',ink,3);
      s(0,61,50,101,ink,2.3);s(0,61,-55,101,ink,2.3);
      v([-87,94,-37,100,-18,86,26,86,40,98,78,94,58,118,-66,118],'#f9793a',ink,3);
      v([-78,102,25,109,66,103,54,118,-67,118],'#94344a');
      s(-82,96,-16,101,light,2.6);
      c.restore();
    }
    c.restore();
    return frame;
  }
  global.Estuary={paint};
})(window);
