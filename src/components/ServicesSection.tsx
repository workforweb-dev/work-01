import React from 'react';

function GlowingCameraIcon() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12" aria-hidden="true">
      <defs>
        <radialGradient id="camGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(167,139,250,0.45)" />
          <stop offset="100%" stopColor="rgba(167,139,250,0)" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="url(#camGlow)" />
      <rect x="12" y="20" width="40" height="28" rx="7" stroke="#E9D5FF" strokeWidth="2" />
      <path d="M23 20L26 14H38L41 20" stroke="#A78BFA" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="32" cy="34" r="8" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="32" cy="34" r="3" fill="#A78BFA" />
    </svg>
  );
}

function GlowingVideoIcon() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12" aria-hidden="true">
      <defs>
        <radialGradient id="vidGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(167,139,250,0.45)" />
          <stop offset="100%" stopColor="rgba(167,139,250,0)" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="url(#vidGlow)" />
      <rect x="10" y="19" width="30" height="26" rx="6" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M40 27L54 20V44L40 37V27Z" stroke="#A78BFA" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="19" cy="27" r="2.5" fill="#A78BFA" />
    </svg>
  );
}

function GlowingMonitorIcon() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12" aria-hidden="true">
      <defs>
        <radialGradient id="monGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(167,139,250,0.45)" />
          <stop offset="100%" stopColor="rgba(167,139,250,0)" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="url(#monGlow)" />
      <rect x="10" y="14" width="44" height="30" rx="5" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M24 50H40M32 44V50" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round" />
      <path d="M22 29L27 24M22 29L27 34M42 29L37 24M42 29L37 34" stroke="#E9D5FF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const PILLARS = [
  {
    title: 'Photography',
    description:
      'Creative direction, product lighting, editorial portraits, and architectural shoots crafted for luxury perception.',
    Icon: GlowingCameraIcon,
  },
  {
    title: 'Videos',
    description:
      'Cinematic visual storytelling, high-retention viral reels, commercial films, and multi-cam event production.',
    Icon: GlowingVideoIcon,
  },
  {
    title: 'Web Design & Development',
    description:
      'Responsive, high-converting digital flagships engineered with bespoke typography, glassmorphism, and speed.',
    Icon: GlowingMonitorIcon,
  },
];

export function ServicesSection() {
  return (
    <section aria-labelledby="services-heading" className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="glass-panel p-6 sm:p-10 md:p-12">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <p className="text-xs font-medium tracking-widest text-violet-300 uppercase mb-2">
              Core Capabilities
            </p>
            <h2
              id="services-heading"
              className="gradient-text text-3xl sm:text-4xl font-semibold tracking-tight text-balance"
            >
              Creative Solutions.{' '}
              <span className="font-serif italic font-semibold">
                Seamless Execution.
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {PILLARS.map(({ title, description, Icon }) => (
              <div
                key={title}
                className="glass-inset rounded-2xl p-6 transition-colors duration-200 hover:border-white/28 hover:bg-white/[0.08]"
              >
                <div className="mb-4">
                  <Icon />
                </div>
                <h3 className="text-xl font-semibold text-white">{title}</h3>
                <p className="mt-2.5 text-sm sm:text-base text-zinc-300/85 leading-relaxed">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
