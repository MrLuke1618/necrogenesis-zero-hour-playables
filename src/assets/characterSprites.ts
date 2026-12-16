import {ASSET_URLS} from '../../constants';
import {
  ElenaPrebakedSheetKey,
  drawElenaPrebakedFrame,
  isElenaPrebakedSheetReady,
} from '../../game/elenaPrebakedSheets';
import {
  VancePrebakedSheetKey,
  drawVancePrebakedFrame,
  isVancePrebakedSheetReady,
} from '../../game/vancePrebakedSheets';
import {clamp} from '../../utils/helper';

export type CharacterCastId =
  | 'marcus_vance'
  | 'elena_rostova'
  | 'daniel_vance'
  | 'shiba_command'
  | 'mrluke_architect';

export interface CastAssetEntry {
  id: CharacterCastId;
  name: string;
  shortName: string;
  roleTag: string;
  bio: string;
  accentColor: string;
  pedestalTone: 'cyan' | 'amber';
  portraitAssetKey: keyof typeof ASSET_URLS;
  worldSpriteAssetKey: keyof typeof ASSET_URLS;
  portraitUrl: string;
  worldSpriteUrl: string;
  portraitNaturalWidth: number;
  portraitNaturalHeight: number;
  worldSpriteNaturalWidth: number;
  worldSpriteNaturalHeight: number;
  isWorldStrip: boolean;
}

export const MISSING_CAST_ASSETS: Record<CharacterCastId, CastAssetEntry> = {
  marcus_vance: {
    id: 'marcus_vance',
    name: 'Marcus Vance',
    shortName: 'MARCUS VANCE',
    roleTag: 'RECON-01 // SCENARIO A',
    bio: 'Tactical extraction contractor inserted into Sector 09 at 18:00:00 to locate Cpl. Daniel Vance and secure Aegis records before Zero Hour.',
    accentColor: '#22D3EE',
    pedestalTone: 'cyan',
    portraitAssetKey: 'vance_hud_portrait',
    worldSpriteAssetKey: 'vance_idle',
    portraitUrl: ASSET_URLS.vance_hud_portrait,
    worldSpriteUrl: ASSET_URLS.vance_idle,
    portraitNaturalWidth: 880,
    portraitNaturalHeight: 965,
    worldSpriteNaturalWidth: 512,
    worldSpriteNaturalHeight: 512,
    isWorldStrip: true,
  },
  elena_rostova: {
    id: 'elena_rostova',
    name: 'Dr. Elena Rostova',
    shortName: 'DR. ELENA ROSTOVA',
    roleTag: 'BIO-SCI-04 // SCENARIO B',
    bio: 'Lead cryo-virologist trapped inside the 1F-05 West Greenhouse at 18:15:00. Synthesizes the Cryo-Necrosis Neutralizer for B2-13.',
    accentColor: '#22D3EE',
    pedestalTone: 'cyan',
    portraitAssetKey: 'elena_hud_portrait',
    worldSpriteAssetKey: 'elena_idle',
    portraitUrl: ASSET_URLS.elena_hud_portrait,
    worldSpriteUrl: ASSET_URLS.elena_idle,
    portraitNaturalWidth: 708,
    portraitNaturalHeight: 878,
    worldSpriteNaturalWidth: 512,
    worldSpriteNaturalHeight: 512,
    isWorldStrip: true,
  },
  daniel_vance: {
    id: 'daniel_vance',
    name: 'Cpl. Daniel Vance',
    shortName: 'CPL. DANIEL VANCE',
    roleTag: 'SEC-04 // B2-08 ANNEX',
    bio: 'Marcus Vance’s younger brother in Sector 4 Security. Sealed B2-08 from the inside in sub-zero frost holding his Brass Locket and B2 Override Keycard.',
    accentColor: '#F59E0B',
    pedestalTone: 'amber',
    portraitAssetKey: 'daniel_vance_portrait',
    worldSpriteAssetKey: 'daniel_vance_world_sprite',
    portraitUrl: ASSET_URLS.daniel_vance_portrait,
    worldSpriteUrl: ASSET_URLS.daniel_vance_world_sprite,
    portraitNaturalWidth: 874,
    portraitNaturalHeight: 948,
    worldSpriteNaturalWidth: 738,
    worldSpriteNaturalHeight: 919,
    isWorldStrip: false,
  },
  shiba_command: {
    id: 'shiba_command',
    name: 'Command-Console Shiba Inu',
    shortName: 'DIRECTOR SHIBA',
    roleTag: 'WOOF-OS // ENDING 10',
    bio: 'Unit GOOD-BOY-09 operating the hidden B2-12 mainframe levers behind a tactical cyan headset. Calibrated Bio-Warden stomps to guard the kibble stash.',
    accentColor: '#F59E0B',
    pedestalTone: 'amber',
    portraitAssetKey: 'shiba_command_portrait',
    worldSpriteAssetKey: 'shiba_command_sprite',
    portraitUrl: ASSET_URLS.shiba_command_portrait,
    worldSpriteUrl: ASSET_URLS.shiba_command_sprite,
    portraitNaturalWidth: 612,
    portraitNaturalHeight: 786,
    worldSpriteNaturalWidth: 514,
    worldSpriteNaturalHeight: 639,
    isWorldStrip: false,
  },
  mrluke_architect: {
    id: 'mrluke_architect',
    name: 'MrLuke1618 — The Architect',
    shortName: 'MRLUKE1618',
    roleTag: 'ARCHITECT // ENDING 12',
    bio: 'Creator of Necrogenesis: Zero Hour. Oversees Sector 00 and the DEV-00 QA Sandbox from a rainy 02:14 AM desk in Hanoi with glowing blueprint schematics.',
    accentColor: '#22D3EE',
    pedestalTone: 'cyan',
    portraitAssetKey: 'mrluke_architect_portrait',
    worldSpriteAssetKey: 'mrluke_architect_sprite',
    portraitUrl: ASSET_URLS.mrluke_architect_portrait,
    worldSpriteUrl: ASSET_URLS.mrluke_architect_sprite,
    portraitNaturalWidth: 828,
    portraitNaturalHeight: 902,
    worldSpriteNaturalWidth: 381,
    worldSpriteNaturalHeight: 854,
    isWorldStrip: false,
  },
};

export const DEV_CAST_SHOWCASE_ORDER: readonly CharacterCastId[] = [
  'marcus_vance',
  'elena_rostova',
  'daniel_vance',
  'shiba_command',
  'mrluke_architect',
];

const CHARACTER_ASSET_CACHE = new Map<string, HTMLImageElement>();
const CHARACTER_ASSET_PROMISES = new Map<
  string,
  Promise<HTMLImageElement | null>
>();

const URL_TO_ASSET_KEYS = new Map<string, (keyof typeof ASSET_URLS)[]>();
for (const entry of Object.values(MISSING_CAST_ASSETS)) {
  const pKeys = URL_TO_ASSET_KEYS.get(entry.portraitUrl) ?? [];
  if (!pKeys.includes(entry.portraitAssetKey)) pKeys.push(entry.portraitAssetKey);
  URL_TO_ASSET_KEYS.set(entry.portraitUrl, pKeys);

  const wKeys = URL_TO_ASSET_KEYS.get(entry.worldSpriteUrl) ?? [];
  if (!wKeys.includes(entry.worldSpriteAssetKey)) {
    wKeys.push(entry.worldSpriteAssetKey);
  }
  URL_TO_ASSET_KEYS.set(entry.worldSpriteUrl, wKeys);
}
URL_TO_ASSET_KEYS.set(ASSET_URLS.operator_radio_portrait, [
  'operator_radio_portrait',
]);

function isReadyImg(
  img: HTMLImageElement | null | undefined,
): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

let preloadTriggered = false;
let preloadPromise: Promise<void> | null = null;
let lastAbsorbedExternalAssets: Record<string, HTMLImageElement | null> | undefined;

function absorbExternalAssets(
  externalAssets?: Record<string, HTMLImageElement | null>,
): void {
  if (!externalAssets || externalAssets === lastAbsorbedExternalAssets) return;
  lastAbsorbedExternalAssets = externalAssets;
  for (const entry of Object.values(MISSING_CAST_ASSETS)) {
    const pImg =
      externalAssets[entry.portraitAssetKey] ??
      externalAssets[entry.portraitUrl];
    if (isReadyImg(pImg)) {
      CHARACTER_ASSET_CACHE.set(entry.portraitUrl, pImg);
    }
    const wImg =
      externalAssets[entry.worldSpriteAssetKey] ??
      externalAssets[entry.worldSpriteUrl];
    if (isReadyImg(wImg)) {
      CHARACTER_ASSET_CACHE.set(entry.worldSpriteUrl, wImg);
    }
  }
  const haleImg =
    externalAssets.operator_radio_portrait ??
    externalAssets[ASSET_URLS.operator_radio_portrait];
  if (isReadyImg(haleImg)) {
    CHARACTER_ASSET_CACHE.set(ASSET_URLS.operator_radio_portrait, haleImg);
  }
}

function loadCharacterImageUrl(
  url: string,
): Promise<HTMLImageElement | null> {
  const existing = CHARACTER_ASSET_CACHE.get(url);
  if (isReadyImg(existing)) return Promise.resolve(existing);

  const inflight = CHARACTER_ASSET_PROMISES.get(url);
  if (inflight) return inflight;

  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve(null);
  }

  const p = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    let retriedNoCors = false;
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (img.naturalWidth > 0) {
        CHARACTER_ASSET_CACHE.set(url, img);
        resolve(img);
      } else {
        CHARACTER_ASSET_PROMISES.delete(url);
        resolve(null);
      }
    };
    img.onerror = () => {
      if (!retriedNoCors) {
        retriedNoCors = true;
        img.removeAttribute('crossorigin');
        img.src = url;
        return;
      }
      CHARACTER_ASSET_PROMISES.delete(url);
      resolve(null);
    };
    img.src = url;
  });

  CHARACTER_ASSET_PROMISES.set(url, p);
  return p;
}

/**
 * Returns a decoded HTMLImageElement for the given URL (or ASSET_URLS key),
 * triggering background reload automatically if not yet cached/decoded.
 */
export function getCachedCharacterAsset(
  urlOrKey: string,
  externalAssets?: Record<string, HTMLImageElement | null>,
): HTMLImageElement | null {
  absorbExternalAssets(externalAssets);
  const resolvedUrl =
    urlOrKey in ASSET_URLS
      ? ASSET_URLS[urlOrKey as keyof typeof ASSET_URLS]
      : urlOrKey;

  const cached = CHARACTER_ASSET_CACHE.get(resolvedUrl);
  if (isReadyImg(cached)) {
    return cached;
  }

  if (externalAssets) {
    const directExt = externalAssets[resolvedUrl] ?? externalAssets[urlOrKey];
    if (isReadyImg(directExt)) {
      CHARACTER_ASSET_CACHE.set(resolvedUrl, directExt);
      return directExt;
    }
    const mappedKeys = URL_TO_ASSET_KEYS.get(resolvedUrl);
    if (mappedKeys) {
      for (const k of mappedKeys) {
        const extImg = externalAssets[k];
        if (isReadyImg(extImg)) {
          CHARACTER_ASSET_CACHE.set(resolvedUrl, extImg);
          return extImg;
        }
      }
    }
  }

  void loadCharacterImageUrl(resolvedUrl);
  return null;
}

/**
 * Preloads all 5 cast portraits & world sprites cleanly into the shared cache (guarded to run once).
 */
export function preloadMissingCharacterAssets(
  externalAssets?: Record<string, HTMLImageElement | null>,
): Promise<void> {
  absorbExternalAssets(externalAssets);
  if (preloadTriggered) {
    return preloadPromise ?? Promise.resolve();
  }
  preloadTriggered = true;
  const urls = new Set<string>([ASSET_URLS.operator_radio_portrait]);
  for (const entry of Object.values(MISSING_CAST_ASSETS)) {
    urls.add(entry.portraitUrl);
    urls.add(entry.worldSpriteUrl);
  }
  preloadPromise = Promise.all(
    Array.from(urls).map((u) => loadCharacterImageUrl(u)),
  ).then(() => undefined);
  return preloadPromise;
}

if (typeof window !== 'undefined' && typeof Image !== 'undefined') {
  void loadCharacterImageUrl(ASSET_URLS.operator_radio_portrait);
  for (const entry of Object.values(MISSING_CAST_ASSETS)) {
    void loadCharacterImageUrl(entry.portraitUrl);
  }
}

/**
 * Subtle slate/cyan loading ring shown only while a cast PNG is decoding.
 */
export function drawCharacterLoadingRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  timeSec = 0,
  accentColor = '#22D3EE',
): void {
  const r = Math.max(6, radius);
  const spin = timeSec * 4.2;
  ctx.save();
  ctx.fillStyle = 'rgba(12, 18, 28, 0.72)';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = Math.max(1.5, r * 0.16);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = Math.max(1.8, r * 0.18);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r, spin, spin + Math.PI * 1.15);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a crisp 128x128 pixel-art character portrait (`imageSmoothingEnabled = false`)
 * respecting the image's natural aspect ratio inside `(x, y, width, height)`.
 */
export function drawPixelCharacterPortrait128(
  ctx: CanvasRenderingContext2D,
  opts: {
    urlOrCastId: CharacterCastId | string;
    x?: number;
    y?: number;
    size?: number;
    width?: number;
    height?: number;
    timeSec?: number;
    accentColor?: string;
    filter?: string;
    cover?: boolean;
    assets?: Record<string, HTMLImageElement | null>;
  },
): boolean {
  const {
    urlOrCastId,
    x = 0,
    y = 0,
    size = 128,
    width = size,
    height = size,
    timeSec = 0,
    filter,
    cover = false,
    assets,
  } = opts;

  const entry =
    urlOrCastId in MISSING_CAST_ASSETS
      ? MISSING_CAST_ASSETS[urlOrCastId as CharacterCastId]
      : null;
  const url = entry ? entry.portraitUrl : urlOrCastId;
  const accentColor = opts.accentColor ?? entry?.accentColor ?? '#22D3EE';

  const img = getCachedCharacterAsset(url, assets);
  if (!img) {
    drawCharacterLoadingRing(
      ctx,
      x + width * 0.5,
      y + height * 0.5,
      Math.min(width, height) * 0.22,
      timeSec,
      accentColor,
    );
    return false;
  }

  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  let drawW = width;
  let drawH = drawW / aspect;
  if (cover ? drawH < height : drawH > height) {
    drawH = height;
    drawW = drawH * aspect;
  }
  const dx = Math.round(x + (width - drawW) * 0.5);
  const dy = Math.round(
    cover ? y + Math.min(0, (height - drawH) * 0.2) : y + (height - drawH) * 0.5,
  );

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const rw = Math.round(drawW);
  const rh = Math.round(drawH);
  if (filter && filter !== 'none' && filter.includes('brightness(0.')) {
    ctx.globalAlpha = 0.72;
  }
  ctx.drawImage(img, dx, dy, rw, rh);
  if (filter && filter !== 'none' && filter.includes('hue-rotate(168deg)')) {
    ctx.fillStyle = 'rgba(103, 232, 249, 0.16)';
    ctx.fillRect(dx, dy, rw, rh);
  }
  ctx.restore();
  return true;
}

/**
 * Draws a crisp in-world pixel-art character sprite (`imageSmoothingEnabled = false`)
 * anchored at bottom-center `(x, y)` while strictly respecting natural aspect ratio.
 */
export function drawPixelCharacterWorldSprite(
  ctx: CanvasRenderingContext2D,
  opts: {
    urlOrCastId: CharacterCastId | string;
    x: number;
    y: number;
    targetHeight: number;
    footAnchorRatio?: number;
    facingRight?: boolean;
    alpha?: number;
    filter?: string;
    shadowColor?: string;
    shadowBlur?: number;
    shadowOffsetX?: number;
    shadowOffsetY?: number;
    frameIndex?: number;
    timeSec?: number;
    accentColor?: string;
    assets?: Record<string, HTMLImageElement | null>;
  },
): boolean {
  const {
    urlOrCastId,
    x,
    y,
    targetHeight,
    footAnchorRatio = 0.94,
    facingRight = true,
    alpha = 1,
    filter,
    shadowColor,
    shadowBlur = 0,
    shadowOffsetX = 0,
    shadowOffsetY = 0,
    frameIndex = 10,
    timeSec = 0,
    assets,
  } = opts;

  const entry =
    urlOrCastId in MISSING_CAST_ASSETS
      ? MISSING_CAST_ASSETS[urlOrCastId as CharacterCastId]
      : null;
  const url = entry ? entry.worldSpriteUrl : urlOrCastId;
  const accentColor = opts.accentColor ?? entry?.accentColor ?? '#22D3EE';

  // Support Marcus Vance's pre-baked pistol/traversal sheets cleanly (used in DEV-00 Bay 4 cast pedestal!)
  const isMarcusPrebakedRequest =
    urlOrCastId === 'marcus_vance' ||
    urlOrCastId === 'vance_pistol_sheet' ||
    urlOrCastId === 'vance_traversal_sheet' ||
    urlOrCastId === ASSET_URLS.vance_pistol_sheet ||
    urlOrCastId === ASSET_URLS.vance_traversal_sheet;
  if (isMarcusPrebakedRequest && assets) {
    const prebakedKey: VancePrebakedSheetKey =
      urlOrCastId === 'vance_traversal_sheet' ||
      urlOrCastId === ASSET_URLS.vance_traversal_sheet
        ? 'vance_traversal_sheet'
        : isVancePrebakedSheetReady('vance_pistol_sheet', assets)
          ? 'vance_pistol_sheet'
          : 'vance_traversal_sheet';
    if (isVancePrebakedSheetReady(prebakedKey, assets)) {
      const res = drawVancePrebakedFrame(ctx, {
        x,
        y,
        drawSize: targetHeight,
        facingRight,
        outfitId: 'standard_issue',
        alpha,
        timeSec,
        stance: {
          hp: 100,
          equippedWeapon:
            prebakedKey === 'vance_traversal_sheet' ? 'unarmed' : 'pistol_9mm',
          animTime: timeSec,
        },
        assets,
      });
      if (res.drew) return true;
    }
  }

  // Support Dr. Elena Rostova's pre-baked baton/pistol/traversal sheets cleanly (used in DEV-00 Bay 4 cast pedestal!)
  const isElenaPrebakedRequest =
    urlOrCastId === 'elena_rostova' ||
    urlOrCastId === 'elena_baton_sheet' ||
    urlOrCastId === 'elena_pistol_sheet' ||
    urlOrCastId === 'elena_traversal_sheet' ||
    urlOrCastId === ASSET_URLS.elena_baton_sheet ||
    urlOrCastId === ASSET_URLS.elena_pistol_sheet ||
    urlOrCastId === ASSET_URLS.elena_traversal_sheet;
  if (isElenaPrebakedRequest && assets) {
    const prebakedKey: ElenaPrebakedSheetKey =
      urlOrCastId === 'elena_traversal_sheet' ||
      urlOrCastId === ASSET_URLS.elena_traversal_sheet
        ? 'elena_traversal_sheet'
        : urlOrCastId === 'elena_baton_sheet' ||
            urlOrCastId === ASSET_URLS.elena_baton_sheet
          ? 'elena_baton_sheet'
          : isElenaPrebakedSheetReady('elena_pistol_sheet', assets)
            ? 'elena_pistol_sheet'
            : isElenaPrebakedSheetReady('elena_baton_sheet', assets)
              ? 'elena_baton_sheet'
              : 'elena_traversal_sheet';
    if (isElenaPrebakedSheetReady(prebakedKey, assets)) {
      const res = drawElenaPrebakedFrame(ctx, {
        x,
        y,
        drawSize: targetHeight,
        facingRight,
        outfitId: 'standard_issue',
        alpha,
        timeSec,
        stance: {
          hp: 100,
          equippedWeapon:
            prebakedKey === 'elena_traversal_sheet'
              ? 'unarmed'
              : prebakedKey === 'elena_baton_sheet'
                ? 'stun_baton'
                : 'revolver_38',
          animTime: timeSec,
        },
        assets,
      });
      if (res.drew) return true;
    }
  }

  const img = getCachedCharacterAsset(url, assets);
  if (!img) {
    drawCharacterLoadingRing(
      ctx,
      x,
      y - targetHeight * 0.46,
      Math.max(10, targetHeight * 0.2),
      timeSec,
      accentColor,
    );
    return false;
  }

  const isStrip =
    Boolean(entry?.isWorldStrip) ||
    (img.naturalHeight > 0 && img.naturalWidth >= img.naturalHeight * 4);

  void shadowOffsetX;
  void shadowOffsetY;
  const isFrostedFilter = Boolean(filter && filter !== 'none' && filter.includes('hue-rotate(168deg)'));

  if (shadowColor && shadowBlur > 0) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha * 0.24, 0, 1);
    ctx.fillStyle = shadowColor;
    ctx.beginPath();
    ctx.ellipse(
      x,
      y - targetHeight * 0.45,
      Math.max(8, targetHeight * 0.28),
      Math.max(12, targetHeight * 0.46),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(x, y);
  ctx.scale(facingRight ? 1 : -1, 1);

  if (isStrip) {
    const frameH = img.naturalHeight;
    const frameW = frameH;
    const totalFrames = Math.max(1, Math.floor(img.naturalWidth / frameW));
    const safeIdx = ((Math.floor(frameIndex) % totalFrames) + totalFrames) % totalFrames;
    const drawH = targetHeight;
    const drawW = drawH;
    ctx.drawImage(
      img,
      safeIdx * frameW,
      0,
      frameW,
      frameH,
      -drawW * 0.5,
      -drawH * footAnchorRatio,
      drawW,
      drawH,
    );
  } else {
    const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    const drawH = targetHeight;
    const drawW = drawH * aspect;
    ctx.drawImage(
      img,
      -drawW * 0.5,
      -drawH * footAnchorRatio,
      drawW,
      drawH,
    );
  }

  if (isFrostedFilter) {
    ctx.globalAlpha = clamp(alpha * 0.22, 0, 1);
    ctx.fillStyle = '#67E8F9';
    ctx.beginPath();
    ctx.ellipse(
      0,
      -targetHeight * 0.45,
      Math.max(6, targetHeight * 0.22),
      Math.max(10, targetHeight * 0.42),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  ctx.restore();
  return true;
}
