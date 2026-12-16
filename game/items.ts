import {ASSET_URLS} from '../constants';
import {DIFFICULTY_SPECS} from './difficulty';
import {OutfitCombatModifiers, getOutfitModifiers} from './masterySystem';
import {WEAPON_STAT_PROFILES} from './weaponStats';
export {
  canOperativeEquipWeapon,
  getCanonicalMeleeForOperative,
} from './operatives';
import {
  DifficultyId,
  EmblemItemId,
  EquippedWeapon,
  FieldCraftRecipeId,
  FirearmWeaponId,
  GrenadeLauncherAmmoMode,
  InventorySlot,
  ItemId,
  KeyItemId,
  OperativeId,
  OperativeUpgrades,
  OutfitId,
  WeaponItemId,
} from './types';

export interface ItemMetadata {
  id: ItemId;
  name: string;
  shortName: string;
  category:
    | 'weapon'
    | 'ammo'
    | 'throwable'
    | 'healing'
    | 'crafting'
    | 'key'
    | 'gear'
    | 'upgrade';
  stackable: boolean;
  maxStack: number;
  equippable: boolean;
  usable: boolean;
  discardable: boolean;
  assetKey: keyof typeof ASSET_URLS | null;
  accentColor: string;
  description: string;
}

export interface OperativeSpec {
  id: OperativeId;
  name: string;
  shortName: string;
  callsign: string;
  scenarioCode: 'SCENARIO A' | 'SCENARIO B';
  roleTitle: string;
  badgeLabel: string;
  accentColor: string;
  baseMaxHp: number;
  baseMaxStamina: number;
  baseBackpackSlots: number;
  baseHolsterSlots: number;
  starterHolsters: [
    WeaponItemId | null,
    WeaponItemId | null,
    WeaponItemId | null,
    WeaponItemId | null,
  ];
  scenarioKeyItemId: 'security_override_card' | 'lab_access_badge';
  bodyGearId: 'ballistic_vest' | 'hazmat_coat';
  utilityGearId: 'tactical_flashlight' | 'bio_scanner';
  baseFirearmDmgMult: number;
  baseReloadBonus: number;
  baseFocusSpeedMult: number;
  baseSprintBonus: number;
  baseStaminaRegenBonus: number;
  baseHealPotencyMult: number;
  meleeDmgTakenMult: number;
  infectionChanceMult: number;
  hasBioScanner: boolean;
  strengths: string[];
  weaknesses: string[];
}

export const OPERATIVE_SPECS: Record<OperativeId, OperativeSpec> = {
  vance: {
    id: 'vance',
    name: 'MARCUS VANCE',
    shortName: 'VANCE',
    callsign: 'RECON-01 // SCENARIO A',
    scenarioCode: 'SCENARIO A',
    roleTitle: 'Tactical Security Contractor — "The Cleaner\'s Regret"',
    badgeLabel: 'SCENARIO A // CLEANER',
    accentColor: '#2EC4B6',
    baseMaxHp: 105,
    baseMaxStamina: 100,
    baseBackpackSlots: 6,
    baseHolsterSlots: 3,
    starterHolsters: ['pistol_9mm', 'combat_knife', null, null],
    scenarioKeyItemId: 'security_override_card',
    bodyGearId: 'ballistic_vest',
    utilityGearId: 'tactical_flashlight',
    baseFirearmDmgMult: 1.15,
    baseReloadBonus: 0.3,
    baseFocusSpeedMult: 1.28,
    baseSprintBonus: 0,
    baseStaminaRegenBonus: -0.15,
    baseHealPotencyMult: 1.0,
    meleeDmgTakenMult: 0.75,
    infectionChanceMult: 1.0,
    hasBioScanner: false,
    strengths: [
      'SCENARIO A: Deploys at 1F-01 Front Gate; 1F-11 Armory yields Riot Shotgun.',
      '+15% Firearm Damage, +30% faster Reload & 3 Quick-Slots [Keys 1–3].',
      '105 Max HP + Kevlar Vest mitigation & early B1 Armory Shutter override.',
    ],
    weaknesses: [
      'Compact 6-Slot Field Backpack & standard 100% herb healing potency.',
      'Slot [4] reserve-locked until Strap; lacks Bio-Scanner & early B2 Cryo-Lab.',
    ],
  },
  elena: {
    id: 'elena',
    name: 'DR. ELENA ROSTOVA',
    shortName: 'ELENA',
    callsign: 'BIO-SCI // SCENARIO B',
    scenarioCode: 'SCENARIO B',
    roleTitle: 'Lead Biochemist — "The Catalyst\'s Architect"',
    badgeLabel: 'SCENARIO B // ARCHITECT',
    accentColor: '#67E8F9',
    baseMaxHp: 85,
    baseMaxStamina: 100,
    baseBackpackSlots: 8,
    baseHolsterSlots: 2,
    starterHolsters: ['revolver_38', 'stun_baton', null, null],
    scenarioKeyItemId: 'lab_access_badge',
    bodyGearId: 'hazmat_coat',
    utilityGearId: 'bio_scanner',
    baseFirearmDmgMult: 0.85,
    baseReloadBonus: -0.15,
    baseFocusSpeedMult: 0.88,
    baseSprintBonus: 0.15,
    baseStaminaRegenBonus: 0.15,
    baseHealPotencyMult: 1.25,
    meleeDmgTakenMult: 1.0,
    infectionChanceMult: 0.35,
    hasBioScanner: true,
    strengths: [
      'SCENARIO B: Deploys in 1F-05 Greenhouse; 1F-11 yields Stun Coil + SMG.',
      '8-Slot Field Backpack, +15% Sprint & Stamina regen, +25% Herb/Bio-Gel potency.',
      'Bio-Scanner pings pickups & clues through darkness + highlights mutant weakpoints.',
    ],
    weaknesses: [
      'Vulnerable 85 Max HP & civilian marksmanship (-15% raw gun dmg, slower reload).',
      'Only 2 Quick-Slots [Keys 1–2] active until Drop-Leg Holster Strap is found.',
    ],
  },
};

export function createDefaultUpgrades(): OperativeUpgrades {
  return {
    pouchCount: 0,
    holsterStrapUnlocked: false,
    bioStimCount: 0,
    fieldManualCount: 0,
    enduranceStimCount: 0,
    sidearmBarrelUpgraded: false,
    heavyStockUpgraded: false,
    customPartsUpgraded: false,
    laserFocusUpgraded: false,
    compensatorUpgraded: false,
  };
}

export type OutfitCombatMods = OutfitCombatModifiers;

export function getOutfitCombatMods(
  characterId: OperativeId,
  outfitId: OutfitId = 'standard_issue',
): OutfitCombatMods {
  return getOutfitModifiers(characterId, outfitId);
}

export interface EffectiveOperativeStats {
  spec: OperativeSpec;
  outfitId: OutfitId;
  outfitCode: string;
  outfitMods: OutfitCombatMods;
  maxHp: number;
  bonusHp: number;
  maxStamina: number;
  bonusStaminaPct: number;
  backpackCapacity: number;
  bonusBackpackSlots: number;
  unlockedHolsterSlots: number;
  firearmDmgMult: number;
  bonusFirearmDmgPct: number;
  reloadSpeedBonus: number;
  bonusReloadPct: number;
  reloadTimeMult: number;
  semiAutoFireRateMult: number;
  staminaRegenMult: number;
  sprintBonusPct: number;
  moveSpeedMult: number;
  swapSpeedBonusPct: number;
  healPotencyMult: number;
  quickHealPotencyBonus: number;
  meleeDmgTakenMult: number;
  infectionChanceMult: number;
  acidImmune: boolean;
  acidFrostSlowImmune: boolean;
  staggerImmune: boolean;
  healStaminaRestorePct: number;
  footstepNoiseMult: number;
  sprintNoiseRadiusMult: number;
  bottleLureDurationMult: number;
  grenadeBlastRadiusMult: number;
  knifeDmgMult: number;
  knifeBackstabMult: number;
  enemyHyperArmorMult: number;
  extractionFinisherBonusSec: number;
  extractionShatterFreezeBonusSec: number;
  passiveNightVision: boolean;
  bioScannerRadiusMult: number;
  retro9mmMagnumCritMult: number;
  revolverCritDmgMult: number;
  revolverCritChance: number;
  extraCraftedAmmo: number;
  shotgunMagnumPowerMult: number;
  freeShellMagnumChance: number;
  crateLootYieldMult: number;
  autoLorePing: boolean;
  batonShockDurationMult: number;
  batonRechargeTimeMult: number;
  shockSnareStunMult: number;
  cryoFreezeBuildupMult: number;
  cryoShatterCritMult: number;
  doubleCraftChance: number;
  tacLightClarityMult: number;
  startingCryoCells: number;
  sidearmBarrelUpgraded: boolean;
  heavyStockUpgraded: boolean;
  laserFocusUpgraded: boolean;
  compensatorUpgraded: boolean;
}

export function computeEffectiveOperativeStats(
  operativeId: OperativeId,
  upgrades: OperativeUpgrades,
  outfitId: OutfitId = 'standard_issue',
): EffectiveOperativeStats {
  const spec = OPERATIVE_SPECS[operativeId];
  const mods = getOutfitCombatMods(operativeId, outfitId);
  const bonusHp = upgrades.bioStimCount * 15;
  const maxHp = spec.baseMaxHp + bonusHp;

  const bonusStaminaPct = upgrades.enduranceStimCount * 15;
  const maxStamina = Math.round(
    spec.baseMaxStamina * (1 + upgrades.enduranceStimCount * 0.15),
  );

  const bonusBackpackSlots = upgrades.pouchCount * 2;
  const backpackCapacity = spec.baseBackpackSlots + bonusBackpackSlots;

  const unlockedHolsterSlots = Math.min(
    4,
    spec.baseHolsterSlots + (upgrades.holsterStrapUnlocked ? 1 : 0),
  );

  const customKitBonusDmg = upgrades.customPartsUpgraded ? 0.15 : 0;
  const customKitBonusReload = upgrades.customPartsUpgraded ? 0.15 : 0;
  const bonusFirearmDmgPct =
    upgrades.fieldManualCount * 10 + (upgrades.customPartsUpgraded ? 15 : 0);
  const firearmDmgMult =
    spec.baseFirearmDmgMult +
    upgrades.fieldManualCount * 0.1 +
    customKitBonusDmg;

  const bonusReloadPct =
    upgrades.fieldManualCount * 15 +
    (upgrades.customPartsUpgraded ? 15 : 0);
  const reloadSpeedBonus =
    spec.baseReloadBonus +
    upgrades.fieldManualCount * 0.15 +
    customKitBonusReload;

  const staminaRegenMult =
    Math.max(
      0.5,
      1 +
        spec.baseStaminaRegenBonus +
        upgrades.enduranceStimCount * 0.15 +
        mods.staminaRegenBonus,
    ) * mods.staminaRegenMult;

  const sprintBonusPct = Math.round(spec.baseSprintBonus * 100);
  const swapSpeedBonusPct =
    operativeId === 'vance' && upgrades.holsterStrapUnlocked ? 20 : 0;

  const meleeDmgTakenMult = spec.meleeDmgTakenMult * mods.incomingDmgMult;

  const infectionChanceMult = mods.acidFrostSlowImmune
    ? spec.infectionChanceMult * 0.25
    : spec.infectionChanceMult;

  return {
    spec,
    outfitId,
    outfitCode: mods.code,
    outfitMods: mods,
    maxHp,
    bonusHp,
    maxStamina,
    bonusStaminaPct,
    backpackCapacity,
    bonusBackpackSlots,
    unlockedHolsterSlots,
    firearmDmgMult,
    bonusFirearmDmgPct,
    reloadSpeedBonus,
    bonusReloadPct,
    reloadTimeMult: mods.reloadTimeMult,
    semiAutoFireRateMult: mods.semiAutoFireRateMult,
    staminaRegenMult,
    sprintBonusPct,
    moveSpeedMult: mods.moveSpeedMult,
    swapSpeedBonusPct,
    healPotencyMult: spec.baseHealPotencyMult,
    quickHealPotencyBonus: mods.quickHealPotencyBonus,
    meleeDmgTakenMult,
    infectionChanceMult,
    acidImmune: mods.acidFrostSlowImmune,
    acidFrostSlowImmune: mods.acidFrostSlowImmune,
    staggerImmune: false,
    healStaminaRestorePct: 0,
    footstepNoiseMult: 1.0,
    sprintNoiseRadiusMult: mods.sprintNoiseRadiusMult,
    bottleLureDurationMult: mods.bottleLureDurationMult,
    grenadeBlastRadiusMult: mods.grenadeBlastRadiusMult,
    knifeDmgMult: mods.knifeDmgMult,
    knifeBackstabMult: 1.0,
    enemyHyperArmorMult: mods.enemyHyperArmorMult,
    extractionFinisherBonusSec: 5,
    extractionShatterFreezeBonusSec: 2,
    passiveNightVision: false,
    bioScannerRadiusMult: 1.0,
    retro9mmMagnumCritMult: 1.0,
    revolverCritDmgMult: mods.revolverCritDmgMult,
    revolverCritChance: 0,
    extraCraftedAmmo: 0,
    shotgunMagnumPowerMult: 1.0,
    freeShellMagnumChance: 0,
    crateLootYieldMult: 1.0,
    autoLorePing: false,
    batonShockDurationMult: mods.batonShockDurationMult,
    batonRechargeTimeMult: mods.batonRechargeTimeMult,
    shockSnareStunMult: mods.shockSnareStunMult,
    cryoFreezeBuildupMult: mods.cryoFreezeBuildupMult,
    cryoShatterCritMult: mods.cryoShatterCritMult,
    doubleCraftChance: mods.doubleCraftChance,
    tacLightClarityMult: mods.tacLightClarityMult,
    startingCryoCells: mods.startingCryoCells,
    sidearmBarrelUpgraded: Boolean(upgrades.sidearmBarrelUpgraded),
    heavyStockUpgraded: Boolean(upgrades.heavyStockUpgraded),
    laserFocusUpgraded: Boolean(upgrades.laserFocusUpgraded),
    compensatorUpgraded: Boolean(upgrades.compensatorUpgraded),
  };
}

export function isWeaponItem(id: ItemId): id is WeaponItemId {
  return (
    id === 'pistol_9mm' ||
    id === 'revolver_38' ||
    id === 'smg_compact' ||
    id === 'shotgun_riot' ||
    id === 'grenade_launcher' ||
    id === 'magnum_44' ||
    id === 'cryo_rifle' ||
    id === 'cryo_heavy_rig' ||
    id === 'combat_knife' ||
    id === 'stun_baton' ||
    id === 'vibro_blade' ||
    id === 'overcharged_baton' ||
    id === 'smg_infinite' ||
    id === 'rail_pistol' ||
    id === 'aegis_disruptor'
  );
}

export function isEmblemItem(id: ItemId): id is EmblemItemId {
  return (
    id === 'emblem_sun' || id === 'emblem_moon' || id === 'emblem_star'
  );
}

export function isProgressionKeyItem(id: ItemId): id is KeyItemId {
  return (
    id === 'security_override_card' ||
    id === 'lab_access_badge' ||
    id === 'bolt_cutters' ||
    id === 'f1_herbicide_reagent' ||
    id === 'f1_herbicide_spray' ||
    id === 'silver_directors_key' ||
    id === 'armory_code_1f' ||
    id === 'daniel_vance_id' ||
    id === 'daniel_vance_visor_radio' ||
    id === 'b2_override_keycard' ||
    id === 'brass_family_locket' ||
    id === 'master_cryo_catalyst' ||
    id === 'aegis_whistleblower_drive' ||
    id === 'cryo_keycard' ||
    id === 'unexposed_film_roll' ||
    id === 'developed_vault_photo' ||
    id === 'fuse_400a' ||
    id === 'neural_collar_schematic' ||
    id === 'keycard_morgue' ||
    id === 'keycard_armory' ||
    id === 'valve_handle' ||
    id === 'copper_wire' ||
    id === 'chem_reagent' ||
    id === 'cryo_catalyst_base' ||
    id === 'botanical_extract' ||
    id === 'cryo_necrosis_neutralizer' ||
    id === 'concentrated_herbicide' ||
    id === 'necrogenesis_master_ledger' ||
    id === 'tarnished_bone_key' ||
    id === 'stellar_capacitor_1' ||
    id === 'stellar_capacitor_2' ||
    id === 'stellar_capacitor_3' ||
    id === 'architect_override_card'
  );
}

export function isFirearmWeapon(w: EquippedWeapon): w is FirearmWeaponId {
  return (
    w === 'pistol_9mm' ||
    w === 'revolver_38' ||
    w === 'smg_compact' ||
    w === 'shotgun_riot' ||
    w === 'grenade_launcher' ||
    w === 'magnum_44' ||
    w === 'cryo_rifle' ||
    w === 'cryo_heavy_rig' ||
    w === 'smg_infinite' ||
    w === 'rail_pistol' ||
    w === 'aegis_disruptor'
  );
}

export const isFirearmItem = isFirearmWeapon;

export function canAmmoReloadFirearm(
  ammoId: ItemId,
  weaponId: ItemId,
): weaponId is FirearmWeaponId {
  if (weaponId === 'pistol_9mm') return ammoId === 'ammo_9mm';
  if (weaponId === 'revolver_38') return ammoId === 'ammo_38';
  if (weaponId === 'smg_compact') {
    return ammoId === 'ammo_smg' || ammoId === 'ammo_9mm';
  }
  if (weaponId === 'shotgun_riot') return ammoId === 'ammo_shotgun';
  if (weaponId === 'grenade_launcher') {
    return (
      ammoId === 'ammo_acid_rounds' || ammoId === 'ammo_incendiary_rounds'
    );
  }
  if (weaponId === 'magnum_44') return ammoId === 'ammo_magnum';
  if (weaponId === 'cryo_rifle' || weaponId === 'cryo_heavy_rig') {
    return ammoId === 'ammo_cryo_cell';
  }
  return false;
}

export function isThrowableItem(
  id: ItemId,
): id is 'flashbang' | 'frag_grenade' | 'stun_overcharge_cell' | 'cryo_canister' {
  return (
    id === 'flashbang' ||
    id === 'frag_grenade' ||
    id === 'stun_overcharge_cell' ||
    id === 'cryo_canister'
  );
}

export function isWeaponUpgradePart(
  id: ItemId,
): id is
  | 'upgrade_extended_barrel'
  | 'upgrade_reinforced_stock'
  | 'upgrade_custom_parts'
  | 'upgrade_laser_focus' {
  return (
    id === 'upgrade_extended_barrel' ||
    id === 'upgrade_reinforced_stock' ||
    id === 'upgrade_custom_parts' ||
    id === 'upgrade_laser_focus'
  );
}

export function isFlashlightMaintenanceItem(
  id: ItemId,
): id is 'lithium_battery' | 'lens_repair_kit' {
  return id === 'lithium_battery' || id === 'lens_repair_kit';
}

export const WEAPON_COMBAT_SPECS: Record<
  WeaponItemId,
  {
    magSize: number;
    ammoItemId:
      | 'ammo_9mm'
      | 'ammo_38'
      | 'ammo_smg'
      | 'ammo_shotgun'
      | 'ammo_acid_rounds'
      | 'ammo_magnum'
      | 'ammo_cryo_cell'
      | null;
    baseDamage: number;
    focusDamage: number;
    fireCooldown: number;
    baseReloadSec: number;
    isAutomatic?: boolean;
    pelletCount?: number;
    breaksArmor?: boolean;
    piercing?: boolean;
  }
> = {
  pistol_9mm: {
    magSize: WEAPON_STAT_PROFILES.pistol_9mm.maxMag,
    ammoItemId: 'ammo_9mm',
    baseDamage: WEAPON_STAT_PROFILES.pistol_9mm.baseDamage, // 32
    focusDamage: 48,
    fireCooldown: WEAPON_STAT_PROFILES.pistol_9mm.fireCooldown, // 0.25
    baseReloadSec: WEAPON_STAT_PROFILES.pistol_9mm.baseReloadSec, // 0.78
  },
  revolver_38: {
    magSize: WEAPON_STAT_PROFILES.revolver_38.maxMag,
    ammoItemId: 'ammo_38',
    baseDamage: WEAPON_STAT_PROFILES.revolver_38.baseDamage, // 48
    focusDamage: 68,
    fireCooldown: WEAPON_STAT_PROFILES.revolver_38.fireCooldown, // 0.36
    baseReloadSec: WEAPON_STAT_PROFILES.revolver_38.baseReloadSec, // 1.12
  },
  smg_compact: {
    magSize: WEAPON_STAT_PROFILES.smg_compact.maxMag,
    ammoItemId: 'ammo_smg',
    baseDamage: WEAPON_STAT_PROFILES.smg_compact.baseDamage, // 22
    focusDamage: 32,
    fireCooldown: WEAPON_STAT_PROFILES.smg_compact.fireCooldown,
    baseReloadSec: WEAPON_STAT_PROFILES.smg_compact.baseReloadSec,
    isAutomatic: true,
  },
  shotgun_riot: {
    magSize: WEAPON_STAT_PROFILES.shotgun_riot.maxMag,
    ammoItemId: 'ammo_shotgun',
    baseDamage:
      WEAPON_STAT_PROFILES.shotgun_riot.baseDamage /
      (WEAPON_STAT_PROFILES.shotgun_riot.pelletCount ?? 5), // 16 per pellet (5 pellets = 80 total)
    focusDamage: 22, // per pellet (5 pellets = 110 focused)
    fireCooldown: WEAPON_STAT_PROFILES.shotgun_riot.fireCooldown,
    baseReloadSec: WEAPON_STAT_PROFILES.shotgun_riot.baseReloadSec,
    pelletCount: WEAPON_STAT_PROFILES.shotgun_riot.pelletCount ?? 5,
    breaksArmor: true,
  },
  grenade_launcher: {
    magSize: WEAPON_STAT_PROFILES.grenade_launcher.maxMag,
    ammoItemId: 'ammo_acid_rounds',
    baseDamage: WEAPON_STAT_PROFILES.grenade_launcher.baseDamage, // 125
    focusDamage: 145,
    fireCooldown: WEAPON_STAT_PROFILES.grenade_launcher.fireCooldown,
    baseReloadSec: WEAPON_STAT_PROFILES.grenade_launcher.baseReloadSec,
    breaksArmor: true,
  },
  magnum_44: {
    magSize: WEAPON_STAT_PROFILES.magnum_44.maxMag, // 4
    ammoItemId: 'ammo_magnum',
    baseDamage: WEAPON_STAT_PROFILES.magnum_44.baseDamage, // 95
    focusDamage: 130,
    fireCooldown: WEAPON_STAT_PROFILES.magnum_44.fireCooldown, // 0.62
    baseReloadSec: WEAPON_STAT_PROFILES.magnum_44.baseReloadSec, // 1.65
    breaksArmor: true,
    piercing: true,
  },
  cryo_rifle: {
    magSize: WEAPON_STAT_PROFILES.cryo_rifle.maxMag, // 18
    ammoItemId: 'ammo_cryo_cell',
    baseDamage: WEAPON_STAT_PROFILES.cryo_rifle.baseDamage, // 54
    focusDamage: 76,
    fireCooldown: WEAPON_STAT_PROFILES.cryo_rifle.fireCooldown, // 0.42
    baseReloadSec: WEAPON_STAT_PROFILES.cryo_rifle.baseReloadSec, // 1.15
    breaksArmor: false,
    piercing: true,
  },
  cryo_heavy_rig: {
    magSize: 12,
    ammoItemId: 'ammo_cryo_cell',
    baseDamage: 72,
    focusDamage: 88,
    fireCooldown: WEAPON_STAT_PROFILES.cryo_heavy_rig.fireCooldown, // 0.48
    baseReloadSec: WEAPON_STAT_PROFILES.cryo_heavy_rig.baseReloadSec, // 1.45
    breaksArmor: false,
    piercing: true,
  },
  combat_knife: {
    magSize: 0,
    ammoItemId: null,
    baseDamage: WEAPON_STAT_PROFILES.combat_knife.baseDamage, // 30
    focusDamage: WEAPON_STAT_PROFILES.combat_knife.baseDamage,
    fireCooldown: WEAPON_STAT_PROFILES.combat_knife.fireCooldown, // 0.30
    baseReloadSec: 0,
  },
  stun_baton: {
    magSize: 0,
    ammoItemId: null,
    baseDamage: WEAPON_STAT_PROFILES.stun_baton.baseDamage, // 26
    focusDamage: WEAPON_STAT_PROFILES.stun_baton.baseDamage,
    fireCooldown: WEAPON_STAT_PROFILES.stun_baton.fireCooldown, // 0.32
    baseReloadSec: 0,
  },
  vibro_blade: {
    magSize: 0,
    ammoItemId: null,
    baseDamage: WEAPON_STAT_PROFILES.vibro_blade.baseDamage, // 44
    focusDamage: WEAPON_STAT_PROFILES.vibro_blade.baseDamage,
    fireCooldown: WEAPON_STAT_PROFILES.vibro_blade.fireCooldown, // 0.30
    baseReloadSec: 0,
    breaksArmor: true,
  },
  overcharged_baton: {
    magSize: 0,
    ammoItemId: null,
    baseDamage: WEAPON_STAT_PROFILES.overcharged_baton.baseDamage, // 34
    focusDamage: WEAPON_STAT_PROFILES.overcharged_baton.baseDamage,
    fireCooldown: WEAPON_STAT_PROFILES.overcharged_baton.fireCooldown, // 0.32
    baseReloadSec: 0,
    breaksArmor: true,
  },
  smg_infinite: {
    magSize: WEAPON_STAT_PROFILES.smg_infinite.maxMag,
    ammoItemId: null,
    baseDamage: WEAPON_STAT_PROFILES.smg_infinite.baseDamage, // 30
    focusDamage: 42,
    fireCooldown: WEAPON_STAT_PROFILES.smg_infinite.fireCooldown,
    baseReloadSec: WEAPON_STAT_PROFILES.smg_infinite.baseReloadSec,
    isAutomatic: true,
  },
  rail_pistol: {
    magSize: WEAPON_STAT_PROFILES.rail_pistol.maxMag, // 10
    ammoItemId: null,
    baseDamage: WEAPON_STAT_PROFILES.rail_pistol.baseDamage, // 42
    focusDamage: 58,
    fireCooldown: WEAPON_STAT_PROFILES.rail_pistol.fireCooldown, // 0.30
    baseReloadSec: WEAPON_STAT_PROFILES.rail_pistol.baseReloadSec, // 0.90
    breaksArmor: true,
    piercing: true,
  },
  aegis_disruptor: {
    magSize: WEAPON_STAT_PROFILES.aegis_disruptor.maxMag,
    ammoItemId: null,
    baseDamage: WEAPON_STAT_PROFILES.aegis_disruptor.baseDamage, // 340
    focusDamage: 440,
    fireCooldown: WEAPON_STAT_PROFILES.aegis_disruptor.fireCooldown,
    baseReloadSec: WEAPON_STAT_PROFILES.aegis_disruptor.baseReloadSec,
    breaksArmor: true,
    piercing: true,
  },
};

export function getEffectiveWeaponMagSize(
  wKey: FirearmWeaponId,
  upgrades?: OperativeUpgrades,
): number {
  const base = WEAPON_COMBAT_SPECS[wKey].magSize;
  if (upgrades?.heavyStockUpgraded) {
    if (wKey === 'shotgun_riot') return 8;
    if (wKey === 'smg_compact') return 32;
  }
  if (upgrades?.sidearmBarrelUpgraded && wKey === 'pistol_9mm') {
    return 18;
  }
  return base;
}

export const ITEM_REGISTRY: Record<ItemId, ItemMetadata> = {
  pistol_9mm: {
    id: 'pistol_9mm',
    name: '9mm Tactical Pistol',
    shortName: '9MM PISTOL',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    equippable: true,
    usable: false,
    discardable: false,
    assetKey: 'pistol_9mm',
    accentColor: '#2EC4B6',
    description:
      'Custom 15-round 9x19mm tactical sidearm (32 DMG, 0.78s reload, 2.1x head crit) with Aim-Focus laser. Compatible with Extended Barrel Kit (18-rd mag).',
  },
  revolver_38: {
    id: 'revolver_38',
    name: 'Compact .38 Revolver',
    shortName: '.38 REVOLVER',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    equippable: true,
    usable: false,
    discardable: false,
    assetKey: 'revolver_38_icon',
    accentColor: '#67E8F9',
    description:
      'High-impact 6-round .38 Special snub-nose revolver (48 DMG, 2.3x head crit, 0.65 AP). Focused shots stagger Riot-Husk knees.',
  },
  smg_compact: {
    id: 'smg_compact',
    name: 'Compact Submachine Gun',
    shortName: 'COMPACT SMG',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    equippable: true,
    usable: false,
    discardable: false,
    assetKey: 'tactical_smg_icon',
    accentColor: '#F4A261',
    description:
      'ZAPPING WEAPON: Suppressed 24-round automatic PDW (+25% shred bonus vs. agile Blind Crawlers). Compatible with Reinforced Tactical Stock.',
  },
  shotgun_riot: {
    id: 'shotgun_riot',
    name: 'Pump-Action Riot Shotgun',
    shortName: 'RIOT SHOTGUN',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    equippable: true,
    usable: false,
    discardable: false,
    assetKey: 'riot_shotgun_icon',
    accentColor: '#F4A261',
    description:
      'HEAVY CQB ORDNANCE: 6-shell 12-gauge pump shotgun firing 5 buckshot pellets (16 DMG per pellet, 80 total, 2.2x CQB limb cripple) with Riot-Husk armor-cracking force!',
  },
  grenade_launcher: {
    id: 'grenade_launcher',
    name: 'Rotary Grenade Launcher',
    shortName: 'GREN. LAUNCHER',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    equippable: true,
    usable: false,
    discardable: false,
    assetKey: 'grenade_launcher_icon',
    accentColor: '#84CC16',
    description:
      'HEAVY LAB ORDNANCE: 4-drum 40mm launcher firing Acid Rounds (melts Riot-Husk armor & suppresses Hydra regen) or Incendiary Rounds (ignites burning ground). Press [T] to swap round type!',
  },
  magnum_44: {
    id: 'magnum_44',
    name: 'Zero-Tape Heavy Ordnance Rig',
    shortName: 'HEAVY ORD. RIG',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    equippable: true,
    usable: false,
    discardable: false,
    assetKey: 'heavy_magnum_icon',
    accentColor: '#FFF3B0',
    description:
      'M-05 HEAVY ORDNANCE RIG: 4-round .44 armor-cracking cannon (95 DMG, 2.2m concussive splash, 1.5x armor shatter, 0.90 AP) that pierces lined-up mutants!',
  },
  cryo_rifle: {
    id: 'cryo_rifle',
    name: 'Sub-Zero Cryo-Rifle',
    shortName: 'CRYO-RIFLE',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    equippable: true,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'SUB-ZERO CONTAINMENT CARBINE: 18-cell cryo carbine (54 DMG, 35% cryo slow, 0.80 AP) that chills Bio-Husks and interrupts Bio-Warden wind-ups!',
  },
  cryo_heavy_rig: {
    id: 'cryo_heavy_rig',
    name: 'Cryo-Heavy Emitter Rig',
    shortName: 'CRYO-HEAVY RIG',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    equippable: true,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#22D3EE',
    description:
      'E-05 ZERO-TAPE EMITTER RIG: 12-cell wide-cone cryo projector (72 DMG, 3.0m cone, 55% cryo freeze, 1.35x shatter multiplier, 0.85 AP)!',
  },
  combat_knife: {
    id: 'combat_knife',
    name: 'Combat Survival Knife',
    shortName: 'COMBAT KNIFE',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    equippable: true,
    usable: false,
    discardable: false,
    assetKey: 'combat_knife_icon',
    accentColor: '#94A3B8',
    description:
      'Serrated steel containment blade (30 DMG, 2.6x Backstab, 1.8x Crit). Silent close-quarters slashes (0 acoustic alert vs. Blind Crawlers!) and crate/valve breaker.',
  },
  stun_baton: {
    id: 'stun_baton',
    name: 'Arc Stun Baton',
    shortName: 'STUN BATON',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    equippable: true,
    usable: false,
    discardable: false,
    assetKey: 'arc_stun_baton_icon',
    accentColor: '#2EC4B6',
    description:
      'Telescoping high-voltage containment baton (26 DMG, 1.6s Stun, +25% Stun Vulnerability). Electro-staggers mutants and breaks wooden supply crates.',
  },
  ammo_9mm: {
    id: 'ammo_9mm',
    name: '9mm Parabellum Rounds',
    shortName: '9MM AMMO',
    category: 'ammo',
    stackable: true,
    maxStack: 48,
    equippable: false,
    usable: false,
    discardable: true,
    assetKey: 'ammo_box_9mm',
    accentColor: '#F4A261',
    description:
      '9x19mm Parabellum cartridges for 9mm Pistol (and backup feed for Compact SMG). Press [R] to reload.',
  },
  ammo_38: {
    id: 'ammo_38',
    name: '.38 Special Cylinder Rounds',
    shortName: '.38 AMMO',
    category: 'ammo',
    stackable: true,
    maxStack: 36,
    equippable: false,
    usable: false,
    discardable: true,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'High-pressure .38 Special speedloader rounds for the Compact .38 Revolver. Press [R] to reload.',
  },
  ammo_smg: {
    id: 'ammo_smg',
    name: '9mm Subsonic SMG Mag Pack',
    shortName: 'SMG AMMO',
    category: 'ammo',
    stackable: true,
    maxStack: 96,
    equippable: false,
    usable: false,
    discardable: true,
    assetKey: null,
    accentColor: '#F4A261',
    description:
      'Subsonic polymer magazines for the Compact SMG. Craftable via Standard Gunpowder + Casings while SMG is drawn.',
  },
  ammo_shotgun: {
    id: 'ammo_shotgun',
    name: '12-Gauge Buckshot Shells',
    shortName: 'SHOTGUN SHELLS',
    category: 'ammo',
    stackable: true,
    maxStack: 24,
    equippable: false,
    usable: false,
    discardable: true,
    assetKey: null,
    accentColor: '#D90429',
    description:
      'Heavy brass-base 00 buckshot shells for the Pump-Action Riot Shotgun. Craftable via High-Grade Gunpowder + Primed Brass Casings.',
  },
  ammo_magnum: {
    id: 'ammo_magnum',
    name: '.44 Magnum Hollow-Point Rounds',
    shortName: '.44 MAG AMMO',
    category: 'ammo',
    stackable: true,
    maxStack: 18,
    equippable: false,
    usable: false,
    discardable: true,
    assetKey: null,
    accentColor: '#FFF3B0',
    description:
      'Armor-piercing .44 Magnum cartridges for the Heavy .44 Magnum. Craftable via High-Grade Gunpowder + Casings (with Magnum drawn) or High-Grade + Standard Gunpowder.',
  },
  ammo_cryo_cell: {
    id: 'ammo_cryo_cell',
    name: 'Cryo-Rifle Cells',
    shortName: 'CRYO CELLS',
    category: 'ammo',
    stackable: true,
    maxStack: 18,
    equippable: false,
    usable: false,
    discardable: true,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'Sub-zero liquid nitrogen power cells for the Cryo-Rifle. Slows/freezes Bio-Husks and interrupts Bio-Warden wind-ups! Craft in [I] Crafting (1x Blue Herb + 2x Chem Fluid).',
  },
  ammo_acid_rounds: {
    id: 'ammo_acid_rounds',
    name: '40mm Corrosive Acid Rounds',
    shortName: 'ACID ROUNDS',
    category: 'ammo',
    stackable: true,
    maxStack: 12,
    equippable: false,
    usable: false,
    discardable: true,
    assetKey: null,
    accentColor: '#84CC16',
    description:
      '40mm Rotary Grenade Launcher shells filled with concentrated acid: melts Riot-Husk armor on impact and suppresses Botanical Hydra regen! Craft: High-Grade Powder + Blue Herb.',
  },
  ammo_incendiary_rounds: {
    id: 'ammo_incendiary_rounds',
    name: '40mm Thermite Incendiary Rounds',
    shortName: 'INCEND. ROUNDS',
    category: 'ammo',
    stackable: true,
    maxStack: 12,
    equippable: false,
    usable: false,
    discardable: true,
    assetKey: null,
    accentColor: '#FB923C',
    description:
      '40mm Rotary Grenade Launcher thermite shells: ignites burning ground and deals heavy fire DoT to swarms and Botanical Hydra tissue! Craft: High-Grade Powder + Red Herb.',
  },
  flashbang: {
    id: 'flashbang',
    name: 'M84 Emergency Flashbang',
    shortName: 'FLASHBANG',
    category: 'throwable',
    stackable: true,
    maxStack: 3,
    equippable: false,
    usable: true,
    discardable: true,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'TACTICAL THROWABLE (USE from Bag): Blinds & stuns entire mutant packs for 5.5s and INSTANTLY staggers the Bio-Warden!',
  },
  frag_grenade: {
    id: 'frag_grenade',
    name: 'M67 Shrapnel Grenade',
    shortName: 'SHRAPNEL GREN',
    category: 'throwable',
    stackable: true,
    maxStack: 5,
    equippable: false,
    usable: true,
    discardable: true,
    assetKey: null,
    accentColor: '#EF4444',
    description:
      'TACTICAL SHRAPNEL GRENADE (Hold [X] to Preview Blast Zone, Release to Throw): 1.5s fuse detonating into a 3.2m (145px) 135 AoE shrapnel blast with 1.5x armor shred!',
  },
  cryo_canister: {
    id: 'cryo_canister',
    name: 'Cryo-Freeze Canister',
    shortName: 'CRYO CANISTER',
    category: 'throwable',
    stackable: true,
    maxStack: 5,
    equippable: false,
    usable: true,
    discardable: true,
    assetKey: null,
    accentColor: '#22D3EE',
    description:
      'SUB-ZERO THROWABLE CANISTER: Ruptures into a 3.6m (162px) 85 AoE frost cloud (60% slow, 90 chill) and neutralizes active corrosive acid pools!',
  },
  glass_bottle: {
    id: 'glass_bottle',
    name: 'Empty Glass Bottle [Decoy]',
    shortName: 'GLASS BOTTLE',
    category: 'throwable',
    stackable: true,
    maxStack: 8,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'ACOUSTIC DECOY RESERVE ([G] Hold to Aim, Release to Throw): Shatters on impact for a 280px Cyan-White CRITICAL lure that pulls Blind Crawlers, Husks, and the Bio-Warden away from cover!',
  },
  stun_overcharge_cell: {
    id: 'stun_overcharge_cell',
    name: 'Arc Stun Overcharge Cell',
    shortName: 'STUN CELL',
    category: 'throwable',
    stackable: true,
    maxStack: 3,
    equippable: false,
    usable: true,
    discardable: true,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'HIGH-VOLTAGE CAPACITOR CANISTER (B1-13 Prep Room — USE from Bag): Unleashes an electromagnetic arc burst that shorts out Dr. Thorne (Bio-Warden) neck collar for 7.0 seconds!',
  },
  shock_wire_snare: {
    id: 'shock_wire_snare',
    name: 'Shock-Wire Snare',
    shortName: 'SHOCK SNARE',
    category: 'gear',
    stackable: true,
    maxStack: 5,
    equippable: false,
    usable: true,
    discardable: true,
    assetKey: null,
    accentColor: '#38BDF8',
    description:
      'DEPLOYABLE FLOOR TRAP ([T] or USE): Places a coiled arc-wire snare at your feet. Triggers on the next enemy crossing it, stunning them for 3.0s and canceling Attack Tokens & telegraphs!',
  },
  green_herb: {
    id: 'green_herb',
    name: 'Green Medicinal Herb',
    shortName: 'GREEN HERB',
    category: 'healing',
    stackable: true,
    maxStack: 6,
    equippable: false,
    usable: true,
    discardable: true,
    assetKey: 'green_herb',
    accentColor: '#2EC4B6',
    description:
      'Botanical healing base. Restores 30% HP, or craft in [I] Crafting: First-Aid Med-Spray (+Chem Fluid) / Detox Bio-Booster (+Blue Herb)!',
  },
  red_herb: {
    id: 'red_herb',
    name: 'Red Medicinal Herb',
    shortName: 'RED HERB',
    category: 'crafting',
    stackable: true,
    maxStack: 6,
    equippable: false,
    usable: false,
    discardable: true,
    assetKey: 'red_herb',
    accentColor: '#D90429',
    description:
      'Combine with Green Herb -> Full Bio-Gel (100% Heal + Full Detox), or combine with High-Grade Gunpowder -> 40mm Incendiary Rounds!',
  },
  blue_herb: {
    id: 'blue_herb',
    name: 'Blue Antitoxin Herb',
    shortName: 'BLUE HERB',
    category: 'healing',
    stackable: true,
    maxStack: 6,
    equippable: false,
    usable: true,
    discardable: true,
    assetKey: null,
    accentColor: '#38BDF8',
    description:
      'Toxin & cryo stabilizer. Use raw to cure Acid/Poison & Bio-Infection, or craft in [I] Crafting: Detox Bio-Booster, Acoustic Glass Decoys, Cryo-Rifle Cells & Shock-Wire Snares!',
  },
  chem_fluid: {
    id: 'chem_fluid',
    name: 'Chem Fluid',
    shortName: 'CHEM FLUID',
    category: 'crafting',
    stackable: true,
    maxStack: 6,
    equippable: false,
    usable: false,
    discardable: true,
    assetKey: null,
    accentColor: '#2EC4B6',
    description:
      'SHARED REAGENT BASE: Found in medical bays & cryo labs or dropped by Acid Spitters. Shared across First-Aid Med-Sprays, 9mm/12-Gauge ammo, and Cryo-Rifle Cells in [I] Crafting!',
  },
  scrap_metal: {
    id: 'scrap_metal',
    name: 'Scrap Metal',
    shortName: 'SCRAP METAL',
    category: 'crafting',
    stackable: true,
    maxStack: 6,
    equippable: false,
    usable: false,
    discardable: true,
    assetKey: null,
    accentColor: '#F4A261',
    description:
      'SHARED HARDWARE BASE: Found in security rooms & maintenance shafts or dropped by Riot-Husks. Shared across 9mm/12-Gauge ammo, Glass Decoys, and Shock-Wire Snares in [I] Crafting!',
  },
  med_spray: {
    id: 'med_spray',
    name: 'First-Aid Med-Spray',
    shortName: 'MED-SPRAY',
    category: 'healing',
    stackable: true,
    maxStack: 3,
    equippable: false,
    usable: true,
    discardable: true,
    assetKey: null,
    accentColor: '#2EC4B6',
    description:
      'FIELD-SYNTHESIZED AEROSOL: Pressurized medical mist restoring 65% HP immediately (crafted from 1x Green Herb + 1x Chem Fluid).',
  },
  detox_bio_booster: {
    id: 'detox_bio_booster',
    name: 'Detox Bio-Booster',
    shortName: 'DETOX BOOST',
    category: 'healing',
    stackable: true,
    maxStack: 3,
    equippable: false,
    usable: true,
    discardable: true,
    assetKey: null,
    accentColor: '#10B981',
    description:
      'STABILIZED BIO-BOOSTER: Restores 40% HP, cures Acid/Spitter TOXIC & Bio-Infection immediately, and grants 20s of 25% damage reduction!',
  },
  antidote_gel: {
    id: 'antidote_gel',
    name: 'Antidote Gel (G+B)',
    shortName: 'ANTIDOTE GEL',
    category: 'healing',
    stackable: true,
    maxStack: 3,
    equippable: false,
    usable: true,
    discardable: true,
    assetKey: null,
    accentColor: '#38BDF8',
    description:
      'SYNTHESIZED ANTITOXIN (Green + Blue Herb): Restores 55% HP (~69% for Dr. Rostova) and immediately neutralizes Corrosive Acid/Poison & Bio-Infection!',
  },
  enhanced_biogel: {
    id: 'enhanced_biogel',
    name: 'Enhanced Bio-Gel (G+G)',
    shortName: 'ENH. BIO-GEL',
    category: 'healing',
    stackable: true,
    maxStack: 3,
    equippable: false,
    usable: true,
    discardable: true,
    assetKey: 'green_herb',
    accentColor: '#2EC4B6',
    description:
      'Concentrated dual-emerald trauma ampoule. Restores 75% ECG vitality immediately.',
  },
  full_biogel: {
    id: 'full_biogel',
    name: 'Full Bio-Gel (G+R)',
    shortName: 'FULL BIO-GEL',
    category: 'healing',
    stackable: true,
    maxStack: 3,
    equippable: false,
    usable: true,
    discardable: true,
    assetKey: 'red_herb',
    accentColor: '#F4A261',
    description:
      'Stabilized dual-chamber compound. Restores 100% ECG vitality and completely purges Acid/Poison & Stage-1 Bio-Infection.',
  },
  gunpowder: {
    id: 'gunpowder',
    name: 'Standard Gunpowder',
    shortName: 'GUNPOWDER',
    category: 'crafting',
    stackable: true,
    maxStack: 4,
    equippable: false,
    usable: false,
    discardable: true,
    assetKey: 'gunpowder_jar',
    accentColor: '#F4A261',
    description:
      'Combine with Casings -> 9mm / .38 / SMG ammo. Combine with High-Grade Gunpowder -> .44 Magnum or 40mm Launcher Rounds!',
  },
  high_grade_gunpowder: {
    id: 'high_grade_gunpowder',
    name: 'High-Grade Gunpowder (Yellow)',
    shortName: 'HI-GRADE PWDR',
    category: 'crafting',
    stackable: true,
    maxStack: 4,
    equippable: false,
    usable: false,
    discardable: true,
    assetKey: null,
    accentColor: '#FFF3B0',
    description:
      'MILITARY PROPELLANT: Combine with Casings -> 12-Ga Shotgun Shells (or .44 Magnum if Magnum drawn) | + Standard Gunpowder -> .44 Magnum / 40mm Rounds | + Red/Blue Herb -> Incendiary/Acid Rounds!',
  },
  casings: {
    id: 'casings',
    name: 'Primed Brass Casings',
    shortName: 'CASINGS',
    category: 'crafting',
    stackable: true,
    maxStack: 4,
    equippable: false,
    usable: false,
    discardable: true,
    assetKey: 'ammo_box_9mm',
    accentColor: '#E2E8F0',
    description:
      'Combine with Standard Gunpowder -> 9mm / .38 / SMG ammo, OR combine with High-Grade Gunpowder -> 12-Gauge Shotgun Shells / .44 Magnum Rounds!',
  },
  upgrade_extended_barrel: {
    id: 'upgrade_extended_barrel',
    name: 'Custom Long-Slide & Cylinder Kit',
    shortName: 'BARREL MOD',
    category: 'upgrade',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: true,
    discardable: false,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'RARE WEAPON CUSTOMIZATION: Combine with (or USE to fit onto) 9mm Pistol, .38 Revolver, or .44 Magnum for permanent +25% Sidearm Damage, +3 Pistol Mag, & faster Laser Focus!',
  },
  upgrade_reinforced_stock: {
    id: 'upgrade_reinforced_stock',
    name: 'Reinforced Choke & Tactical Stock',
    shortName: 'STOCK & CHOKE',
    category: 'upgrade',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: true,
    discardable: false,
    assetKey: null,
    accentColor: '#F4A261',
    description:
      'RARE WEAPON CUSTOMIZATION: Combine with (or USE to fit onto) Riot Shotgun or Compact SMG for permanent +20% Heavy Damage, tighter spread, & expanded capacity (8 Shells / 32 SMG)!',
  },
  upgrade_custom_parts: {
    id: 'upgrade_custom_parts',
    name: 'Custom Weapon Upgrade Kit',
    shortName: 'CUSTOM KIT',
    category: 'upgrade',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: true,
    discardable: false,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'PROTOTYPE ORDNANCE KIT (B2-09 Specimen Incubation Bay): Combine with any firearm (or USE directly) to fit titanium recoil springs & rifled bushings — permanent +15% Firearm Damage & +15% Reload Speed!',
  },
  save_disk: {
    id: 'save_disk',
    name: 'CRT Save Tape',
    shortName: 'CRT SAVE TAPE',
    category: 'key',
    stackable: true,
    maxStack: 16,
    equippable: false,
    usable: false,
    discardable: true,
    assetKey: 'save_disk',
    accentColor: '#2EC4B6',
    description:
      'High-coercivity Sector 09 magnetic CRT save tape. Insert into any Safe Room Retro CRT Save Terminal (1F Breakroom, B1 Darkroom, or B2 Maintenance) to save.',
  },
  keycard_alpha: {
    id: 'keycard_alpha',
    name: 'Sector 09 Clearance Card',
    shortName: 'KEYCARD',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#2EC4B6',
    description:
      'Encrypted magnetic security credential encoded for high-containment Sector 09 bulkheads.',
  },
  security_override_card: {
    id: 'security_override_card',
    name: 'Security Override Keycard',
    shortName: 'SEC OVERRIDE',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#FFF3B0',
    description:
      'SCENARIO A CREDENTIAL (Agent Vance): Recon-01 override pass allowing early bypass of the B1 Surveillance Shutter into Tactical Armory & Surveillance Control.',
  },
  lab_access_badge: {
    id: 'lab_access_badge',
    name: 'Virology Lab Access Badge',
    shortName: 'LAB BADGE',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'SCENARIO B CREDENTIAL (Dr. Rostova): Lead Catalyst researcher pass granting early entry into the B2 Cryo-Synthesis Lab inside The Cradle.',
  },
  bolt_cutters: {
    id: 'bolt_cutters',
    name: 'Heavy Industrial Bolt Cutters',
    shortName: 'BOLT CUTTERS',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#F4A261',
    description:
      'REUSABLE KEY TOOL (1F-03 Tool Shed): Drop-forged steel shears that snap heavy padlock chains across Floor 1F (including 1F-07 Cold Pharmacy Storage & 1F-01 West Shutter).',
  },
  f1_herbicide_reagent: {
    id: 'f1_herbicide_reagent',
    name: 'Empty Sprayer & Base Defoliant',
    shortName: 'BASE REAGENT',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#84CC16',
    description:
      'KEY REAGENT (1F-05 Greenhouse): Botanical misting canister & raw defoliant base. Compound at the 1F-06 Medical Triage Mixing Bench to synthesize Herbicide Spray!',
  },
  f1_herbicide_spray: {
    id: 'f1_herbicide_spray',
    name: 'Pressurized Herbicide Spray',
    shortName: 'HERBICIDE SPRAY',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#2EC4B6',
    description:
      'SYNTHESIZED COMPOUND (1F-06 Medical Bench): Pressurized botanical defoliant. Apply [E] to the Mutated Carnivorous Vine Pod in 1F-03 Tool Shed to safely claim the Sun Emblem!',
  },
  silver_directors_key: {
    id: 'silver_directors_key',
    name: "Silver Director's Key",
    shortName: 'SILVER KEY',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#E2E8F0',
    description:
      "KEY CREDENTIAL (1F-10 Security Ops): Ornate silver-plated executive key engraved with Aegis-Vanguard's crest. Unlocks 1F-09 Director's Private Study.",
  },
  armory_code_1f: {
    id: 'armory_code_1f',
    name: 'Decrypted Armory Vault Token',
    shortName: 'ARMORY CODE',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#FF4D6D',
    description:
      'DECRYPTED CREDENTIAL (1F-06 Puzzle A Locker): Rolling cryptographic vault token that unseals the heavy bulkhead into 1F-11 Evidence & Armory Vault!',
  },
  daniel_vance_id: {
    id: 'daniel_vance_id',
    name: "Cpl. Daniel Vance's Cracked ID Badge",
    shortName: 'DANIEL ID BADGE',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#FCA5A5',
    description:
      "PERSONAL EVIDENCE (1F 05 Greenhouse): Cracked, bloodstained Aegis Vanguard Bio Containment ID Badge belonging to Corporal Daniel Vance, Marcus Vance's younger brother.",
  },
  daniel_vance_visor_radio: {
    id: 'daniel_vance_visor_radio',
    name: 'Shattered Riot Visor & Sector 4 Radio',
    shortName: 'VISOR & RADIO',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'PERSONAL EVIDENCE (1F 05 Greenhouse): Shattered polycarbonate visor and Sector 4 tactical radio with Cpl. D. Vance stenciled on the strap.',
  },
  b2_override_keycard: {
    id: 'b2_override_keycard',
    name: 'B2 Override Keycard [Cpl. D. Vance]',
    shortName: 'B2 OVERRIDE',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#F4A261',
    description:
      'SECURITY CREDENTIAL (B2 08 Sub Zero Security Annex): Recovered from Cpl. Daniel Vance alongside his Suit Black Box bulkhead lock.',
  },
  brass_family_locket: {
    id: 'brass_family_locket',
    name: 'Brass Family Locket',
    shortName: 'BRASS LOCKET',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#FACC15',
    description:
      'KEY STORY RELIC (B2 08): Brass locket clutched in Cpl. Daniel Vance left hand, engraved inside: "To Daniel, Always, Sarah and Lily".',
  },
  master_cryo_catalyst: {
    id: 'master_cryo_catalyst',
    name: 'Master Cryo Catalyst',
    shortName: 'MASTER CATALYST',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#38BDF8',
    description:
      'PURE NEUTRALIZER CATALYST (B2 04 Cryo Archive Vault): Synthesized after purging Stage One canisters. Combines cleanly alongside Cryo Catalyst Base in B2 05.',
  },
  aegis_whistleblower_drive: {
    id: 'aegis_whistleblower_drive',
    name: 'Aegis Whistleblower Drive',
    shortName: 'WHISTLE. DRIVE',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#2EC4B6',
    description:
      'KEY STORY RELIC (B2 04): Encrypted drive proving Director Sterling forged Dr. Elena Rostova digital signature on human bioweapon trials.',
  },
  tactical_compensator_9mm: {
    id: 'tactical_compensator_9mm',
    name: '9mm Tactical Compensator',
    shortName: '9MM COMP.',
    category: 'upgrade',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'PRECISION BARREL COMPENSATOR (B2 08): Auto fitted for +15% accuracy, tighter shot dispersion, and faster recoil recovery.',
  },
  cryo_keycard: {
    id: 'cryo_keycard',
    name: 'Sub-Zero Cryo-Keycard',
    shortName: 'CRYO-KEYCARD',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'KEY CREDENTIAL (B1-05 Autopsy & Evidence Lab): Encrypted cryo-sector pass. Required alongside restored B1-07 Generator Power to unseal the B1-04 Freight Bulkhead descending to Sub-Level B2!',
  },
  unexposed_film_roll: {
    id: 'unexposed_film_roll',
    name: 'Unexposed Surveillance Film Roll',
    shortName: 'FILM ROLL',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#F4A261',
    description:
      'KEY EVIDENCE (B1-05 Autopsy Lab): Sealed 35mm forensic surveillance cassette. Develop at the Chemical Developing Bath [E] inside B1-03 Photographic Darkroom to reveal the B1-10 Archive Vault code!',
  },
  developed_vault_photo: {
    id: 'developed_vault_photo',
    name: 'Developed Archive Vault Photo',
    shortName: 'VAULT PHOTO',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#2EC4B6',
    description:
      'DEVELOPED PRINT (B1-03 Darkroom Bath): Crisp silver-halide surveillance print revealing the 4-digit keypad combination for B1-10 Specimen Archive Vault!',
  },
  fuse_400a: {
    id: 'fuse_400a',
    name: '400A Industrial Airlock Fuse',
    shortName: '400A FUSE',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#FFF3B0',
    description:
      'HEAVY BUS FUSE (B1-07 Main Power & Generator Hall): High-amperage industrial ceramic fuse. Socket into the B1-01 Decon Airlock Panel for an instant, clean no-combat Partner Rescue!',
  },
  neural_collar_schematic: {
    id: 'neural_collar_schematic',
    name: 'Neural Collar Limiter Schematic',
    shortName: 'COLLAR SCHEM.',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#C084FC',
    description:
      'CRITICAL BLUEPRINT (B1-14 Bio-Warden Containment Bay): Reveals Dr. Julian Thorne neck collar shorts out for ~7s under Flashbang / Arc Stun, and ONLY a Sub-Zero Cryo-Necrosis Neutralizer synthesized in B2 can permanently halt his cellular regeneration!',
  },
  keycard_morgue: {
    id: 'keycard_morgue',
    name: 'Blue Morgue & Containment Card',
    shortName: 'BLUE KEYCARD',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#38BDF8',
    description:
      'KEY CREDENTIAL (Floor B1): Chilled blue magnetic pass unlocking the B1 Holding Cells & Containment Corridor.',
  },
  keycard_armory: {
    id: 'keycard_armory',
    name: 'Red Tactical Armory Card',
    shortName: 'RED KEYCARD',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#D90429',
    description:
      'KEY CREDENTIAL (B1 Armory): High-security red clearance card unlocking restricted B2 Cryo-Synthesis Lab & heavy ordnance bulkheads.',
  },
  valve_handle: {
    id: 'valve_handle',
    name: 'Octagonal Cryo-Valve Handle',
    shortName: 'VALVE WHEEL',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#F4A261',
    description:
      'KEY COMPONENT: Cast-iron pressure manifold wheel required to regulate cryo-valves on the B2 Botanical Chemical Synthesizer.',
  },
  copper_wire: {
    id: 'copper_wire',
    name: 'High-Voltage Breaker Fuse',
    shortName: 'HV FUSE / WIRE',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#F4A261',
    description:
      'KEY COMPONENT: Braided copper bus & high-voltage relay fuse required to restore power at the B1 Main Generator Voltage Routing Panel.',
  },
  chem_reagent: {
    id: 'chem_reagent',
    name: 'Strain-09 Chemical Reagent',
    shortName: 'CHEM REAGENT',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#84CC16',
    description:
      'KEY REAGENT: Pressurized defoliant precursor flask. Combine with the Valve Wheel at the B2 Cryo-Synthesis Lab Synthesizer to produce Concentrated Herbicide.',
  },
  cryo_catalyst_base: {
    id: 'cryo_catalyst_base',
    name: 'Cryo-Catalyst Base',
    shortName: 'CRYO-CATALYST',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'KEY REAGENT (B2-04 Reagent & Catalyst Store): Sub-zero cryogenic solvent base. Combine with Botanical Extract inside the B2-05 Synthesis Centrifuge to craft the Cryo-Necrosis Neutralizer!',
  },
  botanical_extract: {
    id: 'botanical_extract',
    name: 'Purified Botanical Extract',
    shortName: 'BOTANICAL EXT.',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#84CC16',
    description:
      'KEY SPECIMEN REAGENT (B2-05 Sub-Zero Cryo-Synthesis Lab): Concentrated Strain-09 phyto-extract harvested from cryo pods & the Botanical Hydra. Combine with Cryo-Catalyst Base in the Synthesis Centrifuge!',
  },
  cryo_necrosis_neutralizer: {
    id: 'cryo_necrosis_neutralizer',
    name: 'Cryo-Necrosis Neutralizer',
    shortName: 'CRYO-NEUTRALIZER',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#2EC4B6',
    description:
      'SYNTHESIZED COMPOUND (B2-05 Synthesis Centrifuge): Sub-zero necrotic inhibitor crafted from Cryo-Catalyst Base + Botanical Extract. Dissolves B2-07 mutated vines and halts cellular regeneration!',
  },
  concentrated_herbicide: {
    id: 'concentrated_herbicide',
    name: 'Cryo-Necrosis Neutralizer',
    shortName: 'CRYO-NEUTRALIZER',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#2EC4B6',
    description:
      'SYNTHESIZED AGENT (B2-05 Synthesis Centrifuge): Cryogenic neutralizer compound capable of dissolving mutated vines across B2-07, purging the B2-13 Bio-Reactor Core, and shattering Apex Bio-Warden regeneration!',
  },
  necrogenesis_master_ledger: {
    id: 'necrogenesis_master_ledger',
    name: 'Necrogenesis Master Ledger',
    shortName: 'MASTER LEDGER',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#FACC15',
    description:
      'CRITICAL KEY EVIDENCE (B2-12 Executive Data Archive): Encrypted Aegis-Vanguard optical ledger exposing Boardroom weaponization of The Cradle, off-site Site-10 transfers, and Zero Hour cover-up orders!',
  },
  emblem_sun: {
    id: 'emblem_sun',
    name: 'Solar Sun Emblem Medallion',
    shortName: 'SUN EMBLEM',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: 'emblem_medallions_icon',
    accentColor: '#F4A261',
    description:
      'KEY MEDALLION (Floor 1F): Heavy gilded hexagonal medallion engraved with a radiant solar crest and directional pointer. Seat into the Main Atrium 3-Emblem Statue.',
  },
  emblem_moon: {
    id: 'emblem_moon',
    name: 'Crescent Moon Emblem Medallion',
    shortName: 'MOON EMBLEM',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: 'emblem_medallions_icon',
    accentColor: '#67E8F9',
    description:
      'KEY MEDALLION (Floor 1F): Brushed silver hexagonal medallion bearing a lunar crescent relief and compass notch. Seat into the Main Atrium 3-Emblem Statue.',
  },
  emblem_star: {
    id: 'emblem_star',
    name: 'Astral Star Emblem Medallion',
    shortName: 'STAR EMBLEM',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: 'emblem_medallions_icon',
    accentColor: '#FFF3B0',
    description:
      'KEY MEDALLION (Floor 1F): Engraved platinum hexagonal medallion inlaid with an 8-point astral star and compass notch. Seat into the Main Atrium 3-Emblem Statue.',
  },
  ballistic_vest: {
    id: 'ballistic_vest',
    name: 'Kevlar Ballistic Vest',
    shortName: 'BALLISTIC VEST',
    category: 'gear',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#2EC4B6',
    description:
      'ON-BODY ARMOR (Agent Vance): Trauma-plated tactical carrier that passively reduces incoming mutant & boss damage by 25%.',
  },
  hazmat_coat: {
    id: 'hazmat_coat',
    name: 'Reinforced Hazmat Coat',
    shortName: 'HAZMAT COAT',
    category: 'gear',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'ON-BODY SUIT (Dr. Rostova): Sealed bio-containment lab coat & teal harness that reduces Stage-1 Bio-Infection & caustic acid risk by 65%.',
  },
  tactical_flashlight: {
    id: 'tactical_flashlight',
    name: 'Tactical Shoulder Light',
    shortName: 'TAC-LIGHT',
    category: 'gear',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#FFF3B0',
    description:
      'ON-BODY UTILITY (Agent Vance): High-lumen shoulder CREE emitter [F] paired with calibrated Aim-Focus sights (+28% faster laser lock).',
  },
  bio_scanner: {
    id: 'bio_scanner',
    name: 'Biometric Pulse Scanner',
    shortName: 'BIO-SCANNER',
    category: 'gear',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#2EC4B6',
    description:
      'ON-BODY UTILITY (Dr. Rostova): Passively pings hidden pickups & clues through darkness and highlights mutant & boss weakpoints for +35% Focused crit damage.',
  },
  tactical_pouch: {
    id: 'tactical_pouch',
    name: 'Tactical Side Pouch',
    shortName: 'SIDE POUCH',
    category: 'upgrade',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: true,
    discardable: false,
    assetKey: 'side_pouch_icon',
    accentColor: '#2EC4B6',
    description:
      'EXPANSION GEAR: Clips onto your belt webbing to permanently unlock +2 active Field Backpack slots.',
  },
  drop_leg_holster: {
    id: 'drop_leg_holster',
    name: 'Drop-Leg Holster Strap',
    shortName: 'HOLSTER STRAP',
    category: 'upgrade',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: true,
    discardable: false,
    assetKey: null,
    accentColor: '#F4A261',
    description:
      'RIG EXPANSION: Unlocks On-Body Weapon Holster Slot [3] for Dr. Rostova, or unlocks Reserve Holster Slot [4] + 20% Faster Weapon Swap Speed for Agent Vance.',
  },
  bio_stimulant: {
    id: 'bio_stimulant',
    name: 'Bio-Stimulant Injector',
    shortName: 'BIO-STIMULANT',
    category: 'upgrade',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: true,
    discardable: false,
    assetKey: 'bio_stimulant_icon',
    accentColor: '#D90429',
    description:
      'PERMANENT ENHANCEMENT: Cellular stabilizer that permanently increases Max HP by +15 and immediately restores 25% vitality.',
  },
  field_manual: {
    id: 'field_manual',
    name: 'Tactical Field Manual',
    shortName: 'FIELD MANUAL',
    category: 'upgrade',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: true,
    discardable: false,
    assetKey: null,
    accentColor: '#F4A261',
    description:
      'PERMANENT TRAINING (Recoil & Speed Reload): Permanently grants +10% Firearm Damage and +15% faster Reload Speed.',
  },
  endurance_stim: {
    id: 'endurance_stim',
    name: 'Endurance Conditioning Stim',
    shortName: 'ENDURANCE STIM',
    category: 'upgrade',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: true,
    discardable: false,
    assetKey: null,
    accentColor: '#FFF3B0',
    description:
      'PERMANENT CONDITIONING: Cardiopulmonary ampoule that permanently increases Sprint Stamina capacity and recovery rate by +15%.',
  },
  lithium_battery: {
    id: 'lithium_battery',
    name: 'Lithium Battery Cell',
    shortName: 'LITHIUM CELL',
    category: 'gear',
    stackable: true,
    maxStack: 3,
    equippable: false,
    usable: true,
    discardable: true,
    assetKey: 'lithium_battery_icon',
    accentColor: '#FFF3B0',
    description:
      'HIGH-DENSITY CR123A CELL: Use from Backpack (or press [B]) to restore +80% Tactical Flashlight charge and restore full High-Output Beam.',
  },
  lens_repair_kit: {
    id: 'lens_repair_kit',
    name: 'Tactical Lens & Maintenance Kit',
    shortName: 'LENS KIT',
    category: 'gear',
    stackable: true,
    maxStack: 2,
    equippable: false,
    usable: true,
    discardable: true,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'OPTICAL MAINTENANCE POUCH: Repairs an Impact-Cracked Flashlight Lens and provides +40% backup cell charge (Safe Room Workbenches also repair lenses!).',
  },
  vibro_blade: {
    id: 'vibro_blade',
    name: 'Reinforced Vibro-Blade [NG+]',
    shortName: 'VIBRO-BLADE',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    equippable: true,
    usable: false,
    discardable: false,
    assetKey: 'combat_knife_icon',
    accentColor: '#F472B6',
    description:
      'NG+ HARDCORE VAULT MELEE: Ultrasonic high-frequency tactical blade (44 DMG, 0.85 AP, 1.7x Limb Sever, 2.6x Backstab). Silent CQB slashes slice straight through Riot-Husk ballistic shields!',
  },
  overcharged_baton: {
    id: 'overcharged_baton',
    name: 'Overcharged Arc Baton [NG+]',
    shortName: 'ARC BATON+',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    equippable: true,
    usable: false,
    discardable: false,
    assetKey: 'arc_stun_baton_icon',
    accentColor: '#67E8F9',
    description:
      'NG+ HARDCORE VAULT MELEE: High-voltage capacitor baton (34 DMG, 2.0s Stun, +25% Stun Vulnerability, 0.65 AP). Cracks Riot-Husk armor and electro-staggers close-quarters packs!',
  },
  smg_infinite: {
    id: 'smg_infinite',
    name: 'Infinite-Ammo Tactical SMG [NG+]',
    shortName: 'INF. TAC-SMG',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    equippable: true,
    usable: false,
    discardable: false,
    assetKey: 'tactical_smg_icon',
    accentColor: '#FACC15',
    description:
      'NG+ NIGHTMARE / RANK S VAULT WEAPON: Custom 40-round self-cycling PDW with bottomless reserve ammunition! Press [R] anytime for a free reload.',
  },
  rail_pistol: {
    id: 'rail_pistol',
    name: 'Prototype Pulse Sidearm',
    shortName: 'PULSE SIDEARM',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    equippable: true,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'M-04 / E-04 PROTOTYPE PULSE SIDEARM: Self-recharging 10-shot capacitor sidearm (42 DMG, 20% cryo micro-slow, 0.70 AP). Fires armor-piercing cyan pulse slugs!',
  },
  aegis_disruptor: {
    id: 'aegis_disruptor',
    name: 'AEGIS-00 Gravity/Shock Disruptor',
    shortName: 'AEGIS-00',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    equippable: true,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#C084FC',
    description:
      'ULTIMATE SECTOR 00 REWARD: Fires devastating wide-arc cyan-violet shockwaves that vaporize swarms & stagger bosses! Infinite recharging capacitor & EXEMPT from NG+ Escalation!',
  },
  upgrade_laser_focus: {
    id: 'upgrade_laser_focus',
    name: 'Tactical Laser-Focus Module [NG+]',
    shortName: 'LASER-FOCUS',
    category: 'upgrade',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: true,
    discardable: false,
    assetKey: null,
    accentColor: '#2EC4B6',
    description:
      'NG+ STANDARD VAULT MODULE: Combine with any firearm (or USE directly) for permanent +35% faster critical Aim-Focus lock and tighter crosshair reticle!',
  },
  tarnished_bone_key: {
    id: 'tarnished_bone_key',
    name: 'Tarnished Bone Key',
    shortName: 'BONE KEY',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#FACC15',
    description:
      'NG+ ANOMALY KEY: Warm brass key shaped like a dog bone, fished out of the Breakroom Kibble Microwave. Fits a paw-stamped hatch behind the B2 Reactor Console!',
  },
  stellar_capacitor_1: {
    id: 'stellar_capacitor_1',
    name: 'Glowing Stellar Capacitor #1',
    shortName: 'CAPACITOR #1',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'NG+ SUB-BAND 99.9 ARTIFACT (1/3): Recovered from the 1F-05 Greenhouse bioluminescent fern. Hums with an extraterrestrial cyan harmonic.',
  },
  stellar_capacitor_2: {
    id: 'stellar_capacitor_2',
    name: 'Glowing Stellar Capacitor #2',
    shortName: 'CAPACITOR #2',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'NG+ SUB-BAND 99.9 ARTIFACT (2/3): Recovered inside B1-06 Morgue Drawer #09. Resonates toward the 1F-04 Main Atrium Skylight.',
  },
  stellar_capacitor_3: {
    id: 'stellar_capacitor_3',
    name: 'Glowing Stellar Capacitor #3',
    shortName: 'CAPACITOR #3',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#67E8F9',
    description:
      'NG+ SUB-BAND 99.9 ARTIFACT (3/3): Recovered behind the frozen service grate in B2-08 Thermal Ventilation Bay. Bring all 3 beneath the 1F-04 Atrium Skylight!',
  },
  architect_override_card: {
    id: 'architect_override_card',
    name: 'Architect Override Keycard [00]',
    shortName: 'ARCHITECT 00',
    category: 'key',
    stackable: false,
    maxStack: 1,
    equippable: false,
    usable: false,
    discardable: false,
    assetKey: null,
    accentColor: '#C084FC',
    description:
      '100% MASTERY CREDENTIAL: Hidden behind the Sliding Bookshelf in 1F Security Checkpoint. Unseals the private elevator descending into SECTOR 00!',
  },
};

export interface CombineResult {
  resultItemId: ItemId;
  resultQuantity: number;
  message: string;
}

export function matchWeaponUpgradeCombine(
  a: ItemId,
  b: ItemId,
):
  | 'upgrade_extended_barrel'
  | 'upgrade_reinforced_stock'
  | 'upgrade_custom_parts'
  | 'upgrade_laser_focus'
  | null {
  const sidearms = new Set<ItemId>([
    'pistol_9mm',
    'revolver_38',
    'magnum_44',
    'rail_pistol',
  ]);
  const heavies = new Set<ItemId>([
    'shotgun_riot',
    'smg_compact',
    'smg_infinite',
  ]);

  if (
    (a === 'upgrade_extended_barrel' && sidearms.has(b)) ||
    (b === 'upgrade_extended_barrel' && sidearms.has(a))
  ) {
    return 'upgrade_extended_barrel';
  }
  if (
    (a === 'upgrade_reinforced_stock' && heavies.has(b)) ||
    (b === 'upgrade_reinforced_stock' && heavies.has(a))
  ) {
    return 'upgrade_reinforced_stock';
  }
  if (
    (a === 'upgrade_custom_parts' && isWeaponItem(b)) ||
    (b === 'upgrade_custom_parts' && isWeaponItem(a))
  ) {
    return 'upgrade_custom_parts';
  }
  if (
    (a === 'upgrade_laser_focus' && isWeaponItem(b)) ||
    (b === 'upgrade_laser_focus' && isWeaponItem(a))
  ) {
    return 'upgrade_laser_focus';
  }
  return null;
}

export function getCombineRecipe(
  a: ItemId,
  b: ItemId,
  opts?: {
    operativeId?: OperativeId;
    difficulty?: DifficultyId | 'assisted';
    equippedWeapon?: EquippedWeapon;
    holsters?: (WeaponItemId | null)[];
    launcherAmmoMode?: GrenadeLauncherAmmoMode;
    extraCraftedAmmo?: number;
  },
): CombineResult | null {
  const pair = [a, b].sort().join('+');
  const op = opts?.operativeId ?? 'vance';
  const diff = opts?.difficulty ?? 'standard';
  const isHcOrNm = diff === 'hardcore' || diff === 'nightmare';
  const eq = opts?.equippedWeapon ?? 'pistol_9mm';
  const holsters = opts?.holsters ?? [];
  const bonusYield = op === 'elena';
  const outfitBonus = opts?.extraCraftedAmmo ?? 0;

  if (pair === 'green_herb+green_herb') {
    return {
      resultItemId: 'enhanced_biogel',
      resultQuantity: 1,
      message: 'Synthesized Enhanced Bio-Gel (High-Potency ECG Heal).',
    };
  }
  if (pair === 'green_herb+red_herb') {
    return {
      resultItemId: 'full_biogel',
      resultQuantity: 1,
      message:
        'Synthesized Full Bio-Gel (100% Heal + Purges Poison & Bio-Infection).',
    };
  }
  if (pair === 'blue_herb+green_herb') {
    return {
      resultItemId: 'detox_bio_booster',
      resultQuantity: 1,
      message:
        'Synthesized Detox Bio-Booster (+40% HP, Cures TOXIC/Infection & Grants 20s 25% DMG Reduction)!',
    };
  }
  if (pair === 'chem_fluid+green_herb') {
    return {
      resultItemId: 'med_spray',
      resultQuantity: 1,
      message: 'Synthesized First-Aid Med-Spray (Restores 65% HP)!',
    };
  }
  if (pair === 'chem_fluid+scrap_metal') {
    const qty = isHcOrNm
      ? 4
      : Math.min(6, (op === 'vance' ? 6 : 5) + outfitBonus);
    return {
      resultItemId: 'ammo_9mm',
      resultQuantity: qty,
      message:
        op === 'vance' && !isHcOrNm
          ? `Field Contractor press: Crafted +${qty} 9mm Tactical Rounds!`
          : `Crafted +${qty} 9mm Tactical Rounds!`,
    };
  }
  if (pair === 'gunpowder+scrap_metal') {
    const qty = 4 + outfitBonus;
    return {
      resultItemId: 'ammo_shotgun',
      resultQuantity: qty,
      message: `Pressed +${qty} 12-Gauge Buckshot Shells!`,
    };
  }
  if (pair === 'high_grade_gunpowder+scrap_metal') {
    return {
      resultItemId: 'frag_grenade',
      resultQuantity: 2,
      message: 'Assembled +2 M67 Shrapnel Grenades [Hold X]!',
    };
  }
  if (pair === 'casings+scrap_metal') {
    const qty = isHcOrNm
      ? 4
      : Math.min(6, (op === 'vance' ? 6 : 5) + outfitBonus);
    return {
      resultItemId: 'ammo_9mm',
      resultQuantity: qty,
      message: `Re-cased +${qty} 9mm Tactical Rounds!`,
    };
  }
  if (pair === 'blue_herb+chem_fluid') {
    const qty = (op === 'elena' ? 4 : 3) + outfitBonus;
    return {
      resultItemId: 'ammo_cryo_cell',
      resultQuantity: qty,
      message: `Synthesized +${qty} Cryo-Rifle Cells!`,
    };
  }
  if (pair === 'blue_herb+high_grade_gunpowder') {
    const qty = (bonusYield ? 4 : 3) + outfitBonus;
    return {
      resultItemId: 'ammo_acid_rounds',
      resultQuantity: qty,
      message: `Synthesized +${qty} 40mm Corrosive Acid Rounds for Rotary Grenade Launcher!`,
    };
  }
  if (pair === 'high_grade_gunpowder+red_herb') {
    const qty = (bonusYield ? 4 : 3) + outfitBonus;
    return {
      resultItemId: 'ammo_incendiary_rounds',
      resultQuantity: qty,
      message: `Synthesized +${qty} 40mm Thermite Incendiary Rounds for Rotary Grenade Launcher!`,
    };
  }
  if (pair === 'casings+high_grade_gunpowder') {
    const preferMagnum =
      eq === 'magnum_44' ||
      (eq !== 'shotgun_riot' &&
        holsters.includes('magnum_44') &&
        !holsters.includes('shotgun_riot'));
    if (preferMagnum) {
      const qty = (bonusYield ? 7 : 5) + outfitBonus;
      return {
        resultItemId: 'ammo_magnum',
        resultQuantity: qty,
        message: `Hand-pressed +${qty} Heavy .44 Magnum Armor-Piercing Rounds!`,
      };
    }
    const qty = (bonusYield ? 8 : 6) + outfitBonus;
    return {
      resultItemId: 'ammo_shotgun',
      resultQuantity: qty,
      message: `Hand-pressed +${qty} 12-Gauge Buckshot Shotgun Shells!`,
    };
  }
  if (pair === 'gunpowder+high_grade_gunpowder') {
    const hasLauncher =
      eq === 'grenade_launcher' || holsters.includes('grenade_launcher');
    if (hasLauncher && eq !== 'magnum_44') {
      const roundId =
        opts?.launcherAmmoMode === 'incendiary'
          ? 'ammo_incendiary_rounds'
          : 'ammo_acid_rounds';
      const qty = (bonusYield ? 4 : 3) + outfitBonus;
      return {
        resultItemId: roundId,
        resultQuantity: qty,
        message: `Synthesized +${qty} ${ITEM_REGISTRY[roundId].name}!`,
      };
    }
    const qty = (bonusYield ? 7 : 5) + outfitBonus;
    return {
      resultItemId: 'ammo_magnum',
      resultQuantity: qty,
      message: `Blended High-Grade propellant: Crafted +${qty} .44 Magnum Rounds!`,
    };
  }
  if (pair === 'casings+gunpowder') {
    if (eq === 'smg_compact' || eq === 'smg_infinite') {
      const qty = (bonusYield ? 24 : 18) + outfitBonus;
      return {
        resultItemId: 'ammo_smg',
        resultQuantity: qty,
        message: bonusYield
          ? `Virologist precision press: Crafted +${qty} SMG Subsonic rounds!`
          : `Hand-pressed +${qty} 9mm Subsonic SMG rounds.`,
      };
    }

    const prefer38 =
      eq === 'revolver_38' ||
      (eq !== 'pistol_9mm' &&
        (holsters.includes('revolver_38') || op === 'elena'));
    if (prefer38) {
      const qty = isHcOrNm
        ? 4
        : Math.min(6, (bonusYield ? 6 : 5) + outfitBonus);
      return {
        resultItemId: 'ammo_38',
        resultQuantity: qty,
        message:
          bonusYield && !isHcOrNm
            ? `Virologist precision press: Crafted +${qty} .38 Special rounds!`
            : `Hand-pressed +${qty} .38 Special cylinder rounds.`,
      };
    }
    const qty = isHcOrNm
      ? 4
      : Math.min(6, (bonusYield ? 6 : 5) + outfitBonus);
    return {
      resultItemId: 'ammo_9mm',
      resultQuantity: qty,
      message:
        bonusYield && !isHcOrNm
          ? `Virologist precision press: Crafted +${qty} 9mm Parabellum rounds!`
          : `Hand-pressed +${qty} rounds of 9mm Parabellum Ammunition.`,
    };
  }
  return null;
}

let uidCounter = 1;
export function nextSlotUid(): string {
  uidCounter += 1;
  return `slot_${Date.now()}_${uidCounter}`;
}

export function getStartingReserveAmmo(
  operativeId: OperativeId,
  difficulty: DifficultyId | 'assisted' = 'standard',
): number {
  if (operativeId === 'elena') {
    if (difficulty === 'assisted') return 4;
    if (difficulty === 'hardcore') return 2;
    if (difficulty === 'nightmare') return 0;
    return 3;
  }
  if (difficulty === 'assisted') return 8;
  if (difficulty === 'hardcore') return 4;
  if (difficulty === 'nightmare') return 0;
  return 6;
}

export function createStarterInventory(
  startingReserveAmmo: number,
  operativeId: OperativeId = 'vance',
  difficulty: DifficultyId = 'standard',
  opts?: {overrideReserveAmmo?: number; outfitId?: OutfitId},
): (InventorySlot | null)[] {
  void startingReserveAmmo;
  const spec = OPERATIVE_SPECS[operativeId];
  const starterDisks = DIFFICULTY_SPECS[difficulty].starterSaveDisks;
  const slots: (InventorySlot | null)[] = Array(spec.baseBackpackSlots).fill(
    null,
  );
  const reserveAmt =
    opts?.overrideReserveAmmo !== undefined
      ? opts.overrideReserveAmmo
      : getStartingReserveAmmo(operativeId, difficulty);
  const outfitMods = getOutfitCombatMods(
    operativeId,
    opts?.outfitId ?? 'standard_issue',
  );

  if (operativeId === 'elena') {
    let nextIdx = 0;
    if (reserveAmt > 0) {
      slots[nextIdx++] = {
        uid: nextSlotUid(),
        itemId: 'ammo_38',
        quantity: reserveAmt,
      };
    }
    slots[nextIdx++] = {
      uid: nextSlotUid(),
      itemId: 'green_herb',
      quantity: 1,
    };
    slots[nextIdx++] = {
      uid: nextSlotUid(),
      itemId: 'blue_herb',
      quantity: 1,
    };
    slots[nextIdx++] = {
      uid: nextSlotUid(),
      itemId: 'lithium_battery',
      quantity: 1,
    };
    if (outfitMods.startingCryoCells > 0 && nextIdx < slots.length) {
      slots[nextIdx++] = {
        uid: nextSlotUid(),
        itemId: 'cryo_canister',
        quantity: outfitMods.startingCryoCells,
      };
    }
    if (starterDisks > 0 && nextIdx < slots.length) {
      slots[nextIdx] = {
        uid: nextSlotUid(),
        itemId: 'save_disk',
        quantity: starterDisks,
      };
    }
  } else {
    let nextIdx = 0;
    if (reserveAmt > 0) {
      slots[nextIdx++] = {
        uid: nextSlotUid(),
        itemId: 'ammo_9mm',
        quantity: reserveAmt,
      };
    }
    if (difficulty !== 'nightmare' && nextIdx < slots.length) {
      slots[nextIdx++] = {
        uid: nextSlotUid(),
        itemId: 'flashbang',
        quantity: 1,
      };
    }
    if (starterDisks > 0 && nextIdx < slots.length) {
      slots[nextIdx] = {
        uid: nextSlotUid(),
        itemId: 'save_disk',
        quantity: starterDisks,
      };
    }
  }
  return slots;
}

export function resizeBackpackSlots(
  slots: (InventorySlot | null)[],
  targetCapacity: number,
): (InventorySlot | null)[] {
  const next = slots.map((s) => (s ? {...s} : null));
  while (next.length < targetCapacity) {
    next.push(null);
  }
  return next;
}

export function addItemToSlots(
  slots: (InventorySlot | null)[],
  itemId: ItemId,
  quantity: number,
): {updated: (InventorySlot | null)[]; added: boolean; remaining: number} {
  const meta = ITEM_REGISTRY[itemId];
  const next = slots.map((s) => (s ? {...s} : null));
  let remaining = Math.max(0, quantity);

  if (meta.stackable) {
    for (let i = 0; i < next.length && remaining > 0; i++) {
      const slot = next[i];
      if (slot && slot.itemId === itemId && slot.quantity < meta.maxStack) {
        const space = meta.maxStack - slot.quantity;
        const delta = Math.min(space, remaining);
        slot.quantity += delta;
        remaining -= delta;
      }
    }
  }

  while (remaining > 0) {
    const emptyIdx = next.findIndex((s) => s === null);
    if (emptyIdx === -1) {
      return {
        updated: next,
        added: remaining < quantity,
        remaining,
      };
    }
    const batch = meta.stackable ? Math.min(meta.maxStack, remaining) : 1;
    next[emptyIdx] = {
      uid: nextSlotUid(),
      itemId,
      quantity: batch,
    };
    remaining -= batch;
  }

  return {updated: next, added: true, remaining: 0};
}

export function addItemToUnlimitedVault(
  slots: (InventorySlot | null)[],
  itemId: ItemId,
  quantity: number,
  minDisplaySlots = 12,
): {updated: (InventorySlot | null)[]; added: boolean} {
  const meta = ITEM_REGISTRY[itemId];
  const next = slots.map((s) => (s ? {...s} : null));
  let remaining = Math.max(0, quantity);

  if (meta.stackable) {
    for (let i = 0; i < next.length && remaining > 0; i++) {
      const slot = next[i];
      if (slot && slot.itemId === itemId && slot.quantity < meta.maxStack) {
        const space = meta.maxStack - slot.quantity;
        const delta = Math.min(space, remaining);
        slot.quantity += delta;
        remaining -= delta;
      }
    }
  }

  while (remaining > 0) {
    const batch = meta.stackable ? Math.min(meta.maxStack, remaining) : 1;
    const newSlot: InventorySlot = {
      uid: nextSlotUid(),
      itemId,
      quantity: batch,
    };
    const emptyIdx = next.findIndex((s) => s === null);
    if (emptyIdx !== -1) {
      next[emptyIdx] = newSlot;
    } else {
      next.push(newSlot);
    }
    remaining -= batch;
  }

  while (next.length < minDisplaySlots) {
    next.push(null);
  }

  return {updated: next, added: true};
}

export function compactVaultSlots(
  slots: (InventorySlot | null)[],
  minDisplaySlots = 12,
): (InventorySlot | null)[] {
  const next = slots.map((s) => (s ? {...s} : null));
  while (
    next.length > minDisplaySlots &&
    next[next.length - 1] === null &&
    next[next.length - 2] === null
  ) {
    next.pop();
  }
  while (next.length < minDisplaySlots) {
    next.push(null);
  }
  return next;
}

export function countItemInSlots(
  slots: (InventorySlot | null)[],
  itemId: ItemId,
): number {
  let total = 0;
  for (const s of slots) {
    if (s && s.itemId === itemId) total += s.quantity;
  }
  return total;
}

export function consumeItemFromSlots(
  slots: (InventorySlot | null)[],
  itemId: ItemId,
  amount: number,
): {updated: (InventorySlot | null)[]; consumed: number} {
  const next = slots.map((s) => (s ? {...s} : null));
  let needed = amount;
  for (let i = 0; i < next.length && needed > 0; i++) {
    const s = next[i];
    if (s && s.itemId === itemId) {
      const take = Math.min(s.quantity, needed);
      s.quantity -= take;
      needed -= take;
      if (s.quantity <= 0) {
        next[i] = null;
      }
    }
  }
  return {updated: next, consumed: amount - needed};
}

export interface FieldCraftIngredientReq {
  itemId: 'green_herb' | 'blue_herb' | 'chem_fluid' | 'scrap_metal';
  qty: number;
}

export interface FieldCraftRecipeSpec {
  id: FieldCraftRecipeId;
  name: string;
  shortName: string;
  resultItemId: ItemId | 'decoy_pair';
  baseYield: number;
  baseDurationSec: number;
  favoredBy: OperativeId | null;
  accentColor: string;
  ingredients: FieldCraftIngredientReq[];
  effectSummary: string;
}

export const FIELD_CRAFT_RECIPES: FieldCraftRecipeSpec[] = [
  {
    id: 'craft_med_spray',
    name: 'First-Aid Med-Spray',
    shortName: 'MED SPRAY',
    resultItemId: 'med_spray',
    baseYield: 1,
    baseDurationSec: 1.8,
    favoredBy: 'elena',
    accentColor: '#2EC4B6',
    ingredients: [
      {itemId: 'green_herb', qty: 1},
      {itemId: 'chem_fluid', qty: 1},
    ],
    effectSummary:
      'Restores 65% HP immediately if injured (or stashes usable Med-Spray).',
  },
  {
    id: 'craft_detox_booster',
    name: 'Detox Bio-Booster',
    shortName: 'DETOX BOOSTER',
    resultItemId: 'detox_bio_booster',
    baseYield: 1,
    baseDurationSec: 1.6,
    favoredBy: 'elena',
    accentColor: '#10B981',
    ingredients: [
      {itemId: 'green_herb', qty: 1},
      {itemId: 'blue_herb', qty: 1},
    ],
    effectSummary:
      'Restores 40% HP, cures TOXIC & Bio-Infection, grants 20s of 25% DMG reduction.',
  },
  {
    id: 'craft_ammo_9mm',
    name: '9mm Tactical Rounds',
    shortName: '9MM ROUNDS',
    resultItemId: 'ammo_9mm',
    baseYield: 5,
    baseDurationSec: 2.0,
    favoredBy: 'vance',
    accentColor: '#F4A261',
    ingredients: [
      {itemId: 'scrap_metal', qty: 1},
      {itemId: 'chem_fluid', qty: 1},
    ],
    effectSummary:
      'Crafts up to 6x 9mm Tactical Rounds (4x on Hardcore/Nightmare).',
  },
  {
    id: 'craft_ammo_shotgun',
    name: '12-Gauge Buckshot',
    shortName: '12G BUCKSHOT',
    resultItemId: 'ammo_shotgun',
    baseYield: 4,
    baseDurationSec: 2.2,
    favoredBy: 'vance',
    accentColor: '#D90429',
    ingredients: [
      {itemId: 'scrap_metal', qty: 2},
      {itemId: 'chem_fluid', qty: 1},
    ],
    effectSummary:
      'Crafts 4x 12-Gauge Buckshot Shells for Pump-Action Riot Shotgun.',
  },
  {
    id: 'craft_acoustic_decoy',
    name: 'Acoustic Glass Decoy',
    shortName: 'GLASS DECOY',
    resultItemId: 'decoy_pair',
    baseYield: 2,
    baseDurationSec: 1.6,
    favoredBy: null,
    accentColor: '#F59E0B',
    ingredients: [
      {itemId: 'scrap_metal', qty: 1},
      {itemId: 'blue_herb', qty: 1},
    ],
    effectSummary:
      'Directly replenishes +2 [G] throwable Acoustic Glass Decoys (300px lure).',
  },
  {
    id: 'craft_shrapnel_grenade',
    name: 'M67 Shrapnel Grenade',
    shortName: 'SHRAPNEL GREN',
    resultItemId: 'frag_grenade',
    baseYield: 2,
    baseDurationSec: 2.0,
    favoredBy: 'vance',
    accentColor: '#EF4444',
    ingredients: [
      {itemId: 'scrap_metal', qty: 2},
      {itemId: 'chem_fluid', qty: 1},
    ],
    effectSummary:
      'Crafts 2x [X] Shrapnel Grenades (1.5s fuse, 150px lethal shrapnel blast).',
  },
  {
    id: 'craft_cryo_cells',
    name: 'Cryo-Rifle Cells',
    shortName: 'CRYO CELLS',
    resultItemId: 'ammo_cryo_cell',
    baseYield: 3,
    baseDurationSec: 2.4,
    favoredBy: 'elena',
    accentColor: '#67E8F9',
    ingredients: [
      {itemId: 'blue_herb', qty: 1},
      {itemId: 'chem_fluid', qty: 2},
    ],
    effectSummary:
      'Crafts 3x Cryo-Rifle Cells (+1 bonus = 4 total for Dr. Elena Rostova!). Slows Husks & interrupts Bio-Warden wind-ups.',
  },
  {
    id: 'craft_cryo_canister',
    name: 'Cryo-Freeze Canister',
    shortName: 'CRYO CANISTER',
    resultItemId: 'cryo_canister',
    baseYield: 2,
    baseDurationSec: 1.9,
    favoredBy: 'elena',
    accentColor: '#22D3EE',
    ingredients: [
      {itemId: 'blue_herb', qty: 1},
      {itemId: 'chem_fluid', qty: 1},
    ],
    effectSummary:
      'Crafts 2x Cryo-Freeze Canisters: ruptures into a 140px sub-zero cloud for 3.0s solid cryo freeze.',
  },
  {
    id: 'craft_shock_snare',
    name: 'Shock-Wire Snare',
    shortName: 'SHOCK SNARE',
    resultItemId: 'shock_wire_snare',
    baseYield: 1,
    baseDurationSec: 2.2,
    favoredBy: 'vance',
    accentColor: '#38BDF8',
    ingredients: [
      {itemId: 'scrap_metal', qty: 2},
      {itemId: 'blue_herb', qty: 1},
    ],
    effectSummary:
      'Deployable trap [T / USE]: stuns next crossing enemy 3.0s & cancels Attack Token + telegraph!',
  },
];

export function computeFieldCraftDuration(
  recipe: FieldCraftRecipeSpec,
  operativeId: OperativeId,
  isSafeRoom: boolean,
): number {
  let mult = 1.0;
  if (isSafeRoom) mult *= 0.5;
  if (recipe.favoredBy === operativeId) mult *= 0.75;
  return Math.round(recipe.baseDurationSec * mult * 100) / 100;
}

export function getFieldCraftYield(
  recipe: FieldCraftRecipeSpec,
  operativeId: OperativeId,
  difficulty: DifficultyId | 'assisted' = 'standard',
): number {
  const isHcOrNm = difficulty === 'hardcore' || difficulty === 'nightmare';
  if (recipe.id === 'craft_ammo_9mm') {
    if (isHcOrNm) return 4;
    return operativeId === 'vance' ? 6 : 5;
  }
  if (recipe.id === 'craft_cryo_cells' && operativeId === 'elena') {
    return recipe.baseYield + 1; // 4 total
  }
  return recipe.baseYield;
}

export function canCraftFieldRecipe(
  recipe: FieldCraftRecipeSpec,
  slots: (InventorySlot | null)[],
): boolean {
  return recipe.ingredients.every(
    (req) => countItemInSlots(slots, req.itemId) >= req.qty,
  );
}
