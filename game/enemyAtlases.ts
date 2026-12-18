import bossApexWardenAtlasJson from '../assets/images/boss_apex_warden_atlas.json';
import bossGoliathAtlasJson from '../assets/images/boss_goliath_atlas.json';
import bossHydraAtlasJson from '../assets/images/boss_hydra_atlas.json';
import enemyAcidSpitterAtlasJson from '../assets/images/enemy_acid_spitter_atlas.json';
import enemyArmoredRiotHuskAtlasJson from '../assets/images/enemy_armored_riot_husk_atlas.json';
import enemyBioWardenAtlasJson from '../assets/images/enemy_bio_warden_atlas.json';
import enemyBlindCrawlerAtlasJson from '../assets/images/enemy_blind_crawler_atlas.json';
import enemyHuskAtlasJson from '../assets/images/enemy_husk_atlas.json';
import type {ActionState, AssetsMap} from '../SpriteRenderer';
import {clamp} from '../utils/helper';

export type BatchAEnemyId =
  | 'husk'
  | 'blind_crawler'
  | 'acid_spitter'
  | 'armored_riot_husk'
  | 'bio_warden'
  | 'boss_goliath'
  | 'boss_hydra'
  | 'boss_apex_warden';

interface EnemyAtlasFrameRect {
  x: number;
  y: number;
  w: number;
  h: number;
  footPivotX: number;
  footPivotY: number;
}

interface EnemyAtlasManifest {
  id: string;
  frameCount: number;
  frames: Record<string, EnemyAtlasFrameRect>;
}

const ENEMY_MANIFESTS: Record<BatchAEnemyId, EnemyAtlasManifest> = {
  husk: enemyHuskAtlasJson as EnemyAtlasManifest,
  blind_crawler: enemyBlindCrawlerAtlasJson as EnemyAtlasManifest,
  acid_spitter: enemyAcidSpitterAtlasJson as EnemyAtlasManifest,
  armored_riot_husk: enemyArmoredRiotHuskAtlasJson as EnemyAtlasManifest,
  bio_warden: enemyBioWardenAtlasJson as EnemyAtlasManifest,
  boss_goliath: bossGoliathAtlasJson as EnemyAtlasManifest,
  boss_hydra: bossHydraAtlasJson as EnemyAtlasManifest,
  boss_apex_warden: bossApexWardenAtlasJson as EnemyAtlasManifest,
};

export const ENEMY_ATLAS_ASSET_KEYS: Record<BatchAEnemyId, string> = {
  husk: 'enemy_husk_atlas',
  blind_crawler: 'enemy_blind_crawler_atlas',
  acid_spitter: 'enemy_acid_spitter_atlas',
  armored_riot_husk: 'enemy_armored_riot_husk_atlas',
  bio_warden: 'enemy_bio_warden_atlas',
  boss_goliath: 'boss_goliath_atlas',
  boss_hydra: 'boss_hydra_atlas',
  boss_apex_warden: 'boss_apex_warden_atlas',
};

export function isBatchAEnemyId(sheetId: string): sheetId is BatchAEnemyId {
  return sheetId in ENEMY_ATLAS_ASSET_KEYS;
}

export function isBatchAEnemyAtlasReady(
  sheetId: string,
  assets?: AssetsMap,
): boolean {
  if (!isBatchAEnemyId(sheetId) || !assets) return false;
  const img = assets[ENEMY_ATLAS_ASSET_KEYS[sheetId]];
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

function resolveEnemyDir3(
  facingAngle: number | undefined,
  facingRight: boolean,
): {dir3: 'S' | 'E' | 'N'; flipX: boolean} {
  if (typeof facingAngle !== 'number' || !Number.isFinite(facingAngle)) {
    return {dir3: 'E', flipX: !facingRight};
  }
  const deg = ((((facingAngle * 180) / Math.PI) % 360) + 360) % 360;
  if (deg >= 45 && deg <= 135) {
    return {dir3: 'S', flipX: false};
  }
  if (deg >= 225 && deg <= 315) {
    return {dir3: 'N', flipX: false};
  }
  const isWest = deg > 135 && deg < 225;
  return {dir3: 'E', flipX: isWest};
}

function resolveBossFrameKey(
  sheetId: 'boss_goliath' | 'boss_hydra' | 'boss_apex_warden',
  action: ActionState,
  enemyState: string,
  animTimer: number,
  timeSec: number,
  dir3: 'S' | 'E' | 'N',
): string {
  const isSouth = dir3 === 'S';
  if (sheetId === 'boss_goliath') {
    if (action === 'DEATH' || enemyState === 'DEAD') {
      if (animTimer >= 0.28) return isSouth ? 'DEATH_S_1' : 'DEATH_1';
      return 'DEATH_0';
    }
    if (enemyState === 'STUNNED') {
      return isSouth ? 'STUNNED_S_0' : `STUNNED_${Math.floor(timeSec * 3) % 2}`;
    }
    if (action === 'HURT' || enemyState === 'HURT') {
      return `HURT_${Math.floor(animTimer * 6) % 2}`;
    }
    if (enemyState === 'CHARGE_TELEGRAPH') {
      return isSouth
        ? 'CHARGE_TELEGRAPH_S_0'
        : `CHARGE_TELEGRAPH_${Math.floor(animTimer * 6) % 2}`;
    }
    if (enemyState === 'CHARGE') {
      return `CHARGE_${Math.floor(animTimer * 9) % 2}`;
    }
    if (enemyState === 'SLAM_TELEGRAPH') {
      return isSouth ? 'SLAM_TELEGRAPH_S_0' : 'SLAM_TELEGRAPH_0';
    }
    if (action === 'ATTACK' || enemyState === 'SLAM') {
      return 'SLAM_0';
    }
    if (
      action === 'WALK' ||
      action === 'RUN' ||
      enemyState === 'PURSUIT'
    ) {
      return isSouth
        ? 'PURSUIT_S_0'
        : `PURSUIT_${Math.floor(animTimer * 7) % 4}`;
    }
    return isSouth ? 'DORMANT_S_0' : `DORMANT_${Math.floor(timeSec * 2) % 2}`;
  }

  if (sheetId === 'boss_hydra') {
    if (action === 'DEATH' || enemyState === 'DEAD') {
      const idx = Math.min(3, Math.floor(animTimer / 0.18));
      return `DEATH_${idx}`;
    }
    if (action === 'HURT' || enemyState === 'HURT') {
      return `HURT_${Math.floor(animTimer * 6) % 2}`;
    }
    if (enemyState === 'VINE_TELEGRAPH') {
      return `VINE_TELEGRAPH_${Math.floor(animTimer * 6) % 2}`;
    }
    if (enemyState === 'VINE_SWEEP' || action === 'ATTACK') {
      return `VINE_SWEEP_${Math.floor(animTimer * 8) % 3}`;
    }
    if (enemyState === 'SPIT') {
      return `SPIT_${Math.floor(animTimer * 8) % 3}`;
    }
    return `IDLE_LASH_${Math.floor(timeSec * 4) % 4}`;
  }

  // boss_apex_warden
  if (
    action === 'DEATH' ||
    enemyState === 'DEAD' ||
    enemyState === 'OBLITERATED'
  ) {
    if (animTimer >= 0.28 || enemyState === 'OBLITERATED') {
      return isSouth ? 'DEATH_S_1' : 'OBLITERATED_0';
    }
    return 'DEATH_0';
  }
  if (enemyState === 'STUNNED') {
    return isSouth ? 'STUNNED_S_0' : `STUNNED_${Math.floor(timeSec * 3) % 2}`;
  }
  if (action === 'HURT' || enemyState === 'HURT') {
    return `HURT_${Math.floor(animTimer * 6) % 2}`;
  }
  if (enemyState === 'INTRO_SHED') {
    return `INTRO_SHED_${Math.floor(animTimer * 4) % 2}`;
  }
  if (enemyState === 'CLAW_TELEGRAPH') {
    return isSouth
      ? 'CLAW_TELEGRAPH_S_0'
      : `CLAW_TELEGRAPH_${Math.floor(animTimer * 6) % 2}`;
  }
  if (enemyState === 'CLAW_SLASH' || action === 'ATTACK') {
    return isSouth
      ? 'CLAW_SLASH_S_0'
      : `CLAW_SLASH_${Math.floor(animTimer * 8) % 2}`;
  }
  if (enemyState === 'LEAP_TELEGRAPH') {
    return isSouth ? 'LEAP_TELEGRAPH_S_0' : 'LEAP_TELEGRAPH_0';
  }
  if (enemyState === 'LEAP') {
    return 'LEAP_0';
  }
  return isSouth ? 'PURSUIT_S_0' : `PURSUIT_${Math.floor(animTimer * 7) % 4}`;
}

export function drawBatchAEnemyAtlasFrame(
  ctx: CanvasRenderingContext2D,
  opts: {
    sheetId: BatchAEnemyId;
    action: ActionState;
    enemyState?: string;
    animTimer: number;
    timeSec: number;
    facingAngle?: number;
    facingRight: boolean;
    wx: number;
    wy: number;
    drawSize: number;
    scaleX: number;
    scaleY: number;
    alpha: number;
    assets?: AssetsMap;
  },
): boolean {
  const manifest = ENEMY_MANIFESTS[opts.sheetId];
  const img = opts.assets?.[ENEMY_ATLAS_ASSET_KEYS[opts.sheetId]];
  if (!manifest || !img || !img.complete || img.naturalWidth <= 0) {
    return false;
  }

  const {dir3, flipX} = resolveEnemyDir3(opts.facingAngle, opts.facingRight);
  const st = opts.enemyState ?? '';
  const isBoss =
    opts.sheetId === 'boss_goliath' ||
    opts.sheetId === 'boss_hydra' ||
    opts.sheetId === 'boss_apex_warden';

  let frameKey = `IDLE_${dir3}_0`;

  if (isBoss) {
    frameKey = resolveBossFrameKey(
      opts.sheetId as 'boss_goliath' | 'boss_hydra' | 'boss_apex_warden',
      opts.action,
      st,
      opts.animTimer,
      opts.timeSec,
      dir3,
    );
  } else if (opts.action === 'DEATH' || st === 'DEAD') {
    const dIdx = opts.animTimer >= 0.28 ? 1 : 0;
    frameKey = `DEATH_${dir3}_${dIdx}`;
  } else if (opts.action === 'HURT' || st === 'STAGGER') {
    if (opts.sheetId === 'bio_warden' && st === 'STAGGER') {
      frameKey = `DOWNED_KNEE_${dir3}_0`;
    } else {
      frameKey = `HURT_${dir3}_0`;
    }
  } else if (
    opts.action === 'ATTACK' ||
    st === 'WINDUP' ||
    st === 'LUNGE' ||
    st === 'SPIT_WINDUP'
  ) {
    if (st === 'WINDUP' || st === 'SPIT_WINDUP') {
      frameKey = `WINDUP_${dir3}_0`;
    } else {
      const aIdx = Math.floor(opts.animTimer * 8) % 2;
      frameKey = `ATTACK_${dir3}_${aIdx}`;
    }
  } else if (
    opts.action === 'WALK' ||
    opts.action === 'RUN' ||
    opts.action === 'HUMAN_CRAWL'
  ) {
    const moveCount = opts.sheetId === 'bio_warden' ? 5 : 4;
    const speed = opts.action === 'RUN' ? 10 : 7;
    const mIdx = Math.floor(opts.animTimer * speed) % moveCount;
    frameKey = `MOVE_${dir3}_${mIdx}`;
  } else {
    const iIdx = Math.floor(opts.timeSec * 2.2) % 2;
    frameKey = `IDLE_${dir3}_${iIdx}`;
  }

  const fallbackKey =
    opts.sheetId === 'boss_goliath'
      ? 'DORMANT_0'
      : opts.sheetId === 'boss_hydra'
        ? 'IDLE_LASH_0'
        : opts.sheetId === 'boss_apex_warden'
          ? 'PURSUIT_0'
          : `IDLE_${dir3}_0`;
  const rect = manifest.frames[frameKey] ?? manifest.frames[fallbackKey];
  if (!rect) return false;

  if (typeof window !== 'undefined') {
    const w = window as unknown as {
      __NEURO_LAST_ENEMY_FRAMES__?: Record<string, string>;
    };
    if (!w.__NEURO_LAST_ENEMY_FRAMES__) w.__NEURO_LAST_ENEMY_FRAMES__ = {};
    w.__NEURO_LAST_ENEMY_FRAMES__[opts.sheetId] = frameKey;
  }

  const normDenom =
    opts.sheetId === 'boss_hydra'
      ? 156
      : opts.sheetId === 'boss_goliath' || opts.sheetId === 'boss_apex_warden'
        ? 148
        : 116;
  const baseNormScale = opts.drawSize / normDenom;
  // Hydra sprites face right in IDLE_LASH; flipX only when facingRight is false on E-profile bosses
  const effectiveFlipX =
    opts.sheetId === 'boss_hydra' ? !opts.facingRight : flipX;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = clamp(opts.alpha, 0, 1);
  ctx.translate(opts.wx, opts.wy);
  ctx.scale(
    (effectiveFlipX ? -1 : 1) * opts.scaleX * baseNormScale,
    opts.scaleY * baseNormScale,
  );
  ctx.drawImage(
    img,
    rect.x,
    rect.y,
    rect.w,
    rect.h,
    -rect.footPivotX,
    -rect.footPivotY,
    rect.w,
    rect.h,
  );
  ctx.restore();
  return true;
}
