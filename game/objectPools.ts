import {DIFFICULTY_SPECS} from './difficulty';
import {computeEnemyMaxHp} from './enemyStats';
import {
  ArmedFloorGrenade,
  BioHuskEntity,
  DifficultyId,
  EnemyVariantId,
  HuskBehaviorState,
  ItemId,
  RoomId,
  WorldPickup,
} from './types';

// ============================================================================
// 1. PRE-ALLOCATED OBJECT POOLS (ZERO PER-FRAME ALLOCATIONS)
// ============================================================================

export interface EnemyAcquireSpec {
  id: string;
  roomId: RoomId;
  variant?: EnemyVariantId;
  x: number;
  y: number;
  ax?: number;
  ay?: number;
  bx?: number;
  by?: number;
  angle?: number;
  hp?: number;
  maxHp?: number;
  state?: HuskBehaviorState;
  ambush?: boolean;
  difficulty?: DifficultyId;
  ngPlusExtra?: boolean;
  s00Spawned?: boolean;
  extWardenBoss?: boolean;
  dormant?: boolean;
  roomWidth?: number;
  roomHeight?: number;
}

export interface EnemyEntityPool {
  capacity: number;
  slots: BioHuskEntity[];
}

function createBlankPooledEnemy(index: number): BioHuskEntity {
  return {
    id: `pooled_enemy_${index}`,
    roomId: 'reception',
    variant: 'husk',
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    angle: 0,
    hp: 0,
    maxHp: 100,
    state: 'DEAD',
    stateTimer: 0,
    stridePhase: 0,
    windupDuration: undefined,
    windupTargetX: undefined,
    windupTargetY: undefined,
    wardenAttackKind: undefined,
    chargeCooldown: 0,
    shockedTimer: 0,
    blindedTimer: 0,
    burningTimer: 0,
    spitCooldown: 2,
    caughtInBeam: false,
    armorBroken: false,
    armorHp: 0,
    wardenDropsGiven: 0,
    crossRoomTimer: 0,
    acousticAlertTimer: 0,
    loseSightTimer: 0,
    patrolA: {x: 0, y: 0},
    patrolB: {x: 0, y: 0},
    patrolTarget: 'B',
    twitchTimer: 1.5,
    groanCooldown: 2.5,
    hitFlashTimer: 0,
    isAmbushVariant: false,
    ngPlusExtra: false,
    s00Spawned: false,
    extWardenBoss: false,
    droppedCraftLoot: false,
    armCrippled: false,
    armCrippleWindupHandled: false,
    legCrippled: false,
    headDazedTimer: 0,
    limbZoneHealth: {head: 100, torso: 100, arms: 100, legs: 100},
    flankSlotIndex: undefined,
    flankTargetKind: undefined,
    staggerBuildup: 0,
    flinchCooldown: 0,
    vulnerableBackplateTimer: 0,
    shieldRicochetsTaken: 0,
    chilledTimer: 0,
    chillSlowPct: 0,
    hyperArmorTimer: 0,
    tensionFlashTimer: 0,
    shockImmunityTimer: 0,
    chillMeter: 0,
    frozenTimer: 0,
    bleedTimer: 0,
    meleeCounterCooldown: 0,
    strafeSign: undefined,
    strafeSwitchTimer: 0,
    aiSeed: undefined,
    investigateX: undefined,
    investigateY: undefined,
    investigatePauseTimer: 0,
    investigateMaxPause: 0,
    investigatePriority: 0,
    investigateSourceType: undefined,
    pooledActive: false,
    dormant: true,
  };
}

export function poolResetEnemy(
  target: BioHuskEntity,
  spec: EnemyAcquireSpec,
): BioHuskEntity {
  const diff: DifficultyId = spec.difficulty ?? 'standard';
  const dSpec = DIFFICULTY_SPECS[diff];
  const variant: EnemyVariantId = spec.variant ?? 'husk';
  const computedMaxHp = spec.maxHp ?? computeEnemyMaxHp(variant, diff);
  const resolvedHp = spec.hp ?? computedMaxHp;
  const ax = spec.ax ?? spec.x;
  const ay = spec.ay ?? spec.y;
  let bx = spec.bx ?? spec.x;
  let by = spec.by ?? spec.y;
  if (Math.hypot(bx - ax, by - ay) < 12) {
    const halfW = (spec.roomWidth ?? 1200) * 0.5;
    bx = spec.x >= halfW ? Math.max(64, spec.x - 84) : spec.x + 84;
    by = spec.y;
  }

  target.id = spec.id;
  target.roomId = spec.roomId;
  target.variant = variant;
  target.x = spec.x;
  target.y = spec.y;
  target.vx = 0;
  target.vy = 0;
  target.angle =
    spec.angle ??
    (bx !== spec.x || by !== spec.y
      ? Math.atan2(by - spec.y, bx - spec.x)
      : 0);
  target.hp = resolvedHp;
  target.maxHp = computedMaxHp;
  target.state = spec.state ?? (spec.ambush ? 'PLAYING_DEAD' : 'PATROL');
  target.stateTimer = 0;
  target.stridePhase = Math.random() * 4;
  target.windupDuration = undefined;
  target.windupTargetX = undefined;
  target.windupTargetY = undefined;
  target.wardenAttackKind = undefined;
  target.chargeCooldown = 0;
  target.shockedTimer = 0;
  target.blindedTimer = 0;
  target.burningTimer = 0;
  target.spitCooldown = (1.4 + Math.random()) * dSpec.spitterCooldownMult;
  target.caughtInBeam = false;
  target.armorBroken = false;
  target.armorHp = variant === 'armored_riot_husk' ? 120 : 0;
  target.wardenDropsGiven = 0;
  target.crossRoomTimer = dSpec.wardenCrossRoomSec;
  target.acousticAlertTimer = 0;
  target.loseSightTimer = 0;
  target.patrolA.x = ax;
  target.patrolA.y = ay;
  target.patrolB.x = bx;
  target.patrolB.y = by;
  target.patrolTarget = 'B';
  target.twitchTimer = 1.4 + Math.random() * 1.2;
  target.groanCooldown = 2.0 + Math.random() * 2.5;
  target.hitFlashTimer = 0;
  target.isAmbushVariant = Boolean(spec.ambush);
  target.ngPlusExtra = Boolean(spec.ngPlusExtra);
  target.s00Spawned = Boolean(spec.s00Spawned);
  target.extWardenBoss = Boolean(spec.extWardenBoss);
  target.droppedCraftLoot = false;

  // V.A.T.S. Limb & Cripple state reset
  target.armCrippled = false;
  target.armCrippleWindupHandled = false;
  target.legCrippled = false;
  target.headDazedTimer = 0;
  if (!target.limbZoneHealth) {
    target.limbZoneHealth = {head: 100, torso: 100, arms: 100, legs: 100};
  } else {
    target.limbZoneHealth.head = 100;
    target.limbZoneHealth.torso = 100;
    target.limbZoneHealth.arms = 100;
    target.limbZoneHealth.legs = 100;
  }

  // AI Director & Combat status reset
  target.flankSlotIndex = undefined;
  target.flankTargetKind = undefined;
  target.staggerBuildup = 0;
  target.flinchCooldown = 0;
  target.vulnerableBackplateTimer = 0;
  target.shieldRicochetsTaken = 0;
  target.chilledTimer = 0;
  target.chillSlowPct = 0;
  target.hyperArmorTimer = 0;
  target.tensionFlashTimer = 0;
  target.shockImmunityTimer = 0;
  target.chillMeter = 0;
  target.frozenTimer = 0;
  target.bleedTimer = 0;
  target.meleeCounterCooldown = 0;
  target.strafeSign = undefined;
  target.strafeSwitchTimer = 0;
  target.aiSeed = undefined;

  // Acoustic Investigation reset
  target.investigateX = undefined;
  target.investigateY = undefined;
  target.investigatePauseTimer = 0;
  target.investigateMaxPause = 0;
  target.investigatePriority = 0;
  target.investigateSourceType = undefined;

  target.pooledActive = true;
  target.dormant = Boolean(spec.dormant);
  return target;
}

export function createEnemyPool(cap = 48): EnemyEntityPool {
  const safeCap = Math.max(1, Math.floor(cap));
  const slots: BioHuskEntity[] = new Array(safeCap);
  for (let i = 0; i < safeCap; i++) {
    slots[i] = createBlankPooledEnemy(i);
  }
  return {capacity: safeCap, slots};
}

export function acquirePooledEnemy(
  pool: EnemyEntityPool,
  spec: EnemyAcquireSpec,
): BioHuskEntity | null {
  for (let i = 0; i < pool.slots.length; i++) {
    if (!pool.slots[i].pooledActive) {
      return poolResetEnemy(pool.slots[i], spec);
    }
  }
  for (let i = 0; i < pool.slots.length; i++) {
    if (pool.slots[i].state === 'DEAD') {
      return poolResetEnemy(pool.slots[i], spec);
    }
  }
  return null;
}

export function releasePooledEnemy(
  _pool: EnemyEntityPool,
  enemy: BioHuskEntity,
): void {
  enemy.pooledActive = false;
  enemy.dormant = true;
  enemy.state = 'DEAD';
  enemy.hp = 0;
  enemy.vx = 0;
  enemy.vy = 0;
  enemy.flankSlotIndex = undefined;
  enemy.flankTargetKind = undefined;
}

export function resetEnemyPool(pool: EnemyEntityPool): void {
  for (let i = 0; i < pool.slots.length; i++) {
    releasePooledEnemy(pool, pool.slots[i]);
  }
}

// ============================================================================
// 2. DYNAMIC DROP POOL (HARD CAP 14 ACTIVE DROPS WITH OLDEST RECYCLING)
// ============================================================================

export interface PooledDropSlot extends WorldPickup {
  active: boolean;
  slotIndex: number;
  spawnSeq: number;
}

export interface DynamicDropPool {
  capacity: number;
  slots: PooledDropSlot[];
  nextSeq: number;
}

export function createDropPool(capacity = 14): DynamicDropPool {
  const safeCap = Math.max(1, Math.floor(capacity));
  const slots: PooledDropSlot[] = new Array(safeCap);
  for (let i = 0; i < safeCap; i++) {
    slots[i] = {
      id: `pooled_drop_${i}`,
      roomId: 'reception',
      x: 0,
      y: 0,
      itemId: 'ammo_9mm',
      quantity: 1,
      collected: true,
      isPooledDrop: true,
      magnetPull: false,
      spawnedAtSec: 0,
      active: false,
      slotIndex: i,
      spawnSeq: 0,
    };
  }
  return {capacity: safeCap, slots, nextSeq: 0};
}

export function spawnPooledDrop(
  pool: DynamicDropPool,
  opts: {
    id?: string;
    roomId: RoomId;
    x: number;
    y: number;
    itemId: ItemId;
    quantity: number;
    magnetPull?: boolean;
    spawnedAtSec?: number;
  },
): PooledDropSlot {
  let chosen: PooledDropSlot | null = null;
  for (let i = 0; i < pool.slots.length; i++) {
    const slot = pool.slots[i];
    if (!slot.active || slot.collected) {
      chosen = slot;
      break;
    }
  }
  if (!chosen) {
    let oldest = pool.slots[0];
    for (let i = 1; i < pool.slots.length; i++) {
      if (pool.slots[i].spawnSeq < oldest.spawnSeq) {
        oldest = pool.slots[i];
      }
    }
    chosen = oldest;
  }

  pool.nextSeq += 1;
  chosen.id = opts.id ?? `pk_pool_${chosen.slotIndex}_${pool.nextSeq}`;
  chosen.roomId = opts.roomId;
  chosen.x = opts.x;
  chosen.y = opts.y;
  chosen.itemId = opts.itemId;
  chosen.quantity = Math.max(1, opts.quantity);
  chosen.collected = false;
  chosen.isPooledDrop = true;
  chosen.magnetPull = Boolean(opts.magnetPull);
  chosen.spawnedAtSec = opts.spawnedAtSec ?? 0;
  chosen.active = true;
  chosen.spawnSeq = pool.nextSeq;
  return chosen;
}

export function deactivatePooledDrop(drop: PooledDropSlot): void {
  drop.active = false;
  drop.collected = true;
  drop.magnetPull = false;
}

export function resetDropPool(pool: DynamicDropPool): void {
  pool.nextSeq = 0;
  for (let i = 0; i < pool.slots.length; i++) {
    const slot = pool.slots[i];
    slot.active = false;
    slot.collected = true;
    slot.magnetPull = false;
    slot.spawnedAtSec = 0;
    slot.spawnSeq = 0;
  }
}

// ============================================================================
// 3. ARMED GRENADE POOL (CAPACITY 12)
// ============================================================================

export interface PooledArmedGrenade extends ArmedFloorGrenade {
  active: boolean;
  slotIndex: number;
  spawnSeq: number;
}

export interface ArmedGrenadePool {
  capacity: number;
  slots: PooledArmedGrenade[];
  nextSeq: number;
}

export function createGrenadePool(capacity = 12): ArmedGrenadePool {
  const safeCap = Math.max(1, Math.floor(capacity));
  const slots: PooledArmedGrenade[] = new Array(safeCap);
  for (let i = 0; i < safeCap; i++) {
    slots[i] = {
      id: `pooled_grenade_${i}`,
      roomId: 'reception',
      x: 0,
      y: 0,
      fuseTimer: 0,
      maxFuse: 1.5,
      tickAccum: 0,
      active: false,
      slotIndex: i,
      spawnSeq: 0,
    };
  }
  return {capacity: safeCap, slots, nextSeq: 0};
}

export function spawnPooledGrenade(
  pool: ArmedGrenadePool,
  opts: {
    id?: string;
    roomId: RoomId;
    x: number;
    y: number;
    fuseTimer?: number;
    maxFuse?: number;
  },
): PooledArmedGrenade {
  let chosen: PooledArmedGrenade | null = null;
  for (let i = 0; i < pool.slots.length; i++) {
    if (!pool.slots[i].active) {
      chosen = pool.slots[i];
      break;
    }
  }
  if (!chosen) {
    let oldest = pool.slots[0];
    for (let i = 1; i < pool.slots.length; i++) {
      if (pool.slots[i].spawnSeq < oldest.spawnSeq) {
        oldest = pool.slots[i];
      }
    }
    chosen = oldest;
  }

  pool.nextSeq += 1;
  const maxFuse = opts.maxFuse ?? 1.5;
  chosen.id = opts.id ?? `ag_pool_${chosen.slotIndex}_${pool.nextSeq}`;
  chosen.roomId = opts.roomId;
  chosen.x = opts.x;
  chosen.y = opts.y;
  chosen.fuseTimer = opts.fuseTimer ?? maxFuse;
  chosen.maxFuse = maxFuse;
  chosen.tickAccum = 0;
  chosen.active = true;
  chosen.spawnSeq = pool.nextSeq;
  return chosen;
}

export function deactivatePooledGrenade(g: PooledArmedGrenade): void {
  g.active = false;
  g.fuseTimer = 0;
  g.tickAccum = 0;
}

export function resetGrenadePool(pool: ArmedGrenadePool): void {
  pool.nextSeq = 0;
  for (let i = 0; i < pool.slots.length; i++) {
    deactivatePooledGrenade(pool.slots[i]);
  }
}

// ============================================================================
// 4. CACHED REUSABLE RADIAL GLOW STAMPS (BAKED LAZILY ONCE PER COLOR KEY)
// ============================================================================

export type GlowColorKey =
  | 'white'
  | 'amber'
  | 'cyan'
  | 'crimson'
  | 'emerald'
  | 'indigo'
  | 'frost'
  | 'violet'
  | 'bio_ichor'
  | 'scorch';

const GLOW_STAMP_SIZE = 128;
const GLOW_STAMP_CACHE = new Map<GlowColorKey, HTMLCanvasElement>();

function paintGlowStampGradient(
  ctx: CanvasRenderingContext2D,
  colorKey: GlowColorKey,
  size: number,
): void {
  const half = size * 0.5;
  const g = ctx.createRadialGradient(half, half, 1, half, half, half);

  switch (colorKey) {
    case 'white':
      g.addColorStop(0, 'rgba(255, 255, 255, 1)');
      g.addColorStop(0.55, 'rgba(255, 255, 255, 0.58)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      break;
    case 'amber':
      g.addColorStop(0, 'rgba(255, 243, 176, 1)');
      g.addColorStop(0.32, 'rgba(245, 158, 11, 0.85)');
      g.addColorStop(0.68, 'rgba(245, 158, 11, 0.34)');
      g.addColorStop(1, 'rgba(245, 158, 11, 0)');
      break;
    case 'cyan':
      g.addColorStop(0, 'rgba(224, 242, 254, 1)');
      g.addColorStop(0.35, 'rgba(34, 211, 238, 0.86)');
      g.addColorStop(0.7, 'rgba(46, 196, 182, 0.35)');
      g.addColorStop(1, 'rgba(34, 211, 238, 0)');
      break;
    case 'crimson':
      g.addColorStop(0, 'rgba(252, 165, 165, 0.96)');
      g.addColorStop(0.35, 'rgba(217, 4, 41, 0.9)');
      g.addColorStop(0.72, 'rgba(217, 4, 41, 0.36)');
      g.addColorStop(1, 'rgba(217, 4, 41, 0)');
      break;
    case 'emerald':
      g.addColorStop(0, 'rgba(167, 243, 208, 0.96)');
      g.addColorStop(0.4, 'rgba(16, 185, 129, 0.86)');
      g.addColorStop(0.72, 'rgba(46, 196, 182, 0.34)');
      g.addColorStop(1, 'rgba(16, 185, 129, 0)');
      break;
    case 'indigo':
      g.addColorStop(0, 'rgba(199, 210, 254, 0.96)');
      g.addColorStop(0.4, 'rgba(129, 140, 248, 0.86)');
      g.addColorStop(0.72, 'rgba(99, 102, 241, 0.34)');
      g.addColorStop(1, 'rgba(129, 140, 248, 0)');
      break;
    case 'frost':
      g.addColorStop(0, 'rgba(224, 242, 254, 1)');
      g.addColorStop(0.42, 'rgba(103, 232, 249, 0.82)');
      g.addColorStop(0.74, 'rgba(34, 211, 238, 0.3)');
      g.addColorStop(1, 'rgba(34, 211, 238, 0)');
      break;
    case 'violet':
      g.addColorStop(0, 'rgba(243, 232, 255, 0.96)');
      g.addColorStop(0.4, 'rgba(167, 139, 250, 0.86)');
      g.addColorStop(0.72, 'rgba(139, 92, 246, 0.34)');
      g.addColorStop(1, 'rgba(139, 92, 246, 0)');
      break;
    case 'bio_ichor':
      g.addColorStop(0, 'rgba(127, 29, 29, 1)');
      g.addColorStop(0.58, 'rgba(153, 8, 30, 0.68)');
      g.addColorStop(1, 'rgba(153, 8, 30, 0)');
      break;
    case 'scorch':
      g.addColorStop(0, 'rgba(4, 6, 10, 1)');
      g.addColorStop(0.55, 'rgba(18, 22, 29, 0.68)');
      g.addColorStop(1, 'rgba(18, 22, 29, 0)');
      break;
  }

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
}

export function getCachedGlowStamp(
  colorKey: GlowColorKey,
): HTMLCanvasElement | null {
  const existing = GLOW_STAMP_CACHE.get(colorKey);
  if (existing) return existing;
  if (typeof document === 'undefined') return null;

  const cvs = document.createElement('canvas');
  cvs.width = GLOW_STAMP_SIZE;
  cvs.height = GLOW_STAMP_SIZE;
  const gCtx = cvs.getContext('2d');
  if (!gCtx) return null;

  paintGlowStampGradient(gCtx, colorKey, GLOW_STAMP_SIZE);
  GLOW_STAMP_CACHE.set(colorKey, cvs);
  return cvs;
}

export function drawCachedGlowStamp(
  ctx: CanvasRenderingContext2D,
  colorKey: GlowColorKey,
  cx: number,
  cy: number,
  radius: number,
  alpha = 1,
): void {
  if (
    !Number.isFinite(cx) ||
    !Number.isFinite(cy) ||
    !Number.isFinite(radius) ||
    radius <= 0 ||
    alpha <= 0.001
  ) {
    return;
  }
  const stamp = getCachedGlowStamp(colorKey);
  if (!stamp) return;

  const prevAlpha = ctx.globalAlpha;
  ctx.globalAlpha = prevAlpha * Math.max(0, Math.min(1, alpha));
  ctx.drawImage(stamp, cx - radius, cy - radius, radius * 2, radius * 2);
  ctx.globalAlpha = prevAlpha;
}

// ============================================================================
// 5. VIEWPORT FRUSTUM CULLING HELPER
// ============================================================================

export function isRectInViewportFrustum(
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  zoom: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  pad = 120,
): boolean {
  const safeZoom = zoom > 0.05 ? zoom : 1;
  const worldW = viewW / safeZoom;
  const worldH = viewH / safeZoom;
  return (
    rx + rw >= camX - pad &&
    rx <= camX + worldW + pad &&
    ry + rh >= camY - pad &&
    ry <= camY + worldH + pad
  );
}
