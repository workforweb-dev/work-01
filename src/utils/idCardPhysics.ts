export type IdCardDeviceMode = 'desktop' | 'tablet' | 'mobile' | 'reduced';

export interface IdCardTiltInput {
  clientX: number;
  clientY: number;
  rect: { left: number; top: number; width: number; height: number };
  intensity?: number;
}

export interface IdCardTiltState {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
  holoAngle: number;
  normX: number;
  normY: number;
  shadowX: number;
  shadowY: number;
}

export interface DepthParallaxOffset {
  x: number;
  y: number;
}

export const NEUTRAL_ID_CARD_TILT: IdCardTiltState = {
  rotateX: 0,
  rotateY: 0,
  glareX: 50,
  glareY: 38,
  holoAngle: 128,
  normX: 0,
  normY: 0,
  shadowX: 0,
  shadowY: 28,
};

/**
 * Deterministic vertical bar widths representing ID PN-0726 on the physical pass.
 */
export const BARCODE_BAR_WIDTHS: readonly number[] = [
  2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 1, 2, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2,
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function resolveIdCardDeviceProfile(
  viewportWidth: number,
  isCoarsePointer: boolean,
  reducedMotion: boolean
): { mode: IdCardDeviceMode; tiltIntensity: number; parallaxIntensity: number } {
  if (reducedMotion) {
    return { mode: 'reduced', tiltIntensity: 0, parallaxIntensity: 0 };
  }
  if (isCoarsePointer || viewportWidth < 640) {
    return { mode: 'mobile', tiltIntensity: 0, parallaxIntensity: 0 };
  }
  if (viewportWidth < 1024) {
    return { mode: 'tablet', tiltIntensity: 0.55, parallaxIntensity: 0.5 };
  }
  return { mode: 'desktop', tiltIntensity: 1, parallaxIntensity: 1 };
}

/**
 * Computes restrained CSS 3D tilt, specular glare position, holographic angle,
 * and dynamic elevation shadow offset from cursor coordinates over the ID card stage.
 */
export function computeIdCardTilt({
  clientX,
  clientY,
  rect,
  intensity = 1,
}: IdCardTiltInput): IdCardTiltState {
  if (intensity <= 0 || rect.width <= 0 || rect.height <= 0) {
    return { ...NEUTRAL_ID_CARD_TILT };
  }

  const ratioX = clamp((clientX - rect.left) / rect.width, 0, 1);
  const ratioY = clamp((clientY - rect.top) / rect.height, 0, 1);
  const normX = ratioX * 2 - 1;
  const normY = ratioY * 2 - 1;

  const maxTiltDeg = 10.5 * clamp(intensity, 0, 1.25);
  const rotateY = Number((normX * maxTiltDeg).toFixed(3));
  const rotateX = Number((-normY * maxTiltDeg).toFixed(3));
  const glareX = Number((ratioX * 100).toFixed(2));
  const glareY = Number((ratioY * 100).toFixed(2));
  const holoAngle = Number((128 + normX * 26 - normY * 18).toFixed(2));
  const shadowX = Number((-normX * 18 * clamp(intensity, 0, 1)).toFixed(2));
  const shadowY = Number((30 - normY * 10 * clamp(intensity, 0, 1)).toFixed(2));

  return {
    rotateX,
    rotateY,
    glareX,
    glareY,
    holoAngle,
    normX: Number(normX.toFixed(4)),
    normY: Number(normY.toFixed(4)),
    shadowX,
    shadowY,
  };
}

/**
 * Computes subtle multi-plane background parallax offsets for decorative layer depth.
 */
export function computeDepthParallax(
  normX: number,
  normY: number,
  depthFactor: number,
  intensity = 1
): DepthParallaxOffset {
  const safeIntensity = clamp(intensity, 0, 1.25);
  if (safeIntensity === 0) {
    return { x: 0, y: 0 };
  }
  return {
    x: Number((clamp(normX, -1, 1) * depthFactor * safeIntensity).toFixed(2)),
    y: Number((clamp(normY, -1, 1) * depthFactor * safeIntensity).toFixed(2)),
  };
}

export interface LanyardPhysicsState {
  /** Primary strap pendulum angle in radians (+ swings card right, - swings left) */
  strapAngle: number;
  strapAngularVel: number;
  /** Vertical displacement along gravity/strap axis from rest (px) */
  dropOffset: number;
  dropVel: number;
  /** Secondary hinge angle of the ID card relative to the strap/clasp in radians */
  cardRelativeAngle: number;
  cardRelativeVel: number;
  /** Forward/backward 3D pitch rotation (deg) */
  pitchX: number;
  pitchVel: number;
  /** Left/right 3D yaw rotation (deg) */
  yawY: number;
  yawVel: number;
}

export interface LanyardSimulationInput {
  timeSec: number;
  isDragging: boolean;
  /** Pointer drag displacement relative to rest card center (px) */
  dragX: number;
  dragY: number;
  /** Subtle hover/tilt target angles when hovering without dragging */
  isHovered: boolean;
  hoverNormX: number;
  hoverNormY: number;
  baseStrapLength: number;
  /** Intensity multiplier (1 on desktop, ~0.82 on mobile) */
  swingScale: number;
}

export interface LanyardKinematicsResult {
  /** CSS rotateZ angle in degrees for the top-anchored lanyard pivot */
  strapRotateZDeg: number;
  /** Distance from top fixed anchor to the metallic clasp joint (px) */
  effectiveStrapLength: number;
  /** Subtle fabric stretch along the strap axis when pulled downward/sideways */
  strapStretchScaleY: number;
  /** Slight Poisson narrowing when fabric stretches */
  strapStretchScaleX: number;
  /** Secondary rotation applied to the metallic clasp/connector joint (deg) */
  hookOffsetDeg: number;
  /** Compensated card rotateZ angle relative to the rotated strap (deg) */
  cardLocalRotateZDeg: number;
}

export type CardPointerGesture = 'pending' | 'drag' | 'scroll';

/**
 * Classifies pointer movement after pointerdown so mobile vertical swipes
 * scroll the page naturally while horizontal/mouse drags swing the lanyard card.
 */
export function classifyCardPointerGesture(
  dx: number,
  dy: number,
  pointerType: string,
  thresholdPx = 6
): CardPointerGesture {
  const dist = Math.hypot(dx, dy);
  if (dist < thresholdPx) {
    return 'pending';
  }
  if (pointerType === 'touch' && Math.abs(dy) > Math.abs(dx) * 1.15) {
    return 'scroll';
  }
  return 'drag';
}

export interface LanyardDeviceConfig {
  allowDrag: boolean;
  allowHoverTilt: boolean;
  allowIdleSway: boolean;
  baseStrapLength: number;
  swingScale: number;
}

export function resolveLanyardDeviceConfig(
  viewportWidth: number,
  reducedMotion: boolean
): LanyardDeviceConfig {
  if (reducedMotion) {
    return {
      allowDrag: false,
      allowHoverTilt: false,
      allowIdleSway: false,
      baseStrapLength: viewportWidth < 640 ? 96 : 86,
      swingScale: 0,
    };
  }
  if (viewportWidth < 640) {
    return {
      allowDrag: true,
      allowHoverTilt: false,
      allowIdleSway: true,
      baseStrapLength: 72,
      swingScale: 0.78,
    };
  }
  if (viewportWidth < 1024) {
    return {
      allowDrag: true,
      allowHoverTilt: true,
      allowIdleSway: true,
      baseStrapLength: 82,
      swingScale: 0.9,
    };
  }
  return {
    allowDrag: true,
    allowHoverTilt: true,
    allowIdleSway: true,
    baseStrapLength: 86,
    swingScale: 1,
  };
}

export function createInitialLanyardState(settled = false): LanyardPhysicsState {
  if (settled) {
    return {
      strapAngle: 0,
      strapAngularVel: 0,
      dropOffset: 0,
      dropVel: 0,
      cardRelativeAngle: 0,
      cardRelativeVel: 0,
      pitchX: 0,
      pitchVel: 0,
      yawY: 0,
      yawVel: 0,
    };
  }
  // Elevated entrance pose so the badge drops visibly from above onto the lanyard & swings until settled
  return {
    strapAngle: -0.21,
    strapAngularVel: 0.58,
    dropOffset: -118,
    dropVel: 145,
    cardRelativeAngle: 0.13,
    cardRelativeVel: -0.34,
    pitchX: 15,
    pitchVel: -22,
    yawY: -8.5,
    yawVel: 16,
  };
}

/**
 * Maps displacement (deltaX, deltaY) from the resting clasp position to exact
 * top-anchored strap rotation and effective strap length so the lanyard, hook,
 * connector, and ID card always remain physically joined with zero gap.
 */
export function computeLanyardKinematics(params: {
  strapAngleRad: number;
  dropOffsetPx: number;
  cardRelativeAngleRad: number;
  baseStrapLength: number;
}): LanyardKinematicsResult {
  const { strapAngleRad, dropOffsetPx, cardRelativeAngleRad, baseStrapLength } = params;
  const safeBaseLen = Math.max(48, baseStrapLength);
  // Subtle physical tautness along the strap axis (supports elevated drop-in & elastic stretch)
  const effectiveStrapLength = clamp(safeBaseLen + dropOffsetPx, 10, safeBaseLen + 74);
  const stretchRatio = clamp(dropOffsetPx / 70, 0, 1);
  const strapStretchScaleY = Number((1 + stretchRatio * 0.11).toFixed(4));
  const strapStretchScaleX = Number((1 - stretchRatio * 0.045).toFixed(4));

  // Positive strapAngleRad swings card right (+x), which corresponds to negative CSS rotateZ
  const strapDeg = (strapAngleRad * 180) / Math.PI;
  const cardRelDeg = (cardRelativeAngleRad * 180) / Math.PI;

  return {
    strapRotateZDeg: Number((-strapDeg).toFixed(3)),
    effectiveStrapLength: Number(effectiveStrapLength.toFixed(2)),
    strapStretchScaleY,
    strapStretchScaleX,
    hookOffsetDeg: Number((-cardRelDeg * 0.42).toFixed(3)),
    cardLocalRotateZDeg: Number((-cardRelDeg).toFixed(3)),
  };
}

/**
 * Advances the coupled physical lanyard + badge pendulum simulation by dtSeconds.
 * Uses symplectic Euler sub-stepping for unconditional stability across 60Hz/120Hz displays.
 */
export function stepLanyardSimulation(
  current: LanyardPhysicsState,
  input: LanyardSimulationInput,
  dtSeconds: number
): LanyardPhysicsState {
  const safeDt = clamp(dtSeconds, 0, 0.032);
  if (safeDt <= 0) {
    return { ...current };
  }

  const substeps = 2;
  const h = safeDt / substeps;
  const len = Math.max(48, input.baseStrapLength);

  let {
    strapAngle,
    strapAngularVel,
    dropOffset,
    dropVel,
    cardRelativeAngle,
    cardRelativeVel,
    pitchX,
    pitchVel,
    yawY,
    yawVel,
  } = current;

  for (let step = 0; step < substeps; step++) {
    const t = input.timeSec + step * h;

    if (input.isDragging) {
      // Inverse kinematics from pointer displacement around the top anchor
      const clampedDragX = clamp(input.dragX, -220, 220);
      const clampedDragY = clamp(input.dragY, -42, 84);
      const vx = clampedDragX;
      const vy = len + clampedDragY;
      const targetAngle = clamp(Math.atan2(vx, Math.max(40, vy)), -0.78, 0.78);
      const radialLen = Math.hypot(vx, vy);
      // Soft elastic compliance when pulling downwards/sideways
      const targetDrop = clamp((radialLen - len) * 0.42 + clampedDragY * 0.16, -24, 54);

      const angleAccel = (targetAngle - strapAngle) * 195 - strapAngularVel * 22;
      strapAngularVel += angleAccel * h;
      strapAngle += strapAngularVel * h;

      const dropAccel = (targetDrop - dropOffset) * 210 - dropVel * 24;
      dropVel += dropAccel * h;
      dropOffset += dropVel * h;

      // Card trails slightly opposite to sideways velocity & tilts gently in 3D
      const targetRelCard = clamp(-strapAngularVel * 0.085 + (clampedDragX / 220) * 0.08, -0.3, 0.3);
      const relAccel = (targetRelCard - cardRelativeAngle) * 145 - cardRelativeVel * 17;
      cardRelativeVel += relAccel * h;
      cardRelativeAngle += cardRelativeVel * h;

      const targetPitch = clamp((-clampedDragY / 84) * 9.5 + dropVel * 0.018, -12, 12);
      const targetYaw = clamp((clampedDragX / 220) * 13 + strapAngularVel * 2.2, -15, 15);
      pitchVel += ((targetPitch - pitchX) * 150 - pitchVel * 18) * h;
      pitchX += pitchVel * h;
      yawVel += ((targetYaw - yawY) * 150 - yawVel * 18) * h;
      yawY += yawVel * h;
    } else {
      // Gentle continuous ambient air sway target (very subtle, zero harsh bouncing)
      const idleScale = input.swingScale;
      const idleTargetAngle =
        (0.017 * Math.sin(t * 1.05) + 0.006 * Math.sin(t * 1.85)) * idleScale;
      const hoverNudgeAngle = input.isHovered
        ? clamp(input.hoverNormX * 0.042 * idleScale, -0.055, 0.055)
        : 0;
      const eqAngle = idleTargetAngle + hoverNudgeAngle;

      // Pendulum gravity restoring force (g / L) + light damping for smooth settling
      const gravityRestoring = -18.5 * Math.sin(strapAngle - eqAngle) * (120 / len);
      const strapDamping = -(input.isHovered ? 3.1 : 2.35) * strapAngularVel;
      const strapAccel = gravityRestoring + strapDamping;
      strapAngularVel += strapAccel * h;
      strapAngle = clamp(strapAngle + strapAngularVel * h, -0.85, 0.85);

      // Vertical spring-damper (subtle gravity settle + tiny breathing float)
      const idleDrop = 1.6 * Math.sin(t * 1.32 + 0.4) * idleScale;
      const dropAccel = (idleDrop - dropOffset) * 76 - dropVel * 10.5;
      dropVel += dropAccel * h;
      dropOffset = clamp(dropOffset + dropVel * h, -140, 72);

      // Coupled secondary double-pendulum hinge on the card at the metallic connector
      const cardAccel =
        -42 * cardRelativeAngle - 5.2 * cardRelativeVel - 0.36 * strapAccel;
      cardRelativeVel += cardAccel * h;
      cardRelativeAngle = clamp(cardRelativeAngle + cardRelativeVel * h, -0.38, 0.38);

      // Subtle 3D pitch & yaw coupled to hover & swing momentum
      const idlePitch = 1.15 * Math.sin(t * 0.9 + 0.7) * idleScale;
      const hoverPitch = input.isHovered ? -input.hoverNormY * 8.5 * idleScale : 0;
      const targetPitch = idlePitch + hoverPitch + clamp(dropVel * 0.025, -4, 4);

      const hoverYaw = input.isHovered ? input.hoverNormX * 9.5 * idleScale : 0;
      const swingTwistYaw = clamp(strapAngularVel * 3.8 + cardRelativeVel * 2.4, -7, 7);
      const targetYaw = hoverYaw + swingTwistYaw;

      const pitchStiff = input.isHovered ? 120 : 58;
      const pitchDamp = input.isHovered ? 15.5 : 8.8;
      pitchVel += ((targetPitch - pitchX) * pitchStiff - pitchVel * pitchDamp) * h;
      pitchX = clamp(pitchX + pitchVel * h, -16, 16);

      yawVel += ((targetYaw - yawY) * pitchStiff - yawVel * pitchDamp) * h;
      yawY = clamp(yawY + yawVel * h, -18, 18);
    }
  }

  return {
    strapAngle,
    strapAngularVel,
    dropOffset,
    dropVel,
    cardRelativeAngle,
    cardRelativeVel,
    pitchX,
    pitchVel,
    yawY,
    yawVel,
  };
}

