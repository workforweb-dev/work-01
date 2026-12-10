import React, { useEffect, useRef, useState } from 'react';

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoverInteractive, setHoverInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);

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
      setVisible((prev) => (prev ? prev : true));

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }

      if (rafId === null) {
        rafId = window.requestAnimationFrame(animate);
      }

      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('a, button, [role="button"], input, select, textarea, [data-cursor="interactive"]')
      );
      setHoverInteractive((prev) => (prev === isInteractive ? prev : isInteractive));
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);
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

  const ringScale = pressed ? 0.72 : hoverInteractive ? 1.65 : 1;

  return (
    <div
      aria-hidden="true"
      data-testid="custom-cursor"
      className={`pointer-events-none fixed inset-0 z-[80] transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        ref={ringRef}
        className="fixed top-0 left-0 -ml-4 -mt-4 h-8 w-8 rounded-full"
        style={{ willChange: 'transform' }}
      >
        <div
          className={`h-full w-full rounded-full border transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            hoverInteractive
              ? 'border-violet-300/80 bg-violet-400/15 shadow-[0_0_24px_rgba(167,139,250,0.45)]'
              : 'border-white/40 bg-transparent'
          }`}
          style={{ transform: `scale(${ringScale})` }}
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
