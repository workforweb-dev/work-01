import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import {
  CLIPZO_QUINT_EASE,
  SCROLL_HEADING_TIMING,
  prefersReducedMotion,
  registerGsapTextPlugins,
  scheduleScrollTriggerRefresh,
  waitForFontsReady,
} from '../utils/gsapTextMotion';

interface SplitHeadingProps {
  as?: 'h1' | 'h2' | 'h3' | 'h4';
  id?: string;
  className?: string;
  style?: React.CSSProperties;
  triggerStart?: string;
  'data-testid'?: string;
  children: React.ReactNode;
}

export function SplitHeading({
  as: Tag = 'h2',
  id,
  className = '',
  style,
  triggerStart = SCROLL_HEADING_TIMING.triggerStart,
  'data-testid': dataTestId,
  children,
}: SplitHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useLayoutEffect(() => {
    const el = headingRef.current;
    if (!el) return;

    registerGsapTextPlugins();
    let cancelled = false;
    let splitInstance: SplitText | null = null;
    let ctx: gsap.Context | null = null;
    let hasPlayed = false;

    const setupAnimation = async () => {
      await waitForFontsReady();
      if (cancelled || !headingRef.current) return;

      const reduced = prefersReducedMotion();

      ctx = gsap.context(() => {
        if (reduced) {
          gsap.fromTo(
            el,
            { opacity: 0 },
            {
              opacity: 1,
              duration: SCROLL_HEADING_TIMING.reducedMotionFadeSec,
              ease: 'none',
              clearProps: 'opacity',
              scrollTrigger: {
                trigger: el,
                start: triggerStart,
                once: true,
              },
            }
          );
          scheduleScrollTriggerRefresh();
          return;
        }

        el.classList.add('is-split-heading');

        splitInstance = SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          linesClass: 'clipzo-split-line',
          onSplit(self) {
            if (hasPlayed) {
              gsap.set(self.lines, { yPercent: 0, clearProps: 'transform' });
              return undefined;
            }

            gsap.set(self.lines, { yPercent: SCROLL_HEADING_TIMING.startYPercent });

            const tween = gsap.to(self.lines, {
              yPercent: 0,
              duration: SCROLL_HEADING_TIMING.durationSec,
              stagger: SCROLL_HEADING_TIMING.staggerSec,
              ease: CLIPZO_QUINT_EASE,
              clearProps: 'transform',
              onComplete: () => {
                hasPlayed = true;
              },
              scrollTrigger: {
                trigger: el,
                start: triggerStart,
                once: true,
                invalidateOnRefresh: true,
              },
            });

            scheduleScrollTriggerRefresh();
            return tween;
          },
        });
      }, el);
    };

    setupAnimation();

    return () => {
      cancelled = true;
      splitInstance?.revert();
      el.classList.remove('is-split-heading');
      ctx?.revert();
    };
  }, [triggerStart]);

  return (
    <Tag ref={headingRef} id={id} data-testid={dataTestId} className={className} style={style}>
      {children}
    </Tag>
  );
}
