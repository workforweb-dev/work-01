import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export const CLIPZO_EASE_BEZIER = [0.23, 1, 0.32, 1] as const;

export const HERO_TEXT_TIMING = {
  headlineDurationSec: 0.8,
  headlineStaggerSec: 0.09,
  headlineStartYPercent: 110,
  subheadingDelaySec: 0.25,
  subheadingDurationSec: 0.6,
  subheadingOffsetPx: 12,
  buttonOffsetAfterSubheadingSec: 0.1,
  buttonDurationSec: 0.5,
  buttonOffsetPx: 8,
  reducedMotionFadeSec: 0.2,
} as const;

export const SCROLL_HEADING_TIMING = {
  durationSec: 0.7,
  staggerSec: 0.08,
  startYPercent: 110,
  triggerStart: 'top 85%',
  reducedMotionFadeSec: 0.2,
} as const;

export const LINK_HOVER_TIMING = {
  underlineDurationMs: 200,
} as const;

/**
 * Exact solver for CSS cubic-bezier(x1, y1, x2, y2) easing curves.
 */
export function createCubicBezierEase(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): (progress: number) => number {
  const sampleCurveX = (u: number) =>
    ((1 - 3 * x2 + 3 * x1) * u + (3 * x2 - 6 * x1)) * u * u + 3 * x1 * u;
  const sampleCurveY = (u: number) =>
    ((1 - 3 * y2 + 3 * y1) * u + (3 * y2 - 6 * y1)) * u * u + 3 * y1 * u;
  const sampleCurveDerivativeX = (u: number) =>
    (3 * (1 - 3 * x2 + 3 * x1) * u + 2 * (3 * x2 - 6 * x1)) * u + 3 * x1;

  return (progress: number) => {
    if (progress <= 0) return 0;
    if (progress >= 1) return 1;

    let u = progress;
    for (let i = 0; i < 6; i++) {
      const xErr = sampleCurveX(u) - progress;
      if (Math.abs(xErr) < 1e-6) {
        return sampleCurveY(u);
      }
      const dx = sampleCurveDerivativeX(u);
      if (Math.abs(dx) < 1e-6) break;
      u -= xErr / dx;
    }

    let lo = 0;
    let hi = 1;
    u = progress;
    for (let i = 0; i < 16; i++) {
      const xVal = sampleCurveX(u);
      if (Math.abs(xVal - progress) < 1e-6) break;
      if (progress > xVal) {
        lo = u;
      } else {
        hi = u;
      }
      u = 0.5 * (lo + hi);
    }

    return sampleCurveY(u);
  };
}

export const CLIPZO_QUINT_EASE = createCubicBezierEase(
  CLIPZO_EASE_BEZIER[0],
  CLIPZO_EASE_BEZIER[1],
  CLIPZO_EASE_BEZIER[2],
  CLIPZO_EASE_BEZIER[3]
);

export function computeHeroButtonStartSec(timing = HERO_TEXT_TIMING): number {
  return Number(
    (
      timing.subheadingDelaySec +
      timing.subheadingDurationSec +
      timing.buttonOffsetAfterSubheadingSec
    ).toFixed(3)
  );
}

export function computeHeroTotalDurationSec(
  lineCount: number,
  timing = HERO_TEXT_TIMING
): number {
  const safeLines = Math.max(1, lineCount);
  const headlineEnd =
    timing.headlineDurationSec + (safeLines - 1) * timing.headlineStaggerSec;
  const buttonEnd = computeHeroButtonStartSec(timing) + timing.buttonDurationSec;
  return Number(Math.max(headlineEnd, buttonEnd).toFixed(3));
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

let pluginsRegistered = false;
let refreshRafId: number | null = null;

export function registerGsapTextPlugins(): void {
  if (pluginsRegistered || typeof window === 'undefined') return;
  gsap.registerPlugin(SplitText, ScrollTrigger);
  // Prevent GSAP from clamping elapsed frame time down to 33ms on heavy scroll frames
  gsap.ticker.lagSmoothing(0);
  pluginsRegistered = true;
}

export function scheduleScrollTriggerRefresh(): void {
  if (typeof window === 'undefined') return;
  if (refreshRafId !== null) return;
  refreshRafId = window.requestAnimationFrame(() => {
    refreshRafId = null;
    ScrollTrigger.refresh();
  });
}

export async function waitForFontsReady(timeoutMs = 120): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts?.ready) {
    return;
  }
  if (document.fonts.status === 'loaded') {
    return;
  }
  await Promise.race([
    document.fonts.ready.then(() => undefined).catch(() => undefined),
    new Promise<void>((resolve) => window.setTimeout(resolve, timeoutMs)),
  ]);
}
