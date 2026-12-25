import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { SplitHeading } from './SplitHeading';
import { OptimizedPicture } from './OptimizedPicture';

interface StoryChapter {
  id: string;
  shortLabel: string;
  step: string;
  title: string;
  subtitle: string;
  detail: string;
  targetProgress: number;
}

const CHAPTERS: StoryChapter[] = [
  {
    id: 'story-architecture',
    shortLabel: '01 · Story',
    step: '01. Story Architecture',
    title: 'Every Frame Begins With Intent',
    subtitle: 'Narrative hooks crafted before cameras roll',
    detail:
      'We script the opening three-second visual hook, sound beds, and brand typography system tailored for luxury retention across Indore, Bhopal, and national feeds.',
    targetProgress: 0.05,
  },
  {
    id: 'on-set-velocity',
    shortLabel: '02 · Cinema Unit',
    step: '02. On-Set Velocity',
    title: 'Cinema Lighting & Multi-Cam Rigging',
    subtitle: 'Controlled studio precision on location',
    detail:
      'High-speed gimbal tracking, anamorphic highlights, and wireless multi-angle sync capture flagship events, showroom unveils, and founder stories effortlessly.',
    targetProgress: 0.5,
  },
  {
    id: 'post-production-suite',
    shortLabel: '03 · Mastering',
    step: '03. Post-Production Suite',
    title: 'DaVinci Color & Motion Mastering',
    subtitle: 'Calibrated contrast, cadence & sonic impact',
    detail:
      'Every cut runs through dual-calibrated grading monitors, custom After Effects kinetics, and layered SFX stems so final exports feel unmistakably studio-grade.',
    targetProgress: 0.92,
  },
];

export function ParallaxStorySection() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  useEffect(() => {
    return scrollYProgress.on('change', (latest) => {
      if (latest < 0.34) {
        setActiveIndex(0);
      } else if (latest < 0.7) {
        setActiveIndex(1);
      } else {
        setActiveIndex(2);
      }
    });
  }, [scrollYProgress]);

  // 3 Parallax layers moving at distinct relative speeds (0.3x, 0.6x, 1.0x) inside clean frame bounds
  const layerSlowY = useTransform(scrollYProgress, [0, 1], ['0px', '-28px']);
  const layerMidY = useTransform(scrollYProgress, [0, 1], ['8px', '-46px']);
  const layerFastY = useTransform(scrollYProgress, [0, 1], ['16px', '-84px']);

  const handleSelectChapter = (idx: number, targetProgress: number) => {
    setActiveIndex(idx);
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: docTop + scrollable * targetProgress,
      behavior: 'smooth',
    });
  };

  if (reducedMotion) {
    return (
      <section
        aria-labelledby="parallax-story-heading"
        data-testid="parallax-story-section"
        className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-6xl glass-panel p-6 sm:p-10 space-y-6">
          <SplitHeading
            as="h2"
            id="parallax-story-heading"
            className="gradient-text text-3xl sm:text-4xl font-semibold tracking-tight"
          >
            From Script to{' '}
            <span className="font-serif italic font-semibold">Final Master</span>
          </SplitHeading>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CHAPTERS.map((chapter) => (
              <div
                key={chapter.step}
                className="glass-inset rounded-2xl p-5"
              >
                <div className="text-xs font-medium text-violet-300">{chapter.step}</div>
                <h3 className="mt-2 text-lg font-semibold text-white">{chapter.title}</h3>
                <p className="mt-2 text-sm text-zinc-300/90 leading-relaxed">{chapter.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="parallax-story-heading"
      data-testid="parallax-story-section"
      className="py-10 sm:py-16 px-4 sm:px-6 lg:px-8"
    >
      <div
        ref={containerRef}
        className="relative mx-auto max-w-6xl 2xl:max-w-[1320px] min-[2200px]:max-w-[1440px] min-h-[max(960px,185svh)] [@media(max-height:560px)]:min-h-0"
      >
        <div className="glass-panel sticky [@media(max-height:560px)]:static top-16 sm:top-24 [@media(max-height:740px)]:sm:top-16 rounded-3xl p-4 min-[375px]:p-5 sm:p-8 lg:p-10 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center lg:min-h-[470px]">
            {/* Left Column: Cross-fading Story Chapters + Stepper */}
            <div className="lg:col-span-5 relative flex flex-col justify-center">
              <p className="text-xs font-medium tracking-widest text-violet-300 uppercase mb-2">
                Production Pipeline
              </p>
              <SplitHeading
                as="h2"
                id="parallax-story-heading"
                className="gradient-text text-2xl sm:text-3xl font-semibold tracking-tight mb-4 sm:mb-5 text-balance"
              >
                Built Like a{' '}
                <span className="font-serif italic font-semibold">Film Unit</span>
              </SplitHeading>

              {/* Interactive Chapter Progress Switcher */}
              <div
                className="mb-5 flex flex-wrap items-center gap-1.5 sm:gap-2 border-b border-white/12 pb-3"
                role="tablist"
                aria-label="Production pipeline stages"
              >
                {CHAPTERS.map((chapter, idx) => {
                  const isActive = activeIndex === idx;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectChapter(idx, chapter.targetProgress)}
                      className={`rounded-full px-2.5 sm:px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                        isActive
                          ? 'bg-white/[0.16] text-white border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.26)]'
                          : 'text-zinc-300/80 hover:text-white border border-transparent'
                      }`}
                    >
                      {chapter.shortLabel}
                    </button>
                  );
                })}
              </div>

              <div className="grid">
                {CHAPTERS.map((chapter, idx) => {
                  const isActive = activeIndex === idx;
                  return (
                    <motion.div
                      key={chapter.step}
                      initial={false}
                      animate={{
                        opacity: isActive ? 1 : 0,
                        y: isActive ? 0 : 8,
                      }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      aria-hidden={!isActive}
                      className={`col-start-1 row-start-1 flex flex-col justify-start ${
                        isActive ? 'pointer-events-auto' : 'pointer-events-none'
                      }`}
                    >
                      <div className="text-xs font-medium text-violet-300">{chapter.step}</div>
                      <h3 className="mt-1 text-lg sm:text-2xl font-semibold text-white leading-snug">
                        {chapter.title}
                      </h3>
                      <div className="mt-0.5 font-serif italic text-sm text-zinc-300">
                        {chapter.subtitle}
                      </div>
                      <p className="mt-2.5 text-sm text-zinc-300/85 leading-relaxed">
                        {chapter.detail}
                      </p>
                    </motion.div>
                  );
                })}
              </div>

              {/* Scroll Progress Track */}
              <div className="mt-4 h-0.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  style={{ scaleX: scrollYProgress, transformOrigin: 'left center' }}
                  className="h-full w-full bg-gradient-to-r from-violet-400 via-purple-300 to-fuchsia-400"
                />
              </div>
            </div>

            {/* Right Column: 3-Layer Scrubbed Parallax Imagery Stack (0.3x, 0.6x, 1.0x) */}
            <div className="lg:col-span-7 relative h-[270px] sm:h-[380px] lg:h-[430px] overflow-hidden rounded-2xl border border-white/18 bg-black/40">
              {/* Layer 1: 0.3x Ambient Suite */}
              <motion.div
                style={{ y: layerSlowY }}
                className="absolute inset-x-3 top-3 h-[76%] overflow-hidden rounded-xl border border-white/15 opacity-85"
              >
                <OptimizedPicture
                  src="/assets/aistudio/IMG_8515__1__bfef1db4.JPG"
                  webpSrcSet="/assets/aistudio/IMG_8515__1__bfef1db4-960.webp 960w, /assets/aistudio/IMG_8515__1__bfef1db4.webp 1600w"
                  sizes="(max-width: 1024px) 90vw, 640px"
                  alt="Dual-monitor purple-lit editing workstation at Clipzo Studio"
                  loading="lazy"
                  width={960}
                  height={430}
                  className="h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
                />
              </motion.div>

              {/* Layer 2: 0.6x Midground Concert / Stage Reel */}
              <motion.div
                style={{ y: layerMidY }}
                className="absolute left-3 sm:left-6 bottom-4 sm:bottom-5 w-[55%] h-[54%] overflow-hidden rounded-xl border border-white/22 shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
              >
                <OptimizedPicture
                  src="/assets/aistudio/need_a_graphic_designer_poster_free_download_e9fafbba.jpg"
                  alt="Creative director and visual design workstation with neon purple studio glow"
                  loading="lazy"
                  width={560}
                  height={400}
                  className="h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                />
              </motion.div>

              {/* Layer 3: 1.0x Foreground Director Craft */}
              <motion.div
                style={{ y: layerFastY }}
                className="absolute right-3 sm:right-6 bottom-3 sm:bottom-4 w-[43%] h-[58%] overflow-hidden rounded-xl border border-white/25 shadow-[0_28px_64px_rgba(0,0,0,0.72)]"
              >
                <OptimizedPicture
                  src="/assets/aistudio/image_65326295.png"
                  alt="Creator seated at studio microphone and editing desk"
                  loading="lazy"
                  width={702}
                  height={687}
                  className="h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
