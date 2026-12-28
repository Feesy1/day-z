// Read-only plans of the three districts. Coordinates refer to the
// existing 16:9 city paintings. The whole illustration is optional;
// the ink route and live position also work on a connection failure.
(function(global){
  'use strict';
  const towns=[
    {first:0,title:['Старый город','Old town'],door:[618,331],points:[
      [566,292],[496,300],[425,262],[170,292],[71,244],
      [97,169],[161,111],[240,68],[310,98],[232,164],
      [235,218],[323,243],[414,198],[491,204],[565,164],
      [542,111],[455,140],[410,81],[324,39]
    ]},
    {first:19,title:['Промзона и метро','Foundry & subway'],door:[19,313],points:[
      [65,286],[143,226],[83,138],[157,87],[226,116],
      [293,67],[389,114],[474,64],[554,109],[501,159],
      [391,166],[321,141],[246,181],[306,219],[206,265],
      [242,315],[337,273],[420,306],[465,231],[555,270]
    ]},
    {first:39,title:['Военный порт','Military port'],door:[19,99],points:[
      [85,86],[179,72],[251,116],[361,103],[465,80],[550,121],
      [470,165],[387,144],[375,190],[299,198],[266,151],[200,169],
      [143,210],[62,192],[74,267],[151,312],[205,266],[267,232],
      [314,292],[385,258],[447,306],[537,286],[564,223],[472,218]
    ]}
  ];
  const patrol=[[84,107],[220,90],[338,161],[472,107],[535,233],[365,281]];
  const ns='http://www.w3.org/2000/svg';
  function draw(parent,tag,attributes){
    const node=document.createElementNS(ns,tag);
    for(const key in attributes)node.setAttribute(key,attributes[key]);
    parent.append(node);return node;
  }
  function info(to,tour){
    const town=to.index<19?0:to.index<39?1:2;
    const base=towns[town];
    if(!tour)return {...base,town,pos:to.index-base.first};
    const round=Math.floor((tour-1)/6);
    // Each patrol revisits the city with a fresh six-post watch. Use the
    // same sector throughout that watch even if the next post changes.
    const sector=[2,0,1,1,1,0,2,2][(round+3*Math.floor(round/8))%8];
    const pos=(tour-1)%6;
    return {first:0,points:patrol,door:[19,154],town:sector,pos,title:to.area||towns[sector].title};
  }
  function checkpoint(e,loc){
    const t=e?.journey;
    if(!t||e.atExit)return;
    const one=(a,b)=>({n:1,total:1,label:loc?b:a});
    if(t.ferry?.reply&&e.onRoad)return one('От маяка','From the beacon');
    if(e.onRoad)return;
    if(t.atBoss)return one('С начала боя','Restart fight');
    const n=t.way?.n;
    if(!n)return;
    const leg=(total,a,b)=>({n,total,label:(loc?b:a)+' '+n});
    if(t.roof)return leg(t.roof.locks.length,'От троса','From cable');
    if(t.push?.dark)return leg(t.push.nodes.length-1,'От фонаря','From lamp');
    if(t.push?.carts)return leg(t.push.carts.length,'От тележки','From cart');
    switch(e.dayConfig?.type){
      case 'reach':return leg(e.route.posts.posts.length,'От ворот','From gate');
      case 'bio_retrieval':return leg(e.bioCases.length-1,'От доставки','From delivery');
      case 'purge_nests':return leg(e.nests.length-1,'От гнезда','From nest');
      case 'convoy':return one('От фургона','From the van');
    }
  }
  function restart(e,loc){
    return checkpoint(e,loc)?.label||(loc?'From checkpoint':'С последнего поста');
  }
  function paint(row,to,tour,remaining,loc,e){
    const plan=info(to,tour);
    const {town,points,door,pos,first}=plan;
    const map=document.createElement('div');
    map.className='trail-sheet';
    map.setAttribute('role','img');
    const title=plan.title[loc],post=to.name[loc],index=pos+first+1;
    map.setAttribute('aria-label',title+' · '+index+' · '+post);
    row.append(map);
    const art=document.createElement('img');
    art.decoding='async';art.alt='';art.draggable=false;
    art.onerror=()=>art.remove();
    art.src='./assets/city_map_act'+(town+1)+'.jpg?v=v51';
    map.append(art);
    const svg=draw(map,'svg',{viewBox:'0 0 640 360','aria-hidden':true});
    function line(pts,colour,w,dashes){
      if(pts.length<2)return;
      const shape=draw(svg,'polyline',{points:pts.join(' '),fill:'none',stroke:colour,
        'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'});
      if(dashes)shape.setAttribute('stroke-dasharray',dashes);
    }
    const progress=1-Math.max(0,Math.min(1,remaining||0));
    const a=points[pos-1]||door,b=points[pos];
    const p=a.map((n,i)=>n+(b[i]-n)*progress);
    const path=[door,...points];
    line(path,'#070d18ce',11);
    line(path,'#c4c6bf',4,'6 9');
    line([door,...points.slice(0,pos),p],'#7ef6cb',6);
    line([p,b],'#ffb835',5,'9 8');
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i],done=i<pos;
      const group=draw(svg,'g',{transform:'translate('+x+' '+y+')','data-post':tour?i+1:first+i+1});
      const boss=!tour&&global.Itinerary.mission(global.Itinerary.stops[i+first].id).bossId;
      if(i===pos){
        draw(group,'circle',{r:30,fill:'#fcb53b2b',stroke:'#ffa938','stroke-width':3});
        draw(group,'circle',{r:23,fill:'#ffc451',stroke:'#0b1421','stroke-width':5});
        draw(group,'text',{x:0,y:8,fill:'#091120','text-anchor':'middle'}).textContent=String(index).padStart(2,'0');
      }else if(done){
        draw(group,'circle',{r:10,fill:'#156650',stroke:'#0a1720','stroke-width':4});
        draw(group,'path',{d:'M-5 0l3.6 4 7-8',stroke:'#adffdb','stroke-width':3.5,fill:'none'});
      }else if(boss){
        draw(group,'path',{d:'M0 -15 14 0 0 15 -14 0Z',fill:'#a9382d',stroke:'#0c101a','stroke-width':4});
        draw(group,'path',{d:'M0 -7v8M0 4v3',stroke:'#fff3df','stroke-width':4});
      }else draw(group,'circle',{r:7.5,fill:i===pos+1?'#ffcd68':'#d3d5ca',stroke:'#111925','stroke-width':4});
    }
    // Place Alex on the current leg rather than automatically on the gate.
    if(remaining>0&&Math.hypot(p[0]-b[0],p[1]-b[1])>32){
      const theta=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
      draw(svg,'path',{d:'M16 0 -12 -12 -7 0 -12 12Z',fill:'#fff6dc',stroke:'#0d1620',
        'stroke-width':4,'stroke-linejoin':'round',
        transform:'translate('+p[0]+' '+p[1]+') rotate('+theta+')'});
    }
    const save=checkpoint(e,loc);
    if(save){
      const [x,y]=b,w=save.total*13;
      const strip=draw(svg,'g',{'data-checkpoint':save.n,transform:
        'translate('+(x-w*.5)+' '+(y>309?y-35:y+35)+')'});
      draw(strip,'rect',{x:-3,y:-8,width:w+6,height:16,rx:4,fill:'#071421'});
      for(let i=0;i<save.total;i++)
        draw(strip,'rect',{x:1.5+i*13,y:-4.5,width:10,height:9,rx:2,fill:i<save.n?'#86ffce':'#495260'});
      map.setAttribute('aria-label',map.getAttribute('aria-label')+' · '+save.label);
    }
    const tag=document.createElement('span');
    tag.textContent=(tour?'':('I'.repeat(town+1)+'   /   '))+title;
    if(b[1]<123&&b[0]<446)map.classList.add('at-north');
    map.append(tag);
  }
  global.TrailMap={paint,info,restart};
})(window);