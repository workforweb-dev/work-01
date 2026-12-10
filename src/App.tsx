import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { AboutVisionSection } from './components/AboutVisionSection';
import { BenefitsSection } from './components/BenefitsSection';
import { BookingModal } from './components/BookingModal';
import { ContactFooterSection } from './components/ContactFooterSection';
import { CustomCursor } from './components/CustomCursor';
import { DesignTickersSection } from './components/DesignTickersSection';
import { HeroSection } from './components/HeroSection';
import { InfiniteFlowGallery } from './components/InfiniteFlowGallery';
import { LiveNeonWallpaper } from './components/LiveNeonWallpaper';
import { AppRoute, Navigation } from './components/Navigation';
import { ParallaxStorySection } from './components/ParallaxStorySection';
import { ProjectChoreographySection } from './components/ProjectChoreographySection';
import { ReelLightboxModal } from './components/ReelLightboxModal';
import { ReelShowcaseSection } from './components/ReelShowcaseSection';
import { ScrollReveal } from './components/ScrollReveal';
import { ServicesSection } from './components/ServicesSection';
import { StatsSection } from './components/StatsSection';
import { StudioDashboardSection } from './components/StudioDashboardSection';
import { TiltShowcaseSection } from './components/TiltShowcaseSection';
import { ReelItem } from './data/reels';
import { MOTION_EASING } from './utils/motionSystem';
import {
  resolveActiveSection,
  SectionId,
  SectionVisibilityEntry,
  smoothScrollToElement,
} from './utils/portfolio';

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

    for (const id of TRACKED_SECTIONS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => {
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
      <div className="relative min-h-screen bg-transparent text-white overflow-x-clip">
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

        <AnimatePresence mode="wait">
          {activeRoute === 'home' ? (
            <motion.div
              key="route-home"
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.35, ease: MOTION_EASING.easeOut }}
              className="relative z-10"
            >
              <main>
                <HeroSection onCheckPortfolio={() => handleNavigateSection('portfolio')} />

                <ScrollReveal>
                  <StatsSection />
                </ScrollReveal>

                <ParallaxStorySection />

                <ScrollReveal>
                  <ReelShowcaseSection onSelectReel={(reel) => setSelectedReel(reel)} />
                </ScrollReveal>

                <ScrollReveal>
                  <ServicesSection />
                </ScrollReveal>

                <ScrollReveal>
                  <InfiniteFlowGallery />
                </ScrollReveal>

                <ScrollReveal>
                  <BenefitsSection onBookCall={() => setBookingOpen(true)} />
                </ScrollReveal>

                <ScrollReveal>
                  <AboutVisionSection />
                </ScrollReveal>

                <ScrollReveal>
                  <DesignTickersSection />
                </ScrollReveal>
              </main>

              <ContactFooterSection onNavigate={handleNavigateSection} />
            </motion.div>
          ) : (
            <motion.div
              key="route-studio"
              data-testid="studio-hub-view"
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.35, ease: MOTION_EASING.easeOut }}
              className="relative z-10 pt-24 sm:pt-28"
            >
              <main>
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium tracking-widest text-violet-300 uppercase">
                      Studio Hub · Client Workspace
                    </p>
                    <h1 className="mt-1 text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                      Production Control &amp;{' '}
                      <span className="font-serif italic text-violet-300">Retainer Tiers</span>
                    </h1>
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

                <StudioDashboardSection />
                <TiltShowcaseSection onBookPackage={() => setBookingOpen(true)} />
                <ProjectChoreographySection onSelectReel={(reel) => setSelectedReel(reel)} />
              </main>

              <ContactFooterSection onNavigate={handleNavigateSection} />
            </motion.div>
          )}
        </AnimatePresence>

        <ReelLightboxModal
          reel={selectedReel}
          onClose={() => setSelectedReel(null)}
          onBookSimilar={() => setBookingOpen(true)}
        />

        <BookingModal open={bookingOpen} onClose={() => setBookingOpen(false)} />
      </div>
    </MotionConfig>
  );
}
