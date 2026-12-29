/* Touch regression checks. Called by smoke.cjs with an isolated, muted Chromium. */
const assert = require('node:assert/strict');

module.exports = async function checkMobile(browser, url) {
  const page = await browser.newPage({
    viewport: { width: 844, height: 390 }, deviceScaleFactor: 2,
    locale: 'ru-RU', hasTouch: true, isMobile: true
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  const client = await page.context().newCDPSession(page);
  const point = async (selector, id) => {
    const rect = await page.locator(selector).boundingBox();
    assert(rect, selector + ' missing');
    return { id, x: Math.round(rect.x + rect.width / 2), y: Math.round(rect.y + rect.height / 2) };
  };
  const send = async (type, ...touchPoints) => {
    await client.send('Input.dispatchTouchEvent', { type, touchPoints });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve())));
  };
  const tick = n => page.evaluate(count => {
    for (let i = 0; i < count; i++) window.stepTouchTest(1 / 60);
    const e = GameEngine, p = e.player;
    return {
      x: p.x, facing: p.facing, back: p.animDir, fire: p._prevWantShoot,
      mag: p.mags[p.activeWeaponId], dash: p.dashCdTimer, reload: p.reloading,
      shots: e.shore?.shots,
      phase: e.shore?.phase, beat: e.shore?.beat, ready: e.shore?.ready,
      rear: !!e.zombies[0]?.rear, distance: e.zombies.length ? Math.abs(e.zombies[0].x - p.x) : Infinity,
      weapon: p.activeWeaponId, ended: e.ended, kills: e.kills,
      last:e.journey?.lastField?.kills, mode:e.journey?.mode, post:e.journey?.post.id,
      readyToMove:!!e.journey?.wait, right:!!e.touchState.right
    };
  }, n);
  try {
    await page.goto(url);
    await page.waitForFunction(() => window.GameUI?.currentScreen === 'menu');
    await page.evaluate(() => {
      AudioEngine.setMuted(true);
      window.stepTouchTest = GameEngine.update.bind(GameEngine);
      GameEngine.update = () => {};
    });
    const progress = () => page.evaluate(() => [JSON.stringify(SaveManager.state),localStorage.getItem('dead_journal_save_v2')]);
    const before = await progress();
    await page.tap('#btn-open-dev');
    assert.equal(await page.locator('#modal-dev [data-id]').count(),23);
    assert.equal(await page.locator('#modal-dev [data-kit]').count(),5);
    // A queued close must not hide a new trial opened in the same frame.
    await page.evaluate(async () => {
      const dialog = document.getElementById('modal-dev');
      const closed = new Promise(resolve => dialog.addEventListener('close', resolve, {once:true}));
      dialog.querySelector('.wt-exit').click();
      WeaponTest.open();
      await closed;
    });
    assert(await page.isVisible('#modal-dev'), 'A delayed close hid the reopened range');
    await page.tap('.wt-fight:enabled');
    await page.waitForFunction(() => WeaponTest.active && GameEngine.player?.activeWeaponId === 'lightsaber');
    await page.evaluate(() => { window.rangePlayer = GameEngine.player; SaveManager.addCoins(42000); });
    await page.tap('#btn-range-swap');
    await page.tap('#modal-dev [data-id="uzi"]');
    await page.tap('#modal-dev [data-level="3"]');
    await page.tap('#modal-dev [data-kit="arc"]');
    await page.tap('.wt-fight:enabled');
    await page.waitForFunction(() => !GameEngine.paused && GameEngine.player.activeWeaponId === 'uzi');
    assert(await page.evaluate(() => GameEngine.player === rangePlayer && SaveManager.state.ownedWeapons.uzi === 3));
    assert.deepEqual(await page.evaluate(()=>[GameEngine.fieldKit.mod,GameEngine.fieldKit.charge,
      GameEngine.fieldKit.tier,!!GameEngine.journey]),['arc',6,4,false]);
    await send('touchStart',await point('#touch-fire-btn',1));
    await tick(19);
    await send('touchEnd');
    assert(await page.evaluate(()=>GameEngine.fieldKit.charge<6),'test arc missed the sample line');
    await page.tap('#btn-range-swap');
    await page.tap('.wt-exit');
    assert.deepEqual(await progress(),before,'Weapon trials changed campaign progress');
    assert.equal(await page.isVisible('#btn-range-swap'),false);
    assert(await page.evaluate(()=>!GameEngine.range&&!GameEngine.fieldKit));
    await page.evaluate(() => {
      GameUI.selectedWeaponId = 'plasma';
      GameUI._openArmoryOnTab('weapons');
    });
    await page.waitForFunction(() => document.querySelector('.zd-detail-preview img')?.style.opacity === '0');
    await page.tap('.wt-shop');
    await page.tap('.wt-fight:enabled');
    await page.waitForFunction(() => WeaponTest.active && GameEngine.player?.activeWeaponId === 'plasma');
    await page.evaluate(() => { WeaponSystem.fireActive(GameEngine); GameEngine.endMission(false); });
    await page.tap('.wt-exit');
    await page.waitForFunction(() => GameUI.currentScreen === 'armory' && !WeaponTest.active);
    assert.deepEqual(await progress(),before,'A trial of a locked weapon changed the save');
    await page.tap('#btn-back');
    await page.waitForSelector('#btn-open-dev');
    await page.tap('#btn-play-campaign');
    let state = await tick(1);
    assert.equal(state.phase, 'walk');
    // Finish the pier with actual contacts. The fire button is disabled
    // while walking and a finger must not migrate between tasks.
    let retried = false;
    for (let step = 0; step < 30 && !state.ended; step++) {
      const { phase, beat } = state;
      if (phase === 'signal') {
        state = await tick(240);
        break;
      }
      if (beat === 'drum') {
        for (let i = 0; i < 80 && !state.ready; i++) state = await tick(6);
        assert(state.ready, 'The crowd never reached the drum');
        if (!retried) {
          // Down and up both arrive before the next simulation frame.
          const drum = await page.evaluate(() => {
            const e = GameEngine, rect = document.getElementById('game-canvas').getBoundingClientRect();
            return {
              x: rect.left + (e.shore.drum.x - e.cameraX) * rect.width / e.viewWidth,
              y: rect.top + (e.groundY - 55) * rect.height / e.viewHeight
            };
          });
          const shots = state.shots;
          await page.touchscreen.tap(drum.x, drum.y);
          state = await tick(45);
          assert.equal(state.shots, shots + 1, 'Expected exactly one shot per drum tap');
          assert.equal(state.beat, 'wreck');
          assert(await page.evaluate(() => GameEngine.shore.barrelKills === 4));
          continue;
        }
      }
      if (beat === 'crossfire' && !retried) {
        assert(state.rear);
        state = await tick(5400);
        assert(!state.ended && state.readyToMove && !await page.evaluate(() => SaveManager.isPinCleared('d1_m0')));
        const tip = await page.locator('#hud-onboard-bar').innerText();
        assert.doesNotMatch(tip, /бочк|drum|barrel/i);
        assert.match(tip, /сзади|спин|лев|развер|behind|rear|left|turn/i);
        assert(!await page.isVisible('#modal-defeat'));
        state = await tick(30);
        assert.deepEqual([state.beat, state.phase, state.shots, state.kills, state.fire], ['wreck', 'advance', 0, 0, false]);
        assert(await page.evaluate(() => {
          const e = GameEngine, s = e.shore;
          return e.player.x === s.start+s.path.drum+62 && e.player.hp === e.player.maxHp &&
            !s.drum && s.blast.t<0 && s.barrelKills===4 && e.journey.fieldKills===7 &&
            SaveManager.state.journey.way.n===1;
        }));
        retried = true;
        continue;
      }
      if (beat === 'firstSalvo' || beat === 'lastStand') {
        assert.equal(state.weapon, 'doublebarrel');
        for (let i = 0; i < 80 && state.distance > 170; i++) state = await tick(6);
        assert(state.distance <= 170, 'The shotgun wave never reached Alex');
      }
      const selector = phase === 'fight' ? '#touch-fire-btn' : '#touch-right-btn';
      const contact = await point(selector, 1);
      await send('touchStart', contact);
      if (beat === 'contact' || beat === 'crossfire') {
        const left = await point('#touch-left-btn', 2);
        const right = await point('#touch-right-btn', 2);
        await send('touchStart', contact, left);
        const beforeTurn = state;
        state = await tick(4);
        assert(state.fire && state.facing === -1 && state.x < beforeTurn.x);
        if (beat === 'crossfire') {
          assert(beforeTurn.rear, 'Missing runner behind Alex');
          for (let i = 0; i < 40 && state.rear; i++) state = await tick(6);
          assert(!state.rear && state.fire && state.facing === -1);
          // Wait out hitstop before checking movement in the other direction.
          state = await tick(6);
        }
        await send('touchMove', contact, right);
        const restore = await tick(4);
        assert(restore.fire && restore.facing === 1 && restore.x > state.x);
        await send('touchEnd', right);
        assert((await tick(1)).fire);
      }
      for (let i = 0; i < 80 && !state.ended && state.beat === beat; i++) state = await tick(12);
      await send('touchEnd');
      assert.notEqual(state.beat, beat, 'Stuck on the pier at ' + beat);
    }
    assert(!state.ended && state.mode==='out');
    assert(retried);
    assert.equal(state.last, 16);
    assert.equal(state.weapon, 'pistol');
    assert(await page.evaluate(() => GameEngine.shore.reply && GameEngine.shore.barrelKills === 4 &&
      GameEngine.shore.bestVolley >= 3 && SaveManager.isPinCleared('d1_m0')));
    assert(!await page.isVisible('#modal-victory'));
    const walk=await point('#touch-right-btn',1);
    await send('touchStart',walk);
    let joined=await tick(1);
    for(let i=0;i<36&&joined.post==='d1_m0';i++)joined=await tick(8);
    assert.deepEqual([joined.post,joined.mode,joined.right],['d1_m1','road',true]);
    assert((await tick(24)).x>joined.x,'Crossing the post lost the held finger');
    await send('touchEnd');
    const move = await point('#touch-right-btn', 1);
    const fire = await point('#touch-fire-btn', 2);
    await send('touchStart', move);
    await send('touchStart', move, fire);
    await tick(40);
    await send('touchMove', { ...move, y: move.y - 80 }, fire);
    assert((await tick(1)).dash > 0);
    for (let i = 0; i < 60; i++) {
      if ((await tick(45)).post==='d2_m0') break;
    }
    await send('touchEnd');
    assert.equal(await page.evaluate(() => SaveManager.state.unlockedDay), 2);

    await page.evaluate(() => {
      const s = SaveManager.state;
      s.unlockedDay = 4;
      s.coins = 13500;
      s.equipped = ['ak47', 'pistol', 'spas12', 'uzi'];
      s.lastWeaponId = 'ak47';
      for (const id of s.equipped) {
        s.ownedWeapons[id] = 2;
        s.ammo[id] = 200;
      }
      GameUI.hideAllModals();
      GameUI.launchMission({ mode: 'campaign', mission: GameData.getDayMissions(4)[2] });
      GameUI.updateHud(true);
      window.shotDirections = [];
      EventBus.on('weapon:fired', () => window.shotDirections.push(GameEngine.player.facing));
    });
    for (const [id, width, height] of [
      ['touch-left-btn', 86, 78], ['touch-right-btn', 86, 78], ['touch-fire-btn', 98, 98],
      ['btn-use-dash', 70, 70], ['btn-use-reload', 70, 70], ['btn-hud-pause', 70, 50]
    ]) {
      const box = await page.locator('#' + id).boundingBox();
      assert(box && box.width >= width && box.height >= height, id + ' is too small at 844×390');
    }
    const left = await point('#touch-left-btn', 1);
    let previous = await tick(1);
    // Keep the fire contact alive through slides, lifts, and a fresh tap.
    await send('touchStart', fire);
    await send('touchStart', fire, left);
    for (const direction of [-1, 1, -1, 1]) {
      const target = direction < 0 ? left : move;
      await send('touchMove', { ...fire, x: fire.x - 8 }, target);
      const turn = await tick(10);
      assert(turn.fire && turn.facing === direction && turn.back === 1);
      assert((turn.x - previous.x) * direction > 0 && turn.mag < previous.mag && !turn.dash);
      previous = turn;
    }
    assert.deepEqual(await page.evaluate(() => [...new Set(window.shotDirections)]), [-1, 1]);
    await send('touchEnd', move);
    const standing = await tick(3);
    assert(standing.fire && standing.x === previous.x);
    // Both events can arrive between two updates on slower phones.
    await send('touchStart', fire, left);
    await send('touchEnd', left);
    const quick = await tick(1);
    assert(quick.fire && quick.facing === -1 && quick.x < standing.x);
    assert.equal((await tick(1)).x, quick.x);
    await send('touchStart', fire, left);
    assert.equal((await tick(2)).facing, -1);
    // A deliberate swipe on fire locks aim until this fire contact is released.
    const aimed = { ...fire, x: fire.x - 36 };
    await send('touchMove', aimed, move);
    const back = await tick(3);
    assert(back.facing === -1 && back.back === -1 && back.fire && !back.dash);
    await send('touchEnd', aimed);
    const forward = await tick(2);
    assert(!forward.fire && forward.x > back.x && forward.facing === 1);
    await send('touchStart', move, fire);
    await send('touchMove', left, fire);
    assert.equal((await tick(2)).facing, -1);
    // Two fingers on the arrows may briefly overlap. The newest wins.
    const other = { ...move, id: 3 };
    await send('touchStart', left, fire, other);
    assert.equal((await tick(2)).facing, 1);
    await send('touchEnd', other);
    const restored = await tick(2);
    assert(restored.fire && restored.facing === -1);
    await send('touchEnd');
    const beforeCancel = await tick(30);
    await send('touchStart', fire);
    await send('touchStart', fire, move);
    await send('touchCancel');
    assert.equal(await page.evaluate(() => GameEngine.touchState.moveTap), 0);
    const canceled = await tick(1);
    assert(!canceled.fire && canceled.x === beforeCancel.x);
    await page.tap('#touch-fire-btn');
    assert.equal((await tick(1)).fire, true);
    await tick(14);

    await page.tap('#btn-use-reload');
    assert.equal((await tick(1)).reload, true);
    await page.evaluate(() => {
      const p = GameEngine.player;
      p.reloadTimer = p.reloadTotal * .5;
      GameUI.updateHud(true);
    });
    assert.equal(await page.getAttribute('#btn-use-reload', 'data-phase'), 'perfect');
    await page.waitForTimeout(100);
    await page.tap('#btn-use-reload');
    assert.equal((await tick(1)).reload, false);

    const wallet = () => page.evaluate(() => SaveManager.state.coins);
    const initial = await wallet();
    await page.tap('#hud-weapons button:nth-child(3)');
    await tick(6);
    await page.waitForTimeout(200);
    await page.tap('#hud-weapons button:nth-child(3)');
    assert.equal(await wallet(), initial);
    await page.tap('#phone-ammo');
    assert.equal(await wallet(), initial - await page.evaluate(() => GameData.WEAPON_MAP.spas12.ammoPrice));

    const capture = () => page.evaluate(() => {
      const e = GameEngine;
      return [(e.player.x - e.cameraX) / e.viewWidth, e.generator.y - e.groundY];
    });
    await tick(65);
    const old = await capture();
    await send('touchStart', fire);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction(() => GameEngine.paused && GameEngine.viewHeight > GameEngine.viewWidth);
    await send('touchEnd');
    const next = await capture();
    assert(Math.abs(old[0] - next[0]) < .001 && old[1] === next[1]);
    assert.equal(await page.evaluate(() => GameEngine.touchState.fire), false);
    await page.tap('#pause-layout');
    await page.tap('[data-pref=hand][value=left]');
    await page.tap('[data-pref=size][value=large]');
    await page.tap('[data-pref=aim][value=movement]');
    await page.tap('[data-page=video]');
    await page.tap('[data-pref=rate][value=eco]');
    assert.equal(await page.isChecked('#phone-show-fps'), false);
    await page.tap('[for="phone-show-fps"]');
    await page.tap('#btn-close-controls');
    assert.equal(await page.evaluate(() => GameEngine.paused), true);
    await page.tap('#btn-resume');
    await page.waitForFunction(() => /^\d+ FPS$/.test(document.querySelector('#hud-fps').textContent));
    assert.equal(await page.locator('#hud-fps').evaluate(el => getComputedStyle(el).pointerEvents), 'none');
    assert((await point('#touch-fire-btn', 2)).x < (await point('#touch-left-btn', 1)).x);
    const mirroredFire = await point('#touch-fire-btn', 2);
    const mirroredLeft = await point('#touch-left-btn', 1);
    const mirroredRight = await point('#touch-right-btn', 1);
    await send('touchStart', mirroredFire);
    await send('touchStart', mirroredFire, mirroredLeft);
    assert.equal((await tick(3)).facing, -1);
    await send('touchMove', { ...mirroredFire, x: mirroredFire.x - 42 }, mirroredRight);
    const mirrored = await tick(3);
    assert(mirrored.fire && mirrored.facing === 1);
    await send('touchStart', mirroredFire, mirroredRight, await point('#btn-hud-pause', 3));
    await send('touchEnd');
    assert(await page.evaluate(() => GameEngine.paused && !GameEngine.touchState.fire && !GameEngine.touchState.right));
    await page.waitForFunction(() => !document.querySelector('#hud-fps').textContent);
    await page.tap('#btn-resume');

    // The braking cue used to render under the weapon slots at a fixed canvas Y.
    await page.evaluate(() => {
      GameEngine.stopMission();
      GameUI.hideAllModals();
      const metro = Array.from({length: 30}, (_, i) => GameData.getDayMissions(i + 1))
        .flat().find(m => m.type === 'subway_train');
      GameUI.launchMission({ mode: 'campaign', mission: metro });
      // Keep the day-one test loadout alive through the day-28 wave.
      GameEngine.player.hp = GameEngine.player.maxHp = 100000;
      GameEngine.elapsed = 9;
    });
    await tick(1);
    const alert = page.locator('#phone-brake');
    const weapons = page.locator('#hud-weapons');
    assert.equal(await page.getAttribute('#hud', 'data-brake'), 'warn');
    const row = await weapons.boundingBox();
    assert((await alert.boundingBox()).y >= row.y + row.height);
    // Impacts and a successful dodge can briefly slow simulation time.
    const untilPhase = async (target) => {
      const state = await page.evaluate(targetPhase => {
        let frames = 0;
        while (GameEngine.trainBrakeState !== targetPhase && frames++ < 210) {
          window.stepTouchTest(1 / 60);
        }
        return GameEngine.trainBrakeState;
      }, target);
      assert.equal(state, target);
    };
    await untilPhase('brake');
    assert.equal(await page.getAttribute('#hud', 'data-brake'), 'brake');
    assert.equal(await alert.textContent(), await page.evaluate(() => I18n.t('phoneBrakeNow')));
    await page.tap('#btn-use-dash');
    assert((await tick(1)).dash > 0);
    await untilPhase('recover');
    assert.equal(await page.getAttribute('#hud', 'data-brake'), '');
    assert(!(await alert.isVisible()));
    await page.reload();
    await page.waitForFunction(() => window.GameUI?.currentScreen === 'menu');
    assert.deepEqual(await page.evaluate(() => [
      document.body.dataset.fireHand, document.body.dataset.padSize, document.body.dataset.aim, MobileControls.rate
    ]), ['left', 'large', 'movement', 'eco']);
    assert.equal(await page.isChecked('#phone-show-fps'), true);
    // An empty magazine must not replace the mission order with a shop offer.
    await page.setViewportSize({width:320,height:568});
    const price = await page.evaluate(() => {
      const s = SaveManager.state;
      s.unlockedDay = 30;
      s.ownedWeapons.ak47 = 3;
      s.equipped = ['pistol','ak47'];
      s.lastWeaponId = 'ak47';
      s.ammo.ak47 = 0;
      s.coins = 4000;
      const gun = GameData.WEAPON_MAP.ak47;
      GameUI.openMissionBriefing(GameData.getDayMissions(30)[1]);
      return [gun.ammoPrice, gun.ammoPackSize];
    });
    const refill = page.locator('#btn-rec-buy');
    assert(await refill.isVisible() && await refill.isEnabled());
    const text = await page.textContent('#brief-story-text');
    assert(text.length > 10);
    const position = await refill.boundingBox();
    await refill.tap();
    await page.touchscreen.tap(position.x + position.width / 2, position.y + position.height / 2);
    assert(await refill.isDisabled());
    assert.equal(await page.textContent('#brief-story-text'), text);
    assert.deepEqual(await page.evaluate(() => [
      SaveManager.state.coins, SaveManager.state.ammo.ak47, !!GameEngine.active
    ]), [4000 - price[0], price[1], false]);
    await page.evaluate(() => {
      SaveManager.state.ammo.ak47 = 0;
      GameUI.openMissionBriefing(GameData.getDayMissions(1)[0]);
    });
    assert(!(await page.locator('#brief-reserve').isVisible()));
    await page.evaluate(() => {
      const trial = GameData.getDayMissions(8).find(m => m.trialWeapon);
      GameUI.openMissionBriefing(trial);
    });
    assert(!(await page.locator('#brief-reserve').isVisible()));
    assert.deepEqual(errors, []);
    console.log('Mobile: pier, radio, target sizes, continuous fire, turns, swipe aim, reload, ammo, rotation, pause, metro and preferences OK');
  } finally {
    await page.close();
  }
};

