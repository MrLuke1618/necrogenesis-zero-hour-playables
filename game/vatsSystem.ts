import {clamp} from '../utils/helper';
import {
  EnemyVariant,
  computeDamageResistanceMultiplier,
} from './enemyStats';
import {Segment2D, castSingleRay, inferOctagonalChamfer} from './raycast';
import {
  BioHuskEntity,
  BreakableCrate,
  EnemyVariantId,
  EquippedWeapon,
  LimbZoneHealth,
  RectObstacle,
  RoomId,
  VatsLimbZone,
} from './types';
import {WeaponStatProfile, getWeaponStatProfile} from './weaponStats';

export interface VatsZoneSpec {
  zone: VatsLimbZone;
  label: string;
  shortLabel: string;
  color: string;
  effectTag: string;
  minBaseHit: number;
  maxBaseHit: number;
}

export const VATS_ZONE_ORDER: readonly VatsLimbZone[] = [
  'HEAD',
  'TORSO',
  'ARMS',
  'LEGS',
];

export const VATS_ZONES: readonly VatsZoneSpec[] = [
  {
    zone: 'HEAD',
    label: 'HEAD / SENSOR CORE',
    shortLabel: 'HEAD',
    color: '#EF4444',
    effectTag: 'CRIT DMG • 1.15s DAZE',
    minBaseHit: 0.55,
    maxBaseHit: 0.75,
  },
  {
    zone: 'TORSO',
    label: 'TORSO / CARAPACE',
    shortLabel: 'TORSO',
    color: '#22D3EE',
    effectTag: '100% CQB • RELIABLE',
    minBaseHit: 0.85,
    maxBaseHit: 0.95,
  },
  {
    zone: 'ARMS',
    label: 'ARMS / CLAWS',
    shortLabel: 'ARMS',
    color: '#F59E0B',
    effectTag: '-45% ATK DMG • CANCEL',
    minBaseHit: 0.7,
    maxBaseHit: 0.85,
  },
  {
    zone: 'LEGS',
    label: 'LEGS / LOCOMOTION',
    shortLabel: 'LEGS',
    color: '#F59E0B',
    effectTag: '-50% SPEED • CRIPPLE',
    minBaseHit: 0.7,
    maxBaseHit: 0.85,
  },
];

export const VATS_ZONE_MAP: Record<VatsLimbZone, VatsZoneSpec> = {
  HEAD: VATS_ZONES[0],
  TORSO: VATS_ZONES[1],
  ARMS: VATS_ZONES[2],
  LEGS: VATS_ZONES[3],
};

/**
 * Computes V.A.T.S. hit probability in `[0, 1]` for a target zone:
 * - `HEAD`: 55%–75% based on distance + weapon `vatsAccuracyBonus`
 * - `TORSO`: 85%–95% (`100%` / zero miss risk at close range `<= 135px`)
 * - `ARMS`: 70%–85% + weapon `vatsAccuracyBonus`
 * - `LEGS`: 70%–85% + weapon `vatsAccuracyBonus`
 */
export function computeVatsZoneHitChance(
  zone: VatsLimbZone,
  distPx: number,
  weaponId: EquippedWeapon,
  isFocusing: boolean,
  hasLos: boolean,
): number {
  if (!hasLos) return 0;

  const profile = getWeaponStatProfile(weaponId);
  const accBonus = (profile.vatsAccuracyBonus ?? 0) + (isFocusing ? 0.06 : 0);
  const distT = clamp((distPx - 120) / 360, 0, 1);

  if (zone === 'TORSO') {
    if (distPx <= 135) return 1.0;
    const base = 0.95 - distT * 0.1 + accBonus * 0.5;
    return clamp(base, 0.78, 1.0);
  }

  if (zone === 'HEAD') {
    const base = 0.75 - distT * 0.2 + accBonus;
    return clamp(base, 0.45, 0.96);
  }

  // ARMS or LEGS
  const base = 0.85 - distT * 0.15 + accBonus;
  return clamp(base, 0.58, 0.97);
}

export interface VatsZoneDamageResolution {
  zone: VatsLimbZone;
  finalDamage: number;
  zoneMultiplier: number;
  armorMultiplier: number;
  isCrit: boolean;
  newlyCrippledArm: boolean;
  newlyCrippledLeg: boolean;
  appliedHeadDaze: boolean;
  cancelledWindup: boolean;
  calloutLabel?: string;
}

function ensureLimbZoneHealth(target: BioHuskEntity): LimbZoneHealth {
  if (target.limbZoneHealth) return target.limbZoneHealth;
  const maxHp = Math.max(1, target.maxHp || 100);
  const limbCap = clamp(Math.round(maxHp * 0.3), 22, 68);
  const created: LimbZoneHealth = {
    head: clamp(Math.round(maxHp * 0.42), 28, 95),
    torso: Math.round(maxHp * 0.85),
    arms: limbCap,
    legs: limbCap,
  };
  target.limbZoneHealth = created;
  return created;
}

/**
 * Resolves V.A.T.S. (and skilled manual offset) zone multipliers, armor penetration,
 * and limb cripple / head daze side effects against `target`.
 */
export interface VatsTargetMatchupBadge {
  kind: 'WEAK' | 'RESIST' | 'NEUTRAL';
  label: string;
  color: string;
}

export function getVatsTargetMatchupBadge(
  variant: EnemyVariant | EnemyVariantId | undefined,
  weaponId: EquippedWeapon,
  zone?: VatsLimbZone | null,
  isStunned?: boolean,
): VatsTargetMatchupBadge {
  const profile = getWeaponStatProfile(weaponId);
  const res = computeDamageResistanceMultiplier({
    variant: variant ?? 'husk',
    damageClass: profile.damageClass,
    limbZone: zone,
    isStunned: Boolean(isStunned),
  });
  const pctDelta = Math.round((res.multiplier - 1) * 100);
  if (res.feedbackKind === 'WEAKNESS' && pctDelta > 0) {
    return {
      kind: 'WEAK',
      label: `WEAK • +${pctDelta}%`,
      color: isStunned || pctDelta >= 40 ? '#FACC15' : '#22D3EE',
    };
  }
  if (res.feedbackKind === 'RESIST' && pctDelta < 0) {
    return {
      kind: 'RESIST',
      label: `RESIST • ${pctDelta}%`,
      color: '#94A3B8',
    };
  }
  return {
    kind: 'NEUTRAL',
    label: 'NEUTRAL',
    color: '#CBD5E1',
  };
}

export function resolveVatsZoneDamage(
  zone: VatsLimbZone,
  baseDamage: number,
  weaponProfile: WeaponStatProfile,
  target: BioHuskEntity,
  opts?: {
    isFocusing?: boolean;
    isStaggered?: boolean;
    mutateTarget?: boolean;
  },
): VatsZoneDamageResolution {
  const mutate = opts?.mutateTarget !== false;
  const isFocusing = Boolean(opts?.isFocusing);
  const isStaggered = Boolean(opts?.isStaggered);
  const isStunned = (target.shockedTimer ?? 0) > 0;
  const isChilledOrFrozen =
    (target.chilledTimer ?? 0) > 0 || (target.frozenTimer ?? 0) > 0;

  const resistanceRes = computeDamageResistanceMultiplier({
    variant: target.variant ?? 'husk',
    damageClass: weaponProfile.damageClass,
    limbZone: zone,
    isStunned,
    isChilledOrFrozen,
    shatterMult: weaponProfile.shatterMult,
  });

  let armorMultiplier = resistanceRes.multiplier;
  if (
    target.variant === 'armored_riot_husk' &&
    target.armorBroken &&
    resistanceRes.classMult < 1.0
  ) {
    armorMultiplier =
      1.0 *
      (isStunned ? 1.25 : 1.0) *
      (isChilledOrFrozen &&
      weaponProfile.shatterMult &&
      weaponProfile.shatterMult > 1
        ? weaponProfile.shatterMult
        : 1.0);
  }

  let zoneMultiplier = 1.0;
  let isCrit = false;
  let newlyCrippledArm = false;
  let newlyCrippledLeg = false;
  let appliedHeadDaze = false;
  let cancelledWindup = false;
  let calloutLabel: string | undefined;

  if (zone === 'HEAD') {
    zoneMultiplier = weaponProfile.headCritMult;
    isCrit = true;
    appliedHeadDaze = true;
    calloutLabel = 'HEAD CRIT';
  } else if (zone === 'TORSO') {
    zoneMultiplier = 1.0;
    calloutLabel =
      armorMultiplier < 0.85 ? 'CARAPACE HIT' : undefined;
  } else {
    zoneMultiplier = 0.85;
  }

  const finalDamage = Math.max(
    1,
    Math.round(baseDamage * zoneMultiplier * armorMultiplier),
  );

  if (!mutate) {
    return {
      zone,
      finalDamage,
      zoneMultiplier,
      armorMultiplier,
      isCrit,
      newlyCrippledArm: false,
      newlyCrippledLeg: false,
      appliedHeadDaze,
      cancelledWindup: false,
      calloutLabel,
    };
  }

  const limbHealth = ensureLimbZoneHealth(target);
  const focusLimbMult = isFocusing ? 1.35 : 1.0;
  const staggerLimbMult = isStaggered ? 1.25 : 1.0;
  const limbImpact =
    finalDamage *
    Math.max(0.5, weaponProfile.limbCrippleMult) *
    focusLimbMult *
    staggerLimbMult;

  if (zone === 'HEAD') {
    limbHealth.head = Math.max(0, limbHealth.head - finalDamage);
    if (target.state !== 'DEAD' && target.state !== 'DOWNED_KNEE') {
      target.headDazedTimer = Math.max(target.headDazedTimer ?? 0, 1.15);
      if (
        target.state === 'WINDUP' ||
        target.state === 'SPIT_WINDUP' ||
        target.state === 'LUNGE'
      ) {
        target.windupDuration = undefined;
        target.windupTargetX = undefined;
        target.windupTargetY = undefined;
        cancelledWindup = true;
      }
      target.state = 'STAGGER';
      target.stateTimer = Math.max(target.stateTimer ?? 0, 0.55);
    }
  } else if (zone === 'TORSO') {
    limbHealth.torso = Math.max(0, limbHealth.torso - finalDamage);
  } else if (zone === 'ARMS') {
    limbHealth.arms = Math.max(0, limbHealth.arms - limbImpact);
    if (
      !target.armCrippled &&
      (limbHealth.arms <= 0 ||
        isFocusing ||
        isStaggered ||
        weaponProfile.limbCrippleMult >= 1.35 ||
        weaponProfile.baseDamage >= 45)
    ) {
      limbHealth.arms = 0;
      target.armCrippled = true;
      newlyCrippledArm = true;
      calloutLabel = 'ARMS CRIPPLED';
      if (
        target.state === 'WINDUP' ||
        target.state === 'SPIT_WINDUP' ||
        target.state === 'LUNGE'
      ) {
        target.windupDuration = undefined;
        target.windupTargetX = undefined;
        target.windupTargetY = undefined;
        cancelledWindup = true;
        target.state = 'STAGGER';
        target.stateTimer = Math.max(target.stateTimer ?? 0, 0.55);
      }
    }
  } else if (zone === 'LEGS') {
    limbHealth.legs = Math.max(0, limbHealth.legs - limbImpact);
    if (
      !target.legCrippled &&
      (limbHealth.legs <= 0 ||
        isFocusing ||
        isStaggered ||
        weaponProfile.limbCrippleMult >= 1.35 ||
        weaponProfile.baseDamage >= 45)
    ) {
      limbHealth.legs = 0;
      target.legCrippled = true;
      newlyCrippledLeg = true;
      calloutLabel = 'LEGS CRIPPLED';
    }
  }

  return {
    zone,
    finalDamage,
    zoneMultiplier,
    armorMultiplier,
    isCrit,
    newlyCrippledArm,
    newlyCrippledLeg,
    appliedHeadDaze,
    cancelledWindup,
    calloutLabel,
  };
}

/**
 * Inspects vertical & lateral offset of the player's manual aim cursor / ray
 * relative to the enemy's upright 2.5D standee foot anchor `(enemyX, enemyY)`:
 * - Upper head band -> `'HEAD'`
 * - Mid chest center -> `'TORSO'`
 * - Mid chest lateral flanks -> `'ARMS'`
 * - Lower legs band -> `'LEGS'`
 */
export function detectManualAimZone(
  aimWorldX: number,
  aimWorldY: number,
  enemyX: number,
  enemyY: number,
  enemyScale = 1,
): VatsLimbZone {
  const s = Math.max(0.4, enemyScale);
  const heightAboveFeet = enemyY - aimWorldY;
  const lateralOffset = Math.abs(aimWorldX - enemyX);

  if (heightAboveFeet >= 48 * s) {
    return 'HEAD';
  }
  if (heightAboveFeet <= 22 * s) {
    return 'LEGS';
  }
  if (lateralOffset >= 15 * s) {
    return 'ARMS';
  }
  return 'TORSO';
}

export interface VatsTargetCandidate {
  enemy: BioHuskEntity;
  distance: number;
  angle: number;
  hasLos: boolean;
}

function buildLocalWallSegments(
  walls: RectObstacle[],
  crates: BreakableCrate[] = [],
  roomId?: RoomId,
): Segment2D[] {
  const segs: Segment2D[] = [];
  for (let i = 0; i < walls.length; i++) {
    const obs = walls[i];
    if (!obs.blocksLight) continue;
    const {x, y, w, h} = obs;
    if (obs.kind === 'octagonal_corner') {
      const chamfer = inferOctagonalChamfer(obs);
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
      segs.push(
        {x1: ax, y1: ay, x2: bx, y2: by},
        {x1: bx, y1: by, x2: cx, y2: cy},
        {x1: cx, y1: cy, x2: ax, y2: ay},
      );
      continue;
    }
    segs.push(
      {x1: x, y1: y, x2: x + w, y2: y},
      {x1: x + w, y1: y, x2: x + w, y2: y + h},
      {x1: x + w, y1: y + h, x2: x, y2: y + h},
      {x1: x, y1: y + h, x2: x, y2: y},
    );
  }
  for (let i = 0; i < crates.length; i++) {
    const c = crates[i];
    if (c.broken || (roomId && c.roomId !== roomId)) continue;
    segs.push(
      {x1: c.x, y1: c.y, x2: c.x + c.w, y2: c.y},
      {x1: c.x + c.w, y1: c.y, x2: c.x + c.w, y2: c.y + c.h},
      {x1: c.x + c.w, y1: c.y + c.h, x2: c.x, y2: c.y + c.h},
      {x1: c.x, y1: c.y + c.h, x2: c.x, y2: c.y},
    );
  }
  return segs;
}

/**
 * Finds all living enemies within `maxRange` that have clear line-of-sight from
 * `(playerX, playerY)`, sorted ascending by distance (closest target first).
 */
export function findVatsTargetsInLos(
  playerX: number,
  playerY: number,
  enemies: BioHuskEntity[],
  walls: RectObstacle[],
  maxRange = 640,
  opts?: {
    roomId?: RoomId;
    crates?: BreakableCrate[];
    ngPlusEscalationActive?: boolean;
  },
): VatsTargetCandidate[] {
  const segs = buildLocalWallSegments(walls, opts?.crates, opts?.roomId);
  const segCount = segs.length;
  const results: VatsTargetCandidate[] = [];

  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (opts?.roomId && e.roomId !== opts.roomId) continue;
    if (e.ngPlusExtra && !opts?.ngPlusEscalationActive) continue;
    if (e.state === 'DEAD' || e.state === 'DOWNED_KNEE') continue;

    const dx = e.x - playerX;
    const dy = e.y - playerY;
    const distance = Math.hypot(dx, dy);
    if (distance > maxRange) continue;

    const angle = Math.atan2(dy, dx);
    const clearDist =
      distance <= 12
        ? distance
        : castSingleRay(playerX, playerY, angle, distance, segs, segCount);
    const hasLos = clearDist >= distance - 14;
    if (!hasLos) continue;

    results.push({
      enemy: e,
      distance,
      angle,
      hasLos,
    });
  }

  results.sort((a, b) => a.distance - b.distance);
  return results;
}

export interface ScreenBox {
  x: number;
  y: number;
  w: number;
  h: number;
  centerX: number;
  centerY: number;
  calloutX: number;
  calloutY: number;
  calloutW: number;
  calloutH: number;
}

export interface EnemyLimbScreenBoxes {
  bounds: {x: number; y: number; w: number; h: number};
  zones: Record<VatsLimbZone, ScreenBox>;
}

/**
 * Computes screen-space wire-reticle boxes and non-overlapping clickable
 * 4-zone callout rows anchored around an enemy standee at `(screenX, screenY)`.
 */
export function getEnemyLimbScreenBoxes(
  screenX: number,
  screenY: number,
  drawSize = 84,
  zoom = 1,
): EnemyLimbScreenBoxes {
  const safeZoom = Math.max(0.25, zoom);
  const pixelSize = Math.max(24, drawSize * safeZoom);
  const charH = pixelSize * 0.78;
  const charW = pixelSize * 0.44;

  const topY = screenY - charH;
  const calloutW = 168;
  const calloutH = 26;
  const rowGap = Math.max(28, Math.round(charH * 0.25));
  const calloutX = screenX + charW * 0.72 + 12;
  const stackStartY = topY + Math.max(0, (charH - rowGap * 4) * 0.5);

  const headW = charW * 0.56;
  const headH = charH * 0.24;
  const headY = screenY - charH * 0.98;

  const torsoW = charW * 0.64;
  const torsoH = charH * 0.3;
  const torsoY = screenY - charH * 0.72;

  const armsW = charW * 0.96;
  const armsH = charH * 0.32;
  const armsY = screenY - charH * 0.7;

  const legsW = charW * 0.62;
  const legsH = charH * 0.36;
  const legsY = screenY - charH * 0.38;

  return {
    bounds: {
      x: screenX - charW * 0.5,
      y: topY,
      w: charW,
      h: charH,
    },
    zones: {
      HEAD: {
        x: screenX - headW * 0.5,
        y: headY,
        w: headW,
        h: headH,
        centerX: screenX,
        centerY: headY + headH * 0.5,
        calloutX,
        calloutY: stackStartY,
        calloutW,
        calloutH,
      },
      TORSO: {
        x: screenX - torsoW * 0.5,
        y: torsoY,
        w: torsoW,
        h: torsoH,
        centerX: screenX,
        centerY: torsoY + torsoH * 0.5,
        calloutX,
        calloutY: stackStartY + rowGap,
        calloutW,
        calloutH,
      },
      ARMS: {
        x: screenX - armsW * 0.5,
        y: armsY,
        w: armsW,
        h: armsH,
        centerX: screenX + armsW * 0.34,
        centerY: armsY + armsH * 0.5,
        calloutX,
        calloutY: stackStartY + rowGap * 2,
        calloutW,
        calloutH,
      },
      LEGS: {
        x: screenX - legsW * 0.5,
        y: legsY,
        w: legsW,
        h: legsH,
        centerX: screenX,
        centerY: legsY + legsH * 0.5,
        calloutX,
        calloutY: stackStartY + rowGap * 3,
        calloutW,
        calloutH,
      },
    },
  };
}
