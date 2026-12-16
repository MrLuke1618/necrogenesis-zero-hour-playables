import {THEME, getConfig} from '../constants';
import {clamp, drawAsset} from '../utils/helper';
import {isDevSandboxRoom} from './devSandbox';
import {isDifficultyAtLeast} from './difficulty';
import {getActiveGraphicsProfile} from './graphicsSettings';
import {
  GlowColorKey,
  drawCachedGlowStamp,
  isRectInViewportFrustum,
} from './objectPools';
import {
  INTERACT_RADIUS_PAD,
  RoomCryoPodProp,
  getOctagonalCornerTriangle,
} from './spatialCollision';
import {getCachedVignetteCanvas} from './visualFilters';
import {
  CeilingLight,
  DifficultyId,
  FlashlightOperationalState,
  OperativeId,
  RectObstacle,
  RoomDefinition,
  RoomId,
  SocketedEmblemKey,
  ZappingLockerClaims,
  ZappingLockerId,
} from './types';

/**
 * 2.5D PSEUDO-3D PARALLAX ENGINE, MULTI-LAYERED FLOOR DEPTH,
 * STORYTELLING PROPS & ZERO-GC ATMOSPHERIC PARTICLE SYSTEM
 */
export const PARALLAX_DEPTH_FACTOR = 0.18;

export interface ExtrudedBox25D {
  bx0: number;
  by0: number;
  bx1: number;
  by1: number;
  tx0: number;
  ty0: number;
  tx1: number;
  ty1: number;
}

const SCRATCH_BOX: ExtrudedBox25D = {
  bx0: 0,
  by0: 0,
  bx1: 0,
  by1: 0,
  tx0: 0,
  ty0: 0,
  tx1: 0,
  ty1: 0,
};

export function computeExtrudedBox(
  x: number,
  y: number,
  w: number,
  h: number,
  vpX: number,
  vpY: number,
  heightScale: number,
  out: ExtrudedBox25D = SCRATCH_BOX,
): ExtrudedBox25D {
  const k = PARALLAX_DEPTH_FACTOR * heightScale;
  const maxX = 34 * heightScale;
  const maxUp = 32 * heightScale;
  const maxDown = 26 * heightScale;

  const bx0 = x;
  const by0 = y;
  const bx1 = x + w;
  const by1 = y + h;

  out.bx0 = bx0;
  out.by0 = by0;
  out.bx1 = bx1;
  out.by1 = by1;
  out.tx0 = bx0 + clamp((bx0 - vpX) * k, -maxX, maxX);
  out.ty0 = by0 + clamp((by0 - vpY) * k, -maxUp, maxDown);
  out.tx1 = bx1 + clamp((bx1 - vpX) * k, -maxX, maxX);
  out.ty1 = by1 + clamp((by1 - vpY) * k, -maxUp, maxDown);
  return out;
}

export function computeExtrudedOffset(
  wx: number,
  wy: number,
  vpX: number,
  vpY: number,
  heightScale: number,
): {dx: number; dy: number} {
  const k = PARALLAX_DEPTH_FACTOR * heightScale;
  return {
    dx: clamp((wx - vpX) * k, -34 * heightScale, 34 * heightScale),
    dy: clamp((wy - vpY) * k, -32 * heightScale, 26 * heightScale),
  };
}

/**
 * Exact radial 2.5D painter's sort key: squared distance from the camera
 * vanishing point `(vpX, vpY)` to the closest point on the AABB `[x, y, x+w, y+h]`.
 * Drawing from largest `distSq` (farthest) to smallest `distSq` (closest) guarantees
 * entities behind a south wall are occluded by its roof cap, while entities in front
 * of a north/south/east/west wall stand cleanly in front of its vertical face!
 */
export function computeVpDistSq(
  x: number,
  y: number,
  w: number,
  h: number,
  vpX: number,
  vpY: number,
): number {
  const qx = clamp(vpX, x, x + w);
  const qy = clamp(vpY, y, y + h);
  const dx = qx - vpX;
  const dy = qy - vpY;
  return dx * dx + dy * dy;
}

export interface ViewportFrustumBounds {
  camX: number;
  camY: number;
  viewW: number;
  viewH: number;
  zoom: number;
}

export interface WorldRectFrustumBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface FloorDepthRenderOptions {
  staticOnly?: boolean;
  dynamicOnly?: boolean;
  frustumBounds?: WorldRectFrustumBounds;
}

function resolveWorldFrustumBounds(
  roomWidth: number,
  roomHeight: number,
  frustum?: ViewportFrustumBounds,
  explicit?: WorldRectFrustumBounds,
): WorldRectFrustumBounds {
  if (explicit) return explicit;
  if (!frustum) {
    return {minX: 0, minY: 0, maxX: roomWidth, maxY: roomHeight};
  }
  const z = Math.max(0.05, frustum.zoom);
  const pad = 120;
  return {
    minX: frustum.camX - pad,
    minY: frustum.camY - pad,
    maxX: frustum.camX + frustum.viewW / z + pad,
    maxY: frustum.camY + frustum.viewH / z + pad,
  };
}

export interface SceneLightQuery {
  flashlightState: FlashlightOperationalState;
  flashlightOriginX: number;
  flashlightOriginY: number;
  flashlightAngle: number;
  flashlightHalfAngle: number;
  flashlightRange: number;
  flashlightIntensity: number;
  lights: CeilingLight[];
  timeSec: number;
  frustum?: ViewportFrustumBounds;
}

function ceilingLightToGlowKey(color: CeilingLight['color']): GlowColorKey {
  switch (color) {
    case '#D90429':
      return 'crimson';
    case '#2EC4B6':
      return 'emerald';
    case '#67E8F9':
      return 'cyan';
    case '#84CC16':
      return 'emerald';
    case '#FFF3B0':
      return 'white';
    default:
      return 'amber';
  }
}

/**
 * Computes how strongly a vertical wall face at `(mx, my)` with outward normal `(nx, ny)`
 * is illuminated by the operative's tactical flashlight and nearby emergency lights.
 */
function computeWallFaceLighting(
  mx: number,
  my: number,
  nx: number,
  ny: number,
  lq: SceneLightQuery,
): {intensity: number; tintR: number; tintG: number; tintB: number} {
  let bestI = 0.08;
  let rAcc = 30;
  let gAcc = 41;
  let bAcc = 59;

  // 1. Tactical Flashlight directional normal shading
  if (lq.flashlightState !== 'OFF' && lq.flashlightIntensity > 0.02) {
    const toLightX = lq.flashlightOriginX - mx;
    const toLightY = lq.flashlightOriginY - my;
    const dist = Math.hypot(toLightX, toLightY);
    if (dist > 1 && dist < lq.flashlightRange * 1.08) {
      const ndotl = (toLightX * nx + toLightY * ny) / dist;
      if (ndotl > 0.02) {
        if (lq.flashlightState === 'EMERGENCY_RED') {
          const att = Math.max(0, 1 - dist / 125) * ndotl * 0.65;
          if (att > bestI) {
            bestI = att;
            rAcc = 217;
            gAcc = 24;
            bAcc = 52;
          }
        } else {
          const angFromPlayer = Math.atan2(-toLightY, -toLightX);
          const diff = Math.abs(
            Math.atan2(
              Math.sin(angFromPlayer - lq.flashlightAngle),
              Math.cos(angFromPlayer - lq.flashlightAngle),
            ),
          );
          if (diff <= lq.flashlightHalfAngle * 1.18) {
            const coneFalloff =
              1 - Math.pow(diff / (lq.flashlightHalfAngle * 1.18), 2);
            const distFalloff = Math.max(0, 1 - dist / lq.flashlightRange);
            const att =
              ndotl * coneFalloff * distFalloff * lq.flashlightIntensity * 0.95;
            if (att > bestI) {
              bestI = att;
              if (lq.flashlightState === 'LOW_FLICKER') {
                rAcc = 224;
                gAcc = 159;
                bAcc = 62;
              } else {
                rAcc = 255;
                gAcc = 243;
                bAcc = 176;
              }
            }
          }
        }
      }
    }
  }

  // 2. Nearest Emergency Ceiling Light shading
  for (let i = 0; i < lq.lights.length; i++) {
    const lt = lq.lights[i];
    const dx = lt.x - mx;
    const dy = lt.y - my;
    const dist = Math.hypot(dx, dy);
    if (dist > 1 && dist < lt.radius * 1.25) {
      const ndotl = Math.max(0.2, (dx * nx + dy * ny) / dist);
      const flick =
        0.82 + 0.18 * Math.sin(lq.timeSec * lt.flickerSpeed + lt.flickerPhase);
      const att =
        (1 - dist / (lt.radius * 1.25)) * ndotl * lt.intensity * flick * 0.85;
      if (att > bestI) {
        bestI = att;
        if (lt.color === '#D90429') {
          rAcc = 217;
          gAcc = 20;
          bAcc = 48;
        } else if (lt.color === '#2EC4B6') {
          rAcc = 46;
          gAcc = 196;
          bAcc = 182;
        } else if (lt.color === '#67E8F9') {
          rAcc = 103;
          gAcc = 232;
          bAcc = 249;
        } else if (lt.color === '#84CC16') {
          rAcc = 132;
          gAcc = 204;
          bAcc = 22;
        } else if (lt.color === '#FFF3B0') {
          rAcc = 255;
          gAcc = 243;
          bAcc = 176;
        } else {
          rAcc = 244;
          gAcc = 162;
          bAcc = 97;
        }
      }
    }
  }

  return {
    intensity: clamp(bestI, 0.06, 0.95),
    tintR: rAcc,
    tintG: gAcc,
    tintB: bAcc,
  };
}

function drawWallQuadFace(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  tx1: number,
  ty1: number,
  tx0: number,
  ty0: number,
  nx: number,
  ny: number,
  lq: SceneLightQuery,
  opts: {
    baseDarkHex?: string;
    hazardTrim?: boolean;
    hasConduit?: boolean;
    hasMonitor?: boolean;
    hasBloodSmear?: boolean;
    seedIndex?: number;
  },
) {
  const mx = (x0 + x1) * 0.5;
  const my = (y0 + y1) * 0.5;
  const light = computeWallFaceLighting(mx, my, nx, ny, lq);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineTo(tx1, ty1);
  ctx.lineTo(tx0, ty0);
  ctx.closePath();

  // Fast solid lit wall fill (zero per-wall createLinearGradient / ctx.clip churn)
  const litR = Math.round(24 + light.tintR * light.intensity * 0.3);
  const litG = Math.round(32 + light.tintG * light.intensity * 0.3);
  const litB = Math.round(44 + light.tintB * light.intensity * 0.3);
  ctx.fillStyle = opts.baseDarkHex
    ? light.intensity > 0.14
      ? `rgb(${litR}, ${litG}, ${litB})`
      : opts.baseDarkHex
    : `rgb(${litR}, ${litG}, ${litB})`;
  ctx.fill();

  // Steel panel vertical seams along the wall face
  const segLen = Math.hypot(x1 - x0, y1 - y0);
  const panels = Math.max(1, Math.floor(segLen / 64));
  ctx.strokeStyle = 'rgba(7, 9, 13, 0.55)';
  ctx.lineWidth = 1.2;
  for (let p = 1; p < panels; p++) {
    const u = p / panels;
    const bx = x0 + (x1 - x0) * u;
    const by = y0 + (y1 - y0) * u;
    const rx = tx0 + (tx1 - tx0) * u;
    const ry = ty0 + (ty1 - ty0) * u;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(rx, ry);
    ctx.stroke();
  }

  // Yellow-and-black industrial hazard trim along the lower skirting (near base footprint)
  if (opts.hazardTrim && segLen >= 42) {
    const sk0x = x0 + (tx0 - x0) * 0.24;
    const sk0y = y0 + (ty0 - y0) * 0.24;
    const sk1x = x1 + (tx1 - x1) * 0.24;
    const sk1y = y1 + (ty1 - y1) * 0.24;

    ctx.fillStyle = '#090D14';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.lineTo(sk1x, sk1y);
    ctx.lineTo(sk0x, sk0y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = `rgba(244, 162, 97, ${0.42 + light.intensity * 0.45})`;
    ctx.lineWidth = 2.4;
    const stripeStep = 16;
    const stripeCount = Math.min(28, Math.floor(segLen / stripeStep));
    for (let s = 0; s <= stripeCount; s += 2) {
      const u0 = s / Math.max(1, stripeCount);
      const u1 = Math.min(1, (s + 0.8) / Math.max(1, stripeCount));
      ctx.beginPath();
      ctx.moveTo(x0 + (x1 - x0) * u0, y0 + (y1 - y0) * u0);
      ctx.lineTo(sk0x + (sk1x - sk0x) * u1, sk0y + (sk1y - sk0y) * u1);
      ctx.stroke();
    }
  }

  // Wall-mounted steel conduit pipe at mid-height
  if (opts.hasConduit && segLen >= 70) {
    const c0x = x0 + (tx0 - x0) * 0.58;
    const c0y = y0 + (ty0 - y0) * 0.58;
    const c1x = x1 + (tx1 - x1) * 0.58;
    const c1y = y1 + (ty1 - y1) * 0.58;
    ctx.strokeStyle = '#090D14';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(c0x, c0y);
    ctx.lineTo(c1x, c1y);
    ctx.stroke();

    ctx.strokeStyle = `rgba(148, 163, 184, ${0.35 + light.intensity * 0.45})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(c0x, c0y);
    ctx.lineTo(c1x, c1y);
    ctx.stroke();
  }

  // Directional crimson blood smear across lower/mid wall face
  if (opts.hasBloodSmear && segLen >= 60) {
    const smU = 0.35 + ((opts.seedIndex ?? 1) % 3) * 0.14;
    const sx = x0 + (x1 - x0) * smU + (tx0 - x0) * 0.38;
    const sy = y0 + (y1 - y0) * smU + (ty0 - y0) * 0.38;
    ctx.fillStyle = 'rgba(153, 10, 28, 0.72)';
    ctx.beginPath();
    ctx.ellipse(sx, sy, 12, 4.5, 0.18, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flickering recessed wall telemetry monitor on wide interior faces
  if (opts.hasMonitor && segLen >= 130) {
    const mU = 0.5;
    const mBx = x0 + (x1 - x0) * mU;
    const mBy = y0 + (y1 - y0) * mU;
    const mTx = tx0 + (tx1 - tx0) * mU;
    const mTy = ty0 + (ty1 - ty0) * mU;
    const cx = mBx + (mTx - mBx) * 0.62;
    const cy = mBy + (mTy - mBy) * 0.62;
    const flickOn = Math.sin(lq.timeSec * 9.5 + (opts.seedIndex ?? 0)) > -0.65;
    ctx.fillStyle = '#05080D';
    ctx.fillRect(cx - 13, cy - 5, 26, 10);
    ctx.fillStyle = flickOn
      ? 'rgba(46, 196, 182, 0.72)'
      : 'rgba(217, 4, 41, 0.55)';
    ctx.fillRect(cx - 11, cy - 3.5, 22, 7);
  }

  // Subtle roof-edge bevel highlight + dynamic flashlight / emergency light rim wash directly on quad
  if (getActiveGraphicsProfile().shadowQuality !== 'simple') {
    ctx.strokeStyle = 'rgba(56, 75, 102, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tx0, ty0);
    ctx.lineTo(tx1, ty1);
    ctx.stroke();
  }

  if (light.intensity > 0.14) {
    ctx.fillStyle = `rgba(${light.tintR}, ${light.tintG}, ${light.tintB}, ${
      (light.intensity - 0.1) * 0.22
    })`;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.lineTo(tx1, ty1);
    ctx.lineTo(tx0, ty0);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();

  // Crisp bevel seam outline
  ctx.strokeStyle = '#070A10';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineTo(tx1, ty1);
  ctx.lineTo(tx0, ty0);
  ctx.closePath();
  ctx.stroke();
}

function drawArmoredRoofCap(
  ctx: CanvasRenderingContext2D,
  b: ExtrudedBox25D,
  accentStroke = '#334155',
  fillHex = '#090D14',
) {
  const rw = b.tx1 - b.tx0;
  const rh = b.ty1 - b.ty0;
  if (rw <= 0.5 || rh <= 0.5) return;

  ctx.save();
  ctx.fillStyle = fillHex;
  ctx.fillRect(b.tx0, b.ty0, rw, rh);

  ctx.strokeStyle = accentStroke;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(b.tx0, b.ty0, rw, rh);

  if (rw > 14 && rh > 14 && getActiveGraphicsProfile().shadowQuality !== 'simple') {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(b.tx0 + 4, b.ty0 + 4, rw - 8, rh - 8);

    // Structural corner rivets
    ctx.fillStyle = '#475569';
    const pts = [
      [b.tx0 + 4, b.ty0 + 4],
      [b.tx1 - 4, b.ty0 + 4],
      [b.tx0 + 4, b.ty1 - 4],
      [b.tx1 - 4, b.ty1 - 4],
    ];
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(pts[i][0] - 1, pts[i][1] - 1, 2, 2);
    }
  }
  ctx.restore();
}

function drawExtrudedPrismFaces(
  ctx: CanvasRenderingContext2D,
  b: ExtrudedBox25D,
  lq: SceneLightQuery,
  opts: {
    baseDarkHex?: string;
    hazardTrim?: boolean;
    hasConduit?: boolean;
    hasMonitor?: boolean;
    hasBloodSmear?: boolean;
    seedIndex?: number;
  },
) {
  // North vertical face (visible when roof shifts south of north base edge)
  if (b.ty0 > b.by0 + 0.4) {
    drawWallQuadFace(
      ctx,
      b.bx0,
      b.by0,
      b.bx1,
      b.by0,
      b.tx1,
      b.ty0,
      b.tx0,
      b.ty0,
      0,
      -1,
      lq,
      opts,
    );
  }
  // South vertical face (visible when roof shifts north of south base edge)
  if (b.ty1 < b.by1 - 0.4) {
    drawWallQuadFace(
      ctx,
      b.bx0,
      b.by1,
      b.bx1,
      b.by1,
      b.tx1,
      b.ty1,
      b.tx0,
      b.ty1,
      0,
      1,
      lq,
      opts,
    );
  }
  // West vertical face (visible when roof shifts east of west base edge)
  if (b.tx0 > b.bx0 + 0.4) {
    drawWallQuadFace(
      ctx,
      b.bx0,
      b.by0,
      b.bx0,
      b.by1,
      b.tx0,
      b.ty1,
      b.tx0,
      b.ty0,
      -1,
      0,
      lq,
      opts,
    );
  }
  // East vertical face (visible when roof shifts west of east base edge)
  if (b.tx1 < b.bx1 - 0.4) {
    drawWallQuadFace(
      ctx,
      b.bx1,
      b.by0,
      b.bx1,
      b.by1,
      b.tx1,
      b.ty1,
      b.tx1,
      b.ty0,
      1,
      0,
      lq,
      opts,
    );
  }
}

/**
 * Renders 2.5D perimeter room bulkheads along North, South, West, and East edges,
 * cleanly splitting around all doorway openings so doors are never obstructed!
 */
function drawHorizPerimeterEdge(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  edgeY: number,
  isNorth: boolean,
  vpX: number,
  vpY: number,
  lq: SceneLightQuery,
): void {
  const wallT = 18;
  const W = room.width;
  const H = room.height;

  const gaps: {a: number; b: number}[] = [];
  for (let i = 0; i < room.doors.length; i++) {
    const d = room.doors[i];
    if (d.orientation === 'horizontal') {
      if ((isNorth && d.y < 110) || (!isNorth && d.y > H - 110)) {
        gaps.push({a: Math.max(0, d.x - 6), b: Math.min(W, d.x + d.w + 6)});
      }
    }
  }
  gaps.sort((g1, g2) => g1.a - g2.a);

  const fr = lq.frustum;
  const shouldCull =
    fr !== undefined &&
    (W > fr.viewW / Math.max(0.05, fr.zoom) ||
      H > fr.viewH / Math.max(0.05, fr.zoom));

  let cursor = 0;
  let segIdx = 0;
  for (let i = 0; i <= gaps.length; i++) {
    const end = i < gaps.length ? gaps[i].a : W;
    const segW = end - cursor;
    if (segW > 20) {
      if (
        shouldCull &&
        fr &&
        !isRectInViewportFrustum(
          fr.camX,
          fr.camY,
          fr.viewW,
          fr.viewH,
          fr.zoom,
          cursor,
          edgeY,
          segW,
          wallT,
          120,
        )
      ) {
        segIdx++;
        if (i < gaps.length) {
          cursor = Math.max(cursor, gaps[i].b);
        }
        continue;
      }
      const b = computeExtrudedBox(
        cursor,
        edgeY,
        segW,
        wallT,
        vpX,
        vpY,
        0.92,
      );
      drawExtrudedPrismFaces(ctx, b, lq, {
        hazardTrim: true,
        hasConduit: true,
        hasMonitor: !room.isSafeRoom && segIdx === 0 && end - cursor > 240,
        seedIndex: segIdx + (isNorth ? 10 : 20),
      });
      drawArmoredRoofCap(
        ctx,
        b,
        room.isSafeRoom ? '#2EC4B6' : '#334155',
        '#070B11',
      );
      segIdx++;
    }
    if (i < gaps.length) {
      cursor = Math.max(cursor, gaps[i].b);
    }
  }
}

function drawVertPerimeterEdge(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  edgeX: number,
  isWest: boolean,
  vpX: number,
  vpY: number,
  lq: SceneLightQuery,
): void {
  const wallT = 18;
  const W = room.width;
  const H = room.height;

  const gaps: {a: number; b: number}[] = [];
  for (let i = 0; i < room.doors.length; i++) {
    const d = room.doors[i];
    if (d.orientation === 'vertical') {
      if ((isWest && d.x < 60) || (!isWest && d.x > W - 60)) {
        gaps.push({
          a: Math.max(wallT, d.y - 6),
          b: Math.min(H - wallT, d.y + d.h + 6),
        });
      }
    }
  }
  gaps.sort((g1, g2) => g1.a - g2.a);

  const fr = lq.frustum;
  const shouldCull =
    fr !== undefined &&
    (W > fr.viewW / Math.max(0.05, fr.zoom) ||
      H > fr.viewH / Math.max(0.05, fr.zoom));

  let cursor = wallT;
  let segIdx = 0;
  for (let i = 0; i <= gaps.length; i++) {
    const end = i < gaps.length ? gaps[i].a : H - wallT;
    const segH = end - cursor;
    if (segH > 20) {
      if (
        shouldCull &&
        fr &&
        !isRectInViewportFrustum(
          fr.camX,
          fr.camY,
          fr.viewW,
          fr.viewH,
          fr.zoom,
          edgeX,
          cursor,
          wallT,
          segH,
          120,
        )
      ) {
        segIdx++;
        if (i < gaps.length) {
          cursor = Math.max(cursor, gaps[i].b);
        }
        continue;
      }
      const b = computeExtrudedBox(
        edgeX,
        cursor,
        wallT,
        segH,
        vpX,
        vpY,
        0.92,
      );
      drawExtrudedPrismFaces(ctx, b, lq, {
        hazardTrim: true,
        hasConduit: true,
        seedIndex: segIdx + (isWest ? 30 : 40),
      });
      drawArmoredRoofCap(
        ctx,
        b,
        room.isSafeRoom ? '#2EC4B6' : '#334155',
        '#070B11',
      );
      segIdx++;
    }
    if (i < gaps.length) {
      cursor = Math.max(cursor, gaps[i].b);
    }
  }
}

export function drawPerimeterBulkheadsBack25D(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  vpX: number,
  vpY: number,
  lq: SceneLightQuery,
): void {
  drawHorizPerimeterEdge(ctx, room, 0, true, vpX, vpY, lq);
  drawVertPerimeterEdge(ctx, room, 0, true, vpX, vpY, lq);
  drawVertPerimeterEdge(ctx, room, room.width - 18, false, vpX, vpY, lq);
}

export function drawPerimeterBulkheadSouth25D(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  vpX: number,
  vpY: number,
  lq: SceneLightQuery,
): void {
  drawHorizPerimeterEdge(ctx, room, room.height - 18, false, vpX, vpY, lq);
}

export function drawPerimeterBulkheads25D(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  vpX: number,
  vpY: number,
  lq: SceneLightQuery,
): void {
  drawPerimeterBulkheadsBack25D(ctx, room, vpX, vpY, lq);
  drawPerimeterBulkheadSouth25D(ctx, room, vpX, vpY, lq);
}

/**
 * Draws a pre-rendered 2.5D prop PNG with a single ctx.drawImage call,
 * strictly preserving its natural aspect ratio inside (targetW, maxH)
 * anchored bottom-center at (cx, bottomY).
 */
export function drawAspectPreservedProp25D(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  cx: number,
  bottomY: number,
  targetW: number,
  maxH: number,
  alpha = 1,
): boolean {
  if (!img || !img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
    return false;
  }
  const aspect = img.naturalWidth / img.naturalHeight;
  let drawW = Math.max(4, targetW);
  let drawH = drawW / aspect;
  if (maxH > 0 && drawH > maxH) {
    drawH = maxH;
    drawW = drawH * aspect;
  }
  const dx = cx - drawW * 0.5;
  const dy = bottomY - drawH;
  if (alpha < 1) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.drawImage(img, dx, dy, drawW, drawH);
    ctx.restore();
  } else {
    ctx.drawImage(img, dx, dy, drawW, drawH);
  }
  return true;
}

/**
 * Renders any interior Wall, Pillar, or Tall Landmark Object in true 2.5D perspective!
 */
export function drawExtrudedObstacle25D(
  ctx: CanvasRenderingContext2D,
  obs: RectObstacle,
  obsIdx: number,
  room: RoomDefinition,
  vpX: number,
  vpY: number,
  lq: SceneLightQuery,
  stateFlags: {
    statueSolved: boolean;
    socketedEmblems?: SocketedEmblemKey[];
    generatorPowered: boolean;
    synthesizerUsed: boolean;
    aegisOverrideComplete: boolean;
    lockerUnlocked: boolean;
    vinePodWithered?: boolean;
    pharmacyVaultOpened?: boolean;
    hasCryoKeycard?: boolean;
    b207BridgeLowered?: boolean;
    b1WaterDrained?: boolean;
    operativeId?: OperativeId;
    liftRecallTimer?: number;
    zappingClaims?: ZappingLockerClaims;
    claimedZappingLockers: Set<ZappingLockerId>;
    nearestPrompt?: {x: number; y: number; label: string} | null;
    assets: Record<string, HTMLImageElement | null>;
  },
  options?: {staticOnly?: boolean; dynamicOnly?: boolean},
): void {
  const {timeSec} = lq;
  const gfx = getActiveGraphicsProfile();
  const staticOnly = Boolean(options?.staticOnly);
  const dynamicOnly = Boolean(options?.dynamicOnly);
  if (obs.id === 'quar_sw_void') {
    // Solid architectural void framing the L-shaped 1F-08 North Quarantine Corridor
    ctx.save();
    ctx.fillStyle = '#04060A';
    ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
    ctx.restore();
    return;
  }
  const obsCx = obs.x + obs.w * 0.5;
  const obsCy = obs.y + obs.h * 0.5;
  const isPromptFocused = Boolean(
    stateFlags.nearestPrompt &&
      Math.hypot(
        stateFlags.nearestPrompt.x - obsCx,
        stateFlags.nearestPrompt.y - obsCy,
      ) <=
        Math.max(obs.w, obs.h) * 0.85 + 36 + INTERACT_RADIUS_PAD,
  );

  if (obs.kind === 'catwalk_grate') {
    // Non-blocking elevated dry steel grate walkway over B1 flooded floor
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
    ctx.fillStyle = 'rgba(42, 54, 68, 0.65)';
    ctx.fillRect(obs.x + 3, obs.y + 3, obs.w - 6, obs.h - 6);

    // Cross-hatched steel grating bars
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)';
    ctx.lineWidth = 1.4;
    if (obs.w >= obs.h) {
      for (let gx = obs.x + 10; gx < obs.x + obs.w - 4; gx += 14) {
        ctx.beginPath();
        ctx.moveTo(gx, obs.y + 4);
        ctx.lineTo(gx, obs.y + obs.h - 4);
        ctx.stroke();
      }
      for (let gy = obs.y + 12; gy < obs.y + obs.h - 4; gy += 16) {
        ctx.beginPath();
        ctx.moveTo(obs.x + 4, gy);
        ctx.lineTo(obs.x + obs.w - 4, gy);
        ctx.stroke();
      }
    } else {
      for (let gy = obs.y + 10; gy < obs.y + obs.h - 4; gy += 14) {
        ctx.beginPath();
        ctx.moveTo(obs.x + 4, gy);
        ctx.lineTo(obs.x + obs.w - 4, gy);
        ctx.stroke();
      }
      for (let gx = obs.x + 12; gx < obs.x + obs.w - 4; gx += 16) {
        ctx.beginPath();
        ctx.moveTo(gx, obs.y + 4);
        ctx.lineTo(gx, obs.y + obs.h - 4);
        ctx.stroke();
      }
    }

    // Amber safety curbing along grate edges
    ctx.strokeStyle = 'rgba(244, 162, 97, 0.68)';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(obs.x + 1, obs.y + 1, obs.w - 2, obs.h - 2);
    ctx.restore();
    return;
  }

  if (obs.kind === 'water_puddle') {
    // Non-blocking standing-water puddle decal (triggers wet-step splashes until B1-08 drained!)
    const drained = Boolean(stateFlags.b1WaterDrained);
    const cx = obs.x + obs.w * 0.5;
    const cy = obs.y + obs.h * 0.5;
    const rx = Math.max(12, obs.w * 0.48);
    const ry = Math.max(10, obs.h * 0.48);
    ctx.save();
    if (drained) {
      if (!dynamicOnly) {
        ctx.fillStyle = 'rgba(15, 34, 46, 0.24)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * 0.92, ry * 0.92, 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (!dynamicOnly) {
      ctx.fillStyle = 'rgba(8, 51, 74, 0.56)';
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.34)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(224, 242, 254, 0.16)';
      ctx.beginPath();
      ctx.ellipse(cx - rx * 0.22, cy - ry * 0.22, rx * 0.32, ry * 0.22, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!staticOnly && gfx.enableWaterRipples) {
      const ripple = (timeSec * 0.75 + obsIdx * 0.37) % 1;
      ctx.strokeStyle = `rgba(186, 230, 253, ${(1 - ripple) * 0.42})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(
        cx,
        cy,
        Math.max(4, ripple * rx * 0.8),
        Math.max(3, ripple * ry * 0.8),
        0.08,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Grounded ambient shadow around obstacle base
  ctx.save();
  ctx.fillStyle = 'rgba(2, 4, 8, 0.52)';
  ctx.fillRect(obs.x - 4, obs.y - 3, obs.w + 8, obs.h + 7);
  ctx.restore();

  if (
    obs.kind === 'wall' ||
    obs.kind === 'pillar' ||
    obs.kind === 'structural_wall'
  ) {
    const isAcidAqueduct =
      obs.id === 'b207_acid_chasm_n' ||
      obs.id === 'b207_acid_chasm_s' ||
      obs.id === 'b207_bridge_gap';
    if (isAcidAqueduct) {
      ctx.save();
      ctx.fillStyle = '#020906';
      ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
      const flowPulse = 0.34 + 0.1 * Math.sin(timeSec * 3.8 + obsIdx);
      ctx.fillStyle = `rgba(16, 185, 129, ${flowPulse})`;
      ctx.fillRect(obs.x + 8, obs.y, obs.w - 16, obs.h);
      ctx.fillStyle = `rgba(163, 230, 53, ${flowPulse * 0.65})`;
      ctx.fillRect(obs.x + 34, obs.y, obs.w - 68, obs.h);

      // Flowing emerald acid bubbles
      for (let b = 0; b < 5; b++) {
        const by =
          obs.y +
          (((timeSec * 48 + b * 67 + obsIdx * 31) % Math.max(24, obs.h - 16)) +
            8);
        const bx = obs.x + 28 + ((b * 29) % Math.max(20, obs.w - 56));
        ctx.fillStyle = '#BEF264';
        ctx.beginPath();
        ctx.arc(bx, by, 3.2 + (b % 2) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Industrial catwalk safety curbs along west & east lips
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(obs.x, obs.y, 6, obs.h);
      ctx.fillRect(obs.x + obs.w - 6, obs.y, 6, obs.h);
      if (obs.id === 'b207_bridge_gap') {
        // Raised steel drawbridge leaves poised on west & east banks
        ctx.fillStyle = '#1E293B';
        ctx.strokeStyle = '#67E8F9';
        ctx.lineWidth = 2;
        ctx.fillRect(obs.x + 4, obs.y + 8, 22, obs.h - 16);
        ctx.strokeRect(obs.x + 4, obs.y + 8, 22, obs.h - 16);
        ctx.fillRect(obs.x + obs.w - 26, obs.y + 8, 22, obs.h - 16);
        ctx.strokeRect(obs.x + obs.w - 26, obs.y + 8, 22, obs.h - 16);
      }
      ctx.restore();
      return;
    }

    const isSludgeChannel = obs.id.includes('sludge_channel');
    if (isSludgeChannel) {
      // Recessed caustic waste sluice channel in B2-07!
      ctx.save();
      ctx.fillStyle = '#040908';
      ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
      ctx.fillStyle = `rgba(132, 204, 22, ${0.26 + 0.08 * Math.sin(timeSec * 3.5 + obsIdx)})`;
      ctx.fillRect(obs.x + 6, obs.y + 6, obs.w - 12, obs.h - 12);
      // Bubbling toxic waste + steel safety grate bars
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      for (let gx = obs.x + 18; gx < obs.x + obs.w - 10; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, obs.y + 2);
        ctx.lineTo(gx, obs.y + obs.h - 2);
        ctx.stroke();
      }
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = 2;
      ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
      ctx.restore();
      return;
    }

    if (
      obs.kind === 'pillar' &&
      drawAspectPreservedProp25D(
        ctx,
        stateFlags.assets['prop_steel_pillar_heavy'],
        obsCx,
        obs.y + obs.h + 4,
        Math.max(obs.w * 1.18, 68),
        Math.max(obs.h * 1.5, 92),
      )
    ) {
      return;
    }

    const hScale =
      obs.id === 'rec_shutters_barricade'
        ? 0.55
        : obs.kind === 'pillar'
          ? 1.12
          : 1.0;
    const b = computeExtrudedBox(
      obs.x,
      obs.y,
      obs.w,
      obs.h,
      vpX,
      vpY,
      hScale,
    );
    const nearBlood = room.bloodTrails.some(
      (tr) =>
        Math.hypot(tr.x1 - (obs.x + obs.w * 0.5), tr.y1 - (obs.y + obs.h * 0.5)) <
        190,
    );

    const isB2CryoPillar = obs.kind === 'pillar' && room.floor === 'B2';
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: isB2CryoPillar
        ? '#0E2438'
        : obs.kind === 'pillar'
          ? '#192331'
          : '#141D29',
      hazardTrim: !isB2CryoPillar,
      hasConduit: obs.kind === 'wall' || isB2CryoPillar,
      hasMonitor: obs.kind === 'wall' && Math.max(obs.w, obs.h) >= 180,
      hasBloodSmear: nearBlood,
      seedIndex: obsIdx,
    });
    drawArmoredRoofCap(
      ctx,
      b,
      isB2CryoPillar
        ? '#38BDF8'
        : obs.kind === 'pillar'
          ? '#475569'
          : '#334155',
      isB2CryoPillar
        ? '#081826'
        : obs.kind === 'pillar'
          ? '#0C121B'
          : '#080C13',
    );
    if (isB2CryoPillar) {
      const pCx = (b.tx0 + b.tx1) * 0.5;
      const pCy = (b.ty0 + b.ty1) * 0.5;
      const cryoPulse = 0.55 + 0.45 * Math.sin(timeSec * 3.8 + obsIdx);
      ctx.save();
      ctx.strokeStyle = `rgba(103, 232, 249, ${0.45 + cryoPulse * 0.45})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(pCx, pCy, Math.max(8, Math.min(obs.w, obs.h) * 0.28), 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(56, 189, 248, ${0.35 + cryoPulse * 0.35})`;
      ctx.beginPath();
      ctx.arc(pCx, pCy, Math.max(4, Math.min(obs.w, obs.h) * 0.14), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  if (obs.kind === 'statue') {
    drawDirectionalContactShadow(
      ctx,
      obsCx,
      obs.y + obs.h * 0.68,
      obs.w * 0.55,
      obs.h * 0.42,
      lq.flashlightOriginX,
      lq.flashlightOriginY,
      0.82,
    );

    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.42);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#1F2733',
      hazardTrim: false,
      seedIndex: obsIdx,
    });
    drawArmoredRoofCap(
      ctx,
      b,
      isPromptFocused ? '#FFF3B0' : '#F4A261',
      '#141B24',
    );

    const topShift = computeExtrudedOffset(obsCx, obsCy, vpX, vpY, 0.55);
    const pedestalImg = stateFlags.assets['three_emblem_pedestal'];
    if (pedestalImg && pedestalImg.complete && pedestalImg.naturalWidth > 0) {
      const propH = Math.max(138, obs.h * 1.18);
      const propW = propH * getConfig('assetThreeEmblemPedestalAspectRatio');
      const px = obsCx + topShift.dx * 0.45 - propW * 0.5;
      const py = obs.y + obs.h * 0.94 - propH;
      ctx.save();
      if (isPromptFocused) {
        ctx.fillStyle = 'rgba(46, 196, 182, 0.2)';
        ctx.beginPath();
        ctx.ellipse(obsCx, obs.y + obs.h * 0.72, propW * 0.58, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.drawImage(pedestalImg, px, py, propW, propH);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(topShift.dx * 0.65, topShift.dy * 0.65);
      drawAsset(
        ctx,
        stateFlags.assets['emblem_statue'],
        obs.x,
        obs.y,
        obs.w,
        obs.h,
        (fCtx) => {
          fCtx.fillStyle = '#2A333E';
          fCtx.fillRect(obs.x + 12, obs.y + 12, obs.w - 24, obs.h - 24);
        },
      );
      ctx.restore();
    }

    // Incremental 1/3 -> 2/3 -> 3/3 Socket Glow, Status LEDs & Counter Badge
    ctx.save();
    const seatedList = stateFlags.socketedEmblems ?? [];
    const hasSun = stateFlags.statueSolved || seatedList.includes('sun');
    const hasMoon = stateFlags.statueSolved || seatedList.includes('moon');
    const hasStar = stateFlags.statueSolved || seatedList.includes('star');
    const seatedCount = stateFlags.statueSolved
      ? 3
      : Math.min(3, seatedList.length);

    if (seatedCount > 0) {
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * 4.2);
      const glowR = 36 + seatedCount * 18 + pulse * 6;
      const glowKey: GlowColorKey = stateFlags.statueSolved
        ? 'emerald'
        : 'amber';
      drawCachedGlowStamp(
        ctx,
        glowKey,
        obsCx,
        obsCy,
        glowR,
        0.14 + seatedCount * 0.08 * pulse,
      );
    }

    const cy = obs.y + obs.h - 10;
    const cols = [
      hasSun ? '#F4A261' : '#475569',
      hasMoon ? '#67E8F9' : '#475569',
      hasStar ? '#FFF3B0' : '#475569',
    ];
    for (let k = 0; k < 3; k++) {
      const lit = cols[k] !== '#475569';
      if (lit) {
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = cols[k];
        ctx.beginPath();
        ctx.arc(obsCx + (k - 1) * 18, cy, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = cols[k];
      ctx.beginPath();
      ctx.arc(obsCx + (k - 1) * 18, cy, lit ? 4.8 : 4.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Diegetic `1/3 -> 2/3 -> 3/3` Pedestal Counter Pill
    const badgeTxt = stateFlags.statueSolved ? '3/3 ✓' : `${seatedCount}/3`;
    ctx.fillStyle = 'rgba(7, 9, 13, 0.88)';
    ctx.strokeStyle = stateFlags.statueSolved
      ? '#2EC4B6'
      : seatedCount > 0
        ? '#F4A261'
        : '#475569';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(obsCx - 17, obs.y + 4, 34, 13, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = stateFlags.statueSolved
      ? '#2EC4B6'
      : seatedCount > 0
        ? '#FFF3B0'
        : '#94A3B8';
    ctx.font = "bold 8.5px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText(badgeTxt, obsCx, obs.y + 13.5);

    if (isPromptFocused) {
      ctx.strokeStyle = THEME.crtTerminalGreen;
      ctx.lineWidth = 2.2;
      ctx.strokeRect(obs.x - 3, obs.y - 3, obs.w + 6, obs.h + 6);
    }
    ctx.restore();
    return;
  }

  if (obs.kind === 'terminal') {
    drawDirectionalContactShadow(
      ctx,
      obsCx,
      obs.y + obs.h * 0.72,
      obs.w * 0.56,
      obs.h * 0.45,
      lq.flashlightOriginX,
      lq.flashlightOriginY,
      0.78,
    );

    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.72);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#0B1E1D',
      hazardTrim: false,
      hasConduit: true,
      seedIndex: obsIdx,
    });

    const termAspect = getConfig('assetCrtTerminalAspectRatio');
    const targetW = Math.max(b.tx1 - b.tx0, obs.w * 1.04);
    const targetH = targetW / termAspect;
    const tx = (b.tx0 + b.tx1) * 0.5 - targetW * 0.5;
    const ty = b.ty1 - targetH;

    ctx.save();
    if (isPromptFocused) {
      ctx.fillStyle = 'rgba(46, 196, 182, 0.22)';
      ctx.fillRect(tx - 4, ty - 4, targetW + 8, targetH + 8);
    }
    drawAsset(
      ctx,
      stateFlags.assets['crt_save_terminal'],
      tx,
      ty,
      targetW,
      targetH,
      (fCtx) => {
        fCtx.fillStyle = '#0B1F1D';
        fCtx.fillRect(b.tx0, b.ty0, b.tx1 - b.tx0, b.ty1 - b.ty0);
      },
    );
    ctx.strokeStyle = isPromptFocused ? '#FFF3B0' : THEME.crtTerminalGreen;
    ctx.lineWidth = isPromptFocused ? 2.4 : 1.6;
    ctx.strokeRect(tx, ty, targetW, targetH);
    const scrPulse = 0.65 + 0.35 * Math.sin(timeSec * 6);
    ctx.fillStyle = `rgba(46, 196, 182, ${0.22 * scrPulse})`;
    ctx.fillRect(
      tx + targetW * 0.18,
      ty + targetH * 0.14,
      targetW * 0.44,
      targetH * 0.36,
    );
    // Reel-to-reel magnetic tape/disk save deck detail in Safe Rooms & Terminals
    if (room.isSafeRoom || isDevSandboxRoom(room.id)) {
      const r1x = tx + targetW * 0.74;
      const r2x = tx + targetW * 0.88;
      const ry = ty + targetH * 0.24;
      for (const rx of [r1x, r2x]) {
        ctx.fillStyle = '#090E16';
        ctx.strokeStyle = '#F4A261';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(rx, ry, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(timeSec * 2.2);
        ctx.strokeStyle = '#FFF3B0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-3.5, 0);
        ctx.lineTo(3.5, 0);
        ctx.moveTo(0, -3.5);
        ctx.lineTo(0, 3.5);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
    return;
  }

  if (obs.kind === 'chest') {
    drawDirectionalContactShadow(
      ctx,
      obsCx,
      obs.y + obs.h * 0.74,
      obs.w * 0.56,
      obs.h * 0.46,
      lq.flashlightOriginX,
      lq.flashlightOriginY,
      0.78,
    );

    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.52);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#232933',
      hazardTrim: true,
      seedIndex: obsIdx,
    });

    const chestAspect = getConfig('assetStorageChestAspectRatio');
    const cw = Math.max(b.tx1 - b.tx0, obs.w * 1.02);
    const ch = cw / chestAspect;
    const cx0 = (b.tx0 + b.tx1) * 0.5 - cw * 0.5;
    const cy0 = b.ty1 - ch;

    ctx.save();
    if (isPromptFocused) {
      ctx.fillStyle = 'rgba(244, 162, 97, 0.22)';
      ctx.fillRect(cx0 - 4, cy0 - 4, cw + 8, ch + 8);
    }
    drawAsset(
      ctx,
      stateFlags.assets['storage_chest'],
      cx0,
      cy0,
      cw,
      ch,
      (fCtx) => {
        fCtx.fillStyle = '#2B313B';
        fCtx.fillRect(b.tx0, b.ty0, b.tx1 - b.tx0, b.ty1 - b.ty0);
      },
    );
    ctx.strokeStyle = isPromptFocused
      ? THEME.crtTerminalGreen
      : THEME.bioHazardAmber;
    ctx.lineWidth = isPromptFocused ? 2.4 : 1.6;
    ctx.strokeRect(cx0, cy0, cw, ch);
    ctx.restore();
    return;
  }

  if (obs.kind === 'workbench') {
    if (
      drawAspectPreservedProp25D(
        ctx,
        stateFlags.assets['prop_server_workbench'],
        obsCx,
        obs.y + obs.h + 4,
        Math.max(obs.w * 0.98, 92),
        Math.max(obs.h * 1.75, 96),
      )
    ) {
      return;
    }
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.56);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#182432',
      hazardTrim: true,
      hasConduit: true,
      seedIndex: obsIdx,
    });
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 1.8;
    ctx.fillRect(b.tx0, b.ty0, tw, th);
    ctx.strokeRect(b.tx0, b.ty0, tw, th);
    // Optical cutting mat + battery charger dock + magnifying lamp glow
    ctx.fillStyle = '#082F49';
    ctx.fillRect(b.tx0 + 10, b.ty0 + 8, Math.max(18, tw * 0.48), Math.max(12, th - 16));
    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = 1;
    ctx.strokeRect(b.tx0 + 10, b.ty0 + 8, Math.max(18, tw * 0.48), Math.max(12, th - 16));
    // Battery trickle charger LEDs
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(b.tx1 - 32, b.ty0 + 10, 22, 16);
    ctx.fillStyle = Math.sin(timeSec * 4) > 0 ? '#FFF3B0' : '#2EC4B6';
    ctx.beginPath();
    ctx.arc(b.tx1 - 21, b.ty0 + 18, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (obs.kind === 'locker' || obs.kind === 'zapping_locker') {
    const zapId: ZappingLockerId | null =
      obs.id === 'arm_zapping_locker_1'
        ? 'zapping_1_armory'
        : obs.id === 'b2t_zapping_locker_2'
          ? 'zapping_2_tunnels'
          : null;
    const zapClaimed = zapId
      ? Boolean(stateFlags.zappingClaims?.[zapId]) ||
        stateFlags.claimedZappingLockers.has(zapId)
      : stateFlags.lockerUnlocked;

    drawDirectionalContactShadow(
      ctx,
      obsCx,
      obs.y + obs.h * 0.78,
      obs.w * 0.58,
      obs.h * 0.45,
      lq.flashlightOriginX,
      lq.flashlightOriginY,
      0.8,
    );

    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.55);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: zapId ? '#112331' : '#1D2530',
      hazardTrim: true,
      seedIndex: obsIdx,
    });

    const steelLockerImg = stateFlags.assets['steel_supply_locker'];
    if (
      steelLockerImg &&
      steelLockerImg.complete &&
      steelLockerImg.naturalWidth > 0
    ) {
      // Render tall 2.5D upright Steel Supply Locker anchored to floor base preserving exact 382:904 aspect ratio!
      const lockerH = 112;
      const lockerW = lockerH * getConfig('assetSteelSupplyLockerAspectRatio');
      const topShift = computeExtrudedOffset(obsCx, obsCy, vpX, vpY, 0.35);
      const lx = obsCx + topShift.dx * 0.35 - lockerW * 0.5;
      const ly = obs.y + obs.h * 0.96 - lockerH;
      ctx.save();
      if (isPromptFocused || zapId) {
        ctx.fillStyle = isPromptFocused
          ? 'rgba(46, 196, 182, 0.22)'
          : 'rgba(103, 232, 249, 0.14)';
        ctx.fillRect(lx - 3, ly - 3, lockerW + 6, lockerH + 6);
      }
      ctx.drawImage(steelLockerImg, lx, ly, lockerW, lockerH);
      // Status LED dot on keypad
      ctx.fillStyle = zapClaimed ? '#64748B' : zapId ? '#2EC4B6' : '#F4A261';
      ctx.beginPath();
      ctx.arc(lx + lockerW * 0.5, ly + lockerH * 0.46, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      drawAsset(
        ctx,
        stateFlags.assets['supply_locker'],
        b.tx0,
        b.ty0,
        b.tx1 - b.tx0,
        b.ty1 - b.ty0,
        (fCtx) => {
          fCtx.fillStyle = '#252E3A';
          fCtx.fillRect(b.tx0, b.ty0, b.tx1 - b.tx0, b.ty1 - b.ty0);
        },
      );
    }

    if (isPromptFocused) {
      ctx.save();
      ctx.strokeStyle = THEME.crtTerminalGreen;
      ctx.lineWidth = 2.2;
      ctx.strokeRect(obs.x - 3, obs.y - 3, obs.w + 6, obs.h + 6);
      ctx.restore();
    }
    return;
  }

  if (obs.kind === 'generator') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.88);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#151D28',
      hazardTrim: true,
      hasConduit: true,
      seedIndex: obsIdx,
    });
    drawArmoredRoofCap(
      ctx,
      b,
      stateFlags.generatorPowered ? '#2EC4B6' : '#F4A261',
      '#111822',
    );
    ctx.save();
    for (let k = 0; k < 3; k++) {
      const cx = b.tx0 + 48 + k * 72;
      const cy = (b.ty0 + b.ty1) * 0.5;
      ctx.fillStyle = stateFlags.generatorPowered
        ? `rgba(46, 196, 182, ${0.48 + 0.35 * Math.sin(timeSec * 8 + k)})`
        : '#334155';
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (obs.kind === 'synthesizer') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.84);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#0A1C24',
      hazardTrim: false,
      hasConduit: true,
      seedIndex: obsIdx,
    });
    drawArmoredRoofCap(
      ctx,
      b,
      stateFlags.synthesizerUsed ? '#2EC4B6' : '#67E8F9',
      '#08161E',
    );
    ctx.save();
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = k === 1 ? '#80ED99' : '#2EC4B6';
      ctx.beginPath();
      ctx.arc(b.tx0 + 42 + k * 52, (b.ty0 + b.ty1) * 0.5, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (obs.kind === 'reactor_core' && obs.id === 'b114_stasis_cylinder') {
    const cx = obs.x + obs.w / 2;
    const cy = obs.y + obs.h / 2;
    const topOff = computeExtrudedOffset(cx, cy, vpX, vpY, 1.05);
    ctx.save();
    // Base titanium containment collar + snapped heavy chains radiating outward!
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 4.5;
    ctx.setLineDash([8, 5]);
    for (const a of [0.6, 1.9, 2.5, 4.1]) {
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44);
      ctx.lineTo(cx + Math.cos(a) * 96, cy + Math.sin(a) * 96);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    ctx.fillStyle = '#090F1A';
    ctx.strokeStyle = '#D90429';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, obs.w * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Jagged outward-blown stasis glass shards & residual emerald regeneration mist
    ctx.fillStyle = `rgba(16, 185, 129, ${0.2 + 0.1 * Math.sin(timeSec * 4)})`;
    ctx.beginPath();
    ctx.arc(cx + topOff.dx * 0.5, cy + topOff.dy * 0.5, obs.w * 0.36, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(cx + topOff.dx, cy + topOff.dy, obs.w * 0.4, 0.9, 5.1);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (obs.kind === 'reactor_core') {
    if (
      drawAspectPreservedProp25D(
        ctx,
        stateFlags.assets['prop_cryo_reactor_core'],
        obsCx,
        obs.y + obs.h + 6,
        obs.w * 1.08,
        obs.h * 1.15,
      )
    ) {
      return;
    }
    const cx = obs.x + obs.w / 2;
    const cy = obs.y + obs.h / 2;
    const midOff = computeExtrudedOffset(cx, cy, vpX, vpY, 0.65);
    const topOff = computeExtrudedOffset(cx, cy, vpX, vpY, 1.25);
    const corePulse = 0.5 + 0.5 * Math.sin(timeSec * 4.2);
    const col = stateFlags.aegisOverrideComplete ? '#2EC4B6' : '#D90429';

    ctx.save();
    // Base containment ring
    ctx.fillStyle = '#0B111A';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(12, obs.w * 0.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Vertical structural struts connecting base to elevated crown
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 5;
    for (let s = 0; s < 6; s++) {
      const a = (s * Math.PI) / 3;
      const r0 = obs.w * 0.45;
      const r1 = obs.w * 0.38;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(
        cx + topOff.dx + Math.cos(a) * r1,
        cy + topOff.dy + Math.sin(a) * r1,
      );
      ctx.stroke();
    }

    // Mid-level glowing plasma chamber
    ctx.fillStyle = stateFlags.aegisOverrideComplete
      ? `rgba(46, 196, 182, ${0.48 + corePulse * 0.35})`
      : `rgba(217, 4, 41, ${0.5 + corePulse * 0.35})`;
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(
      cx + midOff.dx,
      cy + midOff.dy,
      Math.max(10, obs.w * 0.34 + corePulse * 5),
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.stroke();

    // Elevated armored reactor crown cap
    ctx.fillStyle = '#090D14';
    ctx.strokeStyle = col;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(
      cx + topOff.dx,
      cy + topOff.dy,
      Math.max(10, obs.w * 0.38),
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFF3B0';
    ctx.beginPath();
    ctx.arc(cx + topOff.dx, cy + topOff.dy, 12 + corePulse * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (obs.kind === 'cryo_table') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.46);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#152230',
      hazardTrim: false,
      seedIndex: obsIdx,
    });
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    ctx.fillStyle = '#243447';
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 1.8;
    ctx.fillRect(b.tx0, b.ty0, tw, th);
    ctx.strokeRect(b.tx0, b.ty0, tw, th);
    if (gfx.shadowQuality !== 'simple') {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(b.tx0 + 6, b.ty0 + 6, Math.max(8, tw - 12), Math.max(8, th - 12));
    }

    // 1F-07 Cold Pharmacy Chained Glass Vault cradling the Moon Emblem!
    if (obs.id === 'obs_f107_vault' && !stateFlags.pharmacyVaultOpened) {
      const mCx = b.tx0 + tw * 0.5;
      const mCy = b.ty0 + th * 0.5;
      ctx.fillStyle = '#67E8F9';
      ctx.beginPath();
      ctx.arc(mCx, mCy, 8 + Math.sin(timeSec * 5) * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(b.tx0 + 12, b.ty0 + 4);
      ctx.lineTo(b.tx1 - 12, b.ty1 - 4);
      ctx.moveTo(b.tx1 - 12, b.ty0 + 4);
      ctx.lineTo(b.tx0 + 12, b.ty1 - 4);
      ctx.stroke();
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(mCx - 5, mCy + 6, 10, 8);
    }
    ctx.restore();
    return;
  }

  if (obs.kind === 'cell_bars') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.96);
    ctx.save();
    ctx.fillStyle = '#0B1018';
    ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
    // Extruded 2.5D vertical titanium bars from floor sill to top beam!
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2.6;
    const count = Math.max(3, Math.floor(obs.w / 18));
    for (let k = 0; k <= count; k++) {
      const u = k / count;
      const bx = obs.x + obs.w * u;
      const by = obs.y + obs.h * 0.5;
      const tx = b.tx0 + (b.tx1 - b.tx0) * u;
      const ty = (b.ty0 + b.ty1) * 0.5;
      // Bent bar storytelling detail on middle bar!
      const bend = k === Math.floor(count / 2) ? 7 : 0;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo((bx + tx) * 0.5 + bend, (by + ty) * 0.5, tx, ty);
      ctx.stroke();
    }
    drawArmoredRoofCap(ctx, b, '#64748B', '#0F172A');
    ctx.restore();
    return;
  }

  if (obs.kind === 'vines') {
    const isShedPod = obs.id === 'obs_f103_vine_pod';
    const withered = isShedPod && Boolean(stateFlags.vinePodWithered);
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.65);
    ctx.save();
    ctx.fillStyle = withered ? '#26201B' : '#182914';
    ctx.strokeStyle = withered ? '#64748B' : '#80ED99';
    ctx.lineWidth = 2.2;
    ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
    ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
    if (!withered) {
      const pulse = 0.5 + 0.5 * Math.sin(timeSec * 4.5 + obsIdx);
      ctx.fillStyle = '#A7F432';
      for (let k = 0; k < 4; k++) {
        const u = (k + 0.5) / 4;
        ctx.beginPath();
        ctx.arc(
          b.tx0 + (b.tx1 - b.tx0) * u,
          (b.ty0 + b.ty1) * 0.5,
          4.5 + pulse * 2,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      if (isShedPod) {
        // Gleaming Golden Sun Emblem cradled inside the pulsing carnivorous vine maw!
        const sCx = (b.tx0 + b.tx1) * 0.5;
        const sCy = (b.ty0 + b.ty1) * 0.5;
        ctx.fillStyle = '#F4A261';
        ctx.strokeStyle = '#FFF3B0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sCx, sCy, 9 + pulse * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }

  if (obs.kind === 'elevator') {
    const liftReady =
      room.id === 'atrium'
        ? stateFlags.statueSolved
        : room.id === 'b1_freight_lobby'
          ? Boolean(stateFlags.generatorPowered && stateFlags.hasCryoKeycard)
          : true;
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.9);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: liftReady ? '#0D2624' : '#241219',
      hazardTrim: true,
      seedIndex: obsIdx,
    });
    drawArmoredRoofCap(
      ctx,
      b,
      liftReady ? THEME.crtTerminalGreen : THEME.emergencyCrimson,
      '#0B1119',
    );
    ctx.save();
    ctx.strokeStyle = liftReady
      ? THEME.crtTerminalGreen
      : THEME.emergencyCrimson;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo((b.tx0 + b.tx1) * 0.5, b.ty0);
    ctx.lineTo((b.tx0 + b.tx1) * 0.5, b.ty1);
    ctx.stroke();
    if (room.id === 'atrium' && stateFlags.operativeId === 'elena') {
      const recalling = (stateFlags.liftRecallTimer ?? 0) > 0;
      const midX = (b.tx0 + b.tx1) * 0.5;
      const midY = (b.ty0 + b.ty1) * 0.5;
      ctx.fillStyle = 'rgba(7, 11, 18, 0.88)';
      ctx.fillRect(midX - 50, midY - 8, 100, 16);
      ctx.fillStyle = recalling
        ? '#FFF3B0'
        : liftReady
          ? '#2EC4B6'
          : '#F4A261';
      ctx.font = "bold 8.5px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        recalling
          ? 'RECALLING -> 1F'
          : liftReady
            ? 'RECALLED [1F READY]'
            : 'CAR DOWN AT B1',
        midX,
        midY,
      );
    }
    ctx.restore();
    return;
  }

  if (obs.kind === 'crate_stack') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.92);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#3A2818',
      hazardTrim: true,
      seedIndex: obsIdx,
    });
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    ctx.fillStyle = '#523821';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.8;
    ctx.fillRect(b.tx0, b.ty0, tw, th);
    ctx.strokeRect(b.tx0, b.ty0, tw, th);
    ctx.strokeStyle = '#8C6239';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(b.tx0 + 4, b.ty0 + 4, Math.max(4, tw - 8), Math.max(4, th - 8));
    ctx.beginPath();
    ctx.moveTo(b.tx0 + 5, b.ty0 + 5);
    ctx.lineTo(b.tx1 - 5, b.ty1 - 5);
    ctx.moveTo(b.tx1 - 5, b.ty0 + 5);
    ctx.lineTo(b.tx0 + 5, b.ty1 - 5);
    ctx.stroke();
    ctx.fillStyle = '#F4A261';
    ctx.fillRect(b.tx0 + 3, b.ty0 + th * 0.5 - 3, 6, 6);
    ctx.restore();
    return;
  }

  if (obs.kind === 'glass_planter') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.56);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#0B2324',
      hazardTrim: false,
      seedIndex: obsIdx,
    });
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    ctx.fillStyle = 'rgba(13, 46, 38, 0.85)';
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 1.8;
    ctx.fillRect(b.tx0, b.ty0, tw, th);
    ctx.strokeRect(b.tx0, b.ty0, tw, th);
    const leafCount = Math.max(3, Math.floor(Math.max(tw, th) / 36));
    for (let k = 0; k < leafCount; k++) {
      const u = (k + 0.5) / leafCount;
      const lx = tw >= th ? b.tx0 + tw * u : b.tx0 + tw * 0.5;
      const ly = tw >= th ? b.ty0 + th * 0.5 : b.ty0 + th * u;
      ctx.fillStyle = k % 2 === 0 ? '#2EC4B6' : '#80ED99';
      ctx.beginPath();
      ctx.arc(lx, ly, 7.5 + Math.sin(timeSec * 2.5 + k) * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (gfx.shadowQuality !== 'simple') {
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(b.tx0 + 6, b.ty1 - 6);
      ctx.lineTo(b.tx1 - 6, b.ty0 + 6);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (obs.kind === 'glass_partition') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.96);
    ctx.save();
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
    ctx.fillStyle = 'rgba(103, 232, 249, 0.16)';
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(obs.x, obs.y);
    ctx.lineTo(obs.x + obs.w, obs.y + obs.h);
    ctx.lineTo(b.tx1, b.ty1);
    ctx.lineTo(b.tx0, b.ty0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawArmoredRoofCap(ctx, b, '#38BDF8', '#0D1B2A');
    ctx.restore();
    return;
  }

  const obsKindStr = obs.kind as string;
  if (
    obsKindStr === 'bed' ||
    obsKindStr === 'gurney' ||
    (obs.kind === 'gurney_divider' && obs.w <= 220 && obs.h >= 40)
  ) {
    if (
      drawAspectPreservedProp25D(
        ctx,
        stateFlags.assets['prop_medical_gurney'],
        obsCx,
        obs.y + obs.h + 6,
        Math.max(obs.w * 0.94, 96),
        Math.max(obs.h * 1.85, 114),
      )
    ) {
      return;
    }
  }

  if (obs.kind === 'gurney_divider') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.64);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#182A38',
      hazardTrim: false,
      seedIndex: obsIdx,
    });
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    ctx.fillStyle = '#1E3A4C';
    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = 1.6;
    ctx.fillRect(b.tx0, b.ty0, tw, th);
    ctx.strokeRect(b.tx0, b.ty0, tw, th);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.65)';
    ctx.fillRect(b.tx0 + 6, b.ty0 + 5, Math.max(6, tw - 12), Math.max(4, th - 10));
    ctx.fillStyle = '#2EC4B6';
    ctx.fillRect(b.tx0 + 6, b.ty0 + 5, Math.min(14, Math.max(4, tw * 0.18)), Math.max(4, th - 10));
    ctx.restore();
    return;
  }

  if (obs.kind === 'bookshelf') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.88);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#2B1810',
      hazardTrim: false,
      seedIndex: obsIdx,
    });
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    ctx.fillStyle = '#4A281A';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.8;
    ctx.fillRect(b.tx0, b.ty0, tw, th);
    ctx.strokeRect(b.tx0, b.ty0, tw, th);
    ctx.strokeStyle = '#9A6B42';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(b.tx0 + 3, b.ty0 + 3, Math.max(4, tw - 6), Math.max(4, th - 6));
    const spineStep = 14;
    if (tw >= th) {
      for (let bx = b.tx0 + 8; bx < b.tx1 - 8; bx += spineStep) {
        ctx.fillStyle = bx % 28 === 0 ? '#7F1D1D' : '#1E293B';
        ctx.fillRect(bx, b.ty0 + 6, 8, Math.max(6, th - 12));
      }
    } else {
      for (let by = b.ty0 + 8; by < b.ty1 - 8; by += spineStep) {
        ctx.fillStyle = by % 28 === 0 ? '#7F1D1D' : '#1E293B';
        ctx.fillRect(b.tx0 + 6, by, Math.max(6, tw - 12), 8);
      }
    }
    ctx.restore();
    return;
  }

  if (obs.kind === 'armory_cage') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.92);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#131C28',
      hazardTrim: true,
      hasConduit: true,
      seedIndex: obsIdx,
    });
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    ctx.fillStyle = '#182232';
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.8;
    ctx.fillRect(b.tx0, b.ty0, tw, th);
    ctx.strokeRect(b.tx0, b.ty0, tw, th);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.1;
    for (let gx = b.tx0 + 12; gx < b.tx1 - 6; gx += 16) {
      ctx.beginPath();
      ctx.moveTo(gx, b.ty0 + 3);
      ctx.lineTo(gx, b.ty1 - 3);
      ctx.stroke();
    }
    ctx.fillStyle = '#2EC4B6';
    ctx.beginPath();
    ctx.arc(b.tx0 + 8, b.ty0 + 8, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (obs.kind === 'chair') {
    const cx = obs.x + obs.w * 0.5;
    const cy = obs.y + obs.h * 0.5;
    ctx.save();
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(8, Math.min(obs.w, obs.h) * 0.44), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(9, Math.min(obs.w, obs.h) * 0.46), Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (obs.kind === 'turbine_block') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.94);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#131C26',
      hazardTrim: true,
      hasConduit: true,
      seedIndex: obsIdx,
    });
    drawArmoredRoofCap(
      ctx,
      b,
      stateFlags.generatorPowered ? '#2EC4B6' : '#F4A261',
      '#0E151E',
    );
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    const fanCount = Math.max(2, Math.floor(tw / 72));
    for (let k = 0; k < fanCount; k++) {
      const fx = b.tx0 + ((k + 0.5) / fanCount) * tw;
      const fy = b.ty0 + th * 0.5;
      const r = Math.max(10, Math.min(20, th * 0.34));
      ctx.fillStyle = '#070B11';
      ctx.strokeStyle = stateFlags.generatorPowered ? '#2EC4B6' : '#F4A261';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(stateFlags.generatorPowered ? timeSec * 5.2 + k : k * 0.7);
      ctx.strokeStyle = stateFlags.generatorPowered ? '#67E8F9' : '#64748B';
      ctx.lineWidth = 2.4;
      for (let bl = 0; bl < 4; bl++) {
        const a = (bl * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * (r - 3), Math.sin(a) * (r - 3));
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (obs.kind === 'filtration_tank') {
    if (
      drawAspectPreservedProp25D(
        ctx,
        stateFlags.assets['prop_steel_pillar_heavy'],
        obsCx,
        obs.y + obs.h + 4,
        Math.max(obs.w * 0.96, 94),
        Math.max(obs.h * 1.65, 138),
      )
    ) {
      return;
    }
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.96);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#0C212A',
      hazardTrim: true,
      hasConduit: true,
      seedIndex: obsIdx,
    });
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    ctx.fillStyle = '#112936';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(b.tx0, b.ty0, tw, th, 10);
    ctx.fill();
    ctx.stroke();

    const tankCount = tw >= th ? 2 : 1;
    for (let k = 0; k < tankCount; k++) {
      const tx = b.tx0 + ((k + 0.5) / tankCount) * tw;
      const ty = b.ty0 + th * 0.5;
      const rad = Math.max(10, Math.min(tw / (tankCount * 2.4), th * 0.38));
      ctx.fillStyle = '#071520';
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tx, ty, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(46, 196, 182, ${0.42 + 0.25 * Math.sin(timeSec * 3 + k)})`;
      ctx.beginPath();
      ctx.arc(tx, ty, rad * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (obs.kind === 'morgue_drawer_bank') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.88);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#182534',
      hazardTrim: false,
      hasConduit: true,
      seedIndex: obsIdx,
    });
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    ctx.fillStyle = '#243548';
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 1.8;
    ctx.fillRect(b.tx0, b.ty0, tw, th);
    ctx.strokeRect(b.tx0, b.ty0, tw, th);

    const vertical = th >= tw;
    const cells = Math.max(3, Math.floor((vertical ? th : tw) / 42));
    for (let c = 0; c < cells; c++) {
      const u0 = c / cells;
      const u1 = (c + 1) / cells;
      const rx = vertical ? b.tx0 + 4 : b.tx0 + tw * u0 + 3;
      const ry = vertical ? b.ty0 + th * u0 + 3 : b.ty0 + 4;
      const rw = vertical ? Math.max(6, tw - 8) : Math.max(6, tw * (u1 - u0) - 6);
      const rh = vertical ? Math.max(6, th * (u1 - u0) - 6) : Math.max(6, th - 8);
      ctx.fillStyle = '#172330';
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.2;
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeRect(rx, ry, rw, rh);
      // Recessed chrome drawer handle & frost LED
      ctx.fillStyle = '#BAE6FD';
      ctx.fillRect(rx + rw * 0.3, ry + rh * 0.45, Math.max(6, rw * 0.4), 3);
      ctx.fillStyle = c === 1 ? '#F4A261' : '#38BDF8';
      ctx.fillRect(rx + 4, ry + 4, 4, 4);
    }
    ctx.restore();
    return;
  }

  if (obs.kind === 'autopsy_table') {
    if (
      drawAspectPreservedProp25D(
        ctx,
        stateFlags.assets['prop_medical_gurney'],
        obsCx,
        obs.y + obs.h + 6,
        Math.max(obs.w * 0.94, 96),
        Math.max(obs.h * 1.85, 114),
      )
    ) {
      return;
    }
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.48);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#182834',
      hazardTrim: false,
      seedIndex: obsIdx,
    });
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 1.8;
    ctx.fillRect(b.tx0, b.ty0, tw, th);
    ctx.strokeRect(b.tx0, b.ty0, tw, th);

    // Stainless recessed exam trough + surgical tray + subtle blood trace
    ctx.fillStyle = '#475569';
    ctx.fillRect(b.tx0 + 8, b.ty0 + 7, Math.max(10, tw - 16), Math.max(8, th - 14));
    if (gfx.shadowQuality !== 'simple') {
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 1;
      ctx.strokeRect(b.tx0 + 8, b.ty0 + 7, Math.max(10, tw - 16), Math.max(8, th - 14));
    }
    ctx.fillStyle = 'rgba(153, 10, 28, 0.55)';
    ctx.beginPath();
    ctx.ellipse(b.tx0 + tw * 0.45, b.ty0 + th * 0.5, Math.max(8, tw * 0.14), Math.max(4, th * 0.16), 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (obs.kind === 'railing_barrier') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.54);
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

    // Tubular safety stanchions from floor footprint to elevated handrail
    const horiz = obs.w >= obs.h;
    const posts = Math.max(2, Math.floor((horiz ? obs.w : obs.h) / 48) + 1);
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 3;
    for (let p = 0; p < posts; p++) {
      const u = p / Math.max(1, posts - 1);
      const px = obs.x + (horiz ? obs.w * u : obs.w * 0.5);
      const py = obs.y + (horiz ? obs.h * 0.5 : obs.h * u);
      const tx = b.tx0 + (horiz ? (b.tx1 - b.tx0) * u : (b.tx1 - b.tx0) * 0.5);
      const ty = b.ty0 + (horiz ? (b.ty1 - b.ty0) * 0.5 : (b.ty1 - b.ty0) * u);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }

    ctx.strokeStyle = '#F4A261';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (horiz) {
      ctx.moveTo(b.tx0 + 2, (b.ty0 + b.ty1) * 0.5);
      ctx.lineTo(b.tx1 - 2, (b.ty0 + b.ty1) * 0.5);
    } else {
      ctx.moveTo((b.tx0 + b.tx1) * 0.5, b.ty0 + 2);
      ctx.lineTo((b.tx0 + b.tx1) * 0.5, b.ty1 - 2);
    }
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (obs.kind === 'bulkhead_divider') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.96);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#151E2B',
      hazardTrim: true,
      hasConduit: true,
      seedIndex: obsIdx,
    });
    drawArmoredRoofCap(ctx, b, '#475569', '#0B111A');
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    ctx.strokeStyle = '#F4A261';
    ctx.lineWidth = 2;
    ctx.strokeRect(b.tx0 + 5, b.ty0 + 5, Math.max(4, tw - 10), Math.max(4, th - 10));
    ctx.restore();
    return;
  }

  if (obs.kind === 'cargo_pallet') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.68);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#2E2116',
      hazardTrim: true,
      seedIndex: obsIdx,
    });
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    ctx.fillStyle = '#4B3621';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.8;
    ctx.fillRect(b.tx0, b.ty0, tw, th);
    ctx.strokeRect(b.tx0, b.ty0, tw, th);

    // Strapped industrial freight containers atop wooden pallet
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.4;
    ctx.fillRect(b.tx0 + 6, b.ty0 + 5, Math.max(8, tw * 0.44), Math.max(8, th - 10));
    ctx.strokeRect(b.tx0 + 6, b.ty0 + 5, Math.max(8, tw * 0.44), Math.max(8, th - 10));
    ctx.fillStyle = '#334155';
    ctx.fillRect(b.tx0 + tw * 0.52, b.ty0 + 5, Math.max(8, tw * 0.42), Math.max(8, th - 10));
    ctx.strokeRect(b.tx0 + tw * 0.52, b.ty0 + 5, Math.max(8, tw * 0.42), Math.max(8, th - 10));

    ctx.fillStyle = '#F4A261';
    ctx.fillRect(b.tx0 + 3, b.ty0 + th * 0.5 - 2, tw - 6, 4);
    ctx.restore();
    return;
  }

  if (obs.kind === 'steam_pipe') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.62);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#261C17',
      hazardTrim: false,
      seedIndex: obsIdx,
    });
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    ctx.fillStyle = '#47362B';
    ctx.strokeStyle = '#F4A261';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(b.tx0, b.ty0, tw, th, 8);
    ctx.fill();
    ctx.stroke();
    // Pipe flanges & pressure valve indicator
    const midX = (b.tx0 + b.tx1) * 0.5;
    const midY = (b.ty0 + b.ty1) * 0.5;
    ctx.fillStyle = '#D90429';
    ctx.beginPath();
    ctx.arc(midX, midY, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(226, 232, 240, ${0.18 + 0.14 * Math.sin(timeSec * 4 + obsIdx)})`;
    ctx.beginPath();
    ctx.arc(midX + Math.sin(timeSec * 2 + obsIdx) * 8, midY - 12, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (obs.kind === 'octagonal_corner') {
    const tri = getOctagonalCornerTriangle(obs);
    const offA = computeExtrudedOffset(tri.ax, tri.ay, vpX, vpY, 1.0);
    const offB = computeExtrudedOffset(tri.bx, tri.by, vpX, vpY, 1.0);
    const offC = computeExtrudedOffset(tri.cx, tri.cy, vpX, vpY, 1.0);

    const tAx = tri.ax + offA.dx;
    const tAy = tri.ay + offA.dy;
    const tBx = tri.bx + offB.dx;
    const tBy = tri.by + offB.dy;
    const tCx = tri.cx + offC.dx;
    const tCy = tri.cy + offC.dy;

    // Draw the 3 extruded vertical wedge faces (clockwise centroid outward normals)
    const centX = (tri.ax + tri.bx + tri.cx) / 3;
    const centY = (tri.ay + tri.by + tri.cy) / 3;
    const edges = [
      {x0: tri.ax, y0: tri.ay, x1: tri.bx, y1: tri.by, tx0: tAx, ty0: tAy, tx1: tBx, ty1: tBy},
      {x0: tri.bx, y0: tri.by, x1: tri.cx, y1: tri.cy, tx0: tBx, ty0: tBy, tx1: tCx, ty1: tCy},
      {x0: tri.cx, y0: tri.cy, x1: tri.ax, y1: tri.ay, tx0: tCx, ty0: tCy, tx1: tAx, ty1: tAy},
    ];
    for (let eIdx = 0; eIdx < edges.length; eIdx++) {
      const ed = edges[eIdx];
      const mx = (ed.x0 + ed.x1) * 0.5;
      const my = (ed.y0 + ed.y1) * 0.5;
      const nxRaw = mx - centX;
      const nyRaw = my - centY;
      const nLen = Math.max(1e-4, Math.hypot(nxRaw, nyRaw));
      drawWallQuadFace(
        ctx,
        ed.x0,
        ed.y0,
        ed.x1,
        ed.y1,
        ed.tx1,
        ed.ty1,
        ed.tx0,
        ed.ty0,
        nxRaw / nLen,
        nyRaw / nLen,
        lq,
        {
          baseDarkHex: '#0F1C2A',
          hazardTrim: true,
          hasConduit: true,
          seedIndex: obsIdx + eIdx,
        },
      );
    }

    // Beveled triangular octagonal wedge roof cap
    ctx.save();
    ctx.fillStyle = '#080E16';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(tAx, tAy);
    ctx.lineTo(tBx, tBy);
    ctx.lineTo(tCx, tCy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (gfx.shadowQuality !== 'simple') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.beginPath();
      ctx.moveTo((tAx + tBx + tCx) / 3, (tAy + tBy + tCy) / 3);
      ctx.lineTo((tAx + tBx) * 0.5, (tAy + tBy) * 0.5);
      ctx.lineTo((tBx + tCx) * 0.5, (tBy + tCy) * 0.5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (obs.kind === 'console_island') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.64);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#0D1C2B',
      hazardTrim: true,
      hasConduit: true,
      seedIndex: obsIdx,
    });
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    const cx = (b.tx0 + b.tx1) * 0.5;
    const cy = (b.ty0 + b.ty1) * 0.5;
    ctx.save();
    // Curved wrap-around control deck silhouette
    ctx.fillStyle = '#0B1724';
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(b.tx0, b.ty0, tw, th, 14);
    ctx.fill();
    ctx.stroke();

    // 3 curved multi-console CRT bays along deck
    const screens = 3;
    for (let k = 0; k < screens; k++) {
      const sx = b.tx0 + 18 + (k * Math.max(24, tw - 66)) / Math.max(1, screens - 1);
      const sy = b.ty0 + (k === 1 ? 8 : 13);
      ctx.fillStyle = '#040A10';
      ctx.strokeStyle = k === 1 ? '#2EC4B6' : '#38BDF8';
      ctx.lineWidth = 1.4;
      ctx.fillRect(sx, sy, 32, Math.max(12, th * 0.42));
      ctx.strokeRect(sx, sy, 32, Math.max(12, th * 0.42));
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * 4.5 + k);
      ctx.fillStyle = `rgba(34, 211, 238, ${0.26 * pulse})`;
      ctx.fillRect(sx + 3, sy + 3, 26, Math.max(6, th * 0.42 - 6));
    }

    ctx.fillStyle = '#F4A261';
    ctx.beginPath();
    ctx.arc(cx, cy + th * 0.25, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (obs.kind === 'server_rack') {
    if (
      drawAspectPreservedProp25D(
        ctx,
        stateFlags.assets['prop_server_workbench'],
        obsCx,
        obs.y + obs.h + 4,
        Math.max(obs.w * 0.98, 86),
        Math.max(obs.h * 1.75, 96),
      )
    ) {
      return;
    }
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.96);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#0A1320',
      hazardTrim: false,
      hasConduit: true,
      seedIndex: obsIdx,
    });
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    ctx.fillStyle = '#0E1726';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1.8;
    ctx.fillRect(b.tx0, b.ty0, tw, th);
    ctx.strokeRect(b.tx0, b.ty0, tw, th);

    // Mainframe blade bays & blinking cyan/amber LED matrix
    const horiz = tw >= th;
    const bays = Math.max(3, Math.floor((horiz ? tw : th) / 32));
    for (let k = 0; k < bays; k++) {
      const u = (k + 0.5) / bays;
      const bx = horiz ? b.tx0 + tw * u - 8 : b.tx0 + 6;
      const by = horiz ? b.ty0 + 6 : b.ty0 + th * u - 8;
      const bw = horiz ? 16 : Math.max(8, tw - 12);
      const bh = horiz ? Math.max(8, th - 12) : 16;
      ctx.fillStyle = '#060B13';
      ctx.fillRect(bx, by, bw, bh);
      const blink = Math.sin(timeSec * 6.5 + k * 1.7 + obsIdx) > 0;
      ctx.fillStyle = blink ? '#22D3EE' : '#F4A261';
      ctx.fillRect(bx + 3, by + 3, 4, 4);
      ctx.fillStyle = '#2EC4B6';
      ctx.fillRect(bx + 9, by + 3, 3, 4);
    }
    ctx.restore();
    return;
  }

  if (obs.kind === 'cryo_manifold') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 1.06);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#0C2233',
      hazardTrim: true,
      hasConduit: true,
      seedIndex: obsIdx,
    });
    const cx = (b.tx0 + b.tx1) * 0.5;
    const cy = (b.ty0 + b.ty1) * 0.5;
    const rad = Math.max(12, Math.min(b.tx1 - b.tx0, b.ty1 - b.ty0) * 0.42);
    const frostPulse = 0.55 + 0.45 * Math.sin(timeSec * 3.8 + obsIdx);
    ctx.save();
    ctx.fillStyle = '#081826';
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = `rgba(56, 189, 248, ${0.38 + frostPulse * 0.35})`;
    ctx.beginPath();
    ctx.arc(cx, cy, rad * 0.58, 0, Math.PI * 2);
    ctx.fill();

    // Crossed cryo manifold pipes
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - rad * 0.85, cy);
    ctx.lineTo(cx + rad * 0.85, cy);
    ctx.moveTo(cx, cy - rad * 0.85);
    ctx.lineTo(cx, cy + rad * 0.85);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (obs.kind === 'reagent_shelf') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.86);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#10242E',
      hazardTrim: false,
      seedIndex: obsIdx,
    });
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    ctx.fillStyle = '#193040';
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 1.8;
    ctx.fillRect(b.tx0, b.ty0, tw, th);
    ctx.strokeRect(b.tx0, b.ty0, tw, th);

    // Backlit reagent vials & cryo trays along shelf top
    const horiz = tw >= th;
    const vials = Math.max(3, Math.floor((horiz ? tw : th) / 24));
    for (let v = 0; v < vials; v++) {
      const u = (v + 0.5) / vials;
      const vx = horiz ? b.tx0 + tw * u : b.tx0 + tw * 0.5;
      const vy = horiz ? b.ty0 + th * 0.5 : b.ty0 + th * u;
      ctx.fillStyle =
        v % 3 === 0 ? '#22D3EE' : v % 3 === 1 ? '#84CC16' : '#F4A261';
      ctx.beginPath();
      ctx.arc(vx, vy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (obs.kind === 'vent_blower') {
    const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.94);
    drawExtrudedPrismFaces(ctx, b, lq, {
      baseDarkHex: '#0E2030',
      hazardTrim: true,
      hasConduit: true,
      seedIndex: obsIdx,
    });
    const tw = b.tx1 - b.tx0;
    const th = b.ty1 - b.ty0;
    ctx.save();
    ctx.fillStyle = '#0A1926';
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 2.0;
    ctx.fillRect(b.tx0, b.ty0, tw, th);
    ctx.strokeRect(b.tx0, b.ty0, tw, th);

    const fans = Math.max(2, Math.floor(tw / 88));
    for (let f = 0; f < fans; f++) {
      const fx = b.tx0 + ((f + 0.5) / fans) * tw;
      const fy = b.ty0 + th * 0.5;
      const r = Math.max(12, Math.min(26, th * 0.36));
      ctx.fillStyle = '#050C14';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(timeSec * 4.8 + f * 0.8);
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 3;
      for (let bl = 0; bl < 4; bl++) {
        const a = (bl * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4));
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (obs.kind === 'cryo_pod') {
    drawSingleCryoPod25D(
      ctx,
      {x: obsCx, y: obsCy, shattered: false, vat: false},
      obsIdx,
      vpX,
      vpY,
      lq,
      stateFlags.assets,
    );
    return;
  }

  // Default: 'desk' / 'cabinet' / console
  if (
    (obs.kind === 'desk' || obsKindStr === 'cabinet') &&
    drawAspectPreservedProp25D(
      ctx,
      stateFlags.assets['prop_facility_desk'],
      obsCx,
      obs.y + obs.h + 4,
      Math.max(obs.w * 0.94, 78),
      Math.max(obs.h * 1.6, 92),
    )
  ) {
    return;
  }

  const b = computeExtrudedBox(obs.x, obs.y, obs.w, obs.h, vpX, vpY, 0.48);
  drawExtrudedPrismFaces(ctx, b, lq, {
    baseDarkHex: '#18212E',
    hazardTrim: false,
    seedIndex: obsIdx,
  });
  drawArmoredRoofCap(ctx, b, '#475569', '#1E293B');
  // Scattered desktop clipboards / keyboard detail
  if (b.tx1 - b.tx0 > 70) {
    ctx.save();
    ctx.fillStyle = '#E2D9C5';
    ctx.fillRect(b.tx0 + 18, b.ty0 + 8, 14, 18);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(b.tx1 - 44, b.ty0 + 10, 26, 12);
    ctx.restore();
  }
}

/**
 * Renders Multi-Layered Floor Depth (Recessed Metal Floor Grates with Sub-Floor Pipes,
 * Massive Rotating B2 Bio-Reactor Turbine Rings beneath Transparent Grates,
 * Wet Floor Puddles & Dynamic Specular Floor Reflections) + Floor-Level Storytelling Props!
 */
export function drawMultiLayeredFloorDepth(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  vpX: number,
  vpY: number,
  lq: SceneLightQuery,
  aegisOverrideComplete: boolean,
  assets?: Record<string, HTMLImageElement | null>,
  difficulty: DifficultyId = 'standard',
  playerAcousticDb = 18,
  b1WaterDrained = false,
  operativeId: OperativeId = 'vance',
  options?: FloorDepthRenderOptions,
): void {
  const {timeSec} = lq;
  const gfx = getActiveGraphicsProfile();
  const staticOnly = Boolean(options?.staticOnly);
  const dynamicOnly = Boolean(options?.dynamicOnly);
  const drawStatic = !dynamicOnly;
  const drawDynamic = !staticOnly;
  const cx = room.width * 0.5;
  const cy = room.height * 0.5;

  // Sub-floor parallax offset (recessed below floor -> shifts TOWARD camera center!)
  const subDx = clamp((vpX - cx) * 0.055, -14, 14);
  const subDy = clamp((vpY - cy) * 0.055, -14, 14);
  const bounds = resolveWorldFrustumBounds(
    room.width,
    room.height,
    lq.frustum,
    options?.frustumBounds,
  );

  // 1. MASSIVE ROTATING SUB-FLOOR REACTOR TURBINE RINGS IN B2 CENTRAL BIO-REACTOR CORE!
  if (room.id === 'b2_reactor') {
    const rcx = 710;
    const rcy = 460;
    const outerR = 238;
    if (drawDynamic) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(rcx, rcy, outerR, 0, Math.PI * 2);
      ctx.clip();

      // Deep sub-reactor abyss
      ctx.fillStyle = '#03060B';
      ctx.fillRect(rcx - outerR, rcy - outerR, outerR * 2, outerR * 2);

      // Sub-floor glowing reactor coolant pool
      drawCachedGlowStamp(
        ctx,
        aegisOverrideComplete ? 'emerald' : 'crimson',
        rcx + subDx,
        rcy + subDy,
        outerR,
        0.44,
      );
      drawCachedGlowStamp(
        ctx,
        'emerald',
        rcx + subDx,
        rcy + subDy,
        outerR * 0.72,
        0.16,
      );

      // Outer rotating turbine ring (clockwise)
      ctx.save();
      ctx.translate(rcx + subDx * 0.8, rcy + subDy * 0.8);
      ctx.rotate(timeSec * 0.55);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(0, 0, 195, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = aegisOverrideComplete ? '#2EC4B6' : '#F4A261';
      ctx.lineWidth = 5;
      for (let b = 0; b < 12; b++) {
        const a = (b * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 125, Math.sin(a) * 125);
        ctx.lineTo(Math.cos(a + 0.18) * 195, Math.sin(a + 0.18) * 195);
        ctx.stroke();
      }
      ctx.restore();

      // Inner counter-rotating turbine ring
      ctx.save();
      ctx.translate(rcx + subDx * 0.45, rcy + subDy * 0.45);
      ctx.rotate(-timeSec * 1.05);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 142, 0, Math.PI * 2);
      ctx.stroke();
      for (let b = 0; b < 8; b++) {
        const a = (b * Math.PI) / 4;
        ctx.strokeStyle = '#67E8F9';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 96, Math.sin(a) * 96);
        ctx.lineTo(Math.cos(a - 0.2) * 142, Math.sin(a - 0.2) * 142);
        ctx.stroke();
      }
      ctx.restore();

      // Transparent Industrial Steel Floor Grate Mesh over the Turbine Pit
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.78)';
      ctx.lineWidth = 2.2;
      for (let gx = rcx - outerR; gx <= rcx + outerR; gx += 26) {
        ctx.beginPath();
        ctx.moveTo(gx, rcy - outerR);
        ctx.lineTo(gx, rcy + outerR);
        ctx.stroke();
      }
      for (let gy = rcy - outerR; gy <= rcy + outerR; gy += 26) {
        ctx.beginPath();
        ctx.moveTo(rcx - outerR, gy);
        ctx.lineTo(rcx + outerR, gy);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (drawStatic) {
      // Outer recessed bevel collar with hazard ring
      ctx.save();
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(rcx, rcy, outerR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#F4A261';
      ctx.setLineDash([14, 10]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(rcx, rcy, outerR + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 2. RECESSED METAL DRAINAGE CHANNELS & SUB-FLOOR PIPING ACROSS FACILITY
  const drawRecessedGrate = (
    gx: number,
    gy: number,
    gw: number,
    gh: number,
    pipeColor: string,
  ) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(gx, gy, gw, gh);
    ctx.clip();

    // Sub-floor abyss
    ctx.fillStyle = '#04060A';
    ctx.fillRect(gx, gy, gw, gh);

    // Parallax-shifted sub-floor pipes underneath the grate!
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 8;
    ctx.beginPath();
    if (gw >= gh) {
      ctx.moveTo(gx - 20, gy + gh * 0.42 + subDy * 0.45);
      ctx.lineTo(gx + gw + 20, gy + gh * 0.42 + subDy * 0.45);
    } else {
      ctx.moveTo(gx + gw * 0.42 + subDx * 0.45, gy - 20);
      ctx.lineTo(gx + gw * 0.42 + subDx * 0.45, gy + gh + 20);
    }
    ctx.stroke();

    ctx.strokeStyle = pipeColor;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Steel floor grate bars
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.85)';
    ctx.lineWidth = 2;
    if (gw >= gh) {
      for (let bx = gx + 10; bx < gx + gw; bx += 14) {
        ctx.beginPath();
        ctx.moveTo(bx, gy);
        ctx.lineTo(bx, gy + gh);
        ctx.stroke();
      }
    } else {
      for (let by = gy + 10; by < gy + gh; by += 14) {
        ctx.beginPath();
        ctx.moveTo(gx, by);
        ctx.lineTo(gx + gw, by);
        ctx.stroke();
      }
    }

    // Inner bevel shadow
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.lineWidth = 4;
    ctx.strokeRect(gx, gy, gw, gh);
    ctx.restore();

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(gx, gy, gw, gh);
  };

  if (drawStatic) {
    if (!room.isSafeRoom) {
      drawRecessedGrate(
        Math.round(room.width * 0.24),
        Math.round(room.height * 0.5 - 18),
        156,
        36,
        room.floor === 'B2' ? '#2EC4B6' : '#D90429',
      );
      drawRecessedGrate(
        Math.round(room.width * 0.66),
        Math.round(room.height * 0.5 - 18),
        156,
        36,
        room.floor === 'B1' ? '#67E8F9' : '#F4A261',
      );
    } else {
      drawRecessedGrate(
        Math.round(room.width * 0.5 - 70),
        Math.round(room.height * 0.72),
        140,
        28,
        '#2EC4B6',
      );
    }

    // 2b-2. B2-07 LOWERED STEEL DRAWBRIDGE DECK ACROSS CORROSIVE ACID AQUEDUCT!
    if (room.id === 'b2_tunnels') {
      ctx.save();
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(1020, 360, 160, 140);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.24)';
      ctx.fillRect(1026, 366, 148, 128);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      for (let bx = 1034; bx < 1172; bx += 18) {
        ctx.beginPath();
        ctx.moveTo(bx, 364);
        ctx.lineTo(bx, 496);
        ctx.stroke();
      }
      ctx.strokeStyle = '#2EC4B6';
      ctx.lineWidth = 3.5;
      ctx.strokeRect(1020, 362, 160, 136);
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(1020, 360, 160, 6);
      ctx.fillRect(1020, 494, 160, 6);
      ctx.restore();
    }
  }

  // 2c. B1-11 FLOODED SUB-LEVEL CORRIDOR & EXTRACTION ARENA 2 (static base only; ext_flooded waves handled by drawExtractionWaterZones25D): Ankle-Deep Sloshing Water
  if (
    room.id === 'b1_flooded_corridor' ||
    (room.id === 'ext_flooded' && !dynamicOnly)
  ) {
    ctx.save();
    if (!b1WaterDrained) {
      if (drawStatic) {
        ctx.fillStyle = 'rgba(8, 47, 73, 0.48)';
        ctx.fillRect(22, 22, room.width - 44, room.height - 44);
      }
      if (drawDynamic && room.id === 'b1_flooded_corridor' && gfx.enableWaterRipples) {
        const yStep = 110;
        const xStep = 56;
        const yMin = Math.max(24, bounds.minY);
        const yMax = Math.min(room.height - 24, bounds.maxY);
        const xMin = Math.max(24, bounds.minX);
        const xMax = Math.min(room.width - 24, bounds.maxX);
        if (yMax > yMin && xMax > xMin) {
          const shimmer = 0.5 + 0.5 * Math.sin(timeSec * 3.1);
          ctx.strokeStyle = `rgba(103, 232, 249, ${0.18 + shimmer * 0.08})`;
          ctx.lineWidth = 1.4;
          const wyStart = Math.max(
            90,
            Math.ceil((yMin - 90) / yStep) * yStep + 90,
          );
          const wxStart = Math.max(
            24,
            Math.floor((xMin - 24) / xStep) * xStep + 24,
          );
          for (let wy = wyStart; wy < yMax; wy += yStep) {
            ctx.beginPath();
            let started = false;
            for (let wx = wxStart; wx <= xMax; wx += xStep) {
              const dy = Math.sin(timeSec * 2.6 + wx * 0.02 + wy * 0.01) * 5;
              if (!started) {
                ctx.moveTo(wx, wy + dy);
                started = true;
              } else {
                ctx.lineTo(wx, wy + dy);
              }
            }
            ctx.stroke();
          }
        }
      }
    } else if (drawStatic) {
      ctx.fillStyle = 'rgba(46, 196, 182, 0.06)';
      ctx.fillRect(22, 22, room.width - 44, room.height - 44);
    }
    ctx.restore();
  }

  // 3. WET FLOOR PUDDLES (Prominent in Cold Storage Morgue, Waste Tunnels, Cryo-Lab & Greenhouse)
  const puddles: {x: number; y: number; rx: number; ry: number; tint: string}[] =
    room.id === 'b1_morgue'
      ? [
          {x: 420, y: 360, rx: 68, ry: 34, tint: 'rgba(56, 189, 248, 0.18)'},
          {x: 780, y: 385, rx: 74, ry: 38, tint: 'rgba(103, 232, 249, 0.18)'},
          {x: 590, y: 615, rx: 56, ry: 28, tint: 'rgba(56, 189, 248, 0.15)'},
        ]
      : room.id === 'b2_tunnels'
        ? [
            {x: 520, y: 230, rx: 78, ry: 40, tint: 'rgba(46, 196, 182, 0.18)'},
            {x: 690, y: 590, rx: 86, ry: 42, tint: 'rgba(132, 204, 22, 0.16)'},
            {x: 1090, y: 360, rx: 64, ry: 34, tint: 'rgba(46, 196, 182, 0.16)'},
          ]
        : room.id === 'b2_cryolab'
          ? [
              {x: 460, y: 400, rx: 72, ry: 36, tint: 'rgba(103, 232, 249, 0.2)'},
              {x: 840, y: 440, rx: 64, ry: 32, tint: 'rgba(56, 189, 248, 0.18)'},
            ]
          : room.id === 'greenhouse'
            ? [
                {x: 360, y: 450, rx: 64, ry: 30, tint: 'rgba(46, 196, 182, 0.16)'},
                {x: 710, y: 440, rx: 58, ry: 28, tint: 'rgba(132, 204, 22, 0.15)'},
              ]
            : [
                {
                  x: room.width * 0.44,
                  y: room.height * 0.62,
                  rx: 46,
                  ry: 24,
                  tint: 'rgba(30, 41, 59, 0.36)',
                },
              ];

  const fr = lq.frustum;
  for (let i = 0; i < puddles.length; i++) {
    const pd = puddles[i];
    if (
      fr &&
      !isRectInViewportFrustum(
        fr.camX,
        fr.camY,
        fr.viewW,
        fr.viewH,
        fr.zoom,
        pd.x - pd.rx,
        pd.y - pd.ry,
        pd.rx * 2,
        pd.ry * 2,
        120,
      )
    ) {
      continue;
    }
    if (drawStatic) {
      ctx.save();
      ctx.fillStyle = pd.tint;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(pd.x, pd.y, pd.rx, pd.ry, 0.12 * (i + 1), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (drawDynamic && gfx.enableWaterRipples) {
      ctx.save();
      const dFlash = Math.hypot(
        pd.x - lq.flashlightOriginX,
        pd.y - lq.flashlightOriginY,
      );
      const inFlash =
        lq.flashlightState !== 'OFF' && dFlash < lq.flashlightRange * 0.92;
      ctx.fillStyle = inFlash
        ? 'rgba(255, 243, 176, 0.26)'
        : 'rgba(226, 232, 240, 0.12)';
      ctx.beginPath();
      ctx.ellipse(
        pd.x - pd.rx * 0.22,
        pd.y - pd.ry * 0.22,
        pd.rx * 0.36,
        pd.ry * 0.24,
        0.1,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();
    }
  }

  // 4. REFLECTIVE FLOOR SPECULAR HIGHLIGHTS BENEATH FLICKERING CEILING LIGHTS
  if (drawDynamic && gfx.shadowQuality !== 'simple') {
    for (let i = 0; i < lq.lights.length; i++) {
      const lt = lq.lights[i];
      const specR = Math.max(18, lt.radius * 0.34);
      if (
        fr &&
        !isRectInViewportFrustum(
          fr.camX,
          fr.camY,
          fr.viewW,
          fr.viewH,
          fr.zoom,
          lt.x - specR,
          lt.y - specR,
          specR * 2,
          specR * 2,
          120,
        )
      ) {
        continue;
      }
      const flick =
        0.75 + 0.25 * Math.sin(timeSec * lt.flickerSpeed + lt.flickerPhase);
      drawCachedGlowStamp(
        ctx,
        ceilingLightToGlowKey(lt.color),
        lt.x,
        lt.y,
        specR,
        0.14 * flick,
      );
    }
  }

  // 4b. DISTINCT ENVIRONMENTAL ART & LIGHTING PER ROOM ARCHETYPE
  drawRoomArchetypeEnvironment25D(
    ctx,
    room,
    vpX,
    vpY,
    timeSec,
    aegisOverrideComplete,
    fr,
    {staticOnly, dynamicOnly},
  );

  // 5. FLOOR-SPECIFIC NON-BLOCKING STORYTELLING PROPS + STAGED HAZARD VIGNETTES
  if (drawDynamic && !(dynamicOnly && gfx.shadowQuality === 'simple')) {
    drawRoomStorytellingDetails(
      ctx,
      room.id,
      vpX,
      vpY,
      timeSec,
      lq,
      assets,
      difficulty,
      playerAcousticDb,
      operativeId,
    );
  }
}

export function drawExtractionWaterZones25D(
  ctx: CanvasRenderingContext2D,
  waterZones: readonly RectObstacle[],
  timeSec: number,
  options?: {
    staticOnly?: boolean;
    dynamicOnly?: boolean;
    frustumBounds?: WorldRectFrustumBounds;
  },
): void {
  if (waterZones.length === 0) return;
  const gfx = getActiveGraphicsProfile();
  const staticOnly = Boolean(options?.staticOnly);
  const dynamicOnly = Boolean(options?.dynamicOnly);
  const drawStatic = !dynamicOnly;
  const drawDynamic = !staticOnly && gfx.enableWaterRipples;
  const bounds = options?.frustumBounds;

  ctx.save();
  for (let z = 0; z < waterZones.length; z++) {
    const wz = waterZones[z];
    if (
      bounds &&
      (wz.x + wz.w < bounds.minX ||
        wz.x > bounds.maxX ||
        wz.y + wz.h < bounds.minY ||
        wz.y > bounds.maxY)
    ) {
      continue;
    }

    if (drawStatic) {
      ctx.fillStyle = 'rgba(8, 47, 73, 0.46)';
      ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.36)';
      ctx.lineWidth = 2.0;
      ctx.strokeRect(wz.x, wz.y, wz.w, wz.h);
    }

    if (drawDynamic) {
      const yStep = 110;
      const xStep = 56;
      const yMin = Math.max(wz.y + 38, bounds?.minY ?? wz.y + 38);
      const yMax = Math.min(wz.y + wz.h - 24, bounds?.maxY ?? wz.y + wz.h - 24);
      const xMin = Math.max(wz.x + 14, bounds?.minX ?? wz.x + 14);
      const xMax = Math.min(wz.x + wz.w - 14, bounds?.maxX ?? wz.x + wz.w - 14);
      if (yMax > yMin && xMax > xMin) {
        const shimmer = 0.5 + 0.5 * Math.sin(timeSec * 3.0 + z * 1.1);
        ctx.strokeStyle = `rgba(103, 232, 249, ${0.18 + shimmer * 0.14})`;
        ctx.lineWidth = 1.4;
        const ryStart =
          wz.y + 38 + Math.max(0, Math.ceil((yMin - (wz.y + 38)) / yStep)) * yStep;
        const rxStart =
          wz.x + 14 + Math.max(0, Math.floor((xMin - (wz.x + 14)) / xStep)) * xStep;
        for (let ry = ryStart; ry < yMax; ry += yStep) {
          ctx.beginPath();
          let started = false;
          for (let rx = rxStart; rx <= xMax; rx += xStep) {
            const wy = ry + Math.sin(timeSec * 2.8 + rx * 0.03 + z) * 4;
            if (!started) {
              ctx.moveTo(rx, wy);
              started = true;
            } else {
              ctx.lineTo(rx, wy);
            }
          }
          ctx.stroke();
        }
      }
    }
  }
  ctx.restore();
}

let cachedMedicalCheckerPattern: CanvasPattern | null = null;

function ensureMedicalCheckerPattern(
  ctx: CanvasRenderingContext2D,
): CanvasPattern | null {
  if (cachedMedicalCheckerPattern) return cachedMedicalCheckerPattern;
  if (typeof document === 'undefined') return null;
  const tile = document.createElement('canvas');
  tile.width = 104;
  tile.height = 104;
  const tCtx = tile.getContext('2d');
  if (!tCtx) return null;
  tCtx.fillStyle = 'rgba(203, 213, 225, 0.1)';
  tCtx.fillRect(0, 0, 52, 52);
  tCtx.fillRect(52, 52, 52, 52);
  tCtx.fillStyle = 'rgba(14, 116, 144, 0.08)';
  tCtx.fillRect(52, 0, 52, 52);
  tCtx.fillRect(0, 52, 52, 52);
  cachedMedicalCheckerPattern = ctx.createPattern(tile, 'repeat');
  return cachedMedicalCheckerPattern;
}

export function drawRoomArchetypeEnvironment25D(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  vpX: number,
  vpY: number,
  timeSec: number,
  aegisOverrideComplete: boolean,
  fr?: ViewportFrustumBounds,
  options?: {staticOnly?: boolean; dynamicOnly?: boolean},
): void {
  const gfx = getActiveGraphicsProfile();
  const id = room.id;
  const W = room.width;
  const H = room.height;
  const staticOnly = Boolean(options?.staticOnly);
  const dynamicOnly = Boolean(options?.dynamicOnly);
  const drawStatic = !dynamicOnly;
  const drawDynamic = !staticOnly;

  ctx.save();

  // 1. GREENHOUSE / BOTANICAL (`1F-03`, `1F-05`)
  if (id === 'greenhouse' || id === 'f1_toolshed') {
    if (drawStatic) {
      // Mossy damp tile floor & creeping moss grout
      ctx.fillStyle = 'rgba(16, 56, 42, 0.24)';
      ctx.fillRect(18, 18, W - 36, H - 36);
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.14)';
      ctx.lineWidth = 1.4;
      for (let x = 64; x < W - 40; x += 96) {
        ctx.beginPath();
        ctx.moveTo(x, 24);
        ctx.lineTo(x, H - 24);
        ctx.stroke();
      }
      for (let y = 64; y < H - 40; y += 96) {
        ctx.beginPath();
        ctx.moveTo(24, y);
        ctx.lineTo(W - 24, y);
        ctx.stroke();
      }

      // Overgrown glass planter bed borders & glass frame mullions around botanical beds
      for (const obs of room.obstacles) {
        if (obs.kind === 'desk' || obs.kind === 'vines') {
          ctx.fillStyle = 'rgba(132, 204, 22, 0.18)';
          ctx.fillRect(obs.x - 6, obs.y - 6, obs.w + 12, obs.h + 12);
          ctx.strokeStyle = 'rgba(103, 232, 249, 0.5)';
          ctx.lineWidth = 2;
          ctx.strokeRect(obs.x - 4, obs.y - 4, obs.w + 8, obs.h + 8);
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.3)';
          ctx.lineWidth = 1.2;
          for (let mx = obs.x + 32; mx < obs.x + obs.w - 16; mx += 44) {
            ctx.beginPath();
            ctx.moveTo(mx, obs.y - 4);
            ctx.lineTo(mx, obs.y + obs.h + 4);
            ctx.stroke();
          }
        }
      }

      // Scattered skylight glass shards on floor
      const shaftXs = [W * 0.28, W * 0.66];
      for (let i = 0; i < shaftXs.length; i++) {
        const sx = shaftXs[i];
        const sy = H * 0.36;
        ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
        for (let g = 0; g < 6; g++) {
          const gx = sx - 45 + ((g * 29) % 90);
          const gy = sy - 30 + ((g * 23) % 60);
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx + 7, gy + 2);
          ctx.lineTo(gx + 3, gy + 7);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Tangled vine silhouettes creeping inward from corners
      ctx.strokeStyle = 'rgba(54, 83, 20, 0.72)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(22, 22);
      ctx.quadraticCurveTo(95, 65, 145, 28);
      ctx.moveTo(W - 22, H - 22);
      ctx.quadraticCurveTo(W - 110, H - 70, W - 155, H - 28);
      ctx.moveTo(22, H - 22);
      ctx.quadraticCurveTo(85, H - 85, 38, H - 150);
      ctx.stroke();
    }

    if (drawDynamic) {
      // Shattered skylight shafts of pale moonlit cyan-green light
      const shaftXs = [W * 0.28, W * 0.66];
      for (let i = 0; i < shaftXs.length; i++) {
        const sx = shaftXs[i];
        const sy = H * 0.36;
        if (
          fr &&
          !isRectInViewportFrustum(
            fr.camX,
            fr.camY,
            fr.viewW,
            fr.viewH,
            fr.zoom,
            sx - 235,
            sy - 165,
            470,
            330,
            120,
          )
        ) {
          continue;
        }
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(-0.32);
        ctx.scale(1, 165 / 235);
        drawCachedGlowStamp(ctx, 'emerald', 0, 0, 235, 0.18);
        ctx.restore();
      }
    }

    ctx.restore();
    return;
  }

  // 2. MEDICAL / TRIAGE (`1F-06`, `1F-07`)
  if (id === 'medical' || id === 'f1_pharmacy') {
    const gurneys =
      id === 'medical'
        ? [
            {x: 520, y: 170},
            {x: 780, y: 170},
            {x: 560, y: 660},
          ]
        : [
            {x: 220, y: 430},
            {x: 740, y: 400},
          ];

    if (drawStatic) {
      // Cached 104x104 sterile checkerboard CanvasPattern (1 fillRect instead of ~300/frame)
      const checkerPat = ensureMedicalCheckerPattern(ctx);
      if (checkerPat) {
        ctx.save();
        ctx.translate(20, 20);
        ctx.fillStyle = checkerPat;
        ctx.fillRect(0, 0, Math.max(0, W - 40), Math.max(0, H - 40));
        ctx.restore();
      }

      for (const g of gurneys) {
        ctx.fillStyle = '#0F172A';
        ctx.strokeStyle = '#67E8F9';
        ctx.lineWidth = 1.4;
        ctx.fillRect(g.x - 32, g.y - 16, 64, 32);
        ctx.strokeRect(g.x - 32, g.y - 16, 64, 32);
        ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
        ctx.fillRect(g.x - 28, g.y - 12, 56, 24);
        ctx.fillStyle = '#2EC4B6';
        ctx.fillRect(g.x - 28, g.y - 12, 14, 24);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(g.x - 42, g.y - 24, 84, 48);
        ctx.setLineDash([]);
      }

      // Clinical triage floor emblem
      ctx.fillStyle = 'rgba(46, 196, 182, 0.14)';
      ctx.fillRect(W * 0.5 - 24, H * 0.5 - 6, 48, 12);
      ctx.fillRect(W * 0.5 - 6, H * 0.5 - 24, 12, 48);

      // Backlit glass medicine cabinets along north perimeter
      ctx.fillStyle = 'rgba(8, 47, 73, 0.85)';
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1.6;
      ctx.fillRect(W * 0.42, 20, 120, 18);
      ctx.strokeRect(W * 0.42, 20, 120, 18);
      for (let v = 0; v < 5; v++) {
        ctx.fillStyle = v % 2 === 0 ? '#2EC4B6' : '#E0F2FE';
        ctx.fillRect(W * 0.42 + 12 + v * 22, 25, 8, 8);
      }
    }

    if (drawDynamic) {
      for (const lp of gurneys) {
        if (
          fr &&
          !isRectInViewportFrustum(
            fr.camX,
            fr.camY,
            fr.viewW,
            fr.viewH,
            fr.zoom,
            lp.x - 115,
            lp.y - 115,
            230,
            230,
            120,
          )
        ) {
          continue;
        }
        drawCachedGlowStamp(ctx, 'cyan', lp.x, lp.y, 115, 0.22);
      }
    }

    ctx.restore();
    return;
  }

  // 3. SECURITY & ARMORY (`1F-01`, `1F-10`, `1F-11`)
  if (id === 'reception' || id === 'security' || id === 'f1_armory') {
    const monX = id === 'security' ? 210 : id === 'reception' ? 175 : 700;
    const monY = id === 'security' ? 156 : id === 'reception' ? 185 : 136;

    if (drawStatic) {
      // Dark ribbed anti-slip rubber flooring
      ctx.fillStyle = 'rgba(8, 12, 20, 0.44)';
      ctx.fillRect(20, 20, W - 40, H - 40);
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.36)';
      ctx.lineWidth = 2;
      for (let y = 32; y < H - 32; y += 16) {
        ctx.beginPath();
        ctx.moveTo(28, y);
        ctx.lineTo(W - 28, y);
        ctx.stroke();
      }

      // Steel reinforcement cages in Armory & Guard Booth
      if (id === 'f1_armory' || id === 'reception') {
        const cageX = id === 'f1_armory' ? 610 : 130;
        const cageY = id === 'f1_armory' ? 105 : 148;
        const cageW = id === 'f1_armory' ? 300 : 230;
        const cageH = id === 'f1_armory' ? 445 : 130;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = 1.3;
        ctx.strokeRect(cageX, cageY, cageW, cageH);
        for (let gx = cageX + 24; gx < cageX + cageW; gx += 28) {
          ctx.beginPath();
          ctx.moveTo(gx, cageY);
          ctx.lineTo(gx, cageY + cageH);
          ctx.stroke();
        }
      }

      // Monitor frames & bulletproof glass partition highlight
      for (let m = 0; m < 3; m++) {
        ctx.fillStyle = '#05080D';
        ctx.strokeStyle = '#F4A261';
        ctx.lineWidth = 1.4;
        ctx.fillRect(monX + m * 36, monY, 30, 18);
        ctx.strokeRect(monX + m * 36, monY, 30, 18);
      }

      ctx.strokeStyle = 'rgba(103, 232, 249, 0.28)';
      ctx.lineWidth = 4;
      if (id === 'security') {
        ctx.beginPath();
        ctx.moveTo(1076, 194);
        ctx.lineTo(1076, 586);
        ctx.stroke();
      } else if (id === 'reception') {
        ctx.strokeRect(146, 162, 198, 102);
      }
    }

    if (drawDynamic) {
      for (let m = 0; m < 3; m++) {
        ctx.fillStyle =
          Math.sin(timeSec * 5 + m) > -0.3
            ? 'rgba(244, 162, 97, 0.55)'
            : 'rgba(46, 196, 182, 0.5)';
        ctx.fillRect(monX + m * 36 + 3, monY + 3, 24, 12);
      }
    }

    ctx.restore();
    return;
  }

  // 4. SAFE ROOMS (`1F-02`, `B1-03`, `B2-03`, `DEV-00` NW Alcove)
  if ((room.isSafeRoom && id !== 'b2_elevator') || id === 'dev_sandbox') {
    if (id === 'dev_sandbox') {
      if (drawDynamic) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(24, 24, 356, 246);
        ctx.clip();
        drawCachedGlowStamp(ctx, 'amber', 202, 138, 195, 0.28);
        ctx.restore();

        const pulse = 0.6 + 0.4 * Math.sin(timeSec * 3.4);
        ctx.strokeStyle = `rgba(16, 185, 129, ${0.65 + pulse * 0.28})`;
        ctx.lineWidth = 4;
        ctx.strokeRect(223, 258, 149, 14);
        ctx.strokeRect(368, 150, 14, 112);
      }
    } else {
      if (drawDynamic) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(18, 18, W - 36, H - 36);
        ctx.clip();
        drawCachedGlowStamp(
          ctx,
          'amber',
          W * 0.5,
          H * 0.42,
          Math.max(W, H) * 0.48,
          0.24,
        );
        ctx.restore();
      }

      if (drawStatic) {
        // Safe room steel storage locker beside chest
        ctx.fillStyle = '#1E293B';
        ctx.strokeStyle = '#2EC4B6';
        ctx.lineWidth = 1.6;
        ctx.fillRect(72, 106, 56, 48);
        ctx.strokeRect(72, 106, 56, 48);
        ctx.strokeStyle = '#64748B';
        ctx.beginPath();
        ctx.moveTo(100, 108);
        ctx.lineTo(100, 152);
        ctx.stroke();
      }

      ctx.restore();
      return;
    }
  }

  // 5. FLOODED CONTAINMENT (`B1` rooms except `b1_darkroom`, plus `ext_flooded`)
  if (room.floor === 'B1' || id === 'ext_flooded') {
    const hasExplicitGrate = room.obstacles.some(
      (o) => o.kind === 'catwalk_grate' || o.kind === 'water_puddle',
    );
    if (drawStatic) {
      if (!hasExplicitGrate) {
        // Rusted steel catwalk grates running horizontally & vertically
        ctx.fillStyle = 'rgba(56, 34, 24, 0.42)';
        ctx.fillRect(40, H * 0.48 - 28, W - 80, 56);
        ctx.strokeStyle = 'rgba(180, 83, 9, 0.35)';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(40, H * 0.48 - 28, W - 80, 56);
        ctx.strokeStyle = 'rgba(71, 85, 105, 0.45)';
        ctx.lineWidth = 1.2;
        for (let gx = 54; gx < W - 54; gx += 18) {
          ctx.beginPath();
          ctx.moveTo(gx, H * 0.48 - 26);
          ctx.lineTo(gx, H * 0.48 + 26);
          ctx.stroke();
        }
      }

      // Room-specific Sub-Level B1 floor markings
      if (id === 'b1_operating_theater') {
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.24)';
        ctx.lineWidth = 2;
        ctx.strokeRect(450, 300, 330, 185);
        ctx.fillStyle = 'rgba(103, 232, 249, 0.08)';
        ctx.fillRect(450, 300, 330, 185);
      } else if (id === 'b1_generator') {
        ctx.strokeStyle = 'rgba(244, 162, 97, 0.24)';
        ctx.setLineDash([12, 8]);
        ctx.lineWidth = 2;
        ctx.strokeRect(255, 95, 770, 335);
        ctx.setLineDash([]);
      }

      if (!hasExplicitGrate) {
        const b1Pools = [
          {x: W * 0.28, y: H * 0.28, rx: 74, ry: 36},
          {x: W * 0.72, y: H * 0.72, rx: 84, ry: 40},
        ];
        for (let i = 0; i < b1Pools.length; i++) {
          const bp = b1Pools[i];
          ctx.fillStyle = 'rgba(8, 47, 73, 0.46)';
          ctx.strokeStyle = 'rgba(103, 232, 249, 0.22)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.ellipse(bp.x, bp.y, bp.rx, bp.ry, 0.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Leaking overhead pipes (2.5D ceiling parallax)
      const pipeOff = computeExtrudedOffset(W * 0.5, 48, vpX, vpY, 0.9);
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.65)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(40, 48 + pipeOff.dy * 0.4);
      ctx.lineTo(W - 40, 48 + pipeOff.dy * 0.4);
      ctx.stroke();
    }

    if (drawDynamic) {
      if (!hasExplicitGrate && gfx.enableWaterRipples) {
        const b1Pools = [
          {x: W * 0.28, y: H * 0.28, rx: 74, ry: 36},
          {x: W * 0.72, y: H * 0.72, rx: 84, ry: 40},
        ];
        for (let i = 0; i < b1Pools.length; i++) {
          const bp = b1Pools[i];
          if (
            fr &&
            !isRectInViewportFrustum(
              fr.camX,
              fr.camY,
              fr.viewW,
              fr.viewH,
              fr.zoom,
              bp.x - bp.rx,
              bp.y - bp.ry,
              bp.rx * 2,
              bp.ry * 2,
              120,
            )
          ) {
            continue;
          }
          const rProg = (timeSec * 0.75 + i * 0.45) % 1;
          ctx.strokeStyle = `rgba(186, 230, 253, ${(1 - rProg) * 0.42})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(
            bp.x,
            bp.y,
            Math.max(4, rProg * bp.rx * 0.8),
            Math.max(3, rProg * bp.ry * 0.8),
            0,
            0,
            Math.PI * 2,
          );
          ctx.stroke();
        }
      }

      if (
        !fr ||
        isRectInViewportFrustum(
          fr.camX,
          fr.camY,
          fr.viewW,
          fr.viewH,
          fr.zoom,
          W * 0.5 - 290,
          H * 0.5 - 290,
          580,
          580,
          120,
        )
      ) {
        drawCachedGlowStamp(ctx, 'amber', W * 0.5, H * 0.5, 290, 0.14);
      }
    }

    ctx.restore();
    return;
  }

  // 6. CRYO & REACTOR CORE (`B2` rooms except `b2_saferoom`, plus `ext_reactor`)
  if (room.floor === 'B2' || id === 'ext_reactor') {
    const ventPts = [
      {x: W * 0.2, y: H * 0.24},
      {x: W * 0.8, y: H * 0.76},
    ];

    if (drawStatic) {
      // Frosted metallic deck plates & glowing blue cryo-manifold floor conduits
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.16)';
      ctx.lineWidth = 1.4;
      for (let x = 48; x < W - 48; x += 128) {
        ctx.beginPath();
        ctx.moveTo(x, 24);
        ctx.lineTo(x, H - 24);
        ctx.stroke();
      }
      for (let y = 48; y < H - 48; y += 128) {
        ctx.beginPath();
        ctx.moveTo(24, y);
        ctx.lineTo(W - 24, y);
        ctx.stroke();
      }

      // Glowing cyan cryo-manifold conduits leading toward pillars
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
      ctx.lineWidth = 3;
      for (const obs of room.obstacles) {
        if (obs.kind === 'pillar') {
          const px = obs.x + obs.w * 0.5;
          const py = obs.y + obs.h * 0.5;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(W * 0.5, H * 0.5);
          ctx.stroke();
        }
      }

      // Sub-zero vent grates
      for (let i = 0; i < ventPts.length; i++) {
        const vp = ventPts[i];
        ctx.fillStyle = '#061420';
        ctx.strokeStyle = '#67E8F9';
        ctx.lineWidth = 1.5;
        ctx.fillRect(vp.x - 18, vp.y - 12, 36, 24);
        ctx.strokeRect(vp.x - 18, vp.y - 12, 36, 24);
      }

      // Heavy frost rim-lighting around room perimeter corners (cached once per room size)
      if (gfx.enableVignetteFractures) {
        const frostVigCvs = getCachedVignetteCanvas(
          'B2_FROST_CORNER',
          W,
          H,
          (vCtx, cw, ch) => {
            const fc = vCtx.createRadialGradient(
              cw * 0.5,
              ch * 0.5,
              Math.min(cw, ch) * 0.34,
              cw * 0.5,
              ch * 0.5,
              Math.max(cw, ch) * 0.72,
            );
            fc.addColorStop(0, 'rgba(0, 0, 0, 0)');
            fc.addColorStop(1, 'rgba(103, 232, 249, 0.16)');
            vCtx.fillStyle = fc;
            vCtx.fillRect(0, 0, cw, ch);
          },
        );
        if (frostVigCvs) {
          ctx.drawImage(frostVigCvs, 0, 0);
        }
      }

      if (id === 'b2_ring_corridor') {
        const rcx = 720;
        const rcy = 460;
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.72)';
        ctx.lineWidth = 110;
        ctx.beginPath();
        ctx.arc(rcx, rcy, 345, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(244, 162, 97, 0.36)';
        ctx.setLineDash([18, 14]);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(rcx, rcy, 345, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = 'rgba(103, 232, 249, 0.22)';
        ctx.lineWidth = 2;
        for (let s = 0; s < 8; s++) {
          const ang = (s * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(rcx + Math.cos(ang) * 288, rcy + Math.sin(ang) * 288);
          ctx.lineTo(rcx + Math.cos(ang) * 402, rcy + Math.sin(ang) * 402);
          ctx.stroke();
        }
      }

      if (id === 'b2_reactor' || id === 'ext_reactor') {
        const rcx = id === 'b2_reactor' ? 710 : 700;
        const rcy = id === 'b2_reactor' ? 460 : 440;
        const ringR = id === 'b2_reactor' ? 330 : 310;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(rcx, rcy, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(244, 162, 97, 0.34)';
        ctx.setLineDash([14, 10]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rcx, rcy, ringR + 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    if (drawDynamic) {
      for (let i = 0; i < ventPts.length; i++) {
        const vp = ventPts[i];
        if (
          fr &&
          !isRectInViewportFrustum(
            fr.camX,
            fr.camY,
            fr.viewW,
            fr.viewH,
            fr.zoom,
            vp.x - 78,
            vp.y - 78,
            156,
            156,
            120,
          )
        ) {
          continue;
        }
        const hiss = 0.45 + 0.55 * Math.sin(timeSec * 2.5 + i);
        drawCachedGlowStamp(ctx, 'frost', vp.x, vp.y, 78, 0.22 * hiss);
      }

      if (id === 'b2_ring_corridor') {
        const rcx = 720;
        const rcy = 460;
        const pulse = 0.65 + 0.35 * Math.sin(timeSec * 2.8);
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.32 + pulse * 0.14})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(rcx, rcy, 290, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(rcx, rcy, 400, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (id === 'b2_reactor' || id === 'ext_reactor') {
        const rcx = id === 'b2_reactor' ? 710 : 700;
        const rcy = id === 'b2_reactor' ? 460 : 440;
        const pulse = 0.72 + 0.28 * Math.sin(timeSec * 3.4);
        drawCachedGlowStamp(
          ctx,
          aegisOverrideComplete ? 'emerald' : 'violet',
          rcx,
          rcy,
          440,
          0.3 * pulse,
        );
        drawCachedGlowStamp(ctx, 'cyan', rcx, rcy, 320, 0.18 * pulse);
      }
    }
  }

  ctx.restore();
}

function drawWallDbWarningMonitor(
  ctx: CanvasRenderingContext2D,
  mx: number,
  my: number,
  dbValue: number,
  timeSec: number,
) {
  const clampedDb = clamp(dbValue, 8, 100);
  const isRed = clampedDb >= 76;
  const isAmber = !isRed && clampedDb >= 38;
  const activeCol = isRed ? '#FF2442' : isAmber ? '#F4A261' : '#2EC4B6';
  const statusTxt = isRed
    ? 'AGGRO!'
    : isAmber
      ? 'CAUTION'
      : 'SILENT';

  ctx.save();
  ctx.translate(mx, my);

  // Armored wall housing
  ctx.fillStyle = '#070C14';
  ctx.strokeStyle = isRed && Math.sin(timeSec * 14) > 0 ? '#FF2442' : '#334155';
  ctx.lineWidth = 2;
  ctx.fillRect(-62, -26, 124, 52);
  ctx.strokeRect(-62, -26, 124, 52);

  // Header label
  ctx.fillStyle = '#94A3B8';
  ctx.font = "bold 8px 'Share Tech Mono', monospace";
  ctx.textAlign = 'left';
  ctx.fillText('ACOUSTIC dB MONITOR', -55, -13);

  // Segmented 10-bar live LED meter (Green -> Amber -> Red)
  for (let b = 0; b < 10; b++) {
    const thresh = (b + 1) * 9.5;
    const lit = clampedDb >= thresh;
    const segCol = b >= 7 ? '#FF2442' : b >= 4 ? '#F4A261' : '#2EC4B6';
    ctx.fillStyle = lit ? segCol : '#16202E';
    ctx.fillRect(-55 + b * 11, -7, 8.5, 13);
  }

  // Live numeric dB & Blind Crawler threshold cue
  ctx.fillStyle = activeCol;
  ctx.font = "bold 9px 'Share Tech Mono', monospace";
  ctx.fillText(`${Math.round(clampedDb)} dB [${statusTxt}]`, -55, 19);
  ctx.restore();
}

function drawAcidTrajectoryScars(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  timeSec: number,
) {
  const pulse = 0.55 + 0.45 * Math.sin(timeSec * 4.2);
  ctx.save();
  // Etched glowing acid impact splash at landing zone
  ctx.fillStyle = `rgba(132, 204, 22, ${0.18 + pulse * 0.12})`;
  ctx.strokeStyle = `rgba(167, 244, 50, ${0.55 + pulse * 0.3})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(x2, y2, 26, 16, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Dotted acid lob trajectory arc showing Spitter ballistic path
  ctx.strokeStyle = `rgba(167, 244, 50, ${0.42 + pulse * 0.28})`;
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(
    (x1 + x2) * 0.5,
    Math.min(y1, y2) - 42,
    x2,
    y2,
  );
  ctx.stroke();
  ctx.setLineDash([]);

  // Animated sizzling droplet along scar arc
  const u = (timeSec * 0.65) % 1;
  const qx =
    (1 - u) * (1 - u) * x1 +
    2 * (1 - u) * u * ((x1 + x2) * 0.5) +
    u * u * x2;
  const qy =
    (1 - u) * (1 - u) * y1 +
    2 * (1 - u) * u * (Math.min(y1, y2) - 42) +
    u * u * y2;
  ctx.fillStyle = '#BEF264';
  ctx.beginPath();
  ctx.arc(qx, qy, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRiotShieldObservationVignette(
  ctx: CanvasRenderingContext2D,
  vx: number,
  vy: number,
  timeSec: number,
) {
  // Alternates every 4.0s: 0..2.2s Frontal Turret Fire (RICOCHET 0 DMG) -> 2.2..4.0s Flank Fire (STAGGER!)
  const cycle = timeSec % 4.0;
  const isFlankHit = cycle >= 2.2;

  ctx.save();
  ctx.translate(vx, vy);

  // Reinforced Ballistic Observation Bay Floor Box (Safe behind thick cyan glass!)
  ctx.fillStyle = 'rgba(6, 16, 26, 0.88)';
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2.4;
  ctx.fillRect(-92, -46, 184, 92);
  ctx.strokeRect(-92, -46, 184, 92);

  // Reinforced glass reflection diagonal lines
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-78, 42);
  ctx.lineTo(-48, -42);
  ctx.moveTo(42, 42);
  ctx.lineTo(72, -42);
  ctx.stroke();

  // Simulated Armored Riot-Husk facing LEFT (-X) inside sealed test bay
  const huskX = 12 + (isFlankHit ? Math.sin(timeSec * 36) * 2.5 : 0);
  const huskY = 2;

  // Riot-Husk torso + ballistic shield facing LEFT
  ctx.fillStyle = isFlankHit ? '#991B1B' : '#243040';
  ctx.strokeStyle = '#05070A';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(huskX, huskY, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Heavy Ballistic Shield on LEFT (-X) front
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#F4A261';
  ctx.lineWidth = 2;
  ctx.fillRect(huskX - 18, huskY - 15, 6, 30);
  ctx.strokeRect(huskX - 18, huskY - 15, 6, 30);

  if (!isFlankHit) {
    // Phase A: Frontal automated turret rounds deflecting off shield!
    const pulse = (cycle * 5) % 1;
    ctx.strokeStyle = '#FFF3B0';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-78, huskY);
    ctx.lineTo(huskX - 19, huskY);
    ctx.stroke();

    // Deflected ricochet sparks bouncing off front shield
    ctx.strokeStyle = '#F4A261';
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath();
      ctx.moveTo(huskX - 19, huskY);
      ctx.lineTo(huskX - 32 - pulse * 12, huskY + s * (10 + pulse * 12));
      ctx.stroke();
    }

    ctx.fillStyle = '#F4A261';
    ctx.font = "bold 8.5px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText('FRONT SHIELD: DEFLECTS!', 0, -32);
  } else {
    // Phase B: Rear/Flank crossfire strikes behind shield -> STAGGER!
    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(78, huskY - 8);
    ctx.lineTo(huskX + 12, huskY);
    ctx.stroke();

    ctx.fillStyle = '#FF2442';
    ctx.beginPath();
    ctx.arc(huskX + 10, huskY, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2EC4B6';
    ctx.font = "bold 8.5px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText('FLANK / KNEES: STAGGERS!', 0, -32);
  }

  ctx.fillStyle = '#BAE6FD';
  ctx.font = "bold 7.5px 'Share Tech Mono', monospace";
  ctx.textAlign = 'center';
  ctx.fillText('REINFORCED OBSERVATION GLASS', 0, 39);
  ctx.restore();
}

function drawRoomStorytellingDetails(
  ctx: CanvasRenderingContext2D,
  roomId: RoomId,
  vpX: number,
  vpY: number,
  timeSec: number,
  lq: SceneLightQuery,
  assets?: Record<string, HTMLImageElement | null>,
  difficulty: DifficultyId = 'standard',
  playerAcousticDb = 18,
  operativeId: OperativeId = 'vance',
) {
  ctx.save();
  // --- FLOOR 1F STORYTELLING PROPS ---
  if (roomId === 'reception') {
    // Overturned chair & scattered clipboards/papers + shattered partition shards + bullet-scarred barricade
    const papers = [
      {x: 310, y: 395, r: 0.3},
      {x: 495, y: 388, r: -0.45},
      {x: 540, y: 405, r: 0.2},
    ];
    for (const p of papers) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = '#E2D9C5';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 1;
      ctx.fillRect(-7, -9, 14, 18);
      ctx.strokeRect(-7, -9, 14, 18);
      ctx.restore();
    }
    // Shattered safety glass shards near west security booth
    ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
    for (let s = 0; s < 7; s++) {
      const gx = 232 + (s * 13) % 42;
      const gy = 215 + (s * 19) % 75;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + 7, gy + 2);
      ctx.lineTo(gx + 3, gy + 8);
      ctx.closePath();
      ctx.fill();
    }
    // Glowing cooling arc-weld beads sealing the south perimeter blast gate (Scene 01 Vance Arrival!)
    const weldPulse = 0.6 + 0.4 * Math.sin(timeSec * 4.2);
    ctx.save();
    ctx.strokeStyle = `rgba(244, 162, 97, ${0.55 + weldPulse * 0.35})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.moveTo(232, 694);
    ctx.lineTo(568, 694);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let wx = 250; wx <= 550; wx += 60) {
      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.arc(wx, 694, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (roomId === 'atrium' || roomId === 'greenhouse') {
    // Potted mutated bioluminescent ferns along safe perimeter corners
    const pots =
      roomId === 'atrium'
        ? [
            {x: 82, y: 120},
            {x: 1355, y: 120},
            {x: 82, y: 815},
            {x: 1355, y: 815},
          ]
        : [
            {x: 78, y: 95},
            {x: 960, y: 95},
            {x: 78, y: 585},
            {x: 960, y: 585},
          ];
    for (let i = 0; i < pots.length; i++) {
      const pt = pots[i];
      const off = computeExtrudedOffset(pt.x, pt.y, vpX, vpY, 0.45);
      ctx.fillStyle = '#3E2723';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const sway = Math.sin(timeSec * 2.4 + i) * 0.12;
      for (let f = 0; f < 5; f++) {
        const a = (f * Math.PI * 2) / 5 + sway;
        ctx.strokeStyle = f % 2 === 0 ? '#2EC4B6' : '#80ED99';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(
          pt.x + off.dx + Math.cos(a) * 20,
          pt.y + off.dy + Math.sin(a) * 20,
        );
        ctx.stroke();
      }
    }
  } else if (roomId === 'medical' || roomId === 'security') {
    // Shattered quarantine glass & bullet-scarred perimeter barricade markings
    const gxBase = roomId === 'medical' ? 580 : 592;
    const gyBase = roomId === 'medical' ? 612 : 340;
    ctx.fillStyle = 'rgba(186, 230, 253, 0.58)';
    for (let s = 0; s < 8; s++) {
      const sx = gxBase + s * 14;
      const sy = gyBase + ((s * 11) % 24);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 6, sy + 3);
      ctx.lineTo(sx + 2, sy + 7);
      ctx.closePath();
      ctx.fill();
    }

  } else if (roomId === 'f1_quarantine') {
    // 1F-08 North Quarantine Corridor: Reinforced Observation Bay rendered in renderer.ts with live RiotHusk_Enemy_Sheet!
    void drawRiotShieldObservationVignette;
  } else if (roomId === 'f1_pharmacy') {
    // 1F-07 Cold Pharmacy Storage: Live Wall Acoustic dB Warning Monitor for Blind Crawlers!
    drawWallDbWarningMonitor(ctx, 215, 92, playerAcousticDb, timeSec);
  }

  if (roomId === 'greenhouse') {
    // 1F-05 Greenhouse: West Quarantine Lab Access Vent + Corporal Daniel Vance's glinting bloodstained security badge!
    ctx.save();
    // Quarantined Lab Access Vent Grille on west wall (Scene 01 Elena Arrival)
    ctx.fillStyle = '#09121B';
    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = 2;
    ctx.fillRect(18, 382, 24, 56);
    ctx.strokeRect(18, 382, 24, 56);
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.6;
    for (let vy = 390; vy <= 430; vy += 8) {
      ctx.beginPath();
      ctx.moveTo(21, vy);
      ctx.lineTo(39, vy);
      ctx.stroke();
    }
    ctx.fillStyle = '#2EC4B6';
    ctx.beginPath();
    ctx.arc(30, 376, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Slumped containment rig + bloodstained silver/cyan security badge beside planters
    ctx.fillStyle = 'rgba(138, 12, 30, 0.72)';
    ctx.beginPath();
    ctx.ellipse(342, 294, 22, 13, -0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#182230';
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(345, 290, 18, 12, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (operativeId === 'elena') {
      // Scenario B (18:15): Shattered Riot Visor & Sector 4 Radio (`Cpl. D. Vance` stenciled on strap)
      ctx.save();
      ctx.translate(332, 298);
      ctx.rotate(0.22);
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-9, -6, 15, 10, 3);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-4, -5);
      ctx.lineTo(1, 0);
      ctx.lineTo(-2, 3);
      ctx.stroke();
      // Sector 4 handheld radio + antenna
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#2EC4B6';
      ctx.fillRect(6, -4, 6, 9);
      ctx.strokeRect(6, -4, 6, 9);
      ctx.strokeStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.moveTo(10, -4);
      ctx.lineTo(10, -10);
      ctx.stroke();
      ctx.restore();
    } else {
      // Scenario A (18:10): Glinting Cracked Bloodstained Security ID Badge beside Hydroponic Bed A
      ctx.save();
      ctx.translate(332, 298);
      ctx.rotate(0.28);
      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.4;
      ctx.fillRect(-7, -5, 14, 10);
      ctx.strokeRect(-7, -5, 14, 10);
      ctx.fillStyle = '#D90429';
      ctx.beginPath();
      ctx.arc(3, 2, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = Math.sin(timeSec * 6) > 0 ? '#FF1E42' : '#7F1D1D';
    ctx.beginPath();
    ctx.arc(358, 294, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawSpecularMicroGlint(ctx, 332, 298, timeSec, 7, true, '#FFF3B0');
  }

  // NIGHTMARE (& B1/B2 Acoustic Zones): Live Wall-Mounted Audio-Decibel Warning Monitor + Acid Trajectory Scars!
  if (roomId === 'b1_airlock') {
    drawWallDbWarningMonitor(ctx, 145, 235, playerAcousticDb, timeSec);
  } else if (roomId === 'b1_autopsy') {
    drawWallDbWarningMonitor(ctx, 155, 115, playerAcousticDb, timeSec);
  } else if (roomId === 'b1_flooded_corridor') {
    drawWallDbWarningMonitor(ctx, 210, 115, playerAcousticDb, timeSec);
  } else if (roomId === 'b1_morgue') {
    drawWallDbWarningMonitor(ctx, 1085, 275, playerAcousticDb, timeSec);
    if (difficulty === 'nightmare') {
      drawAcidTrajectoryScars(ctx, 930, 610, 745, 535, timeSec);
    }
  } else if (roomId === 'b2_freight_landing') {
    // B2-01 Industrial Hazard Warning Signboard warning about B2-07 Corrosive Green Acid Runoff!
    ctx.save();
    ctx.fillStyle = '#141B12';
    ctx.strokeStyle = '#F4A261';
    ctx.lineWidth = 2.4;
    ctx.fillRect(615, 36, 190, 44);
    ctx.strokeRect(615, 36, 190, 44);
    ctx.fillStyle = '#84CC16';
    ctx.font = "bold 9px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText('⚠ CAUTION: ACID RUNOFF [B2-07]', 710, 54);
    ctx.fillStyle = '#FFF3B0';
    ctx.font = "bold 8px 'Share Tech Mono', monospace";
    ctx.fillText('CARRY BLUE HERBS / ANTIDOTE!', 710, 70);
    ctx.restore();
  } else if (roomId === 'b2_cryo_vault') {
    drawWallDbWarningMonitor(ctx, 295, 92, playerAcousticDb, timeSec);
  } else if (roomId === 'b2_ventilation_bay') {
    drawWallDbWarningMonitor(ctx, 885, 92, playerAcousticDb, timeSec);
    // Rotating frost-rimmed exhaust fan blades inside B2-08 Thermal Ventilation Bay!
    for (const fanX of [275, 785]) {
      ctx.save();
      ctx.translate(fanX, 118);
      ctx.fillStyle = '#06131D';
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.rotate(timeSec * 3.8);
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 4;
      for (let b = 0; b < 4; b++) {
        const a = (b * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 23, Math.sin(a) * 23);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (roomId === 'b2_tunnels') {
    drawWallDbWarningMonitor(ctx, 465, 115, playerAcousticDb, timeSec);
    drawAcidTrajectoryScars(ctx, 1265, 290, 945, 395, timeSec);
    if (difficulty === 'nightmare') {
      drawAcidTrajectoryScars(ctx, 760, 175, 560, 255, timeSec + 0.8);
    }
  } else if (roomId === 'greenhouse') {
    drawAcidTrajectoryScars(ctx, 520, 190, 385, 320, timeSec);
  } else if (roomId === 'atrium' && difficulty === 'nightmare') {
    drawWallDbWarningMonitor(ctx, 185, 685, playerAcousticDb, timeSec);
  }

  // --- FLOOR B1 STORYTELLING PROPS ---
  if (roomId === 'b1_morgue') {
    // Overhead cantilevered surgical lamps above the 3 autopsy tables (2.5D ceiling parallax!)
    const lamps = [
      {x: 395, y: 258},
      {x: 755, y: 258},
      {x: 575, y: 528},
    ];
    for (let i = 0; i < lamps.length; i++) {
      const lp = lamps[i];
      const off = computeExtrudedOffset(lp.x, lp.y, vpX, vpY, 1.15);
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lp.x, lp.y - 22);
      ctx.lineTo(lp.x + off.dx, lp.y + off.dy);
      ctx.stroke();

      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(lp.x + off.dx, lp.y + off.dy, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.arc(lp.x + off.dx, lp.y + off.dy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (roomId === 'b1_generator' || roomId === 'b1_freight_lobby') {
    // Perimeter High-Voltage Transformer Coils with periodic arcing blue electrical sparks!
    const coils =
      roomId === 'b1_generator'
        ? [
            {x: 72, y: 340},
            {x: 1208, y: 340},
          ]
        : [
            {x: 72, y: 180},
            {x: 1288, y: 180},
          ];
    for (let i = 0; i < coils.length; i++) {
      const c = coils[i];
      const off = computeExtrudedOffset(c.x, c.y, vpX, vpY, 0.9);
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c.x + off.dx, c.y + off.dy, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (Math.sin(timeSec * 14 + i * 2.1) > 0.35) {
        ctx.strokeStyle = '#BAE6FD';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(c.x + off.dx - 10, c.y + off.dy - 6);
        ctx.lineTo(c.x + off.dx + 3, c.y + off.dy + 2);
        ctx.lineTo(c.x + off.dx + 12, c.y + off.dy - 8);
        ctx.stroke();
      }
    }
  } else if (roomId === 'b1_archive_vault' || roomId === 'b1_watchpost') {
    // Perimeter tactical weapon rack outlines along north wall
    for (let rx = 805; rx <= 985; rx += 45) {
      const off = computeExtrudedOffset(rx, 92, vpX, vpY, 0.7);
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(rx, 98);
      ctx.lineTo(rx + off.dx * 0.5, 82 + off.dy * 0.5);
      ctx.stroke();
    }
  }

  // --- B2-11 HISSING SUB-ZERO FROST VENTS, B2-14 LIQUID-NITROGEN PIPES & B2-15 RISING FOUNDRY SHAFT ---
  if (roomId === 'b2_ring_corridor') {
    const frostVents = [
      {x: 320, y: 145, dirX: 0, dirY: 1},
      {x: 1120, y: 145, dirX: 0, dirY: 1},
      {x: 1365, y: 460, dirX: -1, dirY: 0},
      {x: 720, y: 865, dirX: 0, dirY: -1},
    ];
    for (let v = 0; v < frostVents.length; v++) {
      const fv = frostVents[v];
      const hiss = 0.35 + 0.65 * Math.max(0, Math.sin(timeSec * 2.8 + v * 1.4));
      ctx.save();
      ctx.fillStyle = '#071521';
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1.8;
      ctx.fillRect(fv.x - 16, fv.y - 12, 32, 24);
      ctx.strokeRect(fv.x - 16, fv.y - 12, 32, 24);
      if (hiss > 0.4) {
        drawCachedGlowStamp(
          ctx,
          'frost',
          fv.x + fv.dirX * 48,
          fv.y + fv.dirY * 48,
          68,
          0.28 * hiss,
        );
      }
      ctx.restore();
    }
  } else if (roomId === 'b2_coolant_tower') {
    ctx.save();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(95, 92);
    ctx.lineTo(985, 92);
    ctx.moveTo(95, 568);
    ctx.lineTo(985, 568);
    ctx.stroke();
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  } else if (roomId === 'b2_elevator') {
    // Rising industrial freight elevator shaft rails & scrolling coastal foundry girder markers
    ctx.save();
    const scrollY = (timeSec * 92) % 120;
    ctx.strokeStyle = '#F4A261';
    ctx.setLineDash([16, 12]);
    ctx.lineWidth = 3.5;
    ctx.strokeRect(36, 36, 1088, 688);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(103, 232, 249, 0.22)';
    for (let gy = -60 + scrollY; gy < 760; gy += 120) {
      ctx.fillRect(18, gy, 14, 28);
      ctx.fillRect(1128, gy, 14, 28);
    }
    ctx.restore();
  }

  // Note: 2.5D upright Cryo-Containment Pods & Vats are rendered inside the
  // Single Unified Y-Sorted Render Queue (`drawSingleCryoPod25D`) so walking north
  // behind a pod occludes lower legs while walking south in front draws cleanly on top!
  void assets;

  if (roomId === 'b2_reactor') {
    // Active cryo-vent frost nozzles along the 4 octagonal cryo-manifolds
    const nozzles = [
      {x: 362, y: 262, dx: 1, dy: 1},
      {x: 1058, y: 262, dx: -1, dy: 1},
      {x: 362, y: 658, dx: 1, dy: -1},
      {x: 1058, y: 658, dx: -1, dy: -1},
    ];
    for (let n = 0; n < nozzles.length; n++) {
      const nz = nozzles[n];
      const hiss = 0.4 + 0.6 * Math.max(0, Math.sin(timeSec * 3.1 + n * 1.3));
      drawCachedGlowStamp(
        ctx,
        'frost',
        nz.x + nz.dx * 42,
        nz.y + nz.dy * 42,
        58,
        0.22 * hiss,
      );
    }
  }

  if (roomId === 'b2_tunnels' || roomId === 'b2_reactor') {
    // Creeping perimeter bioluminescent bio-vines
    ctx.strokeStyle = '#365314';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(30, 240);
    ctx.quadraticCurveTo(68, 320, 36, 410);
    ctx.moveTo(roomId === 'b2_reactor' ? 1388 : 1348, 520);
    ctx.quadraticCurveTo(roomId === 'b2_reactor' ? 1345 : 1305, 600, roomId === 'b2_reactor' ? 1385 : 1345, 680);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * 3-LAYER HIGH-CONTRAST ENTITY SEPARATION HELPERS:
 * 1) Grounded Directional Contact Shadow stretched away from active light
 * 2) Directional Rim-Light Highlight Arc facing active light
 * 3) Periodic 4-Point Specular Micro-Glint on Pickups & Props
 */
export function drawDirectionalContactShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  lightOriginX: number,
  lightOriginY: number,
  alpha = 0.68,
): void {
  if (getActiveGraphicsProfile().shadowQuality === 'simple') {
    ctx.save();
    ctx.fillStyle = `rgba(3, 5, 9, ${alpha * 0.72})`;
    ctx.beginPath();
    ctx.ellipse(
      x,
      y + 2,
      Math.max(2, rx * 0.92),
      Math.max(2, ry * 0.82),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();
    return;
  }
  const dx = x - lightOriginX;
  const dy = y - lightOriginY;
  const dist = Math.hypot(dx, dy);
  const stretch = dist > 4 ? clamp(dist / 220, 0.15, 0.85) : 0.2;
  const nx = dist > 4 ? dx / dist : 0.6;
  const ny = dist > 4 ? dy / dist : 0.8;
  const offX = nx * rx * 0.42 * stretch;
  const offY = ny * ry * 0.42 * stretch + 2.5;
  const ang = Math.atan2(ny, nx);

  ctx.save();
  ctx.translate(x + offX, y + offY);
  ctx.rotate(ang);
  ctx.fillStyle = `rgba(3, 5, 9, ${alpha * 0.48})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(2, rx * (1.18 + stretch * 0.34)), Math.max(2, ry * 1.05), 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(2, 4, 8, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(-rx * 0.12, 0, Math.max(1.5, rx * 0.88), Math.max(1.5, ry * 0.82), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawDirectionalRimHighlight(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  lightOriginX: number,
  lightOriginY: number,
  rimColor: string,
  alpha = 0.78,
): void {
  if (radius <= 1 || getActiveGraphicsProfile().shadowQuality === 'simple') {
    return;
  }
  const toLightAng = Math.atan2(lightOriginY - y, lightOriginX - x);
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 1.75;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, Math.max(2, radius), toLightAng - 0.92, toLightAng + 0.92);
  ctx.stroke();
  ctx.restore();
}

export function drawSpecularMicroGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  timeSec: number,
  seed: number,
  inFlashlightBeam: boolean,
  color = '#FFF3B0',
): void {
  const gfx = getActiveGraphicsProfile();
  if (gfx.shadowQuality === 'simple' || !gfx.enableWaterRipples) return;
  const wave = Math.sin(timeSec * (inFlashlightBeam ? 6.2 : 3.1) + seed * 1.9);
  const thresh = inFlashlightBeam ? 0.25 : 0.72;
  if (wave <= thresh) return;
  const u = (wave - thresh) / (1 - thresh);
  const arm = (inFlashlightBeam ? 8.5 : 5.5) * u;

  ctx.save();
  ctx.translate(x + 6, y - 6);
  ctx.globalAlpha = clamp(u * (inFlashlightBeam ? 0.95 : 0.65), 0, 1);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-arm, 0);
  ctx.lineTo(arm, 0);
  ctx.moveTo(0, -arm);
  ctx.lineTo(0, arm);
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * POOLED, ZERO-GC MULTI-PLANE ATMOSPHERIC PARTICLES (56 PRE-ALLOCATED MOTES)
 * - Plane 1 (1.04x): Warm floating dust motes illuminated inside the flashlight cone!
 * - Plane 2 (1.14x): Drifting cryo-mist / emerald reactor spores / embers!
 */
interface AtmosphericMote {
  nx: number;
  ny: number;
  vx: number;
  vy: number;
  size: number;
  plane: 0 | 1;
  phase: number;
}

const ATMOS_POOL: AtmosphericMote[] = Array.from({length: 56}, (_, i) => ({
  nx: ((i * 73) % 100) / 100,
  ny: ((i * 41 + 17) % 100) / 100,
  vx: (((i * 29) % 21) - 10) * 1.3,
  vy: (((i * 19) % 17) - 9) * 1.2,
  size: i % 3 === 0 ? 2.4 : 1.5,
  plane: i % 2 === 0 ? 0 : 1,
  phase: i * 0.77,
}));

export function renderAtmosphericParticles25D(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  camX: number,
  camY: number,
  room: RoomDefinition,
  lq: SceneLightQuery,
): void {
  const gfx = getActiveGraphicsProfile();
  const atmosLimit = Math.min(ATMOS_POOL.length, gfx.atmosCount);
  if (atmosLimit <= 0) return;
  const {timeSec} = lq;
  const isCryo =
    room.id === 'b1_morgue' ||
    room.id === 'b2_cryolab' ||
    room.id === 'b2_cryo_vault' ||
    room.id === 'b2_reagent_store' ||
    room.id === 'b2_ventilation_bay' ||
    room.id === 'b2_incubation_bay' ||
    room.id === 'b2_ring_corridor' ||
    room.id === 'b2_coolant_tower' ||
    room.id === 'ext_reactor';
  const isBioSpore =
    room.id === 'greenhouse' ||
    room.id === 'b2_tunnels' ||
    room.id === 'b2_reactor';
  const isEmber = room.id === 'b1_generator' || room.id === 'b2_elevator';

  ctx.save();
  for (let i = 0; i < atmosLimit; i++) {
    const m = ATMOS_POOL[i];
    const pFactor = m.plane === 0 ? 1.04 : 1.14;
    const worldX =
      ((m.nx * room.width + timeSec * m.vx + Math.sin(timeSec * 0.8 + m.phase) * 18) %
        room.width +
        room.width) %
      room.width;
    const worldY =
      ((m.ny * room.height + timeSec * m.vy + Math.cos(timeSec * 0.7 + m.phase) * 18) %
        room.height +
        room.height) %
      room.height;

    const sx = (worldX - camX) * pFactor - (canvasWidth * (pFactor - 1)) * 0.5;
    const sy = (worldY - camY) * pFactor - (canvasHeight * (pFactor - 1)) * 0.5;
    if (sx < -16 || sx > canvasWidth + 16 || sy < -16 || sy > canvasHeight + 16) {
      continue;
    }

    // Check if mote is inside active flashlight cone
    let inBeam = false;
    if (
      lq.flashlightState !== 'OFF' &&
      lq.flashlightState !== 'EMERGENCY_RED' &&
      lq.flashlightIntensity > 0.1
    ) {
      const dx = worldX - lq.flashlightOriginX;
      const dy = worldY - lq.flashlightOriginY;
      const d = Math.hypot(dx, dy);
      if (d > 12 && d < lq.flashlightRange * 0.92) {
        const ang = Math.atan2(dy, dx);
        const diff = Math.abs(
          Math.atan2(
            Math.sin(ang - lq.flashlightAngle),
            Math.cos(ang - lq.flashlightAngle),
          ),
        );
        if (diff <= lq.flashlightHalfAngle) {
          inBeam = true;
        }
      }
    }

    const shimmer = 0.55 + 0.45 * Math.sin(timeSec * 3.6 + m.phase);
    if (inBeam) {
      ctx.globalAlpha = 0.62 * shimmer * lq.flashlightIntensity;
      ctx.fillStyle =
        lq.flashlightState === 'LOW_FLICKER' ? '#E09F3E' : '#FFF3B0';
      ctx.beginPath();
      ctx.arc(sx, sy, m.size * 1.15, 0, Math.PI * 2);
      ctx.fill();
    } else if (m.plane === 1 && (isCryo || isBioSpore || isEmber)) {
      ctx.globalAlpha = (isCryo ? 0.24 : 0.34) * shimmer;
      ctx.fillStyle = isCryo
        ? '#67E8F9'
        : isBioSpore
          ? '#80ED99'
          : '#F4A261';
      ctx.beginPath();
      ctx.arc(sx, sy, isCryo ? m.size * 2.1 : m.size * 1.25, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawSingleCryoPod25D(
  ctx: CanvasRenderingContext2D,
  pod: RoomCryoPodProp,
  idx: number,
  vpX: number,
  vpY: number,
  lq: SceneLightQuery,
  assets?: Record<string, HTMLImageElement | null>,
): void {
  const {timeSec} = lq;
  const cryoPodImg = assets?.['cryo_containment_pod'];
  const podAspect = getConfig('assetCryoPodAspectRatio');
  const topOff = computeExtrudedOffset(pod.x, pod.y, vpX, vpY, 1.05);

  drawDirectionalContactShadow(
    ctx,
    pod.x,
    pod.y,
    28,
    19,
    lq.flashlightOriginX,
    lq.flashlightOriginY,
    0.78,
  );

  if (
    !pod.vat &&
    cryoPodImg &&
    cryoPodImg.complete &&
    cryoPodImg.naturalWidth > 0
  ) {
    const podH = 112;
    const podW = podH * podAspect;
    const px = pod.x + topOff.dx * 0.25 - podW * 0.5;
    const py = pod.y + 14 - podH;
    ctx.save();
    ctx.fillStyle = pod.shattered
      ? 'rgba(103, 232, 249, 0.18)'
      : 'rgba(46, 196, 182, 0.2)';
    ctx.beginPath();
    ctx.ellipse(pod.x, pod.y + 6, podW * 0.48, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(cryoPodImg, px, py, podW, podH);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#05070A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pod.x, pod.y, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (pod.vat) {
    ctx.fillStyle = 'rgba(16, 185, 129, 0.38)';
    ctx.strokeStyle = '#80ED99';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(
      pod.x + topOff.dx * 0.5,
      pod.y + topOff.dy * 0.5,
      21,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.stroke();

    const bR = 3 + Math.sin(timeSec * 6 + idx) * 1.5;
    ctx.fillStyle = '#A7F432';
    ctx.beginPath();
    ctx.arc(
      pod.x + topOff.dx * 0.5 + Math.cos(timeSec * 3) * 6,
      pod.y + topOff.dy * 0.5 + Math.sin(timeSec * 2.5) * 6,
      Math.max(1.5, bR),
      0,
      Math.PI * 2,
    );
    ctx.fill();
  } else if (pod.shattered) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.beginPath();
    ctx.arc(pod.x + 18, pod.y + 8, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pod.x + topOff.dx * 0.4, pod.y + topOff.dy * 0.4, 20, 1.1, 4.8);
    ctx.stroke();

    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(pod.x + topOff.dx, pod.y + topOff.dy);
    ctx.quadraticCurveTo(
      pod.x + 14,
      pod.y + Math.sin(timeSec * 3.2) * 6,
      pod.x + 24,
      pod.y + 12,
    );
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(103, 232, 249, 0.28)';
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(
      pod.x + topOff.dx * 0.55,
      pod.y + topOff.dy * 0.55,
      20,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#090D14';
    ctx.strokeStyle = '#67E8F9';
    ctx.beginPath();
    ctx.arc(pod.x + topOff.dx, pod.y + topOff.dy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
