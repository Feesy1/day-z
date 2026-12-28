// Hand-placed ambushes. The location of the sleepers is fixed before the
// camera moves. Their bodies, the removable rails and the burning drums all
// occupy the same lane. A dash, a bullet or simply leaning will clear a rail.
(function(global) {
  'use strict';
  // A row gives the barrier's x and power source, then the bodies lying
  // beyond it. A null barrier leaves a clear lane for the convoy plough.
  const routes = {
    d1_m1: [[1390,'wood','walker'],[2215,null,'walker','walker']],
    d2_m1: [[1390,null,'walker','walker'],[2190,null,'runner'],[3730,null,'walker','runner'],[4510,null,'walker']],
    d3_m0: [[1080,null,'walker','runner'],[1740,'wood','walker'],[2720,null,'runner','walker']],
    d7_m0: [[1260,'wood','walker','runner'],[2050,null,'bucket'],[2770,'cell','walker','runner'],[3700,null,'runner']],
    d10_m1:[[1110,null,'runner'],[1840,'cell','bucket','walker'],[2680,'wood','runner'],[3650,'wood','bucket','runner']],
    d12_m0:[[1010,null,'runner','runner'],[1580,'wood','walker'],[2160,null,'walker'],[2760,'cell','runner','walker'],[3490,null,'runner']],
    d15_m0:[[1220,'wood','runner'],[1840,null,'walker','runner'],[2680,'wood','walker','walker'],[3300,null,'runner'],[3900,'cell','walker']],
    d16_m0:[[790,null,'walker'],[1390,'cell','runner'],[2150,null,'leaper','runner'],[2800,'cell','walker','runner'],[3780,null,'leaper']],
    d19_m0:[[1120,'wood','runner'],[1750,'wood','walker'],[2400,null,'walker','runner'],[3190,'wood','walker','runner'],[3890,'cell','runner'],[4560,null,'walker']],
    d23_m0:[[1190,null,'runner','walker'],[1950,'wood','runner'],[2490,null,'walker'],[3020,'cell','runner'],[3650,'wood','walker','walker'],[4360,null,'runner','runner']],
    d27_m0:[[1080,'wood','walker'],[1630,null,'runner','runner'],[2460,'cell','walker','runner'],[3200,null,'runner'],[3880,'wood','walker','runner'],[4760,null,'walker','runner']],
    d28_m1:[[800,'cell','runner'],[1620,'wood','leaper'],[2220,'cell','runner','walker'],[3080,null,'leaper','runner'],[3710,'cell','runner'],[4190,'wood','walker','leaper'],[5070,null,'runner']]
  };

  function create(eng,props) {
    const plan = eng.mode === 'campaign' && routes[eng.dayConfig?.missionId];
    if (!plan) return null;
    const groups = [];
    for (const [x,material,...types] of plan) {
      let rail;
      if (material) {
        const hp = Math.round((material === 'cell' ? 71 : 52) * eng.dayConfig.hpScale);
        rail = {uid:'rail_'+x,kind:'rail',x,y:eng.groundY,halfW:46,material,hp,maxHp:hp,
          hitFlash:0, strain:0, triggered:false, exploded:false};
        props.streetHazards.push(rail);
      }
      const sleepers = types.map((type,i) => ({
        type, uniform:type==='walker'?1+(Math.floor(x/143)+i)%4:0,
        x:x+(material ? 103 : 42)+i*128, facing:-1, fallDir:1,
        phaseSeed:(x*.037+i)*1.43, hasArmor:type==='bucket', delay:i*.105, open:0, ready:false
      }));
      groups.push({rail,sleepers,x,wake:false});
    }
    return {groups, escort:!!props.convoyVan, posts:global.Checkpoint.create(eng)};
  }

  function rise(eng,s,instant=false) {
    if (s.ready) return;
    s.ready = true;
    const z=global.EnemySystem.spawnZombieAt(s.x,s.type,eng.dayConfig.hpScale,eng);
    z.facing=s.facing;
    z.phaseOffset=s.phaseSeed;
    z.uniform=s.uniform;
    z.stagger=instant ? .31 : .19;
    z.attackTimer=Math.max(.56,z.attackTimer || 0);
    z._wokeAt=eng.time;
    z._stoodFrom=s.open;
    global.VfxSystem.spawnDust(s.x+13,eng.groundY,34,4);
    return z;
  }

  function fracture(eng,h,mode) {
    if (!h || h.triggered) return;
    h.triggered = h.exploded = true;
    h.hp=0;
    h.brokenAt=eng.time;
    h.brokenBy=mode;
    const fx=global.VfxSystem, power=h.material==='cell', x=h.x, y=eng.groundY;
    const shatter=mode==='dash' || mode==='ram';
    const group=eng.route.groups.find(g=>g.rail===h);
    group.wake=true;
    // The breaker can hit a body still on the ground, before it joins the
    // regular AI list. Insert it once, so explosions and scoring see it too.
    for(const s of group.sleepers) {
      if(power || shatter) rise(eng,s,true);
    }
    const reach=power ? 407 : shatter ? 295 : 206;
    const targets=eng.zombies.filter(z=>!z.isBoss && !z._dead &&
      z.x>=x-62 && z.x<x+reach && (z.jumpZ || 0)<123);
    for(const z of targets) {
      if(z._dead)continue;
      if(power) fx.spawnLightning([{x,y:y-92},{x:(x+z.x)*.5,y:y-43},{x:z.x,y:z.y-71}],.18);
      const damage = Math.round((power ? 133 : shatter ? 112 : 56)*eng.dayConfig.hpScale*(z.isMiniBoss ? .38 : 1));
      global.CombatSystem.damageZombie(z,damage,shatter ? 418 : 295,1,true,{
        fixedDamage:true,isExplosive:!power, fromRam:mode==='ram', _hitY:y-70
      },eng);
      if(!z._dead && !z.isMiniBoss)z.stagger=Math.max(z.stagger||0,power ? .66 : .31);
    }
    if(power) {
      fx.spawnRing(x,y-47,120,'#67e8f9');
      global.EventBus.emit('generator:pulse',h);
    }
    fx.spawnBurst(x,y-81,power ? '#90e9ff' : '#ffe284',9,true);
    eng.addShake(shatter ? 5.2 : 3.2,.135);
    eng.hitstop=Math.max(eng.hitstop||0,shatter ? .035 : .014);
    global.EventBus.emit('road:breach',h);
  }

  function move(eng,previousX,dt) {
    if(!eng.route || eng.route.escort)return;
    const p=eng.player;
    for(const {rail} of eng.route.groups){
      if(!rail || rail.triggered || previousX>rail.x || p.x<rail.x-66)continue;
      if(p.dashTimer>0 || p.vx>750){
        fracture(eng,rail,'dash');
      }else if(p.x>previousX){
        // Walking into the barricade can never deadlock an empty magazine.
        rail.strain+=dt;
        if(rail.strain>=.82)fracture(eng,rail,'push');
        else p.x=Math.min(p.x,rail.x-66+Math.min(11,rail.strain*14));
      }
    }
  }

  function update(eng,dt){
    if(eng.route.posts)global.Checkpoint.update(eng,dt);
    const v=eng.convoyVan;
    const lead=v ? Math.max(v.x+206,eng.player.x-59) : eng.player.x;
    for(const g of eng.route.groups){
      const h=g.rail;
      if(!g.wake && lead>g.x-(v ? 258 : 545))g.wake=true;
      if(g.wake)for(const s of g.sleepers){
        if(s.ready)continue;
        if(s.delay>0){s.delay-=dt;continue;}
        s.open=Math.min(1,s.open+dt/(s.type==='walker'?.74:.58));
        if(s.open>=.61 || v && v.x>=s.x-301)rise(eng,s);
      }
      if(!h || h.triggered)continue;
      h.y=eng.groundY;
      if(v && v.x >= h.x-280){
        const full=v.rush>0;
        v.curSpeed*=full ? .97 : .4;
        v.pitch=.023;
        fracture(eng,h,full ? 'ram' : 'push');
        continue;
      }
      // A short-lived barrier. A dense crowd can knock it down before
      // the player reaches it, but will not file through intact planks.
      let mass=0;
      for(const z of eng.zombies) {
        const dx=z.x-h.x;
        if(dx<-15 || dx>56 || (z.jumpZ || 0)>65 || z.facing>0 || eng.player.x>h.x)continue;
        z.x=h.x+57;
        mass+=z.type==='tank'||z.isMiniBoss?4:1;
      }
      if(mass)h.strain+=dt*Math.min(3,mass)*.49;
      if(h.strain>=.82)fracture(eng,h,'crowd');
    }
  }

  function blast(eng,x,radius,damage) {
    for(const g of eng.route.groups) {
      for(const s of g.sleepers) if(!s.ready && Math.abs(s.x-x)<radius)rise(eng,s,true);
      const h=g.rail;
      if(h && !h.triggered && Math.abs(x-h.x)<radius)
        global.PropsSystem.damageStreetHazard(h,damage,eng);
    }
  }
  global.Route = {create,move,update,blast,fracture};
})(window);
