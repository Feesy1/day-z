// The supplied drawing forms the near wall of the van. Extrude the roof,
// armour, windscreen, wheel wells and cargo away from this wall. World X
// points down the lane. Depth d is measured inwards from the front wheels.
(function(global){
  'use strict';
  const {min,max,abs,sin,cos,PI}=Math;
  const {line,oval,path,glow}=global.District;
  const ink='#090f19';
  const axles=[121.5,321.5];
  const shade=['#111923','#1a222e','#232835','#303644','#515865'];
  const rim=['#353a45','#606675','#8c8a83'];
  function Frame(e,wx,s,z=0){
    this.e=e;this.wx=wx;
    this.cx=210+(e.cameraX+e.viewWidth*.5-wx)/s;
    this.cy=205-372.6/s;
    this.f=(1080-z)/s;
    this.t=e.time;
    this.detail=global.ArtQuality?.level!=='low';
  }
  // A stationary prop has its own near plane. Keep its silhouette on its
  // gameplay coordinate. Its distant parts converge at the road horizon.
  Frame.forProp=function(e,x,s,ox,oy,lift=0,sign=1){
    const lens=1080*372.6/(372.6+lift);
    const m=new Frame(e,x,s,1080-lens);
    m.cx=ox+(m.cx-210)*sign;
    m.cy=oy-(372.6+lift)/s;
    return m;
  };
  Frame.prototype={
    // Eye point and vanishing point in the side panel's own pixel space.
    point(x,y,d){
      const k=d/(this.f+d);
      return [x+(this.cx-x)*k,y+(this.cy-y)*k];
    },
    stroke(c,x,y,u,v,d1,d2,col,n=1.3){
      const a=this.point(x,y,d1),b=this.point(u,v,d2);
      line(c,a[0],a[1],b[0],b[1],col,n);
    },
    strip(c,x,y,u,v,d1,d2,col,edge=ink,width=1.8){
      const a=this.point(x,y,d1),b=this.point(u,v,d1);
      const f=this.point(u,v,d2),g=this.point(x,y,d2);
      if((b[0]-a[0])*(g[1]-a[1])-(b[1]-a[1])*(g[0]-a[0])>=0)return false;
      path(c,[...a,...b,...f,...g],col,edge,width);
      return true;
    },
    box(c,x,y,X,Y,start,end,top,face){
      this.strip(c,x,Y,x,y,start,end,face);
      this.strip(c,X,y,X,Y,start,end,face);
      this.strip(c,x,y,X,y,start,end,top);
    },
    wheel(c,x,y,d,rotation,img,near){
      const loc=this.point(x,y,d),q=this.f/(this.f+d);
      const r=39.6;
      // The outside of each tyre is made of rotating blocks. The projecting
      // shoulder becomes visible as the axle passes the centre of the screen.
      const sectors=this.detail?24:12;
      const side=d+22;
      const facing=this.cx-x;
      const vertical=this.cy-y;
      for(let j=0;j<sectors;j++){
        const a=rotation+j*2*PI/sectors,b=a+2*PI/sectors;
        const nx=cos((a+b)*.5),ny=sin((a+b)*.5);
        if(nx*facing+ny*vertical<r-5)continue;
        const x1=x+r*cos(a),y1=y+r*sin(a),x2=x+r*cos(b),y2=y+r*sin(b);
        const k=near&&ny<.16?(ny<-.32?2:1):0;
        this.strip(c,x1,y1,x2,y2,d,side,shade[k],ink,.85);
        if(this.detail&&near){
          this.stroke(c,x1,y1,x1,y1,d+2,side-1,shade[min(4,k+1)],1.25);
        }
      }
      c.save();c.translate(...loc);c.scale(q,q);
      c.save();c.rotate(rotation);
      c.drawImage(img,-40,-40,80,80);
      c.restore();
      if(near){
        c.lineWidth=1.9;
        c.strokeStyle='#060b14';
        c.beginPath();c.arc(0,0,r-.7,0,2*PI);c.stroke();
        c.lineWidth=1.2;c.strokeStyle='#95abc866';
        c.beginPath();c.arc(0,0,33,.93,2.52);c.stroke();
        // Stationary shadow of the arch above the rotating tread.
        c.fillStyle='#060a138c';c.beginPath();
        c.arc(0,0,38.2,3.54,5.87);
        c.quadraticCurveTo(3,-41,-34,-15);c.fill();
        c.fillStyle='#06081143';c.beginPath();c.arc(0,0,38,0,1.33);c.lineTo(0,0);c.fill();
        c.strokeStyle='#d2c6a9a3';c.lineWidth=1.2;
        c.beginPath();c.arc(0,0,15,3.86,5.45);c.stroke();
        oval(c,0,0,7,7,'#1b2432');oval(c,-1,-2,4.4,3.9,'#75746d');
      }else oval(c,0,0,40,40,'#050b14b8');
      c.restore();
    },
    runningGear(c,img,v,rotation){
      c.save();c.translate(-210,-205);c.lineJoin='round';
      const soft=global.GameRenderer._getSoftShadowSprite();
      const p=this.point(207,200,39);
      c.drawImage(soft,p[0]-249,p[1]-34,498,69);
      c.drawImage(soft,p[0]-196,p[1]-17,395,36);
      this.tracks(c,v);
      for(const x of axles){
        const p=this.point(x,205,85);
        c.drawImage(soft,p[0]-62,p[1]-6,124,13);
        this.wheel(c,x,165,83,rotation,img,false);
        this.strip(c,x-12,156,x+17,156,6,97,shade[0]);
        this.stroke(c,x,165,x,165,10,109,ink,18);
        this.stroke(c,x,162,x,162,10,109,'#3a3b45',2);
      }
      // Frame rails, short tailpipe and leaf springs visible beneath the sill.
      this.strip(c,12,164,373,164,6,83,ink);
      c.fillStyle=ink;c.fillRect(25,149,329,25);
      c.fillStyle='#191f2a';c.fillRect(64,171,226,8);
      c.fillStyle='#3c4248';c.fillRect(65,172,221,2.2);
      c.fillStyle='#171d25';c.fillRect(19,166,45,10);
      c.fillStyle='#68635e';c.fillRect(19,168,41,2.1);
      oval(c,19,171,3.3,5,'#0c101b');
      for(const x of axles){
        for(const a of [-1,1]){
          line(c,x+a*9,173,x+a*57,158,ink,8);
          line(c,x+a*9,171,x+a*57,156,'#454957',2.2);
        }
      }
      c.restore();
    },
    body(c,img,v,foe=false){
      c.save();c.translate(-210,-205);c.lineJoin='round';
      const depth=108;
      const brass=foe?'#906d61':'#787766';
      const wheelFront=this.cx>377,wheelRear=this.cx<9;
      // Depth faces of the rear doors, roof, windscreen, hood and bumper.
      this.strip(c,7,159,9,92,0,depth,shade[2]);
      this.strip(c,9,92,22,47,0,depth,'#262d36');
      this.strip(c,22,47,43,39,0,depth,shade[4]);
      this.strip(c,43,39,252,39,0,depth,'#656974');
      this.strip(c,252,39,280,48,0,depth,'#68666a');
      this.strip(c,280,48,319,88,0,depth,'#485366');
      this.strip(c,319,88,365,104,0,depth,'#706e68');
      this.strip(c,365,104,376,118,0,depth,'#514f4e');
      this.strip(c,376,118,378,164,0,depth,shade[2]);
      if(this.detail){
        for(let x=45;x<248;x+=24){
          this.stroke(c,x,38,x,38,1,depth-2,'#303949',2);
          this.stroke(c,x+3,38,x+3,38,1,depth-1,'#a9967d');
        }
        this.stroke(c,41,37,248,37,depth,depth,brass);
        this.stroke(c,319,89,366,104,depth-2,depth-2,'#9b948b',2);
        // Angled panes with split armour glass, crossbar and wiper.
        if(this.strip(c,282,51,316,85,5,depth-5,'#1d3344',ink,2.2)){
          this.strip(c,285,53,298,66,8,depth-8,'#465263',null);
          this.strip(c,286,54,300,68,29,44,'#798387',null);
          this.stroke(c,281,50,316,85,53,53,ink,3.7);
          this.stroke(c,282,52,313,84,54,54,'#576675',1.3);
          this.stroke(c,313,83,303,75,29,48,ink,1.7);
          for(let j=0;j<4;j++)this.stroke(c,333+j*6,94+j*2,333+j*6,94+j*2,22,88,'#303741',2.2);
        }
      }
      if(wheelFront){
        this.strip(c,376,121,378,153,16,92,ink);
        for(let y=126;y<154;y+=6)this.stroke(c,378,y,378,y,18,90,'#637180',2);
        for(const d of [4,95]){
          this.strip(c,377,120,377,142,d,d+9,'#ffe593');
          this.stroke(c,378,124,378,136,d+5,d+5,'#fffae2',3.3);
        }
        this.box(c,363,152,385,168,2,106,'#7c7970','#3d4651');
      }else if(wheelRear){
        for(const d of [4,55,96])this.stroke(c,8,149,19,58,d,d,ink,2);
        this.strip(c,12,100,18,64,7,100,'#111a25');
        for(const d of [2,91])this.strip(c,6,141,7,113,d,d+14,foe||v.blocked?'#ff3e22':'#b73530');
        this.box(c,2,149,22,169,0,107,'#657280','#353b47');
      }
      if(!foe)this.blade(c,v);
      // Lashed roof cases, handles and two parallel carrier rails.
      this.box(c,33,27,186,37,0,99,'#555a5f',shade[2]);
      for(let j=0;j<2;j++){
        const d=10+43*j;
        this.box(c,45,6,118,30,d,d+41,'#968569','#554c49');
        this.box(c,121,5,181,31,d,d+41,'#717456','#414539');
        this.stroke(c,49,6,116,6,d+39,d+39,'#c9b181',1.4);
        this.stroke(c,139,3,155,3,d+22,d+22,ink,3);
      }
      for(const x of [83,161]){
        this.stroke(c,x,4,x,4,0,97,ink,6);
        this.stroke(c,x,3,x,3,0,96,shade[4],2.7);
      }
      const strobe=global.VfxSystem.reduced?.32:.5+.5*sin(9*this.t);
      const glass=strobe>.5?'#ffcd57':'#bc7939';
      this.box(c,194,34,252,40,0,87,shade[4],shade[2]);
      this.strip(c,193,35,201,25,0,86,'#88552e');
      this.strip(c,201,25,239,24,0,86,glass);
      this.strip(c,239,24,247,28,0,86,'#c38441');
      this.strip(c,247,28,252,36,0,86,'#77442c');
      this.stroke(c,202,25,240,24,84,84,'#ffdea4',1.65);
      for(const x of [203,219,241])this.stroke(c,x,25,x,25,3,85,'#a86634',1.5);
      const sweep=209+20*(.5+.5*cos(this.t*7.2));
      this.stroke(c,sweep,25,sweep,25,3,85,'#fff6b8',1.7);
      // The near wall retains the supplied art. The tyre fragments at the
      // bottom of the source are excluded so both axles stay road-bound.
      c.save();
      c.beginPath();
      c.moveTo(0,0);c.lineTo(420,0);
      c.lineTo(420,192);c.lineTo(380,186);
      c.lineTo(377,170);c.lineTo(359,170);c.lineTo(354,158);c.lineTo(285,159);
      c.lineTo(280,171);c.lineTo(163,171);c.lineTo(157,157);c.lineTo(85,157);
      c.lineTo(81,168);c.lineTo(0,168);c.closePath();c.clip();
      global.PropLight.paint(c,img,0,0,420,205,this.wx);
      c.restore();
      for(const x of axles){
        const wheelY=166;
        c.beginPath();c.arc(x,wheelY,42.6,PI-.065,2*PI+.065);
        c.lineTo(x+42.5,wheelY+5);c.lineTo(x-42.5,wheelY+5);c.fillStyle=ink;c.fill();
        c.beginPath();c.arc(x,wheelY,42.6,PI-.055,2*PI+.055);
        c.strokeStyle=ink;c.lineWidth=6;c.stroke();
        c.strokeStyle='#505862';c.lineWidth=3.1;c.stroke();
        c.beginPath();c.arc(x,wheelY,43.3,PI*1.04,PI*1.64);
        c.strokeStyle='#9d9180';c.lineWidth=1.7;c.stroke();
      }
      if(this.detail){
        this.wear(c,v,foe);
        // A flexible radio whip leans back with speed and follows the body.
        const lean=(v.curSpeed||v.v||0)*.05;
        const tip=25-lean+sin(this.t*11)*2+sin(this.t*4)*3*lean/13;
        c.beginPath();c.moveTo(38,42);c.quadraticCurveTo(36,5,tip,-24);
        c.lineWidth=2.2;c.strokeStyle=ink;c.stroke();
        oval(c,tip,-24,2.2,2.2,'#1d202b');
        line(c,38,42,37,30,ink,5);
      }
      c.restore();
    },
    blade(c,v){
      // A folded blade spans the nose. The hydraulic cylinder extends the
      // lower edge forward with the same travel as the collision volume.
      const k=v.plough||0,u=13*k,tip=417+u-v.impact*23;
      const bottom=190+k*3-Math.max(0,v.pitch)*140;
      const d=110;
      this.strip(c,381+u,132,391+u,132,1,d,'#646773');
      this.strip(c,391+u,132,404+u,164,1,d,'#505869');
      this.strip(c,404+u,164,tip,bottom,1,d,'#3a424e');
      this.stroke(c,391+u,132,391+u,132,2,d,k>.28?'#ffba51':'#90908b',2.2);
      this.stroke(c,404+u,164,404+u,164,2,d,'#222c39',2);
      this.stroke(c,tip,bottom,tip,bottom,2,d,ink,3.8);
      this.stroke(c,tip-1,bottom-2,tip-1,bottom-2,3,d,k>.28?'#fcba38':'#9f9e96',2);
      if(this.cx>335){
        for(let z=18;z<109;z+=29){
          this.stroke(c,391+u,132,404+u,164,z,z,ink,2.4);
          this.stroke(c,404+u,164,tip,bottom,z,z,ink,2.4);
          this.stroke(c,391+u,132,404+u,164,z+3,z+3,brushed(k),1.2);
        }
      }
      function brushed(k){return k>.28?'#ed9f3a':'#777a76';}
    },
    tracks(c,v){
      if(!this.detail||!v.moving)return;
      const wear=min(1,(v.curSpeed||0)/178),wide=24+(v.plough||0)*55;
      const x=axles[0]-9;
      const top=this.point(x,205,20);
      const k=global.District.mod((v.wheelRot||0)*39.4,16);
      for(let d=0;d<2;d++){
        const span=107+wear*108+d*27;
        const y=201+3*d,a=x+5*(1-d);
        const band=c.createLinearGradient(a-span,0,a,0);
        band.addColorStop(0,'#00081500');band.addColorStop(1,'#00071491');
        c.fillStyle=band;c.fillRect(a-span,y,span,2.6);
        for(let i=0;i<12;i++){
          const dx=k+16*i;
          c.globalAlpha=wear*(1-i/12)*.54;
          line(c,a-dx,y+1,a-dx-7,y-.3,ink,2.1);
        }
        c.globalAlpha=1;
      }
      const wet=global.GameData.BIOMES[this.e.biomeKey]?.rain||this.e.biomeKey==='suburbs'||this.e.biomeKey==='overpass';
      if(wet){
        c.globalAlpha=wear*.46;
        for(let i=0;i<4;i++){
          const age=(i*.215+this.t*1.76)%1;
          const tx=top[0]-age*wide;
          c.globalAlpha=.54*wear*(1-age);
          line(c,tx,205+age*8,tx-wide*.41,206+age*9,'#a0bbdb',1.35);
          line(c,tx,199-age*4,tx-wide*.26,198-age*4,'#a0bbdb',1.25);
        }
        c.globalAlpha=1;
      }
    },
    wear(c,v,foe){
      const damage=foe?0:1-v.hp/v.maxHp;
      const strength=global.ArtRemaster._muzzleFloor;
      const t=this.t;
      // Edge trim, worn safety paint and some metal fasteners.
      for(let i=0;i<42;i++){
        const x=65+i*73.9%225,y=112+i*7.7%12;
        line(c,x,y,x+i%8,y-2,i%4?'#16192160':'#f3d9ad47',i%3+1);
      }
      for(const x of [39,63,151,225,234,300]){
        const y=x===151?92:136;
        oval(c,x,y+1,2.7,2.5,'#8e826e');
        oval(c,x,y,2.7,2.5,ink);oval(c,x-.7,y-.8,1.1,1,'#94989e');
      }
      for(const x of [79,118,141])line(c,x,43,x+6,53,'#d7c6a954',1.25);
      if(!foe){
        // Recessed status lights below the doors mirror the driver's
        // instrument panel. The objective already gives the exact percent.
        const count=Math.ceil(6*max(0,1-damage));
        const col=damage>.7?'#ff5931':v.blocked?'#ffa23d':'#65cfaa';
        c.fillStyle=ink;c.fillRect(178,152,86,11);
        c.fillStyle='#82786e';c.fillRect(182,163,78,1.3);
        for(let i=0;i<6;i++){
          c.fillStyle=i<count?col:'#343b48';
          c.fillRect(182+i*13.4,155,10.6,4.6);
        }
        if(v.blocked||damage>.7)glow(c,204,157,72,17,col,.43+.25*sin(t*9.5));
      }
      // Thin slats catch travelling light. A driver looks through the gap.
      const x=272+sin(t*.72)*1.6;
      c.fillStyle='#0c131d';c.fillRect(239,71,47,7);
      const eyes=Math.min(1,abs(sin(t*1.63))*6);
      c.fillStyle=foe?'#fd8360':'#bca17c';c.fillRect(x-13,72,16,eyes*4);
      c.fillStyle=ink;c.fillRect(x-8,72,5,3);
      if(strength>.03){
        c.globalAlpha=strength*.29;
        c.fillStyle='#ffd9a8';c.fillRect(240,71,42,6);c.globalAlpha=1;
      }
      if(damage>.05){
        const chips=[[189,101],[291,115],[196,64],[62,102],[269,87],[46,66],[241,57],[206,133],[320,109],[178,57],[148,122],[229,134]];
        for(let i=0;i<Math.floor(chips.length*damage+.55);i++){
          const [x,y]=chips[i];
          const r=1.6+i%3;
          for(let q=0;q<5;q++){
            const angle=q*5.1+i;
            line(c,x,y,x+cos(angle)*r*2,y+sin(angle)*r*2,'#23202a',1.2);
          }
          oval(c,x,y+1.6,r+.9,r+.5,'#a18663');
          oval(c,x,y,r+.7,r+.6,ink);oval(c,x-.5,y-.4,r*.61,r*.53,'#47322a');
        }
      }
      if(damage>.44){
        const factor=(damage-.44)*1.7;
        for(let j=0;j<4;j++){
          const k=(j*.25+t*.88)%1;
          const radius=7+k*19;
          global.District.mist(c,348-(v.curSpeed||0)*k*.5+k*18*sin(j+t*3),98-k*(49+23*factor),
            radius*2,radius*2.2,(1-k)*factor*.89);
        }
        if(damage>.72){
          c.save();c.globalCompositeOperation='lighter';
          const p=.68+.26*cos(t*22);
          glow(c,345,104,58,27,'#f86218',p);
          for(let j=0;j<5;j++){
            const q=(j*.219+t*1.89)%1;
            const x=344+j*3-q*21,y=102-q*40;
            c.globalAlpha=1-q;line(c,x,y,x+2,y+3,'#ffbe5a',1.7);
          }
          c.restore();
        }
      }
    },
    scratches(c,v){
      for(const sign of [-1,1]){
        const left=sign===-1;
        const age=this.t-(v.cuts?.[left?0:1]??-100);
        const attached=!!(v.boarded&(left?1:2));
        if(!attached && age>=98)continue;
        c.save();c.translate(left?-215:188,left?-133:-155);c.scale(-sign,1);
        if(attached){
          const bright=.4+.53*(v.warning||0);
          glow(c,7,9,92,128,'#ff401e',bright);
          // The door warning moves with the chassis, below the claws.
          for(let i=0;i<2;i++){
            const x=42+i*16+3*sin(this.t*11);
            path(c,[x+12,1,x,13,x+12,25,x+20,25,x+8,13,x+20,1],
              v.warning>.32?'#ffe6b4':'#ed6939',ink,2.1);
          }
        }
        if(age>=0 && age<98){
          const sweep=min(1,.4+age*7);
          for(let i=0;i<3;i++){
            const x=8+i*8,y=11-Math.abs(1-i)*5;
            const tx=x+14*sweep,ty=y+49*sweep;
            line(c,x,y,tx,ty,ink,4.7);
            line(c,x+1,y,tx+1,ty,age<.24?'#ffd88b':'#9d9390',1.9);
            if(age<.24)glow(c,tx,ty,33,49,'#ff7839',1-age/.24);
          }
        }
        c.restore();
      }
    },
    ropes(c,v){
      for(const hook of v.cables||[]){
        const u=hook.release==null?0:min(1,(this.t-hook.release)/.58);
        const hand=hook.rider?._paintedPose?.hook;
        const x=hand?hook.rider.x+hook.side*hand[0]:hook.x+(hook.anchor-hook.x)*sin(u*2.7);
        const y=hand?hook.rider.y-hook.rider.jumpZ+hand[1]:hook.y-(hook.y+30)*u;
        if(y<0)continue;
        const s=hook.side;
        c.save();
        c.translate(x,y);
        const len=Math.hypot(x-hook.anchor,y+27);
        c.rotate(Math.atan2(hook.anchor-x,y+27));
        c.translate(s*6,-19);
        line(c,0,-len,0,9,ink,6);
        line(c,0,-len,0,7,'#676777',3.3);
        if(this.detail)for(let t=0;t<len;t+=11)
          line(c,-1,-t,1,-t-2,'#191a28',2.4);
        c.fillStyle=ink;c.fillRect(-6,-18,12,22);
        c.fillStyle='#be702f';c.fillRect(-4,-15,8,16);
        c.fillStyle='#e7bb67';c.fillRect(-4,-14,8,3);
        c.scale(s,1);
        for(let i=0;i<2;i++){
          c.beginPath();c.moveTo(0,0);c.lineTo(0,4);
          c.bezierCurveTo(14,18,-6,32,-14,12);
          c.lineWidth=i?4:8;c.strokeStyle=i?'#838899':ink;c.stroke();
        }
        c.restore();
      }
    },
    tyres(c,img,v,rot,speed){
      c.save();c.translate(-210,-205);
      for(const x of axles){
        global.PropLight.wheels(c,v,x,165,79.5,this.t,speed);
        this.wheel(c,x,165,0,rot+(x===axles[0]?0:.35),img,true);
      }
      c.restore();
    }
  };
  global.VanFrame=Frame;
})(window);