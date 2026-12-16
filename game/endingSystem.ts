import {sanitizeDialogueAndHudText} from '../constants';
import {markTrueEpilogueUnlocked} from './difficulty';
import {getLocaleNarrativePack} from './i18n/narrativeRegistry';
import {countItemInSlots} from './items';
import {localizationDirector} from './localizationDirector';
import {LORE_ARCHIVE} from './loreArchive';
import {
  OUTFIT_ORDER,
  OUTFIT_SPECS,
  PersistentMasteryState,
  isOutfitUnlocked,
  loadMasteryState,
  recordJokeEndingUnlocked,
} from './masterySystem';
import {
  DialogueSpeaker,
  DifficultyId,
  EndingId,
  InventorySlot,
  JokeEndingId,
  KeyItemId,
  OperativeId,
  PartnerState,
  WorldPickup,
} from './types';

const ENDING_ARCHIVE_STORAGE_KEY = 'necrogenesis_zero_hour_endings_v1';

export const ALL_ENDING_IDS: EndingId[] = [
  'ending_01',
  'ending_02',
  'ending_03',
  'ending_04',
  'ending_05',
  'ending_06',
  'ending_07',
  'ending_08',
  'ending_09',
  'ending_10',
  'ending_11',
  'ending_12',
];

export type EndingTone =
  | 'true'
  | 'good'
  | 'sacrifice'
  | 'pyrrhic'
  | 'bad'
  | 'joke';

export type EndingVisualCategory =
  | 'site10_coop_chopper'
  | 'site10_lone_storm'
  | 'good_coop_dawn'
  | 'good_solo_dawn'
  | 'sacrifice_memorial'
  | 'pyrrhic_redacted'
  | 'airstrike_breach'
  | 'cleaner_ambush'
  | 'zero_hour_core_wipe'
  | 'joke_shiba_booth'
  | 'joke_site99_ufo'
  | 'joke_architect_hanoi';

export interface EndingVoicedStep {
  speaker: DialogueSpeaker;
  voiceSpeaker:
    | 'VANCE'
    | 'ELENA'
    | 'HALE'
    | 'FACILITY_AI'
    | 'ARIS_THORNE'
    | 'ARCHITECT';
  banner: string;
  script: string;
}

export type SecretDifficultyTag = 'STD' | 'HC' | 'NM';

export interface SecretEndingDifficultySpec {
  endingId: 'ending_10' | 'ending_11' | 'ending_12';
  jokeId: JokeEndingId;
  requiredDifficulty: DifficultyId;
  tag: SecretDifficultyTag;
  label: 'STANDARD' | 'HARDCORE' | 'NIGHTMARE';
  deniedAdvisory: string;
}

export const SECRET_ENDING_DIFFICULTY_MAP: Record<
  'ending_10' | 'ending_11' | 'ending_12' | JokeEndingId,
  SecretEndingDifficultySpec
> = {
  ending_10: {
    endingId: 'ending_10',
    jokeId: 'shiba_protocol',
    requiredDifficulty: 'standard',
    tag: 'STD',
    label: 'STANDARD',
    deniedAdvisory: 'SIGNAL ENCRYPTED: REQUIRES STANDARD CLEARANCE',
  },
  shiba_protocol: {
    endingId: 'ending_10',
    jokeId: 'shiba_protocol',
    requiredDifficulty: 'standard',
    tag: 'STD',
    label: 'STANDARD',
    deniedAdvisory: 'SIGNAL ENCRYPTED: REQUIRES STANDARD CLEARANCE',
  },
  ending_11: {
    endingId: 'ending_11',
    jokeId: 'ufo_extraction',
    requiredDifficulty: 'hardcore',
    tag: 'HC',
    label: 'HARDCORE',
    deniedAdvisory: 'SIGNAL ENCRYPTED: REQUIRES HARDCORE CLEARANCE',
  },
  ufo_extraction: {
    endingId: 'ending_11',
    jokeId: 'ufo_extraction',
    requiredDifficulty: 'hardcore',
    tag: 'HC',
    label: 'HARDCORE',
    deniedAdvisory: 'SIGNAL ENCRYPTED: REQUIRES HARDCORE CLEARANCE',
  },
  ending_12: {
    endingId: 'ending_12',
    jokeId: 'architect_coffee',
    requiredDifficulty: 'nightmare',
    tag: 'NM',
    label: 'NIGHTMARE',
    deniedAdvisory: 'SIGNAL ENCRYPTED: REQUIRES NIGHTMARE CLEARANCE',
  },
  architect_coffee: {
    endingId: 'ending_12',
    jokeId: 'architect_coffee',
    requiredDifficulty: 'nightmare',
    tag: 'NM',
    label: 'NIGHTMARE',
    deniedAdvisory: 'SIGNAL ENCRYPTED: REQUIRES NIGHTMARE CLEARANCE',
  },
};

export function getSecretEndingDifficultyRequirement(
  endingOrJokeId: EndingId | JokeEndingId | string | null | undefined,
): {
  requiredDifficulty: DifficultyId | null;
  tag: SecretDifficultyTag | null;
  label: 'STANDARD' | 'HARDCORE' | 'NIGHTMARE' | null;
} {
  if (
    endingOrJokeId &&
    Object.prototype.hasOwnProperty.call(
      SECRET_ENDING_DIFFICULTY_MAP,
      endingOrJokeId,
    )
  ) {
    const spec =
      SECRET_ENDING_DIFFICULTY_MAP[
        endingOrJokeId as keyof typeof SECRET_ENDING_DIFFICULTY_MAP
      ];
    return {
      requiredDifficulty: spec.requiredDifficulty,
      tag: spec.tag,
      label: spec.label,
    };
  }
  return {
    requiredDifficulty: null,
    tag: null,
    label: null,
  };
}

export function validateSecretEndingClearance(
  endingOrJokeId: EndingId | JokeEndingId | string | null | undefined,
  activeDifficulty: DifficultyId,
): {
  allowed: boolean;
  requiredDifficulty: DifficultyId | null;
  tag: SecretDifficultyTag | null;
  deniedAdvisory: string | null;
} {
  if (
    endingOrJokeId &&
    Object.prototype.hasOwnProperty.call(
      SECRET_ENDING_DIFFICULTY_MAP,
      endingOrJokeId,
    )
  ) {
    const spec =
      SECRET_ENDING_DIFFICULTY_MAP[
        endingOrJokeId as keyof typeof SECRET_ENDING_DIFFICULTY_MAP
      ];
    const allowed = activeDifficulty === spec.requiredDifficulty;
    return {
      allowed,
      requiredDifficulty: spec.requiredDifficulty,
      tag: spec.tag,
      deniedAdvisory: allowed ? null : spec.deniedAdvisory,
    };
  }
  return {
    allowed: true,
    requiredDifficulty: null,
    tag: null,
    deniedAdvisory: null,
  };
}

export interface EndingMetadata {
  id: EndingId;
  indexNumber: number;
  numberPadded: string;
  badgeText: string;
  shortTitle: string;
  categoryLabel: string;
  tone: EndingTone;
  visualCategory: EndingVisualCategory;
  accentColor: string;
  borderHex: string;
  secretDifficultyTag?: SecretDifficultyTag;
  requiredDifficulty?: DifficultyId;
  unlockRequirementHint: string;
  lockedBreadcrumbHint: string;
  archiveSummary: string;
}

export const ENDING_REGISTRY: Record<EndingId, EndingMetadata> = {
  ending_01: {
    id: 'ending_01',
    indexNumber: 1,
    numberPadded: '01',
    badgeText: 'ENDING 01 / 12 — ZERO HOUR: SITE-10',
    shortTitle: 'ZERO HOUR: SITE-10',
    categoryLabel: 'TRUE COOPERATIVE ENDING',
    tone: 'true',
    visualCategory: 'site10_coop_chopper',
    accentColor: '#22D3EE',
    borderHex: '#22D3EE',
    unlockRequirementHint:
      'Nightmare Protocol • 40/40 Lore Files • B2-13 Neutralizer Injected • B2-12 Master Ledger • Partner UNINJURED',
    lockedBreadcrumbHint:
      'Endure the harshest protocol, recover every hidden record across all three levels, and extract with your ally unharmed.',
    archiveSummary:
      'Marcus Vance and Dr. Elena Rostova escape The Cradle together with all 40 classified files and the Master Ledger, intercepting the 78.4°N sub-glacial Site-10 coordinates.',
  },
  ending_02: {
    id: 'ending_02',
    indexNumber: 2,
    numberPadded: '02',
    badgeText: 'ENDING 02 / 12 — GHOST OF THE CRADLE',
    shortTitle: 'GHOST OF THE CRADLE',
    categoryLabel: 'TRUE SOLO ENDING',
    tone: 'true',
    visualCategory: 'site10_lone_storm',
    accentColor: '#22D3EE',
    borderHex: '#22D3EE',
    unlockRequirementHint:
      'Nightmare Protocol • 40/40 Lore Files • B2-13 Neutralizer Injected • B2-12 Master Ledger • Solo Extraction (Partner Lost / Wounded)',
    lockedBreadcrumbHint:
      'Survive the harshest protocol alone after gathering every scattered document beneath the compound.',
    archiveSummary:
      'Emerging alone into the coastal storm with every Nightmare dossier and the Master Ledger, the lone operative locks onto Aegis-Vanguard’s polar Site-10 fortress.',
  },
  ending_03: {
    id: 'ending_03',
    indexNumber: 3,
    numberPadded: '03',
    badgeText: 'ENDING 03 / 12 — TWO SURVIVORS, ONE TRUTH',
    shortTitle: 'TWO SURVIVORS, ONE TRUTH',
    categoryLabel: 'GOOD CO-OP ENDING',
    tone: 'good',
    visualCategory: 'good_coop_dawn',
    accentColor: '#22D3EE',
    borderHex: '#22D3EE',
    unlockRequirementHint:
      'Standard/Hardcore (or Nightmare <40 Lore) • B2-13 Neutralizer Injected • B2-12 Master Ledger • Partner UNINJURED',
    lockedBreadcrumbHint:
      'Stabilize the deepest biohazard threat, secure executive proof of the outbreak, and reach the surface together.',
    archiveSummary:
      'Both operatives extract side-by-side at break of dawn, broadcasting the unredacted Necrogenesis Master Ledger across global press channels.',
  },
  ending_04: {
    id: 'ending_04',
    indexNumber: 4,
    numberPadded: '04',
    badgeText: 'ENDING 04 / 12 — LONE WITNESS',
    shortTitle: 'LONE WITNESS',
    categoryLabel: 'GOOD SOLO ENDING',
    tone: 'good',
    visualCategory: 'good_solo_dawn',
    accentColor: '#22D3EE',
    borderHex: '#22D3EE',
    unlockRequirementHint:
      'Standard/Hardcore (or Nightmare <40 Lore) • B2-13 Neutralizer Injected • B2-12 Master Ledger • Partner Lost or Wounded',
    lockedBreadcrumbHint:
      'Carry hard financial proof out of the depths after the facility separates you from your ally.',
    archiveSummary:
      'Walking alone off the coastal pier at dawn, the sole combat survivor leaks the Necrogenesis Master Ledger to indict Aegis-Vanguard’s boardroom.',
  },
  ending_05: {
    id: 'ending_05',
    indexNumber: 5,
    numberPadded: '05',
    badgeText: 'ENDING 05 / 12 — PROMISE KEPT',
    shortTitle: 'PROMISE KEPT',
    categoryLabel: 'HEROIC SACRIFICE ENDING',
    tone: 'sacrifice',
    visualCategory: 'sacrifice_memorial',
    accentColor: '#F59E0B',
    borderHex: '#F59E0B',
    unlockRequirementHint:
      'B2-13 Neutralizer Injected • B2-12 Master Ledger Secured • Partner SACRIFICED (B2-07 Drawbridge or B2-13 Core)',
    lockedBreadcrumbHint:
      'When a seized mechanism or failing bulkhead demands a final stand below, honor their sacrifice by leaking the truth at dawn.',
    archiveSummary:
      'Honoring your fallen partner’s final stand in Sub-Level B2, you transmit the Necrogenesis Master Ledger at sunrise so their sacrifice brings down Aegis-Vanguard.',
  },
  ending_06: {
    id: 'ending_06',
    indexNumber: 6,
    numberPadded: '06',
    badgeText: 'ENDING 06 / 12 — ASHES WITHOUT PROOF',
    shortTitle: 'ASHES WITHOUT PROOF',
    categoryLabel: 'PYRRHIC ENDING',
    tone: 'pyrrhic',
    visualCategory: 'pyrrhic_redacted',
    accentColor: '#F59E0B',
    borderHex: '#F59E0B',
    unlockRequirementHint:
      'B2-13 Neutralizer Injected • Apex Bio-Warden Defeated • NO Master Ledger • Partner Survived (UNINJURED / WOUNDED)',
    lockedBreadcrumbHint:
      'Contain the deepest threat and escape with your ally, leaving the executive records buried in the dark.',
    archiveSummary:
      'Both operatives survive the night, but without B2-12’s Master Ledger, Aegis-Vanguard buries The Cradle beneath a fabricated chemical-plant fire story.',
  },
  ending_07: {
    id: 'ending_07',
    indexNumber: 7,
    numberPadded: '07',
    badgeText: 'ENDING 07 / 12 — CONTAMINATION BREACH',
    shortTitle: 'CONTAMINATION BREACH',
    categoryLabel: 'BAD ENDING A',
    tone: 'bad',
    visualCategory: 'airstrike_breach',
    accentColor: '#EF4444',
    borderHex: '#EF4444',
    unlockRequirementHint:
      'Ascend & Complete B2-15 Freight Elevator WITHOUT Injecting the Cryo-Necrosis Neutralizer in B2-13',
    lockedBreadcrumbHint:
      'Force an early surface ascent before neutralizing the deepest biological strain below.',
    archiveSummary:
      'Left un-neutralized in B2-13, Mother-Strain spores erupt through the coastal foundry roof—triggering a ruthless Operation Cauterize surface air-strike.',
  },
  ending_08: {
    id: 'ending_08',
    indexNumber: 8,
    numberPadded: '08',
    badgeText: 'ENDING 08 / 12 — SILENCED CLEANER',
    shortTitle: 'SILENCED CLEANER',
    categoryLabel: 'BAD ENDING B',
    tone: 'bad',
    visualCategory: 'cleaner_ambush',
    accentColor: '#EF4444',
    borderHex: '#EF4444',
    unlockRequirementHint:
      'B2-13 Neutralizer Injected • NO Master Ledger • Partner Dead (LOST or SACRIFICED)',
    lockedBreadcrumbHint:
      'Reach the surface alone without a surviving witness or encrypted leverage to stay Command’s hand.',
    archiveSummary:
      'Stepping onto the fog-shrouded coastal pier alone with zero witnesses or encrypted leverage, an Aegis-Vanguard cleaner team closes all loose ends.',
  },
  ending_09: {
    id: 'ending_09',
    indexNumber: 9,
    numberPadded: '09',
    badgeText: 'ENDING 09 / 12 — ZERO HOUR CONSUMED',
    shortTitle: 'ZERO HOUR CONSUMED',
    categoryLabel: 'BAD ENDING C',
    tone: 'bad',
    visualCategory: 'zero_hour_core_wipe',
    accentColor: '#EF4444',
    borderHex: '#EF4444',
    unlockRequirementHint:
      'Facility Chronometer Reaches 00:00:00 Midnight Before Surface Extraction',
    lockedBreadcrumbHint:
      'Let the facility chronometer reach 00:00:00 Midnight before escaping the compound.',
    archiveSummary:
      'At 00:00:00 Midnight, AEGIS CORE unleashes the automated Zero Hour Thermal Sterilization Purge, incinerating every level of The Cradle.',
  },
  ending_10: {
    id: 'ending_10',
    indexNumber: 10,
    numberPadded: '10',
    badgeText: 'ENDING 10 / 12 — THE SHIBA PROTOCOL',
    shortTitle: 'THE SHIBA PROTOCOL',
    categoryLabel: 'SECRET ENDING 1 • STANDARD',
    tone: 'joke',
    visualCategory: 'joke_shiba_booth',
    accentColor: '#F59E0B',
    borderHex: '#F59E0B',
    secretDifficultyTag: 'STD',
    requiredDifficulty: 'standard',
    unlockRequirementHint:
      'Standard Difficulty • NG+ Anomaly: Use Tarnished Bone Key (1F-02 Microwave) on the Shiba Hatch in B2-12 Data Archive',
    lockedBreadcrumbHint:
      'Requires Standard Difficulty: follow kibble and pawprints from 1F-02 Breakroom to the Shiba hatch in B2-12.',
    archiveSummary:
      'Behind B2-12’s server console sits Chief Director Shiba in tiny sunglasses, revealing the entire lockdown was calibrated to protect a warm kibble bowl.',
  },
  ending_11: {
    id: 'ending_11',
    indexNumber: 11,
    numberPadded: '11',
    badgeText: 'ENDING 11 / 12 — SITE-99 EXTRACTION',
    shortTitle: 'SITE-99 EXTRACTION',
    categoryLabel: 'SECRET ENDING 2 • HARDCORE',
    tone: 'joke',
    visualCategory: 'joke_site99_ufo',
    accentColor: '#F59E0B',
    borderHex: '#F59E0B',
    secretDifficultyTag: 'HC',
    requiredDifficulty: 'hardcore',
    unlockRequirementHint:
      'Hardcore Difficulty • NG+ Anomaly: Activate all 3 Skylight Capacitors (1F-05, B1-06, B2-08) beneath 1F-04 Atrium Skylight',
    lockedBreadcrumbHint:
      'Requires Hardcore Difficulty: gather three humming Skylight capacitors across three floors and align them in 1F-04.',
    archiveSummary:
      'Sub-band 99.9 MHz summons a chrome flying saucer over the Main Atrium skylight, beaming up Vance, Elena, and one confused waving Bio-Warden.',
  },
  ending_12: {
    id: 'ending_12',
    indexNumber: 12,
    numberPadded: '12',
    badgeText: "ENDING 12 / 12 — THE ARCHITECT'S COFFEE BREAK",
    shortTitle: "THE ARCHITECT'S COFFEE BREAK",
    categoryLabel: 'SECRET ENDING 3 • NIGHTMARE',
    tone: 'joke',
    visualCategory: 'joke_architect_hanoi',
    accentColor: '#F59E0B',
    borderHex: '#F59E0B',
    secretDifficultyTag: 'NM',
    requiredDifficulty: 'nightmare',
    unlockRequirementHint:
      'Nightmare Difficulty • Sector 00 (100% Mastery): Press the Sector 00 Red Button on Master Console',
    lockedBreadcrumbHint:
      'Requires Nightmare Difficulty: achieve total mastery to unseal Sector 00 and press the Sector 00 red button.',
    archiveSummary:
      'Zooms out from The Cradle to a rainy midnight desk in Hanoi with Vietnamese phin coffee dripping beside the CRT monitor while the cast clocks out.',
  },
};

export function isValidEndingId(raw: unknown): raw is EndingId {
  return typeof raw === 'string' && (ALL_ENDING_IDS as string[]).includes(raw);
}

export function loadUnlockedEndings(): EndingId[] {
  const out = new Set<EndingId>();
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(ENDING_ARCHIVE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (isValidEndingId(item)) out.add(item);
          }
        }
      }
    } catch {
      // Ignore storage read error
    }
  }

  // Hydrate from previously unlocked joke endings in Mastery state so legacy progress counts
  const mastery = loadMasteryState();
  if (mastery.jokeEndingsUnlocked.includes('shiba_protocol')) {
    out.add('ending_10');
  }
  if (mastery.jokeEndingsUnlocked.includes('ufo_extraction')) {
    out.add('ending_11');
  }
  if (mastery.jokeEndingsUnlocked.includes('architect_coffee')) {
    out.add('ending_12');
  }

  return ALL_ENDING_IDS.filter((id) => out.has(id));
}

export function recordEndingUnlocked(endingId: EndingId): {
  unlockedEndings: EndingId[];
  wasNewlyUnlocked: boolean;
} {
  const existing = loadUnlockedEndings();
  const wasNewlyUnlocked = !existing.includes(endingId);
  const merged = ALL_ENDING_IDS.filter(
    (id) => existing.includes(id) || id === endingId,
  );

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        ENDING_ARCHIVE_STORAGE_KEY,
        JSON.stringify(merged),
      );
    } catch {
      // Ignore quota errors
    }
  }

  if (endingId === 'ending_01' || endingId === 'ending_02') {
    markTrueEpilogueUnlocked();
  } else if (endingId === 'ending_10') {
    recordJokeEndingUnlocked('shiba_protocol');
  } else if (endingId === 'ending_11') {
    recordJokeEndingUnlocked('ufo_extraction');
  } else if (endingId === 'ending_12') {
    recordJokeEndingUnlocked('architect_coffee');
  }

  return {unlockedEndings: merged, wasNewlyUnlocked};
}

export function getEndingArchiveState(): {unlockedIds: EndingId[]} {
  return {
    unlockedIds: loadUnlockedEndings(),
  };
}

export function hasUnlockedAllSecretEndings(): boolean {
  const {unlockedIds} = getEndingArchiveState();
  return (
    unlockedIds.includes('ending_10') &&
    unlockedIds.includes('ending_11') &&
    unlockedIds.includes('ending_12')
  );
}

/**
 * Checks Credential Pouch (`ownedKeyItems`), Field Backpack (`inventory`),
 * Safe Room Pneumatic Vault (`storage`), `collectedMasterLedger` flag, and world pickup state
 * so carrying OR depositing the Necrogenesis Master Ledger from B2-12 always counts reliably!
 */
export function checkHasMasterLedger(opts: {
  collectedMasterLedger?: boolean;
  collectedLoreIds?: string[];
  ownedKeyItems: KeyItemId[];
  inventory: (InventorySlot | null)[];
  storage: (InventorySlot | null)[];
  pickups?: WorldPickup[];
}): boolean {
  if (opts.collectedMasterLedger) return true;
  if (opts.collectedLoreIds?.includes('lore_05_master_ledger')) return true;
  if (opts.ownedKeyItems.includes('necrogenesis_master_ledger')) return true;
  if (countItemInSlots(opts.inventory, 'necrogenesis_master_ledger') > 0) {
    return true;
  }
  if (countItemInSlots(opts.storage, 'necrogenesis_master_ledger') > 0) {
    return true;
  }
  if (
    opts.pickups?.some(
      (pk) => pk.itemId === 'necrogenesis_master_ledger' && pk.collected,
    )
  ) {
    return true;
  }
  return false;
}

export interface EndingEvaluationInput {
  directJokeEnding?: JokeEndingId | null;
  zeroHourExpired?: boolean;
  neutralizerInjected: boolean;
  hasMasterLedger: boolean;
  partnerState: PartnerState;
  difficulty: DifficultyId;
  plotLoreCount: number;
}

/**
 * Deterministic 12-Ending Evaluator with unambiguous priority rules and zero fallthroughs.
 */
export function evaluateZeroHourEnding(
  input: EndingEvaluationInput,
): EndingId {
  // 1. Difficulty-Locked Secret / Joke Endings (10 = Standard, 11 = Hardcore, 12 = Nightmare)
  if (input.directJokeEnding) {
    const clearance = validateSecretEndingClearance(
      input.directJokeEnding,
      input.difficulty,
    );
    if (clearance.allowed) {
      if (input.directJokeEnding === 'shiba_protocol') return 'ending_10';
      if (input.directJokeEnding === 'ufo_extraction') return 'ending_11';
      if (input.directJokeEnding === 'architect_coffee') return 'ending_12';
    }
  }

  // 2. Facility Chronometer Reached 00:00 Midnight Before Extraction -> Ending 09
  if (input.zeroHourExpired) return 'ending_09';

  // 3. B2-15 Freight Elevator Ascended WITHOUT B2-13 Cryo-Neutralizer -> Ending 07
  if (!input.neutralizerInjected) return 'ending_07';

  // 4. Neutralizer Injected === true -> Branch on Master Ledger, Partner Fate & Nightmare 40/40
  if (input.hasMasterLedger) {
    if (input.partnerState === 'SACRIFICED') {
      return 'ending_05';
    }
    const isNightmareFullArchive =
      input.difficulty === 'nightmare' && input.plotLoreCount >= LORE_ARCHIVE.length;
    if (isNightmareFullArchive) {
      return input.partnerState === 'UNINJURED' ? 'ending_01' : 'ending_02';
    }
    return input.partnerState === 'UNINJURED' ? 'ending_03' : 'ending_04';
  }

  // 5. Neutralizer Injected === true + NO Master Ledger
  if (
    input.partnerState === 'UNINJURED' ||
    input.partnerState === 'WOUNDED' ||
    input.partnerState === 'INJURED_EXTRACTED'
  ) {
    return 'ending_06';
  }
  return 'ending_08';
}

export interface RunRankSummary {
  rank: 'S' | 'A' | 'B' | 'C';
  color: string;
  label: string;
  achievedMasteryRankS: boolean;
}

export function computeEpilogueRunRank(opts: {
  endingId: EndingId;
  elapsedSeconds: number;
  plotLoreCount: number;
  savesUsed: number;
}): RunRankSummary {
  const {endingId, elapsedSeconds, plotLoreCount, savesUsed} = opts;
  if (endingId === 'ending_09') {
    return {
      rank: 'C',
      color: '#FF4D6D',
      label: 'CONSUMED AT 00:00 MIDNIGHT',
      achievedMasteryRankS: false,
    };
  }
  const achievedMasteryRankS = elapsedSeconds <= 960 && plotLoreCount >= 14;
  if (achievedMasteryRankS && endingId !== 'ending_07') {
    return {
      rank: 'S',
      color: '#FFF3B0',
      label:
        savesUsed === 0
          ? 'SUPREME OPERATIVE • ZERO SAVES'
          : 'ELITE TACTICAL CLEAR (≤16:00 & 14+ LORE)',
      achievedMasteryRankS: true,
    };
  }
  if (
    elapsedSeconds <= 1500 &&
    plotLoreCount >= 10 &&
    endingId !== 'ending_07'
  ) {
    return {
      rank: 'A',
      color: '#2EC4B6',
      label: 'COMMENDED FIELD EXTRACTION',
      achievedMasteryRankS,
    };
  }
  if (elapsedSeconds <= 2280) {
    return {
      rank: 'B',
      color: '#F4A261',
      label: 'STANDARD CONTAINMENT SURVIVOR',
      achievedMasteryRankS,
    };
  }
  return {
    rank: 'C',
    color: '#94A3B8',
    label: 'ATTRITION SURVIVOR',
    achievedMasteryRankS,
  };
}

export function computeNewlyUnlockedRewards(
  before: PersistentMasteryState,
  after: PersistentMasteryState,
  operativeId: OperativeId,
): string[] {
  const rewards: string[] = [];

  for (const oId of OUTFIT_ORDER) {
    if (oId === 'standard_issue') continue;
    if (!isOutfitUnlocked(oId, before) && isOutfitUnlocked(oId, after)) {
      rewards.push(`Outfit Unlocked: ${OUTFIT_SPECS[oId][operativeId].title}`);
    }
  }

  const hadStdBefore =
    before.standardCleared || before.hardcoreCleared || before.nightmareCleared;
  const hasStdAfter =
    after.standardCleared || after.hardcoreCleared || after.nightmareCleared;
  if (!hadStdBefore && hasStdAfter) {
    rewards.push('Vault Gear: Tactical Laser-Focus Module [NG+]');
  }

  const hadHcBefore = before.hardcoreCleared || before.nightmareCleared;
  const hasHcAfter = after.hardcoreCleared || after.nightmareCleared;
  if (!hadHcBefore && hasHcAfter) {
    rewards.push('Vault Gear: Reinforced Vibro-Blade & Overcharged Arc Baton');
  }

  const hadNmOrSBefore = before.nightmareCleared || before.rankSAchieved;
  const hasNmOrSAfter = after.nightmareCleared || after.rankSAchieved;
  if (!hadNmOrSBefore && hasNmOrSAfter) {
    rewards.push(
      'Vault Gear: Infinite-Ammo Tactical SMG & Experimental Rail-Pistol',
    );
  }

  return rewards;
}

export interface BuiltEndingEpilogueContent {
  meta: EndingMetadata;
  subtitleTagline: string;
  chronicleParagraphs: string[];
  voicedSteps: EndingVoicedStep[];
}

function buildRelicContinuityParagraph(opts: {
  endingId: EndingId;
  isElena: boolean;
  danielLocketRecovered: boolean;
  whistleblowerDriveRecovered: boolean;
}): string {
  const {
    endingId,
    isElena,
    danielLocketRecovered,
    whistleblowerDriveRecovered,
  } = opts;
  const isSurvivorWhistleblower =
    endingId === 'ending_01' ||
    endingId === 'ending_02' ||
    endingId === 'ending_03' ||
    endingId === 'ending_04' ||
    endingId === 'ending_05' ||
    endingId === 'ending_06';

  if (isSurvivorWhistleblower) {
    const locketClause = danielLocketRecovered
      ? 'With the engraved Brass Family Locket recovered from B2 08, Corporal Daniel Vance receives full military exoneration as the locket and his survivor pension are delivered directly into the hands of Sarah and Lily Vance.'
      : isElena
        ? 'Inside Sub Level B2, the frozen Sector 4 corporal in B2 08 and his personal keepsake remained unrecovered behind the sealed thermal annex.'
        : 'Left behind inside frozen Annex B2 08, Daniel Vance’s Brass Family Locket could not be returned to Sarah and Lily Vance.';

    const driveClause = whistleblowerDriveRecovered
      ? 'At the same time, Dr. Elena Rostova’s encrypted Aegis Whistleblower Drive from B2 04 exposes Director Sterling’s forged clinical trial authorizations in open court, clearing Elena’s research signature completely.'
      : 'Because the Aegis Whistleblower Drive remained unrecovered inside Cryo Archive Vault B2 04, Director Sterling’s forged signatures on the Stage One trial manifests stay buried in classified litigation.';

    return `${locketClause} ${driveClause}`;
  }

  // Sacrifice / Containment / Bonus Endings (07 - 12): Overlord Hale's final 94.8 MHz burst relay
  if (danielLocketRecovered && whistleblowerDriveRecovered) {
    return 'Before the midnight thermal wipe severed subterranean comms, Overlord Hale’s final 94.8 MHz burst relay captured Corporal Daniel Vance’s Suit Black Box service record alongside Elena’s Aegis Whistleblower Drive, beaming Daniel’s exoneration to Sarah and Lily Vance and exposing Sterling’s forged trial orders.';
  }
  if (danielLocketRecovered) {
    return 'Before the midnight thermal wipe consumed Sector 09, Overlord Hale’s final 94.8 MHz burst relay extracted Corporal Daniel Vance’s Suit Black Box service record and locket registry to clear his name for Sarah and Lily Vance, while Elena’s Aegis Whistleblower Drive remained unrecovered inside B2 04.';
  }
  if (whistleblowerDriveRecovered) {
    return 'Before the midnight thermal wipe consumed Sector 09, Overlord Hale’s final 94.8 MHz burst relay uploaded the Aegis Whistleblower Drive out of The Cradle to expose Sterling’s forged trial authorizations, though Daniel Vance’s Brass Family Locket remained unrecovered in B2 08.';
  }
  return 'Before the midnight thermal wipe cut off the 94.8 MHz carrier, Overlord Hale’s final burst relay could only archive partial telemetry: both Daniel Vance’s Brass Family Locket in B2 08 and Elena’s Aegis Whistleblower Drive in B2 04 remained unrecovered inside Sector 09.';
}

export function buildEndingEpilogueContent(opts: {
  endingId: EndingId;
  operativeId: OperativeId;
  partnerState: PartnerState;
  danielLocketRecovered?: boolean;
  whistleblowerDriveRecovered?: boolean;
}): BuiltEndingEpilogueContent {
  const {
    endingId,
    operativeId,
    partnerState,
    danielLocketRecovered = false,
    whistleblowerDriveRecovered = false,
  } = opts;
  const baseMeta = ENDING_REGISTRY[endingId];
  const locMeta = localizationDirector.getEndingText(endingId);
  const meta: EndingMetadata = {
    ...baseMeta,
    badgeText: locMeta.badgeText,
    shortTitle: locMeta.shortTitle,
    categoryLabel: locMeta.categoryLabel,
    unlockRequirementHint: locMeta.unlockRequirementHint,
    archiveSummary: locMeta.archiveSummary,
  };
  const isElena = operativeId === 'elena';

  const locPack = getLocaleNarrativePack(localizationDirector.getLocale());
  if (locPack) {
    const locBuilt = locPack.getEndingContent({
      endingId,
      operativeId,
      partnerState,
    });
    const locCont = locPack.buildRelicContinuityParagraph({
      endingId,
      isElena,
      danielLocketRecovered,
      whistleblowerDriveRecovered,
    });
    return {
      meta,
      subtitleTagline: locBuilt.subtitleTagline,
      chronicleParagraphs: [...locBuilt.chronicleParagraphs, locCont],
      voicedSteps: locBuilt.voicedSteps,
    };
  }
  const opSpeaker: 'VANCE' | 'ELENA' = isElena ? 'ELENA' : 'VANCE';
  const partnerSpeaker: 'VANCE' | 'ELENA' = isElena ? 'VANCE' : 'ELENA';
  const partnerFullName = isElena
    ? 'Agent Marcus Vance'
    : 'Dr. Elena Rostova';
  const continuityPara = buildRelicContinuityParagraph({
    endingId,
    isElena,
    danielLocketRecovered,
    whistleblowerDriveRecovered,
  });

  const withContinuity = (
    built: BuiltEndingEpilogueContent,
  ): BuiltEndingEpilogueContent => ({
    ...built,
    chronicleParagraphs: [...built.chronicleParagraphs, continuityPara],
  });

  switch (endingId) {
    case 'ending_01':
      return withContinuity({
        meta,
        subtitleTagline:
          'COORDINATES 78.4°N, 14.2°E VERIFIED — SUB-GLACIAL SISTER FACILITY: SITE-10',
        chronicleParagraphs: isElena
          ? [
              'As the B2-15 freight platform bursts into the coastal squall, Dr. Elena Rostova and Agent Marcus Vance haul each other onto a commandeered Aegis rotorcraft seconds before thermite charges collapse The Cradle into the sea.',
              'With all 40 classified files cross-linked to the B2-12 Necrogenesis Master Ledger, Dr. Rostova’s Bio-Scanner intercepts an automated tight-beam burst from the dying reactor—forty-eight active bio-reactors are already coming online beneath the polar ice sheet at Sub-Glacial Site-10.',
              'Neither operative sets course for safe harbor. Banking into the northern gale with full proof of the Boardroom’s crimes and Corporal Daniel Vance’s ID tag secured, Elena and Marcus lock coordinates 78.4°N, 14.2°E into the cockpit nav-computer to burn Site-10 out at the root.',
            ]
          : [
              'Bursting onto the storm-lashed coastal heli-deck, Marcus Vance and Dr. Elena Rostova commandeer an outbound Aegis extraction chopper as subterranean thermite charges drop The Cradle into the Atlantic surf.',
              'Inside the cabin, Elena plugs the B2-12 Necrogenesis Master Ledger into her decrypted 40-file Nightmare archive—catching AEGIS-CORE’s final 94.8 MHz tight-beam handshake to a sister complex beneath the northern ice shelf: Sub-Glacial Site-10, where forty-eight bio-reactors just woke.',
              'Checking his spare magazines beside Daniel’s recovered ID tag, Vance meets Rostova’s gaze and turns the chopper north into the storm. Zero Hour did not end at The Cradle—and Site-10 will never see them coming.',
            ],
        voicedSteps: [
          {
            speaker: 'FACILITY_AI',
            voiceSpeaker: 'FACILITY_AI',
            banner: '94.8 MHz TIGHT BEAM INTERCEPT • ORIGIN: B2 ARCHIVE UPLINK',
            script:
              'Apex Bio-Warden terminated. [short] Uploading Combat Model Omega telemetry via polar relay to Sub-Glacial Sister Complex: {crimson:Site-10 — Coordinates 78.4 North, 14.2 East}.',
          },
          {
            speaker: partnerSpeaker,
            voiceSpeaker: partnerSpeaker,
            banner: `COOPERATIVE EXTRACTION • ${partnerFullName.toUpperCase()}`,
            script: isElena
              ? 'We have the {amber:Master Ledger} and all forty classified files, Doc—and look at that radar spike! [short] Forty-eight active cores under the polar glacier at {cyan:Site-10}!'
              : 'Marcus, the {amber:Master Ledger} decrypted all forty files! [short] AEGIS-CORE just pinged forty-eight active bio-reactors beneath the polar ice at {cyan:Site-10}!',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'TRUE COOPERATIVE EPILOGUE • COURSE LOCKED: 78.4°N, 14.2°E',
            script: isElena
              ? 'Commander Hale thought The Cradle was the whole project. [short] Keep us on bearing {cyan:78.4 North}, Marcus—we finish Site-10 together.'
              : 'Daniel died trying to warn us about them, Elena. [short] Lock in {cyan:78.4 North}—Aegis-Vanguard has nowhere left to hide.',
          },
        ],
      });

    case 'ending_02':
      return withContinuity({
        meta,
        subtitleTagline:
          'SOLO NIGHTMARE DOSSIER COMPLETE — LONE OPERATIVE HUNTING POLAR SITE-10',
        chronicleParagraphs: isElena
          ? [
              partnerState === 'WOUNDED'
                ? 'Limping off the B2-15 freight platform into freezing coastal rain while a wounded Marcus Vance evacuates separately via emergency skiff on 94.8 MHz overwatch, Dr. Elena Rostova clutches the unredacted Master Ledger and all 40 Nightmare intelligence files.'
                : 'Stepping off the scorched B2-15 freight platform into lashing coastal rain—the sole combat survivor of The Cradle—Dr. Elena Rostova clutches the B2-12 Necrogenesis Master Ledger and all 40 classified files against her torn hazmat coat.',
              'As the foundry collapses behind her, her Bio-Scanner decodes Dr. Aris Thorne’s final dead-man cipher: The Cradle was merely a calibration crucible for Sub-Glacial Site-10 at 78.4°N, 14.2°E.',
              'Uploading encrypted mirrors of the Master Ledger to international tribunals from the rain-slick pier, Elena vanishes into the pre-dawn fog—a ghost armed with every formula needed to dismantle Site-10 alone.',
            ]
          : [
              partnerState === 'WOUNDED'
                ? 'Emerging onto the rain-lashed coastal pier while a wounded Dr. Elena Rostova extracts separately down-coast over 94.8 MHz comms, Marcus Vance carries the B2-12 Necrogenesis Master Ledger and all 40 classified files out of the inferno.'
                : 'Emerging alone onto the rain-lashed coastal pier as subterranean charges collapse The Cradle behind him, Marcus Vance stands as the sole survivor carrying the B2-12 Necrogenesis Master Ledger and all 40 Nightmare dossiers.',
              'Across his tac-pad flashes AEGIS-CORE’s intercepted polar relay: forty-eight sister bio-reactors awakening beneath the ice at Sub-Glacial Site-10 (78.4°N, 14.2°E).',
              'After transmitting the Master Ledger to global oversight channels in Corporal Daniel Vance’s name, Marcus chambers a fresh magazine and disappears into the northern squall to hunt Site-10 himself.',
            ],
        voicedSteps: [
          {
            speaker: 'ARIS_THORNE',
            voiceSpeaker: 'ARIS_THORNE',
            banner: 'DEAD MAN CIPHER UNLOCKED • 40 / 40 NIGHTMARE DOSSIER',
            script:
              'If you recovered all forty records and the Master Ledger, listen closely. [beat] The Cradle was only a proving ground—forty-eight active bio-reactors await beneath the ice at {crimson:Site-10, 78.4 North}!',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'TRUE SOLO EPILOGUE • GHOST OF THE CRADLE',
            script: isElena
              ? 'The {amber:Master Ledger} is uploading to the world, and {cyan:Site-10} is on my scanner. [short] Aegis-Vanguard created this nightmare—I will end it myself.'
              : 'The {amber:Master Ledger} just went live on every press feed, Hale. [short] Coordinates {cyan:78.4 North} are locked—I am coming for Site-10.',
          },
        ],
      });

    case 'ending_03':
      return withContinuity({
        meta,
        subtitleTagline:
          'DAWN OVER THE PIER — BOTH OPERATIVES EXTRACT ALIVE WITH THE MASTER LEDGER',
        chronicleParagraphs: isElena
          ? [
              'Cold golden sunlight breaks across the Atlantic horizon as Dr. Elena Rostova and Agent Marcus Vance step off the B2-15 freight lift onto the coastal pier, leaving the frozen ruins of The Cradle smoldering behind them.',
              'With the Cryo-Necrosis Neutralizer halting the Mother-Strain permanently and the unredacted B2-12 Necrogenesis Master Ledger safe in hand, both survivors transmit irrefutable proof of Aegis-Vanguard’s illegal human splicing before cleaner helicopters can scramble.',
              'By noon, emergency warrants sweep Aegis-Vanguard’s executive tower while Commander R. Hale vanishes into custody—two witnesses standing together in the daylight with one undeniable truth.',
            ]
          : [
              'First light cuts through the coastal mist as Marcus Vance and Dr. Elena Rostova stride off the B2-15 freight elevator onto the wooden pier, the Cryo-Neutralizer having entombed The Cradle’s core in sub-zero ice.',
              'Together they uplink the B2-12 Necrogenesis Master Ledger across open maritime and press satellites—exposing every black-budget signature, Cpl. Daniel Vance’s sacrifice, and Dr. Julian Thorne’s coerced mutation.',
              'As Coast Guard cutters nose through the dawn swells toward the pier, Aegis-Vanguard’s cover-up crumbles worldwide before breakfast.',
            ],
        voicedSteps: [
          {
            speaker: partnerSpeaker,
            voiceSpeaker: partnerSpeaker,
            banner: `COOPERATIVE DAWN EXTRACTION • ${partnerFullName.toUpperCase()}`,
            script: isElena
              ? 'Sun is coming up over the pier, Doctor—and the {amber:Necrogenesis Master Ledger} just hit ninety-eight... one hundred percent uploaded!'
              : 'Sunrise over the water, Marcus—and the {amber:Necrogenesis Master Ledger} just finished broadcasting to every international newsroom!',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'GOOD CO OP ENDING • AEGIS VANGUARD EXPOSED',
            script: isElena
              ? 'Julian Thorne and Daniel Vance will not be buried in a cover-up. [short] We made it out together, Marcus—and the world finally knows the truth.'
              : 'No cleaner team can scrub this now, Doc. [short] Two survivors, one truth—we actually made it.',
          },
        ],
      });

    case 'ending_04':
      return withContinuity({
        meta,
        subtitleTagline:
          'SOLE FIELD EXTRACTOR AT DAWN — BROADCASTING THE MASTER LEDGER ALONE',
        chronicleParagraphs: isElena
          ? [
              partnerState === 'WOUNDED'
                ? 'Pale dawn mist drifts across the coastal pier as Dr. Elena Rostova emerges from the B2-15 shaft, linking up on 94.8 MHz with a wounded Marcus Vance who limped out via the B2-03 service culvert.'
                : 'Pale dawn mist drifts across the quiet coastal pier as Dr. Elena Rostova steps off the B2-15 freight elevator alone—the sole survivor to walk out of The Cradle’s deepest level.',
              'Though battered and exhausted, she holds the unredacted B2-12 Necrogenesis Master Ledger tight against her chest. Resting her portable transmitter on a rusted mooring bollard, she broadcasts every encrypted ledger entry to international bio-ethics courts.',
              'Aegis-Vanguard’s stock collapses within hours as federal marshals raid their headquarters—the testimony of one relentless scientist toppling an empire.',
            ]
          : [
              partnerState === 'WOUNDED'
                ? 'Gray-gold dawn breaks over the coastal pier as Marcus Vance steps off the B2-15 platform, catching a relieved 94.8 MHz ping from a wounded Dr. Elena Rostova recovering downshore.'
                : 'Gray-gold dawn breaks over the coastal pier as Marcus Vance walks off the B2-15 freight platform alone, carrying his brother Daniel’s bloodstained ID tag and the B2-12 Necrogenesis Master Ledger.',
              'With the Mother-Strain frozen solid beneath hundreds of tons of rock, Vance patches his tactical radio into open coastal emergency channels and transmits the entire Aegis-Vanguard ledger unedited.',
              'Sent in as a disposable cleaner, Marcus Vance walks into the morning fog as the lone witness who burned Aegis-Vanguard’s boardroom to the ground.',
            ],
        voicedSteps: [
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'GOOD SOLO ENDING • LONE WITNESS AT DAWN',
            script: isElena
              ? 'The core is frozen solid, and the {amber:Master Ledger} is broadcasting on every open channel. [short] It cost almost everything—but Aegis-Vanguard will answer for The Cradle.'
              : 'Sent me in here to clean up their mess... [short] Instead, the {amber:Master Ledger} just went public worldwide. Rest easy, Daniel—it is done.',
          },
        ],
      });

    case 'ending_05':
      return withContinuity({
        meta,
        subtitleTagline:
          'IN MEMORY OF A FALLEN ALLY — BROADCASTING THE TRUTH THEY BOUGHT WITH THEIR LIFE',
        chronicleParagraphs: isElena
          ? [
              'Crimson sunrise spills across the Atlantic waves as Dr. Elena Rostova kneels alone at the edge of the coastal pier, setting Marcus Vance’s scorched tactical badge beside her uplink terminal.',
              'Down in Sub-Level B2, Marcus gave his life holding back the horror so Elena could freeze the Mother-Strain and carry the B2-12 Necrogenesis Master Ledger to the surface.',
              'As the progress bar reaches 100% and global broadcasters break the story of The Cradle, Elena whispers a quiet vow over the morning tide: neither Marcus nor Daniel Vance will ever be forgotten—promise kept.',
            ]
          : [
              'Crimson sunrise spills across the coastal pier as Marcus Vance rests Dr. Elena Rostova’s cracked Virology Lab Badge beside his tactical radio transmitter.',
              'Deep inside Sub-Level B2, Elena sacrificed her own extraction window to buy Marcus the seconds needed to freeze the bio-reactor and escape with the B2-12 Necrogenesis Master Ledger.',
              'Watching the encrypted ledger upload hit 100% across international press satellites, Vance salutes the smoking headland in silence. Her life bought the truth—and Aegis-Vanguard falls before sundown.',
            ],
        voicedSteps: [
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: `HEROIC SACRIFICE EPILOGUE • HONORING ${partnerFullName.toUpperCase()}`,
            script: isElena
              ? 'You held the line in Sub-Level B2 so I could reach the surface, Marcus. [beat] The {amber:Necrogenesis Master Ledger} is live across the world—promise kept.'
              : 'You bought me the opening to finish Zero Hour, Elena. [beat] Your {amber:Master Ledger} just exposed every name on Aegis-Vanguard’s board—promise kept.',
          },
        ],
      });

    case 'ending_06':
      return withContinuity({
        meta,
        subtitleTagline:
          'SURVIVED WITHOUT B2-12 EVIDENCE — AEGIS-VANGUARD BURIES THE CRADLE IN ASH',
        chronicleParagraphs: isElena
          ? [
              'Dr. Elena Rostova and Marcus Vance make it off the coastal foundry alive—the Mother-Strain frozen and the Apex Bio-Warden shattered—yet they emerge empty-handed without the B2-12 Necrogenesis Master Ledger.',
              'Within forty minutes, unmarked black Aegis-Vanguard helicopters ring the headland, scrubbing every server backup and declaring the disaster an "accidental offshore chemical leak."',
              'Alive but stripped of hard cryptographic proof, Elena and Marcus watch from across the bay as grey ash settles on the water—knowing Aegis-Vanguard’s boardroom walked away untouched.',
            ]
          : [
              'Marcus Vance and Dr. Elena Rostova survive the climb out of B2-15 after freezing the core and shattering the Apex Bio-Warden, escaping down the rocky shoreline before dawn.',
              'Yet without the encrypted Necrogenesis Master Ledger left behind in B2-12 Executive Data Archive, every public accusation is dismissed as unverified rumor while Aegis-Vanguard bulldozes the coastal ruin under quarantine decree.',
              'They kept their lives, and they stopped the outbreak—but the architects of Zero Hour are already funding their next black site.',
            ],
        voicedSteps: [
          {
            speaker: 'HALE',
            voiceSpeaker: 'HALE',
            banner: 'AEGIS VANGUARD MEDIA CONTAINMENT • CASE SEALED',
            script:
              'All B2-12 optical drives have been incinerated by containment teams. [short] Official press release stands: {amber:accidental industrial solvent fire—zero biological involvement}.',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'PYRRHIC SURVIVAL • ASHES WITHOUT PROOF',
            script: isElena
              ? 'We survived the night and stopped the pathogen... [beat] but without the {crimson:B2-12 Master Ledger}, Aegis-Vanguard just buried every crime under ash.'
              : 'We walked out breathing, Doc... [beat] but without that {crimson:Master Ledger} from B2-12, Hale and his boardroom just got away clean.',
          },
        ],
      });

    case 'ending_07':
      return withContinuity({
        meta,
        subtitleTagline:
          'B2-13 LEFT UN-NEUTRALIZED — PATHOGEN BREACHES SURFACE, TRIGGERING AIR-STRIKE',
        chronicleParagraphs: isElena
          ? [
              'Wrenching open the B2-15 surface doors without having injected the Cryo-Necrosis Neutralizer into B2-13, Dr. Elena Rostova stumbles onto the pier just as a geyser of crimson-emerald Mother-Strain spores erupts through the elevator shaft!',
              'Unchecked beneath the facility, the boiling Bio-Reactor ruptures the coastal foundry roof—forcing Overlord Command to authorize Operation Cauterize at maximum yield.',
              'High-altitude strike jets scream out of the clouds, turning the entire pier, foundry, and coastline into a roaring napalm firestorm as warning sirens wail across the bay.',
            ]
          : [
              'Forcing the B2-15 freight lift to the surface without neutralizing the B2-13 Bio-Reactor Core, Marcus Vance clears the blast doors only to hear the subterranean hive roar up the open elevator shaft behind him!',
              'Clouds of un-neutralized Strain-09 spores billow into the coastal wind as the Apex carapace regenerates in the smoke—tripping orbital bio-containment sensors instantaneously.',
              'Before Vance can reach the end of the pier, supersonic strike aircraft streak overhead and unleash a relentless thermobaric firebombing run across the entire peninsula.',
            ],
        voicedSteps: [
          {
            speaker: 'FACILITY_AI',
            voiceSpeaker: 'FACILITY_AI',
            banner: 'CODE OMEGA BREACH • B2 13 MOTHER STRAIN UN NEUTRALIZED!',
            script:
              'Critical alert: B2-13 Bio-Reactor was never cryo-neutralized! [short] {crimson:Uncontained Strain-09 spore plume detected breaching coastal surface shaft}!',
          },
          {
            speaker: 'HALE',
            voiceSpeaker: 'HALE',
            banner: 'OPERATION CAUTERIZE • SURFACE AIR STRIKE AUTHORIZED',
            script:
              'Pathogen has breached the foundry roof! [beat] All strike wings, weapons free—{crimson:firebomb the entire coastal pier and foundry to bedrock}!',
          },
        ],
      });

    case 'ending_08':
      return withContinuity({
        meta,
        subtitleTagline:
          'NO PARTNER, NO MASTER LEDGER — AMBUSHED BY CLEANERS ON THE FOGGY PIER',
        chronicleParagraphs: isElena
          ? [
              'Dr. Elena Rostova staggers off the B2-15 freight elevator into suffocating coastal fog—alone, out of backup, and carrying no B2-12 Master Ledger to use as dead-man leverage.',
              'Halfway down the slick wooden pier, six crimson laser-sight beams pierce the mist from silenced submachine guns as an Aegis-Vanguard cleaner squad steps out of the shadows.',
              'With no surviving partner to corroborate her story and no encrypted archive rigged to broadcast, Overlord-01 orders the final loose end of The Cradle erased into the dark tide.',
            ]
          : [
              'Marcus Vance limps alone onto the fog-shrouded coastal pier after freezing the reactor—his partner gone in the depths below, and B2-12’s Necrogenesis Master Ledger left behind in the dark.',
              'Out of the sea mist step four black-visored Aegis-Vanguard cleaners, their suppressed carbines painting converging crimson dots across Vance’s kevlar chest.',
              'With zero witnesses and zero dead-man evidence to stay Commander Hale’s hand, the cleaner sent into The Cradle becomes the final entry scrubbed from its ledger.',
            ],
        voicedSteps: [
          {
            speaker: 'HALE',
            voiceSpeaker: 'HALE',
            banner: '94.8 MHz • CLEANER STRIKE TEAM ON PIER PERIMETER',
            script: isElena
              ? 'Good work freezing the reactor for us, Doctor Rostova. [beat] Shame you came up {crimson:alone and without the B2-12 Master Ledger}. [short] Strike Team Alpha—close the file.'
              : 'Appreciate you neutralizing the core, Vance. [beat] Too bad you surfaced {crimson:alone with zero B2-12 leverage}. [short] Cleaner Team Alpha—scrub the last witness.',
          },
        ],
      });

    case 'ending_09':
      return withContinuity({
        meta,
        subtitleTagline:
          '00:00:00 MIDNIGHT CHRONOMETER EXPIRED // FULL THERMAL STERILIZATION PURGE',
        chronicleParagraphs: isElena
          ? [
              'Across every corridor of The Cradle, digital wall chronometers snap in unison from 23:59:59 to a flashing crimson 00:00:00 MIDNIGHT.',
              'Deep beneath Sub Level B2, AEGIS CORE disengages all safety interlocks and ignites the facility wide Zero Hour Thermal Sterilization Purge: a 3,000 degree plasma wave roaring through every shaft from B2 to 1F.',
              'Trapped inside the labyrinth past midnight, Dr. Elena Rostova, every specimen, and every secret of Project Necrogenesis are vitrified to silent glass beneath the coastal rock.',
            ]
          : [
              'The facility chronometer strikes 00:00:00 MIDNIGHT before surface extraction can be completed, locking every blast bulkhead across Floors 1F, B1, and B2.',
              'Without hesitation, AEGIS CORE triggers the automated Zero Hour Thermal Sterilization protocol, unleashing a blinding wall of white hot thermite plasma through every corridor of The Cradle.',
              'Consumed in the midnight purge alongside the mutants he fought through the dark, Marcus Vance’s signal flatlines into static on 94.8 MHz.',
            ],
        voicedSteps: [
          {
            speaker: 'FACILITY_AI',
            voiceSpeaker: 'FACILITY_AI',
            banner: 'CHRONOMETER 00:00:00 MIDNIGHT • ZERO HOUR PURGE EXECUTING',
            script:
              'Facility chronometer has reached {crimson:00:00:00 midnight}. [short] Executing automated Zero Hour Thermal Sterilization across all forty sectors of The Cradle.',
          },
          {
            speaker: 'HALE',
            voiceSpeaker: 'HALE',
            banner: '94.8 MHz • SIGNAL LOST IN THERMAL WAVE',
            script:
              'Zero Hour just fired... core temperature spiking past three thousand degrees. [beat] All subterranean transponders flatlined. The Cradle is gone.',
          },
        ],
      });

    case 'ending_10':
      return withContinuity({
        meta,
        subtitleTagline:
          'PAW-STAMPED HATCH UNLOCKED — UNIT GOOD-BOY-09 WAS AT THE CONTROLS ALL ALONG!',
        chronicleParagraphs: isElena
          ? [
              'Turning the warm Tarnished Bone Key inside the hidden paw-stamped hatch behind B2-12’s Executive Data Archive console, Dr. Elena Rostova braces for a bioweapon chamber—only to find a cozy neon control booth!',
              'Perched on a swivel chair in tiny pixel sunglasses and tactical DJ headphones sits a fluffy Shiba Inu, furiously yanking twin arcade levers that puppeteered every Bio-Warden bootstep solely to guard his 1F-02 microwave kibble!',
              'After offering diplomatic belly rubs, Elena and Chief Director Shiba ride the executive lift to freedom while Commander Hale cancels Operation Cauterize in stunned silence.',
            ]
          : [
              'Inserting the Tarnished Bone Key into the paw-stamped maintenance hatch behind the B2-12 server rack, Marcus Vance kicks the door open sidearm-ready—and freezes.',
              'Behind three giant monitors running BONE-OS v9.0 sits a Shiba Inu wearing tiny sunglasses and tactical headphones, pulling levers to make the Bio-Warden dance on CCTV!',
              'Realizing the entire Cradle lockdown was engineered to protect one gourmet bowl of kibble, Vance salutes Chief Director Shiba and extracts with the real mastermind of Sector 09.',
            ],
        voicedSteps: [
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'ENDING 10 / 12 • BEHIND THE B2 12 ARCHIVE CONSOLE',
            script: isElena
              ? 'Wait... behind the B2-12 Data Archive hatch... [short] a Shiba Inu in tiny sunglasses has been pulling the Bio-Warden levers this entire time?!'
              : 'Hold fire! Behind the B2-12 Archive server console... [short] a Shiba Inu wearing tactical headphones was piloting the Bio-Warden?!',
          },
          {
            speaker: 'SHIBA_DOG',
            voiceSpeaker: 'FACILITY_AI',
            banner: 'BONE OS v9.0 • CHIEF DIRECTOR SHIBA [WOOF!]',
            script:
              'Arf! Woof-woof! [short] Translation: {amber:All lockdown stomps were calibrated strictly to protect my warm microwave kibble}! [beat] Belly rubs accepted!',
          },
          {
            speaker: 'HALE',
            voiceSpeaker: 'HALE',
            banner: '94.8 MHz • OVERLORD ACTUAL BAFFLED',
            script:
              'Control, abort Operation Cauterize immediately... [short] {cyan:Chief Director Shiba} outranks the entire boardroom!',
          },
        ],
      });

    case 'ending_11':
      return withContinuity({
        meta,
        subtitleTagline:
          'ALL 3 STELLAR CAPACITORS ALIGNED — BEAMED ABOARD THE SITE-99 MOTHERSHIP!',
        chronicleParagraphs: isElena
          ? [
              'As Dr. Elena Rostova aligns all three Glowing Stellar Capacitors (from 1F-05’s fern, B1-06 Morgue Drawer #09, and B2-08’s frozen vent) beneath the 1F-04 Main Atrium skylight, a harmonic cyan pillar pierces the clouds on 99.9 MHz!',
              'A chrome 1990s flying saucer descends above the shattered glass roof, bathing the Atrium in zero-gravity emerald light and lifting Elena, Marcus Vance, and one utterly bewildered Bio-Warden off their boots.',
              'Calling an immediate interstellar truce, the Bio-Warden waves politely as all three float into the Site-99 Mothership for VIP galactic sightseeing.',
            ]
          : [
              'Slotting the third Glowing Stellar Capacitor beneath the 1F-04 Main Atrium skylight, Marcus Vance watches a blazing 99.9 MHz sub-space beacon punch straight into orbit!',
              'Seconds later, a retro chrome saucer hovers over the roof and engages its cyan tractor beam—floating Vance, Dr. Rostova, and a confused, friendly-waving Bio-Warden skyward.',
              'Deciding orbital abduction beats fighting down to B2-15, Vance holsters his 9mm as the Site-99 saucer warps into the stars.',
            ],
        voicedSteps: [
          {
            speaker: 'FACILITY_AI',
            voiceSpeaker: 'FACILITY_AI',
            banner: 'SUB BAND 99.9 MHz • SITE 99 SAUCER TRACTOR BEAM',
            script:
              'Greetings, Cradle Earthlings! [short] Beaming up {cyan:Operative Vance, Doctor Rostova, and one confused waving Bio-Warden} to Orbital Site-99!',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'ENDING 11 / 12 • INTERSTELLAR TRUCE DECLARED',
            script: isElena
              ? 'Gravity just turned off—and the Bio-Warden is waving hello! [short] Next stop: {violet:Site-99 Mothership}!'
              : 'Beats riding the B2 freight elevator! [short] Hang onto your trenchcoat, big guy—we are going interstellar!',
          },
        ],
      });

    case 'ending_12':
      return withContinuity({
        meta,
        subtitleTagline:
          'FOURTH WALL OVERRIDE ENGAGED // MIDNIGHT PHIN COFFEE ON A RAINY HANOI NIGHT',
        chronicleParagraphs: [
          'Pressing the glowing Red Override Button inside Sector 00 dissolves the concrete walls of The Cradle, zooming smoothly out through a warm CRT monitor onto a wooden desk on a rainy midnight in Hanoi.',
          'Beside the keyboard, a stainless Vietnamese phin filter slowly drips dark roast coffee over condensed milk while warm amber streetlamps shimmer through raindrops on the windowpane.',
          'In the backstage Cast Green Room, the Bio Warden and Bio Husks hang up their lanyards and clink coffee mugs with Marcus Vance and Dr. Elena Rostova. Thank you for uncovering every secret of Necrogenesis: Zero Hour! (@2026 Developed by MrLuke1618.)',
        ],
        voicedSteps: [
          {
            speaker: 'ARCHITECT',
            voiceSpeaker: 'ARCHITECT',
            banner: "ENDING 12 / 12 • THE ARCHITECT'S COFFEE BREAK",
            script:
              'Fourth wall override engaged! [beat] Zooming out from {cyan:The Cradle} to a rainy midnight desk in {amber:Hanoi}, with fresh Vietnamese phin coffee dripping beside the CRT monitor.',
          },
          {
            speaker: opSpeaker,
            voiceSpeaker: opSpeaker,
            banner: 'CAST GREEN ROOM • OFF DUTY BREATHER',
            script: isElena
              ? 'Look backstage: even the Bio Warden clocked out for a hot midnight coffee! [short] Not a single spore in sight.'
              : 'Even the Bio Warden takes five for midnight coffee in Hanoi! [short] Guess we earned a breather too.',
          },
          {
            speaker: 'ARCHITECT',
            voiceSpeaker: 'ARCHITECT',
            banner: 'THANK YOU FOR PLAYING • @2026 Developed by MrLuke1618.',
            script:
              'Thank you for mastering every corridor, puzzle, and secret of Necrogenesis: Zero Hour! [beat] {cyan:@2026 Developed by MrLuke1618.}',
          },
        ],
      });
  }
}

export function sanitizeEndingVoicedSteps(
  steps: EndingVoicedStep[],
): EndingVoicedStep[] {
  return steps.map((st) => ({
    ...st,
    banner: sanitizeDialogueAndHudText(st.banner),
    script: sanitizeDialogueAndHudText(st.script),
  }));
}
