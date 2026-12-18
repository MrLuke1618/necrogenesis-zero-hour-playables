import {
  ASSET_URLS,
  ELENA_PREBAKED_DIMENSIONS,
  VANCE_PREBAKED_DIMENSIONS,
} from '../constants';
import {clamp, isCrossOriginUrl} from '../utils/helper';
import type {ElenaPrebakedSheetKey} from './elenaPrebakedSheets';
import {
  ELENA_PREBAKED_SPECS,
  getElenaPrebakedMuzzleOffset,
} from './elenaPrebakedSheets';
import {EquippedWeapon, OperativeAnimationState, OperativeId} from './types';
import type {VancePrebakedSheetKey} from './vancePrebakedSheets';
import {
  VANCE_PREBAKED_SPECS,
  getVancePrebakedMuzzleOffset,
  resolveVanceStanceFrame,
} from './vancePrebakedSheets';
import {
  canUseVance8DirPilot,
  computeVancePilotOpticsWorld,
} from './weaponSockets';

export type {OperativeAnimationState};

export interface OperativeAtomicSheetDescriptor {
  sheetKey: string;
  action: OperativeAnimationState;
  frameCount: number;
  cols: number;
  rows: number;
  cellW: number;
  cellH: number;
  footPivotY: number;
  fps: number;
}

export const RUN_CELL_NORMALIZED_SIZE = 256;
export const RUN_FOOT_PIVOT_X = 128;
export const RUN_FOOT_PIVOT_Y = 234;
export const RUN_NORM_STAND_HEIGHT = 204;

export type OperativeWeaponStanceCategory =
  | 'UNARMED'
  | 'MELEE'
  | 'PISTOL'
  | 'HEAVY';

export type OperativeAimPitch = 'AIM_UP' | 'AIM_MID' | 'AIM_DOWN';

export interface OperativeAimPitchPose {
  pitch: OperativeAimPitch;
  zone: 'up' | 'level' | 'down';
  tiltRad: number;
  screenTiltRad: number;
  rowIndex: number;
  idleCol: number;
}

export interface ResolveOperativeOpticsOpts {
  operativeId?: string;
  isStealthActive?: boolean;
  isSprinting?: boolean;
  recoilTimer?: number;
  isReloading?: boolean;
  isFocusing?: boolean;
  bioScannerActive?: boolean;
  flashlightOn?: boolean;
}

export interface VanceMuzzleAndShoulderWorld {
  facingRight: boolean;
  facingSign: 1 | -1;
  aimPitch: OperativeAimPitchPose;
  sprintBobY: number;
  stanceCategory: OperativeWeaponStanceCategory;
  shoulderX: number;
  shoulderY: number;
  laserStartX: number;
  laserStartY: number;
  showTacticalLaser: boolean;
  laserActive: boolean;
}

export interface OperativeRunDescriptor extends OperativeAtomicSheetDescriptor {
  operativeId: OperativeId;
  stanceCategory: OperativeWeaponStanceCategory;
  tierId: string;
  frameDuration: number;
}

const RUN_SHEET_COLS = 16;
const RUN_SHEET_ROWS = 1;
const RUN_CELL_SRC_W = 512;
const RUN_CELL_SRC_H = 512;
const RUN_FPS = 15;
const RUN_FRAME_DURATION = 1 / RUN_FPS;
const PREBAKED_RUN_FPS = 14;
const PREBAKED_RUN_FRAME_DURATION = 1 / PREBAKED_RUN_FPS;
const MAX_SILHOUETTE_GAP_PX = 22;
const MIN_ISLAND_PIXELS = 16;
const MIN_CELL_OCCUPANCY = 0.01;

export const VANCE_RUN_DESCRIPTOR: OperativeAtomicSheetDescriptor & {
  frameDuration: number;
} = {
  sheetKey: 'vance_run',
  action: 'RUN',
  frameCount: RUN_SHEET_COLS,
  cols: RUN_SHEET_COLS,
  rows: RUN_SHEET_ROWS,
  cellW: RUN_CELL_SRC_W,
  cellH: RUN_CELL_SRC_H,
  footPivotY: RUN_FOOT_PIVOT_Y,
  fps: RUN_FPS,
  frameDuration: RUN_FRAME_DURATION,
};

export const ELENA_RUN_DESCRIPTOR: OperativeAtomicSheetDescriptor & {
  frameDuration: number;
} = {
  sheetKey: 'elena_run',
  action: 'RUN',
  frameCount: RUN_SHEET_COLS,
  cols: RUN_SHEET_COLS,
  rows: RUN_SHEET_ROWS,
  cellW: RUN_CELL_SRC_W,
  cellH: RUN_CELL_SRC_H,
  footPivotY: RUN_FOOT_PIVOT_Y,
  fps: RUN_FPS,
  frameDuration: RUN_FRAME_DURATION,
};

export const VANCE_RUN_ATOMIC_DESCRIPTOR: OperativeAtomicSheetDescriptor =
  VANCE_RUN_DESCRIPTOR;

export const ELENA_RUN_ATOMIC_DESCRIPTOR: OperativeAtomicSheetDescriptor =
  ELENA_RUN_DESCRIPTOR;

const MELEE_STANCE_WEAPONS = new Set<string>([
  'combat_knife',
  'vibro_blade',
  'stun_baton',
  'overcharged_baton',
]);

const PISTOL_STANCE_WEAPONS = new Set<string>([
  'pistol_9mm',
  'revolver_38',
  'rail_pistol',
  'smg_compact',
  'smg_infinite',
]);

const HEAVY_STANCE_WEAPONS = new Set<string>([
  'shotgun_riot',
  'cryo_rifle',
  'magnum_44',
  'cryo_heavy_rig',
  'grenade_launcher',
  'aegis_disruptor',
]);

const DEDICATED_STANCE_RUN_SHEETS: Record<
  OperativeId,
  Record<
    OperativeWeaponStanceCategory,
    VancePrebakedSheetKey | ElenaPrebakedSheetKey
  >
> = {
  vance: {
    UNARMED: 'vance_traversal_sheet',
    MELEE: 'vance_knife_sheet',
    PISTOL: 'vance_pistol_sheet',
    HEAVY: 'vance_heavy_sheet',
  },
  elena: {
    UNARMED: 'elena_traversal_sheet',
    MELEE: 'elena_baton_sheet',
    PISTOL: 'elena_pistol_sheet',
    HEAVY: 'elena_heavy_sheet',
  },
};

/**
 * Classifies any equipped weapon ID into one of the 4 canonical stance categories
 * (`UNARMED`, `MELEE`, `PISTOL`, `HEAVY`).
 */
export function resolveWeaponStanceCategory(
  equippedWeaponId?: string,
): OperativeWeaponStanceCategory {
  if (!equippedWeaponId || equippedWeaponId === 'unarmed') {
    return 'UNARMED';
  }
  if (MELEE_STANCE_WEAPONS.has(equippedWeaponId)) {
    return 'MELEE';
  }
  if (PISTOL_STANCE_WEAPONS.has(equippedWeaponId)) {
    return 'PISTOL';
  }
  if (HEAVY_STANCE_WEAPONS.has(equippedWeaponId)) {
    return 'HEAVY';
  }
  return 'UNARMED';
}

/**
 * Resolves the `RUN` descriptor for ANY weapon stance (`UNARMED`, `MELEE`, `PISTOL`, `HEAVY`)
 * and ANY tier (`M-01`–`M-05`, `E-01`–`E-05`). Points to the prebaked multi-row weapon-stance
 * sheet (`cols: 4`, `14 FPS`) unless `forceLegacyStrip` is explicitly requested as emergency
 * fallback, in which case it returns the 16x1 `vance_run` / `elena_run` descriptor at 15 FPS.
 */
export function resolveOperativeRunDescriptor(
  operativeId: OperativeId,
  equippedWeaponId?: string,
  tierId: string = 'standard_issue',
  forceLegacyStrip: boolean = false,
): OperativeRunDescriptor {
  const stanceCategory = resolveWeaponStanceCategory(equippedWeaponId);
  const baseDescriptor =
    operativeId === 'elena' ? ELENA_RUN_DESCRIPTOR : VANCE_RUN_DESCRIPTOR;

  if (!forceLegacyStrip) {
    const dedicatedKey =
      DEDICATED_STANCE_RUN_SHEETS[operativeId]?.[stanceCategory];
    if (dedicatedKey) {
      if (operativeId === 'elena') {
        const elenaKey = dedicatedKey as ElenaPrebakedSheetKey;
        const spec = ELENA_PREBAKED_SPECS[elenaKey];
        const dims = ELENA_PREBAKED_DIMENSIONS[elenaKey];
        return {
          sheetKey: elenaKey,
          action: 'RUN',
          frameCount: spec.cols,
          cols: spec.cols,
          rows: spec.rows,
          cellW: Math.floor(dims.width / spec.cols),
          cellH: Math.floor(dims.height / spec.rows),
          footPivotY: RUN_FOOT_PIVOT_Y,
          fps: PREBAKED_RUN_FPS,
          frameDuration: PREBAKED_RUN_FRAME_DURATION,
          operativeId,
          stanceCategory,
          tierId,
        };
      }
      const vanceKey = dedicatedKey as VancePrebakedSheetKey;
      const spec = VANCE_PREBAKED_SPECS[vanceKey];
      const dims = VANCE_PREBAKED_DIMENSIONS[vanceKey];
      return {
        sheetKey: vanceKey,
        action: 'RUN',
        frameCount: spec.cols,
        cols: spec.cols,
        rows: spec.rows,
        cellW: Math.floor(dims.width / spec.cols),
        cellH: Math.floor(dims.height / spec.rows),
        footPivotY: RUN_FOOT_PIVOT_Y,
        fps: PREBAKED_RUN_FPS,
        frameDuration: PREBAKED_RUN_FRAME_DURATION,
        operativeId,
        stanceCategory,
        tierId,
      };
    }
  }

  return {
    ...baseDescriptor,
    action: 'RUN',
    fps: RUN_FPS,
    frameDuration: RUN_FRAME_DURATION,
    operativeId,
    stanceCategory,
    tierId,
  };
}

/**
 * Computes the clamped sprint frame index strictly within `[0, frameCount - 1]`.
 */
export function getOperativeRunFrameIndex(
  animTimeSec: number,
  frameCount: number = RUN_SHEET_COLS,
  fps: number = RUN_FPS,
): number {
  const safeCount = Math.max(
    1,
    Math.floor(Number.isFinite(frameCount) ? frameCount : RUN_SHEET_COLS),
  );
  const safeFps = Math.max(1, Number.isFinite(fps) ? fps : RUN_FPS);
  if (!Number.isFinite(animTimeSec) || animTimeSec <= 0) {
    return 0;
  }
  const cycleSec = safeCount / safeFps;
  return Math.max(
    0,
    Math.min(safeCount - 1, Math.floor((animTimeSec % cycleSec) * safeFps)),
  );
}

/**
 * Returns the vertical bob offset (`±2px` at `15 rad/s`) for operative flashlight cones,
 * laser emitters, and lighter anchors while sprinting (`playerAction === 'RUN'`).
 */
export function getSprintLightRigBobOffsetY(
  playerAction?: OperativeAnimationState | string,
  animTimeSec: number = 0,
): number {
  if (playerAction !== 'RUN') {
    return 0;
  }
  const safeTime = Number.isFinite(animTimeSec) ? animTimeSec : 0;
  return Math.sin(safeTime * 15) * 2;
}

/**
 * Updates horizontal operative facing ONLY outside the overhead `-90°` / `+90°`
 * deadzone (`|cos(aimAngle)| > 0.22`), preventing left/right sprite flicker.
 */
export function resolveOperativeFacingWithDeadzone(
  aimAngle: number,
  prevFacingRight: boolean,
): boolean {
  const cosAim = Math.cos(aimAngle);
  if (Math.abs(cosAim) > 0.22) {
    return cosAim >= 0;
  }
  return prevFacingRight;
}

/**
 * Maps continuous 360° aim angle into 3 clean vertical aim pitches (`AIM_UP`,
 * `AIM_MID`, `AIM_DOWN`) with facing-aware torso tilt and locked `col 0` idle.
 */
export function resolveOperativeAimPitch(
  aimAngle: number,
  facingRight: boolean,
  hasDedicatedUpRow: boolean = false,
  hasDedicatedDownRow: boolean = false,
): OperativeAimPitchPose {
  const sinAim = Math.sin(aimAngle);
  let pitch: OperativeAimPitch = 'AIM_MID';
  let zone: 'up' | 'level' | 'down' = 'level';
  let tiltRad = 0;
  let rowIndex = 0;

  if (sinAim < -0.38) {
    pitch = 'AIM_UP';
    zone = 'up';
    tiltRad = hasDedicatedUpRow ? 0 : (-18 * Math.PI) / 180;
    rowIndex = hasDedicatedUpRow ? 1 : 0;
  } else if (sinAim > 0.38) {
    pitch = 'AIM_DOWN';
    zone = 'down';
    tiltRad = hasDedicatedDownRow ? 0 : (16 * Math.PI) / 180;
    rowIndex = hasDedicatedDownRow ? 2 : 0;
  }

  return {
    pitch,
    zone,
    tiltRad,
    screenTiltRad: (facingRight ? 1 : -1) * tiltRad,
    rowIndex,
    idleCol: 0,
  };
}

/**
 * Unified 360° barrel muzzle & shoulder optics resolver for Marcus Vance and
 * Dr. Elena Rostova, matching `game/renderer.ts` + `drawVancePrebakedFrame` /
 * `drawElenaPrebakedFrame` 1:1 across idle breathing, sprint lean & stride bounce,
 * stealth crouch, recoil kickback, and 360° aim pitch tilt.
 */
export function resolveVanceMuzzleAndShoulderWorld(
  playerX: number,
  playerY: number,
  aimAngle: number,
  prevFacingRight: boolean,
  playerAction?: OperativeAnimationState | string,
  equippedWeaponId?: EquippedWeapon | string,
  timeSec: number = 0,
  opts?: ResolveOperativeOpticsOpts,
): VanceMuzzleAndShoulderWorld {
  const facingRight = resolveOperativeFacingWithDeadzone(
    aimAngle,
    prevFacingRight,
  );
  const facingSign: 1 | -1 = facingRight ? 1 : -1;
  const aimPitch = resolveOperativeAimPitch(aimAngle, facingRight);
  const isRunning = playerAction === 'RUN' || Boolean(opts?.isSprinting);
  const isReloading = Boolean(opts?.isReloading);
  const sprintBobY = getSprintLightRigBobOffsetY(
    isRunning ? 'RUN' : playerAction,
    timeSec,
  );
  const stanceCategory = resolveWeaponStanceCategory(equippedWeaponId);

  const showTacticalLaser =
    stanceCategory === 'PISTOL' || stanceCategory === 'HEAVY';
  const laserActive = showTacticalLaser && !isRunning && !isReloading;

  const shoulderX = playerX + facingSign * 6;
  const shoulderY =
    aimPitch.pitch === 'AIM_UP'
      ? playerY - 38 + sprintBobY
      : aimPitch.pitch === 'AIM_DOWN'
        ? playerY - 30 + sprintBobY
        : playerY - 34 + sprintBobY;

  const isElena =
    opts?.operativeId === 'elena_rostova' || opts?.operativeId === 'elena';
  if (
    canUseVance8DirPilot({
      operativeId: opts?.operativeId ?? 'vance',
      equippedWeapon: equippedWeaponId ?? (isElena ? 'revolver_38' : 'pistol_9mm'),
      isStealthActive: opts?.isStealthActive,
      isReloading,
      playerAction,
    })
  ) {
    const pilotOpt = computeVancePilotOpticsWorld(playerX, playerY, aimAngle, {
      operativeId: opts?.operativeId ?? 'vance',
      equippedWeapon: equippedWeaponId ?? (isElena ? 'revolver_38' : 'pistol_9mm'),
      bioScannerActive: Boolean(opts?.bioScannerActive),
      flashlightOn: Boolean(opts?.flashlightOn),
      drawSize: isElena ? 81 : 84,
      moveSpeedRatio: isRunning ? 1 : 0,
      isSprinting: Boolean(opts?.isSprinting),
      playerAction,
      isFocusing: opts?.isFocusing,
      recoilTimer: opts?.recoilTimer,
      animTime: timeSec,
    });
    return {
      facingRight: pilotOpt.facingRight,
      facingSign: pilotOpt.facingRight ? 1 : -1,
      aimPitch: resolveOperativeAimPitch(aimAngle, pilotOpt.facingRight, true, true),
      sprintBobY: 0,
      stanceCategory: 'PISTOL',
      shoulderX: pilotOpt.shoulderX,
      shoulderY: pilotOpt.shoulderY,
      laserStartX: pilotOpt.muzzleWorldX,
      laserStartY: pilotOpt.muzzleWorldY,
      showTacticalLaser: !isElena,
      laserActive: !isElena && !isRunning && !isReloading,
    };
  }
  const drawSize = isElena ? 81 : 84;
  const footRatio = RUN_FOOT_PIVOT_Y / RUN_CELL_NORMALIZED_SIZE;
  const weaponKey = equippedWeaponId ?? (isElena ? 'revolver_38' : 'pistol_9mm');

  let anchor: {
    normX: number;
    normY: number;
    isCrouched: boolean;
  } | null = null;

  if (isElena) {
    anchor = getElenaPrebakedMuzzleOffset({
      weaponId: weaponKey,
      isSprinting: opts?.isSprinting,
      isStealthActive: opts?.isStealthActive,
      animTime: timeSec,
      aimPitch: aimPitch.zone,
      playerAction: playerAction as string | undefined,
    });
  } else if (showTacticalLaser) {
    const sel = resolveVanceStanceFrame({
      equippedWeapon: weaponKey as EquippedWeapon,
      isSprinting: opts?.isSprinting,
      isStealthActive: opts?.isStealthActive,
      playerAction: playerAction as OperativeAnimationState | undefined,
      isReloading,
      fireRecoilTimer: opts?.recoilTimer,
      animTime: timeSec,
    });
    const pistolOrHeavyKey: VancePrebakedSheetKey =
      stanceCategory === 'HEAVY' ? 'vance_heavy_sheet' : 'vance_pistol_sheet';
    const effectiveSel =
      sel.sheetKey === 'vance_pistol_sheet' ||
      sel.sheetKey === 'vance_heavy_sheet'
        ? {...sel, isStationaryIdle: false}
        : {
            ...sel,
            sheetKey: pistolOrHeavyKey,
            row: isRunning ? 1 : isReloading ? 2 : 0,
            isStationaryIdle: false,
          };
    const vOff = getVancePrebakedMuzzleOffset(effectiveSel, {
      drawSize: RUN_CELL_NORMALIZED_SIZE,
      facingRight: true,
      timeSec: 0,
      recoilKickPx: 0,
      aimAngle: 0,
    });
    const vCrouched = Boolean(opts?.isStealthActive) || sel.isCrouch;
    const vNormX = clamp(
      (vOff.dx + RUN_FOOT_PIVOT_X) / RUN_CELL_NORMALIZED_SIZE,
      0,
      1,
    );
    let vNormY = clamp(
      (vOff.dy + RUN_FOOT_PIVOT_Y) / RUN_CELL_NORMALIZED_SIZE,
      0,
      1,
    );
    if (vCrouched) {
      vNormY = footRatio - (footRatio - vNormY) * 0.78;
    }
    if (aimPitch.zone === 'up') {
      vNormY = clamp(vNormY - 0.055, 0, 1);
    } else if (aimPitch.zone === 'down') {
      vNormY = clamp(vNormY + 0.055, 0, 1);
    }
    anchor = {
      normX: vNormX,
      normY: vNormY,
      isCrouched: vCrouched,
    };
  }

  const fallbackNormY =
    aimPitch.zone === 'up' ? 0.34 : aimPitch.zone === 'down' ? 0.62 : 0.48;
  const normX = anchor
    ? anchor.normX
    : stanceCategory === 'HEAVY'
      ? 0.78
      : 0.75;
  const normY = anchor ? anchor.normY : fallbackNormY;

  // 1. Local offset in normalized sprite cell space before facing flip & foot shift
  let lx = (normX - 0.5) * drawSize;
  let ly = (normY - footRatio) * drawSize;

  // 2. Fallback stealth crouch scaling when anchor didn't already apply 0.78 crouch
  if (opts?.isStealthActive && !anchor?.isCrouched) {
    ly *= 0.78;
  }

  // 3. Stationary idle breathing scale around foot pivot y = 0 & recoil kickback
  const idleBreathScaleY =
    playerAction === 'IDLE' && !isRunning
      ? 1 + Math.sin(timeSec * 2.4) * 0.012
      : 1;
  ly *= idleBreathScaleY;

  // 4. Horizontal facing flip
  lx *= facingSign;

  if ((opts?.recoilTimer ?? 0) > 0) {
    const recoilU = clamp((opts?.recoilTimer ?? 0) / 0.09, 0, 1);
    const recoilPull = (stanceCategory === 'HEAVY' ? 5.5 : 3.8) * recoilU;
    lx -= Math.cos(aimAngle) * recoilPull;
    ly -= Math.sin(aimAngle) * recoilPull;
  }

  // 5. Sprint forward lean around (0, -drawSize * 0.45) & stride vertical bounce
  let strideBounceY = 0;
  if (isRunning) {
    const leanRad = facingRight ? 0.085 : -0.085;
    const pivotY = -drawSize * 0.45;
    const dyFromPivot = ly - pivotY;
    const cosL = Math.cos(leanRad);
    const sinL = Math.sin(leanRad);
    const leanedX = lx * cosL - dyFromPivot * sinL;
    const leanedY = lx * sinL + dyFromPivot * cosL + pivotY;
    lx = leanedX;
    ly = leanedY;
    strideBounceY = Math.abs(Math.sin(timeSec * 14)) * -2.8;
  }

  // 6. Translate to world (playerX, playerY) then apply exact outer aimPitch tilt around (playerX, playerY - 34)
  let laserStartX = playerX + lx;
  let laserStartY = playerY + strideBounceY + ly;
  if (Math.abs(aimPitch.screenTiltRad) > 0.001) {
    const outerPivotY = playerY - 34;
    const ox = laserStartX - playerX;
    const oy = laserStartY - outerPivotY;
    const cosT = Math.cos(aimPitch.screenTiltRad);
    const sinT = Math.sin(aimPitch.screenTiltRad);
    laserStartX = playerX + (ox * cosT - oy * sinT);
    laserStartY = outerPivotY + (ox * sinT + oy * cosT);
  }

  return {
    facingRight,
    facingSign,
    aimPitch,
    sprintBobY,
    stanceCategory,
    shoulderX,
    shoulderY,
    laserStartX,
    laserStartY,
    showTacticalLaser,
    laserActive,
  };
}

const VANCE_KNIFE_SET = new Set<EquippedWeapon>([
  'combat_knife',
  'vibro_blade',
]);

const VANCE_HEAVY_SET = new Set<EquippedWeapon>([
  'shotgun_riot',
  'magnum_44',
  'grenade_launcher',
  'cryo_rifle',
  'cryo_heavy_rig',
  'aegis_disruptor',
]);

const VANCE_PISTOL_SET = new Set<EquippedWeapon>([
  'pistol_9mm',
  'revolver_38',
  'smg_compact',
  'smg_infinite',
  'rail_pistol',
]);

const ELENA_MELEE_SET = new Set<EquippedWeapon>([
  'stun_baton',
  'overcharged_baton',
  'combat_knife',
  'vibro_blade',
]);

const ELENA_HEAVY_SET = new Set<EquippedWeapon>([
  'cryo_rifle',
  'cryo_heavy_rig',
  'shotgun_riot',
  'magnum_44',
  'grenade_launcher',
  'aegis_disruptor',
]);

const ELENA_PISTOL_SET = new Set<EquippedWeapon>([
  'pistol_9mm',
  'revolver_38',
  'smg_compact',
  'smg_infinite',
  'rail_pistol',
]);

/**
 * Returns an atomic sheet + grid descriptor for ALL 8 operative animation states
 * (`DEATH`, `HURT`, `ATTACK`, `SHOOT`, `HUMAN_CRAWL`, `RUN`, `WALK`, `IDLE`) so sheet
 * texture and grid dimensions ALWAYS switch atomically together.
 */
export function getOperativeAtomicSheetDescriptor(
  operativeId: OperativeId,
  action: OperativeAnimationState,
  equippedWeaponId?: EquippedWeapon,
): OperativeAtomicSheetDescriptor {
  if (action === 'RUN') {
    return resolveOperativeRunDescriptor(operativeId, equippedWeaponId);
  }

  if (operativeId === 'elena') {
    const equipped = equippedWeaponId ?? 'revolver_38';
    let sheetKey: ElenaPrebakedSheetKey = 'elena_traversal_sheet';
    let frameCount = 4;
    let fps = 8;

    if (action === 'DEATH') {
      sheetKey = 'elena_traversal_sheet';
      frameCount = 2;
      fps = 4;
    } else if (action === 'HURT') {
      sheetKey = 'elena_traversal_sheet';
      frameCount = 2;
      fps = 8;
    } else if (action === 'HUMAN_CRAWL') {
      sheetKey = 'elena_traversal_sheet';
      frameCount = 4;
      fps = 7;
    } else if (action === 'ATTACK') {
      sheetKey = 'elena_baton_sheet';
      frameCount = 4;
      fps = 14;
    } else if (action === 'SHOOT') {
      sheetKey = ELENA_HEAVY_SET.has(equipped)
        ? 'elena_heavy_sheet'
        : 'elena_pistol_sheet';
      frameCount = 4;
      fps = 14;
    } else {
      // WALK or IDLE
      if (ELENA_MELEE_SET.has(equipped)) {
        sheetKey = 'elena_baton_sheet';
        fps = action === 'WALK' ? 8 : 0;
      } else if (ELENA_HEAVY_SET.has(equipped)) {
        sheetKey = 'elena_heavy_sheet';
        fps = action === 'WALK' ? 8 : 0;
      } else if (ELENA_PISTOL_SET.has(equipped)) {
        sheetKey = 'elena_pistol_sheet';
        fps = action === 'WALK' ? 8 : 0;
      } else {
        sheetKey = 'elena_traversal_sheet';
        fps = action === 'WALK' ? 9 : 0;
      }
      frameCount = action === 'IDLE' ? 1 : 4;
      if (action === 'IDLE') {
        fps = 0;
      }
    }

    const spec = ELENA_PREBAKED_SPECS[sheetKey];
    const dims = ELENA_PREBAKED_DIMENSIONS[sheetKey];
    return {
      sheetKey,
      action,
      frameCount,
      cols: spec.cols,
      rows: spec.rows,
      cellW: Math.floor(dims.width / spec.cols),
      cellH: Math.floor(dims.height / spec.rows),
      footPivotY: RUN_FOOT_PIVOT_Y,
      fps,
    };
  }

  const equipped = equippedWeaponId ?? 'pistol_9mm';
  let sheetKey: VancePrebakedSheetKey = 'vance_traversal_sheet';
  let frameCount = 4;
  let fps = 8;

  if (action === 'DEATH') {
    sheetKey = 'vance_traversal_sheet';
    frameCount = 2;
    fps = 4;
  } else if (action === 'HURT') {
    sheetKey = 'vance_traversal_sheet';
    frameCount = 2;
    fps = 8;
  } else if (action === 'HUMAN_CRAWL') {
    sheetKey = 'vance_traversal_sheet';
    frameCount = 4;
    fps = 7;
  } else if (action === 'ATTACK') {
    sheetKey = 'vance_knife_sheet';
    frameCount = 4;
    fps = 14;
  } else if (action === 'SHOOT') {
    sheetKey = VANCE_HEAVY_SET.has(equipped)
      ? 'vance_heavy_sheet'
      : 'vance_pistol_sheet';
    frameCount = 4;
    fps = 14;
  } else {
    // WALK or IDLE
    if (VANCE_KNIFE_SET.has(equipped)) {
      sheetKey = 'vance_knife_sheet';
      fps = action === 'WALK' ? 8 : 0;
    } else if (VANCE_HEAVY_SET.has(equipped)) {
      sheetKey = 'vance_heavy_sheet';
      fps = action === 'WALK' ? 8 : 0;
    } else if (VANCE_PISTOL_SET.has(equipped)) {
      sheetKey = 'vance_pistol_sheet';
      fps = action === 'WALK' ? 8 : 0;
    } else {
      sheetKey = 'vance_traversal_sheet';
      fps = action === 'WALK' ? 9 : 0;
    }
    frameCount = action === 'IDLE' ? 1 : 4;
    if (action === 'IDLE') {
      fps = 0;
    }
  }

  const spec = VANCE_PREBAKED_SPECS[sheetKey];
  const dims = VANCE_PREBAKED_DIMENSIONS[sheetKey];
  return {
    sheetKey,
    action,
    frameCount,
    cols: spec.cols,
    rows: spec.rows,
    cellW: Math.floor(dims.width / spec.cols),
    cellH: Math.floor(dims.height / spec.rows),
    footPivotY: RUN_FOOT_PIVOT_Y,
    fps,
  };
}

export interface RunCellIslandSummary {
  id: number;
  pixelCount: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  centerX: number;
}

export interface RunCellIslandBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface RunCellIslandValidation {
  valid: boolean;
  islandCount: number;
  rawIslandCount: number;
  excludedBleedCount: number;
  primaryIsland: RunCellIslandSummary | null;
  bounds: RunCellIslandBounds | null;
  acceptedIds: Set<number>;
  compMap: Int32Array;
  width: number;
  height: number;
}

export interface OperativeRunSheetValidationReport {
  ready: boolean;
  validatedCells: number;
  singleIslandAll: boolean;
}

const runCellCache = new Map<OperativeId, (HTMLCanvasElement | null)[]>();
const runValidationCache = new Map<OperativeId, OperativeRunSheetValidationReport>();
const warmedRunSources = new Map<OperativeId, HTMLImageElement>();
const preloadedRunImages = new Map<OperativeId, HTMLImageElement>();
const preloadInFlight = new Set<OperativeId>();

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

function isChromaBackdropPixel(
  r: number,
  g: number,
  b: number,
  operativeId: OperativeId,
): boolean {
  if (operativeId === 'elena' && b >= g * 0.85) return false;
  const {h, s, v} = rgbToHsv(r, g, b);
  return operativeId === 'elena'
    ? h >= 62 && h <= 160 && s >= 0.26 && v >= 0.18
    : h >= 62 && h <= 172 && s >= 0.24 && v >= 0.18;
}

function stripCellChromaBackdropIfOpaque(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  operativeId: OperativeId,
): void {
  const cornerCoords = [
    [0, 0],
    [w - 1, 0],
    [0, h - 1],
    [w - 1, h - 1],
  ];
  let cornerRef: {r: number; g: number; b: number} | null = null;
  for (let i = 0; i < cornerCoords.length; i++) {
    const cx = cornerCoords[i][0];
    const cy = cornerCoords[i][1];
    const idx = (cy * w + cx) * 4;
    if (data[idx + 3] >= 24) {
      cornerRef = {r: data[idx], g: data[idx + 1], b: data[idx + 2]};
      break;
    }
  }
  // Already alpha-transparent PNG: preserve interior pixels untouched
  if (!cornerRef) return;

  const isBackdrop = (idx: number): boolean => {
    const a = data[idx + 3];
    if (a < 24) return true;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    if (isChromaBackdropPixel(r, g, b, operativeId)) return true;
    if (
      Math.abs(r - cornerRef!.r) <= 34 &&
      Math.abs(g - cornerRef!.g) <= 34 &&
      Math.abs(b - cornerRef!.b) <= 34
    ) {
      return true;
    }
    return false;
  };

  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const trySeed = (x: number, y: number) => {
    const p = y * w + x;
    if (visited[p]) return;
    if (isBackdrop(p * 4)) {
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
      if (!visited[n] && isBackdrop(n * 4)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (px + 1 < w) {
      const n = p + 1;
      if (!visited[n] && isBackdrop(n * 4)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (py > 0) {
      const n = p - w;
      if (!visited[n] && isBackdrop(n * 4)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (py + 1 < h) {
      const n = p + w;
      if (!visited[n] && isBackdrop(n * 4)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }
}

/**
 * Runs 4-connected alpha-island validation on a sliced single run cell.
 * Verifies a single centered operative silhouette, excluding any peripheral bleed
 * farther than 22px from the primary body.
 */
export function validateRunCellSingleIsland(
  source: HTMLCanvasElement,
): RunCellIslandValidation;
export function validateRunCellSingleIsland(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): RunCellIslandValidation;
export function validateRunCellSingleIsland(
  sourceOrData: HTMLCanvasElement | Uint8ClampedArray,
  widthArg?: number,
  heightArg?: number,
): RunCellIslandValidation {
  let data: Uint8ClampedArray;
  let w: number;
  let h: number;

  if (sourceOrData instanceof Uint8ClampedArray) {
    data = sourceOrData;
    w = Math.max(1, Math.floor(widthArg ?? RUN_CELL_SRC_W));
    h = Math.max(1, Math.floor(heightArg ?? RUN_CELL_SRC_H));
  } else {
    w = Math.max(1, sourceOrData.width);
    h = Math.max(1, sourceOrData.height);
    const ctx = sourceOrData.getContext('2d');
    if (!ctx) {
      return {
        valid: false,
        islandCount: 0,
        rawIslandCount: 0,
        excludedBleedCount: 0,
        primaryIsland: null,
        bounds: null,
        acceptedIds: new Set<number>(),
        compMap: new Int32Array(w * h),
        width: w,
        height: h,
      };
    }
    try {
      data = ctx.getImageData(0, 0, w, h).data;
    } catch {
      return {
        valid: false,
        islandCount: 0,
        rawIslandCount: 0,
        excludedBleedCount: 0,
        primaryIsland: null,
        bounds: null,
        acceptedIds: new Set<number>(),
        compMap: new Int32Array(w * h),
        width: w,
        height: h,
      };
    }
  }

  const totalPixels = w * h;
  const compMap = new Int32Array(totalPixels);
  const bfsQueue = new Int32Array(totalPixels);
  const islands: RunCellIslandSummary[] = [];
  let nextCompId = 1;

  for (let y = 0; y < h; y++) {
    const rowOff = y * w;
    for (let x = 0; x < w; x++) {
      const idx = rowOff + x;
      if (compMap[idx] !== 0) continue;
      if (data[idx * 4 + 3] < 24) continue;

      const cid = nextCompId++;
      let qHead = 0;
      let qTail = 0;
      compMap[idx] = cid;
      bfsQueue[qTail++] = idx;

      let pixelCount = 0;
      let minX = x;
      let maxX = x;
      let minY = y;
      let maxY = y;
      let sumX = 0;

      while (qHead < qTail) {
        const cur = bfsQueue[qHead++];
        const cx = cur % w;
        const cy = (cur - cx) / w;

        pixelCount++;
        sumX += cx;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;

        if (cx > 0) {
          const n = cur - 1;
          if (compMap[n] === 0 && data[n * 4 + 3] >= 24) {
            compMap[n] = cid;
            bfsQueue[qTail++] = n;
          }
        }
        if (cx + 1 < w) {
          const n = cur + 1;
          if (compMap[n] === 0 && data[n * 4 + 3] >= 24) {
            compMap[n] = cid;
            bfsQueue[qTail++] = n;
          }
        }
        if (cy > 0) {
          const n = cur - w;
          if (compMap[n] === 0 && data[n * 4 + 3] >= 24) {
            compMap[n] = cid;
            bfsQueue[qTail++] = n;
          }
        }
        if (cy + 1 < h) {
          const n = cur + w;
          if (compMap[n] === 0 && data[n * 4 + 3] >= 24) {
            compMap[n] = cid;
            bfsQueue[qTail++] = n;
          }
        }
      }

      if (pixelCount >= MIN_ISLAND_PIXELS) {
        islands.push({
          id: cid,
          pixelCount,
          minX,
          maxX,
          minY,
          maxY,
          centerX: sumX / pixelCount,
        });
      }
    }
  }

  if (islands.length === 0) {
    return {
      valid: false,
      islandCount: 0,
      rawIslandCount: 0,
      excludedBleedCount: 0,
      primaryIsland: null,
      bounds: null,
      acceptedIds: new Set<number>(),
      compMap,
      width: w,
      height: h,
    };
  }

  let maxPixelCount = 0;
  for (let i = 0; i < islands.length; i++) {
    if (islands[i].pixelCount > maxPixelCount) {
      maxPixelCount = islands[i].pixelCount;
    }
  }

  const cellMidX = w * 0.5;
  let primary = islands[0];
  let bestScore = Number.NEGATIVE_INFINITY;
  for (let i = 0; i < islands.length; i++) {
    const isl = islands[i];
    const score =
      isl.pixelCount -
      Math.abs(isl.centerX - cellMidX) * (maxPixelCount * 0.004);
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
  let acceptedPixels = primary.pixelCount;
  let excludedBleedCount = 0;
  let competingBodyCount = 0;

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
      gapX <= MAX_SILHOUETTE_GAP_PX &&
      gapY <= MAX_SILHOUETTE_GAP_PX &&
      isl.pixelCount <= primary.pixelCount * 0.45
    ) {
      acceptedIds.add(isl.id);
      if (isl.minX < minX) minX = isl.minX;
      if (isl.maxX > maxX) maxX = isl.maxX;
      if (isl.minY < minY) minY = isl.minY;
      if (isl.maxY > maxY) maxY = isl.maxY;
      acceptedPixels += isl.pixelCount;
    } else {
      excludedBleedCount++;
      if (isl.pixelCount >= primary.pixelCount * 0.35) {
        competingBodyCount++;
      }
    }
  }

  const occupancy = acceptedPixels / totalPixels;
  const centeredOk = Math.abs(primary.centerX - cellMidX) <= w * 0.42;
  const valid =
    occupancy >= MIN_CELL_OCCUPANCY &&
    centeredOk &&
    competingBodyCount === 0 &&
    maxX > minX &&
    maxY > minY;

  return {
    valid,
    islandCount: 1 + competingBodyCount,
    rawIslandCount: islands.length,
    excludedBleedCount,
    primaryIsland: primary,
    bounds: {minX, maxX, minY, maxY},
    acceptedIds,
    compMap,
    width: w,
    height: h,
  };
}

function buildNormalizedRunCellFromValidation(
  data: Uint8ClampedArray,
  validation: RunCellIslandValidation,
): HTMLCanvasElement | null {
  if (!validation.bounds || validation.acceptedIds.size === 0) {
    return null;
  }
  const {minX, maxX, minY, maxY} = validation.bounds;
  const imgW = validation.width;
  const srcW = maxX - minX + 1;
  const srcH = maxY - minY + 1;

  // Anchor bottom-18% boot center strictly over the isolated operative silhouette
  const footBandStartY = Math.max(
    minY,
    maxY - Math.max(4, Math.round(srcH * 0.18)),
  );
  let footMinX = maxX;
  let footMaxX = minX;
  let footCnt = 0;
  for (let y = footBandStartY; y <= maxY; y++) {
    const rowOff = y * imgW;
    for (let x = minX; x <= maxX; x++) {
      const cid = validation.compMap[rowOff + x];
      if (cid !== 0 && validation.acceptedIds.has(cid)) {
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
    const rowOff = gy * imgW;
    const dstRowOff = sy * srcW;
    for (let sx = 0; sx < srcW; sx++) {
      const gx = minX + sx;
      const cid = validation.compMap[rowOff + gx];
      if (cid !== 0 && !validation.acceptedIds.has(cid)) continue;
      const sIdx = (rowOff + gx) * 4;
      if (data[sIdx + 3] === 0) continue;
      const dIdx = (dstRowOff + sx) * 4;
      isoData[dIdx] = data[sIdx];
      isoData[dIdx + 1] = data[sIdx + 1];
      isoData[dIdx + 2] = data[sIdx + 2];
      isoData[dIdx + 3] = data[sIdx + 3];
    }
  }
  isoCtx.putImageData(isoImageData, 0, 0);

  const scale = Math.min(RUN_NORM_STAND_HEIGHT / srcH, 236 / srcW);
  const destW = Math.max(1, Math.round(srcW * scale));
  const destH = Math.max(1, Math.round(srcH * scale));
  const footOffsetX = (footCenterX - minX) * scale;
  let destX = Math.round(RUN_FOOT_PIVOT_X - footOffsetX);
  if (destW <= RUN_CELL_NORMALIZED_SIZE - 8) {
    destX = clamp(destX, 4, RUN_CELL_NORMALIZED_SIZE - 4 - destW);
  }
  const destY = Math.round(RUN_FOOT_PIVOT_Y - destH);

  const cellCanvas = document.createElement('canvas');
  cellCanvas.width = RUN_CELL_NORMALIZED_SIZE;
  cellCanvas.height = RUN_CELL_NORMALIZED_SIZE;
  const cellCtx = cellCanvas.getContext('2d');
  if (!cellCtx) return null;

  cellCtx.imageSmoothingEnabled = false;
  cellCtx.drawImage(isoCanvas, 0, 0, srcW, srcH, destX, destY, destW, destH);
  return cellCanvas;
}

function resolveOperativeIdArg(
  operativeOrKey: OperativeId | 'vance_run' | 'elena_run',
): OperativeId {
  if (operativeOrKey === 'elena_run' || operativeOrKey === 'elena') {
    return 'elena';
  }
  return 'vance';
}

/**
 * Slices each 512x512 cell of `vance_run` / `elena_run` into a 256x256 normalized
 * `<canvas>` ONCE at load time, running 4-connected alpha-island validation and
 * anchoring lowest boot pixels cleanly at `footPivotY = 234` (`234 / 256`).
 */
export function warmOperativeRunSheet(
  operativeOrKey: OperativeId | 'vance_run' | 'elena_run',
  rawImage: HTMLImageElement | null | undefined,
): boolean {
  const opId = resolveOperativeIdArg(operativeOrKey);
  if (
    typeof document === 'undefined' ||
    !rawImage ||
    !rawImage.complete ||
    rawImage.naturalWidth <= 0 ||
    rawImage.naturalHeight <= 0
  ) {
    return false;
  }

  if (warmedRunSources.get(opId) === rawImage) {
    return true;
  }

  const desc =
    opId === 'elena'
      ? ELENA_RUN_ATOMIC_DESCRIPTOR
      : VANCE_RUN_ATOMIC_DESCRIPTOR;
  const cols = desc.cols;
  const srcCellW = Math.max(1, Math.floor(rawImage.naturalWidth / cols));
  const srcCellH = Math.max(1, rawImage.naturalHeight);

  const scratchCanvas = document.createElement('canvas');
  scratchCanvas.width = srcCellW;
  scratchCanvas.height = srcCellH;
  const scratchCtx = scratchCanvas.getContext('2d');
  if (!scratchCtx) return false;

  const cells: (HTMLCanvasElement | null)[] = new Array(cols).fill(null);
  let validatedCells = 0;
  let singleIslandAll = true;
  let securityFallback = false;

  for (let c = 0; c < cols; c++) {
    scratchCtx.clearRect(0, 0, srcCellW, srcCellH);
    scratchCtx.imageSmoothingEnabled = false;
    scratchCtx.drawImage(
      rawImage,
      c * srcCellW,
      0,
      srcCellW,
      srcCellH,
      0,
      0,
      srcCellW,
      srcCellH,
    );

    let cellImageData: ImageData | null = null;
    try {
      cellImageData = scratchCtx.getImageData(0, 0, srcCellW, srcCellH);
    } catch {
      securityFallback = true;
      break;
    }

    const data = cellImageData.data;
    stripCellChromaBackdropIfOpaque(data, srcCellW, srcCellH, opId);
    const validation = validateRunCellSingleIsland(data, srcCellW, srcCellH);
    if (validation.valid) {
      validatedCells++;
    } else {
      singleIslandAll = false;
    }
    cells[c] = buildNormalizedRunCellFromValidation(data, validation);
  }

  if (securityFallback) {
    // Tainted cross-origin fallback: draw raw 512x512 slices anchored to footPivotY = 234
    for (let c = 0; c < cols; c++) {
      const cellCanvas = document.createElement('canvas');
      cellCanvas.width = RUN_CELL_NORMALIZED_SIZE;
      cellCanvas.height = RUN_CELL_NORMALIZED_SIZE;
      const cCtx = cellCanvas.getContext('2d');
      if (cCtx) {
        cCtx.imageSmoothingEnabled = false;
        const destW = RUN_NORM_STAND_HEIGHT;
        const destH = RUN_NORM_STAND_HEIGHT;
        const destX = Math.round((RUN_CELL_NORMALIZED_SIZE - destW) * 0.5);
        const destY = Math.round(RUN_FOOT_PIVOT_Y - destH);
        cCtx.drawImage(
          rawImage,
          c * srcCellW,
          0,
          srcCellW,
          srcCellH,
          destX,
          destY,
          destW,
          destH,
        );
        cells[c] = cellCanvas;
      }
    }
    validatedCells = cols;
    singleIslandAll = true;
  } else {
    // Fill any empty cell with its nearest valid neighbor so frame transitions never drop
    for (let c = 0; c < cols; c++) {
      if (cells[c]) continue;
      for (let dist = 1; dist < cols; dist++) {
        const left = c - dist >= 0 ? cells[c - dist] : null;
        const right = c + dist < cols ? cells[c + dist] : null;
        if (left) {
          cells[c] = left;
          break;
        }
        if (right) {
          cells[c] = right;
          break;
        }
      }
    }
  }

  runCellCache.set(opId, cells);
  runValidationCache.set(opId, {
    ready: true,
    validatedCells,
    singleIslandAll: validatedCells === cols && singleIslandAll,
  });
  warmedRunSources.set(opId, rawImage);
  return true;
}

/**
 * Returns the cached 256x256 normalized `<canvas>` for a `RUN` frame (0..15).
 * Zero per-frame `getImageData`, `ctx.filter`, or `ctx.shadowBlur`.
 */
export function getNormalizedOperativeRunCell(
  operativeId: OperativeId,
  frameIndex: number,
  assets?: Record<string, HTMLImageElement | null>,
): HTMLCanvasElement | null {
  const sheetKey = operativeId === 'elena' ? 'elena_run' : 'vance_run';
  const extImg = assets?.[sheetKey];
  if (extImg && extImg.complete && extImg.naturalWidth > 0) {
    warmOperativeRunSheet(operativeId, extImg);
  } else {
    const preImg = preloadedRunImages.get(operativeId);
    if (preImg && preImg.complete && preImg.naturalWidth > 0) {
      warmOperativeRunSheet(operativeId, preImg);
    }
  }

  const cells = runCellCache.get(operativeId);
  if (!cells || cells.length === 0) return null;
  const safeIdx =
    ((Math.floor(frameIndex) % cells.length) + cells.length) % cells.length;
  return cells[safeIdx] ?? null;
}

/**
 * Returns load-time slicing & single-island validation diagnostics for `vance_run` or `elena_run`.
 */
export function getOperativeRunSheetValidation(
  operativeId: OperativeId,
): OperativeRunSheetValidationReport {
  const existing = runValidationCache.get(operativeId);
  if (existing) {
    return existing;
  }
  return {
    ready: false,
    validatedCells: 0,
    singleIslandAll: false,
  };
}

/**
 * Eagerly preloads and warms `vance_run` (`8192x512`) & `elena_run` (`8192x512`)
 * in the background so the first Sprint `[Shift]` press never stalls.
 */
export function preloadOperativeRunSheets(
  externalAssets?: Record<string, HTMLImageElement | null>,
): void {
  const ops: OperativeId[] = ['vance', 'elena'];
  for (const opId of ops) {
    const sheetKey = opId === 'elena' ? 'elena_run' : 'vance_run';
    const ext = externalAssets?.[sheetKey];
    if (ext && ext.complete && ext.naturalWidth > 0) {
      warmOperativeRunSheet(opId, ext);
      continue;
    }
    const cachedImg = preloadedRunImages.get(opId);
    if (cachedImg && cachedImg.complete && cachedImg.naturalWidth > 0) {
      warmOperativeRunSheet(opId, cachedImg);
      continue;
    }
    if (
      typeof window === 'undefined' ||
      typeof Image === 'undefined' ||
      preloadInFlight.has(opId)
    ) {
      continue;
    }
    preloadInFlight.add(opId);
    const url = ASSET_URLS[sheetKey];
    const img = new Image();
    const useCors = isCrossOriginUrl(url);
    let retriedWithoutCors = !useCors;
    if (useCors) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      preloadInFlight.delete(opId);
      preloadedRunImages.set(opId, img);
      warmOperativeRunSheet(opId, img);
    };
    img.onerror = () => {
      if (!retriedWithoutCors) {
        retriedWithoutCors = true;
        img.removeAttribute('crossorigin');
        img.src = url;
        return;
      }
      preloadInFlight.delete(opId);
    };
    img.src = url;
  }
}

preloadOperativeRunSheets();
