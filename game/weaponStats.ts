import {EquippedWeapon, WeaponItemId} from './types';

export type WeaponDamageClass =
  | 'MELEE_BLADE'
  | 'MELEE_SHOCK'
  | 'MELEE_PLASMA'
  | 'LIGHT_9MM'
  | 'HEAVY_38_AP'
  | 'CRYO_ENERGY'
  | 'BUCKSHOT'
  | 'HEAVY_ORDNANCE'
  | 'CRYO_HEAVY'
  | 'EXPLOSIVE'
  | 'CRYO_EXPLOSIVE';

export interface WeaponStatProfile {
  weaponId: EquippedWeapon;
  displayName: string;
  damageClass: WeaponDamageClass;
  baseDamage: number;
  headCritMult: number;
  limbCrippleMult: number;
  armorPenetration: number;
  stealthBackstabMult?: number;
  shockStunSec?: number;
  stunFollowupBonus?: number;
  armorShatterMult?: number;
  splashRadiusPx?: number;
  coneRangePx?: number;
  shatterMult?: number;
  neutralizesAcidPools?: boolean;
  vatsAccuracyBonus?: number;
  pelletCount?: number;
  maxRange?: number;
  sharpFalloff?: boolean;
  cryoSlowRatio?: number;
  cryoSlowDurationSec?: number;
  chillPerHit?: number;
  fireCooldown: number;
  baseReloadSec: number;
  maxMag: number;
  isMelee: boolean;
  breaksArmor?: boolean;
  piercing?: boolean;
  isAutomatic?: boolean;
  traitTag: string;
  summaryTag: string;
}

export interface ThrowableStatProfile {
  itemId: 'frag_grenade' | 'cryo_canister';
  displayName: string;
  damageClass: WeaponDamageClass;
  baseDamage: number;
  splashRadiusPx: number;
  armorShatterMult?: number;
  cryoSlowRatio?: number;
  cryoSlowDurationSec?: number;
  chillPerHit?: number;
  neutralizesAcidPools?: boolean;
  traitTag: string;
  summaryTag: string;
}

export const WEAPON_STAT_PROFILES: Record<WeaponItemId, WeaponStatProfile> = {
  combat_knife: {
    weaponId: 'combat_knife',
    displayName: 'Tactical Combat Knife',
    damageClass: 'MELEE_BLADE',
    baseDamage: 30,
    headCritMult: 1.8,
    stealthBackstabMult: 2.6,
    limbCrippleMult: 1.25,
    armorPenetration: 0.25,
    fireCooldown: 0.30,
    baseReloadSec: 0,
    maxMag: 0,
    maxRange: 72,
    isMelee: true,
    traitTag: '1.8x CRIT • 2.6x BACKSTAB',
    summaryTag: 'MELEE_BLADE • 30 DMG • 2.6x BACKSTAB',
  },
  stun_baton: {
    weaponId: 'stun_baton',
    displayName: 'High-Voltage Stun Baton',
    damageClass: 'MELEE_SHOCK',
    baseDamage: 26,
    headCritMult: 1.5,
    stealthBackstabMult: 1.8,
    shockStunSec: 1.6,
    stunFollowupBonus: 0.25,
    limbCrippleMult: 1.45,
    armorPenetration: 0.35,
    fireCooldown: 0.32,
    baseReloadSec: 0,
    maxMag: 0,
    maxRange: 76,
    isMelee: true,
    traitTag: '1.6s STUN • +25% STUN VULN',
    summaryTag: 'MELEE_SHOCK • 26 DMG • 1.6s STUN',
  },
  overcharged_baton: {
    weaponId: 'overcharged_baton',
    displayName: 'Overcharged Stun Baton',
    damageClass: 'MELEE_SHOCK',
    baseDamage: 34,
    headCritMult: 1.6,
    stealthBackstabMult: 1.9,
    shockStunSec: 2.0,
    stunFollowupBonus: 0.25,
    limbCrippleMult: 1.65,
    armorPenetration: 0.65,
    fireCooldown: 0.32,
    baseReloadSec: 0,
    maxMag: 0,
    maxRange: 80,
    isMelee: true,
    breaksArmor: true,
    traitTag: '2.0s STUN • +25% STUN VULN',
    summaryTag: 'MELEE_SHOCK • 34 DMG • +25% STUN VULN',
  },
  vibro_blade: {
    weaponId: 'vibro_blade',
    displayName: 'Enhanced Alloy Cutter',
    damageClass: 'MELEE_PLASMA',
    baseDamage: 44,
    headCritMult: 1.9,
    stealthBackstabMult: 2.6,
    armorPenetration: 0.85,
    limbCrippleMult: 1.7,
    fireCooldown: 0.30,
    baseReloadSec: 0,
    maxMag: 0,
    maxRange: 78,
    isMelee: true,
    breaksArmor: true,
    traitTag: '0.85 AP • 1.7x LIMB SEVER',
    summaryTag: 'MELEE_PLASMA • 44 DMG • 0.85 AP',
  },
  pistol_9mm: {
    weaponId: 'pistol_9mm',
    displayName: '9mm Tactical Pistol',
    damageClass: 'LIGHT_9MM',
    baseDamage: 32,
    maxMag: 15,
    baseReloadSec: 0.78,
    headCritMult: 2.1,
    limbCrippleMult: 1.0,
    armorPenetration: 0.30,
    vatsAccuracyBonus: 0.08,
    fireCooldown: 0.25,
    maxRange: 920,
    isMelee: false,
    traitTag: '15 MAG • 0.78s • 2.1x HEAD',
    summaryTag: 'LIGHT_9MM • 32 DMG • 2.1x HEAD',
  },
  revolver_38: {
    weaponId: 'revolver_38',
    displayName: '.38 Service Revolver',
    damageClass: 'HEAVY_38_AP',
    baseDamage: 48,
    maxMag: 6,
    baseReloadSec: 1.12,
    headCritMult: 2.3,
    limbCrippleMult: 1.35,
    armorPenetration: 0.65,
    vatsAccuracyBonus: 0.06,
    fireCooldown: 0.36,
    maxRange: 920,
    isMelee: false,
    traitTag: '6 MAG • 2.3x HEAD • 0.65 AP',
    summaryTag: 'HEAVY_38_AP • 48 DMG • 0.65 AP',
  },
  rail_pistol: {
    weaponId: 'rail_pistol',
    displayName: 'Prototype Pulse Sidearm',
    damageClass: 'CRYO_ENERGY',
    baseDamage: 42,
    maxMag: 10,
    baseReloadSec: 0.90,
    headCritMult: 2.0,
    limbCrippleMult: 1.25,
    armorPenetration: 0.70,
    cryoSlowRatio: 0.20,
    cryoSlowDurationSec: 2.5,
    chillPerHit: 25,
    vatsAccuracyBonus: 0.08,
    fireCooldown: 0.30,
    maxRange: 900,
    isMelee: false,
    breaksArmor: true,
    piercing: true,
    traitTag: '10 MAG • 20% MICRO-SLOW',
    summaryTag: 'CRYO_ENERGY • 42 DMG • 20% SLOW',
  },
  shotgun_riot: {
    weaponId: 'shotgun_riot',
    displayName: 'Pump-Action Shotgun',
    damageClass: 'BUCKSHOT',
    baseDamage: 80,
    pelletCount: 5,
    maxMag: 6,
    baseReloadSec: 1.35,
    headCritMult: 1.55,
    limbCrippleMult: 2.2,
    maxRange: 390,
    sharpFalloff: true,
    armorPenetration: 0.45,
    vatsAccuracyBonus: 0.04,
    fireCooldown: 0.68,
    isMelee: false,
    breaksArmor: true,
    traitTag: '16x5 PELLETS • 2.2x CQB LIMB',
    summaryTag: 'BUCKSHOT • 80 DMG • 2.2x CQB',
  },
  cryo_rifle: {
    weaponId: 'cryo_rifle',
    displayName: 'Cryo-Pulse Rifle',
    damageClass: 'CRYO_ENERGY',
    baseDamage: 54,
    maxMag: 18,
    baseReloadSec: 1.15,
    headCritMult: 1.75,
    limbCrippleMult: 1.25,
    cryoSlowRatio: 0.35,
    cryoSlowDurationSec: 3.0,
    chillPerHit: 42,
    armorPenetration: 0.80,
    vatsAccuracyBonus: 0.06,
    fireCooldown: 0.42,
    maxRange: 880,
    isMelee: false,
    piercing: true,
    traitTag: '18 CELLS • 35% SLOW • 0.80 AP',
    summaryTag: 'CRYO_ENERGY • 54 DMG • 35% SLOW',
  },
  magnum_44: {
    weaponId: 'magnum_44',
    displayName: 'Zero-Tape Heavy Ordnance Rig',
    damageClass: 'HEAVY_ORDNANCE',
    baseDamage: 95,
    maxMag: 4,
    baseReloadSec: 1.65,
    headCritMult: 1.8,
    limbCrippleMult: 1.8,
    armorPenetration: 0.90,
    splashRadiusPx: 98,
    armorShatterMult: 1.5,
    breaksArmor: true,
    vatsAccuracyBonus: 0.06,
    fireCooldown: 0.62,
    maxRange: 860,
    isMelee: false,
    piercing: true,
    traitTag: '2.2m SPLASH • 1.5x SHATTER',
    summaryTag: 'HEAVY_ORDNANCE • 95 SPLASH • 1.5x',
  },
  cryo_heavy_rig: {
    weaponId: 'cryo_heavy_rig',
    displayName: 'Cryo-Heavy Emitter Rig',
    damageClass: 'CRYO_HEAVY',
    baseDamage: 72,
    maxMag: 12,
    baseReloadSec: 1.45,
    headCritMult: 1.65,
    limbCrippleMult: 1.5,
    armorPenetration: 0.85,
    coneRangePx: 135,
    cryoSlowRatio: 0.55,
    cryoSlowDurationSec: 4.0,
    chillPerHit: 68,
    shatterMult: 1.35,
    fireCooldown: 0.48,
    maxRange: 340,
    isMelee: false,
    piercing: true,
    traitTag: '3.0m CONE • 55% FREEZE • 1.35x',
    summaryTag: 'CRYO_HEAVY • 72 CONE • 55% FREEZE',
  },
  smg_compact: {
    weaponId: 'smg_compact',
    displayName: 'Compact Submachine Gun',
    damageClass: 'LIGHT_9MM',
    baseDamage: 22,
    headCritMult: 1.65,
    limbCrippleMult: 0.95,
    armorPenetration: 0.22,
    vatsAccuracyBonus: 0.02,
    fireCooldown: 0.095,
    baseReloadSec: 0.9,
    maxMag: 24,
    isMelee: false,
    isAutomatic: true,
    maxRange: 620,
    traitTag: '24 AUTO • HIGH ROF • CQB SHRED',
    summaryTag: '22 AUTO • HIGH ROF • CQB SHRED',
  },
  smg_infinite: {
    weaponId: 'smg_infinite',
    displayName: 'Infinite-Ammo Tactical SMG',
    damageClass: 'LIGHT_9MM',
    baseDamage: 30,
    headCritMult: 1.75,
    limbCrippleMult: 1.1,
    armorPenetration: 0.38,
    vatsAccuracyBonus: 0.05,
    fireCooldown: 0.085,
    baseReloadSec: 0.62,
    maxMag: 40,
    isMelee: false,
    isAutomatic: true,
    maxRange: 660,
    traitTag: '40 AUTO • INF RESERVE • 38% AP',
    summaryTag: '30 AUTO • INF RESERVE • 38% AP',
  },
  grenade_launcher: {
    weaponId: 'grenade_launcher',
    displayName: 'Rotary Grenade Launcher',
    damageClass: 'HEAVY_ORDNANCE',
    baseDamage: 125,
    headCritMult: 1.35,
    limbCrippleMult: 2.1,
    armorPenetration: 0.85,
    vatsAccuracyBonus: 0.03,
    fireCooldown: 0.85,
    baseReloadSec: 1.35,
    maxMag: 4,
    isMelee: false,
    breaksArmor: true,
    maxRange: 480,
    traitTag: '125 BLAST • 2.1x CRIPPLE • 85% AP',
    summaryTag: '125 BLAST • 2.1x CRIPPLE • 85% AP',
  },
  aegis_disruptor: {
    weaponId: 'aegis_disruptor',
    displayName: 'AEGIS-00 Disruptor',
    damageClass: 'CRYO_ENERGY',
    baseDamage: 340,
    headCritMult: 2.0,
    limbCrippleMult: 2.5,
    armorPenetration: 1.0,
    vatsAccuracyBonus: 0.14,
    shockStunSec: 1.8,
    fireCooldown: 0.46,
    baseReloadSec: 0.65,
    maxMag: 8,
    isMelee: false,
    breaksArmor: true,
    piercing: true,
    maxRange: 520,
    traitTag: '340 WAVE • 100% AP • SHOCK',
    summaryTag: '340 WAVE • 100% AP • SHOCK',
  },
};

export const THROWABLE_STAT_PROFILES: Record<
  'frag_grenade' | 'cryo_canister',
  ThrowableStatProfile
> = {
  frag_grenade: {
    itemId: 'frag_grenade',
    displayName: 'M67 Shrapnel Grenade',
    damageClass: 'EXPLOSIVE',
    baseDamage: 135,
    splashRadiusPx: 145,
    armorShatterMult: 1.5,
    traitTag: '3.2m AoE • 1.5x SHRED',
    summaryTag: 'EXPLOSIVE • 135 AoE • 1.5x SHRED',
  },
  cryo_canister: {
    itemId: 'cryo_canister',
    displayName: 'Cryo-Freeze Canister',
    damageClass: 'CRYO_EXPLOSIVE',
    baseDamage: 85,
    splashRadiusPx: 162,
    cryoSlowRatio: 0.60,
    cryoSlowDurationSec: 4.5,
    chillPerHit: 90,
    neutralizesAcidPools: true,
    traitTag: '3.6m FREEZE • CLEARS ACID',
    summaryTag: 'CRYO_EXPLOSIVE • 85 AoE • 60% FREEZE',
  },
};

const UNARMED_PROFILE: WeaponStatProfile = {
  weaponId: 'unarmed',
  displayName: 'Unarmed Strike',
  damageClass: 'MELEE_BLADE',
  baseDamage: 8,
  headCritMult: 1.35,
  limbCrippleMult: 0.75,
  armorPenetration: 0.05,
  fireCooldown: 0.42,
  baseReloadSec: 0,
  maxMag: 0,
  isMelee: true,
  traitTag: '8 DMG • UNARMED',
  summaryTag: '8 DMG • UNARMED',
};

export function getWeaponStatProfile(
  weaponId: EquippedWeapon,
): WeaponStatProfile {
  if (weaponId === 'unarmed') return UNARMED_PROFILE;
  return WEAPON_STAT_PROFILES[weaponId] ?? UNARMED_PROFILE;
}

/**
 * Evaluates sharp CQB distance falloff for weapons flagged with `sharpFalloff`
 * (e.g. Pump-Action Shotgun: <160px = 1.0x, 160-280px = 0.68x, >280px = 0.38x).
 */
export function computeWeaponRangeFalloffMult(
  profile: WeaponStatProfile,
  distPx: number,
): number {
  if (!profile.sharpFalloff) return 1.0;
  if (distPx < 160) return 1.0;
  if (distPx <= 280) return 0.68;
  return 0.38;
}
