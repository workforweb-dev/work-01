import { shouldSkipPreloader } from './motionSystem';

export const INTRO_SESSION_KEY = 'clipzo-intro-seen';

export interface SpringSpec {
  readonly period: number;
  readonly damping: number;
  readonly duration: number;
}

/**
 * Damped-spring presets modeled after the reference intro choreography.
 */
export const INTRO_SPRINGS = {
  caret: { period: 0.22, damping: 0.8, duration: 0.3 },
  open: { period: 0.62, damping: 0.84, duration: 0.95 },
  mark: { period: 0.5, damping: 0.55, duration: 0.9 },
  letter: { period: 0.5, damping: 1, duration: 0.75 },
  spark: { period: 0.42, damping: 0.5, duration: 0.75 },
  word: { period: 0.4, damping: 1, duration: 0.6 },
  slit: { period: 0.62, damping: 0.95, duration: 1.0 },
  sweep: { period: 0.72, damping: 0.9, duration: 1.1 },
} as const satisfies Record<string, SpringSpec>;

export interface IntroLayoutMetrics {
  /** Base visual scale unit in px used by CSS `calc(var(--intro-u) * ...)`. */
  unitPx: number;
  /** Half-distance from horizontal center to each brace center (px). */
  braceOffsetPx: number;
  /** Distance below vertical anchor for the tagline row (px). */
  taglineOffsetPx: number;
}

export interface SlitClipParams {
  viewportW: number;
  viewportH: number;
  centerY: number;
  halfHeight: number;
  braceOpenRight: number;
  braceCloseLeft: number;
}

export function clamp(value: number, min: number, max: number): number {
  if (min > max) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Evaluates a damped harmonic oscillator step response from 0 → 1 at normalized
 * progress `t` in [0, 1], guaranteeing exact 0 and 1 endpoints without snapping.
 */
export function sampleDampedSpring(
  t: number,
  period: number,
  damping: number,
  duration: number
): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;

  const safePeriod = Math.max(0.05, period);
  const safeDamping = clamp(damping, 0.15, 2.5);
  const safeDuration = Math.max(0.05, duration);
  const omega = (2 * Math.PI) / safePeriod;

  const evalRaw = (timeSec: number): number => {
    if (safeDamping < 0.999) {
      const root = Math.sqrt(1 - safeDamping * safeDamping);
      const wd = omega * root;
      const decay = Math.exp(-safeDamping * omega * timeSec);
      return (
        1 -
        decay *
          (Math.cos(wd * timeSec) + ((safeDamping * omega) / wd) * Math.sin(wd * timeSec))
      );
    }
    if (safeDamping > 1.001) {
      const root = Math.sqrt(safeDamping * safeDamping - 1);
      const r1 = -omega * (safeDamping - root);
      const r2 = -omega * (safeDamping + root);
      const c1 = r2 / (r2 - r1);
      const c2 = -r1 / (r2 - r1);
      return 1 - (c1 * Math.exp(r1 * timeSec) + c2 * Math.exp(r2 * timeSec));
    }
    const decay = Math.exp(-omega * timeSec);
    return 1 - decay * (1 + omega * timeSec);
  };

  const endValue = evalRaw(safeDuration);
  const raw = evalRaw(t * safeDuration);
  return raw + t * (1 - endValue);
}

/**
 * Creates a GSAP-compatible easing function from a spring specification.
 */
export function createSpringEase(spec: SpringSpec): (progress: number) => number {
  return (progress: number) =>
    sampleDampedSpring(progress, spec.period, spec.damping, spec.duration);
}

/**
 * Computes responsive scale unit, brace offset, and tagline vertical offset
 * so the lockup and `{ }` braces remain balanced inside any viewport width.
 */
export function computeIntroLayout(params: {
  viewportWidth: number;
  logoWidthPx: number;
  logoHeightPx?: number;
}): IntroLayoutMetrics {
  const safeW = Math.max(280, params.viewportWidth);
  const safeLogoW = Math.max(80, params.logoWidthPx);
  const safeLogoH = Math.max(32, params.logoHeightPx ?? 52);

  // Reserve generous horizontal breathing room for the `{ }` braces and spark.
  const maxContentW = safeW < 640 ? safeW * 0.72 : Math.min(safeW * 0.64, 780);
  const unitPx = clamp(maxContentW / 160, 1.35, 4.4);
  const braceGapPx = clamp(unitPx * 13, 34, 62);
  const maxHalfOffset = safeW * 0.44;
  const braceOffsetPx = Math.min(safeLogoW / 2 + braceGapPx, maxHalfOffset);
  const taglineOffsetPx = Math.max(safeLogoH / 2 + 26, unitPx * 15, 52);

  return {
    unitPx: Number(unitPx.toFixed(3)),
    braceOffsetPx: Number(braceOffsetPx.toFixed(2)),
    taglineOffsetPx: Number(taglineOffsetPx.toFixed(2)),
  };
}

/**
 * Returns an `evenodd` CSS `polygon(...)` cutting an expanding rectangular slit
 * between the opening braces, or `null` once the viewport is completely revealed.
 */
export function computeSlitClipPath(params: SlitClipParams): string | null {
  const w = Math.max(1, params.viewportW);
  const h = Math.max(1, params.viewportH);
  const left = clamp(params.braceOpenRight, 0, w);
  const right = clamp(params.braceCloseLeft, left, w);
  const half = Math.max(0, params.halfHeight);
  const top = clamp(params.centerY - half, 0, h);
  const bottom = clamp(params.centerY + half, top, h);

  if (left <= 0.5 && right >= w - 0.5 && top <= 0.5 && bottom >= h - 0.5) {
    return null;
  }

  const fmt = (n: number) => `${n.toFixed(1)}px`;
  return [
    `polygon(evenodd`,
    `0px 0px`,
    `${fmt(w)} 0px`,
    `${fmt(w)} ${fmt(h)}`,
    `0px ${fmt(h)}`,
    `0px 0px`,
    `${fmt(left)} ${fmt(top)}`,
    `${fmt(left)} ${fmt(bottom)}`,
    `${fmt(right)} ${fmt(bottom)}`,
    `${fmt(right)} ${fmt(top)}`,
    `${fmt(left)} ${fmt(top)})`,
  ].join(', ');
}

export type IntroMode = 'skip' | 'reduced' | 'play';

/**
 * Determines whether to skip immediately, play a gentle reduced-motion fade,
 * or run the full cinematic intro choreography.
 */
export function resolveIntroMode(params: {
  search: string;
  reducedMotion: boolean;
  seenInSession: boolean;
}): IntroMode {
  if (params.seenInSession) return 'skip';
  if (shouldSkipPreloader(params.search, false)) return 'skip';
  if (params.reducedMotion) return 'reduced';
  return 'play';
}

export function readIntroSeen(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markIntroSeen(): void {
  try {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}
