import {ASSET_URLS, THEME, getConfig, getGameplayCameraZoom} from '../constants';
import {clamp, drawAsset, formatTime} from '../utils/helper';
import {acousticDirector, canEnemyHearDecoyAt} from './acousticDirector';
import {drawTopDownVanceEnhanced} from './CharacterSprites';
import {
  drawZone1fPilotFloor,
  drawZone1fPilotLandmarkProp,
} from './zone1fPilotLayers';
import {TRAINING_WAYPOINTS} from './trainingArea';
import {
  BossEncounterRuntime,
  drawActiveBoss25D,
  drawArenaTraps25D,
} from './bossSystem';
import {
  DEV_87_DANCERS,
  DEV_87_DANCE_FLOOR_BOUNDS,
  DEV_87_LEFT_BAR_BOUNDS,
  DEV_87_LEFT_DECK_BOUNDS,
  DEV_87_RIGHT_DECK_BOUNDS,
  DEV_87_RIGHT_LOUNGE_BOUNDS,
  DEV_87_VIP_BALCONY_BOUNDS,
  DEV_BAY3_CAST_SHOWCASE,
  DEV_COMMENTARY_BEACONS,
  DEV_MRLUKE_CAMEO_POS,
  DEV_OPTICS_TIER_PLINTHS,
  DEV_RANGE_WEAPON_PEDESTALS,
  DEV_RETRO_RELAYS,
  DEV_SANDBOX_ROOM_IDS,
  DEV_SANDBOX_ROOMS,
  DEV_UTILITY_TARGETS,
  DevSandboxWingId,
  drawDevSandboxDebugOverlays,
  drawDevSandboxFloorOverlay,
  isDevSandboxRoom,
} from './devSandbox';
import {
  DEV_87_MRLUKE_VIP,
  Dev87Butterfly,
  Dev87CastPose,
  Dev87ConfettiParticle,
  Dev87FireworkSpark,
  Dev87MrLukePose,
  Dev87MusicNoteParticle,
  computeDev87CastPose,
  computeDev87DjBoothState,
  computeDev87MrLukePose,
  createDev87CastPose,
} from './dev87PartyDirector';
import {
  PROTOCOL_1987_BEAT_SEC,
  protocol1987Audio,
} from './protocol1987Audio';
import {getSectionForBeat} from './protocol1987Lyrics';
import {AttackTokenManager} from './enemyAiDirector';
import {
  GlowColorKey,
  drawCachedGlowStamp,
  isRectInViewportFrustum,
} from './objectPools';
import {getActiveGraphicsProfile} from './graphicsSettings';
import {buildOccluders, type Segment2D} from './raycast';
import {
  SceneLightQuery,
  WorldRectFrustumBounds,
  computeExtrudedBox,
  computeExtrudedOffset,
  drawAspectPreservedProp25D,
  drawDirectionalContactShadow,
  drawDirectionalRimHighlight,
  drawExtractionWaterZones25D,
  drawExtrudedObstacle25D,
  drawMultiLayeredFloorDepth,
  drawPerimeterBulkheadSouth25D,
  drawPerimeterBulkheadsBack25D,
  drawSingleCryoPod25D,
  drawSpecularMicroGlint,
  renderAtmosphericParticles25D,
} from './engine25d';
import {
  type ExtractionArenaBlueprint,
  getExtractionArenaBlueprint,
  getExtractionWaveBackgroundKey,
} from './extractionArenas';
import {
  ExtractionFlareState,
  ExtractionHazardKind,
  ExtractionHazardNode,
  ExtractionSecurityRelay,
  ExtractionTimePylonState,
  ExtractionWaveObjective,
  LegacyExtractionHazardKind,
} from './extractionMode';
import {ITEM_REGISTRY, isFirearmWeapon} from './items';
import {drawCanvasItemIcon} from './ProceduralIcons';
import {
  ROOM_RENDER_CLIP_PAD,
  getRoomCryoPods,
  isFloorLevelObstacle,
} from './spatialCollision';
import {isElenaPrebakedSheetReady} from './elenaPrebakedSheets';
import {
  type OperativeAimPitchPose,
  RUN_CELL_NORMALIZED_SIZE,
  type VanceMuzzleAndShoulderWorld,
  getNormalizedOperativeRunCell,
  getOperativeRunFrameIndex,
  getSprintLightRigBobOffsetY,
  resolveOperativeAimPitch,
  resolveOperativeFacingWithDeadzone,
  resolveOperativeRunDescriptor,
  resolveVanceMuzzleAndShoulderWorld,
} from './spriteCache';
import {isVancePrebakedSheetReady} from './vancePrebakedSheets';
import {
  canUseVance8DirPilot,
  computeVancePilotOpticsWorld,
  drawDroppedWeaponOnDeath,
  drawPilotShellSprite,
  drawVancePilotBodyOnly,
} from './weaponSockets';
import {
  StandeeSheetId,
  drawCharacterLoadingRing,
  drawPixelCharacterPortrait128,
  drawUprightStandee25D,
  getCachedCharacterAsset,
  getEnemyStandeeTracker,
  getPlayerStandeeTracker,
  renderDanielPortrait,
  renderDanielSprite,
  renderDevCameoSprite,
  renderEnemySprite,
  renderOperativeSprite,
  renderShibaDirectorSprite,
} from './standeeSprites';
import {
  DIFFICULTY_SPECS,
  isCorridorBlackoutActive,
  isDifficultyAtLeast,
} from './difficulty';
import {
  B213_SNARE_CYST_POS,
  B213_SNARED_PARTNER_POS,
  B207_DOWNED_PARTNER_POS,
  PartnerAllyRuntime,
  drawAllyElenaScannerOverlay,
  drawB201HatchAndWoundedPartner25D,
  drawB207DownedAcidPartner25D,
  drawB213SnaredPartnerAndCyst25D,
  drawPartnerAlly25D,
} from './partnerAllySystem';
import {SHOT_FORMAT_LABELS} from './cutsceneDirector';
import {
  AcidHazardPool,
  AcidProjectile,
  ActiveFieldCraftState,
  ActiveUtilityAimState,
  AirlockRescuePhase,
  ArmedFloorGrenade,
  B207AcidCheckPhase,
  B213SnarePhase,
  BallisticDummyTarget,
  BioHuskEntity,
  BreakableCrate,
  CryoSynthCyclePhase,
  CutsceneShotFormatId,
  DarkroomDevelopPhase,
  Defeat1Variant,
  DifficultyId,
  DoorLockKind,
  EquippedWeapon,
  FireHazardPool,
  FlashlightOperationalState,
  FloatingDamageNumber,
  FloorScorchDecal,
  HazardSourceId,
  KeyItemId,
  OperativeAnimationState,
  OperativeId,
  OutfitId,
  PartnerState,
  PiercingBeamTrace,
  PooledParticle,
  ReactorSiegePhase,
  ReactorTendrilNode,
  RectObstacle,
  RoomDefinition,
  RoomDoor,
  RoomLurePanel,
  ShockWireSnare,
  SocketedEmblemKey,
  TacticalCallout,
  TheaterRescuePhase,
  ThrownProjectile,
  VatsLimbZone,
  VisualFilterId,
  WeaponItemId,
  WorldLoreCollectible,
  WorldPickup,
  ZappingLockerClaims,
  ZappingLockerId,
} from './types';
import {getTacticalLoadoutTier} from './tacticalLoadoutTiers';
import {
  VATS_ZONE_ORDER,
  findVatsTargetsInLos,
  getEnemyLimbScreenBoxes,
  getVatsTargetMatchupBadge,
} from './vatsSystem';
import {
  getCachedVignetteCanvas,
  type PlayerRimInfo,
} from './visualFilters';

export interface VatsRenderState {
  active: boolean;
  targetEnemyId: string | null;
  selectedZone: VatsLimbZone;
  tacticalFocusPct: number;
  hitChances: Record<VatsLimbZone, number>;
  expectedDmg: Record<VatsLimbZone, number>;
  hoveredZone: VatsLimbZone | null;
  candidateIds?: string[];
  matchupBadge?: {
    kind: 'WEAK' | 'RESIST' | 'NEUTRAL';
    label: string;
    color: string;
  } | null;
}

export interface RenderFrameState {
  timeSec: number;
  canvasWidth: number;
  canvasHeight: number;
  camX: number;
  camY: number;
  cameraZoom?: number;
  room: RoomDefinition;
  difficulty?: DifficultyId;
  playerAcousticDb?: number;
  ngPlusActive?: boolean;
  ngPlusEscalationActive?: boolean;
  sector00Unlocked?: boolean;
  aegis00Unlocked?: boolean;
  ballisticDummies?: BallisticDummyTarget[];
  trainingStepIndex?: number;
  floatingDamageNumbers?: FloatingDamageNumber[];
  tacticalCallouts?: TacticalCallout[];
  vatsRenderState?: VatsRenderState | null;
  rollingDps?: number;
  lastShotDamage?: number;
  player: {
    operativeId: OperativeId;
    outfitId?: OutfitId;
    isSprinting?: boolean;
    playerAction?: OperativeAnimationState;
    x: number;
    y: number;
    angle: number;
    walkBob: number;
    moveSpeedRatio: number;
    hp: number;
    maxHp: number;
    recoilTimer: number;
    drawTimer: number;
    bioScannerActive: boolean;
    bioScannerRadiusMult?: number;
    passiveNightVision?: boolean;
    autoLorePing?: boolean;
    tighterReticle?: boolean;
    flashlightOn: boolean;
    flashlightBattery?: number;
    flashlightState?: FlashlightOperationalState;
    flashlightIntensity?: number;
    flashlightLensCracked?: boolean;
    tacLightClarityMult?: number;
    equippedWeapon: EquippedWeapon;
    holsteredSecondary?: WeaponItemId | null;
    backSlingWeaponId?: WeaponItemId | null;
    kickbackOffsetX?: number;
    kickbackOffsetY?: number;
    focusAmount: number;
    isFocusing: boolean;
    muzzleFlashTimer: number;
    knifeSlashTimer: number;
    knifeSlashDurationSec?: number;
    meleeCommittedFacingRight?: boolean | null;
    damageFlashTimer: number;
    reloadTimer: number;
    reloadProgress?: number;
    infected: boolean;
    poisoned?: boolean;
    toxic?: boolean;
    frozen?: boolean;
    quietStep?: boolean;
    isStealthActive?: boolean;
    isDying?: boolean;
    dyingTimer?: number;
    deathElapsedSec?: number;
  };
  aim: {
    showReticle: boolean;
    reticleCanvasX: number;
    reticleCanvasY: number;
    laserOriginX: number;
    laserOriginY: number;
    laserEndX: number;
    laserEndY: number;
    laserBlocked: boolean;
    shotAngle?: number;
    shoulderLaserOrigin?: boolean;
  };
  conePoints: {x: number; y: number}[];
  conePointCount: number;
  coneOriginX: number;
  coneOriginY: number;
  pickups: WorldPickup[];
  crates: BreakableCrate[];
  loreCollectibles: WorldLoreCollectible[];
  husks: BioHuskEntity[];
  acidProjectiles: AcidProjectile[];
  acidPools: AcidHazardPool[];
  firePools: FireHazardPool[];
  thrownProjectiles: ThrownProjectile[];
  beamTraces: PiercingBeamTrace[];
  lurePanels?: RoomLurePanel[];
  shockSnares?: ShockWireSnare[];
  armedGrenades?: ArmedFloorGrenade[];
  grenadeBlastRadius?: number;
  scorchDecals?: FloorScorchDecal[];
  healMistTimer?: number;
  activeCraft?: ActiveFieldCraftState | null;
  extractionSupplyDrop?: {
    active: boolean;
    x: number;
    y: number;
    waveCleared: number;
    collected: boolean;
    impactTimer?: number;
  };
  extractionTimePylons?: ExtractionTimePylonState[];
  extractionHazards?: ExtractionHazardNode[];
  extractionFlare?: ExtractionFlareState;
  extractionSecurityRelays?: ExtractionSecurityRelay[];
  extractionState?: {
    securityRelays?: ExtractionSecurityRelay[];
    waveObjective?: ExtractionWaveObjective;
    wave?: number;
  } | null;
  extractionWave?: number;
  utilityAim?: ActiveUtilityAimState | null;
  decoyAim?: {
    active: boolean;
    startX: number;
    startY: number;
    targetX: number;
    targetY: number;
  };
  bossRuntime: BossEncounterRuntime;
  flashbangWhiteoutTimer?: number;
  wardenAdjacentTension?: number;
  particles: PooledParticle[];
  inspectedIds: Set<string>;
  ownedKeyItems: Set<KeyItemId>;
  socketedEmblems?: SocketedEmblemKey[];
  lockerUnlocked: boolean;
  guardShutterOpen?: boolean;
  vinePodWithered?: boolean;
  pharmacyVaultOpened?: boolean;
  f111ShortcutOpen?: boolean;
  f108TurretPoweredDown?: boolean;
  partnerSightingPhase?: 'WAITING' | 'ACTIVE' | 'SEALED';
  partnerSightingTimer?: number;
  cutsceneLetterboxProgress?: number;
  activeCutsceneId?: string | null;
  cutsceneTitleBadge?: string;
  cutsceneTimer?: number;
  cutsceneDuration?: number;
  cutsceneShotFormat?: 1 | 2 | 3 | 4 | 5 | 6;
  cutsceneShotFormatId?: CutsceneShotFormatId;
  cutsceneGlitchTimer?: number;
  cutscenePanelATarget?: {x: number; y: number};
  cutscenePanelBTarget?: {x: number; y: number};
  b1UplinkLost?: boolean;
  partnerState?: PartnerState;
  b1AirlockPhase?: AirlockRescuePhase;
  b1AirlockOxygenSec?: number;
  b1AirlockWaveSec?: number;
  b1TheaterPhase?: TheaterRescuePhase;
  b1TheaterWindowSec?: number;
  b1WaterDrained?: boolean;
  b1FilmDevelopPhase?: DarkroomDevelopPhase;
  b1FilmDevelopSec?: number;
  b2SynthCyclePhase?: CryoSynthCyclePhase;
  b2SynthCycleSec?: number;
  b106ShortcutOpen?: boolean;
  b114ShortcutOpen?: boolean;
  b1WardenTurretPhase?: 'WAITING' | 'ACTIVE' | 'DONE';
  b1WardenTurretTimer?: number;
  b202LadderOpen?: boolean;
  b207BridgeLowered?: boolean;
  b210BulkheadUnlocked?: boolean;
  partnerAlly?: PartnerAllyRuntime;
  b2ReunionDone?: boolean;
  b207AcidCheckPhase?: B207AcidCheckPhase;
  b207AcidTimerSec?: number;
  b213SnarePhase?: B213SnarePhase;
  b213SnareTimerSec?: number;
  b213SnareCystHp?: number;
  b213SiegePhase?: ReactorSiegePhase;
  b213SiegeRemainingSec?: number;
  b213Tendrils?: ReactorTendrilNode[];
  neutralizerInjected?: boolean;
  danielLocketRecovered?: boolean;
  whistleblowerDriveRecovered?: boolean;
  liftRecallTimer?: number;
  statueSolved: boolean;
  generatorPowered: boolean;
  synthesizerUsed: boolean;
  vinesCleared: boolean;
  aegisOverrideComplete: boolean;
  zappingClaims?: ZappingLockerClaims;
  claimedZappingLockers: Set<ZappingLockerId>;
  nearestPrompt: {x: number; y: number; label: string} | null;
  doorFadeAlpha: number;
  isMobile?: boolean;
  visitedDevWings?: Set<DevSandboxWingId>;
  devTestDoorUnlocked?: boolean;
  devActivePadId?: string | null;
  activatedRelays?: readonly string[] | ReadonlySet<string>;
  unlockedDoorIds?: Set<string> | readonly string[];
  sector87Unlocked?: boolean;
  dev87AudioMuted?: boolean;
  dev87SpinTimer?: number;
  dev87ConfettiPool?: readonly Dev87ConfettiParticle[];
  dev87NotesPool?: readonly Dev87MusicNoteParticle[];
  dev87FireworkPool?: readonly Dev87FireworkSpark[];
  dev87ButterflyPool?: readonly Dev87Butterfly[];
  dev87EqBars?: number[];
  devSandboxDebug?: {
    showAiDebug: boolean;
    showHitboxes: boolean;
    tokenManager: AttackTokenManager;
  };
  precomputedOccluders?: {segments: Segment2D[]; count: number};
  activeVisualFilter?: VisualFilterId;
  chromaticPulse?: number;
  playerRimInfo?: PlayerRimInfo;
  deathTransitionProgress?: number;
  defeatState?: {
    active: boolean;
    timerSec: number;
    durationSec: number;
    hazardSource: HazardSourceId;
    defeat1Variant?: Defeat1Variant;
    hitAngle: number;
    detachedFlashlight?: {
      active: boolean;
      x: number;
      y: number;
      angle: number;
      intensity: number;
      sparkOut: boolean;
    };
  };
  assets: Record<string, HTMLImageElement | null>;
}

let lightCanvas: HTMLCanvasElement | null = null;
let lightCtx: CanvasRenderingContext2D | null = null;

function ensureLightCanvas(
  w: number,
  h: number,
  lightScale: number,
): {cvs: HTMLCanvasElement; ctx: CanvasRenderingContext2D} | null {
  if (typeof document === 'undefined') return null;
  if (!lightCanvas) {
    lightCanvas = document.createElement('canvas');
    lightCtx = lightCanvas.getContext('2d');
  }
  const safeScale = clamp(lightScale, 0.2, 1.0);
  const scaledW = Math.max(1, Math.round(w * safeScale));
  const scaledH = Math.max(1, Math.round(h * safeScale));
  if (lightCanvas.width !== scaledW || lightCanvas.height !== scaledH) {
    lightCanvas.width = scaledW;
    lightCanvas.height = scaledH;
  }
  if (!lightCtx) return null;
  return {cvs: lightCanvas, ctx: lightCtx};
}

const MAX_MEASURED_TEXT_WIDTH_CACHE = 128;
const measuredTextWidthCache: Map<string, number> = new Map<string, number>();

function measureCachedTextWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
): number {
  const key = `${ctx.font}|${text}`;
  const cached = measuredTextWidthCache.get(key);
  if (cached !== undefined) return cached;
  if (measuredTextWidthCache.size >= MAX_MEASURED_TEXT_WIDTH_CACHE) {
    const oldestKey = measuredTextWidthCache.keys().next().value;
    if (oldestKey !== undefined) {
      measuredTextWidthCache.delete(oldestKey);
    }
  }
  const width = ctx.measureText(text).width;
  measuredTextWidthCache.set(key, width);
  return width;
}

const renderActiveObstaclesScratch: RectObstacle[] = [];

interface StaticArenaLayerEntry {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  lastUsed: number;
}

const staticArenaLayerCache: Map<string, StaticArenaLayerEntry> = new Map<
  string,
  StaticArenaLayerEntry
>();
let staticArenaCacheTick = 0;
const MAX_STATIC_ARENA_CACHE_SLOTS = 3;

export function clearExtractionStaticCaches(): void {
  staticArenaLayerCache.forEach((entry, key) => {
    if (key.startsWith('ext_')) {
      entry.canvas.width = 0;
      entry.canvas.height = 0;
      staticArenaLayerCache.delete(key);
    }
  });
}
const operativeDeadzoneFacing: Record<string, boolean> = {
  vance: true,
  elena: true,
};

function isStaticBakedObstacle(obs: RectObstacle): boolean {
  if (obs.kind === 'catwalk_grate' || obs.id === 'quar_sw_void') {
    return true;
  }
  if (obs.solid === false) {
    return false;
  }
  if (
    obs.id === 'b207_acid_chasm_n' ||
    obs.id === 'b207_acid_chasm_s' ||
    obs.id === 'b207_bridge_gap' ||
    obs.id.includes('sludge_channel') ||
    obs.id === 'obs_f107_vault' ||
    obs.id === 'obs_f103_vine_pod'
  ) {
    return false;
  }
  switch (obs.kind) {
    case 'wall':
    case 'pillar':
    case 'structural_wall':
    case 'desk':
    case 'crate_stack':
    case 'glass_planter':
    case 'glass_partition':
    case 'gurney_divider':
    case 'bookshelf':
    case 'armory_cage':
    case 'chair':
    case 'filtration_tank':
    case 'morgue_drawer_bank':
    case 'autopsy_table':
    case 'railing_barrier':
    case 'bulkhead_divider':
    case 'cargo_pallet':
    case 'octagonal_corner':
    case 'server_rack':
    case 'cryo_manifold':
    case 'reagent_shelf':
    case 'cell_bars':
    case 'reactor_core':
      return true;
    default:
      return false;
  }
}

function countReadyStaticTextures(
  assets?: Record<string, HTMLImageElement | null> | null,
): number {
  if (!assets) return 0;
  let count = 0;
  const keys: string[] = [
    'safe_room_sanctuary_bg',
    'floor_b2_bio_reactor_bg',
    'floor_b1_containment_bg',
    'floor_1f_upper_facility_bg',
  'zone_1f_base_tile',
  'zone_1f_props_atlas',
  'zone_1f_props_ext_atlas',
  'zone_b1_base_tile',
  'zone_b1_props_atlas',
  'zone_b2_base_tile',
  'zone_b2_props_atlas',
    'three_emblem_pedestal',
    'crt_save_terminal',
    'storage_chest',
    'steel_supply_locker',
    'cryo_containment_pod',
    'prop_steel_pillar_heavy',
    'prop_cryo_reactor_core',
    'prop_medical_gurney',
    'prop_facility_desk',
    'prop_server_workbench',
  ];
  for (let i = 0; i < keys.length; i++) {
    const img = assets[keys[i]];
    if (img && img.complete && img.naturalWidth > 0) {
      count++;
    }
  }
  return count;
}

function drawExtractionHazards(
  ctx: CanvasRenderingContext2D,
  extHazards: readonly ExtractionHazardNode[],
  roomId: string,
  extBp: ExtractionArenaBlueprint | null,
  timeSec: number,
  assets: Record<string, HTMLImageElement | null>,
): void {
  const fuelImg = getCachedImg(ASSET_URLS.prop_fuel_drum, assets);
  const shockImg = getCachedImg(ASSET_URLS.prop_shock_conduit, assets);
  const cryoImg = getCachedImg(ASSET_URLS.prop_cryo_canister, assets);

  for (let i = 0; i < extHazards.length; i++) {
    const hz = extHazards[i];
    if (hz.roomId !== roomId) continue;
    const hzKind = (hz.hazardKind ?? hz.kind) as
      | ExtractionHazardKind
      | LegacyExtractionHazardKind;
    const isActive = hz.activeTimer > 0;
    const onCd = !isActive && hz.cooldown > 0;
    const cdFrac = onCd
      ? clamp(1 - hz.cooldown / Math.max(1, hz.maxCooldown), 0, 1)
      : 1;
    const pulse = 0.55 + 0.45 * Math.sin(timeSec * (isActive ? 14 : 4.5) + i);

    ctx.save();
    if (isActive) {
      if (hzKind === 'fuel_drum') {
        const blastR = Math.max(100, hz.radius || 185);
        const prog = clamp(
          1 - hz.activeTimer / Math.max(0.1, hz.maxActiveTimer),
          0,
          1,
        );
        drawCachedGlowStamp(
          ctx,
          'amber',
          hz.x,
          hz.y,
          blastR,
          (1 - prog) * 0.65,
        );
        drawCachedGlowStamp(
          ctx,
          'crimson',
          hz.x,
          hz.y,
          blastR * 0.85,
          (1 - prog) * 0.35,
        );
        ctx.strokeStyle = `rgba(245, 158, 11, ${(1 - prog) * 0.9})`;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(hz.x, hz.y, Math.max(18, prog * blastR), 0, Math.PI * 2);
        ctx.stroke();
      } else if (hzKind === 'shock_conduit' || hzKind === 'power_junction') {
        const zones = extBp?.waterZones ?? [];
        for (let z = 0; z < zones.length; z++) {
          const wz = zones[z];
          ctx.fillStyle = `rgba(34, 211, 238, ${0.14 + pulse * 0.12})`;
          ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
          ctx.strokeStyle = pulse > 0.5 ? '#22D3EE' : '#E0F2FE';
          ctx.lineWidth = 2.2;
          for (let arcRow = 0; arcRow < 2; arcRow++) {
            ctx.beginPath();
            const baseY = wz.y + wz.h * (arcRow === 0 ? 0.34 : 0.68);
            ctx.moveTo(wz.x + 12, baseY);
            for (let seg = 1; seg <= 7; seg++) {
              const jx = wz.x + (wz.w * seg) / 8;
              const jy =
                baseY +
                Math.sin(timeSec * 46 + seg * 2.5 + z + arcRow * 1.7) * 20;
              ctx.lineTo(jx, jy);
            }
            ctx.stroke();
          }
        }
        ctx.strokeStyle = `rgba(34, 211, 238, ${0.45 + pulse * 0.4})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(hz.x, hz.y, 120, 0, Math.PI * 2);
        ctx.stroke();
      } else if (hzKind === 'cryo_canister') {
        const freezeR = Math.max(120, hz.radius || 210);
        drawCachedGlowStamp(
          ctx,
          'frost',
          hz.x,
          hz.y,
          freezeR,
          0.48 + pulse * 0.22,
        );
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.78)';
        ctx.setLineDash([8, 5]);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(hz.x, hz.y, freezeR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (hzKind === 'pa_buzzer') {
        const wave = (timeSec * 1.4) % 1;
        ctx.fillStyle = `rgba(245, 158, 11, ${0.06 + pulse * 0.05})`;
        ctx.beginPath();
        ctx.arc(hz.x, hz.y, 350, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(245, 158, 11, ${(1 - wave) * 0.85})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(hz.x, hz.y, Math.max(18, wave * 350), 0, Math.PI * 2);
        ctx.stroke();
      } else if (hzKind === 'cryo_vent') {
        const wAng = hz.wedgeAngle ?? 0;
        const coneR = 270;
        const halfA = 0.85;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(hz.x, hz.y);
        ctx.arc(hz.x, hz.y, coneR, wAng - halfA, wAng + halfA);
        ctx.closePath();
        ctx.clip();
        drawCachedGlowStamp(
          ctx,
          'frost',
          hz.x,
          hz.y,
          coneR,
          0.5 + pulse * 0.24,
        );
        ctx.restore();
      }
    }

    ctx.translate(hz.x, hz.y);
    const readyColor =
      hzKind === 'fuel_drum'
        ? '#EF4444'
        : hzKind === 'cryo_canister'
          ? '#67E8F9'
          : hzKind === 'pa_buzzer'
            ? '#F59E0B'
            : '#22D3EE';
    const trimColor =
      hzKind === 'fuel_drum' || hzKind === 'shock_conduit'
        ? '#F59E0B'
        : '#E0F2FE';
    const nodeStroke = isActive ? readyColor : onCd ? '#475569' : readyColor;

    // Lightweight 25s Cooldown Progress Ring
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, 23, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = isActive ? trimColor : onCd ? '#64748B' : readyColor;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(
      0,
      0,
      23,
      -Math.PI / 2,
      -Math.PI / 2 + Math.max(0.04, cdFrac) * Math.PI * 2,
    );
    ctx.stroke();

    const propAlpha = onCd ? 0.52 : 1.0;
    if (hzKind === 'fuel_drum') {
      if (!drawAspectPreservedProp25D(ctx, fuelImg, 0, 19, 38, 38, propAlpha)) {
        ctx.fillStyle = onCd ? '#291518' : '#7F1D1D';
        ctx.strokeStyle = nodeStroke;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-14, -17, 28, 34, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = onCd ? '#64748B' : '#F59E0B';
        ctx.fillRect(-13, -4, 26, 8);
      }
    } else if (hzKind === 'shock_conduit' || hzKind === 'power_junction') {
      if (!drawAspectPreservedProp25D(ctx, shockImg, 0, 22, 42, 56, propAlpha)) {
        ctx.fillStyle = '#0C121C';
        ctx.strokeStyle = nodeStroke;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-16, -15, 32, 30, 5);
        ctx.fill();
        ctx.stroke();
      }
    } else if (hzKind === 'cryo_canister' || hzKind === 'cryo_vent') {
      if (!drawAspectPreservedProp25D(ctx, cryoImg, 0, 21, 26, 62, propAlpha)) {
        ctx.fillStyle = onCd ? '#0F172A' : '#082F49';
        ctx.strokeStyle = isActive ? '#E0F2FE' : nodeStroke;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-13, -17, 26, 34, 8);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#0C121C';
      ctx.strokeStyle = nodeStroke;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.roundRect(-16, -15, 32, 30, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isActive ? '#F59E0B' : onCd ? '#64748B' : '#F59E0B';
      ctx.beginPath();
      ctx.arc(0, -3, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const statusTxt = isActive
      ? `ACTIVE ${hz.activeTimer.toFixed(1)}s`
      : onCd
        ? `CD ${Math.ceil(hz.cooldown)}s`
        : '[E] / SHOOT';
    ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
    const stW = measureCachedTextWidth(ctx, statusTxt) + 10;
    ctx.fillStyle = 'rgba(6, 9, 15, 0.92)';
    ctx.strokeStyle = nodeStroke;
    ctx.lineWidth = 1.1;
    ctx.fillRect(-stW / 2, -42, stW, 13);
    ctx.strokeRect(-stW / 2, -42, stW, 13);
    ctx.fillStyle = isActive ? trimColor : onCd ? '#94A3B8' : readyColor;
    ctx.textAlign = 'center';
    ctx.fillText(statusTxt, 0, -32.5);
    ctx.restore();
  }
}

function drawDropPod(
  ctx: CanvasRenderingContext2D,
  sd: NonNullable<RenderFrameState['extractionSupplyDrop']>,
  timeSec: number,
  assets: Record<string, HTMLImageElement | null>,
): void {
  const pulse = 0.6 + 0.4 * Math.sin(timeSec * 6.5);
  const imp = sd.impactTimer ?? 0;
  const podImg = getCachedImg(ASSET_URLS.prop_drop_pod, assets);
  ctx.save();
  ctx.translate(sd.x, sd.y);

  if (imp > 0) {
    const impProg = clamp(1 - imp / 1.2, 0, 1);
    ctx.strokeStyle = `rgba(245, 158, 11, ${(1 - impProg) * 0.9})`;
    ctx.lineWidth = 4.0 * (1 - impProg * 0.6);
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(16, 26 + impProg * 165), 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = `rgba(245, 158, 11, ${0.55 + pulse * 0.45})`;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 34 + pulse * 5, 0, Math.PI * 2);
  ctx.stroke();

  if (!drawAspectPreservedProp25D(ctx, podImg, 0, 28, 62, 68)) {
    ctx.fillStyle = '#141B26';
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-24, -20, 48, 40, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(-18, -5, 36, 10);
    ctx.fillStyle = '#06090F';
    ctx.font = "bold 8px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText('AEGIS POD', 0, 3);
  }

  ctx.fillStyle = 'rgba(6, 9, 15, 0.92)';
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 1.2;
  ctx.fillRect(-54, -44, 108, 14);
  ctx.strokeRect(-54, -44, 108, 14);
  ctx.fillStyle = '#F59E0B';
  ctx.font = "bold 9px 'JetBrains Mono', monospace";
  ctx.textAlign = 'center';
  ctx.fillText(`[E] DROP POD W${sd.waveCleared}`, 0, -34);
  ctx.restore();
}

function drawExtractionFlare(
  ctx: CanvasRenderingContext2D,
  fl: ExtractionFlareState,
  extBp: ExtractionArenaBlueprint | null,
  timeSec: number,
  assets: Record<string, HTMLImageElement | null>,
): void {
  const pulse = 0.55 + 0.45 * Math.sin(timeSec * 6.0);
  const frac = clamp(fl.progressSec / Math.max(0.1, fl.requiredSec), 0, 1);
  const flareImg = getCachedImg(ASSET_URLS.prop_extraction_flare, assets);
  ctx.save();
  ctx.translate(fl.x, fl.y);

  drawCachedGlowStamp(ctx, 'emerald', 0, 0, fl.radius, 0.34 + pulse * 0.14);
  drawCachedGlowStamp(ctx, 'cyan', 0, 0, fl.radius * 0.72, 0.16 + pulse * 0.08);

  ctx.strokeStyle = '#10B981';
  ctx.setLineDash([10, 6]);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, fl.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  if (fl.progressSec > 0.02) {
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 5.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(
      0,
      0,
      fl.radius - 6,
      -Math.PI / 2,
      -Math.PI / 2 + Math.max(0.03, frac) * Math.PI * 2,
    );
    ctx.stroke();
  }

  if (!drawAspectPreservedProp25D(ctx, flareImg, 0, 18, 44, 40)) {
    ctx.fillStyle = '#06090F';
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pulse > 0.5 ? '#22D3EE' : '#10B981';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const zoneTag =
    extBp?.extractionZone.label.toUpperCase() ?? 'EXTRACTION BEACON';
  const flareLabel =
    fl.progressSec > 0.02
      ? `EXTRACTING... ${fl.progressSec.toFixed(1)} / ${fl.requiredSec.toFixed(1)}s`
      : fl.waveMilestone === 10
        ? `${zoneTag} [1.5x RISK BONUS]`
        : `${zoneTag} [EVAC OR HOLD W10]`;
  ctx.font = "bold 9.5px 'JetBrains Mono', monospace";
  const flW = measureCachedTextWidth(ctx, flareLabel) + 14;
  ctx.fillStyle = 'rgba(6, 9, 15, 0.92)';
  ctx.strokeStyle = fl.progressSec > 0.02 ? '#22D3EE' : '#10B981';
  ctx.lineWidth = 1.3;
  ctx.fillRect(-flW / 2, -fl.radius - 20, flW, 15);
  ctx.strokeRect(-flW / 2, -fl.radius - 20, flW, 15);
  ctx.fillStyle = fl.progressSec > 0.02 ? '#22D3EE' : '#6EE7B7';
  ctx.textAlign = 'center';
  ctx.fillText(flareLabel, 0, -fl.radius - 9.5);
  ctx.restore();
}

function drawExtractionRelaysAndPylons(
  ctx: CanvasRenderingContext2D,
  extPylons: readonly ExtractionTimePylonState[],
  extRelays: readonly ExtractionSecurityRelay[],
  roomId: string,
  timeSec: number,
  assets: Record<string, HTMLImageElement | null>,
): void {
  const pylonImg = getCachedImg(ASSET_URLS.prop_time_pylon, assets);
  const relayImg = getCachedImg(ASSET_URLS.prop_security_relay, assets);

  for (let i = 0; i < extPylons.length; i++) {
    const py = extPylons[i];
    if (py.collected || py.roomId !== roomId) continue;
    const isAmber = py.bonusSec >= 30;
    const pylonHex = isAmber ? '#F59E0B' : '#22D3EE';
    const pulse = 0.55 + 0.45 * Math.sin(timeSec * 5.2 + i * 1.3);
    const hoverY = Math.sin(timeSec * 3.4 + i) * 3.5;

    ctx.save();
    ctx.translate(py.x, py.y);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.ellipse(0, 7, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isAmber
      ? `rgba(245, 158, 11, ${0.42 + pulse * 0.42})`
      : `rgba(34, 211, 238, ${0.42 + pulse * 0.42})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 4, 20 + pulse * 3, 10 + pulse * 1.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (!drawAspectPreservedProp25D(ctx, pylonImg, 0, 10 + hoverY, 44, 48)) {
      ctx.save();
      ctx.translate(0, -14 + hoverY);
      ctx.fillStyle = isAmber ? '#F59E0B' : '#22D3EE';
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(13, -8);
      ctx.lineTo(13, 8);
      ctx.lineTo(0, 18);
      ctx.lineTo(-13, 8);
      ctx.lineTo(-13, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = '#06090F';
    ctx.fillRect(-17, -46 + hoverY, 34, 13);
    ctx.strokeStyle = pylonHex;
    ctx.lineWidth = 1;
    ctx.strokeRect(-17, -46 + hoverY, 34, 13);
    ctx.fillStyle = pylonHex;
    ctx.font = "bold 9px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText(`+${py.bonusSec}s`, 0, -36.5 + hoverY);
    ctx.restore();
  }

  for (let i = 0; i < extRelays.length; i++) {
    const rl = extRelays[i];
    const rRad = Math.max(24, rl.radius || 64);
    const pct = clamp(rl.progress, 0, 100);
    const frac = pct / 100;
    const isSynced = Boolean(rl.synced || pct >= 100);
    const relayHex = isSynced ? '#22D3EE' : '#F59E0B';
    const pulse =
      0.55 + 0.45 * Math.sin(timeSec * (isSynced ? 4.2 : 6.4) + i * 1.4);

    ctx.save();
    ctx.translate(rl.x, rl.y);

    drawCachedGlowStamp(
      ctx,
      isSynced ? 'cyan' : 'amber',
      0,
      0,
      rRad * 0.96,
      isSynced ? 0.34 : 0.22 + pulse * 0.12,
    );

    ctx.strokeStyle = isSynced
      ? 'rgba(34, 211, 238, 0.72)'
      : `rgba(245, 158, 11, ${0.42 + pulse * 0.32})`;
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, 0, rRad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const ringR = 28;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    if (frac > 0.005) {
      ctx.strokeStyle = relayHex;
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(
        0,
        0,
        ringR,
        -Math.PI / 2,
        -Math.PI / 2 + Math.max(0.03, frac) * Math.PI * 2,
      );
      ctx.stroke();
    }

    if (!drawAspectPreservedProp25D(ctx, relayImg, 0, 18, 46, 44)) {
      ctx.fillStyle = '#0C121C';
      ctx.strokeStyle = relayHex;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.roundRect(-14, -14, 28, 28, 5);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(0, -19);
      ctx.stroke();
    }

    const relayText = isSynced
      ? `${rl.label} • SYNCED`
      : pct > 0.5
        ? `${rl.label} • ${Math.round(pct)}%`
        : rl.label;
    ctx.font = "bold 9px 'JetBrains Mono', monospace";
    const rw = measureCachedTextWidth(ctx, relayText) + 12;
    ctx.fillStyle = 'rgba(6, 9, 15, 0.92)';
    ctx.strokeStyle = relayHex;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-rw * 0.5, -46, rw, 15);
    ctx.strokeRect(-rw * 0.5, -46, rw, 15);
    ctx.fillStyle = relayHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(relayText, 0, -38.5);

    ctx.restore();
  }
}

// Pre-allocated zero-GC Unified 2.5D Y-Sorted Render Queue (sorted ascending by ground-contact `sortY`)
type SortItemKind =
  | 'obstacle'
  | 'crate'
  | 'cryo_pod'
  | 'dummy'
  | 'mrluke_cameo'
  | 'dev_cast_showcase'
  | 'dev87_dj'
  | 'dev87_mrluke_vip'
  | 'dev87_dancer'
  | 'wounded_partner'
  | 'downed_partner'
  | 'snared_partner'
  | 'theater_partner'
  | 'airlock_trust_partner'
  | 'husk'
  | 'boss'
  | 'ally'
  | 'player'
  | 'south_wall';

interface SortEntry {
  kind: SortItemKind;
  index: number;
  sortY: number;
  order: number;
}

const SORT_POOL: SortEntry[] = Array.from({length: 192}, () => ({
  kind: 'obstacle',
  index: 0,
  sortY: 0,
  order: 0,
}));
const ACTIVE_SORT_SLICE: SortEntry[] = [];
const DEV87_EQ_BARS_FALLBACK: number[] = new Array(16).fill(0.2);
const DEV87_DANCER_POSES: Dev87CastPose[] = Array.from(
  {length: DEV_87_DANCERS.length},
  () => createDev87CastPose(),
);

export function isDoorUnlockedForPlayer(
  door: RoomDoor,
  opts: {
    operativeId: OperativeId;
    ownedKeyItems: Set<KeyItemId>;
    statueSolved: boolean;
    generatorPowered: boolean;
    vinesCleared: boolean;
    aegisOverrideComplete: boolean;
    guardShutterOpen?: boolean;
    f111ShortcutOpen?: boolean;
    b106ShortcutOpen?: boolean;
    b114ShortcutOpen?: boolean;
    b202LadderOpen?: boolean;
    b210BulkheadUnlocked?: boolean;
    sector87Unlocked?: boolean;
  },
): boolean {
  if (door.id === 'door_dev1_sector87') {
    return Boolean(opts.sector87Unlocked);
  }
  const lock: DoorLockKind = door.lockKind ?? 'none';
  if (lock === 'none') return true;
  if (door.scenarioBypass && door.scenarioBypass === opts.operativeId) {
    return true;
  }
  switch (lock) {
    case 'emblem_3_lift':
      return opts.statueSolved;
    case 'guard_shutter':
      return (
        Boolean(opts.guardShutterOpen) || opts.ownedKeyItems.has('bolt_cutters')
      );
    case 'chained_cutters':
      return opts.ownedKeyItems.has('bolt_cutters');
    case 'silver_key':
      return opts.ownedKeyItems.has('silver_directors_key');
    case 'armory_code':
      return opts.ownedKeyItems.has('armory_code_1f');
    case 'one_way_shortcut':
      return Boolean(opts.f111ShortcutOpen);
    case 'b2_freight_bulkhead':
      return opts.generatorPowered && opts.ownedKeyItems.has('cryo_keycard');
    case 'b2_ladder_shortcut':
      return Boolean(opts.b202LadderOpen);
    case 'b1_morgue_oneway':
      return Boolean(opts.b106ShortcutOpen);
    case 'b1_warden_oneway':
      return Boolean(opts.b114ShortcutOpen);
    case 'blue_keycard':
      return opts.ownedKeyItems.has('keycard_morgue');
    case 'red_keycard':
      return opts.ownedKeyItems.has('keycard_armory');
    case 'unpowered_blast':
      return opts.generatorPowered;
    case 'mutated_vines':
      return opts.vinesCleared;
    case 'b210_bulkhead':
      return Boolean(opts.b210BulkheadUnlocked);
    case 'scenario_vance':
      return opts.ownedKeyItems.has('security_override_card');
    case 'scenario_elena':
      return opts.ownedKeyItems.has('lab_access_badge');
    case 'aegis_override':
      return opts.aegisOverrideComplete;
    case 'architect_mastery':
      return opts.ownedKeyItems.has('architect_override_card');
  }
}

function drawMuddyPawprintTrail(
  ctx: CanvasRenderingContext2D,
  points: [number, number][],
) {
  ctx.save();
  for (let i = 0; i < points.length; i++) {
    const [px, py] = points[i];
    const next = points[Math.min(i + 1, points.length - 1)];
    const prev = points[Math.max(0, i - 1)];
    const ang = Math.atan2(next[1] - prev[1], next[0] - prev[0]);
    const stepSide = i % 2 === 0 ? -5 : 5;
    ctx.save();
    ctx.translate(
      px - Math.sin(ang) * stepSide,
      py + Math.cos(ang) * stepSide,
    );
    ctx.rotate(ang + Math.PI / 2);
    ctx.fillStyle = 'rgba(146, 102, 58, 0.72)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 3.6, 2.8, 0, 0, Math.PI * 2);
    ctx.arc(-3.5, -2.5, 1.4, 0, Math.PI * 2);
    ctx.arc(0, -3.5, 1.4, 0, Math.PI * 2);
    ctx.arc(3.5, -2.5, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function isWorldPointInCone(
  wx: number,
  wy: number,
  ox: number,
  oy: number,
  angle: number,
  halfAngle: number,
  maxRange: number,
): boolean {
  const dx = wx - ox;
  const dy = wy - oy;
  const d = Math.hypot(dx, dy);
  if (d > maxRange || d < 4) return d < 18;
  const a = Math.atan2(dy, dx);
  const diff = Math.abs(
    Math.atan2(Math.sin(a - angle), Math.cos(a - angle)),
  );
  return diff <= halfAngle;
}

export function drawFloorBackdrop25D(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  assets: Record<string, HTMLImageElement | null>,
  options?: {staticOnly?: boolean},
): boolean {
  void options;
  if (drawZone1fPilotFloor(ctx, room, assets)) {
    return true;
  }
  const key =
    room.isSafeRoom && room.id !== 'b2_elevator'
      ? 'safe_room_sanctuary_bg'
      : room.floor === 'B2'
        ? 'floor_b2_bio_reactor_bg'
        : room.floor === 'B1'
          ? 'floor_b1_containment_bg'
          : 'floor_1f_upper_facility_bg';

  const img = assets[key];
  if (!img || !img.complete || img.naturalWidth <= 0) {
    return false;
  }

  // Respect exact 1376:768 (16:9) aspect ratio without squishing or stretching!
  const aspect = getConfig('assetFloorBgAspectRatio');
  const tileH = Math.max(480, Math.min(room.height, 768));
  const tileW = tileH * aspect;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, room.width, room.height);
  ctx.clip();

  for (let ty = 0; ty < room.height; ty += tileH) {
    for (let tx = 0; tx < room.width; tx += tileW) {
      ctx.drawImage(img, tx, ty, tileW, tileH);
    }
  }
  ctx.restore();
  return true;
}

function getWorldPickupDimensions(itemId: WorldPickup['itemId']): {
  w: number;
  h: number;
} {
  switch (itemId) {
    case 'ammo_9mm':
      return {
        w: getConfig('assetAmmoBoxWidth'),
        h: getConfig('assetAmmoBoxHeight'),
      };
    case 'green_herb':
    case 'enhanced_biogel':
      return {
        w: getConfig('assetGreenHerbWidth'),
        h: getConfig('assetGreenHerbHeight'),
      };
    case 'red_herb':
    case 'full_biogel':
      return {
        w: getConfig('assetRedHerbWidth'),
        h: getConfig('assetRedHerbHeight'),
      };
    case 'gunpowder':
      return {
        w: getConfig('assetGunpowderWidth'),
        h: getConfig('assetGunpowderHeight'),
      };
    case 'save_disk':
      return {
        w: getConfig('assetSaveDiskWidth'),
        h: getConfig('assetSaveDiskHeight'),
      };
    case 'pistol_9mm':
      return {
        w: getConfig('assetPistolWidth'),
        h: getConfig('assetPistolHeight'),
      };
    case 'revolver_38':
      return {
        h: 32,
        w: 32 * getConfig('assetRevolver38AspectRatio'),
      };
    case 'combat_knife':
      return {
        h: 34,
        w: 34 * getConfig('assetCombatKnifeIconAspectRatio'),
      };
    case 'stun_baton':
      return {
        h: 34,
        w: 34 * getConfig('assetStunBatonAspectRatio'),
      };
    case 'shotgun_riot':
      return {
        h: 38,
        w: 38 * getConfig('assetRiotShotgunAspectRatio'),
      };
    case 'grenade_launcher':
      return {
        h: 36,
        w: 36 * getConfig('assetGrenadeLauncherAspectRatio'),
      };
    case 'smg_compact':
      return {
        h: 30,
        w: 30 * getConfig('assetTacticalSmgAspectRatio'),
      };
    case 'magnum_44':
      return {
        h: 22,
        w: 22 * getConfig('assetHeavyMagnumAspectRatio'),
      };
    case 'tactical_pouch':
      return {
        h: 32,
        w: 32 * getConfig('assetSidePouchAspectRatio'),
      };
    case 'bio_stimulant':
      return {
        h: 34,
        w: 34 * getConfig('assetBioStimulantAspectRatio'),
      };
    case 'lithium_battery':
      return {
        h: 34,
        w: 34 * getConfig('assetLithiumBatteryAspectRatio'),
      };
    case 'emblem_sun':
    case 'emblem_moon':
    case 'emblem_star':
      return {
        h: 36,
        w: 36 * getConfig('assetEmblemMedallionAspectRatio'),
      };
    default:
      return {w: 32, h: 32};
  }
}

function drawEnemyLimbConditionBadges(
  ctx: CanvasRenderingContext2D,
  h: BioHuskEntity,
  standeeSize: number,
  timeSec: number,
): void {
  if (
    h.state === 'DEAD' ||
    (!h.armCrippled &&
      !h.legCrippled &&
      !((h.chilledTimer ?? 0) > 0 && (h.frozenTimer ?? 0) <= 0) &&
      !((h.headDazedTimer ?? 0) > 0))
  ) {
    return;
  }
  const badges: {label: string; color: string; isFrost: boolean}[] = [];
  if (h.armCrippled) {
    badges.push({label: 'ARM -45%', color: '#F59E0B', isFrost: false});
  }
  if (h.legCrippled) {
    badges.push({label: 'LEG -50%', color: '#EF4444', isFrost: false});
  }
  if ((h.chilledTimer ?? 0) > 0 && (h.frozenTimer ?? 0) <= 0) {
    const slowPct = Math.round((h.chillSlowPct ?? 0.35) * 100);
    badges.push({
      label: `CHILL -${slowPct}%`,
      color: '#22D3EE',
      isFrost: true,
    });
  }
  if ((h.headDazedTimer ?? 0) > 0) {
    badges.push({label: 'DAZED', color: '#FACC15', isFrost: false});
  }
  if (badges.length === 0) return;

  const hasUpperLabel =
    (h.frozenTimer ?? 0) > 0 ||
    h.state === 'DOWNED_KNEE' ||
    (h.state === 'STAGGER' &&
      ((h.blindedTimer ?? 0) > 0 || (h.shockedTimer ?? 0) > 0));
  const startY = h.y - standeeSize * (hasUpperLabel ? 0.96 : 0.84);

  ctx.save();
  ctx.font = "bold 10px 'JetBrains Mono', monospace";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const pillH = 15;
  const gap = 4;
  const widths: number[] = [];
  let totalW = Math.max(0, badges.length - 1) * gap;
  for (let i = 0; i < badges.length; i++) {
    const bw = measureCachedTextWidth(ctx, badges[i].label) + 12;
    widths.push(bw);
    totalW += bw;
  }
  let curX = h.x - totalW * 0.5;

  for (let i = 0; i < badges.length; i++) {
    const b = badges[i];
    const pw = widths[i];
    const py = startY - pillH;
    ctx.fillStyle = 'rgba(6, 9, 15, 0.92)';
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 1.2;
    ctx.fillRect(curX, py, pw, pillH);
    ctx.strokeRect(curX, py, pw, pillH);

    ctx.fillStyle = b.color;
    ctx.fillText(b.label, curX + pw * 0.5, py + pillH * 0.5 + 0.5);

    // Subtle spark / frost dots using flat arcs (zero shadowBlur)
    const dotPhase = timeSec * 6 + i * 1.4;
    const dotY = py + pillH * 0.5 + Math.sin(dotPhase) * 2.5;
    ctx.fillStyle = b.isFrost ? '#E0F2FE' : b.color;
    ctx.beginPath();
    ctx.arc(curX - 3, dotY, 1.5, 0, Math.PI * 2);
    ctx.arc(curX + pw + 3, dotY - 1, 1.3, 0, Math.PI * 2);
    ctx.fill();

    curX += pw + gap;
  }
  ctx.restore();
}

function drawMutantEntity25D(
  ctx: CanvasRenderingContext2D,
  h: BioHuskEntity,
  idx: number,
  timeSec: number,
  vpX: number,
  vpY: number,
  lightOriginX: number,
  lightOriginY: number,
  rimColor: string,
  assets: Record<string, HTMLImageElement | null>,
  wardenCollarStunSec = 7.0,
  suppressVisualOverlays = false,
): void {
  const huskW = getConfig('assetBioHuskWidth');
  const huskH = getConfig('assetBioHuskHeight');
  const variant = h.variant ?? 'husk';
  const isSpitter = variant === 'acid_spitter';
  const isCrawler = variant === 'blind_crawler';
  const isRiot = variant === 'armored_riot_husk';
  const isWarden = variant === 'bio_warden';
  const isGround =
    h.state === 'DEAD' ||
    h.state === 'PLAYING_DEAD' ||
    h.state === 'DOWNED_KNEE';

  // 1. PRIMARY 2.5D UPRIGHT STANDEE SPRITE SHEET RENDERER FOR ALL 5 MUTANT / STALKER ARCHETYPES!
  const sheetId: StandeeSheetId = isCrawler
    ? 'blind_crawler'
    : isSpitter
      ? 'acid_spitter'
      : isRiot
        ? 'armored_riot_husk'
        : isWarden
          ? 'bio_warden'
          : 'husk';
  const tracker = getEnemyStandeeTracker(h.id);
  const staggerJitter =
    h.state === 'STAGGER' ? Math.sin(timeSec * 42 + idx) * 1.6 : 0;
  const standeeSize = isWarden
    ? 110
    : isRiot
      ? 98
      : isSpitter
        ? 94
        : isCrawler
          ? 80
          : 84;

  if (
    !suppressVisualOverlays &&
    isWarden &&
    h.state !== 'DOWNED_KNEE' &&
    h.state !== 'DEAD'
  ) {
    const auraPulse = 0.5 + 0.5 * Math.sin(timeSec * 7.5);
    ctx.save();
    ctx.fillStyle = `rgba(217, 4, 41, ${0.16 + auraPulse * 0.14})`;
    ctx.beginPath();
    ctx.arc(h.x, h.y, 38 + auraPulse * 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // DIEGETIC GROUND TELEGRAPHS (translucent floor-light / tactical chalk-pulse style)
  // Automatically canceled if enemy is staggered, downed, or killed!
  const isWindingUp = h.state === 'WINDUP' || h.state === 'SPIT_WINDUP';
  const defaultWindupDur = isWarden
    ? 0.75
    : isRiot
      ? 0.65
      : isSpitter
        ? 0.5
        : isCrawler
          ? 0.42
          : 0.38;
  const windupDur = Math.max(0.1, h.windupDuration ?? defaultWindupDur);
  const windupProg = isWindingUp
    ? clamp(1 - h.stateTimer / windupDur, 0, 1)
    : 0;

  if (!suppressVisualOverlays && h.state === 'WINDUP') {
    ctx.save();
    if (isRiot) {
      // 2. Armored Husk Bull-Charge: 650ms shoulder-drop + pulsing red-orange floor lane (width: 34px)
      const laneLen = 215;
      const laneW = 34;
      const pulse = 0.72 + 0.28 * Math.sin(timeSec * 22);
      ctx.translate(h.x, h.y);
      ctx.rotate(h.angle);
      ctx.fillStyle = `rgba(244, 102, 41, ${0.14 * pulse})`;
      ctx.fillRect(0, -laneW * 0.5, laneLen, laneW);
      ctx.fillStyle = `rgba(217, 4, 41, ${(0.18 + windupProg * 0.22) * pulse})`;
      ctx.fillRect(0, -laneW * 0.5, laneLen * Math.max(0.12, windupProg), laneW);
      ctx.strokeStyle = `rgba(255, 195, 130, ${0.42 + windupProg * 0.35})`;
      ctx.setLineDash([7, 5]);
      ctx.lineWidth = 1.6;
      ctx.strokeRect(0, -laneW * 0.5, laneLen, laneW);
    } else if (isCrawler) {
      // 4. Blind Crawler Pounce: 420ms flattened coil-up + tight amber pounce zone indicator
      const zoneLen = 114;
      const zoneW = 28;
      ctx.translate(h.x, h.y);
      ctx.rotate(h.angle);
      ctx.fillStyle = 'rgba(244, 162, 97, 0.12)';
      ctx.beginPath();
      ctx.roundRect(0, -zoneW * 0.5, zoneLen, zoneW, 8);
      ctx.fill();
      ctx.fillStyle = `rgba(244, 162, 97, ${0.18 + windupProg * 0.22})`;
      ctx.beginPath();
      ctx.roundRect(
        0,
        -zoneW * 0.5,
        Math.max(16, zoneLen * windupProg),
        zoneW,
        8,
      );
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 243, 176, ${0.42 + windupProg * 0.34})`;
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(0, -zoneW * 0.5, zoneLen, zoneW, 8);
      ctx.stroke();
    } else if (isWarden) {
      // 5. Bio-Warden Heavy Slam & Sweep: 750ms overhead wind-up + high-contrast shockwave ring / cleave arc
      const isSweep = h.wardenAttackKind === 'sweep';
      if (isSweep) {
        const sweepR = 112;
        const halfArc = (65 * Math.PI) / 180;
        ctx.fillStyle = `rgba(217, 4, 41, ${0.14 + windupProg * 0.2})`;
        ctx.beginPath();
        ctx.moveTo(h.x, h.y);
        ctx.arc(
          h.x,
          h.y,
          sweepR * Math.max(0.18, windupProg),
          h.angle - halfArc,
          h.angle + halfArc,
        );
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = `rgba(103, 232, 249, ${0.5 + windupProg * 0.35})`;
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(h.x, h.y);
        ctx.arc(h.x, h.y, sweepR, h.angle - halfArc, h.angle + halfArc);
        ctx.closePath();
        ctx.stroke();
      } else {
        const slamR = 104;
        ctx.fillStyle = `rgba(217, 4, 41, ${0.12 + windupProg * 0.2})`;
        ctx.beginPath();
        ctx.arc(h.x, h.y, slamR * Math.max(0.16, windupProg), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(103, 232, 249, ${0.52 + windupProg * 0.34})`;
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.arc(h.x, h.y, slamR, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      // 1. Bio-Husk / Shambler Lunge: 380ms crouch-and-pullback + subtle crimson-amber ground cone arc (60°)
      const coneR = 92;
      const halfCone = Math.PI / 6; // 60° total arc
      ctx.fillStyle = 'rgba(217, 4, 41, 0.1)';
      ctx.beginPath();
      ctx.moveTo(h.x, h.y);
      ctx.arc(h.x, h.y, coneR, h.angle - halfCone, h.angle + halfCone);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = `rgba(244, 102, 41, ${0.16 + windupProg * 0.2})`;
      ctx.beginPath();
      ctx.moveTo(h.x, h.y);
      ctx.arc(
        h.x,
        h.y,
        coneR * Math.max(0.15, windupProg),
        h.angle - halfCone,
        h.angle + halfCone,
      );
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = `rgba(244, 162, 97, ${0.38 + windupProg * 0.35})`;
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(h.x, h.y);
      ctx.arc(h.x, h.y, coneR, h.angle - halfCone, h.angle + halfCone);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  } else if (
    !suppressVisualOverlays &&
    h.state === 'SPIT_WINDUP' &&
    h.stateTimer <= 0.42 &&
    h.windupTargetX !== undefined &&
    h.windupTargetY !== undefined
  ) {
    // 3. Acid Spitter Projectile: faint toxic-green target ring at predicted splash point (>=400ms warning)
    const tx = h.windupTargetX;
    const ty = h.windupTargetY;
    const ringPulse = 0.65 + 0.35 * Math.sin(timeSec * 14);
    ctx.save();
    ctx.fillStyle = `rgba(132, 204, 22, ${0.12 + windupProg * 0.14})`;
    ctx.beginPath();
    ctx.ellipse(tx, ty, 33, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(167, 244, 50, ${0.42 + ringPulse * 0.32})`;
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(tx, ty, 34, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Silhouette Wind-Up Pose Modifiers
  let silOffsetX = 0;
  let silOffsetY = 0;
  let silScaleX = 1;
  let silScaleY = 1;
  if (h.state === 'WINDUP') {
    if (isCrawler) {
      silScaleX = 1 + 0.13 * windupProg;
      silScaleY = 1 - 0.22 * windupProg;
      silOffsetX = -Math.cos(h.angle) * 6 * windupProg;
      silOffsetY = -Math.sin(h.angle) * 3 * windupProg;
    } else if (isRiot) {
      silScaleX = 1 + 0.07 * windupProg;
      silScaleY = 1 - 0.12 * windupProg;
      silOffsetX = -Math.cos(h.angle) * 4 * windupProg;
    } else if (isWarden) {
      silScaleX = 1 - 0.04 * windupProg;
      silScaleY = 1 + 0.09 * windupProg;
    } else {
      silScaleX = 1 + 0.06 * windupProg;
      silScaleY = 1 - 0.11 * windupProg;
      silOffsetX = -Math.cos(h.angle) * 5 * windupProg;
      silOffsetY = -Math.sin(h.angle) * 3 * windupProg;
    }
  } else if (h.state === 'SPIT_WINDUP') {
    silScaleX = 1 + 0.08 * windupProg;
    silScaleY = 1 + 0.05 * windupProg;
  }

  const isCryoChilled =
    (h.chilledTimer ?? 0) > 0 ||
    (h.frozenTimer ?? 0) > 0 ||
    (h.chillMeter ?? 0) > 0;
  const isCryoFrozen = (h.frozenTimer ?? 0) > 0;
  const hasTensionFlash = (h.tensionFlashTimer ?? 0) > 0;
  const hasHyperArmor = (h.hyperArmorTimer ?? 0) > 0;

  const drewStandee = drawUprightStandee25D(ctx, {
    sheetId,
    tracker,
    wx: h.x,
    wy: h.y,
    drawSize: standeeSize,
    footAnchorRatio: isCrawler ? 0.88 : 0.91,
    shadowRx: isWarden ? 25 : isRiot ? 21 : 18.5,
    shadowRy: isWarden ? 17 : 13.5,
    shadowAlpha: h.state === 'DEAD' ? 0.35 : 0.78,
    lightOriginX,
    lightOriginY,
    rimColor: isCryoChilled
      ? '#22D3EE'
      : hasTensionFlash
        ? '#F59E0B'
        : isSpitter
          ? '#A7F432'
          : isWarden
            ? '#FF2442'
            : rimColor,
    rimRadius: isWarden ? 24 : 18,
    inBeam: suppressVisualOverlays ? false : Boolean(h.caughtInBeam),
    hitFlash: suppressVisualOverlays ? false : h.hitFlashTimer > 0,
    chilled: suppressVisualOverlays ? false : isCryoChilled,
    suppressVisualOverlays,
    alpha: h.state === 'DEAD' ? 0.55 : h.state === 'PLAYING_DEAD' ? 0.85 : 1,
    jitterX: isCryoFrozen ? 0 : staggerJitter,
    offsetX: silOffsetX,
    offsetY: silOffsetY,
    scaleX: silScaleX,
    scaleY: silScaleY,
    facingAngle: h.angle,
    enemyState: h.state,
    assets,
  });

  if (drewStandee) {
    if (suppressVisualOverlays) {
      return;
    }
    // Hyper-Armor Crimson-Amber Muscle-Tension Flash Aura!
    if (h.state !== 'DEAD' && (hasTensionFlash || hasHyperArmor)) {
      const tf = clamp((h.tensionFlashTimer ?? 0) / 0.45, 0, 1);
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * 28);
      const bodyY = h.y - standeeSize * 0.38;
      ctx.save();
      if (hasTensionFlash) {
        const auraR = (isWarden ? 40 : 32) + (1 - tf) * 14;
        drawCachedGlowStamp(ctx, 'amber', h.x, bodyY, auraR, 0.42 * tf);
        drawCachedGlowStamp(
          ctx,
          'crimson',
          h.x,
          bodyY,
          auraR * 0.88,
          0.32 * tf,
        );

        ctx.strokeStyle =
          pulse > 0.5
            ? `rgba(239, 68, 68, ${0.9 * tf})`
            : `rgba(245, 158, 11, ${0.9 * tf})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(h.x, h.y, 28 + (1 - tf) * 10, 14 + (1 - tf) * 5, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Muscle-tension radial spike lines
        ctx.strokeStyle = `rgba(255, 243, 176, ${0.8 * tf})`;
        ctx.lineWidth = 1.8;
        for (let k = 0; k < 6; k++) {
          const ka = (k * Math.PI) / 3 + timeSec * 5;
          ctx.beginPath();
          ctx.moveTo(h.x + Math.cos(ka) * 18, bodyY + Math.sin(ka) * 18);
          ctx.lineTo(
            h.x + Math.cos(ka) * (28 + tf * 8),
            bodyY + Math.sin(ka) * (28 + tf * 8),
          );
          ctx.stroke();
        }
      } else if (hasHyperArmor) {
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.58)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(h.x, h.y, 24, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    // Translucent Cyan Frost Shader + Ice Crystal Rim on Chilled / Frozen Enemies!
    if (h.state !== 'DEAD' && isCryoChilled) {
      const chillFrac = isCryoFrozen
        ? 1.0
        : clamp((h.chillMeter ?? 40) / 100, 0.25, 1.0);
      const bodyY = h.y - standeeSize * 0.42;
      const bodyRx = isWarden ? 28 : 22;
      const bodyRy = standeeSize * 0.42;
      ctx.save();
      ctx.save();
      ctx.translate(h.x, bodyY);
      ctx.scale((bodyRx * 1.25) / Math.max(1, bodyRy * 1.15), 1);
      drawCachedGlowStamp(
        ctx,
        'frost',
        0,
        0,
        bodyRy * 1.15,
        isCryoFrozen ? 0.42 : 0.22 * chillFrac,
      );
      ctx.restore();

      // Ice Crystal Rim around base & silhouette
      ctx.strokeStyle = isCryoFrozen
        ? '#E0F2FE'
        : `rgba(103, 232, 249, ${0.45 + 0.4 * chillFrac})`;
      ctx.lineWidth = isCryoFrozen ? 2.4 : 1.6;
      ctx.beginPath();
      ctx.ellipse(h.x, h.y, 24, 11, 0, 0, Math.PI * 2);
      ctx.stroke();

      const crystalCount = isCryoFrozen ? 8 : 4;
      for (let c = 0; c < crystalCount; c++) {
        const ca = (c * Math.PI * 2) / crystalCount + 0.3;
        const cx = h.x + Math.cos(ca) * (bodyRx * 0.92);
        const cy = bodyY + Math.sin(ca) * (bodyRy * 0.72);
        ctx.fillStyle = c % 2 === 0 ? '#67E8F9' : '#E0F2FE';
        ctx.strokeStyle = '#082F49';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ca) * 7, cy + Math.sin(ca) * 7);
        ctx.lineTo(
          cx + Math.cos(ca + 0.9) * 3.5,
          cy + Math.sin(ca + 0.9) * 3.5,
        );
        ctx.lineTo(
          cx + Math.cos(ca - 0.9) * 3.5,
          cy + Math.sin(ca - 0.9) * 3.5,
        );
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      if (isCryoFrozen) {
        ctx.fillStyle = '#67E8F9';
        ctx.font = "bold 9.5px 'Share Tech Mono', monospace";
        ctx.textAlign = 'center';
        ctx.fillText(
          `FROZEN (${(h.frozenTimer ?? 0).toFixed(1)}s)`,
          h.x,
          h.y - standeeSize * 0.82,
        );
      }
      ctx.restore();
    }

    // Armored Riot Husk 900ms Bull-Charge Miss / Crash Exposed Backplate Cue!
    if (isRiot && (h.vulnerableBackplateTimer ?? 0) > 0 && h.state === 'RECOVER') {
      const backAngle = h.angle + Math.PI;
      const pulse = 0.65 + 0.35 * Math.sin(timeSec * 18);
      ctx.save();
      ctx.strokeStyle = `rgba(244, 162, 97, ${pulse})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(h.x, h.y - 24, 24, backAngle - 0.85, backAngle + 0.85);
      ctx.stroke();
      ctx.fillStyle = '#F4A261';
      ctx.font = "bold 9px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText('BACKPLATE EXPOSED', h.x, h.y - standeeSize * 0.72);
      ctx.restore();
    }
    // Acid Spitter Throat-Glow Inflation Overlay during 500ms SPIT_WINDUP!
    if (isSpitter && h.state === 'SPIT_WINDUP') {
      const throatY = h.y - standeeSize * 0.58;
      const throatR = Math.max(2, 4 + windupProg * 6.5);
      ctx.save();
      ctx.fillStyle = `rgba(167, 244, 50, ${0.42 + windupProg * 0.45})`;
      ctx.beginPath();
      ctx.arc(h.x + (tracker.facingRight ? 4 : -4), throatY, throatR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Glowing Neck Neural-Limiter Collar on Bio-Warden (with Sparking Cyan/Crimson Telegraph Flash!)
    if (isWarden && h.state !== 'DEAD') {
      const collarY =
        h.state === 'DOWNED_KNEE'
          ? h.y - standeeSize * 0.44
          : h.y - standeeSize * (h.state === 'WINDUP' ? 0.66 : 0.62);
      const shorted =
        h.state === 'DOWNED_KNEE' ||
        h.state === 'STAGGER' ||
        (h.shockedTimer ?? 0) > 0;
      const windupCollarFlash = h.state === 'WINDUP';
      const cPulse = 0.65 + 0.35 * Math.sin(timeSec * 12);
      const sparkToggle = Math.sin(timeSec * 38) > 0;
      ctx.save();
      ctx.strokeStyle = windupCollarFlash
        ? sparkToggle
          ? '#67E8F9'
          : '#FF2442'
        : shorted
          ? '#67E8F9'
          : '#FF2442';
      ctx.lineWidth = shorted || windupCollarFlash ? 2.8 : 2.2;
      ctx.beginPath();
      ctx.ellipse(h.x, collarY, 11, 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = windupCollarFlash
        ? sparkToggle
          ? '#67E8F9'
          : '#FF2442'
        : shorted
          ? '#FFF3B0'
          : `rgba(103, 232, 249, ${cPulse})`;
      ctx.beginPath();
      ctx.arc(h.x, collarY + 2, windupCollarFlash ? 3.8 : 3, 0, Math.PI * 2);
      ctx.fill();
      if (shorted || windupCollarFlash) {
        ctx.strokeStyle = sparkToggle
          ? '#67E8F9'
          : windupCollarFlash
            ? '#FF2442'
            : '#FFF3B0';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(h.x - 14, collarY - 5);
        ctx.lineTo(h.x - 4, collarY + 3);
        ctx.lineTo(h.x + 8, collarY - 6);
        ctx.lineTo(h.x + 15, collarY + 4);
        ctx.stroke();
      }
      ctx.restore();
    }

    if ((h.burningTimer ?? 0) > 0 && h.state !== 'DEAD') {
      ctx.save();
      ctx.fillStyle = 'rgba(251, 146, 60, 0.42)';
      ctx.beginPath();
      ctx.arc(h.x, h.y - 24, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (h.state === 'DOWNED_KNEE') {
      const isCollarShort = h.stateTimer <= 8.0;
      const maxDur = isCollarShort ? wardenCollarStunSec : 45.0;
      ctx.save();
      ctx.strokeStyle = isCollarShort ? '#67E8F9' : '#D90429';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(
        h.x,
        h.y,
        30,
        -Math.PI / 2,
        -Math.PI / 2 + Math.max(0.04, h.stateTimer / maxDur) * Math.PI * 2,
      );
      ctx.stroke();
      ctx.fillStyle = isCollarShort ? '#67E8F9' : '#FCA5A5';
      ctx.font = "bold 10px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(
        isCollarShort
          ? `COLLAR SHORTED (${h.stateTimer.toFixed(1)}s)`
          : `WARDEN DOWN (${Math.ceil(h.stateTimer)}s)`,
        h.x,
        h.y - standeeSize * 0.72,
      );
      ctx.restore();
    } else if (h.state === 'STAGGER') {
      ctx.save();
      const isBlinded = (h.blindedTimer ?? 0) > 0;
      const isShocked = (h.shockedTimer ?? 0) > 0;
      const col = isBlinded
        ? '#FFF3B0'
        : isShocked
          ? '#67E8F9'
          : THEME.bioHazardAmber;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(
        h.x,
        h.y,
        24,
        -Math.PI / 2,
        -Math.PI / 2 +
          Math.max(
            0.05,
            Math.min(1, h.stateTimer / getConfig('kneeStaggerSeconds')),
          ) *
            Math.PI *
            2,
      );
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.font = "bold 10px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      if (isBlinded || isShocked) {
        ctx.fillText(
          isBlinded ? 'BLINDED' : 'SHOCKED',
          h.x,
          h.y - standeeSize * 0.72,
        );
      }
      ctx.restore();
    } else if (h.state === 'INVESTIGATE') {
      const invPulse = 0.65 + 0.35 * Math.sin(timeSec * 8);
      const qY = h.y - standeeSize * 0.76 - Math.sin(timeSec * 5) * 2;
      ctx.save();
      if ((h.investigatePauseTimer ?? 0) > 0) {
        const maxP = Math.max(0.5, h.investigateMaxPause ?? 2.5);
        ctx.strokeStyle = '#F4A261';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(
          h.x,
          h.y,
          24,
          -Math.PI / 2,
          -Math.PI / 2 +
            clamp((h.investigatePauseTimer ?? 0) / maxP, 0.04, 1) *
              Math.PI *
              2,
        );
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(7, 9, 13, 0.92)';
      ctx.strokeStyle = `rgba(244, 162, 97, ${invPulse})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(h.x, qY, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFB703';
      ctx.font = "bold 14px 'Chakra Petch', sans-serif";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', h.x, qY + 0.5);
      ctx.restore();
    }
    drawEnemyLimbConditionBadges(ctx, h, standeeSize, timeSec);
    return;
  }

  // LAYER 1: Grounded Directional Contact Shadow
  drawDirectionalContactShadow(
    ctx,
    h.x,
    h.y,
    isWarden ? 25 : isRiot ? 21 : 18.5,
    isWarden ? 20 : 15,
    lightOriginX,
    lightOriginY,
    h.state === 'DEAD' ? 0.35 : 0.76,
  );

  // 2.5D vertical body stack offset (clamped cleanly so silhouette stays cohesive!)
  const stackScale = isGround ? 0.04 : isWarden ? 0.28 : isCrawler ? 0.1 : 0.18;
  const raw25 = computeExtrudedOffset(h.x, h.y, vpX, vpY, stackScale);
  const topDx = clamp(raw25.dx, -7, 7);
  const topDy = clamp(raw25.dy, -7, 5);

  ctx.save();
  ctx.translate(h.x + staggerJitter, h.y);

  // Bio-Warden flickering crimson proximity aura
  if (isWarden && h.state !== 'DOWNED_KNEE') {
    const auraPulse = 0.5 + 0.5 * Math.sin(timeSec * 7.5);
    ctx.fillStyle = `rgba(217, 4, 41, ${0.18 + auraPulse * 0.16})`;
    ctx.beginPath();
    ctx.arc(0, 0, 40 + auraPulse * 8, 0, Math.PI * 2);
    ctx.fill();
  }

  const stride = h.stridePhase ?? timeSec * 5 + idx;
  let rot = h.angle;
  if (h.state === 'PLAYING_DEAD' && h.twitchTimer < 0.14) {
    rot += Math.sin(timeSec * 55) * 0.08;
  } else if (h.state === 'PATROL' || h.state === 'CHASE') {
    rot += Math.sin(stride) * (isCrawler ? 0.18 : isWarden ? 0.05 : 0.12);
  } else if (h.state === 'STAGGER') {
    rot += 0.22;
  }

  const cosR = Math.cos(-rot);
  const sinR = Math.sin(-rot);
  const local25X = topDx * cosR - topDy * sinR;
  const local25Y = topDx * sinR + topDy * cosR;

  ctx.rotate(rot);

  if (h.state === 'DEAD') {
    ctx.globalAlpha = 0.44;
    ctx.scale(0.92, 0.92);
  } else if (h.state === 'PLAYING_DEAD') {
    ctx.globalAlpha = 0.84;
    ctx.scale(0.95, 0.95);
  } else if (h.state === 'DOWNED_KNEE') {
    ctx.globalAlpha = 0.8;
    ctx.scale(0.92, 0.92);
  } else if (h.state === 'WINDUP' || h.state === 'SPIT_WINDUP') {
    ctx.scale(0.86, 1.14);
  } else if (h.state === 'LUNGE') {
    ctx.scale(1.16, 0.9);
  } else if (h.state === 'STAGGER') {
    ctx.scale(0.86, 0.88);
  }

  if (isCrawler) {
    // BLIND CRAWLER: Slick Obsidian Chitin (#0F141D + wet sheen) + Glowing Vertical Crimson/Amber Sensory Slits!
    const legSwing = h.state === 'DEAD' ? 0 : Math.sin(stride * 1.6) * 6.5;
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 5.8;
    ctx.lineCap = 'round';
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(8, sgn * 6);
      ctx.lineTo(14 + legSwing * sgn, sgn * 17);
      ctx.moveTo(-10, sgn * 6);
      ctx.lineTo(-15 - legSwing * sgn, sgn * 16);
      ctx.stroke();
    }
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3.4;
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(8, sgn * 6);
      ctx.lineTo(14 + legSwing * sgn, sgn * 17);
      ctx.moveTo(-10, sgn * 6);
      ctx.lineTo(-15 - legSwing * sgn, sgn * 16);
      ctx.stroke();
    }

    // Slick obsidian chitin carapace with 1.5px #05070A outline
    ctx.fillStyle = '#0F141D';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(-1 + local25X * 0.5, local25Y * 0.5, 18.5, 10.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Wet chitin specular highlight ridge
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-13, -3.5);
    ctx.lineTo(10, -3.5);
    ctx.stroke();

    // Glowing vertical crimson/amber acoustic sensory slits along dorsal ridge & skull!
    for (let sx = -9; sx <= 7; sx += 5.2) {
      ctx.strokeStyle = sx > 0 ? '#FF2442' : '#F4A261';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx + local25X * 0.5, -5.5 + local25Y * 0.5);
      ctx.lineTo(sx + local25X * 0.5, 5.5 + local25Y * 0.5);
      ctx.stroke();
    }

    // Obsidian head plate + glowing amber-crimson sensory slit
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(15 + local25X, local25Y, 8, 6.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FF2442';
    ctx.fillRect(16 + local25X, -4.2 + local25Y, 2.4, 8.4);
  } else if (isRiot) {
    // ARMORED RIOT-HUSK: Matte-Gunmetal Ballistic Plates + Yellow-Amber Hazard Stripes!
    ctx.fillStyle = '#243040';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-14, -17.5, 26.5, 35, 7);
    ctx.fill();
    ctx.stroke();

    // Matte-gunmetal pauldrons with yellow-amber hazard stripe
    ctx.save();
    ctx.translate(local25X * 0.65, local25Y * 0.65);
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-2, -15.5, 7.8, 0, Math.PI * 2);
    ctx.arc(-2, 15.5, 7.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F4A261';
    ctx.fillRect(-5, -17.5, 6, 2.2);
    ctx.fillRect(-5, 15.3, 6, 2.2);

    // Ballistic Helmet + Crimson/Amber Visor
    ctx.fillStyle = '#141C27';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(2.5, 0, 9.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = h.armorBroken ? '#F4A261' : '#FF2442';
    ctx.fillRect(7.5, -5.5, 4.2, 11);
    ctx.restore();

    // Frontal Matte-Gunmetal Ballistic Shield with Yellow-Amber Hazard Trim!
    if (!h.armorBroken && h.state !== 'DEAD') {
      ctx.save();
      ctx.translate(local25X * 0.5, local25Y * 0.5);
      ctx.fillStyle = '#273445';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(13.5, -18.5, 8.2, 37, 3);
      ctx.fill();
      ctx.stroke();

      // Yellow-and-black hazard stripes on top & bottom shield edges
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(14.5, -17, 6.2, 5.5);
      ctx.fillRect(14.5, 11.5, 6.2, 5.5);
      ctx.fillStyle = '#05070A';
      ctx.fillRect(14.5, -14.5, 6.2, 2);
      ctx.fillRect(14.5, 14, 6.2, 2);

      // Viewport slot
      ctx.fillStyle = '#67E8F9';
      ctx.fillRect(16, -6.5, 3.6, 13);
      ctx.restore();
    }
  } else if (isWarden) {
    // THE BIO-WARDEN: Towering 3-Layer 2.5D-Stacked Crimson-Lit Trenchcoat Bulk + Cybernetic Chest Limiter Core!
    const footShift = h.state === 'DOWNED_KNEE' ? 0 : Math.sin(stride) * 7;
    ctx.fillStyle = '#090D14';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(footShift, -13, 7.5, 4.2, 0, 0, Math.PI * 2);
    ctx.ellipse(-footShift, 13, 7.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Layer 1: Base Heavy Trenchcoat Hem
    ctx.fillStyle = '#141824';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-19, -23, 36, 46, 9);
    ctx.fill();
    ctx.stroke();

    // Layer 2: 2.5D Mid Torso + Crimson-Lit Trenchcoat Lapels & Harness
    ctx.save();
    ctx.translate(local25X * 0.6, local25Y * 0.6);
    ctx.fillStyle = '#1E1624';
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-16, -20, 31, 40, 8);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-11, -16);
    ctx.lineTo(10, 16);
    ctx.moveTo(-11, 16);
    ctx.lineTo(10, -16);
    ctx.stroke();

    // Glowing Cybernetic Chest Limiter Core!
    const corePulse = 0.75 + 0.25 * Math.sin(timeSec * 9);
    ctx.fillStyle = '#FF1E42';
    ctx.beginPath();
    ctx.arc(8.5, 0, 5.8 * corePulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF3B0';
    ctx.beginPath();
    ctx.arc(9, 0, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Layer 3: 2.5D Top Armored Head & Cybernetic Visor
    ctx.save();
    ctx.translate(local25X, local25Y);
    ctx.fillStyle = '#273445';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(1.5, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FF2442';
    ctx.fillRect(8, -5.8, 4.2, 11.6);
    ctx.restore();
  } else {
    // BIO-HUSK (Pale Necrotic Skin + Crimson Arterial Veins) OR ACID SPITTER (Neon-Chartreuse Pulsing Dorsal Sacs!)
    if (h.state === 'PATROL' || h.state === 'CHASE') {
      const footL = Math.sin(stride) * 7.5;
      const footR = -Math.sin(stride) * 7.5;
      ctx.fillStyle = isSpitter ? '#1E331A' : '#26302B';
      ctx.beginPath();
      ctx.ellipse(footL, -11, 5.5, 3, 0, 0, Math.PI * 2);
      ctx.ellipse(footR, 11, 5.5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp 1.5px #05070A dark separation silhouette + high-contrast necrotic/toxic torso
    ctx.fillStyle = isSpitter ? '#243B1C' : '#94A39B';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-1, 0, 15.5, 16.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.globalAlpha = isSpitter ? 0.72 : 0.78;
    drawAsset(
      ctx,
      assets['bio_husk'],
      -huskW / 2 + local25X * 0.4,
      -huskH / 2 + local25Y * 0.4,
      huskW,
      huskH,
      () => {},
    );
    ctx.restore();

    if (isSpitter) {
      // ACID SPITTER: Bright Toxic Neon-Chartreuse (#A7F432 / #80ED99) Pulsing 2.5D Dorsal Sacs!
      const sacPulse = 0.86 + 0.18 * Math.sin(timeSec * 7.5 + idx);
      ctx.save();
      ctx.translate(local25X * 0.8, local25Y * 0.8);
      ctx.fillStyle = '#80ED99';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-6, -8.8, 6.2 * sacPulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(-5.5, 9.0, 5.8 * sacPulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#A7F432';
      ctx.beginPath();
      ctx.arc(8.5, 0, 5.4 * sacPulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      // BIO-HUSK: Pale Necrotic Head/Shoulders laced with Crimson Arterial Veins!
      ctx.save();
      ctx.translate(local25X * 0.7, local25Y * 0.7);
      ctx.fillStyle = '#B8C4BB';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(2.5, 0, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Crimson arterial veins
      ctx.strokeStyle = '#E11D48';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-9, -8);
      ctx.lineTo(-1, -3);
      ctx.lineTo(6, -5);
      ctx.moveTo(-8, 8);
      ctx.lineTo(0, 3);
      ctx.lineTo(7, 4);
      ctx.stroke();
      ctx.restore();
    }
  }

  if (h.state === 'SPIT_WINDUP') {
    ctx.strokeStyle = '#A7F432';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 26, -1.0, 1.0);
    ctx.stroke();
  } else if (h.state === 'WINDUP' || h.state === 'LUNGE') {
    ctx.strokeStyle = THEME.emergencyCrimson;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, isWarden ? 30 : 24, -0.95, 0.95);
    ctx.stroke();
  }

  if ((h.shockedTimer ?? 0) > 0 || (h.blindedTimer ?? 0) > 0) {
    ctx.strokeStyle = Math.sin(timeSec * 45) > 0 ? '#67E8F9' : '#FFF3B0';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 1.5);
    ctx.stroke();
  }

  if ((h.burningTimer ?? 0) > 0 && h.state !== 'DEAD') {
    ctx.fillStyle = 'rgba(251, 146, 60, 0.52)';
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.fill();
  }

  if (h.hitFlashTimer > 0) {
    ctx.fillStyle = 'rgba(217, 4, 41, 0.48)';
    ctx.beginPath();
    ctx.arc(0, 0, isWarden ? 26 : 20, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isCryoChilled && h.state !== 'DEAD') {
    ctx.fillStyle = isCryoFrozen
      ? 'rgba(34, 211, 238, 0.42)'
      : 'rgba(34, 211, 238, 0.24)';
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = isCryoFrozen ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, isWarden ? 27 : 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (hasTensionFlash && h.state !== 'DEAD') {
    const tf = clamp((h.tensionFlashTimer ?? 0) / 0.45, 0, 1);
    ctx.strokeStyle = `rgba(245, 158, 11, ${0.9 * tf})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, (isWarden ? 31 : 25) + (1 - tf) * 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();

  // LAYER 2b: Bright Directional Rim-Light Arc facing active light!
  if (h.state !== 'DEAD') {
    const entityRim = isSpitter
      ? '#A7F432'
      : isWarden
        ? '#FF2442'
        : rimColor;
    drawDirectionalRimHighlight(
      ctx,
      h.x + staggerJitter + topDx * 0.45,
      h.y + topDy * 0.45,
      isWarden ? 23 : isRiot ? 19 : 16.5,
      lightOriginX,
      lightOriginY,
      entityRim,
      h.caughtInBeam ? 0.96 : 0.72,
    );
  }

  // Status Rings (Downed Warden / Staggered / Blinded / Shocked)
  if (h.state === 'DOWNED_KNEE') {
    ctx.save();
    ctx.strokeStyle = '#D90429';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(
      h.x,
      h.y,
      30,
      -Math.PI / 2,
      -Math.PI / 2 + Math.max(0.04, h.stateTimer / 45) * Math.PI * 2,
    );
    ctx.stroke();
    ctx.fillStyle = '#FCA5A5';
    ctx.font = "bold 10px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText(`WARDEN DOWN (${Math.ceil(h.stateTimer)}s)`, h.x, h.y - 34);
    ctx.restore();
  } else if (h.state === 'STAGGER') {
    ctx.save();
    const isBlinded = (h.blindedTimer ?? 0) > 0;
    const isShocked = (h.shockedTimer ?? 0) > 0;
    const col = isBlinded
      ? '#FFF3B0'
      : isShocked
        ? '#67E8F9'
        : THEME.bioHazardAmber;
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(
      h.x,
      h.y,
      24,
      -Math.PI / 2,
      -Math.PI / 2 +
        Math.max(
          0.05,
          Math.min(1, h.stateTimer / getConfig('kneeStaggerSeconds')),
        ) *
          Math.PI *
          2,
    );
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.font = "bold 10px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    if (isBlinded || isShocked) {
      ctx.fillText(isBlinded ? 'BLINDED' : 'SHOCKED', h.x, h.y - 28);
    }
    ctx.restore();
  } else if (h.state === 'INVESTIGATE') {
    const qY = h.y - 34 - Math.sin(timeSec * 5) * 2;
    ctx.save();
    ctx.fillStyle = 'rgba(7, 9, 13, 0.92)';
    ctx.strokeStyle = '#F4A261';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(h.x, qY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFB703';
    ctx.font = "bold 13px 'Chakra Petch', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', h.x, qY + 0.5);
    ctx.restore();
  }
  drawEnemyLimbConditionBadges(ctx, h, standeeSize, timeSec);
}

function drawCrate25D(
  ctx: CanvasRenderingContext2D,
  c: BreakableCrate,
  vpX: number,
  vpY: number,
  lightOriginX: number,
  lightOriginY: number,
  rimColor: string,
  timeSec: number,
  inBeam: boolean,
  assets: Record<string, HTMLImageElement | null>,
): void {
  const cx = c.x + c.w * 0.5;
  const cy = c.y + c.h * 0.5;
  drawDirectionalContactShadow(
    ctx,
    cx,
    cy,
    c.w * 0.55,
    c.h * 0.5,
    lightOriginX,
    lightOriginY,
    0.72,
  );

  const b = computeExtrudedBox(c.x, c.y, c.w, c.h, vpX, vpY, 0.44);
  const tw = b.tx1 - b.tx0;
  const th = b.ty1 - b.ty0;

  // Visible 2.5D side faces of crate
  ctx.save();
  ctx.fillStyle = '#3A2616';
  ctx.strokeStyle = '#05070A';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.rect(c.x, c.y, c.w, c.h);
  ctx.fill();
  ctx.stroke();

  // Top face of wooden supply crate shifted by 2.5D parallax
  drawAsset(ctx, assets['wooden_crate'], b.tx0, b.ty0, tw, th, (fCtx) => {
    fCtx.fillStyle = '#5C4028';
    fCtx.fillRect(b.tx0, b.ty0, tw, th);
  });

  // Crisp 1.5px #05070A outline + amber rim
  ctx.strokeStyle = '#05070A';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(b.tx0, b.ty0, tw, th);
  if (getActiveGraphicsProfile().shadowQuality !== 'simple') {
    ctx.strokeStyle = inBeam ? rimColor : 'rgba(244, 162, 97, 0.68)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(b.tx0 + 1.5, b.ty0 + 1.5, tw - 3, th - 3);
  }
  ctx.restore();

  drawSpecularMicroGlint(ctx, b.tx0 + tw * 0.5, b.ty0 + th * 0.5, timeSec, c.x, inBeam);
}

/**
 * Projects atmospheric radial spiderweb lens-fracture shadow lines across the flashlight cone
 * when the operative's flashlight lens is Impact-Cracked (State 4)!
 */
function drawCrackedLensFractures(
  ctx: CanvasRenderingContext2D,
  oxS: number,
  oyS: number,
  playerAngle: number,
  halfAngle: number,
  range: number,
  alpha: number,
) {
  ctx.save();
  ctx.strokeStyle = `rgba(5, 7, 10, ${alpha})`;
  ctx.lineCap = 'round';

  const rayOffsets = [-0.34, -0.15, 0.04, 0.21, 0.37];
  for (let r = 0; r < rayOffsets.length; r++) {
    const baseA = playerAngle + rayOffsets[r] * (halfAngle / 0.52);
    const midDist = range * (0.36 + (r % 2) * 0.12);
    const jx = oxS + Math.cos(baseA + 0.045) * midDist;
    const jy = oyS + Math.sin(baseA + 0.045) * midDist;
    const ex = oxS + Math.cos(baseA - 0.025) * range * 0.96;
    const ey = oyS + Math.sin(baseA - 0.025) * range * 0.96;

    ctx.lineWidth = r === 2 ? 3.2 : 2.2;
    ctx.beginPath();
    ctx.moveTo(oxS + Math.cos(baseA) * 14, oyS + Math.sin(baseA) * 14);
    ctx.lineTo(jx, jy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Cross spiderweb fracture arc connecting adjacent radial cracks
    if (r < rayOffsets.length - 1) {
      const nextA = playerAngle + rayOffsets[r + 1] * (halfAngle / 0.52);
      const ringR = range * (0.28 + r * 0.11);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(oxS, oyS, ringR, baseA, nextA);
      ctx.stroke();
    }
  }
  ctx.restore();
}

const EMPTY_KEY_ITEM_SET: Set<KeyItemId> = new Set<KeyItemId>();
const EMPTY_STRING_SET: Set<string> = new Set<string>();
const EMPTY_ZAPPING_SET: Set<ZappingLockerId> = new Set<ZappingLockerId>();

interface ObstacleRenderStateFlags {
  statueSolved: boolean;
  socketedEmblems?: SocketedEmblemKey[];
  generatorPowered: boolean;
  synthesizerUsed: boolean;
  aegisOverrideComplete: boolean;
  lockerUnlocked: boolean;
  vinePodWithered?: boolean;
  pharmacyVaultOpened?: boolean;
  hasCryoKeycard?: boolean;
  b207BridgeLowered?: boolean;
  b1WaterDrained?: boolean;
  operativeId?: OperativeId;
  liftRecallTimer?: number;
  zappingClaims?: ZappingLockerClaims;
  claimedZappingLockers: Set<ZappingLockerId>;
  nearestPrompt?: {x: number; y: number; label: string} | null;
  assets: Record<string, HTMLImageElement | null>;
}

interface PreviewBossTarget {
  x: number;
  y: number;
  r: number;
}
const EMPTY_ASSETS: Record<string, HTMLImageElement | null> = {};

function drawStaticExtractionArenaDecals(
  ctx: CanvasRenderingContext2D,
  extBp: ExtractionArenaBlueprint,
  roomWidth: number,
  roomHeight: number,
  minimalGatesOnly = false,
): void {
  ctx.save();

  if (!minimalGatesOnly) {
    // 1. Arena 03 Core Zone Octagonal Kiting Lane Ring
    if (extBp.coreZone) {
      const cz = extBp.coreZone;
      const czRadius = Math.max(0, cz.radius);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cz.x, cz.y, czRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.26)';
      ctx.setLineDash([14, 10]);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cz.x, cz.y, czRadius + 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 2. Aegis Drop Pod Landing Reticle
    ctx.save();
    ctx.translate(extBp.dropPodLanding.x, extBp.dropPodLanding.y);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.32)';
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.45)';
    ctx.font = "bold 7.5px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText('DROP ZONE', 0, 40);
    ctx.restore();

    // 3. Standby Extraction Zone Pad Static Stencil (Helipad / Sub-Level Lift / Core Airlock)
    const ez = extBp.extractionZone;
    const ezRadius = Math.max(0, ez.radius);
    ctx.save();
    ctx.translate(ez.x, ez.y);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.beginPath();
    ctx.arc(0, 0, ezRadius, 0, Math.PI * 2);
    ctx.fill();

    if (extBp.id === 'ext_atrium') {
      // Helipad "H" floor stencil
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.42)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-16, -20);
      ctx.lineTo(-16, 20);
      ctx.moveTo(16, -20);
      ctx.lineTo(16, 20);
      ctx.moveTo(-16, 0);
      ctx.lineTo(16, 0);
      ctx.stroke();
    } else if (extBp.id === 'ext_flooded') {
      // Sub-Level Lift hydraulic grate pad
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.42)';
      ctx.lineWidth = 2.4;
      ctx.strokeRect(-26, -26, 52, 52);
      ctx.beginPath();
      ctx.moveTo(-26, -26);
      ctx.lineTo(26, 26);
      ctx.moveTo(26, -26);
      ctx.lineTo(-26, 26);
      ctx.stroke();
    } else {
      // Core Airlock octagonal ring pad
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
    ctx.font = "bold 8px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText(ez.label.toUpperCase(), 0, ezRadius + 14);
    ctx.restore();
  }

  // 4. Perimeter Spawn Gates Static Hazard Shutter Frames (4 Gates: N, S, W, E)
  for (let gIdx = 0; gIdx < extBp.spawnGates.length; gIdx++) {
    const gt = extBp.spawnGates[gIdx];
    const horiz = gt.edge === 'N' || gt.edge === 'S';
    const gx =
      gt.edge === 'W' ? 18 : gt.edge === 'E' ? roomWidth - 18 : gt.x;
    const gy =
      gt.edge === 'N' ? 18 : gt.edge === 'S' ? roomHeight - 18 : gt.y;

    ctx.save();
    ctx.translate(gx, gy);
    const sw = horiz ? 112 : 24;
    const sh = horiz ? 24 : 112;
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2.2;
    ctx.fillRect(-sw * 0.5, -sh * 0.5, sw, sh);
    ctx.strokeRect(-sw * 0.5, -sh * 0.5, sw, sh);

    // Amber hazard stripe ticks across shutter
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)';
    ctx.lineWidth = 2.6;
    if (horiz) {
      for (let sx = -44; sx <= 44; sx += 22) {
        ctx.beginPath();
        ctx.moveTo(sx, -sh * 0.42);
        ctx.lineTo(sx + 10, sh * 0.42);
        ctx.stroke();
      }
    } else {
      for (let sy = -44; sy <= 44; sy += 22) {
        ctx.beginPath();
        ctx.moveTo(-sw * 0.42, sy);
        ctx.lineTo(sw * 0.42, sy + 10);
        ctx.stroke();
      }
    }

    const lblY = gt.edge === 'N' ? 24 : gt.edge === 'S' ? -18 : 0;
    const lblX = gt.edge === 'W' ? 32 : gt.edge === 'E' ? -32 : 0;
    ctx.fillStyle = '#FCA5A5';
    ctx.font = "bold 7.5px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`GATE ${gt.edge}`, lblX, lblY);
    ctx.restore();
  }

  ctx.restore();
}

function drawTrainingRangeFloorOverlay(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  playerX: number,
  playerY: number,
  stepIndex: number,
): void {
  const pads = [
    {
      x: TRAINING_WAYPOINTS.sprintPad.x,
      y: TRAINING_WAYPOINTS.sprintPad.y,
      color: '#22D3EE',
      label: 'SPRINT PAD',
      r: 52,
      active: stepIndex === 0,
    },
    {
      x: TRAINING_WAYPOINTS.opticalSensor.x,
      y: TRAINING_WAYPOINTS.opticalSensor.y + 42,
      color: '#22D3EE',
      label: 'OPTICAL TARGET',
      r: 44,
      active: stepIndex === 1,
    },
    {
      x: TRAINING_WAYPOINTS.stealthPad.x,
      y: TRAINING_WAYPOINTS.stealthPad.y,
      color: '#A78BFA',
      label: 'STEALTH PAD',
      r: 52,
      active: stepIndex === 2,
    },
    {
      x: TRAINING_WAYPOINTS.ammoCrate.x,
      y: TRAINING_WAYPOINTS.ammoCrate.y,
      color: '#22D3EE',
      label: 'AMMO CRATE',
      r: 54,
      active: stepIndex === 4,
    },
    {
      x: TRAINING_WAYPOINTS.throwableZone.x,
      y: TRAINING_WAYPOINTS.throwableZone.y,
      color: '#F97316',
      label: 'THROW ZONE',
      r: 56,
      active: stepIndex === 7,
    },
    {
      x: TRAINING_WAYPOINTS.medStation.x,
      y: TRAINING_WAYPOINTS.medStation.y,
      color: '#10B981',
      label: 'BIO-TRIAGE',
      r: 54,
      active: stepIndex === 9,
    },
    {
      x: TRAINING_WAYPOINTS.crtTerminal.x,
      y: TRAINING_WAYPOINTS.crtTerminal.y,
      color: '#22D3EE',
      label: 'CRT SAVE',
      r: 48,
      active: stepIndex === 10,
    },
  ];

  ctx.save();
  for (const pad of pads) {
    const dist = Math.hypot(playerX - pad.x, playerY - pad.y);
    const near = dist <= pad.r + 36;
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * (pad.active ? 5.2 : 2.2));

    const grad = ctx.createRadialGradient(
      pad.x,
      pad.y,
      pad.r * 0.18,
      pad.x,
      pad.y,
      pad.r * 1.45,
    );
    grad.addColorStop(
      0,
      pad.active
        ? `${pad.color}44`
        : near
          ? `${pad.color}28`
          : `${pad.color}16`,
    );
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pad.x, pad.y, pad.r * 1.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = pad.color;
    ctx.globalAlpha = pad.active ? 0.65 + pulse * 0.35 : 0.35;
    ctx.lineWidth = pad.active ? 3 : 1.8;
    ctx.beginPath();
    ctx.arc(pad.x, pad.y, pad.r, 0, Math.PI * 2);
    ctx.stroke();

    if (pad.active) {
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -timeSec * 28;
      ctx.beginPath();
      ctx.arc(pad.x, pad.y, pad.r + 10 + pulse * 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.globalAlpha = pad.active ? 0.96 : 0.65;
    ctx.fillStyle = '#0B1220';
    ctx.beginPath();
    ctx.roundRect(pad.x - 56, pad.y + pad.r + 6, 112, 18, 4);
    ctx.fill();
    ctx.strokeStyle = pad.color;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = pad.color;
    ctx.font = "bold 10px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pad.label, pad.x, pad.y + pad.r + 15);
  }
  ctx.restore();
}

function getSafeRenderRoom(rawRoom?: RoomDefinition | null): RoomDefinition {
  if (!rawRoom) return DEV_SANDBOX_ROOMS.dev_sandbox;
  if (
    rawRoom.width > 0 &&
    rawRoom.height > 0 &&
    Array.isArray(rawRoom.obstacles) &&
    Array.isArray(rawRoom.doors) &&
    Array.isArray(rawRoom.lights) &&
    Array.isArray(rawRoom.bloodTrails) &&
    Array.isArray(rawRoom.hotspots)
  ) {
    return rawRoom;
  }
  return {
    ...rawRoom,
    width: rawRoom.width || 1200,
    height: rawRoom.height || 780,
    obstacles: Array.isArray(rawRoom.obstacles) ? rawRoom.obstacles : [],
    doors: Array.isArray(rawRoom.doors) ? rawRoom.doors : [],
    lights: Array.isArray(rawRoom.lights) ? rawRoom.lights : [],
    bloodTrails: Array.isArray(rawRoom.bloodTrails) ? rawRoom.bloodTrails : [],
    hotspots: Array.isArray(rawRoom.hotspots) ? rawRoom.hotspots : [],
  };
}

function renderWorldAndLightingViewport(
  ctx: CanvasRenderingContext2D,
  state: RenderFrameState,
  camX: number,
  camY: number,
  zoom: number,
  skipAllyOverlay = false,
): void {
  const {
    timeSec,
    canvasWidth,
    canvasHeight,
    player,
    aim,
    conePoints = [],
    conePointCount = 0,
    coneOriginX,
    coneOriginY,
    pickups = [],
    crates = [],
    loreCollectibles = [],
    husks = [],
    acidProjectiles = [],
    acidPools = [],
    firePools = [],
    thrownProjectiles = [],
    beamTraces = [],
    bossRuntime,
    particles = [],
    inspectedIds = EMPTY_STRING_SET,
    ownedKeyItems = EMPTY_KEY_ITEM_SET,
    lockerUnlocked,
    statueSolved,
    generatorPowered,
    synthesizerUsed,
    vinesCleared,
    aegisOverrideComplete,
    zappingClaims,
    claimedZappingLockers = EMPTY_ZAPPING_SET,
    nearestPrompt,
    assets = EMPTY_ASSETS,
    difficulty = 'standard',
    playerAcousticDb = 18,
    ngPlusActive = false,
    ngPlusEscalationActive = false,
    sector00Unlocked = false,
    aegis00Unlocked = false,
    ballisticDummies = [],
    rollingDps = 0,
    lastShotDamage = 0,
  } = state;
  const gfx = getActiveGraphicsProfile();
  const room = getSafeRenderRoom(state.room);
  const safeObstacles = room.obstacles ?? [];
  const safeDoors = room.doors ?? [];
  const safeLights = room.lights ?? [];
  const safeBloodTrails = room.bloodTrails ?? [];
  const safeHotspots = room.hotspots ?? [];
  const safeActivatedRelays = Array.isArray(state.activatedRelays)
    ? state.activatedRelays
    : state.activatedRelays instanceof Set
      ? Array.from(state.activatedRelays)
      : [];
  const unlockedDoorSet =
    state.unlockedDoorIds instanceof Set
      ? state.unlockedDoorIds
      : Array.isArray(state.unlockedDoorIds)
        ? new Set(state.unlockedDoorIds)
        : null;

  const hpRatio =
    player.maxHp > 0 ? Math.max(0, Math.min(1, player.hp / player.maxHp)) : 1;

  const battery = player.flashlightBattery ?? 100;
  const isPlayerDeadOrDying = Boolean(player.isDying || player.hp <= 0);
  const fState: FlashlightOperationalState =
    isPlayerDeadOrDying && !state.defeatState?.detachedFlashlight?.active
      ? 'OFF'
      : (player.flashlightState ??
        (!player.flashlightOn
          ? 'OFF'
          : battery <= 0
            ? 'EMERGENCY_RED'
            : battery <= 35
              ? 'LOW_FLICKER'
              : 'HIGH_OUTPUT'));
  const fIntensity = player.flashlightIntensity ?? 1.0;
  const lensCracked = Boolean(player.flashlightLensCracked);
  const tierOptics = getTacticalLoadoutTier(
    player.outfitId ?? 'standard_issue',
    player.operativeId,
  );
  const clarityMult = player.tacLightClarityMult ?? 1.0;
  const clarityRangeMult =
    (1 + (clarityMult - 1) * 0.5) * tierOptics.flashlightRangeMult;
  const clarityAngleMult =
    (1 + (clarityMult - 1) * 0.35) * tierOptics.flashlightSpreadMult;

  const isElenaOperative = player.operativeId === 'elena';
  const lighterFlicker = isElenaOperative
    ? 1 +
      Math.sin(timeSec * 9.5) * 0.035 +
      Math.sin(timeSec * 23.0) * 0.02
    : 1;
  const elenaLightMult = tierOptics.lightRadiusMult ?? 1.0;
  const elenaBaseRange = 265 * elenaLightMult;
  const elenaEffectiveRange =
    fState === 'LOW_FLICKER'
      ? elenaBaseRange * 0.8 * lighterFlicker
      : fState === 'EMERGENCY_RED'
        ? 98 * lighterFlicker
        : elenaBaseRange * lighterFlicker;

  const baseRange = getConfig('flashlightRange') * clarityRangeMult;
  const baseHalfAngle = getConfig('flashlightConeHalfAngle') * clarityAngleMult;
  const effectiveRange = isElenaOperative
    ? elenaEffectiveRange
    : fState === 'LOW_FLICKER'
      ? baseRange * 0.78
      : fState === 'EMERGENCY_RED'
        ? 98
        : baseRange;
  const effectiveHalfAngle = isElenaOperative
    ? Math.PI
    : fState === 'LOW_FLICKER'
      ? baseHalfAngle * 0.78
      : baseHalfAngle;

  const activeBeamHex =
    fState === 'EMERGENCY_RED'
      ? '#D90429'
      : fState === 'LOW_FLICKER'
        ? '#E09F3E'
        : isElenaOperative
          ? (tierOptics.flameColor ?? tierOptics.flashlightGlowHex)
          : tierOptics.flashlightGlowHex;

  const viewW = canvasWidth / zoom;
  const viewH = canvasHeight / zoom;

  const defeat = state.defeatState?.active ? state.defeatState : null;
  const crawlerPitchBlackRatio =
    defeat && defeat.hazardSource === 'BLIND_CRAWLER'
      ? clamp((defeat.timerSec - 0.72) / 0.75, 0, 1)
      : 0;

  const blackoutActive = isCorridorBlackoutActive(room.id, difficulty);
  const effectiveLights =
    blackoutActive || crawlerPitchBlackRatio > 0.75 ? [] : safeLights;
  const baseDarkness = blackoutActive ? 0.985 : room.ambientDarkness;
  const effectiveAmbientDarkness =
    crawlerPitchBlackRatio > 0
      ? baseDarkness + (0.992 - baseDarkness) * crawlerPitchBlackRatio
      : baseDarkness;
  const wardenCollarStunSec = DIFFICULTY_SPECS[difficulty].wardenCollarStunSec;

  const vpX = camX + viewW * 0.5;
  const vpY =
    state.activeCutsceneId && state.cutsceneShotFormat === 6
      ? camY + viewH * 0.34
      : camY + viewH * 0.5 + 24;

  const isDev87 = room.id === 'dev_87';
  const reticleWorldX =
    aim.showReticle && Number.isFinite(aim.reticleCanvasX)
      ? camX + aim.reticleCanvasX / Math.max(0.1, zoom)
      : player.x + Math.cos(player.angle) * 120;
  const reticleWorldY =
    aim.showReticle && Number.isFinite(aim.reticleCanvasY)
      ? camY + aim.reticleCanvasY / Math.max(0.1, zoom)
      : player.y + Math.sin(player.angle) * 120;
  const centerAimAngle = Math.atan2(
    reticleWorldY - player.y,
    reticleWorldX - player.x,
  );
  const coneBeamAngle = aim.shotAngle ?? player.angle;
  const opFacingKey = isElenaOperative ? 'elena' : 'vance';
  const prevFacingRight = operativeDeadzoneFacing[opFacingKey] ?? true;
  const stabilizedFacingRight = resolveOperativeFacingWithDeadzone(
    centerAimAngle,
    prevFacingRight,
  );
  operativeDeadzoneFacing[opFacingKey] = stabilizedFacingRight;
  const aimPitchPose: OperativeAimPitchPose = resolveOperativeAimPitch(
    coneBeamAngle,
    stabilizedFacingRight,
  );
  const vanceOptics: VanceMuzzleAndShoulderWorld | null =
    !isDev87
      ? resolveVanceMuzzleAndShoulderWorld(
          player.x,
          player.y,
          coneBeamAngle,
          stabilizedFacingRight,
          player.playerAction,
          player.equippedWeapon,
          timeSec,
          {
            operativeId: player.operativeId,
            isDying: Boolean(player.isDying || player.hp <= 0),
            hp: player.hp,
            isStealthActive: Boolean(player.isStealthActive),
            isSprinting: Boolean(player.isSprinting),
            recoilTimer: player.recoilTimer ?? 0,
            isReloading: player.reloadTimer > 0,
            isFocusing: Boolean(player.isFocusing),
            bioScannerActive: Boolean(player.bioScannerActive),
            flashlightOn: player.flashlightOn,
          },
        )
      : null;
  const isDetachedFlashlight = Boolean(defeat?.detachedFlashlight?.active);

  const sprintLightBobY = getSprintLightRigBobOffsetY(
    player.playerAction,
    timeSec,
  );
  const effectiveConeOriginX =
    vanceOptics && !isDetachedFlashlight ? vanceOptics.shoulderX : coneOriginX;
  const effectiveConeOriginY =
    vanceOptics && !isDetachedFlashlight
      ? vanceOptics.shoulderY
      : coneOriginY + sprintLightBobY;
  const effectiveLaserOriginX = vanceOptics
    ? vanceOptics.laserStartX
    : aim.laserOriginX;
  const effectiveLaserOriginY = vanceOptics
    ? vanceOptics.laserStartY
    : aim.laserOriginY + sprintLightBobY;

  let primaryLightX = effectiveConeOriginX;
  let primaryLightY = effectiveConeOriginY;
  if (fState === 'OFF' && effectiveLights.length > 0) {
    let bestD = Infinity;
    for (let i = 0; i < effectiveLights.length; i++) {
      const d = Math.hypot(
        effectiveLights[i].x - player.x,
        effectiveLights[i].y - player.y,
      );
      if (d < bestD) {
        bestD = d;
        primaryLightX = effectiveLights[i].x;
        primaryLightY = effectiveLights[i].y;
      }
    }
  } else if (fState !== 'OFF') {
    if (isElenaOperative) {
      primaryLightX = effectiveConeOriginX;
      primaryLightY = effectiveConeOriginY;
    } else {
      primaryLightX = effectiveConeOriginX - Math.cos(player.angle) * 14;
      primaryLightY = effectiveConeOriginY - Math.sin(player.angle) * 14;
    }
  }

  const lightQuery: SceneLightQuery = {
    flashlightState: fState,
    flashlightOriginX: effectiveConeOriginX,
    flashlightOriginY: effectiveConeOriginY,
    flashlightAngle: coneBeamAngle,
    flashlightHalfAngle: effectiveHalfAngle,
    flashlightRange: effectiveRange,
    flashlightIntensity: fIntensity,
    lights: effectiveLights,
    timeSec,
    frustum: {
      camX,
      camY,
      viewW: canvasWidth,
      viewH: canvasHeight,
      zoom,
    },
  };

  ctx.save();
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);

  // Expand room render clip bounds outward by +128px on all 4 sides so tall 2.5D standee heads,
  // boss silhouettes, and shoulder raycast flashlight cones NEVER slice off near room edges!
  ctx.beginPath();
  ctx.rect(
    -ROOM_RENDER_CLIP_PAD,
    -ROOM_RENDER_CLIP_PAD,
    room.width + ROOM_RENDER_CLIP_PAD * 2,
    room.height + ROOM_RENDER_CLIP_PAD * 2,
  );
  ctx.clip();

  const dev87BeatInfo = isDev87
    ? protocol1987Audio.isPlaying()
      ? protocol1987Audio.getBeatInfo()
      : {
          songTime: timeSec,
          beatIndex: Math.floor(timeSec / PROTOCOL_1987_BEAT_SEC),
          beatPhase: (timeSec / PROTOCOL_1987_BEAT_SEC) % 1,
          barIndex: Math.floor(timeSec / (PROTOCOL_1987_BEAT_SEC * 4)),
        }
    : null;
  const dev87Section = dev87BeatInfo
    ? getSectionForBeat(dev87BeatInfo.beatIndex)
    : null;
  const dev87DjState =
    dev87BeatInfo && dev87Section
      ? computeDev87DjBoothState(
          dev87BeatInfo.beatIndex,
          dev87BeatInfo.beatPhase,
          dev87BeatInfo.songTime,
          dev87Section.id,
        )
      : null;

  if (isDev87 && dev87BeatInfo && dev87Section && dev87DjState) {
    // LAYER 1 (Background & Architecture): Warm Retro Synthwave Lounge (#12162C / #1A1735)
    ctx.fillStyle = '#12162C';
    ctx.fillRect(0, 0, room.width, room.height);
    ctx.fillStyle = '#1A1735';
    ctx.fillRect(24, 62, room.width - 48, room.height - 86);

    // Warm lounge wall molding & perimeter trim
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.34)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, room.width - 48, room.height - 48);

    ctx.strokeStyle = 'rgba(167, 139, 250, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = 24; gx <= room.width - 24; gx += 64) {
      ctx.moveTo(gx, 62);
      ctx.lineTo(gx, room.height - 24);
    }
    for (let gy = 62; gy <= room.height - 24; gy += 64) {
      ctx.moveTo(24, gy);
      ctx.lineTo(room.width - 24, gy);
    }
    ctx.stroke();

    // Faint canopy wall reflections high above VIP performers (y: 28..60 — zero face overlap)
    const muted = Boolean(state.dev87AudioMuted);
    if (!muted) {
      const reflColors = ['#22D3EE', '#EC4899', '#FACC15', '#A78BFA'];
      ctx.save();
      for (let i = 0; i < 14; i++) {
        const sideRight = i >= 7;
        const localIdx = i % 7;
        const rx =
          (sideRight ? 680 : 385) +
          ((localIdx * 24 + Math.sin(dev87BeatInfo.songTime * 1.4 + i) * 14 + 140) %
            135);
        const ry = 30 + ((localIdx * 9 + Math.cos(dev87BeatInfo.songTime * 1.9 + i) * 5) % 28);
        ctx.globalAlpha = 0.24 + 0.18 * Math.sin(dev87BeatInfo.songTime * 5 + i);
        ctx.fillStyle = reflColors[i % reflColors.length];
        ctx.fillRect(Math.round(rx), Math.round(ry), 4, 3);
      }
      ctx.restore();
    }

    // Crisp top header banner at y = 10 (cleanly separated from disco ball & VIP labels)
    const activeTrackInfo = protocol1987Audio.getCurrentTrackInfo();
    ctx.save();
    ctx.font = "bold 10px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(12, 16, 36, 0.94)';
    ctx.strokeStyle = activeTrackInfo.accentColor;
    ctx.lineWidth = 1.5;
    ctx.fillRect(350, 2, 500, 17);
    ctx.strokeRect(350, 2, 500, 17);
    ctx.fillStyle = '#FEF08A';
    ctx.fillText(
      `SECTOR-87 DISCO STAGE • ${activeTrackInfo.shortLabel} • ${dev87Section.label} • ${activeTrackInfo.bpm} BPM`,
      600,
      10.5,
    );
    ctx.restore();

    // Ceiling disco ball positioned cleanly at top-center (x: 600, y: 36, r = 16)
    const ballX = 600;
    const ballY = 36;
    const ballR = 16;
    ctx.save();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ballX, 19);
    ctx.lineTo(ballX, ballY - ballR);
    ctx.stroke();

    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(ballX, ballY, ballR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.arc(ballX, ballY, ballR - 1, 0, Math.PI * 2);
    ctx.clip();
    const spinPx = (dev87BeatInfo.songTime * 24) % 8;
    for (let ry = ballY - ballR; ry < ballY + ballR; ry += 4) {
      const rowIdx = Math.floor((ry - (ballY - ballR)) / 4);
      for (let rx = ballX - ballR - 8; rx < ballX + ballR + 8; rx += 4) {
        const colIdx = Math.floor((rx - (ballX - ballR)) / 4);
        const facetX = rx + spinPx;
        if (Math.hypot(facetX + 2 - ballX, ry + 2 - ballY) > ballR + 2) continue;
        const sparkle = (rowIdx * 3 + colIdx * 7) % 9;
        ctx.fillStyle =
          sparkle === 0
            ? '#FFFFFF'
            : sparkle === 1
              ? '#22D3EE'
              : sparkle === 2
                ? '#EC4899'
                : sparkle === 3
                  ? '#FEF08A'
                  : (rowIdx + colIdx) % 2 === 0
                    ? '#CBD5E1'
                    : '#64748B';
        ctx.fillRect(Math.round(facetX), Math.round(ry), 3, 3);
      }
    }
    ctx.restore();
    ctx.restore();

    // Open Raised VIP Lounge Balcony (x: 375..825, y: 68..164) — Sleek Stepped Riser + Warm Rim Light
    const vipX = Math.min(375, DEV_87_VIP_BALCONY_BOUNDS.x);
    const vipY = 68;
    const vipW = 450;
    const vipH = 96;
    ctx.save();
    ctx.fillStyle = '#221C42';
    ctx.fillRect(vipX, vipY, vipW, vipH);
    ctx.fillStyle = '#181434';
    ctx.fillRect(vipX, vipY + vipH - 10, vipW, 10);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
    ctx.lineWidth = 2;
    ctx.strokeRect(vipX, vipY, vipW, vipH);
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(vipX + 4, vipY + vipH - 10);
    ctx.lineTo(vipX + vipW - 4, vipY + vipH - 10);
    ctx.stroke();

    // Flanking Bass-Pumping Speakers cleanly at outer balcony edges (382..424 & 776..818)
    const speakerPulse = muted ? 1 : dev87DjState.speakerPulse;
    const drawBalconySpeaker = (sx: number, sy: number, accent: string) => {
      const sw = 40;
      const sh = 74;
      ctx.save();
      ctx.fillStyle = '#090E1C';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.8;
      ctx.fillRect(sx, sy, sw, sh);
      ctx.strokeRect(sx, sy, sw, sh);
      ctx.fillStyle = accent;
      ctx.fillRect(sx + 2, sy + 2, sw - 4, 3);

      const twCx = sx + sw * 0.5;
      const twCy = sy + 19;
      ctx.fillStyle = '#05070A';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(twCx, twCy, Math.max(3, 7 * speakerPulse), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const subCy = sy + 50;
      const subR = Math.max(6, 13 * speakerPulse);
      ctx.fillStyle = '#05070A';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(twCx, subCy, subR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = speakerPulse > 1.04 ? '#FEF08A' : accent;
      ctx.beginPath();
      ctx.arc(twCx, subCy, Math.max(2, 4 * speakerPulse), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawBalconySpeaker(384, 78, '#22D3EE');
    drawBalconySpeaker(776, 78, '#EC4899');

    // Compact waist-low mini-decks strictly beside performers (left: 432..498, right: 702..768)
    const ttAngle = muted ? 0 : dev87DjState.turntableAngle;
    const faderLvls = dev87DjState.faderLevels;
    const drawSideMiniDeck = (
      dx: number,
      dy: number,
      dw: number,
      dh: number,
      accent: string,
      deckTag: string,
    ) => {
      ctx.save();
      ctx.fillStyle = '#0C1224';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(dx, dy, dw, dh, 4);
      ctx.fill();
      ctx.stroke();

      // Spinning turntable platter
      const tx = dx + 22;
      const ty = dy + dh * 0.5;
      ctx.fillStyle = '#05070A';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(tx, ty, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(ttAngle);
      ctx.fillStyle = accent;
      ctx.fillRect(3, -1.2, 9, 2.4);
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Mini LED faders
      for (let f = 0; f < 2; f++) {
        const fx = dx + 45 + f * 12;
        const fyTop = dy + 7;
        const trackH = dh - 14;
        const lvl = clamp(faderLvls[f] ?? 0.5, 0.1, 1);
        const ky = fyTop + trackH * (1 - lvl);
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(fx - 1, fyTop, 2, trackH);
        ctx.fillStyle = accent;
        ctx.fillRect(fx - 1, ky, 2, fyTop + trackH - ky);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(fx - 3.5, ky - 1.5, 7, 3);
      }

      ctx.fillStyle = accent;
      ctx.font = "bold 6.5px 'JetBrains Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(deckTag, dx + dw * 0.5, dy - 4);
      ctx.restore();
    };
    drawSideMiniDeck(
      DEV_87_LEFT_DECK_BOUNDS.x,
      DEV_87_LEFT_DECK_BOUNDS.y,
      66,
      DEV_87_LEFT_DECK_BOUNDS.h,
      '#22D3EE',
      'DECK A',
    );
    drawSideMiniDeck(
      DEV_87_RIGHT_DECK_BOUNDS.x + 2,
      DEV_87_RIGHT_DECK_BOUNDS.y,
      66,
      DEV_87_RIGHT_DECK_BOUNDS.h,
      '#EC4899',
      'DECK B',
    );
    ctx.restore();

    // Live 16-Bar Wall Equalizers flanking the VIP Balcony (x: 150..340 & x: 860..1050)
    const eqArr = state.dev87EqBars ?? DEV87_EQ_BARS_FALLBACK;
    protocol1987Audio.getEqualizerBars(eqArr, 16);
    const drawWallEqBank = (bx: number, by: number, bw: number, bh: number) => {
      ctx.save();
      ctx.fillStyle = 'rgba(11, 15, 34, 0.9)';
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 1.6;
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx, by, bw, bh);

      const barCount = 16;
      const barGap = 2.5;
      const colW = (bw - 12 - barGap * (barCount - 1)) / barCount;
      const maxBarH = bh - 14;
      const segs = 8;
      const segH = (maxBarH - (segs - 1) * 1.5) / segs;

      for (let i = 0; i < barCount; i++) {
        const lvl = muted
          ? 0.15
          : clamp(eqArr[i] ?? 0.2, 0.15, 1.0);
        const litSegs = Math.max(1, Math.round(lvl * segs));
        const x0 = bx + 6 + i * (colW + barGap);
        for (let sg = 0; sg < segs; sg++) {
          const y0 = by + bh - 7 - (sg + 1) * segH - sg * 1.5;
          if (sg < litSegs) {
            ctx.fillStyle =
              sg >= 6
                ? '#FACC15'
                : sg >= 4
                  ? '#EC4899'
                  : '#22D3EE';
          } else {
            ctx.fillStyle = 'rgba(30, 41, 59, 0.55)';
          }
          ctx.fillRect(x0, y0, colW, segH);
        }
      }
      ctx.restore();
    };
    drawWallEqBank(150, 38, 190, 68);
    drawWallEqBank(860, 38, 190, 68);

    // Outer Corner Speaker Towers matching obstacle bounds (130, 110, 64, 64) & (1006, 110, 64, 64)
    const drawCornerTower = (tx: number, ty: number, accent: string) => {
      ctx.save();
      ctx.fillStyle = '#0B1022';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.8;
      ctx.fillRect(tx, ty, 64, 64);
      ctx.strokeRect(tx, ty, 64, 64);
      ctx.fillStyle = '#05070A';
      ctx.beginPath();
      ctx.arc(tx + 32, ty + 32, Math.max(8, 18 * speakerPulse), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = speakerPulse > 1.04 ? '#FEF08A' : accent;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(tx + 32, ty + 32, Math.max(3, 6 * speakerPulse), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawCornerTower(130, 110, '#22D3EE');
    drawCornerTower(1006, 110, '#EC4899');

    // Cozy Left Bar & Velvet Lounge Booths (`x: 34..122, y: 235..545`)
    ctx.save();
    const barX = Math.min(34, DEV_87_LEFT_BAR_BOUNDS.x);
    const barY = 235;
    const barW = 88;
    const barH = 310;
    ctx.fillStyle = '#2B1330';
    ctx.strokeStyle = '#EC4899';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 8);
    ctx.fill();
    ctx.stroke();

    // Warm mahogany bar rail + cocktail glasses + stools
    ctx.fillStyle = '#4C1D3D';
    ctx.fillRect(barX + 10, barY + 12, 22, barH - 24);
    ctx.fillStyle = '#6B2D5C';
    ctx.fillRect(barX + barW - 22, barY + 8, 16, barH - 16);
    for (let s = 0; s < 5; s++) {
      const sy = barY + 34 + s * 60;
      // Glowing bar stool outside counter
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(barX + barW + 14, sy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glowing cocktail glass on bar top
      ctx.fillStyle = s % 2 === 0 ? '#22D3EE' : '#FACC15';
      ctx.beginPath();
      ctx.arc(barX + barW - 14, sy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Neon Cocktail Wall Sign (`BAR • 1987`) along outer West Wall
    ctx.fillStyle = 'rgba(15, 10, 30, 0.92)';
    ctx.strokeStyle = '#EC4899';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(34, 196, 94, 24, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.font = "bold 9px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BAR • 1987', 81, 208);

    // Cozy Right Velvet Lounge Booths (`x: 1078..1166, y: 235..545`)
    const rbX = 1078;
    const rbY = 235;
    const rbW = Math.max(88, DEV_87_RIGHT_LOUNGE_BOUNDS.w);
    const rbH = 310;
    ctx.fillStyle = '#23163D';
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(rbX, rbY, rbW, rbH, 8);
    ctx.fill();
    ctx.stroke();

    for (let b = 0; b < 3; b++) {
      const by = rbY + 18 + b * 96;
      // U-shaped velvet booth sofa
      ctx.fillStyle = '#581C4C';
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(rbX + 12, by, rbW - 20, 74, 6);
      ctx.fill();
      ctx.stroke();
      // Booth cocktail table with cyan/amber coaster glow
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 1.4;
      ctx.fillRect(rbX + 16, by + 22, 34, 30);
      ctx.strokeRect(rbX + 16, by + 22, 34, 30);
      ctx.fillStyle = b % 2 === 0 ? '#22D3EE' : '#F59E0B';
      ctx.beginPath();
      ctx.arc(rbX + 28, by + 37, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Neon Synthwave Wall Sign (`SYNTHWAVE LOUNGE`) along outer East Wall
    ctx.fillStyle = 'rgba(12, 18, 36, 0.92)';
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(1054, 196, 118, 24, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#22D3EE';
    ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
    ctx.fillText('SYNTHWAVE LOUNGE', 1113, 208);
    ctx.restore();

    // Animated 12x6 Checkered Neon Dance Floor synced cleanly to 118 BPM HSL waves
    const df = DEV_87_DANCE_FLOOR_BOUNDS;
    const cols = 12;
    const rows = 6;
    const tileW = df.w / cols;
    const tileH = df.h / rows;
    const songPhase = dev87BeatInfo.beatIndex + dev87BeatInfo.beatPhase;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isEven = (r + c) % 2 === 0;
        const tx = df.x + c * tileW;
        const ty = df.y + r * tileH;
        const wave =
          0.5 +
          0.5 *
            Math.sin(
              songPhase * 0.85 + c * 0.52 + r * 0.68 + (isEven ? 0 : Math.PI * 0.5),
            );
        const baseHue = isEven
          ? 188 + wave * 134
          : 270 + Math.sin(songPhase * 0.6 + r * 0.9 + c * 0.35) * 48;
        const hue = ((baseHue % 360) + 360) % 360;
        const alpha = (isEven ? 0.24 : 0.18) + wave * 0.22;
        ctx.fillStyle = `hsla(${Math.round(hue)}, 86%, 54%, ${alpha.toFixed(3)})`;
        ctx.fillRect(tx + 2, ty + 2, tileW - 4, tileH - 4);
        ctx.strokeStyle = `hsla(${Math.round(hue)}, 92%, 68%, ${(0.28 + wave * 0.32).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(tx + 2, ty + 2, tileW - 4, tileH - 4);
      }
    }

    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 2.6;
    ctx.strokeRect(df.x, df.y, df.w, df.h);
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(df.x - 4, df.y - 4, df.w + 8, df.h + 8);

    // South Return Doorway Banner
    ctx.save();
    ctx.fillStyle = 'rgba(11, 15, 34, 0.92)';
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 1.5;
    ctx.fillRect(528, 690, 144, 20);
    ctx.strokeRect(528, 690, 144, 20);
    ctx.fillStyle = '#22D3EE';
    ctx.font = "bold 9.5px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('v DEV-01 • HUB', 600, 700);
    ctx.restore();
  }

  const activeObstacles: RectObstacle[] = renderActiveObstaclesScratch;
  activeObstacles.length = 0;
  for (let i = 0; i < safeObstacles.length; i++) {
    const obs = safeObstacles[i];
    if (!obs) continue;
    if (obs.id === 'b2t_reactor_vines' && vinesCleared) continue;
    if (obs.id === 'b207_bridge_gap' && state.b207BridgeLowered) continue;
    if (obs.id === 'dev_sector87_blast_door' && state.sector87Unlocked) continue;
    activeObstacles.push(obs);
  }

  const obsFlags: ObstacleRenderStateFlags = {
    statueSolved,
    socketedEmblems: state.socketedEmblems,
    generatorPowered,
    synthesizerUsed,
    aegisOverrideComplete,
    lockerUnlocked,
    vinePodWithered: state.vinePodWithered,
    pharmacyVaultOpened: state.pharmacyVaultOpened,
    hasCryoKeycard: ownedKeyItems.has('cryo_keycard'),
    b207BridgeLowered: state.b207BridgeLowered,
    b1WaterDrained: state.b1WaterDrained,
    operativeId: player.operativeId,
    liftRecallTimer: state.liftRecallTimer,
    zappingClaims,
    claimedZappingLockers,
    nearestPrompt,
    assets,
  };

  const extBp = room.id.startsWith('ext_')
    ? getExtractionArenaBlueprint(room.id)
    : null;
  const isExtractionBlueprintRoom = extBp != null;
  const waveBgKey = isExtractionBlueprintRoom
    ? getExtractionWaveBackgroundKey(
        state.extractionWave ?? state.extractionState?.wave ?? 1,
      )
    : null;
  const waveBgImg = waveBgKey
    ? (getCachedImg(waveBgKey, assets) ??
        getCachedImg(ASSET_URLS[waveBgKey], assets))
    : null;
  const usePreRenderedExtWaveBg = Boolean(
    isExtractionBlueprintRoom &&
      waveBgImg &&
      waveBgImg.complete &&
      waveBgImg.naturalWidth > 0 &&
      waveBgImg.naturalHeight > 0,
  );

  const frustumBounds: WorldRectFrustumBounds = {
    minX: camX - 120,
    minY: camY - 120,
    maxX: camX + viewW + 120,
    maxY: camY + viewH + 120,
  };

  let usedStaticLayerCache = false;
  if (!isDev87 && !usePreRenderedExtWaveBg && typeof document !== 'undefined') {
    const extArenaId = extBp ? extBp.id : '';
    let doorsLockMask = 0;
    for (let i = 0; i < safeDoors.length; i++) {
      const door = safeDoors[i];
      if (!door) continue;
      const unlocked =
        Boolean(unlockedDoorSet?.has(door.id)) ||
        isDoorUnlockedForPlayer(door, {
          operativeId: player.operativeId,
          ownedKeyItems,
          statueSolved,
          generatorPowered,
          vinesCleared,
          aegisOverrideComplete,
          guardShutterOpen: state.guardShutterOpen,
          f111ShortcutOpen: state.f111ShortcutOpen,
          b106ShortcutOpen: state.b106ShortcutOpen,
          b114ShortcutOpen: state.b114ShortcutOpen,
          b202LadderOpen: state.b202LadderOpen,
          b210BulkheadUnlocked: state.b210BulkheadUnlocked,
          sector87Unlocked: state.sector87Unlocked,
        });
      if (unlocked) {
        doorsLockMask |= 1 << (i % 30);
      }
    }
    const floorTextureReadyCount = countReadyStaticTextures(assets);
    const cacheKey = `${room.id}|${room.width}x${room.height}|${extArenaId}|${activeObstacles.length}|${doorsLockMask}|tex:${floorTextureReadyCount}|dr:${state.b1WaterDrained ? 1 : 0}|blk:${blackoutActive ? 1 : 0}|ag:${aegisOverrideComplete ? 1 : 0}|vf:${gfx.enableVignetteFractures ? 1 : 0}|sq:${gfx.shadowQuality === 'simple' ? 0 : 1}`;

    let staticEntry = staticArenaLayerCache.get(cacheKey);
    if (!staticEntry) {
      let reusableEntry: StaticArenaLayerEntry | undefined;
      if (staticArenaLayerCache.size >= MAX_STATIC_ARENA_CACHE_SLOTS) {
        let oldestKey: string | null = null;
        let oldestUsed = Infinity;
        staticArenaLayerCache.forEach((entry, key) => {
          if (entry.lastUsed < oldestUsed) {
            oldestUsed = entry.lastUsed;
            oldestKey = key;
          }
        });
        if (oldestKey !== null) {
          reusableEntry = staticArenaLayerCache.get(oldestKey);
          staticArenaLayerCache.delete(oldestKey);
        }
      }
      const bakeCanvas =
        reusableEntry?.canvas ?? document.createElement('canvas');
      if (bakeCanvas.width !== room.width || bakeCanvas.height !== room.height) {
        bakeCanvas.width = room.width;
        bakeCanvas.height = room.height;
      }
      const bakeCtx =
        bakeCanvas === reusableEntry?.canvas
          ? reusableEntry.ctx
          : bakeCanvas.getContext('2d');

      if (bakeCtx) {
        const staticVpX = room.width * 0.5;
        const staticVpY = room.height * 0.5;
        const staticLightQuery: SceneLightQuery = {
          flashlightState: 'OFF',
          flashlightOriginX: staticVpX,
          flashlightOriginY: staticVpY,
          flashlightAngle: 0,
          flashlightHalfAngle: 0.52,
          flashlightRange: 520,
          flashlightIntensity: 0,
          lights: effectiveLights,
          timeSec: 0,
          frustum: undefined,
        };
        const staticObsFlags: ObstacleRenderStateFlags = {
          ...obsFlags,
          nearestPrompt: null,
        };

        bakeCtx.setTransform(1, 0, 0, 1, 0, 0);
        bakeCtx.clearRect(0, 0, room.width, room.height);
        if (!usePreRenderedExtWaveBg) {
          bakeCtx.fillStyle =
            room.floorTint ?? (room.isSafeRoom ? '#141C24' : THEME.slateDark);
          bakeCtx.fillRect(0, 0, room.width, room.height);

          const drewFloorBg = drawFloorBackdrop25D(bakeCtx, room, assets, {
            staticOnly: true,
          });
          const tileSize = 64;
          bakeCtx.strokeStyle = room.isSafeRoom
            ? drewFloorBg
              ? 'rgba(46, 196, 182, 0.035)'
              : 'rgba(46, 196, 182, 0.07)'
            : drewFloorBg
              ? 'rgba(148, 163, 184, 0.03)'
              : 'rgba(148, 163, 184, 0.055)';
          bakeCtx.lineWidth = 1;
          bakeCtx.beginPath();
          for (let gx = 0; gx <= room.width; gx += tileSize) {
            bakeCtx.moveTo(gx, 0);
            bakeCtx.lineTo(gx, room.height);
          }
          for (let gy = 0; gy <= room.height; gy += tileSize) {
            bakeCtx.moveTo(0, gy);
            bakeCtx.lineTo(room.width, gy);
          }
          bakeCtx.stroke();

          drawMultiLayeredFloorDepth(
            bakeCtx,
            room,
            staticVpX,
            staticVpY,
            staticLightQuery,
            aegisOverrideComplete,
            assets,
            difficulty,
            playerAcousticDb,
            Boolean(state.b1WaterDrained),
            player.operativeId,
            {staticOnly: true},
          );

          if (extBp && extBp.waterZones.length > 0) {
            drawExtractionWaterZones25D(bakeCtx, extBp.waterZones, 0, {
              staticOnly: true,
            });
          }

          // Static floor blood trails
          for (let i = 0; i < safeBloodTrails.length; i++) {
            const tr = safeBloodTrails[i];
            if (!tr) continue;
            bakeCtx.save();
            bakeCtx.strokeStyle = 'rgba(138, 12, 30, 0.46)';
            bakeCtx.lineWidth = Math.max(2, tr.width);
            bakeCtx.lineCap = 'round';
            bakeCtx.beginPath();
            bakeCtx.moveTo(tr.x1, tr.y1);
            bakeCtx.lineTo(tr.x2, tr.y2);
            bakeCtx.stroke();
            bakeCtx.restore();
          }
        }

        // Static floor-level obstacles (bypassed when pre-rendered Extraction wave backdrop is active)
        const staticSolidIndices: number[] = [];
        for (let i = 0; i < activeObstacles.length; i++) {
          const obs = activeObstacles[i];
          if (isFloorLevelObstacle(obs)) {
            if (
              !usePreRenderedExtWaveBg &&
              (isStaticBakedObstacle(obs) || obs.kind === 'water_puddle')
            ) {
              drawExtrudedObstacle25D(
                bakeCtx,
                obs,
                i,
                room,
                staticVpX,
                staticVpY,
                staticLightQuery,
                staticObsFlags,
                {staticOnly: true},
              );
            }
          } else if (isStaticBakedObstacle(obs)) {
            staticSolidIndices.push(i);
          }
        }

        staticSolidIndices.sort((a, b) => {
          const oa = activeObstacles[a];
          const ob = activeObstacles[b];
          return oa.y + oa.h - (ob.y + ob.h) || a - b;
        });

        drawPerimeterBulkheadsBack25D(
          bakeCtx,
          room,
          staticVpX,
          staticVpY,
          staticLightQuery,
        );

        for (let s = 0; s < staticSolidIndices.length; s++) {
          const idx = staticSolidIndices[s];
          drawExtrudedObstacle25D(
            bakeCtx,
            activeObstacles[idx],
            idx,
            room,
            staticVpX,
            staticVpY,
            staticLightQuery,
            staticObsFlags,
            {staticOnly: true},
          );
        }

        drawPerimeterBulkheadSouth25D(
          bakeCtx,
          room,
          staticVpX,
          staticVpY,
          staticLightQuery,
        );

        if (extBp) {
          drawStaticExtractionArenaDecals(
            bakeCtx,
            extBp,
            room.width,
            room.height,
            usePreRenderedExtWaveBg,
          );
        }

        staticEntry = {
          canvas: bakeCanvas,
          ctx: bakeCtx,
          lastUsed: ++staticArenaCacheTick,
        };
        staticArenaLayerCache.set(cacheKey, staticEntry);
      }
    }

    if (staticEntry) {
      staticEntry.lastUsed = ++staticArenaCacheTick;
      usedStaticLayerCache = true;
      const sx = Math.max(0, Math.floor(camX));
      const sy = Math.max(0, Math.floor(camY));
      const ex = Math.min(room.width, Math.ceil(camX + viewW));
      const ey = Math.min(room.height, Math.ceil(camY + viewH));
      const sw = ex - sx;
      const sh = ey - sy;

      // Single-blit pre-rendered 4:3 wave backdrop sub-rectangle before compositing transparent static cover/walls
      if (usePreRenderedExtWaveBg && waveBgImg && sw > 0 && sh > 0) {
        const scaleX = waveBgImg.naturalWidth / Math.max(1, room.width);
        const scaleY = waveBgImg.naturalHeight / Math.max(1, room.height);
        const imgSx = sx * scaleX;
        const imgSy = sy * scaleY;
        const imgSw = Math.min(waveBgImg.naturalWidth - imgSx, sw * scaleX);
        const imgSh = Math.min(waveBgImg.naturalHeight - imgSy, sh * scaleY);
        if (imgSw > 0 && imgSh > 0) {
          ctx.drawImage(waveBgImg, imgSx, imgSy, imgSw, imgSh, sx, sy, sw, sh);
        }
      }

      if (
        sw > 0 &&
        sh > 0 &&
        staticEntry.canvas.width > 0 &&
        staticEntry.canvas.height > 0
      ) {
        ctx.drawImage(staticEntry.canvas, sx, sy, sw, sh, sx, sy, sw, sh);
      }

      if (!usePreRenderedExtWaveBg) {
        drawMultiLayeredFloorDepth(
          ctx,
          room,
          vpX,
          vpY,
          lightQuery,
          aegisOverrideComplete,
          assets,
          difficulty,
          playerAcousticDb,
          Boolean(state.b1WaterDrained),
          player.operativeId,
          {dynamicOnly: true, frustumBounds},
        );
      }

      if (isDevSandboxRoom(room.id) && DEV_SANDBOX_ROOM_IDS.length > 0) {
        drawDevSandboxFloorOverlay(ctx, room.id, timeSec, player.x, player.y, {
          testDoorUnlocked: state.devTestDoorUnlocked,
          hasRedKeycard: ownedKeyItems.has('keycard_armory'),
          activePadId: state.devActivePadId,
          isMobile: state.isMobile,
          visitedDevWings: state.visitedDevWings,
          activatedRelays: safeActivatedRelays,
          sector87Unlocked: state.sector87Unlocked,
        });
      } else if (room.id === 'training_range') {
        drawTrainingRangeFloorOverlay(
          ctx,
          timeSec,
          player.x,
          player.y,
          state.trainingStepIndex ?? 0,
        );
      }
    }
  }

  if (!isDev87 && !usedStaticLayerCache) {
    // Fallback direct path if offscreen document/2d context is unavailable
    if (usePreRenderedExtWaveBg && waveBgImg) {
      const sx = Math.max(0, Math.floor(camX));
      const sy = Math.max(0, Math.floor(camY));
      const ex = Math.min(room.width, Math.ceil(camX + viewW));
      const ey = Math.min(room.height, Math.ceil(camY + viewH));
      const sw = ex - sx;
      const sh = ey - sy;
      if (sw > 0 && sh > 0) {
        const scaleX = waveBgImg.naturalWidth / Math.max(1, room.width);
        const scaleY = waveBgImg.naturalHeight / Math.max(1, room.height);
        const imgSx = sx * scaleX;
        const imgSy = sy * scaleY;
        const imgSw = Math.min(waveBgImg.naturalWidth - imgSx, sw * scaleX);
        const imgSh = Math.min(waveBgImg.naturalHeight - imgSy, sh * scaleY);
        if (imgSw > 0 && imgSh > 0) {
          ctx.drawImage(waveBgImg, imgSx, imgSy, imgSw, imgSh, sx, sy, sw, sh);
        }
      }
    } else {
      ctx.fillStyle =
        room.floorTint ?? (room.isSafeRoom ? '#141C24' : THEME.slateDark);
      ctx.fillRect(0, 0, room.width, room.height);

      const drewFloorBg = drawFloorBackdrop25D(ctx, room, assets);
      const tileSize = 64;
      ctx.strokeStyle = room.isSafeRoom
        ? drewFloorBg
          ? 'rgba(46, 196, 182, 0.035)'
          : 'rgba(46, 196, 182, 0.07)'
        : drewFloorBg
          ? 'rgba(148, 163, 184, 0.03)'
          : 'rgba(148, 163, 184, 0.055)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = 0; gx <= room.width; gx += tileSize) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, room.height);
      }
      for (let gy = 0; gy <= room.height; gy += tileSize) {
        ctx.moveTo(0, gy);
        ctx.lineTo(room.width, gy);
      }
      ctx.stroke();

      drawMultiLayeredFloorDepth(
        ctx,
        room,
        vpX,
        vpY,
        lightQuery,
        aegisOverrideComplete,
        assets,
        difficulty,
        playerAcousticDb,
        Boolean(state.b1WaterDrained),
        player.operativeId,
        {frustumBounds},
      );
    }

    if (isDevSandboxRoom(room.id) && DEV_SANDBOX_ROOM_IDS.length > 0) {
      drawDevSandboxFloorOverlay(ctx, room.id, timeSec, player.x, player.y, {
        testDoorUnlocked: state.devTestDoorUnlocked,
        hasRedKeycard: ownedKeyItems.has('keycard_armory'),
        activePadId: state.devActivePadId,
        isMobile: state.isMobile,
        visitedDevWings: state.visitedDevWings,
        activatedRelays: safeActivatedRelays,
        sector87Unlocked: state.sector87Unlocked,
      });
    } else if (room.id === 'training_range') {
      drawTrainingRangeFloorOverlay(
        ctx,
        timeSec,
        player.x,
        player.y,
        state.trainingStepIndex ?? 0,
      );
    }
  }

  // 3. Floor Blood Trails (skipped when baked onto staticLayer or using pre-rendered wave BG) & Persistent Grenade Scorch Decals (Frustum-Culled)
  if (!usedStaticLayerCache && !usePreRenderedExtWaveBg) {
    const bloodTrailLimit = Math.min(safeBloodTrails.length, gfx.decalCap);
    for (let i = 0; i < bloodTrailLimit; i++) {
      const tr = safeBloodTrails[i];
      if (!tr) continue;
      const padW = Math.max(2, tr.width);
      const minX = Math.min(tr.x1, tr.x2) - padW;
      const minY = Math.min(tr.y1, tr.y2) - padW;
      const spanW = Math.abs(tr.x2 - tr.x1) + padW * 2;
      const spanH = Math.abs(tr.y2 - tr.y1) + padW * 2;
      if (
        !isRectInViewportFrustum(
          camX,
          camY,
          canvasWidth,
          canvasHeight,
          zoom,
          minX,
          minY,
          spanW,
          spanH,
          120,
        )
      ) {
        continue;
      }
      ctx.save();
      ctx.strokeStyle = 'rgba(138, 12, 30, 0.46)';
      ctx.lineWidth = padW;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tr.x1, tr.y1);
      ctx.lineTo(tr.x2, tr.y2);
      ctx.stroke();
      ctx.restore();
    }
  }

  const acidDecalImg = getCachedImg(ASSET_URLS.decal_acid_bio_pool, assets);
  const scorchDecalImg = getCachedImg(ASSET_URLS.decal_scorch_splatter, assets);
  const acidDecalReady = Boolean(
    acidDecalImg && acidDecalImg.complete && acidDecalImg.naturalWidth > 0,
  );
  const scorchDecalReady = Boolean(
    scorchDecalImg && scorchDecalImg.complete && scorchDecalImg.naturalWidth > 0,
  );

  const roomScorches = state.scorchDecals ?? [];
  let drawnDecals = 0;
  for (let i = roomScorches.length - 1; i >= 0; i--) {
    if (drawnDecals >= gfx.decalCap) break;
    const sc = roomScorches[i];
    if (sc.roomId !== room.id) continue;
    const r = Math.max(10, sc.radius);
    if (
      !isRectInViewportFrustum(
        camX,
        camY,
        canvasWidth,
        canvasHeight,
        zoom,
        sc.x - r,
        sc.y - r,
        r * 2,
        r * 2,
        120,
      )
    ) {
      continue;
    }
    const kind = sc.kind ?? 'scorch';
    ctx.save();

    if (kind === 'bio_ichor') {
      const isAcidIchor = sc.color === '#84CC16' || sc.color === '#A7F432';
      if (isAcidIchor && acidDecalReady && acidDecalImg) {
        const aspect = acidDecalImg.naturalWidth / Math.max(1, acidDecalImg.naturalHeight);
        const dw = r * 1.95;
        const dh = dw / aspect;
        ctx.translate(sc.x, sc.y);
        ctx.rotate(sc.seed);
        ctx.globalAlpha = 0.78;
        ctx.drawImage(acidDecalImg, -dw * 0.5, -dh * 0.5, dw, dh);
      } else if (!isAcidIchor && scorchDecalReady && scorchDecalImg) {
        const aspect = scorchDecalImg.naturalWidth / Math.max(1, scorchDecalImg.naturalHeight);
        const dw = r * 1.75;
        const dh = dw / aspect;
        ctx.translate(sc.x, sc.y);
        ctx.rotate(sc.seed);
        ctx.globalAlpha = 0.72;
        ctx.drawImage(scorchDecalImg, -dw * 0.5, -dh * 0.5, dw, dh);
      } else {
        ctx.save();
        ctx.translate(sc.x, sc.y);
        ctx.rotate(sc.seed);
        ctx.scale(1, 0.68);
        drawCachedGlowStamp(
          ctx,
          isAcidIchor ? 'emerald' : 'bio_ichor',
          0,
          0,
          r,
          isAcidIchor ? 0.58 : 0.72,
        );
        ctx.restore();

        ctx.fillStyle = isAcidIchor
          ? 'rgba(167, 244, 50, 0.42)'
          : 'rgba(153, 8, 30, 0.55)';
        for (let k = 0; k < 5; k++) {
          const a = sc.seed + k * 1.26;
          const d = r * (0.45 + ((k * 23) % 35) / 100);
          ctx.beginPath();
          ctx.arc(
            sc.x + Math.cos(a) * d,
            sc.y + Math.sin(a) * d * 0.68,
            Math.max(1.8, r * 0.14),
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
    } else if (kind === 'frost') {
      ctx.save();
      ctx.translate(sc.x, sc.y);
      ctx.rotate(sc.seed * 0.5);
      ctx.scale(1, 0.72);
      drawCachedGlowStamp(ctx, 'frost', 0, 0, r, 0.44);
      ctx.restore();

      ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      for (let k = 0; k < 6; k++) {
        const a = sc.seed + (k * Math.PI) / 3;
        const len = r * (0.65 + ((k * 19) % 25) / 100);
        ctx.beginPath();
        ctx.moveTo(sc.x, sc.y);
        ctx.lineTo(sc.x + Math.cos(a) * len, sc.y + Math.sin(a) * len * 0.72);
        ctx.stroke();
      }
    } else if (scorchDecalReady && scorchDecalImg) {
      const aspect = scorchDecalImg.naturalWidth / Math.max(1, scorchDecalImg.naturalHeight);
      const dw = r * 2.15;
      const dh = dw / aspect;
      ctx.translate(sc.x, sc.y);
      ctx.rotate(sc.seed);
      ctx.globalAlpha = 0.88;
      ctx.drawImage(scorchDecalImg, -dw * 0.5, -dh * 0.5, dw, dh);
    } else {
      drawCachedGlowStamp(ctx, 'scorch', sc.x, sc.y, r, 0.85);

      ctx.strokeStyle = 'rgba(8, 10, 14, 0.65)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      for (let k = 0; k < 8; k++) {
        const a = sc.seed + (k * Math.PI) / 4 + Math.sin(k * 2.1) * 0.18;
        const len = r * (0.55 + ((k * 37) % 40) / 100);
        ctx.beginPath();
        ctx.moveTo(sc.x + Math.cos(a) * 6, sc.y + Math.sin(a) * 6);
        ctx.lineTo(sc.x + Math.cos(a) * len, sc.y + Math.sin(a) * len);
        ctx.stroke();
      }
    }
    ctx.restore();
    drawnDecals++;
  }

  // 3b. Active Caustic Acid Puddles & Burning Thermite Fire Pools
  for (let i = 0; i < acidPools.length; i++) {
    const pool = acidPools[i];
    if (!pool.active || pool.roomId !== room.id) continue;
    const fade = Math.max(0, Math.min(1, pool.life / pool.maxLife));
    const rad = Math.max(4, pool.radius);
    ctx.save();
    if (acidDecalReady && acidDecalImg) {
      const aspect = acidDecalImg.naturalWidth / Math.max(1, acidDecalImg.naturalHeight);
      const dw = rad * 2.2;
      const dh = dw / aspect;
      ctx.translate(pool.x, pool.y);
      ctx.rotate(i * 1.1);
      ctx.globalAlpha = 0.88 * fade;
      ctx.drawImage(acidDecalImg, -dw * 0.5, -dh * 0.5, dw, dh);
    } else {
      ctx.globalAlpha = 0.76 * fade;
      ctx.fillStyle = 'rgba(132, 204, 22, 0.36)';
      ctx.strokeStyle = '#A7F432';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(pool.x, pool.y, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const bubR = Math.max(1.2, 2.5 + Math.sin(timeSec * 9 + i) * 1.2);
      ctx.fillStyle = '#BEF264';
      ctx.beginPath();
      ctx.arc(
        pool.x + Math.cos(timeSec * 3 + i) * (rad * 0.4),
        pool.y + Math.sin(timeSec * 2.4 + i) * (rad * 0.4),
        bubR,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.restore();
  }

  for (let i = 0; i < firePools.length; i++) {
    const fp = firePools[i];
    if (!fp.active || fp.roomId !== room.id) continue;
    const fade = Math.max(0, Math.min(1, fp.life / fp.maxLife));
    const rad = Math.max(6, fp.radius);
    ctx.save();
    ctx.globalAlpha = 0.8 * fade;
    ctx.fillStyle = 'rgba(251, 146, 60, 0.38)';
    ctx.strokeStyle = '#F97316';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(fp.x, fp.y, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFF3B0';
    ctx.beginPath();
    ctx.arc(
      fp.x + Math.cos(timeSec * 8 + i) * (rad * 0.35),
      fp.y + Math.sin(timeSec * 7 + i) * (rad * 0.35),
      Math.max(2, 5 + Math.sin(timeSec * 14 + i) * 2),
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();
  }

  let drawnParticles = 0;
  for (let i = 0; i < particles.length; i++) {
    if (drawnParticles >= gfx.particleCap) break;
    const p = particles[i];
    if (!p.active || (p.kind !== 'blood_drip' && p.kind !== 'water_ripple')) {
      continue;
    }
    if (p.kind === 'water_ripple' && !gfx.enableWaterRipples) {
      continue;
    }
    const alpha = Math.max(0, Math.min(0.78, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.kind === 'water_ripple') {
      const expand = 1 - p.life / Math.max(0.05, p.maxLife);
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(4, 8 + expand * 34), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#99081E';
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1.5, p.size), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    drawnParticles++;
  }

  // 4. Interactive Doors & Service Lifts
  for (let i = 0; i < safeDoors.length; i++) {
    const d = safeDoors[i];
    if (!d) continue;
    const unlocked =
      Boolean(unlockedDoorSet?.has(d.id)) ||
      isDoorUnlockedForPlayer(d, {
        operativeId: player.operativeId,
        ownedKeyItems,
        statueSolved,
        generatorPowered,
        vinesCleared,
        aegisOverrideComplete,
        guardShutterOpen: state.guardShutterOpen,
        f111ShortcutOpen: state.f111ShortcutOpen,
        b106ShortcutOpen: state.b106ShortcutOpen,
        b114ShortcutOpen: state.b114ShortcutOpen,
        b202LadderOpen: state.b202LadderOpen,
        b210BulkheadUnlocked: state.b210BulkheadUnlocked,
        sector87Unlocked: state.sector87Unlocked,
      });

    let doorStroke: string = THEME.bioHazardAmber;
    if (d.isSafeRoomDoor) doorStroke = THEME.crtTerminalGreen;
    else if (unlocked && d.lockKind && d.lockKind !== 'none')
      doorStroke = '#2EC4B6';
    else if (!unlocked) {
      if (d.lockKind === 'blue_keycard') doorStroke = '#38BDF8';
      else if (d.lockKind === 'mutated_vines') doorStroke = '#84CC16';
      else if (d.lockKind === 'scenario_elena') doorStroke = '#67E8F9';
      else doorStroke = '#D90429';
    }

    ctx.save();
    // Green-tinted safe-zone doorway frame & threshold mat for Safe Room doors
    if (d.isSafeRoomDoor) {
      const safePulse = 0.55 + 0.45 * Math.sin(timeSec * 3.6);
      const cxD = d.x + d.w / 2;
      const cyD = d.y + d.h / 2;
      drawCachedGlowStamp(ctx, 'emerald', cxD, cyD, 74, 0.32 * safePulse);

      ctx.strokeStyle = `rgba(16, 185, 129, ${0.62 + safePulse * 0.3})`;
      ctx.lineWidth = 4.2;
      ctx.strokeRect(d.x - 4, d.y - 4, d.w + 8, d.h + 8);
    }

    ctx.fillStyle = d.isSafeRoomDoor
      ? '#113330'
      : unlocked
        ? '#243142'
        : '#2A141B';
    ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 3.2;
    ctx.strokeRect(d.x, d.y, d.w, d.h);
    ctx.strokeStyle = doorStroke;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(d.x, d.y, d.w, d.h);

    const bx = d.x + d.w / 2;
    const by = d.y + d.h / 2;
    ctx.fillStyle = d.isSafeRoomDoor ? '#10B981' : doorStroke;
    ctx.beginPath();
    ctx.arc(bx, by, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4b. Environmental Arena Traps (Steam Valves, Cryo Vents, Shock Pylons)
  drawArenaTraps25D(ctx, bossRuntime, room.id, timeSec, vpX, vpY);

  // 4b-2. Interactive Room Lure Panels ([E] Maintenance Buzzers / Steam Vent Valves)
  const roomLures = state.lurePanels ?? [];
  for (let i = 0; i < roomLures.length; i++) {
    const lp = roomLures[i];
    if (lp.roomId !== room.id) continue;
    const isArmed = lp.fuseTimer > 0;
    const onCd = !isArmed && lp.cooldownTimer > 0;
    const pulse = 0.55 + 0.45 * Math.sin(timeSec * (isArmed ? 16 : 4));
    ctx.save();
    ctx.translate(lp.x, lp.y);

    // Steel floor mounting plate
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = isArmed
      ? '#67E8F9'
      : onCd
        ? '#475569'
        : '#2EC4B6';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(-16, -14, 32, 28, 4);
    ctx.fill();
    ctx.stroke();

    if (lp.kind === 'steam_valve') {
      ctx.strokeStyle = isArmed ? '#E0F2FE' : onCd ? '#64748B' : '#67E8F9';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.moveTo(-9, 0);
      ctx.lineTo(9, 0);
      ctx.moveTo(0, -9);
      ctx.lineTo(0, 9);
      ctx.stroke();
    } else {
      ctx.fillStyle = isArmed ? '#67E8F9' : onCd ? '#475569' : '#F4A261';
      ctx.beginPath();
      ctx.arc(0, -3, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-8, 6);
      ctx.lineTo(8, 6);
      ctx.moveTo(-8, 9);
      ctx.lineTo(8, 9);
      ctx.stroke();
    }

    if (isArmed) {
      ctx.strokeStyle = `rgba(103, 232, 249, ${pulse})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(
        0,
        0,
        24,
        -Math.PI / 2,
        -Math.PI / 2 + clamp(lp.fuseTimer / 2.5, 0.04, 1) * Math.PI * 2,
      );
      ctx.stroke();
      ctx.fillStyle = '#E0F2FE';
      ctx.font = "bold 9.5px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(`FUSE ${lp.fuseTimer.toFixed(1)}s`, 0, -22);
    } else if (onCd) {
      ctx.fillStyle = '#94A3B8';
      ctx.font = "bold 8.5px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(`WAIT ${Math.ceil(lp.cooldownTimer)}s`, 0, -20);
    } else {
      ctx.fillStyle = `rgba(103, 232, 249, ${pulse})`;
      ctx.beginPath();
      ctx.arc(11, -9, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 4b-2a-ext. Standalone Extraction Arena Floor Elements (Water Channels, Core Zone, Drop Pad, Spawn Gates, Standby Beacon)
  if (extBp) {
    ctx.save();
    // 1. Frustum-Culled Animated B1 Flooded Drainage Channels (`waterZones`)
    if (!usePreRenderedExtWaveBg && extBp.waterZones.length > 0) {
      drawExtractionWaterZones25D(ctx, extBp.waterZones, timeSec, {
        dynamicOnly: usedStaticLayerCache,
        frustumBounds,
      });
    }

    // 2. Fallback static decals when offscreen staticArenaLayerCache could not bake
    if (!usedStaticLayerCache) {
      drawStaticExtractionArenaDecals(
        ctx,
        extBp,
        room.width,
        room.height,
        usePreRenderedExtWaveBg,
      );
    }

    // 3. Lightweight Dynamic Overlays Only:
    //    - Pulsing dashed cyan ring around extractionZone (when !state.extractionFlare?.active)
    if (!state.extractionFlare?.active) {
      const ez = extBp.extractionZone;
      const ezRadius = Math.max(0, ez.radius);
      const ezPulse = 0.5 + 0.5 * Math.sin(timeSec * 2.8);
      ctx.save();
      ctx.translate(ez.x, ez.y);
      ctx.strokeStyle = `rgba(34, 211, 238, ${0.32 + ezPulse * 0.18})`;
      ctx.setLineDash([10, 7]);
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, 0, ezRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    //    - 1 pulsing red LED arc per spawn gate (`gPulse`)
    for (let gIdx = 0; gIdx < extBp.spawnGates.length; gIdx++) {
      const gt = extBp.spawnGates[gIdx];
      const gx =
        gt.edge === 'W' ? 18 : gt.edge === 'E' ? room.width - 18 : gt.x;
      const gy =
        gt.edge === 'N' ? 18 : gt.edge === 'S' ? room.height - 18 : gt.y;
      const gPulse = 0.55 + 0.45 * Math.sin(timeSec * 5.0 + gIdx);

      ctx.fillStyle = `rgba(239, 68, 68, ${0.6 + gPulse * 0.4})`;
      ctx.beginPath();
      ctx.arc(gx, gy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 4b-2a. Protocol: Extraction Interactive Hazards (Single-drawImage PNG sprites + 25s cooldown arc)
  const extHazards = state.extractionHazards ?? [];
  if (extHazards.length > 0) {
    drawExtractionHazards(ctx, extHazards, room.id, extBp, timeSec, assets);
  }

  // 4b-2b-ext. Protocol: Extraction Aegis Drop Pod
  if (
    state.extractionSupplyDrop?.active &&
    !state.extractionSupplyDrop.collected
  ) {
    drawDropPod(ctx, state.extractionSupplyDrop, timeSec, assets);
  }

  // 4b-2c-ext. Protocol: Extraction Beacon Flare Zone
  if (state.extractionFlare?.active) {
    drawExtractionFlare(ctx, state.extractionFlare, extBp, timeSec, assets);
  }

  // 4b-2a2/2a3. Protocol: Extraction Crystal Time Pylons & Security Relay Beacons
  const extPylons = state.extractionTimePylons ?? [];
  const extRelays =
    state.extractionState?.securityRelays ??
    state.extractionSecurityRelays ??
    [];
  if (extPylons.length > 0 || extRelays.length > 0) {
    drawExtractionRelaysAndPylons(
      ctx,
      extPylons,
      extRelays,
      room.id,
      timeSec,
      assets,
    );
  }

  // 4b-2b. Deployed Shock-Wire Snare Floor Traps (Twin Anchor Stakes + Humming Clinical Cyan Beam)
  const roomSnares = state.shockSnares ?? [];
  for (let i = 0; i < roomSnares.length; i++) {
    const sn = roomSnares[i];
    if (sn.roomId !== room.id) continue;
    if (!sn.armed && sn.triggeredFlashTimer <= 0) continue;
    const sx1 = sn.x1 ?? sn.x - 55;
    const sy1 = sn.y1 ?? sn.y;
    const sx2 = sn.x2 ?? sn.x + 55;
    const sy2 = sn.y2 ?? sn.y;
    const pulse = 0.55 + 0.45 * Math.sin(timeSec * 10 + i);
    ctx.save();
    if (sn.armed) {
      // Humming Clinical Cyan tripwire outer glow + crisp core beam
      ctx.strokeStyle = `rgba(34, 211, 238, ${0.32 + pulse * 0.28})`;
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.stroke();

      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.stroke();

      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.stroke();

      // Physical Twin Floor Anchor Stakes
      for (const [stX, stY] of [
        [sx1, sy1],
        [sx2, sy2],
      ]) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.beginPath();
        ctx.ellipse(stX, stY + 2, 7.5, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0F172A';
        ctx.strokeStyle = '#22D3EE';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(stX, stY, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pulse > 0.65 ? '#E0F2FE' : '#22D3EE';
        ctx.beginPath();
        ctx.arc(stX, stY, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sn.triggeredFlashTimer > 0) {
      const f = clamp(sn.triggeredFlashTimer / 0.45, 0, 1);
      ctx.strokeStyle = `rgba(34, 211, 238, ${f})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      for (let seg = 1; seg <= 5; seg++) {
        const u = seg / 6;
        const jx = sx1 + (sx2 - sx1) * u + Math.sin(timeSec * 55 + seg * 2) * 14;
        const jy = sy1 + (sy2 - sy1) * u + Math.cos(timeSec * 48 + seg * 3) * 14;
        ctx.lineTo(jx, jy);
      }
      ctx.lineTo(sx2, sy2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(245, 158, 11, ${f * 0.9})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(sn.x, sn.y, Math.max(4, 38 * (1 - f * 0.4)), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4b-2c. Armed Ticking Floor Shrapnel Grenades (1.5s Fuse Ring in Bio-Crimson #EF4444)
  const roomGrenades = state.armedGrenades ?? [];
  const armedBlastR = Math.max(80, state.grenadeBlastRadius ?? 150);
  for (let i = 0; i < roomGrenades.length; i++) {
    const ag = roomGrenades[i];
    if (ag.roomId !== room.id) continue;
    const remFrac = clamp(ag.fuseTimer / Math.max(0.1, ag.maxFuse), 0, 1);
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 24);
    ctx.save();
    // Blast perimeter warning ring (150px base, 203px with M-03 Cryo-Hazmat!)
    ctx.fillStyle = `rgba(239, 68, 68, ${0.06 + pulse * 0.05})`;
    ctx.strokeStyle = `rgba(239, 68, 68, ${0.35 + pulse * 0.35})`;
    ctx.setLineDash([7, 5]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(ag.x, ag.y, armedBlastR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    // Ticking Crimson Fuse Ring around grenade
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(ag.x, ag.y, 20, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(
      ag.x,
      ag.y,
      20,
      -Math.PI / 2,
      -Math.PI / 2 + Math.max(0.03, remFrac) * Math.PI * 2,
    );
    ctx.stroke();

    // Grenade canister body + pulsing crimson LED
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(ag.x, ag.y, 7, 5.2, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pulse > 0.45 ? '#EF4444' : '#FCA5A5';
    ctx.beginPath();
    ctx.arc(ag.x, ag.y - 1, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#EF4444';
    ctx.font = "bold 10px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText(`${ag.fuseTimer.toFixed(1)}s`, ag.x, ag.y - 26);
    ctx.restore();
  }

  // 4b-3. Diegetic Concentric Acoustic Sound Ripple Rings (Skipped completely in DEV-87)
  const soundRings = isDev87 ? [] : acousticDirector.getActiveRings(room.id);
  for (let i = 0; i < soundRings.length && !isDev87; i++) {
    const sr = soundRings[i];
    if (!sr.active || sr.roomId !== room.id || (sr.delaySec ?? 0) > 0) {
      continue;
    }
    const progress = clamp(1 - sr.life / Math.max(0.05, sr.maxLife), 0, 1);
    const fade = clamp(sr.life / Math.max(0.05, sr.maxLife), 0, 1);
    const isDecoyAmber = sr.sourceType === 'DECOY';
    const isCyan =
      !isDecoyAmber &&
      (sr.sourceType === 'LURE_PANEL' ||
        (sr.sourceType === 'MUZZLE' && sr.maxRadius <= 130));
    const isCrimson =
      !isDecoyAmber &&
      !isCyan &&
      (sr.sourceType === 'MUZZLE' || sr.sourceType === 'EXPLOSION');
    const outerRgb = isDecoyAmber
      ? '245, 158, 11'
      : isCyan
        ? '34, 211, 238'
        : isCrimson
          ? '239, 68, 68'
          : '255, 243, 176';
    const innerRgb = isDecoyAmber
      ? '254, 243, 199'
      : isCyan
        ? '103, 232, 249'
        : isCrimson
          ? '217, 4, 41'
          : '245, 158, 11';

    const outerR = Math.max(4, sr.maxRadius * (0.18 + progress * 0.82));
    const midR = Math.max(2, outerR * 0.68);
    const innerR = Math.max(1, outerR * 0.36);

    ctx.save();
    ctx.strokeStyle = `rgba(${outerRgb}, ${fade * 0.62})`;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(sr.x, sr.y, outerR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(${innerRgb}, ${fade * 0.5})`;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(sr.x, sr.y, midR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = `rgba(${outerRgb}, ${fade * 0.38})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(sr.x, sr.y, innerR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 4b-extra. Zone 1, 2 & 3 Narrative Breadcrumb Floor & Prop Vignettes!
  if (room.id === 'greenhouse') {
    const isElena = player.operativeId === 'elena';
    const pickedUp = isElena
      ? ownedKeyItems.has('daniel_vance_visor_radio')
      : ownedKeyItems.has('daniel_vance_id');
    if (!pickedUp) {
      ctx.save();
      ctx.translate(345, 305);
      if (!isElena) {
        // Scenario A: Cracked ID Badge (`Cpl. D. Vance`)
        ctx.fillStyle = '#0F172A';
        ctx.strokeStyle = '#FCA5A5';
        ctx.lineWidth = 1.6;
        ctx.fillRect(-10, -7, 20, 14);
        ctx.strokeRect(-10, -7, 20, 14);
        ctx.fillStyle = '#D90429';
        ctx.fillRect(-10, -4, 20, 3);
        ctx.strokeStyle = '#FFF3B0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-4, -6);
        ctx.lineTo(3, 6);
        ctx.stroke();
      } else {
        // Scenario B: Shattered Polycarbonate Riot Visor & Sector 4 Tactical Radio
        ctx.fillStyle = '#0F172A';
        ctx.strokeStyle = '#67E8F9';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(-14, -7, 16, 12, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1E293B';
        ctx.strokeStyle = '#2EC4B6';
        ctx.fillRect(4, -5, 8, 12);
        ctx.strokeRect(4, -5, 8, 12);
        ctx.fillStyle = Math.sin(timeSec * 6) > 0 ? '#2EC4B6' : '#F4A261';
        ctx.beginPath();
        ctx.arc(8, -2, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (room.id === 'f1_pharmacy') {
    ctx.save();
    ctx.fillStyle = '#041214';
    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = 1.5;
    ctx.fillRect(712, 476, 62, 22);
    ctx.strokeRect(712, 476, 62, 22);
    ctx.fillStyle = Math.sin(timeSec * 4.5) > 0 ? '#F4A261' : '#2EC4B6';
    ctx.font = "bold 7.5px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText('TRIAL LOGS', 743, 490);
    ctx.restore();
  } else if (room.id === 'b1_pump_bay') {
    // B1-08: Three empty 9mm magazines in a tight defensive arc + Lily's torn birthday photo corner
    ctx.save();
    const mags: [number, number, number][] = [
      [492, 508, -0.35],
      [520, 502, 0.08],
      [548, 509, 0.42],
    ];
    for (const [mx, my, rot] of mags) {
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(rot);
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-3, -6, 6, 12);
      ctx.strokeRect(-3, -6, 6, 12);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(534, 515);
    ctx.rotate(-0.22);
    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = '#D90429';
    ctx.lineWidth = 1.1;
    ctx.fillRect(-6, -5, 12, 10);
    ctx.strokeRect(-6, -5, 12, 10);
    ctx.restore();
    ctx.restore();
  } else if (room.id === 'b1_archive_vault') {
    ctx.save();
    ctx.fillStyle = '#041114';
    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = 1.5;
    ctx.fillRect(460, 526, 60, 22);
    ctx.strokeRect(460, 526, 60, 22);
    ctx.strokeStyle = '#FF4D6D';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(465, 538);
    ctx.lineTo(478, 538);
    ctx.lineTo(486, 530);
    ctx.lineTo(494, 543);
    ctx.lineTo(504, 538);
    ctx.lineTo(516, 538);
    ctx.stroke();
    ctx.restore();
  } else if (room.id === 'b2_ventilation_bay') {
    // B2-08: Cpl. Daniel Vance slumped frozen against the sealed containment bulkhead [2.5D]
    const locketTaken = Boolean(state.danielLocketRecovered);
    ctx.save();
    renderDanielSprite(ctx, {
      x: 530,
      y: 598,
      drawSize: 82,
      pose: 'seated_bulkhead',
      facingRight: true,
      frosted: true,
      holdingLocket: !locketTaken,
      holdingKeycard: !locketTaken,
      timeSec,
      assets,
    });

    ctx.fillStyle = '#BAE6FD';
    ctx.font = "bold 8px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText(
      locketTaken ? 'CPL. D. VANCE [LOCKET SECURED]' : 'CPL. DANIEL VANCE',
      530,
      538,
    );
    ctx.restore();
  } else if (room.id === 'b2_reagent_store') {
    const isPurging = state.activeCutsceneId === 'scene_b204_stage_one_purge';
    const cutT = state.cutsceneTimer ?? 0;
    const purgedDone = Boolean(state.whistleblowerDriveRecovered);
    ctx.save();
    // Stage One Canisters & Thermal Purge Jets / Master Cryo Catalyst Glow
    if (!purgedDone && (!isPurging || cutT < 1.3)) {
      for (const cx of [196, 234, 272]) {
        ctx.fillStyle = '#7F1D1D';
        ctx.strokeStyle = '#FF4D6D';
        ctx.lineWidth = 1.4;
        ctx.fillRect(cx - 6, 584, 12, 22);
        ctx.strokeRect(cx - 6, 584, 12, 22);
      }
    }
    if (isPurging && cutT >= 0.4 && cutT < 2.2) {
      // Amber thermal purge jets incinerating Stage One canisters
      const jetAlpha = 0.72 + 0.28 * Math.sin(timeSec * 24);
      ctx.fillStyle = `rgba(244, 162, 97, ${jetAlpha})`;
      ctx.beginPath();
      ctx.ellipse(234, 594, 48, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 243, 176, 0.85)';
      ctx.beginPath();
      ctx.ellipse(234, 594, 28, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if ((isPurging && cutT >= 1.2) || purgedDone) {
      // Glowing blue Master Cryo Catalyst vial & Aegis Whistleblower Drive ejected cleanly
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 1.4;
      ctx.fillRect(216, 583, 10, 18);
      ctx.strokeRect(216, 583, 10, 18);
      ctx.fillStyle = '#2EC4B6';
      ctx.fillRect(240, 586, 14, 14);
      ctx.strokeRect(240, 586, 14, 14);
    }
    ctx.restore();
  }

  // 4c. Diegetic NG+ Joke Clues, 100%-Mastery Security Bookshelf & Sector 00 Proving Ground Floor Props!
  if (ngPlusActive) {
    if (room.id === 'atrium') {
      drawMuddyPawprintTrail(ctx, [
        [1040, 210],
        [1085, 160],
        [1135, 115],
        [1175, 65],
      ]);
      const skyPulse = 0.5 + 0.5 * Math.sin(timeSec * 4.5);
      ctx.save();
      ctx.strokeStyle = `rgba(103, 232, 249, ${0.32 + skyPulse * 0.35})`;
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(720, 255, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (room.id === 'breakroom') {
      drawMuddyPawprintTrail(ctx, [
        [480, 610],
        [450, 520],
        [375, 230],
        [315, 150],
        [590, 175],
        [830, 195],
      ]);
      ctx.save();
      ctx.fillStyle = '#CBD5E1';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 1.8;
      ctx.fillRect(280, 88, 56, 42);
      ctx.strokeRect(280, 88, 56, 42);
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(302, 98, 16, 16);

      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#FACC15';
      ctx.fillRect(822, 165, 48, 32);
      ctx.strokeRect(822, 165, 48, 32);
      ctx.fillStyle = `rgba(250, 204, 21, ${0.5 + 0.35 * Math.sin(timeSec * 6)})`;
      ctx.fillRect(827, 171, 28, 20);
      ctx.restore();
    } else if (room.id === 'b2_data_archive') {
      drawMuddyPawprintTrail(ctx, [
        [520, 625],
        [445, 515],
        [395, 340],
        [405, 165],
        [465, 96],
        [520, 82],
      ]);
      ctx.save();
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.2;
      ctx.fillRect(494, 58, 52, 42);
      ctx.strokeRect(494, 58, 52, 42);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(520, 79, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (room.id === 'greenhouse') {
      ctx.save();
      const blipR = 6 + ((timeSec * 16) % 16);
      ctx.strokeStyle = 'rgba(132, 204, 22, 0.78)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(245, 590, blipR, 0, Math.PI * 2);
      ctx.stroke();
      if (!ownedKeyItems.has('stellar_capacitor_1')) {
        ctx.fillStyle = `rgba(103, 232, 249, ${0.45 + 0.45 * Math.sin(timeSec * 7)})`;
        ctx.beginPath();
        ctx.arc(985, 615, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (
      room.id === 'b1_morgue' &&
      !ownedKeyItems.has('stellar_capacitor_2')
    ) {
      ctx.save();
      ctx.fillStyle = `rgba(103, 232, 249, ${0.45 + 0.45 * Math.sin(timeSec * 7)})`;
      ctx.beginPath();
      ctx.arc(145, 260, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (
      room.id === 'b2_ventilation_bay' &&
      !ownedKeyItems.has('stellar_capacitor_3')
    ) {
      ctx.save();
      ctx.fillStyle = `rgba(103, 232, 249, ${0.45 + 0.45 * Math.sin(timeSec * 7)})`;
      ctx.beginPath();
      ctx.arc(530, 128, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  if (sector00Unlocked && room.id === 'f1_study') {
    ctx.save();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(470, 42, 68, 0.1, Math.PI * 0.52);
    ctx.stroke();
    ctx.setLineDash([]);

    const shelfOpen = ownedKeyItems.has('architect_override_card');
    const shelfX = shelfOpen ? 375 : 465;
    ctx.fillStyle = '#3E2723';
    ctx.strokeStyle = '#C084FC';
    ctx.lineWidth = 2;
    ctx.fillRect(shelfX, 24, 130, 28);
    ctx.strokeRect(shelfX, 24, 130, 28);
    ctx.restore();
  }

  // 1F-08 NORTH QUARANTINE CORRIDOR: Reinforced Observation Bay (Scene 02: Ceiling Turret vs. Armored Riot Husk!)
  if (room.id === 'f1_quarantine') {
    const turretDown = Boolean(state.f108TurretPoweredDown);
    const isScene02Live = state.activeCutsceneId === 'scene_02_armored_husk';

    ctx.save();
    // Reinforced Ballistic Observation Chamber behind north glass (x: 895..1135, y: 40..158)
    ctx.fillStyle = 'rgba(6, 16, 26, 0.92)';
    ctx.strokeStyle = turretDown ? '#475569' : '#38BDF8';
    ctx.lineWidth = 2.4;
    ctx.fillRect(895, 40, 240, 118);
    ctx.strokeRect(895, 40, 240, 118);

    // Ballistic observation glass diagonal sheen lines
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.2)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(915, 152);
    ctx.lineTo(948, 46);
    ctx.moveTo(1068, 152);
    ctx.lineTo(1100, 46);
    ctx.stroke();

    // Automated Ceiling Turret mounted at top-left of observation chamber (916, 62)
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.8;
    ctx.fillRect(908, 52, 28, 22);
    ctx.strokeRect(908, 52, 28, 22);

    ctx.strokeStyle = turretDown ? '#64748B' : '#F4A261';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(934, 65);
    if (turretDown) {
      // Powered-down drooping turret barrel + faint smoke/spark
      ctx.lineTo(950, 84);
      ctx.stroke();
      ctx.fillStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.beginPath();
      ctx.arc(
        948 + Math.sin(timeSec * 2.4) * 4,
        74 - ((timeSec * 14) % 18),
        5.5,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(918, 62, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Active firing ceiling turret barrel + muzzle flash
      ctx.lineTo(956, 78);
      ctx.stroke();
      ctx.fillStyle = '#FF2442';
      ctx.beginPath();
      ctx.arc(918, 62, 3.2, 0, Math.PI * 2);
      ctx.fill();

      if (isScene02Live && Math.sin(timeSec * 46) > -0.15) {
        ctx.fillStyle = '#FFF3B0';
        ctx.beginPath();
        ctx.arc(959, 80, 5.5, 0, Math.PI * 2);
        ctx.fill();

        // Tracer streak + frontal chest/shield ricochet starburst
        ctx.strokeStyle = '#FFF3B0';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(959, 80);
        ctx.lineTo(1042, 108 + Math.sin(timeSec * 35) * 4);
        ctx.stroke();

        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(1040, 108 + Math.sin(timeSec * 35) * 4, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Live 2.5D Armored Riot Husk (`RiotHusk_Enemy_Sheet`) inside observation bay
    const riotAct = isScene02Live && !turretDown ? 'WALK' : 'IDLE';
    const huskBayX =
      isScene02Live && !turretDown
        ? 1068 - Math.sin(timeSec * 2.2) * 8
        : 1058;
    const huskBayY = 148;
    renderEnemySprite(ctx, {
      variant: 'armored_riot_husk',
      x: huskBayX,
      y: huskBayY,
      drawSize: 80,
      action: riotAct,
      facingRight: false,
      lightOriginX: 959,
      lightOriginY: 80,
      rimColor: '#FFF3B0',
      inBeam: isScene02Live && !turretDown,
      timeSec,
      assets,
    });

    ctx.fillStyle = turretDown ? '#94A3B8' : '#F4A261';
    ctx.font = "bold 8.5px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText(
      turretDown
        ? 'TURRET OFFLINE // FRONTAL PLATING INTACT'
        : 'AUTOMATED SENTRY // ZERO FRONTAL PENETRATION',
      1015,
      53,
    );
    ctx.fillStyle = '#BAE6FD';
    ctx.font = "bold 7.5px 'Share Tech Mono', monospace";
    ctx.fillText('REINFORCED OBSERVATION GLASS', 1015, 153);
    ctx.restore();
  }

  // 1F-10 SECURITY OPS & CCTV ROOM: Scripted Reinforced-Glass Partner Sighting & Slamming Blast Bulkhead!
  if (room.id === 'security') {
    const pPhase = state.partnerSightingPhase ?? 'WAITING';
    const pTimer = state.partnerSightingTimer ?? 0;
    const partnerOpId: OperativeId =
      player.operativeId === 'vance' ? 'elena' : 'vance';

    ctx.save();
    // Illuminated East Stairwell Landing behind the Reinforced Observation Glass
    ctx.fillStyle = '#0A121C';
    ctx.fillRect(1087, 190, 175, 400);
    ctx.strokeStyle =
      pPhase === 'SEALED'
        ? 'rgba(217, 4, 41, 0.45)'
        : 'rgba(103, 232, 249, 0.42)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1087, 190, 175, 400);

    // Stairwell step treads on far landing
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1.2;
    for (let sy = 220; sy <= 560; sy += 34) {
      ctx.beginPath();
      ctx.moveTo(1108, sy);
      ctx.lineTo(1252, sy);
      ctx.stroke();
    }

    // Stairwell security console behind glass (cover for Elena during standoff)
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.6;
    ctx.fillRect(1124, 398, 42, 32);
    ctx.strokeRect(1124, 398, 42, 32);
    ctx.fillStyle = '#2EC4B6';
    ctx.fillRect(1130, 404, 14, 6);

    if (pPhase === 'ACTIVE' && pTimer < 4.02) {
      const isPlayingVance = player.operativeId === 'vance';
      const isElenaDucked = isPlayingVance && pTimer >= 1.25 && pTimer < 3.85;
      const isPartnerStepping = isPlayingVance && pTimer < 0.55;
      const pAction = isPartnerStepping ? 'WALK' : 'IDLE';

      const pX = isPartnerStepping
        ? 1168 - (pTimer / 0.55) * 18
        : 1150;
      const pY = isPartnerStepping
        ? 368 + (pTimer / 0.55) * 22
        : isElenaDucked
          ? 406
          : 390;
      const vanceEase = !isPlayingVance && pTimer >= 1.85 ? 0.24 : 0;
      const partnerAction = isElenaDucked ? 'HURT' : pAction;

      const drewPartner = renderOperativeSprite(ctx, {
        operativeId: partnerOpId,
        outfitId: 'standard_issue',
        x: pX,
        y: pY,
        drawSize: 84,
        action: partnerAction,
        frameIndex: isElenaDucked ? 3 : undefined,
        facingRight: false,
        aimAngle: Math.PI - vanceEase,
        equippedWeapon: !isPlayingVance ? 'pistol_9mm' : 'unarmed',
        scaleY: isElenaDucked ? 0.88 : 1,
        walkBob: pTimer * 8,
        lightOriginX: player.x,
        lightOriginY: player.y - 28,
        rimColor: partnerOpId === 'elena' ? '#67E8F9' : '#FFF3B0',
        inBeam: true,
        timeSec,
        assets,
      });

      if (drewPartner) {
        // When playing Elena, Vance's blinding tactical weapon-light cone cuts leftward across the glass!
        if (!isPlayingVance) {
          const beamAlpha = pTimer < 1.85 ? 0.38 : 0.2;
          ctx.fillStyle = `rgba(255, 243, 176, ${beamAlpha * 0.55})`;
          ctx.beginPath();
          ctx.moveTo(pX - 16, pY - 40);
          ctx.lineTo(900, pY - 115 + vanceEase * 70);
          ctx.lineTo(900, pY + 55 + vanceEase * 70);
          ctx.closePath();
          ctx.fill();
        }

        // Laminated ID Badge glare star glint during identification beat!
        const badgeGlareOn = isPlayingVance
          ? pTimer >= 2.5 && pTimer < 3.85
          : pTimer >= 1.85 && pTimer < 3.85;
        if (badgeGlareOn) {
          const gx = isPlayingVance ? pX - 6 : player.x + 8;
          const gy = isPlayingVance ? pY - 34 : player.y - 36;
          const glint = 0.65 + 0.35 * Math.sin(timeSec * 16);
          ctx.save();
          ctx.translate(gx, gy);
          ctx.strokeStyle = '#67E8F9';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-11 * glint, 0);
          ctx.lineTo(11 * glint, 0);
          ctx.moveTo(0, -11 * glint);
          ctx.lineTo(0, 11 * glint);
          ctx.stroke();
          ctx.fillStyle = '#FFF3B0';
          ctx.beginPath();
          ctx.arc(0, 0, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.fillStyle = player.operativeId === 'vance' ? '#67E8F9' : '#FFF3B0';
        ctx.font = "bold 9.5px 'Share Tech Mono', monospace";
        ctx.textAlign = 'center';
        ctx.fillText(
          player.operativeId === 'vance'
            ? pTimer >= 2.5
              ? 'ROSTOVA [CRYO WING]'
              : 'UNARMED SCIENTIST'
            : pTimer >= 1.85
              ? 'M. VANCE [EXTRACTION]'
              : 'ARMED CONTRACTOR',
          pX,
          pY - 72,
        );
      }
    }

    // Heavy Steel Blast Bulkhead slamming shut across the stairwell glass (3.75s..4.05s)!
    const shutterRatio =
      pPhase === 'SEALED'
        ? 1
        : pPhase === 'ACTIVE' && pTimer > 3.75
          ? clamp((pTimer - 3.75) / 0.28, 0, 1)
          : 0;
    if (shutterRatio > 0.01) {
      const shH = Math.round(400 * shutterRatio);
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#D90429';
      ctx.lineWidth = 2.6;
      ctx.fillRect(1083, 190, 28, shH);
      ctx.strokeRect(1083, 190, 28, shH);
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(1085, 190 + Math.max(0, shH - 14), 24, 12);
      if (shutterRatio >= 0.99) {
        ctx.fillStyle = '#FF4D6D';
        ctx.font = "bold 8.5px 'Share Tech Mono', monospace";
        ctx.textAlign = 'center';
        ctx.fillText('BULKHEAD SEALED', 1172, 394);
      }
    }
    ctx.restore();
  }

  // ===========================================================================
  // ZONE 2: B1 STAGED TURRET REGENERATION VIGNETTE & PARTNER RESCUE SCENES!
  // ===========================================================================
  if (room.id === 'b1_airlock') {
    const partnerOpId: OperativeId =
      player.operativeId === 'vance' ? 'elena' : 'vance';
    const airPhase = state.b1AirlockPhase ?? 'UNDISCOVERED';
    const oxySec = state.b1AirlockOxygenSec ?? 180;
    const oxyPct = Math.round(clamp((oxySec / 180) * 100, 0, 100));

    ctx.save();
    // 1. East Decon Airlock Chamber (x: 1002..1195, y: 235..555)
    ctx.fillStyle =
      airPhase === 'RESCUED'
        ? 'rgba(13, 38, 36, 0.78)'
        : airPhase === 'FAILED'
          ? 'rgba(34, 8, 14, 0.85)'
          : 'rgba(26, 30, 18, 0.82)';
    ctx.fillRect(1002, 235, 192, 320);
    ctx.strokeStyle =
      airPhase === 'RESCUED'
        ? '#2EC4B6'
        : airPhase === 'FAILED'
          ? '#D90429'
          : '#F4A261';
    ctx.lineWidth = 2;
    ctx.strokeRect(1002, 235, 192, 320);

    if (airPhase !== 'RESCUED' && airPhase !== 'FAILED') {
      const isAirlockCutscene =
        state.activeCutsceneId === 'scene_b1_airlock_bulkhead' ||
        state.activeCutsceneId === 'defeat_2a_b105_shutter';
      const cutT = state.cutsceneTimer ?? 0;

      // Swirling purge gas clouds inside sealed chamber
      for (let g = 0; g < 5; g++) {
        const gx = 1045 + ((g * 31) % 115) + Math.sin(timeSec * 2.2 + g) * 10;
        const gy = 285 + g * 52 + Math.cos(timeSec * 1.9 + g) * 8;
        ctx.fillStyle = `rgba(163, 230, 53, ${0.14 + 0.06 * Math.sin(timeSec * 4 + g)})`;
        ctx.beginPath();
        ctx.arc(gx, gy, 28, 0, Math.PI * 2);
        ctx.fill();
      }

      // Approaching dark Bio-Husk sprites closing in inside B1-01 Airlock during 3.5s beat!
      if (isAirlockCutscene) {
        const creep = clamp(cutT / 2.4, 0, 1);
        const shadows = [
          {x0: 1185, x1: 1106, y: 355, s: 78},
          {x0: 1192, x1: 1118, y: 422, s: 84},
          {x0: 1182, x1: 1110, y: 488, s: 76},
        ];
        for (let sh = 0; sh < shadows.length; sh++) {
          const sd = shadows[sh];
          const sx = sd.x0 + (sd.x1 - sd.x0) * creep;
          renderEnemySprite(ctx, {
            variant: 'husk',
            x: sx,
            y: sd.y,
            drawSize: sd.s,
            action: 'ATTACK',
            facingRight: false,
            silhouetteShade: true,
            glowingEyes: true,
            rimColor: '#D90429',
            alpha: 0.94,
            timeSec: timeSec + sh * 0.45,
            assets,
          });
        }
      }

      const partnerAirX = isAirlockCutscene ? 1026 : 1075;
      const partnerAirY = isAirlockCutscene ? 405 : 415;
      const isPoundingGlass =
        isAirlockCutscene && cutT >= 0.85 && cutT <= 1.55;

      renderOperativeSprite(ctx, {
        operativeId: partnerOpId,
        outfitId: 'standard_issue',
        x: partnerAirX,
        y: partnerAirY,
        drawSize: 84,
        action: isPoundingGlass ? 'ATTACK' : 'IDLE',
        facingRight: false,
        aimAngle: Math.PI,
        equippedWeapon:
          airPhase === 'BATTERY_WAVE'
            ? partnerOpId === 'elena'
              ? 'revolver_38'
              : 'pistol_9mm'
            : 'unarmed',
        lightOriginX: 940,
        lightOriginY: 390,
        rimColor: partnerOpId === 'elena' ? '#67E8F9' : '#FFF3B0',
        inBeam: true,
        timeSec,
        assets,
      });

      // Frosted glass impact ripple + heavy steel blast shutter slam!
      if (isAirlockCutscene) {
        if (isPoundingGlass && cutT >= 1.02) {
          const rip = clamp((cutT - 1.02) / 0.5, 0, 1);
          ctx.strokeStyle = `rgba(186, 230, 253, ${(1 - rip) * 0.9})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(1000, 392, 8 + rip * 32, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Heavy steel blast shutter slamming down across the frosted glass partition (2.05s..2.52s)
        if (cutT >= 2.05) {
          const shutRatio = clamp((cutT - 2.05) / 0.42, 0, 1);
          const shutH = Math.round(320 * shutRatio);
          ctx.fillStyle = '#1E293B';
          ctx.strokeStyle = '#D90429';
          ctx.lineWidth = 2.6;
          ctx.fillRect(978, 235, 28, shutH);
          ctx.strokeRect(978, 235, 28, shutH);
          ctx.fillStyle = '#F4A261';
          ctx.fillRect(980, 235 + Math.max(0, shutH - 14), 24, 12);
        }
      }

      ctx.fillStyle = '#FFF3B0';
      ctx.font = "bold 9.5px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(
        isAirlockCutscene
          ? 'BULKHEAD DROPPING'
          : airPhase === 'BATTERY_WAVE'
            ? `CYCLING SEAL (${Math.ceil(state.b1AirlockWaveSec ?? 30)}s)`
            : `TRAPPED • O2 ${oxyPct}%`,
        1095,
        325,
      );
    } else if (airPhase === 'RESCUED') {
      ctx.fillStyle = '#2EC4B6';
      ctx.font = "bold 10px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText('AIRLOCK PURGED • PARTNER CLEAR', 1098, 395);
    } else {
      ctx.fillStyle = '#FF4D6D';
      ctx.font = "bold 10px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText('SEAL LOCKED • OXYGEN DEPLETED', 1098, 395);
    }

    // 1b. B1-01 Wall-Mounted CCTV Camera & Signal Status Indicator (Scene 04)
    const cctvLost =
      Boolean(state.b1UplinkLost) ||
      (state.activeCutsceneId === 'scene_04_b1_uplink' &&
        (state.cutsceneTimer ?? 0) >= 0.35);
    ctx.save();
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.6;
    ctx.fillRect(682, 672, 26, 20);
    ctx.strokeRect(682, 672, 26, 20);
    ctx.fillStyle = cctvLost
      ? Math.sin(timeSec * 16) > 0
        ? '#D90429'
        : '#475569'
      : '#10B981';
    ctx.beginPath();
    ctx.arc(695, 682, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cctvLost ? '#FF4D6D' : '#2EC4B6';
    ctx.font = "bold 8px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText(cctvLost ? 'CCTV SIGNAL LOST' : 'CCTV LIVE', 695, 667);
    ctx.restore();

    // 2. North-East Reinforced Ballistic Sightline: Automated Ceiling Turret vs. Bio-Warden!
    const tPhase = state.b1WardenTurretPhase ?? 'WAITING';
    const tTimer = state.b1WardenTurretTimer ?? 0;
    ctx.fillStyle = 'rgba(7, 14, 22, 0.88)';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2.2;
    ctx.fillRect(700, 32, 240, 86);
    ctx.strokeRect(700, 32, 240, 86);

    if (tPhase !== 'DONE') {
      const isScene05Live = state.activeCutsceneId === 'scene_05_biowarden_reveal';
      const isFiringBurst = tPhase === 'WAITING' || tTimer < 2.75;
      const isRipping = tPhase === 'ACTIVE' && tTimer >= 2.75 && tTimer < 3.65;
      const wx = isRipping
        ? 762
        : tPhase === 'ACTIVE' && tTimer >= 3.65
          ? 762 + (tTimer - 3.65) * 145
          : tPhase === 'ACTIVE'
            ? 835 - Math.min(48, tTimer * 18)
            : 835;

      // Automated Ceiling Turret on top-left of bay
      if (!isRipping && !(tPhase === 'ACTIVE' && tTimer >= 2.9)) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(720, 42, 24, 18);
        ctx.strokeStyle = '#F4A261';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(744, 52);
        ctx.lineTo(762, 58);
        ctx.stroke();

        if (isFiringBurst && Math.sin(timeSec * 42) > -0.25) {
          ctx.strokeStyle = '#FFF3B0';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(762, 58);
          ctx.lineTo(wx - 10, 72);
          ctx.stroke();

          // Ricochet sparks off armored coat!
          ctx.fillStyle = '#FACC15';
          ctx.beginPath();
          ctx.arc(wx - 12, 72 + Math.sin(timeSec * 30) * 6, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Torn smoking ceiling turret mount!
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(720, 42, 16, 10);
        ctx.fillStyle =
          Math.sin(timeSec * 20) > 0 ? '#2EC4B6' : '#F4A261';
        ctx.beginPath();
        ctx.arc(728, 54, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Vibrant Emerald Green Cellular Regeneration Pulse washing over Bio-Warden!
      if (isFiringBurst || isScene05Live) {
        const emPulse = 0.5 + 0.5 * Math.sin(timeSec * 10);
        ctx.fillStyle = `rgba(16, 185, 129, ${0.18 + emPulse * 0.16})`;
        ctx.beginPath();
        ctx.arc(wx, 80, 24 + emPulse * 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(52, 211, 153, ${0.55 + emPulse * 0.4})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(wx, 80, 18 + ((timeSec * 24) % 12), 0, Math.PI * 2);
        ctx.stroke();
      }

      renderEnemySprite(ctx, {
        variant: 'bio_warden',
        x: wx,
        y: 108,
        drawSize: 74,
        action: isRipping ? 'ATTACK' : 'WALK',
        facingRight: !(isFiringBurst || isRipping),
        lightOriginX: 762,
        lightOriginY: 58,
        rimColor: '#2EC4B6',
        inBeam: true,
        collarShocked: isScene05Live && tTimer >= 1.4,
        timeSec,
        assets,
      });

      ctx.fillStyle = isRipping ? '#2EC4B6' : '#34D399';
      ctx.font = "bold 8.5px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(
        isRipping
          ? 'TURRET CRUSHED // COLLAR ARCING'
          : 'REGENERATING // CYAN COLLAR ACTIVE',
        820,
        46,
      );
    } else {
      ctx.fillStyle = '#94A3B8';
      ctx.font = "bold 8.5px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText('TORN CEILING TURRET // BIO WARDEN ROAMING B1', 820, 78);
    }
    ctx.restore();
  }

  // B1-13 SURGICAL PREP: Reinforced Observation Glass looking into B1-12 Operating Theater!
  if (room.id === 'b1_surgical_prep') {
    const partnerOpId: OperativeId =
      player.operativeId === 'vance' ? 'elena' : 'vance';
    const showPreview =
      (state.partnerState ?? 'UNINJURED') === 'UNINJURED' &&
      (state.b1AirlockPhase ?? 'UNDISCOVERED') === 'RESCUED' &&
      (state.b1TheaterPhase ?? 'WAITING') === 'WAITING';

    if (showPreview) {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 10, 22, 0.85)';
      ctx.strokeStyle = '#FF4D6D';
      ctx.lineWidth = 2;
      ctx.fillRect(660, 520, 240, 92);
      ctx.strokeRect(660, 520, 240, 92);

      renderEnemySprite(ctx, {
        variant: 'bio_warden',
        x: 730 + Math.sin(timeSec * 1.6) * 14,
        y: 604,
        drawSize: 68,
        action: 'WALK',
        facingRight: true,
        lightOriginX: 780,
        lightOriginY: 540,
        rimColor: '#FF2442',
        inBeam: true,
        timeSec,
        assets,
      });
      renderOperativeSprite(ctx, {
        operativeId: partnerOpId,
        outfitId: 'standard_issue',
        x: 845,
        y: 604,
        drawSize: 64,
        action: 'IDLE',
        facingRight: false,
        equippedWeapon: partnerOpId === 'elena' ? 'revolver_38' : 'pistol_9mm',
        lightOriginX: 780,
        lightOriginY: 540,
        rimColor: partnerOpId === 'elena' ? '#67E8F9' : '#FFF3B0',
        inBeam: true,
        timeSec,
        assets,
      });
      ctx.fillStyle = '#FFF3B0';
      ctx.font = "bold 8.5px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText('WARDEN STALKING PARTNER IN B1-12!', 780, 534);
      ctx.restore();
    }
  }

  // Note: B1-12 Operating Theater pinned partner renders inside the Unified Y-Sorted Render Queue!

  // B2-10 REACTOR CONTROL BRIDGE: Armored Glass Overlook into B2-13 Pulsing Core & Crimson Cyst Nodes!
  if (room.id === 'b2_control_bridge') {
    const coreFrozen = Boolean(state.neutralizerInjected);
    ctx.save();
    ctx.fillStyle = 'rgba(6, 13, 22, 0.9)';
    ctx.strokeStyle = coreFrozen ? '#67E8F9' : '#FF2442';
    ctx.lineWidth = 2;
    ctx.fillRect(180, 638, 720, 38);
    ctx.strokeRect(180, 638, 720, 38);

    const pulse = 0.65 + 0.35 * Math.sin(timeSec * 6);
    for (const cx of [310, 540, 770]) {
      ctx.strokeStyle = coreFrozen ? '#38BDF8' : '#7F1D1D';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 38, 672);
      ctx.quadraticCurveTo(cx, 646 + Math.sin(timeSec * 4 + cx) * 5, cx + 38, 672);
      ctx.stroke();

      ctx.fillStyle = coreFrozen
        ? '#67E8F9'
        : `rgba(255, 30, 66, ${pulse})`;
      ctx.beginPath();
      ctx.arc(cx, 655, coreFrozen ? 4.5 : 6 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = coreFrozen ? '#67E8F9' : '#FFF3B0';
    ctx.font = "bold 9px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText(
      coreFrozen
        ? 'B2-13 OVERLOOK // MOTHER-STRAIN CORE FROZEN SOLID'
        : 'B2-13 OVERLOOK // SHOOT GLOWING CRIMSON CYST NODES TO SNAP CORE TENDRILS!',
      540,
      650,
    );
    ctx.restore();
  }

  // B2-01 Overhead Hatch floor frame + Scene 07 Cryo Mist Venting across Deck
  if (room.id === 'b2_freight_landing') {
    drawB201HatchAndWoundedPartner25D(ctx, {
      roomId: room.id,
      playerOperativeId: player.operativeId,
      partnerState: 'UNINJURED',
      b2ReunionDone: Boolean(state.b2ReunionDone),
      timeSec,
      assets,
    });
    if (state.activeCutsceneId === 'scene_07_b2_reunion') {
      const cT = state.cutsceneTimer ?? 0;
      const ventFade = clamp(1 - Math.max(0, cT - 2.6) / 1.8, 0, 1);
      ctx.save();
      for (let m = 0; m < 8; m++) {
        const ang = timeSec * 1.9 + (m * Math.PI) / 4;
        const dist = 22 + ((cT * 58 + m * 19) % 92);
        const mx = 445 + Math.cos(ang) * dist;
        const my = 395 + Math.sin(ang) * dist * 0.68;
        ctx.fillStyle = `rgba(186, 230, 253, ${0.22 * ventFade})`;
        ctx.beginPath();
        ctx.arc(mx, my, 22 + (m % 3) * 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  if (room.id === 'b2_tunnels' && state.b207AcidCheckPhase === 'SACRIFICED') {
    drawB207DownedAcidPartner25D(ctx, {
      roomId: room.id,
      playerOperativeId: player.operativeId,
      phase: 'SACRIFICED',
      timerSec: 0,
      timeSec,
      assets,
    });
  }

  // Scene 08: Sub-Zero Injector Cylinder Lock & Expanding Crystalline Frost Waves across Octagonal B2-13 Floor!
  if (
    room.id === 'b2_reactor' &&
    state.activeCutsceneId === 'scene_08_b2_core_injection'
  ) {
    const cT = state.cutsceneTimer ?? 0;
    const lockU = clamp(cT / 0.55, 0, 1);
    const canisterLift = (1 - lockU * lockU) * 34;

    ctx.save();
    // Sub-zero Injector Cylinder locking into the B2-13 Injection Port (710, 635)
    ctx.fillStyle = '#0B1622';
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(710, 635, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const cyTop = 628 - canisterLift;
    ctx.fillStyle = '#0EA5E9';
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(698, cyTop - 32, 24, 34, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFF3B0';
    ctx.fillRect(703, cyTop - 24, 14, 18);

    // Expanding crystalline frost shockwave rings across the octagonal reactor floor!
    if (cT >= 0.48) {
      const waveT = cT - 0.48;
      for (let w = 0; w < 3; w++) {
        const wProg = (waveT * 0.65 - w * 0.28) % 1.4;
        if (wProg <= 0 || wProg >= 1.2) continue;
        const rad = 28 + wProg * 410;
        const alpha = clamp(1 - wProg / 1.2, 0, 1);
        ctx.strokeStyle = `rgba(103, 232, 249, ${alpha * 0.72})`;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(710, 560, rad, 0, Math.PI * 2);
        ctx.stroke();

        // Crystalline frost facet spikes along shockwave perimeter
        ctx.fillStyle = `rgba(186, 230, 253, ${alpha * 0.6})`;
        for (let k = 0; k < 8; k++) {
          const ka = (k * Math.PI) / 4 + w * 0.3;
          const fx = 710 + Math.cos(ka) * rad;
          const fy = 560 + Math.sin(ka) * rad;
          ctx.beginPath();
          ctx.moveTo(fx + Math.cos(ka) * 10, fy + Math.sin(ka) * 10);
          ctx.lineTo(fx + Math.cos(ka + 0.5) * 6, fy + Math.sin(ka + 0.5) * 6);
          ctx.lineTo(fx + Math.cos(ka - 0.5) * 6, fy + Math.sin(ka - 0.5) * 6);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  // B2-13 CENTRAL BIO-REACTOR CORE: Freezing Cryo-Gas + Lashing Core Tendrils with Glowing Crimson Cyst Weakpoints!
  if (
    room.id === 'b2_reactor' &&
    (state.b213SiegePhase === 'ACTIVE' || state.b213SiegePhase === 'COMPLETED')
  ) {
    const isCompleted = state.b213SiegePhase === 'COMPLETED';
    const gasPulse = 0.5 + 0.5 * Math.sin(timeSec * 2.8);
    ctx.save();
    ctx.fillStyle = isCompleted
      ? 'rgba(56, 189, 248, 0.14)'
      : `rgba(103, 232, 249, ${0.09 + gasPulse * 0.07})`;
    ctx.fillRect(24, 24, room.width - 48, room.height - 48);

    const tendrils = state.b213Tendrils ?? [];
    for (let tIdx = 0; tIdx < tendrils.length; tIdx++) {
      const td = tendrils[tIdx];
      if (!td.active) continue;
      const sway = Math.sin(td.lashPhase) * 18;
      const midX = (td.baseX + td.cystX) * 0.5 - Math.sin(td.baseAngle) * sway;
      const midY = (td.baseY + td.cystY) * 0.5 + Math.cos(td.baseAngle) * sway;
      const tipX = td.cystX + Math.cos(td.baseAngle + sway * 0.02) * 34;
      const tipY = td.cystY + Math.sin(td.baseAngle + sway * 0.02) * 34;

      // Armored bio-tendril stalk
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(td.baseX, td.baseY);
      ctx.quadraticCurveTo(midX, midY, tipX, tipY);
      ctx.stroke();

      ctx.strokeStyle = td.hitFlashTimer > 0 ? '#FFF3B0' : '#4C1D3D';
      ctx.lineWidth = 10.5;
      ctx.stroke();

      // Glowing Crimson Cyst Weakpoint Node! (cheap concentric halo instead of shadowBlur)
      const cystPulse = 0.78 + 0.22 * Math.sin(timeSec * 11 + tIdx);
      ctx.fillStyle = 'rgba(255, 30, 66, 0.28)';
      ctx.beginPath();
      ctx.arc(td.cystX, td.cystY, 21 * cystPulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FF1E42';
      ctx.strokeStyle = '#FFF3B0';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(td.cystX, td.cystY, 13 * cystPulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.arc(td.cystX, td.cystY, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Scene 09: B2-15 Rising Freight Elevator Shaft Upward Light Streaks
  if (
    room.id === 'b2_elevator' &&
    state.activeCutsceneId === 'scene_09_b2_elevator_boss'
  ) {
    ctx.save();
    const streakSpeed = timeSec * 520;
    const streakXs = [64, 128, 1032, 1096, 210, 950];
    for (let i = 0; i < streakXs.length; i++) {
      const sx = streakXs[i];
      const sy = ((streakSpeed + i * 190) % 860) - 90;
      const len = 75 + (i % 3) * 28;
      ctx.strokeStyle =
        i % 2 === 0
          ? 'rgba(103, 232, 249, 0.38)'
          : 'rgba(244, 162, 97, 0.34)';
      ctx.lineWidth = i < 4 ? 3.2 : 2.0;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, sy + len);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = i < 4 ? 1.4 : 0.9;
      ctx.beginPath();
      ctx.moveTo(sx, sy + len * 0.25);
      ctx.lineTo(sx, sy + len * 0.75);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (room.id === 'sector_00') {
    ctx.save();
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.25)';
    ctx.lineWidth = 1.6;
    for (const ly of [330, 460, 590]) {
      ctx.beginPath();
      ctx.moveTo(95, ly);
      ctx.lineTo(345, ly);
      ctx.stroke();
    }

    ctx.fillStyle = '#050B14';
    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = 2;
    ctx.fillRect(92, 208, 246, 56);
    ctx.strokeRect(92, 208, 246, 56);
    ctx.fillStyle = '#67E8F9';
    ctx.font = "bold 10px 'Share Tech Mono', monospace";
    ctx.textAlign = 'left';
    ctx.fillText('LIVE BALLISTICS TELEMETRY', 104, 225);
    ctx.fillStyle = '#FFF3B0';
    ctx.font = "bold 13px 'Share Tech Mono', monospace";
    ctx.fillText(
      `DPS: ${Math.round(rollingDps)}  |  LAST: ${Math.round(lastShotDamage)}`,
      104,
      248,
    );
    // Note: Sector 00 Ballistic Dummies render inside the Unified Y-Sorted Render Queue!

    if (!aegis00Unlocked) {
      const lPulse = 0.55 + 0.45 * Math.sin(timeSec * 9);
      ctx.strokeStyle = `rgba(192, 132, 252, ${lPulse})`;
      ctx.lineWidth = 2.6;
      ctx.strokeRect(700, 384, 120, 120);
      ctx.fillStyle = '#C084FC';
      ctx.font = "bold 10px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText('AEGIS-00 [LASER LOCKED]', 760, 376);
    } else {
      ctx.strokeStyle = '#2EC4B6';
      ctx.lineWidth = 2;
      ctx.strokeRect(700, 384, 120, 120);
      ctx.fillStyle = '#2EC4B6';
      ctx.font = "bold 10px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText('AEGIS-00 UNLOCKED IN VAULT', 760, 376);
    }

    const redPulse = 0.65 + 0.35 * Math.sin(timeSec * 6);
    ctx.fillStyle = `rgba(255, 30, 66, ${redPulse})`;
    ctx.beginPath();
    ctx.arc(760, 652, 9, 0, Math.PI * 2);
    ctx.fill();

    const tapeXs = [220, 440, 610, 910, 1150];
    tapeXs.forEach((tx, idx) => {
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = idx === 4 ? '#FF2442' : '#FACC15';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(tx - 18, 126, 36, 26, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF3B0';
      ctx.font = "bold 9px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(`TAPE #0${idx + 1}`, tx, 120);
    });

    ctx.strokeStyle = 'rgba(244, 162, 97, 0.45)';
    ctx.setLineDash([10, 6]);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(1014, 246, 442, 548);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(46, 196, 182, 0.55)';
    ctx.font = "bold 11px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText('CONTAINMENT COMBAT PIT // SPAWNER READY', 1235, 270);
    ctx.restore();
  }

  // 5. Environmental Inspection Hotspots
  for (let i = 0; i < safeHotspots.length; i++) {
    const hs = safeHotspots[i];
    if (!hs) continue;
    if (
      hs.interactiveKind === 'b203_wounded_partner' &&
      state.partnerState !== 'WOUNDED'
    ) {
      continue;
    }
    if (hs.scenarioOnly && hs.scenarioOnly !== player.operativeId) {
      continue;
    }
    if (hs.minDifficulty && !isDifficultyAtLeast(difficulty, hs.minDifficulty)) {
      continue;
    }
    if (hs.ngPlusOnly && !ngPlusActive) {
      continue;
    }
    if (hs.masteryOnly && !sector00Unlocked) {
      continue;
    }
    if (hs.interactiveKind === 'mutated_vines_gate' && vinesCleared) continue;
    const done = inspectedIds.has(hs.id);
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 3.8 + i);
    ctx.save();
    ctx.strokeStyle = done
      ? 'rgba(148, 163, 184, 0.25)'
      : hs.interactiveKind
        ? `rgba(46, 196, 182, ${0.35 + pulse * 0.4})`
        : `rgba(244, 162, 97, ${0.3 + pulse * 0.35})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(hs.x, hs.y, Math.max(4, 10 + pulse * 4), 0, Math.PI * 2);
    ctx.stroke();

    if (!done) {
      ctx.fillStyle = hs.interactiveKind
        ? THEME.crtTerminalGreen
        : THEME.bioHazardAmber;
      ctx.beginPath();
      ctx.arc(hs.x, hs.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 6. High-Contrast World Pickups (Frustum-Culled + Shadow + #05070A Outline + Rim Highlight + Specular Micro-Glint!)
  for (let i = 0; i < pickups.length; i++) {
    const pk = pickups[i];
    if (pk.collected || pk.roomId !== room.id) continue;
    if (
      !isRectInViewportFrustum(
        camX,
        camY,
        canvasWidth,
        canvasHeight,
        zoom,
        pk.x - 24,
        pk.y - 24,
        48,
        48,
        120,
      )
    ) {
      continue;
    }
    const meta = ITEM_REGISTRY[pk.itemId];
    if (!meta) continue;
    const glint = 0.45 + 0.45 * Math.sin(timeSec * 4.5 + i * 1.3);
    const inBeam =
      fState !== 'OFF' &&
      isWorldPointInCone(
        pk.x,
        pk.y,
        effectiveConeOriginX,
        effectiveConeOriginY,
        coneBeamAngle,
        effectiveHalfAngle,
        effectiveRange,
      );

    drawDirectionalContactShadow(
      ctx,
      pk.x,
      pk.y,
      15,
      11,
      primaryLightX,
      primaryLightY,
      0.66,
    );

    ctx.save();
    // Pitch-dark #05070A separation disc
    ctx.fillStyle = 'rgba(5, 7, 10, 0.84)';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pk.x, pk.y, 16.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = meta.accentColor;
    ctx.globalAlpha = glint * 0.85;
    ctx.lineWidth =
      meta.category === 'upgrade' || meta.category === 'key' ? 2.2 : 1.6;
    ctx.beginPath();
    ctx.arc(
      pk.x,
      pk.y,
      meta.category === 'upgrade' || meta.category === 'key'
        ? 19 + glint * 2
        : 17.5,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
    ctx.restore();

    if (meta.assetKey && pk.itemId !== 'casings') {
      const dims = getWorldPickupDimensions(pk.itemId);
      drawAsset(
        ctx,
        assets[meta.assetKey],
        pk.x - dims.w / 2,
        pk.y - dims.h / 2,
        dims.w,
        dims.h,
        (fCtx) => {
          drawCanvasItemIcon(fCtx, pk.itemId, pk.x, pk.y, 28);
        },
      );
    } else {
      drawCanvasItemIcon(ctx, pk.itemId, pk.x, pk.y, 30);
    }

    drawSpecularMicroGlint(
      ctx,
      pk.x,
      pk.y,
      timeSec,
      i + 1,
      inBeam,
      meta.accentColor,
    );
  }

  // 6b. High-Contrast Lore Collectibles (#1 - #20) with Rim + Specular Micro-Glint!
  for (let i = 0; i < loreCollectibles.length; i++) {
    const lc = loreCollectibles[i];
    if (lc.collected || lc.roomId !== room.id) continue;
    if (
      !isRectInViewportFrustum(
        camX,
        camY,
        canvasWidth,
        canvasHeight,
        zoom,
        lc.x - 24,
        lc.y - 24,
        48,
        48,
        120,
      )
    ) {
      continue;
    }
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 4.2 + i * 0.9);
    const inBeam =
      fState !== 'OFF' &&
      isWorldPointInCone(
        lc.x,
        lc.y,
        effectiveConeOriginX,
        effectiveConeOriginY,
        coneBeamAngle,
        effectiveHalfAngle,
        effectiveRange,
      );

    drawDirectionalContactShadow(
      ctx,
      lc.x,
      lc.y,
      15,
      11,
      primaryLightX,
      primaryLightY,
      0.62,
    );

    ctx.save();
    ctx.translate(lc.x, lc.y);

    if (lc.propKind === 'newspaper') {
      ctx.strokeStyle = `rgba(255, 243, 176, ${0.42 + pulse * 0.35})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 17 + pulse * 2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(-0.18);
      ctx.fillStyle = '#DFD7C2';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-12, -9, 24, 18);
      ctx.strokeRect(-12, -9, 24, 18);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(-9, -6, 18, 3);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(-9, -1, 8, 7);
    } else if (lc.propKind === 'notepad') {
      ctx.strokeStyle = `rgba(244, 162, 97, ${0.45 + pulse * 0.38})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 17 + pulse * 2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(0.14);
      ctx.fillStyle = '#F2E5B8';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-10, -12, 20, 24);
      ctx.strokeRect(-10, -12, 20, 24);
      ctx.fillStyle = '#D90429';
      ctx.beginPath();
      ctx.arc(0, -9, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (lc.propKind === 'crt_email') {
      ctx.strokeStyle = `rgba(46, 196, 182, ${0.5 + pulse * 0.4})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 19 + pulse * 2.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#2EC4B6';
      ctx.lineWidth = 1.7;
      ctx.fillRect(-13, -10, 26, 20);
      ctx.strokeRect(-13, -10, 26, 20);
      ctx.fillStyle = '#2EC4B6';
      ctx.fillRect(-8, -4, 12, 2);
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(-8, 1, 15, 2);
    } else if (lc.propKind === 'cassette') {
      ctx.strokeStyle = `rgba(217, 4, 41, ${0.48 + pulse * 0.42})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 18 + pulse * 2.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-13, -9, 26, 18, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pulse > 0.45 ? '#D90429' : '#F4A261';
      ctx.beginPath();
      ctx.arc(9, -5.5, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    drawSpecularMicroGlint(ctx, lc.x, lc.y, timeSec, i + 31, inBeam, '#FFF3B0');
  }

  // 7. Grounded Prone / Dead Mutants (drawn on floor beneath standing entities & wall roofs)
  for (let i = 0; i < husks.length; i++) {
    const h = husks[i];
    if (h.roomId !== room.id) continue;
    if (h.ngPlusExtra && !ngPlusEscalationActive) continue;
    if (
      h.state !== 'DEAD' &&
      h.state !== 'PLAYING_DEAD' &&
      h.state !== 'DOWNED_KNEE'
    ) {
      continue;
    }
    if (
      !isRectInViewportFrustum(
        camX,
        camY,
        canvasWidth,
        canvasHeight,
        zoom,
        h.x - 60,
        h.y - 110,
        120,
        130,
        120,
      )
    ) {
      continue;
    }
    drawMutantEntity25D(
      ctx,
      h,
      i,
      timeSec,
      vpX,
      vpY,
      primaryLightX,
      primaryLightY,
      activeBeamHex,
      assets,
      wardenCollarStunSec,
    );
  }

  // Subtle Quiet-Step floor ring indicator beneath Operative (suppressed in DEV-87 pacifist mode)
  if (player.quietStep && !isDev87) {
    ctx.save();
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.38)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(player.x, player.y, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // ===========================================================================
  // 8. SINGLE UNIFIED 2.5D Y-SORTED RENDER QUEUE
  //    (All Dynamic/Interactive Props, Crates, Cryo Pods, Dummies, Enemies, Bosses, Partner Ally & Player!)
  // ===========================================================================
  for (let i = 0; i < activeObstacles.length; i++) {
    const obs = activeObstacles[i];
    if (!isFloorLevelObstacle(obs)) continue;
    if (usePreRenderedExtWaveBg) continue;
    if (usedStaticLayerCache) {
      if (isStaticBakedObstacle(obs)) continue;
      if (obs.kind === 'water_puddle' && state.b1WaterDrained) continue;
    }
    if (
      !isRectInViewportFrustum(
        camX,
        camY,
        canvasWidth,
        canvasHeight,
        zoom,
        obs.x,
        obs.y,
        obs.w,
        obs.h,
        120,
      )
    ) {
      continue;
    }
    drawExtrudedObstacle25D(
      ctx,
      obs,
      i,
      room,
      vpX,
      vpY,
      lightQuery,
      obsFlags,
      usedStaticLayerCache && obs.kind === 'water_puddle'
        ? {dynamicOnly: true}
        : undefined,
    );
  }

  // Draw North, West, and East perimeter bulkheads only when static cache wasn't used (skipped in DEV-87 bright lounge)
  if (!usedStaticLayerCache && !isDev87) {
    drawPerimeterBulkheadsBack25D(ctx, room, vpX, vpY, lightQuery);
  }

  let sortCount = 0;
  const pushSort = (kind: SortItemKind, index: number, sortY: number) => {
    if (sortCount >= SORT_POOL.length) return;
    const entry = SORT_POOL[sortCount];
    entry.kind = kind;
    entry.index = index;
    entry.sortY = sortY;
    entry.order = sortCount;
    sortCount++;
  };

  // Dynamic/interactive interior props (statues, CRT terminals, chests, generators, lockers, elevators, turbines, etc.)
  const obsFrustumPad = usePreRenderedExtWaveBg ? 64 : 120;
  for (let i = 0; i < activeObstacles.length; i++) {
    const obs = activeObstacles[i];
    if (isDev87 && obs.id.startsWith('dev87_')) continue;
    if (isFloorLevelObstacle(obs)) continue;
    if (usedStaticLayerCache && isStaticBakedObstacle(obs)) continue;
    if (
      !isRectInViewportFrustum(
        camX,
        camY,
        canvasWidth,
        canvasHeight,
        zoom,
        obs.x,
        obs.y,
        obs.w,
        obs.h,
        obsFrustumPad,
      )
    ) {
      continue;
    }
    pushSort('obstacle', i, obs.y + obs.h);
  }

  // Breakable / supply crates
  for (let i = 0; i < crates.length; i++) {
    const c = crates[i];
    if (c.broken || c.roomId !== room.id) continue;
    if (
      !isRectInViewportFrustum(
        camX,
        camY,
        canvasWidth,
        canvasHeight,
        zoom,
        c.x,
        c.y,
        c.w,
        c.h,
        120,
      )
    ) {
      continue;
    }
    pushSort('crate', i, c.y + c.h);
  }

  // 2.5D Upright Cryo-Containment Pods & Chemical Vats
  const roomPods = getRoomCryoPods(room.id);
  for (let i = 0; i < roomPods.length; i++) {
    const pd = roomPods[i];
    if (
      !isRectInViewportFrustum(
        camX,
        camY,
        canvasWidth,
        canvasHeight,
        zoom,
        pd.x - 45,
        pd.y - 115,
        90,
        135,
        120,
      )
    ) {
      continue;
    }
    pushSort('cryo_pod', i, pd.y + 14);
  }

  // Sector 00 Ballistic Dummies
  if (room.id === 'sector_00') {
    for (let i = 0; i < ballisticDummies.length; i++) {
      pushSort('dummy', i, ballisticDummies[i].y + 18);
    }
  }

  // DEV-04 Archive Stage Interactive Developer Cameo NPC (MrLuke1618) + Cast Showcase Row
  if (room.id === 'dev_stage') {
    pushSort('mrluke_cameo', 0, DEV_MRLUKE_CAMEO_POS.y);
    for (let i = 0; i < DEV_BAY3_CAST_SHOWCASE.length; i++) {
      pushSort('dev_cast_showcase', i, DEV_BAY3_CAST_SHOWCASE[i].y);
    }
  }

  // DEV-87 Sector-87 VIP Disco Stage: Hale & Dir. Shiba on VIP Balcony, MrLuke1618 VIP & 8 Unarmed Dancers
  let dev87MrLukePose: Dev87MrLukePose | null = null;
  if (isDev87 && dev87BeatInfo && dev87Section) {
    pushSort('dev87_dj', 0, 134);
    dev87MrLukePose = computeDev87MrLukePose(
      dev87BeatInfo.beatIndex,
      dev87BeatInfo.beatPhase,
      dev87BeatInfo.songTime,
      dev87Section.id,
    );
    pushSort('dev87_mrluke_vip', 0, dev87MrLukePose.y);
    for (let i = 0; i < DEV_87_DANCERS.length; i++) {
      const d = DEV_87_DANCERS[i];
      const pose = computeDev87CastPose(
        d,
        i,
        DEV_87_DANCERS.length,
        dev87BeatInfo.beatIndex,
        dev87BeatInfo.beatPhase,
        dev87BeatInfo.songTime,
        dev87Section.id,
        DEV87_DANCER_POSES[i],
      );
      pushSort('dev87_dancer', i, pose.y);
    }
  }

  // Special Partner Standee States (B1-01/05 Airlock Trust, B1-12 Theater, B2-03 Wounded Overwatch, B2-07 Downed Acid, B2-13 Snared)
  if (
    room.id === 'b1_airlock' &&
    state.activeCutsceneId === 'scene_b1_airlock_trust'
  ) {
    pushSort('airlock_trust_partner', 0, 454);
  }
  if (
    room.id === 'b1_operating_theater' &&
    (state.b1TheaterPhase === 'ACTIVE_WINDOW' ||
      state.activeCutsceneId === 'scene_06_b1_theater_distraction' ||
      state.activeCutsceneId === 'scene_b112_sterilizer_diversion' ||
      state.activeCutsceneId === 'defeat_2b_b112_steam')
  ) {
    pushSort('theater_partner', 0, 455);
  }
  if (room.id === 'b2_saferoom' && state.partnerState === 'WOUNDED') {
    pushSort('wounded_partner', 0, 248);
  }
  if (
    room.id === 'b2_tunnels' &&
    state.b207AcidCheckPhase === 'DOWNED_ACID'
  ) {
    pushSort('downed_partner', 0, B207_DOWNED_PARTNER_POS.y);
  }
  if (room.id === 'b2_reactor' && state.b213SnarePhase === 'SNARED') {
    pushSort('snared_partner', 0, B213_SNARED_PARTNER_POS.y);
  }

  // Standing Enemies & Stalker
  for (let i = 0; i < husks.length; i++) {
    const h = husks[i];
    if (
      h.roomId !== room.id ||
      (h.ngPlusExtra && !ngPlusEscalationActive) ||
      h.state === 'DEAD' ||
      h.state === 'PLAYING_DEAD' ||
      h.state === 'DOWNED_KNEE'
    ) {
      continue;
    }
    if (
      !isRectInViewportFrustum(
        camX,
        camY,
        canvasWidth,
        canvasHeight,
        zoom,
        h.x - 60,
        h.y - 110,
        120,
        130,
        120,
      )
    ) {
      continue;
    }
    pushSort('husk', i, h.y);
  }

  // Active Multi-Phase Bosses
  if (
    (room.id === 'b1_generator' ||
      (room.id === 'sector_00' && bossRuntime.goliath.active)) &&
    !bossRuntime.goliath.defeated
  ) {
    pushSort('boss', 0, bossRuntime.goliath.y);
  } else if (
    (room.id === 'b2_cryolab' ||
      (room.id === 'sector_00' && bossRuntime.hydra.active)) &&
    !bossRuntime.hydra.defeated
  ) {
    pushSort('boss', 1, bossRuntime.hydra.y);
  } else if (
    (room.id === 'b2_elevator' ||
      ((room.id === 'sector_00' ||
        isDevSandboxRoom(room.id) ||
        room.id.startsWith('ext_')) &&
        bossRuntime.apex.active)) &&
    !bossRuntime.apex.defeated
  ) {
    pushSort('boss', 2, bossRuntime.apex.y);
  }

  // Active B2 Partner AI Ally
  if (
    state.partnerAlly &&
    state.partnerAlly.activeInRoom &&
    !(
      room.id === 'b2_tunnels' && state.b207AcidCheckPhase === 'DOWNED_ACID'
    ) &&
    !(room.id === 'b2_reactor' && state.b213SnarePhase === 'SNARED')
  ) {
    pushSort('ally', 0, state.partnerAlly.y);
  }

  // Active Operative (Player)
  pushSort('player', 0, player.y);

  // South Perimeter Bulkhead at bottom edge (`room.height`) when static cache wasn't used (skipped in DEV-87)
  if (!usedStaticLayerCache && !isDev87) {
    pushSort('south_wall', 0, room.height);
  }

  ACTIVE_SORT_SLICE.length = sortCount;
  for (let i = 0; i < sortCount; i++) {
    ACTIVE_SORT_SLICE[i] = SORT_POOL[i];
  }
  // Ascending ground-contact baseline Y sort (`entity.y` vs `prop.collisionBottomY`)!
  ACTIVE_SORT_SLICE.sort((a, b) => a.sortY - b.sortY || a.order - b.order);

  for (let sIdx = 0; sIdx < sortCount; sIdx++) {
    const item = ACTIVE_SORT_SLICE[sIdx];
    if (item.kind === 'obstacle') {
      const obs = activeObstacles[item.index];
      if (!drawZone1fPilotLandmarkProp(ctx, obs, room.id, assets)) {
        drawExtrudedObstacle25D(
          ctx,
          obs,
          item.index,
          room,
          vpX,
          vpY,
          lightQuery,
          obsFlags,
        );
      }
    } else if (item.kind === 'crate') {
      const c = crates[item.index];
      const inBeam =
        fState !== 'OFF' &&
        isWorldPointInCone(
          c.x + c.w * 0.5,
          c.y + c.h * 0.5,
          effectiveConeOriginX,
          effectiveConeOriginY,
          coneBeamAngle,
          effectiveHalfAngle,
          effectiveRange,
        );
      drawCrate25D(
        ctx,
        c,
        vpX,
        vpY,
        primaryLightX,
        primaryLightY,
        activeBeamHex,
        timeSec,
        inBeam,
        assets,
      );
    } else if (item.kind === 'cryo_pod') {
      const pod = roomPods[item.index];
      if (pod) {
        drawSingleCryoPod25D(ctx, pod, item.index, vpX, vpY, lightQuery, assets);
      }
    } else if (item.kind === 'dummy') {
      const dm = ballisticDummies[item.index];
      if (dm) {
        const flash = dm.hitFlashTimer > 0;
        const dummyVariant: StandeeSheetId = dm.armoredFront
          ? 'armored_riot_husk'
          : dm.id === 'dummy_boss'
            ? 'boss_apex_warden'
            : 'husk';
        ctx.save();
        ctx.strokeStyle = dm.armoredFront ? '#F4A261' : '#67E8F9';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(dm.x, dm.y + 18, 22, 10, 0, 0, Math.PI * 2);
        ctx.stroke();

        renderEnemySprite(ctx, {
          variant: dummyVariant,
          x: dm.x,
          y: dm.y + 18,
          drawSize: dm.id === 'dummy_boss' ? 84 : 74,
          action: 'IDLE',
          frameIndex: 0,
          facingRight: true,
          hitFlash: flash,
          silhouetteShade: true,
          glowingEyes: false,
          rimColor: dm.armoredFront ? '#F4A261' : '#67E8F9',
          timeSec,
          assets,
        });

        ctx.strokeStyle = '#FF2442';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(dm.x, dm.y - 16, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#FFF3B0';
        ctx.beginPath();
        ctx.arc(dm.x, dm.y - 16, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#E2E8F0';
        ctx.font = "bold 9.5px 'Share Tech Mono', monospace";
        ctx.textAlign = 'center';
        ctx.fillText(dm.label, dm.x, dm.y - 62);
        ctx.restore();
      }
    } else if (item.kind === 'mrluke_cameo') {
      renderDevCameoSprite(ctx, {
        x: DEV_MRLUKE_CAMEO_POS.x,
        y: DEV_MRLUKE_CAMEO_POS.y,
        drawSize: 88,
        facingRight: player.x >= DEV_MRLUKE_CAMEO_POS.x,
        withCoffee: true,
        timeSec,
        assets,
      });
      ctx.save();
      ctx.fillStyle = '#C084FC';
      ctx.font = "bold 9.5px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(
        'MrLuke1618 [ARCHITECT]',
        DEV_MRLUKE_CAMEO_POS.x,
        DEV_MRLUKE_CAMEO_POS.y - 78,
      );
      ctx.restore();
    } else if (item.kind === 'dev_cast_showcase') {
      const ped = DEV_BAY3_CAST_SHOWCASE[item.index];
      if (ped) {
        if (ped.castId === 'marcus_vance') {
          renderOperativeSprite(ctx, {
            operativeId: 'vance',
            outfitId: 'standard_issue',
            x: ped.x,
            y: ped.y,
            drawSize: 84,
            action: 'IDLE',
            facingRight: player.x >= ped.x,
            equippedWeapon: 'unarmed',
            rimColor: ped.accentColor,
            inBeam: true,
            timeSec,
            assets,
          });
        } else if (ped.castId === 'elena_rostova') {
          renderOperativeSprite(ctx, {
            operativeId: 'elena',
            outfitId: 'standard_issue',
            x: ped.x,
            y: ped.y,
            drawSize: 81,
            action: 'IDLE',
            facingRight: player.x >= ped.x,
            equippedWeapon: 'unarmed',
            rimColor: ped.accentColor,
            inBeam: true,
            timeSec,
            assets,
          });
        } else if (ped.castId === 'daniel_vance') {
          renderDanielSprite(ctx, {
            x: ped.x,
            y: ped.y,
            drawSize: 78,
            pose: 'seated_bulkhead',
            facingRight: true,
            frosted: false,
            holdingLocket: false,
            holdingKeycard: false,
            timeSec,
            assets,
          });
        } else if (ped.castId === 'shiba_command') {
          renderShibaDirectorSprite(ctx, {
            x: ped.x,
            y: ped.y,
            drawSize: 80,
            timeSec,
            withLevers: true,
            assets,
          });
        } else {
          renderDevCameoSprite(ctx, {
            x: ped.x,
            y: ped.y,
            drawSize: 82,
            facingRight: player.x >= ped.x,
            timeSec,
            assets,
          });
        }

        // Crisp Pedestal Plaque: Mini Portrait Thumbnail + Nameplate + [E] Prompt Tag
        const plaqueW = 96;
        const plaqueH = 38;
        const plaqueX = Math.round(ped.x - plaqueW * 0.5);
        const plaqueY = ped.y + 15;
        ctx.save();
        ctx.fillStyle = 'rgba(6, 9, 15, 0.94)';
        ctx.strokeStyle = ped.accentColor;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(plaqueX, plaqueY, plaqueW, plaqueH, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#0C121C';
        ctx.fillRect(plaqueX + 4, plaqueY + 5, 28, 28);
        ctx.strokeStyle = `${ped.accentColor}99`;
        ctx.lineWidth = 1;
        ctx.strokeRect(plaqueX + 4, plaqueY + 5, 28, 28);
        drawPixelCharacterPortrait128(ctx, {
          urlOrCastId: ped.castId,
          x: plaqueX + 5,
          y: plaqueY + 6,
          width: 26,
          height: 26,
          cover: false,
          timeSec,
          accentColor: ped.accentColor,
          assets,
        });

        ctx.textAlign = 'left';
        ctx.fillStyle = '#F8FAFC';
        ctx.font = "bold 7.5px 'JetBrains Mono', monospace";
        ctx.fillText(ped.plateLabel, plaqueX + 36, plaqueY + 15, 56);
        ctx.fillStyle = ped.accentColor;
        ctx.font = "bold 7px 'JetBrains Mono', monospace";
        ctx.fillText(`[E] ${ped.roleTag}`, plaqueX + 36, plaqueY + 28, 56);
        ctx.restore();
      }
    } else if (
      item.kind === 'dev87_dj' &&
      dev87BeatInfo &&
      dev87Section &&
      dev87DjState
    ) {
      const muted = Boolean(state.dev87AudioMuted);
      const haleBounceY = muted ? 0 : dev87DjState.haleBounceY;
      const shibaBounceY = muted ? 0 : dev87DjState.shibaBounceY;
      const shibaLeanX = muted ? 0 : dev87DjState.shibaScratchLeanX;

      // LAYER 2 (Under-Foot Only): Dark oval ground contact shadows beneath Hale & Dir. Shiba
      const haleX = 545;
      const haleY = 120 - haleBounceY;
      const shibaX = 655 + shibaLeanX;
      const shibaY = 128 - shibaBounceY;

      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(haleX, 148, 22, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(shibaX, 132, 24, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // LAYER 3 (Characters & Creatures — 100% Unobstructed Raw Canonical Sprites):
      // Overlord Hale (`ASSET_URLS.operator_radio_portrait` pure raw portrait without ring/circle overlays)
      const haleImg = getCachedImg(ASSET_URLS.operator_radio_portrait, assets);
      if (haleImg && haleImg.complete && haleImg.naturalWidth > 0) {
        const aspect = haleImg.naturalWidth / Math.max(1, haleImg.naturalHeight);
        const hH = 54;
        const hW = hH * aspect;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(haleImg, haleX - hW * 0.5, haleY - 28, hW, hH);
        ctx.restore();
      }

      // Chief Director Shiba (`renderShibaDirectorSprite` with zero cyan ring/halo)
      ctx.save();
      if (shibaLeanX !== 0) {
        ctx.translate(shibaX, shibaY);
        ctx.rotate(shibaLeanX * 0.015);
        ctx.translate(-shibaX, -shibaY);
      }
      renderShibaDirectorSprite(ctx, {
        x: shibaX,
        y: shibaY,
        drawSize: 74,
        timeSec: muted ? 0 : dev87BeatInfo.songTime,
        withLevers: true,
        shadowAlpha: 0,
        suppressVisualOverlays: true,
        assets,
      });
      ctx.restore();

      // Crisp Floating Text Nameplates cleanly above Overlord Hale & Dir. Shiba's heads
      ctx.save();
      ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#06090F';
      ctx.strokeText('OVERLORD HALE', haleX, haleY - 38);
      ctx.fillStyle = '#FACC15';
      ctx.fillText('OVERLORD HALE', haleX, haleY - 38);
      ctx.strokeText('DIR. SHIBA', shibaX, shibaY - 84);
      ctx.fillStyle = '#22D3EE';
      ctx.fillText('DIR. SHIBA', shibaX, shibaY - 84);
      ctx.restore();
    } else if (
      item.kind === 'dev87_mrluke_vip' &&
      dev87BeatInfo &&
      dev87Section &&
      dev87MrLukePose
    ) {
      const muted = Boolean(state.dev87AudioMuted);
      const poseX = dev87MrLukePose.x;
      const poseY = muted ? DEV_87_MRLUKE_VIP.baseY : dev87MrLukePose.y;
      const scaleX = muted ? 1 : dev87MrLukePose.scaleX;
      const scaleY = muted ? 1 : dev87MrLukePose.scaleY;
      const tiltRad = muted ? 0 : dev87MrLukePose.tiltRad;
      const spinAngle = muted ? 0 : dev87MrLukePose.spinAngle;
      const spinCos = spinAngle !== 0 ? Math.cos(spinAngle) : 1;
      const spinFactor =
        spinAngle !== 0
          ? (spinCos >= 0 ? 1 : -1) * Math.max(0.22, Math.abs(spinCos))
          : 1;
      const facingSign = dev87MrLukePose.facingRight ? 1 : -1;

      // LAYER 2: Simple dark oval ground contact shadow only (ZERO colored aura ring!)
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(poseX, poseY + 4, 21, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // LAYER 3: Clean unobstructed MrLuke1618 sprite
      const vipImg = getCachedImg(ASSET_URLS.mrluke_architect_sprite, assets);
      if (vipImg && vipImg.complete && vipImg.naturalWidth > 0) {
        const aspect = vipImg.naturalWidth / Math.max(1, vipImg.naturalHeight);
        const targetH = 88;
        const drawW = targetH * aspect;
        const drawH = targetH * scaleY;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(poseX, poseY);
        ctx.rotate(tiltRad);
        ctx.scale(facingSign * Math.abs(scaleX) * spinFactor, 1);
        ctx.drawImage(vipImg, -drawW * 0.5, -drawH * 0.94, drawW, drawH);
        ctx.restore();
      }

      // Crisp Floating Text Nameplate above head (`CREATOR • MrLuke1618`)
      const plateTxt = 'CREATOR • MrLuke1618';
      ctx.save();
      ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#06090F';
      ctx.strokeText(plateTxt, poseX, poseY - 94);
      ctx.fillStyle = '#FACC15';
      ctx.fillText(plateTxt, poseX, poseY - 94);
      ctx.restore();
    } else if (
      item.kind === 'dev87_dancer' &&
      dev87BeatInfo &&
      dev87Section
    ) {
      const d = DEV_87_DANCERS[item.index];
      const pose = DEV87_DANCER_POSES[item.index];
      if (d && pose) {
        const danceAction = state.dev87AudioMuted ? 'IDLE' : pose.action;
        const scaleX = state.dev87AudioMuted ? 1 : pose.scaleX;
        const scaleY = state.dev87AudioMuted ? 1 : pose.scaleY;
        const tiltRad = state.dev87AudioMuted ? 0 : pose.tiltRad;

        // LAYER 2: Simple dark oval ground contact shadow only (ZERO neon under-foot rings!)
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.beginPath();
        ctx.ellipse(pose.x, pose.y + 4, 20, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const dancerDrawSz =
          d.spriteKey === 'elena'
            ? 81
            : d.spriteKey === 'vance'
              ? 84
              : d.spriteKey === 'boss3'
                ? 112
                : d.spriteKey === 'warden'
                  ? 106
                  : d.spriteKey === 'riot'
                    ? 96
                    : d.spriteKey === 'spitter'
                      ? 92
                      : d.spriteKey === 'crawler'
                        ? 78
                        : 84;

        // LAYER 3: 100% Unobstructed raw canonical character / creature sprite
        if (d.spriteKey === 'vance' || d.spriteKey === 'elena') {
          renderOperativeSprite(ctx, {
            operativeId: d.spriteKey,
            outfitId: 'standard_issue',
            x: pose.x,
            y: pose.y,
            drawSize: dancerDrawSz,
            action: danceAction,
            facingRight: pose.facingRight,
            aimAngle: pose.facingRight ? 0 : Math.PI,
            equippedWeapon: undefined,
            hideWeapon: true,
            knifeSlashTimer: 0,
            muzzleFlashTimer: 0,
            recoilTimer: 0,
            scaleX,
            scaleY,
            rotation: tiltRad,
            lightOriginX: 600,
            lightOriginY: 140,
            rimColor: 'rgba(0, 0, 0, 0)',
            inBeam: false,
            hitFlash: false,
            frosted: false,
            shadowAlpha: 0,
            suppressVisualOverlays: true,
            timeSec: dev87BeatInfo.songTime + d.phaseOffset,
            assets,
          });
        } else {
          const enemyVariant =
            d.spriteKey === 'crawler'
              ? 'blind_crawler'
              : d.spriteKey === 'spitter'
                ? 'acid_spitter'
                : d.spriteKey === 'riot'
                  ? 'armored_riot_husk'
                  : d.spriteKey === 'warden'
                    ? 'bio_warden'
                    : d.spriteKey === 'boss3'
                      ? 'boss_apex_warden'
                      : 'husk';
          renderEnemySprite(ctx, {
            variant: enemyVariant,
            x: pose.x,
            y: pose.y,
            drawSize: dancerDrawSz,
            action: danceAction,
            facingRight: pose.facingRight,
            scaleX,
            scaleY,
            rotation: tiltRad,
            lightOriginX: 600,
            lightOriginY: 140,
            rimColor: 'rgba(0, 0, 0, 0)',
            inBeam: false,
            hitFlash: false,
            chilled: false,
            collarShocked: false,
            silhouetteShade: false,
            glowingEyes: false,
            shadowAlpha: 0,
            suppressVisualOverlays: true,
            timeSec: dev87BeatInfo.songTime + d.phaseOffset,
            assets,
          });
        }

        // Crisp floating text nameplate above the head
        const plateY = pose.y - dancerDrawSz * 0.92 - 10;
        ctx.save();
        ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#06090F';
        const label = d.name.toUpperCase();
        ctx.strokeText(label, pose.x, plateY);
        ctx.fillStyle = d.accentColor;
        ctx.fillText(label, pose.x, plateY);
        ctx.restore();
      }
    } else if (item.kind === 'theater_partner') {
      const partnerOpId: OperativeId =
        player.operativeId === 'vance' ? 'elena' : 'vance';
      const winSec = state.b1TheaterWindowSec ?? 10;
      const isScene06 =
        state.activeCutsceneId === 'scene_06_b1_theater_distraction';
      const isSceneB112 =
        state.activeCutsceneId === 'scene_b112_sterilizer_diversion' ||
        state.activeCutsceneId === 'defeat_2b_b112_steam';
      ctx.save();
      if (isSceneB112) {
        // High-pressure white sterilizer pipe manifold beside cornered partner
        ctx.fillStyle = '#E2E8F0';
        ctx.strokeStyle = '#05070A';
        ctx.lineWidth = 2;
        ctx.fillRect(646, 360, 16, 78);
        ctx.strokeRect(646, 360, 16, 78);
        ctx.fillStyle = '#D90429';
        ctx.beginPath();
        ctx.arc(654, 418, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      renderOperativeSprite(ctx, {
        operativeId: partnerOpId,
        outfitId: 'standard_issue',
        x: 615,
        y: 455,
        drawSize: partnerOpId === 'elena' ? 81 : 84,
        action:
          isSceneB112 && (state.cutsceneTimer ?? 0) >= 0.45 && (state.cutsceneTimer ?? 0) < 1.25
            ? 'ATTACK'
            : 'IDLE',
        facingRight: isSceneB112 && (state.cutsceneTimer ?? 0) >= 0.45,
        aimAngle: -2.1,
        equippedWeapon: !isSceneB112
          ? partnerOpId === 'elena'
            ? 'revolver_38'
            : 'pistol_9mm'
          : 'unarmed',
        lightOriginX: 615,
        lightOriginY: 390,
        rimColor: partnerOpId === 'elena' ? '#67E8F9' : '#FFF3B0',
        inBeam: true,
        timeSec,
        assets,
      });
      if (isSceneB112) {
        const cT = state.cutsceneTimer ?? 0;
        if (cT >= 0.45 && cT < 1.35) {
          // Steel wrench cranking sterilizer valve
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(622, 415);
          ctx.lineTo(654, 418);
          ctx.stroke();
        }
        if (cT >= 0.92) {
          // Pressurized white steam jet blinding Bio-Warden!
          const jetProg = clamp((cT - 0.92) / 0.35, 0, 1);
          const wx = 573;
          const wy = 325;
          const jx = 650 + (wx - 650) * jetProg;
          const jy = 415 + (wy - 415) * jetProg;
          ctx.strokeStyle = 'rgba(248, 250, 252, 0.88)';
          ctx.lineWidth = 14;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(650, 415);
          ctx.lineTo(jx, jy);
          ctx.stroke();
          for (let st = 0; st < 7; st++) {
            const ang = timeSec * 4 + st * 0.9;
            const sx = wx + Math.cos(ang) * (14 + (st % 3) * 14);
            const sy = wy + Math.sin(ang) * (12 + (st % 2) * 14);
            ctx.fillStyle = 'rgba(241, 245, 249, 0.45)';
            ctx.beginPath();
            ctx.arc(sx, sy, 22 + (st % 3) * 8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if (cT >= 2.15) {
          // Heavy magnetic theater doors locking shut!
          ctx.fillStyle = '#D90429';
          ctx.fillRect(265, 4, 150, 14);
          ctx.fillRect(920, 4, 140, 14);
        }
        ctx.fillStyle = partnerOpId === 'elena' ? '#67E8F9' : '#FFF3B0';
        ctx.font = "bold 10px 'Share Tech Mono', monospace";
        ctx.textAlign = 'center';
        ctx.fillText(
          cT >= 0.95 ? 'STERILIZER LINE VENTED' : 'DIVERSION ACTIVE',
          615,
          354,
        );
      } else if (isScene06) {
        ctx.fillStyle = partnerOpId === 'elena' ? '#67E8F9' : '#FFF3B0';
        ctx.font = "bold 10px 'Share Tech Mono', monospace";
        ctx.textAlign = 'center';
        ctx.fillText(
          partnerOpId === 'elena' ? 'DR. ELENA ROSTOVA' : 'MARCUS VANCE',
          615,
          374,
        );
      } else {
        ctx.strokeStyle = '#FF2442';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(
          615,
          445,
          28,
          -Math.PI / 2,
          -Math.PI / 2 + clamp(winSec / 10, 0.04, 1) * Math.PI * 2,
        );
        ctx.stroke();
        ctx.fillStyle = '#FFF3B0';
        ctx.font = "bold 10px 'Share Tech Mono', monospace";
        ctx.textAlign = 'center';
        ctx.fillText(`INTERVENE! (${winSec.toFixed(1)}s)`, 615, 374);
      }
      ctx.restore();
    } else if (item.kind === 'airlock_trust_partner') {
      const partnerOpId: OperativeId =
        player.operativeId === 'vance' ? 'elena' : 'vance';
      const px = 954;
      const py = 454;
      const ambFlick = 0.55 + 0.45 * Math.sin(timeSec * 14.5) * Math.cos(timeSec * 5.2);

    ctx.save();
    // Subtle flickering emergency amber overhead pool inside dim airlock alcove
    drawCachedGlowStamp(ctx, 'amber', 924, 452, 118, 0.14 + ambFlick * 0.1);

      renderOperativeSprite(ctx, {
        operativeId: partnerOpId,
        outfitId: 'standard_issue',
        x: px,
        y: py,
        drawSize: partnerOpId === 'elena' ? 81 : 84,
        action: 'IDLE',
        facingRight: false,
        aimAngle: Math.PI,
        equippedWeapon: partnerOpId === 'elena' ? 'revolver_38' : 'pistol_9mm',
        lightOriginX: 924,
        lightOriginY: 412,
        rimColor: '#F4A261',
        inBeam: true,
        timeSec,
        assets,
      });
      ctx.restore();
    } else if (item.kind === 'wounded_partner') {
      drawB201HatchAndWoundedPartner25D(ctx, {
        roomId: room.id,
        playerOperativeId: player.operativeId,
        partnerState: 'WOUNDED',
        b2ReunionDone: Boolean(state.b2ReunionDone),
        timeSec,
        assets,
      });
    } else if (item.kind === 'downed_partner') {
      if (state.activeCutsceneId === 'scene_b207_drawbridge_sacrifice') {
        const partnerOpId: OperativeId =
          player.operativeId === 'vance' ? 'elena' : 'vance';
        const cT = state.cutsceneTimer ?? 0;
        const px = 922;
        const py = 492;
        ctx.save();
        // Boiling green acid steam rising from aqueduct below
        for (let st = 0; st < 8; st++) {
          const sx = 1045 + ((st * 29) % 120) + Math.sin(timeSec * 3 + st) * 12;
          const sy = 540 - ((timeSec * 42 + st * 48) % 260);
          ctx.fillStyle = 'rgba(132, 204, 22, 0.28)';
          ctx.beginPath();
          ctx.arc(sx, sy, 22 + (st % 3) * 8, 0, Math.PI * 2);
          ctx.fill();
        }
        renderOperativeSprite(ctx, {
          operativeId: partnerOpId,
          outfitId: 'standard_issue',
          x: px,
          y: py,
          drawSize: partnerOpId === 'elena' ? 81 : 84,
          action: 'HURT',
          frameIndex: 10,
          facingRight: true,
          equippedWeapon: 'unarmed',
          lightOriginX: 964,
          lightOriginY: 470,
          rimColor: '#A7F432',
          inBeam: true,
          timeSec,
          assets,
        });
        // Steel wrench wedged into manual drawbridge gear wheel (964, 518)
        ctx.strokeStyle = cT >= 0.65 ? '#FACC15' : '#94A3B8';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px + 8, py - 24);
        ctx.lineTo(964, 516);
        ctx.stroke();
        ctx.strokeStyle = '#F4A261';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(964, 518, 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else {
        drawB207DownedAcidPartner25D(ctx, {
          roomId: room.id,
          playerOperativeId: player.operativeId,
          phase: 'DOWNED_ACID',
          timerSec: state.b207AcidTimerSec ?? 45,
          timeSec,
          assets,
        });
      }
    } else if (item.kind === 'snared_partner') {
      drawB213SnaredPartnerAndCyst25D(ctx, {
        roomId: room.id,
        playerOperativeId: player.operativeId,
        phase: 'SNARED',
        timerSec: state.b213SnareTimerSec ?? 12,
        cystHp: state.b213SnareCystHp ?? 95,
        timeSec,
        assets,
      });
      if (state.activeCutsceneId === 'scene_b213_valve_sacrifice') {
        const cT = state.cutsceneTimer ?? 0;
        ctx.save();
        // Emergency cryo coolant valve wheel cranked by pinned partner
        ctx.strokeStyle = '#67E8F9';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(578, 622, 14, 0, Math.PI * 2);
        ctx.stroke();
        const spokeAng = cT * 5.2;
        ctx.beginPath();
        ctx.moveTo(578 - Math.cos(spokeAng) * 14, 622 - Math.sin(spokeAng) * 14);
        ctx.lineTo(578 + Math.cos(spokeAng) * 14, 622 + Math.sin(spokeAng) * 14);
        ctx.stroke();
        // Thick sub-zero purge gas flooding the octagonal core
        const gasAlpha = clamp(0.16 + cT * 0.11, 0.16, 0.44);
        ctx.fillStyle = `rgba(186, 230, 253, ${gasAlpha})`;
        ctx.fillRect(24, 24, room.width - 48, room.height - 48);
        if (cT >= 2.15) {
          ctx.fillStyle = '#1E293B';
          ctx.strokeStyle = '#67E8F9';
          ctx.lineWidth = 2.6;
          ctx.fillRect(640, 8, 140, 22);
          ctx.strokeRect(640, 8, 140, 22);
        }
        ctx.restore();
      }
    } else if (item.kind === 'husk') {
      drawMutantEntity25D(
        ctx,
        husks[item.index],
        item.index,
        timeSec,
        vpX,
        vpY,
        primaryLightX,
        primaryLightY,
        activeBeamHex,
        assets,
        wardenCollarStunSec,
        isDev87,
      );
    } else if (item.kind === 'boss') {
      drawActiveBoss25D(
        ctx,
        bossRuntime,
        room.id,
        timeSec,
        player.bioScannerActive ||
          Boolean(
            state.partnerAlly &&
              state.partnerAlly.activeInRoom &&
              state.partnerAlly.allyId === 'elena' &&
              state.partnerAlly.scannerHighlightTimer > 0,
          ),
        vpX,
        vpY,
        primaryLightX,
        primaryLightY,
        activeBeamHex,
        assets,
      );
    } else if (item.kind === 'ally' && state.partnerAlly) {
      drawPartnerAlly25D(ctx, {
        ally: state.partnerAlly,
        timeSec,
        lightOriginX: primaryLightX,
        lightOriginY: primaryLightY,
        assets,
      });
    } else if (item.kind === 'player') {
      if (isDev87 && dev87BeatInfo) {
        const muted = Boolean(state.dev87AudioMuted);
        const dBeat = dev87BeatInfo.beatIndex + dev87BeatInfo.beatPhase;
        const beatPulse = Math.abs(Math.sin(dBeat * Math.PI));
        const isMoving = player.moveSpeedRatio > 0.07;
        const danceAction = isMoving
          ? player.moveSpeedRatio > 1.12
            ? 'RUN'
            : 'WALK'
          : 'IDLE';
        const danceScaleY = muted ? 1 : 1 - beatPulse * 0.075;
        const danceTiltRad = muted
          ? 0
          : Math.sin(dBeat * Math.PI * 0.5) * 0.085;
        const spinT = Math.max(0, state.dev87SpinTimer ?? 0);
        const playerSpinAngle = spinT > 0 ? spinT * Math.PI * 4 : 0;
        const spinCos = spinT > 0 ? Math.cos(playerSpinAngle) : 1;
        const facingRight =
          spinT > 0 ? spinCos >= 0 : Math.cos(coneBeamAngle) >= 0;
        const spinScaleX =
          spinT > 0 ? Math.max(0.24, Math.abs(spinCos)) : 1;

        // LAYER 2: Simple dark oval ground contact shadow only (ZERO neon under-foot rings!)
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.beginPath();
        ctx.ellipse(player.x, player.y + 4, 20, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const playerDrawSz = player.operativeId === 'elena' ? 81 : 84;
        // LAYER 3: Clean unobstructed operative
        renderOperativeSprite(ctx, {
          operativeId: player.operativeId,
          outfitId: player.outfitId,
          x: player.x,
          y: player.y,
          drawSize: playerDrawSz,
          action: danceAction,
          facingRight,
          aimAngle: facingRight ? 0 : Math.PI,
          equippedWeapon: undefined,
          hideWeapon: true,
          knifeSlashTimer: 0,
          muzzleFlashTimer: 0,
          recoilTimer: 0,
          scaleX: spinScaleX,
          scaleY: danceScaleY,
          rotation: danceTiltRad,
          lightOriginX: 600,
          lightOriginY: 140,
          rimColor: 'rgba(0, 0, 0, 0)',
          inBeam: false,
          hitFlash: false,
          frosted: false,
          shadowAlpha: 0,
          suppressVisualOverlays: true,
          timeSec: dev87BeatInfo.songTime,
          assets,
        });

        const playerPlateY = player.y - playerDrawSz * 0.92 - 10;
        const playerLabel =
          player.operativeId === 'elena'
            ? 'YOU • DR. ELENA ROSTOVA'
            : 'YOU • MARCUS VANCE';
        ctx.save();
        ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#06090F';
        ctx.strokeText(playerLabel, player.x, playerPlateY);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillText(playerLabel, player.x, playerPlateY);
        ctx.restore();
      } else {
        if (player.frozen) {
          const fPulse = 0.65 + 0.35 * Math.sin(timeSec * 5.2);
          ctx.save();
          ctx.fillStyle = `rgba(34, 211, 238, ${0.22 * fPulse})`;
          ctx.strokeStyle = '#22D3EE';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(player.x, player.y, 26, 13, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        const collapseRot =
          defeat && defeat.timerSec >= 0.72
            ? clamp((defeat.timerSec - 0.72) / 0.85, 0, 1) *
              (Math.cos(defeat.hitAngle) >= 0 ? 0.24 : -0.24)
            : 0;
        const hideShoulderLight = Boolean(defeat?.detachedFlashlight?.active);
        if (
          !isDev87 &&
          (player.isDying || player.hp <= 0) &&
          player.equippedWeapon !== 'unarmed'
        ) {
          drawDroppedWeaponOnDeath(ctx, {
            x: player.x,
            y: player.y,
            facingRight: stabilizedFacingRight,
            operativeId: player.operativeId,
            equippedWeapon: player.equippedWeapon,
            deathElapsedSec: defeat?.timerSec ?? player.dyingTimer ?? 0,
            assets,
          });
        }
        ctx.save();
        if (collapseRot !== 0) {
          ctx.translate(player.x, player.y);
          ctx.rotate(collapseRot);
          ctx.translate(-player.x, -player.y);
        }
        const vancePilotActiveNow =
          !isDev87 &&
          canUseVance8DirPilot({
            operativeId: player.operativeId,
            equippedWeapon:
              defeat && defeat.timerSec >= 0.8
                ? 'unarmed'
                : player.equippedWeapon,
            isDying: Boolean(player.isDying || player.hp <= 0),
            hp: player.hp,
            isStealthActive: Boolean(player.isStealthActive),
            isReloading: player.reloadTimer > 0,
            hurtTimer: player.damageFlashTimer,
            knifeSlashTimer: player.knifeSlashTimer,
            playerAction: player.playerAction,
            assets,
          });
        let drewSprintRun = false;
        const prebakedSprintSheetReady =
          player.operativeId === 'elena'
            ? isElenaPrebakedSheetReady('elena_traversal_sheet', assets) ||
              isElenaPrebakedSheetReady('elena_pistol_sheet', assets)
            : isVancePrebakedSheetReady('vance_traversal_sheet', assets) ||
              isVancePrebakedSheetReady('vance_pistol_sheet', assets);
        if (
          !vancePilotActiveNow &&
          !prebakedSprintSheetReady &&
          !defeat &&
          !player.isDying &&
          player.hp > 0 &&
          player.playerAction === 'RUN'
        ) {
          const runDesc = resolveOperativeRunDescriptor(
            player.operativeId,
            player.equippedWeapon,
            player.outfitId,
            true,
          );
          const runFrameIdx = getOperativeRunFrameIndex(
            timeSec,
            runDesc.frameCount,
          );
          const runCell = getNormalizedOperativeRunCell(
            player.operativeId,
            runFrameIdx,
            assets,
          );
          if (runCell) {
            const runDrawSize = player.operativeId === 'elena' ? 81 : 84;
            const footRatio = runDesc.footPivotY / RUN_CELL_NORMALIZED_SIZE;
            const runTracker = getPlayerStandeeTracker(player.operativeId);
            runTracker.facingRight = stabilizedFacingRight;
            const runRimHex =
              player.operativeId === 'elena'
                ? '#67E8F9'
                : activeBeamHex;
            const runOx = player.x + (player.kickbackOffsetX ?? 0);
            const runOy = player.y + (player.kickbackOffsetY ?? 0);

            ctx.save();
            ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
            ctx.beginPath();
            ctx.ellipse(
              player.x,
              player.y + 1,
              Math.max(8, 19.5 * 0.85),
              Math.max(4, 14 * 0.46),
              0,
              0,
              Math.PI * 2,
            );
            ctx.fill();
            ctx.restore();

            drawDirectionalRimHighlight(
              ctx,
              player.x,
              player.y - runDrawSize * 0.24,
              18,
              primaryLightX,
              primaryLightY,
              runRimHex,
              !hideShoulderLight && fState !== 'OFF' ? 0.55 : 0.28,
            );

            if (player.damageFlashTimer > 0.05) {
              ctx.save();
              ctx.globalAlpha = 0.34;
              ctx.fillStyle = '#D90429';
              ctx.beginPath();
              ctx.ellipse(
                runOx,
                runOy - runDrawSize * 0.44,
                Math.max(8, runDrawSize * 0.26),
                Math.max(12, runDrawSize * 0.43),
                0,
                0,
                Math.PI * 2,
              );
              ctx.fill();
              ctx.restore();
            }

            ctx.save();
            ctx.imageSmoothingEnabled = false;
            if (Math.abs(aimPitchPose.screenTiltRad) > 0.001) {
              ctx.translate(runOx, runOy - 34);
              ctx.rotate(aimPitchPose.screenTiltRad * 0.65);
              ctx.translate(-runOx, -(runOy - 34));
            }
            ctx.translate(runOx, runOy);
            ctx.scale(stabilizedFacingRight ? 1 : -1, 1);
            ctx.translate(0, -runDrawSize * footRatio);
            ctx.drawImage(
              runCell,
              -runDrawSize * 0.5,
              0,
              runDrawSize,
              runDrawSize,
            );
            ctx.restore();
            drewSprintRun = true;
          }
        }
        if (!drewSprintRun) {
          const isStationaryIdle =
            !defeat &&
            !player.isDying &&
            player.hp > 0 &&
            (player.playerAction === 'IDLE' ||
              (player.moveSpeedRatio <= 0.07 &&
                !player.isSprinting &&
                !player.isStealthActive &&
                player.damageFlashTimer <= 0 &&
                player.knifeSlashTimer <= 0 &&
                player.recoilTimer <= 0 &&
                player.muzzleFlashTimer <= 0));
          const idleBreathScaleY =
            !vancePilotActiveNow && isStationaryIdle
              ? 1 + Math.sin(timeSec * 2.4) * 0.012
              : 1;
          const applyAimPitchTilt =
            !vancePilotActiveNow &&
            !defeat &&
            !player.isDying &&
            player.hp > 0 &&
            Math.abs(aimPitchPose.screenTiltRad) > 0.001;
          const stabilizedAngle = vancePilotActiveNow
            ? coneBeamAngle
            : Math.abs(Math.cos(centerAimAngle)) > 0.22
              ? centerAimAngle
              : stabilizedFacingRight
                ? 0.24
                : Math.PI - 0.24;

          ctx.save();
          if (applyAimPitchTilt) {
            ctx.translate(player.x, player.y - 34);
            ctx.rotate(aimPitchPose.screenTiltRad);
            ctx.translate(-player.x, -(player.y - 34));
          }
          if (isStationaryIdle) {
            ctx.translate(player.x, player.y);
            ctx.scale(1, idleBreathScaleY);
            ctx.translate(-player.x, -player.y);
          }
          drawTopDownVanceEnhanced(ctx, {
            operativeId: player.operativeId,
            outfitId: player.outfitId,
            isSprinting: Boolean(player.isSprinting),
            playerAction: player.playerAction,
            x: player.x,
            y: player.y,
            angle: stabilizedAngle,
            walkBob: player.walkBob,
            moveSpeedRatio: player.moveSpeedRatio,
            hpRatio,
            recoilTimer: player.recoilTimer,
            drawTimer: player.drawTimer,
            flashlightOn: hideShoulderLight ? false : player.flashlightOn,
            flashlightState: hideShoulderLight ? 'OFF' : fState,
            equippedWeapon:
              defeat && defeat.timerSec >= 0.8
                ? 'unarmed'
                : player.equippedWeapon,
            holsteredSecondary:
              defeat && defeat.timerSec >= 0.8
                ? null
                : (player.holsteredSecondary ?? null),
            backSlingWeaponId:
              defeat && defeat.timerSec >= 0.8
                ? null
                : (player.backSlingWeaponId ?? null),
            kickbackOffsetX: player.kickbackOffsetX ?? 0,
            kickbackOffsetY: player.kickbackOffsetY ?? 0,
            isFocusing: player.isFocusing,
            focusAmount: player.focusAmount,
            muzzleFlashTimer: player.muzzleFlashTimer,
            knifeSlashTimer: player.knifeSlashTimer,
            knifeSlashDurationSec: player.knifeSlashDurationSec,
            meleeCommittedFacingRight: player.meleeCommittedFacingRight,
            reloadTimer: player.reloadTimer,
            infected: player.infected,
            timeSec: isStationaryIdle ? 0.02 : timeSec,
            vanceImg: assets['agent_vance'],
            assets,
            inBeam: !hideShoulderLight && fState !== 'OFF',
            bioScannerActive: Boolean(player.bioScannerActive),
            damageFlashTimer: player.damageFlashTimer,
            isStealthActive: Boolean(player.isStealthActive),
            isDying: Boolean(player.isDying || player.hp <= 0),
            dyingTimer: player.dyingTimer,
            deathElapsedSec: player.deathElapsedSec,
            vpX,
            vpY,
            lightOriginX: primaryLightX,
            lightOriginY: primaryLightY,
            rimColor: activeBeamHex,
          });
          ctx.restore();
        }
        ctx.restore();
      }
      // Scene 04 glowing Body/Lapel Cam LED indicator on the real operative standee!
      if (
        state.activeCutsceneId === 'scene_04_b1_uplink' &&
        (state.cutsceneTimer ?? 0) >= 0.85 &&
        (state.cutsceneTimer ?? 0) < 3.35
      ) {
        const isElena = player.operativeId === 'elena';
        const ledColor = isElena ? '#2EC4B6' : '#10B981';
        const chestY = player.y - 44;
        const chestX = player.x + (isElena ? 6 : 3);
        ctx.save();
        if ((state.cutsceneTimer ?? 0) >= 1.15) {
          ctx.globalAlpha = 0.34;
          ctx.fillStyle = ledColor;
          ctx.beginPath();
          ctx.arc(chestX, chestY - 2, 7.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.fillStyle = ledColor;
          ctx.beginPath();
          ctx.arc(chestX, chestY - 2, 3.4, 0, Math.PI * 2);
          ctx.fill();
          drawSpecularMicroGlint(
            ctx,
            chestX,
            chestY - 2,
            timeSec,
            4,
            true,
            ledColor,
          );
        }
        ctx.restore();
      }
    } else if (item.kind === 'south_wall') {
      drawPerimeterBulkheadSouth25D(ctx, room, vpX, vpY, lightQuery);
    }
  }

  // 9. Flying Acid Spit Lob Arcs, Thrown Grenades & .44 Magnum Piercing Traces
  for (let i = 0; i < acidProjectiles.length; i++) {
    const ap = acidProjectiles[i];
    if (!ap.active || ap.roomId !== room.id) continue;
    const total = ap.maxLife ?? 1.2;
    const u = 1 - clamp(ap.life / Math.max(0.1, total), 0, 1);
    const arcLift = Math.sin(u * Math.PI) * 16;

    // Predicted splash impact target ring on the floor while Acid Projectile is airborne
    if (ap.targetX !== undefined && ap.targetY !== undefined) {
      ctx.save();
      ctx.fillStyle = `rgba(132, 204, 22, ${0.14 + u * 0.16})`;
      ctx.beginPath();
      ctx.ellipse(ap.targetX, ap.targetY, 33, 21, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(167, 244, 50, ${0.48 + u * 0.34})`;
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(ap.targetX, ap.targetY, 34, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(ap.x, ap.y + 4, 5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#A7F432';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(ap.x, ap.y - arcLift, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 9b-pre. HOLD-TO-AIM UTILITY PREVIEW ZONES ([G] Hazard Amber 300px, [V] Bio-Crimson 150px, [T] Clinical Cyan 110px)
  const activeUAim: ActiveUtilityAimState | null =
    state.utilityAim ??
    (state.decoyAim?.active
      ? {
          kind: 'DECOY_G',
          startX: state.decoyAim.startX,
          startY: state.decoyAim.startY,
          targetX: state.decoyAim.targetX,
          targetY: state.decoyAim.targetY,
          aimAngle: Math.atan2(
            state.decoyAim.targetY - state.decoyAim.startY,
            state.decoyAim.targetX - state.decoyAim.startX,
          ),
        }
      : null);

  if (activeUAim) {
    const ua = activeUAim;
    const ctrlX = (ua.startX + ua.targetX) * 0.5;
    const ctrlY = Math.min(ua.startY, ua.targetY) - 52;
    const pulse = 0.65 + 0.35 * Math.sin(timeSec * 10);
    const themeHex =
      ua.kind === 'DECOY_G'
        ? '#F59E0B'
        : ua.kind === 'GRENADE_V'
          ? '#EF4444'
          : '#22D3EE';
    const themeRgb =
      ua.kind === 'DECOY_G'
        ? '245, 158, 11'
        : ua.kind === 'GRENADE_V'
          ? '239, 68, 68'
          : '34, 211, 238';

    ctx.save();
    // 1. Preview Zone Radius / Tripwire Span
    if (ua.kind === 'DECOY_G') {
      ctx.fillStyle = 'rgba(245, 158, 11, 0.07)';
      ctx.beginPath();
      ctx.arc(ua.targetX, ua.targetY, 300, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(ua.targetX, ua.targetY);
      ctx.rotate(timeSec * 0.42);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.72)';
      ctx.setLineDash([12, 8]);
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, 0, 300, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Dynamic Live Enemy Acoustic Scan -> WILL DISTRACT
      const crawlerMult = DIFFICULTY_SPECS[difficulty].crawlerAcousticMult;
      let segments: Segment2D[];
      let segCount: number;
      if (state.precomputedOccluders) {
        segments = state.precomputedOccluders.segments;
        segCount = state.precomputedOccluders.count;
      } else {
        const decoyObs = safeObstacles.filter((o) => {
          if (!o) return false;
          if (o.id === 'b2t_reactor_vines' && state.vinesCleared) return false;
          if (o.id === 'b207_bridge_gap' && state.b207BridgeLowered) return false;
          return true;
        });
        const built = buildOccluders(
          room.width,
          room.height,
          decoyObs,
          crates,
          room.id,
        );
        segments = built.segments;
        segCount = built.count;
      }
      for (let hIdx = 0; hIdx < husks.length; hIdx++) {
        const h = husks[hIdx];
        if (
          h.roomId !== room.id ||
          (h.ngPlusExtra && !ngPlusEscalationActive)
        ) {
          continue;
        }
        if (
          canEnemyHearDecoyAt(
            h,
            ua.targetX,
            ua.targetY,
            300,
            segments,
            segCount,
            crawlerMult,
          )
        ) {
          ctx.strokeStyle = `rgba(245, 158, 11, ${0.65 + pulse * 0.35})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(h.x, h.y, 26 + pulse * 4, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = 'rgba(12, 18, 28, 0.9)';
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 1.2;
          ctx.fillRect(h.x - 42, h.y - 82, 84, 15);
          ctx.strokeRect(h.x - 42, h.y - 82, 84, 15);
          ctx.fillStyle = '#F59E0B';
          ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
          ctx.textAlign = 'center';
          ctx.fillText('WILL DISTRACT', h.x, h.y - 71.5);
        }
      }
    } else if (ua.kind === 'GRENADE_V') {
      const previewBlastR = Math.max(80, state.grenadeBlastRadius ?? 150);
      ctx.fillStyle = `rgba(239, 68, 68, ${0.09 + pulse * 0.05})`;
      ctx.beginPath();
      ctx.arc(ua.targetX, ua.targetY, previewBlastR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(239, 68, 68, ${0.65 + pulse * 0.32})`;
      ctx.setLineDash([10, 6]);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(ua.targetX, ua.targetY, previewBlastR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Dynamic Live Enemy Blast Scan -> LETHAL BLAST
      for (let hIdx = 0; hIdx < husks.length; hIdx++) {
        const h = husks[hIdx];
        if (
          h.roomId !== room.id ||
          (h.ngPlusExtra && !ngPlusEscalationActive) ||
          h.state === 'DEAD' ||
          h.state === 'DOWNED_KNEE'
        ) {
          continue;
        }
        if (Math.hypot(h.x - ua.targetX, h.y - ua.targetY) <= previewBlastR) {
          ctx.strokeStyle = `rgba(239, 68, 68, ${0.7 + pulse * 0.3})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(h.x, h.y, 26 + pulse * 4, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = 'rgba(20, 6, 10, 0.92)';
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 1.2;
          ctx.fillRect(h.x - 40, h.y - 82, 80, 15);
          ctx.strokeRect(h.x - 40, h.y - 82, 80, 15);
          ctx.fillStyle = '#EF4444';
          ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
          ctx.textAlign = 'center';
          ctx.fillText('LETHAL BLAST', h.x, h.y - 71.5);
        }
      }
      const previewBosses: (PreviewBossTarget | null)[] = [
        room.id === 'b1_generator' && bossRuntime.goliath.active && !bossRuntime.goliath.defeated
          ? {x: bossRuntime.goliath.x, y: bossRuntime.goliath.y, r: 38}
          : null,
        room.id === 'b2_cryolab' && bossRuntime.hydra.active && !bossRuntime.hydra.defeated
          ? {x: bossRuntime.hydra.x, y: bossRuntime.hydra.y, r: 48}
          : null,
        (room.id === 'b2_elevator' || isDevSandboxRoom(room.id) || room.id.startsWith('ext_')) &&
        bossRuntime.apex.active &&
        !bossRuntime.apex.defeated
          ? {x: bossRuntime.apex.x, y: bossRuntime.apex.y, r: 40}
          : null,
      ];
      for (const pb of previewBosses) {
        if (!pb) continue;
        if (
          Math.hypot(pb.x - ua.targetX, pb.y - ua.targetY) <=
          previewBlastR + pb.r
        ) {
          ctx.strokeStyle = `rgba(239, 68, 68, ${0.72 + pulse * 0.28})`;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(pb.x, pb.y, pb.r + 6, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = 'rgba(20, 6, 10, 0.92)';
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 1.2;
          ctx.fillRect(pb.x - 40, pb.y - 102, 80, 15);
          ctx.strokeRect(pb.x - 40, pb.y - 102, 80, 15);
          ctx.fillStyle = '#EF4444';
          ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
          ctx.textAlign = 'center';
          ctx.fillText('LETHAL BLAST', pb.x, pb.y - 91.5);
        }
      }
    } else if (ua.kind === 'SNARE_T') {
      const perpX = -Math.sin(ua.aimAngle);
      const perpY = Math.cos(ua.aimAngle);
      const st1X = clamp(ua.targetX - perpX * 55, 28, room.width - 28);
      const st1Y = clamp(ua.targetY - perpY * 55, 28, room.height - 28);
      const st2X = clamp(ua.targetX + perpX * 55, 28, room.width - 28);
      const st2Y = clamp(ua.targetY + perpY * 55, 28, room.height - 28);

      ctx.strokeStyle = `rgba(34, 211, 238, ${0.35 + pulse * 0.28})`;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(st1X, st1Y);
      ctx.lineTo(st2X, st2Y);
      ctx.stroke();

      ctx.strokeStyle = '#22D3EE';
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(st1X, st1Y);
      ctx.lineTo(st2X, st2Y);
      ctx.stroke();
      ctx.setLineDash([]);

      for (const [sx, sy] of [
        [st1X, st1Y],
        [st2X, st2Y],
      ]) {
        ctx.fillStyle = 'rgba(34, 211, 238, 0.24)';
        ctx.strokeStyle = '#22D3EE';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(sx, sy, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // 2. Animated Curved Dotted Trajectory Arc
    ctx.save();
    ctx.strokeStyle = `rgba(${themeRgb}, ${0.72 + pulse * 0.25})`;
    ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = -timeSec * 32;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(ua.startX, ua.startY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, ua.targetX, ua.targetY);
    ctx.stroke();
    ctx.restore();

    // 3. Crisp Landing Crosshair + Telemetry Tag
    ctx.fillStyle = `rgba(${themeRgb}, 0.16)`;
    ctx.strokeStyle = themeHex;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(ua.targetX, ua.targetY, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(ua.targetX - 10, ua.targetY);
    ctx.lineTo(ua.targetX + 10, ua.targetY);
    ctx.moveTo(ua.targetX, ua.targetY - 10);
    ctx.lineTo(ua.targetX, ua.targetY + 10);
    ctx.stroke();

    const tagTxt =
      ua.kind === 'DECOY_G'
        ? 'LURE ZONE // 300PX'
        : ua.kind === 'GRENADE_V'
          ? `BLAST ZONE // ${Math.round(state.grenadeBlastRadius ?? 150)}PX`
          : 'TRIPWIRE SPAN // 110PX';
    ctx.font = "bold 9px 'JetBrains Mono', monospace";
    const tagW = measureCachedTextWidth(ctx, tagTxt) + 14;
    ctx.fillStyle = 'rgba(6, 9, 15, 0.9)';
    ctx.strokeStyle = themeHex;
    ctx.lineWidth = 1.3;
    ctx.fillRect(ua.targetX - tagW / 2, ua.targetY - 38, tagW, 16);
    ctx.strokeRect(ua.targetX - tagW / 2, ua.targetY - 38, tagW, 16);
    ctx.fillStyle = themeHex;
    ctx.textAlign = 'center';
    ctx.fillText(tagTxt, ua.targetX, ua.targetY - 27);
    ctx.restore();
  }

  for (let i = 0; i < thrownProjectiles.length; i++) {
    const tp = thrownProjectiles[i];
    if (!tp.active || tp.roomId !== room.id) continue;
    const arcY = Math.sin(tp.progress * Math.PI) * 38;
    const isBottle = tp.kind === 'acoustic_decoy';
    const canisterCol =
      tp.kind === 'cryo_canister'
        ? '#22D3EE'
        : isBottle || tp.kind === 'flashbang' || tp.kind === 'stun_overcharge_cell'
          ? '#67E8F9'
          : tp.kind === 'acid_round'
            ? '#A7F432'
            : tp.kind === 'incendiary_round'
              ? '#FB923C'
              : '#F4A261';

    ctx.save();
    // Parabolic smoke/vapor arc trail behind flying grenade canister or bottle
    const trailProg = Math.max(0, tp.progress - 0.18);
    const trailX = tp.startX + (tp.targetX - tp.startX) * trailProg;
    const trailY =
      tp.startY +
      (tp.targetY - tp.startY) * trailProg -
      Math.sin(trailProg * Math.PI) * 38;
    ctx.strokeStyle = isBottle ? '#E0F2FE' : canisterCol;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(trailX, trailY);
    ctx.lineTo(tp.x, tp.y - arcY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // Grounded canister shadow + target impact ring
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.ellipse(tp.x, tp.y + 3, 6, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle =
      isBottle || tp.kind === 'flashbang'
        ? 'rgba(103, 232, 249, 0.62)'
        : tp.kind === 'acid_round'
          ? 'rgba(167, 244, 50, 0.58)'
          : 'rgba(249, 115, 22, 0.58)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(tp.targetX, tp.targetY, 20, 0, Math.PI * 2);
    ctx.stroke();

    ctx.translate(tp.x, tp.y - arcY);
    ctx.rotate(tp.progress * 15);
    if (isBottle) {
      // Spinning cyan glass bottle silhouette
      ctx.fillStyle = '#082F49';
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-6.5, -3.5, 9, 7, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#67E8F9';
      ctx.fillRect(2.5, -1.8, 4.5, 3.6);
    } else {
      // Rotating 40mm / M67 / M84 Canister Body
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-6.5, -3.8, 13, 7.6, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = canisterCol;
      ctx.fillRect(-2.5, -2.6, 6.5, 5.2);
    }
    ctx.restore();
  }

  for (let i = 0; i < beamTraces.length; i++) {
    const bt = beamTraces[i];
    if (!bt.active || bt.roomId !== room.id) continue;
    const fade = Math.max(0, bt.life / bt.maxLife);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.strokeStyle = bt.color;
    ctx.lineWidth = bt.width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bt.x1, bt.y1);
    ctx.lineTo(bt.x2, bt.y2);
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(0.8, bt.width * 0.42);
    ctx.beginPath();
    ctx.moveTo(bt.x1, bt.y1);
    ctx.lineTo(bt.x2, bt.y2);
    ctx.stroke();
    ctx.restore();
  }

  // 9b. Hazard-Specific 2.5D Defeat Sequence World Effects (3.2s Slow-Mo)
  if (defeat) {
    const dtT = defeat.timerSec;
    const haz = defeat.hazardSource;

    // Dropped sidearm + Detached rolling shoulder flashlight on floor tiles
    if (
      (haz === 'HUSK' || haz === 'ARMORED_HUSK') &&
      defeat.detachedFlashlight?.active
    ) {
      const df = defeat.detachedFlashlight;
      // Dropped sidearm on tiles near collapse point
      if (dtT >= 1.05) {
        const gunFall = clamp((dtT - 1.05) / 0.3, 0, 1);
        const gx = player.x + Math.cos(defeat.hitAngle - 0.85) * (16 + gunFall * 14);
        const gy = player.y + Math.sin(defeat.hitAngle - 0.85) * (12 + gunFall * 10);
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(defeat.hitAngle + 0.65);
        const pistolImg = assets['pistol_9mm'];
        if (pistolImg && pistolImg.complete && pistolImg.naturalWidth > 0) {
          const ph = 15;
          const pw = ph * getConfig('assetPistolAspectRatio');
          ctx.drawImage(pistolImg, -pw * 0.5, -ph * 0.5, pw, ph);
        } else {
          drawCanvasItemIcon(ctx, 'pistol_9mm', 0, 0, 18);
        }
        ctx.restore();
      }

      // Detached rolling tactical flashlight cylinder
      ctx.save();
      ctx.translate(df.x, df.y);
      ctx.rotate(df.angle);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 11, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-9, -3, 18, 6, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = df.intensity > 0.15 ? '#FFF3B0' : '#334155';
      ctx.fillRect(7, -2.6, 2.8, 5.2);
      ctx.restore();
    }

    // SPITTER_ACID: Swirling emerald-green chemical vapor plumes rising around operative
    if (haz === 'SPITTER_ACID') {
      ctx.save();
      for (let p = 0; p < 14; p++) {
        const cycle = (dtT * 0.65 + p * 0.17) % 1;
        const swirl = dtT * 2.4 + p * 0.9;
        const rad = 14 + cycle * 28;
        const px = player.x + Math.cos(swirl) * rad * 0.85;
        const py = player.y - 6 - cycle * 66 + Math.sin(swirl) * 8;
        const puffR = Math.max(4, (1 - cycle * 0.45) * (10 + (p % 3) * 4));
        ctx.fillStyle =
          p % 3 === 0
            ? `rgba(16, 185, 129, ${(1 - cycle) * 0.34})`
            : p % 3 === 1
              ? `rgba(132, 204, 22, ${(1 - cycle) * 0.3})`
              : `rgba(167, 244, 50, ${(1 - cycle) * 0.24})`;
        ctx.beginPath();
        ctx.arc(px, py, puffR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // BLIND_CRAWLER: Sudden dark shadow pounce using real BlindCrawler_Enemy_Sheet + cyan/amber flashlight spark-out
    if (haz === 'BLIND_CRAWLER') {
      if (dtT < 1.15) {
        const pounceT = clamp(dtT / 0.56, 0, 1);
        const easeP = pounceT * pounceT;
        const startX = player.x - Math.cos(defeat.hitAngle) * 145;
        const startY = player.y - Math.sin(defeat.hitAngle) * 120 - 46;
        const cx = startX + (player.x - startX) * easeP;
        const cy =
          startY +
          (player.y - startY) * easeP -
          Math.sin(pounceT * Math.PI) * 32;
        const fadeShadow = dtT > 0.7 ? clamp(1 - (dtT - 0.7) / 0.45, 0, 1) : 1;

        renderEnemySprite(ctx, {
          variant: 'blind_crawler',
          x: cx,
          y: cy,
          drawSize: 82,
          action: 'ATTACK',
          facingRight: Math.cos(defeat.hitAngle) >= 0,
          silhouetteShade: false,
          glowingEyes: true,
          rimColor: '#F4A261',
          alpha: fadeShadow * 0.96,
          timeSec: dtT,
          assets,
        });
      }

      // Flashlight cyan/amber spark-out arcs (0.54s .. 1.35s)
      if (dtT >= 0.54 && dtT <= 1.38) {
        const spProg = (dtT - 0.54) / 0.84;
        const sx = defeat.detachedFlashlight?.x ?? player.x + 12;
        const sy = defeat.detachedFlashlight?.y ?? player.y - 24;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - spProg * 0.85);
        for (let a = 0; a < 7; a++) {
          const ang = a * 0.9 + dtT * 18;
          const r1 = 6 + (a % 2) * 5;
          const r2 = 18 + spProg * 24;
          ctx.strokeStyle = a % 2 === 0 ? '#67E8F9' : '#F4A261';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(
            sx + Math.cos(ang + 0.25) * r1,
            sy + Math.sin(ang + 0.25) * r1,
          );
          ctx.lineTo(sx + Math.cos(ang) * r2, sy + Math.sin(ang) * r2);
          ctx.stroke();
        }
        ctx.fillStyle = '#FFF3B0';
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1, 5 * (1 - spProg)), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // BIO_WARDEN / APEX_BIO_WARDEN: Heavy seismic shockwave ring
    if (
      (haz === 'BIO_WARDEN' || haz === 'APEX_BIO_WARDEN') &&
      dtT >= 0.06 &&
      dtT <= 1.25
    ) {
      const swProg = clamp((dtT - 0.06) / 1.1, 0, 1);
      const swRad = Math.max(8, 18 + swProg * 195);
      const swAlpha = clamp(1 - swProg, 0, 1);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 36, 66, ${swAlpha * 0.85})`;
      ctx.lineWidth = Math.max(1.5, 6 * (1 - swProg * 0.6));
      ctx.beginPath();
      ctx.ellipse(player.x, player.y, swRad, swRad * 0.64, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 243, 176, ${swAlpha * 0.55})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(
        player.x,
        player.y,
        swRad * 0.72,
        swRad * 0.46,
        0,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
      ctx.restore();
    }
  }

  // 9c. Quick-Heal [H] Rising Emerald-Cyan Bio-Mist Aura around Operative (450ms)
  if (!isDev87 && (state.healMistTimer ?? 0) > 0) {
    const hRatio = clamp((state.healMistTimer ?? 0) / 0.45, 0, 1);
    const rise = (1 - hRatio) * 34;
    const mistY = player.y - 18 - rise * 0.35;
    ctx.save();
    drawCachedGlowStamp(ctx, 'cyan', player.x, mistY, 36, 0.38 * hRatio);
    drawCachedGlowStamp(ctx, 'emerald', player.x, mistY, 34, 0.24 * hRatio);

    ctx.strokeStyle = `rgba(34, 211, 238, ${0.55 * hRatio})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(
      player.x,
      player.y - 6 - rise,
      22 * (1.15 - hRatio * 0.25),
      9,
      0,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
    ctx.restore();
  }

  // 10. Pooled Foreground Combat Particles
  for (let i = 0; i < particles.length; i++) {
    if (drawnParticles >= gfx.particleCap) break;
    const p = particles[i];
    if (!p.active || p.kind === 'blood_drip' || p.kind === 'water_ripple') {
      continue;
    }
    const rawRatio = p.life / Math.max(0.01, p.maxLife);
    const alpha =
      p.kind === 'shell' || p.kind === 'shell_red' || p.kind === 'frost_crystal'
        ? Math.max(0, Math.min(1, rawRatio * 2.2))
        : Math.max(0, Math.min(1, rawRatio));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.kind === 'shell') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.spin ?? (p.life * 22 + i));
      if (!drawPilotShellSprite(ctx, assets['weapons_atlas'] ?? assets['weapons_fx_pilot_atlas'])) {
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(-2.6, -1.2, 5.2, 2.4);
        ctx.fillStyle = '#FFF3B0';
        ctx.fillRect(-2.2, -0.9, 3.6, 0.9);
      }
    } else if (p.kind === 'shell_red') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.spin ?? (p.life * 19 + i));
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-3.2, -1.5, 4.4, 3.0);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(1.2, -1.5, 1.8, 3.0);
    } else if (p.kind === 'frost_crystal') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.spin ?? i * 0.9);
      const cs = Math.max(1.8, p.size);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(0, -cs);
      ctx.lineTo(cs * 0.72, 0);
      ctx.lineTo(0, cs);
      ctx.lineTo(-cs * 0.72, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === 'shock') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p.x - 3, p.y - 2);
      ctx.lineTo(p.x + 1, p.y + 2);
      ctx.lineTo(p.x + 4, p.y - 1);
      ctx.stroke();
    } else if (p.kind === 'glass_shard') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.life * 26 + i);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(-3.2, 1.4);
      ctx.lineTo(0.8, -2.8);
      ctx.lineTo(2.8, 1.8);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'heal_mist') {
      const mRad = Math.max(1.8, p.size * (1.2 - rawRatio * 0.35));
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, mRad, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.8, p.size), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    drawnParticles++;
  }

  // Diegetic World Progress Gauges on B1-03 Darkroom Bath & B2-05 Synthesis Centrifuge!
  if (
    room.id === 'b1_darkroom' &&
    (state.b1FilmDevelopPhase === 'DEVELOPING' ||
      state.b1FilmDevelopPhase === 'READY')
  ) {
    const isReady = state.b1FilmDevelopPhase === 'READY';
    const maxDev = Math.max(1, DIFFICULTY_SPECS[difficulty].darkroomDevelopSec || 90);
    const rem = Math.max(0, state.b1FilmDevelopSec ?? 0);
    const pct = isReady ? 1 : clamp((maxDev - rem) / maxDev, 0, 1);
    ctx.save();
    ctx.fillStyle = 'rgba(7, 11, 18, 0.92)';
    ctx.strokeStyle = isReady ? '#2EC4B6' : '#F4A261';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(101, 444, 144, 28, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(109, 462, 128, 5);
    ctx.fillStyle = isReady ? '#2EC4B6' : '#F4A261';
    ctx.fillRect(109, 462, Math.round(128 * pct), 5);

    ctx.fillStyle = isReady ? '#2EC4B6' : '#FFF3B0';
    ctx.font = "bold 9px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText(
      isReady
        ? 'PHOTO READY [E]'
        : `BATH ${formatTime(Math.ceil(rem))} (${Math.round(pct * 100)}%)`,
      173,
      457,
    );
    ctx.restore();
  }

  if (
    room.id === 'b2_cryolab' &&
    (state.b2SynthCyclePhase === 'DISTILLING' ||
      state.b2SynthCyclePhase === 'READY')
  ) {
    const isReady = state.b2SynthCyclePhase === 'READY';
    const maxSynth = Math.max(1, DIFFICULTY_SPECS[difficulty].cryoSynthCycleSec || 120);
    const rem = Math.max(0, state.b2SynthCycleSec ?? 0);
    const pct = isReady ? 1 : clamp((maxSynth - rem) / maxSynth, 0, 1);
    ctx.save();
    if (!isReady) {
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const spin = timeSec * 5.2;
      ctx.arc(855, 129, 26, spin, spin + Math.PI * 1.25);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(5, 13, 22, 0.94)';
    ctx.strokeStyle = isReady ? '#2EC4B6' : '#67E8F9';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(775, 58, 160, 30, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(783, 78, 144, 5);
    ctx.fillStyle = isReady ? '#2EC4B6' : '#67E8F9';
    ctx.fillRect(783, 78, Math.round(144 * pct), 5);

    ctx.fillStyle = isReady ? '#2EC4B6' : '#FFF3B0';
    ctx.font = "bold 9px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText(
      isReady
        ? 'NEUTRALIZER READY [E]'
        : `DISTILL ${formatTime(Math.ceil(rem))} (${Math.round(pct * 100)}%)`,
      855,
      72,
    );
    ctx.restore();
  }

  if (isDev87 && dev87BeatInfo) {
    // LAYER 4 (High Canopy & Perimeter Only):
    // 1. Hanging Amber & Magenta Bar Pendant Lamps over Left Bar & Right Velvet Booths
    ctx.save();
    for (let side = 0; side < 2; side++) {
      const lampX = side === 0 ? 78 : 1122;
      const lampCol = side === 0 ? '#F59E0B' : '#EC4899';
      for (let k = 0; k < 3; k++) {
        const ly = 268 + k * 122;
        ctx.fillStyle = side === 0 ? 'rgba(245, 158, 11, 0.16)' : 'rgba(236, 72, 153, 0.16)';
        ctx.beginPath();
        ctx.arc(lampX, ly, 22, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0F172A';
        ctx.strokeStyle = lampCol;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(lampX, ly, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(lampX, ly, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 2. Corner Stage Cold-Spark Fountain Emitters at (245, 222) and (955, 222)
    ctx.save();
    for (const fx of [245, 955]) {
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.4;
      ctx.fillRect(fx - 8, 218, 16, 8);
      ctx.strokeRect(fx - 8, 218, 16, 8);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(fx - 3, 216, 6, 3);
    }
    ctx.restore();

    // 3. Upper-Air Indoor Firework Bursts & Corner Cold-Spark Fountains (`state.dev87FireworkPool`)
    const fwPool = state.dev87FireworkPool;
    if (fwPool && fwPool.length > 0) {
      ctx.save();
      for (let i = 0; i < fwPool.length; i++) {
        const sp = fwPool[i];
        if (!sp.active) continue;
        const fade = clamp((sp.life / Math.max(0.1, sp.maxLife)) * 1.8, 0, 1);
        ctx.globalAlpha = fade;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, Math.max(0.8, sp.size * (sp.kind === 'burst' ? 1.0 : 0.85)), 0, Math.PI * 2);
        ctx.fill();
        if (sp.kind === 'burst') {
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(sp.x, sp.y);
          ctx.lineTo(sp.x - sp.vx * 0.045, sp.y - sp.vy * 0.045);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 4. Glowing Neon Butterflies (`state.dev87ButterflyPool`, 16 pooled animated flapping butterflies)
    const butterflies = state.dev87ButterflyPool;
    if (butterflies && butterflies.length > 0) {
      ctx.save();
      for (let i = 0; i < butterflies.length; i++) {
        const bf = butterflies[i];
        const wingSpan = Math.max(0.22, Math.abs(Math.sin(bf.flapPhase)));
        const moveAng = Math.atan2(bf.vy, bf.vx);
        const w = bf.size * wingSpan;
        const h = bf.size;

        ctx.save();
        ctx.translate(bf.x, bf.y);
        ctx.rotate(
          Number.isFinite(moveAng) && Math.hypot(bf.vx, bf.vy) > 6
            ? moveAng + Math.PI * 0.5
            : Math.sin(bf.figurePhase) * 0.28,
        );

        ctx.globalAlpha = 0.22;
        ctx.fillStyle = bf.color;
        ctx.beginPath();
        ctx.arc(0, 0, bf.size * 1.35, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.92;
        ctx.fillStyle = bf.color;
        ctx.beginPath();
        ctx.ellipse(-w * 0.65, -h * 0.15, Math.max(1.2, w * 0.65), Math.max(1.5, h * 0.52), -0.25, 0, Math.PI * 2);
        ctx.ellipse(w * 0.65, -h * 0.15, Math.max(1.2, w * 0.65), Math.max(1.5, h * 0.52), 0.25, 0, Math.PI * 2);
        ctx.ellipse(-w * 0.48, h * 0.35, Math.max(1.0, w * 0.45), Math.max(1.2, h * 0.36), 0.3, 0, Math.PI * 2);
        ctx.ellipse(w * 0.48, h * 0.35, Math.max(1.0, w * 0.45), Math.max(1.2, h * 0.36), -0.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(-0.8, -h * 0.45, 1.6, h * 0.9);
        ctx.restore();
      }
      ctx.restore();
    }

    // 5. Perimeter/Edge Confetti Pool (clamped out of character face areas)
    const confetti = state.dev87ConfettiPool;
    if (confetti && confetti.length > 0) {
      ctx.save();
      for (let i = 0; i < confetti.length; i++) {
        const p = confetti[i];
        if (!p.active) continue;
        const fade = clamp((p.life / Math.max(0.1, p.maxLife)) * 2.2, 0, 1);
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.sizeW * 0.5, -p.sizeH * 0.5, p.sizeW, p.sizeH);
        ctx.restore();
      }
      ctx.restore();
    }

    // 6. Floating `♪` / `♫` Musical Notes from `dev87NotesPool`
    const notesPool = state.dev87NotesPool;
    if (notesPool && notesPool.length > 0) {
      ctx.save();
      ctx.font = "bold 14px 'JetBrains Mono', monospace";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < notesPool.length; i++) {
        const nt = notesPool[i];
        if (!nt.active) continue;
        const fade = clamp((nt.life / Math.max(0.1, nt.maxLife)) * 1.6, 0, 1);
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(nt.x, nt.y);
        ctx.scale(nt.scale, nt.scale);
        ctx.fillStyle = nt.color;
        ctx.fillText(nt.glyph, 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }
  }

  ctx.restore(); // End world space

  // ===========================================================================
  // 11. REAL-TIME 2D RAYCAST DARKNESS MASK & 4-STATE TACTICAL FLASHLIGHT (2.0x / 2.2x ZOOM)
  // ===========================================================================
  const lightScale = gfx.lightResScale;
  const lightSurface = isDev87
    ? null
    : ensureLightCanvas(canvasWidth, canvasHeight, lightScale);
  if (lightSurface) {
    const lCtx = lightSurface.ctx;
    lCtx.setTransform(1, 0, 0, 1, 0, 0);
    lCtx.clearRect(0, 0, lightSurface.cvs.width, lightSurface.cvs.height);
    lCtx.setTransform(lightScale, 0, 0, lightScale, 0, 0);
    lCtx.globalCompositeOperation = 'source-over';
    lCtx.fillStyle = `rgba(7, 9, 13, ${effectiveAmbientDarkness})`;
    lCtx.fillRect(0, 0, canvasWidth, canvasHeight);

    lCtx.save();
    lCtx.scale(zoom, zoom);
    lCtx.translate(-camX, -camY);
    lCtx.globalCompositeOperation = 'destination-out';

    const nvgActive = Boolean(player.passiveNightVision && fState === 'OFF');
    const auraR = nvgActive
      ? 235
      : fState === 'EMERGENCY_RED'
        ? 98
        : blackoutActive && fState === 'OFF'
          ? 44
          : Math.max(18, getConfig('ambientAuraRadius'));
    const auraOx = Number.isFinite(effectiveConeOriginX)
      ? effectiveConeOriginX
      : player.x;
    const auraOy = Number.isFinite(effectiveConeOriginY)
      ? effectiveConeOriginY
      : player.y - 36;
    if (Number.isFinite(auraOx) && Number.isFinite(auraOy)) {
      drawCachedGlowStamp(
        lCtx,
        'white',
        auraOx,
        auraOy,
        auraR,
        fState === 'EMERGENCY_RED' ? 0.96 : 0.92,
      );
    }

    // STATE 1 (High-Output) & STATE 2 (Low-Battery Dim/Flicker) Raycast Cone / 360° Lighter Pool
    if (
      (fState === 'HIGH_OUTPUT' || fState === 'LOW_FLICKER') &&
      conePointCount >= 3 &&
      fIntensity > 0.04
    ) {
      const range = Math.max(20, effectiveRange);
      if (
        Number.isFinite(effectiveConeOriginX) &&
        Number.isFinite(effectiveConeOriginY)
      ) {
        lCtx.save();
        lCtx.beginPath();
        lCtx.moveTo(conePoints[0].x, conePoints[0].y + sprintLightBobY);
        for (let i = 1; i < conePointCount; i++) {
          lLineSafe(lCtx, conePoints[i].x, conePoints[i].y + sprintLightBobY);
        }
        lCtx.closePath();
        lCtx.clip();

        if (isElenaOperative) {
          const peakAlpha =
            fState === 'LOW_FLICKER'
              ? clamp(0.86 * fIntensity, 0.14, 0.92)
              : 1.0;
          drawCachedGlowStamp(
            lCtx,
            'white',
            effectiveConeOriginX,
            effectiveConeOriginY,
            range,
            peakAlpha,
          );
          drawCachedGlowStamp(
            lCtx,
            'white',
            effectiveConeOriginX,
            effectiveConeOriginY,
            range * 0.72,
            peakAlpha * 0.85,
          );
        } else {
          const peakAlpha =
            fState === 'LOW_FLICKER'
              ? clamp(0.86 * fIntensity, 0.12, 0.9)
              : 1.0;
          drawCachedGlowStamp(
            lCtx,
            'white',
            effectiveConeOriginX,
            effectiveConeOriginY,
            range,
            peakAlpha,
          );
          drawCachedGlowStamp(
            lCtx,
            'white',
            effectiveConeOriginX,
            effectiveConeOriginY,
            range * 0.72,
            peakAlpha * clamp(0.88 * (1 + (clarityMult - 1) * 0.25), 0.88, 0.98),
          );

          // STATE 4 (Cracked Lens): Re-deposit spiderweb fracture shadow lines back onto darkness mask!
          if (lensCracked && gfx.enableVignetteFractures) {
            lCtx.globalCompositeOperation = 'source-over';
            drawCrackedLensFractures(
              lCtx,
              effectiveConeOriginX,
              effectiveConeOriginY,
              coneBeamAngle,
              effectiveHalfAngle,
              range,
              0.55 * effectiveAmbientDarkness,
            );
            lCtx.globalCompositeOperation = 'destination-out';
          }
        }
        lCtx.restore();
      }
    }

    // Firearm Muzzle Flash Illumination
    if (
      player.muzzleFlashTimer > 0 &&
      Number.isFinite(effectiveLaserOriginX) &&
      Number.isFinite(effectiveLaserOriginY)
    ) {
      const mfR = player.equippedWeapon === 'revolver_38' ? 285 : 245;
      drawCachedGlowStamp(
        lCtx,
        'white',
        effectiveLaserOriginX,
        effectiveLaserOriginY,
        mfR,
        0.97,
      );
    }

    // Ceiling Emergency Lights (Frustum-Culled & Extinguished during Hardcore Corridor Blackouts!)
    for (let i = 0; i < effectiveLights.length; i++) {
      const lt = effectiveLights[i];
      if (!Number.isFinite(lt.x) || !Number.isFinite(lt.y)) continue;
      const flick =
        0.78 +
        0.22 *
          Math.sin(timeSec * lt.flickerSpeed + lt.flickerPhase) *
          Math.cos(timeSec * (lt.flickerSpeed * 0.37));
      const r = Math.max(10, lt.radius * flick);
      if (
        !isRectInViewportFrustum(
          camX,
          camY,
          canvasWidth,
          canvasHeight,
          zoom,
          lt.x - r,
          lt.y - r,
          r * 2,
          r * 2,
          120,
        )
      ) {
        continue;
      }
      drawCachedGlowStamp(
        lCtx,
        'white',
        lt.x,
        lt.y,
        r,
        Math.min(0.95, lt.intensity * 1.65),
      );
    }

    // Emissive Weakpoint Cut-Through Glows on Mutants & Bosses (Cached Stamp + Frustum Culled)
    const punchEmissive = (
      wx: number,
      wy: number,
      rad: number,
      strength = 0.72,
    ) => {
      const r = Math.max(6, rad);
      if (
        !Number.isFinite(wx) ||
        !Number.isFinite(wy) ||
        !isRectInViewportFrustum(
          camX,
          camY,
          canvasWidth,
          canvasHeight,
          zoom,
          wx - r,
          wy - r,
          r * 2,
          r * 2,
          120,
        )
      ) {
        return;
      }
      drawCachedGlowStamp(lCtx, 'white', wx, wy, r, strength);
    };

    for (let i = 0; i < husks.length; i++) {
      const h = husks[i];
      if (
        h.roomId !== room.id ||
        (h.ngPlusExtra && !ngPlusEscalationActive) ||
        h.state === 'DEAD'
      ) {
        continue;
      }
      if (h.variant === 'acid_spitter') {
        punchEmissive(h.x, h.y, 44, 0.72);
      } else if (h.variant === 'bio_warden') {
        punchEmissive(h.x, h.y, 58, 0.8);
      } else if (h.variant === 'blind_crawler') {
        punchEmissive(h.x, h.y, 26, 0.5);
      }
    }

    if (
      state.partnerAlly &&
      state.partnerAlly.activeInRoom &&
      Number.isFinite(state.partnerAlly.x) &&
      Number.isFinite(state.partnerAlly.y)
    ) {
      punchEmissive(state.partnerAlly.x, state.partnerAlly.y, 76, 0.82);
    }
    if (
      room.id === 'b2_tunnels' &&
      state.b207AcidCheckPhase === 'DOWNED_ACID'
    ) {
      punchEmissive(
        B207_DOWNED_PARTNER_POS.x,
        B207_DOWNED_PARTNER_POS.y,
        78,
        0.88,
      );
    }
    if (room.id === 'b2_reactor' && state.b213SnarePhase === 'SNARED') {
      punchEmissive(B213_SNARE_CYST_POS.x, B213_SNARE_CYST_POS.y, 82, 0.94);
    }

    if (
      room.id === 'b2_reactor' &&
      state.b213SiegePhase === 'ACTIVE' &&
      state.b213Tendrils
    ) {
      for (const td of state.b213Tendrils) {
        if (td.active) {
          punchEmissive(td.cystX, td.cystY, 58, 0.88);
        }
      }
    }

    if (isDevSandboxRoom(room.id)) {
      for (let i = 0; i < DEV_RETRO_RELAYS.length; i++) {
        const rl = DEV_RETRO_RELAYS[i];
        if (rl.roomId === room.id) {
          punchEmissive(rl.x, rl.y, 72, 0.86);
        }
      }
      if (room.id === 'dev_87') {
        punchEmissive(600, 140, 210, 0.94);
        punchEmissive(600, 420, 270, 0.96);
        for (let i = 0; i < DEV_87_DANCERS.length; i++) {
          const dc = DEV_87_DANCERS[i];
          punchEmissive(dc.x, dc.y - 24, 92, 0.88);
        }
      } else if (room.id === 'dev_stage') {
        punchEmissive(
          DEV_MRLUKE_CAMEO_POS.x,
          DEV_MRLUKE_CAMEO_POS.y - 20,
          76,
          0.84,
        );
        for (let i = 0; i < DEV_BAY3_CAST_SHOWCASE.length; i++) {
          const ped = DEV_BAY3_CAST_SHOWCASE[i];
          punchEmissive(ped.x, ped.y - 20, 72, 0.78);
        }
        const cbStage = DEV_COMMENTARY_BEACONS[3];
        if (cbStage) punchEmissive(cbStage.x, cbStage.y, 64, 0.85);
      } else if (room.id === 'dev_sandbox') {
        for (let i = 0; i < DEV_OPTICS_TIER_PLINTHS.length; i++) {
          const pl = DEV_OPTICS_TIER_PLINTHS[i];
          punchEmissive(pl.x, pl.y, 56, 0.8);
        }
        const cbHub = DEV_COMMENTARY_BEACONS[0];
        if (cbHub) punchEmissive(cbHub.x, cbHub.y, 64, 0.85);
      } else if (room.id === 'dev_range') {
        for (let i = 0; i < DEV_RANGE_WEAPON_PEDESTALS.length; i++) {
          const wp = DEV_RANGE_WEAPON_PEDESTALS[i];
          punchEmissive(wp.x, wp.y, 54, 0.78);
        }
        for (let i = 0; i < DEV_UTILITY_TARGETS.length; i++) {
          const ut = DEV_UTILITY_TARGETS[i];
          punchEmissive(ut.x, ut.y, 58, 0.76);
        }
        const cbRange = DEV_COMMENTARY_BEACONS[2];
        if (cbRange) punchEmissive(cbRange.x, cbRange.y, 64, 0.85);
      } else if (room.id === 'dev_arena') {
        const cbArena = DEV_COMMENTARY_BEACONS[1];
        if (cbArena) punchEmissive(cbArena.x, cbArena.y, 64, 0.85);
      }
    }

    if (
      room.id === 'b1_darkroom' &&
      (state.b1FilmDevelopPhase === 'DEVELOPING' ||
        state.b1FilmDevelopPhase === 'READY')
    ) {
      punchEmissive(173, 505, 72, 0.85);
    }
    if (
      room.id === 'b2_cryolab' &&
      (state.b2SynthCyclePhase === 'DISTILLING' ||
        state.b2SynthCyclePhase === 'READY')
    ) {
      punchEmissive(855, 130, 86, 0.88);
    }

    // Zone 1 & Zone 2 Micro-Cutscene Window & Prop Cut-Through Illumination
    if (room.id === 'f1_quarantine') {
      punchEmissive(1015, 102, 165, state.f108TurretPoweredDown ? 0.72 : 0.94);
    } else if (room.id === 'security') {
      punchEmissive(
        1155,
        390,
        185,
        state.partnerSightingPhase === 'SEALED' ? 0.58 : 0.94,
      );
    } else if (
      room.id === 'greenhouse' &&
      state.activeCutsceneId === 'scene_01_arrival'
    ) {
      punchEmissive(338, 296, 95, 0.88);
    } else if (
      room.id === 'reception' &&
      state.activeCutsceneId === 'scene_01_arrival'
    ) {
      punchEmissive(365, 675, 115, 0.85);
    } else if (room.id === 'b1_airlock') {
      if (state.activeCutsceneId === 'scene_04_b1_uplink') {
        punchEmissive(695, 682, 115, 0.88);
      }
      if (
        state.activeCutsceneId === 'scene_b1_airlock_bulkhead' ||
        state.activeCutsceneId === 'defeat_2a_b105_shutter'
      ) {
        punchEmissive(1095, 395, 250, 0.95);
      }
      if (state.activeCutsceneId === 'preview_shot_05_tremor') {
        punchEmissive(560, 460, 220, 0.9);
      }
      if (state.activeCutsceneId === 'scene_b1_airlock_trust') {
        const ambStr =
          0.84 + 0.1 * Math.sin(timeSec * 14.5) * Math.cos(timeSec * 5.2);
        punchEmissive(924, 450, 165, ambStr);
      }
      punchEmissive(
        820,
        75,
        175,
        state.activeCutsceneId === 'scene_05_biowarden_reveal' ? 0.96 : 0.72,
      );
    } else if (
      room.id === 'b1_operating_theater' &&
      (state.activeCutsceneId === 'scene_06_b1_theater_distraction' ||
        state.b1TheaterPhase === 'ACTIVE_WINDOW')
    ) {
      punchEmissive(585, 345, 220, 0.9);
    } else if (
      room.id === 'b2_freight_landing' &&
      state.activeCutsceneId === 'scene_07_b2_reunion'
    ) {
      punchEmissive(445, 395, 195, 0.92);
    } else if (
      room.id === 'b2_reactor' &&
      state.activeCutsceneId === 'scene_08_b2_core_injection'
    ) {
      punchEmissive(710, 625, 210, 0.94);
      punchEmissive(710, 480, 230, 0.85);
      punchEmissive(560, 585, 175, 0.92);
    } else if (
      room.id === 'b2_coolant_tower' &&
      state.activeCutsceneId === 'scene_b214_pre_elevator_pact'
    ) {
      punchEmissive(910, 334, 210, 0.92);
      punchEmissive(1045, 330, 155, 0.88);
    } else if (room.id === 'b2_ventilation_bay') {
      punchEmissive(
        530,
        584,
        state.activeCutsceneId === 'scene_b208_frozen_corporal' ? 195 : 105,
        0.9,
      );
    } else if (room.id === 'b2_reagent_store') {
      punchEmissive(
        234,
        594,
        state.activeCutsceneId === 'scene_b204_stage_one_purge' ? 195 : 105,
        0.9,
      );
    } else if (
      room.id === 'b2_elevator' &&
      (state.activeCutsceneId === 'scene_09_b2_elevator_boss' ||
        state.activeCutsceneId === 'preview_shot_04_low_angle')
    ) {
      punchEmissive(580, 420, 240, 0.94);
    } else if (
      room.id === 'b1_operating_theater' &&
      (state.activeCutsceneId === 'scene_b112_sterilizer_diversion' ||
        state.activeCutsceneId === 'defeat_2b_b112_steam')
    ) {
      punchEmissive(600, 385, 250, 0.95);
    } else if (
      room.id === 'b2_tunnels' &&
      (state.activeCutsceneId === 'scene_b207_drawbridge_sacrifice' ||
        state.activeCutsceneId === 'defeat_2c_b2_partner_down')
    ) {
      punchEmissive(904, 472, 230, 0.94);
      punchEmissive(1040, 445, 210, 0.88);
    } else if (
      room.id === 'b2_reactor' &&
      state.activeCutsceneId === 'scene_b213_valve_sacrifice'
    ) {
      punchEmissive(575, 595, 240, 0.95);
      punchEmissive(710, 520, 240, 0.88);
    }

    if (room.id === 'b1_generator' && !bossRuntime.goliath.defeated) {
      punchEmissive(bossRuntime.goliath.x, bossRuntime.goliath.y, 72, 0.82);
    } else if (room.id === 'b2_cryolab' && !bossRuntime.hydra.defeated) {
      punchEmissive(bossRuntime.hydra.x, bossRuntime.hydra.y, 88, 0.85);
    } else if (
      (room.id === 'b2_elevator' ||
        ((isDevSandboxRoom(room.id) || room.id.startsWith('ext_')) &&
          bossRuntime.apex.active)) &&
      !bossRuntime.apex.defeated
    ) {
      punchEmissive(bossRuntime.apex.x, bossRuntime.apex.y, 78, 0.86);
      if (bossRuntime.apex.railgunDropped) {
        punchEmissive(
          bossRuntime.apex.railgunX,
          bossRuntime.apex.railgunY,
          64,
          0.9,
        );
      }
    }

    for (let i = 0; i < loreCollectibles.length; i++) {
      const lc = loreCollectibles[i];
      if (lc.collected || lc.roomId !== room.id) continue;
      if (lc.propKind !== 'crt_email' && lc.propKind !== 'cassette') continue;
      punchEmissive(lc.x, lc.y, lc.propKind === 'crt_email' ? 46 : 30, 0.75);
    }

    // Subtle cut-through glow on Interactive Room Lure Panels, Sound Ripples, Armed Grenades, Snares & Active Utility Aim
    const extPylonsLight = state.extractionTimePylons ?? [];
    for (let i = 0; i < extPylonsLight.length; i++) {
      const py = extPylonsLight[i];
      if (py.collected || py.roomId !== room.id) continue;
      punchEmissive(py.x, py.y - 8, 72, 0.86);
    }
    const extRelaysLight =
      state.extractionState?.securityRelays ??
      state.extractionSecurityRelays ??
      [];
    for (let i = 0; i < extRelaysLight.length; i++) {
      const rl = extRelaysLight[i];
      punchEmissive(
        rl.x,
        rl.y,
        Math.max(88, (rl.radius || 64) + 24),
        rl.synced ? 0.9 : 0.78,
      );
    }
    const extHazardsLight = state.extractionHazards ?? [];
    for (let i = 0; i < extHazardsLight.length; i++) {
      const hz = extHazardsLight[i];
      if (hz.roomId !== room.id) continue;
      punchEmissive(
        hz.x,
        hz.y,
        hz.activeTimer > 0 ? Math.max(150, hz.radius || 185) : 68,
        hz.activeTimer > 0 ? 0.92 : 0.74,
      );
    }
    if (extBp) {
      for (let gIdx = 0; gIdx < extBp.spawnGates.length; gIdx++) {
        const gt = extBp.spawnGates[gIdx];
        punchEmissive(gt.x, gt.y, 64, 0.52);
      }
      punchEmissive(extBp.extractionZone.x, extBp.extractionZone.y, 92, 0.6);
    }
    if (state.extractionSupplyDrop?.active && !state.extractionSupplyDrop.collected) {
      punchEmissive(state.extractionSupplyDrop.x, state.extractionSupplyDrop.y, 110, 0.88);
    }
    if (state.extractionFlare?.active) {
      punchEmissive(state.extractionFlare.x, state.extractionFlare.y, 145, 0.94);
    }
    for (let i = 0; i < roomLures.length; i++) {
      const lp = roomLures[i];
      if (lp.roomId !== room.id) continue;
      punchEmissive(lp.x, lp.y, lp.fuseTimer > 0 ? 52 : 34, lp.fuseTimer > 0 ? 0.85 : 0.62);
    }
    for (let i = 0; i < soundRings.length; i++) {
      const sr = soundRings[i];
      if (!sr.active || sr.roomId !== room.id || (sr.delaySec ?? 0) > 0) continue;
      const fade = clamp(sr.life / Math.max(0.05, sr.maxLife), 0, 1);
      punchEmissive(sr.x, sr.y, Math.min(260, sr.maxRadius * 0.85), fade * 0.55);
    }
    for (let i = 0; i < roomSnares.length; i++) {
      const sn = roomSnares[i];
      if (sn.roomId === room.id && (sn.armed || sn.triggeredFlashTimer > 0)) {
        punchEmissive(sn.x, sn.y, 72, 0.72);
      }
    }
    for (let i = 0; i < roomGrenades.length; i++) {
      const ag = roomGrenades[i];
      if (ag.roomId === room.id) {
        punchEmissive(ag.x, ag.y, 130, 0.78);
      }
    }
    if (activeUAim) {
      punchEmissive(
        activeUAim.targetX,
        activeUAim.targetY,
        activeUAim.kind === 'DECOY_G' ? 280 : activeUAim.kind === 'GRENADE_V' ? 165 : 120,
        0.74,
      );
    }

    lCtx.restore();
    lCtx.globalCompositeOperation = 'source-over';
    if (lightSurface.cvs.width > 0 && lightSurface.cvs.height > 0) {
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(lightSurface.cvs, 0, 0, canvasWidth, canvasHeight);
      ctx.restore();
    }
  }

  // ===========================================================================
  // 12. 4-STATE TACTICAL FLASHLIGHT VOLUMETRIC TINT & MULTI-PLANE ATMOSPHERIC PARTICLES
  // ===========================================================================
  ctx.save();
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);

  if (
    !isDev87 &&
    (fState === 'HIGH_OUTPUT' || fState === 'LOW_FLICKER') &&
    conePointCount >= 3 &&
    fIntensity > 0.04
  ) {
    const range = Math.max(20, effectiveRange);
    if (
      Number.isFinite(effectiveConeOriginX) &&
      Number.isFinite(effectiveConeOriginY)
    ) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(conePoints[0].x, conePoints[0].y + sprintLightBobY);
      for (let i = 1; i < conePointCount; i++) {
        lLineSafe(ctx, conePoints[i].x, conePoints[i].y + sprintLightBobY);
      }
      ctx.closePath();
      ctx.clip();

      if (isElenaOperative) {
        const flickStrength = clamp(
          fIntensity *
            (0.95 +
              Math.sin(timeSec * 9.5) * 0.05 +
              Math.sin(timeSec * 23.0) * 0.03),
          0.08,
          1.15,
        );
        const flameGlowKey: GlowColorKey =
          fState === 'LOW_FLICKER'
            ? 'amber'
            : tierOptics.id === 'sealed_hazmat'
              ? 'cyan'
              : tierOptics.id === 'shadow_spec_ops'
                ? 'violet'
                : 'amber';
        drawCachedGlowStamp(
          ctx,
          flameGlowKey,
          effectiveConeOriginX,
          effectiveConeOriginY,
          range,
          clamp(0.28 * flickStrength, 0.04, 0.36),
        );
        drawCachedGlowStamp(
          ctx,
          'white',
          effectiveConeOriginX,
          effectiveConeOriginY,
          range * 0.45,
          clamp(0.14 * flickStrength, 0.02, 0.2),
        );
      } else {
        const beamGlowKey: GlowColorKey =
          fState === 'LOW_FLICKER'
            ? 'amber'
            : tierOptics.id === 'retro_1998' || tierOptics.id === 'noir_1920s'
              ? 'amber'
              : tierOptics.id === 'sealed_hazmat'
                ? 'cyan'
                : tierOptics.id === 'shadow_spec_ops'
                  ? 'indigo'
                  : 'white';
        const beamAlphaBoost = clamp(0.22 * fIntensity * clarityMult, 0.05, 0.42);
        drawCachedGlowStamp(
          ctx,
          beamGlowKey,
          effectiveConeOriginX,
          effectiveConeOriginY,
          range,
          beamAlphaBoost,
        );

        if (lensCracked && gfx.enableVignetteFractures) {
          drawCrackedLensFractures(
            ctx,
            effectiveConeOriginX,
            effectiveConeOriginY,
            coneBeamAngle,
            effectiveHalfAngle,
            range,
            0.36 * fIntensity,
          );
        }
      }
      ctx.restore();
      if (
        !isDev87 &&
        canUseVance8DirPilot({
          operativeId: player.operativeId,
          equippedWeapon:
            defeat && defeat.timerSec >= 0.8
              ? 'unarmed'
              : player.equippedWeapon,
          isDying: Boolean(player.isDying || player.hp <= 0),
          hp: player.hp,
          isStealthActive: Boolean(player.isStealthActive),
          isReloading: player.reloadTimer > 0,
          hurtTimer: player.damageFlashTimer,
          knifeSlashTimer: player.knifeSlashTimer,
          playerAction: player.playerAction,
          assets,
        }) &&
        computeVancePilotOpticsWorld(player.x, player.y, coneBeamAngle, {
          operativeId: player.operativeId,
          equippedWeapon: player.equippedWeapon,
          bioScannerActive: Boolean(player.bioScannerActive),
          flashlightOn: player.flashlightOn,
          moveSpeedRatio: player.moveSpeedRatio,
          isSprinting: Boolean(player.isSprinting),
          playerAction: player.playerAction,
          isFocusing: Boolean(player.isFocusing),
          isDying: Boolean(defeat?.active),
          deathElapsedSec: defeat?.timerSec,
          hp: player.hp,
          maxHp: player.maxHp,
          isStealthActive: Boolean(player.isStealthActive),
          recoilTimer: player.recoilTimer ?? 0,
          muzzleFlashTimer: player.muzzleFlashTimer ?? 0,
          animTime: timeSec,
        }).zLayer === 'back'
      ) {
        drawVancePilotBodyOnly(ctx, {
          operativeId: player.operativeId,
          equippedWeapon:
            defeat && defeat.timerSec >= 0.8
              ? 'unarmed'
              : player.equippedWeapon,
          x: player.x,
          y: player.y,
          aimAngle: coneBeamAngle,
          moveSpeedRatio: player.moveSpeedRatio,
          isSprinting: Boolean(player.isSprinting),
          playerAction: player.playerAction,
          isFocusing: Boolean(player.isFocusing),
          isDying: Boolean(defeat?.active),
          deathElapsedSec: defeat?.timerSec,
          hp: player.hp,
          maxHp: player.maxHp,
          isStealthActive: Boolean(player.isStealthActive),
          recoilTimer: player.recoilTimer ?? 0,
          muzzleFlashTimer: player.muzzleFlashTimer ?? 0,
          knifeSlashTimer: player.knifeSlashTimer,
          knifeSlashDurationSec: player.knifeSlashDurationSec,
          animTime: timeSec,
          assets,
        });
      }
    }
  } else if (!isDev87 && fState === 'OFF' && player.passiveNightVision) {
    if (
      Number.isFinite(effectiveConeOriginX) &&
      Number.isFinite(effectiveConeOriginY)
    ) {
      ctx.save();
      drawCachedGlowStamp(
        ctx,
        'emerald',
        effectiveConeOriginX,
        effectiveConeOriginY,
        235,
        0.16,
      );
      drawCachedGlowStamp(
        ctx,
        'crimson',
        effectiveConeOriginX,
        effectiveConeOriginY,
        210,
        0.08,
      );

      ctx.strokeStyle = 'rgba(255, 36, 66, 0.35)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(effectiveConeOriginX, effectiveConeOriginY, 230, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  } else if (!isDev87 && fState === 'EMERGENCY_RED') {
    if (
      Number.isFinite(effectiveConeOriginX) &&
      Number.isFinite(effectiveConeOriginY)
    ) {
      const redPulse = 0.85 + 0.15 * Math.sin(timeSec * 5);
      drawCachedGlowStamp(
        ctx,
        'crimson',
        effectiveConeOriginX,
        effectiveConeOriginY,
        98,
        0.26 * redPulse,
      );
    }
  }

  // E-04 UV BIO-TRACE IGNITER: Flat UV Violet Highlight Rings on Bio-Hazards, Acid, Mines/Traps & Cryo Vents within lighter range (zero shadowBlur!)
  if (
    isElenaOperative &&
    tierOptics.uvHazardReveal &&
    fState !== 'OFF' &&
    fIntensity > 0.04 &&
    Number.isFinite(coneOriginX) &&
    Number.isFinite(effectiveConeOriginY)
  ) {
    const uvRange = effectiveRange + 28;
    const uvPulse = 0.6 + 0.4 * Math.sin(timeSec * 6.5);
    ctx.save();
    ctx.lineCap = 'round';

    for (let i = 0; i < acidPools.length; i++) {
      const ap = acidPools[i];
      if (!ap.active || ap.roomId !== room.id) continue;
      if (
        Math.hypot(ap.x - coneOriginX, ap.y - effectiveConeOriginY) <=
        uvRange + ap.radius
      ) {
        const r = Math.max(8, ap.radius + 4);
        ctx.strokeStyle = `rgba(167, 139, 250, ${0.72 * uvPulse})`;
        ctx.lineWidth = 2.0;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(ap.x, ap.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    for (let i = 0; i < firePools.length; i++) {
      const fp = firePools[i];
      if (!fp.active || fp.roomId !== room.id) continue;
      if (
        Math.hypot(fp.x - coneOriginX, fp.y - effectiveConeOriginY) <=
        uvRange + fp.radius
      ) {
        const r = Math.max(8, fp.radius + 4);
        ctx.strokeStyle = `rgba(167, 139, 250, ${0.65 * uvPulse})`;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(fp.x, fp.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    for (let i = 0; i < roomSnares.length; i++) {
      const sn = roomSnares[i];
      if (!sn.armed || sn.roomId !== room.id) continue;
      if (Math.hypot(sn.x - coneOriginX, sn.y - effectiveConeOriginY) <= uvRange) {
        ctx.strokeStyle = `rgba(167, 139, 250, ${0.85 * uvPulse})`;
        ctx.lineWidth = 2.0;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(sn.x, sn.y, 26, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    for (let i = 0; i < roomGrenades.length; i++) {
      const ag = roomGrenades[i];
      if (ag.roomId !== room.id) continue;
      if (Math.hypot(ag.x - coneOriginX, ag.y - effectiveConeOriginY) <= uvRange) {
        ctx.strokeStyle = `rgba(167, 139, 250, ${0.88 * uvPulse})`;
        ctx.lineWidth = 2.0;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(ag.x, ag.y, 24, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    for (let i = 0; i < bossRuntime.traps.length; i++) {
      const tr = bossRuntime.traps[i];
      if (tr.roomId !== room.id) continue;
      if (Math.hypot(tr.x - coneOriginX, tr.y - effectiveConeOriginY) <= uvRange) {
        ctx.strokeStyle = `rgba(167, 139, 250, ${0.78 * uvPulse})`;
        ctx.lineWidth = 2.0;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, 28, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    for (let i = 0; i < extHazards.length; i++) {
      const hz = extHazards[i];
      if (hz.roomId !== room.id) continue;
      if (Math.hypot(hz.x - coneOriginX, hz.y - effectiveConeOriginY) <= uvRange) {
        ctx.strokeStyle = `rgba(167, 139, 250, ${0.78 * uvPulse})`;
        ctx.lineWidth = 2.0;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(hz.x, hz.y, 28, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    for (let i = 0; i < safeObstacles.length; i++) {
      const obs = safeObstacles[i];
      if (!obs) continue;
      const isUvEnvHazard =
        obs.kind === 'water_puddle' ||
        obs.kind === 'cryo_manifold' ||
        obs.id === 'b2t_sludge_channel_w' ||
        obs.id === 'b207_acid_chasm_n' ||
        obs.id === 'b207_acid_chasm_s' ||
        (obs.id === 'b207_bridge_gap' && !state.b207BridgeLowered);
      if (!isUvEnvHazard) continue;
      const ocx = obs.x + obs.w * 0.5;
      const ocy = obs.y + obs.h * 0.5;
      const halfDiag = Math.hypot(obs.w * 0.5, obs.h * 0.5);
      if (
        Math.hypot(ocx - coneOriginX, ocy - effectiveConeOriginY) <=
        uvRange + halfDiag
      ) {
        ctx.strokeStyle = `rgba(167, 139, 250, ${0.58 * uvPulse})`;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([7, 5]);
        ctx.strokeRect(obs.x - 2, obs.y - 2, obs.w + 4, obs.h + 4);
      }
    }

    for (let i = 0; i < husks.length; i++) {
      const h = husks[i];
      if (
        h.roomId !== room.id ||
        h.state === 'DEAD' ||
        (h.ngPlusExtra && !ngPlusEscalationActive)
      ) {
        continue;
      }
      if (h.variant !== 'acid_spitter' && h.state !== 'PLAYING_DEAD') continue;
      if (Math.hypot(h.x - coneOriginX, h.y - effectiveConeOriginY) <= uvRange) {
        ctx.strokeStyle = `rgba(167, 139, 250, ${0.75 * uvPulse})`;
        ctx.lineWidth = 1.9;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(h.x, h.y, 24, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  for (let i = 0; i < effectiveLights.length; i++) {
    const lt = effectiveLights[i];
    if (!Number.isFinite(lt.x) || !Number.isFinite(lt.y)) continue;
    const flick =
      0.8 + 0.2 * Math.sin(timeSec * lt.flickerSpeed + lt.flickerPhase);
    const r = Math.max(10, lt.radius * flick);
    if (
      !isRectInViewportFrustum(
        camX,
        camY,
        canvasWidth,
        canvasHeight,
        zoom,
        lt.x - r,
        lt.y - r,
        r * 2,
        r * 2,
        120,
      )
    ) {
      continue;
    }
    const glowKey: GlowColorKey =
      lt.color === '#D90429'
        ? 'crimson'
        : lt.color === '#2EC4B6' || lt.color === '#84CC16'
          ? 'emerald'
          : lt.color === '#67E8F9'
            ? 'cyan'
            : lt.color === '#FFF3B0'
              ? 'white'
              : 'amber';
    drawCachedGlowStamp(ctx, glowKey, lt.x, lt.y, r, lt.intensity * 0.28);
  }

  ctx.restore(); // End zoomed volumetric light pass

  // Pooled 60 FPS Multi-Plane Atmospheric Dust Motes, Cryo-Mist & Reactor Spores!
  if (gfx.atmosCount > 0) {
    ctx.save();
    ctx.scale(zoom, zoom);
    renderAtmosphericParticles25D(
      ctx,
      viewW,
      viewH,
      camX,
      camY,
      room,
      lightQuery,
    );
    ctx.restore();
  }

  // 13a. ALLY DR. ELENA ROSTOVA BIO-SCANNER CYAN (#2EC4B6) WEAKPOINT HIGHLIGHT PULSE!
  if (!skipAllyOverlay && state.partnerAlly) {
    drawAllyElenaScannerOverlay(ctx, {
      ally: state.partnerAlly,
      room,
      camX,
      camY,
      zoom,
      timeSec,
      ngPlusEscalationActive,
      husks,
      bossRuntime,
      b213SiegePhase: state.b213SiegePhase,
      b213Tendrils: state.b213Tendrils,
    });
  }
}

function drawCutsceneShotGrammarOverlay(
  ctx: CanvasRenderingContext2D,
  state: RenderFrameState,
  zoom: number,
  camX: number,
  camY: number,
): void {
  const sceneId = state.activeCutsceneId;
  const fmt = state.cutsceneShotFormat;
  if (!sceneId || !fmt) return;

  const W = state.canvasWidth;
  const H = state.canvasHeight;
  const t = state.cutsceneTimer ?? 0;
  const dur = state.cutsceneDuration ?? 4.5;
  const timeSec = state.timeSec;
  const isElena = state.player.operativeId === 'elena';

  // ESTABLISHING_WIDE (0.58x): Panoramic Architectural Frame & Corner Guides
  if (state.cutsceneShotFormatId === 'ESTABLISHING_WIDE' && fmt === 1) {
    ctx.save();
    const wideVig = getCachedVignetteCanvas(
      'CUT_WIDE_VIG',
      W,
      H,
      (vCtx, cw, ch) => {
        const vig = vCtx.createRadialGradient(
          cw * 0.5,
          ch * 0.5,
          ch * 0.28,
          cw * 0.5,
          ch * 0.5,
          cw * 0.66,
        );
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(3, 6, 12, 0.56)');
        vCtx.fillStyle = vig;
        vCtx.fillRect(0, 0, cw, ch);
      },
    );
    if (wideVig) ctx.drawImage(wideVig, 0, 0);

    ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
    ctx.lineWidth = 1.6;
    const baseLb = state.activeCutsceneId === 'scene_01_arrival' ? 36 : 54;
    const lbH = Math.round(baseLb * clamp(state.cutsceneLetterboxProgress ?? 1, 0, 1));
    ctx.strokeRect(24, lbH + 14, W - 48, H - (lbH + 14) * 2);
    ctx.fillStyle = 'rgba(6, 14, 24, 0.88)';
    ctx.fillRect(36, lbH + 22, 224, 22);
    ctx.strokeRect(36, lbH + 22, 224, 22);
    ctx.fillStyle = '#67E8F9';
    ctx.font = "bold 10.5px 'Share Tech Mono', monospace";
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('PANORAMIC CAM // 0.58x WIDE', 46, lbH + 33);
    ctx.restore();
    return;
  }

  // MACRO_INSPECT (1.28x): Optical Forensic Reticle Overlay
  if (
    state.cutsceneShotFormatId === 'MACRO_INSPECT' &&
    fmt === 1 &&
    sceneId !== 'scene_b208_frozen_corporal' &&
    sceneId !== 'scene_b204_stage_one_purge'
  ) {
    const lbH = Math.round(54 * clamp(state.cutsceneLetterboxProgress ?? 1, 0, 1));
    ctx.save();
    const macroVig = getCachedVignetteCanvas(
      'CUT_MACRO_VIG',
      W,
      H,
      (vCtx, cw, ch) => {
        const vig = vCtx.createRadialGradient(
          cw * 0.5,
          ch * 0.5,
          82,
          cw * 0.5,
          ch * 0.5,
          cw * 0.45,
        );
        vig.addColorStop(0, 'rgba(103, 232, 249, 0.06)');
        vig.addColorStop(0.55, 'rgba(4, 6, 10, 0.3)');
        vig.addColorStop(1, 'rgba(3, 5, 9, 0.88)');
        vCtx.fillStyle = vig;
        vCtx.fillRect(0, 0, cw, ch);
      },
    );
    if (macroVig) ctx.drawImage(macroVig, 0, 0);

    ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.5, 96, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(6, 12, 20, 0.9)';
    ctx.strokeStyle = '#FACC15';
    ctx.fillRect(28, lbH + 16, 228, 24);
    ctx.strokeRect(28, lbH + 16, 228, 24);
    ctx.fillStyle = '#FACC15';
    ctx.font = "bold 10.5px 'Share Tech Mono', monospace";
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('MACRO INSPECT // 1.28x LENS', 38, lbH + 28);
    ctx.restore();
    return;
  }

  // FORMAT 1: Tactical Close-Up Spotlight (Scene 01 & B1-05 Earned Trust Breather)
  if (fmt === 1) {
    let focalWX = state.player.x;
    let focalWY = state.player.y - 36;
    let glintWX = state.player.x + Math.cos(state.player.angle) * 20;
    let glintWY = state.player.y - 38 + Math.sin(state.player.angle) * 14;
    let showGlint = false;
    const isAirlockTrust = sceneId === 'scene_b1_airlock_trust';
    const isB208Corporal = sceneId === 'scene_b208_frozen_corporal';
    const isB204Purge = sceneId === 'scene_b204_stage_one_purge';

    if (isB208Corporal) {
      focalWX = 530;
      focalWY = 582;
      if (t >= 1.6) {
        glintWX = 506;
        glintWY = 586;
        showGlint = true;
      }
    } else if (isB204Purge) {
      focalWX = 234;
      focalWY = 590;
      if (t >= 1.2) {
        glintWX = 222;
        glintWY = 588;
        showGlint = true;
      }
    } else if (isAirlockTrust) {
      focalWX = 924;
      focalWY = 438;
      if (!isElena && t >= 1.85 && t < 3.15) {
        glintWX = 906;
        glintWY = 428;
        showGlint = true;
      } else if (isElena && t >= 2.05 && t < 3.35) {
        glintWX = 904;
        glintWY = 426;
        showGlint = true;
      }
    } else if (!isElena && t >= 1.35 && t < 3.0) {
      showGlint = true;
    } else if (isElena && t >= 1.45 && t < 3.45) {
      focalWX = 315;
      focalWY = 325;
      glintWX = 345;
      glintWY = 296;
      showGlint = true;
    }

    const sx = (focalWX - camX) * zoom;
    const sy = (focalWY - camY) * zoom;
    ctx.save();
    const ambFlick = isAirlockTrust
      ? 0.08 + 0.07 * Math.max(0, Math.sin(timeSec * 14.5) * Math.cos(timeSec * 5.2))
      : 0.08;
    const fmt1Vig = getCachedVignetteCanvas(
      'CUT_FMT1_DARK_VIG',
      W,
      H,
      (vCtx, cw, ch) => {
        const vig = vCtx.createRadialGradient(
          cw * 0.5,
          ch * 0.5,
          85,
          cw * 0.5,
          ch * 0.5,
          cw * 0.48,
        );
        vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vig.addColorStop(0.42, 'rgba(4, 6, 10, 0.22)');
        vig.addColorStop(1, 'rgba(3, 5, 9, 0.88)');
        vCtx.fillStyle = vig;
        vCtx.fillRect(0, 0, cw, ch);
      },
    );
    if (fmt1Vig) ctx.drawImage(fmt1Vig, 0, 0);
    drawCachedGlowStamp(
      ctx,
      isAirlockTrust ? 'amber' : isElena ? 'cyan' : 'white',
      sx,
      sy,
      isAirlockTrust ? 220 : 240,
      ambFlick * 1.4,
    );

    if (showGlint) {
      const gx = (glintWX - camX) * zoom;
      const gy = (glintWY - camY) * zoom;
      const pulse = 0.6 + 0.4 * Math.sin(timeSec * 14);
      const arm = 16 * pulse;
      ctx.translate(gx, gy);
      ctx.rotate(timeSec * 0.8);
      ctx.strokeStyle = isElena ? '#67E8F9' : '#FFF3B0';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-arm, 0);
      ctx.lineTo(arm, 0);
      ctx.moveTo(0, -arm);
      ctx.lineTo(0, arm);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    if (isB208Corporal) {
      // Tactical Close-Up Engraved Locket, Daniel Portrait & Suit Black Box Telemetry Card (tucked cleanly in top-right below letterbox)
      const cardW = 330;
      const cardH = 88;
      const cardX = W - cardW - 28;
      const cardY = 70;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      renderDanielPortrait(ctx, {
        x: cardX - 102,
        y: cardY,
        w: 90,
        h: 106,
        frosted: true,
        memorial: false,
        locketRecovered: Boolean(state.danielLocketRecovered),
        borderCol: t >= 1.8 ? '#FACC15' : '#67E8F9',
        timeSec,
        assets: state.assets,
      });
      ctx.fillStyle = 'rgba(6, 12, 20, 0.92)';
      ctx.strokeStyle = t >= 1.8 ? '#FACC15' : '#F4A261';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F4A261';
      ctx.font = "bold 10.5px 'Share Tech Mono', monospace";
      ctx.textAlign = 'left';
      ctx.fillText('SUIT BLACK BOX // 3s LOOP ACTIVE', cardX + 14, cardY + 20);
      ctx.fillStyle = '#FACC15';
      ctx.font = "bold 12px 'Chakra Petch', sans-serif";
      ctx.fillText('BRASS FAMILY LOCKET ENGRAVING:', cardX + 14, cardY + 46);
      ctx.fillStyle = '#FFF3B0';
      ctx.font = "bold 11.5px 'Share Tech Mono', monospace";
      ctx.fillText('"To Daniel, Always, Sarah and Lily"', cardX + 14, cardY + 68);
    } else if (isB204Purge) {
      const cardW = 340;
      const cardH = 82;
      const cardX = W - cardW - 28;
      const cardY = 70;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = 'rgba(6, 14, 22, 0.92)';
      ctx.strokeStyle = t >= 1.2 ? '#38BDF8' : '#F4A261';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = t >= 1.2 ? '#38BDF8' : '#F4A261';
      ctx.font = "bold 10.5px 'Share Tech Mono', monospace";
      ctx.textAlign = 'left';
      ctx.fillText(
        t >= 1.2
          ? 'STAGE ONE PURGED // CATALYST SYNTHESIZED'
          : 'THERMAL PURGE JETS ACTIVE',
        cardX + 14,
        cardY + 22,
      );
      ctx.fillStyle = '#E2E8F0';
      ctx.font = "bold 11.5px 'Share Tech Mono', monospace";
      ctx.fillText('EJECTED: MASTER CRYO CATALYST', cardX + 14, cardY + 46);
      ctx.fillStyle = '#2EC4B6';
      ctx.fillText('RELIC: AEGIS WHISTLEBLOWER DRIVE', cardX + 14, cardY + 66);
    }

    ctx.restore();
    return;
  }

  // FORMAT 3: Emergency CCTV / Live Bodycam Overlay (Scenes 03 & 04)
  if (fmt === 3) {
    ctx.save();
    ctx.fillStyle = 'rgba(7, 30, 34, 0.28)';
    ctx.fillRect(0, 0, W, H);

    // Subtle desaturated teal CRT vignette + scanlines
    const crtVig = getCachedVignetteCanvas(
      'CUT_CRT_VIG',
      W,
      H,
      (vCtx, cw, ch) => {
        const vig = vCtx.createRadialGradient(
          cw * 0.5,
          ch * 0.5,
          ch * 0.25,
          cw * 0.5,
          ch * 0.5,
          cw * 0.62,
        );
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(2, 8, 10, 0.68)');
        vCtx.fillStyle = vig;
        vCtx.fillRect(0, 0, cw, ch);
      },
    );
    if (crtVig) ctx.drawImage(crtVig, 0, 0);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    for (let y = 0; y < H; y += 3) {
      ctx.fillRect(0, y, W, 1);
    }

    // Horizontal static glitch cut transitions
    const glitchT = state.cutsceneGlitchTimer ?? 0;
    if (glitchT > 0) {
      const strength = clamp(glitchT / 0.4, 0, 1);
      for (let b = 0; b < 14; b++) {
        const by = ((b * 53 + Math.floor(timeSec * 310)) % H);
        const bh = 4 + (b % 4) * 5;
        ctx.fillStyle = b % 3 === 0
          ? `rgba(46, 196, 182, ${0.42 * strength})`
          : b % 2 === 0
            ? `rgba(226, 232, 240, ${0.35 * strength})`
            : `rgba(217, 4, 41, ${0.35 * strength})`;
        ctx.fillRect(0, by, W, bh);
      }
    }

    // Top-left CRT Timestamp & Channel Overlay (tucked neatly beneath 54px header)
    const lbH = Math.round(54 * clamp(state.cutsceneLetterboxProgress ?? 1, 0, 1));
    const bx = 24;
    const by = lbH + 14;
    const isScene04 = sceneId === 'scene_04_b1_uplink';
    const isSignalLostPhase = isScene04 && t >= 0.35 && t < 1.15;
    const isLiveBodycam = isScene04 && t >= 1.15;
    const ledCol = isLiveBodycam
      ? isElena
        ? '#2EC4B6'
        : '#10B981'
      : '#E63946';
    const secStr = String(22 + Math.floor(t)).padStart(2, '0');
    const frmStr = String(Math.floor((t % 1) * 30)).padStart(2, '0');
    const mainLabel = !isScene04
      ? `REC // CAM 04 STAIRWELL // ${isElena ? '18:24' : '18:19'}:${secStr}:${frmStr}`
      : isSignalLostPhase
        ? 'CAM 01 // CCTV SIGNAL LOST'
        : isLiveBodycam
          ? isElena
            ? `94.8 MHz UPLINK // LAPEL CAM UPLINK: LIVE // 22:54:${secStr}`
            : `94.8 MHz UPLINK // BODY CAM UPLINK: LIVE // 22:54:${secStr}`
          : `REC // CAM 01 SERVICE LIFT // 22:54:${secStr}:${frmStr}`;

    ctx.font = "bold 12px 'Share Tech Mono', monospace";
    const tw = ctx.measureText(mainLabel).width;
    const bw = tw + 38;
    ctx.fillStyle = 'rgba(4, 10, 14, 0.9)';
    ctx.strokeStyle = ledCol;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, 28, 4);
    ctx.fill();
    ctx.stroke();

    const blinkOn = Math.sin(timeSec * 8.5) > -0.25;
    if (blinkOn) {
      ctx.save();
      ctx.globalAlpha = 0.32;
      ctx.fillStyle = ledCol;
      ctx.beginPath();
      ctx.arc(bx + 15, by + 14, 9.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = ledCol;
      ctx.beginPath();
      ctx.arc(bx + 15, by + 14, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = isSignalLostPhase ? '#FCA5A5' : '#E2E8F0';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(mainLabel, bx + 27, by + 14.5);

    // Subtle CRT corner viewframe brackets
    ctx.strokeStyle = 'rgba(46, 196, 182, 0.55)';
    ctx.lineWidth = 1.8;
    const m = 22;
    const topY = lbH + 10;
    const botY = H - lbH - 10;
    const len = 20;
    ctx.beginPath();
    ctx.moveTo(W - m - len, topY);
    ctx.lineTo(W - m, topY);
    ctx.lineTo(W - m, topY + len);
    ctx.moveTo(m, botY - len);
    ctx.lineTo(m, botY);
    ctx.lineTo(m + len, botY);
    ctx.moveTo(W - m - len, botY);
    ctx.lineTo(W - m, botY);
    ctx.lineTo(W - m, botY - len);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // FORMAT 4: Security Observation Glass & Collar Spotlight (Scene 05)
  if (fmt === 4) {
    const tTimer = state.b1WardenTurretTimer ?? t;
    const isRipping = tTimer >= 2.75 && tTimer < 3.65;
    const wx = isRipping
      ? 762
      : tTimer >= 3.65
        ? 762 + (tTimer - 3.65) * 145
        : 835 - Math.min(48, tTimer * 18);
    const collarSX = (wx - camX) * zoom;
    const collarSY = (64 - camY) * zoom;

    ctx.save();
    // Angled ballistic glass reflection streaks across viewport
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.11)';
    ctx.lineWidth = 22;
    for (let i = 0; i < 4; i++) {
      const gx = 160 + i * 360 + Math.sin(timeSec * 0.4 + i) * 18;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx - 220, H);
      ctx.stroke();
    }

    // Bright Cyan (#2EC4B6) Diagnostic Collar Spotlight & Emerald REGENERATING tag
    const fmt4Vig = getCachedVignetteCanvas(
      'CUT_FMT4_VIG',
      W,
      H,
      (vCtx, cw, ch) => {
        const vig = vCtx.createRadialGradient(
          cw * 0.5,
          ch * 0.45,
          80,
          cw * 0.5,
          ch * 0.45,
          cw * 0.52,
        );
        vig.addColorStop(0, 'rgba(4, 7, 11, 0)');
        vig.addColorStop(1, 'rgba(4, 7, 11, 0.65)');
        vCtx.fillStyle = vig;
        vCtx.fillRect(0, 0, cw, ch);
      },
    );
    if (fmt4Vig) ctx.drawImage(fmt4Vig, 0, 0);
    drawCachedGlowStamp(ctx, 'emerald', collarSX, collarSY, 210, 0.24);

    const pulse = 0.7 + 0.3 * Math.sin(timeSec * 12);
    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(collarSX, collarSY, 24 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();

    // Leader line + diagnostic badge
    ctx.beginPath();
    ctx.moveTo(collarSX + 22, collarSY - 14);
    ctx.lineTo(collarSX + 74, collarSY - 46);
    ctx.lineTo(collarSX + 224, collarSY - 46);
    ctx.stroke();

    ctx.fillStyle = 'rgba(6, 16, 22, 0.92)';
    ctx.fillRect(collarSX + 74, collarSY - 70, 178, 22);
    ctx.strokeRect(collarSX + 74, collarSY - 70, 178, 22);
    ctx.fillStyle = '#2EC4B6';
    ctx.font = "bold 10.5px 'Share Tech Mono', monospace";
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('SHOCK COLLAR // #2EC4B6', collarSX + 82, collarSY - 59);

    ctx.fillStyle = 'rgba(6, 22, 16, 0.9)';
    ctx.strokeStyle = '#10B981';
    ctx.fillRect(collarSX + 74, collarSY - 44, 178, 20);
    ctx.strokeRect(collarSX + 74, collarSY - 44, 178, 20);
    ctx.fillStyle = '#34D399';
    ctx.fillText('TISSUE: REGENERATING', collarSX + 82, collarSY - 34);
    ctx.restore();
    return;
  }

  // FORMAT 5: Tactical 2.5D Action Clash & Hazard Split (Scenes 07 & 08)
  if (fmt === 5) {
    ctx.save();
    // Dynamic diagonal motion-blur / frost speed trails around viewport perimeter
    const fmt5Vig = getCachedVignetteCanvas(
      'CUT_FMT5_VIG',
      W,
      H,
      (vCtx, cw, ch) => {
        const vig = vCtx.createRadialGradient(
          cw * 0.5,
          ch * 0.5,
          ch * 0.25,
          cw * 0.5,
          ch * 0.5,
          cw * 0.62,
        );
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(6, 22, 34, 0.48)');
        vCtx.fillStyle = vig;
        vCtx.fillRect(0, 0, cw, ch);
      },
    );
    if (fmt5Vig) ctx.drawImage(fmt5Vig, 0, 0);

    for (let s = 0; s < 16; s++) {
      const fromTop = s % 2 === 0;
      const travel = ((timeSec * 680 + s * 115) % (W + 300)) - 150;
      const sx = travel;
      const sy = fromTop ? 58 + (s % 4) * 26 : H - 64 - (s % 4) * 26;
      const len = 95 + (s % 3) * 45;
      ctx.strokeStyle = s % 3 === 0 ? 'rgba(224, 242, 254, 0.36)' : 'rgba(103, 232, 249, 0.28)';
      ctx.lineWidth = s % 2 === 0 ? 2.4 : 1.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + len, sy - len * 0.28);
      ctx.stroke();
    }

    // Scene 08: Pulsing Crimson (#E63946) Weakpoint Highlight when Partner is Snared
    if (
      sceneId === 'scene_08_b2_core_injection' &&
      state.partnerState === 'UNINJURED' &&
      t >= 1.75
    ) {
      const cx = (B213_SNARE_CYST_POS.x - camX) * zoom;
      const cy = (B213_SNARE_CYST_POS.y - camY) * zoom;
      const pulse = 0.72 + 0.28 * Math.sin(timeSec * 14);
      ctx.strokeStyle = '#E63946';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(cx, cy, 34 * pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(24, 5, 10, 0.92)';
      ctx.strokeStyle = '#E63946';
      ctx.lineWidth = 1.8;
      ctx.fillRect(cx - 72, cy - 62, 144, 22);
      ctx.strokeRect(cx - 72, cy - 62, 144, 22);
      ctx.fillStyle = '#FFF3B0';
      ctx.font = "bold 10.5px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('CRIMSON WEAKPOINT', cx, cy - 51);
    }

    // Scene B1-12 Sterilizer Diversion / Defeat 2B: White steam haze & magnetic lockdown tint
    if (
      (sceneId === 'scene_b112_sterilizer_diversion' ||
        sceneId === 'defeat_2b_b112_steam') &&
      t >= 0.92
    ) {
      const steamAlpha = clamp((t - 0.92) / 0.8, 0, 0.24);
      ctx.fillStyle = `rgba(226, 232, 240, ${steamAlpha})`;
      ctx.fillRect(0, 0, W, H);
    }

    // Defeat 2C B2 Partner Down: Handheld tremor reticle + crimson flank warning
    if (sceneId === 'defeat_2c_b2_partner_down') {
      const lbH = Math.round(54 * clamp(state.cutsceneLetterboxProgress ?? 1, 0, 1));
      ctx.fillStyle = 'rgba(24, 5, 10, 0.92)';
      ctx.strokeStyle = '#FF4D6D';
      ctx.lineWidth = 1.8;
      ctx.fillRect(24, lbH + 14, 240, 24);
      ctx.strokeRect(24, lbH + 14, 240, 24);
      ctx.fillStyle = '#FCA5A5';
      ctx.font = "bold 10.5px 'Share Tech Mono', monospace";
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('TACTICAL COVER // PARTNER DOWN', 34, lbH + 26);
    }
    ctx.restore();
    return;
  }

  // FORMAT 6: Low-Angle Boss Loom & Armor Shatter Pan (Scenes 09, B2-13, B2-14 Pre-Elevator Pact)
  if (fmt === 6) {
    const shattered = Boolean(state.neutralizerInjected);
    ctx.save();
    if (sceneId === 'scene_09_b2_elevator_boss') {
      // Rising elevator cable sparks along left & right guide rails
      for (let c = 0; c < 14; c++) {
        const sideLeft = c % 2 === 0;
        const railX = sideLeft ? 88 + (c % 3) * 14 : W - 88 - (c % 3) * 14;
        const sy = H - ((timeSec * 460 + c * 92) % H);
        ctx.strokeStyle = c % 3 === 0 ? '#FFF3B0' : '#F4A261';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(railX, sy);
        ctx.lineTo(railX + (sideLeft ? 10 : -10), sy + 18);
        ctx.stroke();
      }

      // Rising glowing cyan-blue frost shards (or crimson overdrive embers) once Apex lands
      if (t >= 2.0) {
        const shardCount = 18;
        for (let i = 0; i < shardCount; i++) {
          const prog = ((t - 2.0) * 0.65 + i * 0.14) % 1.4;
          const sx =
            180 + ((i * 83) % (W - 360)) + Math.sin(timeSec * 3 + i) * 18;
          const sy = H - 70 - prog * (H * 0.72);
          const alpha = clamp(1 - prog / 1.4, 0, 0.85);
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(timeSec * 2.4 + i);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = shattered
            ? i % 2 === 0
              ? '#67E8F9'
              : '#BAE6FD'
            : i % 2 === 0
              ? '#E63946'
              : '#F4A261';
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(6, 3);
          ctx.lineTo(-5, 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
    } else if (sceneId === 'scene_b214_pre_elevator_pact') {
      // Sweeping crimson midnight-warning strobe across side-by-side operatives + frost-rimmed B2-15 bulkhead glow
      const strobeSweep = 0.5 + 0.5 * Math.sin(timeSec * 6.5);
      const bulkSX = (1054 - camX) * zoom;
      const bulkSY = (330 - camY) * zoom;

      drawCachedGlowStamp(
        ctx,
        'crimson',
        W * (0.3 + strobeSweep * 0.55),
        H * 0.5,
        W * 0.28,
        0.18 + strobeSweep * 0.12,
      );
      drawCachedGlowStamp(ctx, 'frost', bulkSX, bulkSY, 240, 0.24);

      // Sub-zero wind draft streaks blowing leftward from B2-15 elevator shaft
      for (let w = 0; w < 12; w++) {
        const travel = ((timeSec * 420 + w * 135) % (W + 220)) - 110;
        const wx = W - travel;
        const wy = 92 + ((w * 61) % (H - 184));
        ctx.strokeStyle =
          w % 2 === 0
            ? 'rgba(224, 242, 254, 0.34)'
            : 'rgba(103, 232, 249, 0.26)';
        ctx.lineWidth = w % 3 === 0 ? 2.2 : 1.4;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx - 75, wy + 8);
        ctx.stroke();
      }
    }

    const loomPan = clamp(t / Math.max(1, dur * 0.8), 0, 1);
    ctx.fillStyle = `rgba(4, 8, 16, ${0.26 * (1 - loomPan * 0.4)})`;
    ctx.fillRect(0, H * 0.68, W, H * 0.32);

    // Scene B2-13 Valve Sacrifice: Crystalline frost coating inward across observation glass!
    if (sceneId === 'scene_b213_valve_sacrifice' && getActiveGraphicsProfile().enableVignetteFractures) {
      const frostProg = clamp((t - 0.55) / 2.6, 0, 1);
      if (frostProg > 0) {
        const frostEdgeCvs = getCachedVignetteCanvas(
          'CUT_B213_FROST_EDGE',
          W,
          H,
          (vCtx, cw, ch) => {
            const edgeGrad = vCtx.createRadialGradient(
              cw * 0.5,
              ch * 0.5,
              ch * 0.3,
              cw * 0.5,
              ch * 0.5,
              cw * 0.62,
            );
            edgeGrad.addColorStop(0, 'rgba(186, 230, 253, 0)');
            edgeGrad.addColorStop(0.65, 'rgba(165, 243, 252, 0.28)');
            edgeGrad.addColorStop(1, 'rgba(224, 242, 254, 0.55)');
            vCtx.fillStyle = edgeGrad;
            vCtx.fillRect(0, 0, cw, ch);
          },
        );
        if (frostEdgeCvs) {
          ctx.save();
          ctx.globalAlpha = frostProg;
          ctx.drawImage(frostEdgeCvs, 0, 0);
          ctx.restore();
        }

        // Crystalline frost spikes creeping inward from observation glass corners
        ctx.strokeStyle = `rgba(224, 242, 254, ${0.42 * frostProg})`;
        ctx.lineWidth = 2;
        for (let f = 0; f < 16; f++) {
          const ang = (f * Math.PI) / 8;
          const rStart = W * 0.56;
          const rEnd = rStart - frostProg * 145 - (f % 3) * 28;
          ctx.beginPath();
          ctx.moveTo(
            W * 0.5 + Math.cos(ang) * rStart,
            H * 0.5 + Math.sin(ang) * rStart * 0.62,
          );
          ctx.lineTo(
            W * 0.5 + Math.cos(ang) * rEnd,
            H * 0.5 + Math.sin(ang) * rEnd * 0.62,
          );
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
}

export function renderSector09Scene(
  ctx: CanvasRenderingContext2D,
  state: RenderFrameState,
): void {
  if (!ctx || !state) return;
  const gfx = getActiveGraphicsProfile();
  const safeRoom = getSafeRenderRoom(state.room);
  const safeState: RenderFrameState =
    safeRoom === state.room ? state : {...state, room: safeRoom};
  const {
    timeSec,
    canvasWidth,
    canvasHeight,
    camX,
    camY,
    player,
    aim,
    pickups = [],
    loreCollectibles = [],
    husks = [],
    difficulty = 'standard',
    ngPlusEscalationActive = false,
    flashbangWhiteoutTimer = 0,
    wardenAdjacentTension = 0,
    floatingDamageNumbers = [],
    tacticalCallouts = [],
    nearestPrompt,
    doorFadeAlpha = 0,
    deathTransitionProgress = 0,
  } = safeState;
  const room = safeRoom;

  const wardenCollarStunSec = DIFFICULTY_SPECS[difficulty].wardenCollarStunSec;
  const hpRatio =
    player.maxHp > 0 ? Math.max(0, Math.min(1, player.hp / player.maxHp)) : 1;

  const zoom = state.cameraZoom ?? getGameplayCameraZoom();

  // 1. Clear full viewport (native 60 FPS, zero ctx.filter or CSS filters)
  if ('filter' in ctx && ctx.filter !== 'none') {
    ctx.filter = 'none';
  }
  if (ctx.canvas && ctx.canvas.style.filter !== '') {
    ctx.canvas.style.filter = '';
  }
  const isDev87Scene = room.id === 'dev_87';
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.fillStyle = isDev87Scene ? '#11152A' : THEME.pitchShadow;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  const defeat = state.defeatState?.active ? state.defeatState : null;
  const deathEase =
    deathTransitionProgress > 0
      ? 1 - Math.pow(1 - Math.min(1, deathTransitionProgress), 3)
      : 0;

  ctx.save();

  const isSplitComicShot =
    Boolean(state.activeCutsceneId) &&
    state.cutsceneShotFormat === 2 &&
    deathEase <= 0;

  if (isSplitComicShot) {
    const splitTopX = canvasWidth * 0.54;
    const splitBotX = canvasWidth * 0.44;
    const panelZoom = Math.max(2.05, zoom);
    const targetA = state.cutscenePanelATarget ?? {
      x: camX + canvasWidth / (2 * panelZoom),
      y: camY + canvasHeight / (2 * panelZoom),
    };
    const targetB = state.cutscenePanelBTarget ?? {
      x: player.x,
      y: player.y - 24,
    };

    const panelACamX = targetA.x - (canvasWidth * 0.27) / panelZoom;
    const panelACamY = targetA.y - (canvasHeight * 0.5) / panelZoom;
    const panelBCamX = targetB.x - (canvasWidth * 0.73) / panelZoom;
    const panelBCamY = targetB.y - (canvasHeight * 0.52) / panelZoom;

    // LEFT PANEL: Threat / Action
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(splitTopX, 0);
    ctx.lineTo(splitBotX, canvasHeight);
    ctx.lineTo(0, canvasHeight);
    ctx.closePath();
    ctx.clip();
    renderWorldAndLightingViewport(
      ctx,
      safeState,
      panelACamX,
      panelACamY,
      panelZoom,
      true,
    );
    ctx.restore();

    // RIGHT PANEL: Operative / Partner Reaction
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(splitTopX, 0);
    ctx.lineTo(canvasWidth, 0);
    ctx.lineTo(canvasWidth, canvasHeight);
    ctx.lineTo(splitBotX, canvasHeight);
    ctx.closePath();
    ctx.clip();
    renderWorldAndLightingViewport(
      ctx,
      safeState,
      panelBCamX,
      panelBCamY,
      panelZoom,
      true,
    );
    ctx.restore();

    // Crisp #05070A Diagonal Motion-Comic Gutter + Panel Tag Pills
    ctx.save();
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(splitTopX, -10);
    ctx.lineTo(splitBotX, canvasHeight + 10);
    ctx.stroke();

    ctx.strokeStyle = '#D90429';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(splitTopX - 10, -10);
    ctx.lineTo(splitBotX - 10, canvasHeight + 10);
    ctx.stroke();

    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(splitTopX + 10, -10);
    ctx.lineTo(splitBotX + 10, canvasHeight + 10);
    ctx.stroke();

    const lbH = Math.round(54 * clamp(state.cutsceneLetterboxProgress ?? 1, 0, 1));
    const leftBadge =
      state.activeCutsceneId === 'scene_06_b1_theater_distraction'
        ? 'BIO WARDEN BREACH'
        : state.activeCutsceneId === 'scene_b1_airlock_bulkhead' ||
            state.activeCutsceneId === 'defeat_2a_b105_shutter'
          ? 'AIRLOCK SHADOWS'
          : state.activeCutsceneId === 'scene_b207_drawbridge_sacrifice'
            ? 'DRAWBRIDGE GEAR WHEEL'
            : state.activeCutsceneId === 'preview_shot_03_partition'
              ? 'REINFORCED GLASS FEED'
              : 'ARMORED THREAT FEED';
    const rightBadge =
      state.activeCutsceneId === 'scene_06_b1_theater_distraction'
        ? 'PARTNER COVER'
        : state.activeCutsceneId === 'scene_b1_airlock_bulkhead' ||
            state.activeCutsceneId === 'defeat_2a_b105_shutter'
          ? 'FROSTED PARTITION'
          : state.activeCutsceneId === 'scene_b207_drawbridge_sacrifice'
            ? 'ACID AQUEDUCT CATWALK'
            : isElenaStyleBadge(player.operativeId);

    ctx.font = "bold 11px 'Share Tech Mono', monospace";
    const lw = ctx.measureText(leftBadge).width + 20;
    ctx.fillStyle = 'rgba(18, 4, 10, 0.92)';
    ctx.strokeStyle = '#D90429';
    ctx.lineWidth = 1.6;
    ctx.fillRect(24, lbH + 12, lw, 24);
    ctx.strokeRect(24, lbH + 12, lw, 24);
    ctx.fillStyle = '#FCA5A5';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(leftBadge, 34, lbH + 24);

    const rw = ctx.measureText(rightBadge).width + 20;
    ctx.fillStyle = 'rgba(5, 16, 20, 0.92)';
    ctx.strokeStyle = '#2EC4B6';
    ctx.fillRect(canvasWidth - rw - 24, lbH + 12, rw, 24);
    ctx.strokeRect(canvasWidth - rw - 24, lbH + 12, rw, 24);
    ctx.fillStyle = '#2EC4B6';
    ctx.fillText(rightBadge, canvasWidth - rw - 14, lbH + 24);
    ctx.restore();

    // Frosted cryo glass tint + scanlines for B1 Airlock Frosted Glass Partition (Format 2/3)
    if (
      state.activeCutsceneId === 'scene_b1_airlock_bulkhead' ||
      state.activeCutsceneId === 'defeat_2a_b105_shutter'
    ) {
      ctx.save();
      ctx.fillStyle = 'rgba(165, 243, 252, 0.13)';
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      for (let y = 0; y < canvasHeight; y += 3) {
        ctx.fillRect(0, y, canvasWidth, 1);
      }
      const glT = state.cutsceneGlitchTimer ?? 0;
      if (glT > 0) {
        const str = clamp(glT / 0.35, 0, 1);
        for (let b = 0; b < 10; b++) {
          const by = (b * 67 + Math.floor(timeSec * 290)) % canvasHeight;
          ctx.fillStyle =
            b % 2 === 0
              ? `rgba(103, 232, 249, ${0.32 * str})`
              : `rgba(217, 4, 41, ${0.28 * str})`;
          ctx.fillRect(0, by, canvasWidth, 4 + (b % 3) * 4);
        }
      }
      ctx.restore();
    }
  } else {
    renderWorldAndLightingViewport(ctx, safeState, camX, camY, zoom, false);
  }
  ctx.restore();

  if (
    !isDev87Scene &&
    safeState.devSandboxDebug &&
    (safeState.devSandboxDebug.showAiDebug || safeState.devSandboxDebug.showHitboxes)
  ) {
    const devObs =
      safeState.precomputedOccluders && !safeState.devSandboxDebug.showHitboxes
        ? (room.obstacles ?? [])
        : (room.obstacles ?? []).filter((o) => {
            if (!o) return false;
            if (o.id === 'b2t_reactor_vines' && safeState.vinesCleared) return false;
            if (o.id === 'b207_bridge_gap' && safeState.b207BridgeLowered) return false;
            if (o.id === 'dev_sector87_blast_door' && safeState.sector87Unlocked) return false;
            return true;
          });
    const devRay =
      safeState.precomputedOccluders ??
      buildOccluders(
        room.width,
        room.height,
        devObs,
        safeState.crates ?? [],
        room.id,
      );
    drawDevSandboxDebugOverlays(ctx, {
      showAiDebug: safeState.devSandboxDebug.showAiDebug,
      showHitboxes: safeState.devSandboxDebug.showHitboxes,
      room,
      activeObstacles: devObs,
      crates: safeState.crates ?? [],
      husks,
      bossRuntime: safeState.bossRuntime,
      playerX: player.x,
      playerY: player.y,
      playerRadius: getConfig('playerRadius'),
      tokenManager: safeState.devSandboxDebug.tokenManager,
      partnerActive: Boolean(safeState.partnerAlly?.activeInRoom),
      partnerX: safeState.partnerAlly?.x ?? 0,
      partnerY: safeState.partnerAlly?.y ?? 0,
      segments: devRay.segments,
      segCount: devRay.count,
      camX,
      camY,
      zoom,
      canvasWidth,
      canvasHeight,
    });
  }
  if (!isDev87Scene && player.autoLorePing && !player.bioScannerActive) {
    const pingWave = (timeSec * 0.9) % 1;
    for (let i = 0; i < loreCollectibles.length; i++) {
      const lc = loreCollectibles[i];
      if (lc.collected || lc.roomId !== room.id) continue;
      if (Math.hypot(lc.x - player.x, lc.y - player.y) > 760) continue;
      const sx = (lc.x - camX) * zoom;
      const sy = (lc.y - camY) * zoom;
      ctx.save();
      ctx.strokeStyle = `rgba(253, 230, 138, ${(1 - pingWave) * 0.8})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sx, sy, (8 + pingWave * 18) * 1.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  if (!isDev87Scene && player.bioScannerActive) {
    const scanRange = 640 * (player.bioScannerRadiusMult ?? 1);
    const wave = (timeSec * 0.85) % 1;

    for (let i = 0; i < pickups.length; i++) {
      const pk = pickups[i];
      if (pk.collected || pk.roomId !== room.id) continue;
      if (Math.hypot(pk.x - player.x, pk.y - player.y) > scanRange) continue;
      const sx = (pk.x - camX) * zoom;
      const sy = (pk.y - camY) * zoom;
      ctx.save();
      ctx.strokeStyle = `rgba(46, 196, 182, ${(1 - wave) * 0.72})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sx, sy, (8 + wave * 18) * 1.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < loreCollectibles.length; i++) {
      const lc = loreCollectibles[i];
      if (lc.collected || lc.roomId !== room.id) continue;
      if (Math.hypot(lc.x - player.x, lc.y - player.y) > scanRange) continue;
      const sx = (lc.x - camX) * zoom;
      const sy = (lc.y - camY) * zoom;
      ctx.save();
      ctx.strokeStyle = `rgba(244, 162, 97, ${(1 - wave) * 0.85})`;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(sx, sy, (9 + wave * 20) * 1.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#F4A261';
      ctx.font = "bold 9px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText('DOC', sx, sy - 20);
      ctx.restore();
    }

    for (let i = 0; i < husks.length; i++) {
      const h = husks[i];
      if (
        h.roomId !== room.id ||
        (h.ngPlusExtra && !ngPlusEscalationActive) ||
        h.state === 'DEAD'
      ) {
        continue;
      }
      if (Math.hypot(h.x - player.x, h.y - player.y) > scanRange) continue;
      const hx = (h.x - camX) * zoom;
      const hy = (h.y - camY) * zoom;
      const wpPulse = 0.55 + 0.45 * Math.sin(timeSec * 7 + i);
      ctx.save();
      ctx.translate(hx, hy);
      ctx.strokeStyle =
        h.variant === 'acid_spitter'
          ? `rgba(167, 244, 50, ${0.58 + wpPulse * 0.4})`
          : h.variant === 'armored_riot_husk'
            ? `rgba(103, 232, 249, ${0.58 + wpPulse * 0.4})`
            : h.variant === 'blind_crawler'
              ? `rgba(244, 162, 97, ${0.55 + wpPulse * 0.4})`
              : h.state === 'PLAYING_DEAD'
                ? `rgba(244, 162, 97, ${0.45 + wpPulse * 0.4})`
                : `rgba(217, 4, 41, ${0.55 + wpPulse * 0.4})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, (14 + wpPulse * 3) * 1.45, 0, Math.PI * 2);
      ctx.stroke();

      if (h.variant === 'armored_riot_husk' && !h.armorBroken) {
        ctx.fillStyle = '#67E8F9';
        ctx.font = "bold 9px 'Share Tech Mono', monospace";
        ctx.textAlign = 'center';
        ctx.fillText('AIM KNEES / FLANK', 0, -32);
      } else if (h.variant === 'bio_warden') {
        const stunLabel = Number.isInteger(wardenCollarStunSec)
          ? `${wardenCollarStunSec}s`
          : `${wardenCollarStunSec.toFixed(1)}s`;
        ctx.fillStyle = '#67E8F9';
        ctx.font = "bold 9px 'Share Tech Mono', monospace";
        ctx.textAlign = 'center';
        ctx.fillText(`NECK COLLAR [${stunLabel} STUN]`, 0, -44);
      } else if (h.variant === 'blind_crawler') {
        ctx.fillStyle = '#F4A261';
        ctx.font = "bold 9px 'Share Tech Mono', monospace";
        ctx.textAlign = 'center';
        ctx.fillText('BLIND • ACOUSTIC', 0, -30);
      }
      ctx.restore();
    }
  }

  // 14. TACTICAL BEAM OPTICS LASER SIGHT & DYNAMIC CROSSHAIR RETICLE (100% ZOOM-ALIGNED)
  const sprintLightBobY = getSprintLightRigBobOffsetY(
    player.playerAction,
    timeSec,
  );
  const tierOptics = getTacticalLoadoutTier(
    player.outfitId ?? 'standard_issue',
    player.operativeId,
  );
  const sceneConeBeamAngle = aim.shotAngle ?? player.angle;
  const sceneStabilizedFacingRight =
    operativeDeadzoneFacing[player.operativeId === 'elena' ? 'elena' : 'vance'] ??
    Math.cos(sceneConeBeamAngle) >= 0;
  const vanceOpticsScene: VanceMuzzleAndShoulderWorld | null =
    !isDev87Scene
      ? resolveVanceMuzzleAndShoulderWorld(
          player.x,
          player.y,
          sceneConeBeamAngle,
          sceneStabilizedFacingRight,
          player.playerAction,
          player.equippedWeapon,
          timeSec,
          {
            operativeId: player.operativeId,
            isDying: Boolean(player.isDying || player.hp <= 0),
            hp: player.hp,
            isStealthActive: Boolean(player.isStealthActive),
            isSprinting: Boolean(player.isSprinting),
            recoilTimer: player.recoilTimer ?? 0,
            isReloading: player.reloadTimer > 0,
            isFocusing: Boolean(player.isFocusing),
            bioScannerActive: Boolean(player.bioScannerActive),
            flashlightOn: player.flashlightOn,
          },
        )
      : null;
  const effectiveLaserOriginX = vanceOpticsScene
    ? vanceOpticsScene.laserStartX
    : aim.laserOriginX;
  const effectiveLaserOriginY = vanceOpticsScene
    ? vanceOpticsScene.laserStartY
    : aim.laserOriginY + sprintLightBobY;
  const hasFirearmDrawn = isFirearmWeapon(player.equippedWeapon);
  const showVanceTacticalLaser = Boolean(
    !isDev87Scene &&
      vanceOpticsScene &&
      vanceOpticsScene.showTacticalLaser &&
      vanceOpticsScene.laserActive &&
      hasFirearmDrawn &&
      !player.isDying &&
      player.hp > 0 &&
      player.x > -100 &&
      player.reloadTimer <= 0 &&
      (player.isFocusing || aim.showReticle),
  );
  if (showVanceTacticalLaser && vanceOpticsScene && vanceOpticsScene.laserActive) {
    const sx1 = (effectiveLaserOriginX - camX) * zoom;
    const sy1 = (effectiveLaserOriginY - camY) * zoom;
    const sx2 = (aim.laserEndX - camX) * zoom;
    const sy2 = (aim.laserEndY - camY) * zoom;

    if (
      Number.isFinite(sx1) &&
      Number.isFinite(sy1) &&
      Number.isFinite(sx2) &&
      Number.isFinite(sy2)
    ) {
      ctx.save();
      const ready = player.isFocusing && player.focusAmount >= 0.85;
      ctx.strokeStyle = tierOptics.laserHex;
      ctx.globalAlpha = player.isFocusing
        ? ready
          ? 0.65
          : 0.36 + player.focusAmount * 0.32
        : 0.28;
      ctx.lineWidth = player.isFocusing ? (ready ? 3.2 : 2.1) : 1.4;
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.stroke();

      ctx.strokeStyle = tierOptics.laserCoreHex;
      ctx.globalAlpha = player.isFocusing ? (ready ? 0.98 : 0.72) : 0.48;
      ctx.lineWidth = player.isFocusing ? (ready ? 1.4 : 1.05) : 0.85;
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.stroke();

      // Terminal Precision Laser Dot on Target / Wall
      ctx.globalAlpha = 1;
      ctx.fillStyle = tierOptics.laserDotHex;
      ctx.beginPath();
      ctx.arc(sx2, sy2, ready ? 3.5 : 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = ready ? '#FFFFFF' : tierOptics.laserCoreHex;
      ctx.beginPath();
      ctx.arc(sx2, sy2, ready ? 1.4 : 1.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const fStateGlint: FlashlightOperationalState =
    player.flashlightState ??
    (!player.flashlightOn
      ? 'OFF'
      : (player.flashlightBattery ?? 100) <= 0
        ? 'EMERGENCY_RED'
        : (player.flashlightBattery ?? 100) <= 35
          ? 'LOW_FLICKER'
          : 'HIGH_OUTPUT');
  const isFlashlightLitGlint =
    player.flashlightOn &&
    fStateGlint !== 'OFF' &&
    !state.defeatState?.detachedFlashlight?.active;
  if (
    !isDev87Scene &&
    vanceOpticsScene &&
    !player.isDying &&
    player.x > -100
  ) {
    // 1. Shoulder Flashlight Rig Glint strictly at (vanceOpticsScene.shoulderX, vanceOpticsScene.shoulderY)
    if (isFlashlightLitGlint) {
      const shx = (vanceOpticsScene.shoulderX - camX) * zoom;
      const shy = (vanceOpticsScene.shoulderY - camY) * zoom;
      if (Number.isFinite(shx) && Number.isFinite(shy)) {
        const shoulderGlintHex =
          fStateGlint === 'EMERGENCY_RED'
            ? '#EF4444'
            : fStateGlint === 'LOW_FLICKER'
              ? '#E09F3E'
              : tierOptics.flashlightGlowHex;
        ctx.save();
        ctx.globalAlpha = 0.34;
        ctx.fillStyle = shoulderGlintHex;
        ctx.beginPath();
        ctx.arc(shx, shy, 5.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.85;
        ctx.fillStyle = shoulderGlintHex;
        ctx.beginPath();
        ctx.arc(shx, shy, 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(shx, shy, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 2. Red Tactical Barrel Emitter Dot strictly at (vanceOpticsScene.laserStartX, vanceOpticsScene.laserStartY)
    if (showVanceTacticalLaser && vanceOpticsScene.laserActive) {
      const gx = (effectiveLaserOriginX - camX) * zoom;
      const gy = (effectiveLaserOriginY - camY) * zoom;
      if (Number.isFinite(gx) && Number.isFinite(gy)) {
        const ready = player.isFocusing && player.focusAmount >= 0.85;
        ctx.save();
        ctx.globalAlpha = player.isFocusing ? 0.45 : 0.34;
        ctx.fillStyle = tierOptics.laserDotHex;
        ctx.beginPath();
        ctx.arc(gx, gy, ready ? 4.8 : 3.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = player.isFocusing ? 0.96 : 0.85;
        ctx.fillStyle = tierOptics.laserCoreHex;
        ctx.beginPath();
        ctx.arc(gx, gy, ready ? 3.2 : 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = ready ? '#FFFFFF' : tierOptics.laserCoreHex;
        ctx.beginPath();
        ctx.arc(gx, gy, 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    if (
      canUseVance8DirPilot({
        operativeId: player.operativeId,
        equippedWeapon: player.equippedWeapon,
        isDying: Boolean(player.isDying || player.hp <= 0),
        hp: player.hp,
        isStealthActive: Boolean(player.isStealthActive),
        isReloading: player.reloadTimer > 0,
        hurtTimer: player.damageFlashTimer,
        knifeSlashTimer: player.knifeSlashTimer,
        playerAction: player.playerAction,
        assets: state.assets,
      }) &&
      computeVancePilotOpticsWorld(player.x, player.y, sceneConeBeamAngle, {
        operativeId: player.operativeId,
        equippedWeapon: player.equippedWeapon,
        bioScannerActive: Boolean(player.bioScannerActive),
        flashlightOn: player.flashlightOn,
        moveSpeedRatio: player.moveSpeedRatio,
        isSprinting: Boolean(player.isSprinting),
        playerAction: player.playerAction,
        isFocusing: Boolean(player.isFocusing),
        isDying: Boolean(defeat?.active),
        deathElapsedSec: defeat?.timerSec,
        hp: player.hp,
        maxHp: player.maxHp,
        isStealthActive: Boolean(player.isStealthActive),
        recoilTimer: player.recoilTimer ?? 0,
        muzzleFlashTimer: player.muzzleFlashTimer ?? 0,
        animTime: timeSec,
      }).zLayer === 'back'
    ) {
      ctx.save();
      ctx.scale(zoom, zoom);
      ctx.translate(-camX, -camY);
      drawVancePilotBodyOnly(ctx, {
        operativeId: player.operativeId,
        equippedWeapon: player.equippedWeapon,
        x: player.x,
        y: player.y,
        aimAngle: sceneConeBeamAngle,
        moveSpeedRatio: player.moveSpeedRatio,
        isSprinting: Boolean(player.isSprinting),
        playerAction: player.playerAction,
        isFocusing: Boolean(player.isFocusing),
        isDying: Boolean(defeat?.active),
        deathElapsedSec: defeat?.timerSec,
        hp: player.hp,
        maxHp: player.maxHp,
        isStealthActive: Boolean(player.isStealthActive),
        recoilTimer: player.recoilTimer ?? 0,
        muzzleFlashTimer: player.muzzleFlashTimer ?? 0,
        knifeSlashTimer: player.knifeSlashTimer,
        knifeSlashDurationSec: player.knifeSlashDurationSec,
        animTime: timeSec,
        assets: state.assets,
      });
      ctx.restore();
    }
  } else if (
    !isDev87Scene &&
    player.operativeId === 'elena' &&
    !player.isDying &&
    player.x > -100 &&
    isFlashlightLitGlint
  ) {
    const lighterY = state.coneOriginY + sprintLightBobY;
    const fx = (state.coneOriginX - camX) * zoom;
    const fy = (lighterY - camY) * zoom;
    if (Number.isFinite(fx) && Number.isFinite(fy)) {
      const flickA = Math.sin(timeSec * 9.5);
      const flickB = Math.sin(timeSec * 23.0);
      const flamePulse = 1 + flickA * 0.1 + flickB * 0.06;
      const swayX = flickB * 0.45;
      const isLow = fStateGlint === 'LOW_FLICKER';
      const isEmRed = fStateGlint === 'EMERGENCY_RED';
      const tierFlameColor = tierOptics.flameColor ?? '#F59E0B';
      const tierFlameCore = tierOptics.flameCoreHex ?? '#FEF9C3';
      const tierScale = Math.max(0.9, Math.min(1.25, tierOptics.lightRadiusMult ?? 1.0));
      const haloR = Math.max(
        4,
        (isEmRed ? 7.5 : isLow ? 10.5 : 13.5 * tierScale) * flamePulse,
      );
      const coreR = Math.max(
        1.5,
        (isEmRed ? 1.8 : isLow ? 2.2 : 2.6 * Math.min(1.15, tierScale)) * flamePulse,
      );
      const lighterHaloKey: GlowColorKey = isEmRed
        ? 'crimson'
        : tierOptics.id === 'sealed_hazmat'
          ? 'cyan'
          : tierOptics.id === 'shadow_spec_ops'
            ? 'violet'
            : 'amber';

      ctx.save();
      drawCachedGlowStamp(
        ctx,
        lighterHaloKey,
        fx,
        fy,
        haloR,
        isEmRed ? 0.68 : 0.78,
      );
      drawCachedGlowStamp(
        ctx,
        'white',
        fx,
        fy,
        haloR * 0.42,
        isEmRed ? 0.42 : 0.85,
      );

      ctx.fillStyle = isEmRed ? '#EF4444' : tierFlameColor;
      ctx.beginPath();
      ctx.ellipse(
        fx + swayX * 0.5,
        fy - coreR * 0.35,
        coreR * 0.82,
        coreR * 1.25,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();

      ctx.fillStyle = isEmRed ? '#FDE68A' : tierFlameCore;
      ctx.beginPath();
      ctx.arc(
        fx + swayX * 0.3,
        fy - coreR * 0.15,
        coreR * 0.55,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();
    }
  }

  if (
    !isDev87Scene &&
    aim.showReticle &&
    Number.isFinite(aim.reticleCanvasX) &&
    Number.isFinite(aim.reticleCanvasY)
  ) {
    const rx = aim.reticleCanvasX;
    const ry = aim.reticleCanvasY;
    const ready =
      hasFirearmDrawn && player.isFocusing && player.focusAmount >= 0.85;
    const tighten = player.isFocusing ? player.focusAmount : 0;
    const rawSpread = player.operativeId === 'elena' ? 13.5 : 10.5;
    const baseSpread =
      (player.tighterReticle ? rawSpread * 0.65 : rawSpread) *
      tierOptics.recoilSpreadMult;
    const recoilSpread = player.recoilTimer * 18 * tierOptics.recoilSpreadMult;
    const gap = Math.max(
      3.5,
      baseSpread + recoilSpread - tighten * (baseSpread - 3.5),
    );
    const tickLen = player.isFocusing ? 6.5 : 5.5;

    ctx.save();
    ctx.translate(rx, ry);
    const isReloading = player.reloadTimer > 0;
    const reloadProg = clamp(player.reloadProgress ?? 0, 0, 1);

    if (isReloading) {
      // Smooth Clinical Cyan (#22D3EE) Reload Progress Ring directly around aiming reticle
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(
        0,
        0,
        17,
        -Math.PI / 2,
        -Math.PI / 2 + Math.max(0.04, reloadProg) * Math.PI * 2,
      );
      ctx.stroke();
    }

    // High-contrast White Reticle with Crisp Black Outline for dark corridors
    const drawCrosshairPaths = () => {
      ctx.beginPath();
      ctx.moveTo(-gap - tickLen, 0);
      ctx.lineTo(-gap, 0);
      ctx.moveTo(gap, 0);
      ctx.lineTo(gap + tickLen, 0);
      ctx.moveTo(0, -gap - tickLen);
      ctx.lineTo(0, -gap);
      ctx.moveTo(0, gap);
      ctx.lineTo(0, gap + tickLen);
      ctx.stroke();
    };

    ctx.lineCap = 'round';
    ctx.strokeStyle = '#06090F';
    ctx.lineWidth = 3.8;
    drawCrosshairPaths();

    ctx.strokeStyle = isReloading ? '#22D3EE' : '#FFFFFF';
    ctx.lineWidth = 1.8;
    drawCrosshairPaths();

    ctx.fillStyle = '#06090F';
    ctx.beginPath();
    ctx.arc(0, 0, 2.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isReloading
      ? '#22D3EE'
      : ready
        ? '#FDE047'
        : '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 14b. Micro-Diegetic Tactical Callouts (JetBrains Mono 11px, 0.65s upward fade, ZERO arcade damage numbers!)
  for (let i = 0; !isDev87Scene && i < tacticalCallouts.length; i++) {
    const tc = tacticalCallouts[i];
    if (!tc.active) continue;
    const sx = (tc.x - camX) * zoom;
    const sy = (tc.y - camY) * zoom;
    const fade = clamp(tc.life / Math.max(0.01, tc.maxLife), 0, 1);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.font = "bold 11px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#06090F';
    ctx.strokeText(tc.text, sx, sy);
    ctx.fillStyle = tc.color;
    ctx.fillText(tc.text, sx, sy);
    ctx.restore();
  }

  // Crisp Floating Hit Feedback & Tactical Confirmation Labels (JetBrains Mono, 3px #06090F stroke, zero shadowBlur)
  for (let i = 0; !isDev87Scene && i < floatingDamageNumbers.length; i++) {
    const fn = floatingDamageNumbers[i];
    if (!fn.active) continue;
    const amt = Math.round(fn.amount);
    let displayText = '';
    if (fn.label) {
      if (amt > 0 && !/[+-]\d|HP|\d+s/i.test(fn.label)) {
        displayText = `${fn.label} -${amt}`;
      } else {
        displayText = fn.label;
      }
    } else if (amt > 0) {
      displayText = fn.isCrit ? `CRIT -${amt}` : `-${amt}`;
    }
    if (!displayText) continue;

    const sx = (fn.x - camX) * zoom;
    const sy = (fn.y - camY) * zoom;
    const fade = clamp(fn.life / Math.max(0.05, fn.maxLife), 0, 1);
    const baseFontPx = fn.isCrit ? 12 : 11;
    const scaledFontPx = fn.scale
      ? Math.max(10, Math.round(baseFontPx * fn.scale))
      : baseFontPx;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.font = `bold ${scaledFontPx}px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#06090F';
    ctx.strokeText(displayText, sx, sy);
    ctx.fillStyle = fn.color;
    ctx.fillText(displayText, sx, sy);
    ctx.restore();
  }

  // 14b-vats. Holographic V.A.T.S. Wire-Reticle, Secondary LOS Brackets & 4 Interactive Callout Pills
  if (!isDev87Scene && safeState.vatsRenderState?.active && deathEase <= 0) {
    drawVatsHolographicOverlay(ctx, safeState, zoom, camX, camY);
  }

  // 14c. Live Diegetic Field Assembly Progress Ring above the Operative
  if (state.activeCraft) {
    const ac = state.activeCraft;
    const progress = clamp(ac.elapsed / Math.max(0.1, ac.duration), 0, 1);
    const remSec = Math.max(0, ac.duration - ac.elapsed);
    const sx = (player.x - camX) * zoom;
    const sy = (player.y - camY) * zoom - 78 * zoom;

    ctx.save();
    // Dark pill badge
    const badgeTxt = `${ac.label} ${remSec.toFixed(1)}s`;
    ctx.font = "bold 11px 'Share Tech Mono', monospace";
    const tw = measureCachedTextWidth(ctx, badgeTxt);
    const pillW = Math.max(118, tw + 46);
    const pillH = 34;
    const px = clamp(sx - pillW / 2, 8, canvasWidth - pillW - 8);
    const py = clamp(sy - pillH - 6, 8, canvasHeight - pillH - 8);

    ctx.fillStyle = 'rgba(7, 9, 13, 0.94)';
    ctx.strokeStyle = ac.accentColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(px, py, pillW, pillH, 6);
    ctx.fill();
    ctx.stroke();

    // Circular progress ring inside left side of badge
    const ringX = px + 18;
    const ringY = py + pillH / 2;
    const ringR = 10;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(ringX, ringY, ringR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = ac.accentColor;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(
      ringX,
      ringY,
      ringR,
      -Math.PI / 2,
      -Math.PI / 2 + Math.max(0.03, progress) * Math.PI * 2,
    );
    ctx.stroke();

    ctx.fillStyle = '#F8FAFC';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeTxt, px + 34, ringY + 0.5);
    ctx.restore();
  }

  // 15. Contextual In-World Interaction Marker (Diegetic Frosted Floating Pill)
  if (nearestPrompt) {
    const tx = (nearestPrompt.x - camX) * zoom;
    const ty = (nearestPrompt.y - camY) * zoom;
    const bob = Math.sin(timeSec * 5.2) * 2.2;
    const rawLabel = nearestPrompt.label.trim();
    const hasE = rawLabel.startsWith('[E]');
    const actionText = hasE ? rawLabel.slice(3).trim() : rawLabel;

    ctx.save();
    if (!isDev87Scene) {
      // Subtle diegetic targeting halo on world anchor
      ctx.strokeStyle = 'rgba(46, 196, 182, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(tx, ty, Math.max(4, 14 + Math.sin(timeSec * 6) * 2), 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.font = "600 14px 'Inter', 'Share Tech Mono', sans-serif";
    const textW = measureCachedTextWidth(ctx, actionText);
    const keycapW = hasE ? 24 : 0;
    const padX = 10;
    const gap = hasE ? 7 : 0;
    const pillW = Math.min(canvasWidth - 32, padX * 2 + keycapW + gap + textW);
    const pillH = 30;
    const topBarSafeY = 92; // Stay clear below y=0..76 YouTube native top bar
    const maxPromptY = Math.max(topBarSafeY, canvasHeight - pillH - 340); // Stay strictly above mobile/desktop bottom Weapon Card (>=639) & utility belt (>=733)
    const bx = clamp(tx - pillW / 2, 16, canvasWidth - pillW - 16);
    let by = clamp(ty - 42 + bob, topBarSafeY, maxPromptY);
    // Keep world prompts clear of Top-Right HUD (MENU / SAFE ROOM / FPS / Radar at x >= width - 300, y < 244)
    if (bx + pillW > canvasWidth - 300 && by < 244) {
      by = Math.min(maxPromptY, 244);
    }
    // Keep world prompts clear of Top-Left HUD (Clock / Status at x <= 250, y < 190)
    if (bx < 250 && by < 190) {
      by = Math.min(maxPromptY, 190);
    }
    // Avoid covering the player's head, torso, or held weapon (scaled by camera zoom)
    const px = (player.x - camX) * zoom;
    const py = (player.y - camY) * zoom;
    const pLeft = px - 44 * zoom;
    const pRight = px + 44 * zoom;
    const pTop = py - 108 * zoom;
    const pBottom = py + 12 * zoom;
    if (bx < pRight && bx + pillW > pLeft && by < pBottom && by + pillH > pTop) {
      const aboveY = pTop - pillH - 14;
      const belowY = pBottom + 10;
      if (aboveY >= topBarSafeY && !(bx + pillW > canvasWidth - 300 && aboveY < 244) && !(bx < 250 && aboveY < 190)) {
        by = aboveY;
      } else if (belowY <= maxPromptY) {
        by = belowY;
      } else {
        by = Math.max(topBarSafeY, aboveY);
      }
    }

    // Frosted slate pill container
    ctx.fillStyle = 'rgba(10, 14, 18, 0.88)';
    ctx.strokeStyle = 'rgba(46, 196, 182, 0.78)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.roundRect(bx, by, pillW, pillH, 6);
    ctx.fill();
    ctx.stroke();

    if (hasE) {
      // Crisp [E] keycap badge
      ctx.fillStyle = 'rgba(46, 196, 182, 0.22)';
      ctx.strokeStyle = 'rgba(46, 196, 182, 0.92)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx + 7, by + 5, 22, 20, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#2EC4B6';
      ctx.font = "700 14px 'JetBrains Mono', monospace";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('E', bx + 18, by + pillH / 2 + 0.5);
    }

    ctx.fillStyle = '#E2E8F0';
    ctx.font = "600 14px 'Inter', 'Share Tech Mono', sans-serif";
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(actionText, bx + padX + keycapW + gap - 1, by + pillH / 2 + 0.5, pillW - padX * 2 - keycapW - gap);
    ctx.restore();
  }

  // 15b. BIO-WARDEN ADJACENT-ROOM TENSION VIGNETTE & FLASHBANG STROBE
  if (!isDev87Scene && wardenAdjacentTension > 0.02 && !room.isSafeRoom) {
    const wPulse = 0.5 + 0.5 * Math.sin(timeSec * 4.5);
    ctx.fillStyle = `rgba(217, 4, 41, ${wardenAdjacentTension * (0.08 + wPulse * 0.08)})`;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }
  if (flashbangWhiteoutTimer > 0) {
    ctx.fillStyle = `rgba(240, 253, 255, ${Math.min(0.65, flashbangWhiteoutTimer * 1.8)})`;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }

  // 16. PLAYER HEALTH-STATE SCREEN-EDGE VIGNETTES (Cached Offscreen Canvases — disabled inside DEV-87 Disco)
  if (isDev87Scene) {
    // Keep DEV-87 bright & vibrant with zero crimson danger vignettes
  } else if (player.damageFlashTimer > 0) {
    ctx.fillStyle = `rgba(217, 4, 41, ${Math.min(0.45, player.damageFlashTimer * 1.4)})`;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  } else if (hpRatio < 0.305 && player.hp > 0) {
    const hb = Math.pow(Math.max(0, Math.sin(timeSec * 2.85 * Math.PI)), 2);
    const dangerCvs = getCachedVignetteCanvas(
      'STATUS_DANGER',
      canvasWidth,
      canvasHeight,
      (vCtx, cw, ch) => {
        const vig = vCtx.createRadialGradient(
          cw / 2,
          ch / 2,
          ch * 0.26,
          cw / 2,
          ch / 2,
          cw * 0.62,
        );
        vig.addColorStop(0, 'rgba(217, 4, 41, 0)');
        vig.addColorStop(1, 'rgba(217, 4, 41, 1)');
        vCtx.fillStyle = vig;
        vCtx.fillRect(0, 0, cw, ch);
      },
    );
    if (dangerCvs) {
      ctx.save();
      ctx.globalAlpha = 0.22 + hb * 0.24;
      ctx.drawImage(dangerCvs, 0, 0);
      ctx.restore();
    }
  } else if (hpRatio < 0.655 && player.hp > 0) {
    const cautionCvs = getCachedVignetteCanvas(
      'STATUS_CAUTION',
      canvasWidth,
      canvasHeight,
      (vCtx, cw, ch) => {
        const vig = vCtx.createRadialGradient(
          cw / 2,
          ch / 2,
          ch * 0.34,
          cw / 2,
          ch / 2,
          cw * 0.64,
        );
        vig.addColorStop(0, 'rgba(244, 162, 97, 0)');
        vig.addColorStop(1, 'rgba(244, 162, 97, 0.16)');
        vCtx.fillStyle = vig;
        vCtx.fillRect(0, 0, cw, ch);
      },
    );
    if (cautionCvs) {
      ctx.drawImage(cautionCvs, 0, 0);
    }
  } else if (player.toxic) {
    const tPulse = 0.5 + 0.5 * Math.sin(timeSec * 3.6);
    const toxicCvs = getCachedVignetteCanvas(
      'STATUS_TOXIC',
      canvasWidth,
      canvasHeight,
      (vCtx, cw, ch) => {
        const vig = vCtx.createRadialGradient(
          cw / 2,
          ch / 2,
          ch * 0.34,
          cw / 2,
          ch / 2,
          cw * 0.64,
        );
        vig.addColorStop(0, 'rgba(16, 185, 129, 0)');
        vig.addColorStop(0.75, 'rgba(16, 185, 129, 0.45)');
        vig.addColorStop(1, 'rgba(168, 85, 247, 1)');
        vCtx.fillStyle = vig;
        vCtx.fillRect(0, 0, cw, ch);
      },
    );
    if (toxicCvs) {
      ctx.save();
      ctx.globalAlpha = 0.14 + tPulse * 0.08;
      ctx.drawImage(toxicCvs, 0, 0);
      ctx.restore();
    }
  } else if (player.frozen) {
    if (gfx.enableVignetteFractures) {
      const frozenCvs = getCachedVignetteCanvas(
        'STATUS_FROZEN',
        canvasWidth,
        canvasHeight,
        (vCtx, cw, ch) => {
          const fVig = vCtx.createRadialGradient(
            cw / 2,
            ch / 2,
            ch * 0.32,
            cw / 2,
            ch / 2,
            cw * 0.64,
          );
          fVig.addColorStop(0, 'rgba(34, 211, 238, 0)');
          fVig.addColorStop(1, 'rgba(34, 211, 238, 1)');
          vCtx.fillStyle = fVig;
          vCtx.fillRect(0, 0, cw, ch);
        },
      );
      if (frozenCvs) {
        ctx.save();
        ctx.globalAlpha = 0.18 + 0.06 * Math.sin(timeSec * 4.5);
        ctx.drawImage(frozenCvs, 0, 0);
        ctx.restore();
      }
    }
  } else if (player.poisoned) {
    const pPulse = 0.07 + 0.05 * Math.sin(timeSec * 3.4);
    ctx.fillStyle = `rgba(132, 204, 22, ${pPulse})`;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  } else if (player.infected) {
    const infPulse = 0.05 + 0.04 * Math.sin(timeSec * 2.8);
    ctx.fillStyle = `rgba(244, 162, 97, ${infPulse})`;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }

  if (doorFadeAlpha > 0.005) {
    ctx.fillStyle = `rgba(7, 9, 13, ${Math.min(1, doorFadeAlpha)})`;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }

  // 16a. SHOT GRAMMAR PROCEDURAL OVERLAYS (Formats 1, 3, 4, 5, 6)
  if (safeState.activeCutsceneId && deathEase <= 0) {
    drawCutsceneShotGrammarOverlay(ctx, safeState, zoom, camX, camY);
  }

  // 16b. LIVE MICRO-CUTSCENE SLIDING TOP & BOTTOM CINEMA LETTERBOX BARS
  const cutLetterbox = clamp(state.cutsceneLetterboxProgress ?? 0, 0, 1);
  if (cutLetterbox > 0.005 && deathEase <= 0) {
    const smoothLb = 1 - Math.pow(1 - cutLetterbox, 3);
    const targetLbPx = state.activeCutsceneId === 'scene_01_arrival' ? 36 : 54;
    const lbH = Math.round(targetLbPx * smoothLb);
    if (lbH > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(4, 6, 10, 0.94)';
      ctx.fillRect(0, 0, canvasWidth, lbH);
      ctx.fillRect(0, canvasHeight - lbH, canvasWidth, lbH);

      ctx.strokeStyle = `rgba(46, 196, 182, ${0.58 * smoothLb})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, lbH);
      ctx.lineTo(canvasWidth, lbH);
      ctx.moveTo(0, canvasHeight - lbH);
      ctx.lineTo(canvasWidth, canvasHeight - lbH);
      ctx.stroke();

      if (state.cutsceneTitleBadge && cutLetterbox > 0.35) {
        ctx.globalAlpha = clamp((cutLetterbox - 0.35) / 0.45, 0, 1);
        ctx.fillStyle = '#2EC4B6';
        ctx.font = "bold 13px 'Chakra Petch', 'Share Tech Mono', monospace";
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const titleStr = `[ ${state.cutsceneTitleBadge} ]`;
        ctx.fillText(titleStr, 24, lbH * 0.52);

        if (state.cutsceneShotFormatId) {
          const titleW = ctx.measureText(titleStr).width;
          const fmtTag = SHOT_FORMAT_LABELS[state.cutsceneShotFormatId];
          ctx.font = "bold 11px 'Share Tech Mono', monospace";
          const tagW = ctx.measureText(fmtTag).width + 18;
          const tagX = 24 + titleW + 14;
          if (tagX + tagW < canvasWidth - 220) {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
            ctx.strokeStyle = 'rgba(103, 232, 249, 0.7)';
            ctx.lineWidth = 1.2;
            ctx.fillRect(tagX, lbH * 0.52 - 11, tagW, 22);
            ctx.strokeRect(tagX, lbH * 0.52 - 11, tagW, 22);
            ctx.fillStyle = '#67E8F9';
            ctx.fillText(fmtTag, tagX + 9, lbH * 0.52 + 0.5);
          }
        }
      }
      ctx.restore();
    }
  }

  // 17. 3.2-SECOND SLOW-MOTION DEFEAT SEQUENCE OVERLAYS
  if (deathEase > 0) {
    const dtT = defeat?.timerSec ?? deathTransitionProgress * 3.2;
    const haz = defeat?.hazardSource ?? 'HUSK';
    const d1Var = defeat?.defeat1Variant;

    // Cold slate atmospheric wash (reinforces desaturation across all GPU backends)
    ctx.fillStyle = `rgba(15, 23, 42, ${0.34 * deathEase})`;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // 1A SWARM: Converging textured Bio-Husk / Riot / Crawler sprites closing in around perimeter
    if (
      (d1Var === 'defeat_1a_swarm' ||
        (!d1Var &&
          (haz === 'HUSK' ||
            haz === 'ARMORED_HUSK' ||
            haz === 'BLIND_CRAWLER'))) &&
      dtT >= 0.45
    ) {
      const swarmProg = clamp((dtT - 0.45) / 1.8, 0, 1);
      const swarmAlpha = clamp((dtT - 0.45) / 0.55, 0, 0.86);
      const swarmAngles = [-2.5, -0.6, 0.55, 2.45];
      const swarmVariants = [
        haz === 'ARMORED_HUSK'
          ? 'armored_riot_husk'
          : haz === 'BLIND_CRAWLER'
            ? 'blind_crawler'
            : 'husk',
        'husk',
        haz === 'BLIND_CRAWLER' ? 'blind_crawler' : 'husk',
        haz === 'ARMORED_HUSK' ? 'armored_riot_husk' : 'husk',
      ] as const;
      for (let sIdx = 0; sIdx < swarmAngles.length; sIdx++) {
        const ang = swarmAngles[sIdx];
        const dist = 370 - swarmProg * 140;
        const sx = canvasWidth * 0.5 + Math.cos(ang) * dist;
        const sy = canvasHeight * 0.64 + Math.sin(ang) * dist * 0.48;
        renderEnemySprite(ctx, {
          variant: swarmVariants[sIdx],
          x: sx,
          y: sy,
          drawSize: 175 + (sIdx % 2) * 20,
          action: 'ATTACK',
          facingRight: Math.cos(ang) < 0,
          silhouetteShade: true,
          glowingEyes: true,
          rimColor: '#D90429',
          alpha: swarmAlpha,
          timeSec: dtT + sIdx * 0.35,
          assets: state.assets,
        });
      }
    }

    // 1C WARDEN COLLAR SLAM (BIO_WARDEN / APEX_BIO_WARDEN): Towering textured Bio-Warden / Apex sprite with shock-collar arcs
    if (
      (d1Var === 'defeat_1c_warden_slam' ||
        haz === 'BIO_WARDEN' ||
        haz === 'APEX_BIO_WARDEN') &&
      dtT >= 0.65
    ) {
      const isApex = haz === 'APEX_BIO_WARDEN';
      const loomProg = clamp((dtT - 0.65) / 2.2, 0, 1);
      const loomEase = 1 - Math.pow(1 - loomProg, 2);
      const loomSize = Math.round(350 + loomEase * 145);
      const silX = canvasWidth * 0.5;
      const silY = canvasHeight + 48 - loomEase * 32;

      renderEnemySprite(ctx, {
        variant: isApex ? 'boss_apex_warden' : 'bio_warden',
        x: silX,
        y: silY,
        drawSize: loomSize,
        action: 'ATTACK',
        facingRight: true,
        silhouetteShade: true,
        collarShocked: true,
        glowingEyes: true,
        rimColor: isApex ? '#FF1E42' : '#2EC4B6',
        alpha: clamp((dtT - 0.65) / 0.5, 0, 0.94),
        timeSec: dtT,
        assets: state.assets,
      });
    }

    // 1B ACID / CRYO (`SPITTER_ACID` / cryo rooms): Emerald & sub-zero frost static interference
    if (
      (d1Var === 'defeat_1b_acid_cryo' || haz === 'SPITTER_ACID') &&
      dtT >= 0.75
    ) {
      const staticIntensity = clamp((dtT - 0.75) / 1.4, 0, 1);
      ctx.save();
      for (let b = 0; b < 16; b++) {
        const by = (b * 49 + Math.floor(dtT * 260)) % canvasHeight;
        const bh = 2 + (b % 4) * 3;
        ctx.fillStyle =
          b % 3 === 0
            ? `rgba(217, 4, 41, ${0.22 * staticIntensity})`
            : b % 3 === 1
              ? `rgba(132, 204, 22, ${0.14 * staticIntensity})`
              : `rgba(226, 232, 240, ${0.12 * staticIntensity})`;
        ctx.fillRect(0, by, canvasWidth, bh);
      }
      ctx.restore();
    }

    // Pulsing crimson edge vignette (cached offscreen radial gradient)
    const crimsonPulse = 0.5 + 0.5 * Math.sin(dtT * 6.8);
    const deathVigCvs = getCachedVignetteCanvas(
      'DEATH_CRIMSON_VIG',
      canvasWidth,
      canvasHeight,
      (vCtx, cw, ch) => {
        const vig = vCtx.createRadialGradient(
          cw / 2,
          ch / 2,
          ch * 0.16,
          cw / 2,
          ch / 2,
          cw * 0.58,
        );
        vig.addColorStop(0, 'rgba(217, 4, 41, 0.1)');
        vig.addColorStop(0.62, 'rgba(140, 6, 28, 0.48)');
        vig.addColorStop(1, 'rgba(4, 6, 10, 0.93)');
        vCtx.fillStyle = vig;
        vCtx.fillRect(0, 0, cw, ch);
      },
    );
    if (deathVigCvs) {
      ctx.save();
      ctx.globalAlpha = clamp((0.75 + crimsonPulse * 0.25) * deathEase, 0, 1);
      ctx.drawImage(deathVigCvs, 0, 0);
      ctx.restore();
    }

    const barH = Math.round(canvasHeight * 0.085 * deathEase);
    if (barH > 0) {
      ctx.fillStyle = '#04060A';
      ctx.fillRect(0, 0, canvasWidth, barH);
      ctx.fillRect(0, canvasHeight - barH, canvasWidth, barH);

      ctx.strokeStyle = `rgba(217, 4, 41, ${(0.55 + crimsonPulse * 0.35) * deathEase})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, barH);
      ctx.lineTo(canvasWidth, barH);
      ctx.moveTo(0, canvasHeight - barH);
      ctx.lineTo(canvasWidth, canvasHeight - barH);
      ctx.stroke();
    }

    // Smooth fade to black near end of 3.2s sequence (2.68s -> 3.20s) into SIGNAL LOST // OPERATIVE DOWN
    if (deathTransitionProgress > 0.83) {
      const fadeToVignette = (deathTransitionProgress - 0.83) / 0.17;
      ctx.fillStyle = `rgba(4, 6, 10, ${Math.min(1, fadeToVignette)})`;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }
  }
}

function drawVatsHolographicOverlay(
  ctx: CanvasRenderingContext2D,
  state: RenderFrameState,
  zoom: number,
  camX: number,
  camY: number,
): void {
  if (state?.room?.id === 'dev_87') return;
  const vats = state?.vatsRenderState;
  if (!vats || !vats.active) return;
  const {
    canvasWidth,
    canvasHeight,
    player,
    husks = [],
    ngPlusEscalationActive = false,
  } = state;
  const room = getSafeRenderRoom(state.room);

  ctx.save();

  // 1. Crisp 1.5px #22D3EE Tactical Vignette Bracket Corners + Header Tag (zero screen dimming, zero shadowBlur)
  const inset = 14;
  const arm = 28;
  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  // Top-left
  ctx.moveTo(inset, inset + arm);
  ctx.lineTo(inset, inset);
  ctx.lineTo(inset + arm, inset);
  // Top-right
  ctx.moveTo(canvasWidth - inset - arm, inset);
  ctx.lineTo(canvasWidth - inset, inset);
  ctx.lineTo(canvasWidth - inset, inset + arm);
  // Bottom-left
  ctx.moveTo(inset, canvasHeight - inset - arm);
  ctx.lineTo(inset, canvasHeight - inset);
  ctx.lineTo(inset + arm, canvasHeight - inset);
  // Bottom-right
  ctx.moveTo(canvasWidth - inset - arm, canvasHeight - inset);
  ctx.lineTo(canvasWidth - inset, canvasHeight - inset);
  ctx.lineTo(canvasWidth - inset, canvasHeight - inset - arm);
  ctx.stroke();

  const targetEnemy = vats.targetEnemyId
    ? husks.find(
        (h) =>
          h.id === vats.targetEnemyId &&
          h.roomId === room.id &&
          h.state !== 'DEAD',
      )
    : undefined;
  const matchupBadge =
    vats.matchupBadge !== undefined
      ? vats.matchupBadge
      : targetEnemy
        ? getVatsTargetMatchupBadge(
            targetEnemy.variant,
            player.equippedWeapon,
            vats.selectedZone,
            (targetEnemy.shockedTimer ?? 0) > 0,
          )
        : null;

  const headerTag = 'V.A.T.S. BULLET TIME • 0.20x';
  ctx.font = "bold 11px 'JetBrains Mono', monospace";
  const tagW = measureCachedTextWidth(ctx, headerTag) + 22;
  const badgeText = matchupBadge ? `[${matchupBadge.label}]` : '';
  ctx.font = "bold 10.5px 'JetBrains Mono', monospace";
  const badgeW = matchupBadge ? measureCachedTextWidth(ctx, badgeText) + 18 : 0;
  const headerGap = matchupBadge ? 8 : 0;
  const totalHeaderW = tagW + headerGap + badgeW;
  const tagX = Math.round((canvasWidth - totalHeaderW) * 0.5);
  const tagY = 14;
  ctx.fillStyle = 'rgba(6, 9, 15, 0.92)';
  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 1.5;
  ctx.fillRect(tagX, tagY, tagW, 24);
  ctx.strokeRect(tagX, tagY, tagW, 24);
  ctx.font = "bold 11px 'JetBrains Mono', monospace";
  ctx.fillStyle = '#22D3EE';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(headerTag, tagX + tagW * 0.5, tagY + 12.5);

  if (matchupBadge) {
    const bx = tagX + tagW + headerGap;
    ctx.fillStyle = 'rgba(6, 9, 15, 0.94)';
    ctx.strokeStyle = matchupBadge.color;
    ctx.lineWidth = 1.5;
    ctx.fillRect(bx, tagY, badgeW, 24);
    ctx.strokeRect(bx, tagY, badgeW, 24);
    ctx.fillStyle = matchupBadge.color;
    ctx.fillRect(bx, tagY, 3, 24);
    ctx.font = "bold 10.5px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, bx + badgeW * 0.5 + 1, tagY + 12.5);
  }

  // 2. Resolve LOS Targets for Primary Reticle + Secondary Target Switch Brackets
  const activeObs = (room.obstacles ?? []).filter((o) => {
    if (!o) return false;
    if (o.id === 'b2t_reactor_vines' && state.vinesCleared) return false;
    if (o.id === 'b207_bridge_gap' && state.b207BridgeLowered) return false;
    if (o.id === 'dev_sector87_blast_door' && state.sector87Unlocked) return false;
    return true;
  });
  let candidateEnemies: BioHuskEntity[] = [];
  if (vats.candidateIds && vats.candidateIds.length > 0) {
    const idSet = new Set(vats.candidateIds);
    candidateEnemies = husks.filter(
      (h) =>
        idSet.has(h.id) &&
        h.roomId === room.id &&
        h.state !== 'DEAD' &&
        h.state !== 'DOWNED_KNEE',
    );
  } else {
    candidateEnemies = findVatsTargetsInLos(
      player.x,
      player.y,
      husks,
      activeObs,
      640,
      {
        roomId: room.id,
        crates: state.crates,
        ngPlusEscalationActive,
      },
    ).map((c) => c.enemy);
  }

  for (let i = 0; i < candidateEnemies.length; i++) {
    const cand = candidateEnemies[i];
    if (cand.id === vats.targetEnemyId) continue;
    const csx = (cand.x - camX) * zoom;
    const csy = (cand.y - camY) * zoom - 28 * zoom;
    const rad = Math.max(18, 22 * zoom);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.62)';
    ctx.lineWidth = 1.4;
    for (let a = 0; a < 4; a++) {
      const startA = a * (Math.PI * 0.5) + 0.35;
      const endA = a * (Math.PI * 0.5) + Math.PI * 0.5 - 0.35;
      ctx.beginPath();
      ctx.arc(csx, csy, rad, startA, endA);
      ctx.stroke();
    }
    const switchTxt = '[A/D] TARGET';
    ctx.font = "bold 9px 'JetBrains Mono', monospace";
    const sw = measureCachedTextWidth(ctx, switchTxt) + 12;
    const sy = csy - rad - 16;
    ctx.fillStyle = 'rgba(6, 9, 15, 0.9)';
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.65)';
    ctx.lineWidth = 1;
    ctx.fillRect(csx - sw * 0.5, sy, sw, 14);
    ctx.strokeRect(csx - sw * 0.5, sy, sw, 14);
    ctx.fillStyle = '#22D3EE';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(switchTxt, csx, sy + 7.5);
  }

  // 3. Locked Target Holographic Wire-Reticle + 4 Interactive Callout Pills
  if (!vats.targetEnemyId || !targetEnemy) {
    ctx.restore();
    return;
  }

  const variant = targetEnemy.variant ?? 'husk';
  const standeeSize =
    variant === 'bio_warden'
      ? 110
      : variant === 'armored_riot_husk'
        ? 98
        : variant === 'acid_spitter'
          ? 94
          : variant === 'blind_crawler'
            ? 80
            : 84;
  const tsx = (targetEnemy.x - camX) * zoom;
  const tsy = (targetEnemy.y - camY) * zoom;
  const limbBoxes = getEnemyLimbScreenBoxes(tsx, tsy, standeeSize, zoom);

  // Outer silhouette framing brackets
  const b = limbBoxes.bounds;
  const bArm = Math.max(8, Math.min(14, b.w * 0.25));
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(b.x, b.y + bArm);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(b.x + bArm, b.y);
  ctx.moveTo(b.x + b.w - bArm, b.y);
  ctx.lineTo(b.x + b.w, b.y);
  ctx.lineTo(b.x + b.w, b.y + bArm);
  ctx.moveTo(b.x, b.y + b.h - bArm);
  ctx.lineTo(b.x, b.y + b.h);
  ctx.lineTo(b.x + bArm, b.y + b.h);
  ctx.moveTo(b.x + b.w - bArm, b.y + b.h);
  ctx.lineTo(b.x + b.w, b.y + b.h);
  ctx.lineTo(b.x + b.w, b.y + b.h - bArm);
  ctx.stroke();

  const mirrorLeft =
    limbBoxes.zones.HEAD.calloutX + limbBoxes.zones.HEAD.calloutW >
    canvasWidth - 16;
  const firstY = limbBoxes.zones.HEAD.calloutY;
  const lastBox = limbBoxes.zones.LEGS;
  const stackHeight = lastBox.calloutY + lastBox.calloutH - firstY;
  const yShift =
    firstY < 46
      ? 46 - firstY
      : firstY + stackHeight > canvasHeight - 16
        ? canvasHeight - 16 - (firstY + stackHeight)
        : 0;
  const torsoBaseDmg = vats.expectedDmg?.TORSO ?? 0;

  for (let i = 0; i < VATS_ZONE_ORDER.length; i++) {
    const zone = VATS_ZONE_ORDER[i];
    const zb = limbBoxes.zones[zone];
    const isSel = vats.selectedZone === zone;
    const isHov = vats.hoveredZone === zone;

    const selAccent =
      zone === 'HEAD' ? '#EF4444' : zone === 'TORSO' ? '#22D3EE' : '#F59E0B';
    const zoneStroke = isSel
      ? selAccent
      : isHov
        ? '#22D3EE'
        : 'rgba(34, 211, 238, 0.42)';

    // Draw wire-reticle segment box over the target silhouette
    ctx.strokeStyle = zoneStroke;
    ctx.lineWidth = isSel ? 1.8 : isHov ? 1.4 : 1.0;
    ctx.strokeRect(zb.x, zb.y, zb.w, zb.h);

    if (isSel) {
      ctx.fillStyle =
        zone === 'HEAD'
          ? 'rgba(239, 68, 68, 0.14)'
          : zone === 'TORSO'
            ? 'rgba(34, 211, 238, 0.12)'
            : 'rgba(245, 158, 11, 0.14)';
      ctx.fillRect(zb.x, zb.y, zb.w, zb.h);
    }

    const pillW = zb.calloutW;
    const pillH = zb.calloutH;
    const pillX = mirrorLeft
      ? Math.max(16, tsx - b.w * 0.72 - 12 - pillW)
      : zb.calloutX;
    const pillY = zb.calloutY + yShift;
    const leaderEndX = mirrorLeft ? pillX + pillW : pillX;
    const leaderEndY = pillY + pillH * 0.5;

    // 1px crisp leader line + target anchor dot
    ctx.strokeStyle = isSel ? selAccent : isHov ? '#22D3EE' : 'rgba(34, 211, 238, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(zb.centerX, zb.centerY);
    ctx.lineTo(leaderEndX, leaderEndY);
    ctx.stroke();

    ctx.fillStyle = isSel ? selAccent : '#22D3EE';
    ctx.beginPath();
    ctx.arc(zb.centerX, zb.centerY, isSel ? 3 : 2, 0, Math.PI * 2);
    ctx.fill();

    // Callout pill background (#06090F) & border
    ctx.fillStyle = 'rgba(6, 9, 15, 0.94)';
    ctx.strokeStyle = isSel ? selAccent : isHov ? '#22D3EE' : '#334155';
    ctx.lineWidth = isSel ? 1.5 : 1.1;
    ctx.fillRect(pillX, pillY, pillW, pillH);
    ctx.strokeRect(pillX, pillY, pillW, pillH);

    if (isSel) {
      ctx.fillStyle = selAccent;
      ctx.fillRect(pillX, pillY, 3, pillH);
    }

    const rawChance = vats.hitChances?.[zone] ?? 0;
    const pct =
      rawChance <= 1 ? Math.round(rawChance * 100) : Math.round(rawChance);
    const dmgVal = Math.round(vats.expectedDmg?.[zone] ?? 0);

    let effectTag = '1.0x BASE';
    if (zone === 'HEAD') {
      if (torsoBaseDmg > 0 && dmgVal > 0) {
        effectTag = `${(dmgVal / torsoBaseDmg).toFixed(1)}x CRIT`;
      } else {
        effectTag = 'CRIT • DAZE';
      }
    } else if (zone === 'TORSO') {
      effectTag = pct >= 100 ? '1.0x BASE • CQB' : '1.0x BASE';
    } else if (zone === 'ARMS') {
      effectTag = targetEnemy.armCrippled ? 'CRIPPLED -45% ATK' : '-45% ATK';
    } else if (zone === 'LEGS') {
      effectTag = targetEnemy.legCrippled ? 'CRIPPLED -50% SPD' : '-50% SPD';
    }

    ctx.font = "bold 9.5px 'JetBrains Mono', monospace";
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = isSel ? '#F8FAFC' : '#CBD5E1';
    ctx.fillText(`${zone} • ${pct}%`, pillX + 7, pillY + 9);

    ctx.textAlign = 'right';
    ctx.fillStyle = isSel ? selAccent : '#22D3EE';
    ctx.fillText(`${dmgVal} DMG`, pillX + pillW - 6, pillY + 9);

    ctx.font = "bold 8px 'JetBrains Mono', monospace";
    ctx.textAlign = 'left';
    ctx.fillStyle = isSel ? selAccent : '#94A3B8';
    ctx.fillText(effectTag, pillX + 7, pillY + 20);
  }

  ctx.restore();
}

function getCachedImg(
  urlOrKey: string,
  assets?: Record<string, HTMLImageElement | null>,
): HTMLImageElement | null {
  return getCachedCharacterAsset(urlOrKey, assets);
}

function isElenaStyleBadge(opId: OperativeId): string {
  return opId === 'elena' ? 'DR. ROSTOVA REACTION' : 'M. VANCE REACTION';
}

function lLineSafe(ctx: CanvasRenderingContext2D, x: number, y: number) {
  if (Number.isFinite(x) && Number.isFinite(y)) {
    ctx.lineTo(x, y);
  }
}
