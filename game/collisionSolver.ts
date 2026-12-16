import {clamp} from '../utils/helper';
import {
  clampEntityToRoomPerimeter,
  getOctagonalCornerTriangle,
  getPaddedPropBox,
  getRoomCryoPods,
  isFloorLevelObstacle,
  pushCircleOutOfTriangleWithNormal,
  STANDEE_SPRITE_HEIGHT,
  STANDEE_SPRITE_WIDTH,
  Triangle2D,
} from './spatialCollision';
import {
  BreakableCrate,
  RectObstacle,
  RoomDefinition,
  RoomDoor,
  RoomId,
} from './types';

export const COLLISION_SUBSTEPS = 3;
const MAX_CACHED_BOX_ENTRIES = 32;

interface CachedSolidBoxEntry {
  room: RoomDefinition;
  roomId: RoomId;
  rw: number;
  rh: number;
  doors: RoomDoor[];
  doorsLen: number;
  activeObstacles: RectObstacle[];
  obsLen: number;
  obsSnapshot: RectObstacle[];
  crates: BreakableCrate[];
  unbrokenCrateCount: number;
  unbrokenCrateMask: number;
  spriteW: number;
  coreR: number;
  hasUnlockedDoorSet: boolean;
  lockedDoorMask: number;
  boxes: SolidCollisionBox[];
}

const solidBoxCache: CachedSolidBoxEntry[] = [];

function obstaclesMatchSnapshot(
  activeObstacles: RectObstacle[],
  obsSnapshot: RectObstacle[],
): boolean {
  for (let i = 0; i < activeObstacles.length; i++) {
    if (activeObstacles[i] !== obsSnapshot[i]) return false;
  }
  return true;
}

export interface SolidCollisionBox {
  x: number;
  y: number;
  w: number;
  h: number;
  radius: number;
  triangle?: Triangle2D;
}

export interface SlidingMoveResult {
  x: number;
  y: number;
  collided: boolean;
  hitNormalX: number;
  hitNormalY: number;
  slideVx: number;
  slideVy: number;
}

export interface CollisionSolverOpts {
  spriteWidth?: number;
  spriteHeight?: number;
  footCoreRadius?: number;
  allowDoorwayAlcoves?: boolean;
  unlockedDoorIds?: Set<string>;
}

function pushCircleOutOfRectWithNormal(
  cx: number,
  cy: number,
  r: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
): {x: number; y: number; pushed: boolean; nx: number; ny: number} {
  const closestX = clamp(cx, rx, rx + rw);
  const closestY = clamp(cy, ry, ry + rh);
  const dx = cx - closestX;
  const dy = cy - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= r * r) {
    return {x: cx, y: cy, pushed: false, nx: 0, ny: 0};
  }

  if (distSq > 1e-6) {
    const dist = Math.sqrt(distSq);
    const nx = dx / dist;
    const ny = dy / dist;
    const overlap = r - dist;
    return {
      x: cx + nx * overlap,
      y: cy + ny * overlap,
      pushed: true,
      nx,
      ny,
    };
  }

  // Center is strictly inside `[rx, ry, rw, rh]` -> push out via nearest edge
  const dLeft = cx - rx;
  const dRight = rx + rw - cx;
  const dTop = cy - ry;
  const dBot = ry + rh - cy;
  const minEdge = Math.min(dLeft, dRight, dTop, dBot);

  if (minEdge === dBot) {
    return {x: cx, y: ry + rh + r, pushed: true, nx: 0, ny: 1};
  }
  if (minEdge === dTop) {
    return {x: cx, y: ry - r, pushed: true, nx: 0, ny: -1};
  }
  if (minEdge === dLeft) {
    return {x: rx - r, y: cy, pushed: true, nx: -1, ny: 0};
  }
  return {x: rx + rw + r, y: cy, pushed: true, nx: 1, ny: 0};
}

/**
 * Collects all solid interior collision AABBs for a room:
 * obstacles, glass partitions, desks, pillars, unbroken supply crates, cryo pods, and locked door plugs.
 * Uses a zero-allocation 32-entry MRU module cache keyed by room, obstacles, unbroken crate state,
 * spriteW, coreR, and room door lock mask.
 */
export function collectRoomSolidBoxes(
  room: RoomDefinition,
  activeObstacles: RectObstacle[],
  crates: BreakableCrate[],
  opts?: CollisionSolverOpts,
): SolidCollisionBox[] {
  if (!room) return [];
  const roomId = room.id;
  const obsList = Array.isArray(activeObstacles)
    ? activeObstacles
    : (room?.obstacles ?? []);
  const crateList = crates ?? [];
  const doorList = room?.doors ?? [];
  const rw = room?.width || 1200;
  const rh = room?.height || 780;

  const spriteW = opts?.spriteWidth ?? STANDEE_SPRITE_WIDTH;
  const scaleMult = clamp(spriteW / STANDEE_SPRITE_WIDTH, 0.85, 1.35);
  const coreR = opts?.footCoreRadius ?? 8;

  let unbrokenCrateCount = 0;
  let unbrokenCrateMask = 0;
  for (let i = 0; i < crateList.length; i++) {
    const c = crateList[i];
    if (c && !c.broken && c.roomId === roomId) {
      unbrokenCrateCount++;
      unbrokenCrateMask = (unbrokenCrateMask ^ ((i + 1) * 2654435761)) | 0;
    }
  }

  const unlockedDoorIds = opts?.unlockedDoorIds;
  const hasUnlockedDoorSet = unlockedDoorIds !== undefined;
  let lockedDoorMask = 0;
  let canCache = true;
  if (hasUnlockedDoorSet && unlockedDoorIds) {
    if (doorList.length > 30) {
      canCache = false;
    } else {
      for (let i = 0; i < doorList.length; i++) {
        const d = doorList[i];
        if (d && !unlockedDoorIds.has(d.id)) {
          lockedDoorMask |= 1 << i;
        }
      }
    }
  }

  if (canCache) {
    for (let i = solidBoxCache.length - 1; i >= 0; i--) {
      const entry = solidBoxCache[i];
      if (
        (entry.room === room ||
          (entry.roomId === roomId &&
            entry.rw === rw &&
            entry.rh === rh &&
            (entry.doors === doorList ||
              (entry.doorsLen === 0 && doorList.length === 0)))) &&
        (entry.crates === crateList ||
          (entry.unbrokenCrateCount === 0 && unbrokenCrateCount === 0)) &&
        entry.unbrokenCrateCount === unbrokenCrateCount &&
        entry.unbrokenCrateMask === unbrokenCrateMask &&
        entry.spriteW === spriteW &&
        entry.coreR === coreR &&
        entry.hasUnlockedDoorSet === hasUnlockedDoorSet &&
        entry.lockedDoorMask === lockedDoorMask &&
        ((entry.activeObstacles === obsList &&
          entry.obsLen === obsList.length) ||
          (entry.obsLen === obsList.length &&
            obstaclesMatchSnapshot(obsList, entry.obsSnapshot)))
      ) {
        if (entry.activeObstacles !== obsList) {
          entry.activeObstacles = obsList;
        }
        if (i < solidBoxCache.length - 1) {
          solidBoxCache.splice(i, 1);
          solidBoxCache.push(entry);
        }
        return entry.boxes;
      }
    }
  }

  const safeRoom =
    room.width === rw &&
    room.height === rh &&
    room.doors === doorList &&
    room.obstacles === obsList
      ? room
      : {...room, width: rw, height: rh, doors: doorList, obstacles: obsList};

  const boxes: SolidCollisionBox[] = [];

  for (let i = 0; i < obsList.length; i++) {
    const o = obsList[i];
    if (!o || o.solid === false) continue;
    if (o.kind === 'octagonal_corner') {
      const tri = getOctagonalCornerTriangle(o);
      const rTri = Math.max(16, spriteW * 0.48);
      boxes.push({
        x: o.x,
        y: o.y,
        w: o.w,
        h: o.h,
        radius: rTri,
        triangle: tri,
      });
      continue;
    }
    const floorArch = isFloorLevelObstacle(o);
    const rUse = floorArch ? Math.max(16, spriteW * 0.48) : coreR;
    const pb = getPaddedPropBox(
      o.x,
      o.y,
      o.w,
      o.h,
      safeRoom,
      floorArch,
      scaleMult,
    );
    boxes.push({x: pb.x, y: pb.y, w: pb.w, h: pb.h, radius: rUse});
  }

  for (let i = 0; i < crateList.length; i++) {
    const c = crateList[i];
    if (!c || c.broken || c.roomId !== safeRoom.id) continue;
    const pb = getPaddedPropBox(
      c.x,
      c.y,
      c.w,
      c.h,
      safeRoom,
      false,
      scaleMult,
    );
    boxes.push({x: pb.x, y: pb.y, w: pb.w, h: pb.h, radius: coreR});
  }

  const pods = getRoomCryoPods(safeRoom.id);
  for (let i = 0; i < pods.length; i++) {
    const pod = pods[i];
    const pb = getPaddedPropBox(
      pod.x - 22,
      pod.y - 18,
      44,
      32,
      safeRoom,
      false,
      scaleMult,
    );
    boxes.push({x: pb.x, y: pb.y, w: pb.w, h: pb.h, radius: coreR});
  }

  // Closed / locked doors act as solid perimeter collision plugs when unlockedDoorIds is supplied
  if (unlockedDoorIds) {
    for (let i = 0; i < doorList.length; i++) {
      const d = doorList[i];
      if (d && !unlockedDoorIds.has(d.id)) {
        boxes.push({x: d.x, y: d.y, w: d.w, h: d.h, radius: coreR + 2});
      }
    }
  }

  if (canCache) {
    if (solidBoxCache.length >= MAX_CACHED_BOX_ENTRIES) {
      solidBoxCache.shift();
    }
    solidBoxCache.push({
      room,
      roomId,
      rw,
      rh,
      doors: doorList,
      doorsLen: doorList.length,
      activeObstacles: obsList,
      obsLen: obsList.length,
      obsSnapshot: obsList.slice(),
      crates: crateList,
      unbrokenCrateCount,
      unbrokenCrateMask,
      spriteW,
      coreR,
      hasUnlockedDoorSet,
      lockedDoorMask,
      boxes,
    });
  }

  return boxes;
}

/**
 * Iterative 3-pass Circle-vs-AABB depenetration solver against all room walls,
 * locked doors, glass partitions, desks, pillars, crates, and cryo-pods.
 */
export function depenetrateCircle3Pass(
  x: number,
  y: number,
  room: RoomDefinition,
  solidBoxes: SolidCollisionBox[],
  opts?: CollisionSolverOpts,
): {x: number; y: number; collided: boolean; nx: number; ny: number} {
  if (!room) {
    return {x, y, collided: false, nx: 0, ny: 0};
  }
  const safeRoom =
    Array.isArray(room.doors) && room.width > 0 && room.height > 0
      ? room
      : {
          ...room,
          width: room.width || 1200,
          height: room.height || 780,
          doors: Array.isArray(room.doors) ? room.doors : [],
        };
  const boxesList = Array.isArray(solidBoxes) ? solidBoxes : [];
  const spriteW = opts?.spriteWidth ?? STANDEE_SPRITE_WIDTH;
  const spriteH = opts?.spriteHeight ?? STANDEE_SPRITE_HEIGHT;
  const allowAlcoves = opts?.allowDoorwayAlcoves ?? true;
  const unlockedDoorIds = opts?.unlockedDoorIds;

  let nx = x;
  let ny = y;
  let collided = false;
  let normXAcc = 0;
  let normYAcc = 0;

  for (let pass = 0; pass < COLLISION_SUBSTEPS; pass++) {
    const preClamp = clampEntityToRoomPerimeter(
      nx,
      ny,
      safeRoom,
      spriteW,
      spriteH,
      allowAlcoves,
      unlockedDoorIds,
    );
    const dxWall = preClamp.x - nx;
    const dyWall = preClamp.y - ny;
    if (Math.abs(dxWall) > 0.01 || Math.abs(dyWall) > 0.01) {
      collided = true;
      const wLen = Math.hypot(dxWall, dyWall);
      if (wLen > 1e-4) {
        normXAcc += dxWall / wLen;
        normYAcc += dyWall / wLen;
      }
    }
    nx = preClamp.x;
    ny = preClamp.y;

    for (let i = 0; i < boxesList.length; i++) {
      const box = boxesList[i];
      const res = box.triangle
        ? pushCircleOutOfTriangleWithNormal(nx, ny, box.radius, box.triangle)
        : pushCircleOutOfRectWithNormal(
            nx,
            ny,
            box.radius,
            box.x,
            box.y,
            box.w,
            box.h,
          );
      if (res.pushed) {
        collided = true;
        nx = res.x;
        ny = res.y;
        normXAcc += res.nx;
        normYAcc += res.ny;
      }
    }
  }

  const finalClamp = clampEntityToRoomPerimeter(
    nx,
    ny,
    safeRoom,
    spriteW,
    spriteH,
    allowAlcoves,
    unlockedDoorIds,
  );
  if (
    Math.abs(finalClamp.x - nx) > 0.01 ||
    Math.abs(finalClamp.y - ny) > 0.01
  ) {
    collided = true;
    const dxF = finalClamp.x - nx;
    const dyF = finalClamp.y - ny;
    const fLen = Math.hypot(dxF, dyF);
    if (fLen > 1e-4) {
      normXAcc += dxF / fLen;
      normYAcc += dyF / fLen;
    }
  }
  nx = finalClamp.x;
  ny = finalClamp.y;

  const accLen = Math.hypot(normXAcc, normYAcc);
  return {
    x: nx,
    y: ny,
    collided,
    nx: accLen > 1e-4 ? normXAcc / accLen : 0,
    ny: accLen > 1e-4 ? normYAcc / accLen : 0,
  };
}

/**
 * Unified 3-Pass Circle-vs-AABB Depenetration + Tangent Velocity Sliding Solver (`v - dot(v, n) * n`).
 * Shared across Player Operative, AI Combat Partner, All Enemy Archetypes, and Bosses.
 */
export function solveSlidingMovement3Pass(
  x: number,
  y: number,
  vx: number,
  vy: number,
  dt: number,
  room: RoomDefinition,
  activeObstacles: RectObstacle[],
  crates: BreakableCrate[],
  opts?: CollisionSolverOpts,
): SlidingMoveResult {
  const solidBoxes = collectRoomSolidBoxes(room, activeObstacles, crates, opts);
  const stepX = vx * dt;
  const stepY = vy * dt;
  const desiredLen = Math.hypot(stepX, stepY);

  if (desiredLen < 1e-5) {
    const settled = depenetrateCircle3Pass(x, y, room, solidBoxes, opts);
    return {
      x: settled.x,
      y: settled.y,
      collided: settled.collided,
      hitNormalX: settled.nx,
      hitNormalY: settled.ny,
      slideVx: 0,
      slideVy: 0,
    };
  }

  // First move attempt + 3-pass depenetration
  const rawX = x + stepX;
  const rawY = y + stepY;
  const first = depenetrateCircle3Pass(rawX, rawY, room, solidBoxes, opts);

  if (!first.collided) {
    return {
      x: first.x,
      y: first.y,
      collided: false,
      hitNormalX: 0,
      hitNormalY: 0,
      slideVx: vx,
      slideVy: vy,
    };
  }

  // Compute collision surface normal from contact normal or pushback vector
  const pushX = first.x - rawX;
  const pushY = first.y - rawY;
  const pushLen = Math.hypot(pushX, pushY);
  const nx =
    Math.hypot(first.nx, first.ny) > 0.1
      ? first.nx
      : pushLen > 1e-4
        ? pushX / pushLen
        : 0;
  const ny =
    Math.hypot(first.nx, first.ny) > 0.1
      ? first.ny
      : pushLen > 1e-4
        ? pushY / pushLen
        : 0;

  // Tangent velocity projection: v_tan = v - dot(v, n) * n
  const vDotN = vx * nx + vy * ny;
  let tanVx = vx;
  let tanVy = vy;
  if (vDotN < 0) {
    tanVx = vx - vDotN * nx;
    tanVy = vy - vDotN * ny;
  }

  // Slide from the depenetrated contact surface along the projected tangent
  const slid = depenetrateCircle3Pass(
    first.x + tanVx * dt * 0.45,
    first.y + tanVy * dt * 0.45,
    room,
    solidBoxes,
    opts,
  );

  let bestX = first.x;
  let bestY = first.y;
  const firstDisp = Math.hypot(first.x - x, first.y - y);
  const slidDisp = Math.hypot(slid.x - x, slid.y - y);
  if (slidDisp >= firstDisp) {
    bestX = slid.x;
    bestY = slid.y;
  }

  // Axis-slide fallback if caught squarely on a tight corner at an angle
  if (Math.hypot(bestX - x, bestY - y) < desiredLen * 0.25) {
    const axisX = depenetrateCircle3Pass(x + stepX, y, room, solidBoxes, opts);
    const axisY = depenetrateCircle3Pass(x, y + stepY, room, solidBoxes, opts);
    const dispX = Math.hypot(axisX.x - x, axisX.y - y);
    const dispY = Math.hypot(axisY.x - x, axisY.y - y);
    const curDisp = Math.hypot(bestX - x, bestY - y);
    if (dispX > curDisp + 0.15 && dispX >= dispY) {
      bestX = axisX.x;
      bestY = axisX.y;
    } else if (dispY > curDisp + 0.15) {
      bestX = axisY.x;
      bestY = axisY.y;
    }
  }

  return {
    x: bestX,
    y: bestY,
    collided: true,
    hitNormalX: nx,
    hitNormalY: ny,
    slideVx: tanVx,
    slideVy: tanVy,
  };
}

/**
 * 3-pass positional clamping for spawns, knockbacks, flanking waypoints, and boid pushes.
 */
export function clampPosition3Pass(
  x: number,
  y: number,
  room: RoomDefinition,
  activeObstacles: RectObstacle[],
  crates: BreakableCrate[],
  opts?: CollisionSolverOpts,
): {x: number; y: number} {
  const solidBoxes = collectRoomSolidBoxes(room, activeObstacles, crates, opts);
  const res = depenetrateCircle3Pass(x, y, room, solidBoxes, opts);
  return {x: res.x, y: res.y};
}

/**
 * Sweeps a linear path (e.g. Apex Bio-Warden leap) in <=16px increments against
 * all room walls and solid props, stopping cleanly on solid impact before landing
 * via `clampPosition3Pass`.
 */
export function sweepPath3Pass(
  startX: number,
  startY: number,
  targetX: number,
  targetY: number,
  room: RoomDefinition,
  activeObstacles: RectObstacle[],
  crates: BreakableCrate[],
  opts?: CollisionSolverOpts,
): {x: number; y: number; hitObstacle: boolean} {
  const solidBoxes = collectRoomSolidBoxes(room, activeObstacles, crates, opts);
  const dx = targetX - startX;
  const dy = targetY - startY;
  const dist = Math.hypot(dx, dy);
  if (dist < 1e-4) {
    const settled = depenetrateCircle3Pass(startX, startY, room, solidBoxes, opts);
    return {x: settled.x, y: settled.y, hitObstacle: settled.collided};
  }

  const steps = Math.min(64, Math.max(1, Math.ceil(dist / 16)));
  const stepX = dx / steps;
  const stepY = dy / steps;
  let curX = startX;
  let curY = startY;
  let hitObstacle = false;

  for (let s = 1; s <= steps; s++) {
    const candX = curX + stepX;
    const candY = curY + stepY;
    const res = depenetrateCircle3Pass(candX, candY, room, solidBoxes, opts);
    const pushDist = Math.hypot(res.x - candX, res.y - candY);
    if (res.collided && pushDist > 4) {
      curX = res.x;
      curY = res.y;
      hitObstacle = true;
      break;
    }
    curX = res.x;
    curY = res.y;
  }

  const finalRes = depenetrateCircle3Pass(curX, curY, room, solidBoxes, opts);
  return {
    x: finalRes.x,
    y: finalRes.y,
    hitObstacle: hitObstacle || finalRes.collided,
  };
}
