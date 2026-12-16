import {ELENA_PREBAKED_DIMENSIONS} from '../constants';
import {bakeElenaPrebakedCellCanvas} from '../utils/outfitPaletteBaker';
import {clamp} from '../utils/helper';
import {
  ELENA_RUN_ATOMIC_DESCRIPTOR,
  getNormalizedOperativeRunCell,
  warmOperativeRunSheet,
} from './spriteCache';
import {EquippedWeapon, OperativeAnimationState, OutfitId} from './types';
import {type AtomicSheetFrameDescriptor} from './vancePrebakedSheets';

export type {AtomicSheetFrameDescriptor};
export type ElenaPrebakedActionState = OperativeAnimationState;

export type ElenaPrebakedSheetKey =
  | 'elena_traversal_sheet'
  | 'elena_baton_sheet'
  | 'elena_pistol_sheet'
  | 'elena_heavy_sheet';

export type ElenaStanceSheetKey = ElenaPrebakedSheetKey | 'elena_run';

export interface ElenaPrebakedSpec {
  cols: number;
  rows: number;
}

export const ELENA_PREBAKED_SPECS: Record<
  ElenaPrebakedSheetKey,
  ElenaPrebakedSpec
> = {
  elena_traversal_sheet: {cols: 4, rows: 4},
  elena_baton_sheet: {cols: 4, rows: 2},
  elena_pistol_sheet: {cols: 4, rows: 3},
  elena_heavy_sheet: {cols: 4, rows: 3},
};

export const ELENA_PREBAKED_CELL_SIZE = 256;
export const ELENA_FOOT_PIVOT_X = 128;
export const ELENA_FOOT_PIVOT_Y = 234;
const NORM_STAND_HEIGHT = 204;
const CROUCH_HEIGHT_MULT = 0.78;
const DEATH_HEIGHT_MULT = 0.62;
const MIN_CELL_OCCUPANCY = 0.015;

export const elenaPrebakedCellCache = new Map<string, HTMLCanvasElement>();
export const elenaMuzzleAnchorCache = new Map<
  string,
  {normX: number; normY: number}
>();
const transientElenaLegacyCellCache = new Map<string, HTMLCanvasElement>();
const warmedElenaSheetSources = new Map<ElenaPrebakedSheetKey, HTMLImageElement>();
const fallbackElenaLegacySources = new Map<string, HTMLImageElement>();

function makeElenaCellCacheKey(
  sheetKey: ElenaPrebakedSheetKey,
  row: number,
  col: number,
  outfitId: OutfitId,
): string {
  return `${sheetKey}__${row}_${col}__${outfitId}`;
}

function makeTransientElenaLegacyKey(
  sheetKey: ElenaPrebakedSheetKey,
  row: number,
  col: number,
  outfitId: OutfitId,
): string {
  return `legacy__${sheetKey}__${row}_${col}__${outfitId}`;
}

function rgbToHsv(
  r: number,
  g: number,
  b: number,
): {h: number; s: number; v: number} {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const v = max;
  const s = max === 0 ? 0 : d / max;
  let h = 0;
  if (d !== 0) {
    if (max === rn) {
      h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
    } else if (max === gn) {
      h = ((bn - rn) / d + 2) * 60;
    } else {
      h = ((rn - gn) / d + 4) * 60;
    }
  }
  return {h, s, v};
}

/**
 * Green-screen HSV check calibrated to protect Elena's cyan-rimmed glasses,
 * teal harness straps, and frost-cyan muzzle plumes (`b` near or above `g`).
 */
function isElenaGreenScreenHsv(r: number, g: number, b: number): boolean {
  if (b >= g * 0.85) return false;
  const {h, s, v} = rgbToHsv(r, g, b);
  return h >= 62 && h <= 160 && s >= 0.26 && v >= 0.18;
}

interface GridRowBounds {
  y0: number;
  y1: number;
}

interface CellBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

interface SpriteIsland {
  id: number;
  pixelCount: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  centerX: number;
}

function findValleyCut(
  counts: Uint16Array,
  minSearch: number,
  maxSearch: number,
  expectedPos: number,
  nearZeroMax: number,
): number {
  if (minSearch >= maxSearch) {
    return clamp(Math.round(expectedPos), 0, Math.max(0, counts.length - 1));
  }

  let bestZeroLen = 0;
  let bestZeroMid = -1;
  let bestZeroDist = Number.POSITIVE_INFINITY;
  let curStart = -1;

  for (let i = minSearch; i <= maxSearch + 1; i++) {
    const isZero = i <= maxSearch && counts[i] === 0;
    if (isZero) {
      if (curStart === -1) curStart = i;
    } else if (curStart !== -1) {
      const runLen = i - curStart;
      const runMid = (curStart + (i - 1)) * 0.5;
      const dist = Math.abs(runMid - expectedPos);
      if (
        runLen > bestZeroLen ||
        (runLen === bestZeroLen && dist < bestZeroDist)
      ) {
        bestZeroLen = runLen;
        bestZeroMid = runMid;
        bestZeroDist = dist;
      }
      curStart = -1;
    }
  }
  if (bestZeroLen > 0) {
    return clamp(Math.round(bestZeroMid), minSearch, maxSearch);
  }

  let minOpacity = Number.POSITIVE_INFINITY;
  for (let i = minSearch; i <= maxSearch; i++) {
    if (counts[i] < minOpacity) {
      minOpacity = counts[i];
    }
  }

  if (minOpacity <= nearZeroMax) {
    const threshold = Math.min(nearZeroMax, minOpacity + 1);
    let bestNearLen = 0;
    let bestNearMid = -1;
    let bestNearDist = Number.POSITIVE_INFINITY;
    curStart = -1;

    for (let i = minSearch; i <= maxSearch + 1; i++) {
      const isNear = i <= maxSearch && counts[i] <= threshold;
      if (isNear) {
        if (curStart === -1) curStart = i;
      } else if (curStart !== -1) {
        const runLen = i - curStart;
        const runMid = (curStart + (i - 1)) * 0.5;
        const dist = Math.abs(runMid - expectedPos);
        if (
          runLen > bestNearLen ||
          (runLen === bestNearLen && dist < bestNearDist)
        ) {
          bestNearLen = runLen;
          bestNearMid = runMid;
          bestNearDist = dist;
        }
        curStart = -1;
      }
    }
    if (bestNearLen > 0) {
      return clamp(Math.round(bestNearMid), minSearch, maxSearch);
    }
  }

  let bestCoord = clamp(Math.round(expectedPos), minSearch, maxSearch);
  let bestScore = Number.POSITIVE_INFINITY;
  for (let i = minSearch; i <= maxSearch; i++) {
    const score = counts[i] * 10000 + Math.abs(i - expectedPos);
    if (score < bestScore) {
      bestScore = score;
      bestCoord = i;
    }
  }
  return bestCoord;
}

function extractGridRowBounds(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  rows: number,
): GridRowBounds[] {
  const rowOpaqueCounts = new Uint16Array(h);
  for (let y = 0; y < h; y++) {
    let cnt = 0;
    const rowOff = y * w;
    for (let x = 0; x < w; x++) {
      if (data[(rowOff + x) * 4 + 3] >= 24) {
        cnt++;
      }
    }
    rowOpaqueCounts[y] = cnt;
  }

  const rowHAvg = h / Math.max(1, rows);
  const rowCuts: number[] = new Array(rows + 1);
  rowCuts[0] = 0;
  rowCuts[rows] = h;

  const searchRadius = Math.max(8, Math.round(rowHAvg * 0.22));
  const nearZeroMax = Math.max(2, Math.round(w * 0.005));

  for (let r = 1; r < rows; r++) {
    const expectedY = (r * h) / rows;
    const minSearch = Math.max(
      rowCuts[r - 1] + 16,
      Math.round(expectedY - searchRadius),
    );
    const maxSearch = Math.min(
      h - (rows - r) * 16,
      Math.round(expectedY + searchRadius),
    );
    rowCuts[r] = findValleyCut(
      rowOpaqueCounts,
      minSearch,
      maxSearch,
      expectedY,
      nearZeroMax,
    );
  }

  const out: GridRowBounds[] = [];
  for (let r = 0; r < rows; r++) {
    out.push({
      y0: rowCuts[r],
      y1: Math.max(rowCuts[r] + 1, rowCuts[r + 1]),
    });
  }
  return out;
}

function extractRowCellBoxes(
  data: Uint8ClampedArray,
  w: number,
  y0: number,
  y1: number,
  cols: number,
): CellBox[] {
  const rowH = Math.max(1, y1 - y0);
  const colOpaqueCounts = new Uint16Array(w);
  for (let x = 0; x < w; x++) {
    let cnt = 0;
    for (let y = y0; y < y1; y++) {
      if (data[(y * w + x) * 4 + 3] >= 24) {
        cnt++;
      }
    }
    colOpaqueCounts[x] = cnt;
  }

  const cellWAvg = w / Math.max(1, cols);
  const cuts: number[] = new Array(cols + 1);
  cuts[0] = 0;
  cuts[cols] = w;

  const searchRadius = Math.max(12, Math.round(cellWAvg * 0.28));
  const nearZeroMax = Math.max(2, Math.round(rowH * 0.015));

  for (let c = 1; c < cols; c++) {
    const expectedX = c * cellWAvg;
    const minSearch = Math.max(
      cuts[c - 1] + 16,
      Math.round(expectedX - searchRadius),
    );
    const maxSearch = Math.min(
      w - (cols - c) * 16,
      Math.round(expectedX + searchRadius),
    );
    cuts[c] = findValleyCut(
      colOpaqueCounts,
      minSearch,
      maxSearch,
      expectedX,
      nearZeroMax,
    );
  }

  const out: CellBox[] = [];
  for (let c = 0; c < cols; c++) {
    out.push({
      x0: cuts[c],
      y0,
      x1: Math.max(cuts[c] + 1, cuts[c + 1]),
      y1,
    });
  }
  return out;
}

function buildNormalizedElenaCellCanvas(
  data: Uint8ClampedArray,
  imgW: number,
  box: CellBox,
  targetCharHeight: number,
  sheetKey?: ElenaPrebakedSheetKey,
  row?: number,
  col?: number,
): HTMLCanvasElement | null {
  const bw = Math.max(1, box.x1 - box.x0);
  const bh = Math.max(1, box.y1 - box.y0);
  const totalPixels = bw * bh;

  const compMap = new Int32Array(totalPixels);
  const bfsQueue = new Int32Array(totalPixels);
  const islands: SpriteIsland[] = [];
  let nextCompId = 1;

  for (let ly = 0; ly < bh; ly++) {
    const gy = box.y0 + ly;
    const rowOff = gy * imgW;
    const localRowOff = ly * bw;
    for (let lx = 0; lx < bw; lx++) {
      const localIdx = localRowOff + lx;
      if (compMap[localIdx] !== 0) continue;
      const gx = box.x0 + lx;
      if (data[(rowOff + gx) * 4 + 3] < 24) continue;

      const cid = nextCompId++;
      let qHead = 0;
      let qTail = 0;
      compMap[localIdx] = cid;
      bfsQueue[qTail++] = localIdx;

      let pixelCount = 0;
      let iMinX = gx;
      let iMaxX = gx;
      let iMinY = gy;
      let iMaxY = gy;
      let sumX = 0;

      while (qHead < qTail) {
        const cur = bfsQueue[qHead++];
        const clx = cur % bw;
        const cly = (cur - clx) / bw;
        const cgx = box.x0 + clx;
        const cgy = box.y0 + cly;

        pixelCount++;
        sumX += cgx;
        if (cgx < iMinX) iMinX = cgx;
        if (cgx > iMaxX) iMaxX = cgx;
        if (cgy < iMinY) iMinY = cgy;
        if (cgy > iMaxY) iMaxY = cgy;

        if (clx > 0) {
          const n = cur - 1;
          if (
            compMap[n] === 0 &&
            data[(cgy * imgW + (cgx - 1)) * 4 + 3] >= 24
          ) {
            compMap[n] = cid;
            bfsQueue[qTail++] = n;
          }
        }
        if (clx + 1 < bw) {
          const n = cur + 1;
          if (
            compMap[n] === 0 &&
            data[(cgy * imgW + (cgx + 1)) * 4 + 3] >= 24
          ) {
            compMap[n] = cid;
            bfsQueue[qTail++] = n;
          }
        }
        if (cly > 0) {
          const n = cur - bw;
          if (
            compMap[n] === 0 &&
            data[((cgy - 1) * imgW + cgx) * 4 + 3] >= 24
          ) {
            compMap[n] = cid;
            bfsQueue[qTail++] = n;
          }
        }
        if (cly + 1 < bh) {
          const n = cur + bw;
          if (
            compMap[n] === 0 &&
            data[((cgy + 1) * imgW + cgx) * 4 + 3] >= 24
          ) {
            compMap[n] = cid;
            bfsQueue[qTail++] = n;
          }
        }
      }

      if (pixelCount >= 20) {
        islands.push({
          id: cid,
          pixelCount,
          minX: iMinX,
          maxX: iMaxX,
          minY: iMinY,
          maxY: iMaxY,
          centerX: sumX / pixelCount,
        });
      }
    }
  }

  if (islands.length === 0) {
    return null;
  }

  let maxPixelCount = 0;
  for (let i = 0; i < islands.length; i++) {
    if (islands[i].pixelCount > maxPixelCount) {
      maxPixelCount = islands[i].pixelCount;
    }
  }

  const boxCenterX = (box.x0 + box.x1) * 0.5;
  let primary = islands[0];
  let bestScore = Number.NEGATIVE_INFINITY;
  for (let i = 0; i < islands.length; i++) {
    const isl = islands[i];
    const score =
      isl.pixelCount -
      Math.abs(isl.centerX - boxCenterX) * (maxPixelCount * 0.004);
    if (score > bestScore) {
      bestScore = score;
      primary = isl;
    }
  }

  const acceptedIds = new Set<number>([primary.id]);
  let minX = primary.minX;
  let maxX = primary.maxX;
  let minY = primary.minY;
  let maxY = primary.maxY;
  let opaqueCount = primary.pixelCount;

  for (let i = 0; i < islands.length; i++) {
    const isl = islands[i];
    if (isl.id === primary.id) continue;
    const gapX = Math.max(
      0,
      isl.minX - primary.maxX - 1,
      primary.minX - isl.maxX - 1,
    );
    const gapY = Math.max(
      0,
      isl.minY - primary.maxY - 1,
      primary.minY - isl.maxY - 1,
    );
    if (
      gapX <= 14 &&
      gapY <= 14 &&
      isl.pixelCount <= primary.pixelCount * 0.28
    ) {
      acceptedIds.add(isl.id);
      if (isl.minX < minX) minX = isl.minX;
      if (isl.maxX > maxX) maxX = isl.maxX;
      if (isl.minY < minY) minY = isl.minY;
      if (isl.maxY > maxY) maxY = isl.maxY;
      opaqueCount += isl.pixelCount;
    }
  }

  const occupancy = opaqueCount / totalPixels;
  if (
    opaqueCount === 0 ||
    occupancy < MIN_CELL_OCCUPANCY ||
    maxX <= minX ||
    maxY <= minY
  ) {
    return null;
  }

  const srcW = maxX - minX + 1;
  const srcH = maxY - minY + 1;

  // Anchor to bottom-18% foot-band horizontal center strictly over the isolated Elena silhouette
  const footBandStartY = Math.max(
    minY,
    maxY - Math.max(4, Math.round(srcH * 0.18)),
  );
  let footMinX = maxX;
  let footMaxX = minX;
  let footCnt = 0;
  for (let y = footBandStartY; y <= maxY; y++) {
    const localRowOff = (y - box.y0) * bw;
    for (let x = minX; x <= maxX; x++) {
      const cid = compMap[localRowOff + (x - box.x0)];
      if (cid !== 0 && acceptedIds.has(cid)) {
        if (x < footMinX) footMinX = x;
        if (x > footMaxX) footMaxX = x;
        footCnt++;
      }
    }
  }
  const footCenterX =
    footCnt > 0 ? (footMinX + footMaxX) * 0.5 : (minX + maxX) * 0.5;

  const isoCanvas = document.createElement('canvas');
  isoCanvas.width = srcW;
  isoCanvas.height = srcH;
  const isoCtx = isoCanvas.getContext('2d');
  if (!isoCtx) return null;

  const isoImageData = isoCtx.createImageData(srcW, srcH);
  const isoData = isoImageData.data;
  for (let sy = 0; sy < srcH; sy++) {
    const gy = minY + sy;
    const srcRowOff = gy * imgW;
    const localRowOff = (gy - box.y0) * bw;
    const dstRowOff = sy * srcW;
    for (let sx = 0; sx < srcW; sx++) {
      const gx = minX + sx;
      const cid = compMap[localRowOff + (gx - box.x0)];
      if (cid !== 0 && !acceptedIds.has(cid)) {
        continue;
      }
      const sIdx = (srcRowOff + gx) * 4;
      if (data[sIdx + 3] === 0) continue;
      const dIdx = (dstRowOff + sx) * 4;
      isoData[dIdx] = data[sIdx];
      isoData[dIdx + 1] = data[sIdx + 1];
      isoData[dIdx + 2] = data[sIdx + 2];
      isoData[dIdx + 3] = data[sIdx + 3];
    }
  }
  isoCtx.putImageData(isoImageData, 0, 0);

  const scale = Math.min(targetCharHeight / srcH, 236 / srcW);
  const destW = Math.max(1, Math.round(srcW * scale));
  const destH = Math.max(1, Math.round(srcH * scale));
  const footOffsetX = (footCenterX - minX) * scale;
  let destX = Math.round(ELENA_FOOT_PIVOT_X - footOffsetX);
  if (destW <= ELENA_PREBAKED_CELL_SIZE - 8) {
    destX = clamp(destX, 4, ELENA_PREBAKED_CELL_SIZE - 4 - destW);
  }
  const destY = Math.round(ELENA_FOOT_PIVOT_Y - destH);

  const cellCanvas = document.createElement('canvas');
  cellCanvas.width = ELENA_PREBAKED_CELL_SIZE;
  cellCanvas.height = ELENA_PREBAKED_CELL_SIZE;
  const cellCtx = cellCanvas.getContext('2d');
  if (!cellCtx) return null;

  cellCtx.imageSmoothingEnabled = false;
  cellCtx.drawImage(isoCanvas, 0, 0, srcW, srcH, destX, destY, destW, destH);

  if (
    (sheetKey === 'elena_pistol_sheet' || sheetKey === 'elena_heavy_sheet') &&
    row !== undefined &&
    col !== undefined
  ) {
    try {
      const normData = cellCtx.getImageData(
        0,
        0,
        ELENA_PREBAKED_CELL_SIZE,
        ELENA_PREBAKED_CELL_SIZE,
      ).data;
      const bodyH = destH;
      const bandMinY = clamp(
        Math.round(destY + bodyH * 0.16),
        0,
        ELENA_PREBAKED_CELL_SIZE - 1,
      );
      const bandMaxY = clamp(
        Math.round(destY + bodyH * 0.62),
        bandMinY,
        ELENA_PREBAKED_CELL_SIZE - 1,
      );

      let muzzleX = -1;
      for (let x = ELENA_PREBAKED_CELL_SIZE - 1; x >= ELENA_FOOT_PIVOT_X; x--) {
        let found = false;
        for (let y = bandMinY; y <= bandMaxY; y++) {
          if (normData[(y * ELENA_PREBAKED_CELL_SIZE + x) * 4 + 3] >= 64) {
            found = true;
            break;
          }
        }
        if (found) {
          muzzleX = x;
          break;
        }
      }

      if (muzzleX >= 0) {
        let sumX = 0;
        let sumY = 0;
        let count = 0;
        const xStart = Math.max(ELENA_FOOT_PIVOT_X, muzzleX - 2);
        for (let x = xStart; x <= muzzleX; x++) {
          for (let y = bandMinY; y <= bandMaxY; y++) {
            if (normData[(y * ELENA_PREBAKED_CELL_SIZE + x) * 4 + 3] >= 48) {
              sumX += x;
              sumY += y;
              count++;
            }
          }
        }
        if (count > 0) {
          elenaMuzzleAnchorCache.set(`${sheetKey}:${row}:${col}`, {
            normX: sumX / count / ELENA_PREBAKED_CELL_SIZE,
            normY: sumY / count / ELENA_PREBAKED_CELL_SIZE,
          });
        }
      }
    } catch {
      // Ignore canvas readback errors on tainted sources; calibrated fallbacks handle it
    }
  }

  return cellCanvas;
}

/**
 * Runs border-seeded HSV chroma-keying + 1-2px green-spill despill + bottom-center
 * foot-pivot trimming ONCE at load time into the 256x256 `elenaPrebakedCellCache`.
 */
export function warmElenaPrebakedSheet(
  sheetKey: ElenaPrebakedSheetKey,
  rawImage: HTMLImageElement | null | undefined,
): boolean {
  if (
    typeof document === 'undefined' ||
    !rawImage ||
    !rawImage.complete ||
    rawImage.naturalWidth <= 0 ||
    rawImage.naturalHeight <= 0
  ) {
    return false;
  }

  if (warmedElenaSheetSources.get(sheetKey) === rawImage) {
    return true;
  }

  const spec = ELENA_PREBAKED_SPECS[sheetKey];
  const w = rawImage.naturalWidth;
  const h = rawImage.naturalHeight;

  const workCanvas = document.createElement('canvas');
  workCanvas.width = w;
  workCanvas.height = h;
  const workCtx = workCanvas.getContext('2d');
  if (!workCtx) return false;

  workCtx.imageSmoothingEnabled = false;
  workCtx.drawImage(rawImage, 0, 0, w, h);

  let imageData: ImageData;
  try {
    imageData = workCtx.getImageData(0, 0, w, h);
  } catch {
    const rowH = Math.floor(h / spec.rows);
    const colW = Math.floor(w / spec.cols);
    for (let r = 0; r < spec.rows; r++) {
      for (let c = 0; c < spec.cols; c++) {
        const cellCanvas = document.createElement('canvas');
        cellCanvas.width = ELENA_PREBAKED_CELL_SIZE;
        cellCanvas.height = ELENA_PREBAKED_CELL_SIZE;
        const cCtx = cellCanvas.getContext('2d');
        if (cCtx) {
          cCtx.imageSmoothingEnabled = false;
          cCtx.drawImage(
            rawImage,
            c * colW,
            r * rowH,
            colW,
            rowH,
            16,
            24,
            224,
            210,
          );
          elenaPrebakedCellCache.set(
            makeElenaCellCacheKey(sheetKey, r, c, 'standard_issue'),
            cellCanvas,
          );
        }
      }
    }
    warmedElenaSheetSources.set(sheetKey, rawImage);
    return true;
  }

  const data = imageData.data;

  const prefix = `${sheetKey}__`;
  for (const key of Array.from(elenaPrebakedCellCache.keys())) {
    if (key.startsWith(prefix)) {
      elenaPrebakedCellCache.delete(key);
    }
  }
  const muzzlePrefix = `${sheetKey}:`;
  for (const key of Array.from(elenaMuzzleAnchorCache.keys())) {
    if (key.startsWith(muzzlePrefix)) {
      elenaMuzzleAnchorCache.delete(key);
    }
  }

  // Sample corner backdrop if opaque
  let cornerRef: {r: number; g: number; b: number} | null = null;
  const corners = [0, w - 1, (h - 1) * w, (h - 1) * w + (w - 1)];
  for (const cp of corners) {
    const idx = cp * 4;
    if (data[idx + 3] >= 24) {
      cornerRef = {r: data[idx], g: data[idx + 1], b: data[idx + 2]};
      break;
    }
  }

  const isBackdropPixel = (idx: number): boolean => {
    const a = data[idx + 3];
    if (a < 24) return true;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    if (isElenaGreenScreenHsv(r, g, b)) return true;
    if (
      cornerRef &&
      Math.abs(r - cornerRef.r) <= 32 &&
      Math.abs(g - cornerRef.g) <= 32 &&
      Math.abs(b - cornerRef.b) <= 32
    ) {
      return true;
    }
    return false;
  };

  // 1. Whole-Sheet Outer-Border-Only HSV Chroma-Key Flood Fill (seeded strictly from outer perimeter; protects Elena's cyan glasses, teal straps & frost plumes)
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const trySeed = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const p = y * w + x;
    if (visited[p]) return;
    if (isBackdropPixel(p * 4)) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < w; x++) {
    trySeed(x, 0);
    trySeed(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    trySeed(0, y);
    trySeed(w - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    data[p * 4 + 3] = 0;

    const px = p % w;
    const py = (p - px) / w;
    if (px > 0) {
      const n = p - 1;
      if (!visited[n] && isBackdropPixel(n * 4)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (px + 1 < w) {
      const n = p + 1;
      if (!visited[n] && isBackdropPixel(n * 4)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (py > 0) {
      const n = p - w;
      if (!visited[n] && isBackdropPixel(n * 4)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (py + 1 < h) {
      const n = p + w;
      if (!visited[n] && isBackdropPixel(n * 4)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // 2. 1-2px Green-Spill Despill on opaque boundary pixels bordering transparent alpha
  const spillMask = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const rowOff = y * w;
    for (let x = 0; x < w; x++) {
      const p = rowOff + x;
      if (data[p * 4 + 3] < 24) continue;
      let touchesTrans = false;
      for (let dy = -1; dy <= 1 && !touchesTrans; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= h) {
          touchesTrans = true;
          break;
        }
        const nRow = ny * w;
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          if (nx < 0 || nx >= w || data[(nRow + nx) * 4 + 3] < 128) {
            touchesTrans = true;
            break;
          }
        }
      }
      if (touchesTrans) {
        spillMask[p] = 1;
      }
    }
  }

  for (let y = 1; y < h - 1; y++) {
    const rowOff = y * w;
    for (let x = 1; x < w - 1; x++) {
      const p = rowOff + x;
      if (spillMask[p] !== 0 || data[p * 4 + 3] < 24) continue;
      const idx = p * 4;
      if (data[idx + 1] <= Math.max(data[idx], data[idx + 2]) + 10) continue;
      if (data[idx + 2] >= data[idx + 1] * 0.85) continue;
      if (
        spillMask[p - 1] === 1 ||
        spillMask[p + 1] === 1 ||
        spillMask[p - w] === 1 ||
        spillMask[p + w] === 1
      ) {
        spillMask[p] = 2;
      }
    }
  }

  for (let p = 0; p < w * h; p++) {
    if (spillMask[p] === 0) continue;
    const idx = p * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    if (b >= g * 0.85) continue;
    data[idx + 1] = Math.min(g, Math.round((r + b) * 0.56));
    if (
      spillMask[p] === 1 &&
      data[idx + 3] < 80 &&
      isElenaGreenScreenHsv(r, g, b)
    ) {
      data[idx + 3] = 0;
    }
  }

  // 3. Extract Y-axis valley row bounds + symmetric X-axis valley cells + single-island isolation
  const rowBounds = extractGridRowBounds(data, w, h, spec.rows);
  for (let r = 0; r < spec.rows; r++) {
    const rb = rowBounds[r];
    if (!rb) continue;
    const boxes = extractRowCellBoxes(data, w, rb.y0, rb.y1, spec.cols);
    const rowCells: (HTMLCanvasElement | null)[] = new Array(spec.cols).fill(
      null,
    );

    const shouldMeasureMuzzle =
      sheetKey === 'elena_pistol_sheet' || sheetKey === 'elena_heavy_sheet';
    for (let c = 0; c < spec.cols; c++) {
      const box = boxes[c];
      if (!box) continue;
      const isCrouch = sheetKey === 'elena_traversal_sheet' && r === 2;
      const isDeath = sheetKey === 'elena_traversal_sheet' && r === 3 && c >= 2;
      const targetH = isDeath
        ? Math.round(NORM_STAND_HEIGHT * DEATH_HEIGHT_MULT)
        : isCrouch
          ? Math.round(NORM_STAND_HEIGHT * CROUCH_HEIGHT_MULT)
          : NORM_STAND_HEIGHT;

      rowCells[c] = buildNormalizedElenaCellCanvas(
        data,
        w,
        box,
        targetH,
        sheetKey,
        r,
        c,
      );
    }

    // Fill any single low-occupancy cell with the nearest valid cell in the same row
    // so frame 0 or trailing swing cells never fall back to a poisoned IDLE strip.
    for (let c = 0; c < spec.cols; c++) {
      let resolvedCell = rowCells[c];
      let resolvedCol = c;
      if (!resolvedCell) {
        for (let dist = 1; dist < spec.cols; dist++) {
          const left = c - dist >= 0 ? rowCells[c - dist] : null;
          const right = c + dist < spec.cols ? rowCells[c + dist] : null;
          if (left) {
            resolvedCell = left;
            resolvedCol = c - dist;
            break;
          }
          if (right) {
            resolvedCell = right;
            resolvedCol = c + dist;
            break;
          }
        }
      }
      if (resolvedCell) {
        elenaPrebakedCellCache.set(
          makeElenaCellCacheKey(sheetKey, r, c, 'standard_issue'),
          resolvedCell,
        );
        if (shouldMeasureMuzzle && resolvedCol !== c) {
          const inherited = elenaMuzzleAnchorCache.get(
            `${sheetKey}:${r}:${resolvedCol}`,
          );
          if (inherited) {
            elenaMuzzleAnchorCache.set(`${sheetKey}:${r}:${c}`, inherited);
          }
        }
      }
    }
  }

  warmedElenaSheetSources.set(sheetKey, rawImage);
  return true;
}

const ALL_ELENA_PREBAKED_SHEET_KEYS: readonly ElenaPrebakedSheetKey[] = [
  'elena_traversal_sheet',
  'elena_baton_sheet',
  'elena_pistol_sheet',
  'elena_heavy_sheet',
];

export function warmAllElenaPrebakedSheets(
  assets: Record<string, HTMLImageElement | null | undefined>,
): boolean {
  if (!assets) return false;
  let allWarmed = true;
  for (let i = 0; i < ALL_ELENA_PREBAKED_SHEET_KEYS.length; i++) {
    const key = ALL_ELENA_PREBAKED_SHEET_KEYS[i];
    if (!warmElenaPrebakedSheet(key, assets[key])) {
      allWarmed = false;
    }
  }
  return allWarmed;
}

function getOrBakeElenaLegacyFallbackCell(
  sheetKey: ElenaPrebakedSheetKey,
  row: number,
  col: number,
  assets: Record<string, HTMLImageElement | null>,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;

  let stripKey: 'elena_idle' | 'elena_walk' | 'elena_hurt' | 'elena_death' =
    'elena_idle';
  let frameIdx = 5 + (col % 2);
  if (sheetKey === 'elena_traversal_sheet' && row === 3) {
    if (col >= 2) {
      stripKey = 'elena_death';
      frameIdx = col === 2 ? 10 : 15;
    } else {
      stripKey = 'elena_hurt';
      frameIdx = col === 0 ? 4 : 8;
    }
  } else if (sheetKey === 'elena_traversal_sheet' && row === 1) {
    stripKey = 'elena_walk';
    frameIdx = (col * 4) % 16;
  }

  const rawStrip = assets[stripKey] ?? assets.elena_idle;
  if (!rawStrip || !rawStrip.complete || rawStrip.naturalWidth <= 0) {
    return null;
  }

  // Transient fallback ONLY: never store legacy strip frames in `elenaPrebakedCellCache`!
  const legacyKey = makeTransientElenaLegacyKey(
    sheetKey,
    row,
    col,
    'standard_issue',
  );
  const existing = transientElenaLegacyCellCache.get(legacyKey);
  if (existing && fallbackElenaLegacySources.get(legacyKey) === rawStrip) {
    return existing;
  }

  const fw = 512;
  const fh = 512;
  const totalFrames = Math.max(1, Math.floor(rawStrip.naturalWidth / fw));
  const sx = clamp(frameIdx, 0, totalFrames - 1) * fw;

  const cellCanvas = document.createElement('canvas');
  cellCanvas.width = ELENA_PREBAKED_CELL_SIZE;
  cellCanvas.height = ELENA_PREBAKED_CELL_SIZE;
  const cCtx = cellCanvas.getContext('2d');
  if (!cCtx) return null;

  cCtx.imageSmoothingEnabled = false;
  cCtx.drawImage(
    rawStrip,
    sx,
    0,
    fw,
    fh,
    0,
    2,
    ELENA_PREBAKED_CELL_SIZE,
    ELENA_PREBAKED_CELL_SIZE,
  );
  transientElenaLegacyCellCache.set(legacyKey, cellCanvas);
  fallbackElenaLegacySources.set(legacyKey, rawStrip);
  return cellCanvas;
}

/**
 * Returns a cached 256x256 normalized pre-baked cell canvas for Dr. Elena Rostova.
 * Zero getImageData calls inside the 60 FPS loop: warms each sheet once on load
 * and lazily bakes alternate outfit LUTs once per accessed (sheet, row, col, outfit).
 */
export function getElenaPrebakedCellCanvas(
  sheetKey: ElenaPrebakedSheetKey,
  row: number,
  col: number,
  outfitId: OutfitId = 'standard_issue',
  assets: Record<string, HTMLImageElement | null>,
): HTMLCanvasElement | null {
  const rawImg = assets[sheetKey];
  if (rawImg && rawImg.complete && rawImg.naturalWidth > 0) {
    warmElenaPrebakedSheet(sheetKey, rawImg);
  }

  const spec = ELENA_PREBAKED_SPECS[sheetKey];
  const safeRow = clamp(Math.floor(row), 0, spec.rows - 1);
  const safeCol = clamp(Math.floor(col), 0, spec.cols - 1);

  const outfitKey = makeElenaCellCacheKey(sheetKey, safeRow, safeCol, outfitId);
  const cachedOutfit = elenaPrebakedCellCache.get(outfitKey);
  if (cachedOutfit) {
    return cachedOutfit;
  }

  const stdKey = makeElenaCellCacheKey(
    sheetKey,
    safeRow,
    safeCol,
    'standard_issue',
  );
  const cachedStd = elenaPrebakedCellCache.get(stdKey) ?? null;
  if (cachedStd) {
    if (outfitId === 'standard_issue') {
      return cachedStd;
    }
    const isDeathPose =
      sheetKey === 'elena_traversal_sheet' && safeRow === 3 && safeCol >= 2;
    const baked =
      bakeElenaPrebakedCellCanvas(cachedStd, outfitId, isDeathPose) ?? cachedStd;
    elenaPrebakedCellCache.set(outfitKey, baked);
    return baked;
  }

  // Transient legacy fallback while prebaked sheet finishes loading — never pollutes `elenaPrebakedCellCache`!
  const legacyBase = getOrBakeElenaLegacyFallbackCell(
    sheetKey,
    safeRow,
    safeCol,
    assets,
  );
  if (!legacyBase) {
    return null;
  }
  if (outfitId === 'standard_issue') {
    return legacyBase;
  }
  const legacyOutfitKey = makeTransientElenaLegacyKey(
    sheetKey,
    safeRow,
    safeCol,
    outfitId,
  );
  const cachedLegacyOutfit = transientElenaLegacyCellCache.get(legacyOutfitKey);
  if (cachedLegacyOutfit) {
    return cachedLegacyOutfit;
  }
  const isDeathPose =
    sheetKey === 'elena_traversal_sheet' && safeRow === 3 && safeCol >= 2;
  const bakedLegacy =
    bakeElenaPrebakedCellCanvas(legacyBase, outfitId, isDeathPose) ??
    legacyBase;
  transientElenaLegacyCellCache.set(legacyOutfitKey, bakedLegacy);
  return bakedLegacy;
}

export interface ElenaStanceResolveParams {
  hp?: number;
  maxHp?: number;
  isDying?: boolean;
  dyingTimer?: number;
  deathElapsedSec?: number;
  frameIndex?: number;
  hurtTimer?: number;
  damageFlashTimer?: number;
  isStealthActive?: boolean;
  isSprinting?: boolean;
  playerAction?: OperativeAnimationState;
  isReloading?: boolean;
  fireRecoilTimer?: number;
  muzzleFlashTimer?: number;
  meleeAttackKind?: 'knife' | 'baton' | 'unarmed' | null;
  knifeSlashTimer?: number;
  knifeSlashDurationSec?: number;
  isMoving?: boolean;
  moveSpeedRatio?: number;
  equippedWeapon?: EquippedWeapon;
  animTime?: number;
  forcedAction?: ElenaPrebakedActionState;
}

export type ElenaStanceFrameSelection =
  AtomicSheetFrameDescriptor<ElenaStanceSheetKey>;

const ELENA_MELEE_WEAPONS = new Set<EquippedWeapon>([
  'stun_baton',
  'overcharged_baton',
  'combat_knife',
  'vibro_blade',
]);

const ELENA_HEAVY_ORDNANCE_WEAPONS = new Set<EquippedWeapon>([
  'cryo_rifle',
  'shotgun_riot',
  'magnum_44',
  'grenade_launcher',
  'aegis_disruptor',
]);

const ELENA_PISTOL_SIDEARM_SMG_WEAPONS = new Set<EquippedWeapon>([
  'pistol_9mm',
  'revolver_38',
  'smg_compact',
  'smg_infinite',
  'rail_pistol',
]);

function buildElenaAtomicDescriptor(
  sheetKey: ElenaPrebakedSheetKey,
  actionState: ElenaPrebakedActionState,
  row: number,
  progress: number,
  frameCount: number,
  flags: {
    bakesWeaponAndFx: boolean;
    isCrouch: boolean;
    isDeath: boolean;
    isStationaryIdle: boolean;
    colOffset?: number;
  },
  assets?: Record<string, HTMLImageElement | null>,
): ElenaStanceFrameSelection {
  const dims = ELENA_PREBAKED_DIMENSIONS[sheetKey];
  const rawImg = assets?.[sheetKey];
  const imgW =
    rawImg && rawImg.complete && rawImg.naturalWidth > 0
      ? rawImg.naturalWidth
      : dims.width;
  const imgH =
    rawImg && rawImg.complete && rawImg.naturalHeight > 0
      ? rawImg.naturalHeight
      : dims.height;
  const cols = dims.cols;
  const rows = dims.rows;
  const cellW = Math.floor(imgW / cols);
  const cellH = Math.floor(imgH / rows);
  const safeFrameCount = Math.max(1, Math.floor(frameCount));
  const safeProgress = Number.isFinite(progress) ? clamp(progress, 0, 1) : 0;
  const frameIndex = Math.max(
    0,
    Math.min(safeFrameCount - 1, Math.floor(safeProgress * safeFrameCount)),
  );
  const col = clamp((flags.colOffset ?? 0) + frameIndex, 0, cols - 1);

  return {
    sheetKey,
    actionState,
    frameCount: safeFrameCount,
    cols,
    rows,
    cellW,
    cellH,
    row: clamp(Math.floor(row), 0, rows - 1),
    col,
    frameIndex,
    bakesWeaponAndFx: flags.bakesWeaponAndFx,
    isCrouch: flags.isCrouch,
    isDeath: flags.isDeath,
    isStationaryIdle: flags.isStationaryIdle,
  };
}

function cycleElenaProgress(
  animTime: number,
  fps: number,
  frameCount: number,
): number {
  if (!Number.isFinite(animTime) || animTime <= 0 || frameCount <= 0) return 0;
  const cycleSec = frameCount / Math.max(0.1, fps);
  const p = (animTime % cycleSec) / cycleSec;
  return clamp(p, 0, 0.999999);
}

function buildElenaRunAtomicDescriptor(
  animTime: number,
  explicitFrameIndex: number | undefined,
  assets?: Record<string, HTMLImageElement | null>,
): ElenaStanceFrameSelection {
  const rawImg = assets?.elena_run;
  const imgW =
    rawImg && rawImg.complete && rawImg.naturalWidth > 0
      ? rawImg.naturalWidth
      : ELENA_RUN_ATOMIC_DESCRIPTOR.cols * ELENA_RUN_ATOMIC_DESCRIPTOR.cellW;
  const imgH =
    rawImg && rawImg.complete && rawImg.naturalHeight > 0
      ? rawImg.naturalHeight
      : ELENA_RUN_ATOMIC_DESCRIPTOR.cellH;
  const cols = ELENA_RUN_ATOMIC_DESCRIPTOR.cols;
  const rows = ELENA_RUN_ATOMIC_DESCRIPTOR.rows;
  const cellW = Math.floor(imgW / cols);
  const cellH = Math.floor(imgH / rows);
  const frameIndex =
    typeof explicitFrameIndex === 'number'
      ? clamp(Math.floor(explicitFrameIndex), 0, cols - 1)
      : Math.max(
          0,
          Math.min(
            cols - 1,
            Math.floor(
              cycleElenaProgress(
                animTime,
                ELENA_RUN_ATOMIC_DESCRIPTOR.fps,
                cols,
              ) * cols,
            ),
          ),
        );
  return {
    sheetKey: 'elena_run',
    actionState: 'RUN',
    frameCount: cols,
    cols,
    rows,
    cellW,
    cellH,
    row: 0,
    col: frameIndex,
    frameIndex,
    bakesWeaponAndFx: false,
    isCrouch: false,
    isDeath: false,
    isStationaryIdle: false,
  };
}

export function resolveElenaStanceFrame(
  params: ElenaStanceResolveParams,
  assets?: Record<string, HTMLImageElement | null>,
): ElenaStanceFrameSelection {
  const animTime = Number.isFinite(params.animTime)
    ? Math.max(0, params.animTime ?? 0)
    : 0;
  const equipped = params.equippedWeapon ?? 'revolver_38';
  const hp = params.hp ?? 100;
  const moveSpeedRatio = params.moveSpeedRatio ?? 0;
  const isMoving = params.isMoving ?? moveSpeedRatio > 0.07;
  const explicitAction = params.forcedAction ?? params.playerAction;

  const isBatonOrMeleeEquipped = ELENA_MELEE_WEAPONS.has(equipped);
  const isHeavyEquipped = ELENA_HEAVY_ORDNANCE_WEAPONS.has(equipped);
  const isPistolOrSmgEquipped = ELENA_PISTOL_SIDEARM_SMG_WEAPONS.has(equipped);

  const isDeath =
    Boolean(params.isDying) || hp <= 0 || explicitAction === 'DEATH';
  const isHurt =
    !isDeath &&
    ((params.hurtTimer ?? 0) > 0 ||
      (params.damageFlashTimer ?? 0) > 0.08 ||
      explicitAction === 'HURT');
  const isMeleeSwinging =
    (params.knifeSlashTimer ?? 0) > 0 ||
    (params.meleeAttackKind !== null &&
      params.meleeAttackKind !== undefined &&
      params.meleeAttackKind !== 'unarmed') ||
    (explicitAction === 'ATTACK' && isBatonOrMeleeEquipped);
  const isFiring =
    (params.fireRecoilTimer ?? 0) > 0 ||
    (params.muzzleFlashTimer ?? 0) > 0 ||
    (explicitAction === 'ATTACK' &&
      !isBatonOrMeleeEquipped &&
      equipped !== 'unarmed') ||
    explicitAction === 'SHOOT';

  // 1. DEATH (`isDying || hp <= 0 || forcedAction === 'DEATH'`): elena_traversal_sheet, Row 3, cols [2, 3]
  if (isDeath) {
    let progress = 0;
    if (typeof params.frameIndex === 'number') {
      progress = params.frameIndex >= 3 ? 0.75 : 0;
    } else {
      const deathElapsed =
        params.deathElapsedSec !== undefined
          ? Math.max(0, params.deathElapsedSec)
          : params.dyingTimer !== undefined
            ? Math.max(0, params.dyingTimer)
            : animTime;
      progress = deathElapsed < 0.34 ? 0 : 0.75;
    }
    return buildElenaAtomicDescriptor(
      'elena_traversal_sheet',
      'DEATH',
      3,
      progress,
      2,
      {
        bakesWeaponAndFx: false,
        isCrouch: false,
        isDeath: true,
        isStationaryIdle: false,
        colOffset: 2,
      },
      assets,
    );
  }

  // 2. HURT (`hurtTimer > 0 || damageFlashTimer > 0.08 || forcedAction === 'HURT'`): elena_traversal_sheet, Row 3, cols [0, 1]
  if (isHurt) {
    return buildElenaAtomicDescriptor(
      'elena_traversal_sheet',
      'HURT',
      3,
      cycleElenaProgress(animTime, 8, 2),
      2,
      {
        bakesWeaponAndFx: false,
        isCrouch: false,
        isDeath: false,
        isStationaryIdle: false,
      },
      assets,
    );
  }

  // 3. ATTACK / SHOOT (active melee swing commitment -> 'ATTACK'; active firing recoil/muzzle or reload -> 'SHOOT')
  if (isMeleeSwinging) {
    const slashDur = Math.max(0.01, params.knifeSlashDurationSec ?? 0.28);
    const slashProgress =
      params.knifeSlashTimer !== undefined && params.knifeSlashTimer > 0
        ? clamp(1 - params.knifeSlashTimer / slashDur, 0, 1)
        : cycleElenaProgress(animTime, 4 / slashDur, 4);
    return buildElenaAtomicDescriptor(
      'elena_baton_sheet',
      'ATTACK',
      1,
      slashProgress,
      4,
      {
        bakesWeaponAndFx: true,
        isCrouch: false,
        isDeath: false,
        isStationaryIdle: false,
      },
      assets,
    );
  }

  if (params.isReloading && (isHeavyEquipped || isPistolOrSmgEquipped)) {
    return buildElenaAtomicDescriptor(
      isHeavyEquipped ? 'elena_heavy_sheet' : 'elena_pistol_sheet',
      'SHOOT',
      2,
      cycleElenaProgress(animTime, 6, 4),
      4,
      {
        bakesWeaponAndFx: true,
        isCrouch: false,
        isDeath: false,
        isStationaryIdle: false,
      },
      assets,
    );
  }

  if (isFiring) {
    return buildElenaAtomicDescriptor(
      isHeavyEquipped ? 'elena_heavy_sheet' : 'elena_pistol_sheet',
      'SHOOT',
      1,
      cycleElenaProgress(animTime, 14, 4),
      4,
      {
        bakesWeaponAndFx: true,
        isCrouch: false,
        isDeath: false,
        isStationaryIdle: false,
      },
      assets,
    );
  }

  // 4. HUMAN_CRAWL (`isStealthActive || forcedAction === 'HUMAN_CRAWL'`): elena_traversal_sheet, Row 2
  if (params.isStealthActive || explicitAction === 'HUMAN_CRAWL') {
    return buildElenaAtomicDescriptor(
      'elena_traversal_sheet',
      'HUMAN_CRAWL',
      2,
      isMoving ? cycleElenaProgress(animTime, 7, 4) : 0,
      4,
      {
        bakesWeaponAndFx: false,
        isCrouch: true,
        isDeath: false,
        isStationaryIdle: !isMoving,
      },
      assets,
    );
  }

  // 5. RUN / WALK / IDLE: keep new prebaked Elena sheets during RUN/isSprinting at 14 FPS
  const isSprintingRun =
    Boolean(params.isSprinting) || explicitAction === 'RUN';
  const isWalk = isMoving || explicitAction === 'WALK' || isSprintingRun;
  const locAction: ElenaPrebakedActionState = isSprintingRun
    ? 'RUN'
    : isWalk
      ? 'WALK'
      : 'IDLE';
  const walkFps = isSprintingRun ? 14 : 8;

  const targetSheetKey: ElenaPrebakedSheetKey = isBatonOrMeleeEquipped
    ? 'elena_baton_sheet'
    : isHeavyEquipped
      ? 'elena_heavy_sheet'
      : isPistolOrSmgEquipped
        ? 'elena_pistol_sheet'
        : 'elena_traversal_sheet';

  if (
    isSprintingRun &&
    assets &&
    !isElenaPrebakedSheetReady(targetSheetKey, assets)
  ) {
    return buildElenaRunAtomicDescriptor(animTime, params.frameIndex, assets);
  }

  if (isBatonOrMeleeEquipped) {
    return buildElenaAtomicDescriptor(
      'elena_baton_sheet',
      locAction,
      0,
      isWalk ? cycleElenaProgress(animTime, walkFps, 4) : 0,
      4,
      {
        bakesWeaponAndFx: true,
        isCrouch: false,
        isDeath: false,
        isStationaryIdle: !isWalk,
      },
      assets,
    );
  }

  if (isHeavyEquipped) {
    return buildElenaAtomicDescriptor(
      'elena_heavy_sheet',
      locAction,
      0,
      isWalk ? cycleElenaProgress(animTime, walkFps, 4) : 0,
      4,
      {
        bakesWeaponAndFx: true,
        isCrouch: false,
        isDeath: false,
        isStationaryIdle: !isWalk,
      },
      assets,
    );
  }

  if (isPistolOrSmgEquipped) {
    return buildElenaAtomicDescriptor(
      'elena_pistol_sheet',
      locAction,
      0,
      isWalk ? cycleElenaProgress(animTime, walkFps, 4) : 0,
      4,
      {
        bakesWeaponAndFx: true,
        isCrouch: false,
        isDeath: false,
        isStationaryIdle: !isWalk,
      },
      assets,
    );
  }

  if (isWalk) {
    return buildElenaAtomicDescriptor(
      'elena_traversal_sheet',
      locAction,
      1,
      cycleElenaProgress(animTime, isSprintingRun ? 14 : 6.8, 4),
      4,
      {
        bakesWeaponAndFx: false,
        isCrouch: false,
        isDeath: false,
        isStationaryIdle: false,
      },
      assets,
    );
  }

  return buildElenaAtomicDescriptor(
    'elena_traversal_sheet',
    'IDLE',
    0,
    0,
    4,
    {
      bakesWeaponAndFx: false,
      isCrouch: false,
      isDeath: false,
      isStationaryIdle: true,
    },
    assets,
  );
}

export function isElenaPrebakedSheetReady(
  sheetKey: ElenaStanceSheetKey,
  assets?: Record<string, HTMLImageElement | null>,
): boolean {
  if (!assets) return false;
  const img = assets[sheetKey];
  if (sheetKey === 'elena_run') {
    if (img && img.complete && img.naturalWidth > 0) {
      warmOperativeRunSheet('elena', img);
      return true;
    }
    return getNormalizedOperativeRunCell('elena', 0, assets) !== null;
  }
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

export function shouldSkipExternalWeaponFxForElena(
  params: ElenaStanceResolveParams,
  assets: Record<string, HTMLImageElement | null>,
): boolean {
  const sel = resolveElenaStanceFrame(params, assets);
  return sel.bakesWeaponAndFx && isElenaPrebakedSheetReady(sel.sheetKey, assets);
}

/**
 * Resolves Dr. Elena Rostova's normalized `(normX, normY)` pistol/heavy barrel tip anchor
 * (`0..1` relative to the normalized 256x256 stance cell) using load-time pixel-exact
 * `elenaMuzzleAnchorCache` measurements (with calibrated fallbacks), crouch scaling,
 * `aimPitch`, and `isSprinting`/`RUN` Row 1 frame selection.
 */
export function getElenaPrebakedMuzzleOffset(params: {
  weaponId: string;
  isSprinting?: boolean;
  isStealthActive?: boolean;
  animTime: number;
  aimPitch: 'up' | 'level' | 'down';
  playerAction?: string;
}): {
  normX: number;
  normY: number;
  sheetKey: string;
  isCrouched: boolean;
} | null {
  const isPistol =
    params.weaponId === 'pistol' ||
    ELENA_PISTOL_SIDEARM_SMG_WEAPONS.has(params.weaponId as EquippedWeapon);
  const isHeavy =
    params.weaponId === 'heavy' ||
    params.weaponId === 'cryo_heavy_rig' ||
    ELENA_HEAVY_ORDNANCE_WEAPONS.has(params.weaponId as EquippedWeapon);
  if (!isPistol && !isHeavy) {
    return null;
  }

  const sheetKey: ElenaPrebakedSheetKey = isHeavy
    ? 'elena_heavy_sheet'
    : 'elena_pistol_sheet';
  const isCrouched =
    Boolean(params.isStealthActive) || params.playerAction === 'HUMAN_CRAWL';
  const isSprintingOrRun =
    Boolean(params.isSprinting) || params.playerAction === 'RUN';
  const isShooting =
    params.playerAction === 'SHOOT' || params.playerAction === 'ATTACK';
  const isWalking = params.playerAction === 'WALK';

  let row = 0;
  let col = 0;
  if (isSprintingOrRun || isShooting) {
    row = 1;
    const progress = cycleElenaProgress(params.animTime, 14, 4);
    col = clamp(Math.floor(progress * 4), 0, 3);
  } else if (isWalking) {
    row = 0;
    const progress = cycleElenaProgress(params.animTime, isCrouched ? 7 : 8, 4);
    col = clamp(Math.floor(progress * 4), 0, 3);
  }

  const cached = elenaMuzzleAnchorCache.get(`${sheetKey}:${row}:${col}`);
  const fallback =
    sheetKey === 'elena_heavy_sheet'
      ? {
          normX: 194 / ELENA_PREBAKED_CELL_SIZE,
          normY: 118 / ELENA_PREBAKED_CELL_SIZE,
        }
      : {
          normX: 186 / ELENA_PREBAKED_CELL_SIZE,
          normY: 122 / ELENA_PREBAKED_CELL_SIZE,
        };
  const anchor = cached ?? fallback;

  let normY = anchor.normY;
  if (isCrouched) {
    const footNormY = ELENA_FOOT_PIVOT_Y / ELENA_PREBAKED_CELL_SIZE;
    normY = footNormY - (footNormY - normY) * CROUCH_HEIGHT_MULT;
  }
  if (params.aimPitch === 'up') {
    normY -= 0.055;
  } else if (params.aimPitch === 'down') {
    normY += 0.055;
  }

  return {
    normX: clamp(anchor.normX, 0, 1),
    normY: clamp(normY, 0, 1),
    sheetKey,
    isCrouched,
  };
}

/**
 * Draws Dr. Elena Rostova's normalized 256x256 pre-baked stance cell anchored cleanly at
 * bottom-center `(x, y)` with `imageSmoothingEnabled = false` (zero `getImageData` / `ctx.filter`).
 */
export function drawElenaPrebakedFrame(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    drawSize?: number;
    facingRight: boolean;
    outfitId?: OutfitId;
    scaleX?: number;
    scaleY?: number;
    alpha?: number;
    timeSec?: number;
    stance: ElenaStanceResolveParams;
    assets: Record<string, HTMLImageElement | null>;
  },
): {
  drew: boolean;
  bakesWeaponAndFx: boolean;
  sheetKey: ElenaStanceSheetKey;
} {
  const {
    x,
    y,
    drawSize = 81,
    facingRight,
    outfitId = 'standard_issue',
    scaleX = 1,
    scaleY = 1,
    alpha = 1,
    timeSec = 0,
    stance,
    assets,
  } = opts;

  const animTime = stance.animTime ?? timeSec;
  const sel = resolveElenaStanceFrame(
    {
      ...stance,
      animTime,
    },
    assets,
  );
  if (!isElenaPrebakedSheetReady(sel.sheetKey, assets)) {
    return {drew: false, bakesWeaponAndFx: false, sheetKey: sel.sheetKey};
  }

  const cellCanvas =
    sel.sheetKey === 'elena_run'
      ? getNormalizedOperativeRunCell('elena', sel.frameIndex, assets)
      : getElenaPrebakedCellCanvas(
          sel.sheetKey,
          sel.row,
          sel.col,
          outfitId,
          assets,
        );
  if (!cellCanvas) {
    return {drew: false, bakesWeaponAndFx: false, sheetKey: sel.sheetKey};
  }

  const footRatio = ELENA_FOOT_PIVOT_Y / ELENA_PREBAKED_CELL_SIZE;
  const breathScaleY =
    sel.isStationaryIdle && !sel.isDeath
      ? 1 + Math.sin(timeSec * 2.4) * 0.012
      : 1;
  const breathOffsetY = drawSize * (1 - breathScaleY) * footRatio;
  const isPrebakedSprint =
    sel.actionState === 'RUN' && sel.sheetKey !== 'elena_run';
  const leanRad = isPrebakedSprint ? (facingRight ? 0.085 : -0.085) : 0;
  const strideBounceY = isPrebakedSprint
    ? Math.abs(Math.sin(animTime * 14)) * -2.8
    : 0;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(x, y + strideBounceY);
  if (leanRad !== 0) {
    ctx.translate(0, -drawSize * 0.45);
    ctx.rotate(leanRad);
    ctx.translate(0, drawSize * 0.45);
  }
  ctx.scale((facingRight ? 1 : -1) * scaleX, scaleY);
  ctx.translate(0, -drawSize * footRatio);
  ctx.drawImage(
    cellCanvas,
    -drawSize * 0.5,
    breathOffsetY,
    drawSize,
    drawSize * breathScaleY,
  );
  ctx.restore();

  return {
    drew: true,
    bakesWeaponAndFx: sel.bakesWeaponAndFx,
    sheetKey: sel.sheetKey,
  };
}
