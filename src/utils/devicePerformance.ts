export type PerformanceTier = 'high' | 'balanced' | 'lite' | 'reduced';

export interface DeviceSignals {
  viewportWidth: number;
  isCoarsePointer: boolean;
  reducedMotion: boolean;
  deviceMemoryGb?: number;
  hardwareConcurrency?: number;
  saveData?: boolean;
  effectiveType?: string;
}

export interface DevicePerformanceProfile {
  tier: PerformanceTier;
  allowContinuousShader: boolean;
  wallpaperLayerMode: 'full' | 'single';
  maxGalleryColumns: 2 | 3 | 5;
  useLiteGlassBlur: boolean;
}

export function resolveDevicePerformanceProfile(signals: DeviceSignals): DevicePerformanceProfile {
  const {
    viewportWidth,
    isCoarsePointer,
    reducedMotion,
    deviceMemoryGb,
    hardwareConcurrency,
    saveData,
    effectiveType,
  } = signals;

  const maxGalleryColumns: 2 | 3 | 5 =
    viewportWidth < 640 ? 2 : viewportWidth < 1024 ? 3 : 5;

  if (reducedMotion) {
    return {
      tier: 'reduced',
      allowContinuousShader: false,
      wallpaperLayerMode: 'single',
      maxGalleryColumns,
      useLiteGlassBlur: false,
    };
  }

  const constrainedNetwork =
    Boolean(saveData) ||
    effectiveType === 'slow-2g' ||
    effectiveType === '2g' ||
    effectiveType === '3g';

  const lowMemory = typeof deviceMemoryGb === 'number' && deviceMemoryGb > 0 && deviceMemoryGb <= 4;
  const lowCpu =
    typeof hardwareConcurrency === 'number' && hardwareConcurrency > 0 && hardwareConcurrency <= 4;

  // Treat budget Android phones (<=4GB RAM / <=4 cores / slow 2G-3G) as lite tier
  if (lowMemory || (isCoarsePointer && lowCpu) || constrainedNetwork) {
    return {
      tier: 'lite',
      allowContinuousShader: false,
      wallpaperLayerMode: 'single',
      maxGalleryColumns,
      useLiteGlassBlur: true,
    };
  }

  if (isCoarsePointer || viewportWidth < 1024) {
    return {
      tier: 'balanced',
      allowContinuousShader: true,
      wallpaperLayerMode: 'full',
      maxGalleryColumns,
      useLiteGlassBlur: false,
    };
  }

  return {
    tier: 'high',
    allowContinuousShader: true,
    wallpaperLayerMode: 'full',
    maxGalleryColumns,
    useLiteGlassBlur: false,
  };
}

export function readBrowserDeviceProfile(): DevicePerformanceProfile {
  if (typeof window === 'undefined') {
    return {
      tier: 'high',
      allowContinuousShader: true,
      wallpaperLayerMode: 'full',
      maxGalleryColumns: 5,
      useLiteGlassBlur: false,
    };
  }

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };

  return resolveDevicePerformanceProfile({
    viewportWidth: window.innerWidth,
    isCoarsePointer: window.matchMedia('(pointer: coarse)').matches,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    deviceMemoryGb: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
    saveData: nav.connection?.saveData,
    effectiveType: nav.connection?.effectiveType,
  });
}
