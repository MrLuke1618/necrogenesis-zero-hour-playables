export type GraphicsQualityPreset = 'low' | 'medium' | 'high';

export type WebGpuStatus = 'detected' | 'fallback_only' | 'unavailable';

export type GpuTier = 'discrete' | 'integrated' | 'software' | 'unknown';

export type BrowserKind = 'chrome' | 'edge' | 'firefox' | 'safari' | 'other';

export interface GpuBoostHint {
  id: string;
  title: string;
  detail: string;
  actionPath?: string;
}

export interface GpuDiagnostics {
  webgpuStatus: WebGpuStatus;
  webgpuMessage: string;
  gpuTier: GpuTier;
  rendererName: string;
  vendorName: string;
  isFallbackAdapter: boolean;
  needsBoostHint: boolean;
  browserKind: BrowserKind;
  hints: GpuBoostHint[];
  checkedAt: number;
}

export interface GraphicsSettings {
  qualityPreset: GraphicsQualityPreset;
  showFpsCounter: boolean;
  atmosphericParticles: boolean;
  dynamicWaterAndGlints: boolean;
}

export interface FpsStats {
  fps: number;
  frameMs: number;
}

export const GRAPHICS_QUALITY_PRESET_ORDER: readonly GraphicsQualityPreset[] = [
  'low',
  'medium',
  'high',
];

export interface GraphicsPresetProfile {
  id: GraphicsQualityPreset;
  label: string;
  summary: string;
  dprCap: number;
  lightResScale: number;
  coneRaySteps: number;
  full360RaySteps: number;
  atmosCount: number;
  particleCap: number;
  decalCap: number;
  shadowQuality: 'simple' | 'standard' | 'high';
  enableWaterRipples: boolean;
  enableVignetteFractures: boolean;
  radarIntervalMs: number;
}

export const GRAPHICS_QUALITY_PROFILES: Record<
  GraphicsQualityPreset,
  GraphicsPresetProfile
> = {
  low: {
    id: 'low',
    label: 'LOW',
    summary:
      '1.0x DPR • 0.35x Light • 36 Rays • Simple Shadows • 64 Particles',
    dprCap: 1.0,
    lightResScale: 0.35,
    coneRaySteps: 36,
    full360RaySteps: 36,
    atmosCount: 0,
    particleCap: 64,
    decalCap: 16,
    shadowQuality: 'simple',
    enableWaterRipples: false,
    enableVignetteFractures: false,
    radarIntervalMs: 160,
  },
  medium: {
    id: 'medium',
    label: 'MEDIUM',
    summary:
      '1.25x DPR • 0.50x Light • 54 Rays • Standard Shadows • 112 Particles',
    dprCap: 1.25,
    lightResScale: 0.5,
    coneRaySteps: 54,
    full360RaySteps: 52,
    atmosCount: 24,
    particleCap: 112,
    decalCap: 32,
    shadowQuality: 'standard',
    enableWaterRipples: true,
    enableVignetteFractures: true,
    radarIntervalMs: 85,
  },
  high: {
    id: 'high',
    label: 'HIGH',
    summary:
      '2.0x DPR • 0.75x Light • 72 Rays • High Shadows • 160 Particles',
    dprCap: 2.0,
    lightResScale: 0.75,
    coneRaySteps: 72,
    full360RaySteps: 68,
    atmosCount: 56,
    particleCap: 160,
    decalCap: 48,
    shadowQuality: 'high',
    enableWaterRipples: true,
    enableVignetteFractures: true,
    radarIntervalMs: 50,
  },
};

interface WebGpuAdapterInfoLike {
  vendor?: string;
  architecture?: string;
  device?: string;
  description?: string;
}

interface WebGpuAdapterLike {
  info?: WebGpuAdapterInfoLike;
  isFallbackAdapter?: boolean;
  requestAdapterInfo?: () => Promise<WebGpuAdapterInfoLike>;
}

interface NavigatorWithWebGpu {
  gpu?: {
    requestAdapter?: (opts?: {
      powerPreference?: string;
    }) => Promise<WebGpuAdapterLike | null>;
  };
}

let cachedGpuDiagnostics: GpuDiagnostics | null = null;

export function getCachedGpuDiagnostics(): GpuDiagnostics | null {
  return cachedGpuDiagnostics;
}

export function detectBrowserKind(ua: string): BrowserKind {
  const safeUa = typeof ua === 'string' ? ua : '';
  if (/Edg\/|EdgA\/|EdgiOS\//i.test(safeUa)) {
    return 'edge';
  }
  if (/Firefox|FxiOS/i.test(safeUa)) {
    return 'firefox';
  }
  if (/Chrome|CriOS|Chromium/i.test(safeUa)) {
    return 'chrome';
  }
  if (/Safari/i.test(safeUa)) {
    return 'safari';
  }
  return 'other';
}

export function classifyGpuTier(
  renderer: string,
  isFallbackAdapter: boolean,
): GpuTier {
  const name = typeof renderer === 'string' ? renderer.trim() : '';
  if (
    isFallbackAdapter ||
    /swiftshader|llvmpipe|softpipe|microsoft basic render|software adapter|subzero/i.test(
      name,
    )
  ) {
    return 'software';
  }
  if (
    /nvidia|geforce|rtx|gtx|quadro|radeon rx|radeon pro|arc\s*a\d+|apple m\d|apple gpu/i.test(
      name,
    )
  ) {
    return 'discrete';
  }
  if (
    /intel|uhd graphics|iris|hd graphics|vega\s*\d+|radeon\(tm\) graphics|radeon graphics|adreno|mali/i.test(
      name,
    )
  ) {
    return 'integrated';
  }
  return 'unknown';
}

export function buildGpuBoostHints(diag: {
  webgpuStatus: WebGpuStatus;
  gpuTier: GpuTier;
  browserKind: BrowserKind;
}): GpuBoostHint[] {
  const needsHint =
    diag.webgpuStatus !== 'detected' ||
    diag.gpuTier === 'integrated' ||
    diag.gpuTier === 'software';

  if (!needsHint) {
    return [
      {
        id: 'gpu_optimal_ready',
        title: 'Dedicated GPU & WebGPU Active',
        detail:
          diag.gpuTier === 'discrete'
            ? 'Dedicated GPU & WebGPU Active — Optimal FPS hardware path ready.'
            : 'WebGPU Hardware Adapter Active — Optimal FPS hardware path ready.',
      },
    ];
  }

  const isEdge = diag.browserKind === 'edge';
  const isFirefox = diag.browserKind === 'firefox';
  const isSafari = diag.browserKind === 'safari';

  const hwAccelHint: GpuBoostHint = {
    id: 'enable_browser_hw_accel',
    title: 'Enable Browser Hardware Acceleration',
    detail: isEdge
      ? 'Edge (edge://settings/system) -> Turn ON "Use graphics acceleration when available", then Relaunch.'
      : isFirefox
        ? 'Firefox (about:preferences#general) -> Performance -> Uncheck "Use recommended performance settings" & check "Use hardware acceleration when available".'
        : isSafari
          ? 'Safari -> Ensure system hardware graphics acceleration is enabled in macOS / iOS Display settings.'
          : 'Chrome (chrome://settings/system) / Edge (edge://settings/system) -> Turn ON "Use graphics acceleration when available", then Relaunch.',
    actionPath: isEdge
      ? 'edge://settings/system'
      : isFirefox
        ? 'about:preferences#general'
        : isSafari
          ? undefined
          : 'chrome://settings/system',
  };

  const webgpuHint: GpuBoostHint = {
    id: 'enable_browser_webgpu',
    title: 'Enable WebGPU in Your Browser',
    detail: isEdge
      ? 'Edge: Open edge://flags/#enable-unsafe-webgpu -> Set to Enabled -> Relaunch (also enable #ignore-gpu-blocklist if on older drivers).'
      : isFirefox
        ? 'Firefox: Open about:config -> Set dom.webgpu.enabled to true and restart.'
        : isSafari
          ? 'Safari: Settings -> Feature Flags -> Enable WebGPU.'
          : 'Chrome / Edge: Open chrome://flags/#enable-unsafe-webgpu (or edge://flags/#enable-unsafe-webgpu) -> Set to Enabled -> Relaunch (also enable #ignore-gpu-blocklist if on older drivers).',
    actionPath: isEdge
      ? 'edge://flags/#enable-unsafe-webgpu'
      : isFirefox
        ? 'about:config'
        : isSafari
          ? 'Settings -> Feature Flags -> WebGPU'
          : 'chrome://flags/#enable-unsafe-webgpu',
  };

  const dedicatedGpuHint: GpuBoostHint = {
    id: 'switch_to_dedicated_gpu',
    title: 'Switch Off Integrated Chip to Dedicated GPU',
    detail:
      'Windows: Settings -> System -> Display -> Graphics -> Select your browser -> Click Options -> Choose High Performance (NVIDIA / AMD dGPU instead of Integrated Graphics). Laptop Power: Plug in AC adapter and set Power Mode to Best Performance so the system does not throttle onto integrated graphics.',
    actionPath: 'Settings -> System -> Display -> Graphics',
  };

  return [hwAccelHint, webgpuHint, dedicatedGpuHint];
}

function queryWebGlRendererInfo(): {
  rendererName: string;
  vendorName: string;
} {
  if (typeof document === 'undefined') {
    return {rendererName: '', vendorName: ''};
  }
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ??
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      return {rendererName: '', vendorName: ''};
    }

    let rendererName = '';
    let vendorName = '';
    try {
      const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugExt) {
        const rawRenderer = gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL);
        const rawVendor = gl.getParameter(debugExt.UNMASKED_VENDOR_WEBGL);
        if (typeof rawRenderer === 'string') {
          rendererName = rawRenderer.trim();
        }
        if (typeof rawVendor === 'string') {
          vendorName = rawVendor.trim();
        }
      }
      if (!rendererName) {
        const fallbackRenderer = gl.getParameter(gl.RENDERER);
        if (typeof fallbackRenderer === 'string') {
          rendererName = fallbackRenderer.trim();
        }
      }
      if (!vendorName) {
        const fallbackVendor = gl.getParameter(gl.VENDOR);
        if (typeof fallbackVendor === 'string') {
          vendorName = fallbackVendor.trim();
        }
      }
    } finally {
      try {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {
        // Ignore context loss errors on cleanup
      }
      canvas.width = 0;
      canvas.height = 0;
    }

    return {rendererName, vendorName};
  } catch {
    return {rendererName: '', vendorName: ''};
  }
}

export async function probeGpuAndWebGpuCapabilities(
  forceRefresh = false,
): Promise<GpuDiagnostics> {
  if (!forceRefresh && cachedGpuDiagnostics) {
    return cachedGpuDiagnostics;
  }

  const ua =
    typeof navigator !== 'undefined' && typeof navigator.userAgent === 'string'
      ? navigator.userAgent
      : '';
  const browserKind = detectBrowserKind(ua);

  let webgpuStatus: WebGpuStatus = 'unavailable';
  let webgpuMessage = 'Required WebGPU could not be detected in your browser';
  let isFallbackAdapter = false;
  let webgpuDescription = '';
  let webgpuVendor = '';
  let webgpuDevice = '';
  let webgpuArchitecture = '';

  const gpu =
    typeof navigator !== 'undefined'
      ? (navigator as unknown as NavigatorWithWebGpu).gpu
      : undefined;

  if (gpu && typeof gpu.requestAdapter === 'function') {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    try {
      const timeoutPromise = new Promise<null>((resolve) => {
        timeoutId = setTimeout(() => resolve(null), 1200);
      });
      const adapter = await Promise.race([
        gpu.requestAdapter({powerPreference: 'high-performance'}),
        timeoutPromise,
      ]);

      if (adapter) {
        let info: WebGpuAdapterInfoLike | undefined = adapter.info;
        if (!info && typeof adapter.requestAdapterInfo === 'function') {
          try {
            info = await adapter.requestAdapterInfo();
          } catch {
            info = undefined;
          }
        }
        webgpuVendor =
          typeof info?.vendor === 'string' ? info.vendor.trim() : '';
        webgpuArchitecture =
          typeof info?.architecture === 'string'
            ? info.architecture.trim()
            : '';
        webgpuDevice =
          typeof info?.device === 'string' ? info.device.trim() : '';
        webgpuDescription =
          typeof info?.description === 'string' ? info.description.trim() : '';

        isFallbackAdapter = Boolean(adapter.isFallbackAdapter);
        if (isFallbackAdapter) {
          webgpuStatus = 'fallback_only';
          webgpuMessage =
            'Required WebGPU hardware adapter could not be detected (running on software fallback).';
        } else {
          webgpuStatus = 'detected';
          webgpuMessage = 'WebGPU hardware adapter detected.';
        }
      }
    } catch {
      webgpuStatus = 'unavailable';
      webgpuMessage = 'Required WebGPU could not be detected in your browser';
    } finally {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }
    }
  }

  const webglInfo = queryWebGlRendererInfo();
  const rendererName =
    webgpuDescription ||
    webglInfo.rendererName ||
    webgpuDevice ||
    webgpuArchitecture ||
    'Unknown GPU';
  const vendorName = webgpuVendor || webglInfo.vendorName || 'Unknown';
  const gpuTier = classifyGpuTier(rendererName, isFallbackAdapter);
  const needsBoostHint =
    webgpuStatus !== 'detected' ||
    gpuTier === 'integrated' ||
    gpuTier === 'software';
  const hints = buildGpuBoostHints({
    webgpuStatus,
    gpuTier,
    browserKind,
  });

  const diagnostics: GpuDiagnostics = {
    webgpuStatus,
    webgpuMessage,
    gpuTier,
    rendererName,
    vendorName,
    isFallbackAdapter,
    needsBoostHint,
    browserKind,
    hints,
    checkedAt: Date.now(),
  };

  cachedGpuDiagnostics = diagnostics;
  return diagnostics;
}

export function detectRecommendedGraphicsPreset(): GraphicsQualityPreset {
  if (typeof window === 'undefined') return 'medium';
  const isCoarsePointer = Boolean(
    typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches,
  );
  const cores =
    typeof navigator !== 'undefined' &&
    typeof navigator.hardwareConcurrency === 'number'
      ? navigator.hardwareConcurrency
      : 0;
  const lowCores = cores > 0 && cores <= 4;

  if (cachedGpuDiagnostics) {
    if (cachedGpuDiagnostics.gpuTier === 'software') {
      return 'low';
    }
    if (
      cachedGpuDiagnostics.gpuTier === 'discrete' &&
      cachedGpuDiagnostics.webgpuStatus === 'detected' &&
      cores > 4
    ) {
      return isCoarsePointer ? 'medium' : 'high';
    }
  }

  return isCoarsePointer || lowCores ? 'low' : 'medium';
}

export function createDefaultGraphicsSettings(): GraphicsSettings {
  const preset = detectRecommendedGraphicsPreset();
  return {
    qualityPreset: preset,
    showFpsCounter: false,
    atmosphericParticles: preset !== 'low',
    dynamicWaterAndGlints: preset !== 'low',
  };
}

function isValidPreset(raw: unknown): raw is GraphicsQualityPreset {
  return raw === 'low' || raw === 'medium' || raw === 'high';
}

export function normalizeGraphicsSettings(raw: unknown): GraphicsSettings {
  if (!raw || typeof raw !== 'object') {
    return createDefaultGraphicsSettings();
  }
  const obj = raw as Partial<GraphicsSettings>;
  const qualityPreset: GraphicsQualityPreset = isValidPreset(obj.qualityPreset)
    ? obj.qualityPreset
    : detectRecommendedGraphicsPreset();

  return {
    qualityPreset,
    showFpsCounter:
      typeof obj.showFpsCounter === 'boolean' ? obj.showFpsCounter : false,
    atmosphericParticles:
      typeof obj.atmosphericParticles === 'boolean'
        ? obj.atmosphericParticles
        : qualityPreset !== 'low',
    dynamicWaterAndGlints:
      typeof obj.dynamicWaterAndGlints === 'boolean'
        ? obj.dynamicWaterAndGlints
        : qualityPreset !== 'low',
  };
}

export function applyGraphicsPreset(
  current: GraphicsSettings,
  preset: GraphicsQualityPreset,
): GraphicsSettings {
  return {
    qualityPreset: preset,
    showFpsCounter: current.showFpsCounter,
    atmosphericParticles: preset !== 'low',
    dynamicWaterAndGlints: preset !== 'low',
  };
}

const activeGraphicsSettings: GraphicsSettings = createDefaultGraphicsSettings();
const initialBaseProfile: GraphicsPresetProfile =
  GRAPHICS_QUALITY_PROFILES[activeGraphicsSettings.qualityPreset];
const activeGraphicsProfile: GraphicsPresetProfile = {
  ...initialBaseProfile,
  atmosCount: activeGraphicsSettings.atmosphericParticles
    ? initialBaseProfile.atmosCount
    : 0,
  enableWaterRipples: activeGraphicsSettings.dynamicWaterAndGlints
    ? initialBaseProfile.enableWaterRipples
    : false,
};

function syncActiveProfileFromSettings(): void {
  const base = GRAPHICS_QUALITY_PROFILES[activeGraphicsSettings.qualityPreset];
  activeGraphicsProfile.id = base.id;
  activeGraphicsProfile.label = base.label;
  activeGraphicsProfile.summary = base.summary;
  activeGraphicsProfile.dprCap = base.dprCap;
  activeGraphicsProfile.lightResScale = base.lightResScale;
  activeGraphicsProfile.coneRaySteps = base.coneRaySteps;
  activeGraphicsProfile.full360RaySteps = base.full360RaySteps;
  activeGraphicsProfile.atmosCount = activeGraphicsSettings.atmosphericParticles
    ? base.atmosCount
    : 0;
  activeGraphicsProfile.particleCap = base.particleCap;
  activeGraphicsProfile.decalCap = base.decalCap;
  activeGraphicsProfile.shadowQuality = base.shadowQuality;
  activeGraphicsProfile.enableWaterRipples =
    activeGraphicsSettings.dynamicWaterAndGlints
      ? base.enableWaterRipples
      : false;
  activeGraphicsProfile.enableVignetteFractures = base.enableVignetteFractures;
  activeGraphicsProfile.radarIntervalMs = base.radarIntervalMs;
}

export function getActiveGraphicsSettings(): GraphicsSettings {
  return activeGraphicsSettings;
}

export function getActiveGraphicsProfile(): GraphicsPresetProfile {
  return activeGraphicsProfile;
}

export function setActiveGraphicsSettings(
  next: GraphicsSettings,
): GraphicsPresetProfile {
  const normalized = normalizeGraphicsSettings(next);
  activeGraphicsSettings.qualityPreset = normalized.qualityPreset;
  activeGraphicsSettings.showFpsCounter = normalized.showFpsCounter;
  activeGraphicsSettings.atmosphericParticles = normalized.atmosphericParticles;
  activeGraphicsSettings.dynamicWaterAndGlints =
    normalized.dynamicWaterAndGlints;
  syncActiveProfileFromSettings();
  return activeGraphicsProfile;
}
