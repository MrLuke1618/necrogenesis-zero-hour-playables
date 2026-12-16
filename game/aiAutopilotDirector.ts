import {
  SolidCollisionBox,
  collectRoomSolidBoxes,
} from './collisionSolver';
import {
  FIELD_CRAFT_RECIPES,
  FieldCraftRecipeSpec,
  ITEM_REGISTRY,
  ItemMetadata,
  WEAPON_COMBAT_SPECS,
  canCraftFieldRecipe,
  canOperativeEquipWeapon,
  countItemInSlots,
  isEmblemItem,
  isFirearmWeapon,
  isProgressionKeyItem,
  isWeaponItem,
} from './items';
import {
  B213_SNARE_CYST_POS,
  PartnerAllyRuntime,
} from './partnerAllySystem';
import {
  KeySpawnAssignment,
  SeededPuzzleConfig,
  SeededSocketRequirement,
} from './puzzleEngine';
import {castSingleRay, type Segment2D} from './raycast';
import {isDoorUnlockedForPlayer} from './renderer';
import {FACILITY_ROOMS} from './rooms';
import {BossEncounterRuntime} from './bossSystem';
import {
  AirlockRescuePhase,
  B207AcidCheckPhase,
  B213SnarePhase,
  BreakableCrate,
  CryoSynthCyclePhase,
  DarkroomDevelopPhase,
  DifficultyId,
  EmblemItemId,
  EquippedWeapon,
  FieldCraftRecipeId,
  FloorId,
  InspectionHotspot,
  InventorySlot,
  ItemId,
  KeyItemId,
  OperativeId,
  PartnerState,
  PedestalSocketState,
  ReactorSiegePhase,
  ReactorTendrilNode,
  RectObstacle,
  RoomDefinition,
  RoomDoor,
  TheaterRescuePhase,
  WeaponItemId,
} from './types';

export type RoomDef = RoomDefinition;

const FACILITY_ROOM_MAP: Record<string, RoomDef | undefined> = FACILITY_ROOMS;

export function getRoomDef(id: string): RoomDef | undefined {
  return FACILITY_ROOM_MAP[id];
}

const ITEM_META_MAP: Record<string, ItemMetadata | undefined> = ITEM_REGISTRY;
const WEAPON_SPEC_MAP: Record<
  string,
  (typeof WEAPON_COMBAT_SPECS)[WeaponItemId] | undefined
> = WEAPON_COMBAT_SPECS;

export type AutopilotMode = 'showcase' | 'clear';

export type AutopilotGoalKind =
  | 'IDLE'
  | 'NAVIGATE_ROOM'
  | 'INTERACT_WORLD'
  | 'COMBAT'
  | 'SOLVE_MODAL'
  | 'CUTSCENE'
  | 'COMPLETE';

export interface AutopilotGoal {
  kind: AutopilotGoalKind;
  label: string;
  targetRoomId?: string;
  targetX?: number;
  targetY?: number;
  targetId?: string;
}

export interface AutopilotInventorySlot {
  uid: string;
  itemId: string;
  quantity: number;
}

export interface AutopilotPickup {
  id: string;
  roomId: string;
  x: number;
  y: number;
  itemId: string;
  quantity: number;
  collected: boolean;
}

export interface AutopilotCrate {
  id: string;
  roomId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  broken: boolean;
}

export interface AutopilotLoreCollectible {
  id: string;
  loreId: string;
  roomId: string;
  x: number;
  y: number;
  collected: boolean;
}

export interface AutopilotHusk {
  id: string;
  roomId: string;
  variant?: string;
  x: number;
  y: number;
  angle?: number;
  state: string;
  dead?: boolean;
  dormant?: boolean;
  isBoss?: boolean;
  shockedTimer?: number;
  frozenTimer?: number;
  armorBroken?: boolean;
}

export type AutopilotEnemy = AutopilotHusk;

export interface AutopilotHazardPool {
  active: boolean;
  roomId: string;
  x: number;
  y: number;
  radius: number;
}

export interface AutopilotSimSnapshot {
  x: number;
  y: number;
  playerAngle?: number;
  camX?: number;
  camY?: number;
  viewW?: number;
  viewH?: number;
  occluders?: Segment2D[];
  occluderCount?: number;
  hp: number;
  maxHp: number;
  stamina: number;
  infected: boolean;
  toxic: boolean;
  isFocusing: boolean;
  stealthActive?: boolean;
  flashlightOn?: boolean;
  decoys?: number;
  deathElapsedSec?: number;
  grenadeAmmoMode?: string;
  equippedWeapon: string;
  weaponMags: Record<string, number | undefined>;
  reloadTimer: number;
  fireCooldown: number;
  activeCraft?: {recipeId: string} | null;
  flashlightBattery?: number;
  roomId: string;
  room?: RoomDef;
  pickups: AutopilotPickup[];
  crates: AutopilotCrate[];
  loreCollectibles: AutopilotLoreCollectible[];
  husks: AutopilotHusk[];
  acidPools: AutopilotHazardPool[];
  firePools: AutopilotHazardPool[];
  bossRuntime: BossEncounterRuntime;
  partnerAlly: PartnerAllyRuntime;
  b213Tendrils: ReactorTendrilNode[];
  inspectedSet: Set<string>;
  visitedSet: Set<string>;
  unlockedDoorIds: Set<string>;
  // Story & facility progression flags
  lockerUnlocked: boolean;
  surveillanceSafeUnlocked: boolean;
  guardShutterOpen: boolean;
  vinePodWithered: boolean;
  pharmacyVaultOpened: boolean;
  directorSafeUnlocked: boolean;
  f111ShortcutOpen: boolean;
  f108TurretPoweredDown: boolean;
  partnerState: PartnerState;
  b1AirlockPhase: AirlockRescuePhase;
  b1TheaterPhase: TheaterRescuePhase;
  b1WaterDrained: boolean;
  b1FilmDeveloped: boolean;
  b1FilmDevelopPhase: DarkroomDevelopPhase;
  b2SynthCyclePhase: CryoSynthCyclePhase;
  b106ShortcutOpen: boolean;
  b114ShortcutOpen: boolean;
  b202LadderOpen: boolean;
  b207BridgeLowered: boolean;
  b210BulkheadUnlocked: boolean;
  b207AcidCheckPhase: B207AcidCheckPhase;
  b213SnarePhase: B213SnarePhase;
  b213SiegePhase: ReactorSiegePhase;
  neutralizerInjected: boolean;
  collectedMasterLedger: boolean;
  statueSolved: boolean;
  generatorPowered: boolean;
  synthesizerUsed: boolean;
  vinesCleared: boolean;
  aegisOverride: boolean;
}

export interface AutopilotContext {
  gameStatus:
    | 'START'
    | 'PLAYING'
    | 'PAUSED'
    | 'GAME_OVER'
    | 'VICTORY'
    | 'LEVEL_COMPLETE';
  autoStartRequested?: boolean;
  hasSavedSnapshot?: boolean;
  deathElapsedSec?: number;
  grenadeAmmoMode?: string;
  operativeId: OperativeId;
  difficulty: DifficultyId;
  activeModal: string;
  cutscenePhase: string;
  hasCutsceneChoice: boolean;
  sim: AutopilotSimSnapshot;
  inventory: (AutopilotInventorySlot | null)[];
  storage: (AutopilotInventorySlot | null)[];
  holsters: readonly (string | null)[];
  ownedEmblems: readonly string[];
  ownedKeyItems: readonly string[] | Set<string>;
  puzzleConfig: SeededPuzzleConfig;
  vatsActive: boolean;
}

export interface AutopilotCallbacks {
  startRun: (
    level?: number,
    score?: number,
    options?: {
      skipIntro?: boolean;
      operativeId?: OperativeId;
      difficulty?: DifficultyId;
    },
  ) => void;
  setMoveVector: (
    mx: number,
    my: number,
    sprint: boolean,
    focus: boolean,
  ) => void;
  setAimTarget: (wx: number, wy: number) => void;
  triggerInteract: () => void;
  triggerAttack: () => void;
  triggerVatsExecute: (targetEnemyId?: string) => void;
  triggerReload: () => void;
  triggerQuickHeal: () => void;
  selectWeapon: (slotIdx: number) => void;
  handleCutsceneChoice: (choice: 'BREACH' | 'EXTRACTION') => void;
  continueMicroCutscene: () => void;
  skipCutscene: () => void;
  solveMedicalLocker: (pin: string) => void;
  solveDirectorSafe: (pin: string) => void;
  solveSurveillanceSafe: (pin: string) => void;
  solveStatuePedestal: (sockets: PedestalSocketState[]) => void;
  finalizePedestalSolved: () => void;
  solveGeneratorBreaker: () => void;
  solveHerbicideSynth: () => void;
  solveChemSynth: () => void;
  solveAegisOverride: () => void;
  closeModal: () => void;
  resolveAirlockFuse: () => void;
  startAirlockBatteryWave: () => void;
  completeMissionVictory: () => void;
  confirmUnneutralizedElevator: () => void;
  depositInventorySlot: (idx: number) => void;
  withdrawStorageSlot: (idx: number) => void;
  fieldCraft: (recipeId: FieldCraftRecipeId) => void;
  activateInventorySlot: (idx: number) => void;
  combineSlots?: (idxA: number, idxB: number) => void;
  equipBackpackWeapon?: (idx: number) => void;
  discardInventorySlot?: (idx: number) => void;
  toggleFlashlight?: () => void;
  toggleStealth?: () => void;
  quickTurn?: () => void;
  toggleLens?: () => void;
  throwDecoy?: (targetWx?: number, targetWy?: number) => void;
  throwGrenade?: (targetWx?: number, targetWy?: number) => void;
  placeSnare?: (targetWx?: number, targetWy?: number) => void;
  toggleGrenadeAmmoMode?: () => void;
  installUpgradePart?: (inventoryIdx: number) => void;
  saveAtCrtTerminal?: () => boolean;
  loadLastSave?: () => boolean;
  retryMission?: () => void;
}

export interface AutopilotStatus {
  enabled: boolean;
  mode: AutopilotMode;
  phaseLabel: string;
  goal: AutopilotGoal;
  currentRoomId: string;
  nextDoorId: string | null;
  waypoint: {x: number; y: number} | null;
  combatTargetId: string | null;
  stuckTimer: number;
  stepCount: number;
  showcasedTechniques: string[];
  showcasedWeapons: string[];
  deathShowcaseDone: boolean;
}

export interface WaypointResult {
  x: number;
  y: number;
  nudgeActive: boolean;
  smashCrateId: string | null;
  skipOptionalId: string | null;
}

export interface CombatStepResult {
  engaging: boolean;
  aimingAtTarget: boolean;
  kiting: boolean;
  kiteMoveX: number;
  kiteMoveY: number;
  focus: boolean;
  sprintAllowed: boolean;
  targetId: string | null;
  overrideTargetX: number | null;
  overrideTargetY: number | null;
  interactTriggered: boolean;
  attackedCrateId: string | null;
  stagingDeathActive?: boolean;
}

// =============================================================================
// CONSTANTS & GRID CACHE
// =============================================================================

export const AUTOPILOT_GRID_CELL: number = 32;
const ASTAR_MAX_ITERS: number = 1400;
const ENTITY_CLEARANCE_PAD: number = 16;
const STUCK_SAMPLE_WINDOW_SEC: number = 0.55;
const STUCK_MIN_DIST_PX: number = 8;

interface CachedRoomGrid {
  roomId: string;
  activeObstaclesCount: number;
  brokenCratesMask: number;
  unlockedDoorMask: number;
  cols: number;
  rows: number;
  walkable: Uint8Array;
}

interface NavRuntimeState {
  gridCache: CachedRoomGrid | null;
  lastRoomId: string | null;
  anchorX: number;
  anchorY: number;
  sampleElapsed: number;
  stuckTimer: number;
  nudgeTimer: number;
  nudgeDirX: number;
  nudgeDirY: number;
  nudgeSign: 1 | -1;
  skippedOptionalUntil: Map<string, number>;
}

interface CombatRuntimeState {
  smoothAimX: number;
  smoothAimY: number;
  hasAimInit: boolean;
  lastAimAngle: number;
  quickTurnHoldTimer: number;
  lastRoomId: string | null;
  wasEngagingInRoom: boolean;
  strafeSign: 1 | -1;
  strafeFlipTimer: number;
  healCooldown: number;
  reloadCooldown: number;
  interactCooldown: number;
  weaponSwitchCooldown: number;
  lockedTargetId: string | null;
  targetLockElapsedSec: number;
}

export interface ShowcaseRuntimeState {
  showcaseMode: boolean;
  showcasedTechniques: Set<string>;
  showcasedWeapons: Set<string>;
  getActionCooldown: () => number;
  setActionCooldown: (sec: number) => void;
  flashlightTogglePhase: 'IDLE' | 'TOGGLED_OFF' | 'DONE';
  flashlightToggleTimer: number;
  stealthBackstabActive: boolean;
  stealthBackstabTargetId: string | null;
  deathShowcaseArmed?: boolean;
  deathShowcaseDone?: boolean;
}

const HEAL_ITEM_IDS: Set<string> = new Set<string>([
  'green_herb',
  'blue_herb',
  'med_spray',
  'detox_bio_booster',
  'antidote_gel',
  'enhanced_biogel',
  'full_biogel',
]);

const ANTIDOTE_ITEM_IDS: Set<string> = new Set<string>([
  'blue_herb',
  'detox_bio_booster',
  'antidote_gel',
  'full_biogel',
]);

const SAFE_ROOM_IDS: Set<string> = new Set<string>([
  'breakroom',
  'b1_darkroom',
  'b2_saferoom',
]);

export function isSafeRoomId(roomId: string): boolean {
  return (
    roomId === 'breakroom' ||
    roomId === 'b1_darkroom' ||
    roomId === 'b2_saferoom'
  );
}

const WEAPON_UPGRADE_PART_IDS: Set<string> = new Set<string>([
  'upgrade_extended_barrel',
  'upgrade_reinforced_stock',
  'upgrade_custom_parts',
  'upgrade_laser_focus',
  'tactical_compensator_9mm',
]);

const INSTANT_UPGRADE_ITEM_IDS: Set<string> = new Set<string>([
  'tactical_pouch',
  'drop_leg_holster',
  'bio_stimulant',
  'field_manual',
  'endurance_stim',
  'upgrade_extended_barrel',
  'upgrade_reinforced_stock',
  'upgrade_custom_parts',
  'upgrade_laser_focus',
  'tactical_compensator_9mm',
]);

const CRITICAL_OVERFLOW_PICKUP_IDS: Set<string> = new Set<string>([
  'bolt_cutters',
  'lithium_battery',
  'blue_herb',
  'emblem_sun',
  'emblem_moon',
  'emblem_star',
]);

const VAULT_WITHDRAW_PRIORITY_ITEMS: readonly string[] = [
  'emblem_sun',
  'emblem_moon',
  'emblem_star',
  'lithium_battery',
  'blue_herb',
  'antidote_gel',
  'full_biogel',
  'detox_bio_booster',
  'med_spray',
  'enhanced_biogel',
  'aegis_disruptor',
  'rail_pistol',
  'magnum_44',
  'cryo_heavy_rig',
  'cryo_rifle',
  'shotgun_riot',
  'grenade_launcher',
  'smg_infinite',
  'smg_compact',
  'vibro_blade',
  'overcharged_baton',
];

function isWeaponStr(id: string): boolean {
  return isWeaponItem(id as ItemId);
}

function isEmblemStr(id: string): boolean {
  return isEmblemItem(id as ItemId);
}

function isKeyStr(id: string): boolean {
  return isProgressionKeyItem(id as ItemId);
}

function isFirearmStr(w: string): boolean {
  return isFirearmWeapon(w as EquippedWeapon);
}

function countItemStr(
  slots: readonly (AutopilotInventorySlot | null)[],
  id: string,
): number {
  return countItemInSlots(
    slots as unknown as (InventorySlot | null)[],
    id as ItemId,
  );
}

function canEquipStr(opId: OperativeId, id: string): boolean {
  return canOperativeEquipWeapon(opId, id as WeaponItemId);
}

function canCraftRecipeStr(
  recipe: FieldCraftRecipeSpec,
  slots: readonly (AutopilotInventorySlot | null)[],
): boolean {
  return canCraftFieldRecipe(
    recipe,
    slots as unknown as (InventorySlot | null)[],
  );
}

function hasKeyItem(
  ownedKeyItems: readonly string[] | Set<string>,
  id: string,
): boolean {
  return ownedKeyItems instanceof Set
    ? ownedKeyItems.has(id)
    : ownedKeyItems.includes(id);
}

const WEAPON_PRIORITY_SCORE: Record<string, number | undefined> = {
  aegis_disruptor: 110,
  rail_pistol: 105,
  magnum_44: 98,
  cryo_heavy_rig: 94,
  cryo_rifle: 90,
  shotgun_riot: 82,
  grenade_launcher: 78,
  smg_infinite: 74,
  smg_compact: 70,
  revolver_38: 58,
  pistol_9mm: 50,
  vibro_blade: 30,
  overcharged_baton: 28,
  combat_knife: 22,
  stun_baton: 20,
};

function clampVal(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function isMeleeWeaponId(w: string): boolean {
  return (
    w === 'combat_knife' ||
    w === 'vibro_blade' ||
    w === 'stun_baton' ||
    w === 'overcharged_baton'
  );
}

export function isTargetInViewport(
  tx: number,
  ty: number,
  sim: AutopilotSimSnapshot,
  pad: number = 18,
): boolean {
  if (
    sim.camX === undefined ||
    sim.camY === undefined ||
    !sim.viewW ||
    !sim.viewH
  ) {
    return Math.hypot(tx - sim.x, ty - sim.y) <= 400;
  }
  return (
    tx >= sim.camX + pad &&
    tx <= sim.camX + sim.viewW - pad &&
    ty >= sim.camY + pad &&
    ty <= sim.camY + sim.viewH - pad
  );
}

export function hasClearShot(
  px: number,
  py: number,
  tx: number,
  ty: number,
  targetRadius: number,
  occluders?: Segment2D[],
  occluderCount: number = 0,
): boolean {
  const dx: number = tx - px;
  const dy: number = ty - py;
  const dist: number = Math.hypot(dx, dy);
  if (dist <= 22 || !occluders || occluderCount <= 0) {
    return true;
  }
  const angle: number = Math.atan2(dy, dx);
  const hit: number = castSingleRay(
    px,
    py,
    angle,
    dist,
    occluders,
    occluderCount,
  );
  const minClearDist: number = Math.max(0, dist - Math.max(8, targetRadius));
  return hit >= minClearDist;
}

export function getWeaponEffectiveRange(weaponId: string): number {
  if (isMeleeWeaponId(weaponId)) {
    return 64;
  }
  if (weaponId === 'cryo_heavy_rig') {
    return 125;
  }
  if (weaponId === 'shotgun_riot') {
    return 300;
  }
  if (
    weaponId === 'cryo_rifle' ||
    weaponId === 'magnum_44' ||
    weaponId === 'rail_pistol' ||
    weaponId === 'grenade_launcher'
  ) {
    return 420;
  }
  return 380;
}

function getActiveRoomObstacles(
  room: RoomDef,
  sim: AutopilotSimSnapshot,
): RectObstacle[] {
  const raw: RectObstacle[] = room.obstacles;
  const out: RectObstacle[] = [];
  for (let i: number = 0; i < raw.length; i++) {
    const o: RectObstacle | undefined = raw[i];
    if (!o) continue;
    if (o.id === 'b2t_reactor_vines' && sim.vinesCleared) continue;
    if (o.id === 'b207_bridge_gap' && sim.b207BridgeLowered) continue;
    out.push(o);
  }
  return out;
}

function computeBrokenCratesMask(
  crates: readonly AutopilotCrate[],
  roomId: string,
): number {
  let mask: number = 0;
  for (let i: number = 0; i < crates.length; i++) {
    const c: AutopilotCrate | undefined = crates[i];
    if (c && c.roomId === roomId && !c.broken) {
      mask = (mask ^ ((i + 1) * 2654435761)) | 0;
    }
  }
  return mask;
}

function computeDoorUnlockedMask(
  room: RoomDef,
  unlockedDoorIds: Set<string>,
): number {
  let mask: number = 0;
  const doors: RoomDoor[] = room.doors;
  const limit: number = Math.min(30, doors.length);
  for (let i: number = 0; i < limit; i++) {
    const d: RoomDoor | undefined = doors[i];
    if (d && unlockedDoorIds.has(d.id)) {
      mask |= 1 << i;
    }
  }
  return mask;
}

function pointInTriangle2D(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
): boolean {
  const s1: number = (px - bx) * (ay - by) - (ax - bx) * (py - by);
  const s2: number = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
  const s3: number = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
  const hasNeg: boolean = s1 < 0 || s2 < 0 || s3 < 0;
  const hasPos: boolean = s1 > 0 || s2 > 0 || s3 > 0;
  return !(hasNeg && hasPos);
}

function distToSegment2D(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const dx: number = x2 - x1;
  const dy: number = y2 - y1;
  const lenSq: number = dx * dx + dy * dy;
  if (lenSq <= 1e-6) return Math.hypot(px - x1, py - y1);
  const t: number = clampVal(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function isPointBlockedBySolidBox(
  px: number,
  py: number,
  box: SolidCollisionBox,
  pad: number,
): boolean {
  if (box.triangle) {
    const t: NonNullable<SolidCollisionBox['triangle']> = box.triangle;
    if (pointInTriangle2D(px, py, t.ax, t.ay, t.bx, t.by, t.cx, t.cy)) {
      return true;
    }
    const r: number = Math.max(pad, box.radius);
    return (
      distToSegment2D(px, py, t.ax, t.ay, t.bx, t.by) <= r ||
      distToSegment2D(px, py, t.bx, t.by, t.cx, t.cy) <= r ||
      distToSegment2D(px, py, t.cx, t.cy, t.ax, t.ay) <= r
    );
  }
  const effPad: number = Math.max(pad, box.radius);
  return (
    px >= box.x - effPad &&
    px <= box.x + box.w + effPad &&
    py >= box.y - effPad &&
    py <= box.y + box.h + effPad
  );
}

function buildOrGetCachedRoomGrid(
  room: RoomDef,
  sim: AutopilotSimSnapshot,
  navState: NavRuntimeState,
): CachedRoomGrid {
  const activeObstacles: RectObstacle[] = getActiveRoomObstacles(room, sim);
  const activeObstaclesCount: number = activeObstacles.length;
  const brokenCratesMask: number = computeBrokenCratesMask(sim.crates, room.id);
  const unlockedDoorMask: number = computeDoorUnlockedMask(
    room,
    sim.unlockedDoorIds,
  );

  const cached: CachedRoomGrid | null = navState.gridCache;
  if (
    cached !== null &&
    cached.roomId === room.id &&
    cached.activeObstaclesCount === activeObstaclesCount &&
    cached.brokenCratesMask === brokenCratesMask &&
    cached.unlockedDoorMask === unlockedDoorMask
  ) {
    return cached;
  }

  const cols: number = Math.max(1, Math.ceil(room.width / AUTOPILOT_GRID_CELL));
  const rows: number = Math.max(
    1,
    Math.ceil(room.height / AUTOPILOT_GRID_CELL),
  );
  const walkable: Uint8Array = new Uint8Array(cols * rows);

  const solidBoxes: SolidCollisionBox[] = collectRoomSolidBoxes(
    room,
    activeObstacles,
    sim.crates as unknown as BreakableCrate[],
    {
      allowDoorwayAlcoves: true,
    },
  );

  const wallMargin: number = 22;
  const doors: RoomDoor[] = room.doors;

  for (let r: number = 0; r < rows; r++) {
    const cy: number = r * AUTOPILOT_GRID_CELL + AUTOPILOT_GRID_CELL * 0.5;
    for (let c: number = 0; c < cols; c++) {
      const cx: number = c * AUTOPILOT_GRID_CELL + AUTOPILOT_GRID_CELL * 0.5;
      const idx: number = r * cols + c;

      let inDoorAlcove: boolean = false;
      for (let dIdx: number = 0; dIdx < doors.length; dIdx++) {
        const d: RoomDoor = doors[dIdx];
        if (
          cx >= d.x - 24 &&
          cx <= d.x + d.w + 24 &&
          cy >= d.y - 24 &&
          cy <= d.y + d.h + 24
        ) {
          inDoorAlcove = true;
          break;
        }
      }

      if (
        !inDoorAlcove &&
        (cx < wallMargin ||
          cx > room.width - wallMargin ||
          cy < wallMargin ||
          cy > room.height - wallMargin)
      ) {
        walkable[idx] = 1;
        continue;
      }

      let blocked: boolean = false;
      for (let b: number = 0; b < solidBoxes.length; b++) {
        if (
          isPointBlockedBySolidBox(cx, cy, solidBoxes[b], ENTITY_CLEARANCE_PAD)
        ) {
          blocked = true;
          break;
        }
      }

      if (!blocked && room.id === 'b2_tunnels' && !sim.b207BridgeLowered) {
        if (
          cx >= 1020 - ENTITY_CLEARANCE_PAD &&
          cx <= 1180 + ENTITY_CLEARANCE_PAD &&
          cy >= 360 - ENTITY_CLEARANCE_PAD &&
          cy <= 500 + ENTITY_CLEARANCE_PAD
        ) {
          blocked = true;
        }
      }

      walkable[idx] = blocked ? 1 : 0;
    }
  }

  const nextCache: CachedRoomGrid = {
    roomId: room.id,
    activeObstaclesCount,
    brokenCratesMask,
    unlockedDoorMask,
    cols,
    rows,
    walkable,
  };
  navState.gridCache = nextCache;
  return nextCache;
}

// =============================================================================
// 1. BFS ROOM-GRAPH PATHFINDER
// =============================================================================

export function isDoorTraversableByAutopilot(
  door: RoomDoor,
  ctx: AutopilotContext,
): boolean {
  const targetId: string = door.targetRoom;
  if (!targetId) return false;
  if (
    targetId.startsWith('dev_') ||
    targetId === 'sector_00' ||
    targetId.startsWith('ext_')
  ) {
    return false;
  }
  if (!getRoomDef(targetId)) return false;

  const sim: AutopilotSimSnapshot = ctx.sim;
  if (sim.unlockedDoorIds.has(door.id)) {
    return true;
  }

  const keySet: Set<string> = new Set<string>(ctx.ownedKeyItems);
  for (let i: number = 0; i < ctx.inventory.length; i++) {
    const sl: AutopilotInventorySlot | null = ctx.inventory[i];
    if (sl && ITEM_META_MAP[sl.itemId]?.category === 'key') {
      keySet.add(sl.itemId);
    }
  }

  if (
    door.id === 'door_b214_to_b215' &&
    ctx.difficulty === 'nightmare' &&
    (!sim.neutralizerInjected || !sim.collectedMasterLedger)
  ) {
    return false;
  }

  const unlocked: boolean = isDoorUnlockedForPlayer(door, {
    operativeId: ctx.operativeId,
    ownedKeyItems: keySet as unknown as Set<KeyItemId>,
    statueSolved: sim.statueSolved,
    generatorPowered: sim.generatorPowered,
    vinesCleared: sim.vinesCleared,
    aegisOverrideComplete: sim.aegisOverride,
    guardShutterOpen: sim.guardShutterOpen,
    f111ShortcutOpen: sim.f111ShortcutOpen,
    b106ShortcutOpen: sim.b106ShortcutOpen,
    b114ShortcutOpen: sim.b114ShortcutOpen,
    b202LadderOpen: sim.b202LadderOpen,
    b210BulkheadUnlocked: sim.b210BulkheadUnlocked,
  });
  if (unlocked) return true;

  const lock: string = door.lockKind ?? 'none';
  switch (lock) {
    case 'chained_cutters':
      return keySet.has('bolt_cutters');
    case 'guard_shutter':
      return sim.guardShutterOpen || keySet.has('bolt_cutters');
    case 'silver_key':
      return keySet.has('silver_directors_key');
    case 'armory_code':
      return keySet.has('armory_code_1f') || sim.lockerUnlocked;
    case 'blue_keycard':
      return keySet.has('keycard_morgue');
    case 'red_keycard':
      return keySet.has('keycard_armory');
    case 'mutated_vines':
      return (
        sim.vinesCleared ||
        keySet.has('cryo_necrosis_neutralizer') ||
        keySet.has('concentrated_herbicide')
      );
    case 'b2_freight_bulkhead':
      return sim.generatorPowered && keySet.has('cryo_keycard');
    case 'b2_ladder_shortcut':
      return sim.b202LadderOpen;
    case 'emblem_3_lift':
      return sim.statueSolved;
    case 'b210_bulkhead':
      return sim.b210BulkheadUnlocked;
    case 'aegis_override':
      return sim.aegisOverride || sim.neutralizerInjected;
    default:
      return false;
  }
}

export function findNextRoomTowards(
  startRoomId: string,
  targetRoomId: string,
  ctx: AutopilotContext,
): RoomDoor | null {
  if (startRoomId === targetRoomId) return null;
  if (
    targetRoomId.startsWith('dev_') ||
    targetRoomId === 'sector_00' ||
    targetRoomId.startsWith('ext_')
  ) {
    return null;
  }
  if (!getRoomDef(startRoomId) || !getRoomDef(targetRoomId)) {
    return null;
  }

  const visited: Set<string> = new Set<string>([startRoomId]);
  const queue: {roomId: string; firstDoor: RoomDoor | null}[] = [
    {roomId: startRoomId, firstDoor: null},
  ];

  let head: number = 0;
  while (head < queue.length) {
    const cur: {roomId: string; firstDoor: RoomDoor | null} = queue[head++];
    const room: RoomDef | undefined = getRoomDef(cur.roomId);
    if (!room) continue;
    const doors: RoomDoor[] = room.doors;

    for (let i: number = 0; i < doors.length; i++) {
      const door: RoomDoor | undefined = doors[i];
      if (!door || visited.has(door.targetRoom)) continue;
      if (!isDoorTraversableByAutopilot(door, ctx)) continue;

      const nextFirst: RoomDoor = cur.firstDoor ?? door;
      if (door.targetRoom === targetRoomId) {
        return nextFirst;
      }
      visited.add(door.targetRoom);
      queue.push({roomId: door.targetRoom, firstDoor: nextFirst});
    }
  }

  return null;
}

// =============================================================================
// 2. IN-ROOM 2D GRID A* + LINE-OF-SIGHT SMOOTHING + ANTI-STUCK DETECTOR
// =============================================================================

function findNearestWalkableCell(
  col: number,
  row: number,
  grid: CachedRoomGrid,
  worldX: number,
  worldY: number,
): {col: number; row: number} {
  const c0: number = clampVal(col, 0, grid.cols - 1);
  const r0: number = clampVal(row, 0, grid.rows - 1);
  if (grid.walkable[r0 * grid.cols + c0] === 0) {
    return {col: c0, row: r0};
  }

  let bestC: number = c0;
  let bestR: number = r0;
  let bestDistSq: number = Infinity;

  for (let rad: number = 1; rad <= 7; rad++) {
    const minC: number = Math.max(0, c0 - rad);
    const maxC: number = Math.min(grid.cols - 1, c0 + rad);
    const minR: number = Math.max(0, r0 - rad);
    const maxR: number = Math.min(grid.rows - 1, r0 + rad);
    for (let r: number = minR; r <= maxR; r++) {
      for (let c: number = minC; c <= maxC; c++) {
        if (grid.walkable[r * grid.cols + c] !== 0) continue;
        const wx: number = c * AUTOPILOT_GRID_CELL + AUTOPILOT_GRID_CELL * 0.5;
        const wy: number = r * AUTOPILOT_GRID_CELL + AUTOPILOT_GRID_CELL * 0.5;
        const dSq: number =
          (wx - worldX) * (wx - worldX) + (wy - worldY) * (wy - worldY);
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestC = c;
          bestR = r;
        }
      }
    }
    if (bestDistSq < Infinity) {
      return {col: bestC, row: bestR};
    }
  }

  return {col: c0, row: r0};
}

function getCellHazardPenalty(
  wx: number,
  wy: number,
  roomId: string,
  acidPools: readonly AutopilotHazardPool[],
  firePools: readonly AutopilotHazardPool[],
): number {
  let penalty: number = 0;
  for (let i: number = 0; i < acidPools.length; i++) {
    const ap: AutopilotHazardPool | undefined = acidPools[i];
    if (!ap || !ap.active || ap.roomId !== roomId) continue;
    const d: number = Math.hypot(wx - ap.x, wy - ap.y);
    if (d <= ap.radius + 16) {
      penalty += 22;
    } else if (d <= ap.radius + 36) {
      penalty += 6;
    }
  }
  for (let i: number = 0; i < firePools.length; i++) {
    const fp: AutopilotHazardPool | undefined = firePools[i];
    if (!fp || !fp.active || fp.roomId !== roomId) continue;
    const d: number = Math.hypot(wx - fp.x, wy - fp.y);
    if (d <= fp.radius + 16) {
      penalty += 22;
    } else if (d <= fp.radius + 36) {
      penalty += 6;
    }
  }
  return penalty;
}

function hasGridLineOfSight(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  grid: CachedRoomGrid,
  roomId: string,
  acidPools: readonly AutopilotHazardPool[],
  firePools: readonly AutopilotHazardPool[],
): boolean {
  const dist: number = Math.hypot(x2 - x1, y2 - y1);
  if (dist <= 4) return true;
  const steps: number = Math.max(2, Math.ceil(dist / 12));
  for (let i: number = 1; i < steps; i++) {
    const t: number = i / steps;
    const px: number = x1 + (x2 - x1) * t;
    const py: number = y1 + (y2 - y1) * t;
    const c: number = clampVal(
      Math.floor(px / AUTOPILOT_GRID_CELL),
      0,
      grid.cols - 1,
    );
    const r: number = clampVal(
      Math.floor(py / AUTOPILOT_GRID_CELL),
      0,
      grid.rows - 1,
    );
    if (grid.walkable[r * grid.cols + c] !== 0) {
      return false;
    }
    if (getCellHazardPenalty(px, py, roomId, acidPools, firePools) >= 18) {
      return false;
    }
  }
  return true;
}

export function computeInRoomNextWaypoint(
  ctx: AutopilotContext,
  goalX: number,
  goalY: number,
  dt: number = 1 / 60,
  navState?: NavRuntimeState,
  optionalGoalId?: string,
): WaypointResult {
  const sim: AutopilotSimSnapshot = ctx.sim;
  const room: RoomDef | undefined = sim.room ?? getRoomDef(sim.roomId);
  if (!room) {
    return {
      x: goalX,
      y: goalY,
      nudgeActive: false,
      smashCrateId: null,
      skipOptionalId: null,
    };
  }

  const localNav: NavRuntimeState = navState ?? {
    gridCache: null,
    lastRoomId: null,
    anchorX: sim.x,
    anchorY: sim.y,
    sampleElapsed: 0,
    stuckTimer: 0,
    nudgeTimer: 0,
    nudgeDirX: 0,
    nudgeDirY: 0,
    nudgeSign: 1,
    skippedOptionalUntil: new Map<string, number>(),
  };

  if (localNav.lastRoomId !== room.id) {
    localNav.lastRoomId = room.id;
    localNav.anchorX = sim.x;
    localNav.anchorY = sim.y;
    localNav.sampleElapsed = 0;
    localNav.stuckTimer = 0;
    localNav.nudgeTimer = 0;
  }

  const grid: CachedRoomGrid = buildOrGetCachedRoomGrid(room, sim, localNav);
  const startCell: {col: number; row: number} = findNearestWalkableCell(
    Math.floor(sim.x / AUTOPILOT_GRID_CELL),
    Math.floor(sim.y / AUTOPILOT_GRID_CELL),
    grid,
    sim.x,
    sim.y,
  );
  const goalCell: {col: number; row: number} = findNearestWalkableCell(
    Math.floor(goalX / AUTOPILOT_GRID_CELL),
    Math.floor(goalY / AUTOPILOT_GRID_CELL),
    grid,
    goalX,
    goalY,
  );

  let wayX: number = goalX;
  let wayY: number = goalY;

  const startIdx: number = startCell.row * grid.cols + startCell.col;
  const goalIdx: number = goalCell.row * grid.cols + goalCell.col;

  if (
    startIdx !== goalIdx &&
    !hasGridLineOfSight(
      sim.x,
      sim.y,
      goalX,
      goalY,
      grid,
      room.id,
      sim.acidPools,
      sim.firePools,
    )
  ) {
    const totalCells: number = grid.cols * grid.rows;
    const gScore: Float32Array = new Float32Array(totalCells);
    gScore.fill(Infinity);
    const parent: Int32Array = new Int32Array(totalCells);
    parent.fill(-1);
    const closed: Uint8Array = new Uint8Array(totalCells);

    const openHeap: {idx: number; f: number}[] = [];
    const pushHeap = (idx: number, f: number): void => {
      openHeap.push({idx, f});
      let i: number = openHeap.length - 1;
      while (i > 0) {
        const p: number = (i - 1) >> 1;
        if (openHeap[p].f <= openHeap[i].f) break;
        const tmp: {idx: number; f: number} = openHeap[p];
        openHeap[p] = openHeap[i];
        openHeap[i] = tmp;
        i = p;
      }
    };
    const popHeap = (): number => {
      const top: number = openHeap[0].idx;
      const last: {idx: number; f: number} = openHeap.pop()!;
      if (openHeap.length > 0) {
        openHeap[0] = last;
        let i: number = 0;
        const n: number = openHeap.length;
        while (true) {
          let best: number = i;
          const l: number = (i << 1) + 1;
          const r: number = l + 1;
          if (l < n && openHeap[l].f < openHeap[best].f) best = l;
          if (r < n && openHeap[r].f < openHeap[best].f) best = r;
          if (best === i) break;
          const tmp: {idx: number; f: number} = openHeap[i];
          openHeap[i] = openHeap[best];
          openHeap[best] = tmp;
          i = best;
        }
      }
      return top;
    };

    const octile = (c1: number, r1: number, c2: number, r2: number): number => {
      const dx: number = Math.abs(c1 - c2);
      const dy: number = Math.abs(r1 - r2);
      return Math.max(dx, dy) + 0.41421356 * Math.min(dx, dy);
    };

    gScore[startIdx] = 0;
    pushHeap(
      startIdx,
      octile(startCell.col, startCell.row, goalCell.col, goalCell.row),
    );

    let bestPartialIdx: number = startIdx;
    let bestPartialH: number = octile(
      startCell.col,
      startCell.row,
      goalCell.col,
      goalCell.row,
    );
    let reached: boolean = false;
    let iters: number = 0;

    const dirs: readonly [number, number, number][] = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, 1.4142],
      [1, -1, 1.4142],
      [-1, 1, 1.4142],
      [-1, -1, 1.4142],
    ];

    while (openHeap.length > 0 && iters < ASTAR_MAX_ITERS) {
      iters++;
      const curIdx: number = popHeap();
      if (closed[curIdx]) continue;
      closed[curIdx] = 1;

      if (curIdx === goalIdx) {
        reached = true;
        bestPartialIdx = curIdx;
        break;
      }

      const cc: number = curIdx % grid.cols;
      const cr: number = Math.floor(curIdx / grid.cols);
      const curH: number = octile(cc, cr, goalCell.col, goalCell.row);
      if (curH < bestPartialH) {
        bestPartialH = curH;
        bestPartialIdx = curIdx;
      }

      for (let d: number = 0; d < dirs.length; d++) {
        const dc: number = dirs[d][0];
        const dr: number = dirs[d][1];
        const stepCost: number = dirs[d][2];
        const nc: number = cc + dc;
        const nr: number = cr + dr;
        if (nc < 0 || nc >= grid.cols || nr < 0 || nr >= grid.rows) continue;
        const nIdx: number = nr * grid.cols + nc;
        if (closed[nIdx] || grid.walkable[nIdx] !== 0) continue;

        if (dc !== 0 && dr !== 0) {
          if (
            grid.walkable[cr * grid.cols + nc] !== 0 ||
            grid.walkable[nr * grid.cols + cc] !== 0
          ) {
            continue;
          }
        }

        const nWx: number = nc * AUTOPILOT_GRID_CELL + AUTOPILOT_GRID_CELL * 0.5;
        const nWy: number = nr * AUTOPILOT_GRID_CELL + AUTOPILOT_GRID_CELL * 0.5;
        const hazPenalty: number = getCellHazardPenalty(
          nWx,
          nWy,
          room.id,
          sim.acidPools,
          sim.firePools,
        );
        const tentG: number = gScore[curIdx] + stepCost + hazPenalty;
        if (tentG < gScore[nIdx]) {
          gScore[nIdx] = tentG;
          parent[nIdx] = curIdx;
          pushHeap(nIdx, tentG + octile(nc, nr, goalCell.col, goalCell.row));
        }
      }
    }

    const endIdx: number = reached ? goalIdx : bestPartialIdx;
    const rawPath: {x: number; y: number}[] = [];
    let trace: number = endIdx;
    let guard: number = 0;
    while (trace !== -1 && trace !== startIdx && guard < totalCells) {
      guard++;
      const tc: number = trace % grid.cols;
      const tr: number = Math.floor(trace / grid.cols);
      rawPath.push({
        x: tc * AUTOPILOT_GRID_CELL + AUTOPILOT_GRID_CELL * 0.5,
        y: tr * AUTOPILOT_GRID_CELL + AUTOPILOT_GRID_CELL * 0.5,
      });
      trace = parent[trace];
    }
    rawPath.reverse();
    if (reached) {
      rawPath.push({x: goalX, y: goalY});
    }

    if (rawPath.length > 0) {
      let chosen: {x: number; y: number} = rawPath[0];
      for (let i: number = rawPath.length - 1; i >= 0; i--) {
        const pt: {x: number; y: number} = rawPath[i];
        if (
          hasGridLineOfSight(
            sim.x,
            sim.y,
            pt.x,
            pt.y,
            grid,
            room.id,
            sim.acidPools,
            sim.firePools,
          )
        ) {
          chosen = pt;
          break;
        }
      }
      wayX = chosen.x;
      wayY = chosen.y;
    }
  } else if (startIdx === goalIdx) {
    wayX = goalX;
    wayY = goalY;
  }

  let smashCrateId: string | null = null;
  let skipOptionalId: string | null = null;
  const distToGoal: number = Math.hypot(goalX - sim.x, goalY - sim.y);

  if (localNav.nudgeTimer > 0) {
    localNav.nudgeTimer = Math.max(0, localNav.nudgeTimer - dt);
  }

  if (distToGoal > 34) {
    localNav.sampleElapsed += dt;
    if (localNav.sampleElapsed >= STUCK_SAMPLE_WINDOW_SEC) {
      const moved: number = Math.hypot(
        sim.x - localNav.anchorX,
        sim.y - localNav.anchorY,
      );
      localNav.anchorX = sim.x;
      localNav.anchorY = sim.y;
      localNav.sampleElapsed = 0;

      if (moved < STUCK_MIN_DIST_PX) {
        localNav.stuckTimer += STUCK_SAMPLE_WINDOW_SEC;
        localNav.nudgeSign = localNav.nudgeSign === 1 ? -1 : 1;

        const hAng: number = Math.atan2(wayY - sim.y, wayX - sim.x);
        const perpAng: number = hAng + localNav.nudgeSign * (Math.PI * 0.5);
        localNav.nudgeDirX = Math.cos(perpAng);
        localNav.nudgeDirY = Math.sin(perpAng);
        localNav.nudgeTimer = 0.42;

        let nearestCrateDist: number = 72;
        for (let i: number = 0; i < sim.crates.length; i++) {
          const c: AutopilotCrate | undefined = sim.crates[i];
          if (!c || c.broken || c.roomId !== room.id) continue;
          const cd: number = Math.hypot(
            c.x + c.w * 0.5 - sim.x,
            c.y + c.h * 0.5 - sim.y,
          );
          if (cd < nearestCrateDist) {
            nearestCrateDist = cd;
            smashCrateId = c.id;
          }
        }

        if (localNav.stuckTimer >= 1.65 && optionalGoalId) {
          skipOptionalId = optionalGoalId;
        }
      } else {
        localNav.stuckTimer = 0;
      }
    }
  } else {
    localNav.sampleElapsed = 0;
    localNav.stuckTimer = 0;
  }

  if (localNav.nudgeTimer > 0) {
    wayX = clampVal(sim.x + localNav.nudgeDirX * 64, 28, room.width - 28);
    wayY = clampVal(sim.y + localNav.nudgeDirY * 64, 28, room.height - 28);
  }

  return {
    x: wayX,
    y: wayY,
    nudgeActive: localNav.nudgeTimer > 0,
    smashCrateId,
    skipOptionalId,
  };
}

// =============================================================================
// 3. COMBAT, SURVIVAL & TACTICAL BRAIN
// =============================================================================

function getWeaponReserveCount(
  weapon: string,
  inventory: readonly (AutopilotInventorySlot | null)[],
): number {
  const spec: (typeof WEAPON_COMBAT_SPECS)[WeaponItemId] | undefined =
    WEAPON_SPEC_MAP[weapon];
  if (!spec || spec.ammoItemId === null) return 999;
  let total: number = 0;
  for (let i: number = 0; i < inventory.length; i++) {
    const sl: AutopilotInventorySlot | null = inventory[i];
    if (!sl) continue;
    if (sl.itemId === spec.ammoItemId) {
      total += sl.quantity;
    } else if (weapon === 'smg_compact' && sl.itemId === 'ammo_9mm') {
      total += sl.quantity;
    } else if (
      weapon === 'grenade_launcher' &&
      (sl.itemId === 'ammo_acid_rounds' ||
        sl.itemId === 'ammo_incendiary_rounds')
    ) {
      total += sl.quantity;
    }
  }
  return total;
}

function isArmorBypassWeaponId(w: string): boolean {
  return (
    w === 'cryo_rifle' ||
    w === 'magnum_44' ||
    w === 'grenade_launcher' ||
    w === 'shotgun_riot' ||
    w === 'railgun' ||
    w === 'rail_pistol' ||
    w === 'cryo_heavy_rig' ||
    w === 'aegis_disruptor'
  );
}

function selectBestHolsterWeapon(
  ctx: AutopilotContext,
  preferMelee: boolean,
  showcaseMode: boolean = false,
  showcasedWeapons?: ReadonlySet<string>,
  preferArmorBypassWeapon: boolean = false,
): {slotIdx: number; weapon: string | null; hasAmmo: boolean} {
  const holsters: readonly (string | null)[] = ctx.holsters;
  const sim: AutopilotSimSnapshot = ctx.sim;
  const inventory: (AutopilotInventorySlot | null)[] = ctx.inventory;

  let bestIdx: number = -1;
  let bestWeapon: string | null = null;
  let bestScore: number = -1;
  let bestHasAmmo: boolean = false;

  for (let i: number = 0; i < holsters.length; i++) {
    const w: string | null = holsters[i];
    if (!w) continue;
    const isMelee: boolean = isMeleeWeaponId(w);
    const baseScore: number = WEAPON_PRIORITY_SCORE[w] ?? 10;
    const unshowcased: boolean =
      showcaseMode && showcasedWeapons !== undefined && !showcasedWeapons.has(w);

    if (preferMelee) {
      if (isMelee) {
        const meleeScore: number = baseScore + 200 + (unshowcased ? 1000 : 0);
        if (meleeScore > bestScore) {
          bestScore = meleeScore;
          bestIdx = i;
          bestWeapon = w;
          bestHasAmmo = true;
        }
      }
      continue;
    }

    if (isMelee) {
      const meleeScore: number =
        baseScore + (unshowcased && !preferArmorBypassWeapon ? 3500 : 0);
      if (meleeScore > bestScore) {
        bestScore = meleeScore;
        bestIdx = i;
        bestWeapon = w;
        bestHasAmmo = true;
      }
      continue;
    }

    const mag: number = sim.weaponMags[w] ?? 0;
    const reserve: number = getWeaponReserveCount(w, inventory);
    const loaded: boolean = mag > 0;
    const hasAnyAmmo: boolean = loaded || reserve > 0;
    if (!hasAnyAmmo) continue;

    const bypassBonus: number =
      preferArmorBypassWeapon && isArmorBypassWeaponId(w)
        ? loaded
          ? 6500
          : 2500
        : 0;
    const effScore: number =
      baseScore +
      (loaded ? 1000 : 200) +
      bypassBonus +
      (unshowcased ? (loaded ? 5000 : 2500) : 0);
    if (effScore > bestScore) {
      bestScore = effScore;
      bestIdx = i;
      bestWeapon = w;
      bestHasAmmo = true;
    }
  }

  return {slotIdx: bestIdx, weapon: bestWeapon, hasAmmo: bestHasAmmo};
}

function isLivingNonBossEnemy(h: AutopilotEnemy, roomId: string): boolean {
  if (!h || h.roomId !== roomId) return false;
  if (
    h.state === 'DEAD' ||
    h.state === 'DOWNED_KNEE' ||
    h.dead ||
    h.dormant
  ) {
    return false;
  }
  if (
    h.isBoss ||
    h.variant === 'bio_warden' ||
    (h.variant !== undefined && h.variant.startsWith('boss_'))
  ) {
    return false;
  }
  return true;
}

function findLiveHuskInRange(
  sim: AutopilotSimSnapshot,
  minDist: number,
  maxDist: number,
  preferredId?: string,
): AutopilotHusk | null {
  let best: AutopilotHusk | null = null;
  let bestDist: number = Infinity;
  for (let i: number = 0; i < sim.husks.length; i++) {
    const h: AutopilotHusk | undefined = sim.husks[i];
    if (!h || h.roomId !== sim.roomId) continue;
    if (
      h.state === 'DEAD' ||
      h.state === 'DOWNED_KNEE' ||
      h.dead ||
      h.dormant
    ) {
      continue;
    }
    const d: number = Math.hypot(h.x - sim.x, h.y - sim.y);
    if (d < minDist || d > maxDist) continue;
    if (preferredId && h.id === preferredId) return h;
    if (d < bestDist) {
      bestDist = d;
      best = h;
    }
  }
  return best;
}

interface CombatTargetCandidate {
  id: string;
  variant?: string;
  x: number;
  y: number;
  angle?: number;
  radius: number;
  dist: number;
  isMeleeThreat: boolean;
  isUrgentWindup: boolean;
  isB1Warden: boolean;
  priorityBoost: number;
  shockedTimer?: number;
  frozenTimer?: number;
  armorBroken?: boolean;
}

export interface TargetDamageabilityResult {
  canDamage: boolean;
  requireFocus: boolean;
  preferFlank: boolean;
  avoidMelee: boolean;
  preferArmorBypassWeapon: boolean;
}

export interface DamageabilityTarget {
  id: string;
  x: number;
  y: number;
  variant?: string;
  angle?: number;
  shockedTimer?: number;
  frozenTimer?: number;
  armorBroken?: boolean;
}

export function normalizeAngleRad(rad: number): number {
  return Math.atan2(Math.sin(rad), Math.cos(rad));
}

export function computeTargetDamageability(
  target: DamageabilityTarget,
  sim: AutopilotSimSnapshot,
): TargetDamageabilityResult {
  let canDamage: boolean = true;
  let requireFocus: boolean = false;
  let preferFlank: boolean = false;
  let avoidMelee: boolean = false;
  let preferArmorBypassWeapon: boolean = false;

  if (
    (target.id === 'apex_bio_warden' || target.id === 'boss_apex_warden') &&
    sim.bossRuntime.apex?.mode === 'INTRO_SHED'
  ) {
    canDamage = false;
    return {
      canDamage,
      requireFocus,
      preferFlank,
      avoidMelee,
      preferArmorBypassWeapon,
    };
  }

  if (
    target.variant === 'bio_warden' &&
    sim.b1TheaterPhase !== 'ACTIVE_WINDOW'
  ) {
    const stunnedOrFrozen: boolean =
      (target.shockedTimer ?? 0) > 0 || (target.frozenTimer ?? 0) > 0;
    const hasBypassWeapon: boolean =
      sim.equippedWeapon === 'cryo_rifle' ||
      sim.equippedWeapon === 'magnum_44' ||
      sim.equippedWeapon === 'shotgun_riot' ||
      sim.equippedWeapon === 'grenade_launcher' ||
      sim.equippedWeapon === 'railgun' ||
      sim.equippedWeapon === 'rail_pistol';
    if (!stunnedOrFrozen) {
      avoidMelee = true;
      preferArmorBypassWeapon = true;
      if (!hasBypassWeapon) {
        canDamage = false;
        requireFocus = true;
      }
    }
    return {
      canDamage,
      requireFocus,
      preferFlank,
      avoidMelee,
      preferArmorBypassWeapon,
    };
  }

  const frontalAngleDiff: number = Math.abs(
    normalizeAngleRad(
      Math.atan2(sim.y - target.y, sim.x - target.x) - (target.angle ?? 0),
    ),
  );
  const isShieldedFront: boolean =
    target.variant === 'armored_riot_husk' &&
    !target.armorBroken &&
    (target.frozenTimer ?? 0) <= 0 &&
    (target.shockedTimer ?? 0) <= 0 &&
    frontalAngleDiff <= 1.75;

  if (isShieldedFront) {
    avoidMelee = true;
    preferArmorBypassWeapon = true;
    const isBypassWeapon: boolean =
      sim.equippedWeapon === 'cryo_rifle' ||
      sim.equippedWeapon === 'magnum_44' ||
      sim.equippedWeapon === 'grenade_launcher' ||
      sim.equippedWeapon === 'railgun' ||
      sim.equippedWeapon === 'rail_pistol';
    if (!isBypassWeapon) {
      requireFocus = true;
      preferFlank = true;
      if (isMeleeWeaponId(sim.equippedWeapon)) {
        canDamage = false;
      }
    }
  }

  return {
    canDamage,
    requireFocus,
    preferFlank,
    avoidMelee,
    preferArmorBypassWeapon,
  };
}

function findPrimaryCombatTarget(
  ctx: AutopilotContext,
): CombatTargetCandidate | null {
  const sim: AutopilotSimSnapshot = ctx.sim;
  const roomId: string = sim.roomId;
  const candidates: CombatTargetCandidate[] = [];

  const sightlineBonus = (tx: number, ty: number, radius: number): number =>
    isTargetInViewport(tx, ty, sim) &&
    hasClearShot(
      sim.x,
      sim.y,
      tx,
      ty,
      radius,
      sim.occluders,
      sim.occluderCount ?? 0,
    )
      ? 500
      : 0;

  if (roomId === 'b2_reactor' && sim.b213SnarePhase === 'SNARED') {
    const d: number = Math.hypot(
      B213_SNARE_CYST_POS.x - sim.x,
      B213_SNARE_CYST_POS.y - sim.y,
    );
    const rad: number = 26;
    candidates.push({
      id: 'b213_snare_cyst',
      x: B213_SNARE_CYST_POS.x,
      y: B213_SNARE_CYST_POS.y,
      radius: rad,
      dist: d,
      isMeleeThreat: false,
      isUrgentWindup: true,
      isB1Warden: false,
      priorityBoost:
        300 +
        sightlineBonus(B213_SNARE_CYST_POS.x, B213_SNARE_CYST_POS.y, rad),
    });
  }

  if (roomId === 'b2_reactor' && sim.b213SiegePhase === 'ACTIVE') {
    for (let i: number = 0; i < sim.b213Tendrils.length; i++) {
      const td: ReactorTendrilNode | undefined = sim.b213Tendrils[i];
      if (!td || !td.active) continue;
      const d: number = Math.hypot(td.cystX - sim.x, td.cystY - sim.y);
      const rad: number = 22;
      candidates.push({
        id: td.id,
        x: td.cystX,
        y: td.cystY,
        radius: rad,
        dist: d,
        isMeleeThreat: d < 96,
        isUrgentWindup: false,
        isB1Warden: false,
        priorityBoost: 140 + sightlineBonus(td.cystX, td.cystY, rad),
      });
    }
  }

  const br: BossEncounterRuntime = sim.bossRuntime;
  if (roomId === 'b1_generator' && br.goliath.active && !br.goliath.defeated) {
    const d: number = Math.hypot(br.goliath.x - sim.x, br.goliath.y - sim.y);
    const windup: boolean =
      br.goliath.mode === 'CHARGE_TELEGRAPH' ||
      br.goliath.mode === 'CHARGE' ||
      br.goliath.mode === 'SLAM_TELEGRAPH';
    const rad: number = 36;
    candidates.push({
      id: 'boss_goliath',
      x: br.goliath.x,
      y: br.goliath.y,
      radius: rad,
      dist: d,
      isMeleeThreat: d < 145,
      isUrgentWindup: windup,
      isB1Warden: false,
      priorityBoost: 180 + sightlineBonus(br.goliath.x, br.goliath.y, rad),
    });
  }
  if (roomId === 'b2_cryolab' && br.hydra.active && !br.hydra.defeated) {
    const d: number = Math.hypot(br.hydra.x - sim.x, br.hydra.y - sim.y);
    const windup: boolean =
      br.hydra.mode === 'VINE_TELEGRAPH' || br.hydra.mode === 'VINE_SWEEP';
    const rad: number = 40;
    candidates.push({
      id: 'boss_hydra',
      x: br.hydra.x,
      y: br.hydra.y,
      radius: rad,
      dist: d,
      isMeleeThreat: d < 205,
      isUrgentWindup: windup,
      isB1Warden: false,
      priorityBoost: 180 + sightlineBonus(br.hydra.x, br.hydra.y, rad),
    });
  }
  if (
    roomId === 'b2_elevator' &&
    br.apex.active &&
    !br.apex.defeated &&
    br.apex.mode !== 'OBLITERATED'
  ) {
    const d: number = Math.hypot(br.apex.x - sim.x, br.apex.y - sim.y);
    const windup: boolean =
      br.apex.mode === 'CLAW_TELEGRAPH' ||
      br.apex.mode === 'CLAW_SLASH' ||
      br.apex.mode === 'LEAP_TELEGRAPH';
    const rad: number = 38;
    candidates.push({
      id: 'boss_apex_warden',
      variant: 'boss_apex_warden',
      x: br.apex.x,
      y: br.apex.y,
      angle: br.apex.angle,
      radius: rad,
      dist: d,
      isMeleeThreat: d < 135,
      isUrgentWindup: windup,
      isB1Warden: false,
      priorityBoost: 200 + sightlineBonus(br.apex.x, br.apex.y, rad),
    });
  }

  for (let i: number = 0; i < sim.husks.length; i++) {
    const h: AutopilotHusk | undefined = sim.husks[i];
    if (!h || h.roomId !== roomId) continue;
    if (h.state === 'DEAD' || h.state === 'DOWNED_KNEE' || h.dead || h.dormant) {
      continue;
    }

    const d: number = Math.hypot(h.x - sim.x, h.y - sim.y);
    if (h.state === 'PLAYING_DEAD' && d > 140) continue;
    if (h.state === 'PATROL' && d > 440) continue;

    const isSpitter: boolean = h.variant === 'acid_spitter';
    const isB1Warden: boolean =
      h.variant === 'bio_warden' && roomId.startsWith('b1_');
    const isUrgentWindup: boolean =
      h.state === 'WINDUP' ||
      h.state === 'LUNGE' ||
      h.state === 'SPIT_WINDUP';
    const isMeleeThreat: boolean = !isSpitter && (d < 135 || isUrgentWindup);
    const aggressiveBonus: number =
      h.state === 'CHASE' || isUrgentWindup ? 90 : 20;
    const rad: number =
      h.variant === 'bio_warden'
        ? 24
        : h.variant === 'armored_riot_husk'
          ? 20
          : 18;

    candidates.push({
      id: h.id,
      variant: h.variant,
      x: h.x,
      y: h.y,
      angle: h.angle,
      radius: rad,
      dist: d,
      isMeleeThreat,
      isUrgentWindup,
      isB1Warden,
      priorityBoost:
        aggressiveBonus +
        (isUrgentWindup ? 70 : 0) +
        sightlineBonus(h.x, h.y, rad),
      shockedTimer: h.shockedTimer,
      frozenTimer: h.frozenTimer,
      armorBroken: h.armorBroken,
    });
  }

  if (candidates.length === 0) return null;

  candidates.sort((a: CombatTargetCandidate, b: CombatTargetCandidate): number => {
    const scoreA: number = a.dist - a.priorityBoost;
    const scoreB: number = b.dist - b.priorityBoost;
    return scoreA - scoreB;
  });

  return candidates[0];
}

function handleShowcaseFlashlight(
  dt: number,
  sim: AutopilotSimSnapshot,
  callbacks: AutopilotCallbacks,
  showcaseState?: ShowcaseRuntimeState,
): void {
  if (!showcaseState) return;
  if (showcaseState.flashlightTogglePhase === 'TOGGLED_OFF') {
    showcaseState.flashlightToggleTimer += dt;
    if (showcaseState.flashlightToggleTimer >= 0.6) {
      if (sim.flashlightOn === false) {
        callbacks.toggleFlashlight?.();
      }
      showcaseState.flashlightTogglePhase = 'DONE';
      showcaseState.showcasedTechniques.add('flashlight_on');
      showcaseState.showcasedTechniques.add('flashlight_toggle');
      showcaseState.setActionCooldown(1.0);
    }
    return;
  }
  if (sim.flashlightOn === false) {
    callbacks.toggleFlashlight?.();
    showcaseState.showcasedTechniques.add('flashlight_on');
    return;
  }
  if (sim.flashlightOn === true) {
    showcaseState.showcasedTechniques.add('flashlight_on');
    if (
      showcaseState.showcaseMode &&
      showcaseState.flashlightTogglePhase === 'IDLE' &&
      !showcaseState.showcasedTechniques.has('flashlight_toggle') &&
      (sim.roomId === 'reception' || sim.roomId === 'atrium') &&
      showcaseState.getActionCooldown() <= 0
    ) {
      callbacks.toggleFlashlight?.();
      showcaseState.flashlightTogglePhase = 'TOGGLED_OFF';
      showcaseState.flashlightToggleTimer = 0;
      showcaseState.setActionCooldown(1.0);
    }
  }
}

function tryExecuteStealthBackstabShowcase(
  ctx: AutopilotContext,
  callbacks: AutopilotCallbacks,
  cs: CombatRuntimeState,
  showcaseState: ShowcaseRuntimeState | undefined,
  result: CombatStepResult,
  fireAttackAndRecord: () => void,
): boolean {
  const sim: AutopilotSimSnapshot = ctx.sim;
  if (
    !showcaseState ||
    !showcaseState.showcaseMode ||
    showcaseState.showcasedTechniques.has('stealth_backstab')
  ) {
    if (sim.stealthActive) {
      callbacks.toggleStealth?.();
    }
    return false;
  }

  const anyChasingClose: boolean = sim.husks.some(
    (h: AutopilotHusk): boolean =>
      Boolean(h) &&
      h.roomId === sim.roomId &&
      h.state !== 'DEAD' &&
      !h.dead &&
      !h.dormant &&
      h.id !== showcaseState.stealthBackstabTargetId &&
      (h.state === 'CHASE' ||
        h.state === 'WINDUP' ||
        h.state === 'LUNGE' ||
        h.state === 'SPIT_WINDUP') &&
      Math.hypot(h.x - sim.x, h.y - sim.y) < 140,
  );

  const meleeAvailable: boolean =
    selectBestHolsterWeapon(
      ctx,
      true,
      showcaseState.showcaseMode,
      showcaseState.showcasedWeapons,
    ).slotIdx !== -1;

  if (!showcaseState.stealthBackstabActive) {
    if (
      !anyChasingClose &&
      meleeAvailable &&
      showcaseState.getActionCooldown() <= 0
    ) {
      let bestStealthEnemy: AutopilotHusk | null = null;
      let bestStealthDist: number = Infinity;
      for (let i: number = 0; i < sim.husks.length; i++) {
        const h: AutopilotHusk | undefined = sim.husks[i];
        if (!h || h.roomId !== sim.roomId || h.dead || h.dormant) continue;
        if (h.variant === 'bio_warden' && sim.roomId.startsWith('b1_')) {
          continue;
        }
        if (h.state !== 'PATROL' && h.state !== 'IDLE') continue;
        const d: number = Math.hypot(h.x - sim.x, h.y - sim.y);
        if (d >= 70 && d <= 220 && d < bestStealthDist) {
          bestStealthDist = d;
          bestStealthEnemy = h;
        }
      }
      if (bestStealthEnemy) {
        showcaseState.stealthBackstabActive = true;
        showcaseState.stealthBackstabTargetId = bestStealthEnemy.id;
      }
    }
  }

  if (!showcaseState.stealthBackstabActive) {
    if (sim.stealthActive) {
      callbacks.toggleStealth?.();
    }
    return false;
  }

  const stealthTarget: AutopilotHusk | undefined = sim.husks.find(
    (h: AutopilotHusk): boolean =>
      Boolean(h) &&
      h.id === showcaseState.stealthBackstabTargetId &&
      h.roomId === sim.roomId,
  );
  const targetStillUnalerted: boolean =
    stealthTarget !== undefined &&
    !stealthTarget.dead &&
    (stealthTarget.state === 'PATROL' || stealthTarget.state === 'IDLE') &&
    !anyChasingClose &&
    meleeAvailable;

  if (!targetStillUnalerted || !stealthTarget) {
    if (sim.stealthActive) {
      callbacks.toggleStealth?.();
    }
    showcaseState.stealthBackstabActive = false;
    showcaseState.stealthBackstabTargetId = null;
    return false;
  }

  if (!sim.stealthActive) {
    callbacks.toggleStealth?.();
  }
  if (
    !isMeleeWeaponId(sim.equippedWeapon) &&
    cs.weaponSwitchCooldown <= 0
  ) {
    const meleePick: {slotIdx: number; weapon: string | null; hasAmmo: boolean} =
      selectBestHolsterWeapon(
        ctx,
        true,
        showcaseState.showcaseMode,
        showcaseState.showcasedWeapons,
      );
    if (meleePick.slotIdx !== -1) {
      callbacks.selectWeapon(meleePick.slotIdx);
      cs.weaponSwitchCooldown = 0.45;
    }
  }

  const behindX: number =
    stealthTarget.angle !== undefined
      ? stealthTarget.x - Math.cos(stealthTarget.angle) * 26
      : stealthTarget.x;
  const behindY: number =
    stealthTarget.angle !== undefined
      ? stealthTarget.y - Math.sin(stealthTarget.angle) * 26
      : stealthTarget.y;

  const stealthInViewport: boolean = isTargetInViewport(
    stealthTarget.x,
    stealthTarget.y,
    sim,
  );
  const stealthClearShot: boolean = hasClearShot(
    sim.x,
    sim.y,
    stealthTarget.x,
    stealthTarget.y,
    18,
    sim.occluders,
    sim.occluderCount ?? 0,
  );

  result.engaging = true;
  result.targetId = stealthTarget.id;
  result.sprintAllowed = false;
  result.focus = false;
  result.overrideTargetX = behindX;
  result.overrideTargetY = behindY;

  const distToStealthTarget: number = Math.hypot(
    stealthTarget.x - sim.x,
    stealthTarget.y - sim.y,
  );
  if (stealthInViewport && stealthClearShot && distToStealthTarget <= 440) {
    cs.smoothAimX = stealthTarget.x;
    cs.smoothAimY = stealthTarget.y;
    cs.hasAimInit = true;
    cs.lastAimAngle = Math.atan2(
      stealthTarget.y - sim.y,
      stealthTarget.x - sim.x,
    );
    callbacks.setAimTarget(stealthTarget.x, stealthTarget.y);
    result.aimingAtTarget = true;
  }

  if (
    stealthInViewport &&
    stealthClearShot &&
    distToStealthTarget <= getWeaponEffectiveRange(sim.equippedWeapon) &&
    distToStealthTarget < 48 &&
    isMeleeWeaponId(sim.equippedWeapon) &&
    sim.fireCooldown <= 0 &&
    sim.reloadTimer <= 0
  ) {
    fireAttackAndRecord();
    showcaseState.showcasedTechniques.add('stealth_backstab');
    showcaseState.setActionCooldown(1.0);
    if (sim.stealthActive) {
      callbacks.toggleStealth?.();
    }
    showcaseState.stealthBackstabActive = false;
    showcaseState.stealthBackstabTargetId = null;
  }
  return true;
}

function tryShowcaseQuickTurnOnThreat(
  sim: AutopilotSimSnapshot,
  callbacks: AutopilotCallbacks,
  cs: CombatRuntimeState,
  showcaseState?: ShowcaseRuntimeState,
): void {
  if (
    !showcaseState ||
    !showcaseState.showcaseMode ||
    showcaseState.showcasedTechniques.has('quick_turn') ||
    showcaseState.getActionCooldown() > 0 ||
    !callbacks.quickTurn
  ) {
    return;
  }
  const facingAngle: number =
    sim.playerAngle ??
    (cs.hasAimInit
      ? Math.atan2(cs.smoothAimY - sim.y, cs.smoothAimX - sim.x)
      : cs.lastAimAngle);
  let behindEnemyFound: boolean = false;
  for (let i: number = 0; i < sim.husks.length; i++) {
    const h: AutopilotHusk | undefined = sim.husks[i];
    if (
      !h ||
      h.roomId !== sim.roomId ||
      h.state === 'DEAD' ||
      h.dead ||
      h.dormant
    ) {
      continue;
    }
    if (Math.hypot(h.x - sim.x, h.y - sim.y) > 440) continue;
    const toEnemy: number = Math.atan2(h.y - sim.y, h.x - sim.x);
    const angleDiff: number = Math.atan2(
      Math.sin(toEnemy - facingAngle),
      Math.cos(toEnemy - facingAngle),
    );
    if (Math.abs(angleDiff) > 2.2) {
      behindEnemyFound = true;
      break;
    }
  }
  if (behindEnemyFound) {
    callbacks.quickTurn();
    showcaseState.showcasedTechniques.add('quick_turn');
    showcaseState.setActionCooldown(1.0);
    cs.lastAimAngle = Math.atan2(
      Math.sin(facingAngle + Math.PI),
      Math.cos(facingAngle + Math.PI),
    );
    cs.quickTurnHoldTimer = 0.35;
  }
}

function computeKiteVector(
  sim: AutopilotSimSnapshot,
  target: CombatTargetCandidate,
  room: RoomDef | undefined,
  cs: CombatRuntimeState,
  navState?: NavRuntimeState,
): {kx: number; ky: number} {
  const radX: number = target.dist > 1 ? (sim.x - target.x) / target.dist : 1;
  const radY: number = target.dist > 1 ? (sim.y - target.y) / target.dist : 0;
  const tanX: number = -radY * cs.strafeSign;
  const tanY: number = radX * cs.strafeSign;

  let kx: number = radX * 0.74 + tanX * 0.67;
  let ky: number = radY * 0.74 + tanY * 0.67;
  const kLen: number = Math.hypot(kx, ky) || 1;
  kx /= kLen;
  ky /= kLen;

  if (room) {
    const probeX: number = sim.x + kx * 44;
    const probeY: number = sim.y + ky * 44;
    const outOfBounds: boolean =
      probeX < 40 ||
      probeX > room.width - 40 ||
      probeY < 40 ||
      probeY > room.height - 40;
    const gridBlocked: boolean = Boolean(
      navState?.gridCache &&
        navState.gridCache.roomId === room.id &&
        navState.gridCache.walkable[
          clampVal(
            Math.floor(probeY / AUTOPILOT_GRID_CELL),
            0,
            navState.gridCache.rows - 1,
          ) *
            navState.gridCache.cols +
            clampVal(
              Math.floor(probeX / AUTOPILOT_GRID_CELL),
              0,
              navState.gridCache.cols - 1,
            )
        ] !== 0,
    );

    if (outOfBounds || gridBlocked) {
      cs.strafeSign = cs.strafeSign === 1 ? -1 : 1;
      const altTanX: number = -radY * cs.strafeSign;
      const altTanY: number = radX * cs.strafeSign;
      kx = radX * 0.45 + altTanX * 0.89;
      ky = radY * 0.45 + altTanY * 0.89;
      const aLen: number = Math.hypot(kx, ky) || 1;
      kx /= aLen;
      ky /= aLen;
    }
  }

  return {kx, ky};
}

function computeFlankVector(
  sim: AutopilotSimSnapshot,
  target: CombatTargetCandidate,
  room: RoomDef | undefined,
  cs: CombatRuntimeState,
  navState?: NavRuntimeState,
): {kx: number; ky: number} {
  const radX: number = target.dist > 1 ? (sim.x - target.x) / target.dist : 1;
  const radY: number = target.dist > 1 ? (sim.y - target.y) / target.dist : 0;

  let sign: 1 | -1 = cs.strafeSign;
  if (target.angle !== undefined) {
    const posProbeX: number = sim.x + -radY * 40;
    const posProbeY: number = sim.y + radX * 40;
    const negProbeX: number = sim.x + radY * 40;
    const negProbeY: number = sim.y - radX * 40;
    const posDiff: number = Math.abs(
      normalizeAngleRad(
        Math.atan2(posProbeY - target.y, posProbeX - target.x) - target.angle,
      ),
    );
    const negDiff: number = Math.abs(
      normalizeAngleRad(
        Math.atan2(negProbeY - target.y, negProbeX - target.x) - target.angle,
      ),
    );
    if (Math.abs(posDiff - negDiff) > 0.02) {
      sign = posDiff >= negDiff ? 1 : -1;
    }
  }

  const radialBias: number =
    target.dist < 95 ? 0.35 : target.dist > 220 ? -0.32 : 0;
  let kx: number = -radY * sign + radX * radialBias;
  let ky: number = radX * sign + radY * radialBias;
  const len: number = Math.hypot(kx, ky) || 1;
  kx /= len;
  ky /= len;

  if (room) {
    const probeX: number = sim.x + kx * 44;
    const probeY: number = sim.y + ky * 44;
    const outOfBounds: boolean =
      probeX < 40 ||
      probeX > room.width - 40 ||
      probeY < 40 ||
      probeY > room.height - 40;
    const gridBlocked: boolean = Boolean(
      navState?.gridCache &&
        navState.gridCache.roomId === room.id &&
        navState.gridCache.walkable[
          clampVal(
            Math.floor(probeY / AUTOPILOT_GRID_CELL),
            0,
            navState.gridCache.rows - 1,
          ) *
            navState.gridCache.cols +
            clampVal(
              Math.floor(probeX / AUTOPILOT_GRID_CELL),
              0,
              navState.gridCache.cols - 1,
            )
        ] !== 0,
    );
    if (outOfBounds || gridBlocked) {
      sign = sign === 1 ? -1 : 1;
      cs.strafeSign = sign;
      kx = -radY * sign + radX * radialBias;
      ky = radX * sign + radY * radialBias;
      const altLen: number = Math.hypot(kx, ky) || 1;
      kx /= altLen;
      ky /= altLen;
    }
  }

  return {kx, ky};
}

function selectCombatWeaponOrReload(
  ctx: AutopilotContext,
  callbacks: AutopilotCallbacks,
  cs: CombatRuntimeState,
  target: CombatTargetCandidate,
  showcaseState?: ShowcaseRuntimeState,
  preferArmorBypassWeapon: boolean = false,
): void {
  const sim: AutopilotSimSnapshot = ctx.sim;
  const curWep: string = sim.equippedWeapon;
  const curIsFirearm: boolean = isFirearmStr(curWep);
  const curMag: number = curIsFirearm ? (sim.weaponMags[curWep] ?? 0) : 1;
  const curReserve: number = curIsFirearm
    ? getWeaponReserveCount(curWep, ctx.inventory)
    : 0;
  const showcaseMode: boolean = Boolean(showcaseState?.showcaseMode);

  if (
    showcaseMode &&
    showcaseState &&
    curWep === 'grenade_launcher' &&
    !showcaseState.showcasedTechniques.has('ammo_mode_toggle') &&
    showcaseState.getActionCooldown() <= 0 &&
    callbacks.toggleGrenadeAmmoMode
  ) {
    callbacks.toggleGrenadeAmmoMode();
    showcaseState.showcasedTechniques.add('ammo_mode_toggle');
    showcaseState.setActionCooldown(1.0);
  }

  if (preferArmorBypassWeapon && !isArmorBypassWeaponId(curWep) && cs.weaponSwitchCooldown <= 0) {
    const bypassPick: {slotIdx: number; weapon: string | null; hasAmmo: boolean} =
      selectBestHolsterWeapon(
        ctx,
        false,
        showcaseMode,
        showcaseState?.showcasedWeapons,
        true,
      );
    if (
      bypassPick.slotIdx !== -1 &&
      bypassPick.weapon &&
      bypassPick.weapon !== curWep &&
      isArmorBypassWeaponId(bypassPick.weapon) &&
      (sim.weaponMags[bypassPick.weapon] ?? 0) > 0
    ) {
      callbacks.selectWeapon(bypassPick.slotIdx);
      cs.weaponSwitchCooldown = 0.55;
      return;
    }
  }

  if (curIsFirearm && curMag <= 0 && curReserve > 0) {
    if (sim.reloadTimer <= 0 && cs.reloadCooldown <= 0) {
      callbacks.triggerReload();
      cs.reloadCooldown = 0.55;
    }
    return;
  }

  if (cs.weaponSwitchCooldown <= 0) {
    const best: {slotIdx: number; weapon: string | null; hasAmmo: boolean} =
      selectBestHolsterWeapon(
        ctx,
        false,
        showcaseMode,
        showcaseState?.showcasedWeapons,
        preferArmorBypassWeapon,
      );
    if (best.slotIdx !== -1 && best.weapon && best.weapon !== curWep) {
      const bestIsUnshowcased: boolean =
        showcaseMode &&
        showcaseState !== undefined &&
        !showcaseState.showcasedWeapons.has(best.weapon);
      const curIsShowcased: boolean =
        showcaseMode &&
        showcaseState !== undefined &&
        curWep !== 'unarmed' &&
        showcaseState.showcasedWeapons.has(curWep);
      const meleeRotationReady: boolean =
        !isMeleeWeaponId(best.weapon) ||
        target.dist <= 180 ||
        (curIsFirearm && curMag <= 0 && curReserve <= 0);
      const bestScore: number = WEAPON_PRIORITY_SCORE[best.weapon] ?? 0;
      const curScore: number =
        curWep === 'unarmed' ? 0 : (WEAPON_PRIORITY_SCORE[curWep] ?? 0);
      const shouldSwitchArmorBypass: boolean =
        preferArmorBypassWeapon &&
        isArmorBypassWeaponId(best.weapon) &&
        !isArmorBypassWeaponId(curWep);
      const shouldSwitchNormal: boolean =
        (curIsFirearm && curMag <= 0 && curReserve <= 0) ||
        (!bestIsUnshowcased && curIsShowcased && bestScore > curScore + 8) ||
        (!showcaseMode && bestScore > curScore + 8);
      const shouldSwitchShowcase: boolean =
        bestIsUnshowcased &&
        ((curIsShowcased && meleeRotationReady) ||
          (!curIsFirearm && isFirearmStr(best.weapon) && target.dist > 85));

      if (
        shouldSwitchNormal ||
        shouldSwitchShowcase ||
        shouldSwitchArmorBypass
      ) {
        callbacks.selectWeapon(best.slotIdx);
        cs.weaponSwitchCooldown = 0.55;
      }
    }
  }
}

export function tryExecuteShowcaseTechnique(
  ctx: AutopilotContext,
  callbacks: AutopilotCallbacks,
  cs: CombatRuntimeState,
  showcaseState: ShowcaseRuntimeState | undefined,
  target: CombatTargetCandidate,
  room: RoomDef | undefined,
): boolean {
  if (
    !showcaseState ||
    !showcaseState.showcaseMode ||
    showcaseState.getActionCooldown() > 0
  ) {
    return false;
  }
  const sim: AutopilotSimSnapshot = ctx.sim;
  const effectiveRange: number = getWeaponEffectiveRange(sim.equippedWeapon);
  const canSightlineTarget = (
    tx: number,
    ty: number,
    rad: number = 18,
  ): boolean =>
    isTargetInViewport(tx, ty, sim) &&
    hasClearShot(
      sim.x,
      sim.y,
      tx,
      ty,
      rad,
      sim.occluders,
      sim.occluderCount ?? 0,
    ) &&
    Math.hypot(tx - sim.x, ty - sim.y) <= effectiveRange;

  // 1. Shock-Wire Snare (`85..185px`)
  if (
    !showcaseState.showcasedTechniques.has('shock_snare') &&
    callbacks.placeSnare &&
    countItemStr(ctx.inventory, 'shock_wire_snare') > 0
  ) {
    const snareTarget: AutopilotHusk | null = findLiveHuskInRange(
      sim,
      85,
      185,
      target.id,
    );
    if (
      snareTarget &&
      isTargetInViewport(snareTarget.x, snareTarget.y, sim) &&
      hasClearShot(
        sim.x,
        sim.y,
        snareTarget.x,
        snareTarget.y,
        18,
        sim.occluders,
        sim.occluderCount ?? 0,
      )
    ) {
      cs.smoothAimX = snareTarget.x;
      cs.smoothAimY = snareTarget.y;
      cs.hasAimInit = true;
      cs.lastAimAngle = Math.atan2(
        snareTarget.y - sim.y,
        snareTarget.x - sim.x,
      );
      callbacks.setAimTarget(snareTarget.x, snareTarget.y);
      callbacks.placeSnare(snareTarget.x, snareTarget.y);
      showcaseState.showcasedTechniques.add('shock_snare');
      showcaseState.setActionCooldown(1.0);
      return true;
    }
  }

  // 2. Acoustic Decoy Bottle (`120..290px`)
  if (
    !showcaseState.showcasedTechniques.has('decoy_bottle') &&
    callbacks.throwDecoy &&
    (countItemStr(ctx.inventory, 'glass_bottle') > 0 ||
      (sim.decoys ?? 0) > 0)
  ) {
    const decoyTarget: AutopilotHusk | null = findLiveHuskInRange(
      sim,
      120,
      290,
      target.id,
    );
    if (
      decoyTarget &&
      canSightlineTarget(decoyTarget.x, decoyTarget.y, 18) &&
      (!isFirearmStr(sim.equippedWeapon) || cs.targetLockElapsedSec >= 0.15)
    ) {
      cs.smoothAimX = decoyTarget.x;
      cs.smoothAimY = decoyTarget.y;
      cs.hasAimInit = true;
      cs.lastAimAngle = Math.atan2(
        decoyTarget.y - sim.y,
        decoyTarget.x - sim.x,
      );
      callbacks.setAimTarget(decoyTarget.x, decoyTarget.y);
      callbacks.throwDecoy(decoyTarget.x, decoyTarget.y);
      showcaseState.showcasedTechniques.add('decoy_bottle');
      showcaseState.setActionCooldown(1.0);
      return true;
    }
  }

  // 3. Throwable Grenade / Cryo Canister / Flashbang (`105..250px`)
  if (
    !showcaseState.showcasedTechniques.has('throwable_grenade') &&
    callbacks.throwGrenade &&
    (countItemStr(ctx.inventory, 'frag_grenade') > 0 ||
      countItemStr(ctx.inventory, 'cryo_canister') > 0 ||
      countItemStr(ctx.inventory, 'flashbang') > 0)
  ) {
    const nadeTarget: AutopilotHusk | null = findLiveHuskInRange(
      sim,
      105,
      250,
      target.id,
    );
    if (
      nadeTarget &&
      canSightlineTarget(nadeTarget.x, nadeTarget.y, 18) &&
      (!isFirearmStr(sim.equippedWeapon) || cs.targetLockElapsedSec >= 0.15)
    ) {
      cs.smoothAimX = nadeTarget.x;
      cs.smoothAimY = nadeTarget.y;
      cs.hasAimInit = true;
      cs.lastAimAngle = Math.atan2(
        nadeTarget.y - sim.y,
        nadeTarget.x - sim.x,
      );
      callbacks.setAimTarget(nadeTarget.x, nadeTarget.y);
      callbacks.throwGrenade(nadeTarget.x, nadeTarget.y);
      showcaseState.showcasedTechniques.add('throwable_grenade');
      showcaseState.setActionCooldown(1.0);
      return true;
    }
  }

  // 4. V.A.T.S. Strike once per floor (`1F`, `B1`, `B2`) at `80..260px` (`> 75px`)
  const roomFloor: FloorId =
    room?.floor ??
    (sim.roomId.startsWith('b2_')
      ? 'B2'
      : sim.roomId.startsWith('b1_')
        ? 'B1'
        : '1F');
  const vatsKey: string = `vats_${roomFloor}`;
  if (
    (roomFloor === '1F' || roomFloor === 'B1' || roomFloor === 'B2') &&
    !showcaseState.showcasedTechniques.has(vatsKey) &&
    callbacks.triggerVatsExecute &&
    isFirearmStr(sim.equippedWeapon) &&
    cs.targetLockElapsedSec >= 0.15 &&
    (sim.weaponMags[sim.equippedWeapon] ?? 0) > 0 &&
    sim.fireCooldown <= 0 &&
    sim.reloadTimer <= 0
  ) {
    const vatsTarget: AutopilotHusk | null = findLiveHuskInRange(
      sim,
      80,
      260,
      target.id,
    );
    if (
      vatsTarget &&
      Math.hypot(vatsTarget.x - sim.x, vatsTarget.y - sim.y) > 75 &&
      canSightlineTarget(vatsTarget.x, vatsTarget.y, 18)
    ) {
      cs.smoothAimX = vatsTarget.x;
      cs.smoothAimY = vatsTarget.y;
      cs.hasAimInit = true;
      cs.lastAimAngle = Math.atan2(
        vatsTarget.y - sim.y,
        vatsTarget.x - sim.x,
      );
      callbacks.setAimTarget(vatsTarget.x, vatsTarget.y);
      callbacks.triggerVatsExecute(vatsTarget.id);
      showcaseState.showcasedTechniques.add(vatsKey);
      showcaseState.showcasedWeapons.add(sim.equippedWeapon);
      showcaseState.setActionCooldown(1.0);
      return true;
    }
  }

  return false;
}

function findBlockingCrateBetween(
  sim: AutopilotSimSnapshot,
  target: CombatTargetCandidate,
  room: RoomDef | undefined,
): string | null {
  if (!room) return null;
  const toTx: number = target.x - sim.x;
  const toTy: number = target.y - sim.y;
  const toTDist: number = Math.hypot(toTx, toTy);
  if (toTDist <= 1e-4) return null;
  const dirX: number = toTx / toTDist;
  const dirY: number = toTy / toTDist;

  let bestCrateId: string | null = null;
  let bestCrateDist: number = Infinity;

  for (let i: number = 0; i < sim.crates.length; i++) {
    const c: AutopilotCrate | undefined = sim.crates[i];
    if (!c || c.broken || c.roomId !== room.id) continue;
    const cx: number = c.x + c.w * 0.5;
    const cy: number = c.y + c.h * 0.5;
    const cdx: number = cx - sim.x;
    const cdy: number = cy - sim.y;
    const cDist: number = Math.hypot(cdx, cdy);
    if (cDist > 58) continue;
    const dot: number =
      cDist > 1e-4 ? (cdx / cDist) * dirX + (cdy / cDist) * dirY : 1;
    if (dot > 0.45 && cDist < bestCrateDist) {
      bestCrateDist = cDist;
      bestCrateId = c.id;
    }
  }
  return bestCrateId;
}

function trySmashNearbyCrate(
  ctx: AutopilotContext,
  callbacks: AutopilotCallbacks,
  cs: CombatRuntimeState,
  room: RoomDef | undefined,
  showcaseState: ShowcaseRuntimeState | undefined,
  fireAttackAndRecord: () => void,
  preferredCrateId?: string | null,
): string | null {
  if (!room) return null;
  const sim: AutopilotSimSnapshot = ctx.sim;
  let chosenCrate: AutopilotCrate | null = null;

  if (preferredCrateId) {
    const pref: AutopilotCrate | undefined = sim.crates.find(
      (c: AutopilotCrate): boolean =>
        c.id === preferredCrateId && !c.broken && c.roomId === room.id,
    );
    if (pref) {
      const pcx: number = pref.x + pref.w * 0.5;
      const pcy: number = pref.y + pref.h * 0.5;
      if (Math.hypot(pcx - sim.x, pcy - sim.y) <= 58) {
        chosenCrate = pref;
      }
    }
  }

  if (!chosenCrate) {
    for (let i: number = 0; i < sim.crates.length; i++) {
      const c: AutopilotCrate | undefined = sim.crates[i];
      if (!c || c.broken || c.roomId !== room.id) continue;
      const cx: number = c.x + c.w * 0.5;
      const cy: number = c.y + c.h * 0.5;
      const d: number = Math.hypot(cx - sim.x, cy - sim.y);
      if (d <= 58) {
        chosenCrate = c;
        break;
      }
    }
  }

  if (!chosenCrate) return null;
  const cx: number = chosenCrate.x + chosenCrate.w * 0.5;
  const cy: number = chosenCrate.y + chosenCrate.h * 0.5;

  if (
    !isMeleeWeaponId(sim.equippedWeapon) &&
    cs.weaponSwitchCooldown <= 0
  ) {
    const meleeChoice: {
      slotIdx: number;
      weapon: string | null;
      hasAmmo: boolean;
    } = selectBestHolsterWeapon(
      ctx,
      true,
      Boolean(showcaseState?.showcaseMode),
      showcaseState?.showcasedWeapons,
    );
    if (meleeChoice.slotIdx !== -1) {
      callbacks.selectWeapon(meleeChoice.slotIdx);
      cs.weaponSwitchCooldown = 0.5;
    }
  }
  cs.smoothAimX = cx;
  cs.smoothAimY = cy;
  cs.hasAimInit = true;
  cs.lastAimAngle = Math.atan2(cy - sim.y, cx - sim.x);
  callbacks.setAimTarget(cx, cy);
  if (
    isMeleeWeaponId(sim.equippedWeapon) &&
    sim.fireCooldown <= 0 &&
    sim.reloadTimer <= 0
  ) {
    fireAttackAndRecord();
    return chosenCrate.id;
  }
  return null;
}

export function stepCombatAndSurvival(
  dt: number,
  ctx: AutopilotContext,
  callbacks: AutopilotCallbacks,
  combatState?: CombatRuntimeState,
  navState?: NavRuntimeState,
  showcaseState?: ShowcaseRuntimeState,
): CombatStepResult {
  const sim: AutopilotSimSnapshot = ctx.sim;
  const room: RoomDef | undefined = sim.room ?? getRoomDef(sim.roomId);
  const cs: CombatRuntimeState = combatState ?? {
    smoothAimX: sim.x + 120,
    smoothAimY: sim.y,
    hasAimInit: false,
    lastAimAngle: sim.playerAngle ?? 0,
    quickTurnHoldTimer: 0,
    lastRoomId: sim.roomId,
    wasEngagingInRoom: false,
    strafeSign: 1,
    strafeFlipTimer: 2.0,
    healCooldown: 0,
    reloadCooldown: 0,
    interactCooldown: 0,
    weaponSwitchCooldown: 0,
    lockedTargetId: null,
    targetLockElapsedSec: 0,
  };

  cs.healCooldown = Math.max(0, cs.healCooldown - dt);
  cs.reloadCooldown = Math.max(0, cs.reloadCooldown - dt);
  cs.interactCooldown = Math.max(0, cs.interactCooldown - dt);
  cs.weaponSwitchCooldown = Math.max(0, cs.weaponSwitchCooldown - dt);
  cs.quickTurnHoldTimer = Math.max(0, cs.quickTurnHoldTimer - dt);
  cs.strafeFlipTimer -= dt;
  if (cs.strafeFlipTimer <= 0) {
    cs.strafeFlipTimer = 2.2 + Math.random() * 1.2;
    cs.strafeSign = cs.strafeSign === 1 ? -1 : 1;
  }

  const fireAttackAndRecord = (): void => {
    callbacks.triggerAttack();
    if (
      showcaseState &&
      sim.equippedWeapon &&
      sim.equippedWeapon !== 'unarmed'
    ) {
      showcaseState.showcasedWeapons.add(sim.equippedWeapon);
    }
  };

  const result: CombatStepResult = {
    engaging: false,
    aimingAtTarget: false,
    kiting: false,
    kiteMoveX: 0,
    kiteMoveY: 0,
    focus: false,
    sprintAllowed: true,
    targetId: null,
    overrideTargetX: null,
    overrideTargetY: null,
    interactTriggered: false,
    attackedCrateId: null,
  };

  const stagingDeath: boolean =
    Boolean(showcaseState?.showcaseMode) &&
    Boolean(showcaseState?.deathShowcaseArmed) &&
    !Boolean(showcaseState?.deathShowcaseDone) &&
    Boolean(ctx.hasSavedSnapshot);
  const livingNonBoss: AutopilotEnemy[] = sim.husks.filter(
    (h: AutopilotEnemy): boolean => isLivingNonBossEnemy(h, sim.roomId),
  );

  // 1. Auto-Heal & Antidote Check (suppressed while staging the death showcase)
  const needsHp: boolean = sim.hp <= sim.maxHp * 0.56;
  const needsDetox: boolean = sim.infected || sim.toxic;
  if (!stagingDeath && (needsHp || needsDetox) && cs.healCooldown <= 0) {
    const hasMatch: boolean = ctx.inventory.some(
      (sl: AutopilotInventorySlot | null): boolean => {
        if (!sl) return false;
        if (needsDetox && ANTIDOTE_ITEM_IDS.has(sl.itemId)) return true;
        if (needsHp && HEAL_ITEM_IDS.has(sl.itemId)) return true;
        return false;
      },
    );
    if (hasMatch) {
      callbacks.triggerQuickHeal();
      cs.healCooldown = 0.65;
    }
  }

  // 1b. Flashlight Ensure-ON & [F] Toggle Showcase
  handleShowcaseFlashlight(dt, sim, callbacks, showcaseState);

  if (isSafeRoomId(sim.roomId) && !stagingDeath) {
    cs.lockedTargetId = null;
    cs.targetLockElapsedSec = 0;
    return result;
  }

  // 1c. Staged Death Vignette Showcase: walk calmly to final enemy (or when HP <= 45%)
  if (
    stagingDeath &&
    livingNonBoss.length > 0 &&
    (livingNonBoss.length === 1 || sim.hp <= sim.maxHp * 0.45)
  ) {
    let target: AutopilotEnemy = livingNonBoss[0];
    let nearestDist: number = Math.hypot(target.x - sim.x, target.y - sim.y);
    for (let i: number = 1; i < livingNonBoss.length; i++) {
      const cand: AutopilotEnemy = livingNonBoss[i];
      const d: number = Math.hypot(cand.x - sim.x, cand.y - sim.y);
      if (d < nearestDist) {
        nearestDist = d;
        target = cand;
      }
    }
    if (sim.stealthActive) {
      callbacks.toggleStealth?.();
    }
    if (showcaseState) {
      showcaseState.stealthBackstabActive = false;
      showcaseState.stealthBackstabTargetId = null;
    }
    cs.smoothAimX = target.x;
    cs.smoothAimY = target.y;
    cs.hasAimInit = true;
    cs.lastAimAngle = Math.atan2(target.y - sim.y, target.x - sim.x);
    callbacks.setAimTarget(target.x, target.y);

    cs.lockedTargetId = null;
    cs.targetLockElapsedSec = 0;
    result.engaging = true;
    result.aimingAtTarget = true;
    result.kiting = false;
    result.focus = false;
    result.sprintAllowed = false;
    result.targetId = target.id;
    result.stagingDeathActive = true;
    if (nearestDist > 26) {
      result.overrideTargetX = target.x;
      result.overrideTargetY = target.y;
    } else {
      result.overrideTargetX = sim.x;
      result.overrideTargetY = sim.y;
    }
    return result;
  }

  // 2. Boss Arena Railgun & Trap Opportunist
  const br: BossEncounterRuntime = sim.bossRuntime;
  if (
    sim.roomId === 'b2_elevator' &&
    br.apex.railgunDropped &&
    !br.apex.defeated
  ) {
    const rgX: number = br.apex.railgunX || 580;
    const rgY: number = br.apex.railgunY || 390;
    const dRg: number = Math.hypot(rgX - sim.x, rgY - sim.y);
    result.overrideTargetX = rgX;
    result.overrideTargetY = rgY;
    if (dRg <= 82 && cs.interactCooldown <= 0) {
      callbacks.triggerInteract();
      cs.interactCooldown = 0.4;
      result.interactTriggered = true;
      return result;
    }
  }

  const activeBoss: {
    kind: 'steam_valve' | 'cryo_vent' | 'shock_pylon';
    x: number;
    y: number;
  } | null =
    sim.roomId === 'b1_generator' && br.goliath.active && !br.goliath.defeated
      ? {kind: 'steam_valve', x: br.goliath.x, y: br.goliath.y}
      : sim.roomId === 'b2_cryolab' && br.hydra.active && !br.hydra.defeated
        ? {kind: 'cryo_vent', x: br.hydra.x, y: br.hydra.y}
        : sim.roomId === 'b2_elevator' &&
            br.apex.active &&
            !br.apex.defeated &&
            br.apex.mode !== 'OBLITERATED'
          ? {kind: 'shock_pylon', x: br.apex.x, y: br.apex.y}
          : null;

  let readyTrapTarget: {id: string; x: number; y: number; dist: number} | null =
    null;
  if (activeBoss) {
    for (let i: number = 0; i < br.traps.length; i++) {
      const trap = br.traps[i];
      if (
        trap.roomId !== sim.roomId ||
        trap.kind !== activeBoss.kind ||
        trap.cooldown > 0
      ) {
        continue;
      }
      const bossToTrap: number = Math.hypot(
        activeBoss.x - trap.x,
        activeBoss.y - trap.y,
      );
      if (bossToTrap <= 145) {
        readyTrapTarget = {
          id: trap.id,
          x: trap.x,
          y: trap.y,
          dist: Math.hypot(trap.x - sim.x, trap.y - sim.y),
        };
        break;
      }
    }
  }

  if (readyTrapTarget) {
    const trapInViewport: boolean = isTargetInViewport(
      readyTrapTarget.x,
      readyTrapTarget.y,
      sim,
    );
    const trapClearShot: boolean = hasClearShot(
      sim.x,
      sim.y,
      readyTrapTarget.x,
      readyTrapTarget.y,
      18,
      sim.occluders,
      sim.occluderCount ?? 0,
    );
    const trapWithinRange: boolean =
      readyTrapTarget.dist <= getWeaponEffectiveRange(sim.equippedWeapon);

    if (readyTrapTarget.dist <= 76 && cs.interactCooldown <= 0) {
      cs.lockedTargetId = null;
      cs.targetLockElapsedSec = 0;
      callbacks.triggerInteract();
      cs.interactCooldown = 0.45;
      result.interactTriggered = true;
    } else if (
      isFirearmStr(sim.equippedWeapon) &&
      (sim.weaponMags[sim.equippedWeapon] ?? 0) > 0 &&
      trapInViewport &&
      trapClearShot &&
      trapWithinRange
    ) {
      cs.targetLockElapsedSec =
        cs.lockedTargetId === readyTrapTarget.id
          ? cs.targetLockElapsedSec + dt
          : 0;
      cs.lockedTargetId = readyTrapTarget.id;

      const aimAlphaTrap: number = clampVal(dt * 18, 0.15, 1);
      if (!cs.hasAimInit) {
        cs.smoothAimX = readyTrapTarget.x;
        cs.smoothAimY = readyTrapTarget.y;
        cs.hasAimInit = true;
      } else {
        cs.smoothAimX += (readyTrapTarget.x - cs.smoothAimX) * aimAlphaTrap;
        cs.smoothAimY += (readyTrapTarget.y - cs.smoothAimY) * aimAlphaTrap;
      }
      cs.lastAimAngle = Math.atan2(
        cs.smoothAimY - sim.y,
        cs.smoothAimX - sim.x,
      );
      callbacks.setAimTarget(cs.smoothAimX, cs.smoothAimY);
      result.engaging = true;
      result.aimingAtTarget = true;
      result.focus = true;
      result.targetId = readyTrapTarget.id;
      if (
        cs.targetLockElapsedSec >= 0.15 &&
        sim.fireCooldown <= 0 &&
        sim.reloadTimer <= 0
      ) {
        fireAttackAndRecord();
      }
      return result;
    } else {
      cs.lockedTargetId = null;
      cs.targetLockElapsedSec = 0;
      result.overrideTargetX = readyTrapTarget.x;
      result.overrideTargetY = readyTrapTarget.y;
    }
  }

  // 2b. Technique Showcase: Stealth Backstab (`stealth_backstab`)
  if (
    tryExecuteStealthBackstabShowcase(
      ctx,
      callbacks,
      cs,
      showcaseState,
      result,
      fireAttackAndRecord,
    )
  ) {
    cs.lockedTargetId = null;
    cs.targetLockElapsedSec = 0;
    return result;
  }

  const hasLiveEnemyInRoom: boolean = sim.husks.some(
    (h: AutopilotHusk): boolean =>
      Boolean(h) &&
      h.roomId === sim.roomId &&
      h.state !== 'DEAD' &&
      !h.dead &&
      !h.dormant,
  );
  if (cs.lastRoomId !== sim.roomId) {
    cs.lastRoomId = sim.roomId;
    cs.wasEngagingInRoom = hasLiveEnemyInRoom;
  }

  // 3. Threat Assessment, Damageability Filters & Kiting
  const target: CombatTargetCandidate | null = findPrimaryCombatTarget(ctx);
  if (target) {
    cs.wasEngagingInRoom = true;
    result.engaging = true;
    result.targetId = target.id;

    tryShowcaseQuickTurnOnThreat(sim, callbacks, cs, showcaseState);

    // 4. Damageability Pre-Check & Smart Weapon Selection + Reloading
    let dmgInfo: TargetDamageabilityResult = computeTargetDamageability(
      target,
      sim,
    );
    selectCombatWeaponOrReload(
      ctx,
      callbacks,
      cs,
      target,
      showcaseState,
      dmgInfo.preferArmorBypassWeapon,
    );
    dmgInfo = computeTargetDamageability(target, sim);
    if (dmgInfo.avoidMelee && isMeleeWeaponId(sim.equippedWeapon)) {
      dmgInfo.canDamage = false;
    }

    const meleeOnlyAgainstAvoidMelee: boolean =
      dmgInfo.avoidMelee && isMeleeWeaponId(sim.equippedWeapon);

    const shouldKite: boolean =
      target.dist <= 96 ||
      target.isUrgentWindup ||
      (target.isB1Warden && target.dist <= 165) ||
      (meleeOnlyAgainstAvoidMelee && target.dist <= 155);

    if (shouldKite) {
      result.kiting = true;
      result.sprintAllowed = sim.stamina > 20;
      const kv: {kx: number; ky: number} = computeKiteVector(
        sim,
        target,
        room,
        cs,
        navState,
      );
      result.kiteMoveX = kv.kx;
      result.kiteMoveY = kv.ky;
    } else if (dmgInfo.preferFlank) {
      result.kiting = true;
      result.sprintAllowed = sim.stamina > 20;
      const fv: {kx: number; ky: number} = computeFlankVector(
        sim,
        target,
        room,
        cs,
        navState,
      );
      result.kiteMoveX = fv.kx;
      result.kiteMoveY = fv.ky;
    }

    // 4a. Viewport Visibility, Exact Raycast Bullet-LOS, Weapon Effective Range & 0.15s Lock-On
    const inViewport: boolean = isTargetInViewport(target.x, target.y, sim);
    const clearShot: boolean = hasClearShot(
      sim.x,
      sim.y,
      target.x,
      target.y,
      target.radius,
      sim.occluders,
      sim.occluderCount ?? 0,
    );
    const effectiveRange: number = getWeaponEffectiveRange(sim.equippedWeapon);
    const withinAttackRange: boolean = target.dist <= effectiveRange;

    if (!clearShot) {
      cs.lockedTargetId = null;
      cs.targetLockElapsedSec = 0;

      const blockingCrateId: string | null = findBlockingCrateBetween(
        sim,
        target,
        room,
      );
      if (blockingCrateId !== null) {
        result.attackedCrateId = trySmashNearbyCrate(
          ctx,
          callbacks,
          cs,
          room,
          showcaseState,
          fireAttackAndRecord,
          blockingCrateId,
        );
        result.engaging = false;
        return result;
      }

      if (inViewport) {
        result.engaging = false;
        result.focus = false;
        return result;
      }
    }

    if (inViewport && clearShot && withinAttackRange) {
      cs.targetLockElapsedSec =
        cs.lockedTargetId === target.id ? cs.targetLockElapsedSec + dt : 0;
      cs.lockedTargetId = target.id;
    } else {
      cs.lockedTargetId = null;
      cs.targetLockElapsedSec = 0;
    }

    const showcaseMode: boolean = Boolean(showcaseState?.showcaseMode);
    if (
      showcaseMode &&
      showcaseState &&
      isMeleeWeaponId(sim.equippedWeapon) &&
      !showcaseState.showcasedWeapons.has(sim.equippedWeapon) &&
      !result.kiting &&
      !target.isB1Warden &&
      !dmgInfo.avoidMelee &&
      target.dist > 56 &&
      target.dist <= 185 &&
      result.overrideTargetX === null
    ) {
      result.overrideTargetX = target.x;
      result.overrideTargetY = target.y;
    }

    // 4b. Technique Showcase Actions in Combat
    if (
      tryExecuteShowcaseTechnique(
        ctx,
        callbacks,
        cs,
        showcaseState,
        target,
        room,
      )
    ) {
      return result;
    }

    // 5. Aim-Only Pre-Sweep & Sightline-Gated Firing
    if (inViewport && clearShot && target.dist <= 440) {
      const aimAlpha: number = clampVal(dt * 18, 0.15, 1);
      if (!cs.hasAimInit) {
        cs.smoothAimX = target.x;
        cs.smoothAimY = target.y;
        cs.hasAimInit = true;
      } else {
        cs.smoothAimX += (target.x - cs.smoothAimX) * aimAlpha;
        cs.smoothAimY += (target.y - cs.smoothAimY) * aimAlpha;
      }
      cs.lastAimAngle = Math.atan2(
        cs.smoothAimY - sim.y,
        cs.smoothAimX - sim.x,
      );
      callbacks.setAimTarget(cs.smoothAimX, cs.smoothAimY);
      result.aimingAtTarget = true;
    } else if (result.kiting && cs.quickTurnHoldTimer <= 0) {
      const kiteAimX: number = sim.x + result.kiteMoveX * 140;
      const kiteAimY: number = sim.y + result.kiteMoveY * 140;
      const aimAlpha: number = clampVal(dt * 14, 0.15, 1);
      if (!cs.hasAimInit) {
        cs.smoothAimX = kiteAimX;
        cs.smoothAimY = kiteAimY;
        cs.hasAimInit = true;
      } else {
        cs.smoothAimX += (kiteAimX - cs.smoothAimX) * aimAlpha;
        cs.smoothAimY += (kiteAimY - cs.smoothAimY) * aimAlpha;
      }
      cs.lastAimAngle = Math.atan2(
        cs.smoothAimY - sim.y,
        cs.smoothAimX - sim.x,
      );
      callbacks.setAimTarget(cs.smoothAimX, cs.smoothAimY);
    }

    const activeIsFirearm: boolean = isFirearmStr(sim.equippedWeapon);
    const activeMag: number = activeIsFirearm
      ? (sim.weaponMags[sim.equippedWeapon] ?? 0)
      : 1;

    const lockOnReady: boolean =
      !activeIsFirearm || cs.targetLockElapsedSec >= 0.15;

    if (
      dmgInfo.canDamage &&
      inViewport &&
      clearShot &&
      withinAttackRange
    ) {
      result.focus =
        activeIsFirearm && (dmgInfo.requireFocus || !result.kiting);
      const focusSatisfied: boolean =
        !dmgInfo.requireFocus || !activeIsFirearm || sim.isFocusing;
      if (lockOnReady && focusSatisfied) {
        if (ctx.vatsActive && activeIsFirearm && activeMag > 0) {
          callbacks.triggerVatsExecute(target.id);
          if (showcaseState && sim.equippedWeapon !== 'unarmed') {
            showcaseState.showcasedWeapons.add(sim.equippedWeapon);
          }
        } else if (
          activeMag > 0 &&
          sim.fireCooldown <= 0 &&
          sim.reloadTimer <= 0
        ) {
          fireAttackAndRecord();
        }
      }
    }
    return result;
  } else {
    cs.lockedTargetId = null;
    cs.targetLockElapsedSec = 0;
  }
  if (!hasLiveEnemyInRoom && cs.wasEngagingInRoom) {
    if (
      showcaseState?.showcaseMode &&
      !showcaseState.showcasedTechniques.has('quick_turn') &&
      showcaseState.getActionCooldown() <= 0 &&
      !SAFE_ROOM_IDS.has(sim.roomId) &&
      callbacks.quickTurn
    ) {
      callbacks.quickTurn();
      showcaseState.showcasedTechniques.add('quick_turn');
      showcaseState.setActionCooldown(1.0);
      cs.quickTurnHoldTimer = 0.35;
    }
    cs.wasEngagingInRoom = false;
  } else if (hasLiveEnemyInRoom) {
    cs.wasEngagingInRoom = true;
  }

  // 6. Nearby Wooden Crate Smash
  result.attackedCrateId = trySmashNearbyCrate(
    ctx,
    callbacks,
    cs,
    room,
    showcaseState,
    fireAttackAndRecord,
  );
  return result;
}

// =============================================================================
// 4. CAMPAIGN OBJECTIVE RESOLVER (`1F -> B1 -> B2 -> ELEVATOR -> VICTORY`)
// =============================================================================

const HIGH_VALUE_ROOM_PICKUP_IDS: Set<string> = new Set<string>([
  'shotgun_riot',
  'smg_compact',
  'magnum_44',
  'rail_pistol',
  'grenade_launcher',
  'cryo_rifle',
  'cryo_heavy_rig',
  'aegis_disruptor',
  'smg_infinite',
  'vibro_blade',
  'overcharged_baton',
  'bolt_cutters',
  'silver_directors_key',
  'fuse_400a',
  'lithium_battery',
  'cryo_keycard',
  'unexposed_film_roll',
  'cryo_catalyst_base',
  'botanical_extract',
  'blue_herb',
  'necrogenesis_master_ledger',
]);

export function hasItemInInventoryOrKey(
  ctx: AutopilotContext,
  id: string,
): boolean {
  if (isKeyStr(id) && hasKeyItem(ctx.ownedKeyItems, id)) {
    return true;
  }
  if (isEmblemStr(id) && ctx.ownedEmblems.includes(id)) {
    return true;
  }
  if (
    ctx.inventory.some(
      (sl: AutopilotInventorySlot | null): boolean => sl?.itemId === id,
    )
  ) {
    return true;
  }
  if (isWeaponStr(id) && ctx.holsters.includes(id)) {
    return true;
  }
  return false;
}

export function getHotspotPos(
  roomId: string,
  hotspotId: string,
): {x: number; y: number} | null {
  const rm: RoomDef | undefined = getRoomDef(roomId);
  if (!rm) return null;
  const hs: InspectionHotspot | undefined = rm.hotspots.find(
    (h: InspectionHotspot): boolean => h.id === hotspotId,
  );
  return hs ? {x: hs.x, y: hs.y} : null;
}

export function findPickupInRoom(
  ctx: AutopilotContext,
  itemIds: readonly string[],
): AutopilotPickup | null {
  const wanted: Set<string> = new Set<string>(itemIds);
  let best: AutopilotPickup | null = null;
  let bestDist: number = Infinity;
  for (let i: number = 0; i < ctx.sim.pickups.length; i++) {
    const pk: AutopilotPickup | undefined = ctx.sim.pickups[i];
    if (!pk || pk.collected || pk.roomId !== ctx.sim.roomId) continue;
    if (!wanted.has(pk.itemId)) continue;
    const d: number = Math.hypot(pk.x - ctx.sim.x, pk.y - ctx.sim.y);
    if (d < bestDist) {
      bestDist = d;
      best = pk;
    }
  }
  return best;
}

export function findKeySpawnTarget(
  ctx: AutopilotContext,
  itemId: string,
): {roomId: string; x: number; y: number} | null {
  const wantedIds: readonly string[] = [itemId];
  const inCurRoom: AutopilotPickup | null = findPickupInRoom(ctx, wantedIds);
  if (inCurRoom) {
    return {roomId: inCurRoom.roomId, x: inCurRoom.x, y: inCurRoom.y};
  }
  const seeded: KeySpawnAssignment | undefined = ctx.puzzleConfig.keySpawns.find(
    (k: KeySpawnAssignment): boolean => k.itemId === itemId,
  );
  if (seeded) {
    return {roomId: seeded.roomId, x: seeded.x, y: seeded.y};
  }
  for (let i: number = 0; i < ctx.sim.pickups.length; i++) {
    const pk: AutopilotPickup | undefined = ctx.sim.pickups[i];
    if (!pk || pk.collected || pk.itemId !== itemId) continue;
    return {roomId: pk.roomId, x: pk.x, y: pk.y};
  }
  return null;
}

function hasWeaponEquippedOrCarried(
  ctx: AutopilotContext,
  weaponId: string,
): boolean {
  return (
    ctx.holsters.includes(weaponId) ||
    ctx.inventory.some(
      (sl: AutopilotInventorySlot | null): boolean => sl?.itemId === weaponId,
    ) ||
    ctx.storage.some(
      (sl: AutopilotInventorySlot | null): boolean => sl?.itemId === weaponId,
    )
  );
}

function hasEmblemAnywhere(
  ctx: AutopilotContext,
  emblemId: string,
): boolean {
  return (
    ctx.ownedEmblems.includes(emblemId) ||
    ctx.inventory.some(
      (sl: AutopilotInventorySlot | null): boolean => sl?.itemId === emblemId,
    ) ||
    ctx.storage.some(
      (sl: AutopilotInventorySlot | null): boolean => sl?.itemId === emblemId,
    )
  );
}

function canCollectWorldPickup(
  ctx: AutopilotContext,
  pk: AutopilotPickup,
): boolean {
  const id: string = pk.itemId;
  if (
    isKeyStr(id) ||
    isEmblemStr(id) ||
    INSTANT_UPGRADE_ITEM_IDS.has(id) ||
    id === 'glass_bottle'
  ) {
    return true;
  }
  if (isWeaponStr(id)) {
    if (!canEquipStr(ctx.operativeId, id)) return false;
    if (hasWeaponEquippedOrCarried(ctx, id)) return false;
    const hasOpenHolster: boolean = ctx.holsters.some(
      (h: string | null): boolean => h === null,
    );
    if (hasOpenHolster) return true;
    return ctx.inventory.some(
      (sl: AutopilotInventorySlot | null): boolean => sl === null,
    );
  }
  const meta: ItemMetadata | undefined = ITEM_META_MAP[id];
  if (meta?.stackable) {
    const canStack: boolean = ctx.inventory.some(
      (sl: AutopilotInventorySlot | null): boolean =>
        sl !== null && sl.itemId === id && sl.quantity < meta.maxStack,
    );
    if (canStack) return true;
  }
  return ctx.inventory.some(
    (sl: AutopilotInventorySlot | null): boolean => sl === null,
  );
}

function getNearestThreatDistInRoom(ctx: AutopilotContext): number {
  const sim: AutopilotSimSnapshot = ctx.sim;
  let nearest: number = Infinity;
  for (let i: number = 0; i < sim.husks.length; i++) {
    const h: AutopilotHusk | undefined = sim.husks[i];
    if (!h || h.roomId !== sim.roomId) continue;
    if (h.state === 'DEAD' || h.state === 'DOWNED_KNEE' || h.dormant) continue;
    const d: number = Math.hypot(h.x - sim.x, h.y - sim.y);
    if (h.state === 'PLAYING_DEAD' && d > 210) continue;
    if (d < nearest) nearest = d;
  }
  const br: BossEncounterRuntime = sim.bossRuntime;
  if (
    sim.roomId === 'b1_generator' &&
    br.goliath.active &&
    !br.goliath.defeated
  ) {
    nearest = Math.min(
      nearest,
      Math.hypot(br.goliath.x - sim.x, br.goliath.y - sim.y),
    );
  }
  if (sim.roomId === 'b2_cryolab' && br.hydra.active && !br.hydra.defeated) {
    nearest = Math.min(
      nearest,
      Math.hypot(br.hydra.x - sim.x, br.hydra.y - sim.y),
    );
  }
  if (
    sim.roomId === 'b2_elevator' &&
    br.apex.active &&
    !br.apex.defeated &&
    br.apex.mode !== 'OBLITERATED'
  ) {
    nearest = Math.min(
      nearest,
      Math.hypot(br.apex.x - sim.x, br.apex.y - sim.y),
    );
  }
  return nearest;
}

function isRoomReachableFromCurrent(
  ctx: AutopilotContext,
  targetRoomId: string,
): boolean {
  if (ctx.sim.roomId === targetRoomId) return true;
  return findNextRoomTowards(ctx.sim.roomId, targetRoomId, ctx) !== null;
}

function findReachablePickupAcrossRooms(
  ctx: AutopilotContext,
  itemIds: readonly string[],
  roomPreferenceOrder?: readonly string[],
): AutopilotPickup | null {
  const wanted: Set<string> = new Set<string>(itemIds);
  const candidates: AutopilotPickup[] = [];
  for (let i: number = 0; i < ctx.sim.pickups.length; i++) {
    const pk: AutopilotPickup | undefined = ctx.sim.pickups[i];
    if (!pk || pk.collected || !wanted.has(pk.itemId)) continue;
    if (!canCollectWorldPickup(ctx, pk)) continue;
    if (!isRoomReachableFromCurrent(ctx, pk.roomId)) continue;
    candidates.push(pk);
  }
  if (candidates.length === 0) return null;
  if (roomPreferenceOrder && roomPreferenceOrder.length > 0) {
    for (let r: number = 0; r < roomPreferenceOrder.length; r++) {
      const targetRm: string = roomPreferenceOrder[r];
      const match: AutopilotPickup | undefined = candidates.find(
        (c: AutopilotPickup): boolean => c.roomId === targetRm,
      );
      if (match) return match;
    }
  }
  return candidates[0];
}

function navigateToRoomTarget(
  targetRoomId: string,
  label: string,
  targetX?: number,
  targetY?: number,
  targetId?: string,
  kind: AutopilotGoalKind = 'INTERACT_WORLD',
): AutopilotGoal {
  return {
    kind,
    label,
    targetRoomId,
    targetX,
    targetY,
    targetId,
  };
}

function navigateToHotspot(
  roomId: string,
  hotspotId: string,
  label: string,
  fallbackX?: number,
  fallbackY?: number,
): AutopilotGoal {
  const pos: {x: number; y: number} | null = getHotspotPos(roomId, hotspotId);
  return {
    kind: 'INTERACT_WORLD',
    label,
    targetRoomId: roomId,
    targetX: pos?.x ?? fallbackX,
    targetY: pos?.y ?? fallbackY,
    targetId: hotspotId,
  };
}

export interface ResolveObjectiveOptions {
  mode?: AutopilotMode;
  showcasedTechniques?: ReadonlySet<string>;
  showcasedWeapons?: ReadonlySet<string>;
  isSkipped?: (id: string) => boolean;
  deathShowcaseArmed?: boolean;
  deathShowcaseDone?: boolean;
}

interface ResolvedObjectiveCtxOpts {
  isShowcaseMode: boolean;
  showcasedTechniques?: ReadonlySet<string>;
  showcasedWeapons?: ReadonlySet<string>;
  isSkipped: (id: string) => boolean;
  deathShowcaseArmed: boolean;
  deathShowcaseDone: boolean;
}

function resolveImmediatePickupOrLoreGoal(
  ctx: AutopilotContext,
  nearestThreatDist: number,
): AutopilotGoal | null {
  const sim: AutopilotSimSnapshot = ctx.sim;
  const roomId: string = sim.roomId;

  let bestHighPickup: AutopilotPickup | null = null;
  let bestHighDist: number = Infinity;
  let bestOpportunisticPickup: AutopilotPickup | null = null;
  let bestOppDist: number = Infinity;

  for (let i: number = 0; i < sim.pickups.length; i++) {
    const pk: AutopilotPickup | undefined = sim.pickups[i];
    if (!pk || pk.collected || pk.roomId !== roomId) continue;
    if (!canCollectWorldPickup(ctx, pk)) continue;
    const dist: number = Math.hypot(pk.x - sim.x, pk.y - sim.y);

    const isHighPriority: boolean =
      isKeyStr(pk.itemId) ||
      isEmblemStr(pk.itemId) ||
      HIGH_VALUE_ROOM_PICKUP_IDS.has(pk.itemId);

    if (isHighPriority && dist < 320 && nearestThreatDist > 95) {
      if (dist < bestHighDist) {
        bestHighDist = dist;
        bestHighPickup = pk;
      }
      continue;
    }

    if (dist < 190 && nearestThreatDist > 160) {
      const cat: ItemMetadata['category'] | undefined =
        ITEM_META_MAP[pk.itemId]?.category;
      const isOpportunistic: boolean =
        cat === 'ammo' ||
        cat === 'healing' ||
        cat === 'upgrade' ||
        cat === 'throwable' ||
        pk.itemId === 'glass_bottle' ||
        pk.itemId === 'lithium_battery';
      if (isOpportunistic && dist < bestOppDist) {
        bestOppDist = dist;
        bestOpportunisticPickup = pk;
      }
    }
  }

  if (bestHighPickup) {
    return {
      kind: 'INTERACT_WORLD',
      label: `PICKUP_${bestHighPickup.itemId.toUpperCase()}`,
      targetRoomId: roomId,
      targetX: bestHighPickup.x,
      targetY: bestHighPickup.y,
      targetId: bestHighPickup.id,
    };
  }

  if (bestOpportunisticPickup) {
    return {
      kind: 'INTERACT_WORLD',
      label: `LOOT_${bestOpportunisticPickup.itemId.toUpperCase()}`,
      targetRoomId: roomId,
      targetX: bestOpportunisticPickup.x,
      targetY: bestOpportunisticPickup.y,
      targetId: bestOpportunisticPickup.id,
    };
  }

  if (nearestThreatDist > 160) {
    let bestLore: AutopilotLoreCollectible | null = null;
    let bestLoreDist: number = Infinity;
    for (let i: number = 0; i < sim.loreCollectibles.length; i++) {
      const lc: AutopilotLoreCollectible | undefined = sim.loreCollectibles[i];
      if (!lc || lc.collected || lc.roomId !== roomId) continue;
      const d: number = Math.hypot(lc.x - sim.x, lc.y - sim.y);
      if (d < 190 && d < bestLoreDist) {
        bestLoreDist = d;
        bestLore = lc;
      }
    }
    if (bestLore) {
      return {
        kind: 'INTERACT_WORLD',
        label: `LORE_${bestLore.loreId.toUpperCase()}`,
        targetRoomId: roomId,
        targetX: bestLore.x,
        targetY: bestLore.y,
        targetId: bestLore.id,
      };
    }
  }

  return null;
}

function resolveActiveEmergencyGoal(
  ctx: AutopilotContext,
): AutopilotGoal | null {
  const sim: AutopilotSimSnapshot = ctx.sim;
  const roomId: string = sim.roomId;

  if (sim.b1AirlockPhase === 'BATTERY_WAVE') {
    return {
      kind: 'COMBAT',
      label: 'SURVIVE_B1_AIRLOCK_WAVE',
      targetRoomId: 'b1_airlock',
      targetX: 460,
      targetY: 380,
      targetId: 'b1_airlock_wave',
    };
  }
  if (
    sim.b1AirlockPhase === 'OXYGEN_COUNTDOWN' &&
    sim.partnerState !== 'LOST'
  ) {
    if (
      hasItemInInventoryOrKey(ctx, 'fuse_400a') ||
      hasItemInInventoryOrKey(ctx, 'lithium_battery')
    ) {
      return navigateToHotspot(
        'b1_airlock',
        'hs_b101_airlock_panel',
        'RESCUE_B1_AIRLOCK_PANEL',
        850,
        385,
      );
    }
    const batteryIds: readonly string[] = ['lithium_battery'];
    const batteryPrefRooms: readonly string[] = [
      'b1_airlock',
      'b1_duct',
      'b1_freight_lobby',
      'b1_darkroom',
    ];
    const localOrDuctBattery: AutopilotPickup | null =
      findReachablePickupAcrossRooms(ctx, batteryIds, batteryPrefRooms);
    if (localOrDuctBattery) {
      return navigateToRoomTarget(
        localOrDuctBattery.roomId,
        'FETCH_AIRLOCK_BATTERY',
        localOrDuctBattery.x,
        localOrDuctBattery.y,
        localOrDuctBattery.id,
      );
    }
    const fuseTarget: {roomId: string; x: number; y: number} | null =
      findKeySpawnTarget(ctx, 'fuse_400a');
    if (fuseTarget && isRoomReachableFromCurrent(ctx, fuseTarget.roomId)) {
      return navigateToRoomTarget(
        fuseTarget.roomId,
        'FETCH_AIRLOCK_FUSE_400A',
        fuseTarget.x,
        fuseTarget.y,
        'fuse_400a',
      );
    }
  }

  if (
    roomId === 'b1_operating_theater' &&
    sim.b1TheaterPhase === 'ACTIVE_WINDOW'
  ) {
    const warden: AutopilotHusk | undefined = sim.husks.find(
      (h: AutopilotHusk): boolean =>
        h.roomId === 'b1_operating_theater' &&
        h.variant === 'bio_warden' &&
        h.state !== 'DEAD',
    );
    return {
      kind: 'COMBAT',
      label: 'RESCUE_B1_THEATER_PARTNER',
      targetRoomId: 'b1_operating_theater',
      targetX: warden?.x ?? 560,
      targetY: warden?.y ?? 250,
      targetId: warden?.id ?? 'bio_warden_stalker',
    };
  }

  if (sim.b207AcidCheckPhase === 'DOWNED_ACID') {
    const hasAcidCureInBag: boolean = ctx.inventory.some(
      (sl: AutopilotInventorySlot | null): boolean =>
        sl !== null &&
        (sl.itemId === 'blue_herb' ||
          sl.itemId === 'antidote_gel' ||
          sl.itemId === 'full_biogel'),
    );
    if (hasAcidCureInBag) {
      return {
        kind: 'INTERACT_WORLD',
        label: 'STABILIZE_B207_PARTNER',
        targetRoomId: 'b2_tunnels',
        targetX: 904,
        targetY: 472,
        targetId: 'b207_downed_partner',
      };
    }
    const cureInStorage: boolean = ctx.storage.some(
      (sl: AutopilotInventorySlot | null): boolean =>
        sl !== null &&
        (sl.itemId === 'blue_herb' ||
          sl.itemId === 'antidote_gel' ||
          sl.itemId === 'full_biogel'),
    );
    if (cureInStorage) {
      return navigateToHotspot(
        'b2_saferoom',
        'hs_b2s_chest',
        'WITHDRAW_B207_ANTIDOTE',
        202,
        190,
      );
    }
    const cureIds: readonly string[] = [
      'blue_herb',
      'antidote_gel',
      'full_biogel',
    ];
    const curePrefRooms: readonly string[] = [
      'b2_tunnels',
      'b2_saferoom',
      'b2_reagent_store',
      'b2_ventilation_bay',
      'b2_cryo_vault',
    ];
    const curePickup: AutopilotPickup | null = findReachablePickupAcrossRooms(
      ctx,
      cureIds,
      curePrefRooms,
    );
    if (curePickup) {
      return navigateToRoomTarget(
        curePickup.roomId,
        'FETCH_B207_ANTIDOTE',
        curePickup.x,
        curePickup.y,
        curePickup.id,
      );
    }
    return {
      kind: 'INTERACT_WORLD',
      label: 'STABILIZE_B207_PARTNER',
      targetRoomId: 'b2_tunnels',
      targetX: 904,
      targetY: 472,
      targetId: 'b207_downed_partner',
    };
  }

  if (roomId === 'b2_reactor' && sim.b213SnarePhase === 'SNARED') {
    return {
      kind: 'COMBAT',
      label: 'SEVER_B213_SNARE_CYST',
      targetRoomId: 'b2_reactor',
      targetX: B213_SNARE_CYST_POS.x,
      targetY: B213_SNARE_CYST_POS.y,
      targetId: 'b213_snare_cyst',
    };
  }

  const br: BossEncounterRuntime = sim.bossRuntime;
  if (roomId === 'b1_generator' && !br.goliath.defeated) {
    return {
      kind: 'COMBAT',
      label: 'BOSS_GOLIATH',
      targetRoomId: 'b1_generator',
      targetX: br.goliath.x,
      targetY: br.goliath.y,
      targetId: 'boss_goliath',
    };
  }
  if (roomId === 'b2_cryolab' && !br.hydra.defeated) {
    return {
      kind: 'COMBAT',
      label: 'BOSS_BOTANICAL_HYDRA',
      targetRoomId: 'b2_cryolab',
      targetX: br.hydra.x,
      targetY: br.hydra.y,
      targetId: 'boss_hydra',
    };
  }
  if (roomId === 'b2_reactor' && sim.b213SiegePhase === 'ACTIVE') {
    const activeTendril: ReactorTendrilNode | undefined = sim.b213Tendrils.find(
      (t: ReactorTendrilNode): boolean => t.active,
    );
    return {
      kind: 'COMBAT',
      label: 'SURVIVE_B213_CORE_SIEGE',
      targetRoomId: 'b2_reactor',
      targetX: activeTendril?.cystX ?? 710,
      targetY: activeTendril?.cystY ?? 675,
      targetId: activeTendril?.id ?? 'b213_core_siege',
    };
  }
  if (roomId === 'b2_elevator' && !br.apex.defeated) {
    if (br.apex.railgunDropped && br.apex.mode !== 'OBLITERATED') {
      return {
        kind: 'INTERACT_WORLD',
        label: 'FIRE_CEILING_RAILGUN',
        targetRoomId: 'b2_elevator',
        targetX: br.apex.railgunX || 580,
        targetY: br.apex.railgunY || 390,
        targetId: 'railgun_climax',
      };
    }
    return {
      kind: 'COMBAT',
      label: 'BOSS_APEX_BIO_WARDEN',
      targetRoomId: 'b2_elevator',
      targetX: br.apex.x,
      targetY: br.apex.y,
      targetId: 'boss_apex_warden',
    };
  }

  return null;
}

export function resolveShowcaseDetourGoal(
  ctx: AutopilotContext,
  phase:
    | '1F_BREAKROOM'
    | '1F_CRYO_RIFLE'
    | 'B1_WEAPONS'
    | 'B1_FILM_WAIT'
    | 'B2_LAUNCHER'
    | 'DEATH_SHOWCASE',
  opts: ResolvedObjectiveCtxOpts,
): AutopilotGoal | null {
  if (!opts.isShowcaseMode) return null;
  const sim: AutopilotSimSnapshot = ctx.sim;
  const roomId: string = sim.roomId;

  if (phase === 'DEATH_SHOWCASE') {
    if (
      !opts.deathShowcaseArmed ||
      opts.deathShowcaseDone ||
      !ctx.hasSavedSnapshot
    ) {
      return null;
    }
    const livingHere: boolean = sim.husks.some((h: AutopilotEnemy): boolean =>
      isLivingNonBossEnemy(h, roomId),
    );
    if (livingHere) {
      return null;
    }

    const preferredRooms: readonly string[] = [
      'security',
      'f1_quarantine',
      'medical',
      'atrium',
      'f1_toolshed',
      'greenhouse',
      'f1_pharmacy',
      'f1_armory',
      'reception',
    ];
    const hasLivingInRoom = (targetRm: string): boolean =>
      sim.husks.some((h: AutopilotEnemy): boolean =>
        isLivingNonBossEnemy(h, targetRm),
      );
    const roomCenter = (targetRm: string): {x: number; y: number} => {
      const def: RoomDef | undefined = getRoomDef(targetRm);
      return def
        ? {x: def.width * 0.5, y: def.height * 0.5}
        : {x: 560, y: 360};
    };

    for (let i: number = 0; i < preferredRooms.length; i++) {
      const candRm: string = preferredRooms[i];
      if (
        !sim.visitedSet.has(candRm) &&
        hasLivingInRoom(candRm) &&
        isRoomReachableFromCurrent(ctx, candRm)
      ) {
        const pt: {x: number; y: number} = roomCenter(candRm);
        return navigateToRoomTarget(
          candRm,
          `STAGE_DEATH_${candRm.toUpperCase()}`,
          pt.x,
          pt.y,
          candRm,
          'NAVIGATE_ROOM',
        );
      }
    }

    for (let i: number = 0; i < preferredRooms.length; i++) {
      const candRm: string = preferredRooms[i];
      if (hasLivingInRoom(candRm) && isRoomReachableFromCurrent(ctx, candRm)) {
        const pt: {x: number; y: number} = roomCenter(candRm);
        return navigateToRoomTarget(
          candRm,
          `STAGE_DEATH_${candRm.toUpperCase()}`,
          pt.x,
          pt.y,
          candRm,
          'NAVIGATE_ROOM',
        );
      }
    }

    for (let i: number = 0; i < sim.husks.length; i++) {
      const h: AutopilotEnemy | undefined = sim.husks[i];
      if (
        h &&
        isLivingNonBossEnemy(h, h.roomId) &&
        isRoomReachableFromCurrent(ctx, h.roomId)
      ) {
        return navigateToRoomTarget(
          h.roomId,
          `STAGE_DEATH_${h.roomId.toUpperCase()}`,
          h.x,
          h.y,
          h.roomId,
          'NAVIGATE_ROOM',
        );
      }
    }

    return null;
  }

  if (phase === '1F_BREAKROOM') {
    const curFloor: FloorId | undefined = (sim.room ?? getRoomDef(roomId))?.floor;
    const crtSaveTriggerReached: boolean =
      sim.lockerUnlocked ||
      hasItemInInventoryOrKey(ctx, 'bolt_cutters') ||
      roomId === 'f1_pharmacy' ||
      sim.visitedSet.has('f1_pharmacy');
    const hasSaveDiskInBag: boolean = countItemStr(ctx.inventory, 'save_disk') > 0;
    const hasSaveDiskInVault: boolean = countItemStr(ctx.storage, 'save_disk') > 0;
    const canSaveAtCrt: boolean =
      ctx.difficulty === 'standard' || hasSaveDiskInBag || hasSaveDiskInVault;

    if (
      curFloor === '1F' &&
      crtSaveTriggerReached &&
      canSaveAtCrt &&
      !opts.showcasedTechniques?.has('crt_save') &&
      !opts.isSkipped('hs_brk_terminal') &&
      isRoomReachableFromCurrent(ctx, 'breakroom')
    ) {
      if (
        roomId === 'breakroom' &&
        ((!opts.showcasedTechniques?.has('vault_transfer') &&
          !opts.isSkipped('hs_brk_chest')) ||
          (ctx.difficulty !== 'standard' &&
            !hasSaveDiskInBag &&
            hasSaveDiskInVault))
      ) {
        return navigateToHotspot(
          'breakroom',
          'hs_brk_chest',
          'BREAKROOM_VAULT_TRANSFER',
          212,
          192,
        );
      }
      return navigateToHotspot(
        'breakroom',
        'hs_brk_terminal',
        'SHOWCASE_1F02_CRT_SAVE',
        750,
        195,
      );
    }
    return null;
  }

  if (phase === '1F_CRYO_RIFLE') {
    if (
      !hasWeaponEquippedOrCarried(ctx, 'cryo_rifle') &&
      !opts.showcasedWeapons?.has('cryo_rifle')
    ) {
      const cryoPickup: AutopilotPickup | undefined = sim.pickups.find(
        (pk: AutopilotPickup): boolean =>
          !pk.collected &&
          pk.roomId === 'f1_pharmacy' &&
          (pk.id === 'pk_f107_cryo_rifle' || pk.itemId === 'cryo_rifle'),
      );
      if (
        cryoPickup &&
        canCollectWorldPickup(ctx, cryoPickup) &&
        !opts.isSkipped(cryoPickup.id) &&
        isRoomReachableFromCurrent(ctx, 'f1_pharmacy')
      ) {
        return navigateToRoomTarget(
          'f1_pharmacy',
          'CLAIM_1F07_CRYO_RIFLE',
          cryoPickup.x,
          cryoPickup.y,
          cryoPickup.id,
        );
      }
    }
    return null;
  }

  if (phase === 'B1_WEAPONS') {
    if (
      !opts.showcasedWeapons?.has('magnum_44') &&
      !hasWeaponEquippedOrCarried(ctx, 'magnum_44')
    ) {
      if (!sim.surveillanceSafeUnlocked) {
        if (!sim.b1FilmDeveloped) {
          if (sim.b1FilmDevelopPhase === 'READY') {
            return navigateToHotspot(
              'b1_darkroom',
              'hs_drk_photos',
              'COLLECT_DEVELOPED_VAULT_PHOTO',
              173,
              460,
            );
          }
          if (sim.b1FilmDevelopPhase === 'IDLE') {
            if (!hasItemInInventoryOrKey(ctx, 'unexposed_film_roll')) {
              const filmTarget: {roomId: string; x: number; y: number} | null =
                findKeySpawnTarget(ctx, 'unexposed_film_roll');
              if (
                filmTarget &&
                !opts.isSkipped('unexposed_film_roll') &&
                isRoomReachableFromCurrent(ctx, filmTarget.roomId)
              ) {
                return navigateToRoomTarget(
                  filmTarget.roomId,
                  'FETCH_UNEXPOSED_FILM_ROLL',
                  filmTarget.x,
                  filmTarget.y,
                  'unexposed_film_roll',
                );
              }
            } else if (
              !opts.isSkipped('hs_drk_photos') &&
              isRoomReachableFromCurrent(ctx, 'b1_darkroom')
            ) {
              return navigateToHotspot(
                'b1_darkroom',
                'hs_drk_photos',
                'DEVELOP_SURVEILLANCE_FILM',
                173,
                460,
              );
            }
          }
        } else if (
          !opts.isSkipped('hs_arm_surv_safe') &&
          isRoomReachableFromCurrent(ctx, 'b1_archive_vault')
        ) {
          return navigateToHotspot(
            'b1_archive_vault',
            'hs_arm_surv_safe',
            'SOLVE_B110_ARCHIVE_SAFE',
            490,
            276,
          );
        }
      } else {
        const safeMagPickup: AutopilotPickup | undefined = sim.pickups.find(
          (pk: AutopilotPickup): boolean =>
            !pk.collected &&
            pk.roomId === 'b1_archive_vault' &&
            pk.itemId === 'magnum_44',
        );
        if (
          safeMagPickup &&
          canCollectWorldPickup(ctx, safeMagPickup) &&
          !opts.isSkipped(safeMagPickup.id) &&
          isRoomReachableFromCurrent(ctx, 'b1_archive_vault')
        ) {
          return navigateToRoomTarget(
            'b1_archive_vault',
            'CLAIM_B110_MAGNUM_44',
            safeMagPickup.x,
            safeMagPickup.y,
            safeMagPickup.id,
          );
        }
      }
    }

    if (isRoomReachableFromCurrent(ctx, 'b1_watchpost')) {
      const watchpostWeaponPickup: AutopilotPickup | undefined =
        sim.pickups.find(
          (pk: AutopilotPickup): boolean =>
            !pk.collected &&
            pk.roomId === 'b1_watchpost' &&
            pk.id === 'pk_b1a_shotgun',
        );
      if (
        watchpostWeaponPickup &&
        canEquipStr(ctx.operativeId, watchpostWeaponPickup.itemId) &&
        !hasWeaponEquippedOrCarried(ctx, watchpostWeaponPickup.itemId) &&
        !opts.showcasedWeapons?.has(watchpostWeaponPickup.itemId) &&
        canCollectWorldPickup(ctx, watchpostWeaponPickup) &&
        !opts.isSkipped(watchpostWeaponPickup.id)
      ) {
        return navigateToRoomTarget(
          'b1_watchpost',
          `CLAIM_B109_${watchpostWeaponPickup.itemId.toUpperCase()}`,
          watchpostWeaponPickup.x,
          watchpostWeaponPickup.y,
          watchpostWeaponPickup.id,
        );
      }
      if (
        !sim.inspectedSet.has('hs_arm_zapping_1') &&
        !opts.isSkipped('hs_arm_zapping_1')
      ) {
        return navigateToHotspot(
          'b1_watchpost',
          'hs_arm_zapping_1',
          'CLAIM_B109_ZAPPING_LOCKER_1',
          940,
          236,
        );
      }
    }
    return null;
  }

  if (phase === 'B1_FILM_WAIT') {
    if (
      !opts.showcasedWeapons?.has('magnum_44') &&
      !hasWeaponEquippedOrCarried(ctx, 'magnum_44') &&
      !sim.surveillanceSafeUnlocked &&
      !sim.b1FilmDeveloped &&
      sim.b1FilmDevelopPhase === 'DEVELOPING' &&
      !opts.isSkipped('hs_drk_photos') &&
      isRoomReachableFromCurrent(ctx, 'b1_darkroom')
    ) {
      return navigateToHotspot(
        'b1_darkroom',
        'hs_drk_photos',
        'WAIT_DARKROOM_FILM_BATH',
        173,
        460,
      );
    }
    return null;
  }

  if (phase === 'B2_LAUNCHER') {
    if (
      !hasWeaponEquippedOrCarried(ctx, 'grenade_launcher') &&
      !opts.showcasedWeapons?.has('grenade_launcher')
    ) {
      const launcherPickup: AutopilotPickup | undefined = sim.pickups.find(
        (pk: AutopilotPickup): boolean =>
          !pk.collected &&
          pk.roomId === 'b2_cryolab' &&
          (pk.id === 'pk_b2c_launcher' || pk.itemId === 'grenade_launcher'),
      );
      if (
        launcherPickup &&
        canCollectWorldPickup(ctx, launcherPickup) &&
        !opts.isSkipped(launcherPickup.id) &&
        isRoomReachableFromCurrent(ctx, 'b2_cryolab')
      ) {
        return navigateToRoomTarget(
          'b2_cryolab',
          'CLAIM_B205_GRENADE_LAUNCHER',
          launcherPickup.x,
          launcherPickup.y,
          launcherPickup.id,
        );
      }
    }
    return null;
  }

  return null;
}

function resolveF1CampaignGoal(
  ctx: AutopilotContext,
  opts: ResolvedObjectiveCtxOpts,
): AutopilotGoal | null {
  const sim: AutopilotSimSnapshot = ctx.sim;
  if (sim.statueSolved) return null;

  if (!sim.lockerUnlocked) {
    return navigateToHotspot(
      'medical',
      'hs_med_locker',
      'SOLVE_1F06_LOCKER',
      1175,
      190,
    );
  }

  const breakroomGoal: AutopilotGoal | null = resolveShowcaseDetourGoal(
    ctx,
    '1F_BREAKROOM',
    opts,
  );
  if (breakroomGoal) return breakroomGoal;

  if (
    hasItemInInventoryOrKey(ctx, 'armory_code_1f') &&
    isRoomReachableFromCurrent(ctx, 'f1_armory')
  ) {
    const armoryTierPickup: AutopilotPickup | undefined = sim.pickups.find(
      (pk: AutopilotPickup): boolean =>
        !pk.collected &&
        pk.roomId === 'f1_armory' &&
        !opts.isSkipped(pk.id) &&
        ((pk.itemId === 'shotgun_riot' &&
          canEquipStr(ctx.operativeId, 'shotgun_riot') &&
          !hasWeaponEquippedOrCarried(ctx, 'shotgun_riot') &&
          !hasWeaponEquippedOrCarried(ctx, 'smg_compact') &&
          canCollectWorldPickup(ctx, pk)) ||
          (pk.itemId === 'smg_compact' &&
            canEquipStr(ctx.operativeId, 'smg_compact') &&
            !hasWeaponEquippedOrCarried(ctx, 'shotgun_riot') &&
            !hasWeaponEquippedOrCarried(ctx, 'smg_compact') &&
            canCollectWorldPickup(ctx, pk)) ||
          (ctx.difficulty === 'nightmare' &&
            pk.itemId === 'silver_directors_key' &&
            !hasItemInInventoryOrKey(ctx, 'silver_directors_key'))),
    );
    if (armoryTierPickup) {
      return navigateToRoomTarget(
        'f1_armory',
        `CLAIM_1F11_${armoryTierPickup.itemId.toUpperCase()}`,
        armoryTierPickup.x,
        armoryTierPickup.y,
        armoryTierPickup.id,
      );
    }
  }

  if (!sim.vinePodWithered) {
    if (!hasItemInInventoryOrKey(ctx, 'f1_herbicide_spray')) {
      if (!hasItemInInventoryOrKey(ctx, 'f1_herbicide_reagent')) {
        const reagentTarget: {roomId: string; x: number; y: number} | null =
          findKeySpawnTarget(ctx, 'f1_herbicide_reagent');
        if (
          reagentTarget &&
          isRoomReachableFromCurrent(ctx, reagentTarget.roomId)
        ) {
          return navigateToRoomTarget(
            reagentTarget.roomId,
            'FETCH_F1_HERBICIDE_REAGENT',
            reagentTarget.x,
            reagentTarget.y,
            'f1_herbicide_reagent',
          );
        }
      } else {
        return navigateToHotspot(
          'medical',
          'hs_f106_mixing_bench',
          'MIX_F1_HERBICIDE_SPRAY',
          275,
          195,
        );
      }
    } else {
      return navigateToHotspot(
        'f1_toolshed',
        'hs_f103_vine_pod',
        'WITHER_1F03_VINE_POD',
        265,
        330,
      );
    }
  }

  if (!sim.directorSafeUnlocked) {
    if (!hasItemInInventoryOrKey(ctx, 'silver_directors_key')) {
      const keyTarget: {roomId: string; x: number; y: number} | null =
        findKeySpawnTarget(ctx, 'silver_directors_key');
      if (keyTarget && isRoomReachableFromCurrent(ctx, keyTarget.roomId)) {
        return navigateToRoomTarget(
          keyTarget.roomId,
          'FETCH_SILVER_DIRECTORS_KEY',
          keyTarget.x,
          keyTarget.y,
          'silver_directors_key',
        );
      }
    } else {
      return navigateToHotspot(
        'f1_study',
        'hs_f109_wall_safe',
        'SOLVE_1F09_DIRECTOR_SAFE',
        865,
        215,
      );
    }
  }

  if (!sim.pharmacyVaultOpened) {
    if (!hasItemInInventoryOrKey(ctx, 'bolt_cutters')) {
      const cuttersTarget: {roomId: string; x: number; y: number} | null =
        findKeySpawnTarget(ctx, 'bolt_cutters');
      if (
        cuttersTarget &&
        isRoomReachableFromCurrent(ctx, cuttersTarget.roomId)
      ) {
        return navigateToRoomTarget(
          cuttersTarget.roomId,
          'FETCH_BOLT_CUTTERS',
          cuttersTarget.x,
          cuttersTarget.y,
          'bolt_cutters',
        );
      }
    } else {
      const cryoGoal: AutopilotGoal | null = resolveShowcaseDetourGoal(
        ctx,
        '1F_CRYO_RIFLE',
        opts,
      );
      if (cryoGoal) return cryoGoal;
      return navigateToHotspot(
        'f1_pharmacy',
        'hs_f107_pharmacy_vault',
        'OPEN_1F07_PHARMACY_VAULT',
        480,
        220,
      );
    }
  } else if (sim.roomId === 'f1_pharmacy') {
    const cryoGoal: AutopilotGoal | null = resolveShowcaseDetourGoal(
      ctx,
      '1F_CRYO_RIFLE',
      opts,
    );
    if (cryoGoal) return cryoGoal;
  }

  if (
    hasEmblemAnywhere(ctx, 'emblem_sun') &&
    hasEmblemAnywhere(ctx, 'emblem_moon') &&
    hasEmblemAnywhere(ctx, 'emblem_star')
  ) {
    return navigateToHotspot(
      'atrium',
      'hs_atr_statue',
      'SOLVE_ATRIUM_STATUE',
      740,
      562,
    );
  }

  return null;
}

export function resolveB1CampaignGoal(
  ctx: AutopilotContext,
  opts: ResolvedObjectiveCtxOpts,
): AutopilotGoal | null {
  const sim: AutopilotSimSnapshot = ctx.sim;
  const roomId: string = sim.roomId;
  const br: BossEncounterRuntime = sim.bossRuntime;
  const hasCryoCard: boolean = hasItemInInventoryOrKey(ctx, 'cryo_keycard');

  if (!sim.generatorPowered || !hasCryoCard) {
    if (roomId === 'b1_pump_bay' && !sim.b1WaterDrained) {
      return navigateToHotspot(
        'b1_pump_bay',
        'hs_b108_drain_valve',
        'DRAIN_B111_WATER_VALVE',
        520,
        282,
      );
    }

    if (!sim.generatorPowered) {
      if (roomId !== 'b1_generator') {
        return navigateToRoomTarget(
          'b1_generator',
          'GO_TO_B1_GENERATOR',
          640,
          495,
          'b1_generator',
          'NAVIGATE_ROOM',
        );
      }
      if (!br.goliath.defeated && br.goliath.mode !== 'STUNNED') {
        return {
          kind: 'COMBAT',
          label: 'DEFEAT_GOLIATH_FOR_BREAKER',
          targetRoomId: 'b1_generator',
          targetX: br.goliath.x,
          targetY: br.goliath.y,
          targetId: 'boss_goliath',
        };
      }
      return navigateToHotspot(
        'b1_generator',
        'hs_gen_breaker',
        'SOLVE_GENERATOR_BREAKER',
        640,
        495,
      );
    }

    if (!hasCryoCard) {
      if (ctx.difficulty === 'nightmare') {
        if (!sim.b1FilmDeveloped) {
          if (sim.b1FilmDevelopPhase === 'READY') {
            return navigateToHotspot(
              'b1_darkroom',
              'hs_drk_photos',
              'COLLECT_DEVELOPED_VAULT_PHOTO',
              173,
              460,
            );
          }
          if (sim.b1FilmDevelopPhase === 'DEVELOPING') {
            return navigateToHotspot(
              'b1_darkroom',
              'hs_drk_photos',
              'WAIT_DARKROOM_FILM_BATH',
              173,
              460,
            );
          }
          if (!hasItemInInventoryOrKey(ctx, 'unexposed_film_roll')) {
            const filmTarget: {roomId: string; x: number; y: number} | null =
              findKeySpawnTarget(ctx, 'unexposed_film_roll');
            if (
              filmTarget &&
              isRoomReachableFromCurrent(ctx, filmTarget.roomId)
            ) {
              return navigateToRoomTarget(
                filmTarget.roomId,
                'FETCH_UNEXPOSED_FILM_ROLL',
                filmTarget.x,
                filmTarget.y,
                'unexposed_film_roll',
              );
            }
          }
          return navigateToHotspot(
            'b1_darkroom',
            'hs_drk_photos',
            'DEVELOP_SURVEILLANCE_FILM',
            173,
            460,
          );
        }
        if (!sim.surveillanceSafeUnlocked) {
          return navigateToHotspot(
            'b1_archive_vault',
            'hs_arm_surv_safe',
            'SOLVE_B110_ARCHIVE_SAFE',
            490,
            276,
          );
        }
      } else {
        const cryoTarget: {roomId: string; x: number; y: number} | null =
          findKeySpawnTarget(ctx, 'cryo_keycard');
        if (cryoTarget && isRoomReachableFromCurrent(ctx, cryoTarget.roomId)) {
          return navigateToRoomTarget(
            cryoTarget.roomId,
            'FETCH_CRYO_KEYCARD',
            cryoTarget.x,
            cryoTarget.y,
            'cryo_keycard',
          );
        }
      }
    }
  }

  if (sim.generatorPowered && hasCryoCard && roomId.startsWith('b1_')) {
    const b1WeaponDetour: AutopilotGoal | null = resolveShowcaseDetourGoal(
      ctx,
      'B1_WEAPONS',
      opts,
    );
    if (b1WeaponDetour) return b1WeaponDetour;

    if (
      sim.partnerState === 'UNINJURED' &&
      sim.b1AirlockPhase === 'RESCUED' &&
      sim.b1TheaterPhase === 'WAITING'
    ) {
      return navigateToRoomTarget(
        'b1_operating_theater',
        'TRIGGER_B112_THEATER_RESCUE',
        560,
        310,
        'b1_operating_theater',
        'NAVIGATE_ROOM',
      );
    }

    const b1FilmWait: AutopilotGoal | null = resolveShowcaseDetourGoal(
      ctx,
      'B1_FILM_WAIT',
      opts,
    );
    if (b1FilmWait) return b1FilmWait;

    return navigateToRoomTarget(
      'b2_freight_landing',
      'DESCEND_TO_B2_FREIGHT_LANDING',
      680,
      405,
      'door_b104_to_b2',
    );
  }

  return null;
}

export function resolveB2CampaignGoal(
  ctx: AutopilotContext,
  opts: ResolvedObjectiveCtxOpts,
): AutopilotGoal {
  const sim: AutopilotSimSnapshot = ctx.sim;
  const roomId: string = sim.roomId;
  const br: BossEncounterRuntime = sim.bossRuntime;

  const b204Purged: boolean =
    sim.inspectedSet.has('hs_b204_purge_vault') ||
    hasItemInInventoryOrKey(ctx, 'master_cryo_catalyst') ||
    hasItemInInventoryOrKey(ctx, 'aegis_whistleblower_drive');
  if (roomId === 'b2_reagent_store' && !b204Purged) {
    return navigateToHotspot(
      'b2_reagent_store',
      'hs_b204_purge_vault',
      'PURGE_B204_STAGE_ONE_VAULT',
      234,
      562,
    );
  }

  const hasNeutralizer: boolean =
    sim.synthesizerUsed ||
    hasItemInInventoryOrKey(ctx, 'cryo_necrosis_neutralizer') ||
    hasItemInInventoryOrKey(ctx, 'concentrated_herbicide');

  if (!hasNeutralizer) {
    if (sim.b2SynthCyclePhase === 'READY') {
      return navigateToHotspot(
        'b2_cryolab',
        'hs_cry_synthesizer',
        'DISPENSE_CRYO_NEUTRALIZER',
        855,
        195,
      );
    }
    if (roomId === 'b2_cryolab' && br.hydra.defeated) {
      const b2LauncherGoal: AutopilotGoal | null = resolveShowcaseDetourGoal(
        ctx,
        'B2_LAUNCHER',
        opts,
      );
      if (b2LauncherGoal) return b2LauncherGoal;
    }
    if (sim.b2SynthCyclePhase === 'DISTILLING') {
      return navigateToHotspot(
        'b2_cryolab',
        'hs_cry_synthesizer',
        'HOLD_CRYO_LAB_DISTILLATION',
        855,
        225,
      );
    }
    if (!hasItemInInventoryOrKey(ctx, 'cryo_catalyst_base')) {
      const catTarget: {roomId: string; x: number; y: number} | null =
        findKeySpawnTarget(ctx, 'cryo_catalyst_base');
      if (catTarget && isRoomReachableFromCurrent(ctx, catTarget.roomId)) {
        return navigateToRoomTarget(
          catTarget.roomId,
          'FETCH_CRYO_CATALYST_BASE',
          catTarget.x,
          catTarget.y,
          'cryo_catalyst_base',
        );
      }
    }
    if (!hasItemInInventoryOrKey(ctx, 'botanical_extract')) {
      const extTarget: {roomId: string; x: number; y: number} | null =
        findKeySpawnTarget(ctx, 'botanical_extract');
      if (extTarget && isRoomReachableFromCurrent(ctx, extTarget.roomId)) {
        return navigateToRoomTarget(
          extTarget.roomId,
          'FETCH_BOTANICAL_EXTRACT',
          extTarget.x,
          extTarget.y,
          'botanical_extract',
        );
      }
    }
    if (roomId !== 'b2_cryolab') {
      return navigateToRoomTarget(
        'b2_cryolab',
        'GO_TO_B2_CRYOLAB',
        855,
        220,
        'b2_cryolab',
        'NAVIGATE_ROOM',
      );
    }
    if (!br.hydra.defeated) {
      return {
        kind: 'COMBAT',
        label: 'DEFEAT_BOTANICAL_HYDRA',
        targetRoomId: 'b2_cryolab',
        targetX: br.hydra.x,
        targetY: br.hydra.y,
        targetId: 'boss_hydra',
      };
    }
    return navigateToHotspot(
      'b2_cryolab',
      'hs_cry_synthesizer',
      'SYNTHESIZE_CRYO_NEUTRALIZER',
      855,
      195,
    );
  }

  const b2LauncherDetour: AutopilotGoal | null = resolveShowcaseDetourGoal(
    ctx,
    'B2_LAUNCHER',
    opts,
  );
  if (b2LauncherDetour) return b2LauncherDetour;

  if (
    !sim.inspectedSet.has('hs_b208_frozen_corporal') &&
    !hasItemInInventoryOrKey(ctx, 'brass_family_locket') &&
    (roomId === 'b2_ventilation_bay' || !sim.b207BridgeLowered)
  ) {
    return navigateToHotspot(
      'b2_ventilation_bay',
      'hs_b208_frozen_corporal',
      'INSPECT_B208_FROZEN_CORPORAL',
      530,
      568,
    );
  }

  if (!sim.b207BridgeLowered) {
    return navigateToHotspot(
      'b2_tunnels',
      'hs_b207_drawbridge_crank',
      'LOWER_B207_DRAWBRIDGE',
      964,
      485,
    );
  }
  if (!sim.vinesCleared) {
    return navigateToHotspot(
      'b2_tunnels',
      'hs_b2t_vines_gate',
      'DISSOLVE_B207_MUTATED_VINES',
      1485,
      430,
    );
  }

  if (!sim.b210BulkheadUnlocked) {
    return navigateToHotspot(
      'b2_control_bridge',
      'hs_b210_bulkhead_console',
      'UNLOCK_B210_BULKHEAD_CONSOLE',
      540,
      325,
    );
  }

  if (
    !sim.collectedMasterLedger &&
    !hasItemInInventoryOrKey(ctx, 'necrogenesis_master_ledger')
  ) {
    const ledgerPickup: AutopilotPickup | undefined = sim.pickups.find(
      (pk: AutopilotPickup): boolean =>
        !pk.collected &&
        pk.roomId === 'b2_data_archive' &&
        pk.itemId === 'necrogenesis_master_ledger',
    );
    if (ledgerPickup) {
      return navigateToRoomTarget(
        'b2_data_archive',
        'COLLECT_B212_MASTER_LEDGER_PICKUP',
        ledgerPickup.x,
        ledgerPickup.y,
        ledgerPickup.id,
      );
    }
    const ledgerLore: AutopilotLoreCollectible | undefined =
      sim.loreCollectibles.find(
        (lc: AutopilotLoreCollectible): boolean =>
          !lc.collected && lc.loreId === 'lore_05_master_ledger',
      );
    if (ledgerLore) {
      return navigateToRoomTarget(
        ledgerLore.roomId,
        'COLLECT_B212_MASTER_LEDGER_LORE',
        ledgerLore.x,
        ledgerLore.y,
        ledgerLore.id,
      );
    }
    return navigateToHotspot(
      'b2_data_archive',
      'hs_b212_site10_console',
      'INSPECT_B212_ARCHIVE_CONSOLE',
      520,
      215,
    );
  }

  if (!sim.neutralizerInjected) {
    return navigateToHotspot(
      'b2_reactor',
      'hs_b213_injection_port',
      'INJECT_B213_CRYO_NEUTRALIZER',
      710,
      675,
    );
  }
  if (sim.b213SiegePhase === 'ACTIVE') {
    const activeTendril: ReactorTendrilNode | undefined = sim.b213Tendrils.find(
      (t: ReactorTendrilNode): boolean => t.active,
    );
    return {
      kind: 'COMBAT',
      label: 'COMPLETE_B213_CORE_SIEGE',
      targetRoomId: 'b2_reactor',
      targetX: activeTendril?.cystX ?? 710,
      targetY: activeTendril?.cystY ?? 675,
      targetId: activeTendril?.id ?? 'b213_core_siege',
    };
  }

  if (roomId !== 'b2_elevator') {
    return navigateToRoomTarget(
      'b2_elevator',
      'ENTER_B215_FREIGHT_ELEVATOR',
      580,
      635,
      'b2_elevator',
      'NAVIGATE_ROOM',
    );
  }

  if (!br.apex.defeated) {
    if (br.apex.railgunDropped && br.apex.mode !== 'OBLITERATED') {
      return {
        kind: 'INTERACT_WORLD',
        label: 'FIRE_CEILING_RAILGUN',
        targetRoomId: 'b2_elevator',
        targetX: br.apex.railgunX || 580,
        targetY: br.apex.railgunY || 390,
        targetId: 'railgun_climax',
      };
    }
    return {
      kind: 'COMBAT',
      label: 'DEFEAT_APEX_BIO_WARDEN',
      targetRoomId: 'b2_elevator',
      targetX: br.apex.x,
      targetY: br.apex.y,
      targetId: 'boss_apex_warden',
    };
  }

  return navigateToHotspot(
    'b2_elevator',
    'hs_ext_console',
    'ENGAGE_SURFACE_EXTRACTION',
    580,
    635,
  );
}

export function resolveNextObjective(
  ctx: AutopilotContext,
  opts?: ResolveObjectiveOptions,
): AutopilotGoal {
  const resolveOpts: ResolvedObjectiveCtxOpts = {
    isShowcaseMode: opts?.mode === 'showcase',
    showcasedTechniques: opts?.showcasedTechniques,
    showcasedWeapons: opts?.showcasedWeapons,
    isSkipped: (id: string): boolean => opts?.isSkipped?.(id) ?? false,
    deathShowcaseArmed: Boolean(opts?.deathShowcaseArmed),
    deathShowcaseDone: Boolean(opts?.deathShowcaseDone),
  };

  if (ctx.gameStatus === 'START') {
    return {kind: 'IDLE', label: 'AWAITING_START'};
  }
  if (ctx.gameStatus === 'VICTORY' || ctx.gameStatus === 'LEVEL_COMPLETE') {
    return {kind: 'COMPLETE', label: 'MISSION_COMPLETE'};
  }
  if (ctx.activeModal !== 'NONE') {
    return {
      kind: 'SOLVE_MODAL',
      label: `MODAL_${ctx.activeModal}`,
    };
  }
  if (ctx.cutscenePhase !== 'INACTIVE') {
    return {
      kind: 'CUTSCENE',
      label: `CUTSCENE_${ctx.cutscenePhase}`,
    };
  }

  const sim: AutopilotSimSnapshot = ctx.sim;
  const roomId: string = sim.roomId;
  const nearestThreatDist: number = getNearestThreatDistInRoom(ctx);

  const deathShowcaseGoal: AutopilotGoal | null = resolveShowcaseDetourGoal(
    ctx,
    'DEATH_SHOWCASE',
    resolveOpts,
  );
  if (deathShowcaseGoal) return deathShowcaseGoal;

  const immediateGoal: AutopilotGoal | null = resolveImmediatePickupOrLoreGoal(
    ctx,
    nearestThreatDist,
  );
  if (immediateGoal) return immediateGoal;

  const emergencyGoal: AutopilotGoal | null = resolveActiveEmergencyGoal(ctx);
  if (emergencyGoal) return emergencyGoal;

  const f1Goal: AutopilotGoal | null = resolveF1CampaignGoal(ctx, resolveOpts);
  if (f1Goal) return f1Goal;

  if (
    sim.statueSolved &&
    !roomId.startsWith('b1_') &&
    !roomId.startsWith('b2_')
  ) {
    return navigateToRoomTarget(
      'b1_airlock',
      'DESCEND_TO_B1_AIRLOCK',
      740,
      110,
      'door_atr_to_b1',
    );
  }

  const b1Goal: AutopilotGoal | null = resolveB1CampaignGoal(ctx, resolveOpts);
  if (b1Goal) return b1Goal;

  return resolveB2CampaignGoal(ctx, resolveOpts);
}

// =============================================================================
// 5. INVENTORY, VAULT & FIELD CRAFTING HELPERS
// =============================================================================

function tryManageSafeRoomVault(
  ctx: AutopilotContext,
  cb: AutopilotCallbacks,
  emptySlots: number,
  carriesWeapon: (w: string) => boolean,
  mode: AutopilotMode,
  showcasedTechniques: Set<string>,
): boolean {
  const inventory: (AutopilotInventorySlot | null)[] = ctx.inventory;
  const storage: (AutopilotInventorySlot | null)[] = ctx.storage;
  const holsters: readonly (string | null)[] = ctx.holsters;
  const sim: AutopilotSimSnapshot = ctx.sim;

  if (emptySlots > 0) {
    for (let i: number = 0; i < storage.length; i++) {
      const sl: AutopilotInventorySlot | null = storage[i];
      if (!sl) continue;
      const id: string = sl.itemId;

      if (
        INSTANT_UPGRADE_ITEM_IDS.has(id) ||
        WEAPON_UPGRADE_PART_IDS.has(id)
      ) {
        cb.withdrawStorageSlot(i);
        return true;
      }
      if (
        mode === 'showcase' &&
        !showcasedTechniques.has('lens_battery') &&
        id === 'lens_repair_kit'
      ) {
        cb.withdrawStorageSlot(i);
        return true;
      }
      if (
        mode === 'showcase' &&
        !showcasedTechniques.has('crt_save') &&
        ctx.difficulty !== 'standard' &&
        id === 'save_disk' &&
        countItemStr(inventory, 'save_disk') === 0
      ) {
        cb.withdrawStorageSlot(i);
        showcasedTechniques.add('vault_transfer');
        return true;
      }
      if (isEmblemStr(id) || (isKeyStr(id) && id !== 'save_disk')) {
        cb.withdrawStorageSlot(i);
        showcasedTechniques.add('vault_transfer');
        return true;
      }
      if (isWeaponStr(id)) {
        if (canEquipStr(ctx.operativeId, id) && !carriesWeapon(id)) {
          cb.withdrawStorageSlot(i);
          showcasedTechniques.add('vault_transfer');
          return true;
        }
        continue;
      }
      if (
        id === 'lithium_battery' &&
        countItemStr(inventory, 'lithium_battery') < 2
      ) {
        cb.withdrawStorageSlot(i);
        showcasedTechniques.add('vault_transfer');
        return true;
      }
      if (id === 'blue_herb' && countItemStr(inventory, 'blue_herb') < 2) {
        cb.withdrawStorageSlot(i);
        showcasedTechniques.add('vault_transfer');
        return true;
      }
      if (
        (id === 'antidote_gel' ||
          id === 'full_biogel' ||
          id === 'detox_bio_booster' ||
          id === 'enhanced_biogel' ||
          id === 'med_spray') &&
        countItemStr(inventory, id) < 2
      ) {
        cb.withdrawStorageSlot(i);
        showcasedTechniques.add('vault_transfer');
        return true;
      }
      if (
        (id === 'ammo_shotgun' &&
          carriesWeapon('shotgun_riot') &&
          countItemStr(inventory, 'ammo_shotgun') < 12) ||
        (id === 'ammo_magnum' &&
          carriesWeapon('magnum_44') &&
          countItemStr(inventory, 'ammo_magnum') < 8) ||
        (id === 'ammo_cryo_cell' &&
          (carriesWeapon('cryo_rifle') || carriesWeapon('cryo_heavy_rig')) &&
          countItemStr(inventory, 'ammo_cryo_cell') < 10) ||
        (id === 'ammo_smg' &&
          carriesWeapon('smg_compact') &&
          countItemStr(inventory, 'ammo_smg') < 30) ||
        (id === 'ammo_9mm' &&
          carriesWeapon('pistol_9mm') &&
          countItemStr(inventory, 'ammo_9mm') < 18) ||
        (id === 'ammo_38' &&
          carriesWeapon('revolver_38') &&
          countItemStr(inventory, 'ammo_38') < 12)
      ) {
        cb.withdrawStorageSlot(i);
        showcasedTechniques.add('vault_transfer');
        return true;
      }
    }
  }

  const totalSaveDisks: number = countItemStr(inventory, 'save_disk');
  const totalHeals: number =
    countItemStr(inventory, 'green_herb') +
    countItemStr(inventory, 'blue_herb') +
    countItemStr(inventory, 'med_spray') +
    countItemStr(inventory, 'detox_bio_booster') +
    countItemStr(inventory, 'antidote_gel') +
    countItemStr(inventory, 'enhanced_biogel') +
    countItemStr(inventory, 'full_biogel');

  const vaultHasNeededItem: boolean = storage.some(
    (sl: AutopilotInventorySlot | null): boolean =>
      sl !== null &&
      VAULT_WITHDRAW_PRIORITY_ITEMS.includes(sl.itemId) &&
      (!isWeaponStr(sl.itemId) ||
        (canEquipStr(ctx.operativeId, sl.itemId) && !carriesWeapon(sl.itemId))),
  );

  if (emptySlots < 2 || totalSaveDisks > 1 || vaultHasNeededItem) {
    for (let i: number = 0; i < inventory.length; i++) {
      const sl: AutopilotInventorySlot | null = inventory[i];
      if (!sl) continue;
      const id: string = sl.itemId;

      if (
        isWeaponStr(id) &&
        (holsters.includes(id) || !canEquipStr(ctx.operativeId, id))
      ) {
        cb.depositInventorySlot(i);
        showcasedTechniques.add('vault_transfer');
        return true;
      }
      if (
        id === 'save_disk' &&
        !(
          mode === 'showcase' &&
          !showcasedTechniques.has('crt_save') &&
          ctx.difficulty !== 'standard' &&
          totalSaveDisks <= 1
        ) &&
        (ctx.difficulty === 'standard' ||
          totalSaveDisks > 1 ||
          emptySlots === 0)
      ) {
        cb.depositInventorySlot(i);
        showcasedTechniques.add('vault_transfer');
        return true;
      }
      if (
        id === 'red_herb' &&
        countItemStr(inventory, 'green_herb') === 0 &&
        (totalHeals >= 2 || emptySlots < 2)
      ) {
        cb.depositInventorySlot(i);
        showcasedTechniques.add('vault_transfer');
        return true;
      }
      if (
        id === 'green_herb' &&
        (countItemStr(inventory, 'green_herb') > 1 || totalHeals > 2)
      ) {
        cb.depositInventorySlot(i);
        showcasedTechniques.add('vault_transfer');
        return true;
      }
      if (
        (id === 'med_spray' || id === 'enhanced_biogel') &&
        totalHeals > 2 &&
        emptySlots < 2
      ) {
        cb.depositInventorySlot(i);
        showcasedTechniques.add('vault_transfer');
        return true;
      }
      if (
        (id === 'ammo_shotgun' && !carriesWeapon('shotgun_riot')) ||
        (id === 'ammo_magnum' && !carriesWeapon('magnum_44')) ||
        (id === 'ammo_cryo_cell' &&
          !carriesWeapon('cryo_rifle') &&
          !carriesWeapon('cryo_heavy_rig')) ||
        (id === 'ammo_smg' && !carriesWeapon('smg_compact')) ||
        ((id === 'ammo_acid_rounds' || id === 'ammo_incendiary_rounds') &&
          !carriesWeapon('grenade_launcher'))
      ) {
        cb.depositInventorySlot(i);
        showcasedTechniques.add('vault_transfer');
        return true;
      }
      if (
        emptySlots === 0 &&
        vaultHasNeededItem &&
        (id === 'gunpowder' ||
          id === 'high_grade_gunpowder' ||
          id === 'casings' ||
          id === 'scrap_metal' ||
          id === 'chem_fluid')
      ) {
        cb.depositInventorySlot(i);
        showcasedTechniques.add('vault_transfer');
        return true;
      }
    }
  }

  if (
    mode === 'showcase' &&
    sim.roomId === 'breakroom' &&
    !showcasedTechniques.has('vault_transfer')
  ) {
    let depositIdx: number = inventory.findIndex(
      (sl: AutopilotInventorySlot | null): boolean =>
        sl !== null &&
        !isKeyStr(sl.itemId) &&
        !isEmblemStr(sl.itemId) &&
        VAULT_WITHDRAW_PRIORITY_ITEMS.includes(sl.itemId),
    );
    if (depositIdx === -1) {
      depositIdx = inventory.findIndex(
        (sl: AutopilotInventorySlot | null): boolean =>
          sl !== null &&
          !isKeyStr(sl.itemId) &&
          !isEmblemStr(sl.itemId) &&
          sl.itemId !== 'save_disk',
      );
    }
    if (depositIdx !== -1) {
      cb.depositInventorySlot(depositIdx);
      showcasedTechniques.add('vault_transfer');
      return true;
    }
    showcasedTechniques.add('vault_transfer');
  }

  return false;
}

function tryFieldCraftOrCombine(
  ctx: AutopilotContext,
  cb: AutopilotCallbacks,
  emptySlots: number,
  carriesWeapon: (w: string) => boolean,
  onStartedCraft: () => void,
): boolean {
  const inventory: (AutopilotInventorySlot | null)[] = ctx.inventory;
  const sim: AutopilotSimSnapshot = ctx.sim;

  const findSlot = (id: string): number =>
    inventory.findIndex(
      (sl: AutopilotInventorySlot | null): boolean => sl?.itemId === id,
    );

  const gIdx: number = findSlot('green_herb');
  const rIdx: number = findSlot('red_herb');
  if (
    cb.combineSlots &&
    gIdx !== -1 &&
    rIdx !== -1 &&
    (emptySlots > 0 ||
      inventory[gIdx]!.quantity === 1 ||
      inventory[rIdx]!.quantity === 1)
  ) {
    cb.combineSlots(gIdx, rIdx);
    return true;
  }

  const findRecipe = (
    id: FieldCraftRecipeId,
  ): FieldCraftRecipeSpec | undefined =>
    FIELD_CRAFT_RECIPES.find(
      (r: FieldCraftRecipeSpec): boolean => r.id === id,
    );

  const detoxRecipe: FieldCraftRecipeSpec | undefined = findRecipe(
    'craft_detox_booster',
  );
  if (
    detoxRecipe &&
    canCraftRecipeStr(detoxRecipe, inventory) &&
    (sim.infected ||
      sim.toxic ||
      sim.hp < sim.maxHp * 0.85 ||
      emptySlots === 0)
  ) {
    cb.fieldCraft('craft_detox_booster');
    onStartedCraft();
    return true;
  }

  const medRecipe: FieldCraftRecipeSpec | undefined =
    findRecipe('craft_med_spray');
  if (
    medRecipe &&
    canCraftRecipeStr(medRecipe, inventory) &&
    (sim.hp < sim.maxHp * 0.82 ||
      (countItemStr(inventory, 'med_spray') < 1 && emptySlots >= 1) ||
      (emptySlots === 0 &&
        countItemStr(inventory, 'green_herb') === 1 &&
        countItemStr(inventory, 'chem_fluid') === 1))
  ) {
    cb.fieldCraft('craft_med_spray');
    onStartedCraft();
    return true;
  }

  const shotgunAmmo: number =
    countItemStr(inventory, 'ammo_shotgun') +
    (sim.weaponMags.shotgun_riot ?? 0);
  const shotgunRecipe: FieldCraftRecipeSpec | undefined =
    findRecipe('craft_ammo_shotgun');
  if (
    shotgunRecipe &&
    carriesWeapon('shotgun_riot') &&
    shotgunAmmo <= 6 &&
    canCraftRecipeStr(shotgunRecipe, inventory) &&
    (emptySlots > 0 || countItemStr(inventory, 'ammo_shotgun') > 0)
  ) {
    cb.fieldCraft('craft_ammo_shotgun');
    onStartedCraft();
    return true;
  }

  const cryoAmmo: number =
    countItemStr(inventory, 'ammo_cryo_cell') +
    (sim.weaponMags.cryo_rifle ?? 0) +
    (sim.weaponMags.cryo_heavy_rig ?? 0);
  const cryoRecipe: FieldCraftRecipeSpec | undefined =
    findRecipe('craft_cryo_cells');
  if (
    cryoRecipe &&
    (carriesWeapon('cryo_rifle') || carriesWeapon('cryo_heavy_rig')) &&
    cryoAmmo <= 8 &&
    canCraftRecipeStr(cryoRecipe, inventory) &&
    (emptySlots > 0 || countItemStr(inventory, 'ammo_cryo_cell') > 0)
  ) {
    cb.fieldCraft('craft_cryo_cells');
    onStartedCraft();
    return true;
  }

  const pistol9mmAmmo: number =
    countItemStr(inventory, 'ammo_9mm') + (sim.weaponMags.pistol_9mm ?? 0);
  const ammo9mmRecipe: FieldCraftRecipeSpec | undefined =
    findRecipe('craft_ammo_9mm');
  if (
    ammo9mmRecipe &&
    (carriesWeapon('pistol_9mm') || carriesWeapon('smg_compact')) &&
    pistol9mmAmmo <= 12 &&
    canCraftRecipeStr(ammo9mmRecipe, inventory) &&
    (emptySlots > 0 || countItemStr(inventory, 'ammo_9mm') > 0)
  ) {
    cb.fieldCraft('craft_ammo_9mm');
    onStartedCraft();
    return true;
  }

  if (cb.combineSlots) {
    const pwdIdx: number = findSlot('gunpowder');
    const hgPwdIdx: number = findSlot('high_grade_gunpowder');
    const casIdx: number = findSlot('casings');

    if (
      hgPwdIdx !== -1 &&
      casIdx !== -1 &&
      ((carriesWeapon('shotgun_riot') && shotgunAmmo <= 8) ||
        (carriesWeapon('magnum_44') &&
          countItemStr(inventory, 'ammo_magnum') +
            (sim.weaponMags.magnum_44 ?? 0) <=
            6))
    ) {
      cb.combineSlots(hgPwdIdx, casIdx);
      return true;
    }

    const sidearmLow: boolean =
      (carriesWeapon('pistol_9mm') && pistol9mmAmmo <= 14) ||
      (carriesWeapon('revolver_38') &&
        countItemStr(inventory, 'ammo_38') +
          (sim.weaponMags.revolver_38 ?? 0) <=
          8) ||
      (carriesWeapon('smg_compact') &&
        countItemStr(inventory, 'ammo_smg') +
          (sim.weaponMags.smg_compact ?? 0) <=
          24);
    if (pwdIdx !== -1 && casIdx !== -1 && sidearmLow) {
      cb.combineSlots(pwdIdx, casIdx);
      return true;
    }

    if (
      hgPwdIdx !== -1 &&
      pwdIdx !== -1 &&
      ((carriesWeapon('magnum_44') &&
        countItemStr(inventory, 'ammo_magnum') <= 4) ||
        (carriesWeapon('grenade_launcher') &&
          countItemStr(inventory, 'ammo_acid_rounds') +
            countItemStr(inventory, 'ammo_incendiary_rounds') <=
            4))
    ) {
      cb.combineSlots(hgPwdIdx, pwdIdx);
      return true;
    }
  }

  return false;
}

function tryRelieveBackpackOverflow(
  ctx: AutopilotContext,
  cb: AutopilotCallbacks,
  inActiveCombat: boolean,
  onStartedCraft: () => void,
): boolean {
  const inventory: (AutopilotInventorySlot | null)[] = ctx.inventory;
  const sim: AutopilotSimSnapshot = ctx.sim;

  const needRoomPickup: boolean = sim.pickups.some(
    (pk: AutopilotPickup): boolean =>
      !pk.collected &&
      pk.roomId === sim.roomId &&
      (CRITICAL_OVERFLOW_PICKUP_IDS.has(pk.itemId) ||
        isWeaponStr(pk.itemId) ||
        isEmblemStr(pk.itemId) ||
        pk.itemId === 'gunpowder' ||
        pk.itemId === 'high_grade_gunpowder' ||
        pk.itemId === 'casings'),
  );
  if (!needRoomPickup) return false;

  if (sim.hp < sim.maxHp || sim.infected || sim.toxic) {
    const singleHealIdx: number = inventory.findIndex(
      (sl: AutopilotInventorySlot | null): boolean =>
        sl !== null && HEAL_ITEM_IDS.has(sl.itemId) && sl.quantity === 1,
    );
    if (singleHealIdx !== -1) {
      cb.activateInventorySlot(singleHealIdx);
      return true;
    }
    const anyHealIdx: number = inventory.findIndex(
      (sl: AutopilotInventorySlot | null): boolean =>
        sl !== null && HEAL_ITEM_IDS.has(sl.itemId),
    );
    if (anyHealIdx !== -1) {
      cb.activateInventorySlot(anyHealIdx);
      return true;
    }
  }

  if (!inActiveCombat && !sim.activeCraft) {
    if (cb.combineSlots) {
      const g1: number = inventory.findIndex(
        (sl: AutopilotInventorySlot | null): boolean =>
          sl?.itemId === 'green_herb',
      );
      const r1: number = inventory.findIndex(
        (sl: AutopilotInventorySlot | null): boolean =>
          sl?.itemId === 'red_herb',
      );
      if (
        g1 !== -1 &&
        r1 !== -1 &&
        (inventory[g1]!.quantity === 1 || inventory[r1]!.quantity === 1)
      ) {
        cb.combineSlots(g1, r1);
        return true;
      }
      const g2: number = inventory.findIndex(
        (sl: AutopilotInventorySlot | null, idx: number): boolean =>
          idx !== g1 && sl?.itemId === 'green_herb',
      );
      if (
        g1 !== -1 &&
        g2 !== -1 &&
        (inventory[g1]!.quantity === 1 || inventory[g2]!.quantity === 1)
      ) {
        cb.combineSlots(g1, g2);
        return true;
      }
    }

    const detox: FieldCraftRecipeSpec | undefined = FIELD_CRAFT_RECIPES.find(
      (r: FieldCraftRecipeSpec): boolean => r.id === 'craft_detox_booster',
    );
    if (
      detox &&
      canCraftRecipeStr(detox, inventory) &&
      countItemStr(inventory, 'green_herb') === 1 &&
      countItemStr(inventory, 'blue_herb') === 1
    ) {
      cb.fieldCraft('craft_detox_booster');
      onStartedCraft();
      return true;
    }
  }

  if (sim.flashlightBattery !== undefined && sim.flashlightBattery <= 85) {
    const battIdx: number = inventory.findIndex(
      (sl: AutopilotInventorySlot | null): boolean =>
        sl?.itemId === 'lithium_battery' && sl.quantity === 1,
    );
    if (battIdx !== -1) {
      cb.activateInventorySlot(battIdx);
      return true;
    }
  }

  if (cb.discardInventorySlot) {
    const clutterIdx: number = inventory.findIndex(
      (sl: AutopilotInventorySlot | null): boolean =>
        sl !== null &&
        Boolean(ITEM_META_MAP[sl.itemId]?.discardable) &&
        ((sl.itemId === 'save_disk' && ctx.difficulty === 'standard') ||
          sl.itemId === 'casings'),
    );
    if (clutterIdx !== -1) {
      cb.discardInventorySlot(clutterIdx);
      return true;
    }
  }

  return false;
}

// =============================================================================
// 6. EXPORTED AUTOPILOT DIRECTOR CONTROLLER
// =============================================================================

export class AiAutopilotDirector {
  public enabled: boolean = false;
  public autoStartRequested: boolean = false;
  private mode: AutopilotMode = 'showcase';
  private showcasedTechniques: Set<string> = new Set<string>();
  private showcasedWeapons: Set<string> = new Set<string>();
  private deathShowcaseArmed: boolean = false;
  private deathShowcaseDone: boolean = false;
  private deathOverlayTimer: number = 0;
  private showcaseActionCooldown: number = 0;
  private stepCount: number = 0;
  private modalDwellTimer: number = 0;
  private lastModalSeen: string = 'NONE';
  private cutsceneDwellTimer: number = 0;
  private lastCutsceneSeen: string = 'INACTIVE';
  private vaultCraftCooldown: number = 0;
  private localCraftHoldTimer: number = 0;
  private navState: NavRuntimeState = {
    gridCache: null,
    lastRoomId: null,
    anchorX: 0,
    anchorY: 0,
    sampleElapsed: 0,
    stuckTimer: 0,
    nudgeTimer: 0,
    nudgeDirX: 0,
    nudgeDirY: 0,
    nudgeSign: 1,
    skippedOptionalUntil: new Map<string, number>(),
  };
  private lockedTargetId: string | null = null;
  private targetLockElapsedSec: number = 0;
  private combatState: CombatRuntimeState = {
    smoothAimX: 0,
    smoothAimY: 0,
    hasAimInit: false,
    lastAimAngle: 0,
    quickTurnHoldTimer: 0,
    lastRoomId: null,
    wasEngagingInRoom: false,
    strafeSign: 1,
    strafeFlipTimer: 2.2,
    healCooldown: 0,
    reloadCooldown: 0,
    interactCooldown: 0,
    weaponSwitchCooldown: 0,
    lockedTargetId: null,
    targetLockElapsedSec: 0,
  };
  private showcaseState: ShowcaseRuntimeState = {
    showcaseMode: true,
    showcasedTechniques: this.showcasedTechniques,
    showcasedWeapons: this.showcasedWeapons,
    getActionCooldown: (): number => this.showcaseActionCooldown,
    setActionCooldown: (sec: number): void => {
      this.showcaseActionCooldown = Math.max(this.showcaseActionCooldown, sec);
    },
    flashlightTogglePhase: 'IDLE',
    flashlightToggleTimer: 0,
    stealthBackstabActive: false,
    stealthBackstabTargetId: null,
    deathShowcaseArmed: false,
    deathShowcaseDone: false,
  };
  private elapsedClock: number = 0;
  private lastGoal: AutopilotGoal = {kind: 'IDLE', label: 'IDLE'};
  private lastNextDoorId: string | null = null;
  private lastWaypoint: {x: number; y: number} | null = null;
  private lastCombatTargetId: string | null = null;

  public setMode(mode: AutopilotMode): void {
    this.mode = mode;
    this.showcaseState.showcaseMode = mode === 'showcase';
  }

  public getMode(): AutopilotMode {
    return this.mode;
  }

  private resetTransientState(): void {
    this.stepCount = 0;
    this.elapsedClock = 0;
    this.modalDwellTimer = 0;
    this.lastModalSeen = 'NONE';
    this.cutsceneDwellTimer = 0;
    this.lastCutsceneSeen = 'INACTIVE';
    this.vaultCraftCooldown = 0;
    this.localCraftHoldTimer = 0;
    this.deathOverlayTimer = 0;
    this.showcaseActionCooldown = 0;
    this.navState.gridCache = null;
    this.navState.lastRoomId = null;
    this.navState.sampleElapsed = 0;
    this.navState.stuckTimer = 0;
    this.navState.nudgeTimer = 0;
    this.navState.skippedOptionalUntil.clear();
    this.combatState.hasAimInit = false;
    this.combatState.lastAimAngle = 0;
    this.combatState.quickTurnHoldTimer = 0;
    this.combatState.lastRoomId = null;
    this.combatState.wasEngagingInRoom = false;
    this.combatState.healCooldown = 0;
    this.combatState.reloadCooldown = 0;
    this.combatState.interactCooldown = 0;
    this.combatState.weaponSwitchCooldown = 0;
    this.lockedTargetId = null;
    this.targetLockElapsedSec = 0;
    this.combatState.lockedTargetId = null;
    this.combatState.targetLockElapsedSec = 0;
    this.showcaseState.flashlightTogglePhase = 'IDLE';
    this.showcaseState.flashlightToggleTimer = 0;
    this.showcaseState.stealthBackstabActive = false;
    this.showcaseState.stealthBackstabTargetId = null;
    this.lastGoal = {kind: 'IDLE', label: 'IDLE'};
    this.lastNextDoorId = null;
    this.lastWaypoint = null;
    this.lastCombatTargetId = null;
  }

  public reset(preserveDeathShowcase: boolean = false): void {
    this.resetTransientState();
    this.deathShowcaseArmed = false;
    this.showcaseState.deathShowcaseArmed = false;
    if (!preserveDeathShowcase) {
      this.deathShowcaseDone = false;
      this.showcaseState.deathShowcaseDone = false;
      this.showcasedTechniques.clear();
      this.showcasedWeapons.clear();
    }
  }

  public resetForNewRun(): void {
    this.reset(false);
  }

  public markDeathShowcaseRecovered(): void {
    this.deathShowcaseDone = true;
    this.deathShowcaseArmed = false;
    this.reset(true);
    this.deathOverlayTimer = 0;
    this.navState.stuckTimer = 0;
    this.showcaseActionCooldown = 1.0;
    this.showcaseState.deathShowcaseArmed = false;
    this.showcaseState.deathShowcaseDone = true;
  }

  public setEnabled(
    enabled: boolean,
    autoStartFromMenu: boolean = false,
    mode?: AutopilotMode,
  ): void {
    if (mode !== undefined) {
      this.mode = mode;
      this.showcaseState.showcaseMode = mode === 'showcase';
    }
    if (this.enabled === enabled) {
      if (enabled && autoStartFromMenu) {
        this.autoStartRequested = true;
      }
      return;
    }
    this.enabled = enabled;
    if (enabled) {
      this.autoStartRequested = autoStartFromMenu;
    } else {
      this.autoStartRequested = false;
      this.reset();
    }
  }

  public isOptionalSkipped(id: string): boolean {
    const until: number | undefined =
      this.navState.skippedOptionalUntil.get(id);
    if (until === undefined) return false;
    if (this.elapsedClock >= until) {
      this.navState.skippedOptionalUntil.delete(id);
      return false;
    }
    return true;
  }

  public getStatus(currentRoomId: string): AutopilotStatus {
    return {
      enabled: this.enabled,
      mode: this.mode,
      phaseLabel: this.lastGoal.label,
      goal: this.lastGoal,
      currentRoomId,
      nextDoorId: this.lastNextDoorId,
      waypoint: this.lastWaypoint,
      combatTargetId: this.lastCombatTargetId,
      stuckTimer: this.navState.stuckTimer,
      stepCount: this.stepCount,
      showcasedTechniques: Array.from(this.showcasedTechniques),
      showcasedWeapons: Array.from(this.showcasedWeapons),
      deathShowcaseDone: this.deathShowcaseDone,
    };
  }

  public handleActiveOverlaysAndModals(
    dt: number,
    ctx: AutopilotContext,
    cb: AutopilotCallbacks,
  ): boolean {
    const safeDt: number = Math.max(0, dt);

    if (ctx.gameStatus === 'START') {
      if (ctx.autoStartRequested || this.autoStartRequested) {
        this.autoStartRequested = false;
        cb.startRun(1, 0, {
          operativeId: ctx.operativeId,
          difficulty: ctx.difficulty,
        });
        this.lastGoal = {kind: 'IDLE', label: 'STARTING_RUN'};
      } else {
        this.lastGoal = {kind: 'IDLE', label: 'AWAITING_START'};
      }
      return true;
    }

    if (ctx.gameStatus === 'GAME_OVER') {
      cb.setMoveVector(0, 0, false, false);
      this.deathOverlayTimer += safeDt;
      this.lastGoal = {kind: 'IDLE', label: 'DEATH_SHOWCASE_OVERLAY'};
      const dwellThreshold: number =
        this.deathShowcaseArmed && !this.deathShowcaseDone ? 4.0 : 2.5;
      if (this.deathOverlayTimer >= dwellThreshold) {
        const restored: boolean = cb.loadLastSave ? cb.loadLastSave() : false;
        if (!restored && cb.retryMission) {
          cb.retryMission();
        }
        this.markDeathShowcaseRecovered();
      }
      return true;
    }

    if (ctx.gameStatus !== 'PLAYING') {
      cb.setMoveVector(0, 0, false, false);
      this.lastGoal = {kind: 'IDLE', label: `STATUS_${ctx.gameStatus}`};
      return true;
    }

    this.deathOverlayTimer = 0;

    const isRadioChoice: boolean =
      ctx.cutscenePhase === 'INTERACTIVE_RADIO' ||
      ctx.cutscenePhase === 'AWAITING_CHOICE' ||
      ctx.hasCutsceneChoice;
    const isMicroCutscene: boolean = ctx.cutscenePhase === 'MICRO_CUTSCENE';

    if (ctx.cutscenePhase !== 'INACTIVE' || ctx.hasCutsceneChoice) {
      cb.setMoveVector(0, 0, false, false);
      const cutKey: string = isRadioChoice
        ? 'INTERACTIVE_RADIO'
        : String(ctx.cutscenePhase);
      if (this.lastCutsceneSeen !== cutKey) {
        this.lastCutsceneSeen = cutKey;
        this.cutsceneDwellTimer = 0;
      }
      this.cutsceneDwellTimer += safeDt;

      if (isRadioChoice) {
        this.lastGoal = {kind: 'CUTSCENE', label: 'CUTSCENE_RADIO_CHOICE'};
        if (this.cutsceneDwellTimer >= 0.6) {
          this.cutsceneDwellTimer = 0;
          cb.handleCutsceneChoice('BREACH');
        }
        return true;
      }

      if (isMicroCutscene) {
        this.lastGoal = {kind: 'CUTSCENE', label: 'CUTSCENE_MICRO'};
        if (this.cutsceneDwellTimer >= 1.1) {
          this.cutsceneDwellTimer = 0;
          cb.continueMicroCutscene();
        }
        return true;
      }

      this.lastGoal = {
        kind: 'CUTSCENE',
        label: `CUTSCENE_${ctx.cutscenePhase}`,
      };
      if (this.cutsceneDwellTimer >= 0.6) {
        this.cutsceneDwellTimer = 0;
        cb.skipCutscene();
      }
      return true;
    }

    this.lastCutsceneSeen = 'INACTIVE';
    this.cutsceneDwellTimer = 0;

    const modalId: string = ctx.activeModal;
    if (modalId === 'NONE') {
      this.lastModalSeen = 'NONE';
      this.modalDwellTimer = 0;
      return false;
    }

    cb.setMoveVector(0, 0, false, false);
    if (this.lastModalSeen !== modalId) {
      this.lastModalSeen = modalId;
      this.modalDwellTimer = 0;
    }
    this.modalDwellTimer += safeDt;
    this.lastGoal = {
      kind: 'SOLVE_MODAL',
      label: `MODAL_${modalId}`,
    };

    switch (modalId) {
      case 'LOCKER_KEYPAD':
        if (this.modalDwellTimer >= 0.45) {
          this.modalDwellTimer = 0;
          cb.solveMedicalLocker(ctx.puzzleConfig.lockerPin);
        }
        return true;

      case 'DIRECTOR_WALL_SAFE':
        if (this.modalDwellTimer >= 0.45) {
          this.modalDwellTimer = 0;
          cb.solveDirectorSafe(ctx.puzzleConfig.directorSafePin);
        }
        return true;

      case 'SURVEILLANCE_SAFE':
        if (this.modalDwellTimer >= 0.45) {
          this.modalDwellTimer = 0;
          cb.solveSurveillanceSafe(ctx.puzzleConfig.surveillanceSafePin);
        }
        return true;

      case 'STATUE_PEDESTAL':
        if (this.modalDwellTimer >= 0.45) {
          this.modalDwellTimer = 0;
          const reqEmblems: readonly EmblemItemId[] = [
            'emblem_sun',
            'emblem_moon',
            'emblem_star',
          ];
          const ownsOrCarriesEmblem = (id: string): boolean =>
            ctx.ownedEmblems.includes(id) ||
            ctx.inventory.some(
              (sl: AutopilotInventorySlot | null): boolean =>
                sl?.itemId === id,
            );

          const storedEmblemIdx: number = ctx.storage.findIndex(
            (sl: AutopilotInventorySlot | null): boolean =>
              sl !== null &&
              isEmblemStr(sl.itemId) &&
              !ownsOrCarriesEmblem(sl.itemId),
          );
          if (storedEmblemIdx !== -1) {
            cb.withdrawStorageSlot(storedEmblemIdx);
            return true;
          }

          if (!reqEmblems.every(ownsOrCarriesEmblem)) {
            cb.closeModal();
            return true;
          }

          if (ctx.difficulty === 'nightmare') {
            cb.finalizePedestalSolved();
          } else {
            const solutionSockets: PedestalSocketState[] =
              ctx.difficulty === 'standard'
                ? [
                    {emblem: 'emblem_sun', rotation: 0},
                    {emblem: 'emblem_moon', rotation: 0},
                    {emblem: 'emblem_star', rotation: 0},
                  ]
                : ctx.puzzleConfig.statueSolution.map(
                    (req: SeededSocketRequirement): PedestalSocketState => ({
                      emblem: req.emblem,
                      rotation: req.rotation,
                    }),
                  );
            cb.solveStatuePedestal(solutionSockets);
          }
        }
        return true;

      case 'GENERATOR_BREAKER':
        if (this.modalDwellTimer >= 0.45) {
          this.modalDwellTimer = 0;
          cb.solveGeneratorBreaker();
        }
        return true;

      case 'CHEM_SYNTHESIZER':
        if (this.modalDwellTimer >= 0.45) {
          this.modalDwellTimer = 0;
          if (ctx.sim.roomId === 'medical') {
            cb.solveHerbicideSynth();
          } else if (ctx.sim.b2SynthCyclePhase === 'DISTILLING') {
            cb.closeModal();
          } else {
            cb.solveChemSynth();
          }
        }
        return true;

      case 'AEGIS_OVERRIDE':
        if (this.modalDwellTimer >= 0.45) {
          this.modalDwellTimer = 0;
          cb.solveAegisOverride();
        }
        return true;

      case 'AIRLOCK_RESCUE_PANEL':
        if (this.modalDwellTimer >= 0.45) {
          this.modalDwellTimer = 0;
          if (hasKeyItem(ctx.ownedKeyItems, 'fuse_400a')) {
            cb.resolveAirlockFuse();
          } else if (
            ctx.inventory.some(
              (sl: AutopilotInventorySlot | null): boolean =>
                sl?.itemId === 'lithium_battery',
            )
          ) {
            cb.startAirlockBatteryWave();
          } else {
            cb.closeModal();
          }
        }
        return true;

      case 'B210_BRIDGE_CONSOLE':
        if (this.modalDwellTimer >= 0.5) {
          this.modalDwellTimer = 0;
          cb.closeModal();
        }
        return true;

      case 'B1_ELEVATOR_READY':
      case 'SURFACE_EXTRACTION':
        if (this.modalDwellTimer >= 0.6) {
          this.modalDwellTimer = 0;
          cb.completeMissionVictory();
        }
        return true;

      case 'UNNEUTRALIZED_ELEVATOR_WARNING':
        if (this.modalDwellTimer >= 0.45) {
          this.modalDwellTimer = 0;
          cb.closeModal();
        }
        return true;

      case 'CRT_SAVE':
        if (this.modalDwellTimer >= 0.45) {
          this.modalDwellTimer = 0;
          const saved: boolean = cb.saveAtCrtTerminal?.() ?? false;
          if (saved) {
            this.showcasedTechniques.add('crt_save');
          } else {
            this.navState.skippedOptionalUntil.set(
              'hs_brk_terminal',
              this.elapsedClock + 30,
            );
          }
          if (
            this.mode === 'showcase' &&
            !this.deathShowcaseDone &&
            (ctx.hasSavedSnapshot || saved)
          ) {
            this.deathShowcaseArmed = true;
            this.showcaseState.deathShowcaseArmed = true;
          }
          cb.closeModal();
        }
        return true;

      case 'STORAGE':
        if (this.modalDwellTimer >= 0.45) {
          this.modalDwellTimer = 0;
          this.manageInventoryVaultAndCraft(ctx, cb, false);
          this.showcasedTechniques.add('vault_transfer');
          this.showcasedTechniques.add('storage_vault');
          cb.closeModal();
        }
        return true;

      case 'INVENTORY':
      case 'MAP':
      case 'JOURNAL':
      case 'CCTV_MONITOR':
      case 'RECON_SUMMARY':
      default:
        if (this.modalDwellTimer >= 0.35) {
          this.modalDwellTimer = 0;
          cb.closeModal();
        }
        return true;
    }
  }

  public manageInventoryVaultAndCraft(
    ctx: AutopilotContext,
    cb: AutopilotCallbacks,
    inActiveCombat: boolean = false,
  ): boolean {
    const inventory: (AutopilotInventorySlot | null)[] = ctx.inventory;
    const holsters: readonly (string | null)[] = ctx.holsters;
    const sim: AutopilotSimSnapshot = ctx.sim;
    const inSafeRoom: boolean = SAFE_ROOM_IDS.has(sim.roomId);

    let emptySlots: number = 0;
    for (let i: number = 0; i < inventory.length; i++) {
      if (inventory[i] === null) emptySlots++;
    }

    const carriesWeapon = (w: string): boolean =>
      holsters.includes(w) ||
      inventory.some(
        (sl: AutopilotInventorySlot | null): boolean => sl?.itemId === w,
      );

    if (
      inSafeRoom &&
      tryManageSafeRoomVault(
        ctx,
        cb,
        emptySlots,
        carriesWeapon,
        this.mode,
        this.showcasedTechniques,
      )
    ) {
      return true;
    }

    for (let i: number = 0; i < inventory.length; i++) {
      const sl: AutopilotInventorySlot | null = inventory[i];
      if (sl && WEAPON_UPGRADE_PART_IDS.has(sl.itemId)) {
        if (cb.installUpgradePart) {
          cb.installUpgradePart(i);
        } else {
          cb.activateInventorySlot(i);
        }
        this.showcasedTechniques.add('weapon_upgrade');
        return true;
      }
    }

    for (let i: number = 0; i < inventory.length; i++) {
      const sl: AutopilotInventorySlot | null = inventory[i];
      if (sl && INSTANT_UPGRADE_ITEM_IDS.has(sl.itemId)) {
        cb.activateInventorySlot(i);
        return true;
      }
    }

    if (
      this.mode === 'showcase' &&
      !this.showcasedTechniques.has('lens_battery') &&
      cb.toggleLens
    ) {
      const hasLensKit: boolean =
        countItemStr(inventory, 'lens_repair_kit') > 0;
      const battCount: number = countItemStr(inventory, 'lithium_battery');
      const airlockResolved: boolean =
        sim.b1AirlockPhase === 'RESCUED' ||
        (sim.b1AirlockPhase as string) === 'DONE' ||
        sim.b1AirlockPhase === 'FAILED';
      const canUseBattery: boolean =
        battCount > 0 &&
        (airlockResolved || battCount > 1) &&
        (sim.flashlightBattery === undefined || sim.flashlightBattery < 99.5);
      if (hasLensKit || canUseBattery) {
        cb.toggleLens();
        this.showcasedTechniques.add('lens_battery');
        return true;
      }
    }

    if (this.mode === 'showcase' && !inActiveCombat && cb.equipBackpackWeapon) {
      const hasOpenHolster: boolean = holsters.some(
        (h: string | null): boolean => h === null,
      );
      const canSwapSafely: boolean =
        hasOpenHolster ||
        !isWeaponStr(sim.equippedWeapon) ||
        this.showcasedWeapons.has(sim.equippedWeapon);
      if (canSwapSafely) {
        for (let i: number = 0; i < inventory.length; i++) {
          const sl: AutopilotInventorySlot | null = inventory[i];
          if (!sl || !isWeaponStr(sl.itemId)) continue;
          if (!canEquipStr(ctx.operativeId, sl.itemId)) continue;
          if (holsters.includes(sl.itemId)) continue;
          if (this.showcasedWeapons.has(sl.itemId)) continue;
          const hasAmmoOrMelee: boolean =
            isMeleeWeaponId(sl.itemId) ||
            (sim.weaponMags[sl.itemId] ?? 0) > 0 ||
            getWeaponReserveCount(sl.itemId, inventory) > 0;
          if (hasAmmoOrMelee) {
            cb.equipBackpackWeapon(i);
            return true;
          }
        }
      }
    }

    const markCraftStarted = (): void => {
      this.localCraftHoldTimer = 0.25;
    };

    if (
      !inActiveCombat &&
      !sim.activeCraft &&
      tryFieldCraftOrCombine(ctx, cb, emptySlots, carriesWeapon, markCraftStarted)
    ) {
      return true;
    }

    if (
      !inSafeRoom &&
      emptySlots === 0 &&
      tryRelieveBackpackOverflow(ctx, cb, inActiveCombat, markCraftStarted)
    ) {
      return true;
    }

    return false;
  }

  public step(
    dt: number,
    ctx: AutopilotContext,
    callbacks: AutopilotCallbacks,
  ): AutopilotStatus {
    this.stepCount++;
    const safeDt: number = Math.max(0, dt);
    this.elapsedClock += safeDt;
    this.vaultCraftCooldown = Math.max(0, this.vaultCraftCooldown - safeDt);
    this.localCraftHoldTimer = Math.max(0, this.localCraftHoldTimer - safeDt);
    this.showcaseActionCooldown = Math.max(
      0,
      this.showcaseActionCooldown - safeDt,
    );
    if (
      this.deathShowcaseArmed &&
      (ctx.sim.roomId === 'b1_airlock' || ctx.sim.roomId.startsWith('b2_'))
    ) {
      this.deathShowcaseArmed = false;
      this.deathShowcaseDone = true;
    }
    this.showcaseState.showcaseMode = this.mode === 'showcase';
    this.showcaseState.deathShowcaseArmed = this.deathShowcaseArmed;
    this.showcaseState.deathShowcaseDone = this.deathShowcaseDone;

    if (!this.enabled) {
      return this.getStatus(ctx.sim.roomId);
    }

    if (this.handleActiveOverlaysAndModals(dt, ctx, callbacks)) {
      return this.getStatus(ctx.sim.roomId);
    }

    this.combatState.lockedTargetId = this.lockedTargetId;
    this.combatState.targetLockElapsedSec = this.targetLockElapsedSec;

    if (ctx.sim.activeCraft || this.localCraftHoldTimer > 0) {
      const combatDuringCraft: CombatStepResult = stepCombatAndSurvival(
        dt,
        ctx,
        callbacks,
        this.combatState,
        this.navState,
        this.showcaseState,
      );
      this.lockedTargetId = this.combatState.lockedTargetId;
      this.targetLockElapsedSec = this.combatState.targetLockElapsedSec;
      this.lastCombatTargetId = combatDuringCraft.targetId;
      if (combatDuringCraft.kiting) {
        this.localCraftHoldTimer = 0;
        callbacks.setMoveVector(
          combatDuringCraft.kiteMoveX,
          combatDuringCraft.kiteMoveY,
          combatDuringCraft.sprintAllowed,
          false,
        );
        return this.getStatus(ctx.sim.roomId);
      }
      callbacks.setMoveVector(0, 0, false, false);
      this.lastGoal = {
        kind: 'IDLE',
        label: ctx.sim.activeCraft
          ? `CRAFTING_${ctx.sim.activeCraft.recipeId}`
          : 'CRAFTING_FIELD',
      };
      return this.getStatus(ctx.sim.roomId);
    }

    const combat: CombatStepResult = stepCombatAndSurvival(
      dt,
      ctx,
      callbacks,
      this.combatState,
      this.navState,
      this.showcaseState,
    );
    this.lockedTargetId = this.combatState.lockedTargetId;
    this.targetLockElapsedSec = this.combatState.targetLockElapsedSec;
    this.lastCombatTargetId = combat.targetId;

    if (
      !combat.kiting &&
      !combat.stagingDeathActive &&
      this.vaultCraftCooldown <= 0
    ) {
      if (this.manageInventoryVaultAndCraft(ctx, callbacks, combat.engaging)) {
        this.vaultCraftCooldown = 0.35;
        if (this.localCraftHoldTimer > 0) {
          callbacks.setMoveVector(0, 0, false, false);
          this.lastGoal = {kind: 'IDLE', label: 'CRAFTING_START'};
          return this.getStatus(ctx.sim.roomId);
        }
      }
    }

    const goal: AutopilotGoal = resolveNextObjective(ctx, {
      mode: this.mode,
      showcasedTechniques: this.showcasedTechniques,
      showcasedWeapons: this.showcasedWeapons,
      isSkipped: (id: string): boolean => this.isOptionalSkipped(id),
      deathShowcaseArmed: this.deathShowcaseArmed,
      deathShowcaseDone: this.deathShowcaseDone,
    });
    this.lastGoal = goal;

    let moveTargetX: number | null = combat.overrideTargetX;
    let moveTargetY: number | null = combat.overrideTargetY;
    let nextDoor: RoomDoor | null = null;
    let optionalId: string | undefined = undefined;

    if (moveTargetX === null || moveTargetY === null) {
      if (goal.targetRoomId && goal.targetRoomId !== ctx.sim.roomId) {
        nextDoor = findNextRoomTowards(
          ctx.sim.roomId,
          goal.targetRoomId,
          ctx,
        );
        if (nextDoor) {
          moveTargetX = nextDoor.x + nextDoor.w * 0.5;
          moveTargetY = nextDoor.y + nextDoor.h * 0.5;
        }
      } else if (
        goal.targetX !== undefined &&
        goal.targetY !== undefined
      ) {
        moveTargetX = goal.targetX;
        moveTargetY = goal.targetY;
        optionalId = goal.targetId;
      }
    }
    this.lastNextDoorId = nextDoor?.id ?? null;

    if (combat.kiting) {
      callbacks.setMoveVector(
        combat.kiteMoveX,
        combat.kiteMoveY,
        combat.focus ? false : combat.sprintAllowed,
        combat.focus,
      );
      this.lastWaypoint = null;
      return this.getStatus(ctx.sim.roomId);
    }

    if (moveTargetX !== null && moveTargetY !== null) {
      const distDirect: number = Math.hypot(
        moveTargetX - ctx.sim.x,
        moveTargetY - ctx.sim.y,
      );
      if (
        (nextDoor && distDirect <= 64) ||
        (!nextDoor &&
          goal.kind === 'INTERACT_WORLD' &&
          distDirect <= 68 &&
          (!combat.engaging ||
            goal.targetId === 'railgun_climax' ||
            goal.targetId === 'b207_downed_partner'))
      ) {
        if (this.combatState.interactCooldown <= 0) {
          callbacks.triggerInteract();
          this.combatState.interactCooldown = 0.4;
        }
      }

      if (distDirect > 18) {
        const wp: WaypointResult = computeInRoomNextWaypoint(
          ctx,
          moveTargetX,
          moveTargetY,
          dt,
          this.navState,
          optionalId,
        );
        this.lastWaypoint = {x: wp.x, y: wp.y};

        if (wp.skipOptionalId) {
          this.navState.skippedOptionalUntil.set(
            wp.skipOptionalId,
            this.elapsedClock + 15,
          );
        }

        if (wp.smashCrateId && !combat.engaging) {
          const crate: AutopilotCrate | undefined = ctx.sim.crates.find(
            (c: AutopilotCrate): boolean => c.id === wp.smashCrateId,
          );
          if (crate && !crate.broken) {
            const cx: number = crate.x + crate.w * 0.5;
            const cy: number = crate.y + crate.h * 0.5;
            if (
              !isMeleeWeaponId(ctx.sim.equippedWeapon) &&
              this.combatState.weaponSwitchCooldown <= 0
            ) {
              const meleePick: {
                slotIdx: number;
                weapon: string | null;
                hasAmmo: boolean;
              } = selectBestHolsterWeapon(
                ctx,
                true,
                this.mode === 'showcase',
                this.showcasedWeapons,
              );
              if (meleePick.slotIdx !== -1) {
                callbacks.selectWeapon(meleePick.slotIdx);
                this.combatState.weaponSwitchCooldown = 0.5;
              }
            }
            this.combatState.lastAimAngle = Math.atan2(
              cy - ctx.sim.y,
              cx - ctx.sim.x,
            );
            callbacks.setAimTarget(cx, cy);
            if (ctx.sim.fireCooldown <= 0 && ctx.sim.reloadTimer <= 0) {
              callbacks.triggerAttack();
              if (
                ctx.sim.equippedWeapon &&
                ctx.sim.equippedWeapon !== 'unarmed'
              ) {
                this.showcasedWeapons.add(ctx.sim.equippedWeapon);
              }
            }
          }
        }

        const dx: number = wp.x - ctx.sim.x;
        const dy: number = wp.y - ctx.sim.y;
        const len: number = Math.hypot(dx, dy);
        if (len > 4) {
          const mx: number = dx / len;
          const my: number = dy / len;
          const canSprint: boolean =
            combat.sprintAllowed &&
            !combat.focus &&
            ctx.sim.stamina > 35 &&
            distDirect > 110;
          callbacks.setMoveVector(mx, my, canSprint, combat.focus);
          if (
            !combat.aimingAtTarget &&
            this.combatState.quickTurnHoldTimer <= 0
          ) {
            const aimAlphaNav: number = clampVal(safeDt * 14, 0.15, 1);
            if (!this.combatState.hasAimInit) {
              this.combatState.smoothAimX = wp.x;
              this.combatState.smoothAimY = wp.y;
              this.combatState.hasAimInit = true;
            } else {
              this.combatState.smoothAimX +=
                (wp.x - this.combatState.smoothAimX) * aimAlphaNav;
              this.combatState.smoothAimY +=
                (wp.y - this.combatState.smoothAimY) * aimAlphaNav;
            }
            this.combatState.lastAimAngle = Math.atan2(
              this.combatState.smoothAimY - ctx.sim.y,
              this.combatState.smoothAimX - ctx.sim.x,
            );
            callbacks.setAimTarget(
              this.combatState.smoothAimX,
              this.combatState.smoothAimY,
            );
          }
        } else {
          callbacks.setMoveVector(0, 0, false, combat.focus);
        }
        return this.getStatus(ctx.sim.roomId);
      }
    }

    this.lastWaypoint = null;
    callbacks.setMoveVector(0, 0, false, combat.focus);
    return this.getStatus(ctx.sim.roomId);
  }
}
