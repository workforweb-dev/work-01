export type QualityTier = 'desktop' | 'tablet' | 'mobile' | 'low-end';

export interface WallpaperQualityConfig {
  tier: QualityTier;
  maxDpr: number;
  sampleCount: number;
  targetFps: number;
  drawSecondaryFilament: boolean;
  bloomScale: number;
}

export interface DeviceCapabilityInput {
  width: number;
  hardwareConcurrency?: number;
  deviceMemory?: number;
  saveData?: boolean;
}

export interface WaveSample {
  x: number;
  y: number;
  secondaryY: number;
  taper: number;
  intensity: number;
}

/**
 * Selects adaptive Canvas 2D rendering parameters according to viewport width
 * and device hardware hints to protect 60fps UI responsiveness.
 */
export function resolveWallpaperQuality(input: DeviceCapabilityInput): WallpaperQualityConfig {
  const { width, hardwareConcurrency, deviceMemory, saveData } = input;

  const isLowPowerHardware =
    Boolean(saveData) ||
    (typeof hardwareConcurrency === 'number' && hardwareConcurrency > 0 && hardwareConcurrency <= 2) ||
    (typeof deviceMemory === 'number' && deviceMemory > 0 && deviceMemory <= 2);

  if (isLowPowerHardware) {
    return {
      tier: 'low-end',
      maxDpr: 0.85,
      sampleCount: 28,
      targetFps: 24,
      drawSecondaryFilament: false,
      bloomScale: 0.78,
    };
  }

  if (width < 640) {
    return {
      tier: 'mobile',
      maxDpr: 1.0,
      sampleCount: 36,
      targetFps: 30,
      drawSecondaryFilament: true,
      bloomScale: 0.85,
    };
  }

  if (width < 1024) {
    return {
      tier: 'tablet',
      maxDpr: 1.0,
      sampleCount: 48,
      targetFps: 45,
      drawSecondaryFilament: true,
      bloomScale: 0.92,
    };
  }

  return {
    tier: 'desktop',
    maxDpr: 1.25,
    sampleCount: 64,
    targetFps: 60,
    drawSecondaryFilament: true,
    bloomScale: 1.0,
  };
}

/**
 * Advances the wave animation clock monotonically while clamping large background-tab
 * pauses so the energy ribbon never snaps or jumps on resume.
 */
export function advanceAnimationClock(
  prevTimeSec: number,
  deltaMs: number,
  maxStepMs = 50
): number {
  if (!Number.isFinite(deltaMs) || deltaMs <= 0) {
    return prevTimeSec;
  }
  const clampedMs = Math.min(deltaMs, maxStepMs);
  return prevTimeSec + clampedMs * 0.001;
}

/**
 * Evaluates a point along the horizontal S-shaped purple liquid energy wave.
 * u in [0, 1] maps from left tip to right tip with feathered opacity & thickness tapering.
 */
export function computeSWaveSample(params: {
  u: number;
  timeSec: number;
  width: number;
  height: number;
}): WaveSample {
  const { u, timeSec, width, height } = params;
  const clampedU = Math.max(0, Math.min(1, u));

  // Horizontal span keeps clean breathing margin at edges without cropping
  const horizontalInset = width < 640 ? 0.035 : 0.055;
  const x = width * (horizontalInset + clampedU * (1 - horizontalInset * 2));

  // Center vertically with slight upward bias on tall viewports for hero + scroll visibility
  const centerY = height * (width < 640 ? 0.48 : 0.47);
  const amplitude = Math.min(height * (width < 640 ? 0.14 : 0.16), width * 0.14);

  // Base horizontal S-curve matching reference silhouette:
  // lower-left tip -> upper-left crest (~0.28) -> luminous lower-right trough (~0.62) -> high right tail
  const phi = clampedU * Math.PI * 2.55;
  const baseCurve =
    0.45 * Math.cos(phi) - 0.58 * Math.sin(phi) - 0.24 * (clampedU - 0.45);

  // Smooth, slow traveling organic liquid undulation (anchored smoothly at tips)
  const tipAnchor =
    clampedU <= 0 || clampedU >= 1 ? 0 : Math.max(0, Math.sin(clampedU * Math.PI));
  const flowPrimary = Math.sin(clampedU * 6.2 - timeSec * 0.42) * 0.11 * tipAnchor;
  const flowHarmonic =
    Math.cos(clampedU * 9.8 - timeSec * 0.26 + 1.2) * 0.045 * tipAnchor;
  const breathingDrift = Math.sin(timeSec * 0.24) * 0.045 * tipAnchor;

  const y = centerY + (baseCurve + flowPrimary + flowHarmonic + breathingDrift) * amplitude;

  // Delicate braided sister silk filament separating softly near crest & right curve
  const braidOffset =
    (Math.sin(clampedU * Math.PI * 3.1 + timeSec * 0.35) * 0.048 +
      Math.cos(clampedU * 5.0 - timeSec * 0.22) * 0.024) *
    amplitude *
    tipAnchor;
  const secondaryY = y + braidOffset;

  // Soft taper to zero at both tips so the ribbon dissolves into pure #000000 black
  const taper = Math.pow(Math.max(0, tipAnchor), 0.72);

  // Focused luminance along the left crest (~0.29) and intense lower-right trough (~0.62)
  const crestGlow = 0.26 * Math.exp(-Math.pow((clampedU - 0.29) / 0.17, 2));
  const troughGlow = 0.62 * Math.exp(-Math.pow((clampedU - 0.62) / 0.16, 2));

  // Seamless traveling energy surge: envelope fades to 0 at wrap boundaries (pulsePos 0 & 1)
  const pulsePos = ((timeSec * 0.065) % 1 + 1) % 1;
  const pulseWindow = Math.sin(pulsePos * Math.PI);
  const travelingSurge =
    0.34 * pulseWindow * Math.exp(-Math.pow((clampedU - pulsePos) / 0.18, 2));

  const ambientPulse = 0.9 + 0.1 * Math.sin(timeSec * 0.55 + clampedU * 2.2);
  const intensity = Math.min(
    1.35,
    (0.46 + crestGlow + troughGlow + travelingSurge) * ambientPulse
  );

  return {
    x,
    y,
    secondaryY,
    taper,
    intensity,
  };
}
