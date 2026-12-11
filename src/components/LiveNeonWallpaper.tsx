import React, { useEffect, useState } from 'react';

const MOBILE_MEDIA_QUERY = '(max-width: 639px)';
const MOBILE_WAVE_IMAGE_SRC = '/assets/aistudio/Luminous_Purple_Energy_Wave_312b2142.png';
const DESKTOP_WAVE_IMAGE_SRC =
  '/assets/aistudio/ChatGPT_Image_Dec_11__2026__10_03_40_PM_5070e6e2.png';

export function LiveNeonWallpaper() {
  const [reducedMotionActive, setReducedMotionActive] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia(MOBILE_MEDIA_QUERY).matches : false
  );

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia(MOBILE_MEDIA_QUERY);

    setReducedMotionActive(motionQuery.matches);
    setIsMobileViewport(mobileQuery.matches);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      setReducedMotionActive(e.matches);
    };

    const handleMobileChange = (e: MediaQueryListEvent) => {
      setIsMobileViewport(e.matches);
    };

    motionQuery.addEventListener('change', handleMotionChange);
    mobileQuery.addEventListener('change', handleMobileChange);

    return () => {
      motionQuery.removeEventListener('change', handleMotionChange);
      mobileQuery.removeEventListener('change', handleMobileChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-testid="live-neon-wallpaper"
      data-mode={isMobileViewport ? 'mobile-image' : 'desktop-image'}
      data-reduced-motion={reducedMotionActive ? 'true' : 'false'}
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none bg-[#000000]"
    >
      {/* Mobile-Only (<640px) Live Wallpaper Driven by Exact Portrait Wave Image + Dark Layer */}
      <div
        data-testid="mobile-image-live-wallpaper"
        className="sm:hidden absolute inset-0 flex items-center justify-center overflow-hidden bg-[#000000]"
      >
        <img
          src={MOBILE_WAVE_IMAGE_SRC}
          alt=""
          draggable={false}
          decoding="async"
          fetchPriority="high"
          className="mobile-wave-img mobile-live-wave-base pointer-events-none select-none"
        />
        <img
          src={MOBILE_WAVE_IMAGE_SRC}
          alt=""
          draggable={false}
          decoding="async"
          aria-hidden="true"
          className="mobile-wave-img mobile-live-wave-aura absolute pointer-events-none select-none"
        />
        <img
          src={MOBILE_WAVE_IMAGE_SRC}
          alt=""
          draggable={false}
          decoding="async"
          aria-hidden="true"
          className="mobile-wave-img mobile-live-wave-surge absolute pointer-events-none select-none"
        />
        {/* Subtle dark scrim strictly for mobile wallpaper readability */}
        <div
          aria-hidden="true"
          data-testid="mobile-wallpaper-dark-layer"
          className="pointer-events-none absolute inset-0 bg-black/45"
        />
      </div>

      {/* Tablet & Desktop (>=640px) Live Wallpaper Driven by Exact Widescreen Wave Image */}
      <div
        data-testid="desktop-image-live-wallpaper"
        className="hidden sm:flex absolute inset-0 items-center justify-center overflow-hidden bg-[#000000]"
      >
        <img
          src={DESKTOP_WAVE_IMAGE_SRC}
          alt=""
          draggable={false}
          decoding="async"
          fetchPriority="high"
          className="desktop-wave-img desktop-live-wave-base pointer-events-none select-none"
        />
        <img
          src={DESKTOP_WAVE_IMAGE_SRC}
          alt=""
          draggable={false}
          decoding="async"
          aria-hidden="true"
          className="desktop-wave-img desktop-live-wave-aura absolute pointer-events-none select-none"
        />
        <img
          src={DESKTOP_WAVE_IMAGE_SRC}
          alt=""
          draggable={false}
          decoding="async"
          aria-hidden="true"
          className="desktop-wave-img desktop-live-wave-surge absolute pointer-events-none select-none"
        />
        {/* Subtle dark scrim strictly for tablet/desktop wallpaper readability */}
        <div
          aria-hidden="true"
          data-testid="desktop-wallpaper-dark-layer"
          className="pointer-events-none absolute inset-0 bg-black/35"
        />
      </div>
    </div>
  );
}
