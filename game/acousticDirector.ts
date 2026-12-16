import {achievementDirector} from './achievementDirector';
import {Segment2D, castSingleRay} from './raycast';
import {BioHuskEntity, RoomId} from './types';
import {foleyEngine} from './foleyEngine';

export type AcousticPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type AcousticSourceType =
  | 'FOOTSTEP'
  | 'SPRINT'
  | 'MUZZLE'
  | 'RICOCHET'
  | 'DECOY'
  | 'LURE_PANEL'
  | 'EXPLOSION';

export interface EmitSoundParams {
  x: number;
  y: number;
  radius: number;
  priority: AcousticPriority;
  sourceType: AcousticSourceType;
  roomId?: RoomId;
  durationMult?: number;
}

export interface AcousticRing {
  active: boolean;
  roomId: RoomId;
  x: number;
  y: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  delaySec?: number;
  sourceType: AcousticSourceType;
  priority: AcousticPriority;
}

export function canEnemyHearDecoyAt(
  h: BioHuskEntity,
  tx: number,
  ty: number,
  radius: number,
  segments: Segment2D[],
  segCount: number,
  crawlerAcousticMult: number,
): boolean {
  if (
    h.state === 'DEAD' ||
    h.state === 'DOWNED_KNEE' ||
    h.state === 'STAGGER' ||
    h.state === 'WINDUP' ||
    h.state === 'LUNGE' ||
    h.state === 'SPIT_WINDUP'
  ) {
    return false;
  }
  const d = Math.hypot(h.x - tx, h.y - ty);
  let blockedByWall = false;
  if (d > 8) {
    const ang = Math.atan2(h.y - ty, h.x - tx);
    const rayDist = castSingleRay(tx, ty, ang, d, segments, segCount);
    if (rayDist < d - 8) {
      blockedByWall = true;
    }
  }
  let effRadius = blockedByWall ? radius * WALL_ATTENUATION_FACTOR : radius;
  if ((h.variant ?? 'husk') === 'blind_crawler') {
    effRadius *= crawlerAcousticMult;
  }
  return d <= effRadius;
}

export interface AcousticEventRecord {
  active: boolean;
  seq: number;
  roomId: RoomId;
  x: number;
  y: number;
  radius: number;
  priority: AcousticPriority;
  priorityRank: number;
  sourceType: AcousticSourceType;
  remainingSec: number;
  durationMult: number;
}

export interface AcousticDispatchContext {
  roomId: RoomId;
  segments: Segment2D[];
  segCount: number;
  husks: BioHuskEntity[];
  crawlerAcousticMult: number;
  playerX: number;
  playerY: number;
}

export const ACOUSTIC_RING_LIFESPAN_SEC = 0.35; // 350ms fast-fading diegetic ripple rings
export const WALL_ATTENUATION_FACTOR = 0.7; // -30% effective hearing radius through solid walls
export const HEAVY_GUNFIRE_NO_ATTENUATION_RADIUS = 320;
export const BLIND_CRAWLER_MIN_SOUND_PX = 60;
export const STEALTH_NOISE_RADIUS_MULTIPLIER = 0.5;

export function computeStealthNoiseRadius(
  baseRadius: number,
  isStealthActive: boolean,
  outfitNoiseMult = 1.0,
): number {
  const stealthMult = isStealthActive ? STEALTH_NOISE_RADIUS_MULTIPLIER : 1.0;
  return Math.max(0, baseRadius * outfitNoiseMult * stealthMult);
}

export function getAcousticPriorityRank(priority: AcousticPriority): number {
  switch (priority) {
    case 'CRITICAL':
      return 4;
    case 'HIGH':
      return 3;
    case 'MEDIUM':
      return 2;
    case 'LOW':
    default:
      return 1;
  }
}

const RING_POOL_MAX = 28;
const EVENT_POOL_MAX = 20;

export class AcousticDirector {
  private rings: AcousticRing[] = Array.from({length: RING_POOL_MAX}, () => ({
    active: false,
    roomId: 'reception' as RoomId,
    x: 0,
    y: 0,
    maxRadius: 65,
    life: 0,
    maxLife: ACOUSTIC_RING_LIFESPAN_SEC,
    sourceType: 'FOOTSTEP',
    priority: 'LOW',
  }));

  private events: AcousticEventRecord[] = Array.from(
    {length: EVENT_POOL_MAX},
    () => ({
      active: false,
      seq: 0,
      roomId: 'reception' as RoomId,
      x: 0,
      y: 0,
      radius: 0,
      priority: 'LOW',
      priorityRank: 1,
      sourceType: 'FOOTSTEP',
      remainingSec: 0,
      durationMult: 1,
    }),
  );

  private activeRoomId: RoomId = 'reception';
  private seqCounter = 1;
  private dispatchCtx: AcousticDispatchContext | null = null;

  public resetForRoom(roomId: RoomId): void {
    this.activeRoomId = roomId;
    for (let i = 0; i < this.rings.length; i++) {
      this.rings[i].active = false;
    }
    for (let i = 0; i < this.events.length; i++) {
      this.events[i].active = false;
    }
  }

  public setDispatchContext(ctx: AcousticDispatchContext): void {
    this.activeRoomId = ctx.roomId;
    this.dispatchCtx = ctx;
  }

  public tick(dt: number, roomId: RoomId): void {
    this.activeRoomId = roomId;
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      if (!r.active) continue;
      if (r.roomId !== roomId) {
        r.active = false;
        continue;
      }
      if ((r.delaySec ?? 0) > 0) {
        r.delaySec = Math.max(0, (r.delaySec ?? 0) - dt);
        continue;
      }
      r.life -= dt;
      if (r.life <= 0) {
        r.active = false;
      }
    }

    for (let i = 0; i < this.events.length; i++) {
      const ev = this.events[i];
      if (!ev.active) continue;
      if (ev.roomId !== roomId) {
        ev.active = false;
        continue;
      }
      ev.remainingSec -= dt;
      if (ev.remainingSec <= 0) {
        ev.active = false;
      }
    }
  }

  public getActiveRings(roomId: RoomId): readonly AcousticRing[] {
    void roomId;
    return this.rings;
  }

  public getActiveEvents(): readonly AcousticEventRecord[] {
    return this.events;
  }

  /**
   * Emits an acoustic event, spawns its 350ms diegetic floor ripple ring,
   * applies -30% wall attenuation (exempting >=320px heavy gunfire and CRITICAL room lures),
   * and dispatches INVESTIGATE / lure pursuit transitions to active enemies in the room.
   */
  public emitSound(
    params: EmitSoundParams,
    ctxOverride?: AcousticDispatchContext,
  ): void {
    const {x, y, radius, priority, sourceType} = params;
    if (radius <= 0 || !Number.isFinite(x) || !Number.isFinite(y)) return;

    const targetRoom = params.roomId ?? this.activeRoomId;
    const rank = getAcousticPriorityRank(priority);

    // 1. Spawn Diegetic Floor Ripple Ring(s) (3 staggered amber waves for DECOY!)
    const ringCount = sourceType === 'DECOY' ? 3 : 1;
    for (let rc = 0; rc < ringCount; rc++) {
      let ringSlot = this.rings.find((r) => !r.active);
      if (!ringSlot) {
        ringSlot = this.rings[rc % this.rings.length];
      }
      ringSlot.active = true;
      ringSlot.roomId = targetRoom;
      ringSlot.x = x;
      ringSlot.y = y;
      ringSlot.maxRadius = Math.max(24, radius);
      const ringDur =
        sourceType === 'DECOY' ? 0.65 : ACOUSTIC_RING_LIFESPAN_SEC;
      ringSlot.maxLife = ringDur;
      ringSlot.life = ringDur;
      ringSlot.delaySec = sourceType === 'DECOY' ? rc * 0.14 : 0;
      ringSlot.sourceType = sourceType;
      ringSlot.priority = priority;
    }

    // 2. Record Acoustic Event in Pool
    let evSlot = this.events.find((e) => !e.active);
    if (!evSlot) {
      evSlot = this.events[0];
    }
    this.seqCounter += 1;
    evSlot.active = true;
    evSlot.seq = this.seqCounter;
    evSlot.roomId = targetRoom;
    evSlot.x = x;
    evSlot.y = y;
    evSlot.radius = radius;
    evSlot.priority = priority;
    evSlot.priorityRank = rank;
    const durMult = Math.max(0.5, params.durationMult ?? 1.0);
    evSlot.sourceType = sourceType;
    evSlot.durationMult = durMult;
    evSlot.remainingSec =
      (sourceType === 'DECOY' || sourceType === 'LURE_PANEL' ? 3.5 : 2.2) *
      (sourceType === 'DECOY' ? durMult : 1.0);

    // 3. Dispatch to Active Enemies in Room
    const ctx = ctxOverride ?? this.dispatchCtx;
    if (ctx && ctx.roomId === targetRoom) {
      this.dispatchEventToEnemies(evSlot, ctx);
    }
  }

  private dispatchEventToEnemies(
    ev: AcousticEventRecord,
    ctx: AcousticDispatchContext,
  ): void {
    const immuneToWall =
      ev.radius >= HEAVY_GUNFIRE_NO_ATTENUATION_RADIUS ||
      (ev.sourceType === 'LURE_PANEL' && ev.priority === 'CRITICAL');

    for (let i = 0; i < ctx.husks.length; i++) {
      const h = ctx.husks[i];
      if (h.roomId !== ctx.roomId) continue;
      if (
        h.state === 'DEAD' ||
        h.state === 'DOWNED_KNEE' ||
        h.state === 'STAGGER' ||
        h.state === 'WINDUP' ||
        h.state === 'LUNGE' ||
        h.state === 'SPIT_WINDUP'
      ) {
        continue;
      }

      const variant = h.variant ?? 'husk';
      const isCrawler = variant === 'blind_crawler';
      const isWarden = variant === 'bio_warden';

      // Normal Walk (65px, LOW) alerts ONLY nearby Blind Crawlers
      if (ev.priority === 'LOW' && !isCrawler) {
        continue;
      }
      // Blind Crawlers react instantaneously to any sound > 60px
      if (isCrawler && ev.radius <= BLIND_CRAWLER_MIN_SOUND_PX) {
        continue;
      }

      const d = Math.hypot(h.x - ev.x, h.y - ev.y);
      let blockedByWall = false;
      if (!immuneToWall && d > 8) {
        const ang = Math.atan2(h.y - ev.y, h.x - ev.x);
        const rayDist = castSingleRay(
          ev.x,
          ev.y,
          ang,
          d,
          ctx.segments,
          ctx.segCount,
        );
        if (rayDist < d - 8) {
          blockedByWall = true;
        }
      }

      let effRadius = blockedByWall
        ? ev.radius * WALL_ATTENUATION_FACTOR
        : ev.radius;
      if (isCrawler) {
        effRadius *= ctx.crawlerAcousticMult;
      }

      if (d > effRadius) {
        continue;
      }

      // Check whether enemy currently has direct visual Line-Of-Sight to the player
      const dp = Math.hypot(ctx.playerX - h.x, ctx.playerY - h.y);
      let hasDirectPlayerLos = false;
      if (!isCrawler && dp > 0.1 && dp < 360) {
        const angP = Math.atan2(ctx.playerY - h.y, ctx.playerX - h.x);
        const losP = castSingleRay(
          h.x,
          h.y,
          angP,
          dp,
          ctx.segments,
          ctx.segCount,
        );
        hasDirectPlayerLos = losP >= dp - 10;
      }

      // Bio-Warden (B1 Stalker): If not in direct LOS, moves to investigate CRITICAL decoys or steam valves for 3.5s
      if (isWarden) {
        if (hasDirectPlayerLos && h.state === 'CHASE') {
          continue;
        }
        const shouldWardenInvestigate =
          ev.priority === 'CRITICAL' ||
          ((h.state === 'PATROL' || h.state === 'INVESTIGATE') &&
            (ev.sourceType === 'MUZZLE' ||
              ev.sourceType === 'RICOCHET' ||
              ev.sourceType === 'SPRINT' ||
              ev.sourceType === 'EXPLOSION'));
        if (!shouldWardenInvestigate) {
          continue;
        }
        if (
          h.state === 'INVESTIGATE' &&
          (h.investigatePriority ?? 0) > ev.priorityRank
        ) {
          continue;
        }
        h.state = 'INVESTIGATE';
        h.dormant = false;
        h.investigateX = ev.x;
        h.investigateY = ev.y;
        h.investigatePauseTimer = 0;
        h.investigateMaxPause =
          ev.sourceType === 'DECOY' ? 3.5 * ev.durationMult : 3.5;
        h.investigatePriority = ev.priorityRank;
        h.investigateSourceType = ev.sourceType;
        h.acousticAlertTimer = Math.max(
          h.acousticAlertTimer ?? 0,
          ev.sourceType === 'DECOY' ? 5.5 * ev.durationMult : 5.5,
        );
        continue;
      }

      // Blind Crawlers: Instantly sprint toward loudest/most recent Decoy, Lure Panel, Ricochet, or Gunshot
      if (isCrawler) {
        const curPrio =
          h.state === 'INVESTIGATE' ? (h.investigatePriority ?? 0) : 0;
        // Prioritize louder/equal-or-higher priority sounds, OR let any Lure/Decoy/Ricochet redirect a chasing Crawler
        if (
          h.state === 'INVESTIGATE' &&
          curPrio > ev.priorityRank &&
          ev.sourceType !== 'DECOY' &&
          ev.sourceType !== 'LURE_PANEL'
        ) {
          continue;
        }
        h.state = 'INVESTIGATE';
        h.dormant = false;
        h.investigateX = ev.x;
        h.investigateY = ev.y;
        h.investigatePauseTimer = 0;
        h.investigateMaxPause =
          ev.sourceType === 'DECOY' ? 4.5 * ev.durationMult : 2.5;
        h.investigatePriority = ev.priorityRank;
        h.investigateSourceType = ev.sourceType;
        h.acousticAlertTimer = Math.max(
          h.acousticAlertTimer ?? 0,
          ev.sourceType === 'DECOY' ? 5.5 * ev.durationMult : 5.0,
        );
        if (h.groanCooldown <= 0.4) {
          h.groanCooldown = 1.6;
          const isFastAlert =
            ev.sourceType === 'DECOY' ||
            ev.sourceType === 'SPRINT' ||
            ev.sourceType === 'LURE_PANEL' ||
            ev.sourceType === 'MUZZLE';
          foleyEngine.playSpatial(
            'crawler_chitter',
            h.x,
            h.y,
            ctx.playerX,
            ctx.playerY,
            {
              maxDistance: 540,
              occluded: blockedByWall,
              pitchScale: isFastAlert ? 1.18 : 1.0,
            },
          );
        }
        continue;
      }

      // Standard Mutants (Bio-Husk, Acid Spitter, Armored Riot-Husk):
      // CRITICAL Glass Bottle Decoy pulls Bio-Husks & Acid Spitters in range to investigate for 4.5s;
      // other sounds pull unalerted or out-of-LOS mutants!
      const isDecoyDistraction =
        ev.sourceType === 'DECOY' && ev.priority === 'CRITICAL';
      const isUnalerted =
        h.state === 'PATROL' ||
        h.state === 'PLAYING_DEAD' ||
        h.state === 'INVESTIGATE';
      const alertedOutOfLos =
        (h.state === 'CHASE' || h.state === 'RECOVER') &&
        (!hasDirectPlayerLos || isDecoyDistraction);

      if (!isUnalerted && !alertedOutOfLos) {
        continue;
      }

      // While already investigating a higher-priority sound (e.g. CRITICAL decoy), don't downgrade to lower priority
      if (
        h.state === 'INVESTIGATE' &&
        (h.investigatePriority ?? 0) > ev.priorityRank
      ) {
        continue;
      }

      // If both a low-profile muzzle (110px, MEDIUM) and a wall ricochet (210px, HIGH) fire,
      // priorityRank (3 > 2) ensures enemies prioritize the ricochet impact point!
      h.state = 'INVESTIGATE';
      h.dormant = false;
      h.investigateX = ev.x;
      h.investigateY = ev.y;
      h.investigatePauseTimer = 0;
      h.investigateMaxPause = isDecoyDistraction
        ? 4.5 * ev.durationMult
        : 2.5;
      h.investigatePriority = ev.priorityRank;
      h.investigateSourceType = ev.sourceType;
      h.acousticAlertTimer = Math.max(
        h.acousticAlertTimer ?? 0,
        isDecoyDistraction ? 5.5 * ev.durationMult : 4.0,
      );
    }
  }
}

export const acousticDirector = new AcousticDirector();

export function emitSound(
  params: EmitSoundParams,
  ctxOverride?: AcousticDispatchContext,
): void {
  acousticDirector.emitSound(params, ctxOverride);
}
