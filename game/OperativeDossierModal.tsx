import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Lock,
  Play,
  RotateCw,
  Settings,
  Shield,
  Sparkles,
  UserCheck,
  Zap,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { TacticalModalShell } from '../components/TacticalModalShell';
import { ASSET_URLS, getZeroHourStartClock } from '../constants';
import { DESIGN_TOKENS } from '../theme';
import {
  gameAudio,
  useIsMobile,
  useOverlayFocusNavigation,
} from '../utils/helper';
import {
  AudioMixerSettings,
  DEFAULT_AUDIO_MIXER_SETTINGS,
  NecrogenesisMetaState,
  createDefaultMetaState,
} from './achievementDirector';
import { GraphicsSettings } from './graphicsSettings';
import {
  ArchivesAndRecordsModal,
  ArchivesTabId,
} from './ArchivesAndRecordsModal';
import {
  OperativeLoadoutFigure,
  getDossierLighterScreenOffset,
  getDossierVancePistolScreenOffset,
} from './CharacterSprites';
import {
  DIFFICULTY_ORDER,
  DIFFICULTY_SPECS,
  loadGlobalUnlockedLoreIds,
} from './difficulty';
import { loadUnlockedEndings } from './endingSystem';
import { ItemIcon } from './ItemIcons';
import { useLocalization } from './localizationDirector';
import {
  DEFAULT_MASTERY_STATE,
  OUTFIT_ORDER,
  OUTFIT_SPECS,
  PersistentMasteryState,
  computeMasterySummary,
  isOutfitUnlocked,
} from './masterySystem';
import { OPERATIVE_SPECS } from './operatives';
import { HudMiniIcon, ProceduralItemIcon } from './ProceduralIcons';
import { SettingsAndControlsModal } from './SettingsAndControlsModal';
import {
  TACTICAL_LOADOUT_TIERS,
  TacticalLoadoutTier,
  getTacticalLoadoutTier,
} from './tacticalLoadoutTiers';
import { TitleSonarCanvas } from './TitleSonarCanvas';
import {
  THROWABLE_STAT_PROFILES,
  WEAPON_STAT_PROFILES,
  WeaponDamageClass,
  getWeaponStatProfile,
} from './weaponStats';
import {
  DifficultyId,
  EndingId,
  EquippedWeapon,
  ItemId,
  OperativeId,
  OutfitId,
  SavedRunSnapshot,
  VisualFilterSetting,
  WeaponItemId,
} from './types';

function getDossierDamageClassColor(dc: WeaponDamageClass): string {
  switch (dc) {
    case 'MELEE_BLADE':
      return '#E2E8F0';
    case 'MELEE_SHOCK':
    case 'CRYO_ENERGY':
      return '#22D3EE';
    case 'MELEE_PLASMA':
      return '#38BDF8';
    case 'CRYO_HEAVY':
    case 'CRYO_EXPLOSIVE':
      return '#67E8F9';
    case 'HEAVY_38_AP':
      return '#F59E0B';
    case 'BUCKSHOT':
      return '#FB923C';
    case 'HEAVY_ORDNANCE':
    case 'EXPLOSIVE':
      return '#EF4444';
    default:
      return '#CBD5E1';
  }
}

interface OperativeDossierModalProps {
  selectedOperative: OperativeId;
  onSelectOperative: (id: OperativeId) => void;
  selectedDifficulty: DifficultyId;
  onSelectDifficulty: (diff: DifficultyId) => void;
  selectedOutfits?: Record<OperativeId, OutfitId>;
  onSelectOutfit?: (opId: OperativeId, outfit: OutfitId) => void;
  masteryState?: PersistentMasteryState;
  metaState?: NecrogenesisMetaState;
  unlockedEndings?: EndingId[];
  achievementsUnlockedCount?: number;
  activeProfileCallsign?: string;
  isSfxMuted?: boolean;
  isMusicMuted?: boolean;
  isVoiceEnabled?: boolean;
  audioSettings?: AudioMixerSettings;
  onUpdateAudioSettings?: (patch: Partial<AudioMixerSettings>) => void;
  graphicsSettings?: GraphicsSettings;
  onUpdateGraphicsSettings?: (next: GraphicsSettings) => void;
  showSpeedrunTimer?: boolean;
  isHudMinimalist?: boolean;
  ngPlusActive?: boolean;
  onToggleMasterAudio?: () => void;
  onToggleSfxMute?: () => void;
  onToggleMusicMute?: () => void;
  onToggleVoice?: () => void;
  onToggleSpeedrunTimer?: () => void;
  onToggleHudMinimalist?: () => void;
  onToggleNgPlus?: () => void;
  onOpenArchives?: (tab?: ArchivesTabId) => void;
  isExternalModalOpen?: boolean;
  onOpenAchievements?: () => void;
  onOpenLeaderboard?: () => void;
  onOpenLanguageModal?: () => void;
  visualFilterSetting?: VisualFilterSetting;
  onChangeVisualFilter?: (setting: VisualFilterSetting) => void;
  onDeploy: (
    id: OperativeId,
    diff: DifficultyId,
    outfit: OutfitId,
    warpSector00?: boolean,
  ) => void;
  savedSnapshot?: SavedRunSnapshot | null;
  onContinueSavedRun?: () => void;
  onStartTraining?: () => void;
  assets?: Record<string, HTMLImageElement | null>;
}

const FONT_DISPLAY = DESIGN_TOKENS.fonts.display;
const FONT_BODY = DESIGN_TOKENS.fonts.body;
const FONT_TELEMETRY = DESIGN_TOKENS.fonts.telemetry;
const C = DESIGN_TOKENS.colors;

const DEFAULT_DOSSIER_FIGURE_SIZE = { width: 320, height: 280 };

interface TacticalBeamStagePreviewProps {
  active: boolean;
  tier: TacticalLoadoutTier;
  operativeId: OperativeId;
  equippedWeapon?: EquippedWeapon;
  figureSize?: { width: number; height: number };
}

const TacticalBeamStagePreview: React.FC<TacticalBeamStagePreviewProps> = ({
  active,
  tier,
  operativeId,
  equippedWeapon = 'pistol_9mm' as EquippedWeapon,
  figureSize = DEFAULT_DOSSIER_FIGURE_SIZE,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<{
    tier: TacticalLoadoutTier;
    operativeId: OperativeId;
    equippedWeapon: EquippedWeapon;
    figureSize: { width: number; height: number };
  }>({ tier, operativeId, equippedWeapon, figureSize });
  stateRef.current = { tier, operativeId, equippedWeapon, figureSize };

  useEffect(() => {
    if (!active) return;
    let raf = 0;

    const render = (nowMs: number) => {
      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const rect = cvs.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cssW = Math.max(220, Math.floor(rect.width || 360));
        const cssH = Math.max(150, Math.floor(rect.height || 210));
        const targetW = Math.floor(cssW * dpr);
        const targetH = Math.floor(cssH * dpr);
        if (cvs.width !== targetW || cvs.height !== targetH) {
          cvs.width = targetW;
          cvs.height = targetH;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const st = stateRef.current;
        const activeTier = st.tier;
        const figW = st.figureSize.width;
        const figH = st.figureSize.height;
        const t = nowMs / 1000;
        const isVance = st.operativeId === 'vance';
        const isElena = st.operativeId === 'elena';
        const opX = cssW * 0.5;
        const opY = cssH * 0.54;
        const emitterAnchor = isElena
          ? getDossierLighterScreenOffset(figW, figH, cssW, cssH, 'elena')
          : getDossierVancePistolScreenOffset(
            figW,
            figH,
            cssW,
            cssH,
            st.equippedWeapon,
            t,
          );
        const originX = emitterAnchor.x;
        const originY = emitterAnchor.y;
        const aimAngle = -0.1 + Math.sin(t * 0.85) * 0.11;

        const elenaFlameRgb = activeTier.flameRgb ?? activeTier.flashlightRgb;
        const elenaFlameColor =
          activeTier.flameColor ?? activeTier.flashlightGlowHex;
        const elenaFlameCore = activeTier.flameCoreHex ?? '#FEF9C3';
        const elenaLightMult = activeTier.lightRadiusMult ?? 1.0;
        const flickA = Math.sin(t * 9.5);
        const flickB = Math.sin(t * 23.0);
        const flickStrength = 0.94 + flickA * 0.045 + flickB * 0.025;

        // 1. Dark Sector-09 Containment Backdrop
        const bgGrad = ctx.createLinearGradient(0, 0, 0, cssH);
        bgGrad.addColorStop(0, '#04070D');
        bgGrad.addColorStop(0.55, isElena ? '#07131E' : '#08101C');
        bgGrad.addColorStop(1, '#03060B');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, cssW, cssH);

        // Tactical Grid & Subtle Bulkhead Silhouette
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.45)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < cssW; gx += 26) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, cssH);
          ctx.stroke();
        }
        for (let gy = 0; gy < cssH; gy += 26) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(cssW, gy);
          ctx.stroke();
        }

        // Ambient Floor Halo aligned under raised dossier footY
        const dossierFootStageY = (cssH - figH) * 0.5 + (figH - 18);
        const haloRx = Math.round(figH * 0.19);
        const haloRy = Math.round(figH * 0.055);
        const floorRgb = isElena ? elenaFlameRgb : activeTier.flashlightRgb;
        const floorHalo = ctx.createRadialGradient(
          opX,
          dossierFootStageY,
          4,
          opX,
          dossierFootStageY,
          Math.max(8, haloRx + 6),
        );
        floorHalo.addColorStop(0, `rgba(${floorRgb}, 0.22)`);
        floorHalo.addColorStop(1, 'rgba(4, 7, 13, 0)');
        ctx.fillStyle = floorHalo;
        ctx.beginPath();
        ctx.ellipse(
          opX,
          dossierFootStageY,
          Math.max(0, haloRx),
          Math.max(0, haloRy),
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();

        const coneRange = Math.max(
          80,
          cssW * 0.46 * activeTier.flashlightRangeMult,
        );

        if (isElena) {
          // 2. Dr. Elena Rostova: 360° Warm Radial Handheld Lighter Illumination Pool
          const poolRadius = Math.max(
            78,
            Math.min(cssW, cssH) *
            0.44 *
            elenaLightMult *
            (1 + flickA * 0.025 + flickB * 0.015),
          );

          ctx.save();
          const poolGrad = ctx.createRadialGradient(
            originX,
            originY,
            3,
            originX,
            originY,
            poolRadius,
          );
          poolGrad.addColorStop(
            0,
            `rgba(255, 252, 235, ${(0.28 * flickStrength).toFixed(3)})`,
          );
          poolGrad.addColorStop(
            0.25,
            `rgba(${elenaFlameRgb}, ${(0.36 * flickStrength).toFixed(3)})`,
          );
          poolGrad.addColorStop(
            0.6,
            `rgba(${elenaFlameRgb}, ${(0.16 * flickStrength).toFixed(3)})`,
          );
          poolGrad.addColorStop(
            0.86,
            `rgba(${elenaFlameRgb}, ${(0.05 * flickStrength).toFixed(3)})`,
          );
          poolGrad.addColorStop(1, `rgba(${elenaFlameRgb}, 0)`);
          ctx.fillStyle = poolGrad;
          ctx.beginPath();
          ctx.arc(originX, originY, poolRadius, 0, Math.PI * 2);
          ctx.fill();

          // Subtle backlight rim aura behind centered operative
          const rimAura = ctx.createRadialGradient(
            opX,
            opY,
            6,
            opX,
            opY,
            68,
          );
          rimAura.addColorStop(
            0,
            `rgba(${elenaFlameRgb}, ${(0.22 * flickStrength).toFixed(3)})`,
          );
          rimAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = rimAura;
          ctx.fillRect(0, 0, cssW, cssH);

          // E-04 UV Bio-Trace Igniter: subtle violet UV ring accents inside the preview pool
          if (activeTier.uvHazardReveal) {
            const uvPulse = 0.6 + 0.4 * Math.sin(t * 6.5);
            ctx.strokeStyle = `rgba(167, 139, 250, ${(0.34 * uvPulse).toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.setLineDash([6, 5]);
            ctx.beginPath();
            ctx.arc(originX, originY, poolRadius * 0.72, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = `rgba(167, 139, 250, ${(0.68 * uvPulse).toFixed(3)})`;
            ctx.lineWidth = 1.6;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.arc(opX - 38, cssH * 0.78, 11, 0, Math.PI * 2);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(opX + 42, cssH * 0.74, 9, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          ctx.restore();
        } else {
          // 2. Marcus Vance: Volumetric Flashlight Cone (driven by TacticalLoadoutTier)
          const coneHalfSpread = 0.28 * activeTier.flashlightSpreadMult;

          ctx.save();
          const beamGrad = ctx.createRadialGradient(
            originX,
            originY,
            4,
            originX,
            originY,
            coneRange,
          );
          beamGrad.addColorStop(0, `rgba(${activeTier.flashlightRgb}, 0.42)`);
          beamGrad.addColorStop(0.45, `rgba(${activeTier.flashlightRgb}, 0.19)`);
          beamGrad.addColorStop(0.82, `rgba(${activeTier.flashlightRgb}, 0.06)`);
          beamGrad.addColorStop(1, `rgba(${activeTier.flashlightRgb}, 0)`);

          ctx.fillStyle = beamGrad;
          ctx.beginPath();
          ctx.moveTo(originX, originY);
          ctx.arc(
            originX,
            originY,
            coneRange,
            aimAngle - coneHalfSpread,
            aimAngle + coneHalfSpread,
          );
          ctx.closePath();
          ctx.fill();

          // Inner focused searchlight core cone
          const coreGrad = ctx.createRadialGradient(
            originX,
            originY,
            2,
            originX,
            originY,
            coneRange * 0.72,
          );
          coreGrad.addColorStop(0, `${activeTier.flashlightGlowHex}55`);
          coreGrad.addColorStop(0.6, `${activeTier.flashlightGlowHex}1A`);
          coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = coreGrad;
          ctx.beginPath();
          ctx.moveTo(originX, originY);
          ctx.arc(
            originX,
            originY,
            coneRange * 0.72,
            aimAngle - coneHalfSpread * 0.45,
            aimAngle + coneHalfSpread * 0.45,
          );
          ctx.closePath();
          ctx.fill();

          // Backlight rim aura behind centered operative
          const rimAura = ctx.createRadialGradient(
            opX,
            opY,
            6,
            opX,
            opY,
            68,
          );
          rimAura.addColorStop(0, `rgba(${activeTier.flashlightRgb}, 0.24)`);
          rimAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = rimAura;
          ctx.fillRect(0, 0, cssW, cssH);
          ctx.restore();
        }

        // 3. Marcus Vance Targeting Laser Beam & Precision Dot (z-20 shoulder-locked foreground)
        const laserLen = Math.min(cssW * 0.44, coneRange * 0.88);
        const laserX2 = Math.min(cssW - 18, originX + Math.cos(aimAngle) * laserLen);
        const laserY2 = Math.max(
          22,
          Math.min(cssH - 22, originY + Math.sin(aimAngle) * laserLen),
        );
        const dotPulse = 1 + Math.sin(t * 6.5) * 0.18;

        const drawLaserBeamAndDot = (targetCtx: CanvasRenderingContext2D) => {
          targetCtx.save();
          targetCtx.strokeStyle = activeTier.laserHex;
          targetCtx.globalAlpha = 0.42;
          targetCtx.lineWidth = 3.4;
          targetCtx.beginPath();
          targetCtx.moveTo(originX, originY);
          targetCtx.lineTo(laserX2, laserY2);
          targetCtx.stroke();

          targetCtx.strokeStyle = activeTier.laserCoreHex;
          targetCtx.globalAlpha = 0.96;
          targetCtx.lineWidth = 1.3;
          targetCtx.beginPath();
          targetCtx.moveTo(originX, originY);
          targetCtx.lineTo(laserX2, laserY2);
          targetCtx.stroke();

          const dotHalo = targetCtx.createRadialGradient(
            laserX2,
            laserY2,
            1,
            laserX2,
            laserY2,
            12 * dotPulse,
          );
          dotHalo.addColorStop(0, `${activeTier.laserDotHex}CC`);
          dotHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
          targetCtx.globalAlpha = 1;
          targetCtx.fillStyle = dotHalo;
          targetCtx.beginPath();
          targetCtx.arc(
            laserX2,
            laserY2,
            Math.max(0, 12 * dotPulse),
            0,
            Math.PI * 2,
          );
          targetCtx.fill();

          targetCtx.fillStyle = activeTier.laserDotHex;
          targetCtx.beginPath();
          targetCtx.arc(laserX2, laserY2, 3.2, 0, Math.PI * 2);
          targetCtx.fill();
          targetCtx.fillStyle = '#FFFFFF';
          targetCtx.beginPath();
          targetCtx.arc(laserX2, laserY2, 1.3, 0, Math.PI * 2);
          targetCtx.fill();
          targetCtx.restore();
        };

        // Subtle CRT Scanlines
        ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
        for (let sy = 0; sy < cssH; sy += 3) {
          ctx.fillRect(0, sy, cssW, 1);
        }

        const fgCvs = fgCanvasRef.current;
        const fgCtx = fgCvs?.getContext('2d');
        if (fgCvs && fgCtx) {
          if (fgCvs.width !== targetW || fgCvs.height !== targetH) {
            fgCvs.width = targetW;
            fgCvs.height = targetH;
          }
          fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          fgCtx.clearRect(0, 0, cssW, cssH);
          if (isVance) {
            drawLaserBeamAndDot(fgCtx);
            // Crisp 3.5px shoulder optics emitter glint locked onto Vance's pauldron
            fgCtx.save();
            fgCtx.globalAlpha = 0.42;
            fgCtx.fillStyle = activeTier.flashlightGlowHex;
            fgCtx.beginPath();
            fgCtx.arc(originX, originY, 5.2, 0, Math.PI * 2);
            fgCtx.fill();

            fgCtx.globalAlpha = 0.94;
            fgCtx.fillStyle = activeTier.flashlightGlowHex;
            fgCtx.beginPath();
            fgCtx.arc(originX, originY, 3.5, 0, Math.PI * 2);
            fgCtx.fill();

            fgCtx.fillStyle = activeTier.laserCoreHex;
            fgCtx.beginPath();
            fgCtx.arc(originX, originY, 1.5, 0, Math.PI * 2);
            fgCtx.fill();
            fgCtx.restore();
          } else if (isElena) {
            // Crisp 2px-3px flickering handheld lighter flame core + soft inner halo at Elena's hand (ZERO shadowBlur)
            const flamePulse = 1 + flickA * 0.1 + flickB * 0.06;
            const swayX = flickB * 0.45;
            const tierScale = Math.max(0.95, Math.min(1.24, elenaLightMult));
            const haloR = Math.max(4, 13 * tierScale * flamePulse);
            const coreR = Math.max(
              1.8,
              2.5 * Math.min(1.15, tierScale) * flamePulse,
            );

            fgCtx.save();
            const haloGrad = fgCtx.createRadialGradient(
              originX,
              originY,
              0.5,
              originX,
              originY,
              haloR,
            );
            haloGrad.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
            haloGrad.addColorStop(0.32, `rgba(${elenaFlameRgb}, 0.62)`);
            haloGrad.addColorStop(0.7, `rgba(${elenaFlameRgb}, 0.24)`);
            haloGrad.addColorStop(1, `rgba(${elenaFlameRgb}, 0)`);
            fgCtx.fillStyle = haloGrad;
            fgCtx.beginPath();
            fgCtx.arc(originX, originY, haloR, 0, Math.PI * 2);
            fgCtx.fill();

            fgCtx.fillStyle = elenaFlameColor;
            fgCtx.beginPath();
            fgCtx.ellipse(
              originX + swayX * 0.5,
              originY - coreR * 0.35,
              coreR * 0.82,
              coreR * 1.25,
              0,
              0,
              Math.PI * 2,
            );
            fgCtx.fill();

            fgCtx.fillStyle = elenaFlameCore;
            fgCtx.beginPath();
            fgCtx.arc(
              originX + swayX * 0.3,
              originY - coreR * 0.15,
              coreR * 0.55,
              0,
              Math.PI * 2,
            );
            fgCtx.fill();
            fgCtx.restore();
          }
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  return (
    <>
      <canvas
        ref={canvasRef}
        data-testid="tactical-beam-stage-preview"
        aria-label={
          operativeId === 'elena'
            ? 'Live Handheld Lighter Flame Stage Preview'
            : 'Live Tactical Beam Optics Stage Preview'
        }
        className="absolute inset-0 z-0 w-full h-full block pointer-events-none"
      />
      <canvas
        ref={fgCanvasRef}
        data-testid="tactical-beam-stage-foreground"
        aria-hidden="true"
        className="absolute inset-0 z-20 w-full h-full block pointer-events-none"
      />
    </>
  );
};

// =============================================================================
// ANIMATED LIVE PREVIEWS FOR MODES 2/4, 3/4 & 4/4
// =============================================================================
const TrainingRangeStagePreview: React.FC<{ active: boolean }> = ({ active }) => {
  const cvsRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const t0 = performance.now();
    const render = (now: number) => {
      const cvs = cvsRef.current;
      if (!cvs) return;
      const ctx = cvs.getContext('2d');
      if (!ctx) return;
      const rect = cvs.getBoundingClientRect();
      const cssW = Math.max(240, Math.round(rect.width || 440));
      const cssH = Math.max(180, Math.round(rect.height || 300));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cvs.width !== Math.round(cssW * dpr) || cvs.height !== Math.round(cssH * dpr)) {
        cvs.width = Math.round(cssW * dpr);
        cvs.height = Math.round(cssH * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const t = (now - t0) / 1000;

      ctx.fillStyle = '#04070D';
      ctx.fillRect(0, 0, cssW, cssH);

      // Subtle range grid
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 24; x < cssW; x += 28) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, cssH); ctx.stroke();
      }
      for (let y = 24; y < cssH; y += 28) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cssW, y); ctx.stroke();
      }

      // Moving sprint pad + ballistic target simulation
      const padX = Math.round(cssW * 0.23);
      const padY = Math.round(cssH * 0.62);
      const targetX = Math.round(cssW * 0.77);
      const targetY = Math.round(cssH * 0.42);
      const cycle = (t % 2.4) / 2.4;

      // Dashed waypoint path
      ctx.save();
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.4)';
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -t * 28;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padX, padY);
      ctx.lineTo(targetX, targetY);
      ctx.stroke();
      ctx.restore();

      // Cyan Sprint Calibration Pad
      const padPulse = 1 + Math.sin(t * 4.2) * 0.12;
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(padX, padY, 26 * padPulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
      ctx.beginPath();
      ctx.arc(padX, padY, 20, 0, Math.PI * 2);
      ctx.fill();

      // Moving operative chevron near pad -> lane
      const opX = padX + Math.sin(t * 1.6) * 28;
      const opY = padY - 26 + Math.cos(t * 1.6) * 14;
      const aimAngle = Math.atan2(targetY - opY, targetX - opX) + Math.sin(t * 3.1) * 0.05;

      // Flashlight sweep cone toward ballistic target
      const beam = ctx.createRadialGradient(opX, opY, 4, opX, opY, cssW * 0.68);
      beam.addColorStop(0, 'rgba(34, 211, 238, 0.28)');
      beam.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(opX, opY);
      ctx.arc(opX, opY, cssW * 0.68, aimAngle - 0.24, aimAngle + 0.24);
      ctx.closePath();
      ctx.fill();

      // Laser lock line
      ctx.strokeStyle = cycle > 0.72 ? '#F59E0B' : '#EF4444';
      ctx.lineWidth = cycle > 0.72 ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(opX, opY);
      ctx.lineTo(targetX, targetY);
      ctx.stroke();

      // Ballistic bullseye target rings
      const hitFlash = Math.max(0, 1 - Math.abs(cycle - 0.78) * 10);
      for (const r of [30, 20, 10]) {
        ctx.strokeStyle = hitFlash > 0.2 ? '#FACC15' : '#EF4444';
        ctx.lineWidth = r === 10 ? 2.5 : 1.6;
        ctx.beginPath();
        ctx.arc(targetX, targetY, r + hitFlash * 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (hitFlash > 0.05) {
        ctx.strokeStyle = `rgba(250, 204, 21, ${hitFlash * 0.8})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(targetX, targetY, 32 + (1 - hitFlash) * 28, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Operative chevron dot
      ctx.fillStyle = '#22D3EE';
      ctx.beginPath();
      ctx.arc(opX, opY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Clean HUD labels
      ctx.font = 'bold 14px "JetBrains Mono", monospace';
      ctx.fillStyle = '#22D3EE';
      ctx.fillText('PAD 01', padX - 24, padY + 46);
      ctx.fillStyle = hitFlash > 0.2 ? '#FACC15' : '#F8FAFC';
      ctx.fillText(hitFlash > 0.2 ? 'HIT +100' : 'TARGET', targetX - 30, targetY + 52);

      // CRT scanlines
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      for (let sy = 0; sy < cssH; sy += 3) ctx.fillRect(0, sy, cssW, 1);

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  return (
    <canvas
      ref={cvsRef}
      data-testid="training-range-stage-preview"
      aria-label="Animated Training Range Live Preview"
      className="absolute inset-0 z-0 w-full h-full block pointer-events-none"
    />
  );
};

const ArchivesVaultStagePreview: React.FC<{
  active: boolean;
  medalsUnlocked: number;
  endingsUnlocked: number;
  masteryPercent: number;
}> = ({ active, medalsUnlocked, endingsUnlocked, masteryPercent }) => {
  const cvsRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const t0 = performance.now();
    const render = (now: number) => {
      const cvs = cvsRef.current;
      if (!cvs) return;
      const ctx = cvs.getContext('2d');
      if (!ctx) return;
      const rect = cvs.getBoundingClientRect();
      const cssW = Math.max(240, Math.round(rect.width || 440));
      const cssH = Math.max(180, Math.round(rect.height || 300));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cvs.width !== Math.round(cssW * dpr) || cvs.height !== Math.round(cssH * dpr)) {
        cvs.width = Math.round(cssW * dpr);
        cvs.height = Math.round(cssH * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const t = (now - t0) / 1000;

      ctx.fillStyle = '#04070D';
      ctx.fillRect(0, 0, cssW, cssH);

      // Rotating Hexagonal Containment Seal on center-left
      const cx = Math.round(cssW * 0.34);
      const cy = Math.round(cssH * 0.5);
      const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 110);
      glow.addColorStop(0, 'rgba(245, 158, 11, 0.24)');
      glow.addColorStop(1, 'rgba(4, 7, 13, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, cssW, cssH);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.32);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const hx = Math.cos(a) * 68;
        const hy = Math.sin(a) * 68;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const nx = Math.cos(a) * 68;
        const ny = Math.sin(a) * 68;
        ctx.fillStyle = (Math.floor(t * 2.2) % 6 === i) ? '#22D3EE' : '#F59E0B';
        ctx.beginPath();
        ctx.arc(nx, ny, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.font = 'bold 20px "JetBrains Mono", monospace';
      ctx.fillStyle = '#F8FAFC';
      ctx.textAlign = 'center';
      ctx.fillText(`${masteryPercent}%`, cx, cy + 7);
      ctx.textAlign = 'left';

      // Right-side animated record telemetry cards
      const cardX = Math.round(cssW * 0.56);
      const cardW = cssW - cardX - 18;
      const rows = [
        { label: 'MEDALS', val: `${medalsUnlocked} / 30`, pct: medalsUnlocked / 30, col: '#F59E0B' },
        { label: 'ENDINGS', val: `${endingsUnlocked} / 12`, pct: endingsUnlocked / 12, col: '#22D3EE' },
        { label: 'MASTERY', val: `${masteryPercent}%`, pct: masteryPercent / 100, col: '#34D399' },
      ];
      rows.forEach((row, idx) => {
        const ry = Math.round(cssH * 0.22 + idx * 62);
        ctx.fillStyle = '#0C121C';
        ctx.strokeStyle = (Math.floor(t * 0.9) % 3 === idx) ? row.col : '#1E293B';
        ctx.lineWidth = 1.5;
        ctx.fillRect(cardX, ry, cardW, 48);
        ctx.strokeRect(cardX, ry, cardW, 48);

        ctx.font = 'bold 14px "JetBrains Mono", monospace';
        ctx.fillStyle = '#CBD5E1';
        ctx.fillText(row.label, cardX + 10, ry + 20);
        ctx.fillStyle = row.col;
        ctx.textAlign = 'right';
        ctx.fillText(row.val, cardX + cardW - 10, ry + 20);
        ctx.textAlign = 'left';

        ctx.fillStyle = '#04070D';
        ctx.fillRect(cardX + 10, ry + 30, cardW - 20, 7);
        const animW = Math.max(8, (cardW - 20) * Math.max(row.pct, 0.14 + Math.sin(t * 2.5 + idx) * 0.06));
        ctx.fillStyle = row.col;
        ctx.fillRect(cardX + 10, ry + 30, animW, 7);
      });

      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      for (let sy = 0; sy < cssH; sy += 3) ctx.fillRect(0, sy, cssW, 1);

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [active, medalsUnlocked, endingsUnlocked, masteryPercent]);

  return (
    <canvas
      ref={cvsRef}
      data-testid="archives-vault-stage-preview"
      aria-label="Animated Archives and Vault Records Preview"
      className="absolute inset-0 z-0 w-full h-full block pointer-events-none"
    />
  );
};

const SettingsSystemsStagePreview: React.FC<{ active: boolean }> = ({ active }) => {
  const cvsRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const t0 = performance.now();
    const render = (now: number) => {
      const cvs = cvsRef.current;
      if (!cvs) return;
      const ctx = cvs.getContext('2d');
      if (!ctx) return;
      const rect = cvs.getBoundingClientRect();
      const cssW = Math.max(240, Math.round(rect.width || 440));
      const cssH = Math.max(180, Math.round(rect.height || 300));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cvs.width !== Math.round(cssW * dpr) || cvs.height !== Math.round(cssH * dpr)) {
        cvs.width = Math.round(cssW * dpr);
        cvs.height = Math.round(cssH * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const t = (now - t0) / 1000;

      ctx.fillStyle = '#04070D';
      ctx.fillRect(0, 0, cssW, cssH);

      // Top zone: Live Audio Equalizer Bars + Sine Wave
      const eqTop = Math.round(cssH * 0.14);
      const eqH = Math.round(cssH * 0.34);
      ctx.fillStyle = '#0C121C';
      ctx.strokeStyle = '#1E293B';
      ctx.fillRect(18, eqTop, cssW - 36, eqH);
      ctx.strokeRect(18, eqTop, cssW - 36, eqH);

      const bars = 14;
      const barAreaW = cssW - 60;
      const stepW = barAreaW / bars;
      for (let i = 0; i < bars; i++) {
        const amp = 0.25 + 0.65 * Math.abs(Math.sin(t * 3.4 + i * 0.55));
        const bh = Math.round((eqH - 22) * amp);
        const bx = 30 + i * stepW + 3;
        const by = eqTop + eqH - 10 - bh;
        ctx.fillStyle = amp > 0.72 ? '#F59E0B' : '#22D3EE';
        ctx.fillRect(bx, by, Math.max(8, stepW - 8), bh);
      }

      // Bottom zone: Animated Touch Stick + Fire Ring Preview
      const stickX = Math.round(cssW * 0.28);
      const stickY = Math.round(cssH * 0.73);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(stickX, stickY, 34, 0, Math.PI * 2);
      ctx.stroke();
      const knobX = stickX + Math.cos(t * 2.2) * 14;
      const knobY = stickY + Math.sin(t * 2.2) * 14;
      ctx.fillStyle = '#22D3EE';
      ctx.beginPath();
      ctx.arc(knobX, knobY, 13, 0, Math.PI * 2);
      ctx.fill();

      // Right: Pulsing Fire + Action Buttons
      const fireX = Math.round(cssW * 0.72);
      const fireY = Math.round(cssH * 0.73);
      const firePulse = 1 + Math.sin(t * 4.5) * 0.14;
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(fireX, fireY, 26 * firePulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.beginPath();
      ctx.arc(fireX, fireY, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = 'bold 14px "JetBrains Mono", monospace';
      ctx.fillStyle = '#CBD5E1';
      ctx.textAlign = 'center';
      ctx.fillText('MOVE', stickX, stickY + 52);
      ctx.fillText('FIRE', fireX, fireY + 52);
      ctx.textAlign = 'left';

      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      for (let sy = 0; sy < cssH; sy += 3) ctx.fillRect(0, sy, cssW, 1);

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  return (
    <canvas
      ref={cvsRef}
      data-testid="settings-systems-stage-preview"
      aria-label="Animated Audio and Controls Preview"
      className="absolute inset-0 z-0 w-full h-full block pointer-events-none"
    />
  );
};

export const OperativeDossierModal: React.FC<OperativeDossierModalProps> = ({
  selectedOperative,
  onSelectOperative,
  selectedDifficulty,
  onSelectDifficulty,
  selectedOutfits,
  onSelectOutfit,
  masteryState,
  metaState,
  unlockedEndings: unlockedEndingsProp,
  achievementsUnlockedCount = 0,
  activeProfileCallsign: _activeProfileCallsign,
  isSfxMuted = false,
  isMusicMuted = false,
  isVoiceEnabled = true,
  audioSettings,
  onUpdateAudioSettings,
  graphicsSettings,
  onUpdateGraphicsSettings,
  showSpeedrunTimer = false,
  isHudMinimalist = false,
  ngPlusActive = false,
  onToggleMasterAudio,
  onToggleSfxMute,
  onToggleMusicMute,
  onToggleVoice,
  onToggleSpeedrunTimer,
  onToggleHudMinimalist,
  onToggleNgPlus,
  onOpenArchives,
  isExternalModalOpen = false,
  onOpenLanguageModal,
  visualFilterSetting,
  onChangeVisualFilter,
  onDeploy,
  savedSnapshot,
  onContinueSavedRun,
  onStartTraining,
  assets,
}: OperativeDossierModalProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const previewStageRef = useRef<HTMLDivElement | null>(null);
  const isMobile = useIsMobile();
  const { locale, t, getDifficultyText, getOperativeText, getItemText } =
    useLocalization();

  const [stage, setStage] = useState<'TITLE' | 'BRIEFING'>('TITLE');
  const [titleModeIdx, setTitleModeIdx] = useState<number>(0);
  const [briefingPageIdx, setBriefingPageIdx] = useState<number>(0);
  const [stageBounds, setStageBounds] = useState<{
    width: number;
    height: number;
  }>({ width: 420, height: 220 });

  useEffect(() => {
    if (stage !== 'BRIEFING') return;
    const el = previewStageRef.current;
    if (!el) return;

    const updateBounds = (w: number, h: number) => {
      if (w <= 0 || h <= 0) return;
      const nextW = Math.round(w);
      const nextH = Math.round(h);
      setStageBounds((prev) =>
        prev.width === nextW && prev.height === nextH
          ? prev
          : { width: nextW, height: nextH },
      );
    };

    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      updateBounds(rect.width, rect.height);
    }

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const cr = entry.contentRect;
        if (cr.width > 0 && cr.height > 0) {
          updateBounds(cr.width, cr.height);
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [stage, briefingPageIdx]);

  // Locked briefing preview stage dimensions so sprites never jump or rescale across tiers/operatives
  const figureSize = useMemo(
    () => ({
      width: 300,
      height: 242,
    }),
    [],
  );
  const [showArchivesModal, setShowArchivesModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [settingsInitialSlide, setSettingsInitialSlide] = useState<
    number | undefined
  >(undefined);

  useOverlayFocusNavigation(
    containerRef,
    stage === 'TITLE' &&
    !showArchivesModal &&
    !showSettingsModal &&
    !isExternalModalOpen,
  );

  const unlockedEndings = unlockedEndingsProp ?? loadUnlockedEndings();
  const activeSpec = OPERATIVE_SPECS[selectedOperative];
  const activeOpText = getOperativeText(selectedOperative);
  const activeStartClock = getZeroHourStartClock(
    selectedDifficulty,
    selectedOperative,
  );

  const safeMasteryState = masteryState ?? DEFAULT_MASTERY_STATE;
  const safeOutfits: Record<OperativeId, OutfitId> = {
    vance:
      selectedOutfits?.vance ??
      safeMasteryState.selectedOutfits?.vance ??
      'standard_issue',
    elena:
      selectedOutfits?.elena ??
      safeMasteryState.selectedOutfits?.elena ??
      'standard_issue',
  };
  const rawActiveOutfitId = safeOutfits[selectedOperative] ?? 'standard_issue';
  const activeOutfitId: OutfitId = TACTICAL_LOADOUT_TIERS[rawActiveOutfitId]
    ? rawActiveOutfitId
    : 'standard_issue';

  // Single-Tier Carousel Preview State: changes strictly via < / >, dots, or ArrowLeft/ArrowRight
  const [selectedPreviewOutfitId, setSelectedPreviewOutfitId] =
    useState<OutfitId>(activeOutfitId);

  useEffect(() => {
    setSelectedPreviewOutfitId(activeOutfitId);
  }, [selectedOperative, activeOutfitId, stage]);

  const previewOutfitId: OutfitId = TACTICAL_LOADOUT_TIERS[
    selectedPreviewOutfitId
  ]
    ? selectedPreviewOutfitId
    : 'standard_issue';
  const activeTierIdx = Math.max(0, OUTFIT_ORDER.indexOf(previewOutfitId));
  const previewOutfitDef = OUTFIT_SPECS[previewOutfitId];
  const previewTier = getTacticalLoadoutTier(previewOutfitId, selectedOperative);
  const previewUnlocked = isOutfitUnlocked(previewOutfitId, safeMasteryState);
  const isSelectedPreviewUnlocked = previewUnlocked;

  const selectCarouselTier = (nextOutfitId: OutfitId) => {
    setSelectedPreviewOutfitId(nextOutfitId);
    const unlocked = isOutfitUnlocked(nextOutfitId, safeMasteryState);
    if (unlocked) {
      gameAudio.playCrispClick();
      onSelectOutfit?.(selectedOperative, nextOutfitId);
    } else {
      gameAudio.playHoverMicroTone();
    }
  };

  const stepCarouselTier = (delta: -1 | 1) => {
    const nextIdx =
      (activeTierIdx + delta + OUTFIT_ORDER.length) % OUTFIT_ORDER.length;
    const nextOutfitId = OUTFIT_ORDER[nextIdx];
    if (nextOutfitId) {
      selectCarouselTier(nextOutfitId);
    }
  };
  const stepCarouselTierRef = useRef(stepCarouselTier);
  stepCarouselTierRef.current = stepCarouselTier;

  const globalLoreIds = loadGlobalUnlockedLoreIds();
  const masterySummary = computeMasterySummary(safeMasteryState, globalLoreIds);

  const resolvedAudioSettings: AudioMixerSettings = audioSettings ?? {
    ...DEFAULT_AUDIO_MIXER_SETTINGS,
    bgmMuted: isMusicMuted,
    sfxMuted: isSfxMuted,
    voiceMuted: !isVoiceEnabled,
    masterMuted: isSfxMuted && isMusicMuted,
  };

  // ESC closes sub-modals first, or returns from Stage B to Stage A; ArrowLeft/ArrowRight steps Tier Carousel
  useEffect(() => {
    if (isExternalModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        stage === 'BRIEFING' &&
        !showArchivesModal &&
        !showSettingsModal &&
        (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
      ) {
        const targetEl = e.target as HTMLElement | null;
        const tag = targetEl?.tagName?.toUpperCase() ?? '';
        if (
          tag !== 'INPUT' &&
          tag !== 'TEXTAREA' &&
          tag !== 'SELECT' &&
          !targetEl?.isContentEditable
        ) {
          e.preventDefault();
          e.stopPropagation();
          stepCarouselTierRef.current(e.key === 'ArrowLeft' ? -1 : 1);
          return;
        }
      }
      if (e.key !== 'Escape' && e.code !== 'Escape') return;
      if (showSettingsModal) {
        e.preventDefault();
        e.stopPropagation();
        gameAudio.playCrispClick();
        setShowSettingsModal(false);
        return;
      }
      if (showArchivesModal) {
        e.preventDefault();
        e.stopPropagation();
        gameAudio.playCrispClick();
        setShowArchivesModal(false);
        return;
      }
      if (stage === 'BRIEFING') {
        e.preventDefault();
        e.stopPropagation();
        gameAudio.playCrispClick();
        setStage('TITLE');
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [showArchivesModal, showSettingsModal, stage, isExternalModalOpen]);

  const firepowerPct = activeSpec.comparisonBars.firepower;
  const survivabilityPct =
    selectedOperative === 'vance'
      ? Math.round(
        (activeSpec.comparisonBars.vitality +
          (1 - activeSpec.physicalDamageTakenMultiplier) * 100 +
          48) /
        2,
      )
      : Math.round(
        (activeSpec.comparisonBars.vitality +
          (1 - activeSpec.infectionChanceMultiplier) * 60) /
        2,
      );
  const mobilityCraftPct = Math.round(
    (activeSpec.comparisonBars.mobility +
      activeSpec.comparisonBars.capacity +
      activeSpec.comparisonBars.science) /
    3,
  );

  const stageBStatBars = [
    {
      key: 'firepower',
      label: t('menu.statFirepowerHandling'),
      value: firepowerPct,
      color: firepowerPct >= 55 ? C.cyan : C.amber,
    },
    {
      key: 'survivability',
      label: t('menu.statSurvivability'),
      value: survivabilityPct,
      color: survivabilityPct >= 55 ? C.cyan : C.amber,
    },
    {
      key: 'mobilityCraft',
      label: t('menu.statMobilityCraft'),
      value: mobilityCraftPct,
      color: mobilityCraftPct >= 55 ? C.cyan : C.amber,
    },
  ];

  const starterLoadoutChips: ItemId[] =
    selectedOperative === 'vance'
      ? [
        'pistol_9mm',
        'combat_knife',
        'frag_grenade',
        'tactical_flashlight',
        'security_override_card',
      ]
      : [
        'revolver_38',
        'stun_baton',
        'cryo_canister',
        'bio_scanner',
        'lab_access_badge',
      ];

  const starterWeaponStats =
    selectedOperative === 'vance'
      ? (() => {
        const p9 = getWeaponStatProfile('pistol_9mm');
        const kn = getWeaponStatProfile('combat_knife');
        const fg = THROWABLE_STAT_PROFILES.frag_grenade;
        return [
          {
            itemId: 'pistol_9mm' as ItemId,
            roleLabel: 'SIDEARM',
            name: p9.displayName,
            damageClass: p9.damageClass,
            trait: `${p9.baseDamage} DMG • ${p9.traitTag}`,
          },
          {
            itemId: 'combat_knife' as ItemId,
            roleLabel: 'MELEE',
            name: kn.displayName,
            damageClass: kn.damageClass,
            trait: `${kn.baseDamage} DMG • ${kn.traitTag}`,
          },
          {
            itemId: 'frag_grenade' as ItemId,
            roleLabel: '[X] THROW',
            name: fg.displayName,
            damageClass: fg.damageClass,
            trait: `${fg.baseDamage} AoE • ${fg.traitTag}`,
          },
        ];
      })()
      : (() => {
        const r38 = getWeaponStatProfile('revolver_38');
        const sb = getWeaponStatProfile('stun_baton');
        const cc = THROWABLE_STAT_PROFILES.cryo_canister;
        return [
          {
            itemId: 'revolver_38' as ItemId,
            roleLabel: 'SIDEARM',
            name: r38.displayName,
            damageClass: r38.damageClass,
            trait: `${r38.baseDamage} DMG • ${r38.traitTag}`,
          },
          {
            itemId: 'stun_baton' as ItemId,
            roleLabel: 'MELEE',
            name: sb.displayName,
            damageClass: sb.damageClass,
            trait: `${sb.baseDamage} DMG • ${sb.traitTag}`,
          },
          {
            itemId: 'cryo_canister' as ItemId,
            roleLabel: '[X] THROW',
            name: 'Liquid Cryo-Canister',
            damageClass: cc.damageClass,
            trait: `${cc.baseDamage} AoE • ${cc.traitTag}`,
          },
        ];
      })();

  const tierWeaponProfile =
    previewTier.startingGearItemId in WEAPON_STAT_PROFILES
      ? getWeaponStatProfile(previewTier.startingGearItemId as WeaponItemId)
      : null;

  const entryLineText =
    selectedOperative === 'vance'
      ? t('menu.entryVanceLine', { clock: activeStartClock })
      : t('menu.entryElenaLine', { clock: activeStartClock });

  const difficultyRuleSummary =
    selectedDifficulty === 'standard'
      ? t('menu.diffRuleStandard')
      : selectedDifficulty === 'hardcore'
        ? t('menu.diffRuleHardcore')
        : t('menu.diffRuleNightmare');

  const difficultySemanticColor = (diffId: DifficultyId): string => {
    if (diffId === 'nightmare') return C.crimson;
    if (diffId === 'hardcore') return C.amber;
    return C.cyan;
  };

  const hasSavedRun = Boolean(savedSnapshot && onContinueSavedRun);
  const cleanStr = (s: string) =>
    s.replace(/[—–-]/g, ' ').replace(/\s{2,}/g, ' ').trim();

  type TitleModeEntry = {
    id: 'CONTINUE' | 'CAMPAIGN' | 'TRAINING' | 'ARCHIVES' | 'SETTINGS';
    eyebrow: string;
    title: string;
    badge: string;
    accent: string;
    description: string;
    ctaLabel: string;
    testId?: string;
    onSelect: () => void;
  };

  const titleModes: TitleModeEntry[] = [];
  if (hasSavedRun && onContinueSavedRun) {
    titleModes.push({
      id: 'CONTINUE',
      eyebrow: 'SAVED OPERATION',
      title: cleanStr(t('menu.continueBtn')),
      badge: 'CRT VAULT READY',
      accent: '#10B981',
      description:
        'Continue your saved survival run with all items, keys, and cleared rooms.',
      ctaLabel: 'RESUME SAVED RUN',
      onSelect: () => {
        gameAudio.playConfirmSelect();
        onContinueSavedRun();
      },
    });
  }
  titleModes.push({
    id: 'CAMPAIGN',
    eyebrow: 'STORY MODE',
    title: cleanStr(t('menu.storyCampaignBtn')),
    badge: '2 OPERATIVES',
    accent: '#22D3EE',
    description:
      'Explore the locked lab, manage scarce ammo and herbs, and escape before Zero Hour.',
    ctaLabel: 'SELECT OPERATIVE',
    testId: 'start-button',
    onSelect: () => {
      gameAudio.playConfirmSelect();
      setBriefingPageIdx(0);
      setStage('BRIEFING');
    },
  });
  if (onStartTraining) {
    titleModes.push({
      id: 'TRAINING',
      eyebrow: 'FIRING RANGE',
      title: 'TRAINING AREA',
      badge: 'SAFE DRILLS',
      accent: '#22D3EE',
      description:
        'Practice moving, aiming, reloading, dodging, and shooting targets with zero risk.',
      ctaLabel: 'ENTER TRAINING AREA',
      testId: 'training-area-button',
      onSelect: () => {
        gameAudio.playConfirmSelect();
        onStartTraining();
      },
    });
  }
  titleModes.push({
    id: 'ARCHIVES',
    eyebrow: 'RECORDS VAULT',
    title: 'ARCHIVES AND RECORDS',
    badge: `${achievementsUnlockedCount}/30 MEDALS`,
    accent: '#F59E0B',
    description:
      'View your medals, top scores, unlocked endings, and bonus gear challenges.',
    ctaLabel: 'OPEN ARCHIVES AND RECORDS',
    testId: 'title-archives-btn',
    onSelect: () => {
      gameAudio.playCrispClick();
      if (onOpenArchives) {
        onOpenArchives('ACHIEVEMENTS');
      } else {
        setShowArchivesModal(true);
      }
    },
  });
  titleModes.push({
    id: 'SETTINGS',
    eyebrow: 'SYSTEM OPTIONS',
    title: 'SETTINGS AND CONTROLS',
    badge: 'AUDIO AND TOUCH',
    accent: '#94A3B8',
    description:
      'Adjust sound volume, display options, keyboard keys, and mobile touch controls.',
    ctaLabel: 'OPEN SETTINGS AND CONTROLS',
    testId: 'title-settings-btn',
    onSelect: () => {
      gameAudio.playCrispClick();
      setSettingsInitialSlide(undefined);
      setShowSettingsModal(true);
    },
  });

  const safeTitleModeIdx = Math.min(titleModeIdx, titleModes.length - 1);
  const activeTitleMode = titleModes[safeTitleModeIdx] ?? titleModes[0];
  const BRIEFING_PAGE_LABELS = [
    'LIVE RIG PREVIEW',
    'COMBAT PROFILE',
    'MISSION DIFFICULTY',
  ] as const;

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sector09-main-title"
      data-overlay-container=""
      data-playground-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060B] text-slate-100 select-none overflow-hidden"
      style={{ fontFamily: FONT_BODY }}>
      {/* =====================================================================
          STAGE A — 9:16 PORTRAIT-LOCKED TITLE STAGE (DESKTOP + MOBILE)
      ===================================================================== */}
      <div
        className="relative h-full w-full flex flex-col justify-between overflow-hidden bg-[#06090F] border-x border-[#1E293B]/60 shadow-[0_0_64px_rgba(0,0,0,0.92)]"
        style={{
          maxWidth: 'min(100vw, calc(100dvh * 9 / 16))',
          aspectRatio: '9 / 16',
        }}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
          <img
            src={ASSET_URLS.sector09_menu_backdrop_bg}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-80 brightness-110 contrast-[1.04] pointer-events-none select-none"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,9,15,0.52) 0%, rgba(6,9,15,0.34) 45%, rgba(6,9,15,0.72) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-15"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 1px, transparent 1px, transparent 3px)',
          }}
        />

        {/* Centered Borderless Ambient Sonar Projection */}
        <div className="block absolute inset-0 pointer-events-none z-0 opacity-70">
          <TitleSonarCanvas
            active={stage === 'TITLE' && !showArchivesModal && !showSettingsModal}
            ambient
          />
        </div>

        {/* Main Hero Workspace (Balanced Symmetric Vertical Margins) */}
        <main className="relative z-10 flex-1 min-h-0 flex flex-col gap-3 px-4 pt-[48px] pb-[48px] overflow-hidden">
        {/* 1. Bold Title Lockup */}
        <div className="shrink-0 w-full max-w-[492px] mx-auto flex flex-col items-center text-center">
          <h1
            id="sector09-main-title"
            className="font-black tracking-[0.06em] text-white leading-[0.94]"
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: '30px',
              textShadow:
                '0 2px 22px rgba(0,0,0,0.75), 0 0 24px rgba(34,211,238,0.24)',
            }}>
            NECROGENESIS
          </h1>
          <div
            className="text-[15px] font-bold tracking-[0.38em] text-cyan-400 uppercase mt-1.5"
            style={{
              fontFamily: FONT_DISPLAY,
              textShadow: '0 2px 12px rgba(0,0,0,0.75)',
            }}>
            ZERO HOUR
          </div>
          <div
            aria-hidden="true"
            className="w-24 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent mt-2"
          />
        </div>

        {/* 2. ONE FOCUSED MODE PREVIEW CARD AT A TIME */}
        {activeTitleMode && (
          <div className="flex-1 min-h-0 w-full max-w-[492px] mx-auto flex flex-col gap-2.5 overflow-hidden">
            <div
              className="flex-1 min-h-0 rounded-xl border bg-[#06090F]/92 backdrop-blur-md p-3 flex flex-col gap-2.5 shadow-[0_0_32px_rgba(6,9,15,0.88)] overflow-hidden"
              style={{ borderColor: `${activeTitleMode.accent}88` }}>
              {/* Eyebrow + Side Badge + Title */}
              <div className="shrink-0 space-y-1 border-b border-[#1E293B] pb-2">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="text-[14px] font-bold tracking-[0.08em]"
                    style={{
                      fontFamily: FONT_TELEMETRY,
                      color: activeTitleMode.accent,
                    }}>
                    {activeTitleMode.eyebrow}
                  </div>
                  <span
                    className="px-2.5 py-0.5 rounded border text-[14px] font-bold bg-[#0C121C] shrink-0"
                    style={{
                      fontFamily: FONT_TELEMETRY,
                      color: activeTitleMode.accent,
                      borderColor: `${activeTitleMode.accent}66`,
                    }}>
                    {activeTitleMode.badge}
                  </span>
                </div>
                <div
                  className="text-[22px] font-bold text-[#F8FAFC] leading-tight"
                  style={{ fontFamily: FONT_DISPLAY }}>
                  {activeTitleMode.title}
                </div>
              </div>

              {/* Prominent Live Preview Stage */}
              <div className="relative w-full flex-1 min-h-[260px] rounded-lg border border-[#334155] bg-[#04070D] overflow-hidden flex flex-col">
                {(activeTitleMode.id === 'CAMPAIGN' ||
                  activeTitleMode.id === 'CONTINUE') && (
                    <>
                      <div className="relative flex-1 min-h-[220px] w-full flex items-center justify-center overflow-hidden">
                        <TacticalBeamStagePreview
                          active={
                            stage === 'TITLE' &&
                            !showArchivesModal &&
                            !showSettingsModal
                          }
                          tier={previewTier}
                          operativeId={selectedOperative}
                          equippedWeapon={activeSpec.starterHolsters[0]!}
                          figureSize={{ width: 375, height: 320 }}
                        />
                        <div className="relative z-10 flex items-center justify-center pointer-events-none">
                          <OperativeLoadoutFigure
                            operativeId={selectedOperative}
                            outfitId={activeOutfitId}
                            equippedWeapon={activeSpec.starterHolsters[0]!}
                            holsters={activeSpec.starterHolsters}
                            weaponMag={selectedOperative === 'elena' ? 6 : 12}
                            maxMag={selectedOperative === 'elena' ? 6 : 12}
                            hp={activeSpec.baseMaxHp}
                            maxHp={activeSpec.baseMaxHp}
                            infected={false}
                            compactDossier
                            transparentBackdrop
                            hideWeaponBadge
                            dossierSize={{ width: 375, height: 320 }}
                            assets={assets}
                          />
                        </div>
                      </div>

                      {/* Concise Selected Operative Strip */}
                      <div
                        data-testid="title-campaign-operative-info"
                        className="relative z-30 shrink-0 border-t border-[#1E293B] bg-[#06090F]/90 px-3 py-2 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div
                            className="text-[14px] font-bold leading-tight"
                            style={{
                              fontFamily: FONT_TELEMETRY,
                              color: selectedOperative === 'elena' ? '#F59E0B' : '#22D3EE',
                            }}>
                            {selectedOperative === 'vance'
                              ? 'MARCUS VANCE | BREACHER'
                              : 'DR. ELENA | BIOCHEMIST'}
                          </div>
                          <div className="text-[14px] text-[#CBD5E1] leading-tight">
                            {selectedOperative === 'vance'
                              ? '105 HP | Heavy Firepower'
                              : '85 HP | Stealth & Herb Bonus'}
                          </div>
                        </div>
                        <button
                          type="button"
                          data-testid="title-swap-operative-btn"
                          onClick={() => {
                            gameAudio.playCrispClick();
                            onSelectOperative(
                              selectedOperative === 'vance' ? 'elena' : 'vance',
                            );
                          }}
                          style={{ fontFamily: FONT_TELEMETRY }}
                          className="min-h-[42px] px-3 rounded border border-[#22D3EE]/70 bg-[#0C121C] hover:border-[#22D3EE] text-[#22D3EE] text-[14px] font-bold shrink-0">
                          SWAP &gt;
                        </button>
                      </div>
                    </>
                  )}

                {activeTitleMode.id === 'TRAINING' && (
                  <TrainingRangeStagePreview
                    active={
                      stage === 'TITLE' &&
                      !showArchivesModal &&
                      !showSettingsModal
                    }
                  />
                )}

                {activeTitleMode.id === 'ARCHIVES' && (
                  <ArchivesVaultStagePreview
                    active={
                      stage === 'TITLE' &&
                      !showArchivesModal &&
                      !showSettingsModal
                    }
                    medalsUnlocked={achievementsUnlockedCount}
                    endingsUnlocked={unlockedEndings.length}
                    masteryPercent={masterySummary.percent}
                  />
                )}

                {activeTitleMode.id === 'SETTINGS' && (
                  <SettingsSystemsStagePreview
                    active={
                      stage === 'TITLE' &&
                      !showArchivesModal &&
                      !showSettingsModal
                    }
                  />
                )}
              </div>

              {/* Description Box */}
              <div className="shrink-0 rounded-md border border-[#1E293B] bg-[#0C121C] px-3.5 py-2.5 text-[15px] text-[#E2E8F0] leading-snug">
                {activeTitleMode.description}
              </div>

              {/* Single Prominent Primary CTA */}
              <button
                type="button"
                autoFocus={stage === 'TITLE'}
                data-testid={activeTitleMode.testId}
                onClick={activeTitleMode.onSelect}
                style={{ fontFamily: FONT_DISPLAY }}
                className="shrink-0 w-full min-h-[54px] rounded-md bg-[#22D3EE] hover:bg-[#22D3EE]/90 border border-[#22D3EE] text-[#06090F] font-black text-[16px] tracking-[0.08em] uppercase flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(34,211,238,0.3)] focus:outline-none focus:ring-2 focus:ring-white transition-all">
                <Play size={18} className="fill-[#06090F] shrink-0" />
                <span>{activeTitleMode.ctaLabel}</span>
              </button>
            </div>

            {/* Bottom Mode Carousel Switcher (< PREV | 1 / N | NEXT >) */}
            <nav
              aria-label="Primary Title Navigation"
              className="shrink-0 flex items-center justify-between gap-2 bg-[#06090F]/95 border border-[#1E293B] rounded-lg px-2.5 py-1.5">
              <button
                type="button"
                data-testid="title-mode-prev"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setTitleModeIdx(
                    (prev) => (prev - 1 + titleModes.length) % titleModes.length,
                  );
                }}
                style={{ fontFamily: FONT_TELEMETRY }}
                className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold flex items-center justify-center shrink-0">
                <span>&lt; PREV</span>
              </button>
              <div
                className="flex-1 min-w-0 text-center text-[14px] font-bold tracking-wider text-[#22D3EE] uppercase"
                style={{ fontFamily: FONT_TELEMETRY }}>
                {`${safeTitleModeIdx + 1} / ${titleModes.length} ${activeTitleMode.title}`}
              </div>
              <button
                type="button"
                data-testid="title-mode-next"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setTitleModeIdx((prev) => (prev + 1) % titleModes.length);
                }}
                style={{ fontFamily: FONT_TELEMETRY }}
                className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold flex items-center justify-center shrink-0">
                <span>NEXT &gt;</span>
              </button>
            </nav>
          </div>
        )}
        </main>
      </div>

      {/* =====================================================================
          STAGE B — ONE-INFO-AT-A-TIME OPERATIVE BRIEFING (ZERO SCROLLBARS)
      ===================================================================== */}
      {stage === 'BRIEFING' && (
        <TacticalModalShell
          ariaLabel={t('menu.operativeBriefingHeader')}
          title={cleanStr(t('menu.operativeBriefingHeader'))}
          icon={<UserCheck size={19} />}
          zIndex={65}
          onClose={() => setStage('TITLE')}
          closeLabel="CLOSE"
          bodyClassName="p-3 flex flex-col overflow-hidden"
          headerTabs={
            <div
              role="tablist"
              aria-label="Operative Switcher"
              className="w-full flex items-center justify-between gap-2 bg-[#0C121C] border border-[#1E293B] rounded p-1">
              <button
                type="button"
                data-testid="operative-prev-btn"
                onClick={() => {
                  gameAudio.playCrispClick();
                  onSelectOperative(
                    selectedOperative === 'vance' ? 'elena' : 'vance',
                  );
                }}
                style={{ fontFamily: FONT_TELEMETRY }}
                className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#06090F] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold shrink-0">
                &lt; PREV
              </button>
              <div
                className="flex-1 min-w-0 text-center text-[14px] font-bold tracking-wider text-[#22D3EE] uppercase"
                style={{ fontFamily: FONT_TELEMETRY }}>
                {selectedOperative === 'vance'
                  ? '1 / 2 MARCUS VANCE'
                  : '2 / 2 DR. ELENA'}
              </div>
              <button
                type="button"
                data-testid="operative-next-btn"
                onClick={() => {
                  gameAudio.playCrispClick();
                  onSelectOperative(
                    selectedOperative === 'vance' ? 'elena' : 'vance',
                  );
                }}
                style={{ fontFamily: FONT_TELEMETRY }}
                className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#06090F] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold shrink-0">
                NEXT &gt;
              </button>
            </div>
          }>
          <div className="flex-1 min-h-0 h-full overflow-hidden flex flex-col gap-2.5 max-w-[492px] w-full mx-auto">
            {/* SINGLE FOCUSED BRIEFING PANEL (1/3 RIG | 2/3 STATS | 3/3 DIFFICULTY) */}
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
              {briefingPageIdx === 0 && (
                <div
                  className="flex-1 min-h-0 bg-[#06090F] border rounded-lg p-3 flex flex-col gap-2.5 overflow-hidden"
                  style={{
                    borderColor: previewUnlocked ? '#22D3EE88' : '#F59E0B80',
                  }}>
                  {/* Fixed-Height Eyebrow + Side Status Badge + Carousel Controls + Title */}
                  <div className="shrink-0 min-h-[66px] space-y-1 border-b border-[#1E293B] pb-2 flex flex-col justify-center">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="text-[14px] font-bold tracking-[0.06em] text-[#22D3EE]"
                        style={{ fontFamily: FONT_TELEMETRY }}>
                        {cleanStr(`TIER ${previewTier.tierNumber} / 5`)}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded border text-[14px] font-bold ${previewUnlocked
                            ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#22D3EE]'
                            : 'bg-[#F59E0B]/15 border-[#F59E0B] text-[#F59E0B]'
                            }`}
                          style={{ fontFamily: FONT_TELEMETRY }}>
                          {previewUnlocked ? 'READY' : 'LOCKED'}
                        </span>
                        <button
                          type="button"
                          data-testid="tier-carousel-prev"
                          onClick={() => stepCarouselTier(-1)}
                          style={{ fontFamily: FONT_TELEMETRY }}
                          className="min-h-[40px] min-w-[40px] px-2.5 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold">
                          &lt;
                        </button>
                        <button
                          type="button"
                          data-testid="tier-carousel-next"
                          onClick={() => stepCarouselTier(1)}
                          style={{ fontFamily: FONT_TELEMETRY }}
                          className="min-h-[40px] min-w-[40px] px-2.5 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold">
                          &gt;
                        </button>
                      </div>
                    </div>

                    <div
                      className="text-[20px] font-bold text-[#F8FAFC] leading-tight"
                      style={{ fontFamily: FONT_DISPLAY }}>
                      {cleanStr(previewTier.tierTitle)}
                    </div>
                  </div>

                  {/* Fixed-Height Stage + Locked Operative Scale & Baseline Across All Tiers */}
                  <div
                    ref={previewStageRef}
                    data-testid="briefing-sprite-stage"
                    className="relative w-full h-[250px] shrink-0 rounded-md border border-[#334155] bg-[#04070D] overflow-hidden flex items-center justify-center">
                    <TacticalBeamStagePreview
                      active={stage === 'BRIEFING' && briefingPageIdx === 0}
                      tier={previewTier}
                      operativeId={selectedOperative}
                      equippedWeapon={activeSpec.starterHolsters[0]!}
                      figureSize={figureSize}
                    />
                    <div
                      data-testid="briefing-sprite-wrapper"
                      className="relative z-10 flex items-center justify-center pointer-events-none">
                      <OperativeLoadoutFigure
                        operativeId={selectedOperative}
                        outfitId={previewOutfitId}
                        equippedWeapon={activeSpec.starterHolsters[0]!}
                        holsters={activeSpec.starterHolsters}
                        weaponMag={selectedOperative === 'elena' ? 6 : 12}
                        maxMag={selectedOperative === 'elena' ? 6 : 12}
                        hp={activeSpec.baseMaxHp}
                        maxHp={activeSpec.baseMaxHp}
                        infected={false}
                        compactDossier
                        transparentBackdrop
                        hideWeaponBadge
                        dossierSize={figureSize}
                        assets={assets}
                      />
                    </div>
                  </div>

                  {/* Fixed-Min-Height Optics & Gear Summary */}
                  <div className="shrink-0 min-h-[76px] rounded-md border border-[#1E293B] bg-[#0C121C] px-3 py-2 flex flex-col justify-center gap-1">
                    <div
                      className="text-[14px] font-bold tracking-wide"
                      style={{
                        fontFamily: FONT_TELEMETRY,
                        color:
                          selectedOperative === 'elena'
                            ? (previewTier.flameColor ??
                              previewTier.flashlightGlowHex)
                            : previewTier.flashlightGlowHex,
                      }}>
                      {cleanStr(
                        `${selectedOperative === 'elena' ? 'LIGHTER' : 'OPTICS'}: ${previewTier.opticsLabel}`,
                      )}
                    </div>
                    <div className="text-[14px] text-[#E2E8F0] leading-snug">
                      {cleanStr(
                        `${previewTier.startingGearName}, ${previewTier.utilityPerkLabel}`,
                      )}
                    </div>
                  </div>

                  {/* Always-Rendered Fixed-Height Status Box (Zero Vertical Jumping Across Tiers) */}
                  {previewUnlocked ? (
                    <div className="shrink-0 h-[68px] rounded-md border border-[#22D3EE]/50 bg-[#0C121C] px-3 py-2 flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-[#22D3EE] leading-snug">
                        Unlocked and ready for deployment.
                      </span>
                      <span
                        className="px-2.5 py-1 rounded border border-[#22D3EE]/50 bg-[#06090F] text-[#22D3EE] text-[14px] font-bold shrink-0"
                        style={{ fontFamily: FONT_TELEMETRY }}>
                        ACTIVE
                      </span>
                    </div>
                  ) : (
                    <div className="shrink-0 h-[68px] rounded-md border border-[#F59E0B]/70 bg-[#0C121C] px-3 py-2 flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-[#F59E0B] leading-snug">
                        {cleanStr(previewTier.unlockChallenge)}
                      </span>
                      <button
                        type="button"
                        data-testid="reset-unlocked-outfit-btn"
                        onClick={() => {
                          gameAudio.playCrispClick();
                          setSelectedPreviewOutfitId('standard_issue');
                          onSelectOutfit?.(selectedOperative, 'standard_issue');
                        }}
                        style={{ fontFamily: FONT_TELEMETRY }}
                        className="min-h-[42px] px-3 rounded border border-[#22D3EE] bg-[#06090F] text-[#22D3EE] text-[14px] font-bold shrink-0">
                        TIER 01
                      </button>
                    </div>
                  )}
                </div>
              )}

              {briefingPageIdx === 1 && (
                <div className="flex-1 min-h-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-3.5 flex flex-col gap-3 overflow-hidden">
                  <div className="shrink-0 flex items-center justify-between gap-2 border-b border-[#1E293B] pb-2">
                    <div
                      className="text-[20px] font-bold text-[#F8FAFC] leading-tight"
                      style={{ fontFamily: FONT_DISPLAY }}>
                      {cleanStr(activeOpText.name)}
                    </div>
                    <div
                      className="text-[14px] font-bold tracking-[0.06em] text-[#22D3EE] shrink-0"
                      style={{ fontFamily: FONT_TELEMETRY }}>
                      {activeSpec.callsign}
                    </div>
                  </div>

                  {/* 3 Key Stats */}
                  <div className="shrink-0 grid grid-cols-3 gap-2">
                    <div className="rounded-md border border-[#1E293B] bg-[#0C121C] p-2.5 text-center">
                      <div className="text-[14px] text-[#94A3B8]">MAX HP</div>
                      <div
                        className="text-[16px] font-bold text-[#F8FAFC]"
                        style={{ fontFamily: FONT_TELEMETRY }}>
                        {activeSpec.baseMaxHp}
                      </div>
                    </div>
                    <div className="rounded-md border border-[#1E293B] bg-[#0C121C] p-2.5 text-center">
                      <div className="text-[14px] text-[#94A3B8]">BAG</div>
                      <div
                        className="text-[16px] font-bold text-[#F8FAFC]"
                        style={{ fontFamily: FONT_TELEMETRY }}>
                        {activeSpec.baseBackpackSlots} SLOTS
                      </div>
                    </div>
                    <div className="rounded-md border border-[#1E293B] bg-[#0C121C] p-2.5 text-center">
                      <div className="text-[14px] text-[#94A3B8]">BONUS</div>
                      <div className="text-[14px] font-bold text-[#22D3EE] leading-tight">
                        {selectedOperative === 'elena' ? '+25% HERB' : '+15% GUN'}
                      </div>
                    </div>
                  </div>

                  {/* 3 Stat Bars */}
                  <div className="shrink-0 rounded-md border border-[#1E293B] bg-[#0C121C] p-3 space-y-2.5">
                    {stageBStatBars.map((bar) => (
                      <div key={bar.key}>
                        <div className="flex items-center justify-between text-[14px] font-bold mb-1">
                          <span className="text-[#F8FAFC]">
                            {cleanStr(bar.label)}
                          </span>
                          <span
                            style={{
                              fontFamily: FONT_TELEMETRY,
                              color: bar.color,
                            }}>
                            {bar.value}%
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-[#06090F] overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${bar.value}%`,
                              backgroundColor: bar.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Starting Loadout Chips */}
                  <div className="flex-1 min-h-0 rounded-md border border-[#1E293B] bg-[#0C121C] p-3 flex flex-col justify-center gap-2">
                    <div
                      className="text-[14px] font-bold tracking-wider text-[#94A3B8]"
                      style={{ fontFamily: FONT_TELEMETRY }}>
                      STARTING GEAR
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {starterLoadoutChips.map((itemId) => (
                        <div
                          key={itemId}
                          className="px-2.5 py-1 rounded bg-[#06090F] border border-[#1E293B] flex items-center gap-1.5">
                          <ItemIcon itemId={itemId} size={18} />
                          <span className="text-[14px] font-semibold text-[#F8FAFC]">
                            {cleanStr(getItemText(itemId).shortName)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {briefingPageIdx === 2 && (
                <div className="flex-1 min-h-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-3.5 flex flex-col gap-3 overflow-hidden">
                  <div className="shrink-0 flex items-center justify-between gap-2 border-b border-[#1E293B] pb-2">
                    <div
                      className="text-[20px] font-bold text-[#F8FAFC] leading-tight"
                      style={{ fontFamily: FONT_DISPLAY }}>
                      SELECT DIFFICULTY
                    </div>
                    <div
                      className="text-[14px] font-bold tracking-[0.06em] text-[#22D3EE] shrink-0"
                      style={{ fontFamily: FONT_TELEMETRY }}>
                      {activeStartClock}
                    </div>
                  </div>

                  {/* 3 Large Touch Difficulty Buttons */}
                  <div className="shrink-0 flex flex-col gap-2">
                    {DIFFICULTY_ORDER.map((diffId) => {
                      const isSel = selectedDifficulty === diffId;
                      const semCol = difficultySemanticColor(diffId);
                      const pillLabel =
                        diffId === 'standard'
                          ? 'STANDARD MODE'
                          : diffId === 'hardcore'
                            ? 'HARDCORE MODE'
                            : 'NIGHTMARE MODE';
                      return (
                        <button
                          key={diffId}
                          type="button"
                          onClick={() => {
                            if (selectedDifficulty !== diffId) {
                              gameAudio.playCrispClick();
                              onSelectDifficulty(diffId);
                            }
                          }}
                          style={{
                            borderColor: isSel ? semCol : C.border,
                            backgroundColor: isSel ? `${semCol}1F` : C.card,
                            color: isSel ? C.textPrimary : C.textMuted,
                            fontFamily: FONT_DISPLAY,
                          }}
                          className="w-full min-h-[54px] px-4 py-2 rounded-md border text-[16px] font-bold tracking-wider flex items-center justify-between transition-all focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                          <span>{pillLabel}</span>
                          <span
                            className="text-[14px] font-bold"
                            style={{
                              fontFamily: FONT_TELEMETRY,
                              color: isSel ? semCol : '#94A3B8',
                            }}>
                            {isSel ? 'ACTIVE' : 'CHOOSE'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Difficulty Rule Card */}
                  <div className="flex-1 min-h-0 rounded-md border border-[#1E293B] bg-[#0C121C] p-3.5 flex flex-col justify-center gap-1.5">
                    <div
                      className="text-[14px] font-bold tracking-wider text-[#94A3B8]"
                      style={{ fontFamily: FONT_TELEMETRY }}>
                      MISSION RULES
                    </div>
                    <p
                      className="text-[15px] font-semibold leading-snug"
                      style={{
                        color:
                          selectedDifficulty === 'nightmare'
                            ? C.crimson
                            : selectedDifficulty === 'hardcore'
                              ? C.amber
                              : '#E2E8F0',
                      }}>
                      {cleanStr(difficultyRuleSummary)}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* SUB-CAROUSEL FOR BRIEFING PANELS (< PREV | 1 / 3 | NEXT >) */}
            <div className="shrink-0 flex items-center justify-between gap-2 bg-[#06090F] border border-[#1E293B] rounded-lg px-2.5 py-1.5">
              <button
                type="button"
                data-testid="briefing-page-prev"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setBriefingPageIdx((prev) => (prev - 1 + 3) % 3);
                }}
                style={{ fontFamily: FONT_TELEMETRY }}
                className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold shrink-0">
                PREV
              </button>
              <div
                className="flex-1 min-w-0 text-center text-[14px] font-bold tracking-wider text-[#22D3EE] uppercase"
                style={{ fontFamily: FONT_TELEMETRY }}>
                {`${briefingPageIdx + 1} / 3 ${BRIEFING_PAGE_LABELS[briefingPageIdx]}`}
              </div>
              <button
                type="button"
                data-testid="briefing-page-next"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setBriefingPageIdx((prev) => (prev + 1) % 3);
                }}
                style={{ fontFamily: FONT_TELEMETRY }}
                className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold shrink-0">
                NEXT
              </button>
            </div>

            {/* FULL-WIDTH DEPLOY CTA */}
            {isSelectedPreviewUnlocked ? (
              <button
                type="button"
                autoFocus
                data-testid="start-button"
                onClick={() => {
                  gameAudio.playConfirmSelect();
                  onSelectOutfit?.(selectedOperative, selectedPreviewOutfitId);
                  onDeploy(
                    selectedOperative,
                    selectedDifficulty,
                    selectedPreviewOutfitId,
                    false,
                  );
                }}
                style={{ fontFamily: FONT_DISPLAY }}
                className="shrink-0 w-full min-h-[54px] px-4 py-2 rounded-md bg-[#22D3EE] hover:bg-[#22D3EE]/90 border border-[#22D3EE] text-[#06090F] font-black text-[16px] tracking-[0.08em] uppercase flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.28)] focus:outline-none focus:ring-2 focus:ring-[#F8FAFC]">
                <Play size={16} className="fill-current shrink-0" />
                <span>{`DEPLOY ${activeOpText.shortName.toUpperCase()}`}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled
                data-testid="start-button"
                style={{ fontFamily: FONT_TELEMETRY }}
                className="shrink-0 w-full min-h-[54px] px-4 py-2 rounded-md bg-[#0C121C] border border-[#F59E0B]/60 text-[#F59E0B] font-bold text-[14px] tracking-[0.06em] flex items-center justify-center gap-2 opacity-90 cursor-not-allowed">
                <Lock size={15} className="shrink-0" />
                <span>LOCKED GEAR: SELECT TIER 01 TO PLAY</span>
              </button>
            )}
          </div>
        </TacticalModalShell>
      )}

      {/* =====================================================================
          UNIFIED ARCHIVES & RECORDS TABBED MODAL
      ===================================================================== */}
      {showArchivesModal && !onOpenArchives && (
        <ArchivesAndRecordsModal
          meta={
            metaState ?? {
              ...createDefaultMetaState(),
              language: locale,
            }
          }
          unlockedEndings={unlockedEndings}
          masteryState={safeMasteryState}
          masterySummary={masterySummary}
          operativeId={selectedOperative}
          outfitId={activeOutfitId}
          assets={assets}
          onLaunchSector00={() =>
            onDeploy(
              selectedOperative,
              selectedDifficulty,
              activeOutfitId,
              true,
            )
          }
          onClose={() => setShowArchivesModal(false)}
        />
      )}

      {/* =====================================================================
          REBUILT SETTINGS & CONTROLS MODAL (OSCILLOSCOPE + INTERACTIVE KEYCAPS)
      ===================================================================== */}
      <SettingsAndControlsModal
        isOpen={showSettingsModal}
        initialSlide={settingsInitialSlide}
        onClose={() => {
          setShowSettingsModal(false);
          setSettingsInitialSlide(undefined);
        }}
        audioSettings={resolvedAudioSettings}
        onUpdateAudioSettings={(patch) => {
          if (onUpdateAudioSettings) {
            onUpdateAudioSettings(patch);
            return;
          }
          if ('masterMuted' in patch) onToggleMasterAudio?.();
          if ('bgmMuted' in patch) onToggleMusicMute?.();
          if ('sfxMuted' in patch) onToggleSfxMute?.();
          if ('voiceMuted' in patch) onToggleVoice?.();
        }}
        graphicsSettings={graphicsSettings}
        onUpdateGraphicsSettings={onUpdateGraphicsSettings}
        showSpeedrunTimer={showSpeedrunTimer}
        onToggleSpeedrunTimer={() => onToggleSpeedrunTimer?.()}
        isHudMinimalist={isHudMinimalist}
        onToggleHudMinimalist={() => onToggleHudMinimalist?.()}
        ngPlusActive={ngPlusActive}
        onToggleNgPlus={() => onToggleNgPlus?.()}
        onOpenLanguageModal={onOpenLanguageModal}
        visualFilterSetting={visualFilterSetting}
        onChangeVisualFilter={onChangeVisualFilter}
        equippedOutfitId={activeOutfitId}
        masteryState={safeMasteryState}
        qaFilterOverride={Boolean(
          safeMasteryState.qaMasteryOverride ||
          safeMasteryState.allOutfitsUnlocked ||
          metaState?.allOutfitsUnlocked,
        )}
      />
    </div>
  );
};
