import {getConfig} from '../constants';
import {clamp} from '../utils/helper';
import {acousticDirector} from './acousticDirector';
import {audioBank} from './audioBank';
import {resolveEnemyDamageSource} from './deathSystem';
import {isDevSandboxRoom} from './devSandbox';
import {DifficultyProtocolSpec} from './difficulty';
import {CONCURRENT_ACTIVE_CAP_BY_DIFFICULTY} from './extractionMode';
import {foleyEngine} from './foleyEngine';
import {getActiveGraphicsProfile} from './graphicsSettings';
import {PartnerAllyRuntime} from './partnerAllySystem';
import {Segment2D, castSingleRay} from './raycast';
import {
  clampPosition3Pass,
  solveSlidingMovement3Pass,
} from './collisionSolver';
import {
  AcidProjectile,
  BioHuskEntity,
  BreakableCrate,
  DamageSourceInfo,
  DifficultyId,
  OperativeId,
  PartnerState,
  PooledParticle,
  RectObstacle,
  RoomDefinition,
  RoomId,
} from './types';

export const FLANK_SLOT_COUNT = 8;
export const FLANK_RADII_CANDIDATES = [78, 64, 96] as const;
export const BOID_MIN_SEPARATION_PX = 36;
export const GLOBAL_TOKEN_REACQUIRE_COOLDOWN_SEC = 0.45;
export const BLIND_CRAWLER_VISUAL_RADIUS_PX = 65;
export const STORY_WAKE_RANGE_PX = 780;
export const DORMANT_COARSE_TICK_SEC = 0.5;

export function isStoryDormant(
  h: BioHuskEntity,
  opts: {
    roomId: RoomId;
    playerX: number;
    playerY: number;
    wakeRangePx?: number;
  },
): boolean {
  if (h.roomId !== opts.roomId) return true;
  if (h.state === 'DEAD') return true;
  if (h.variant === 'bio_warden') return false;
  if (
    h.state === 'CHASE' ||
    h.state === 'WINDUP' ||
    h.state === 'LUNGE' ||
    h.state === 'SPIT_WINDUP' ||
    h.state === 'INVESTIGATE' ||
    h.state === 'STAGGER' ||
    h.state === 'RECOVER' ||
    (h.acousticAlertTimer ?? 0) > 0 ||
    h.hitFlashTimer > 0 ||
    h.caughtInBeam
  ) {
    return false;
  }
  const wakeRange = opts.wakeRangePx ?? STORY_WAKE_RANGE_PX;
  return Math.hypot(h.x - opts.playerX, h.y - opts.playerY) > wakeRange;
}

const ROOM_CANDIDATES_SCRATCH: BioHuskEntity[] = [];
const ACTIVE_ENEMIES_SCRATCH: BioHuskEntity[] = [];
const DORMANT_ENEMIES_SCRATCH: BioHuskEntity[] = [];

function isVatsTestDummy(h: BioHuskEntity): boolean {
  return (
    h.id.startsWith('dev_dummy_') ||
    Boolean((h as BioHuskEntity & {isTestDummy?: boolean}).isTestDummy)
  );
}

export interface FlankingRingSlot {
  index: number;
  angle: number;
  x: number;
  y: number;
  clear: boolean;
  valid: boolean;
}

const MAX_SLOTS = FLANK_SLOT_COUNT;
const FLANK_RING_LOW_RADII = [78] as const;
const FLANK_RING_TTL_LOW_MS = 220;
const FLANK_RING_TTL_STD_MS = 180;
const FLANK_RING_INVALIDATE_DIST_SQ = 1296; // 36px * 36px

interface CachedFlankingRingBuffer {
  roomId: RoomId | '';
  targetX: number;
  targetY: number;
  timestampMs: number;
  lowQuality: boolean;
  slots: FlankingRingSlot[];
}

function createFlankingRingBuffer(): CachedFlankingRingBuffer {
  const slots: FlankingRingSlot[] = new Array<FlankingRingSlot>(MAX_SLOTS);
  for (let i = 0; i < MAX_SLOTS; i++) {
    slots[i] = {
      index: i,
      angle: (i * Math.PI) / 4,
      x: 0,
      y: 0,
      clear: false,
      valid: false,
    };
  }
  return {
    roomId: '',
    targetX: 0,
    targetY: 0,
    timestampMs: -1,
    lowQuality: false,
    slots,
  };
}

const cachedPlayerRing = createFlankingRingBuffer();
const cachedPartnerRing = createFlankingRingBuffer();

/**
 * Compatibility wrapper forwarding legacy stimulus calls into central AcousticDirector.
 */
export function emitAcousticStimulus(
  x: number,
  y: number,
  radius: number,
  _duration = 1.6,
  roomId?: RoomId,
): void {
  acousticDirector.emitSound({
    x,
    y,
    radius,
    priority: radius >= 320 ? 'HIGH' : 'MEDIUM',
    sourceType: radius >= 320 ? 'MUZZLE' : 'SPRINT',
    roomId,
  });
}

export function clearAcousticStimuli(roomId: RoomId = 'reception'): void {
  acousticDirector.resetForRoom(roomId);
}

export function isBossTokenBypassVariant(
  variant?: BioHuskEntity['variant'],
): boolean {
  return (
    variant === 'bio_warden' ||
    variant === 'boss_apex_warden' ||
    variant === 'boss_goliath' ||
    variant === 'boss_hydra'
  );
}

/**
 * Room-level Attack Token Manager preventing overlapping instant-kill stun-locks:
 * - Standard / Assisted: max 2 simultaneous melee/lunge attackers
 * - Hardcore / Nightmare: max 3 simultaneous melee/lunge attackers
 * - Bio-Warden & Apex Bio-Warden bypass standard melee caps
 * - 450ms global re-acquire cooldown enforced on every token release
 */
export class AttackTokenManager {
  private activeTokens: Set<string> = new Set();
  private globalCooldownSec = 0;
  private maxTokens = 2;
  private currentRoomId: RoomId = 'reception';

  constructor(difficulty: DifficultyId = 'standard') {
    this.setDifficulty(difficulty);
  }

  public setDifficulty(difficulty: DifficultyId): void {
    this.maxTokens =
      difficulty === 'hardcore' || difficulty === 'nightmare' ? 3 : 2;
  }

  public resetForRoom(roomId: RoomId, difficulty: DifficultyId): void {
    this.currentRoomId = roomId;
    this.activeTokens.clear();
    this.globalCooldownSec = 0;
    this.setDifficulty(difficulty);
    acousticDirector.resetForRoom(roomId);
  }

  public getRoomId(): RoomId {
    return this.currentRoomId;
  }

  public tick(dt: number): void {
    if (this.globalCooldownSec > 0) {
      this.globalCooldownSec = Math.max(0, this.globalCooldownSec - dt);
    }
  }

  public getMaxTokens(): number {
    return this.maxTokens;
  }

  public getActiveCount(): number {
    return this.activeTokens.size;
  }

  public getGlobalCooldown(): number {
    return this.globalCooldownSec;
  }

  public hasToken(enemyId: string): boolean {
    return this.activeTokens.has(enemyId);
  }

  public canAcquire(enemyId: string, isBossBypass = false): boolean {
    if (isBossBypass) return true;
    if (this.activeTokens.has(enemyId)) return true;
    if (this.globalCooldownSec > 0) return false;
    return this.activeTokens.size < this.maxTokens;
  }

  public acquire(enemyId: string, isBossBypass = false): boolean {
    if (isBossBypass) return true;
    if (this.activeTokens.has(enemyId)) return true;
    if (this.globalCooldownSec > 0 || this.activeTokens.size >= this.maxTokens) {
      return false;
    }
    this.activeTokens.add(enemyId);
    return true;
  }

  public release(enemyId: string, triggerCooldown = true): boolean {
    const removed = this.activeTokens.delete(enemyId);
    if (removed && triggerCooldown) {
      this.globalCooldownSec = Math.max(
        this.globalCooldownSec,
        GLOBAL_TOKEN_REACQUIRE_COOLDOWN_SEC,
      );
    }
    return removed;
  }

  public pruneInvalidHolders(validActiveIds: Set<string>): void {
    for (const id of Array.from(this.activeTokens)) {
      if (!validActiveIds.has(id)) {
        this.activeTokens.delete(id);
        this.globalCooldownSec = Math.max(
          this.globalCooldownSec,
          GLOBAL_TOKEN_REACQUIRE_COOLDOWN_SEC,
        );
      }
    }
  }
}

/**
 * Cancels an enemy's active ground windup telegraph and returns any held Attack Token
 * to the pool immediately (starting the 450ms global re-acquire cooldown).
 */
export function cancelEnemyTelegraphAndReleaseToken(
  h: BioHuskEntity,
  tokenManager: AttackTokenManager,
  triggerCooldown = true,
): void {
  h.windupDuration = undefined;
  h.windupTargetX = undefined;
  h.windupTargetY = undefined;
  tokenManager.release(h.id, triggerCooldown);
}

/**
 * Deterministic seed hash per enemy ID for smooth asymmetric weaving offsets.
 */
function getEnemyAiSeed(h: BioHuskEntity): number {
  if (h.aiSeed !== undefined) return h.aiSeed;
  let hash = 0;
  for (let i = 0; i < h.id.length; i++) {
    hash = (hash * 31 + h.id.charCodeAt(i)) % 997;
  }
  h.aiSeed = (hash / 997) * Math.PI * 2;
  return h.aiSeed;
}

/**
 * Builds/reuses an 8-slot polar flanking ring around `(targetX, targetY)` at 45° intervals (`64px..96px`)
 * checking room perimeter bounds, padded interior props, and LOS raycasts with TTL caching and zero per-frame allocations.
 */
function buildValidatedFlankingRing(
  targetX: number,
  targetY: number,
  room: RoomDefinition,
  activeObstacles: RectObstacle[],
  crates: BreakableCrate[],
  segments: Segment2D[],
  segCount: number,
  sprW: number,
  sprH: number,
  cache: CachedFlankingRingBuffer = cachedPlayerRing,
): FlankingRingSlot[] {
  const lowQuality = getActiveGraphicsProfile().shadowQuality === 'simple';
  const ttlMs = lowQuality ? FLANK_RING_TTL_LOW_MS : FLANK_RING_TTL_STD_MS;
  const nowMs =
    typeof performance !== 'undefined' ? performance.now() : Date.now();
  const dxCache = targetX - cache.targetX;
  const dyCache = targetY - cache.targetY;

  if (
    cache.timestampMs >= 0 &&
    cache.roomId === room.id &&
    cache.lowQuality === lowQuality &&
    nowMs >= cache.timestampMs &&
    nowMs - cache.timestampMs < ttlMs &&
    dxCache * dxCache + dyCache * dyCache <= FLANK_RING_INVALIDATE_DIST_SQ
  ) {
    return cache.slots;
  }

  cache.roomId = room.id;
  cache.targetX = targetX;
  cache.targetY = targetY;
  cache.timestampMs = nowMs;
  cache.lowQuality = lowQuality;

  const slots = cache.slots;
  const step = 1;
  const radii = lowQuality ? FLANK_RING_LOW_RADII : FLANK_RADII_CANDIDATES;

  for (let i = 0; i < MAX_SLOTS; i += step) {
    const angle = (i * Math.PI) / 4; // 0°, 45°, ..., 315°
    let chosenX = targetX;
    let chosenY = targetY;
    let foundClear = false;
    const maxPushDist = Math.abs(Math.sin(angle)) > 0.7 ? 24 : 16;

    for (let rIdx = 0; rIdx < radii.length; rIdx++) {
      const radius = radii[rIdx];
      const rawX = targetX + Math.cos(angle) * radius;
      const rawY = targetY + Math.sin(angle) * radius;

      const resolved = clampPosition3Pass(
        rawX,
        rawY,
        room,
        activeObstacles,
        crates,
        {
          spriteWidth: sprW,
          spriteHeight: sprH,
          allowDoorwayAlcoves: false,
        },
      );
      const pushDist = Math.hypot(resolved.x - rawX, resolved.y - rawY);
      if (pushDist > maxPushDist) continue;

      const slotVecDist = Math.hypot(resolved.x - targetX, resolved.y - targetY);
      const rayAngle = Math.atan2(resolved.y - targetY, resolved.x - targetX);
      const rayClear = castSingleRay(
        targetX,
        targetY,
        rayAngle,
        slotVecDist,
        segments,
        segCount,
      );
      if (rayClear >= slotVecDist - 10) {
        chosenX = resolved.x;
        chosenY = resolved.y;
        foundClear = true;
        break;
      }
    }

    const slot = slots[i];
    slot.index = i;
    slot.angle = angle;
    slot.x = chosenX;
    slot.y = chosenY;
    slot.clear = foundClear;
    slot.valid = foundClear;
  }

  return slots;
}

/**
 * Smooth axis/normal sliding steering through tight 1F / B1 / B2 doorway & prop chokepoints.
 * Resolves collisions with tangential projection and corner feeler whiskers so enemies never snag.
 */
function moveEnemyWithSlideHygiene(
  h: BioHuskEntity,
  velX: number,
  velY: number,
  dt: number,
  room: RoomDefinition,
  activeObstacles: RectObstacle[],
  crates: BreakableCrate[],
  sprW: number,
  sprH: number,
  allowDoorwayAlcoves: boolean,
): boolean {
  const desiredLen = Math.hypot(velX * dt, velY * dt);
  if (desiredLen < 1e-4) return false;

  const res = solveSlidingMovement3Pass(
    h.x,
    h.y,
    velX,
    velY,
    dt,
    room,
    activeObstacles,
    crates,
    {
      spriteWidth: sprW,
      spriteHeight: sprH,
      allowDoorwayAlcoves,
    },
  );

  let bestX = res.x;
  let bestY = res.y;

  // If dead-on perpendicular collision stalled forward progress, probe +/- tangential feelers
  if (
    res.collided &&
    Math.hypot(bestX - h.x, bestY - h.y) < desiredLen * 0.45
  ) {
    const dirSign = (h.strafeSign ?? 1) as number;
    const hasNormalX =
      Math.hypot(res.hitNormalX, res.hitNormalY) > 0.1 &&
      Math.abs(res.hitNormalX) >= 0.2;
    const altX = hasNormalX
      ? -res.hitNormalY * dirSign * desiredLen
      : dirSign * desiredLen;
    const altY = hasNormalX
      ? res.hitNormalX * dirSign * desiredLen
      : 0.25 * (velY >= 0 ? 1 : -1) * desiredLen;
    const probeBX = h.x - altX;
    const probeBY = hasNormalX ? h.y - altY : h.y + altY;
    const probeA = clampPosition3Pass(
      h.x + altX,
      h.y + altY,
      room,
      activeObstacles,
      crates,
      {spriteWidth: sprW, spriteHeight: sprH, allowDoorwayAlcoves},
    );
    const probeB = clampPosition3Pass(
      probeBX,
      probeBY,
      room,
      activeObstacles,
      crates,
      {spriteWidth: sprW, spriteHeight: sprH, allowDoorwayAlcoves},
    );
    const dispA = Math.hypot(probeA.x - h.x, probeA.y - h.y);
    const dispB = Math.hypot(probeB.x - h.x, probeB.y - h.y);
    const curDisp = Math.hypot(bestX - h.x, bestY - h.y);
    if (dispA >= dispB && dispA > curDisp) {
      bestX = probeA.x;
      bestY = probeA.y;
      h.strafeSign = dirSign >= 0 ? 1 : -1;
    } else if (dispB > curDisp) {
      bestX = probeB.x;
      bestY = probeB.y;
      h.strafeSign = dirSign >= 0 ? -1 : 1;
    }
  }

  const hitWall =
    res.collided && Math.hypot(bestX - h.x, bestY - h.y) < desiredLen * 0.35;
  h.x = bestX;
  h.y = bestY;
  return hitWall;
}

export interface EnemyAiUpdateParams {
  dt: number;
  timeSec: number;
  room: RoomDefinition;
  activeObstacles: RectObstacle[];
  crates: BreakableCrate[];
  segments: Segment2D[];
  segCount: number;
  difficulty: DifficultyId;
  diffSpec: DifficultyProtocolSpec;
  operativeId: OperativeId;
  playerX: number;
  playerY: number;
  playerVx: number;
  playerVy: number;
  playerAngle: number;
  playerRadius: number;
  quietStepActive: boolean;
  wantsSprint: boolean;
  moveLen: number;
  gunfireDbBoost: number;
  flashlightOn: boolean;
  flashlightState: 'HIGH_OUTPUT' | 'LOW_FLICKER' | 'EMERGENCY_RED' | 'OFF';
  flashlightRange: number;
  flashlightHalfCone: number;
  shoulderOriginX: number;
  shoulderOriginY: number;
  shoulderAimAngle: number;
  meleeDmgTakenMult: number;
  infectionChanceMult: number;
  infected: boolean;
  acidImmune: boolean;
  wardenAwakened: boolean;
  ngPlusEscalationActive: boolean;
  cutsceneFrozen?: boolean;
  aiFrozen?: boolean;
  postCutsceneGraceActive?: boolean;
  isStoryDormant?: (h: BioHuskEntity) => boolean;
  dormantWakeRangePx?: number;
  partnerState: PartnerState;
  b2ReunionDone: boolean;
  b207AcidCheckPhase: string;
  b213SnarePhase: string;
  partnerAlly: PartnerAllyRuntime;
  husks: BioHuskEntity[];
  acidProjectiles: AcidProjectile[];
  tokenManager: AttackTokenManager;
  onDamagePlayer: (
    rawDmg: number,
    source: DamageSourceInfo,
    hitAngle: number,
    opts: {
      isSpitter: boolean;
      canCrackLens: boolean;
    },
  ) => boolean;
  onWardenDamageKillNonLethalCheck?: (h: BioHuskEntity) => void;
  onPartnerDowned?: () => void;
  onPushSubtitle: (speaker: 'VANCE' | 'ELENA' | 'SYSTEM', text: string) => void;
  onSpawnParticles: (
    x: number,
    y: number,
    count: number,
    kind: PooledParticle['kind'],
    color: string,
    baseAngle?: number,
    spread?: number,
  ) => void;
  onSetAcousticPing?: (roomId: RoomId) => void;
}

/**
 * Runs the unified Enemy AI Director tick for the active room:
 * - Updates acoustic stimulus decay & AttackTokenManager re-acquire cooldown
 * - Splits 1-2 nearby enemies onto B2 UNINJURED partner when active
 * - Builds 8-Slot Polar Flanking Rings around operative & partner
 * - Executes Asymmetric Archetype AI (Bio-Husk, Riot Husk, Acid Spitter, Blind Crawler, Bio-Warden)
 * - Applies smooth Boid Separation Steering (`minSeparation: 36px`) and doorway slide hygiene
 */
export function updateEnemyAiDirector(params: EnemyAiUpdateParams): void {
  const {
    dt,
    timeSec,
    room,
    activeObstacles,
    crates,
    segments,
    segCount,
    diffSpec,
    operativeId,
    playerX,
    playerY,
    playerVx,
    playerVy,
    playerAngle,
    playerRadius,
    quietStepActive,
    wantsSprint,
    moveLen,
    gunfireDbBoost,
    flashlightOn,
    flashlightState,
    flashlightRange,
    flashlightHalfCone,
    shoulderOriginX,
    shoulderOriginY,
    shoulderAimAngle,
    meleeDmgTakenMult,
    wardenAwakened,
    ngPlusEscalationActive,
    cutsceneFrozen = false,
    aiFrozen = false,
    postCutsceneGraceActive = false,
    partnerState,
    b2ReunionDone,
    b207AcidCheckPhase,
    b213SnarePhase,
    partnerAlly,
    husks,
    acidProjectiles,
    tokenManager,
    onDamagePlayer,
    onWardenDamageKillNonLethalCheck,
    onPartnerDowned,
    onPushSubtitle,
    onSpawnParticles,
  } = params;

  // During active cutscenes / defeat sequences: suspend all enemy movement,
  // attack wind-ups, ground telegraphs, and AttackTokenManager ticks.
  if (cutsceneFrozen) {
    for (let i = 0; i < husks.length; i++) {
      const h = husks[i];
      if (
        h.state === 'WINDUP' ||
        h.state === 'SPIT_WINDUP' ||
        h.state === 'LUNGE'
      ) {
        cancelEnemyTelegraphAndReleaseToken(h, tokenManager, false);
        h.state = 'CHASE';
        h.stateTimer = 0;
      }
    }
    return;
  }

  tokenManager.tick(dt);
  acousticDirector.setDispatchContext({
    roomId: room.id,
    segments,
    segCount,
    husks,
    crawlerAcousticMult: diffSpec.crawlerAcousticMult,
    playerX,
    playerY,
  });
  acousticDirector.tick(dt, room.id);

  const huskRadius = getConfig('huskRadius');
  const opSpeaker: 'VANCE' | 'ELENA' =
    operativeId === 'elena' ? 'ELENA' : 'VANCE';

  // Collect all living enemies in current room with Story Mode dormant gating & concurrent active cap
  const isExtractionRoom = room.id.startsWith('ext_');
  const isSandboxRoom = isDevSandboxRoom(room.id);
  const concurrentCap = CONCURRENT_ACTIVE_CAP_BY_DIFFICULTY[params.difficulty] ?? 10;
  const wakeRangePx = params.dormantWakeRangePx ?? STORY_WAKE_RANGE_PX;

  ROOM_CANDIDATES_SCRATCH.length = 0;
  ACTIVE_ENEMIES_SCRATCH.length = 0;
  DORMANT_ENEMIES_SCRATCH.length = 0;
  const validHolderIds = new Set<string>();

  for (let i = 0; i < husks.length; i++) {
    const h = husks[i];
    if (
      h.roomId !== room.id ||
      (h.ngPlusExtra && !ngPlusEscalationActive) ||
      h.state === 'DEAD'
    ) {
      if (h.roomId !== room.id || h.state === 'DEAD') {
        h.dormant = true;
      }
      continue;
    }
    if (
      h.variant === 'bio_warden' &&
      (!wardenAwakened || h.state === 'DOWNED_KNEE')
    ) {
      h.dormant = true;
      continue;
    }
    ROOM_CANDIDATES_SCRATCH.push(h);
  }

  // Sort candidates: already alerted / token holders / bosses & nearest to player first
  if (ROOM_CANDIDATES_SCRATCH.length > 1) {
    ROOM_CANDIDATES_SCRATCH.sort((a, b) => {
      const aAlert =
        tokenManager.hasToken(a.id) ||
        a.variant === 'bio_warden' ||
        a.state === 'CHASE' ||
        a.state === 'WINDUP' ||
        a.state === 'LUNGE' ||
        a.state === 'SPIT_WINDUP'
          ? 0
          : 1;
      const bAlert =
        tokenManager.hasToken(b.id) ||
        b.variant === 'bio_warden' ||
        b.state === 'CHASE' ||
        b.state === 'WINDUP' ||
        b.state === 'LUNGE' ||
        b.state === 'SPIT_WINDUP'
          ? 0
          : 1;
      if (aAlert !== bAlert) return aAlert - bAlert;
      const da = (a.x - playerX) * (a.x - playerX) + (a.y - playerY) * (a.y - playerY);
      const db = (b.x - playerX) * (b.x - playerX) + (b.y - playerY) * (b.y - playerY);
      return da - db;
    });
  }

  for (let i = 0; i < ROOM_CANDIDATES_SCRATCH.length; i++) {
    const h = ROOM_CANDIDATES_SCRATCH[i];
    const shouldSleepByStory =
      !isExtractionRoom &&
      !isSandboxRoom &&
      (params.isStoryDormant
        ? params.isStoryDormant(h)
        : isStoryDormant(h, {
            roomId: room.id,
            playerX,
            playerY,
            wakeRangePx,
          }));

    if (shouldSleepByStory || ACTIVE_ENEMIES_SCRATCH.length >= concurrentCap) {
      h.dormant = true;
      if (
        h.state === 'WINDUP' ||
        h.state === 'SPIT_WINDUP' ||
        h.state === 'LUNGE'
      ) {
        cancelEnemyTelegraphAndReleaseToken(h, tokenManager, false);
        h.state = 'PATROL';
      }
      DORMANT_ENEMIES_SCRATCH.push(h);
    } else {
      h.dormant = false;
      ACTIVE_ENEMIES_SCRATCH.push(h);
      if (h.state === 'WINDUP' || h.state === 'LUNGE') {
        validHolderIds.add(h.id);
      }
    }
  }

  // Lightweight 0.5s coarse tick for dormant / off-range / excess enemies
  for (let i = 0; i < DORMANT_ENEMIES_SCRATCH.length; i++) {
    const dh = DORMANT_ENEMIES_SCRATCH[i];
    if (dh.hitFlashTimer > 0) {
      dh.hitFlashTimer = Math.max(0, dh.hitFlashTimer - dt);
    }
    if ((dh.acousticAlertTimer ?? 0) > 0) {
      dh.acousticAlertTimer = Math.max(0, (dh.acousticAlertTimer ?? 0) - dt);
    }
    dh.twitchTimer -= dt;
    if (dh.twitchTimer <= 0) {
      dh.twitchTimer = DORMANT_COARSE_TICK_SEC;
      if (
        ACTIVE_ENEMIES_SCRATCH.length < concurrentCap &&
        !isExtractionRoom &&
        !isSandboxRoom &&
        !isStoryDormant(dh, {
          roomId: room.id,
          playerX,
          playerY,
          wakeRangePx,
        })
      ) {
        dh.dormant = false;
      }
    }
  }

  const activeEnemies = ACTIVE_ENEMIES_SCRATCH;
  tokenManager.pruneInvalidHolders(validHolderIds);

  if (activeEnemies.length === 0) return;

  // --- ZONE 3 (B2) & DEV-01..04 DYNAMIC PARTNER AGGRO SPLIT (1-2 nearby enemies when UNINJURED) ---
  const partnerActiveCombat =
    (room.floor === 'B2' || isDevSandboxRoom(room.id)) &&
    !room.isSafeRoom &&
    partnerState === 'UNINJURED' &&
    b2ReunionDone &&
    partnerAlly.activeInRoom &&
    partnerAlly.reunionDropTimer <= 0 &&
    b207AcidCheckPhase !== 'DOWNED_ACID' &&
    !(room.id === 'b2_reactor' && b213SnarePhase === 'SNARED');

  const partnerTargetIds = new Set<string>();
  if (partnerActiveCombat) {
    const nonBossCandidates = activeEnemies.filter(
      (h) =>
        !isVatsTestDummy(h) &&
        h.variant !== 'bio_warden' &&
        h.state !== 'PLAYING_DEAD' &&
        h.state !== 'DEAD',
    );
    const maxPartnerSplit =
      nonBossCandidates.length >= 4
        ? 2
        : nonBossCandidates.length >= 2
          ? 1
          : 0;
    if (maxPartnerSplit > 0) {
      // Score candidates by proximity to Partner vs Player; ensure at least 1 enemy always pressures player
      const ranked = nonBossCandidates
        .map((h) => {
          const dPartner = Math.hypot(
            h.x - partnerAlly.x,
            h.y - partnerAlly.y,
          );
          const dPlayer = Math.hypot(h.x - playerX, h.y - playerY);
          return {h, dPartner, score: dPartner - dPlayer * 0.35};
        })
        .sort((a, b) => a.score - b.score);

      for (let k = 0; k < ranked.length && partnerTargetIds.size < maxPartnerSplit; k++) {
        if (nonBossCandidates.length - partnerTargetIds.size <= 1) break;
        if (ranked[k].dPartner <= 440) {
          partnerTargetIds.add(ranked[k].h.id);
        }
      }
    }
  }

  // --- BUILD 8-SLOT POLAR FLANKING RINGS (Player + Partner if split active) ---
  const playerRing = buildValidatedFlankingRing(
    playerX,
    playerY,
    room,
    activeObstacles,
    crates,
    segments,
    segCount,
    36,
    68,
    cachedPlayerRing,
  );
  const partnerRing = partnerActiveCombat
    ? buildValidatedFlankingRing(
        partnerAlly.x,
        partnerAlly.y,
        room,
        activeObstacles,
        crates,
        segments,
        segCount,
        36,
        68,
        cachedPartnerRing,
      )
    : null;

  const claimedPlayerSlots = new Set<number>();
  const claimedPartnerSlots = new Set<number>();

  // Assign 8-slot flanking ring seats deterministically (prioritizing attackers already holding a token or closer to target)
  const meleeRingCandidates = activeEnemies
    .filter(
      (h) =>
        !isVatsTestDummy(h) &&
        h.variant !== 'acid_spitter' &&
        h.state !== 'DEAD' &&
        h.state !== 'PLAYING_DEAD' &&
        h.state !== 'DOWNED_KNEE',
    )
    .sort((a, b) => {
      const aTok = tokenManager.hasToken(a.id) ? 0 : 1;
      const bTok = tokenManager.hasToken(b.id) ? 0 : 1;
      if (aTok !== bTok) return aTok - bTok;
      return (
        Math.hypot(a.x - playerX, a.y - playerY) -
        Math.hypot(b.x - playerX, b.y - playerY)
      );
    });

  const directCommitIds = new Set<string>();
  const maxCommitters = tokenManager.getMaxTokens();
  let committedCount = 0;

  for (let i = 0; i < meleeRingCandidates.length; i++) {
    const h = meleeRingCandidates[i];
    if (h.variant === 'bio_warden' || h.variant === 'blind_crawler') {
      directCommitIds.add(h.id);
      continue;
    }
    if (committedCount < maxCommitters) {
      const targetIsPartner = partnerTargetIds.has(h.id) && partnerActiveCombat;
      const tx = targetIsPartner ? partnerAlly.x : playerX;
      const ty = targetIsPartner ? partnerAlly.y : playerY;
      const dist = Math.hypot(tx - h.x, ty - h.y);
      if (dist <= 260) {
        const hasClearCommitLos =
          tokenManager.hasToken(h.id) ||
          castSingleRay(
            h.x,
            h.y,
            Math.atan2(ty - h.y, tx - h.x),
            dist,
            segments,
            segCount,
          ) >=
            dist - 12;
        if (hasClearCommitLos) {
          directCommitIds.add(h.id);
          committedCount++;
        }
      }
    }
  }

  const enemyAssignedSlotPos = new Map<string, {x: number; y: number}>();

  for (let i = 0; i < meleeRingCandidates.length; i++) {
    const h = meleeRingCandidates[i];
    if (directCommitIds.has(h.id)) continue;
    const targetIsPartner = partnerTargetIds.has(h.id) && partnerRing !== null;
    const ring = targetIsPartner && partnerRing ? partnerRing : playerRing;
    const claimedSet = targetIsPartner
      ? claimedPartnerSlots
      : claimedPlayerSlots;
    const targetAng = targetIsPartner
      ? partnerAlly.angle
      : playerAngle;
    const isHusk = (h.variant ?? 'husk') === 'husk';

    let bestSlot: FlankingRingSlot | null = null;
    let bestCost = Infinity;

    for (let sIdx = 0; sIdx < ring.length; sIdx++) {
      const sl = ring[sIdx];
      if (claimedSet.has(sl.index)) continue;
      if (!sl.clear && claimedSet.size < 6) continue;

      let cost = Math.hypot(sl.x - h.x, sl.y - h.y);
      if (!sl.clear) cost += 260;

      // Bio-Husk prefers front/side 8-slot flanking positions relative to target facing
      if (isHusk) {
        const angDiff = Math.abs(
          Math.atan2(
            Math.sin(sl.angle - targetAng),
            Math.cos(sl.angle - targetAng),
          ),
        );
        if (angDiff > Math.PI * 0.72) {
          cost += 42;
        }
      }

      // Sticky slot hysteresis prevents per-frame oscillation
      if (
        h.flankSlotIndex === sl.index &&
        h.flankTargetKind === (targetIsPartner ? 'partner' : 'player')
      ) {
        cost -= 26;
      }

      if (cost < bestCost) {
        bestCost = cost;
        bestSlot = sl;
      }
    }

    if (bestSlot) {
      claimedSet.add(bestSlot.index);
      h.flankSlotIndex = bestSlot.index;
      h.flankTargetKind = targetIsPartner ? 'partner' : 'player';
      enemyAssignedSlotPos.set(h.id, {x: bestSlot.x, y: bestSlot.y});
    }
  }

  // --- BOID SEPARATION VECTORS (`minSeparation: 36px`) ---
  const sepXById = new Map<string, number>();
  const sepYById = new Map<string, number>();
  for (let i = 0; i < activeEnemies.length; i++) {
    const a = activeEnemies[i];
    if (a.state === 'PLAYING_DEAD' || isVatsTestDummy(a)) continue;
    let sx = 0;
    let sy = 0;
    for (let j = 0; j < activeEnemies.length; j++) {
      if (i === j) continue;
      const b = activeEnemies[j];
      if (b.state === 'PLAYING_DEAD' || isVatsTestDummy(b)) continue;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dist = Math.hypot(dx, dy);
      if (dist < BOID_MIN_SEPARATION_PX) {
        const strength =
          (BOID_MIN_SEPARATION_PX - dist) / BOID_MIN_SEPARATION_PX;
        if (dist > 0.05) {
          sx += (dx / dist) * strength;
          sy += (dy / dist) * strength;
        } else {
          const jitterA = (i * 2.1) % (Math.PI * 2);
          sx += Math.cos(jitterA) * strength;
          sy += Math.sin(jitterA) * strength;
        }
      }
    }
    sepXById.set(a.id, sx);
    sepYById.set(a.id, sy);
  }

  // --- UPDATE EACH ACTIVE ENEMY ARCHETYPE ---
  for (let i = 0; i < activeEnemies.length; i++) {
    const h = activeEnemies[i];
    const variant = h.variant ?? 'husk';
    const isCrawler = variant === 'blind_crawler';
    const isSpitter = variant === 'acid_spitter';
    const isRiot = variant === 'armored_riot_husk';
    const isWarden = variant === 'bio_warden';
    const bossBypass = isBossTokenBypassVariant(variant);

    const enemySprW = isWarden ? 44 : isRiot ? 38 : 35;
    const enemySprH = isWarden ? 84 : isRiot ? 70 : isCrawler ? 58 : 66;

    // Tick archetype status & anti-cheese melee timers
    if (h.hitFlashTimer > 0) h.hitFlashTimer = Math.max(0, h.hitFlashTimer - dt);
    if ((h.hyperArmorTimer ?? 0) > 0) {
      h.hyperArmorTimer = Math.max(0, (h.hyperArmorTimer ?? 0) - dt);
    }
    if ((h.tensionFlashTimer ?? 0) > 0) {
      h.tensionFlashTimer = Math.max(0, (h.tensionFlashTimer ?? 0) - dt);
    }
    if ((h.shockImmunityTimer ?? 0) > 0) {
      h.shockImmunityTimer = Math.max(0, (h.shockImmunityTimer ?? 0) - dt);
    }
    if ((h.meleeCounterCooldown ?? 0) > 0) {
      h.meleeCounterCooldown = Math.max(0, (h.meleeCounterCooldown ?? 0) - dt);
    }
    const wasShocked = (h.shockedTimer ?? 0) > 0;
    if (wasShocked) {
      h.shockedTimer = Math.max(0, (h.shockedTimer ?? 0) - dt);
      if (h.shockedTimer <= 0) {
        h.shockImmunityTimer = Math.max(h.shockImmunityTimer ?? 0, 8.0);
      }
    }
    if ((h.blindedTimer ?? 0) > 0)
      h.blindedTimer = Math.max(0, (h.blindedTimer ?? 0) - dt);
    if ((h.acousticAlertTimer ?? 0) > 0)
      h.acousticAlertTimer = Math.max(0, (h.acousticAlertTimer ?? 0) - dt);
    if ((h.flinchCooldown ?? 0) > 0)
      h.flinchCooldown = Math.max(0, (h.flinchCooldown ?? 0) - dt);
    if ((h.vulnerableBackplateTimer ?? 0) > 0)
      h.vulnerableBackplateTimer = Math.max(
        0,
        (h.vulnerableBackplateTimer ?? 0) - dt,
      );
    if ((h.chilledTimer ?? 0) > 0) {
      h.chilledTimer = Math.max(0, (h.chilledTimer ?? 0) - dt);
      if (h.chillSlowPct === undefined) {
        cancelEnemyTelegraphAndReleaseToken(h, tokenManager, true);
      }
      if (h.chilledTimer <= 0) {
        h.chillSlowPct = undefined;
      }
    }
    if ((h.chillMeter ?? 0) >= 100 && (h.frozenTimer ?? 0) <= 0) {
      h.frozenTimer = 3.0;
      h.chillMeter = 100;
    }
    if ((h.frozenTimer ?? 0) > 0) {
      h.frozenTimer = Math.max(0, (h.frozenTimer ?? 0) - dt);
      if (h.frozenTimer <= 0) {
        h.chillMeter = 0;
      }
    } else if ((h.chillMeter ?? 0) > 0) {
      h.chillMeter = Math.max(0, (h.chillMeter ?? 0) - 10 * dt);
    }
    if ((h.spitCooldown ?? 0) > 0)
      h.spitCooldown = Math.max(0, (h.spitCooldown ?? 0) - dt);
    if ((h.chargeCooldown ?? 0) > 0)
      h.chargeCooldown = Math.max(0, (h.chargeCooldown ?? 0) - dt);
    if ((h.staggerBuildup ?? 0) > 0) {
      h.staggerBuildup = Math.max(0, (h.staggerBuildup ?? 0) - dt * 0.14);
    }
    h.groanCooldown = Math.max(0, h.groanCooldown - dt);

    h.strafeSwitchTimer = (h.strafeSwitchTimer ?? 2.5) - dt;
    if (h.strafeSwitchTimer <= 0) {
      h.strafeSwitchTimer = 2.2 + Math.random() * 2.0;
      h.strafeSign = h.strafeSign === 1 ? -1 : 1;
    }

    if ((h.burningTimer ?? 0) > 0) {
      h.burningTimer = Math.max(0, (h.burningTimer ?? 0) - dt);
      h.hp -= 22 * dt;
      if (h.hp <= 0) {
        if (isWarden && onWardenDamageKillNonLethalCheck) {
          onWardenDamageKillNonLethalCheck(h);
        } else {
          h.hp = 0;
          h.state = 'DEAD';
          cancelEnemyTelegraphAndReleaseToken(h, tokenManager, true);
          foleyEngine.playSpatial('husk_die', h.x, h.y, playerX, playerY, {
            maxDistance: 560,
          });
        }
        continue;
      }
    }

    // Hemorrhage bleed DoT (4.5 HP/sec, never kills through cutscene/grace invulnerability)
    if ((h.bleedTimer ?? 0) > 0) {
      h.bleedTimer = Math.max(0, (h.bleedTimer ?? 0) - dt);
      if (!cutsceneFrozen && !postCutsceneGraceActive) {
        h.hp -= 4.5 * dt;
        if (h.hp <= 0) {
          if (isWarden && onWardenDamageKillNonLethalCheck) {
            onWardenDamageKillNonLethalCheck(h);
          } else {
            h.hp = 0;
            h.state = 'DEAD';
            cancelEnemyTelegraphAndReleaseToken(h, tokenManager, true);
            foleyEngine.playSpatial('husk_die', h.x, h.y, playerX, playerY, {
              maxDistance: 560,
            });
          }
          continue;
        }
      }
    }

    // Determine active combat target (Player vs B2 Partner Split Aggro)
    const targetingPartner =
      partnerTargetIds.has(h.id) && partnerActiveCombat;
    const tgtX = targetingPartner ? partnerAlly.x : playerX;
    const tgtY = targetingPartner ? partnerAlly.y : playerY;
    const tgtVx = targetingPartner ? 0 : playerVx;
    const tgtVy = targetingPartner ? 0 : playerVy;

    const dx = tgtX - h.x;
    const dy = tgtY - h.y;
    const distToTarget = Math.hypot(dx, dy);
    const angleToTarget = Math.atan2(dy, dx);

    const dxPlayer = playerX - h.x;
    const dyPlayer = playerY - h.y;
    const distToPlayer = Math.hypot(dxPlayer, dyPlayer);
    const angleToPlayer = Math.atan2(dyPlayer, dxPlayer);

    // Acoustic events are dispatched directly into INVESTIGATE via central AcousticDirector!

    // Flashlight Cone Detection (Blind Crawlers are strictly blind and ignore light!)
    const hChestY = h.y - (isWarden ? 46 : 34);
    const beamDistToEnemy = Math.hypot(
      h.x - shoulderOriginX,
      hChestY - shoulderOriginY,
    );
    if (
      !isCrawler &&
      flashlightState !== 'OFF' &&
      flashlightState !== 'EMERGENCY_RED' &&
      beamDistToEnemy < flashlightRange
    ) {
      const angFromShoulder = Math.atan2(
        hChestY - shoulderOriginY,
        h.x - shoulderOriginX,
      );
      const coneDiff = Math.abs(
        Math.atan2(
          Math.sin(angFromShoulder - shoulderAimAngle),
          Math.cos(angFromShoulder - shoulderAimAngle),
        ),
      );
      if (coneDiff <= flashlightHalfCone) {
        const los = castSingleRay(
          shoulderOriginX,
          shoulderOriginY,
          angFromShoulder,
          beamDistToEnemy,
          segments,
          segCount,
        );
        if (los >= beamDistToEnemy - 10) {
          if (!h.caughtInBeam) {
            h.caughtInBeam = true;
            if (!isVatsTestDummy(h)) {
              if (h.groanCooldown <= 1.5) {
                h.groanCooldown = 4.2;
                foleyEngine.playSpatial(
                  isWarden
                    ? 'warden_roar'
                    : isRiot
                      ? 'riot_telegraph'
                      : isSpitter
                        ? 'spitter_windup'
                        : 'husk_aggro',
                  h.x,
                  h.y,
                  playerX,
                  playerY,
                  {maxDistance: 520},
                );
              }
              if (h.state === 'PATROL') h.state = 'CHASE';
            }
          }
        } else {
          h.caughtInBeam = false;
        }
      } else {
        h.caughtInBeam = false;
      }
    } else {
      h.caughtInBeam = false;
    }

    // Arm Cripple immediate wind-up cancellation on the frame arms are crippled
    if (h.armCrippled && !h.armCrippleWindupHandled) {
      h.armCrippleWindupHandled = true;
      if (
        h.state === 'WINDUP' ||
        h.state === 'SPIT_WINDUP' ||
        h.state === 'LUNGE'
      ) {
        cancelEnemyTelegraphAndReleaseToken(h, tokenManager, true);
        h.vx = 0;
        h.vy = 0;
        h.state = 'STAGGER';
        h.stateTimer = Math.max(h.stateTimer ?? 0, 0.55);
      }
    }

    // Solid Cryo Freeze (3.0s) or Neural Shock Stun: freeze movement & attacks completely and cancel wind-ups
    if ((h.frozenTimer ?? 0) > 0 || (h.shockedTimer ?? 0) > 0) {
      cancelEnemyTelegraphAndReleaseToken(h, tokenManager, true);
      h.vx = 0;
      h.vy = 0;
      if (h.state !== 'DEAD' && h.state !== 'DOWNED_KNEE') {
        h.state = 'STAGGER';
        h.stateTimer = Math.max(
          h.stateTimer,
          h.frozenTimer ?? 0,
          h.shockedTimer ?? 0,
        );
      }
      continue;
    }

    // Head Daze (~1.0s disorientation stagger interrupting pursuit & telegraphs)
    if ((h.headDazedTimer ?? 0) > 0) {
      h.headDazedTimer = Math.max(0, (h.headDazedTimer ?? 0) - dt);
      cancelEnemyTelegraphAndReleaseToken(h, tokenManager, true);
      h.vx = 0;
      h.vy = 0;
      if (h.state !== 'DEAD' && h.state !== 'DOWNED_KNEE') {
        h.state = 'STAGGER';
        h.stateTimer = Math.max(h.stateTimer ?? 0, h.headDazedTimer);
      }
      continue;
    }

    // Legacy Cryo-Freeze lock: cancels telegraphs and holds enemy (skipped for soft cryo-slow when chillSlowPct is specified)
    if (
      (h.chilledTimer ?? 0) > 0 &&
      h.chillSlowPct === undefined &&
      h.state !== 'STAGGER'
    ) {
      cancelEnemyTelegraphAndReleaseToken(h, tokenManager, true);
      h.state = 'STAGGER';
      h.stateTimer = Math.max(h.stateTimer, h.chilledTimer ?? 0);
      continue;
    }

    // Cryo-Pulse Rifle slow (35% slow -> 0.65x) / Chill Meter (-65% -> 0.35x) stacked cleanly with Leg Cripple (-50% -> 0.50x)
    const chillSpeedMult =
      (h.chilledTimer ?? 0) > 0 && h.chillSlowPct !== undefined
        ? 1 - clamp(h.chillSlowPct, 0, 0.75)
        : (h.chillMeter ?? 0) > 0 && (h.frozenTimer ?? 0) <= 0
          ? h.chillSlowPct !== undefined
            ? 1 - clamp(h.chillSlowPct, 0, 0.75)
            : 0.35
          : 1.0;
    const legCrippleSpeedMult = h.legCrippled ? 0.5 : 1.0;
    const effectiveSpeedMult = chillSpeedMult * legCrippleSpeedMult;
    const armDmgMult = h.armCrippled ? 0.55 : 1.0;

    // Static / non-aggressive V.A.T.S. target dummies in DEV-02 Firing Range:
    // keep stationary in their lane without chasing, patrolling, investigating, or lunging.
    if (isVatsTestDummy(h)) {
      if (tokenManager.hasToken(h.id)) {
        cancelEnemyTelegraphAndReleaseToken(h, tokenManager, false);
      }
      h.vx = 0;
      h.vy = 0;
      if (h.state === 'STAGGER') {
        h.stateTimer = Math.max(0, h.stateTimer - dt);
        if (h.stateTimer <= 0) {
          h.state = 'PATROL';
        }
      } else if (h.state !== 'DEAD') {
        h.state = 'PATROL';
      }
      continue;
    }

    // 1. PLAYING_DEAD ambush state (never deals frame-1 contact damage — token-gated 380ms telegraph!)
    if (aiFrozen) {
      if (
        h.state === 'WINDUP' ||
        h.state === 'SPIT_WINDUP' ||
        h.state === 'LUNGE'
      ) {
        cancelEnemyTelegraphAndReleaseToken(h, tokenManager, false);
        h.state = 'CHASE';
        h.stateTimer = 0;
      }
      h.vx = 0;
      h.vy = 0;
      continue;
    }

    // 1. PLAYING_DEAD ambush state (never deals frame-1 contact damage — token-gated 380ms telegraph!)
    if (h.state === 'PLAYING_DEAD') {
      h.twitchTimer -= dt;
      if (h.twitchTimer <= -0.15) {
        h.twitchTimer = 2.0 + Math.random() * 0.9;
      }
      const ambushWakeDist = Math.max(
        145,
        wantsSprint ? 165 * diffSpec.sprintDetectMult : 145,
      );
      const illuminatedAmbush =
        Boolean(h.caughtInBeam) && beamDistToEnemy <= Math.min(flashlightRange, 320);
      const shotAmbush = h.hitFlashTimer > 0 || h.hp < h.maxHp;
      if (
        !postCutsceneGraceActive &&
        (distToPlayer <= ambushWakeDist || illuminatedAmbush || shotAmbush)
      ) {
        h.angle = angleToPlayer;
        if (
          distToPlayer <= 105 &&
          tokenManager.acquire(h.id, bossBypass)
        ) {
          h.state = 'WINDUP';
          h.stateTimer = 0.38;
          h.windupDuration = 0.38;
        } else {
          h.state = 'CHASE';
        }
        foleyEngine.playSpatial('husk_aggro', h.x, h.y, playerX, playerY);
        onPushSubtitle(opSpeaker, 'Ambush—that Bio-Husk was playing dead!');
      }
      continue;
    }

    // 2. STAGGER / RECOVER states (ensure any held token is released!)
    if (h.state === 'STAGGER' || h.state === 'RECOVER') {
      if (tokenManager.hasToken(h.id)) {
        cancelEnemyTelegraphAndReleaseToken(h, tokenManager, true);
      }
      h.stateTimer -= dt;
      if (h.stateTimer <= 0) {
        h.state =
          !isExtractionRoom && isCrawler && (h.acousticAlertTimer ?? 0) <= 0
            ? 'PATROL'
            : 'CHASE';
      }
      continue;
    }

    // 3. ACID SPITTER Ranged Predictive Spit Windup (500ms throat-glow + >=400ms green floor ring)
    const reactionMult = Math.max(0.5, diffSpec.reactionSpeedMult ?? 1.0);
    const lungeMult = Math.max(0.5, diffSpec.lungeSpeedMult ?? 1.0);
    if (h.state === 'SPIT_WINDUP') {
      h.angle = angleToTarget;
      if (h.stateTimer > 0.42 / reactionMult) {
        // Predictive lead based on target velocity, clamped safely within room
        const estFlight = clamp(
          distToTarget / diffSpec.spitterProjSpeed,
          0.28,
          0.72,
        );
        h.windupTargetX = clamp(
          tgtX + tgtVx * estFlight * 0.65,
          36,
          room.width - 36,
        );
        h.windupTargetY = clamp(
          tgtY + tgtVy * estFlight * 0.65,
          36,
          room.height - 36,
        );
      }
      h.stateTimer -= dt;
      if (h.stateTimer <= 0) {
        const slot = acidProjectiles.find((p) => !p.active);
        if (slot) {
          const ox = h.x + Math.cos(h.angle) * 20;
          const oy = h.y + Math.sin(h.angle) * 20;
          const tx = h.windupTargetX ?? tgtX;
          const ty = h.windupTargetY ?? tgtY;
          const spitSpd = diffSpec.spitterProjSpeed;
          const flightDist = Math.hypot(tx - ox, ty - oy);
          const flightTime = clamp(flightDist / spitSpd, 0.34, 1.35);
          slot.active = true;
          slot.roomId = room.id;
          slot.x = ox;
          slot.y = oy;
          slot.startX = ox;
          slot.startY = oy;
          slot.targetX = tx;
          slot.targetY = ty;
          slot.vx = (tx - ox) / flightTime;
          slot.vy = (ty - oy) / flightTime;
          slot.life = flightTime;
          slot.maxLife = flightTime;
          slot.sourceBoss = undefined;
          slot.damageMult = armDmgMult;
        }
        h.windupDuration = undefined;
        h.windupTargetX = undefined;
        h.windupTargetY = undefined;
        foleyEngine.playSpatial('spitter_windup', h.x, h.y, playerX, playerY, {
          gain: 0.78,
          pitchScale: 1.08,
        });
        h.spitCooldown = 2.8 * diffSpec.spitterCooldownMult;
        h.state = 'RECOVER';
        h.stateTimer = 0.55 / reactionMult;
      }
      continue;
    }

    // 4. MELEE / CHARGE / POUNCE / SLAM WINDUP TELEGRAPHS (synced 1:1 with renderer!)
    if (h.state === 'WINDUP') {
      if (isRiot) {
        if (h.stateTimer > 0.55 / reactionMult) h.angle = angleToTarget;
        if (Math.random() < 0.38) {
          onSpawnParticles(
            h.x - Math.cos(h.angle) * 10,
            h.y + 4,
            1,
            'spark',
            '#F4A261',
            h.angle + Math.PI,
            0.7,
          );
        }
      } else if (isWarden) {
        if (h.stateTimer > 0.6 / reactionMult) h.angle = angleToTarget;
      } else if (isCrawler) {
        if (h.stateTimer > 0.34 / reactionMult) h.angle = angleToTarget;
      } else {
        if (h.stateTimer > 0.3 / reactionMult) h.angle = angleToTarget;
      }

      h.stateTimer -= dt;
      if (h.stateTimer <= 0) {
        h.windupDuration = undefined;
        if (isWarden) {
          const isSweep = h.wardenAttackKind === 'sweep';
          const hitReach = isSweep ? 112 : 104;
          const angDelta = Math.abs(
            Math.atan2(
              Math.sin(angleToPlayer - h.angle),
              Math.cos(angleToPlayer - h.angle),
            ),
          );
          const hitArcOk = !isSweep || angDelta <= (68 * Math.PI) / 180;
          foleyEngine.playSpatial(
            isSweep ? 'warden_stomp' : 'boss_slam',
            h.x,
            h.y,
            playerX,
            playerY,
            {
              maxDistance: 640,
              minGain: 0.18,
            },
          );
          onSpawnParticles(
            h.x + (isSweep ? Math.cos(h.angle) * 36 : 0),
            h.y + (isSweep ? Math.sin(h.angle) * 36 : 0),
            16,
            'spark',
            '#FF2442',
          );
          if (distToPlayer <= hitReach && hitArcOk) {
            const enemySrc = resolveEnemyDamageSource(h);
            const rawDmg =
              getConfig('huskAttackDamage') *
              diffSpec.enemyDmgMult *
              1.45 *
              armDmgMult;
            const died = onDamagePlayer(rawDmg, enemySrc, angleToPlayer, {
              isSpitter: false,
              canCrackLens: true,
            });
            if (died) return;
          }
          h.state = 'RECOVER';
          h.stateTimer = 0.85 / reactionMult;
          tokenManager.release(h.id, false);
        } else {
          h.state = 'LUNGE';
          h.stateTimer = isRiot ? 0.48 : 0.28;
          if (isRiot) {
            h.chargeCooldown = 2.6 / reactionMult;
          }
          const lungeSpd =
            (isRiot
              ? 335
              : getConfig('huskLungeSpeed') * (isCrawler ? 1.24 : 1.0)) *
            lungeMult;
          h.vx = Math.cos(h.angle) * lungeSpd;
          h.vy = Math.sin(h.angle) * lungeSpd;
          if (isCrawler) {
            audioBank.playSpatialSfx('SFX_ENEMY_CLAW_SWIPE', {
              sourceX: h.x,
              sourceY: h.y,
              listenerX: playerX,
              listenerY: playerY,
              pitchScale: 1.08,
              rateJitter: 0.04,
              gain: 0.9,
            });
          } else if (isRiot) {
            foleyEngine.playSpatial('riot_slam', h.x, h.y, playerX, playerY);
          } else {
            audioBank.playSpatialSfx('SFX_ENEMY_CLAW_SWIPE', {
              sourceX: h.x,
              sourceY: h.y,
              listenerX: playerX,
              listenerY: playerY,
              rateJitter: 0.04,
              gain: 0.9,
            });
          }
        }
      }
      continue;
    }

    // 5. LUNGE / BULL-CHARGE EXECUTION (releases token & enters 900ms recovery on Riot Husk miss/crash!)
    if (h.state === 'LUNGE') {
      h.stateTimer -= dt;
      const preDistToPlayer = distToPlayer;
      const preDistToPartner = targetingPartner
        ? Math.hypot(partnerAlly.x - h.x, partnerAlly.y - h.y)
        : Infinity;
      const hitObstacleDuringCharge = moveEnemyWithSlideHygiene(
        h,
        h.vx * effectiveSpeedMult,
        h.vy * effectiveSpeedMult,
        dt,
        room,
        activeObstacles,
        crates,
        enemySprW,
        enemySprH,
        isWarden,
      );

      const postDistToPlayer = Math.hypot(playerX - h.x, playerY - h.y);
      const postDistToPartner = targetingPartner
        ? Math.hypot(partnerAlly.x - h.x, partnerAlly.y - h.y)
        : Infinity;
      const hitPlayer =
        Math.min(preDistToPlayer, postDistToPlayer) <=
        playerRadius + huskRadius + (isWarden ? 12 : 6);
      const hitPartner =
        targetingPartner &&
        Math.min(preDistToPartner, postDistToPartner) <= huskRadius + 20;

      if (hitPlayer) {
        const enemySrc = resolveEnemyDamageSource(h);
        const rawDmg =
          getConfig('huskAttackDamage') *
          diffSpec.enemyDmgMult *
          (isWarden ? 1.45 : isRiot ? 1.2 : isCrawler ? 1.1 : 1.0) *
          armDmgMult;
        tokenManager.release(h.id, true);
        h.state = 'RECOVER';
        h.stateTimer = 0.85;
        const died = onDamagePlayer(rawDmg, enemySrc, angleToPlayer, {
          isSpitter: isSpitter,
          canCrackLens: isRiot || isWarden,
        });
        if (died) return;
      } else if (hitPartner) {
        tokenManager.release(h.id, true);
        partnerAlly.hurtTimer = 0.42;
        partnerAlly.flankSwitchTimer = 0;
        const allyHitDmg = Math.round(
          (isWarden ? 24 : isRiot ? 18 : 14) * armDmgMult,
        );
        partnerAlly.hp = Math.max(0, partnerAlly.hp - allyHitDmg);
        audioBank.playSpatialSfx('SFX_ENEMY_BITE_GRAB', {
          sourceX: h.x,
          sourceY: h.y,
          listenerX: playerX,
          listenerY: playerY,
          rateJitter: 0.04,
          gain: 0.86,
        });
        onSpawnParticles(
          partnerAlly.x,
          partnerAlly.y - 24,
          6,
          'blood',
          '#D90429',
        );
        h.state = 'RECOVER';
        h.stateTimer = isRiot ? 0.9 : 0.78;
        if (isRiot) {
          h.vulnerableBackplateTimer = 0.9;
        }
        if (partnerAlly.hp <= 0) {
          onPartnerDowned?.();
          return;
        }
      } else if (isRiot && (hitObstacleDuringCharge || h.stateTimer <= 0)) {
        // Armored Riot Husk Bull-Charge Miss or Wall/Prop Slam -> 900ms vulnerable recovery window!
        tokenManager.release(h.id, true);
        h.state = 'RECOVER';
        h.stateTimer = 0.9;
        h.vulnerableBackplateTimer = 0.9;
        if (hitObstacleDuringCharge) {
          foleyEngine.playSpatial('riot_slam', h.x, h.y, playerX, playerY);
          onSpawnParticles(h.x, h.y - 14, 10, 'spark', '#F4A261');
        }
      } else if (h.stateTimer <= 0) {
        tokenManager.release(h.id, true);
        h.state = 'RECOVER';
        h.stateTimer = 0.65;
      }
      continue;
    }

    // 6. PATROL STATE (Blind Crawler strict 65px visual radius + acoustic alert; others normal sight/light)
    if (h.state === 'PATROL') {
      if (isExtractionRoom || (h.acousticAlertTimer ?? 0) > 0) {
        h.state = 'CHASE';
        continue;
      }

      if (
        Math.hypot(h.patrolB.x - h.patrolA.x, h.patrolB.y - h.patrolA.y) < 12
      ) {
        const rcx = room.width * 0.5;
        const rcy = room.height * 0.5;
        const dxC = rcx - h.x;
        const dyC = rcy - h.y;
        const lenC = Math.hypot(dxC, dyC);
        const dirX = lenC > 8 ? dxC / lenC : h.x < rcx ? 1 : -1;
        const dirY = lenC > 8 ? dyC / lenC : 0;
        const safeB = clampPosition3Pass(
          h.x + dirX * 96,
          h.y + dirY * 96,
          room,
          activeObstacles,
          crates,
          {
            spriteWidth: enemySprW,
            spriteHeight: enemySprH,
            allowDoorwayAlcoves: isWarden,
          },
        );
        if (Math.hypot(safeB.x - h.patrolA.x, safeB.y - h.patrolA.y) >= 16) {
          h.patrolB.x = safeB.x;
          h.patrolB.y = safeB.y;
        } else {
          const perpB = clampPosition3Pass(
            h.x - dirY * 96,
            h.y + dirX * 96,
            room,
            activeObstacles,
            crates,
            {
              spriteWidth: enemySprW,
              spriteHeight: enemySprH,
              allowDoorwayAlcoves: isWarden,
            },
          );
          h.patrolB.x = perpB.x;
          h.patrolB.y = perpB.y;
        }
      }

      const target = h.patrolTarget === 'A' ? h.patrolA : h.patrolB;
      const tdx = target.x - h.x;
      const tdy = target.y - h.y;
      const tDist = Math.hypot(tdx, tdy);
      if (tDist < 14) {
        h.patrolTarget = h.patrolTarget === 'A' ? 'B' : 'A';
      } else {
        h.angle = Math.atan2(tdy, tdx);
        const pSpeed =
          getConfig('huskWalkSpeed') *
          (isWarden
            ? 0.95 * diffSpec.wardenSpeedMult
            : (isCrawler ? 0.92 : 0.68) * diffSpec.enemySpeedMult) *
          effectiveSpeedMult;
        const patrolBlocked = moveEnemyWithSlideHygiene(
          h,
          Math.cos(h.angle) * pSpeed,
          Math.sin(h.angle) * pSpeed,
          dt,
          room,
          activeObstacles,
          crates,
          enemySprW,
          enemySprH,
          isWarden,
        );
        if (patrolBlocked) {
          h.patrolTarget = h.patrolTarget === 'A' ? 'B' : 'A';
        }
        const prevStrideP = h.stridePhase ?? 0;
        const nextStrideP = prevStrideP + dt * 5.2 * effectiveSpeedMult;
        h.stridePhase = nextStrideP;
        if (
          isRiot &&
          distToPlayer < 520 &&
          Math.floor(prevStrideP / Math.PI) !== Math.floor(nextStrideP / Math.PI)
        ) {
          foleyEngine.playSpatial('riot_step', h.x, h.y, playerX, playerY, {
            gain: 0.62,
            maxDistance: 520,
          });
        }
      }

      if (distToPlayer < 480 && h.groanCooldown <= 0) {
        h.groanCooldown = 4.2 + Math.random() * 2.0;
        const patrolLos = castSingleRay(
          h.x,
          h.y,
          angleToPlayer,
          distToPlayer,
          segments,
          segCount,
        );
        const occluded = patrolLos < distToPlayer - 10;
        if (isCrawler) {
          foleyEngine.playSpatial(
            'crawler_chitter',
            h.x,
            h.y,
            playerX,
            playerY,
            {occluded},
          );
        } else if (isWarden) {
          foleyEngine.playSpatial('warden_stomp', h.x, h.y, playerX, playerY, {
            maxDistance: 560,
            occluded,
          });
        } else if (isRiot) {
          foleyEngine.playSpatial('riot_step', h.x, h.y, playerX, playerY, {
            occluded,
          });
        } else {
          foleyEngine.playSpatial('husk_rasp', h.x, h.y, playerX, playerY, {
            occluded,
          });
        }
      }

      if (isCrawler) {
        // Blind Crawler narrow 65px awareness unless alerted by sprint/gunfire/acoustic lure!
        const visualRadius = BLIND_CRAWLER_VISUAL_RADIUS_PX;
        const quietWalkingDist =
          !quietStepActive && moveLen > 0.15
            ? BLIND_CRAWLER_VISUAL_RADIUS_PX * diffSpec.crawlerAcousticMult
            : 36;
        const detectThresh = quietStepActive
          ? 36
          : Math.max(visualRadius, quietWalkingDist);
        if (distToPlayer <= detectThresh) {
          h.state = 'CHASE';
          h.acousticAlertTimer = Math.max(h.acousticAlertTimer ?? 0, 3.5);
          foleyEngine.playSpatial('crawler_chitter', h.x, h.y, playerX, playerY, {
            pitchScale: 1.18,
          });
          onPushSubtitle(
            opSpeaker,
            'Blind Crawler heard you! Press [C] for Stealth or Aim Focus [RMB/Space], or throw a [G] Decoy!',
          );
        }
      } else {
        const baseDetect = isWarden
          ? flashlightState === 'HIGH_OUTPUT'
            ? 540 * diffSpec.highBeamDetectMult
            : flashlightState === 'LOW_FLICKER'
              ? 240
              : quietStepActive
                ? 84
                : 155
          : flashlightOn
            ? 320 *
              (flashlightState === 'HIGH_OUTPUT'
                ? diffSpec.highBeamDetectMult
                : 1.0)
            : 195;
        const detectRange = wantsSprint
          ? baseDetect * 1.22 * diffSpec.sprintDetectMult
          : baseDetect;
        if (distToPlayer < detectRange) {
          const wallCheck = castSingleRay(
            h.x,
            h.y,
            angleToPlayer,
            distToPlayer,
            segments,
            segCount,
          );
          if (wallCheck >= distToPlayer - 6) {
            h.state = 'CHASE';
            if (h.groanCooldown <= 0) {
              h.groanCooldown = 4.2;
              foleyEngine.playSpatial(
                isWarden
                  ? 'warden_roar'
                  : isRiot
                    ? 'riot_telegraph'
                    : isSpitter
                      ? 'spitter_windup'
                      : 'husk_aggro',
                h.x,
                h.y,
                playerX,
                playerY,
                {maxDistance: 540},
              );
            }
          }
        }
      }
      continue;
    }

    // 6b. INVESTIGATE STATE (Acoustic Lures: [G] Decoys, Lure Panels, PA Buzzer, Ricochets & Sprints)
    if (h.state === 'INVESTIGATE') {
      if (h.investigateX === undefined || h.investigateY === undefined) {
        h.state = 'PATROL';
        continue;
      }

      const isPaBuzzerPull = h.investigateSourceType === 'PA_BUZZER';

      // Visual or close-bump detection interrupts investigation into CHASE!
      // (Arena 01 PA Buzzer holds enemy attention toward center pillars for 5.0s unless bumped at point-blank!)
      if (isCrawler) {
        const bumpDist = isPaBuzzerPull ? 32 : quietStepActive ? 36 : 56;
        if (distToPlayer <= bumpDist) {
          h.state = 'CHASE';
          h.investigatePriority = 0;
          h.investigatePauseTimer = 0;
          foleyEngine.playSpatial('crawler_pounce', h.x, h.y, playerX, playerY);
          continue;
        }
      } else if (!isPaBuzzerPull || distToPlayer <= 46) {
        const invLos = castSingleRay(
          h.x,
          h.y,
          angleToPlayer,
          distToPlayer,
          segments,
          segCount,
        );
        if (invLos >= distToPlayer - 8) {
          const baseDetect = isWarden
            ? flashlightState === 'HIGH_OUTPUT'
              ? 500 * diffSpec.highBeamDetectMult
              : flashlightState === 'LOW_FLICKER'
                ? 230
                : quietStepActive
                  ? 84
                  : 150
            : flashlightOn && flashlightState !== 'EMERGENCY_RED'
              ? 280 *
                (flashlightState === 'HIGH_OUTPUT'
                  ? diffSpec.highBeamDetectMult
                  : 1.0)
              : quietStepActive
                ? 85
                : 155;
          if (distToPlayer < baseDetect || isPaBuzzerPull) {
            h.state = 'CHASE';
            h.investigatePriority = 0;
            h.investigatePauseTimer = 0;
            h.loseSightTimer = 0;
            if (h.groanCooldown <= 0) {
              h.groanCooldown = 3.5;
              foleyEngine.playSpatial(
                isWarden ? 'warden_roar' : 'husk_aggro',
                h.x,
                h.y,
                playerX,
                playerY,
              );
            }
            continue;
          }
        }
      }

      const dxInv = h.investigateX - h.x;
      const dyInv = h.investigateY - h.y;
      const distInv = Math.hypot(dxInv, dyInv);
      const sepX = sepXById.get(h.id) ?? 0;
      const sepY = sepYById.get(h.id) ?? 0;

      if (isPaBuzzerPull) {
        if ((h.acousticAlertTimer ?? 0) <= 0) {
          h.state = 'CHASE';
          h.investigatePriority = 0;
          h.investigateX = undefined;
          h.investigateY = undefined;
          h.investigateSourceType = undefined;
          continue;
        }
        if (distInv > 34) {
          const pullSpd =
            getConfig('huskWalkSpeed') *
            (isWarden
              ? 1.15 * diffSpec.wardenSpeedMult
              : isCrawler
                ? 1.45 * diffSpec.enemySpeedMult
                : 1.2 * diffSpec.enemySpeedMult) *
            effectiveSpeedMult;
          h.angle = Math.atan2(dyInv, dxInv);
          moveEnemyWithSlideHygiene(
            h,
            Math.cos(h.angle) * pullSpd + sepX * 52 * effectiveSpeedMult,
            Math.sin(h.angle) * pullSpd + sepY * 52 * effectiveSpeedMult,
            dt,
            room,
            activeObstacles,
            crates,
            enemySprW,
            enemySprH,
            isWarden,
          );
          h.stridePhase =
            (h.stridePhase ?? 0) +
            dt * (isCrawler ? 13 : 9.2) * effectiveSpeedMult;
        } else {
          h.angle += Math.sin(timeSec * 3.8 + i) * 2.2 * dt;
        }
        continue;
      }

      if ((h.investigatePauseTimer ?? 0) <= 0 && distInv > 26) {
        const invSpd =
          getConfig('huskWalkSpeed') *
          (isWarden
            ? 1.12 * diffSpec.wardenSpeedMult
            : isCrawler
              ? 1.42 * diffSpec.enemySpeedMult
              : 1.05 * diffSpec.enemySpeedMult) *
          effectiveSpeedMult;
        h.angle = Math.atan2(dyInv, dxInv);
        const hitWall = moveEnemyWithSlideHygiene(
          h,
          Math.cos(h.angle) * invSpd + sepX * 48 * effectiveSpeedMult,
          Math.sin(h.angle) * invSpd + sepY * 48 * effectiveSpeedMult,
          dt,
          room,
          activeObstacles,
          crates,
          enemySprW,
          enemySprH,
          isWarden,
        );
        h.stridePhase =
          (h.stridePhase ?? 0) +
          dt * (isCrawler ? 13 : 8.2) * effectiveSpeedMult;
        if (isCrawler && h.groanCooldown <= 0) {
          h.groanCooldown = 0.55;
          const isReactingToAlert =
            h.investigateSourceType === 'DECOY' ||
            h.investigateSourceType === 'SPRINT' ||
            h.investigateSourceType === 'LURE_PANEL';
          foleyEngine.playSpatial(
            'crawler_chitter',
            h.x,
            h.y,
            playerX,
            playerY,
            {
              maxDistance: 540,
              pitchScale: isReactingToAlert ? 1.18 : 1.05,
            },
          );
        }
        if (isRiot && distToPlayer < 520) {
          const prevStrInv = h.stridePhase ?? 0;
          if (Math.floor((prevStrInv - dt * 8.2 * effectiveSpeedMult) / Math.PI) !== Math.floor(prevStrInv / Math.PI)) {
            foleyEngine.playSpatial('riot_step', h.x, h.y, playerX, playerY, {
              gain: 0.72,
              maxDistance: 520,
            });
          }
        }
        if (hitWall && (h.acousticAlertTimer ?? 0) <= 0.25) {
          h.investigatePauseTimer = h.investigateMaxPause ?? (isWarden ? 3.5 : 2.5);
        }
      } else {
        if ((h.investigatePauseTimer ?? 0) <= 0) {
          h.investigatePauseTimer =
            h.investigateMaxPause ?? (isWarden ? 3.5 : 2.5);
          if (h.groanCooldown <= 0) {
            h.groanCooldown = 2.6;
            if (isCrawler) {
              foleyEngine.playSpatial(
                'crawler_chitter',
                h.x,
                h.y,
                playerX,
                playerY,
              );
            } else if (isWarden) {
              foleyEngine.playSpatial(
                'warden_roar',
                h.x,
                h.y,
                playerX,
                playerY,
                {maxDistance: 540},
              );
            } else {
              foleyEngine.playSpatial('husk_rasp', h.x, h.y, playerX, playerY);
            }
          }
        }
        h.investigatePauseTimer = Math.max(
          0,
          (h.investigatePauseTimer ?? 0) - dt,
        );
        h.angle += Math.sin(timeSec * 3.2 + i) * 1.45 * dt;
        if ((h.investigatePauseTimer ?? 0) <= 0) {
          h.state = isExtractionRoom ? 'CHASE' : 'PATROL';
          h.investigatePriority = 0;
          h.investigateX = undefined;
          h.investigateY = undefined;
          h.investigateSourceType = undefined;
        }
      }
      continue;
    }

    // 7. CHASE / FLANK / KITE STATE (Asymmetric per-archetype steering + AttackTokenManager gating!)
    if (h.state === 'CHASE') {
      // Blind Crawler returns to patrol if player stays silent & out of its 65px close radius (Story only)
      if (
        !isExtractionRoom &&
        isCrawler &&
        !wantsSprint &&
        quietStepActive &&
        (h.acousticAlertTimer ?? 0) <= 0 &&
        distToPlayer > 145
      ) {
        h.state = 'PATROL';
        continue;
      }

      if (!isExtractionRoom && isWarden) {
        const wardenLos = castSingleRay(
          h.x,
          h.y,
          angleToPlayer,
          distToPlayer,
          segments,
          segCount,
        );
        const hiddenInDark =
          (flashlightState === 'OFF' || flashlightState === 'EMERGENCY_RED') &&
          quietStepActive &&
          gunfireDbBoost <= 10 &&
          (wardenLos < distToPlayer - 8 || distToPlayer > 210);
        if (hiddenInDark) {
          h.loseSightTimer = (h.loseSightTimer ?? 0) + dt;
          if (h.loseSightTimer >= 2.8) {
            h.state = 'PATROL';
            h.loseSightTimer = 0;
            onPushSubtitle(
              opSpeaker,
              'Flashlight OFF & silent: the Bio Warden lost sight of me and resumed patrol!',
            );
            continue;
          }
        } else {
          h.loseSightTimer = 0;
        }
      } else if (!isExtractionRoom && !isCrawler) {
        const chaseLos = castSingleRay(
          h.x,
          h.y,
          angleToPlayer,
          distToPlayer,
          segments,
          segCount,
        );
        if (chaseLos < distToPlayer - 10) {
          h.loseSightTimer = (h.loseSightTimer ?? 0) + dt;
          if (h.loseSightTimer >= 5.5) {
            h.state = 'PATROL';
            h.loseSightTimer = 0;
            continue;
          }
        } else {
          h.loseSightTimer = 0;
        }
      } else if (isExtractionRoom) {
        h.loseSightTimer = 0;
      }

      const sepX = sepXById.get(h.id) ?? 0;
      const sepY = sepYById.get(h.id) ?? 0;

      // --- ARCHETYPE 3: ACID SPITTER (RANGED KITER: prefers 180px-280px, retreats <120px) ---
      if (isSpitter) {
        h.angle = angleToTarget;
        const los = castSingleRay(
          h.x,
          h.y,
          angleToTarget,
          distToTarget,
          segments,
          segCount,
        );
        const hasLos = los >= distToTarget - 10;

        if (
          !postCutsceneGraceActive &&
          distToTarget >= 115 &&
          distToTarget <= 420 &&
          (h.spitCooldown ?? 0) <= 0 &&
          hasLos
        ) {
          h.state = 'SPIT_WINDUP';
          h.stateTimer = 0.5;
          h.windupDuration = 0.5;
          const estFlight = clamp(
            distToTarget / diffSpec.spitterProjSpeed,
            0.28,
            0.7,
          );
          h.windupTargetX = clamp(
            tgtX + tgtVx * estFlight * 0.65,
            36,
            room.width - 36,
          );
          h.windupTargetY = clamp(
            tgtY + tgtVy * estFlight * 0.65,
            36,
            room.height - 36,
          );
          foleyEngine.playSpatial('spitter_windup', h.x, h.y, playerX, playerY, {
            occluded: !hasLos,
          });
          continue;
        }

        const spitterBaseSpd =
          getConfig('huskWalkSpeed') *
          0.92 *
          diffSpec.enemySpeedMult *
          effectiveSpeedMult;
        const dirSign = h.strafeSign ?? 1;
        const perpX = -Math.sin(angleToTarget) * dirSign;
        const perpY = Math.cos(angleToTarget) * dirSign;

        let desiredVx = 0;
        let desiredVy = 0;
        if (distToTarget < 120) {
          // Strictly retreat backward when player pushes within 120px!
          desiredVx = (-Math.cos(angleToTarget) * 0.95 + perpX * 0.32) * spitterBaseSpd * 1.1;
          desiredVy = (-Math.sin(angleToTarget) * 0.95 + perpY * 0.32) * spitterBaseSpd * 1.1;
        } else if (distToTarget < 180) {
          desiredVx = (-Math.cos(angleToTarget) * 0.45 + perpX * 0.85) * spitterBaseSpd;
          desiredVy = (-Math.sin(angleToTarget) * 0.45 + perpY * 0.85) * spitterBaseSpd;
        } else if (distToTarget <= 280 && hasLos) {
          // Hold preferred 180px-280px kiting ring & strafe laterally around cover
          desiredVx = perpX * spitterBaseSpd * 0.88;
          desiredVy = perpY * spitterBaseSpd * 0.88;
        } else {
          desiredVx = (Math.cos(angleToTarget) * 0.85 + perpX * 0.35) * spitterBaseSpd;
          desiredVy = (Math.sin(angleToTarget) * 0.85 + perpY * 0.35) * spitterBaseSpd;
        }

        desiredVx += sepX * 68 * effectiveSpeedMult;
        desiredVy += sepY * 68 * effectiveSpeedMult;
        const hitWall = moveEnemyWithSlideHygiene(
          h,
          desiredVx,
          desiredVy,
          dt,
          room,
          activeObstacles,
          crates,
          enemySprW,
          enemySprH,
          false,
        );
        if (hitWall) {
          h.strafeSign = dirSign === 1 ? -1 : 1;
        }
        h.stridePhase = (h.stridePhase ?? 0) + dt * 6.8 * effectiveSpeedMult;
        continue;
      }

      // --- MELEE ARCHETYPES (Bio-Husk, Riot Husk, Blind Crawler, Bio-Warden) ---
      const hasToken = tokenManager.canAcquire(h.id, bossBypass);
      const clearCorridorLos =
        castSingleRay(
          h.x,
          h.y,
          angleToTarget,
          distToTarget,
          segments,
          segCount,
        ) >=
        distToTarget - 10;

      const verticalApproach = Math.abs(tgtY - h.y) > Math.abs(tgtX - h.x);
      const meleeInitiateDist = verticalApproach ? 78 : 72;
      const wardenInitiateDist = verticalApproach ? 98 : 94;

      const canInitiateAttack =
        !postCutsceneGraceActive &&
        (isWarden
          ? distToTarget <= wardenInitiateDist && clearCorridorLos
          : isRiot
            ? (distToTarget <= meleeInitiateDist ||
                (distToTarget <= 175 && (h.chargeCooldown ?? 0) <= 0)) &&
              clearCorridorLos &&
              hasToken
            : distToTarget <= meleeInitiateDist && clearCorridorLos && hasToken);

      if (canInitiateAttack && tokenManager.acquire(h.id, bossBypass)) {
        h.state = 'WINDUP';
        const windDur = Math.max(
          0.24,
          (isWarden ? 0.75 : isRiot ? 0.65 : isCrawler ? 0.42 : 0.38) /
            reactionMult,
        );
        h.stateTimer = windDur;
        h.windupDuration = windDur;
        h.angle = angleToTarget;
        if (isWarden) {
          h.wardenAttackKind = h.wardenAttackKind === 'sweep' ? 'slam' : 'sweep';
        }
        if (isWarden) {
          foleyEngine.playSpatial('warden_roar', h.x, h.y, playerX, playerY, {
            maxDistance: 620,
            minGain: 0.14,
          });
          foleyEngine.playSpatial(
            'warden_collar_arc',
            h.x,
            h.y,
            playerX,
            playerY,
            {maxDistance: 560},
          );
        } else if (isRiot) {
          foleyEngine.playSpatial('riot_telegraph', h.x, h.y, playerX, playerY);
        } else if (isCrawler) {
          foleyEngine.playSpatial('crawler_pounce', h.x, h.y, playerX, playerY);
        } else {
          foleyEngine.playSpatial('husk_windup', h.x, h.y, playerX, playerY);
        }
        h.groanCooldown = Math.max(h.groanCooldown, 1.8);
        continue;
      }

      // Waiting without an Attack Token OR closing in via 8-Slot Flanking Ring + Weaving!
      const isPrimaryCommitter = directCommitIds.has(h.id) || bossBypass;
      const slotGoal = isPrimaryCommitter
        ? undefined
        : enemyAssignedSlotPos.get(h.id);
      const goalX = slotGoal ? slotGoal.x : tgtX;
      const goalY = slotGoal ? slotGoal.y : tgtY;
      const toGoalX = goalX - h.x;
      const toGoalY = goalY - h.y;
      const goalDist = Math.hypot(toGoalX, toGoalY);

      const waitingForToken = !bossBypass && !hasToken && distToTarget <= 155;
      const shouldOrbitSurround =
        !isPrimaryCommitter &&
        (!hasToken || (goalDist <= 12 && distToTarget <= 155));
      if (waitingForToken) {
        // Hold flanking slot, strafe slowly around player, & emit subtle menace/hiss cues!
        h.angle = angleToTarget;
        if (h.groanCooldown <= 0) {
          h.groanCooldown = 2.6 + Math.random() * 1.8;
          if (isCrawler) {
            foleyEngine.playSpatial(
              'crawler_chitter',
              h.x,
              h.y,
              playerX,
              playerY,
            );
          } else {
            foleyEngine.playSpatial('husk_rasp', h.x, h.y, playerX, playerY);
          }
        }
      } else {
        h.angle = angleToTarget;
      }

      const baseChaseSpd =
        getConfig('huskWalkSpeed') *
        (isWarden
          ? 1.14 * diffSpec.wardenSpeedMult
          : (isCrawler
              ? 1.42
              : isRiot
                ? 0.86
                : 1.0) * diffSpec.enemySpeedMult) *
        effectiveSpeedMult;

      let moveDirX = goalDist > 8 ? toGoalX / goalDist : 0;
      let moveDirY = goalDist > 8 ? toGoalY / goalDist : 0;
      let moveSpd = shouldOrbitSurround ? baseChaseSpd * 0.65 : baseChaseSpd;

      // Primary committers close directly on target with subtle ±18° deterministic spread
      if (isPrimaryCommitter && distToTarget > 95 && !isWarden && goalDist > 8) {
        const spread = ((Math.floor(getEnemyAiSeed(h)) % 3) - 1) * 0.31;
        if (spread !== 0) {
          const perpX = -moveDirY;
          const perpY = moveDirX;
          moveDirX += perpX * spread;
          moveDirY += perpY * spread;
          const mLen = Math.max(0.01, Math.hypot(moveDirX, moveDirY));
          moveDirX /= mLen;
          moveDirY /= mLen;
        }
      }

      // Archetype 1 (Bio-Husk): Subtle erratic lateral weaving while closing distance
      if (
        variant === 'husk' &&
        !(shouldOrbitSurround && distToTarget <= 155) &&
        distToTarget > 65
      ) {
        const idSeed = getEnemyAiSeed(h);
        const weave = Math.sin(timeSec * 3.2 + idSeed) * 0.44;
        const perpX = -moveDirY;
        const perpY = moveDirX;
        moveDirX += perpX * weave;
        moveDirY += perpY * weave;
        const mLen = Math.max(0.01, Math.hypot(moveDirX, moveDirY));
        moveDirX /= mLen;
        moveDirY /= mLen;
      }

      // Secondary surround / orbiting enemies circle actively around target
      const strafeDir: 1 | -1 = (h.strafeSign ?? 1) === -1 ? -1 : 1;
      if (shouldOrbitSurround && distToTarget <= 155) {
        const tanX = -Math.sin(angleToTarget) * strafeDir;
        const tanY = Math.cos(angleToTarget) * strafeDir;
        const radialHold = goalDist > 16 ? 0.58 : 0.08;
        moveDirX = moveDirX * radialHold + tanX * 0.82;
        moveDirY = moveDirY * radialHold + tanY * 0.82;
        const mLen = Math.max(0.01, Math.hypot(moveDirX, moveDirY));
        moveDirX /= mLen;
        moveDirY /= mLen;
      }

      // Smooth Boid Separation Steering (`minSeparation: 36px`)
      const vx = moveDirX * moveSpd + sepX * 72 * effectiveSpeedMult;
      const vy = moveDirY * moveSpd + sepY * 72 * effectiveSpeedMult;

      const prevX = h.x;
      const prevY = h.y;
      moveEnemyWithSlideHygiene(
        h,
        vx,
        vy,
        dt,
        room,
        activeObstacles,
        crates,
        enemySprW,
        enemySprH,
        isWarden,
      );
      if (shouldOrbitSurround) {
        const desiredMoveDist = Math.hypot(vx * dt, vy * dt);
        const actualDisp = Math.hypot(h.x - prevX, h.y - prevY);
        if (desiredMoveDist > 0.01 && actualDisp < 0.25 * desiredMoveDist) {
          h.strafeSign = strafeDir === 1 ? -1 : 1;
          h.flankSlotIndex =
            ((h.flankSlotIndex ?? 0) + strafeDir + FLANK_SLOT_COUNT) %
            FLANK_SLOT_COUNT;
        }
      }
      const prevStrideC = h.stridePhase ?? 0;
      const nextStrideC =
        prevStrideC +
        dt *
          (isCrawler ? 13 : shouldOrbitSurround ? 5.6 : 7.8) *
          effectiveSpeedMult;
      h.stridePhase = nextStrideC;
      if (
        isRiot &&
        distToPlayer < 540 &&
        Math.floor(prevStrideC / Math.PI) !== Math.floor(nextStrideC / Math.PI)
      ) {
        foleyEngine.playSpatial('riot_step', h.x, h.y, playerX, playerY, {
          gain: waitingForToken ? 0.65 : 0.82,
          maxDistance: 540,
        });
      }
    }

    // Final non-overlapping 3-pass prop/wall + soft player separation check
    const postDist = Math.hypot(playerX - h.x, playerY - h.y);
    if (postDist > 0 && postDist < playerRadius + huskRadius) {
      const overlap = playerRadius + huskRadius - postDist;
      const nx = (playerX - h.x) / postDist;
      const ny = (playerY - h.y) / postDist;
      const clampedEnemy = clampPosition3Pass(
        h.x - nx * overlap * 0.65,
        h.y - ny * overlap * 0.65,
        room,
        activeObstacles,
        crates,
        {
          spriteWidth: enemySprW,
          spriteHeight: enemySprH,
          allowDoorwayAlcoves: isWarden,
        },
      );
      h.x = clampedEnemy.x;
      h.y = clampedEnemy.y;
    }
  }

  // Soft post-step Boid Separation enforcement clamped through 3-pass prop/wall solver
  for (let i = 0; i < activeEnemies.length; i++) {
    const a = activeEnemies[i];
    if (a.state === 'PLAYING_DEAD' || isVatsTestDummy(a)) continue;
    for (let j = i + 1; j < activeEnemies.length; j++) {
      const b = activeEnemies[j];
      if (b.state === 'PLAYING_DEAD' || isVatsTestDummy(b)) continue;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dist = Math.hypot(dx, dy);
      if (dist < BOID_MIN_SEPARATION_PX && dist > 0.01) {
        const push = (BOID_MIN_SEPARATION_PX - dist) * 0.25;
        const nx = dx / dist;
        const ny = dy / dist;
        const ca = clampPosition3Pass(
          a.x + nx * push,
          a.y + ny * push,
          room,
          activeObstacles,
          crates,
          {
            spriteWidth: 36,
            spriteHeight: 68,
            allowDoorwayAlcoves: a.variant === 'bio_warden',
          },
        );
        const cb = clampPosition3Pass(
          b.x - nx * push,
          b.y - ny * push,
          room,
          activeObstacles,
          crates,
          {
            spriteWidth: 36,
            spriteHeight: 68,
            allowDoorwayAlcoves: b.variant === 'bio_warden',
          },
        );
        a.x = ca.x;
        a.y = ca.y;
        b.x = cb.x;
        b.y = cb.y;
      }
    }
  }
}
