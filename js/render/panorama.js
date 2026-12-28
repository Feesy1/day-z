// Join each illustrated backdrop once, when it enters the texture cache.
// The two sources overlap by 76 px. A change of column follows a window
// sill or ledge. Indoor columns cast an actual return shadow on the wall.
(function(global){
  'use strict';
  const seams={
    street:    [[96,69,12],[293,41,7,55,33],[322,54,23],[458,47,5],[720,43,59]],
    prison:    [[98,34,17],[188,45,6,64,17],[280,39,12],[381,34,29],[570,5,4],[720,38,61]],
    lab:       [[105,16,6],[145,19,6],[228,22,10],[363,31,9],[459,44,19],[720,38,58]],
    cemetery:  [[500,59,6],[720,31,59]],
    slaughter: [[116,46,22],[232,35,7],[470,32,7],[720,48,53]],
    factory:   [[134,39,9],[207,37,8],[317,36,5,49,26],[373,37,12],[720,32,41]],
    subway:    [[152,53,9],[370,52,10],[452,51,13],[720,36,64]],
    docks:     [[157,57,13],[328,38,3],[394,41,12],[500,23,11],[720,31,54]],
    military:  [[161,55,6],[236,33,12],[453,26,6],[720,36,48]],
    reactor:   [[334,30,7],[370,18,21],[447,2,4],[720,32,48]]
  };

  function post(c,x,w,top,bottom,bevel,iron,side,studs){
    const dark='#0c101b',h=bottom-top;
    c.save();c.translate(x,top);
    const shadow=c.createLinearGradient(w,0,w+16,0);
    shadow.addColorStop(0,'#050713ba');shadow.addColorStop(1,'#0b0c1800');
    c.fillStyle=shadow;c.fillRect(w,0,16,h);
    c.fillStyle=dark;c.fillRect(-2,0,w+4,h);
    c.fillStyle=iron;c.fillRect(0,0,w,h);
    c.fillStyle=side;c.fillRect(w*.56,0,w*.44,h);
    c.fillStyle=bevel;c.fillRect(0,0,1.35,h);c.fillRect(w*.56,0,.8,h);
    const rand=global.District.seed(212*top+w);
    for(let i=0;i<Math.floor(h*.265);i++){
      c.fillStyle=rand()<.5?'#bc8b6835':'#09101a61';
      c.fillRect(Math.floor(rand()*w),rand()*h,rand()*3,rand()*6+.8);
    }
    if(studs){
      for(let y=11;y<h-5;y+=46){
        c.fillStyle=dark;c.beginPath();c.arc(w*.28,y,1.94,0,Math.PI*2);c.fill();
        c.fillStyle=bevel;c.fillRect(w*.28-.6,y-1.6,1.8,1.5);
      }
    }
    c.restore();
  }

  function join(g,img,key,blend,height){
    const id=key?.replace('bg_zd_','');
    const parts=seams[id];
    if(!parts || (img.naturalWidth||img.width)!==1280||(img.naturalHeight||img.height)!==720)return false;
    const c=document.createElement('canvas');
    c.width=76;c.height=720;
    const q=c.getContext('2d');
    let y=0;
    for(const [to,x,width,r=x,l=x] of parts){
      const h=to-y,right=x+width*.5,left=x-width*.5;
      q.drawImage(img,1204,y,r+width*.5,h,0,y,right,h);
      const grad=q.createLinearGradient(left,0,right,0);
      grad.addColorStop(0,'#0000');grad.addColorStop(1,'#000');
      q.globalCompositeOperation='destination-out';
      q.fillStyle=grad;q.fillRect(Math.floor(left),y,Math.ceil(width+1),h);
      q.globalCompositeOperation='destination-over';
      q.drawImage(img,l-width*.5,y,76-l+width*.5,h,left,y,76-left,h);
      q.globalCompositeOperation='source-over';
      y=to;
    }
    if(id==='cemetery'){
      // Nearest stone runs across the bottom of the tree at the join.
      q.save();
      q.beginPath();q.moveTo(76,341);
      q.bezierCurveTo(47,338,23,354,29,395);
      q.lineTo(41,449);q.lineTo(49,493);q.lineTo(76,495);q.closePath();q.clip();
      q.drawImage(img,0,341,76,155,0,341,76,155);q.restore();
    }
    if(id==='street')post(q,36,9,101,292,'#786251','#343741','#1b202b',false);
    if(id==='prison'){
      q.drawImage(img,590,382,114,188,0,382,68,188);
    }
    if(id==='slaughter')post(q,27,17,133,466,'#61615c','#30414c','#1d2833',true);
    if(id==='subway')post(q,41,23,0,464,'#5b5241','#343637','#1c252b',true);
    if(id==='docks'){
      q.save();q.translate(68,0);q.scale(-1,1);
      q.drawImage(img,1153,158,73,173,0,158,69,173);
      q.restore();
    }
    if(id==='military'){
      post(q,52,7,40,164,'#6d674c','#323229','#14161b',false);
      post(q,20,19,239,449,'#57565c','#36363c','#21232d',true);
    }
    if(id==='reactor'){
      post(q,26,12,0,367,'#514d58','#393441','#171b2a',true);
      q.fillStyle='#252436';q.fillRect(22,357,21,5);
      q.fillStyle='#101522';q.fillRect(22,362,21,3);
    }
    g.drawImage(c,0,0,blend,height);
    c.width=c.height=1;
    return true;
  }
  global.Panorama={join};
})(window);
