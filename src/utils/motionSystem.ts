export const MOTION_DURATIONS = {
  micro: 0.15,
  ui: 0.3,
  page: 0.6,
  transition: 0.7,
  counterMs: 1500,
} as const;

export const MOTION_EASING = {
  easeOut: [0.22, 1, 0.36, 1] as [number, number, number, number],
  easeIn: [0.4, 0, 1, 1] as [number, number, number, number],
};

export const MOTION_SPRING = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 24,
};

export const MAGNETIC_RADIUS_PX = 80;
export const MAX_TILT_DEG = 10;

export interface Offset2D {
  x: number;
  y: number;
}

export interface TiltResult {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
}

/**
 * Computes magnetic attraction offset for a pointer within MAGNETIC_RADIUS_PX (80px)
 * of the element center. Returns { x: 0, y: 0 } outside the radius.
 */
export function computeMagneticOffset(params: {
  pointerX: number;
  pointerY: number;
  centerX: number;
  centerY: number;
  radiusPx?: number;
  strength?: number;
}): Offset2D {
  const {
    pointerX,
    pointerY,
    centerX,
    centerY,
    radiusPx = MAGNETIC_RADIUS_PX,
    strength = 0.28,
  } = params;

  const dx = pointerX - centerX;
  const dy = pointerY - centerY;
  const distance = Math.hypot(dx, dy);

  if (distance > radiusPx || radiusPx <= 0) {
    return { x: 0, y: 0 };
  }

  const falloff = 1 - distance / radiusPx;
  return {
    x: Number((dx * strength * (0.45 + 0.55 * falloff)).toFixed(2)),
    y: Number((dy * strength * (0.45 + 0.55 * falloff)).toFixed(2)),
  };
}

/**
 * Computes clamped 3D tilt rotation (max +/- 10deg) and normalized glare coordinates (0-100%)
 * from local pointer position inside a card bounding box.
 */
export function computeTiltAngles(params: {
  localX: number;
  localY: number;
  width: number;
  height: number;
  maxDeg?: number;
}): TiltResult {
  const { localX, localY, width, height, maxDeg = MAX_TILT_DEG } = params;
  if (width <= 0 || height <= 0) {
    return { rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 };
  }

  const normX = Math.min(1, Math.max(0, localX / width));
  const normY = Math.min(1, Math.max(0, localY / height));

  const rotateY = Number(((normX - 0.5) * 2 * maxDeg).toFixed(2));
  const rotateX = Number((((0.5 - normY) * 2) * maxDeg).toFixed(2));

  return {
    rotateX,
    rotateY,
    glareX: Number((normX * 100).toFixed(1)),
    glareY: Number((normY * 100).toFixed(1)),
  };
}

/**
 * Smooth cubic ease-out curve for 1.5s stat counter progress.
 */
export function easeOutCubic(progress: number): number {
  const clamped = Math.min(1, Math.max(0, progress));
  return 1 - Math.pow(1 - clamped, 3);
}

/**
 * Computes interpolated counter value from 0 to target given elapsed ratio.
 */
export function interpolateCounterValue(target: number, progress: number): number {
  return Math.round(target * easeOutCubic(progress));
}

/**
 * Resolves whether preloader intro should be bypassed (e.g. ?autostart=1 or reduced motion).
 */
export function shouldSkipPreloader(search: string, reducedMotion: boolean): boolean {
  if (reducedMotion) return true;
  if (!search) return false;
  const params = new URLSearchParams(search);
  return params.get('autostart') === '1';
}

/**
 * Resolves navbar scroll visibility: stays shown near top (< 72px) or scrolling up,
 * hides cleanly when scrolling down past threshold.
 */
export function resolveNavbarVisibility(params: {
  currentY: number;
  previousY: number;
  currentlyVisible: boolean;
}): boolean {
  const { currentY, previousY, currentlyVisible } = params;
  if (currentY <= 72) return true;
  const delta = currentY - previousY;
  if (delta > 6) return false;
  if (delta < -6) return true;
  return currentlyVisible;
}
