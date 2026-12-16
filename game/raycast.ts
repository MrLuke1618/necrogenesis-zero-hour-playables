import {DEV_SANDBOX_RICOCHET_SEGMENTS} from './devSandbox';
import {getActiveGraphicsProfile} from './graphicsSettings';
import {BreakableCrate, RectObstacle} from './types';

export interface Segment2D {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const MAX_SEGMENTS = 280;
const segmentBuffer: Segment2D[] = Array.from({length: MAX_SEGMENTS}, () => ({
  x1: 0,
  y1: 0,
  x2: 0,
  y2: 0,
}));

let cachedRoomId = '';
let cachedRoomW = -1;
let cachedRoomH = -1;
let cachedObstaclesRef: RectObstacle[] | null = null;
let cachedObstacleCount = -1;
const cachedObstacleSnapshot: RectObstacle[] = [];
let cachedCratesRef: BreakableCrate[] | null = null;
let cachedUnbrokenCrateCount = -1;
let cachedUnbrokenCrateMask = 0;
let lastSegCount = 0;

function occluderObstaclesMatch(obstacles: RectObstacle[]): boolean {
  if (obstacles === cachedObstaclesRef && obstacles.length === cachedObstacleCount) {
    return true;
  }
  if (obstacles.length !== cachedObstacleCount) return false;
  for (let i = 0; i < obstacles.length; i++) {
    if (obstacles[i] !== cachedObstacleSnapshot[i]) return false;
  }
  cachedObstaclesRef = obstacles;
  return true;
}

const RAY_STEPS = 72;
const polyBuffer: {x: number; y: number}[] = Array.from(
  {length: RAY_STEPS + 2},
  () => ({x: 0, y: 0}),
);

function pushRectSegments(
  x: number,
  y: number,
  w: number,
  h: number,
  count: number,
): number {
  if (count + 4 > MAX_SEGMENTS) return count;
  segmentBuffer[count].x1 = x;
  segmentBuffer[count].y1 = y;
  segmentBuffer[count].x2 = x + w;
  segmentBuffer[count].y2 = y;

  segmentBuffer[count + 1].x1 = x + w;
  segmentBuffer[count + 1].y1 = y;
  segmentBuffer[count + 1].x2 = x + w;
  segmentBuffer[count + 1].y2 = y + h;

  segmentBuffer[count + 2].x1 = x + w;
  segmentBuffer[count + 2].y1 = y + h;
  segmentBuffer[count + 2].x2 = x;
  segmentBuffer[count + 2].y2 = y + h;

  segmentBuffer[count + 3].x1 = x;
  segmentBuffer[count + 3].y1 = y + h;
  segmentBuffer[count + 3].x2 = x;
  segmentBuffer[count + 3].y2 = y;

  return count + 4;
}

function pushOctagonalCornerSegments(
  x: number,
  y: number,
  w: number,
  h: number,
  chamfer: 'nw' | 'ne' | 'sw' | 'se',
  count: number,
): number {
  if (count + 3 > MAX_SEGMENTS) return count;
  let ax = x;
  let ay = y;
  let bx = x + w;
  let by = y;
  let cx = x;
  let cy = y + h;
  if (chamfer === 'ne') {
    ax = x;
    ay = y;
    bx = x + w;
    by = y;
    cx = x + w;
    cy = y + h;
  } else if (chamfer === 'sw') {
    ax = x;
    ay = y;
    bx = x + w;
    by = y + h;
    cx = x;
    cy = y + h;
  } else if (chamfer === 'se') {
    ax = x + w;
    ay = y;
    bx = x + w;
    by = y + h;
    cx = x;
    cy = y + h;
  }

  segmentBuffer[count].x1 = ax;
  segmentBuffer[count].y1 = ay;
  segmentBuffer[count].x2 = bx;
  segmentBuffer[count].y2 = by;

  segmentBuffer[count + 1].x1 = bx;
  segmentBuffer[count + 1].y1 = by;
  segmentBuffer[count + 1].x2 = cx;
  segmentBuffer[count + 1].y2 = cy;

  segmentBuffer[count + 2].x1 = cx;
  segmentBuffer[count + 2].y1 = cy;
  segmentBuffer[count + 2].x2 = ax;
  segmentBuffer[count + 2].y2 = ay;

  return count + 3;
}

export function inferOctagonalChamfer(
  obs: RectObstacle,
): 'nw' | 'ne' | 'sw' | 'se' {
  if (obs.chamfer) return obs.chamfer;
  const id = obs.id.toLowerCase();
  if (id.includes('_ne')) return 'ne';
  if (id.includes('_sw')) return 'sw';
  if (id.includes('_se')) return 'se';
  return 'nw';
}

export function buildOccluders(
  roomW: number,
  roomH: number,
  obstacles: RectObstacle[],
  crates: BreakableCrate[],
  roomId: string,
): {segments: Segment2D[]; count: number} {
  const rw = Number.isFinite(roomW) && roomW > 0 ? roomW : 1200;
  const rh = Number.isFinite(roomH) && roomH > 0 ? roomH : 780;
  const obsList = Array.isArray(obstacles) ? obstacles : [];
  const crateList = crates ?? [];
  const safeRoomId = roomId ?? '';

  let unbrokenCrateCount = 0;
  let unbrokenCrateMask = 0;
  for (let i = 0; i < crateList.length; i++) {
    const c = crateList[i];
    if (c && !c.broken && c.roomId === safeRoomId) {
      unbrokenCrateCount++;
      unbrokenCrateMask = (unbrokenCrateMask ^ ((i + 1) * 2654435761)) | 0;
    }
  }

  if (
    safeRoomId !== 'dev_range' &&
    safeRoomId !== 'DEV-02' &&
    safeRoomId === cachedRoomId &&
    rw === cachedRoomW &&
    rh === cachedRoomH &&
    crateList === cachedCratesRef &&
    unbrokenCrateCount === cachedUnbrokenCrateCount &&
    unbrokenCrateMask === cachedUnbrokenCrateMask &&
    occluderObstaclesMatch(obsList)
  ) {
    return {segments: segmentBuffer, count: lastSegCount};
  }

  let count = 0;
  count = pushRectSegments(0, 0, rw, rh, count);

  for (let i = 0; i < obsList.length; i++) {
    const obs = obsList[i];
    if (!obs || !obs.blocksLight) continue;
    if (obs.kind === 'octagonal_corner') {
      count = pushOctagonalCornerSegments(
        obs.x,
        obs.y,
        obs.w,
        obs.h,
        inferOctagonalChamfer(obs),
        count,
      );
      continue;
    }
    count = pushRectSegments(obs.x, obs.y, obs.w, obs.h, count);
  }

  for (let i = 0; i < crateList.length; i++) {
    const c = crateList[i];
    if (!c || c.broken || c.roomId !== safeRoomId) continue;
    count = pushRectSegments(c.x, c.y, c.w, c.h, count);
  }

  if (safeRoomId === 'dev_range' || safeRoomId === 'DEV-02') {
    for (let i = 0; i < DEV_SANDBOX_RICOCHET_SEGMENTS.length; i++) {
      if (count >= MAX_SEGMENTS) break;
      const seg = DEV_SANDBOX_RICOCHET_SEGMENTS[i];
      segmentBuffer[count].x1 = seg.x1;
      segmentBuffer[count].y1 = seg.y1;
      segmentBuffer[count].x2 = seg.x2;
      segmentBuffer[count].y2 = seg.y2;
      count++;
    }
  }

  cachedRoomId = safeRoomId;
  cachedRoomW = rw;
  cachedRoomH = rh;
  cachedObstaclesRef = obsList;
  cachedObstacleCount = obsList.length;
  cachedObstacleSnapshot.length = obsList.length;
  for (let i = 0; i < obsList.length; i++) {
    cachedObstacleSnapshot[i] = obsList[i];
  }
  cachedCratesRef = crateList;
  cachedUnbrokenCrateCount = unbrokenCrateCount;
  cachedUnbrokenCrateMask = unbrokenCrateMask;
  lastSegCount = count;

  return {segments: segmentBuffer, count};
}

/**
 * Casts a single ray from (ox, oy) along (dx, dy) up to maxDist against segments.
 */
export function castSingleRay(
  ox: number,
  oy: number,
  angle: number,
  maxDist: number,
  segments: Segment2D[],
  segCount: number,
): number {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let closest = maxDist;

  for (let i = 0; i < segCount; i++) {
    const s = segments[i];
    const sx = s.x2 - s.x1;
    const sy = s.y2 - s.y1;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-7) continue;

    const qpx = s.x1 - ox;
    const qpy = s.y1 - oy;
    const t = (qpx * sy - qpy * sx) / denom;
    if (t < 0 || t >= closest) continue;

    const u = (qpx * dy - qpy * dx) / denom;
    if (u >= 0 && u <= 1) {
      closest = t;
    }
  }

  return closest;
}

/**
 * Computes a smooth, zero-allocation visibility cone polygon for the flashlight.
 */
export function computeFlashlightCone(
  ox: number,
  oy: number,
  aimAngle: number,
  halfConeAngle: number,
  range: number,
  segments: Segment2D[],
  segCount: number,
  stepCountOverride?: number,
): {points: {x: number; y: number}[]; pointCount: number} {
  const activeSteps = Math.max(
    16,
    Math.min(
      RAY_STEPS,
      Math.round(stepCountOverride ?? getActiveGraphicsProfile().coneRaySteps),
    ),
  );
  polyBuffer[0].x = ox;
  polyBuffer[0].y = oy;

  const startAngle = aimAngle - halfConeAngle;
  const totalSweep = halfConeAngle * 2;

  for (let i = 0; i <= activeSteps; i++) {
    const frac = i / activeSteps;
    const rayAngle = startAngle + frac * totalSweep;
    const dist = castSingleRay(ox, oy, rayAngle, range, segments, segCount);
    const idx = i + 1;
    polyBuffer[idx].x = ox + Math.cos(rayAngle) * dist;
    polyBuffer[idx].y = oy + Math.sin(rayAngle) * dist;
  }

  return {points: polyBuffer, pointCount: activeSteps + 2};
}

/**
 * Ray-circle intersection distance along ray (ox, oy) + t*(cos a, sin a).
 * Returns null if missed or behind origin.
 */
export function rayCircleDistance(
  ox: number,
  oy: number,
  angle: number,
  cx: number,
  cy: number,
  radius: number,
  maxDist: number,
): number | null {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const fx = ox - cx;
  const fy = oy - cy;

  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - radius * radius;
  const disc = b * b - 4 * c;
  if (disc < 0) return null;

  const sqrtDisc = Math.sqrt(disc);
  const t1 = (-b - sqrtDisc) / 2;
  const t2 = (-b + sqrtDisc) / 2;
  const hit = t1 >= 0 ? t1 : t2 >= 0 ? t2 : -1;
  if (hit < 0 || hit > maxDist) return null;
  return hit;
}
