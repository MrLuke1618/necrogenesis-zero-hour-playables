import {getConfig} from '../constants';
import {
  EquippedWeapon,
  ItemId,
  OperativeId,
  OperativeUpgrades,
  WeaponId,
  WeaponItemId,
} from './types';

export interface OperativeSpec {
  id: OperativeId;
  fullName: string;
  shortName: string;
  callsign: string;
  scenarioCode: 'SCENARIO A' | 'SCENARIO B';
  scenarioLabel: string;
  roleTitle: string;
  specializationBadge: string;
  accentColor: string;
  baseMaxHp: number;
  baseBackpackSlots: number;
  baseHolsterSlots: number;
  maxPossibleHolsters: number;
  baseFirearmDamagePct: number;
  baseReloadSpeedPct: number;
  baseFocusTimeMultiplier: number;
  baseWalkSpeedMultiplier: number;
  baseSprintBonusPct: number;
  baseStaminaRegenBonusPct: number;
  healingEfficiencyPct: number;
  physicalDamageTakenMultiplier: number;
  infectionChanceMultiplier: number;
  hasBioScanner: boolean;
  starterHolsters: [
    WeaponItemId | null,
    WeaponItemId | null,
    WeaponItemId | null,
    WeaponItemId | null,
  ];
  starterPrimaryAmmoId: 'ammo_9mm' | 'ammo_38';
  starterReserveAmmoBonus: number;
  bodyGearItemId: ItemId;
  bodyGearSummary: string;
  utilityGearItemId: ItemId;
  utilityGearSummary: string;
  strengths: string[];
  weaknesses: string[];
  comparisonBars: {
    firepower: number;
    vitality: number;
    mobility: number;
    capacity: number;
    science: number;
  };
}

export const DEFAULT_UPGRADES: OperativeUpgrades = {
  pouchCount: 0,
  holsterStrapUnlocked: false,
  bioStimCount: 0,
  fieldManualCount: 0,
  enduranceStimCount: 0,
};

export const OPERATIVE_SPECS: Record<OperativeId, OperativeSpec> = {
  vance: {
    id: 'vance',
    fullName: 'MARCUS VANCE',
    shortName: 'M. VANCE',
    callsign: 'RECON-01',
    scenarioCode: 'SCENARIO A',
    scenarioLabel: 'SCENARIO A // "THE CLEANER\'S REGRET"',
    roleTitle: 'Tactical Security Contractor — "The Cleaner\'s Regret"',
    specializationBadge: 'SCENARIO A // "THE CLEANER\'S REGRET"',
    accentColor: '#FFF3B0',
    baseMaxHp: 105,
    baseBackpackSlots: 6,
    baseHolsterSlots: 3,
    maxPossibleHolsters: 4,
    baseFirearmDamagePct: 115,
    baseReloadSpeedPct: 30,
    baseFocusTimeMultiplier: 0.76,
    baseWalkSpeedMultiplier: 1.0,
    baseSprintBonusPct: 0,
    baseStaminaRegenBonusPct: -8,
    healingEfficiencyPct: 100,
    physicalDamageTakenMultiplier: 0.84,
    infectionChanceMultiplier: 1.0,
    hasBioScanner: false,
    starterHolsters: ['pistol_9mm', 'combat_knife', null, null],
    starterPrimaryAmmoId: 'ammo_9mm',
    starterReserveAmmoBonus: 0,
    bodyGearItemId: 'ballistic_vest',
    bodyGearSummary: 'Ballistic Kevlar Vest (-25% Physical Husk Damage)',
    utilityGearItemId: 'tactical_flashlight',
    utilityGearSummary: 'Security Override Card + Fast Laser Lock',
    strengths: [
      'SCENARIO A: Deploys at 1F-01 Front Gate; 1F-11 Armory yields Riot Shotgun',
      '+15% Firearm Damage, +30% Reload Speed & 3 Quick-Slots [Keys 1–3]',
      '105 Max HP + Kevlar Vest mitigation & early B1 Armory Shutter override',
    ],
    weaknesses: [
      'Compact 6-Slot Backpack & standard 100% herb healing potency',
      'Slot [4] reserve-locked until Strap; lacks Bio-Scanner & early B2 Cryo-Lab',
    ],
    comparisonBars: {
      firepower: 62,
      vitality: 58,
      mobility: 44,
      capacity: 42,
      science: 28,
    },
  },
  elena: {
    id: 'elena',
    fullName: 'DR. ELENA ROSTOVA',
    shortName: 'DR. ROSTOVA',
    callsign: 'BIO-SCI-04',
    scenarioCode: 'SCENARIO B',
    scenarioLabel: 'SCENARIO B // "THE CATALYST\'S ARCHITECT"',
    roleTitle: 'Lead Biochemist — "The Catalyst\'s Architect"',
    specializationBadge: 'SCENARIO B // "THE CATALYST\'S ARCHITECT"',
    accentColor: '#2EC4B6',
    baseMaxHp: 85,
    baseBackpackSlots: 8,
    baseHolsterSlots: 2,
    maxPossibleHolsters: 3,
    baseFirearmDamagePct: 85,
    baseReloadSpeedPct: -12,
    baseFocusTimeMultiplier: 1.12,
    baseWalkSpeedMultiplier: 1.04,
    baseSprintBonusPct: 15,
    baseStaminaRegenBonusPct: 15,
    healingEfficiencyPct: 125,
    physicalDamageTakenMultiplier: 1.0,
    infectionChanceMultiplier: 0.35,
    hasBioScanner: true,
    starterHolsters: ['revolver_38', 'stun_baton', null, null],
    starterPrimaryAmmoId: 'ammo_38',
    starterReserveAmmoBonus: 0,
    bodyGearItemId: 'hazmat_coat',
    bodyGearSummary: 'Hazmat Lab Coat (-65% Bio-Infection Chance)',
    utilityGearItemId: 'bio_scanner',
    utilityGearSummary: 'Lab Access Badge + Bio-Scanner Weakpoint Ping',
    strengths: [
      'SCENARIO B: Deploys in 1F-05 Greenhouse; 1F-11 yields Stun Coil + SMG',
      '8-Slot Field Backpack, +15% Sprint & +25% Herb/Bio-Gel Healing Potency',
      'Bio-Scanner pings pickups/weakpoints; Badge unlocks early B2 Cryo-Lab',
    ],
    weaknesses: [
      'Vulnerable 85 Max HP & -15% civilian firearm damage / slower reload',
      '2 Quick-Slots [Keys 1–2] (Slot [3] via Strap); needs Generator for B1 Armory',
    ],
    comparisonBars: {
      firepower: 34,
      vitality: 36,
      mobility: 58,
      capacity: 64,
      science: 68,
    },
  },
};

export interface ComputedOperativeStats {
  spec: OperativeSpec;
  maxHp: number;
  baseMaxHpScaled: number;
  maxStamina: number;
  backpackCapacity: number;
  unlockedHolsterCount: number;
  firearmDamageMultiplier: number;
  firearmDamageTotalPct: number;
  reloadDurationSec: number;
  reloadSpeedTotalPct: number;
  focusChargeSec: number;
  walkSpeed: number;
  sprintMultiplier: number;
  staminaRegenRate: number;
  swapCooldownSec: number;
  healingMultiplier: number;
}

export function computeOperativeStats(
  operativeId: OperativeId,
  upgrades: OperativeUpgrades = DEFAULT_UPGRADES,
  unlockedHolster3 = false,
): ComputedOperativeStats {
  const spec = OPERATIVE_SPECS[operativeId] ?? OPERATIVE_SPECS.vance;
  const bonusMaxHp = upgrades.bioStimCount * 15;
  const bonusStaminaPct = upgrades.enduranceStimCount * 15;
  const bonusBackpackSlots = upgrades.pouchCount * 2;
  const bonusFirearmDamagePct = upgrades.fieldManualCount * 10;
  const bonusReloadSpeedPct = upgrades.fieldManualCount * 15;
  const bonusSwapSpeedPct =
    operativeId === 'vance' && upgrades.holsterStrapUnlocked ? 20 : 0;
  const hasHolster3 = unlockedHolster3 || upgrades.holsterStrapUnlocked;

  const configHealthScale = getConfig('maxHealth') / 100;
  const baseMaxHpScaled = Math.round(spec.baseMaxHp * configHealthScale);
  const maxHp = baseMaxHpScaled + bonusMaxHp;

  const baseStam = getConfig('maxStamina');
  const maxStamina = Math.round(baseStam * (1 + bonusStaminaPct / 100));

  const backpackCapacity = spec.baseBackpackSlots + bonusBackpackSlots;

  const unlockedHolsterCount =
    operativeId === 'vance' ? (hasHolster3 ? 4 : 3) : hasHolster3 ? 3 : 2;

  const firearmDamageTotalPct =
    spec.baseFirearmDamagePct + bonusFirearmDamagePct;
  const firearmDamageMultiplier = firearmDamageTotalPct / 100;

  const reloadSpeedTotalPct = spec.baseReloadSpeedPct + bonusReloadSpeedPct;
  const baseReloadSec = operativeId === 'vance' ? 0.78 : 0.88;
  const reloadDurationSec = Math.max(
    0.32,
    baseReloadSec / Math.max(0.55, 1 + reloadSpeedTotalPct / 100),
  );

  const focusChargeSec =
    getConfig('focusChargeSeconds') * spec.baseFocusTimeMultiplier;

  const walkSpeed =
    getConfig('playerWalkSpeed') * spec.baseWalkSpeedMultiplier;
  const sprintMultiplier =
    getConfig('sprintMultiplier') * (1 + spec.baseSprintBonusPct / 100);

  const staminaRegenRate =
    getConfig('staminaRegenRate') *
    (1 + (spec.baseStaminaRegenBonusPct + bonusStaminaPct) / 100);

  const swapCooldownSec = Math.max(
    0.08,
    0.24 / (1 + bonusSwapSpeedPct / 100),
  );

  const healingMultiplier = spec.healingEfficiencyPct / 100;

  return {
    spec,
    maxHp,
    baseMaxHpScaled,
    maxStamina,
    backpackCapacity,
    unlockedHolsterCount,
    firearmDamageMultiplier,
    firearmDamageTotalPct,
    reloadDurationSec,
    reloadSpeedTotalPct,
    focusChargeSec,
    walkSpeed,
    sprintMultiplier,
    staminaRegenRate,
    swapCooldownSec,
    healingMultiplier,
  };
}

export function isHolsterSlotAvailable(
  operativeId: OperativeId,
  slotIndex: number,
  unlockedHolsterStrap: boolean,
): 'ACTIVE' | 'LOCKED_STRAP' | 'UNAVAILABLE_RIG' {
  if (operativeId === 'vance') {
    if (slotIndex <= 2) return 'ACTIVE';
    return unlockedHolsterStrap ? 'ACTIVE' : 'LOCKED_STRAP';
  }
  if (slotIndex === 0 || slotIndex === 1) return 'ACTIVE';
  if (slotIndex === 2) {
    return unlockedHolsterStrap ? 'ACTIVE' : 'LOCKED_STRAP';
  }
  return 'UNAVAILABLE_RIG';
}

export function getCanonicalMeleeForOperative(
  operativeId: OperativeId,
): WeaponId {
  return operativeId === 'elena' ? 'stun_baton' : 'combat_knife';
}

export function canOperativeEquipWeapon(
  operativeId: OperativeId,
  itemId: ItemId,
): boolean {
  if (operativeId === 'vance') {
    if (itemId === 'stun_baton' || itemId === 'overcharged_baton') {
      return false;
    }
  } else if (operativeId === 'elena') {
    if (itemId === 'combat_knife' || itemId === 'vibro_blade') {
      return false;
    }
  }
  return (
    itemId === 'pistol_9mm' ||
    itemId === 'revolver_38' ||
    itemId === 'smg_compact' ||
    itemId === 'shotgun_riot' ||
    itemId === 'grenade_launcher' ||
    itemId === 'magnum_44' ||
    itemId === 'cryo_rifle' ||
    itemId === 'cryo_heavy_rig' ||
    itemId === 'combat_knife' ||
    itemId === 'stun_baton' ||
    itemId === 'vibro_blade' ||
    itemId === 'overcharged_baton' ||
    itemId === 'smg_infinite' ||
    itemId === 'rail_pistol' ||
    itemId === 'aegis_disruptor'
  );
}

export function isFirearmWeapon(w: EquippedWeapon | ItemId | null): boolean {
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
