import React from 'react';
import { Instagram, MessageCircle, Phone } from 'lucide-react';
import { CONTACT_CHANNELS, CONTACT_INFO, ContactChannel } from '../data/contact';
import { SectionId } from '../utils/portfolio';
import { ClickframeMark, ClipzoContactBanner } from './BrandMarks';

interface ContactFooterSectionProps {
  onNavigate: (section: SectionId) => void;
}

function getChannelIcon(id: ContactChannel['id']) {
  switch (id) {
    case 'call':
      return Phone;
    case 'whatsapp':
      return MessageCircle;
    case 'instagram-primary':
    case 'instagram-secondary':
      return Instagram;
  }
}

export function ContactPanel() {
  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Full-width 1920x643 CLIPZO Studio Contact Banner */}
      <ClipzoContactBanner />

      {/* 4-Card Frosted Glass Action Row: 2x2 on narrow phones (<420px), single row on larger screens */}
      <div className="grid grid-cols-2 min-[420px]:grid-cols-4 gap-2.5 sm:gap-4" role="list" aria-label="Verified Contact Channels">
        {CONTACT_CHANNELS.map((channel) => {
          const Icon = getChannelIcon(channel.id);

          if (channel.disabled) {
            return (
              <div
                key={channel.id}
                role="listitem"
                aria-disabled="true"
                className="glass-card min-h-[72px] sm:min-h-[88px] rounded-2xl px-2 py-3 sm:p-5 flex flex-col items-center justify-center text-center opacity-50 cursor-not-allowed select-none"
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-300 mb-1.5 shrink-0" />
                <span className="text-[11px] sm:text-sm font-semibold text-zinc-200 leading-tight truncate max-w-full">
                  Instagram
                </span>
                <span className="hidden sm:block mt-0.5 text-xs text-zinc-400">
                  {channel.sublabel}
                </span>
              </div>
            );
          }

          return (
            <a
              key={channel.id}
              role="listitem"
              href={channel.href}
              target={channel.external ? '_blank' : undefined}
              rel={channel.external ? 'noopener noreferrer' : undefined}
              aria-label={`${channel.label}: ${channel.sublabel}`}
              className="group glass-card min-h-[72px] sm:min-h-[88px] rounded-2xl px-2 py-3 sm:p-5 flex flex-col items-center justify-center text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white group-hover:text-violet-200 transition-colors mb-1.5 shrink-0" />
              <span className="text-[11px] sm:text-sm font-semibold text-white leading-tight truncate max-w-full">
                {channel.label}
              </span>
              <span className="hidden sm:block mt-0.5 text-xs text-zinc-300/80 truncate max-w-full">
                {channel.sublabel}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

export function ContactFooterSection({ onNavigate }: ContactFooterSectionProps) {

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, section: SectionId) => {
    e.preventDefault();
    onNavigate(section);
  };

  return (
    <footer
      id="contact"
      data-section="contact"
      className="relative z-10 bg-[#070512]/50 border-t border-white/18 pt-14 sm:pt-20 pb-[calc(84px+env(safe-area-inset-bottom))] md:pb-12 px-4 sm:px-6 lg:px-8 scroll-mt-24"
    >
      <div className="mx-auto max-w-6xl 2xl:max-w-[1320px] min-[2200px]:max-w-[1440px] space-y-12">
        {/* Branding & Action Panel */}
        <ContactPanel />

        {/* Footer Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-white/10">
          {/* Studio Identity */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <ClickframeMark className="h-8 w-12 shrink-0" />
              <span className="font-serif italic text-xl font-semibold text-white">
                Krismatics × Clipzo`Studio
              </span>
            </div>
            <p className="text-sm text-zinc-400 max-w-xs leading-relaxed">
              Clipzo Studio × Krismatics X — Boutique creative direction, cinema reels, and digital
              product design.
            </p>
          </div>

          {/* Company Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-3">
              Company Navigation
            </h3>
            <ul className="flex flex-col gap-1.5">
              <li>
                <a
                  href="#vision"
                  onClick={(e) => handleNav(e, 'vision')}
                  className="link-underline-trigger inline-flex min-h-[44px] items-center text-sm font-medium text-zinc-200 hover:text-violet-300 transition-colors"
                >
                  <span className="link-underline-text">About Us</span>
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => handleNav(e, 'contact')}
                  className="link-underline-trigger inline-flex min-h-[44px] items-center text-sm font-medium text-zinc-200 hover:text-violet-300 transition-colors"
                >
                  <span className="link-underline-text">Contact Us</span>
                </a>
              </li>
              <li>
                <a
                  href="#portfolio"
                  onClick={(e) => handleNav(e, 'portfolio')}
                  className="link-underline-trigger inline-flex min-h-[44px] items-center text-sm font-medium text-zinc-200 hover:text-violet-300 transition-colors"
                >
                  <span className="link-underline-text">Portfolio</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Location & Reach */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-3">
              Location &amp; Reach
            </h3>
            <div className="text-lg font-semibold text-white">
              {CONTACT_INFO.locationHeadline}
            </div>
            <p className="text-sm text-zinc-400">{CONTACT_INFO.locationSubcopy}</p>
            <div className="pt-2 text-sm font-medium text-violet-300 tabular-nums">
              {CONTACT_INFO.phoneDisplay}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
          <p className="text-center sm:text-left">
            © 2026 Krismatics × Clipzo`Studio. Designed by{' '}
            <span
              data-testid="footer-designer-name"
              className="clipzo-violet-gradient-text inline-block align-baseline font-sans not-italic font-bold tracking-tight leading-[1.1] text-sm sm:text-[15px]"
            >
              PIYUSH NANDWAR
            </span>
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <a
              href="https://www.instagram.com/_.piyuuuuush_/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Piyush Nandwar Instagram"
              className="link-underline-trigger inline-flex min-h-[44px] items-center gap-1.5 text-zinc-300 hover:text-white transition-colors"
            >
              <Instagram className="w-4 h-4 text-violet-300" />
              <span className="link-underline-text">@_.piyuuuuush_</span>
            </a>
            <a
              href="https://wa.me/916267305466"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp +91 6267305466"
              className="link-underline-trigger inline-flex min-h-[44px] items-center gap-1.5 text-zinc-300 hover:text-white transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-violet-300" />
              <span className="link-underline-text">WhatsApp · +91 6267305466</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
