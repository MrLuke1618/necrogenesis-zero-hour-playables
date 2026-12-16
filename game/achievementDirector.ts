import {sanitizeDialogueAndHudText} from '../constants';
import {
  GraphicsSettings,
  normalizeGraphicsSettings,
  setActiveGraphicsSettings,
} from './graphicsSettings';
import {FIELD_CRAFT_RECIPES} from './items';
import {LORE_ARCHIVE} from './loreArchive';
import {
  DifficultyId,
  EndingId,
  FieldCraftRecipeId,
  LocaleCode,
  OperativeId,
  PartnerState,
  VisualFilterSetting,
} from './types';
import {normalizeVisualFilterSetting} from './visualFilters';

export const LORE_ARCHIVE_TOTAL = LORE_ARCHIVE.length;
export const FIELD_CRAFT_RECIPE_TOTAL = FIELD_CRAFT_RECIPES.length;

const VALID_LOCALES = new Set<string>([
  'EN',
  'VI',
  'ZH',
  'JA',
  'KO',
  'ES',
  'PT',
  'FR',
  'DE',
  'RU',
]);

export function normalizeLocaleCode(raw: unknown): LocaleCode | null {
  if (typeof raw === 'string' && VALID_LOCALES.has(raw.toUpperCase())) {
    return raw.toUpperCase() as LocaleCode;
  }
  return null;
}

export const NECROGENESIS_META_STORAGE_KEY = 'necrogenesis_meta_v1';

export type AchievementCategoryId =
  | 'STORY'
  | 'TRUST'
  | 'COMBAT'
  | 'CRAFTING';

export type AchievementId =
  // Category 1: Story & Survival (12)
  | 'story_first_escape'
  | 'story_b1_breach'
  | 'story_b2_breach'
  | 'story_daniel_dogtag'
  | 'story_three_trails'
  | 'story_full_archive'
  | 'story_purge_samples'
  | 'story_all_rooms'
  | 'story_dual_campaigns'
  | 'story_nightmare_survivor'
  | 'story_speedrun_clear'
  | 'story_zero_saves'
  // Category 2: Trust & Bond (6)
  | 'trust_unharmed_ambush'
  | 'trust_clutch_rescue'
  | 'trust_field_triage'
  | 'trust_true_coop'
  | 'trust_good_boy'
  | 'trust_architect'
  // Category 3: Tactical Combat (6)
  | 'combat_cryo_shatter_10'
  | 'combat_riot_flank_clean'
  | 'combat_no_hyperarmor_grab'
  | 'combat_weakpoint_staggers'
  | 'combat_triple_shrapnel'
  | 'combat_apex_no_hit'
  // Category 4: Field Craft & Stealth (6)
  | 'craft_bottle_ghost_15'
  | 'craft_shock_snare_10'
  | 'craft_master_chemist'
  | 'craft_trigger_discipline'
  | 'craft_iron_constitution'
  | 'craft_ink_sparing';

export interface AchievementDefinition {
  id: AchievementId;
  category: AchievementCategoryId;
  title: string;
  toastTitle: string;
  description: string;
  maxProgress: number;
  accentColor: string;
  tier: 'standard' | 'mastery';
}

export const ACHIEVEMENT_CATEGORIES: {
  id: AchievementCategoryId;
  label: string;
  shortLabel: string;
  accentColor: string;
}[] = [
  {
    id: 'STORY',
    label: 'STORY & SURVIVAL',
    shortLabel: 'STORY (12)',
    accentColor: '#22D3EE',
  },
  {
    id: 'TRUST',
    label: 'TRUST & BOND',
    shortLabel: 'TRUST (6)',
    accentColor: '#22D3EE',
  },
  {
    id: 'COMBAT',
    label: 'TACTICAL COMBAT',
    shortLabel: 'COMBAT (6)',
    accentColor: '#EF4444',
  },
  {
    id: 'CRAFTING',
    label: 'FIELD CRAFT & STEALTH',
    shortLabel: 'CRAFT (6)',
    accentColor: '#F59E0B',
  },
];

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  // Category 1 — Story & Survival (12)
  {
    id: 'story_first_escape',
    category: 'STORY',
    title: 'Zero Hour Survivor',
    toastTitle: 'Zero Hour Survivor',
    description: 'Complete any Story Campaign ending on any difficulty.',
    maxProgress: 1,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'story_b1_breach',
    category: 'STORY',
    title: 'Sub-Level Descent',
    toastTitle: 'Sub-Level Descent',
    description: 'Unlock and enter Floor B1 Bio-Containment in Story Mode.',
    maxProgress: 1,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'story_b2_breach',
    category: 'STORY',
    title: 'Heart of The Cradle',
    toastTitle: 'Heart of The Cradle',
    description: 'Descend into Floor B2 Cryo-Labs in Story Mode.',
    maxProgress: 1,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'story_daniel_dogtag',
    category: 'STORY',
    title: "Brother's Keeper",
    toastTitle: "Brother's Keeper",
    description: "Recover Daniel Vance's dogtag in B2-08.",
    maxProgress: 1,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'story_three_trails',
    category: 'STORY',
    title: 'Breadcrumb Investigator',
    toastTitle: 'Breadcrumb Investigator',
    description: 'Discover 3 environmental floor trail clues.',
    maxProgress: 3,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'story_full_archive',
    category: 'STORY',
    title: 'Facility Archivist',
    toastTitle: 'Facility Archivist',
    description: 'Collect 15 Lore Archives & Notes across runs.',
    maxProgress: 15,
    accentColor: '#F59E0B',
    tier: 'mastery',
  },
  {
    id: 'story_purge_samples',
    category: 'STORY',
    title: 'Clean Slate',
    toastTitle: 'Clean Slate',
    description: 'Purge the contaminated bio-samples in B2-04.',
    maxProgress: 1,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'story_all_rooms',
    category: 'STORY',
    title: 'Facility Explorer',
    toastTitle: 'Facility Explorer',
    description: 'Explore 25 rooms across 1F, B1, and B2 in a Story run.',
    maxProgress: 25,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'story_dual_campaigns',
    category: 'STORY',
    title: 'Dual Perspective',
    toastTitle: 'Dual Perspective',
    description:
      'Clear Story Mode with both Marcus Vance and Dr. Elena Rostova.',
    maxProgress: 2,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'story_nightmare_survivor',
    category: 'STORY',
    title: 'Hardcore Resolve',
    toastTitle: 'Hardcore Resolve',
    description: 'Clear any Story ending on Hardcore or Nightmare difficulty.',
    maxProgress: 1,
    accentColor: '#EF4444',
    tier: 'mastery',
  },
  {
    id: 'story_speedrun_clear',
    category: 'STORY',
    title: 'Ahead of Midnight',
    toastTitle: 'Ahead of Midnight',
    description: 'Escape The Cradle in under 45 minutes (< 2700s).',
    maxProgress: 1,
    accentColor: '#F59E0B',
    tier: 'mastery',
  },
  {
    id: 'story_zero_saves',
    category: 'STORY',
    title: 'Frugal Operative',
    toastTitle: 'Frugal Operative',
    description: 'Clear the Story Campaign using 5 or fewer CRT Save Tapes.',
    maxProgress: 1,
    accentColor: '#F59E0B',
    tier: 'mastery',
  },

  // Category 2 — Trust & Bond (6)
  {
    id: 'trust_unharmed_ambush',
    category: 'TRUST',
    title: 'No One Left Behind',
    toastTitle: 'No One Left Behind',
    description:
      'Rescue your partner during the B1 airlock ambush unharmed.',
    maxProgress: 1,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'trust_clutch_rescue',
    category: 'TRUST',
    title: 'Seconds to Spare',
    toastTitle: 'Seconds to Spare',
    description:
      'Rescue your partner with under 25s remaining on the hazard clock.',
    maxProgress: 1,
    accentColor: '#F59E0B',
    tier: 'mastery',
  },
  {
    id: 'trust_field_triage',
    category: 'TRUST',
    title: 'Field Triage',
    toastTitle: 'Field Triage',
    description: 'Stabilize or heal your partner 3 times.',
    maxProgress: 3,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'trust_true_coop',
    category: 'TRUST',
    title: 'Site-10 Vanguard',
    toastTitle: 'Site-10 Vanguard',
    description: 'Achieve Ending 01 (True Co-op Escape) on any difficulty.',
    maxProgress: 1,
    accentColor: '#F59E0B',
    tier: 'mastery',
  },
  {
    id: 'trust_good_boy',
    category: 'TRUST',
    title: 'Unit Good Boy',
    toastTitle: 'Unit Good Boy',
    description: "Unlock Ending 10 (Director Shiba's Good Boy ending).",
    maxProgress: 1,
    accentColor: '#F59E0B',
    tier: 'mastery',
  },
  {
    id: 'trust_architect',
    category: 'TRUST',
    title: 'Midnight Phin Coffee',
    toastTitle: 'Midnight Phin Coffee',
    description: "Unlock Ending 12 (Architect's Secret Lounge ending).",
    maxProgress: 1,
    accentColor: '#F59E0B',
    tier: 'mastery',
  },

  // Category 3 — Tactical Combat (6)
  {
    id: 'combat_cryo_shatter_10',
    category: 'COMBAT',
    title: 'Shatter Point',
    toastTitle: 'Shatter Point',
    description: 'Shatter 5 frozen enemies.',
    maxProgress: 5,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'combat_riot_flank_clean',
    category: 'COMBAT',
    title: 'Clean Flank',
    toastTitle: 'Clean Flank',
    description:
      'Defeat an Armored Riot Husk cleanly without triggering a shield ricochet.',
    maxProgress: 1,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'combat_no_hyperarmor_grab',
    category: 'COMBAT',
    title: 'Slippery Target',
    toastTitle: 'Slippery Target',
    description: 'Clear a multi-hostile room without being grabbed.',
    maxProgress: 1,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'combat_weakpoint_staggers',
    category: 'COMBAT',
    title: 'Kneecap Specialist',
    toastTitle: 'Kneecap Specialist',
    description: 'Land 10 focused knee or weakpoint staggers.',
    maxProgress: 10,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'combat_triple_shrapnel',
    category: 'COMBAT',
    title: 'Chain Reaction',
    toastTitle: 'Chain Reaction',
    description: 'Hit 2 or more enemies with a single Frag Grenade blast.',
    maxProgress: 1,
    accentColor: '#F59E0B',
    tier: 'mastery',
  },
  {
    id: 'combat_apex_no_hit',
    category: 'COMBAT',
    title: 'Warden Slayer',
    toastTitle: 'Warden Slayer',
    description:
      'Defeat the Apex Bio-Warden with 50% or more HP remaining.',
    maxProgress: 1,
    accentColor: '#EF4444',
    tier: 'mastery',
  },

  // Category 4 — Field Craft & Stealth (6)
  {
    id: 'craft_bottle_ghost_15',
    category: 'CRAFTING',
    title: 'Echo Distraction',
    toastTitle: 'Echo Distraction',
    description: 'Lure enemies 5 times with thrown bottles or decoys.',
    maxProgress: 5,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'craft_shock_snare_10',
    category: 'CRAFTING',
    title: 'Short Circuit',
    toastTitle: 'Short Circuit',
    description: 'Stun enemies 5 times with Shock Snares or Stun tech.',
    maxProgress: 5,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'craft_master_chemist',
    category: 'CRAFTING',
    title: 'Field Chemist',
    toastTitle: 'Field Chemist',
    description: 'Craft 4 distinct medical/ammo recipes.',
    maxProgress: 4,
    accentColor: '#F59E0B',
    tier: 'mastery',
  },
  {
    id: 'craft_trigger_discipline',
    category: 'CRAFTING',
    title: 'Trigger Discipline',
    toastTitle: 'Trigger Discipline',
    description: 'Reach Floor B1 firing 18 or fewer rounds on Floor 1F.',
    maxProgress: 1,
    accentColor: '#22D3EE',
    tier: 'standard',
  },
  {
    id: 'craft_iron_constitution',
    category: 'CRAFTING',
    title: 'Steady Hands',
    toastTitle: 'Steady Hands',
    description: 'Clear Story Mode using 6 or fewer healing items.',
    maxProgress: 1,
    accentColor: '#F59E0B',
    tier: 'mastery',
  },
  {
    id: 'craft_ink_sparing',
    category: 'CRAFTING',
    title: 'Precision Marksman',
    toastTitle: 'Precision Marksman',
    description: 'Clear Story Mode with 60% or higher shot accuracy.',
    maxProgress: 1,
    accentColor: '#F59E0B',
    tier: 'mastery',
  },
];

const VALID_ACHIEVEMENT_ID_SET = new Set<string>(
  ACHIEVEMENT_DEFINITIONS.map((d) => d.id),
);

const LEGACY_ACHIEVEMENT_MIGRATION_MAP: Record<string, AchievementId> = {
  ach_brothers_keeper: 'story_daniel_dogtag',
  ach_clean_slate: 'story_purge_samples',
  ach_dual_perspective: 'story_dual_campaigns',
  ach_no_one_left_behind: 'trust_unharmed_ambush',
  ach_minimalist: 'craft_ink_sparing',
  ach_extraction_legend: 'story_first_escape',
  arcade_s_rank: 'story_first_escape',
  story_nightmare_s: 'story_first_escape',
};

export interface CampaignLeaderboardEntry {
  id: string;
  savedAtIso: string;
  operativeId: OperativeId;
  difficulty: DifficultyId;
  endingId: EndingId;
  rank: 'S' | 'A' | 'B' | 'C';
  score: number;
  elapsedSeconds: number;
  remainingSeconds: number;
  savesUsed: number;
  healsUsed: number;
  partnerState: PartnerState;
  partnerBonusApplied: boolean;
  relicsCount: number;
  accuracyPct?: number;
  elapsedRunSec?: number;
}

export interface AudioMixerSettings {
  masterVolume: number; // 0..100
  bgmVolume: number; // 0..100
  sfxVolume: number; // 0..100
  voiceVolume: number; // 0..100
  masterMuted: boolean;
  bgmMuted: boolean;
  sfxMuted: boolean;
  voiceMuted: boolean;
}

export const DEFAULT_AUDIO_MIXER_SETTINGS: AudioMixerSettings = {
  masterVolume: 100,
  bgmVolume: 85,
  sfxVolume: 85,
  voiceVolume: 95,
  masterMuted: false,
  bgmMuted: false,
  sfxMuted: false,
  voiceMuted: false,
};

export interface NecrogenesisMetaProgress {
  completedVance: boolean;
  completedElena: boolean;
  craftedRecipes: FieldCraftRecipeId[];
  endingsUnlockedCount: number;
  unlockedLoreCount: number;
  cryoShatterKills: number;
  weakpointStaggers: number;
  bottleDistractions: number;
  snareStuns: number;
  partnerTriageCount: number;
  maxFloorTrailsDecoded: number;
  maxRoomsVisited?: number;
}

export interface NecrogenesisMetaState {
  version: 1;
  language: LocaleCode | null;
  allOutfitsUnlocked?: boolean;
  visualFilter?: VisualFilterSetting;
  audioSettings?: AudioMixerSettings;
  graphicsSettings?: GraphicsSettings;
  unlockedAchievements: Partial<Record<AchievementId, string>>;
  progress: NecrogenesisMetaProgress;
  campaignLeaderboard: CampaignLeaderboardEntry[];
}

function clampAudioPct(val: unknown, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function normalizeAudioSettings(
  raw?: Partial<AudioMixerSettings> | null,
): AudioMixerSettings {
  return {
    masterVolume: clampAudioPct(
      raw?.masterVolume,
      DEFAULT_AUDIO_MIXER_SETTINGS.masterVolume,
    ),
    bgmVolume: clampAudioPct(
      raw?.bgmVolume,
      DEFAULT_AUDIO_MIXER_SETTINGS.bgmVolume,
    ),
    sfxVolume: clampAudioPct(
      raw?.sfxVolume,
      DEFAULT_AUDIO_MIXER_SETTINGS.sfxVolume,
    ),
    voiceVolume: clampAudioPct(
      raw?.voiceVolume,
      DEFAULT_AUDIO_MIXER_SETTINGS.voiceVolume,
    ),
    masterMuted: Boolean(raw?.masterMuted),
    bgmMuted: Boolean(raw?.bgmMuted),
    sfxMuted: Boolean(raw?.sfxMuted),
    voiceMuted: Boolean(raw?.voiceMuted),
  };
}

export function createDefaultMetaState(): NecrogenesisMetaState {
  const graphicsSettings = normalizeGraphicsSettings(undefined);
  setActiveGraphicsSettings(graphicsSettings);
  return {
    version: 1,
    language: null,
    allOutfitsUnlocked: false,
    visualFilter: 'AUTO',
    audioSettings: {...DEFAULT_AUDIO_MIXER_SETTINGS},
    graphicsSettings,
    unlockedAchievements: {},
    progress: {
      completedVance: false,
      completedElena: false,
      craftedRecipes: [],
      endingsUnlockedCount: 0,
      unlockedLoreCount: 0,
      cryoShatterKills: 0,
      weakpointStaggers: 0,
      bottleDistractions: 0,
      snareStuns: 0,
      partnerTriageCount: 0,
      maxFloorTrailsDecoded: 0,
      maxRoomsVisited: 0,
    },
    campaignLeaderboard: [],
  };
}

function migrateUnlockedAchievements(
  raw: unknown,
): Partial<Record<AchievementId, string>> {
  const out: Partial<Record<AchievementId, string>> = {};
  if (!raw || typeof raw !== 'object') return out;

  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v !== 'string' || !v) continue;
    if (VALID_ACHIEVEMENT_ID_SET.has(k)) {
      out[k as AchievementId] = v;
    } else if (k in LEGACY_ACHIEVEMENT_MIGRATION_MAP) {
      const mapped = LEGACY_ACHIEVEMENT_MIGRATION_MAP[k];
      if (!out[mapped]) {
        out[mapped] = v;
      }
    }
  }
  return out;
}

export function loadNecrogenesisMeta(): NecrogenesisMetaState {
  const def = createDefaultMetaState();
  if (typeof window === 'undefined') return def;
  try {
    const raw = window.localStorage.getItem(NECROGENESIS_META_STORAGE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw) as Partial<NecrogenesisMetaState>;
    if (!parsed || typeof parsed !== 'object') return def;

    const p = parsed.progress as Partial<NecrogenesisMetaProgress> | undefined;
    const completedVance = Boolean(p?.completedVance);
    const completedElena = Boolean(p?.completedElena);
    const unlockedLoreCount = Math.min(
      LORE_ARCHIVE.length,
      Math.max(0, Number(p?.unlockedLoreCount) || 0),
    );
    const maxRoomsVisited = Math.min(
      40,
      Math.max(0, Number(p?.maxRoomsVisited) || 0),
    );
    const unlockedAchievements = migrateUnlockedAchievements(
      parsed.unlockedAchievements,
    );

    const craftedRecipes = Array.isArray(p?.craftedRecipes)
      ? p.craftedRecipes
      : [];
    const cryoShatterKills = Math.max(0, Number(p?.cryoShatterKills) || 0);
    const weakpointStaggers = Math.max(0, Number(p?.weakpointStaggers) || 0);
    const bottleDistractions = Math.max(0, Number(p?.bottleDistractions) || 0);
    const snareStuns = Math.max(0, Number(p?.snareStuns) || 0);
    const partnerTriageCount = Math.max(0, Number(p?.partnerTriageCount) || 0);
    const maxFloorTrailsDecoded = Math.min(
      3,
      Math.max(0, Number(p?.maxFloorTrailsDecoded) || 0),
    );

    if (
      completedVance &&
      completedElena &&
      !unlockedAchievements.story_dual_campaigns
    ) {
      unlockedAchievements.story_dual_campaigns = new Date().toISOString();
    }
    if (unlockedLoreCount >= 15 && !unlockedAchievements.story_full_archive) {
      unlockedAchievements.story_full_archive = new Date().toISOString();
    }
    if (maxRoomsVisited >= 25 && !unlockedAchievements.story_all_rooms) {
      unlockedAchievements.story_all_rooms = new Date().toISOString();
    }
    if (cryoShatterKills >= 5 && !unlockedAchievements.combat_cryo_shatter_10) {
      unlockedAchievements.combat_cryo_shatter_10 = new Date().toISOString();
    }
    if (
      weakpointStaggers >= 10 &&
      !unlockedAchievements.combat_weakpoint_staggers
    ) {
      unlockedAchievements.combat_weakpoint_staggers = new Date().toISOString();
    }
    if (
      bottleDistractions >= 5 &&
      !unlockedAchievements.craft_bottle_ghost_15
    ) {
      unlockedAchievements.craft_bottle_ghost_15 = new Date().toISOString();
    }
    if (snareStuns >= 5 && !unlockedAchievements.craft_shock_snare_10) {
      unlockedAchievements.craft_shock_snare_10 = new Date().toISOString();
    }
    if (
      craftedRecipes.length >= 4 &&
      !unlockedAchievements.craft_master_chemist
    ) {
      unlockedAchievements.craft_master_chemist = new Date().toISOString();
    }

    const graphicsSettings = normalizeGraphicsSettings(parsed.graphicsSettings);
    setActiveGraphicsSettings(graphicsSettings);

    return {
      version: 1,
      language: normalizeLocaleCode(parsed.language),
      allOutfitsUnlocked: Boolean(parsed.allOutfitsUnlocked),
      visualFilter: normalizeVisualFilterSetting(parsed.visualFilter),
      audioSettings: normalizeAudioSettings(parsed.audioSettings),
      graphicsSettings,
      unlockedAchievements,
      progress: {
        completedVance,
        completedElena,
        craftedRecipes,
        endingsUnlockedCount: Math.max(0, Number(p?.endingsUnlockedCount) || 0),
        unlockedLoreCount,
        cryoShatterKills,
        weakpointStaggers,
        bottleDistractions,
        snareStuns,
        partnerTriageCount,
        maxFloorTrailsDecoded,
        maxRoomsVisited,
      },
      campaignLeaderboard: Array.isArray(parsed.campaignLeaderboard)
        ? parsed.campaignLeaderboard.slice(0, 10)
        : [],
    };
  } catch {
    return def;
  }
}

export function saveNecrogenesisMeta(meta: NecrogenesisMetaState): void {
  if (meta.graphicsSettings) {
    setActiveGraphicsSettings(meta.graphicsSettings);
  }
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      NECROGENESIS_META_STORAGE_KEY,
      JSON.stringify(meta),
    );
  } catch {
    // Ignore storage quota/privacy failures cleanly
  }
}

export interface CampaignGradeEvaluation {
  rank: 'S' | 'A' | 'B' | 'C';
  rankColor: string;
  rankLabel: string;
  baseScore: number;
  partnerBonusAmount: number;
  partnerBonusApplied: boolean;
  totalScore: number;
  remainingSeconds: number;
  savesUsed: number;
  healsUsed: number;
  relicsCount: number;
  relicFlags: {
    locket: boolean;
    drive: boolean;
    ledger: boolean;
  };
  savesTargetMet: boolean;
  healsTargetMet: boolean;
}

export function evaluateCampaignMissionGrade(opts: {
  endingId: EndingId;
  operativeId: OperativeId;
  difficulty: DifficultyId;
  elapsedSeconds: number;
  remainingSeconds: number;
  windowSeconds: number;
  savesUsed: number;
  healsUsed: number;
  partnerState: PartnerState;
  danielLocketRecovered: boolean;
  whistleblowerDriveRecovered: boolean;
  hasMasterLedger: boolean;
  plotLoreCount: number;
}): CampaignGradeEvaluation {
  const {
    endingId,
    difficulty,
    remainingSeconds,
    windowSeconds,
    savesUsed,
    healsUsed,
    partnerState,
    danielLocketRecovered,
    whistleblowerDriveRecovered,
    hasMasterLedger,
    plotLoreCount,
  } = opts;

  const relicsCount =
    (danielLocketRecovered ? 1 : 0) +
    (whistleblowerDriveRecovered ? 1 : 0) +
    (hasMasterLedger ? 1 : 0);

  const savesTargetMet = savesUsed <= 3;
  const healsTargetMet = healsUsed <= 4;
  const partnerBonusApplied =
    partnerState === 'UNINJURED' && endingId !== 'ending_09';

  if (endingId === 'ending_09') {
    const scoreZero = Math.max(0, relicsCount * 600 + plotLoreCount * 35);
    return {
      rank: 'C',
      rankColor: '#FF4D6D',
      rankLabel: 'ZERO HOUR CONSUMED',
      baseScore: scoreZero,
      partnerBonusAmount: 0,
      partnerBonusApplied: false,
      totalScore: scoreZero,
      remainingSeconds: 0,
      savesUsed,
      healsUsed,
      relicsCount,
      relicFlags: {
        locket: danielLocketRecovered,
        drive: whistleblowerDriveRecovered,
        ledger: hasMasterLedger,
      },
      savesTargetMet,
      healsTargetMet,
    };
  }

  const timeRatio = windowSeconds > 0 ? remainingSeconds / windowSeconds : 0;
  const timePts = Math.round(timeRatio * 4800);
  const savePts = savesTargetMet
    ? 2400 - savesUsed * 250
    : Math.max(0, 1200 - (savesUsed - 3) * 260);
  const healPts = healsTargetMet
    ? 2200 - healsUsed * 220
    : Math.max(0, 1000 - (healsUsed - 4) * 220);
  const relicPts = relicsCount * 1500;
  const lorePts = plotLoreCount * 75;
  const neutralizerPts = endingId === 'ending_07' ? 0 : 1200;
  const diffBonus =
    difficulty === 'nightmare' ? 1800 : difficulty === 'hardcore' ? 900 : 0;

  const baseScore =
    timePts + savePts + healPts + relicPts + lorePts + neutralizerPts + diffBonus;
  const partnerBonusAmount = partnerBonusApplied
    ? Math.round(baseScore * 0.15)
    : 0;
  const totalScore = baseScore + partnerBonusAmount;

  let rank: 'S' | 'A' | 'B' | 'C' = 'C';
  let rankColor = '#94A3B8';
  let rankLabel = 'CONTAINMENT SURVIVOR';

  const qualifiesForS =
    endingId !== 'ending_07' &&
    savesTargetMet &&
    healsTargetMet &&
    timeRatio >= 0.25 &&
    totalScore >= 10200;

  if (qualifiesForS) {
    rank = 'S';
    rankColor = '#FFF3B0';
    rankLabel = 'ELITE ZERO HOUR OPERATIVE';
  } else if (endingId !== 'ending_07' && totalScore >= 7600) {
    rank = 'A';
    rankColor = '#2EC4B6';
    rankLabel = 'COMMENDED FIELD EXTRACTION';
  } else if (totalScore >= 4600) {
    rank = 'B';
    rankColor = '#F4A261';
    rankLabel = 'TACTICAL SURVIVOR';
  }

  return {
    rank,
    rankColor,
    rankLabel,
    baseScore,
    partnerBonusAmount,
    partnerBonusApplied,
    totalScore,
    remainingSeconds,
    savesUsed,
    healsUsed,
    relicsCount,
    relicFlags: {
      locket: danielLocketRecovered,
      drive: whistleblowerDriveRecovered,
      ledger: hasMasterLedger,
    },
    savesTargetMet,
    healsTargetMet,
  };
}

export interface AchievementToastPayload {
  id: string;
  achievementId: AchievementId;
  title: string;
  toastText: string;
  categoryLabel: string;
  accentColor: string;
}

class AchievementDirectorService {
  private meta: NecrogenesisMetaState = loadNecrogenesisMeta();
  private listeners: Set<(meta: NecrogenesisMetaState) => void> = new Set();
  private toastListeners: Set<(toast: AchievementToastPayload) => void> =
    new Set();
  private toastTranslator:
    | ((key: string, fallback: string) => string)
    | null = null;

  public registerTranslator(
    fn: (key: string, fallback: string) => string,
  ): void {
    this.toastTranslator = fn;
  }

  public getMeta(): NecrogenesisMetaState {
    this.meta = loadNecrogenesisMeta();
    return this.meta;
  }

  public getLanguage(): LocaleCode | null {
    return this.getMeta().language;
  }

  public getAudioSettings(): AudioMixerSettings {
    return normalizeAudioSettings(this.getMeta().audioSettings);
  }

  public saveAudioSettings(
    next: Partial<AudioMixerSettings>,
  ): AudioMixerSettings {
    this.meta = loadNecrogenesisMeta();
    const merged = normalizeAudioSettings({
      ...this.meta.audioSettings,
      ...next,
    });
    this.meta.audioSettings = merged;
    this.notify();
    return merged;
  }

  public setLanguage(language: LocaleCode | null): NecrogenesisMetaState {
    this.meta = loadNecrogenesisMeta();
    this.meta.language = language;
    this.notify();
    return this.meta;
  }

  public getVisualFilter(): VisualFilterSetting {
    return normalizeVisualFilterSetting(this.getMeta().visualFilter);
  }

  public setVisualFilter(setting: VisualFilterSetting): NecrogenesisMetaState {
    this.meta = loadNecrogenesisMeta();
    this.meta.visualFilter = normalizeVisualFilterSetting(setting);
    this.notify();
    return this.meta;
  }

  public unlockAllOutfits(): NecrogenesisMetaState {
    this.meta = loadNecrogenesisMeta();
    this.meta.allOutfitsUnlocked = true;
    this.notify();
    return this.meta;
  }

  public subscribe(fn: (meta: NecrogenesisMetaState) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  public subscribeToasts(
    fn: (toast: AchievementToastPayload) => void,
  ): () => void {
    this.toastListeners.add(fn);
    return () => {
      this.toastListeners.delete(fn);
    };
  }

  private notify(): void {
    saveNecrogenesisMeta(this.meta);
    const snapshot = this.meta;
    this.listeners.forEach((fn) => fn(snapshot));
  }

  public isUnlocked(id: AchievementId): boolean {
    return Boolean(this.meta.unlockedAchievements[id]);
  }

  public getUnlockedCount(): number {
    return ACHIEVEMENT_DEFINITIONS.filter((d) =>
      Boolean(this.meta.unlockedAchievements[d.id]),
    ).length;
  }

  public getProgressForAchievement(def: AchievementDefinition): number {
    if (this.meta.unlockedAchievements[def.id]) return def.maxProgress;
    const p = this.meta.progress;
    switch (def.id) {
      case 'story_three_trails':
        return Math.min(3, p.maxFloorTrailsDecoded);
      case 'story_full_archive':
        return Math.min(15, p.unlockedLoreCount);
      case 'story_dual_campaigns':
        return (p.completedVance ? 1 : 0) + (p.completedElena ? 1 : 0);
      case 'trust_field_triage':
        return Math.min(3, p.partnerTriageCount);
      case 'combat_cryo_shatter_10':
        return Math.min(5, p.cryoShatterKills);
      case 'combat_weakpoint_staggers':
        return Math.min(10, p.weakpointStaggers);
      case 'craft_bottle_ghost_15':
        return Math.min(5, p.bottleDistractions);
      case 'craft_shock_snare_10':
        return Math.min(5, p.snareStuns);
      case 'craft_master_chemist':
        return Math.min(4, p.craftedRecipes.length);
      case 'story_all_rooms':
        return Math.min(25, p.maxRoomsVisited ?? 0);
      default:
        return 0;
    }
  }

  public unlock(id: AchievementId): boolean {
    this.meta = loadNecrogenesisMeta();
    if (this.meta.unlockedAchievements[id]) return false;

    const def = ACHIEVEMENT_DEFINITIONS.find((d) => d.id === id);
    if (!def) return false;

    this.meta.unlockedAchievements[id] = new Date().toISOString();
    this.notify();

    const cat = ACHIEVEMENT_CATEGORIES.find((c) => c.id === def.category);
    const tr = this.toastTranslator;
    const rawTitle = tr ? tr(`ach.${id}.title`, def.toastTitle) : def.toastTitle;
    const cleanTitle = sanitizeDialogueAndHudText(rawTitle);
    const unlockedPrefix = tr
      ? tr('ach.unlocked_prefix', 'ACHIEVEMENT UNLOCKED')
      : 'ACHIEVEMENT UNLOCKED';
    const rawCat = tr
      ? tr(`ach_cat.${def.category}.label`, cat?.label ?? def.category)
      : (cat?.label ?? def.category);
    const payload: AchievementToastPayload = {
      id: `${id}_${Date.now()}_${Math.random()}`,
      achievementId: id,
      title: cleanTitle,
      toastText: sanitizeDialogueAndHudText(`${unlockedPrefix}: ${cleanTitle}`),
      categoryLabel: sanitizeDialogueAndHudText(rawCat),
      accentColor: def.accentColor,
    };
    this.toastListeners.forEach((fn) => fn(payload));
    return true;
  }

  public recordStoryFloorEntered(floor: '1F' | 'B1' | 'B2'): void {
    if (floor === 'B1') {
      this.unlock('story_b1_breach');
    } else if (floor === 'B2') {
      this.unlock('story_b2_breach');
    }
  }

  public recordFieldCraftRecipe(
    recipeId: FieldCraftRecipeId,
    runUniqueRecipes?: FieldCraftRecipeId[],
  ): void {
    this.meta = loadNecrogenesisMeta();
    const merged = Array.from(
      new Set([
        ...this.meta.progress.craftedRecipes,
        ...(runUniqueRecipes ?? []),
        recipeId,
      ]),
    );
    if (merged.length > this.meta.progress.craftedRecipes.length) {
      this.meta.progress.craftedRecipes = merged;
      this.notify();
    }
    if (this.meta.progress.craftedRecipes.length >= 4) {
      this.unlock('craft_master_chemist');
    }
  }

  public recordBreadcrumbFloorTrails(decodedCountInRun: number): void {
    const clamped = Math.min(3, Math.max(0, decodedCountInRun));
    this.meta = loadNecrogenesisMeta();
    if (clamped > this.meta.progress.maxFloorTrailsDecoded) {
      this.meta.progress.maxFloorTrailsDecoded = clamped;
      this.notify();
    }
    if (clamped >= 3) {
      this.unlock('story_three_trails');
    }
  }

  public recordPartnerTriage(): void {
    this.meta = loadNecrogenesisMeta();
    this.meta.progress.partnerTriageCount += 1;
    this.notify();
    if (this.meta.progress.partnerTriageCount >= 3) {
      this.unlock('trust_field_triage');
    }
  }

  public recordCryoShatterKill(): void {
    this.meta = loadNecrogenesisMeta();
    this.meta.progress.cryoShatterKills += 1;
    this.notify();
    if (this.meta.progress.cryoShatterKills >= 5) {
      this.unlock('combat_cryo_shatter_10');
    }
  }

  public recordWeakpointStagger(): void {
    this.meta = loadNecrogenesisMeta();
    this.meta.progress.weakpointStaggers += 1;
    this.notify();
    if (this.meta.progress.weakpointStaggers >= 10) {
      this.unlock('combat_weakpoint_staggers');
    }
  }

  public recordBottleGhostDistraction(): void {
    this.meta = loadNecrogenesisMeta();
    this.meta.progress.bottleDistractions += 1;
    this.notify();
    if (this.meta.progress.bottleDistractions >= 5) {
      this.unlock('craft_bottle_ghost_15');
    }
  }

  public recordShockSnareStun(): void {
    this.meta = loadNecrogenesisMeta();
    this.meta.progress.snareStuns += 1;
    this.notify();
    if (this.meta.progress.snareStuns >= 5) {
      this.unlock('craft_shock_snare_10');
    }
  }

  public recordEndingsCount(count: number): void {
    this.meta = loadNecrogenesisMeta();
    if (count > this.meta.progress.endingsUnlockedCount) {
      this.meta.progress.endingsUnlockedCount = count;
      this.notify();
    }
  }

  public recordLoreArchiveProgress(unlockedCount: number): void {
    const clamped = Math.min(LORE_ARCHIVE.length, Math.max(0, unlockedCount));
    this.meta = loadNecrogenesisMeta();
    if (clamped > this.meta.progress.unlockedLoreCount) {
      this.meta.progress.unlockedLoreCount = clamped;
      this.notify();
    }
    if (clamped >= 15) {
      this.unlock('story_full_archive');
    }
  }

  public getLoreArchiveProgress(): {
    collected: number;
    total: number;
    complete: boolean;
  } {
    const cur = Math.min(
      LORE_ARCHIVE.length,
      Math.max(0, this.getMeta().progress.unlockedLoreCount),
    );
    return {
      collected: cur,
      total: LORE_ARCHIVE.length,
      complete: cur >= LORE_ARCHIVE.length,
    };
  }

  public recordStoryRoomsVisited(roomCount: number): void {
    const clamped = Math.min(40, Math.max(0, Math.floor(roomCount)));
    this.meta = loadNecrogenesisMeta();
    if (clamped > (this.meta.progress.maxRoomsVisited ?? 0)) {
      this.meta.progress.maxRoomsVisited = clamped;
      this.notify();
    }
    if (clamped >= 25) {
      this.unlock('story_all_rooms');
    }
  }

  public recordCampaignCompletion(opts: {
    entry: Omit<CampaignLeaderboardEntry, 'id' | 'savedAtIso'>;
    totalUnlockedEndings: number;
    isPreview?: boolean;
    accuracyPct?: number;
    elapsedRunSec?: number;
  }): NecrogenesisMetaState {
    this.meta = loadNecrogenesisMeta();
    const {entry, totalUnlockedEndings, isPreview = false} = opts;
    const accuracyPct = opts.accuracyPct ?? entry.accuracyPct;
    const elapsedRunSec = opts.elapsedRunSec ?? entry.elapsedRunSec;

    this.meta.progress.endingsUnlockedCount = Math.max(
      this.meta.progress.endingsUnlockedCount,
      totalUnlockedEndings,
    );

    if (entry.endingId === 'ending_10') {
      this.notify();
      this.unlock('trust_good_boy');
      if (!isPreview) {
        this.unlock('story_first_escape');
      }
      return this.meta;
    }
    if (entry.endingId === 'ending_12') {
      this.notify();
      this.unlock('trust_architect');
      if (!isPreview) {
        this.unlock('story_first_escape');
      }
      return this.meta;
    }

    if (entry.endingId !== 'ending_09' && !isPreview) {
      if (entry.operativeId === 'vance') {
        this.meta.progress.completedVance = true;
      } else {
        this.meta.progress.completedElena = true;
      }

      const fullEntry: CampaignLeaderboardEntry = {
        ...entry,
        id: `camp_${Date.now()}_${Math.random()}`,
        savedAtIso: new Date().toISOString(),
      };
      this.meta.campaignLeaderboard = [
        ...this.meta.campaignLeaderboard,
        fullEntry,
      ]
        .sort((a, b) => b.score - a.score)
        .slice(0, 10);
    }

    this.notify();

    if (entry.endingId !== 'ending_09' && !isPreview) {
      this.unlock('story_first_escape');
      if (
        this.meta.progress.completedVance &&
        this.meta.progress.completedElena
      ) {
        this.unlock('story_dual_campaigns');
      }
      if (
        entry.difficulty === 'hardcore' ||
        entry.difficulty === 'nightmare'
      ) {
        this.unlock('story_nightmare_survivor');
      }
      if (
        elapsedRunSec !== undefined &&
        elapsedRunSec > 0 &&
        elapsedRunSec < 2700
      ) {
        this.unlock('story_speedrun_clear');
      }
      if ((entry.savesUsed ?? 99) <= 5) {
        this.unlock('story_zero_saves');
      }
      if (entry.endingId === 'ending_01') {
        this.unlock('trust_true_coop');
      }
      if ((entry.healsUsed ?? 99) <= 6) {
        this.unlock('craft_iron_constitution');
      }
      if ((accuracyPct ?? 0) >= 60) {
        this.unlock('craft_ink_sparing');
      }
    }

    return this.meta;
  }
}

export const achievementDirector = new AchievementDirectorService();
