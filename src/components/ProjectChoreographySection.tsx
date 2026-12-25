import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import media from '../assets/media.json';
import { REEL_CATEGORIES, ReelItem } from '../data/reels';
import { SplitHeading } from './SplitHeading';
import { OptimizedPicture } from './OptimizedPicture';

interface ChoreographyProject {
  id: string;
  title: string;
  category: string;
  metric: string;
  imageSrc: string;
  linkedReel: ReelItem;
}

const PROJECTS: ChoreographyProject[] = [
  {
    id: 'choreo-1',
    title: 'Indore Supercar Unveil',
    category: 'Delivery Shoot',
    metric: '4.6M Views',
    imageSrc: media.reelDeliveryAutomotive,
    linkedReel: REEL_CATEGORIES[2].reels[0],
  },
  {
    id: 'choreo-2',
    title: 'Prism Arena Headliner',
    category: 'Events / Program',
    metric: '2.4M Views',
    imageSrc: media.reelEventsProgram,
    linkedReel: REEL_CATEGORIES[0].reels[0],
  },
  {
    id: 'choreo-3',
    title: 'Jehan Numa Heritage Film',
    category: 'Wedding Cinema',
    metric: '1.9M Views',
    imageSrc: media.reelWeddingProgram,
    linkedReel: REEL_CATEGORIES[1].reels[0],
  },
  {
    id: 'choreo-4',
    title: 'Lumina Botanicals UGC',
    category: 'Branding / Commercial',
    metric: '4.8x ROAS',
    imageSrc: media.reelBrandingUgc,
    linkedReel: REEL_CATEGORIES[5].reels[0],
  },
  {
    id: 'choreo-5',
    title: 'Dual-Calibrated Color Suite',
    category: 'Post-Production',
    metric: '4K HDR Grade',
    imageSrc: media.heroStudioDesk,
    linkedReel: REEL_CATEGORIES[4].reels[0],
  },
  {
    id: 'choreo-6',
    title: 'Directors Lookbook Noir',
    category: 'Models / Editorial',
    metric: '1.3M Views',
    imageSrc: media.founderEditorBw,
    linkedReel: REEL_CATEGORIES[3].reels[0],
  },
];

interface ProjectChoreographySectionProps {
  onSelectReel: (reel: ReelItem) => void;
}

export function ProjectChoreographySection({ onSelectReel }: ProjectChoreographySectionProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <section
      aria-labelledby="choreography-heading"
      data-testid="project-choreography-grid"
      className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl 2xl:max-w-[1320px] min-[2200px]:max-w-[1440px]">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-medium tracking-widest text-violet-300 uppercase mb-2">
            Signature Archive
          </p>
          <SplitHeading
            as="h2"
            id="choreography-heading"
            className="text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance"
          >
            Spotlight{' '}
            <span className="font-serif italic font-semibold text-violet-300">Case Studies</span>
          </SplitHeading>
        </div>

        {/* 3-Column Project Grid with Sibling Dim/Blur & Image Zoom Choreography */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
          onMouseLeave={() => setHoveredId(null)}
        >
          {PROJECTS.map((project) => {
            const isHovered = hoveredId === project.id;
            const isDimmed = hoveredId !== null && !isHovered;

            return (
              <button
                key={project.id}
                type="button"
                onMouseEnter={() => setHoveredId(project.id)}
                onFocus={() => setHoveredId(project.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() => onSelectReel(project.linkedReel)}
                className={`group glass-card relative flex flex-col text-left rounded-2xl overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                  isDimmed ? 'opacity-50 blur-[2px]' : 'opacity-100 blur-0'
                }`}
              >
                {/* Masked Image Frame scaling to 1.08 on hover */}
                <div className="relative w-full aspect-[4/3] overflow-hidden bg-zinc-900">
                  <OptimizedPicture
                    src={project.imageSrc}
                    alt={`${project.title} — ${project.category}`}
                    width={640}
                    height={480}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isHovered ? 'scale-[1.08]' : 'scale-100'
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                  />

                  {/* "View project" Label sliding in cleanly from below */}
                  <div
                    className={`pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isHovered ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-200 tracking-wide">
                      View project
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-medium text-white/90 tabular-nums">
                      {project.metric}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-zinc-400">{project.category}</div>
                    <h3 className="mt-1 text-base sm:text-lg font-semibold text-white">
                      {project.title}
                    </h3>
                  </div>
                  <span className="text-xs font-medium text-violet-300 tabular-nums shrink-0">
                    {project.metric}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
