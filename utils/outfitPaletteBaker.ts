import {OperativeId, OutfitId} from '../game/types';

export type OutfitBakeImageSource = HTMLImageElement | HTMLCanvasElement;

/**
 * Returns the 100% original, unmodified canonical image directly with zero
 * runtime sprite recoloring or pixel-remapping.
 */
export function getBakedOutfitImage(
  assetKey: string,
  loadedImages: Record<string, HTMLImageElement | null> | HTMLImageElement,
  _outfitId?: OutfitId,
  _operativeOverride?: OperativeId,
): OutfitBakeImageSource | null {
  const raw =
    typeof HTMLImageElement !== 'undefined' &&
    loadedImages instanceof HTMLImageElement
      ? loadedImages
      : (loadedImages as Record<string, HTMLImageElement | null>)[assetKey];
  return raw ?? null;
}

/**
 * Bypassed: returns `null` so callers draw directly from the original `raw` image.
 */
export function getBakedOutfitFrame(
  _assetKey: string,
  _rawOrLoaded:
    | HTMLImageElement
    | Record<string, HTMLImageElement | null>
    | null
    | undefined,
  _operativeOverride: OperativeId | undefined,
  _outfitId: OutfitId | undefined,
  _sx: number,
  _sy: number,
  _sw: number,
  _sh: number,
): {
  image: OutfitBakeImageSource;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
} | null {
  return null;
}

/**
 * No-op: runtime sprite recoloring is bypassed.
 */
export function bakeAllOutfitsOnce(
  _loadedImages: Record<string, HTMLImageElement | null>,
): void {
  // No-op
}

export function clearBakedOutfitCache(): void {
  // No-op
}

/**
 * Bypassed: returns `null` so `vancePrebakedSheets.ts` draws the 100% original
 * pre-baked cells untouched with zero `ImageData` recoloring or fedora pasting.
 */
export function bakeVancePrebakedCellCanvas(
  _baseCell: HTMLCanvasElement,
  _outfitId: OutfitId,
  _isDeathPose = false,
): HTMLCanvasElement | null {
  return null;
}

/**
 * Bypassed: returns `null` so `elenaPrebakedSheets.ts` draws the 100% original
 * pre-baked cells untouched with zero `ImageData` recoloring or fedora pasting.
 */
export function bakeElenaPrebakedCellCanvas(
  _baseCell: HTMLCanvasElement,
  _outfitId: OutfitId,
  _isDeathPose = false,
): HTMLCanvasElement | null {
  return null;
}
