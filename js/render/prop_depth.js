(function (global) {
  'use strict';

  // Keep the original sprite, labels and hit flashes in the entity pass.
  const renderer = global.GameRenderer;
  const masks = new WeakMap();
  const reflections = new WeakMap();
  // Bake broken strips once per static sprite. No scene readback or per-frame slicing.
  function reflection(img) {
    let wet = reflections.get(img);
    if (wet) return wet;
    wet = document.createElement('canvas');
    wet.width = Math.max(1, Math.round(96 * img.width / img.height));
    wet.height = 32;
    const g = wet.getContext('2d');
    g.translate(0, 32);
    g.scale(1, -1);
    const segment = img.height / 12;
    for (let i = 0; i < 8; i++) {
      g.globalAlpha = .44 * (1 - i / 8);
      g.drawImage(img, 0, img.height - (i + 1) * segment, img.width, segment,
        Math.sin(i * 5) * i * .37, 28 - i * 4, wet.width, i % 3 === 2 ? 2 : 4);
    }
    reflections.set(img, wet);
    return wet;
  }

  function feet(ctx, x, y, spacing, width) {
    const soft = renderer._getSoftShadowSprite();
    ctx.drawImage(soft, x - spacing - width / 2, y - 5, width, 11);
    ctx.drawImage(soft, x + spacing - width / 2, y - 5, width, 11);
  }
  function silhouette(img) {
    let mask = masks.get(img);
    if (mask) return mask;
    mask = document.createElement('canvas');
    mask.height = 96;
    mask.width = Math.max(1, Math.round(96 * img.width / img.height));
    const g = mask.getContext('2d');
    g.drawImage(img, 0, 0, mask.width, mask.height);
    g.globalCompositeOperation = 'source-in';
    const ink = g.createLinearGradient(0, 0, 0, mask.height);
    ink.addColorStop(0, '#050e2518');
    ink.addColorStop(1, '#040815bc');
    g.fillStyle = ink;
    g.fillRect(0, 0, mask.width, mask.height);
    masks.set(img, mask);
    return mask;
  }

  // Blend the influence of nearby lanterns so crossing a midpoint never flips a shadow.
  function ground(ctx, x, y, img, height, radius, flash, worldX=x, dryBase=false) {
    const eng = global.GameEngine;
    const lamps = eng.biomeKey === 'art_test' ? global.ArtTestLocation?._lampsCache
      : global.ArtRemaster?.isActive(eng) ? global.ArtRemaster._lampsCache : null;
    let cast = 0, light = 0;
    if (lamps) for (const lamp of lamps) {
      if (!lamp?.intensity) continue;
      const dx = (worldX - lamp.x) / (lamp.radius || 520);
      if (Math.abs(dx) >= 1) continue;
      const strength = lamp.intensity * (1 - dx * dx) ** 2;
      cast += dx * strength;
      light += strength;
    }
    // The muzzle pulse already lights the street. Let it move nearby
    // silhouettes away from the shooter without adding a second flash.
    const art = global.ArtRemaster;
    if (img && lamps && art?._muzzleFloor > .04 && !global.VfxSystem?.reduced) {
      const dx = (worldX - art._muzzleX) / 270;
      if (Math.abs(dx) < 1) cast += dx * (1 - dx * dx) ** 2 * art._muzzleFloor * .32;
    }
    const offset = (cast * 1.65 + .16) / (1 + light);
    ctx.save();
    ctx.translate(x, y);
    if (img?.width && img.height) {
      const width = height * img.width / img.height;
      ctx.save();
      ctx.transform(1, 0, -offset, dryBase ? -.113 : -.18, 0, 0);
      ctx.globalAlpha *= .56;
      ctx.drawImage(silhouette(img), -width / 2, -height, width, height);
      ctx.restore();
      if (!dryBase && eng.dayConfig?.type !== 'subway_train' &&
          global.ArtQuality?.get().reflections === 'full') {
        ctx.drawImage(reflection(img), -width / 2, 0, width, Math.min(26, height * .24));
      }
    }
    const soft = renderer._getSoftShadowSprite();
    ctx.drawImage(soft, -radius, -6, radius * 2, 12);
    const glow = art?._glowOrange;
    if (glow && (flash || (light > .01 && global.ArtQuality?.get().reflections !== 'none'))) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha *= flash ? (global.VfxSystem?.reduced ? .18 : .42) : Math.min(.22, light * .18);
      ctx.drawImage(glow, -radius * (1.55 + offset), -6, radius * 3.1, 27);
    }
    ctx.restore();
  }

  global.PropDepth={ground};

  // Light pools sit beyond the contact shadow, underneath the actor pass.
  function spill(ctx, x, y, width, rgb, intensity) {
    if (global.ArtQuality?.get().reflections === 'none') return;
    const glow = renderer._getGlowSprite(rgb);
    if (!glow) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= intensity;
    ctx.drawImage(glow, x - width * .5, y - 10, width, 36);
    ctx.drawImage(glow, x - width * .29, y + 11, width * .54, 4);
    if (!global.VfxSystem?.reduced) {
      ctx.globalAlpha *= .48;
      ctx.drawImage(glow, x - width * .13, y + 17, width * .32, 7);
      ctx.drawImage(glow, x - width * .19, y + 24, width * .26, 2);
    }
    ctx.restore();
  }

  const { _drawBioNest, _drawBioCase, _drawBarrel, _drawCrate, _drawGenerator, _drawStreetHazard, _drawConvoyVan } = renderer;
  Object.assign(renderer, {
    _drawBioNest(ctx, nest, time) {
      if(global.Colony.supported(nest))return global.Colony.alive(ctx,nest,time);
      const beat = Math.sin(time * 5 + (nest.pulsePhase || 0));
      ground(ctx, nest.x, nest.y + 6, global.RootsPass.skin(nest,this.images.prop_cocoon), 178, 106, false);
      spill(ctx, nest.x, nest.y + 7, 182 + beat * 9, '251, 64, 101',
        nest.hitFlash > 0 && !global.VfxSystem?.reduced ? .36 : .19 + beat * .055);
      _drawBioNest.call(this, ctx, nest, time);
    },
    _drawBioCase(ctx, box, time) {
      if (!box || box.collected || box.unlocked === false) return;
      const bob = Math.sin(time * 5.2 + (box.pulsePhase || 0));
      spill(ctx, box.x, box.y + 3, 110 - bob * 7, '74, 222, 128', .26 + bob * .05);
      _drawBioCase.call(this, ctx, box, time);
    },
    _drawBarrel(ctx, bar, time) {
      if(global.FuelDrum.available())return global.FuelDrum.draw(ctx,bar,time);
      if (!bar.pier) {
        const img = global.ArtCharMaterials?.getHdBarrelImg() || this.images.prop_barrel;
        ground(ctx, bar.x, bar.y, img, 102, 43, bar.hitFlash > 0);
      }
      _drawBarrel.call(this, ctx, bar, time);
    },
    _drawCrate(ctx, box, time) {
      if (!box.landed) return _drawCrate.call(this, ctx, box, time);
      ground(ctx, box.x, box.y, this.images.prop_crate, box.isOverdrive ? 84 : 76, 52, false);
      const age = time - box.landedAt;
      if (age >= 0 && age < .24 && !global.VfxSystem?.reduced) {
        // A brief recoil around the base leaves the pickup position intact.
        const compression = .05 * Math.sin(age * Math.PI * 2 / .24) * (1 - age / .24);
        ctx.save();
        ctx.translate(box.x, box.y);
        ctx.scale(1 + compression * .5, 1 - compression);
        ctx.translate(-box.x, -box.y);
        _drawCrate.call(this, ctx, box, time);
        ctx.restore();
      } else _drawCrate.call(this, ctx, box, time);
    },
    _drawGenerator(ctx, gen, time) {
      ground(ctx, gen.x, gen.y + 4, this.images.prop_generator, 154, 91, gen.hitFlash > 0);
      feet(ctx, gen.x, gen.y + 3, 37, 46);
      if (!(gen.hitFlash > 0)) {
        const pulse = global.VfxSystem?.reduced ? 0 : Math.sin(time * 9);
        spill(ctx, gen.x, gen.y + 8, 118, '56, 189, 248', .17 + pulse * .055);
      }
      _drawGenerator.call(this, ctx, gen, time);
    },
    _drawStreetHazard(ctx, hz, time) {
      if (!hz || hz.exploded) return;
      if (hz.kind === 'rail') return global.RoutePass.rail(ctx,hz,time);
      // In escort missions use the near lane for shootable props. The van
      // passes behind them, keeping the alarm countdown and fuel visible.
      const nearLane = hz.vanLane ?? !!global.GameEngine.convoyVan;
      time+=hz.clockOffset||0;
      if (nearLane) {
        ctx.save();
        ctx.translate(0, 37);
      }
      if (hz.kind === 'fuel_tank') {
        ground(ctx, hz.x, hz.y + 6, this.images.prop_fuel_tank, 152, 108, hz.hitFlash > 0);

      } else if (hz.kind === 'alarm_car') {
        const active = hz.triggered && hz.alarmTimer > 0;
        const phase = global.VfxSystem?.reduced ? 0 : Math.sin(time * (active ? 26 : 6));
        const level = global.VfxSystem?.reduced ? .07 : active ? .24 : .095;
        spill(ctx, hz.x - 153, hz.y + 6, 148, '255, 58, 60', level * (1 + phase * .55));
        spill(ctx, hz.x + 153, hz.y + 6, 148, '62, 132, 255', level * (1 - phase * .55));
        ground(ctx, hz.x - 107, hz.y + 6, null, 0, 31, hz.hitFlash > 0);
        ground(ctx, hz.x + 110, hz.y + 6, null, 0, 31, hz.hitFlash > 0);
      }
      _drawStreetHazard.call(this,ctx,hz,time,hz.y+6-global.GameEngine.groundY+(nearLane?37:0));
      if (nearLane) ctx.restore();
    },
    _drawConvoyVan(ctx, van, time) {
      // Match the projected cone on the sprung chassis without lifting the tyres.
      spill(ctx, van.x + 365, van.y + 2, 357, '255, 218, 112', .21);
      spill(ctx, van.x - 218, van.y + 3, 107, '254, 67, 45', van.blocked ? .25 : .09);
      // The van casts its own far and near axle shadows.
      const body = this.images.prop_convoy_van_body || this.images.prop_convoy_van;
      if(body?.width && global.ArtQuality?.get().reflections==='full'){
        const width=250*body.width/body.height;
        ctx.save();
        ctx.globalAlpha=.75;
        ctx.drawImage(reflection(body),van.x-width*.5,van.y-1,width,43);
        ctx.restore();
      }
      ground(ctx, van.x - 108, van.y, null, 0, 48, false);
      ground(ctx, van.x + 136, van.y, null, 0, 48, false);
      _drawConvoyVan.call(this, ctx, van, time);
    }
  });
})(window);
