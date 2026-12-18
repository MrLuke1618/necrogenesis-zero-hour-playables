import {ASSET_URLS, getConfig} from '../constants';
import {
  ActionState,
  AssetsMap,
  SpriteActionConfig,
  SpriteAnimationState,
  SpriteRenderer,
} from '../SpriteRenderer';
import {
  CharacterCastId,
  DEV_CAST_SHOWCASE_ORDER,
  MISSING_CAST_ASSETS,
  drawCharacterLoadingRing,
  drawPixelCharacterPortrait128,
  drawPixelCharacterWorldSprite,
  getCachedCharacterAsset,
  preloadMissingCharacterAssets,
} from '../src/assets/characterSprites';
import {clamp} from '../utils/helper';
import {BossEncounterRuntime} from './bossSystem';
import {
  drawBatchAEnemyAtlasFrame,
  isBatchAEnemyAtlasReady,
  isBatchAEnemyId,
} from './enemyAtlases';
import {
  drawDirectionalContactShadow,
  drawDirectionalRimHighlight,
} from './engine25d';
import {getActiveGraphicsProfile} from './graphicsSettings';
import {drawCachedGlowStamp} from './objectPools';
import {
  canOperativeEquipWeapon,
  getCanonicalMeleeForOperative,
} from './operatives';
import {
  ElenaPrebakedSheetKey,
  drawElenaPrebakedFrame,
  isElenaPrebakedSheetReady,
  resolveElenaStanceFrame,
  warmAllElenaPrebakedSheets,
  warmElenaPrebakedSheet,
} from './elenaPrebakedSheets';
import {
  VancePrebakedSheetKey,
  drawVancePrebakedFrame,
  getVancePrebakedMuzzleOffset,
  isVancePrebakedSheetReady,
  resolveVanceStanceFrame,
  warmAllVancePrebakedSheets,
  warmVancePrebakedSheet,
} from './vancePrebakedSheets';
import {
  canUseVance8DirPilot,
  drawVancePilotWithWeaponSockets,
} from './weaponSockets';
import {
  BioHuskEntity,
  EquippedWeapon,
  OperativeAnimationState,
  OperativeId,
  OutfitId,
  RoomId,
  WeaponItemId,
} from './types';

export type StandeeSheetId =
  | 'vance'
  | 'elena'
  | 'husk'
  | 'blind_crawler'
  | 'acid_spitter'
  | 'armored_riot_husk'
  | 'bio_warden'
  | 'boss_goliath'
  | 'boss_hydra'
  | 'boss_apex_warden';

export const VANCE_STEADY_IDLE_FRAMES = [10, 11, 12, 13, 12, 11] as const;
export const ELENA_STEADY_IDLE_FRAMES = [5, 6, 6, 5] as const;

function makeStripConfig(
  assetKey: string,
  fps: number,
  loop = true,
  frameSequence?: readonly number[],
): SpriteActionConfig {
  return {
    imageUrl: assetKey,
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps,
    loop,
    frameSequence,
  };
}

export const STANDEE_ACTION_CONFIGS: Record<
  StandeeSheetId,
  Record<string, SpriteActionConfig>
> = {
  vance: {
    IDLE: makeStripConfig('vance_idle', 3.6, true, VANCE_STEADY_IDLE_FRAMES),
    WALK: makeStripConfig('vance_walk', 11, true),
    RUN: makeStripConfig('vance_run', 16, true),
    ATTACK: makeStripConfig('vance_attack', 20, true),
    HURT: makeStripConfig('vance_hurt', 14, false),
    DEATH: makeStripConfig('vance_death', 12, false),
  },
  elena: {
    IDLE: makeStripConfig('elena_idle', 3.2, true, ELENA_STEADY_IDLE_FRAMES),
    WALK: makeStripConfig('elena_walk', 11, true),
    RUN: makeStripConfig('elena_run', 16, true),
    ATTACK: makeStripConfig('elena_attack', 20, true),
    HURT: makeStripConfig('elena_hurt', 14, false),
    DEATH: makeStripConfig('elena_death', 12, false),
  },
  husk: {
    IDLE: makeStripConfig('husk_idle', 8, true),
    WALK: makeStripConfig('husk_walk', 9, true),
    RUN: makeStripConfig('husk_run', 15, true),
    ATTACK: makeStripConfig('husk_attack', 18, true),
    HURT: makeStripConfig('husk_hurt', 14, false),
    DEATH: makeStripConfig('husk_death', 11, false),
  },
  blind_crawler: {
    IDLE: makeStripConfig('crawler_idle', 9, true),
    WALK: makeStripConfig('crawler_walk', 12, true),
    HUMAN_CRAWL: makeStripConfig('crawler_human_crawl', 12, true),
    RUN: makeStripConfig('crawler_run', 18, true),
    ATTACK: makeStripConfig('crawler_attack', 20, true),
    HURT: makeStripConfig('crawler_hurt', 14, false),
    DEATH: makeStripConfig('crawler_death', 12, false),
  },
  acid_spitter: {
    IDLE: makeStripConfig('spitter_idle', 8, true),
    WALK: makeStripConfig('spitter_walk', 10, true),
    RUN: makeStripConfig('spitter_run', 15, true),
    ATTACK: makeStripConfig('spitter_attack', 18, true),
    HURT: makeStripConfig('spitter_hurt', 14, false),
    DEATH: makeStripConfig('spitter_death', 11, false),
  },
  armored_riot_husk: {
    IDLE: makeStripConfig('riot_idle', 8, true),
    WALK: makeStripConfig('riot_walk', 9, true),
    RUN: makeStripConfig('riot_run', 14, true),
    ATTACK: makeStripConfig('riot_attack', 17, true),
    HURT: makeStripConfig('riot_hurt', 14, false),
    DEATH: makeStripConfig('riot_death', 11, false),
  },
  bio_warden: {
    IDLE: makeStripConfig('warden_idle', 8, true),
    WALK: makeStripConfig('warden_walk', 10, true),
    RUN: makeStripConfig('warden_run', 15, true),
    ATTACK: makeStripConfig('warden_attack', 18, true),
    HURT: makeStripConfig('warden_hurt', 13, false),
    DEATH: makeStripConfig('warden_death', 11, false),
  },
  boss_goliath: {
    IDLE: makeStripConfig('boss_goliath_atlas', 8, true),
    WALK: makeStripConfig('boss_goliath_atlas', 10, true),
    RUN: makeStripConfig('boss_goliath_atlas', 16, true),
    ATTACK: makeStripConfig('boss_goliath_atlas', 18, true),
    HURT: makeStripConfig('boss_goliath_atlas', 12, false),
    DEATH: makeStripConfig('boss_goliath_atlas', 10, false),
  },
  boss_hydra: {
    IDLE: makeStripConfig('boss_hydra_atlas', 8, true),
    WALK: makeStripConfig('boss_hydra_atlas', 10, true),
    RUN: makeStripConfig('boss_hydra_atlas', 14, true),
    ATTACK: makeStripConfig('boss_hydra_atlas', 17, true),
    HURT: makeStripConfig('boss_hydra_atlas', 12, false),
    DEATH: makeStripConfig('boss_hydra_atlas', 10, false),
  },
  boss_apex_warden: {
    IDLE: makeStripConfig('boss_apex_warden_atlas', 8, true),
    WALK: makeStripConfig('boss_apex_warden_atlas', 11, true),
    RUN: makeStripConfig('boss_apex_warden_atlas', 16, true),
    ATTACK: makeStripConfig('boss_apex_warden_atlas', 19, true),
    HURT: makeStripConfig('boss_apex_warden_atlas', 13, false),
    DEATH: makeStripConfig('boss_apex_warden_atlas', 10, false),
  },
};

export const STANDEE_RENDERERS: Readonly<Record<StandeeSheetId, SpriteRenderer>> =
  Object.freeze({
    vance: new SpriteRenderer(STANDEE_ACTION_CONFIGS.vance),
    elena: new SpriteRenderer(STANDEE_ACTION_CONFIGS.elena),
    husk: new SpriteRenderer(STANDEE_ACTION_CONFIGS.husk),
    blind_crawler: new SpriteRenderer(STANDEE_ACTION_CONFIGS.blind_crawler),
    acid_spitter: new SpriteRenderer(STANDEE_ACTION_CONFIGS.acid_spitter),
    armored_riot_husk: new SpriteRenderer(
      STANDEE_ACTION_CONFIGS.armored_riot_husk,
    ),
    bio_warden: new SpriteRenderer(STANDEE_ACTION_CONFIGS.bio_warden),
    boss_goliath: new SpriteRenderer(STANDEE_ACTION_CONFIGS.boss_goliath),
    boss_hydra: new SpriteRenderer(STANDEE_ACTION_CONFIGS.boss_hydra),
    boss_apex_warden: new SpriteRenderer(
      STANDEE_ACTION_CONFIGS.boss_apex_warden,
    ),
  });

const EXTRACTION_ENEMY_SHEET_IDS: readonly StandeeSheetId[] = [
  'husk',
  'blind_crawler',
  'acid_spitter',
  'armored_riot_husk',
  'bio_warden',
];

const OPERATIVE_SHEET_IDS: readonly StandeeSheetId[] = ['vance', 'elena'];

const PRESLICE_STANDARD_ACTIONS: readonly ActionState[] = [
  'IDLE',
  'WALK',
  'RUN',
  'ATTACK',
  'HURT',
  'DEATH',
];

/**
 * Incrementally pre-slices active Extraction enemy spritesheets (`husk`, `blind_crawler`,
 * `acid_spitter`, `armored_riot_husk`, `bio_warden` × 6 actions) into adaptive `128x128`
 * (`LOW`) or `256x256` (`MEDIUM`/`HIGH`) offscreen canvases before combat begins.
 */
export function preSliceExtractionEnemySheets(
  assets: AssetsMap,
  maxSlicesPerCall = 12,
): number {
  const cellDim =
    getActiveGraphicsProfile().shadowQuality === 'simple' ? 128 : 256;
  const budget = Math.max(0, Math.floor(maxSlicesPerCall));
  let sliced = 0;

  for (let sIdx = 0; sIdx < EXTRACTION_ENEMY_SHEET_IDS.length; sIdx++) {
    if (sliced >= budget) break;
    const sheetId = EXTRACTION_ENEMY_SHEET_IDS[sIdx];
    const renderer = STANDEE_RENDERERS[sheetId];
    for (let aIdx = 0; aIdx < PRESLICE_STANDARD_ACTIONS.length; aIdx++) {
      if (sliced >= budget) break;
      const act = PRESLICE_STANDARD_ACTIONS[aIdx];
      if (renderer.isActionPreSliced(act, undefined, cellDim)) continue;
      if (renderer.preSliceAction(act, assets, undefined, cellDim)) {
        sliced += 1;
      }
    }
  }
  return sliced;
}

/**
 * Incrementally pre-slices fallback operative spritesheets (`vance`, `elena` × 6 actions)
 * into adaptive `128x128` (`LOW`) or `256x256` (`MEDIUM`/`HIGH`) offscreen canvases.
 */
export function preSliceAllOperativeSheets(
  assets: AssetsMap,
  maxSlicesPerCall = 12,
): number {
  const cellDim =
    getActiveGraphicsProfile().shadowQuality === 'simple' ? 128 : 256;
  const budget = Math.max(0, Math.floor(maxSlicesPerCall));
  let sliced = 0;

  for (let sIdx = 0; sIdx < OPERATIVE_SHEET_IDS.length; sIdx++) {
    if (sliced >= budget) break;
    const sheetId = OPERATIVE_SHEET_IDS[sIdx];
    const renderer = STANDEE_RENDERERS[sheetId];
    for (let aIdx = 0; aIdx < PRESLICE_STANDARD_ACTIONS.length; aIdx++) {
      if (sliced >= budget) break;
      const act = PRESLICE_STANDARD_ACTIONS[aIdx];
      if (renderer.isActionPreSliced(act, undefined, cellDim)) continue;
      if (renderer.preSliceAction(act, assets, undefined, cellDim)) {
        sliced += 1;
      }
    }
  }
  return sliced;
}

interface EntityAnimTracker {
  anim: SpriteAnimationState;
  facingRight: boolean;
  attackHoldTimer: number;
}

const ENTITY_TRACKERS = new Map<string, EntityAnimTracker>();

function getOrCreateTracker(
  key: string,
  initialAction = 'IDLE',
  initialFacingRight = true,
): EntityAnimTracker {
  let tr = ENTITY_TRACKERS.get(key);
  if (!tr) {
    tr = {
      anim: {currentAction: initialAction, currentFrame: 0, timer: 0},
      facingRight: initialFacingRight,
      attackHoldTimer: 0,
    };
    ENTITY_TRACKERS.set(key, tr);
  }
  return tr;
}

export function resetAllStandeeTrackers(): void {
  ENTITY_TRACKERS.clear();
}

function transitionAction(tr: EntityAnimTracker, desiredAction: string): void {
  if (tr.anim.currentAction !== desiredAction) {
    tr.anim.currentAction = desiredAction;
    tr.anim.currentFrame = 0;
    tr.anim.timer = 0;
  }
}

export function getPlayerStandeeTracker(
  operativeId: OperativeId,
): EntityAnimTracker {
  return getOrCreateTracker(`player_${operativeId}`, 'IDLE', true);
}

export function getPartnerAllyStandeeTracker(
  allyId: OperativeId,
): EntityAnimTracker {
  return getOrCreateTracker(`partner_ally_${allyId}`, 'IDLE', true);
}

export function getEnemyStandeeTracker(id: string): EntityAnimTracker {
  return getOrCreateTracker(`enemy_${id}`, 'IDLE', true);
}

export function getBossStandeeTracker(
  bossKey: 'goliath' | 'hydra' | 'apex',
): EntityAnimTracker {
  return getOrCreateTracker(`boss_${bossKey}`, 'IDLE', false);
}

/**
 * Advances all active 2.5D standee animations each physics tick in-place using `SpriteRenderer.advanceStateInPlace`.
 */
export function updateAllStandeeAnimations(
  dt: number,
  opts: {
    operativeId: OperativeId;
    roomId: RoomId;
    playerAngle: number;
    moveSpeedRatio: number;
    hp: number;
    isDying: boolean;
    dyingTimer?: number;
    playerDt?: number;
    equippedWeapon?: EquippedWeapon;
    isSprinting?: boolean;
    isStealthActive?: boolean;
    playerAction?: OperativeAnimationState;
    muzzleFlashTimer: number;
    recoilTimer: number;
    knifeSlashTimer: number;
    knifeSlashDurationSec?: number;
    meleeCommittedFacingRight?: boolean | null;
    damageFlashTimer: number;
    husks: BioHuskEntity[];
    bossRuntime: BossEncounterRuntime;
    partnerAlly?: {
      active: boolean;
      allyId: OperativeId;
      angle: number;
      moveSpeedRatio: number;
      muzzleFlashTimer: number;
      recoilTimer: number;
      hurtTimer: number;
      forcedAction?: 'IDLE' | 'WALK' | 'RUN' | 'ATTACK' | 'HURT' | 'DEATH';
    };
  },
): void {
  // 1. Update Active Operative Standee State
  const pSheet: StandeeSheetId =
    opts.operativeId === 'elena' ? 'elena' : 'vance';
  const pTracker = getPlayerStandeeTracker(opts.operativeId);
  const cosP = Math.cos(opts.playerAngle);
  if (
    !opts.isDying &&
    opts.hp > 0 &&
    opts.meleeCommittedFacingRight !== null &&
    opts.meleeCommittedFacingRight !== undefined &&
    opts.knifeSlashTimer > 0
  ) {
    pTracker.facingRight = opts.meleeCommittedFacingRight;
  } else if (!opts.isDying && opts.hp > 0 && Math.abs(cosP) > 0.14) {
    pTracker.facingRight = cosP >= 0;
  }

  if (
    opts.muzzleFlashTimer > 0 ||
    opts.recoilTimer > 0.02 ||
    opts.knifeSlashTimer > 0
  ) {
    pTracker.attackHoldTimer = Math.max(pTracker.attackHoldTimer, 0.24);
  } else if (pTracker.attackHoldTimer > 0) {
    pTracker.attackHoldTimer = Math.max(0, pTracker.attackHoldTimer - dt);
  }

  // Exact 7-step priority chain: DEATH > HURT > ATTACK > SHOOT > HUMAN_CRAWL > RUN > WALK > IDLE
  const hasWeaponEquipped = (opts.equippedWeapon ?? 'pistol_9mm') !== 'unarmed';
  let pAction: OperativeAnimationState = 'IDLE';
  if (opts.isDying || opts.hp <= 0) {
    pAction = 'DEATH';
  } else if (opts.damageFlashTimer > 0.08) {
    pAction = 'HURT';
  } else if (
    opts.knifeSlashTimer > 0 ||
    (!hasWeaponEquipped && pTracker.attackHoldTimer > 0)
  ) {
    pAction = 'ATTACK';
  } else if (opts.recoilTimer > 0 || opts.muzzleFlashTimer > 0) {
    pAction = 'SHOOT';
  } else if (opts.isStealthActive || opts.playerAction === 'HUMAN_CRAWL') {
    pAction = 'HUMAN_CRAWL';
  } else if (opts.isSprinting || opts.playerAction === 'RUN') {
    pAction = 'RUN';
  } else if (opts.moveSpeedRatio > 0.07 || opts.playerAction === 'WALK') {
    pAction = 'WALK';
  } else {
    pAction = 'IDLE';
  }
  transitionAction(pTracker, pAction);
  if (pAction === 'IDLE') {
    pTracker.anim.currentFrame = 0;
    pTracker.anim.timer = 0;
  } else {
    STANDEE_RENDERERS[pSheet].advanceStateInPlace(
      pTracker.anim,
      opts.playerDt ?? dt,
    );
  }

  // 1b. Update Active B2 Partner Combat Ally Standee State (locking out unarmed punch `ATTACK` row!)
  if (opts.partnerAlly && opts.partnerAlly.active) {
    const pa = opts.partnerAlly;
    const allySheet: StandeeSheetId = pa.allyId === 'elena' ? 'elena' : 'vance';
    const allyTracker = getPartnerAllyStandeeTracker(pa.allyId);
    const cosAlly = Math.cos(pa.angle);
    if (Math.abs(cosAlly) > 0.14) {
      allyTracker.facingRight = cosAlly >= 0;
    }

    if (pa.muzzleFlashTimer > 0 || pa.recoilTimer > 0.02) {
      allyTracker.attackHoldTimer = Math.max(allyTracker.attackHoldTimer, 0.22);
    } else if (allyTracker.attackHoldTimer > 0) {
      allyTracker.attackHoldTimer = Math.max(0, allyTracker.attackHoldTimer - dt);
    }

    let allyAction = 'IDLE';
    if (pa.forcedAction && pa.forcedAction !== 'ATTACK') {
      allyAction = pa.forcedAction;
    } else if (pa.hurtTimer > 0.04) {
      allyAction = 'HURT';
    } else if (pa.moveSpeedRatio > 1.12) {
      allyAction = 'RUN';
    } else if (pa.moveSpeedRatio > 0.08) {
      allyAction = 'WALK';
    }
    transitionAction(allyTracker, allyAction);
    STANDEE_RENDERERS[allySheet].advanceStateInPlace(allyTracker.anim, dt);
  }

  // 2. Update Mutant Roster Standee States in Current Room
  for (let i = 0; i < opts.husks.length; i++) {
    const h = opts.husks[i];
    if (h.roomId !== opts.roomId) continue;

    const sheetId: StandeeSheetId =
      h.variant === 'blind_crawler'
        ? 'blind_crawler'
        : h.variant === 'acid_spitter'
          ? 'acid_spitter'
          : h.variant === 'armored_riot_husk'
            ? 'armored_riot_husk'
            : h.variant === 'bio_warden'
              ? 'bio_warden'
              : 'husk';

    const tr = getEnemyStandeeTracker(h.id);
    if (
      h.state !== 'DEAD' &&
      h.state !== 'PLAYING_DEAD' &&
      h.state !== 'DOWNED_KNEE'
    ) {
      const cosH = Math.cos(h.angle);
      if (Math.abs(cosH) > 0.08) {
        tr.facingRight = cosH >= 0;
      }
    }

    let action = 'IDLE';
    if (h.state === 'DEAD') {
      action = 'DEATH';
    } else if (h.state === 'PLAYING_DEAD') {
      tr.anim.currentAction = 'DEATH';
      tr.anim.currentFrame = h.twitchTimer < 0.14 ? 13 : 15;
      tr.anim.timer = 0;
      continue;
    } else if (h.state === 'DOWNED_KNEE') {
      tr.anim.currentAction = 'HURT';
      tr.anim.currentFrame = 12;
      tr.anim.timer = 0;
      continue;
    } else if (h.hitFlashTimer > 0.02 || h.state === 'STAGGER') {
      action = 'HURT';
    } else if (
      h.state === 'WINDUP' ||
      h.state === 'LUNGE' ||
      h.state === 'SPIT_WINDUP'
    ) {
      action = 'ATTACK';
    } else if (h.state === 'CHASE') {
      action =
        sheetId === 'blind_crawler' ||
        sheetId === 'bio_warden' ||
        sheetId === 'husk'
          ? 'RUN'
          : 'WALK';
    } else if (h.state === 'RECOVER') {
      action = 'WALK';
    } else if (h.state === 'INVESTIGATE') {
      const isPausedScan = (h.investigatePauseTimer ?? 0) > 0;
      action = isPausedScan
        ? 'IDLE'
        : sheetId === 'blind_crawler'
          ? 'RUN'
          : 'WALK';
    } else if (h.state === 'PATROL') {
      action = sheetId === 'blind_crawler' ? 'HUMAN_CRAWL' : 'WALK';
    } else {
      action = 'IDLE';
    }

    transitionAction(tr, action);
    if (h.dormant && h.state !== 'DEAD') continue;
    STANDEE_RENDERERS[sheetId].advanceStateInPlace(tr.anim, dt);
  }

  // 3. Update Active Boss Standee State (including Sector 00 Containment Arena!)
  const rt = opts.bossRuntime;
  if (opts.roomId === 'b1_generator' || (opts.roomId === 'sector_00' && rt.goliath.active && !rt.goliath.defeated)) {
    const g = rt.goliath;
    const tr = getBossStandeeTracker('goliath');
    const cosB = Math.cos(g.angle);
    if (!g.defeated && Math.abs(cosB) > 0.08) tr.facingRight = cosB >= 0;
    const act =
      g.defeated || g.mode === 'DEAD'
        ? 'DEATH'
        : g.hitFlashTimer > 0.02 || g.mode === 'STUNNED'
          ? 'HURT'
          : g.mode === 'CHARGE_TELEGRAPH' || g.mode === 'SLAM_TELEGRAPH'
            ? 'ATTACK'
            : g.mode === 'CHARGE'
              ? 'RUN'
              : g.mode === 'PURSUIT'
                ? g.phase === 2
                  ? 'RUN'
                  : 'WALK'
                : 'IDLE';
    transitionAction(tr, act);
    STANDEE_RENDERERS.boss_goliath.advanceStateInPlace(tr.anim, dt);
  } else if (opts.roomId === 'b2_cryolab' || (opts.roomId === 'sector_00' && rt.hydra.active && !rt.hydra.defeated)) {
    const hy = rt.hydra;
    const tr = getBossStandeeTracker('hydra');
    const cosB = Math.cos(hy.angle);
    if (!hy.defeated && Math.abs(cosB) > 0.08) tr.facingRight = cosB >= 0;
    const act =
      hy.defeated || hy.mode === 'DEAD'
        ? 'DEATH'
        : hy.hitFlashTimer > 0.02
          ? 'HURT'
          : hy.mode === 'VINE_TELEGRAPH' ||
              hy.mode === 'VINE_SWEEP' ||
              hy.spitCooldown < 0.45
            ? 'ATTACK'
            : hy.phase === 2 && hy.chilledTimer <= 0
              ? 'WALK'
              : 'IDLE';
    transitionAction(tr, act);
    const speedScale = hy.chilledTimer > 0 ? 0.35 : 1.0;
    STANDEE_RENDERERS.boss_hydra.advanceStateInPlace(
      tr.anim,
      dt * speedScale,
    );
  } else if (opts.roomId === 'b2_elevator' || (opts.roomId === 'sector_00' && rt.apex.active && !rt.apex.defeated)) {
    const ap = rt.apex;
    const tr = getBossStandeeTracker('apex');
    const cosB = Math.cos(ap.angle);
    if (!ap.defeated && Math.abs(cosB) > 0.08) tr.facingRight = cosB >= 0;
    const act =
      ap.defeated || ap.mode === 'OBLITERATED'
        ? 'DEATH'
        : ap.hitFlashTimer > 0.02 || ap.mode === 'STUNNED'
          ? 'HURT'
          : ap.mode === 'CLAW_TELEGRAPH' ||
              ap.mode === 'CLAW_SLASH' ||
              ap.mode === 'LEAP_TELEGRAPH'
            ? 'ATTACK'
            : ap.mode === 'PURSUIT'
              ? ap.phase === 2
                ? 'RUN'
                : 'WALK'
              : 'IDLE';
    transitionAction(tr, act);
    STANDEE_RENDERERS.boss_apex_warden.advanceStateInPlace(tr.anim, dt);
  }
}

/**
 * Renders a 2.5D upright standee anchored at floor coordinate `(wx, wy)` with:
 * - Grounded directional contact shadow
 * - Crisp 1.5px `#05070A` dark silhouette separation outline
 * - Flashlight / emergency directional rim-lighting
 * - Automatic horizontal mirroring (`facingRight`)
 * Returns `true` if drawn from the preloaded sprite strip, or `false` to trigger procedural fallback.
 */
export function drawUprightStandee25D(
  ctx: CanvasRenderingContext2D,
  opts: {
    sheetId: StandeeSheetId;
    tracker: EntityAnimTracker;
    wx: number;
    wy: number;
    drawSize: number;
    footAnchorRatio?: number;
    shadowRx: number;
    shadowRy: number;
    shadowAlpha?: number;
    lightOriginX: number;
    lightOriginY: number;
    rimColor: string;
    rimRadius: number;
    inBeam?: boolean;
    hitFlash?: boolean;
    chilled?: boolean;
    suppressVisualOverlays?: boolean;
    alpha?: number;
    jitterX?: number;
    offsetX?: number;
    offsetY?: number;
    scaleX?: number;
    scaleY?: number;
    outfitId?: OutfitId;
    holsteredSecondary?: WeaponItemId | null;
    backSlingWeaponId?: WeaponItemId | null;
    timeSec?: number;
    isStealthActive?: boolean;
    isSprinting?: boolean;
    playerAction?: OperativeAnimationState;
    isReloading?: boolean;
    fireRecoilTimer?: number;
    muzzleFlashTimer?: number;
    meleeAttackKind?: 'knife' | 'baton' | 'unarmed' | null;
    knifeSlashTimer?: number;
    knifeSlashDurationSec?: number;
    equippedWeapon?: EquippedWeapon;
    aimAngle?: number;
    moveSpeedRatio?: number;
    hp?: number;
    isDying?: boolean;
    dyingTimer?: number;
    deathElapsedSec?: number;
    hurtTimer?: number;
    animTime?: number;
    bioScannerActive?: boolean;
    flashlightOn?: boolean;
    facingAngle?: number;
    enemyState?: string;
    assets: Record<string, HTMLImageElement | null>;
  },
): boolean {
  const {
    sheetId,
    tracker,
    wx,
    wy,
    drawSize,
    facingAngle,
    enemyState,
    footAnchorRatio = 0.91,
    shadowRx,
    shadowRy,
    shadowAlpha = 0.78,
    lightOriginX,
    lightOriginY,
    rimColor,
    rimRadius,
    inBeam = false,
    hitFlash = false,
    chilled = false,
    suppressVisualOverlays = false,
    alpha = 1,
    jitterX = 0,
    offsetX = 0,
    offsetY = 0,
    scaleX = 1,
    scaleY = 1,
    outfitId = 'standard_issue',
    holsteredSecondary = null,
    backSlingWeaponId = null,
    timeSec = 0,
    isStealthActive = false,
    isSprinting = false,
    playerAction,
    isReloading = false,
    fireRecoilTimer = 0,
    muzzleFlashTimer = 0,
    meleeAttackKind = null,
    knifeSlashTimer = 0,
    knifeSlashDurationSec,
    equippedWeapon,
    aimAngle = 0,
    moveSpeedRatio = 0,
    hp,
    isDying = false,
    dyingTimer,
    deathElapsedSec,
    hurtTimer = 0,
    animTime,
    bioScannerActive = false,
    flashlightOn = false,
    assets,
  } = opts;

  const renderer = STANDEE_RENDERERS[sheetId];
  const activeOutfit =
    (sheetId === 'vance' || sheetId === 'elena') &&
    outfitId !== 'standard_issue'
      ? outfitId
      : undefined;

  const dyingNow =
    isDying ||
    tracker.anim.currentAction === 'DEATH' ||
    (hp !== undefined && hp <= 0);
  const resolvedAnimTime = dyingNow
    ? (deathElapsedSec ?? animTime ?? dyingTimer ?? timeSec)
    : (animTime ?? timeSec);

  const vanceStance =
    sheetId === 'vance'
      ? {
          hp: dyingNow ? 0 : (hp ?? 100),
          isDying: dyingNow,
          dyingTimer,
          deathElapsedSec,
          hurtTimer:
            hurtTimer > 0
              ? hurtTimer
              : tracker.anim.currentAction === 'HURT'
                ? 0.2
                : 0,
          damageFlashTimer: hitFlash ? 0.14 : 0,
          isStealthActive,
          isSprinting: Boolean(isSprinting),
          playerAction: dyingNow ? ('DEATH' as const) : playerAction,
          isReloading,
          fireRecoilTimer,
          muzzleFlashTimer,
          meleeAttackKind,
          knifeSlashTimer,
          knifeSlashDurationSec,
          moveSpeedRatio,
          equippedWeapon: dyingNow ? undefined : equippedWeapon,
          animTime: resolvedAnimTime,
          forcedAction: dyingNow
            ? ('DEATH' as const)
            : equippedWeapon === undefined
              ? (tracker.anim.currentAction as OperativeAnimationState)
              : undefined,
        }
      : null;

  const elenaStance =
    sheetId === 'elena'
      ? {
          hp: dyingNow ? 0 : (hp ?? 100),
          isDying: dyingNow,
          dyingTimer,
          deathElapsedSec,
          hurtTimer:
            hurtTimer > 0
              ? hurtTimer
              : tracker.anim.currentAction === 'HURT'
                ? 0.2
                : 0,
          damageFlashTimer: hitFlash ? 0.14 : 0,
          isStealthActive,
          isSprinting: Boolean(isSprinting),
          playerAction: dyingNow ? ('DEATH' as const) : playerAction,
          isReloading,
          fireRecoilTimer,
          muzzleFlashTimer,
          meleeAttackKind,
          knifeSlashTimer,
          knifeSlashDurationSec,
          moveSpeedRatio,
          equippedWeapon: dyingNow ? undefined : equippedWeapon,
          animTime: resolvedAnimTime,
          forcedAction: dyingNow
            ? ('DEATH' as const)
            : equippedWeapon === undefined
              ? (tracker.anim.currentAction as OperativeAnimationState)
              : undefined,
        }
      : null;

  const vancePrebakedReady =
    vanceStance !== null &&
    isVancePrebakedSheetReady(
      resolveVanceStanceFrame(vanceStance, assets).sheetKey,
      assets,
    );

  const elenaPrebakedReady =
    elenaStance !== null &&
    isElenaPrebakedSheetReady(
      resolveElenaStanceFrame(elenaStance, assets).sheetKey,
      assets,
    );

  const legacyStripAction =
    tracker.anim.currentAction === 'SHOOT'
      ? 'IDLE'
      : tracker.anim.currentAction === 'HUMAN_CRAWL'
        ? 'WALK'
        : tracker.anim.currentAction;

  const pilot8DirReady =
    (sheetId === 'vance' || sheetId === 'elena') &&
    canUseVance8DirPilot({
      operativeId: sheetId,
      equippedWeapon,
      isDying: dyingNow,
      hp,
      isStealthActive,
      isReloading,
      hurtTimer,
      knifeSlashTimer,
      playerAction,
      assets,
    });

  const batchAEnemyReady = isBatchAEnemyAtlasReady(sheetId, assets);

  if (
    !pilot8DirReady &&
    !batchAEnemyReady &&
    !vancePrebakedReady &&
    !elenaPrebakedReady &&
    !renderer.isActionReady(legacyStripAction, assets, activeOutfit)
  ) {
    return false;
  }

  const isOperativeSheet = sheetId === 'vance' || sheetId === 'elena';
  void holsteredSecondary;
  void backSlingWeaponId;

  // 1. Subtle Floor Contact Shadow (`rgba(0,0,0,0.45)` for clean operatives)
  if (shadowAlpha > 0) {
    if (isOperativeSheet) {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(
        wx + jitterX,
        wy + 1,
        Math.max(8, shadowRx * 0.85),
        Math.max(4, shadowRy * 0.46),
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();
    } else {
      drawDirectionalContactShadow(
        ctx,
        wx,
        wy,
        shadowRx,
        shadowRy,
        lightOriginX,
        lightOriginY,
        shadowAlpha,
      );

      if (!suppressVisualOverlays) {
        ctx.save();
        ctx.fillStyle = 'rgba(5, 7, 10, 0.56)';
        ctx.strokeStyle = '#05070A';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(
          wx + jitterX,
          wy,
          Math.max(8, shadowRx * 0.78),
          Math.max(5, shadowRy * 0.58),
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // 2. Subtle Flashlight Rim-Lighting Halo behind standee when illuminated
  if (
    !suppressVisualOverlays &&
    alpha > 0.5 &&
    tracker.anim.currentAction !== 'DEATH'
  ) {
    drawDirectionalRimHighlight(
      ctx,
      wx + jitterX,
      wy - drawSize * 0.24,
      rimRadius,
      lightOriginX,
      lightOriginY,
      chilled ? '#22D3EE' : rimColor,
      isOperativeSheet ? (inBeam ? 0.55 : 0.28) : inBeam ? 0.88 : 0.45,
    );
  }

  const drawX = wx + jitterX + offsetX - drawSize * 0.5;
  const drawY = wy + offsetY - drawSize * footAnchorRatio;

  // 2b. Fast 1-call translucent halo behind standee for hit/chill/beam rim (replaces expensive shadowBlur)
  if (!suppressVisualOverlays && (hitFlash || chilled)) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha * (hitFlash ? 0.34 : 0.26), 0, 1);
    ctx.fillStyle = hitFlash ? '#D90429' : '#67E8F9';
    ctx.beginPath();
    ctx.ellipse(
      wx + jitterX + offsetX,
      wy + offsetY - drawSize * 0.44,
      Math.max(8, drawSize * 0.26 * scaleX),
      Math.max(12, drawSize * 0.43 * scaleY),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();
  }

  // 3. Clean, Unaltered Pre-Rendered Pixel-Art Standee (`imageSmoothingEnabled = false`)
  let drewPrebakedOperative = false;
  if (
    (sheetId === 'vance' || sheetId === 'elena') &&
    canUseVance8DirPilot({
      operativeId: sheetId,
      equippedWeapon,
      isDying: dyingNow,
      hp,
      isStealthActive,
      isReloading,
      hurtTimer,
      knifeSlashTimer,
      playerAction,
      assets,
    })
  ) {
    drewPrebakedOperative = drawVancePilotWithWeaponSockets(ctx, {
      operativeId: sheetId,
      equippedWeapon,
      bioScannerActive,
      flashlightOn,
      x: wx + jitterX + offsetX,
      y: wy + offsetY,
      drawSize,
      aimAngle,
      moveSpeedRatio,
      isSprinting: Boolean(isSprinting),
      playerAction,
      isDying: dyingNow,
      deathElapsedSec,
      hp,
      maxHp: 100,
      hurtTimer,
      isStealthActive,
      recoilTimer: fireRecoilTimer,
      muzzleFlashTimer,
      knifeSlashTimer,
      knifeSlashDurationSec,
      animTime: animTime ?? timeSec,
      alpha,
      scaleX,
      scaleY,
      assets,
    });
  }
  if (!drewPrebakedOperative && sheetId === 'vance' && vanceStance) {
    const preRes = drawVancePrebakedFrame(ctx, {
      x: wx + jitterX + offsetX,
      y: wy + offsetY,
      drawSize,
      facingRight: tracker.facingRight,
      outfitId,
      scaleX,
      scaleY,
      alpha,
      timeSec: animTime ?? timeSec,
      stance: vanceStance,
      assets,
    });
    drewPrebakedOperative = preRes.drew;
  } else if (!drewPrebakedOperative && sheetId === 'elena' && elenaStance) {
    const preRes = drawElenaPrebakedFrame(ctx, {
      x: wx + jitterX + offsetX,
      y: wy + offsetY,
      drawSize,
      facingRight: tracker.facingRight,
      outfitId,
      scaleX,
      scaleY,
      alpha,
      timeSec: animTime ?? timeSec,
      stance: elenaStance,
      assets,
    });
    drewPrebakedOperative = preRes.drew;
  }

  if (!drewPrebakedOperative && isBatchAEnemyId(sheetId) && batchAEnemyReady) {
    drewPrebakedOperative = drawBatchAEnemyAtlasFrame(ctx, {
      sheetId,
      action: tracker.anim.currentAction,
      enemyState,
      animTimer: tracker.anim.timer,
      timeSec: animTime ?? timeSec,
      facingAngle,
      facingRight: tracker.facingRight,
      wx: wx + jitterX + offsetX,
      wy: wy + offsetY,
      drawSize,
      scaleX,
      scaleY,
      alpha,
      assets,
    });
  }

  if (!drewPrebakedOperative) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(drawX + drawSize * 0.5, drawY + drawSize * footAnchorRatio);
    ctx.scale((tracker.facingRight ? 1 : -1) * scaleX, scaleY);
    ctx.translate(0, -drawSize * footAnchorRatio);

    const idleBreathScaleY =
      isOperativeSheet && tracker.anim.currentAction === 'IDLE'
        ? 1 + Math.sin(timeSec * 2.4) * 0.012
        : 1;
    const idleBreathOffsetY =
      isOperativeSheet && tracker.anim.currentAction === 'IDLE'
        ? drawSize * (1 - idleBreathScaleY) * footAnchorRatio
        : 0;
    const legacyDrawState =
      sheetId === 'vance' && tracker.anim.currentAction === 'IDLE'
        ? {...tracker.anim, currentAction: legacyStripAction, currentFrame: 0}
        : legacyStripAction === tracker.anim.currentAction
          ? tracker.anim
          : {...tracker.anim, currentAction: legacyStripAction};
    renderer.draw(
      ctx,
      legacyDrawState,
      -drawSize * 0.5,
      idleBreathOffsetY,
      drawSize,
      drawSize * idleBreathScaleY,
      assets,
      activeOutfit,
    );
    ctx.restore();
  }

  return true;
}

export type ActiveWeaponSlotType = 'PRIMARY_FIREARM' | 'MELEE' | 'UNARMED';

export function getActiveWeaponSlotType(
  equippedWeapon: EquippedWeapon,
): ActiveWeaponSlotType {
  if (equippedWeapon === 'unarmed') return 'UNARMED';
  if (
    equippedWeapon === 'combat_knife' ||
    equippedWeapon === 'vibro_blade' ||
    equippedWeapon === 'stun_baton' ||
    equippedWeapon === 'overcharged_baton'
  ) {
    return 'MELEE';
  }
  return 'PRIMARY_FIREARM';
}

export function isLongGunWeapon(w: WeaponItemId | EquippedWeapon | null): boolean {
  return (
    w === 'shotgun_riot' ||
    w === 'smg_compact' ||
    w === 'smg_infinite' ||
    w === 'cryo_rifle' ||
    w === 'grenade_launcher' ||
    w === 'aegis_disruptor'
  );
}

/**
 * Finds the primary carried long gun (`Shotgun`, `SMG`, `Cryo-Rifle`, `Grenade Launcher`, `AEGIS-00`)
 * in an inactive holster or backpack slot whenever the operative holds a handgun or melee weapon.
 */
export function getPrimaryBackSlingWeapon(
  equippedWeapon: EquippedWeapon,
  holsters?: (WeaponItemId | null)[],
  inventoryWeapons?: WeaponItemId[],
): WeaponItemId | null {
  if (isLongGunWeapon(equippedWeapon)) return null;
  const candidates: WeaponItemId[] = [];
  if (holsters) {
    for (const w of holsters) {
      if (w && w !== equippedWeapon && isLongGunWeapon(w)) {
        candidates.push(w);
      }
    }
  }
  if (inventoryWeapons) {
    for (const w of inventoryWeapons) {
      if (w !== equippedWeapon && isLongGunWeapon(w) && !candidates.includes(w)) {
        candidates.push(w);
      }
    }
  }
  if (candidates.length === 0) return null;
  const priority: WeaponItemId[] = [
    'shotgun_riot',
    'cryo_rifle',
    'grenade_launcher',
    'aegis_disruptor',
    'smg_infinite',
    'smg_compact',
  ];
  for (const p of priority) {
    if (candidates.includes(p)) return p;
  }
  return candidates[0];
}

/**
 * Selects the inactive secondary weapon from `holsters` so `[1]` Firearm displays
 * a subtle hip/back melee sheath, `[2]` Melee displays a hip pistol holster, and
 * ZERO secondary weapon ever floats across the chest alongside the active drawn weapon.
 */
export function getHolsteredSecondaryWeapon(
  equippedWeapon: EquippedWeapon,
  holsters?: (WeaponItemId | null)[],
  operativeId?: OperativeId,
): WeaponItemId | null {
  if (!holsters || holsters.length === 0) return null;
  const opAllowed = (w: WeaponItemId) =>
    !operativeId || canOperativeEquipWeapon(operativeId, w);
  const activeType = getActiveWeaponSlotType(equippedWeapon);
  if (activeType === 'MELEE') {
    return (
      holsters.find(
        (w): w is WeaponItemId =>
          w !== null &&
          w !== equippedWeapon &&
          opAllowed(w) &&
          !isLongGunWeapon(w) &&
          getActiveWeaponSlotType(w) === 'PRIMARY_FIREARM',
      ) ?? null
    );
  }
  if (activeType === 'PRIMARY_FIREARM') {
    return (
      holsters.find(
        (w): w is WeaponItemId =>
          w !== null &&
          w !== equippedWeapon &&
          opAllowed(w) &&
          getActiveWeaponSlotType(w) === 'MELEE',
      ) ?? null
    );
  }
  return (
    holsters.find(
      (w): w is WeaponItemId =>
        w !== null && opAllowed(w) && !isLongGunWeapon(w),
    ) ?? null
  );
}

export const MELEE_SWEEP_ARC_RAD = (110 * Math.PI) / 180; // 110° shoulder melee sweep
export const MELEE_HALF_SPAN_RAD = MELEE_SWEEP_ARC_RAD * 0.5; // ±55°
export const WEAPON_RECOIL_DURATION_SEC = 0.09; // 90ms smooth recoil snap-back
export const MELEE_SLASH_DURATION_SEC = 0.28; // 280ms 4-frame melee slash arc

/**
 * Returns weapon-class backward recoil kick (3px–7px) snapping back smoothly over 90ms.
 */
export function getWeaponRecoilKickPx(
  equippedWeapon: EquippedWeapon,
  recoilTimer: number,
): number {
  if (recoilTimer <= 0) return 0;
  const u = clamp(recoilTimer / WEAPON_RECOIL_DURATION_SEC, 0, 1);
  let maxKick = 3.8;
  switch (equippedWeapon) {
    case 'shotgun_riot':
    case 'magnum_44':
      maxKick = 7.0;
      break;
    case 'grenade_launcher':
    case 'aegis_disruptor':
    case 'cryo_rifle':
      maxKick = 5.5;
      break;
    case 'revolver_38':
    case 'rail_pistol':
      maxKick = 4.8;
      break;
    case 'pistol_9mm':
      maxKick = 4.0;
      break;
    case 'smg_compact':
    case 'smg_infinite':
      maxKick = 3.2;
      break;
    default:
      maxKick = 3.0;
      break;
  }
  return maxKick * u;
}

/**
 * Unified Chest-Pivoted 360-Degree Socket (`pivotOffsetY: -6px` from sprite center):
 * - Sprite feet sit at `entityY` with `footAnchorRatio = 0.91`, so sprite center is
 *   `entityY - drawSize * 0.41`, and upper-torso chest pivot is `spriteCenterY - 6 * scale`.
 * - Anchored directly to the operative's upper torso so hands/grip NEVER detach!
 */
export function computeEntityShoulderPos(
  entityX: number,
  entityY: number,
  aimAngle: number,
  drawSize = 84,
  walkBob = 0,
  moveSpeedRatio = 0,
  frontShowcase = false,
  mountOpts?: {
    operativeId?: OperativeId;
    isStealthActive?: boolean;
    isHurt?: boolean;
  },
): {shoulderX: number; shoulderY: number; facingRight: boolean} {
  const scale = drawSize / 84;
  const normAim = Math.atan2(Math.sin(aimAngle), Math.cos(aimAngle));
  const facingRight = frontShowcase ? true : Math.abs(normAim) <= Math.PI / 2;
  const bobY =
    Math.sin(walkBob * 2) *
    1.1 *
    scale *
    Math.min(1, Math.max(0, moveSpeedRatio));

  if (mountOpts?.operativeId === 'vance') {
    const stateHeightMult = mountOpts.isHurt
      ? 0.88
      : mountOpts.isStealthActive
        ? 0.78
        : 1.0;
    const shoulderY = entityY - 43 * scale * stateHeightMult + bobY;
    const shoulderX = frontShowcase
      ? entityX + 4.5 * scale
      : entityX + (facingRight ? 6 : -6) * scale;
    return {shoulderX, shoulderY, facingRight};
  }

  const spriteCenterY = entityY - drawSize * 0.41;
  const shoulderY = spriteCenterY - 6 * scale + bobY;
  const shoulderX = frontShowcase
    ? entityX + 4.5 * scale
    : entityX + (facingRight ? 1.5 : -1.5) * scale;

  return {shoulderX, shoulderY, facingRight};
}

export function getOperativeShoulderWorldPos(
  playerX: number,
  playerY: number,
  aimAngle: number,
  walkBob = 0,
  moveSpeedRatio = 0,
  opts?: {
    operativeId?: OperativeId;
    isStealthActive?: boolean;
    isHurt?: boolean;
    drawSize?: number;
  },
): {x: number; y: number; facingRight: boolean} {
  const resolvedSize =
    opts?.drawSize ?? (opts?.operativeId === 'elena' ? 81 : 84);
  const s = computeEntityShoulderPos(
    playerX,
    playerY,
    aimAngle,
    resolvedSize,
    walkBob,
    moveSpeedRatio,
    false,
    opts,
  );
  return {x: s.shoulderX, y: s.shoulderY, facingRight: s.facingRight};
}

/**
 * Hand-level handheld lighter anchor for Dr. Elena Rostova (`operativeId === 'elena'`).
 * Positioned slightly forward of her lead hand at mid-torso / chest height,
 * dropping cleanly with `[C]` Stealth Crouch (`0.78`) and hit stagger (`0.88`).
 */
export function getElenaLighterWorldPos(
  entityX: number,
  entityY: number,
  facingDir: number,
  isStealthActive = false,
  isHurt = false,
  drawSize = 81,
): {x: number; y: number} {
  const scale = drawSize / 84;
  const dir = facingDir >= 0 ? 1 : -1;
  const heightScale = isStealthActive ? 0.78 : isHurt ? 0.88 : 1.0;
  return {
    x: entityX + dir * (14 * scale),
    y: entityY - 29 * heightScale * scale,
  };
}

/**
 * World-space Tactical Pistol / Heavy Ordnance optical emitter & laser origin for
 * Marcus Vance (`operativeId === 'vance'`), locking onto his pixel-exact pre-baked
 * gun muzzle across idle breathing, walk bob, crouch `[C]`, hurt stagger, recoil,
 * reload, and 360° aim pitch.
 */
export function getVancePistolOpticsWorldPos(
  playerX: number,
  playerY: number,
  aimAngle: number,
  timeSec: number,
  opts?: {
    equippedWeapon?: EquippedWeapon;
    walkBob?: number;
    moveSpeedRatio?: number;
    isStealthActive?: boolean;
    hurtTimer?: number;
    recoilTimer?: number;
    muzzleFlashTimer?: number;
    isReloading?: boolean;
    kickbackOffsetX?: number;
    kickbackOffsetY?: number;
    drawSize?: number;
    assets?: Record<string, HTMLImageElement | null>;
  },
): {x: number; y: number; facingRight: boolean} {
  const drawSize = opts?.drawSize ?? 84;
  const scale = drawSize / 84;
  const normAim = Math.atan2(Math.sin(aimAngle), Math.cos(aimAngle));
  const facingRight = Math.abs(normAim) <= Math.PI / 2;
  const walkBob = opts?.walkBob ?? 0;
  const moveSpeedRatio = opts?.moveSpeedRatio ?? 0;
  const bobY =
    Math.sin(walkBob * 2) *
    1.1 *
    scale *
    Math.min(1, Math.max(0, moveSpeedRatio));

  const isHurt = (opts?.hurtTimer ?? 0) > 0;
  const isStealth = Boolean(opts?.isStealthActive);
  const stateHeightMult = isHurt ? 0.88 : isStealth ? 0.78 : 1.0;

  const equippedWeapon = opts?.equippedWeapon ?? 'pistol_9mm';
  const recoilTimer = opts?.recoilTimer ?? 0;
  const muzzleFlashTimer = opts?.muzzleFlashTimer ?? 0;

  const sel = resolveVanceStanceFrame(
    {
      equippedWeapon,
      moveSpeedRatio,
      isStealthActive: isStealth,
      hurtTimer: opts?.hurtTimer ?? 0,
      damageFlashTimer: opts?.hurtTimer ?? 0,
      fireRecoilTimer: Math.max(recoilTimer, muzzleFlashTimer),
      muzzleFlashTimer,
      isReloading: Boolean(opts?.isReloading),
      animTime: timeSec,
    },
    opts?.assets,
  );

  const muzzleOffset = getVancePrebakedMuzzleOffset(sel, {
    drawSize,
    facingRight,
    timeSec,
    recoilKickPx: getWeaponRecoilKickPx(equippedWeapon, recoilTimer),
    aimAngle: normAim,
  });

  return {
    x: playerX + (opts?.kickbackOffsetX ?? 0) + muzzleOffset.dx,
    y:
      playerY +
      (opts?.kickbackOffsetY ?? 0) +
      bobY +
      muzzleOffset.dy * stateHeightMult,
    facingRight,
  };
}

function getWeaponRigGeometry(equippedWeapon: EquippedWeapon): {
  isGun: boolean;
  isTwoHanded: boolean;
  gripDist: number;
  barrelFromGrip: number;
} {
  switch (equippedWeapon) {
    case 'cryo_rifle':
      return {isGun: true, isTwoHanded: true, gripDist: 8.0, barrelFromGrip: 19.0};
    case 'shotgun_riot':
      return {isGun: true, isTwoHanded: true, gripDist: 8.0, barrelFromGrip: 18.5};
    case 'aegis_disruptor':
      return {isGun: true, isTwoHanded: true, gripDist: 8.0, barrelFromGrip: 18.5};
    case 'grenade_launcher':
      return {isGun: true, isTwoHanded: true, gripDist: 8.0, barrelFromGrip: 16.0};
    case 'smg_compact':
    case 'smg_infinite':
      return {isGun: true, isTwoHanded: true, gripDist: 8.5, barrelFromGrip: 13.4};
    case 'magnum_44':
      return {isGun: true, isTwoHanded: false, gripDist: 9.5, barrelFromGrip: 13.0};
    case 'rail_pistol':
      return {isGun: true, isTwoHanded: false, gripDist: 9.5, barrelFromGrip: 12.0};
    case 'pistol_9mm':
      return {isGun: true, isTwoHanded: false, gripDist: 9.5, barrelFromGrip: 10.8};
    case 'revolver_38':
      return {isGun: true, isTwoHanded: false, gripDist: 9.5, barrelFromGrip: 11.2};
    default:
      return {isGun: false, isTwoHanded: false, gripDist: 9.5, barrelFromGrip: 10.8};
  }
}

/**
 * Computes the Chest Pivot (`shoulderX, shoulderY`), Gloved Hand Grip Socket (`handX, handY`),
 * and exact Transformed Barrel Tip (`barrelX, barrelY`) along `aimAngle`!
 */
export function getStandeeHandAndBarrelPos(
  playerX: number,
  playerY: number,
  aimAngle: number,
  equippedWeapon: EquippedWeapon = 'pistol_9mm',
  recoilKick = 0,
  walkBob = 0,
  moveSpeedRatio = 0,
  drawSize = 84,
  frontShowcase = false,
): {
  shoulderX: number;
  shoulderY: number;
  handX: number;
  handY: number;
  barrelX: number;
  barrelY: number;
  facingRight: boolean;
} {
  const scale = drawSize / 84;
  const {shoulderX, shoulderY, facingRight} = computeEntityShoulderPos(
    playerX,
    playerY,
    aimAngle,
    drawSize,
    walkBob,
    moveSpeedRatio,
    frontShowcase,
  );

  const geom = getWeaponRigGeometry(equippedWeapon);
  const kick = geom.isGun ? clamp(recoilKick, 0, 7.5) * scale : 0;
  const gripDistPx = Math.max(3.0 * scale, geom.gripDist * scale - kick);

  const cosA = Math.cos(aimAngle);
  const sinA = Math.sin(aimAngle);

  const handX = shoulderX + cosA * gripDistPx;
  const handY = shoulderY + sinA * gripDistPx;
  const barrelX = handX + cosA * (geom.barrelFromGrip * scale);
  const barrelY = handY + sinA * (geom.barrelFromGrip * scale);

  return {
    shoulderX,
    shoulderY,
    handX,
    handY,
    barrelX,
    barrelY,
    facingRight,
  };
}

/**
 * External World-Space Combat FX (strictly external to the clean character sprite):
 * - Directional muzzle flash cone (`#F59E0B` / `#FFF3B0`, `#22D3EE` for Cryo-Rifle)
 * - Snappy 140ms curved directional melee slash arc (`#E2E8F0` steel sweep for Knife,
 *   `#22D3EE` electric arc sparks for Elena's Stun Baton)
 */
export function drawExternalCombatWeaponFx(
  ctx: CanvasRenderingContext2D,
  opts: {
    operativeId?: OperativeId;
    drawSize?: number;
    playerX: number;
    playerY: number;
    aimAngle: number;
    equippedWeapon: EquippedWeapon;
    recoilTimer: number;
    muzzleFlashTimer: number;
    knifeSlashTimer: number;
    knifeSlashDurationSec?: number;
    walkBob: number;
    moveSpeedRatio: number;
  },
): void {
  const {
    operativeId = 'vance',
    drawSize = 84,
    playerX,
    playerY,
    aimAngle,
    equippedWeapon,
    recoilTimer,
    muzzleFlashTimer,
    knifeSlashTimer,
    knifeSlashDurationSec,
    walkBob,
    moveSpeedRatio,
  } = opts;

  if (muzzleFlashTimer <= 0 && knifeSlashTimer <= 0) return;

  const safeWeapon: EquippedWeapon =
    equippedWeapon !== 'unarmed' &&
    !canOperativeEquipWeapon(operativeId, equippedWeapon)
      ? getCanonicalMeleeForOperative(operativeId)
      : equippedWeapon;
  const activeSlotType = getActiveWeaponSlotType(safeWeapon);
  if (activeSlotType === 'UNARMED') return;

  const scale = drawSize / 84;
  const isMelee = activeSlotType === 'MELEE';
  const recoilKick = getWeaponRecoilKickPx(safeWeapon, recoilTimer);

  const sock = getStandeeHandAndBarrelPos(
    playerX,
    playerY,
    aimAngle,
    safeWeapon,
    recoilKick,
    walkBob,
    moveSpeedRatio,
    drawSize,
    false,
  );

  // 1. External Directional Muzzle Flash Cone (`sock.barrelX, sock.barrelY`)
  if (muzzleFlashTimer > 0 && !isMelee) {
    const isHeavy =
      safeWeapon === 'shotgun_riot' || safeWeapon === 'magnum_44';
    const isLauncher = safeWeapon === 'grenade_launcher';
    const isCryo = safeWeapon === 'cryo_rifle';
    ctx.save();
    ctx.translate(sock.barrelX, sock.barrelY);
    ctx.rotate(aimAngle);
    ctx.scale(scale, scale);

    const flashLen = isCryo ? 28 : isHeavy ? 26 : isLauncher ? 22 : 18;
    const flashHalfW = isCryo ? 12 : isHeavy ? 10.5 : 7.0;

    ctx.fillStyle = isLauncher
      ? 'rgba(132, 204, 22, 0.9)'
      : isCryo
        ? 'rgba(34, 211, 238, 0.88)'
        : 'rgba(245, 158, 11, 0.92)';
    ctx.beginPath();
    ctx.arc(2, 0, isHeavy || isCryo ? 10.5 : 7.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isCryo
      ? 'rgba(224, 242, 254, 0.92)'
      : isLauncher
        ? '#ECFCCB'
        : '#FFF3B0';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(flashLen, -flashHalfW);
    ctx.lineTo(flashLen * 0.72, 0);
    ctx.lineTo(flashLen, flashHalfW);
    ctx.closePath();
    ctx.fill();

    if (isCryo) {
      ctx.fillStyle = 'rgba(34, 211, 238, 0.42)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(flashLen * 1.45, -flashHalfW * 1.35);
      ctx.lineTo(flashLen * 1.45, flashHalfW * 1.35);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Snappy Curved Directional Melee Slash Arc (`sock.shoulderX, sock.shoulderY`)
  if (knifeSlashTimer > 0 && isMelee) {
    const isBaton =
      safeWeapon === 'stun_baton' || safeWeapon === 'overcharged_baton';
    const isVibro = safeWeapon === 'vibro_blade';
    const slashDur = Math.max(
      0.01,
      knifeSlashDurationSec ?? MELEE_SLASH_DURATION_SEC,
    );
    const prog = clamp(1 - knifeSlashTimer / slashDur, 0, 1);
    const fade = clamp(1 - prog * 0.45, 0.25, 1);
    const arcStart = aimAngle - MELEE_HALF_SPAN_RAD;
    const arcEnd =
      arcStart + MELEE_SWEEP_ARC_RAD * Math.min(1, prog * 1.28);

    ctx.save();
    ctx.translate(sock.shoulderX, sock.shoulderY);
    ctx.scale(scale, scale);
    ctx.globalAlpha = fade;

    ctx.strokeStyle = isBaton
      ? 'rgba(34, 211, 238, 0.95)'
      : isVibro
        ? 'rgba(244, 114, 182, 0.95)'
        : 'rgba(226, 232, 240, 0.95)';
    ctx.lineWidth = isBaton ? 5.2 : 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 41, arcStart, arcEnd);
    ctx.stroke();

    ctx.strokeStyle = isBaton ? '#E0F2FE' : '#FFFFFF';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, 0, 38, Math.min(arcEnd, arcStart + 0.08), arcEnd);
    ctx.stroke();

    if (isBaton) {
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      const steps = 10;
      for (let s = 0; s <= steps; s++) {
        const a = arcStart + ((arcEnd - arcStart) * s) / steps;
        const r = 41 + (s % 2 === 0 ? 4.8 : -4.4);
        const lx = Math.cos(a) * r;
        const ly = Math.sin(a) * r;
        if (s === 0) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ============================================================================
// SHARED GLOBAL ASSET CACHE + UNIFIED CUTSCENE / DEFEAT / EPILOGUE RENDERERS
// ============================================================================
const GLOBAL_SPRITE_IMG_CACHE: Record<string, HTMLImageElement | null> = {};

const PRELOAD_SPRITE_KEYS: (keyof typeof ASSET_URLS)[] = [
  'vance_hud_portrait',
  'elena_hud_portrait',
  'operator_radio_portrait',
  'daniel_vance_portrait',
  'daniel_vance_world_sprite',
  'shiba_command_portrait',
  'shiba_command_sprite',
  'mrluke_architect_portrait',
  'mrluke_architect_sprite',
  'sector09_menu_backdrop_bg',
  'floor_1f_upper_facility_bg',
  'floor_b1_containment_bg',
  'floor_b2_bio_reactor_bg',
  'safe_room_sanctuary_bg',
  'crt_save_terminal',
  'cryo_containment_pod',
  'emblem_statue',
  'emblem_medallions_icon',
  'steel_supply_locker',
  'save_disk',
  'pistol_9mm',
  'revolver_38_icon',
  'combat_knife_icon',
  'arc_stun_baton_icon',
  'riot_shotgun_icon',
  'grenade_launcher_icon',
  'tactical_smg_icon',
  'heavy_magnum_icon',
  'vance_8dir_pilot_atlas',
  'elena_8dir_pilot_atlas',
  'vance_survival_atlas',
  'elena_survival_atlas',
  'weapons_atlas',
  'enemy_husk_atlas',
  'enemy_blind_crawler_atlas',
  'enemy_acid_spitter_atlas',
  'enemy_armored_riot_husk_atlas',
  'enemy_bio_warden_atlas',
  'boss_goliath_atlas',
  'boss_hydra_atlas',
  'boss_apex_warden_atlas',
];

export {
  DEV_CAST_SHOWCASE_ORDER,
  MISSING_CAST_ASSETS,
  drawCharacterLoadingRing,
  drawPixelCharacterPortrait128,
  drawPixelCharacterWorldSprite,
  getCachedCharacterAsset,
  preloadMissingCharacterAssets,
  type CharacterCastId,
};

let standeePreloadTriggered = false;
let lastExternalAssetsRef: Record<string, HTMLImageElement | null> | undefined;

const VANCE_PREBAKED_SHEET_KEYS: readonly VancePrebakedSheetKey[] = [
  'vance_traversal_sheet',
  'vance_knife_sheet',
  'vance_pistol_sheet',
  'vance_heavy_sheet',
];

const ELENA_PREBAKED_SHEET_KEYS: readonly ElenaPrebakedSheetKey[] = [
  'elena_traversal_sheet',
  'elena_baton_sheet',
  'elena_pistol_sheet',
  'elena_heavy_sheet',
];

export function ensureGameAssetsLoaded(
  externalAssets?: Record<string, HTMLImageElement | null>,
): Record<string, HTMLImageElement | null> {
  if (externalAssets && externalAssets !== lastExternalAssetsRef) {
    lastExternalAssetsRef = externalAssets;
    for (const key of Object.keys(externalAssets)) {
      const img = externalAssets[key];
      if (img && img.complete && img.naturalWidth > 0) {
        GLOBAL_SPRITE_IMG_CACHE[key] = img;
        if (VANCE_PREBAKED_SHEET_KEYS.includes(key as VancePrebakedSheetKey)) {
          warmVancePrebakedSheet(key as VancePrebakedSheetKey, img);
        } else if (
          ELENA_PREBAKED_SHEET_KEYS.includes(key as ElenaPrebakedSheetKey)
        ) {
          warmElenaPrebakedSheet(key as ElenaPrebakedSheetKey, img);
        }
      }
    }
    warmAllVancePrebakedSheets(GLOBAL_SPRITE_IMG_CACHE);
    warmAllElenaPrebakedSheets(GLOBAL_SPRITE_IMG_CACHE);
  }
  if (typeof window === 'undefined' || standeePreloadTriggered) {
    return GLOBAL_SPRITE_IMG_CACHE;
  }
  standeePreloadTriggered = true;
  void preloadMissingCharacterAssets(externalAssets);
  for (const key of PRELOAD_SPRITE_KEYS) {
    const existing = GLOBAL_SPRITE_IMG_CACHE[key];
    if (existing && existing.complete && existing.naturalWidth > 0) continue;
    if (!(key in GLOBAL_SPRITE_IMG_CACHE)) {
      GLOBAL_SPRITE_IMG_CACHE[key] = null;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        GLOBAL_SPRITE_IMG_CACHE[key] = img;
        if (VANCE_PREBAKED_SHEET_KEYS.includes(key as VancePrebakedSheetKey)) {
          warmVancePrebakedSheet(key as VancePrebakedSheetKey, img);
        } else if (
          ELENA_PREBAKED_SHEET_KEYS.includes(key as ElenaPrebakedSheetKey)
        ) {
          warmElenaPrebakedSheet(key as ElenaPrebakedSheetKey, img);
        }
      };
      img.src = ASSET_URLS[key];
    }
  }
  return GLOBAL_SPRITE_IMG_CACHE;
}

/**
 * Unified Operative Sprite Renderer (`SpriteRenderer` + Outfit Filter + Cosmetics +
 * Single-Active-Weapon Chest-Pivoted Rig) used across Gameplay, Cutscenes,
 * Partner Stand-Ins, Defeat-1/Defeat-2 Vignettes, B2-08 Daniel Vance, and Endings.
 */
export function renderOperativeSprite(
  ctx: CanvasRenderingContext2D,
  opts: {
    operativeId: OperativeId;
    outfitId?: OutfitId;
    x: number;
    y: number;
    drawSize?: number;
    action?: 'IDLE' | 'WALK' | 'RUN' | 'ATTACK' | 'HURT' | 'DEATH';
    isDying?: boolean;
    deathElapsedSec?: number;
    frameIndex?: number;
    facingRight?: boolean;
    aimAngle?: number;
    equippedWeapon?: EquippedWeapon;
    backSlingWeaponId?: WeaponItemId | null;
    hideWeapon?: boolean;
    muzzleFlashTimer?: number;
    recoilTimer?: number;
    knifeSlashTimer?: number;
    knifeSlashDurationSec?: number;
    walkBob?: number;
    moveSpeedRatio?: number;
    lightOriginX?: number;
    lightOriginY?: number;
    rimColor?: string;
    inBeam?: boolean;
    hitFlash?: boolean;
    frosted?: boolean;
    silhouetteShade?: boolean;
    alpha?: number;
    scaleX?: number;
    scaleY?: number;
    rotation?: number;
    shadowAlpha?: number;
    suppressVisualOverlays?: boolean;
    timeSec?: number;
    assets?: Record<string, HTMLImageElement | null>;
  },
): boolean {
  const {
    operativeId,
    outfitId = 'standard_issue',
    x,
    y,
    drawSize = operativeId === 'elena' ? 81 : 84,
    action = 'IDLE',
    isDying = false,
    deathElapsedSec,
    frameIndex,
    facingRight = true,
    aimAngle = facingRight ? 0 : Math.PI,
    equippedWeapon = 'unarmed',
    backSlingWeaponId = null,
    hideWeapon = false,
    muzzleFlashTimer = 0,
    recoilTimer = 0,
    knifeSlashTimer = 0,
    knifeSlashDurationSec,
    walkBob = 0,
    moveSpeedRatio = 0,
    lightOriginX = x + (facingRight ? 36 : -36),
    lightOriginY = y - 28,
    rimColor = operativeId === 'elena' ? '#67E8F9' : '#FFF3B0',
    inBeam = true,
    hitFlash = false,
    frosted = false,
    silhouetteShade = false,
    alpha = 1,
    scaleX = 1,
    scaleY = 1,
    rotation = 0,
    shadowAlpha = 0.78,
    suppressVisualOverlays = false,
    timeSec = 0,
    assets: externalAssets,
  } = opts;

  const assets = ensureGameAssetsLoaded(externalAssets);
  const sheetId: StandeeSheetId = operativeId === 'elena' ? 'elena' : 'vance';
  const renderer = STANDEE_RENDERERS[sheetId];
  const activeOutfit = outfitId !== 'standard_issue' ? outfitId : undefined;

  const dyingActive = Boolean(isDying || action === 'DEATH');
  const resolvedAnimTime = dyingActive ? (deathElapsedSec ?? timeSec) : timeSec;
  const stanceAction = dyingActive ? 'DEATH' : action;

  const vanceRenderStance =
    sheetId === 'vance'
      ? {
          hp: dyingActive ? 0 : 100,
          isDying: dyingActive,
          deathElapsedSec,
          frameIndex,
          hurtTimer: stanceAction === 'HURT' ? 0.2 : 0,
          damageFlashTimer: hitFlash ? 0.14 : 0,
          fireRecoilTimer: dyingActive
            ? 0
            : Math.max(recoilTimer, muzzleFlashTimer),
          muzzleFlashTimer: dyingActive ? 0 : muzzleFlashTimer,
          knifeSlashTimer: dyingActive ? 0 : knifeSlashTimer,
          knifeSlashDurationSec,
          meleeAttackKind:
            !dyingActive && knifeSlashTimer > 0 ? ('knife' as const) : null,
          moveSpeedRatio:
            stanceAction === 'RUN'
              ? 1.3
              : stanceAction === 'WALK'
                ? 0.8
                : moveSpeedRatio,
          equippedWeapon: dyingActive ? undefined : equippedWeapon,
          animTime: resolvedAnimTime,
          forcedAction: stanceAction,
        }
      : null;

  const elenaRenderStance =
    sheetId === 'elena'
      ? {
          hp: dyingActive ? 0 : 100,
          isDying: dyingActive,
          deathElapsedSec,
          frameIndex,
          hurtTimer: stanceAction === 'HURT' ? 0.2 : 0,
          damageFlashTimer: hitFlash ? 0.14 : 0,
          fireRecoilTimer: dyingActive
            ? 0
            : Math.max(recoilTimer, muzzleFlashTimer),
          muzzleFlashTimer: dyingActive ? 0 : muzzleFlashTimer,
          knifeSlashTimer: dyingActive ? 0 : knifeSlashTimer,
          knifeSlashDurationSec,
          meleeAttackKind:
            !dyingActive && knifeSlashTimer > 0 ? ('baton' as const) : null,
          moveSpeedRatio:
            stanceAction === 'RUN'
              ? 1.3
              : stanceAction === 'WALK'
                ? 0.8
                : moveSpeedRatio,
          equippedWeapon: dyingActive ? undefined : equippedWeapon,
          animTime: resolvedAnimTime,
          forcedAction: stanceAction,
        }
      : null;

  const vancePrebakedReady =
    vanceRenderStance !== null &&
    isVancePrebakedSheetReady(
      resolveVanceStanceFrame(vanceRenderStance, assets).sheetKey,
      assets,
    );

  const elenaPrebakedReady =
    elenaRenderStance !== null &&
    isElenaPrebakedSheetReady(
      resolveElenaStanceFrame(elenaRenderStance, assets).sheetKey,
      assets,
    );

  const pilot8DirReadyShowcase =
    (sheetId === 'vance' || sheetId === 'elena') &&
    canUseVance8DirPilot({
      operativeId: sheetId,
      equippedWeapon,
      isDying: dyingActive,
      hp: dyingActive ? 0 : 100,
      playerAction: stanceAction,
      assets,
    });

  let resolvedAction = action;
  if (
    !pilot8DirReadyShowcase &&
    !vancePrebakedReady &&
    !elenaPrebakedReady &&
    !renderer.isActionReady(resolvedAction, assets, activeOutfit)
  ) {
    if (renderer.isActionReady('IDLE', assets, activeOutfit)) resolvedAction = 'IDLE';
    else if (renderer.isActionReady('WALK', assets, activeOutfit)) resolvedAction = 'WALK';
    else return false;
  }

  let resolvedFrame = 0;
  if (typeof frameIndex === 'number') {
    resolvedFrame = Math.max(0, Math.floor(frameIndex));
  } else if (resolvedAction === 'IDLE') {
    resolvedFrame = 0;
  } else {
    const cfg = STANDEE_ACTION_CONFIGS[sheetId][resolvedAction];
    const fps = cfg?.fps ?? 10;
    const total = cfg?.totalFrames ?? 16;
    resolvedFrame = Math.floor(timeSec * fps) % total;
  }

  const animState: SpriteAnimationState = {
    currentAction: resolvedAction,
    currentFrame: resolvedFrame,
    timer: 0,
  };

  const footAnchorRatio = 0.91;
  const scale = drawSize / 84;
  void hideWeapon;
  void backSlingWeaponId;

  if (shadowAlpha > 0) {
    ctx.save();
    ctx.fillStyle =
      resolvedAction === 'DEATH'
        ? 'rgba(0, 0, 0, 0.32)'
        : 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(
      x,
      y + 1,
      Math.max(8, 17 * scale),
      Math.max(4, 7 * scale),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();
  }

  if (
    !suppressVisualOverlays &&
    alpha > 0.45 &&
    resolvedAction !== 'DEATH' &&
    !silhouetteShade
  ) {
    drawDirectionalRimHighlight(
      ctx,
      x,
      y - drawSize * 0.24,
      18 * scale,
      lightOriginX,
      lightOriginY,
      frosted ? '#67E8F9' : rimColor,
      inBeam ? 0.52 : 0.26,
    );
  }

  if (!suppressVisualOverlays && (hitFlash || frosted)) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha * (hitFlash ? 0.34 : 0.26), 0, 1);
    ctx.fillStyle = hitFlash ? '#D90429' : '#67E8F9';
    ctx.beginPath();
    ctx.ellipse(
      x,
      y - drawSize * 0.44,
      Math.max(8, drawSize * 0.26 * scaleX),
      Math.max(12, drawSize * 0.43 * scaleY),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();
  }

  let prebakedBakesWeaponFx = false;
  let drewOperativePrebaked = false;
  if (sheetId === 'vance' && vanceRenderStance) {
    ctx.save();
    if (rotation !== 0) {
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.translate(-x, -y);
    }
    const vanceRes = drawVancePrebakedFrame(ctx, {
      x,
      y,
      drawSize,
      facingRight,
      outfitId,
      scaleX,
      scaleY,
      alpha: silhouetteShade ? alpha * 0.42 : alpha,
      timeSec: resolvedAnimTime,
      stance: vanceRenderStance,
      assets,
    });
    drewOperativePrebaked = vanceRes.drew;
    prebakedBakesWeaponFx = vanceRes.bakesWeaponAndFx;
    ctx.restore();
  } else if (sheetId === 'elena' && elenaRenderStance) {
    ctx.save();
    if (rotation !== 0) {
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.translate(-x, -y);
    }
    const elenaRes = drawElenaPrebakedFrame(ctx, {
      x,
      y,
      drawSize,
      facingRight,
      outfitId,
      scaleX,
      scaleY,
      alpha: silhouetteShade ? alpha * 0.42 : alpha,
      timeSec: resolvedAnimTime,
      stance: elenaRenderStance,
      assets,
    });
    drewOperativePrebaked = elenaRes.drew;
    prebakedBakesWeaponFx = elenaRes.bakesWeaponAndFx;
    ctx.restore();
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = clamp(silhouetteShade ? alpha * 0.42 : alpha, 0, 1);
  ctx.translate(x, y);
  if (rotation !== 0) {
    ctx.rotate(rotation);
  }
  ctx.scale((facingRight ? 1 : -1) * scaleX, scaleY);
  ctx.translate(0, -drawSize * footAnchorRatio);

  if (!drewOperativePrebaked) {
    renderer.draw(
      ctx,
      animState,
      -drawSize * 0.5,
      0,
      drawSize,
      drawSize,
      assets,
      activeOutfit,
    );
  }
  if (!suppressVisualOverlays && frosted) {
    ctx.globalAlpha = clamp(alpha * 0.24, 0, 1);
    ctx.fillStyle = '#67E8F9';
    ctx.beginPath();
    ctx.ellipse(
      0,
      drawSize * 0.46,
      Math.max(6, drawSize * 0.21),
      Math.max(10, drawSize * 0.4),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  } else if (!suppressVisualOverlays && silhouetteShade) {
    ctx.globalAlpha = clamp(alpha * 0.52, 0, 1);
    ctx.fillStyle = '#05070A';
    ctx.beginPath();
    ctx.ellipse(
      0,
      drawSize * 0.46,
      Math.max(6, drawSize * 0.21),
      Math.max(10, drawSize * 0.4),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();

  if (
    !suppressVisualOverlays &&
    !hideWeapon &&
    !silhouetteShade &&
    resolvedAction !== 'DEATH' &&
    !(drewOperativePrebaked && prebakedBakesWeaponFx) &&
    (muzzleFlashTimer > 0 || knifeSlashTimer > 0)
  ) {
    drawExternalCombatWeaponFx(ctx, {
      operativeId,
      drawSize,
      playerX: x,
      playerY: y,
      aimAngle,
      equippedWeapon,
      recoilTimer,
      muzzleFlashTimer,
      knifeSlashTimer,
      knifeSlashDurationSec,
      walkBob,
      moveSpeedRatio,
    });
  }

  return true;
}

/**
 * Unified Enemy & Boss Sprite Renderer (`SpriteRenderer` + Archetype Shock-Collar /
 * Acid-Sac / Glowing-Eye / Silhouette Shading) used across Cutscenes, Defeat-1/2,
 * and Ending Vignettes.
 */
export function renderEnemySprite(
  ctx: CanvasRenderingContext2D,
  opts: {
    variant: StandeeSheetId;
    x: number;
    y: number;
    drawSize?: number;
    action?: 'IDLE' | 'WALK' | 'RUN' | 'ATTACK' | 'HURT' | 'DEATH' | 'HUMAN_CRAWL';
    frameIndex?: number;
    facingRight?: boolean;
    lightOriginX?: number;
    lightOriginY?: number;
    rimColor?: string;
    inBeam?: boolean;
    hitFlash?: boolean;
    chilled?: boolean;
    collarShocked?: boolean;
    silhouetteShade?: boolean;
    glowingEyes?: boolean;
    alpha?: number;
    scaleX?: number;
    scaleY?: number;
    rotation?: number;
    shadowAlpha?: number;
    suppressVisualOverlays?: boolean;
    timeSec?: number;
    assets?: Record<string, HTMLImageElement | null>;
  },
): boolean {
  const {
    variant,
    x,
    y,
    drawSize = 84,
    action = 'IDLE',
    frameIndex,
    facingRight = true,
    lightOriginX = x + (facingRight ? 40 : -40),
    lightOriginY = y - 34,
    rimColor = variant === 'acid_spitter'
      ? '#A7F432'
      : variant === 'bio_warden' || variant === 'boss_apex_warden'
        ? '#FF2442'
        : variant === 'boss_hydra'
          ? '#84CC16'
          : '#FFF3B0',
    inBeam = true,
    hitFlash = false,
    chilled = false,
    collarShocked = false,
    silhouetteShade = false,
    glowingEyes = true,
    alpha = 1,
    scaleX = 1,
    scaleY = 1,
    rotation = 0,
    shadowAlpha = 0.78,
    suppressVisualOverlays = false,
    timeSec = 0,
    assets: externalAssets,
  } = opts;

  const assets = ensureGameAssetsLoaded(externalAssets);
  const renderer = STANDEE_RENDERERS[variant];
  let resolvedAction = action;
  if (!renderer.isActionReady(resolvedAction, assets)) {
    if (renderer.isActionReady('IDLE', assets)) resolvedAction = 'IDLE';
    else if (renderer.isActionReady('WALK', assets)) resolvedAction = 'WALK';
    else return false;
  }

  const cfg = STANDEE_ACTION_CONFIGS[variant][resolvedAction];
  const resolvedFrame =
    typeof frameIndex === 'number'
      ? Math.max(0, Math.floor(frameIndex))
      : Math.floor(timeSec * (cfg?.fps ?? 10)) % (cfg?.totalFrames ?? 16);

  const animState: SpriteAnimationState = {
    currentAction: resolvedAction,
    currentFrame: resolvedFrame,
    timer: 0,
  };

  const footAnchorRatio = variant === 'blind_crawler' ? 0.88 : 0.91;
  const scale = drawSize / 84;

  if (shadowAlpha > 0) {
    drawDirectionalContactShadow(
      ctx,
      x,
      y,
      22 * scale,
      15 * scale,
      lightOriginX,
      lightOriginY,
      resolvedAction === 'DEATH' ? shadowAlpha * 0.5 : shadowAlpha,
    );
  }

  if (
    !suppressVisualOverlays &&
    alpha > 0.4 &&
    resolvedAction !== 'DEATH' &&
    !silhouetteShade
  ) {
    drawDirectionalRimHighlight(
      ctx,
      x,
      y - drawSize * 0.24,
      20 * scale,
      lightOriginX,
      lightOriginY,
      chilled ? '#67E8F9' : rimColor,
      inBeam ? 0.88 : 0.48,
    );
  }

  if (!suppressVisualOverlays && (silhouetteShade || hitFlash || chilled)) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha * (silhouetteShade ? 0.24 : hitFlash ? 0.36 : 0.26), 0, 1);
    ctx.fillStyle = hitFlash ? '#D90429' : chilled ? '#67E8F9' : rimColor;
    ctx.beginPath();
    ctx.ellipse(
      x,
      y - drawSize * 0.44,
      Math.max(8, drawSize * 0.28 * scaleX),
      Math.max(12, drawSize * 0.44 * scaleY),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = clamp(silhouetteShade ? alpha * 0.42 : alpha, 0, 1);
  ctx.translate(x, y);
  if (rotation !== 0) {
    ctx.rotate(rotation);
  }
  ctx.scale((facingRight ? 1 : -1) * scaleX, scaleY);
  ctx.translate(0, -drawSize * footAnchorRatio);

  renderer.draw(
    ctx,
    animState,
    -drawSize * 0.5,
    0,
    drawSize,
    drawSize,
    assets,
  );
  if (!suppressVisualOverlays && silhouetteShade) {
    ctx.globalAlpha = clamp(alpha * 0.56, 0, 1);
    ctx.fillStyle = '#05070A';
    ctx.beginPath();
    ctx.ellipse(
      0,
      drawSize * 0.46,
      Math.max(6, drawSize * 0.22),
      Math.max(10, drawSize * 0.4),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();

  // Archetype-specific visual effects (Neural Shock Collar, Acid Sacs, Piercing Eyes)
  if (!suppressVisualOverlays && resolvedAction !== 'DEATH') {
    const isWardenOrApex =
      variant === 'bio_warden' || variant === 'boss_apex_warden';
    if (isWardenOrApex) {
      const collarY = y - drawSize * 0.62;
      const sparkToggle = Math.sin(timeSec * 38) > 0;
      const cPulse = 0.65 + 0.35 * Math.sin(timeSec * 12);
      ctx.save();
      ctx.globalAlpha = clamp(alpha * 0.28, 0, 1);
      ctx.strokeStyle = collarShocked ? '#67E8F9' : '#2EC4B6';
      ctx.lineWidth = Math.max(3.5, 5.2 * scale);
      ctx.beginPath();
      ctx.ellipse(x, collarY, 11 * scale, 4.5 * scale, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.strokeStyle = collarShocked
        ? sparkToggle
          ? '#67E8F9'
          : '#FFF3B0'
        : variant === 'boss_apex_warden'
          ? '#FF2442'
          : '#2EC4B6';
      ctx.lineWidth = Math.max(1.8, 2.4 * scale);
      ctx.beginPath();
      ctx.ellipse(x, collarY, 11 * scale, 4.5 * scale, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = collarShocked
        ? '#FFF3B0'
        : `rgba(103, 232, 249, ${cPulse})`;
      ctx.beginPath();
      ctx.arc(x, collarY + 1.5 * scale, 3 * scale, 0, Math.PI * 2);
      ctx.fill();

      if (collarShocked || variant === 'boss_apex_warden') {
        ctx.strokeStyle = sparkToggle ? '#67E8F9' : '#FF2442';
        ctx.lineWidth = Math.max(1.3, 1.7 * scale);
        ctx.beginPath();
        ctx.moveTo(x - 14 * scale, collarY - 5 * scale);
        ctx.lineTo(x - 4 * scale, collarY + 3 * scale);
        ctx.lineTo(x + 8 * scale, collarY - 6 * scale);
        ctx.lineTo(x + 15 * scale, collarY + 4 * scale);
        ctx.stroke();
      }

      if (variant === 'boss_apex_warden') {
        ctx.fillStyle = `rgba(255, 30, 66, ${0.45 + cPulse * 0.35})`;
        ctx.beginPath();
        ctx.arc(x, y - drawSize * 0.45, 7 * scale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (variant === 'acid_spitter' && !silhouetteShade) {
      const sacPulse = 0.55 + 0.45 * Math.sin(timeSec * 8);
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = `rgba(167, 244, 50, ${0.28 + sacPulse * 0.25})`;
      ctx.beginPath();
      ctx.arc(
        x + (facingRight ? -4 : 4) * scale,
        y - drawSize * 0.55,
        8 * scale,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();
    }

    if (glowingEyes && (silhouetteShade || isWardenOrApex || variant === 'blind_crawler')) {
      const dir = facingRight ? 1 : -1;
      const eyeY =
        variant === 'blind_crawler'
          ? y - drawSize * 0.46
          : y - drawSize * 0.71;
      const eyeX = x + dir * 5 * scale;
      ctx.save();
      ctx.globalAlpha = clamp(alpha * 0.32, 0, 1);
      ctx.fillStyle = '#FF1E42';
      ctx.beginPath();
      ctx.arc(eyeX - 2.4 * scale, eyeY, Math.max(0, 3.8 * scale), 0, Math.PI * 2);
      ctx.arc(eyeX + 2.4 * scale, eyeY, Math.max(0, 3.8 * scale), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = variant === 'blind_crawler' ? '#F4A261' : '#FF2442';
      ctx.beginPath();
      ctx.arc(eyeX - 2.4 * scale, eyeY, Math.max(0, 2.0 * scale), 0, Math.PI * 2);
      ctx.arc(eyeX + 2.4 * scale, eyeY, Math.max(0, 2.0 * scale), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  return true;
}

// ============================================================================
// DEDICATED CAST & STORY RELIC RENDERERS (NO PRIMITIVE BLOCK CHARACTERS!)
//   1. Cpl. Daniel Vance (Seated Bulkhead Pose, Upright Flashback Pose, Portrait)
//   2. MrLuke1618 Developer Cameo (DEV-00 Interactive NPC & Ending 12)
//   3. Overlord Hale (Offshore Rain Slicker, Headset & 94.8 MHz VHF Radio)
//   4. Dr. Julian Thorne (Human Viromancer + Neural-Limiter Collar)
//   5. Chief Director Shiba (Secret Ending 10 Shaded Portrait & Control Standee)
//   6. High-Detail Story Relics (Locket, Drive, Ledger, Cryo Catalyst)
// ============================================================================

/**
 * Cpl. Daniel Vance (`daniel_vance_world_sprite.png`):
 * Renders strictly from the dedicated pixel-art world sprite (`imageSmoothingEnabled = false`).
 * If the PNG hasn't finished decoding yet, triggers `getCachedCharacterAsset` reload and
 * draws a clean subtle slate/cyan loading ring rather than a procedural body fallback.
 */
export function renderDanielSprite(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    drawSize?: number;
    pose?: 'seated_bulkhead' | 'upright_flashback';
    facingRight?: boolean;
    frosted?: boolean;
    holdingLocket?: boolean;
    holdingKeycard?: boolean;
    alpha?: number;
    timeSec?: number;
    assets?: Record<string, HTMLImageElement | null>;
  },
): boolean {
  const {
    x,
    y,
    drawSize = 84,
    pose = 'seated_bulkhead',
    facingRight = true,
    frosted = pose === 'seated_bulkhead',
    holdingLocket = false,
    holdingKeycard = false,
    alpha = 1,
    timeSec = 0,
    assets: externalAssets,
  } = opts;

  const assets = ensureGameAssetsLoaded(externalAssets);
  const scale = drawSize / 84;
  const dir = facingRight ? 1 : -1;

  if (frosted) {
    const rx = Math.max(2, 44 * scale);
    const ry = Math.max(2, 20 * scale);
    ctx.save();
    ctx.translate(x, y - 6 * scale);
    ctx.scale(1, ry / rx);
    drawCachedGlowStamp(ctx, 'cyan', 0, 0, rx, 0.26);
    ctx.restore();
  }

  drawDirectionalContactShadow(
    ctx,
    x,
    y,
    22 * scale,
    14 * scale,
    x - dir * 18 * scale,
    y - 44 * scale,
    frosted ? 0.68 : 0.78,
  );

  const drew = drawPixelCharacterWorldSprite(ctx, {
    urlOrCastId: MISSING_CAST_ASSETS.daniel_vance.worldSpriteUrl,
    x,
    y,
    targetHeight: drawSize * 0.98,
    footAnchorRatio: 0.93,
    facingRight,
    alpha,
    filter: frosted
      ? 'saturate(0.76) hue-rotate(168deg) brightness(1.04) contrast(1.12)'
      : 'none',
    shadowColor: frosted ? '#67E8F9' : '#38BDF8',
    shadowBlur: frosted ? 9 : 4,
    shadowOffsetY: 1.5,
    timeSec,
    accentColor: '#22D3EE',
    assets,
  });

  if (!drew) return false;

  if (holdingLocket || holdingKeycard) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    if (holdingLocket) {
      const lx = x - 20 * scale;
      const ly = y - 10 * scale;
      const glint = 0.72 + 0.28 * Math.sin(timeSec * 8);
      ctx.fillStyle = `rgba(250, 204, 21, ${(0.28 * glint).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(lx, ly, Math.max(0, 7.5 * scale), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#713F12';
      ctx.lineWidth = Math.max(0.9, 1.1 * scale);
      ctx.beginPath();
      ctx.arc(lx, ly, Math.max(0, 4.2 * scale), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (holdingKeycard) {
      const kx = x + 18 * scale;
      const ky = y - 14 * scale;
      ctx.fillStyle = '#1C1408';
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = Math.max(0.9, 1.1 * scale);
      ctx.fillRect(kx - 5 * scale, ky - 3.5 * scale, 10 * scale, 7 * scale);
      ctx.strokeRect(kx - 5 * scale, ky - 3.5 * scale, 10 * scale, 7 * scale);
    }
    ctx.restore();
  }

  return true;
}

/**
 * Briefing / Comms Portrait for Cpl. Daniel Vance (`daniel_vance_portrait.png`):
 * Renders strictly from `daniel_vance_portrait.png` (`imageSmoothingEnabled = false`).
 */
export function renderDanielPortrait(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    frosted?: boolean;
    memorial?: boolean;
    locketRecovered?: boolean;
    borderCol?: string;
    subLabel?: string;
    timeSec?: number;
    assets?: Record<string, HTMLImageElement | null>;
  },
): void {
  const {
    x,
    y,
    w,
    h,
    frosted = true,
    memorial = true,
    locketRecovered = false,
    borderCol = frosted ? '#67E8F9' : '#F4A261',
    subLabel = locketRecovered ? 'SEC-04 // LOCKET HOME' : 'CPL. D. VANCE // B2-08',
    timeSec = 0,
    assets: externalAssets,
  } = opts;

  const assets = ensureGameAssetsLoaded(externalAssets);

  ctx.save();
  ctx.fillStyle = 'rgba(5, 10, 18, 0.94)';
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 3, w - 6, h - 26, 4);
  ctx.clip();

  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(1, '#04080F');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  drawPixelCharacterPortrait128(ctx, {
    urlOrCastId: MISSING_CAST_ASSETS.daniel_vance.portraitUrl,
    x: x + 2,
    y: y + 2,
    width: w - 4,
    height: h - 24,
    cover: true,
    filter: frosted
      ? 'saturate(0.72) hue-rotate(168deg) brightness(1.04) contrast(1.1)'
      : memorial
        ? 'saturate(0.84) contrast(1.08)'
        : 'none',
    timeSec,
    accentColor: '#22D3EE',
    assets,
  });

  if (frosted) {
    ctx.fillStyle = 'rgba(103, 232, 249, 0.14)';
    ctx.fillRect(x + 3, y + 3, w - 6, h - 26);
  }
  if (memorial) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
    ctx.fillRect(x + 3, y + 3, w - 6, h - 26);
  }
  ctx.restore();

  ctx.fillStyle = 'rgba(6, 12, 20, 0.9)';
  ctx.strokeStyle = '#F4A261';
  ctx.lineWidth = 1;
  ctx.fillRect(x + 6, y + 6, 44, 13);
  ctx.strokeRect(x + 6, y + 6, 44, 13);
  ctx.fillStyle = '#F4A261';
  ctx.font = "bold 7.5px 'Share Tech Mono', monospace";
  ctx.textAlign = 'center';
  ctx.fillText('SEC-04', x + 28, y + 15);

  ctx.fillStyle = 'rgba(4, 8, 14, 0.94)';
  ctx.fillRect(x + 2, y + h - 24, w - 4, 22);
  ctx.fillStyle = '#F8FAFC';
  ctx.font = "bold 9px 'Chakra Petch', sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText('CPL. DANIEL VANCE', x + w * 0.5, y + h - 13);
  ctx.fillStyle = borderCol;
  ctx.font = "bold 7.5px 'Share Tech Mono', monospace";
  ctx.fillText(subLabel, x + w * 0.5, y + h - 4);
  ctx.restore();
}

/**
 * Developer Cameo (`MrLuke1618`, `mrluke_architect_sprite.png`):
 * Renders strictly from `mrluke_architect_sprite.png` (`imageSmoothingEnabled = false`).
 * Draws a subtle slate/cyan loading ring if the PNG is still decoding.
 */
export function renderDevCameoSprite(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    drawSize?: number;
    facingRight?: boolean;
    withCoffee?: boolean;
    alpha?: number;
    timeSec?: number;
    assets?: Record<string, HTMLImageElement | null>;
  },
): boolean {
  const {
    x,
    y,
    drawSize = 86,
    facingRight = false,
    withCoffee = false,
    alpha = 1,
    timeSec = 0,
    assets: externalAssets,
  } = opts;
  void withCoffee;

  const assets = ensureGameAssetsLoaded(externalAssets);
  const scale = drawSize / 84;
  const dir = facingRight ? 1 : -1;

  drawDirectionalContactShadow(
    ctx,
    x,
    y,
    19 * scale,
    13.5 * scale,
    x + dir * 30 * scale,
    y - 36 * scale,
    0.78,
  );

  drawDirectionalRimHighlight(
    ctx,
    x,
    y - drawSize * 0.25,
    19 * scale,
    x + dir * 32 * scale,
    y - 32 * scale,
    '#67E8F9',
    0.85,
  );

  const breathScaleY = 1 + Math.sin(timeSec * 2.2) * 0.01;
  return drawPixelCharacterWorldSprite(ctx, {
    urlOrCastId: MISSING_CAST_ASSETS.mrluke_architect.worldSpriteUrl,
    x,
    y,
    targetHeight: drawSize * 1.04 * breathScaleY,
    footAnchorRatio: 0.94,
    facingRight,
    alpha,
    shadowColor: '#22D3EE',
    shadowBlur: 8,
    shadowOffsetY: 1.5,
    timeSec,
    accentColor: '#22D3EE',
    assets,
  });
}

/**
 * High-resolution pixel-art bust portrait for The Architect (`MrLuke1618`)
 * using strictly `assets/images/mrluke_architect_portrait.webp` (`828x902`).
 */
export function renderDevArchitectPortrait(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    borderCol?: string;
    subLabel?: string;
    timeSec?: number;
    assets?: Record<string, HTMLImageElement | null>;
  },
): void {
  const {
    x,
    y,
    w,
    h,
    borderCol = '#22D3EE',
    subLabel = 'SYSTEM ARCHITECT',
    timeSec = 0,
    assets: externalAssets,
  } = opts;

  const assets = ensureGameAssetsLoaded(externalAssets);

  ctx.save();
  ctx.fillStyle = 'rgba(5, 10, 18, 0.94)';
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 3, w - 6, h - 26, 4);
  ctx.clip();

  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#0A1624');
  bg.addColorStop(1, '#04080F');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  drawPixelCharacterPortrait128(ctx, {
    urlOrCastId: MISSING_CAST_ASSETS.mrluke_architect.portraitUrl,
    x: x + 2,
    y: y + 2,
    width: w - 4,
    height: h - 24,
    cover: true,
    timeSec,
    accentColor: '#22D3EE',
    assets,
  });

  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  for (let sy = y + 3; sy < y + h - 24; sy += 3) {
    ctx.fillRect(x + 3, sy, w - 6, 1);
  }
  ctx.restore();

  ctx.fillStyle = 'rgba(6, 12, 20, 0.9)';
  ctx.strokeStyle = '#C084FC';
  ctx.lineWidth = 1;
  ctx.fillRect(x + 6, y + 6, 58, 13);
  ctx.strokeRect(x + 6, y + 6, 58, 13);
  ctx.fillStyle = '#C084FC';
  ctx.font = "bold 7.5px 'Share Tech Mono', monospace";
  ctx.textAlign = 'center';
  ctx.fillText('ARCHITECT', x + 35, y + 15);

  ctx.fillStyle = 'rgba(4, 8, 14, 0.94)';
  ctx.fillRect(x + 2, y + h - 24, w - 4, 22);
  ctx.fillStyle = '#F8FAFC';
  ctx.font = "bold 9px 'Chakra Petch', sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText('THE ARCHITECT', x + w * 0.5, y + h - 13);
  ctx.fillStyle = borderCol;
  ctx.font = "bold 7.5px 'Share Tech Mono', monospace";
  ctx.fillText(subLabel, x + w * 0.5, y + h - 4);
  ctx.restore();
}

/**
 * Overlord Hale:
 * Offshore weathered olive-ochre rain slicker over `SpriteRenderer` operative base,
 * tactical comms headset, and glowing marine VHF radio handset.
 */
export function renderOverlordHaleSprite(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    drawSize?: number;
    facingRight?: boolean;
    transmitting?: boolean;
    alpha?: number;
    timeSec?: number;
    assets?: Record<string, HTMLImageElement | null>;
  },
): boolean {
  const {
    x,
    y,
    drawSize = 84,
    facingRight = true,
    transmitting = true,
    alpha = 1,
    timeSec = 0,
    assets: externalAssets,
  } = opts;

  const assets = ensureGameAssetsLoaded(externalAssets);
  const renderer = STANDEE_RENDERERS.vance;
  const resolvedAction = renderer.isActionReady('IDLE', assets)
    ? 'IDLE'
    : renderer.isActionReady('WALK', assets)
      ? 'WALK'
      : null;

  const scale = drawSize / 84;
  const dir = facingRight ? 1 : -1;
  const footAnchorRatio = 0.91;

  drawDirectionalContactShadow(
    ctx,
    x,
    y,
    19 * scale,
    13.5 * scale,
    x + dir * 28 * scale,
    y - 36 * scale,
    0.78,
  );

  if (resolvedAction) {
    const frameIndex =
      VANCE_STEADY_IDLE_FRAMES[
        Math.floor(timeSec * 3.0) % VANCE_STEADY_IDLE_FRAMES.length
      ];
    const animState: SpriteAnimationState = {
      currentAction: resolvedAction,
      currentFrame: frameIndex,
      timer: 0,
    };

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.translate(0, -drawSize * footAnchorRatio);

    renderer.draw(
      ctx,
      animState,
      -drawSize * 0.5,
      0,
      drawSize,
      drawSize,
      assets,
    );
    ctx.globalAlpha = clamp(alpha * 0.16, 0, 1);
    ctx.fillStyle = '#D97706';
    ctx.beginPath();
    ctx.ellipse(0, drawSize * 0.46, Math.max(6, drawSize * 0.21), Math.max(10, drawSize * 0.4), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    return false;
  }

  // Offshore Weathered Rain Slicker Collar, Headset & Marine VHF Radio Handset
  const headY = y - drawSize * 0.69;
  const chestY = y - drawSize * 0.45;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // Weathered Olive-Ochre Offshore Rain Slicker Mantle
  ctx.fillStyle = '#3F4A2C';
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = Math.max(1, 1.3 * scale);
  ctx.beginPath();
  ctx.moveTo(x - 13 * scale, headY + 9 * scale);
  ctx.lineTo(x + 13 * scale, headY + 9 * scale);
  ctx.lineTo(x + 15 * scale, chestY + 6 * scale);
  ctx.lineTo(x - 15 * scale, chestY + 6 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Comms Headset & Boom Mic
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = Math.max(1.2, 2.0 * scale);
  ctx.beginPath();
  ctx.arc(x, headY - 1 * scale, Math.max(1, 10 * scale), Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();

  // Marine VHF Radio Handset + Whip Antenna + Glowing 94.8 MHz LED
  const rx = x + dir * 13 * scale;
  const ry = chestY - 2 * scale;
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#2EC4B6';
  ctx.lineWidth = Math.max(0.9, 1.2 * scale);
  ctx.fillRect(rx - 4 * scale, ry - 7 * scale, 8 * scale, 14 * scale);
  ctx.strokeRect(rx - 4 * scale, ry - 7 * scale, 8 * scale, 14 * scale);

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = Math.max(0.9, 1.3 * scale);
  ctx.beginPath();
  ctx.moveTo(rx + dir * 2 * scale, ry - 7 * scale);
  ctx.lineTo(rx + dir * 2 * scale, ry - 18 * scale);
  ctx.stroke();

  const txPulse = transmitting ? 0.65 + 0.35 * Math.sin(timeSec * 10) : 0.4;
  ctx.fillStyle = `rgba(46, 196, 182, ${txPulse})`;
  ctx.beginPath();
  ctx.arc(rx, ry - 3 * scale, Math.max(0, 2.2 * scale), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  return true;
}

/**
 * Dr. Julian Thorne (Pre-Mutation / Human Viromancer):
 * Clinical lab coat over `SpriteRenderer` standee base, silver-haired researcher crown,
 * and glowing Project Warden neural-limiter collar.
 */
export function renderJulianThorneHumanSprite(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    drawSize?: number;
    facingRight?: boolean;
    collarActive?: boolean;
    alpha?: number;
    timeSec?: number;
    assets?: Record<string, HTMLImageElement | null>;
  },
): boolean {
  const {
    x,
    y,
    drawSize = 86,
    facingRight = true,
    collarActive = true,
    alpha = 1,
    timeSec = 0,
    assets: externalAssets,
  } = opts;

  const assets = ensureGameAssetsLoaded(externalAssets);
  const renderer = STANDEE_RENDERERS.vance;
  const resolvedAction = renderer.isActionReady('IDLE', assets)
    ? 'IDLE'
    : renderer.isActionReady('WALK', assets)
      ? 'WALK'
      : null;

  const scale = drawSize / 84;
  const dir = facingRight ? 1 : -1;
  const footAnchorRatio = 0.91;

  drawDirectionalContactShadow(
    ctx,
    x,
    y,
    19 * scale,
    13.5 * scale,
    x + dir * 28 * scale,
    y - 36 * scale,
    0.76,
  );

  if (resolvedAction) {
    const frameIndex =
      VANCE_STEADY_IDLE_FRAMES[
        Math.floor(timeSec * 2.8) % VANCE_STEADY_IDLE_FRAMES.length
      ];
    const animState: SpriteAnimationState = {
      currentAction: resolvedAction,
      currentFrame: frameIndex,
      timer: 0,
    };

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.translate(0, -drawSize * footAnchorRatio);

    renderer.draw(
      ctx,
      animState,
      -drawSize * 0.5,
      0,
      drawSize,
      drawSize,
      assets,
    );
    ctx.globalAlpha = clamp(alpha * 0.16, 0, 1);
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.ellipse(0, drawSize * 0.46, Math.max(6, drawSize * 0.21), Math.max(10, drawSize * 0.4), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    return false;
  }

  // Clinical Lab Coat Lapels, Silver Hair Crown & Glowing Neural-Limiter Collar
  const headY = y - drawSize * 0.7;
  const chestY = y - drawSize * 0.48;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // Lab Coat Lapels
  ctx.fillStyle = '#E2E8F0';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = Math.max(0.9, 1.2 * scale);
  ctx.beginPath();
  ctx.moveTo(x - 10 * scale, chestY - 8 * scale);
  ctx.lineTo(x - 2 * scale, chestY + 6 * scale);
  ctx.lineTo(x - 12 * scale, chestY + 6 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x + 10 * scale, chestY - 8 * scale);
  ctx.lineTo(x + 2 * scale, chestY + 6 * scale);
  ctx.lineTo(x + 12 * scale, chestY + 6 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Silver Researcher Hair Crown
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.ellipse(x, headY - 6 * scale, Math.max(0, 8.5 * scale), Math.max(0, 4.5 * scale), 0, 0, Math.PI * 2);
  ctx.fill();

  // Glowing Neural-Limiter Collar
  if (collarActive) {
    const cPulse = 0.65 + 0.35 * Math.sin(timeSec * 10);
    ctx.strokeStyle = 'rgba(46, 196, 182, 0.28)';
    ctx.lineWidth = Math.max(3, 4.2 * scale);
    ctx.beginPath();
    ctx.ellipse(x, headY + 9 * scale, Math.max(0, 8.5 * scale), Math.max(0, 3.2 * scale), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = Math.max(1.2, 1.9 * scale);
    ctx.beginPath();
    ctx.ellipse(x, headY + 9 * scale, Math.max(0, 8.5 * scale), Math.max(0, 3.2 * scale), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(103, 232, 249, ${cPulse})`;
    ctx.beginPath();
    ctx.arc(x, headY + 10.5 * scale, Math.max(0, 2.4 * scale), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  return true;
}

/**
 * Chief Director Shiba (`UNIT GOOD-BOY-09`, `shiba_command_sprite.png`):
 * Renders strictly from `shiba_command_sprite.png` (`imageSmoothingEnabled = false`).
 * Draws a subtle slate/cyan loading ring if the PNG is still decoding.
 */
export function renderShibaDirectorSprite(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    drawSize?: number;
    timeSec?: number;
    withLevers?: boolean;
    shadowAlpha?: number;
    suppressVisualOverlays?: boolean;
    assets?: Record<string, HTMLImageElement | null>;
  },
): void {
  const {
    x,
    y,
    drawSize = 112,
    timeSec = 0,
    withLevers = true,
    shadowAlpha = 0.72,
    suppressVisualOverlays = false,
    assets: externalAssets,
  } = opts;
  void withLevers;

  const assets = ensureGameAssetsLoaded(externalAssets);
  const scale = drawSize / 112;
  const bounce = Math.abs(Math.sin(timeSec * 5.0)) * -3.0 * scale;
  const drawH = drawSize * 1.12;

  if (shadowAlpha > 0) {
    drawDirectionalContactShadow(
      ctx,
      x,
      y + 2 * scale,
      34 * scale,
      12 * scale,
      x,
      y - 45 * scale,
      shadowAlpha,
    );
  }
  if (!suppressVisualOverlays) {
    drawDirectionalRimHighlight(
      ctx,
      x,
      y + bounce - drawH * 0.42,
      36 * scale,
      x,
      y + bounce - drawH * 0.72,
      '#22D3EE',
      0.75,
    );
  }

  drawPixelCharacterWorldSprite(ctx, {
    urlOrCastId: MISSING_CAST_ASSETS.shiba_command.worldSpriteUrl,
    x,
    y: y + bounce,
    targetHeight: drawH,
    footAnchorRatio: 0.94,
    facingRight: true,
    shadowColor: suppressVisualOverlays ? undefined : '#22D3EE',
    shadowBlur: suppressVisualOverlays ? 0 : 9,
    shadowOffsetY: 1.5,
    timeSec,
    accentColor: '#22D3EE',
    assets,
  });
}

/**
 * High-resolution pixel-art bust portrait for Chief Director Shiba (`UNIT GOOD-BOY-09`)
 * using strictly `assets/images/shiba_command_portrait.webp` (`612x786`).
 */
export function renderShibaPortrait(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    borderCol?: string;
    subLabel?: string;
    timeSec?: number;
    assets?: Record<string, HTMLImageElement | null>;
  },
): void {
  const {
    x,
    y,
    w,
    h,
    borderCol = '#FACC15',
    subLabel = 'UNIT GOOD-BOY-09',
    timeSec = 0,
    assets: externalAssets,
  } = opts;

  const assets = ensureGameAssetsLoaded(externalAssets);

  ctx.save();
  ctx.fillStyle = 'rgba(5, 10, 18, 0.94)';
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 3, w - 6, h - 26, 4);
  ctx.clip();

  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(1, '#04080F');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  drawPixelCharacterPortrait128(ctx, {
    urlOrCastId: MISSING_CAST_ASSETS.shiba_command.portraitUrl,
    x: x + 2,
    y: y + 2,
    width: w - 4,
    height: h - 24,
    cover: true,
    timeSec,
    accentColor: '#22D3EE',
    assets,
  });

  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  for (let sy = y + 3; sy < y + h - 24; sy += 3) {
    ctx.fillRect(x + 3, sy, w - 6, 1);
  }
  ctx.restore();

  ctx.fillStyle = 'rgba(6, 12, 20, 0.9)';
  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 1;
  ctx.fillRect(x + 6, y + 6, 48, 13);
  ctx.strokeRect(x + 6, y + 6, 48, 13);
  ctx.fillStyle = '#22D3EE';
  ctx.font = "bold 7.5px 'Share Tech Mono', monospace";
  ctx.textAlign = 'center';
  ctx.fillText('WOOF-OS', x + 30, y + 15);

  ctx.fillStyle = 'rgba(4, 8, 14, 0.94)';
  ctx.fillRect(x + 2, y + h - 24, w - 4, 22);
  ctx.fillStyle = '#F8FAFC';
  ctx.font = "bold 9px 'Chakra Petch', sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText('DIRECTOR SHIBA', x + w * 0.5, y + h - 13);
  ctx.fillStyle = borderCol;
  ctx.font = "bold 7.5px 'Share Tech Mono', monospace";
  ctx.fillText(subLabel, x + w * 0.5, y + h - 4);
  ctx.restore();
}

/**
 * High-Detail Story Relic Illustration Renderer used across Ending Epilogues
 * (`Brass Family Locket`, `Whistleblower Drive`, `Sterling's Ledger`, `Master Cryo Catalyst`).
 */
export function drawStoryRelicIllustration(
  ctx: CanvasRenderingContext2D,
  relic:
    | 'brass_family_locket'
    | 'aegis_whistleblower_drive'
    | 'necrogenesis_master_ledger'
    | 'master_cryo_catalyst',
  cx: number,
  cy: number,
  size = 28,
  active = true,
  timeSec = 0,
): void {
  const s = size / 28;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.globalAlpha = active ? 1 : 0.3;

  if (relic === 'brass_family_locket') {
    const glint = 0.7 + 0.3 * Math.sin(timeSec * 5.5);
    if (active) {
      ctx.fillStyle = `rgba(250, 204, 21, ${(0.24 * glint).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, 1, 13, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -11, 2.8, 0, Math.PI * 2);
    ctx.stroke();

    const brassGrad = ctx.createRadialGradient(-3, -2, 2, 0, 1, 11);
    brassGrad.addColorStop(0, '#FEF08A');
    brassGrad.addColorStop(0.55, '#D97706');
    brassGrad.addColorStop(1, '#422006');
    ctx.fillStyle = brassGrad;
    ctx.beginPath();
    ctx.ellipse(0, 1, 9.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Engraved family heart emblem
    ctx.fillStyle = '#FEF9C3';
    ctx.beginPath();
    ctx.moveTo(0, 5.5);
    ctx.bezierCurveTo(-5, 2, -5, -3, -2, -3.5);
    ctx.bezierCurveTo(-0.5, -3.8, 0, -2, 0, -2);
    ctx.bezierCurveTo(0, -2, 0.5, -3.8, 2, -3.5);
    ctx.bezierCurveTo(5, -3, 5, 2, 0, 5.5);
    ctx.fill();
  } else if (relic === 'aegis_whistleblower_drive') {
    if (active) {
      ctx.fillStyle = 'rgba(46, 196, 182, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 3, 14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-5, -12, 10, 6);
    ctx.strokeRect(-5, -12, 10, 6);

    ctx.fillStyle = '#07141E';
    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.roundRect(-8.5, -6, 17, 18, 2.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2EC4B6';
    ctx.beginPath();
    ctx.arc(0, 2, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF3B0';
    ctx.fillRect(-5, 8, 10, 2);
  } else if (relic === 'necrogenesis_master_ledger') {
    if (active) {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#141826';
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.roundRect(-9.5, -11, 19, 22, 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-5.5, -11);
    ctx.lineTo(-5.5, 11);
    ctx.stroke();

    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(2, -1, 4.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#FF2442';
    ctx.beginPath();
    ctx.arc(2, -1, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF3B0';
    ctx.fillRect(-3, 6, 10, 2);
  } else {
    // Master Cryo Catalyst vial
    if (active) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
      ctx.beginPath();
      ctx.arc(0, 1, 14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#082F49';
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.roundRect(-6.5, -9, 13, 20, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(-4.5, -12, 9, 3);
    ctx.fillStyle = '#0EA5E9';
    ctx.beginPath();
    ctx.roundRect(-4.5, -3, 9, 12, 2);
    ctx.fill();
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.arc(0, 3, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

