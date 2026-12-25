export interface RopeNode {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  pinned?: boolean;
}

export interface PointerSample {
  x: number;
  y: number;
  t: number; // seconds
}

export interface RopeLanyardState {
  nodes: RopeNode[];
  /** Card orientation around Z axis (in-plane swing, radians, 0 = hanging straight down, + = bottom tilted right) */
  cardAngleZ: number;
  cardVelZ: number;
  /** Continuous 3D Y-axis rotation (deg). Multiples of 360 = front, odd multiples of 180 = back */
  yawDeg: number;
  yawVel: number;
  /** Resting target flip angle (always an integer multiple of 180 deg) */
  targetFlipDeg: number;
  /** Forward/backward 3D tilt around X axis (deg) */
  pitchDeg: number;
  pitchVel: number;
  /** Smoothed specular light position across card face (0..100%) */
  glareX: number;
  glareY: number;
  /** Smoothed clasp tension factor (0..1) for elastic stretch feedback */
  stretchRatio: number;
  /** True while the card is actively moving rapidly after a throw */
  isAirborne: boolean;
}

export interface RopeLanyardInput {
  timeSec: number;
  dtSeconds: number;
  restLength: number;
  segmentCount: number;
  /** Gravity acceleration in px/s^2 */
  gravity: number;
  /** Active drag state */
  isDragging: boolean;
  /** Desired clasp/card target offset relative to top anchor (0,0) while dragging */
  dragTargetX: number;
  dragTargetY: number;
  /** Pointer velocity vector (px/s) while dragging, used to feed dynamic twist & swing */
  dragVelX: number;
  dragVelY: number;
  /** Normalized grab offset from card center (-1..1) for realistic off-center torque */
  grabOffsetX: number;
  grabOffsetY: number;
  /** Subtle pointer hover tilt when not dragging */
  isHovered: boolean;
  hoverNormX: number;
  hoverNormY: number;
  /** Device motion intensity multiplier (1 desktop, ~0.8 mobile, 0 reduced) */
  swingScale: number;
  /** Horizontal drag displacement clamp */
  maxReachX: number;
  /** Upward/downward drag bounds relative to anchor */
  minDragY: number;
  maxDragY: number;
  /** Enable Y-axis aerodynamic twist during hard drags/throws */
  allowFreeSpin: boolean;
}

export interface RibbonSvgGeometry {
  bodyPath: string;
  leftStitchPath: string;
  rightStitchPath: string;
  centerSheenPath: string;
  /** Point where the chrome swivel hook attaches (matches final node) */
  endX: number;
  endY: number;
  /** Bottom ribbon tangent angle in degrees (CSS rotateZ convention, 0 = pointing straight down) */
  endTangentDeg: number;
  /** Emblem position near the lower clasp end */
  emblemX: number;
  emblemY: number;
  emblemAngleDeg: number;
  /** Slight horizontal narrowing when ribbon twists or stretches */
  endWidthScale: number;
  /** Overall stretch factor (>= 0) */
  stretchRatio: number;
  /** Bottom clasp stitching bar across the ribbon */
  barStartX: number;
  barStartY: number;
  barEndX: number;
  barEndY: number;
}

export const DEFAULT_ROPE_SEGMENTS = 7;

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function fmt(n: number): string {
  return (Number.isFinite(n) ? n : 0).toFixed(2);
}

/**
 * Normalizes any continuous angle in degrees to its nearest multiple of 180°.
 * Even multiples (0, 360, -360...) show the front face; odd multiples (180, -180...) show the back.
 */
export function snapToNearestFaceDeg(yawDeg: number): number {
  return Math.round(yawDeg / 180) * 180;
}

/**
 * Returns true if the given continuous Y rotation currently faces the back side.
 */
export function isBackFaceVisible(yawDeg: number): boolean {
  const normalized = ((yawDeg % 360) + 360) % 360;
  return normalized > 90 && normalized < 270;
}

/**
 * Estimates smoothed release velocity (px/s) from recent pointer movement samples.
 * Ignores stale samples older than 110ms so holding still before release yields ~0 velocity.
 */
export function computeReleaseVelocity(
  samples: readonly PointerSample[],
  nowSec: number,
  maxSpeedPxPerSec = 2100
): { vx: number; vy: number } {
  const cutoff = nowSec - 0.11;
  const recent = samples.filter((s) => s.t >= cutoff);
  if (recent.length < 2) {
    return { vx: 0, vy: 0 };
  }

  let weightedVx = 0;
  let weightedVy = 0;
  let totalWeight = 0;

  for (let i = 1; i < recent.length; i++) {
    const a = recent[i - 1];
    const b = recent[i];
    const dt = b.t - a.t;
    if (dt <= 0.001 || dt > 0.12) continue;
    const vx = (b.x - a.x) / dt;
    const vy = (b.y - a.y) / dt;
    // Favor the most recent intervals
    const weight = i;
    weightedVx += vx * weight;
    weightedVy += vy * weight;
    totalWeight += weight;
  }

  if (totalWeight <= 0) {
    return { vx: 0, vy: 0 };
  }

  let vx = weightedVx / totalWeight;
  let vy = weightedVy / totalWeight;
  const speed = Math.hypot(vx, vy);
  if (speed > maxSpeedPxPerSec) {
    const scale = maxSpeedPxPerSec / speed;
    vx *= scale;
    vy *= scale;
  }

  return { vx, vy };
}

/**
 * Creates the initial Verlet rope + card state.
 * When `settled` is false, spawns the badge slightly elevated & tilted for an organic drop-in.
 */
export function createInitialRopeLanyardState(
  restLength: number,
  segmentCount = DEFAULT_ROPE_SEGMENTS,
  settled = true
): RopeLanyardState {
  const segLen = Math.max(8, restLength / segmentCount);
  const nodes: RopeNode[] = [];

  for (let i = 0; i <= segmentCount; i++) {
    const frac = i / segmentCount;
    if (settled) {
      const y = i * segLen;
      nodes.push({ x: 0, y, prevX: 0, prevY: y, pinned: i === 0 });
    } else {
      // Gentle S-curve elevated entry that drops and settles under gravity
      const x = -Math.sin(frac * Math.PI * 0.85) * 26;
      const y = i * segLen * 0.56;
      nodes.push({
        x,
        y,
        prevX: x - frac * 3.2,
        prevY: y - frac * 2.4,
        pinned: i === 0,
      });
    }
  }

  return {
    nodes,
    cardAngleZ: settled ? 0 : 0.14,
    cardVelZ: settled ? 0 : -0.8,
    yawDeg: 0,
    yawVel: settled ? 0 : 42,
    targetFlipDeg: 0,
    pitchDeg: settled ? 0 : 12,
    pitchVel: settled ? 0 : -24,
    glareX: 50,
    glareY: 36,
    stretchRatio: 0,
    isAirborne: !settled,
  };
}

/**
 * Applies a realistic throw impulse to the card clasp node and coupled angular velocities.
 */
export function applyThrowImpulse(
  state: RopeLanyardState,
  vxPxPerSec: number,
  vyPxPerSec: number,
  grabOffsetX: number,
  dtFrameSec: number,
  allowFreeSpin: boolean
): RopeLanyardState {
  const nodes = state.nodes.map((n) => ({ ...n }));
  const lastIdx = nodes.length - 1;
  const last = nodes[lastIdx];
  const prev = nodes[lastIdx - 1];

  // Clamp step displacement injected into Verlet history so rope never explodes
  const stepDt = clamp(dtFrameSec, 0.008, 0.02);
  const clampedVx = clamp(vxPxPerSec, -1950, 1950);
  const clampedVy = clamp(vyPxPerSec, -1650, 1650);

  const dxStep = clampedVx * stepDt;
  const dyStep = clampedVy * stepDt;
  last.prevX = last.x - dxStep;
  last.prevY = last.y - dyStep;

  // Propagate a fraction of throw momentum up into the lower ribbon nodes for fluid whip curve
  if (prev && !prev.pinned) {
    prev.prevX = prev.x - dxStep * 0.48;
    prev.prevY = prev.y - dyStep * 0.48;
  }
  const mid = nodes[Math.max(1, lastIdx - 2)];
  if (mid && !mid.pinned) {
    mid.prevX = mid.x - dxStep * 0.2;
    mid.prevY = mid.y - dyStep * 0.2;
  }

  // Horizontal throw induces card tilt & realistic Y-axis aerodynamic spin
  const nextCardVelZ = clamp(state.cardVelZ - clampedVx * 0.0042, -9.5, 9.5);
  const spinTorque = allowFreeSpin
    ? clampedVx * (0.28 + Math.abs(grabOffsetX) * 0.34) * (grabOffsetX < 0 ? 0.72 : 1)
    : clampedVx * 0.06;
  const nextYawVel = clamp(state.yawVel + spinTorque, -960, 960);
  const nextPitchVel = clamp(state.pitchVel - clampedVy * 0.14, -220, 220);

  return {
    ...state,
    nodes,
    cardVelZ: nextCardVelZ,
    yawVel: nextYawVel,
    pitchVel: nextPitchVel,
    isAirborne: Math.hypot(clampedVx, clampedVy) > 140,
  };
}

/**
 * Triggers a snappy physical 180° flip impulse (for click/tap, button, or Enter/Space).
 */
export function triggerCardFlip(state: RopeLanyardState): RopeLanyardState {
  const nextTarget = state.targetFlipDeg + 180;
  return {
    ...state,
    targetFlipDeg: nextTarget,
    yawVel: state.yawVel + 460,
    cardVelZ: state.cardVelZ + 0.35,
    pitchVel: state.pitchVel + 14,
  };
}

/**
 * Steps the full coupled Verlet rope chain + rigid 3D hanging pass simulation.
 */
export function stepRopeLanyardSimulation(
  current: RopeLanyardState,
  input: RopeLanyardInput
): RopeLanyardState {
  const safeDt = clamp(input.dtSeconds, 0, 0.032);
  if (safeDt <= 0) return current;

  const substeps = 2;
  const h = safeDt / substeps;
  const segCount = Math.max(3, current.nodes.length - 1);
  const restSegLen = Math.max(8, input.restLength / segCount);
  const maxTotalLen = input.restLength * 1.92;
  const maxSegLen = maxTotalLen / segCount;

  const nodes: RopeNode[] = current.nodes.map((n) => ({ ...n }));
  const lastIdx = nodes.length - 1;

  let {
    cardAngleZ,
    cardVelZ,
    yawDeg,
    yawVel,
    targetFlipDeg,
    pitchDeg,
    pitchVel,
    glareX,
    glareY,
  } = current;

  let latestStretchRatio = current.stretchRatio;

  for (let step = 0; step < substeps; step++) {
    const t = input.timeSec + step * h;

    // Subtle organic ambient studio breeze when hanging free
    const breezeX =
      !input.isDragging && input.swingScale > 0
        ? (Math.sin(t * 0.95) * 42 + Math.sin(t * 1.83 + 1.1) * 18) * input.swingScale
        : 0;
    const hoverPullX =
      !input.isDragging && input.isHovered ? input.hoverNormX * 56 * input.swingScale : 0;

    // 1. Record clasp velocity before Verlet integration to couple card hinge inertia
    const oldEndVx = (nodes[lastIdx].x - nodes[lastIdx].prevX) / Math.max(0.004, h);
    const oldEndVy = (nodes[lastIdx].y - nodes[lastIdx].prevY) / Math.max(0.004, h);

    // 2. Verlet integration for free nodes
    const airDamping = input.isDragging ? 0.955 : 0.988;
    for (let i = 1; i <= lastIdx; i++) {
      const n = nodes[i];
      const vx = clamp((n.x - n.prevX) * airDamping, -42, 42);
      const vy = clamp((n.y - n.prevY) * airDamping, -42, 42);
      n.prevX = n.x;
      n.prevY = n.y;

      const nodeWeight = i === lastIdx ? 1.45 : 0.85;
      const windAccel = (breezeX + (i === lastIdx ? hoverPullX * 2.1 : hoverPullX * 0.4)) * (i / lastIdx);

      n.x += vx + windAccel * h * h;
      n.y += vy + input.gravity * nodeWeight * h * h;
    }

    // 3. Collar alignment keeps the upper strap emerging vertically from the dead-center of the grommet slot
    const collarSegLen = restSegLen;
    nodes[1].x *= 0.42;
    if (nodes[1].y < collarSegLen * 0.88) {
      nodes[1].y += (collarSegLen * 0.88 - nodes[1].y) * 0.5;
    }

    // 4. Soft spring guide when dragging the card
    if (input.isDragging) {
      const end = nodes[lastIdx];
      const tx = clamp(input.dragTargetX, -input.maxReachX, input.maxReachX);
      const ty = clamp(input.dragTargetY, input.minDragY, input.maxDragY);

      // Blend smoothly toward pointer with slight physical lag/weight feel
      const pullStrength = 0.5;
      end.x += (tx - end.x) * pullStrength;
      end.y += (ty - end.y) * pullStrength;
    }

    // 4. Distance + soft elastic stretch constraint relaxation (multiple passes keep curve silky)
    const iterations = input.isDragging ? 14 : 11;
    for (let iter = 0; iter < iterations; iter++) {
      // Pin top anchor firmly inside grommet slot
      nodes[0].x = 0;
      nodes[0].y = 0;

      for (let i = 0; i < lastIdx; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.0001) continue;

        // Allow slight natural elastic stretch under heavy pull, never exceed maxSegLen
        let targetDist = restSegLen;
        if (dist > restSegLen) {
          const excess = dist - restSegLen;
          targetDist = Math.min(maxSegLen, restSegLen + excess * 0.14);
        }

        const diff = (dist - targetDist) / dist;
        const stiffness = i === 0 ? 1.0 : 0.96;

        if (a.pinned) {
          b.x -= dx * diff * stiffness;
          b.y -= dy * diff * stiffness;
        } else if (i + 1 === lastIdx && input.isDragging) {
          // Give the dragged clasp extra authority so the ribbon arcs smoothly behind it
          a.x += dx * diff * 0.78 * stiffness;
          a.y += dy * diff * 0.78 * stiffness;
          b.x -= dx * diff * 0.22 * stiffness;
          b.y -= dy * diff * 0.22 * stiffness;
        } else {
          // Slightly heavier bottom clasp node
          const wa = 0.52;
          const wb = i + 1 === lastIdx ? 0.34 : 0.48;
          const wSum = wa + wb;
          a.x += dx * diff * (wa / wSum) * stiffness;
          a.y += dy * diff * (wa / wSum) * stiffness;
          b.x -= dx * diff * (wb / wSum) * stiffness;
          b.y -= dy * diff * (wb / wSum) * stiffness;
        }
      }

      // Soft ribbon bending resistance keeps S-curves lush instead of kinking sharp
      if (iter % 2 === 0) {
        for (let i = 1; i < lastIdx; i++) {
          const prev = nodes[i - 1];
          const curr = nodes[i];
          const next = nodes[i + 1];
          const midX = (prev.x + next.x) * 0.5;
          const midY = (prev.y + next.y) * 0.5;
          const bendFactor = 0.08;
          curr.x += (midX - curr.x) * bendFactor;
          curr.y += (midY - curr.y) * bendFactor;
        }
      }

      // Keep nodes softly bounded so extreme whips never shoot behind unrelated sections
      for (let i = 1; i <= lastIdx; i++) {
        nodes[i].x = clamp(nodes[i].x, -input.maxReachX * 1.18, input.maxReachX * 1.18);
        nodes[i].y = clamp(nodes[i].y, input.minDragY - 24, maxTotalLen + 26);
      }
    }

    // Re-pin exact top anchor and keep upper edge flush inside grommet after final solver pass
    nodes[0].x = 0;
    nodes[0].y = 0;
    nodes[1].x *= 0.55;
    nodes[1].y = Math.max(restSegLen * 0.82, nodes[1].y);

    // Track clasp stretch ratio
    const endDist = Math.hypot(nodes[lastIdx].x, nodes[lastIdx].y);
    latestStretchRatio = clamp((endDist - input.restLength) / Math.max(24, input.restLength * 0.85), 0, 1);

    // 5. Couple rigid card Z-swing (pendulum around clasp swivel hook)
    const newEndVx = (nodes[lastIdx].x - nodes[lastIdx].prevX) / Math.max(0.004, h);
    const newEndVy = (nodes[lastIdx].y - nodes[lastIdx].prevY) / Math.max(0.004, h);
    const accelX = clamp((newEndVx - oldEndVx) / Math.max(0.004, h), -4200, 4200);
    const accelY = clamp((newEndVy - oldEndVy) / Math.max(0.004, h), -4200, 4200);

    // Compute natural lower rope tangent for subtle alignment coupling
    const prevNode = nodes[lastIdx - 1];
    const ropeEndAngle = Math.atan2(nodes[lastIdx].x - prevNode.x, Math.max(12, nodes[lastIdx].y - prevNode.y));

    if (input.isDragging) {
      const targetAngleZ = clamp(
        ropeEndAngle * 0.48 - input.dragVelX * 0.00058 + input.grabOffsetX * 0.14,
        -0.72,
        0.72
      );
      const accelZ = (targetAngleZ - cardAngleZ) * 95 - cardVelZ * 12.5;
      cardVelZ += accelZ * h;
    } else {
      const gravityRestoring = -30 * Math.sin(cardAngleZ - ropeEndAngle * 0.34);
      const inertiaTorque = clamp(-accelX * 0.0036, -16, 16);
      const dampingZ = -3.4 * cardVelZ;
      cardVelZ += (gravityRestoring + inertiaTorque + dampingZ) * h;
    }
    cardAngleZ = clamp(cardAngleZ + cardVelZ * h, -0.88, 0.88);

    // 6. Continuous 3D Y-axis rotation (true twist + interactive flip + throw spin)
    if (input.isDragging) {
      const dragTwistTarget = input.allowFreeSpin
        ? targetFlipDeg + clamp(input.dragVelX * 0.042 + input.dragTargetX * 0.14, -125, 125)
        : targetFlipDeg + clamp(input.dragTargetX * 0.08, -22, 22);
      const yawSpring = input.allowFreeSpin ? 62 : 76;
      const yawDamp = input.allowFreeSpin ? 7.8 : 11;
      // Add extra torque when grabbed near the side edges
      const edgeTorque = input.allowFreeSpin ? input.dragVelX * input.grabOffsetX * 0.11 : 0;
      yawVel += ((dragTwistTarget - yawDeg) * yawSpring - yawVel * yawDamp + edgeTorque) * h;
      yawDeg += yawVel * h;

      // If dragged so hard it crossed well past 105° from current face, commit target hemisphere
      if (input.allowFreeSpin && Math.abs(yawDeg - targetFlipDeg) > 108) {
        targetFlipDeg = snapToNearestFaceDeg(yawDeg);
      }
    } else {
      // Allow free throw momentum moving away from the current target face to commit to a new hemisphere
      const distToTarget = targetFlipDeg - yawDeg;
      const movingAwayFromTarget = yawVel * distToTarget < 0;
      if (input.allowFreeSpin && movingAwayFromTarget && Math.abs(yawVel) > 165) {
        const currentNearest = snapToNearestFaceDeg(yawDeg);
        if (Math.abs(currentNearest - targetFlipDeg) >= 180) {
          targetFlipDeg = currentNearest;
        }
      }

      const hoverYawTarget = input.isHovered ? input.hoverNormX * 13.5 * input.swingScale : 0;
      const idleBreathYaw = Math.sin(t * 0.72 + 0.5) * 2.4 * input.swingScale;
      const desiredYaw = targetFlipDeg + hoverYawTarget + idleBreathYaw;

      const isSpinningFast = Math.abs(yawVel) > 160 && movingAwayFromTarget;
      const yawStiffness = isSpinningFast ? 14 : 92;
      const yawDamping = isSpinningFast ? 2.4 : 13.4;

      const twistFromSwing = clamp(-cardVelZ * 6.0, -20, 20);
      yawVel += ((desiredYaw - yawDeg) * yawStiffness - yawVel * yawDamping + twistFromSwing * 0.5) * h;
      yawDeg += yawVel * h;
    }

    // Clamp runaway rotation velocity while preserving snappy multi-turn feel
    yawVel = clamp(yawVel, -1080, 1080);

    // 7. Forward/backward 3D X-axis pitch coupled to vertical throw/acceleration & hover
    if (input.isDragging) {
      const targetPitch = clamp(-input.dragVelY * 0.025 + (input.dragTargetY - input.restLength) * 0.08, -22, 22);
      pitchVel += ((targetPitch - pitchDeg) * 90 - pitchVel * 11.5) * h;
    } else {
      const hoverPitch = input.isHovered ? -input.hoverNormY * 10.5 * input.swingScale : 0;
      const idlePitch = Math.sin(t * 0.88 + 0.4) * 1.6 * input.swingScale;
      const accelPitch = clamp(accelY * 0.0045 - newEndVy * 0.012, -14, 14);
      const targetPitch = clamp(hoverPitch + idlePitch + accelPitch, -24, 24);
      pitchVel += ((targetPitch - pitchDeg) * 58 - pitchVel * 8.6) * h;
    }
    pitchDeg = clamp(pitchDeg + pitchVel * h, -26, 26);

    // 8. Specular reflection coordinate follows surface normal & light source
    const normYawSin = Math.sin((yawDeg * Math.PI) / 180);
    const targetGlareX = input.isHovered
      ? 50 + input.hoverNormX * 42
      : 50 + normYawSin * 46;
    const targetGlareY = input.isHovered
      ? 38 + input.hoverNormY * 34
      : 34 - pitchDeg * 1.6;
    glareX += (targetGlareX - glareX) * clamp(h * 12, 0, 1);
    glareY += (targetGlareY - glareY) * clamp(h * 12, 0, 1);
  }

  const endSpeed = Math.hypot(
    nodes[lastIdx].x - nodes[lastIdx].prevX,
    nodes[lastIdx].y - nodes[lastIdx].prevY
  );
  const isAirborne = !input.isDragging && (endSpeed > 1.2 || Math.abs(yawVel) > 65);

  return {
    nodes,
    cardAngleZ,
    cardVelZ,
    yawDeg,
    yawVel,
    targetFlipDeg,
    pitchDeg,
    pitchVel,
    glareX,
    glareY,
    stretchRatio: latestStretchRatio,
    isAirborne,
  };
}

/**
 * Evaluates a smooth Catmull-Rom point for control points p0..p3 at parameter t in [0, 1].
 */
function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

/**
 * Builds razor-sharp SVG ribbon geometry (body outline, inner dashed stitching,
 * center woven sheen, and bottom clasp tangent) from the Verlet rope nodes.
 */
export function buildRibbonSvgGeometry(
  nodes: readonly RopeNode[],
  options: {
    ribbonWidth: number;
    offsetX: number;
    offsetY: number;
    yawDeg: number;
    stretchRatio: number;
    stitchInset?: number;
  }
): RibbonSvgGeometry {
  const { ribbonWidth, offsetX, offsetY, yawDeg, stretchRatio, stitchInset = 5.5 } = options;

  if (nodes.length < 2) {
    return {
      bodyPath: '',
      leftStitchPath: '',
      rightStitchPath: '',
      centerSheenPath: '',
      endX: 0,
      endY: 0,
      endTangentDeg: 0,
      emblemX: 0,
      emblemY: 0,
      emblemAngleDeg: 0,
      endWidthScale: 1,
      stretchRatio: 0,
      barStartX: 0,
      barStartY: 0,
      barEndX: 0,
      barEndY: 0,
    };
  }

  // Keep top edge cleanly bolted vertically inside the grommet slot before curving smoothly downward
  const samples: Array<{ x: number; y: number }> = [];
  const stepsPerSeg = 4;
  for (let i = 0; i < nodes.length - 1; i++) {
    const p0 = i === 0 ? { x: 0, y: -Math.max(12, Math.hypot(nodes[1].x, nodes[1].y)), prevX: 0, prevY: 0 } : nodes[i - 1];
    const p1 = nodes[i];
    const p2 = nodes[i + 1];
    const p3 = nodes[Math.min(nodes.length - 1, i + 2)];
    for (let s = 0; s < stepsPerSeg; s++) {
      const u = s / stepsPerSeg;
      samples.push({
        x: catmullRom(p0.x, p1.x, p2.x, p3.x, u),
        y: Math.max(0, catmullRom(p0.y, p1.y, p2.y, p3.y, u)),
      });
    }
  }
  const lastNode = nodes[nodes.length - 1];
  samples.push({ x: lastNode.x, y: lastNode.y });

  const stretchThin = 1 - clamp(stretchRatio, 0, 1) * 0.1;
  // Subtle realistic twist narrowing near the clasp as the card turns edge-on
  const cosYaw = Math.abs(Math.cos((yawDeg * Math.PI) / 180));
  const twistEndFactor = 0.56 + 0.44 * cosYaw;

  const leftPts: string[] = [];
  const rightPts: string[] = [];
  const stitchL: string[] = [];
  const stitchR: string[] = [];
  const centerPts: string[] = [];

  let endTangentRad = 0;
  let barStartX = 0;
  let barStartY = 0;
  let barEndX = 0;
  let barEndY = 0;
  let emblemX = lastNode.x;
  let emblemY = lastNode.y;
  let emblemAngleDeg = 0;

  for (let i = 0; i < samples.length; i++) {
    const prev = samples[Math.max(0, i - 1)];
    const next = samples[Math.min(samples.length - 1, i + 1)];
    const tx = next.x - prev.x;
    const ty = next.y - prev.y;
    const tLen = Math.hypot(tx, ty) || 1;
    let nx = -ty / tLen;
    let ny = tx / tLen;

    // Force top collar normal strictly horizontal so ribbon ALWAYS sits dead-center in the grommet
    if (i <= 2) {
      const blend = i / 3;
      nx = -1 * (1 - blend) + nx * blend;
      ny = 0 * (1 - blend) + ny * blend;
      const nLen = Math.hypot(nx, ny) || 1;
      nx /= nLen;
      ny /= nLen;
    }

    const frac = i / (samples.length - 1);
    // Gradually twist width toward the lower clasp when the card spins in 3D
    const localTwistScale = 1 - (1 - twistEndFactor) * Math.pow(frac, 1.8);
    const halfW = (ribbonWidth * 0.5) * stretchThin * localTwistScale;
    const stitchHalfW = Math.max(2, halfW - stitchInset * localTwistScale);

    const cx = offsetX + samples[i].x;
    const cy = offsetY + samples[i].y;

    leftPts.push(`${fmt(cx + nx * halfW)},${fmt(cy + ny * halfW)}`);
    rightPts.push(`${fmt(cx - nx * halfW)},${fmt(cy - ny * halfW)}`);
    stitchL.push(`${i === 0 ? 'M' : 'L'}${fmt(cx + nx * stitchHalfW)},${fmt(cy + ny * stitchHalfW)}`);
    stitchR.push(`${i === 0 ? 'M' : 'L'}${fmt(cx - nx * stitchHalfW)},${fmt(cy - ny * stitchHalfW)}`);
    centerPts.push(`${i === 0 ? 'M' : 'L'}${fmt(cx)},${fmt(cy)}`);

    if (i === samples.length - 1) {
      endTangentRad = Math.atan2(tx, Math.max(0.01, ty));
    }

    // Place horizontal fold stitching bar slightly above the clasp end
    if (i === Math.max(1, samples.length - 5)) {
      barStartX = cx + nx * (halfW - 3);
      barStartY = cy + ny * (halfW - 3);
      barEndX = cx - nx * (halfW - 3);
      barEndY = cy - ny * (halfW - 3);
    }

    // Place starburst emblem right above the rivet at the clasp
    if (i === Math.max(1, samples.length - 4)) {
      emblemX = cx;
      emblemY = cy;
      emblemAngleDeg = -(Math.atan2(tx, ty) * 180) / Math.PI;
    }
  }

  const bodyPath =
    `M${leftPts[0]} ` +
    leftPts.slice(1).map((p) => `L${p}`).join(' ') +
    ' ' +
    rightPts
      .slice()
      .reverse()
      .map((p) => `L${p}`)
      .join(' ') +
    ' Z';

  return {
    bodyPath,
    leftStitchPath: stitchL.join(' '),
    rightStitchPath: stitchR.join(' '),
    centerSheenPath: centerPts.join(' '),
    endX: lastNode.x,
    endY: lastNode.y,
    endTangentDeg: -(endTangentRad * 180) / Math.PI,
    emblemX,
    emblemY,
    emblemAngleDeg,
    endWidthScale: twistEndFactor * stretchThin,
    stretchRatio,
    barStartX,
    barStartY,
    barEndX,
    barEndY,
  };
}
