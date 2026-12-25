import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Instagram, MessageCircle, RotateCw } from 'lucide-react';
import {
  BARCODE_BAR_WIDTHS,
  classifyCardPointerGesture,
  computeLanyardKinematics,
  createInitialLanyardState,
  resolveIdCardDeviceProfile,
  resolveLanyardDeviceConfig,
  stepLanyardSimulation,
  type CardPointerGesture,
  type LanyardPhysicsState,
} from '../utils/idCardPhysics';

/**
 * Edit name, portrait photo, contact links, and palette colors in one place.
 */
export const ID_CARD_CONFIG = {
  name: 'PIYUSH NANDWAR',
  initials: 'PN',
  roleTop: 'WEBSITE',
  roleLine1: 'DESIGNER &',
  roleLine2: 'DEVELOPER',
  subtitle: 'Website Designer & Developer',
  badgeId: 'ID : PN-0726',
  statusPrimary: 'Available',
  statusSecondary: 'for Projects',
  portraitWebp: '/assets/aistudio/piyush-id-portrait.webp',
  portraitFallback: '/assets/aistudio/piyush-id-portrait.png',
  instagramHref: 'https://www.instagram.com/_.piyuuuuush_/',
  instagramHandle: '@_.piyuuuuush_',
  whatsappHref: 'https://wa.me/916267305466',
  whatsappLabel: '+91 62673 05466',
  colors: {
    sectionBackground: 'transparent',
    spotlight:
      'radial-gradient(circle, rgba(168, 85, 247, 0.34) 0%, rgba(124, 58, 237, 0.14) 44%, rgba(0, 0, 0, 0) 74%)',
    accent: '#C084FC',
    accentStrong: '#A855F7',
    frontBg: '#F4F0FA',
    frontText: '#0F0A1C',
    frontSubtext: '#3B3154',
    backBg: '#0E081D',
    backText: '#F5F3FF',
    strapBg: '#6D28D9',
    punchSlotBg: '#1C0F38',
  },
} as const;

interface FinalIDCardSectionProps {
  onWorkTogether?: () => void;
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
      {Array.from({ length: 24 }).map((_, index) => (
        <span key={index} className="h-1.5 w-1.5 rounded-full bg-violet-100/45" />
      ))}
    </div>
  );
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
          <ellipse cx="12" cy="12" rx="8.5" ry="3.3" transform="rotate(60 12 12)" stroke="currentColor" strokeWidth="1.35" />
          <ellipse cx="12" cy="12" rx="8.5" ry="3.3" transform="rotate(120 12 12)" stroke="currentColor" strokeWidth="1.35" />
        </svg>
      )}
      {id === 'next' && (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white" fill="none" aria-hidden="true">
          <path d="M7.5 17V7L17.5 19" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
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

const TECH_ITEMS: Array<{ id: 'code' | 'figma' | 'react' | 'next' | 'tailwind'; label: string }> = [
  { id: 'code', label: 'Clean Semantic Code' },
  { id: 'figma', label: 'Figma UI/UX' },
  { id: 'react', label: 'React Architecture' },
  { id: 'next', label: 'Next.js Applications' },
  { id: 'tailwind', label: 'Tailwind CSS Systems' },
];

function MetallicSwivelHookAndConnector({ isCompact }: { isCompact: boolean }) {
  return (
    <div className="relative flex flex-col items-center pointer-events-none select-none">
      <svg
        viewBox="0 0 120 144"
        className={
          isCompact
            ? 'h-[62px] w-[50px] drop-shadow-[0_10px_14px_rgba(0,0,0,0.46)]'
            : 'h-[84px] w-[68px] drop-shadow-[0_14px_20px_rgba(0,0,0,0.48)]'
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
          <linearGradient id="clip-chrome-h" x1="16" y1="0" x2="104" y2="0" gradientUnits="userSpaceOnUse">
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
        <path d="M24 14 H96" stroke="#FFFFFF" strokeOpacity="0.68" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="48" y="48" width="24" height="14" rx="5" fill="url(#clip-chrome-h)" />
        <rect x="44" y="59" width="32" height="10" rx="5" fill="url(#clip-chrome-v)" />
        <path d="M72 84 L86 90 C90 92 90 98 85 99 L71 96 Z" fill="url(#clip-chrome-v)" />
        <path
          d="M49 69 H71 L73 99 C77 107 77 119 71 128 C66 135 54 137 47 130 C40 123 41 110 47 100 L49 69 Z"
          fill="url(#clip-chrome-h)"
        />
        <path
          d="M55 95 C51 104 50 118 54 124 C58 129 64 127 67 120 C70 113 69 103 65 95 Z"
          fill="#120B24"
          fillOpacity="0.92"
        />
        <path d="M46 102 L44 122" stroke="#E4E4E7" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="60" cy="54" r="3" fill="url(#rivet-chrome)" />
      </svg>

      <svg
        viewBox="0 0 36 36"
        className={
          isCompact
            ? '-mt-[11px] h-[18px] w-[18px] drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]'
            : '-mt-[14px] h-[22px] w-[22px] drop-shadow-[0_5px_10px_rgba(0,0,0,0.48)]'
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
      </svg>
    </div>
  );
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

  const [hasEntered, setHasEntered] = useState(false);
  const [isInViewport, setIsInViewport] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );
  const [cardHeight, setCardHeight] = useState(() => (viewportWidth < 640 ? 440 : 542));
  const [deviceProfile, setDeviceProfile] = useState(() =>
    resolveIdCardDeviceProfile(
      typeof window !== 'undefined' ? window.innerWidth : 1440,
      false,
      false
    )
  );

  const reducedMotion = deviceProfile.mode === 'reduced';
  const isCompact = viewportWidth < 640;
  const lanyardConfig = resolveLanyardDeviceConfig(viewportWidth, reducedMotion);

  const baseStrapLen = lanyardConfig.baseStrapLength;
  const strapToBailOverlap = 10;
  const cardTopFromBail = isCompact ? 46 : 64;
  const slotCenterFromCardTop = isCompact ? 22 : 28;
  const stageReservedHeight =
    baseStrapLen - strapToBailOverlap + cardTopFromBail + cardHeight + (isCompact ? 12 : 10);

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
    allowHoverTilt: lanyardConfig.allowHoverTilt,
    reducedMotion,
  });
  configRef.current = {
    baseStrapLen,
    swingScale: lanyardConfig.swingScale,
    allowHoverTilt: lanyardConfig.allowHoverTilt,
    reducedMotion,
  };

  useEffect(() => {
    const updateProfile = () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      setViewportWidth(window.innerWidth);
      setDeviceProfile(resolveIdCardDeviceProfile(window.innerWidth, coarse, reduced));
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
      if (measured > 260) {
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
    if (rect.top <= window.innerHeight * 0.96 && rect.bottom >= 0) {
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
      { threshold: 0.04, rootMargin: '120px 0px 120px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [deviceProfile.mode]);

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
      const scale = interactionRef.current.isDragging
        ? 1.022
        : interactionRef.current.isHovered && cfg.allowHoverTilt
          ? 1.015
          : 1;
      cardPivotRef.current.style.transform = `rotateZ(${kin.cardLocalRotateZDeg}deg) rotateX(${s.pitchX.toFixed(2)}deg) rotateY(${s.yawY.toFixed(2)}deg) scale(${scale})`;
    }

    const ptrX =
      interactionRef.current.isHovered || interactionRef.current.isDragging
        ? interactionRef.current.pointerRatioX * 100
        : 50 + s.yawY * 1.8;
    const ptrY =
      interactionRef.current.isHovered || interactionRef.current.isDragging
        ? interactionRef.current.pointerRatioY * 100
        : 36 - s.pitchX * 1.6;
    const nextGlare = cfg.reducedMotion
      ? '0'
      : interactionRef.current.isDragging || interactionRef.current.isHovered
        ? '0.68'
        : '0.24';
    const glareTransform = `translate3d(${((ptrX - 50) * 0.52).toFixed(1)}%, ${((ptrY - 50) * 0.52).toFixed(1)}%, 0)`;

    if (glareFrontRef.current) {
      glareFrontRef.current.style.opacity = nextGlare;
      glareFrontRef.current.style.transform = glareTransform;
    }
    if (glareBackRef.current) {
      glareBackRef.current.style.opacity = nextGlare;
      glareBackRef.current.style.transform = glareTransform;
    }

    const nextHolo = cfg.reducedMotion
      ? '0'
      : interactionRef.current.isDragging || interactionRef.current.isHovered
        ? '0.22'
        : '0.08';
    const holoTransform = `translate3d(${(s.yawY * 0.85).toFixed(1)}%, ${(-s.pitchX * 0.55).toFixed(1)}%, 0)`;

    if (holoFrontRef.current) {
      holoFrontRef.current.style.opacity = nextHolo;
      holoFrontRef.current.style.transform = holoTransform;
    }
    if (holoBackRef.current) {
      holoBackRef.current.style.opacity = nextHolo;
      holoBackRef.current.style.transform = holoTransform;
    }
  };

  useEffect(() => {
    if (!hasEntered || hasInitializedDropRef.current) return;
    hasInitializedDropRef.current = true;
    simStateRef.current = createInitialLanyardState(reducedMotion);
    applyVisualTransforms(simStateRef.current);
  }, [hasEntered, reducedMotion]);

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
          swingScale: cfg.swingScale,
        },
        dt
      );
      simStateRef.current = next;
      applyVisualTransforms(next);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, hasEntered, isInViewport]);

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

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const targetNode = e.target as HTMLElement | null;
    if (targetNode?.closest('a, button')) return;

    if (e.pointerType === 'mouse') e.preventDefault();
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

      const wasPendingTap = ev.type === 'pointerup' && interactionRef.current.gesture === 'pending';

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

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsFlipped((prev) => !prev);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="id-card-showcase"
      data-testid="final-id-card-section"
      aria-labelledby="final-id-cta-heading"
      className="relative z-10 pt-24 pb-28 sm:pt-28 sm:pb-24 px-4 sm:px-6 lg:px-8 scroll-mt-24 overflow-visible"
      style={{ background: ID_CARD_CONFIG.colors.sectionBackground }}
    >
      {/* Unified Rounded Glass Boundary — ambient layer stays clipped while floating card & starbursts stay fully visible */}
      <div className="glass-panel relative mx-auto max-w-6xl 2xl:max-w-[1320px] min-[2200px]:max-w-[1440px] overflow-visible rounded-[32px] sm:rounded-[40px] px-4 min-[360px]:px-5 pt-6 pb-10 sm:px-10 sm:pt-8 sm:pb-12 lg:px-14 bg-[#0B0718]/55 border border-white/15">
        {/* Soft Ambient Background Graphics & Clipped Theme Ribbons */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          <div
            className="absolute top-1/2 left-1/2 lg:left-[70%] -translate-x-1/2 -translate-y-1/2 h-[480px] w-[480px] sm:h-[680px] sm:w-[680px] rounded-full"
            style={{ background: ID_CARD_CONFIG.colors.spotlight }}
          />
          <div
            className="absolute -top-24 -left-24 h-[340px] w-[340px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(139, 92, 246, 0.22) 0%, rgba(139, 92, 246, 0) 70%)',
            }}
          />

          <DotMatrixGrid className="hidden md:grid absolute top-28 left-8 opacity-25" />
          <DotMatrixGrid className="hidden lg:grid absolute top-28 right-8 opacity-25" />

          <span className="hidden sm:block absolute top-8 left-8 text-[4.25rem] lg:text-[5.5rem] font-extrabold tracking-tight leading-none text-violet-200/[0.06] select-none">
            Web
          </span>
          <span className="hidden sm:block absolute bottom-6 left-10 text-[4rem] lg:text-[5rem] font-black tracking-tight leading-none text-violet-200/[0.05] select-none">
            UI/UX
          </span>
          <span className="hidden md:block absolute top-8 right-8 text-[4.25rem] lg:text-[5.5rem] font-black tracking-tight leading-none text-violet-200/[0.06] select-none">
            Dev
          </span>
          <span
            className="hidden lg:block absolute bottom-6 left-[34%] text-[3.25rem] lg:text-[4rem] font-bold tracking-tight leading-none select-none opacity-55"
            style={{
              color: 'transparent',
              WebkitTextStroke: '1px rgba(196, 181, 253, 0.16)',
            }}
          >
            Designer
          </span>

          {/* Subtle Theme-Matched Orchid Curved Ribbon */}
          <svg
            viewBox="0 0 1440 720"
            preserveAspectRatio="none"
            className="hidden md:block absolute inset-0 h-full w-full opacity-55"
            fill="none"
          >
            <defs>
              <linearGradient id="id-ribbon-violet" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#A855F7" stopOpacity="0" />
                <stop offset="30%" stopColor="#C084FC" stopOpacity="0.55" />
                <stop offset="72%" stopColor="#E9D5FF" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#9333EA" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M-40 540 C280 480 540 580 880 350 C1080 215 1240 165 1500 120"
              stroke="url(#id-ribbon-violet)"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>

          {/* Subtle inner top sheen matching glass-hero */}
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-200/30 to-transparent" />
        </div>

        {/* Main Split Layout: Desktop = Headline & Buttons Left, Card Right | Mobile = Smaller Card Above Headline */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10">
          {/* Copy & CTA Column */}
          <motion.div
            initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            animate={hasEntered ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: reducedMotion ? 0.01 : 0.48, delay: reducedMotion ? 0 : 0.14 }}
            className="order-2 lg:order-1 lg:col-span-6 text-center lg:text-left"
          >
            <p className="text-xs font-medium tracking-widest text-violet-300 uppercase mb-3">
              Direct Collaboration · Creator Pass
            </p>

            <h2
              id="final-id-cta-heading"
              className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-white"
            >
              Let’s Build Something{' '}
              <span className="font-serif italic font-semibold gradient-text pr-1.5">Amazing</span>
            </h2>

            <p className="mt-4 max-w-lg mx-auto lg:mx-0 text-sm sm:text-base text-zinc-300 leading-relaxed">
              Ready to elevate your digital presence? Let’s craft a bold, high-converting website or
              interactive experience tailored to your brand.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={onWorkTogether}
                data-testid="final-id-cta-button"
                className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#F3E8FF] via-[#D8B4FE] to-[#A855F7] px-7 py-3 text-sm font-bold tracking-wide text-[#0E071D] shadow-[0_14px_34px_-10px_rgba(168,85,247,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-300/80 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Let’s Work Together</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setIsFlipped((prev) => !prev)}
                aria-pressed={isFlipped}
                data-testid="id-card-flip-button"
                className="glass-btn-subtle inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold tracking-wide text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/[0.18] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-400 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCw className="h-4 w-4 text-violet-300" aria-hidden="true" />
                <span>{isFlipped ? 'Flip Back' : 'Flip Card'}</span>
              </button>
            </div>
          </motion.div>

          {/* Interactive Lanyard ID Card Column */}
          <div className="order-1 lg:order-2 lg:col-span-6 relative z-20 flex flex-col items-center">
            <div
              ref={stageRef}
              data-testid="id-card-interactive-stage"
              data-dragging={isDragging ? 'true' : 'false'}
              data-flipped={isFlipped ? 'true' : 'false'}
              onPointerMove={handleStagePointerMove}
              onPointerEnter={handleStagePointerEnter}
              onPointerLeave={handleStagePointerLeave}
              className="relative w-full max-w-[440px] flex flex-col items-center select-none pt-1 pb-4 overflow-visible"
              style={{
                perspective: '1500px',
                minHeight: `${stageReservedHeight}px`,
              }}
            >
              {/* Top Center Anchor Grommet */}
              <div
                aria-hidden="true"
                className="pointer-events-none relative z-30 h-2.5 w-[72px] sm:w-[92px] rounded-full bg-[#120A26] border border-violet-200/30 shadow-[inset_0_2px_4px_rgba(0,0,0,0.85),0_4px_14px_rgba(168,85,247,0.28)]"
              />

              {/* Decorative Violet Starbursts — positioned cleanly behind the card */}
              <motion.div
                aria-hidden="true"
                initial={reducedMotion ? { opacity: 0.72, scale: 1 } : { opacity: 0, scale: 0.78 }}
                animate={hasEntered ? { opacity: 0.75, scale: 1 } : undefined}
                transition={{ duration: reducedMotion ? 0.01 : 0.5 }}
                className="pointer-events-none absolute top-[156px] sm:top-[196px] left-1 sm:left-0 z-0"
                style={{ color: ID_CARD_CONFIG.colors.accent }}
              >
                <StarburstShape className="h-14 w-14 sm:h-20 sm:w-20 drop-shadow-[0_10px_24px_rgba(192,132,252,0.35)]" />
              </motion.div>

              <motion.div
                aria-hidden="true"
                initial={reducedMotion ? { opacity: 0.72, scale: 1 } : { opacity: 0, scale: 0.78 }}
                animate={hasEntered ? { opacity: 0.75, scale: 1 } : undefined}
                transition={{ duration: reducedMotion ? 0.01 : 0.5, delay: reducedMotion ? 0 : 0.14 }}
                className="pointer-events-none absolute bottom-5 right-1 sm:bottom-6 sm:right-0 z-0"
                style={{ color: ID_CARD_CONFIG.colors.accentStrong }}
              >
                <StarburstShape className="h-11 w-11 sm:h-14 sm:w-14 drop-shadow-[0_8px_20px_rgba(168,85,247,0.32)]" />
              </motion.div>

              {/* Non-rotating horizontal grommet mask keeps the swinging strap tucked cleanly inside the top slot */}
              <div
                className="pointer-events-none absolute inset-x-0 top-[9px] z-20"
                style={{ clipPath: 'inset(0px -600px -1200px -600px)' }}
              >
                {/* Coupled Pendulum Assembly */}
                <div
                  ref={strapPivotRef}
                  data-testid="id-card-strap-pivot"
                  className="pointer-events-none absolute top-0 left-1/2 origin-top will-change-transform"
                  style={{ transform: 'translate3d(-50%, 0, 0)', transformStyle: 'preserve-3d' }}
                >
                  {/* Woven Violet Lanyard Strap */}
                  <div className="pointer-events-none relative z-10">
                  <div
                    ref={strapFabricRef}
                    data-testid="id-card-strap"
                    className="pointer-events-none relative z-10 w-10 sm:w-[48px] origin-bottom rounded-b-[4px] shadow-[0_12px_26px_rgba(0,0,0,0.48)] flex flex-col items-center justify-end pb-3 will-change-transform overflow-hidden"
                    style={{
                      height: '420px',
                      transform: `translate3d(0, ${baseStrapLen - 420}px, 0)`,
                      backgroundColor: ID_CARD_CONFIG.colors.strapBg,
                      backgroundImage:
                        'linear-gradient(90deg, rgba(16,8,34,0.36) 0%, rgba(233,213,255,0.22) 24%, rgba(245,243,255,0.34) 50%, rgba(192,132,252,0.18) 78%, rgba(16,8,34,0.38) 100%), repeating-linear-gradient(45deg, rgba(0,0,0,0.1) 0px, rgba(0,0,0,0.1) 2px, transparent 2px, transparent 4px)',
                    }}
                  >
                    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1.5 border-l border-dashed border-violet-200/45" />
                    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-1.5 border-r border-dashed border-violet-200/45" />
                    <span aria-hidden="true" className="pointer-events-none absolute inset-x-1.5 bottom-8 border-t border-dashed border-violet-200/35" />
                    <StarburstShape className="relative z-10 h-4 w-4 sm:h-5 sm:w-5 text-[#F5F3FF] mb-1.5" />
                    <span
                      className="relative z-10 h-2.5 w-2.5 rounded-full shadow-[inset_0_1px_2px_rgba(255,255,255,0.95),0_1px_3px_rgba(0,0,0,0.65)]"
                      style={{ background: 'radial-gradient(circle at 35% 30%, #ffffff, #a1a1aa 58%, #3f3f46)' }}
                    />
                  </div>
                </div>

                {/* Metallic Clasp + Flippable ID Card */}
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
                  >
                    <MetallicSwivelHookAndConnector isCompact={isCompact} />
                  </div>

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
                    onKeyDown={handleCardKeyDown}
                    className="pointer-events-auto relative z-10 will-change-transform touch-pan-y cursor-grab active:cursor-grabbing rounded-[24px] sm:rounded-[28px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-400 focus-visible:ring-offset-4 focus-visible:ring-offset-[#0E081D]"
                    style={{
                      marginTop: `${isCompact ? -20 : -26}px`,
                      transformOrigin: `50% ${slotCenterFromCardTop}px`,
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <motion.div
                      data-testid="id-card-flip-container"
                      initial={false}
                      animate={{ rotateY: isFlipped ? 180 : 0 }}
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 230, damping: 25, mass: 0.9 }
                      }
                      className="relative w-[min(262px,calc(100vw-5.25rem))] sm:w-[344px] md:w-[366px]"
                      style={{ transformStyle: 'preserve-3d' }}
                    >
                      {/* FRONT FACE */}
                      <div
                        ref={cardBodyRef}
                        data-testid="id-card-3d-body"
                        aria-hidden={isFlipped}
                        draggable={false}
                        onDragStart={(e) => e.preventDefault()}
                        className={`relative w-full rounded-[24px] sm:rounded-[28px] px-4 pt-7 pb-4 sm:px-6 sm:pt-11 sm:pb-6 ${
                          isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
                        }`}
                        style={{
                          backgroundColor: ID_CARD_CONFIG.colors.frontBg,
                          color: ID_CARD_CONFIG.colors.frontText,
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transformStyle: 'preserve-3d',
                          boxShadow:
                            '0px 28px 48px -14px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(233,213,255,0.65), inset 0 1px 0 rgba(255,255,255,0.95)',
                        }}
                      >
                        {/* Die-Cut Lanyard Punch Slot */}
                        <div
                          aria-hidden="true"
                          className="mx-auto -mt-3.5 sm:-mt-5 mb-3 sm:mb-4 h-3 w-14 sm:h-3.5 sm:w-20 rounded-full shadow-[inset_0_2px_5px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.85)]"
                          style={{ backgroundColor: ID_CARD_CONFIG.colors.punchSlotBg }}
                        />

                        {/* Holographic & Specular Sheen */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-[24px] sm:rounded-[28px] overflow-hidden"
                        >
                          <div
                            ref={holoFrontRef}
                            className="absolute -inset-[28%] transition-opacity duration-300 will-change-transform"
                            style={{
                              opacity: reducedMotion ? 0 : 0.1,
                              background:
                                'linear-gradient(128deg, rgba(168,85,247,0) 15%, rgba(233,213,255,0.45) 36%, rgba(192,132,252,0.45) 54%, rgba(147,51,234,0.28) 70%, rgba(255,255,255,0) 86%)',
                              mixBlendMode: 'multiply',
                            }}
                          />
                          <div
                            ref={glareFrontRef}
                            className="absolute -inset-[45%] transition-opacity duration-200 will-change-transform"
                            style={{
                            opacity: reducedMotion ? 0 : 0.25,
                            background:
                              'radial-gradient(circle 250px at 50% 50%, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.18) 42%, rgba(255,255,255,0) 76%)',
                            mixBlendMode: 'soft-light',
                          }}
                        />
                      </div>

                      <div className="relative z-10" style={{ transformStyle: 'preserve-3d' }}>
                        <motion.div
                          initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                          animate={hasEntered ? { opacity: 1, y: 0 } : undefined}
                          transition={{ duration: reducedMotion ? 0.01 : 0.42, delay: reducedMotion ? 0 : 0.28 }}
                          style={{ transform: reducedMotion ? undefined : 'translateZ(16px)' }}
                        >
                          <div className="text-[10px] sm:text-xs font-semibold tracking-[0.32em] text-[#2B2B36] uppercase">
                            {ID_CARD_CONFIG.roleTop}
                          </div>
                          <div className="mt-0.5 text-[20px] sm:text-[28px] font-black tracking-tight leading-[0.94]">
                            {ID_CARD_CONFIG.roleLine1}
                            <br />
                            <span className="inline-flex items-baseline gap-2">
                              <span>{ID_CARD_CONFIG.roleLine2}</span>
                              <span
                                aria-hidden="true"
                                className="inline-block h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-[#A855F7] ring-2 ring-violet-300/60"
                              />
                            </span>
                          </div>
                        </motion.div>

                        <div
                          className="mt-3 sm:mt-4 flex items-stretch gap-2.5 sm:gap-3.5"
                          style={{ transformStyle: 'preserve-3d' }}
                        >
                          <div
                            className="flex items-center gap-2 sm:gap-2.5 shrink-0"
                            style={{ transform: reducedMotion ? undefined : 'translateZ(18px)' }}
                          >
                            <div className="flex flex-col justify-between gap-1.5 sm:gap-2 py-0.5">
                              {TECH_ITEMS.map((item) => (
                                <TechStackIcon key={item.id} id={item.id} label={item.label} />
                              ))}
                            </div>
                            <div aria-hidden="true" className="w-px self-stretch bg-zinc-400/75" />
                          </div>

                          {/* Original Portrait Image */}
                          <div
                            className="relative flex-1 aspect-square overflow-hidden rounded-2xl bg-[#1E0942] shadow-[0_10px_22px_-8px_rgba(24,8,48,0.48)]"
                            style={{ transform: reducedMotion ? undefined : 'translateZ(22px)' }}
                          >
                            {!portraitFailed ? (
                              <picture>
                                <source srcSet={ID_CARD_CONFIG.portraitWebp} type="image/webp" />
                                <img
                                  src={ID_CARD_CONFIG.portraitFallback}
                                  alt={ID_CARD_CONFIG.name}
                                  width={328}
                                  height={328}
                                  loading="lazy"
                                  draggable={false}
                                  onDragStart={(e) => e.preventDefault()}
                                  onError={() => setPortraitFailed(true)}
                                  className="h-full w-full object-cover object-top pointer-events-none select-none"
                                />
                              </picture>
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-900 via-purple-950 to-black">
                                <span className="text-3xl font-black text-white">
                                  {ID_CARD_CONFIG.initials}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div
                          className="mt-3 sm:mt-4 text-center"
                          style={{ transform: reducedMotion ? undefined : 'translateZ(18px)' }}
                        >
                          <div className="relative inline-block px-2 sm:px-3">
                            <motion.span
                              aria-hidden="true"
                              initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                              animate={hasEntered ? { scaleX: 1 } : undefined}
                              transition={{
                                duration: reducedMotion ? 0.01 : 0.48,
                                delay: reducedMotion ? 0 : 0.56,
                                ease: [0.23, 1, 0.32, 1],
                              }}
                              className="absolute left-0 right-0 bottom-0.5 sm:bottom-1 h-2 sm:h-2.5 origin-left rounded-full"
                              style={{
                                background:
                                  'linear-gradient(90deg, #E9D5FF 0%, #C084FC 55%, #A855F7 100%)',
                              }}
                            />
                            <h2 className="relative z-10 text-[18px] sm:text-[24px] font-black tracking-tight leading-none">
                              {ID_CARD_CONFIG.name}
                            </h2>
                          </div>

                          <p
                            className="mt-1 text-[11px] sm:text-sm font-medium"
                            style={{ color: ID_CARD_CONFIG.colors.frontSubtext }}
                          >
                            {ID_CARD_CONFIG.subtitle}
                          </p>
                        </div>

                        {/* Barcode + ID + Availability Status */}
                        <div
                          className="mt-3 sm:mt-4 pt-2.5 border-t border-zinc-300/80 flex items-center justify-between gap-2.5 sm:gap-3"
                          style={{ transform: reducedMotion ? undefined : 'translateZ(14px)' }}
                        >
                          <div className="flex flex-col items-start gap-1">
                            <div
                              className="flex items-stretch h-7 sm:h-8 gap-[1.5px]"
                              aria-hidden="true"
                            >
                              {BARCODE_BAR_WIDTHS.map((width, idx) => (
                                <span
                                  key={idx}
                                  className="block bg-[#111116]"
                                  style={{ width: `${width}px` }}
                                />
                              ))}
                            </div>
                            <span className="text-[10px] sm:text-[11px] font-semibold tracking-wide text-[#1A1A22] tabular-nums">
                              {ID_CARD_CONFIG.badgeId}
                            </span>
                          </div>

                          <div aria-hidden="true" className="h-9 sm:h-10 w-px bg-zinc-400/75 shrink-0" />

                          <div className="text-left text-[10px] sm:text-xs font-bold leading-tight text-[#111116]">
                            <span>{ID_CARD_CONFIG.statusPrimary}</span>
                            <span className="block font-semibold text-[#2B2B36]">
                              {ID_CARD_CONFIG.statusSecondary}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* BACK FACE */}
                    <div
                      data-testid="id-card-back-face"
                      aria-hidden={!isFlipped}
                      className={`absolute inset-0 w-full h-full rounded-[24px] sm:rounded-[28px] px-4 pt-7 pb-4 sm:px-6 sm:pt-11 sm:pb-6 flex flex-col justify-between border border-violet-300/30 ${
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
                          '0px 28px 46px -14px rgba(10, 4, 24, 0.72), inset 0 1px 0 rgba(255,255,255,0.2)',
                      }}
                    >
                      <div
                        aria-hidden="true"
                        className="mx-auto -mt-3.5 sm:-mt-5 mb-2 sm:mb-3 h-3 w-14 sm:h-3.5 sm:w-20 rounded-full shadow-[inset_0_2px_5px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.2)]"
                        style={{ backgroundColor: ID_CARD_CONFIG.colors.punchSlotBg }}
                      />

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-[24px] sm:rounded-[28px] overflow-hidden"
                      >
                        <div
                          ref={holoBackRef}
                          className="absolute -inset-[28%] transition-opacity duration-300 will-change-transform"
                          style={{
                            opacity: reducedMotion ? 0 : 0.1,
                            background:
                              'linear-gradient(128deg, rgba(168,85,247,0) 15%, rgba(233,213,255,0.22) 36%, rgba(192,132,252,0.32) 54%, rgba(147,51,234,0.22) 70%, rgba(255,255,255,0) 85%)',
                            mixBlendMode: 'screen',
                          }}
                        />
                        <div
                          ref={glareBackRef}
                          className="absolute -inset-[45%] transition-opacity duration-200 will-change-transform"
                          style={{
                            opacity: reducedMotion ? 0 : 0.24,
                            background:
                              'radial-gradient(circle 250px at 50% 50%, rgba(255,255,255,0.42) 0%, rgba(192,132,252,0.14) 42%, rgba(255,255,255,0) 76%)',
                            mixBlendMode: 'soft-light',
                          }}
                        />
                      </div>

                      <div className="relative z-10 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[10px] sm:text-xs font-semibold tracking-[0.16em] text-violet-200 uppercase">
                            <span>CREATOR PASS</span>
                            <span className="tabular-nums text-violet-300">
                              {ID_CARD_CONFIG.badgeId}
                            </span>
                          </div>
                          <h4 className="mt-2 text-xl sm:text-2xl font-black tracking-tight text-white">
                            {ID_CARD_CONFIG.name}
                          </h4>
                          <p className="mt-1 text-xs sm:text-sm text-zinc-300">
                            {ID_CARD_CONFIG.subtitle} · Krismatics × Clipzo Studio
                          </p>
                        </div>

                        <div className="space-y-2.5">
                          <a
                            href={ID_CARD_CONFIG.instagramHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={isFlipped ? 0 : -1}
                            onClick={(e) => e.stopPropagation()}
                            onPointerDown={(e) => e.stopPropagation()}
                            className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors hover:border-violet-400/70 hover:bg-violet-500/15"
                          >
                            <span className="inline-flex items-center gap-2">
                              <Instagram className="h-4 w-4 text-violet-300" aria-hidden="true" />
                              <span>{ID_CARD_CONFIG.instagramHandle}</span>
                            </span>
                            <ArrowRight className="h-4 w-4 text-violet-300" aria-hidden="true" />
                          </a>

                          <a
                            href={ID_CARD_CONFIG.whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={isFlipped ? 0 : -1}
                            onClick={(e) => e.stopPropagation()}
                            onPointerDown={(e) => e.stopPropagation()}
                            className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors hover:border-violet-400/70 hover:bg-violet-500/15"
                          >
                            <span className="inline-flex items-center gap-2">
                              <MessageCircle className="h-4 w-4 text-violet-300" aria-hidden="true" />
                              <span>{ID_CARD_CONFIG.whatsappLabel}</span>
                            </span>
                            <ArrowRight className="h-4 w-4 text-violet-300" aria-hidden="true" />
                          </a>
                        </div>

                        <div className="pt-2 border-t border-white/15 flex items-center justify-between text-[11px] sm:text-xs text-zinc-300">
                          <span>Click card to flip back</span>
                          <span className="font-semibold text-violet-300">
                            {ID_CARD_CONFIG.statusPrimary} {ID_CARD_CONFIG.statusSecondary}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
              </div>
              </div>
            </div>

            <p className="relative z-10 mt-2 text-xs font-medium text-zinc-300/85 text-center">
              Drag to swing · Click or press Enter to flip
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
