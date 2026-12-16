import {Home, Shield} from 'lucide-react';
import React, {useEffect, useRef, useState} from 'react';
import {getConfig, sanitizeDialogueAndHudText} from '../constants';
import {
  clamp,
  formatTime,
  gameAudio,
  useOverlayFocusNavigation,
} from '../utils/helper';
import {getBakedOutfitImage} from '../utils/outfitPaletteBaker';
import {
  DEATH_CAUSE_REGISTRY,
  formatHazardSourceBadge,
} from './deathSystem';
import {getLocaleNarrativePack} from './i18n/narrativeRegistry';
import {KaraokeSubtitle} from './KaraokeSubtitle';
import {useLocalization} from './localizationDirector';
import {OPERATIVE_SPECS} from './operatives';
import {FACILITY_ROOMS} from './rooms';
import {
  ensureGameAssetsLoaded,
  renderEnemySprite,
  renderOperativeSprite,
} from './standeeSprites';
import {
  DeathBossSubtype,
  DeathRecord,
  DialogueSpeaker,
  EquippedWeapon,
  SavedRunSnapshot,
} from './types';
import {voiceDirector} from './voiceDirector';

interface DeathSceneOverlayProps {
  deathRecord: DeathRecord;
  savedSnapshot: SavedRunSnapshot | null;
  assets?: Record<string, HTMLImageElement | null>;
  isDevSandbox?: boolean;
  isSandboxPreview?: boolean;
  onReturnToSandbox?: () => void;
  onDevSafeReset?: () => void;
  onLoadLastSave: () => void;
  onRetryMission: () => void;
  onReturnToMainMenu: () => void;
  onPushSubtitle: (speaker: DialogueSpeaker, text: string) => void;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function easeInQuad(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c;
}

function getWeaponAssetKey(weapon: EquippedWeapon): string {
  switch (weapon) {
    case 'revolver_38':
      return 'revolver_38_icon';
    case 'shotgun_riot':
      return 'riot_shotgun_icon';
    case 'magnum_44':
      return 'heavy_magnum_icon';
    case 'smg_compact':
    case 'smg_infinite':
      return 'tactical_smg_icon';
    case 'grenade_launcher':
      return 'grenade_launcher_icon';
    case 'combat_knife':
    case 'vibro_blade':
      return 'combat_knife_icon';
    case 'stun_baton':
    case 'overcharged_baton':
      return 'arc_stun_baton_icon';
    default:
      return 'pistol_9mm';
  }
}

/**
 * Draws a tumbled/rolling tactical flashlight on the floor with optional cracked lens & flickering beam cone.
 */
function drawFloorFlashlight(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  beamIntensity: number,
  cracked: boolean,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  if (beamIntensity > 0.02) {
    const beamLen = 290;
    const grad = ctx.createRadialGradient(12, 0, 3, 12, 0, beamLen);
    grad.addColorStop(0, `rgba(255, 243, 176, ${0.44 * beamIntensity})`);
    grad.addColorStop(0.55, `rgba(255, 243, 176, ${0.14 * beamIntensity})`);
    grad.addColorStop(1, 'rgba(255, 243, 176, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(beamLen, -82);
    ctx.lineTo(beamLen, 82);
    ctx.lineTo(10, 2);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-10, -3.5, 20, 7, 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = beamIntensity > 0.05 ? '#FFF3B0' : '#334155';
  ctx.fillRect(8, -3.2, 3.2, 6.4);

  if (cracked) {
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(18, -6);
    ctx.moveTo(11, 0);
    ctx.lineTo(19, 4);
    ctx.moveTo(13, -3);
    ctx.lineTo(15, 6);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws the dropped weapon asset with sputtering laser sight beside the fallen operative.
 */
function drawDroppedWeaponAsset(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  weapon: EquippedWeapon,
  isElena: boolean,
  t: number,
  assets: Record<string, HTMLImageElement | null>,
) {
  const key = getWeaponAssetKey(weapon);
  const img = assets[key];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.12);

  if (img && img.complete && img.naturalWidth > 0) {
    const drawH = 26;
    const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    const drawW = drawH * aspect;
    ctx.shadowColor = '#05070A';
    ctx.shadowBlur = 4;
    ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
    ctx.shadowBlur = 0;
  }

  // Sputtering laser sight line across floor
  const laserFlicker = Math.sin(t * 33) > -0.25 ? 0.85 : 0.14;
  const laserCol = isElena ? '103, 232, 249' : '255, 36, 66';
  const lGrad = ctx.createLinearGradient(14, 1, 260, 1);
  lGrad.addColorStop(0, `rgba(${laserCol}, ${laserFlicker})`);
  lGrad.addColorStop(1, `rgba(${laserCol}, 0)`);
  ctx.strokeStyle = lGrad;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(14, 1);
  ctx.lineTo(260, 1);
  ctx.stroke();
  ctx.fillStyle = `rgba(${laserCol}, ${laserFlicker})`;
  ctx.beginPath();
  ctx.arc(14, 1, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws the live facility room background texture & architectural prop assets
 * matching the operative's actual death room (`1F` / `B1` / `B2` / Safe Room).
 */
function drawDefeatRoomEnvironment(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  record: DeathRecord,
  assets: Record<string, HTMLImageElement | null>,
) {
  const roomDef = FACILITY_ROOMS[record.roomId];
  const bgKey =
    roomDef?.isSafeRoom && record.roomId !== 'b2_elevator'
      ? 'safe_room_sanctuary_bg'
      : record.floor === 'B2'
        ? 'floor_b2_bio_reactor_bg'
        : record.floor === 'B1'
          ? 'floor_b1_containment_bg'
          : 'floor_1f_upper_facility_bg';
  const bgImg = assets[bgKey];
  const floorY = h * 0.8;

  // Atmospheric dark corridor backdrop
  const wallGrad = ctx.createLinearGradient(0, 0, 0, h);
  wallGrad.addColorStop(0, '#04060A');
  wallGrad.addColorStop(0.65, '#091019');
  wallGrad.addColorStop(1, '#05080D');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(-20, -20, w + 40, h + 40);

  // Real 16:9 Facility Floor Texture fitted cleanly onto perspective floor & lower wall
  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = 0.62;
    const aspect = getConfig('assetFloorBgAspectRatio');
    const drawW = w + 40;
    const drawH = drawW / aspect;
    ctx.drawImage(bgImg, -20, h - drawH * 0.78, drawW, drawH);
    ctx.restore();

    // Depth atmospheric shadow gradient over upper wall horizon
    const depthVig = ctx.createLinearGradient(0, 0, 0, floorY + 24);
    depthVig.addColorStop(0, 'rgba(4, 6, 10, 0.94)');
    depthVig.addColorStop(0.52, 'rgba(6, 10, 16, 0.62)');
    depthVig.addColorStop(1, 'rgba(8, 12, 20, 0.25)');
    ctx.fillStyle = depthVig;
    ctx.fillRect(-20, -20, w + 40, floorY + 44);
  }

  // Real Facility Architectural Props in shadowed background
  if (record.floor === 'B2' || record.roomId.includes('cryo')) {
    const podImg = assets['cryo_containment_pod'];
    if (podImg && podImg.complete && podImg.naturalWidth > 0) {
      const ph = 152;
      const pw = ph * getConfig('assetCryoPodAspectRatio');
      ctx.save();
      ctx.globalAlpha = 0.52;
      ctx.drawImage(podImg, 48, floorY - ph + 14, pw, ph);
      ctx.drawImage(podImg, w - pw - 52, floorY - ph + 14, pw, ph);
      ctx.restore();
    }
  } else if (roomDef?.isSafeRoom) {
    const crtImg = assets['crt_save_terminal'];
    if (crtImg && crtImg.complete && crtImg.naturalWidth > 0) {
      const ch = 108;
      const cw = ch * getConfig('assetCrtTerminalAspectRatio');
      ctx.save();
      ctx.globalAlpha = 0.56;
      ctx.drawImage(crtImg, 64, floorY - ch + 10, cw, ch);
      ctx.restore();
    }
  } else {
    const lockImg = assets['steel_supply_locker'];
    if (lockImg && lockImg.complete && lockImg.naturalWidth > 0) {
      const lh = 148;
      const lw = lh * getConfig('assetSteelSupplyLockerAspectRatio');
      ctx.save();
      ctx.globalAlpha = 0.48;
      ctx.drawImage(lockImg, 54, floorY - lh + 10, lw, lh);
      ctx.drawImage(lockImg, w - lw - 54, floorY - lh + 10, lw, lh);
      ctx.restore();
    }
  }

  // Subtle floor horizon rule & emergency lamp flicker
  const cause = record.deathCauseType;
  const lampX = w * 0.5;
  const lampY = 18;
  const flickerWave =
    0.58 +
    0.42 *
      Math.sin(t * 13.5) *
      Math.cos(t * 5.3) *
      (Math.sin(t * 29) > -0.65 ? 1 : 0.22);
  const blackoutDim =
    cause === 'blind_crawler' && t > 1.45
      ? Math.max(0.22, 1 - (t - 1.45) * 0.9)
      : 1;
  const lampAlpha = clamp(flickerWave * blackoutDim, 0.12, 1);

  const isAmberMix =
    cause === 'armored_riot_husk' || cause === 'blind_crawler';
  const coneRgb =
    cause === 'acid_spitter'
      ? '132, 204, 22'
      : isAmberMix && Math.sin(t * 7) > 0.2
        ? '244, 162, 97'
        : '217, 4, 41';

  const coneGrad = ctx.createRadialGradient(
    lampX,
    lampY,
    6,
    lampX,
    floorY - 10,
    w * 0.44,
  );
  coneGrad.addColorStop(0, `rgba(${coneRgb}, ${0.42 * lampAlpha})`);
  coneGrad.addColorStop(0.55, `rgba(${coneRgb}, ${0.14 * lampAlpha})`);
  coneGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(lampX - 24, lampY);
  ctx.lineTo(lampX + 24, lampY);
  ctx.lineTo(lampX + 275, floorY + 45);
  ctx.lineTo(lampX - 275, floorY + 45);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  ctx.fillRect(lampX - 22, 0, 44, 16);
  ctx.strokeRect(lampX - 22, 0, 44, 16);
  ctx.fillStyle = `rgba(${coneRgb}, ${0.5 + 0.5 * lampAlpha})`;
  ctx.beginPath();
  ctx.roundRect(lampX - 13, 12, 26, 8, 3);
  ctx.fill();
}

/**
 * Renders the top-right CRT Portrait Telemetry Inset using the real operative portrait asset.
 */
function drawDefeatPortraitTelemetryInset(
  ctx: CanvasRenderingContext2D,
  w: number,
  t: number,
  record: DeathRecord,
  assets: Record<string, HTMLImageElement | null>,
) {
  const isElena = record.operativeId === 'elena';
  const portraitKey = isElena ? 'elena_hud_portrait' : 'vance_hud_portrait';
  const pImg = getBakedOutfitImage(
    portraitKey,
    assets,
    record.outfitId ?? 'standard_issue',
    record.operativeId,
  );
  const boxW = 92;
  const boxH = 104;
  const bx = w - boxW - 18;
  const by = 16;

  ctx.save();
  ctx.fillStyle = 'rgba(7, 9, 14, 0.92)';
  ctx.strokeStyle = '#D90429';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 5);
  ctx.fill();
  ctx.stroke();

  if (pImg) {
    const sw =
      typeof HTMLCanvasElement !== 'undefined' && pImg instanceof HTMLCanvasElement
        ? pImg.width
        : (pImg as HTMLImageElement).naturalWidth;
    const sh =
      typeof HTMLCanvasElement !== 'undefined' && pImg instanceof HTMLCanvasElement
        ? pImg.height
        : (pImg as HTMLImageElement).naturalHeight;
    if (sw > 0 && sh > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(bx + 3, by + 16, boxW - 6, boxH - 34, 3);
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      ctx.filter = 'saturate(0.45) contrast(1.18) brightness(0.86)';
      const pAspect = sw / Math.max(1, sh);
      const drawW = boxW - 6;
      const drawH = drawW / pAspect;
      ctx.drawImage(pImg, bx + 3, by + 14, drawW, drawH);
      ctx.filter = 'none';

      // Crimson flatline wash & CRT glitch lines across portrait
      ctx.fillStyle = 'rgba(217, 4, 41, 0.24)';
      ctx.fillRect(bx + 3, by + 16, boxW - 6, boxH - 34);
      const gy = by + 18 + ((t * 58) % (boxH - 38));
      ctx.fillStyle = 'rgba(255, 243, 176, 0.28)';
      ctx.fillRect(bx + 3, gy, boxW - 6, 2);
      ctx.restore();
    }
  }

  ctx.fillStyle = '#FF4D6D';
  ctx.font = "bold 8.5px 'Share Tech Mono', monospace";
  ctx.textAlign = 'center';
  ctx.fillText('94.8 MHz • DOWN', bx + boxW * 0.5, by + 11);
  ctx.fillStyle = '#FCA5A5';
  ctx.fillText(
    isElena ? 'DR. E. ROSTOVA' : 'MARCUS VANCE',
    bx + boxW * 0.5,
    by + boxH - 6,
  );
  ctx.restore();
}

/**
 * Renders the complete 60 FPS Enemy-Specific 2D Death Vignette Scene using ONLY real
 * room backdrops, `renderOperativeSprite` (`SpriteRenderer`), `renderEnemySprite` (`SpriteRenderer`),
 * and real high-res portraits (ZERO stick-figure or block-shape placeholders!).
 */
function renderDeathVignetteFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  record: DeathRecord,
  externalAssets?: Record<string, HTMLImageElement | null>,
) {
  const assets = ensureGameAssetsLoaded(externalAssets);
  const cause = record.deathCauseType;
  const floorY = h * 0.8;
  const outfitId = record.outfitId ?? 'standard_issue';
  const isElena = record.operativeId === 'elena';
  const opSize = isElena ? 115 : 120;

  // Camera shake on heavy impacts
  let shakeX = 0;
  let shakeY = 0;
  if (cause === 'armored_riot_husk' && t >= 0.92 && t <= 1.55) {
    const decay = 1 - (t - 0.92) / 0.63;
    shakeX = Math.sin(t * 95) * 10 * decay;
    shakeY = Math.cos(t * 82) * 8 * decay;
  } else if (cause === 'bio_warden' && t >= 1.18 && t <= 1.85) {
    const decay = 1 - (t - 1.18) / 0.67;
    shakeX = Math.sin(t * 105) * 12 * decay;
    shakeY = Math.cos(t * 88) * 9 * decay;
  } else if (cause === 'blind_crawler' && t >= 0.82 && t <= 1.25) {
    const decay = 1 - (t - 0.82) / 0.43;
    shakeX = Math.sin(t * 80) * 6 * decay;
    shakeY = Math.cos(t * 74) * 5 * decay;
  }

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(shakeX, shakeY);

  // 1. Live Facility Floor Backdrop + Props + Emergency Lighting
  drawDefeatRoomEnvironment(ctx, w, h, t, record, assets);

  // Expanding crimson blood / caustic acid pool beneath collapse point
  const poolExpand = easeOutCubic(clamp((t - 0.85) / 1.4, 0, 1));
  if (poolExpand > 0.01) {
    ctx.fillStyle =
      cause === 'acid_spitter'
        ? 'rgba(132, 204, 22, 0.38)'
        : 'rgba(153, 8, 30, 0.68)';
    ctx.beginPath();
    ctx.ellipse(
      w * 0.48,
      floorY + 14,
      Math.max(4, 18 + poolExpand * 68),
      Math.max(2, 4 + poolExpand * 10),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  // ===========================================================================
  // VIGNETTE 1: KILLED BY BIO-HUSK (Real BioHusk Swarm + Empty Click + Dropped Flashlight)
  // ===========================================================================
  if (cause === 'bio_husk') {
    const swarmIn = easeOutCubic(clamp(t / 1.05, 0, 1));
    const deathElapsed = Math.max(0, t - 0.18);
    const huskCycleA = (t % 1.45) < 0.95 ? 'ATTACK' : 'RUN';
    const huskCycleB = ((t + 0.55) % 1.55) < 1.05 ? 'ATTACK' : 'WALK';

    if (t >= 0.12 && t <= 0.62) {
      ctx.save();
      ctx.globalAlpha = 1 - (t - 0.12) / 0.5;
      ctx.fillStyle = '#FFF3B0';
      ctx.font = "bold 11px 'Share Tech Mono', monospace";
      ctx.fillText('*CLICK • EMPTY*', w * 0.5, floorY - 118);
      ctx.restore();
    }

    renderEnemySprite(ctx, {
      variant: 'husk',
      x: lerp(w * 0.18, w * 0.35, swarmIn),
      y: floorY + 8,
      drawSize: 118,
      action: swarmIn < 0.68 ? 'WALK' : huskCycleA,
      facingRight: true,
      rimColor: '#D90429',
      timeSec: t,
      assets,
    });
    renderEnemySprite(ctx, {
      variant: 'husk',
      x: lerp(w * 0.8, w * 0.57, swarmIn),
      y: floorY + 6,
      drawSize: 122,
      action: swarmIn < 0.68 ? 'WALK' : huskCycleB,
      facingRight: false,
      rimColor: '#D90429',
      timeSec: t + 0.6,
      assets,
    });

    renderOperativeSprite(ctx, {
      operativeId: record.operativeId,
      outfitId,
      x: w * 0.45,
      y: floorY + 12,
      drawSize: opSize,
      action: 'DEATH',
      isDying: true,
      deathElapsedSec: deathElapsed,
      facingRight: true,
      equippedWeapon: undefined,
      hitFlash: t >= 0.2 && t <= 0.55,
      rimColor: '#FF4D6D',
      timeSec: t,
      assets,
    });

    renderEnemySprite(ctx, {
      variant: 'husk',
      x: lerp(w * 0.74, w * 0.52, swarmIn),
      y: floorY + 18,
      drawSize: 124,
      action: (t % 1.35) < 0.9 ? 'ATTACK' : 'RUN',
      facingRight: false,
      rimColor: '#FF2442',
      timeSec: t + 1.2,
      assets,
    });

    if (t >= 0.52) {
      const rollProg = easeOutCubic(clamp((t - 0.52) / 0.9, 0, 1));
      const fx = lerp(w * 0.47, w * 0.67, rollProg);
      const bounce =
        t < 1.15 ? Math.abs(Math.sin((t - 0.52) * 14)) * (1 - rollProg) * 14 : 0;
      const fy = floorY + 14 - bounce;
      const fang = lerp(-0.4, 0.14, rollProg) + (1 - rollProg) * 2.2;
      const cracked = t >= 1.05;
      const beamFlicker = cracked
        ? Math.sin(t * 37) > 0.25
          ? 0.28
          : 0.04
        : 0.85;
      drawFloorFlashlight(ctx, fx, fy, fang, beamFlicker, cracked);
    }
  }

  // ===========================================================================
  // VIGNETTE 2: KILLED BY BLIND CRAWLER (Real BlindCrawler Vent Pounce + Blackout)
  // ===========================================================================
  else if (cause === 'blind_crawler') {
    const ventOpen = t >= 0.15;
    ctx.save();
    ctx.fillStyle = '#070A10';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.6;
    ctx.fillRect(w * 0.54, 0, 86, 18);
    ctx.strokeRect(w * 0.54, 0, 86, 18);
    if (ventOpen) {
      ctx.translate(w * 0.54, 18);
      ctx.rotate(Math.min(1.15, (t - 0.15) * 4.5));
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(0, 0, 82, 7);
    }
    ctx.restore();

    if (t < 0.55) {
      const sweepAng =
        t < 0.25 ? Math.PI - 0.25 : -0.35 + Math.sin(t * 18) * 0.3;
      drawFloorFlashlight(
        ctx,
        w * 0.46 + (t < 0.25 ? -18 : 18),
        floorY - 68,
        sweepAng,
        0.95,
        false,
      );
    } else {
      const wildT = clamp((t - 0.55) / 0.65, 0, 1);
      const fx = lerp(w * 0.5, w * 0.72, easeOutCubic(wildT));
      const fy = lerp(floorY - 40, floorY + 12, easeOutCubic(wildT));
      const wildAng = lerp(-1.15, -0.38, easeOutCubic(wildT));
      const fadeOut =
        t < 1.25 ? 0.9 : Math.sin(t * 42) > 0.65 ? 0.14 : 0.01;
      drawFloorFlashlight(ctx, fx, fy, wildAng, fadeOut, t >= 1.05);
    }

    renderOperativeSprite(ctx, {
      operativeId: record.operativeId,
      outfitId,
      x: w * 0.45,
      y: floorY + 12,
      drawSize: opSize,
      action: 'DEATH',
      isDying: true,
      deathElapsedSec: Math.max(0, t - 0.2),
      facingRight: true,
      equippedWeapon: undefined,
      hitFlash: t >= 0.32 && t <= 0.65,
      rimColor: '#F4A261',
      timeSec: t,
      assets,
    });

    const dropT = easeInQuad(clamp((t - 0.15) / 0.32, 0, 1));
    const cx = lerp(w * 0.58, w * 0.49, dropT);
    const cy = lerp(96, floorY + 8, dropT);
    const crawlerAct =
      dropT < 1 ? 'RUN' : (t % 1.35) < 0.9 ? 'ATTACK' : 'RUN';
    renderEnemySprite(ctx, {
      variant: 'blind_crawler',
      x: cx,
      y: cy,
      drawSize: 118,
      action: crawlerAct,
      facingRight: false,
      glowingEyes: true,
      rimColor: '#F4A261',
      timeSec: t,
      assets,
    });
  }

  // ===========================================================================
  // VIGNETTE 3: KILLED BY ACID SPITTER (Real AcidSpitter + Mist + ECG Flatline)
  // ===========================================================================
  else if (cause === 'acid_spitter') {
    const spitterCycle = t % 1.75;
    const spitterAction = spitterCycle < 1.15 ? 'ATTACK' : 'WALK';
    const spitterX = w * 0.65 - Math.sin(t * 1.4) * 12;

    renderEnemySprite(ctx, {
      variant: 'acid_spitter',
      x: spitterX,
      y: floorY + 10,
      drawSize: 136,
      action: spitterAction,
      facingRight: false,
      rimColor: '#A7F432',
      timeSec: t,
      assets,
    });

    // Periodic corrosive bile arcs from spitter toward the fallen operative
    if (spitterCycle < 0.92) {
      const arcU = spitterCycle / 0.92;
      const sx = spitterX - 24;
      const sy = floorY - 72;
      const tx = w * 0.45;
      const ty = floorY + 4;
      for (let p = 0; p < 5; p++) {
        const u = clamp(arcU - p * 0.06, 0, 1);
        const bx = lerp(sx, tx, u);
        const by = lerp(sy, ty, u) - Math.sin(u * Math.PI) * 34;
        ctx.fillStyle = `rgba(167, 244, 50, ${(1 - p * 0.18) * 0.9})`;
        ctx.beginPath();
        ctx.arc(bx, by, Math.max(1.5, 4.5 - p * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    renderOperativeSprite(ctx, {
      operativeId: record.operativeId,
      outfitId,
      x: w * 0.43,
      y: floorY + 12,
      drawSize: opSize,
      action: 'DEATH',
      isDying: true,
      deathElapsedSec: Math.max(0, t - 0.18),
      facingRight: true,
      equippedWeapon: undefined,
      rimColor: '#84CC16',
      hitFlash: t >= 0.25 && t <= 0.55,
      timeSec: t,
      assets,
    });

    for (let i = 0; i < 14; i++) {
      const cycle = (t * 0.9 + i * 0.21) % 1;
      const mx = w * 0.34 + ((i * 29) % 190) + Math.sin(t * 2 + i) * 10;
      const my = floorY + 8 - cycle * 88;
      const rad = Math.max(2, (1 - cycle) * 18);
      ctx.fillStyle = `rgba(132, 204, 22, ${(1 - cycle) * 0.24})`;
      ctx.beginPath();
      ctx.arc(mx, my, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    const monX = 28;
    const monY = h - 78;
    const monW = 178;
    const monH = 54;
    ctx.save();
    ctx.fillStyle = 'rgba(7, 11, 18, 0.92)';
    ctx.strokeStyle = t > 1.15 ? '#D90429' : '#84CC16';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(monX, monY, monW, monH, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = t > 1.15 ? '#D90429' : '#BEF264';
    ctx.font = "bold 9px 'Share Tech Mono', monospace";
    ctx.fillText(
      t > 1.15 ? 'BIO TRACE • 0 BPM [FLATLINE]' : 'TOXIN CORROSION • CRIT',
      monX + 8,
      monY + 13,
    );

    ctx.strokeStyle = t > 1.15 ? '#D90429' : '#2EC4B6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const traceMidY = monY + 36;
    for (let px = 0; px <= monW - 16; px += 4) {
      let py = traceMidY;
      if (t <= 1.15) {
        const phase = (px + t * 140) % 44;
        if (phase > 18 && phase < 23) py -= 12;
        else if (phase >= 23 && phase < 28) py += 9;
      }
      if (px === 0) ctx.moveTo(monX + 8 + px, py);
      else ctx.lineTo(monX + 8 + px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  // ===========================================================================
  // VIGNETTE 4: KILLED BY ARMORED RIOT-HUSK (Real RiotHusk Slam + Impact Sparks)
  // ===========================================================================
  else if (cause === 'armored_riot_husk') {
    const stepIn = easeOutCubic(clamp(t / 0.55, 0, 1));
    const rx = lerp(w * 0.68, w * 0.54, stepIn);
    const riotAction =
      stepIn < 0.85 ? 'RUN' : (t % 1.65) < 1.0 ? 'ATTACK' : 'WALK';

    renderOperativeSprite(ctx, {
      operativeId: record.operativeId,
      outfitId,
      x: w * 0.42,
      y: floorY + 12,
      drawSize: opSize,
      action: 'DEATH',
      isDying: true,
      deathElapsedSec: Math.max(0, t - 0.22),
      facingRight: true,
      equippedWeapon: undefined,
      hitFlash: t >= 0.3 && t <= 0.62,
      rimColor: '#F4A261',
      timeSec: t,
      assets,
    });

    renderEnemySprite(ctx, {
      variant: 'armored_riot_husk',
      x: rx,
      y: floorY + 12,
      drawSize: 140,
      action: riotAction,
      facingRight: false,
      rimColor: '#F4A261',
      timeSec: t,
      assets,
    });

    const sparkCycle = (t - 0.45) % 1.65;
    if (t >= 0.45 && sparkCycle >= 0 && sparkCycle <= 0.72) {
      const spProg = sparkCycle / 0.72;
      for (let s = 0; s < 14; s++) {
        const ang = -Math.PI + (s / 13) * Math.PI;
        const dist = 12 + spProg * (52 + (s % 4) * 18);
        const sx = w * 0.45 + Math.cos(ang) * dist;
        const sy = floorY - 4 + Math.sin(ang) * dist * 0.45;
        ctx.fillStyle = s % 2 === 0 ? '#FFF3B0' : '#F4A261';
        ctx.globalAlpha = Math.max(0, 1 - spProg);
        ctx.beginPath();
        ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  // ===========================================================================
  // VIGNETTE 5: KILLED BY THE BIO-WARDEN (Real BioWarden + Collar Arc + CRT Static)
  // ===========================================================================
  else if (cause === 'bio_warden') {
    const wardenX = lerp(
      w * 0.64,
      w * 0.54,
      easeOutCubic(clamp(t / 0.48, 0, 1)),
    );
    const wardenAction = (t % 1.8) < 1.15 ? 'ATTACK' : 'WALK';

    renderEnemySprite(ctx, {
      variant: 'bio_warden',
      x: wardenX,
      y: floorY + 14,
      drawSize: 158,
      action: wardenAction,
      facingRight: false,
      collarShocked: true,
      glowingEyes: true,
      rimColor: '#2EC4B6',
      timeSec: t,
      assets,
    });

    renderOperativeSprite(ctx, {
      operativeId: record.operativeId,
      outfitId,
      x: wardenX - 60,
      y: floorY + 12,
      drawSize: opSize,
      action: 'DEATH',
      isDying: true,
      deathElapsedSec: Math.max(0, t - 0.22),
      facingRight: true,
      equippedWeapon: undefined,
      hitFlash: t >= 0.3 && t <= 0.62,
      rimColor: '#D90429',
      timeSec: t,
      assets,
    });

    if (t >= 0.55) {
      const staticSurge =
        t < 1.15 ? 0.52 - (t - 0.55) * 0.55 : 0.1 + 0.08 * Math.sin(t * 27);
      ctx.save();
      for (let band = 0; band < 16; band++) {
        const by = (band * 23 + Math.floor(t * 190)) % h;
        const bh = 3 + (band % 4) * 3;
        const bx = Math.sin(t * 95 + band) * 18;
        ctx.fillStyle =
          band % 2 === 0
            ? `rgba(217, 4, 41, ${staticSurge})`
            : `rgba(226, 232, 240, ${staticSurge * 0.45})`;
        ctx.fillRect(bx, by, w, bh);
      }
      ctx.restore();
    }
  }

  // ===========================================================================
  // VIGNETTE 6: KILLED BY BOSS (Real Goliath / Botanical Hydra / Apex Bio-Warden / Zero Hour)
  // ===========================================================================
  else {
    const subtype: DeathBossSubtype =
      record.bossSubtype ?? 'subject_04_goliath';

    // Rotating Crimson Facility Klaxon Beams
    const klaxonAngle = t * 2.8;
    for (const kx of [w * 0.16, w * 0.84]) {
      ctx.save();
      ctx.translate(kx, 22);
      ctx.rotate(Math.sin(klaxonAngle + (kx > w * 0.5 ? Math.PI : 0)) * 0.85);
      const kGrad = ctx.createLinearGradient(0, 0, 0, h);
      kGrad.addColorStop(0, 'rgba(217, 4, 41, 0.45)');
      kGrad.addColorStop(1, 'rgba(217, 4, 41, 0)');
      ctx.fillStyle = kGrad;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(12, 0);
      ctx.lineTo(130, h);
      ctx.lineTo(-130, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (subtype === 'zero_hour_sterilization') {
      const waveExpand = clamp(t * 0.65, 0, 1);
      const fireGrad = ctx.createRadialGradient(
        w * 0.5,
        floorY - 75,
        12,
        w * 0.5,
        floorY - 75,
        90 + waveExpand * 260,
      );
      fireGrad.addColorStop(0, 'rgba(255, 243, 176, 0.92)');
      fireGrad.addColorStop(0.45, 'rgba(249, 115, 22, 0.72)');
      fireGrad.addColorStop(1, 'rgba(217, 4, 41, 0)');
      ctx.fillStyle = fireGrad;
      ctx.beginPath();
      ctx.arc(w * 0.5, floorY - 75, 90 + waveExpand * 260, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFF3B0';
      ctx.font = "bold 18px 'Chakra Petch', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText('00:00:00 • ZERO HOUR PURGE', w * 0.5, 48);
    } else {
      const bossVariant =
        subtype === 'botanical_hydra'
          ? 'boss_hydra'
          : subtype === 'apex_bio_warden'
            ? 'boss_apex_warden'
            : 'boss_goliath';
      const bossPhase = t % 1.85;
      const bossAction =
        bossPhase < 1.2 ? 'ATTACK' : bossPhase < 1.55 ? 'RUN' : 'WALK';
      renderEnemySprite(ctx, {
        variant: bossVariant,
        x: w * 0.56 + Math.sin(t * 1.2) * 10,
        y: floorY + 12,
        drawSize: 164,
        action: bossAction,
        facingRight: false,
        collarShocked: bossVariant === 'boss_apex_warden',
        glowingEyes: true,
        rimColor: bossVariant === 'boss_hydra' ? '#84CC16' : '#FF1E42',
        timeSec: t,
        assets,
      });
    }

    // Fallen operative sprite + real dropped weapon icon with sputtering laser sight
    renderOperativeSprite(ctx, {
      operativeId: record.operativeId,
      outfitId,
      x: w * 0.38,
      y: floorY + 14,
      drawSize: opSize,
      action: 'DEATH',
      isDying: true,
      deathElapsedSec: Math.max(0, t - 0.15),
      facingRight: true,
      equippedWeapon: undefined,
      rimColor: '#D90429',
      timeSec: t,
      assets,
    });

    drawDroppedWeaponAsset(
      ctx,
      w * 0.44,
      floorY + 14,
      record.equippedWeapon,
      isElena,
      t,
      assets,
    );
  }

  ctx.restore(); // End camera shake

  // Top-right Live Portrait Telemetry Inset (Real Vance/Elena Portrait)
  drawDefeatPortraitTelemetryInset(ctx, w, t, record, assets);

  // Dark Survival-Horror Edge Vignette + CRT Scanlines + Corner Cam Frame
  const edgeVig = ctx.createRadialGradient(
    w * 0.5,
    h * 0.5,
    h * 0.22,
    w * 0.5,
    h * 0.5,
    w * 0.62,
  );
  edgeVig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  edgeVig.addColorStop(1, 'rgba(3, 5, 9, 0.8)');
  ctx.fillStyle = edgeVig;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  for (let y = 0; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1);
  }

  ctx.strokeStyle = 'rgba(217, 4, 41, 0.55)';
  ctx.lineWidth = 1.6;
  const b = 12;
  const len = 18;
  ctx.beginPath();
  ctx.moveTo(b, b + len);
  ctx.lineTo(b, b);
  ctx.lineTo(b + len, b);
  ctx.moveTo(w - b - len, b);
  ctx.lineTo(w - b, b);
  ctx.lineTo(w - b, b + len);
  ctx.moveTo(b, h - b - len);
  ctx.lineTo(b, h - b);
  ctx.lineTo(b + len, h - b);
  ctx.moveTo(w - b - len, h - b);
  ctx.lineTo(w - b, h - b);
  ctx.lineTo(w - b, h - b - len);
  ctx.stroke();
}

export const DeathSceneOverlay: React.FC<DeathSceneOverlayProps> = ({
  deathRecord,
  savedSnapshot,
  assets,
  isDevSandbox = false,
  isSandboxPreview = false,
  onReturnToSandbox,
  onDevSafeReset,
  onLoadLastSave,
  onRetryMission,
  onReturnToMainMenu,
  onPushSubtitle,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stampRevealed, setStampRevealed] = useState(false);
  const [defeatCaption, setDefeatCaption] = useState<{
    text: string;
    isSpeaking: boolean;
  }>(() => {
    const wp = voiceDirector.getWordProgress();
    return {text: wp.utteranceText, isSpeaking: wp.isSpeaking};
  });
  const {locale, t, getRoomName, getOperativeText} = useLocalization();

  useOverlayFocusNavigation(containerRef, stampRevealed);

  const recordRef = useRef(deathRecord);
  recordRef.current = deathRecord;
  const assetsRef = useRef(assets);
  assetsRef.current = assets;
  void onPushSubtitle;

  useEffect(() => {
    setStampRevealed(false);
    const rec = recordRef.current;
    const cfg = DEATH_CAUSE_REGISTRY[rec.deathCauseType];
    const timer = window.setTimeout(() => {
      gameAudio.playSurvivalHorrorDeathChord();
      setStampRevealed(true);
    }, cfg.stampRevealMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [deathRecord]);

  useEffect(() => {
    let raf = 0;
    const startMs = performance.now();

    const loop = (now: number) => {
      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const elapsedSec = Math.max(0, (now - startMs) / 1000);
        renderDeathVignetteFrame(
          ctx,
          cvs.width,
          cvs.height,
          elapsedSec,
          recordRef.current,
          assetsRef.current,
        );
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [deathRecord]);

  const opText = getOperativeText(deathRecord.operativeId);
  const savedOpSpec = savedSnapshot
    ? OPERATIVE_SPECS[savedSnapshot.operativeId ?? 'vance']
    : null;
  const savedRoomCode = savedSnapshot
    ? (FACILITY_ROOMS[savedSnapshot.currentRoom]?.code ?? '1F SAFE')
    : '';
  const locDefeat = getLocaleNarrativePack(locale)?.defeat;
  const fallbackDefeatCaption = sanitizeDialogueAndHudText(
    locDefeat
      ? deathRecord.operativeId === 'elena'
        ? locDefeat.elenaBeat2
        : locDefeat.vanceBeat2
      : deathRecord.operativeId === 'elena'
        ? 'Elena, come in! Doctor Rostova, do you copy? Signal flatlined!'
        : 'Vance? Vance, respond! Come in! Lost his signal!',
  );

  useEffect(() => {
    return voiceDirector.subscribeWordProgress((wp) => {
      if (wp.utteranceText) {
        setDefeatCaption({text: wp.utteranceText, isSpeaking: wp.isSpeaking});
      }
    });
  }, []);

  const localizedCauseLabel = locDefeat
    ? deathRecord.bossSubtype === 'botanical_hydra'
      ? locDefeat.causeLabels.hydra
      : deathRecord.bossSubtype === 'apex_bio_warden'
        ? locDefeat.causeLabels.apex
        : deathRecord.bossSubtype === 'zero_hour_sterilization'
          ? locDefeat.causeLabels.zero_hour
          : (locDefeat.causeLabels[deathRecord.deathCauseType] ??
            deathRecord.causeOfDeathLabel)
    : deathRecord.causeOfDeathLabel ||
      formatHazardSourceBadge(deathRecord.lastHazardSource);

  const handleActionClean = (cb: () => void) => {
    voiceDirector.cancel();
    gameAudio.playCrispClick();
    cb();
  };

  useEffect(() => {
    if (!isSandboxPreview || !onReturnToSandbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        voiceDirector.cancel();
        gameAudio.playCrispClick();
        onReturnToSandbox();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [isSandboxPreview, onReturnToSandbox]);

  const cleanHazardBadge = formatHazardSourceBadge(deathRecord.lastHazardSource);

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="death-stamp-heading"
      data-overlay-container=""
      data-playground-modal="true"
      onClick={() => {
        if (!stampRevealed) {
          setStampRevealed(true);
        }
      }}
      className="absolute inset-0 z-40 bg-[#04060A] overflow-y-auto touch-auto select-none">
      <div className="min-h-full flex flex-col items-center justify-center px-4 md:px-6 pt-5 pb-4">
        <div className="w-full max-w-[492px] pt-[76px] pb-4 flex flex-col justify-between gap-2.5">
          {/* TOP CINEMA LETTERBOX BAND */}
          <div className="shrink-0 min-h-[48px] flex items-center justify-center">
            {stampRevealed ? (
              <div className="px-4 py-1.5 rounded bg-[#180409]/95 border-2 border-[#D90429] shadow-[0_0_28px_rgba(217,4,41,0.55)] transition-all duration-500 flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D90429] animate-ping shrink-0" />
                <h1
                  id="death-stamp-heading"
                  className="font-bold tracking-[0.18em] text-[#FF1E42] text-center leading-tight"
                  style={{
                    fontFamily:
                      "'Chakra Petch', 'Inter', 'Noto Sans', 'Noto Sans SC', 'Noto Sans JP', 'Noto Sans KR', sans-serif",
                    fontSize: 'clamp(15px, 2.05vw, 26px)',
                    textShadow: '0 0 16px rgba(217, 4, 41, 0.75)',
                  }}>
                  {deathRecord.lastHazardSource === 'ZERO_HOUR' ||
                  deathRecord.bossSubtype === 'zero_hour_sterilization'
                    ? t('death.zeroHourStamp')
                    : t('death.signalLostStamp')}
                </h1>
              </div>
            ) : (
              <div
                id="death-stamp-heading"
                className="px-3 py-1 rounded bg-black/80 border border-[#D90429]/40 text-[#D90429] text-[10.5px] font-bold tracking-[0.22em] animate-pulse">
                {t('death.vitalsFlatlined')}
              </div>
            )}
          </div>

          {/* CENTER FRAMED 2D ANIMATED DEATH VIGNETTE CANVAS */}
          <div className="w-full flex items-center justify-center">
            <div className="relative w-full max-w-[492px] max-h-[38vh] aspect-[800/330] rounded border-2 border-[#D90429]/65 bg-[#05070C] shadow-[0_0_32px_rgba(0,0,0,0.95)] overflow-hidden flex items-center justify-center">
              <canvas
                ref={canvasRef}
                width={800}
                height={330}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  aspectRatio: '800 / 330',
                }}
                className="block max-w-full max-h-full"
              />
              <div className="absolute bottom-2 inset-x-3 pointer-events-none flex justify-center">
                <div
                  className="px-3.5 py-1.5 rounded-md border border-[#D90429]/50 text-[14px] text-center max-w-[476px] shadow-xl"
                  style={{
                    backgroundColor: 'rgba(6, 9, 13, 0.86)',
                    backdropFilter: 'blur(6px)',
                  }}>
                  <KaraokeSubtitle
                    text={defeatCaption.text || fallbackDefeatCaption}
                    active={defeatCaption.isSpeaking || !stampRevealed}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM CINEMA BAND */}
          <div
            className={`shrink-0 w-full flex flex-col gap-1.5 transition-all duration-500 ${
              stampRevealed
                ? 'opacity-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 translate-y-1 pointer-events-none'
            }`}>
            <div className="grid grid-cols-1 gap-2 text-[14px]">
              <div className="bg-[#0B0F17] border border-[#D90429]/55 rounded px-2.5 py-1.5 flex items-center justify-between gap-2 sm:block">
                <div className="text-[9px] text-slate-400 tracking-widest whitespace-normal break-words leading-snug">
                  {sanitizeDialogueAndHudText(
                    `${t('death.finalHazardPrefix').replace(/\s*\/\/\s*/g, ' • ')} ${cleanHazardBadge}`,
                  )}
                </div>
                <div className="font-bold text-[#FF4D6D] whitespace-normal break-words leading-snug text-[11px] md:text-xs">
                  {sanitizeDialogueAndHudText(
                    localizedCauseLabel.replace(/\s*\/\/\s*/g, ' • '),
                  )}
                </div>
              </div>

              <div className="bg-[#0B0F17] border border-slate-800 rounded px-2.5 py-1.5 flex items-center justify-between gap-2 sm:block">
                <div className="text-[9px] text-slate-400 tracking-widest">
                  {t('death.roomLocationFloor')}
                </div>
                <div className="font-bold text-[#F4A261] whitespace-normal break-words leading-snug text-[11px] md:text-xs">
                  {sanitizeDialogueAndHudText(
                    `${t('death.floorPrefix')} ${deathRecord.floor} • ${deathRecord.roomCode} ${getRoomName(deathRecord.roomId)}`,
                  )}
                </div>
              </div>

              <div className="bg-[#0B0F17] border border-slate-800 rounded px-2.5 py-1 flex items-center justify-between sm:block">
                <div className="text-[9px] text-slate-400 tracking-widest">
                  {t('death.timeSurvived')} ({opText.shortName})
                </div>
                <div className="font-bold text-[#2EC4B6] text-[11px] md:text-xs">
                  {formatTime(deathRecord.elapsedSeconds)}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {isSandboxPreview && onReturnToSandbox ? (
                <>
                  <button
                    type="button"
                    autoFocus={stampRevealed}
                    data-testid="start-button"
                    onClick={() => handleActionClean(onReturnToSandbox)}
                    className="min-h-[48px] px-5 py-2 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 border border-[#22D3EE] text-[#06090F] font-bold text-xs tracking-wider flex items-center justify-center gap-2 shadow-lg transition-colors">
                    <Shield size={15} />
                    <span>[RETURN TO DEV-00] [ESC / SPACE]</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleActionClean(onReturnToSandbox)}
                    className="min-h-[48px] px-5 py-2 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#F8FAFC] font-bold text-xs tracking-wider flex items-center justify-center gap-2 transition-colors">
                    <Home size={15} />
                    <span>[CONTINUE]</span>
                  </button>
                </>
              ) : (
                <>
                  {isDevSandbox && onDevSafeReset ? (
                    <button
                      type="button"
                      autoFocus={stampRevealed}
                      data-testid="start-button"
                      onClick={() => handleActionClean(onDevSafeReset)}
                      className="min-h-[48px] px-5 py-2 rounded bg-[#2EC4B6] hover:bg-[#2EC4B6]/90 border border-[#2EC4B6] text-slate-950 font-bold text-xs tracking-wider flex items-center justify-center gap-2 shadow-lg transition-colors">
                      <Shield size={15} />
                      <span>[SAFE RESET TO DEV 00]</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      autoFocus={stampRevealed}
                      data-testid="start-button"
                      title={
                        savedSnapshot && savedOpSpec
                          ? `${t('death.loadLastSaveBtn')}: ${savedOpSpec.shortName} • ${savedRoomCode} • ${formatTime(savedSnapshot.elapsedSeconds)}`
                          : t('death.loadLastSaveBtn')
                      }
                      onClick={() =>
                        handleActionClean(
                          savedSnapshot ? onLoadLastSave : onRetryMission,
                        )
                      }
                      className="min-h-[48px] px-5 py-2 rounded bg-[#2EC4B6] hover:bg-[#2EC4B6]/90 border border-[#2EC4B6] text-slate-950 font-bold text-xs tracking-wider flex items-center justify-center gap-2 shadow-lg transition-colors">
                      <Shield size={15} />
                      <span>{t('death.loadLastSaveBtn')}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleActionClean(onReturnToMainMenu)}
                    className="min-h-[48px] px-5 py-2 rounded bg-slate-900 hover:bg-slate-800 border border-[#D90429] text-white font-bold text-xs tracking-wider flex items-center justify-center gap-2 transition-colors">
                    <Home size={15} />
                    <span>{t('death.operativeSelectBtn')}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
