import {clamp} from '../utils/helper';
import {
  BreakableCrate,
  RectObstacle,
  RoomDefinition,
  RoomDoor,
  RoomId,
} from './types';
import {Segment2D} from './raycast';

/**
 * Spatial Constants for 2.5D Standee Clearance, Padded Interior Prop Collision,
 * Doorway Trigger Expansion, Interaction Cushion, and Unclipped Render Bounds.
 */
export const ROOM_WALL_THICKNESS = 18;
export const STANDEE_SPRITE_WIDTH = 36;
export const STANDEE_SPRITE_HEIGHT = 68;

// Solid Interior Prop Collision Padding
export const PROP_PAD_SOUTH = STANDEE_SPRITE_HEIGHT * 0.55; // +37.4px downward front lip
export const PROP_PAD_SIDE = STANDEE_SPRITE_WIDTH * 0.45; // +16.2px outward left/right
export const PROP_PAD_NORTH = 12; // +12px upward back

// Expanded Triggers & Unclipped Render Bounds
export const INTERACT_RADIUS_PAD = 36; // +36px outward on all [E] prop/pickup/console triggers
export const DOOR_TRIGGER_EXPAND = 28; // +28px inward/outward on all 4 doorway sides
export const ROOM_RENDER_CLIP_PAD = 128; // +128px unclipped world margin on all 4 sides

export interface RoomCryoPodProp {
  x: number;
  y: number;
  shattered: boolean;
  vat: boolean;
}

const EMPTY_PODS: readonly RoomCryoPodProp[] = [];

const ROOM_CRYO_PODS: Partial<Record<RoomId, readonly RoomCryoPodProp[]>> = {
  b2_incubation_bay: [
    {x: 155, y: 175, shattered: true, vat: false},
    {x: 410, y: 545, shattered: true, vat: false},
    {x: 710, y: 545, shattered: false, vat: false},
    {x: 965, y: 175, shattered: true, vat: false},
  ],
  b2_cryolab: [
    {x: 108, y: 255, shattered: false, vat: false},
    {x: 108, y: 395, shattered: true, vat: false},
    {x: 108, y: 535, shattered: false, vat: false},
    {x: 1152, y: 240, shattered: false, vat: false},
    {x: 1152, y: 565, shattered: false, vat: false},
  ],
  b2_cryo_vault: [
    {x: 94, y: 305, shattered: false, vat: false},
    {x: 94, y: 425, shattered: false, vat: false},
    {x: 94, y: 545, shattered: false, vat: false},
    {x: 365, y: 220, shattered: false, vat: false},
    {x: 655, y: 220, shattered: true, vat: false},
    {x: 926, y: 185, shattered: false, vat: false},
    {x: 926, y: 515, shattered: false, vat: false},
  ],
  b2_tunnels: [
    {x: 84, y: 235, shattered: true, vat: false},
    {x: 1455, y: 230, shattered: false, vat: true},
  ],
  b1_morgue: [
    {x: 92, y: 545, shattered: false, vat: false},
    {x: 1110, y: 225, shattered: true, vat: false},
  ],
  b1_warden_bay: [
    {x: 165, y: 185, shattered: true, vat: false},
    {x: 1015, y: 225, shattered: false, vat: true},
  ],
};

export function getRoomCryoPods(roomId: RoomId): readonly RoomCryoPodProp[] {
  return ROOM_CRYO_PODS[roomId] ?? EMPTY_PODS;
}

/**
 * Returns true if the obstacle is a recessed floor chasm/sluice or architectural void
 * that should render on the floor layer and use exact unpadded architectural edges.
 */
export function isFloorLevelObstacle(obs: RectObstacle): boolean {
  return (
    obs.kind === 'catwalk_grate' ||
    obs.kind === 'water_puddle' ||
    obs.id === 'quar_sw_void' ||
    obs.id === 'b207_acid_chasm_n' ||
    obs.id === 'b207_acid_chasm_s' ||
    obs.id === 'b207_bridge_gap' ||
    obs.id.includes('sludge_channel')
  );
}

/**
 * Determines whether `(x, y)` inside a Sub-Level B1 room sits in undrained ankle-deep
 * standing water (`water_puddle` tiles or flooded corridor floor outside dry `catwalk_grate` walkways).
 */
export function isB1StandingWaterAt(
  room: RoomDefinition,
  x: number,
  y: number,
  b1WaterDrained: boolean,
): boolean {
  if (b1WaterDrained) return false;
  if (room.floor !== 'B1' && room.id !== 'ext_flooded') return false;

  let onDryGrate = false;
  let onPuddle = false;
  for (let i = 0; i < room.obstacles.length; i++) {
    const o = room.obstacles[i];
    if (x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h) {
      if (o.kind === 'catwalk_grate') {
        onDryGrate = true;
      } else if (o.kind === 'water_puddle') {
        onPuddle = true;
      }
    }
  }
  if (onDryGrate) return false;
  if (onPuddle) return true;
  return room.id === 'b1_flooded_corridor' || room.id === 'ext_flooded';
}

export interface RoomPerimeterBounds {
  floorLeft: number;
  floorRight: number;
  floorTop: number;
  floorBottom: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/**
 * Computes full 4-sided room perimeter clearance for any standee footprint:
 * - North wall: minY = roomFloorTop + spriteHeight * 0.70
 * - South wall: maxY = roomFloorBottom - spriteHeight * 0.25
 * - West wall:  minX = roomFloorLeft + spriteWidth * 0.65
 * - East wall:  maxX = roomFloorRight - spriteWidth * 0.65
 */
export function getRoomPerimeterBounds(
  room: RoomDefinition,
  spriteWidth = STANDEE_SPRITE_WIDTH,
  spriteHeight = STANDEE_SPRITE_HEIGHT,
): RoomPerimeterBounds {
  const floorLeft = ROOM_WALL_THICKNESS;
  const floorRight = room.width - ROOM_WALL_THICKNESS;
  const floorTop = ROOM_WALL_THICKNESS;
  const floorBottom = room.height - ROOM_WALL_THICKNESS;

  return {
    floorLeft,
    floorRight,
    floorTop,
    floorBottom,
    minX: floorLeft + spriteWidth * 0.65,
    maxX: floorRight - spriteWidth * 0.65,
    minY: floorTop + spriteHeight * 0.7,
    maxY: floorBottom - spriteHeight * 0.25,
  };
}

/**
 * Independently clamps `x` and `y` against all 4 room perimeter walls and diagonal corners,
 * while permitting smooth recessed entry into perimeter doorway alcoves/thresholds.
 */
export function clampEntityToRoomPerimeter(
  x: number,
  y: number,
  room: RoomDefinition,
  spriteWidth = STANDEE_SPRITE_WIDTH,
  spriteHeight = STANDEE_SPRITE_HEIGHT,
  allowDoorwayAlcoves = true,
  unlockedDoorIds?: Set<string>,
): {x: number; y: number} {
  const b = getRoomPerimeterBounds(room, spriteWidth, spriteHeight);
  let effMinX = b.minX;
  let effMaxX = b.maxX;
  let effMinY = b.minY;
  let effMaxY = b.maxY;

  if (allowDoorwayAlcoves) {
    for (let i = 0; i < room.doors.length; i++) {
      const d = room.doors[i];
      if (unlockedDoorIds && !unlockedDoorIds.has(d.id)) {
        continue;
      }
      if (d.orientation === 'horizontal') {
        const margin = Math.min(14, d.w * 0.14);
        if (x >= d.x + margin && x <= d.x + d.w - margin) {
          if (d.y <= 36) {
            // North perimeter doorway threshold alcove
            effMinY = Math.min(effMinY, Math.max(28, b.minY - 22));
          } else if (d.y + d.h >= room.height - 36) {
            // South perimeter doorway threshold alcove
            effMaxY = Math.max(effMaxY, Math.min(room.height - 20, b.maxY + 14));
          }
        }
      } else {
        const margin = Math.min(14, d.h * 0.14);
        if (y >= d.y + margin && y <= d.y + d.h - margin) {
          if (d.x <= 36) {
            // West perimeter doorway threshold alcove
            effMinX = Math.min(effMinX, Math.max(24, b.minX - 18));
          } else if (d.x + d.w >= room.width - 36) {
            // East perimeter doorway threshold alcove
            effMaxX = Math.max(effMaxX, Math.min(room.width - 24, b.maxX + 18));
          }
        }
      }
    }
  }

  return {
    x: clamp(x, effMinX, Math.max(effMinX, effMaxX)),
    y: clamp(y, effMinY, Math.max(effMinY, effMaxY)),
  };
}

export interface PaddedBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Computes a padded collision box for a solid interior prop (`+spriteHeight * 0.55` South,
 * `+spriteWidth * 0.45` Left/Right, `+12px` North) with smart corridor & doorway safety
 * so narrow passageways and adjacent elevator/corridor doors NEVER seal shut!
 */
export function getPaddedPropBox(
  rawX: number,
  rawY: number,
  rawW: number,
  rawH: number,
  room: RoomDefinition,
  isFloorArchitectural = false,
  scaleMult = 1,
): PaddedBox {
  if (isFloorArchitectural) {
    return {x: rawX, y: rawY, w: rawW, h: rawH};
  }

  const perim = getRoomPerimeterBounds(room);
  const minPassageHalf = 46; // Preserves walkable passages where raw gap was walkable

  let padL = PROP_PAD_SIDE * scaleMult;
  let padR = PROP_PAD_SIDE * scaleMult;
  let padN = PROP_PAD_NORTH * scaleMult;
  let padS = PROP_PAD_SOUTH * scaleMult;

  // 1. Preserve perimeter corridor passages if the prop wasn't flush against that wall
  const gapWest = rawX - perim.minX;
  if (gapWest > 34 && gapWest - padL < minPassageHalf) {
    padL = Math.max(4, gapWest - minPassageHalf);
  }
  const gapEast = perim.maxX - (rawX + rawW);
  if (gapEast > 34 && gapEast - padR < minPassageHalf) {
    padR = Math.max(4, gapEast - minPassageHalf);
  }
  const gapNorth = rawY - perim.minY;
  if (gapNorth > 30 && gapNorth - padN < 38) {
    padN = Math.max(2, gapNorth - 38);
  }
  const gapSouth = perim.maxY - (rawY + rawH);
  if (gapSouth > 36 && gapSouth - padS < minPassageHalf) {
    padS = Math.max(6, gapSouth - minPassageHalf);
  }

  // 2. Never pad across an adjacent doorway opening or elevator threshold mat
  for (let i = 0; i < room.doors.length; i++) {
    const d = room.doors[i];
    const doorLeft = d.x - 18;
    const doorRight = d.x + d.w + 18;
    const doorTop = d.y - 18;
    const doorBot = d.y + d.h + 18;

    const overlapsX = rawX - padL < doorRight && rawX + rawW + padR > doorLeft;
    const overlapsY = rawY - padN < doorBot && rawY + rawH + padS > doorTop;

    if (overlapsX && rawY + rawH <= d.y + 6 && rawY + rawH + padS > doorTop) {
      padS = Math.max(0, d.y - 4 - (rawY + rawH));
    }
    if (overlapsX && rawY >= d.y + d.h - 6 && rawY - padN < doorBot) {
      padN = Math.max(0, rawY - (d.y + d.h + 4));
    }
    if (overlapsY && rawX + rawW <= d.x + 6 && rawX + rawW + padR > doorLeft) {
      padR = Math.max(0, d.x - 4 - (rawX + rawW));
    }
    if (overlapsY && rawX >= d.x + d.w - 6 && rawX - padL < doorRight) {
      padL = Math.max(0, rawX - (d.x + d.w + 4));
    }
  }

  return {
    x: rawX - padL,
    y: rawY - padN,
    w: rawW + padL + padR,
    h: rawH + padN + padS,
  };
}

export interface Triangle2D {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  cx: number;
  cy: number;
}

export function getOctagonalCornerTriangle(obs: RectObstacle): Triangle2D {
  const {x, y, w, h} = obs;
  const id = obs.id.toLowerCase();
  const chamfer =
    obs.chamfer ??
    (id.includes('_ne')
      ? 'ne'
      : id.includes('_sw')
        ? 'sw'
        : id.includes('_se')
          ? 'se'
          : 'nw');
  if (chamfer === 'ne') {
    return {ax: x, ay: y, bx: x + w, by: y, cx: x + w, cy: y + h};
  }
  if (chamfer === 'sw') {
    return {ax: x, ay: y, bx: x + w, by: y + h, cx: x, cy: y + h};
  }
  if (chamfer === 'se') {
    return {ax: x + w, ay: y, bx: x + w, by: y + h, cx: x, cy: y + h};
  }
  return {ax: x, ay: y, bx: x + w, by: y, cx: x, cy: y + h};
}

function closestPointOnSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): {x: number; y: number; distSq: number} {
  const sx = x2 - x1;
  const sy = y2 - y1;
  const lenSq = sx * sx + sy * sy;
  const t = lenSq > 1e-6 ? clamp(((px - x1) * sx + (py - y1) * sy) / lenSq, 0, 1) : 0;
  const qx = x1 + t * sx;
  const qy = y1 + t * sy;
  const dx = px - qx;
  const dy = py - qy;
  return {x: qx, y: qy, distSq: dx * dx + dy * dy};
}

function isPointInTriangle(
  px: number,
  py: number,
  tri: Triangle2D,
): boolean {
  const s1 = (px - tri.bx) * (tri.ay - tri.by) - (tri.ax - tri.bx) * (py - tri.by);
  const s2 = (px - tri.cx) * (tri.by - tri.cy) - (tri.bx - tri.cx) * (py - tri.cy);
  const s3 = (px - tri.ax) * (tri.cy - tri.ay) - (tri.cx - tri.ax) * (py - tri.ay);
  const hasNeg = s1 < 0 || s2 < 0 || s3 < 0;
  const hasPos = s1 > 0 || s2 > 0 || s3 > 0;
  return !(hasNeg && hasPos);
}

export function pushCircleOutOfTriangleWithNormal(
  px: number,
  py: number,
  r: number,
  tri: Triangle2D,
): {x: number; y: number; pushed: boolean; nx: number; ny: number} {
  const e1 = closestPointOnSegment(px, py, tri.ax, tri.ay, tri.bx, tri.by);
  const e2 = closestPointOnSegment(px, py, tri.bx, tri.by, tri.cx, tri.cy);
  const e3 = closestPointOnSegment(px, py, tri.cx, tri.cy, tri.ax, tri.ay);

  let best = e1;
  if (e2.distSq < best.distSq) best = e2;
  if (e3.distSq < best.distSq) best = e3;

  const inside = isPointInTriangle(px, py, tri);
  if (!inside && best.distSq >= r * r) {
    return {x: px, y: py, pushed: false, nx: 0, ny: 0};
  }

  const dist = Math.sqrt(best.distSq);
  let nx = 0;
  let ny = 0;
  if (dist > 1e-5) {
    nx = inside ? (best.x - px) / dist : (px - best.x) / dist;
    ny = inside ? (best.y - py) / dist : (py - best.y) / dist;
  } else {
    // Fallback outward normal away from triangle centroid
    const centX = (tri.ax + tri.bx + tri.cx) / 3;
    const centY = (tri.ay + tri.by + tri.cy) / 3;
    const dcx = px - centX;
    const dcy = py - centY;
    const dcLen = Math.hypot(dcx, dcy);
    nx = dcLen > 1e-4 ? dcx / dcLen : 0.7071;
    ny = dcLen > 1e-4 ? dcy / dcLen : 0.7071;
  }

  return {
    x: best.x + nx * r,
    y: best.y + ny * r,
    pushed: true,
    nx,
    ny,
  };
}

function pushCircleOutOfRect(
  cx: number,
  cy: number,
  r: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
): {x: number; y: number} {
  const closestX = clamp(cx, rx, rx + rw);
  const closestY = clamp(cy, ry, ry + rh);
  const dx = cx - closestX;
  const dy = cy - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= r * r) {
    return {x: cx, y: cy};
  }

  if (distSq > 1e-5) {
    const dist = Math.sqrt(distSq);
    const overlap = r - dist;
    return {
      x: cx + (dx / dist) * overlap,
      y: cy + (dy / dist) * overlap,
    };
  }

  // Center is strictly inside `[rx, ry, rw, rh]` -> push out via nearest edge!
  const dLeft = cx - rx;
  const dRight = rx + rw - cx;
  const dTop = cy - ry;
  const dBot = ry + rh - cy;
  const minEdge = Math.min(dLeft, dRight, dTop, dBot);

  if (minEdge === dBot) return {x: cx, y: ry + rh + r};
  if (minEdge === dTop) return {x: cx, y: ry - r};
  if (minEdge === dLeft) return {x: rx - r, y: cy};
  return {x: rx + rw + r, y: cy};
}

/**
 * Resolves full standee collision against all padded solid interior props
 * (obstacles, unbroken crates, and 2.5D upright cryo pods) + 4-sided room perimeter!
 */
export function resolveEntityRoomCollision(
  x: number,
  y: number,
  room: RoomDefinition,
  activeObstacles: RectObstacle[],
  crates: BreakableCrate[],
  opts?: {
    spriteWidth?: number;
    spriteHeight?: number;
    footCoreRadius?: number;
    allowDoorwayAlcoves?: boolean;
    unlockedDoorIds?: Set<string>;
  },
): {x: number; y: number} {
  const spriteW = opts?.spriteWidth ?? STANDEE_SPRITE_WIDTH;
  const spriteH = opts?.spriteHeight ?? STANDEE_SPRITE_HEIGHT;
  const scaleMult = clamp(spriteW / STANDEE_SPRITE_WIDTH, 0.85, 1.35);
  const coreR = opts?.footCoreRadius ?? 6;
  const allowAlcoves = opts?.allowDoorwayAlcoves ?? true;
  const unlockedDoorIds = opts?.unlockedDoorIds;
  const pods = getRoomCryoPods(room.id);

  let nx = x;
  let ny = y;

  // Iterative 3-substep Circle-vs-AABB depenetration across perimeter, obstacles, crates, pods & locked doors
  for (let pass = 0; pass < 3; pass++) {
    const pre = clampEntityToRoomPerimeter(
      nx,
      ny,
      room,
      spriteW,
      spriteH,
      allowAlcoves,
      unlockedDoorIds,
    );
    nx = pre.x;
    ny = pre.y;

    for (let i = 0; i < activeObstacles.length; i++) {
      const o = activeObstacles[i];
      if (o.solid === false) continue;
      if (o.kind === 'octagonal_corner') {
        const tri = getOctagonalCornerTriangle(o);
        const rTri = Math.max(16, spriteW * 0.48);
        const res = pushCircleOutOfTriangleWithNormal(nx, ny, rTri, tri);
        nx = res.x;
        ny = res.y;
        continue;
      }
      const floorArch = isFloorLevelObstacle(o);
      const rUse = floorArch ? Math.max(16, spriteW * 0.48) : coreR;
      const pb = getPaddedPropBox(
        o.x,
        o.y,
        o.w,
        o.h,
        room,
        floorArch,
        scaleMult,
      );
      const res = pushCircleOutOfRect(nx, ny, rUse, pb.x, pb.y, pb.w, pb.h);
      nx = res.x;
      ny = res.y;
    }

    for (let i = 0; i < crates.length; i++) {
      const c = crates[i];
      if (c.broken || c.roomId !== room.id) continue;
      const pb = getPaddedPropBox(c.x, c.y, c.w, c.h, room, false, scaleMult);
      const res = pushCircleOutOfRect(nx, ny, coreR, pb.x, pb.y, pb.w, pb.h);
      nx = res.x;
      ny = res.y;
    }

    for (let i = 0; i < pods.length; i++) {
      const pod = pods[i];
      const pb = getPaddedPropBox(
        pod.x - 22,
        pod.y - 18,
        44,
        32,
        room,
        false,
        scaleMult,
      );
      const res = pushCircleOutOfRect(nx, ny, coreR, pb.x, pb.y, pb.w, pb.h);
      nx = res.x;
      ny = res.y;
    }

    if (unlockedDoorIds) {
      for (let i = 0; i < room.doors.length; i++) {
        const d = room.doors[i];
        if (!unlockedDoorIds.has(d.id)) {
          const res = pushCircleOutOfRect(
            nx,
            ny,
            coreR + 2,
            d.x,
            d.y,
            d.w,
            d.h,
          );
          nx = res.x;
          ny = res.y;
        }
      }
    }
  }

  // Final authoritative 4-sided perimeter & diagonal corner clamp
  return clampEntityToRoomPerimeter(
    nx,
    ny,
    room,
    spriteW,
    spriteH,
    allowAlcoves,
    unlockedDoorIds,
  );
}

/**
 * Automatically nudges any spawn point, pickup, or collectible cleanly outside
 * padded solid prop bounds while keeping it inside the walkable room perimeter!
 */
export function nudgePointOutOfPaddedProps(
  x: number,
  y: number,
  room: RoomDefinition,
  activeObstacles: RectObstacle[],
  crates: BreakableCrate[],
): {x: number; y: number} {
  let pos = {x, y};
  for (let pass = 0; pass < 3; pass++) {
    pos = resolveEntityRoomCollision(
      pos.x,
      pos.y,
      room,
      activeObstacles,
      crates,
      {
        footCoreRadius: 5,
        allowDoorwayAlcoves: true,
      },
    );
  }
  return pos;
}

/**
 * Checks whether `(px, py)` can trigger a doorway transition / `[E]` door interaction,
 * expanding the doorway rect inward/outward by `+28px` on all 4 sides!
 */
export function isPlayerInExpandedDoorTrigger(
  px: number,
  py: number,
  door: RoomDoor,
  baseInteractRadius: number,
): boolean {
  const rx = door.x - DOOR_TRIGGER_EXPAND;
  const ry = door.y - DOOR_TRIGGER_EXPAND;
  const rw = door.w + DOOR_TRIGGER_EXPAND * 2;
  const rh = door.h + DOOR_TRIGGER_EXPAND * 2;

  const closestX = clamp(px, rx, rx + rw);
  const closestY = clamp(py, ry, ry + rh);
  const dist = Math.hypot(px - closestX, py - closestY);
  return dist <= baseInteractRadius + INTERACT_RADIUS_PAD;
}

/**
 * Ensures a shoulder-mounted raycast origin `(rawX, rawY)` NEVER starts outside the room
 * or inside a `blocksLight` wall/pillar/crate's 2D floor footprint (e.g. when the character
 * stands flush south of a pillar so `shoulderY = entity.y - spriteHeight * 0.62` projects over it).
 */
export function computeSafeRaycastOrigin(
  rawX: number,
  rawY: number,
  footX: number,
  footY: number,
  room: RoomDefinition,
  activeObstacles: RectObstacle[],
  crates: BreakableCrate[],
): {x: number; y: number} {
  const margin = 4;
  let ox = clamp(rawX, margin, room.width - margin);
  let oy = clamp(rawY, margin, room.height - margin);

  const nudgeOutOfOccluder = (rx: number, ry: number, rw: number, rh: number) => {
    const pad = 2.5;
    if (
      ox >= rx - pad &&
      ox <= rx + rw + pad &&
      oy >= ry - pad &&
      oy <= ry + rh + pad
    ) {
      // Push toward the side where the operative's feet actually stand!
      if (footY >= ry + rh) {
        oy = ry + rh + pad;
      } else if (footY <= ry) {
        oy = ry - pad;
      } else if (footX <= rx) {
        ox = rx - pad;
      } else if (footX >= rx + rw) {
        ox = rx + rw + pad;
      } else {
        const res = pushCircleOutOfRect(ox, oy, pad, rx, ry, rw, rh);
        ox = res.x;
        oy = res.y;
      }
    }
  };

  for (let i = 0; i < activeObstacles.length; i++) {
    const o = activeObstacles[i];
    if (!o.blocksLight) continue;
    nudgeOutOfOccluder(o.x, o.y, o.w, o.h);
  }

  for (let i = 0; i < crates.length; i++) {
    const c = crates[i];
    if (c.broken || c.roomId !== room.id) continue;
    nudgeOutOfOccluder(c.x, c.y, c.w, c.h);
  }

  ox = clamp(ox, margin, room.width - margin);
  oy = clamp(oy, margin, room.height - margin);
  return {x: ox, y: oy};
}

/**
 * Tests if a chest-height ray `(ox, oy)` along `angle` hits an upright 2.5D standee entity
 * (checking both torso/chest height and lower-body/foot circles so chest-height barrels
 * never miss upright enemies, crawlers, or bosses!).
 */
export function rayStandeeHitDistance(
  ox: number,
  oy: number,
  angle: number,
  entityX: number,
  entityY: number,
  radius: number,
  chestLift: number,
  maxDist: number,
  rayCircleFn: (
    ox: number,
    oy: number,
    angle: number,
    cx: number,
    cy: number,
    r: number,
    maxD: number,
  ) => number | null,
): number | null {
  const dChest = rayCircleFn(
    ox,
    oy,
    angle,
    entityX,
    entityY - chestLift,
    radius,
    maxDist,
  );
  const dMid = rayCircleFn(
    ox,
    oy,
    angle,
    entityX,
    entityY - chestLift * 0.45,
    radius,
    maxDist,
  );
  const dFoot = rayCircleFn(
    ox,
    oy,
    angle,
    entityX,
    entityY,
    radius * 0.92,
    maxDist,
  );

  let best: number | null = null;
  if (dChest !== null && (best === null || dChest < best)) best = dChest;
  if (dMid !== null && (best === null || dMid < best)) best = dMid;
  if (dFoot !== null && (best === null || dFoot < best)) best = dFoot;
  return best;
}

export type UnusedSegRef = Segment2D;
