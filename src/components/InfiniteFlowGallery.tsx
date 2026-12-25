import React, { useEffect, useRef, useState } from 'react';
import { DIAGONAL_GALLERY_COLUMNS, GalleryCard } from '../data/gallery';
import { readBrowserDeviceProfile } from '../utils/devicePerformance';
import { OptimizedPicture } from './OptimizedPicture';
import { SplitHeading } from './SplitHeading';

const ASPECT_MAP: Record<GalleryCard['aspect'], string> = {
  '4/5': '4 / 5',
  '3/4': '3 / 4',
  '1/1': '1 / 1',
  '2/3': '2 / 3',
};

function GalleryTile({ card }: { card: GalleryCard }) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-white/20 bg-zinc-950/75 shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
      style={{
        aspectRatio: ASPECT_MAP[card.aspect],
        transform: `rotate(${card.rotationDeg}deg)`,
      }}
    >
      {card.variant === 'photo' && card.imageSrc && !imgErr ? (
        <>
          <OptimizedPicture
            src={card.imageSrc}
            alt={`${card.title} — ${card.category}`}
            width={400}
            height={500}
            loading="lazy"
            decoding="async"
            onError={() => setImgErr(true)}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 bg-gradient-to-t ${card.accentGradient}`}
          />
          <div className="absolute bottom-3 left-3 right-3">
            <div className="text-[11px] font-medium text-violet-200/90">{card.category}</div>
            <div className="text-sm font-semibold text-white truncate">{card.title}</div>
          </div>
        </>
      ) : (
        <div
          className={`flex h-full w-full flex-col justify-between bg-gradient-to-br ${card.accentGradient} p-4`}
        >
          <span className="text-[11px] font-medium text-violet-300 uppercase tracking-wider">
            {card.category}
          </span>
          <div>
            {card.metric && (
              <div className="text-3xl font-bold tracking-tight text-white tabular-nums">
                {card.metric}
              </div>
            )}
            <div className="mt-1 font-serif italic text-base text-zinc-200">{card.title}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function InfiniteFlowGallery() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [maxColumns, setMaxColumns] = useState<2 | 3 | 5>(() =>
    readBrowserDeviceProfile().maxGalleryColumns
  );

  useEffect(() => {
    const syncColumns = () => {
      const next = readBrowserDeviceProfile().maxGalleryColumns;
      setMaxColumns((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('resize', syncColumns, { passive: true });
    return () => window.removeEventListener('resize', syncColumns);
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.05, rootMargin: '120px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const visibleColumns = DIAGONAL_GALLERY_COLUMNS.slice(0, maxColumns);

  return (
    <section
      ref={sectionRef}
      aria-label="Agency Visual Collage"
      className={`cv-section relative py-16 sm:py-24 overflow-hidden ${
        isVisible ? '' : 'gallery-paused'
      }`}
    >
      {/* Dual Radial Purple / Blue Light Sources (soft radial falloff without expensive 130px Gaussian blur pass) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-[6%] h-[520px] w-[520px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(167,139,250,0.22), transparent 68%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-[4%] h-[540px] w-[540px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.18), transparent 68%)' }}
      />

      <div className="mx-auto max-w-6xl 2xl:max-w-[1320px] min-[2200px]:max-w-[1440px] px-4 sm:px-6 lg:px-8 mb-8 text-center relative z-10">
        <p className="text-xs font-medium tracking-widest text-violet-300 uppercase mb-2">
          In Motion
        </p>
        <SplitHeading
          as="h2"
          className="gradient-text text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight"
        >
          Every Frame Engineered for{' '}
          <span className="font-serif italic font-semibold">Retention</span>
        </SplitHeading>
      </div>

      {/* 3D Tilted Infinite Flow Viewport */}
      <div
        className="relative mt-4 h-[460px] sm:h-[560px] lg:h-[620px] w-full overflow-hidden"
        style={{
          perspective: '1200px',
          maskImage:
            'linear-gradient(to bottom, transparent, black 14%, black 86%, transparent)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent, black 14%, black 86%, transparent)',
        }}
      >
        <div
          className="mx-auto h-full w-full max-w-[1440px] 2xl:max-w-[1680px] min-[2200px]:max-w-[1920px] px-4 sm:px-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 items-start"
          style={{
            transform: 'rotateX(19deg) rotateZ(-13deg) scale(1.14)',
            transformOrigin: '50% 50%',
            transformStyle: 'preserve-3d',
          }}
        >
          {visibleColumns.map((col) => (
            <div key={col.id} className={`${col.visibilityClass} -mt-24 sm:-mt-32 flex-col overflow-hidden`}>
              <div
                className={`flex flex-col gap-4 sm:gap-5 ${
                  col.direction === 'up' ? 'gallery-flow-up' : 'gallery-flow-down'
                }`}
                style={{ '--flow-duration': `${col.durationSec}s` } as React.CSSProperties}
              >
                {/* Duplicate set once for seamless 50% infinite loop */}
                {col.cards.map((card) => (
                  <GalleryTile key={`${card.id}-a`} card={card} />
                ))}
                {col.cards.map((card) => (
                  <GalleryTile key={`${card.id}-b`} card={card} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
