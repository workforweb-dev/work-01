import React, { useEffect, useState } from 'react';
import { readBrowserDeviceProfile } from '../utils/devicePerformance';
import { OptimizedPicture } from './OptimizedPicture';

const MOBILE_MEDIA_QUERY = '(max-width: 639px)';
const MOBILE_WAVE_IMAGE_SRC = '/assets/aistudio/Luminous_Purple_Energy_Wave_312b2142.png';
const DESKTOP_WAVE_IMAGE_SRC =
  '/assets/aistudio/ChatGPT_Image_Dec_11__2026__10_03_40_PM_5070e6e2.png';

export function LiveNeonWallpaper() {
  const [reducedMotionActive, setReducedMotionActive] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia(MOBILE_MEDIA_QUERY).matches : false
  );
  const [layerMode, setLayerMode] = useState<'full' | 'single'>(() =>
    readBrowserDeviceProfile().wallpaperLayerMode
  );

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia(MOBILE_MEDIA_QUERY);

    const syncDeviceState = () => {
      setReducedMotionActive(motionQuery.matches);
      setIsMobileViewport(mobileQuery.matches);
      setLayerMode(readBrowserDeviceProfile().wallpaperLayerMode);
    };

    syncDeviceState();

    const handleVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };

    motionQuery.addEventListener('change', syncDeviceState);
    mobileQuery.addEventListener('change', syncDeviceState);
    window.addEventListener('resize', syncDeviceState, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      motionQuery.removeEventListener('change', syncDeviceState);
      mobileQuery.removeEventListener('change', syncDeviceState);
      window.removeEventListener('resize', syncDeviceState);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const showSecondaryLayers = layerMode === 'full' && !reducedMotionActive;

  return (
    <div
      aria-hidden="true"
      data-testid="live-neon-wallpaper"
      data-mode={isMobileViewport ? 'mobile-image' : 'desktop-image'}
      data-reduced-motion={reducedMotionActive ? 'true' : 'false'}
      data-layer-mode={showSecondaryLayers ? 'full' : 'single'}
      className={`fixed inset-0 z-0 pointer-events-none overflow-hidden select-none bg-[#000000] ${
        isTabHidden ? 'wallpaper-paused' : ''
      }`}
    >
      {isMobileViewport ? (
        <div
          data-testid="mobile-image-live-wallpaper"
          className="absolute inset-0 flex items-center justify-center overflow-hidden bg-[#000000]"
        >
          <OptimizedPicture
            src={MOBILE_WAVE_IMAGE_SRC}
            alt=""
            width={1080}
            height={1920}
            draggable={false}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="mobile-wave-img mobile-live-wave-base pointer-events-none select-none"
          />
          {showSecondaryLayers && (
            <>
              <OptimizedPicture
                src={MOBILE_WAVE_IMAGE_SRC}
                alt=""
                width={1080}
                height={1920}
                draggable={false}
                loading="eager"
                decoding="async"
                aria-hidden="true"
                className="mobile-wave-img mobile-live-wave-aura absolute pointer-events-none select-none"
              />
              <OptimizedPicture
                src={MOBILE_WAVE_IMAGE_SRC}
                alt=""
                width={1080}
                height={1920}
                draggable={false}
                loading="eager"
                decoding="async"
                aria-hidden="true"
                className="mobile-wave-img mobile-live-wave-surge absolute pointer-events-none select-none"
              />
            </>
          )}
          <div
            aria-hidden="true"
            data-testid="mobile-wallpaper-dark-layer"
            className="pointer-events-none absolute inset-0 bg-black/45"
          />
        </div>
      ) : (
        <div
          data-testid="desktop-image-live-wallpaper"
          className="absolute inset-0 flex items-center justify-center overflow-hidden bg-[#000000]"
        >
          <OptimizedPicture
            src={DESKTOP_WAVE_IMAGE_SRC}
            alt=""
            width={1920}
            height={1080}
            draggable={false}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="desktop-wave-img desktop-live-wave-base pointer-events-none select-none"
          />
          {showSecondaryLayers && (
            <>
              <OptimizedPicture
                src={DESKTOP_WAVE_IMAGE_SRC}
                alt=""
                width={1920}
                height={1080}
                draggable={false}
                loading="eager"
                decoding="async"
                aria-hidden="true"
                className="desktop-wave-img desktop-live-wave-aura absolute pointer-events-none select-none"
              />
              <OptimizedPicture
                src={DESKTOP_WAVE_IMAGE_SRC}
                alt=""
                width={1920}
                height={1080}
                draggable={false}
                loading="eager"
                decoding="async"
                aria-hidden="true"
                className="desktop-wave-img desktop-live-wave-surge absolute pointer-events-none select-none"
              />
            </>
          )}
          <div
            aria-hidden="true"
            data-testid="desktop-wallpaper-dark-layer"
            className="pointer-events-none absolute inset-0 bg-black/35"
          />
        </div>
      )}
    </div>
  );
}
