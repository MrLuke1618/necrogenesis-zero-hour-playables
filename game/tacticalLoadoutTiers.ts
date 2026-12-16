import {isDevSandboxRoom} from './devSandbox';
import {DIFFICULTY_SPECS} from './difficulty';
import {WEAPON_STAT_PROFILES} from './weaponStats';
import {
  BioHuskEntity,
  BreakableCrate,
  DifficultyId,
  FloorId,
  ItemId,
  OperativeId,
  OutfitId,
  RoomId,
  WorldPickup,
} from './types';

export interface TacticalLoadoutTier {
  id: OutfitId;
  tierNumber: 1 | 2 | 3 | 4 | 5;
  operativeId: OperativeId;
  tierCode: string;
  tierTitle: string;
  opticsLabel: string;
  flashlightRgb: string;
  flashlightGlowHex: string;
  flashlightRangeMult: number;
  flashlightSpreadMult: number;
  laserHex: string;
  laserCoreHex: string;
  laserDotHex: string;
  flameColor?: string;
  flameCoreHex?: string;
  flameRgb?: string;
  lightRadiusMult?: number;
  uvHazardReveal?: boolean;
  shockStunMult?: number;
  startingGearName: string;
  startingGearItemId: ItemId;
  utilityPerkLabel: string;
  unlockChallenge: string;
  recoilSpreadMult: number;
  hazardSlowImmune: boolean;
  sprintNoiseMult: number;
  heavyToolDamageMult: number;
  hasCommendationBadge: boolean;
}

export const TACTICAL_LOADOUT_TIERS: Record<
  OutfitId,
  Record<OperativeId, TacticalLoadoutTier>
> = {
  standard_issue: {
    vance: {
      id: 'standard_issue',
      tierNumber: 1,
      operativeId: 'vance',
      tierCode: 'M-01',
      tierTitle: 'AEGIS STANDARD ISSUE',
      opticsLabel: 'Clinical White LED & Red Laser',
      flashlightRgb: '248, 250, 252',
      flashlightGlowHex: '#FFF6D6',
      flashlightRangeMult: 1.0,
      flashlightSpreadMult: 1.0,
      laserHex: '#EF4444',
      laserCoreHex: '#FCA5A5',
      laserDotHex: '#EF4444',
      startingGearName: 'Tactical Flashlight & Kevlar Kit',
      startingGearItemId: 'tactical_flashlight',
      utilityPerkLabel: '+15% Damage Mitigation • +10% Stamina Recovery',
      unlockChallenge: 'Unlocked by Default',
      recoilSpreadMult: 1.0,
      hazardSlowImmune: false,
      sprintNoiseMult: 1.0,
      heavyToolDamageMult: 1.0,
      hasCommendationBadge: false,
    },
    elena: {
      id: 'standard_issue',
      tierNumber: 1,
      operativeId: 'elena',
      tierCode: 'E-01',
      tierTitle: 'AE-09 STANDARD BRASS LIGHTER',
      opticsLabel: 'Warm Amber Kerosene Flame (360° Radial Glow)',
      flashlightRgb: '245, 158, 11',
      flashlightGlowHex: '#F59E0B',
      flashlightRangeMult: 1.0,
      flashlightSpreadMult: 1.0,
      laserHex: '#F59E0B',
      laserCoreHex: '#FEF9C3',
      laserDotHex: '#F59E0B',
      flameColor: '#F59E0B',
      flameCoreHex: '#FEF9C3',
      flameRgb: '245, 158, 11',
      lightRadiusMult: 1.0,
      uvHazardReveal: false,
      shockStunMult: 1.0,
      startingGearName: 'High-Voltage Stun Baton & Bio-Scanner',
      startingGearItemId: 'stun_baton',
      utilityPerkLabel:
        'High-Voltage Stun Baton • +25% Heal Potency • +1 Starting Cryo-Cell',
      unlockChallenge: 'Unlocked by Default',
      recoilSpreadMult: 1.0,
      hazardSlowImmune: false,
      sprintNoiseMult: 1.0,
      heavyToolDamageMult: 1.0,
      hasCommendationBadge: false,
    },
  },
  retro_1998: {
    vance: {
      id: 'retro_1998',
      tierNumber: 2,
      operativeId: 'vance',
      tierCode: 'M-02',
      tierTitle: '1998 RECON OPTICS',
      opticsLabel: 'Warm Amber Halogen & Amber Targeting Beam',
      flashlightRgb: '245, 158, 11',
      flashlightGlowHex: '#F59E0B',
      flashlightRangeMult: 1.05,
      flashlightSpreadMult: 1.0,
      laserHex: '#F59E0B',
      laserCoreHex: '#FDE68A',
      laserDotHex: '#F59E0B',
      startingGearName: 'Stabilized Grip Rig',
      startingGearItemId: 'upgrade_custom_parts',
      utilityPerkLabel:
        '-20% Recoil Spread • +20% Semi-Auto Fire Rate • -25% Reload',
      unlockChallenge: 'Clear Campaign on Standard+',
      recoilSpreadMult: 0.8,
      hazardSlowImmune: false,
      sprintNoiseMult: 1.0,
      heavyToolDamageMult: 1.0,
      hasCommendationBadge: false,
    },
    elena: {
      id: 'retro_1998',
      tierNumber: 2,
      operativeId: 'elena',
      tierCode: 'E-02',
      tierTitle: '1998 HIGH-OUTPUT WICK',
      opticsLabel: 'Bright Golden-Orange Flame (+18% Radial Light Radius)',
      flashlightRgb: '251, 146, 60',
      flashlightGlowHex: '#FB923C',
      flashlightRangeMult: 1.18,
      flashlightSpreadMult: 1.0,
      laserHex: '#FB923C',
      laserCoreHex: '#FFEDD5',
      laserDotHex: '#FB923C',
      flameColor: '#FB923C',
      flameCoreHex: '#FFEDD5',
      flameRgb: '251, 146, 60',
      lightRadiusMult: 1.18,
      uvHazardReveal: false,
      shockStunMult: 1.0,
      startingGearName: 'Stabilized Grip Rig',
      startingGearItemId: 'upgrade_laser_focus',
      utilityPerkLabel:
        '-20% Recoil Spread • +18% Radial Light Radius • +30% .38 Crit DMG',
      unlockChallenge: 'Clear Campaign on Standard+',
      recoilSpreadMult: 0.8,
      hazardSlowImmune: false,
      sprintNoiseMult: 1.0,
      heavyToolDamageMult: 1.0,
      hasCommendationBadge: false,
    },
  },
  sealed_hazmat: {
    vance: {
      id: 'sealed_hazmat',
      tierNumber: 3,
      operativeId: 'vance',
      tierCode: 'M-03',
      tierTitle: 'B2 CRYO-HAZARD RIG',
      opticsLabel: 'Cryo-Cyan Beam & Ice-Blue Targeting Beam',
      flashlightRgb: '34, 211, 238',
      flashlightGlowHex: '#22D3EE',
      flashlightRangeMult: 1.08,
      flashlightSpreadMult: 1.05,
      laserHex: '#38BDF8',
      laserCoreHex: '#BAE6FD',
      laserDotHex: '#38BDF8',
      startingGearName: 'Enhanced Alloy Cutter',
      startingGearItemId: 'vibro_blade',
      utilityPerkLabel:
        'Enhanced Alloy Cutter • 100% Cryo & Hazard Slow Resistance',
      unlockChallenge: 'Clear Campaign on Hardcore+',
      recoilSpreadMult: 1.0,
      hazardSlowImmune: true,
      sprintNoiseMult: 1.0,
      heavyToolDamageMult: 1.0,
      hasCommendationBadge: false,
    },
    elena: {
      id: 'sealed_hazmat',
      tierNumber: 3,
      operativeId: 'elena',
      tierCode: 'E-03',
      tierTitle: 'B2 BLUE-FLAME ETHANOL BURNER',
      opticsLabel: 'Cryo-Cyan Chemical Flame (+12% Radial Light Radius)',
      flashlightRgb: '34, 211, 238',
      flashlightGlowHex: '#22D3EE',
      flashlightRangeMult: 1.12,
      flashlightSpreadMult: 1.05,
      laserHex: '#22D3EE',
      laserCoreHex: '#ECFEFF',
      laserDotHex: '#22D3EE',
      flameColor: '#22D3EE',
      flameCoreHex: '#ECFEFF',
      flameRgb: '34, 211, 238',
      lightRadiusMult: 1.12,
      uvHazardReveal: false,
      shockStunMult: 1.25,
      startingGearName: 'Overcharged Stun Baton',
      startingGearItemId: 'overcharged_baton',
      utilityPerkLabel:
        'Overcharged Stun Baton (+25% Shock Stun Duration) • 100% Cryo & Hazard Slow Resistance',
      unlockChallenge: 'Clear Campaign on Hardcore+',
      recoilSpreadMult: 1.0,
      hazardSlowImmune: true,
      sprintNoiseMult: 1.0,
      heavyToolDamageMult: 1.0,
      hasCommendationBadge: false,
    },
  },
  shadow_spec_ops: {
    vance: {
      id: 'shadow_spec_ops',
      tierNumber: 4,
      operativeId: 'vance',
      tierCode: 'M-04',
      tierTitle: 'NIGHT-OPS SPEC-OPS RIG',
      opticsLabel: 'Ultraviolet Indigo Tactical Beam & Cyan Laser',
      flashlightRgb: '129, 140, 248',
      flashlightGlowHex: '#818CF8',
      flashlightRangeMult: 1.15,
      flashlightSpreadMult: 1.1,
      laserHex: '#22D3EE',
      laserCoreHex: '#A5F3FC',
      laserDotHex: '#22D3EE',
      startingGearName: 'Prototype Pulse Sidearm',
      startingGearItemId: 'rail_pistol',
      utilityPerkLabel: 'Prototype Pulse Sidearm • -40% Sprint Sound Radius',
      unlockChallenge: 'Clear Nightmare Protocol or S-Rank',
      recoilSpreadMult: 0.9,
      hazardSlowImmune: false,
      sprintNoiseMult: 0.6,
      heavyToolDamageMult: 1.0,
      hasCommendationBadge: false,
    },
    elena: {
      id: 'shadow_spec_ops',
      tierNumber: 4,
      operativeId: 'elena',
      tierCode: 'E-04',
      tierTitle: 'UV BIO-TRACE IGNITER',
      opticsLabel:
        'Ultraviolet Laboratory Flame (UV Bio-Hazard & Trap Reveal)',
      flashlightRgb: '167, 139, 250',
      flashlightGlowHex: '#A78BFA',
      flashlightRangeMult: 1.15,
      flashlightSpreadMult: 1.1,
      laserHex: '#A78BFA',
      laserCoreHex: '#F3E8FF',
      laserDotHex: '#A78BFA',
      flameColor: '#A78BFA',
      flameCoreHex: '#F3E8FF',
      flameRgb: '167, 139, 250',
      lightRadiusMult: 1.15,
      uvHazardReveal: true,
      shockStunMult: 1.0,
      startingGearName: 'Prototype Pulse Sidearm',
      startingGearItemId: 'rail_pistol',
      utilityPerkLabel:
        'Prototype Pulse Sidearm • UV Bio-Hazard Reveal • -40% Sprint Sound Radius',
      unlockChallenge: 'Clear Nightmare Protocol or S-Rank',
      recoilSpreadMult: 0.9,
      hazardSlowImmune: false,
      sprintNoiseMult: 0.6,
      heavyToolDamageMult: 1.0,
      hasCommendationBadge: false,
    },
  },
  noir_1920s: {
    vance: {
      id: 'noir_1920s',
      tierNumber: 5,
      operativeId: 'vance',
      tierCode: 'M-05',
      tierTitle: 'ZERO-TAPE IRONMAN RIG',
      opticsLabel: 'High-Output Tungsten Searchlight & Gold-Crimson Laser',
      flashlightRgb: '254, 240, 138',
      flashlightGlowHex: '#FFFBEB',
      flashlightRangeMult: 1.25,
      flashlightSpreadMult: 1.18,
      laserHex: '#F59E0B',
      laserCoreHex: '#FEF08A',
      laserDotHex: '#EF4444',
      startingGearName: '0-Save Commendation & Heavy Ordnance Rig',
      startingGearItemId: 'magnum_44',
      utilityPerkLabel:
        '+25% Heavy Tool Effectiveness • 0-Save Commendation Badge',
      unlockChallenge: 'Clear Any Run Using 0 CRT Save Disks',
      recoilSpreadMult: 0.9,
      hazardSlowImmune: false,
      sprintNoiseMult: 1.0,
      heavyToolDamageMult: 1.25,
      hasCommendationBadge: true,
    },
    elena: {
      id: 'noir_1920s',
      tierNumber: 5,
      operativeId: 'elena',
      tierCode: 'E-05',
      tierTitle: 'ZERO-TAPE ETERNAL PILOT FLAME',
      opticsLabel: 'White-Gold Laboratory Torch Flame (+24% Radial Light Radius)',
      flashlightRgb: '254, 240, 138',
      flashlightGlowHex: '#FEF08A',
      flashlightRangeMult: 1.24,
      flashlightSpreadMult: 1.18,
      laserHex: '#FEF08A',
      laserCoreHex: '#FFFFFF',
      laserDotHex: '#F59E0B',
      flameColor: '#FEF08A',
      flameCoreHex: '#FFFFFF',
      flameRgb: '254, 240, 138',
      lightRadiusMult: 1.24,
      uvHazardReveal: false,
      shockStunMult: 1.0,
      startingGearName: '0-Save Commendation & Cryo-Heavy Emitter Rig',
      startingGearItemId: 'cryo_heavy_rig',
      utilityPerkLabel:
        '+25% Heavy Tool Effectiveness • +24% Light Radius • 0-Save Commendation Badge',
      unlockChallenge: 'Clear Any Run Using 0 CRT Save Disks',
      recoilSpreadMult: 0.9,
      hazardSlowImmune: false,
      sprintNoiseMult: 1.0,
      heavyToolDamageMult: 1.25,
      hasCommendationBadge: true,
    },
  },
};

export function getTacticalLoadoutTier(
  outfitId: OutfitId = 'standard_issue',
  operativeId: OperativeId = 'vance',
): TacticalLoadoutTier {
  const tierGroup =
    TACTICAL_LOADOUT_TIERS[outfitId] ?? TACTICAL_LOADOUT_TIERS.standard_issue;
  return tierGroup[operativeId] ?? tierGroup.vance;
}

// ============================================================================
// DR. ELENA ROSTOVA TIGHT-AMMO STUN BATON ECONOMY & >= 110% ZONE SOLVABILITY
// ============================================================================
export type CampaignSectorZone = '1F' | 'B1' | 'B2';

const ELENA_REVOLVER_BASE_DMG = WEAPON_STAT_PROFILES.revolver_38.baseDamage; // 48

export const ELENA_REVOLVER_FOCUS_DMG = 58; // Focused .38 shot calibration (48 Base DMG)

const ELENA_ARCHETYPE_BASE_HP: Record<string, number> = {
  husk: 145,
  blind_crawler: 185,
  acid_spitter: 220,
  armored_riot_husk: 280,
  bio_warden: 520,
};

const ELENA_DIFFICULTY_HP_MULT: Record<DifficultyId, number> = {
  standard: 1.0,
  hardcore: 1.25,
  nightmare: 1.5,
};

export const ELENA_AMMO_SHOT_WEIGHTS: Partial<Record<ItemId, number>> = {
  ammo_38: 1.0,
  ammo_9mm:
    WEAPON_STAT_PROFILES.pistol_9mm.baseDamage / ELENA_REVOLVER_BASE_DMG, // 32 / 48 = 0.6667 (SMG backup feed)
  ammo_smg:
    WEAPON_STAT_PROFILES.smg_compact.baseDamage / ELENA_REVOLVER_BASE_DMG, // 22 / 48 = 0.4583
  ammo_shotgun:
    WEAPON_STAT_PROFILES.shotgun_riot.baseDamage / ELENA_REVOLVER_BASE_DMG, // 80 / 48 = 1.6667
  ammo_cryo_cell:
    WEAPON_STAT_PROFILES.cryo_rifle.baseDamage / ELENA_REVOLVER_BASE_DMG, // 54 / 48 = 1.125
  ammo_magnum:
    WEAPON_STAT_PROFILES.magnum_44.baseDamage / ELENA_REVOLVER_BASE_DMG, // 95 / 48 = 1.9792
  ammo_acid_rounds:
    WEAPON_STAT_PROFILES.grenade_launcher.baseDamage / ELENA_REVOLVER_BASE_DMG, // 125 / 48 = 2.6042
  ammo_incendiary_rounds:
    WEAPON_STAT_PROFILES.grenade_launcher.baseDamage / ELENA_REVOLVER_BASE_DMG, // 125 / 48 = 2.6042
};

const ELENA_WEAPON_MAG_SHOTS: Partial<Record<ItemId, number>> = {
  cryo_rifle:
    WEAPON_STAT_PROFILES.cryo_rifle.maxMag *
    (WEAPON_STAT_PROFILES.cryo_rifle.baseDamage / ELENA_REVOLVER_BASE_DMG), // 18 * (54 / 48) = 20.25 shots
  cryo_heavy_rig:
    WEAPON_STAT_PROFILES.cryo_heavy_rig.maxMag *
    (WEAPON_STAT_PROFILES.cryo_heavy_rig.baseDamage / ELENA_REVOLVER_BASE_DMG), // 12 * (72 / 48) = 18 shots
  smg_compact:
    WEAPON_STAT_PROFILES.smg_compact.maxMag *
    (WEAPON_STAT_PROFILES.smg_compact.baseDamage / ELENA_REVOLVER_BASE_DMG), // 24 * (22 / 48) = 11 shots
  grenade_launcher:
    WEAPON_STAT_PROFILES.grenade_launcher.maxMag *
    (WEAPON_STAT_PROFILES.grenade_launcher.baseDamage / ELENA_REVOLVER_BASE_DMG), // 4 * (125 / 48) = 10.4167 shots
  shotgun_riot:
    WEAPON_STAT_PROFILES.shotgun_riot.maxMag *
    (WEAPON_STAT_PROFILES.shotgun_riot.baseDamage / ELENA_REVOLVER_BASE_DMG), // 6 * (80 / 48) = 10 shots
};

export function getElenaCampaignZone(
  roomId?: RoomId | string | null,
): CampaignSectorZone | null {
  if (!roomId || roomId === 'sector_00' || isDevSandboxRoom(roomId)) {
    return null;
  }
  if (roomId.startsWith('b1_')) return 'B1';
  if (roomId.startsWith('b2_')) return 'B2';
  return '1F';
}

export function isElenaFirearmAmmoItem(itemId: ItemId): boolean {
  return (ELENA_AMMO_SHOT_WEIGHTS[itemId] ?? 0) > 0;
}

/**
 * Scales Elena's loose room & crate firearm ammo pickups down cleanly to ~50%
 * of Marcus Vance's supply (minimum 1 round when a pickup exists), emphasizing
 * her High-Voltage Stun Baton and [C] Stealth positioning.
 */
export function getElenaScaledPickupQty(
  baseQty: number,
  itemId: ItemId,
  _roomId?: RoomId,
): number {
  if (baseQty <= 0) return 0;
  if (!isElenaFirearmAmmoItem(itemId)) {
    return baseQty;
  }
  return Math.max(1, Math.round(baseQty * 0.63));
}

export interface ElenaZoneSolvabilityReport {
  zone: CampaignSectorZone;
  enemyCount: number;
  requiredShots: number;
  minRequiredWithBuffer: number; // Math.ceil(requiredShots * 1.10)
  startingMagAmmo: number;
  startingReserveAmmo: number;
  zonePickupAmmo: number;
  zoneCrateAmmo: number;
  zoneWeaponMagAmmo: number;
  totalAvailableAmmo: number;
  floorBoostApplied: number;
  ratio: number;
  solvable: boolean;
}

export type ElenaSolvabilityAuditMap = Record<
  CampaignSectorZone,
  ElenaZoneSolvabilityReport
>;

export function computeElenaRequiredShotsByZone(
  husks: BioHuskEntity[],
  difficulty: DifficultyId = 'standard',
): Record<CampaignSectorZone, {enemyCount: number; requiredShots: number}> {
  const dSpec = DIFFICULTY_SPECS[difficulty];
  const zoneHpMult = ELENA_DIFFICULTY_HP_MULT[difficulty] ?? dSpec.enemyHpMult;
  const out: Record<CampaignSectorZone, {enemyCount: number; requiredShots: number}> = {
    '1F': {enemyCount: 0, requiredShots: 0},
    B1: {enemyCount: 0, requiredShots: 0},
    B2: {enemyCount: 0, requiredShots: 0},
  };

  for (let i = 0; i < husks.length; i++) {
    const h = husks[i];
    if (h.ngPlusExtra || h.state === 'DEAD') continue;
    const zone = getElenaCampaignZone(h.roomId);
    if (!zone) continue;
    // B1 Bio-Warden is bullet-immune/environmental collar stun until B2 climax
    if (zone === 'B1' && h.variant === 'bio_warden') continue;
    const archetypeBase = ELENA_ARCHETYPE_BASE_HP[h.variant ?? 'husk'] ?? 145;
    const effectiveHp = Math.max(
      h.hp,
      Math.round(archetypeBase * zoneHpMult),
    );
    out[zone].enemyCount += 1;
    out[zone].requiredShots += Math.ceil(effectiveHp / ELENA_REVOLVER_FOCUS_DMG);
  }

  // Account for zone boss encounters (post-environmental-trap effective HP)
  const goliathPostSteamHp = Math.round(920 * 0.34 * zoneHpMult);
  out.B1.enemyCount += 1;
  out.B1.requiredShots += Math.ceil(goliathPostSteamHp / ELENA_REVOLVER_FOCUS_DMG);

  const hydraPostCryoHp = Math.round(960 * 0.5 * zoneHpMult);
  const apexBaseHp = difficulty === 'nightmare' ? 1480 : 1180;
  const apexPreRailgunHp = Math.round(apexBaseHp * 0.7 * zoneHpMult);
  out.B2.enemyCount += 2;
  out.B2.requiredShots +=
    Math.ceil(hydraPostCryoHp / ELENA_REVOLVER_FOCUS_DMG) +
    Math.ceil(apexPreRailgunHp / ELENA_REVOLVER_FOCUS_DMG);

  return out;
}

/**
 * Pure deterministic zone-solvability audit & calibrated floor enforcer for Dr. Elena Rostova.
 * Sums starting magazine + starting reserve + scaled room/crate/weapon ammo in each sector
 * (`1F`, `B1`, `B2`) and guarantees `totalAvailableAmmo(zone) >= Math.ceil(requiredShots(zone) * 1.10)`.
 */
export function enforceElenaZoneAmmoFloor(opts: {
  pickups: WorldPickup[];
  crates: BreakableCrate[];
  husks: BioHuskEntity[];
  difficulty: DifficultyId;
  startingMag?: number;
  startingReserve?: number;
  mutate?: boolean;
}): ElenaSolvabilityAuditMap {
  const {
    pickups,
    crates,
    husks,
    difficulty,
    startingMag = 6,
    startingReserve = difficulty === 'nightmare'
      ? 0
      : difficulty === 'hardcore'
        ? 2
        : 3,
    mutate = true,
  } = opts;

  const reqByZone = computeElenaRequiredShotsByZone(husks, difficulty);
  const zones: CampaignSectorZone[] = ['1F', 'B1', 'B2'];
  const report = {} as ElenaSolvabilityAuditMap;

  const sumZoneSupply = (zone: CampaignSectorZone) => {
    let pickupAmmo = 0;
    let crateAmmo = 0;
    let weaponMagAmmo = 0;

    for (let i = 0; i < pickups.length; i++) {
      const pk = pickups[i];
      if (pk.collected) continue;
      if (getElenaCampaignZone(pk.roomId) !== zone) continue;
      const w = ELENA_AMMO_SHOT_WEIGHTS[pk.itemId];
      if (w && w > 0) {
        pickupAmmo += pk.quantity * w;
      } else {
        const wm = ELENA_WEAPON_MAG_SHOTS[pk.itemId];
        if (wm && wm > 0) weaponMagAmmo += wm;
      }
    }

    for (let i = 0; i < crates.length; i++) {
      const c = crates[i];
      if (c.broken) continue;
      if (getElenaCampaignZone(c.roomId) !== zone) continue;
      const w = ELENA_AMMO_SHOT_WEIGHTS[c.dropItemId];
      if (w && w > 0) {
        crateAmmo += c.dropQuantity * w;
      }
    }

    const startMag = zone === '1F' ? startingMag : 0;
    const startRes = zone === '1F' ? startingReserve : 0;
    const total =
      startMag +
      startRes +
      Math.floor(pickupAmmo + crateAmmo + weaponMagAmmo + 1e-6);

    return {
      startMag,
      startRes,
      pickupAmmo,
      crateAmmo,
      weaponMagAmmo,
      total,
    };
  };

  for (const zone of zones) {
    const req = reqByZone[zone];
    const minNeeded = Math.ceil(req.requiredShots * 1.1);
    let sums = sumZoneSupply(zone);
    let deficit = Math.max(0, minNeeded - sums.total);
    let boostApplied = 0;

    if (mutate && deficit > 0) {
      // Distribute deficit round-robin across existing Elena .38 / SMG / Acid pickups in this zone
      // (falling back to zone crates only if no loose ammo pickups exist in the zone)
      const pickupTargets: {
        getQty: () => number;
        setQty: (q: number) => void;
        weight: number;
      }[] = [];
      const crateTargets: {
        getQty: () => number;
        setQty: (q: number) => void;
        weight: number;
      }[] = [];

      for (let i = 0; i < pickups.length; i++) {
        const pk = pickups[i];
        if (pk.collected || getElenaCampaignZone(pk.roomId) !== zone) continue;
        const w = ELENA_AMMO_SHOT_WEIGHTS[pk.itemId];
        if (w && w > 0) {
          pickupTargets.push({
            getQty: () => pk.quantity,
            setQty: (q) => {
              pk.quantity = q;
            },
            weight: w,
          });
        }
      }
      for (let i = 0; i < crates.length; i++) {
        const c = crates[i];
        if (c.broken || getElenaCampaignZone(c.roomId) !== zone) continue;
        const w = ELENA_AMMO_SHOT_WEIGHTS[c.dropItemId];
        if (w && w > 0) {
          crateTargets.push({
            getQty: () => c.dropQuantity,
            setQty: (q) => {
              c.dropQuantity = q;
            },
            weight: w,
          });
        }
      }

      const targets =
        pickupTargets.length > 0 ? pickupTargets : crateTargets;

      if (targets.length > 0) {
        let guard = 0;
        let idx = 0;
        while (deficit > 0 && guard < 2400) {
          const tgt = targets[idx % targets.length];
          tgt.setQty(tgt.getQty() + 1);
          boostApplied += tgt.weight;
          sums = sumZoneSupply(zone);
          deficit = Math.max(0, minNeeded - sums.total);
          idx++;
          guard++;
        }
      }

      // If no ammo target existed in the zone, add a calibrated reserve cache safely
      if (deficit > 0) {
        const fallbackRoom: RoomId =
          zone === '1F'
            ? 'reception'
            : zone === 'B1'
              ? 'b1_watchpost'
              : 'b2_freight_landing';
        const fallbackQty = Math.ceil(deficit);
        pickups.push({
          id: `pk_elena_floor_${zone}`,
          roomId: fallbackRoom,
          x: 340,
          y: 260,
          itemId: 'ammo_38',
          quantity: fallbackQty,
          collected: false,
        });
        boostApplied += fallbackQty;
        sums = sumZoneSupply(zone);
      }
    }

    const totalAvail = sums.total;
    const ratio =
      req.requiredShots > 0 ? totalAvail / req.requiredShots : 1.1;

    report[zone] = {
      zone,
      enemyCount: req.enemyCount,
      requiredShots: req.requiredShots,
      minRequiredWithBuffer: minNeeded,
      startingMagAmmo: sums.startMag,
      startingReserveAmmo: sums.startRes,
      zonePickupAmmo: Math.round(sums.pickupAmmo * 100) / 100,
      zoneCrateAmmo: Math.round(sums.crateAmmo * 100) / 100,
      zoneWeaponMagAmmo: Math.round(sums.weaponMagAmmo * 100) / 100,
      totalAvailableAmmo: totalAvail,
      floorBoostApplied: Math.round(boostApplied * 100) / 100,
      ratio: Math.round(ratio * 1000) / 1000,
      solvable: totalAvail >= minNeeded,
    };
  }

  return report;
}

