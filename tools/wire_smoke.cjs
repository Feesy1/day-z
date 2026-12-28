'use strict';
// A checkpoint and the air above it share the same collision clock. Test
// stationary contact, stepping away, a shot through the hand and crossfire.
const assert=require('node:assert/strict');
const {eng:e,save:s,missions}=require('./scenario.cjs');
const ai=EnemySystem;
let launches=0,contacts=0,retreats=0,sparks=0,paired=0,falling=0,passes=0;
function start(id,phone){
  e.stopMission();
  s.resetAll();
  const m=Itinerary.mission(id);
  Object.assign(s.state,{prologueDone:true,unlockedDay:m.day});
  for(const other of missions)if(other.day<m.day||other.day===m.day&&other.slot<m.slot)
    s.state.clearedPins[other.missionId]=true;
  e.setViewport(phone?1100:1280,phone?515:720,phone);
  e.startMission(Journey.options());
  const t=e.journey;
  assert.equal(t.post.id,id);
  e.zombies.length=0;
  e.player.invuln=0;
  e.player.vx=0;
  e.time=2;
  t.pressure=0;
  for(const key of ['barrels','streetHazards'])PropsSystem[key].length=0;
  return t;
}
function place(c){
  const next=c.queue[0];
  const p=e.player;
  p.x=next.x+1;
  e.cameraX=p.x-e.viewWidth*.4;
  Wire.tick(e,e.journey);
  assert(c.active&&c.active.wire);
  assert.equal(c.active.facing,-next.side);
  return c.active;
}
for(const hz of [20,30,60,120])for(const phone of [false,true]){
  const dt=1/hz;
  for(const m of missions){
    const t=start(m.missionId,phone);
    assert.equal(!!t.cable,!!Wire.runs[t.post.id],t.post.id);
    if(!t.cable)continue;
    const c=t.cable;
    for(const n of c.queue){
      assert(n.x>=c.left&&n.x<t.site-493);
      assert(n.side===1||n.side===-1);
    }
    const p=e.player;
    const z=place(c);
    launches++;
    assert(Wire.height(e,c,z.x)>=z.jumpZ+140);
    for(let i=0;i<Math.floor(.39*hz);i++){
      e.time+=dt;
      Wire.tick(e,t);
      for(const actor of e.zombies)if(actor.wire)assert(Wire.slide(e,actor,dt));
      assert(Number.isFinite(z.x+z.jumpZ)&&z.jumpZ>0);
    }
    if(c.twin?.active){
      paired++;
      const second=c.twin.active;
      assert(second.wire.lower);
      assert.equal(z.facing,-second.facing);
      CombatSystem.damageZombie(second,8000,100,1,false,{id:'ak47'},e);
      assert.equal(c.twin.active,null);
      assert.equal(c.active,z);
    }
    assert.equal(p.hp,p.maxHp);
  }

  for(const id of ['d4_m2','d9_m0','d15_m0','d20_m0','d29_m1']){
    for(const move of ['stay','retreat','dash','shield','freeze','intercept','drop']){
      const t=start(id,phone),c=t.cable,p=e.player;
      // Isolate the conductor from the ground reinforcements tested above.
      c.hatch.length=0;
      const z=place(c),w=z.wire,source={id:'ak47'};
      const shoot=()=>WeaponSystem._resolveInstantRay(p.x,p.x+w.side*71,e.groundY-92,
        w.side,1900,9000,0,124,source,e);
      if(z.x<e.cameraX+14||z.x>e.cameraX+e.viewWidth-14){
        shoot();
        assert.equal(z.hp,z.maxHp,'shot beyond edge of the screen');
      }
      const hp=p.hp;
      let mark;
      for(let i=0;i<3*hz&&z.wire;i++){
        e.time+=dt;
        if(w.locked){
          mark??=w.land;
          if(move==='retreat')p.x-=227*dt;
          if(move==='dash')p.dashTimer=.06;
          if(move==='shield')PropsSystem.shieldTimer=2;
          assert.equal(w.land,mark,'mark followed Alex');
          if(move==='freeze')z.freezeTimer=1;
          if(move==='intercept'||(move==='drop'&&w.released)){
            if(z.x>=e.cameraX+14&&z.x<=e.cameraX+e.viewWidth-14){
              shoot();
              assert(z._dead,move+' '+id);
              break;
            }
          }
        }
        ai._updateZombies(dt,e);
        assert(Number.isFinite(z.x+z.jumpZ));
        assert(z.jumpZ>=0);
      }
      assert.equal(c.active,null);
      assert.equal(z.wire,null);
      if(move==='intercept'||move==='drop'||move==='freeze'){
        assert.equal(c.cuts,1);
        assert.equal(c.spent.length,1);
        const b=c.spent[0];
        assert.equal(b.coil,move==='drop');
        const x=b.start+b.vx*Math.sqrt(b.high/841);
        if(!z._dead)z.x=x+800;
        const near=ai.spawnZombieAt(x,'walker',1,e);
        const far=ai.spawnZombieAt(x+531,'walker',1,e);
        const off=ai.spawnZombieAt(x+51,'walker',1,e);
        off.isMiniBoss=true;
        const k=e.kills;
        for(let i=0;i<hz*3;i++){e.time+=dt;Wire.tick(e,t);}
        assert(near._dead&&!far._dead&&!off._dead);
        assert.equal(c.spent.length,0);
        assert.equal(e.kills,k+1,'second discharge');
        assert.equal(p.hp,hp);
        if(move==='drop')falling++;
        sparks++;
      }else if(move==='stay'){
        assert(p.hp<hp&&p.shove&&c.hits===1);
        const before=p.x;
        for(let i=0;i<hz&&p.shove;i++)Duel.slide(e,dt);
        assert(Math.abs(p.x-before)>72);
        contacts++;
      }else{
        assert.equal(p.hp,hp);
        assert(!p.shove&&z.exposedTimer>0&&z.stagger>0&&c.misses===1);
        if(move==='retreat')retreats++;
      }
      passes++;
    }
    for(const pressure of [false,true]){
      const t=start(id,phone),p=e.player;
      if(pressure)t.pressure=.8;
      else p.hp=p.maxHp*.22;
      p.x=t.cable.queue[0].x+5;
      Wire.tick(e,t);
      assert(!t.cable.active);
      assert(!t.cable.twin?.active);
    }
  }
}
assert(paired>0);
console.log({launches,contacts,retreats,sparks,paired,falling,passes});