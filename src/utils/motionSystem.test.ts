import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeMagneticOffset,
  computeTiltAngles,
  easeOutCubic,
  interpolateCounterValue,
  resolveNavbarVisibility,
  shouldSkipPreloader,
} from './motionSystem';

test('computeMagneticOffset pulls within 80px radius and resets outside 80px', () => {
  const inside = computeMagneticOffset({
    pointerX: 140,
    pointerY: 120,
    centerX: 100,
    centerY: 100,
  });
  assert.ok(inside.x > 0 && inside.y > 0);

  const outside = computeMagneticOffset({
    pointerX: 220,
    pointerY: 220,
    centerX: 100,
    centerY: 100,
  });
  assert.deepEqual(outside, { x: 0, y: 0 });
});

test('computeTiltAngles clamps rotation to max 10 degrees and tracks glare', () => {
  const topLeft = computeTiltAngles({
    localX: 0,
    localY: 0,
    width: 300,
    height: 400,
  });
  assert.equal(topLeft.rotateX, 10);
  assert.equal(topLeft.rotateY, -10);
  assert.equal(topLeft.glareX, 0);
  assert.equal(topLeft.glareY, 0);

  const center = computeTiltAngles({
    localX: 150,
    localY: 200,
    width: 300,
    height: 400,
  });
  assert.equal(center.rotateX, 0);
  assert.equal(center.rotateY, 0);
  assert.equal(center.glareX, 50);
  assert.equal(center.glareY, 50);
});

test('interpolateCounterValue counts cleanly from 0 to target with ease-out', () => {
  assert.equal(interpolateCounterValue(38, 0), 0);
  assert.equal(interpolateCounterValue(38, 1), 38);
  assert.ok(easeOutCubic(0.5) > 0.5);
  assert.ok(interpolateCounterValue(100, 0.5) > 50);
});

test('shouldSkipPreloader respects ?autostart=1 and reducedMotion', () => {
  assert.equal(shouldSkipPreloader('?autostart=1', false), true);
  assert.equal(shouldSkipPreloader('', true), true);
  assert.equal(shouldSkipPreloader('', false), false);
});

test('resolveNavbarVisibility hides on scroll down past 72px and reveals on scroll up', () => {
  assert.equal(
    resolveNavbarVisibility({ currentY: 40, previousY: 10, currentlyVisible: false }),
    true
  );
  assert.equal(
    resolveNavbarVisibility({ currentY: 220, previousY: 160, currentlyVisible: true }),
    false
  );
  assert.equal(
    resolveNavbarVisibility({ currentY: 180, previousY: 220, currentlyVisible: false }),
    true
  );
});
