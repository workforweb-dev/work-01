import React, { useEffect, useRef, useState } from 'react';
import { computeMagneticOffset } from '../utils/motionSystem';

interface RippleWave {
  id: number;
  x: number;
  y: number;
}

interface SharedMagneticProps {
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
}

type MagneticButtonProps = SharedMagneticProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & {
    as?: 'button';
  };

type MagneticAnchorProps = SharedMagneticProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> & {
    as: 'a';
  };

export function MagneticControl(props: MagneticButtonProps | MagneticAnchorProps) {
  const elRef = useRef<HTMLElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const [ripples, setRipples] = useState<RippleWave[]>([]);
  const [enabled, setEnabled] = useState(false);
  const rippleIdRef = useRef(0);

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const touch = navigator.maxTouchPoints > 0 && coarse;
    setEnabled(!coarse && !reduced && !touch);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleWindowMove = (e: MouseEvent) => {
      const node = elRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const next = computeMagneticOffset({
        pointerX: e.clientX,
        pointerY: e.clientY,
        centerX,
        centerY,
      });

      setOffset((prev) => (prev.x === next.x && prev.y === next.y ? prev : next));
    };

    window.addEventListener('mousemove', handleWindowMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleWindowMove);
  }, [enabled]);

  const spawnRipple = (clientX: number, clientY: number) => {
    const node = elRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = clientX ? clientX - rect.left : rect.width / 2;
    const y = clientY ? clientY - rect.top : rect.height / 2;
    const id = ++rippleIdRef.current;
    setRipples((prev) => [...prev.slice(-3), { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 550);
  };

  const magneticStyle: React.CSSProperties = enabled
    ? {
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${hovered ? 1.04 : 1})`,
        transition:
          offset.x === 0 && offset.y === 0
            ? 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 150ms cubic-bezier(0.22, 1, 0.36, 1)',
      }
    : {};

  const sharedClass = `relative overflow-hidden ${props.className ?? ''}`;

  const rippleElements = ripples.map((wave) => (
    <span
      key={wave.id}
      aria-hidden="true"
      className="pointer-events-none absolute rounded-full bg-violet-400/35 animate-magnetic-ripple"
      style={{
        left: wave.x,
        top: wave.y,
        width: 140,
        height: 140,
        marginLeft: -70,
        marginTop: -70,
      }}
    />
  ));

  if (props.as === 'a') {
    const { as: _as, children, className: _c, onClick, onMouseEnter, onMouseLeave, ...rest } = props;
    return (
      <a
        {...rest}
        ref={(node) => {
          elRef.current = node;
        }}
        style={{ ...magneticStyle, ...rest.style }}
        onMouseEnter={(e) => {
          setHovered(true);
          onMouseEnter?.(e);
        }}
        onMouseLeave={(e) => {
          setHovered(false);
          setOffset({ x: 0, y: 0 });
          onMouseLeave?.(e);
        }}
        onClick={(e) => {
          spawnRipple(e.clientX, e.clientY);
          onClick?.(e);
        }}
        className={sharedClass}
      >
        {rippleElements}
        <span className="relative z-10 inline-flex items-center gap-2.5">{children}</span>
      </a>
    );
  }

  const { as: _as, children, className: _c, onClick, onMouseEnter, onMouseLeave, type = 'button', ...rest } = props;
  return (
    <button
      {...rest}
      type={type}
      ref={(node) => {
        elRef.current = node;
      }}
      style={{ ...magneticStyle, ...rest.style }}
      onMouseEnter={(e) => {
        setHovered(true);
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        setHovered(false);
        setOffset({ x: 0, y: 0 });
        onMouseLeave?.(e);
      }}
      onClick={(e) => {
        spawnRipple(e.clientX, e.clientY);
        onClick?.(e);
      }}
      className={sharedClass}
    >
      {rippleElements}
      <span className="relative z-10 inline-flex items-center gap-2.5">{children}</span>
    </button>
  );
}
