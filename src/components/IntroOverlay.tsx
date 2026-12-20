import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ClipzoCircleMark, PandaAvatarMark } from './BrandMarks';
import {
  INTRO_SPRINGS,
  computeIntroLayout,
  computeSlitClipPath,
  createSpringEase,
  markIntroSeen,
  readIntroSeen,
  resolveIntroMode,
} from '../utils/introMotion';

const WORDMARK_LEFT = 'KRISMATICS';
const WORDMARK_RIGHT = 'CLIPZO';
const WORDMARK_SUB = 'STUDIO';
const TAGLINE_WORDS = [
  { text: 'Directing', italic: false },
  { text: 'bold', italic: false },
  { text: 'visual', italic: true },
  { text: 'craft', italic: true },
];

const GRAIN_SVG =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.9'/%3E%3C/svg%3E\")";

const BRACE_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #FFFFFF 8%, #D4D4D8 56%, #52525B 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  color: 'transparent',
};

const CARET_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #FFFFFF 0%, #D4D4D8 55%, #71717A 100%)',
};

const GRAIN_STYLE: React.CSSProperties = {
  backgroundImage: GRAIN_SVG,
  backgroundSize: '180px 180px',
};

const SILVER_AMBIENT_STYLE: React.CSSProperties = {
  background:
    'radial-gradient(ellipse 46% 36% at 50% 46%, rgba(255,255,255,0.085) 0%, rgba(161,161,170,0.03) 48%, rgba(0,0,0,0) 76%)',
};

const VIGNETTE_STYLE: React.CSSProperties = {
  background:
    'radial-gradient(ellipse 72% 72% at 50% 46%, transparent 50%, rgba(0,0,0,0.74) 100%)',
};

const LIGHT_BEAM_STYLE: React.CSSProperties = {
  background:
    'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.018) 28%, rgba(244,244,245,0.08) 50%, rgba(255,255,255,0.018) 72%, transparent 100%)',
};

export function IntroOverlay() {
  const [shouldRender, setShouldRender] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const mode = resolveIntroMode({
      search: window.location.search,
      reducedMotion: reduced,
      seenInSession: readIntroSeen(),
    });
    return mode !== 'skip';
  });

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const lightRef = useRef<HTMLDivElement | null>(null);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const logoRef = useRef<HTMLDivElement | null>(null);
  const caretRef = useRef<HTMLDivElement | null>(null);
  const braceOpenRef = useRef<HTMLSpanElement | null>(null);
  const braceCloseRef = useRef<HTMLSpanElement | null>(null);
  const sparkRef = useRef<SVGSVGElement | null>(null);
  const marksRef = useRef<HTMLDivElement | null>(null);
  const taglineRef = useRef<HTMLParagraphElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const skipBtnRef = useRef<HTMLButtonElement | null>(null);

  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const revealTlRef = useRef<gsap.core.Timeline | null>(null);
  const skipTimerRef = useRef<number | null>(null);
  const isRevealingRef = useRef(false);
  const isFinishedRef = useRef(false);
  const initialWidthRef = useRef(0);

  const finishIntro = useCallback(() => {
    if (isFinishedRef.current) return;
    isFinishedRef.current = true;
    if (skipTimerRef.current !== null) {
      window.clearTimeout(skipTimerRef.current);
      skipTimerRef.current = null;
    }
    markIntroSeen();
    document.documentElement.dataset.intro = 'done';
    document.documentElement.style.overflow = '';
    timelineRef.current?.kill();
    revealTlRef.current?.kill();
    setShouldRender(false);
  }, []);

  const triggerSlitReveal = useCallback(
    (fast = false) => {
      if (isRevealingRef.current || isFinishedRef.current) return;
      isRevealingRef.current = true;
      timelineRef.current?.kill();

      const overlay = overlayRef.current;
      const panel = panelRef.current;
      const braceOpen = braceOpenRef.current;
      const braceClose = braceCloseRef.current;
      const logo = logoRef.current;
      const spark = sparkRef.current;
      const skipBtn = skipBtnRef.current;
      const progress = progressRef.current;
      const anchor = anchorRef.current;
      const caret = caretRef.current;
      const tagline = taglineRef.current;

      if (!overlay || !panel || !braceOpen || !braceClose || !anchor) {
        finishIntro();
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const anchorRect = anchor.getBoundingClientRect();
      const centerY = anchorRect.top;
      const maxHalfH = Math.max(centerY, vh - centerY) + 56;
      const speedScale = fast ? 0.36 : 1;

      const slitState = { half: 0, edgeExpand: 0 };
      const updateSlit = () => {
        const openRect = braceOpen.getBoundingClientRect();
        const closeRect = braceClose.getBoundingClientRect();
        // Track the inner edges of the parting braces, then gently widen to full edges.
        const trackedLeft = Math.max(0, Math.min(vw, openRect.left + openRect.width * 0.72));
        const trackedRight = Math.max(
          trackedLeft,
          Math.min(vw, closeRect.left + closeRect.width * 0.28)
        );
        const left = trackedLeft * (1 - slitState.edgeExpand);
        const right = trackedRight + (vw - trackedRight) * slitState.edgeExpand;
        const clip = computeSlitClipPath({
          viewportW: vw,
          viewportH: vh,
          centerY,
          halfHeight: slitState.half,
          braceOpenRight: left,
          braceCloseLeft: right,
        });
        if (clip) {
          panel.style.clipPath = clip;
          (panel.style as CSSStyleDeclaration & { webkitClipPath?: string }).webkitClipPath = clip;
        } else {
          panel.style.clipPath = 'polygon(0 0, 0 0, 0 0)';
        }
      };

      const slitEase = createSpringEase(INTRO_SPRINGS.slit);
      const sweepEase = createSpringEase(INTRO_SPRINGS.sweep);
      const revealTl = gsap.timeline({
        onComplete: () => {
          finishIntro();
        },
      });
      revealTlRef.current = revealTl;

      // Unlock pointer events on the underlying page partway through the reveal
      revealTl.call(
        () => {
          overlay.style.pointerEvents = 'none';
        },
        [],
        0.22 * speedScale
      );

      if (skipBtn) {
        revealTl.to(skipBtn, { autoAlpha: 0, duration: 0.16 * speedScale, ease: 'power2.out' }, 0);
      }
      if (progress) {
        revealTl.to(
          progress,
          { autoAlpha: 0, duration: 0.16 * speedScale, ease: 'power2.out' },
          0
        );
      }
      if (caret) {
        revealTl.to(caret, { autoAlpha: 0, duration: 0.12 * speedScale }, 0);
      }
      if (spark) {
        revealTl.to(
          spark,
          { scale: 0, rotate: -60, autoAlpha: 0, duration: 0.22 * speedScale, ease: 'power2.in' },
          0
        );
      }
      if (tagline) {
        revealTl.to(
          tagline,
          { y: -14, autoAlpha: 0, duration: 0.24 * speedScale, ease: 'power2.in' },
          0
        );
      }

      // Braces sweep wide past the viewport edges
      revealTl.to(
        braceOpen,
        {
          x: -vw * 0.66,
          scale: 3.8,
          autoAlpha: 0.15,
          duration: INTRO_SPRINGS.sweep.duration * speedScale,
          ease: sweepEase,
          onUpdate: updateSlit,
        },
        0.02 * speedScale
      );
      revealTl.to(
        braceClose,
        {
          x: vw * 0.66,
          scale: 3.8,
          autoAlpha: 0.15,
          duration: INTRO_SPRINGS.sweep.duration * speedScale,
          ease: sweepEase,
        },
        0.02 * speedScale
      );

      // Curtain parts open vertically from the center slit between the braces
      revealTl.to(
        slitState,
        {
          half: maxHalfH,
          duration: INTRO_SPRINGS.slit.duration * speedScale,
          ease: slitEase,
          onUpdate: updateSlit,
        },
        0.04 * speedScale
      );
      revealTl.to(
        slitState,
        {
          edgeExpand: 1,
          duration: 0.56 * speedScale,
          ease: 'power2.inOut',
          onUpdate: updateSlit,
        },
        0.34 * speedScale
      );

      // Center logo gracefully lifts and dissolves into the unveiled homepage
      if (logo) {
        revealTl.to(
          logo,
          {
            yPercent: -52,
            scale: 0.96,
            autoAlpha: 0,
            duration: 0.54 * speedScale,
            ease: 'power2.in',
          },
          0.02 * speedScale
        );
      }

      revealTl.to(
        panel,
        {
          autoAlpha: 0,
          duration: 0.28 * speedScale,
          ease: 'power1.out',
        },
        0.64 * speedScale
      );
    },
    [finishIntro]
  );

  // Instant dismiss handler for "SKIP INTRO", overlay click, or Escape
  const handleSkip = useCallback(
    (e?: React.MouseEvent | React.KeyboardEvent) => {
      e?.stopPropagation();
      if (isFinishedRef.current) return;
      markIntroSeen();
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        finishIntro();
        return;
      }
      if (skipTimerRef.current === null) {
        skipTimerRef.current = window.setTimeout(finishIntro, 480);
      }
      triggerSlitReveal(true);
    },
    [finishIntro, triggerSlitReveal]
  );

  useLayoutEffect(() => {
    if (!shouldRender) return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const mode = resolveIntroMode({
      search: window.location.search,
      reducedMotion: reduced,
      seenInSession: readIntroSeen(),
    });

    if (mode === 'skip') {
      finishIntro();
      return;
    }

    const overlay = overlayRef.current;
    const logo = logoRef.current;
    const caret = caretRef.current;
    const braceOpen = braceOpenRef.current;
    const braceClose = braceCloseRef.current;
    const spark = sparkRef.current;
    const marks = marksRef.current;
    const light = lightRef.current;
    const progress = progressRef.current;
    const tagline = taglineRef.current;

    if (!overlay || !logo || !caret || !braceOpen || !braceClose || !tagline) {
      finishIntro();
      return;
    }

    initialWidthRef.current = window.innerWidth;
    document.documentElement.style.overflow = 'hidden';

    // Reduced-motion path: calm static reveal + soft fade-out
    if (mode === 'reduced') {
      gsap.set([logo, braceOpen, braceClose, tagline], { clearProps: 'transform', autoAlpha: 1 });
      gsap.set(caret, { autoAlpha: 0 });
      if (spark) gsap.set(spark, { autoAlpha: 1, scale: 1 });
      if (progress) gsap.set(progress, { autoAlpha: 0 });
      if (light) gsap.set(light, { autoAlpha: 0 });

      const rect = logo.getBoundingClientRect();
      const metrics = computeIntroLayout({
        viewportWidth: window.innerWidth,
        logoWidthPx: rect.width,
        logoHeightPx: rect.height,
      });
      overlay.style.setProperty('--intro-u', `${metrics.unitPx}px`);
      gsap.set(braceOpen, { x: -metrics.braceOffsetPx });
      gsap.set(braceClose, { x: metrics.braceOffsetPx });
      gsap.set(tagline, { y: metrics.taglineOffsetPx });

      const reducedTl = gsap.timeline({
        onComplete: finishIntro,
      });
      timelineRef.current = reducedTl;
      reducedTl.to(overlay, { autoAlpha: 0, duration: 0.34, ease: 'power1.out' }, 0.65);
      return () => {
        reducedTl.kill();
        document.documentElement.style.overflow = '';
      };
    }

    // Measure and compute responsive scale + exact brace spread
    const preMetrics = computeIntroLayout({
      viewportWidth: window.innerWidth,
      logoWidthPx: 260,
    });
    overlay.style.setProperty('--intro-u', `${preMetrics.unitPx}px`);

    const measuredRect = logo.getBoundingClientRect();
    const metrics = computeIntroLayout({
      viewportWidth: window.innerWidth,
      logoWidthPx: measuredRect.width,
      logoHeightPx: measuredRect.height,
    });
    overlay.style.setProperty('--intro-u', `${metrics.unitPx}px`);
    gsap.set(tagline, { y: metrics.taglineOffsetPx });

    const letters = logo.querySelectorAll<HTMLElement>('[data-intro-letter]');
    const words = tagline.querySelectorAll<HTMLElement>('[data-intro-word]');

    // Initial pre-animation state
    gsap.set(caret, { scaleY: 0, scaleX: 1, autoAlpha: 1, transformOrigin: 'center center' });
    gsap.set([braceOpen, braceClose], { x: 0, scale: 0.4, autoAlpha: 0 });
    if (marks) {
      gsap.set(marks, { yPercent: 118, rotate: -9, autoAlpha: 0 });
    }
    gsap.set(letters, { yPercent: 160, autoAlpha: 0 });
    gsap.set(words, { yPercent: 150, autoAlpha: 0 });
    if (spark) {
      gsap.set(spark, { scale: 0, rotate: 90, autoAlpha: 0, transformOrigin: 'center center' });
    }
    if (light) {
      gsap.set(light, { xPercent: -120 });
    }
    if (progress) {
      gsap.set(progress, { scaleX: 0, transformOrigin: 'left center' });
    }

    const caretEase = createSpringEase(INTRO_SPRINGS.caret);
    const openEase = createSpringEase(INTRO_SPRINGS.open);
    const markEase = createSpringEase(INTRO_SPRINGS.mark);
    const letterEase = createSpringEase(INTRO_SPRINGS.letter);
    const sparkEase = createSpringEase(INTRO_SPRINGS.spark);
    const wordEase = createSpringEase(INTRO_SPRINGS.word);

    const tl = gsap.timeline({
      delay: 0.14,
      onComplete: () => {
        triggerSlitReveal(false);
      },
    });
    timelineRef.current = tl;

    // 1. Center vertical caret flashes up
    tl.to(caret, { scaleY: 1, duration: INTRO_SPRINGS.caret.duration, ease: caretEase }, 0);

    // 2. Caret collapses as opening & closing silver braces spring outward
    tl.to(
      caret,
      { scaleX: 0, scaleY: 0.45, autoAlpha: 0, duration: 0.24, ease: 'power2.in' },
      0.18
    );
    tl.to(
      braceOpen,
      {
        x: -metrics.braceOffsetPx,
        scale: 1,
        autoAlpha: 1,
        duration: INTRO_SPRINGS.open.duration,
        ease: openEase,
      },
      0.18
    );
    tl.to(
      braceClose,
      {
        x: metrics.braceOffsetPx,
        scale: 1,
        autoAlpha: 1,
        duration: INTRO_SPRINGS.open.duration,
        ease: openEase,
      },
      0.18
    );

    // Subtle organic breathing drift on the central lockup during the hold
    tl.to(
      [logo, braceOpen, braceClose],
      {
        scale: '+=0.028',
        duration: 1.84,
        ease: 'sine.inOut',
      },
      0.18
    );

    // 3. Sweeping silver ambient light beam across obsidian curtain
    if (light) {
      tl.to(light, { xPercent: 210, duration: 1.68, ease: 'sine.inOut' }, 0.36);
    }

    // 4. Whisper-thin progress hairline tracks the intro duration
    if (progress) {
      tl.to(progress, { scaleX: 1, duration: 1.98, ease: 'power1.inOut' }, 0);
    }

    // 5. Twin circular brand marks rise with gentle tilt
    if (marks) {
      tl.to(
        marks,
        {
          yPercent: 0,
          rotate: 0,
          autoAlpha: 1,
          duration: INTRO_SPRINGS.mark.duration,
          ease: markEase,
        },
        0.32
      );
    }

    // 6. Wordmark characters stagger cleanly out of clip masks
    tl.to(
      letters,
      {
        yPercent: 0,
        autoAlpha: 1,
        duration: INTRO_SPRINGS.letter.duration,
        ease: letterEase,
        stagger: 0.022,
      },
      0.38
    );

    // 7. Tagline words rise smoothly underneath
    tl.to(
      words,
      {
        yPercent: 0,
        autoAlpha: 1,
        duration: INTRO_SPRINGS.word.duration,
        ease: wordEase,
        stagger: 0.032,
      },
      0.86
    );

    // 8. 4-point silver spark pops delicately at the top-right shoulder
    if (spark) {
      tl.to(
        spark,
        {
          scale: 1,
          rotate: 0,
          autoAlpha: 1,
          duration: INTRO_SPRINGS.spark.duration,
          ease: sparkEase,
        },
        0.92
      );
    }

    // 9. Tagline lifts cleanly out right before the slit reveal
    tl.to(
      words,
      {
        yPercent: -150,
        autoAlpha: 0,
        duration: 0.25,
        ease: 'power2.in',
        stagger: 0.014,
      },
      1.74
    );

    // Final beat at 2.02s triggers onComplete -> slit-opening reveal
    tl.to({}, { duration: 0.02 }, 2.0);

    return () => {
      tl.kill();
      revealTlRef.current?.kill();
      if (skipTimerRef.current !== null) {
        window.clearTimeout(skipTimerRef.current);
        skipTimerRef.current = null;
      }
      document.documentElement.style.overflow = '';
    };
  }, [shouldRender, finishIntro, triggerSlitReveal]);

  // Escape key & horizontal resize guard
  useEffect(() => {
    if (!shouldRender) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkip();
      }
    };
    const handleResize = () => {
      if (Math.abs(window.innerWidth - initialWidthRef.current) > 40) {
        finishIntro();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [shouldRender, handleSkip, finishIntro]);

  if (!shouldRender) return null;

  const renderLetters = (text: string, keyPrefix: string, accentClass: string) =>
    text.split('').map((char, idx) => (
      <span key={`${keyPrefix}-${idx}`} className="inline-block overflow-hidden align-bottom">
        <span data-intro-letter className={`inline-block will-change-transform ${accentClass}`}>
          {char}
        </span>
      </span>
    ));

  return (
    <div
      ref={overlayRef}
      data-intro-overlay
      role="dialog"
      aria-modal="true"
      aria-label="Intro animation — click or press Escape to skip"
      onClick={handleSkip}
      className="intro-failsafe fixed inset-0 z-[1100] cursor-pointer overflow-hidden select-none"
    >
      {/* Obsidian background panel opened by the animated polygon slit */}
      <div
        ref={panelRef}
        data-intro-panel
        aria-hidden="true"
        className="absolute inset-0 bg-[#060608] will-change-[clip-path,opacity]"
      >
        <div className="pointer-events-none absolute inset-0" style={SILVER_AMBIENT_STYLE} />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.055] mix-blend-screen"
          style={GRAIN_STYLE}
        />
        <div
          ref={lightRef}
          data-intro-light
          className="pointer-events-none absolute -top-[25vh] -bottom-[25vh] left-0 w-[90vw] max-w-[1100px] rotate-[14deg] will-change-transform"
          style={LIGHT_BEAM_STYLE}
        />
        <div className="pointer-events-none absolute inset-0" style={VIGNETTE_STYLE} />
      </div>

      {/* Central vertical anchor */}
      <div
        ref={anchorRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-[46%] flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
      >
        {/* Opening vertical silver caret */}
        <div
          ref={caretRef}
          data-intro-caret
          className="absolute h-14 w-[3px] rounded-full sm:h-20 sm:w-[3.5px] will-change-transform"
          style={CARET_STYLE}
        />

        {/* Opening & closing architectural braces */}
        <span
          ref={braceOpenRef}
          data-intro-brace="open"
          className="absolute font-normal leading-none tracking-tight will-change-transform"
          style={{
            ...BRACE_STYLE,
            fontSize: 'clamp(48px, 11.5vw, 108px)',
            transform: 'translateX(0px) scale(0.4)',
          }}
        >
          {'{'}
        </span>
        <span
          ref={braceCloseRef}
          data-intro-brace="close"
          className="absolute font-normal leading-none tracking-tight will-change-transform"
          style={{
            ...BRACE_STYLE,
            fontSize: 'clamp(48px, 11.5vw, 108px)',
            transform: 'translateX(0px) scale(0.4)',
          }}
        >
          {'}'}
        </span>

        {/* Brand mark + uppercase minimal silver wordmark lockup */}
        <div
          ref={logoRef}
          data-intro-logo
          className="relative flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-3.5 will-change-transform"
        >
          <div className="overflow-hidden py-1">
            <div ref={marksRef} className="flex items-center -space-x-2 will-change-transform">
              <PandaAvatarMark className="h-7 w-7 sm:h-9 sm:w-9 border border-white/30 grayscale-[0.35]" />
              <ClipzoCircleMark className="h-7 w-7 sm:h-9 sm:w-9 ring-1 ring-white/40 grayscale-[0.35]" />
            </div>
          </div>

          <div className="relative flex flex-col items-center sm:items-start">
            <div className="flex items-baseline gap-1.5 whitespace-nowrap text-[14px] font-semibold tracking-[0.18em] uppercase leading-none sm:gap-2.5 sm:text-[21px] md:text-[25px] sm:tracking-[0.22em]">
              <span className="inline-flex">
                {renderLetters(WORDMARK_LEFT, 'l', 'text-zinc-200')}
              </span>
              <span className="inline-block overflow-hidden align-bottom">
                <span data-intro-letter className="inline-block font-light text-zinc-400">
                  ×
                </span>
              </span>
              <span className="inline-flex">
                {renderLetters(WORDMARK_RIGHT, 'r', 'text-white')}
              </span>
            </div>

            <span className="mt-1 inline-flex text-[9px] font-medium tracking-[0.42em] uppercase text-zinc-400 sm:mt-1.5 sm:text-[10px]">
              {renderLetters(WORDMARK_SUB, 's', 'text-zinc-400')}
            </span>

            {/* Delicate 4-point silver spark */}
            <svg
              ref={sparkRef}
              data-intro-spark
              viewBox="0 0 24 24"
              fill="none"
              className="absolute -right-3 -top-2 h-3.5 w-3.5 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.6)] sm:-right-4 sm:-top-2.5 sm:h-4 sm:w-4 will-change-transform"
            >
              <path
                d="M12 1.5C12.35 7.4 16.6 11.65 22.5 12C16.6 12.35 12.35 16.6 12 22.5C11.65 16.6 7.4 12.35 1.5 12C7.4 11.65 11.65 7.4 12 1.5Z"
                fill="currentColor"
              />
            </svg>
          </div>
        </div>

        {/* Minimal word-by-word tagline */}
        <p
          ref={taglineRef}
          data-intro-tagline
          className="absolute top-1/2 flex -translate-y-1/2 items-baseline gap-1.5 whitespace-nowrap text-[11px] tracking-[0.22em] text-zinc-400 uppercase sm:gap-2 sm:text-[13px]"
        >
          {TAGLINE_WORDS.map((word, idx) => (
            <span key={idx} className="inline-block overflow-hidden py-0.5">
              <span
                data-intro-word
                className={
                  word.italic
                    ? 'inline-block font-serif italic normal-case tracking-[0.04em] text-zinc-100 text-[13px] sm:text-[16px] will-change-transform'
                    : 'inline-block will-change-transform'
                }
              >
                {word.text}
              </span>
            </span>
          ))}
        </p>
      </div>

      {/* Whisper-thin animated silver loading hairline at the bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-[1.5px] bg-white/[0.06]"
      >
        <div
          ref={progressRef}
          data-intro-progress
          className="h-full w-full bg-gradient-to-r from-zinc-600 via-zinc-200 to-white will-change-transform"
        />
      </div>

      {/* Minimal Skip Intro button */}
      <button
        ref={skipBtnRef}
        type="button"
        data-testid="skip-intro-btn"
        onClick={handleSkip}
        className="fixed bottom-5 right-5 sm:bottom-8 sm:right-8 z-[1110] rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[10px] sm:text-[11px] font-medium tracking-[0.22em] uppercase text-zinc-200 backdrop-blur-md transition-colors duration-200 hover:border-white/30 hover:bg-white/[0.14] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
      >
        SKIP INTRO
      </button>
    </div>
  );
}
