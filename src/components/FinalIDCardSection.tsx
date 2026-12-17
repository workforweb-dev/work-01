import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Instagram, MessageCircle, Phone, RotateCw } from 'lucide-react';
import { OptimizedPicture } from './OptimizedPicture';
import { readBrowserDeviceProfile } from '../utils/devicePerformance';
import {
  BARCODE_BAR_WIDTHS,
  classifyCardPointerGesture,
  computeDepthParallax,
  computeLanyardKinematics,
  createInitialLanyardState,
  resolveIdCardDeviceProfile,
  resolveLanyardDeviceConfig,
  stepLanyardSimulation,
  type CardPointerGesture,
  type LanyardPhysicsState,
} from '../utils/idCardPhysics';

/**
 * Single source of truth for the ID card's identity, photo, colors, copy, and links.
 * Edit values here to update both front and back faces and surrounding layout.
 */
export const ID_CARD_CONFIG = {
  name: 'PIYUSH NANDWAR',
  initials: 'PN',
  roleTop: 'WEBSITE',
  roleLine1: 'DESIGNER &',
  roleLine2: 'DEVELOPER',
  subtitle: 'Website Designer & Developer',
  badgeId: 'ID : PN-0726',
  availabilityPrimary: 'Available',
  availabilitySecondary: 'for Projects',
  photoSrc: '/assets/aistudio/piyush-id-portrait.png',
  photoAlt: 'Piyush Nandwar — Website Designer and Developer',
  kicker: 'Interactive Studio Pass · Front & Back',
  headline: 'LET’S BUILD SOMETHING AMAZING.',
  description: 'Have an idea? Let’s turn it into a digital experience.',
  primaryCtaLabel: 'LET’S WORK TOGETHER',
  flipFrontLabel: 'FLIP CARD',
  flipBackLabel: 'SHOW FRONT',
  backPassHeader: 'STUDIO PASS · DIRECT ACCESS',
  backSummary:
    'Brand identity, high-retention reel production, and responsive web engineering for ambitious studios and founders.',
  colors: {
    sectionBackground:
      'linear-gradient(180deg, rgba(7,5,18,0) 0%, #310873 10%, #4C0BB2 34%, #520DC2 56%, #360880 86%, rgba(7,5,18,0.5) 100%)',
    spotlight:
      'radial-gradient(circle, rgba(168, 85, 247, 0.56) 0%, rgba(126, 34, 206, 0.32) 38%, rgba(59, 7, 100, 0) 70%)',
    accentLime: '#D9FF00',
    accentLimeHover: '#E4FF3B',
    accentHighlighter: '#D4FF00',
    frontBg: '#FAF5F0',
    frontText: '#111116',
    frontSubtext: '#22222A',
    backBg: '#130826',
    backText: '#FAF5F0',
    backSubtext: '#D8C8F5',
    strapBg: '#D9FF00',
    punchSlotBg: '#3A088B',
  },
  links: [
    {
      id: 'instagram',
      label: 'Instagram',
      handle: '@_.piyuuuuush_',
      href: 'https://www.instagram.com/_.piyuuuuush_/',
      external: true,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      handle: '+91 6267305466',
      href: 'https://wa.me/916267305466',
      external: true,
    },
    {
      id: 'call',
      label: 'Call',
      handle: '+91 91743 95148',
      href: 'tel:+919174395148',
      external: false,
    },
  ],
} as const;

interface FinalIDCardSectionProps {
  onWorkTogether: () => void;
}

function TechStackIcon({
  id,
  label,
}: {
  id: 'code' | 'figma' | 'react' | 'next' | 'tailwind';
  label: string;
}) {
  return (
    <div
      title={label}
      aria-label={label}
      className="flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-[#17171D] shadow-[0_3px_8px_rgba(0,0,0,0.22)] ring-1 ring-black/15"
    >
      {id === 'code' && (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white" fill="none" aria-hidden="true">
          <path
            d="M8 8L4 12L8 16M16 8L20 12L16 16M13.5 6L10.5 18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {id === 'figma' && (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" aria-hidden="true">
          <path d="M9.5 4H12V8.5H9.5A2.25 2.25 0 0 1 9.5 4Z" fill="#F24E1E" />
          <path d="M12 4H14.5A2.25 2.25 0 0 1 14.5 8.5H12V4Z" fill="#FF7262" />
          <path d="M9.5 8.5H12V13H9.5A2.25 2.25 0 0 1 9.5 8.5Z" fill="#A259FF" />
          <circle cx="14.25" cy="10.75" r="2.25" fill="#1ABCFE" />
          <path d="M9.5 13H12V15.25A2.25 2.25 0 1 1 9.5 13Z" fill="#0ACF83" />
        </svg>
      )}
      {id === 'react' && (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#38BDF8]" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="1.7" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="8.5" ry="3.3" stroke="currentColor" strokeWidth="1.35" />
          <ellipse
            cx="12"
            cy="12"
            rx="8.5"
            ry="3.3"
            transform="rotate(60 12 12)"
            stroke="currentColor"
            strokeWidth="1.35"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="8.5"
            ry="3.3"
            transform="rotate(120 12 12)"
            stroke="currentColor"
            strokeWidth="1.35"
          />
        </svg>
      )}
      {id === 'next' && (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white" fill="none" aria-hidden="true">
          <path
            d="M7.5 17V7L17.5 19"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M16.5 7V12.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      )}
      {id === 'tailwind' && (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#38BDF8]" fill="currentColor" aria-hidden="true">
          <path d="M12 6.5C9.3 6.5 7.6 7.85 6.95 10.55C7.95 9.2 9.1 8.7 10.45 9.05C11.22 9.24 11.77 9.8 12.38 10.42C13.38 11.43 14.54 12.6 17.05 12.6C19.75 12.6 21.45 11.25 22.1 8.55C21.1 9.9 19.95 10.4 18.6 10.05C17.83 9.86 17.28 9.3 16.67 8.68C15.67 7.67 14.51 6.5 12 6.5ZM6.95 12.6C4.25 12.6 2.55 13.95 1.9 16.65C2.9 15.3 4.05 14.8 5.4 15.15C6.17 15.34 6.72 15.9 7.33 16.52C8.33 17.53 9.49 18.7 12 18.7C14.7 18.7 16.4 17.35 17.05 14.65C16.05 16 14.9 16.5 13.55 16.15C12.78 15.96 12.23 15.4 11.62 14.78C10.62 13.77 9.46 12.6 6.95 12.6Z" />
        </svg>
      )}
    </div>
  );
}

function StarburstShape({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="currentColor" aria-hidden="true">
      <polygon points="60,2 72,38 108,18 84,50 118,64 82,74 102,108 68,86 56,118 46,84 14,102 36,70 4,58 38,48 18,16 50,38" />
    </svg>
  );
}

function DotMatrixGrid({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`grid grid-cols-6 gap-2.5 sm:gap-3 ${className ?? ''}`}
    >
      {Array.from({ length: 30 }).map((_, index) => (
        <span key={index} className="h-1.5 w-1.5 rounded-full bg-violet-100/65" />
      ))}
    </div>
  );
}

function MetallicSwivelHookAndConnector({
  isCompact,
  specOffset = 0,
}: {
  isCompact: boolean;
  specOffset?: number;
}) {
  return (
    <div className="relative flex flex-col items-center pointer-events-none select-none">
      {/* Realistic Metallic Triangular Bail & Lobster Swivel Hook */}
      <svg
        viewBox="0 0 120 144"
        className={
          isCompact
            ? 'h-[66px] w-[54px] drop-shadow-[0_10px_16px_rgba(0,0,0,0.48)]'
            : 'h-[88px] w-[72px] drop-shadow-[0_14px_22px_rgba(0,0,0,0.5)]'
        }
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="clip-chrome-v" x1="0" y1="0" x2="120" y2="144" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="22%" stopColor="#D4D4D8" />
            <stop offset="48%" stopColor="#52525B" />
            <stop offset="72%" stopColor="#F4F4F5" />
            <stop offset="100%" stopColor="#3F3F46" />
          </linearGradient>
          <linearGradient
            id="clip-chrome-h"
            x1={16 + specOffset}
            y1="0"
            x2={104 + specOffset}
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#71717A" />
            <stop offset="26%" stopColor="#FFFFFF" />
            <stop offset="54%" stopColor="#A1A1AA" />
            <stop offset="82%" stopColor="#F4F4F5" />
            <stop offset="100%" stopColor="#27272A" />
          </linearGradient>
          <radialGradient id="rivet-chrome" cx="35%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#D4D4D8" />
            <stop offset="100%" stopColor="#3F3F46" />
          </radialGradient>
        </defs>

        <path
          d="M22 14 C16 14 14 21 19 27 L46 56 C52 62 68 62 74 56 L101 27 C106 21 104 14 98 14 Z"
          stroke="url(#clip-chrome-v)"
          strokeWidth="8.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 14 H96"
          stroke="#FFFFFF"
          strokeOpacity="0.68"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        <rect x="48" y="48" width="24" height="14" rx="5" fill="url(#clip-chrome-h)" />
        <rect x="44" y="59" width="32" height="10" rx="5" fill="url(#clip-chrome-v)" />
        <line x1="47" y1="62" x2="73" y2="62" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.2" />

        <path
          d="M72 84 L86 90 C90 92 90 98 85 99 L71 96 Z"
          fill="url(#clip-chrome-v)"
        />

        <path
          d="M49 69 H71 L73 99 C77 107 77 119 71 128 C66 135 54 137 47 130 C40 123 41 110 47 100 L49 69 Z"
          fill="url(#clip-chrome-h)"
        />
        <path
          d="M55 95 C51 104 50 118 54 124 C58 129 64 127 67 120 C70 113 69 103 65 95 Z"
          fill="#390784"
          fillOpacity="0.9"
        />
        <path
          d="M46 102 L44 122"
          stroke="#E4E4E7"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="60" cy="54" r="3" fill="url(#rivet-chrome)" />
      </svg>

      {/* Small Metallic Connector Ring Bridging Hook to ID Card Punch Slot */}
      <svg
        viewBox="0 0 36 36"
        className={
          isCompact
            ? '-mt-[12px] h-[20px] w-[20px] drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]'
            : '-mt-[15px] h-[24px] w-[24px] drop-shadow-[0_5px_10px_rgba(0,0,0,0.48)]'
        }
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="connector-ring-chrome" x1="4" y1="2" x2="32" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="30%" stopColor="#E4E4E7" />
            <stop offset="60%" stopColor="#71717A" />
            <stop offset="85%" stopColor="#F4F4F5" />
            <stop offset="100%" stopColor="#3F3F46" />
          </linearGradient>
        </defs>
        <rect
          x="10.5"
          y="4.5"
          width="15"
          height="27"
          rx="7.5"
          stroke="url(#connector-ring-chrome)"
          strokeWidth="4.4"
        />
        <path
          d="M14 9 C14 7 16 6 18 6"
          stroke="#FFFFFF"
          strokeOpacity="0.8"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

const TECH_ITEMS: Array<{ id: 'code' | 'figma' | 'react' | 'next' | 'tailwind'; label: string }> = [
  { id: 'code', label: 'Clean Semantic Code' },
  { id: 'figma', label: 'Figma UI/UX' },
  { id: 'react', label: 'React Architecture' },
  { id: 'next', label: 'Next.js Applications' },
  { id: 'tailwind', label: 'Tailwind CSS Systems' },
];

function getLinkIcon(id: (typeof ID_CARD_CONFIG.links)[number]['id']) {
  if (id === 'instagram') return Instagram;
  if (id === 'whatsapp') return MessageCircle;
  return Phone;
}

export function FinalIDCardSection({ onWorkTogether }: FinalIDCardSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const strapPivotRef = useRef<HTMLDivElement | null>(null);
  const strapFabricRef = useRef<HTMLDivElement | null>(null);
  const claspJointRef = useRef<HTMLDivElement | null>(null);
  const hookSwingRef = useRef<HTMLDivElement | null>(null);
  const cardPivotRef = useRef<HTMLDivElement | null>(null);
  const cardBodyRef = useRef<HTMLDivElement | null>(null);
  const glareFrontRef = useRef<HTMLDivElement | null>(null);
  const glareBackRef = useRef<HTMLDivElement | null>(null);
  const holoFrontRef = useRef<HTMLDivElement | null>(null);
  const holoBackRef = useRef<HTMLDivElement | null>(null);
  const bgWordARef = useRef<HTMLDivElement | null>(null);
  const bgWordBRef = useRef<HTMLDivElement | null>(null);
  const bgWordCRef = useRef<HTMLDivElement | null>(null);
  const bgWordDRef = useRef<HTMLDivElement | null>(null);
  const bgWordERef = useRef<HTMLDivElement | null>(null);
  const burstLeftRef = useRef<HTMLDivElement | null>(null);
  const burstRightRef = useRef<HTMLDivElement | null>(null);

  const [hasEntered, setHasEntered] = useState(false);
  const [isInViewport, setIsInViewport] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );
  const [cardHeight, setCardHeight] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? 452 : 584
  );

  const [deviceProfile, setDeviceProfile] = useState(() =>
    resolveIdCardDeviceProfile(
      typeof window !== 'undefined' ? window.innerWidth : 1440,
      false,
      false
    )
  );
  const [isLiteTier, setIsLiteTier] = useState(() => readBrowserDeviceProfile().tier === 'lite');
  const [physicsWakeTick, setPhysicsWakeTick] = useState(0);

  const reducedMotion = deviceProfile.mode === 'reduced';
  const disableInfiniteLoops = reducedMotion || isLiteTier;
  const isCompact = viewportWidth < 640;
  const lanyardConfig = resolveLanyardDeviceConfig(viewportWidth, reducedMotion);

  const baseStrapLen = lanyardConfig.baseStrapLength;
  const strapToBailOverlap = 10;
  const cardTopFromBail = isCompact ? 50 : 68;
  const slotCenterFromCardTop = isCompact ? 24 : 30;
  const stageReservedHeight =
    baseStrapLen - strapToBailOverlap + cardTopFromBail + cardHeight + (isCompact ? 10 : 8);

  const simStateRef = useRef<LanyardPhysicsState>(createInitialLanyardState(true));
  const hasInitializedDropRef = useRef(false);
  const interactionRef = useRef({
    isDragging: false,
    gesture: 'pending' as CardPointerGesture,
    dragStartX: 0,
    dragStartY: 0,
    dragX: 0,
    dragY: 0,
    baseDragX: 0,
    baseDragY: 0,
    isHovered: false,
    hoverNormX: 0,
    hoverNormY: 0,
    pointerRatioX: 0.5,
    pointerRatioY: 0.38,
  });
  const configRef = useRef({
    baseStrapLen,
    swingScale: lanyardConfig.swingScale,
    parallaxIntensity: deviceProfile.parallaxIntensity,
    allowHoverTilt: lanyardConfig.allowHoverTilt,
    reducedMotion,
    isCompact,
  });

  configRef.current = {
    baseStrapLen,
    swingScale: lanyardConfig.swingScale,
    parallaxIntensity: deviceProfile.parallaxIntensity,
    allowHoverTilt: lanyardConfig.allowHoverTilt,
    reducedMotion,
    isCompact,
  };

  useEffect(() => {
    const updateProfile = () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      setViewportWidth(window.innerWidth);
      setDeviceProfile(resolveIdCardDeviceProfile(window.innerWidth, coarse, reduced));
      setIsLiteTier(readBrowserDeviceProfile().tier === 'lite');
    };

    updateProfile();
    const motionMql = window.matchMedia('(prefers-reduced-motion: reduce)');
    window.addEventListener('resize', updateProfile, { passive: true });
    motionMql.addEventListener('change', updateProfile);

    return () => {
      window.removeEventListener('resize', updateProfile);
      motionMql.removeEventListener('change', updateProfile);
    };
  }, []);

  useEffect(() => {
    const cardEl = cardBodyRef.current;
    if (!cardEl || typeof ResizeObserver === 'undefined') return;
    const syncHeight = () => {
      const measured = Math.round(cardEl.offsetHeight);
      if (measured > 280) {
        setCardHeight((prev) => (Math.abs(prev - measured) > 2 ? measured : prev));
      }
    };
    syncHeight();
    const ro = new ResizeObserver(syncHeight);
    ro.observe(cardEl);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    if (deviceProfile.mode === 'reduced') {
      setHasEntered(true);
      setIsInViewport(false);
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      setIsInViewport(true);
      return;
    }

    const rect = node.getBoundingClientRect();
    const initiallyVisible = rect.top <= window.innerHeight * 0.96 && rect.bottom >= 0;
    if (initiallyVisible) {
      setHasEntered(true);
      setIsInViewport(true);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsInViewport(entry.isIntersecting);
          if (entry.isIntersecting) {
            setHasEntered(true);
          }
        }
      },
      { threshold: 0.04, rootMargin: '80px 0px 80px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [deviceProfile.mode]);

  const lastCardShadowModeRef = useRef<'idle' | 'hover' | 'drag'>('idle');
  const lastGlareOpacityRef = useRef<string>('');
  const lastHoloOpacityRef = useRef<string>('');

  const applyVisualTransforms = (s: LanyardPhysicsState) => {
    const cfg = configRef.current;
    const kin = computeLanyardKinematics({
      strapAngleRad: s.strapAngle,
      dropOffsetPx: s.dropOffset,
      cardRelativeAngleRad: s.cardRelativeAngle,
      baseStrapLength: cfg.baseStrapLen,
    });

    if (strapPivotRef.current) {
      strapPivotRef.current.style.transform = `translate3d(-50%, 0, 0) rotateZ(${kin.strapRotateZDeg}deg)`;
    }
    if (strapFabricRef.current) {
      strapFabricRef.current.style.transform = `translate3d(0, ${kin.effectiveStrapLength - 420}px, 0) scaleX(${kin.strapStretchScaleX}) scaleY(${kin.strapStretchScaleY})`;
    }
    if (claspJointRef.current) {
      claspJointRef.current.style.transform = `translate3d(-50%, ${kin.effectiveStrapLength - 10}px, 0)`;
    }
    if (hookSwingRef.current) {
      hookSwingRef.current.style.transform = `rotateZ(${kin.hookOffsetDeg}deg) rotateY(${(s.yawY * 0.25).toFixed(2)}deg)`;
    }
    if (cardPivotRef.current) {
      const hoverScale = interactionRef.current.isDragging
        ? 1.028
        : interactionRef.current.isHovered && cfg.allowHoverTilt
          ? 1.018
          : 1;
      cardPivotRef.current.style.transform = `rotateZ(${kin.cardLocalRotateZDeg}deg) rotateX(${s.pitchX.toFixed(2)}deg) rotateY(${s.yawY.toFixed(2)}deg) scale(${hoverScale})`;
    }

    const nextShadowMode: 'idle' | 'hover' | 'drag' = interactionRef.current.isDragging
      ? 'drag'
      : interactionRef.current.isHovered
        ? 'hover'
        : 'idle';
    if (cardBodyRef.current && nextShadowMode !== lastCardShadowModeRef.current) {
      lastCardShadowModeRef.current = nextShadowMode;
      cardBodyRef.current.style.boxShadow =
        nextShadowMode === 'drag'
          ? '0px 46px 68px -12px rgba(10, 4, 24, 0.78), 0 0 0 1px rgba(255,255,255,0.58), inset 0 1px 0 rgba(255,255,255,0.92)'
          : nextShadowMode === 'hover'
            ? '0px 38px 58px -12px rgba(10, 4, 24, 0.68), 0 0 0 1px rgba(255,255,255,0.58), inset 0 1px 0 rgba(255,255,255,0.92)'
            : '0px 28px 46px -14px rgba(10, 4, 24, 0.64), 0 0 0 1px rgba(255,255,255,0.55), inset 0 1px 0 rgba(255,255,255,0.92)';
    }

    const ptrX =
      interactionRef.current.isHovered || interactionRef.current.isDragging
        ? interactionRef.current.pointerRatioX * 100
        : 50 + s.yawY * 1.8;
    const ptrY =
      interactionRef.current.isHovered || interactionRef.current.isDragging
        ? interactionRef.current.pointerRatioY * 100
        : 36 - s.pitchX * 1.6;

    const nextGlareOpacity = cfg.reducedMotion
      ? '0'
      : interactionRef.current.isDragging || interactionRef.current.isHovered
        ? '0.72'
        : '0.28';
    const glareTransform = `translate3d(${((ptrX - 50) * 0.55).toFixed(1)}%, ${((ptrY - 50) * 0.55).toFixed(1)}%, 0)`;

    if (glareFrontRef.current) {
      if (nextGlareOpacity !== lastGlareOpacityRef.current) {
        glareFrontRef.current.style.opacity = nextGlareOpacity;
      }
      glareFrontRef.current.style.transform = glareTransform;
    }
    if (glareBackRef.current) {
      if (nextGlareOpacity !== lastGlareOpacityRef.current) {
        glareBackRef.current.style.opacity = nextGlareOpacity;
      }
      glareBackRef.current.style.transform = glareTransform;
    }
    lastGlareOpacityRef.current = nextGlareOpacity;

    const nextHoloOpacity = cfg.reducedMotion
      ? '0'
      : interactionRef.current.isDragging || interactionRef.current.isHovered
        ? '0.24'
        : '0.09';
    const holoTransform = `translate3d(${(s.yawY * 0.9).toFixed(1)}%, ${(-s.pitchX * 0.6).toFixed(1)}%, 0)`;

    if (holoFrontRef.current) {
      if (nextHoloOpacity !== lastHoloOpacityRef.current) {
        holoFrontRef.current.style.opacity = nextHoloOpacity;
      }
      holoFrontRef.current.style.transform = holoTransform;
    }
    if (holoBackRef.current) {
      if (nextHoloOpacity !== lastHoloOpacityRef.current) {
        holoBackRef.current.style.opacity = nextHoloOpacity;
      }
      holoBackRef.current.style.transform = holoTransform;
    }
    lastHoloOpacityRef.current = nextHoloOpacity;

    const normX = Math.max(-1, Math.min(1, s.yawY / 12 + Math.sin(s.strapAngle) * 0.8));
    const normY = Math.max(-1, Math.min(1, -s.pitchX / 12));
    const pA = computeDepthParallax(normX, normY, -16, cfg.parallaxIntensity);
    const pB = computeDepthParallax(normX, normY, 20, cfg.parallaxIntensity);
    if (bgWordARef.current) bgWordARef.current.style.transform = `translate3d(${pA.x}px, ${pA.y}px, 0) rotate(-3deg)`;
    if (bgWordBRef.current) bgWordBRef.current.style.transform = `translate3d(${pB.x}px, ${pB.y}px, 0) rotate(9deg)`;
    if (bgWordCRef.current) bgWordCRef.current.style.transform = `translate3d(${(pA.x * 0.8).toFixed(2)}px, ${(pB.y * 0.7).toFixed(2)}px, 0) rotate(6deg)`;
    if (bgWordDRef.current) bgWordDRef.current.style.transform = `translate3d(${(pB.x * 0.9).toFixed(2)}px, ${(pA.y * 0.8).toFixed(2)}px, 0) rotate(9deg)`;
    if (bgWordERef.current) bgWordERef.current.style.transform = `translate3d(${pA.x}px, ${(pB.y * 0.9).toFixed(2)}px, 0) rotate(-5deg)`;

    const bL = computeDepthParallax(normX, normY, -12, cfg.parallaxIntensity);
    const bR = computeDepthParallax(normX, normY, 14, cfg.parallaxIntensity);
    if (burstLeftRef.current) burstLeftRef.current.style.transform = `translate3d(${bL.x}px, ${bL.y}px, 0)`;
    if (burstRightRef.current) burstRightRef.current.style.transform = `translate3d(${bR.x}px, ${bR.y}px, 0)`;
  };

  // Trigger initial gravity drop + pendulum swing once when entering viewport
  useEffect(() => {
    if (!hasEntered || hasInitializedDropRef.current) return;
    hasInitializedDropRef.current = true;
    simStateRef.current = createInitialLanyardState(reducedMotion);
    applyVisualTransforms(simStateRef.current);
  }, [hasEntered, reducedMotion]);

  // 60fps physics requestAnimationFrame loop (pauses off-screen, hidden tab, or reduced motion)
  useEffect(() => {
    if (reducedMotion || !hasEntered || !isInViewport) {
      if (reducedMotion) {
        simStateRef.current = createInitialLanyardState(true);
        applyVisualTransforms(simStateRef.current);
      }
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();
    const loopStartTs = lastTs;
    let cancelled = false;

    const tick = (now: number) => {
      if (cancelled) return;
      if (document.hidden) {
        lastTs = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.032, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const inter = interactionRef.current;
      const cfg = configRef.current;
      const next = stepLanyardSimulation(
        simStateRef.current,
        {
          timeSec: now / 1000,
          isDragging: inter.isDragging,
          dragX: inter.dragX,
          dragY: inter.dragY,
          isHovered: inter.isHovered && cfg.allowHoverTilt,
          hoverNormX: inter.hoverNormX,
          hoverNormY: inter.hoverNormY,
          baseStrapLength: cfg.baseStrapLen,
          swingScale: isLiteTier && !inter.isDragging && !inter.isHovered ? 0 : cfg.swingScale,
        },
        dt
      );
      simStateRef.current = next;
      applyVisualTransforms(next);

      if (
        isLiteTier &&
        !inter.isDragging &&
        !inter.isHovered &&
        now - loopStartTs > 1400 &&
        Math.abs(next.strapAngle) < 0.004 &&
        Math.abs(next.strapAngularVel) < 0.008 &&
        Math.abs(next.cardRelativeAngle) < 0.005 &&
        Math.abs(next.pitchX) < 0.2 &&
        Math.abs(next.yawY) < 0.2
      ) {
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, hasEntered, isInViewport, isLiteTier, physicsWakeTick]);

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (interactionRef.current.isDragging || !lanyardConfig.allowHoverTilt) return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const rx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ry = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    interactionRef.current.hoverNormX = rx * 2 - 1;
    interactionRef.current.hoverNormY = ry * 2 - 1;
    interactionRef.current.pointerRatioX = rx;
    interactionRef.current.pointerRatioY = ry;
  };

  const handleStagePointerEnter = () => {
    if (!lanyardConfig.allowHoverTilt) return;
    interactionRef.current.isHovered = true;
    if (isLiteTier) setPhysicsWakeTick((n) => n + 1);
  };

  const handleStagePointerLeave = () => {
    if (interactionRef.current.isDragging) return;
    interactionRef.current.isHovered = false;
    interactionRef.current.hoverNormX = 0;
    interactionRef.current.hoverNormY = 0;
  };

  const dragCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
    };
  }, []);

  // Handles tap/click to flip vs drag to swing while letting vertical touch swipes scroll the page normally
  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const targetNode = e.target as HTMLElement | null;
    if (targetNode?.closest('a, button')) {
      return;
    }

    if (e.pointerType === 'mouse') {
      e.preventDefault();
    }
    e.stopPropagation();

    dragCleanupRef.current?.();

    const targetEl = e.currentTarget;
    const activePointerId = e.pointerId;
    const pointerType = e.pointerType;

    const s = simStateRef.current;
    const currentLen = baseStrapLen + s.dropOffset;
    const currentDx = currentLen * Math.sin(s.strapAngle);
    const currentDy = currentLen * Math.cos(s.strapAngle) - baseStrapLen;

    interactionRef.current.gesture = 'pending';
    interactionRef.current.isDragging = false;
    interactionRef.current.dragStartX = e.clientX;
    interactionRef.current.dragStartY = e.clientY;
    interactionRef.current.baseDragX = currentDx;
    interactionRef.current.baseDragY = currentDy;
    interactionRef.current.dragX = currentDx;
    interactionRef.current.dragY = currentDy;

    const onWindowPointerMove = (ev: PointerEvent) => {
      if (ev.pointerId !== activePointerId) return;
      if (interactionRef.current.gesture === 'scroll') return;

      const dx = ev.clientX - interactionRef.current.dragStartX;
      const dy = ev.clientY - interactionRef.current.dragStartY;

      if (interactionRef.current.gesture === 'pending') {
        const nextGesture = classifyCardPointerGesture(dx, dy, pointerType, 6);
        if (nextGesture === 'pending') return;

        if (nextGesture === 'scroll') {
          interactionRef.current.gesture = 'scroll';
          interactionRef.current.isDragging = false;
          setIsDragging(false);
          return;
        }

        if (!lanyardConfig.allowDrag) {
          interactionRef.current.gesture = 'scroll';
          return;
        }

        interactionRef.current.gesture = 'drag';
        interactionRef.current.isDragging = true;
        setIsDragging(true);
        if (isLiteTier) setPhysicsWakeTick((n) => n + 1);

        if (pointerType === 'mouse') {
          try {
            targetEl.setPointerCapture(activePointerId);
          } catch {
            // Ignore synthetic pointers
          }
        }
      }

      if (!interactionRef.current.isDragging) return;
      interactionRef.current.dragX = interactionRef.current.baseDragX + dx;
      interactionRef.current.dragY = interactionRef.current.baseDragY + dy;

      const cardEl = cardBodyRef.current;
      if (cardEl) {
        const cRect = cardEl.getBoundingClientRect();
        if (cRect.width > 0 && cRect.height > 0) {
          interactionRef.current.pointerRatioX = Math.max(0, Math.min(1, (ev.clientX - cRect.left) / cRect.width));
          interactionRef.current.pointerRatioY = Math.max(0, Math.min(1, (ev.clientY - cRect.top) / cRect.height));
        }
      }
    };

    const finishDrag = (ev: PointerEvent) => {
      if (ev.pointerId !== activePointerId) return;
      try {
        if (targetEl.hasPointerCapture(activePointerId)) {
          targetEl.releasePointerCapture(activePointerId);
        }
      } catch {
        // Ignore
      }

      const wasPendingTap =
        ev.type === 'pointerup' && interactionRef.current.gesture === 'pending';

      interactionRef.current.isDragging = false;
      interactionRef.current.gesture = 'pending';
      setIsDragging(false);
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;

      if (wasPendingTap) {
        setIsFlipped((prev) => !prev);
      }
    };

    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);

    dragCleanupRef.current = () => {
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
    };
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (interactionRef.current.isDragging) return;
    const cardEl = cardBodyRef.current;
    if (cardEl) {
      const cRect = cardEl.getBoundingClientRect();
      if (cRect.width > 0 && cRect.height > 0) {
        interactionRef.current.pointerRatioX = Math.max(0, Math.min(1, (e.clientX - cRect.left) / cRect.width));
        interactionRef.current.pointerRatioY = Math.max(0, Math.min(1, (e.clientY - cRect.top) / cRect.height));
      }
    }
  };

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsFlipped((prev) => !prev);
    }
  };

  const handleContactCtaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onWorkTogether();
  };

  return (
    <section
      ref={sectionRef}
      id="id-card-showcase"
      data-testid="final-id-card-section"
      aria-labelledby="final-id-cta-heading"
      className="relative z-10 overflow-hidden pt-16 pb-28 sm:pt-16 sm:pb-20 lg:pt-14 px-4 sm:px-6 lg:px-8"
      style={{
        background: ID_CARD_CONFIG.colors.sectionBackground,
      }}
    >
      {/* Seamless Top & Bottom Edge Transition Scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/55 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#070512]/80 to-transparent"
      />

      {/* A. Background Reveal & Ambient Lighting Stage */}
      <motion.div
        aria-hidden="true"
        initial={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
        animate={hasEntered ? { opacity: 1, scale: 1 } : undefined}
        transition={{ duration: reducedMotion ? 0.01 : 0.85, ease: [0.23, 1, 0.32, 1] }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <motion.div
          animate={
            disableInfiniteLoops
              ? undefined
              : {
                  scale: [1, 1.06, 1],
                  opacity: [0.78, 0.96, 0.78],
                }
          }
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 h-[640px] w-[640px] sm:h-[860px] sm:w-[860px] rounded-full will-change-transform"
          style={{
            background: ID_CARD_CONFIG.colors.spotlight,
          }}
        />

        <DotMatrixGrid className="absolute top-10 left-5 sm:top-14 sm:left-10 lg:left-14 opacity-55" />
        <DotMatrixGrid className="hidden sm:grid absolute bottom-12 right-8 lg:right-16 opacity-55" />

        <div
          ref={bgWordARef}
          className="hidden sm:block absolute top-28 left-[16%] lg:left-[24%] text-[4rem] lg:text-[5.5rem] font-extrabold tracking-tight leading-none select-none will-change-transform opacity-60"
          style={{
            color: 'transparent',
            WebkitTextStroke: '1.5px rgba(233, 213, 255, 0.24)',
            transform: 'rotate(-3deg)',
          }}
        >
          Web
        </div>

        <div
          ref={bgWordBRef}
          className="hidden sm:block absolute top-14 right-[8%] lg:right-[11%] text-[4.5rem] lg:text-[6rem] font-black tracking-tight leading-none text-violet-200/15 select-none will-change-transform"
          style={{
            transform: 'rotate(9deg)',
          }}
        >
          Dev
        </div>

        <div
          ref={bgWordCRef}
          className="hidden md:block absolute top-48 right-[6%] lg:right-[9%] text-[3rem] lg:text-[4rem] font-bold tracking-tight leading-none select-none will-change-transform"
          style={{
            color: 'transparent',
            WebkitTextStroke: '1.4px rgba(233, 213, 255, 0.2)',
            transform: 'rotate(6deg)',
          }}
        >
          Designer
        </div>

        <div
          ref={bgWordDRef}
          className="hidden sm:block absolute bottom-20 left-[5%] lg:left-[9%] text-[3.8rem] lg:text-[5rem] font-black tracking-tight leading-none text-violet-200/14 select-none will-change-transform"
          style={{
            transform: 'rotate(9deg)',
          }}
        >
          UI/UX
        </div>

        <div
          ref={bgWordERef}
          className="hidden sm:block absolute bottom-14 right-[10%] lg:right-[15%] text-[3rem] lg:text-[4.4rem] font-bold tracking-tight leading-none select-none will-change-transform"
          style={{
            color: 'transparent',
            WebkitTextStroke: '1.4px rgba(233, 213, 255, 0.2)',
            transform: 'rotate(-5deg)',
          }}
        >
          Developer
        </div>

        <svg
          viewBox="0 0 1440 360"
          className="absolute top-[38%] lg:top-[50%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[135%] sm:w-[110%] max-w-none h-64 sm:h-80 opacity-85"
          style={{
            WebkitMaskImage:
              'linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0.92) 62%, rgba(0,0,0,0.88) 100%)',
            maskImage:
              'linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0.92) 62%, rgba(0,0,0,0.88) 100%)',
          }}
          fill="none"
        >
          <path
            d="M-60 220 C120 265 215 160 175 110 C140 68 86 118 130 165 C188 228 420 128 720 154 C1030 180 1230 250 1500 32"
            stroke={ID_CARD_CONFIG.colors.accentLime}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>

      {/* Main Split Layout: Desktop = Headline & Buttons Left, Card Right | Mobile = Smaller Card Above Headline */}
      <div className="relative z-10 mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
        {/* Left Column on Desktop (Second on Mobile): Headline, Copy, Buttons & Keyboard Links */}
        <motion.div
          initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          animate={hasEntered ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: reducedMotion ? 0.01 : 0.55, delay: reducedMotion ? 0 : 0.25 }}
          className="order-2 lg:order-1 lg:col-span-6 text-center lg:text-left"
        >
          <p className="text-xs font-medium tracking-[0.22em] text-violet-200 uppercase mb-3">
            {ID_CARD_CONFIG.kicker}
          </p>

          <h3
            id="final-id-cta-heading"
            className="text-2xl sm:text-4xl lg:text-[2.85rem] font-extrabold tracking-tight leading-[1.08] text-white text-balance"
          >
            {ID_CARD_CONFIG.headline}
          </h3>

          <p className="mt-3 sm:mt-4 max-w-xl mx-auto lg:mx-0 text-sm sm:text-base text-violet-100/90 leading-relaxed">
            {ID_CARD_CONFIG.description}
          </p>

          <p className="mt-2.5 text-xs text-violet-200/75">
            Drag to swing · Click or press Enter to flip · Cursor tilts in 3D
          </p>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-3.5">
            <a
              href="#contact"
              onClick={handleContactCtaClick}
              data-testid="final-id-cta-button"
              className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full px-7 py-3 text-xs sm:text-sm font-extrabold tracking-wider shadow-[0_14px_34px_-10px_rgba(217,255,0,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_42px_-10px_rgba(217,255,0,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
              style={{
                backgroundColor: ID_CARD_CONFIG.colors.accentLime,
                color: ID_CARD_CONFIG.colors.frontText,
              }}
            >
              <span>{ID_CARD_CONFIG.primaryCtaLabel}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>

            <button
              type="button"
              onClick={() => setIsFlipped((prev) => !prev)}
              aria-pressed={isFlipped}
              data-testid="id-card-flip-button"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-xs sm:text-sm font-bold tracking-wider text-white backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 hover:border-white/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              <span>{isFlipped ? ID_CARD_CONFIG.flipBackLabel : ID_CARD_CONFIG.flipFrontLabel}</span>
            </button>
          </div>

          {/* Direct Keyboard-Accessible Social & Contact Links */}
          <div className="mt-6 pt-5 border-t border-white/15 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs sm:text-sm">
            {ID_CARD_CONFIG.links.map((item) => {
              const Icon = getLinkIcon(item.id);
              return (
                <a
                  key={item.id}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  className="inline-flex min-h-[44px] items-center gap-2 text-violet-100/90 hover:text-white transition-colors rounded-md px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
                >
                  <Icon className="h-4 w-4 text-[#D9FF00]" aria-hidden="true" />
                  <span className="font-medium">{item.label}</span>
                  <span className="text-violet-200/75">{item.handle}</span>
                </a>
              );
            })}
          </div>
        </motion.div>

        {/* Right Column on Desktop (First on Mobile): Hanging Lanyard + 3D Flippable ID Card */}
        <div className="order-1 lg:order-2 lg:col-span-6 flex flex-col items-center">
          <div
            ref={stageRef}
            data-testid="id-card-interactive-stage"
            data-dragging={isDragging ? 'true' : 'false'}
            data-flipped={isFlipped ? 'true' : 'false'}
            onPointerMove={handleStagePointerMove}
            onPointerEnter={handleStagePointerEnter}
            onPointerLeave={handleStagePointerLeave}
            className="relative w-full max-w-[440px] flex flex-col items-center select-none"
            style={{
              perspective: '1500px',
              minHeight: `${stageReservedHeight}px`,
            }}
          >
            {/* Subtle Metallic Anchor Grommet Slot at Top Center */}
            <div
              aria-hidden="true"
              className="pointer-events-none relative z-30 h-2.5 w-16 sm:w-20 rounded-full bg-[#16082E] border border-white/25 shadow-[inset_0_2px_4px_rgba(0,0,0,0.85),0_4px_12px_rgba(0,0,0,0.4)]"
            />

            {/* Neon-Lime Starbursts Flanking the Physical Pass */}
            <motion.div
              ref={burstLeftRef}
              aria-hidden="true"
              initial={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.72, rotate: -18 }}
              animate={
                hasEntered
                  ? {
                      opacity: 1,
                      scale: 1,
                      rotate: disableInfiniteLoops ? 0 : [-4, 4, -4],
                    }
                  : undefined
              }
              transition={{
                opacity: { duration: reducedMotion ? 0.01 : 0.5, delay: reducedMotion ? 0 : 0.18 },
                scale: { duration: reducedMotion ? 0.01 : 0.6, delay: reducedMotion ? 0 : 0.18, ease: [0.23, 1, 0.32, 1] },
                rotate: disableInfiniteLoops
                  ? { duration: 0.01 }
                  : { duration: 9, repeat: Infinity, ease: 'easeInOut' },
              }}
              className="pointer-events-none absolute top-[170px] sm:top-[220px] left-[-10px] sm:left-[-28px] z-0 will-change-transform"
              style={{ color: ID_CARD_CONFIG.colors.accentLime }}
            >
              <StarburstShape className="h-32 w-32 sm:h-52 sm:w-52 drop-shadow-[0_10px_28px_rgba(217,255,0,0.22)]" />
            </motion.div>

            <motion.div
              ref={burstRightRef}
              aria-hidden="true"
              initial={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.65, rotate: 18 }}
              animate={
                hasEntered
                  ? {
                      opacity: 1,
                      scale: 1,
                      rotate: disableInfiniteLoops ? 0 : [6, -6, 6],
                    }
                  : undefined
              }
              transition={{
                opacity: { duration: reducedMotion ? 0.01 : 0.5, delay: reducedMotion ? 0 : 0.3 },
                scale: { duration: reducedMotion ? 0.01 : 0.55, delay: reducedMotion ? 0 : 0.3, ease: [0.23, 1, 0.32, 1] },
                rotate: disableInfiniteLoops
                  ? { duration: 0.01 }
                  : { duration: 7.5, repeat: Infinity, ease: 'easeInOut' },
              }}
              className="pointer-events-none absolute bottom-6 right-[-4px] sm:bottom-10 sm:right-[6px] z-20 will-change-transform"
              style={{ color: ID_CARD_CONFIG.colors.accentLime }}
            >
              <StarburstShape className="h-12 w-12 sm:h-16 sm:w-16 drop-shadow-[0_8px_18px_rgba(0,0,0,0.3)]" />
            </motion.div>

            {/* Top-Anchored Coupled Pendulum Kinematic Assembly */}
            <motion.div
              ref={strapPivotRef}
              data-testid="id-card-strap-pivot"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={hasEntered ? { opacity: 1 } : undefined}
              transition={{ duration: reducedMotion ? 0.01 : 0.35 }}
              className="absolute top-1 left-1/2 origin-top will-change-transform"
              style={{
                transform: 'translate3d(-50%, 0, 0)',
                transformStyle: 'preserve-3d',
              }}
            >
              {/* 1. Woven Neon-Lime Fabric Lanyard (emerges cleanly from top grommet; follows & stretches subtly under pull) */}
              <div
                className="pointer-events-none relative z-10"
                style={{ clipPath: 'inset(0px -32px -240px -32px)' }}
              >
                <div
                  ref={strapFabricRef}
                  data-testid="id-card-strap"
                  className="pointer-events-none relative z-10 w-10 sm:w-[50px] origin-bottom rounded-b-[4px] shadow-[0_12px_26px_rgba(0,0,0,0.42)] flex flex-col items-center justify-end pb-3 will-change-transform overflow-hidden"
                  style={{
                    height: '420px',
                    transform: `translate3d(0, ${baseStrapLen - 420}px, 0)`,
                    backgroundColor: ID_CARD_CONFIG.colors.strapBg,
                    backgroundImage:
                      'linear-gradient(90deg, rgba(16,24,0,0.22) 0%, rgba(255,255,255,0.24) 24%, rgba(255,255,255,0.42) 50%, rgba(255,255,255,0.16) 78%, rgba(16,24,0,0.26) 100%), repeating-linear-gradient(45deg, rgba(0,0,0,0.065) 0px, rgba(0,0,0,0.065) 2px, transparent 2px, transparent 4px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 2px, transparent 2px, transparent 4px)',
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-1.5 border-l border-dashed border-[#243000]/40"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-1.5 border-r border-dashed border-[#243000]/40"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-1.5 bottom-9 border-t border-dashed border-[#243000]/30"
                  />
                  <StarburstShape className="relative z-10 h-4 w-4 sm:h-5 sm:w-5 text-[#18181B] mb-2" />
                  <span
                    className="relative z-10 h-2.5 w-2.5 rounded-full shadow-[inset_0_1px_2px_rgba(255,255,255,0.95),0_1px_3px_rgba(0,0,0,0.65)]"
                    style={{
                      background: 'radial-gradient(circle at 35% 30%, #ffffff, #a1a1aa 58%, #3f3f46)',
                    }}
                  />
                </div>
              </div>

              {/* 2. Physically Coupled Clasp + Connector + 3D Flippable ID Card */}
              <div
                ref={claspJointRef}
                data-testid="id-card-clasp-joint"
                className="absolute top-0 left-1/2 will-change-transform"
                style={{
                  transform: `translate3d(-50%, ${baseStrapLen - strapToBailOverlap}px, 0)`,
                  transformStyle: 'preserve-3d',
                }}
              >
                <div
                  ref={hookSwingRef}
                  data-testid="id-card-swivel-hook"
                  className="relative z-20 flex flex-col items-center origin-top will-change-transform pointer-events-none"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <MetallicSwivelHookAndConnector isCompact={isCompact} />
                </div>

                {/* 3. Interactive ID Card Pivot (touch-pan-y allows smooth vertical mobile page scroll) */}
                <div
                  ref={cardPivotRef}
                  data-testid="id-card-drop-wrapper"
                  role="button"
                  tabIndex={0}
                  aria-pressed={isFlipped}
                  aria-label={`${ID_CARD_CONFIG.name} ID pass (${isFlipped ? 'back side' : 'front side'}). Press Enter or Space to flip, or drag to swing.`}
                  draggable={false}
                  onDragStart={(e) => e.preventDefault()}
                  onPointerDown={handleCardPointerDown}
                  onPointerMove={handleCardPointerMove}
                  onKeyDown={handleCardKeyDown}
                  className="relative z-10 will-change-transform touch-pan-y cursor-grab active:cursor-grabbing rounded-[24px] sm:rounded-[28px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF00] focus-visible:ring-offset-4 focus-visible:ring-offset-[#3B088C]"
                  style={{
                    marginTop: `${isCompact ? -22 : -29}px`,
                    transformOrigin: `50% ${slotCenterFromCardTop}px`,
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {/* Framer Motion 3D Flipper Container */}
                  <motion.div
                    data-testid="id-card-flip-container"
                    initial={false}
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 220, damping: 24, mass: 0.9 }
                    }
                    className="relative w-[256px] sm:w-[348px] md:w-[376px]"
                    style={{
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    {/* FRONT FACE */}
                    <div
                      ref={cardBodyRef}
                      data-testid="id-card-3d-body"
                      aria-hidden={isFlipped}
                      draggable={false}
                      onDragStart={(e) => e.preventDefault()}
                      className={`relative w-full rounded-[24px] sm:rounded-[28px] px-4 pt-8 pb-4 sm:px-7 sm:pt-12 sm:pb-6 ${
                        isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
                      }`}
                      style={{
                        backgroundColor: ID_CARD_CONFIG.colors.frontBg,
                        color: ID_CARD_CONFIG.colors.frontText,
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transformStyle: 'preserve-3d',
                        boxShadow:
                          '0px 28px 46px -14px rgba(10, 4, 24, 0.64), 0 0 0 1px rgba(255,255,255,0.55), inset 0 1px 0 rgba(255,255,255,0.92)',
                      }}
                    >
                      {/* Die-Cut Lanyard Punch Slot at Top Center */}
                      <div
                        aria-hidden="true"
                        className="mx-auto -mt-4 sm:-mt-6 mb-3 sm:mb-5 h-3 w-14 sm:h-4 sm:w-20 rounded-full shadow-[inset_0_2px_5px_rgba(0,0,0,0.75),0_1px_0_rgba(255,255,255,0.82)]"
                        style={{ backgroundColor: ID_CARD_CONFIG.colors.punchSlotBg }}
                      />

                      {/* Holographic & Cursor-Following Specular Sheen Overlays */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-[24px] sm:rounded-[28px] overflow-hidden"
                      >
                        <div
                          ref={holoFrontRef}
                          className="absolute -inset-[28%] transition-opacity duration-300 will-change-transform"
                          style={{
                            opacity: reducedMotion ? 0 : 0.09,
                            background:
                              'linear-gradient(128deg, rgba(168,85,247,0) 15%, rgba(217,255,0,0.34) 36%, rgba(192,132,252,0.42) 52%, rgba(56,189,248,0.3) 68%, rgba(255,255,255,0) 85%)',
                            mixBlendMode: 'multiply',
                          }}
                        />
                        <div
                          ref={glareFrontRef}
                          className="absolute -inset-[45%] transition-opacity duration-200 will-change-transform"
                          style={{
                            opacity: reducedMotion ? 0 : 0.28,
                            background:
                              'radial-gradient(circle 250px at 50% 50%, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.18) 42%, rgba(255,255,255,0) 76%)',
                            mixBlendMode: 'soft-light',
                          }}
                        />
                      </div>

                      <div className="relative z-10" style={{ transformStyle: 'preserve-3d' }}>
                        <motion.div
                          initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                          animate={hasEntered ? { opacity: 1, y: 0 } : undefined}
                          transition={{
                            duration: reducedMotion ? 0.01 : 0.45,
                            delay: reducedMotion ? 0 : 0.34,
                          }}
                          style={{ transform: reducedMotion ? undefined : 'translateZ(18px)' }}
                        >
                          <div className="text-[10px] sm:text-xs font-medium tracking-[0.34em] text-[#1D1D24] uppercase">
                            {ID_CARD_CONFIG.roleTop}
                          </div>
                          <div className="mt-0.5 text-[20px] sm:text-[29px] font-black tracking-tight leading-[0.94]">
                            {ID_CARD_CONFIG.roleLine1}
                            <br />
                            <span className="inline-flex items-baseline gap-2">
                              <span>{ID_CARD_CONFIG.roleLine2}</span>
                              <span
                                aria-hidden="true"
                                className="inline-block h-2 w-2 sm:h-3 sm:w-3 rounded-full bg-[#C6F600] shadow-[0_0_8px_rgba(198,246,0,0.55)]"
                              />
                            </span>
                          </div>
                        </motion.div>

                        <div
                          className="mt-3 sm:mt-5 flex items-stretch gap-2.5 sm:gap-4"
                          style={{ transformStyle: 'preserve-3d' }}
                        >
                          <div
                            className="flex items-center gap-2 sm:gap-3 shrink-0"
                            style={{ transform: reducedMotion ? undefined : 'translateZ(20px)' }}
                          >
                            <div className="flex flex-col justify-between gap-1.5 sm:gap-2.5 py-0.5">
                              {TECH_ITEMS.map((item, idx) => (
                                <motion.div
                                  key={item.id}
                                  initial={
                                    reducedMotion
                                      ? { opacity: 1, x: 0, scale: 1 }
                                      : { opacity: 0, x: -10, scale: 0.85 }
                                  }
                                  animate={hasEntered ? { opacity: 1, x: 0, scale: 1 } : undefined}
                                  transition={{
                                    duration: reducedMotion ? 0.01 : 0.36,
                                    delay: reducedMotion ? 0 : 0.48 + idx * 0.055,
                                    ease: [0.23, 1, 0.32, 1],
                                  }}
                                >
                                  <TechStackIcon id={item.id} label={item.label} />
                                </motion.div>
                              ))}
                            </div>
                            <div aria-hidden="true" className="w-px self-stretch bg-zinc-400/75" />
                          </div>

                          <motion.div
                            initial={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94 }}
                            animate={hasEntered ? { opacity: 1, scale: 1 } : undefined}
                            transition={{
                              duration: reducedMotion ? 0.01 : 0.5,
                              delay: reducedMotion ? 0 : 0.42,
                              ease: [0.23, 1, 0.32, 1],
                            }}
                            className="relative flex-1 aspect-square overflow-hidden rounded-2xl bg-[#270A54] shadow-[0_10px_24px_-8px_rgba(24,8,48,0.45)] ring-1 ring-black/10"
                            style={{ transform: reducedMotion ? undefined : 'translateZ(26px)' }}
                          >
                            {!portraitFailed ? (
                              <OptimizedPicture
                                src={ID_CARD_CONFIG.photoSrc}
                                alt={ID_CARD_CONFIG.photoAlt}
                                width={328}
                                height={328}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                draggable={false}
                                onDragStart={(e) => e.preventDefault()}
                                onError={() => setPortraitFailed(true)}
                                className="h-full w-full object-cover object-center scale-[1.04] pointer-events-none select-none"
                              />
                            ) : (
                              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-violet-900 via-purple-950 to-black p-4 text-center">
                                <span className="text-2xl font-black tracking-tight text-white">
                                  {ID_CARD_CONFIG.initials}
                                </span>
                                <span className="mt-1 text-xs font-medium text-violet-200">
                                  {ID_CARD_CONFIG.name}
                                </span>
                              </div>
                            )}
                          </motion.div>
                        </div>

                        <motion.div
                          initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                          animate={hasEntered ? { opacity: 1, y: 0 } : undefined}
                          transition={{
                            duration: reducedMotion ? 0.01 : 0.45,
                            delay: reducedMotion ? 0 : 0.68,
                          }}
                          className="mt-3 sm:mt-5 text-center"
                          style={{ transform: reducedMotion ? undefined : 'translateZ(22px)' }}
                        >
                          <div className="relative inline-block px-2 sm:px-3">
                            <motion.span
                              aria-hidden="true"
                              initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                              animate={hasEntered ? { scaleX: 1 } : undefined}
                              transition={{
                                duration: reducedMotion ? 0.01 : 0.52,
                                delay: reducedMotion ? 0 : 0.74,
                                ease: [0.23, 1, 0.32, 1],
                              }}
                              className="absolute left-0 right-0 bottom-0.5 sm:bottom-1 h-2 sm:h-3 origin-left"
                              style={{ backgroundColor: ID_CARD_CONFIG.colors.accentHighlighter }}
                            />
                            <h2 className="relative z-10 text-[18px] sm:text-[25px] font-black tracking-tight leading-none">
                              {ID_CARD_CONFIG.name}
                            </h2>
                          </div>

                          <p
                            className="mt-1 text-[11px] sm:text-sm font-medium tracking-normal"
                            style={{ color: ID_CARD_CONFIG.colors.frontSubtext }}
                          >
                            {ID_CARD_CONFIG.subtitle}
                          </p>
                        </motion.div>

                        <motion.div
                          initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                          animate={hasEntered ? { opacity: 1, y: 0 } : undefined}
                          transition={{
                            duration: reducedMotion ? 0.01 : 0.45,
                            delay: reducedMotion ? 0 : 0.82,
                          }}
                          className="mt-3 sm:mt-5 pt-1.5 sm:pt-2 flex items-center justify-between gap-2 sm:gap-3"
                          style={{ transform: reducedMotion ? undefined : 'translateZ(16px)' }}
                        >
                          <div className="flex flex-col items-start">
                            <div
                              aria-hidden="true"
                              className="flex h-5 sm:h-7 items-stretch gap-[1px] sm:gap-[2px]"
                            >
                              {BARCODE_BAR_WIDTHS.map((widthUnit, idx) => (
                                <span
                                  key={idx}
                                  className="bg-[#111116]"
                                  style={{
                                    width: `${widthUnit === 1 ? 1.4 : widthUnit === 2 ? 2.2 : 3.1}px`,
                                  }}
                                />
                              ))}
                            </div>
                            <span className="mt-1 text-[10px] sm:text-xs font-semibold tracking-wide text-[#1A1A22] tabular-nums">
                              {ID_CARD_CONFIG.badgeId}
                            </span>
                          </div>

                          <div aria-hidden="true" className="h-8 sm:h-9 w-px bg-zinc-400/75 shrink-0" />

                          <div className="flex items-start gap-1.5 sm:gap-2 text-left pr-0.5 sm:pr-1">
                            <span
                              aria-hidden="true"
                              className="mt-1 h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0 rounded-full bg-[#B9F200]"
                            />
                            <div className="text-[10px] sm:text-xs font-semibold leading-tight tracking-tight text-[#1A1A22]">
                              {ID_CARD_CONFIG.availabilityPrimary}
                              <span className="block font-medium text-[#272730]">
                                {ID_CARD_CONFIG.availabilitySecondary}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      </div>
                    </div>

                    {/* BACK FACE (Rotated 180deg in 3D space) */}
                    <div
                      data-testid="id-card-back-face"
                      aria-hidden={!isFlipped}
                      className={`absolute inset-0 w-full h-full rounded-[24px] sm:rounded-[28px] px-4 pt-8 pb-4 sm:px-7 sm:pt-12 sm:pb-6 flex flex-col justify-between border border-violet-300/25 ${
                        isFlipped ? 'pointer-events-auto' : 'pointer-events-none'
                      }`}
                      style={{
                        backgroundColor: ID_CARD_CONFIG.colors.backBg,
                        color: ID_CARD_CONFIG.colors.backText,
                        transform: 'rotateY(180deg)',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transformStyle: 'preserve-3d',
                        boxShadow:
                          '0px 28px 46px -14px rgba(10, 4, 24, 0.72), inset 0 1px 0 rgba(255,255,255,0.18)',
                      }}
                    >
                      {/* Die-Cut Lanyard Punch Slot Matching Front */}
                      <div
                        aria-hidden="true"
                        className="mx-auto -mt-4 sm:-mt-6 mb-2 sm:mb-4 h-3 w-14 sm:h-4 sm:w-20 rounded-full shadow-[inset_0_2px_5px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.2)]"
                        style={{ backgroundColor: ID_CARD_CONFIG.colors.punchSlotBg }}
                      />

                      {/* Back-Face Holographic & Specular Shine */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-[24px] sm:rounded-[28px] overflow-hidden"
                      >
                        <div
                          ref={holoBackRef}
                          className="absolute -inset-[28%] transition-opacity duration-300 will-change-transform"
                          style={{
                            opacity: reducedMotion ? 0 : 0.09,
                            background:
                              'linear-gradient(128deg, rgba(168,85,247,0) 15%, rgba(217,255,0,0.22) 36%, rgba(192,132,252,0.28) 52%, rgba(56,189,248,0.2) 68%, rgba(255,255,255,0) 85%)',
                            mixBlendMode: 'screen',
                          }}
                        />
                        <div
                          ref={glareBackRef}
                          className="absolute -inset-[45%] transition-opacity duration-200 will-change-transform"
                          style={{
                            opacity: reducedMotion ? 0 : 0.28,
                            background:
                              'radial-gradient(circle 250px at 50% 50%, rgba(255,255,255,0.48) 0%, rgba(255,255,255,0.12) 42%, rgba(255,255,255,0) 76%)',
                            mixBlendMode: 'soft-light',
                          }}
                        />
                      </div>

                      <div className="relative z-10 flex-1 flex flex-col justify-between gap-3 sm:gap-4">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[10px] sm:text-xs font-medium tracking-[0.18em] text-violet-300 uppercase">
                            <span>{ID_CARD_CONFIG.backPassHeader}</span>
                            <span className="tabular-nums text-[#D9FF00]">{ID_CARD_CONFIG.badgeId}</span>
                          </div>
                          <h4 className="mt-2 sm:mt-3 text-lg sm:text-2xl font-black tracking-tight text-white">
                            {ID_CARD_CONFIG.name}
                          </h4>
                          <p
                            className="mt-1 sm:mt-1.5 text-[11px] sm:text-sm leading-relaxed"
                            style={{ color: ID_CARD_CONFIG.colors.backSubtext }}
                          >
                            {ID_CARD_CONFIG.backSummary}
                          </p>
                        </div>

                        {/* Keyboard-Accessible Direct Links Inside Flipped Card */}
                        <div className="space-y-1.5 sm:space-y-2 border-y border-white/15 py-2.5 sm:py-3.5">
                          {ID_CARD_CONFIG.links.map((item) => {
                            const Icon = getLinkIcon(item.id);
                            return (
                              <a
                                key={item.id}
                                href={item.href}
                                target={item.external ? '_blank' : undefined}
                                rel={item.external ? 'noopener noreferrer' : undefined}
                                tabIndex={isFlipped ? 0 : -1}
                                onClick={(e) => e.stopPropagation()}
                                className="flex min-h-[40px] sm:min-h-[44px] items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs sm:text-sm text-white/90 hover:bg-white/10 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF00]"
                              >
                                <span className="inline-flex items-center gap-2 font-semibold">
                                  <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#D9FF00]" aria-hidden="true" />
                                  <span>{item.label}</span>
                                </span>
                                <span className="text-[11px] sm:text-xs text-violet-200/80 truncate">
                                  {item.handle}
                                </span>
                              </a>
                            );
                          })}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <button
                            type="button"
                            tabIndex={isFlipped ? 0 : -1}
                            onClick={(e) => {
                              e.stopPropagation();
                              onWorkTogether();
                            }}
                            className="inline-flex min-h-[40px] sm:min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] sm:text-xs font-extrabold tracking-wider text-[#111116] transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer whitespace-nowrap"
                            style={{ backgroundColor: ID_CARD_CONFIG.colors.accentLime }}
                          >
                            <span>Book Project</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            tabIndex={isFlipped ? 0 : -1}
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsFlipped(false);
                            }}
                            className="inline-flex min-h-[40px] sm:min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-2 text-[11px] sm:text-xs font-semibold text-white hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF00] cursor-pointer whitespace-nowrap"
                          >
                            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Front</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
