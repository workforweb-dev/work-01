import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ROPE_SEGMENTS,
  applyThrowImpulse,
  buildRibbonSvgGeometry,
  computeReleaseVelocity,
  createInitialRopeLanyardState,
  isBackFaceVisible,
  snapToNearestFaceDeg,
  stepRopeLanyardSimulation,
  triggerCardFlip,
} from './lanyardRopePhysics';

const BASE_INPUT = {
  timeSec: 0,
  dtSeconds: 0.016,
  restLength: 92,
  segmentCount: DEFAULT_ROPE_SEGMENTS,
  gravity: 1380,
  isDragging: false,
  dragTargetX: 0,
  dragTargetY: 92,
  dragVelX: 0,
  dragVelY: 0,
  grabOffsetX: 0,
  grabOffsetY: 0,
  isHovered: false,
  hoverNormX: 0,
  hoverNormY: 0,
  swingScale: 1,
  maxReachX: 280,
  minDragY: 16,
  maxDragY: 220,
  allowFreeSpin: true,
};

test('rope anchor stays pinned at (0,0) across dragging, extreme whips, and settling', () => {
  let state = createInitialRopeLanyardState(92, DEFAULT_ROPE_SEGMENTS, false);

  for (let i = 0; i < 60; i++) {
    state = stepRopeLanyardSimulation(state, {
      ...BASE_INPUT,
      timeSec: i * 0.016,
      isDragging: i < 30,
      dragTargetX: i < 30 ? 220 : 0,
      dragTargetY: i < 30 ? 38 : 92,
      dragVelX: i < 30 ? 900 : 0,
    });

    assert.equal(state.nodes[0].x, 0);
    assert.equal(state.nodes[0].y, 0);
    for (const node of state.nodes) {
      assert.ok(Number.isFinite(node.x) && Number.isFinite(node.y), 'node coords must stay finite');
    }
  }
});

test('computeReleaseVelocity uses recent pointer samples and ignores stale stops', () => {
  const fastThrow = computeReleaseVelocity(
    [
      { x: 0, y: 0, t: 1.0 },
      { x: 32, y: -12, t: 1.02 },
      { x: 64, y: -24, t: 1.04 },
    ],
    1.05
  );
  assert.ok(fastThrow.vx > 1200, 'fast rightward swipe should yield high positive vx');
  assert.ok(fastThrow.vy < -400, 'upward swipe should yield negative vy');

  const stopped = computeReleaseVelocity(
    [
      { x: 0, y: 0, t: 0.5 },
      { x: 100, y: 0, t: 0.52 },
    ],
    1.0
  );
  assert.equal(stopped.vx, 0);
  assert.equal(stopped.vy, 0);
});

test('applyThrowImpulse carries horizontal momentum, swings past center, and damps naturally', () => {
  let state = createInitialRopeLanyardState(92, DEFAULT_ROPE_SEGMENTS, true);
  state = applyThrowImpulse(state, 1600, -180, 0.35, 0.016, true);

  let maxRightX = 0;
  let swungBackLeft = false;
  let peakYaw = 0;

  for (let i = 0; i < 240; i++) {
    state = stepRopeLanyardSimulation(state, {
      ...BASE_INPUT,
      timeSec: i * 0.016,
      swingScale: 0,
    });
    const endX = state.nodes[state.nodes.length - 1].x;
    if (endX > maxRightX) maxRightX = endX;
    if (endX < -8) swungBackLeft = true;
    if (Math.abs(state.yawDeg) > peakYaw) peakYaw = Math.abs(state.yawDeg);
  }

  assert.ok(maxRightX > 35, 'throw must carry card visibly right');
  assert.ok(swungBackLeft, 'card must swing past center under gravity after throw');
  assert.ok(peakYaw > 20, 'horizontal throw should induce visible 3D Y-axis spin');
  const settledX = Math.abs(state.nodes[state.nodes.length - 1].x);
  assert.ok(settledX < maxRightX * 0.35, 'card swing must damp smoothly toward center');
});

test('triggerCardFlip rotates smoothly to the opposite face and helper flags match', () => {
  let state = createInitialRopeLanyardState(92, DEFAULT_ROPE_SEGMENTS, true);
  assert.equal(isBackFaceVisible(state.yawDeg), false);

  state = triggerCardFlip(state);
  assert.equal(state.targetFlipDeg, 180);

  for (let i = 0; i < 120; i++) {
    state = stepRopeLanyardSimulation(state, {
      ...BASE_INPUT,
      timeSec: i * 0.016,
      swingScale: 0,
    });
  }

  assert.equal(isBackFaceVisible(state.yawDeg), true, 'card should settle cleanly on back face');
  assert.equal(snapToNearestFaceDeg(state.yawDeg), 180);
  assert.ok(Math.abs(state.yawDeg - 180) < 6, 'flip must settle tightly onto 180°');

  state = triggerCardFlip(state);
  for (let i = 0; i < 120; i++) {
    state = stepRopeLanyardSimulation(state, {
      ...BASE_INPUT,
      timeSec: 2 + i * 0.016,
      swingScale: 0,
    });
  }
  assert.equal(isBackFaceVisible(state.yawDeg), false, 'second flip must return to front face');
});

test('buildRibbonSvgGeometry generates valid closed curved SVG ribbon and stitching paths', () => {
  let state = createInitialRopeLanyardState(92, DEFAULT_ROPE_SEGMENTS, true);
  for (let i = 0; i < 16; i++) {
    state = stepRopeLanyardSimulation(state, {
      ...BASE_INPUT,
      timeSec: i * 0.016,
      isDragging: true,
      dragTargetX: 110,
      dragTargetY: 42,
    });
  }

  const geo = buildRibbonSvgGeometry(state.nodes, {
    ribbonWidth: 44,
    offsetX: 220,
    offsetY: 0,
    yawDeg: 45,
    stretchRatio: state.stretchRatio,
  });

  assert.ok(geo.bodyPath.startsWith('M') && geo.bodyPath.endsWith('Z'), 'ribbon path must be closed');
  assert.ok(geo.leftStitchPath.startsWith('M'), 'left stitching path must be present');
  assert.ok(geo.rightStitchPath.startsWith('M'), 'right stitching path must be present');
  assert.ok(!geo.bodyPath.includes('NaN'), 'ribbon geometry must not contain NaN');
  assert.ok(geo.endWidthScale > 0.45 && geo.endWidthScale <= 1, 'twist narrowing stays bounded');
});
