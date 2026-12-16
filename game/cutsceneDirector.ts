import {
  CAMERA_ZOOM,
  getConfig,
  getGameplayCameraZoom,
  sanitizeDialogueAndHudText,
} from '../constants';
import {clamp, gameAudio} from '../utils/helper';
import {isDevSandboxRoom} from './devSandbox';
import {foleyEngine} from './foleyEngine';
import {getLocalizedElenaRadioDef} from './elenaRadioScripts';
import {getLocaleNarrativePack} from './i18n/narrativeRegistry';
import {localizationDirector} from './localizationDirector';
import {
  AirlockRescuePhase,
  CutsceneShotFormatId,
  Defeat2Variant,
  DialogueSpeaker,
  MicroCutsceneId,
  OperativeId,
  PartnerState,
  PiercingBeamTrace,
  PooledParticle,
  RoomDefinition,
  RoomId,
  TheaterRescuePhase,
} from './types';
import {getLocalizedVanceRadioDef} from './vanceRadioScripts';
import {
  VoiceChannel,
  VoiceProsody,
  VoiceSpeaker,
  computeMaxBeatDurationMs,
  inferDefaultChannel,
  voiceDirector,
} from './voiceDirector';

function getGameplayDefaultZoom(): number {
  return getGameplayCameraZoom();
}

export type CutsceneShotFormat = 1 | 2 | 3 | 4 | 5 | 6;
export type CutsceneFsmState = 'IDLE' | 'ENTERING' | 'PLAYING_BEAT' | 'EXITING';
export const TACTICAL_BASE_ZOOM = 0.72 * CAMERA_ZOOM;

export const SHOT_FORMAT_ZOOM_FACTORS: Record<CutsceneShotFormatId, number> = {
  ESTABLISHING_WIDE: 0.58,
  TACTICAL_CLOSEUP: 1.18,
  PARTITION_TWOSHOT: 1.05,
  LOW_ANGLE_THREAT: 0.95,
  HANDHELD_TREMOR: 0.85,
  MACRO_INSPECT: 1.28,
};

export const SHOT_FORMAT_LABELS: Record<CutsceneShotFormatId, string> = {
  ESTABLISHING_WIDE: 'ESTABLISHING_WIDE • 0.58x',
  TACTICAL_CLOSEUP: 'TACTICAL_CLOSEUP • 1.18x',
  PARTITION_TWOSHOT: 'PARTITION_TWOSHOT • 1.05x',
  LOW_ANGLE_THREAT: 'LOW_ANGLE_THREAT • 0.95x',
  HANDHELD_TREMOR: 'HANDHELD_TREMOR • 0.85x',
  MACRO_INSPECT: 'MACRO_INSPECT • 1.28x',
};

export function getShotFormatCanvasZoom(shotFormatId: CutsceneShotFormatId): number {
  return getConfig('cameraProjectionBaseline') * SHOT_FORMAT_ZOOM_FACTORS[shotFormatId];
}

export function inferShotFormatId(
  sceneId: MicroCutsceneId,
  shotFormat: CutsceneShotFormat,
): CutsceneShotFormatId {
  switch (sceneId) {
    case 'preview_shot_01_wide':
    case 'scene_07_b2_reunion':
      return 'ESTABLISHING_WIDE';
    case 'preview_shot_02_closeup':
    case 'scene_01_arrival':
    case 'scene_b1_airlock_trust':
      return 'TACTICAL_CLOSEUP';
    case 'preview_shot_03_partition':
    case 'scene_02_armored_husk':
    case 'scene_03_partner_sighting':
    case 'scene_06_b1_theater_distraction':
    case 'scene_b1_airlock_bulkhead':
    case 'scene_b207_drawbridge_sacrifice':
    case 'defeat_2a_b105_shutter':
      return 'PARTITION_TWOSHOT';
    case 'preview_shot_04_low_angle':
    case 'scene_05_biowarden_reveal':
    case 'scene_09_b2_elevator_boss':
    case 'scene_b213_valve_sacrifice':
    case 'scene_b214_pre_elevator_pact':
      return 'LOW_ANGLE_THREAT';
    case 'preview_shot_05_tremor':
    case 'scene_04_b1_uplink':
    case 'scene_08_b2_core_injection':
    case 'scene_b112_sterilizer_diversion':
    case 'defeat_2b_b112_steam':
    case 'defeat_2c_b2_partner_down':
      return 'HANDHELD_TREMOR';
    case 'preview_shot_06_macro':
    case 'scene_b208_frozen_corporal':
    case 'scene_b204_stage_one_purge':
    case 'scene_macro_f105_badge':
    case 'scene_macro_f107_trial':
    case 'scene_macro_b108_photo':
      return 'MACRO_INSPECT';
    default:
      if (shotFormat === 2) return 'PARTITION_TWOSHOT';
      if (shotFormat === 4 || shotFormat === 6) return 'LOW_ANGLE_THREAT';
      if (shotFormat === 5 || shotFormat === 3) return 'HANDHELD_TREMOR';
      return 'TACTICAL_CLOSEUP';
  }
}

export interface CutsceneCameraTarget {
  x: number;
  y: number;
}

export interface CutsceneHudSnapshot {
  active: boolean;
  fsmState: CutsceneFsmState;
  sceneId: MicroCutsceneId | null;
  shotFormat: CutsceneShotFormat;
  shotFormatId: CutsceneShotFormatId;
  relativeZoom: number;
  titleBadge: string;
  skippable: boolean;
  speaker: VoiceSpeaker;
  subtitle: string;
  beatIndex: number;
  totalBeats: number;
}

export const INACTIVE_CUTSCENE_HUD: CutsceneHudSnapshot = {
  active: false,
  fsmState: 'IDLE',
  sceneId: null,
  shotFormat: 1,
  shotFormatId: 'TACTICAL_CLOSEUP',
  relativeZoom: TACTICAL_BASE_ZOOM,
  titleBadge: '',
  skippable: true,
  speaker: 'VANCE',
  subtitle: '',
  beatIndex: 0,
  totalBeats: 0,
};

export function getCutsceneHudSnapshot(
  director: CutsceneDirectorState,
): CutsceneHudSnapshot {
  if (director.fsmState === 'IDLE' || !director.active) {
    return INACTIVE_CUTSCENE_HUD;
  }
  const curBeat = director.beats[director.currentBeatIndex];
  const rawSubtitle = curBeat
    ? curBeat.subtitle ?? curBeat.text
    : director.subtitle;
  const cleanTitleBadge = sanitizeDialogueAndHudText(
    director.titleBadge
      .replace(/\s*\/\/\s*/g, ' • ')
      .replace(/\.\.\./g, ' '),
  );
  return {
    active: true,
    fsmState: director.fsmState,
    sceneId: director.sceneId,
    shotFormat: director.shotFormat,
    shotFormatId: director.shotFormatId,
    relativeZoom: director.relativeZoom,
    titleBadge: cleanTitleBadge,
    skippable: director.skippable,
    speaker: curBeat?.speaker ?? director.speaker,
    subtitle: sanitizeDialogueAndHudText(rawSubtitle),
    beatIndex: director.currentBeatIndex,
    totalBeats: director.beats.length,
  };
}

export type SandboxPreviewSceneId =
  | 'scene_01_arrival_vance'
  | 'scene_01_arrival_elena'
  | 'preview_shot_01_wide'
  | 'preview_shot_02_closeup'
  | 'preview_shot_03_partition'
  | 'preview_shot_04_low_angle'
  | 'preview_shot_05_tremor'
  | 'preview_shot_06_macro'
  | 'defeat_2a_b105_shutter'
  | 'defeat_2b_b112_steam'
  | 'defeat_2c_b2_partner_down'
  | 'scene_macro_f105_badge'
  | 'scene_macro_f107_trial'
  | 'scene_macro_b108_photo'
  | 'scene_03_partner_sighting'
  | 'scene_b1_airlock_trust'
  | 'scene_b112_sterilizer_diversion'
  | 'scene_b208_frozen_corporal'
  | 'scene_08_b2_core_injection'
  | 'scene_b214_pre_elevator_pact';

export const SHOWCASE_REEL_SEQUENCE: SandboxPreviewSceneId[] = [
  'preview_shot_01_wide',
  'preview_shot_02_closeup',
  'preview_shot_03_partition',
  'preview_shot_04_low_angle',
  'preview_shot_05_tremor',
  'preview_shot_06_macro',
  'defeat_2a_b105_shutter',
  'defeat_2b_b112_steam',
  'defeat_2c_b2_partner_down',
];

export interface CutsceneBeatSpec {
  speaker: VoiceSpeaker;
  text: string;
  subtitle?: string;
  minStartMs?: number;
  prosody?: VoiceProsody;
  channel?: VoiceChannel;
  isVisualStagingOnly?: boolean;
  stagingDurationMs?: number;
  onBeatStart?: () => void;
}

export interface CutsceneDirectorState {
  fsmState: CutsceneFsmState;
  active: boolean;
  isSandboxPreview?: boolean;
  canMove: boolean;
  canShoot: boolean;
  sceneId: MicroCutsceneId | null;
  shotFormat: CutsceneShotFormat;
  shotFormatId: CutsceneShotFormatId;
  relativeZoom: number;
  roomId: RoomId | null;
  timer: number;
  duration: number;
  beats: CutsceneBeatSpec[];
  currentBeatIndex: number;
  beatElapsedMs: number;
  maxBeatDurationMs: number;
  beatVoiceFinished: boolean;
  voiceGenerationId: number;
  exitTimer: number;
  cameraTarget: CutsceneCameraTarget;
  panelATarget: CutsceneCameraTarget;
  panelBTarget: CutsceneCameraTarget;
  cameraZoom: number;
  speaker: VoiceSpeaker;
  subtitle: string;
  voiceScript: string;
  voiceProsody: VoiceProsody;
  voiceChannel: VoiceChannel;
  titleBadge: string;
  skippable: boolean;
  letterboxProgress: number;
  glitchTimer: number;
  shakeTimer: number;
  shakeMagnitude: number;
  startPlayerX: number;
  startPlayerY: number;
  startPlayerAngle: number;
  beatFlags: Record<string, boolean>;
}

export interface CutsceneRuntimeBridge {
  operativeId: OperativeId;
  room?: RoomDefinition | null;
  roomId?: string;
  mode?: string;
  isExtractionMode?: boolean;
  isSandboxMode?: boolean;
  canvasWidth: number;
  canvasHeight: number;
  playerX: number;
  playerY: number;
  playerAngle: number;
  shotAngle: number;
  walkBob: number;
  moveSpeedRatio: number;
  drawTimer: number;
  recoilTimer: number;
  flashlightOn: boolean;
  camX: number;
  camY: number;
  camZoom: number;
  camKickX: number;
  camKickY: number;
  f108TurretPoweredDown: boolean;
  partnerSightingPhase: 'WAITING' | 'ACTIVE' | 'SEALED';
  partnerSightingTimer: number;
  partnerShutterSlammed: boolean;
  partnerState: PartnerState;
  b1AirlockPhase: AirlockRescuePhase;
  b1TheaterPhase: TheaterRescuePhase;
  b1WardenTurretPhase: 'WAITING' | 'ACTIVE' | 'DONE';
  trustEstablished: boolean;
  neutralizerInjected: boolean;
  apexDefeated: boolean;
  danielLocketRecovered: boolean;
  whistleblowerDriveRecovered: boolean;
  beamTraces: PiercingBeamTrace[];
  setTrustEstablished: (trusted: boolean) => void;
  completeB208FrozenCorporalRewards: () => void;
  completeB204StageOnePurgeRewards: () => void;
  stageB214PactAlly: (opts: {
    activeInRoom: boolean;
    x: number;
    y: number;
    angle: number;
  }) => void;
  stageDefeat2cPartner?: (opts: {
    activeInRoom: boolean;
    x: number;
    y: number;
    angle: number;
    muzzleFlashTimer: number;
    hurtTimer: number;
    calloutText?: string;
    calloutTimer?: number;
  }) => void;
  restoreB214AfterPact: (
    startX: number,
    startY: number,
    startAngle: number,
  ) => void;
  setPlayerTransform: (
    x: number,
    y: number,
    angle: number,
    moveSpeedRatio: number,
    walkBobDelta?: number,
    drawTimer?: number,
  ) => void;
  setCameraState: (camX: number, camY: number, camZoom: number) => void;
  addCameraKick: (kx: number, ky: number) => void;
  setF108TurretPoweredDown: (down: boolean) => void;
  setPartnerSightingState: (
    phase: 'WAITING' | 'ACTIVE' | 'SEALED',
    timer: number,
    slammed: boolean,
  ) => void;
  setB1WardenTurretState: (
    phase: 'WAITING' | 'ACTIVE' | 'DONE',
    timer: number,
    ripped: boolean,
  ) => void;
  stageTheaterWardenAndStartWindow: (opts: {
    startWindow: boolean;
    wardenX?: number;
    wardenY?: number;
    wardenAngle?: number;
    wardenState?: 'PATROL' | 'CHASE' | 'WINDUP';
  }) => void;
  stageB2ReunionAlly: (opts: {
    activeInRoom: boolean;
    reunionDone: boolean;
    x: number;
    y: number;
    angle: number;
    moveSpeedRatio: number;
    walkBobDelta?: number;
    dropTimer: number;
    calloutText?: string;
    calloutTimer?: number;
  }) => void;
  stageScene08CoreInjection: (opts: {
    phase: 'CANISTER_LOCK' | 'TENDRIL_SNARE' | 'PURGE_ACTIVE';
    snarePartner: boolean;
  }) => void;
  stageScene09ApexArrival: (opts: {
    active: boolean;
    x: number;
    y: number;
    angle: number;
    mode: 'INTRO_SHED' | 'PURSUIT';
    leapHeight: number;
    shatterBurstTimer: number;
    hitFlashTimer: number;
    shattered: boolean;
  }) => void;
  finalizeB1AirlockLost: () => void;
  finalizeB1TheaterWoundedDiversion: () => void;
  finalizeB207Sacrifice: () => void;
  finalizeB213Sacrifice: () => void;
  onTriggerB1UplinkIntel: () => void;
  onIntroPhase2HaleStart?: (
    operativeId: OperativeId,
    wasSkipped?: boolean,
  ) => void;
  closeModalsAndCancelCraft?: () => void;
  cleanupCutsceneActors?: (finishedId: MicroCutsceneId | null) => void;
  onReturnToSandbox?: () => void;
  clearSubtitlesImmediate?: () => void;
  onCutsceneExited?: (
    wasSkipped: boolean,
    finishedId: MicroCutsceneId | null,
  ) => void;
  spawnParticles: (
    x: number,
    y: number,
    count: number,
    kind: PooledParticle['kind'],
    color: string,
    baseAngle?: number,
    spread?: number,
  ) => void;
  pushSubtitle: (speaker: DialogueSpeaker, text: string) => void;
}

export type CutsceneBridge = CutsceneRuntimeBridge;

export interface MicroCutsceneSpec {
  sceneId: MicroCutsceneId;
  shotFormat: CutsceneShotFormat;
  shotFormatId?: CutsceneShotFormatId;
  roomId: RoomId;
  duration: number;
  initialCameraTarget: CutsceneCameraTarget;
  initialPanelATarget?: CutsceneCameraTarget;
  initialPanelBTarget?: CutsceneCameraTarget;
  initialCameraZoom?: number;
  speaker: VoiceSpeaker;
  subtitle: string;
  voiceScript?: string;
  voiceProsody?: VoiceProsody;
  voiceChannel?: VoiceChannel;
  titleBadge: string;
  skippable?: boolean;
}

export function createInitialCutsceneDirectorState(): CutsceneDirectorState {
  return {
    fsmState: 'IDLE',
    active: false,
    isSandboxPreview: false,
    canMove: true,
    canShoot: true,
    sceneId: null,
    shotFormat: 1,
    shotFormatId: 'TACTICAL_CLOSEUP',
    relativeZoom: TACTICAL_BASE_ZOOM,
    roomId: null,
    timer: 0,
    duration: 4.0,
    beats: [],
    currentBeatIndex: 0,
    beatElapsedMs: 0,
    maxBeatDurationMs: 2600,
    beatVoiceFinished: false,
    voiceGenerationId: 0,
    exitTimer: 0,
    cameraTarget: {x: 0, y: 0},
    panelATarget: {x: 0, y: 0},
    panelBTarget: {x: 0, y: 0},
    cameraZoom: getGameplayDefaultZoom(),
    speaker: 'VANCE',
    subtitle: '',
    voiceScript: '',
    voiceProsody: 'NORMAL',
    voiceChannel: 'LOCAL',
    titleBadge: '',
    skippable: true,
    letterboxProgress: 0,
    glitchTimer: 0,
    shakeTimer: 0,
    shakeMagnitude: 0,
    startPlayerX: 0,
    startPlayerY: 0,
    startPlayerAngle: 0,
    beatFlags: {},
  };
}

function dispatchCurrentBeatVoice(
  director: CutsceneDirectorState,
  bridge: CutsceneRuntimeBridge,
): void {
  const beat = director.beats[director.currentBeatIndex];
  if (!beat) {
    director.beatVoiceFinished = true;
    director.maxBeatDurationMs = 2600;
    return;
  }

  director.beatElapsedMs = 0;
  director.beatVoiceFinished = false;
  director.speaker = beat.speaker;
  director.voiceProsody = beat.prosody ?? 'NORMAL';
  director.voiceChannel = beat.channel ?? inferDefaultChannel(beat.speaker);
  director.subtitle = sanitizeDialogueAndHudText(
    beat.subtitle ?? beat.text ?? '',
  );
  director.voiceScript = sanitizeDialogueAndHudText(beat.text ?? '');
  beat.onBeatStart?.();

  if (beat.isVisualStagingOnly) {
    director.maxBeatDurationMs = Math.max(400, beat.stagingDurationMs ?? 1800);
    if (beat.text) {
      bridge.pushSubtitle(
        beat.speaker as DialogueSpeaker,
        sanitizeDialogueAndHudText(beat.subtitle ?? beat.text),
      );
    }
    return;
  }

  const cleanVoice = sanitizeDialogueAndHudText(beat.text);
  director.maxBeatDurationMs = computeMaxBeatDurationMs(cleanVoice);
  const myGen = director.voiceGenerationId;
  const myBeatIdx = director.currentBeatIndex;
  const beatChannel = beat.channel ?? inferDefaultChannel(beat.speaker);
  const beatProsody = beat.prosody ?? 'NORMAL';

  voiceDirector.speakLine(
    beat.speaker,
    cleanVoice,
    (sp, clean) => bridge.pushSubtitle(sp, clean),
    () => {
      if (
        director.fsmState !== 'IDLE' &&
        director.voiceGenerationId === myGen &&
        director.currentBeatIndex === myBeatIdx
      ) {
        director.beatVoiceFinished = true;
      }
    },
    {
      tier: 1,
      forceInterruptTape: true,
      prosody: beatProsody,
      channel: beatChannel,
    },
  );
}

function spawnCutsceneTracer(
  pool: PiercingBeamTrace[],
  roomId: RoomId,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color = '#FFF3B0',
  width = 2.4,
  life = 0.11,
): void {
  let slot = pool.find((b) => !b.active);
  if (!slot) slot = pool[0];
  if (!slot) return;
  slot.active = true;
  slot.roomId = roomId;
  slot.x1 = x1;
  slot.y1 = y1;
  slot.x2 = x2;
  slot.y2 = y2;
  slot.maxLife = life;
  slot.life = life;
  slot.color = color;
  slot.width = width;
}

function isStoryCutsceneBlocked(
  bridge: CutsceneRuntimeBridge | null | undefined,
  roomId: string,
): boolean {
  if (!roomId || !bridge?.room) return true;
  if (
    bridge.mode === 'EXTRACTION' ||
    bridge.isExtractionMode ||
    bridge.isSandboxMode
  ) {
    return true;
  }
  const upper = roomId.toUpperCase();
  const lower = roomId.toLowerCase();
  if (
    isDevSandboxRoom(roomId) ||
    upper.startsWith('DEV-') ||
    lower.startsWith('dev_') ||
    lower.startsWith('ext_')
  ) {
    return true;
  }
  return false;
}

export function startMicroCutscene(
  director: CutsceneDirectorState,
  spec: MicroCutsceneSpec,
  triggeredSet: Set<string>,
  bridge: CutsceneRuntimeBridge,
  force = false,
): boolean {
  if (!bridge) return false;
  // Single-Scene Mutex: ignore duplicate proximity/interaction triggers while fsmState !== 'IDLE'
  if (director.fsmState !== 'IDLE') {
    if (!force) {
      return false;
    }
    abortAndCleanup(director, bridge, {wasSkipped: true});
  }

  // Immediately close open modals & safely cancel Field Crafting without consuming ingredients
  bridge.closeModalsAndCancelCraft?.();

  const cleanSub = sanitizeDialogueAndHudText(spec.subtitle);
  const cleanVoice = sanitizeDialogueAndHudText(
    spec.voiceScript ?? spec.subtitle,
  );
  const cleanBadge = sanitizeDialogueAndHudText(spec.titleBadge);

  triggeredSet.add(spec.sceneId);

  const resolvedFormatId =
    spec.shotFormatId ?? inferShotFormatId(spec.sceneId, spec.shotFormat);
  director.fsmState = 'ENTERING';
  director.active = true;
  director.canMove = false;
  director.canShoot = false;
  director.sceneId = spec.sceneId;
  director.shotFormat = spec.shotFormat;
  director.shotFormatId = resolvedFormatId;
  director.relativeZoom = SHOT_FORMAT_ZOOM_FACTORS[resolvedFormatId];
  director.roomId = spec.roomId;
  director.timer = 0;
  director.duration = spec.duration;
  director.beats = [];
  director.currentBeatIndex = 0;
  director.beatElapsedMs = 0;
  director.maxBeatDurationMs = 2600;
  director.beatVoiceFinished = false;
  director.voiceGenerationId += 1;
  director.exitTimer = 0;
  director.cameraTarget = {...spec.initialCameraTarget};
  director.panelATarget = {
    ...(spec.initialPanelATarget ?? spec.initialCameraTarget),
  };
  director.panelBTarget = {
    ...(spec.initialPanelBTarget ?? {
      x: bridge.playerX,
      y: bridge.playerY - 24,
    }),
  };
  director.cameraZoom =
    spec.initialCameraZoom ?? getShotFormatCanvasZoom(resolvedFormatId);
  director.speaker = spec.speaker;
  director.subtitle = cleanSub;
  director.voiceScript = cleanVoice;
  director.voiceProsody = spec.voiceProsody ?? 'NORMAL';
  director.voiceChannel = spec.voiceChannel ?? inferDefaultChannel(spec.speaker);
  director.titleBadge = cleanBadge;
  director.skippable = spec.skippable ?? true;
  director.glitchTimer = 0;
  director.shakeTimer = 0;
  director.shakeMagnitude = 0;
  director.startPlayerX = bridge.playerX;
  director.startPlayerY = bridge.playerY;
  director.startPlayerAngle = bridge.playerAngle;
  director.beatFlags = {};

  const roomWidth = bridge?.room?.width ?? 1200;
  const roomHeight = bridge?.room?.height ?? 780;

  // Scene-specific initial staging & synchronized procedural foley
  if (spec.sceneId === 'scene_01_arrival') {
    director.shotFormatId = 'ESTABLISHING_WIDE';
    director.relativeZoom = 0.58;
    const wideZoom = getConfig('cameraProjectionBaseline') * 0.58;
    if (bridge.operativeId === 'vance') {
      const vx = 335;
      const vy = 612;
      director.startPlayerX = vx;
      director.startPlayerY = vy;
      bridge.setPlayerTransform(vx, vy, 1.38, 0, 0, 0);
      director.cameraTarget = {x: 520, y: 635};
      director.cameraZoom = wideZoom;
      bridge.setCameraState(
        clamp(520 - (bridge.canvasWidth / wideZoom) * 0.5, 0, Math.max(0, roomWidth - bridge.canvasWidth / wideZoom)),
        clamp(635 - (bridge.canvasHeight / wideZoom) * 0.5, 0, Math.max(0, roomHeight - bridge.canvasHeight / wideZoom)),
        wideZoom,
      );
      gameAudio.playSteelDoorSlam();
      bridge.spawnParticles(380, 688, 12, 'frost', '#BAE6FD', -Math.PI / 2, 1.6);
      bridge.spawnParticles(365, 690, 8, 'spark', '#F4A261', -Math.PI / 2, 1.4);
    } else {
      const ex = 134;
      const ey = 410;
      director.startPlayerX = 205;
      director.startPlayerY = 410;
      bridge.setPlayerTransform(ex, ey, 0, 0.72, 0.2, 0);
      director.cameraTarget = {x: 540, y: 365};
      director.cameraZoom = wideZoom;
      bridge.setCameraState(
        clamp(540 - (bridge.canvasWidth / wideZoom) * 0.5, 0, Math.max(0, roomWidth - bridge.canvasWidth / wideZoom)),
        clamp(365 - (bridge.canvasHeight / wideZoom) * 0.5, 0, Math.max(0, roomHeight - bridge.canvasHeight / wideZoom)),
        wideZoom,
      );
      gameAudio.playVentLatchDrop();
      bridge.spawnParticles(86, 410, 12, 'frost', '#67E8F9', 0, 1.3);
      bridge.spawnParticles(345, 315, 10, 'glass_shard', '#E0F2FE', 0, Math.PI * 2);
    }
  } else if (spec.sceneId === 'scene_02_armored_husk') {
    const px =
      bridge.playerX < 620 || bridge.playerY > 560 ? 975 : bridge.playerX;
    const py =
      bridge.playerX < 620 || bridge.playerY > 560 ? 255 : bridge.playerY;
    bridge.setF108TurretPoweredDown(false);
    bridge.setPlayerTransform(
      px,
      py,
      Math.atan2(125 - py, 1015 - px),
      0,
    );
    director.panelATarget = {x: 1015, y: 112};
    director.panelBTarget = {x: px, y: py - 26};
  } else if (spec.sceneId === 'scene_03_partner_sighting') {
    const px =
      bridge.playerX < 760 || bridge.playerY > 580 ? 995 : bridge.playerX;
    const py =
      bridge.playerX < 760 || bridge.playerY > 580 ? 390 : bridge.playerY;
    bridge.setPartnerSightingState('ACTIVE', 0, false);
    bridge.setPlayerTransform(
      px,
      py,
      Math.atan2(390 - py, 1140 - px),
      0,
      0,
      bridge.operativeId === 'vance' ? 0.24 : 0,
    );
    director.glitchTimer = 0.22;
    gameAudio.playStaticGlitchBurst();
    if (bridge.operativeId === 'vance') {
      gameAudio.playSlideCheckRack();
    } else {
      gameAudio.playFootstepStone();
    }
  } else if (spec.sceneId === 'scene_04_b1_uplink') {
    const px =
      bridge.playerX < 180 || bridge.playerY > 720 ? 345 : bridge.playerX;
    const py =
      bridge.playerX < 180 || bridge.playerY > 720 ? 610 : bridge.playerY;
    director.startPlayerX = px;
    director.startPlayerY = py;
    bridge.setPlayerTransform(px, py, -Math.PI / 2, 0, 0, 0.16);
    director.cameraTarget = {
      x: px + 18,
      y: py - 22,
    };
    director.cameraZoom = 2.2;
    director.glitchTimer = 0.22;
    gameAudio.playStaticGlitchBurst();
  } else if (spec.sceneId === 'scene_05_biowarden_reveal') {
    const px = bridge.playerY > 700 ? 640 : bridge.playerX;
    const py = bridge.playerY > 700 ? 410 : bridge.playerY;
    bridge.setB1WardenTurretState('ACTIVE', 0, false);
    bridge.setPlayerTransform(
      px,
      py,
      Math.atan2(80 - py, 820 - px),
      0,
    );
    gameAudio.playSmgBurstFire();
    gameAudio.playArmorRicochetClang();
  } else if (spec.sceneId === 'scene_06_b1_theater_distraction') {
    const px = bridge.playerY > 650 ? 430 : bridge.playerX;
    const py = bridge.playerY > 650 ? 410 : bridge.playerY;
    bridge.stageTheaterWardenAndStartWindow({
      startWindow: false,
      wardenX: 340,
      wardenY: 96,
      wardenAngle: Math.atan2(455 - 96, 615 - 340),
      wardenState: 'CHASE',
    });
    bridge.setPlayerTransform(
      px,
      py,
      Math.atan2(380 - py, 580 - px),
      0,
    );
    director.panelATarget = {x: 375, y: 120};
    director.panelBTarget = {x: 615, y: 420};
    gameAudio.playSteelDoorSlam();
    gameAudio.playBioWardenBootstep(1.0);
  } else if (spec.sceneId === 'scene_07_b2_reunion') {
    const px = bridge.playerY > 680 ? 570 : bridge.playerX;
    const py = bridge.playerY > 680 ? 420 : bridge.playerY;
    bridge.stageB2ReunionAlly({
      activeInRoom: true,
      reunionDone: true,
      x: 445,
      y: 395,
      angle: Math.atan2(py - 395, px - 445),
      moveSpeedRatio: 0,
      dropTimer: 1.65,
    });
    bridge.setPlayerTransform(
      px,
      py,
      Math.atan2(395 - py, 445 - px),
      0,
    );
    gameAudio.playHatchClankDrop();
    gameAudio.playCryoValveHiss();
    bridge.spawnParticles(445, 395, 18, 'frost', '#67E8F9', 0, Math.PI * 2);
  } else if (spec.sceneId === 'scene_08_b2_core_injection') {
    const px = bridge.playerY > 750 ? 645 : bridge.playerX;
    const py = bridge.playerY > 750 ? 685 : bridge.playerY;
    bridge.stageScene08CoreInjection({
      phase: 'CANISTER_LOCK',
      snarePartner: false,
    });
    bridge.setPlayerTransform(
      px,
      py,
      Math.atan2(615 - py, 710 - px),
      0,
    );
    gameAudio.playArmorRicochetClang();
    gameAudio.playCryoValveHiss();
    bridge.spawnParticles(710, 635, 22, 'frost', '#67E8F9', 0, Math.PI * 2);
  } else if (spec.sceneId === 'scene_09_b2_elevator_boss') {
    const px = bridge.playerY > 680 ? 580 : bridge.playerX;
    const py = bridge.playerY > 680 ? 565 : bridge.playerY;
    bridge.stageScene09ApexArrival({
      active: false,
      x: 580,
      y: 440,
      angle: Math.atan2(py - 440, px - 580),
      mode: 'INTRO_SHED',
      leapHeight: 260,
      shatterBurstTimer: 0,
      hitFlashTimer: 0,
      shattered: bridge.neutralizerInjected,
    });
    bridge.setPlayerTransform(
      px,
      py,
      Math.atan2(440 - py, 580 - px),
      0,
    );
    gameAudio.playGeneratorPowerUp();
  } else if (spec.sceneId === 'scene_b1_airlock_bulkhead') {
    const px = bridge.playerX < 750 ? 940 : bridge.playerX;
    const py = bridge.playerY > 650 ? 395 : bridge.playerY;
    bridge.setPlayerTransform(px, py, 0, 0);
    director.panelATarget = {x: 1120, y: 395};
    director.panelBTarget = {x: 1025, y: 395};
    director.cameraTarget = {x: 1070, y: 395};
    director.cameraZoom = 2.16;
    director.glitchTimer = 0.25;
    gameAudio.playCryoValveHiss();
    bridge.spawnParticles(1045, 395, 16, 'frost', '#A7F432', 0, Math.PI * 2);
  } else if (spec.sceneId === 'scene_b1_airlock_trust') {
    bridge.setTrustEstablished(true);
    bridge.setPlayerTransform(892, 462, 0, 0, 0, 0.14);
    director.cameraTarget = {x: 924, y: 444};
    director.cameraZoom = 2.18;
    gameAudio.playAirlockPressureRelease();
    bridge.spawnParticles(956, 452, 16, 'frost', '#BAE6FD', Math.PI, 1.8);
  } else if (spec.sceneId === 'scene_b112_sterilizer_diversion') {
    const px = bridge.playerY > 650 ? 450 : bridge.playerX;
    const py = bridge.playerY > 650 ? 415 : bridge.playerY;
    bridge.setPlayerTransform(px, py, 0, 0);
    bridge.stageTheaterWardenAndStartWindow({
      startWindow: false,
      wardenX: 545,
      wardenY: 265,
      wardenAngle: Math.atan2(455 - 265, 615 - 545),
      wardenState: 'CHASE',
    });
    director.cameraTarget = {x: 615, y: 395};
    director.cameraZoom = 2.15;
  } else if (spec.sceneId === 'scene_b207_drawbridge_sacrifice') {
    const px = bridge.playerX < 800 || bridge.playerY > 650 ? 1065 : bridge.playerX;
    const py = bridge.playerX < 800 || bridge.playerY > 650 ? 455 : bridge.playerY;
    bridge.setPlayerTransform(px, py, Math.PI, 0);
    director.panelATarget = {x: 952, y: 496};
    director.panelBTarget = {x: 1100, y: 430};
    director.cameraTarget = {x: 1020, y: 465};
    director.cameraZoom = 2.12;
  } else if (spec.sceneId === 'scene_b213_valve_sacrifice') {
    const px = bridge.playerY > 740 ? 695 : bridge.playerX;
    const py = bridge.playerY > 740 ? 685 : bridge.playerY;
    bridge.setPlayerTransform(px, py, -Math.PI * 0.75, 0);
    director.cameraTarget = {x: 560, y: 585};
    director.cameraZoom = 2.16;
    gameAudio.playReactorEmergencySiren();
    bridge.spawnParticles(575, 595, 18, 'frost', '#67E8F9', 0, Math.PI * 2);
  } else if (spec.sceneId === 'scene_b214_pre_elevator_pact') {
    bridge.setPlayerTransform(878, 304, 0, 0, 0, 0.12);
    bridge.stageB214PactAlly({
      activeInRoom: true,
      x: 878,
      y: 362,
      angle: 0,
    });
    director.cameraTarget = {x: 920, y: 334};
    director.cameraZoom = 2.14;
    gameAudio.playCableTensionGroan();
    bridge.spawnParticles(1042, 330, 18, 'frost', '#BAE6FD', Math.PI, 1.4);
  } else if (spec.sceneId === 'scene_b208_frozen_corporal') {
    bridge.setPlayerTransform(492, 568, 0.35, 0, 0, 0);
    director.cameraTarget = {x: 525, y: 582};
    director.cameraZoom = 2.24;
    gameAudio.playFrozenCorporalFoley();
    bridge.spawnParticles(530, 585, 16, 'frost', '#BAE6FD', 0, Math.PI * 2);
  } else if (spec.sceneId === 'scene_b204_stage_one_purge') {
    bridge.setPlayerTransform(234, 534, Math.PI / 2, 0, 0, 0);
    director.cameraTarget = {x: 234, y: 582};
    director.cameraZoom = 2.22;
    gameAudio.playStageOnePurgeFoley();
    bridge.spawnParticles(234, 595, 18, 'fire', '#F4A261', -Math.PI / 2, 1.8);
  } else if (spec.sceneId === 'preview_shot_01_wide') {
    bridge.setPlayerTransform(740, 420, -Math.PI / 2, 0, 0, 0.14);
    director.cameraTarget = {x: 740, y: 380};
    director.cameraZoom = getShotFormatCanvasZoom('ESTABLISHING_WIDE');
    gameAudio.playConfirmSelect();
  } else if (spec.sceneId === 'preview_shot_02_closeup') {
    bridge.setPlayerTransform(335, 612, -0.45, 0, 0, 0.22);
    director.cameraTarget = {x: 345, y: 590};
    director.cameraZoom = getShotFormatCanvasZoom('TACTICAL_CLOSEUP');
    gameAudio.playSlideCheckRack();
  } else if (spec.sceneId === 'preview_shot_03_partition') {
    bridge.setPartnerSightingState('ACTIVE', 0.4, false);
    bridge.setPlayerTransform(1020, 390, 0, 0, 0, 0.2);
    director.panelATarget = {x: 1150, y: 390};
    director.panelBTarget = {x: 1020, y: 365};
    director.cameraTarget = {x: 1085, y: 390};
    director.cameraZoom = getShotFormatCanvasZoom('PARTITION_TWOSHOT');
    gameAudio.playStaticGlitchBurst();
  } else if (spec.sceneId === 'preview_shot_04_low_angle') {
    bridge.stageScene09ApexArrival({
      active: false,
      x: 580,
      y: 440,
      angle: Math.PI / 2,
      mode: 'INTRO_SHED',
      leapHeight: 190,
      shatterBurstTimer: 0,
      hitFlashTimer: 0,
      shattered: bridge.neutralizerInjected,
    });
    bridge.setPlayerTransform(580, 560, -Math.PI / 2, 0, 0, 0.18);
    director.cameraTarget = {x: 580, y: 450};
    director.cameraZoom = getShotFormatCanvasZoom('LOW_ANGLE_THREAT');
    gameAudio.playGeneratorPowerUp();
  } else if (spec.sceneId === 'preview_shot_05_tremor') {
    bridge.setPlayerTransform(540, 480, -Math.PI / 2, 0, 0, 0.16);
    director.cameraTarget = {x: 560, y: 460};
    director.cameraZoom = getShotFormatCanvasZoom('HANDHELD_TREMOR');
    director.glitchTimer = 0.28;
    gameAudio.playStaticGlitchBurst();
  } else if (
    spec.sceneId === 'preview_shot_06_macro' ||
    spec.sceneId === 'scene_macro_f105_badge' ||
    spec.sceneId === 'scene_macro_f107_trial' ||
    spec.sceneId === 'scene_macro_b108_photo'
  ) {
    const macroTargets: Record<
      string,
      {px: number; py: number; ang: number; cx: number; cy: number}
    > = {
      preview_shot_06_macro: {px: 492, py: 568, ang: 0.35, cx: 525, cy: 582},
      scene_macro_f105_badge: {px: 315, py: 325, ang: -0.42, cx: 345, cy: 305},
      scene_macro_f107_trial: {px: 705, py: 515, ang: -0.58, cx: 743, cy: 486},
      scene_macro_b108_photo: {px: 488, py: 525, ang: -0.2, cx: 522, cy: 508},
    };
    const mt = macroTargets[spec.sceneId];
    bridge.setPlayerTransform(mt.px, mt.py, mt.ang, 0, 0, 0);
    director.cameraTarget = {x: mt.cx, y: mt.cy};
    director.cameraZoom = getShotFormatCanvasZoom('MACRO_INSPECT');
    gameAudio.playBadgeChime();
  } else if (spec.sceneId === 'defeat_2a_b105_shutter') {
    bridge.setPlayerTransform(940, 395, 0, 0);
    director.panelATarget = {x: 1120, y: 395};
    director.panelBTarget = {x: 1025, y: 395};
    director.cameraTarget = {x: 1070, y: 395};
    director.cameraZoom = getShotFormatCanvasZoom('PARTITION_TWOSHOT');
    director.glitchTimer = 0.25;
    gameAudio.playCryoValveHiss();
    bridge.spawnParticles(1045, 395, 16, 'frost', '#A7F432', 0, Math.PI * 2);
  } else if (spec.sceneId === 'defeat_2b_b112_steam') {
    bridge.setPlayerTransform(450, 415, 0, 0);
    bridge.stageTheaterWardenAndStartWindow({
      startWindow: false,
      wardenX: 545,
      wardenY: 265,
      wardenAngle: Math.atan2(455 - 265, 615 - 545),
      wardenState: 'CHASE',
    });
    director.cameraTarget = {x: 615, y: 395};
    director.cameraZoom = getShotFormatCanvasZoom('HANDHELD_TREMOR');
    gameAudio.playSteamValveBlast();
  } else if (spec.sceneId === 'defeat_2c_b2_partner_down') {
    bridge.setPlayerTransform(830, 445, 0.12, 0, 0, 0.14);
    bridge.stageDefeat2cPartner?.({
      activeInRoom: true,
      x: 904,
      y: 472,
      angle: Math.PI * 0.85,
      muzzleFlashTimer: 0.08,
      hurtTimer: 0,
      calloutText: 'COVERING YOUR FLANK!',
      calloutTimer: 2.2,
    });
    director.cameraTarget = {x: 878, y: 462};
    director.cameraZoom = getShotFormatCanvasZoom('HANDHELD_TREMOR');
    director.glitchTimer = 0.2;
    gameAudio.playRadioStaticSquelch();
  }

  const cutText = getLocaleNarrativePack(
    localizationDirector.getLocale(),
  )?.cutscenes;

  let beats: CutsceneBeatSpec[] = [];
  if (spec.sceneId === 'scene_01_arrival') {
    const isElena = bridge.operativeId === 'elena';
    const phase1Line = isElena
      ? 'Sub zero drift across the skylight. Someone purged the botanical manifolds from downstairs.'
      : "South shutter just welded behind me. Six hours until the thermal wipe, and Daniel's transponder went dark near the greenhouse.";
    const haleDef = isElena
      ? getLocalizedElenaRadioDef('ELENA_RADIO_01')
      : getLocalizedVanceRadioDef('VANCE_RADIO_01');
    const closeZoom = getConfig('cameraProjectionBaseline') * 1.12;

    beats = [
      {
        speaker: isElena ? 'ELENA' : 'VANCE',
        text: '',
        isVisualStagingOnly: true,
        stagingDurationMs: 1650,
      },
      {
        speaker: isElena ? 'ELENA' : 'VANCE',
        text: phase1Line,
        prosody: isElena ? 'SHAKEN' : 'GUARDED',
        channel: 'LOCAL',
        onBeatStart: () => {
          director.shotFormatId = 'TACTICAL_CLOSEUP';
          director.relativeZoom = 1.12;
          director.cameraZoom = closeZoom;
          if (isElena) {
            bridge.setPlayerTransform(205, 410, -0.35, 0, 0, 0.24);
            gameAudio.playCrispClick();
          } else {
            bridge.setPlayerTransform(335, 612, 0.22, 0, 0, 0.24);
            gameAudio.playSlideCheckRack();
          }
        },
      },
      {
        speaker: 'OVERLORD_HALE',
        text: haleDef.script,
        prosody: haleDef.prosody,
        channel: 'RADIO',
        onBeatStart: () => {
          director.shotFormatId = 'TACTICAL_CLOSEUP';
          director.relativeZoom = 1.12;
          director.cameraZoom = closeZoom;
          gameAudio.playRadioStaticSquelch();
          bridge.onIntroPhase2HaleStart?.(bridge.operativeId, false);
        },
      },
    ];
  } else if (spec.sceneId === 'scene_03_partner_sighting') {
    if (bridge.operativeId === 'vance') {
      const lines = cutText
        ? cutText.scene_03_vance
        : [
            'Hands! Show me your hands, right now!',
            "Don't shoot! Please, I'm not armed! Lab coat, look, I work here!",
            "Rostova... cryo wing. Name's Vance, contract extraction. Stay off the main stairs, I'm heading for B1.",
          ];
      beats = [
        {speaker: 'VANCE', text: lines[0], minStartMs: 0, prosody: 'URGENT', channel: 'LOCAL'},
        {speaker: 'ELENA', text: lines[1], minStartMs: 1180, prosody: 'URGENT', channel: 'LOCAL'},
        {speaker: 'VANCE', text: lines[2], minStartMs: 2550, prosody: 'NORMAL', channel: 'LOCAL'},
      ];
    } else {
      const lines = cutText
        ? cutText.scene_03_elena
        : [
            "Wait, wait, don't shoot! Doctor Elena Rostova, cryo wing!",
            "Take a breath, Rostova. Name's Vance. Lock that door behind you and keep your head down.",
          ];
      beats = [
        {speaker: 'ELENA', text: lines[0], minStartMs: 0, prosody: 'URGENT', channel: 'LOCAL'},
        {speaker: 'VANCE', text: lines[1], minStartMs: 1850, prosody: 'NORMAL', channel: 'LOCAL'},
      ];
    }
  } else if (spec.sceneId === 'scene_b1_airlock_trust') {
    if (bridge.operativeId === 'vance') {
      const lines = cutText
        ? cutText.b1AirlockTrust.vanceRoute
        : [
            "You didn't have to open that door... most guys in your uniform would've left me.",
            "My brother Daniel was with Sector Four when the sirens went off. I'm done leaving people behind, Elena. Stick close.",
          ];
      beats = [
        {speaker: 'ELENA', text: lines[0], minStartMs: 0, prosody: 'GUARDED_QUIET', channel: 'LOCAL'},
        {speaker: 'VANCE', text: lines[1], minStartMs: 2200, prosody: 'GUARDED_QUIET', channel: 'LOCAL'},
      ];
    } else {
      const lines = cutText
        ? cutText.b1AirlockTrust.elenaRoute
        : [
            "Thought I was done for in there. You've got guts for a lab coat, doc.",
            "It's Elena. And that thing hunting us down here used to be my mentor, Julian Thorne... I'm not running until I fix what we started.",
          ];
      beats = [
        {speaker: 'VANCE', text: lines[0], minStartMs: 0, prosody: 'GUARDED_QUIET', channel: 'LOCAL'},
        {speaker: 'ELENA', text: lines[1], minStartMs: 2050, prosody: 'GUARDED_QUIET', channel: 'LOCAL'},
      ];
    }
  } else if (spec.sceneId === 'scene_b208_frozen_corporal') {
    const isElena = bridge.operativeId === 'elena';
    const hasPartner = bridge.partnerState === 'UNINJURED';
    beats = [
      {
        speaker: 'SUIT_BLACK_BOX',
        text: cutText
          ? cutText.b208FrozenCorporal.blackBox
          : "Bulkhead override locked! Keep the cryo doors sealed, don't let them reach the lift!",
        minStartMs: 0,
        prosody: 'URGENT',
        channel: 'RADIO',
      },
      isElena
        ? {
            speaker: 'ELENA',
            text: cutText
              ? cutText.b208FrozenCorporal.elenaLine
              : "To Daniel, always, Sarah and Lily... He sealed the annex from the inside so they couldn't reach the elevator. Rest easy, Corporal. I'll make sure they get the truth.",
            minStartMs: 1850,
            prosody: 'RESOLUTE',
            channel: 'LOCAL',
          }
        : {
            speaker: 'VANCE',
            text: cutText
              ? cutText.b208FrozenCorporal.vanceLine
              : "Didn't even get a chance to say goodbye... just held the door till the cold took you. I've got the locket, Danny. Sarah and Lily are gonna know what you did.",
            minStartMs: 1850,
            prosody: 'SOMBER',
            channel: 'LOCAL',
          },
    ];
    if (hasPartner) {
      beats.push(
        isElena
          ? {
              speaker: 'VANCE',
              text: cutText
                ? cutText.b208FrozenCorporal.partnerAfterElena
                : "Thank you, Elena... Let's finish this for him.",
              minStartMs: 3450,
              prosody: 'GUARDED_QUIET',
              channel: 'LOCAL',
            }
          : {
              speaker: 'ELENA',
              text: cutText
                ? cutText.b208FrozenCorporal.partnerAfterVance
                : "He sealed the annex from the inside so they couldn't reach the elevator, Marcus. I swear we'll make sure Sarah and Lily get the truth.",
              minStartMs: 3350,
              prosody: 'RESOLUTE_SOMBER',
              channel: 'LOCAL',
            },
      );
    }
  } else if (spec.sceneId === 'scene_b204_stage_one_purge') {
    const isElena = bridge.operativeId === 'elena';
    const hasPartner = bridge.partnerState === 'UNINJURED';
    beats = [
      {
        speaker: 'VAULT_TERMINAL',
        text: cutText
          ? cutText.b204StageOnePurge.terminal
          : 'Stage One pathogen canisters purged. Pure Cryo Neutralizer catalyst synthesized.',
        minStartMs: 0,
        prosody: 'CLINICAL',
        channel: 'RADIO',
      },
      isElena
        ? {
            speaker: 'ELENA',
            text: cutText
              ? cutText.b204StageOnePurge.elenaLine
              : "My name was on the formula that started all of this... now it's going to finish it.",
            minStartMs: 1750,
            prosody: 'RESOLUTE',
            channel: 'LOCAL',
          }
        : {
            speaker: 'VANCE',
            text: cutText
              ? cutText.b204StageOnePurge.vanceLine
              : "Rostova's private vault... she burned her own samples and left the neutralizer ready. She was trying to stop this from day one.",
            minStartMs: 1750,
            prosody: 'GUARDED',
            channel: 'LOCAL',
          },
    ];
    if (hasPartner) {
      beats.push(
        isElena
          ? {
              speaker: 'VANCE',
              text: cutText
                ? cutText.b204StageOnePurge.partnerAfterElena
                : "You stayed behind to clean up Sterling's mess instead of running, Elena. Let's take that catalyst to the core.",
              minStartMs: 3250,
              prosody: 'GUARDED_QUIET',
              channel: 'LOCAL',
            }
          : {
              speaker: 'ELENA',
              text: cutText
                ? cutText.b204StageOnePurge.partnerAfterVance
                : "Thank you for trusting me, Marcus. Let's inject the core and finish what Julian started.",
              minStartMs: 3350,
              prosody: 'RESOLUTE',
              channel: 'LOCAL',
            },
      );
    }
  } else if (spec.sceneId === 'defeat_2c_b2_partner_down') {
    const isElena = bridge.operativeId === 'elena';
    const partnerSpeaker: VoiceSpeaker = isElena ? 'VANCE' : 'ELENA';
    const playerSpeaker: VoiceSpeaker = isElena ? 'ELENA' : 'VANCE';
    const d2c = cutText?.defeat2c;
    const coverLine = d2c
      ? isElena
        ? d2c.vanceCoverBurst
        : d2c.elenaCoverBurst
      : isElena
        ? "Don't stop, push forward! I've got your six!"
        : "I pushed them back, keep moving! I'll make it to the shaft!";
    const reactLine = d2c
      ? isElena
        ? d2c.elenaReaction
        : d2c.vanceReaction
      : isElena
        ? "Marcus... hold on. I'll finish this and come back for you."
        : "Elena... I've got it from here. See you at the elevator.";
    beats = [
      {speaker: partnerSpeaker, text: coverLine, minStartMs: 0, prosody: 'URGENT', channel: 'LOCAL'},
      {speaker: playerSpeaker, text: reactLine, minStartMs: 1850, prosody: 'SHAKEN_BREATHLESS', channel: 'RADIO'},
    ];
  } else if (spec.sceneId === 'scene_08_b2_core_injection') {
    if (bridge.partnerState === 'UNINJURED') {
      beats = [
        {
          speaker: 'SYSTEM_TERMINAL',
          text: cutText
            ? cutText.scene_08.coreLockHud
            : 'CRYO NECROSIS NEUTRALIZER LOCKED // SUBZERO FROST WAVES SPREADING ACROSS DECK!',
          isVisualStagingOnly: true,
          stagingDurationMs: 1750,
        },
        {
          speaker: spec.speaker,
          text: cleanVoice,
          prosody: director.voiceProsody,
          channel: director.voiceChannel,
        },
      ];
    } else {
      beats = [
        {
          speaker: spec.speaker,
          text: cleanVoice,
          subtitle: cleanSub,
          isVisualStagingOnly: true,
          stagingDurationMs: 3600,
        },
      ];
    }
  } else if (spec.sceneId === 'scene_09_b2_elevator_boss') {
    beats = [
      {
        speaker: 'FACILITY_AI',
        text: cutText
          ? cutText.scene_09.hudBanner
          : 'FREIGHT ELEVATOR ASCENDING // APEX STRAIN INCOMING OVERHEAD!',
        isVisualStagingOnly: true,
        stagingDurationMs: 2050,
      },
      {
        speaker: spec.speaker,
        text: cleanVoice,
        prosody: director.voiceProsody,
        channel: director.voiceChannel,
      },
    ];
  } else {
    beats = [
      {
        speaker: spec.speaker,
        text: cleanVoice,
        subtitle: cleanSub,
        prosody: director.voiceProsody,
        channel: director.voiceChannel,
      },
    ];
  }

  director.beats = beats;
  director.currentBeatIndex = 0;
  dispatchCurrentBeatVoice(director, bridge);
  return true;
}

export function beginMicroCutscene(
  director: CutsceneDirectorState,
  spec: MicroCutsceneSpec,
  triggeredSet: Set<string>,
  bridge: CutsceneRuntimeBridge,
  force = false,
): boolean {
  return startMicroCutscene(director, spec, triggeredSet, bridge, force);
}

/**
 * Atomic cutscene teardown guaranteed to run on BOTH natural completion AND skip.
 * Cancels TTS & radio hum, awards cutscene story items/flags, despawns temporary
 * cutscene actors, clears letterbox/camera zoom back to gameplay default zoom, and restores full player control.
 */
export function abortAndCleanup(
  director: CutsceneDirectorState,
  bridge: CutsceneRuntimeBridge,
  opts?: {wasSkipped?: boolean},
): void {
  if (!bridge) return;
  const wasSkipped = Boolean(opts?.wasSkipped);
  const finishedId = director.sceneId;
  const roomW = bridge?.room?.width ?? 1200;
  const roomH = bridge?.room?.height ?? 780;

  voiceDirector.cancelAll();

  if (finishedId === 'scene_01_arrival') {
    bridge.onIntroPhase2HaleStart?.(bridge.operativeId, wasSkipped);
    if (bridge.operativeId === 'vance') {
      bridge.setPlayerTransform(335, 612, -0.45, 0, 0, 0);
    } else {
      bridge.setPlayerTransform(205, 410, -0.58, 0, 0, 0);
    }
  } else if (finishedId === 'scene_02_armored_husk') {
    bridge.setF108TurretPoweredDown(true);
  } else if (finishedId === 'scene_03_partner_sighting') {
    bridge.setPartnerSightingState('SEALED', 5.0, true);
  } else if (finishedId === 'scene_04_b1_uplink') {
    bridge.setPlayerTransform(
      bridge.playerX,
      bridge.playerY,
      -Math.PI / 2,
      0,
      0,
      0,
    );
  } else if (finishedId === 'scene_05_biowarden_reveal') {
    bridge.setB1WardenTurretState('DONE', 4.8, true);
  } else if (finishedId === 'scene_06_b1_theater_distraction') {
    bridge.stageTheaterWardenAndStartWindow({
      startWindow: true,
      wardenX: 560,
      wardenY: 250,
      wardenAngle: Math.atan2(455 - 250, 615 - 560),
      wardenState: 'PATROL',
    });
  } else if (finishedId === 'scene_07_b2_reunion') {
    const flankX = clamp(bridge.playerX - 58, 90, roomW - 90);
    const flankY = clamp(bridge.playerY - 26, 90, roomH - 90);
    bridge.stageB2ReunionAlly({
      activeInRoom: true,
      reunionDone: true,
      x: flankX,
      y: flankY,
      angle: bridge.playerAngle,
      moveSpeedRatio: 0,
      dropTimer: 0,
      calloutText: 'FLANKING READY',
      calloutTimer: 2.2,
    });
  } else if (finishedId === 'scene_08_b2_core_injection') {
    bridge.stageScene08CoreInjection({
      phase: 'PURGE_ACTIVE',
      snarePartner: bridge.partnerState === 'UNINJURED',
    });
  } else if (finishedId === 'scene_09_b2_elevator_boss') {
    bridge.stageScene09ApexArrival({
      active: true,
      x: 580,
      y: 440,
      angle: Math.atan2(bridge.playerY - 440, bridge.playerX - 580),
      mode: 'PURSUIT',
      leapHeight: 0,
      shatterBurstTimer: 0,
      hitFlashTimer: 0,
      shattered: bridge.neutralizerInjected,
    });
  } else if (finishedId === 'scene_b1_airlock_bulkhead') {
    bridge.finalizeB1AirlockLost();
  } else if (finishedId === 'defeat_2a_b105_shutter') {
    bridge.finalizeB1AirlockLost();
  } else if (finishedId === 'scene_b1_airlock_trust') {
    bridge.setTrustEstablished(true);
    bridge.setPlayerTransform(892, 462, 0, 0, 0, 0);
  } else if (finishedId === 'scene_b112_sterilizer_diversion') {
    bridge.finalizeB1TheaterWoundedDiversion();
  } else if (finishedId === 'defeat_2b_b112_steam') {
    bridge.finalizeB1TheaterWoundedDiversion();
  } else if (finishedId === 'defeat_2c_b2_partner_down') {
    bridge.stageDefeat2cPartner?.({
      activeInRoom: false,
      x: 904,
      y: 472,
      angle: 0,
      muzzleFlashTimer: 0,
      hurtTimer: 0,
    });
  } else if (finishedId === 'scene_b207_drawbridge_sacrifice') {
    bridge.finalizeB207Sacrifice();
  } else if (finishedId === 'scene_b213_valve_sacrifice') {
    bridge.finalizeB213Sacrifice();
  } else if (finishedId === 'scene_b214_pre_elevator_pact') {
    bridge.restoreB214AfterPact(
      director.startPlayerX,
      director.startPlayerY,
      director.startPlayerAngle,
    );
  } else if (finishedId === 'scene_b208_frozen_corporal') {
    bridge.completeB208FrozenCorporalRewards();
  } else if (finishedId === 'scene_b204_stage_one_purge') {
    bridge.completeB204StageOnePurgeRewards();
  }

  // Cleanly despawn any temporary cutscene actors so no duplicate standees remain
  bridge.cleanupCutsceneActors?.(finishedId);

  if (wasSkipped) {
    gameAudio.playCrispClick();
  }

  voiceDirector.cancelAll();
  bridge.clearSubtitlesImmediate?.();

  const baseZoom = getGameplayDefaultZoom();
  if (wasSkipped) {
    const viewW = bridge.canvasWidth / baseZoom;
    const viewH = bridge.canvasHeight / baseZoom;
    const targetX =
      roomW <= viewW
        ? (roomW - viewW) * 0.5
        : clamp(bridge.playerX - viewW * 0.5, 0, roomW - viewW);
    const targetY =
      roomH <= viewH
        ? (roomH - viewH) * 0.5
        : clamp(bridge.playerY - viewH * 0.5, 0, roomH - viewH);
    bridge.setCameraState(targetX, targetY, baseZoom);
  }

  const wasSandboxPreview = Boolean(director.isSandboxPreview);
  director.fsmState = 'IDLE';
  director.active = false;
  director.isSandboxPreview = false;
  director.canMove = true;
  director.canShoot = true;
  director.cameraZoom = baseZoom;
  director.sceneId = null;
  director.roomId = null;
  director.subtitle = '';
  director.voiceScript = '';
  director.letterboxProgress = 0;
  director.glitchTimer = 0;
  director.shakeTimer = 0;
  director.shakeMagnitude = 0;
  director.beats = [];
  director.currentBeatIndex = 0;
  director.beatElapsedMs = 0;
  director.maxBeatDurationMs = 2600;
  director.beatVoiceFinished = false;
  director.voiceGenerationId += 1;
  director.exitTimer = 0;

  if (finishedId === 'scene_04_b1_uplink') {
    bridge.onTriggerB1UplinkIntel();
  }

  if (wasSandboxPreview && bridge.onReturnToSandbox) {
    bridge.onReturnToSandbox();
  } else {
    bridge.onCutsceneExited?.(wasSkipped, finishedId);
  }
}

export function finishOrSkipMicroCutscene(
  director: CutsceneDirectorState,
  wasSkipped: boolean,
  bridge: CutsceneRuntimeBridge,
): void {
  if (director.fsmState === 'IDLE' && !director.active) return;
  abortAndCleanup(director, bridge, {wasSkipped});
}

/**
 * Advances cleanly to the next cutscene beat (cancelling current beat speech
 * via `voiceDirector`, advancing `currentBeatIndex`, and speaking the next beat),
 * or finishes cleanly if already on the final beat.
 */
export function advanceCutsceneBeat(
  director: CutsceneDirectorState,
  bridge: CutsceneRuntimeBridge,
): boolean {
  if (!bridge || director.fsmState === 'IDLE' || !director.active) {
    return false;
  }
  if (director.fsmState === 'EXITING') {
    abortAndCleanup(director, bridge, {wasSkipped: false});
    return true;
  }

  gameAudio.playCrispClick();
  voiceDirector.cancelAll();
  director.voiceGenerationId += 1;
  director.fsmState = 'PLAYING_BEAT';
  director.letterboxProgress = 1;

  if (director.currentBeatIndex + 1 < director.beats.length) {
    director.currentBeatIndex += 1;
    dispatchCurrentBeatVoice(director, bridge);
    return true;
  }

  abortAndCleanup(director, bridge, {wasSkipped: false});
  return true;
}

export function checkAndTriggerZone1Cutscenes(
  director: CutsceneDirectorState,
  triggeredSet: Set<string>,
  bridge: CutsceneRuntimeBridge,
): boolean {
  if (director.fsmState !== 'IDLE' || director.active) return false;
  const roomId = bridge?.room?.id ?? bridge?.roomId ?? '';
  if (!roomId || !bridge?.room || isStoryCutsceneBlocked(bridge, roomId)) {
    return false;
  }
  const isElena = bridge.operativeId === 'elena';

  const cutText = getLocaleNarrativePack(
    localizationDirector.getLocale(),
  )?.cutscenes;

  // SCENE 01: Sequenced 3-Phase Opening Intro (Wide 0.58 -> CloseUp 1.12 -> 94.8 MHz Hale -> Control Hand-Off 0.72)
  if (!triggeredSet.has('scene_01_arrival')) {
    if (!isElena && roomId === 'reception') {
      beginMicroCutscene(
        director,
        {
          sceneId: 'scene_01_arrival',
          shotFormat: 1,
          shotFormatId: 'ESTABLISHING_WIDE',
          roomId: 'reception',
          duration: 12.0,
          initialCameraTarget: {x: 520, y: 635},
          initialCameraZoom: getConfig('cameraProjectionBaseline') * 0.58,
          speaker: 'VANCE',
          subtitle:
            "South shutter just welded behind me. Six hours until the thermal wipe, and Daniel's transponder went dark near the greenhouse.",
          voiceScript:
            "South shutter just welded behind me. Six hours until the thermal wipe, and Daniel's transponder went dark near the greenhouse.",
          voiceProsody: 'GUARDED',
          voiceChannel: 'LOCAL',
          titleBadge: '18:00:00 // 1F 01 SOUTH GATE',
          skippable: true,
        },
        triggeredSet,
        bridge,
      );
      return true;
    }

    if (isElena && roomId === 'greenhouse') {
      beginMicroCutscene(
        director,
        {
          sceneId: 'scene_01_arrival',
          shotFormat: 1,
          shotFormatId: 'ESTABLISHING_WIDE',
          roomId: 'greenhouse',
          duration: 12.0,
          initialCameraTarget: {x: 540, y: 365},
          initialCameraZoom: getConfig('cameraProjectionBaseline') * 0.58,
          speaker: 'ELENA',
          subtitle:
            'Sub zero drift across the skylight. Someone purged the botanical manifolds from downstairs.',
          voiceScript:
            'Sub zero drift across the skylight. Someone purged the botanical manifolds from downstairs.',
          voiceProsody: 'SHAKEN',
          voiceChannel: 'LOCAL',
          titleBadge: '18:15:00 // 1F 05 WEST GREENHOUSE',
          skippable: true,
        },
        triggeredSet,
        bridge,
      );
      return true;
    }
  }

  // SCENE 02 (Format 2): Split-Screen Diagonal Motion-Comic Panels
  if (
    !triggeredSet.has('scene_02_armored_husk') &&
    roomId === 'f1_quarantine' &&
    Math.hypot(bridge.playerX - 1015, bridge.playerY - 195) <= 660
  ) {
    beginMicroCutscene(
      director,
      {
        sceneId: 'scene_02_armored_husk',
        shotFormat: 2,
        roomId: 'f1_quarantine',
        duration: 4.3,
        initialCameraTarget: {x: 1015, y: 128},
        initialPanelATarget: {x: 1015, y: 112},
        initialPanelBTarget: {x: bridge.playerX, y: bridge.playerY - 26},
        initialCameraZoom: 2.18,
        speaker: isElena ? 'ELENA' : 'VANCE',
        subtitle: cutText
          ? isElena
            ? cutText.scene_02.subtitleElena
            : cutText.scene_02.subtitleVance
          : isElena
            ? '{amber:Heavy plating} right across the chest. Direct shots will not do much.'
            : '{amber:Frontal armor} shrugged off the turret. Gotta flank that thing.',
        voiceScript: cutText
          ? isElena
            ? cutText.scene_02.voiceElena
            : cutText.scene_02.voiceVance
          : isElena
            ? 'Heavy plating right across the chest. [short] Direct shots will not do much.'
            : 'Frontal armor shrugged off the turret. [short] Gotta flank that thing.',
        voiceProsody: 'URGENT',
        voiceChannel: 'LOCAL',
        titleBadge: cutText
          ? cutText.scene_02.titleBadge
          : 'SCENE 02 // 1F 08 NORTH CORRIDOR',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  // SCENE 03 (Format 3): Emergency CCTV Overlay (CAM 04) — 4.5s Multi-Beat Glass Standoff
  if (
    !triggeredSet.has('scene_03_partner_sighting') &&
    roomId === 'security' &&
    Math.hypot(bridge.playerX - 1065, bridge.playerY - 390) <= 640
  ) {
    beginMicroCutscene(
      director,
      {
        sceneId: 'scene_03_partner_sighting',
        shotFormat: 3,
        roomId: 'security',
        duration: 4.5,
        initialCameraTarget: {x: 1105, y: 390},
        initialCameraZoom: 2.16,
        speaker: isElena ? 'ELENA' : 'VANCE',
        subtitle: cutText
          ? isElena
            ? cutText.scene_03_elena[1]
            : cutText.scene_03_vance[2]
          : isElena
            ? "Take a breath, Rostova. Name's Vance. Lock that door behind you and keep your head down."
            : "Rostova... cryo wing. Name's Vance, contract extraction. Stay off the main stairs, I'm heading for B1.",
        voiceScript: cutText
          ? isElena
            ? cutText.scene_03_elena[0]
            : cutText.scene_03_vance[0]
          : isElena
            ? "Wait, wait, don't shoot! Doctor Elena Rostova, cryo wing!"
            : 'Hands! Show me your hands, right now!',
        voiceProsody: 'URGENT',
        titleBadge: cutText
          ? cutText.scene_03_badge
          : 'SCENE 03 // 1F 10 SECURITY OPS',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  return false;
}

export function checkAndTriggerZone2Cutscenes(
  director: CutsceneDirectorState,
  triggeredSet: Set<string>,
  bridge: CutsceneRuntimeBridge,
): boolean {
  if (director.fsmState !== 'IDLE' || director.active) return false;
  const roomId = bridge?.room?.id ?? bridge?.roomId ?? '';
  if (!roomId || !bridge?.room || isStoryCutsceneBlocked(bridge, roomId)) {
    return false;
  }
  const isElena = bridge.operativeId === 'elena';

  const cutText = getLocaleNarrativePack(
    localizationDirector.getLocale(),
  )?.cutscenes;

  // SCENE 04 (Format 3): Live Bodycam / Lapel Cam 94.8 MHz Uplink
  if (!triggeredSet.has('scene_04_b1_uplink') && roomId === 'b1_airlock') {
    beginMicroCutscene(
      director,
      {
        sceneId: 'scene_04_b1_uplink',
        shotFormat: 3,
        roomId: 'b1_airlock',
        duration: 4.4,
        initialCameraTarget: {x: bridge.playerX + 18, y: bridge.playerY - 22},
        initialCameraZoom: 2.2,
        speaker: isElena ? 'ELENA' : 'VANCE',
        subtitle: cutText
          ? isElena
            ? cutText.scene_04.subtitleElena
            : cutText.scene_04.subtitleVance
          : isElena
            ? 'Facility feeds are completely cut. Switching my {cyan:lapel cam} over to live stream now.'
            : 'Building cameras are dead down here, Hale. Flipping my {cyan:body cam} live now.',
        voiceScript: cutText
          ? isElena
            ? cutText.scene_04.voiceElena
            : cutText.scene_04.voiceVance
          : isElena
            ? 'Facility feeds are completely cut. [short] Switching my lapel cam over to live stream now.'
            : 'Building cameras are dead down here, Hale. [short] Flipping my body cam live now.',
        voiceProsody: 'URGENT',
        voiceChannel: 'RADIO',
        titleBadge: cutText
          ? cutText.scene_04.titleBadge
          : 'SCENE 04 // B1 01 SERVICE LIFT',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  // SCENE 05 (Format 4): Security Observation Glass & Collar Spotlight
  if (
    !triggeredSet.has('scene_05_biowarden_reveal') &&
    roomId === 'b1_airlock' &&
    bridge.b1WardenTurretPhase !== 'DONE' &&
    bridge.playerY < 575
  ) {
    beginMicroCutscene(
      director,
      {
        sceneId: 'scene_05_biowarden_reveal',
        shotFormat: 4,
        roomId: 'b1_airlock',
        duration: 4.8,
        initialCameraTarget: {x: 820, y: 84},
        initialCameraZoom: 2.2,
        speaker: isElena ? 'ELENA' : 'VANCE',
        subtitle: cutText
          ? isElena
            ? cutText.scene_05.subtitleElena
            : cutText.scene_05.subtitleVance
          : isElena
            ? 'Julian... oh God. That {cyan:shock collar} is the only thing slowing him down.'
            : 'Rounds bounced right off him! Look at that glowing {cyan:collar} on his neck.',
        voiceScript: cutText
          ? isElena
            ? cutText.scene_05.voiceElena
            : cutText.scene_05.voiceVance
          : isElena
            ? 'Julian... oh God. [short] That shock collar is the only thing slowing him down.'
            : 'Rounds bounced right off him! [short] Look at that glowing collar on his neck.',
        voiceProsody: isElena ? 'SHAKEN' : 'URGENT',
        voiceChannel: 'LOCAL',
        titleBadge: cutText
          ? cutText.scene_05.titleBadge
          : 'SCENE 05 // B1 01 OBSERVATION GLASS',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  // SCENE 06 (Format 2): Split-Screen Diagonal Motion-Comic Panels
  if (
    !triggeredSet.has('scene_06_b1_theater_distraction') &&
    roomId === 'b1_operating_theater' &&
    bridge.partnerState === 'UNINJURED' &&
    bridge.b1AirlockPhase === 'RESCUED' &&
    bridge.b1TheaterPhase === 'WAITING'
  ) {
    const partnerSpeaker: VoiceSpeaker = isElena ? 'VANCE' : 'ELENA';
    const theaterName = cutText
      ? bridge.trustEstablished
        ? isElena
          ? cutText.partnerCallNames.elenaTrust
          : cutText.partnerCallNames.vanceTrust
        : isElena
          ? cutText.partnerCallNames.elenaGuarded
          : cutText.partnerCallNames.vanceGuarded
      : bridge.trustEstablished
        ? isElena
          ? 'Elena'
          : 'Marcus'
        : isElena
          ? 'Rostova'
          : 'Vance';
    beginMicroCutscene(
      director,
      {
        sceneId: 'scene_06_b1_theater_distraction',
        shotFormat: 2,
        roomId: 'b1_operating_theater',
        duration: 4.5,
        initialCameraTarget: {x: 470, y: 245},
        initialPanelATarget: {x: 380, y: 135},
        initialPanelBTarget: {x: 615, y: 420},
        initialCameraZoom: 2.15,
        speaker: partnerSpeaker,
        subtitle: cutText
          ? cutText.scene_06.subtitle(theaterName)
          : `${theaterName}! Stay back! Hit his {cyan:collar} or pull his focus!`,
        voiceScript: cutText
          ? cutText.scene_06.voice(theaterName)
          : `${theaterName}! Stay back! [short] Hit his collar or pull his focus!`,
        voiceProsody: 'URGENT',
        voiceChannel: 'LOCAL',
        titleBadge: cutText
          ? cutText.scene_06.titleBadge
          : 'SCENE 06 // B1 12 OPERATING THEATER',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  return false;
}

export function triggerScene08CoreInjectionCutscene(
  director: CutsceneDirectorState,
  triggeredSet: Set<string>,
  bridge: CutsceneRuntimeBridge,
): boolean {
  if (
    director.fsmState !== 'IDLE' ||
    director.active ||
    triggeredSet.has('scene_08_b2_core_injection')
  ) {
    return false;
  }
  const hasAlivePartner = bridge.partnerState === 'UNINJURED';
  const isElena = bridge.operativeId === 'elena';
  const partnerSpeaker: VoiceSpeaker = isElena ? 'VANCE' : 'ELENA';
  const playerSpeaker: VoiceSpeaker = isElena ? 'ELENA' : 'VANCE';

  const cutText = getLocaleNarrativePack(
    localizationDirector.getLocale(),
  )?.cutscenes;

  // SCENE 08 (Format 5): Tactical 2.5D Action Clash & Hazard Split
  beginMicroCutscene(
    director,
    {
      sceneId: 'scene_08_b2_core_injection',
      shotFormat: 5,
      roomId: 'b2_reactor',
      duration: hasAlivePartner ? 4.8 : 3.9,
      initialCameraTarget: {x: 710, y: 610},
      initialCameraZoom: 2.18,
      speaker: hasAlivePartner ? partnerSpeaker : playerSpeaker,
      subtitle: cutText
        ? hasAlivePartner
          ? cutText.scene_08.subtitlePartner
          : cutText.scene_08.subtitleSolo
        : hasAlivePartner
          ? 'My leg is caught! Break that glowing {crimson:red node} on the tendril!'
          : '{cyan:Neutralizer} locked! Core purge is active, hold this deck!',
      voiceScript: cutText
        ? hasAlivePartner
          ? cutText.scene_08.voicePartner
          : cutText.scene_08.voiceSolo
        : hasAlivePartner
          ? 'My leg is caught! [short] Break that glowing red node on the tendril!'
          : 'Neutralizer locked! [short] Core purge is active, hold this deck!',
      voiceProsody: 'URGENT',
      voiceChannel: 'LOCAL',
      titleBadge: cutText
        ? cutText.scene_08.titleBadge
        : 'SCENE 08 // B2 13 BIO REACTOR CORE',
      skippable: true,
    },
    triggeredSet,
    bridge,
  );
  return true;
}

export function triggerSceneB1AirlockBulkheadCutscene(
  director: CutsceneDirectorState,
  triggeredSet: Set<string>,
  bridge: CutsceneRuntimeBridge,
): boolean {
  if (
    director.fsmState !== 'IDLE' ||
    director.active ||
    triggeredSet.has('scene_b1_airlock_bulkhead')
  ) {
    return false;
  }
  const cutText = getLocaleNarrativePack(
    localizationDirector.getLocale(),
  )?.cutscenes;
  const isElena = bridge.operativeId === 'elena';
  const partnerSpeaker: VoiceSpeaker = isElena ? 'VANCE' : 'ELENA';
  const line = cutText
    ? isElena
      ? cutText.b1AirlockBulkhead.elenaRoute
      : cutText.b1AirlockBulkhead.vanceRoute
    : isElena
      ? "Door's jammed, doc! Keep moving, get down to B2!"
      : "Vance, the shutter's dropping! Don't stop for me, get down to B2 and stop Sterling!";

  beginMicroCutscene(
    director,
    {
      sceneId: 'scene_b1_airlock_bulkhead',
      shotFormat: 2,
      roomId: 'b1_airlock',
      duration: 3.5,
      initialCameraTarget: {x: 1070, y: 395},
      initialPanelATarget: {x: 1120, y: 395},
      initialPanelBTarget: {x: 1025, y: 395},
      initialCameraZoom: 2.16,
      speaker: partnerSpeaker,
      subtitle: line,
      voiceScript: line,
      voiceProsody: 'URGENT',
      voiceChannel: 'RADIO',
      titleBadge: cutText
        ? cutText.b1AirlockBulkhead.titleBadge
        : 'SCENE B1 AIRLOCK // DECON PARTITION',
      skippable: true,
    },
    triggeredSet,
    bridge,
  );
  return true;
}

export function triggerSceneB1AirlockTrustCutscene(
  director: CutsceneDirectorState,
  triggeredSet: Set<string>,
  bridge: CutsceneRuntimeBridge,
): boolean {
  if (
    director.fsmState !== 'IDLE' ||
    director.active ||
    triggeredSet.has('scene_b1_airlock_trust')
  ) {
    return false;
  }
  const cutText = getLocaleNarrativePack(
    localizationDirector.getLocale(),
  )?.cutscenes;
  const isElena = bridge.operativeId === 'elena';
  const finalSpeaker: VoiceSpeaker = isElena ? 'ELENA' : 'VANCE';
  const finalSubtitle = cutText
    ? isElena
      ? cutText.b1AirlockTrust.elenaRoute[1]
      : cutText.b1AirlockTrust.vanceRoute[1]
    : isElena
      ? "It's Elena. And that thing hunting us down here used to be my mentor, Julian Thorne... I'm not running until I fix what we started."
      : "My brother Daniel was with Sector Four when the sirens went off. I'm done leaving people behind, Elena. Stick close.";

  beginMicroCutscene(
    director,
    {
      sceneId: 'scene_b1_airlock_trust',
      shotFormat: 1,
      roomId: 'b1_airlock',
      duration: 4.5,
      initialCameraTarget: {x: 924, y: 444},
      initialCameraZoom: 2.18,
      speaker: finalSpeaker,
      subtitle: finalSubtitle,
      voiceScript: finalSubtitle,
      voiceProsody: 'GUARDED_QUIET',
      titleBadge: cutText
        ? cutText.b1AirlockTrust.titleBadge
        : 'B1 05 DECON AIRLOCK // TRUST EARNED',
      skippable: true,
    },
    triggeredSet,
    bridge,
  );
  return true;
}

export function triggerSceneB112SterilizerCutscene(
  director: CutsceneDirectorState,
  triggeredSet: Set<string>,
  bridge: CutsceneRuntimeBridge,
): boolean {
  if (
    director.fsmState !== 'IDLE' ||
    director.active ||
    triggeredSet.has('scene_b112_sterilizer_diversion')
  ) {
    return false;
  }
  const cutText = getLocaleNarrativePack(
    localizationDirector.getLocale(),
  )?.cutscenes;
  const isElena = bridge.operativeId === 'elena';
  const partnerSpeaker: VoiceSpeaker = isElena ? 'VANCE' : 'ELENA';
  const callName = cutText
    ? bridge.trustEstablished
      ? isElena
        ? cutText.partnerCallNames.elenaTrust
        : cutText.partnerCallNames.vanceTrust
      : isElena
        ? cutText.partnerCallNames.elenaGuarded
        : cutText.partnerCallNames.vanceGuarded
    : bridge.trustEstablished
      ? isElena
        ? 'Elena'
        : 'Marcus'
      : isElena
        ? 'Rostova'
        : 'Vance';
  const line = cutText
    ? isElena
      ? cutText.b112Sterilizer.elenaRoute(callName)
      : cutText.b112Sterilizer.vanceRoute(callName)
    : isElena
      ? `Get out of here, ${callName}! He can't see through the steam, go!`
      : `Run, ${callName}! I blew the steam line, move while he's blind!`;

  beginMicroCutscene(
    director,
    {
      sceneId: 'scene_b112_sterilizer_diversion',
      shotFormat: 5,
      roomId: 'b1_operating_theater',
      duration: 3.5,
      initialCameraTarget: {x: 615, y: 395},
      initialCameraZoom: 2.15,
      speaker: partnerSpeaker,
      subtitle: line,
      voiceScript: line,
      voiceProsody: 'URGENT',
      titleBadge: cutText
        ? cutText.b112Sterilizer.titleBadge
        : 'SCENE B1 12 // STERILIZER LINE DIVERSION',
      skippable: true,
    },
    triggeredSet,
    bridge,
  );
  return true;
}

export function triggerSceneB207SacrificeCutscene(
  director: CutsceneDirectorState,
  triggeredSet: Set<string>,
  bridge: CutsceneRuntimeBridge,
): boolean {
  if (
    director.fsmState !== 'IDLE' ||
    director.active ||
    triggeredSet.has('scene_b207_drawbridge_sacrifice')
  ) {
    return false;
  }
  const cutText = getLocaleNarrativePack(
    localizationDirector.getLocale(),
  )?.cutscenes;
  const isElena = bridge.operativeId === 'elena';
  const partnerSpeaker: VoiceSpeaker = isElena ? 'VANCE' : 'ELENA';
  const elenaCall = cutText
    ? bridge.trustEstablished
      ? cutText.partnerCallNames.elenaTrust
      : cutText.partnerCallNames.elenaDoc
    : bridge.trustEstablished
      ? 'Elena'
      : 'doc';
  const vanceCall = cutText
    ? bridge.trustEstablished
      ? cutText.partnerCallNames.vanceTrust
      : cutText.partnerCallNames.vanceGuarded
    : bridge.trustEstablished
      ? 'Marcus'
      : 'Vance';
  const line = cutText
    ? isElena
      ? cutText.b207Sacrifice.elenaRoute(elenaCall)
      : cutText.b207Sacrifice.vanceRoute(vanceCall)
    : isElena
      ? `Gear's wedged tight, ${elenaCall}! Cross now, don't look back!`
      : `Bridge is locked... I can't make the jump, ${vanceCall}. Finish the neutralizer!`;

  beginMicroCutscene(
    director,
    {
      sceneId: 'scene_b207_drawbridge_sacrifice',
      shotFormat: 2,
      roomId: 'b2_tunnels',
      duration: 3.5,
      initialCameraTarget: {x: 1020, y: 465},
      initialPanelATarget: {x: 952, y: 496},
      initialPanelBTarget: {x: 1100, y: 430},
      initialCameraZoom: 2.12,
      speaker: partnerSpeaker,
      subtitle: line,
      voiceScript: line,
      voiceProsody: 'SOMBER',
      voiceChannel: 'RADIO',
      titleBadge: cutText
        ? cutText.b207Sacrifice.titleBadge
        : 'SCENE B2 07 // DRAWBRIDGE GEAR LOCK',
      skippable: true,
    },
    triggeredSet,
    bridge,
  );
  return true;
}

export function triggerSceneB208FrozenCorporalCutscene(
  director: CutsceneDirectorState,
  triggeredSet: Set<string>,
  bridge: CutsceneRuntimeBridge,
): boolean {
  if (
    director.fsmState !== 'IDLE' ||
    director.active ||
    triggeredSet.has('scene_b208_frozen_corporal')
  ) {
    return false;
  }
  const cutText = getLocaleNarrativePack(
    localizationDirector.getLocale(),
  )?.cutscenes;
  const isElena = bridge.operativeId === 'elena';
  beginMicroCutscene(
    director,
    {
      sceneId: 'scene_b208_frozen_corporal',
      shotFormat: 1,
      roomId: 'b2_ventilation_bay',
      duration: 4.8,
      initialCameraTarget: {x: 525, y: 582},
      initialCameraZoom: 2.24,
      speaker: isElena ? 'ELENA' : 'VANCE',
      subtitle: cutText
        ? isElena
          ? cutText.b208FrozenCorporal.elenaLine
          : cutText.b208FrozenCorporal.vanceLine
        : isElena
          ? "To Daniel, always, Sarah and Lily... He sealed the annex from the inside so they couldn't reach the elevator. Rest easy, Corporal. I'll make sure they get the truth."
          : "Didn't even get a chance to say goodbye... just held the door till the cold took you. I've got the locket, Danny. Sarah and Lily are gonna know what you did.",
      titleBadge: cutText
        ? cutText.b208FrozenCorporal.titleBadge
        : 'B2 08 SUB ZERO ANNEX // CPL. DANIEL VANCE',
      skippable: true,
    },
    triggeredSet,
    bridge,
  );
  return true;
}

export function triggerSceneB204StageOnePurgeCutscene(
  director: CutsceneDirectorState,
  triggeredSet: Set<string>,
  bridge: CutsceneRuntimeBridge,
): boolean {
  if (
    director.fsmState !== 'IDLE' ||
    director.active ||
    triggeredSet.has('scene_b204_stage_one_purge')
  ) {
    return false;
  }
  const cutText = getLocaleNarrativePack(
    localizationDirector.getLocale(),
  )?.cutscenes;
  const isElena = bridge.operativeId === 'elena';
  beginMicroCutscene(
    director,
    {
      sceneId: 'scene_b204_stage_one_purge',
      shotFormat: 1,
      roomId: 'b2_reagent_store',
      duration: 4.8,
      initialCameraTarget: {x: 234, y: 582},
      initialCameraZoom: 2.22,
      speaker: isElena ? 'ELENA' : 'VANCE',
      subtitle: cutText
        ? isElena
          ? cutText.b204StageOnePurge.elenaLine
          : cutText.b204StageOnePurge.vanceLine
        : isElena
          ? "My name was on the formula that started all of this... now it's going to finish it."
          : "Rostova's private vault... she burned her own samples and left the neutralizer ready. She was trying to stop this from day one.",
      titleBadge: cutText
        ? cutText.b204StageOnePurge.titleBadge
        : 'B2 04 CRYO ARCHIVE VAULT // STAGE ONE PURGE',
      skippable: true,
    },
    triggeredSet,
    bridge,
  );
  return true;
}

export function triggerSceneB213ValveSacrificeCutscene(
  director: CutsceneDirectorState,
  triggeredSet: Set<string>,
  bridge: CutsceneRuntimeBridge,
): boolean {
  if (
    director.fsmState !== 'IDLE' ||
    director.active ||
    triggeredSet.has('scene_b213_valve_sacrifice')
  ) {
    return false;
  }
  const cutText = getLocaleNarrativePack(
    localizationDirector.getLocale(),
  )?.cutscenes;
  const isElena = bridge.operativeId === 'elena';
  const partnerSpeaker: VoiceSpeaker = isElena ? 'VANCE' : 'ELENA';
  const elenaCall = cutText
    ? bridge.trustEstablished
      ? cutText.partnerCallNames.elenaTrust
      : cutText.partnerCallNames.elenaDoc
    : bridge.trustEstablished
      ? 'Elena'
      : 'doc';
  const vanceCall = cutText
    ? bridge.trustEstablished
      ? cutText.partnerCallNames.vanceTrust
      : cutText.partnerCallNames.vanceGuarded
    : bridge.trustEstablished
      ? 'Marcus'
      : 'Vance';
  const line = cutText
    ? isElena
      ? cutText.b213ValveSacrifice.elenaRoute(elenaCall)
      : cutText.b213ValveSacrifice.vanceRoute(vanceCall)
    : isElena
      ? `Take down that creature on the lift, ${elenaCall}! Move!`
      : `Get to the freight elevator, ${vanceCall}! I'm sealing the core door from inside!`;

  beginMicroCutscene(
    director,
    {
      sceneId: 'scene_b213_valve_sacrifice',
      shotFormat: 6,
      roomId: 'b2_reactor',
      duration: 3.5,
      initialCameraTarget: {x: 560, y: 585},
      initialCameraZoom: 2.16,
      speaker: partnerSpeaker,
      subtitle: line,
      voiceScript: line,
      voiceProsody: 'URGENT',
      voiceChannel: 'RADIO',
      titleBadge: cutText
        ? cutText.b213ValveSacrifice.titleBadge
        : 'SCENE B2 13 // CONTAINMENT VALVE SEAL',
      skippable: true,
    },
    triggeredSet,
    bridge,
  );
  return true;
}

export function checkAndTriggerZone3Cutscenes(
  director: CutsceneDirectorState,
  triggeredSet: Set<string>,
  bridge: CutsceneRuntimeBridge,
): boolean {
  if (director.fsmState !== 'IDLE' || director.active) return false;
  const roomId = bridge?.room?.id ?? bridge?.roomId ?? '';
  if (!roomId || !bridge?.room || isStoryCutsceneBlocked(bridge, roomId)) {
    return false;
  }
  const cutText = getLocaleNarrativePack(
    localizationDirector.getLocale(),
  )?.cutscenes;
  const isElena = bridge.operativeId === 'elena';

  // SCENE 07 (Format 5): Tactical 2.5D Action Clash & Hazard Split
  if (
    !triggeredSet.has('scene_07_b2_reunion') &&
    roomId === 'b2_freight_landing' &&
    bridge.partnerState === 'UNINJURED'
  ) {
    const allySpeaker: VoiceSpeaker = isElena ? 'VANCE' : 'ELENA';
    const elenaCall = cutText
      ? bridge.trustEstablished
        ? cutText.partnerCallNames.elenaTrust
        : cutText.partnerCallNames.elenaDoc
      : bridge.trustEstablished
        ? 'Elena'
        : 'doc';
    const vanceCall = cutText
      ? bridge.trustEstablished
        ? cutText.partnerCallNames.vanceTrust
        : cutText.partnerCallNames.vanceGuarded
      : bridge.trustEstablished
        ? 'Marcus'
        : 'Vance';
    beginMicroCutscene(
      director,
      {
        sceneId: 'scene_07_b2_reunion',
        shotFormat: 5,
        roomId: 'b2_freight_landing',
        duration: 4.5,
        initialCameraTarget: {x: 445, y: 395},
        initialCameraZoom: 2.18,
        speaker: allySpeaker,
        subtitle: cutText
          ? isElena
            ? cutText.scene_07.subtitleElena(elenaCall)
            : cutText.scene_07.subtitleVance(vanceCall)
          : isElena
            ? `Took you long enough, ${elenaCall}. Stick close, I have got your flanks.`
            : `You made it, ${vanceCall}! Stay sharp, I will call out {amber:weakpoints} and keep you patched up.`,
        voiceScript: cutText
          ? isElena
            ? cutText.scene_07.voiceElena(elenaCall)
            : cutText.scene_07.voiceVance(vanceCall)
          : isElena
            ? `Took you long enough, ${elenaCall}. [short] Stick close, I have got your flanks.`
            : `You made it, ${vanceCall}! [short] Stay sharp, I will call out weakpoints and keep you patched up.`,
        voiceProsody: 'RESOLUTE',
        voiceChannel: 'LOCAL',
        titleBadge: cutText
          ? cutText.scene_07.titleBadge
          : 'SCENE 07 // B2 01 FREIGHT LANDING',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  // ACT III B2-14 PRE-ELEVATOR PACT (Format 6 Low-Angle Side-by-Side Frame — Strict Solo Gate: ONLY when UNINJURED!)
  if (
    !triggeredSet.has('scene_b214_pre_elevator_pact') &&
    roomId === 'b2_coolant_tower' &&
    bridge.partnerState === 'UNINJURED'
  ) {
    const allySpeaker: VoiceSpeaker = isElena ? 'VANCE' : 'ELENA';
    const pactLine = cutText
      ? isElena
        ? cutText.b214Pact.elenaRoute
        : cutText.b214Pact.vanceRoute
      : isElena
        ? "Clock's almost at zero, Elena. Whatever's waiting in that shaft, stay on my six. We walk out of here together."
        : "Core's purged and we've got everything Sterling tried to hide, Marcus. One last ride up. Don't you dare get reckless now.";
    beginMicroCutscene(
      director,
      {
        sceneId: 'scene_b214_pre_elevator_pact',
        shotFormat: 6,
        roomId: 'b2_coolant_tower',
        duration: 4.0,
        initialCameraTarget: {x: 920, y: 334},
        initialCameraZoom: 2.14,
        speaker: allySpeaker,
        subtitle: pactLine,
        voiceScript: pactLine,
        voiceProsody: 'RESOLUTE_SOMBER',
        titleBadge: cutText
          ? cutText.b214Pact.titleBadge
          : 'B2 14 FREIGHT VESTIBULE // PRE ELEVATOR PACT',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  // SCENE 09 (Format 6): Low-Angle Boss Loom & Armor Shatter Pan
  if (
    !triggeredSet.has('scene_09_b2_elevator_boss') &&
    roomId === 'b2_elevator' &&
    !bridge.apexDefeated
  ) {
    const opSpeaker: VoiceSpeaker = isElena ? 'ELENA' : 'VANCE';
    const shattered = bridge.neutralizerInjected;
    const subLine = cutText
      ? shattered
        ? isElena
          ? cutText.scene_09.subtitleShatteredElena
          : cutText.scene_09.subtitleShatteredVance
        : isElena
          ? cutText.scene_09.subtitleIntactElena
          : cutText.scene_09.subtitleIntactVance
      : shattered
        ? isElena
          ? 'His shell is finally breaking! Let us finish this before {crimson:midnight}!'
          : 'The {cyan:cryo gas} cracked his armor! End of the line, big guy!'
        : isElena
          ? 'His shell did not freeze! Hold the elevator deck until surface breach!'
          : 'His armor is still {amber:regenerating}! Survive the ascent until surface breach!';
    const voiceLine = cutText
      ? shattered
        ? isElena
          ? cutText.scene_09.voiceShatteredElena
          : cutText.scene_09.voiceShatteredVance
        : isElena
          ? cutText.scene_09.voiceIntactElena
          : cutText.scene_09.voiceIntactVance
      : shattered
        ? isElena
          ? 'His shell is finally breaking! [short] Let us finish this before midnight!'
          : 'The cryo gas cracked his armor! [short] End of the line, big guy!'
        : isElena
          ? 'His shell did not freeze! [short] Hold the elevator deck until surface breach!'
          : 'His armor is still regenerating! [short] Survive the ascent until surface breach!';

    beginMicroCutscene(
      director,
      {
        sceneId: 'scene_09_b2_elevator_boss',
        shotFormat: 6,
        roomId: 'b2_elevator',
        duration: 4.6,
        initialCameraTarget: {x: 580, y: 425},
        initialCameraZoom: 2.08,
        speaker: opSpeaker,
        subtitle: subLine,
        voiceScript: voiceLine,
        voiceProsody: shattered ? 'RESOLUTE' : 'URGENT',
        voiceChannel: 'LOCAL',
        titleBadge: cutText
          ? cutText.scene_09.titleBadge
          : 'SCENE 09 // B2 15 FREIGHT ELEVATOR',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  return false;
}

export function triggerDefeat2Variant(
  director: CutsceneDirectorState,
  variant: Defeat2Variant,
  triggeredSet: Set<string>,
  bridge: CutsceneRuntimeBridge,
): boolean {
  if (director.fsmState !== 'IDLE' || director.active) {
    abortAndCleanup(director, bridge, {wasSkipped: true});
  }
  triggeredSet.delete(variant);
  const cutText = getLocaleNarrativePack(
    localizationDirector.getLocale(),
  )?.cutscenes;
  const isElena = bridge.operativeId === 'elena';
  const partnerSpeaker: VoiceSpeaker = isElena ? 'VANCE' : 'ELENA';

  if (variant === 'defeat_2a_b105_shutter') {
    const line = cutText
      ? isElena
        ? cutText.b1AirlockBulkhead.elenaRoute
        : cutText.b1AirlockBulkhead.vanceRoute
      : isElena
        ? "Door's jammed, doc! Keep moving, get down to B2!"
        : "Vance, the shutter's dropping! Don't stop for me, get down to B2 and stop Sterling!";
    beginMicroCutscene(
      director,
      {
        sceneId: 'defeat_2a_b105_shutter',
        shotFormat: 2,
        shotFormatId: 'PARTITION_TWOSHOT',
        roomId: 'b1_airlock',
        duration: 3.5,
        initialCameraTarget: {x: 1070, y: 395},
        initialPanelATarget: {x: 1120, y: 395},
        initialPanelBTarget: {x: 1025, y: 395},
        initialCameraZoom: getShotFormatCanvasZoom('PARTITION_TWOSHOT'),
        speaker: partnerSpeaker,
        subtitle: line,
        voiceScript: line,
        voiceProsody: 'URGENT',
        voiceChannel: 'RADIO',
        titleBadge:
          cutText?.b1AirlockBulkhead.titleBadge ??
          'DEFEAT 2A // B1 05 SHUTTER SEPARATION',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  if (variant === 'defeat_2b_b112_steam') {
    const callName = cutText
      ? bridge.trustEstablished
        ? isElena
          ? cutText.partnerCallNames.elenaTrust
          : cutText.partnerCallNames.vanceTrust
        : isElena
          ? cutText.partnerCallNames.elenaGuarded
          : cutText.partnerCallNames.vanceGuarded
      : bridge.trustEstablished
        ? isElena
          ? 'Elena'
          : 'Marcus'
        : isElena
          ? 'Rostova'
          : 'Vance';
    const line = cutText
      ? isElena
        ? cutText.b112Sterilizer.elenaRoute(callName)
        : cutText.b112Sterilizer.vanceRoute(callName)
      : isElena
        ? `Get out of here, ${callName}! He can't see through the steam, go!`
        : `Run, ${callName}! I blew the steam line, move while he's blind!`;
    beginMicroCutscene(
      director,
      {
        sceneId: 'defeat_2b_b112_steam',
        shotFormat: 5,
        shotFormatId: 'HANDHELD_TREMOR',
        roomId: 'b1_operating_theater',
        duration: 3.5,
        initialCameraTarget: {x: 615, y: 395},
        initialCameraZoom: getShotFormatCanvasZoom('HANDHELD_TREMOR'),
        speaker: partnerSpeaker,
        subtitle: line,
        voiceScript: line,
        voiceProsody: 'URGENT',
        titleBadge:
          cutText?.b112Sterilizer.titleBadge ??
          'DEFEAT 2B // B1 12 STERILIZER STEAM',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  const d2c = cutText?.defeat2c;
  const subLine = d2c
    ? isElena
      ? d2c.elenaReaction
      : d2c.vanceReaction
    : isElena
      ? "Marcus... hold on. I'll finish this and come back for you."
      : "Elena... I've got it from here. See you at the elevator.";
  beginMicroCutscene(
    director,
    {
      sceneId: 'defeat_2c_b2_partner_down',
      shotFormat: 5,
      shotFormatId: 'HANDHELD_TREMOR',
      roomId: 'b2_tunnels',
      duration: 4.0,
      initialCameraTarget: {x: 878, y: 462},
      initialCameraZoom: getShotFormatCanvasZoom('HANDHELD_TREMOR'),
      speaker: partnerSpeaker,
      subtitle: subLine,
      voiceScript: subLine,
      voiceProsody: 'URGENT',
      voiceChannel: 'RADIO',
      titleBadge: d2c?.titleBadge ?? 'DEFEAT 2C // B2 PARTNER DOWN',
      skippable: true,
    },
    triggeredSet,
    bridge,
  );
  return true;
}

export function triggerShotFormatPreview(
  director: CutsceneDirectorState,
  formatId: CutsceneShotFormatId,
  triggeredSet: Set<string>,
  bridge: CutsceneRuntimeBridge,
): boolean {
  const map: Record<CutsceneShotFormatId, SandboxPreviewSceneId> = {
    ESTABLISHING_WIDE: 'preview_shot_01_wide',
    TACTICAL_CLOSEUP: 'preview_shot_02_closeup',
    PARTITION_TWOSHOT: 'preview_shot_03_partition',
    LOW_ANGLE_THREAT: 'preview_shot_04_low_angle',
    HANDHELD_TREMOR: 'preview_shot_05_tremor',
    MACRO_INSPECT: 'preview_shot_06_macro',
  };
  return triggerSandboxScenePreview(
    director,
    map[formatId],
    triggeredSet,
    bridge,
  );
}

export function triggerSandboxScenePreview(
  director: CutsceneDirectorState,
  sceneId: SandboxPreviewSceneId,
  triggeredSet: Set<string>,
  bridge: CutsceneRuntimeBridge,
): boolean {
  if (director.fsmState !== 'IDLE' || director.active) {
    abortAndCleanup(director, bridge, {wasSkipped: true});
  }
  triggeredSet.delete(sceneId);
  const cutText = getLocaleNarrativePack(
    localizationDirector.getLocale(),
  )?.cutscenes;
  const isElena = bridge.operativeId === 'elena';

  if (sceneId === 'defeat_2a_b105_shutter') {
    return triggerDefeat2Variant(
      director,
      'defeat_2a_b105_shutter',
      triggeredSet,
      bridge,
    );
  }
  if (sceneId === 'defeat_2b_b112_steam') {
    return triggerDefeat2Variant(
      director,
      'defeat_2b_b112_steam',
      triggeredSet,
      bridge,
    );
  }
  if (sceneId === 'defeat_2c_b2_partner_down') {
    return triggerDefeat2Variant(
      director,
      'defeat_2c_b2_partner_down',
      triggeredSet,
      bridge,
    );
  }

  if (sceneId === 'scene_01_arrival_vance' || sceneId === 'scene_01_arrival_elena') {
    triggeredSet.delete('scene_01_arrival');
    const previewOp: OperativeId =
      sceneId === 'scene_01_arrival_elena' ? 'elena' : 'vance';
    const targetRoom: RoomId =
      previewOp === 'elena' ? 'greenhouse' : 'reception';
    beginMicroCutscene(
      director,
      {
        sceneId: 'scene_01_arrival',
        shotFormat: 1,
        shotFormatId: 'ESTABLISHING_WIDE',
        roomId: targetRoom,
        duration: 12.0,
        initialCameraTarget:
          previewOp === 'elena' ? {x: 540, y: 365} : {x: 520, y: 635},
        initialCameraZoom: getConfig('cameraProjectionBaseline') * 0.58,
        speaker: previewOp === 'elena' ? 'ELENA' : 'VANCE',
        subtitle:
          previewOp === 'elena'
            ? 'Sub zero drift across the skylight. Someone purged the botanical manifolds from downstairs.'
            : "South shutter just welded behind me. Six hours until the thermal wipe, and Daniel's transponder went dark near the greenhouse.",
        voiceProsody: previewOp === 'elena' ? 'SHAKEN' : 'GUARDED',
        voiceChannel: 'LOCAL',
        titleBadge:
          previewOp === 'elena'
            ? '18:15:00 // 1F 05 WEST GREENHOUSE'
            : '18:00:00 // 1F 01 SOUTH GATE',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  if (sceneId === 'preview_shot_01_wide') {
    beginMicroCutscene(
      director,
      {
        sceneId: 'preview_shot_01_wide',
        shotFormat: 1,
        shotFormatId: 'ESTABLISHING_WIDE',
        roomId: 'atrium',
        duration: 3.4,
        initialCameraTarget: {x: 740, y: 380},
        initialCameraZoom: getShotFormatCanvasZoom('ESTABLISHING_WIDE'),
        speaker: 'FACILITY_AI',
        subtitle:
          'SHOT FORMAT 01 // ESTABLISHING WIDE (0.58x): Panoramic architectural sweep across 1F 04 Main Atrium.',
        voiceScript: 'Main Atrium wide establishing camera check.',
        voiceProsody: 'CLINICAL',
        voiceChannel: 'RADIO',
        titleBadge: 'FORMAT 01 // ESTABLISHING_WIDE • 0.58x',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  if (sceneId === 'preview_shot_02_closeup') {
    beginMicroCutscene(
      director,
      {
        sceneId: 'preview_shot_02_closeup',
        shotFormat: 1,
        shotFormatId: 'TACTICAL_CLOSEUP',
        roomId: 'reception',
        duration: 3.4,
        initialCameraTarget: {x: 345, y: 590},
        initialCameraZoom: getShotFormatCanvasZoom('TACTICAL_CLOSEUP'),
        speaker: isElena ? 'ELENA' : 'VANCE',
        subtitle:
          'SHOT FORMAT 02 // TACTICAL CLOSEUP (1.18x): Tight shoulder framing with spotlight vignette.',
        voiceScript: 'Tactical close up check.',
        voiceProsody: 'GUARDED',
        voiceChannel: 'LOCAL',
        titleBadge: 'FORMAT 02 // TACTICAL_CLOSEUP • 1.18x',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  if (sceneId === 'preview_shot_03_partition') {
    beginMicroCutscene(
      director,
      {
        sceneId: 'preview_shot_03_partition',
        shotFormat: 2,
        shotFormatId: 'PARTITION_TWOSHOT',
        roomId: 'security',
        duration: 3.4,
        initialCameraTarget: {x: 1085, y: 390},
        initialPanelATarget: {x: 1150, y: 390},
        initialPanelBTarget: {x: 1020, y: 365},
        initialCameraZoom: getShotFormatCanvasZoom('PARTITION_TWOSHOT'),
        speaker: isElena ? 'ELENA' : 'VANCE',
        subtitle:
          'SHOT FORMAT 03 // PARTITION TWOSHOT (1.05x): Diagonal split screen glass standoff framing.',
        voiceScript: 'Split screen partition two shot check.',
        voiceProsody: 'URGENT',
        voiceChannel: 'LOCAL',
        titleBadge: 'FORMAT 03 // PARTITION_TWOSHOT • 1.05x',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  if (sceneId === 'preview_shot_04_low_angle') {
    beginMicroCutscene(
      director,
      {
        sceneId: 'preview_shot_04_low_angle',
        shotFormat: 6,
        shotFormatId: 'LOW_ANGLE_THREAT',
        roomId: 'b2_elevator',
        duration: 3.4,
        initialCameraTarget: {x: 580, y: 450},
        initialCameraZoom: getShotFormatCanvasZoom('LOW_ANGLE_THREAT'),
        speaker: isElena ? 'ELENA' : 'VANCE',
        subtitle:
          'SHOT FORMAT 04 // LOW ANGLE THREAT (0.95x): Upward perspective loom under rising freight shaft.',
        voiceScript: 'Low angle threat framing check.',
        voiceProsody: 'RESOLUTE',
        voiceChannel: 'LOCAL',
        titleBadge: 'FORMAT 04 // LOW_ANGLE_THREAT • 0.95x',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  if (sceneId === 'preview_shot_05_tremor') {
    beginMicroCutscene(
      director,
      {
        sceneId: 'preview_shot_05_tremor',
        shotFormat: 3,
        shotFormatId: 'HANDHELD_TREMOR',
        roomId: 'b1_airlock',
        duration: 3.4,
        initialCameraTarget: {x: 560, y: 460},
        initialCameraZoom: getShotFormatCanvasZoom('HANDHELD_TREMOR'),
        speaker: isElena ? 'ELENA' : 'VANCE',
        subtitle:
          'SHOT FORMAT 05 // HANDHELD TREMOR (0.85x): Unstable bodycam shake and CRT telemetry grain.',
        voiceScript: 'Handheld tremor bodycam check.',
        voiceProsody: 'URGENT',
        voiceChannel: 'RADIO',
        titleBadge: 'FORMAT 05 // HANDHELD_TREMOR • 0.85x',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  if (sceneId === 'preview_shot_06_macro') {
    beginMicroCutscene(
      director,
      {
        sceneId: 'preview_shot_06_macro',
        shotFormat: 1,
        shotFormatId: 'MACRO_INSPECT',
        roomId: 'b2_ventilation_bay',
        duration: 3.4,
        initialCameraTarget: {x: 525, y: 582},
        initialCameraZoom: getShotFormatCanvasZoom('MACRO_INSPECT'),
        speaker: isElena ? 'ELENA' : 'VANCE',
        subtitle:
          'SHOT FORMAT 06 // MACRO INSPECT (1.28x): Extreme forensic close up on relic and engraving detail.',
        voiceScript: 'Macro inspection camera check.',
        voiceProsody: 'GUARDED_QUIET',
        voiceChannel: 'LOCAL',
        titleBadge: 'FORMAT 06 // MACRO_INSPECT • 1.28x',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  if (
    sceneId === 'scene_macro_f105_badge' ||
    sceneId === 'scene_macro_f107_trial' ||
    sceneId === 'scene_macro_b108_photo'
  ) {
    const cfg =
      sceneId === 'scene_macro_f105_badge'
        ? {
            roomId: 'greenhouse' as RoomId,
            target: {x: 345, y: 305},
            badge: 'MACRO // 1F 05 SECTOR 4 BADGE & VISOR',
            sub: isElena
              ? 'Cpl. D. Vance stenciled on the shattered riot visor strap...'
              : 'Sector Four... cracked right down the nameplate.',
          }
        : sceneId === 'scene_macro_f107_trial'
          ? {
              roomId: 'f1_pharmacy' as RoomId,
              target: {x: 743, y: 486},
              badge: 'MACRO // 1F 07 FORGED TRIAL TERMINAL',
              sub: isElena
                ? 'My batch code... Sterling cloned my clearance without telling me.'
                : "Doctor Rostova's clearance stamp on every human trial log.",
            }
          : {
              roomId: 'b1_pump_bay' as RoomId,
              target: {x: 522, y: 508},
              badge: 'MACRO // B1 08 SPENT BRASS & PHOTO',
              sub: isElena
                ? 'He held this corridor alone so my cryo team could seal B1...'
                : "Three empty mags in a tight arc... and Lily's torn birthday photo.",
            };
    beginMicroCutscene(
      director,
      {
        sceneId,
        shotFormat: 1,
        shotFormatId: 'MACRO_INSPECT',
        roomId: cfg.roomId,
        duration: 3.6,
        initialCameraTarget: cfg.target,
        initialCameraZoom: getShotFormatCanvasZoom('MACRO_INSPECT'),
        speaker: isElena ? 'ELENA' : 'VANCE',
        subtitle: cfg.sub,
        voiceScript: cfg.sub,
        voiceProsody: 'GUARDED_QUIET',
        voiceChannel: 'LOCAL',
        titleBadge: cfg.badge,
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  if (sceneId === 'scene_03_partner_sighting') {
    beginMicroCutscene(
      director,
      {
        sceneId: 'scene_03_partner_sighting',
        shotFormat: 3,
        roomId: 'security',
        duration: 4.5,
        initialCameraTarget: {x: 1105, y: 390},
        initialCameraZoom: 2.16,
        speaker: isElena ? 'ELENA' : 'VANCE',
        subtitle: cutText
          ? isElena
            ? cutText.scene_03_elena[1]
            : cutText.scene_03_vance[2]
          : isElena
            ? "Take a breath, Rostova. Name's Vance. Lock that door behind you and keep your head down."
            : "Rostova... cryo wing. Name's Vance, contract extraction. Stay off the main stairs, I'm heading for B1.",
        voiceScript: cutText
          ? isElena
            ? cutText.scene_03_elena[0]
            : cutText.scene_03_vance[0]
          : isElena
            ? "Wait, wait, don't shoot! Doctor Elena Rostova, cryo wing!"
            : 'Hands! Show me your hands, right now!',
        voiceProsody: 'URGENT',
        titleBadge: cutText
          ? cutText.scene_03_badge
          : 'SCENE 03 // 1F 10 SECURITY OPS',
        skippable: true,
      },
      triggeredSet,
      bridge,
    );
    return true;
  }

  if (sceneId === 'scene_b1_airlock_trust') {
    return triggerSceneB1AirlockTrustCutscene(director, triggeredSet, bridge);
  }
  if (sceneId === 'scene_b112_sterilizer_diversion') {
    return triggerSceneB112SterilizerCutscene(director, triggeredSet, bridge);
  }
  if (sceneId === 'scene_b208_frozen_corporal') {
    return triggerSceneB208FrozenCorporalCutscene(
      director,
      triggeredSet,
      bridge,
    );
  }
  if (sceneId === 'scene_08_b2_core_injection') {
    return triggerScene08CoreInjectionCutscene(
      director,
      triggeredSet,
      bridge,
    );
  }

  const allySpeaker: VoiceSpeaker = isElena ? 'VANCE' : 'ELENA';
  const pactLine = cutText
    ? isElena
      ? cutText.b214Pact.elenaRoute
      : cutText.b214Pact.vanceRoute
    : isElena
      ? "Clock's almost at zero, Elena. Whatever's waiting in that shaft, stay on my six. We walk out of here together."
      : "Core's purged and we've got everything Sterling tried to hide, Marcus. One last ride up. Don't you dare get reckless now.";
  beginMicroCutscene(
    director,
    {
      sceneId: 'scene_b214_pre_elevator_pact',
      shotFormat: 6,
      roomId: 'b2_coolant_tower',
      duration: 4.0,
      initialCameraTarget: {x: 920, y: 334},
      initialCameraZoom: 2.14,
      speaker: allySpeaker,
      subtitle: pactLine,
      voiceScript: pactLine,
      voiceProsody: 'RESOLUTE_SOMBER',
      titleBadge: cutText
        ? cutText.b214Pact.titleBadge
        : 'B2 14 FREIGHT VESTIBULE // PRE ELEVATOR PACT',
      skippable: true,
    },
    triggeredSet,
    bridge,
  );
  return true;
}

export function updateCutsceneDirector(
  director: CutsceneDirectorState,
  dt: number,
  bridge: CutsceneRuntimeBridge,
): void {
  if (!bridge) return;
  if (director.fsmState === 'IDLE') {
    director.active = false;
    director.letterboxProgress = Math.max(
      0,
      director.letterboxProgress - dt * 5.0,
    );
    return;
  }

  director.active = true;
  const roomW = bridge?.room?.width ?? 1200;
  const roomH = bridge?.room?.height ?? 780;

  if (director.fsmState === 'EXITING') {
    director.exitTimer += dt;
    const retractSpeed = director.sceneId === 'scene_01_arrival' ? 2.4 : 5.2;
    const zoomLerpSpeed = director.sceneId === 'scene_01_arrival' ? 7.5 : 10;
    const maxExitSec = director.sceneId === 'scene_01_arrival' ? 0.48 : 0.24;
    director.letterboxProgress = Math.max(
      0,
      director.letterboxProgress - dt * retractSpeed,
    );
    const baseZoom = getGameplayDefaultZoom();
    const nextZoom =
      bridge.camZoom + (baseZoom - bridge.camZoom) * Math.min(1, dt * zoomLerpSpeed);
    const viewW = bridge.canvasWidth / nextZoom;
    const viewH = bridge.canvasHeight / nextZoom;
    const desiredCamX =
      roomW <= viewW
        ? (roomW - viewW) * 0.5
        : clamp(bridge.playerX - viewW * 0.5, 0, roomW - viewW);
    const desiredCamY =
      roomH <= viewH
        ? (roomH - viewH) * 0.5
        : clamp(bridge.playerY - viewH * 0.5, 0, roomH - viewH);
    const panAlpha = 1 - Math.exp(-9.0 * dt);
    bridge.setCameraState(
      bridge.camX + (desiredCamX - bridge.camX) * panAlpha,
      bridge.camY + (desiredCamY - bridge.camY) * panAlpha,
      nextZoom,
    );
    if (director.exitTimer >= maxExitSec || director.letterboxProgress <= 0.02) {
      abortAndCleanup(director, bridge, {wasSkipped: false});
    }
    return;
  }

  director.letterboxProgress = Math.min(
    1,
    director.letterboxProgress + dt * 5.8,
  );
  if (
    director.fsmState === 'ENTERING' &&
    (director.letterboxProgress >= 0.9 || director.timer >= 0.16)
  ) {
    director.fsmState = 'PLAYING_BEAT';
  }

  director.timer += dt;
  director.beatElapsedMs += dt * 1000;
  const t = director.timer;
  const dur = director.duration;

  if (director.shakeTimer > 0) {
    director.shakeTimer = Math.max(0, director.shakeTimer - dt);
  }
  if (director.glitchTimer > 0) {
    director.glitchTimer = Math.max(0, director.glitchTimer - dt);
  }

  // --- SCENE-SPECIFIC LIVE 2.5D CHOREOGRAPHY & FOLEY SYNC ---
  if (director.sceneId === 'scene_01_arrival') {
    const wideZoom = getConfig('cameraProjectionBaseline') * 0.58;
    const closeZoom = getConfig('cameraProjectionBaseline') * 1.12;
    if (bridge.operativeId === 'vance') {
      if (director.currentBeatIndex === 0) {
        const u = clamp(t / 1.65, 0, 1);
        const ease = 1 - Math.pow(1 - u, 2);
        if (t >= 0.45 && !director.beatFlags.shutterLock) {
          director.beatFlags.shutterLock = true;
          gameAudio.playMagneticDoorLockClunk();
          bridge.spawnParticles(395, 688, 10, 'frost', '#BAE6FD', -Math.PI / 2, 1.5);
        }
        bridge.setPlayerTransform(335, 612, 1.38 - u * 0.4, 0);
        director.shotFormatId = 'ESTABLISHING_WIDE';
        director.relativeZoom = 0.58;
        director.cameraTarget = {
          x: 520 + (342 - 520) * ease,
          y: 635 + (592 - 635) * ease,
        };
        director.cameraZoom = wideZoom;
      } else if (director.currentBeatIndex === 1) {
        const bt = director.beatElapsedMs / 1000;
        const checkAngle = 0.22 - clamp(bt / 1.8, 0, 1) * 0.45;
        bridge.setPlayerTransform(335, 612, checkAngle, 0);
        director.shotFormatId = 'TACTICAL_CLOSEUP';
        director.relativeZoom = 1.12;
        director.cameraTarget = {
          x: 338 + Math.sin(t * 1.3) * 2.5,
          y: 586 + Math.cos(t * 1.1) * 2.0,
        };
        director.cameraZoom = closeZoom;
      } else {
        // Phase 2: 94.8 MHz Overlord Hale contact still in TACTICAL_CLOSEUP cutscene framing
        bridge.setPlayerTransform(335, 612, -0.45, 0);
        director.shotFormatId = 'TACTICAL_CLOSEUP';
        director.relativeZoom = 1.12;
        director.cameraTarget = {
          x: 342 + Math.sin(t * 1.2) * 3.0,
          y: 590 + Math.cos(t * 1.0) * 2.2,
        };
        director.cameraZoom = closeZoom;
      }
    } else {
      if (director.currentBeatIndex === 0) {
        const u = clamp(t / 1.65, 0, 1);
        const ease = 1 - Math.pow(1 - u, 2);
        const ex = 134 + (205 - 134) * ease;
        if (t > 0.45 && !director.beatFlags.step1) {
          director.beatFlags.step1 = true;
          gameAudio.playFootstepStone();
        }
        if (t > 1.05 && !director.beatFlags.step2) {
          director.beatFlags.step2 = true;
          gameAudio.playFootstepStone();
        }
        bridge.setPlayerTransform(ex, 410, 0, u < 0.94 ? 0.72 : 0, dt * 8.5);
        director.shotFormatId = 'ESTABLISHING_WIDE';
        director.relativeZoom = 0.58;
        director.cameraTarget = {
          x: 540 + (225 - 540) * ease,
          y: 365 + (392 - 365) * ease,
        };
        director.cameraZoom = wideZoom;
      } else if (director.currentBeatIndex === 1) {
        if (Math.floor(t / 0.4) > Math.floor((t - dt) / 0.4)) {
          bridge.spawnParticles(245, 360, 4, 'frost', '#BAE6FD', 0, Math.PI * 2);
        }
        bridge.setPlayerTransform(205, 410, -0.38, 0);
        director.shotFormatId = 'TACTICAL_CLOSEUP';
        director.relativeZoom = 1.12;
        director.cameraTarget = {
          x: 215 + Math.sin(t * 1.3) * 2.5,
          y: 386 + Math.cos(t * 1.1) * 2.0,
        };
        director.cameraZoom = closeZoom;
      } else {
        // Phase 2: 94.8 MHz Overlord Hale contact still in TACTICAL_CLOSEUP cutscene framing
        bridge.setPlayerTransform(205, 410, -0.48, 0);
        director.shotFormatId = 'TACTICAL_CLOSEUP';
        director.relativeZoom = 1.12;
        director.cameraTarget = {
          x: 215 + Math.sin(t * 1.2) * 3.0,
          y: 388 + Math.cos(t * 1.0) * 2.2,
        };
        director.cameraZoom = closeZoom;
      }
    }
  } else if (director.sceneId === 'scene_02_armored_husk') {
    director.panelATarget = {x: 1015, y: 112};
    director.panelBTarget = {x: bridge.playerX, y: bridge.playerY - 26};
    if (t < 2.35) {
      director.cameraTarget = {x: 1015, y: 128};
      director.cameraZoom = 2.18;
      const burstIdx = Math.floor(t / 0.24);
      const burstKey = `burst_${burstIdx}`;
      if (t >= 0.2 && !director.beatFlags[burstKey]) {
        director.beatFlags[burstKey] = true;
        const spreadY = ((burstIdx % 3) - 1) * 5;
        const hitX = 1044;
        const hitY = 108 + spreadY;
        spawnCutsceneTracer(
          bridge.beamTraces,
          'f1_quarantine',
          946,
          84,
          hitX,
          hitY,
          '#FFF3B0',
          2.5,
          0.11,
        );
        const ricAng = Math.PI + (burstIdx % 2 === 0 ? -0.58 : 0.52);
        spawnCutsceneTracer(
          bridge.beamTraces,
          'f1_quarantine',
          hitX,
          hitY,
          hitX + Math.cos(ricAng) * 44,
          hitY + Math.sin(ricAng) * 34,
          '#FACC15',
          1.7,
          0.09,
        );
        bridge.spawnParticles(hitX, hitY, 7, 'spark', '#FFF3B0', Math.PI, 1.5);
        gameAudio.playSmgBurstFire();
        if (burstIdx % 2 === 0) {
          gameAudio.playArmorRicochetClang();
        }
      }
    } else if (t < 3.45) {
      if (!director.beatFlags.turretDown) {
        director.beatFlags.turretDown = true;
        bridge.setF108TurretPoweredDown(true);
        bridge.spawnParticles(934, 82, 14, 'shock', '#67E8F9', 0.5, 2.2);
        bridge.spawnParticles(934, 82, 10, 'spark', '#F4A261', 1.2, 2.0);
        gameAudio.playStunBatonArc(false);
        gameAudio.playTone({
          type: 'sawtooth',
          freq: 420,
          freqTo: 64,
          dur: 0.42,
          gain: 0.09,
        });
      }
      director.cameraTarget = {x: 1015, y: 128};
      director.cameraZoom = 2.16;
    } else {
      const u = clamp((t - 3.45) / Math.max(0.2, dur - 3.45), 0, 1);
      director.cameraTarget = {
        x: 1015 + (bridge.playerX - 1015) * u,
        y: 128 + (bridge.playerY - 128) * u,
      };
      director.cameraZoom = 2.16 + (getGameplayDefaultZoom() - 2.16) * u;
    }
  } else if (director.sceneId === 'scene_03_partner_sighting') {
    const isElena = bridge.operativeId === 'elena';
    bridge.setPartnerSightingState(
      t >= 4.05 ? 'SEALED' : 'ACTIVE',
      t,
      t >= 3.9,
    );

    const glassAimAng = Math.atan2(390 - bridge.playerY, 1142 - bridge.playerX);

    if (t < 1.25) {
      // Beat 1: Tactical weapon-light snap through the glass!
      if (!director.beatFlags.standoffSnap) {
        director.beatFlags.standoffSnap = true;
        if (isElena) {
          gameAudio.playSlideCheckRack();
        }
        bridge.spawnParticles(1078, 390, 8, 'spark', '#FFF3B0', Math.PI, 1.2);
      }
      bridge.setPlayerTransform(
        bridge.playerX,
        bridge.playerY,
        glassAimAng,
        0,
      );
      director.cameraTarget = {x: 1112, y: 386};
      director.cameraZoom = 2.18;
    } else if (t < 2.6) {
      // Beat 2: Elena ducks behind console (Vance route) OR Vance checks badge glare (Elena route)
      if (!director.beatFlags.standoffBeat2) {
        director.beatFlags.standoffBeat2 = true;
        if (isElena) {
          gameAudio.playBadgeChime();
          bridge.spawnParticles(
            bridge.playerX,
            bridge.playerY - 34,
            8,
            'spark',
            '#67E8F9',
            0,
            Math.PI * 2,
          );
        } else {
          gameAudio.playFootstepStone();
        }
      }
      const lowerSlightly = isElena ? 0 : 0.04;
      bridge.setPlayerTransform(
        bridge.playerX,
        bridge.playerY,
        glassAimAng + lowerSlightly,
        0,
      );
      director.cameraTarget = {x: 1126, y: 394};
      director.cameraZoom = 2.2;
    } else if (t < 3.72) {
      // Beat 3: Badge glare check & lowering barrel an inch
      if (!director.beatFlags.badgeGlintCheck) {
        director.beatFlags.badgeGlintCheck = true;
        if (!isElena) {
          gameAudio.playBadgeChime();
          bridge.spawnParticles(1144, 376, 10, 'spark', '#67E8F9', 0, Math.PI * 2);
        }
      }
      const barrelEaseAng = isElena ? glassAimAng : glassAimAng + 0.14;
      bridge.setPlayerTransform(
        bridge.playerX,
        bridge.playerY,
        barrelEaseAng,
        0,
      );
      director.cameraTarget = {x: 1120, y: 392};
      director.cameraZoom = 2.18;
    } else if (t < 4.22) {
      // Beat 4: Heavy steel bulkhead slams down with screen shake and alarm klaxon foley!
      if (!director.beatFlags.shutterSlamBegin) {
        director.beatFlags.shutterSlamBegin = true;
        gameAudio.playBulkheadAlarmKlaxon();
      }
      if (t >= 3.92 && !director.beatFlags.shutterSlamImpact) {
        director.beatFlags.shutterSlamImpact = true;
        director.glitchTimer = 0.44;
        gameAudio.playSteelDoorSlam();
        gameAudio.playStaticGlitchBurst();
        gameAudio.playArmorRicochetClang();
        bridge.spawnParticles(
          1096,
          584,
          18,
          'spark',
          '#F4A261',
          -Math.PI / 2,
          2.0,
        );
        director.shakeTimer = 0.4;
        director.shakeMagnitude = 7.5;
        bridge.addCameraKick(0, 8.5);
      }
      director.cameraTarget = {x: 1110, y: 395};
      director.cameraZoom = 2.14;
    } else {
      const u = clamp((t - 4.22) / Math.max(0.15, dur - 4.22), 0, 1);
      director.cameraTarget = {
        x: 1110 + (bridge.playerX - 1110) * u,
        y: 395 + (bridge.playerY - 395) * u,
      };
      director.cameraZoom = 2.14 + (getGameplayDefaultZoom() - 2.14) * u;
    }
  } else if (director.sceneId === 'scene_04_b1_uplink') {
    if (t >= 0.35 && !director.beatFlags.cctvSparked) {
      director.beatFlags.cctvSparked = true;
      director.glitchTimer = 0.45;
      bridge.spawnParticles(694, 684, 14, 'spark', '#F4A261', -Math.PI / 2, 2.4);
      bridge.spawnParticles(694, 684, 8, 'shock', '#D90429', -Math.PI / 2, 2.2);
      gameAudio.playStaticGlitchBurst();
      gameAudio.playRadioStaticSquelch();
    }
    if (t < 0.95) {
      director.cameraTarget = {
        x: bridge.playerX + 45,
        y: bridge.playerY - 6,
      };
      director.cameraZoom = 2.2;
    } else if (t < 3.25) {
      if (t >= 1.15 && !director.beatFlags.uplinkLive) {
        director.beatFlags.uplinkLive = true;
        director.glitchTimer = 0.18;
        gameAudio.playCrispClick();
        gameAudio.playRadioStaticSquelch();
        gameAudio.playConfirmSelect();
        bridge.spawnParticles(
          bridge.playerX,
          bridge.playerY - 40,
          7,
          'shock',
          bridge.operativeId === 'elena' ? '#2EC4B6' : '#10B981',
          -Math.PI / 2,
          2.0,
        );
      }
      bridge.setPlayerTransform(
        director.startPlayerX,
        director.startPlayerY,
        t < 2.2 ? -0.92 : -Math.PI / 2,
        0,
      );
      director.cameraTarget = {
        x: director.startPlayerX,
        y: director.startPlayerY - 26,
      };
      director.cameraZoom = 2.22;
    } else {
      const u = clamp((t - 3.25) / Math.max(0.2, dur - 3.25), 0, 1);
      bridge.setPlayerTransform(
        director.startPlayerX,
        director.startPlayerY,
        -Math.PI / 2,
        0,
      );
      director.cameraTarget = {
        x: director.startPlayerX,
        y: director.startPlayerY - 26 + 26 * u,
      };
      director.cameraZoom = 2.22 + (getGameplayDefaultZoom() - 2.22) * u;
    }
  } else if (director.sceneId === 'scene_05_biowarden_reveal') {
    const ripped = t >= 2.85;
    bridge.setB1WardenTurretState('ACTIVE', t, ripped);

    if (t < 2.75) {
      director.cameraTarget = {x: 820, y: 84};
      director.cameraZoom = 2.2;
      const burstIdx = Math.floor(t / 0.24);
      const burstKey = `wburst_${burstIdx}`;
      if (t >= 0.18 && !director.beatFlags[burstKey]) {
        director.beatFlags[burstKey] = true;
        const wx = 835 - Math.min(48, t * 18);
        const hitX = wx - 10;
        const hitY = 72 + ((burstIdx % 3) - 1) * 5;
        spawnCutsceneTracer(
          bridge.beamTraces,
          'b1_airlock',
          762,
          58,
          hitX,
          hitY,
          '#FFF3B0',
          2.4,
          0.11,
        );
        const ricAng = -0.75 + (burstIdx % 2 === 0 ? -0.55 : 0.65);
        spawnCutsceneTracer(
          bridge.beamTraces,
          'b1_airlock',
          hitX,
          hitY,
          hitX + Math.cos(ricAng) * 38,
          hitY + Math.sin(ricAng) * 28,
          '#FACC15',
          1.6,
          0.09,
        );
        bridge.spawnParticles(hitX, hitY, 7, 'spark', '#FFF3B0', Math.PI, 1.5);
        bridge.spawnParticles(wx, 78, 5, 'acid', '#10B981', 0, Math.PI * 2);
        gameAudio.playSmgBurstFire();
        if (burstIdx % 2 === 0) {
          gameAudio.playArmorRicochetClang();
        }
      }
      if (t >= 1.55 && !director.beatFlags.collarArc1) {
        director.beatFlags.collarArc1 = true;
        gameAudio.playCollarElectricBuzz();
        bridge.spawnParticles(798, 62, 14, 'shock', '#2EC4B6', 0, Math.PI * 2);
      }
    } else if (t < 3.85) {
      if (t >= 2.85 && !director.beatFlags.turretRipped) {
        director.beatFlags.turretRipped = true;
        gameAudio.playArmorShatterCrunch();
        gameAudio.playCollarElectricBuzz();
        gameAudio.playBossRoar();
        bridge.spawnParticles(738, 54, 14, 'spark', '#F4A261', 0, Math.PI * 2);
        bridge.spawnParticles(765, 62, 16, 'shock', '#2EC4B6', 0, Math.PI * 2);
        director.shakeTimer = 0.36;
        director.shakeMagnitude = 6.5;
        bridge.addCameraKick(0, 7.5);
      }
      director.cameraTarget = {x: 805, y: 88};
      director.cameraZoom = 2.18;
    } else {
      const u = clamp((t - 3.85) / Math.max(0.2, dur - 3.85), 0, 1);
      director.cameraTarget = {
        x: 805 + (bridge.playerX - 805) * u,
        y: 88 + (bridge.playerY - 88) * u,
      };
      director.cameraZoom = 2.18 + (getGameplayDefaultZoom() - 2.18) * u;
    }
  } else if (director.sceneId === 'scene_06_b1_theater_distraction') {
    // Format 2 Split-Screen Comic: Panel A follows Bio-Warden breach, Panel B frames cornered Partner!
    director.panelBTarget = {x: 615, y: 420};

    if (t < 1.9) {
      const u = clamp(t / 1.9, 0, 1);
      const ease = 1 - Math.pow(1 - u, 2);
      const wx = 340 + (555 - 340) * ease;
      const wy = 96 + (250 - 96) * ease;
      bridge.stageTheaterWardenAndStartWindow({
        startWindow: false,
        wardenX: wx,
        wardenY: wy,
        wardenAngle: Math.atan2(455 - wy, 615 - wx),
        wardenState: 'CHASE',
      });
      director.panelATarget = {x: wx, y: wy - 20};
      const stepIdx = Math.floor(t / 0.42);
      const stepKey = `th_step_${stepIdx}`;
      if (!director.beatFlags[stepKey]) {
        director.beatFlags[stepKey] = true;
        gameAudio.playBioWardenBootstep(0.95);
      }
      if (t >= 0.85 && !director.beatFlags.wardenRoar) {
        director.beatFlags.wardenRoar = true;
        gameAudio.playWardenBassGroan();
        director.shakeTimer = 0.28;
        director.shakeMagnitude = 4.5;
      }
      director.cameraTarget = {x: wx + 35, y: wy + 70};
      director.cameraZoom = 2.15;
    } else if (t < 3.55) {
      if (!director.beatFlags.partnerCover) {
        director.beatFlags.partnerCover = true;
        gameAudio.playRadioStaticSquelch();
      }
      bridge.stageTheaterWardenAndStartWindow({
        startWindow: false,
        wardenX: 560,
        wardenY: 250,
        wardenAngle: Math.atan2(455 - 250, 615 - 560),
        wardenState: 'WINDUP',
      });
      director.panelATarget = {x: 560, y: 225};
      director.cameraTarget = {x: 600, y: 382};
      director.cameraZoom = 2.14;
    } else {
      const u = clamp((t - 3.55) / Math.max(0.2, dur - 3.55), 0, 1);
      bridge.stageTheaterWardenAndStartWindow({
        startWindow: false,
        wardenX: 560,
        wardenY: 250,
        wardenAngle: Math.atan2(455 - 250, 615 - 560),
        wardenState: 'PATROL',
      });
      director.panelATarget = {x: 560, y: 225};
      director.cameraTarget = {
        x: 600 + (bridge.playerX - 600) * u,
        y: 382 + (bridge.playerY - 382) * u,
      };
      director.cameraZoom = 2.14 + (getGameplayDefaultZoom() - 2.14) * u;
    }
  } else if (director.sceneId === 'scene_07_b2_reunion') {
    const flankX = clamp(bridge.playerX - 58, 90, roomW - 90);
    const flankY = clamp(bridge.playerY - 26, 90, roomH - 90);
    if (Math.floor(t / 0.25) > Math.floor((t - dt) / 0.25) && t < 2.2) {
      bridge.spawnParticles(445, 395, 7, 'frost', '#67E8F9', 0, Math.PI * 2);
    }

    if (t < 0.95) {
      bridge.stageB2ReunionAlly({
        activeInRoom: true,
        reunionDone: true,
        x: 445,
        y: 395,
        angle: Math.atan2(bridge.playerY - 395, bridge.playerX - 445),
        moveSpeedRatio: 0,
        dropTimer: 1.5,
      });
      director.cameraTarget = {x: 445, y: 395};
      director.cameraZoom = 2.18;
    } else if (t < 2.3) {
      const dropU = clamp((t - 0.95) / 1.35, 0, 1);
      const remDrop = Math.max(0, 1.35 * (1 - dropU));
      if (t >= 2.08 && !director.beatFlags.allyLanded) {
        director.beatFlags.allyLanded = true;
        gameAudio.playJumpLandingThud();
        gameAudio.playLevelUpStinger();
        director.shakeTimer = 0.26;
        director.shakeMagnitude = 5.0;
        bridge.spawnParticles(445, 395, 16, 'frost', '#67E8F9', 0, Math.PI * 2);
        bridge.spawnParticles(445, 395, 10, 'spark', '#2EC4B6', 0, Math.PI * 2);
      }
      bridge.stageB2ReunionAlly({
        activeInRoom: true,
        reunionDone: true,
        x: 445,
        y: 395,
        angle: Math.atan2(bridge.playerY - 395, bridge.playerX - 445),
        moveSpeedRatio: 0,
        dropTimer: remDrop,
      });
      director.cameraTarget = {x: 445, y: 390};
      director.cameraZoom = 2.18;
    } else if (t < 3.5) {
      const u = clamp((t - 2.3) / 1.2, 0, 1);
      const ease = 1 - Math.pow(1 - u, 2);
      const ax = 445 + (flankX - 445) * ease;
      const ay = 395 + (flankY - 395) * ease;
      if (t > 2.65 && !director.beatFlags.step1) {
        director.beatFlags.step1 = true;
        gameAudio.playFootstepStone();
      }
      if (t > 3.1 && !director.beatFlags.step2) {
        director.beatFlags.step2 = true;
        gameAudio.playFootstepStone();
      }
      bridge.stageB2ReunionAlly({
        activeInRoom: true,
        reunionDone: true,
        x: ax,
        y: ay,
        angle:
          u < 0.85
            ? Math.atan2(flankY - 395, flankX - 445)
            : bridge.playerAngle,
        moveSpeedRatio: u < 0.9 ? 0.78 : 0,
        walkBobDelta: dt * 8.4,
        dropTimer: 0,
      });
      director.cameraTarget = {
        x: 445 + ((ax + bridge.playerX) * 0.5 - 445) * u,
        y: 390 + ((ay + bridge.playerY) * 0.5 - 390) * u,
      };
      director.cameraZoom = 2.18 - 0.1 * u;
    } else {
      const u = clamp((t - 3.5) / Math.max(0.2, dur - 3.5), 0, 1);
      bridge.stageB2ReunionAlly({
        activeInRoom: true,
        reunionDone: true,
        x: flankX,
        y: flankY,
        angle: bridge.playerAngle,
        moveSpeedRatio: 0,
        dropTimer: 0,
      });
      director.cameraTarget = {
        x:
          (flankX + bridge.playerX) * 0.5 +
          (bridge.playerX - (flankX + bridge.playerX) * 0.5) * u,
        y:
          (flankY + bridge.playerY) * 0.5 +
          (bridge.playerY - (flankY + bridge.playerY) * 0.5) * u,
      };
      director.cameraZoom = 2.08 + (getGameplayDefaultZoom() - 2.08) * u;
    }
  } else if (director.sceneId === 'scene_08_b2_core_injection') {
    const hasAlivePartner = bridge.partnerState === 'UNINJURED';
    if (t >= 0.55 && !director.beatFlags.canisterLock) {
      director.beatFlags.canisterLock = true;
      gameAudio.playGeneratorPowerUp();
      gameAudio.playCryoValveHiss();
      gameAudio.playCryoVentFreeze();
      bridge.spawnParticles(710, 635, 24, 'frost', '#67E8F9', 0, Math.PI * 2);
      bridge.spawnParticles(710, 460, 18, 'frost', '#BAE6FD', 0, Math.PI * 2);
      director.shakeTimer = 0.28;
      director.shakeMagnitude = 4.5;
    }

    if (t < 1.75) {
      director.cameraTarget = {x: 710, y: 585};
      director.cameraZoom = 2.16;
    } else if (hasAlivePartner) {
      if (!director.beatFlags.tendrilSnare) {
        director.beatFlags.tendrilSnare = true;
        bridge.stageScene08CoreInjection({
          phase: 'TENDRIL_SNARE',
          snarePartner: true,
        });
        gameAudio.playTendrilSnapWhip();
        gameAudio.playBossRoar();
        bridge.spawnParticles(575, 565, 22, 'blood', '#E63946', 0, Math.PI * 2);
        director.shakeTimer = 0.36;
        director.shakeMagnitude = 6.5;
        bridge.addCameraKick(0, 6.5);
      }
      if (t < 3.75) {
        director.cameraTarget = {x: 560, y: 580};
        director.cameraZoom = 2.18;
      } else {
        const u = clamp((t - 3.75) / Math.max(0.2, dur - 3.75), 0, 1);
        director.cameraTarget = {
          x: 560 + (bridge.playerX - 560) * u,
          y: 580 + (bridge.playerY - 580) * u,
        };
        director.cameraZoom = 2.18 + (getGameplayDefaultZoom() - 2.18) * u;
      }
    } else {
      if (t < 2.9) {
        director.cameraTarget = {x: 710, y: 515};
        director.cameraZoom = 2.08;
      } else {
        const u = clamp((t - 2.9) / Math.max(0.2, dur - 2.9), 0, 1);
        director.cameraTarget = {
          x: 710 + (bridge.playerX - 710) * u,
          y: 515 + (bridge.playerY - 515) * u,
        };
        director.cameraZoom = 2.08 + (getGameplayDefaultZoom() - 2.08) * u;
      }
    }
  } else if (director.sceneId === 'scene_09_b2_elevator_boss') {
    const shattered = bridge.neutralizerInjected;
    const targetAng = Math.atan2(bridge.playerY - 440, bridge.playerX - 580);

    if (director.shakeTimer <= 0.05) {
      director.shakeTimer = 0.25;
      director.shakeMagnitude = t >= 2.05 && t < 2.55 ? 7.2 : 2.6;
    }

    // Periodic elevator cable sparks along shaft guide rails
    const sparkBeat = Math.floor(t / 0.45);
    if (t < 2.0 && !director.beatFlags[`cab_spark_${sparkBeat}`]) {
      director.beatFlags[`cab_spark_${sparkBeat}`] = true;
      gameAudio.playCrispClick();
      const railX = sparkBeat % 2 === 0 ? 110 : 1050;
      bridge.spawnParticles(railX, 340, 8, 'spark', '#F4A261', Math.PI / 2, 1.3);
    }

    if (t < 1.35) {
      bridge.stageScene09ApexArrival({
        active: false,
        x: 580,
        y: 440,
        angle: targetAng,
        mode: 'INTRO_SHED',
        leapHeight: 260,
        shatterBurstTimer: 0,
        hitFlashTimer: 0,
        shattered,
      });
      // Dramatic low-angle upward pan: starts near steel deck, sweeps upward toward Apex arrival
      const panUp = clamp(t / 1.35, 0, 1);
      director.cameraTarget = {x: 580, y: 465 - panUp * 55};
      director.cameraZoom = 2.08 + panUp * 0.08;
    } else if (t < 2.05) {
      const leapU = clamp((t - 1.35) / 0.7, 0, 1);
      const leapH = (1 - leapU * leapU) * 235;
      bridge.stageScene09ApexArrival({
        active: false,
        x: 580,
        y: 440,
        angle: targetAng,
        mode: 'INTRO_SHED',
        leapHeight: leapH,
        shatterBurstTimer: 0,
        hitFlashTimer: 0,
        shattered,
      });
      director.cameraTarget = {x: 580, y: 405};
      director.cameraZoom = 2.18;
    } else {
      if (!director.beatFlags.apexLanded) {
        director.beatFlags.apexLanded = true;
        gameAudio.playJumpLandingThud();
        gameAudio.playSubBassBossRoar();
        if (shattered) {
          gameAudio.playIceArmorShatter();
          gameAudio.playCryoVentFreeze();
          bridge.spawnParticles(580, 410, 32, 'frost', '#67E8F9', 0, Math.PI * 2);
          bridge.spawnParticles(580, 410, 16, 'spark', '#BAE6FD', 0, Math.PI * 2);
        } else {
          bridge.spawnParticles(580, 410, 24, 'blood', '#FF1E42', 0, Math.PI * 2);
          bridge.spawnParticles(580, 410, 14, 'spark', '#F4A261', 0, Math.PI * 2);
        }
        director.shakeTimer = 0.36;
        director.shakeMagnitude = 8.0;
        bridge.addCameraKick(0, 9.5);
      }

      const burstRem = Math.max(0, 1.1 - (t - 2.05));
      bridge.stageScene09ApexArrival({
        active: false,
        x: 580,
        y: 440,
        angle: targetAng,
        mode: 'INTRO_SHED',
        leapHeight: 0,
        shatterBurstTimer: burstRem,
        hitFlashTimer: t < 2.28 ? 0.14 : 0,
        shattered,
      });

      if (t < 3.65) {
        // Low-angle upward sweep across towering Apex Bio-Warden silhouette
        const loomU = clamp((t - 2.05) / 1.6, 0, 1);
        director.cameraTarget = {x: 560, y: 428 - loomU * 38};
        director.cameraZoom = 2.2 - loomU * 0.04;
      } else {
        const u = clamp((t - 3.65) / Math.max(0.2, dur - 3.65), 0, 1);
        director.cameraTarget = {
          x: 560 + (bridge.playerX - 560) * u,
          y: 390 + (bridge.playerY - 390) * u,
        };
        director.cameraZoom = 2.16 + (getGameplayDefaultZoom() - 2.16) * u;
      }
    }
  } else if (
    director.sceneId === 'scene_b1_airlock_bulkhead' ||
    director.sceneId === 'defeat_2a_b105_shutter'
  ) {
    // 3.5s Split-screen frosted glass partition: Husk shadows close in, partner hammers once, steel blast shutter slams!
    director.panelATarget = {x: 1120, y: 395};
    director.panelBTarget = {x: 1025, y: 395};
    director.cameraTarget = {x: 1070, y: 395};
    director.cameraZoom =
      director.sceneId === 'defeat_2a_b105_shutter'
        ? getShotFormatCanvasZoom('PARTITION_TWOSHOT')
        : 2.16;

    if (t >= 0.55 && !director.beatFlags.huskGrowls) {
      director.beatFlags.huskGrowls = true;
      gameAudio.playDistantHuskGrowls();
    }
    if (t >= 1.05 && !director.beatFlags.palmSlam) {
      director.beatFlags.palmSlam = true;
      gameAudio.playGlassPalmSlam();
      bridge.spawnParticles(1002, 395, 14, 'spark', '#BAE6FD', Math.PI, 1.8);
      director.shakeTimer = 0.24;
      director.shakeMagnitude = 4.5;
      bridge.addCameraKick(5.5, 0);
    }
    if (t >= 2.05 && !director.beatFlags.shutterDrop) {
      director.beatFlags.shutterDrop = true;
      gameAudio.playCryoValveHiss();
    }
    if (t >= 2.42 && !director.beatFlags.shutterSlam) {
      director.beatFlags.shutterSlam = true;
      director.glitchTimer = 0.34;
      gameAudio.playSteelDoorSlam();
      bridge.spawnParticles(992, 550, 18, 'spark', '#F4A261', -Math.PI / 2, 2.0);
      director.shakeTimer = 0.36;
      director.shakeMagnitude = 7.2;
      bridge.addCameraKick(0, 8.5);
    }
    if (t >= 3.05 && !director.beatFlags.staticCutoff) {
      director.beatFlags.staticCutoff = true;
      director.glitchTimer = 0.28;
      gameAudio.playRadioStaticSquelch();
    }
  } else if (
    director.sceneId === 'scene_b112_sterilizer_diversion' ||
    director.sceneId === 'defeat_2b_b112_steam'
  ) {
    // 3.5s Theater sterilizer line diversion: wrench open white pipe, steam jet blinds Bio-Warden, magnetic doors lock!
    const wardenX = t < 0.92 ? 545 + (t / 0.92) * 28 : 573;
    const wardenY = t < 0.92 ? 265 + (t / 0.92) * 70 : 335;
    bridge.stageTheaterWardenAndStartWindow({
      startWindow: false,
      wardenX,
      wardenY,
      wardenAngle: Math.atan2(455 - wardenY, 615 - wardenX),
      wardenState: t >= 1.05 ? 'PATROL' : 'CHASE',
    });

    if (t >= 0.68 && !director.beatFlags.wrenchClang) {
      director.beatFlags.wrenchClang = true;
      gameAudio.playPipeWrenchClang();
      bridge.spawnParticles(652, 422, 10, 'spark', '#FFF3B0', -Math.PI / 2, 1.8);
    }
    if (t >= 0.92 && !director.beatFlags.steamJet) {
      director.beatFlags.steamJet = true;
      gameAudio.playSteamValveBlast();
      bridge.spawnParticles(612, 378, 28, 'frost', '#FFFFFF', -2.0, 1.2);
      director.shakeTimer = 0.28;
      director.shakeMagnitude = 4.5;
    }
    if (t >= 1.35 && !director.beatFlags.wardenRoar) {
      director.beatFlags.wardenRoar = true;
      gameAudio.playSubBassBossRoar();
      bridge.spawnParticles(wardenX, wardenY - 12, 20, 'frost', '#E2E8F0', 0, Math.PI * 2);
      director.shakeTimer = 0.34;
      director.shakeMagnitude = 6.0;
    }
    if (t >= 2.25 && !director.beatFlags.magLock) {
      director.beatFlags.magLock = true;
      gameAudio.playMagneticDoorLockClunk();
      bridge.spawnParticles(340, 26, 12, 'spark', '#FF2442', Math.PI / 2, 1.5);
      bridge.addCameraKick(0, 6.0);
    }

    const baseSteerZoom =
      director.sceneId === 'defeat_2b_b112_steam'
        ? getShotFormatCanvasZoom('HANDHELD_TREMOR')
        : 2.16;
    if (t < 1.85) {
      director.cameraTarget = {x: 605, y: 388};
      director.cameraZoom = baseSteerZoom;
    } else {
      const u = clamp((t - 1.85) / 1.65, 0, 1);
      director.cameraTarget = {
        x: 605 + (bridge.playerX - 605) * (u * 0.45),
        y: 388 + (bridge.playerY - 388) * (u * 0.45),
      };
      director.cameraZoom =
        baseSteerZoom + (getGameplayDefaultZoom() - baseSteerZoom) * u;
    }
  } else if (director.sceneId === 'scene_b207_drawbridge_sacrifice') {
    // 3.5s Split-screen catwalk angle: partner wedges gear wheel, acid steam rises from aqueduct below!
    director.panelATarget = {x: 952, y: 496};
    director.panelBTarget = {x: 1100, y: 430};
    director.cameraTarget = {x: 1020, y: 465};
    director.cameraZoom = 2.12;

    if (t >= 0.65 && !director.beatFlags.gearLock) {
      director.beatFlags.gearLock = true;
      gameAudio.playRatchetGearLock();
      bridge.spawnParticles(964, 518, 16, 'spark', '#F4A261', 0, Math.PI * 2);
      director.shakeTimer = 0.28;
      director.shakeMagnitude = 5.0;
      bridge.addCameraKick(4.5, 4.5);
    }
    if (t >= 1.18 && !director.beatFlags.acidSteam) {
      director.beatFlags.acidSteam = true;
      gameAudio.playAcidSteamHiss();
      bridge.spawnParticles(1090, 520, 20, 'acid', '#84CC16', -Math.PI / 2, 1.4);
      bridge.spawnParticles(1090, 340, 14, 'acid', '#A7F432', Math.PI / 2, 1.4);
    }
    if (t >= 2.05 && !director.beatFlags.strainedExhale) {
      director.beatFlags.strainedExhale = true;
      gameAudio.playStrainedExhale();
    }
    if (t >= 2.85 && !director.beatFlags.staticFade) {
      director.beatFlags.staticFade = true;
      director.glitchTimer = 0.24;
      gameAudio.playRadioStaticSquelch();
    }
  } else if (director.sceneId === 'scene_b213_valve_sacrifice') {
    // 3.5s Low-angle cryo chamber shot: sub-zero gas floods core, pinned partner triggers coolant valve & seals bulkhead!
    const panU = clamp(t / 3.5, 0, 1);
    director.cameraTarget = {
      x: 555 + panU * 85,
      y: 590 - panU * 55,
    };
    director.cameraZoom = 2.16 - panU * 0.08;

    if (Math.floor(t / 0.28) > Math.floor((t - dt) / 0.28)) {
      bridge.spawnParticles(575, 570, 8, 'frost', '#BAE6FD', 0, Math.PI * 2);
      bridge.spawnParticles(710, 480, 6, 'frost', '#67E8F9', 0, Math.PI * 2);
    }
    if (t >= 0.85 && !director.beatFlags.cryoWave) {
      director.beatFlags.cryoWave = true;
      gameAudio.playCryoVentFreeze();
      gameAudio.playCollarElectricBuzz();
      bridge.spawnParticles(565, 585, 28, 'frost', '#67E8F9', 0, Math.PI * 2);
      director.shakeTimer = 0.3;
      director.shakeMagnitude = 5.5;
    }
    if (t >= 1.55 && !director.beatFlags.secondSiren) {
      director.beatFlags.secondSiren = true;
      gameAudio.playReactorEmergencySiren();
    }
    if (t >= 2.25 && !director.beatFlags.blastSeal) {
      director.beatFlags.blastSeal = true;
      gameAudio.playSteelDoorSlam();
      bridge.spawnParticles(710, 635, 22, 'frost', '#E0F2FE', 0, Math.PI * 2);
      director.shakeTimer = 0.36;
      director.shakeMagnitude = 7.5;
      bridge.addCameraKick(0, 8.5);
    }
    if (t >= 3.05 && !director.beatFlags.staticEnd) {
      director.beatFlags.staticEnd = true;
      gameAudio.playRadioStaticSquelch();
    }
  } else if (director.sceneId === 'scene_b1_airlock_trust') {
    // 4.5s Tactical Close-Up Two-Shot inside dim B1-01/B1-05 airlock alcove with drifting cryo vapor & handheld sway
    const isElena = bridge.operativeId === 'elena';
    if (Math.floor(t / 0.35) > Math.floor((t - dt) / 0.35)) {
      bridge.spawnParticles(956, 452, 4, 'frost', '#BAE6FD', Math.PI, 1.5);
    }
    if (t >= 0.65 && !director.beatFlags.bootScuff) {
      director.beatFlags.bootScuff = true;
      gameAudio.playWetBootScuff();
    }
    if (t >= 1.85 && !director.beatFlags.magCheck) {
      director.beatFlags.magCheck = true;
      gameAudio.playSlideCheckRack();
      bridge.setPlayerTransform(892, 462, isElena ? 0 : 0.16, 0, 0, isElena ? 0 : 0.22);
    }
    if (t >= 2.95 && !director.beatFlags.distantGroan) {
      director.beatFlags.distantGroan = true;
      gameAudio.playWardenBassGroan();
    }
    // Subtle handheld breathing camera sway at 2.18x zoom
    director.cameraTarget = {
      x: 924 + Math.sin(t * 2.1) * 3.8,
      y: 444 + Math.cos(t * 1.7) * 2.4,
    };
    director.cameraZoom = 2.18 + Math.sin(t * 1.35) * 0.03;
  } else if (director.sceneId === 'scene_b214_pre_elevator_pact') {
    // 4.0s Low-Angle Side-by-Side Frame looking up toward frost-rimmed B2-15 freight elevator bulkhead
    const panU = clamp(t / 4.0, 0, 1);
    if (Math.floor(t / 0.3) > Math.floor((t - dt) / 0.3)) {
      bridge.spawnParticles(1042, 330, 5, 'frost', '#BAE6FD', Math.PI, 1.3);
    }
    if (t >= 0.45 && !director.beatFlags.windDraft) {
      director.beatFlags.windDraft = true;
      gameAudio.playCryoVentFreeze();
    }
    if (t >= 1.45 && !director.beatFlags.chamberRack) {
      director.beatFlags.chamberRack = true;
      gameAudio.playSlideCheckRack();
      bridge.setPlayerTransform(878, 304, 0, 0, 0, 0.22);
      bridge.spawnParticles(892, 306, 5, 'spark', '#FFF3B0', 0, 0.9);
    }
    if (t >= 2.35 && !director.beatFlags.purgeKlaxon) {
      director.beatFlags.purgeKlaxon = true;
      gameAudio.playBulkheadAlarmKlaxon();
    }
    director.cameraTarget = {
      x: 920 + panU * 52,
      y: 334 - panU * 14,
    };
    director.cameraZoom = 2.14 - panU * 0.08;
  } else if (director.sceneId === 'scene_b208_frozen_corporal') {
    if (Math.floor(t / 0.35) > Math.floor((t - dt) / 0.35)) {
      bridge.spawnParticles(530, 586, 4, 'frost', '#BAE6FD', 0, Math.PI * 2);
    }
    if (t >= 1.85 && !director.beatFlags.locketOpen) {
      director.beatFlags.locketOpen = true;
      gameAudio.playBadgeChime();
      bridge.spawnParticles(518, 588, 6, 'spark', '#FACC15', 0, Math.PI * 2);
    }
    director.cameraTarget = {
      x: 522 + Math.sin(t * 1.4) * 3.0,
      y: 582 + Math.cos(t * 1.2) * 2.0,
    };
    director.cameraZoom = 2.24 - clamp(t / 4.8, 0, 1) * 0.08;
  } else if (director.sceneId === 'scene_b204_stage_one_purge') {
    if (t >= 0.45 && t < 2.2 && Math.floor(t / 0.16) > Math.floor((t - dt) / 0.16)) {
      bridge.spawnParticles(234, 596, 6, 'fire', '#F4A261', -Math.PI / 2, 1.6);
    }
    if (t >= 1.2 && !director.beatFlags.canisterEject) {
      director.beatFlags.canisterEject = true;
      bridge.spawnParticles(234, 586, 16, 'frost', '#38BDF8', -Math.PI / 2, 2.2);
      bridge.spawnParticles(234, 586, 10, 'spark', '#2EC4B6', 0, Math.PI * 2);
    }
    director.cameraTarget = {
      x: 234 + Math.sin(t * 1.6) * 2.5,
      y: 576 - clamp(t / 4.8, 0, 1) * 8,
    };
    director.cameraZoom = 2.22 - clamp(t / 4.8, 0, 1) * 0.08;
  } else if (director.sceneId === 'defeat_2c_b2_partner_down') {
    const isElena = bridge.operativeId === 'elena';
    const partnerZoom = getShotFormatCanvasZoom('HANDHELD_TREMOR');
    director.cameraZoom = partnerZoom + Math.sin(t * 2.5) * 0.02;
    director.cameraTarget = {
      x: 878 + Math.sin(t * 11) * 4.5,
      y: 462 + Math.cos(t * 9.5) * 3.2,
    };
    const burstIdx = Math.floor(t / 0.28);
    if (t < 1.75 && !director.beatFlags[`d2c_shot_${burstIdx}`]) {
      director.beatFlags[`d2c_shot_${burstIdx}`] = true;
      const aimAng = Math.PI * 0.85 + ((burstIdx % 3) - 1) * 0.14;
      spawnCutsceneTracer(
        bridge.beamTraces,
        'b2_tunnels',
        894,
        442,
        894 + Math.cos(aimAng) * 165,
        442 + Math.sin(aimAng) * 115,
        isElena ? '#FFF3B0' : '#67E8F9',
        2.4,
        0.1,
      );
      bridge.spawnParticles(894, 442, 6, 'spark', '#FFF3B0', aimAng, 0.9);
      if (isElena) {
        gameAudio.playPistol9mmFire();
        foleyEngine.playShellCasingBounce(
          {floor: 'B2', floodedB1: false, weapon: 'pistol_9mm'},
          894,
          442,
          bridge.playerX,
          bridge.playerY,
          240,
        );
      } else {
        gameAudio.playRevolver38Fire();
      }
      bridge.stageDefeat2cPartner?.({
        activeInRoom: true,
        x: 904,
        y: 472,
        angle: aimAng,
        muzzleFlashTimer: 0.08,
        hurtTimer: 0,
        calloutText: 'HOLDING FLANK!',
        calloutTimer: 1.5,
      });
    }
    if (t >= 1.85 && !director.beatFlags.d2cHit) {
      director.beatFlags.d2cHit = true;
      director.shakeTimer = 0.34;
      director.shakeMagnitude = 6.5;
      director.glitchTimer = 0.28;
      gameAudio.playAcidSpitSizzle(true);
      gameAudio.playStrainedExhale();
      bridge.spawnParticles(904, 464, 18, 'acid', '#A7F432', 0, Math.PI * 2);
      bridge.addCameraKick(5.0, 4.0);
      bridge.stageDefeat2cPartner?.({
        activeInRoom: true,
        x: 904,
        y: 472,
        angle: Math.PI * 0.85,
        muzzleFlashTimer: 0,
        hurtTimer: 2.2,
        calloutText: 'PUSH TO THE LIFT!',
        calloutTimer: 2.2,
      });
    }
  } else if (director.sceneId === 'preview_shot_01_wide') {
    const panU = clamp(t / dur, 0, 1);
    director.cameraTarget = {x: 680 + panU * 120, y: 380};
    director.cameraZoom = getShotFormatCanvasZoom('ESTABLISHING_WIDE');
  } else if (director.sceneId === 'preview_shot_02_closeup') {
    director.cameraTarget = {
      x: 345 + Math.sin(t * 1.4) * 3,
      y: 590 + Math.cos(t * 1.2) * 2,
    };
    director.cameraZoom = getShotFormatCanvasZoom('TACTICAL_CLOSEUP');
  } else if (director.sceneId === 'preview_shot_03_partition') {
    director.panelATarget = {x: 1150, y: 390};
    director.panelBTarget = {x: 1020, y: 365};
    director.cameraTarget = {x: 1085, y: 390};
    director.cameraZoom = getShotFormatCanvasZoom('PARTITION_TWOSHOT');
  } else if (director.sceneId === 'preview_shot_04_low_angle') {
    const panU = clamp(t / dur, 0, 1);
    const leapU = clamp((t - 0.5) / 1.1, 0, 1);
    const leapH = (1 - leapU * leapU) * 190;
    bridge.stageScene09ApexArrival({
      active: false,
      x: 580,
      y: 440,
      angle: Math.PI / 2,
      mode: 'INTRO_SHED',
      leapHeight: leapH,
      shatterBurstTimer: t >= 1.6 ? Math.max(0, 1.0 - (t - 1.6)) : 0,
      hitFlashTimer: 0,
      shattered: bridge.neutralizerInjected,
    });
    if (t >= 1.6 && !director.beatFlags.lowAngleLand) {
      director.beatFlags.lowAngleLand = true;
      gameAudio.playJumpLandingThud();
      gameAudio.playSubBassBossRoar();
      director.shakeTimer = 0.3;
      director.shakeMagnitude = 6.5;
    }
    director.cameraTarget = {x: 580, y: 470 - panU * 55};
    director.cameraZoom = getShotFormatCanvasZoom('LOW_ANGLE_THREAT');
  } else if (director.sceneId === 'preview_shot_05_tremor') {
    director.cameraTarget = {
      x: 560 + Math.sin(t * 14) * 6.5,
      y: 460 + Math.cos(t * 12) * 4.5,
    };
    director.cameraZoom = getShotFormatCanvasZoom('HANDHELD_TREMOR');
  } else if (
    director.sceneId === 'preview_shot_06_macro' ||
    director.sceneId === 'scene_macro_f105_badge' ||
    director.sceneId === 'scene_macro_f107_trial' ||
    director.sceneId === 'scene_macro_b108_photo'
  ) {
    const base =
      director.sceneId === 'scene_macro_f105_badge'
        ? {x: 345, y: 305}
        : director.sceneId === 'scene_macro_f107_trial'
          ? {x: 743, y: 486}
          : director.sceneId === 'scene_macro_b108_photo'
            ? {x: 522, y: 508}
            : {x: 525, y: 582};
    director.cameraTarget = {
      x: base.x + Math.sin(t * 1.4) * 2.2,
      y: base.y + Math.cos(t * 1.2) * 1.8,
    };
    director.cameraZoom = getShotFormatCanvasZoom('MACRO_INSPECT');
  }

  // Smooth damped camera pan + zoom clamped cleanly within active room
  const nextZoom =
    bridge.camZoom +
    (director.cameraZoom - bridge.camZoom) * Math.min(1, dt * 6.5);
  const viewW = bridge.canvasWidth / nextZoom;
  const viewH = bridge.canvasHeight / nextZoom;
  const camOverscan = 16;

  const desiredCamX = director.cameraTarget.x - viewW * 0.5;
  const desiredCamY = director.cameraTarget.y - viewH * 0.5;

  const clampedCamX =
    roomW <= viewW
      ? (roomW - viewW) * 0.5
      : clamp(
          desiredCamX,
          -camOverscan,
          roomW - viewW + camOverscan,
        );
  const clampedCamY =
    roomH <= viewH
      ? (roomH - viewH) * 0.5
      : clamp(
          desiredCamY,
          -camOverscan,
          roomH - viewH + camOverscan,
        );

  const panAlpha = 1 - Math.exp(-6.8 * dt);
  let shakeX = 0;
  let shakeY = 0;
  if (director.shakeTimer > 0) {
    const decay = director.shakeTimer / 0.36;
    shakeX = Math.sin(director.timer * 62) * director.shakeMagnitude * decay;
    shakeY = Math.cos(director.timer * 74) * director.shakeMagnitude * decay;
  }

  const finalCamX =
    bridge.camX +
    (clampedCamX - bridge.camX) * panAlpha +
    bridge.camKickX * 0.4 +
    shakeX;
  const finalCamY =
    bridge.camY +
    (clampedCamY - bridge.camY) * panAlpha +
    bridge.camKickY * 0.4 +
    shakeY;

  bridge.setCameraState(finalCamX, finalCamY, nextZoom);

  // Beat Watchdog & Voice Completion Driver:
  // Advance to next beat (or EXITING -> abortAndCleanup) as soon as VoiceDirector finishes
  // OR beatElapsedMs >= maxBeatDurationMs (whichever occurs first!).
  const curBeat = director.beats[director.currentBeatIndex];
  const curBeatDone =
    !curBeat ||
    (curBeat.isVisualStagingOnly
      ? director.beatElapsedMs >= (curBeat.stagingDurationMs ?? 1800)
      : director.beatVoiceFinished ||
        director.beatElapsedMs >= director.maxBeatDurationMs);

  if (curBeatDone) {
    if (director.currentBeatIndex + 1 < director.beats.length) {
      const nextBeatIdx = director.currentBeatIndex + 1;
      const nextBeat = director.beats[nextBeatIdx];
      const nextMinStartMs = nextBeat.minStartMs ?? 0;
      if (
        director.timer * 1000 >= nextMinStartMs ||
        director.beatElapsedMs >= director.maxBeatDurationMs
      ) {
        director.currentBeatIndex = nextBeatIdx;
        dispatchCurrentBeatVoice(director, bridge);
      }
    } else {
      director.fsmState = 'EXITING';
      director.exitTimer = 0;
    }
  }
}
