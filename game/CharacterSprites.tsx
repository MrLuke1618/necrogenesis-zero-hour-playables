import React, {useEffect, useRef, useState} from 'react';
import {ASSET_URLS, THEME, getConfig} from '../constants';
import {DESIGN_TOKENS} from '../theme';
import {SpriteAnimationState} from '../SpriteRenderer';
import {drawAsset} from '../utils/helper';
import {
  computeExtrudedOffset,
  drawDirectionalContactShadow,
  drawDirectionalRimHighlight,
} from './engine25d';
import {
  ITEM_REGISTRY,
  canOperativeEquipWeapon,
  getCanonicalMeleeForOperative,
  isFirearmWeapon,
} from './items';
import {OUTFIT_SPECS} from './masterySystem';
import {HudMiniIcon, ProceduralItemIcon} from './ProceduralIcons';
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
import {getBakedOutfitImage} from '../utils/outfitPaletteBaker';
import {
  STANDEE_RENDERERS,
  computeEntityShoulderPos,
  drawExternalCombatWeaponFx,
  drawUprightStandee25D,
  getHolsteredSecondaryWeapon,
  getOperativeShoulderWorldPos,
  getPlayerStandeeTracker,
  getPrimaryBackSlingWeapon,
  getStandeeHandAndBarrelPos,
  getVancePistolOpticsWorldPos,
  renderDanielPortrait,
  renderDanielSprite,
  renderDevArchitectPortrait,
  renderDevCameoSprite,
  renderJulianThorneHumanSprite,
  renderOverlordHaleSprite,
  renderShibaDirectorSprite,
  renderShibaPortrait,
} from './standeeSprites';
import {
  canUseVance8DirPilot,
  computeVancePilotOpticsWorld,
  drawVancePilotWithWeaponSockets,
} from './weaponSockets';
import {
  ElenaPrebakedSheetKey,
  drawElenaPrebakedFrame,
  isElenaPrebakedSheetReady,
  resolveElenaStanceFrame,
  shouldSkipExternalWeaponFxForElena,
  warmElenaPrebakedSheet,
} from './elenaPrebakedSheets';
import {
  VancePrebakedSheetKey,
  drawVancePrebakedFrame,
  getVancePrebakedMuzzleOffset,
  isVancePrebakedSheetReady,
  resolveVanceStanceFrame,
  shouldSkipExternalWeaponFxForVance,
  warmVancePrebakedSheet,
} from './vancePrebakedSheets';

export {
  DEV_CAST_SHOWCASE_ORDER,
  MISSING_CAST_ASSETS,
  drawPixelCharacterPortrait128,
  drawPixelCharacterWorldSprite,
  getCachedCharacterAsset,
  preloadMissingCharacterAssets,
  renderDanielPortrait,
  renderDanielSprite,
  renderDevArchitectPortrait,
  renderDevCameoSprite,
  renderJulianThorneHumanSprite,
  renderOverlordHaleSprite,
  renderShibaDirectorSprite,
  renderShibaPortrait,
  type CharacterCastId,
};
import {LiveAudioWaveformBar} from './radioIntel';
import {
  EquippedWeapon,
  FlashlightOperationalState,
  OperativeAnimationState,
  OperativeId,
  OutfitId,
  WeaponItemId,
} from './types';

// Shared lightweight image cache for UI showcase canvases (Dossier & Loadout modals)
const SHOWCASE_IMG_CACHE: Record<string, HTMLImageElement | null> = {};
const SHOWCASE_ASSET_KEYS: (keyof typeof ASSET_URLS)[] = [
  'vance_8dir_pilot_atlas',
  'elena_8dir_pilot_atlas',
  'vance_survival_atlas',
  'elena_survival_atlas',
  'weapons_atlas',
  'pistol_9mm',
  'revolver_38_icon',
  'combat_knife_icon',
  'arc_stun_baton_icon',
  'riot_shotgun_icon',
  'grenade_launcher_icon',
  'tactical_smg_icon',
  'heavy_magnum_icon',
];

const VANCE_SHOWCASE_PREBAKED_KEYS: readonly VancePrebakedSheetKey[] = [
  'vance_traversal_sheet',
  'vance_knife_sheet',
  'vance_pistol_sheet',
  'vance_heavy_sheet',
];

const ELENA_SHOWCASE_PREBAKED_KEYS: readonly ElenaPrebakedSheetKey[] = [
  'elena_traversal_sheet',
  'elena_baton_sheet',
  'elena_pistol_sheet',
  'elena_heavy_sheet',
];

function ensureShowcaseAssetsLoaded(
  externalAssets?: Record<string, HTMLImageElement | null>,
): Record<string, HTMLImageElement | null> {
  if (externalAssets) {
    for (const key of SHOWCASE_ASSET_KEYS) {
      const ext = externalAssets[key];
      if (ext && ext.complete && ext.naturalWidth > 0) {
        SHOWCASE_IMG_CACHE[key] = ext;
        if (VANCE_SHOWCASE_PREBAKED_KEYS.includes(key as VancePrebakedSheetKey)) {
          warmVancePrebakedSheet(key as VancePrebakedSheetKey, ext);
        } else if (
          ELENA_SHOWCASE_PREBAKED_KEYS.includes(key as ElenaPrebakedSheetKey)
        ) {
          warmElenaPrebakedSheet(key as ElenaPrebakedSheetKey, ext);
        }
      }
    }
  }
  if (typeof window === 'undefined') return SHOWCASE_IMG_CACHE;
  for (const key of SHOWCASE_ASSET_KEYS) {
    const existing = SHOWCASE_IMG_CACHE[key];
    if (existing && existing.complete && existing.naturalWidth > 0) continue;
    if (!(key in SHOWCASE_IMG_CACHE)) {
      SHOWCASE_IMG_CACHE[key] = null;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        SHOWCASE_IMG_CACHE[key] = img;
        if (VANCE_SHOWCASE_PREBAKED_KEYS.includes(key as VancePrebakedSheetKey)) {
          warmVancePrebakedSheet(key as VancePrebakedSheetKey, img);
        } else if (
          ELENA_SHOWCASE_PREBAKED_KEYS.includes(key as ElenaPrebakedSheetKey)
        ) {
          warmElenaPrebakedSheet(key as ElenaPrebakedSheetKey, img);
        }
      };
      img.src = ASSET_URLS[key];
    }
  }
  return SHOWCASE_IMG_CACHE;
}

export type OperativeHealthTier = 'FINE' | 'CAUTION' | 'DANGER';

export function getOperativeHealthTier(
  hp: number,
  maxHp: number,
): OperativeHealthTier {
  const ratio = maxHp > 0 ? Math.max(0, Math.min(1, hp / maxHp)) : 1;
  if (hp <= 0 || ratio < 0.305) return 'DANGER';
  if (ratio < 0.655) return 'CAUTION';
  return 'FINE';
}

export {getOperativeShoulderWorldPos, getVancePistolOpticsWorldPos};

export const DOSSIER_FOOT_MARGIN_PX = 18;
export const DOSSIER_SPRITE_HEIGHT_RATIO = 0.84;

/**
 * Computes Marcus Vance's screen-space pistol barrel optics emitter origin inside
 * centered dossier / extraction / vault preview stages using `OperativeLoadoutFigure`'s
 * exact drawing math (`footY = Math.round(figureH - DOSSIER_FOOT_MARGIN_PX)`,
 * `sprSize = Math.round(figureH * DOSSIER_SPRITE_HEIGHT_RATIO)`,
 * `facingRight = true`, `isStationaryIdle = true`) so the volumetric cone, laser, and glint
 * breathe smoothly in lockstep with his idle pistol stance.
 */
export function getDossierVancePistolScreenOffset(
  figureW: number,
  figureH: number,
  stageW: number,
  stageH: number,
  equippedWeapon: EquippedWeapon = 'pistol_9mm',
  timeSec = 0,
): {x: number; y: number} {
  void figureW;
  const footY = Math.round(figureH - DOSSIER_FOOT_MARGIN_PX);
  const sprSize = Math.round(figureH * DOSSIER_SPRITE_HEIGHT_RATIO);
  const stageBottomOffsetFromFoot = (stageH - figureH) * 0.5 + footY;
  const showcaseAssets = ensureShowcaseAssetsLoaded();
  const safeWeapon: EquippedWeapon =
    equippedWeapon === 'unarmed' ? 'pistol_9mm' : equippedWeapon;
  const rawSel = resolveVanceStanceFrame(
    {
      hp: 100,
      equippedWeapon: safeWeapon,
      isMoving: false,
      moveSpeedRatio: 0,
      animTime: timeSec,
    },
    showcaseAssets,
  );
  const sel = rawSel.isStationaryIdle
    ? rawSel
    : {...rawSel, isStationaryIdle: true};
  const muzzleOffset = getVancePrebakedMuzzleOffset(sel, {
    drawSize: sprSize,
    facingRight: true,
    timeSec,
    recoilKickPx: 0,
    aimAngle: 0,
  });
  return {
    x: stageW * 0.5 + muzzleOffset.dx,
    y: stageBottomOffsetFromFoot + muzzleOffset.dy,
  };
}

/**
 * Computes the screen-space optics emitter origin inside centered dossier / vault
 * preview stages from `OperativeLoadoutFigure`'s exact drawing math
 * (`footY = Math.round(figureH - DOSSIER_FOOT_MARGIN_PX)`,
 * `sprSize = Math.round(figureH * DOSSIER_SPRITE_HEIGHT_RATIO)`).
 * - Marcus Vance (`'vance'`): anchored cleanly onto his right-facing vest shoulder pauldron.
 * - Dr. Elena Rostova (`'elena'`): preserves her existing centered preview beam origin untouched.
 */
export function getDossierShoulderScreenOffset(
  figureW: number,
  figureH: number,
  stageW: number,
  stageH: number,
  operativeId: OperativeId,
): {x: number; y: number} {
  void figureW;
  if (operativeId === 'vance') {
    const footY = Math.round(figureH - DOSSIER_FOOT_MARGIN_PX);
    const sprSize = Math.round(figureH * DOSSIER_SPRITE_HEIGHT_RATIO);
    const stageBottomOffsetFromFoot = (stageH - figureH) * 0.5 + footY;
    return {
      x: stageW * 0.5 + sprSize * 0.072,
      y: stageBottomOffsetFromFoot - sprSize * 0.525,
    };
  }
  return {
    x: stageW * 0.5 + 12,
    y: stageH * 0.54 - 4,
  };
}

/**
 * Computes the screen-space handheld lighter flame anchor inside centered dossier / vault
 * preview stages from `OperativeLoadoutFigure`'s exact drawing metrics
 * (`footY = Math.round(figureH - DOSSIER_FOOT_MARGIN_PX)`,
 * `sprSize = Math.round(figureH * DOSSIER_SPRITE_HEIGHT_RATIO)`):
 * - Dr. Elena Rostova (`'elena'`): aligned directly to her forward lead-hand lighter pixel
 *   at mid-torso height (`stageW * 0.5 + sprSize * 0.165`, `stageBottomOffsetFromFoot - sprSize * 0.355`).
 * - Marcus Vance (`'vance'`): delegates to `getDossierShoulderScreenOffset(...)`.
 */
export function getDossierLighterScreenOffset(
  figureW: number,
  figureH: number,
  stageW: number,
  stageH: number,
  operativeId: OperativeId,
): {x: number; y: number} {
  if (operativeId === 'elena') {
    const footY = Math.round(figureH - DOSSIER_FOOT_MARGIN_PX);
    const sprSize = Math.round(figureH * DOSSIER_SPRITE_HEIGHT_RATIO);
    const stageBottomOffsetFromFoot = (stageH - figureH) * 0.5 + footY;
    return {
      x: stageW * 0.5 + sprSize * 0.165,
      y: stageBottomOffsetFromFoot - sprSize * 0.355,
    };
  }
  return getDossierShoulderScreenOffset(
    figureW,
    figureH,
    stageW,
    stageH,
    operativeId,
  );
}

/**
 * Computes the exact world-space chest-height barrel / melee tip forward along `aimAngle`
 * from `shoulderPos` so laser lines, raycasts, tracers, casings, and muzzle flashes align!
 */
export function getVanceBarrelWorldPos(
  playerX: number,
  playerY: number,
  playerAngle: number,
  equippedWeapon: EquippedWeapon = 'pistol_9mm',
  recoilKick = 0,
  walkBob = 0,
  moveSpeedRatio = 0,
): {x: number; y: number; shoulderX: number; shoulderY: number} {
  if (canUseVance8DirPilot({operativeId: 'vance', equippedWeapon})) {
    const opt = computeVancePilotOpticsWorld(playerX, playerY, playerAngle, {
      drawSize: 84,
      moveSpeedRatio,
      recoilTimer: recoilKick > 0 ? 0.05 : 0,
    });
    return {
      x: opt.muzzleWorldX,
      y: opt.muzzleWorldY,
      shoulderX: opt.shoulderX,
      shoulderY: opt.shoulderY,
    };
  }
  const sock = getStandeeHandAndBarrelPos(
    playerX,
    playerY,
    playerAngle,
    equippedWeapon,
    recoilKick,
    walkBob,
    moveSpeedRatio,
  );
  return {
    x: sock.barrelX,
    y: sock.barrelY,
    shoulderX: sock.shoulderX,
    shoulderY: sock.shoulderY,
  };
}

/**
 * Live 60 FPS Top-Down Gameplay Sprite Renderer for BOTH Agent Vance (Kevlar Vest/Headset)
 * and Dr. Elena Rostova (White/Slate Hazmat Lab Coat, Teal Bio-Harness & Bio-Scanner).
 *
 * Connected Kinematic Anatomy Guarantee:
 * - Hip/thigh bridge connects the central pelvis directly to both boots.
 * - Stride & Critical-health limp offsets are tightly clamped beneath the torso/lab-coat hem
 *   so boots/feet NEVER detach or float outside the operative's body silhouette.
 */
export function drawTopDownVanceEnhanced(
  ctx: CanvasRenderingContext2D,
  opts: {
    operativeId: OperativeId;
    outfitId?: OutfitId;
    isSprinting?: boolean;
    playerAction?: OperativeAnimationState;
    x: number;
    y: number;
    angle: number;
    walkBob: number;
    moveSpeedRatio: number;
    hpRatio?: number;
    recoilTimer: number;
    drawTimer: number;
    flashlightOn: boolean;
    flashlightState?: FlashlightOperationalState;
    equippedWeapon: EquippedWeapon;
    holsteredSecondary?: WeaponItemId | null;
    backSlingWeaponId?: WeaponItemId | null;
    kickbackOffsetX?: number;
    kickbackOffsetY?: number;
    isFocusing: boolean;
    focusAmount: number;
    muzzleFlashTimer: number;
    knifeSlashTimer: number;
    knifeSlashDurationSec?: number;
    meleeCommittedFacingRight?: boolean | null;
    reloadTimer: number;
    infected: boolean;
    timeSec: number;
    vanceImg: HTMLImageElement | null | undefined;
    assets?: Record<string, HTMLImageElement | null>;
    inBeam?: boolean;
    bioScannerActive?: boolean;
    damageFlashTimer?: number;
    isStealthActive?: boolean;
    isDying?: boolean;
    dyingTimer?: number;
    deathElapsedSec?: number;
    vpX?: number;
    vpY?: number;
    lightOriginX?: number;
    lightOriginY?: number;
    rimColor?: string;
  },
): void {
  const {
    operativeId,
    outfitId = 'standard_issue',
    isSprinting = false,
    playerAction,
    x,
    y,
    angle,
    walkBob,
    moveSpeedRatio,
    hpRatio = 1,
    recoilTimer,
    drawTimer,
    flashlightOn,
    flashlightState = flashlightOn ? 'HIGH_OUTPUT' : 'OFF',
    equippedWeapon: rawEquippedWeapon,
    holsteredSecondary: rawHolsteredSecondary = null,
    backSlingWeaponId = null,
    kickbackOffsetX = 0,
    kickbackOffsetY = 0,
    isFocusing,
    focusAmount,
    muzzleFlashTimer,
    knifeSlashTimer,
    knifeSlashDurationSec,
    meleeCommittedFacingRight = null,
    reloadTimer,
    infected,
    timeSec,
    vanceImg,
    assets,
    inBeam = true,
    bioScannerActive = false,
    damageFlashTimer = 0,
    isStealthActive = false,
    isDying = false,
    dyingTimer,
    deathElapsedSec,
    vpX = x,
    vpY = y + 32,
    lightOriginX = x + Math.cos(angle) * 48,
    lightOriginY = y + Math.sin(angle) * 48,
    rimColor = '#FFF3B0',
  } = opts;

  const equippedWeapon: EquippedWeapon =
    rawEquippedWeapon !== 'unarmed' &&
    !canOperativeEquipWeapon(operativeId, rawEquippedWeapon)
      ? getCanonicalMeleeForOperative(operativeId)
      : rawEquippedWeapon;
  const holsteredSecondary =
    rawHolsteredSecondary &&
    canOperativeEquipWeapon(operativeId, rawHolsteredSecondary)
      ? rawHolsteredSecondary
      : null;

  // 1. PRIMARY 2.5D UPRIGHT STANDEE SPRITE SHEET RENDERER + CHEST-PIVOTED 360° WEAPON RIG
  if (assets) {
    const sheetId = operativeId === 'elena' ? 'elena' : 'vance';
    const tracker = getPlayerStandeeTracker(operativeId);
    if (
      meleeCommittedFacingRight !== null &&
      meleeCommittedFacingRight !== undefined &&
      knifeSlashTimer > 0
    ) {
      tracker.facingRight = meleeCommittedFacingRight;
    } else {
      const normAim = Math.atan2(Math.sin(angle), Math.cos(angle));
      tracker.facingRight = Math.abs(normAim) <= Math.PI / 2;
    }

    void holsteredSecondary;
    void backSlingWeaponId;
    void flashlightState;

    const outfitRim =
      outfitId !== 'standard_issue'
        ? OUTFIT_SPECS[outfitId][sheetId].rimHex
        : operativeId === 'elena'
          ? '#67E8F9'
          : rimColor;

    const meleeAttackKind =
      knifeSlashTimer > 0
        ? equippedWeapon === 'stun_baton' ||
          equippedWeapon === 'overcharged_baton'
          ? ('baton' as const)
          : equippedWeapon === 'unarmed'
            ? ('unarmed' as const)
            : ('knife' as const)
        : null;
    const operativeDrawSize = operativeId === 'elena' ? 81 : 84;
    const dyingActive = Boolean(isDying || hpRatio <= 0);
    const resolvedDeathElapsed =
      deathElapsedSec ?? (dyingActive ? (dyingTimer ?? 0) : undefined);
    const vanceFireRecoil = dyingActive
      ? 0
      : Math.max(recoilTimer, muzzleFlashTimer);

    const drewStandee = drawUprightStandee25D(ctx, {
      sheetId,
      tracker,
      wx: x,
      wy: y,
      drawSize: operativeDrawSize,
      footAnchorRatio: 0.91,
      shadowRx: 19.5,
      shadowRy: 14,
      shadowAlpha: dyingActive ? 0.32 : 0.45,
      lightOriginX,
      lightOriginY,
      rimColor: outfitRim,
      rimRadius: 18,
      inBeam: !dyingActive && (flashlightOn || inBeam),
      hitFlash: damageFlashTimer > 0.05,
      offsetX: kickbackOffsetX,
      offsetY: kickbackOffsetY,
      outfitId,
      isStealthActive: dyingActive ? false : isStealthActive,
      isSprinting: dyingActive ? false : Boolean(isSprinting),
      playerAction: dyingActive ? 'DEATH' : playerAction,
      isReloading: dyingActive ? false : reloadTimer > 0,
      fireRecoilTimer: vanceFireRecoil,
      muzzleFlashTimer: dyingActive ? 0 : muzzleFlashTimer,
      meleeAttackKind: dyingActive ? null : meleeAttackKind,
      knifeSlashTimer: dyingActive ? 0 : knifeSlashTimer,
      knifeSlashDurationSec,
      equippedWeapon: dyingActive ? 'unarmed' : equippedWeapon,
      aimAngle: angle,
      moveSpeedRatio: dyingActive ? 0 : moveSpeedRatio,
      hp: dyingActive ? 0 : Math.max(0, hpRatio * 100),
      isDying: dyingActive,
      dyingTimer,
      deathElapsedSec: resolvedDeathElapsed,
      hurtTimer: damageFlashTimer,
      animTime: dyingActive && resolvedDeathElapsed !== undefined ? resolvedDeathElapsed : timeSec,
      timeSec,
      bioScannerActive,
      flashlightOn,
      assets,
    });

    if (drewStandee) {
      if (dyingActive) {
        return;
      }
      const stanceProbe = {
        hp: Math.max(0, hpRatio * 100),
        isDying: false,
        dyingTimer,
        hurtTimer: damageFlashTimer,
        damageFlashTimer,
        isStealthActive,
        isSprinting: Boolean(isSprinting),
        playerAction,
        isReloading: reloadTimer > 0,
        fireRecoilTimer: vanceFireRecoil,
        muzzleFlashTimer,
        meleeAttackKind,
        knifeSlashTimer,
        knifeSlashDurationSec,
        moveSpeedRatio,
        equippedWeapon,
        animTime: timeSec,
      };
      const skipMeleeArcFx =
        canUseVance8DirPilot({
          operativeId,
          equippedWeapon,
          isDying: dyingActive,
          hp: dyingActive ? 0 : Math.max(0, hpRatio * 100),
          isStealthActive,
          isReloading: reloadTimer > 0,
          hurtTimer: damageFlashTimer,
          knifeSlashTimer,
          playerAction,
          assets,
        }) ||
        (operativeId === 'vance' &&
          shouldSkipExternalWeaponFxForVance(stanceProbe, assets)) ||
        (operativeId === 'elena' &&
          shouldSkipExternalWeaponFxForElena(stanceProbe, assets));
      const skipMuzzleSpriteOverlay = skipMeleeArcFx;
      if (
        !skipMeleeArcFx &&
        !skipMuzzleSpriteOverlay &&
        (muzzleFlashTimer > 0 || knifeSlashTimer > 0)
      ) {
        drawExternalCombatWeaponFx(ctx, {
          operativeId,
          drawSize: operativeDrawSize,
          playerX: x + kickbackOffsetX,
          playerY: y + kickbackOffsetY,
          aimAngle: angle,
          equippedWeapon,
          recoilTimer,
          muzzleFlashTimer,
          knifeSlashTimer,
          knifeSlashDurationSec,
          walkBob,
          moveSpeedRatio,
        });
      }
      return;
    }
  }

  const isElena = operativeId === 'elena';
  const isCaution = hpRatio >= 0.305 && hpRatio < 0.655;
  const isDanger = hpRatio < 0.305;
  const vanceW = getConfig('assetAgentVanceWidth');
  const vanceH = getConfig('assetAgentVanceHeight');

  const strideAmp = Math.min(1.05, Math.max(0, moveSpeedRatio));
  const limpHitch =
    isDanger && strideAmp > 0.05
      ? Math.sin(walkBob) * 0.085
      : isCaution && strideAmp > 0.05
        ? Math.sin(walkBob) * 0.045
        : 0;
  const sway =
    Math.sin(walkBob) * 0.032 * Math.max(0.18, strideAmp) + limpHitch;
  const recoilKick = recoilTimer > 0 ? Math.min(5.5, recoilTimer * 36) : 0;
  const drawPull = drawTimer > 0 ? (drawTimer / 0.24) * 6 : 0;

  // LAYER 1: Grounded Directional Contact Shadow (world-aligned away from active light)
  drawDirectionalContactShadow(
    ctx,
    x,
    y,
    19.5,
    15.5,
    lightOriginX,
    lightOriginY,
    0.78,
  );

  // Subtle 2.5D upper-body parallax lift (clamped tightly to <= 3.2px so pelvis/boots stay 100% connected!)
  const raw25 = computeExtrudedOffset(x, y, vpX, vpY, 0.14);
  const stackDx = Math.max(-3.0, Math.min(3.0, raw25.dx));
  const stackDy = Math.max(-3.2, Math.min(2.4, raw25.dy));

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + sway);

  // LAYER 2a: Crisp 1.5px Pitch-Dark (#05070A) Silhouette Separation Backing
  ctx.fillStyle = 'rgba(5, 7, 10, 0.76)';
  ctx.strokeStyle = '#05070A';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-1.2, 0, 16.5, 15.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // --- CONNECTED PELVIS -> THIGHS -> BOOTS KINEMATIC STRIDE (Tightly tucked under hem) ---
  const maxStep = isDanger ? 4.6 : isCaution ? 5.4 : 6.2;
  const rawSin = Math.sin(walkBob);
  // In Critical/Danger health, right leg favors a shorter dragging limp step while staying connected
  const leftFootX = rawSin * maxStep * strideAmp - 1.5;
  const rightFootX = isDanger
    ? Math.max(-4.2, -rawSin * (maxStep * 0.68) * strideAmp - 2.2)
    : -rawSin * maxStep * strideAmp - 1.5;
  const leftFootY = -7.6;
  const rightFootY = 7.6;

  // Connected upper-leg / trouser bridge from pelvis (-2, ±5.2) to each boot
  ctx.strokeStyle = isElena ? '#1E293B' : '#111824';
  ctx.lineWidth = 5.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, -5.2);
  ctx.lineTo(leftFootX, leftFootY);
  ctx.moveTo(-2, 5.2);
  ctx.lineTo(rightFootX, rightFootY);
  ctx.stroke();

  // Boots anchored directly to the leg endpoints
  ctx.fillStyle = isElena ? '#1E293B' : '#090D14';
  ctx.strokeStyle = isElena ? '#2EC4B6' : '#334155';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.roundRect(leftFootX - 4.4, leftFootY - 2.4, 9.2, 4.8, 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(rightFootX - 4.4, rightFootY - 2.4, 9.2, 4.8, 2);
  ctx.fill();
  ctx.stroke();

  if (!isElena) {
    ctx.save();
    ctx.globalAlpha = 0.58;
    drawAsset(
      ctx,
      vanceImg,
      -vanceW / 2,
      -vanceH / 2,
      vanceW,
      vanceH,
      () => {},
    );
    ctx.restore();
  }

  // Subtle hunched forward spine shift + 2.5D upper-torso offset (rotating back from world to local!)
  const cosA = Math.cos(-(angle + sway));
  const sinA = Math.sin(-(angle + sway));
  const local25X = stackDx * cosA - stackDy * sinA;
  const local25Y = stackDx * sinA + stackDy * cosA;

  ctx.save();
  ctx.translate(
    local25X + (isDanger ? 1.4 : isCaution ? 0.8 : 0),
    local25Y + (isDanger ? 0.6 : isCaution ? 0.3 : 0),
  );

  // --- 1. OPERATIVE TORSO & HIGH-CONTRAST ARMOR / LAB COAT ---
  if (isElena) {
    // Dr. Elena Rostova: High-Contrast Off-White / Ice-Teal Reinforced Lab Coat + Amber Bio-Scanner Chest Emitter!
    const hemSway = Math.sin(walkBob) * 1.4 * strideAmp;
    ctx.fillStyle = '#F1F5F9';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-13.5, -12.6 + hemSway * 0.35);
    ctx.lineTo(8.5, -13.4);
    ctx.quadraticCurveTo(12.4, 0, 8.5, 13.4);
    ctx.lineTo(-13.5, 12.6 + hemSway * 0.35);
    ctx.quadraticCurveTo(-15.8, hemSway * 0.5, -13.5, -12.6 + hemSway * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ice-Teal Reinforced Lab Coat Lapels & Inner Slate Suit
    ctx.fillStyle = '#162536';
    ctx.fillRect(-5.5, -8.2, 11, 16.4);
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-9.5, -10.5);
    ctx.lineTo(6.8, -5.2);
    ctx.moveTo(-9.5, 10.5);
    ctx.lineTo(6.8, 5.2);
    ctx.stroke();

    // Glowing Amber (#F4A261) Bio-Scanner Chest Emitter + Telemetry Halo
    const scanPulse = 0.5 + 0.5 * Math.sin(timeSec * 5.6);
    ctx.fillStyle = '#09141A';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.2;
    ctx.fillRect(-4.5, -13.6, 8, 5.4);
    ctx.strokeRect(-4.5, -13.6, 8, 5.4);
    ctx.fillStyle = isDanger ? THEME.emergencyCrimson : '#F4A261';
    ctx.beginPath();
    ctx.arc(-0.5, -10.9, 1.9 + scanPulse * 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Agent Vance: Crisp Slate-Blue Tactical Armor Plates + Glowing Teal (#2EC4B6) Shoulder-Radio LED!
    ctx.fillStyle = '#2B425E';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-12.2, -13.8, 21.5, 27.6, 6);
    ctx.fill();
    ctx.stroke();

    // Beveled Slate-Blue Ballistic Trauma Plates & Shoulder Pauldrons
    ctx.fillStyle = '#3B597D';
    ctx.strokeStyle = '#93C5FD';
    ctx.lineWidth = 0.9;
    ctx.fillRect(-8.5, -12.2, 14, 5.2);
    ctx.fillRect(-8.5, 7.0, 14, 5.2);
    ctx.strokeRect(-8.5, -12.2, 14, 5.2);
    ctx.strokeRect(-8.5, 7.0, 14, 5.2);

    ctx.fillStyle = '#162436';
    ctx.fillRect(-7.5, -6.5, 12.5, 13);

    // Left Shoulder Radio Unit + Whip Antenna + Glowing Teal (#2EC4B6) LED
    ctx.fillStyle = '#090E16';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.2;
    ctx.fillRect(-9.5, -15, 7.5, 5.2);
    ctx.strokeRect(-9.5, -15, 7.5, 5.2);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-8, -15);
    ctx.lineTo(-15.5, -18.8);
    ctx.stroke();

    const ledCol = infected
      ? THEME.bioHazardAmber
      : isDanger
        ? THEME.emergencyCrimson
        : '#2EC4B6';
    ctx.fillStyle = ledCol;
    ctx.beginPath();
    ctx.arc(-5.6, -12.3, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- 1b. CAUTION SCUFFS / DANGER BLOOD-SPLATTER OVERLAY ON OUTFIT ---
  if (isDanger) {
    ctx.fillStyle = 'rgba(185, 14, 34, 0.8)';
    ctx.beginPath();
    ctx.arc(-4, -5, 4.0, 0, Math.PI * 2);
    ctx.arc(2, 5.5, 3.2, 0, Math.PI * 2);
    ctx.arc(-8.5, 3.8, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (isCaution) {
    ctx.fillStyle = 'rgba(148, 42, 48, 0.42)';
    ctx.beginPath();
    ctx.arc(-5, -4.5, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- 2. OFF-HAND FLASHLIGHT / BIO-SCANNER HOUSING (Connected to left shoulder) ---
  const isGun =
    equippedWeapon === 'pistol_9mm' ||
    equippedWeapon === 'revolver_38' ||
    equippedWeapon === 'smg_compact' ||
    equippedWeapon === 'smg_infinite' ||
    equippedWeapon === 'shotgun_riot' ||
    equippedWeapon === 'grenade_launcher' ||
    equippedWeapon === 'magnum_44' ||
    equippedWeapon === 'cryo_rifle' ||
    equippedWeapon === 'rail_pistol' ||
    equippedWeapon === 'aegis_disruptor';
  ctx.save();
  if (isCaution || isDanger) {
    // Guarded inward rib tuck while staying connected to left shoulder (-4, -11)
    ctx.translate(-2.2, 2.8);
  }
  const leftArmAngle = isGun ? 0.14 : -0.22;
  ctx.rotate(leftArmAngle);
  ctx.fillStyle = isElena ? '#CBD5E1' : '#1E293B';
  ctx.strokeStyle = isElena ? '#64748B' : '#475569';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(0.5, -12.8, 15, 5.5, 2.5);
  ctx.fill();
  ctx.stroke();

  // Emitter bezel
  ctx.fillStyle = '#090D14';
  ctx.fillRect(13, -12.3, 6, 4.5);
  if (isElena) {
    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = 1;
    ctx.strokeRect(12.5, -12.6, 6.5, 5);
  }
  if (flashlightOn && flashlightState !== 'OFF') {
    ctx.fillStyle =
      flashlightState === 'EMERGENCY_RED'
        ? '#FF2442'
        : flashlightState === 'LOW_FLICKER'
          ? '#E09F3E'
          : THEME.coldFlashlightBeam;
    ctx.beginPath();
    ctx.arc(19.2, -10, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // --- 3. MAIN WEAPON ARM & HELD WEAPON WITH RECOIL & MELEE ARCS ---
  const sleeveFill = isElena ? '#E2E8F0' : '#1E293B';
  const sleeveStroke = isElena ? '#64748B' : '#475569';

  if (isGun) {
    const reloadPull = reloadTimer > 0 ? Math.sin(reloadTimer * 12) * 3.5 : 0;
    const totalPull = reloadPull + recoilKick + drawPull;

    ctx.fillStyle = sleeveFill;
    ctx.strokeStyle = sleeveStroke;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(0, 3, Math.max(6.5, 15.5 - totalPull * 0.75), 6, 2.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isElena ? '#0E7490' : '#263346';
    ctx.beginPath();
    ctx.arc(14 - totalPull, 4.5, 3.2, 0, Math.PI * 2);
    ctx.fill();

    const px = 14 - totalPull;
    const py = 2.2;

    if (equippedWeapon === 'shotgun_riot') {
      ctx.fillStyle = '#5C3A24';
      ctx.fillRect(px - 6, py + 0.4, 7, 4.4);
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 1.2;
      ctx.fillRect(px + 1, py - 0.3, 21, 4.0);
      ctx.strokeRect(px + 1, py - 0.3, 21, 4.0);
      // Metallic specular barrel highlight
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(px + 2, py + 0.2, 18.5, 1.1);
      ctx.fillStyle = '#78350F';
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = 0.9;
      ctx.fillRect(px + 8, py + 0.6, 8, 4.2);
      ctx.strokeRect(px + 8, py + 0.6, 8, 4.2);
    } else if (equippedWeapon === 'grenade_launcher') {
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#84CC16';
      ctx.lineWidth = 1.2;
      ctx.fillRect(px - 2, py - 1.2, 9.5, 7.2);
      ctx.strokeRect(px - 2, py - 1.2, 9.5, 7.2);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(px + 7.5, py - 0.2, 11, 5.2);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(px + 8.2, py + 0.3, 9.5, 1.2);
    } else if (equippedWeapon === 'cryo_rifle') {
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1.2;
      ctx.fillRect(px - 2, py - 0.8, 22, 5.2);
      ctx.strokeRect(px - 2, py - 0.8, 22, 5.2);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(px + 2, py + 0.5, 14, 2.2);
    } else if (equippedWeapon === 'magnum_44') {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(px - 2, py + 0.5, 5, 4);
      ctx.fillStyle = '#FFF3B0';
      ctx.fillRect(px + 2.5, py - 0.2, 5.5, 5.2);
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 1.1;
      ctx.fillRect(px + 8, py + 0.3, 12, 3.8);
      ctx.strokeRect(px + 8, py + 0.3, 12, 3.8);
    } else if (equippedWeapon === 'smg_compact') {
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = 1.1;
      ctx.fillRect(px - 2, py - 0.3, 15.5, 5.2);
      ctx.strokeRect(px - 2, py - 0.3, 15.5, 5.2);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(px - 0.5, py + 0.4, 12.5, 1.1);
      ctx.fillStyle = '#0B0F17';
      ctx.fillRect(px + 13.5, py + 0.8, 6.5, 3);
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(px + 5, py + 4.8, 3.2, 4.5);
    } else if (equippedWeapon === 'pistol_9mm') {
      ctx.fillStyle = '#05070A';
      ctx.fillRect(px - 0.5, py - 0.4, 14.5, 5.4);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(px + 1 - recoilKick * 0.35, py + 0.4, 12, 2.8);
      // Sharp metallic specular slide highlight
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(px + 1.5 - recoilKick * 0.35, py + 0.6, 10.5, 1.1);

      ctx.fillStyle = isFocusing ? '#FF2442' : THEME.emergencyCrimson;
      ctx.beginPath();
      ctx.arc(px + 13.2, py + 3.6, isFocusing ? 1.8 : 1.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#5C3A24';
      ctx.fillRect(px - 1, py + 0.8, 4.5, 3.8);
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 1.1;
      ctx.fillRect(px + 2.5, py, 5.4, 5);
      ctx.strokeRect(px + 2.5, py, 5.4, 5);
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(px + 3.2, py + 0.8, 3.6, 3.4);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(px + 7.5, py + 0.9, 6.5, 2.8);
      ctx.fillStyle = isFocusing ? '#67E8F9' : '#D90429';
      ctx.beginPath();
      ctx.arc(px + 13.5, py + 2.4, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    if (muzzleFlashTimer > 0) {
      const tipX =
        (equippedWeapon === 'shotgun_riot'
          ? 34.5
          : equippedWeapon === 'grenade_launcher' ||
              equippedWeapon === 'magnum_44' ||
              equippedWeapon === 'smg_compact'
            ? 32
            : 27.5) -
        recoilKick * 0.5;
      ctx.save();
      const isHeavyFlash =
        equippedWeapon === 'shotgun_riot' || equippedWeapon === 'magnum_44';
      ctx.fillStyle =
        equippedWeapon === 'grenade_launcher'
          ? '#BEF264'
          : isHeavyFlash || equippedWeapon === 'revolver_38'
            ? '#FDE68A'
            : THEME.coldFlashlightBeam;
      ctx.beginPath();
      ctx.moveTo(tipX, 4.5);
      ctx.lineTo(tipX + (isHeavyFlash ? 19 : 13), isHeavyFlash ? -4 : 0);
      ctx.lineTo(tipX + (isHeavyFlash ? 13 : 8.5), 4.5);
      ctx.lineTo(tipX + (isHeavyFlash ? 19 : 13), isHeavyFlash ? 13 : 9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle =
        equippedWeapon === 'grenade_launcher'
          ? 'rgba(132, 204, 22, 0.88)'
          : isHeavyFlash
            ? 'rgba(251, 146, 60, 0.92)'
            : 'rgba(255, 243, 176, 0.85)';
      ctx.beginPath();
      ctx.arc(tipX + 1, 4.5, isHeavyFlash ? 10.5 : 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (
    equippedWeapon === 'combat_knife' ||
    equippedWeapon === 'vibro_blade' ||
    equippedWeapon === 'stun_baton' ||
    equippedWeapon === 'overcharged_baton'
  ) {
    const isBaton =
      equippedWeapon === 'stun_baton' ||
      equippedWeapon === 'overcharged_baton';
    const slashProg = knifeSlashTimer > 0 ? 1 - knifeSlashTimer / 0.18 : 0;
    const swingRot =
      knifeSlashTimer > 0
        ? -0.98 + slashProg * 1.92
        : Math.sin(timeSec * 3.2) * 0.05;

    ctx.save();
    ctx.translate(5.5 - drawPull * 0.5, 7);
    ctx.rotate(swingRot);

    ctx.fillStyle = sleeveFill;
    ctx.strokeStyle = sleeveStroke;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-3, -3, 14, 6, 2.5);
    ctx.fill();
    ctx.stroke();

    if (!isBaton) {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(9, -2.2, 4, 4.4);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(12.5, -4.5, 2, 9);

      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(14.5, -2.6);
      ctx.lineTo(25.5, -1.5);
      ctx.lineTo(29.5, 0.4);
      ctx.lineTo(23.5, 2.8);
      ctx.lineTo(14.5, 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(9, -2.4, 5, 4.8);
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1;
      ctx.fillRect(14, -1.9, 13.5, 3.8);
      ctx.strokeRect(14, -1.9, 13.5, 3.8);

      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(27.5, -1.8);
      ctx.lineTo(31, -2.6);
      ctx.moveTo(27.5, 1.8);
      ctx.lineTo(31, 2.6);
      ctx.stroke();

      ctx.strokeStyle = Math.sin(timeSec * 36) > 0 ? '#2EC4B6' : '#FFF3B0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(30.5, -2.5);
      ctx.lineTo(32.5, Math.sin(timeSec * 45) * 1.5);
      ctx.lineTo(30.5, 2.5);
      ctx.stroke();
    }

    ctx.restore();

    if (knifeSlashTimer > 0) {
      const prog = 1 - knifeSlashTimer / 0.18;
      if (!isBaton) {
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.92)';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(9, 2, 34, -0.95 + prog * 0.45, 0.95);
        ctx.stroke();
      } else {
        ctx.save();
        ctx.strokeStyle = '#2EC4B6';
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.arc(9, 2, 35, -1.0 + prog * 0.35, 1.0);
        ctx.stroke();

        ctx.strokeStyle = '#FFF3B0';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let s = 0; s <= 7; s++) {
          const a = -0.95 + (s / 7) * 1.9;
          const jr = 35 + (s % 2 === 0 ? 1 : -1) * 3.5;
          const jx = 9 + Math.cos(a) * jr;
          const jy = 2 + Math.sin(a) * jr;
          if (s === 0) ctx.moveTo(jx, jy);
          else ctx.lineTo(jx, jy);
        }
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // --- 4. OPERATIVE HEAD, HAIR & HEADGEAR ---
  ctx.fillStyle = infected
    ? '#A9B9AE'
    : isElena
      ? '#DCAA8E'
      : '#C89D7C';
  ctx.beginPath();
  ctx.arc(-1, 0, 8.1, 0, Math.PI * 2);
  ctx.fill();

  if (isElena) {
    ctx.fillStyle = '#6E2C1E';
    ctx.beginPath();
    ctx.ellipse(-2.2, 0, 7.6, 7.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#542015';
    ctx.beginPath();
    ctx.arc(-9.8, 0, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-7.2, -3);
    ctx.lineTo(-7.2, 3);
    ctx.stroke();
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(5.8, -5.2);
    ctx.lineTo(6.6, 5.2);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#141A23';
    ctx.beginPath();
    ctx.ellipse(-2, 0, 7.2, 6.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-1.5, 0, 8.3, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-3.5, -10, 4.5, 2.8);
    ctx.fillRect(-3.5, 7.2, 4.5, 2.8);

    ctx.fillStyle =
      isFocusing && focusAmount >= 0.85
        ? THEME.coldFlashlightBeam
        : THEME.crtTerminalGreen;
    ctx.beginPath();
    ctx.arc(-1.2, 8.6, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp #05070A head separation ring
  ctx.strokeStyle = '#05070A';
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.arc(-1, 0, 8.4, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore(); // End hunched spine shift
  ctx.restore(); // End world entity transform

  // LAYER 2b: Bright Directional Rim-Light Arc facing active light source!
  drawDirectionalRimHighlight(
    ctx,
    x + stackDx * 0.5,
    y + stackDy * 0.5,
    16.2,
    lightOriginX,
    lightOriginY,
    isElena ? '#67E8F9' : rimColor,
    0.85,
  );
}

/**
 * Shared procedural bust painter for Agent Vance, Dr. Elena Rostova, and Commander Hale
 * used in Top-Left Live HUD Portrait and Cutscene Radio Frames.
 *
 * Dynamically renders real-time facial anatomy, expressions, wounds, breathing motion,
 * and Bio-Infection overlays across FINE, CAUTION, and DANGER states!
 */
function paintCharacterBust(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: {
    character: 'VANCE' | 'ELENA';
    timeSec: number;
    speaking: boolean;
    statusColor: string;
    healthTier?: OperativeHealthTier;
    infected?: boolean;
    compact?: boolean;
  },
) {
  const {
    character,
    timeSec,
    speaking,
    statusColor,
    healthTier = 'FINE',
    infected = false,
    compact = false,
  } = opts;

  const tier: OperativeHealthTier = healthTier;
  const isCaution = tier === 'CAUTION';
  const isDanger = tier === 'DANGER';

  ctx.clearRect(0, 0, w, h);

  // 1. Atmospheric CRT Backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  if (isDanger) {
    bg.addColorStop(0, '#22070D');
    bg.addColorStop(1, '#090306');
  } else if (isCaution) {
    bg.addColorStop(0, '#1B130B');
    bg.addColorStop(1, '#08070A');
  } else if (character === 'ELENA') {
    bg.addColorStop(0, '#0B1A24');
    bg.addColorStop(1, '#050B11');
  } else if (character === 'VANCE') {
    bg.addColorStop(0, '#0B131E');
    bg.addColorStop(1, '#06090F');
  } else {
    bg.addColorStop(0, '#09181A');
    bg.addColorStop(1, '#050B0E');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Heartbeat pulse in DANGER; calm telemetry glow in FINE/CAUTION
  const heartbeatPulse = isDanger
    ? Math.pow(Math.max(0, Math.sin(timeSec * 2.85 * Math.PI)), 2)
    : 0;

  const glow = ctx.createRadialGradient(
    w * 0.5,
    h * 0.45,
    w * 0.05,
    w * 0.5,
    h * 0.45,
    w * 0.66,
  );
  const rgb =
    statusColor === '#D90429'
      ? '217, 4, 41'
      : statusColor === '#F4A261'
        ? '244, 162, 97'
        : '46, 196, 182';
  const baseGlowAlpha = isDanger
    ? 0.22 + heartbeatPulse * 0.26
    : speaking
      ? 0.28
      : 0.16;
  glow.addColorStop(0, `rgba(${rgb}, ${baseGlowAlpha})`);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Infected ambient spore haze behind bust
  if (infected) {
    const bioPulse = 0.5 + 0.5 * Math.sin(timeSec * 3.6);
    const bioGrad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.55,
      2,
      w * 0.5,
      h * 0.55,
      w * 0.6,
    );
    bioGrad.addColorStop(0, `rgba(46, 196, 182, ${0.12 + bioPulse * 0.12})`);
    bioGrad.addColorStop(0.7, `rgba(132, 204, 22, ${0.06 + bioPulse * 0.08})`);
    bioGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bioGrad;
    ctx.fillRect(0, 0, w, h);
  }

  // Dynamic Breathing & Chest-Heaving Motion by Health Tier
  const breathAmp = compact ? 0.85 : 1.0;
  const breath = isDanger
    ? (Math.sin(timeSec * 5.7) * 2.1 - heartbeatPulse * 1.8) * breathAmp
    : isCaution
      ? Math.sin(timeSec * 3.7) * 1.45 * breathAmp
      : Math.sin(timeSec * 2.3) * 0.95 * breathAmp;

  const gaspOpen = isDanger
    ? 1.8 + (0.5 + 0.5 * Math.sin(timeSec * 5.7)) * 2.2
    : 0;
  const jawOpen = speaking
    ? Math.abs(Math.sin(timeSec * 15) * Math.cos(timeSec * 6.5)) *
      (compact ? 2.2 : 3.2)
    : gaspOpen;

  ctx.save();
  const scale = w / 120;
  ctx.scale(scale, scale);
  const vh = h / scale;
  // Guarded lean in CAUTION; heavier pained slump in DANGER
  const postureShiftX = isDanger ? 2.5 : isCaution ? 1.2 : 0;
  const postureShiftY = isDanger ? 3.2 : isCaution ? 1.4 : 0;
  ctx.translate(60 + postureShiftX, vh * 0.56 + postureShiftY + breath);
  if (isDanger) {
    ctx.rotate(0.068);
  } else if (isCaution) {
    ctx.rotate(0.032);
  }

  if (character === 'ELENA') {
    // =========================================================================
    // DR. ELENA ROSTOVA (Hazmat Lab Coat, Teal Bio-Harness, Auburn Hair, Glasses)
    // =========================================================================
    ctx.fillStyle = '#CBD5E1';
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-46, 62);
    ctx.quadraticCurveTo(-42, 16, -19, 11);
    ctx.lineTo(19, 11);
    ctx.quadraticCurveTo(42, 16, 46, 62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner Dark Turtleneck + Lapels + Teal Bio-Harness
    ctx.fillStyle = '#13202E';
    ctx.beginPath();
    ctx.moveTo(-14, 10);
    ctx.lineTo(0, 34);
    ctx.lineTo(14, 10);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-26, 14);
    ctx.lineTo(-18, 58);
    ctx.moveTo(26, 14);
    ctx.lineTo(18, 58);
    ctx.stroke();

    // Collar Scuff (CAUTION) & Crimson Blood Streaks on White Lab Coat Collar (DANGER)
    if (isCaution) {
      ctx.fillStyle = 'rgba(100, 116, 139, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-20, 19, 5.5, 2.2, -0.35, 0, Math.PI * 2);
      ctx.fill();
    } else if (isDanger) {
      ctx.fillStyle = 'rgba(190, 10, 34, 0.86)';
      ctx.beginPath();
      ctx.moveTo(-17, 12);
      ctx.quadraticCurveTo(-24, 21, -20, 33);
      ctx.quadraticCurveTo(-14, 25, -13, 14);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(16, 18, 4.2, 0, Math.PI * 2);
      ctx.arc(21, 25, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bio-Scanner Chest Sensor Badge
    ctx.fillStyle = '#09141C';
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 1.3;
    ctx.fillRect(18, 22, 14, 11);
    ctx.strokeRect(18, 22, 14, 11);
    ctx.fillStyle = statusColor;
    ctx.beginPath();
    ctx.arc(25, 27.5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Neck & Face Skin Tone (Sickly greenish-teal pallor when Infected!)
    const neckTone = infected
      ? '#9FB4A8'
      : isDanger
        ? '#C2947D'
        : '#C99B80';
    const faceTone = infected
      ? '#B4C7BC'
      : isDanger
        ? '#D5A58E'
        : '#DFB297';

    ctx.fillStyle = neckTone;
    ctx.fillRect(-8, 0, 16, 15);

    ctx.fillStyle = faceTone;
    ctx.beginPath();
    ctx.moveTo(-18, -24);
    ctx.lineTo(18, -24);
    ctx.lineTo(16.5, -2);
    ctx.lineTo(8.5, 9.5 + jawOpen * 0.42);
    ctx.lineTo(-8.5, 9.5 + jawOpen * 0.42);
    ctx.lineTo(-16.5, -2);
    ctx.closePath();
    ctx.fill();

    // BIO-INFECTION OVERLAY: Glowing Bio-Capillary Veins along Neck & Jawline + Exhausted Eye Sockets
    if (infected) {
      const veinAlpha = 0.55 + 0.38 * Math.sin(timeSec * 4.4);
      ctx.strokeStyle = `rgba(46, 196, 182, ${veinAlpha})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      // Left neck -> jawline capillary branch
      ctx.moveTo(-5.5, 13);
      ctx.lineTo(-7.5, 5);
      ctx.lineTo(-12.5, -1);
      ctx.moveTo(-7.5, 5);
      ctx.lineTo(-4, 1.5);
      // Right neck -> cheek capillary branch
      ctx.moveTo(5.5, 12);
      ctx.lineTo(8.5, 4);
      ctx.lineTo(13, -2.5);
      ctx.stroke();

      // Darkened, exhausted sunken eye sockets
      ctx.fillStyle = 'rgba(30, 41, 59, 0.46)';
      ctx.beginPath();
      ctx.ellipse(-8.8, -10.2, 5.2, 3.3, 0, 0, Math.PI * 2);
      ctx.ellipse(8.8, -10.2, 5.2, 3.3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // CAUTION / DANGER FACIAL WOUNDS, BRUISING & SWEAT DROPLETS
    if (isCaution) {
      // Minor cheek scrape/scuff
      ctx.strokeStyle = 'rgba(153, 27, 27, 0.72)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-13.5, -4.5);
      ctx.lineTo(-8.5, -2.8);
      ctx.stroke();

      // Glistening temple sweat droplets
      ctx.fillStyle = '#BAE6FD';
      ctx.beginPath();
      ctx.ellipse(13.8, -17.5, 1.1, 1.9, 0.15, 0, Math.PI * 2);
      ctx.ellipse(15.2, -13.2, 0.9, 1.5, 0.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (isDanger) {
      // Bruising + Crimson facial cuts & blood streak down cheek/brow
      ctx.fillStyle = 'rgba(127, 29, 29, 0.34)';
      ctx.beginPath();
      ctx.ellipse(-11.5, -4.2, 4.2, 2.6, 0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#D90429';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      // Brow cut + vertical blood trickle
      ctx.moveTo(9.5, -19.5);
      ctx.lineTo(13.5, -17.5);
      ctx.moveTo(12.2, -18.2);
      ctx.lineTo(13.2, -6.5);
      // Cheek laceration
      ctx.moveTo(-14.5, -5.2);
      ctx.lineTo(-8.2, -2.4);
      ctx.stroke();
    }

    // Auburn Hair + Side-Swept Fringe
    ctx.fillStyle = '#6E2C1E';
    ctx.beginPath();
    ctx.moveTo(-20, -10);
    ctx.quadraticCurveTo(-22, -38, 0, -39);
    ctx.quadraticCurveTo(22, -38, 20, -10);
    ctx.lineTo(17, -21);
    ctx.lineTo(-2, -25);
    ctx.lineTo(-17, -18);
    ctx.closePath();
    ctx.fill();

    // Eyes & Eyebrows by Health Tier
    if (isDanger) {
      // Pained squinting / half-closed eyes
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-12, -11.2);
      ctx.lineTo(-6.2, -10.2);
      ctx.lineTo(-11.5, -9.3);
      ctx.moveTo(12, -11.2);
      ctx.lineTo(6.2, -10.2);
      ctx.lineTo(11.5, -9.3);
      ctx.stroke();

      // Deeply pained furrowed brows
      ctx.strokeStyle = '#4A1B12';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-13, -16.2);
      ctx.lineTo(-5.2, -13.5);
      ctx.moveTo(13, -16.2);
      ctx.lineTo(5.2, -13.5);
      ctx.stroke();
    } else if (isCaution) {
      // Tense narrowed eyes + angled furrowed eyebrows
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-11.5, -11.3, 5.2, 2.0);
      ctx.fillRect(6.3, -11.3, 5.2, 2.0);
      ctx.strokeStyle = '#4A1B12';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-13, -15.8);
      ctx.lineTo(-5.5, -13.8);
      ctx.moveTo(13, -15.8);
      ctx.lineTo(5.5, -13.8);
      ctx.stroke();
    } else {
      // FINE: Sharp composed gaze with catchlights & calm brows
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-11.5, -11.8, 5.2, 2.7);
      ctx.fillRect(6.3, -11.8, 5.2, 2.7);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(-9.8, -11.6, 1.5, 1.4);
      ctx.fillRect(7.8, -11.6, 1.5, 1.4);
      ctx.strokeStyle = '#4A1B12';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-12.5, -15.2);
      ctx.lineTo(-5.8, -15.0);
      ctx.moveTo(5.8, -15.0);
      ctx.lineTo(12.5, -15.2);
      ctx.stroke();
    }

    // Analytical Sleek Lab Glasses (with hairline lens crack in DANGER!)
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 1.3;
    ctx.strokeRect(-14, -14.5, 10.5, 7);
    ctx.strokeRect(3.5, -14.5, 10.5, 7);
    ctx.beginPath();
    ctx.moveTo(-3.5, -11.5);
    ctx.lineTo(3.5, -11.5);
    ctx.stroke();
    if (isDanger) {
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.8)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-12.5, -14);
      ctx.lineTo(-9.5, -10.8);
      ctx.lineTo(-7.2, -8);
      ctx.stroke();
    }

    // Nose
    ctx.strokeStyle = infected ? '#7A8E83' : '#A4745B';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(-1.5, -3);
    ctx.lineTo(1.5, -2.5);
    ctx.stroke();

    // Mouth Expression by Tier / Speaking
    if (jawOpen > 0.45) {
      // Speaking OR DANGER open gasping mouth
      ctx.fillStyle = '#3B1219';
      ctx.beginPath();
      ctx.roundRect(-5.2, 2.4, 10.4, 1.6 + jawOpen, 1.4);
      ctx.fill();
      if (isDanger) {
        // Upper teeth glint + lip blood trickle
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(-4, 2.6, 8, 1.1);
        ctx.strokeStyle = '#D90429';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-3.8, 4.5 + jawOpen * 0.6);
        ctx.lineTo(-4.4, 8.2 + jawOpen * 0.4);
        ctx.stroke();
      }
    } else if (isCaution) {
      // Gritted / wincing mouth
      ctx.fillStyle = '#F1F5F9';
      ctx.strokeStyle = '#7F1D1D';
      ctx.lineWidth = 1.1;
      ctx.fillRect(-5.2, 2.5, 10.4, 2.2);
      ctx.strokeRect(-5.2, 2.5, 10.4, 2.2);
    } else {
      ctx.strokeStyle = infected ? '#6E7F78' : '#9E5854';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-5, 3.2);
      ctx.lineTo(5, 3.2);
      ctx.stroke();
    }

    ctx.fillStyle = statusColor;
    ctx.beginPath();
    ctx.arc(-18.5, -7, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // =========================================================================
    // AGENT VANCE (Kevlar Vest, Tactical Headset, Radio Antenna)
    // =========================================================================
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-34, 12);
    ctx.lineTo(-42, -34);
    ctx.stroke();
    ctx.fillStyle = infected ? '#84CC16' : statusColor;
    ctx.beginPath();
    ctx.arc(-42, -34, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#16202E';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-50, 62);
    ctx.quadraticCurveTo(-46, 16, -22, 12);
    ctx.lineTo(22, 12);
    ctx.quadraticCurveTo(46, 16, 50, 62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0D131C';
    ctx.fillRect(-26, 14, 12, 46);
    ctx.fillRect(14, 14, 12, 46);
    ctx.fillStyle = '#243244';
    ctx.fillRect(-28, 26, 16, 5);
    ctx.fillRect(12, 26, 16, 5);

    ctx.fillStyle = '#090D14';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-38, 16, 13, 18);
    ctx.strokeRect(-38, 16, 13, 18);
    ctx.fillStyle = statusColor;
    ctx.beginPath();
    ctx.arc(-34, 20, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0B0F17';
    ctx.beginPath();
    ctx.moveTo(-14, 14);
    ctx.lineTo(0, 28);
    ctx.lineTo(14, 14);
    ctx.closePath();
    ctx.fill();

    // Collar Scuff (CAUTION) & Crimson Blood Streaks on Tactical Vest Collar (DANGER)
    if (isCaution) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(15, 17);
      ctx.lineTo(25, 22);
      ctx.stroke();
    } else if (isDanger) {
      ctx.fillStyle = 'rgba(205, 10, 34, 0.88)';
      ctx.beginPath();
      ctx.moveTo(-14, 13);
      ctx.quadraticCurveTo(-22, 22, -18, 34);
      ctx.quadraticCurveTo(-11, 26, -9, 15);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(18, 21, 4.5, 0, Math.PI * 2);
      ctx.arc(23, 29, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    const neckTone = infected
      ? '#94A99D'
      : isDanger
        ? '#AD8065'
        : '#B98B6D';
    const faceTone = infected
      ? '#AABFB3'
      : isDanger
        ? '#C29276'
        : '#CFA080';

    ctx.fillStyle = neckTone;
    ctx.fillRect(-10, 0, 20, 17);

    ctx.fillStyle = faceTone;
    ctx.beginPath();
    ctx.moveTo(-20, -24);
    ctx.lineTo(20, -24);
    ctx.lineTo(18, -2);
    ctx.lineTo(11, 10 + jawOpen * 0.42);
    ctx.lineTo(-11, 10 + jawOpen * 0.42);
    ctx.lineTo(-18, -2);
    ctx.closePath();
    ctx.fill();

    // BIO-INFECTION OVERLAY: Glowing Bio-Capillary Veins & Darkened Eye Sockets
    if (infected) {
      const veinAlpha = 0.55 + 0.38 * Math.sin(timeSec * 4.4);
      ctx.strokeStyle = `rgba(46, 196, 182, ${veinAlpha})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-6.5, 14);
      ctx.lineTo(-9, 5);
      ctx.lineTo(-14, -1.5);
      ctx.moveTo(-9, 5);
      ctx.lineTo(-4.5, 1.5);
      ctx.moveTo(6.5, 13);
      ctx.lineTo(9.5, 4.5);
      ctx.lineTo(14.5, -2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(24, 33, 48, 0.48)';
      ctx.beginPath();
      ctx.ellipse(-9, -10.2, 5.6, 3.5, 0, 0, Math.PI * 2);
      ctx.ellipse(9, -10.2, 5.6, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // CAUTION / DANGER SWEAT, SCRAPES & BLOOD CUTS
    if (isCaution) {
      ctx.strokeStyle = 'rgba(153, 27, 27, 0.75)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(8.5, -4.8);
      ctx.lineTo(14.5, -2.6);
      ctx.stroke();

      ctx.fillStyle = '#BAE6FD';
      ctx.beginPath();
      ctx.ellipse(-14.5, -17.5, 1.1, 2.0, -0.1, 0, Math.PI * 2);
      ctx.ellipse(15.2, -15.5, 1.0, 1.7, 0.12, 0, Math.PI * 2);
      ctx.fill();
    } else if (isDanger) {
      ctx.fillStyle = 'rgba(127, 29, 29, 0.36)';
      ctx.beginPath();
      ctx.ellipse(11.5, -4.5, 4.6, 2.8, -0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#D90429';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-14.5, -19);
      ctx.lineTo(-9.5, -16.8);
      ctx.moveTo(-12.5, -17.8);
      ctx.lineTo(-13.5, -5.5);
      ctx.moveTo(8, -5);
      ctx.lineTo(15, -2.2);
      ctx.stroke();
    }

    // Eyes & Eyebrows by Health Tier
    if (isDanger) {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-12.5, -11.2);
      ctx.lineTo(-6.2, -10.1);
      ctx.lineTo(-11.8, -9.1);
      ctx.moveTo(12.5, -11.2);
      ctx.lineTo(6.2, -10.1);
      ctx.lineTo(11.8, -9.1);
      ctx.stroke();

      ctx.strokeStyle = '#141B26';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(-14.5, -16.2);
      ctx.lineTo(-5, -13.2);
      ctx.moveTo(14.5, -16.2);
      ctx.lineTo(5, -13.2);
      ctx.stroke();
    } else if (isCaution) {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-12, -11.2, 6, 2.0);
      ctx.fillRect(6, -11.2, 6, 2.0);
      ctx.strokeStyle = '#141B26';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-14.2, -15.8);
      ctx.lineTo(-5.2, -13.6);
      ctx.moveTo(14.2, -15.8);
      ctx.lineTo(5.2, -13.6);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(-14, -15.2, 9, 2.4);
      ctx.fillRect(5, -15.2, 9, 2.4);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-12, -11.2, 6, 2.7);
      ctx.fillRect(6, -11.2, 6, 2.7);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(-10, -11.1, 2, 1.8);
      ctx.fillRect(8, -11.1, 2, 1.8);
    }

    // Nose
    ctx.strokeStyle = infected ? '#6E8277' : '#9C6F52';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(-2, -3);
    ctx.lineTo(2, -2);
    ctx.stroke();

    // Mouth by Tier / Speaking
    if (jawOpen > 0.45) {
      ctx.fillStyle = '#2A1015';
      ctx.beginPath();
      ctx.roundRect(-6, 2.4, 12, 1.6 + jawOpen, 1.4);
      ctx.fill();
      if (isDanger) {
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(-4.6, 2.6, 9.2, 1.2);
        ctx.strokeStyle = '#D90429';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(4.2, 4.5 + jawOpen * 0.6);
        ctx.lineTo(4.8, 8.6 + jawOpen * 0.4);
        ctx.stroke();
      }
    } else if (isCaution) {
      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = '#572822';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-5.8, 2.5, 11.6, 2.3);
      ctx.strokeRect(-5.8, 2.5, 11.6, 2.3);
    } else {
      ctx.strokeStyle = infected ? '#5E7068' : '#7C533B';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-6, 3.5);
      ctx.lineTo(6, 3);
      ctx.stroke();
    }

    // Hair & Tactical Headset
    ctx.fillStyle = '#141B26';
    ctx.beginPath();
    ctx.moveTo(-22, -14);
    ctx.quadraticCurveTo(-23, -38, 0, -39);
    ctx.quadraticCurveTo(23, -38, 22, -14);
    ctx.lineTo(18, -22);
    ctx.lineTo(-4, -25);
    ctx.lineTo(-19, -20);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -16, 22.5, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-24, -15, 6, 13);
    ctx.strokeRect(-24, -15, 6, 13);
    ctx.fillRect(18, -15, 6, 13);

    ctx.fillStyle = statusColor;
    ctx.beginPath();
    ctx.arc(-21, -8.5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-21, -3);
    ctx.quadraticCurveTo(-18, 6, -8, 5.5);
    ctx.stroke();
    ctx.fillStyle = speaking ? '#FFF3B0' : statusColor;
    ctx.beginPath();
    ctx.arc(-7.5, 5.5, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Animated CRT Scanline Sweep (tinted to active health/infection telemetry!)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  for (let y = 0; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1);
  }
  const sweepSpeed = isDanger ? 58 : isCaution ? 44 : 34;
  const sweepY = ((timeSec * sweepSpeed) % (h + 24)) - 12;
  const barGrad = ctx.createLinearGradient(0, sweepY - 8, 0, sweepY + 8);
  const scanRgb = infected ? '132, 204, 22' : rgb;
  barGrad.addColorStop(0, `rgba(${scanRgb}, 0)`);
  barGrad.addColorStop(0.5, `rgba(${scanRgb}, ${isDanger ? 0.24 : 0.16})`);
  barGrad.addColorStop(1, `rgba(${scanRgb}, 0)`);
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, sweepY - 8, w, 16);
}

/**
 * 1. TOP-LEFT HUD OPERATIVE PORTRAIT (Live Real-Time Health & Bio-Infection Expressions!)
 */
interface OperativeHudPortraitProps {
  operativeId: OperativeId;
  outfitId?: OutfitId;
  hp: number;
  maxHp: number;
  infected: boolean;
  poisoned?: boolean;
  toxic?: boolean;
}

const HUD_PORTRAIT_IMG_CACHE = new Map<string, HTMLImageElement>();

export const OperativeHudPortrait: React.FC<OperativeHudPortraitProps> = ({
  operativeId,
  outfitId: rawOutfitId,
  hp,
  maxHp,
  infected,
  poisoned = false,
  toxic = false,
}) => {
  const outfitId: OutfitId = rawOutfitId ?? 'standard_issue';
  const [imgFailed, setImgFailed] = useState(false);
  const [portraitImg, setPortraitImg] = useState<HTMLImageElement | null>(() => {
    const key =
      operativeId === 'elena' ? 'elena_hud_portrait' : 'vance_hud_portrait';
    return HUD_PORTRAIT_IMG_CACHE.get(key) ?? null;
  });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef({
    operativeId,
    hp,
    maxHp,
    infected: infected || poisoned || toxic,
  });
  propsRef.current = {
    operativeId,
    hp,
    maxHp,
    infected: infected || poisoned || toxic,
  };

  useEffect(() => {
    setImgFailed(false);
    const key =
      operativeId === 'elena' ? 'elena_hud_portrait' : 'vance_hud_portrait';
    const cached = HUD_PORTRAIT_IMG_CACHE.get(key);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      setPortraitImg(cached);
      return;
    }
    setPortraitImg(null);
    let cancelled = false;
    const raw = new Image();
    raw.crossOrigin = 'anonymous';
    raw.onload = () => {
      if (cancelled) return;
      HUD_PORTRAIT_IMG_CACHE.set(key, raw);
      setPortraitImg(raw);
    };
    raw.onerror = () => {
      if (!cancelled) setImgFailed(true);
    };
    raw.src = ASSET_URLS[key];
    return () => {
      cancelled = true;
    };
  }, [operativeId]);

  const healthTier = getOperativeHealthTier(hp, maxHp);
  const isAfflicted = infected || poisoned || toxic;
  const borderColor =
    healthTier === 'DANGER'
      ? '#D90429'
      : toxic
        ? '#A855F7'
        : healthTier === 'FINE'
          ? '#2EC4B6'
          : '#F4A261';

  // Draw portrait directly onto the <canvas> ref (zero toDataURL() PNG encoding!)
  useEffect(() => {
    if (imgFailed || !portraitImg) return;
    const cvs = canvasRef.current;
    const ctx = cvs?.getContext('2d');
    if (!cvs || !ctx) return;

    const key =
      operativeId === 'elena' ? 'elena_hud_portrait' : 'vance_hud_portrait';
    const src =
      outfitId === 'standard_issue'
        ? portraitImg
        : getBakedOutfitImage(key, {[key]: portraitImg}, outfitId, operativeId) ??
          portraitImg;

    const srcW =
      typeof HTMLCanvasElement !== 'undefined' && src instanceof HTMLCanvasElement
        ? src.width
        : (src as HTMLImageElement).naturalWidth;
    const srcH =
      typeof HTMLCanvasElement !== 'undefined' && src instanceof HTMLCanvasElement
        ? src.height
        : (src as HTMLImageElement).naturalHeight;
    if (srcW <= 0 || srcH <= 0) return;

    ctx.clearRect(0, 0, cvs.width, cvs.height);
    ctx.imageSmoothingEnabled = false;
    // Top-center cover crop matching objectFit: 'cover', objectPosition: 'top center'
    const side = Math.min(srcW, srcH);
    const sx = Math.max(0, (srcW - side) * 0.5);
    ctx.drawImage(src, sx, 0, side, side, 0, 0, cvs.width, cvs.height);
  }, [imgFailed, portraitImg, operativeId, outfitId]);

  useEffect(() => {
    if (!imgFailed) return;
    let raf = 0;
    const render = (now: number) => {
      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const cur = propsRef.current;
        const tier = getOperativeHealthTier(cur.hp, cur.maxHp);
        const statusColor =
          tier === 'FINE'
            ? '#2EC4B6'
            : tier === 'CAUTION'
              ? '#F4A261'
              : '#D90429';
        paintCharacterBust(ctx, cvs.width, cvs.height, {
          character: cur.operativeId === 'elena' ? 'ELENA' : 'VANCE',
          timeSec: now / 1000,
          speaking: false,
          statusColor,
          healthTier: tier,
          infected: cur.infected,
          compact: true,
        });
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [imgFailed]);

  const opTitle =
    operativeId === 'elena'
      ? 'Dr. Elena Rostova • Scenario B'
      : 'Marcus Vance • Scenario A';

  const backdropGradient =
    healthTier === 'DANGER'
      ? 'radial-gradient(circle at 50% 42%, rgba(217,4,41,0.52), #090306 78%)'
      : toxic
        ? 'radial-gradient(circle at 50% 42%, rgba(16,185,129,0.40), rgba(46,16,101,0.92) 78%)'
        : healthTier === 'CAUTION'
          ? 'radial-gradient(circle at 50% 42%, rgba(244,162,97,0.34), #08070A 78%)'
          : isAfflicted
            ? 'radial-gradient(circle at 50% 42%, rgba(132,204,22,0.34), #060D09 78%)'
            : operativeId === 'elena'
              ? 'radial-gradient(circle at 50% 42%, rgba(103,232,249,0.28), #050B11 78%)'
              : 'radial-gradient(circle at 50% 42%, rgba(46,196,182,0.26), #06090F 78%)';

  return (
    <div
      className={`relative h-[48px] w-[48px] rounded bg-[#07090D] overflow-hidden shrink-0 flex items-center justify-center transition-colors ${
        healthTier === 'DANGER' || toxic ? 'animate-pulse' : ''
      }`}
      style={{
        border: `1.75px solid ${borderColor}`,
        background: backdropGradient,
        boxShadow:
          healthTier === 'DANGER'
            ? '0 0 12px rgba(217, 4, 41, 0.55)'
            : toxic
              ? '0 0 12px rgba(168, 85, 247, 0.65), inset 0 0 8px rgba(16, 185, 129, 0.45)'
              : isAfflicted
                ? '0 0 10px rgba(132, 204, 22, 0.42)'
                : `0 0 8px ${borderColor}26`,
      }}
      title={`${opTitle} • ${healthTier}${toxic ? ' [TOXIC DRAIN]' : infected ? ' [BIO INFECTED]' : ''}`}>
      <canvas
        ref={canvasRef}
        width={96}
        height={96}
        className="w-full h-full rounded-[2px] block pointer-events-none select-none"
        style={
          !imgFailed
            ? {
                transform: 'scale(1.04)',
                imageRendering: 'pixelated',
                filter:
                  healthTier === 'DANGER'
                    ? 'contrast(1.14) saturate(1.15) brightness(0.92)'
                    : isAfflicted
                      ? 'hue-rotate(28deg) saturate(1.12)'
                      : 'none',
              }
            : undefined
        }
      />

      {/* Dynamic FINE / CAUTION / DANGER / INFECTED Telemetry Tint & CRT Scanline Overlay */}
      {healthTier === 'CAUTION' && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, transparent 42%, rgba(244,162,97,0.34) 100%)',
          }}
        />
      )}
      {healthTier === 'DANGER' && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(217,4,41,0.12) 25%, rgba(217,4,41,0.58) 100%)',
          }}
        />
      )}
      {isAfflicted && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: toxic
              ? 'linear-gradient(180deg, rgba(168,85,247,0.26) 0%, rgba(16,185,129,0.44) 100%)'
              : poisoned
                ? 'linear-gradient(180deg, transparent 45%, rgba(132,204,22,0.36) 100%)'
                : 'linear-gradient(180deg, transparent 45%, rgba(46,196,182,0.34) 100%)',
          }}
        />
      )}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(0,0,0,0.65) 0px, rgba(0,0,0,0.65) 1px, transparent 1px, transparent 3px)',
        }}
      />

      <span
        className="absolute bottom-0.5 right-0.5 w-2 h-2 rounded-full border border-black z-10"
        style={{backgroundColor: borderColor}}
      />
      {isAfflicted && (
        <span
          className={`absolute top-0.5 left-0.5 px-1 py-[0.5px] text-[7.5px] leading-none font-bold rounded-[2px] animate-pulse flex items-center gap-0.5 z-10 ${
            toxic
              ? 'bg-[#2E1065]/95 border border-[#10B981] text-[#6EE7B7]'
              : poisoned
                ? 'bg-[#1A2E05]/95 border border-[#84CC16] text-[#BEF264]'
                : 'bg-[#14291E]/95 border border-[#2EC4B6] text-[#67E8F9]'
          }`}
          title={
            toxic
              ? 'Lingering TOXIC DRAIN Active • Cure with Blue Herb or Antidote Gel'
              : poisoned
                ? 'Corrosive Acid / Poison DoT Active'
                : 'Stage 1 Bio Infection Active'
          }>
          <span>{toxic ? 'TOXIC' : poisoned ? 'ACID' : '☣'}</span>
        </span>
      )}
    </div>
  );
};

/**
 * 2. INTERACTIVE CUTSCENE FRAMED PORTRAITS (Vance, Elena, Hale, Daniel, Cradle AI, Architect)
 */
export type CutscenePortraitCharacter =
  | 'VANCE'
  | 'ELENA'
  | 'HALE'
  | 'OVERLORD_HALE'
  | 'DANIEL'
  | 'SYSTEM'
  | 'ARCHITECT';

interface CutscenePortraitFrameProps {
  character: CutscenePortraitCharacter;
  isActiveSpeaker: boolean;
  isVoiceSpeaking: boolean;
  hp?: number;
  maxHp?: number;
  infected?: boolean;
}

export const CutscenePortraitFrame: React.FC<CutscenePortraitFrameProps> = ({
  character,
  isActiveSpeaker,
  isVoiceSpeaking,
  hp = 100,
  maxHp = 100,
  infected = false,
}) => {
  const isHale = character === 'HALE' || character === 'OVERLORD_HALE';
  const portraitUrl = isHale
    ? ASSET_URLS.operator_radio_portrait
    : character === 'ELENA'
      ? ASSET_URLS.elena_hud_portrait
      : character === 'DANIEL'
        ? ASSET_URLS.daniel_vance_portrait
        : character === 'ARCHITECT'
          ? ASSET_URLS.mrluke_architect_portrait
          : ASSET_URLS.vance_hud_portrait;

  const isSymReady = (() => {
    if (character === 'SYSTEM') return false;
    const cached = getCachedCharacterAsset(portraitUrl);
    return Boolean(cached && cached.complete && cached.naturalWidth > 0);
  })();

  const [imgReady, setImgReady] = useState(isSymReady);
  const [imgFailed, setImgFailed] = useState(character === 'SYSTEM');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({
    isActiveSpeaker,
    isVoiceSpeaking,
    hp,
    maxHp,
    infected,
  });
  stateRef.current = {isActiveSpeaker, isVoiceSpeaking, hp, maxHp, infected};

  useEffect(() => {
    if (character === 'SYSTEM') {
      setImgReady(false);
      setImgFailed(true);
      return;
    }
    const cached = getCachedCharacterAsset(portraitUrl);
    setImgReady(Boolean(cached && cached.complete && cached.naturalWidth > 0));
    setImgFailed(false);
  }, [character, portraitUrl]);

  const showFallbackCanvas =
    !isHale && (character === 'SYSTEM' || !imgReady || imgFailed);

  useEffect(() => {
    if (!showFallbackCanvas) return;
    let raf = 0;
    const render = (now: number) => {
      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const st = stateRef.current;
        if (character === 'SYSTEM') {
          const w = cvs.width;
          const h = cvs.height;
          const t = now / 1000;
          ctx.clearRect(0, 0, w, h);
          const bg = ctx.createLinearGradient(0, 0, 0, h);
          bg.addColorStop(0, '#07141E');
          bg.addColorStop(1, '#04080E');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);

          ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
          ctx.lineWidth = 1;
          for (let gx = 16; gx < w; gx += 16) {
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, h);
            ctx.stroke();
          }
          for (let gy = 16; gy < h; gy += 16) {
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.lineTo(w, gy);
            ctx.stroke();
          }

          const cx = w * 0.5;
          const cy = h * 0.48;
          const pulse = 0.65 + 0.35 * Math.sin(t * 4.2);
          ctx.strokeStyle = `rgba(34, 211, 238, ${0.45 + 0.35 * pulse})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(cx, cy, 34, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(cx, cy, 22 + pulse * 3, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#22D3EE';
          ctx.beginPath();
          ctx.arc(cx, cy, 5, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#22D3EE';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let x = 14; x <= w - 14; x += 3) {
            const amp = st.isVoiceSpeaking ? 10 : 3;
            const y = cy + Math.sin(x * 0.22 + t * 14) * amp;
            if (x === 14) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        } else if (character === 'DANIEL' || character === 'ARCHITECT') {
          const castId: CharacterCastId =
            character === 'DANIEL' ? 'daniel_vance' : 'mrluke_architect';
          ctx.clearRect(0, 0, cvs.width, cvs.height);
          drawPixelCharacterPortrait128(ctx, {
            urlOrCastId: castId,
            x: 0,
            y: 0,
            size: cvs.width,
            cover: true,
            timeSec: now / 1000,
            accentColor: character === 'DANIEL' ? '#F59E0B' : '#C084FC',
          });
        } else if (character === 'VANCE' || character === 'ELENA') {
          const tier = getOperativeHealthTier(st.hp, st.maxHp);
          const statusColor =
            tier === 'DANGER'
              ? '#D90429'
              : tier === 'CAUTION'
                ? '#F4A261'
                : character === 'ELENA'
                  ? '#67E8F9'
                  : '#2EC4B6';
          paintCharacterBust(ctx, cvs.width, cvs.height, {
            character,
            timeSec: now / 1000,
            speaking: st.isActiveSpeaker && st.isVoiceSpeaking,
            statusColor,
            healthTier: tier,
            infected: st.infected,
          });
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [character, showFallbackCanvas]);

  const accent = isHale
    ? '#22D3EE'
    : character === 'ELENA'
      ? '#67E8F9'
      : character === 'DANIEL'
        ? '#F59E0B'
        : character === 'ARCHITECT'
          ? '#C084FC'
          : character === 'SYSTEM'
            ? '#22D3EE'
            : '#FFF3B0';
  const isSpeakingNow = isActiveSpeaker && isVoiceSpeaking;
  const isSquarePortrait =
    isHale || character === 'SYSTEM' || character === 'DANIEL';

  const roleTag = isHale
    ? 'OVERLORD'
    : character === 'ELENA'
      ? 'BIO SCI'
      : character === 'DANIEL'
        ? 'SECTOR 04'
        : character === 'ARCHITECT'
          ? 'SECTOR 00'
          : character === 'SYSTEM'
            ? 'CRADLE AI'
            : 'RECON 01';

  const displayName = isHale
    ? 'CMDR. R. HALE'
    : character === 'ELENA'
      ? 'DR. ROSTOVA'
      : character === 'DANIEL'
        ? 'CPL. D. VANCE'
        : character === 'ARCHITECT'
          ? 'THE ARCHITECT'
          : character === 'SYSTEM'
            ? 'AEGIS CORE'
            : 'MARCUS VANCE';

  const channelTag =
    character === 'SYSTEM'
      ? 'TELEMETRY'
      : character === 'ARCHITECT'
        ? 'DEV 00'
        : '94.8 MHz';

  return (
    <div
      className={`pointer-events-none select-none w-24 sm:w-28 md:w-32 bg-[#07090D]/95 rounded p-1.5 transition-all duration-200 ${
        isActiveSpeaker ? 'opacity-100 scale-100' : 'opacity-65 scale-95'
      }`}
      style={{
        border: isActiveSpeaker
          ? `2px solid ${accent}`
          : '1px solid rgba(51, 65, 85, 0.85)',
        boxShadow: isActiveSpeaker ? `0 0 18px ${accent}38` : 'none',
      }}>
      <div className="flex items-center justify-between px-1 pb-1 text-[9px] font-bold tracking-wider">
        <span style={{color: isActiveSpeaker ? accent : '#94A3B8'}}>
          {roleTag}
        </span>
        <span
          className={`px-1 rounded text-[8px] ${
            isActiveSpeaker
              ? 'bg-[#D90429]/25 text-[#EF4444] border border-[#EF4444]/60 animate-pulse'
              : 'text-slate-500'
          }`}>
          {isActiveSpeaker ? 'TX LIVE' : 'STBY'}
        </span>
      </div>

      {/* Square 1:1 aspect-square bezel for operator_radio_portrait (1024x1024), portrait aspect for Vance/Elena */}
      <div
        className={`relative w-full overflow-hidden rounded border border-slate-800 bg-[#050B11] ${
          isHale ? 'aspect-square' : ''
        }`}
        style={{aspectRatio: isSquarePortrait ? '1 / 1' : '132 / 140'}}>
        {isHale ? (
          <img
            src={ASSET_URLS.operator_radio_portrait}
            alt="Overlord Hale"
            onLoad={() => setImgReady(true)}
            className="w-full h-full object-contain block pointer-events-none select-none"
            style={{imageRendering: 'pixelated'}}
          />
        ) : (
          character !== 'SYSTEM' &&
          !imgFailed && (
            <img
              src={portraitUrl}
              alt=""
              onLoad={() => setImgReady(true)}
              onError={() => setImgFailed(true)}
              className={`w-full h-full block pointer-events-none select-none transition-transform duration-200 ${
                imgReady ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                objectFit: 'cover',
                objectPosition: isSquarePortrait ? 'center center' : 'top center',
                transform: isSquarePortrait
                  ? isSpeakingNow
                    ? 'scale(1.04)'
                    : 'scale(1.0)'
                  : isSpeakingNow
                    ? 'scale(1.06)'
                    : 'scale(1.04)',
              }}
            />
          )
        )}

        {showFallbackCanvas && (
          <canvas
            ref={canvasRef}
            width={132}
            height={isSquarePortrait ? 132 : 140}
            className="absolute inset-0 w-full h-full block pointer-events-none"
          />
        )}

        {/* Subtle CRT Static Scanlines + Phosphor Vignette */}
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(0,0,0,0.72) 0px, rgba(0,0,0,0.72) 1px, transparent 1px, transparent 3px)',
          }}
        />
        {isSquarePortrait && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: isSpeakingNow
                ? 'radial-gradient(circle at 50% 42%, transparent 50%, rgba(34,211,238,0.25) 100%)'
                : 'radial-gradient(circle at 50% 42%, transparent 56%, rgba(5,9,15,0.55) 100%)',
            }}
          />
        )}
      </div>

      {/* Live Animated Audio Waveform Bar */}
      <div className="mt-1 px-1 py-0.5 rounded bg-[#04080E] border border-slate-800/90">
        <LiveAudioWaveformBar
          isSpeaking={isSpeakingNow}
          barCount={16}
          heightPx={10}
          accentColor={accent}
        />
      </div>

      <div className="pt-1 px-1 flex items-center justify-between gap-1">
        <span className="text-[10px] font-bold text-slate-100 tracking-wide whitespace-normal break-words leading-tight">
          {displayName}
        </span>
        <span className="text-[9px] text-[#22D3EE] shrink-0">{channelTag}</span>
      </div>
    </div>
  );
};

/**
 * 3. LIVE 60 FPS FULL-BODY ANIMATED OPERATIVE SHOWCASE
 * Used in both the 2-Zone RPG Loadout Screen AND the Operative Selection Dossier!
 *
 * Connected Kinematic Chain Rig:
 * - Anchored at a shared Pelvis / Hip Joint (`hipX, hipY`):
 *   1. Boots -> Shins -> Knees -> Thighs -> Pelvis Waist Bridge
 *   2. Upper Spine rotates strictly AROUND `(hipX, hipY)` (waist pivot) — ZERO shear/gap
 *      between upper torso/lab coat and lower hips/legs across FINE, CAUTION, and DANGER!
 */
// Steady forward-facing IDLE breathing frame loops (prevents head-turn whipping or 360° rotation)
const VANCE_FORWARD_IDLE_FRAMES = [10, 11, 12, 13, 12, 11] as const;
const ELENA_FORWARD_IDLE_FRAMES = [5, 6, 6, 5] as const;

interface OperativeLoadoutFigureProps {
  operativeId: OperativeId;
  outfitId?: OutfitId;
  equippedWeapon: EquippedWeapon;
  holsters?: (WeaponItemId | null)[];
  inventoryWeapons?: WeaponItemId[];
  weaponMag: number;
  maxMag: number;
  hp: number;
  maxHp: number;
  infected: boolean;
  hasHolsterStrap?: boolean;
  compactDossier?: boolean;
  transparentBackdrop?: boolean;
  hideWeaponBadge?: boolean;
  dossierSize?: {width: number; height: number};
  assets?: Record<string, HTMLImageElement | null>;
}

export const OperativeLoadoutFigure: React.FC<OperativeLoadoutFigureProps> = ({
  operativeId,
  outfitId,
  equippedWeapon,
  holsters,
  inventoryWeapons,
  weaponMag,
  maxMag,
  hp,
  maxHp,
  infected,
  hasHolsterStrap = false,
  compactDossier = false,
  transparentBackdrop = false,
  hideWeaponBadge = false,
  dossierSize,
  assets,
}) => {
  const resolvedOutfitId: OutfitId = outfitId ?? 'standard_issue';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawStartRef = useRef<number>(performance.now());
  const prevKeyRef = useRef<string>(
    `${operativeId}_${equippedWeapon}_${resolvedOutfitId}`,
  );

  const safeEquippedWeapon: EquippedWeapon =
    equippedWeapon !== 'unarmed' &&
    !canOperativeEquipWeapon(operativeId, equippedWeapon)
      ? getCanonicalMeleeForOperative(operativeId)
      : equippedWeapon;
  const curKey = `${operativeId}_${safeEquippedWeapon}_${resolvedOutfitId}`;
  if (curKey !== prevKeyRef.current) {
    prevKeyRef.current = curKey;
    drawStartRef.current = performance.now();
  }

  const dw = dossierSize?.width ?? 195;
  const dh = dossierSize?.height ?? 235;
  const dpr =
    compactDossier && typeof window !== 'undefined'
      ? Math.min(2, window.devicePixelRatio || 1)
      : 1;

  const stateRef = useRef<{
    operativeId: OperativeId;
    outfitId: OutfitId;
    equippedWeapon: EquippedWeapon;
    holsters?: (WeaponItemId | null)[];
    inventoryWeapons?: WeaponItemId[];
    weaponMag: number;
    maxMag: number;
    hp: number;
    maxHp: number;
    infected: boolean;
    hasHolsterStrap: boolean;
    compactDossier: boolean;
    transparentBackdrop: boolean;
    dossierW: number;
    dossierH: number;
    dpr: number;
    assets?: Record<string, HTMLImageElement | null>;
  }>({
    operativeId,
    outfitId: resolvedOutfitId,
    equippedWeapon: safeEquippedWeapon,
    holsters,
    inventoryWeapons,
    weaponMag,
    maxMag,
    hp,
    maxHp,
    infected,
    hasHolsterStrap,
    compactDossier,
    transparentBackdrop,
    dossierW: dw,
    dossierH: dh,
    dpr,
    assets,
  });
  stateRef.current = {
    operativeId,
    outfitId: resolvedOutfitId,
    equippedWeapon: safeEquippedWeapon,
    holsters,
    inventoryWeapons,
    weaponMag,
    maxMag,
    hp,
    maxHp,
    infected,
    hasHolsterStrap,
    compactDossier,
    transparentBackdrop,
    dossierW: dw,
    dossierH: dh,
    dpr,
    assets,
  };

  useEffect(() => {
    let raf = 0;
    const render = (now: number) => {
      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const st = stateRef.current;
        const isElena = st.operativeId === 'elena';
        const isDossier = st.compactDossier;
        const activeFigureWeapon: EquippedWeapon =
          st.equippedWeapon !== 'unarmed' &&
          !canOperativeEquipWeapon(st.operativeId, st.equippedWeapon)
            ? getCanonicalMeleeForOperative(st.operativeId)
            : st.equippedWeapon;
        const t = now / 1000;
        const activeDpr = isDossier ? st.dpr : 1;
        const w = isDossier ? st.dossierW : cvs.width;
        const h = isDossier ? st.dossierH : cvs.height;

        if (isDossier) {
          const targetBufW = Math.round(w * activeDpr);
          const targetBufH = Math.round(h * activeDpr);
          if (cvs.width !== targetBufW || cvs.height !== targetBufH) {
            cvs.width = targetBufW;
            cvs.height = targetBufH;
          }
          ctx.setTransform(activeDpr, 0, 0, activeDpr, 0, 0);
        } else {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
        }

        ctx.imageSmoothingEnabled = false;

        const elapsedDraw = Math.max(0, (now - drawStartRef.current) / 320);
        const drawEase =
          elapsedDraw >= 1 ? 1 : 1 - Math.pow(1 - elapsedDraw, 3);

        ctx.clearRect(0, 0, w, h);

        if (!st.transparentBackdrop) {
          // Deep Pixel-Noir Sector 09 Backdrop
          const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
          bgGrad.addColorStop(0, '#05080F');
          bgGrad.addColorStop(0.68, isElena ? '#08131D' : '#091019');
          bgGrad.addColorStop(1, '#04070B');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, w, h);

          ctx.strokeStyle = isElena
            ? 'rgba(46, 196, 182, 0.055)'
            : 'rgba(255, 243, 176, 0.045)';
          ctx.lineWidth = 1;
          for (let gx = 0; gx < w; gx += 20) {
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, h);
            ctx.stroke();
          }
          for (let gy = 0; gy < h; gy += 20) {
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.lineTo(w, gy);
            ctx.stroke();
          }
        }

        // Subtle Overhead Warm-White / Teal Flashlight Cone Wash
        const beamWash = ctx.createRadialGradient(
          w * 0.42,
          14,
          6,
          w * 0.5,
          h * 0.52,
          h * 0.72,
        );
        beamWash.addColorStop(
          0,
          isElena
            ? 'rgba(46, 196, 182, 0.14)'
            : 'rgba(255, 243, 176, 0.14)',
        );
        beamWash.addColorStop(
          0.55,
          isElena
            ? 'rgba(255, 243, 176, 0.06)'
            : 'rgba(46, 196, 182, 0.06)',
        );
        beamWash.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = beamWash;
        ctx.fillRect(0, 0, w, h);

        const tier = isDossier
          ? 'FINE'
          : getOperativeHealthTier(st.hp, st.maxHp);
        const isCaution = tier === 'CAUTION';
        const isDanger = tier === 'DANGER';
        const statusHex =
          tier === 'FINE'
            ? isElena
              ? '#2EC4B6'
              : '#FFF3B0'
            : tier === 'CAUTION'
              ? '#F4A261'
              : '#D90429';
        const rgb =
          statusHex === '#D90429'
            ? '217, 4, 41'
            : statusHex === '#F4A261'
              ? '244, 162, 97'
              : statusHex === '#FFF3B0'
                ? '255, 243, 176'
                : '46, 196, 182';

        const footY = isDossier
          ? Math.round(h - DOSSIER_FOOT_MARGIN_PX)
          : h - 20;
        const centerX = Math.round(w / 2);
        const sprSize = isDossier
          ? Math.round(h * DOSSIER_SPRITE_HEIGHT_RATIO)
          : Math.round(98 * 1.6);

        // Grounded Floor Rim Glow + Oval Contact Shadow Beneath Boots
        const floorGrad = ctx.createRadialGradient(
          centerX,
          footY,
          4,
          centerX,
          footY,
          isDossier ? Math.max(4, Math.round(sprSize * 0.37)) : 64,
        );
        floorGrad.addColorStop(0, `rgba(${rgb}, 0.22)`);
        floorGrad.addColorStop(0.55, 'rgba(46, 196, 182, 0.08)');
        floorGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = floorGrad;
        ctx.beginPath();
        ctx.ellipse(
          centerX,
          footY,
          isDossier ? Math.max(0, Math.round(sprSize * 0.34)) : 58,
          isDossier ? Math.max(0, Math.round(sprSize * 0.072)) : 13,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();

        // Subtle tactical ring on floor
        ctx.strokeStyle = `rgba(${rgb}, 0.34)`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(
          centerX,
          footY,
          isDossier ? Math.max(0, Math.round(sprSize * 0.255)) : 46,
          isDossier ? Math.max(0, Math.round(sprSize * 0.048)) : 8.5,
          0,
          0,
          Math.PI * 2,
        );
        ctx.stroke();

        // Subtle Grounded Oval Contact Shadow directly beneath boots
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.ellipse(
          centerX,
          footY + 1,
          isDossier ? Math.max(0, Math.round(sprSize * 0.175)) : 29,
          isDossier ? Math.max(0, Math.round(sprSize * 0.04)) : 6.8,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();

        // Warm-White / Teal Flashlight Rim-Lighting Backlight Halo behind torso
        const rimHalo = ctx.createRadialGradient(
          centerX,
          h * 0.44,
          8,
          centerX,
          h * 0.44,
          isDossier ? Math.max(8, Math.round(Math.max(w, h) * 0.44)) : 64,
        );
        rimHalo.addColorStop(
          0,
          isDanger
            ? 'rgba(217, 4, 41, 0.24)'
            : isElena
              ? 'rgba(46, 196, 182, 0.20)'
              : 'rgba(255, 243, 176, 0.18)',
        );
        rimHalo.addColorStop(
          0.55,
          isElena
            ? 'rgba(255, 243, 176, 0.08)'
            : 'rgba(46, 196, 182, 0.09)',
        );
        rimHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = rimHalo;
        ctx.fillRect(0, 0, w, h);

        // Render Forward-Facing Grounded IDLE Operative Sprite Sheet (Zero 360° Rotation / Zero Flip)
        const showcaseAssets = ensureShowcaseAssetsLoaded(st.assets);
        const opSheetId = isElena ? 'elena' : 'vance';
        const opRenderer = STANDEE_RENDERERS[opSheetId];
        const showcaseAction = !isDossier && isDanger ? 'HURT' : 'IDLE';
        const activeShowcaseOutfit =
          st.outfitId !== 'standard_issue' ? st.outfitId : undefined;

        const vanceShowcaseStance = !isElena
          ? {
              hp: !isDossier && isDanger ? 20 : 100,
              hurtTimer: !isDossier && isDanger ? 0.2 : 0,
              equippedWeapon:
                activeFigureWeapon === 'unarmed'
                  ? ('pistol_9mm' as EquippedWeapon)
                  : activeFigureWeapon,
              animTime: t,
            }
          : null;
        const elenaShowcaseStance = isElena
          ? {
              hp: !isDossier && isDanger ? 20 : 100,
              hurtTimer: !isDossier && isDanger ? 0.2 : 0,
              equippedWeapon:
                activeFigureWeapon === 'unarmed'
                  ? ('revolver_38' as EquippedWeapon)
                  : activeFigureWeapon,
              animTime: t,
            }
          : null;
        const vanceShowcaseReady =
          vanceShowcaseStance !== null &&
          isVancePrebakedSheetReady(
            resolveVanceStanceFrame(vanceShowcaseStance).sheetKey,
            showcaseAssets,
          );
        const elenaShowcaseReady =
          elenaShowcaseStance !== null &&
          isElenaPrebakedSheetReady(
            resolveElenaStanceFrame(elenaShowcaseStance).sheetKey,
            showcaseAssets,
          );

        const pilot8DirShowcaseReady = canUseVance8DirPilot({
          operativeId: opSheetId,
          equippedWeapon: activeFigureWeapon,
          hp: !isDossier && isDanger ? 20 : 100,
          hurtTimer: 0,
          assets: showcaseAssets,
        });

        if (
          pilot8DirShowcaseReady ||
          vanceShowcaseReady ||
          elenaShowcaseReady ||
          opRenderer.isActionReady(
            showcaseAction,
            showcaseAssets,
            activeShowcaseOutfit,
          )
        ) {
          let frameIndex = 0;
          if (showcaseAction === 'IDLE') {
            const idleSeq = isElena
              ? ELENA_FORWARD_IDLE_FRAMES
              : VANCE_FORWARD_IDLE_FRAMES;
            const idleFps = isElena ? 3.2 : 3.6;
            frameIndex = Math.floor(t * idleFps) % idleSeq.length;
          } else {
            frameIndex = Math.floor(t * 7) % 16;
          }

          const animState: SpriteAnimationState = {
            currentAction: showcaseAction,
            currentFrame: frameIndex,
            timer: 0,
          };

          // Crisp pixel-scaled clean pre-rendered sprite inside containment bay / dossier preview
          void activeFigureWeapon;
          void drawEase;
          const breathWave =
            showcaseAction === 'IDLE' ? Math.sin(t * 2.2) : 0;
          const breathScaleY = 1 + breathWave * 0.011;
          const sprDrawH = Math.round(sprSize * breathScaleY);
          const sprX = Math.round(centerX - sprSize / 2);
          const sprY = Math.round(footY - sprDrawH * (234 / 256));

          const outfitVar = OUTFIT_SPECS[st.outfitId][opSheetId];

          if (pilot8DirShowcaseReady) {
            const showcaseAimAngle = 0.08 * Math.sin(t * 1.4);
            const showcaseHp = !isDossier && isDanger ? 20 : 100;
            const showcaseDrawSize = sprSize * 0.92;
            const showcaseOptics = computeVancePilotOpticsWorld(
              centerX,
              footY,
              showcaseAimAngle,
              {
                operativeId: opSheetId,
                equippedWeapon: activeFigureWeapon,
                drawSize: showcaseDrawSize,
                hp: showcaseHp,
                maxHp: 100,
                flashlightOn: true,
                animTime: t,
                useExplicitAngle: true,
              },
            );
            // Subtle live flashlight cone & tactical laser snapped directly to barrel muzzle
            const mx = showcaseOptics.muzzleWorldX;
            const my = showcaseOptics.muzzleWorldY;
            if (activeFigureWeapon !== 'unarmed') {
              ctx.save();
              const coneLen = Math.max(70, w * 0.55);
              const coneSpread = 0.24;
              const cg = ctx.createRadialGradient(mx, my, 2, mx, my, coneLen);
              cg.addColorStop(
                0,
                isElena
                  ? 'rgba(103, 232, 249, 0.28)'
                  : 'rgba(255, 243, 176, 0.28)',
              );
              cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
              ctx.fillStyle = cg;
              ctx.beginPath();
              ctx.moveTo(mx, my);
              ctx.arc(
                mx,
                my,
                coneLen,
                showcaseAimAngle - coneSpread,
                showcaseAimAngle + coneSpread,
              );
              ctx.closePath();
              ctx.fill();

              ctx.strokeStyle = isElena
                ? 'rgba(34, 211, 238, 0.72)'
                : 'rgba(239, 68, 68, 0.72)';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(mx, my);
              ctx.lineTo(
                mx + Math.cos(showcaseAimAngle) * coneLen,
                my + Math.sin(showcaseAimAngle) * coneLen,
              );
              ctx.stroke();

              // Crisp muzzle emitter dot
              ctx.fillStyle = isElena ? '#A5F3FC' : '#FEF3C7';
              ctx.beginPath();
              ctx.arc(mx, my, 2.4, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
            drawVancePilotWithWeaponSockets(ctx, {
              x: centerX,
              y: footY,
              drawSize: showcaseDrawSize,
              aimAngle: showcaseAimAngle,
              facingRight: true,
              operativeId: opSheetId,
              equippedWeapon: activeFigureWeapon,
              hp: showcaseHp,
              maxHp: 100,
              timeSec: t,
              scaleX: breathScaleY,
              scaleY: breathScaleY,
              flashlightOn: true,
              useExplicitAngle: true,
              assets: showcaseAssets,
            });
          } else if (vanceShowcaseReady && vanceShowcaseStance) {
            drawVancePrebakedFrame(ctx, {
              x: centerX,
              y: footY,
              drawSize: sprSize,
              facingRight: true,
              outfitId: st.outfitId,
              timeSec: t,
              stance: vanceShowcaseStance,
              assets: showcaseAssets,
            });
          } else if (elenaShowcaseReady && elenaShowcaseStance) {
            drawElenaPrebakedFrame(ctx, {
              x: centerX,
              y: footY,
              drawSize: sprSize,
              facingRight: true,
              outfitId: st.outfitId,
              timeSec: t,
              stance: elenaShowcaseStance,
              assets: showcaseAssets,
            });
          } else {
            // Pass 1: Subtle flat translucent rim outline (zero shadowBlur)
            ctx.save();
            ctx.strokeStyle = isDanger ? '#D90429' : outfitVar.rimHex;
            ctx.globalAlpha = 0.28;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(
              centerX,
              Math.round(footY - sprDrawH * 0.46),
              Math.max(10, sprSize * 0.24),
              Math.max(14, sprDrawH * 0.42),
              0,
              0,
              Math.PI * 2,
            );
            ctx.stroke();
            ctx.restore();

            // Pass 2: Crisp baked pixel-art foreground pass (zero shadowBlur)
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            opRenderer.draw(
              ctx,
              animState,
              sprX,
              sprY,
              sprSize,
              sprDrawH,
              showcaseAssets,
              activeShowcaseOutfit,
            );
            ctx.restore();
          }

          // Subtle Dossier Corner Framing Ticks & CRT Scanlines
          if (isDossier) {
            ctx.strokeStyle = isElena
              ? 'rgba(46, 196, 182, 0.34)'
              : 'rgba(255, 243, 176, 0.32)';
            ctx.lineWidth = 1;
            const pad = 4;
            const tick = Math.max(
              6,
              Math.min(9, Math.round(Math.min(w, h) * 0.036)),
            );
            ctx.beginPath();
            ctx.moveTo(pad, pad + tick);
            ctx.lineTo(pad, pad);
            ctx.lineTo(pad + tick, pad);
            ctx.moveTo(w - pad - tick, pad);
            ctx.lineTo(w - pad, pad);
            ctx.lineTo(w - pad, pad + tick);
            ctx.moveTo(pad, h - pad - tick);
            ctx.lineTo(pad, h - pad);
            ctx.lineTo(pad + tick, h - pad);
            ctx.moveTo(w - pad - tick, h - pad);
            ctx.lineTo(w - pad, h - pad);
            ctx.lineTo(w - pad, h - pad - tick);
            ctx.stroke();
          }

          ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
          for (let y = 0; y < h; y += 3) {
            ctx.fillRect(0, y, w, 1);
          }
          raf = requestAnimationFrame(render);
          return;
        }

        drawCharacterLoadingRing(
          ctx,
          centerX,
          h * 0.46,
          Math.max(12, w * 0.12),
          t,
          isElena ? '#22D3EE' : '#F59E0B',
        );
        ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
        for (let y = 0; y < h; y += 3) {
          ctx.fillRect(0, y, w, 1);
        }
        raf = requestAnimationFrame(render);
        return;
      }
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  const isArmed = safeEquippedWeapon !== 'unarmed';
  const activeWeaponName =
    safeEquippedWeapon === 'unarmed'
      ? 'UNARMED'
      : ITEM_REGISTRY[safeEquippedWeapon]?.name ?? 'UNARMED';
  const activeMagBadge =
    safeEquippedWeapon === 'unarmed'
      ? null
      : safeEquippedWeapon === 'smg_infinite'
        ? `${weaponMag}/∞`
        : isFirearmWeapon(safeEquippedWeapon)
          ? `${weaponMag}/${maxMag}`
          : null;

  const holsteredSec = getHolsteredSecondaryWeapon(
    safeEquippedWeapon,
    holsters,
    operativeId,
  );
  const backSlungSec = getPrimaryBackSlingWeapon(
    safeEquippedWeapon,
    holsters,
    inventoryWeapons,
  );
  const displaySecondary = backSlungSec ?? holsteredSec;
  const secondaryShort = displaySecondary
    ? ITEM_REGISTRY[displaySecondary]?.shortName ?? null
    : null;

  if (compactDossier) {
    return (
      <div
        className="flex flex-col items-center gap-2 max-w-full"
        style={{
          width: `${dw}px`,
          fontFamily: DESIGN_TOKENS.fonts.body,
        }}>
        <div
          className={`relative w-full rounded-md overflow-hidden shrink-0 ${
            transparentBackdrop
              ? 'bg-transparent'
              : 'border border-[#1E293B] bg-[#05080F] shadow-[inset_0_0_24px_rgba(0,0,0,0.85)]'
          }`}
          style={{
            width: `${dw}px`,
            height: `${dh}px`,
            maxWidth: '100%',
            aspectRatio: `${dw} / ${dh}`,
          }}>
          <canvas
            ref={canvasRef}
            width={Math.round(dw * dpr)}
            height={Math.round(dh * dpr)}
            style={{
              width: `${dw}px`,
              height: `${dh}px`,
              maxWidth: '100%',
              imageRendering: 'pixelated',
            }}
            className="w-full h-full block"
          />
        </div>

        {/* Sleek ACTIVE SLOT UI Badge beneath clean Briefing sprite */}
        {!hideWeaponBadge && (
          <div className="w-full min-w-[168px] rounded border border-[#1E293B] bg-[#06090F] px-2.5 py-1.5 flex flex-col gap-1.5">
            <div className="flex items-start gap-2">
              <div className="w-8 h-8 rounded bg-[#0C121C] border border-[#1E293B] flex items-center justify-center shrink-0 mt-0.5">
                {isArmed ? (
                  <ProceduralItemIcon itemId={safeEquippedWeapon} size={22} />
                ) : (
                  <HudMiniIcon kind="lock" size={14} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div
                  className="text-[10px] font-bold tracking-wider text-[#22D3EE] whitespace-normal break-words leading-snug"
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  ACTIVE SLOT{activeMagBadge ? ` • ${activeMagBadge}` : ''}
                </div>
                <div className="text-[12px] font-semibold text-[#F8FAFC] whitespace-normal break-words leading-snug">
                  {activeWeaponName}
                </div>
              </div>
            </div>

            {displaySecondary && secondaryShort && (
              <div
                className="pt-1 border-t border-[#1E293B] flex flex-wrap items-center justify-between gap-1.5 text-[10.5px] text-[#94A3B8]"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                <span className="font-semibold tracking-wider">
                  {backSlungSec ? 'BACK SLING' : 'SECONDARY'}
                </span>
                <span className="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded bg-[#0C121C] border border-[#1E293B] text-[#CBD5E1] font-semibold whitespace-normal break-words leading-snug">
                  <ProceduralItemIcon itemId={displaySecondary} size={14} />
                  <span>{secondaryShort}</span>
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="w-full h-full flex-1 min-h-0 bg-[#0B1018] border border-[#1E293B] rounded p-2.5 flex flex-col justify-between items-center gap-2"
      style={{fontFamily: DESIGN_TOKENS.fonts.body}}>
      <div
        className="w-full shrink-0 flex items-center justify-between gap-2 text-[11px] font-semibold tracking-wider text-[#94A3B8]"
        style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
        <span>CONTAINMENT BAY</span>
        <span className="whitespace-normal break-words text-right">
          {operativeId === 'elena'
            ? 'DR. ROSTOVA • BIO-SCI'
            : 'VANCE • RECON-01'}
        </span>
      </div>

      {/* Centered 180px x 220px Illuminated Containment Bay */}
      <div className="my-auto flex items-center justify-center w-[180px] h-[220px] max-w-full aspect-[180/220] overflow-hidden rounded border border-[#1E293B] bg-[#06090F] shadow-[inset_0_0_24px_rgba(34,211,238,0.07)] shrink-0">
        <canvas
          ref={canvasRef}
          width={180}
          height={220}
          style={{
            imageRendering: 'pixelated',
            width: '100%',
            height: '100%',
          }}
          className="block"
        />
      </div>

      {/* Sleek ACTIVE SLOT Badge + Optional BACK SLING / SECONDARY Pill beneath clean sprite */}
      <div className="w-full shrink-0 pt-2 border-t border-[#1E293B] flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2 min-w-0 flex-1">
            <div className="w-9 h-9 rounded bg-[#06090F] border border-[#1E293B] flex items-center justify-center shrink-0">
              {isArmed ? (
                <ProceduralItemIcon itemId={safeEquippedWeapon} size={26} />
              ) : (
                <HudMiniIcon kind="lock" size={16} />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div
                className="text-[10.5px] font-bold text-[#22D3EE] tracking-wider whitespace-normal break-words leading-snug"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                {isArmed ? 'ACTIVE SLOT' : 'HANDS EMPTY'}
                {activeMagBadge ? ` • ${activeMagBadge}` : ''}
              </div>
              <div className="text-[13px] font-semibold text-[#F8FAFC] whitespace-normal break-words leading-snug">
                {activeWeaponName}
              </div>
            </div>
          </div>

          <span
            className={`px-2 py-0.5 rounded text-[11px] font-bold border shrink-0 ${
              isArmed
                ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#22D3EE]'
                : 'bg-[#06090F] border-[#1E293B] text-[#94A3B8]'
            }`}
            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
            {isArmed ? 'DRAWN' : 'UNARMED'}
          </span>
        </div>

        {displaySecondary && secondaryShort && (
          <div
            className="flex flex-wrap items-center justify-between gap-2 px-2 py-1 rounded bg-[#06090F] border border-[#1E293B] text-[10.5px] text-[#94A3B8]"
            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
            <span className="font-semibold tracking-wider">
              {backSlungSec ? 'BACK SLING' : 'SECONDARY'}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#CBD5E1] font-semibold whitespace-normal break-words leading-snug">
              <ProceduralItemIcon itemId={displaySecondary} size={15} />
              <span>{secondaryShort}</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export const CastPortrait128Canvas: React.FC<{
  castId: CharacterCastId;
  assets?: Record<string, HTMLImageElement | null>;
  className?: string;
}> = ({castId, assets, className}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const assetsRef = useRef(assets);
  assetsRef.current = assets;

  useEffect(() => {
    void preloadMissingCharacterAssets(assetsRef.current);
    let raf = 0;
    const render = (now: number) => {
      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        ctx.clearRect(0, 0, 128, 128);
        const entry = MISSING_CAST_ASSETS[castId];
        const ready = drawPixelCharacterPortrait128(ctx, {
          urlOrCastId: castId,
          x: 0,
          y: 0,
          size: 128,
          cover: false,
          timeSec: now / 1000,
          accentColor: entry.accentColor,
          assets: assetsRef.current,
        });
        if (ready) {
          return;
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [castId]);

  return (
    <canvas
      ref={canvasRef}
      width={128}
      height={128}
      style={{imageRendering: 'pixelated'}}
      className={className ?? 'w-28 h-28 sm:w-32 sm:h-32 block'}
    />
  );
};
