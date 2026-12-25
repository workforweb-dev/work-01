import React, { useEffect, useRef, useState } from 'react';
import { SplitHeading } from './SplitHeading';

const ROW_ONE = [
  'Email Design',
  'Landing Pages',
  'Websites',
  'Digital Products',
  'Logos',
  'Mobile Apps',
];

const ROW_TWO = [
  'Pitch Decks',
  'UI Design',
  'Branding',
  'Prototyping',
  'Social Media',
  'Motion Systems',
];

function TickerLine({ items, direction }: { items: string[]; direction: 'left' | 'right' }) {
  return (
    <div className="marquee-pausable relative w-full overflow-hidden py-2">
      <div
        className={`flex w-max items-center gap-8 sm:gap-12 ${
          direction === 'left' ? 'ticker-track-left' : 'ticker-track-right'
        }`}
      >
        {[...items, ...items, ...items, ...items].map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center gap-8 sm:gap-12 shrink-0">
            <span className="text-xl sm:text-3xl font-semibold tracking-tight text-zinc-200 whitespace-nowrap transition-colors hover:text-violet-300">
              {label}
            </span>
            <span aria-hidden="true" className="font-serif italic text-violet-400 text-xl">
              ×
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DesignTickersSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.05, rootMargin: '120px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="tickers-heading"
      className={`cv-section py-12 sm:py-16 overflow-hidden ${inView ? '' : 'ticker-paused'}`}
    >
      <div className="mx-auto max-w-6xl 2xl:max-w-[1320px] min-[2200px]:max-w-[1440px] px-4 sm:px-6 lg:px-8 text-center mb-8">
        <p className="text-xs font-medium tracking-widest text-violet-300 uppercase mb-2">
          Full-Spectrum Studio
        </p>
        <SplitHeading
          as="h2"
          id="tickers-heading"
          className="gradient-text text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight"
        >
          All your{' '}
          <span className="font-serif italic font-semibold">design needs.</span>
        </SplitHeading>
      </div>

      <div
        className="glass-panel rounded-none border-x-0 py-4 sm:py-6"
        style={{
          maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
        }}
      >
        <TickerLine items={ROW_ONE} direction="left" />
        <TickerLine items={ROW_TWO} direction="right" />
      </div>
    </section>
  );
}
