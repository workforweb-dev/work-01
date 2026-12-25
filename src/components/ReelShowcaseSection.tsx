import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { REEL_CATEGORIES, ReelCategory, ReelItem } from '../data/reels';
import {
  computeCarouselScrollTarget,
  resolveReelPlaybackState,
  toggleReelAudioId,
} from '../utils/portfolio';
import { studioAudio } from '../utils/ambientAudio';
import { OptimizedPicture, toWebpPath } from './OptimizedPicture';
import { SplitHeading } from './SplitHeading';

interface ReelShowcaseSectionProps {
  onSelectReel?: (reel: ReelItem) => void;
}

interface CategoryCarouselProps {
  category: ReelCategory;
  unmutedReelId: string | null;
  activeVideoId: string | null;
  isTabHidden: boolean;
  onVideoVisibleChange: (reelId: string, visible: boolean) => void;
  onToggleAudio: (reel: ReelItem) => void;
}

function ReelCard({
  reel,
  isPlaying,
  isUnmuted,
  categoryInView,
  isActiveVideo,
  isTabHidden,
  onVideoVisibleChange,
  onStartPlay,
  onTogglePlay,
  onToggleAudio,
}: {
  reel: ReelItem;
  isPlaying: boolean;
  isUnmuted: boolean;
  categoryInView: boolean;
  isActiveVideo: boolean;
  isTabHidden: boolean;
  onVideoVisibleChange: (reelId: string, visible: boolean) => void;
  onStartPlay: (id: string) => void;
  onTogglePlay: (id: string) => void;
  onToggleAudio: (reel: ReelItem) => void;
}) {
  const [imgError, setImgError] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [embedError, setEmbedError] = useState(false);
  const [mediaStarted, setMediaStarted] = useState(false);
  const [cardInView, setCardInView] = useState(false);
  const cardRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setVideoError(false);
    setMediaStarted(false);
  }, [reel.videoSrc]);

  useEffect(() => {
    setEmbedError(false);
    setMediaStarted(false);
  }, [reel.embedSrc]);

  useEffect(() => {
    if (!reel.videoSrc && !reel.embedSrc) return;
    const node = cardRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setCardInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setCardInView(entry.isIntersecting);
          if (reel.videoSrc) {
            onVideoVisibleChange(reel.id, entry.isIntersecting);
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (reel.videoSrc) {
        onVideoVisibleChange(reel.id, false);
      }
    };
  }, [reel.id, reel.videoSrc, reel.embedSrc, onVideoVisibleChange]);

  const {
    isWaitingForMediaStart,
    shouldMountVideo,
    shouldMountEmbed,
    shouldPlayVideo,
  } = resolveReelPlaybackState({
    hasVideoSrc: Boolean(reel.videoSrc),
    hasEmbedSrc: Boolean(reel.embedSrc),
    blurThumbnail: Boolean(reel.blurThumbnail),
    videoError,
    embedError,
    mediaStarted,
    isPlaying,
    isActiveVideo,
    categoryInView,
    cardInView,
    isTabHidden,
  });

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !shouldMountVideo) return;
    videoEl.muted = !isUnmuted;
    if (shouldPlayVideo) {
      videoEl.play().catch(() => {
        // Autoplay may be blocked by browser policy until interaction
      });
    } else {
      videoEl.pause();
    }
  }, [shouldPlayVideo, shouldMountVideo, isUnmuted]);

  const posterSrc = toWebpPath(reel.imageSrc) ?? reel.imageSrc;

  return (
    <article
      ref={cardRef}
      data-testid={`reel-card-${reel.id}`}
      data-playing={shouldMountVideo ? (shouldPlayVideo ? 'true' : 'false') : isPlaying && !isWaitingForMediaStart ? 'true' : 'false'}
      className="group relative shrink-0 snap-start w-[184px] sm:w-[216px] rounded-2xl overflow-hidden border border-white/20 bg-zinc-950/70 transition-transform duration-200 hover:-translate-y-1 hover:border-white/35"
      style={{ aspectRatio: '9 / 16' }}
    >
      {/* Embedded Video / Iframe Embed (mounted only when scrolled into view) or WebP Still */}
      {shouldMountVideo ? (
        <video
          ref={videoRef}
          src={reel.videoSrc}
          poster={posterSrc}
          playsInline
          loop
          muted={!isUnmuted}
          autoPlay={shouldPlayVideo}
          preload="none"
          onError={() => setVideoError(true)}
          aria-label={`${reel.title} — ${reel.client}`}
          className={`h-full w-full object-cover ${reel.cropPosition}`}
        />
      ) : shouldMountEmbed ? (
        <iframe
          src={reel.embedSrc}
          title={`${reel.title} — ${reel.client}`}
          loading="lazy"
          allow="autoplay; fullscreen; picture-in-picture"
          referrerPolicy="no-referrer"
          onError={() => setEmbedError(true)}
          className="relative z-10 h-full w-full border-0 bg-black"
        />
      ) : !imgError ? (
        <OptimizedPicture
          src={reel.imageSrc}
          alt={`${reel.title} — ${reel.client}`}
          width={216}
          height={384}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover ${reel.cropPosition} transition-transform duration-[4000ms] ease-out ${
            reel.blurThumbnail
              ? 'blur-md scale-110'
              : isPlaying
                ? 'scale-105'
                : 'scale-100'
          }`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-violet-950/60 via-zinc-950 to-black p-4 text-center">
          <span className="font-serif italic text-base text-violet-200">{reel.title}</span>
          <span className="mt-1 text-xs text-zinc-400">{reel.client}</span>
        </div>
      )}

      {!shouldMountEmbed && (
        <>
          {/* Measured Contrast Scrim */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${reel.accentOverlay}`}
          />

          {/* Top Controls Row */}
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-end gap-2 z-20">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleAudio(reel);
              }}
              aria-label={isUnmuted ? `Mute audio for ${reel.title}` : `Unmute audio for ${reel.title}`}
              aria-pressed={isUnmuted}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                isUnmuted
                  ? 'glass-btn border-white/45 text-white'
                  : 'glass-btn-subtle text-zinc-100 hover:bg-white/[0.2] hover:text-white'
              }`}
            >
              {isUnmuted ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>

          {/* Center Play / Pause Button */}
          <button
            type="button"
            onClick={() => {
              if (isWaitingForMediaStart) {
                setMediaStarted(true);
                onStartPlay(reel.id);
                return;
              }
              onTogglePlay(reel.id);
            }}
            aria-pressed={!(isWaitingForMediaStart || !isPlaying)}
            aria-label={
              isWaitingForMediaStart || !isPlaying
                ? `Play preview of ${reel.title}`
                : `Pause preview of ${reel.title}`
            }
            className="absolute inset-0 z-10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60 cursor-pointer"
          >
            <span
              className={`glass-btn-subtle flex h-11 w-11 items-center justify-center rounded-full text-white transition-opacity duration-200 ${
                isWaitingForMediaStart || !isPlaying
                  ? 'opacity-100'
                  : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
              }`}
            >
              {isWaitingForMediaStart || !isPlaying ? (
                <Play className="w-4 h-4 ml-0.5" />
              ) : (
                <Pause className="w-4 h-4" />
              )}
            </span>
          </button>
        </>
      )}
    </article>
  );
}

function CategoryCarousel({
  category,
  unmutedReelId,
  activeVideoId,
  isTabHidden,
  onVideoVisibleChange,
  onToggleAudio,
}: CategoryCarouselProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [pausedMap, setPausedMap] = useState<Record<string, boolean>>({});
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragScrollLeftRef = useRef(0);

  // IntersectionObserver autoplay coordination per category panel
  useEffect(() => {
    const node = panelRef.current;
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
      { threshold: 0.1 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleStepScroll = (direction: 'prev' | 'next') => {
    const track = trackRef.current;
    if (!track) return;
    const nextLeft = computeCarouselScrollTarget({
      currentScrollLeft: track.scrollLeft,
      maxScrollLeft: track.scrollWidth - track.clientWidth,
      direction,
      stepPx: 440,
    });
    track.scrollTo({ left: nextLeft, behavior: 'smooth' });
  };

  const handleStartPlay = (reelId: string) => {
    setPausedMap((prev) => (prev[reelId] ? { ...prev, [reelId]: false } : prev));
  };

  const handleTogglePlay = (reelId: string) => {
    setPausedMap((prev) => ({
      ...prev,
      [reelId]: !prev[reelId],
    }));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const track = trackRef.current;
    if (!track) return;
    isDraggingRef.current = true;
    dragStartXRef.current = e.pageX - track.offsetLeft;
    dragScrollLeftRef.current = track.scrollLeft;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const track = trackRef.current;
    if (!track) return;
    const x = e.pageX - track.offsetLeft;
    const walk = (x - dragStartXRef.current) * 1.25;
    track.scrollLeft = dragScrollLeftRef.current - walk;
  };

  const stopDragging = () => {
    isDraggingRef.current = false;
  };

  return (
    <div ref={panelRef} className="cv-panel glass-panel p-5 sm:p-7">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
        <div>
          <div className="text-xs font-medium text-violet-300/90 mb-1">
            {category.badgeText}
          </div>
          <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
            {category.title}
          </h3>
          <p className="mt-1 text-sm text-zinc-400 max-w-2xl">{category.subtitle}</p>
        </div>

        {/* Next / Prev Arrow Controls */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => handleStepScroll('prev')}
            aria-label={`Scroll ${category.title} reels left`}
            className="glass-btn-subtle flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/[0.18] hover:border-white/32 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => handleStepScroll('next')}
            aria-label={`Scroll ${category.title} reels right`}
            className="glass-btn-subtle flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/[0.18] hover:border-white/32 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Horizontal Snap-Scroll Track */}
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerLeave={stopDragging}
        className="scrollbar-none flex gap-3.5 sm:gap-4 overflow-x-auto snap-x snap-mandatory pb-1 cursor-grab active:cursor-grabbing"
      >
        {category.reels.map((reel) => {
          const isExplicitlyPaused = Boolean(pausedMap[reel.id]);
          const isPlaying = inView && !isExplicitlyPaused;
          const isUnmuted = unmutedReelId === reel.id;
          return (
            <ReelCard
              key={reel.id}
              reel={reel}
              isPlaying={isPlaying}
              isUnmuted={isUnmuted}
              categoryInView={inView}
              isActiveVideo={activeVideoId === reel.id}
              isTabHidden={isTabHidden}
              onVideoVisibleChange={onVideoVisibleChange}
              onStartPlay={handleStartPlay}
              onTogglePlay={handleTogglePlay}
              onToggleAudio={onToggleAudio}
            />
          );
        })}
      </div>
    </div>
  );
}

export function ReelShowcaseSection(_props: ReelShowcaseSectionProps) {
  const [unmutedReelId, setUnmutedReelId] = useState<string | null>(null);
  const [activeJumpId, setActiveJumpId] = useState<string>(REEL_CATEGORIES[0].id);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );
  const visibleVideoIdsRef = useRef<Set<string>>(new Set());
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  useEffect(() => {
    const handleVisibility = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      studioAudio.stop();
    };
  }, []);

  const handleVideoVisibleChange = useCallback((reelId: string, visible: boolean) => {
    const set = visibleVideoIdsRef.current;
    if (visible) {
      set.add(reelId);
    } else {
      set.delete(reelId);
    }
    const nextActive = set.values().next().value ?? null;
    setActiveVideoId((prev) => (prev === nextActive ? prev : nextActive));
  }, []);

  const handleToggleAudio = (reel: ReelItem) => {
    setUnmutedReelId((current) => {
      const next = toggleReelAudioId(current, reel.id);
      if (next) {
        studioAudio.start(reel.id, reel.audioTempoBpm);
      } else {
        studioAudio.stop();
      }
      return next;
    });
  };

  const handleJumpCategory = (categoryId: string) => {
    setActiveJumpId(categoryId);
    const el = document.getElementById(`reel-cat-${categoryId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="portfolio"
      data-section="portfolio"
      aria-labelledby="portfolio-heading"
      className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 scroll-mt-24"
    >
      <div className="mx-auto max-w-6xl 2xl:max-w-[1320px] min-[2200px]:max-w-[1440px]">
        {/* Section Header */}
        <div className="flex flex-col gap-5 mb-8 sm:mb-10">
          <div>
            <p className="text-xs font-medium tracking-widest text-violet-300 uppercase mb-2">
              Selected Productions
            </p>
            <SplitHeading
              as="h2"
              id="portfolio-heading"
              className="gradient-text text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-balance"
            >
              Curated Reel{' '}
              <span className="font-serif italic font-semibold">Showcase</span>
            </SplitHeading>
          </div>

          {/* Interactive Category Quick-Jump Tabs */}
          <div
            role="navigation"
            aria-label="Reel Categories"
            className="scrollbar-none flex items-center md:flex-wrap gap-2 overflow-x-auto pb-1"
          >
            {REEL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleJumpCategory(cat.id)}
                className={`h-10 px-4 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                  activeJumpId === cat.id
                    ? 'glass-btn border-white/40 text-white'
                    : 'glass-btn-subtle text-zinc-200 hover:bg-white/[0.18] hover:text-white'
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>
        </div>

        {/* 6 Distinct Category Panels */}
        <div className="flex flex-col gap-6 sm:gap-8">
          {REEL_CATEGORIES.map((category) => (
            <div key={category.id} id={`reel-cat-${category.id}`} className="scroll-mt-24">
              <CategoryCarousel
                category={category}
                unmutedReelId={unmutedReelId}
                activeVideoId={activeVideoId}
                isTabHidden={isTabHidden}
                onVideoVisibleChange={handleVideoVisibleChange}
                onToggleAudio={handleToggleAudio}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
