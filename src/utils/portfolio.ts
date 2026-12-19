export type SectionId = 'top' | 'portfolio' | 'vision' | 'contact';

export interface NavItem {
  id: SectionId;
  label: string;
  href: `#${SectionId}`;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'top', label: 'Home', href: '#top' },
  { id: 'portfolio', label: 'Portfolio', href: '#portfolio' },
  { id: 'vision', label: 'About', href: '#vision' },
  { id: 'contact', label: 'Contact Us', href: '#contact' },
];

export interface SectionVisibilityEntry {
  id: SectionId;
  ratio: number;
  top: number;
}

/**
 * Resolves which section should be marked active in the liquid glass navbar and mobile dock.
 * Picks the section with the highest intersection ratio, breaking ties by closest proximity to top.
 */
export function resolveActiveSection(
  entries: SectionVisibilityEntry[],
  fallback: SectionId = 'top'
): SectionId {
  const visible = entries.filter((entry) => entry.ratio > 0);
  if (visible.length === 0) {
    return fallback;
  }

  const sorted = [...visible].sort((a, b) => {
    const ratioDelta = b.ratio - a.ratio;
    if (Math.abs(ratioDelta) > 0.05) {
      return ratioDelta;
    }
    return Math.abs(a.top) - Math.abs(b.top);
  });

  return sorted[0].id;
}

/**
 * Single-audio coordination across all 42 reel cards.
 * Clicking unmute on a new reel unmutes it and automatically mutes any previously unmuted reel.
 * Clicking mute on the currently active reel mutes all reels (returns null).
 */
export function toggleReelAudioId(
  currentUnmutedId: string | null,
  targetReelId: string
): string | null {
  if (!targetReelId) {
    return currentUnmutedId;
  }
  return currentUnmutedId === targetReelId ? null : targetReelId;
}

export interface ReelPlaybackInput {
  hasVideoSrc: boolean;
  hasEmbedSrc: boolean;
  blurThumbnail: boolean;
  videoError: boolean;
  embedError: boolean;
  mediaStarted: boolean;
  isPlaying: boolean;
  isActiveVideo: boolean;
  categoryInView: boolean;
  cardInView: boolean;
  isTabHidden: boolean;
}

export interface ReelPlaybackState {
  requiresClickForPlay: boolean;
  isWaitingForMediaStart: boolean;
  shouldMountVideo: boolean;
  shouldMountEmbed: boolean;
  shouldPlayVideo: boolean;
}

/**
 * Resolves mounting and playback state for a portfolio reel card.
 * Ensures user-started click-to-play videos (e.g. Corporate Event) properly pause
 * when toggled off instead of staying forced into playback.
 */
export function resolveReelPlaybackState(input: ReelPlaybackInput): ReelPlaybackState {
  const requiresClickForPlay = Boolean(
    (input.hasEmbedSrc || input.hasVideoSrc) && input.blurThumbnail
  );
  const inView = input.categoryInView || input.cardInView;
  const canRevealMedia = !requiresClickForPlay || input.mediaStarted;

  const shouldMountVideo = Boolean(
    input.hasVideoSrc && !input.videoError && inView && canRevealMedia
  );
  const shouldMountEmbed = Boolean(
    !shouldMountVideo && input.hasEmbedSrc && !input.embedError && inView && canRevealMedia
  );
  const allowedToPlay = requiresClickForPlay
    ? input.mediaStarted && input.isPlaying
    : input.isPlaying && input.isActiveVideo;
  const shouldPlayVideo = Boolean(
    shouldMountVideo &&
      allowedToPlay &&
      !input.isTabHidden &&
      input.cardInView &&
      input.categoryInView
  );

  return {
    requiresClickForPlay,
    isWaitingForMediaStart: requiresClickForPlay && !input.mediaStarted,
    shouldMountVideo,
    shouldMountEmbed,
    shouldPlayVideo,
  };
}

/**
 * Computes the next horizontal scrollLeft offset for a category carousel given card step width.
 */
export function computeCarouselScrollTarget(params: {
  currentScrollLeft: number;
  maxScrollLeft: number;
  direction: 'prev' | 'next';
  stepPx?: number;
}): number {
  const { currentScrollLeft, maxScrollLeft, direction, stepPx = 320 } = params;
  const clampedMax = Math.max(0, maxScrollLeft);
  if (direction === 'prev') {
    return Math.max(0, currentScrollLeft - stepPx);
  }
  return Math.min(clampedMax, currentScrollLeft + stepPx);
}

/**
 * Computes the percentage X translation and width index for the active sliding indicator pill.
 */
export function getNavIndicatorIndex(activeSection: SectionId): number {
  const idx = NAV_ITEMS.findIndex((item) => item.id === activeSection);
  return idx >= 0 ? idx : 0;
}

export function computeSmoothScrollStep(params: {
  startY: number;
  targetY: number;
  elapsedMs: number;
  durationMs: number;
}): { nextY: number; done: boolean } {
  const { startY, targetY, elapsedMs, durationMs } = params;
  const clampedTarget = Math.max(0, Math.round(targetY));
  if (durationMs <= 0 || elapsedMs >= durationMs) {
    return { nextY: clampedTarget, done: true };
  }
  const t = Math.max(0, Math.min(1, elapsedMs / durationMs));
  const eased = 1 - Math.pow(1 - t, 3);
  const nextY = Math.round(startY + (clampedTarget - startY) * eased);
  return { nextY, done: t >= 1 };
}

let activeScrollCancel: (() => void) | null = null;

export function smoothScrollToElement(el: HTMLElement, durationMs = 520): void {
  if (typeof window === 'undefined') return;

  activeScrollCancel?.();
  activeScrollCancel = null;

  const targetId = el.id;
  if (targetId) {
    window.dispatchEvent(new CustomEvent('section-reveal', { detail: { id: targetId } }));
  }

  const targetY = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY));
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || durationMs <= 0) {
    window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
    return;
  }

  const startY = window.scrollY;
  const startTime = performance.now();
  let timerId: number | null = null;
  let rafId: number | null = null;
  let cancelled = false;

  const cleanup = () => {
    cancelled = true;
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.removeEventListener('wheel', cleanup);
    window.removeEventListener('touchstart', cleanup);
    if (activeScrollCancel === cleanup) {
      activeScrollCancel = null;
    }
  };

  activeScrollCancel = cleanup;
  window.addEventListener('wheel', cleanup, { passive: true, once: true });
  window.addEventListener('touchstart', cleanup, { passive: true, once: true });

  const step = () => {
    if (cancelled) return;
    const { nextY, done } = computeSmoothScrollStep({
      startY,
      targetY,
      elapsedMs: performance.now() - startTime,
      durationMs,
    });
    window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
    if (done) {
      if (targetId) {
        window.dispatchEvent(new CustomEvent('section-reveal', { detail: { id: targetId } }));
      }
      cleanup();
    }
  };

  const onRaf = () => {
    if (cancelled) return;
    step();
    if (!cancelled) {
      rafId = window.requestAnimationFrame(onRaf);
    }
  };

  timerId = window.setInterval(step, 16);
  rafId = window.requestAnimationFrame(onRaf);
  step();
}

