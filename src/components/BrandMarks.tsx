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
    <div className="relative w-full overflow-hidden rounded-2xl border border-white/18 bg-[#040308] aspect-[735/475] sm:aspect-[2/1] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_28px_64px_-22px_rgba(0,0,0,0.75)]">
      <img
        src="/assets/aistudio/Krismatics___Clipzo_Studio_5a070cb9.png"
        alt="Krismatics × Clipzo Studio"
        width={735}
        height={475}
        loading="lazy"
        decoding="async"
        className="block h-full w-full object-cover object-center"
      />
    </div>
  );
}
