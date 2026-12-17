import React, { useEffect, useRef, useState } from 'react';

const INTERACTIVE_CLASSES = [
  'border-violet-300/80',
  'bg-violet-400/15',
  'shadow-[0_0_24px_rgba(167,139,250,0.45)]',
];
const DEFAULT_CLASSES = ['border-white/40', 'bg-transparent'];

export function CustomCursor() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const ringVisualRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasTouchOnly = navigator.maxTouchPoints > 0 && isCoarse;
    if (isCoarse || isReduced || hasTouchOnly) {
      setEnabled(false);
      return;
    }

    setEnabled(true);

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId: number | null = null;
    let isVisible = false;
    let isHoverInteractive = false;
    let isPressed = false;
    let lastCheckedTarget: EventTarget | null = null;

    const syncRingScaleAndStyle = () => {
      const visual = ringVisualRef.current;
      if (!visual) return;
      const scale = isPressed ? 0.72 : isHoverInteractive ? 1.65 : 1;
      visual.style.transform = `scale(${scale})`;
    };

    const applyInteractiveClasses = (interactive: boolean) => {
      const visual = ringVisualRef.current;
      if (!visual) return;
      if (interactive) {
        visual.classList.remove(...DEFAULT_CLASSES);
        visual.classList.add(...INTERACTIVE_CLASSES);
      } else {
        visual.classList.remove(...INTERACTIVE_CLASSES);
        visual.classList.add(...DEFAULT_CLASSES);
      }
      syncRingScaleAndStyle();
    };

    const animate = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) {
        currentX = targetX;
        currentY = targetY;
        if (ringRef.current) {
          ringRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
        }
        rafId = null;
        return;
      }

      currentX += dx * 0.28;
      currentY += dy * 0.28;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }

      rafId = window.requestAnimationFrame(animate);
    };

    const handleMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;

      if (!isVisible) {
        isVisible = true;
        if (rootRef.current) {
          rootRef.current.classList.remove('opacity-0');
          rootRef.current.classList.add('opacity-100');
        }
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }

      if (rafId === null) {
        rafId = window.requestAnimationFrame(animate);
      }

      if (e.target !== lastCheckedTarget) {
        lastCheckedTarget = e.target;
        const target = e.target as HTMLElement | null;
        const interactive = Boolean(
          target?.closest(
            'a, button, [role="button"], input, select, textarea, [data-cursor="interactive"]'
          )
        );
        if (interactive !== isHoverInteractive) {
          isHoverInteractive = interactive;
          applyInteractiveClasses(interactive);
        }
      }
    };

    const handleDown = () => {
      if (isPressed) return;
      isPressed = true;
      syncRingScaleAndStyle();
    };

    const handleUp = () => {
      if (!isPressed) return;
      isPressed = false;
      syncRingScaleAndStyle();
    };

    const handleLeave = () => {
      isVisible = false;
      lastCheckedTarget = null;
      if (rootRef.current) {
        rootRef.current.classList.remove('opacity-100');
        rootRef.current.classList.add('opacity-0');
      }
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('mouseup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-testid="custom-cursor"
      className="pointer-events-none fixed inset-0 z-[80] transition-opacity duration-200 opacity-0"
    >
      <div
        ref={ringRef}
        className="fixed top-0 left-0 -ml-4 -mt-4 h-8 w-8 rounded-full"
        style={{ willChange: 'transform' }}
      >
        <div
          ref={ringVisualRef}
          className="h-full w-full rounded-full border transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] border-white/40 bg-transparent"
          style={{ transform: 'scale(1)' }}
        />
      </div>

      <div
        ref={dotRef}
        className="fixed top-0 left-0 -ml-1 -mt-1 h-2 w-2 rounded-full bg-violet-300 shadow-[0_0_10px_rgba(167,139,250,0.8)]"
        style={{ willChange: 'transform' }}
      />
    </div>
  );
}
