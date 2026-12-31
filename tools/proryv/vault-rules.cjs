'use strict';
// A full road, unchanged starting loadout. Simulate an actual 400 ms
// response after the jump is visible. No commands between these warnings.
const assert=require('node:assert/strict');
const {Breakthrough:D}=require('./fight.js'),{DayForge:F}=require('./items.js');

function journey(seed,dir){
  const book=F.create(seed),s=D.create(book),seen=new Set(),styles=new Set();
  let stamp=0,lastRetry=-10000,bid=null,prompts=0,evades=0,early=0,boots=0,
      auto=0,catches=0,injuries=0,second=0,air=0,shootUnder=0,counters=0,echoes=0;
  while(book.wave<=60&&s.tick<100000&&s.falls<8){
    if(s.tick%215===0&&book.queue.length&&s.phase!=='fall'){
      D.change(s,F.advice(book,book.queue[0],s.cfg),book.queue[0].id);
    }
    if(D.canRetry(s)&&s.tick-s.stageAt>248&&s.tick-lastRetry>528){
      lastRetry=s.tick;D.retry(s);
    }
    const p=s.p,d=D.danger(s),jump=d?.type==='vault';
    if(jump&&bid!==d.band){
      bid=d.band;stamp=s.tick;
      assert(!d.who.def.boss&&!d.who.enter&&!d.who.rise);
      assert(d.who.pounce&&d.who.turn===1);
      assert(!seen.has(bid));seen.add(bid);
      styles.add(d.who.id);prompts++;
    }
    const input=jump&&s.tick-stamp>=24?dir:0;
    const intercept=input>0&&D.canMeet(s,d)&&s.tick-stamp===24;
    if(intercept)catches++;
    const echo=p.echo;
    D.tick(s,input);
    for(const z of s.zombies){
      if(z.pressure&&z.enter===1)second++;
      if(z.air>0&&!z.dead){
        assert(z.skill==='vault'&&z.attack>0&&z.air<=1);
        assert(z.x-p.x>90,'jump crossed the hero');
        air++;
      }
    }
    for(const e of s.events){
      if(e.type==='wound'&&e.z?.skill==='vault')injuries++;
      if(e.type==='slam'&&e.zone.type==='vault'&&e.miss)evades++;
      if(e.type==='readied'&&jump)counters++;
      if(e.type==='wind'&&p.swing?.catchable){
        assert(e.z.skill==='vault'&&!e.z.used);
        assert(e.brace?!input:input===1);
        assert(p.swing.serial===e.z.serial);
        if(echo){assert.equal(p.echo,echo);echoes++;}
        early++;
      }
      if(e.type==='boot'&&p.swing?.catchable){
        assert.equal(s.tick-p.swing.tick,8);
        assert(e.z.x-p.x<=124&&!e.z.attack&&!e.z.used);
        if(!e.z.dead)assert(!e.z.air&&!e.z.zone);
        boots++;if(e.brace)auto++;
      }
      if(e.type==='shot'){
        for(const z of e.victims)assert(!D.above(z,e.gun),'direct fire into an overhead target');
        if(s.zombies.some(z=>!z.dead&&D.above(z,e.gun)&&z.x<e.z.x))shootUnder++;
      }
    }
  }
  assert.equal(book.wave,61);
  assert(prompts>=48&&air>800&&second>60);
  assert.equal(styles.size,4);
  assert.equal(early,boots);
  assert(boots+counters+injuries<=prompts);
  return {prompts,evades,counters,injuries,boots,catches,auto,shootUnder,echoes,second};
}
const idle=journey(325,0);
const meet=journey(325,1);
const step=journey(325,-1);
assert(idle.injuries>=8&&idle.evades===0);
assert(meet.catches>=32&&meet.boots>=32&&meet.injuries===0);
assert(step.evades>=28&&step.injuries===0&&step.counters>=25);
assert(meet.shootUnder+idle.shootUnder+step.shootUnder>4);
console.log('First circuit, delayed controls', {idle,meet,step});
