import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CLIPZO_EASE_BEZIER,
  CLIPZO_QUINT_EASE,
  HERO_TEXT_TIMING,
  LINK_HOVER_TIMING,
  SCROLL_HEADING_TIMING,
  computeHeroButtonStartSec,
  computeHeroTotalDurationSec,
  createCubicBezierEase,
} from './gsapTextMotion';

test('createCubicBezierEase matches exact cubic-bezier(0.23, 1, 0.32, 1) curve', () => {
  assert.deepEqual(CLIPZO_EASE_BEZIER, [0.23, 1, 0.32, 1]);
  assert.equal(CLIPZO_QUINT_EASE(0), 0);
  assert.equal(CLIPZO_QUINT_EASE(1), 1);

  const ease = createCubicBezierEase(0.23, 1, 0.32, 1);
  // Rapid ease-out: at 25% time, progress is well past 70%
  assert.ok(ease(0.25) > 0.7);
  // Monotonically increasing across sampled steps
  let prev = 0;
  for (let i = 1; i <= 20; i++) {
    const val = ease(i / 20);
    assert.ok(val >= prev);
    prev = val;
  }
});

test('HERO_TEXT_TIMING completes the hero choreography in about 1.4s', () => {
  assert.equal(HERO_TEXT_TIMING.headlineDurationSec, 0.8);
  assert.equal(HERO_TEXT_TIMING.headlineStaggerSec, 0.09);
  assert.equal(HERO_TEXT_TIMING.headlineStartYPercent, 110);
  assert.equal(HERO_TEXT_TIMING.subheadingDelaySec, 0.25);
  assert.equal(HERO_TEXT_TIMING.subheadingDurationSec, 0.6);
  assert.equal(HERO_TEXT_TIMING.subheadingOffsetPx, 12);
  assert.equal(HERO_TEXT_TIMING.buttonDurationSec, 0.5);
  assert.equal(HERO_TEXT_TIMING.buttonOffsetPx, 8);
  assert.equal(HERO_TEXT_TIMING.reducedMotionFadeSec, 0.2);

  assert.equal(computeHeroButtonStartSec(), 0.95);
  const totalDesktop = computeHeroTotalDurationSec(2);
  assert.ok(totalDesktop >= 1.4 && totalDesktop <= 1.5);
});

test('SCROLL_HEADING_TIMING and link hover specs match design contract', () => {
  assert.equal(SCROLL_HEADING_TIMING.durationSec, 0.7);
  assert.equal(SCROLL_HEADING_TIMING.staggerSec, 0.08);
  assert.equal(SCROLL_HEADING_TIMING.startYPercent, 110);
  assert.equal(SCROLL_HEADING_TIMING.triggerStart, 'top 85%');
  assert.equal(SCROLL_HEADING_TIMING.reducedMotionFadeSec, 0.2);
  assert.equal(LINK_HOVER_TIMING.underlineDurationMs, 200);
});
