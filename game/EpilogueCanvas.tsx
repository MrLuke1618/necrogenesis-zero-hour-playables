import React, {useEffect, useRef} from 'react';
import {ASSET_URLS, getConfig} from '../constants';
import {preloadMissingCharacterAssets} from '../src/assets/characterSprites';
import {SpriteAnimationState} from '../SpriteRenderer';
import {clamp} from '../utils/helper';
import {getBakedOutfitImage} from '../utils/outfitPaletteBaker';
import {ENDING_REGISTRY, EndingVisualCategory} from './endingSystem';
import {
  ELENA_STEADY_IDLE_FRAMES,
  STANDEE_RENDERERS,
  StandeeSheetId,
  VANCE_STEADY_IDLE_FRAMES,
  renderDanielSprite,
  renderDevCameoSprite,
  renderJulianThorneHumanSprite,
  renderOverlordHaleSprite,
  renderShibaDirectorSprite,
} from './standeeSprites';
import {
  EndingId,
  OperativeId,
  OutfitId,
  PartnerState,
} from './types';

const EPILOGUE_IMG_CACHE: Record<string, HTMLImageElement | null> = {};

const EPILOGUE_ASSET_KEYS: (keyof typeof ASSET_URLS)[] = [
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
  'emblem_medallions_icon',
  'save_disk',
  'pistol_9mm',
  'revolver_38_icon',
  'riot_shotgun_icon',
  'tactical_smg_icon',
  'heavy_magnum_icon',
  'vance_idle',
  'vance_walk',
  'vance_hurt',
  'vance_traversal_sheet',
  'vance_pistol_sheet',
  'elena_idle',
  'elena_walk',
  'elena_hurt',
  'elena_traversal_sheet',
  'elena_pistol_sheet',
  'husk_idle',
  'husk_walk',
  'husk_attack',
  'riot_idle',
  'riot_walk',
  'spitter_idle',
  'crawler_idle',
  'warden_idle',
  'warden_walk',
  'boss1_idle',
  'boss2_idle',
  'boss3_idle',
  'boss3_attack',
];

export function ensureEpilogueAssets(
  externalAssets?: Record<string, HTMLImageElement | null>,
): Record<string, HTMLImageElement | null> {
  if (externalAssets) {
    for (const k of Object.keys(externalAssets)) {
      const img = externalAssets[k];
      if (img && img.complete && img.naturalWidth > 0) {
        EPILOGUE_IMG_CACHE[k] = img;
      }
    }
  }
  if (typeof window === 'undefined') return EPILOGUE_IMG_CACHE;
  for (const key of EPILOGUE_ASSET_KEYS) {
    if (!(key in EPILOGUE_IMG_CACHE)) {
      EPILOGUE_IMG_CACHE[key] = null;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        EPILOGUE_IMG_CACHE[key] = img;
      };
      img.onerror = () => {
        img.removeAttribute('crossorigin');
        img.onload = () => {
          EPILOGUE_IMG_CACHE[key] = img;
        };
        img.src = ASSET_URLS[key];
      };
      img.src = ASSET_URLS[key];
    }
  }
  return EPILOGUE_IMG_CACHE;
}

function isImgReady(
  img: HTMLImageElement | null | undefined,
): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

interface CameraPanState {
  zoom: number;
  panX: number;
  panY: number;
}

function resolveBeatCameraTarget(
  beatIndex: number,
  t: number,
): CameraPanState {
  const safeBeat = Math.max(0, Math.min(3, Math.floor(beatIndex)));
  const driftX = Math.sin(t * 0.42) * 12;
  const driftY = Math.cos(t * 0.34) * 5;
  if (safeBeat === 0) {
    return {
      zoom: 1.0 + Math.sin(t * 0.25) * 0.015,
      panX: -14 + driftX,
      panY: driftY,
    };
  }
  if (safeBeat === 1) {
    return {
      zoom: 1.07 + Math.sin(t * 0.28) * 0.015,
      panX: 16 + driftX,
      panY: -8 + driftY,
    };
  }
  if (safeBeat === 2) {
    return {
      zoom: 1.13 + Math.sin(t * 0.3) * 0.018,
      panX: -6 + driftX * 0.8,
      panY: -14 + driftY,
    };
  }
  return {
    zoom: 1.04 + Math.sin(t * 0.26) * 0.015,
    panX: driftX,
    panY: -6 + driftY,
  };
}

/**
 * Draws a real 16:9 facility/backdrop image with Ken Burns drift and optional
 * tinted atmospheric wash (ZERO ctx.filter / ZERO ctx.shadowBlur).
 */
function drawWidescreenBackdrop(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  W: number,
  H: number,
  t: number,
  opts?: {
    alpha?: number;
    zoomBase?: number;
    panSpeed?: number;
    tintOverlay?: string;
  },
): void {
  if (!isImgReady(img)) return;
  const zoom = (opts?.zoomBase ?? 1.08) + Math.sin(t * 0.24) * 0.025;
  const panX = Math.sin(t * (opts?.panSpeed ?? 0.16)) * 22;
  const panY = Math.cos(t * (opts?.panSpeed ?? 0.12)) * 9;
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const drawW = Math.max(W, H * aspect) * zoom;
  const drawH = drawW / aspect;
  const dx = (W - drawW) * 0.5 + panX;
  const dy = (H - drawH) * 0.5 + panY;

  ctx.save();
  if (opts?.alpha !== undefined) ctx.globalAlpha = clamp(opts.alpha, 0, 1);
  ctx.drawImage(img, dx, dy, drawW, drawH);
  if (opts?.tintOverlay) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = opts.tintOverlay;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/**
 * Draws a crisp, unmodified pixel-art operative or enemy standee anchored at (wx, footY)
 * with grounded contact ellipse & soft radial rim glow (ZERO ctx.shadowBlur, ZERO ctx.filter).
 */
function drawCleanStandee(
  ctx: CanvasRenderingContext2D,
  assets: Record<string, HTMLImageElement | null>,
  opts: {
    sheetId: StandeeSheetId;
    action: 'IDLE' | 'WALK' | 'RUN' | 'ATTACK' | 'HURT' | 'DEATH';
    wx: number;
    footY: number;
    size: number;
    facingRight: boolean;
    timeSec: number;
    outfitId?: OutfitId;
    rimColor?: string;
    rimAlpha?: number;
    alpha?: number;
    fps?: number;
    frameOverride?: number;
  },
): void {
  const {
    sheetId,
    action,
    wx,
    footY,
    size,
    facingRight,
    timeSec,
    outfitId = 'standard_issue',
    rimColor = '#22D3EE',
    rimAlpha = 0.22,
    alpha = 1,
    fps,
    frameOverride,
  } = opts;

  const isOperative = sheetId === 'vance' || sheetId === 'elena';
  const activeOutfit = isOperative ? outfitId : undefined;
  const renderer = STANDEE_RENDERERS[sheetId];
  let resolvedAction = action;
  if (!renderer.isActionReady(resolvedAction, assets, activeOutfit)) {
    if (renderer.isActionReady('IDLE', assets, activeOutfit)) {
      resolvedAction = 'IDLE';
    } else if (renderer.isActionReady('WALK', assets, activeOutfit)) {
      resolvedAction = 'WALK';
    } else {
      return;
    }
  }

  let frame = 0;
  if (typeof frameOverride === 'number') {
    frame = frameOverride;
  } else if (isOperative && resolvedAction === 'IDLE') {
    const seq =
      sheetId === 'elena' ? ELENA_STEADY_IDLE_FRAMES : VANCE_STEADY_IDLE_FRAMES;
    const fIdx = Math.floor(timeSec * (fps ?? 3.2)) % seq.length;
    frame = seq[fIdx];
  } else {
    frame =
      Math.floor(timeSec * (fps ?? (resolvedAction === 'WALK' ? 9 : 7))) % 16;
  }

  const animState: SpriteAnimationState = {
    currentAction: resolvedAction,
    currentFrame: frame,
    timer: 0,
  };

  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // Ground contact shadow
  ctx.fillStyle = 'rgba(2, 5, 11, 0.58)';
  ctx.beginPath();
  ctx.ellipse(
    wx,
    footY + 2,
    Math.max(10, size * 0.28),
    Math.max(4, size * 0.08),
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  // Soft radial rim light behind character (fast, zero shadowBlur)
  if (rimAlpha > 0) {
    const rimR = Math.max(12, size * 0.54);
    const rGrad = ctx.createRadialGradient(
      wx,
      footY - size * 0.48,
      Math.max(2, size * 0.06),
      wx,
      footY - size * 0.48,
      rimR,
    );
    rGrad.addColorStop(0, rimColor);
    rGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = clamp(alpha * rimAlpha, 0, 1);
    ctx.fillStyle = rGrad;
    ctx.beginPath();
    ctx.arc(wx, footY - size * 0.48, rimR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(wx, footY);
  ctx.scale(facingRight ? 1 : -1, 1);
  renderer.draw(
    ctx,
    animState,
    -size * 0.5,
    -size * 0.91,
    size,
    size,
    assets,
    activeOutfit,
  );
  ctx.restore();
  ctx.restore();
}

/**
 * Draws sweeping helicopter searchlight cones & helipad beacon pulses (Endings 01..03, 06..09).
 */
function drawSearchlightAndHelipadFx(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  opts: {
    beamRgb: string;
    emberRgb: string;
    beaconColor: string;
    stormRain?: boolean;
    crimsonAlert?: boolean;
  },
): void {
  const {beamRgb, emberRgb, beaconColor, stormRain, crimsonAlert} = opts;

  // Sweeping helicopter searchlight cones from upper left & upper right
  for (let b = 0; b < 2; b++) {
    const srcX = b === 0 ? W * 0.22 : W * 0.78;
    const srcY = -24;
    const sweep =
      b === 0
        ? Math.sin(t * 0.85) * (W * 0.24) + W * 0.42
        : Math.cos(t * 0.72) * (W * 0.22) + W * 0.6;
    const spread = b === 0 ? 118 : 96;
    const coneGrad = ctx.createLinearGradient(srcX, srcY, sweep, H);
    coneGrad.addColorStop(0, `rgba(${beamRgb}, ${crimsonAlert ? 0.32 : 0.26})`);
    coneGrad.addColorStop(0.65, `rgba(${beamRgb}, 0.1)`);
    coneGrad.addColorStop(1, `rgba(${beamRgb}, 0)`);

    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(srcX - 10, srcY);
    ctx.lineTo(srcX + 10, srcY);
    ctx.lineTo(sweep + spread, H);
    ctx.lineTo(sweep - spread, H);
    ctx.closePath();
    ctx.fill();
  }

  // Helipad landing deck floor & pulsing perimeter beacons
  const deckY = H * 0.76;
  ctx.fillStyle = 'rgba(6, 12, 22, 0.72)';
  ctx.fillRect(0, deckY, W, H - deckY);

  ctx.strokeStyle = `rgba(${beamRgb}, 0.26)`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(W * 0.5, deckY + 46, 210, 32, 0, 0, Math.PI * 2);
  ctx.stroke();

  const beaconPositions = [0.16, 0.34, 0.66, 0.84];
  for (let i = 0; i < beaconPositions.length; i++) {
    const bx = W * beaconPositions[i];
    const by = deckY + 26 + (i % 2) * 28;
    const pulse = 0.45 + 0.55 * Math.abs(Math.sin(t * 3.4 + i * 1.3));
    const bGrad = ctx.createRadialGradient(bx, by, 1, bx, by, 26);
    bGrad.addColorStop(0, beaconColor);
    bGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = pulse * 0.75;
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.arc(bx, by, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.arc(bx, by, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Rising warm embers
  for (let i = 0; i < 28; i++) {
    const prog = (t * (0.18 + (i % 4) * 0.04) + i * 0.17) % 1;
    const ex = ((i * 73 + Math.sin(t * 1.4 + i) * 24) % W + W) % W;
    const ey = H - prog * (H * 0.88);
    const alpha = Math.sin(prog * Math.PI) * 0.78;
    ctx.fillStyle = `rgba(${emberRgb}, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(ex, ey, Math.max(1.1, 2.6 - prog * 1.4), 0, Math.PI * 2);
    ctx.fill();
  }

  // Optional storm rain streaks
  if (stormRain) {
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 42; i++) {
      const rx =
        (((i * 61 - t * 260) % (W + 80)) + (W + 80)) % (W + 80) - 40;
      const ry = (i * 47 + t * 380) % H;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 14, ry + 24);
      ctx.stroke();
    }
  }
}

/**
 * Draws drifting cryo-mist layers, frost motes, pulsing #22D3EE reactor columns & steam vents (Endings 04, 05, Sector 10).
 */
function drawCryoReactorAtmosphere(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  opts?: {
    columnHue?: string;
    memorialAmber?: boolean;
  },
): void {
  const colRgb = opts?.memorialAmber ? '245, 158, 11' : '34, 211, 238';

  // Pulsing #22D3EE reactor light columns
  const columnXs = [W * 0.14, W * 0.34, W * 0.66, W * 0.86];
  for (let i = 0; i < columnXs.length; i++) {
    const cx = columnXs[i];
    const pulse = 0.55 + 0.45 * Math.sin(t * 2.4 + i * 1.1);
    const colW = i === 1 || i === 2 ? 68 : 48;
    const colGrad = ctx.createLinearGradient(cx - colW, 0, cx + colW, 0);
    colGrad.addColorStop(0, 'rgba(0,0,0,0)');
    colGrad.addColorStop(
      0.5,
      `rgba(34, 211, 238, ${(0.22 * pulse).toFixed(3)})`,
    );
    colGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = colGrad;
    ctx.fillRect(cx - colW, 0, colW * 2, H * 0.82);

    // Core beam filament
    ctx.strokeStyle = `rgba(${colRgb}, ${(0.45 * pulse).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, 12);
    ctx.lineTo(cx, H * 0.78);
    ctx.stroke();
  }

  // Steam vents jetting upward from floor grates
  const ventXs = [W * 0.24, W * 0.76];
  for (let v = 0; v < ventXs.length; v++) {
    const vx = ventXs[v];
    for (let p = 0; p < 7; p++) {
      const cycle = (t * 0.6 + p * 0.14 + v * 0.4) % 1;
      const sy = H * 0.84 - cycle * 155;
      const sx = vx + Math.sin(t * 3 + p) * (8 + cycle * 18);
      const r = Math.max(4, 10 + cycle * 26);
      ctx.fillStyle = `rgba(186, 230, 253, ${((1 - cycle) * 0.16).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Drifting cryo-mist layers across lower third
  for (let m = 0; m < 4; m++) {
    const mx = ((W * 0.5 + Math.sin(t * 0.3 + m * 1.7) * 140) % (W + 200)) - 100;
    const my = H * 0.72 + m * 22;
    const mGrad = ctx.createRadialGradient(mx, my, 10, mx, my, 240);
    mGrad.addColorStop(0, 'rgba(34, 211, 238, 0.15)');
    mGrad.addColorStop(0.6, 'rgba(103, 232, 249, 0.06)');
    mGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.ellipse(mx, my, 240, 42, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Shimmering frost motes
  for (let i = 0; i < 36; i++) {
    const fx = (((i * 83 + Math.sin(t * 0.9 + i) * 26) % W) + W) % W;
    const fy = (i * 59 + t * (16 + (i % 3) * 8)) % H;
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.5 + i));
    ctx.fillStyle = `rgba(224, 242, 254, ${(twinkle * 0.65).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(fx, fy, Math.max(1, (i % 3) * 0.9 + 1), 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draws the 3D perspective wireframe dev-grid, pulsing holo-pedestal spotlight & floating telemetry glyphs.
 */
function drawArchitectPerspectiveStage(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  accentHex: string,
): void {
  const horizonY = H * 0.44;
  const vanishX = W * 0.5;
  const pulse = 0.55 + 0.45 * Math.sin(t * 2.6);

  // Perspective floor grid lines converging to horizon
  ctx.save();
  ctx.strokeStyle = `rgba(34, 211, 238, ${(0.18 + 0.1 * pulse).toFixed(3)})`;
  ctx.lineWidth = 1.1;
  for (let i = -10; i <= 10; i++) {
    const bottomX = vanishX + i * 95;
    ctx.beginPath();
    ctx.moveTo(vanishX + i * 16, horizonY);
    ctx.lineTo(bottomX, H);
    ctx.stroke();
  }

  // Horizontal perspective grid rows scrolling gently
  const scroll = (t * 0.45) % 1;
  for (let r = 0; r < 10; r++) {
    const u = Math.pow((r + scroll) / 10, 1.85);
    const ry = horizonY + u * (H - horizonY);
    ctx.strokeStyle = `rgba(34, 211, 238, ${(0.08 + u * 0.24).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(W, ry);
    ctx.stroke();
  }

  // Center Holo-Pedestal Spotlight Cone
  const spotGrad = ctx.createLinearGradient(vanishX, 0, vanishX, H * 0.88);
  spotGrad.addColorStop(0, 'rgba(34, 211, 238, 0.28)');
  spotGrad.addColorStop(0.55, 'rgba(245, 158, 11, 0.12)');
  spotGrad.addColorStop(1, 'rgba(34, 211, 238, 0.02)');
  ctx.fillStyle = spotGrad;
  ctx.beginPath();
  ctx.moveTo(vanishX - 42, 0);
  ctx.lineTo(vanishX + 42, 0);
  ctx.lineTo(vanishX + 165, H * 0.88);
  ctx.lineTo(vanishX - 165, H * 0.88);
  ctx.closePath();
  ctx.fill();

  // Pulsing Holo-Pedestal Rings at center stage floor
  const pedY = H * 0.85;
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(vanishX, pedY, 128 + pulse * 6, 20, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.68)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(vanishX, pedY, 92, 13, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Floating telemetry glyphs (non-intrusive periphery)
  const glyphs = ['0x09', 'ΔZ', 'B2-15', '60FPS', 'AEGIS', '94.8', 'SEC00', 'V1.0'];
  ctx.font = "bold 10px 'Share Tech Mono', monospace";
  ctx.textAlign = 'center';
  for (let i = 0; i < glyphs.length; i++) {
    const gx = i < 4 ? 70 + i * 74 : W - 290 + (i - 4) * 72;
    const gy = 48 + ((i * 37) % 140) + Math.sin(t * 1.8 + i) * 9;
    ctx.fillStyle =
      i % 2 === 0
        ? `rgba(34, 211, 238, ${(0.28 + 0.24 * Math.sin(t * 2 + i)).toFixed(3)})`
        : `rgba(245, 158, 11, ${(0.25 + 0.22 * Math.cos(t * 2.2 + i)).toFixed(3)})`;
    ctx.fillText(glyphs[i], gx, gy);
  }
  ctx.restore();
}

export function renderEpilogueCompositionFrame(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  opts: {
    visual: EndingVisualCategory;
    operativeId: OperativeId;
    outfitId: OutfitId;
    partnerState: PartnerState;
    danielLocketRecovered: boolean;
    whistleblowerDriveRecovered: boolean;
    hasMasterLedger: boolean;
    neutralizerInjected: boolean;
    beatIndex?: number;
    cameraState?: CameraPanState;
    sector10Mode?: boolean;
    assets?: Record<string, HTMLImageElement | null>;
  },
): void {
  const assets = ensureEpilogueAssets(opts.assets);
  const {
    visual,
    operativeId,
    outfitId,
    beatIndex = 0,
    cameraState,
    sector10Mode = false,
  } = opts;
  const isElena = operativeId === 'elena';
  const partnerOp: OperativeId = isElena ? 'vance' : 'elena';

  const cam = cameraState ?? resolveBeatCameraTarget(beatIndex, t);

  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#04070D';
  ctx.fillRect(0, 0, W, H);

  // Apply smooth widescreen camera pan/zoom
  ctx.save();
  ctx.translate(W * 0.5 + cam.panX, H * 0.5 + cam.panY);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-W * 0.5, -H * 0.5);

  // =========================================================================
  // SECTOR 10 SUB-GLACIAL CRYO-REACTOR EPILOGUE (Nightmare True Epilogue)
  // =========================================================================
  if (sector10Mode) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#030812');
    sky.addColorStop(0.55, '#071B2C');
    sky.addColorStop(1, '#040A14');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    drawWidescreenBackdrop(ctx, assets['floor_b2_bio_reactor_bg'], W, H, t, {
      alpha: 0.48,
      zoomBase: 1.07,
      tintOverlay: 'rgba(4, 14, 28, 0.52)',
    });

    drawCryoReactorAtmosphere(ctx, W, H, t);

    // Orbital KH-19 Satellite & Tight-Beam Telemetry Arc across upper sky
    const satX = W * 0.5 + Math.sin(t * 0.8) * 32;
    const satY = 58;
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W * 0.16, H * 0.72);
    ctx.lineTo(satX, satY);
    ctx.lineTo(W * 0.84, H * 0.68);
    ctx.stroke();
    ctx.setLineDash([]);

    const pulseU = (t * 0.65) % 1;
    const px =
      pulseU < 0.5
        ? W * 0.16 + (satX - W * 0.16) * (pulseU * 2)
        : satX + (W * 0.84 - satX) * ((pulseU - 0.5) * 2);
    const py =
      pulseU < 0.5
        ? H * 0.72 + (satY - H * 0.72) * (pulseU * 2)
        : satY + (H * 0.68 - satY) * ((pulseU - 0.5) * 2);
    ctx.fillStyle = '#22D3EE';
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();

    // Crisp Operative Standees + Overlord Hale overlooking sub-glacial Sector 10
    drawCleanStandee(ctx, assets, {
      sheetId: operativeId,
      action: 'IDLE',
      wx: W * 0.36,
      footY: H * 0.86,
      size: 162,
      facingRight: true,
      timeSec: t,
      outfitId,
      rimColor: '#22D3EE',
      rimAlpha: 0.32,
    });
    drawCleanStandee(ctx, assets, {
      sheetId: partnerOp,
      action: 'IDLE',
      wx: W * 0.5,
      footY: H * 0.87,
      size: 156,
      facingRight: true,
      timeSec: t + 0.6,
      outfitId: 'standard_issue',
      rimColor: '#22D3EE',
      rimAlpha: 0.26,
    });
    renderOverlordHaleSprite(ctx, {
      x: W * 0.68,
      y: H * 0.87,
      drawSize: 138,
      facingRight: false,
      transmitting: true,
      timeSec: t,
      assets,
    });
  }

  // =========================================================================
  // ENDINGS 01..03: SEARCHLIGHT / HELIPAD / EXTRACTION ENDINGS
  // =========================================================================
  else if (
    visual === 'site10_coop_chopper' ||
    visual === 'site10_lone_storm' ||
    visual === 'good_coop_dawn'
  ) {
    const isStorm =
      visual === 'site10_coop_chopper' || visual === 'site10_lone_storm';
    const isCoop =
      visual === 'site10_coop_chopper' || visual === 'good_coop_dawn';

    const sky = ctx.createLinearGradient(0, 0, 0, H);
    if (isStorm) {
      sky.addColorStop(0, '#030812');
      sky.addColorStop(0.55, '#0B1E32');
      sky.addColorStop(1, '#08131E');
    } else {
      sky.addColorStop(0, '#081426');
      sky.addColorStop(0.52, '#1D3E5E');
      sky.addColorStop(1, '#B8622E');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    drawWidescreenBackdrop(ctx, assets['sector09_menu_backdrop_bg'], W, H, t, {
      alpha: isStorm ? 0.44 : 0.36,
      zoomBase: 1.07,
      tintOverlay: isStorm
        ? 'rgba(5, 14, 28, 0.54)'
        : 'rgba(24, 32, 46, 0.36)',
    });

    if (!isStorm) {
      const sunGrad = ctx.createRadialGradient(
        W * 0.52,
        H * 0.68,
        10,
        W * 0.52,
        H * 0.68,
        220,
      );
      sunGrad.addColorStop(0, 'rgba(255, 243, 176, 0.78)');
      sunGrad.addColorStop(0.45, 'rgba(245, 158, 11, 0.28)');
      sunGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(W * 0.52, H * 0.68, 220, 0, Math.PI * 2);
      ctx.fill();
    }

    drawSearchlightAndHelipadFx(ctx, W, H, t, {
      beamRgb: isStorm ? '103, 232, 249' : '255, 243, 176',
      emberRgb: isStorm ? '245, 158, 11' : '251, 146, 60',
      beaconColor: isStorm ? '#22D3EE' : '#F59E0B',
      stormRain: isStorm,
    });

    // Crisp Unmodified Operative Standees (Marcus Vance, Dr. Elena Rostova, & Dr. Daniel Vance memory/tribute)
    drawCleanStandee(ctx, assets, {
      sheetId: operativeId,
      action: 'IDLE',
      wx: isCoop ? W * 0.42 : W * 0.48,
      footY: H * 0.87,
      size: 168,
      facingRight: true,
      timeSec: t,
      outfitId,
      rimColor: isStorm ? '#22D3EE' : '#F59E0B',
      rimAlpha: 0.28,
    });

    if (isCoop) {
      drawCleanStandee(ctx, assets, {
        sheetId: partnerOp,
        action: 'IDLE',
        wx: W * 0.57,
        footY: H * 0.87,
        size: 162,
        facingRight: false,
        timeSec: t + 0.5,
        outfitId: 'standard_issue',
        rimColor: '#22D3EE',
        rimAlpha: 0.26,
      });
    } else if (opts.danielLocketRecovered) {
      renderDanielSprite(ctx, {
        x: W * 0.64,
        y: H * 0.85,
        drawSize: 138,
        pose: 'upright_flashback',
        facingRight: false,
        frosted: false,
        holdingLocket: true,
        alpha: 0.52 + 0.14 * Math.sin(t * 2),
        timeSec: t,
        assets,
      });
    }
  }

  // =========================================================================
  // ENDINGS 04 & 05: CRYO-REACTOR / SUB-ZERO ENDINGS
  // =========================================================================
  else if (
    visual === 'good_solo_dawn' ||
    visual === 'sacrifice_memorial'
  ) {
    const isMemorial = visual === 'sacrifice_memorial';
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#040A14');
    bg.addColorStop(0.55, isMemorial ? '#0D182A' : '#082032');
    bg.addColorStop(1, '#040810');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    drawWidescreenBackdrop(ctx, assets['floor_b2_bio_reactor_bg'], W, H, t, {
      alpha: 0.5,
      zoomBase: 1.07,
      tintOverlay: isMemorial
        ? 'rgba(18, 14, 34, 0.56)'
        : 'rgba(6, 18, 32, 0.5)',
    });

    drawCryoReactorAtmosphere(ctx, W, H, t, {
      memorialAmber: isMemorial,
    });

    // Cryo Containment Pod background silhouette
    const podImg = assets['cryo_containment_pod'];
    if (isImgReady(podImg)) {
      const podH = 220;
      const podW = podH * getConfig('assetCryoPodAspectRatio');
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.drawImage(podImg, W * 0.74 - podW * 0.5, H * 0.84 - podH, podW, podH);
      ctx.restore();
    }

    drawCleanStandee(ctx, assets, {
      sheetId: operativeId,
      action: 'IDLE',
      wx: W * 0.42,
      footY: H * 0.87,
      size: 168,
      facingRight: true,
      timeSec: t,
      outfitId,
      rimColor: '#22D3EE',
      rimAlpha: 0.3,
    });

    if (isMemorial) {
      drawCleanStandee(ctx, assets, {
        sheetId: partnerOp,
        action: 'IDLE',
        wx: W * 0.58,
        footY: H * 0.86,
        size: 152,
        facingRight: false,
        timeSec: t + 0.4,
        outfitId: 'standard_issue',
        rimColor: '#F59E0B',
        rimAlpha: 0.25,
        alpha: 0.62,
      });
    } else if (opts.danielLocketRecovered) {
      renderDanielSprite(ctx, {
        x: W * 0.58,
        y: H * 0.86,
        drawSize: 142,
        pose: 'upright_flashback',
        facingRight: false,
        frosted: true,
        holdingLocket: true,
        alpha: 0.68,
        timeSec: t,
        assets,
      });
    }
  }

  // =========================================================================
  // ENDINGS 06..09: SEARCHLIGHT / BREACH / AMBUSH / ZERO-HOUR ENDINGS
  // =========================================================================
  else if (
    visual === 'pyrrhic_redacted' ||
    visual === 'airstrike_breach' ||
    visual === 'cleaner_ambush' ||
    visual === 'zero_hour_core_wipe'
  ) {
    const isPyrrhic = visual === 'pyrrhic_redacted';
    const isAmbush = visual === 'cleaner_ambush';
    const isZeroHour = visual === 'zero_hour_core_wipe';

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    if (isPyrrhic) {
      bg.addColorStop(0, '#0A0E16');
      bg.addColorStop(0.6, '#1B2230');
      bg.addColorStop(1, '#06090F');
    } else {
      bg.addColorStop(0, '#140409');
      bg.addColorStop(0.58, '#2C0710');
      bg.addColorStop(1, '#080306');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    drawWidescreenBackdrop(
      ctx,
      assets[
        isZeroHour
          ? 'floor_b2_bio_reactor_bg'
          : isAmbush
            ? 'floor_b1_containment_bg'
            : 'sector09_menu_backdrop_bg'
      ],
      W,
      H,
      t,
      {
        alpha: 0.5,
        zoomBase: 1.09,
        tintOverlay: isPyrrhic
          ? 'rgba(12, 16, 24, 0.56)'
          : 'rgba(42, 6, 14, 0.48)',
      },
    );

    drawSearchlightAndHelipadFx(ctx, W, H, t, {
      beamRgb: isPyrrhic ? '245, 158, 11' : '239, 68, 68',
      emberRgb: isPyrrhic ? '203, 213, 225' : '251, 146, 60',
      beaconColor: isPyrrhic ? '#F59E0B' : '#EF4444',
      stormRain: isAmbush,
      crimsonAlert: !isPyrrhic,
    });

    if (isZeroHour) {
      const waveR = Math.max(32, 110 + ((t * 165) % 420));
      const pg = ctx.createRadialGradient(
        W * 0.5,
        H * 0.56,
        10,
        W * 0.5,
        H * 0.56,
        waveR,
      );
      pg.addColorStop(0, 'rgba(255, 251, 235, 0.52)');
      pg.addColorStop(0.45, 'rgba(251, 146, 60, 0.34)');
      pg.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.56, waveR, 0, Math.PI * 2);
      ctx.fill();
    }

    if (isPyrrhic) {
      drawCleanStandee(ctx, assets, {
        sheetId: operativeId,
        action: 'IDLE',
        wx: W * 0.43,
        footY: H * 0.87,
        size: 162,
        facingRight: true,
        timeSec: t,
        outfitId,
        rimColor: '#F59E0B',
        rimAlpha: 0.26,
      });
      drawCleanStandee(ctx, assets, {
        sheetId: partnerOp,
        action: 'IDLE',
        wx: W * 0.58,
        footY: H * 0.87,
        size: 158,
        facingRight: false,
        timeSec: t + 0.5,
        outfitId: 'standard_issue',
        rimColor: '#94A3B8',
        rimAlpha: 0.2,
      });
    } else if (isAmbush) {
      drawCleanStandee(ctx, assets, {
        sheetId: 'armored_riot_husk',
        action: 'WALK',
        wx: W * 0.22,
        footY: H * 0.87,
        size: 168,
        facingRight: true,
        timeSec: t,
        rimColor: '#EF4444',
        rimAlpha: 0.3,
      });
      drawCleanStandee(ctx, assets, {
        sheetId: 'armored_riot_husk',
        action: 'WALK',
        wx: W * 0.78,
        footY: H * 0.87,
        size: 168,
        facingRight: false,
        timeSec: t + 0.4,
        rimColor: '#EF4444',
        rimAlpha: 0.3,
      });
      // Converging cleaner laser sights
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.78)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(W * 0.25, H * 0.64);
      ctx.lineTo(W * 0.5, H * 0.68);
      ctx.moveTo(W * 0.75, H * 0.64);
      ctx.lineTo(W * 0.5, H * 0.68);
      ctx.stroke();

      drawCleanStandee(ctx, assets, {
        sheetId: operativeId,
        action: 'HURT',
        wx: W * 0.5,
        footY: H * 0.88,
        size: 158,
        facingRight: true,
        timeSec: t,
        outfitId,
        rimColor: '#EF4444',
        rimAlpha: 0.32,
      });
    } else {
      drawCleanStandee(ctx, assets, {
        sheetId: operativeId,
        action: 'HURT',
        wx: W * 0.35,
        footY: H * 0.88,
        size: 158,
        facingRight: true,
        timeSec: t,
        outfitId,
        rimColor: '#EF4444',
        rimAlpha: 0.3,
      });
      drawCleanStandee(ctx, assets, {
        sheetId:
          visual === 'airstrike_breach' ? 'boss_hydra' : 'boss_apex_warden',
        action: 'ATTACK',
        wx: W * 0.64,
        footY: H * 0.9,
        size: 245,
        facingRight: false,
        timeSec: t,
        rimColor: '#EF4444',
        rimAlpha: 0.35,
      });
    }
  }

  // =========================================================================
  // ENDING 10: THE SHIBA PROTOCOL (Command-Console Hologram + Shiba + Reacting Cast)
  // =========================================================================
  else if (visual === 'joke_shiba_booth') {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#040914');
    bg.addColorStop(0.58, '#0B182C');
    bg.addColorStop(1, '#04070D');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    drawWidescreenBackdrop(ctx, assets['floor_b2_bio_reactor_bg'], W, H, t, {
      alpha: 0.36,
      zoomBase: 1.06,
      tintOverlay: 'rgba(8, 16, 30, 0.62)',
    });

    // Neon #22D3EE / #F59E0B command-console hologram glow
    const holoGrad = ctx.createRadialGradient(
      W * 0.5,
      H * 0.56,
      16,
      W * 0.5,
      H * 0.56,
      280,
    );
    holoGrad.addColorStop(0, 'rgba(245, 158, 11, 0.32)');
    holoGrad.addColorStop(0.45, 'rgba(34, 211, 238, 0.22)');
    holoGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = holoGrad;
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.56, 280, 0, Math.PI * 2);
    ctx.fill();

    // Holographic projection ring beneath command console
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 0.86, 175, 24, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Side CRT monitors flanking console
    const crtImg = assets['crt_save_terminal'];
    if (isImgReady(crtImg)) {
      const ch = 122;
      const cw = ch * getConfig('assetCrtTerminalAspectRatio');
      ctx.drawImage(crtImg, W * 0.22 - cw * 0.5, H * 0.42, cw, ch);
      ctx.drawImage(crtImg, W * 0.78 - cw * 0.5, H * 0.42, cw, ch);
    }

    // Drifting CRT data motes
    for (let i = 0; i < 32; i++) {
      const mx = (((i * 67 + t * 22) % W) + W) % W;
      const my = (i * 49 - t * 26 + H * 10) % H;
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(34, 211, 238, 0.45)' : 'rgba(245, 158, 11, 0.45)';
      ctx.fillRect(mx, my, 3, 3);
    }

    // Animated Marcus Vance & Dr. Elena Rostova reacting beside the console
    drawCleanStandee(ctx, assets, {
      sheetId: 'vance',
      action: 'IDLE',
      wx: W * 0.27,
      footY: H * 0.87,
      size: 152,
      facingRight: true,
      timeSec: t,
      outfitId: operativeId === 'vance' ? outfitId : 'standard_issue',
      rimColor: '#F59E0B',
      rimAlpha: 0.28,
    });
    drawCleanStandee(ctx, assets, {
      sheetId: 'elena',
      action: 'IDLE',
      wx: W * 0.73,
      footY: H * 0.87,
      size: 150,
      facingRight: false,
      timeSec: t + 0.4,
      outfitId: operativeId === 'elena' ? outfitId : 'standard_issue',
      rimColor: '#22D3EE',
      rimAlpha: 0.28,
    });

    // Animated Command-Console Shiba Inu (`shiba_command`) with crisp ear/tail bounce
    const shibaBounce = Math.abs(Math.sin(t * 5.2)) * -5;
    renderShibaDirectorSprite(ctx, {
      x: W * 0.5,
      y: H * 0.88 + shibaBounce,
      drawSize: 162,
      timeSec: t,
      withLevers: true,
      assets,
    });
  }

  // =========================================================================
  // ENDING 11: SITE-99 / ARCHITECT'S TEST CHAMBER (Perspective Dev-Grid, Holo-Pedestal & Beam)
  // =========================================================================
  else if (visual === 'joke_site99_ufo') {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#020510');
    bg.addColorStop(0.58, '#07162A');
    bg.addColorStop(1, '#040914');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    drawWidescreenBackdrop(
      ctx,
      assets['floor_1f_upper_facility_bg'],
      W,
      H,
      t,
      {
        alpha: 0.32,
        zoomBase: 1.06,
        tintOverlay: 'rgba(4, 18, 36, 0.58)',
      },
    );

    drawArchitectPerspectiveStage(ctx, W, H, t, '#22D3EE');

    // Tractor Beam & Chrome Saucer overhead
    const ufoX = W * 0.5 + Math.sin(t * 1.4) * 28;
    const ufoY = 58;
    const beamGrad = ctx.createLinearGradient(ufoX, ufoY, ufoX, H * 0.9);
    beamGrad.addColorStop(0, 'rgba(34, 211, 238, 0.45)');
    beamGrad.addColorStop(1, 'rgba(34, 211, 238, 0.04)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(ufoX - 42, ufoY);
    ctx.lineTo(ufoX + 42, ufoY);
    ctx.lineTo(ufoX + 210, H * 0.9);
    ctx.lineTo(ufoX - 210, H * 0.9);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(ufoX, ufoY, 84, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const floatOff = Math.sin(t * 2.2) * 10;
    drawCleanStandee(ctx, assets, {
      sheetId: 'vance',
      action: 'IDLE',
      wx: W * 0.34,
      footY: H * 0.85 + floatOff,
      size: 146,
      facingRight: true,
      timeSec: t,
      outfitId: operativeId === 'vance' ? outfitId : 'standard_issue',
      rimColor: '#F59E0B',
      rimAlpha: 0.28,
    });
    drawCleanStandee(ctx, assets, {
      sheetId: 'bio_warden',
      action: 'IDLE',
      wx: W * 0.5,
      footY: H * 0.82 - floatOff * 0.6,
      size: 174,
      facingRight: true,
      timeSec: t,
      rimColor: '#22D3EE',
      rimAlpha: 0.32,
    });
    drawCleanStandee(ctx, assets, {
      sheetId: 'elena',
      action: 'IDLE',
      wx: W * 0.66,
      footY: H * 0.85 + floatOff,
      size: 144,
      facingRight: false,
      timeSec: t + 0.4,
      outfitId: operativeId === 'elena' ? outfitId : 'standard_issue',
      rimColor: '#22D3EE',
      rimAlpha: 0.28,
    });
  }

  // =========================================================================
  // ENDING 12: ARCHITECT'S TEST CHAMBER & COFFEE BREAK (`MrLuke1618` Holo-Pedestal + Cast)
  // =========================================================================
  else {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#040711');
    bg.addColorStop(0.55, '#0B1324');
    bg.addColorStop(1, '#060912');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    drawWidescreenBackdrop(ctx, assets['safe_room_sanctuary_bg'], W, H, t, {
      alpha: 0.38,
      zoomBase: 1.05,
      tintOverlay: 'rgba(10, 14, 28, 0.62)',
    });

    drawArchitectPerspectiveStage(ctx, W, H, t, '#22D3EE');

    // MrLuke1618 (`mrluke_architect`) at center holo-pedestal spotlight
    renderDevCameoSprite(ctx, {
      x: W * 0.5,
      y: H * 0.86,
      drawSize: 162,
      facingRight: false,
      withCoffee: true,
      timeSec: t,
      assets,
    });

    // Reacting Cast Standees flanking the holo-pedestal
    drawCleanStandee(ctx, assets, {
      sheetId: 'vance',
      action: 'IDLE',
      wx: W * 0.28,
      footY: H * 0.86,
      size: 148,
      facingRight: true,
      timeSec: t,
      outfitId: operativeId === 'vance' ? outfitId : 'standard_issue',
      rimColor: '#F59E0B',
      rimAlpha: 0.24,
    });
    drawCleanStandee(ctx, assets, {
      sheetId: 'elena',
      action: 'IDLE',
      wx: W * 0.38,
      footY: H * 0.87,
      size: 146,
      facingRight: true,
      timeSec: t + 0.5,
      outfitId: operativeId === 'elena' ? outfitId : 'standard_issue',
      rimColor: '#22D3EE',
      rimAlpha: 0.24,
    });
    drawCleanStandee(ctx, assets, {
      sheetId: 'bio_warden',
      action: 'IDLE',
      wx: W * 0.64,
      footY: H * 0.88,
      size: 168,
      facingRight: false,
      timeSec: t + 0.8,
      rimColor: '#F59E0B',
      rimAlpha: 0.22,
    });
    renderJulianThorneHumanSprite(ctx, {
      x: W * 0.75,
      y: H * 0.87,
      drawSize: 138,
      facingRight: false,
      collarActive: false,
      timeSec: t + 1.1,
      assets,
    });
  }

  ctx.restore(); // End camera pan/zoom

  // Subtle CRT Scanlines & Edge Vignette (ZERO ctx.filter, ZERO ctx.shadowBlur)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  for (let y = 0; y < H; y += 3) {
    ctx.fillRect(0, y, W, 1);
  }
  const vig = ctx.createRadialGradient(
    W * 0.5,
    H * 0.5,
    Math.max(10, H * 0.28),
    W * 0.5,
    H * 0.5,
    Math.max(20, W * 0.64),
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(3, 5, 10, 0.54)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  ctx.restore();
}

export interface EpilogueCanvasProps {
  endingId?: EndingId;
  visualCategory?: EndingVisualCategory;
  beatIndex?: number;
  operativeId: OperativeId;
  outfitId?: OutfitId;
  partnerState?: PartnerState;
  danielLocketRecovered?: boolean;
  whistleblowerDriveRecovered?: boolean;
  hasMasterLedger?: boolean;
  neutralizerInjected?: boolean;
  sector10Mode?: boolean;
  width?: number;
  height?: number;
  className?: string;
  assets?: Record<string, HTMLImageElement | null>;
}

export const EpilogueCanvas: React.FC<EpilogueCanvasProps> = ({
  endingId,
  visualCategory,
  beatIndex = 0,
  operativeId,
  outfitId: rawOutfitId,
  partnerState: rawPartnerState,
  danielLocketRecovered = false,
  whistleblowerDriveRecovered = false,
  hasMasterLedger = false,
  neutralizerInjected = false,
  sector10Mode = false,
  width = 960,
  height = 420,
  className = 'w-full h-full block',
  assets,
}) => {
  const outfitId: OutfitId = rawOutfitId ?? 'standard_issue';
  const resolvedPartnerState: PartnerState = rawPartnerState ?? 'UNINJURED';
  const resolvedVisual: EndingVisualCategory =
    visualCategory ??
    (endingId ? ENDING_REGISTRY[endingId].visualCategory : 'good_coop_dawn');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const camStateRef = useRef<CameraPanState>({zoom: 1, panX: 0, panY: 0});

  const propsRef = useRef({
    visualCategory: resolvedVisual,
    beatIndex,
    operativeId,
    outfitId,
    partnerState: resolvedPartnerState,
    danielLocketRecovered,
    whistleblowerDriveRecovered,
    hasMasterLedger,
    neutralizerInjected,
    sector10Mode,
    width,
    height,
    assets,
  });
  propsRef.current = {
    visualCategory: resolvedVisual,
    beatIndex,
    operativeId,
    outfitId,
    partnerState: resolvedPartnerState,
    danielLocketRecovered,
    whistleblowerDriveRecovered,
    hasMasterLedger,
    neutralizerInjected,
    sector10Mode,
    width,
    height,
    assets,
  };

  useEffect(() => {
    ensureEpilogueAssets(assets);
    void preloadMissingCharacterAssets(assets);
    let raf = 0;
    let lastMs = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastMs) / 1000));
      lastMs = now;
      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const cur = propsRef.current;
        const W = Math.max(320, cur.width);
        const H = Math.max(180, cur.height);
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (
          cvs.width !== Math.floor(W * dpr) ||
          cvs.height !== Math.floor(H * dpr)
        ) {
          cvs.width = Math.floor(W * dpr);
          cvs.height = Math.floor(H * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const tSec = now / 1000;
        const target = resolveBeatCameraTarget(cur.beatIndex, tSec);
        const lerpAlpha = 1 - Math.exp(-dt * 3.4);
        camStateRef.current.zoom +=
          (target.zoom - camStateRef.current.zoom) * lerpAlpha;
        camStateRef.current.panX +=
          (target.panX - camStateRef.current.panX) * lerpAlpha;
        camStateRef.current.panY +=
          (target.panY - camStateRef.current.panY) * lerpAlpha;

        renderEpilogueCompositionFrame(ctx, W, H, tSec, {
          visual: cur.visualCategory,
          operativeId: cur.operativeId,
          outfitId: cur.outfitId,
          partnerState: cur.partnerState,
          danielLocketRecovered: cur.danielLocketRecovered,
          whistleblowerDriveRecovered: cur.whistleblowerDriveRecovered,
          hasMasterLedger: cur.hasMasterLedger,
          neutralizerInjected: cur.neutralizerInjected,
          beatIndex: cur.beatIndex,
          cameraState: camStateRef.current,
          sector10Mode: cur.sector10Mode,
          assets: cur.assets,
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        objectFit: 'contain',
        aspectRatio: `${width} / ${height}`,
      }}
    />
  );
};

/**
 * Miniature key-art thumbnail renderer (240x104 logical) for the 6x2 Endings Gallery.
 * Renders cleanly with ZERO ctx.shadowBlur and ZERO ctx.filter.
 */
export function renderEndingThumbnailFrame(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  visual: EndingVisualCategory,
  operativeId: OperativeId,
  outfitId: OutfitId,
  assets: Record<string, HTMLImageElement | null>,
): void {
  const isElena = operativeId === 'elena';
  const partnerOp: OperativeId = isElena ? 'vance' : 'elena';
  const t = 0.8;

  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#04070D';
  ctx.fillRect(0, 0, W, H);

  const drawMiniPortrait = (
    key:
      | 'vance_hud_portrait'
      | 'elena_hud_portrait'
      | 'daniel_vance_portrait'
      | 'shiba_command_portrait'
      | 'mrluke_architect_portrait'
      | 'operator_radio_portrait',
    px: number,
    py: number,
    pw: number,
    ph: number,
    rimCol: string,
    tintCss?: string,
    portraitOutfitId?: OutfitId,
  ) => {
    const img =
      key === 'vance_hud_portrait' || key === 'elena_hud_portrait'
        ? getBakedOutfitImage(
            key,
            assets,
            portraitOutfitId ?? outfitId,
            key === 'elena_hud_portrait' ? 'elena' : 'vance',
          )
        : assets[key];
    ctx.save();
    ctx.fillStyle = '#060A12';
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 3);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.roundRect(px + 1.5, py + 1.5, pw - 3, ph - 3, 2);
    ctx.clip();

    if (img) {
      const sw =
        typeof HTMLCanvasElement !== 'undefined' &&
        img instanceof HTMLCanvasElement
          ? img.width
          : (img as HTMLImageElement).naturalWidth;
      const sh =
        typeof HTMLCanvasElement !== 'undefined' &&
        img instanceof HTMLCanvasElement
          ? img.height
          : (img as HTMLImageElement).naturalHeight;
      if (sw > 0 && sh > 0) {
        const asp = sw / Math.max(1, sh);
        let dw = pw - 2;
        let dh = dw / asp;
        if (dh < ph - 2) {
          dh = ph - 2;
          dw = dh * asp;
        }
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, px + (pw - dw) * 0.5, py + 1.5, dw, dh);
      }
    }
    if (tintCss) {
      ctx.fillStyle = tintCss;
      ctx.fillRect(px, py, pw, ph);
    }
    ctx.restore();
  };

  if (
    visual === 'site10_coop_chopper' ||
    visual === 'site10_lone_storm' ||
    visual === 'good_coop_dawn' ||
    visual === 'good_solo_dawn'
  ) {
    const isStorm =
      visual === 'site10_coop_chopper' || visual === 'site10_lone_storm';
    const isCoop =
      visual === 'site10_coop_chopper' || visual === 'good_coop_dawn';

    drawWidescreenBackdrop(ctx, assets['sector09_menu_backdrop_bg'], W, H, t, {
      alpha: 0.45,
      zoomBase: 1.04,
      tintOverlay: isStorm
        ? 'rgba(6, 15, 30, 0.55)'
        : 'rgba(24, 34, 48, 0.35)',
    });

    drawMiniPortrait(
      isElena ? 'elena_hud_portrait' : 'vance_hud_portrait',
      10,
      14,
      54,
      68,
      '#22D3EE',
    );
    if (isCoop) {
      drawMiniPortrait(
        partnerOp === 'elena' ? 'elena_hud_portrait' : 'vance_hud_portrait',
        68,
        18,
        50,
        64,
        '#22D3EE',
      );
    } else if (visual === 'good_solo_dawn') {
      drawMiniPortrait('daniel_vance_portrait', 68, 18, 50, 64, '#F59E0B');
    } else {
      drawMiniPortrait(
        'operator_radio_portrait',
        W - 60,
        16,
        50,
        62,
        '#22D3EE',
      );
    }

    drawCleanStandee(ctx, assets, {
      sheetId: operativeId,
      action: 'IDLE',
      wx: isCoop ? W * 0.66 : W * 0.56,
      footY: H - 5,
      size: 64,
      facingRight: true,
      timeSec: t,
      outfitId,
      rimColor: '#22D3EE',
    });
    if (isCoop) {
      drawCleanStandee(ctx, assets, {
        sheetId: partnerOp,
        action: 'IDLE',
        wx: W * 0.82,
        footY: H - 6,
        size: 60,
        facingRight: false,
        timeSec: t + 0.5,
        outfitId: 'standard_issue',
        rimColor: '#22D3EE',
      });
    }
  } else if (
    visual === 'sacrifice_memorial' ||
    visual === 'pyrrhic_redacted'
  ) {
    const isMemorial = visual === 'sacrifice_memorial';
    drawWidescreenBackdrop(
      ctx,
      assets[
        isMemorial ? 'floor_b2_bio_reactor_bg' : 'sector09_menu_backdrop_bg'
      ],
      W,
      H,
      t,
      {
        alpha: 0.48,
        zoomBase: 1.05,
        tintOverlay: isMemorial
          ? 'rgba(34, 14, 30, 0.58)'
          : 'rgba(12, 16, 24, 0.68)',
      },
    );

    drawMiniPortrait(
      isElena ? 'elena_hud_portrait' : 'vance_hud_portrait',
      10,
      14,
      54,
      68,
      '#F59E0B',
    );
    drawMiniPortrait(
      partnerOp === 'elena' ? 'elena_hud_portrait' : 'vance_hud_portrait',
      68,
      18,
      50,
      64,
      isMemorial ? '#F59E0B' : '#94A3B8',
      'rgba(10, 14, 22, 0.42)',
    );
    drawCleanStandee(ctx, assets, {
      sheetId: operativeId,
      action: 'IDLE',
      wx: W * 0.72,
      footY: H - 5,
      size: 64,
      facingRight: true,
      timeSec: t,
      outfitId,
      rimColor: '#F59E0B',
    });
  } else if (
    visual === 'airstrike_breach' ||
    visual === 'cleaner_ambush' ||
    visual === 'zero_hour_core_wipe'
  ) {
    const bgKey =
      visual === 'zero_hour_core_wipe'
        ? 'floor_b2_bio_reactor_bg'
        : visual === 'cleaner_ambush'
          ? 'floor_b1_containment_bg'
          : 'sector09_menu_backdrop_bg';
    drawWidescreenBackdrop(ctx, assets[bgKey], W, H, t, {
      alpha: 0.56,
      zoomBase: 1.06,
      tintOverlay: 'rgba(130, 12, 28, 0.42)',
    });

    drawMiniPortrait(
      isElena ? 'elena_hud_portrait' : 'vance_hud_portrait',
      10,
      14,
      54,
      68,
      '#EF4444',
      'rgba(217, 4, 41, 0.22)',
    );

    if (visual === 'cleaner_ambush') {
      drawMiniPortrait(
        'operator_radio_portrait',
        W - 60,
        14,
        50,
        62,
        '#EF4444',
      );
      drawCleanStandee(ctx, assets, {
        sheetId: 'armored_riot_husk',
        action: 'WALK',
        wx: W * 0.56,
        footY: H - 6,
        size: 66,
        facingRight: false,
        timeSec: t,
        rimColor: '#EF4444',
      });
    } else {
      drawCleanStandee(ctx, assets, {
        sheetId: operativeId,
        action: 'HURT',
        wx: W * 0.46,
        footY: H - 6,
        size: 62,
        facingRight: true,
        timeSec: t,
        outfitId,
        rimColor: '#EF4444',
      });
      drawCleanStandee(ctx, assets, {
        sheetId:
          visual === 'airstrike_breach' ? 'boss_hydra' : 'boss_apex_warden',
        action: 'ATTACK',
        wx: W * 0.78,
        footY: H - 2,
        size: 86,
        facingRight: false,
        timeSec: t,
        rimColor: '#EF4444',
      });
    }
  } else if (visual === 'joke_shiba_booth') {
    drawWidescreenBackdrop(ctx, assets['floor_b2_bio_reactor_bg'], W, H, t, {
      alpha: 0.42,
      zoomBase: 1.04,
      tintOverlay: 'rgba(12, 18, 30, 0.65)',
    });

    drawMiniPortrait('shiba_command_portrait', 10, 12, 54, 68, '#F59E0B');
    drawMiniPortrait(
      isElena ? 'elena_hud_portrait' : 'vance_hud_portrait',
      W - 58,
      14,
      48,
      60,
      '#22D3EE',
    );
    renderShibaDirectorSprite(ctx, {
      x: W * 0.5,
      y: H - 4,
      drawSize: 74,
      timeSec: t,
      withLevers: true,
      assets,
    });
  } else if (visual === 'joke_site99_ufo') {
    drawWidescreenBackdrop(ctx, assets['floor_1f_upper_facility_bg'], W, H, t, {
      alpha: 0.42,
      zoomBase: 1.05,
      tintOverlay: 'rgba(6, 22, 42, 0.55)',
    });
    const beam = ctx.createLinearGradient(W * 0.5, 10, W * 0.5, H);
    beam.addColorStop(0, 'rgba(34, 211, 238, 0.55)');
    beam.addColorStop(1, 'rgba(34, 211, 238, 0.06)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 24, 16);
    ctx.lineTo(W * 0.5 + 24, 16);
    ctx.lineTo(W * 0.5 + 88, H);
    ctx.lineTo(W * 0.5 - 88, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 16, 40, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawCleanStandee(ctx, assets, {
      sheetId: 'vance',
      action: 'IDLE',
      wx: W * 0.28,
      footY: H - 8,
      size: 58,
      facingRight: true,
      timeSec: t,
      rimColor: '#F59E0B',
    });
    drawCleanStandee(ctx, assets, {
      sheetId: 'bio_warden',
      action: 'IDLE',
      wx: W * 0.5,
      footY: H - 10,
      size: 68,
      facingRight: true,
      timeSec: t,
      rimColor: '#22D3EE',
    });
    drawCleanStandee(ctx, assets, {
      sheetId: 'elena',
      action: 'IDLE',
      wx: W * 0.72,
      footY: H - 8,
      size: 56,
      facingRight: false,
      timeSec: t,
      rimColor: '#22D3EE',
    });
  } else {
    drawWidescreenBackdrop(ctx, assets['safe_room_sanctuary_bg'], W, H, t, {
      alpha: 0.52,
      zoomBase: 1.04,
      tintOverlay: 'rgba(18, 14, 24, 0.58)',
    });

    drawMiniPortrait('mrluke_architect_portrait', 10, 12, 54, 68, '#F59E0B');
    renderDevCameoSprite(ctx, {
      x: W * 0.44,
      y: H - 4,
      drawSize: 68,
      facingRight: true,
      withCoffee: true,
      timeSec: t,
      assets,
    });
    drawCleanStandee(ctx, assets, {
      sheetId: 'vance',
      action: 'IDLE',
      wx: W * 0.68,
      footY: H - 5,
      size: 56,
      facingRight: false,
      timeSec: t,
      outfitId: operativeId === 'vance' ? outfitId : 'standard_issue',
      rimColor: '#22D3EE',
    });
    drawCleanStandee(ctx, assets, {
      sheetId: 'elena',
      action: 'IDLE',
      wx: W * 0.84,
      footY: H - 5,
      size: 56,
      facingRight: false,
      timeSec: t + 0.4,
      outfitId: operativeId === 'elena' ? outfitId : 'standard_issue',
      rimColor: '#22D3EE',
    });
  }

  const botGrad = ctx.createLinearGradient(0, H * 0.6, 0, H);
  botGrad.addColorStop(0, 'rgba(6, 9, 15, 0)');
  botGrad.addColorStop(1, 'rgba(6, 9, 15, 0.72)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, H * 0.6, W, H * 0.4);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  for (let y = 0; y < H; y += 3) {
    ctx.fillRect(0, y, W, 1);
  }

  ctx.restore();
}

export interface EndingThumbnailCanvasProps {
  visualCategory: EndingVisualCategory;
  operativeId: OperativeId;
  outfitId?: OutfitId;
  assets?: Record<string, HTMLImageElement | null>;
  className?: string;
}

export const EndingThumbnailCanvas: React.FC<EndingThumbnailCanvasProps> = ({
  visualCategory,
  operativeId,
  outfitId: rawOutfitId,
  assets,
  className = 'w-full h-full block',
}) => {
  const outfitId: OutfitId = rawOutfitId ?? 'standard_issue';
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    const mergedAssets = ensureEpilogueAssets(assets);
    const drawNow = () => {
      if (cancelled) return;
      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (!cvs || !ctx) return;
      const W = 240;
      const H = 104;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (
        cvs.width !== Math.floor(W * dpr) ||
        cvs.height !== Math.floor(H * dpr)
      ) {
        cvs.width = Math.floor(W * dpr);
        cvs.height = Math.floor(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderEndingThumbnailFrame(
        ctx,
        W,
        H,
        visualCategory,
        operativeId,
        outfitId,
        mergedAssets,
      );
    };

    drawNow();
    void preloadMissingCharacterAssets(assets).then(() => {
      ensureEpilogueAssets(assets);
      drawNow();
    });
    const t1 = window.setTimeout(drawNow, 250);
    const t2 = window.setTimeout(drawNow, 800);

    return () => {
      cancelled = true;
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [visualCategory, operativeId, outfitId, assets]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{aspectRatio: '240 / 104'}}
    />
  );
};
