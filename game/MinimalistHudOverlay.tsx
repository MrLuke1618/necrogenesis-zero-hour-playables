import {
  Activity,
  Lock,
  Menu,
  Pause,
  Play,
  Shield,
  Snowflake,
  Square,
  Zap,
} from 'lucide-react';
import React, {useEffect, useRef, useState} from 'react';
import {
  ASSET_URLS,
  computeZeroHourClockFromRemaining,
  formatSpeedrunTimerMs,
  sanitizeDialogueAndHudText,
} from '../constants';
import {DESIGN_TOKENS} from '../theme';
import {formatTime, gameAudio} from '../utils/helper';
import {FpsStats, getActiveGraphicsProfile} from './graphicsSettings';
import {
  DEV_ACOUSTIC_STRIPS,
  DEV_ARENA_STEALTH_REF,
  DEV_BAY3_CAST_SHOWCASE,
  DEV_COMBAT_PIT_BOUNDS,
  DEV_COMMENTARY_BEACONS,
  DEV_DARKNESS_ALCOVE_BOUNDS,
  DEV_EAST_SPAWN_PAD,
  DEV_MRLUKE_CAMEO_POS,
  DEV_OPTICS_TIER_PLINTHS,
  DEV_RANGE_LANES,
  DEV_RANGE_WEAPON_PEDESTALS,
  DEV_87_DANCE_FLOOR_BOUNDS,
  DEV_87_DJ_BOOTH_BOUNDS,
  DEV_SAFE_ALCOVE_BOUNDS,
  DEV_SANDBOX_RICOCHET_SEGMENTS,
  DEV_STATUS_PADS,
  DEV_UTILITY_TARGETS,
  isDevSandboxRoom,
  resolveDevSandboxRoomId,
} from './devSandbox';
import {isCorridorBlackoutActive} from './difficulty';
import {EcgMonitor} from './EcgMonitor';
import {
  getExtractionArenaBlueprint,
  resolveExtractionArenaId,
} from './extractionArenas';
import {
  ExtractionSecurityRelay,
  ExtractionWaveObjective,
} from './extractionMode';
import {getLocaleNarrativePack} from './i18n/narrativeRegistry';
import {isFirearmWeapon} from './items';
import {KaraokeSubtitle} from './KaraokeSubtitle';
import {useLocalization} from './localizationDirector';
import {
  DEV87_JUKEBOX_TRACKS,
  Dev87TrackIndex,
} from './dev87PartyDirector';
import {
  PROTOCOL_1987_SECTIONS,
  Protocol1987Speaker,
} from './protocol1987Lyrics';
import {WeaponDamageClass, getWeaponStatProfile} from './weaponStats';

function getHudDamageClassColor(dc: WeaponDamageClass): string {
  switch (dc) {
    case 'MELEE_BLADE':
      return '#E2E8F0';
    case 'MELEE_SHOCK':
    case 'CRYO_ENERGY':
      return '#22D3EE';
    case 'MELEE_PLASMA':
      return '#38BDF8';
    case 'CRYO_HEAVY':
    case 'CRYO_EXPLOSIVE':
      return '#67E8F9';
    case 'HEAVY_38_AP':
      return '#F59E0B';
    case 'BUCKSHOT':
      return '#FB923C';
    case 'HEAVY_ORDNANCE':
    case 'EXPLOSIVE':
      return '#EF4444';
    default:
      return '#CBD5E1';
  }
}
import {OverlordRadioIntelEntry} from './radioIntel';
import {isDoorUnlockedForPlayer} from './renderer';
import {FACILITY_ROOMS, resolveRoomDef} from './rooms';
import {getTacticalLoadoutTier} from './tacticalLoadoutTiers';
import {
  ActiveTapePlaybackState,
  AirlockRescuePhase,
  B207AcidCheckPhase,
  B213SnarePhase,
  BossHudSnapshot,
  CryoSynthCyclePhase,
  DarkroomDevelopPhase,
  DialogueSpeaker,
  DifficultyId,
  EquippedWeapon,
  ExtractionArenaId,
  FlashlightOperationalState,
  GrenadeLauncherAmmoMode,
  KeyItemId,
  OperativeId,
  OutfitId,
  PartnerState,
  ReactorSiegePhase,
  RoomId,
  UtilityAimKind,
  WeaponMagazineState,
  WorldLoreCollectible,
  WorldPickup,
} from './types';

export interface LiveRadarSnapshot {
  roomId: RoomId;
  playerX: number;
  playerY: number;
  playerAngle: number;
  camX?: number;
  camY?: number;
  camZoom?: number;
  viewW?: number;
  viewH?: number;
  flashlightOn: boolean;
  ownedKeyItems: KeyItemId[];
  operativeId: OperativeId;
  statueSolved: boolean;
  generatorPowered: boolean;
  vinesCleared: boolean;
  aegisOverrideComplete: boolean;
  guardShutterOpen: boolean;
  f111ShortcutOpen: boolean;
  b106ShortcutOpen: boolean;
  b114ShortcutOpen: boolean;
  b202LadderOpen: boolean;
  b207BridgeLowered: boolean;
  b210BulkheadUnlocked: boolean;
  pickups: WorldPickup[];
  loreCollectibles: WorldLoreCollectible[];
  extractionSupplyDrop?: {
    active: boolean;
    x: number;
    y: number;
    collected: boolean;
  };
  extractionTimePylons?: {
    x: number;
    y: number;
    bonusSec?: number;
    collected: boolean;
  }[];
  extractionHazards?: {
    id?: string;
    x: number;
    y: number;
    cooldown: number;
    activeTimer: number;
    kind?: string;
    hazardKind?: string;
  }[];
  extractionFlare?: {
    active: boolean;
    x: number;
    y: number;
    progressSec: number;
  };
  extractionSecurityRelays?: readonly ExtractionSecurityRelay[];
  extractionEnemies?: {
    x: number;
    y: number;
    isBoss?: boolean;
    variant?: string;
  }[];
  devEnemies?: {
    x: number;
    y: number;
    isDummy?: boolean;
    isBoss?: boolean;
    variant?: string;
  }[];
  sector87Unlocked?: boolean;
  objectivePing?: {x: number; y: number; color: string} | null;
}

export interface ExtractionRadarData {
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
}

export interface MinimalistHudOverlayProps {
  isHudHidden: boolean;
  isMobile: boolean;
  isPlaying: boolean;
  isDying: boolean;
  inCutscene: boolean;
  cutsceneOverlayActive?: boolean;
  canSkipCutscene?: boolean;
  onSkipCutscene?: () => void;
  isOverlayPaused: boolean;
  isPaused?: boolean;
  getExtractionClockSeconds?: () => number;
  operativeId: OperativeId;
  outfitId?: OutfitId;
  difficulty: DifficultyId;
  currentRoomId: RoomId;
  remainingSeconds: number;
  elapsedSeconds: number;
  showSpeedrunTimer: boolean;
  onToggleSpeedrunTimer: () => void;
  showFpsCounter?: boolean;
  fpsStats?: FpsStats;
  // Audio / Radio / Tape
  radioTxLabel: string | null;
  isVoiceSpeaking: boolean;
  activeRadioCheckIn: OverlordRadioIntelEntry | null;
  onOpenRadioIntel: (id: OverlordRadioIntelEntry['id']) => void;
  activeTape: ActiveTapePlaybackState | null;
  onPauseTape: () => void;
  onResumeTape: () => void;
  onStopTape: () => void;
  // Biometrics
  hp: number;
  maxHp: number;
  stamina: number;
  maxStamina: number;
  infected: boolean;
  poisoned: boolean;
  toxic: boolean;
  frozen?: boolean;
  detoxBoostSec: number;
  defeatHazardSource:
    | 'HUSK'
    | 'ARMORED_HUSK'
    | 'SPITTER_ACID'
    | 'BLIND_CRAWLER'
    | 'BIO_WARDEN'
    | 'APEX_BIO_WARDEN'
    | 'ZERO_HOUR'
    | null;
  onQuickHeal: () => void;
  // Partner
  partnerState: PartnerState;
  trustEstablished: boolean;
  b1AirlockPhase: AirlockRescuePhase;
  b2ReunionDone: boolean;
  // Weapons & Quick-Slots
  equippedWeapon: EquippedWeapon;
  weaponMags: WeaponMagazineState;
  maxMag: number;
  batonCapacitor?: number;
  batonRechargeSec?: number;
  meleeRecoveryMs?: number;
  weaponKickPulseMs: number;
  isReloading: boolean;
  reloadProgress: number;
  dryFireFlashUntilMs: number;
  launcherAmmoMode: GrenadeLauncherAmmoMode;
  reserve9mm: number;
  reserve38: number;
  reserveSmg: number;
  reserveShotgun: number;
  reserveMagnum: number;
  reserveCryo: number;
  reserveAcidRounds: number;
  reserveIncendiaryRounds: number;
  decoys: number;
  fragCount: number;
  cryoCount?: number;
  cryoCanisterCount?: number;
  activeThrowableKind?: 'frag_grenade' | 'cryo_canister';
  weaponDamageClass?: WeaponDamageClass;
  snareCount: number;
  healCount: number;
  activeUtilityAim: UtilityAimKind | null;
  beltPulse: {slot: 'G' | 'V' | 'X' | 'T' | 'H'; untilMs: number} | null;
  isStealthActive?: boolean;
  vatsActive?: boolean;
  vatsFocusPct?: number;
  tacticalFocusPct?: number;
  weaponStatTag?: string;
  onToggleVats?: () => void;
  flashlightOn: boolean;
  flashlightBattery: number;
  flashlightLensCracked: boolean;
  flashlightState: FlashlightOperationalState;
  onReload: () => void;
  onToggleFlashlight: () => void;
  onStartUtilityAim: (kind: UtilityAimKind) => void;
  onReleaseUtilityAim: (kind: UtilityAimKind) => void;
  onOpenRig: () => void;
  onOpenMap: () => void;
  onOpenPauseMenu: () => void;
  isSafeRoomOverride?: boolean;
  isDevSandbox?: boolean;
  isDevDrawerOpen?: boolean;
  onToggleDevDrawer?: () => void;
  sector87Unlocked?: boolean;
  dev87AudioMuted?: boolean;
  protocol1987Override?: boolean;
  activatedRelaysCount?: number;
  dev87Karaoke?: Dev87KaraokeHudState | null;
  dev87TrackIndex?: Dev87TrackIndex;
  onSelectDev87Track?: (trackIndex: Dev87TrackIndex) => void;
  onNextDev87Track?: () => void;
  onToggleDev87AudioMute?: () => void;
  onTriggerDev87Confetti?: () => void;
  onJumpDev87Section?: (sectionIndex: 1 | 2 | 3 | 4 | 5 | 6) => void;
  onReturnFromDev87?: () => void;
  // Contextual Timers & Bosses
  bossHud: BossHudSnapshot | null;
  selfDestructDisplay: number | null;
  b1AirlockOxygenDisplay: number;
  b1AirlockWaveDisplay: number | null;
  b1TheaterWindowDisplay: number | null;
  b1FilmDevelopPhase: DarkroomDevelopPhase;
  b1FilmDevelopDisplay: number | null;
  b2SynthCyclePhase: CryoSynthCyclePhase;
  b2SynthCycleDisplay: number | null;
  b207AcidCheckPhase: B207AcidCheckPhase;
  b207AcidTimerDisplay: number | null;
  b213SnarePhase: B213SnarePhase;
  b213SnareTimerDisplay: number | null;
  b213SiegePhase: ReactorSiegePhase;
  b213SiegeDisplay: number | null;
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
  extractionRadarData?: ExtractionRadarData | null;
  extractionWaveObjective?: ExtractionWaveObjective | null;
  extractionHud: MinimalistExtractionHudState | null;
  onExtractionNextWave: () => void;
  onExtractionExtractNow: () => void;
  onExtractionEndlessOvertime?: () => void;
  // Radar Ref (zero-GC 60fps reading)
  getRadarSnapshot: () => LiveRadarSnapshot;
  // Cinema Subtitle Bar
  subtitleVisible: boolean;
  subtitleSpeaker: DialogueSpeaker;
  subtitleText: string;
  // On-Demand [H] Controls Overlay
  isControlsOverlayOpen: boolean;
  onCloseControlsOverlay: () => void;
}

function formatExtractionClockMs(totalSec: number): string {
  const safe = Math.max(0, totalSec);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const centis = Math.floor((safe - Math.floor(safe)) * 100);
  return `${mins.toString().padStart(2, '0')}:${secs
    .toString()
    .padStart(2, '0')}.${centis.toString().padStart(2, '0')}`;
}

export interface Dev87KaraokeHudState {
  speaker: Protocol1987Speaker;
  line1: string;
  line2: string;
  wordProgress: number;
  sectionIndex: 1 | 2 | 3 | 4 | 5 | 6;
  sectionLabel: string;
}

export interface MinimalistExtractionHudState {
  active?: boolean;
  arenaId?: ExtractionArenaId | string;
  wave: number;
  hostilesLeft: number;
  waveTotalSpawns?: number;
  waveEliminated?: number;
  waveObjective?: ExtractionWaveObjective | null;
  securityRelays?: readonly ExtractionSecurityRelay[];
  score: number;
  streak: number;
  clockSeconds: number;
  comboCount: number;
  comboSteps: number;
  comboMultiplier: 1 | 2 | 3 | 4 | 8;
  comboTimer: number;
  comboFreezeTimer: number;
  multiplier: number;
  activePylonsCount: number;
  cyanPylonsLeft: number;
  amberPylonsLeft: number;
  hazardCooldown: number;
  hazardActiveTimer: number;
  beaconActive: boolean;
  flareProgressSec: number;
  flareRequiredSec: number;
  riskBonusUnlocked: boolean;
  sRankTargetScore: number;
  phase: string;
  breatherLeft: number;
  supplyAvailable: boolean;
  endlessOvertime: boolean;
}

interface ExtractionLiveSnapshot {
  isExtractionActive: boolean;
  activeArenaId: ExtractionArenaId;
  extractionRadarData: ExtractionRadarData | null | undefined;
  extractionTimePylons: MinimalistHudOverlayProps['extractionTimePylons'];
  extractionInteractiveHazards: MinimalistHudOverlayProps['extractionInteractiveHazards'];
  extractionEnemyBlips: MinimalistHudOverlayProps['extractionEnemyBlips'];
  extractionHud: MinimalistExtractionHudState | null;
}

interface TacticalBeltSlotConfig {
  slotKey: 'G' | 'X' | 'T' | 'H';
  keyBadge: string;
  aimKind: UtilityAimKind | null;
  count: number;
  accent: string;
  title: string;
}

const MinimalistHudOverlayImpl: React.FC<MinimalistHudOverlayProps> = ({
  isHudHidden,
  isMobile,
  isPlaying,
  isDying,
  inCutscene,
  cutsceneOverlayActive = false,
  canSkipCutscene = false,
  onSkipCutscene,
  isOverlayPaused,
  isPaused = false,
  getExtractionClockSeconds,
  operativeId,
  outfitId = 'standard_issue' as OutfitId,
  difficulty,
  currentRoomId,
  remainingSeconds,
  elapsedSeconds,
  showSpeedrunTimer,
  onToggleSpeedrunTimer,
  showFpsCounter = false,
  fpsStats,
  radioTxLabel,
  isVoiceSpeaking,
  activeRadioCheckIn,
  onOpenRadioIntel,
  activeTape,
  onPauseTape,
  onResumeTape,
  onStopTape,
  hp,
  maxHp,
  stamina,
  maxStamina,
  infected,
  poisoned,
  toxic,
  frozen = false,
  detoxBoostSec,
  defeatHazardSource,
  onQuickHeal,
  partnerState,
  trustEstablished,
  b1AirlockPhase,
  b2ReunionDone,
  equippedWeapon,
  weaponMags,
  maxMag,
  batonCapacitor = 100,
  batonRechargeSec = 5.5,
  meleeRecoveryMs = 0,
  weaponKickPulseMs,
  isReloading,
  reloadProgress,
  dryFireFlashUntilMs,
  launcherAmmoMode,
  reserve9mm,
  reserve38,
  reserveSmg,
  reserveShotgun,
  reserveMagnum,
  reserveCryo,
  reserveAcidRounds,
  reserveIncendiaryRounds,
  decoys,
  fragCount,
  cryoCount = 0,
  cryoCanisterCount,
  activeThrowableKind,
  weaponDamageClass,
  snareCount,
  healCount,
  activeUtilityAim,
  beltPulse,
  isStealthActive = false,
  vatsActive = false,
  vatsFocusPct = 100,
  tacticalFocusPct,
  weaponStatTag,
  onToggleVats,
  flashlightBattery,
  flashlightLensCracked,
  flashlightState,
  onReload,
  onToggleFlashlight,
  onStartUtilityAim,
  onReleaseUtilityAim,
  onOpenRig,
  onOpenMap,
  onOpenPauseMenu,
  isSafeRoomOverride,
  isDevSandbox = false,
  isDevDrawerOpen = false,
  onToggleDevDrawer,
  sector87Unlocked = false,
  dev87AudioMuted = false,
  protocol1987Override = false,
  activatedRelaysCount = 0,
  dev87Karaoke,
  dev87TrackIndex = 0,
  onSelectDev87Track,
  onNextDev87Track,
  onToggleDev87AudioMute,
  onTriggerDev87Confetti,
  onJumpDev87Section,
  onReturnFromDev87,
  bossHud,
  selfDestructDisplay,
  b1AirlockOxygenDisplay,
  b1AirlockWaveDisplay,
  b1TheaterWindowDisplay,
  b1FilmDevelopPhase,
  b1FilmDevelopDisplay,
  b2SynthCyclePhase,
  b2SynthCycleDisplay,
  b207AcidCheckPhase,
  b207AcidTimerDisplay,
  b213SnarePhase,
  b213SnareTimerDisplay,
  b213SiegePhase,
  b213SiegeDisplay,
  isExtractionMode = false,
  extractionArenaId,
  extractionTimePylons,
  extractionInteractiveHazards,
  extractionEnemyBlips,
  extractionRadarData,
  extractionWaveObjective,
  extractionHud,
  onExtractionNextWave,
  onExtractionExtractNow,
  onExtractionEndlessOvertime,
  getRadarSnapshot,
  subtitleVisible,
  subtitleSpeaker,
  subtitleText,
  isControlsOverlayOpen,
}) => {
  const {locale, t, getRoomName, getItemText, getPartnerStateLabel} =
    useLocalization();
  const radarCanvasRef = useRef<HTMLCanvasElement>(null);
  const staticRadarCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const staticRadarKeyRef = useRef<string>('');
  const extractionClockDomRef = useRef<HTMLSpanElement>(null);
  const getRadarSnapshotRef =
    useRef<() => LiveRadarSnapshot>(getRadarSnapshot);
  getRadarSnapshotRef.current = getRadarSnapshot;
  const getExtractionClockRef = useRef<(() => number) | undefined>(
    getExtractionClockSeconds,
  );
  getExtractionClockRef.current = getExtractionClockSeconds;
  const sector87UnlockedRef = useRef<boolean>(Boolean(sector87Unlocked));
  sector87UnlockedRef.current = Boolean(sector87Unlocked);

  const isExtractionActive: boolean = Boolean(
    isExtractionMode ||
      extractionHud?.active ||
      extractionHud !== null ||
      extractionRadarData ||
      currentRoomId.startsWith('ext_'),
  );
  const activeArenaId: ExtractionArenaId = resolveExtractionArenaId(
    extractionRadarData?.arenaId ??
      extractionArenaId ??
      extractionHud?.arenaId ??
      currentRoomId,
  );
  const activeArenaBlueprint = getExtractionArenaBlueprint(activeArenaId);

  const extractionLiveRef = useRef<ExtractionLiveSnapshot>({
    isExtractionActive,
    activeArenaId,
    extractionRadarData,
    extractionTimePylons,
    extractionInteractiveHazards,
    extractionEnemyBlips,
    extractionHud,
  });
  extractionLiveRef.current = {
    isExtractionActive,
    activeArenaId,
    extractionRadarData,
    extractionTimePylons,
    extractionInteractiveHazards,
    extractionEnemyBlips,
    extractionHud,
  };

  // Room header brightness pulse (100% opacity for 2.5s on room entry, settling to 65%)
  const [roomHeaderBright, setRoomHeaderBright] = useState(true);
  useEffect(() => {
    setRoomHeaderBright(true);
    const tid = window.setTimeout(() => {
      setRoomHeaderBright(false);
    }, 2500);
    return () => window.clearTimeout(tid);
  }, [currentRoomId]);

  // 2px horizontal weapon kickback pulse on every shot (65ms)
  const [hudKickActive, setHudKickActive] = useState(false);
  useEffect(() => {
    if (weaponKickPulseMs <= 0) return;
    setHudKickActive(true);
    const tid = window.setTimeout(() => {
      setHudKickActive(false);
    }, 70);
    return () => window.clearTimeout(tid);
  }, [weaponKickPulseMs]);

  // Bio-Crimson (#EF4444) EMPTY // [R] dry-fire alert pulse
  const [dryFireFlashActive, setDryFireFlashActive] = useState(false);
  useEffect(() => {
    const remainingMs = dryFireFlashUntilMs - Date.now();
    if (remainingMs <= 0) {
      setDryFireFlashActive(false);
      return;
    }
    setDryFireFlashActive(true);
    const tid = window.setTimeout(() => {
      setDryFireFlashActive(false);
    }, remainingMs);
    return () => window.clearTimeout(tid);
  }, [dryFireFlashUntilMs]);

  // Brief Tactical Belt Slot Highlight Pulse (craft completion or [H] quick-heal)
  const [activeBeltPulseSlot, setActiveBeltPulseSlot] = useState<
    'G' | 'V' | 'X' | 'T' | 'H' | null
  >(null);
  useEffect(() => {
    if (!beltPulse) {
      setActiveBeltPulseSlot(null);
      return;
    }
    const remMs = beltPulse.untilMs - Date.now();
    if (remMs <= 0) {
      setActiveBeltPulseSlot(null);
      return;
    }
    setActiveBeltPulseSlot(beltPulse.slot);
    const tid = window.setTimeout(() => {
      setActiveBeltPulseSlot(null);
    }, remMs);
    return () => window.clearTimeout(tid);
  }, [beltPulse]);

  const showCorners =
    isPlaying && !isDying && !inCutscene && !isHudHidden;
  const hudAnimationsPaused =
    isPaused || isOverlayPaused || isControlsOverlayOpen;
  const inDevSandbox = Boolean(isDevSandbox || isDevSandboxRoom(currentRoomId));

  // Live 128x128 Room Radar / Minimap Canvas Loop (throttled per active Graphics preset with cached static backdrop)
  useEffect(() => {
    if (!showCorners || hudAnimationsPaused) return;
    let raf = 0;
    let lastRadarMs = -getActiveGraphicsProfile().radarIntervalMs;

    const renderRadar = (now: number) => {
      const radarInterval = getActiveGraphicsProfile().radarIntervalMs;
      if (now - lastRadarMs < radarInterval) {
        raf = requestAnimationFrame(renderRadar);
        return;
      }
      lastRadarMs = now;
      const cvs = radarCanvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const snap = getRadarSnapshotRef.current();
        const extLive = extractionLiveRef.current;
        const isExtRadar = Boolean(
          extLive.isExtractionActive || snap?.roomId?.startsWith?.('ext_'),
        );
        const room = FACILITY_ROOMS[snap.roomId] ?? resolveRoomDef(snap.roomId);
        const w = cvs.width;
        const h = cvs.height;

        let staticCvs = staticRadarCanvasRef.current;
        if (!staticCvs) {
          staticCvs = document.createElement('canvas');
          staticCvs.width = w;
          staticCvs.height = h;
          staticRadarCanvasRef.current = staticCvs;
          staticRadarKeyRef.current = '';
        } else if (staticCvs.width !== w || staticCvs.height !== h) {
          staticCvs.width = w;
          staticCvs.height = h;
          staticRadarKeyRef.current = '';
        }
        const sctx = staticCvs.getContext('2d');

        ctx.clearRect(0, 0, w, h);

        if (isExtRadar) {
          if (extractionClockDomRef.current && getExtractionClockRef.current) {
            extractionClockDomRef.current.textContent = formatExtractionClockMs(
              getExtractionClockRef.current(),
            );
          }
          const resolvedExtArenaId =
            extLive.extractionRadarData?.arenaId ?? extLive.activeArenaId;
          const bp = getExtractionArenaBlueprint(resolvedExtArenaId);
          const pad = 8;
          const availW = w - pad * 2;
          const availH = h - pad * 2;
          const scale = Math.min(availW / bp.width, availH / bp.height);
          const drawW = bp.width * scale;
          const drawH = bp.height * scale;
          const ox = (w - drawW) * 0.5;
          const oy = (h - drawH) * 0.5;

          const unlockedDoorsKey = `ext:${bp.id}`;
          const cacheKey = `${snap.roomId}|${bp.id}|${unlockedDoorsKey}`;
          if (sctx && staticRadarKeyRef.current !== cacheKey) {
            staticRadarKeyRef.current = cacheKey;
            sctx.clearRect(0, 0, w, h);

            // Subtle radar scanlines / grid
            sctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
            sctx.lineWidth = 1;
            for (let g = 1; g < 4; g++) {
              const gx = (w / 4) * g;
              const gy = (h / 4) * g;
              sctx.beginPath();
              sctx.moveTo(gx, 0);
              sctx.lineTo(gx, h);
              sctx.moveTo(0, gy);
              sctx.lineTo(w, gy);
              sctx.stroke();
            }

            // Arena floor silhouette (1600x1200)
            sctx.fillStyle = 'rgba(11, 18, 30, 0.72)';
            sctx.fillRect(ox, oy, drawW, drawH);

            // Cryo core zone ring (Arena 03)
            if (bp.coreZone) {
              sctx.save();
              sctx.strokeStyle = 'rgba(34, 211, 238, 0.2)';
              sctx.lineWidth = 1;
              sctx.setLineDash([3, 3]);
              sctx.beginPath();
              sctx.arc(
                ox + bp.coreZone.x * scale,
                oy + bp.coreZone.y * scale,
                Math.max(0, bp.coreZone.radius * scale),
                0,
                Math.PI * 2,
              );
              sctx.stroke();
              sctx.restore();
            }

            // Water zones (subtle #22D3EE tint for B1 Flooded Hydro-Processing Bay)
            for (let i = 0; i < bp.waterZones.length; i++) {
              const wz = bp.waterZones[i];
              sctx.fillStyle = 'rgba(34, 211, 238, 0.16)';
              sctx.fillRect(
                ox + wz.x * scale,
                oy + wz.y * scale,
                Math.max(2, wz.w * scale),
                Math.max(2, wz.h * scale),
              );
              sctx.strokeStyle = 'rgba(34, 211, 238, 0.36)';
              sctx.lineWidth = 0.8;
              sctx.strokeRect(
                ox + wz.x * scale,
                oy + wz.y * scale,
                Math.max(2, wz.w * scale),
                Math.max(2, wz.h * scale),
              );
            }

            // Catwalk bridges
            for (let i = 0; i < bp.catwalkBridges.length; i++) {
              const cw = bp.catwalkBridges[i];
              sctx.fillStyle = 'rgba(51, 65, 85, 0.38)';
              sctx.fillRect(
                ox + cw.x * scale,
                oy + cw.y * scale,
                Math.max(2, cw.w * scale),
                Math.max(2, cw.h * scale),
              );
            }

            // Arena walls & elevated central core
            for (let i = 0; i < bp.walls.length; i++) {
              const wall = bp.walls[i];
              const wx = ox + wall.x * scale;
              const wy = oy + wall.y * scale;
              const ww = Math.max(2, wall.w * scale);
              const wh = Math.max(2, wall.h * scale);

              if (wall.kind === 'octagonal_corner' && wall.chamfer) {
                sctx.fillStyle = '#334155';
                sctx.beginPath();
                if (wall.chamfer === 'nw') {
                  sctx.moveTo(wx, wy);
                  sctx.lineTo(wx + ww, wy);
                  sctx.lineTo(wx, wy + wh);
                } else if (wall.chamfer === 'ne') {
                  sctx.moveTo(wx, wy);
                  sctx.lineTo(wx + ww, wy);
                  sctx.lineTo(wx + ww, wy + wh);
                } else if (wall.chamfer === 'sw') {
                  sctx.moveTo(wx, wy);
                  sctx.lineTo(wx, wy + wh);
                  sctx.lineTo(wx + ww, wy + wh);
                } else {
                  sctx.moveTo(wx + ww, wy);
                  sctx.lineTo(wx + ww, wy + wh);
                  sctx.lineTo(wx, wy + wh);
                }
                sctx.closePath();
                sctx.fill();
              } else if (wall.kind === 'reactor_core') {
                sctx.fillStyle = '#31152B';
                sctx.fillRect(wx, wy, ww, wh);
                sctx.strokeStyle = '#22D3EE';
                sctx.lineWidth = 1.1;
                sctx.strokeRect(wx, wy, ww, wh);
              } else {
                sctx.fillStyle = '#64748B';
                sctx.fillRect(wx, wy, ww, wh);
              }
            }

            // Internal cover obstacles
            for (let i = 0; i < bp.coverObstacles.length; i++) {
              const cov = bp.coverObstacles[i];
              sctx.fillStyle = 'rgba(51, 65, 85, 0.85)';
              sctx.fillRect(
                ox + cov.x * scale,
                oy + cov.y * scale,
                Math.max(2, cov.w * scale),
                Math.max(2, cov.h * scale),
              );
            }

            // Perimeter walls border
            sctx.strokeStyle = 'rgba(34, 211, 238, 0.58)';
            sctx.lineWidth = 1.4;
            sctx.strokeRect(ox, oy, drawW, drawH);
          }

          ctx.drawImage(staticCvs, 0, 0);

          // Spawn gates along perimeter
          for (let i = 0; i < bp.spawnGates.length; i++) {
            const gt = bp.spawnGates[i];
            const gx = ox + gt.x * scale;
            const gy = oy + gt.y * scale;
            ctx.fillStyle = '#EF4444';
            if (gt.edge === 'N' || gt.edge === 'S') {
              ctx.fillRect(gx - 4, gy - 1.5, 8, 3);
            } else {
              ctx.fillRect(gx - 1.5, gy - 4, 3, 8);
            }
          }

          // Extraction Flare zone (glowing #22D3EE / #10B981 when active, dashed standby ring otherwise)
          const flareX =
            ox + (snap.extractionFlare?.x ?? bp.extractionZone.x) * scale;
          const flareY =
            oy + (snap.extractionFlare?.y ?? bp.extractionZone.y) * scale;
          const flareR = Math.max(4, bp.extractionZone.radius * scale);
          const beaconActive = Boolean(
            extLive.extractionRadarData?.beaconActive ??
              snap.extractionFlare?.active ??
              extLive.extractionHud?.beaconActive,
          );
          ctx.save();
          if (beaconActive) {
            const pulse = 0.55 + 0.45 * Math.sin((now / 1000) * 5.2);
            ctx.fillStyle = `rgba(16, 185, 129, ${0.24 + 0.16 * pulse})`;
            ctx.strokeStyle = '#22D3EE';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(flareX, flareY, flareR, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = `rgba(16, 185, 129, ${0.5 + 0.4 * pulse})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.arc(flareX, flareY, flareR + 2.5 * pulse, 0, Math.PI * 2);
            ctx.stroke();
          } else {
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.48)';
            ctx.lineWidth = 1;
            ctx.setLineDash([2.5, 2.5]);
            ctx.beginPath();
            ctx.arc(flareX, flareY, flareR, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();

          // Remaining Time Pylons as Clinical Cyan (#22D3EE) diamonds
          const pylons =
            extLive.extractionRadarData?.pylons ??
            extLive.extractionTimePylons ??
            snap.extractionTimePylons ??
            bp.timePylons.map((p) => ({
              x: p.x,
              y: p.y,
              bonusSec: p.bonusSec,
              collected: false,
            }));
          for (let i = 0; i < pylons.length; i++) {
            const py = pylons[i];
            if (py.collected) continue;
            const px = ox + py.x * scale;
            const pyPos = oy + py.y * scale;
            const dSize = (py.bonusSec ?? 15) >= 30 ? 3.8 : 3.0;
            ctx.fillStyle = '#22D3EE';
            ctx.strokeStyle = '#F8FAFC';
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(px, pyPos - dSize);
            ctx.lineTo(px + dSize, pyPos);
            ctx.lineTo(px, pyPos + dSize);
            ctx.lineTo(px - dSize, pyPos);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }

          // Wave 2 Security Relay Beacons on Extraction radar
          const radarRelays =
            extLive.extractionRadarData?.relays ??
            extLive.extractionHud?.securityRelays ??
            snap.extractionSecurityRelays ??
            [];
          for (let i = 0; i < radarRelays.length; i++) {
            const rl = radarRelays[i];
            const rx = ox + rl.x * scale;
            const ry = oy + rl.y * scale;
            ctx.fillStyle = rl.synced ? '#22D3EE' : '#F59E0B';
            ctx.strokeStyle = '#06090F';
            ctx.lineWidth = 0.8;
            ctx.fillRect(rx - 2.6, ry - 2.6, 5.2, 5.2);
            ctx.strokeRect(rx - 2.6, ry - 2.6, 5.2, 5.2);
          }

          // Active Interactive Hazards as Hazard Amber (#F59E0B) markers (ready vs cooling down)
          const hazards =
            extLive.extractionRadarData?.hazards ??
            extLive.extractionInteractiveHazards ??
            snap.extractionHazards ??
            bp.interactiveHazards.map((hz) => ({
              x: hz.x,
              y: hz.y,
              cooldown: 0,
              activeTimer: 0,
            }));
          for (let i = 0; i < hazards.length; i++) {
            const hz = hazards[i];
            const hx = ox + hz.x * scale;
            const hy = oy + hz.y * scale;
            const isCooling = hz.cooldown > 0 && hz.activeTimer <= 0;
            const isActiveHz = hz.activeTimer > 0;
            ctx.save();
            if (isActiveHz) {
              ctx.fillStyle = '#F59E0B';
              ctx.strokeStyle = '#22D3EE';
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.arc(hx, hy, 3.6, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            } else if (isCooling) {
              ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
              ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
              ctx.lineWidth = 0.9;
              ctx.beginPath();
              ctx.arc(hx, hy, 2.7, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            } else {
              ctx.fillStyle = '#F59E0B';
              ctx.strokeStyle = '#06090F';
              ctx.lineWidth = 0.9;
              ctx.beginPath();
              ctx.moveTo(hx, hy - 3.2);
              ctx.lineTo(hx + 3.0, hy + 2.4);
              ctx.lineTo(hx - 3.0, hy + 2.4);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            }
            ctx.restore();
          }

          // Active Drop Pod Ping
          const dropPod =
            extLive.extractionRadarData?.dropPod ?? snap.extractionSupplyDrop;
          if (dropPod?.active && !dropPod.collected) {
            const dpx = ox + dropPod.x * scale;
            const dpy = oy + dropPod.y * scale;
            const pulse = ((now / 1000) * 1.4) % 1;
            ctx.strokeStyle = '#F59E0B';
            ctx.globalAlpha = Math.max(0.15, 1 - pulse);
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(dpx, dpy, Math.max(2, 3 + pulse * 7), 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
            ctx.fillStyle = '#F59E0B';
            ctx.beginPath();
            ctx.arc(dpx, dpy, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }

          // Hostile enemy blips as Bio-Crimson (#EF4444) dots
          const enemyBlips =
            extLive.extractionRadarData?.enemies ??
            extLive.extractionEnemyBlips ??
            snap.extractionEnemies ??
            [];
          for (let i = 0; i < enemyBlips.length; i++) {
            const en = enemyBlips[i];
            const ex = ox + en.x * scale;
            const ey = oy + en.y * scale;
            ctx.fillStyle = '#EF4444';
            ctx.beginPath();
            ctx.arc(ex, ey, en.isBoss ? 3.2 : 2.1, 0, Math.PI * 2);
            ctx.fill();
            if (en.isBoss) {
              ctx.strokeStyle = '#F59E0B';
              ctx.lineWidth = 0.9;
              ctx.stroke();
            }
          }

          // Live calibrated camera viewport bounds rectangle
          if (
            snap.camX !== undefined &&
            snap.camY !== undefined &&
            snap.viewW &&
            snap.viewH
          ) {
            const vx = ox + snap.camX * scale;
            const vy = oy + snap.camY * scale;
            const rx0 = Math.max(ox, vx);
            const ry0 = Math.max(oy, vy);
            const rx1 = Math.min(ox + drawW, vx + snap.viewW * scale);
            const ry1 = Math.min(oy + drawH, vy + snap.viewH * scale);
            if (rx1 > rx0 && ry1 > ry0) {
              ctx.save();
              ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
              ctx.lineWidth = 1;
              ctx.strokeRect(rx0, ry0, rx1 - rx0, ry1 - ry0);
              ctx.restore();
            }
          }

          // Player directional arrow cleanly in #F8FAFC / #22D3EE
          const pXVal = extLive.extractionRadarData?.playerX ?? snap.playerX;
          const pYVal = extLive.extractionRadarData?.playerY ?? snap.playerY;
          const pAngVal =
            extLive.extractionRadarData?.playerAngle ?? snap.playerAngle;
          const mx = ox + pXVal * scale;
          const my = oy + pYVal * scale;
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(pAngVal);
          if (snap.flashlightOn) {
            ctx.fillStyle = 'rgba(34, 211, 238, 0.18)';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, 15, -0.45, 0.45);
            ctx.closePath();
            ctx.fill();
          }
          ctx.fillStyle = '#F8FAFC';
          ctx.strokeStyle = '#22D3EE';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(5.8, 0);
          ctx.lineTo(-4.0, -3.6);
          ctx.lineTo(-2.0, 0);
          ctx.lineTo(-4.0, 3.6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else if (room) {
          const roomW = room.width || 1200;
          const roomH = room.height || 780;
          const roomObs = Array.isArray(room.obstacles) ? room.obstacles : [];
          const roomDoors = Array.isArray(room.doors) ? room.doors : [];
          const safeOwnedKeys = Array.isArray(snap.ownedKeyItems)
            ? snap.ownedKeyItems
            : [];
          const devRoomSubId = resolveDevSandboxRoomId(snap.roomId) ?? snap.roomId;
          const pad = 10;
          const availW = w - pad * 2;
          const availH = h - pad * 2;
          const scale = Math.min(availW / roomW, availH / roomH);
          const drawW = roomW * scale;
          const drawH = roomH * scale;
          const ox = (w - drawW) * 0.5;
          const oy = (h - drawH) * 0.5;
          const isSector87Unlocked = Boolean(
            snap.sector87Unlocked ?? sector87UnlockedRef.current,
          );
          const unlockedDoorsKey = `${snap.vinesCleared ? 1 : 0}${snap.b207BridgeLowered ? 1 : 0}${snap.statueSolved ? 1 : 0}${snap.generatorPowered ? 1 : 0}${snap.aegisOverrideComplete ? 1 : 0}${snap.guardShutterOpen ? 1 : 0}${snap.f111ShortcutOpen ? 1 : 0}${snap.b106ShortcutOpen ? 1 : 0}${snap.b114ShortcutOpen ? 1 : 0}${snap.b202LadderOpen ? 1 : 0}${snap.b210BulkheadUnlocked ? 1 : 0}${isSector87Unlocked ? 1 : 0}:${snap.operativeId}:${safeOwnedKeys.join(',')}`;
          const cacheKey = `${devRoomSubId}|story|${unlockedDoorsKey}`;

          if (sctx && staticRadarKeyRef.current !== cacheKey) {
            staticRadarKeyRef.current = cacheKey;
            sctx.clearRect(0, 0, w, h);

            // Subtle radar scanlines / grid
            sctx.strokeStyle = 'rgba(46, 196, 182, 0.08)';
            sctx.lineWidth = 1;
            for (let g = 1; g < 4; g++) {
              const gx = (w / 4) * g;
              const gy = (h / 4) * g;
              sctx.beginPath();
              sctx.moveTo(gx, 0);
              sctx.lineTo(gx, h);
              sctx.moveTo(0, gy);
              sctx.lineTo(w, gy);
              sctx.stroke();
            }

            // Room floor silhouette
            sctx.fillStyle = room.isSafeRoom
              ? 'rgba(13, 38, 36, 0.45)'
              : 'rgba(15, 23, 34, 0.52)';
            sctx.fillRect(ox, oy, drawW, drawH);

            if (isDevSandboxRoom(snap.roomId)) {
              if (devRoomSubId === 'dev_sandbox') {
                // NW Safe Alcove
                sctx.fillStyle = 'rgba(13, 52, 48, 0.52)';
                sctx.fillRect(
                  ox + DEV_SAFE_ALCOVE_BOUNDS.x * scale,
                  oy + DEV_SAFE_ALCOVE_BOUNDS.y * scale,
                  DEV_SAFE_ALCOVE_BOUNDS.w * scale,
                  DEV_SAFE_ALCOVE_BOUNDS.h * scale,
                );
                sctx.strokeStyle = 'rgba(34, 211, 238, 0.65)';
                sctx.lineWidth = 0.9;
                sctx.strokeRect(
                  ox + DEV_SAFE_ALCOVE_BOUNDS.x * scale,
                  oy + DEV_SAFE_ALCOVE_BOUNDS.y * scale,
                  DEV_SAFE_ALCOVE_BOUNDS.w * scale,
                  DEV_SAFE_ALCOVE_BOUNDS.h * scale,
                );
                // SW Darkness Alcove
                sctx.fillStyle = 'rgba(4, 6, 12, 0.82)';
                sctx.fillRect(
                  ox + DEV_DARKNESS_ALCOVE_BOUNDS.x * scale,
                  oy + DEV_DARKNESS_ALCOVE_BOUNDS.y * scale,
                  DEV_DARKNESS_ALCOVE_BOUNDS.w * scale,
                  DEV_DARKNESS_ALCOVE_BOUNDS.h * scale,
                );
                sctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
                sctx.strokeRect(
                  ox + DEV_DARKNESS_ALCOVE_BOUNDS.x * scale,
                  oy + DEV_DARKNESS_ALCOVE_BOUNDS.y * scale,
                  DEV_DARKNESS_ALCOVE_BOUNDS.w * scale,
                  DEV_DARKNESS_ALCOVE_BOUNDS.h * scale,
                );
                // T01..T05 Optics Plinths
                for (let i = 0; i < DEV_OPTICS_TIER_PLINTHS.length; i++) {
                  const pl = DEV_OPTICS_TIER_PLINTHS[i];
                  sctx.fillStyle = pl.color;
                  sctx.beginPath();
                  sctx.arc(ox + pl.x * scale, oy + pl.y * scale, 1.8, 0, Math.PI * 2);
                  sctx.fill();
                }
                // Status Pads
                for (let i = 0; i < DEV_STATUS_PADS.length; i++) {
                  const pad = DEV_STATUS_PADS[i];
                  sctx.strokeStyle = pad.color;
                  sctx.lineWidth = 0.7;
                  sctx.strokeRect(
                    ox + (pad.x - pad.w * 0.5) * scale,
                    oy + (pad.y - pad.h * 0.5) * scale,
                    Math.max(2, pad.w * scale),
                    Math.max(2, pad.h * scale),
                  );
                }
              } else if (devRoomSubId === 'dev_range') {
                // 3 Firing Lanes (Short, Mid, Long)
                for (let i = 0; i < DEV_RANGE_LANES.length; i++) {
                  const ln = DEV_RANGE_LANES[i];
                  sctx.strokeStyle = ln.color;
                  sctx.lineWidth = 1;
                  sctx.beginPath();
                  sctx.moveTo(ox + ln.x * scale, oy + ln.y * scale);
                  sctx.lineTo(ox + 832 * scale, oy + ln.y * scale);
                  sctx.stroke();
                  sctx.fillStyle = ln.color;
                  sctx.beginPath();
                  sctx.arc(ox + ln.x * scale, oy + ln.y * scale, 2, 0, Math.PI * 2);
                  sctx.fill();
                }
                // 6 Weapon Pedestals
                for (let i = 0; i < DEV_RANGE_WEAPON_PEDESTALS.length; i++) {
                  const wp = DEV_RANGE_WEAPON_PEDESTALS[i];
                  sctx.fillStyle = wp.color;
                  sctx.fillRect(ox + wp.x * scale - 1.5, oy + wp.y * scale - 1.5, 3, 3);
                }
                // Utility Targets
                for (let i = 0; i < DEV_UTILITY_TARGETS.length; i++) {
                  const ut = DEV_UTILITY_TARGETS[i];
                  sctx.strokeStyle = ut.color;
                  sctx.lineWidth = 0.8;
                  sctx.beginPath();
                  sctx.arc(
                    ox + ut.x * scale,
                    oy + ut.y * scale,
                    Math.max(2, ut.r * scale),
                    0,
                    Math.PI * 2,
                  );
                  sctx.stroke();
                }
                // West Ricochet Plates
                sctx.strokeStyle = '#F59E0B';
                sctx.lineWidth = 1.2;
                for (let i = 0; i < DEV_SANDBOX_RICOCHET_SEGMENTS.length; i++) {
                  const sg = DEV_SANDBOX_RICOCHET_SEGMENTS[i];
                  sctx.beginPath();
                  sctx.moveTo(ox + sg.x1 * scale, oy + sg.y1 * scale);
                  sctx.lineTo(ox + sg.x2 * scale, oy + sg.y2 * scale);
                  sctx.stroke();
                }
              } else if (devRoomSubId === 'dev_arena') {
                // Combat Pit
                sctx.fillStyle = 'rgba(239, 68, 68, 0.1)';
                sctx.fillRect(
                  ox + DEV_COMBAT_PIT_BOUNDS.x * scale,
                  oy + DEV_COMBAT_PIT_BOUNDS.y * scale,
                  DEV_COMBAT_PIT_BOUNDS.w * scale,
                  DEV_COMBAT_PIT_BOUNDS.h * scale,
                );
                sctx.strokeStyle = 'rgba(239, 68, 68, 0.6)';
                sctx.lineWidth = 0.9;
                sctx.strokeRect(
                  ox + DEV_COMBAT_PIT_BOUNDS.x * scale,
                  oy + DEV_COMBAT_PIT_BOUNDS.y * scale,
                  DEV_COMBAT_PIT_BOUNDS.w * scale,
                  DEV_COMBAT_PIT_BOUNDS.h * scale,
                );
                // East Spawn Pad
                sctx.strokeStyle = '#EF4444';
                sctx.beginPath();
                sctx.arc(
                  ox + DEV_EAST_SPAWN_PAD.x * scale,
                  oy + DEV_EAST_SPAWN_PAD.y * scale,
                  Math.max(2, DEV_EAST_SPAWN_PAD.r * scale),
                  0,
                  Math.PI * 2,
                );
                sctx.stroke();
                // Acoustic Floor Strips
                for (let i = 0; i < DEV_ACOUSTIC_STRIPS.length; i++) {
                  const st = DEV_ACOUSTIC_STRIPS[i];
                  sctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
                  sctx.fillRect(
                    ox + st.x * scale,
                    oy + st.y * scale,
                    st.w * scale,
                    st.h * scale,
                  );
                  sctx.strokeStyle = st.accent;
                  sctx.lineWidth = 0.8;
                  sctx.strokeRect(
                    ox + st.x * scale,
                    oy + st.y * scale,
                    st.w * scale,
                    st.h * scale,
                  );
                }
                // Stealth Ref Ring
                sctx.strokeStyle = 'rgba(34, 211, 238, 0.5)';
                sctx.lineWidth = 0.8;
                sctx.beginPath();
                sctx.arc(
                  ox + DEV_ARENA_STEALTH_REF.x * scale,
                  oy + DEV_ARENA_STEALTH_REF.y * scale,
                  Math.max(3, DEV_ARENA_STEALTH_REF.stealthRadius * scale),
                  0,
                  Math.PI * 2,
                );
                sctx.stroke();
              } else if (devRoomSubId === 'dev_stage') {
                // 5 Cast Pedestals + MrLuke1618 Cameo
                for (let i = 0; i < DEV_BAY3_CAST_SHOWCASE.length; i++) {
                  const ped = DEV_BAY3_CAST_SHOWCASE[i];
                  sctx.fillStyle = ped.accentColor;
                  sctx.beginPath();
                  sctx.arc(ox + ped.x * scale, oy + ped.y * scale, 2.2, 0, Math.PI * 2);
                  sctx.fill();
                }
                sctx.fillStyle = '#22D3EE';
                sctx.fillRect(
                  ox + DEV_MRLUKE_CAMEO_POS.x * scale - 2.5,
                  oy + DEV_MRLUKE_CAMEO_POS.y * scale - 2.5,
                  5,
                  5,
                );
              } else if (devRoomSubId === 'dev_87') {
                sctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
                sctx.strokeStyle = '#F59E0B';
                sctx.lineWidth = 0.9;
                sctx.fillRect(
                  ox + DEV_87_DJ_BOOTH_BOUNDS.x * scale,
                  oy + DEV_87_DJ_BOOTH_BOUNDS.y * scale,
                  DEV_87_DJ_BOOTH_BOUNDS.w * scale,
                  DEV_87_DJ_BOOTH_BOUNDS.h * scale,
                );
                sctx.strokeRect(
                  ox + DEV_87_DJ_BOOTH_BOUNDS.x * scale,
                  oy + DEV_87_DJ_BOOTH_BOUNDS.y * scale,
                  DEV_87_DJ_BOOTH_BOUNDS.w * scale,
                  DEV_87_DJ_BOOTH_BOUNDS.h * scale,
                );
                sctx.fillStyle = 'rgba(34, 211, 238, 0.16)';
                sctx.strokeStyle = '#22D3EE';
                sctx.lineWidth = 0.9;
                sctx.fillRect(
                  ox + DEV_87_DANCE_FLOOR_BOUNDS.x * scale,
                  oy + DEV_87_DANCE_FLOOR_BOUNDS.y * scale,
                  DEV_87_DANCE_FLOOR_BOUNDS.w * scale,
                  DEV_87_DANCE_FLOOR_BOUNDS.h * scale,
                );
                sctx.strokeRect(
                  ox + DEV_87_DANCE_FLOOR_BOUNDS.x * scale,
                  oy + DEV_87_DANCE_FLOOR_BOUNDS.y * scale,
                  DEV_87_DANCE_FLOOR_BOUNDS.w * scale,
                  DEV_87_DANCE_FLOOR_BOUNDS.h * scale,
                );
              }
            }

            // Obstacles & interior partition walls / baffles
            for (let i = 0; i < roomObs.length; i++) {
              const obs = roomObs[i];
              if (!obs) continue;
              if (obs.id === 'b2t_reactor_vines' && snap.vinesCleared) continue;
              if (obs.id === 'b207_bridge_gap' && snap.b207BridgeLowered)
                continue;
              sctx.fillStyle =
                obs.kind === 'structural_wall'
                  ? '#64748B'
                  : obs.blocksLight
                    ? 'rgba(51, 65, 85, 0.85)'
                    : 'rgba(30, 41, 59, 0.65)';
              sctx.fillRect(
                ox + obs.x * scale,
                oy + obs.y * scale,
                Math.max(2, obs.w * scale),
                Math.max(2, obs.h * scale),
              );
            }

            if (isDevSandboxRoom(snap.roomId)) {
              // Active DEV Room Header Label
              sctx.fillStyle = 'rgba(6, 9, 15, 0.88)';
              sctx.fillRect(2, 2, w - 4, 13);
              sctx.fillStyle = '#22D3EE';
              sctx.font = "bold 7.5px 'JetBrains Mono', monospace";
              sctx.textAlign = 'center';
              sctx.textBaseline = 'middle';
              sctx.fillText(`${room.code} • ${room.name}`, w * 0.5, 8.5, w - 8);
            }

            // Perimeter walls
            sctx.strokeStyle = room.isSafeRoom
              ? 'rgba(46, 196, 182, 0.72)'
              : isDevSandboxRoom(snap.roomId)
                ? 'rgba(34, 211, 238, 0.58)'
                : 'rgba(148, 163, 184, 0.55)';
            sctx.lineWidth = 1.4;
            sctx.strokeRect(ox, oy, drawW, drawH);

            // Doorway ticks (+ DEV Room Micro Tags & Sector-87 Lock/Unlock in DEV-01)
            const keySet = new Set<KeyItemId>(safeOwnedKeys);
            for (let i = 0; i < roomDoors.length; i++) {
              const d = roomDoors[i];
              if (!d) continue;
              const isSector87 = d.id === 'door_dev1_sector87';
              const isDevAdjacent = isDevSandboxRoom(d.targetRoom);
              const unlocked = isSector87
                ? isSector87Unlocked
                : isDoorUnlockedForPlayer(d, {
                    operativeId: snap.operativeId,
                    ownedKeyItems: keySet,
                    statueSolved: snap.statueSolved,
                    generatorPowered: snap.generatorPowered,
                    vinesCleared: snap.vinesCleared,
                    aegisOverrideComplete: snap.aegisOverrideComplete,
                    guardShutterOpen: snap.guardShutterOpen,
                    f111ShortcutOpen: snap.f111ShortcutOpen,
                    b106ShortcutOpen: snap.b106ShortcutOpen,
                    b114ShortcutOpen: snap.b114ShortcutOpen,
                    b202LadderOpen: snap.b202LadderOpen,
                    b210BulkheadUnlocked: snap.b210BulkheadUnlocked,
                  });
              sctx.fillStyle = isSector87
                ? isSector87Unlocked
                  ? '#22D3EE'
                  : '#EF4444'
                : isDevAdjacent
                  ? '#22D3EE'
                  : d.isSafeRoomDoor
                    ? '#2EC4B6'
                    : unlocked
                      ? '#F4A261'
                      : '#D90429';
              const dx = ox + d.x * scale;
              const dy = oy + d.y * scale;
              const dw = Math.max(3, d.w * scale);
              const dh = Math.max(3, d.h * scale);
              sctx.fillRect(dx - 0.5, dy - 0.5, dw + 1, dh + 1);

              if (isDevSandboxRoom(snap.roomId)) {
                const microTag = isSector87
                  ? 'S87'
                  : FACILITY_ROOMS[d.targetRoom]?.code;
                if (microTag) {
                  sctx.save();
                  sctx.font = "bold 6.5px 'JetBrains Mono', monospace";
                  sctx.fillStyle = isSector87
                    ? isSector87Unlocked
                      ? '#22D3EE'
                      : '#FCA5A5'
                    : '#22D3EE';
                  sctx.textBaseline = 'middle';
                  if (d.orientation === 'vertical') {
                    const onWest = d.x < roomW * 0.5;
                    sctx.textAlign = onWest ? 'left' : 'right';
                    sctx.fillText(
                      microTag,
                      onWest ? dx + dw + 2.5 : dx - 2.5,
                      dy + dh * 0.5,
                    );
                  } else {
                    const onNorth = d.y < roomH * 0.5;
                    sctx.textAlign = 'center';
                    sctx.fillText(
                      microTag,
                      dx + dw * 0.5,
                      onNorth ? dy + dh + 5.5 : dy - 5.5,
                    );
                  }
                  sctx.restore();
                }
              }
            }
          }

          ctx.drawImage(staticCvs, 0, 0);

          if (isDevSandboxRoom(snap.roomId)) {
            const beaconIdx =
              devRoomSubId === 'dev_sandbox'
                ? 0
                : devRoomSubId === 'dev_arena'
                  ? 1
                  : devRoomSubId === 'dev_range'
                    ? 2
                    : devRoomSubId === 'dev_stage'
                      ? 3
                      : -1;
            const cb =
              beaconIdx >= 0 ? DEV_COMMENTARY_BEACONS[beaconIdx] : undefined;
            if (cb) {
              const beaconPulse = 0.6 + 0.4 * Math.sin((now / 1000) * 5);
              const cx = ox + cb.x * scale;
              const cy = oy + cb.y * scale;
              ctx.fillStyle = `rgba(34, 211, 238, ${0.28 * beaconPulse})`;
              ctx.beginPath();
              ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#22D3EE';
              ctx.beginPath();
              ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Live DEV Sandbox Enemy & Dummy Dots
          const devDots = snap.devEnemies ?? snap.extractionEnemies;
          if (isDevSandboxRoom(snap.roomId) && devDots && devDots.length > 0) {
            for (let i = 0; i < devDots.length; i++) {
              const en = devDots[i];
              const isDummy =
                'isDummy' in en && Boolean(en.isDummy);
              const ex = ox + en.x * scale;
              const ey = oy + en.y * scale;
              ctx.fillStyle = isDummy ? '#F59E0B' : '#EF4444';
              ctx.beginPath();
              ctx.arc(ex, ey, en.isBoss ? 3.2 : 2.1, 0, Math.PI * 2);
              ctx.fill();
              if (en.isBoss || isDummy) {
                ctx.strokeStyle = isDummy ? '#F8FAFC' : '#F59E0B';
                ctx.lineWidth = 0.8;
                ctx.stroke();
              }
            }
          }

          // Subtle item / lore blips
          const snapPickups = Array.isArray(snap.pickups) ? snap.pickups : [];
          for (let i = 0; i < snapPickups.length; i++) {
            const pk = snapPickups[i];
            if (!pk || pk.collected || pk.roomId !== room.id) continue;
            ctx.fillStyle = 'rgba(255, 243, 176, 0.75)';
            ctx.beginPath();
            ctx.arc(
              ox + pk.x * scale,
              oy + pk.y * scale,
              1.6,
              0,
              Math.PI * 2,
            );
            ctx.fill();
          }
          const snapLore = Array.isArray(snap.loreCollectibles)
            ? snap.loreCollectibles
            : [];
          for (let i = 0; i < snapLore.length; i++) {
            const lc = snapLore[i];
            if (!lc || lc.collected || lc.roomId !== room.id) continue;
            ctx.fillStyle = 'rgba(103, 232, 249, 0.85)';
            ctx.fillRect(
              ox + lc.x * scale - 1.5,
              oy + lc.y * scale - 1.5,
              3,
              3,
            );
          }

          // Active Extraction Time Pylons on Radar
          if (snap.extractionTimePylons) {
            for (let i = 0; i < snap.extractionTimePylons.length; i++) {
              const py = snap.extractionTimePylons[i];
              if (py.collected) continue;
              const isAmber = (py.bonusSec ?? 30) >= 30;
              const px = ox + py.x * scale;
              const pyPos = oy + py.y * scale;
              ctx.fillStyle = isAmber ? '#F59E0B' : '#22D3EE';
              ctx.strokeStyle = '#F8FAFC';
              ctx.lineWidth = 0.9;
              ctx.beginPath();
              ctx.moveTo(px, pyPos - 3);
              ctx.lineTo(px + 3, pyPos);
              ctx.lineTo(px, pyPos + 3);
              ctx.lineTo(px - 3, pyPos);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            }
          }

          // Active Extraction Flare Beacon on Radar
          if (snap.extractionFlare?.active) {
            const fx = ox + snap.extractionFlare.x * scale;
            const fy = oy + snap.extractionFlare.y * scale;
            ctx.strokeStyle = '#10B981';
            ctx.fillStyle = 'rgba(16, 185, 129, 0.35)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(fx, fy, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }

          // Active Objective / Boss / Extraction Drop Pod Ping
          const pingTarget =
            snap.extractionSupplyDrop?.active &&
            !snap.extractionSupplyDrop.collected
              ? {
                  x: snap.extractionSupplyDrop.x,
                  y: snap.extractionSupplyDrop.y,
                  color: '#F59E0B',
                }
              : snap.objectivePing ?? null;
          if (pingTarget) {
            const px = ox + pingTarget.x * scale;
            const py = oy + pingTarget.y * scale;
            const pulse = ((now / 1000) * 1.4) % 1;
            ctx.strokeStyle = pingTarget.color;
            ctx.globalAlpha = Math.max(0.15, 1 - pulse);
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(px, py, Math.max(2, 3 + pulse * 8), 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
            ctx.fillStyle = pingTarget.color;
            ctx.beginPath();
            ctx.arc(px, py, 2.3, 0, Math.PI * 2);
            ctx.fill();
          }

          // Live calibrated camera viewport bounds rectangle
          if (
            snap.camX !== undefined &&
            snap.camY !== undefined &&
            snap.viewW &&
            snap.viewH
          ) {
            const vx = ox + snap.camX * scale;
            const vy = oy + snap.camY * scale;
            const rx0 = Math.max(ox, vx);
            const ry0 = Math.max(oy, vy);
            const rx1 = Math.min(ox + drawW, vx + snap.viewW * scale);
            const ry1 = Math.min(oy + drawH, vy + snap.viewH * scale);
            if (rx1 > rx0 && ry1 > ry0) {
              ctx.save();
              ctx.strokeStyle = 'rgba(34, 211, 238, 0.42)';
              ctx.lineWidth = 1;
              ctx.strokeRect(rx0, ry0, rx1 - rx0, ry1 - ry0);
              ctx.restore();
            }
          }

          // Player directional arrow + subtle view wedge
          const mx = ox + snap.playerX * scale;
          const my = oy + snap.playerY * scale;
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(snap.playerAngle);
          if (snap.flashlightOn) {
            ctx.fillStyle = 'rgba(255, 243, 176, 0.16)';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, 16, -0.45, 0.45);
            ctx.closePath();
            ctx.fill();
          }
          ctx.fillStyle = '#FFF3B0';
          ctx.strokeStyle = '#07090D';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(5.5, 0);
          ctx.lineTo(-4, -3.6);
          ctx.lineTo(-2, 0);
          ctx.lineTo(-4, 3.6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
      raf = requestAnimationFrame(renderRadar);
    };

    raf = requestAnimationFrame(renderRadar);
    return () => cancelAnimationFrame(raf);
  }, [showCorners, hudAnimationsPaused]);

  if (!isPlaying) return null;

  const activeRoom =
    FACILITY_ROOMS[currentRoomId] ?? resolveRoomDef(currentRoomId);
  const resolvedCurrentDevRoomId = resolveDevSandboxRoomId(currentRoomId);
  const isDev87Room = resolvedCurrentDevRoomId === 'dev_87';
  const isSafeRoom = Boolean(
    isSafeRoomOverride ||
      (activeRoom?.isSafeRoom && currentRoomId !== 'b2_elevator'),
  );
  const zeroHour = computeZeroHourClockFromRemaining(
    remainingSeconds,
    difficulty,
    operativeId,
  );
  const isUnder10Min = remainingSeconds <= 600;
  const isUnder1Hour = remainingSeconds <= 3600;
  const clockColor = isUnder10Min
    ? '#D90429'
    : isUnder1Hour
      ? '#F4A261'
      : '#F8FAFC';

  // Partner badge visibility (B1 / B2 / DEV-00 when partner is present — hidden completely when solo)
  const inSubLevel =
    currentRoomId.startsWith('b1_') ||
    currentRoomId.startsWith('b2_') ||
    (inDevSandbox && (b2ReunionDone || partnerState !== 'UNINJURED'));
  const showPartnerBadge =
    inSubLevel && extractionHud === null && partnerState !== 'LOST';
  const partnerName = trustEstablished
    ? operativeId === 'vance'
      ? 'ELENA'
      : 'MARCUS'
    : operativeId === 'vance'
      ? 'ROSTOVA'
      : 'VANCE';
  const isSeparatedDisplay =
    partnerState === 'SEPARATED' ||
    (partnerState === 'UNINJURED' &&
      currentRoomId.startsWith('b1_') &&
      (b1AirlockPhase !== 'RESCUED' || currentRoomId.startsWith('b1_')));
  const partnerBadgeStatus = isSeparatedDisplay
    ? getPartnerStateLabel('SEPARATED')
    : partnerState === 'UNINJURED' &&
        currentRoomId.startsWith('b2_') &&
        b2ReunionDone
      ? getPartnerStateLabel('UNINJURED')
      : getPartnerStateLabel(partnerState);
  const partnerColor =
    partnerState === 'SACRIFICED'
      ? '#F472B6'
      : partnerState === 'WOUNDED' || partnerState === 'INJURED_EXTRACTED'
        ? '#F4A261'
        : isSeparatedDisplay
          ? '#94A3B8'
          : '#2EC4B6';

  // Weapon ammo string
  const wShort =
    equippedWeapon === 'unarmed'
      ? 'UNARMED'
      : getItemText(equippedWeapon).shortName;
  const weaponStatProfile = getWeaponStatProfile(equippedWeapon);
  const activeDamageClass = weaponDamageClass ?? weaponStatProfile.damageClass;
  const hudDamageClassColor = getHudDamageClassColor(activeDamageClass);
  const rawStatText = weaponStatTag ?? weaponStatProfile.summaryTag;
  const classPrefix = `${activeDamageClass} • `;
  const hudTraitDisplay = rawStatText.startsWith(classPrefix)
    ? rawStatText.slice(classPrefix.length)
    : rawStatText;
  const resolvedCryoCount = cryoCanisterCount ?? cryoCount;
  const useCryoBeltSlot =
    activeThrowableKind === 'cryo_canister' ||
    (activeThrowableKind !== 'frag_grenade' &&
      operativeId === 'elena' &&
      (resolvedCryoCount > 0 || fragCount === 0));
  const clampedVatsFocus = Math.max(
    0,
    Math.min(100, Math.round(tacticalFocusPct ?? vatsFocusPct)),
  );
  const isGun = isFirearmWeapon(equippedWeapon);
  const isBatonEquipped =
    equippedWeapon === 'stun_baton' || equippedWeapon === 'overcharged_baton';
  const isBladeEquipped =
    equippedWeapon === 'combat_knife' || equippedWeapon === 'vibro_blade';
  const clampedCapacitor = Math.max(0, Math.min(100, Math.round(batonCapacitor)));
  const isBatonCharged = clampedCapacitor >= 100;
  const isMeleeRecovering = !isGun && meleeRecoveryMs > 0;
  const curMag = isGun ? (weaponMags[equippedWeapon] ?? 0) : 0;
  const curReserve = !isGun
    ? null
    : equippedWeapon === 'pistol_9mm'
      ? reserve9mm
      : equippedWeapon === 'revolver_38'
        ? reserve38
        : equippedWeapon === 'smg_compact'
          ? reserveSmg + reserve9mm
          : equippedWeapon === 'shotgun_riot'
            ? reserveShotgun
            : equippedWeapon === 'grenade_launcher'
              ? launcherAmmoMode === 'acid'
                ? `${reserveAcidRounds}A`
                : `${reserveIncendiaryRounds}F`
              : equippedWeapon === 'cryo_rifle' ||
                  equippedWeapon === 'cryo_heavy_rig'
                ? reserveCryo
                : equippedWeapon === 'smg_infinite' ||
                    equippedWeapon === 'aegis_disruptor'
                  ? '∞'
                  : equippedWeapon === 'rail_pistol'
                    ? 'CAP'
                    : reserveMagnum;

  const isRadioActive = Boolean(radioTxLabel || activeRadioCheckIn);
  const isHaleTransmission = Boolean(
    activeRadioCheckIn ||
      (radioTxLabel && radioTxLabel.toUpperCase().includes('HALE')) ||
      (isRadioActive &&
        (subtitleSpeaker === 'HALE' || subtitleSpeaker === 'OVERLORD_HALE')),
  );
  const radioLabelText =
    radioTxLabel ??
    (activeRadioCheckIn ? '94.8 MHz • HALE' : '94.8 MHz • HALE');

  const speakerBadgeText = (spk: DialogueSpeaker): string => {
    const locBadges = getLocaleNarrativePack(locale)?.speakerBadges;
    if (locBadges) {
      return sanitizeDialogueAndHudText(locBadges[spk] ?? locBadges.SYSTEM);
    }
    switch (spk) {
      case 'HALE':
      case 'OVERLORD_HALE':
        return 'OVERLORD 01: HALE';
      case 'ELENA':
      case 'ELENA_ROSTOVA':
        return 'DR. ROSTOVA';
      case 'VANCE':
      case 'MARCUS_VANCE':
        return 'MARCUS VANCE';
      case 'FACILITY_AI':
      case 'SYSTEM_TERMINAL':
        return 'CRADLE AI';
      case 'ARIS_THORNE':
        return 'DR. THORNE';
      case 'CHIEF_KOWALSKI':
        return 'ENG. KOWALSKI';
      case 'GUARD_MERCER':
        return 'BIO SECURITY';
      case 'SUIT_BLACK_BOX':
        return 'SUIT BLACK BOX';
      case 'VAULT_TERMINAL':
        return 'VAULT TERMINAL';
      case 'SHIBA_DOG':
        return 'DIRECTOR SHIBA';
      case 'ARCHITECT':
        return 'THE ARCHITECT';
      default:
        return 'THE CRADLE';
    }
  };

  const speakerAccent = (spk: DialogueSpeaker): string => {
    switch (spk) {
      case 'HALE':
      case 'OVERLORD_HALE':
        return '#2EC4B6';
      case 'ELENA':
      case 'ELENA_ROSTOVA':
        return '#67E8F9';
      case 'VANCE':
      case 'MARCUS_VANCE':
        return '#FFF3B0';
      case 'FACILITY_AI':
      case 'SYSTEM_TERMINAL':
        return '#D90429';
      case 'SUIT_BLACK_BOX':
        return '#F4A261';
      default:
        return '#F4A261';
    }
  };

  const cleanSubText = sanitizeDialogueAndHudText(subtitleText);
  const activeTierOptics = getTacticalLoadoutTier(outfitId, operativeId);
  const activeDev87Track =
    DEV87_JUKEBOX_TRACKS[dev87TrackIndex] ?? DEV87_JUKEBOX_TRACKS[0];

  const cornerShellStyle: React.CSSProperties = {
    backgroundColor: 'rgba(7, 11, 18, 0.88)',
    border: '1px solid rgba(148, 163, 184, 0.24)',
    borderRadius: '6px',
  };

  const cornerVisibilityClass = showCorners
    ? 'opacity-100 scale-100 pointer-events-auto'
    : 'opacity-0 scale-[0.98] pointer-events-none';

  const fpsColor: string = !fpsStats
    ? '#2EC4B6'
    : fpsStats.fps >= 55
      ? '#2EC4B6'
      : fpsStats.fps >= 35
        ? '#F4A261'
        : '#D90429';

  let waveObjText: string | null = null;
  let waveObjDetail: string | null = null;
  let waveObjProgress = 0;
  let waveObjDone = false;

  if (showCorners && isExtractionActive && extractionHud !== null) {
    const obj: ExtractionWaveObjective =
      extractionHud.waveObjective ??
      extractionWaveObjective ??
      (extractionHud.wave === 1
        ? {
            wave: 1,
            title: 'CONTAINMENT SWEEP',
            detail: 'Neutralize all initial breach specimens',
            kind: 'containment',
            current:
              extractionHud.waveEliminated ??
              Math.max(
                0,
                (extractionHud.waveTotalSpawns ?? 9) -
                  extractionHud.hostilesLeft,
              ),
            target:
              extractionHud.waveTotalSpawns ??
              Math.max(9, extractionHud.hostilesLeft),
            completed: extractionHud.hostilesLeft <= 0,
          }
        : extractionHud.wave === 2
          ? {
              wave: 2,
              title: 'TELEMETRY UPLINK',
              detail:
                'Upload 2 Security Relay Beacons while holding off reinforcements',
              kind: 'uplink',
              current: (extractionHud.securityRelays ?? []).filter(
                (r) => r.synced,
              ).length,
              target: 2,
              completed:
                (extractionHud.securityRelays ?? []).filter((r) => r.synced)
                  .length >= 2,
            }
          : {
              wave: extractionHud.wave,
              title: 'ALPHA NEUTRALIZATION & EXTRACTION',
              detail:
                'Defeat the armored Bio-Warden Boss and reach the Extraction Lift zone',
              kind: 'alpha_evac',
              bossDefeated: extractionHud.beaconActive,
              completed: false,
            });

    const waveStr: string = String(obj.wave).padStart(2, '0');
    if (obj.kind === 'containment') {
      const safeTarget = Math.max(1, obj.target);
      const safeCur = Math.min(safeTarget, Math.max(0, obj.current));
      waveObjText = `WAVE ${waveStr} • CONTAINMENT SWEEP (${safeCur} / ${safeTarget} ELIMINATED)`;
      waveObjDetail = obj.detail;
      waveObjProgress = Math.round((safeCur / safeTarget) * 100);
      waveObjDone = obj.completed || safeCur >= safeTarget;
    } else if (obj.kind === 'uplink') {
      const safeCur = Math.min(obj.target, Math.max(0, obj.current));
      waveObjText = `WAVE ${waveStr} • TELEMETRY UPLINK (${safeCur} / ${obj.target} RELAYS SYNCED)`;
      waveObjDetail = obj.detail;
      waveObjProgress = Math.round((safeCur / obj.target) * 100);
      waveObjDone = obj.completed || safeCur >= obj.target;
    } else {
      const statusPart: string = obj.bossDefeated
        ? 'TARGET NEUTRALIZED -> REACH EVAC'
        : 'ELIMINATE BIO-WARDEN BOSS';
      waveObjText = `WAVE ${waveStr} • ALPHA NEUTRALIZATION & EXTRACTION (${statusPart})`;
      waveObjDetail = obj.detail;
      waveObjProgress = obj.bossDefeated ? 100 : 35;
      waveObjDone = obj.completed || obj.bossDefeated;
    }
  }
  const objAccent: string = waveObjDone ? '#22D3EE' : '#F59E0B';

  const beltSlots: TacticalBeltSlotConfig[] = [
    {
      slotKey: 'G',
      keyBadge: '[G]',
      aimKind: 'DECOY_G',
      count: decoys,
      accent: '#F59E0B',
      title: 'Acoustic Glass Bottle [Hold G to Aim 300px Lure]',
    },
    useCryoBeltSlot
      ? {
          slotKey: 'X',
          keyBadge: '[X] CRYO',
          aimKind: 'GRENADE_V',
          count: resolvedCryoCount,
          accent: '#22D3EE',
          title: 'Liquid Cryo-Canister [Hold X to Aim 162px Freeze]',
        }
      : {
          slotKey: 'X',
          keyBadge: '[X] FRAG',
          aimKind: 'GRENADE_V',
          count: fragCount,
          accent: '#EF4444',
          title: 'Frag Grenade [Hold X to Aim 150px Blast]',
        },
    {
      slotKey: 'T',
      keyBadge: '[T]',
      aimKind: 'SNARE_T',
      count: snareCount,
      accent: '#22D3EE',
      title: 'Shock-Wire Snare [Hold T to Aim 110px Tripwire]',
    },
    {
      slotKey: 'H',
      keyBadge: '[H]',
      aimKind: null,
      count: healCount,
      accent: '#22D3EE',
      title: 'Quick-Heal Bio-Gel / Herb [H]',
    },
  ];

  return (
    <>
      {/* CONTEXTUAL 94.8 MHz CUTSCENE RADIO WAVEFORM PILL (Shown during Phase 2 Overlord Hale Intro Contact while 4-corner HUD is hidden) */}
      {isPlaying &&
        !isDying &&
        !isHudHidden &&
        inCutscene &&
        isRadioActive && (
          <div
            className={`absolute ${
              isMobile ? 'top-14 left-8' : 'top-14 left-4'
            } z-30 pointer-events-none px-2.5 py-1.5 shadow-lg flex items-center gap-2.5`}
            style={cornerShellStyle}>
            {isHaleTransmission && (
              <div
                className="w-9 h-9 sm:w-10 sm:h-10 aspect-square rounded bg-[#050B11] border border-[#22D3EE]/80 overflow-hidden shrink-0 flex items-center justify-center"
                style={{aspectRatio: '1 / 1'}}>
                <img
                  src={ASSET_URLS.operator_radio_portrait}
                  alt="Overlord Hale"
                  className="w-full h-full object-contain block pointer-events-none select-none"
                  style={{imageRendering: 'pixelated'}}
                />
              </div>
            )}
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE] animate-pulse shrink-0" />
                <span
                  className="px-1.5 py-[1px] rounded bg-[#06090F] border border-[#22D3EE]/55 text-[9px] font-bold tracking-[0.1em] text-[#22D3EE] shrink-0"
                  style={{fontFamily: "'JetBrains Mono', monospace"}}>
                  94.8 MHz
                </span>
                <span
                  className="text-[10px] font-bold tracking-[0.1em] text-[#F8FAFC] whitespace-nowrap"
                  style={{fontFamily: "'JetBrains Mono', monospace"}}>
                  {isHaleTransmission ? 'OVERLORD HALE' : radioLabelText}
                </span>
              </div>
              <div className="w-14 shrink-0">
                <svg
                  width="56"
                  height="10"
                  viewBox="0 0 56 10"
                  className="block"
                  aria-hidden="true">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((idx) => (
                    <rect
                      key={idx}
                      x={idx * 5.6}
                      y={isVoiceSpeaking ? (idx % 2 === 0 ? 1 : 2.5) : 3.5}
                      width="3"
                      height={isVoiceSpeaking ? (idx % 2 === 0 ? 8 : 5) : 3}
                      rx="1"
                      fill="#22D3EE"
                      className={isVoiceSpeaking ? 'animate-pulse' : ''}
                      style={{animationDelay: `${idx * 65}ms`}}
                    />
                  ))}
                </svg>
              </div>
            </div>
          </div>
        )}

      {/* 1. TOP-LEFT CORNER: FACILITY CLOCK, ROOM TELEMETRY, MOBILE ECG TAP ZONE & CONTEXTUAL RADIO WAVEFORM */}
      <div
        className={`absolute ${
          isMobile ? 'top-[80px] left-3' : 'top-[80px] left-3'
        } z-20 flex flex-col items-start gap-1.5 ${
          isExtractionActive || isDev87Room
            ? 'max-w-none'
            : 'max-w-[280px]'
        } transition-all duration-300 ${cornerVisibilityClass}`}>
        <div
          className={`${isMobile ? 'px-2.5 py-1.5' : 'px-3 py-2'} shadow-lg`}
          style={cornerShellStyle}>
          {extractionHud !== null ? (
            <div className="flex flex-col gap-1.5 leading-none w-full min-w-[224px]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <Zap
                    size={14}
                    className={
                      extractionHud.clockSeconds < 30
                        ? 'text-[#EF4444] animate-pulse shrink-0'
                        : 'text-[#22D3EE] shrink-0'
                    }
                  />
                  <span
                    ref={extractionClockDomRef}
                    data-testid="extraction-countdown-clock"
                    className={`text-[19px] font-bold tracking-[0.06em] leading-none ${
                      extractionHud.clockSeconds < 30
                        ? 'text-[#EF4444] animate-pulse'
                        : 'text-[#22D3EE]'
                    }`}
                    style={{fontFamily: "'JetBrains Mono', monospace"}}>
                    {formatExtractionClockMs(extractionHud.clockSeconds)}
                  </span>
                </div>
                <span
                  className="text-[9.5px] font-bold tracking-[0.12em] uppercase text-[#94A3B8]"
                  style={{fontFamily: "'JetBrains Mono', monospace"}}>
                  {extractionHud.clockSeconds < 30
                    ? 'CRITICAL <30s'
                    : 'EVAC CLOCK'}
                </span>
              </div>

              <div
                className="flex items-center justify-between gap-2 text-[9.5px] font-bold tracking-wider pt-0.5 border-t border-slate-800/80"
                style={{fontFamily: "'JetBrains Mono', monospace"}}>
                <span className="flex items-center gap-1.5">
                  <span className="text-[#22D3EE]">
                    {extractionHud.cyanPylonsLeft}x+15s
                  </span>
                  <span className="text-slate-600">/</span>
                  <span className="text-[#F59E0B]">
                    {extractionHud.amberPylonsLeft}x+30s
                  </span>
                </span>
                <span
                  className={
                    extractionHud.hazardActiveTimer > 0
                      ? 'text-[#22D3EE] animate-pulse'
                      : extractionHud.hazardCooldown > 0
                        ? 'text-[#F59E0B]'
                        : 'text-[#22D3EE]'
                  }>
                  {extractionHud.hazardActiveTimer > 0
                    ? `HAZARD ${extractionHud.hazardActiveTimer.toFixed(1)}s`
                    : extractionHud.hazardCooldown > 0
                      ? `HAZARD ${Math.ceil(extractionHud.hazardCooldown)}s`
                      : 'HAZARD READY'}
                </span>
              </div>

              {extractionHud.beaconActive && (
                <div
                  className="flex items-center justify-between gap-2 px-1.5 py-1 rounded bg-[#10B981]/15 border border-[#22D3EE]/70 text-[9.5px] font-bold tracking-wider text-[#6EE7B7]"
                  style={{fontFamily: "'JetBrains Mono', monospace"}}>
                  <span>
                    {extractionHud.flareProgressSec > 0.02
                      ? `EXTRACTING... ${extractionHud.flareProgressSec.toFixed(1)} / ${extractionHud.flareRequiredSec.toFixed(1)}s`
                      : extractionHud.wave >= 10
                        ? 'WAVE 10 FLARE [1.5x BONUS]'
                        : 'WAVE 5 FLARE ACTIVE'}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-baseline gap-2 leading-none">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  onToggleSpeedrunTimer();
                }}
                title="Facility Clock (Click to toggle Speedrun Timer)"
                className={`text-[18px] font-bold tracking-[0.06em] leading-none ${
                  isUnder10Min ? 'animate-pulse' : ''
                }`}
                style={{
                  color: clockColor,
                  fontFamily: "'JetBrains Mono', monospace",
                }}>
                {zeroHour.clockText}
              </button>
              <span
                className="text-[9.5px] font-bold tracking-[0.14em] text-slate-400 uppercase"
                style={{fontFamily: "'JetBrains Mono', monospace"}}>
                PURGE 00:00:00
              </span>
              {showSpeedrunTimer && (
                <span
                  className="text-[10px] font-bold text-[#67E8F9] pl-1 border-l border-slate-700"
                  style={{fontFamily: "'JetBrains Mono', monospace"}}>
                  {formatSpeedrunTimerMs(elapsedSeconds)}
                </span>
              )}
            </div>
          )}

          {isExtractionActive ? (
            <div
              data-testid="extraction-arena-header"
              className={`mt-1.5 text-[10.5px] sm:text-[12px] font-bold uppercase tracking-[0.1em] leading-tight transition-opacity duration-700 whitespace-nowrap ${
                roomHeaderBright ? 'opacity-100' : 'opacity-75'
              }`}
              style={{
                fontFamily: DESIGN_TOKENS.fonts.display,
                color: '#F8FAFC',
              }}>
              <span style={{color: '#F59E0B'}}>PROTOCOL: EXTRACTION — </span>
              <span>{activeArenaBlueprint.name.toUpperCase()}</span>
            </div>
          ) : (
            <div
              className={`mt-1 text-[12px] font-bold uppercase tracking-[0.12em] leading-tight transition-opacity duration-700 whitespace-normal break-words ${
                isDev87Room ? 'max-w-[420px]' : 'max-w-[250px]'
              } ${roomHeaderBright ? 'opacity-100' : 'opacity-65'}`}
              style={{
                fontFamily: "'Chakra Petch', 'Rajdhani', sans-serif",
                color: isDev87Room ? '#22D3EE' : '#E2E8F0',
              }}>
              {isDev87Room
                ? `DEV-87 • ${activeDev87Track.fullLabel}`
                : isDevSandboxRoom(currentRoomId)
                  ? `${activeRoom?.code ?? 'DEV'} • ${activeRoom?.name ?? getRoomName(currentRoomId)}`
                  : `${activeRoom?.code ?? 'SEC'} — ${getRoomName(currentRoomId)}`}
            </div>
          )}

          {/* Contextual Radio Waveform (Slides down ONLY while Overlord Hale or Suit Black Box transmits) */}
          {isRadioActive && (
            <div className="mt-1.5 pt-1.5 border-t border-slate-700/60">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {isHaleTransmission && (
                    <div
                      className="w-9 h-9 sm:w-10 sm:h-10 aspect-square rounded bg-[#050B11] border border-[#22D3EE]/80 overflow-hidden shrink-0 flex items-center justify-center"
                      style={{aspectRatio: '1 / 1'}}>
                      <img
                        src={ASSET_URLS.operator_radio_portrait}
                        alt="Overlord Hale"
                        className="w-full h-full object-contain block pointer-events-none select-none"
                        style={{imageRendering: 'pixelated'}}
                      />
                    </div>
                  )}
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE] animate-pulse shrink-0" />
                      {isHaleTransmission && (
                        <span
                          className="px-1.5 py-[1px] rounded bg-[#06090F] border border-[#22D3EE]/55 text-[8.5px] font-bold tracking-wider text-[#22D3EE] shrink-0"
                          style={{fontFamily: "'JetBrains Mono', monospace"}}>
                          94.8 MHz
                        </span>
                      )}
                      <span
                        className="text-[10px] font-bold tracking-[0.08em] text-[#F8FAFC] whitespace-normal break-words leading-tight"
                        style={{fontFamily: "'JetBrains Mono', monospace"}}>
                        {isHaleTransmission ? 'OVERLORD HALE' : radioLabelText}
                      </span>
                    </div>
                    <div className="w-12 shrink-0">
                      <svg
                        width="48"
                        height="10"
                        viewBox="0 0 48 10"
                        className="block"
                        aria-hidden="true">
                        {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
                          <rect
                            key={idx}
                            x={idx * 6}
                            y={isVoiceSpeaking ? (idx % 2 === 0 ? 1 : 2.5) : 3.5}
                            width="3.2"
                            height={isVoiceSpeaking ? (idx % 2 === 0 ? 8 : 5) : 3}
                            rx="1"
                            fill="#22D3EE"
                            className={isVoiceSpeaking ? 'animate-pulse' : ''}
                            style={{animationDelay: `${idx * 70}ms`}}
                          />
                        ))}
                      </svg>
                    </div>
                  </div>
                </div>
                {activeRadioCheckIn && (
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      onOpenRadioIntel(activeRadioCheckIn.id);
                    }}
                    className={`${
                      isMobile
                        ? 'min-w-[48px] min-h-[48px] px-2.5 text-[10px] flex items-center justify-center'
                        : 'px-1.5 py-0.5 text-[9px]'
                    } rounded bg-[#22D3EE]/15 hover:bg-[#22D3EE]/30 border border-[#22D3EE]/60 font-bold text-[#22D3EE] shrink-0 touch-none`}>
                    {isMobile ? 'LOG' : '[J]'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Mobile Top-Left Direct Tap Zone: ECG Monitor (Quick-Heal) + Partner Badge */}
        {isMobile && (
          <>
            <EcgMonitor
              variant="corner"
              isMobile={true}
              isPaused={hudAnimationsPaused}
              hp={hp}
              maxHp={maxHp}
              infected={infected}
              poisoned={poisoned}
              toxic={toxic}
              frozen={frozen}
              stamina={stamina}
              maxStamina={maxStamina}
              defeatHazardSource={defeatHazardSource}
              onQuickHeal={onQuickHeal}
            />
            {!isDev87Room && (
              <div className="flex flex-wrap items-center gap-1.5">
                {isStealthActive && (
                  <div
                    data-testid="stealth-active-badge"
                    className="px-2.5 py-1 flex items-center gap-1.5 text-[10px] font-bold tracking-[0.12em] text-[#22D3EE] shadow-md"
                    style={{
                      ...cornerShellStyle,
                      backgroundColor: 'rgba(12, 18, 28, 0.9)',
                      borderColor: '#22D3EE',
                      boxShadow: '0 0 12px rgba(34, 211, 238, 0.35)',
                      fontFamily: "'JetBrains Mono', monospace",
                    }}>
                    <span className="w-2 h-2 rounded-full bg-[#22D3EE] animate-pulse shrink-0" />
                    <span>STEALTH ACTIVE</span>
                  </div>
                )}
                <button
                  type="button"
                  data-testid="hud-vats-focus-strip"
                  onClick={(e) => {
                    e.stopPropagation();
                    gameAudio.playCrispClick();
                    onToggleVats?.();
                  }}
                  className="min-h-[48px] px-2.5 py-1.5 rounded flex flex-col justify-center gap-1 text-left shadow-md touch-none"
                  style={{
                    ...cornerShellStyle,
                    backgroundColor: vatsActive
                      ? 'rgba(12, 18, 28, 0.94)'
                      : 'rgba(10, 14, 18, 0.8)',
                    borderColor: vatsActive ? '#22D3EE' : 'rgba(34, 211, 238, 0.38)',
                    fontFamily: "'JetBrains Mono', monospace",
                  }}>
                  <div className="w-full flex items-center justify-between gap-2">
                    <span
                      className={`text-[9.5px] font-bold tracking-[0.08em] whitespace-normal break-words leading-tight ${
                        vatsActive ? 'text-[#22D3EE]' : 'text-[#CBD5E1]'
                      }`}>
                      {vatsActive
                        ? '0.20x LOCK ACTIVE • TAP LIMB • FIRE'
                        : 'V.A.T.S. READY'}
                    </span>
                    <span
                      className="text-[9px] font-bold shrink-0"
                      style={{color: vatsActive ? '#22D3EE' : '#94A3B8'}}>
                      {clampedVatsFocus}%
                    </span>
                  </div>
                  <span className="w-full h-[3px] rounded-full bg-[#06090F] border border-[#1E293B] overflow-hidden block">
                    <span
                      className="h-full block transition-all duration-75"
                      style={{
                        width: `${clampedVatsFocus}%`,
                        backgroundColor: vatsActive ? '#22D3EE' : '#38BDF8',
                      }}
                    />
                  </span>
                </button>
              </div>
            )}
            {showPartnerBadge && (
              <div
                className="min-w-[156px] max-w-[210px] px-2.5 py-1 flex items-center justify-between gap-1.5 shadow-md"
                style={cornerShellStyle}>
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor: partnerColor,
                      boxShadow: `0 0 6px ${partnerColor}`,
                    }}
                  />
                  <span
                    className="text-[10.5px] font-bold tracking-[0.1em] text-slate-200 whitespace-normal break-words leading-tight"
                    style={{fontFamily: "'Chakra Petch', sans-serif"}}>
                    {partnerName}
                  </span>
                </div>
                <span
                  className="text-[9.5px] font-bold tracking-wider shrink-0"
                  style={{
                    color: partnerColor,
                    fontFamily: "'JetBrains Mono', monospace",
                  }}>
                  {partnerBadgeStatus}
                </span>
              </div>
            )}
          </>
        )}

        {/* Sleek Top-Left [QA DIRECTOR] Toggle Pill inside DEV-01..04 */}
        {inDevSandbox && onToggleDevDrawer && (
          <button
            type="button"
            data-testid="qa-director-pill"
            onClick={() => {
              gameAudio.playCrispClick();
              onToggleDevDrawer();
            }}
            style={{
              backgroundColor: '#0C121C',
              border: isDevDrawerOpen
                ? '1px solid #22D3EE'
                : '1px solid #1E293B',
              boxShadow: isDevDrawerOpen
                ? '0 0 14px rgba(34, 211, 238, 0.28)'
                : undefined,
              fontFamily: "'JetBrains Mono', monospace",
            }}
            className={`${
              isMobile ? 'min-h-[48px] min-w-[48px] px-3' : 'min-h-[34px] px-2.5'
            } py-1 rounded text-[11px] font-bold tracking-[0.12em] flex items-center gap-2 transition-colors hover:border-[#22D3EE] touch-none`}>
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{
                backgroundColor: isDevDrawerOpen ? '#22D3EE' : '#F59E0B',
                boxShadow: isDevDrawerOpen
                  ? '0 0 8px #22D3EE'
                  : '0 0 6px #F59E0B',
              }}
            />
            {!isMobile && <span className="text-[#22D3EE]">[F1]</span>}
            <span className="text-[#F8FAFC]">QA DIRECTOR</span>
          </button>
        )}

        {/* Clickable Jukebox Track Selector & Section Pill inside DEV-87 */}
        {isDev87Room && (
          <div
            data-testid="dev87-jukebox-track-strip"
            className="px-2.5 py-2 rounded flex flex-col gap-1.5 shadow-lg"
            style={{
              backgroundColor: 'rgba(7, 11, 18, 0.94)',
              border: '1px solid rgba(34, 211, 238, 0.72)',
              fontFamily: "'JetBrains Mono', monospace",
            }}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold tracking-[0.06em]">
              <span className="text-cyan-200">
                {activeDev87Track.fullLabel}
              </span>
              <span className="text-[#FEF08A]">
                SEC {dev87Karaoke?.sectionIndex ?? 1}/6 •{' '}
                {dev87Karaoke?.sectionLabel ?? PROTOCOL_1987_SECTIONS[0].label}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {DEV87_JUKEBOX_TRACKS.map((trk) => {
                const isActiveTrack = trk.index === activeDev87Track.index;
                return (
                  <button
                    key={trk.code}
                    type="button"
                    data-testid={`dev87-track-${trk.code}`}
                    onClick={() => {
                      gameAudio.playCrispClick();
                      onSelectDev87Track?.(trk.index);
                    }}
                    className={`${
                      isMobile
                        ? 'min-h-[48px] px-3 text-[10.5px]'
                        : 'min-h-[26px] px-2 text-[9.5px]'
                    } py-0.5 rounded font-bold tracking-[0.05em] transition-colors touch-none ${
                      isActiveTrack
                        ? 'bg-[#22D3EE] text-[#06090F] border border-white'
                        : 'bg-[#0C121C] text-white border border-cyan-300/60 hover:border-[#22D3EE] hover:bg-[#22D3EE]/15'
                    }`}>
                    {trk.pillLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Compact Active Buff / Event / Cassette Pills — ONLY when actively running */}
        {frozen && (
          <div
            className="px-2 py-1 text-[10px] font-bold text-[#22D3EE] tracking-wider flex items-center gap-1.5"
            style={{
              ...cornerShellStyle,
              backgroundColor: '#0C121C',
              borderColor: '#22D3EE',
            }}>
            <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE] animate-pulse" />
            <span>CRYO CHILL • FROZEN</span>
          </div>
        )}

        {detoxBoostSec > 0 && (
          <div
            className="px-2 py-1 text-[10px] font-bold text-[#6EE7B7] tracking-wider"
            style={{
              ...cornerShellStyle,
              borderColor: 'rgba(16, 185, 129, 0.65)',
            }}>
            {t('hud.detoxShield')} • {detoxBoostSec}s
          </div>
        )}

        {isCorridorBlackoutActive(currentRoomId, difficulty) && (
          <div
            className="px-2 py-1 text-[10px] font-bold text-[#FFF3B0] tracking-wider flex items-center gap-1.5"
            style={{
              ...cornerShellStyle,
              borderColor: 'rgba(244, 162, 97, 0.7)',
            }}>
            <span className="w-1.5 h-1.5 rounded-full bg-[#F4A261] animate-pulse" />
            <span>{t('hud.blackoutWarning')}</span>
          </div>
        )}

        {selfDestructDisplay !== null && (
          <div
            className="px-2.5 py-1 text-[10.5px] font-bold text-[#FF4D6D] tracking-wider animate-pulse flex items-center gap-1.5"
            style={{
              ...cornerShellStyle,
              borderColor: 'rgba(217, 4, 41, 0.85)',
            }}>
            <span className="w-2 h-2 rounded-full bg-[#FF1E42]" />
            <span>
              {t('hud.selfDestructLabel')} {formatTime(selfDestructDisplay)}
            </span>
          </div>
        )}

        {currentRoomId.startsWith('b1_') &&
          (b1AirlockPhase === 'OXYGEN_COUNTDOWN' ||
            b1AirlockPhase === 'BATTERY_WAVE') && (
            <div
              className="px-2.5 py-1 text-[10px] font-bold text-[#F4A261] tracking-wider"
              style={{
                ...cornerShellStyle,
                borderColor: 'rgba(244, 162, 97, 0.7)',
              }}>
              {b1AirlockPhase === 'BATTERY_WAVE'
                ? `AIRLOCK SEAL: ${b1AirlockWaveDisplay ?? 30}s`
                : `B1 AIRLOCK O2: ${formatTime(b1AirlockOxygenDisplay)}`}
            </div>
          )}

        {b1TheaterWindowDisplay !== null &&
          currentRoomId === 'b1_operating_theater' && (
            <div
              className="px-2.5 py-1 text-[10px] font-bold text-[#FF4D6D] tracking-wider animate-pulse"
              style={{
                ...cornerShellStyle,
                borderColor: 'rgba(255, 36, 66, 0.85)',
              }}>
              PARTNER PINNED • {b1TheaterWindowDisplay.toFixed(1)}s
            </div>
          )}

        {currentRoomId.startsWith('b1_') &&
          (b1FilmDevelopPhase === 'DEVELOPING' ||
            b1FilmDevelopPhase === 'READY') && (
            <div
              className="px-2.5 py-1 text-[10px] font-bold text-[#F4A261] tracking-wider"
              style={cornerShellStyle}>
              {b1FilmDevelopPhase === 'READY'
                ? isMobile
                  ? 'B1 03 FILM READY'
                  : 'B1 03 FILM READY [E]'
                : `B1 03 FILM BATH: ${formatTime(b1FilmDevelopDisplay ?? 90)}`}
            </div>
          )}

        {currentRoomId.startsWith('b2_') &&
          (b2SynthCyclePhase === 'DISTILLING' ||
            b2SynthCyclePhase === 'READY') && (
            <div
              className="px-2.5 py-1 text-[10px] font-bold text-[#67E8F9] tracking-wider"
              style={cornerShellStyle}>
              {b2SynthCyclePhase === 'READY'
                ? isMobile
                  ? 'B2 05 NEUTRALIZER READY'
                  : 'B2 05 NEUTRALIZER READY [E]'
                : `B2 05 CRYO DISTILL: ${formatTime(b2SynthCycleDisplay ?? 120)}`}
            </div>
          )}

        {b207AcidCheckPhase === 'DOWNED_ACID' &&
          currentRoomId.startsWith('b2_') && (
            <div
              className="px-2.5 py-1 text-[10px] font-bold text-[#67E8F9] tracking-wider animate-pulse"
              style={{
                ...cornerShellStyle,
                borderColor: 'rgba(56, 189, 248, 0.8)',
              }}>
              {isMobile ? 'ACID BURN • ANTIDOTE ' : 'ACID BURN • [E] ANTIDOTE '}
              {(b207AcidTimerDisplay ?? 45).toFixed(1)}s
            </div>
          )}

        {b213SiegePhase === 'ACTIVE' && (
          <div
            className="px-2.5 py-1 text-[10px] font-bold text-[#2EC4B6] tracking-wider"
            style={{
              ...cornerShellStyle,
              borderColor: 'rgba(46, 196, 182, 0.8)',
            }}>
            CORE PURGE: {b213SiegeDisplay ?? 60}s LEFT
          </div>
        )}

        {b213SnarePhase === 'SNARED' && currentRoomId === 'b2_reactor' && (
          <div
            className="px-2.5 py-1 text-[10px] font-bold text-[#FF4D6D] tracking-wider animate-pulse"
            style={{
              ...cornerShellStyle,
              borderColor: 'rgba(255, 30, 66, 0.85)',
            }}>
            SNARE CYST • {(b213SnareTimerDisplay ?? 12).toFixed(1)}s
          </div>
        )}

        {extractionHud && extractionHud.phase === 'BREATHER' && (
          <div
            className="px-2.5 py-1.5 flex flex-wrap items-center gap-2 text-[10px] font-bold text-[#22D3EE]"
            style={{
              ...cornerShellStyle,
              borderColor: extractionHud.supplyAvailable
                ? 'rgba(245, 158, 11, 0.85)'
                : 'rgba(34, 211, 238, 0.75)',
            }}>
            <span>
              {extractionHud.wave >= 10 && !extractionHud.endlessOvertime
                ? 'WAVE 10 CLEAR • STAND IN FLARE (3.0s)'
                : `${t('hud.supplyBreatherLabel')} ${extractionHud.breatherLeft}s`}
              {extractionHud.supplyAvailable ? ' • AEGIS POD [E]' : ''}
            </span>
            {!(extractionHud.wave >= 10 && !extractionHud.endlessOvertime) ? (
              <button
                type="button"
                onClick={onExtractionNextWave}
                className={`${
                  isMobile ? 'min-h-[48px] min-w-[48px] px-3' : 'min-h-[30px] px-2.5'
                } py-1 rounded bg-[#F59E0B] text-[#06090F] font-bold text-[9.5px] touch-none`}>
                {t('hud.nextWaveNowBtn')}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onExtractionExtractNow}
                  className={`${
                    isMobile ? 'min-h-[48px] min-w-[48px] px-3' : 'min-h-[30px] px-2.5'
                  } py-1 rounded bg-[#22D3EE] text-[#06090F] font-bold text-[9.5px] touch-none`}>
                  EXTRACT [1.5x BONUS]
                </button>
                {onExtractionEndlessOvertime && (
                  <button
                    type="button"
                    onClick={onExtractionEndlessOvertime}
                    className={`${
                      isMobile ? 'min-h-[48px] min-w-[48px] px-3' : 'min-h-[30px] px-2.5'
                    } py-1 rounded bg-[#0C121C] border border-[#EF4444] text-[#EF4444] font-bold text-[9.5px] touch-none`}>
                    WAVE 11 ENDLESS
                  </button>
                )}
              </>
            )}
            {extractionHud.endlessOvertime && (
              <button
                type="button"
                onClick={onExtractionExtractNow}
                className={`${
                  isMobile ? 'min-h-[48px] min-w-[48px] px-3' : 'min-h-[30px] px-2.5'
                } py-1 rounded bg-[#22D3EE] text-[#06090F] font-bold text-[9.5px] touch-none`}>
                {t('hud.extractNowBtn')}
              </button>
            )}
          </div>
        )}

        {activeTape && (
          <div
            className="px-2 py-1 flex items-center gap-1.5 text-[10px]"
            style={cornerShellStyle}>
            <Activity
              size={12}
              className={
                activeTape.status === 'PLAYING'
                  ? 'text-[#D90429] animate-pulse'
                  : 'text-[#F4A261]'
              }
            />
            <span className="font-bold text-slate-200 whitespace-normal break-words leading-tight max-w-[160px]">
              {activeTape.title}
            </span>
            <button
              type="button"
              onClick={() =>
                activeTape.status === 'PLAYING' ? onPauseTape() : onResumeTape()
              }
              className={`${
                isMobile
                  ? 'min-w-[48px] min-h-[48px] flex items-center justify-center'
                  : 'p-1'
              } rounded bg-slate-800/80 hover:bg-slate-700 text-[#2EC4B6] touch-none`}>
              {activeTape.status === 'PLAYING' ? (
                <Pause size={11} />
              ) : (
                <Play size={11} />
              )}
            </button>
            <button
              type="button"
              onClick={onStopTape}
              className={`${
                isMobile
                  ? 'min-w-[48px] min-h-[48px] flex items-center justify-center'
                  : 'p-1'
              } rounded bg-[#D90429]/25 hover:bg-[#D90429]/40 text-[#FF4D6D] touch-none`}>
              <Square size={10} />
            </button>
          </div>
        )}
      </div>

      {/* TOP-CENTER EXTRACTION WAVE OBJECTIVE BANNER & BOSS HEALTH BAR */}
      {showCorners && (bossHud || (isExtractionActive && extractionHud !== null)) && (
        <div
          className={`absolute top-[80px] left-1/2 -translate-x-1/2 z-20 pointer-events-none w-full px-3 flex flex-col items-center gap-1.5 ${
            isMobile ? 'max-w-[240px] sm:max-w-[360px]' : 'max-w-[560px]'
          }`}>
          {waveObjText && (
            <div
              data-testid="extraction-wave-objective-banner"
              className="w-full px-3 py-1.5 shadow-xl flex flex-col gap-1"
              style={{
                ...cornerShellStyle,
                backgroundColor: 'rgba(10, 14, 18, 0.86)',
                borderColor: objAccent,
              }}>
              <div
                className="text-[10.5px] sm:text-[11.5px] font-bold tracking-[0.06em] text-center whitespace-normal break-words leading-snug"
                style={{
                  color: objAccent,
                  fontFamily: "'JetBrains Mono', monospace",
                }}>
                {waveObjText}
              </div>
              {waveObjDetail && (
                <div className="text-[9.5px] text-slate-300 text-center whitespace-normal break-words leading-tight">
                  {waveObjDetail}
                </div>
              )}
              <div className="w-full h-1 rounded bg-[#06090F] overflow-hidden">
                <div
                  className="h-full transition-all duration-150"
                  style={{
                    width: `${Math.max(0, Math.min(100, waveObjProgress))}%`,
                    backgroundColor: objAccent,
                  }}
                />
              </div>
            </div>
          )}

          {bossHud && (
            <div
              className="w-full max-w-md px-3 py-1.5 shadow-xl"
              style={{
                ...cornerShellStyle,
                borderColor: bossHud.accentColor,
              }}>
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold tracking-wider mb-1">
                <span style={{color: bossHud.accentColor}}>
                  {bossHud.title} • P{bossHud.phase}/2
                </span>
                <span className="text-slate-200">
                  {bossHud.statusTag ? `[${bossHud.statusTag}] ` : ''}
                  {bossHud.hp}/{bossHud.maxHp}
                </span>
              </div>
              <div className="w-full h-1.5 rounded bg-slate-950/90 overflow-hidden">
                <div
                  className="h-full transition-all duration-100"
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(100, (bossHud.hp / bossHud.maxHp) * 100),
                    )}%`,
                    backgroundColor: bossHud.accentColor,
                  }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. TOP-RIGHT CORNER: MERCENARIES TELEMETRY WIDGET + COMPACT ROOM RADAR & MENU PILL */}
      <div
        className={`absolute ${
          isMobile ? 'top-[80px] right-3' : 'top-[80px] right-3'
        } z-20 flex items-start gap-2 transition-all duration-300 ${cornerVisibilityClass}`}>
        {extractionHud !== null && (
          <div
            data-testid="mercenaries-score-combo-widget"
            className={`${
              isMobile ? 'w-[172px] px-2 py-1.5' : 'w-[228px] px-3 py-2'
            } flex flex-col gap-1 shadow-xl transition-all`}
            style={{
              backgroundColor: 'rgba(7, 11, 18, 0.90)',
              borderRadius: '6px',
              border:
                extractionHud.comboMultiplier >= 8
                  ? '1px solid #F59E0B'
                  : extractionHud.comboFreezeTimer > 0
                    ? '1px solid #22D3EE'
                    : '1px solid rgba(148, 163, 184, 0.28)',
              boxShadow:
                extractionHud.comboMultiplier >= 8
                  ? '0 0 18px rgba(245, 158, 11, 0.35), 0 0 10px rgba(34, 211, 238, 0.25)'
                  : extractionHud.comboFreezeTimer > 0
                    ? '0 0 14px rgba(34, 211, 238, 0.28)'
                    : undefined,
            }}>
            {/* Row 1: Wave Counter + Hostiles Remaining */}
            <div
              className="flex items-center justify-between gap-2 text-[10px] font-bold tracking-[0.1em]"
              style={{fontFamily: "'JetBrains Mono', monospace"}}>
              <span className="text-[#22D3EE]">
                WAVE {String(extractionHud.wave).padStart(2, '0')}
                {extractionHud.endlessOvertime ? ' OT' : ' / 10'}
              </span>
              <span className="text-[#94A3B8]">
                {extractionHud.hostilesLeft} HOSTILES
              </span>
            </div>

            {/* Row 2: Live Score Readout */}
            <div className="flex items-baseline justify-between gap-2 leading-none">
              <span
                className={`${
                  isMobile ? 'text-[16px]' : 'text-[20px]'
                } font-bold tracking-wider ${
                  extractionHud.comboMultiplier >= 8
                    ? 'text-[#F59E0B]'
                    : 'text-[#F8FAFC]'
                }`}
                style={{fontFamily: "'JetBrains Mono', monospace"}}>
                {extractionHud.score.toLocaleString()}
              </span>
              <span
                className="text-[9.5px] font-bold text-[#94A3B8]"
                style={{fontFamily: "'JetBrains Mono', monospace"}}>
                PTS
              </span>
            </div>

            {/* Row 3: 1x -> 2x -> 3x -> 4x -> 8x OVERDRIVE Multiplier + Freeze Indicator */}
            <div
              className="flex items-center justify-between gap-1.5 text-[10px] font-bold tracking-wider"
              style={{fontFamily: "'JetBrains Mono', monospace"}}>
              <span
                className={
                  extractionHud.comboMultiplier >= 8
                    ? 'text-[#F59E0B] animate-pulse'
                    : extractionHud.comboCount > 0
                      ? 'text-[#22D3EE]'
                      : 'text-[#94A3B8]'
                }>
                {extractionHud.comboMultiplier >= 8
                  ? '8x OVERDRIVE'
                  : `${extractionHud.comboMultiplier}x COMBO (${extractionHud.comboCount})`}
              </span>
              {extractionHud.comboFreezeTimer > 0 ? (
                <span className="inline-flex items-center gap-1 text-[#22D3EE]">
                  <Snowflake size={10} />
                  <Lock size={9} />
                  <span>{extractionHud.comboFreezeTimer.toFixed(1)}s</span>
                </span>
              ) : (
                <span className="text-[#94A3B8]">
                  {extractionHud.comboTimer > 0
                    ? `${extractionHud.comboTimer.toFixed(1)}s`
                    : '10.0s'}
                </span>
              )}
            </div>

            {/* Row 4: 10.0s Combo Decay Bar */}
            <div className="w-full h-1.5 rounded bg-[#06090F] border border-[#1E293B] overflow-hidden">
              <div
                className="h-full transition-all duration-75"
                style={{
                  width: `${
                    extractionHud.comboCount > 0 || extractionHud.comboTimer > 0
                      ? Math.max(
                          0,
                          Math.min(100, (extractionHud.comboTimer / 10.0) * 100),
                        )
                      : 0
                  }%`,
                  backgroundColor:
                    extractionHud.comboFreezeTimer > 0
                      ? '#22D3EE'
                      : extractionHud.comboMultiplier >= 8
                        ? '#F59E0B'
                        : '#22D3EE',
                  boxShadow:
                    extractionHud.comboMultiplier >= 8
                      ? '0 0 8px rgba(245, 158, 11, 0.8)'
                      : extractionHud.comboFreezeTimer > 0
                        ? '0 0 8px rgba(34, 211, 238, 0.85)'
                        : undefined,
                }}
              />
            </div>
          </div>
        )}

        <div className="flex flex-col items-end gap-1.5">
          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              onOpenPauseMenu();
            }}
            className={`${
              isMobile ? 'min-w-[48px] min-h-[48px] px-3' : 'h-[32px] px-2.5'
            } flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] text-slate-100 hover:text-[#22D3EE] transition-colors shadow-lg touch-none`}
            style={cornerShellStyle}>
            <Menu size={13} className="text-[#22D3EE]" />
            <span>
              {isMobile ? t('hud.menuBtn') : `[ESC] ${t('hud.menuBtn')}`}
            </span>
          </button>

          {isSafeRoom && (
            <div
              className="px-2 py-1 flex items-center gap-1 text-[10px] font-bold tracking-[0.1em] text-[#22D3EE]"
              style={{
                ...cornerShellStyle,
                borderColor: 'rgba(34, 211, 238, 0.55)',
              }}
              title="Safe Room Sanctuary">
              <Shield size={11} />
              <span>SAFE ROOM</span>
            </div>
          )}

          {activeTierOptics.hasCommendationBadge && (
            <div
              data-testid="hud-commendation-badge"
              className="px-2 py-1 flex items-center gap-1 text-[9.5px] font-bold tracking-[0.08em] text-[#FEF08A]"
              style={{
                ...cornerShellStyle,
                borderColor: 'rgba(245, 158, 11, 0.78)',
                fontFamily: "'JetBrains Mono', monospace",
              }}
              title="0-Save Commendation Badge Active (Tier 05)">
              <Shield size={10} className="text-[#F59E0B]" />
              <span>0-SAVE</span>
            </div>
          )}

          {showFpsCounter && fpsStats && (
            <div
              data-testid="hud-fps-counter"
              className="px-2 py-1 flex items-center text-[10px] font-bold tracking-[0.06em] whitespace-nowrap shadow-md"
              style={{
                backgroundColor: 'rgba(7, 11, 18, 0.90)',
                border: `1px solid ${fpsColor}88`,
                borderRadius: '6px',
                color: fpsColor,
                fontFamily: "'JetBrains Mono', monospace",
              }}
              title="Live Render Performance [F9]">
              {fpsStats.fps} FPS • {fpsStats.frameMs.toFixed(1)}ms
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            gameAudio.playCrispClick();
            onOpenMap();
          }}
          title={
            isMobile
              ? 'Tap to open Tactical Rig and 40-Room Map'
              : 'Room Radar — Click or press [M] to expand 40-Room Sector Map'
          }
          className={`relative overflow-hidden shadow-lg hover:border-[#22D3EE]/70 transition-colors touch-none ${
            isMobile ? 'w-[84px] h-[84px]' : 'w-[128px] h-[128px]'
          }`}
          style={cornerShellStyle}>
          <canvas
            ref={radarCanvasRef}
            width={128}
            height={128}
            className="w-full h-full block"
          />
          <span
            className="absolute bottom-1 right-1.5 px-1 rounded bg-[#06090F]/80 text-[8.5px] font-bold text-[#22D3EE] pointer-events-none"
            style={{fontFamily: "'JetBrains Mono', monospace"}}>
            {isMobile ? 'MAP/RIG' : '[M]'}
          </span>
        </button>
      </div>

      {/* 3. BOTTOM-LEFT CORNER (DESKTOP ONLY — ON MOBILE ECG LIVES IN TOP-LEFT ABOVE MOVEMENT STICK) */}
      {!isMobile && (
        <div
          className={`absolute bottom-4 left-4 z-20 flex flex-col items-start gap-1.5 transition-all duration-300 ${cornerVisibilityClass}`}>
          <div className="flex items-end gap-2">
            <div className="flex flex-col items-start gap-1.5">
              {isStealthActive && !isDev87Room && (
                <div
                  data-testid="stealth-active-badge"
                  className="px-2.5 py-1 flex items-center gap-1.5 text-[10.5px] font-bold tracking-[0.12em] text-[#22D3EE] shadow-md"
                  style={{
                    ...cornerShellStyle,
                    backgroundColor: 'rgba(12, 18, 28, 0.9)',
                    borderColor: '#22D3EE',
                    boxShadow: '0 0 12px rgba(34, 211, 238, 0.35)',
                    fontFamily: "'JetBrains Mono', monospace",
                  }}>
                  <span className="w-2 h-2 rounded-full bg-[#22D3EE] animate-pulse shrink-0" />
                  <span>[C] STEALTH ACTIVE</span>
                </div>
              )}

              <EcgMonitor
                variant="corner"
                isMobile={false}
                isPaused={hudAnimationsPaused}
                hp={hp}
                maxHp={maxHp}
                infected={infected}
                poisoned={poisoned}
                toxic={toxic}
                frozen={frozen}
                stamina={stamina}
                maxStamina={maxStamina}
                defeatHazardSource={defeatHazardSource}
                onQuickHeal={onQuickHeal}
              />
            </div>

            {isDev87Room ? (
              <div
                data-testid="dev87-pacifist-status-pill"
                className="px-3 py-2 rounded flex items-center gap-2 shadow-md"
                style={{
                  backgroundColor: 'rgba(7, 11, 18, 0.94)',
                  border: '1px solid #22D3EE',
                  fontFamily: "'JetBrains Mono', monospace",
                }}>
                <span className="w-2 h-2 rounded-full bg-[#22D3EE] animate-pulse shrink-0" />
                <span className="text-[10px] font-bold tracking-[0.08em] text-white whitespace-nowrap">
                  {activeDev87Track.title} • {activeDev87Track.bpm} BPM (WEAPONS LOCKED)
                </span>
              </div>
            ) : (
              /* V.A.T.S. Tactical Focus Bar & Prompt beside [C] Stealth / Stamina Strip */
              <button
                type="button"
                data-testid="hud-vats-focus-strip"
                onClick={(e) => {
                  e.stopPropagation();
                  gameAudio.playCrispClick();
                  onToggleVats?.();
                }}
                title="Toggle V.A.T.S. Limb Targeting [V / RMB]"
                className="px-2.5 py-1.5 rounded flex flex-col justify-between gap-1 text-left shadow-md transition-colors hover:border-[#22D3EE]"
                style={{
                  ...cornerShellStyle,
                  backgroundColor: vatsActive
                    ? 'rgba(12, 18, 28, 0.94)'
                    : 'rgba(10, 14, 18, 0.78)',
                  borderColor: vatsActive
                    ? '#22D3EE'
                    : 'rgba(34, 211, 238, 0.34)',
                  fontFamily: "'JetBrains Mono', monospace",
                }}>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[9.5px] font-bold tracking-[0.06em] whitespace-normal break-words leading-tight ${
                      vatsActive ? 'text-[#22D3EE]' : 'text-[#CBD5E1]'
                    }`}>
                    {vatsActive
                      ? '0.20x LOCK ACTIVE [W/S • CLICK • LMB FIRE]'
                      : '[V / RMB] V.A.T.S. READY'}
                  </span>
                  <span
                    className="text-[9px] font-bold shrink-0"
                    style={{color: vatsActive ? '#22D3EE' : '#94A3B8'}}>
                    {clampedVatsFocus}%
                  </span>
                </div>
                <div className="w-full h-[4px] rounded-full bg-[#06090F] border border-[#1E293B] overflow-hidden">
                  <div
                    className="h-full transition-all duration-75"
                    style={{
                      width: `${clampedVatsFocus}%`,
                      backgroundColor: vatsActive ? '#22D3EE' : '#38BDF8',
                    }}
                  />
                </div>
              </button>
            )}
          </div>

          {showPartnerBadge && (
            <div
              className="min-w-[148px] max-w-[200px] px-2.5 py-1 flex items-center justify-between gap-1.5 shadow-md"
              style={cornerShellStyle}>
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: partnerColor,
                    boxShadow: `0 0 6px ${partnerColor}`,
                  }}
                />
                <span
                  className="text-[10.5px] font-bold tracking-[0.1em] text-slate-200 whitespace-normal break-words leading-tight"
                  style={{fontFamily: "'Chakra Petch', sans-serif"}}>
                  {partnerName}
                </span>
              </div>
              <span
                className="text-[9.5px] font-bold tracking-wider shrink-0"
                style={{
                  color: partnerColor,
                  fontFamily: "'JetBrains Mono', monospace",
                }}>
                {partnerBadgeStatus}
              </span>
            </div>
          )}
        </div>
      )}

      {/* 4. BOTTOM-RIGHT CORNER: PACIFIST DANCE BATTLE HUD (IN DEV-87) OR REACTIVE WEAPON CARD */}
      <div
        className={`absolute ${
          isMobile
            ? 'bottom-[176px] right-8 sm:bottom-4 sm:right-[192px]'
            : 'bottom-4 right-4'
        } z-20 flex flex-col items-end gap-1.5 transition-all duration-300 ${cornerVisibilityClass}`}>
        {isDev87Room ? (
          <div
            data-testid="dev87-disco-hud-pill"
            className="w-[388px] max-w-[calc(100vw-64px)] px-3 py-2.5 rounded-md shadow-lg flex flex-col gap-2"
            style={{
              backgroundColor: 'rgba(7, 11, 18, 0.94)',
              border: '1.5px solid #22D3EE',
              fontFamily: "'JetBrains Mono', monospace",
            }}>
            <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-cyan-400/40">
              <span className="text-[10px] font-bold tracking-[0.06em] text-cyan-200 leading-snug">
                {activeDev87Track.fullLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="dev87-confetti-btn"
                onClick={() => {
                  onTriggerDev87Confetti?.();
                }}
                style={{
                  backgroundColor: '#0C121C',
                  border: '1px solid #22D3EE',
                }}
                className={`${
                  isMobile
                    ? 'min-h-[48px] min-w-[48px] px-3'
                    : 'min-h-[28px] px-2.5'
                } py-1 rounded text-[9.5px] font-bold tracking-[0.06em] text-white hover:bg-[#22D3EE]/15 transition-colors touch-none`}>
                [SPACE] FIREWORKS + BUTTERFLIES
              </button>

              <button
                type="button"
                data-testid="dev87-mute-disco-btn"
                onClick={() => {
                  gameAudio.playCrispClick();
                  onToggleDev87AudioMute?.();
                }}
                style={{
                  backgroundColor: '#0C121C',
                  border: dev87AudioMuted
                    ? '1px solid #F59E0B'
                    : '1px solid #22D3EE',
                }}
                className={`${
                  isMobile
                    ? 'min-h-[48px] min-w-[48px] px-3'
                    : 'min-h-[28px] px-2.5'
                } py-1 rounded text-[9.5px] font-bold tracking-[0.06em] text-white flex items-center gap-1.5 transition-colors hover:bg-[#22D3EE]/15 touch-none`}>
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: dev87AudioMuted ? '#F59E0B' : '#22D3EE',
                  }}
                />
                <span className={dev87AudioMuted ? 'text-amber-200' : 'text-white'}>
                  {dev87AudioMuted ? '[M] MUTE MUSIC (OFF)' : '[M] MUTE MUSIC'}
                </span>
              </button>

              <button
                type="button"
                data-testid="dev87-next-bgm-btn"
                onClick={() => {
                  onNextDev87Track?.();
                }}
                style={{
                  backgroundColor: '#0C121C',
                  border: '1px solid #22D3EE',
                }}
                className={`${
                  isMobile
                    ? 'min-h-[48px] min-w-[48px] px-3'
                    : 'min-h-[28px] px-2.5'
                } py-1 rounded text-[9.5px] font-bold tracking-[0.06em] text-cyan-200 hover:bg-[#22D3EE]/15 transition-colors touch-none`}>
                [T] NEXT BGM
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-cyan-400/35">
              <span className="text-[9.5px] font-bold tracking-[0.06em] text-cyan-200">
                [1-6] SECTION
              </span>
              <div className="flex flex-wrap items-center gap-1">
                {PROTOCOL_1987_SECTIONS.map((sec) => {
                  const isActiveSec = dev87Karaoke?.sectionIndex === sec.index;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      title={sec.label}
                      data-testid={`dev87-section-${sec.index}`}
                      onClick={() => {
                        onJumpDev87Section?.(sec.index);
                      }}
                      className={`${
                        isMobile
                          ? 'min-w-[48px] min-h-[48px]'
                          : 'min-w-[28px] min-h-[24px]'
                      } px-1.5 rounded text-[10px] font-bold transition-colors touch-none ${
                        isActiveSec
                          ? 'bg-[#22D3EE] text-[#06090F] border border-white'
                          : 'bg-[#0C121C] text-white border border-cyan-300/60 hover:border-[#22D3EE]'
                      }`}>
                      [{sec.index}]
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-cyan-400/35">
              <span className="text-[9px] font-bold text-cyan-200">
                PACIFIST LOUNGE • 19.87 MHz
              </span>
              <button
                type="button"
                data-testid="dev87-return-dev01-btn"
                onClick={() => {
                  gameAudio.playCrispClick();
                  onReturnFromDev87?.();
                }}
                style={{
                  backgroundColor: '#0C121C',
                  border: '1px solid #22D3EE',
                }}
                className={`${
                  isMobile
                    ? 'min-h-[48px] min-w-[48px] px-3'
                    : 'min-h-[28px] px-2.5'
                } py-1 rounded text-[9.5px] font-bold tracking-[0.06em] text-white hover:bg-[#22D3EE]/15 transition-colors touch-none`}>
                [ESC / DOOR] EXIT TO DEV-01
              </button>
            </div>
          </div>
        ) : (
        <div
          className={`w-[252px] px-2.5 py-2 shadow-lg flex flex-col gap-1.5 transition-colors ${
            dryFireFlashActive
              ? 'border-[#EF4444]'
              : isReloading
                ? 'border-[#22D3EE]'
                : ''
          }`}
          style={{
            backgroundColor: 'rgba(7, 11, 18, 0.92)',
            border: dryFireFlashActive
              ? '1px solid #EF4444'
              : isReloading
                ? '1px solid #22D3EE'
                : '1px solid #1E293B',
            borderRadius: '6px',
            boxShadow: dryFireFlashActive
              ? '0 0 18px rgba(239, 68, 68, 0.35)'
              : isReloading
                ? '0 0 14px rgba(34, 211, 238, 0.22)'
                : undefined,
          }}>
          {isMobile ? (
            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                onOpenRig();
              }}
              aria-label="Open Tactical Rig"
              className="w-full min-h-[48px] flex items-center justify-between gap-2 text-left touch-none">
              <div className="flex items-center gap-2 min-w-0">
                {equippedWeapon !== 'unarmed' && (
                  <span
                    className="shrink-0 flex items-center justify-center w-[42px] h-[24px] rounded bg-[#06090F] border border-[#1E293B] overflow-hidden"
                    style={{
                      transform: hudKickActive
                        ? 'translateX(-2px)'
                        : 'translateX(0px)',
                      transition: 'transform 65ms ease-out',
                    }}>
                    <WeaponHudSilhouette
                      equippedWeapon={equippedWeapon}
                      isReloading={isReloading}
                      isEmpty={isGun && curMag <= 0}
                    />
                  </span>
                )}
                <div className="min-w-0">
                  <div
                    className={`text-[11px] font-bold uppercase tracking-wider whitespace-normal break-words leading-tight ${
                      dryFireFlashActive || (isGun && curMag <= 0)
                        ? 'text-[#EF4444]'
                        : 'text-[#22D3EE]'
                    }`}
                    style={{fontFamily: "'Chakra Petch', sans-serif"}}>
                    {wShort}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9.5px] font-bold tracking-wider text-[#94A3B8] flex items-center gap-1">
                      <span
                        className="w-1.5 h-1.5 rounded-full inline-block"
                        style={{
                          backgroundColor:
                            flashlightState === 'OFF'
                              ? '#64748B'
                              : flashlightState === 'EMERGENCY_RED'
                                ? '#EF4444'
                                : flashlightState === 'LOW_FLICKER'
                                  ? '#F59E0B'
                                  : '#22D3EE',
                        }}
                      />
                      <span>
                        LIGHT {Math.round(flashlightBattery)}%
                        {flashlightLensCracked ? ' !' : ''}
                      </span>
                    </span>
                    <span
                      className="px-1.5 py-0.5 text-[9.5px] font-bold tracking-wider text-[#22D3EE]/90 rounded border border-[#1E293B] bg-[#06090F]"
                      style={{fontFamily: "'JetBrains Mono', monospace"}}>
                      RIG
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right leading-none shrink-0">
                {isGun ? (
                  <div
                    className={`text-[19px] font-bold tracking-tight leading-none ${
                      curMag <= 0 ? 'text-[#EF4444]' : 'text-[#F8FAFC]'
                    }`}
                    style={{fontFamily: "'JetBrains Mono', monospace"}}>
                    <span>{curMag}</span>
                    <span className="text-[11px] text-[#94A3B8] font-medium">
                      {' '}
                      / {curReserve}
                    </span>
                  </div>
                ) : isBatonEquipped ? (
                  <div
                    className="text-[10px] font-bold tracking-wider"
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      color: isBatonCharged ? '#22D3EE' : '#F59E0B',
                    }}>
                    {isBatonCharged
                      ? 'STUN READY • 100%'
                      : `${clampedCapacitor}%`}
                  </div>
                ) : isBladeEquipped ? (
                  <div
                    className="text-[10px] font-bold tracking-wider"
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      color: isMeleeRecovering ? '#F59E0B' : '#22D3EE',
                    }}>
                    {isMeleeRecovering ? 'RECOVERY' : 'EDGE READY • BLEED'}
                  </div>
                ) : (
                  <div
                    className="text-[11px] font-bold text-[#22D3EE] tracking-wider"
                    style={{fontFamily: "'JetBrains Mono', monospace"}}>
                    {t('hud.meleeReady')}
                  </div>
                )}
              </div>
            </button>
          ) : (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {equippedWeapon !== 'unarmed' && (
                <div
                  className="shrink-0 flex items-center justify-center w-[42px] h-[24px] rounded bg-[#06090F] border border-[#1E293B] overflow-hidden cursor-default"
                  style={{
                    transform: hudKickActive
                      ? 'translateX(-2px)'
                      : 'translateX(0px)',
                    transition: 'transform 65ms ease-out',
                  }}>
                  <WeaponHudSilhouette
                    equippedWeapon={equippedWeapon}
                    isReloading={isReloading}
                    isEmpty={isGun && curMag <= 0}
                  />
                </div>
              )}
              <div className="min-w-0">
                <div
                  className={`text-[11px] font-bold uppercase tracking-wider whitespace-normal break-words leading-tight ${
                    dryFireFlashActive || (isGun && curMag <= 0)
                      ? 'text-[#EF4444]'
                      : 'text-[#22D3EE]'
                  }`}
                  style={{fontFamily: "'Chakra Petch', sans-serif"}}>
                  {wShort}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleFlashlight}
                    title="Toggle Flashlight [F]"
                    className="text-[9.5px] font-bold tracking-wider text-[#94A3B8] hover:text-[#F8FAFC] flex items-center gap-1 touch-none">
                    <span
                      className="w-1.5 h-1.5 rounded-full inline-block"
                      style={{
                        backgroundColor:
                          flashlightState === 'OFF'
                            ? '#64748B'
                            : flashlightState === 'EMERGENCY_RED'
                              ? '#EF4444'
                              : flashlightState === 'LOW_FLICKER'
                                ? '#F59E0B'
                                : '#22D3EE',
                      }}
                    />
                    <span>
                      [F] {Math.round(flashlightBattery)}%
                      {flashlightLensCracked ? ' !' : ''}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenRig}
                    title="Open Loadout & Field Crafting [I / Tab]"
                    className="px-1 text-[9px] font-bold tracking-wider text-[#22D3EE]/90 hover:text-[#22D3EE] rounded border border-[#1E293B] bg-[#06090F] touch-none"
                    style={{fontFamily: "'JetBrains Mono', monospace"}}>
                    [I] RIG
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onReload}
              title="Reload Weapon [R]"
              className="text-right leading-none shrink-0 hover:opacity-85 touch-none">
              {isGun ? (
                <div
                  className={`text-[19px] font-bold tracking-tight leading-none ${
                    curMag <= 0 ? 'text-[#EF4444]' : 'text-[#F8FAFC]'
                  }`}
                  style={{fontFamily: "'JetBrains Mono', monospace"}}>
                  <span>{curMag}</span>
                  <span className="text-[11px] text-[#94A3B8] font-medium">
                    {' '}
                    / {curReserve}
                  </span>
                </div>
              ) : isBatonEquipped ? (
                <div
                  className="text-[10px] font-bold tracking-wider"
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    color: isBatonCharged ? '#22D3EE' : '#F59E0B',
                  }}>
                  {isBatonCharged
                    ? 'STUN READY • 100%'
                    : `${clampedCapacitor}%`}
                </div>
              ) : isBladeEquipped ? (
                <div
                  className="text-[10px] font-bold tracking-wider"
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    color: isMeleeRecovering ? '#F59E0B' : '#22D3EE',
                  }}>
                  {isMeleeRecovering ? 'RECOVERY' : 'EDGE READY • BLEED'}
                </div>
              ) : (
                <div
                  className="text-[11px] font-bold text-[#22D3EE] tracking-wider"
                  style={{fontFamily: "'JetBrains Mono', monospace"}}>
                  {t('hud.meleeReady')}
                </div>
              )}
            </button>
          </div>
          )}

          {/* ACTIVE WEAPON STAT PROFILE PILL (ZERO TRUNCATION) */}
          <div
            data-testid="hud-weapon-stat-pill"
            className="w-full px-1.5 py-1 rounded bg-[#06090F] border border-[#1E293B] flex flex-wrap items-center gap-1.5 whitespace-normal break-words leading-tight"
            style={{fontFamily: "'JetBrains Mono', monospace"}}>
            <span
              data-testid="hud-weapon-damage-class-badge"
              className="px-1.5 py-[1px] rounded border text-[8.5px] font-bold tracking-wider shrink-0"
              style={{
                color: hudDamageClassColor,
                borderColor: `${hudDamageClassColor}88`,
                backgroundColor: `${hudDamageClassColor}1A`,
              }}>
              {activeDamageClass}
            </span>
            <span className="text-[9px] font-bold tracking-wider text-[#CBD5E1] min-w-0 whitespace-normal break-words">
              {hudTraitDisplay}
            </span>
          </div>

          {/* INDIVIDUAL GLOWING MAGAZINE ROUND PIPS / CRYO PRESSURE GAUGE / MELEE CAPACITOR & EDGE TELEMETRY */}
          {isGun ? (
            <div className="w-full flex flex-col gap-1">
              {dryFireFlashActive && (
                <div
                  className="w-full px-1.5 py-0.5 rounded bg-[#EF4444]/15 border border-[#EF4444] text-[#EF4444] text-[10px] font-bold tracking-widest text-center animate-pulse"
                  style={{fontFamily: "'JetBrains Mono', monospace"}}>
                  {isMobile ? 'EMPTY • RELOAD' : 'EMPTY • [R]'}
                </div>
              )}
              <WeaponRoundPipsRow
                equippedWeapon={equippedWeapon}
                curMag={curMag}
                maxMag={Math.max(1, maxMag)}
                isReloading={isReloading}
                reloadProgress={reloadProgress}
              />
            </div>
          ) : isBatonEquipped ? (
            <div className="w-full flex flex-col gap-1">
              <div
                className="flex items-center justify-between text-[9px] font-bold tracking-wider"
                style={{fontFamily: "'JetBrains Mono', monospace"}}>
                <span style={{color: isBatonCharged ? '#22D3EE' : '#94A3B8'}}>
                  {isBatonCharged
                    ? 'STUN READY • 100%'
                    : `RECHARGING (${batonRechargeSec.toFixed(1)}s)`}
                </span>
                <span style={{color: isBatonCharged ? '#22D3EE' : '#F59E0B'}}>
                  {clampedCapacitor}%
                </span>
              </div>
              <div
                className="w-full h-[6px] rounded-[2px] bg-[#06090F] border border-[#1E293B] overflow-hidden"
                aria-label={`Stun Baton Capacitor ${clampedCapacitor}%`}>
                <div
                  className="h-full transition-all duration-100"
                  style={{
                    width: `${clampedCapacitor}%`,
                    backgroundColor: isBatonCharged ? '#22D3EE' : '#F59E0B',
                    boxShadow: isBatonCharged
                      ? '0 0 8px rgba(34, 211, 238, 0.75)'
                      : '0 0 4px rgba(245, 158, 11, 0.4)',
                  }}
                />
              </div>
            </div>
          ) : isBladeEquipped ? (
            <div
              className="w-full flex items-center justify-between px-1.5 py-0.5 rounded bg-[#06090F] border border-[#1E293B] text-[9px] font-bold tracking-wider"
              style={{fontFamily: "'JetBrains Mono', monospace"}}>
              <span className="text-[#22D3EE]">EDGE READY • BLEED</span>
              <span className="text-[#94A3B8]">
                {isMeleeRecovering ? `${Math.ceil(meleeRecoveryMs)}ms` : '320ms'}
              </span>
            </div>
          ) : null}

          {/* 4-Slot Tactical Belt Strip ([G] Lure, [X] Frag Grenade, [T] Snare, [H] Quick-Heal) */}
          {!isMobile && (
            <div className="grid grid-cols-4 gap-1 pt-1.5 border-t border-[#1E293B]">
              {beltSlots.map((belt: TacticalBeltSlotConfig) => {
                const isAiming =
                  belt.aimKind !== null && activeUtilityAim === belt.aimKind;
                const isPulsing =
                  activeBeltPulseSlot === belt.slotKey ||
                  (belt.slotKey === 'X' && activeBeltPulseSlot === 'V');
                const activeHighlight = isAiming || isPulsing;
                const hasStock = belt.count > 0;
                const strokeCol = activeHighlight
                  ? belt.accent
                  : hasStock
                    ? '#E2E8F0'
                    : '#64748B';

                return (
                  <button
                    key={belt.slotKey}
                    type="button"
                    title={belt.title}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!belt.aimKind) {
                        onQuickHeal();
                      }
                    }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      if (belt.aimKind) {
                        try {
                          e.currentTarget.setPointerCapture(e.pointerId);
                        } catch {
                          // Ignore synthetic pointer capture error
                        }
                        onStartUtilityAim(belt.aimKind);
                      }
                    }}
                    onPointerUp={(e) => {
                      e.stopPropagation();
                      if (belt.aimKind) {
                        onReleaseUtilityAim(belt.aimKind);
                      }
                    }}
                    onPointerCancel={(e) => {
                      e.stopPropagation();
                      if (belt.aimKind) {
                        onReleaseUtilityAim(belt.aimKind);
                      }
                    }}
                    className={`h-[40px] px-1 py-1 rounded border flex flex-col items-center justify-between transition-all touch-none select-none ${
                      isPulsing ? 'animate-pulse' : ''
                    }`}
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      backgroundColor: activeHighlight
                        ? `${belt.accent}24`
                        : '#06090F',
                      borderColor: activeHighlight
                        ? belt.accent
                        : hasStock
                          ? '#334155'
                          : '#1E293B',
                      boxShadow: activeHighlight
                        ? `0 0 12px ${belt.accent}55`
                        : undefined,
                    }}>
                    <div className="w-full flex items-center justify-between px-0.5 leading-none">
                      <span
                        className="text-[8.5px] font-bold"
                        style={{
                          color: activeHighlight
                            ? belt.accent
                            : hasStock
                              ? '#94A3B8'
                              : '#475569',
                        }}>
                        {belt.keyBadge}
                      </span>
                      <span
                        className="text-[9px] font-bold"
                        style={{
                          color: activeHighlight
                            ? belt.accent
                            : hasStock
                              ? '#F8FAFC'
                              : '#64748B',
                        }}>
                        x{belt.count}
                      </span>
                    </div>
                    <TacticalBeltSlotIcon
                      slot={belt.slotKey}
                      color={strokeCol}
                      accent={belt.accent}
                      active={activeHighlight || hasStock}
                      isCryo={belt.slotKey === 'X' && useCryoBeltSlot}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
        )}
      </div>

      {/* 5. CINEMA SUBTITLE BAR (CENTERED BOTTOM ABOVE VATS/WEAPON PANELS, UNMOUNTS WHEN HIDDEN) */}
      {!isDev87Room &&
        !isOverlayPaused &&
        !isControlsOverlayOpen &&
        !cutsceneOverlayActive &&
        !inCutscene &&
        subtitleVisible &&
        Boolean(cleanSubText) && (
          <div
            aria-live="polite"
            data-testid="live-cinema-subtitle-bar"
            className={`absolute ${
              isMobile
                ? 'top-3 max-w-[320px] sm:max-w-[400px]'
                : 'bottom-[68px] max-w-[640px]'
            } left-1/2 -translate-x-1/2 z-30 pointer-events-none w-full px-3`}>
            <div
              className="mx-auto px-4 py-2 rounded-lg text-center shadow-2xl border flex flex-col items-center gap-0.5"
              style={{
                borderColor: 'rgba(51, 65, 85, 0.35)',
                background:
                  'linear-gradient(180deg, rgba(7, 11, 18, 0.90) 0%, rgba(6, 9, 14, 0.92) 100%)',
                fontFamily:
                  "'Inter', 'Noto Sans', 'Noto Sans SC', 'Noto Sans JP', 'Noto Sans KR', sans-serif",
                fontSize: 'clamp(13.5px, 1.15vw, 15px)',
                lineHeight: 1.4,
              }}>
              <span
                className="text-[11px] font-bold tracking-wider uppercase"
                style={{
                  color: speakerAccent(subtitleSpeaker),
                }}>
                {speakerBadgeText(subtitleSpeaker)}
              </span>
              <KaraokeSubtitle
                text={cleanSubText}
                active={true}
                paused={isOverlayPaused}
              />
            </div>
          </div>
        )}

      {/* 5b. SUBTLE BOTTOM-RIGHT [SKIP >>] PILL DURING ANY CUTSCENE */}
      {isPlaying &&
        !isDying &&
        !isOverlayPaused &&
        !isControlsOverlayOpen &&
        !cutsceneOverlayActive &&
        inCutscene &&
        canSkipCutscene &&
        onSkipCutscene && (
          <div
            className={`absolute ${
              isMobile ? 'bottom-1 right-8' : 'bottom-1.5 right-4'
            } z-30 pointer-events-auto`}>
            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                onSkipCutscene();
              }}
              aria-label="Skip Cutscene"
              title={t('hud.skipCutsceneBtn')}
              className={`${
                isMobile
                  ? 'min-w-[48px] min-h-[48px] px-4 text-xs'
                  : 'min-h-[30px] px-3 py-1 text-[11px]'
              } rounded bg-[#070B12]/90 hover:bg-slate-800 border border-[#2EC4B6]/75 text-[#E2E8F0] hover:text-[#2EC4B6] font-bold tracking-[0.14em] shadow-lg transition-colors flex items-center justify-center`}
              style={{fontFamily: "'JetBrains Mono', monospace"}}>
              [SKIP &gt;&gt;]
            </button>
          </div>
        )}

    </>
  );
};
export const MinimalistHudOverlay = React.memo(MinimalistHudOverlayImpl);
MinimalistHudOverlay.displayName = 'MinimalistHudOverlay';

const WeaponHudSilhouette: React.FC<{
  equippedWeapon: EquippedWeapon;
  isReloading: boolean;
  isEmpty: boolean;
}> = ({equippedWeapon, isReloading, isEmpty}) => {
  const accent = isEmpty ? '#EF4444' : isReloading ? '#22D3EE' : '#F8FAFC';
  const subAccent = isReloading ? '#22D3EE' : '#F59E0B';

  return (
    <svg
      viewBox="0 0 40 22"
      className="w-[38px] h-[20px] block"
      aria-hidden="true">
      {equippedWeapon === 'pistol_9mm' && (
        <g>
          <path
            d="M8 7 H29 V11 H18 L15 18 H10 L12 11 H8 Z"
            fill="#1E293B"
            stroke={accent}
            strokeWidth="1.1"
          />
          <rect x="9" y="6" width="20" height="3.2" rx="0.8" fill={accent} />
          <rect x="21" y="11" width="6" height="2" fill="#EF4444" />
        </g>
      )}
      {equippedWeapon === 'revolver_38' && (
        <g>
          <path
            d="M7 10 L10 17 H14 L15 11 H29 V7 H14 Z"
            fill="#1E293B"
            stroke={accent}
            strokeWidth="1.1"
          />
          <rect x="14" y="6.5" width="7" height="5" rx="1" fill={subAccent} />
          <rect x="21" y="7" width="9" height="2.6" fill={accent} />
        </g>
      )}
      {equippedWeapon === 'magnum_44' && (
        <g>
          <path
            d="M5 10 L8 18 H12.5 L14 11 H34 V6.5 H13 Z"
            fill="#1E293B"
            stroke={accent}
            strokeWidth="1.1"
          />
          <rect x="12.5" y="6" width="7.5" height="5.5" rx="1" fill={subAccent} />
          <rect x="20" y="6.4" width="15" height="3.2" fill={accent} />
        </g>
      )}
      {(equippedWeapon === 'smg_compact' ||
        equippedWeapon === 'smg_infinite') && (
        <g>
          <rect
            x="5"
            y="6"
            width="20"
            height="5.5"
            rx="1"
            fill="#1E293B"
            stroke={accent}
            strokeWidth="1.1"
          />
          <rect
            x="25"
            y="7"
            width="10"
            height="3.4"
            rx="0.6"
            fill="#06090F"
            stroke={accent}
            strokeWidth="1"
          />
          <rect x="13" y="11.5" width="3.2" height="7" fill={subAccent} />
          <rect x="20" y="11.5" width="2.5" height="4.8" fill={accent} />
          <rect x="7" y="11.5" width="3.4" height="5.2" fill={accent} />
        </g>
      )}
      {equippedWeapon === 'shotgun_riot' && (
        <g>
          <path
            d="M3 10 L11 8 V12.5 L4 15 Z"
            fill="#78350F"
            stroke={accent}
            strokeWidth="0.9"
          />
          <rect
            x="11"
            y="7.5"
            width="10"
            height="4.5"
            fill="#1E293B"
            stroke={accent}
            strokeWidth="1"
          />
          <rect x="21" y="7.5" width="16" height="2" fill={accent} />
          <rect x="21" y="9.8" width="14" height="1.6" fill="#64748B" />
          <rect x="23" y="9.5" width="7" height="3" rx="0.6" fill={subAccent} />
        </g>
      )}
      {(equippedWeapon === 'cryo_rifle' ||
        equippedWeapon === 'cryo_heavy_rig') && (
        <g>
          <rect
            x="4"
            y="7"
            width="22"
            height="5.5"
            rx="1.2"
            fill="#E2E8F0"
            stroke="#06090F"
            strokeWidth="0.9"
          />
          <rect x="10" y="8.4" width="13" height="2.6" rx="0.6" fill="#22D3EE" />
          <rect
            x="26"
            y="8"
            width="10"
            height="3.6"
            fill="#1E293B"
            stroke="#22D3EE"
            strokeWidth="0.9"
          />
          <rect x="14" y="12.5" width="6" height="3.2" rx="1" fill="#22D3EE" />
        </g>
      )}
      {equippedWeapon === 'grenade_launcher' && (
        <g>
          <rect
            x="5"
            y="8"
            width="9"
            height="4"
            fill="#1E293B"
            stroke={accent}
            strokeWidth="1"
          />
          <rect
            x="14"
            y="5.5"
            width="9"
            height="8.5"
            rx="2"
            fill="#334155"
            stroke="#F59E0B"
            strokeWidth="1.1"
          />
          <rect x="23" y="7.5" width="12" height="4.5" fill={accent} />
        </g>
      )}
      {(equippedWeapon === 'rail_pistol' ||
        equippedWeapon === 'aegis_disruptor') && (
        <g>
          <rect
            x="6"
            y="7"
            width="26"
            height="6"
            rx="1.5"
            fill="#06090F"
            stroke="#22D3EE"
            strokeWidth="1.2"
          />
          <rect x="11" y="9" width="17" height="2" fill="#22D3EE" />
          <path d="M8 13 H13 L11 18 H7 Z" fill="#1E293B" />
        </g>
      )}
      {(equippedWeapon === 'combat_knife' ||
        equippedWeapon === 'vibro_blade') && (
        <g>
          <rect x="5" y="9.5" width="9" height="3" rx="0.8" fill="#1E293B" />
          <rect x="14" y="7" width="2" height="8" fill="#64748B" />
          <path
            d="M16 8.5 L33 9 L35 11.2 L29 13.5 L16 13 Z"
            fill={equippedWeapon === 'vibro_blade' ? '#22D3EE' : '#E2E8F0'}
          />
        </g>
      )}
      {(equippedWeapon === 'stun_baton' ||
        equippedWeapon === 'overcharged_baton') && (
        <g>
          <rect x="5" y="9.5" width="8" height="3.2" rx="0.8" fill="#06090F" />
          <rect x="13" y="9.5" width="17" height="3.2" fill="#334155" />
          <rect x="29" y="8.5" width="5" height="5" rx="0.8" fill="#22D3EE" />
          <path
            d="M34 8 L37 11 L34 14"
            fill="none"
            stroke="#22D3EE"
            strokeWidth="1.3"
          />
        </g>
      )}
    </svg>
  );
};

const TacticalBeltSlotIcon: React.FC<{
  slot: 'G' | 'V' | 'X' | 'T' | 'H';
  color: string;
  accent: string;
  active: boolean;
  isCryo?: boolean;
}> = ({slot, color, accent, active, isCryo = false}) => {
  const fillAccent = active ? accent : '#475569';
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
      className="block shrink-0"
      aria-hidden="true">
      {slot === 'G' && (
        <g>
          <rect
            x="8"
            y="2.5"
            width="4"
            height="3.5"
            rx="0.8"
            fill={fillAccent}
          />
          <path
            d="M8 6 L6 8.5 V16.5 A1.2 1.2 0 0 0 7.2 17.7 H12.8 A1.2 1.2 0 0 0 14 16.5 V8.5 L12 6 Z"
            fill="#0C121C"
            stroke={color}
            strokeWidth="1.4"
          />
          <line
            x1="8.2"
            y1="9.5"
            x2="8.2"
            y2="15"
            stroke={fillAccent}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </g>
      )}
      {(slot === 'V' || slot === 'X') &&
        (isCryo ? (
          <g>
            <rect
              x="7.5"
              y="2.5"
              width="5"
              height="2.4"
              rx="0.6"
              fill={fillAccent}
            />
            <rect
              x="6"
              y="5"
              width="8"
              height="12"
              rx="2.2"
              fill="#0C121C"
              stroke={color}
              strokeWidth="1.4"
            />
            <line
              x1="10"
              y1="7.6"
              x2="10"
              y2="14.4"
              stroke={fillAccent}
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <line
              x1="7.2"
              y1="11"
              x2="12.8"
              y2="11"
              stroke={fillAccent}
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </g>
        ) : (
          <g>
            <rect x="8.5" y="2.5" width="3" height="2.6" rx="0.6" fill={color} />
            <circle
              cx="6.8"
              cy="4"
              r="1.5"
              stroke={fillAccent}
              strokeWidth="1.2"
            />
            <ellipse
              cx="10"
              cy="11.5"
              rx="5"
              ry="6"
              fill="#0C121C"
              stroke={color}
              strokeWidth="1.4"
            />
            <line
              x1="5.5"
              y1="9.5"
              x2="14.5"
              y2="9.5"
              stroke={fillAccent}
              strokeWidth="1.1"
            />
            <line
              x1="5.5"
              y1="13"
              x2="14.5"
              y2="13"
              stroke={fillAccent}
              strokeWidth="1.1"
            />
            <line
              x1="10"
              y1="5.5"
              x2="10"
              y2="17.5"
              stroke={fillAccent}
              strokeWidth="1.1"
            />
          </g>
        ))}
      {slot === 'T' && (
        <g>
          <rect x="3" y="8" width="2.4" height="6" rx="0.8" fill={color} />
          <rect x="14.6" y="8" width="2.4" height="6" rx="0.8" fill={color} />
          <line
            x1="5.4"
            y1="10.5"
            x2="14.6"
            y2="10.5"
            stroke={fillAccent}
            strokeWidth="1.6"
            strokeDasharray="2.2 1.5"
          />
          <polyline
            points="10,4 8.2,8 10.6,8 9.2,12"
            stroke={fillAccent}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
      {slot === 'H' && (
        <g>
          <rect
            x="5.5"
            y="4"
            width="9"
            height="13"
            rx="2"
            fill="#0C121C"
            stroke={color}
            strokeWidth="1.4"
          />
          <rect x="8" y="2" width="4" height="2" rx="0.6" fill={fillAccent} />
          <path
            d="M10 7.5 V13.5 M7 10.5 H13"
            stroke={fillAccent}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
};

const WeaponRoundPipsRow: React.FC<{
  equippedWeapon: EquippedWeapon;
  curMag: number;
  maxMag: number;
  isReloading: boolean;
  reloadProgress: number;
}> = ({equippedWeapon, curMag, maxMag, isReloading, reloadProgress}) => {
  if (
    equippedWeapon === 'cryo_rifle' ||
    equippedWeapon === 'cryo_heavy_rig'
  ) {
    const totalSegments = 15;
    const loadedSegs = isReloading
      ? Math.round(reloadProgress * totalSegments)
      : Math.round((curMag / Math.max(1, maxMag)) * totalSegments);
    return (
      <div
        className="w-full flex items-center gap-[2px]"
        aria-label={`Cryo Pressure ${curMag} of ${maxMag}`}>
        {Array.from({length: totalSegments}, (_, idx) => {
          const active = idx < loadedSegs;
          return (
            <span
              key={idx}
              className="flex-1 h-[6px] rounded-[1px] transition-colors"
              style={{
                backgroundColor: active ? '#22D3EE' : '#1E293B',
              }}
            />
          );
        })}
      </div>
    );
  }

  const isShotgun = equippedWeapon === 'shotgun_riot';
  const isSmg =
    equippedWeapon === 'smg_compact' || equippedWeapon === 'smg_infinite';
  const isRevolverOrMag =
    equippedWeapon === 'revolver_38' ||
    equippedWeapon === 'magnum_44' ||
    equippedWeapon === 'rail_pistol';
  const isEnergy =
    equippedWeapon === 'rail_pistol' || equippedWeapon === 'aegis_disruptor';

  const pipCount = Math.max(1, maxMag);
  const seqRefillCount = isReloading
    ? Math.ceil(reloadProgress * pipCount)
    : curMag;

  if (isShotgun) {
    return (
      <div
        className="w-full flex items-center gap-[3px]"
        aria-label={`Shells ${curMag} of ${maxMag}`}>
        {Array.from({length: pipCount}, (_, idx) => {
          const loaded = idx < curMag;
          const refilling = isReloading && idx < seqRefillCount;
          return (
            <span
              key={idx}
              className="flex-1 h-[8px] rounded-[1.5px] flex overflow-hidden border"
              style={{
                borderColor: refilling
                  ? '#22D3EE'
                  : loaded
                    ? '#F59E0B'
                    : '#1E293B',
                backgroundColor: refilling
                  ? '#22D3EE'
                  : loaded
                    ? '#EF4444'
                    : '#06090F',
              }}>
              <span
                className="w-[3px] h-full shrink-0"
                style={{
                  backgroundColor: refilling
                    ? '#E0F2FE'
                    : loaded
                      ? '#F59E0B'
                      : '#1E293B',
                }}
              />
            </span>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className="w-full flex items-center gap-[2px]"
      aria-label={`Rounds ${curMag} of ${maxMag}`}>
      {Array.from({length: pipCount}, (_, idx) => {
        const loaded = idx < curMag;
        const refilling = isReloading && idx < seqRefillCount;
        const bg = refilling
          ? '#22D3EE'
          : !loaded
            ? '#1E293B'
            : isEnergy
              ? '#22D3EE'
              : isRevolverOrMag || isSmg
                ? '#F59E0B'
                : '#F8FAFC';
        return (
          <span
            key={idx}
            className="flex-1 rounded-[1px] transition-colors"
            style={{
              height: isSmg ? '6px' : '7px',
              backgroundColor: bg,
            }}
          />
        );
      })}
    </div>
  );
};
