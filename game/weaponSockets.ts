import vancePilotAtlasJson from '../assets/images/vance_8dir_pilot_atlas.json';
import weaponsFxPilotAtlasJson from '../assets/images/weapons_fx_pilot_atlas.json';
import { clamp } from '../utils/helper';
import { EquippedWeapon, OperativeAnimationState, OperativeId } from './types';

/**
 * Toggleable feature flag for the Phase A Pilot (Marcus Vance 8-directional body
 * + socketed `pistol_9mm`, `trigger_hand_cap`, rotated barrel-tip laser & 4-frame muzzle FX).
 * Flipping to `false` (or setting `window.__NEURO_VANCE_8DIR_PILOT__ = false`) instantaneously
 * restores the legacy 2-way `vancePrebakedSheets` path.
 */
export let ENABLE_VANCE_8DIR_PILOT = true;

export function setVance8DirPilotEnabled(enabled: boolean): void {
  ENABLE_VANCE_8DIR_PILOT = Boolean(enabled);
}

export function isVance8DirPilotEnabled(): boolean {
  if (typeof window !== 'undefined') {
    const ov = (window as unknown as { __NEURO_VANCE_8DIR_PILOT__?: boolean })
      .__NEURO_VANCE_8DIR_PILOT__;
    if (typeof ov === 'boolean') return ov;
  }
  return ENABLE_VANCE_8DIR_PILOT;
}

export type Dir8 = 'S' | 'SE' | 'E' | 'NE' | 'N' | 'NW' | 'W' | 'SW';
export type Dir5Base = 'S' | 'SE' | 'E' | 'NE' | 'N';
export type PilotAnimState = 'IDLE' | 'WALK' | 'AIM_HOLD' | 'FIRE_RECOIL';

export interface WeaponFrameSocket {
  /** Trigger-hand anchor in normalized 128x128 body cell space (before flipX) */
  handX: number;
  handY: number;
  /** Optional support/forend hand anchor for two-handed weapons */
  offHandX?: number;
  offHandY?: number;
  /** Local additive pitch bias (deg) */
  angleBiasDeg: number;
  /** Draw order relative to operative torso (`back` when facing N/NE/NW) */
  zLayer: 'front' | 'back';
  /** Vertical flip in left hemisphere (`cos(aimAngle) < 0`) so weapon stays right-side up */
  flipY: boolean;
}

export interface WeaponSpriteSpec {
  id: EquippedWeapon;
  atlasRect: { x: number; y: number; w: number; h: number };
  displayW: number;
  displayH: number;
  /** Grip pivot inside displayW x displayH space */
  gripPivotX: number;
  gripPivotY: number;
  /** Barrel muzzle tip inside displayW x displayH space */
  muzzleLocalX: number;
  muzzleLocalY: number;
  /** Shell ejection port inside displayW x displayH space */
  ejectLocalX: number;
  ejectLocalY: number;
  stance: 'PISTOL' | 'SMG_1H' | 'HEAVY_2H' | 'MELEE';
  muzzleFxKind: 'ballistic_small' | 'none';
  recoilKickPx: number;
}

interface AtlasFrameRect {
  x: number;
  y: number;
  w: number;
  h: number;
  footPivotX: number;
  footPivotY: number;
}

const VANCE_FRAMES = vancePilotAtlasJson.frames as Record<string, AtlasFrameRect>;
const WEAPON_FX_FRAMES = weaponsFxPilotAtlasJson.frames as Record<
  string,
  { x: number; y: number; w: number; h: number }
>;

const PILOT_CELL_SIZE = vancePilotAtlasJson.cellSize || 128;

export const PISTOL_9MM_SOCKET_SPEC: WeaponSpriteSpec = {
  id: 'pistol_9mm',
  atlasRect: WEAPON_FX_FRAMES.pistol_9mm,
  displayW: 26,
  displayH: 18,
  gripPivotX: 6.5,
  gripPivotY: 10.8,
  muzzleLocalX: 23.6,
  muzzleLocalY: 4.2,
  ejectLocalX: 13.0,
  ejectLocalY: 3.0,
  stance: 'PISTOL',
  muzzleFxKind: 'ballistic_small',
  recoilKickPx: 4.0,
};

/**
 * Per-(state, dir5) hand anchors in normalized 128x128 body cell space.
 * Coordinates correspond to the un-mirrored base angles (`S, SE, E, NE, N`).
 */
const VANCE_HAND_ANCHORS: Record<
  PilotAnimState,
  Record<Dir5Base, { handX: number; handY: number; zLayer: 'front' | 'back' }>
> = {
  AIM_HOLD: {
    S: { handX: 64, handY: 48, zLayer: 'front' },
    SE: { handX: 77, handY: 47, zLayer: 'front' },
    E: { handX: 81, handY: 46, zLayer: 'front' },
    NE: { handX: 73, handY: 46, zLayer: 'back' },
    N: { handX: 90, handY: 39, zLayer: 'back' },
  },
  FIRE_RECOIL: {
    S: { handX: 64, handY: 47, zLayer: 'front' },
    SE: { handX: 76, handY: 46, zLayer: 'front' },
    E: { handX: 80, handY: 45, zLayer: 'front' },
    NE: { handX: 72, handY: 45, zLayer: 'back' },
    N: { handX: 90, handY: 38, zLayer: 'back' },
  },
  WALK: {
    S: { handX: 69, handY: 56, zLayer: 'front' },
    SE: { handX: 74, handY: 54, zLayer: 'front' },
    E: { handX: 73, handY: 53, zLayer: 'front' },
    NE: { handX: 72, handY: 48, zLayer: 'back' },
    N: { handX: 64, handY: 46, zLayer: 'back' },
  },
  IDLE: {
    S: { handX: 70, handY: 58, zLayer: 'front' },
    SE: { handX: 74, handY: 57, zLayer: 'front' },
    E: { handX: 72, handY: 56, zLayer: 'front' },
    NE: { handX: 72, handY: 50, zLayer: 'back' },
    N: { handX: 64, handY: 48, zLayer: 'back' },
  },
};

const DIR8_CENTERS_RAD: Record<Dir8, number> = {
  E: 0,
  SE: Math.PI * 0.25,
  S: Math.PI * 0.5,
  SW: Math.PI * 0.75,
  W: Math.PI,
  NW: -Math.PI * 0.75,
  N: -Math.PI * 0.5,
  NE: -Math.PI * 0.25,
};

const DIR8_HYSTERESIS_RAD = (2 * Math.PI) / 180;
let lastResolvedDir8: Dir8 = 'E';

function angularDiffRad(a: number, b: number): number {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

/**
 * Resolves continuous 360° aimAngle into 8 compass octants with ±6° boundary
 * hysteresis, then maps to the 5 unique generated angles (`dir5`) + `flipX`.
 */
export function resolveDir8WithHysteresis(
  aimAngle: number,
  prevDir8: Dir8 = lastResolvedDir8,
): { dir8: Dir8; dir5: Dir5Base; flipX: boolean; facingRight: boolean } {
  const norm = Math.atan2(Math.sin(aimAngle), Math.cos(aimAngle));
  const deg = (norm * 180) / Math.PI;

  let rawDir8: Dir8 = 'E';
  if (deg >= -22.5 && deg < 22.5) rawDir8 = 'E';
  else if (deg >= 22.5 && deg < 67.5) rawDir8 = 'SE';
  else if (deg >= 67.5 && deg < 112.5) rawDir8 = 'S';
  else if (deg >= 112.5 && deg < 157.5) rawDir8 = 'SW';
  else if (deg >= 157.5 || deg < -157.5) rawDir8 = 'W';
  else if (deg >= -157.5 && deg < -112.5) rawDir8 = 'NW';
  else if (deg >= -112.5 && deg < -67.5) rawDir8 = 'N';
  else rawDir8 = 'NE';

  let dir8 = rawDir8;
  if (prevDir8 && prevDir8 !== rawDir8) {
    const prevCenter = DIR8_CENTERS_RAD[prevDir8];
    if (angularDiffRad(norm, prevCenter) <= Math.PI / 8 + DIR8_HYSTERESIS_RAD) {
      dir8 = prevDir8;
    }
  }
  lastResolvedDir8 = dir8;

  let dir5: Dir5Base = 'E';
  let flipX = false;
  switch (dir8) {
    case 'S':
      dir5 = 'S';
      break;
    case 'SE':
      dir5 = 'SE';
      break;
    case 'SW':
      dir5 = 'SE';
      flipX = true;
      break;
    case 'E':
      dir5 = 'E';
      break;
    case 'W':
      dir5 = 'E';
      flipX = true;
      break;
    case 'NE':
      dir5 = 'NE';
      break;
    case 'NW':
      dir5 = 'NE';
      flipX = true;
      break;
    case 'N':
      dir5 = 'N';
      break;
  }

  const facingRight = dir8 === 'E' || dir8 === 'SE' || dir8 === 'NE' || (dir8 === 'S' || dir8 === 'N' ? Math.cos(norm) >= 0 : false);
  return { dir8, dir5, flipX, facingRight };
}

export interface VancePilotEligibilityOpts {
  operativeId?: OperativeId | string;
  equippedWeapon?: EquippedWeapon | string;
  isDying?: boolean;
  hp?: number;
  isStealthActive?: boolean;
  isReloading?: boolean;
  hurtTimer?: number;
  knifeSlashTimer?: number;
  playerAction?: OperativeAnimationState | string;
  assets?: Record<string, HTMLImageElement | null>;
}

export function areVancePilotAtlasesReady(
  assets?: Record<string, HTMLImageElement | null>,
): boolean {
  if (!assets) return false;
  const bodyImg = assets.vance_8dir_pilot_atlas;
  const wepImg = assets.weapons_fx_pilot_atlas;
  return Boolean(
    bodyImg &&
    bodyImg.complete &&
    bodyImg.naturalWidth > 0 &&
    wepImg &&
    wepImg.complete &&
    wepImg.naturalWidth > 0,
  );
}

export function canUseVance8DirPilot(opts: VancePilotEligibilityOpts): boolean {
  if (!isVance8DirPilotEnabled()) return false;
  if (opts.operativeId && opts.operativeId !== 'vance') return false;
  const w = opts.equippedWeapon ?? 'pistol_9mm';
  if (w !== 'pistol_9mm') return false;
  if (opts.isDying || (opts.hp !== undefined && opts.hp <= 0)) return false;
  if (opts.isStealthActive || opts.isReloading) return false;
  if ((opts.hurtTimer ?? 0) > 0 || (opts.knifeSlashTimer ?? 0) > 0) return false;
  if (
    opts.playerAction === 'DEATH' ||
    opts.playerAction === 'HURT' ||
    opts.playerAction === 'HUMAN_CRAWL' ||
    opts.playerAction === 'ATTACK'
  ) {
    return false;
  }
  return !opts.assets || areVancePilotAtlasesReady(opts.assets);
}

export function resolveVancePilotAnimState(opts: {
  muzzleFlashTimer?: number;
  fireRecoilTimer?: number;
  moveSpeedRatio?: number;
  isSprinting?: boolean;
  playerAction?: OperativeAnimationState | string;
  isFocusing?: boolean;
  animTime?: number;
}): { state: PilotAnimState; frameIdx: number } {
  const t = Math.max(0, Number.isFinite(opts.animTime) ? (opts.animTime ?? 0) : 0);
  if ((opts.muzzleFlashTimer ?? 0) > 0 || (opts.fireRecoilTimer ?? 0) > 0) {
    const f = Math.min(3, Math.floor((t * 16) % 4));
    return { state: 'FIRE_RECOIL', frameIdx: f };
  }
  const moving =
    Boolean(opts.isSprinting) ||
    (opts.moveSpeedRatio ?? 0) > 0.07 ||
    opts.playerAction === 'WALK' ||
    opts.playerAction === 'RUN';
  if (moving) {
    const fps = opts.isSprinting ? 14 : 10;
    const f = Math.floor((t * fps) % 6);
    return { state: 'WALK', frameIdx: f };
  }
  // When holding pistol_9mm in combat ready / aiming stance, use AIM_HOLD 2-frame cycle
  const f = Math.floor((t * 3.5) % 2);
  return { state: 'AIM_HOLD', frameIdx: f };
}

export interface VancePilotOpticsWorld {
  dir8: Dir8;
  dir5: Dir5Base;
  flipX: boolean;
  flipY: boolean;
  facingRight: boolean;
  zLayer: 'front' | 'back';
  state: PilotAnimState;
  frameIdx: number;
  handWorldX: number;
  handWorldY: number;
  muzzleWorldX: number;
  muzzleWorldY: number;
  ejectWorldX: number;
  ejectWorldY: number;
  shoulderX: number;
  shoulderY: number;
  socket: WeaponFrameSocket;
}

export function computeVancePilotOpticsWorld(
  playerX: number,
  playerY: number,
  aimAngle: number,
  opts: {
    drawSize?: number;
    moveSpeedRatio?: number;
    isSprinting?: boolean;
    playerAction?: OperativeAnimationState | string;
    isFocusing?: boolean;
    recoilTimer?: number;
    muzzleFlashTimer?: number;
    animTime?: number;
  } = {},
): VancePilotOpticsWorld {
  const drawSize = opts.drawSize ?? 84;
  const worldScale = drawSize / PILOT_CELL_SIZE;
  const { dir8, dir5, flipX, facingRight } = resolveDir8WithHysteresis(aimAngle);
  const { state, frameIdx } = resolveVancePilotAnimState({
    muzzleFlashTimer: opts.muzzleFlashTimer,
    fireRecoilTimer: opts.recoilTimer,
    moveSpeedRatio: opts.moveSpeedRatio,
    isSprinting: opts.isSprinting,
    playerAction: opts.playerAction,
    isFocusing: opts.isFocusing,
    animTime: opts.animTime,
  });

  const anchor = VANCE_HAND_ANCHORS[state][dir5];
  const cosAim = Math.cos(aimAngle);
  const sinAim = Math.sin(aimAngle);
  const flipY = cosAim < 0;

  // Map 128x128 cell anchor relative to footPivot (64, 118)
  const localHandX = (anchor.handX - 64) * (flipX ? -1 : 1) * worldScale;
  const localHandY = (anchor.handY - 118) * worldScale;

  const recoilU = clamp((opts.recoilTimer ?? 0) / 0.09, 0, 1);
  const recoilPull = PISTOL_9MM_SOCKET_SPEC.recoilKickPx * recoilU;

  const handWorldX = playerX + localHandX - cosAim * recoilPull;
  const handWorldY = playerY + localHandY - sinAim * recoilPull;

  // Transform weapon-local muzzle & ejection port by aimAngle + flipY around gripPivot
  const spec = PISTOL_9MM_SOCKET_SPEC;
  let muzzleWorldX: number;
  let muzzleWorldY: number;
  let ejectWorldX: number;
  let ejectWorldY: number;
  let shoulderX: number;
  let shoulderY: number;
  if (dir5 === 'N') {
    // Dedicated rear/top-perspective pistol_9mm_rear pointing North from outward grip
    muzzleWorldX = handWorldX + cosAim * 12;
    muzzleWorldY = handWorldY + sinAim * 12;
    ejectWorldX = handWorldX + 2;
    ejectWorldY = handWorldY - 7;
    shoulderX = handWorldX + cosAim * 8 + 2;
    shoulderY = handWorldY + sinAim * 8;
  } else {
    const barrelForeshorten = dir5 === 'NE' ? 0.84 : 1;
    const mDx = (spec.muzzleLocalX - spec.gripPivotX) * barrelForeshorten;
    const mDy = (spec.muzzleLocalY - spec.gripPivotY) * (flipY ? -1 : 1);
    muzzleWorldX = handWorldX + mDx * cosAim - mDy * sinAim;
    muzzleWorldY = handWorldY + mDx * sinAim + mDy * cosAim;

    const eDx = (spec.ejectLocalX - spec.gripPivotX) * barrelForeshorten;
    const eDy = (spec.ejectLocalY - spec.gripPivotY) * (flipY ? -1 : 1);
    ejectWorldX = handWorldX + eDx * cosAim - eDy * sinAim;
    ejectWorldY = handWorldY + eDx * sinAim + eDy * cosAim;

    const railDist = Math.max(
      4,
      (spec.muzzleLocalX - spec.gripPivotX - 5) * barrelForeshorten,
    );
    shoulderX = handWorldX + cosAim * railDist;
    shoulderY = handWorldY + sinAim * railDist;
  }

  const socket: WeaponFrameSocket = {
    handX: anchor.handX,
    handY: anchor.handY,
    angleBiasDeg: 0,
    zLayer: anchor.zLayer,
    flipY,
  };

  return {
    dir8,
    dir5,
    flipX,
    flipY,
    facingRight,
    zLayer: anchor.zLayer,
    state,
    frameIdx,
    handWorldX,
    handWorldY,
    muzzleWorldX,
    muzzleWorldY,
    ejectWorldX,
    ejectWorldY,
    shoulderX,
    shoulderY,
    socket,
  };
}

function drawSocketedPistolAndHand(
  ctx: CanvasRenderingContext2D,
  wepAtlas: HTMLImageElement,
  optics: VancePilotOpticsWorld,
  aimAngle: number,
  alpha: number,
): void {
  const spec = PISTOL_9MM_SOCKET_SPEC;
  const rearRect = WEAPON_FX_FRAMES.pistol_9mm_rear;

  if (optics.dir5 === 'N' && rearRect) {
    // Dedicated rear/top-perspective pistol_9mm_rear locked to outward gloved grip
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(optics.handWorldX, optics.handWorldY);
    const tilt = clamp((aimAngle + Math.PI * 0.5) * 0.45, -0.25, 0.25);
    ctx.rotate(tilt);
    ctx.drawImage(
      wepAtlas,
      rearRect.x,
      rearRect.y,
      rearRect.w,
      rearRect.h,
      -7,
      -15,
      14,
      18,
    );
    const handRect = WEAPON_FX_FRAMES.trigger_hand_cap;
    if (handRect) {
      ctx.drawImage(
        wepAtlas,
        handRect.x,
        handRect.y,
        handRect.w,
        handRect.h,
        -5,
        -4,
        10,
        8,
      );
    }
    ctx.restore();
    return;
  }

  const rect = spec.atlasRect;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(optics.handWorldX, optics.handWorldY);
  ctx.rotate(aimAngle);
  if (optics.flipY) {
    ctx.scale(1, -1);
  }
  if (optics.dir5 === 'NE') {
    ctx.scale(0.84, 0.96);
  }
  // Draw pistol_9mm aligned so gripPivot sits directly at (0, 0) = handWorld
  ctx.drawImage(
    wepAtlas,
    rect.x,
    rect.y,
    rect.w,
    rect.h,
    -spec.gripPivotX,
    -spec.gripPivotY,
    spec.displayW,
    spec.displayH,
  );

  // Draw fingerless tactical glove trigger_hand_cap centered directly over gripPivot (0, 0)
  const handRect = WEAPON_FX_FRAMES.trigger_hand_cap;
  if (handRect) {
    ctx.drawImage(
      wepAtlas,
      handRect.x,
      handRect.y,
      handRect.w,
      handRect.h,
      -5.5,
      -4.5,
      11,
      9,
    );
  }
  ctx.restore();
}

function drawSocketedMuzzleFlash(
  ctx: CanvasRenderingContext2D,
  wepAtlas: HTMLImageElement,
  optics: VancePilotOpticsWorld,
  aimAngle: number,
  muzzleFlashTimer: number,
  alpha: number,
): void {
  if (muzzleFlashTimer <= 0) return;
  // Map remaining timer (typically ~0.07s..0.09s) -> frames 0..3
  const norm = clamp(1 - muzzleFlashTimer / 0.09, 0, 0.999);
  const fxIdx = Math.min(3, Math.floor(norm * 4));
  const fxKey = `muzzle_ballistic_${fxIdx}`;
  const fxRect = WEAPON_FX_FRAMES[fxKey];
  if (!fxRect) return;

  const dispW = fxRect.w * 0.5;
  const dispH = fxRect.h * 0.5;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(optics.muzzleWorldX, optics.muzzleWorldY);
  ctx.rotate(aimAngle);
  if (optics.flipY) {
    ctx.scale(1, -1);
  }
  ctx.drawImage(
    wepAtlas,
    fxRect.x,
    fxRect.y,
    fxRect.w,
    fxRect.h,
    -2,
    -dispH * 0.5,
    dispW,
    dispH,
  );
  ctx.restore();
}

/**
 * Draws only Marcus Vance's weaponless 8-directional body frame (`PASS 2`).
 * Used both by `drawVancePilotWithWeaponSockets` and by `renderer.ts` to occlude
 * back-layered (`N / NE / NW`) flashlight cones, glints, and lasers behind his torso.
 */
export function drawVancePilotBodyOnly(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    drawSize?: number;
    aimAngle: number;
    moveSpeedRatio?: number;
    isSprinting?: boolean;
    playerAction?: OperativeAnimationState | string;
    isFocusing?: boolean;
    recoilTimer?: number;
    muzzleFlashTimer?: number;
    animTime?: number;
    alpha?: number;
    scaleX?: number;
    scaleY?: number;
    assets: Record<string, HTMLImageElement | null>;
  },
): boolean {
  const bodyAtlas = opts.assets.vance_8dir_pilot_atlas;
  if (!bodyAtlas || !bodyAtlas.complete) {
    return false;
  }
  const drawSize = opts.drawSize ?? 84;
  const worldScale = drawSize / PILOT_CELL_SIZE;
  const alpha = opts.alpha ?? 1;
  const optics = computeVancePilotOpticsWorld(opts.x, opts.y, opts.aimAngle, {
    drawSize,
    moveSpeedRatio: opts.moveSpeedRatio,
    isSprinting: opts.isSprinting,
    playerAction: opts.playerAction,
    isFocusing: opts.isFocusing,
    recoilTimer: opts.recoilTimer,
    muzzleFlashTimer: opts.muzzleFlashTimer,
    animTime: opts.animTime,
  });

  const frameKey = `${optics.state}_${optics.dir5}_${optics.frameIdx}`;
  const frameRect = VANCE_FRAMES[frameKey] ?? VANCE_FRAMES[`AIM_HOLD_${optics.dir5}_0`];
  if (!frameRect) return false;
  if (typeof window !== 'undefined') {
    (window as unknown as { __NEURO_LAST_VANCE_FRAME__?: string }).__NEURO_LAST_VANCE_FRAME__ = frameKey;
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(opts.x, opts.y);
  ctx.scale(
    (optics.flipX ? -1 : 1) * (opts.scaleX ?? 1),
    opts.scaleY ?? 1,
  );
  ctx.drawImage(
    bodyAtlas,
    frameRect.x,
    frameRect.y,
    frameRect.w,
    frameRect.h,
    -frameRect.footPivotX * worldScale,
    -frameRect.footPivotY * worldScale,
    frameRect.w * worldScale,
    frameRect.h * worldScale,
  );
  ctx.restore();
  return true;
}

/**
 * Draws Marcus Vance's 8-directional weaponless body frame layered accurately
 * with `pistol_9mm`, `trigger_hand_cap`, and `muzzle_ballistic_0..3`.
 */
export function drawVancePilotWithWeaponSockets(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    drawSize?: number;
    aimAngle: number;
    moveSpeedRatio?: number;
    isSprinting?: boolean;
    playerAction?: OperativeAnimationState | string;
    isFocusing?: boolean;
    recoilTimer?: number;
    muzzleFlashTimer?: number;
    animTime?: number;
    alpha?: number;
    scaleX?: number;
    scaleY?: number;
    assets: Record<string, HTMLImageElement | null>;
  },
): boolean {
  const bodyAtlas = opts.assets.vance_8dir_pilot_atlas;
  const wepAtlas = opts.assets.weapons_fx_pilot_atlas;
  if (!bodyAtlas || !wepAtlas || !bodyAtlas.complete || !wepAtlas.complete) {
    return false;
  }

  const drawSize = opts.drawSize ?? 84;
  const alpha = opts.alpha ?? 1;
  const optics = computeVancePilotOpticsWorld(opts.x, opts.y, opts.aimAngle, {
    drawSize,
    moveSpeedRatio: opts.moveSpeedRatio,
    isSprinting: opts.isSprinting,
    playerAction: opts.playerAction,
    isFocusing: opts.isFocusing,
    recoilTimer: opts.recoilTimer,
    muzzleFlashTimer: opts.muzzleFlashTimer,
    animTime: opts.animTime,
  });

  const frameKey = `${optics.state}_${optics.dir5}_${optics.frameIdx}`;
  const frameRect = VANCE_FRAMES[frameKey] ?? VANCE_FRAMES[`AIM_HOLD_${optics.dir5}_0`];
  if (!frameRect) return false;
  if (typeof window !== 'undefined') {
    (window as unknown as { __NEURO_LAST_VANCE_FRAME__?: string }).__NEURO_LAST_VANCE_FRAME__ = frameKey;
  }

  // PASS 1: Back-layered weapon & flash (`N / NE / NW`)
  if (optics.zLayer === 'back') {
    drawSocketedMuzzleFlash(
      ctx,
      wepAtlas,
      optics,
      opts.aimAngle,
      opts.muzzleFlashTimer ?? 0,
      alpha,
    );
    drawSocketedPistolAndHand(ctx, wepAtlas, optics, opts.aimAngle, alpha);
  }

  // PASS 2: Weaponless 8-dir Marcus Vance body
  drawVancePilotBodyOnly(ctx, opts);

  // PASS 3: Front-layered weapon, trigger-hand cap & muzzle flash (`S / SE / SW / E / W`)
  if (optics.zLayer === 'front') {
    drawSocketedPistolAndHand(ctx, wepAtlas, optics, opts.aimAngle, alpha);
    drawSocketedMuzzleFlash(
      ctx,
      wepAtlas,
      optics,
      opts.aimAngle,
      opts.muzzleFlashTimer ?? 0,
      alpha,
    );
  }

  return true;
}

/**
 * Draws the `shell_9mm` sprite from `weapons_fx_pilot_atlas` for ejected pistol brass.
 */
export function drawPilotShellSprite(
  ctx: CanvasRenderingContext2D,
  wepAtlas: HTMLImageElement | null | undefined,
): boolean {
  if (!isVance8DirPilotEnabled() || !wepAtlas || !wepAtlas.complete) {
    return false;
  }
  const r = WEAPON_FX_FRAMES.shell_9mm;
  if (!r) return false;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(wepAtlas, r.x, r.y, r.w, r.h, -3.5, -2.2, 7, 4.4);
  return true;
}
