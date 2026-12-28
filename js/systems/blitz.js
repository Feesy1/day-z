// A charging column carries momentum. Dropping its point fighter throws
// the body back down the lane. Each link must physically reach the next.
(function(global){
  'use strict';
  const columns={
    9: [
      [2,1,'runner','walker','hound_z'],[11,-1,'runner','walker','leaper'],
      [20,1,'walker','hound_z','runner','walker'],[32,-1,'runner','runner','spitter'],
      [43,1,'walker','runner','leaper'],[51,-1,'runner','hound_z','walker','runner']
    ],
    23:[
      [1,-1,'runner','walker','riot'],[11,1,'walker','runner','tank'],
      [22,1,'runner','exploder','walker','screamer'],[32,-1,'walker','riot','runner'],
      [44,1,'runner','walker','runner','tank'],[53,-1,'runner','exploder','riot'],
      [64,-1,'walker','walker','screamer','runner'],[75,1,'runner','exploder','walker'],
      [83,-1,'runner','walker','riot','tank']
    ],
    26:[
      [2,1,'runner','walker','exploder'],[10,-1,'walker','runner','firefighter'],
      [19,1,'runner','exploder','leaper'],[29,-1,'walker','walker','runner','tank'],
      [39,-1,'runner','firefighter','exploder'],[50,1,'runner','runner','leaper'],
      [59,-1,'walker','exploder','walker','tank'],[71,1,'runner','firefighter','walker','exploder'],
      [78,-1,'runner','exploder','leaper']
    ]
  };
  function create(cfg){
    if (cfg?.type!=='blitz') return null;
    return {runs:columns[cfg.day]||[],next:0,depth:0,bumpAt:-1,carries:0};
  }

  function pack(ai,eng,cfg,slots){
    const b=eng.blitz, line=b.runs[b.next];
    const travelled=eng.journey?.push?.run??eng.kills;
    if (!line || travelled<line[0] || slots<2) return false;
    b.next++;
    const side=line[1], n=Math.min(line.length-2,slots);
    const pursuit=!!eng.journey?.push&&side<0;
    const pace=pursuit?355:line[2]==='runner' ? 223 : 174;
    for(let i=0;i<n;i++){
      const type=ai._pickWeightedZombie([line[i+2]],eng.elapsed,cfg)||'walker';
      ai.spawnZombie(type,cfg.hpScale,eng,side,132+i*114);
      const z=ai.zombies[ai.zombies.length-1];
      if (!i) z.point=side;
      if (z.type!=='riot' && z.type!=='tank'){
        z.speed=pace-i*3;
        if(pursuit)z.baseSpeed=z.speed;
        z.column=true;
      }
    }
    ai.spawnTimer=Math.max(1.05,cfg.spawnRate*n*.79);
    ai.waveBeat++;
    global.EventBus.emit('blitz:charge',{side,count:n});
    return true;
  }

  function launch(eng,z,c,source){
    const depth=source?.rushDepth||0;
    if ((!z.point && !depth) || depth>=3 || z.isBoss || z.isMiniBoss) return;
    if (z.point && !depth) eng.blitz.carries++;
    const dir=depth ? c.fallDir : z.point;
    c.dominoActive=false;
    c.heavy=true;
    c.rushDepth=depth+1;
    c.fallDir=dir;
    c.fallTime=.54-.04*depth;
    c.lift=36-6*depth;
    c.vx=dir*(584-41*depth);
    c.pierThrow={start:z.x,contactX:z.x,travel:dir*(217-27*depth)};
  }

  function hit(eng,c,live){
    if (!eng.blitz || eng._finish || eng.ended || c.spent || c.age>c.fallTime*.78) return;
    const dir=c.fallDir;
    let victim=null, near=61;
    for (const z of live) {
      if (z._dead || z.hp<=0 || z.isBoss || z.jumpZ>118) continue;
      const ahead=(z.x-c.x)*dir;
      if (ahead< -12 || ahead>near) continue;
      near=ahead;
      victim=z;
    }
    if (!victim) return;
    const z=victim, fx=global.VfxSystem;
    c.spent=true;
    const h=(global.ZDPuppet?.visualHeight(z)??z.height)*.48;
    const y=z.y-(z.jumpZ||0)-h;
    const b=eng.blitz;
    b.depth=c.rushDepth;
    b.bumpAt=eng.time;
    // Transfer momentum to the hit body. Continue the old arc from its
    // current position so that contact cannot visibly pull it backwards.
    const u=c.age/c.fallTime;
    c.pierThrow.travel*=.37;
    c.pierThrow.start=c.x-c.pierThrow.travel*u*(2-u);
    fx.addHitStar(z.x,y,false);
    fx.spawnBurst(z.x,y,'#ffb32f',8,true);
    eng.addShake(2.4+c.rushDepth*.95,.115);
    eng.hitstop=Math.max(.029+c.rushDepth*.007,eng.hitstop);
    global.EventBus.emit('blitz:chain',{x:z.x,depth:c.rushDepth});
    const damage=Math.round((133-9*c.rushDepth)*(eng.dayConfig?.hpScale||eng.survival?.hpScale||1));
    z.stagger=Math.max(z.stagger||0,z.isMiniBoss ? .15 : .37);
    z.vx=dir*226;
    global.CombatSystem.damageZombie(z,damage,236,dir,true,
      {isDomino:true,rushDepth:c.rushDepth,fixedDamage:true,_hitY:y},eng);
  }

  global.Blitz={create,pack,launch,hit};
})(window);
