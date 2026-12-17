import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveDevicePerformanceProfile } from './devicePerformance';

test('resolveDevicePerformanceProfile detects reduced motion, lite low-end Android, balanced, and high tiers', () => {
  const reduced = resolveDevicePerformanceProfile({
    viewportWidth: 1440,
    isCoarsePointer: false,
    reducedMotion: true,
    deviceMemoryGb: 16,
    hardwareConcurrency: 12,
  });
  assert.equal(reduced.tier, 'reduced');
  assert.equal(reduced.allowContinuousShader, false);
  assert.equal(reduced.wallpaperLayerMode, 'single');

  const budgetAndroid = resolveDevicePerformanceProfile({
    viewportWidth: 390,
    isCoarsePointer: true,
    reducedMotion: false,
    deviceMemoryGb: 3,
    hardwareConcurrency: 4,
    effectiveType: '4g',
  });
  assert.equal(budgetAndroid.tier, 'lite');
  assert.equal(budgetAndroid.allowContinuousShader, false);
  assert.equal(budgetAndroid.wallpaperLayerMode, 'single');
  assert.equal(budgetAndroid.useLiteGlassBlur, true);
  assert.equal(budgetAndroid.maxGalleryColumns, 2);

  const slowNetwork = resolveDevicePerformanceProfile({
    viewportWidth: 1280,
    isCoarsePointer: false,
    reducedMotion: false,
    deviceMemoryGb: 8,
    hardwareConcurrency: 8,
    saveData: true,
  });
  assert.equal(slowNetwork.tier, 'lite');
  assert.equal(slowNetwork.maxGalleryColumns, 5);

  const tablet = resolveDevicePerformanceProfile({
    viewportWidth: 768,
    isCoarsePointer: true,
    reducedMotion: false,
    deviceMemoryGb: 8,
    hardwareConcurrency: 8,
  });
  assert.equal(tablet.tier, 'balanced');
  assert.equal(tablet.maxGalleryColumns, 3);

  const desktop = resolveDevicePerformanceProfile({
    viewportWidth: 1440,
    isCoarsePointer: false,
    reducedMotion: false,
    deviceMemoryGb: 16,
    hardwareConcurrency: 8,
  });
  assert.equal(desktop.tier, 'high');
  assert.equal(desktop.allowContinuousShader, true);
  assert.equal(desktop.wallpaperLayerMode, 'full');
  assert.equal(desktop.useLiteGlassBlur, false);
});
