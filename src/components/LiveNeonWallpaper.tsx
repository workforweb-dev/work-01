import React, { useEffect, useRef, useState } from 'react';
import {
  advanceAnimationClock,
  computeSWaveSample,
  QualityTier,
  resolveWallpaperQuality,
  WallpaperQualityConfig,
  WaveSample,
} from '../utils/wallpaperEngine';

interface BloomSprites {
  outerPurple: HTMLCanvasElement;
  middleViolet: HTMLCanvasElement;
  coreBloom: HTMLCanvasElement;
}

function createRadialSprite(
  size: number,
  stops: Array<[number, string]>
): HTMLCanvasElement {
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const sCtx = sprite.getContext('2d');
  if (!sCtx) return sprite;

  const half = size * 0.5;
  const grad = sCtx.createRadialGradient(half, half, 0, half, half, half);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, size, size);
  return sprite;
}

function buildBloomSprites(): BloomSprites {
  return {
    // 4. Outer glow: large soft Gaussian purple bloom fading seamlessly into pure black
    outerPurple: createRadialSprite(128, [
      [0, 'rgba(147, 51, 234, 0.27)'],
      [0.26, 'rgba(126, 34, 206, 0.16)'],
      [0.58, 'rgba(88, 28, 135, 0.055)'],
      [1, 'rgba(0, 0, 0, 0)'],
    ]),
    // 3. Middle glow: intense electric violet / magenta diffusion
    middleViolet: createRadialSprite(128, [
      [0, 'rgba(217, 70, 239, 0.36)'],
      [0.28, 'rgba(168, 85, 247, 0.22)'],
      [0.64, 'rgba(126, 34, 206, 0.06)'],
      [1, 'rgba(0, 0, 0, 0)'],
    ]),
    // 1. Core bloom: bright white-lavender luminous halo concentrated at crest & valley
    coreBloom: createRadialSprite(128, [
      [0, 'rgba(255, 255, 255, 0.62)'],
      [0.22, 'rgba(245, 208, 254, 0.36)'],
      [0.54, 'rgba(217, 70, 239, 0.12)'],
      [1, 'rgba(0, 0, 0, 0)'],
    ]),
  };
}

function buildHorizontalLuminanceGradient(
  ctx: CanvasRenderingContext2D,
  startX: number,
  endX: number,
  pulsePos: number,
  pulseWindow: number,
  stops: Array<[number, string, number]>
): CanvasGradient {
  const grad = ctx.createLinearGradient(startX, 0, endX, 0);
  for (const [offset, rgb, baseAlpha] of stops) {
    const surgeBoost =
      offset > 0 && offset < 1
        ? 0.22 * pulseWindow * Math.exp(-Math.pow((offset - pulsePos) / 0.18, 2))
        : 0;
    const alpha = Math.max(0, Math.min(1, baseAlpha + surgeBoost));
    grad.addColorStop(offset, `rgba(${rgb}, ${alpha.toFixed(3)})`);
  }
  return grad;
}

function traceSmoothSpline(
  ctx: CanvasRenderingContext2D,
  samples: WaveSample[],
  count: number,
  useSecondary: boolean
) {
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const p = samples[i];
    const py = useSecondary ? p.secondaryY : p.y;
    if (i === 0) {
      ctx.moveTo(p.x, py);
    } else {
      const prev = samples[i - 1];
      const prevY = useSecondary ? prev.secondaryY : prev.y;
      const midX = (prev.x + p.x) * 0.5;
      const midY = (prevY + py) * 0.5;
      ctx.quadraticCurveTo(prev.x, prevY, midX, midY);
    }
  }
  if (count > 1) {
    const last = samples[count - 1];
    ctx.lineTo(last.x, useSecondary ? last.secondaryY : last.y);
  }
}

export function LiveNeonWallpaper() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [canvasUnsupported, setCanvasUnsupported] = useState(false);
  const [qualityTier, setQualityTier] = useState<QualityTier>('desktop');
  const [reducedMotionActive, setReducedMotionActive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      setCanvasUnsupported(true);
      return;
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    setReducedMotionActive(reducedMotion);

    const navInfo = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };

    const readViewportSize = () => {
      const parent = canvas.parentElement;
      return {
        w: Math.max(
          1,
          parent?.clientWidth || document.documentElement.clientWidth || window.innerWidth
        ),
        h: Math.max(
          1,
          parent?.clientHeight || document.documentElement.clientHeight || window.innerHeight
        ),
      };
    };

    const initialSize = readViewportSize();
    let width = initialSize.w;
    let height = initialSize.h;
    let quality: WallpaperQualityConfig = resolveWallpaperQuality({
      width,
      hardwareConcurrency: navigator.hardwareConcurrency,
      deviceMemory: navInfo.deviceMemory,
      saveData: navInfo.connection?.saveData,
    });
    setQualityTier(quality.tier);

    // Pre-bake radial bloom sprites once (zero per-frame blur filter overhead)
    const sprites = buildBloomSprites();

    // Reusable sample buffer to prevent per-frame GC allocations
    const samples: WaveSample[] = Array.from({ length: 72 }, () => ({
      x: 0,
      y: 0,
      secondaryY: 0,
      taper: 0,
      intensity: 0,
    }));

    const updateCanvasSize = () => {
      const next = readViewportSize();
      width = next.w;
      height = next.h;
      quality = resolveWallpaperQuality({
        width,
        hardwareConcurrency: navigator.hardwareConcurrency,
        deviceMemory: navInfo.deviceMemory,
        saveData: navInfo.connection?.saveData,
      });
      setQualityTier((prev) => (prev === quality.tier ? prev : quality.tier));

      const dpr = Math.min(window.devicePixelRatio || 1, quality.maxDpr);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
    };

    updateCanvasSize();

    let animTimeSec = 2.1;
    let rafId: number | null = null;
    let yieldTimerId: number | null = null;
    let lastTickTime = 0;

    const drawFrame = (timeSec: number) => {
      // Pure black canvas base (#000000)
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      const count = quality.sampleCount;
      const baseUnit = Math.min(width, height * 1.45);
      const densityCompensation = 48 / count;

      for (let i = 0; i < count; i++) {
        const u = i / (count - 1);
        samples[i] = computeSWaveSample({ u, timeSec, width, height });
      }

      const startX = samples[0].x;
      const endX = samples[count - 1].x;
      const pulsePos = ((timeSec * 0.065) % 1 + 1) % 1;
      const pulseWindow = Math.sin(pulsePos * Math.PI);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Layer 4: Wide, heavily diffused Gaussian outer purple bloom fading into pure black
      const outerBaseRadius = baseUnit * 0.26 * quality.bloomScale;
      for (let i = 1; i < count - 1; i += 2) {
        const s = samples[i];
        if (s.taper <= 0.01) continue;
        const radius = outerBaseRadius * (0.42 + 0.68 * s.taper) * (0.86 + 0.2 * s.intensity);
        ctx.globalAlpha = Math.min(0.65, 0.4 * s.taper * s.intensity * densityCompensation);
        ctx.drawImage(
          sprites.outerPurple,
          s.x - radius,
          s.y - radius,
          radius * 2,
          radius * 2
        );
      }

      // Layer 3: Middle rich electric violet diffusion hugging the S-curve spine
      const midBaseRadius = baseUnit * 0.105 * quality.bloomScale;
      for (let i = 1; i < count - 1; i += 2) {
        const s = samples[i];
        if (s.taper <= 0.02) continue;
        const radius = midBaseRadius * (0.35 + 0.72 * s.taper) * (0.82 + 0.24 * s.intensity);
        ctx.globalAlpha = Math.min(0.75, 0.5 * s.taper * s.intensity * densityCompensation);
        ctx.drawImage(
          sprites.middleViolet,
          s.x - radius,
          s.y - radius,
          radius * 2,
          radius * 2
        );
      }

      // Layer 2: Soft Gaussian-feathered electric purple liquid ribbon body (no hard vector edges)
      const innerRibbonGrad = buildHorizontalLuminanceGradient(
        ctx,
        startX,
        endX,
        pulsePos,
        pulseWindow,
        [
          [0, '126, 34, 206', 0],
          [0.14, '168, 85, 247', 0.42],
          [0.3, '217, 70, 239', 0.86],
          [0.46, '192, 38, 211', 0.68],
          [0.62, '232, 121, 249', 0.96],
          [0.82, '192, 38, 211', 0.56],
          [1, '126, 34, 206', 0],
        ]
      );
      const ribbonW = Math.max(8, baseUnit * 0.019 * quality.bloomScale);
      traceSmoothSpline(ctx, samples, count, false);
      ctx.strokeStyle = innerRibbonGrad;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = ribbonW * 2.15;
      ctx.stroke();
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = ribbonW * 1.15;
      ctx.stroke();

      // Secondary braided optical silk strand (feathered liquid depth as in reference)
      if (quality.drawSecondaryFilament) {
        const secondaryGrad = buildHorizontalLuminanceGradient(
          ctx,
          startX,
          endX,
          pulsePos,
          pulseWindow,
          [
            [0, '168, 85, 247', 0],
            [0.2, '216, 180, 254', 0.34],
            [0.34, '240, 171, 252', 0.5],
            [0.58, '232, 121, 249', 0.44],
            [0.86, '192, 132, 252', 0.32],
            [1, '126, 34, 206', 0],
          ]
        );
        const secW = Math.max(3, baseUnit * 0.006 * quality.bloomScale);
        traceSmoothSpline(ctx, samples, count, true);
        ctx.strokeStyle = secondaryGrad;
        ctx.globalAlpha = 0.2;
        ctx.lineWidth = secW * 2.1;
        ctx.stroke();
        ctx.globalAlpha = 0.34;
        ctx.lineWidth = secW;
        ctx.stroke();
      }

      // Layer 1: Bright white-violet luminous core + feathered multi-pass optical filament
      const coreBaseRadius = baseUnit * 0.048 * quality.bloomScale;
      for (let i = 2; i < count - 2; i++) {
        const s = samples[i];
        if (s.taper <= 0.15) continue;
        const coreStrength = Math.max(0, s.intensity - 0.48) * s.taper;
        if (coreStrength <= 0.02) continue;
        const radius = coreBaseRadius * (0.45 + 0.78 * coreStrength);
        ctx.globalAlpha = Math.min(0.66, 0.34 * coreStrength * densityCompensation);
        ctx.drawImage(
          sprites.coreBloom,
          s.x - radius,
          s.y - radius,
          radius * 2,
          radius * 2
        );
      }

      const coreLineGrad = buildHorizontalLuminanceGradient(
        ctx,
        startX,
        endX,
        pulsePos,
        pulseWindow,
        [
          [0, '245, 208, 254', 0],
          [0.16, '245, 208, 254', 0.34],
          [0.29, '255, 250, 255', 0.88],
          [0.45, '240, 171, 252', 0.6],
          [0.62, '255, 255, 255', 0.98],
          [0.84, '245, 208, 254', 0.44],
          [1, '216, 180, 254', 0],
        ]
      );
      const coreW = Math.max(2.4, baseUnit * 0.0055 * quality.bloomScale);
      traceSmoothSpline(ctx, samples, count, false);
      ctx.strokeStyle = coreLineGrad;
      ctx.globalAlpha = 0.26;
      ctx.lineWidth = coreW * 2.4;
      ctx.stroke();
      ctx.globalAlpha = 0.52;
      ctx.lineWidth = coreW * 1.25;
      ctx.stroke();
      ctx.globalAlpha = 0.78;
      ctx.lineWidth = coreW * 0.58;
      ctx.stroke();

      ctx.restore();
    };

    const scheduleNextFrame = (delayMs: number) => {
      if (reducedMotion || document.hidden) return;
      if (delayMs >= 6) {
        yieldTimerId = window.setTimeout(() => {
          yieldTimerId = null;
          if (!reducedMotion && !document.hidden) {
            rafId = window.requestAnimationFrame(tick);
          }
        }, Math.min(95, delayMs));
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (yieldTimerId !== null) {
        window.clearTimeout(yieldTimerId);
        yieldTimerId = null;
      }
    };

    const tick = (now: number) => {
      rafId = null;
      if (reducedMotion || document.hidden) {
        return;
      }

      const frameInterval = 1000 / quality.targetFps;
      let nextDelayMs = 0;

      if (lastTickTime === 0) {
        lastTickTime = now;
        const t0 = performance.now();
        drawFrame(animTimeSec);
        const paintMs = performance.now() - t0;
        nextDelayMs =
          paintMs > 10
            ? Math.round(paintMs * 1.8)
            : Math.max(0, Math.round(frameInterval - paintMs - 8));
      } else {
        const elapsed = now - lastTickTime;
        if (elapsed >= frameInterval) {
          lastTickTime = now;
          animTimeSec = advanceAnimationClock(animTimeSec, elapsed, 50);
          const t0 = performance.now();
          drawFrame(animTimeSec);
          const paintMs = performance.now() - t0;
          nextDelayMs =
            paintMs > 10
              ? Math.round(paintMs * 1.8)
              : Math.max(0, Math.round(frameInterval - paintMs - 8));
        } else {
          nextDelayMs = Math.max(4, Math.round(frameInterval - elapsed - 4));
        }
      }

      scheduleNextFrame(nextDelayMs);
    };

    // Paint initial S-wave frame immediately
    drawFrame(animTimeSec);

    if (!reducedMotion && !document.hidden) {
      rafId = window.requestAnimationFrame(tick);
    }

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      setReducedMotionActive(reducedMotion);
      if (reducedMotion) {
        stopLoop();
        drawFrame(2.1);
      } else if (!document.hidden && rafId === null && yieldTimerId === null) {
        lastTickTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!reducedMotion && rafId === null && yieldTimerId === null) {
        lastTickTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleResize = () => {
      updateCanvasSize();
      drawFrame(animTimeSec);
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            handleResize();
          })
        : null;
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    window.addEventListener('resize', handleResize);
    window.visualViewport?.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      stopLoop();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-testid="live-neon-wallpaper"
      data-quality-tier={qualityTier}
      data-reduced-motion={reducedMotionActive ? 'true' : 'false'}
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none bg-[#000000]"
    >
      {canvasUnsupported ? (
        <div
          data-testid="wallpaper-static-fallback"
          className="absolute inset-0 flex items-center justify-center bg-[#000000]"
        >
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="staticWaveGrad" x1="6%" y1="50%" x2="94%" y2="50%">
                <stop offset="0%" stopColor="rgba(126,34,206,0)" />
                <stop offset="28%" stopColor="rgba(245,208,254,0.9)" />
                <stop offset="62%" stopColor="rgba(255,255,255,0.98)" />
                <stop offset="100%" stopColor="rgba(126,34,206,0)" />
              </linearGradient>
              <filter id="staticWaveBlur" x="-20%" y="-40%" width="140%" height="180%">
                <feGaussianBlur stdDeviation="28" />
              </filter>
            </defs>
            <path
              d="M 80 510 C 360 320, 480 340, 720 470 C 900 570, 1020 530, 1360 320"
              fill="none"
              stroke="rgba(147,51,234,0.75)"
              strokeWidth="64"
              strokeLinecap="round"
              filter="url(#staticWaveBlur)"
            />
            <path
              d="M 80 510 C 360 320, 480 340, 720 470 C 900 570, 1020 530, 1360 320"
              fill="none"
              stroke="url(#staticWaveGrad)"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </svg>
        </div>
      ) : (
        <canvas ref={canvasRef} className="block h-full w-full" />
      )}
    </div>
  );
}
