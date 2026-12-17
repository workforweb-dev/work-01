import React from 'react';
import { OptimizedPicture } from './OptimizedPicture';

export function PandaAvatarMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden rounded-full border border-white/20 bg-black ${className}`}
    >
      <OptimizedPicture
        src="/assets/aistudio/9be46f7f-f8ec-40fb-b05b-03b9afe125df_802c18f6.png"
        alt="Krismatics X circular emblem"
        loading="eager"
        width={28}
        height={28}
        className="h-full w-full object-cover object-center scale-[1.03]"
      />
    </span>
  );
}

export function ClipzoCircleMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden rounded-full bg-white ${className}`}
    >
      <OptimizedPicture
        src="/assets/aistudio/CLIPZO_STUDIO_Circular_Logo_2cd986eb.png"
        alt="Clipzo Studio circular logo"
        loading="eager"
        width={28}
        height={28}
        className="h-full w-full object-cover object-center scale-[1.26]"
      />
    </span>
  );
}

export function ClickframeMark({ className = 'h-8 w-12' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center justify-center overflow-hidden ${className}`}>
      <OptimizedPicture
        src="/assets/aistudio/1eb018f3-e835-4257-b462-5dfbc5fdb5d3_9328f6d0.png"
        alt="Clipzo Studio × Krismatics logo"
        loading="lazy"
        width={48}
        height={32}
        className="h-full w-full object-contain scale-[1.2] -translate-x-[3%]"
      />
    </span>
  );
}

export function ClipzoContactBanner() {
  return (
    <div
      role="img"
      aria-label="Clipzo Studio — Visual Production and Brand Architecture"
      className="relative w-full overflow-hidden rounded-2xl border border-white/18 bg-[#040308] aspect-square sm:aspect-[1920/643] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_28px_64px_-22px_rgba(0,0,0,0.75)]"
    >
      {/* Ambient Violet Studio Backdrop & Flowing Light Ribbon */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1920 643"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full block"
      >
        <defs>
          <radialGradient id="bannerVioletAura" cx="50%" cy="48%" r="62%">
            <stop offset="0%" stopColor="rgba(168, 85, 247, 0.36)" />
            <stop offset="44%" stopColor="rgba(91, 33, 182, 0.20)" />
            <stop offset="100%" stopColor="rgba(4, 3, 8, 0)" />
          </radialGradient>
          <radialGradient id="bannerSecondaryGlow" cx="72%" cy="28%" r="42%">
            <stop offset="0%" stopColor="rgba(217, 70, 239, 0.22)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
          </radialGradient>
          <linearGradient id="bannerRibbonStroke" x1="0%" y1="60%" x2="100%" y2="30%">
            <stop offset="0%" stopColor="rgba(126, 34, 206, 0)" />
            <stop offset="22%" stopColor="rgba(192, 132, 252, 0.55)" />
            <stop offset="50%" stopColor="rgba(245, 208, 254, 0.85)" />
            <stop offset="78%" stopColor="rgba(192, 132, 252, 0.55)" />
            <stop offset="100%" stopColor="rgba(126, 34, 206, 0)" />
          </linearGradient>
          <filter id="bannerRibbonBlur" x="-15%" y="-40%" width="130%" height="180%">
            <feGaussianBlur stdDeviation="24" />
          </filter>
        </defs>

        <rect width="1920" height="643" fill="#040308" />
        <rect width="1920" height="643" fill="url(#bannerVioletAura)" />
        <rect width="1920" height="643" fill="url(#bannerSecondaryGlow)" />

        {/* Subtle Flowing Cinema Light Ribbon */}
        <path
          d="M -60 470 C 340 240, 620 260, 960 390 C 1280 510, 1560 440, 1980 185"
          fill="none"
          stroke="rgba(168, 85, 247, 0.55)"
          strokeWidth="52"
          strokeLinecap="round"
          filter="url(#bannerRibbonBlur)"
        />
        <path
          d="M -60 470 C 340 240, 620 260, 960 390 C 1280 510, 1560 440, 1980 185"
          fill="none"
          stroke="url(#bannerRibbonStroke)"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.72"
        />

        {/* Architectural Cinema Frame & Hairline Guides (handled responsively in HTML overlay below) */}
      </svg>

      {/* Subtle Edge Contrast Veil, Symmetric Inner Frame & Viewfinder Corner Reticles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-black/15 to-black/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 sm:inset-4 rounded-xl border border-white/10"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-3.5 sm:inset-5">
        <span className="absolute top-0 left-0 h-4 w-4 sm:h-6 sm:w-6 border-t-2 border-l-2 border-violet-300/65 rounded-tl-md" />
        <span className="absolute top-0 right-0 h-4 w-4 sm:h-6 sm:w-6 border-t-2 border-r-2 border-violet-300/65 rounded-tr-md" />
        <span className="absolute bottom-0 left-0 h-4 w-4 sm:h-6 sm:w-6 border-b-2 border-l-2 border-violet-300/65 rounded-bl-md" />
        <span className="absolute bottom-0 right-0 h-4 w-4 sm:h-6 sm:w-6 border-b-2 border-r-2 border-violet-300/65 rounded-br-md" />
      </div>

      {/* Crisp Responsive Typography & Studio Details */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-between px-5 py-7 sm:px-10 sm:py-8 lg:py-10 text-center">
        <div className="flex items-center justify-center gap-2 border-b border-white/10 pb-2.5 sm:pb-3 w-full max-w-3xl">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-violet-300 shadow-[0_0_8px_rgba(196,181,253,0.9)]"
          />
          <span className="whitespace-nowrap text-[9px] min-[375px]:text-[10px] sm:text-xs font-semibold tracking-[0.14em] min-[375px]:tracking-[0.18em] sm:tracking-[0.34em] text-zinc-200/80 uppercase">
            Visual Production · Brand Architecture
          </span>
        </div>

        <div className="my-auto py-2 flex flex-col items-center">
          <div className="text-[28px] min-[375px]:text-[32px] sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-[0.11em] sm:tracking-[0.14em] uppercase leading-none bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent drop-shadow-[0_0_28px_rgba(168,85,247,0.38)]">
            CLIPZO STUDIO
          </div>
          <p className="mt-3 sm:mt-3.5 max-w-[17rem] sm:max-w-xl font-serif italic font-medium text-sm sm:text-xl md:text-2xl text-violet-200/95 leading-snug">
            Directing Visuals That Define Modern Indian Brands
          </p>
        </div>

        <div className="border-t border-white/10 pt-2.5 sm:pt-3 w-full max-w-3xl">
          <span className="whitespace-nowrap text-[9px] min-[375px]:text-[10px] sm:text-xs font-medium tracking-[0.14em] min-[375px]:tracking-[0.18em] sm:tracking-[0.28em] text-zinc-300/80 uppercase">
            Bhopal · Indore · Pan-India Production
          </span>
        </div>
      </div>
    </div>
  );
}
