import React, { useState } from 'react';
import { CalendarClock, Clapperboard, MapPin, Users } from 'lucide-react';

const POST_PRODUCTION_STACK = [
  'After Effects',
  'Premiere Pro',
  'DaVinci Resolve',
  'CapCut',
  'Filmora',
];

const DELIVERED_FORMATS = [
  'Podcasts',
  'Music Videos',
  'Commercial Ads',
  'National Events',
  'Traditional Weddings',
];

export function AboutVisionSection() {
  const [portraitFailed, setPortraitFailed] = useState(false);

  return (
    <section
      id="vision"
      data-section="vision"
      aria-labelledby="vision-heading"
      className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 scroll-mt-24"
    >
      <div className="mx-auto max-w-6xl space-y-6 sm:space-y-8">
        {/* Top Row: 2 Columns */}
        <div className="glass-panel p-5 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Black & White Studio Editor Portrait */}
            <div className="lg:col-span-5 flex">
              <div
                className="relative w-full min-h-[320px] lg:h-full overflow-hidden rounded-2xl border border-white/20 bg-zinc-950/75 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)]"
              >
                {!portraitFailed ? (
                  <img
                    src="/assets/aistudio/image_65326295.png"
                    alt="Clipzo Studio creator seated at the studio microphone and editing workstation"
                    onError={() => setPortraitFailed(true)}
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-zinc-900 p-6 text-center">
                    <span className="font-serif italic text-lg text-violet-200">
                      Clipzo Studio · Directors Suite
                    </span>
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-violet-500/10"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-zinc-300">
                  <span>Directors &amp; Post Suite</span>
                  <span className="font-serif italic text-violet-200">Bhopal · Indore</span>
                </div>
              </div>
            </div>

            {/* Right: Narrative & Leadership Credentials */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div>
                <h2
                  id="vision-heading"
                  className="gradient-text text-3xl sm:text-4xl font-semibold tracking-tight text-balance"
                >
                  Independent Creators,{' '}
                  <span className="font-serif italic font-semibold">Collective Vision.</span>
                </h2>

                <p className="mt-4 text-sm sm:text-base text-zinc-300 leading-relaxed">
                  Clipzo Studio × Krismatics X brings together a dedicated 10+ member crew of
                  cinematographers, directors, motion editors, and digital architects operating across
                  Bhopal, Indore, and pan-India shoots.
                </p>

                {/* Dual Split Profile Card */}
                <div className="mt-6 glass-inset rounded-2xl overflow-hidden grid grid-cols-2 divide-x divide-white/15">
                  <div className="p-3 min-[375px]:p-4 sm:p-5 flex flex-col justify-between transition-colors duration-200 hover:bg-white/[0.035]">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div
                          aria-hidden="true"
                          className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-violet-400/25 via-fuchsia-400/10 to-white/5 border border-white/20 flex items-center justify-center text-xs sm:text-sm font-semibold tracking-tight text-violet-100 shadow-inner"
                        >
                          KM
                        </div>
                        <span className="text-[11px] font-mono tabular-nums text-zinc-300/85">
                          01
                        </span>
                      </div>
                      <div className="mt-3 text-sm sm:text-base font-semibold tracking-tight text-white">
                        Krishna Mali
                      </div>
                      <div className="mt-0.5 font-serif italic text-xs sm:text-sm text-violet-200/90">
                        Director &amp; Editor
                      </div>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-white/10 text-[10.5px] sm:text-xs text-zinc-200/85 leading-snug">
                      Story · Cinema Cuts
                    </div>
                  </div>

                  <div className="p-3 min-[375px]:p-4 sm:p-5 flex flex-col justify-between transition-colors duration-200 hover:bg-white/[0.035]">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div
                          aria-hidden="true"
                          className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-fuchsia-400/25 via-violet-400/10 to-white/5 border border-white/20 flex items-center justify-center text-xs sm:text-sm font-semibold tracking-tight text-violet-100 shadow-inner"
                        >
                          HR
                        </div>
                        <span className="text-[11px] font-mono tabular-nums text-zinc-300/85">
                          02
                        </span>
                      </div>
                      <div className="mt-3 text-sm sm:text-base font-semibold tracking-tight text-white">
                        Harsh Rai
                      </div>
                      <div className="mt-0.5 font-serif italic text-xs sm:text-sm text-violet-200/90">
                        Visual &amp; Reel Maker
                      </div>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-white/10 text-[10.5px] sm:text-xs text-zinc-200/85 leading-snug">
                      Kinetics · Reel Craft
                    </div>
                  </div>
                </div>
              </div>

              {/* Capability Cards (2x2 Grid) */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
                <div className="glass-inset rounded-2xl p-3 sm:p-4">
                  <div className="flex items-center gap-1.5 sm:gap-2 text-violet-200 mb-1.5">
                    <CalendarClock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                    <span className="text-[10px] sm:text-xs font-medium uppercase tracking-wider leading-tight">
                      Tenure
                    </span>
                  </div>
                  <div className="text-sm sm:text-base font-semibold text-white leading-snug">
                    2+ Years of Experience
                  </div>
                </div>

                <div className="glass-inset rounded-2xl p-3 sm:p-4">
                  <div className="flex items-center gap-1.5 sm:gap-2 text-violet-200 mb-1.5">
                    <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                    <span className="text-[10px] sm:text-xs font-medium uppercase tracking-wider leading-tight">
                      Crew
                    </span>
                  </div>
                  <div className="text-sm sm:text-base font-semibold text-white leading-snug">
                    10+ Member Team Leadership
                  </div>
                </div>

                <div className="glass-inset rounded-2xl p-3 sm:p-4">
                  <div className="flex items-center gap-1.5 sm:gap-2 text-violet-200 mb-1.5">
                    <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                    <span className="text-[10px] sm:text-xs font-medium uppercase tracking-wider leading-tight">
                      Footprint
                    </span>
                  </div>
                  <div className="text-sm sm:text-base font-semibold text-white leading-snug">
                    Bhopal, Indore &amp; More
                  </div>
                </div>

                <div className="glass-inset rounded-2xl p-3 sm:p-4 overflow-hidden">
                  <div className="flex items-center gap-1 min-[420px]:gap-1.5 sm:gap-2 text-violet-200 mb-1.5 min-w-0">
                    <Clapperboard className="hidden min-[360px]:block w-3 h-3 sm:w-4 sm:h-4 shrink-0" />
                    <span className="text-[7.5px] min-[410px]:text-[8.5px] min-[480px]:text-[10px] sm:text-xs font-medium uppercase tracking-[-0.02em] min-[410px]:tracking-normal sm:tracking-wider leading-tight whitespace-nowrap">
                      Post-Production Stack
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-white leading-snug">
                    {POST_PRODUCTION_STACK.map((tool, index) => (
                      <React.Fragment key={tool}>
                        <span className="whitespace-nowrap">
                          {tool}
                          {index < POST_PRODUCTION_STACK.length - 2 ? ',' : ''}
                        </span>
                        {index === POST_PRODUCTION_STACK.length - 2
                          ? ' & '
                          : index < POST_PRODUCTION_STACK.length - 2
                            ? ' '
                            : ''}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* What We've Delivered */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="text-xs font-medium tracking-widest text-zinc-400 uppercase shrink-0">
              What We’ve Delivered
            </span>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-zinc-200">
              {DELIVERED_FORMATS.map((format, index) => (
                <React.Fragment key={format}>
                  <span className="font-medium text-white">{format}</span>
                  {index < DELIVERED_FORMATS.length - 1 && (
                    <span aria-hidden="true" className="text-violet-400">
                      /
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* Full-Width Vision Statement Box */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 text-center">
          <blockquote className="mx-auto max-w-3xl font-serif italic text-lg sm:text-2xl text-zinc-100 leading-relaxed text-balance">
            “If your intention is pure, no path is truly wrong.
            <br className="hidden sm:inline" /> The Divine quietly corrects the direction
            <br className="hidden sm:inline" /> until you arrive where you belong.”
            <cite className="mt-3 block font-sans not-italic text-xs sm:text-sm font-medium tracking-wider text-violet-200/90">
              — Lord Vishnu
            </cite>
          </blockquote>
        </div>
      </div>
    </section>
  );
}
