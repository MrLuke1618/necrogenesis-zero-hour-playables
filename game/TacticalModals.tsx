import {
  Activity,
  Check,
  Clock,
  HelpCircle,
  Package,
  Pause,
  Play,
  RotateCw,
  Shield,
  Sparkles,
  Volume2,
  Zap,
} from 'lucide-react';
import React, {useEffect, useRef, useState} from 'react';
import {TacticalModalShell} from '../components/TacticalModalShell';
import {
  TOTAL_FACILITY_ROOMS,
  computeZeroHourClockFromRemaining,
  getZeroHourWindowSeconds,
  sanitizeDialogueAndHudText,
} from '../constants';
import {DESIGN_TOKENS} from '../theme';
import {clamp, formatTime, gameAudio} from '../utils/helper';
import {OperativeLoadoutFigure} from './CharacterSprites';
import {
  EffectiveOperativeStats,
  FIELD_CRAFT_RECIPES,
  ITEM_REGISTRY,
  OPERATIVE_SPECS,
  canAmmoReloadFirearm,
  canCraftFieldRecipe,
  canOperativeEquipWeapon,
  computeFieldCraftDuration,
  countItemInSlots,
  getCombineRecipe,
  getEffectiveWeaponMagSize,
  getFieldCraftYield,
  isFirearmWeapon,
  isThrowableItem,
  isWeaponItem,
  matchWeaponUpgradeCombine,
} from './items';
import {DIFFICULTY_SPECS} from './difficulty';
import {
  ENDING_REGISTRY,
  checkHasMasterLedger,
  evaluateZeroHourEnding,
  loadUnlockedEndings,
} from './endingSystem';
import {
  ARCHITECT_CIPHER_SOLUTION,
  OUTFIT_ORDER,
  OUTFIT_SPECS,
  PersistentMasteryState,
  SECTOR00_COMMENTARY_TAPES,
  buildAnomalyArchiveEntries,
  isOutfitUnlocked,
} from './masterySystem';
import {
  LORE_TABS,
  buildAllPlotLoreEntries,
  getLoreIdsForDifficulty,
} from './loreArchive';
import {JournalTelemetryCanvas} from './LoreEvidenceCanvas';
import {
  AtriumPedestalMultiPuzzle,
  GeneratorMultiPuzzle,
  HerbicideMultiPuzzle,
  SupplyLockerMultiPuzzle,
} from './MultiMechanicPuzzles';
import {KaraokeSubtitle} from './KaraokeSubtitle';
import {useLocalization} from './localizationDirector';
import {HudMiniIcon, ProceduralItemIcon} from './ProceduralIcons';
import {getTacticalLoadoutTier} from './tacticalLoadoutTiers';
import {SeededPuzzleConfig} from './puzzleEngine';
import {
  OperatorPortraitBezel,
  OverlordRadioIntelEntry,
  buildOverlordRadioIntelDossier,
  stripAllTacticalTags,
} from './radioIntel';
import {
  DEV_ACOUSTIC_STRIPS,
  DEV_BAY3_CAST_SHOWCASE,
  DEV_COMBAT_PIT_BOUNDS,
  DEV_DARKNESS_ALCOVE_BOUNDS,
  DEV_EAST_SPAWN_PAD,
  DEV_MRLUKE_CAMEO_POS,
  DEV_OPTICS_TIER_PLINTHS,
  DEV_RANGE_LANES,
  DEV_SAFE_ALCOVE_BOUNDS,
  isDevSandboxRoom,
  isInDevSafeRoomAlcove,
} from './devSandbox';
import {
  getExtractionArenaBlueprint,
  resolveExtractionArenaId,
} from './extractionArenas';
import {
  ExtractionDropPodChoiceId,
  ExtractionSecurityRelay,
} from './extractionMode';
import {FACILITY_ROOMS, ROOMS_BY_FLOOR, getRoomFloor} from './rooms';
import {
  ActiveTapePlaybackState,
  AirlockRescuePhase,
  AnomalyClueId,
  BioHuskEntity,
  BreakableCrate,
  CommsLogEntry,
  CryoSynthCyclePhase,
  DarkroomDevelopPhase,
  DifficultyId,
  EmblemItemId,
  EnemyVariantId,
  EquippedWeapon,
  ExtractionArenaId,
  FieldCraftRecipeId,
  FlashlightOperationalState,
  FloorId,
  GrenadeLauncherAmmoMode,
  InventorySlot,
  ItemId,
  KeyItemId,
  LoreCategory,
  LoreIllustrationId,
  OperativeId,
  OperativeUpgrades,
  OutfitId,
  OverlordRadioIntelId,
  PartnerState,
  PedestalSocketState,
  ProfileMeta,
  RoomId,
  SocketedEmblemKey,
  TacticalModalType,
  TapeSpeaker,
  WeaponItemId,
  WeaponMagazineState,
  WorldLoreCollectible,
  WorldPickup,
  ZappingLockerId,
} from './types';

interface UnifiedTacticalModalShellProps {
  ariaLabel: string;
  title: string;
  tabs: React.ReactNode;
  clockWidget: React.ReactNode;
  onClose: () => void;
  footerLeft: React.ReactNode;
  footerRight?: React.ReactNode;
  children: React.ReactNode;
}

const UnifiedTacticalModalShell: React.FC<UnifiedTacticalModalShellProps> = ({
  ariaLabel,
  title,
  tabs,
  clockWidget,
  onClose,
  footerLeft,
  footerRight,
  children,
}) => (
  <TacticalModalShell
    ariaLabel={ariaLabel}
    title={title}
    icon={<Shield size={19} />}
    zIndex={55}
    onClose={onClose}
    closeLabel="CLOSE"
    headerTabs={tabs}
    headerRight={clockWidget}
    footerLeft={footerLeft}
    footerRight={footerRight}>
    {children}
  </TacticalModalShell>
);

export interface TacticalModalsProps {
  modal: TacticalModalType;
  onClose: () => void;
  onSwitchModal: (next: TacticalModalType) => void;
  operativeId: OperativeId;
  outfitId?: OutfitId;
  onSelectOutfit?: (outfit: OutfitId) => string;
  masteryState?: PersistentMasteryState;
  ngPlusEscalationActive?: boolean;
  ngPlusBypassedByAegis?: boolean;
  sector00Unlocked?: boolean;
  discoveredAnomalies?: AnomalyClueId[];
  onSpawnSector00Wave?: (
    spawnKind:
      | EnemyVariantId
      | 'dual_warden_gauntlet'
      | 'purge_arena',
  ) => string;
  onUnlockAegis00Cipher?: () => string;
  difficulty?: DifficultyId;
  globalUnlockedLoreIds?: LoreIllustrationId[];
  effectiveStats: EffectiveOperativeStats;
  upgrades: OperativeUpgrades;
  holsters: (WeaponItemId | null)[];
  weaponMags: WeaponMagazineState;
  launcherAmmoMode: GrenadeLauncherAmmoMode;
  onToggleLauncherAmmoMode: () => string;
  inventory: (InventorySlot | null)[];
  storage: (InventorySlot | null)[];
  pouchHighlightCount: number;
  equippedWeapon: EquippedWeapon;
  hp: number;
  maxHp: number;
  infected: boolean;
  poisoned?: boolean;
  toxic?: boolean;
  flashlightBattery?: number;
  flashlightLensCracked?: boolean;
  flashlightState?: FlashlightOperationalState;
  onSelectHolsterSlot: (holsterIdx: number) => string;
  onUnequipHolsterSlot: (holsterIdx: number) => string;
  onEquipBackpackWeapon: (invIdx: number) => string;
  onUseSlot: (slotIndex: number) => string;
  onDiscardSlot: (slotIndex: number) => void;
  onCombineSlots: (slotA: number, slotB: number) => string;
  onCombineBackpackWithHolster?: (bagIndex: number, holsterIdx: number) => string;
  onDepositToStorage: (invIndex: number) => string;
  onWithdrawFromStorage: (storageIndex: number) => string;
  onStartFieldCraft?: (recipeId: FieldCraftRecipeId) => string;
  detoxBoostSec?: number;
  decoys?: number;
  // Map & Live World props
  currentRoomId: RoomId;
  playerX: number;
  playerY: number;
  playerAngle: number;
  pickups: WorldPickup[];
  crates: BreakableCrate[];
  loreCollectibles: WorldLoreCollectible[];
  husks?: BioHuskEntity[];
  // Seeded Puzzles, Lore & Walk-and-Listen Audio props
  puzzleConfig: SeededPuzzleConfig;
  collectedLoreIds: LoreIllustrationId[];
  readLoreIds: LoreIllustrationId[];
  focusedLoreId: LoreIllustrationId | null;
  onMarkLoreRead: (loreId: LoreIllustrationId) => void;
  isDocumentZoomOpen?: boolean;
  onSetDocumentZoomOpen?: (open: boolean) => void;
  ngPlusActive?: boolean;
  loggedRadioIntelIds?: OverlordRadioIntelId[];
  readRadioIntelIds?: OverlordRadioIntelId[];
  focusedRadioIntelId?: OverlordRadioIntelId | null;
  onMarkRadioIntelRead?: (intelId: OverlordRadioIntelId) => void;
  onReplayRadioIntel?: (entry: OverlordRadioIntelEntry) => void;
  commsLog?: CommsLogEntry[];
  onReplayCommsEntry?: (entry: CommsLogEntry) => void;
  activeTape: ActiveTapePlaybackState | null;
  isVoiceSpeaking: boolean;
  onPlayTape: (
    loreId: LoreIllustrationId,
    title: string,
    speaker: TapeSpeaker,
    script: string,
  ) => void;
  onPauseTape: () => void;
  onResumeTape: () => void;
  onStopTape: () => void;
  // Keys, Emblems & Multi-Floor Progression props
  ownedEmblems: EmblemItemId[];
  socketedEmblems?: SocketedEmblemKey[];
  ownedKeyItems: KeyItemId[];
  pedestalSockets: PedestalSocketState[];
  statueSolved: boolean;
  generatorPowered: boolean;
  synthesizerUsed: boolean;
  vinesCleared: boolean;
  aegisOverrideComplete: boolean;
  claimedZappingLockers: ZappingLockerId[];
  onUpdatePedestalSockets: (
    next: PedestalSocketState[],
  ) => {solvedNow: boolean; message: string};
  onForceSolvePedestal: () => void;
  onTriggerBioWardenAlert?: () => void;
  onRestoreGeneratorPower: () => void;
  onSynthesizeHerbicide: () => void;
  onDispenseReadyNeutralizer?: () => void;
  onEngageAegisOverride: () => void;
  // CRT Save & Recon props
  activeProfile: ProfileMeta;
  visitedRooms: RoomId[];
  inspectedIds: string[];
  elapsedSeconds: number;
  remainingSeconds?: number;
  onSaveAtTerminal: () => {ok: boolean; message: string};
  onCompleteMissionVictory: () => void;
  lockerUnlocked: boolean;
  onUnlockLocker: (pin: string) => {ok: boolean; message: string};
  surveillanceSafeUnlocked: boolean;
  onUnlockSurveillanceSafe: (pin: string) => {ok: boolean; message: string};
  guardShutterOpen?: boolean;
  vinePodWithered?: boolean;
  pharmacyVaultOpened?: boolean;
  directorSafeUnlocked?: boolean;
  f111ShortcutOpen?: boolean;
  onUnlockDirectorSafe?: (pin: string) => {ok: boolean; message: string};
  partnerState?: PartnerState;
  b1AirlockPhase?: AirlockRescuePhase;
  b1AirlockOxygenSec?: number;
  b1WaterDrained?: boolean;
  b1FilmDeveloped?: boolean;
  b1FilmDevelopPhase?: DarkroomDevelopPhase;
  b1FilmDevelopSec?: number;
  b2SynthCyclePhase?: CryoSynthCyclePhase;
  b2SynthCycleSec?: number;
  b106ShortcutOpen?: boolean;
  b114ShortcutOpen?: boolean;
  b202LadderOpen?: boolean;
  b207BridgeLowered?: boolean;
  b210BulkheadUnlocked?: boolean;
  b2ReunionDone?: boolean;
  neutralizerInjected?: boolean;
  sector87Unlocked?: boolean;
  activatedRelaysCount?: number;
  onConfirmBoardUnneutralizedElevator?: () => void;
  onResolveAirlockFuse?: () => {ok: boolean; message: string};
  onStartAirlockBatteryWave?: () => {ok: boolean; message: string};
  extractionDropPodInfo?: {
    waveCleared: number;
    heavyWeaponId: WeaponItemId;
    heavyWeaponLabel: string;
    heavyAmmoLabel: string;
  } | null;
  onSelectDropPodChoice?: (choice: ExtractionDropPodChoiceId) => void;
  isExtractionMode?: boolean;
  extractionArenaId?: ExtractionArenaId | string;
  extractionTimePylons?: readonly {
    id?: string;
    x: number;
    y: number;
    bonusSec?: 15 | 30 | number;
    collected: boolean;
  }[];
  extractionInteractiveHazards?: readonly {
    id?: string;
    x: number;
    y: number;
    cooldown: number;
    activeTimer: number;
    kind?: string;
    hazardKind?: string;
    label?: string;
    radius?: number;
  }[];
  extractionEnemyBlips?: readonly {
    x: number;
    y: number;
    isBoss?: boolean;
    variant?: string;
  }[];
  extractionBeaconActive?: boolean;
  extractionRadarData?: {
    arenaId: ExtractionArenaId | string;
    playerX: number;
    playerY: number;
    playerAngle: number;
    relays?: readonly ExtractionSecurityRelay[];
    pylons?: readonly {
      id?: string;
      x: number;
      y: number;
      bonusSec?: 15 | 30 | number;
      collected: boolean;
    }[];
    hazards?: readonly {
      id?: string;
      x: number;
      y: number;
      cooldown: number;
      activeTimer: number;
      kind?: string;
      hazardKind?: string;
      label?: string;
      radius?: number;
    }[];
    enemies?: readonly {
      x: number;
      y: number;
      isBoss?: boolean;
      variant?: string;
    }[];
    beaconActive?: boolean;
    dropPod?: {
      active: boolean;
      x: number;
      y: number;
      collected: boolean;
    } | null;
  } | null;
}

interface MapBoxSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  shortLabel: string;
  lShapePolygon?: string;
  ringShape?: {cx: number; cy: number; outerR: number; innerR: number};
  labelCenter?: {x: number; y: number};
}

interface MapLiftNodeSpec {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  targetFloor: FloorId;
  targetRoom: RoomId;
  lockKey?: 'statue' | 'generator';
}

interface MapCorridorSpec {
  id: string;
  points: [number, number][];
  isSafe?: boolean;
  lockBadge?: {
    cx: number;
    cy: number;
    shortTag: string;
    title: string;
    requirement: string;
      kind:
        | 'lab_badge'
        | 'emblem_3'
        | 'shutter_1f03'
        | 'chain_1f07'
        | 'silver_1f09'
        | 'armory_1f11'
        | 'shortcut_1f11'
        | 'b2_bulkhead'
        | 'b2_ladder'
        | 'b2_drawbridge'
        | 'b210_bulkhead'
        | 'b213_neutralizer'
        | 'b106_oneway'
        | 'b114_oneway'
        | 'blue_card'
        | 'pwr_armory'
        | 'pwr_b2'
        | 'red_cryo'
        | 'vines'
        | 'aegis';
  };
}

const MAP_VIEWPORT_ASPECT = 880 / 520;

const FLOOR_MAP_LAYOUTS: Record<FloorId, Partial<Record<RoomId, MapBoxSpec>>> =
  {
  '1F': {
      medical: {
        x: 24,
        y: 36,
        w: 216,
        h: 122,
        shortLabel: 'MEDICAL TRIAGE',
      },
      f1_pharmacy: {
        x: 492,
        y: 24,
        w: 220,
        h: 78,
        shortLabel: 'COLD PHARMACY',
      },
      f1_study: {
        x: 804,
        y: 36,
        w: 236,
        h: 118,
        shortLabel: "DIRECTOR'S STUDY",
      },
      f1_quarantine: {
        x: 296,
        y: 134,
        w: 462,
        h: 302,
        shortLabel: 'QUARANTINE SPINE',
        lShapePolygon: '296,134 758,134 758,436 668,436 668,202 296,202',
        labelCenter: {x: 488, y: 168},
      },
      greenhouse: {
        x: 24,
        y: 196,
        w: 216,
        h: 224,
        shortLabel: 'WEST GREENHOUSE',
      },
      atrium: {
        x: 296,
        y: 274,
        w: 334,
        h: 162,
        shortLabel: 'MAIN ATRIUM HUB',
      },
      f1_armory: {
        x: 804,
        y: 224,
        w: 236,
        h: 164,
        shortLabel: 'ARMORY VAULT',
        lShapePolygon: '804,224 1040,224 1040,388 906,388 906,336 804,336',
        labelCenter: {x: 928, y: 280},
      },
      f1_toolshed: {
        x: 24,
        y: 476,
        w: 210,
        h: 116,
        shortLabel: 'PUMP & TOOL SHED',
      },
      reception: {
        x: 296,
        y: 484,
        w: 204,
        h: 108,
        shortLabel: 'FRONT GATE & BOOTH',
      },
      breakroom: {
        x: 538,
        y: 476,
        w: 220,
        h: 116,
        shortLabel: 'BREAKROOM [SAFE 01]',
      },
      security: {
        x: 804,
        y: 468,
        w: 236,
        h: 124,
        shortLabel: 'SECURITY & CCTV',
      },
    },
    B1: {
      b1_pump_bay: {
        x: 24,
        y: 20,
        w: 228,
        h: 108,
        shortLabel: 'PUMP & FILTRATION',
      },
      b1_autopsy: {
        x: 300,
        y: 20,
        w: 236,
        h: 108,
        shortLabel: 'AUTOPSY & EVIDENCE',
      },
      b1_morgue: {
        x: 584,
        y: 20,
        w: 224,
        h: 108,
        shortLabel: 'FORENSIC MORGUE',
      },
      b1_warden_bay: {
        x: 1096,
        y: 20,
        w: 244,
        h: 124,
        shortLabel: 'WARDEN CONTAINMENT',
      },
      b1_generator: {
        x: 24,
        y: 180,
        w: 228,
        h: 212,
        shortLabel: 'MAIN GENERATOR HALL',
      },
      b1_freight_lobby: {
        x: 300,
        y: 180,
        w: 236,
        h: 168,
        shortLabel: 'B2 FREIGHT LOBBY',
      },
      b1_watchpost: {
        x: 584,
        y: 180,
        w: 224,
        h: 152,
        shortLabel: 'SECURITY WATCHPOST',
      },
      b1_flooded_corridor: {
        x: 856,
        y: 180,
        w: 196,
        h: 256,
        shortLabel: 'FLOODED CORRIDOR',
      },
      b1_surgical_prep: {
        x: 1100,
        y: 196,
        w: 240,
        h: 152,
        shortLabel: 'SURGICAL PREP',
      },
      b1_archive_vault: {
        x: 584,
        y: 388,
        w: 224,
        h: 108,
        shortLabel: 'ARCHIVE VAULT',
      },
      b1_duct: {
        x: 24,
        y: 444,
        w: 396,
        h: 224,
        shortLabel: 'UTILITY DUCT',
        lShapePolygon: '24,444 188,444 188,576 420,576 420,668 24,668',
        labelCenter: {x: 106, y: 552},
      },
      b1_darkroom: {
        x: 216,
        y: 444,
        w: 204,
        h: 108,
        shortLabel: 'DARKROOM [SAFE 02]',
      },
      b1_airlock: {
        x: 468,
        y: 548,
        w: 240,
        h: 120,
        shortLabel: 'DECON AIRLOCK',
      },
      b1_operating_theater: {
        x: 924,
        y: 492,
        w: 280,
        h: 132,
        shortLabel: 'OPERATING THEATER',
      },
    },
    B2: {
      b2_ventilation_bay: {
        x: 24,
        y: 20,
        w: 216,
        h: 104,
        shortLabel: 'THERMAL VENTILATION',
      },
      b2_incubation_bay: {
        x: 288,
        y: 20,
        w: 228,
        h: 104,
        shortLabel: 'INCUBATION BAY',
      },
      b2_control_bridge: {
        x: 568,
        y: 20,
        w: 224,
        h: 104,
        shortLabel: 'CONTROL BRIDGE',
      },
      b2_data_archive: {
        x: 945,
        y: 16,
        w: 210,
        h: 94,
        shortLabel: 'DATA ARCHIVE',
      },
      b2_cryo_vault: {
        x: 24,
        y: 184,
        w: 216,
        h: 132,
        shortLabel: 'CRYO-STORAGE VAULT',
      },
      b2_tunnels: {
        x: 288,
        y: 184,
        w: 492,
        h: 132,
        shortLabel: 'WASTE & ACID AQUEDUCT',
      },
      b2_ring_corridor: {
        x: 864,
        y: 126,
        w: 372,
        h: 372,
        shortLabel: 'CRYO RING CORRIDOR',
        ringShape: {cx: 1050, cy: 312, outerR: 186, innerR: 114},
        labelCenter: {x: 1050, y: 164},
      },
      b2_reactor: {
        x: 946,
        y: 208,
        w: 208,
        h: 208,
        shortLabel: 'BIO-REACTOR CORE',
        lShapePolygon:
          '1007,208 1093,208 1154,269 1154,355 1093,416 1007,416 946,355 946,269',
        labelCenter: {x: 1050, y: 312},
      },
      b2_elevator: {
        x: 1284,
        y: 254,
        w: 216,
        h: 116,
        shortLabel: 'FREIGHT ELEVATOR',
      },
      b2_coolant_tower: {
        x: 960,
        y: 540,
        w: 216,
        h: 112,
        shortLabel: 'COOLANT TOWER',
      },
      b2_cryolab: {
        x: 24,
        y: 384,
        w: 220,
        h: 136,
        shortLabel: 'CRYO-SYNTHESIS LAB',
      },
      b2_reagent_store: {
        x: 284,
        y: 384,
        w: 196,
        h: 124,
        shortLabel: 'REAGENT & CATALYST',
      },
      b2_saferoom: {
        x: 508,
        y: 384,
        w: 204,
        h: 124,
        shortLabel: 'MAINT. BUNK [SAFE 03]',
      },
      b2_ladder_shaft: {
        x: 736,
        y: 504,
        w: 196,
        h: 112,
        shortLabel: 'B1 LADDER SHAFT',
      },
      b2_freight_landing: {
        x: 540,
        y: 656,
        w: 248,
        h: 104,
        shortLabel: 'B2 FREIGHT LANDING',
      },
    },
    S00: {
      sector_00: {
        x: 240,
        y: 180,
        w: 400,
        h: 210,
        shortLabel: 'SECTOR 00 PROVING GROUND',
      },
    },
  };

const FLOOR_LIFT_NODES: Record<FloorId, MapLiftNodeSpec[]> = {
  '1F': [
    {
      id: 'lift_1f_to_b1',
      x: 476,
      y: 208,
      w: 154,
      h: 42,
      title: 'B1 SERVICE LIFT',
      targetFloor: 'B1',
      targetRoom: 'b1_airlock',
      lockKey: 'statue',
    },
  ],
  B1: [
    {
      id: 'lift_b1_to_1f',
      x: 510,
      y: 702,
      w: 156,
      h: 52,
      title: '1F ATRIUM LIFT',
      targetFloor: '1F',
      targetRoom: 'atrium',
    },
    {
      id: 'lift_b1_to_b2',
      x: 368,
      y: 378,
      w: 124,
      h: 48,
      title: 'B2 FREIGHT LIFT',
      targetFloor: 'B2',
      targetRoom: 'b2_freight_landing',
      lockKey: 'generator',
    },
  ],
  B2: [
    {
      id: 'lift_b2_to_b1',
      x: 836,
      y: 682,
      w: 184,
      h: 58,
      title: 'B1-04 FREIGHT LIFT',
      targetFloor: 'B1',
      targetRoom: 'b1_freight_lobby',
    },
  ],
  S00: [
    {
      id: 'lift_s00_to_1f',
      x: 350,
      y: 52,
      w: 180,
      h: 72,
      title: "1F-09 DIRECTOR'S STUDY LIFT",
      targetFloor: '1F',
      targetRoom: 'f1_study',
    },
  ],
};

const FLOOR_CORRIDORS: Record<FloorId, MapCorridorSpec[]> = {
  '1F': [
    {
      id: 'cor_1f_med_grn',
      points: [
        [132, 158],
        [132, 196],
      ],
    },
    {
      id: 'cor_1f_grn_shed',
      points: [
        [132, 420],
        [132, 476],
      ],
    },
    {
      id: 'cor_1f_shed_rec',
      points: [
        [234, 534],
        [296, 534],
      ],
      lockBadge: {
        cx: 265,
        cy: 534,
        shortTag: 'SHUT',
        title: '1F-03 SERVICE SHUTTER',
        requirement: 'Unseal via 1F-01 Guard Booth Console OR Bolt Cutters.',
        kind: 'shutter_1f03',
      },
    },
    {
      id: 'cor_1f_rec_atr',
      points: [
        [398, 436],
        [398, 484],
      ],
    },
    {
      id: 'cor_1f_rec_brk',
      isSafe: true,
      points: [
        [500, 538],
        [538, 538],
      ],
    },
    {
      id: 'cor_1f_brk_atr',
      isSafe: true,
      points: [
        [584, 436],
        [584, 476],
      ],
    },
    {
      id: 'cor_1f_grn_atr',
      points: [
        [240, 344],
        [296, 344],
      ],
    },
    {
      id: 'cor_1f_med_quar',
      points: [
        [240, 146],
        [296, 146],
      ],
    },
    {
      id: 'cor_1f_quar_atr_n',
      points: [
        [364, 202],
        [364, 274],
      ],
    },
    {
      id: 'cor_1f_atr_lift',
      points: [
        [553, 250],
        [553, 274],
      ],
      lockBadge: {
        cx: 553,
        cy: 262,
        shortTag: '3-EMB',
        title: 'B1 SERVICE LIFT INTERLOCK',
        requirement: 'Solve 1F-04 Three-Emblem Pedestal (SUN, MOON, STAR).',
        kind: 'emblem_3',
      },
    },
    {
      id: 'cor_1f_atr_quar_e',
      points: [
        [630, 352],
        [668, 352],
      ],
    },
    {
      id: 'cor_1f_quar_phm',
      points: [
        [602, 102],
        [602, 134],
      ],
      lockBadge: {
        cx: 602,
        cy: 118,
        shortTag: 'CHAIN',
        title: '1F-07 CHAINED PHARMACY DOOR',
        requirement: 'Cut heavy padlock chain with Bolt Cutters (from 1F-03).',
        kind: 'chain_1f07',
      },
    },
    {
      id: 'cor_1f_quar_study',
      points: [
        [758, 142],
        [804, 142],
      ],
      lockBadge: {
        cx: 781,
        cy: 142,
        shortTag: 'SILVR',
        title: "1F-09 DIRECTOR'S MAHOGANY DOOR",
        requirement: "Requires Silver Director's Key (from 1F-10 CCTV Ops).",
        kind: 'silver_1f09',
      },
    },
    {
      id: 'cor_1f_quar_armory',
      points: [
        [758, 286],
        [804, 286],
      ],
      lockBadge: {
        cx: 781,
        cy: 286,
        shortTag: 'CODE',
        title: '1F-11 HEAVY ARMORY VAULT DOOR',
        requirement: 'Requires Decrypted Armory Vault Code (from 1F-06 Puzzle A).',
        kind: 'armory_1f11',
      },
    },
    {
      id: 'cor_1f_quar_sec',
      points: [
        [758, 414],
        [781, 414],
        [781, 530],
        [804, 530],
      ],
    },
    {
      id: 'cor_1f_armory_shortcut',
      points: [
        [1040, 268],
        [1068, 268],
        [1068, 12],
        [132, 12],
        [132, 36],
      ],
      lockBadge: {
        cx: 370,
        cy: 12,
        shortTag: '1-WAY',
        title: '1F-11 -> 1F-06 SERVICE CHUTE SHORTCUT',
        requirement: 'Unbolt One-Way Security Latch from inside 1F-11 Armory.',
        kind: 'shortcut_1f11',
      },
    },
  ],
  B1: [
    {
      id: 'cor_b1_01_lift1f',
      isSafe: true,
      points: [
        [588, 668],
        [588, 702],
      ],
    },
    {
      id: 'cor_b1_01_02',
      points: [
        [420, 622],
        [468, 622],
      ],
    },
    {
      id: 'cor_b1_02_03',
      isSafe: true,
      points: [
        [188, 498],
        [216, 498],
      ],
    },
    {
      id: 'cor_b1_03_01',
      isSafe: true,
      points: [
        [420, 520],
        [444, 520],
        [444, 580],
        [468, 580],
      ],
    },
    {
      id: 'cor_b1_03_04',
      isSafe: true,
      points: [
        [324, 348],
        [324, 444],
      ],
    },
    {
      id: 'cor_b1_02_07',
      points: [
        [106, 392],
        [106, 444],
      ],
    },
    {
      id: 'cor_b1_02_04',
      points: [
        [150, 444],
        [150, 418],
        [276, 418],
        [276, 326],
        [300, 326],
      ],
    },
    {
      id: 'cor_b1_01_04',
      points: [
        [516, 348],
        [516, 548],
      ],
    },
    {
      id: 'cor_b1_04_liftb2',
      points: [
        [430, 348],
        [430, 378],
      ],
      lockBadge: {
        cx: 430,
        cy: 363,
        shortTag: 'B2-KEY',
        title: 'B1-04 B2 FREIGHT BULKHEAD',
        requirement:
          'Requires BOTH B1-07 Generator Power AND Cryo-Keycard (from B1-05).',
        kind: 'b2_bulkhead',
      },
    },
    {
      id: 'cor_b1_07_04',
      points: [
        [252, 268],
        [300, 268],
      ],
    },
    {
      id: 'cor_b1_08_07',
      points: [
        [138, 128],
        [138, 180],
      ],
    },
    {
      id: 'cor_b1_08_04',
      points: [
        [252, 96],
        [276, 96],
        [276, 210],
        [300, 210],
      ],
    },
    {
      id: 'cor_b1_05_04',
      points: [
        [418, 128],
        [418, 180],
      ],
    },
    {
      id: 'cor_b1_05_06',
      points: [
        [536, 74],
        [584, 74],
      ],
    },
    {
      id: 'cor_b1_06_09',
      points: [
        [696, 128],
        [696, 180],
      ],
      lockBadge: {
        cx: 696,
        cy: 154,
        shortTag: '1-WAY',
        title: 'B1-06 -> B1-09 MORGUE BOLT',
        requirement: 'Unbolt One-Way Security Door from inside B1-06 Morgue.',
        kind: 'b106_oneway',
      },
    },
    {
      id: 'cor_b1_04_09',
      points: [
        [536, 256],
        [584, 256],
      ],
    },
    {
      id: 'cor_b1_04_10',
      points: [
        [536, 316],
        [560, 316],
        [560, 442],
        [584, 442],
      ],
    },
    {
      id: 'cor_b1_09_10',
      points: [
        [696, 332],
        [696, 388],
      ],
    },
    {
      id: 'cor_b1_09_11',
      points: [
        [808, 256],
        [856, 256],
      ],
    },
    {
      id: 'cor_b1_14_09',
      points: [
        [1096, 96],
        [832, 96],
        [832, 198],
        [808, 198],
      ],
      lockBadge: {
        cx: 960,
        cy: 96,
        shortTag: '1-WAY',
        title: 'B1-14 -> B1-09 CATWALK HATCH',
        requirement:
          'Unlatch One-Way Maintenance Catwalk from inside B1-14 Containment Bay.',
        kind: 'b114_oneway',
      },
    },
    {
      id: 'cor_b1_11_14',
      points: [
        [954, 180],
        [954, 132],
        [1096, 132],
      ],
    },
    {
      id: 'cor_b1_11_13',
      points: [
        [1052, 272],
        [1100, 272],
      ],
    },
    {
      id: 'cor_b1_13_14',
      points: [
        [1220, 144],
        [1220, 196],
      ],
    },
    {
      id: 'cor_b1_11_12',
      points: [
        [954, 436],
        [954, 492],
      ],
    },
    {
      id: 'cor_b1_13_12',
      points: [
        [1152, 348],
        [1152, 492],
      ],
    },
  ],
  B2: [
    {
      id: 'cor_b2_01_lift',
      isSafe: true,
      points: [
        [788, 711],
        [836, 711],
      ],
    },
    {
      id: 'cor_b2_01_02',
      points: [
        [758, 616],
        [758, 656],
      ],
    },
    {
      id: 'cor_b2_02_ladder_b1',
      points: [
        [892, 616],
        [892, 682],
      ],
      lockBadge: {
        cx: 892,
        cy: 649,
        shortTag: 'LADDER',
        title: 'B2-02 <-> B1-04 EMERGENCY LADDER',
        requirement:
          'Interact [E] in B2-02 to unlatch top dogs & open bidirectional B1-04 shortcut.',
        kind: 'b2_ladder',
      },
    },
    {
      id: 'cor_b2_01_03',
      isSafe: true,
      points: [
        [580, 508],
        [580, 656],
      ],
    },
    {
      id: 'cor_b2_02_03',
      isSafe: true,
      points: [
        [712, 446],
        [760, 446],
        [760, 504],
      ],
    },
    {
      id: 'cor_b2_02_07',
      points: [
        [758, 316],
        [758, 504],
      ],
    },
    {
      id: 'cor_b2_03_07',
      isSafe: true,
      points: [
        [610, 316],
        [610, 384],
      ],
    },
    {
      id: 'cor_b2_03_04',
      isSafe: true,
      points: [
        [480, 446],
        [508, 446],
      ],
    },
    {
      id: 'cor_b2_04_07',
      points: [
        [382, 316],
        [382, 384],
      ],
    },
    {
      id: 'cor_b2_04_05',
      points: [
        [244, 446],
        [284, 446],
      ],
    },
    {
      id: 'cor_b2_05_06',
      points: [
        [132, 316],
        [132, 384],
      ],
    },
    {
      id: 'cor_b2_06_07',
      points: [
        [240, 250],
        [288, 250],
      ],
    },
    {
      id: 'cor_b2_06_08',
      points: [
        [132, 124],
        [132, 184],
      ],
    },
    {
      id: 'cor_b2_08_07',
      points: [
        [240, 108],
        [264, 108],
        [264, 210],
        [288, 210],
      ],
    },
    {
      id: 'cor_b2_08_09',
      points: [
        [240, 72],
        [288, 72],
      ],
    },
    {
      id: 'cor_b2_09_07',
      points: [
        [402, 124],
        [402, 184],
      ],
    },
    {
      id: 'cor_b2_09_10',
      points: [
        [516, 72],
        [568, 72],
      ],
    },
    {
      id: 'cor_b2_10_11',
      points: [
        [792, 72],
        [850, 72],
        [850, 184],
        [915, 184],
      ],
      lockBadge: {
        cx: 850,
        cy: 128,
        shortTag: 'BRIDGE',
        title: 'B2-10 BULKHEAD MASTER CONSOLE',
        requirement:
          'Engage Bulkhead Master Console [E] inside B2-10 Control Bridge to unseal B2-11 & B2-13!',
        kind: 'b210_bulkhead',
      },
    },
    {
      id: 'cor_b2_07_11',
      points: [
        [780, 280],
        [867, 280],
      ],
      lockBadge: {
        cx: 824,
        cy: 280,
        shortTag: 'AQUED.',
        title: 'B2-07 DRAWBRIDGE & VINE SEAL',
        requirement:
          'Lower B2-07 Manual Drawbridge Crank [E] & dissolve vines with Cryo-Necrosis Neutralizer (B2-05).',
        kind: 'b2_drawbridge',
      },
    },
    {
      id: 'cor_b2_11_12',
      points: [
        [1050, 110],
        [1050, 126],
      ],
    },
    {
      id: 'cor_b2_11_13',
      points: [
        [1050, 198],
        [1050, 208],
      ],
      lockBadge: {
        cx: 1050,
        cy: 203,
        shortTag: 'CORE',
        title: 'B2-13 BIO-REACTOR BLAST DOOR',
        requirement:
          'Unlock via B2-10 Bulkhead Master Console [E], then inject Cryo-Necrosis Neutralizer!',
        kind: 'b210_bulkhead',
      },
    },
    {
      id: 'cor_b2_13_14',
      points: [
        [1005, 416],
        [1005, 540],
      ],
    },
    {
      id: 'cor_b2_11_14',
      points: [
        [1100, 491],
        [1100, 540],
      ],
    },
    {
      id: 'cor_b2_14_15',
      points: [
        [1176, 596],
        [1392, 596],
        [1392, 370],
      ],
      lockBadge: {
        cx: 1392,
        cy: 484,
        shortTag: 'CRYO?',
        title: 'B2-15 CLIMAX ELEVATOR BULKHEAD',
        requirement:
          'Inject Cryo-Necrosis Neutralizer in B2-13 first to shatter Apex Bio-Warden regeneration!',
        kind: 'b213_neutralizer',
      },
    },
  ],
  S00: [
    {
      id: 'cor_s00_lift',
      isSafe: true,
      points: [
        [440, 124],
        [440, 180],
      ],
    },
  ],
};

function computeFloorFitViewBox(floor: FloorId): {
  minX: number;
  minY: number;
  width: number;
  height: number;
} {
  const layout = FLOOR_MAP_LAYOUTS[floor];
  const lifts = FLOOR_LIFT_NODES[floor];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  Object.values(layout).forEach((box) => {
    if (!box) return;
    minX = Math.min(minX, box.x);
    minY = Math.min(minY, box.y);
    maxX = Math.max(maxX, box.x + box.w);
    maxY = Math.max(maxY, box.y + box.h);
  });

  lifts.forEach((lf) => {
    minX = Math.min(minX, lf.x);
    minY = Math.min(minY, lf.y);
    maxX = Math.max(maxX, lf.x + lf.w);
    maxY = Math.max(maxY, lf.y + lf.h);
  });

  if (!Number.isFinite(minX)) {
    return {minX: 0, minY: 0, width: 880, height: 520};
  }

  const margin = 38;
  const rawW = maxX - minX + margin * 2;
  const rawH = maxY - minY + margin * 2;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  let fitW = rawW;
  let fitH = rawH;
  if (rawW / rawH > MAP_VIEWPORT_ASPECT) {
    fitH = rawW / MAP_VIEWPORT_ASPECT;
  } else {
    fitW = rawH * MAP_VIEWPORT_ASPECT;
  }

  return {
    minX: Math.round(cx - fitW / 2),
    minY: Math.round(cy - fitH / 2),
    width: Math.round(fitW),
    height: Math.round(fitH),
  };
}

function computeCompletionRank(
  elapsedSec: number,
  loreCount: number,
): {rank: 'S' | 'A' | 'B' | 'C'; color: string} {
  if (elapsedSec <= 960 && loreCount >= 14) {
    return {rank: 'S', color: '#FFF3B0'};
  }
  if (elapsedSec <= 1440 && loreCount >= 10) {
    return {rank: 'A', color: '#2EC4B6'};
  }
  if (elapsedSec <= 2100) {
    return {rank: 'B', color: '#F4A261'};
  }
  return {rank: 'C', color: '#94A3B8'};
}

export const TacticalModals: React.FC<TacticalModalsProps> = ({
  modal,
  onClose,
  onSwitchModal,
  operativeId,
  outfitId = 'standard_issue' as OutfitId,
  onSelectOutfit,
  masteryState,
  ngPlusEscalationActive = false,
  ngPlusBypassedByAegis = false,
  sector00Unlocked = false,
  discoveredAnomalies = [] as AnomalyClueId[],
  onSpawnSector00Wave,
  onUnlockAegis00Cipher,
  difficulty = 'standard' as DifficultyId,
  globalUnlockedLoreIds = [] as LoreIllustrationId[],
  effectiveStats,
  upgrades,
  holsters,
  weaponMags,
  launcherAmmoMode,
  onToggleLauncherAmmoMode,
  inventory,
  storage,
  pouchHighlightCount,
  equippedWeapon,
  hp,
  maxHp,
  infected,
  poisoned = false,
  toxic = false,
  flashlightBattery = 100,
  flashlightLensCracked = false,
  flashlightState = 'HIGH_OUTPUT',
  onSelectHolsterSlot,
  onUnequipHolsterSlot,
  onEquipBackpackWeapon,
  onUseSlot,
  onDiscardSlot,
  onCombineSlots,
  onCombineBackpackWithHolster,
  onDepositToStorage,
  onWithdrawFromStorage,
  onStartFieldCraft,
  detoxBoostSec = 0,
  decoys = 0,
  currentRoomId,
  playerX,
  playerY,
  playerAngle,
  pickups,
  crates,
  loreCollectibles,
  husks = [] as BioHuskEntity[],
  puzzleConfig,
  collectedLoreIds,
  readLoreIds,
  focusedLoreId,
  onMarkLoreRead,
  isDocumentZoomOpen: isDocumentZoomOpenProp,
  onSetDocumentZoomOpen,
  ngPlusActive = false,
  loggedRadioIntelIds = ['intel_01_deployment'] as OverlordRadioIntelId[],
  readRadioIntelIds = [] as OverlordRadioIntelId[],
  focusedRadioIntelId,
  onMarkRadioIntelRead,
  onReplayRadioIntel,
  commsLog = [] as CommsLogEntry[],
  onReplayCommsEntry,
  activeTape,
  isVoiceSpeaking,
  onPlayTape,
  onPauseTape,
  onResumeTape,
  onStopTape,
  ownedEmblems,
  socketedEmblems = [] as SocketedEmblemKey[],
  ownedKeyItems,
  pedestalSockets,
  statueSolved,
  generatorPowered,
  synthesizerUsed,
  vinesCleared,
  aegisOverrideComplete,
  claimedZappingLockers,
  onUpdatePedestalSockets,
  onForceSolvePedestal,
  onTriggerBioWardenAlert,
  onRestoreGeneratorPower,
  onSynthesizeHerbicide,
  onDispenseReadyNeutralizer,
  onEngageAegisOverride,
  activeProfile,
  visitedRooms,
  elapsedSeconds,
  remainingSeconds,
  onSaveAtTerminal,
  onCompleteMissionVictory,
  inspectedIds,
  lockerUnlocked,
  onUnlockLocker,
  surveillanceSafeUnlocked,
  onUnlockSurveillanceSafe,
  guardShutterOpen = false,
  vinePodWithered = false,
  pharmacyVaultOpened = false,
  directorSafeUnlocked = false,
  f111ShortcutOpen = false,
  onUnlockDirectorSafe,
  partnerState = 'UNINJURED' as PartnerState,
  b1AirlockPhase = 'UNDISCOVERED' as AirlockRescuePhase,
  b1AirlockOxygenSec = 180,
  b1WaterDrained = false,
  b1FilmDeveloped = false,
  b1FilmDevelopPhase = 'IDLE' as DarkroomDevelopPhase,
  b1FilmDevelopSec = 90,
  b2SynthCyclePhase = 'IDLE' as CryoSynthCyclePhase,
  b2SynthCycleSec = 120,
  b106ShortcutOpen = false,
  b114ShortcutOpen = false,
  b202LadderOpen = false,
  b207BridgeLowered = false,
  b210BulkheadUnlocked = false,
  b2ReunionDone = false,
  neutralizerInjected = false,
  sector87Unlocked = false,
  activatedRelaysCount = 0,
  onConfirmBoardUnneutralizedElevator,
  onResolveAirlockFuse,
  onStartAirlockBatteryWave,
  extractionDropPodInfo,
  onSelectDropPodChoice,
  isExtractionMode = false,
  extractionArenaId,
  extractionTimePylons,
  extractionInteractiveHazards,
  extractionEnemyBlips,
  extractionBeaconActive = false,
  extractionRadarData,
}) => {
  const [selectedFocus, setSelectedFocus] = useState<
    | {zone: 'backpack'; index: number}
    | {zone: 'holster'; index: number}
    | {zone: 'gear'; itemId: ItemId}
  >({zone: 'backpack', index: 0});
  const [combineSourceSlot, setCombineSourceSlot] = useState<number | null>(
    null,
  );
  const [rigSubTab, setRigSubTab] = useState<
    'BACKPACK' | 'CRAFTING' | 'COMMS_LOG'
  >('BACKPACK');
  const [statusFeedback, setStatusFeedback] = useState<string>('');
  const [pinInput, setPinInput] = useState<string>('');

  // Multi-Floor Map State (Floor Selector + Auto-Fit 100% + Zoom + Drag Pan!)
  const [mapFloor, setMapFloor] = useState<FloorId>(() =>
    getRoomFloor(currentRoomId),
  );
  const [selectedMapRoom, setSelectedMapRoom] = useState<RoomId | null>(null);
  const [selectedCorridorId, setSelectedCorridorId] = useState<string | null>(
    null,
  );
  const [mapZoom, setMapZoom] = useState<number>(1.0);
  const [mapPan, setMapPan] = useState<{x: number; y: number}>({x: 0, y: 0});
  const mapDragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const [activeLoreTab, setActiveLoreTab] = useState<
    'RADIO_INTEL' | 'ANOMALIES' | LoreCategory
  >('RADIO_INTEL');
  const [selectedLoreId, setSelectedLoreId] = useState<string>('');
  const [selectedRadioIntelId, setSelectedRadioIntelId] =
    useState<OverlordRadioIntelId>('intel_01_deployment');
  const [localZoomOpen, setLocalZoomOpen] = useState<boolean>(false);
  const isDocumentZoomOpen =
    typeof isDocumentZoomOpenProp === 'boolean'
      ? isDocumentZoomOpenProp
      : localZoomOpen;
  const setDocumentZoomOpen = (next: boolean) => {
    setLocalZoomOpen(next);
    onSetDocumentZoomOpen?.(next);
  };
  const [cipherSwitches, setCipherSwitches] = useState<
    [number, number, number, number]
  >([1, 1, 1, 1]);
  const {
    locale,
    t,
    getRoomName,
    getItemText,
    getRecipeText,
    getDifficultyText,
    getOperativeText,
    getPartnerStateLabel,
  } = useLocalization();

  const effectiveRemainingSec =
    typeof remainingSeconds === 'number' && Number.isFinite(remainingSeconds)
      ? remainingSeconds
      : getZeroHourWindowSeconds(difficulty, operativeId) - elapsedSeconds;
  const zeroHourLive = computeZeroHourClockFromRemaining(
    effectiveRemainingSec,
    difficulty,
    operativeId,
  );

  const activeRunLorePool = getLoreIdsForDifficulty(difficulty);
  const plotCollectedCount = collectedLoreIds.filter(
    (id) => !id.startsWith('s00_commentary_'),
  ).length;
  const diffSpec = DIFFICULTY_SPECS[difficulty];
  const mergedKnownLoreSet = new Set<LoreIllustrationId>([
    ...collectedLoreIds,
    ...globalUnlockedLoreIds,
  ]);

  // Default Map Floor to player's live floor at 100% Full-Floor Fit whenever Map opens!
  useEffect(() => {
    if (modal === 'MAP') {
      const liveFl = getRoomFloor(currentRoomId);
      setMapFloor(liveFl);
      setSelectedMapRoom(currentRoomId);
      setSelectedCorridorId(null);
      setMapZoom(1.0);
      setMapPan({x: 0, y: 0});
    }
    setStatusFeedback('');
  }, [modal, currentRoomId]);

  useEffect(() => {
    if (modal !== 'JOURNAL') {
      setLocalZoomOpen(false);
      onSetDocumentZoomOpen?.(false);
      return;
    }
    if (focusedLoreId) {
      const entries = buildAllPlotLoreEntries(
        puzzleConfig,
        operativeId,
        difficulty,
        globalUnlockedLoreIds,
      );
      const found = entries.find((e) => e.id === focusedLoreId);
      if (found) {
        setActiveLoreTab(found.category);
        setSelectedLoreId(found.id);
        onMarkLoreRead(found.id);
        return;
      }
    }
    if (focusedRadioIntelId && loggedRadioIntelIds.includes(focusedRadioIntelId)) {
      setActiveLoreTab('RADIO_INTEL');
      setSelectedRadioIntelId(focusedRadioIntelId);
      onMarkRadioIntelRead?.(focusedRadioIntelId);
      return;
    }
    if (activeLoreTab === 'RADIO_INTEL' && loggedRadioIntelIds.length > 0) {
      const latestId = loggedRadioIntelIds[loggedRadioIntelIds.length - 1];
      const activeId = loggedRadioIntelIds.includes(selectedRadioIntelId)
        ? selectedRadioIntelId
        : latestId;
      setSelectedRadioIntelId(activeId);
      onMarkRadioIntelRead?.(activeId);
    }
  }, [
    modal,
    focusedLoreId,
    focusedRadioIntelId,
    puzzleConfig,
    operativeId,
    difficulty,
    globalUnlockedLoreIds,
    loggedRadioIntelIds,
    onMarkLoreRead,
    onMarkRadioIntelRead,
  ]);

  // Keyboard navigation (PREV [◄], NEXT [►], CLOSE [ESC]) inside Focused Evidence Zoom Inspector
  useEffect(() => {
    if (modal !== 'JOURNAL' || !isDocumentZoomOpen) return;

    const handleZoomKeys = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        gameAudio.playCrispClick();
        setLocalZoomOpen(false);
        onSetDocumentZoomOpen?.(false);
        return;
      }

      const isPrev = e.key === 'ArrowLeft' || e.code === 'ArrowLeft';
      const isNext = e.key === 'ArrowRight' || e.code === 'ArrowRight';
      if (!isPrev && !isNext) return;

      e.preventDefault();
      e.stopPropagation();
      const step = isNext ? 1 : -1;

      if (activeLoreTab === 'RADIO_INTEL') {
        const dossier = buildOverlordRadioIntelDossier({
          operativeId,
          difficulty,
          puzzleConfig,
          ngPlusActive,
        });
        const loggedSet = new Set(loggedRadioIntelIds);
        const unlockedList = dossier.filter((r) => loggedSet.has(r.id));
        if (unlockedList.length <= 1) return;
        const curIdx = Math.max(
          0,
          unlockedList.findIndex((r) => r.id === selectedRadioIntelId),
        );
        const nextEntry =
          unlockedList[(curIdx + step + unlockedList.length) % unlockedList.length];
        if (nextEntry) {
          gameAudio.playCrispClick();
          setSelectedRadioIntelId(nextEntry.id);
          onMarkRadioIntelRead?.(nextEntry.id);
        }
      } else if (activeLoreTab !== 'ANOMALIES') {
        const entries = buildAllPlotLoreEntries(
          puzzleConfig,
          operativeId,
          difficulty,
          globalUnlockedLoreIds,
        );
        const knownSet = new Set<LoreIllustrationId>([
          ...collectedLoreIds,
          ...globalUnlockedLoreIds,
        ]);
        const unlockedList = entries.filter(
          (item) => item.category === activeLoreTab && knownSet.has(item.id),
        );
        if (unlockedList.length <= 1) return;
        const curIdx = Math.max(
          0,
          unlockedList.findIndex((item) => item.id === selectedLoreId),
        );
        const nextItem =
          unlockedList[(curIdx + step + unlockedList.length) % unlockedList.length];
        if (nextItem) {
          gameAudio.playCrispClick();
          setSelectedLoreId(nextItem.id);
          onMarkLoreRead(nextItem.id);
        }
      }
    };

    window.addEventListener('keydown', handleZoomKeys, true);
    return () => window.removeEventListener('keydown', handleZoomKeys, true);
  }, [
    modal,
    isDocumentZoomOpen,
    activeLoreTab,
    selectedRadioIntelId,
    selectedLoreId,
    operativeId,
    difficulty,
    puzzleConfig,
    ngPlusActive,
    loggedRadioIntelIds,
    collectedLoreIds,
    globalUnlockedLoreIds,
    onMarkLoreRead,
    onMarkRadioIntelRead,
    onSetDocumentZoomOpen,
  ]);

  useEffect(() => {
    const isDirSafe = modal === 'DIRECTOR_WALL_SAFE';
    const isSurvSafe = modal === 'SURVEILLANCE_SAFE';
    if (
      (!isSurvSafe && !isDirSafe) ||
      (isSurvSafe && surveillanceSafeUnlocked) ||
      (isDirSafe && directorSafeUnlocked)
    ) {
      return;
    }
    const submitFn = isDirSafe && onUnlockDirectorSafe
      ? onUnlockDirectorSafe
      : onUnlockSurveillanceSafe;
    setPinInput('');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        gameAudio.playTone({
          type: 'sine',
          freq: 720 + Number(e.key) * 45,
          dur: 0.04,
          gain: 0.07,
        });
        setPinInput((prev) => (prev.length < 4 ? prev + e.key : prev));
        setStatusFeedback('');
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        gameAudio.playCrispClick();
        setPinInput((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        setPinInput((cur) => {
          if (cur.length === 4) {
            const res = submitFn(cur);
            setStatusFeedback(res.message);
            return res.ok ? cur : '';
          }
          setStatusFeedback('ENTER ALL 4 DIGITS FIRST.');
          return cur;
        });
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    modal,
    lockerUnlocked,
    surveillanceSafeUnlocked,
    directorSafeUnlocked,
    onUnlockLocker,
    onUnlockSurveillanceSafe,
    onUnlockDirectorSafe,
  ]);

  const cctvCanvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (modal !== 'CCTV_MONITOR') return;
    let raf = 0;
    const feeds: {
      camCode: string;
      roomId: RoomId;
      title: string;
      accent: string;
    }[] = [
      {
        camCode: 'CAM-05',
        roomId: 'greenhouse',
        title: '1F-05 WEST GREENHOUSE',
        accent: '#84CC16',
      },
      {
        camCode: 'CAM-06',
        roomId: 'medical',
        title: '1F-06 MEDICAL TRIAGE',
        accent: '#67E8F9',
      },
      {
        camCode: 'CAM-08',
        roomId: 'f1_quarantine',
        title: '1F-08 NORTH QUARANTINE',
        accent: '#FF4D6D',
      },
      {
        camCode: 'CAM-04',
        roomId: 'atrium',
        title: '1F-04 MAIN ATRIUM HUB',
        accent: '#2EC4B6',
      },
    ];

    const renderCctv = (now: number) => {
      const cvs = cctvCanvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const W = 760;
        const H = 380;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        if (cvs.width !== Math.floor(W * dpr) || cvs.height !== Math.floor(H * dpr)) {
          cvs.width = Math.floor(W * dpr);
          cvs.height = Math.floor(H * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const t = now / 1000;

        ctx.fillStyle = '#03070B';
        ctx.fillRect(0, 0, W, H);

        const pad = 8;
        const cellW = (W - pad * 3) / 2;
        const cellH = (H - pad * 3) / 2;

        feeds.forEach((fd, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const fx = pad + col * (cellW + pad);
          const fy = pad + row * (cellH + pad);
          const rDef = FACILITY_ROOMS[fd.roomId];

          ctx.save();
          ctx.beginPath();
          ctx.rect(fx, fy, cellW, cellH);
          ctx.clip();

          // Phosphor night-vision background
          ctx.fillStyle = '#05110E';
          ctx.fillRect(fx, fy, cellW, cellH);

          const innerMargin = 18;
          const sx = (cellW - innerMargin * 2) / rDef.width;
          const sy = (cellH - 34) / rDef.height;
          const ox = fx + innerMargin;
          const oy = fy + 24;

          // Room perimeter + obstacles
          ctx.strokeStyle = 'rgba(46, 196, 182, 0.35)';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(ox, oy, rDef.width * sx, rDef.height * sy);

          for (const ob of rDef.obstacles) {
            ctx.fillStyle =
              ob.id === 'quar_sw_void'
                ? '#020507'
                : 'rgba(30, 58, 54, 0.72)';
            ctx.fillRect(
              ox + ob.x * sx,
              oy + ob.y * sy,
              Math.max(2, ob.w * sx),
              Math.max(2, ob.h * sy),
            );
          }

          // Uncollected Item & Evidence Blips (Cyan / Gold)
          for (const pk of pickups) {
            if (pk.collected || pk.roomId !== fd.roomId) continue;
            ctx.fillStyle = '#FFF3B0';
            ctx.beginPath();
            ctx.arc(ox + pk.x * sx, oy + pk.y * sy, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
          for (const lc of loreCollectibles) {
            if (lc.collected || lc.roomId !== fd.roomId) continue;
            ctx.fillStyle = '#67E8F9';
            ctx.fillRect(ox + lc.x * sx - 2.5, oy + lc.y * sy - 2.5, 5, 5);
          }

          // Real-Time Hostile Motion Signatures (`husks`)!
          let activeHostiles = 0;
          for (const h of husks) {
            if (
              h.roomId !== fd.roomId ||
              h.state === 'DEAD' ||
              (h.ngPlusExtra && !ngPlusEscalationActive)
            ) {
              continue;
            }
            activeHostiles++;
            const hx = ox + h.x * sx;
            const hy = oy + h.y * sy;
            const pulse = 0.5 + 0.5 * Math.sin(t * 7 + activeHostiles);
            ctx.strokeStyle = `rgba(255, 36, 66, ${0.4 + pulse * 0.45})`;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.arc(hx, hy, 5 + pulse * 3, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle =
              h.variant === 'acid_spitter'
                ? '#A7F432'
                : h.variant === 'armored_riot_husk'
                  ? '#F4A261'
                  : '#FF2442';
            ctx.beginPath();
            ctx.arc(hx, hy, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }

          // Scanlines & Header
          ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
          for (let y = fy; y < fy + cellH; y += 3) {
            ctx.fillRect(fx, y, cellW, 1);
          }

          ctx.fillStyle = 'rgba(3, 8, 12, 0.85)';
          ctx.fillRect(fx, fy, cellW, 19);
          ctx.fillStyle = fd.accent;
          ctx.font = "bold 9.5px 'Share Tech Mono', monospace";
          ctx.textAlign = 'left';
          ctx.fillText(`● REC ${fd.camCode} • ${fd.title}`, fx + 7, fy + 13);
          ctx.fillStyle = activeHostiles > 0 ? '#FF4D6D' : '#2EC4B6';
          ctx.textAlign = 'right';
          ctx.fillText(
            activeHostiles > 0 ? `${activeHostiles} BIO-CONTACTS` : 'CLEAR',
            fx + cellW - 7,
            fy + 13,
          );

          ctx.strokeStyle = fd.accent;
          ctx.lineWidth = 1.6;
          ctx.strokeRect(fx + 0.8, fy + 0.8, cellW - 1.6, cellH - 1.6);
          ctx.restore();
        });
      }
      raf = requestAnimationFrame(renderCctv);
    };
    raf = requestAnimationFrame(renderCctv);
    return () => cancelAnimationFrame(raf);
  }, [modal, pickups, loreCollectibles, husks, ngPlusEscalationActive]);

  if (modal === 'NONE') return null;

  const unreadLoreCount = collectedLoreIds.filter(
    (id) => !readLoreIds.includes(id),
  ).length;
  const unreadRadioCount = loggedRadioIntelIds.filter(
    (id) => !readRadioIntelIds.includes(id),
  ).length;
  const totalUnreadArchiveCount = unreadLoreCount + unreadRadioCount;

  const renderShellTabs = () => (
    <div className="flex items-center gap-1.5 bg-[#0C121C] border border-[#1E293B] rounded p-1">
      <button
        type="button"
        onClick={() => {
          gameAudio.playCrispClick();
          onSwitchModal('INVENTORY');
        }}
        style={{fontFamily: DESIGN_TOKENS.fonts.display}}
        className={`min-h-[34px] px-3 py-1 rounded text-[13px] font-bold tracking-wider border flex items-center gap-1.5 whitespace-nowrap transition-colors shrink-0 ${
          modal === 'INVENTORY'
            ? 'bg-[#22D3EE]/15 text-[#F8FAFC] border-[#22D3EE]'
            : 'bg-transparent text-[#94A3B8] border-transparent hover:text-[#F8FAFC]'
        }`}>
        <HudMiniIcon kind="loadout" size={14} />
        <span>{t('tactical.tabLoadout')}</span>
      </button>
      <button
        type="button"
        onClick={() => {
          gameAudio.playCrispClick();
          onSwitchModal('MAP');
        }}
        style={{fontFamily: DESIGN_TOKENS.fonts.display}}
        className={`min-h-[34px] px-3 py-1 rounded text-[13px] font-bold tracking-wider border flex items-center gap-1.5 whitespace-nowrap transition-colors shrink-0 ${
          modal === 'MAP'
            ? 'bg-[#22D3EE]/15 text-[#F8FAFC] border-[#22D3EE]'
            : 'bg-transparent text-[#94A3B8] border-transparent hover:text-[#F8FAFC]'
        }`}>
        <HudMiniIcon kind="map" size={14} />
        <span>{t('tactical.tabMap')}</span>
      </button>
      <button
        type="button"
        onClick={() => {
          gameAudio.playCrispClick();
          onSwitchModal('JOURNAL');
        }}
        style={{fontFamily: DESIGN_TOKENS.fonts.display}}
        className={`min-h-[34px] px-3 py-1 rounded text-[13px] font-bold tracking-wider border flex items-center gap-1.5 whitespace-nowrap transition-colors shrink-0 ${
          modal === 'JOURNAL'
            ? 'bg-[#22D3EE]/15 text-[#F8FAFC] border-[#22D3EE]'
            : 'bg-transparent text-[#94A3B8] border-transparent hover:text-[#F8FAFC]'
        }`}>
        <HudMiniIcon kind="journal" size={14} />
        <span>
          {t('tactical.tabEvidence')} ({plotCollectedCount}/
          {activeRunLorePool.length})
        </span>
        {totalUnreadArchiveCount > 0 && (
          <span
            className="px-1.5 py-0.5 rounded bg-[#06090F] border border-[#22D3EE] text-[#22D3EE] text-[10px] font-bold"
            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
            {t('tactical.newBadge')}
          </span>
        )}
      </button>
    </div>
  );

  const renderLiveClockPill = () => (
    <div
      title="Zero Hour Chronometer ticks live in 1:1 real time inside tactical menus"
      style={{
        fontFamily: DESIGN_TOKENS.fonts.telemetry,
        ...(zeroHourLive.alertLevel === 'CRIMSON' ||
        zeroHourLive.alertLevel === 'ZERO_HOUR'
          ? {
              borderColor: '#EF4444',
              backgroundColor: 'rgba(37, 5, 12, 0.95)',
              color: '#EF4444',
            }
          : zeroHourLive.alertLevel === 'AMBER'
            ? {
                borderColor: '#F59E0B',
                backgroundColor: 'rgba(29, 18, 6, 0.95)',
                color: '#F59E0B',
              }
            : undefined),
      }}
      className={`hidden sm:flex min-h-[38px] px-2.5 py-0.5 rounded border items-center gap-1.5 leading-tight ${
        zeroHourLive.alertLevel === 'CRIMSON' ||
        zeroHourLive.alertLevel === 'ZERO_HOUR' ||
        zeroHourLive.alertLevel === 'AMBER'
          ? 'animate-pulse'
          : 'bg-[#0C121C] border-[#1E293B] text-[#F8FAFC]'
      }`}>
      <Clock
        size={13}
        style={{
          color:
            zeroHourLive.alertLevel === 'CRIMSON' ||
            zeroHourLive.alertLevel === 'ZERO_HOUR'
              ? '#EF4444'
              : zeroHourLive.alertLevel === 'AMBER'
                ? '#F59E0B'
                : '#22D3EE',
        }}
        className="shrink-0"
      />
      <div className="text-left text-[11px] font-semibold tracking-wider">
        <span>{zeroHourLive.clockText}</span>
        <span className="ml-1.5 text-[#94A3B8]">
          {t('tactical.liveBadge')}
        </span>
      </div>
    </div>
  );

  const renderSlotItemIcon = (slot: InventorySlot | null) => {
    if (!slot) {
      return (
        <span
          className="text-[11px] text-[#64748B] tracking-widest"
          style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
          EMPTY
        </span>
      );
    }
    const meta = ITEM_REGISTRY[slot.itemId];
    const locItem = getItemText(slot.itemId);
    const slotShortLabel =
      slot.itemId === 'save_disk'
        ? getItemText('save_disk').shortName
        : locItem.shortName;
    const magBadge =
      isWeaponItem(slot.itemId) && isFirearmWeapon(slot.itemId)
        ? `${weaponMags[slot.itemId] ?? 0}/${getEffectiveWeaponMagSize(slot.itemId, upgrades)}`
        : null;
    const isGun = magBadge !== null;

    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center p-1.5">
        <ProceduralItemIcon itemId={slot.itemId} size={34} />
        <span
          className="mt-1 text-[11px] font-semibold tracking-tight text-center whitespace-normal break-words leading-snug w-full text-[#E2E8F0]"
          style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
          {slotShortLabel}
        </span>
        {(meta.stackable || isGun) && (
          <span
            className="absolute top-1 right-1 px-1.5 py-0.5 text-[11px] leading-none font-bold bg-[#06090F]/95 border border-[#1E293B] rounded text-[#E2E8F0]"
            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
            {magBadge ?? `x${slot.quantity}`}
          </span>
        )}
      </div>
    );
  };

  // ===========================================================================
  // 1. DUAL RPG INVENTORY & ON-BODY RIG ([I] or [Tab]) + SMART COMBINE
  // ===========================================================================
  if (modal === 'INVENTORY') {
    const safeOutfitId: OutfitId =
      outfitId && OUTFIT_SPECS[outfitId] ? outfitId : 'standard_issue';
    const spec = effectiveStats.spec;
    const occupiedCount = inventory.filter(Boolean).length;
    const currentDrawnMag = isFirearmWeapon(equippedWeapon)
      ? (weaponMags[equippedWeapon] ?? 0)
      : 0;
    const currentDrawnMax = isFirearmWeapon(equippedWeapon)
      ? getEffectiveWeaponMagSize(equippedWeapon, upgrades)
      : 0;

    let inspectedMeta = null as (typeof ITEM_REGISTRY)[ItemId] | null;
    if (selectedFocus.zone === 'backpack') {
      const sl = inventory[selectedFocus.index];
      if (sl) inspectedMeta = ITEM_REGISTRY[sl.itemId];
    } else if (selectedFocus.zone === 'holster') {
      const wId = holsters[selectedFocus.index];
      if (wId) inspectedMeta = ITEM_REGISTRY[wId];
    } else if (selectedFocus.zone === 'gear') {
      inspectedMeta = ITEM_REGISTRY[selectedFocus.itemId];
    }

    const firearmDeltaPct = Math.round(
      (effectiveStats.firearmDmgMult - 1) * 100,
    );
    const healDeltaPct = Math.round(
      (effectiveStats.healPotencyMult - 1) * 100,
    );
    const hpRatio = maxHp > 0 ? hp / maxHp : 1;
    const healthWord =
      hpRatio >= 0.655
        ? t('tactical.fineStatus')
        : hpRatio >= 0.305
          ? t('tactical.cautionStatus')
          : t('tactical.dangerStatus');

    const battRounded = Math.round(flashlightBattery);

    const combineSrcSlot =
      combineSourceSlot !== null ? inventory[combineSourceSlot] : null;

    // Smart Combine Compatibility Evaluators (Backpack + On-Body Holsters + TAC-LIGHT Rig)
    const getBackpackCombinePreview = (targetIdx: number): string | null => {
      if (!combineSrcSlot || combineSourceSlot === targetIdx) return null;
      const dst = inventory[targetIdx];
      if (!dst) return null;
      const srcId = combineSrcSlot.itemId;
      const dstId = dst.itemId;
      const srcMeta = ITEM_REGISTRY[srcId];

      if (
        srcId === dstId &&
        srcId !== 'green_herb' &&
        srcMeta.stackable &&
        combineSrcSlot.quantity < srcMeta.maxStack &&
        dst.quantity < srcMeta.maxStack
      ) {
        const merged = Math.min(
          srcMeta.maxStack,
          combineSrcSlot.quantity + dst.quantity,
        );
        return `-> STACK x${merged}`;
      }

      if (canAmmoReloadFirearm(srcId, dstId)) {
        const maxM = getEffectiveWeaponMagSize(dstId, upgrades);
        const curM = weaponMags[dstId] ?? 0;
        const alt40 =
          dstId === 'grenade_launcher' &&
          ((srcId === 'ammo_acid_rounds' && launcherAmmoMode !== 'acid') ||
            (srcId === 'ammo_incendiary_rounds' &&
              launcherAmmoMode !== 'incendiary'));
        if (alt40) return '-> CHAMBER 40MM';
        if (curM < maxM) return '-> RELOAD MAGAZINE';
      }
      if (canAmmoReloadFirearm(dstId, srcId)) {
        const maxM = getEffectiveWeaponMagSize(srcId, upgrades);
        const curM = weaponMags[srcId] ?? 0;
        const alt40 =
          srcId === 'grenade_launcher' &&
          ((dstId === 'ammo_acid_rounds' && launcherAmmoMode !== 'acid') ||
            (dstId === 'ammo_incendiary_rounds' &&
              launcherAmmoMode !== 'incendiary'));
        if (alt40) return '-> CHAMBER 40MM';
        if (curM < maxM) return '-> RELOAD MAGAZINE';
      }

      const upg = matchWeaponUpgradeCombine(srcId, dstId);
      if (upg === 'upgrade_extended_barrel') return '-> +25% DMG / MAG+';
      if (upg === 'upgrade_reinforced_stock') return '-> +20% DMG / CAP+';
      if (upg === 'upgrade_laser_focus') return '-> +35% FOCUS LOCK';

      const recipe = getCombineRecipe(srcId, dstId, {
        operativeId,
        difficulty,
        equippedWeapon,
        holsters,
        launcherAmmoMode,
        extraCraftedAmmo: effectiveStats.extraCraftedAmmo,
      });
      if (recipe) {
        if (recipe.resultItemId === 'full_biogel') return '-> FULL BIO-GEL';
        if (recipe.resultItemId === 'antidote_gel') return '-> ANTIDOTE GEL';
        if (recipe.resultItemId === 'enhanced_biogel') return '-> ENH. BIO-GEL';
        return `-> +${recipe.resultQuantity} ROUNDS`;
      }
      return null;
    };

    const getHolsterCombinePreview = (
      wId: WeaponItemId | null,
    ): string | null => {
      if (!combineSrcSlot || !wId) return null;
      const srcId = combineSrcSlot.itemId;
      if (canAmmoReloadFirearm(srcId, wId)) {
        const maxM = getEffectiveWeaponMagSize(wId, upgrades);
        const curM = weaponMags[wId] ?? 0;
        const alt40 =
          wId === 'grenade_launcher' &&
          ((srcId === 'ammo_acid_rounds' && launcherAmmoMode !== 'acid') ||
            (srcId === 'ammo_incendiary_rounds' &&
              launcherAmmoMode !== 'incendiary'));
        if (alt40) return '-> CHAMBER 40MM';
        if (curM < maxM) return '-> RELOAD MAGAZINE';
      }
      const upg = matchWeaponUpgradeCombine(srcId, wId);
      if (upg) return '-> FIT UPGRADE MOD';
      return null;
    };

    const getRigCombinePreview = (gIdx: number): string | null => {
      if (!combineSrcSlot || gIdx !== 1) return null;
      const srcId = combineSrcSlot.itemId;
      if (srcId === 'lithium_battery' && flashlightBattery < 99.5) {
        return '-> +80% BATTERY';
      }
      if (
        srcId === 'lens_repair_kit' &&
        (flashlightLensCracked || flashlightBattery < 99.5)
      ) {
        return flashlightLensCracked ? '-> REPAIR +40%' : '-> +40% BATTERY';
      }
      return null;
    };

    const loadoutFooterLeft = (
      <div className="flex flex-wrap items-center gap-2.5 whitespace-normal break-words leading-snug text-[11px] text-[#94A3B8]">
        <span>
          TAC-LIGHT:{' '}
          <strong className="text-[#F8FAFC]">
            {battRounded}% (
            {flashlightState === 'EMERGENCY_RED'
              ? 'AUX RED LED'
              : flashlightState === 'LOW_FLICKER'
                ? 'LOW FLICKER'
                : flashlightState === 'OFF'
                  ? 'OFF'
                  : 'HIGH BEAM'}
            )
          </strong>{' '}
          {flashlightLensCracked ? '• [LENS CRACKED]' : '• [OPTICS INTACT]'}
        </span>
        <span className="hidden md:inline text-[#334155]">|</span>
        <span className="hidden md:inline font-semibold text-[#CBD5E1]">
          {currentRoomId.startsWith('ext_') ? (
            <>PROTOCOL: EXTRACTION • WAVE SURVIVAL</>
          ) : (
            <>
              {
                getOperativeText(operativeId === 'vance' ? 'elena' : 'vance')
                  .shortName
              }
              :{' '}
              {partnerState === 'UNINJURED' &&
              currentRoomId.startsWith('b2_') &&
              b2ReunionDone
                ? t('hud.allyActive')
                : partnerState === 'WOUNDED' && currentRoomId.startsWith('b2_')
                  ? t('hud.woundedComms')
                  : getPartnerStateLabel(partnerState)}
            </>
          )}
        </span>
      </div>
    );
    const loadoutFooterRight = undefined;

    const selectedBackpackSlot =
      selectedFocus.zone === 'backpack' ? inventory[selectedFocus.index] : null;
    const isSelectedBagWeaponLocked = Boolean(
      selectedBackpackSlot &&
        isWeaponItem(selectedBackpackSlot.itemId) &&
        !canOperativeEquipWeapon(operativeId, selectedBackpackSlot.itemId),
    );
    const canPrimaryUseOrEquip =
      (selectedFocus.zone === 'backpack' &&
        Boolean(
          selectedBackpackSlot &&
            !isSelectedBagWeaponLocked &&
            (isWeaponItem(selectedBackpackSlot.itemId) ||
              ITEM_REGISTRY[selectedBackpackSlot.itemId].usable),
        )) ||
      (selectedFocus.zone === 'holster' &&
        Boolean(holsters[selectedFocus.index]) &&
        canOperativeEquipWeapon(operativeId, holsters[selectedFocus.index]!));

    const primaryActionLabel =
      selectedFocus.zone === 'holster' && holsters[selectedFocus.index]
        ? `${t('tactical.drawBtn')} [${selectedFocus.index + 1}]`
        : selectedBackpackSlot && isWeaponItem(selectedBackpackSlot.itemId)
          ? isSelectedBagWeaponLocked
            ? t('tactical.lockedTag')
            : t('tactical.equipBtn')
          : selectedBackpackSlot &&
              isThrowableItem(selectedBackpackSlot.itemId)
            ? t('tactical.throwBtn')
            : selectedBackpackSlot?.itemId === 'lithium_battery'
              ? t('tactical.rechargeBtn')
              : t('tactical.useEquipBtn');

    const canDiscardOrUnequip =
      (selectedFocus.zone === 'backpack' &&
        Boolean(
          selectedBackpackSlot &&
            ITEM_REGISTRY[selectedBackpackSlot.itemId].discardable,
        )) ||
      (selectedFocus.zone === 'holster' &&
        Boolean(holsters[selectedFocus.index]));

    return (
      <UnifiedTacticalModalShell
        ariaLabel="Dual RPG Loadout and Field Backpack"
        title="TACTICAL RIG"
        tabs={renderShellTabs()}
        clockWidget={renderLiveClockPill()}
        onClose={onClose}
        footerLeft={loadoutFooterLeft}
        footerRight={loadoutFooterRight}>
        <div className="flex-1 min-h-0 h-full overflow-y-auto dark-scroll lg:overflow-hidden touch-auto grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          {/* LEFT ZONE — ON-BODY CONTAINMENT BAY, HOLSTERS, ATTIRE & LIVE STATS */}
          <div
            className="lg:col-span-6 pr-0.5 touch-auto"
            style={{
              height: '100%',
              minHeight: 0,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '8px',
            }}>
            <div
              className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-stretch"
              style={{
                flex: 1,
                minHeight: 0,
                height: '100%',
              }}>
              <div className="sm:col-span-6 h-full min-h-0 flex flex-col">
                <OperativeLoadoutFigure
                  operativeId={operativeId}
                  outfitId="standard_issue"
                  equippedWeapon={equippedWeapon}
                  holsters={holsters}
                  inventoryWeapons={inventory
                    .filter((sl): sl is InventorySlot => Boolean(sl && isWeaponItem(sl.itemId)))
                    .map((sl) => sl.itemId as WeaponItemId)}
                  weaponMag={currentDrawnMag}
                  maxMag={currentDrawnMax}
                  hp={hp}
                  maxHp={maxHp}
                  infected={infected}
                  hasHolsterStrap={upgrades.holsterStrapUnlocked}
                />
              </div>

              <div className="sm:col-span-6 h-full min-h-0 flex flex-col justify-between gap-2">
                <div
                  className="text-[15px] font-bold tracking-wider text-[#F8FAFC] shrink-0"
                  style={{fontFamily: DESIGN_TOKENS.fonts.display}}>
                  {t('tactical.onBodyGearTitle')}
                </div>

                <div className="grid grid-cols-2 gap-2 shrink-0">
                  {([spec.bodyGearId, spec.utilityGearId] as ItemId[]).map(
                    (gId, gIdx) => {
                      const gLoc = getItemText(gId);
                      const isSel =
                        selectedFocus.zone === 'gear' &&
                        selectedFocus.itemId === gId;
                      const rigPreview = getRigCombinePreview(gIdx);
                      const isInCombine = combineSourceSlot !== null;
                      const isCompatibleRig = Boolean(rigPreview);

                      return (
                        <button
                          key={gId}
                          type="button"
                          onClick={() => {
                            if (combineSourceSlot !== null) {
                              if (isCompatibleRig) {
                                const msg = onUseSlot(combineSourceSlot);
                                setCombineSourceSlot(null);
                                setSelectedFocus({zone: 'gear', itemId: gId});
                                setStatusFeedback(msg);
                              } else {
                                gameAudio.playErrorBuzz();
                                setStatusFeedback(
                                  gIdx === 1
                                    ? 'Select a Lithium Cell or Lens Kit to combine with TAC-LIGHT.'
                                    : 'Cannot combine with passive body armor.',
                                );
                              }
                              return;
                            }
                            gameAudio.playCrispClick();
                            setSelectedFocus({zone: 'gear', itemId: gId});
                            setStatusFeedback('');
                          }}
                          style={{
                            opacity:
                              isInCombine && !isCompatibleRig ? 0.35 : 1,
                          }}
                          title={gLoc.description}
                          className={`min-h-[68px] rounded border p-1.5 flex flex-col items-center justify-center gap-0.5 transition-all relative ${
                            isCompatibleRig || isSel
                              ? 'bg-[#0B1018] border-[#22D3EE] shadow-[0_0_12px_rgba(34,211,238,0.2)]'
                              : 'bg-[#0B1018] border-[#1E293B] hover:border-[#334155]'
                          }`}>
                          <span
                            className={`text-[11px] tracking-wider font-semibold ${
                              isCompatibleRig || isSel
                                ? 'text-[#22D3EE]'
                                : 'text-[#94A3B8]'
                            }`}
                            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                            {isCompatibleRig
                              ? t('tactical.compatibleTag')
                              : gIdx === 0
                                ? t('tactical.bodyGearTag')
                                : `${t('tactical.tacLightTag')} ${battRounded}%`}
                          </span>
                          <ProceduralItemIcon itemId={gId} size={22} />
                          <span
                            className="text-[11px] font-semibold whitespace-normal break-words leading-snug w-full text-center text-[#E2E8F0]"
                            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                            {rigPreview ?? gLoc.shortName}
                          </span>
                        </button>
                      );
                    },
                  )}
                </div>

                <div className="flex-1 min-h-0 grid grid-cols-2 gap-2 items-stretch">
                  {[0, 1, 2, 3].map((hIdx) => {
                    const unlocked =
                      hIdx < effectiveStats.unlockedHolsterSlots;
                    const wId = holsters[hIdx];
                    const isDrawn = Boolean(wId && equippedWeapon === wId);
                    const isSel =
                      selectedFocus.zone === 'holster' &&
                      selectedFocus.index === hIdx;
                    const holsterPreview = getHolsterCombinePreview(wId);
                    const isInCombine = combineSourceSlot !== null;
                    const isCompatibleHolster = Boolean(holsterPreview);

                    if (!unlocked) {
                      const isVanceReserve =
                        operativeId === 'vance' && hIdx === 3;
                      const isElenaStrapSlot =
                        operativeId === 'elena' && hIdx === 2;
                      return (
                        <button
                          key={hIdx}
                          type="button"
                          onClick={() => {
                            gameAudio.playHoverMicroTone();
                            setStatusFeedback(
                              isVanceReserve
                                ? 'HOLSTER [4] RESERVE — Locate Drop-Leg Holster Strap in 1F Security to unlock 4th Quick-Slot & +20% Swap Speed!'
                                : isElenaStrapSlot
                                  ? 'HOLSTER [3] LOCKED — Locate Drop-Leg Holster Strap in 1F Security to unlock!'
                                  : 'HOLSTER [4] UNAVAILABLE — Civilian Rig cannot mount 4th weapon.',
                            );
                          }}
                          style={{opacity: isInCombine ? 0.35 : 0.72}}
                          className="min-h-[68px] h-full rounded border border-[#1E293B] bg-[#0B1018] p-1.5 flex flex-col items-center justify-center text-center">
                          <div
                            className="flex items-center gap-1 text-[11px] font-semibold text-[#64748B]"
                            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                            <HudMiniIcon kind="lock" size={12} />
                            <span>
                              [{hIdx + 1}]{' '}
                              {isVanceReserve
                                ? t('tactical.reserveTag')
                                : t('tactical.lockedTag')}
                            </span>
                          </div>
                          <span
                            className="text-[11px] text-[#64748B] leading-tight mt-0.5"
                            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                            {isVanceReserve || isElenaStrapSlot
                              ? 'DROP-LEG STRAP'
                              : 'CIVILIAN RIG'}
                          </span>
                        </button>
                      );
                    }

                    if (!wId) {
                      return (
                        <button
                          key={hIdx}
                          type="button"
                          onClick={() => {
                            if (
                              combineSourceSlot !== null &&
                              inventory[combineSourceSlot] &&
                              isWeaponItem(inventory[combineSourceSlot]!.itemId)
                            ) {
                              const candidateId =
                                inventory[combineSourceSlot]!.itemId;
                              if (
                                !canOperativeEquipWeapon(
                                  operativeId,
                                  candidateId,
                                )
                              ) {
                                gameAudio.playErrorBuzz();
                                setCombineSourceSlot(null);
                                setStatusFeedback(
                                  `OPERATIVE-LOCKED: ${getItemText(candidateId).name} cannot be equipped by ${OPERATIVE_SPECS[operativeId].name}.`,
                                );
                                return;
                              }
                              const msg =
                                onEquipBackpackWeapon(combineSourceSlot);
                              setCombineSourceSlot(null);
                              setSelectedFocus({zone: 'holster', index: hIdx});
                              setStatusFeedback(msg);
                              return;
                            }
                            gameAudio.playCrispClick();
                            setSelectedFocus({zone: 'holster', index: hIdx});
                            setStatusFeedback(
                              `Holster [${hIdx + 1}] is open. Select a weapon in your Field Backpack and click [USE / EQUIP].`,
                            );
                          }}
                          style={{opacity: isInCombine ? 0.35 : 1}}
                          className={`min-h-[68px] h-full rounded border p-1.5 flex flex-col items-center justify-center transition-colors ${
                            isSel
                              ? 'border-[#22D3EE] bg-[#0B1018]'
                              : 'border-[#1E293B] bg-[#0B1018] hover:border-[#334155]'
                          }`}>
                          <span
                            className="text-[11px] font-semibold text-[#94A3B8]"
                            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                            [{hIdx + 1}] {t('tactical.holsterTag')}
                          </span>
                          <span
                            className="text-[11px] text-[#64748B]"
                            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                            {t('tactical.openSlotTag')}
                          </span>
                        </button>
                      );
                    }

                    const wLoc = getItemText(wId);
                    const isHolsterOpLocked = !canOperativeEquipWeapon(
                      operativeId,
                      wId,
                    );
                    const magTxt = isHolsterOpLocked
                      ? t('tactical.lockedTag')
                      : isFirearmWeapon(wId)
                        ? `${weaponMags[wId] ?? 0}/${getEffectiveWeaponMagSize(wId, upgrades)}`
                        : t('tactical.meleeTag');

                    return (
                      <button
                        key={hIdx}
                        type="button"
                        onClick={() => {
                          if (combineSourceSlot !== null) {
                            if (
                              isCompatibleHolster &&
                              onCombineBackpackWithHolster
                            ) {
                              const msg = onCombineBackpackWithHolster(
                                combineSourceSlot,
                                hIdx,
                              );
                              setCombineSourceSlot(null);
                              setSelectedFocus({zone: 'holster', index: hIdx});
                              setStatusFeedback(msg);
                            } else {
                              gameAudio.playErrorBuzz();
                              setStatusFeedback(
                                'Incompatible ammo or mod for this holstered weapon.',
                              );
                            }
                            return;
                          }
                          if (isHolsterOpLocked) {
                            gameAudio.playErrorBuzz();
                            setSelectedFocus({zone: 'holster', index: hIdx});
                            setStatusFeedback(
                              `OPERATIVE-LOCKED: ${wLoc.name} cannot be drawn by ${OPERATIVE_SPECS[operativeId].name}.`,
                            );
                            return;
                          }
                          const msg = onSelectHolsterSlot(hIdx);
                          setSelectedFocus({zone: 'holster', index: hIdx});
                          setStatusFeedback(msg);
                        }}
                        style={{
                          opacity:
                            isInCombine && !isCompatibleHolster ? 0.35 : 1,
                        }}
                        className={`min-h-[68px] h-full rounded border p-1.5 flex flex-col items-center justify-between transition-all relative ${
                          isCompatibleHolster || isSel
                            ? 'border-[#22D3EE] bg-[#0B1018] shadow-[0_0_12px_rgba(34,211,238,0.2)]'
                            : 'border-[#1E293B] bg-[#0B1018] hover:border-[#334155]'
                        }`}>
                        <div
                          className="w-full flex items-center justify-between text-[11px] font-semibold px-0.5"
                          style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                          <span
                            className={
                              isCompatibleHolster || isSel
                                ? 'text-[#22D3EE]'
                                : 'text-[#94A3B8]'
                            }>
                            {isCompatibleHolster
                              ? t('tactical.compatibleTag')
                              : `[${hIdx + 1}]`}
                          </span>
                          <span
                            className={
                              isDrawn
                                ? 'text-[#22D3EE] font-bold'
                                : 'text-[#94A3B8]'
                            }>
                            {isDrawn ? t('tactical.drawnTag') : magTxt}
                          </span>
                        </div>
                        <ProceduralItemIcon itemId={wId} size={22} />
                        <span
                          className="text-[11px] font-semibold whitespace-normal break-words leading-snug w-full text-center text-[#E2E8F0]"
                          style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                          {holsterPreview ?? wLoc.shortName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 5 TACTICAL BEAM OPTICS & GEAR LOADOUT TIERS (TIER 01..05) */}
            {masteryState && onSelectOutfit && (() => {
              const activeLoadoutTier = getTacticalLoadoutTier(
                safeOutfitId,
                operativeId,
              );
              return (
                <div className="bg-[#0B1018] border border-[#1E293B] rounded p-2 shrink-0">
                  <div
                    className="flex items-center justify-between gap-2 text-[10.5px] font-semibold tracking-wider mb-1"
                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                    <span className="text-[#94A3B8]">
                      TACTICAL BEAM OPTICS &amp; LOADOUT TIERS
                    </span>
                    <div className="flex items-center gap-1.5">
                      {activeLoadoutTier.hasCommendationBadge && (
                        <span className="px-1.5 py-0.5 rounded border border-[#F59E0B] bg-[#F59E0B]/15 text-[#FEF08A] text-[9.5px] font-bold">
                          0-SAVE COMMENDATION
                        </span>
                      )}
                      {ngPlusBypassedByAegis ? (
                        <span className="text-[#22D3EE]">AEGIS-00 BYPASS</span>
                      ) : ngPlusEscalationActive ? (
                        <span className="text-[#F59E0B] flex items-center gap-1">
                          <Zap size={11} />
                          NG+ ESCALATION
                        </span>
                      ) : (
                        <span className="text-[#94A3B8]">BASELINE</span>
                      )}
                    </div>
                  </div>
                  <div className="mb-1.5 px-2 py-1.5 rounded bg-[#06090F] border border-[#1E293B] space-y-0.5 text-[10.5px] whitespace-normal break-words leading-snug">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span
                        className="font-bold text-[#22D3EE]"
                        style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                        TIER 0{activeLoadoutTier.tierNumber} ·{' '}
                        {activeLoadoutTier.tierCode} ·{' '}
                        {activeLoadoutTier.tierTitle}
                      </span>
                      <span className="flex items-center gap-1 text-[10px] font-semibold" style={{color: activeLoadoutTier.flashlightGlowHex}}>
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{
                            backgroundColor:
                              activeLoadoutTier.flashlightGlowHex,
                          }}
                        />
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{backgroundColor: activeLoadoutTier.laserHex}}
                        />
                        <span>{activeLoadoutTier.opticsLabel}</span>
                      </span>
                    </div>
                    <div className="text-[#F8FAFC] font-medium">
                      GEAR: {activeLoadoutTier.startingGearName} · PERK:{' '}
                      <span className="text-[#CBD5E1]">
                        {activeLoadoutTier.utilityPerkLabel}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {OUTFIT_ORDER.map((oId) => {
                      const tTier = getTacticalLoadoutTier(oId, operativeId);
                      const unlocked = isOutfitUnlocked(oId, masteryState);
                      const isActive = safeOutfitId === oId;
                      return (
                        <button
                          key={oId}
                          type="button"
                          onClick={() => {
                            if (!unlocked) {
                              gameAudio.playErrorBuzz();
                              setStatusFeedback(
                                `SEALED: ${tTier.unlockChallenge}`,
                              );
                              return;
                            }
                            const msg = onSelectOutfit(oId);
                            setStatusFeedback(msg);
                          }}
                          title={
                            unlocked
                              ? `TIER 0${tTier.tierNumber} ${tTier.tierCode} ${tTier.tierTitle}: ${tTier.opticsLabel}`
                              : `SEALED — ${tTier.unlockChallenge}`
                          }
                          style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                          className={`min-h-[38px] px-1 py-1 rounded border text-[10px] font-semibold flex flex-col items-center justify-center leading-tight transition-colors ${
                            isActive
                              ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#F8FAFC]'
                              : unlocked
                                ? 'bg-[#0B1018] border-[#1E293B] text-[#CBD5E1] hover:border-[#334155]'
                                : 'bg-[#0B1018] border-[#1E293B] text-[#94A3B8] opacity-75'
                          }`}>
                          <span className="flex items-center gap-1">
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{
                                backgroundColor: tTier.flashlightGlowHex,
                              }}
                            />
                            <span
                              className={
                                isActive ? 'text-[#22D3EE]' : 'text-[#94A3B8]'
                              }>
                              TIER 0{tTier.tierNumber}
                            </span>
                            {!unlocked && <HudMiniIcon kind="lock" size={9} />}
                          </span>
                          <span className="whitespace-normal break-words leading-snug w-full text-center text-[#F8FAFC]">
                            {tTier.tierCode}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* LIVE OPERATIVE STAT, FLASHLIGHT OPTICS & CREDENTIAL POUCH */}
            <div className="bg-[#0B1018] border border-[#1E293B] rounded p-2 shrink-0">
              <div
                className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-[#94A3B8] mb-1.5"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                <span>{t('tactical.liveStatsTitle')}</span>
                <span className="text-[#CBD5E1]">
                  {spec.scenarioCode} • {healthWord}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 mb-2">
                <div className="bg-[#0B1018] border border-[#1E293B] rounded px-2 py-1">
                  <div
                    className="text-[10.5px] text-[#94A3B8] whitespace-normal break-words leading-tight"
                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                    {t('tactical.maxHpLabel')}
                  </div>
                  <div
                    className="text-[13px] font-bold text-[#F8FAFC]"
                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                    {Math.ceil(hp)}/{maxHp}
                  </div>
                </div>
                <div className="bg-[#0B1018] border border-[#1E293B] rounded px-2 py-1">
                  <div
                    className="text-[10.5px] text-[#94A3B8] whitespace-normal break-words leading-tight"
                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                    {t('tactical.firearmLabel')}
                  </div>
                  <div
                    className="text-[13px] font-bold text-[#F8FAFC]"
                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                    {firearmDeltaPct >= 0
                      ? `+${firearmDeltaPct}%`
                      : `${firearmDeltaPct}%`}
                  </div>
                </div>
                <div className="bg-[#0B1018] border border-[#1E293B] rounded px-2 py-1">
                  <div
                    className="text-[10.5px] text-[#94A3B8] whitespace-normal break-words leading-tight"
                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                    {t('tactical.herbHealLabel')}
                  </div>
                  <div
                    className="text-[13px] font-bold text-[#F8FAFC]"
                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                    {healDeltaPct > 0 ? `+${healDeltaPct}%` : 'BASE'}
                  </div>
                </div>
                <div className="bg-[#0B1018] border border-[#1E293B] rounded px-2 py-1">
                  <div
                    className="text-[10.5px] text-[#94A3B8] whitespace-normal break-words leading-tight"
                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                    {t('tactical.holstersLabel')}
                  </div>
                  <div
                    className="text-[13px] font-bold text-[#F8FAFC]"
                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                    {effectiveStats.unlockedHolsterSlots}/4
                  </div>
                </div>
                <div className="bg-[#0B1018] border border-[#1E293B] rounded px-2 py-1">
                  <div
                    className="text-[10.5px] text-[#94A3B8] whitespace-normal break-words leading-tight"
                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                    {flashlightLensCracked
                      ? t('tactical.crackedLabel')
                      : t('tactical.batteryLabel')}
                  </div>
                  <div
                    className={`text-[13px] font-bold ${
                      battRounded <= 0 ? 'text-[#EF4444]' : 'text-[#F8FAFC]'
                    }`}
                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                    {battRounded}%
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-[#1E293B]">
                {ownedKeyItems.map((kId) => {
                  const isKeySel =
                    selectedFocus.zone === 'gear' &&
                    selectedFocus.itemId === kId;
                  return (
                    <button
                      key={kId}
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setSelectedFocus({zone: 'gear', itemId: kId});
                      }}
                      style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                      className={`px-2 py-0.5 rounded bg-[#0B1018] border flex items-center gap-1.5 text-[11px] font-semibold transition-colors ${
                        isKeySel
                          ? 'border-[#22D3EE] text-[#22D3EE]'
                          : 'border-[#1E293B] text-[#E2E8F0] hover:border-[#334155]'
                      }`}>
                      <ProceduralItemIcon itemId={kId} size={14} />
                      <span>{getItemText(kId).shortName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT ZONE — FIELD BACKPACK & SHARED-RESOURCE CRAFTING MATRIX */}
          <div className="lg:col-span-6 flex flex-col min-h-0 h-full overflow-hidden">
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setRigSubTab('BACKPACK');
                  }}
                  style={{fontFamily: DESIGN_TOKENS.fonts.display}}
                  className={`min-h-[36px] px-3 py-1 rounded border text-[14px] font-bold tracking-wider transition-colors ${
                    rigSubTab === 'BACKPACK'
                      ? 'bg-[#22D3EE]/15 text-[#F8FAFC] border-[#22D3EE]'
                      : 'bg-[#0B1018] text-[#94A3B8] border-[#1E293B] hover:border-[#334155] hover:text-[#F8FAFC]'
                  }`}>
                  {t('tactical.backpackTab')} ({occupiedCount}/{inventory.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setCombineSourceSlot(null);
                    setRigSubTab('CRAFTING');
                  }}
                  style={{fontFamily: DESIGN_TOKENS.fonts.display}}
                  className={`min-h-[36px] px-3 py-1 rounded border text-[14px] font-bold tracking-wider transition-colors flex items-center gap-1 ${
                    rigSubTab === 'CRAFTING'
                      ? 'bg-[#22D3EE]/15 text-[#F8FAFC] border-[#22D3EE]'
                      : 'bg-[#0B1018] text-[#94A3B8] border-[#1E293B] hover:border-[#334155] hover:text-[#F8FAFC]'
                  }`}>
                  <span>{t('tactical.craftingTab')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setCombineSourceSlot(null);
                    setRigSubTab('COMMS_LOG');
                  }}
                  style={{fontFamily: DESIGN_TOKENS.fonts.display}}
                  className={`min-h-[36px] px-3 py-1 rounded border text-[14px] font-bold tracking-wider transition-colors flex items-center gap-1.5 ${
                    rigSubTab === 'COMMS_LOG'
                      ? 'bg-[#22D3EE]/15 text-[#F8FAFC] border-[#22D3EE]'
                      : 'bg-[#0B1018] text-[#94A3B8] border-[#1E293B] hover:border-[#334155] hover:text-[#F8FAFC]'
                  }`}>
                  <Activity size={13} />
                  <span>
                    {t('tactical.commsLogTab')} ({commsLog.length})
                  </span>
                </button>
                {upgrades.pouchCount > 0 && (
                  <span
                    className="hidden sm:inline px-2 py-0.5 rounded bg-[#0B1018] border border-[#1E293B] text-[11px] font-semibold text-[#94A3B8]"
                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                    +{upgrades.pouchCount * 2} POUCH
                  </span>
                )}
              </div>
              <span
                className="text-[11px] text-[#94A3B8]"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                {detoxBoostSec > 0 ? (
                  <span className="text-[#22D3EE] font-semibold">
                    DETOX SHIELD ({Math.ceil(detoxBoostSec)}s)
                  </span>
                ) : toxic ? (
                  <span className="text-[#EF4444] font-semibold">
                    STATUS: TOXIC
                  </span>
                ) : poisoned ? (
                  <span className="text-[#F59E0B] font-semibold">
                    STATUS: ACID
                  </span>
                ) : infected ? (
                  <span className="text-[#F59E0B] font-semibold">
                    STATUS: INFECTED
                  </span>
                ) : currentRoomId.startsWith('ext_') ? (
                  `DECOYS: ${decoys} • EXTRACTION ARENA`
                ) : (
                  `DECOYS: ${decoys} • PEDESTAL: ${statueSolved ? 3 : socketedEmblems.length}/3`
                )}
              </span>
            </div>

            {rigSubTab === 'COMMS_LOG' ? (
              <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
                <div
                  className="shrink-0 bg-[#0B1018] border border-[#1E293B] rounded px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  <span className="font-bold tracking-wider text-[#F8FAFC]">
                    {t('tactical.radioLogHeader')}
                  </span>
                  <span className="font-semibold text-[#94A3B8]">
                    {commsLog.length} / 12 {t('tactical.receivedSuffix')}
                  </span>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto dark-scroll touch-auto pr-0.5 space-y-2">
                  {commsLog.length === 0 ? (
                    <div className="rounded border border-[#1E293B] bg-[#0B1018] p-5 text-center text-[13px] text-[#94A3B8] leading-relaxed">
                      {t('tactical.noRadioYet')}
                    </div>
                  ) : (
                    commsLog.map((entry) => (
                      <div
                        key={entry.id}
                        className="rounded border border-[#1E293B] bg-[#0B1018] p-3 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span
                              className="px-2 py-0.5 rounded bg-[#06090F] border border-[#1E293B] text-[11px] font-bold tracking-wider text-[#94A3B8]"
                              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                              {entry.id}
                            </span>
                            <span
                              className="text-[15px] font-bold text-[#F8FAFC] whitespace-normal break-words leading-snug"
                              style={{fontFamily: DESIGN_TOKENS.fonts.display}}>
                              {sanitizeDialogueAndHudText(entry.title)} •{' '}
                              {sanitizeDialogueAndHudText(entry.zone)}
                            </span>
                          </div>

                          <span
                            className="px-2 py-0.5 rounded bg-[#06090F] border border-[#1E293B] text-[11px] font-semibold text-[#94A3B8] shrink-0"
                            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                            {sanitizeDialogueAndHudText(entry.facilityClock)}
                          </span>
                        </div>

                        <p className="text-[13px] text-[#E2E8F0] leading-relaxed bg-[#06090F] border border-[#1E293B] rounded p-2.5">
                          &ldquo;
                          {sanitizeDialogueAndHudText(entry.script)}
                          &rdquo;
                        </p>

                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <span
                            className="text-[11px] font-semibold tracking-wider text-[#94A3B8]"
                            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                            CHANNEL: 94.8 MHz • TIER 2 RADIO
                          </span>
                          {onReplayCommsEntry && (
                            <button
                              type="button"
                              onClick={() => {
                                gameAudio.playCrispClick();
                                onReplayCommsEntry(entry);
                                setStatusFeedback(
                                  sanitizeDialogueAndHudText(
                                    `REPLAYING ${entry.id} (${entry.facilityClock})`,
                                  ),
                                );
                              }}
                              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                              className="min-h-[38px] px-3 py-1 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 border border-[#22D3EE] text-[#06090F] font-bold text-[11px] tracking-wider flex items-center gap-1.5">
                              <Volume2 size={13} />
                              <span>{t('tactical.replayAudioBtn')}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {statusFeedback && (
                  <div className="shrink-0 bg-[#0B1018] border border-[#1E293B] rounded px-3 py-2 text-[13px] font-semibold text-[#22D3EE]">
                    &gt; {sanitizeDialogueAndHudText(statusFeedback)}
                  </div>
                )}
              </div>
            ) : rigSubTab === 'CRAFTING' ? (
              (() => {
                const inSafeRoom = Boolean(
                  (FACILITY_ROOMS[currentRoomId]?.isSafeRoom &&
                    currentRoomId !== 'b2_elevator') ||
                    isInDevSafeRoomAlcove(currentRoomId, playerX, playerY),
                );
                const matIds = [
                  'green_herb',
                  'blue_herb',
                  'chem_fluid',
                  'scrap_metal',
                ] as const;

                return (
                  <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
                    {/* 4 SHARED BASE INGREDIENTS SCARCITY STRIP */}
                    <div className="shrink-0 grid grid-cols-4 gap-2">
                      {matIds.map((mId) => {
                        const qty = countItemInSlots(inventory, mId);
                        const mLoc = getItemText(mId);
                        return (
                          <div
                            key={mId}
                            className="bg-[#0B1018] border border-[#1E293B] rounded px-2 py-1.5 flex items-center gap-2">
                            <ProceduralItemIcon itemId={mId} size={22} />
                            <div className="min-w-0 leading-tight">
                              <div
                                className="text-[11px] font-semibold truncate text-[#94A3B8]"
                                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                                {mLoc.shortName}
                              </div>
                              <div
                                className={`text-[13px] font-bold ${
                                  qty > 0 ? 'text-[#F8FAFC]' : 'text-[#64748B]'
                                }`}
                                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                                x{qty}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* LIVE SPEED & CHARACTER PASSIVE BANNER */}
                    <div
                      className="shrink-0 bg-[#0B1018] border border-[#1E293B] rounded px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                      style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                      <span className="font-semibold text-[#CBD5E1]">
                        {inSafeRoom
                          ? t('tactical.safeRoomWorkbenchBanner')
                          : t('tactical.liveCorridorAssemblyBanner')}
                      </span>
                      <span className="text-[#94A3B8] font-semibold">
                        {operativeId === 'vance'
                          ? 'MARCUS: 25% FASTER AMMO/SNARE • +2 9MM'
                          : 'ELENA: 25% FASTER MED/CRYO • +1 CELL'}
                      </span>
                    </div>

                    {/* 7 COMPETING FIELD RECIPES */}
                    <div className="flex-1 min-h-0 overflow-y-auto dark-scroll touch-auto pr-0.5 space-y-2">
                      {FIELD_CRAFT_RECIPES.map((recipe) => {
                        const craftable = canCraftFieldRecipe(recipe, inventory);
                        const liveDur = computeFieldCraftDuration(
                          recipe,
                          operativeId,
                          inSafeRoom,
                        );
                        const liveYield = getFieldCraftYield(
                          recipe,
                          operativeId,
                          difficulty,
                        );
                        const isFavored = recipe.favoredBy === operativeId;
                        const recLoc = getRecipeText(recipe.id);
                        const iconItemId: ItemId =
                          recipe.resultItemId === 'decoy_pair'
                            ? 'glass_bottle'
                            : recipe.resultItemId;

                        return (
                          <div
                            key={recipe.id}
                            className={`rounded border p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors bg-[#0B1018] ${
                              craftable
                                ? 'border-[#1E293B]'
                                : 'border-[#1E293B] opacity-75'
                            }`}>
                            <div className="flex items-start gap-2.5 min-w-0 flex-1">
                              <ProceduralItemIcon itemId={iconItemId} size={32} />
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span
                                    className="text-[15px] font-bold tracking-wide text-[#F8FAFC]"
                                    style={{fontFamily: DESIGN_TOKENS.fonts.display}}>
                                    {recLoc.name}
                                    {liveYield > 1 ? ` x${liveYield}` : ''}
                                  </span>
                                  <span
                                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                                    className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                                      craftable
                                        ? 'bg-[#22D3EE]/10 border-[#22D3EE] text-[#22D3EE]'
                                        : 'bg-[#06090F] border-[#1E293B] text-[#64748B]'
                                    }`}>
                                    {craftable
                                      ? t('tactical.readyBadge')
                                      : t('tactical.missingBadge')}
                                  </span>
                                  <span
                                    className="px-2 py-0.5 rounded bg-[#06090F] border border-[#1E293B] text-[11px] font-semibold text-[#94A3B8]"
                                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                                    {liveDur.toFixed(2).replace(/\.00$/, '')}s
                                    {inSafeRoom ? ' (2x)' : ''}
                                    {isFavored ? ' (-25%)' : ''}
                                  </span>
                                </div>
                                <div className="text-[13px] text-[#CBD5E1] leading-snug mt-0.5">
                                  {recLoc.effectSummary}
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                  {recipe.ingredients.map((req) => {
                                    const have = countItemInSlots(
                                      inventory,
                                      req.itemId,
                                    );
                                    const ok = have >= req.qty;
                                    return (
                                      <span
                                        key={req.itemId}
                                        style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                                        className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${
                                          ok
                                            ? 'bg-[#06090F] border-[#1E293B] text-[#E2E8F0]'
                                            : 'bg-[#06090F] border-[#1E293B] text-[#64748B]'
                                        }`}>
                                        {req.qty}x{' '}
                                        {getItemText(req.itemId).shortName} (
                                        {have}/{req.qty})
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={!craftable || !onStartFieldCraft}
                              onClick={() => {
                                if (!onStartFieldCraft) return;
                                const msg = onStartFieldCraft(recipe.id);
                                if (msg) setStatusFeedback(msg);
                              }}
                              style={{fontFamily: DESIGN_TOKENS.fonts.display}}
                              className="min-w-[88px] min-h-[40px] px-3 py-1.5 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 disabled:bg-[#0B1018] disabled:border disabled:border-[#1E293B] disabled:text-[#64748B] disabled:cursor-not-allowed text-[#06090F] font-bold text-[13px] tracking-wider shrink-0">
                              {t('tactical.craftBtn')}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {statusFeedback && (
                      <div className="shrink-0 bg-[#0B1018] border border-[#1E293B] rounded px-3 py-2 text-[13px] font-semibold text-[#22D3EE]">
                        &gt; {statusFeedback}
                      </div>
                    )}
                  </div>
                );
              })()
            ) : (
              <>
            {combineSourceSlot !== null && combineSrcSlot && (
              <div className="shrink-0 mb-2 px-3 py-1.5 rounded bg-[#0B1018] border border-[#22D3EE] text-[13px] text-[#E2E8F0] flex items-center justify-between gap-2">
                <span className="whitespace-normal break-words leading-snug">
                  <strong className="text-[#22D3EE]">SMART COMBINE:</strong>{' '}
                  Click any highlighted{' '}
                  <strong className="text-[#22D3EE]">COMPATIBLE</strong>{' '}
                  slot, Holster, or TAC-LIGHT for{' '}
                  <strong>{ITEM_REGISTRY[combineSrcSlot.itemId].name}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setCombineSourceSlot(null)}
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                  className="px-2.5 py-1 rounded bg-[#0B1018] border border-[#1E293B] hover:border-[#334155] text-[#E2E8F0] text-[11px] font-bold shrink-0">
                  CANCEL
                </button>
              </div>
            )}

            <div className="flex-1 min-h-0 overflow-y-auto dark-scroll pr-0.5 touch-auto grid grid-cols-3 sm:grid-cols-4 gap-2 content-start">
              {inventory.map((slot, idx) => {
                const isSelected =
                  selectedFocus.zone === 'backpack' &&
                  selectedFocus.index === idx;
                const isCombineSrc = combineSourceSlot === idx;
                const combinePreview = getBackpackCombinePreview(idx);
                const isCompatibleSlot = Boolean(combinePreview);
                const isInCombine = combineSourceSlot !== null;
                const isNewlyUnlocked =
                  pouchHighlightCount > 0 &&
                  idx >= inventory.length - pouchHighlightCount;
                const isOpLockedWeapon = Boolean(
                  slot &&
                    isWeaponItem(slot.itemId) &&
                    !canOperativeEquipWeapon(operativeId, slot.itemId),
                );

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (combineSourceSlot !== null) {
                        if (combineSourceSlot === idx) {
                          setCombineSourceSlot(null);
                          return;
                        }
                        if (!isCompatibleSlot) {
                          gameAudio.playErrorBuzz();
                          setStatusFeedback(
                            'Incompatible slot — select a highlighted COMPATIBLE slot, Holster, or TAC-LIGHT.',
                          );
                          return;
                        }
                        const msg = onCombineSlots(combineSourceSlot, idx);
                        setStatusFeedback(msg);
                        setCombineSourceSlot(null);
                        setSelectedFocus({zone: 'backpack', index: idx});
                      } else {
                        gameAudio.playCrispClick();
                        setSelectedFocus({zone: 'backpack', index: idx});
                        setStatusFeedback('');
                      }
                    }}
                    style={{
                      opacity:
                        isInCombine && !isCombineSrc && !isCompatibleSlot
                          ? 0.35
                          : 1,
                    }}
                    className={`min-h-[86px] rounded border transition-all flex items-center justify-center relative ${
                      isCombineSrc || isCompatibleSlot || isNewlyUnlocked || isSelected
                        ? 'border-[#22D3EE] bg-[#0B1018] shadow-[0_0_12px_rgba(34,211,238,0.2)]'
                        : 'border-[#1E293B] bg-[#0B1018] hover:border-[#334155]'
                    }`}>
                    {isCompatibleSlot && (
                      <span
                        className="absolute top-1 left-1 z-10 px-1.5 py-0.5 rounded bg-[#22D3EE] text-[#06090F] text-[11px] leading-none font-bold tracking-wider"
                        style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                        {t('tactical.compatibleTag')}
                      </span>
                    )}
                    {!isCompatibleSlot && isOpLockedWeapon && (
                      <span
                        className="absolute top-1 left-1 z-10 px-1.5 py-0.5 rounded bg-[#EF4444]/20 border border-[#EF4444] text-[#EF4444] text-[9.5px] leading-none font-bold tracking-wider"
                        style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                        {t('tactical.lockedTag')}
                      </span>
                    )}
                    {renderSlotItemIcon(slot)}
                    {combinePreview && (
                      <span
                        className="absolute bottom-1 inset-x-1 z-10 px-1.5 py-0.5 rounded bg-[#06090F]/95 border border-[#22D3EE] text-[#22D3EE] text-[11px] font-semibold whitespace-normal break-words leading-snug text-center"
                        style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                        {combinePreview}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* DEDICATED ERGONOMIC ACTION BAR DIRECTLY UNDERNEATH FIELD BACKPACK GRID */}
            <div className="shrink-0 mt-2 bg-[#0B1018] border border-[#1E293B] rounded px-2.5 py-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!canPrimaryUseOrEquip}
                onClick={() => {
                  setCombineSourceSlot(null);
                  if (
                    selectedFocus.zone === 'holster' &&
                    holsters[selectedFocus.index]
                  ) {
                    const hWep = holsters[selectedFocus.index]!;
                    if (!canOperativeEquipWeapon(operativeId, hWep)) {
                      gameAudio.playErrorBuzz();
                      setStatusFeedback(
                        `OPERATIVE-LOCKED: ${getItemText(hWep).name} cannot be equipped by ${OPERATIVE_SPECS[operativeId].name}.`,
                      );
                      return;
                    }
                    const msg = onSelectHolsterSlot(selectedFocus.index);
                    setStatusFeedback(msg);
                    return;
                  }
                  if (
                    selectedFocus.zone === 'backpack' &&
                    selectedBackpackSlot
                  ) {
                    if (isWeaponItem(selectedBackpackSlot.itemId)) {
                      if (
                        !canOperativeEquipWeapon(
                          operativeId,
                          selectedBackpackSlot.itemId,
                        )
                      ) {
                        gameAudio.playErrorBuzz();
                        setStatusFeedback(
                          `OPERATIVE-LOCKED: ${getItemText(selectedBackpackSlot.itemId).name} cannot be equipped by ${OPERATIVE_SPECS[operativeId].name}.`,
                        );
                        return;
                      }
                      const msg = onEquipBackpackWeapon(selectedFocus.index);
                      setStatusFeedback(msg);
                    } else if (
                      ITEM_REGISTRY[selectedBackpackSlot.itemId].usable
                    ) {
                      const isThrow = isThrowableItem(
                        selectedBackpackSlot.itemId,
                      );
                      const msg = onUseSlot(selectedFocus.index);
                      setStatusFeedback(msg);
                      if (isThrow) onClose();
                    }
                  }
                }}
                style={{fontFamily: DESIGN_TOKENS.fonts.display}}
                className="flex-1 min-w-[120px] min-h-[40px] px-3 py-1 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 border border-[#22D3EE] disabled:opacity-35 disabled:cursor-not-allowed text-[#06090F] font-bold text-[14px] tracking-wider transition-colors">
                {primaryActionLabel}
              </button>

              <button
                type="button"
                disabled={
                  combineSourceSlot === null &&
                  !(selectedFocus.zone === 'backpack' && selectedBackpackSlot)
                }
                onClick={() => {
                  if (combineSourceSlot !== null) {
                    gameAudio.playCrispClick();
                    setCombineSourceSlot(null);
                    setStatusFeedback('Smart Combine canceled.');
                    return;
                  }
                  if (
                    selectedFocus.zone === 'backpack' &&
                    selectedBackpackSlot
                  ) {
                    gameAudio.playCrispClick();
                    setCombineSourceSlot(selectedFocus.index);
                    setStatusFeedback(
                      'Smart Combine active: click any highlighted COMPATIBLE slot, On-Body Holster, or TAC-LIGHT!',
                    );
                  }
                }}
                style={{fontFamily: DESIGN_TOKENS.fonts.display}}
                className={`flex-1 min-w-[110px] min-h-[40px] px-3 py-1 rounded border font-bold text-[13px] tracking-wider transition-colors disabled:opacity-35 disabled:cursor-not-allowed ${
                  combineSourceSlot !== null
                    ? 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]'
                    : 'bg-[#0B1018] hover:border-[#334155] border-[#1E293B] text-[#E2E8F0]'
                }`}>
                {combineSourceSlot !== null
                  ? t('tactical.cancelCombineBtn')
                  : t('tactical.combineBtn')}
              </button>

              {selectedFocus.zone === 'holster' &&
                holsters[selectedFocus.index] === 'grenade_launcher' && (
                  <button
                    type="button"
                    onClick={() => {
                      const msg = onToggleLauncherAmmoMode();
                      setStatusFeedback(msg);
                    }}
                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                    className="min-h-[40px] px-3 py-1 rounded bg-[#0B1018] hover:border-[#334155] border border-[#1E293B] text-[#E2E8F0] font-semibold text-[11px] tracking-wider">
                    40MM: {launcherAmmoMode.toUpperCase()}
                  </button>
                )}

              <button
                type="button"
                disabled={!canDiscardOrUnequip}
                onClick={() => {
                  setCombineSourceSlot(null);
                  if (
                    selectedFocus.zone === 'holster' &&
                    holsters[selectedFocus.index]
                  ) {
                    const msg = onUnequipHolsterSlot(selectedFocus.index);
                    setStatusFeedback(msg);
                    return;
                  }
                  if (
                    selectedFocus.zone === 'backpack' &&
                    selectedBackpackSlot &&
                    ITEM_REGISTRY[selectedBackpackSlot.itemId].discardable
                  ) {
                    const droppedName =
                      ITEM_REGISTRY[selectedBackpackSlot.itemId].name;
                    onDiscardSlot(selectedFocus.index);
                    setStatusFeedback(`Discarded ${droppedName}.`);
                  }
                }}
                style={{fontFamily: DESIGN_TOKENS.fonts.display}}
                className="flex-1 min-w-[100px] min-h-[40px] px-3 py-1 rounded bg-[#0B1018] border border-[#1E293B] text-[#94A3B8] hover:border-[#EF4444] hover:text-[#EF4444] hover:bg-[#EF4444]/10 disabled:opacity-35 disabled:cursor-not-allowed font-bold text-[13px] tracking-wider transition-colors">
                {selectedFocus.zone === 'holster' &&
                holsters[selectedFocus.index]
                  ? t('tactical.unequipBtn')
                  : t('tactical.discardBtn')}
              </button>
            </div>

            <div className="shrink-0 bg-[#0B1018] border border-[#1E293B] rounded p-2.5 mt-2 min-h-[76px]">
              {inspectedMeta ? (
                <>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className="text-[15px] font-bold tracking-wider text-[#F8FAFC]"
                      style={{fontFamily: DESIGN_TOKENS.fonts.display}}>
                      {getItemText(inspectedMeta.id).name}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isWeaponItem(inspectedMeta.id) &&
                        !canOperativeEquipWeapon(
                          operativeId,
                          inspectedMeta.id,
                        ) && (
                          <span
                            className="text-[10px] uppercase px-2 py-0.5 rounded bg-[#EF4444]/15 border border-[#EF4444] text-[#EF4444] font-bold"
                            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                            OPERATIVE-LOCKED
                          </span>
                        )}
                      <span
                        className="text-[11px] uppercase px-2 py-0.5 rounded bg-[#06090F] border border-[#1E293B] text-[#94A3B8]"
                        style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                        {selectedFocus.zone === 'holster'
                          ? `${t('tactical.holsterTag')} [${selectedFocus.index + 1}]`
                          : selectedFocus.zone === 'gear'
                            ? t('tactical.bodyGearTag')
                            : inspectedMeta.category}
                      </span>
                    </div>
                  </div>
                  <p className="text-[13px] text-[#CBD5E1] leading-snug">
                    {inspectedMeta.id === 'save_disk' &&
                    !diffSpec.unlimitedManualSaves
                      ? `High coercivity magnetic CRT Save Tape (${diffSpec.totalSaveDisks} total on ${diffSpec.shortBadge} across Safe Rooms 1F 02, B1 03, and B2 03). Insert 1 tape into any Safe Room CRT Terminal to write a manual save.`
                      : getItemText(inspectedMeta.id).description}
                  </p>
                </>
              ) : (
                <p className="text-[13px] text-[#94A3B8] leading-snug">
                  Empty backpack compartment. Click any Holster, TAC-LIGHT, or
                  Backpack item to equip, reload via Smart Combine, or synthesize.
                </p>
              )}
              {statusFeedback && (
                <p className="mt-1 text-[13px] font-semibold text-[#22D3EE]">
                  &gt; {statusFeedback}
                </p>
              )}
            </div>
              </>
            )}
          </div>
        </div>
      </UnifiedTacticalModalShell>
    );
  }

  // ===========================================================================
  // 2. MULTI-FLOOR INTERACTIVE FACILITY MAP WITH 100% AUTO-FIT, ZOOM & PAN ([M])
  // ===========================================================================
  if (modal === 'MAP') {
    if (
      isExtractionMode ||
      Boolean(extractionRadarData) ||
      currentRoomId.startsWith('ext_')
    ) {
      const resolvedArenaId = resolveExtractionArenaId(
        extractionRadarData?.arenaId ?? extractionArenaId ?? currentRoomId,
      );
      const bp = getExtractionArenaBlueprint(resolvedArenaId);
      const extHeaderTitle = `PROTOCOL: EXTRACTION — ${bp.name.toUpperCase()}`;
      const extCrates = crates.filter(
        (c) => !c.broken && c.roomId === resolvedArenaId,
      );
      const livePx = extractionRadarData?.playerX ?? playerX;
      const livePy = extractionRadarData?.playerY ?? playerY;
      const liveAngle = extractionRadarData?.playerAngle ?? playerAngle;
      const markerDeg = (liveAngle * 180) / Math.PI;

      const pylons =
        extractionRadarData?.pylons ??
        extractionTimePylons ??
        bp.timePylons.map((p) => ({
          id: p.id,
          x: p.x,
          y: p.y,
          bonusSec: p.bonusSec,
          collected: false,
        }));
      const remainingPylons = pylons.filter((p) => !p.collected);

      const hazards =
        extractionRadarData?.hazards ??
        extractionInteractiveHazards ??
        bp.interactiveHazards.map((hz) => ({
          id: hz.id,
          x: hz.x,
          y: hz.y,
          cooldown: 0,
          activeTimer: 0,
          kind: hz.kind,
          hazardKind: hz.hazardKind,
          label: hz.label,
          radius: hz.radius,
        }));
      const readyHazardsCount = hazards.filter(
        (hz) => hz.cooldown <= 0 && hz.activeTimer <= 0,
      ).length;

      const enemyBlips =
        extractionRadarData?.enemies ??
        extractionEnemyBlips ??
        husks
          .filter((h) => h.roomId === resolvedArenaId && h.state !== 'DEAD')
          .map((h) => ({
            x: h.x,
            y: h.y,
            isBoss: h.variant === 'bio_warden' || Boolean(h.extWardenBoss),
            variant: h.variant,
          }));

      const beaconActive = Boolean(
        extractionRadarData?.beaconActive ?? extractionBeaconActive,
      );
      const relays = extractionRadarData?.relays ?? [];
      const dropPod = extractionRadarData?.dropPod ?? null;

      return (
        <UnifiedTacticalModalShell
          ariaLabel="Extraction Arena Tactical Blueprint"
          title="TACTICAL RIG"
          tabs={renderShellTabs()}
          clockWidget={renderLiveClockPill()}
          onClose={onClose}
          footerLeft={
            <div
              className="text-[12px] font-bold tracking-wider whitespace-nowrap"
              style={{fontFamily: DESIGN_TOKENS.fonts.display}}>
              <span className="text-[#F59E0B]">PROTOCOL: EXTRACTION — </span>
              <span className="text-[#F8FAFC]">{bp.name.toUpperCase()}</span>
            </div>
          }>
          <div className="flex-1 min-h-0 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
            <div className="lg:col-span-8 bg-[#06090F] border border-[#1E293B] rounded p-3 flex flex-col min-h-0 gap-2">
              <div
                className="flex items-center justify-between gap-2 text-[11px] font-bold"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                <span className="text-[#F59E0B] whitespace-nowrap">
                  {extHeaderTitle}
                </span>
                <span className="text-[#22D3EE] shrink-0">
                  {bp.width}×{bp.height}
                </span>
              </div>
              <div className="flex-1 min-h-0 rounded border border-[#1E293B] bg-[#04080E] p-2 flex items-center justify-center">
                <svg
                  viewBox={`-20 -20 ${bp.width + 40} ${bp.height + 40}`}
                  preserveAspectRatio="xMidYMid meet"
                  className="w-full h-full block">
                  <defs>
                    <pattern
                      id="extGridPattern"
                      width="100"
                      height="100"
                      patternUnits="userSpaceOnUse">
                      <path
                        d="M 100 0 L 0 0 0 100"
                        fill="none"
                        stroke="rgba(34, 211, 238, 0.08)"
                        strokeWidth="1.5"
                      />
                    </pattern>
                  </defs>

                  {/* Arena Floor (1600x1200) */}
                  <rect
                    x={0}
                    y={0}
                    width={bp.width}
                    height={bp.height}
                    fill="#080E18"
                    stroke="#22D3EE"
                    strokeWidth="6"
                  />
                  <rect
                    x={0}
                    y={0}
                    width={bp.width}
                    height={bp.height}
                    fill="url(#extGridPattern)"
                  />

                  {/* Cryo Core Zone Accent (Arena 03) */}
                  {bp.coreZone && (
                    <circle
                      cx={bp.coreZone.x}
                      cy={bp.coreZone.y}
                      r={bp.coreZone.radius}
                      fill="rgba(34, 211, 238, 0.05)"
                      stroke="rgba(34, 211, 238, 0.28)"
                      strokeDasharray="16 10"
                      strokeWidth="3"
                    />
                  )}

                  {/* Water Zones (subtle #22D3EE tint for B1 Flooded Hydro-Processing Bay) */}
                  {bp.waterZones.map((wz) => (
                    <rect
                      key={wz.id}
                      x={wz.x}
                      y={wz.y}
                      width={wz.w}
                      height={wz.h}
                      fill="rgba(34, 211, 238, 0.14)"
                      stroke="rgba(34, 211, 238, 0.42)"
                      strokeWidth="2.5"
                    />
                  ))}

                  {/* Dry Catwalk Bridges */}
                  {bp.catwalkBridges.map((cw) => (
                    <rect
                      key={cw.id}
                      x={cw.x}
                      y={cw.y}
                      width={cw.w}
                      height={cw.h}
                      fill="rgba(51, 65, 85, 0.42)"
                      stroke="#475569"
                      strokeWidth="2.5"
                    />
                  ))}

                  {/* Perimeter Walls & Elevated Central Core */}
                  {bp.walls.map((wall) => {
                    if (wall.kind === 'octagonal_corner' && wall.chamfer) {
                      const pts =
                        wall.chamfer === 'nw'
                          ? `${wall.x},${wall.y} ${wall.x + wall.w},${wall.y} ${wall.x},${wall.y + wall.h}`
                          : wall.chamfer === 'ne'
                            ? `${wall.x},${wall.y} ${wall.x + wall.w},${wall.y} ${wall.x + wall.w},${wall.y + wall.h}`
                            : wall.chamfer === 'sw'
                              ? `${wall.x},${wall.y} ${wall.x},${wall.y + wall.h} ${wall.x + wall.w},${wall.y + wall.h}`
                              : `${wall.x + wall.w},${wall.y} ${wall.x + wall.w},${wall.y + wall.h} ${wall.x},${wall.y + wall.h}`;
                      return (
                        <polygon
                          key={wall.id}
                          points={pts}
                          fill="#1E293B"
                          stroke="#64748B"
                          strokeWidth="3"
                        />
                      );
                    }
                    if (wall.kind === 'reactor_core') {
                      return (
                        <g key={wall.id}>
                          <rect
                            x={wall.x}
                            y={wall.y}
                            width={wall.w}
                            height={wall.h}
                            rx="14"
                            fill="#31152B"
                            stroke="#22D3EE"
                            strokeWidth="4"
                          />
                          <circle
                            cx={wall.x + wall.w * 0.5}
                            cy={wall.y + wall.h * 0.5}
                            r={46}
                            fill="rgba(34, 211, 238, 0.16)"
                            stroke="#EF4444"
                            strokeWidth="3"
                          />
                        </g>
                      );
                    }
                    return (
                      <rect
                        key={wall.id}
                        x={wall.x}
                        y={wall.y}
                        width={wall.w}
                        height={wall.h}
                        fill="#1E293B"
                        stroke="#64748B"
                        strokeWidth="3"
                      />
                    );
                  })}

                  {/* Internal Cover Obstacles */}
                  {bp.coverObstacles.map((cov) => (
                    <rect
                      key={cov.id}
                      x={cov.x}
                      y={cov.y}
                      width={cov.w}
                      height={cov.h}
                      fill="#151E2E"
                      stroke="#475569"
                      strokeWidth="2.5"
                    />
                  ))}

                  {/* Intact Supply Crates */}
                  {extCrates.map((cr) => (
                    <rect
                      key={cr.id}
                      x={cr.x}
                      y={cr.y}
                      width={cr.w}
                      height={cr.h}
                      fill="#78350F"
                      stroke="#F59E0B"
                      strokeWidth="2.5"
                    />
                  ))}

                  {/* Spawn Gates along Perimeter */}
                  {bp.spawnGates.map((gt) => (
                    <g key={gt.id}>
                      <rect
                        x={gt.edge === 'N' || gt.edge === 'S' ? gt.x - 48 : gt.x - 12}
                        y={gt.edge === 'N' || gt.edge === 'S' ? gt.y - 12 : gt.y - 48}
                        width={gt.edge === 'N' || gt.edge === 'S' ? 96 : 24}
                        height={gt.edge === 'N' || gt.edge === 'S' ? 24 : 96}
                        rx="4"
                        fill="rgba(239, 68, 68, 0.25)"
                        stroke="#EF4444"
                        strokeWidth="3"
                      />
                      <text
                        x={gt.x}
                        y={gt.y + 6}
                        textAnchor="middle"
                        fill="#FCA5A5"
                        fontSize="16"
                        fontWeight="bold"
                        fontFamily="monospace">
                        {gt.edge}
                      </text>
                    </g>
                  ))}

                  {/* Extraction Flare Zone */}
                  <g>
                    <circle
                      cx={bp.extractionZone.x}
                      cy={bp.extractionZone.y}
                      r={bp.extractionZone.radius}
                      fill={
                        beaconActive
                          ? 'rgba(16, 185, 129, 0.24)'
                          : 'rgba(34, 211, 238, 0.05)'
                      }
                      stroke={beaconActive ? '#22D3EE' : 'rgba(34, 211, 238, 0.5)'}
                      strokeWidth={beaconActive ? 5 : 3}
                      strokeDasharray={beaconActive ? undefined : '12 8'}
                    />
                    {beaconActive && (
                      <circle
                        cx={bp.extractionZone.x}
                        cy={bp.extractionZone.y}
                        r={bp.extractionZone.radius + 14}
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="2.5"
                      />
                    )}
                    <text
                      x={bp.extractionZone.x}
                      y={bp.extractionZone.y + bp.extractionZone.radius + 26}
                      textAnchor="middle"
                      fill={beaconActive ? '#6EE7B7' : '#94A3B8'}
                      fontSize="18"
                      fontWeight="bold"
                      fontFamily="monospace">
                      {beaconActive ? 'FLARE ACTIVE' : 'EXTRACTION ZONE'}
                    </text>
                  </g>

                  {/* Aegis Drop Pod (if active) */}
                  {(dropPod?.active && !dropPod.collected) ||
                  extractionDropPodInfo ? (
                    <g
                      transform={`translate(${dropPod?.x ?? bp.dropPodLanding.x}, ${dropPod?.y ?? bp.dropPodLanding.y})`}>
                      <rect
                        x={-22}
                        y={-22}
                        width={44}
                        height={44}
                        rx="6"
                        fill="rgba(245, 158, 11, 0.28)"
                        stroke="#F59E0B"
                        strokeWidth="3.5"
                      />
                      <text
                        x={0}
                        y={6}
                        textAnchor="middle"
                        fill="#F8FAFC"
                        fontSize="16"
                        fontWeight="bold"
                        fontFamily="monospace">
                        POD
                      </text>
                    </g>
                  ) : null}

                  {/* Wave 2 Security Relay Beacons */}
                  {relays.map((rl) => (
                    <g
                      key={rl.id}
                      transform={`translate(${rl.x}, ${rl.y})`}>
                      <circle
                        r={rl.radius}
                        fill={
                          rl.synced
                            ? 'rgba(34, 211, 238, 0.16)'
                            : 'rgba(245, 158, 11, 0.12)'
                        }
                        stroke={rl.synced ? '#22D3EE' : '#F59E0B'}
                        strokeDasharray="10 6"
                        strokeWidth="3"
                      />
                      <rect
                        x={-16}
                        y={-16}
                        width={32}
                        height={32}
                        rx="4"
                        fill={rl.synced ? '#22D3EE' : '#F59E0B'}
                        stroke="#06090F"
                        strokeWidth="3"
                      />
                    </g>
                  ))}

                  {/* Remaining Time Pylons (Clinical Cyan #22D3EE Diamonds) */}
                  {remainingPylons.map((py, idx) => (
                    <g
                      key={py.id ?? `pylon_${idx}`}
                      transform={`translate(${py.x}, ${py.y})`}>
                      <polygon
                        points="0,-24 24,0 0,24 -24,0"
                        fill="#22D3EE"
                        stroke="#F8FAFC"
                        strokeWidth="3"
                      />
                      <text
                        x={0}
                        y={42}
                        textAnchor="middle"
                        fill="#22D3EE"
                        fontSize="18"
                        fontWeight="bold"
                        fontFamily="monospace">
                        +{py.bonusSec ?? 15}s
                      </text>
                    </g>
                  ))}

                  {/* Interactive Hazards (Hazard Amber #F59E0B Ready vs Cooling Down) */}
                  {hazards.map((hz, idx) => {
                    const isCooling = hz.cooldown > 0 && hz.activeTimer <= 0;
                    const isActiveHz = hz.activeTimer > 0;
                    return (
                      <g
                        key={hz.id ?? `hz_${idx}`}
                        transform={`translate(${hz.x}, ${hz.y})`}>
                        <polygon
                          points="0,-22 21,16 -21,16"
                          fill={
                            isCooling
                              ? 'rgba(245, 158, 11, 0.22)'
                              : '#F59E0B'
                          }
                          stroke={
                            isActiveHz
                              ? '#22D3EE'
                              : isCooling
                                ? '#F59E0B'
                                : '#06090F'
                          }
                          strokeDasharray={isCooling ? '6 4' : undefined}
                          strokeWidth="3.5"
                        />
                        {isCooling && (
                          <text
                            x={0}
                            y={38}
                            textAnchor="middle"
                            fill="#F59E0B"
                            fontSize="16"
                            fontWeight="bold"
                            fontFamily="monospace">
                            {Math.ceil(hz.cooldown)}s
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {/* Hostile Enemy Blips (Bio-Crimson #EF4444 Dots) */}
                  {enemyBlips.map((en, idx) => (
                    <circle
                      key={`ext_en_${idx}`}
                      cx={en.x}
                      cy={en.y}
                      r={en.isBoss ? 22 : 14}
                      fill="#EF4444"
                      stroke={en.isBoss ? '#F59E0B' : '#06090F'}
                      strokeWidth={en.isBoss ? 4 : 2.5}
                    />
                  ))}

                  {/* Player Directional Arrow (#F8FAFC / #22D3EE) */}
                  <g
                    transform={`translate(${livePx}, ${livePy}) rotate(${markerDeg})`}>
                    <circle
                      r="28"
                      fill="rgba(34, 211, 238, 0.22)"
                      stroke="#22D3EE"
                      strokeWidth="3"
                    />
                    <polygon
                      points="24,0 -15,-13 -7,0 -15,13"
                      fill="#F8FAFC"
                      stroke="#22D3EE"
                      strokeWidth="2.5"
                    />
                  </g>
                </svg>
              </div>
            </div>

            <div className="lg:col-span-4 bg-[#0B1018] border border-[#1E293B] rounded p-3 flex flex-col justify-between gap-3 overflow-y-auto dark-scroll">
              <div className="space-y-2.5">
                <div
                  className="text-[11px] font-bold tracking-widest text-[#F59E0B]"
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  {bp.floorLabel}
                </div>
                <h3
                  className="text-[15px] font-bold text-[#F8FAFC] leading-snug"
                  style={{fontFamily: DESIGN_TOKENS.fonts.display}}>
                  {extHeaderTitle}
                </h3>
                <div className="space-y-2 border-t border-[#1E293B] pt-2.5 text-[13px] text-[#CBD5E1]">
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">OPERATIVE</span>
                    <span className="font-bold text-[#22D3EE]">
                      {getOperativeText(operativeId).shortName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">ACTIVE HOSTILES</span>
                    <span className="font-bold text-[#EF4444]">
                      {enemyBlips.length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">TIME PYLONS LEFT</span>
                    <span className="font-bold text-[#22D3EE]">
                      {remainingPylons.length} / {pylons.length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">ARENA HAZARDS</span>
                    <span className="font-bold text-[#F59E0B]">
                      {readyHazardsCount} / {hazards.length} READY
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">EXTRACTION FLARE</span>
                    <span
                      className={`font-bold ${
                        beaconActive ? 'text-[#22D3EE]' : 'text-[#94A3B8]'
                      }`}>
                      {beaconActive ? 'ACTIVE' : 'STANDBY'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">SUPPLY CRATES</span>
                    <span className="font-bold text-[#F59E0B]">
                      {extCrates.length} INTACT
                    </span>
                  </div>
                </div>

                {/* Tactical Legend */}
                <div
                  className="border-t border-[#1E293B] pt-2.5 space-y-1.5 text-[11px]"
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  <div className="font-bold text-[#94A3B8] tracking-wider">
                    RADAR KEY
                  </div>
                  <div className="flex items-center gap-2 text-[#CBD5E1]">
                    <span className="w-2.5 h-2.5 rotate-45 bg-[#22D3EE] border border-[#F8FAFC] inline-block shrink-0" />
                    <span>TIME PYLON (+15s / +30s)</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#CBD5E1]">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#F59E0B] inline-block shrink-0" />
                    <span>{bp.hazardName.toUpperCase()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#CBD5E1]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] inline-block shrink-0" />
                    <span>HOSTILE BIO-CONTACT</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#CBD5E1]">
                    <span className="w-2.5 h-2.5 rounded-full border-2 border-[#22D3EE] inline-block shrink-0" />
                    <span>EXTRACTION FLARE ZONE</span>
                  </div>
                </div>
              </div>
              <p className="text-[12.5px] text-[#94A3B8] border-t border-[#1E293B] pt-2.5 leading-relaxed">
                {bp.hazardSummary}
              </p>
            </div>
          </div>
        </UnifiedTacticalModalShell>
      );
    }

    if (isDevSandboxRoom(currentRoomId)) {
      const activeDevDef = FACILITY_ROOMS[currentRoomId];
      const markerDeg = (playerAngle * 180) / Math.PI;
      const isSector87Open = Boolean(
        sector87Unlocked || currentRoomId === 'dev_87',
      );
      const isInsideDev87 = currentRoomId === 'dev_87';
      const clampedRelays = clamp(activatedRelaysCount, 0, 3);
      const clusterBoxes: Record<
        'dev_sandbox' | 'dev_range' | 'dev_arena' | 'dev_stage' | 'dev_87',
        {
          code: string;
          name: string;
          purpose: string;
          x: number;
          y: number;
          w: number;
          h: number;
        }
      > = {
        dev_sandbox: {
          code: 'DEV-01',
          name: 'CENTRAL HUB',
          purpose: 'Optics Tiers T01 to T05, NW Safe Alcove, SW Darkness Lab & Status Pads',
          x: 320,
          y: 170,
          w: 280,
          h: 170,
        },
        dev_range: {
          code: 'DEV-02',
          name: 'FIRING RANGE',
          purpose: '6 Weapon Pedestals, Unlimited Ammo, Target Lanes & Ricochet Plates',
          x: 24,
          y: 170,
          w: 236,
          h: 170,
        },
        dev_arena: {
          code: 'DEV-03',
          name: 'CONTAINMENT ARENA',
          purpose: 'Archetype Spawners, 6-Enemy Squad, 1F/B1/B2 Acoustic Strips & Stealth',
          x: 660,
          y: 170,
          w: 236,
          h: 170,
        },
        dev_stage: {
          code: 'DEV-04',
          name: 'ARCHIVE STAGE',
          purpose: '5 Cast Pedestals, MrLuke1618 Cameo, VOX Consoles & 12 Endings',
          x: 320,
          y: 396,
          w: 280,
          h: 144,
        },
        dev_87: {
          code: 'DEV-87',
          name: 'SECTOR-87: DISCO STAGE',
          purpose: '19.87 MHz Protocol Active • DJ Booth & 8-Dancer Synth Floor',
          x: 330,
          y: 24,
          w: 260,
          h: 90,
        },
      };
      const clusterRoomOrder: (
        | 'dev_sandbox'
        | 'dev_range'
        | 'dev_arena'
        | 'dev_stage'
      )[] = ['dev_sandbox', 'dev_range', 'dev_arena', 'dev_stage'];
      const activeBox =
        clusterBoxes[currentRoomId as keyof typeof clusterBoxes] ??
        clusterBoxes.dev_sandbox;
      const livePx =
        activeBox.x +
        clamp(playerX / Math.max(1, activeDevDef.width), 0.1, 0.9) *
          activeBox.w;
      const livePy =
        activeBox.y +
        clamp(playerY / Math.max(1, activeDevDef.height), 0.14, 0.86) *
          activeBox.h;

      const hubScaleX =
        clusterBoxes.dev_sandbox.w / FACILITY_ROOMS.dev_sandbox.width;
      const hubScaleY =
        clusterBoxes.dev_sandbox.h / FACILITY_ROOMS.dev_sandbox.height;
      const rangeScaleX =
        clusterBoxes.dev_range.w / FACILITY_ROOMS.dev_range.width;
      const rangeScaleY =
        clusterBoxes.dev_range.h / FACILITY_ROOMS.dev_range.height;
      const arenaScaleX =
        clusterBoxes.dev_arena.w / FACILITY_ROOMS.dev_arena.width;
      const arenaScaleY =
        clusterBoxes.dev_arena.h / FACILITY_ROOMS.dev_arena.height;
      const stageScaleX =
        clusterBoxes.dev_stage.w / FACILITY_ROOMS.dev_stage.width;
      const stageScaleY =
        clusterBoxes.dev_stage.h / FACILITY_ROOMS.dev_stage.height;

      return (
        <UnifiedTacticalModalShell
          ariaLabel="DEV Sandbox 4 Room Cluster Map"
          title="TACTICAL RIG"
          tabs={renderShellTabs()}
          clockWidget={renderLiveClockPill()}
          onClose={onClose}
          footerLeft={
            <div className="text-[12px] text-[#CBD5E1] truncate">
              <strong className="text-[#22D3EE]">
                {activeDevDef.code} • {activeDevDef.name}
              </strong>{' '}
              • 4-ROOM SANDBOX CLUSTER
            </div>
          }>
          <div className="flex-1 min-h-0 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
            <div className="lg:col-span-8 bg-[#06090F] border border-[#1E293B] rounded p-3 flex flex-col min-h-0 gap-2 overflow-hidden">
              <div
                className="flex items-center justify-between text-[11px] font-bold shrink-0"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                <span className="text-[#22D3EE]">
                  AEGIS QA SANDBOX • 4-ROOM CLUSTER BLUEPRINT
                </span>
                <span className="text-[#F59E0B]">
                  ACTIVE: {activeDevDef.code} • {activeDevDef.name}
                </span>
              </div>
              <div className="flex-1 min-h-0 rounded border border-[#1E293B] bg-[#04080E] p-2 flex items-center justify-center overflow-hidden">
                <svg
                  viewBox="0 0 920 560"
                  preserveAspectRatio="xMidYMid meet"
                  className="w-full h-full block">
                  {/* Interconnecting Doorway Corridors */}
                  <g strokeLinecap="round">
                    {/* DEV-01 <-> SECTOR-87 (North Chamber) */}
                    <line
                      x1={460}
                      y1={114}
                      x2={460}
                      y2={170}
                      stroke={isSector87Open ? '#22D3EE' : '#EF4444'}
                      strokeWidth={isSector87Open ? '8' : '6'}
                      strokeDasharray={isSector87Open ? undefined : '6 4'}
                    />
                    {/* DEV-02 <-> DEV-01 */}
                    <line
                      x1={260}
                      y1={255}
                      x2={320}
                      y2={255}
                      stroke="#22D3EE"
                      strokeWidth="8"
                    />
                    {/* DEV-01 <-> DEV-03 */}
                    <line
                      x1={600}
                      y1={255}
                      x2={660}
                      y2={255}
                      stroke="#22D3EE"
                      strokeWidth="8"
                    />
                    {/* DEV-01 <-> DEV-04 */}
                    <line
                      x1={460}
                      y1={340}
                      x2={460}
                      y2={396}
                      stroke="#22D3EE"
                      strokeWidth="8"
                    />
                  </g>

                  {/* SECTOR-87: DISCO STAGE (North Chamber of DEV-01) */}
                  <g>
                    <rect
                      x={330}
                      y={24}
                      width={260}
                      height={90}
                      rx="6"
                      fill={
                        isInsideDev87
                          ? 'rgba(34, 211, 238, 0.18)'
                          : isSector87Open
                            ? 'rgba(245, 158, 11, 0.14)'
                            : 'rgba(239, 68, 68, 0.1)'
                      }
                      stroke={
                        isInsideDev87
                          ? '#22D3EE'
                          : isSector87Open
                            ? '#F59E0B'
                            : '#EF4444'
                      }
                      strokeWidth={isInsideDev87 ? 3.5 : isSector87Open ? 2.5 : 2}
                      strokeDasharray={isSector87Open ? undefined : '7 4'}
                    />
                    <text
                      x={342}
                      y={42}
                      textAnchor="start"
                      fill={
                        isInsideDev87
                          ? '#22D3EE'
                          : isSector87Open
                            ? '#F59E0B'
                            : '#FCA5A5'
                      }
                      fontSize="11"
                      fontWeight="bold"
                      fontFamily="monospace">
                      DEV-87
                    </text>
                    {isInsideDev87 && (
                      <text
                        x={578}
                        y={42}
                        textAnchor="end"
                        fill="#22D3EE"
                        fontSize="9.5"
                        fontWeight="bold"
                        fontFamily="monospace">
                        ● ACTIVE
                      </text>
                    )}
                    <text
                      x={460}
                      y={67}
                      textAnchor="middle"
                      fill={isSector87Open ? '#F8FAFC' : '#FCA5A5'}
                      fontSize="12"
                      fontWeight="bold"
                      fontFamily="monospace">
                      SECTOR-87: DISCO STAGE
                    </text>
                    <text
                      x={460}
                      y={92}
                      textAnchor="middle"
                      fill={
                        isInsideDev87
                          ? '#22D3EE'
                          : isSector87Open
                            ? '#F59E0B'
                            : '#EF4444'
                      }
                      fontSize="9.8"
                      fontWeight="bold"
                      fontFamily="monospace">
                      {isSector87Open
                        ? 'UNLOCKED'
                        : `LOCKED (RELAYS ${clampedRelays}/3 • 19.87 MHz)`}
                    </text>
                    <rect
                      x={isSector87Open ? 426 : 434}
                      y={133}
                      width={isSector87Open ? 68 : 52}
                      height={16}
                      rx="3"
                      fill="#06090F"
                      stroke={isSector87Open ? '#22D3EE' : '#EF4444'}
                      strokeWidth="1.2"
                    />
                    <text
                      x={460}
                      y={144}
                      textAnchor="middle"
                      fill={isSector87Open ? '#22D3EE' : '#EF4444'}
                      fontSize="8.5"
                      fontWeight="bold"
                      fontFamily="monospace">
                      {isSector87Open ? 'UNLOCKED' : 'LOCKED'}
                    </text>
                  </g>

                  {/* 4 Interconnected Sandbox Rooms */}
                  {clusterRoomOrder.map((rId) => {
                    const box = clusterBoxes[rId];
                    const isAct = currentRoomId === rId;
                    return (
                      <g key={rId}>
                        <rect
                          x={box.x}
                          y={box.y}
                          width={box.w}
                          height={box.h}
                          rx="6"
                          fill={
                            isAct
                              ? 'rgba(34, 211, 238, 0.14)'
                              : 'rgba(12, 18, 28, 0.72)'
                          }
                          stroke={isAct ? '#22D3EE' : '#334155'}
                          strokeWidth={isAct ? 3.5 : 2}
                        />
                        <text
                          x={box.x + 12}
                          y={box.y + 20}
                          textAnchor="start"
                          fill={isAct ? '#22D3EE' : '#94A3B8'}
                          fontSize="12"
                          fontWeight="bold"
                          fontFamily="monospace">
                          {box.code}
                        </text>
                        {isAct && (
                          <text
                            x={box.x + box.w - 10}
                            y={box.y + 20}
                            textAnchor="end"
                            fill="#22D3EE"
                            fontSize="9.5"
                            fontWeight="bold"
                            fontFamily="monospace">
                            ● ACTIVE
                          </text>
                        )}
                        <text
                          x={box.x + box.w * 0.5}
                          y={box.y + box.h - 12}
                          textAnchor="middle"
                          fill={isAct ? '#F8FAFC' : '#CBD5E1'}
                          fontSize="11"
                          fontWeight="bold"
                          fontFamily="monospace">
                          {box.name}
                        </text>
                      </g>
                    );
                  })}

                  {/* DEV-01 Internal Details: NW Safe Alcove, SW Darkness Alcove, Optics Plinths */}
                  <rect
                    x={clusterBoxes.dev_sandbox.x + DEV_SAFE_ALCOVE_BOUNDS.x * hubScaleX}
                    y={clusterBoxes.dev_sandbox.y + DEV_SAFE_ALCOVE_BOUNDS.y * hubScaleY}
                    width={DEV_SAFE_ALCOVE_BOUNDS.w * hubScaleX}
                    height={DEV_SAFE_ALCOVE_BOUNDS.h * hubScaleY}
                    fill="rgba(13, 52, 48, 0.52)"
                    stroke="#22D3EE"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                  <rect
                    x={clusterBoxes.dev_sandbox.x + DEV_DARKNESS_ALCOVE_BOUNDS.x * hubScaleX}
                    y={clusterBoxes.dev_sandbox.y + DEV_DARKNESS_ALCOVE_BOUNDS.y * hubScaleY}
                    width={DEV_DARKNESS_ALCOVE_BOUNDS.w * hubScaleX}
                    height={DEV_DARKNESS_ALCOVE_BOUNDS.h * hubScaleY}
                    fill="rgba(4, 6, 12, 0.85)"
                    stroke="#64748B"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                  {DEV_OPTICS_TIER_PLINTHS.map((pl) => (
                    <circle
                      key={pl.id}
                      cx={clusterBoxes.dev_sandbox.x + pl.x * hubScaleX}
                      cy={clusterBoxes.dev_sandbox.y + pl.y * hubScaleY}
                      r={3.5}
                      fill={pl.color}
                    />
                  ))}

                  {/* DEV-02 Internal Details: Firing Lanes */}
                  {DEV_RANGE_LANES.map((ln) => (
                    <g key={ln.id}>
                      <line
                        x1={clusterBoxes.dev_range.x + ln.x * rangeScaleX}
                        y1={clusterBoxes.dev_range.y + ln.y * rangeScaleY}
                        x2={clusterBoxes.dev_range.x + 832 * rangeScaleX}
                        y2={clusterBoxes.dev_range.y + ln.y * rangeScaleY}
                        stroke={ln.color}
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                      />
                      <circle
                        cx={clusterBoxes.dev_range.x + ln.x * rangeScaleX}
                        cy={clusterBoxes.dev_range.y + ln.y * rangeScaleY}
                        r={4.5}
                        fill={ln.color}
                      />
                    </g>
                  ))}

                  {/* DEV-03 Internal Details: Combat Pit & Acoustic Strips */}
                  <rect
                    x={clusterBoxes.dev_arena.x + DEV_COMBAT_PIT_BOUNDS.x * arenaScaleX}
                    y={clusterBoxes.dev_arena.y + DEV_COMBAT_PIT_BOUNDS.y * arenaScaleY}
                    width={DEV_COMBAT_PIT_BOUNDS.w * arenaScaleX}
                    height={DEV_COMBAT_PIT_BOUNDS.h * arenaScaleY}
                    fill="rgba(239, 68, 68, 0.1)"
                    stroke="#EF4444"
                    strokeDasharray="5 3"
                    strokeWidth="1.4"
                  />
                  <circle
                    cx={clusterBoxes.dev_arena.x + DEV_EAST_SPAWN_PAD.x * arenaScaleX}
                    cy={clusterBoxes.dev_arena.y + DEV_EAST_SPAWN_PAD.y * arenaScaleY}
                    r={7}
                    fill="rgba(239, 68, 68, 0.28)"
                    stroke="#EF4444"
                    strokeWidth="1.4"
                  />
                  {DEV_ACOUSTIC_STRIPS.map((st) => (
                    <rect
                      key={st.id}
                      x={clusterBoxes.dev_arena.x + st.x * arenaScaleX}
                      y={clusterBoxes.dev_arena.y + st.y * arenaScaleY}
                      width={st.w * arenaScaleX}
                      height={st.h * arenaScaleY}
                      fill="rgba(15, 23, 42, 0.72)"
                      stroke={st.accent}
                      strokeWidth="1.1"
                    />
                  ))}

                  {/* DEV-04 Internal Details: Cast Pedestals & MrLuke1618 */}
                  {DEV_BAY3_CAST_SHOWCASE.map((ped) => (
                    <circle
                      key={ped.castId}
                      cx={clusterBoxes.dev_stage.x + ped.x * stageScaleX}
                      cy={clusterBoxes.dev_stage.y + ped.y * stageScaleY}
                      r={4.8}
                      fill="#0C121C"
                      stroke={ped.accentColor}
                      strokeWidth="1.6"
                    />
                  ))}
                  <circle
                    cx={clusterBoxes.dev_stage.x + DEV_MRLUKE_CAMEO_POS.x * stageScaleX}
                    cy={clusterBoxes.dev_stage.y + DEV_MRLUKE_CAMEO_POS.y * stageScaleY}
                    r={5.2}
                    fill="#22D3EE"
                  />

                  {/* Live Player Directional Marker inside Active Room */}
                  <g
                    transform={`translate(${livePx}, ${livePy}) rotate(${markerDeg})`}>
                    <circle
                      r="11"
                      fill="rgba(255, 243, 176, 0.22)"
                      stroke="#FFF3B0"
                      strokeWidth="1.5"
                    />
                    <polygon
                      points="9,0 -6,-5 -3,0 -6,5"
                      fill="#FFF3B0"
                      stroke="#06090F"
                      strokeWidth="1.2"
                    />
                  </g>
                </svg>
              </div>
            </div>

            <div className="lg:col-span-4 bg-[#0B1018] border border-[#1E293B] rounded p-3 flex flex-col justify-between gap-2 overflow-hidden">
              <div className="space-y-1.5">
                <div
                  className="text-[11px] font-bold tracking-widest text-[#22D3EE]"
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  DEV SANDBOX • 4-ROOM CLUSTER
                </div>

                {clusterRoomOrder.map((rId) => {
                  const box = clusterBoxes[rId];
                  const isAct = currentRoomId === rId;
                  return (
                    <div
                      key={rId}
                      className={`px-2.5 py-2 rounded border ${
                        isAct
                          ? 'bg-[#22D3EE]/12 border-[#22D3EE]'
                          : 'bg-[#06090F] border-[#1E293B]'
                      }`}>
                      <div
                        className="flex items-center justify-between gap-2 text-[11px] font-bold"
                        style={{
                          fontFamily: DESIGN_TOKENS.fonts.telemetry,
                          color: isAct ? '#22D3EE' : '#F8FAFC',
                        }}>
                        <span>
                          {box.code} • {box.name}
                        </span>
                        {isAct && <span className="text-[#22D3EE]">ACTIVE</span>}
                      </div>
                      <div className="text-[11px] text-[#94A3B8] mt-0.5 leading-snug">
                        {box.purpose}
                      </div>
                    </div>
                  );
                })}

                <div
                  className={`px-2.5 py-2 rounded border bg-[#06090F] ${
                    isInsideDev87
                      ? 'border-[#22D3EE] bg-[#22D3EE]/12'
                      : isSector87Open
                        ? 'border-[#F59E0B]/70'
                        : 'border-[#EF4444]/60'
                  }`}>
                  <div
                    className="flex items-center justify-between gap-2 text-[11px] font-bold"
                    style={{
                      fontFamily: DESIGN_TOKENS.fonts.telemetry,
                      color: isInsideDev87
                        ? '#22D3EE'
                        : isSector87Open
                          ? '#F59E0B'
                          : '#EF4444',
                    }}>
                    <span>SECTOR-87: DISCO STAGE</span>
                    <span>
                      {isInsideDev87
                        ? 'ACTIVE'
                        : isSector87Open
                          ? 'UNLOCKED'
                          : `RELAYS ${clampedRelays}/3`}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#94A3B8] mt-0.5 leading-snug">
                    {isSector87Open
                      ? 'UNLOCKED • 19.87 MHz Synth Stage North of DEV-01'
                      : `LOCKED (RELAYS ${clampedRelays}/3 • 19.87 MHz)`}
                  </div>
                </div>
              </div>

              <div
                className="text-[10.5px] text-[#94A3B8] border-t border-[#1E293B] pt-2 flex items-center justify-between gap-2"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#22D3EE] inline-block" />
                  <span>WALK DOORS OR USE [F1] JUMP</span>
                </span>
                <span className="text-[#FFF3B0]">LIVE POS</span>
              </div>
            </div>
          </div>
        </UnifiedTacticalModalShell>
      );
    }

    const livePlayerFloor = getRoomFloor(currentRoomId);
    const floorRooms = ROOMS_BY_FLOOR[mapFloor];
    const inspectedRoomId =
      selectedMapRoom && getRoomFloor(selectedMapRoom) === mapFloor
        ? selectedMapRoom
        : floorRooms.includes(currentRoomId)
          ? currentRoomId
          : floorRooms[0];
    const inspectedRoomDef = FACILITY_ROOMS[inspectedRoomId];
    const isInspectedVisited = visitedRooms.includes(inspectedRoomId);

    const getRoomStats = (rId: RoomId) => {
      const loosePickups = pickups.filter(
        (p) => !p.collected && p.roomId === rId,
      ).length;
      const unbrokenCrates = crates.filter(
        (c) => !c.broken && c.roomId === rId,
      ).length;
      const lockedCabinet = rId === 'medical' && !lockerUnlocked ? 1 : 0;
      const lockedVinePod = rId === 'f1_toolshed' && !vinePodWithered ? 1 : 0;
      const lockedPharmVault =
        rId === 'f1_pharmacy' && !pharmacyVaultOpened ? 1 : 0;
      const lockedDirSafe = rId === 'f1_study' && !directorSafeUnlocked ? 1 : 0;
      const lockedStatue = rId === 'atrium' && !statueSolved ? 1 : 0;
      const lockedGen = rId === 'b1_generator' && !generatorPowered ? 1 : 0;
      const lockedSynth = rId === 'b2_cryolab' && !synthesizerUsed ? 1 : 0;
      const lockedCore =
        rId === 'b2_reactor' && !neutralizerInjected ? 1 : 0;

      const zap1Claimed =
        Boolean(activeProfile.zappingClaims?.zapping_1_armory) ||
        claimedZappingLockers.includes('zapping_1_armory');
      const zap2Claimed =
        Boolean(activeProfile.zappingClaims?.zapping_2_tunnels) ||
        claimedZappingLockers.includes('zapping_2_tunnels');
      const lockedArchSafe =
        rId === 'b1_archive_vault' && !surveillanceSafeUnlocked ? 1 : 0;
      const lockedDrain = rId === 'b1_pump_bay' && !b1WaterDrained ? 1 : 0;
      const lockedB2Ladder =
        rId === 'b2_ladder_shaft' && !b202LadderOpen ? 1 : 0;
      const lockedB2Bridge =
        (rId === 'b2_tunnels' && !b207BridgeLowered ? 1 : 0) +
        (rId === 'b2_control_bridge' && !b210BulkheadUnlocked ? 1 : 0);
      const zapPending =
        (rId === 'b1_watchpost' && !zap1Claimed ? 1 : 0) +
        (rId === 'b2_tunnels' && !zap2Claimed ? 1 : 0) +
        lockedArchSafe +
        lockedDrain +
        lockedB2Ladder +
        lockedB2Bridge;

      const roomDocs = loreCollectibles.filter((lc) => lc.roomId === rId);
      const totalDocs = roomDocs.length;
      const collectedDocs = roomDocs.filter((lc) => lc.collected).length;
      const unreadRoomDocs = roomDocs.filter(
        (lc) => lc.collected && !readLoreIds.includes(lc.loreId),
      ).length;
      const uncollectedDocs = totalDocs - collectedDocs;

      const totalRemaining =
        loosePickups +
        unbrokenCrates +
        lockedCabinet +
        lockedVinePod +
        lockedPharmVault +
        lockedDirSafe +
        lockedStatue +
        lockedGen +
        lockedSynth +
        lockedCore +
        zapPending +
        uncollectedDocs +
        unreadRoomDocs;

      return {
        loosePickups,
        unbrokenCrates,
        totalDocs,
        collectedDocs,
        unreadRoomDocs,
        uncollectedDocs,
        zapPending,
        totalRemaining,
        cleared: totalRemaining === 0,
      };
    };

    const focusedStats = getRoomStats(inspectedRoomId);
    const activeLayoutMap = FLOOR_MAP_LAYOUTS[mapFloor];
    const activeLifts = FLOOR_LIFT_NODES[mapFloor];
    const activeCorridors = FLOOR_CORRIDORS[mapFloor];
    const fitBox = computeFloorFitViewBox(mapFloor);

    const curLayout = activeLayoutMap[currentRoomId];
    const curRoomDef = FACILITY_ROOMS[currentRoomId] ?? FACILITY_ROOMS.reception;
    const rawMarkerX = curLayout
      ? curLayout.x +
        clamp(playerX / curRoomDef.width, 0.14, 0.86) * curLayout.w
      : 0;
    const rawMarkerY = curLayout
      ? curLayout.y +
        clamp(playerY / curRoomDef.height, 0.18, 0.82) * curLayout.h
      : 0;
    const ringSpec = curLayout?.ringShape;
    const ringAng = ringSpec
      ? Math.atan2(
          playerY - curRoomDef.height * 0.5,
          playerX - curRoomDef.width * 0.5,
        )
      : 0;
    const ringMidR = ringSpec ? (ringSpec.outerR + ringSpec.innerR) * 0.5 : 0;
    const markerX = ringSpec
      ? ringSpec.cx + Math.cos(ringAng) * ringMidR
      : currentRoomId === 'f1_quarantine' && playerY > 380
        ? clamp(rawMarkerX, 682, 744)
        : currentRoomId === 'f1_armory' && rawMarkerY > 330
          ? clamp(rawMarkerX, 916, 1028)
          : currentRoomId === 'b1_duct' && rawMarkerY < 576
            ? clamp(rawMarkerX, 42, 172)
            : rawMarkerX;
    const markerY = ringSpec
      ? ringSpec.cy + Math.sin(ringAng) * ringMidR
      : currentRoomId === 'f1_quarantine' && playerY <= 380
        ? clamp(rawMarkerY, 142, 190)
        : currentRoomId === 'f1_armory' && rawMarkerX < 912
          ? clamp(rawMarkerY, 236, 326)
          : currentRoomId === 'b1_duct' && rawMarkerX > 188
            ? clamp(rawMarkerY, 592, 652)
            : rawMarkerY;
    const markerDeg = (playerAngle * 180) / Math.PI;

    const applyZoomStep = (delta: number) => {
      setMapZoom((prev) => {
        const next = clamp(Math.round((prev + delta) * 100) / 100, 0.75, 2.25);
        if (next <= 1.0) setMapPan({x: 0, y: 0});
        return next;
      });
    };

    const resetMapView = () => {
      gameAudio.playCrispClick();
      setMapZoom(1.0);
      setMapPan({x: 0, y: 0});
    };

    const hasBlueCard = ownedKeyItems.includes('keycard_morgue');
    const hasRedCard =
      ownedKeyItems.includes('keycard_armory') || operativeId === 'elena';
    const hasLabBadge = ownedKeyItems.includes('lab_access_badge');
    const canArmory = generatorPowered || operativeId === 'vance';

    const hasBoltCutters = ownedKeyItems.includes('bolt_cutters');
    const hasSilverKey = ownedKeyItems.includes('silver_directors_key');
    const hasArmoryCode = ownedKeyItems.includes('armory_code_1f');

    const evaluateCorridorLock = (
      kind: NonNullable<MapCorridorSpec['lockBadge']>['kind'],
    ): {unlocked: boolean; color: string; statusText: string} => {
      switch (kind) {
        case 'lab_badge':
          return hasLabBadge
            ? {unlocked: true, color: '#2EC4B6', statusText: 'UNLOCKED [LAB BADGE]'}
            : {unlocked: false, color: '#67E8F9', statusText: 'LOCKED [LAB BADGE]'};
        case 'shutter_1f03':
          return guardShutterOpen || hasBoltCutters
            ? {unlocked: true, color: '#2EC4B6', statusText: 'UNSEALED [1F-03]'}
            : {unlocked: false, color: '#F4A261', statusText: 'GUARD SHUTTER'};
        case 'chain_1f07':
          return hasBoltCutters
            ? {unlocked: true, color: '#2EC4B6', statusText: 'CHAIN CUT [CUTTERS]'}
            : {unlocked: false, color: '#F4A261', statusText: 'CHAINED [CUTTERS]'};
        case 'silver_1f09':
          return hasSilverKey
            ? {unlocked: true, color: '#2EC4B6', statusText: 'UNLOCKED [SILVER KEY]'}
            : {unlocked: false, color: '#E2E8F0', statusText: 'LOCKED [SILVER KEY]'};
        case 'armory_1f11':
          return hasArmoryCode
            ? {unlocked: true, color: '#2EC4B6', statusText: 'UNLOCKED [CODE]'}
            : {unlocked: false, color: '#FF4D6D', statusText: 'LOCKED [PUZZLE A]'};
        case 'shortcut_1f11':
          return f111ShortcutOpen
            ? {unlocked: true, color: '#2EC4B6', statusText: 'SHORTCUT OPEN'}
            : {unlocked: false, color: '#94A3B8', statusText: 'ONE-WAY LATCH'};
        case 'b2_bulkhead':
          return generatorPowered && ownedKeyItems.includes('cryo_keycard')
            ? {unlocked: true, color: '#2EC4B6', statusText: 'B2 BULKHEAD OPEN'}
            : {
                unlocked: false,
                color: '#F4A261',
                statusText: generatorPowered
                  ? 'NEED CRYO-CARD'
                  : ownedKeyItems.includes('cryo_keycard')
                    ? 'NEED B1-07 PWR'
                    : 'PWR + CRYO-CARD',
              };
        case 'b106_oneway':
          return b106ShortcutOpen
            ? {unlocked: true, color: '#2EC4B6', statusText: 'UNBOLTED'}
            : {unlocked: false, color: '#94A3B8', statusText: 'ONE-WAY BOLT'};
        case 'b114_oneway':
          return b114ShortcutOpen
            ? {unlocked: true, color: '#2EC4B6', statusText: 'HATCH OPEN'}
            : {unlocked: false, color: '#94A3B8', statusText: 'ONE-WAY HATCH'};
        case 'b2_ladder':
          return b202LadderOpen
            ? {unlocked: true, color: '#2EC4B6', statusText: 'SHORTCUT OPEN'}
            : {unlocked: false, color: '#F4A261', statusText: 'UNLATCH IN B2-02'};
        case 'b2_drawbridge':
          return b207BridgeLowered && vinesCleared
            ? {unlocked: true, color: '#2EC4B6', statusText: 'BRIDGE & VINES CLEAR'}
            : b207BridgeLowered
              ? {unlocked: false, color: '#84CC16', statusText: 'NEED NEUTRALIZER'}
              : {unlocked: false, color: '#F4A261', statusText: 'CRANK BRIDGE [B2-07]'};
        case 'b210_bulkhead':
          return b210BulkheadUnlocked
            ? {unlocked: true, color: '#2EC4B6', statusText: 'RING & CORE OPEN'}
            : {unlocked: false, color: '#D90429', statusText: 'UNLOCK IN B2-10'};
        case 'b213_neutralizer': {
          if (difficulty === 'nightmare') {
            const hasLed = checkHasMasterLedger({
              ownedKeyItems,
              inventory,
              storage,
              pickups,
            });
            return neutralizerInjected && hasLed
              ? {unlocked: true, color: '#2EC4B6', statusText: 'PURGE + LEDGER OK'}
              : {
                  unlocked: false,
                  color: '#D90429',
                  statusText: !neutralizerInjected && !hasLed
                    ? 'NEED PURGE + LEDGER'
                    : !neutralizerInjected
                      ? 'NEED B2-13 PURGE'
                      : 'NEED B2-12 LEDGER',
                };
          }
          return neutralizerInjected
            ? {unlocked: true, color: '#2EC4B6', statusText: 'CARAPACE SHATTERED'}
            : {unlocked: false, color: '#F4A261', statusText: 'INJECT IN B2-13!'};
        }
        case 'emblem_3':
          return statueSolved
            ? {unlocked: true, color: '#2EC4B6', statusText: 'ONLINE [3-EMBLEM]'}
            : {unlocked: false, color: '#D90429', statusText: 'CLAMPED [3-EMBLEM]'};
        case 'blue_card':
          return hasBlueCard
            ? {unlocked: true, color: '#2EC4B6', statusText: 'UNLOCKED [BLUE CARD]'}
            : {unlocked: false, color: '#38BDF8', statusText: 'LOCKED [BLUE CARD]'};
        case 'pwr_armory':
          return canArmory
            ? {unlocked: true, color: '#2EC4B6', statusText: 'OPEN [480V / SEC-A]'}
            : {unlocked: false, color: '#F4A261', statusText: 'UNPOWERED SHUTTER'};
        case 'pwr_b2':
          return generatorPowered
            ? {unlocked: true, color: '#2EC4B6', statusText: '480V BUS ONLINE'}
            : {unlocked: false, color: '#F4A261', statusText: '480V BUS OFFLINE'};
        case 'red_cryo':
          return hasRedCard
            ? {unlocked: true, color: '#2EC4B6', statusText: 'UNLOCKED [RED / LAB]'}
            : {unlocked: false, color: '#D90429', statusText: 'LOCKED [RED CARD]'};
        case 'vines':
          return vinesCleared
            ? {unlocked: true, color: '#2EC4B6', statusText: 'VINES DISSOLVED'}
            : {unlocked: false, color: '#84CC16', statusText: 'SEALED BY VINES'};
        case 'aegis':
          return aegisOverrideComplete
            ? {unlocked: true, color: '#2EC4B6', statusText: 'EXTRACTION UNLOCKED'}
            : {unlocked: false, color: '#D90429', statusText: 'AEGIS CLAMPED'};
      }
    };

    const inspectedCorridor = activeCorridors.find(
      (c) => c.id === selectedCorridorId && c.lockBadge,
    );

    const sweptFacilityCount = visitedRooms.filter(
      (r) =>
        r !== 'sector_00' &&
        !isDevSandboxRoom(r) &&
        !r.startsWith('ext_'),
    ).length;

    const splitSvgRoomTitle = (title: string): [string, string | null] => {
      const clean = title.replace(/\s*\[[^\]]+\]\s*/g, '').trim();
      if (clean.length <= 18) return [clean, null];
      const words = clean.split(/\s+/);
      if (words.length <= 1) return [clean, null];
      let bestIdx = 1;
      let bestDiff = Infinity;
      for (let i = 1; i < words.length; i++) {
        const leftLen = words.slice(0, i).join(' ').length;
        const rightLen = words.slice(i).join(' ').length;
        const diff = Math.abs(leftLen - rightLen);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestIdx = i;
        }
      }
      return [
        words.slice(0, bestIdx).join(' '),
        words.slice(bestIdx).join(' '),
      ];
    };

    const mapFooterLeft = (
      <div className="text-[12px] text-[#CBD5E1] truncate">
        <strong className="text-[#22D3EE]">
          {FACILITY_ROOMS[currentRoomId]?.code ?? 'ARC'} •{' '}
          {getRoomName(currentRoomId)}
        </strong>{' '}
        • {sweptFacilityCount}/{TOTAL_FACILITY_ROOMS}
      </div>
    );
    const mapFooterRight = undefined;

    return (
      <UnifiedTacticalModalShell
        ariaLabel="Multi-Floor Interactive Facility Map"
        title="TACTICAL RIG"
        tabs={renderShellTabs()}
        clockWidget={renderLiveClockPill()}
        onClose={onClose}
        footerLeft={mapFooterLeft}
        footerRight={mapFooterRight}>
        <div className="flex-1 min-h-0 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-stretch">
          {/* LEFT: DEDICATED HEADER + AUTO-FIT BLUEPRINT CANVAS + DEDICATED FOOTER */}
          <div className="lg:col-span-8 bg-[#06090F] border border-[#1E293B] rounded p-2 flex flex-col min-h-0 overflow-hidden justify-between gap-1.5">
              {/* DEDICATED FLEX HEADER BAR ABOVE MAP CANVAS (NEVER FLOATS OVER ROOMS) */}
              <div className="w-full shrink-0 bg-[#0B1018] border border-[#1E293B] rounded px-2 py-1.5 flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      {id: '1F', label: t('tactical.mapFloor1F')},
                      {id: 'B1', label: t('tactical.mapFloorB1')},
                      {id: 'B2', label: t('tactical.mapFloorB2')},
                      ...(sector00Unlocked || currentRoomId === 'sector_00'
                        ? ([{id: 'S00', label: t('tactical.mapFloorS00')}] as const)
                        : []),
                    ] as {id: FloorId; label: string}[]
                  ).map((fl) => {
                    const active = mapFloor === fl.id;
                    const isPlayerHere = livePlayerFloor === fl.id;
                    return (
                      <button
                        key={fl.id}
                        type="button"
                        onClick={() => {
                          gameAudio.playCrispClick();
                          setMapFloor(fl.id);
                          setSelectedMapRoom(ROOMS_BY_FLOOR[fl.id][0]);
                          setSelectedCorridorId(null);
                          setMapZoom(1.0);
                          setMapPan({x: 0, y: 0});
                        }}
                        style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                        className={`min-h-[34px] px-2.5 py-1 rounded border text-[11px] font-bold tracking-wider flex items-center gap-1.5 transition-colors ${
                          active
                            ? 'bg-[#22D3EE]/15 text-[#F8FAFC] border-[#22D3EE]'
                            : 'bg-[#06090F] text-[#94A3B8] border-[#1E293B] hover:border-[#334155]'
                        }`}>
                        <span>{fl.label}</span>
                        {isPlayerHere && (
                          <span
                            className={`w-2 h-2 rounded-full ${
                              active ? 'bg-[#22D3EE]' : 'bg-[#FFF3B0]'
                            }`}
                            title={t('tactical.mapCurrentPosition')}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div
                  className="px-2.5 py-1 rounded bg-[#06090F] border border-[#1E293B] text-[11px] font-bold text-[#22D3EE]"
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  {t('tactical.mapHeaderLiveFloor')}: {livePlayerFloor} •{' '}
                  {t('tactical.mapHeaderSwept')} {sweptFacilityCount}/
                  {TOTAL_FACILITY_ROOMS}
                </div>
              </div>

              {/* PURE BLUEPRINT VIEWPORT (100% FULL-FLOOR BOUNDING-BOX AUTO-FIT) */}
              <div
                onWheel={(e) => {
                  e.preventDefault();
                  applyZoomStep(e.deltaY < 0 ? 0.25 : -0.25);
                }}
                onPointerDown={(e) => {
                  if ((e.target as HTMLElement).closest('[data-map-node]')) {
                    return;
                  }
                  e.currentTarget.setPointerCapture(e.pointerId);
                  mapDragRef.current = {
                    active: true,
                    pointerId: e.pointerId,
                    startX: e.clientX,
                    startY: e.clientY,
                    originX: mapPan.x,
                    originY: mapPan.y,
                  };
                }}
                onPointerMove={(e) => {
                  const dr = mapDragRef.current;
                  if (!dr || !dr.active || dr.pointerId !== e.pointerId) return;
                  const dx = e.clientX - dr.startX;
                  const dy = e.clientY - dr.startY;
                  const maxShift = Math.max(48, Math.abs(mapZoom - 0.65) * 260);
                  setMapPan({
                    x: clamp(dr.originX + dx, -maxShift, maxShift),
                    y: clamp(dr.originY + dy, -maxShift, maxShift),
                  });
                }}
                onPointerUp={(e) => {
                  if (mapDragRef.current?.pointerId === e.pointerId) {
                    mapDragRef.current = null;
                  }
                }}
                onPointerCancel={() => {
                  mapDragRef.current = null;
                }}
                className="relative flex-1 min-h-0 w-full overflow-hidden rounded border border-slate-800/90 bg-[#060B12] touch-none select-none cursor-grab active:cursor-grabbing">
                <div
                  className="w-full h-full origin-center transition-transform duration-75"
                  style={{
                    transform: `translate(${mapPan.x}px, ${mapPan.y}px) scale(${mapZoom})`,
                  }}>
                  <svg
                    viewBox={`${fitBox.minX} ${fitBox.minY} ${fitBox.width} ${fitBox.height}`}
                    preserveAspectRatio="xMidYMid meet"
                    className="w-full h-full block select-none">
                    <defs>
                      <pattern
                        id="bpGridMultiFit"
                        width="28"
                        height="28"
                        patternUnits="userSpaceOnUse">
                        <path
                          d="M 28 0 L 0 0 0 28"
                          fill="none"
                          stroke="rgba(46,196,182,0.065)"
                          strokeWidth="1"
                        />
                      </pattern>
                      {floorRooms.map((rId) => {
                        const box = activeLayoutMap[rId];
                        if (!box) return null;
                        if (box.ringShape) {
                          const {cx, cy, outerR} = box.ringShape;
                          return (
                            <clipPath id={`clip-room-${rId}`} key={`clip-${rId}`}>
                              <circle cx={cx} cy={cy} r={outerR - 4} />
                            </clipPath>
                          );
                        }
                        return (
                          <clipPath id={`clip-room-${rId}`} key={`clip-${rId}`}>
                            <rect
                              x={box.x + 6}
                              y={box.y + 4}
                              width={Math.max(10, box.w - 12)}
                              height={Math.max(10, box.h - 8)}
                              rx="3"
                            />
                          </clipPath>
                        );
                      })}
                    </defs>

                    <rect
                      x={fitBox.minX - 400}
                      y={fitBox.minY - 400}
                      width={fitBox.width + 800}
                      height={fitBox.height + 800}
                      fill="url(#bpGridMultiFit)"
                    />

                    {/* PASS 1: CORRIDOR CONNECTOR LINES */}
                    <g>
                      {activeCorridors.map((cor) => {
                        const pts = cor.points
                          .map((p) => `${p[0]},${p[1]}`)
                          .join(' ');
                        const lockEval = cor.lockBadge
                          ? evaluateCorridorLock(cor.lockBadge.kind)
                          : null;
                        const strokeCol = lockEval
                          ? lockEval.color
                          : cor.isSafe
                            ? '#2EC4B6'
                            : '#F4A261';
                        const dashed =
                          lockEval && !lockEval.unlocked ? '6 4' : undefined;
                        return (
                          <polyline
                            key={cor.id}
                            points={pts}
                            fill="none"
                            stroke={strokeCol}
                            strokeWidth="4"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            strokeDasharray={dashed}
                          />
                        );
                      })}
                    </g>

                    {/* PASS 2: ROOM & LIFT FILLS AND SOLID / DASHED BORDERS */}
                    <g>
                      {activeLifts.map((lf) => {
                        const liftOnline =
                          lf.lockKey === 'statue'
                            ? statueSolved
                            : lf.lockKey === 'generator'
                              ? generatorPowered &&
                                ownedKeyItems.includes('cryo_keycard')
                              : true;
                        return (
                          <g
                            key={lf.id}
                            data-map-node="true"
                            onClick={(e) => {
                              e.stopPropagation();
                              gameAudio.playCrispClick();
                              setMapFloor(lf.targetFloor);
                              setSelectedMapRoom(lf.targetRoom);
                              setSelectedCorridorId(null);
                              setMapZoom(1.0);
                              setMapPan({x: 0, y: 0});
                            }}
                            className="cursor-pointer">
                            <rect
                              x={lf.x}
                              y={lf.y}
                              width={lf.w}
                              height={lf.h}
                              rx="5"
                              fill={
                                liftOnline
                                  ? 'rgba(46, 196, 182, 0.16)'
                                  : 'rgba(217, 4, 41, 0.15)'
                              }
                              stroke={liftOnline ? '#2EC4B6' : '#D90429'}
                              strokeWidth="1.9"
                            />
                            <text
                              x={lf.x + lf.w / 2}
                              y={lf.y + lf.h / 2 - 5}
                              textAnchor="middle"
                              fill="#F8FAFC"
                              fontSize="10.5"
                              fontWeight="bold">
                              {FACILITY_ROOMS[lf.targetRoom]?.code ?? lf.targetFloor} • {lf.targetFloor}
                            </text>
                            <text
                              x={lf.x + lf.w / 2}
                              y={lf.y + lf.h / 2 + 12}
                              textAnchor="middle"
                              fill={liftOnline ? '#22D3EE' : '#FCA5A5'}
                              fontSize="9.2"
                              fontWeight="bold">
                              {liftOnline
                                ? t('tactical.mapSwitchFloor', {
                                    floor: lf.targetFloor,
                                  })
                                : lf.lockKey === 'statue'
                                  ? t('tactical.mapLockLiftLabel')
                                  : `${t('tactical.mapLockPowerLabel')} + ${t('tactical.mapLockCryoLabel')}`}
                            </text>
                          </g>
                        );
                      })}

                      {floorRooms.map((rId) => {
                        const box = activeLayoutMap[rId];
                        if (!box) return null;
                        const visited = visitedRooms.includes(rId);
                        const stats = getRoomStats(rId);
                        const isSelected =
                          inspectedRoomId === rId && !selectedCorridorId;

                        const fill = !visited
                          ? 'rgba(15, 23, 42, 0.48)'
                          : stats.cleared
                            ? 'rgba(46, 196, 182, 0.19)'
                            : 'rgba(217, 4, 41, 0.22)';
                        const stroke = !visited
                          ? '#475569'
                          : stats.cleared
                            ? '#2EC4B6'
                            : '#D90429';

                        if (box.ringShape) {
                          const {cx, cy, outerR, innerR} = box.ringShape;
                          const ringPath = `M ${cx} ${cy - outerR} A ${outerR} ${outerR} 0 1 0 ${cx} ${cy + outerR} A ${outerR} ${outerR} 0 1 0 ${cx} ${cy - outerR} Z M ${cx} ${cy - innerR} A ${innerR} ${innerR} 0 1 1 ${cx} ${cy + innerR} A ${innerR} ${innerR} 0 1 1 ${cx} ${cy - innerR} Z`;
                          return (
                            <g
                              key={`room-bg-${rId}`}
                              data-map-node="true"
                              onClick={(e) => {
                                e.stopPropagation();
                                gameAudio.playCrispClick();
                                setSelectedCorridorId(null);
                                setSelectedMapRoom(rId);
                              }}
                              className="cursor-pointer">
                              <path
                                d={ringPath}
                                fill={fill}
                                fillRule="evenodd"
                              />
                              <circle
                                cx={cx}
                                cy={cy}
                                r={outerR}
                                fill="none"
                                stroke={isSelected ? '#FFF3B0' : stroke}
                                strokeWidth={isSelected ? 2.8 : 2}
                                strokeDasharray={visited ? undefined : '7 4'}
                              />
                              <circle
                                cx={cx}
                                cy={cy}
                                r={innerR}
                                fill="none"
                                stroke={isSelected ? '#FFF3B0' : stroke}
                                strokeWidth={isSelected ? 2.4 : 1.7}
                                strokeDasharray={visited ? undefined : '6 4'}
                              />
                            </g>
                          );
                        }

                        if (box.lShapePolygon) {
                          return (
                            <polygon
                              key={`room-bg-${rId}`}
                              points={box.lShapePolygon}
                              data-map-node="true"
                              onClick={(e) => {
                                e.stopPropagation();
                                gameAudio.playCrispClick();
                                setSelectedCorridorId(null);
                                setSelectedMapRoom(rId);
                              }}
                              fill={fill}
                              stroke={isSelected ? '#FFF3B0' : stroke}
                              strokeWidth={isSelected ? 2.8 : 2}
                              strokeLinejoin="round"
                              strokeDasharray={visited ? undefined : '7 4'}
                              className="cursor-pointer"
                            />
                          );
                        }

                        return (
                          <rect
                            key={`room-bg-${rId}`}
                            data-map-node="true"
                            onClick={(e) => {
                              e.stopPropagation();
                              gameAudio.playCrispClick();
                              setSelectedCorridorId(null);
                              setSelectedMapRoom(rId);
                            }}
                            x={box.x}
                            y={box.y}
                            width={box.w}
                            height={box.h}
                            rx="5"
                            fill={fill}
                            stroke={isSelected ? '#FFF3B0' : stroke}
                            strokeWidth={isSelected ? 2.8 : 2}
                            strokeDasharray={visited ? undefined : '7 4'}
                            className="cursor-pointer"
                          />
                        );
                      })}
                    </g>

                    {/* PASS 3: STRICTLY CLIPPED ROOM LABELS & TELEMETRY BADGES (ZERO BORDER CROSSING) */}
                    <g>
                      {floorRooms.map((rId) => {
                        const box = activeLayoutMap[rId];
                        if (!box) return null;
                        const rDef = FACILITY_ROOMS[rId];
                        const visited = visitedRooms.includes(rId);
                        const stats = getRoomStats(rId);
                        const isOctCore = rId === 'b2_reactor';
                        const labelCx = box.labelCenter?.x ?? box.x + box.w / 2;
                        const labelCy = box.labelCenter?.y ?? box.y + box.h / 2;
                        const statusY = isOctCore
                          ? box.y + box.h - 18
                          : box.labelCenter
                            ? box.labelCenter.y + 26
                            : box.y + box.h - 10;
                        const localizedRoomTitle = getRoomName(rId);
                        const [line1, line2] = visited
                          ? splitSvgRoomTitle(localizedRoomTitle)
                          : [t('tactical.mapUnexplored'), null];
                        const titleFontSize =
                          line1.length > 20 ? '9.0' : '10.0';

                        return (
                          <g
                            key={`room-txt-${rId}`}
                            clipPath={`url(#clip-room-${rId})`}
                            data-map-node="true"
                            onClick={(e) => {
                              e.stopPropagation();
                              gameAudio.playCrispClick();
                              setSelectedCorridorId(null);
                              setSelectedMapRoom(rId);
                            }}
                            className="cursor-pointer">
                            {/* Top-Left Sector Code */}
                            <text
                              x={box.ringShape || isOctCore ? labelCx : box.x + 11}
                              y={box.ringShape || isOctCore ? box.y + 22 : box.y + 18}
                              textAnchor={box.ringShape || isOctCore ? 'middle' : 'start'}
                              fill={visited ? '#E2E8F0' : '#94A3B8'}
                              fontSize="10.2"
                              fontWeight="bold">
                              {rDef.code}
                            </text>

                            {/* Top-Right Safe Room OR Logs Pill */}
                            {rDef.isSafeRoom && rId !== 'b2_elevator' && (
                              <g
                                transform={`translate(${box.x + box.w - 86}, ${box.y + 6})`}>
                                <rect
                                  width="76"
                                  height="15"
                                  rx="3"
                                  fill="#06221F"
                                  stroke="#2EC4B6"
                                  strokeWidth="1.1"
                                />
                                <text
                                  x="38"
                                  y="10.8"
                                  textAnchor="middle"
                                  fill="#2EC4B6"
                                  fontSize="8.2"
                                  fontWeight="bold">
                                  {t('tactical.mapSafeBadge')}
                                </text>
                              </g>
                            )}

                            {visited &&
                              stats.totalDocs > 0 &&
                              !rDef.isSafeRoom && (
                                <g
                                  transform={
                                    isOctCore
                                      ? `translate(${labelCx - 34}, ${box.y + 32})`
                                      : `translate(${box.x + box.w - 78}, ${box.y + 6})`
                                  }>
                                  <rect
                                    width="68"
                                    height="15"
                                    rx="3"
                                    fill="#07090D"
                                    stroke={
                                      stats.uncollectedDocs === 0
                                        ? '#2EC4B6'
                                        : '#F4A261'
                                    }
                                    strokeWidth="1.1"
                                  />
                                  <text
                                    x="34"
                                    y="10.8"
                                    textAnchor="middle"
                                    fill={
                                      stats.uncollectedDocs === 0
                                        ? '#2EC4B6'
                                        : '#F4A261'
                                    }
                                    fontSize="8.0"
                                    fontWeight="bold">
                                    {t('tactical.mapLogsBadge')} {stats.collectedDocs}/{stats.totalDocs}
                                  </text>
                                </g>
                              )}

                            {/* Center Room Title (Localized, 1 or 2 balanced lines) */}
                            {line2 ? (
                              <>
                                <text
                                  x={labelCx}
                                  y={labelCy - 3}
                                  textAnchor="middle"
                                  fill={visited ? '#F8FAFC' : '#64748B'}
                                  fontSize={titleFontSize}
                                  fontWeight="bold">
                                  {line1}
                                </text>
                                <text
                                  x={labelCx}
                                  y={labelCy + 9}
                                  textAnchor="middle"
                                  fill={visited ? '#F8FAFC' : '#64748B'}
                                  fontSize={titleFontSize}
                                  fontWeight="bold">
                                  {line2}
                                </text>
                              </>
                            ) : (
                              <text
                                x={labelCx}
                                y={labelCy + 3}
                                textAnchor="middle"
                                fill={visited ? '#F8FAFC' : '#64748B'}
                                fontSize={titleFontSize}
                                fontWeight="bold">
                                {line1}
                              </text>
                            )}

                            {/* Bottom Status Readout */}
                            {visited && (
                              <text
                                x={labelCx}
                                y={statusY}
                                textAnchor="middle"
                                fill={stats.cleared ? '#2EC4B6' : '#FCA5A5'}
                                fontSize="9.0"
                                fontWeight="bold">
                                {stats.cleared
                                  ? t('tactical.mapClearedTeal')
                                  : `${t('tactical.mapRemainingRed')} (${stats.totalRemaining})`}
                              </text>
                            )}
                          </g>
                        );
                      })}

                      {/* Live Operative Directional Marker */}
                      {mapFloor === livePlayerFloor && curLayout && (
                        <g
                          transform={`translate(${markerX}, ${markerY})`}
                          pointerEvents="none">
                          <circle
                            r="12"
                            fill="rgba(255, 243, 176, 0.22)"
                            stroke="#FFF3B0"
                            strokeWidth="1.4"
                          />
                          <g transform={`rotate(${markerDeg})`}>
                            <polygon
                              points="9.5,0 -6.5,-5.8 -3,0 -6.5,5.8"
                              fill="#FFF3B0"
                              stroke="#07090D"
                              strokeWidth="1.2"
                            />
                          </g>
                        </g>
                      )}
                    </g>

                    {/* PASS 4: COMPACT DOOR-LOCK PILLS ON CORRIDOR MIDPOINTS (OPAQUE #07090D, ZERO WALL COLLISION) */}
                    <g>
                      {activeCorridors.map((cor) => {
                        if (!cor.lockBadge) return null;
                        const lb = cor.lockBadge;
                        const lockEval = evaluateCorridorLock(lb.kind);
                        const isFocusedLock = selectedCorridorId === cor.id;
                        const pillW = 54;
                        const pillH = 18;
                        return (
                          <g
                            key={`badge-${cor.id}`}
                            data-map-node="true"
                            onMouseEnter={() => setSelectedCorridorId(cor.id)}
                            onClick={(e) => {
                              e.stopPropagation();
                              gameAudio.playCrispClick();
                              setSelectedCorridorId((prev) =>
                                prev === cor.id ? null : cor.id,
                              );
                            }}
                            className="cursor-pointer">
                            <rect
                              x={lb.cx - pillW / 2}
                              y={lb.cy - pillH / 2}
                              width={pillW}
                              height={pillH}
                              rx="4"
                              fill="#07090D"
                              stroke={
                                isFocusedLock ? '#FFF3B0' : lockEval.color
                              }
                              strokeWidth={isFocusedLock ? 2 : 1.4}
                            />
                            <circle
                              cx={lb.cx - pillW / 2 + 7.5}
                              cy={lb.cy}
                              r="2.6"
                              fill={lockEval.color}
                            />
                            <text
                              x={lb.cx + 4}
                              y={lb.cy + 3.2}
                              textAnchor="middle"
                              fill={lockEval.unlocked ? '#2EC4B6' : '#F8FAFC'}
                              fontSize="8.4"
                              fontWeight="bold">
                              {lb.shortTag}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  </svg>
                </div>
              </div>

              {/* DEDICATED FLEX FOOTER BAR BELOW MAP CANVAS (LEGEND + ZOOM CONTROLS — ZERO OVERLAP) */}
              <div className="w-full shrink-0 bg-[#0B1018] border border-[#1E293B] rounded px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2">
                <div
                  className="flex flex-wrap items-center gap-3 text-[11px]"
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#D90429]/50 border border-[#D90429] inline-block" />
                    <span className="text-[#CBD5E1]">
                      {t('tactical.mapLegendRed')}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#2EC4B6]/40 border border-[#2EC4B6] inline-block" />
                    <span className="text-[#CBD5E1]">
                      {t('tactical.mapLegendTeal')}
                    </span>
                  </div>
                  <span className="text-[#94A3B8] hidden sm:inline">
                    {t('tactical.mapPanHint')}
                  </span>
                </div>

                <div
                  className="flex items-center gap-1 ml-auto"
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  <span className="px-1.5 text-[11px] font-bold text-[#22D3EE]">
                    {t('tactical.mapZoomLabel')} {Math.round(mapZoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      applyZoomStep(-0.25);
                    }}
                    title="Zoom Out [-]"
                    className="min-w-[32px] min-h-[30px] px-2 rounded bg-[#06090F] hover:border-[#334155] border border-[#1E293B] text-xs font-bold text-[#F8FAFC]">
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      applyZoomStep(0.25);
                    }}
                    title="Zoom In [+]"
                    className="min-w-[32px] min-h-[30px] px-2 rounded bg-[#06090F] hover:border-[#334155] border border-[#1E293B] text-xs font-bold text-[#F8FAFC]">
                    +
                  </button>
                  <button
                    type="button"
                    onClick={resetMapView}
                    title="Fit Entire Floor at 100%"
                    className="min-h-[30px] px-2.5 rounded bg-[#06090F] hover:border-[#22D3EE] border border-[#1E293B] text-[11px] font-bold text-[#22D3EE]">
                    {t('tactical.mapResetView')}
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT TELEMETRY SIDEBAR (IMMERSIVE HORROR SENSOR TELEMETRY + DOOR LOCK INSPECTOR) */}
            <div className="lg:col-span-4 bg-[#0B1018] border border-[#1E293B] rounded p-3 flex flex-col min-h-0 overflow-y-auto dark-scroll touch-auto">
              <div>
                <div
                  className="text-[11px] font-bold tracking-widest text-[#22D3EE] mb-1"
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  {t('tactical.mapSectorTelemetry', {floor: mapFloor})}
                </div>
                <h3
                  className="text-[15px] font-bold text-[#F8FAFC] mb-1"
                  style={{fontFamily: DESIGN_TOKENS.fonts.display}}>
                  {inspectedRoomDef?.code ?? 'SEC'} •{' '}
                  {isInspectedVisited
                    ? getRoomName(inspectedRoomId)
                    : t('tactical.mapUnexplored')}
                </h3>
                <div
                  className="text-[11px] mb-2.5"
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  {currentRoomId === inspectedRoomId ? (
                    <span className="text-[#22D3EE] font-bold">
                      • {t('tactical.mapCurrentPosition')}
                    </span>
                  ) : isInspectedVisited ? (
                    <span
                      className={
                        focusedStats.cleared
                          ? 'text-[#2EC4B6] font-bold'
                          : 'text-[#EF4444] font-bold'
                      }>
                      •{' '}
                      {focusedStats.cleared
                        ? t('tactical.mapSectorSwept')
                        : t('tactical.mapSectorUnsearched')}
                    </span>
                  ) : (
                    <span className="text-[#64748B]">
                      • {t('tactical.mapNotEntered')}
                    </span>
                  )}
                </div>

                {isInspectedVisited ? (
                  <div className="space-y-2 text-[13px] border-t border-[#1E293B] pt-2.5">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#94A3B8]">
                        {t('tactical.mapUnrecoveredLogs')}:
                      </span>
                      <span
                        className={
                          focusedStats.uncollectedDocs === 0 &&
                          focusedStats.unreadRoomDocs === 0
                            ? 'text-[#2EC4B6] font-bold'
                            : 'text-[#F59E0B] font-bold'
                        }
                        style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                        {focusedStats.totalDocs > 0
                          ? `${focusedStats.uncollectedDocs} / ${focusedStats.totalDocs}`
                          : '0'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#94A3B8]">
                        {t('tactical.mapFieldSupplies')}:
                      </span>
                      <span
                        className={
                          focusedStats.loosePickups === 0
                            ? 'text-[#2EC4B6] font-bold'
                            : 'text-[#EF4444] font-bold'
                        }
                        style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                        {focusedStats.loosePickups}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#94A3B8]">
                        {t('tactical.mapSealedContainers')}:
                      </span>
                      <span
                        className={
                          focusedStats.unbrokenCrates === 0
                            ? 'text-[#2EC4B6] font-bold'
                            : 'text-[#F59E0B] font-bold'
                        }
                        style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                        {focusedStats.unbrokenCrates}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-[13px] text-[#94A3B8] border-t border-[#1E293B] pt-2.5 leading-snug">
                    {t('tactical.mapEnterToLog')}
                  </p>
                )}

                {/* SELECTED / HOVERED CORRIDOR DOOR-LOCK INSPECTOR */}
                {inspectedCorridor?.lockBadge && (
                  <div className="mt-3 p-2.5 rounded bg-[#06090F] border border-[#1E293B] text-[12px] space-y-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className="font-bold text-[#F8FAFC] truncate"
                        style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                        {inspectedCorridor.lockBadge.title}
                      </span>
                      <span
                        className="font-bold shrink-0 text-[11px]"
                        style={{
                          fontFamily: DESIGN_TOKENS.fonts.telemetry,
                          color: evaluateCorridorLock(
                            inspectedCorridor.lockBadge.kind,
                          ).color,
                        }}>
                        {
                          evaluateCorridorLock(inspectedCorridor.lockBadge.kind)
                            .statusText
                        }
                      </span>
                    </div>
                    <p className="text-[#CBD5E1] text-[12px] leading-snug">
                      {inspectedCorridor.lockBadge.requirement}
                    </p>
                  </div>
                )}

                {(() => {
                  const knowsLift =
                    statueSolved ||
                    socketedEmblems.length > 0 ||
                    ownedEmblems.length > 0 ||
                    visitedRooms.includes('atrium');

                  const hasCryoCard = ownedKeyItems.includes('cryo_keycard');
                  const cryoTargetRoom: RoomId =
                    difficulty === 'nightmare'
                      ? 'b1_archive_vault'
                      : 'b1_autopsy';
                  const knowsCryoLoc =
                    hasCryoCard ||
                    visitedRooms.includes(cryoTargetRoom) ||
                    inspectedIds.includes('hs_b105_nm_transfer_memo') ||
                    inspectedIds.includes('hs_arm_hale_console');

                  const knowsGen =
                    generatorPowered ||
                    visitedRooms.includes('b1_generator') ||
                    visitedRooms.includes('b1_freight_lobby') ||
                    collectedLoreIds.includes('lore_11_power_manual');

                  const knowsFlood =
                    b1WaterDrained ||
                    visitedRooms.includes('b1_flooded_corridor') ||
                    visitedRooms.includes('b1_pump_bay') ||
                    collectedLoreIds.includes('lore_21_pump_memo');

                  const knowsDrainRoom =
                    b1WaterDrained ||
                    visitedRooms.includes('b1_pump_bay') ||
                    collectedLoreIds.includes('lore_21_pump_memo') ||
                    inspectedIds.includes('hs_b111_flood_sign');

                  const knowsVines =
                    vinesCleared ||
                    visitedRooms.includes('b2_tunnels') ||
                    visitedRooms.includes('b2_cryolab') ||
                    visitedRooms.includes('b2_reactor') ||
                    collectedLoreIds.includes('lore_14_cryo_mixing');

                  const hasLedger = checkHasMasterLedger({
                    ownedKeyItems,
                    inventory,
                    storage,
                    pickups,
                  });
                  const knowsLedger =
                    hasLedger ||
                    visitedRooms.includes('b2_data_archive') ||
                    inspectedIds.includes('hs_b212_site10_console') ||
                    collectedLoreIds.includes('lore_05_master_ledger');

                  const knowsCore =
                    neutralizerInjected ||
                    visitedRooms.includes('b2_reactor') ||
                    visitedRooms.includes('b2_control_bridge');

                  return (
                    <div
                      className="mt-3 pt-2.5 border-t border-[#1E293B] space-y-1.5 text-[11px]"
                      style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                      <div className="font-bold text-[#CBD5E1] tracking-wider">
                        {t('tactical.mapLockOverridesHeader')}:
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#94A3B8]">
                          {t('tactical.mapLockLiftLabel')}:
                        </span>
                        <span
                          className={
                            statueSolved
                              ? 'text-[#2EC4B6]'
                              : !knowsLift
                                ? 'text-[#64748B]'
                                : socketedEmblems.length > 0
                                  ? 'text-[#F59E0B]'
                                  : 'text-[#EF4444]'
                          }>
                          {statueSolved
                            ? t('tactical.mapStateOnline')
                            : knowsLift
                              ? t('tactical.mapStateSeated', {
                                  count: socketedEmblems.length,
                                })
                              : t('tactical.signalUnknown')}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#94A3B8]">
                          {
                            getOperativeText(
                              operativeId === 'vance' ? 'elena' : 'vance',
                            ).shortName
                          }
                          :
                        </span>
                        <span
                          className={
                            partnerState === 'UNINJURED'
                              ? 'text-[#2EC4B6] font-bold'
                              : partnerState === 'WOUNDED'
                                ? 'text-[#F59E0B] font-bold'
                                : 'text-[#EF4444] font-bold'
                          }>
                          {partnerState === 'UNINJURED' &&
                          currentRoomId.startsWith('b2_') &&
                          b2ReunionDone
                            ? t('hud.allyActive')
                            : partnerState === 'WOUNDED' &&
                                currentRoomId.startsWith('b2_')
                              ? t('hud.woundedComms')
                              : getPartnerStateLabel(partnerState)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#94A3B8]">
                          {t('tactical.mapLockCryoLabel')}:
                        </span>
                        <span
                          className={
                            hasCryoCard
                              ? 'text-[#2EC4B6]'
                              : knowsCryoLoc
                                ? 'text-[#22D3EE]'
                                : 'text-[#64748B]'
                          }>
                          {hasCryoCard
                            ? t('tactical.mapStateAcquired')
                            : knowsCryoLoc
                              ? difficulty === 'nightmare'
                                ? t('tactical.mapStateInB110')
                                : t('tactical.mapStateInB105')
                              : t('tactical.signalUnknown')}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#94A3B8]">
                          {t('tactical.mapLockPowerLabel')}:
                        </span>
                        <span
                          className={
                            generatorPowered
                              ? 'text-[#2EC4B6]'
                              : knowsGen
                                ? 'text-[#F59E0B]'
                                : 'text-[#64748B]'
                          }>
                          {generatorPowered
                            ? t('tactical.mapStateOnline')
                            : knowsGen
                              ? t('tactical.mapStateOffline')
                              : t('tactical.signalUnknown')}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#94A3B8]">
                          {t('tactical.mapLockFloodLabel')}:
                        </span>
                        <span
                          className={
                            b1WaterDrained
                              ? 'text-[#2EC4B6]'
                              : knowsFlood
                                ? 'text-[#22D3EE]'
                                : 'text-[#64748B]'
                          }>
                          {b1WaterDrained
                            ? t('tactical.mapStateDrained')
                            : knowsDrainRoom
                              ? t('tactical.mapStateFloodedB108')
                              : knowsFlood
                                ? t('tactical.mapStateFlooded')
                                : t('tactical.signalUnknown')}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#94A3B8]">
                          {t('tactical.mapLockVinesLabel')}:
                        </span>
                        <span
                          className={
                            vinesCleared
                              ? 'text-[#2EC4B6]'
                              : knowsVines
                                ? 'text-[#F59E0B]'
                                : 'text-[#64748B]'
                          }>
                          {vinesCleared
                            ? t('tactical.mapStateDissolved')
                            : knowsVines
                              ? t('tactical.mapStateSealed')
                              : t('tactical.signalUnknown')}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#94A3B8]">
                          {t('tactical.mapLockLedgerLabel')}:
                        </span>
                        <span
                          className={
                            hasLedger
                              ? 'text-[#2EC4B6] font-bold'
                              : knowsLedger
                                ? 'text-[#CBD5E1]'
                                : 'text-[#64748B]'
                          }>
                          {hasLedger
                            ? t('tactical.mapStateSecured')
                            : knowsLedger
                              ? t('tactical.mapStateInB212')
                              : t('tactical.signalUnknown')}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#94A3B8]">
                          {t('tactical.mapLockCoreLabel')}:
                        </span>
                        <span
                          className={
                            neutralizerInjected
                              ? 'text-[#2EC4B6] font-bold'
                              : knowsCore
                                ? 'text-[#EF4444]'
                                : 'text-[#64748B]'
                          }>
                          {neutralizerInjected
                            ? t('tactical.mapStateInjected')
                            : knowsCore
                              ? t('tactical.mapStateNotInjected')
                              : t('tactical.signalUnknown')}
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>

            </div>
          </div>
      </UnifiedTacticalModalShell>
    );
  }

  // ===========================================================================
  // 3. ILLUSTRATED EVIDENCE VIEWER & OVERLORD RADIO INTEL IN [J] ARCHIVE
  // ===========================================================================
  if (modal === 'JOURNAL') {
    const allEntries = buildAllPlotLoreEntries(
      puzzleConfig,
      operativeId,
      difficulty,
      globalUnlockedLoreIds,
    );
    const radioDossier = buildOverlordRadioIntelDossier({
      operativeId,
      difficulty,
      puzzleConfig,
      ngPlusActive,
    });
    const loggedRadioSet = new Set<OverlordRadioIntelId>(loggedRadioIntelIds);
    const loggedRadioEntries = radioDossier.filter((r) =>
      loggedRadioSet.has(r.id),
    );
    const currentRadioEntry =
      loggedRadioEntries.find((r) => r.id === selectedRadioIntelId) ??
      loggedRadioEntries[loggedRadioEntries.length - 1] ??
      radioDossier[0];

    const isRadioTab = activeLoreTab === 'RADIO_INTEL';
    const isAnomalyTab = activeLoreTab === 'ANOMALIES';
    const anomalyEntries = masteryState
      ? buildAnomalyArchiveEntries({
          discoveredAnomalies,
          ownedKeyItems,
          mastery: masteryState,
        })
      : [];
    const tabEntries =
      isRadioTab || isAnomalyTab
        ? []
        : allEntries.filter((e) => e.category === activeLoreTab);
    const viewableTabEntries = tabEntries.filter((e) =>
      mergedKnownLoreSet.has(e.id),
    );
    const currentEntry =
      viewableTabEntries.find((e) => e.id === selectedLoreId) ??
      viewableTabEntries[0] ??
      null;

    const isCurrentTapePlaying =
      currentEntry?.category === 'AUDIO_LOGS' &&
      activeTape?.loreId === currentEntry.id &&
      activeTape.status === 'PLAYING';
    const isCurrentTapePaused =
      currentEntry?.category === 'AUDIO_LOGS' &&
      activeTape?.loreId === currentEntry.id &&
      activeTape.status === 'PAUSED';

    const stepUnlockedZoomEntry = (dir: -1 | 1) => {
      if (isRadioTab) {
        if (loggedRadioEntries.length <= 1) return;
        const curIdx = Math.max(
          0,
          loggedRadioEntries.findIndex((r) => r.id === currentRadioEntry?.id),
        );
        const nextEntry =
          loggedRadioEntries[
            (curIdx + dir + loggedRadioEntries.length) % loggedRadioEntries.length
          ];
        if (nextEntry) {
          gameAudio.playCrispClick();
          setSelectedRadioIntelId(nextEntry.id);
          onMarkRadioIntelRead?.(nextEntry.id);
        }
      } else if (!isAnomalyTab && viewableTabEntries.length > 1) {
        const curIdx = Math.max(
          0,
          viewableTabEntries.findIndex((e) => e.id === currentEntry?.id),
        );
        const nextItem =
          viewableTabEntries[
            (curIdx + dir + viewableTabEntries.length) % viewableTabEntries.length
          ];
        if (nextItem) {
          gameAudio.playCrispClick();
          setSelectedLoreId(nextItem.id);
          onMarkLoreRead(nextItem.id);
        }
      }
    };

    const journalFooterLeft = (
      <div className="text-[11px] text-slate-300 truncate flex items-center gap-2">
        <span>
          OVERLORD:{' '}
          <strong className="text-[#2EC4B6]">
            {loggedRadioEntries.length}/{radioDossier.length}
          </strong>{' '}
          • LORE:{' '}
          <strong className="text-[#22D3EE]">
            {plotCollectedCount}/{activeRunLorePool.length}
          </strong>{' '}
          <span style={{color: diffSpec.accentColor}} className="font-bold">
            [{diffSpec.shortBadge}]
          </span>
        </span>
        <span
          className={`px-2 py-0.5 rounded border text-[10px] font-bold shrink-0 ${
            partnerState === 'UNINJURED'
              ? 'bg-[#2EC4B6]/15 border-[#2EC4B6]/70 text-[#2EC4B6]'
              : partnerState === 'WOUNDED'
                ? 'bg-[#F4A261]/15 border-[#F4A261]/70 text-[#F4A261]'
                : partnerState === 'SACRIFICED'
                  ? 'bg-[#F472B6]/15 border-[#F472B6]/70 text-[#F472B6]'
                  : 'bg-[#D90429]/15 border-[#D90429]/70 text-[#FF4D6D]'
          }`}>
          {getOperativeText(operativeId === 'vance' ? 'elena' : 'vance').shortName}:{' '}
          {partnerState === 'UNINJURED' &&
          currentRoomId.startsWith('b2_') &&
          b2ReunionDone
            ? t('hud.allyActive')
            : getPartnerStateLabel(partnerState)}
        </span>
      </div>
    );
    const journalFooterRight = undefined;

    // Authentic framing theme for the Click-to-Zoom Document & Clue Inspector
    const zoomCategoryStyle = isRadioTab
      ? {
          frameBorder: '#2EC4B6',
          frameBg: '#040E12',
          headerBg: '#07181E',
          badgeLabel: 'OVERLORD RADIO • 94.8 MHz BUNKER CONSOLE',
          badgeColor: '#2EC4B6',
        }
      : currentEntry?.category === 'NEWSPAPERS'
        ? {
            frameBorder: '#D6C7A1',
            frameBg: '#15110B',
            headerBg: '#231C12',
            badgeLabel: 'PRESS & LEDGERS • ARCHIVAL MICROFICHE',
            badgeColor: '#FDE68A',
          }
        : currentEntry?.category === 'CRT_EMAILS'
          ? {
              frameBorder: '#2EC4B6',
              frameBg: '#03110D',
              headerBg: '#061F18',
              badgeLabel: 'CRT TERMINALS • EMERALD PHOSPHOR BEZEL',
              badgeColor: '#2EC4B6',
            }
          : currentEntry?.category === 'NOTES'
            ? {
                frameBorder: '#EAB308',
                frameBg: '#161207',
                headerBg: '#261F0B',
                badgeLabel: 'FIELD NOTES • TACTICAL CLIPBOARD CARD',
                badgeColor: '#FACC15',
              }
            : {
                frameBorder: '#94A3B8',
                frameBg: '#090E16',
                headerBg: '#141E2E',
                badgeLabel: 'AUDIO TAPES • BRUSHED STEEL MICRO DECK',
                badgeColor: '#67E8F9',
              };

    const zoomUnlockedCount = isRadioTab
      ? loggedRadioEntries.length
      : viewableTabEntries.length;
    const zoomCurrentPos = isRadioTab
      ? Math.max(
          0,
          loggedRadioEntries.findIndex((r) => r.id === currentRadioEntry?.id),
        ) + 1
      : Math.max(
          0,
          viewableTabEntries.findIndex((e) => e.id === currentEntry?.id),
        ) + 1;

    return (
      <>
        <UnifiedTacticalModalShell
          ariaLabel="Illustrated Evidence Archive and Overlord Radio Intel"
          title="TACTICAL RIG"
          tabs={renderShellTabs()}
          clockWidget={renderLiveClockPill()}
          onClose={onClose}
          footerLeft={journalFooterLeft}
          footerRight={journalFooterRight}>
          {/* TOP 5 CATEGORY TABS (OVERLORD RADIO 0/12 + 4x10 LORE ARCHIVE = 40) + NG+ "?" ANOMALIES TAB */}
          <div
            role="tablist"
            aria-label="Evidence Archive Categories"
            className={`shrink-0 grid grid-cols-2 ${
              ngPlusActive || discoveredAnomalies.length > 0
                ? 'sm:grid-cols-6'
                : 'sm:grid-cols-5'
            } gap-1.5 mb-2.5 border-b border-[#1E293B] pb-2`}>
            <button
              type="button"
              role="tab"
              aria-selected={isRadioTab}
              onClick={() => {
                gameAudio.playCrispClick();
                setActiveLoreTab('RADIO_INTEL');
                if (loggedRadioEntries.length > 0) {
                  const targetId = loggedRadioSet.has(selectedRadioIntelId)
                    ? selectedRadioIntelId
                    : loggedRadioEntries[loggedRadioEntries.length - 1].id;
                  setSelectedRadioIntelId(targetId);
                  onMarkRadioIntelRead?.(targetId);
                }
              }}
              style={{fontFamily: DESIGN_TOKENS.fonts.body, fontSize: '13px'}}
              className={`relative min-h-[40px] px-2.5 py-1.5 rounded-t border border-b-2 font-semibold flex items-center justify-between gap-1.5 transition-colors col-span-2 sm:col-span-1 ${
                isRadioTab
                  ? 'bg-[#0C1524] border-[#1E293B] border-b-[#22D3EE] text-[#F8FAFC]'
                  : 'bg-[#0B1018] border-[#1E293B] border-b-[#1E293B] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#334155]'
              }`}>
              <span className="flex items-center gap-1.5 min-w-0">
                <Activity
                  size={14}
                  className={`shrink-0 ${
                    isRadioTab ? 'text-[#22D3EE]' : 'text-[#94A3B8]'
                  }`}
                />
                <span className="truncate">
                  {t('tactical.journalTabRadioIntel')}
                </span>
              </span>
              <span className="flex items-center gap-1 shrink-0">
                {unreadRadioCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-[#22D3EE] animate-pulse" />
                )}
                <span
                  className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                    isRadioTab
                      ? 'bg-[#22D3EE]/15 text-[#22D3EE]'
                      : 'bg-[#06090F] text-[#94A3B8]'
                  }`}
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  {loggedRadioEntries.length}/{radioDossier.length}
                </span>
              </span>
            </button>

            {LORE_TABS.map((tab) => {
              const totalInTab = allEntries.filter(
                (e) => e.category === tab.id,
              ).length;
              const foundInTab = allEntries.filter(
                (e) =>
                  e.category === tab.id && mergedKnownLoreSet.has(e.id),
              ).length;
              const unreadInTab = allEntries.some(
                (e) =>
                  e.category === tab.id &&
                  collectedLoreIds.includes(e.id) &&
                  !readLoreIds.includes(e.id),
              );
              const active = activeLoreTab === tab.id;
              const localizedTabLabel =
                tab.id === 'NEWSPAPERS'
                  ? t('tactical.journalTabNewspapers')
                  : tab.id === 'CRT_EMAILS'
                    ? t('tactical.journalTabCrtEmails')
                    : tab.id === 'NOTES'
                      ? t('tactical.journalTabNotes')
                      : t('tactical.journalTabAudioLogs');
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setActiveLoreTab(tab.id);
                    const firstOwned = allEntries.find(
                      (e) =>
                        e.category === tab.id &&
                        mergedKnownLoreSet.has(e.id),
                    );
                    if (firstOwned) {
                      setSelectedLoreId(firstOwned.id);
                      onMarkLoreRead(firstOwned.id);
                    } else {
                      setSelectedLoreId('');
                    }
                  }}
                  style={{
                    fontFamily: DESIGN_TOKENS.fonts.body,
                    fontSize: '13px',
                  }}
                  className={`relative min-h-[40px] px-2.5 py-1.5 rounded-t border border-b-2 font-semibold flex items-center justify-between gap-1.5 transition-colors ${
                    active
                      ? 'bg-[#0C1524] border-[#1E293B] border-b-[#22D3EE] text-[#F8FAFC]'
                      : 'bg-[#0B1018] border-[#1E293B] border-b-[#1E293B] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#334155]'
                  }`}>
                  <span className="truncate">{localizedTabLabel}</span>
                  <span className="flex items-center gap-1 shrink-0">
                    {unreadInTab && (
                      <span className="w-2 h-2 rounded-full bg-[#22D3EE]" />
                    )}
                    <span
                      className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                        active
                          ? 'bg-[#22D3EE]/15 text-[#22D3EE]'
                          : 'bg-[#06090F] text-[#94A3B8]'
                      }`}
                      style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                      {foundInTab}/{totalInTab}
                    </span>
                  </span>
                </button>
              );
            })}

            {(ngPlusActive || discoveredAnomalies.length > 0) && (
              <button
                type="button"
                role="tab"
                aria-selected={isAnomalyTab}
                onClick={() => {
                  gameAudio.playCrispClick();
                  setActiveLoreTab('ANOMALIES');
                }}
                style={{
                  fontFamily: DESIGN_TOKENS.fonts.body,
                  fontSize: '13px',
                }}
                className={`relative min-h-[40px] px-2.5 py-1.5 rounded-t border border-b-2 font-semibold flex items-center justify-between gap-1.5 transition-colors ${
                  isAnomalyTab
                    ? 'bg-[#0C1524] border-[#1E293B] border-b-[#22D3EE] text-[#F8FAFC]'
                    : 'bg-[#0B1018] border-[#1E293B] border-b-[#1E293B] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#334155]'
                }`}>
                <span className="flex items-center gap-1.5 min-w-0">
                  <HelpCircle
                    size={14}
                    className={`shrink-0 ${
                      isAnomalyTab ? 'text-[#22D3EE]' : 'text-[#94A3B8]'
                    }`}
                  />
                  <span className="truncate">
                    {t('tactical.journalTabAnomalies')}
                  </span>
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                    isAnomalyTab
                      ? 'bg-[#22D3EE]/15 text-[#22D3EE]'
                      : 'bg-[#06090F] text-[#94A3B8]'
                  }`}
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  {masteryState?.jokeEndingsUnlocked.length ?? 0}/3
                </span>
              </button>
            )}
          </div>

          {isAnomalyTab ? (
            <div className="flex-1 min-h-0 overflow-y-auto dark-scroll touch-auto pr-1 grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {anomalyEntries.map((an) => (
                <div
                  key={an.id}
                  className={`rounded-lg border p-3 flex flex-col justify-between gap-2 ${
                    an.unlockedInMastery
                      ? 'bg-[#101C1B] border-[#2EC4B6]'
                      : 'bg-[#0C0816] border-[#C084FC]/50'
                  }`}>
                  <div>
                    <div className="flex items-center justify-between gap-1 text-[9.5px] font-bold mb-1">
                      <span className="text-[#C084FC]">{an.code}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[8.5px] ${
                          an.unlockedInMastery
                            ? 'bg-[#2EC4B6]/20 text-[#2EC4B6] border border-[#2EC4B6]'
                            : 'bg-slate-900 text-[#FACC15] border border-slate-700'
                        }`}>
                        {an.unlockedInMastery ? 'UNLOCKED ✓' : 'NG+ ACTIVE'}
                      </span>
                    </div>
                    <h3
                      className="text-sm font-bold text-white mb-0.5"
                      style={{fontFamily: "'Chakra Petch', sans-serif"}}>
                      {an.title}
                    </h3>
                    <div className="text-[9.5px] text-[#67E8F9] font-bold mb-2">
                      {an.locationBadge}
                    </div>
                    <div className="space-y-1.5 text-[11px] text-slate-200 leading-snug">
                      {an.discoveredClues.map((cl, idx) => (
                        <div
                          key={idx}
                          className="bg-black/45 border border-slate-800 rounded p-2">
                          • {cl}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-800 text-[10.5px] font-bold text-[#FFF3B0]">
                    &gt; {an.nextStepHint}
                  </div>
                </div>
              ))}
            </div>
          ) : isRadioTab ? (
            <div className="flex-1 min-h-0 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-stretch">
              {/* LEFT: 12 OVERLORD RADIO INTEL LOGS + CLUE KEY */}
              <div className="lg:col-span-4 bg-[#060A10] border border-slate-800 rounded p-2 flex flex-col min-h-0 overflow-hidden gap-2">
                <div className="flex-1 min-h-0 overflow-y-auto dark-scroll touch-auto pr-0.5 flex flex-col gap-1.5">
                  {radioDossier.map((item) => {
                    const isLogged = loggedRadioSet.has(item.id);
                    const isUnread =
                      isLogged && !readRadioIntelIds.includes(item.id);
                    const selected = currentRadioEntry?.id === item.id;

                    if (!isLogged) {
                      return (
                        <div
                          key={item.id}
                          className="w-full px-2.5 py-2 rounded border border-dashed border-slate-800/90 bg-slate-950/40 text-slate-600 shrink-0">
                          <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                            <span>[{item.code} • STANDBY]</span>
                            <span className="px-1 py-0.5 rounded bg-slate-900 text-slate-500 text-[8px]">
                              {item.floorBadge}
                            </span>
                          </div>
                          <div className="text-[9px] text-slate-500 mt-0.5">
                            {item.id === 'intel_11_final_30m'
                              ? 'AUTO LOGS AT 23:30:00 (00:30:00 REMAINING)'
                              : `AUTO LOGS AT ${FACILITY_ROOMS[item.milestoneRoom].code} • ${getRoomName(item.milestoneRoom)}`}
                          </div>
                        </div>
                      );
                    }

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          gameAudio.playCrispClick();
                          setSelectedRadioIntelId(item.id);
                          onMarkRadioIntelRead?.(item.id);
                        }}
                        className={`w-full min-h-[46px] text-left px-2.5 py-1.5 rounded border transition-colors shrink-0 ${
                          selected
                            ? 'bg-[#2EC4B6]/15 border-[#2EC4B6] text-white'
                            : 'bg-slate-950/80 border-slate-800/90 text-slate-300 hover:border-slate-600'
                        }`}>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold whitespace-normal break-words leading-snug">
                            {item.title}
                          </span>
                          {isUnread && (
                            <span className="shrink-0 px-1 py-0.5 rounded bg-[#FFB703] text-slate-950 text-[8.5px] font-bold">
                              {t('tactical.newBadge')}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-1 text-[9px] text-[#2EC4B6] mt-0.5">
                          <span className="truncate">{item.code}</span>
                          <span className="px-1 rounded bg-black/60 border border-slate-800 text-slate-300 font-bold shrink-0">
                            {item.floorBadge}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT: GENEROUS VISUAL STAGE + CLEAN RADIO TRANSCRIPT (NO CLUNKY HIGHLIGHTS OR CLUE BOXES) */}
              <div className="lg:col-span-8 bg-[#050C12] border border-[#2EC4B6]/45 rounded p-2.5 flex flex-col min-h-0 overflow-hidden gap-2">
                {currentRadioEntry && (
                  <>
                    <JournalTelemetryCanvas
                      mode="radio"
                      radioEntry={currentRadioEntry}
                      puzzleConfig={puzzleConfig}
                      activeTape={activeTape}
                      isVoiceSpeaking={isVoiceSpeaking}
                      onClickZoom={() => {
                        gameAudio.playCrispClick();
                        setDocumentZoomOpen(true);
                      }}
                    />

                    <div className="shrink-0 bg-[#07121B] border border-[#2EC4B6]/40 rounded px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <OperatorPortraitBezel
                          sizePx={42}
                          isSpeaking={isVoiceSpeaking && activeTape === null}
                          isActive
                          showWaveformInside={false}
                          accentColor="#2EC4B6"
                        />
                        <div className="min-w-0">
                          <h3
                            className="text-xs md:text-sm font-bold text-white truncate"
                            style={{fontFamily: "'Chakra Petch', sans-serif"}}>
                            {currentRadioEntry.title}
                          </h3>
                          <div className="text-[9.5px] text-[#2EC4B6] truncate">
                            {currentRadioEntry.frequencyLabel}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {onReplayRadioIntel && (
                          <button
                            type="button"
                            onClick={() => {
                              gameAudio.playCrispClick();
                              onReplayRadioIntel(currentRadioEntry);
                            }}
                            className="min-h-[32px] px-2.5 py-0.5 rounded bg-[#2EC4B6] hover:bg-[#2EC4B6]/90 text-slate-950 font-bold text-[10px] tracking-wider flex items-center gap-1">
                            <Volume2 size={12} />
                            <span>REPLAY VOICE</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playCrispClick();
                            setDocumentZoomOpen(true);
                          }}
                          className="min-h-[32px] px-2.5 py-0.5 rounded bg-[#2EC4B6]/20 hover:bg-[#2EC4B6]/35 border border-[#2EC4B6] text-[#2EC4B6] font-bold text-[10px] tracking-wider">
                          {t('tactical.zoomInspectBtn')}
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 min-h-0 overflow-y-auto dark-scroll touch-auto pr-1">
                      {isVoiceSpeaking && activeTape === null ? (
                        <div className="mb-2 bg-[#06121A] border border-[#2EC4B6]/60 rounded px-3 py-2 text-center">
                          <div className="text-[9.5px] font-bold tracking-widest text-[#2EC4B6] mb-1">
                            ● 94.8 MHz RADIO PLAYBACK
                          </div>
                          <KaraokeSubtitle
                            text={stripAllTacticalTags(
                              currentRadioEntry.voiceScript,
                            )}
                            active={true}
                          />
                        </div>
                      ) : null}
                      <div className="bg-[#04090F] border border-slate-800 rounded p-3 text-[12.5px] text-slate-100 leading-relaxed">
                        <p>
                          &ldquo;
                          {stripAllTacticalTags(currentRadioEntry.voiceScript)}
                          &rdquo;
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-stretch">
              <div className="lg:col-span-4 bg-[#060A10] border border-slate-800 rounded p-2 flex flex-col min-h-0 overflow-hidden gap-1.5">
                <div className="flex-1 min-h-0 overflow-y-auto dark-scroll touch-auto pr-0.5 flex flex-col gap-1.5">
                  {tabEntries.map((entry) => {
                    const isCollectedThisRun = collectedLoreIds.includes(entry.id);
                    const isViewable = mergedKnownLoreSet.has(entry.id);
                    const isUnread =
                      isCollectedThisRun && !readLoreIds.includes(entry.id);
                    const selected = currentEntry?.id === entry.id;

                    if (!isViewable) {
                      return (
                        <div
                          key={entry.id}
                          className="w-full px-2.5 py-2 rounded border border-dashed border-slate-800/90 bg-slate-950/40 text-slate-500 shrink-0">
                          <div className="flex items-center justify-between gap-1 text-[10.5px] font-bold">
                            <span>
                              [FILE {String(entry.fileNumber).padStart(2, '0')} UNRECOVERED]
                            </span>
                            {entry.tierBadge !== 'BASE' ? (
                              <span className="px-1 py-0.5 rounded text-[8px] bg-[#D90429]/20 text-[#FCA5A5]">
                                {entry.tierBadge}
                              </span>
                            ) : null}
                          </div>
                          <div className="text-[9px] text-slate-500 mt-0.5">
                            {`SEARCH ${FACILITY_ROOMS[entry.roomId].code} • ${getRoomName(entry.roomId)}`}
                          </div>
                        </div>
                      );
                    }

                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => {
                          gameAudio.playCrispClick();
                          setSelectedLoreId(entry.id);
                          onMarkLoreRead(entry.id);
                        }}
                        className={`w-full min-h-[46px] text-left px-2.5 py-1.5 rounded border transition-colors shrink-0 ${
                          selected
                            ? 'bg-[#2EC4B6]/15 border-[#2EC4B6] text-white'
                            : 'bg-slate-950/80 border-slate-800/90 text-slate-300 hover:border-slate-600'
                        }`}>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold whitespace-normal break-words leading-snug">
                            {entry.title}
                          </span>
                          {isUnread ? (
                            <span className="shrink-0 px-1 py-0.5 rounded bg-[#F4A261] text-slate-950 text-[8.5px] font-bold">
                              {t('tactical.newBadge')}
                            </span>
                          ) : !isCollectedThisRun ? (
                            <span className="shrink-0 px-1 py-0.5 rounded bg-slate-800 text-slate-300 text-[8px] font-bold">
                              SAVED
                            </span>
                          ) : null}
                        </div>
                        <div className="flex items-center justify-between gap-1 text-[9px] text-[#2EC4B6] mt-0.5">
                          <span className="truncate">{entry.locationLabel}</span>
                          {entry.tierBadge !== 'BASE' && (
                            <span className="text-[#FF4D6D] font-bold shrink-0">
                              [{entry.tierBadge}]
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-8 bg-[#050C10] border border-[#2EC4B6]/40 rounded p-2.5 flex flex-col min-h-0 overflow-hidden gap-2">
                {currentEntry ? (
                  <>
                    <JournalTelemetryCanvas
                      mode="lore"
                      entry={currentEntry}
                      puzzleConfig={puzzleConfig}
                      activeTape={activeTape}
                      isVoiceSpeaking={isVoiceSpeaking}
                      onClickZoom={() => {
                        gameAudio.playCrispClick();
                        setDocumentZoomOpen(true);
                      }}
                    />

                    <div className="shrink-0 rounded px-2.5 py-1.5 border bg-[#071316] border-[#2EC4B6]/35 flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-xs md:text-sm font-bold text-white truncate">
                          {currentEntry.title}
                        </h3>
                        <div className="text-[9.5px] text-slate-400 truncate">
                          {currentEntry.author} • {currentEntry.locationLabel}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {currentEntry.voiceReplay && (
                          <>
                            {!isCurrentTapePlaying ? (
                              <button
                                type="button"
                                onClick={() => {
                                  if (isCurrentTapePaused) {
                                    onResumeTape();
                                  } else {
                                    onPlayTape(
                                      currentEntry.id,
                                      currentEntry.title,
                                      currentEntry.voiceReplay!.speaker,
                                      currentEntry.voiceReplay!.script,
                                    );
                                  }
                                }}
                                className="min-h-[30px] px-2.5 py-0.5 rounded bg-[#2EC4B6] hover:bg-[#2EC4B6]/90 text-slate-950 font-bold text-[10px] flex items-center gap-1">
                                <Play size={12} />
                                <span>
                                  {isCurrentTapePaused ? 'RESUME' : 'PLAY TAPE'}
                                </span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={onPauseTape}
                                className="min-h-[30px] px-2.5 py-0.5 rounded bg-[#F4A261] hover:bg-[#F4A261]/90 text-slate-950 font-bold text-[10px] flex items-center gap-1">
                                <Pause size={12} />
                                <span>PAUSE</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                onPlayTape(
                                  currentEntry.id,
                                  currentEntry.title,
                                  currentEntry.voiceReplay!.speaker,
                                  currentEntry.voiceReplay!.script,
                                )
                              }
                              className="min-h-[30px] px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-[10px] flex items-center gap-1">
                              <RotateCw size={11} />
                              <span>REPLAY</span>
                            </button>
                            {(isCurrentTapePlaying || isCurrentTapePaused) && (
                              <button
                                type="button"
                                onClick={onStopTape}
                                className="min-h-[30px] px-2 py-0.5 rounded bg-[#D90429]/20 hover:bg-[#D90429]/35 border border-[#D90429] text-[#D90429] font-bold text-[10px]">
                                STOP
                              </button>
                            )}
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playCrispClick();
                            setDocumentZoomOpen(true);
                          }}
                          className="min-h-[30px] px-2.5 py-0.5 rounded bg-[#2EC4B6]/20 hover:bg-[#2EC4B6]/35 border border-[#2EC4B6] text-[#2EC4B6] text-[10px] font-bold tracking-wider">
                          {t('tactical.zoomInspectBtn')}
                        </button>
                        <span className="text-[9px] px-2 py-0.5 rounded bg-black/70 border border-slate-700 text-[#F4A261] font-bold shrink-0">
                          {currentEntry.dateCode}
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 min-h-0 overflow-y-auto dark-scroll touch-auto pr-1">
                      {(isCurrentTapePlaying || isCurrentTapePaused) &&
                        activeTape?.currentClauseText && (
                          <div className="mb-2 bg-[#06121A] border border-[#2EC4B6]/65 rounded px-3 py-2 text-center">
                            <div className="text-[9.5px] font-bold tracking-widest text-[#2EC4B6] mb-1">
                              ● TAPE {activeTape.clauseIndex + 1} /{' '}
                              {activeTape.totalClauses}
                            </div>
                            <KaraokeSubtitle
                              text={activeTape.currentClauseText}
                              active={isCurrentTapePlaying}
                              paused={isCurrentTapePaused}
                            />
                          </div>
                        )}
                      <div className="space-y-2 text-[12.5px] text-slate-100 leading-relaxed bg-[#04080C] border border-slate-800/80 rounded p-3">
                        {currentEntry.body.map((para, i) => (
                          <p key={i}>{para}</p>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="m-auto text-center py-8 px-4">
                    <div className="text-sm font-bold text-[#F4A261] mb-1">
                      NO {activeLoreTab.replace('_', ' ')} RECOVERED YET
                    </div>
                    <p className="text-xs text-slate-400 max-w-md">
                      Sweep Floors 1F, B1, and B2 to collect all{' '}
                      {activeRunLorePool.length} plain English Lore Files &amp;
                      Walk and Listen Tapes ({diffSpec.title}).
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </UnifiedTacticalModalShell>

        {/* DEDICATED FULL-STAGE "CLICK-TO-ZOOM" FOCUSED EVIDENCE INSPECTOR INSIDE <TacticalModalShell> */}
        {isDocumentZoomOpen &&
          !isAnomalyTab &&
          ((isRadioTab && currentRadioEntry) || (!isRadioTab && currentEntry)) && (
            <TacticalModalShell
              ariaLabel="Focused Evidence Zoom Inspector"
              title={
                (isRadioTab
                  ? currentRadioEntry?.title
                  : currentEntry?.title) ?? 'EVIDENCE INSPECTOR'
              }
              subtitle={zoomCategoryStyle.badgeLabel}
              accentColor={zoomCategoryStyle.frameBorder}
              zIndex={70}
              onClose={() => setDocumentZoomOpen(false)}
              closeLabel="CLOSE"
              headerRight={renderLiveClockPill()}
              footerLeft={
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={zoomUnlockedCount <= 1}
                    onClick={() => stepUnlockedZoomEntry(-1)}
                    className="min-w-[48px] min-h-[36px] px-3 py-1 rounded bg-[#0C121C] hover:border-[#22D3EE] disabled:opacity-35 border border-[#1E293B] text-xs font-bold text-[#22D3EE] tracking-wider">
                    PREV [◄]
                  </button>
                  <span className="text-xs text-slate-300 font-bold px-1.5">
                    {zoomCurrentPos} / {zoomUnlockedCount} UNLOCKED
                  </span>
                  <button
                    type="button"
                    disabled={zoomUnlockedCount <= 1}
                    onClick={() => stepUnlockedZoomEntry(1)}
                    className="min-w-[48px] min-h-[36px] px-3 py-1 rounded bg-[#0C121C] hover:border-[#22D3EE] disabled:opacity-35 border border-[#1E293B] text-xs font-bold text-[#22D3EE] tracking-wider">
                    NEXT [►]
                  </button>
                </div>
              }>
              <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
                <div className="shrink-0">
                  <JournalTelemetryCanvas
                    mode={isRadioTab ? 'radio' : 'lore'}
                    entry={isRadioTab ? null : currentEntry}
                    radioEntry={isRadioTab ? currentRadioEntry : null}
                    puzzleConfig={puzzleConfig}
                    activeTape={activeTape}
                    isVoiceSpeaking={isVoiceSpeaking}
                    zoomScale
                  />
                </div>

                <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] font-bold tracking-wider text-slate-400">
                    {isRadioTab
                      ? currentRadioEntry?.frequencyLabel
                      : `${currentEntry?.author ?? ''} • ${currentEntry?.locationLabel ?? ''}`}
                  </div>

                  {isRadioTab && currentRadioEntry && onReplayRadioIntel ? (
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        onReplayRadioIntel(currentRadioEntry);
                      }}
                      className="min-h-[36px] px-3 py-1 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 text-[#06090F] font-bold text-xs tracking-wider flex items-center gap-1.5">
                      <Volume2 size={14} />
                      <span>[REPLAY VOICE BRIEFING]</span>
                    </button>
                  ) : !isRadioTab && currentEntry?.voiceReplay ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (isCurrentTapePlaying) {
                            onPauseTape();
                          } else if (isCurrentTapePaused) {
                            onResumeTape();
                          } else {
                            onPlayTape(
                              currentEntry.id,
                              currentEntry.title,
                              currentEntry.voiceReplay!.speaker,
                              currentEntry.voiceReplay!.script,
                            );
                          }
                        }}
                        className="min-h-[36px] px-3 py-1 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 text-[#06090F] font-bold text-xs tracking-wider flex items-center gap-1.5">
                        {isCurrentTapePlaying ? (
                          <>
                            <Pause size={14} />
                            <span>[PAUSE TAPE]</span>
                          </>
                        ) : (
                          <>
                            <Play size={14} />
                            <span>
                              {isCurrentTapePaused ? '[RESUME TAPE]' : '[PLAY TAPE]'}
                            </span>
                          </>
                        )}
                      </button>
                      {(isCurrentTapePlaying || isCurrentTapePaused) && (
                        <button
                          type="button"
                          onClick={onStopTape}
                          className="min-h-[36px] px-3 py-1 rounded bg-[#EF4444]/20 hover:bg-[#EF4444]/35 border border-[#EF4444] text-[#FCA5A5] font-bold text-xs tracking-wider">
                          [STOP TAPE]
                        </button>
                      )}
                    </div>
                  ) : null}
                </div>

                <div className="flex-1 min-h-0 h-full overflow-y-auto dark-scroll touch-auto rounded border border-[#1E293B] bg-[#06090F] p-4 pr-2">
                  {isRadioTab && currentRadioEntry && isVoiceSpeaking && activeTape === null && (
                    <div className="mb-3 bg-[#08131B] border border-[#2EC4B6]/65 rounded px-3 py-2 text-center">
                      <KaraokeSubtitle
                        text={stripAllTacticalTags(
                          currentRadioEntry.voiceScript,
                        )}
                        active={true}
                      />
                    </div>
                  )}
                  {!isRadioTab &&
                    (isCurrentTapePlaying || isCurrentTapePaused) &&
                    activeTape?.currentClauseText && (
                      <div className="mb-3 bg-[#08131B] border border-[#2EC4B6]/65 rounded px-3 py-2 text-center">
                        <KaraokeSubtitle
                          text={activeTape.currentClauseText}
                          active={isCurrentTapePlaying}
                          paused={isCurrentTapePaused}
                        />
                      </div>
                    )}
                  <div
                    className="text-slate-100 space-y-3"
                    style={{fontSize: '16px', lineHeight: 1.7}}>
                    {isRadioTab && currentRadioEntry ? (
                      <p>
                        &ldquo;
                        {stripAllTacticalTags(currentRadioEntry.voiceScript)}
                        &rdquo;
                      </p>
                    ) : (
                      currentEntry?.body.map((para, pIdx) => (
                        <p key={pIdx}>{para}</p>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </TacticalModalShell>
          )}
      </>
    );
  }

  // ===========================================================================
  // 4. PUZZLE D — MAIN ATRIUM 3-EMBLEM PEDESTAL (DIRECT / GLYPH RINGS / PRISM)
  // ===========================================================================
  if (modal === 'STATUE_PEDESTAL') {
    return (
      <TacticalModalShell
        ariaLabel="Main Atrium 3-Emblem Pedestal Interlock"
        title="MAIN ATRIUM — 3-EMBLEM PEDESTAL INTERLOCK"
        subtitle={
          statueSolved
            ? operativeId === 'elena'
              ? 'LOCKDOWN OVERRIDDEN • B1 SERVICE LIFT RECALLED TO 1F!'
              : 'INTERLOCK ENGAGED • B1 SERVICE LIFT READY FOR DESCENT!'
            : difficulty === 'standard'
              ? 'DIRECT MEDALLION INSERTION'
              : difficulty === 'hardcore'
                ? 'ASTRONOMICAL GLYPH RING ALIGNMENT'
                : 'PRISM LIGHT-BEAM REFRACTION'
        }
        icon={<Sparkles size={20} className="text-[#F59E0B]" />}
        accentColor="#F59E0B"
        zIndex={60}
        onClose={onClose}
        closeLabel="CLOSE"
        headerRight={renderLiveClockPill()}
        footerLeft={
          <span>
            SEATED:{' '}
            <strong className="text-[#22D3EE]">
              {statueSolved ? 3 : socketedEmblems.length} / 3
            </strong>
          </span>
        }>
        <AtriumPedestalMultiPuzzle
          embedded
          operativeId={operativeId}
          difficulty={difficulty}
          puzzleConfig={puzzleConfig}
          ownedEmblems={ownedEmblems}
          socketedEmblems={socketedEmblems}
          pedestalSockets={pedestalSockets}
          statueSolved={statueSolved}
          collectedLoreIds={collectedLoreIds}
          inspectedIds={inspectedIds}
          onUpdatePedestalSockets={onUpdatePedestalSockets}
          onForceSolvePedestal={onForceSolvePedestal}
          onClose={onClose}
        />
      </TacticalModalShell>
    );
  }

  // ===========================================================================
  // 5. PUZZLE B — B1 GENERATOR POWER RESTORATION (3-SUM / BUSBAR / POLARITY)
  // ===========================================================================
  if (modal === 'GENERATOR_BREAKER') {
    const hasFuse =
      ownedKeyItems.includes('copper_wire') ||
      ownedKeyItems.includes('fuse_400a') ||
      b1AirlockPhase === 'RESCUED' ||
      generatorPowered;
    return (
      <TacticalModalShell
        ariaLabel="B1 Main Generator Power Restoration"
        title="B1 GENERATOR — 480V VOLTAGE ROUTING"
        subtitle={
          difficulty === 'standard'
            ? '3-BREAKER VOLTAGE SUM'
            : difficulty === 'hardcore'
              ? 'COPPER BUSBAR BYPASS ROUTING'
              : 'DUAL POLARITY SUB-GRID [60s STALKER ALERT]'
        }
        icon={<Zap size={20} className="text-[#F59E0B]" />}
        accentColor="#F59E0B"
        zIndex={60}
        onClose={onClose}
        closeLabel="CLOSE"
        headerRight={renderLiveClockPill()}
        footerLeft={
          <span>
            480V POWER:{' '}
            <strong
              className={
                generatorPowered ? 'text-[#22D3EE]' : 'text-[#F59E0B]'
              }>
              {generatorPowered ? 'ONLINE' : 'OFFLINE'}
            </strong>
          </span>
        }>
        <GeneratorMultiPuzzle
          embedded
          difficulty={difficulty}
          puzzleConfig={puzzleConfig}
          hasFuse={hasFuse}
          generatorPowered={generatorPowered}
          collectedLoreIds={collectedLoreIds}
          inspectedIds={inspectedIds}
          onRestoreGeneratorPower={onRestoreGeneratorPower}
          onTriggerBioWardenAlert={onTriggerBioWardenAlert}
          onClose={onClose}
        />
      </TacticalModalShell>
    );
  }

  // ===========================================================================
  // 6. PUZZLE C — B2-05 SYNTHESIS CENTRIFUGE (CRYO-NECROSIS NEUTRALIZER)
  // ===========================================================================
  if (modal === 'CHEM_SYNTHESIZER') {
    const hasValve =
      ownedKeyItems.includes('cryo_catalyst_base') ||
      ownedKeyItems.includes('master_cryo_catalyst') ||
      ownedKeyItems.includes('valve_handle') ||
      synthesizerUsed;
    const hasReagent =
      ownedKeyItems.includes('botanical_extract') ||
      ownedKeyItems.includes('chem_reagent') ||
      synthesizerUsed;
    return (
      <TacticalModalShell
        ariaLabel="B2 Cryo-Lab Herbicide Synthesizer"
        title="B2-05 SYNTHESIS CENTRIFUGE"
        subtitle={
          difficulty === 'standard'
            ? '2-REAGENT DIRECT pH MIX'
            : difficulty === 'hardcore'
              ? 'THERMAL-PRESSURE DISTILLATION'
              : 'SEQUENTIAL CATALYST TITRATION'
        }
        icon={<Activity size={20} />}
        accentColor="#22D3EE"
        zIndex={60}
        onClose={onClose}
        closeLabel="CLOSE"
        headerRight={renderLiveClockPill()}
        footerLeft={
          <span>
            CATALYST STATUS:{' '}
            <strong className="text-[#22D3EE]">
              {synthesizerUsed ? 'SYNTHESIZED' : b2SynthCyclePhase}
            </strong>
          </span>
        }>
        <HerbicideMultiPuzzle
          embedded
          difficulty={difficulty}
          puzzleConfig={puzzleConfig}
          hasValve={hasValve}
          hasReagent={hasReagent}
          synthesizerUsed={synthesizerUsed}
          b2SynthCyclePhase={b2SynthCyclePhase}
          b2SynthCycleSec={b2SynthCycleSec}
          collectedLoreIds={collectedLoreIds}
          inspectedIds={inspectedIds}
          onSynthesizeHerbicide={onSynthesizeHerbicide}
          onDispenseReadyNeutralizer={onDispenseReadyNeutralizer}
          onClose={onClose}
        />
      </TacticalModalShell>
    );
  }

  // ===========================================================================
  // 7. B2 CENTRAL BIO-REACTOR AEGIS-CORE SERVER OVERRIDE MODAL
  // ===========================================================================
  if (modal === 'AEGIS_OVERRIDE') {
    const isElena = operativeId === 'elena';
    return (
      <TacticalModalShell
        ariaLabel="AEGIS-CORE Server Override Console"
        title="AEGIS-CORE SERVER OVERRIDE CONSOLE"
        subtitle="SUB-LEVEL B2 • CENTRAL BIO-REACTOR CORE"
        icon={<Shield size={20} className="text-[#EF4444]" />}
        accentColor="#EF4444"
        zIndex={60}
        onClose={onClose}
        closeLabel="CLOSE"
        headerRight={renderLiveClockPill()}
        footerLeft={<span>B2-13 REACTOR TERMINAL</span>}>
        <div className="h-full flex items-center justify-center">
          <div className="w-full max-w-2xl bg-[#06090F] border border-[#1E293B] rounded-lg p-6 space-y-4">
            <div className="px-2.5 py-1 rounded bg-[#EF4444]/15 border border-[#EF4444] text-[#EF4444] text-[11px] font-bold tracking-widest inline-block">
              SUB-LEVEL B2 • CENTRAL BIO-REACTOR CORE
            </div>
            <p className="text-[14px] text-slate-200 leading-relaxed">
              {aegisOverrideComplete
                ? 'AEGIS-CORE lockdown clamps have been severed! Proceed south into the Emergency Freight Elevator to extract to the surface.'
                : isElena
                  ? "SCENARIO B PROTOCOL: Copy Dr. Thorne's Strain-09 genome evidence to encrypted storage, sever Overwatch thermite lockouts, and unlock the south Emergency Freight Elevator!"
                  : "SCENARIO A PROTOCOL: Abort Commander Hale's premature detonation trap, trigger localized cryo-containment scrub, and unlock the south Emergency Freight Elevator!"}
            </p>
            {!aegisOverrideComplete && (
              <button
                type="button"
                autoFocus
                onClick={onEngageAegisOverride}
                className="w-full min-h-[48px] px-4 py-2.5 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 text-[#06090F] font-bold text-[13px] tracking-wider flex items-center justify-center gap-2">
                <Sparkles size={16} />
                <span>
                  {isElena
                    ? 'EXTRACT GENOME & UNLOCK FREIGHT LIFT'
                    : 'ABORT TRAP & UNLOCK FREIGHT LIFT'}
                </span>
              </button>
            )}
          </div>
        </div>
      </TacticalModalShell>
    );
  }

  // ===========================================================================
  // 7b. B2-10 REACTOR CONTROL BRIDGE — BULKHEAD MASTER CONSOLE & TACTICAL SCAN
  // ===========================================================================
  if (modal === 'B210_BRIDGE_CONSOLE') {
    return (
      <TacticalModalShell
        ariaLabel="B2-10 Reactor Control Bridge Master Console"
        title="RING & REACTOR BLAST DOORS UNSEALED"
        subtitle="B2-10 REACTOR CONTROL BRIDGE • MASTER CONSOLE"
        icon={<Activity size={20} />}
        accentColor="#22D3EE"
        zIndex={60}
        onClose={onClose}
        closeLabel="CLOSE"
        headerRight={renderLiveClockPill()}
        footerLeft={<span>TACTICAL BIOMETRIC DIAGNOSTIC • B2-13</span>}>
        <div className="h-full flex items-center justify-center">
          <div className="w-full max-w-2xl bg-[#06090F] border border-[#1E293B] rounded-lg p-5 space-y-4">
            <div className="text-[11px] font-bold tracking-widest text-[#EF4444]">
              ● TACTICAL BIOMETRIC DIAGNOSTIC • B2-13 CORE TENDRILS
            </div>
            <svg
              viewBox="0 0 320 76"
              className="w-full h-auto rounded bg-[#0C121C] border border-[#1E293B]"
              aria-hidden="true">
              <path
                d="M 24 58 Q 108 16 196 42 T 296 30"
                fill="none"
                stroke="#4C1D3D"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <circle
                cx="196"
                cy="42"
                r="14"
                fill="#FF1E42"
                stroke="#FFF3B0"
                strokeWidth="2.2"
              />
              <circle cx="196" cy="42" r="5" fill="#FFF3B0" />
              <line
                x1="196"
                y1="14"
                x2="196"
                y2="24"
                stroke="#22D3EE"
                strokeWidth="2"
              />
              <text
                x="196"
                y="11"
                textAnchor="middle"
                fill="#22D3EE"
                fontSize="8.5"
                fontWeight="bold"
                fontFamily="monospace">
                STRIKE CRIMSON CYST NODE!
              </text>
            </svg>
            <p className="text-[13.5px] text-slate-200 leading-relaxed">
              <strong className="text-[#F59E0B]">WEAKPOINT IDENTIFIED:</strong>{' '}
              Bio-Reactor core tendrils{' '}
              <strong className="text-[#EF4444]">
                snap immediately when their glowing crimson cyst nodes are
                struck
              </strong>
              ! Inject the{' '}
              <strong className="text-[#22D3EE]">
                Cryo-Necrosis Neutralizer
              </strong>{' '}
              in <strong className="text-white">B2-13</strong> to shatter Apex
              Bio-Warden regeneration before boarding{' '}
              <strong className="text-white">B2-15</strong>!
            </p>
          </div>
        </div>
      </TacticalModalShell>
    );
  }

  // ===========================================================================
  // 7c. B2-14 -> B2-15 UN-NEUTRALIZED FREIGHT ELEVATOR WARNING MODAL
  // ===========================================================================
  if (modal === 'UNNEUTRALIZED_ELEVATOR_WARNING') {
    return (
      <TacticalModalShell
        ariaLabel="Critical Containment Warning"
        title="MOTHER-STRAIN BIO-REACTOR STILL ACTIVE"
        subtitle="CRITICAL CONTAINMENT WARNING • B2-13 NOT NEUTRALIZED"
        icon={<Shield size={20} className="text-[#EF4444]" />}
        accentColor="#EF4444"
        zIndex={60}
        onClose={onClose}
        closeLabel="STEP BACK"
        headerRight={renderLiveClockPill()}
        footerLeft={<span>WARNING: UNNEUTRALIZED CORE</span>}>
        <div className="h-full flex items-center justify-center">
          <div className="w-full max-w-2xl bg-[#06090F] border border-[#EF4444]/60 rounded-lg p-6 space-y-5">
            <p className="text-[14px] text-slate-200 leading-relaxed">
              You have <strong className="text-[#EF4444]">NOT injected</strong>{' '}
              the{' '}
              <strong className="text-[#22D3EE]">
                Cryo-Necrosis Neutralizer
              </strong>{' '}
              into the{' '}
              <strong className="text-white">
                B2-13 Central Bio-Reactor Core
              </strong>
              ! Boarding B2-15 now leaves the Apex Bio-Warden&apos;s regenerative
              carapace <strong className="text-[#EF4444]">UNBROKEN</strong> and
              risks a{' '}
              <strong className="text-[#F59E0B]">
                Contamination Breach (Bad Ending A)
              </strong>
              !
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[48px] px-4 py-2.5 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 text-[#06090F] font-bold text-xs tracking-wider">
                STEP BACK [RECOMMENDED]
              </button>
              <button
                type="button"
                onClick={() => onConfirmBoardUnneutralizedElevator?.()}
                className="min-h-[48px] px-4 py-2.5 rounded bg-[#EF4444]/20 hover:bg-[#EF4444]/35 border border-[#EF4444] text-[#FCA5A5] font-bold text-xs tracking-wider">
                BOARD B2-15 ANYWAY [EMERGENCY ESCAPE]
              </button>
            </div>
          </div>
        </div>
      </TacticalModalShell>
    );
  }

  // ===========================================================================
  // 8. B2 EMERGENCY FREIGHT ELEVATOR — SURFACE EXTRACTION SUMMARY
  // ===========================================================================
  if (modal === 'SURFACE_EXTRACTION' || modal === 'B1_ELEVATOR_READY') {
    const opSpec = OPERATIVE_SPECS[operativeId];
    const {rank, color: rankColor} = computeCompletionRank(
      elapsedSeconds,
      collectedLoreIds.length,
    );
    const hasLedgerNow = checkHasMasterLedger({
      ownedKeyItems,
      inventory,
      storage,
      pickups,
    });
    const projectedEndingId = evaluateZeroHourEnding({
      neutralizerInjected,
      hasMasterLedger: hasLedgerNow,
      partnerState,
      difficulty,
      plotLoreCount: plotCollectedCount,
    });
    const projectedMeta = ENDING_REGISTRY[projectedEndingId];
    const unlockedEndingsCount = loadUnlockedEndings().length;
    const totalUpgrades =
      upgrades.pouchCount +
      (upgrades.holsterStrapUnlocked ? 1 : 0) +
      upgrades.bioStimCount +
      upgrades.fieldManualCount +
      upgrades.enduranceStimCount;

    return (
      <TacticalModalShell
        ariaLabel="Surface Extraction Readiness"
        title="EMERGENCY FREIGHT ELEVATOR ONLINE"
        subtitle="THE CRADLE • SURFACE EXTRACTION READY"
        icon={<Sparkles size={20} />}
        accentColor="#22D3EE"
        zIndex={60}
        onClose={onClose}
        closeLabel="KEEP EXPLORING"
        headerRight={renderLiveClockPill()}
        footerLeft={
          <span>
            PROJECTED ROUTE:{' '}
            <strong style={{color: projectedMeta.accentColor}}>
              #{projectedMeta.numberPadded} ({projectedMeta.shortTitle})
            </strong>
          </span>
        }
        footerRight={
          <button
            type="button"
            autoFocus
            onClick={onCompleteMissionVictory}
            style={{fontFamily: DESIGN_TOKENS.fonts.display}}
            className="min-h-[40px] px-5 py-1.5 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 text-[#06090F] font-bold text-xs tracking-wider flex items-center gap-2">
            <Sparkles size={15} />
            <span>ASCEND TO SURFACE &amp; COMPLETE MISSION</span>
          </button>
        }>
        <div className="h-full overflow-y-auto pr-2 dark-scroll touch-auto flex items-center justify-center">
          <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#06090F] border border-[#1E293B] rounded-lg p-4 space-y-2 text-[13px]">
              <div className="text-[12px] font-bold text-[#22D3EE] tracking-widest border-b border-[#1E293B] pb-1.5">
                EXTRACTION READINESS BRIEFING
              </div>
              <p className="text-slate-300 leading-relaxed">
                AEGIS-CORE containment override verified. Ascend to The Cradle
                Surface Heliport before Zero Hour to finalize your{' '}
                {opSpec.scenarioCode} dossier, or keep exploring 1F, B1, and B2
                for remaining lore &amp; Zapping gear.
              </p>
              <div className="pt-2 border-t border-[#1E293B] flex justify-between">
                <span className="text-slate-400">Projected Tactical Rank:</span>
                <span className="font-bold text-base" style={{color: rankColor}}>
                  RANK [{rank}]
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Endings • Upgrades:</span>
                <span className="font-bold text-white">
                  {unlockedEndingsCount}/12 • {totalUpgrades} MODS
                </span>
              </div>
            </div>

            <div className="bg-[#06090F] border border-[#1E293B] rounded-lg p-4 space-y-2 text-[13px]">
              <div className="text-[12px] font-bold text-[#94A3B8] tracking-widest border-b border-[#1E293B] pb-1.5">
                RUN VERIFICATION TELEMETRY
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Operative &amp; Route:</span>
                <span className="font-bold text-[#22D3EE]">
                  {getOperativeText(operativeId).name} ({opSpec.scenarioCode})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Difficulty Protocol:</span>
                <span className="font-bold" style={{color: diffSpec.accentColor}}>
                  {getDifficultyText(difficulty).title}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Lore Archive:</span>
                <span className="font-bold text-[#F59E0B]">
                  {collectedLoreIds.length} / {activeRunLorePool.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">
                  Partner ({operativeId === 'vance' ? 'Dr. Rostova' : 'M. Vance'}):
                </span>
                <span className="font-bold text-[#22D3EE]">{partnerState}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">B2-12 Master Ledger:</span>
                <span
                  className={`font-bold ${
                    hasLedgerNow ? 'text-[#22D3EE]' : 'text-slate-400'
                  }`}>
                  {hasLedgerNow ? 'SECURED ✓' : 'MISSING (IN B2-12)'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </TacticalModalShell>
    );
  }

  // ===========================================================================
  // 9. SAFE ROOM LINKED STORAGE CHEST (SHARED ACROSS 1F, B1 & B2!)
  // ===========================================================================
  if (modal === 'STORAGE') {
    const storedVaultCount = storage.reduce(
      (acc, sl) => acc + (sl ? 1 : 0),
      0,
    );
    return (
      <TacticalModalShell
        ariaLabel="Safe Room Linked Storage Chest"
        title={t('tactical.storageTitle')}
        subtitle={t('tactical.storageSub')}
        icon={<Package size={20} className="text-[#F59E0B]" />}
        accentColor="#F59E0B"
        zIndex={60}
        onClose={onClose}
        closeLabel="CLOSE"
        headerRight={renderLiveClockPill()}
        footerLeft={
          statusFeedback ? (
            <span className="text-[#22D3EE] font-semibold truncate">
              &gt; {statusFeedback}
            </span>
          ) : (
            <span>SYNCED ACROSS 1F BREAKROOM · B1 DARKROOM · B2 BUNK</span>
          )
        }>
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
          <div className="bg-[#06090F] border border-[#1E293B] rounded-lg p-3.5 flex flex-col min-h-0">
            <div className="shrink-0 text-xs font-bold text-[#22D3EE] mb-2 tracking-wider">
              {t('tactical.backpackVaultTitle')} ({inventory.length})
            </div>
            <div className="flex-1 min-h-0 h-full overflow-y-auto dark-scroll pr-2 touch-auto grid grid-cols-4 gap-2 content-start">
              {inventory.map((slot, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (!slot) return;
                    const msg = onDepositToStorage(idx);
                    setStatusFeedback(msg);
                  }}
                  className="h-24 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] flex items-center justify-center transition-colors">
                  {renderSlotItemIcon(slot)}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#06090F] border border-[#1E293B] rounded-lg p-3.5 flex flex-col min-h-0">
            <div className="shrink-0 text-xs font-bold text-[#F59E0B] mb-2 tracking-wider">
              {t('tactical.linkedVaultTitle')} ({storedVaultCount} STORED · ∞ SLOTS)
            </div>
            <div className="flex-1 min-h-0 h-full overflow-y-auto dark-scroll pr-2 touch-auto grid grid-cols-4 gap-2 content-start">
              {storage.map((slot, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (!slot) return;
                    const msg = onWithdrawFromStorage(idx);
                    setStatusFeedback(msg);
                  }}
                  className="h-24 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#F59E0B] flex items-center justify-center transition-colors">
                  {renderSlotItemIcon(slot)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </TacticalModalShell>
    );
  }

  // ===========================================================================
  // 10. SAFE ROOM RETRO CRT SAVE TERMINAL (1F, B1, B2)
  // ===========================================================================
  if (modal === 'CRT_SAVE' || modal === 'RECON_SUMMARY') {
    const saveDiskCount = countItemInSlots(inventory, 'save_disk');
    const opText = getOperativeText(operativeId);
    const diffLoc = getDifficultyText(difficulty);
    void locale;

    return (
      <TacticalModalShell
        ariaLabel={t('tactical.crtOsTitle')}
        title={t('tactical.crtOsTitle')}
        subtitle={`${activeProfile.callsign} • ${opText.name} • ${diffLoc.shortBadge}`}
        icon={<Shield size={20} />}
        accentColor="#22D3EE"
        zIndex={60}
        onClose={onClose}
        closeLabel="CLOSE"
        headerRight={renderLiveClockPill()}
        footerLeft={
          statusFeedback ? (
            <span className="text-[#22D3EE] font-semibold truncate">
              &gt; {statusFeedback}
            </span>
          ) : (
            <span>CHRONOMETER PAUSED AT CRT TERMINAL</span>
          )
        }>
        <div className="h-full overflow-y-auto pr-2 dark-scroll touch-auto flex items-center justify-center">
          <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            <div className="md:col-span-7 bg-[#06090F] border border-[#1E293B] rounded-lg p-4 space-y-2.5 text-[13px]">
              <div className="flex items-center justify-between font-bold text-slate-200 border-b border-[#1E293B] pb-2">
                <span className="text-[#22D3EE]">FACILITY PROGRESS</span>
                <span style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  {zeroHourLive.clockText} ({zeroHourLive.remainingSubLabel})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#94A3B8]">
                  {t('tactical.sectorsExplored')}
                </span>
                <span className="text-white font-bold">
                  {
                    visitedRooms.filter(
                      (r) =>
                        r !== 'sector_00' &&
                        !isDevSandboxRoom(r) &&
                        !r.startsWith('ext_'),
                    ).length
                  }{' '}
                  / {TOTAL_FACILITY_ROOMS}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#94A3B8]">B1 Service Lift / Power:</span>
                <span className="text-[#22D3EE] font-bold">
                  {generatorPowered
                    ? 'POWERED'
                    : statueSolved
                      ? 'B1 UNLOCKED'
                      : '1F ACTIVE'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#94A3B8]">B2 Core / Extraction:</span>
                <span className="text-[#F59E0B] font-bold">
                  {aegisOverrideComplete
                    ? 'LIFT READY'
                    : vinesCleared
                      ? 'CORE BREACHED'
                      : 'SEALED'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#94A3B8]">
                  {getOperativeText(operativeId === 'vance' ? 'elena' : 'vance').shortName}:
                </span>
                <span className="font-bold text-[#22D3EE]">
                  {getPartnerStateLabel(partnerState)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#94A3B8]">
                  {t('tactical.plotEvidenceLabel')}
                </span>
                <span className="text-slate-200 font-bold">
                  {collectedLoreIds.length} / {activeRunLorePool.length}
                </span>
              </div>
            </div>

            <div className="md:col-span-5 bg-[#06090F] border border-[#1E293B] rounded-lg p-4 flex flex-col justify-between gap-3">
              <div className="space-y-2 text-[13px]">
                <div className="text-[12px] font-bold text-[#94A3B8] tracking-widest border-b border-[#1E293B] pb-1.5">
                  MANUAL CRT TERMINAL SAVE
                </div>
                {diffSpec.unlimitedManualSaves ? (
                  <div className="text-[#22D3EE] font-semibold">
                    UNLIMITED CRT SAVE TAPES • AUTO CHECKPOINTS ON
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div
                      className="font-bold"
                      style={{
                        color:
                          difficulty === 'nightmare' ? '#EF4444' : '#F59E0B',
                      }}>
                      {diffSpec.saveMediaLabel}
                    </div>
                    <div className="text-slate-300">
                      CRT Save Tapes Carried:{' '}
                      <strong className="text-[#22D3EE]">{saveDiskCount}</strong>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    const res = onSaveAtTerminal();
                    setStatusFeedback(res.message);
                  }}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 text-[#06090F] font-bold text-xs tracking-wider flex items-center justify-center gap-2">
                  <Shield size={16} />
                  <span>
                    {diffSpec.unlimitedManualSaves
                      ? t('tactical.writeSaveUnlimited')
                      : t('tactical.writeSaveTape')}
                  </span>
                </button>

                {aegisOverrideComplete && (
                  <button
                    type="button"
                    onClick={onCompleteMissionVictory}
                    className="w-full min-h-[48px] px-4 py-2.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#22D3EE] text-[#22D3EE] font-bold text-xs tracking-wider flex items-center justify-center gap-2">
                    <Sparkles size={16} />
                    <span>TRANSMIT EXTRACTION LOG (VICTORY)</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </TacticalModalShell>
    );
  }

  // ===========================================================================
  // 11. PUZZLE A — EAST MED SUPPLY LOCKER & B1 SURVEILLANCE VAULT SAFE MODALS
  // ===========================================================================
  if (modal === 'LOCKER_KEYPAD') {
    return (
      <TacticalModalShell
        ariaLabel="East Medical Supply Locker Security Access"
        title="1F-06 MEDICAL TRIAGE — PUZZLE A SECURITY LOCKER"
        subtitle={
          difficulty === 'standard'
            ? '3-DIGIT ROTARY'
            : difficulty === 'hardcore'
              ? '4-PIN WIRE-BRIDGE'
              : 'CRT OSCILLOSCOPE TUNER'
        }
        icon={<Shield size={20} className="text-[#F59E0B]" />}
        accentColor="#F59E0B"
        zIndex={60}
        onClose={onClose}
        closeLabel="CLOSE"
        headerRight={renderLiveClockPill()}
        footerLeft={
          <span>
            LOCKER STATUS:{' '}
            <strong
              className={
                lockerUnlocked ? 'text-[#22D3EE]' : 'text-[#F59E0B]'
              }>
              {lockerUnlocked ? 'UNLOCKED' : 'SEALED'}
            </strong>
          </span>
        }>
        <SupplyLockerMultiPuzzle
          embedded
          difficulty={difficulty}
          puzzleConfig={puzzleConfig}
          lockerUnlocked={lockerUnlocked}
          collectedLoreIds={collectedLoreIds}
          inspectedIds={inspectedIds}
          onUnlockSuccess={() => onUnlockLocker(puzzleConfig.lockerPin)}
          onClose={onClose}
        />
      </TacticalModalShell>
    );
  }

  if (modal === 'CCTV_MONITOR') {
    return (
      <TacticalModalShell
        ariaLabel="1F-10 Live Multi-Feed CCTV Security Matrix"
        title="1F-10 SECURITY OPS — LIVE MULTI-FEED CCTV MATRIX"
        subtitle="1F-05 Greenhouse · 1F-06 Triage · 1F-08 Quarantine · 1F-04 Atrium"
        icon={<Activity size={20} />}
        accentColor="#22D3EE"
        zIndex={60}
        onClose={onClose}
        closeLabel="CLOSE"
        headerRight={renderLiveClockPill()}
        footerLeft={
          <div className="flex flex-wrap items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF2442] inline-block" />
              <span>RED/LIME PULSE: Hostile Bio-Signature</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFF3B0] inline-block" />
              <span>GOLD/CYAN: Uncollected Item / Evidence</span>
            </span>
          </div>
        }>
        <div className="h-full flex items-center justify-center overflow-hidden">
          <canvas
            ref={cctvCanvasRef}
            className="max-w-full max-h-full rounded border border-[#1E293B] bg-[#03070B] block"
            style={{aspectRatio: '760 / 380'}}
          />
        </div>
      </TacticalModalShell>
    );
  }

  if (modal === 'SURVEILLANCE_SAFE' || modal === 'DIRECTOR_WALL_SAFE') {
    const isDirSafe = modal === 'DIRECTOR_WALL_SAFE';
    const isUnlockedNow = isDirSafe
      ? directorSafeUnlocked
      : surveillanceSafeUnlocked;
    const hasDirLedgerClue =
      inspectedIds.includes('hs_f109_ledgers') ||
      collectedLoreIds.includes('lore_03_budget_invoice');
    const hasSurvClue =
      b1FilmDeveloped ||
      ownedKeyItems.includes('developed_vault_photo') ||
      (difficulty !== 'nightmare' &&
        collectedLoreIds.includes('lore_20_darkroom_steps'));
    const keys = [
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      'CLEAR',
      '0',
      'ENTER',
    ];

    const handleKeyClick = (k: string) => {
      if (isUnlockedNow) return;
      if (k === 'CLEAR') {
        gameAudio.playCrispClick();
        setPinInput('');
        setStatusFeedback('');
        return;
      }
      if (k === 'ENTER') {
        if (pinInput.length < 4) {
          gameAudio.playErrorBuzz();
          setStatusFeedback('ENTER ALL 4 DIGITS BEFORE PRESSING ENTER.');
          return;
        }
        const res =
          isDirSafe && onUnlockDirectorSafe
            ? onUnlockDirectorSafe(pinInput)
            : onUnlockSurveillanceSafe(pinInput);
        setStatusFeedback(res.message);
        if (!res.ok) setPinInput('');
        return;
      }
      if (pinInput.length < 4) {
        gameAudio.playTone({
          type: 'sine',
          freq: 720 + Number(k) * 45,
          dur: 0.04,
          gain: 0.07,
        });
        setPinInput(pinInput + k);
        setStatusFeedback('');
      }
    };

    const safeTitle = isDirSafe
      ? difficulty === 'nightmare'
        ? '1F 09 DIRECTOR STUDY — WALL SAFE [SUN EMBLEM]'
        : "1F-09 DIRECTOR'S STUDY — WALL SAFE [STAR EMBLEM]"
      : difficulty === 'nightmare'
        ? 'B1 10 ARCHIVE VAULT SAFE [CRYO KEYCARD + .44 MAGNUM]'
        : 'B1 SURVEILLANCE — VAULT SAFE [.44 MAGNUM]';

    return (
      <TacticalModalShell
        ariaLabel={safeTitle}
        title={safeTitle}
        subtitle={
          isDirSafe
            ? 'Executive Wall Safe Security Keypad'
            : 'Sub-Level B1 Heavy Vault Keypad'
        }
        icon={<Shield size={20} className="text-[#F59E0B]" />}
        accentColor="#F59E0B"
        zIndex={60}
        onClose={onClose}
        closeLabel="CLOSE"
        headerRight={renderLiveClockPill()}
        footerLeft={
          statusFeedback ? (
            <span className="text-[#F59E0B] font-semibold truncate">
              &gt; {statusFeedback}
            </span>
          ) : (
            <span>ENTER 4-DIGIT CIPHER ON KEYPAD OR KEYBOARD</span>
          )
        }>
        <div className="h-full overflow-y-auto pr-2 dark-scroll touch-auto flex items-center justify-center">
          <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-6 bg-[#06090F] border border-[#1E293B] rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-4 gap-2 bg-[#0C121C] border border-[#1E293B] rounded p-2.5">
                {[0, 1, 2, 3].map((pos) => {
                  const ch = isUnlockedNow ? '✓' : (pinInput[pos] ?? '_');
                  return (
                    <div
                      key={pos}
                      className={`h-12 rounded border flex items-center justify-center text-xl font-bold ${
                        isUnlockedNow
                          ? 'border-[#22D3EE] text-[#22D3EE] bg-[#22D3EE]/15'
                          : pinInput[pos]
                            ? 'border-[#F59E0B] text-[#FFF3B0] bg-[#06090F]'
                            : 'border-[#1E293B] text-slate-600 bg-black/50'
                      }`}>
                      {ch}
                    </div>
                  );
                })}
              </div>

              {!isUnlockedNow ? (
                <div className="grid grid-cols-3 gap-2">
                  {keys.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => handleKeyClick(k)}
                      className={`min-h-[48px] rounded border font-bold text-xs flex items-center justify-center gap-1 ${
                        k === 'ENTER'
                          ? 'bg-[#22D3EE]/20 border-[#22D3EE] text-[#22D3EE]'
                          : k === 'CLEAR'
                            ? 'bg-[#EF4444]/20 border-[#EF4444]/70 text-[#FCA5A5]'
                            : 'bg-[#0C121C] border-[#1E293B] hover:border-[#334155] text-sm text-slate-100'
                      }`}>
                      {k === 'ENTER' ? (
                        <>
                          <Check size={14} />
                          <span>ENTER</span>
                        </>
                      ) : (
                        k
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="py-6 text-center text-[#22D3EE] font-bold text-sm">
                  ✓ SAFE UNLOCKED &amp; CONTENTS SECURED
                </div>
              )}
            </div>

            <div className="md:col-span-6 bg-[#06090F] border border-[#1E293B] rounded-lg p-4 space-y-3 text-[13px]">
              <div className="text-[12px] font-bold tracking-widest text-[#F59E0B] border-b border-[#1E293B] pb-1.5">
                CIPHER TELEMETRY &amp; FIELD CLUE
              </div>
              {isDirSafe ? (
                hasDirLedgerClue ? (
                  <div className="text-slate-200 space-y-1">
                    <div className="font-bold text-[#22D3EE]">
                      AEGIS-VANGUARD LEDGER MARGIN CIPHER:
                    </div>
                    <div className="font-bold text-[#FFF3B0] text-lg">
                      STUDY SAFE PIN: [{puzzleConfig.directorSafePin}]
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-300 leading-relaxed">
                    Inspect the{' '}
                    <strong className="text-[#F59E0B]">
                      Aegis-Vanguard Black-Budget Ledgers
                    </strong>{' '}
                    on the Mahogany Desk right here in 1F-09 to reveal this
                    run&apos;s 4-digit Safe PIN.
                  </p>
                )
              ) : hasSurvClue ? (
                <div className="text-slate-200 space-y-1">
                  <div className="font-bold text-[#22D3EE]">
                    SURVEILLANCE TIMESTAMP CIPHER DISCOVERED:
                  </div>
                  <div className="font-bold text-[#FFF3B0] text-lg">
                    VAULT PIN: [{puzzleConfig.surveillanceSafePin}]
                  </div>
                </div>
              ) : b1FilmDevelopPhase === 'DEVELOPING' ? (
                <div className="text-[#F59E0B]">
                  <strong>
                    B1 03 DARKROOM BATH DEVELOPING (
                    {formatTime(Math.ceil(b1FilmDevelopSec))} LEFT)
                  </strong>{' '}
                  • Return to B1 03 Darkroom once complete to pull the 4-digit
                  Vault PIN.
                </div>
              ) : b1FilmDevelopPhase === 'READY' ? (
                <div className="text-[#22D3EE] font-bold">
                  DEVELOPED VAULT PHOTO READY IN B1 03 DARKROOM BATH [E]!
                </div>
              ) : (
                <p className="text-slate-300 leading-relaxed">
                  Develop the{' '}
                  <strong className="text-[#F59E0B]">
                    {difficulty === 'nightmare'
                      ? 'Unexposed Surveillance Film Roll (from B1 06 Morgue)'
                      : 'Unexposed Surveillance Film Roll (from B1 05)'}
                  </strong>{' '}
                  inside the{' '}
                  <strong className="text-[#22D3EE]">
                    B1 03 Darkroom Chemical Bath [E]
                    {difficulty === 'nightmare' ? ' (03:00 Cycle)' : ''}
                  </strong>{' '}
                  to reveal this run&apos;s 4-digit Vault PIN.
                </p>
              )}
            </div>
          </div>
        </div>
      </TacticalModalShell>
    );
  }

  if (modal === 'AIRLOCK_RESCUE_PANEL') {
    const partnerName =
      operativeId === 'vance' ? 'DR. ELENA ROSTOVA' : 'AGENT MARCUS VANCE';
    const oxyPct = Math.round(clamp((b1AirlockOxygenSec / 180) * 100, 0, 100));
    const has400aFuse = ownedKeyItems.includes('fuse_400a');
    const lithiumCarried = countItemInSlots(inventory, 'lithium_battery');

    return (
      <TacticalModalShell
        ariaLabel="B1-01 Decon Airlock Override"
        title={`${partnerName} TRAPPED IN PURGE SEAL`}
        subtitle="B1-01 DECON AIRLOCK • PARTNER EVENT #1"
        icon={<Shield size={20} className="text-[#F59E0B]" />}
        accentColor="#F59E0B"
        zIndex={60}
        onClose={onClose}
        closeLabel="STEP BACK"
        headerRight={renderLiveClockPill()}
        footerLeft={
          statusFeedback ? (
            <span className="text-[#22D3EE] font-semibold truncate">
              &gt; {statusFeedback}
            </span>
          ) : (
            <span>CHAMBER O2: {oxyPct}%</span>
          )
        }>
        <div className="h-full overflow-y-auto pr-2 dark-scroll touch-auto flex items-center justify-center">
          <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 bg-[#06090F] border border-[#1E293B] rounded-lg p-4 space-y-3 text-[13px]">
              <div className="flex items-center justify-between font-bold">
                <span className="text-slate-300">CHAMBER OXYGEN GAUGE</span>
                <span
                  className={
                    oxyPct <= 30 ? 'text-[#EF4444]' : 'text-[#22D3EE]'
                  }>
                  {oxyPct}% ({formatTime(Math.ceil(b1AirlockOxygenSec))})
                </span>
              </div>
              <div className="w-full h-3 bg-[#0C121C] rounded overflow-hidden border border-[#1E293B]">
                <div
                  className="h-full transition-all duration-150"
                  style={{
                    width: `${oxyPct}%`,
                    backgroundColor:
                      oxyPct <= 30
                        ? '#EF4444'
                        : oxyPct <= 60
                          ? '#F59E0B'
                          : '#22D3EE',
                  }}
                />
              </div>
              <p className="text-slate-300 leading-relaxed">
                Choose how to unseal the toxic Decon Airlock before Chamber
                Oxygen reaches 0% (or before descending to B2):
              </p>
            </div>

            <div className="md:col-span-7 bg-[#06090F] border border-[#1E293B] rounded-lg p-4 flex flex-col justify-center gap-3">
              <button
                type="button"
                disabled={!has400aFuse}
                onClick={() => {
                  if (!onResolveAirlockFuse) return;
                  const res = onResolveAirlockFuse();
                  setStatusFeedback(res.message);
                  if (res.ok) onClose();
                }}
                className="w-full min-h-[64px] px-4 py-2.5 rounded border border-[#22D3EE] bg-[#22D3EE]/15 hover:bg-[#22D3EE]/25 disabled:opacity-40 disabled:cursor-not-allowed text-left flex flex-col justify-center gap-1">
                <span className="text-xs font-bold text-[#22D3EE]">
                  OPTION A: SOCKET 400A INDUSTRIAL FUSE [INSTANT CLEAN RESCUE]
                </span>
                <span className="text-[12px] text-slate-300">
                  {has400aFuse
                    ? '400A Fuse Ready — Vents purge gas immediately with zero combat!'
                    : 'Locate the 400A Industrial Fuse inside B1-07 Main Power & Generator Hall!'}
                </span>
              </button>

              <button
                type="button"
                disabled={lithiumCarried <= 0}
                onClick={() => {
                  if (!onStartAirlockBatteryWave) return;
                  const res = onStartAirlockBatteryWave();
                  setStatusFeedback(res.message);
                  if (res.ok) onClose();
                }}
                className="w-full min-h-[64px] px-4 py-2.5 rounded border border-[#F59E0B] bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 disabled:opacity-40 disabled:cursor-not-allowed text-left flex flex-col justify-center gap-1">
                <span className="text-xs font-bold text-[#FFF3B0]">
                  OPTION B: SLOT 1x LITHIUM BATTERY [{diffSpec.airlockWaveSec}s MANUAL OVERRIDE WAVE]
                </span>
                <span className="text-[12px] text-slate-300">
                  {lithiumCarried > 0
                    ? `Carried: ${lithiumCarried}x Lithium Cell • Chamber O2 stabilizes while you survive a ${diffSpec.airlockWaveSec}s breach!`
                    : 'Grab the guaranteed Lithium Battery right next door in B1 02 Utility Duct!'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </TacticalModalShell>
    );
  }

  if (modal === 'SECTOR00_SPAWNER' && onSpawnSector00Wave) {
    const waves: {
      id: EnemyVariantId | 'dual_warden_gauntlet' | 'purge_arena';
      label: string;
      accent: string;
    }[] = [
      {id: 'husk', label: 'SUMMON BIO-HUSK', accent: '#94A3B8'},
      {id: 'blind_crawler', label: 'SUMMON BLIND CRAWLER', accent: '#F59E0B'},
      {id: 'acid_spitter', label: 'SUMMON ACID SPITTER', accent: '#84CC16'},
      {id: 'armored_riot_husk', label: 'SUMMON ARMORED RIOT-HUSK', accent: '#22D3EE'},
      {id: 'boss_goliath', label: 'DEPLOY BOSS 1: GOLIATH', accent: '#F59E0B'},
      {id: 'boss_hydra', label: 'DEPLOY BOSS 2: HYDRA', accent: '#84CC16'},
      {id: 'boss_apex_warden', label: 'DEPLOY BOSS 3: APEX WARDEN', accent: '#EF4444'},
      {id: 'dual_warden_gauntlet', label: '★ 1v2 DUAL BIO-WARDEN GAUNTLET', accent: '#C084FC'},
      {id: 'purge_arena', label: 'PURGE CONTAINMENT PIT', accent: '#22D3EE'},
    ];
    return (
      <TacticalModalShell
        ariaLabel="Sector 00 Containment Arena Spawner"
        title="SECTOR 00 — CONTAINMENT ARENA SPAWNER"
        subtitle="ARCHITECT PROVING GROUND • TEST SPECIMEN DEPLOYMENT"
        icon={<Zap size={20} />}
        zIndex={60}
        onClose={onClose}
        closeLabel="CLOSE"
        footerLeft={
          statusFeedback ? (
            <span className="text-[#FFF3B0] font-semibold truncate">
              &gt; {statusFeedback}
            </span>
          ) : (
            <span>SELECT TEST SPECIMEN TO DEPLOY IN EAST PIT</span>
          )
        }>
        <div className="h-full overflow-y-auto pr-2 dark-scroll touch-auto grid grid-cols-1 sm:grid-cols-3 gap-3 content-center">
          {waves.map((wv) => (
            <button
              key={wv.id}
              type="button"
              onClick={() => {
                gameAudio.playConfirmSelect();
                const msg = onSpawnSector00Wave(wv.id);
                setStatusFeedback(msg);
              }}
              style={{borderColor: wv.accent, color: wv.accent}}
              className="min-h-[64px] px-4 py-3 rounded-lg bg-[#06090F] hover:bg-[#0C121C] border font-bold text-xs tracking-wider text-left transition-colors">
              {wv.label}
            </button>
          ))}
        </div>
      </TacticalModalShell>
    );
  }

  if (modal === 'SECTOR00_CIPHER' && onUnlockAegis00Cipher) {
    const alreadyUnlocked = Boolean(masteryState?.aegis00Unlocked);
    return (
      <TacticalModalShell
        ariaLabel="Sector 00 Architect 4-Switch Laser Cage"
        title="SECTOR 00 — ARCHITECT 4-SWITCH LASER CAGE"
        subtitle="AEGIS-00 GRAVITY/SHOCK DISRUPTOR VAULT"
        icon={<Sparkles size={20} className="text-[#C084FC]" />}
        accentColor="#C084FC"
        zIndex={60}
        onClose={onClose}
        closeLabel="CLOSE"
        footerLeft={
          statusFeedback ? (
            <span className="text-[#22D3EE] font-semibold truncate">
              &gt; {statusFeedback}
            </span>
          ) : (
            <span>COMMENTARY TAPES #01–#04 HOLD SWITCH DIGITS</span>
          )
        }>
        <div className="h-full flex items-center justify-center">
          <div className="w-full max-w-xl bg-[#06090F] border border-[#C084FC]/60 rounded-lg p-6 space-y-4">
            <p className="text-[13px] text-slate-300 leading-relaxed">
              Dial the 4-switch combination from Commentary Tapes #01–#04 (
              {SECTOR00_COMMENTARY_TAPES.slice(0, 4)
                .map((t) => `#${t.tapeNumber}`)
                .join(', ')}
              ) to unlock the AEGIS-00 Disruptor!
            </p>
            <div className="grid grid-cols-4 gap-3">
              {[0, 1, 2, 3].map((sIdx) => (
                <button
                  key={sIdx}
                  type="button"
                  disabled={alreadyUnlocked}
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setCipherSwitches((prev) => {
                      const next = [...prev] as [number, number, number, number];
                      next[sIdx] = (next[sIdx] % 4) + 1;
                      return next;
                    });
                  }}
                  className="min-h-[76px] rounded-lg border-2 border-[#C084FC] bg-[#0C121C] flex flex-col items-center justify-center">
                  <span className="text-[10px] text-slate-400">
                    SW {sIdx + 1}
                  </span>
                  <span className="text-2xl font-bold text-[#FFF3B0]">
                    {alreadyUnlocked
                      ? ARCHITECT_CIPHER_SOLUTION[sIdx]
                      : cipherSwitches[sIdx]}
                  </span>
                </button>
              ))}
            </div>
            {!alreadyUnlocked && (
              <button
                type="button"
                autoFocus
                onClick={() => {
                  const ok = ARCHITECT_CIPHER_SOLUTION.every(
                    (v, i) => cipherSwitches[i] === v,
                  );
                  if (ok) {
                    const msg = onUnlockAegis00Cipher();
                    setStatusFeedback(msg);
                  } else {
                    gameAudio.playErrorBuzz();
                    setStatusFeedback(
                      'LASER INTERLOCK ACTIVE — Play North Gallery Commentary Tapes #01–#04 for the 4 switch digits!',
                    );
                  }
                }}
                className="w-full min-h-[48px] rounded bg-[#C084FC] text-[#06090F] font-bold text-xs tracking-wider">
                DISENGAGE LASER CAGE
              </button>
            )}
          </div>
        </div>
      </TacticalModalShell>
    );
  }

  // ===========================================================================
  // 12. PROTOCOL: EXTRACTION — AEGIS TACTICAL DROP POD (1-OF-3 CHOICE MODAL)
  // ===========================================================================
  if (
    modal === 'EXTRACTION_DROP_POD' &&
    extractionDropPodInfo &&
    onSelectDropPodChoice
  ) {
    const cards: {
      id: ExtractionDropPodChoiceId;
      title: string;
      tag: string;
      accent: string;
      iconId: ItemId;
      bullets: string[];
      cta: string;
    }[] = [
      {
        id: 'heavy_weapon',
        title: 'HEAVY WEAPON CRATE',
        tag: `WAVE ${extractionDropPodInfo.waveCleared} ORDNANCE`,
        accent: '#F59E0B',
        iconId: extractionDropPodInfo.heavyWeaponId,
        bullets: [
          `Arms ${extractionDropPodInfo.heavyWeaponLabel} directly to Holster/Rig`,
          `Includes ${extractionDropPodInfo.heavyAmmoLabel}`,
          'Auto-expands Rig if holsters & backpack are full',
        ],
        cta: 'DEPLOY HEAVY WEAPON',
      },
      {
        id: 'rig_mod',
        title: 'TACTICAL RIG MOD',
        tag: 'HARDWARE UPGRADE',
        accent: '#22D3EE',
        iconId: 'tactical_pouch',
        bullets: [
          '+25% Reload Speed across all firearms',
          'Instant Stun Baton Recharge + 50% Capacitor Cooldown',
          '+2 Utility/Rig Capacity & refills [G] Decoy / [X] Frag / [T] Snare',
        ],
        cta: 'INSTALL RIG MOD',
      },
      {
        id: 'med_craft_pack',
        title: 'FULL MED-KIT + CRAFT PACK',
        tag: 'TRIAGE & MUNITIONS',
        accent: '#EF4444',
        iconId: 'full_biogel',
        bullets: [
          'Restores 100% HP & cures infection, acid, and chill',
          'Grants x2 Full Bio-Gels & x2 Shrapnel Grenades [X]',
          'Grants x2 Cryo-Canisters for instant Cryo-Shatter chains',
        ],
        cta: 'CLAIM MED-KIT + PACK',
      },
    ];

    return (
      <TacticalModalShell
        ariaLabel="Aegis Tactical Drop Pod Choice"
        title={`AEGIS TACTICAL DROP POD — WAVE ${extractionDropPodInfo.waveCleared}`}
        subtitle="SELECT 1 OF 3 FIELD SUPPLY REQUISITIONS • CLOCK PAUSED"
        icon={<Package size={20} className="text-[#F59E0B]" />}
        accentColor="#F59E0B"
        zIndex={70}
        onClose={onClose}
        closeLabel="HOLD"
        footerLeft={
          <span>
            OPERATIVE:{' '}
            <strong className="text-[#22D3EE]">
              {getOperativeText(operativeId).name}
            </strong>{' '}
            · HP: <strong>{Math.ceil(hp)}/{maxHp}</strong>
          </span>
        }>
        <div className="h-full overflow-y-auto dark-scroll touch-auto pr-1 flex items-center justify-center">
          <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {cards.map((card, idx) => (
              <button
                key={card.id}
                type="button"
                autoFocus={idx === 0}
                onClick={() => {
                  gameAudio.playConfirmSelect();
                  onSelectDropPodChoice(card.id);
                }}
                style={{
                  borderColor: `${card.accent}88`,
                  fontFamily: DESIGN_TOKENS.fonts.body,
                }}
                className="min-h-[280px] rounded-lg border bg-[#06090F] hover:bg-[#0C121C] p-5 text-left flex flex-col justify-between gap-4 transition-all hover:scale-[1.01] focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[11px] font-bold tracking-[0.14em]"
                      style={{
                        fontFamily: DESIGN_TOKENS.fonts.telemetry,
                        color: card.accent,
                      }}>
                      {card.tag}
                    </span>
                    <span
                      className="px-2 py-0.5 rounded bg-[#0C121C] border border-[#1E293B] text-[10.5px] font-bold text-[#94A3B8]"
                      style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                      0{idx + 1}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-md bg-[#0C121C] border flex items-center justify-center shrink-0"
                      style={{borderColor: `${card.accent}66`}}>
                      <ProceduralItemIcon itemId={card.iconId} size={32} />
                    </div>
                    <h3
                      className="text-lg font-bold text-[#F8FAFC] leading-tight"
                      style={{fontFamily: DESIGN_TOKENS.fonts.display}}>
                      {card.title}
                    </h3>
                  </div>

                  <ul className="space-y-2 pt-2 border-t border-[#1E293B] text-[13px] text-[#CBD5E1] leading-snug">
                    {card.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <span
                          className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                          style={{backgroundColor: card.accent}}
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className="w-full min-h-[44px] rounded border flex items-center justify-center font-bold text-[13px] tracking-wider"
                  style={{
                    fontFamily: DESIGN_TOKENS.fonts.display,
                    backgroundColor: `${card.accent}22`,
                    borderColor: card.accent,
                    color: card.accent,
                  }}>
                  {card.cta}
                </div>
              </button>
            ))}
          </div>
        </div>
      </TacticalModalShell>
    );
  }

  return null;
};
