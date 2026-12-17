import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BARCODE_BAR_WIDTHS,
  NEUTRAL_ID_CARD_TILT,
  computeDepthParallax,
  computeIdCardTilt,
  computeLanyardKinematics,
  createInitialLanyardState,
  resolveIdCardDeviceProfile,
  resolveLanyardDeviceConfig,
  stepLanyardSimulation,
} from './idCardPhysics';

test('resolveIdCardDeviceProfile enforces reduced motion, mobile, tablet, and desktop tiers', () => {
  assert.deepEqual(resolveIdCardDeviceProfile(1440, false, true), {
    mode: 'reduced',
    tiltIntensity: 0,
    parallaxIntensity: 0,
  });
  assert.deepEqual(resolveIdCardDeviceProfile(390, false, false), {
    mode: 'mobile',
    tiltIntensity: 0,
    parallaxIntensity: 0,
  });
  assert.deepEqual(resolveIdCardDeviceProfile(1440, true, false), {
    mode: 'mobile',
    tiltIntensity: 0,
    parallaxIntensity: 0,
  });
  assert.deepEqual(resolveIdCardDeviceProfile(820, false, false), {
    mode: 'tablet',
    tiltIntensity: 0.55,
    parallaxIntensity: 0.5,
  });
  assert.deepEqual(resolveIdCardDeviceProfile(1440, false, false), {
    mode: 'desktop',
    tiltIntensity: 1,
    parallaxIntensity: 1,
  });
});

test('computeIdCardTilt maps pointer coordinates to clamped 3D angles, glare, and shadow', () => {
  const rect = { left: 100, top: 100, width: 400, height: 500 };

  const center = computeIdCardTilt({ clientX: 300, clientY: 350, rect, intensity: 1 });
  assert.equal(center.rotateX, 0);
  assert.equal(center.rotateY, 0);
  assert.equal(center.glareX, 50);
  assert.equal(center.glareY, 50);

  const topRight = computeIdCardTilt({ clientX: 700, clientY: 0, rect, intensity: 1 });
  assert.equal(topRight.rotateY, 10.5);
  assert.equal(topRight.rotateX, 10.5);
  assert.equal(topRight.glareX, 100);
  assert.equal(topRight.glareY, 0);
  assert.ok(topRight.shadowX < 0);

  const disabled = computeIdCardTilt({ clientX: 500, clientY: 500, rect, intensity: 0 });
  assert.deepEqual(disabled, NEUTRAL_ID_CARD_TILT);
});

test('computeDepthParallax scales multi-layer decorative offsets cleanly', () => {
  assert.deepEqual(computeDepthParallax(0.5, -0.5, 20, 1), { x: 10, y: -10 });
  assert.deepEqual(computeDepthParallax(1, 1, 18, 0), { x: 0, y: 0 });
  assert.ok(BARCODE_BAR_WIDTHS.length >= 24);
});

test('resolveLanyardDeviceConfig enables touch drag on mobile and disables motion on reduced-motion', () => {
  const mobile = resolveLanyardDeviceConfig(390, false);
  assert.equal(mobile.allowDrag, true);
  assert.equal(mobile.allowHoverTilt, false);
  assert.equal(mobile.allowIdleSway, true);
  assert.ok(mobile.baseStrapLength < 100);

  const desktop = resolveLanyardDeviceConfig(1440, false);
  assert.equal(desktop.allowDrag, true);
  assert.equal(desktop.allowHoverTilt, true);
  assert.ok(desktop.baseStrapLength >= 80);

  const reduced = resolveLanyardDeviceConfig(1440, true);
  assert.equal(reduced.allowDrag, false);
  assert.equal(reduced.allowIdleSway, false);
  assert.equal(reduced.swingScale, 0);
});

test('computeLanyardKinematics maps positive right swing to negative CSS rotateZ and coupled strap length', () => {
  const k = computeLanyardKinematics({
    strapAngleRad: Math.PI / 6, // +30deg right swing
    dropOffsetPx: 14,
    cardRelativeAngleRad: 0.1,
    baseStrapLength: 120,
  });

  assert.ok(k.strapRotateZDeg < -29 && k.strapRotateZDeg > -31);
  assert.equal(k.effectiveStrapLength, 134);
  assert.ok(k.cardLocalRotateZDeg < 0);
  assert.ok(k.hookOffsetDeg < 0);
});

test('stepLanyardSimulation pulls toward drag pointer and swings & settles naturally on release', () => {
  let state = createInitialLanyardState(true);

  // Drag card right (+140px) and slightly down (+24px) for ~0.4s
  for (let i = 0; i < 25; i++) {
    state = stepLanyardSimulation(
      state,
      {
        timeSec: i * 0.016,
        isDragging: true,
        dragX: 140,
        dragY: 24,
        isHovered: true,
        hoverNormX: 0.4,
        hoverNormY: 0.1,
        baseStrapLength: 124,
        swingScale: 1,
      },
      0.016
    );
  }

  assert.ok(state.strapAngle > 0.35, 'strap angle should follow right drag');
  assert.ok(state.dropOffset > 5, 'strap should stretch slightly under downward pull');
  assert.ok(state.yawY > 2, 'card should exhibit subtle 3D yaw while dragged right');

  // Release: verify pendulum swings back past or toward equilibrium and damps cleanly over 3s
  const peakAngle = state.strapAngle;
  let crossedZero = false;
  for (let i = 0; i < 180; i++) {
    state = stepLanyardSimulation(
      state,
      {
        timeSec: 0.4 + i * 0.016,
        isDragging: false,
        dragX: 0,
        dragY: 0,
        isHovered: false,
        hoverNormX: 0,
        hoverNormY: 0,
        baseStrapLength: 124,
        swingScale: 1,
      },
      0.016
    );
    if (state.strapAngle < 0) crossedZero = true;
  }

  assert.equal(crossedZero, true, 'pendulum must swing past center after large release');
  assert.ok(Math.abs(state.strapAngle) < peakAngle * 0.25, 'swing must damp smoothly toward settled idle');
});

test('computeLanyardKinematics applies fabric stretch when pulled downward and none at rest', () => {
  const rest = computeLanyardKinematics({
    strapAngleRad: 0,
    dropOffsetPx: 0,
    cardRelativeAngleRad: 0,
    baseStrapLength: 86,
  });
  assert.equal(rest.strapStretchScaleY, 1);
  assert.equal(rest.strapStretchScaleX, 1);

  const stretched = computeLanyardKinematics({
    strapAngleRad: 0.1,
    dropOffsetPx: 42,
    cardRelativeAngleRad: 0,
    baseStrapLength: 86,
  });
  assert.ok(stretched.strapStretchScaleY > 1.03);
  assert.ok(stretched.strapStretchScaleX < 1);
});

test('initial drop state starts elevated and settles smoothly, and touch vertical swipe yields to page scroll', async () => {
  const { classifyCardPointerGesture } = await import('./idCardPhysics');
  const initialDrop = createInitialLanyardState(false);
  assert.ok(initialDrop.dropOffset < -80);
  assert.ok(Math.abs(initialDrop.strapAngle) > 0.15);

  assert.equal(classifyCardPointerGesture(2, 3, 'touch'), 'pending');
  assert.equal(classifyCardPointerGesture(3, 28, 'touch'), 'scroll');
  assert.equal(classifyCardPointerGesture(24, 5, 'touch'), 'drag');
  assert.equal(classifyCardPointerGesture(2, 24, 'mouse'), 'drag');
});


