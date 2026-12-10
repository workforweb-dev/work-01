import React, { useEffect, useRef, useState } from 'react';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  staggerIndex?: number;
  staggerMs?: number;
}

export function ScrollReveal({
  children,
  className = '',
  staggerIndex = 0,
  staggerMs = 80,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const revealIfInView = () => {
      const rect = node.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 40 && rect.bottom >= 0) {
        setVisible(true);
        return true;
      }
      return false;
    };

    if (revealIfInView()) {
      return;
    }

    let observer: IntersectionObserver | null = null;

    const cleanup = () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('section-reveal', onSectionReveal);
    };

    const onScroll = () => {
      if (revealIfInView()) {
        cleanup();
      }
    };

    const onSectionReveal = (event: Event) => {
      const targetId = (event as CustomEvent<{ id?: string }>).detail?.id;
      if (!targetId) return;
      if (node.id === targetId || node.querySelector(`#${targetId}`)) {
        setVisible(true);
        cleanup();
      }
    };

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 40) {
            setVisible(true);
            cleanup();
            break;
          }
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px -10px 0px' }
    );

    observer.observe(node);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('section-reveal', onSectionReveal);
    return cleanup;
  }, []);

  return (
    <div
      ref={ref}
      className={`scroll-reveal-block ${visible ? 'is-revealed' : ''} ${className}`}
      style={{
        transitionDelay: visible && staggerIndex > 0 ? `${staggerIndex * staggerMs}ms` : '0ms',
      }}
    >
      {children}
    </div>
  );
}

interface RevealStaggerItemProps {
  children: React.ReactNode;
  index: number;
  className?: string;
}

export function RevealStaggerItem({ children, index, className = '' }: RevealStaggerItemProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`scroll-reveal-block ${visible ? 'is-revealed' : ''} ${className}`}
      style={{
        transitionDelay: visible ? `${index * 80}ms` : '0ms',
      }}
    >
      {children}
    </div>
  );
}
