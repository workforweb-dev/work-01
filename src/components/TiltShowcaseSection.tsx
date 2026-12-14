import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { computeTiltAngles, TiltResult } from '../utils/motionSystem';
import { SplitHeading } from './SplitHeading';

interface PackageTier {
  id: string;
  tier: string;
  title: string;
  price: string;
  cadence: string;
  features: string[];
  accentGlow: string;
}

const PACKAGES: PackageTier[] = [
  {
    id: 'starter-pack',
    tier: 'For Early-Stage Creators',
    title: 'Starter Reel Pack',
    price: '₹24,000',
    cadence: '8 Mastered Reels / mo',
    features: [
      '4K 60fps vertical shoot day',
      'Custom hook pacing & SFX stems',
      'Direct Slack/WhatsApp feedback',
    ],
    accentGlow: 'rgba(167, 139, 250, 0.25)',
  },
  {
    id: 'growth-engine',
    tier: 'For Scaling D2C Brands',
    title: 'Growth Brand Engine',
    price: '₹58,000',
    cadence: '18 Assets + Ad Variations',
    features: [
      'Cinema lighting + UGC talent cast',
      'DaVinci Resolve HDR color grade',
      'Conversion-tested hook A/B cuts',
    ],
    accentGlow: 'rgba(192, 38, 211, 0.28)',
  },
  {
    id: 'flagship-suite',
    tier: 'For Luxury & Enterprise',
    title: 'Flagship Cinema Suite',
    price: 'Custom',
    cadence: 'Full Brand + Web + Film Unit',
    features: [
      '10+ crew unit across Bhopal & Indore',
      'Custom Clickframe web flagship',
      'Dedicated director & full raw handoff',
    ],
    accentGlow: 'rgba(139, 92, 246, 0.3)',
  },
];

function TiltCard({
  pkg,
  tiltEnabled,
  onSelectPackage,
}: {
  pkg: PackageTier;
  tiltEnabled: boolean;
  onSelectPackage: () => void;
}) {
  const [tilt, setTilt] = useState<TiltResult>({
    rotateX: 0,
    rotateY: 0,
    glareX: 50,
    glareY: 50,
  });
  const [active, setActive] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!tiltEnabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const result = computeTiltAngles({
      localX: e.clientX - rect.left,
      localY: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      maxDeg: 10,
    });
    setTilt(result);
    if (!active) setActive(true);
  };

  const handleMouseLeave = () => {
    setActive(false);
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  };

  return (
    <div style={{ perspective: '1000px' }}>
      <div
        data-testid={`tilt-card-${pkg.id}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative rounded-3xl glass-card p-6 sm:p-7 flex flex-col justify-between min-h-[360px]"
        style={{
          transformStyle: 'preserve-3d',
          transform: tiltEnabled
            ? `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`
            : 'none',
          transition: active
            ? 'transform 80ms linear'
            : 'transform 350ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Cursor-Tracking Radial Glare Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-200"
          style={{
            opacity: active ? 0.75 : 0,
            background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255, 255, 255, 0.16), ${pkg.accentGlow} 35%, transparent 70%)`,
          }}
        />

        {/* Layer Z-20: Header Metadata */}
        <div style={{ transform: 'translateZ(20px)' }}>
          <div className="text-xs font-medium text-violet-200/90">{pkg.tier}</div>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white">{pkg.title}</h3>
        </div>

        {/* Layer Z-42: Price & Cadence */}
        <div className="my-6" style={{ transform: 'translateZ(42px)' }}>
          <div className="text-3xl sm:text-4xl font-bold text-white tabular-nums">{pkg.price}</div>
          <div className="mt-1 text-xs text-zinc-300/80">{pkg.cadence}</div>
        </div>

        {/* Layer Z-28: Feature List */}
        <ul className="space-y-2.5 mb-7" style={{ transform: 'translateZ(28px)' }}>
          {pkg.features.map((feat) => (
            <li key={feat} className="flex items-start gap-2.5 text-sm text-zinc-200">
              <Check className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        {/* Layer Z-48: Foreground CTA Button */}
        <div style={{ transform: 'translateZ(48px)' }}>
          <button
            type="button"
            onClick={onSelectPackage}
            className="glass-btn w-full h-11 rounded-full text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors hover:bg-white/[0.26] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <span>Select Scope</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface TiltShowcaseSectionProps {
  onBookPackage: () => void;
}

export function TiltShowcaseSection({ onBookPackage }: TiltShowcaseSectionProps) {
  const [tiltEnabled, setTiltEnabled] = useState(false);

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTiltEnabled(!coarse && !reduced);
  }, []);

  return (
    <section
      aria-labelledby="packages-heading"
      className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-medium tracking-widest text-violet-300 uppercase mb-2">
            Retainer Scopes
          </p>
          <SplitHeading
            as="h2"
            id="packages-heading"
            className="text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance"
          >
            Production{' '}
            <span className="font-serif italic font-semibold text-violet-300">Tiers</span>
          </SplitHeading>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PACKAGES.map((pkg) => (
            <TiltCard
              key={pkg.id}
              pkg={pkg}
              tiltEnabled={tiltEnabled}
              onSelectPackage={onBookPackage}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
