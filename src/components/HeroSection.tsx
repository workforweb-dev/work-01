import React, { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ArrowDownRight } from 'lucide-react';
import {
  CLIPZO_QUINT_EASE,
  HERO_TEXT_TIMING,
  computeHeroButtonStartSec,
  prefersReducedMotion,
  registerGsapTextPlugins,
  waitForFontsReady,
} from '../utils/gsapTextMotion';
import { LiquidMetalButton } from './ui/liquid-metal-button';
import { OptimizedPicture } from './OptimizedPicture';

interface HeroSectionProps {
  onCheckPortfolio: () => void;
}

export function HeroSection({ onCheckPortfolio }: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const subheadingRef = useRef<HTMLParagraphElement | null>(null);
  const ctaRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const headlineEl = headlineRef.current;
    const subheadingEl = subheadingRef.current;
    const ctaEl = ctaRef.current;
    if (!headlineEl || !subheadingEl || !ctaEl) return;

    registerGsapTextPlugins();

    let cancelled = false;
    let hasCompleted = false;
    let splitInstance: SplitText | null = null;
    let introTimeline: gsap.core.Timeline | null = null;

    const reduced = prefersReducedMotion();

    // Hide hero elements synchronously only once JS executes (never in static CSS)
    gsap.set(headlineEl, { opacity: 0 });
    gsap.set(subheadingEl, {
      opacity: 0,
      y: reduced ? 0 : HERO_TEXT_TIMING.subheadingOffsetPx,
    });
    gsap.set(ctaEl, {
      opacity: 0,
      y: reduced ? 0 : HERO_TEXT_TIMING.buttonOffsetPx,
    });

    const cleanupInterruptListeners = () => {
      window.removeEventListener('wheel', onUserInterrupt, true);
      window.removeEventListener('touchstart', onUserInterrupt, true);
      window.removeEventListener('pointerdown', onUserInterrupt, true);
      window.removeEventListener('scroll', onWindowScroll, true);
      window.removeEventListener('keydown', onKeyInterrupt, true);
    };

    const jumpToFinalState = () => {
      if (hasCompleted) return;
      hasCompleted = true;
      cleanupInterruptListeners();

      if (introTimeline) {
        introTimeline.progress(1);
        introTimeline = null;
      }

      if (splitInstance?.lines?.length) {
        gsap.set(splitInstance.lines, { yPercent: 0, clearProps: 'transform' });
      }
      gsap.set([headlineEl, subheadingEl, ctaEl], {
        opacity: 1,
        y: 0,
        clearProps: 'transform,opacity',
      });
    };

    function onUserInterrupt() {
      jumpToFinalState();
    }

    function onWindowScroll() {
      if (window.scrollY > 2) {
        jumpToFinalState();
      }
    }

    function onKeyInterrupt(e: KeyboardEvent) {
      if (['ArrowDown', 'PageDown', 'Space', ' ', 'End'].includes(e.key)) {
        jumpToFinalState();
      }
    }

    window.addEventListener('wheel', onUserInterrupt, { capture: true, passive: true });
    window.addEventListener('touchstart', onUserInterrupt, { capture: true, passive: true });
    window.addEventListener('pointerdown', onUserInterrupt, { capture: true, passive: true });
    window.addEventListener('scroll', onWindowScroll, { capture: true, passive: true });
    window.addEventListener('keydown', onKeyInterrupt, { capture: true });

    const startIntro = async () => {
      await waitForFontsReady();
      if (cancelled) return;

      if (hasCompleted) {
        gsap.set([headlineEl, subheadingEl, ctaEl], {
          opacity: 1,
          y: 0,
          clearProps: 'transform,opacity',
        });
        return;
      }

      if (reduced) {
        gsap.set([headlineEl, subheadingEl, ctaEl], { y: 0, yPercent: 0 });
        introTimeline = gsap.timeline({
          onComplete: () => {
            hasCompleted = true;
            introTimeline = null;
            cleanupInterruptListeners();
            gsap.set([headlineEl, subheadingEl, ctaEl], { clearProps: 'transform,opacity' });
          },
        });
        introTimeline.to(
          [headlineEl, subheadingEl, ctaEl],
          {
            opacity: 1,
            duration: HERO_TEXT_TIMING.reducedMotionFadeSec,
            ease: 'none',
          },
          0
        );
        return;
      }

      headlineEl.classList.add('is-split-heading');
      gsap.set(headlineEl, { opacity: 1 });

      splitInstance = SplitText.create(headlineEl, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        linesClass: 'clipzo-split-line',
        onSplit(self) {
          if (hasCompleted) {
            gsap.set(self.lines, { yPercent: 0, clearProps: 'transform' });
            gsap.set([headlineEl, subheadingEl, ctaEl], {
              opacity: 1,
              y: 0,
              clearProps: 'transform,opacity',
            });
            return undefined;
          }

          gsap.set(self.lines, { yPercent: HERO_TEXT_TIMING.headlineStartYPercent });
          gsap.set(subheadingEl, {
            opacity: 0,
            y: HERO_TEXT_TIMING.subheadingOffsetPx,
          });
          gsap.set(ctaEl, {
            opacity: 0,
            y: HERO_TEXT_TIMING.buttonOffsetPx,
          });

          const tl = gsap.timeline({
            onComplete: () => {
              hasCompleted = true;
              introTimeline = null;
              cleanupInterruptListeners();
              gsap.set([headlineEl, subheadingEl, ctaEl], {
                clearProps: 'transform,opacity',
              });
              gsap.set(self.lines, { clearProps: 'transform' });
            },
          });

          tl.to(
            self.lines,
            {
              yPercent: 0,
              duration: HERO_TEXT_TIMING.headlineDurationSec,
              stagger: HERO_TEXT_TIMING.headlineStaggerSec,
              ease: CLIPZO_QUINT_EASE,
            },
            0
          );

          tl.to(
            subheadingEl,
            {
              opacity: 1,
              y: 0,
              duration: HERO_TEXT_TIMING.subheadingDurationSec,
              ease: CLIPZO_QUINT_EASE,
            },
            HERO_TEXT_TIMING.subheadingDelaySec
          );

          tl.to(
            ctaEl,
            {
              opacity: 1,
              y: 0,
              duration: HERO_TEXT_TIMING.buttonDurationSec,
              ease: CLIPZO_QUINT_EASE,
            },
            computeHeroButtonStartSec()
          );

          introTimeline = tl;
          return tl;
        },
      });
    };

    startIntro();

    return () => {
      cancelled = true;
      cleanupInterruptListeners();
      introTimeline?.kill();
      splitInstance?.revert();
      headlineEl.classList.remove('is-split-heading');
      gsap.set([headlineEl, subheadingEl, ctaEl], { clearProps: 'transform,opacity' });
    };
  }, []);

  return (
    <section
      id="top"
      data-section="top"
      className="relative pt-[calc(4.75rem+env(safe-area-inset-top))] sm:pt-[calc(6.75rem+env(safe-area-inset-top))] [@media(max-height:500px)]:pt-[calc(4.75rem+env(safe-area-inset-top))] pb-10 sm:pb-16 px-3 min-[360px]:px-4 sm:px-6 lg:px-8 overflow-visible"
    >
      {/* Main Hero Frosted Glass Container (45px blur, fluid corners) */}
      <div
        data-testid="hero-glass-container"
        className="glass-hero relative mx-auto max-w-6xl 2xl:max-w-[1320px] min-[2200px]:max-w-[1440px] overflow-hidden rounded-[30px] sm:rounded-[48px] px-4 py-7 min-[375px]:px-5 min-[375px]:py-8 sm:px-10 sm:py-12 lg:px-12 lg:py-14 flex flex-col items-center text-center"
      >
        {/* Eyebrow Tag — 20px Frosted Glass Badge (single-line on all widths) */}
        <div className="glass-badge inline-flex items-center gap-2 sm:gap-2.5 rounded-full px-1.5 sm:px-2 py-1 sm:py-1.5 mb-5 sm:mb-6 max-w-full">
          <span className="rounded-full bg-white/[0.14] border border-white/25 px-2.5 sm:px-3 py-0.5 text-[11px] sm:text-xs font-semibold tracking-wider text-white tabular-nums shrink-0">
            2026
          </span>
          <span className="pr-2 sm:pr-2.5 font-serif italic text-[12px] min-[375px]:text-[13px] sm:text-sm text-zinc-100 whitespace-nowrap">
            AI-Native Creative Studio
          </span>
        </div>

        {/* Ambient Neon Purple Backdrop Behind Heading */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-16 sm:top-24 left-1/2 -translate-x-1/2 w-[82%] max-w-3xl h-28 sm:h-36 rounded-full opacity-50 blur-2xl z-0"
          style={{
            background: 'linear-gradient(90deg, #9B30F0 0%, #5B16B0 40%, #24064F 100%)',
          }}
        />

        {/* Fluid Display Headline: Line-by-Line Mask Reveal via GSAP SplitText */}
        <h1
          ref={headlineRef}
          data-testid="hero-kinetic-headline"
          className="relative z-10 max-w-4xl 2xl:max-w-5xl font-semibold tracking-tight gradient-text leading-[1.08] text-balance"
          style={{ fontSize: 'clamp(1.85rem, 4.4vw + 0.55rem, 4.75rem)' }}
        >
          We Design Brands That Speak Through{' '}
          <span className="font-serif italic font-semibold">Visuals</span>
        </h1>

        {/* Lead Subcopy */}
        <p
          ref={subheadingRef}
          data-testid="hero-subheading"
          className="mt-4 sm:mt-5 max-w-2xl text-[14.5px] min-[375px]:text-[15.5px] sm:text-lg text-zinc-200/90 leading-relaxed"
        >
          Studio-grade brand identities, high-retention reel production, and digital experiences
          crafted for ambitious startups, luxury showrooms, and creators across Bhopal, Indore, and
          India.
        </p>

        {/* Primary Liquid Metal CTA */}
        <div
          ref={ctaRef}
          data-testid="hero-cta-wrap"
          className="mt-6 sm:mt-8 flex items-center justify-center"
        >
          <LiquidMetalButton
            label="Check Portfolio"
            onClick={onCheckPortfolio}
            width={176}
            height={48}
            icon={<ArrowDownRight className="w-4 h-4" />}
          />
        </div>

        {/* Hero Visual: 1:1 on mobile, 12:5 Cinematic Studio Desk Master Photograph on tablet/desktop */}
        <div className="mt-10 sm:mt-12 w-full">
          <div className="glass-inset relative w-full overflow-hidden rounded-[26px] p-1.5 sm:p-2">
            <div className="relative w-full overflow-hidden rounded-[20px] bg-zinc-950 aspect-square sm:aspect-[12/5]">
              {!heroImgFailed ? (
                <OptimizedPicture
                  src="/assets/aistudio/IMG_8515__1__bfef1db4.JPG"
                  webpSrcSet="/assets/aistudio/IMG_8515__1__bfef1db4-960.webp 960w, /assets/aistudio/IMG_8515__1__bfef1db4.webp 1600w"
                  sizes="(max-width: 639px) 92vw, (max-width: 1200px) 94vw, 1100px"
                  alt="Clipzo Studio dual-monitor production desk with neon purple ambient lighting"
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  width={1600}
                  height={717}
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-violet-950/60 via-zinc-950 to-black p-6">
                  <span className="font-serif italic text-xl text-violet-200">
                    Clipzo Studio · Production Suite
                  </span>
                  <span className="mt-1 text-xs text-zinc-400">
                    4K Color Grading &amp; Cinema Mastering Desk
                  </span>
                </div>
              )}

              {/* Subtle Bottom Scrim for Studio Depth */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20"
              />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-zinc-200/95">
                <span>Bhopal &amp; Indore Production Suite</span>
                <span className="hidden sm:inline font-serif italic text-white/90">
                  Dual-Calibrated Cinema Pipeline
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
