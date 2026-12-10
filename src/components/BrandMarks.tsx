import React from 'react';

export function PandaAvatarMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden rounded-full border border-white/20 bg-black ${className}`}
    >
      <img
        src="/assets/aistudio/9be46f7f-f8ec-40fb-b05b-03b9afe125df_802c18f6.png"
        alt="Krismatics X circular emblem"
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
      <img
        src="/assets/aistudio/CLIPZO_STUDIO_Circular_Logo_2cd986eb.png"
        alt="Clipzo Studio circular logo"
        className="h-full w-full object-cover object-center scale-[1.26]"
      />
    </span>
  );
}

export function ClickframeMark({ className = 'h-8 w-12' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center justify-center overflow-hidden ${className}`}>
      <img
        src="/assets/aistudio/1eb018f3-e835-4257-b462-5dfbc5fdb5d3_9328f6d0.png"
        alt="Clipzo Studio × Krismatics logo"
        className="h-full w-full object-contain scale-[1.2] -translate-x-[3%]"
      />
    </span>
  );
}

export function ClipzoContactBanner() {
  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-white/15 bg-black"
      style={{ aspectRatio: '1920 / 643' }}
    >
      <svg
        viewBox="0 0 1920 643"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full block"
        role="img"
        aria-label="Clipzo Studio × Krismatics X — Visual Production & Brand Architecture"
      >
        <defs>
          <radialGradient id="bannerVioletAura" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="rgba(167, 139, 250, 0.34)" />
            <stop offset="48%" stopColor="rgba(76, 29, 149, 0.16)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
          </radialGradient>
          <linearGradient id="bannerSilverStroke" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.45)" />
            <stop offset="50%" stopColor="rgba(167,139,250,0.5)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.2)" />
          </linearGradient>
          <linearGradient id="bannerTextSilver" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#A1A1AA" />
          </linearGradient>
        </defs>

        <rect width="1920" height="643" fill="#030305" />
        <rect width="1920" height="643" fill="url(#bannerVioletAura)" />

        {/* Subtle architectural cinema frame lines */}
        <rect
          x="48"
          y="40"
          width="1824"
          height="563"
          rx="28"
          fill="none"
          stroke="url(#bannerSilverStroke)"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <line x1="48" y1="160" x2="1872" y2="160" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        <line x1="48" y1="483" x2="1872" y2="483" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

        {/* Viewfinder corner reticles */}
        <path d="M120 118V92H165M1755 92H1800V118M120 525V551H165M1755 551H1800V525" stroke="rgba(167,139,250,0.65)" strokeWidth="2.5" strokeLinecap="round" />

        {/* Top Studio Eyebrow */}
        <text
          x="960"
          y="112"
          textAnchor="middle"
          fill="rgba(255,255,255,0.68)"
          fontSize="24"
          fontWeight="600"
          letterSpacing="10"
          fontFamily="Urbanist, sans-serif"
        >
          KRISMATICS X · CLICKFRAME COLLECTIVE
        </text>

        {/* Hero Wordmark */}
        <text
          x="960"
          y="334"
          textAnchor="middle"
          fill="url(#bannerTextSilver)"
          fontSize="148"
          fontWeight="700"
          letterSpacing="12"
          fontFamily="Urbanist, sans-serif"
        >
          CLIPZO STUDIO
        </text>

        {/* Serif Italic Subtitle */}
        <text
          x="960"
          y="420"
          textAnchor="middle"
          fill="#C4B5FD"
          fontSize="44"
          fontStyle="italic"
          fontWeight="500"
          fontFamily="Playfair Display, Georgia, serif"
        >
          Directing Visuals That Define Modern Indian Brands
        </text>

        {/* Bottom Location Line */}
        <text
          x="960"
          y="558"
          textAnchor="middle"
          fill="rgba(255,255,255,0.65)"
          fontSize="24"
          fontWeight="500"
          letterSpacing="6"
          fontFamily="Urbanist, sans-serif"
        >
          BHOPAL · INDORE · PAN-INDIA PRODUCTION
        </text>
      </svg>
    </div>
  );
}
