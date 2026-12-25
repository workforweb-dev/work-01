import React, { Component, ReactNode, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { CustomCursor } from './components/CustomCursor';
import { HeroSection } from './components/HeroSection';
import { IntroOverlay } from './components/IntroOverlay';
import { LiveNeonWallpaper } from './components/LiveNeonWallpaper';
import { Navigation, AppRoute } from './components/Navigation';
import { ParallaxStorySection } from './components/ParallaxStorySection';
import { SplitHeading } from './components/SplitHeading';
import { StatsSection } from './components/StatsSection';
import { TeamFeaturesSection } from './components/TeamFeaturesSection';
import { ReelItem } from './data/reels';
import { readBrowserDeviceProfile } from './utils/devicePerformance';
import { lazyWithRetry } from './utils/lazyWithRetry';
import { MOTION_EASING } from './utils/motionSystem';
import {
  resolveActiveSection,
  SectionId,
  SectionVisibilityEntry,
  smoothScrollToElement,
} from './utils/portfolio';

const ReelShowcaseSection = lazyWithRetry(() =>
  import('./components/ReelShowcaseSection').then((m) => ({ default: m.ReelShowcaseSection }))
);
const InfiniteFlowGallery = lazyWithRetry(() =>
  import('./components/InfiniteFlowGallery').then((m) => ({ default: m.InfiniteFlowGallery }))
);
const AboutVisionSection = lazyWithRetry(() =>
  import('./components/AboutVisionSection').then((m) => ({ default: m.AboutVisionSection }))
);
const DesignTickersSection = lazyWithRetry(() =>
  import('./components/DesignTickersSection').then((m) => ({ default: m.DesignTickersSection }))
);
const FinalIDCardSection = lazyWithRetry(() =>
  import('./components/FinalIDCardSection').then((m) => ({ default: m.FinalIDCardSection }))
);
const ContactFooterSection = lazyWithRetry(() =>
  import('./components/ContactFooterSection').then((m) => ({ default: m.ContactFooterSection }))
);

const StudioDashboardSection = lazyWithRetry(() =>
  import('./components/StudioDashboardSection').then((m) => ({
    default: m.StudioDashboardSection,
  }))
);
const TiltShowcaseSection = lazyWithRetry(() =>
  import('./components/TiltShowcaseSection').then((m) => ({ default: m.TiltShowcaseSection }))
);
const ProjectChoreographySection = lazyWithRetry(() =>
  import('./components/ProjectChoreographySection').then((m) => ({
    default: m.ProjectChoreographySection,
  }))
);

const ReelLightboxModal = lazyWithRetry(() =>
  import('./components/ReelLightboxModal').then((m) => ({ default: m.ReelLightboxModal }))
);
const BookingModal = lazyWithRetry(() =>
  import('./components/BookingModal').then((m) => ({ default: m.BookingModal }))
);

interface SectionErrorBoundaryProps {
  children: ReactNode;
}

interface SectionErrorBoundaryState {
  hasError: boolean;
}

class SectionErrorBoundary extends Component<
  SectionErrorBoundaryProps,
  SectionErrorBoundaryState
> {
  state: SectionErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SectionErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="py-16 px-4 text-center">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="glass-btn-subtle inline-flex items-center rounded-full px-5 py-2.5 text-sm font-medium text-white hover:bg-white/[0.16] cursor-pointer"
          >
            Reload section
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const TRACKED_SECTIONS: SectionId[] = ['top', 'portfolio', 'vision', 'contact'];

export default function App() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>('home');
  const [activeSection, setActiveSection] = useState<SectionId>('top');
  const [selectedReel, setSelectedReel] = useState<ReelItem | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [wipeKey, setWipeKey] = useState(0);
  const [isWiping, setIsWiping] = useState(false);

  const visibilityMapRef = useRef<Record<SectionId, SectionVisibilityEntry>>({
    top: { id: 'top', ratio: 1, top: 0 },
    portfolio: { id: 'portfolio', ratio: 0, top: 1000 },
    vision: { id: 'vision', ratio: 0, top: 2000 },
    contact: { id: 'contact', ratio: 0, top: 3000 },
  });
  const rafIdRef = useRef<number | null>(null);
  const pendingScrollSectionRef = useRef<SectionId | null>(null);

  // Sync adaptive low-end hardware tuning class (html.perf-lite) cleanly
  useEffect(() => {
    const syncPerfClass = () => {
      const profile = readBrowserDeviceProfile();
      document.documentElement.classList.toggle('perf-lite', profile.useLiteGlassBlur);
    };
    syncPerfClass();
    window.addEventListener('resize', syncPerfClass, { passive: true });
    return () => {
      window.removeEventListener('resize', syncPerfClass);
    };
  }, []);

  // Frame-throttled IntersectionObserver scroll-spy
  useEffect(() => {
    if (activeRoute !== 'home' || typeof IntersectionObserver === 'undefined') return;

    const scheduleUpdate = () => {
      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = null;
        const next = resolveActiveSection(Object.values(visibilityMapRef.current), 'top');
        setActiveSection(next);
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.getAttribute('data-section') as SectionId | null;
          if (!id) continue;
          visibilityMapRef.current[id] = {
            id,
            ratio: entry.isIntersecting ? entry.intersectionRatio : 0,
            top: entry.boundingClientRect.top,
          };
        }
        scheduleUpdate();
      },
      {
        threshold: [0, 0.15, 0.35, 0.6, 0.85],
        rootMargin: '-12% 0px -28% 0px',
      }
    );

    const observeSections = () => {
      observer.disconnect();
      for (const id of TRACKED_SECTIONS) {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      }
    };

    observeSections();
    // Re-attach once lazy-loaded sections replace suspense fallbacks
    const rescanTimer = window.setTimeout(observeSections, 600);

    return () => {
      window.clearTimeout(rescanTimer);
      observer.disconnect();
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [activeRoute]);

  const triggerPageWipe = useCallback((nextRoute: AppRoute, targetSection?: SectionId) => {
    setIsWiping(true);
    setWipeKey((k) => k + 1);
    pendingScrollSectionRef.current = targetSection ?? null;

    window.setTimeout(() => {
      setActiveRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }, 320);

    window.setTimeout(() => {
      setIsWiping(false);
      if (pendingScrollSectionRef.current) {
        const el = document.getElementById(pendingScrollSectionRef.current);
        pendingScrollSectionRef.current = null;
        if (el) {
          smoothScrollToElement(el);
        }
      }
    }, 700);
  }, []);

  const handleNavigateSection = useCallback(
    (section: SectionId) => {
      setActiveSection(section);
      if (activeRoute !== 'home') {
        triggerPageWipe('home', section);
        return;
      }
      const el = document.getElementById(section);
      if (el) {
        smoothScrollToElement(el);
      }
    },
    [activeRoute, triggerPageWipe]
  );

  const handleSwitchRoute = useCallback(
    (route: AppRoute) => {
      if (route === activeRoute) return;
      triggerPageWipe(route);
    },
    [activeRoute, triggerPageWipe]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="clipzo-app-shell relative min-h-screen min-h-dvh bg-transparent text-white overflow-x-clip">
        <IntroOverlay />
        <CustomCursor />
        <LiveNeonWallpaper />

        {/* 700ms Left-to-Right Colored Panel Wipe Transition Overlay */}
        <AnimatePresence>
          {isWiping && (
            <motion.div
              key={wipeKey}
              data-testid="page-transition-panel"
              aria-hidden="true"
              initial={{ x: '-100%' }}
              animate={{ x: ['-100%', '0%', '100%'] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: MOTION_EASING.easeOut }}
              className="fixed inset-0 z-[75] pointer-events-none bg-gradient-to-r from-violet-950 via-violet-700 to-black border-r border-violet-300/30"
            />
          )}
        </AnimatePresence>

        <Navigation
          activeRoute={activeRoute}
          activeSection={activeSection}
          onNavigateSection={handleNavigateSection}
          onSwitchRoute={handleSwitchRoute}
          onOpenBooking={() => setBookingOpen(true)}
        />

        <AnimatePresence initial={false} mode="wait">
          {activeRoute === 'home' ? (
            <motion.div
              key="route-home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: MOTION_EASING.easeOut }}
              className="relative z-10"
            >
              <main>
                <HeroSection onCheckPortfolio={() => handleNavigateSection('portfolio')} />

                <StatsSection />

                <ParallaxStorySection />

                <Suspense
                  fallback={
                    <div
                      id="portfolio"
                      data-section="portfolio"
                      className="min-h-[900px] py-14 sm:py-20"
                    />
                  }
                >
                  <ReelShowcaseSection onSelectReel={(reel) => setSelectedReel(reel)} />
                </Suspense>

                <SectionErrorBoundary>
                  <TeamFeaturesSection />
                </SectionErrorBoundary>

                <Suspense fallback={<div className="min-h-[680px] py-16 sm:py-24" />}>
                  <InfiniteFlowGallery />
                </Suspense>

                <Suspense
                  fallback={
                    <div
                      id="vision"
                      data-section="vision"
                      className="min-h-[620px] py-14 sm:py-20"
                    />
                  }
                >
                  <AboutVisionSection />
                </Suspense>

                <Suspense fallback={<div className="min-h-[320px] py-12 sm:py-16" />}>
                  <DesignTickersSection />
                </Suspense>

                <Suspense fallback={<div className="min-h-[820px] pb-24 sm:pb-16" />}>
                  <FinalIDCardSection onWorkTogether={() => handleNavigateSection('contact')} />
                </Suspense>
              </main>

              <Suspense
                fallback={
                  <div id="contact" data-section="contact" className="min-h-[520px] pt-14 sm:pt-20" />
                }
              >
                <ContactFooterSection onNavigate={handleNavigateSection} />
              </Suspense>
            </motion.div>
          ) : (
            <motion.div
              key="route-studio"
              data-testid="studio-hub-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: MOTION_EASING.easeOut }}
              className="relative z-10 pt-24 sm:pt-28"
            >
              <main>
                <div className="mx-auto max-w-6xl 2xl:max-w-[1320px] min-[2200px]:max-w-[1440px] px-4 sm:px-6 lg:px-8 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium tracking-widest text-violet-300 uppercase">
                      Studio Hub · Client Workspace
                    </p>
                    <SplitHeading
                      as="h1"
                      className="mt-1 text-3xl sm:text-4xl font-semibold tracking-tight text-white"
                    >
                      Production Control &amp;{' '}
                      <span className="font-serif italic text-violet-300">Retainer Tiers</span>
                    </SplitHeading>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSwitchRoute('home')}
                    className="glass-btn-subtle inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium text-white hover:bg-white/[0.18] cursor-pointer self-start sm:self-auto"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Agency Home</span>
                  </button>
                </div>

                <Suspense fallback={<div className="min-h-[1200px]" />}>
                  <StudioDashboardSection />
                  <TiltShowcaseSection onBookPackage={() => setBookingOpen(true)} />
                  <ProjectChoreographySection onSelectReel={(reel) => setSelectedReel(reel)} />
                </Suspense>
              </main>

              <Suspense fallback={<div className="min-h-[520px]" />}>
                <ContactFooterSection onNavigate={handleNavigateSection} />
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>

        {selectedReel && (
          <Suspense fallback={null}>
            <ReelLightboxModal
              reel={selectedReel}
              onClose={() => setSelectedReel(null)}
              onBookSimilar={() => setBookingOpen(true)}
            />
          </Suspense>
        )}

        {bookingOpen && (
          <Suspense fallback={null}>
            <BookingModal open={bookingOpen} onClose={() => setBookingOpen(false)} />
          </Suspense>
        )}
      </div>
    </MotionConfig>
  );
}
