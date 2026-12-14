import React from 'react';
import {
  Award,
  BadgeIndianRupee,
  Clock,
  Compass,
  Feather,
  MessagesSquare,
  ShieldCheck,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { SplitHeading } from './SplitHeading';

interface TeamMember {
  index: string;
  name: string;
  designation: string;
  experience: string;
}

interface FeatureItem {
  number: string;
  title: string;
  description: string;
  Icon: LucideIcon;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    index: '01',
    name: 'Krishna Mali',
    designation: 'Director and Editor',
    experience: '2+ Years Experience',
  },
  {
    index: '02',
    name: 'Harsh Rai',
    designation: 'Visual and Reel Maker',
    experience: '2+ Years Experience',
  },
];

const STUDIO_FEATURES: FeatureItem[] = [
  {
    number: '01.',
    title: 'Creative Direction',
    description: 'Ideas that tell your story.',
    Icon: Compass,
  },
  {
    number: '02.',
    title: 'Instant Execution',
    description: 'From idea to edit, without delay.',
    Icon: Zap,
  },
  {
    number: '03.',
    title: 'Original Work',
    description: '100% unique and branded edits.',
    Icon: Feather,
  },
  {
    number: '04.',
    title: 'Custom Pricing',
    description: 'Flexible plans that fit your needs.',
    Icon: BadgeIndianRupee,
  },
  {
    number: '05.',
    title: 'Complete Ownership',
    description: 'Full rights, always yours.',
    Icon: ShieldCheck,
  },
  {
    number: '06.',
    title: 'Direct Communication',
    description: 'Quick, clear and hassle-free.',
    Icon: MessagesSquare,
  },
  {
    number: '07.',
    title: 'Client Satisfaction',
    description: 'Your vision, our priority.',
    Icon: Award,
  },
  {
    number: '08.',
    title: 'Same Day Delivery',
    description: 'High-quality edits, right on time.',
    Icon: Clock,
  },
];

export function TeamFeaturesSection() {
  return (
    <section
      id="team-features"
      aria-labelledby="team-features-heading"
      className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 scroll-mt-24"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header: Independent Creators */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-medium tracking-[0.22em] text-violet-300 uppercase mb-2.5">
            Independent Creators
          </p>
          <SplitHeading
            as="h2"
            id="team-features-heading"
            className="text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-tight text-white text-balance leading-[1.15]"
          >
            The Minds Behind{' '}
            <span className="clipzo-violet-gradient-text font-serif italic font-semibold">
              Studio
            </span>
          </SplitHeading>
          <p className="mt-3.5 text-sm sm:text-base text-zinc-300/85 leading-relaxed">
            A director-led creative team crafting intentional visual narratives, kinetic edits,
            and modern brand identity systems.
          </p>
        </div>

        {/* Two-Column Team Introduction Card */}
        <div
          data-testid="team-intro-card"
          className="relative overflow-hidden rounded-3xl border border-violet-300/20 bg-[#0a0812]/78 backdrop-blur-2xl shadow-[0_0_64px_-20px_rgba(168,85,247,0.28),inset_0_1px_0_rgba(255,255,255,0.12)]"
        >
            {/* Subtle Ambient Purple Backlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-3/4 rounded-full bg-violet-600/12 blur-3xl"
            />

            <div className="relative grid grid-cols-2 divide-x divide-violet-300/15">
              {TEAM_MEMBERS.map((member) => (
                <div
                  key={member.name}
                  className="group p-4 sm:p-9 lg:p-11 flex flex-col justify-between gap-4 sm:gap-6 transition-colors duration-300 hover:bg-violet-500/[0.04]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                    <span className="text-[11px] sm:text-xs font-mono tabular-nums tracking-wider text-violet-300/75">
                      {member.index}
                    </span>
                    <span className="inline-flex items-center rounded-full border border-violet-400/30 bg-violet-500/10 px-2.5 py-0.5 sm:px-3.5 sm:py-1 text-[10px] sm:text-xs font-medium tracking-wide text-violet-200 whitespace-nowrap shadow-[0_0_18px_-4px_rgba(168,85,247,0.3)] transition-colors duration-300 group-hover:border-violet-300/50 group-hover:bg-violet-500/15">
                      {member.experience}
                    </span>
                  </div>

                  <div>
                    <h3 className="clipzo-violet-gradient-text inline-block text-xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight leading-[1.1]">
                      {member.name}
                    </h3>
                    <p className="mt-1.5 sm:mt-2 font-serif italic text-xs sm:text-lg text-zinc-200/90 tracking-wide">
                      {member.designation}
                    </p>
                  </div>
                </div>
              ))}
            </div>
        </div>

        {/* Why Choose Us — 8 Feature Cards */}
        <div className="mt-14 sm:mt-16">
          <div className="relative text-center max-w-2xl mx-auto mb-8 sm:mb-10 py-2">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-10 -inset-y-4 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(4,3,10,0.72)_0%,rgba(4,3,10,0.35)_52%,transparent_80%)]"
            />
            <p className="text-xs font-medium tracking-[0.22em] text-violet-200 uppercase mb-2 drop-shadow-[0_1px_8px_rgba(0,0,0,0.85)]">
              Why Choose Us
            </p>
            <SplitHeading
              as="h3"
              className="text-2xl sm:text-3xl font-semibold tracking-tight text-white text-balance drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]"
            >
              Crafted for Speed, Clarity &amp;{' '}
              <span className="clipzo-violet-gradient-text font-serif italic font-semibold">
                Original Impact
              </span>
            </SplitHeading>
          </div>

          <div
            data-testid="why-choose-us-grid"
            className="grid grid-cols-2 gap-2.5 sm:gap-5"
          >
            {STUDIO_FEATURES.map(({ number, title, description, Icon }) => (
              <div
                key={title}
                className="h-full group relative overflow-hidden rounded-2xl border border-violet-400/20 bg-[#0b0914]/76 backdrop-blur-xl p-3.5 sm:p-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-5 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-violet-300/45 hover:bg-[#120e22]/85 hover:shadow-[0_18px_42px_-16px_rgba(168,85,247,0.3)]"
              >
                <div className="flex items-center justify-between w-full sm:w-auto shrink-0">
                  <div className="flex h-9 w-9 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/12 text-violet-200 shadow-[0_0_20px_-4px_rgba(168,85,247,0.35)] transition-all duration-300 ease-out group-hover:scale-105 group-hover:border-violet-300/50 group-hover:bg-violet-500/20 group-hover:shadow-[0_0_28px_-2px_rgba(168,85,247,0.55)]">
                    <Icon
                      className="h-4 w-4 sm:h-5 sm:w-5 transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                  </div>

                  <span className="sm:hidden text-[11px] font-mono tabular-nums tracking-wider text-violet-300/75">
                    {number}
                  </span>
                </div>

                <div className="min-w-0 flex-1 flex flex-col justify-center">
                  <div className="flex items-baseline gap-2">
                    <span className="hidden sm:inline text-xs font-mono tabular-nums text-violet-300/75 shrink-0">
                      {number}
                    </span>
                    <h4 className="text-[14px] sm:text-xl font-semibold tracking-tight text-white leading-[1.25]">
                      {title}
                    </h4>
                  </div>
                  <p className="mt-1 sm:mt-1.5 text-xs sm:text-[15px] text-zinc-300/90 leading-snug sm:leading-relaxed">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
