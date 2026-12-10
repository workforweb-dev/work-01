import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceAnimationClock,
  computeSWaveSample,
  resolveWallpaperQuality,
} from './wallpaperEngine';

test('resolveWallpaperQuality adapts resolution and FPS for desktop, tablet, mobile, and low-end', () => {
  const desktop = resolveWallpaperQuality({ width: 1440, hardwareConcurrency: 8, deviceMemory: 8 });
  assert.equal(desktop.tier, 'desktop');
  assert.equal(desktop.targetFps, 60);
  assert.equal(desktop.drawSecondaryFilament, true);

  const tablet = resolveWallpaperQuality({ width: 768, hardwareConcurrency: 8, deviceMemory: 4 });
  assert.equal(tablet.tier, 'tablet');
  assert.equal(tablet.targetFps, 45);

  const mobile = resolveWallpaperQuality({ width: 390, hardwareConcurrency: 6, deviceMemory: 4 });
  assert.equal(mobile.tier, 'mobile');
  assert.equal(mobile.targetFps, 30);

  const lowEnd = resolveWallpaperQuality({ width: 1440, hardwareConcurrency: 2, deviceMemory: 2 });
  assert.equal(lowEnd.tier, 'low-end');
  assert.equal(lowEnd.drawSecondaryFilament, false);

  const saveData = resolveWallpaperQuality({ width: 1440, hardwareConcurrency: 8, saveData: true });
  assert.equal(saveData.tier, 'low-end');
});

test('computeSWaveSample produces bounded S-curve with zero-tapered ends and peak trough glow', () => {
  const width = 1440;
  const height = 900;

  const leftTip = computeSWaveSample({ u: 0, timeSec: 1.5, width, height });
  const crest = computeSWaveSample({ u: 0.28, timeSec: 1.5, width, height });
  const trough = computeSWaveSample({ u: 0.62, timeSec: 1.5, width, height });
  const rightTip = computeSWaveSample({ u: 1, timeSec: 1.5, width, height });

  // Tips smoothly taper to 0 so ends fade cleanly into pure black
  assert.equal(leftTip.taper, 0);
  assert.equal(rightTip.taper, 0);
  assert.ok(leftTip.x > 0 && rightTip.x < width);

  // S-curve: left crest sits higher (smaller y) than right-of-center trough (larger y)
  assert.ok(crest.y < trough.y, `Expected crest.y (${crest.y}) < trough.y (${trough.y})`);
  assert.ok(rightTip.y < trough.y, `Expected rightTip.y (${rightTip.y}) < trough.y (${trough.y})`);

  // Trough carries strong core intensity
  assert.ok(trough.intensity > 0.75);
});

test('advanceAnimationClock clamps huge frame gaps for jump-free tab resume', () => {
  assert.equal(advanceAnimationClock(10, 16), 10.016);
  // Simulates returning after 60s background tab pause: capped at 50ms
  assert.equal(advanceAnimationClock(10, 60000, 50), 10.05);
  assert.equal(advanceAnimationClock(10, -5), 10);
});
