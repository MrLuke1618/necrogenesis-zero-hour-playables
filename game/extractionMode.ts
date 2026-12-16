import {clampPosition3Pass} from './collisionSolver';
import {
  ARENA_01,
  ARENA_02,
  ARENA_03,
  EXTRACTION_ARENAS,
  EXTRACTION_ARENA_BLUEPRINTS,
  EXTRACTION_ARENA_ORDER,
  ExtractionArenaBlueprint,
  ExtractionHazardBlueprint,
  ExtractionHazardKind,
  ExtractionSecurityRelayBlueprint,
  ExtractionSpawnGate,
  ExtractionTimePylonBlueprint,
  ExtractionZoneBlueprint,
  RoomDef,
  buildIsolatedExtractionRoomDef,
  getExtractionArenaBlueprint,
  resolveExtractionArenaId,
} from './extractionArenas';
import {computeEnemyMaxHp} from './enemyStats';
import {makeSectorEnemy} from './rooms';
import {
  BioHuskEntity,
  BreakableCrate,
  DifficultyId,
  EnemyVariantId,
  EquippedWeapon,
  ExtractionArenaId,
  ItemId,
  OperativeId,
  RectObstacle,
  RoomDefinition,
  RoomLurePanel,
  WeaponItemId,
} from './types';

export {
  ARENA_01,
  ARENA_02,
  ARENA_03,
  EXTRACTION_ARENAS,
  EXTRACTION_ARENA_BLUEPRINTS,
  EXTRACTION_ARENA_ORDER,
  buildIsolatedExtractionRoomDef,
  getExtractionArenaBlueprint,
  resolveExtractionArenaId,
};

export type {
  ExtractionArenaBlueprint,
  ExtractionHazardBlueprint,
  ExtractionHazardKind,
  ExtractionSecurityRelayBlueprint,
  ExtractionSpawnGate,
  ExtractionTimePylonBlueprint,
  ExtractionZoneBlueprint,
  RoomDef,
};

export const CONCURRENT_ACTIVE_CAP_BY_DIFFICULTY: Readonly<
  Record<DifficultyId, number>
> = Object.freeze({
  standard: 6,
  hardcore: 7,
  nightmare: 8,
});

export const EXTRACTION_TRICKLE_COOLDOWN_SEC = 1.4;
export const EXTRACTION_TRICKLE_PULSE_COUNT = 2;
export const EXTRACTION_WAVE_CLEAR_BONUS_SEC = 5;

export interface ExtractionDifficultyTuning {
  concurrentCap: number;
  startClockSec: number;
  scoreMultiplier: number;
  trickleCooldownSec: number;
  pulseCount: number;
  waveClearBonusSec: number;
}

export const EXTRACTION_DIFFICULTY_TUNING: Readonly<
  Record<DifficultyId, ExtractionDifficultyTuning>
> = Object.freeze({
  standard: Object.freeze({
    concurrentCap: 6,
    startClockSec: 150,
    scoreMultiplier: 1.0,
    trickleCooldownSec: EXTRACTION_TRICKLE_COOLDOWN_SEC,
    pulseCount: EXTRACTION_TRICKLE_PULSE_COUNT,
    waveClearBonusSec: EXTRACTION_WAVE_CLEAR_BONUS_SEC,
  }),
  hardcore: Object.freeze({
    concurrentCap: 7,
    startClockSec: 120,
    scoreMultiplier: 1.5,
    trickleCooldownSec: EXTRACTION_TRICKLE_COOLDOWN_SEC,
    pulseCount: EXTRACTION_TRICKLE_PULSE_COUNT,
    waveClearBonusSec: EXTRACTION_WAVE_CLEAR_BONUS_SEC,
  }),
  nightmare: Object.freeze({
    concurrentCap: 8,
    startClockSec: 105,
    scoreMultiplier: 2.0,
    trickleCooldownSec: EXTRACTION_TRICKLE_COOLDOWN_SEC,
    pulseCount: EXTRACTION_TRICKLE_PULSE_COUNT,
    waveClearBonusSec: EXTRACTION_WAVE_CLEAR_BONUS_SEC,
  }),
});

export function getWaveClearBonusSec(
  _wave?: number,
  difficulty: DifficultyId = 'standard',
): number {
  return (
    EXTRACTION_DIFFICULTY_TUNING[difficulty]?.waveClearBonusSec ??
    EXTRACTION_WAVE_CLEAR_BONUS_SEC
  );
}

export interface ExtractionSecurityRelay {
  id: string;
  label: string;
  x: number;
  y: number;
  radius: number;
  progress: number;
  synced: boolean;
}

export type ExtractionWaveObjective =
  | {
      wave: 1;
      title: 'CONTAINMENT SWEEP';
      detail: 'Neutralize all initial breach specimens';
      kind: 'containment';
      current: number;
      target: number;
      completed: boolean;
    }
  | {
      wave: 2;
      title: 'TELEMETRY UPLINK';
      detail: 'Upload 2 Security Relay Beacons while holding off reinforcements';
      kind: 'uplink';
      current: number;
      target: 2;
      completed: boolean;
    }
  | {
      wave: number;
      title: 'ALPHA NEUTRALIZATION & EXTRACTION';
      detail: 'Defeat the armored Bio-Warden Boss and reach the Extraction Lift zone';
      kind: 'alpha_evac';
      bossDefeated: boolean;
      completed: boolean;
    };

export type ExtractionEnemyArchetype =
  | 'husk'
  | 'blind_crawler'
  | 'acid_spitter'
  | 'armored_riot_husk'
  | 'bio_warden';

export interface ExtractionSpawnSpec {
  id: string;
  variant: ExtractionEnemyArchetype;
  gateIndex: number;
  x: number;
  y: number;
  extWardenBoss?: boolean;
  wave: number;
  otScale?: number;
}

export interface ExtractionTimePylonSpec {
  id: string;
  x: number;
  y: number;
  bonusSec: 15 | 30;
}

export interface ExtractionTimePylonState {
  id: string;
  roomId: ExtractionArenaId;
  x: number;
  y: number;
  bonusSec: 15 | 30;
  collected: boolean;
}

export type LegacyExtractionHazardKind =
  | 'pa_buzzer'
  | 'power_junction'
  | 'cryo_vent';

export interface ExtractionHazardNode {
  id: string;
  roomId: ExtractionArenaId;
  kind: ExtractionHazardKind | LegacyExtractionHazardKind;
  hazardKind: ExtractionHazardKind;
  x: number;
  y: number;
  radius: number;
  label: string;
  cooldown: number;
  maxCooldown: number;
  activeTimer: number;
  maxActiveTimer: number;
  pulseTickAccum: number;
  wedgeAngle?: number;
  killsThisTrigger: number;
  multiKillFreezeAwarded: boolean;
}

export interface ExtractionFlareState {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  progressSec: number;
  requiredSec: number;
  waveMilestone: 5 | 10;
}

export type ExtractionDropPodChoiceId =
  | 'heavy_weapon'
  | 'rig_mod'
  | 'med_craft_pack';

export interface ExtractionArenaSpec {
  id: ExtractionArenaId;
  codeAlias: 'ARENA_01' | 'ARENA_02' | 'ARENA_03';
  number: 1 | 2 | 3;
  code: string;
  name: string;
  subtitle: string;
  floorLabel: string;
  hazardName: string;
  hazardSummary: string;
  sRankTargetScore: number;
  accentColor: string;
  width: 1600;
  height: 1200;
  spawnX: number;
  spawnY: number;
  supplyDropX: number;
  supplyDropY: number;
  flareX: number;
  flareY: number;
  playerSpawn: {x: number; y: number};
  dropPodLanding: {x: number; y: number};
  extractionZone: ExtractionZoneBlueprint;
  pylons: ExtractionTimePylonSpec[];
  spawnGates: ExtractionSpawnGate[];
  interactiveHazards: ExtractionHazardBlueprint[];
  securityRelays: ExtractionSecurityRelayBlueprint[];
  walls: RectObstacle[];
  coverObstacles: RectObstacle[];
  waterZones: RectObstacle[];
  features: string[];
}

export function getExtractionStartClock(difficulty: DifficultyId): number {
  if (difficulty === 'nightmare') return 105;
  if (difficulty === 'hardcore') return 120;
  return 150;
}

export function getExtractionDifficultyMultiplier(
  difficulty: DifficultyId,
): number {
  if (difficulty === 'nightmare') return 2.0;
  if (difficulty === 'hardcore') return 1.5;
  return 1.0;
}

export function getComboMultiplierFromSteps(
  steps: number,
): 1 | 2 | 3 | 4 | 8 {
  if (steps <= 1) return 1;
  if (steps === 2) return 2;
  if (steps === 3) return 3;
  if (steps <= 5) return 4;
  return 8;
}

function specFromBlueprint(bp: ExtractionArenaBlueprint): ExtractionArenaSpec {
  return {
    id: bp.id,
    codeAlias: bp.codeAlias,
    number: bp.number,
    code: bp.code,
    name: bp.name,
    subtitle: bp.subtitle,
    floorLabel: bp.floorLabel,
    hazardName: bp.hazardName,
    hazardSummary: bp.hazardSummary,
    sRankTargetScore: bp.sRankTargetScore,
    accentColor: bp.accentColor,
    width: bp.width,
    height: bp.height,
    spawnX: bp.playerSpawn.x,
    spawnY: bp.playerSpawn.y,
    supplyDropX: bp.dropPodLanding.x,
    supplyDropY: bp.dropPodLanding.y,
    flareX: bp.extractionZone.x,
    flareY: bp.extractionZone.y,
    playerSpawn: {...bp.playerSpawn},
    dropPodLanding: {...bp.dropPodLanding},
    extractionZone: {...bp.extractionZone},
    pylons: bp.timePylons.map((p) => ({...p})),
    spawnGates: bp.spawnGates.map((g) => ({...g})),
    interactiveHazards: bp.interactiveHazards.map((h) => ({...h})),
    securityRelays: bp.securityRelays.map((r) => ({...r})),
    walls: bp.walls.map((w) => ({...w})),
    coverObstacles: bp.coverObstacles.map((c) => ({...c})),
    waterZones: bp.waterZones.map((wz) => ({...wz})),
    features: [...bp.features],
  };
}

export const EXTRACTION_ARENA_SPECS: Record<
  ExtractionArenaId,
  ExtractionArenaSpec
> = {
  ext_atrium: specFromBlueprint(EXTRACTION_ARENAS.ext_atrium),
  ext_flooded: specFromBlueprint(EXTRACTION_ARENAS.ext_flooded),
  ext_reactor: specFromBlueprint(EXTRACTION_ARENAS.ext_reactor),
};

export const EXTRACTION_ARENA_ROOMS: Record<ExtractionArenaId, RoomDefinition> =
  {
    ext_atrium: buildIsolatedExtractionRoomDef('ext_atrium'),
    ext_flooded: buildIsolatedExtractionRoomDef('ext_flooded'),
    ext_reactor: buildIsolatedExtractionRoomDef('ext_reactor'),
  };

export function getExtractionArenaSpec(
  rawId?: string | null,
): ExtractionArenaSpec {
  return EXTRACTION_ARENA_SPECS[resolveExtractionArenaId(rawId)];
}

export function getExtractionArenaRoom(
  rawId?: string | null,
): RoomDefinition {
  return buildIsolatedExtractionRoomDef(rawId);
}

export function createExtractionLurePanels(): RoomLurePanel[] {
  return [];
}

export function createExtractionHazards(
  arenaId: string,
  crates: BreakableCrate[] = [],
): ExtractionHazardNode[] {
  const resolvedId = resolveExtractionArenaId(arenaId);
  const bp = getExtractionArenaBlueprint(resolvedId);
  const room = buildIsolatedExtractionRoomDef(resolvedId);

  return bp.interactiveHazards.map((hz) => {
    const safePt = clampPosition3Pass(hz.x, hz.y, room, room.obstacles, crates, {
      spriteWidth: 32,
      spriteHeight: 32,
      allowDoorwayAlcoves: false,
    });
    const maxActiveTimer =
      hz.hazardKind === 'shock_conduit'
        ? 4.5
        : hz.hazardKind === 'cryo_canister'
          ? 3.5
          : 0.65;
    return {
      id: hz.id,
      roomId: resolvedId,
      kind: hz.hazardKind,
      hazardKind: hz.hazardKind,
      x: safePt.x,
      y: safePt.y,
      radius: hz.radius,
      label: hz.label,
      cooldown: 0,
      maxCooldown: 25,
      activeTimer: 0,
      maxActiveTimer,
      pulseTickAccum: 0,
      wedgeAngle: hz.wedgeAngle,
      killsThisTrigger: 0,
      multiKillFreezeAwarded: false,
    };
  });
}

export function createExtractionArenaCrates(
  arenaId: string,
  operativeId: OperativeId,
): BreakableCrate[] {
  const resolvedId = resolveExtractionArenaId(arenaId);
  const isElena = operativeId === 'elena';

  const positions: Record<
    ExtractionArenaId,
    {nw: {x: number; y: number}; se: {x: number; y: number}}
  > = {
    ext_atrium: {
      nw: {x: 195, y: 480},
      se: {x: 1347, y: 662},
    },
    ext_flooded: {
      nw: {x: 210, y: 571},
      se: {x: 1332, y: 571},
    },
    ext_reactor: {
      nw: {x: 350, y: 571},
      se: {x: 1192, y: 571},
    },
  };
  const pos = positions[resolvedId];

  return [
    {
      id: `ext_crate_${resolvedId}_w`,
      roomId: resolvedId,
      x: pos.nw.x,
      y: pos.nw.y,
      w: 58,
      h: 58,
      hp: 20,
      broken: false,
      dropItemId: isElena ? 'ammo_38' : 'ammo_9mm',
      dropQuantity: isElena ? 10 : 12,
      isBossEmergencyCrate: true,
    },
    {
      id: `ext_crate_${resolvedId}_e`,
      roomId: resolvedId,
      x: pos.se.x,
      y: pos.se.y,
      w: 58,
      h: 58,
      hp: 20,
      broken: false,
      dropItemId: 'green_herb',
      dropQuantity: 1,
      isBossEmergencyCrate: true,
    },
  ];
}

export interface ExtractionSupplyDrop {
  active: boolean;
  x: number;
  y: number;
  waveCleared: number;
  collected: boolean;
  impactTimer: number;
}

export interface ExtractionRuntimeState {
  arenaId: ExtractionArenaId;
  difficulty: DifficultyId;
  wave: number;
  phase: 'WAVE_ACTIVE' | 'BREATHER' | 'WAVE10_CHOICE' | 'ENDED';
  breatherTimer: number;
  clockSeconds: number;
  score: number;
  streak: number;
  streakDecayTimer: number;
  maxStreak: number;
  comboCount: number;
  comboSteps: number;
  comboMultiplier: 1 | 2 | 3 | 4 | 8;
  comboTimer: number;
  comboFreezeTimer: number;
  multiplier: number;
  timePylons: ExtractionTimePylonState[];
  hazards: ExtractionHazardNode[];
  interactiveHazards: ExtractionHazardNode[];
  spawnGates: ExtractionSpawnGate[];
  walls: RectObstacle[];
  coverObstacles: RectObstacle[];
  waterZones: RectObstacle[];
  extractionZone: ExtractionZoneBlueprint;
  dropPodLanding: {x: number; y: number};
  playerSpawn: {x: number; y: number};
  hazardCooldown: number;
  beaconActive: boolean;
  flare: ExtractionFlareState;
  activeLureLockTimer: number;
  reloadSpeedBonus: number;
  batonCooldownHalved: boolean;
  utilityCapacityBonus: number;
  riskBonusUnlocked: boolean;
  sRankTargetScore: number;
  shotsFired: number;
  shotsHit: number;
  killsTotal: number;
  waveTotalEnemies: number;
  supplyDrop: ExtractionSupplyDrop;
  lastAwardedWeaponWave: number;
  endlessOvertime: boolean;
  pendingSpawnSpecs: ExtractionSpawnSpec[];
  waveTotalSpawns: number;
  waveEliminated: number;
  trickleCooldownSec: number;
  securityRelays: ExtractionSecurityRelay[];
  waveObjective: ExtractionWaveObjective;
}

export type ExtractionState = ExtractionRuntimeState;

export function createInitialExtractionState(
  arenaId: string,
  difficulty: DifficultyId = 'standard',
): ExtractionRuntimeState {
  const resolvedId = resolveExtractionArenaId(arenaId);
  const bp = getExtractionArenaBlueprint(resolvedId);
  const room = buildIsolatedExtractionRoomDef(resolvedId);
  const crates = createExtractionArenaCrates(resolvedId, 'vance');
  const initialClock = getExtractionStartClock(difficulty);
  const diffMult = getExtractionDifficultyMultiplier(difficulty);
  const wave1Plan = buildExtractionWavePlan(1, difficulty, resolvedId, crates);

  const validatedPylons: ExtractionTimePylonState[] = bp.timePylons.map((p) => {
    const safePt = clampPosition3Pass(p.x, p.y, room, room.obstacles, crates, {
      spriteWidth: 32,
      spriteHeight: 32,
      allowDoorwayAlcoves: false,
    });
    return {
      id: p.id,
      roomId: resolvedId,
      x: safePt.x,
      y: safePt.y,
      bonusSec: p.bonusSec,
      collected: false,
    };
  });

  const hazards = createExtractionHazards(resolvedId, crates);

  const flareSafe = clampPosition3Pass(
    bp.extractionZone.x,
    bp.extractionZone.y,
    room,
    room.obstacles,
    crates,
    {
      spriteWidth: 40,
      spriteHeight: 40,
      allowDoorwayAlcoves: false,
    },
  );

  const dropPodSafe = clampPosition3Pass(
    bp.dropPodLanding.x,
    bp.dropPodLanding.y,
    room,
    room.obstacles,
    crates,
    {
      spriteWidth: 44,
      spriteHeight: 44,
      allowDoorwayAlcoves: false,
    },
  );

  const playerSpawnSafe = clampPosition3Pass(
    bp.playerSpawn.x,
    bp.playerSpawn.y,
    room,
    room.obstacles,
    crates,
    {
      spriteWidth: 36,
      spriteHeight: 68,
      allowDoorwayAlcoves: false,
    },
  );

  return {
    arenaId: resolvedId,
    difficulty,
    wave: 1,
    phase: 'WAVE_ACTIVE',
    breatherTimer: 0,
    clockSeconds: initialClock,
    score: 0,
    streak: 0,
    streakDecayTimer: 0,
    maxStreak: 0,
    comboCount: 0,
    comboSteps: 0,
    comboMultiplier: 1,
    comboTimer: 0,
    comboFreezeTimer: 0,
    multiplier: diffMult,
    timePylons: validatedPylons,
    hazards,
    interactiveHazards: hazards,
    spawnGates: bp.spawnGates.map((g) => ({...g})),
    walls: bp.walls.map((w) => ({...w})),
    coverObstacles: bp.coverObstacles.map((c) => ({...c})),
    waterZones: bp.waterZones.map((wz) => ({...wz})),
    extractionZone: {
      x: flareSafe.x,
      y: flareSafe.y,
      radius: bp.extractionZone.radius,
      label: bp.extractionZone.label,
    },
    dropPodLanding: {x: dropPodSafe.x, y: dropPodSafe.y},
    playerSpawn: {x: playerSpawnSafe.x, y: playerSpawnSafe.y},
    hazardCooldown: 0,
    beaconActive: false,
    flare: {
      active: false,
      x: flareSafe.x,
      y: flareSafe.y,
      radius: bp.extractionZone.radius,
      progressSec: 0,
      requiredSec: 3.0,
      waveMilestone: 5,
    },
    activeLureLockTimer: 0,
    reloadSpeedBonus: 0,
    batonCooldownHalved: false,
    utilityCapacityBonus: 0,
    riskBonusUnlocked: false,
    sRankTargetScore: bp.sRankTargetScore,
    shotsFired: 0,
    shotsHit: 0,
    killsTotal: 0,
    waveTotalEnemies: wave1Plan.totalCount,
    supplyDrop: {
      active: false,
      x: dropPodSafe.x,
      y: dropPodSafe.y,
      waveCleared: 0,
      collected: false,
      impactTimer: 0,
    },
    lastAwardedWeaponWave: 0,
    endlessOvertime: false,
    pendingSpawnSpecs: wave1Plan.pendingBatch,
    waveTotalSpawns: wave1Plan.totalCount,
    waveEliminated: 0,
    trickleCooldownSec:
      EXTRACTION_DIFFICULTY_TUNING[difficulty]?.trickleCooldownSec ??
      EXTRACTION_TRICKLE_COOLDOWN_SEC,
    securityRelays: wave1Plan.securityRelays,
    waveObjective: wave1Plan.waveObjective,
  };
}

export function getExtractionArenaSpawnPoints(
  arenaId: string,
  crates: BreakableCrate[] = [],
): {x: number; y: number}[] {
  const resolvedId = resolveExtractionArenaId(arenaId);
  const bp = getExtractionArenaBlueprint(resolvedId);
  const room = buildIsolatedExtractionRoomDef(resolvedId);

  return bp.spawnGates.map((gate) =>
    clampPosition3Pass(gate.x, gate.y, room, room.obstacles, crates, {
      spriteWidth: 44,
      spriteHeight: 84,
      allowDoorwayAlcoves: false,
    }),
  );
}

export interface ExtractionWavePlan {
  initialBatch: ExtractionSpawnSpec[];
  pendingBatch: ExtractionSpawnSpec[];
  totalCount: number;
  securityRelays: ExtractionSecurityRelay[];
  waveObjective: ExtractionWaveObjective;
  spawnApexBoss: boolean;
  spawnWardenBoss: boolean;
}

let extractionSpawnUid = 1;
let wave2TrickleGateCursor = 0;

function createValidatedSecurityRelays(
  arenaId: ExtractionArenaId,
  crates: BreakableCrate[] = [],
): ExtractionSecurityRelay[] {
  const bp = getExtractionArenaBlueprint(arenaId);
  const room = buildIsolatedExtractionRoomDef(arenaId);
  return bp.securityRelays.map((r) => {
    const safePt = clampPosition3Pass(r.x, r.y, room, room.obstacles, crates, {
      spriteWidth: 40,
      spriteHeight: 40,
      allowDoorwayAlcoves: false,
    });
    return {
      id: r.id,
      label: r.label,
      x: safePt.x,
      y: safePt.y,
      radius: r.radius,
      progress: 0,
      synced: false,
    };
  });
}

export function buildExtractionWavePlan(
  wave: number,
  difficulty: DifficultyId,
  arenaId: string,
  crates: BreakableCrate[] = [],
): ExtractionWavePlan {
  const resolvedId = resolveExtractionArenaId(arenaId);
  const room = buildIsolatedExtractionRoomDef(resolvedId);
  const spawns = getExtractionArenaSpawnPoints(resolvedId, crates);
  const concurrentCap = CONCURRENT_ACTIVE_CAP_BY_DIFFICULTY[difficulty] ?? 6;

  let husksCount = 4;
  let crawlersCount = 2;
  let spittersCount = 1;
  let riotsCount = 0;
  let spawnWardenBoss = false;
  let spawnApexBoss = false;

  if (wave === 1) {
    husksCount = difficulty === 'standard' ? 4 : 5;
    crawlersCount = 2;
    spittersCount = difficulty === 'nightmare' ? 3 : 1;
    riotsCount = difficulty === 'standard' ? 0 : 1;
  } else if (wave === 2) {
    husksCount = difficulty === 'standard' ? 4 : 5;
    crawlersCount = 3;
    spittersCount = 2;
    riotsCount = difficulty === 'standard' ? 1 : 2;
  } else if (wave >= 3 && wave % 2 === 1) {
    spawnWardenBoss = true;
    husksCount = 4;
    crawlersCount = 2;
    spittersCount = difficulty === 'standard' ? 1 : 2;
    riotsCount = difficulty === 'nightmare' ? 2 : 1;
  } else {
    if (wave === 10 || (wave > 10 && wave % 10 === 0)) {
      spawnApexBoss = true;
      spawnWardenBoss = true;
    }
    const diffAddOffset =
      difficulty === 'standard' ? 1 : difficulty === 'hardcore' ? 2 : 3;
    const extraAdds = Math.max(0, Math.floor((wave - 4) / 2)) + diffAddOffset;
    const totalAdds = Math.min(16, 11 + extraAdds);
    riotsCount = Math.min(
      4,
      2 + (difficulty !== 'standard' ? 1 : 0) + (wave >= 8 ? 1 : 0),
    );
    spittersCount = Math.min(
      4,
      2 +
        (wave >= 6 ? 1 : 0) +
        (difficulty === 'nightmare' && wave >= 8 ? 1 : 0),
    );
    crawlersCount = Math.min(4, 2 + (wave >= 6 ? 1 : 0));
    husksCount = Math.max(
      2,
      totalAdds - riotsCount - spittersCount - crawlersCount,
    );
  }

  const allSpecs: ExtractionSpawnSpec[] = [];
  let spawnIdx = 0;
  const otScale = wave > 10 ? 1 + (wave - 10) * 0.08 : undefined;

  const pushSpec = (
    variant: ExtractionEnemyArchetype,
    extWardenBoss = false,
  ) => {
    const gateIndex = spawnIdx % Math.max(1, spawns.length);
    const gate = spawns[gateIndex] ?? {x: 800, y: 92};
    const lap = Math.floor(spawnIdx / Math.max(1, spawns.length));
    const jitterAngle = lap * 1.57 + spawnIdx * 0.45;
    const jitterRadius = lap === 0 ? 0 : Math.min(22, 10 + lap * 4);
    const pt =
      jitterRadius > 0
        ? clampPosition3Pass(
            gate.x + Math.cos(jitterAngle) * jitterRadius,
            gate.y + Math.sin(jitterAngle) * jitterRadius,
            room,
            room.obstacles,
            crates,
            {
              spriteWidth: variant === 'bio_warden' ? 44 : 38,
              spriteHeight: variant === 'bio_warden' ? 84 : 70,
              allowDoorwayAlcoves: false,
            },
          )
        : gate;
    spawnIdx += 1;
    extractionSpawnUid += 1;
    allSpecs.push({
      id: `ext_w${wave}_${variant}_${spawnIdx}_${extractionSpawnUid}`,
      variant,
      gateIndex,
      x: pt.x,
      y: pt.y,
      extWardenBoss,
      wave,
      otScale,
    });
  };

  if (spawnWardenBoss) {
    pushSpec('bio_warden', true);
  }

  const maxTier = Math.max(
    husksCount,
    crawlersCount,
    spittersCount,
    riotsCount,
  );
  for (let i = 0; i < maxTier; i++) {
    if (i < husksCount) pushSpec('husk');
    if (i < crawlersCount) pushSpec('blind_crawler');
    if (i < spittersCount) pushSpec('acid_spitter');
    if (i < riotsCount) pushSpec('armored_riot_husk');
  }

  const initialCapTarget =
    wave <= 2
      ? Math.min(concurrentCap, difficulty === 'standard' ? 4 : 5)
      : Math.min(concurrentCap, difficulty === 'standard' ? 5 : 6);

  const initialCount = Math.min(concurrentCap, initialCapTarget, allSpecs.length);
  const initialBatch = allSpecs.slice(0, initialCount);
  const pendingBatch = allSpecs.slice(initialCount);
  const totalCount = allSpecs.length;

  const securityRelays =
    wave === 2 ? createValidatedSecurityRelays(resolvedId, crates) : [];

  const waveObjective: ExtractionWaveObjective =
    wave === 1
      ? {
          wave: 1,
          title: 'CONTAINMENT SWEEP',
          detail: 'Neutralize all initial breach specimens',
          kind: 'containment',
          current: 0,
          target: totalCount,
          completed: false,
        }
      : wave === 2
        ? {
            wave: 2,
            title: 'TELEMETRY UPLINK',
            detail:
              'Upload 2 Security Relay Beacons while holding off reinforcements',
            kind: 'uplink',
            current: 0,
            target: 2,
            completed: false,
          }
        : {
            wave,
            title: 'ALPHA NEUTRALIZATION & EXTRACTION',
            detail:
              'Defeat the armored Bio-Warden Boss and reach the Extraction Lift zone',
            kind: 'alpha_evac',
            bossDefeated: false,
            completed: false,
          };

  return {
    initialBatch,
    pendingBatch,
    totalCount,
    securityRelays,
    waveObjective,
    spawnApexBoss,
    spawnWardenBoss,
  };
}

export function materializeExtractionSpawnSpec(
  spec: ExtractionSpawnSpec,
  arenaId: string,
  difficulty: DifficultyId,
): BioHuskEntity {
  const resolvedId = resolveExtractionArenaId(arenaId);
  const bp = getExtractionArenaBlueprint(resolvedId);
  const e = makeSectorEnemy({
    id: spec.id,
    roomId: resolvedId,
    x: spec.x,
    y: spec.y,
    ax: spec.x,
    ay: spec.y,
    bx: bp.playerSpawn.x,
    by: bp.playerSpawn.y,
    variant: spec.variant,
    difficulty,
  });
  e.state = 'CHASE';
  const baseMaxHp = computeEnemyMaxHp(spec.variant, difficulty);
  e.maxHp = baseMaxHp;
  e.hp = baseMaxHp;
  if (spec.extWardenBoss) {
    e.extWardenBoss = true;
    e.maxHp = Math.round(e.maxHp * 1.15);
    e.hp = e.maxHp;
  } else if (spec.otScale && spec.otScale > 1) {
    e.maxHp = Math.round(e.maxHp * spec.otScale);
    e.hp = e.maxHp;
  }
  return e;
}

const TRICKLE_BATCH_SCRATCH: ExtractionSpawnSpec[] = [];

export function popExtractionTrickleBatch(
  ext: Pick<
    ExtractionRuntimeState,
    | 'pendingSpawnSpecs'
    | 'wave'
    | 'arenaId'
    | 'waveObjective'
    | 'spawnGates'
    | 'trickleCooldownSec'
  >,
  aliveCount: number,
  difficulty: DifficultyId,
  outBatch: ExtractionSpawnSpec[] = TRICKLE_BATCH_SCRATCH,
): ExtractionSpawnSpec[] {
  outBatch.length = 0;
  const tuning = EXTRACTION_DIFFICULTY_TUNING[difficulty];
  const concurrentCap =
    CONCURRENT_ACTIVE_CAP_BY_DIFFICULTY[difficulty] ??
    tuning?.concurrentCap ??
    6;
  const availableSlots = Math.max(0, concurrentCap - Math.max(0, aliveCount));
  if (availableSlots <= 0) return outBatch;

  const desiredPulse = tuning?.pulseCount ?? EXTRACTION_TRICKLE_PULSE_COUNT;
  const targetCount = Math.min(availableSlots, desiredPulse);

  const popCount = Math.min(targetCount, ext.pendingSpawnSpecs.length);
  for (let i = 0; i < popCount; i++) {
    const nextSpec = ext.pendingSpawnSpecs.shift();
    if (nextSpec) {
      outBatch.push(nextSpec);
    }
  }

  // Wave 2 continuous reinforcement pulses from the 4 validated spawnGates
  // until both Security Relay Beacons hit 100% sync (strictly capped by concurrentCap)
  if (
    outBatch.length < targetCount &&
    ext.waveObjective.kind === 'uplink' &&
    !ext.waveObjective.completed
  ) {
    const bp = getExtractionArenaBlueprint(ext.arenaId);
    const gates = ext.spawnGates.length > 0 ? ext.spawnGates : bp.spawnGates;
    const uplinkVariants: readonly ExtractionEnemyArchetype[] = [
      'husk',
      'blind_crawler',
      'acid_spitter',
      'armored_riot_husk',
    ];
    while (outBatch.length < targetCount && gates.length > 0) {
      const gateIdx = wave2TrickleGateCursor % gates.length;
      const gate = gates[gateIdx];
      const variant =
        uplinkVariants[wave2TrickleGateCursor % uplinkVariants.length];
      wave2TrickleGateCursor += 1;
      extractionSpawnUid += 1;
      outBatch.push({
        id: `ext_w${ext.wave}_uplink_${variant}_${extractionSpawnUid}`,
        variant,
        gateIndex: gateIdx,
        x: gate.x,
        y: gate.y,
        wave: ext.wave,
      });
    }
  }

  if (outBatch.length > 0) {
    ext.trickleCooldownSec =
      tuning?.trickleCooldownSec ?? EXTRACTION_TRICKLE_COOLDOWN_SEC;
  }

  return outBatch;
}

export interface UniversalEnemyLootDrop {
  itemId: ItemId;
  quantity: number;
  category: 'ammo' | 'heal' | 'crafting';
}

function resolveMatchedAmmoDrop(
  equippedWeaponId: EquippedWeapon,
  operativeId: OperativeId,
  isExtraction: boolean,
): {itemId: ItemId; quantity: number} {
  switch (equippedWeaponId) {
    case 'revolver_38':
      return {itemId: 'ammo_38', quantity: isExtraction ? 8 : 5};
    case 'pistol_9mm':
      return {itemId: 'ammo_9mm', quantity: isExtraction ? 10 : 8};
    case 'shotgun_riot':
      return {itemId: 'ammo_shotgun', quantity: isExtraction ? 5 : 4};
    case 'cryo_rifle':
    case 'cryo_heavy_rig':
      return {itemId: 'ammo_cryo_cell', quantity: isExtraction ? 4 : 3};
    case 'smg_compact':
      return {itemId: 'ammo_smg', quantity: isExtraction ? 18 : 13};
    case 'magnum_44':
      return {itemId: 'ammo_magnum', quantity: isExtraction ? 4 : 3};
    case 'grenade_launcher':
      return {itemId: 'ammo_acid_rounds', quantity: isExtraction ? 3 : 2};
    default:
      return operativeId === 'elena'
        ? {itemId: 'ammo_38', quantity: isExtraction ? 8 : 5}
        : {itemId: 'ammo_9mm', quantity: isExtraction ? 10 : 8};
  }
}

export function rollUniversalEnemyLootDrop(
  enemy: Pick<BioHuskEntity, 'variant'> | EnemyVariantId,
  reserveRatio: number,
  equippedWeaponId: EquippedWeapon,
  operativeId: OperativeId,
  isExtraction = false,
): UniversalEnemyLootDrop | null {
  const variant: EnemyVariantId =
    typeof enemy === 'string' ? enemy : (enemy.variant ?? 'husk');
  const isStrongTarget =
    variant === 'armored_riot_husk' ||
    variant === 'acid_spitter' ||
    variant === 'bio_warden' ||
    variant === 'boss_goliath' ||
    variant === 'boss_hydra' ||
    variant === 'boss_apex_warden';

  const safeRatio = Number.isFinite(reserveRatio)
    ? Math.max(0, reserveRatio)
    : 1;
  const roll = Math.random();

  // Low-reserve safety net (< 35% active firearm reserve -> >= 78% ammo drop!)
  if (safeRatio < 0.35) {
    const ammoThreshold = isStrongTarget || isExtraction ? 0.82 : 0.78;
    if (roll < ammoThreshold) {
      const ammo = resolveMatchedAmmoDrop(
        equippedWeaponId,
        operativeId,
        isExtraction,
      );
      return {
        itemId: ammo.itemId,
        quantity: ammo.quantity,
        category: 'ammo',
      };
    }
    if (roll < ammoThreshold + 0.1) {
      const healItem: ItemId =
        isStrongTarget && Math.random() < 0.4
          ? 'enhanced_biogel'
          : 'green_herb';
      return {itemId: healItem, quantity: 1, category: 'heal'};
    }
    if (isStrongTarget || isExtraction) {
      const craftItem: ItemId =
        variant === 'acid_spitter'
          ? 'chem_fluid'
          : variant === 'armored_riot_husk'
            ? 'scrap_metal'
            : Math.random() < 0.5
              ? 'scrap_metal'
              : 'chem_fluid';
      return {itemId: craftItem, quantity: 1, category: 'crafting'};
    }
    return null;
  }

  // Standard reserve (>= 35%): ~38% ammo / ~18% Bio-Stim / crafting drops
  if (roll < 0.38) {
    const ammo = resolveMatchedAmmoDrop(
      equippedWeaponId,
      operativeId,
      isExtraction,
    );
    return {
      itemId: ammo.itemId,
      quantity: ammo.quantity,
      category: 'ammo',
    };
  }
  if (roll < 0.56) {
    const healItem: ItemId =
      (isStrongTarget || isExtraction) && Math.random() < 0.35
        ? 'enhanced_biogel'
        : 'green_herb';
    return {itemId: healItem, quantity: 1, category: 'heal'};
  }

  const craftCutoff = isStrongTarget ? 0.82 : isExtraction ? 0.74 : 0.68;
  if (roll < craftCutoff) {
    const craftItem: ItemId =
      variant === 'armored_riot_husk'
        ? Math.random() < 0.7
          ? 'scrap_metal'
          : 'chem_fluid'
        : variant === 'acid_spitter'
          ? Math.random() < 0.7
            ? 'chem_fluid'
            : 'scrap_metal'
          : Math.random() < 0.5
            ? 'scrap_metal'
            : 'chem_fluid';
    return {itemId: craftItem, quantity: 1, category: 'crafting'};
  }

  return null;
}

export function buildExtractionWaveEnemies(
  arenaId: string,
  wave: number,
  difficulty: DifficultyId,
  crates: BreakableCrate[] = [],
): {enemies: BioHuskEntity[]; spawnApexBoss: boolean; spawnWardenBoss: boolean} {
  const resolvedId = resolveExtractionArenaId(arenaId);
  const bp = getExtractionArenaBlueprint(resolvedId);
  const room = buildIsolatedExtractionRoomDef(resolvedId);
  const spawns = getExtractionArenaSpawnPoints(resolvedId, crates);
  const enemies: BioHuskEntity[] = [];
  let spawnApexBoss = false;
  let spawnWardenBoss = false;

  const isWardenWave = wave >= 3 && wave % 2 === 1;
  const isApexWave = wave === 10 || (wave > 10 && wave % 10 === 0);

  let husksCount = 4;
  let crawlersCount = 2;
  let spittersCount = 1;
  let riotsCount = 0;

  if (wave === 1) {
    husksCount = difficulty === 'standard' ? 4 : 5;
    crawlersCount = 2;
    spittersCount = difficulty === 'nightmare' ? 3 : 1;
    riotsCount = difficulty === 'standard' ? 0 : 1;
  } else if (wave === 2) {
    husksCount = difficulty === 'standard' ? 4 : 5;
    crawlersCount = 3;
    spittersCount = 2;
    riotsCount = difficulty === 'standard' ? 1 : 2;
  } else if (isWardenWave) {
    spawnWardenBoss = true;
    husksCount = 4;
    crawlersCount = 2;
    spittersCount = difficulty === 'standard' ? 1 : 2;
    riotsCount = difficulty === 'nightmare' ? 2 : 1;
  } else {
    if (isApexWave) {
      spawnApexBoss = true;
      spawnWardenBoss = true;
    }
    const diffAddOffset =
      difficulty === 'standard' ? 1 : difficulty === 'hardcore' ? 2 : 3;
    const extraAdds = Math.max(0, Math.floor((wave - 4) / 2)) + diffAddOffset;
    const totalAdds = Math.min(16, 11 + extraAdds);
    riotsCount = Math.min(
      4,
      2 + (difficulty !== 'standard' ? 1 : 0) + (wave >= 8 ? 1 : 0),
    );
    spittersCount = Math.min(
      4,
      2 +
        (wave >= 6 ? 1 : 0) +
        (difficulty === 'nightmare' && wave >= 8 ? 1 : 0),
    );
    crawlersCount = Math.min(4, 2 + (wave >= 6 ? 1 : 0));
    husksCount = Math.max(
      2,
      totalAdds - riotsCount - spittersCount - crawlersCount,
    );
  }

  let spawnIdx = 0;
  const pushVariant = (
    variant:
      | 'husk'
      | 'blind_crawler'
      | 'acid_spitter'
      | 'armored_riot_husk'
      | 'bio_warden',
    extWardenBoss = false,
  ) => {
    const gate = spawns[spawnIdx % spawns.length];
    const lap = Math.floor(spawnIdx / spawns.length);
    const jitterAngle = lap * 1.57 + spawnIdx * 0.45;
    const jitterRadius = lap === 0 ? 0 : Math.min(22, 10 + lap * 4);
    const pt =
      jitterRadius > 0
        ? clampPosition3Pass(
            gate.x + Math.cos(jitterAngle) * jitterRadius,
            gate.y + Math.sin(jitterAngle) * jitterRadius,
            room,
            room.obstacles,
            crates,
            {
              spriteWidth: variant === 'bio_warden' ? 44 : 38,
              spriteHeight: variant === 'bio_warden' ? 84 : 70,
              allowDoorwayAlcoves: false,
            },
          )
        : gate;
    spawnIdx += 1;
    const e = makeSectorEnemy({
      id: `ext_w${wave}_${variant}_${spawnIdx}_${Date.now()}`,
      roomId: resolvedId,
      x: pt.x,
      y: pt.y,
      ax: pt.x,
      ay: pt.y,
      bx: bp.playerSpawn.x,
      by: bp.playerSpawn.y,
      variant,
      difficulty,
    });
    e.state = 'CHASE';
    if (extWardenBoss) {
      e.extWardenBoss = true;
      e.maxHp = Math.round(e.maxHp * 1.15);
      e.hp = e.maxHp;
    } else if (wave > 10) {
      const otScale = 1 + (wave - 10) * 0.08;
      e.maxHp = Math.round(e.maxHp * otScale);
      e.hp = e.maxHp;
    }
    enemies.push(e);
  };

  // Interleave archetypes across the 4 perimeter spawnGates for balanced mixed-pack pressure
  const maxTier = Math.max(
    husksCount,
    crawlersCount,
    spittersCount,
    riotsCount,
  );
  for (let i = 0; i < maxTier; i++) {
    if (i < husksCount) pushVariant('husk');
    if (i < crawlersCount) pushVariant('blind_crawler');
    if (i < spittersCount) pushVariant('acid_spitter');
    if (i < riotsCount) pushVariant('armored_riot_husk');
  }
  if (spawnWardenBoss) pushVariant('bio_warden', true);

  return {enemies, spawnApexBoss, spawnWardenBoss};
}

export function getDropPodHeavyWeaponCandidate(
  waveCleared: number,
  holsters: (WeaponItemId | null)[],
  operativeId: OperativeId,
): {
  weaponId: WeaponItemId;
  weaponLabel: string;
  ammoId: ItemId;
  ammoQty: number;
  ammoLabel: string;
} {
  const order: WeaponItemId[] =
    operativeId === 'elena'
      ? ['cryo_rifle', 'magnum_44', 'shotgun_riot']
      : ['shotgun_riot', 'magnum_44', 'cryo_rifle'];
  const preferredWaveIdx =
    waveCleared <= 2 ? 0 : waveCleared <= 4 ? 1 : waveCleared <= 6 ? 2 : 1;
  const preferred = order[preferredWaveIdx];
  const chosen = !holsters.includes(preferred)
    ? preferred
    : (order.find((w) => !holsters.includes(w)) ?? preferred);

  if (chosen === 'shotgun_riot') {
    return {
      weaponId: 'shotgun_riot',
      weaponLabel: 'Riot Shotgun',
      ammoId: 'ammo_shotgun',
      ammoQty: 12,
      ammoLabel: '12x 12G Buckshot Shells',
    };
  }
  if (chosen === 'magnum_44') {
    return {
      weaponId: 'magnum_44',
      weaponLabel: 'Heavy .44 Magnum',
      ammoId: 'ammo_magnum',
      ammoQty: 12,
      ammoLabel: '12x .44 Magnum Rounds',
    };
  }
  return {
    weaponId: 'cryo_rifle',
    weaponLabel: 'Sub-Zero Cryo-Rifle',
    ammoId: 'ammo_cryo_cell',
    ammoQty: 9,
    ammoLabel: '9x Sub-Zero Cryo Cells',
  };
}

export function buildExtractionSupplyRewards(
  waveCleared: number,
  operativeId: OperativeId,
): {itemId: ItemId; qty: number; label: string}[] {
  const isElena = operativeId === 'elena';
  const rewards: {itemId: ItemId; qty: number; label: string}[] = [
    {itemId: 'green_herb', qty: 1, label: 'Green Herb'},
    {itemId: 'blue_herb', qty: 1, label: 'Blue Herb'},
    {itemId: 'chem_fluid', qty: 2, label: '2x Chem Fluid'},
    {itemId: 'scrap_metal', qty: 2, label: '2x Scrap Metal'},
    {
      itemId: isElena ? 'ammo_38' : 'ammo_9mm',
      qty: isElena ? 12 : 16,
      label: isElena ? '12x .38 Ammo' : '16x 9mm Ammo',
    },
    {itemId: 'glass_bottle', qty: 2, label: '2x Glass Decoy'},
  ];

  if (waveCleared === 2) {
    rewards.push({
      itemId: isElena ? 'smg_compact' : 'shotgun_riot',
      qty: 1,
      label: isElena ? 'Compact SMG' : 'Riot Shotgun',
    });
    rewards.push({
      itemId: isElena ? 'ammo_smg' : 'ammo_shotgun',
      qty: isElena ? 24 : 8,
      label: isElena ? '24x SMG Ammo' : '8x 12G Shells',
    });
  } else if (waveCleared === 4) {
    rewards.push({
      itemId: 'cryo_rifle',
      qty: 1,
      label: 'Sub Zero Cryo Rifle',
    });
    rewards.push({
      itemId: 'ammo_cryo_cell',
      qty: 6,
      label: '6x Cryo Cells',
    });
    rewards.push({
      itemId: 'flashbang',
      qty: 1,
      label: 'M84 Flashbang',
    });
  } else if (waveCleared === 7) {
    rewards.push({
      itemId: 'magnum_44',
      qty: 1,
      label: 'Heavy .44 Magnum',
    });
    rewards.push({
      itemId: 'ammo_magnum',
      qty: 6,
      label: '6x .44 Magnum',
    });
  } else if (waveCleared >= 3) {
    rewards.push({
      itemId: isElena ? 'ammo_cryo_cell' : 'ammo_shotgun',
      qty: isElena ? 4 : 6,
      label: isElena ? '4x Cryo Cells' : '6x 12G Shells',
    });
  }

  return rewards;
}

export function getEnemyKillBasePoints(
  variant: BioHuskEntity['variant'] | 'apex_warden',
): number {
  switch (variant) {
    case 'blind_crawler':
      return 390;
    case 'acid_spitter':
      return 455;
    case 'armored_riot_husk':
      return 585;
    case 'bio_warden':
      return 1560;
    case 'apex_warden':
    case 'boss_apex_warden':
      return 1950;
    default:
      return 260;
  }
}
