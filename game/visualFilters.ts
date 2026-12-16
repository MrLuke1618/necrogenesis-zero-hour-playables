import {
  OperativeId,
  OutfitId,
  VisualFilterId,
  VisualFilterSetting,
} from './types';
import type {PersistentMasteryState} from './masterySystem';

export type {VisualFilterId, VisualFilterSetting};

export interface VisualFilterDefinition {
  id: VisualFilterId;
  pairedOutfitId: OutfitId;
  code: string;
  name: string;
  moodLabel: string;
  shortLabel: string;
  badgeLabel: string;
  unlockHint: string;
  accentColor: string;
  canvasFilter: string;
  nearestNeighbor: boolean;
}

export const VISUAL_FILTER_ORDER: VisualFilterId[] = [
  'STANDARD',
  'RETRO_1998',
  'CRYO_OPTICS',
  'CYBER_NOIR',
  'DETECTIVE_NOIR_1920',
];

export const VISUAL_FILTERS: Record<VisualFilterId, VisualFilterDefinition> = {
  STANDARD: {
    id: 'STANDARD',
    pairedOutfitId: 'standard_issue',
    code: 'M-01 / E-01',
    name: 'Sector 09 Standard',
    moodLabel: 'Neutral Clinical Optics',
    shortLabel: 'STANDARD',
    badgeLabel: 'Sector 09 Standard',
    unlockHint: 'Unlocked by Default (Standard Tactical Issue)',
    accentColor: '#22D3EE',
    canvasFilter: 'none',
    nearestNeighbor: false,
  },
  RETRO_1998: {
    id: 'RETRO_1998',
    pairedOutfitId: 'retro_1998',
    code: 'M-02 / E-02',
    name: '1998 Retro CRT',
    moodLabel: 'CRT Scanlines & Phosphor',
    shortLabel: '1998 CRT',
    badgeLabel: '1998 Retro CRT',
    unlockHint: 'Clear Campaign on Standard Protocol or Higher',
    accentColor: '#38BDF8',
    canvasFilter: 'none',
    nearestNeighbor: false,
  },
  CRYO_OPTICS: {
    id: 'CRYO_OPTICS',
    pairedOutfitId: 'sealed_hazmat',
    code: 'M-03 / E-03',
    name: 'Cryo-Optics Visor',
    moodLabel: 'Sub-Zero Frost & Amber Halos',
    shortLabel: 'CRYO OPTICS',
    badgeLabel: 'Cryo-Optics Visor',
    unlockHint: 'Clear Campaign on Hardcore Protocol or Higher',
    accentColor: '#22D3EE',
    canvasFilter: 'none',
    nearestNeighbor: false,
  },
  CYBER_NOIR: {
    id: 'CYBER_NOIR',
    pairedOutfitId: 'shadow_spec_ops',
    code: 'M-04 / E-04',
    name: 'Cyber-Neon Noir',
    moodLabel: 'Emissive Bloom & Edge Fringe',
    shortLabel: 'CYBER NOIR',
    badgeLabel: 'Cyber-Neon Noir',
    unlockHint: 'Clear Nightmare Protocol or Achieve S-Rank',
    accentColor: '#E879F9',
    canvasFilter: 'none',
    nearestNeighbor: false,
  },
  DETECTIVE_NOIR_1920: {
    id: 'DETECTIVE_NOIR_1920',
    pairedOutfitId: 'noir_1920s',
    code: 'M-05 / E-05',
    name: '1920s Detective Noir',
    moodLabel: 'Selective Crimson',
    shortLabel: '1920S NOIR',
    badgeLabel: '1920s Detective Noir',
    unlockHint: 'Clear Any Campaign Run Using 0 Save Disks',
    accentColor: '#EF4444',
    canvasFilter: 'none',
    nearestNeighbor: false,
  },
};

export interface PlayerRimInfo {
  screenX: number;
  screenY: number;
  radius: number;
  aimAngle: number;
  operativeId: OperativeId;
  outfitId: OutfitId;
  inBeam: boolean;
  muzzleFlash: boolean;
  knifeSlash: boolean;
  isStunBaton: boolean;
  partnerScreenX?: number;
  partnerScreenY?: number;
  partnerRadius?: number;
}

export interface SelectiveScreenPoint {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

export interface PostFilterOverlayOpts {
  canvasWidth: number;
  canvasHeight: number;
  timeSec: number;
  chromaticPulse?: number;
  playerRimInfo?: PlayerRimInfo;
  laser?: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    focusing: boolean;
    ready: boolean;
  };
  muzzle?: {
    x: number;
    y: number;
    angle: number;
    active: boolean;
  };
  crimsonPoints?: readonly SelectiveScreenPoint[];
  crimsonCount?: number;
  amberWeakpoints?: readonly SelectiveScreenPoint[];
  amberWeakpointCount?: number;
  damageFlash?: number;
  lowHpPulse?: number;
  enableGlobalScanlines?: boolean;
}

export function normalizeVisualFilterId(raw: unknown): VisualFilterId {
  if (
    raw === 'STANDARD' ||
    raw === 'RETRO_1998' ||
    raw === 'CRYO_OPTICS' ||
    raw === 'CYBER_NOIR' ||
    raw === 'DETECTIVE_NOIR_1920'
  ) {
    return raw;
  }
  return 'STANDARD';
}

export function normalizeVisualFilterSetting(raw: unknown): VisualFilterSetting {
  if (raw === 'AUTO') return 'AUTO';
  if (
    raw === 'STANDARD' ||
    raw === 'RETRO_1998' ||
    raw === 'CRYO_OPTICS' ||
    raw === 'CYBER_NOIR' ||
    raw === 'DETECTIVE_NOIR_1920'
  ) {
    return raw;
  }
  return 'AUTO';
}

export function getFilterForOutfit(_outfitId: OutfitId): VisualFilterId {
  return 'STANDARD';
}

export function isFilterUnlocked(
  filterId: VisualFilterId,
  _unlockedOutfits: readonly OutfitId[] | PersistentMasteryState,
  _qaOverride = false,
): boolean {
  return filterId === 'STANDARD';
}

export function resolveActiveVisualFilter(
  _setting: VisualFilterSetting,
  _equippedOutfitId: OutfitId,
  _qaOverride = false,
  _unlockedOutfits?: readonly OutfitId[] | PersistentMasteryState,
): VisualFilterId {
  return 'STANDARD';
}

const VIGNETTE_CANVAS_CACHE = new Map<string, HTMLCanvasElement>();

export function getCachedVignetteCanvas(
  key: string,
  W: number,
  H: number,
  paint: (vCtx: CanvasRenderingContext2D, w: number, h: number) => void,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cw = Math.max(1, Math.floor(W));
  const ch = Math.max(1, Math.floor(H));
  const cacheKey = `${key}_${cw}x${ch}`;
  const existing = VIGNETTE_CANVAS_CACHE.get(cacheKey);
  if (existing) return existing;
  if (VIGNETTE_CANVAS_CACHE.size > 20) {
    VIGNETTE_CANVAS_CACHE.clear();
  }
  const cvs = document.createElement('canvas');
  cvs.width = cw;
  cvs.height = ch;
  const vCtx = cvs.getContext('2d');
  if (!vCtx) return null;
  paint(vCtx, cw, ch);
  VIGNETTE_CANVAS_CACHE.set(cacheKey, cvs);
  return cvs;
}

// =============================================================================
// NATIVE 60 FPS RENDERING BYPASS (ZERO POST-PROCESSING FILTER OVERLAYS)
// =============================================================================
export function getCanvasCssFilter(
  _filterId: VisualFilterId,
  _deathEase = 0,
): string {
  return 'none';
}

export function applyWorldFilterPass(
  ctx: CanvasRenderingContext2D,
  _filterId: VisualFilterId,
  _opts?: {deathEase?: number},
): void {
  if ('filter' in ctx && ctx.filter !== 'none') {
    ctx.filter = 'none';
  }
}

export function renderPostFilterOverlay(
  _ctx: CanvasRenderingContext2D,
  _filterId: VisualFilterId,
  _opts: PostFilterOverlayOpts,
): void {
  // No-op: screen-space scanlines, film grain, saturation fill, and vignette passes bypassed.
}
