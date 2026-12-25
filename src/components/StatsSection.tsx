import React, { useEffect, useRef, useState } from 'react';
import { interpolateCounterValue, MOTION_DURATIONS } from '../utils/motionSystem';
import { SplitHeading } from './SplitHeading';

interface StatCardItem {
  target: number;
  suffix: string;
  label: string;
  detail: string;
  barPercent: number;
}

const STATS: StatCardItem[] = [
  {
    target: 3,
    suffix: '+',
    label: 'Years of Experience',
    detail: 'Commercial & studio craft',
    barPercent: 86,
  },
  {
    target: 38,
    suffix: 'M+',
    label: 'Cumulative Reach',
    detail: 'Organic & paid reel views',
    barPercent: 95,
  },
  {
    target: 31,
    suffix: '+',
    label: 'Brands Onboarded',
    detail: 'Startups & luxury showrooms',
    barPercent: 88,
  },
  {
    target: 1,
    suffix: 'K+',
    label: 'Assets Delivered',
    detail: 'Reels, films & brand systems',
    barPercent: 92,
  },
];

export function StatsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const countSpanRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      STATS.forEach((stat, idx) => {
        const span = countSpanRefs.current[idx];
        if (span) span.textContent = String(stat.target);
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      STATS.forEach((stat, idx) => {
        const span = countSpanRefs.current[idx];
        if (span) span.textContent = String(stat.target);
      });
      return;
    }

    const startTime = performance.now();
    const lastValues = STATS.map(() => -1);
    let rafId: number | null = null;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / MOTION_DURATIONS.counterMs);

      for (let i = 0; i < STATS.length; i++) {
        const nextValue = interpolateCounterValue(STATS[i].target, progress);
        if (nextValue !== lastValues[i]) {
          lastValues[i] = nextValue;
          const span = countSpanRefs.current[i];
          if (span) {
            span.textContent = String(nextValue);
          }
        }
      }

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [inView]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="stats-heading"
      data-testid="stats-section"
      className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl 2xl:max-w-[1320px] min-[2200px]:max-w-[1440px] space-y-6 sm:space-y-8">
        <div className="text-center mb-8 sm:mb-10">
          <SplitHeading
            as="h2"
            id="stats-heading"
            className="gradient-text text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-balance"
          >
            Turning Brands into{' '}
            <span className="font-serif italic font-semibold">Experience</span>
          </SplitHeading>
        </div>

        {/* 4 Counter Cards with Animated Progress Bars */}
        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {STATS.map((stat, idx) => (
            <div
              key={stat.label}
              className="glass-card rounded-3xl p-4 sm:p-6 flex flex-col justify-between transition-colors duration-200 hover:border-white/30"
            >
              <div className="text-3xl sm:text-4xl font-bold tracking-tight text-white tabular-nums">
                <span
                  ref={(el) => {
                    countSpanRefs.current[idx] = el;
                  }}
                >
                  0
                </span>
                {stat.suffix}
              </div>
              <div className="mt-3">
                <div className="text-sm sm:text-base font-semibold text-zinc-100">{stat.label}</div>
                <div className="mt-0.5 text-xs text-zinc-400">{stat.detail}</div>

                {/* Left-to-Right Animated Progress Fill */}
                <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-300 transition-transform duration-[1500ms] ease-[cubic-bezier(0.22,1,0.36,1)] origin-left"
                    style={{
                      transform: `scaleX(${inView ? stat.barPercent / 100 : 0})`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
