import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INTRO_SPRINGS,
  computeIntroLayout,
  computeSlitClipPath,
  createSpringEase,
  resolveIntroMode,
  sampleDampedSpring,
} from './introMotion';

test('sampleDampedSpring hits exact 0 and 1 endpoints and stays finite', () => {
  for (const [name, spec] of Object.entries(INTRO_SPRINGS)) {
    const start = sampleDampedSpring(0, spec.period, spec.damping, spec.duration);
    const mid = sampleDampedSpring(0.5, spec.period, spec.damping, spec.duration);
    const end = sampleDampedSpring(1, spec.period, spec.damping, spec.duration);

    assert.equal(start, 0, `${name} should start at 0`);
    assert.equal(end, 1, `${name} should end at 1`);
    assert.ok(Number.isFinite(mid) && mid > 0.3, `${name} mid should progress smoothly`);
  }
});

test('underdamped spring overshoots slightly while critically damped stays near or below 1', () => {
  const sparkEase = createSpringEase(INTRO_SPRINGS.spark);
  const sparkSamples = Array.from({ length: 20 }, (_, i) => sparkEase(i / 19));
  assert.ok(
    sparkSamples.some((v) => v > 1.0),
    'spark spring (damping 0.5) should exhibit subtle overshoot'
  );

  const letterEase = createSpringEase(INTRO_SPRINGS.letter);
  const letterSamples = Array.from({ length: 20 }, (_, i) => letterEase(i / 19));
  assert.ok(
    letterSamples.every((v) => v <= 1.01 && v >= 0),
    'letter spring (damping 1) should settle cleanly without overshoot'
  );
});

test('computeIntroLayout keeps braces within viewport across mobile, tablet, and desktop', () => {
  const mobile = computeIntroLayout({ viewportWidth: 390, logoWidthPx: 220, logoHeightPx: 76 });
  assert.ok(mobile.unitPx >= 1.35 && mobile.unitPx <= 4.4);
  assert.ok(mobile.braceOffsetPx <= 390 * 0.44 + 0.01);
  assert.ok(mobile.taglineOffsetPx >= 76 / 2 + 26, 'tagline must clear stacked mobile logo');

  const desktop = computeIntroLayout({ viewportWidth: 1440, logoWidthPx: 460, logoHeightPx: 50 });
  assert.ok(desktop.unitPx > mobile.unitPx);
  assert.ok(desktop.braceOffsetPx >= 230 + 50 && desktop.braceOffsetPx <= 1440 * 0.44);
  assert.ok(desktop.taglineOffsetPx >= 52);
});

test('computeSlitClipPath emits evenodd polygon while opening and null when fully open', () => {
  const opening = computeSlitClipPath({
    viewportW: 1280,
    viewportH: 800,
    centerY: 360,
    halfHeight: 120,
    braceOpenRight: 220,
    braceCloseLeft: 1060,
  });
  assert.ok(opening && opening.startsWith('polygon(evenodd'));
  assert.ok(opening.includes('220.0px 240.0px'));
  assert.ok(opening.includes('1060.0px 480.0px'));

  const open = computeSlitClipPath({
    viewportW: 1280,
    viewportH: 800,
    centerY: 360,
    halfHeight: 500,
    braceOpenRight: -10,
    braceCloseLeft: 1300,
  });
  assert.equal(open, null);
});

test('resolveIntroMode respects session flag, autostart query param, and reduced motion', () => {
  assert.equal(
    resolveIntroMode({ search: '', reducedMotion: false, seenInSession: false }),
    'play'
  );
  assert.equal(
    resolveIntroMode({ search: '', reducedMotion: false, seenInSession: true }),
    'skip'
  );
  assert.equal(
    resolveIntroMode({ search: '?autostart=1', reducedMotion: false, seenInSession: false }),
    'skip'
  );
  assert.equal(
    resolveIntroMode({ search: '', reducedMotion: true, seenInSession: false }),
    'reduced'
  );
  assert.equal(
    resolveIntroMode({ search: '?autostart=1', reducedMotion: true, seenInSession: false }),
    'skip'
  );
});
