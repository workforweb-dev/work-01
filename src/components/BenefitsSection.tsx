import React from 'react';
import {
  BadgeIndianRupee,
  Compass,
  MessagesSquare,
  PenTool,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import { MagneticControl } from './MagneticButton';
import { RevealStaggerItem } from './ScrollReveal';

interface BenefitsSectionProps {
  onBookCall: () => void;
}

const BENEFITS = [
  {
    title: 'Creative Direction',
    description: 'Strategy-first visual thinking before a single frame is shot or designed.',
    Icon: Compass,
  },
  {
    title: 'Custom Pricing',
    description: 'Transparent project scopes built around your stage with zero hidden charges.',
    Icon: BadgeIndianRupee,
  },
  {
    title: 'On-Time Delivery',
    description: '3–7 day turnaround for standard edits, 10–14 days for complete brand systems.',
    Icon: Timer,
  },
  {
    title: 'Original Work',
    description: '100% custom creations crafted from scratch — never recycled templates.',
    Icon: PenTool,
  },
  {
    title: 'Direct Communication',
    description: 'Collaborate directly with our directors and editors without middlemen.',
    Icon: MessagesSquare,
  },
  {
    title: 'Complete Ownership',
    description: 'Full creative source files and commercial asset ownership upon delivery.',
    Icon: ShieldCheck,
  },
];

export function BenefitsSection({ onBookCall }: BenefitsSectionProps) {
  return (
    <section aria-labelledby="benefits-heading" className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-medium tracking-widest text-violet-300 uppercase mb-2">
            Why Partner With Us
          </p>
          <h2
            id="benefits-heading"
            className="gradient-text text-3xl sm:text-4xl font-semibold tracking-tight text-balance"
          >
            Reasons You Will{' '}
            <span className="font-serif italic font-semibold">Choose Us</span>
          </h2>
        </div>

        {/* 2 columns on mobile, 3 columns on desktop with 80ms staggered reveal */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
          {BENEFITS.map(({ title, description, Icon }, index) => (
            <RevealStaggerItem key={title} index={index}>
              <div className="h-full group glass-card rounded-3xl p-4 sm:p-7 flex flex-col items-center text-center lg:items-start lg:text-left transition-all duration-200 hover:border-white/30">
                <div className="mb-3.5 sm:mb-5 flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-2xl border border-white/20 bg-white/[0.08] text-white transition-colors duration-200 group-hover:border-white/35 group-hover:bg-white/[0.14]">
                  <Icon className="w-6 h-6 sm:w-6 sm:h-6" />
                </div>
                <h3 className="text-base sm:text-xl font-semibold text-white">{title}</h3>
                <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-zinc-300/85 leading-relaxed">
                  {description}
                </p>
              </div>
            </RevealStaggerItem>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <MagneticControl
            type="button"
            onClick={onBookCall}
            className="glass-btn h-12 px-8 rounded-full text-white text-sm sm:text-base font-semibold hover:bg-white/[0.26] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            Book a 15-min Call
          </MagneticControl>
        </div>
      </div>
    </section>
  );
}
