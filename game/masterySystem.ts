import {STORAGE_SLOTS} from '../constants';
import {
  isTrueEpilogueUnlockedInArchive,
  loadGlobalUnlockedLoreIds,
  markRunCompletedForNgPlus,
  setNgPlusQaOverride,
} from './difficulty';
import {LORE_ARCHIVE} from './loreArchive';
import {getTacticalLoadoutTier} from './tacticalLoadoutTiers';
import {
  AnomalyClueId,
  DifficultyId,
  EquippedWeapon,
  InventorySlot,
  ItemId,
  JokeEndingId,
  LoreIllustrationId,
  OperativeId,
  OutfitId,
  TapeSpeaker,
  WeaponItemId,
} from './types';

const MASTERY_STORAGE_KEY = 'bio_protocol_sector09_mastery_v2';

export interface PersistentMasteryState {
  standardCleared: boolean;
  hardcoreCleared: boolean;
  nightmareCleared: boolean;
  rankSAchieved: boolean;
  zeroSaveRunCleared: boolean;
  jokeEndingsUnlocked: JokeEndingId[];
  aegis00Unlocked: boolean;
  allOutfitsUnlocked?: boolean;
  qaMasteryOverride: boolean;
  selectedOutfits: Record<OperativeId, OutfitId>;
}

export const DEFAULT_MASTERY_STATE: PersistentMasteryState = {
  standardCleared: false,
  hardcoreCleared: false,
  nightmareCleared: false,
  rankSAchieved: false,
  zeroSaveRunCleared: false,
  jokeEndingsUnlocked: [],
  aegis00Unlocked: false,
  allOutfitsUnlocked: false,
  qaMasteryOverride: false,
  selectedOutfits: {
    vance: 'standard_issue',
    elena: 'standard_issue',
  },
};

export const OUTFIT_ORDER: OutfitId[] = [
  'standard_issue',
  'retro_1998',
  'sealed_hazmat',
  'shadow_spec_ops',
  'noir_1920s',
];

export interface OperativeOutfitVariant {
  code: string;
  title: string;
  shortBadge: string;
  paletteLabel: string;
  perkSummary: string;
  perkBullets: string[];
  canvasFilter: string;
  hudPortraitFilter: string;
  rimHex: string;
  tintOverlayRgba: string;
}

export interface OutfitDefinition {
  id: OutfitId;
  number: number;
  unlockRequirementLabel: string;
  triggersNgPlusEscalation: boolean;
  accentColor: string;
  vance: OperativeOutfitVariant;
  elena: OperativeOutfitVariant;
}

export const OUTFIT_SPECS: Record<OutfitId, OutfitDefinition> = {
  standard_issue: {
    id: 'standard_issue',
    number: 1,
    unlockRequirementLabel: 'Unlocked by Default (Baseline Protocol)',
    triggersNgPlusEscalation: false,
    accentColor: '#22D3EE',
    vance: {
      code: 'M-01',
      title: 'AEGIS TACTICAL KEVLAR',
      shortBadge: 'M-01 STANDARD',
      paletteLabel: 'Default Slate Kevlar',
      perkSummary: '+15% Ballistic/Melee Mitigation • +10% Stamina Recovery',
      perkBullets: [
        '+15% Ballistic & Melee Damage Reduction',
        '+10% Stamina Recovery Rate (No NG+ Escalation)',
      ],
      canvasFilter: 'none',
      hudPortraitFilter: 'none',
      rimHex: '#FFF3B0',
      tintOverlayRgba: 'rgba(0,0,0,0)',
    },
    elena: {
      code: 'E-01',
      title: 'AE-09 STANDARD BRASS LIGHTER',
      shortBadge: 'E-01 STANDARD',
      paletteLabel: 'Warm Amber Kerosene Flame',
      perkSummary:
        'High-Voltage Stun Baton • +25% Quick-Heal Potency • +1 Cryo-Cell',
      perkBullets: [
        '360° Warm Amber Lighter Glow & High-Voltage Stun Baton',
        '+25% Quick-Heal [H] Potency • +1 Starting Cryo-Canister',
      ],
      canvasFilter: 'none',
      hudPortraitFilter: 'none',
      rimHex: '#F59E0B',
      tintOverlayRgba: 'rgba(0,0,0,0)',
    },
  },

  retro_1998: {
    id: 'retro_1998',
    number: 2,
    unlockRequirementLabel: 'Clear Standard Protocol or Higher',
    triggersNgPlusEscalation: true,
    accentColor: '#38BDF8',
    vance: {
      code: 'M-02',
      title: '1998 RECON OPTICS',
      shortBadge: 'M-02 1998',
      paletteLabel: 'Warm Amber Halogen & Amber Laser',
      perkSummary:
        '-20% Recoil Spread • +20% Semi-Auto Fire Rate • -25% Reload',
      perkBullets: [
        '-20% Recoil Spread & Firearm Bloom (Stabilized Grip Rig)',
        '+20% Semi-Auto Fire Rate & -25% Reload Time',
      ],
      canvasFilter: 'none',
      hudPortraitFilter: 'none',
      rimHex: '#F59E0B',
      tintOverlayRgba: 'rgba(0,0,0,0)',
    },
    elena: {
      code: 'E-02',
      title: '1998 HIGH-OUTPUT WICK',
      shortBadge: 'E-02 HIGH-OUTPUT',
      paletteLabel: 'Bright Golden-Orange Flame (+18% Radius)',
      perkSummary:
        '-20% Recoil Spread • +18% Radial Light Radius • +30% .38 Crit DMG',
      perkBullets: [
        '+18% 360° Lighter Light Radius & Stabilized Grip Rig (-20% Recoil)',
        '+30% .38 Revolver Crit DMG & +15% Move Speed',
      ],
      canvasFilter: 'none',
      hudPortraitFilter: 'none',
      rimHex: '#FB923C',
      tintOverlayRgba: 'rgba(0,0,0,0)',
    },
  },

  sealed_hazmat: {
    id: 'sealed_hazmat',
    number: 3,
    unlockRequirementLabel: 'Clear Hardcore Protocol or Higher',
    triggersNgPlusEscalation: true,
    accentColor: '#22D3EE',
    vance: {
      code: 'M-03',
      title: 'B2 CRYO-HAZARD RIG',
      shortBadge: 'M-03 CRYO RIG',
      paletteLabel: 'Cryo-Cyan Beam & Ice-Blue Laser',
      perkSummary:
        'Enhanced Alloy Cutter • 100% Cryo & Hazard Slow Resistance',
      perkBullets: [
        'Starts with Enhanced Alloy Cutter (+40% Knife Effectiveness)',
        '100% Cryo, Acid & Flood Slow Immunity • +35% Grenade Blast',
      ],
      canvasFilter: 'none',
      hudPortraitFilter: 'none',
      rimHex: '#22D3EE',
      tintOverlayRgba: 'rgba(0,0,0,0)',
    },
    elena: {
      code: 'E-03',
      title: 'B2 BLUE-FLAME ETHANOL BURNER',
      shortBadge: 'E-03 BLUE-FLAME',
      paletteLabel: 'Cryo-Cyan Chemical Flame (+12% Radius)',
      perkSummary:
        'Overcharged Stun Baton (+25% Stun) • 100% Cryo & Hazard Slow Resistance',
      perkBullets: [
        'Overcharged Stun Baton (+25% Shock Stun Duration) • +12% Light Radius',
        '100% Cryo, Acid & Flood Slow Immunity • +35% Cryo Buildup',
      ],
      canvasFilter: 'none',
      hudPortraitFilter: 'none',
      rimHex: '#22D3EE',
      tintOverlayRgba: 'rgba(0,0,0,0)',
    },
  },

  shadow_spec_ops: {
    id: 'shadow_spec_ops',
    number: 4,
    unlockRequirementLabel: 'Achieve Rank S on Any Difficulty',
    triggersNgPlusEscalation: true,
    accentColor: '#818CF8',
    vance: {
      code: 'M-04',
      title: 'NIGHT-OPS SPEC-OPS RIG',
      shortBadge: 'M-04 NIGHT-OPS',
      paletteLabel: 'Ultraviolet Indigo Beam & Cyan Laser',
      perkSummary: 'Prototype Pulse Sidearm • -40% Sprint Sound Radius',
      perkBullets: [
        'Starts with Prototype Pulse Sidearm (Rail-Pistol + Starter Cells)',
        '-40% Sprint Sound Radius (114px) • +30% Bottle Lure Duration',
      ],
      canvasFilter: 'none',
      hudPortraitFilter: 'none',
      rimHex: '#818CF8',
      tintOverlayRgba: 'rgba(0,0,0,0)',
    },
    elena: {
      code: 'E-04',
      title: 'UV BIO-TRACE IGNITER',
      shortBadge: 'E-04 UV TRACE',
      paletteLabel: 'Ultraviolet Lab Flame (Hazard Reveal)',
      perkSummary:
        'Prototype Pulse Sidearm • UV Bio-Hazard Reveal • -40% Sprint Sound Radius',
      perkBullets: [
        'UV Violet Lighter Flame highlights Acid Puddles, Snares & Cryo Vents',
        'Prototype Pulse Sidearm • -40% Sprint Sound Radius • -35% Baton Recharge',
      ],
      canvasFilter: 'none',
      hudPortraitFilter: 'none',
      rimHex: '#A78BFA',
      tintOverlayRgba: 'rgba(0,0,0,0)',
    },
  },

  noir_1920s: {
    id: 'noir_1920s',
    number: 5,
    unlockRequirementLabel: 'Clear Any Run Using 0 Save Disks',
    triggersNgPlusEscalation: true,
    accentColor: '#FEF08A',
    vance: {
      code: 'M-05',
      title: 'ZERO-TAPE IRONMAN RIG',
      shortBadge: 'M-05 IRONMAN',
      paletteLabel: 'Tungsten Searchlight & Gold-Crimson Laser',
      perkSummary:
        '+25% Heavy Tool Effectiveness • 0-Save Commendation Badge',
      perkBullets: [
        '+25% Heavy Tool DMG (Shotgun, .44 Magnum, Cryo, Launcher, AEGIS)',
        '0-Save Commendation Badge • +40% Knife DMG & +8s Finisher',
      ],
      canvasFilter: 'none',
      hudPortraitFilter: 'none',
      rimHex: '#FEF08A',
      tintOverlayRgba: 'rgba(0,0,0,0)',
    },
    elena: {
      code: 'E-05',
      title: 'ZERO-TAPE ETERNAL PILOT FLAME',
      shortBadge: 'E-05 ETERNAL',
      paletteLabel: 'White-Gold Torch Flame (+24% Radius)',
      perkSummary:
        '+25% Heavy Tool Effectiveness • +24% Light Radius • 0-Save Badge',
      perkBullets: [
        'White-Gold Torch Flame (+24% 360° Radius) • +25% Heavy Tool DMG',
        '0-Save Commendation Badge • 3.0x Cryo-Shatter & +10s Baton Finisher',
      ],
      canvasFilter: 'none',
      hudPortraitFilter: 'none',
      rimHex: '#FEF08A',
      tintOverlayRgba: 'rgba(0,0,0,0)',
    },
  },
};

export const OUTFIT_DEFINITIONS = OUTFIT_SPECS;

export interface OutfitCombatModifiers {
  code: string;
  incomingDmgMult: number;
  staminaRegenBonus: number;
  staminaRegenMult: number;
  moveSpeedMult: number;
  recoilSpreadMult: number;
  semiAutoFireRateMult: number;
  reloadTimeMult: number;
  hazardSlowImmune: boolean;
  acidFrostSlowImmune: boolean;
  grenadeBlastRadiusMult: number;
  sprintNoiseRadiusMult: number;
  bottleLureDurationMult: number;
  knifeDmgMult: number;
  heavyToolDamageMult: number;
  hasCommendationBadge: boolean;
  enemyHyperArmorMult: number;
  quickHealPotencyBonus: number;
  startingCryoCells: number;
  revolverCritDmgMult: number;
  cryoFreezeBuildupMult: number;
  shockSnareStunMult: number;
  batonRechargeTimeMult: number;
  tacLightClarityMult: number;
  cryoShatterCritMult: number;
  doubleCraftChance: number;
  batonShockDurationMult: number;
}

export interface OutfitPassiveProfile {
  operativeId: OperativeId;
  outfitId: OutfitId;
  code: string;
  title: string;
  perkSummary: string;
  perkBullets: string[];
  triggersNgPlusEscalation: boolean;
  modifiers: OutfitCombatModifiers;
}

export function getOutfitModifiers(
  characterId: OperativeId,
  outfitId: OutfitId = 'standard_issue',
): OutfitCombatModifiers {
  const isElena = characterId === 'elena';
  const safeOutfit = normalizeOutfitId(outfitId);
  const tierSpec = getTacticalLoadoutTier(safeOutfit, characterId);
  const base: OutfitCombatModifiers = {
    code: tierSpec.tierCode,
    incomingDmgMult: 1.0,
    staminaRegenBonus: 0,
    staminaRegenMult: 1.0,
    moveSpeedMult: 1.0,
    recoilSpreadMult: tierSpec.recoilSpreadMult,
    semiAutoFireRateMult: 1.0,
    reloadTimeMult: 1.0,
    hazardSlowImmune: tierSpec.hazardSlowImmune,
    acidFrostSlowImmune: tierSpec.hazardSlowImmune,
    grenadeBlastRadiusMult: 1.0,
    sprintNoiseRadiusMult: tierSpec.sprintNoiseMult,
    bottleLureDurationMult: 1.0,
    knifeDmgMult: 1.0,
    heavyToolDamageMult: tierSpec.heavyToolDamageMult,
    hasCommendationBadge: tierSpec.hasCommendationBadge,
    enemyHyperArmorMult: 1.0,
    quickHealPotencyBonus: 0,
    startingCryoCells: 0,
    revolverCritDmgMult: 1.0,
    cryoFreezeBuildupMult: 1.0,
    shockSnareStunMult: 1.0,
    batonRechargeTimeMult: 1.0,
    tacLightClarityMult: 1.0,
    cryoShatterCritMult: 2.5,
    doubleCraftChance: 0,
    batonShockDurationMult: tierSpec.shockStunMult ?? 1.0,
  };

  if (!isElena) {
    switch (safeOutfit) {
      case 'standard_issue':
        base.incomingDmgMult = 0.85;
        base.staminaRegenMult = 1.1;
        break;
      case 'retro_1998':
        base.recoilSpreadMult = 0.8;
        base.semiAutoFireRateMult = 1.2;
        base.reloadTimeMult = 0.75;
        break;
      case 'sealed_hazmat':
        base.hazardSlowImmune = true;
        base.acidFrostSlowImmune = true;
        base.knifeDmgMult = 1.4;
        base.grenadeBlastRadiusMult = 1.35;
        break;
      case 'shadow_spec_ops':
        base.sprintNoiseRadiusMult = 0.6;
        base.bottleLureDurationMult = 1.3;
        break;
      case 'noir_1920s':
        base.knifeDmgMult = 1.4;
        base.heavyToolDamageMult = 1.25;
        base.hasCommendationBadge = true;
        base.enemyHyperArmorMult = 0.75;
        break;
    }
  } else {
    switch (safeOutfit) {
      case 'standard_issue':
        base.quickHealPotencyBonus = 0.25;
        base.startingCryoCells = 1;
        break;
      case 'retro_1998':
        base.recoilSpreadMult = 0.8;
        base.revolverCritDmgMult = 1.3;
        base.moveSpeedMult = 1.15;
        break;
      case 'sealed_hazmat':
        base.hazardSlowImmune = true;
        base.acidFrostSlowImmune = true;
        base.cryoFreezeBuildupMult = 1.35;
        base.batonShockDurationMult = tierSpec.shockStunMult ?? 1.25;
        base.shockSnareStunMult = 1.25;
        break;
      case 'shadow_spec_ops':
        base.sprintNoiseRadiusMult = 0.6;
        base.batonRechargeTimeMult = 0.65;
        base.tacLightClarityMult = 1.5;
        break;
      case 'noir_1920s':
        base.heavyToolDamageMult = 1.25;
        base.hasCommendationBadge = true;
        base.cryoShatterCritMult = 3.0;
        base.doubleCraftChance = 0.2;
        break;
    }
  }

  return base;
}

export function getOutfitPassiveProfile(
  characterId: OperativeId,
  outfitId: OutfitId = 'standard_issue',
): OutfitPassiveProfile {
  const safeOutfit = normalizeOutfitId(outfitId);
  const def = OUTFIT_SPECS[safeOutfit];
  const variant = def[characterId];
  return {
    operativeId: characterId,
    outfitId: safeOutfit,
    code: variant.code,
    title: variant.title,
    perkSummary: variant.perkSummary,
    perkBullets: variant.perkBullets,
    triggersNgPlusEscalation: def.triggersNgPlusEscalation,
    modifiers: getOutfitModifiers(characterId, safeOutfit),
  };
}

export function normalizeOutfitId(raw: unknown): OutfitId {
  if (
    raw === 'standard_issue' ||
    raw === 'retro_1998' ||
    raw === 'sealed_hazmat' ||
    raw === 'shadow_spec_ops' ||
    raw === 'noir_1920s'
  ) {
    return raw;
  }
  return 'standard_issue';
}

export function loadMasteryState(): PersistentMasteryState {
  if (typeof window === 'undefined') {
    return {
      ...DEFAULT_MASTERY_STATE,
      selectedOutfits: {...DEFAULT_MASTERY_STATE.selectedOutfits},
      jokeEndingsUnlocked: [],
    };
  }
  try {
    const raw = window.localStorage.getItem(MASTERY_STORAGE_KEY);
    const epilogueFlag = isTrueEpilogueUnlockedInArchive();
    if (!raw) {
      return {
        ...DEFAULT_MASTERY_STATE,
        nightmareCleared: epilogueFlag,
        selectedOutfits: {...DEFAULT_MASTERY_STATE.selectedOutfits},
        jokeEndingsUnlocked: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistentMasteryState> | null;
    if (!parsed || typeof parsed !== 'object') {
      return {
        ...DEFAULT_MASTERY_STATE,
        nightmareCleared: epilogueFlag,
        selectedOutfits: {...DEFAULT_MASTERY_STATE.selectedOutfits},
        jokeEndingsUnlocked: [],
      };
    }
    const jokes = Array.isArray(parsed.jokeEndingsUnlocked)
      ? parsed.jokeEndingsUnlocked.filter(
          (j): j is JokeEndingId =>
            j === 'shiba_protocol' ||
            j === 'ufo_extraction' ||
            j === 'architect_coffee',
        )
      : [];
    const hydratedOutfits = {
      vance: 'standard_issue',
      elena: 'standard_issue',
      ...(parsed?.selectedOutfits ?? {}),
    };
    return {
      standardCleared: Boolean(parsed.standardCleared),
      hardcoreCleared: Boolean(parsed.hardcoreCleared),
      nightmareCleared: Boolean(parsed.nightmareCleared) || epilogueFlag,
      rankSAchieved: Boolean(parsed.rankSAchieved),
      zeroSaveRunCleared: Boolean(parsed.zeroSaveRunCleared),
      jokeEndingsUnlocked: Array.from(new Set(jokes)),
      aegis00Unlocked: Boolean(parsed.aegis00Unlocked),
      allOutfitsUnlocked: Boolean(parsed.allOutfitsUnlocked),
      qaMasteryOverride: Boolean(parsed.qaMasteryOverride),
      selectedOutfits: {
        vance: normalizeOutfitId(hydratedOutfits.vance),
        elena: normalizeOutfitId(hydratedOutfits.elena),
      },
    };
  } catch {
    return {
      ...DEFAULT_MASTERY_STATE,
      selectedOutfits: {...DEFAULT_MASTERY_STATE.selectedOutfits},
      jokeEndingsUnlocked: [],
    };
  }
}

export function saveMasteryState(next: PersistentMasteryState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function isOutfitUnlocked(
  outfitId: OutfitId,
  mastery?: PersistentMasteryState,
): boolean {
  if (outfitId === 'standard_issue') return true;
  if (!mastery) return false;
  if (mastery.qaMasteryOverride || mastery.allOutfitsUnlocked) return true;

  const anyStandardOrHigher =
    mastery.standardCleared ||
    mastery.hardcoreCleared ||
    mastery.nightmareCleared;
  const anyHardcoreOrHigher =
    mastery.hardcoreCleared || mastery.nightmareCleared;

  switch (outfitId) {
    case 'retro_1998':
      return anyStandardOrHigher;
    case 'sealed_hazmat':
      return anyHardcoreOrHigher;
    case 'shadow_spec_ops':
      return mastery.rankSAchieved;
    case 'noir_1920s':
      return mastery.zeroSaveRunCleared;
  }
}

export function setSelectedOperativeOutfit(
  operativeId: OperativeId,
  outfitId: OutfitId,
): PersistentMasteryState {
  const cur = loadMasteryState();
  const safeOutfit = isOutfitUnlocked(outfitId, cur)
    ? outfitId
    : 'standard_issue';
  const next: PersistentMasteryState = {
    ...cur,
    selectedOutfits: {
      vance: normalizeOutfitId(cur.selectedOutfits?.vance),
      elena: normalizeOutfitId(cur.selectedOutfits?.elena),
      [operativeId]: safeOutfit,
    },
  };
  saveMasteryState(next);
  return next;
}

export function recordRunCompletionMastery(opts: {
  difficulty: DifficultyId;
  achievedRankS: boolean;
  savesUsedThisRun: number;
}): PersistentMasteryState {
  markRunCompletedForNgPlus();
  const cur = loadMasteryState();
  const next: PersistentMasteryState = {
    ...cur,
    standardCleared:
      cur.standardCleared || opts.difficulty === 'standard',
    hardcoreCleared:
      cur.hardcoreCleared || opts.difficulty === 'hardcore',
    nightmareCleared:
      cur.nightmareCleared || opts.difficulty === 'nightmare',
    rankSAchieved: cur.rankSAchieved || opts.achievedRankS,
    zeroSaveRunCleared:
      cur.zeroSaveRunCleared || opts.savesUsedThisRun === 0,
  };
  saveMasteryState(next);
  return next;
}

export function recordJokeEndingUnlocked(
  endingId: JokeEndingId,
): PersistentMasteryState {
  markRunCompletedForNgPlus();
  const cur = loadMasteryState();
  const nextJokes = cur.jokeEndingsUnlocked.includes(endingId)
    ? cur.jokeEndingsUnlocked
    : [...cur.jokeEndingsUnlocked, endingId];
  const next: PersistentMasteryState = {
    ...cur,
    jokeEndingsUnlocked: nextJokes,
  };
  saveMasteryState(next);
  return next;
}

export function recordAegis00DisruptorUnlocked(): PersistentMasteryState {
  const cur = loadMasteryState();
  if (cur.aegis00Unlocked) return cur;
  const next: PersistentMasteryState = {
    ...cur,
    aegis00Unlocked: true,
  };
  saveMasteryState(next);
  return next;
}

export function unlockAllTenOutfits(): PersistentMasteryState {
  const cur = loadMasteryState();
  const next: PersistentMasteryState = {
    ...cur,
    allOutfitsUnlocked: true,
  };
  saveMasteryState(next);
  return next;
}

export function toggleQaMasteryOverride(): PersistentMasteryState {
  const cur = loadMasteryState();
  const nextOverride = !cur.qaMasteryOverride;
  setNgPlusQaOverride(nextOverride);
  const next: PersistentMasteryState = {
    ...cur,
    qaMasteryOverride: nextOverride,
  };
  saveMasteryState(next);
  return next;
}

export interface MasterySummary {
  percent: number;
  sector00Unlocked: boolean;
  qaOverrideActive: boolean;
  standardDone: boolean;
  hardcoreDone: boolean;
  nightmareDone: boolean;
  loreCount: number;
  loreTotal: number;
  loreDone: boolean;
  jokeCount: number;
  jokeDone: boolean;
}

export function computeMasterySummary(
  masteryOverride?: PersistentMasteryState,
  globalLoreIdsOverride?: LoreIllustrationId[],
): MasterySummary {
  const m = masteryOverride ?? loadMasteryState();
  const loreIds = globalLoreIdsOverride ?? loadGlobalUnlockedLoreIds();
  const loreTotal = LORE_ARCHIVE.length;
  const plotLoreCount = Math.min(
    loreTotal,
    loreIds.filter((id) => !id.startsWith('s00_commentary_')).length,
  );

  if (m.qaMasteryOverride) {
    return {
      percent: 100,
      sector00Unlocked: true,
      qaOverrideActive: true,
      standardDone: true,
      hardcoreDone: true,
      nightmareDone: true,
      loreCount: Math.max(plotLoreCount, loreTotal),
      loreTotal,
      loreDone: true,
      jokeCount: Math.max(1, m.jokeEndingsUnlocked.length),
      jokeDone: true,
    };
  }

  const standardDone = m.standardCleared;
  const hardcoreDone = m.hardcoreCleared;
  const nightmareDone = m.nightmareCleared;
  const loreDone = plotLoreCount >= loreTotal;
  const jokeDone = m.jokeEndingsUnlocked.length >= 1;

  const pStd = standardDone ? 20 : 0;
  const pHc = hardcoreDone ? 20 : 0;
  const pNm = nightmareDone ? 20 : 0;
  const pLore = Math.floor((plotLoreCount / loreTotal) * 20);
  const pJoke = jokeDone ? 20 : 0;

  const rawPercent = pStd + pHc + pNm + pLore + pJoke;
  const allMet =
    standardDone && hardcoreDone && nightmareDone && loreDone && jokeDone;

  return {
    percent: allMet ? 100 : Math.min(99, rawPercent),
    sector00Unlocked: allMet,
    qaOverrideActive: false,
    standardDone,
    hardcoreDone,
    nightmareDone,
    loreCount: plotLoreCount,
    loreTotal,
    loreDone,
    jokeCount: m.jokeEndingsUnlocked.length,
    jokeDone,
  };
}

export const NG_PLUS_VAULT_WEAPON_IDS = new Set<ItemId>([
  'vibro_blade',
  'overcharged_baton',
  'smg_infinite',
  'rail_pistol',
  'upgrade_laser_focus',
]);

/**
 * Populates unlocked NG+ Bonus Gear & Sector 00's AEGIS-00 Disruptor into the
 * Safe Room Linked Storage Chest at run start (or merges missing unlocked rewards).
 */
export function populateNgPlusVaultStorage(
  existingStorage: (InventorySlot | null)[],
  mastery: PersistentMasteryState,
  allCarriedItemIds: Set<ItemId>,
): (InventorySlot | null)[] {
  const next = existingStorage.map((s) => (s ? {...s} : null));
  while (next.length < STORAGE_SLOTS) {
    next.push(null);
  }

  const unlockedRewards: ItemId[] = [];
  const clearedStdPlus =
    mastery.qaMasteryOverride ||
    mastery.standardCleared ||
    mastery.hardcoreCleared ||
    mastery.nightmareCleared;
  const clearedHcPlus =
    mastery.qaMasteryOverride ||
    mastery.hardcoreCleared ||
    mastery.nightmareCleared;
  const clearedNmOrRankS =
    mastery.qaMasteryOverride ||
    mastery.nightmareCleared ||
    mastery.rankSAchieved;

  if (clearedStdPlus) {
    unlockedRewards.push('upgrade_laser_focus');
  }
  if (clearedHcPlus) {
    unlockedRewards.push('vibro_blade', 'overcharged_baton');
  }
  if (clearedNmOrRankS) {
    unlockedRewards.push('smg_infinite', 'rail_pistol');
  }
  if (mastery.qaMasteryOverride || mastery.aegis00Unlocked) {
    unlockedRewards.push('aegis_disruptor');
  }

  let uidSeed = 1;
  for (const rewardId of unlockedRewards) {
    const alreadyInVault = next.some((sl) => sl && sl.itemId === rewardId);
    if (alreadyInVault || allCarriedItemIds.has(rewardId)) continue;
    const emptyIdx = next.findIndex((sl) => sl === null);
    const rewardSlot: InventorySlot = {
      uid: `ng_vault_${rewardId}_${Date.now()}_${uidSeed++}`,
      itemId: rewardId,
      quantity: 1,
    };
    if (emptyIdx !== -1) {
      next[emptyIdx] = rewardSlot;
    } else {
      next.push(rewardSlot);
    }
  }

  return next;
}

/**
 * Adaptive NG+ Balance Director:
 * Active when deploying with Outfit #2–#5 OR carrying/equipping an NG+ Vault Weapon/Upgrade,
 * EXCEPT when carrying/equipping the ultimate `aegis_disruptor` (pure victory-lap bypass!).
 */
export function evaluateNgPlusEscalation(opts: {
  outfitId: OutfitId;
  equippedWeapon: EquippedWeapon;
  holsters: (WeaponItemId | null)[];
  inventory: (InventorySlot | null)[];
  laserFocusUpgraded?: boolean;
}): {
  escalationActive: boolean;
  bypassedByAegis00: boolean;
} {
  const {
    outfitId,
    equippedWeapon,
    holsters,
    inventory,
    laserFocusUpgraded = false,
  } = opts;

  const hasAegis00 =
    equippedWeapon === 'aegis_disruptor' ||
    holsters.includes('aegis_disruptor') ||
    inventory.some((sl) => sl?.itemId === 'aegis_disruptor');

  const safeOutfitId: OutfitId = OUTFIT_SPECS[outfitId]
    ? outfitId
    : 'standard_issue';
  const hasNgOutfit = OUTFIT_SPECS[safeOutfitId].triggersNgPlusEscalation;
  const hasNgVaultGear =
    laserFocusUpgraded ||
    NG_PLUS_VAULT_WEAPON_IDS.has(equippedWeapon as ItemId) ||
    holsters.some((h) => h !== null && NG_PLUS_VAULT_WEAPON_IDS.has(h)) ||
    inventory.some((sl) => sl !== null && NG_PLUS_VAULT_WEAPON_IDS.has(sl.itemId));

  if (hasAegis00 && (hasNgOutfit || hasNgVaultGear)) {
    return {
      escalationActive: false,
      bypassedByAegis00: true,
    };
  }

  return {
    escalationActive: hasNgOutfit || hasNgVaultGear,
    bypassedByAegis00: hasAegis00,
  };
}

// ============================================================================
// SECTOR 00: 5 DIRECTOR'S COMMENTARY TAPES & 4-SWITCH ARCHITECT CIPHER
// ============================================================================
export const ARCHITECT_CIPHER_SOLUTION: [number, number, number, number] = [
  3, 1, 4, 2,
];

export interface CommentaryTapeSpec {
  loreId: LoreIllustrationId;
  tapeNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  cipherHintBadge: string;
  speaker: TapeSpeaker;
  script: string;
  summary: string;
}

export const SECTOR00_COMMENTARY_TAPES: CommentaryTapeSpec[] = [
  {
    loreId: 's00_commentary_1',
    tapeNumber: 1,
    title: 'COMMENTARY #01: 2.5D Raycast Darkness & Rim-Lighting',
    cipherHintBadge: 'CIPHER SWITCH I = [3]',
    speaker: 'ARCHITECT',
    summary:
      'Behind-the-scenes look at the 60 FPS raycast darkness cone, cracked-lens spiderweb shadows, and 3-layer silhouette separation (Switch I = 3).',
    script:
      'Director Commentary Tape One: Lighting the Dark. [beat] Every room in The Cradle combines a real-time raycast visibility polygon with {cyan:three-layer 2.5D standee rim-lighting}, so threats stay unmistakable even at zero percent battery. [short] By the way—{amber:Architect Cipher Switch One is set to Three}.',
  },
  {
    loreId: 's00_commentary_2',
    tapeNumber: 2,
    title: 'COMMENTARY #02: Asymmetric Operatives & Acoustic Crawlers',
    cipherHintBadge: 'CIPHER SWITCH II = [1]',
    speaker: 'ARCHITECT',
    summary:
      'Design breakdown of Agent Vance vs. Dr. Elena Rostova, Zapping Lockers, and Half-Life staged acoustic telegraphing (Switch II = 1).',
    script:
      'Director Commentary Tape Two: Dual Scenarios. [beat] Vance brings {crimson:tactical firepower and early shutter overrides}, while Elena brings {cyan:biometric weakpoint scanning and greenhouse synthesis}. [short] Blind Crawlers cannot see your flashlight at all—they strictly hunt decibels! [beat] Note for the vault cage: {amber:Architect Cipher Switch Two is set to One}.',
  },
  {
    loreId: 's00_commentary_3',
    tapeNumber: 3,
    title: 'COMMENTARY #03: Multi-Mechanic Puzzles & Stalker Pacing',
    cipherHintBadge: 'CIPHER SWITCH III = [4]',
    speaker: 'ARCHITECT',
    summary:
      'Why puzzles transform across Standard, Hardcore, and Nightmare—and why Safe Rooms remain 100% inviolable sanctuaries (Switch III = 4).',
    script:
      'Director Commentary Tape Three: Tension and Sanctuary. [beat] Rather than just inflating numbers, Hardcore and Nightmare rewire all four facility puzzles into {cyan:wire-bridges, copper busbars, oscilloscope harmonics, and brass prism optics}. [short] And {amber:Architect Cipher Switch Three is set to Four}.',
  },
  {
    loreId: 's00_commentary_4',
    tapeNumber: 4,
    title: 'COMMENTARY #04: Classic Horror Outfits & NG+ Director',
    cipherHintBadge: 'CIPHER SWITCH IV = [2]',
    speaker: 'ARCHITECT',
    summary:
      'Balancing character-specific outfit perks with Adaptive NG+ Escalation and classic survival-horror secret endings (Switch IV = 2).',
    script:
      'Director Commentary Tape Four: Replayability and Secrets. [beat] Unlocking {violet:1998 Noir, Hazmat, Spec-Ops, and 1920s Detective attire} grants distinct perks for Vance and Elena while waking the Adaptive NG+ Director—unless you claim the {cyan:AEGIS-00 Disruptor} right here in Sector 00! [short] Final vault digit: {amber:Architect Cipher Switch Four is set to Two}.',
  },
  {
    loreId: 's00_commentary_5',
    tapeNumber: 5,
    title: 'COMMENTARY #05: Fourth-Wall Warning & Creator Tribute',
    cipherHintBadge: 'WARNING: RED CONSOLE BUTTON',
    speaker: 'ARCHITECT',
    summary:
      'Hints at the Red Fourth-Wall Override Button on the Master Console and thanks players for reaching 100% Mastery. @2026 Developed by MrLuke1618.',
    script:
      'Director Commentary Tape Five: Thank You for Playing! [beat] Reaching Sector 00 means you conquered every protocol, uncovered the full archive, and found our secret anomalies. [short] One final warning: {crimson:pressing the Red Override Button on the Master Console voids your fourth wall}! [beat] Built with love for classic survival horror—@2026 Developed by MrLuke1618.',
  },
];

// ============================================================================
// "?" ANOMALIES ARCHIVE ENTRIES (FOR [J] EVIDENCE ARCHIVE TAB)
// ============================================================================
export interface AnomalyArchiveEntry {
  id: 'shiba_protocol' | 'ufo_extraction' | 'architect_coffee';
  code: string;
  title: string;
  locationBadge: string;
  unlockedInMastery: boolean;
  discoveredClues: string[];
  nextStepHint: string;
}

export function buildAnomalyArchiveEntries(opts: {
  discoveredAnomalies: AnomalyClueId[];
  ownedKeyItems: string[];
  mastery: PersistentMasteryState;
}): AnomalyArchiveEntry[] {
  const disc = new Set(opts.discoveredAnomalies);
  const keys = new Set(opts.ownedKeyItems);
  const jokes = new Set(opts.mastery.jokeEndingsUnlocked);

  const hasBoneKey = keys.has('tarnished_bone_key') || disc.has('anom_shiba_key');
  const cap1 = keys.has('stellar_capacitor_1') || disc.has('anom_ufo_cap1');
  const cap2 = keys.has('stellar_capacitor_2') || disc.has('anom_ufo_cap2');
  const cap3 = keys.has('stellar_capacitor_3') || disc.has('anom_ufo_cap3');
  const capCount = (cap1 ? 1 : 0) + (cap2 ? 1 : 0) + (cap3 ? 1 : 0);

  return [
    {
      id: 'shiba_protocol',
      code: 'ANOMALY #01 // CANINE SIGNAL',
      title: 'THE SHIBA PROTOCOL (DOG ENDING)',
      locationBadge: '1F-02 BREAKROOM → B2-12 DATA ARCHIVE',
      unlockedInMastery: jokes.has('shiba_protocol'),
      discoveredClues: [
        disc.has('anom_shiba_note') || hasBoneKey
          ? 'Fridge Sticky Note: "WHO LEFT KIBBLE IN THE MICROWAVE?! AND WHY ARE THERE PAWPRINTS BEHIND THE B2-12 SERVER CONSOLE?!"'
          : 'Muddy pawprints spotted on the floor tiles leading into the 1F-02 Staff Breakroom Safe Room...',
        hasBoneKey
          ? 'Recovered [TARNISHED BONE KEY] from the 1F-02 Breakroom Kibble Microwave!'
          : 'Inspect the Breakroom Microwave [E] to investigate the warm kibble aroma.',
      ],
      nextStepHint: jokes.has('shiba_protocol')
        ? 'SECRET ENDING #10 UNLOCKED IN STANDARD! You can trigger the Shiba hatch again anytime on Standard Difficulty.'
        : hasBoneKey
          ? 'Requires STANDARD Difficulty: carry the [TARNISHED BONE KEY] down to B2-12 Executive Data Archive and unlock the Shiba hatch behind the server console!'
          : 'Requires STANDARD Difficulty: check the Fridge Note and Kibble Microwave inside 1F-02 Staff Breakroom.',
    },
    {
      id: 'ufo_extraction',
      code: 'ANOMALY #02 • SUB-BAND 99.9 MHz',
      title: 'SITE-99 EXTRACTION (SECRET ENDING #11 • HARDCORE)',
      locationBadge: '1F-05 GREENHOUSE • B1-06 MORGUE • B2-08 VENT → 1F-04 ATRIUM',
      unlockedInMastery: jokes.has('ufo_extraction'),
      discoveredClues: [
        disc.has('anom_ufo_memo') || capCount > 0
          ? 'Greenhouse Radar Memo: "3 STELLAR CAPACITORS MISSING: CHECK 1F-05 GREENHOUSE FERN, B1-06 MORGUE DRAWER #09, AND B2-08 THERMAL VENTILATION GRATE — DO NOT TRANSMIT FROM THE ATRIUM SKYLIGHT!"'
          : 'Eerie green radar blips pulsing inside the 1F-05 West Botanical Greenhouse.',
        `Recovered Glowing Stellar Capacitors: ${capCount} / 3 (${[
          cap1 ? '1F-05 Fern ✓' : '1F-05 Fern ?',
          cap2 ? 'B1-06 Morgue #09 ✓' : 'B1-06 Morgue #09 ?',
          cap3 ? 'B2-08 Thermal Vent ✓' : 'B2-08 Thermal Vent ?',
        ].join(' • ')})`,
      ],
      nextStepHint: jokes.has('ufo_extraction')
        ? 'SECRET ENDING #11 UNLOCKED IN HARDCORE! Sub-Space Skylight Beacon calibrated.'
        : capCount >= 3
          ? 'Requires HARDCORE Difficulty: step beneath the 1F-04 Main Atrium Skylight and press [E] to transmit!'
          : 'Requires HARDCORE Difficulty: search the cyan starlight glints at 1F-05 Greenhouse Fern, B1-06 Morgue Drawer #09, and B2-08 Thermal Ventilation Grate.',
    },
    {
      id: 'architect_coffee',
      code: 'ANOMALY #03 • FOURTH-WALL OVERRIDE',
      title: "THE ARCHITECT'S COFFEE BREAK (SECRET ENDING #12 • NIGHTMARE)",
      locationBadge: 'SECTOR 00 • MASTER CONSOLE',
      unlockedInMastery: jokes.has('architect_coffee'),
      discoveredClues: [
        disc.has('anom_dev_tape5') || jokes.has('architect_coffee')
          ? 'Director Commentary Tape #05: "Warning: Pressing the Red Override Button on the Master Console voids your fourth wall!"'
          : "Locked behind 100% Mastery Gate — Descend via the Sliding Bookshelf in 1F-09 Director's Private Study into Sector 00.",
      ],
      nextStepHint: jokes.has('architect_coffee')
        ? 'SECRET ENDING #12 UNLOCKED IN NIGHTMARE! Signed @2026. Developed by MrLuke1618'
        : 'Requires NIGHTMARE Difficulty: enter Sector 00, listen to Tape #05, and press the Sector 00 Red Button on the Master Console!',
    },
  ];
}
