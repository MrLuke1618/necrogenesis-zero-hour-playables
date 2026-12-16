import {getActiveGraphicsProfile} from './game/graphicsSettings';
import {OutfitId} from './game/types';
import {
  getBakedOutfitFrame,
  getBakedOutfitImage,
} from './utils/outfitPaletteBaker';

export type ActionState = string;
export type AssetsMap = Record<string, HTMLImageElement | null>;

export interface SpriteActionConfig {
  imageUrl: string;
  totalFrames: number;
  frameWidth: number;
  frameHeight: number;
  fps: number;
  loop?: boolean;
  /**
   * Optional explicit frame sequence subset (e.g. steady forward-facing idle breathing frames
   * `[5, 6, 6, 5]`) to prevent baked look-around / 360-turntable frames on generated strips.
   */
  frameSequence?: readonly number[];
}

export interface SpriteAnimationState {
  currentAction: string;
  currentFrame: number;
  timer: number;
}

const MAX_PRESLICED_CACHE_ENTRIES = 1024;
const preSlicedCellCache = new Map<string, HTMLCanvasElement[]>();

function resolveAdaptiveCellDim(cellDim?: number): number {
  if (typeof cellDim === 'number' && cellDim > 0) {
    return Math.floor(cellDim);
  }
  return getActiveGraphicsProfile().shadowQuality === 'simple' ? 128 : 256;
}

export class SpriteRenderer {
  private configs: Record<string, SpriteActionConfig>;

  constructor(configs: Record<string, SpriteActionConfig>) {
    this.configs = configs;
  }

  /**
   * Checks whether the current action's spritesheet image is loaded and ready
   * without triggering eager palette baking.
   */
  isActionReady(
    action: string,
    loadedImages: AssetsMap,
    _outfitId?: OutfitId,
  ): boolean {
    const config = this.configs[action];
    if (!config) return false;
    const img = loadedImages[config.imageUrl];
    return Boolean(img && img.complete && img.naturalWidth > 0);
  }

  isActionPreSliced(
    action: ActionState,
    outfitId?: string,
    cellDim?: number,
  ): boolean {
    const config = this.configs[action];
    if (!config) return false;
    const resolvedDim = resolveAdaptiveCellDim(cellDim);
    const cacheKey = `${config.imageUrl}|${action}|${outfitId || 'standard_issue'}|sz:${resolvedDim}`;
    return preSlicedCellCache.has(cacheKey);
  }

  private getOrCreatePreSlicedCells(
    action: ActionState,
    config: SpriteActionConfig,
    rawImg: HTMLImageElement,
    loadedImages: AssetsMap,
    outfitId: string | undefined,
    cellDim: number,
  ): HTMLCanvasElement[] | null {
    if (typeof document === 'undefined') return null;

    const cacheKey = `${config.imageUrl}|${action}|${outfitId || 'standard_issue'}|sz:${cellDim}`;
    let cells = preSlicedCellCache.get(cacheKey);
    if (cells) {
      // Lightweight LRU touch so hot enemy animations stay pinned
      preSlicedCellCache.delete(cacheKey);
      preSlicedCellCache.set(cacheKey, cells);
      return cells;
    }

    const framesPerRow = Math.max(
      1,
      Math.floor(rawImg.naturalWidth / config.frameWidth),
    );
    const srcImg =
      outfitId && outfitId !== 'standard_issue'
        ? (getBakedOutfitImage(
            config.imageUrl,
            loadedImages,
            outfitId as OutfitId,
          ) ?? rawImg)
        : rawImg;

    cells = new Array<HTMLCanvasElement>(config.totalFrames);
    for (let f = 0; f < config.totalFrames; f++) {
      const sx = (f % framesPerRow) * config.frameWidth;
      const sy = Math.floor(f / framesPerRow) * config.frameHeight;
      const cell = document.createElement('canvas');
      cell.width = cellDim;
      cell.height = cellDim;
      const cellCtx = cell.getContext('2d');
      if (cellCtx) {
        cellCtx.imageSmoothingEnabled = false;
        cellCtx.drawImage(
          srcImg,
          sx,
          sy,
          config.frameWidth,
          config.frameHeight,
          0,
          0,
          cellDim,
          cellDim,
        );
      }
      cells[f] = cell;
    }

    if (preSlicedCellCache.size >= MAX_PRESLICED_CACHE_ENTRIES) {
      const oldestKey = preSlicedCellCache.keys().next().value;
      if (oldestKey !== undefined) {
        preSlicedCellCache.delete(oldestKey);
      }
    }
    preSlicedCellCache.set(cacheKey, cells);
    return cells;
  }

  /**
   * Pre-slices and caches all frames for `(config.imageUrl, action, outfitId)` upfront
   * when the raw image is loaded (`rawImg.complete && rawImg.naturalWidth > 0`).
   * Returns `true` if cached or already cached.
   */
  preSliceAction(
    action: ActionState,
    assets: AssetsMap,
    outfitId?: string,
    cellDim?: number,
  ): boolean {
    const config = this.configs[action];
    if (!config) return false;
    const rawImg = assets[config.imageUrl];
    if (!rawImg || !rawImg.complete || rawImg.naturalWidth <= 0) return false;

    const resolvedDim = resolveAdaptiveCellDim(cellDim);
    const cells = this.getOrCreatePreSlicedCells(
      action,
      config,
      rawImg,
      assets,
      outfitId,
      resolvedDim,
    );
    return Boolean(cells && cells.length > 0);
  }

  /**
   * Mutates `state.timer` and `state.currentFrame` directly in-place with zero allocations.
   */
  advanceStateInPlace(
    state: SpriteAnimationState,
    deltaTime: number,
  ): void {
    const config = this.configs[state.currentAction];
    if (!config) return;

    const seqLen =
      config.frameSequence && config.frameSequence.length > 0
        ? config.frameSequence.length
        : Math.max(1, config.totalFrames);

    state.timer += deltaTime;
    const frameDuration = 1 / Math.max(0.25, config.fps);

    if (state.timer >= frameDuration) {
      const framesToAdvance = Math.floor(state.timer / frameDuration);
      state.timer %= frameDuration;
      const rawNext = state.currentFrame + framesToAdvance;
      if (config.loop === false && rawNext >= seqLen) {
        state.currentFrame = seqLen - 1;
      } else {
        state.currentFrame = rawNext % seqLen;
      }
    }
  }

  /**
   * Advances the animation state based on delta time.
   */
  getNextState(
    currentState: SpriteAnimationState,
    deltaTime: number,
  ): SpriteAnimationState {
    const config = this.configs[currentState.currentAction];
    if (!config) return currentState;

    const nextState = {...currentState};
    this.advanceStateInPlace(nextState, deltaTime);
    return nextState;
  }

  /**
   * Draws the sprite to the canvas using preloaded (or pre-sliced adaptive 128x128 / 256x256) images.
   */
  draw(
    ctx: CanvasRenderingContext2D,
    state: SpriteAnimationState,
    x: number,
    y: number,
    width: number,
    height: number,
    loadedImages: AssetsMap,
    outfitId?: OutfitId,
  ) {
    const config = this.configs[state.currentAction];
    if (!config) return;

    const rawImg = loadedImages[config.imageUrl];
    if (!rawImg || !rawImg.complete || rawImg.naturalWidth === 0) return;

    const srcWidth = rawImg.naturalWidth;
    const framesPerRow = Math.max(
      1,
      Math.floor(srcWidth / config.frameWidth),
    );
    const resolvedRawFrame =
      config.frameSequence && config.frameSequence.length > 0
        ? config.frameSequence[
            Math.max(0, state.currentFrame) % config.frameSequence.length
          ]
        : state.currentFrame;
    const clampedFrame = Math.max(
      0,
      Math.min(config.totalFrames - 1, resolvedRawFrame),
    );

    // Pre-slice multi-frame large strips (e.g. 8192x512 16-frame enemy action strips) into adaptive 128x128 (LOW) or 256x256 (MEDIUM/HIGH) cells once
    if (
      typeof document !== 'undefined' &&
      config.totalFrames > 1 &&
      (rawImg.naturalWidth > 512 || rawImg.naturalHeight > 512)
    ) {
      const cellDim = resolveAdaptiveCellDim();
      const cells = this.getOrCreatePreSlicedCells(
        state.currentAction,
        config,
        rawImg,
        loadedImages,
        outfitId,
        cellDim,
      );
      const cachedCell = cells?.[clampedFrame];
      if (cachedCell) {
        ctx.drawImage(cachedCell, x, y, width, height);
        return;
      }
    }

    const sourceX = (clampedFrame % framesPerRow) * config.frameWidth;
    const sourceY =
      Math.floor(clampedFrame / framesPerRow) * config.frameHeight;

    if (outfitId && outfitId !== 'standard_issue') {
      if (config.frameWidth <= 1024 && config.frameHeight <= 1024) {
        const bakedSlice = getBakedOutfitFrame(
          config.imageUrl,
          rawImg,
          undefined,
          outfitId,
          sourceX,
          sourceY,
          config.frameWidth,
          config.frameHeight,
        );
        if (bakedSlice) {
          ctx.drawImage(
            bakedSlice.image,
            bakedSlice.sx,
            bakedSlice.sy,
            bakedSlice.sw,
            bakedSlice.sh,
            x,
            y,
            width,
            height,
          );
          return;
        }
      }
      const fallbackFull = getBakedOutfitImage(
        config.imageUrl,
        loadedImages,
        outfitId,
      );
      if (fallbackFull) {
        ctx.drawImage(
          fallbackFull,
          sourceX,
          sourceY,
          config.frameWidth,
          config.frameHeight,
          x,
          y,
          width,
          height,
        );
        return;
      }
    }

    ctx.drawImage(
      rawImg,
      sourceX,
      sourceY,
      config.frameWidth,
      config.frameHeight,
      x,
      y,
      width,
      height,
    );
  }
}
