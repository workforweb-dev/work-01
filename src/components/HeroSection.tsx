import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight } from 'lucide-react';
import { MOTION_EASING } from '../utils/motionSystem';
import { LiquidMetalButton } from './ui/liquid-metal-button';

interface HeroSectionProps {
  onCheckPortfolio: () => void;
}

const HEADLINE_WORDS = ['We', 'Design', 'Brands', 'That', 'Speak', 'Through'];

export function HeroSection({ onCheckPortfolio }: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const wordWrapRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [gradientSlices, setGradientSlices] = useState<{
    width: number;
    offsets: number[];
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const measure = () => {
      if (cancelled) return;
      const container = headlineRef.current;
      if (!container) return;
      const width = container.clientWidth;
      const offsets = wordWrapRefs.current.map((el) => (el ? el.offsetLeft : 0));
      if (width > 0) {
        setGradientSlices({ width, offsets });
      }
    };

    measure();
    const rafId = window.requestAnimationFrame(measure);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro && headlineRef.current) ro.observe(headlineRef.current);
    window.addEventListener('resize', measure);

    const fonts = document.fonts;
    fonts?.ready.then(measure).catch(() => {});
    fonts?.addEventListener?.('loadingdone', measure);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', measure);
      fonts?.removeEventListener?.('loadingdone', measure);
    };
  }, []);

  return (
    <section
      id="top"
      data-section="top"
      className="relative pt-20 sm:pt-28 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Main Hero Frosted Glass Container (45px blur, 44px corners) */}
      <div
        data-testid="hero-glass-container"
        className="glass-hero relative mx-auto max-w-6xl overflow-hidden rounded-[40px] sm:rounded-[48px] px-5 py-8 sm:px-10 sm:py-12 lg:px-12 lg:py-14 flex flex-col items-center text-center"
      >
        {/* Eyebrow Tag — 20px Frosted Glass Badge */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: MOTION_EASING.easeOut }}
          className="glass-badge inline-flex items-center gap-2.5 rounded-full px-2 py-1.5 mb-6"
        >
          <span className="rounded-full bg-white/[0.14] border border-white/25 px-3 py-0.5 text-xs font-semibold tracking-wider text-white tabular-nums">
            2026
          </span>
          <span className="pr-2.5 font-serif italic text-sm text-zinc-100">
            AI-Native Creative Studio
          </span>
        </motion.div>

        {/* Ambient Neon Purple Backdrop Behind Heading */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-16 sm:top-24 left-1/2 -translate-x-1/2 w-[82%] max-w-3xl h-28 sm:h-36 rounded-full opacity-50 blur-2xl z-0"
          style={{
            background: 'linear-gradient(90deg, #9B30F0 0%, #5B16B0 40%, #24064F 100%)',
          }}
        />

        {/* Fluid Display Headline: Unified Neon Purple Gradient Across All Words + Masked Slide-Up Reveal */}
        <h1
          ref={headlineRef}
          data-testid="hero-kinetic-headline"
          className="relative z-10 max-w-4xl font-semibold tracking-tight gradient-text leading-[1.08] text-balance"
          style={{ fontSize: 'clamp(2.35rem, 4.8vw, 4.5rem)' }}
        >
          {HEADLINE_WORDS.map((word, index) => (
            <span
              key={`${word}-${index}`}
              ref={(el) => {
                wordWrapRefs.current[index] = el;
              }}
              className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em] mr-[0.26em]"
            >
              <motion.span
                className="inline-block gradient-text-slice"
                style={
                  gradientSlices
                    ? {
                        backgroundSize: `${gradientSlices.width}px 100%`,
                        backgroundPosition: `-${gradientSlices.offsets[index] ?? 0}px 0%`,
                      }
                    : undefined
                }
                initial={{ y: '108%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{
                  duration: 0.55,
                  delay: 0.1 + index * 0.065,
                  ease: MOTION_EASING.easeOut,
                }}
              >
                {word}
              </motion.span>
            </span>
          ))}
          <span
            ref={(el) => {
              wordWrapRefs.current[HEADLINE_WORDS.length] = el;
            }}
            className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]"
          >
            <motion.span
              className="inline-block font-serif italic font-semibold gradient-text-slice"
              style={
                gradientSlices
                  ? {
                      backgroundSize: `${gradientSlices.width}px 100%`,
                      backgroundPosition: `-${gradientSlices.offsets[HEADLINE_WORDS.length] ?? 0}px 0%`,
                    }
                  : undefined
              }
              initial={{ y: '108%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{
                duration: 0.6,
                delay: 0.1 + HEADLINE_WORDS.length * 0.065,
                ease: MOTION_EASING.easeOut,
              }}
            >
              Visuals
            </motion.span>
          </span>
        </h1>

        {/* Lead Subcopy */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.68, ease: MOTION_EASING.easeOut }}
          className="mt-5 max-w-2xl text-base sm:text-lg text-zinc-200/90 leading-relaxed"
        >
          Studio-grade brand identities, high-retention reel production, and digital experiences
          crafted for ambitious startups, luxury showrooms, and creators across Bhopal, Indore, and
          India.
        </motion.p>

        {/* Primary Liquid Metal CTA */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.85, ease: MOTION_EASING.easeOut }}
          className="mt-8 flex items-center justify-center"
        >
          <LiquidMetalButton
            label="Check Portfolio"
            onClick={onCheckPortfolio}
            width={176}
            height={48}
            icon={<ArrowDownRight className="w-4 h-4" />}
          />
        </motion.div>

        {/* Hero Visual: 1:1 on mobile, 12:5 Cinematic Studio Desk Master Photograph on tablet/desktop */}
        <div className="mt-10 sm:mt-12 w-full">
          <div className="glass-inset relative w-full overflow-hidden rounded-[26px] p-1.5 sm:p-2">
            <div className="relative w-full overflow-hidden rounded-[20px] bg-zinc-950 aspect-square sm:aspect-[12/5]">
              {!heroImgFailed ? (
                <img
                  src="/assets/aistudio/IMG_8515__1__bfef1db4.JPG"
                  alt="Clipzo Studio dual-monitor production desk with neon purple ambient lighting"
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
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
