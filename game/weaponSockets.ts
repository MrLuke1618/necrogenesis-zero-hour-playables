import elenaPilotAtlasJson from '../assets/images/elena_8dir_pilot_atlas.json';
import elenaSurvivalAtlasJson from '../assets/images/elena_survival_atlas.json';
import vancePilotAtlasJson from '../assets/images/vance_8dir_pilot_atlas.json';
import vanceSurvivalAtlasJson from '../assets/images/vance_survival_atlas.json';
import weaponsAtlasJson from '../assets/images/weapons_atlas.json';
import { clamp } from '../utils/helper';
import { EquippedWeapon, OperativeAnimationState, OperativeId } from './types';

/**
 * Feature flags for the 8-directional weaponless operative + shared `weapons_atlas.webp`
 * socket system across both Campaign/Story and Training Area (`TR-00`).
 */
export let ENABLE_VANCE_8DIR_PILOT = true;
export let ENABLE_ELENA_8DIR_PILOT = true;

export function setVance8DirPilotEnabled(enabled: boolean): void {
  ENABLE_VANCE_8DIR_PILOT = Boolean(enabled);
}

export function setElena8DirPilotEnabled(enabled: boolean): void {
  ENABLE_ELENA_8DIR_PILOT = Boolean(enabled);
}

function normalizeOpId(operativeId?: OperativeId | string): 'vance' | 'elena' | 'other' {
  if (!operativeId || operativeId === 'vance') return 'vance';
  if (operativeId === 'elena' || operativeId === 'elena_rostova') return 'elena';
  return 'other';
}

export function isVance8DirPilotEnabled(): boolean {
  if (typeof window !== 'undefined') {
    const ov = (window as unknown as { __NEURO_VANCE_8DIR_PILOT__?: boolean })
      .__NEURO_VANCE_8DIR_PILOT__;
    if (typeof ov === 'boolean') return ov;
  }
  return ENABLE_VANCE_8DIR_PILOT;
}

export function isElena8DirPilotEnabled(): boolean {
  if (typeof window !== 'undefined') {
    const ov = (window as unknown as { __NEURO_ELENA_8DIR_PILOT__?: boolean })
      .__NEURO_ELENA_8DIR_PILOT__;
    if (typeof ov === 'boolean') return ov;
  }
  return ENABLE_ELENA_8DIR_PILOT;
}

export function isOperative8DirPilotEnabled(operativeId?: OperativeId | string): boolean {
  const op = normalizeOpId(operativeId);
  if (op === 'vance') return isVance8DirPilotEnabled();
  if (op === 'elena') return isElena8DirPilotEnabled();
  return false;
}

export type Dir8 = 'S' | 'SE' | 'E' | 'NE' | 'N' | 'NW' | 'W' | 'SW';
export type Dir5Base = 'S' | 'SE' | 'E' | 'NE' | 'N';
export type PilotAnimState =
  | 'IDLE'
  | 'WALK'
  | 'AIM_HOLD'
  | 'FIRE_RECOIL'
  | 'HURT'
  | 'INJURED_IDLE'
  | 'INJURED_WALK'
  | 'DEATH'
  | 'STEALTH';

export type AtlasWeaponOrPropId =
  | EquippedWeapon
  | 'frag_grenade'
  | 'cryo_canister'
  | 'elena_lighter'
  | 'elena_bio_scanner';

export interface WeaponFrameSocket {
  handX: number;
  handY: number;
  offHandX?: number;
  offHandY?: number;
  angleBiasDeg: number;
  zLayer: 'front' | 'back';
  flipY: boolean;
}

export interface WeaponSpriteSpec {
  id: AtlasWeaponOrPropId;
  atlasRect: { x: number; y: number; w: number; h: number };
  rearAtlasRect: { x: number; y: number; w: number; h: number } | null;
  displayW: number;
  displayH: number;
  rearDisplayW: number;
  rearDisplayH: number;
  gripPivotX: number;
  gripPivotY: number;
  rearGripPivotX: number;
  rearGripPivotY: number;
  muzzleLocalX: number;
  muzzleLocalY: number;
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

interface SharedWeaponAtlasEntry {
  x: number;
  y: number;
  w: number;
  h: number;
  gripX?: number;
  gripY?: number;
  supportHandX?: number | null;
  supportHandY?: number | null;
  muzzleX?: number;
  muzzleY?: number;
  stanceClass?: 'PISTOL' | 'LONG_GUN' | 'HEAVY' | 'MELEE' | 'THROWABLE';
  muzzleFxClass?: string;
  displayW?: number;
  displayH?: number;
  source?: string;
}

const VANCE_FRAMES = vancePilotAtlasJson.frames as Record<string, AtlasFrameRect>;
const ELENA_FRAMES = elenaPilotAtlasJson.frames as Record<string, AtlasFrameRect>;
const VANCE_SURVIVAL_FRAMES = vanceSurvivalAtlasJson.frames as Record<
  string,
  AtlasFrameRect
>;
const ELENA_SURVIVAL_FRAMES = elenaSurvivalAtlasJson.frames as Record<
  string,
  AtlasFrameRect
>;
const SURVIVAL_STATE_SET = new Set<PilotAnimState>([
  'HURT',
  'INJURED_IDLE',
  'INJURED_WALK',
  'DEATH',
  'STEALTH',
]);
const WEAPON_FX_FRAMES = weaponsAtlasJson.frames as Record<
  string,
  SharedWeaponAtlasEntry
>;

const PILOT_CELL_SIZE = vancePilotAtlasJson.cellSize || 128;

export const ALL_SHARED_ARSENAL_IDS: AtlasWeaponOrPropId[] = [
  'pistol_9mm',
  'revolver_38',
  'rail_pistol',
  'smg_compact',
  'smg_infinite',
  'shotgun_riot',
  'cryo_rifle',
  'magnum_44',
  'cryo_heavy_rig',
  'grenade_launcher',
  'aegis_disruptor',
  'combat_knife',
  'vibro_blade',
  'stun_baton',
  'overcharged_baton',
  'frag_grenade',
  'cryo_canister',
  'elena_lighter',
  'elena_bio_scanner',
];

export function resolveActiveAtlasWeaponKey(opts: {
  operativeId?: OperativeId | string;
  equippedWeapon?: AtlasWeaponOrPropId | string;
  bioScannerActive?: boolean;
  flashlightOn?: boolean;
}): AtlasWeaponOrPropId | null {
  const op = normalizeOpId(opts.operativeId);
  const w = opts.equippedWeapon ?? (op === 'elena' ? 'revolver_38' : 'pistol_9mm');
  if (w === 'unarmed') {
    if (op === 'elena') {
      if (opts.bioScannerActive) return 'elena_bio_scanner';
      if (opts.flashlightOn) return 'elena_lighter';
    }
    return null;
  }
  if (w in WEAPON_FX_FRAMES) {
    return w as AtlasWeaponOrPropId;
  }
  return op === 'elena' ? 'revolver_38' : 'pistol_9mm';
}

export function getSharedWeaponSocketSpec(
  weaponId: AtlasWeaponOrPropId,
): WeaponSpriteSpec {
  const entry = WEAPON_FX_FRAMES[weaponId] ?? WEAPON_FX_FRAMES.pistol_9mm;
  const rearEntry = WEAPON_FX_FRAMES[`${weaponId}_rear`] ?? null;
  const dw = entry.displayW ?? 26;
  const dh = entry.displayH ?? 18;
  const sx = dw / Math.max(1, entry.w);
  const sy = dh / Math.max(1, entry.h);

  const rdw = rearEntry?.displayW ?? 14;
  const rdh = rearEntry?.displayH ?? 18;
  const rsx = rearEntry ? rdw / Math.max(1, rearEntry.w) : 1;
  const rsy = rearEntry ? rdh / Math.max(1, rearEntry.h) : 1;

  const stanceRaw = entry.stanceClass ?? 'PISTOL';
  const stance: WeaponSpriteSpec['stance'] =
    stanceRaw === 'LONG_GUN' || stanceRaw === 'HEAVY'
      ? 'HEAVY_2H'
      : stanceRaw === 'MELEE'
        ? 'MELEE'
        : 'PISTOL';

  return {
    id: weaponId,
    atlasRect: { x: entry.x, y: entry.y, w: entry.w, h: entry.h },
    rearAtlasRect: rearEntry
      ? { x: rearEntry.x, y: rearEntry.y, w: rearEntry.w, h: rearEntry.h }
      : null,
    displayW: dw,
    displayH: dh,
    rearDisplayW: rdw,
    rearDisplayH: rdh,
    gripPivotX: (entry.gripX ?? entry.w * 0.25) * sx,
    gripPivotY: (entry.gripY ?? entry.h * 0.6) * sy,
    rearGripPivotX: rearEntry ? (rearEntry.gripX ?? rearEntry.w * 0.5) * rsx : 7,
    rearGripPivotY: rearEntry ? (rearEntry.gripY ?? rearEntry.h * 0.78) * rsy : 14,
    muzzleLocalX: (entry.muzzleX ?? entry.w * 0.95) * sx,
    muzzleLocalY: (entry.muzzleY ?? entry.h * 0.25) * sy,
    ejectLocalX: entry.w * 0.48 * sx,
    ejectLocalY: entry.h * 0.2 * sy,
    stance,
    muzzleFxKind: stance === 'MELEE' || stanceRaw === 'THROWABLE' ? 'none' : 'ballistic_small',
    recoilKickPx: stance === 'HEAVY_2H' ? 5.0 : 4.0,
  };
}

export const PISTOL_9MM_SOCKET_SPEC: WeaponSpriteSpec =
  getSharedWeaponSocketSpec('pistol_9mm');

export function getWeaponsAtlasWiringAudit(): Array<{
  id: string;
  hasSide: boolean;
  hasRear: boolean;
  source: string;
  stanceClass: string;
}> {
  const rows: Array<{
    id: string;
    hasSide: boolean;
    hasRear: boolean;
    source: string;
    stanceClass: string;
  }> = ALL_SHARED_ARSENAL_IDS.map((id) => {
    const side = WEAPON_FX_FRAMES[id];
    const rear = WEAPON_FX_FRAMES[`${id}_rear`];
    return {
      id,
      hasSide: Boolean(side),
      hasRear: Boolean(rear),
      source: side?.source ?? 'MISSING',
      stanceClass: side?.stanceClass ?? 'UNKNOWN',
    };
  });
  for (const capId of ['vance_glove_cap', 'elena_glove_cap', 'shell_9mm']) {
    const e = WEAPON_FX_FRAMES[capId];
    rows.push({
      id: capId,
      hasSide: Boolean(e),
      hasRear: true,
      source: e?.source ?? 'MISSING',
      stanceClass: 'CAP/FX',
    });
  }
  return rows;
}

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
  HURT: {
    S: { handX: 64, handY: 67, zLayer: 'front' },
    SE: { handX: 72, handY: 66, zLayer: 'front' },
    E: { handX: 72, handY: 65, zLayer: 'front' },
    NE: { handX: 73, handY: 64, zLayer: 'back' },
    N: { handX: 73, handY: 64, zLayer: 'back' },
  },
  INJURED_IDLE: {
    S: { handX: 64, handY: 67, zLayer: 'front' },
    SE: { handX: 71, handY: 66, zLayer: 'front' },
    E: { handX: 70, handY: 65, zLayer: 'front' },
    NE: { handX: 72, handY: 62, zLayer: 'back' },
    N: { handX: 73, handY: 62, zLayer: 'back' },
  },
  INJURED_WALK: {
    S: { handX: 64, handY: 67, zLayer: 'front' },
    SE: { handX: 71, handY: 66, zLayer: 'front' },
    E: { handX: 70, handY: 65, zLayer: 'front' },
    NE: { handX: 72, handY: 62, zLayer: 'back' },
    N: { handX: 73, handY: 62, zLayer: 'back' },
  },
  STEALTH: {
    S: { handX: 64, handY: 67, zLayer: 'front' },
    SE: { handX: 73, handY: 65, zLayer: 'front' },
    E: { handX: 75, handY: 64, zLayer: 'front' },
    NE: { handX: 73, handY: 62, zLayer: 'back' },
    N: { handX: 73, handY: 60, zLayer: 'back' },
  },
  DEATH: {
    S: { handX: 64, handY: 96, zLayer: 'front' },
    SE: { handX: 64, handY: 96, zLayer: 'front' },
    E: { handX: 64, handY: 96, zLayer: 'front' },
    NE: { handX: 64, handY: 96, zLayer: 'back' },
    N: { handX: 64, handY: 96, zLayer: 'back' },
  },
};

const ELENA_HAND_ANCHORS: Record<
  PilotAnimState,
  Record<Dir5Base, { handX: number; handY: number; zLayer: 'front' | 'back' }>
> = {
  AIM_HOLD: {
    S: { handX: 64, handY: 48, zLayer: 'front' },
    SE: { handX: 78, handY: 47, zLayer: 'front' },
    E: { handX: 82, handY: 46, zLayer: 'front' },
    NE: { handX: 76, handY: 44, zLayer: 'back' },
    N: { handX: 76, handY: 40, zLayer: 'back' },
  },
  FIRE_RECOIL: {
    S: { handX: 64, handY: 47, zLayer: 'front' },
    SE: { handX: 77, handY: 46, zLayer: 'front' },
    E: { handX: 81, handY: 45, zLayer: 'front' },
    NE: { handX: 75, handY: 43, zLayer: 'back' },
    N: { handX: 76, handY: 39, zLayer: 'back' },
  },
  WALK: {
    S: { handX: 68, handY: 56, zLayer: 'front' },
    SE: { handX: 74, handY: 54, zLayer: 'front' },
    E: { handX: 72, handY: 53, zLayer: 'front' },
    NE: { handX: 72, handY: 48, zLayer: 'back' },
    N: { handX: 74, handY: 46, zLayer: 'back' },
  },
  IDLE: {
    S: { handX: 68, handY: 58, zLayer: 'front' },
    SE: { handX: 74, handY: 56, zLayer: 'front' },
    E: { handX: 72, handY: 55, zLayer: 'front' },
    NE: { handX: 72, handY: 50, zLayer: 'back' },
    N: { handX: 74, handY: 47, zLayer: 'back' },
  },
  HURT: {
    S: { handX: 64, handY: 66, zLayer: 'front' },
    SE: { handX: 72, handY: 68, zLayer: 'front' },
    E: { handX: 73, handY: 68, zLayer: 'front' },
    NE: { handX: 73, handY: 64, zLayer: 'back' },
    N: { handX: 73, handY: 64, zLayer: 'back' },
  },
  INJURED_IDLE: {
    S: { handX: 64, handY: 66, zLayer: 'front' },
    SE: { handX: 68, handY: 66, zLayer: 'front' },
    E: { handX: 68, handY: 65, zLayer: 'front' },
    NE: { handX: 72, handY: 62, zLayer: 'back' },
    N: { handX: 73, handY: 62, zLayer: 'back' },
  },
  INJURED_WALK: {
    S: { handX: 64, handY: 66, zLayer: 'front' },
    SE: { handX: 68, handY: 66, zLayer: 'front' },
    E: { handX: 68, handY: 65, zLayer: 'front' },
    NE: { handX: 72, handY: 62, zLayer: 'back' },
    N: { handX: 73, handY: 62, zLayer: 'back' },
  },
  STEALTH: {
    S: { handX: 64, handY: 66, zLayer: 'front' },
    SE: { handX: 73, handY: 66, zLayer: 'front' },
    E: { handX: 75, handY: 65, zLayer: 'front' },
    NE: { handX: 73, handY: 62, zLayer: 'back' },
    N: { handX: 73, handY: 60, zLayer: 'back' },
  },
  DEATH: {
    S: { handX: 64, handY: 96, zLayer: 'front' },
    SE: { handX: 64, handY: 96, zLayer: 'front' },
    E: { handX: 64, handY: 96, zLayer: 'front' },
    NE: { handX: 64, handY: 96, zLayer: 'back' },
    N: { handX: 64, handY: 96, zLayer: 'back' },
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

const DIR8_HYSTERESIS_RAD = (7 * Math.PI) / 180;

export interface LockedOperativeFacing {
  dir8: Dir8;
  dir5: Dir5Base;
  flipX: boolean;
  facingRight: boolean;
  isVerticalLock: boolean;
}

const lockedFacingByOp: Record<'vance' | 'elena', LockedOperativeFacing> = {
  vance: { dir8: 'E', dir5: 'E', flipX: false, facingRight: true, isVerticalLock: false },
  elena: { dir8: 'E', dir5: 'E', flipX: false, facingRight: true, isVerticalLock: false },
};
const lastFacingLeftByOp: Record<'vance' | 'elena', boolean> = {
  vance: false,
  elena: false,
};

function angularDiffRad(a: number, b: number): number {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

function dir8ToDir5Flip(dir8: Dir8): { dir5: Dir5Base; flipX: boolean } {
  switch (dir8) {
    case 'S': return { dir5: 'S', flipX: false };
    case 'SE': return { dir5: 'SE', flipX: false };
    case 'SW': return { dir5: 'SE', flipX: true };
    case 'E': return { dir5: 'E', flipX: false };
    case 'W': return { dir5: 'E', flipX: true };
    case 'NE': return { dir5: 'NE', flipX: false };
    case 'NW': return { dir5: 'NE', flipX: true };
    case 'N': return { dir5: 'N', flipX: false };
  }
}

function computePureDir8FromAngle(aimAngle: number): LockedOperativeFacing {
  const norm = Math.atan2(Math.sin(aimAngle), Math.cos(aimAngle));
  const deg = (norm * 180) / Math.PI;
  if (deg >= 75 && deg <= 105) {
    return { dir8: 'S', dir5: 'S', flipX: false, facingRight: true, isVerticalLock: true };
  }
  if (deg >= -105 && deg <= -75) {
    return { dir8: 'N', dir5: 'N', flipX: false, facingRight: true, isVerticalLock: true };
  }
  let dir8: Dir8 = 'E';
  if (deg >= -22.5 && deg < 22.5) dir8 = 'E';
  else if (deg >= 22.5 && deg < 67.5) dir8 = 'SE';
  else if (deg >= 67.5 && deg < 112.5) dir8 = 'S';
  else if (deg >= 112.5 && deg < 157.5) dir8 = 'SW';
  else if (deg >= 157.5 || deg < -157.5) dir8 = 'W';
  else if (deg >= -157.5 && deg < -112.5) dir8 = 'NW';
  else if (deg >= -112.5 && deg < -67.5) dir8 = 'N';
  else dir8 = 'NE';
  const { dir5, flipX } = dir8ToDir5Flip(dir8);
  const facingRight =
    dir8 === 'E' || dir8 === 'SE' || dir8 === 'NE'
      ? true
      : dir8 === 'W' || dir8 === 'SW' || dir8 === 'NW'
        ? false
        : Math.cos(norm) >= 0;
  return { dir8, dir5, flipX, facingRight, isVerticalLock: false };
}

/**
 * Updates operative facing ONCE per simulation tick from fixed character-center -> cursor angle.
 * Enforces < 28px inner deadzone freeze, ±15° canonical S/N vertical locks, +7° Schmitt hysteresis
 * across all 8 sectors, and |cos| > 0.12 hemisphere hysteresis.
 */
export function updateOperativeFacingTick(opts: {
  operativeId?: OperativeId | string;
  centerAimAngle: number;
  cursorDistPx?: number;
}): LockedOperativeFacing {
  const opKey: 'vance' | 'elena' =
    normalizeOpId(opts.operativeId) === 'elena' ? 'elena' : 'vance';
  const prevState = lockedFacingByOp[opKey];
  if (opts.cursorDistPx !== undefined && opts.cursorDistPx < 28) {
    return prevState;
  }

  const norm = Math.atan2(Math.sin(opts.centerAimAngle), Math.cos(opts.centerAimAngle));
  const deg = (norm * 180) / Math.PI;
  const cosNorm = Math.cos(norm);

  // Canonical vertical locks (±15° around 90° S and -90°/270° N): no mirroring flip
  if (deg >= 75 && deg <= 105) {
    const locked: LockedOperativeFacing = {
      dir8: 'S',
      dir5: 'S',
      flipX: false,
      facingRight: true,
      isVerticalLock: true,
    };
    lockedFacingByOp[opKey] = locked;
    return locked;
  }
  if (deg >= -105 && deg <= -75) {
    const locked: LockedOperativeFacing = {
      dir8: 'N',
      dir5: 'N',
      flipX: false,
      facingRight: true,
      isVerticalLock: true,
    };
    lockedFacingByOp[opKey] = locked;
    return locked;
  }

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
  const prevDir8 = prevState.dir8;
  if (prevDir8 && prevDir8 !== rawDir8) {
    const prevCenter = DIR8_CENTERS_RAD[prevDir8];
    if (angularDiffRad(norm, prevCenter) <= Math.PI / 8 + DIR8_HYSTERESIS_RAD) {
      dir8 = prevDir8;
    }
  }

  if (Math.abs(cosNorm) > 0.12) {
    lastFacingLeftByOp[opKey] = cosNorm < 0;
  }

  const { dir5, flipX } = dir8ToDir5Flip(dir8);
  const facingRight =
    dir8 === 'E' || dir8 === 'SE' || dir8 === 'NE'
      ? true
      : dir8 === 'W' || dir8 === 'SW' || dir8 === 'NW'
        ? false
        : !lastFacingLeftByOp[opKey];

  const nextState: LockedOperativeFacing = {
    dir8,
    dir5,
    flipX,
    facingRight,
    isVerticalLock: false,
  };
  lockedFacingByOp[opKey] = nextState;
  return nextState;
}

export function getLockedOperativeFacing(
  operativeId?: OperativeId | string,
): LockedOperativeFacing {
  const opKey: 'vance' | 'elena' =
    normalizeOpId(operativeId) === 'elena' ? 'elena' : 'vance';
  return lockedFacingByOp[opKey];
}

export function resolveDir8WithHysteresis(
  _aimAngle: number,
  _prevDir8?: Dir8,
  opKey: 'vance' | 'elena' = 'vance',
): { dir8: Dir8; dir5: Dir5Base; flipX: boolean; facingRight: boolean } {
  // Pure read-only accessor so renderers never mutate facing state mid-frame
  return lockedFacingByOp[opKey];
}

export interface VancePilotEligibilityOpts {
  operativeId?: OperativeId | string;
  equippedWeapon?: AtlasWeaponOrPropId | string;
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
  operativeId?: OperativeId | string,
): boolean {
  if (!assets) return false;
  const op = normalizeOpId(operativeId);
  if (op === 'other') return false;
  const bodyImg =
    op === 'elena' ? assets.elena_8dir_pilot_atlas : assets.vance_8dir_pilot_atlas;
  const wepImg = assets.weapons_atlas ?? assets.weapons_fx_pilot_atlas;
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
  const op = normalizeOpId(opts.operativeId);
  if (op === 'other') return false;
  if (!isOperative8DirPilotEnabled(op)) return false;
  if (opts.playerAction === 'HUMAN_CRAWL' && !opts.isStealthActive) {
    return false;
  }
  return !opts.assets || areVancePilotAtlasesReady(opts.assets, op);
}

export function resolveVancePilotAnimState(opts: {
  muzzleFlashTimer?: number;
  fireRecoilTimer?: number;
  knifeSlashTimer?: number;
  moveSpeedRatio?: number;
  isSprinting?: boolean;
  playerAction?: OperativeAnimationState | string;
  isFocusing?: boolean;
  isDying?: boolean;
  deathElapsedSec?: number;
  hp?: number;
  maxHp?: number;
  hurtTimer?: number;
  isStealthActive?: boolean;
  animTime?: number;
}): { state: PilotAnimState; frameIdx: number } {
  const t = Math.max(0, Number.isFinite(opts.animTime) ? (opts.animTime ?? 0) : 0);
  if (
    opts.isDying ||
    (opts.hp !== undefined && opts.hp <= 0) ||
    opts.playerAction === 'DEATH'
  ) {
    const de = Math.max(0, opts.deathElapsedSec ?? 0);
    const f = Math.min(3, Math.floor(de / 0.22));
    return { state: 'DEATH', frameIdx: f };
  }
  if ((opts.hurtTimer ?? 0) > 0 || opts.playerAction === 'HURT') {
    const f = Math.min(2, Math.floor((t * 12) % 3));
    return { state: 'HURT', frameIdx: f };
  }
  if (
    (opts.muzzleFlashTimer ?? 0) > 0 ||
    (opts.fireRecoilTimer ?? 0) > 0 ||
    (opts.knifeSlashTimer ?? 0) > 0
  ) {
    const f = Math.min(3, Math.floor((t * 16) % 4));
    return { state: 'FIRE_RECOIL', frameIdx: f };
  }
  const moving =
    Boolean(opts.isSprinting) ||
    (opts.moveSpeedRatio ?? 0) > 0.07 ||
    opts.playerAction === 'WALK' ||
    opts.playerAction === 'RUN';
  if (opts.isStealthActive) {
    const f = moving ? Math.floor((t * 6) % 2) : 0;
    return { state: 'STEALTH', frameIdx: f };
  }
  const hpRatio =
    opts.hp !== undefined && (opts.maxHp ?? 100) > 0
      ? opts.hp / (opts.maxHp ?? 100)
      : 1;
  if (hpRatio <= 0.5) {
    if (moving) {
      const f = Math.floor((t * 8) % 4);
      return { state: 'INJURED_WALK', frameIdx: f };
    }
    const f = Math.floor((t * 2.5) % 2);
    return { state: 'INJURED_IDLE', frameIdx: f };
  }
  if (moving) {
    const fps = opts.isSprinting ? 14 : 10;
    const f = Math.floor((t * fps) % 6);
    return { state: 'WALK', frameIdx: f };
  }
  const f = Math.floor((t * 3.5) % 2);
  return { state: 'AIM_HOLD', frameIdx: f };
}

export interface VancePilotOpticsWorld {
  operative: 'vance' | 'elena';
  weaponKey: AtlasWeaponOrPropId | null;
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
  effectiveAimAngle: number;
  weaponScale: number;
  socket: WeaponFrameSocket;
  spec: WeaponSpriteSpec;
}

export function computeVancePilotOpticsWorld(
  playerX: number,
  playerY: number,
  aimAngle: number,
  opts: {
    operativeId?: OperativeId | string;
    equippedWeapon?: AtlasWeaponOrPropId | string;
    bioScannerActive?: boolean;
    flashlightOn?: boolean;
    drawSize?: number;
    moveSpeedRatio?: number;
    isSprinting?: boolean;
    playerAction?: OperativeAnimationState | string;
    isFocusing?: boolean;
    isDying?: boolean;
    deathElapsedSec?: number;
    hp?: number;
    maxHp?: number;
    hurtTimer?: number;
    isStealthActive?: boolean;
    recoilTimer?: number;
    muzzleFlashTimer?: number;
    knifeSlashTimer?: number;
    knifeSlashDurationSec?: number;
    animTime?: number;
    useExplicitAngle?: boolean;
  } = {},
): VancePilotOpticsWorld {
  const op: 'vance' | 'elena' =
    normalizeOpId(opts.operativeId) === 'elena' ? 'elena' : 'vance';
  const drawSize = opts.drawSize ?? (op === 'elena' ? 81 : 84);
  const worldScale = drawSize / 128;
  const locked = opts.useExplicitAngle
    ? computePureDir8FromAngle(aimAngle)
    : getLockedOperativeFacing(op);
  const { dir8, dir5, flipX, facingRight, isVerticalLock } = locked;
  const { state, frameIdx } = resolveVancePilotAnimState({
    muzzleFlashTimer: opts.muzzleFlashTimer,
    fireRecoilTimer: opts.recoilTimer,
    knifeSlashTimer: opts.knifeSlashTimer,
    moveSpeedRatio: opts.moveSpeedRatio,
    isSprinting: opts.isSprinting,
    playerAction: opts.playerAction,
    isFocusing: opts.isFocusing,
    isDying: opts.isDying,
    deathElapsedSec: opts.deathElapsedSec,
    hp: opts.hp,
    maxHp: opts.maxHp,
    hurtTimer: opts.hurtTimer,
    isStealthActive: opts.isStealthActive,
    animTime: opts.animTime,
  });

  const weaponKey = resolveActiveAtlasWeaponKey({
    operativeId: op,
    equippedWeapon: opts.equippedWeapon,
    bioScannerActive: opts.bioScannerActive,
    flashlightOn: opts.flashlightOn,
  });
  const spec = getSharedWeaponSocketSpec(weaponKey ?? 'pistol_9mm');

  // Apply melee slash swing offset when slashing
  let effectiveAimAngle = aimAngle;
  if ((opts.knifeSlashTimer ?? 0) > 0) {
    const dur = Math.max(0.12, opts.knifeSlashDurationSec ?? 0.24);
    const prog = clamp(1 - (opts.knifeSlashTimer ?? 0) / dur, 0, 1);
    const swing = Math.sin(prog * Math.PI * 2) * 0.95;
    effectiveAimAngle = aimAngle + swing * (facingRight ? 1 : -1);
  }

  const anchors = op === 'elena' ? ELENA_HAND_ANCHORS : VANCE_HAND_ANCHORS;
  const anchor = anchors[state][dir5];
  const cosAim = Math.cos(effectiveAimAngle);
  const sinAim = Math.sin(effectiveAimAngle);
  const flipY = isVerticalLock ? false : !facingRight;

  const localHandX = (anchor.handX - 64) * (flipX ? -1 : 1) * worldScale;
  const localHandY = (anchor.handY - 118) * worldScale;

  const recoilU = clamp((opts.recoilTimer ?? 0) / 0.09, 0, 1);
  const recoilPull = spec.recoilKickPx * recoilU;

  const handWorldX = playerX + localHandX - cosAim * recoilPull;
  const handWorldY = playerY + localHandY - sinAim * recoilPull;

  let muzzleWorldX: number;
  let muzzleWorldY: number;
  let ejectWorldX: number;
  let ejectWorldY: number;
  let shoulderX: number;
  let shoulderY: number;

  const baseDraw = op === 'elena' ? 81 : 84;
  const weaponScale = (opts.drawSize ?? baseDraw) / baseDraw;

  if (dir5 === 'N' && spec.rearAtlasRect) {
    const reach = Math.max(10, spec.rearDisplayH * 0.68) * weaponScale;
    muzzleWorldX = handWorldX + cosAim * reach;
    muzzleWorldY = handWorldY + sinAim * reach;
    ejectWorldX = handWorldX + 2 * weaponScale;
    ejectWorldY = handWorldY - 7 * weaponScale;
    shoulderX = handWorldX + cosAim * (reach * 0.65);
    shoulderY = handWorldY + sinAim * (reach * 0.65);
  } else {
    const mDx = (spec.muzzleLocalX - spec.gripPivotX) * weaponScale;
    const mDy = (spec.muzzleLocalY - spec.gripPivotY) * (flipY ? -1 : 1) * weaponScale;
    muzzleWorldX = handWorldX + mDx * cosAim - mDy * sinAim;
    muzzleWorldY = handWorldY + mDx * sinAim + mDy * cosAim;

    const eDx = (spec.ejectLocalX - spec.gripPivotX) * weaponScale;
    const eDy = (spec.ejectLocalY - spec.gripPivotY) * (flipY ? -1 : 1) * weaponScale;
    ejectWorldX = handWorldX + eDx * cosAim - eDy * sinAim;
    ejectWorldY = handWorldY + eDx * sinAim + eDy * cosAim;

    const railDist = Math.max(4, spec.muzzleLocalX - spec.gripPivotX - 5) * weaponScale;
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
    operative: op,
    weaponKey,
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
    effectiveAimAngle,
    weaponScale,
    socket,
    spec,
  };
}

function drawSocketedWeaponAndHand(
  ctx: CanvasRenderingContext2D,
  wepAtlas: HTMLImageElement,
  optics: VancePilotOpticsWorld,
  alpha: number,
): void {
  if (!optics.weaponKey) return;
  const spec = optics.spec;
  const capKey =
    optics.operative === 'elena' ? 'elena_glove_cap' : 'vance_glove_cap';
  const handRect = WEAPON_FX_FRAMES[capKey] ?? WEAPON_FX_FRAMES.vance_glove_cap;

  const ws = optics.weaponScale ?? 1;
  const smoothPreview = ws > 1.3;

  if (optics.dir5 === 'N' && spec.rearAtlasRect) {
    const r = spec.rearAtlasRect;
    ctx.save();
    ctx.imageSmoothingEnabled = smoothPreview;
    if (smoothPreview) ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(optics.handWorldX, optics.handWorldY);
    const tilt = clamp((optics.effectiveAimAngle + Math.PI * 0.5) * 0.45, -0.28, 0.28);
    ctx.rotate(tilt);
    ctx.drawImage(
      wepAtlas,
      r.x,
      r.y,
      r.w,
      r.h,
      -spec.rearGripPivotX * ws,
      -spec.rearGripPivotY * ws,
      spec.rearDisplayW * ws,
      spec.rearDisplayH * ws,
    );
    if (handRect) {
      ctx.drawImage(wepAtlas, handRect.x, handRect.y, handRect.w, handRect.h, -5 * ws, -4 * ws, 10 * ws, 8 * ws);
    }
    ctx.restore();
    return;
  }

  const rect = spec.atlasRect;
  ctx.save();
  ctx.imageSmoothingEnabled = smoothPreview;
  if (smoothPreview) ctx.imageSmoothingQuality = 'high';
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(optics.handWorldX, optics.handWorldY);
  ctx.rotate(optics.effectiveAimAngle);
  if (optics.flipY) {
    ctx.scale(1, -1);
  }
  ctx.drawImage(
    wepAtlas,
    rect.x,
    rect.y,
    rect.w,
    rect.h,
    -spec.gripPivotX * ws,
    -spec.gripPivotY * ws,
    spec.displayW * ws,
    spec.displayH * ws,
  );
  if (handRect) {
    ctx.drawImage(
      wepAtlas,
      handRect.x,
      handRect.y,
      handRect.w,
      handRect.h,
      -5.5 * ws,
      -4.5 * ws,
      11 * ws,
      9 * ws,
    );
  }
  ctx.restore();
}

function drawSocketedMuzzleFlash(
  ctx: CanvasRenderingContext2D,
  wepAtlas: HTMLImageElement,
  optics: VancePilotOpticsWorld,
  muzzleFlashTimer: number,
  alpha: number,
): void {
  if (muzzleFlashTimer <= 0 || optics.spec.muzzleFxKind === 'none') return;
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
  ctx.rotate(optics.effectiveAimAngle);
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

export interface OperativePilotDrawOpts {
  operativeId?: OperativeId | string;
  equippedWeapon?: AtlasWeaponOrPropId | string;
  bioScannerActive?: boolean;
  flashlightOn?: boolean;
  x: number;
  y: number;
  drawSize?: number;
  aimAngle: number;
  moveSpeedRatio?: number;
  isSprinting?: boolean;
  playerAction?: OperativeAnimationState | string;
  isFocusing?: boolean;
  isDying?: boolean;
  deathElapsedSec?: number;
  hp?: number;
  maxHp?: number;
  hurtTimer?: number;
  isStealthActive?: boolean;
  recoilTimer?: number;
  muzzleFlashTimer?: number;
  knifeSlashTimer?: number;
  knifeSlashDurationSec?: number;
  animTime?: number;
  alpha?: number;
  scaleX?: number;
  scaleY?: number;
  useExplicitAngle?: boolean;
  assets: Record<string, HTMLImageElement | null>;
}

/**
 * Draws only the weaponless 8-directional body frame (`PASS 2`) for Vance or Elena.
 */
export function drawVancePilotBodyOnly(
  ctx: CanvasRenderingContext2D,
  opts: OperativePilotDrawOpts,
): boolean {
  const op: 'vance' | 'elena' =
    normalizeOpId(opts.operativeId) === 'elena' ? 'elena' : 'vance';
  const bodyAtlas =
    op === 'elena'
      ? opts.assets.elena_8dir_pilot_atlas
      : opts.assets.vance_8dir_pilot_atlas;
  if (!bodyAtlas || !bodyAtlas.complete) {
    return false;
  }
  const drawSize = opts.drawSize ?? (op === 'elena' ? 81 : 84);
  const alpha = opts.alpha ?? 1;
  const optics = computeVancePilotOpticsWorld(opts.x, opts.y, opts.aimAngle, {
    operativeId: op,
    equippedWeapon: opts.equippedWeapon,
    bioScannerActive: opts.bioScannerActive,
    flashlightOn: opts.flashlightOn,
    drawSize,
    moveSpeedRatio: opts.moveSpeedRatio,
    isSprinting: opts.isSprinting,
    playerAction: opts.playerAction,
    isFocusing: opts.isFocusing,
    isDying: opts.isDying,
    deathElapsedSec: opts.deathElapsedSec,
    hp: opts.hp,
    maxHp: opts.maxHp,
    hurtTimer: opts.hurtTimer,
    isStealthActive: opts.isStealthActive,
    recoilTimer: opts.recoilTimer,
    muzzleFlashTimer: opts.muzzleFlashTimer,
    knifeSlashTimer: opts.knifeSlashTimer,
    knifeSlashDurationSec: opts.knifeSlashDurationSec,
    animTime: opts.animTime,
    useExplicitAngle: opts.useExplicitAngle,
  });

  const useSurvival = SURVIVAL_STATE_SET.has(optics.state);
  const survAtlas =
    op === 'elena'
      ? opts.assets.elena_survival_atlas
      : opts.assets.vance_survival_atlas;
  const activeAtlas =
    useSurvival && survAtlas && survAtlas.complete && survAtlas.naturalWidth > 0
      ? survAtlas
      : bodyAtlas;
  const frameMap =
    useSurvival && activeAtlas === survAtlas
      ? op === 'elena'
        ? ELENA_SURVIVAL_FRAMES
        : VANCE_SURVIVAL_FRAMES
      : op === 'elena'
        ? ELENA_FRAMES
        : VANCE_FRAMES;
  const dirKey =
    optics.state === 'DEATH'
      ? optics.dir5 === 'S' || optics.dir5 === 'SE'
        ? 'S'
        : optics.dir5 === 'E'
          ? 'E'
          : 'N'
      : optics.dir5;
  const frameKey = `${optics.state}_${dirKey}_${optics.frameIdx}`;
  const frameRect =
    frameMap[frameKey] ??
    frameMap[`${optics.state}_${dirKey}_0`] ??
    (op === 'elena' ? ELENA_FRAMES : VANCE_FRAMES)[`AIM_HOLD_${optics.dir5}_0`];
  if (!frameRect) return false;

  const activeCellSize =
    activeAtlas === bodyAtlas
      ? op === 'elena'
        ? elenaPilotAtlasJson.cellSize || 128
        : vancePilotAtlasJson.cellSize || 128
      : 128;
  const bodyWorldScale = drawSize / activeCellSize;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(opts.x, opts.y);
  ctx.scale(
    (optics.flipX ? -1 : 1) * (opts.scaleX ?? 1),
    opts.scaleY ?? 1,
  );
  ctx.drawImage(
    activeAtlas,
    frameRect.x,
    frameRect.y,
    frameRect.w,
    frameRect.h,
    -frameRect.footPivotX * bodyWorldScale,
    -frameRect.footPivotY * bodyWorldScale,
    frameRect.w * bodyWorldScale,
    frameRect.h * bodyWorldScale,
  );
  ctx.restore();
  return true;
}

/**
 * Draws Marcus Vance or Dr. Elena 8-directional weaponless body layered accurately
 * with ANY weapon/prop from `weapons_atlas.webp`, operative glove cap & muzzle FX.
 */
export function drawVancePilotWithWeaponSockets(
  ctx: CanvasRenderingContext2D,
  opts: OperativePilotDrawOpts,
): boolean {
  const op: 'vance' | 'elena' =
    normalizeOpId(opts.operativeId) === 'elena' ? 'elena' : 'vance';
  const bodyAtlas =
    op === 'elena'
      ? opts.assets.elena_8dir_pilot_atlas
      : opts.assets.vance_8dir_pilot_atlas;
  const wepAtlas =
    opts.assets.weapons_atlas ?? opts.assets.weapons_fx_pilot_atlas;
  if (!bodyAtlas || !wepAtlas || !bodyAtlas.complete || !wepAtlas.complete) {
    return false;
  }

  const drawSize = opts.drawSize ?? (op === 'elena' ? 81 : 84);
  const alpha = opts.alpha ?? 1;
  const optics = computeVancePilotOpticsWorld(opts.x, opts.y, opts.aimAngle, {
    operativeId: op,
    equippedWeapon: opts.equippedWeapon,
    bioScannerActive: opts.bioScannerActive,
    flashlightOn: opts.flashlightOn,
    drawSize,
    moveSpeedRatio: opts.moveSpeedRatio,
    isSprinting: opts.isSprinting,
    playerAction: opts.playerAction,
    isFocusing: opts.isFocusing,
    isDying: opts.isDying,
    deathElapsedSec: opts.deathElapsedSec,
    hp: opts.hp,
    maxHp: opts.maxHp,
    hurtTimer: opts.hurtTimer,
    isStealthActive: opts.isStealthActive,
    recoilTimer: opts.recoilTimer,
    muzzleFlashTimer: opts.muzzleFlashTimer,
    knifeSlashTimer: opts.knifeSlashTimer,
    knifeSlashDurationSec: opts.knifeSlashDurationSec,
    animTime: opts.animTime,
    useExplicitAngle: opts.useExplicitAngle,
  });

  const useSurvival = SURVIVAL_STATE_SET.has(optics.state);
  const survAtlas =
    op === 'elena'
      ? opts.assets.elena_survival_atlas
      : opts.assets.vance_survival_atlas;
  const frameMap =
    useSurvival && survAtlas && survAtlas.complete && survAtlas.naturalWidth > 0
      ? op === 'elena'
        ? ELENA_SURVIVAL_FRAMES
        : VANCE_SURVIVAL_FRAMES
      : op === 'elena'
        ? ELENA_FRAMES
        : VANCE_FRAMES;
  const dirKey =
    optics.state === 'DEATH'
      ? optics.dir5 === 'S' || optics.dir5 === 'SE'
        ? 'S'
        : optics.dir5 === 'E'
          ? 'E'
          : 'N'
      : optics.dir5;
  const frameKey = `${optics.state}_${dirKey}_${optics.frameIdx}`;
  const frameRect =
    frameMap[frameKey] ??
    frameMap[`${optics.state}_${dirKey}_0`] ??
    (op === 'elena' ? ELENA_FRAMES : VANCE_FRAMES)[`AIM_HOLD_${optics.dir5}_0`];
  if (!frameRect) return false;
  if (typeof window !== 'undefined') {
    const w = window as unknown as {
      __NEURO_LAST_VANCE_FRAME__?: string;
      __NEURO_LAST_PILOT_INFO__?: {
        operative: string;
        frameKey: string;
        weaponKey: string | null;
        usedRear: boolean;
        dir8: Dir8;
        zLayer: string;
      };
    };
    w.__NEURO_LAST_VANCE_FRAME__ = frameKey;
    w.__NEURO_LAST_PILOT_INFO__ = {
      operative: op,
      frameKey,
      weaponKey: optics.state === 'DEATH' ? null : optics.weaponKey,
      usedRear: optics.dir5 === 'N' && Boolean(optics.spec.rearAtlasRect),
      dir8: optics.dir8,
      zLayer: optics.zLayer,
    };
  }

  const hideWeaponOnDeath = optics.state === 'DEATH';
  if (!hideWeaponOnDeath && optics.zLayer === 'back') {
    drawSocketedMuzzleFlash(ctx, wepAtlas, optics, opts.muzzleFlashTimer ?? 0, alpha);
    drawSocketedWeaponAndHand(ctx, wepAtlas, optics, alpha);
  }

  drawVancePilotBodyOnly(ctx, opts);

  if (!hideWeaponOnDeath && optics.zLayer === 'front') {
    drawSocketedWeaponAndHand(ctx, wepAtlas, optics, alpha);
    drawSocketedMuzzleFlash(ctx, wepAtlas, optics, opts.muzzleFlashTimer ?? 0, alpha);
  }

  return true;
}

export function drawPilotShellSprite(
  ctx: CanvasRenderingContext2D,
  wepAtlas: HTMLImageElement | null | undefined,
): boolean {
  if (
    (!isVance8DirPilotEnabled() && !isElena8DirPilotEnabled()) ||
    !wepAtlas ||
    !wepAtlas.complete
  ) {
    return false;
  }
  const r = WEAPON_FX_FRAMES.shell_9mm;
  if (!r) return false;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(wepAtlas, r.x, r.y, r.w, r.h, -3.5, -2.2, 7, 4.4);
  return true;
}

export function drawDroppedWeaponOnDeath(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    facingRight: boolean;
    operativeId?: OperativeId | string;
    equippedWeapon?: AtlasWeaponOrPropId | string;
    deathElapsedSec: number;
    assets?: Record<string, HTMLImageElement | undefined>;
  },
): boolean {
  const wepAtlas = opts.assets?.weapons_atlas;
  if (!wepAtlas || !wepAtlas.complete) return false;
  const weaponKey = resolveActiveAtlasWeaponKey({
    operativeId: opts.operativeId,
    equippedWeapon: opts.equippedWeapon,
  });
  if (!weaponKey) return false;
  const spec = getSharedWeaponSocketSpec(weaponKey);
  const t = Math.max(0, opts.deathElapsedSec);
  const side = opts.facingRight ? 1 : -1;

  // Drop physics completes in ~0.42s, just before the body finishes collapsing (~0.66s)
  const fallFrac = Math.min(1, t / 0.24);
  const slideFrac = Math.min(1, t / 0.42);
  const slideEase = 1 - (1 - slideFrac) * (1 - slideFrac);
  const bounce =
    t > 0.24 && t < 0.42
      ? Math.sin(((t - 0.24) / 0.18) * Math.PI) * 5.5
      : 0;

  const startX = opts.x + side * 12;
  const startY = opts.y - 24;
  const floorY = opts.y + 5;
  const wx = startX + side * 16 * slideEase;
  const wy = startY + (floorY - startY) * (fallFrac * fallFrac) - bounce;
  const shadowScale = 0.45 + 0.55 * fallFrac;
  const rot = side * (0.18 + 0.22 * (1 - fallFrac));

  ctx.save();
  ctx.fillStyle = `rgba(0, 0, 0, ${0.22 + 0.28 * fallFrac})`;
  ctx.beginPath();
  ctx.ellipse(
    wx,
    floorY + 2,
    spec.displayW * 0.42 * shadowScale,
    3.2 * shadowScale,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  ctx.translate(wx, wy);
  ctx.rotate(rot);
  if (!opts.facingRight) {
    ctx.scale(-1, 1);
  }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    wepAtlas,
    spec.atlasRect.x,
    spec.atlasRect.y,
    spec.atlasRect.w,
    spec.atlasRect.h,
    -spec.displayW * 0.5,
    -spec.displayH * 0.5,
    spec.displayW,
    spec.displayH,
  );
  ctx.restore();
  return true;
}
