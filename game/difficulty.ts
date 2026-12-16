import {DifficultyId, LoreIllustrationId, RoomId} from './types';

export type {DifficultyId};

export interface DifficultyProtocolSpec {
  id: DifficultyId;
  code: string;
  title: string;
  dossierWindowLabel: string;
  zeroHourStartClock: string;
  zeroHourWindowHours: 6 | 4 | 2;
  zeroHourWindowSec: number;
  shortBadge: string;
  accentColor: string;
  borderHex: string;
  bgTintHex: string;
  totalSaveDisks: number;
  starterSaveDisks: number;
  worldSaveDiskCount: number;
  lockerSaveDiskCount: number;
  unlimitedManualSaves: boolean;
  autoFloorCheckpoints: boolean;
  maxLoreFiles: 40;
  enemyHpMult: number;
  enemyDmgMult: number;
  enemySpeedMult: number;
  reactionSpeedMult: number;
  lungeSpeedMult: number;
  wardenSpeedMult: number;
  wardenCollarStunSec: number;
  wardenCrossRoomSec: number;
  flashlightDrainMult: number;
  highBeamDrainMult: number;
  highBeamDetectMult: number;
  sprintDetectMult: number;
  darkroomDevelopSec: number;
  airlockWaveSec: number;
  cryoSynthCycleSec: number;
  reactorSiegeDurationSec: number;
  elevatorAscentSec: number;
  inflictLingeringToxic: boolean;
  startingReserve9mm: number;
  startingReserve38: number;
  scarceLooseReserves: boolean;
  looseReserveQtyMult: number;
  looseReservePruneMode: 'none' | 'hardcore_20' | 'nightmare_40';
  mandatoryFullClearance: boolean;
  saveMediaLabel: string;
  crawlerAcousticMult: number;
  spitterCooldownMult: number;
  spitterProjSpeed: number;
  stageRiotHusksOn1F: boolean;
  stageAggressiveSpitters: boolean;
  unlocksTrueEpilogue: boolean;
  densityLabel: string;
  ambushTriggerBonus: number;
  puzzleVariantTag: string;
  modifiersSummary: string[];
  unlockBadgeText: string;
}

export type DifficultySpec = DifficultyProtocolSpec;

export const BLACKOUT_CORRIDOR_ROOMS: ReadonlySet<RoomId> = new Set<RoomId>([
  'f1_quarantine', // 1F-08 North Quarantine Corridor
  'b1_morgue', // B1-06 Forensic Morgue & Cold Storage
  'b2_ring_corridor', // B2-11 Cryo-Containment Ring Corridor
]);

export function isCorridorBlackoutActive(
  roomId: RoomId,
  difficulty: DifficultyId,
): boolean {
  return (
    (difficulty === 'hardcore' || difficulty === 'nightmare') &&
    BLACKOUT_CORRIDOR_ROOMS.has(roomId)
  );
}

export function getSaveItemDisplayName(
  _difficulty: DifficultyId,
  short = false,
): string {
  return short ? 'CRT SAVE TAPE' : 'CRT Save Tape';
}

export const DIFFICULTY_ORDER: DifficultyId[] = [
  'standard',
  'hardcore',
  'nightmare',
];

export const DIFFICULTY_SPECS: Record<DifficultyId, DifficultyProtocolSpec> = {
  standard: {
    id: 'standard',
    code: 'PROTOCOL-01',
    title: 'STANDARD // UNLIMITED TAPES',
    dossierWindowLabel: 'STANDARD // ∞ TAPES',
    zeroHourStartClock: '18:00:00',
    zeroHourWindowHours: 6,
    zeroHourWindowSec: 21600,
    shortBadge: 'STANDARD',
    accentColor: '#2EC4B6',
    borderHex: '#2EC4B6',
    bgTintHex: '#071618',
    totalSaveDisks: 0,
    starterSaveDisks: 0,
    worldSaveDiskCount: 0,
    lockerSaveDiskCount: 0,
    unlimitedManualSaves: true,
    autoFloorCheckpoints: true,
    maxLoreFiles: 40,
    enemyHpMult: 1.0,
    enemyDmgMult: 1.0,
    enemySpeedMult: 1.0,
    reactionSpeedMult: 1.0,
    lungeSpeedMult: 1.0,
    wardenSpeedMult: 1.0,
    wardenCollarStunSec: 7.0,
    wardenCrossRoomSec: 9.0,
    flashlightDrainMult: 1.0,
    highBeamDrainMult: 1.0,
    highBeamDetectMult: 1.0,
    sprintDetectMult: 1.0,
    darkroomDevelopSec: 0,
    airlockWaveSec: 30,
    cryoSynthCycleSec: 0,
    reactorSiegeDurationSec: 60,
    elevatorAscentSec: 45,
    startingReserve9mm: 6,
    startingReserve38: 4,
    inflictLingeringToxic: false,
    scarceLooseReserves: false,
    looseReserveQtyMult: 1.0,
    looseReservePruneMode: 'none',
    mandatoryFullClearance: false,
    saveMediaLabel: 'UNLIMITED CRT TAPES',
    crawlerAcousticMult: 1.0,
    spitterCooldownMult: 1.0,
    spitterProjSpeed: 285,
    stageRiotHusksOn1F: false,
    stageAggressiveSpitters: false,
    unlocksTrueEpilogue: false,
    densityLabel: 'PACK DENSITY +62% (102 HOSTILES)',
    ambushTriggerBonus: 0,
    puzzleVariantTag: 'CLASSIC INTUITIVE PUZZLES',
    modifiersSummary: [
      'Starts 18:00:00 (Vance) / 18:15:00 (Elena) • Unlimited CRT Save Tapes',
      'Balanced supplies, baseline mutant aggression & Auto Floor Checkpoints',
      '3 Digit Rotary / 3 Breaker Sum / 2 Reagent / Direct Emblem puzzles',
    ],
    unlockBadgeText:
      'ALL 40 / 40 LORE FILES AVAILABLE ACROSS FLOORS 1F, B1 & B2',
  },

  hardcore: {
    id: 'hardcore',
    code: 'PROTOCOL-02',
    title: 'HARDCORE // 10 TAPES',
    dossierWindowLabel: 'HARDCORE // 10 TAPES',
    zeroHourStartClock: '18:00:00',
    zeroHourWindowHours: 6,
    zeroHourWindowSec: 21600,
    shortBadge: 'HARDCORE',
    accentColor: '#F4A261',
    borderHex: '#F4A261',
    bgTintHex: '#181108',
    totalSaveDisks: 10,
    starterSaveDisks: 2,
    worldSaveDiskCount: 7,
    lockerSaveDiskCount: 1,
    unlimitedManualSaves: false,
    autoFloorCheckpoints: false,
    maxLoreFiles: 40,
    enemyHpMult: 1.25,
    enemyDmgMult: 1.45,
    enemySpeedMult: 1.12,
    reactionSpeedMult: 1.25,
    lungeSpeedMult: 1.18,
    wardenSpeedMult: 1.1,
    wardenCollarStunSec: 5.5,
    wardenCrossRoomSec: 6.2,
    flashlightDrainMult: 1.0,
    highBeamDrainMult: 1.15,
    highBeamDetectMult: 1.0,
    sprintDetectMult: 1.0,
    darkroomDevelopSec: 90,
    airlockWaveSec: 30,
    cryoSynthCycleSec: 120,
    reactorSiegeDurationSec: 90,
    elevatorAscentSec: 45,
    startingReserve9mm: 4,
    startingReserve38: 2,
    inflictLingeringToxic: true,
    scarceLooseReserves: true,
    looseReserveQtyMult: 0.8,
    looseReservePruneMode: 'hardcore_20',
    mandatoryFullClearance: false,
    saveMediaLabel: '10 CRT SAVE TAPES',
    crawlerAcousticMult: 1.18,
    spitterCooldownMult: 0.85,
    spitterProjSpeed: 305,
    stageRiotHusksOn1F: true,
    stageAggressiveSpitters: false,
    unlocksTrueEpilogue: false,
    densityLabel: 'PACK DENSITY +86% (117 HOSTILES)',
    ambushTriggerBonus: 18,
    puzzleVariantTag: 'TACTICAL BLACKOUT & SCARCE RESERVES',
    modifiersSummary: [
      '10 CRT SAVE TAPES // NO AUTO CHECKPOINTS • Scarce Ammo',
      'Starts 18:00:00 / 18:15:00 • Blackouts (1F 08 / B1 06 / B2 11) • 1.15x High Beam',
      '1.45x DMG • +25% Reaction & +18% Lunge Speed • Lingering TOXIC',
    ],
    unlockBadgeText:
      'ALL 40 / 40 LORE FILES + BLACKOUTS & LINGERING TOXIC',
  },

  nightmare: {
    id: 'nightmare',
    code: 'PROTOCOL-ZERO',
    title: 'NIGHTMARE // 6 TAPES',
    dossierWindowLabel: 'NIGHTMARE // 6 TAPES',
    zeroHourStartClock: '18:00:00',
    zeroHourWindowHours: 6,
    zeroHourWindowSec: 21600,
    shortBadge: 'NIGHTMARE',
    accentColor: '#D90429',
    borderHex: '#D90429',
    bgTintHex: '#1B070D',
    totalSaveDisks: 6,
    starterSaveDisks: 0,
    worldSaveDiskCount: 6,
    lockerSaveDiskCount: 0,
    unlimitedManualSaves: false,
    autoFloorCheckpoints: false,
    maxLoreFiles: 40,
    enemyHpMult: 1.5,
    enemyDmgMult: 2.0,
    enemySpeedMult: 1.25,
    reactionSpeedMult: 1.4,
    lungeSpeedMult: 1.28,
    wardenSpeedMult: 1.2,
    wardenCollarStunSec: 4.0,
    wardenCrossRoomSec: 4.8,
    flashlightDrainMult: 1.35,
    highBeamDrainMult: 1.15,
    highBeamDetectMult: 1.35,
    sprintDetectMult: 1.35,
    darkroomDevelopSec: 180,
    airlockWaveSec: 120,
    cryoSynthCycleSec: 240,
    reactorSiegeDurationSec: 180,
    elevatorAscentSec: 180,
    startingReserve9mm: 0,
    startingReserve38: 0,
    inflictLingeringToxic: true,
    scarceLooseReserves: true,
    looseReserveQtyMult: 0.6,
    looseReservePruneMode: 'nightmare_40',
    mandatoryFullClearance: true,
    saveMediaLabel: '6 CRT SAVE TAPES // SAFE ROOMS ONLY',
    crawlerAcousticMult: 1.35,
    spitterCooldownMult: 0.66,
    spitterProjSpeed: 335,
    stageRiotHusksOn1F: true,
    stageAggressiveSpitters: true,
    unlocksTrueEpilogue: true,
    densityLabel: 'PACK DENSITY +111% (133 HOSTILES)',
    ambushTriggerBonus: 32,
    puzzleVariantTag: 'EXTINCTION SCALING & MANDATORY FULL CLEARANCE',
    modifiersSummary: [
      '6 CRT SAVE TAPES // SAFE ROOMS ONLY • 0 Starting Reserve Ammo',
      'Starts 18:00:00 / 18:15:00 • Full Clearance Required for True Endings',
      '2.0x DMG • +40% Reaction / +28% Lunge / Hyper Armor • 3m/4m Cycles',
    ],
    unlockBadgeText:
      'ALL 40 / 40 LORE FILES + UNLOCKS TRUE ENDINGS 01 & 02',
  },
};

export function normalizeDifficulty(val: unknown): DifficultyId {
  if (val === 'hardcore' || val === 'nightmare' || val === 'standard') {
    return val;
  }
  return 'standard';
}

export function getDifficultySpec(
  difficulty: DifficultyId = 'standard',
): DifficultyProtocolSpec {
  return DIFFICULTY_SPECS[normalizeDifficulty(difficulty)];
}

export function isDifficultyAtLeast(
  active: DifficultyId,
  required: DifficultyId = 'standard',
): boolean {
  const rank: Record<DifficultyId, number> = {
    standard: 0,
    hardcore: 1,
    nightmare: 2,
  };
  return rank[active] >= rank[required];
}

const DIFFICULTY_PREF_KEY = 'bio_protocol_sector09_difficulty_v1';
const GLOBAL_LORE_ARCHIVE_KEY = 'bio_protocol_sector09_global_lore_v1';
const TRUE_EPILOGUE_UNLOCKED_KEY = 'bio_protocol_sector09_sector10_epilogue_v1';
const NG_PLUS_COMPLETED_KEY = 'bio_protocol_sector09_ng_plus_v1';
const NG_PLUS_QA_OVERRIDE_KEY = 'bio_protocol_sector09_ng_plus_qa_override_v1';

export function markRunCompletedForNgPlus(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NG_PLUS_COMPLETED_KEY, '1');
    window.localStorage.setItem('ngPlus', '1');
  } catch {
    // Ignore restricted storage
  }
}

export function isNgPlusUnlocked(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const qaOverride = window.localStorage.getItem(NG_PLUS_QA_OVERRIDE_KEY);
    if (qaOverride === '1') return true;
    if (qaOverride === '0') return false;

    const legacyNg = window.localStorage.getItem('ngPlus');
    if (legacyNg === '1' || legacyNg === 'true') return true;
    if (window.localStorage.getItem(NG_PLUS_COMPLETED_KEY) === '1') return true;
    if (window.localStorage.getItem(TRUE_EPILOGUE_UNLOCKED_KEY) === '1') {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function setNgPlusQaOverride(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NG_PLUS_QA_OVERRIDE_KEY, enabled ? '1' : '0');
    window.localStorage.setItem('ngPlus', enabled ? '1' : '0');
  } catch {
    // Ignore restricted storage
  }
}

export function loadPersistedDifficulty(): DifficultyId {
  if (typeof window === 'undefined') return 'standard';
  try {
    return normalizeDifficulty(window.localStorage.getItem(DIFFICULTY_PREF_KEY));
  } catch {
    return 'standard';
  }
}

export function savePersistedDifficulty(diff: DifficultyId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DIFFICULTY_PREF_KEY, diff);
  } catch {
    // Ignore restricted storage
  }
}

const VALID_GLOBAL_LORE_PREFIX = /^(lore_(0[1-9]|[123][0-9]|40)_|s00_commentary_[1-5]$)/;

export function loadGlobalUnlockedLoreIds(): LoreIllustrationId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GLOBAL_LORE_ARCHIVE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is LoreIllustrationId =>
        typeof x === 'string' && VALID_GLOBAL_LORE_PREFIX.test(x),
    );
  } catch {
    return [];
  }
}

export function recordGlobalUnlockedLoreIds(
  ids: LoreIllustrationId[],
): LoreIllustrationId[] {
  const merged = Array.from(new Set([...loadGlobalUnlockedLoreIds(), ...ids]));
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        GLOBAL_LORE_ARCHIVE_KEY,
        JSON.stringify(merged),
      );
    } catch {
      // Ignore restricted storage
    }
  }
  return merged;
}

export function markTrueEpilogueUnlocked(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TRUE_EPILOGUE_UNLOCKED_KEY, '1');
  } catch {
    // Ignore
  }
}

export function isTrueEpilogueUnlockedInArchive(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(TRUE_EPILOGUE_UNLOCKED_KEY) === '1';
  } catch {
    return false;
  }
}
