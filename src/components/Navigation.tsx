import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Briefcase, House, Mail, User } from 'lucide-react';
import { MOTION_EASING, resolveNavbarVisibility } from '../utils/motionSystem';
import { NAV_ITEMS, SectionId, getNavIndicatorIndex } from '../utils/portfolio';
import { ClipzoCircleMark, PandaAvatarMark } from './BrandMarks';
import { OptimizedPicture } from './OptimizedPicture';
import { LiquidMetalButton } from './ui/liquid-metal-button';

export type AppRoute = 'home' | 'studio';

interface NavigationProps {
  activeRoute: AppRoute;
  activeSection: SectionId;
  onNavigateSection: (section: SectionId) => void;
  onSwitchRoute: (route: AppRoute) => void;
  onOpenBooking: () => void;
}

const DOCK_ICONS: Record<SectionId, React.ComponentType<{ className?: string }>> = {
  top: House,
  portfolio: Briefcase,
  vision: User,
  contact: Mail,
};

const HEADER_LINKS: Array<{
  id: string;
  label: string;
  href: string;
  route: AppRoute;
  section?: SectionId;
}> = [
  { id: 'top', label: 'Home', href: '#top', route: 'home', section: 'top' },
  { id: 'portfolio', label: 'Portfolio', href: '#portfolio', route: 'home', section: 'portfolio' },
  { id: 'vision', label: 'About', href: '#vision', route: 'home', section: 'vision' },
  { id: 'contact', label: 'Contact Us', href: '#contact', route: 'home', section: 'contact' },
];

function MorphingHamburgerIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
      <motion.path
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        initial={false}
        animate={open ? { d: 'M5 5L19 19' } : { d: 'M4 7H20' }}
        transition={{ duration: 0.28, ease: MOTION_EASING.easeOut }}
      />
      <motion.path
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        d="M4 12H20"
        initial={false}
        animate={open ? { opacity: 0, scaleX: 0.2 } : { opacity: 1, scaleX: 1 }}
        transition={{ duration: 0.2 }}
      />
      <motion.path
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        initial={false}
        animate={open ? { d: 'M5 19L19 5' } : { d: 'M4 17H20' }}
        transition={{ duration: 0.28, ease: MOTION_EASING.easeOut }}
      />
    </svg>
  );
}

export function Navigation({
  activeRoute,
  activeSection,
  onNavigateSection,
  onSwitchRoute,
  onOpenBooking,
}: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  const prevScrollYRef = useRef(0);

  const navVisibleRef = useRef(true);

  // Auto-hide navbar on scroll down, reappear smoothly on scroll up (rAF-throttled)
  useEffect(() => {
    prevScrollYRef.current = window.scrollY;
    let rafId: number | null = null;

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const currentY = window.scrollY;
        const next = resolveNavbarVisibility({
          currentY,
          previousY: prevScrollYRef.current,
          currentlyVisible: navVisibleRef.current,
        });
        prevScrollYRef.current = currentY;
        if (next !== navVisibleRef.current) {
          navVisibleRef.current = next;
          setNavVisible(next);
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const dockActiveIndex = getNavIndicatorIndex(activeSection);
  const headerActiveIndex =
    activeRoute === 'studio'
      ? HEADER_LINKS.findIndex((item) => item.id === 'studio')
      : HEADER_LINKS.findIndex((item) => item.section === activeSection);

  const resolvedHeaderIndex = headerActiveIndex >= 0 ? headerActiveIndex : 0;

  const handleHeaderAction = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: (typeof HEADER_LINKS)[number]
  ) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (item.route === 'studio') {
      onSwitchRoute('studio');
    } else if (item.section) {
      onNavigateSection(item.section);
    }
  };

  const handleDockClick = (e: React.MouseEvent<HTMLAnchorElement>, section: SectionId) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigateSection(section);
  };

  const showTopChrome = navVisible || mobileMenuOpen;

  return (
    <>
      {/* A. Mobile Top Branding Capsule + Morphing Menu Trigger (< 640px) */}
      <div
        className={`fixed left-0 right-0 z-50 flex items-center justify-center px-3 min-[360px]:px-4 sm:hidden pointer-events-none transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          showTopChrome ? 'translate-y-0' : '-translate-y-[calc(100%+2rem)]'
        }`}
        style={{ top: 'max(0.75rem, env(safe-area-inset-top))' }}
      >
        <a
          href="#top"
          onClick={(e) => handleDockClick(e, 'top')}
          aria-label="Krismatics X Clipzo Studio — Back to top"
          className="mobile-capsule-shell pointer-events-auto relative flex flex-row flex-nowrap items-center justify-between w-full max-w-[300px] h-[40px] min-[360px]:h-[43px] rounded-full p-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <span
            aria-hidden="true"
            className="mobile-capsule-rim absolute inset-0 rounded-full opacity-75"
          />
          <span className="glass-nav relative flex flex-row flex-nowrap h-full w-full items-center justify-between gap-1.5 rounded-full px-2 min-[360px]:px-2.5 border-0">
            <PandaAvatarMark className="w-6 h-6 min-[360px]:w-7 min-[360px]:h-7 aspect-square rounded-full shrink-0" />
            <span className="flex flex-row flex-nowrap items-baseline justify-center gap-1.5 min-w-0 flex-1 leading-none text-center whitespace-nowrap">
              <span
                data-text="KRISMATICS X"
                className="silver-chrome-glow whitespace-nowrap text-[9.5px] min-[360px]:text-[10px] font-bold tracking-[0.09em] min-[360px]:tracking-[0.12em] uppercase"
              >
                KRISMATICS X
              </span>
              <span
                data-text="Clipzo’Studio"
                className="silver-chrome-glow whitespace-nowrap font-serif italic font-semibold text-[12px] min-[360px]:text-[13px] tracking-tight"
              >
                Clipzo’Studio
              </span>
            </span>
            <ClipzoCircleMark className="w-6 h-6 min-[360px]:w-7 min-[360px]:h-7 aspect-square rounded-full shrink-0" />
          </span>
        </a>
      </div>

      {/* B. Tablet & Desktop Frosted Glass Capsule Navbar (>= 640px) — 35px blur */}
      <header
        data-testid="desktop-navbar"
        className={`fixed left-0 right-0 z-50 hidden sm:flex justify-center px-4 pointer-events-none transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          showTopChrome ? 'translate-y-0' : '-translate-y-[calc(100%+2.5rem)]'
        }`}
        style={{ top: 'max(1.25rem, env(safe-area-inset-top))' }}
      >
        <div className="pointer-events-auto relative w-full max-w-5xl 2xl:max-w-6xl">
          <nav
            aria-label="Primary Navigation"
            className="glass-nav flex items-center justify-between gap-2 sm:gap-4 lg:gap-8 rounded-full px-3 sm:px-4 py-2"
          >
            {/* Zone 1: Clickframe Brand Mark + Wordmark */}
            <a
              href="#top"
              onClick={(e) => handleDockClick(e, 'top')}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-full px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <span className="inline-flex h-8 w-11 shrink-0 items-center justify-center">
                <OptimizedPicture
                  src="/assets/aistudio/clipzo-logo-transparent.png"
                  alt="Clipzo Studio logo"
                  loading="eager"
                  width={44}
                  height={32}
                  className="h-full w-full object-contain"
                />
              </span>
              <span
                data-text="Krismatics × Clipzo`Studio"
                className="silver-chrome-glow font-serif italic text-base md:text-sm lg:text-lg font-semibold tracking-tight"
              >
                Krismatics × Clipzo`Studio
              </span>
            </a>

            {/* Zone 2: 4 Single-line Nav Links with Sliding Active Pill (md+) */}
            <div className="relative hidden md:grid grid-cols-4 items-center rounded-full bg-white/[0.06] p-1 border border-white/[0.12]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc((100%-8px)/4)] rounded-full bg-white/[0.16] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_4px_14px_rgba(0,0,0,0.24)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `translateX(${resolvedHeaderIndex * 100}%)` }}
              />
              {HEADER_LINKS.map((item) => {
                const isActive =
                  item.route === 'studio'
                    ? activeRoute === 'studio'
                    : activeRoute === 'home' && activeSection === item.section;

                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleHeaderAction(e, item)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`link-underline-trigger relative z-10 flex h-9 items-center justify-center px-3.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                      isActive ? 'text-white' : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    <span className="link-underline-text">{item.label}</span>
                  </a>
                );
              })}
            </div>

            {/* Zone 3: Lighter Frosted Glass CTA + Morphing Hamburger Toggle (640px-767px) */}
            <div className="flex items-center gap-2.5 shrink-0">
              <LiquidMetalButton
                label="Let’s Talk"
                onClick={onOpenBooking}
                width={128}
                height={40}
              />

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-fullscreen-overlay"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="glass-btn-subtle flex md:hidden h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/[0.18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer"
              >
                <MorphingHamburgerIcon open={mobileMenuOpen} />
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Fullscreen Animated Mobile & Tablet Navigation Overlay (< 768px) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-fullscreen-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: MOTION_EASING.easeOut }}
            className="fixed inset-0 z-40 flex flex-col justify-center bg-[#080614]/82 backdrop-blur-[35px] backdrop-saturate-150 px-6 md:hidden"
          >
            <nav aria-label="Fullscreen Mobile Menu" className="mx-auto w-full max-w-sm space-y-3">
              {HEADER_LINKS.map((item, idx) => {
                const isActive =
                  item.route === 'studio'
                    ? activeRoute === 'studio'
                    : activeRoute === 'home' && activeSection === item.section;

                return (
                  <motion.a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleHeaderAction(e, item)}
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 16 }}
                    transition={{
                      duration: 0.36,
                      delay: 0.04 + idx * 0.08,
                      ease: MOTION_EASING.easeOut,
                    }}
                    className={`flex h-14 items-center justify-between rounded-2xl border px-5 text-lg font-semibold transition-colors ${
                      isActive
                        ? 'border-white/30 bg-white/[0.16] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.26)]'
                        : 'border-white/15 bg-white/[0.06] text-zinc-200 hover:bg-white/[0.12]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-serif italic text-sm text-zinc-300">
                      0{idx + 1}
                    </span>
                  </motion.a>
                );
              })}

              <motion.div
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{
                  duration: 0.36,
                  delay: 0.04 + HEADER_LINKS.length * 0.08,
                  ease: MOTION_EASING.easeOut,
                }}
                className="pt-4"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenBooking();
                  }}
                  className="glass-btn w-full h-13 rounded-full text-white text-base font-semibold cursor-pointer hover:bg-white/[0.26]"
                >
                  Let’s Talk
                </button>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* C. Mobile Bottom Dock Navigation (< 768px) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed bottom-3 left-0 right-0 z-50 flex justify-center md:hidden pointer-events-none"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="pointer-events-auto glass-nav relative grid grid-cols-4 items-center w-[92%] max-w-[420px] h-[56px] rounded-full p-1">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc((100%-8px)/4)] rounded-full bg-white/[0.16] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(${dockActiveIndex * 100}%)` }}
          />
          {NAV_ITEMS.map((item) => {
            const Icon = DOCK_ICONS[item.id];
            const isActive = activeRoute === 'home' && activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleDockClick(e, item.id)}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`relative z-10 flex h-full flex-col items-center justify-center gap-0.5 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                  isActive ? 'text-white' : 'text-zinc-300/80 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-medium leading-none">{item.label}</span>
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
}
