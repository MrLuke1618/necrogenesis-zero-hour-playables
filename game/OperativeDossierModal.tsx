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
import React, {useEffect, useMemo, useRef, useState} from 'react';
import {TacticalModalShell} from '../components/TacticalModalShell';
import {ASSET_URLS, getZeroHourStartClock} from '../constants';
import {DESIGN_TOKENS} from '../theme';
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
import {GraphicsSettings} from './graphicsSettings';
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
import {loadUnlockedEndings} from './endingSystem';
import {ItemIcon} from './ItemIcons';
import {useLocalization} from './localizationDirector';
import {
  DEFAULT_MASTERY_STATE,
  OUTFIT_ORDER,
  OUTFIT_SPECS,
  PersistentMasteryState,
  computeMasterySummary,
  isOutfitUnlocked,
} from './masterySystem';
import {OPERATIVE_SPECS} from './operatives';
import {HudMiniIcon, ProceduralItemIcon} from './ProceduralIcons';
import {SettingsAndControlsModal} from './SettingsAndControlsModal';
import {
  TACTICAL_LOADOUT_TIERS,
  TacticalLoadoutTier,
  getTacticalLoadoutTier,
} from './tacticalLoadoutTiers';
import {TitleSonarCanvas} from './TitleSonarCanvas';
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

const DEFAULT_DOSSIER_FIGURE_SIZE = {width: 320, height: 280};

interface TacticalBeamStagePreviewProps {
  active: boolean;
  tier: TacticalLoadoutTier;
  operativeId: OperativeId;
  equippedWeapon?: EquippedWeapon;
  figureSize?: {width: number; height: number};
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
    figureSize: {width: number; height: number};
  }>({tier, operativeId, equippedWeapon, figureSize});
  stateRef.current = {tier, operativeId, equippedWeapon, figureSize};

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
  const {locale, t, getDifficultyText, getOperativeText, getItemText} =
    useLocalization();

  const [stage, setStage] = useState<'TITLE' | 'BRIEFING'>('TITLE');
  const [stageBounds, setStageBounds] = useState<{
    width: number;
    height: number;
  }>({width: 420, height: 300});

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
          : {width: nextW, height: nextH},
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
  }, [stage]);

  const figureSize = useMemo(
    () => ({
      width: Math.max(240, Math.min(420, Math.round(stageBounds.width * 0.92))),
      height: Math.max(220, Math.min(350, Math.round(stageBounds.height * 0.95))),
    }),
    [stageBounds.width, stageBounds.height],
  );
  const [briefingTab, setBriefingTab] = useState<'STATS' | 'NOTES'>('STATS');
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
      ? t('menu.entryVanceLine', {clock: activeStartClock})
      : t('menu.entryElenaLine', {clock: activeStartClock});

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

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sector09-main-title"
      data-overlay-container=""
      data-playground-modal="true"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#06090F] text-slate-100 select-none overflow-hidden"
      style={{fontFamily: FONT_BODY}}>
      {/* =====================================================================
          STAGE A — ATMOSPHERIC TITLE SHELL (UNIFIED BARS + BORDERLESS SONAR)
      ===================================================================== */}
      <style>{`
        @keyframes ngTitleBackdropDrift {
          0% { transform: scale(1.03) translate3d(0%, 0%, 0); }
          50% { transform: scale(1.08) translate3d(-1.2%, -0.6%, 0); }
          100% { transform: scale(1.03) translate3d(0%, 0%, 0); }
        }
        .ng-title-backdrop-drift {
          animation: ngTitleBackdropDrift 28s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .ng-title-backdrop-drift {
            animation: none;
          }
        }
      `}</style>

      {/* Layer 1 — Full-Bleed Backdrop Art + Directional Cinematic Scrim + CRT Scanlines */}
      <img
        src={ASSET_URLS.sector09_menu_backdrop_bg}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-80 brightness-110 contrast-[1.04] scale-[1.03] ng-title-backdrop-drift will-change-transform pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(6,9,15,0.68) 0%, rgba(6,9,15,0.40) 34%, rgba(6,9,15,0.08) 68%, rgba(6,9,15,0.18) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,9,15,0.22) 0%, rgba(6,9,15,0) 20%, rgba(6,9,15,0) 80%, rgba(6,9,15,0.28) 100%)',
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

      {/* Layer 2 — Borderless Ambient Sonar Projection */}
      <div className="hidden sm:block absolute inset-y-0 right-0 w-[60%] md:w-[68%] pointer-events-none z-0">
        <TitleSonarCanvas
          active={stage === 'TITLE' && !showArchivesModal && !showSettingsModal}
          ambient
        />
      </div>

      {/* Main Hero Workspace */}
      <main className="relative z-10 flex-1 min-h-0 overflow-y-auto no-scrollbar">
        <div className="min-h-full w-full flex items-center px-5 sm:px-10 lg:px-14 [@media(max-height:480px)]:px-6 py-3 [@media(max-height:480px)]:py-2">
          <div className="w-full max-w-[380px] sm:max-w-[430px] flex flex-col justify-center">
          {/* 1. Bold Title Lockup */}
          <h1
            id="sector09-main-title"
            className="font-black tracking-[0.06em] text-white leading-[0.94] whitespace-nowrap"
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 'clamp(1.75rem, min(4.5vw, 6.4vh), 3.75rem)',
              textShadow:
                '0 2px 22px rgba(0,0,0,0.75), 0 0 24px rgba(34,211,238,0.22)',
            }}>
            NECROGENESIS
          </h1>
          <div
            className="text-sm sm:text-base [@media(max-height:480px)]:text-xs font-bold tracking-[0.42em] text-cyan-400 uppercase mt-1.5 [@media(max-height:480px)]:mt-0.5"
            style={{
              fontFamily: FONT_DISPLAY,
              textShadow: '0 2px 12px rgba(0,0,0,0.75)',
            }}>
            ZERO HOUR
          </div>
          <div
            aria-hidden="true"
            className="w-14 h-[2px] bg-gradient-to-r from-cyan-400 to-transparent mt-3 [@media(max-height:480px)]:mt-1.5"
          />

          {/* 2. Simple, Legible Navigation */}
          <nav
            aria-label="Primary Title Navigation"
            className="mt-6 sm:mt-7 [@media(max-height:480px)]:mt-3 flex flex-col gap-3 [@media(max-height:480px)]:gap-2">
            {hasSavedRun && onContinueSavedRun ? (
              <>
                <button
                  type="button"
                  autoFocus={stage === 'TITLE'}
                  data-guide="Resume your saved run right where you left off with all collected items and rooms."
                  data-guide-key="[ENTER]"
                  onClick={() => {
                    gameAudio.playConfirmSelect();
                    onContinueSavedRun();
                  }}
                  className="w-full min-h-[48px] [@media(max-height:480px)]:min-h-[40px] rounded border-l-4 border-l-emerald-400 border border-emerald-400/60 backdrop-blur-md bg-[#07111C]/55 hover:bg-[#0D1E2E]/70 hover:border-emerald-300 hover:shadow-[0_0_24px_rgba(52,211,153,0.2)] px-4 py-2.5 [@media(max-height:480px)]:py-1.5 text-white text-sm sm:text-[15px] font-bold tracking-[0.14em] uppercase flex items-center justify-between gap-3 transition-all focus:outline-none focus:ring-2 focus:ring-emerald-400">
                  <span className="flex items-center gap-3 min-w-0">
                    <Play
                      size={16}
                      className="text-emerald-400 fill-emerald-400/30 shrink-0"
                    />
                    <span style={{fontFamily: FONT_DISPLAY}}>
                      {t('menu.continueBtn')}
                    </span>
                  </span>
                  <ChevronRight
                    size={17}
                    className="text-emerald-300 shrink-0"
                  />
                </button>

                <button
                  type="button"
                  data-testid="start-button"
                  data-guide="Open the Operative Briefing to pick your character, loadout tier, and difficulty before starting."
                  onClick={() => {
                    gameAudio.playConfirmSelect();
                    setStage('BRIEFING');
                  }}
                  className="w-full min-h-[48px] [@media(max-height:480px)]:min-h-[40px] rounded border border-cyan-500/50 backdrop-blur-sm bg-[#070E17]/48 hover:bg-[#0D1825]/68 hover:border-cyan-400 px-4 py-2.5 [@media(max-height:480px)]:py-1.5 text-slate-100 text-sm sm:text-[15px] font-bold tracking-[0.14em] uppercase flex items-center justify-between gap-3 transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400">
                  <span className="flex items-center gap-3 min-w-0">
                    <Play
                      size={16}
                      className="text-cyan-400 fill-cyan-400/25 shrink-0"
                    />
                    <span style={{fontFamily: FONT_DISPLAY}}>
                      {t('menu.storyCampaignBtn')}
                    </span>
                  </span>
                  <ChevronRight size={17} className="text-cyan-400 shrink-0" />
                </button>
              </>
            ) : (
              <button
                type="button"
                autoFocus={stage === 'TITLE'}
                data-testid="start-button"
                data-guide="Open the Operative Briefing to pick your character, loadout tier, and difficulty before starting."
                data-guide-key="[ENTER]"
                onClick={() => {
                  gameAudio.playConfirmSelect();
                  setStage('BRIEFING');
                }}
                className="w-full min-h-[48px] [@media(max-height:480px)]:min-h-[40px] rounded border-l-4 border-l-cyan-400 border border-cyan-500/55 backdrop-blur-md bg-[#07111C]/55 hover:bg-[#0D1E2E]/70 hover:border-cyan-300 hover:shadow-[0_0_24px_rgba(34,211,238,0.2)] px-4 py-2.5 [@media(max-height:480px)]:py-1.5 text-white text-sm sm:text-[15px] font-bold tracking-[0.14em] uppercase flex items-center justify-between gap-3 transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400">
                <span className="flex items-center gap-3 min-w-0">
                  <Play
                    size={16}
                    className="text-cyan-400 fill-cyan-400/30 shrink-0"
                  />
                  <span style={{fontFamily: FONT_DISPLAY}}>
                    {t('menu.storyCampaignBtn')}
                  </span>
                </span>
                <ChevronRight size={17} className="text-cyan-400 shrink-0" />
              </button>
            )}

            {onStartTraining && (
              <button
                type="button"
                data-testid="training-area-button"
                data-guide="Enter the TR-00 Training Area to test weapons, dodging, and enemy AI without risking your run."
                onClick={() => {
                  gameAudio.playConfirmSelect();
                  onStartTraining();
                }}
                className="w-full min-h-[48px] [@media(max-height:480px)]:min-h-[40px] rounded backdrop-blur-sm bg-[#070E17]/48 hover:bg-[#0D1825]/68 border border-cyan-500/40 hover:border-cyan-400 px-4 py-2.5 [@media(max-height:480px)]:py-1.5 text-slate-100 text-sm sm:text-[15px] font-bold tracking-[0.14em] uppercase flex items-center justify-between gap-3 transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400">
                <span className="flex items-center gap-3 min-w-0">
                  <Crosshair size={16} className="text-cyan-400 shrink-0" />
                  <span style={{fontFamily: FONT_DISPLAY}}>
                    TRAINING AREA
                  </span>
                </span>
                <span
                  className="text-xs font-mono font-semibold text-cyan-300 shrink-0"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  TR-00
                </span>
              </button>
            )}

            <button
              type="button"
              data-guide="Open Archives & Records to browse unlocked endings, achievements, and lore files."
              onClick={() => {
                gameAudio.playCrispClick();
                if (onOpenArchives) {
                  onOpenArchives('ACHIEVEMENTS');
                } else {
                  setShowArchivesModal(true);
                }
              }}
              className="w-full min-h-[48px] [@media(max-height:480px)]:min-h-[40px] rounded backdrop-blur-sm bg-[#070E17]/48 hover:bg-[#0D1825]/68 border border-slate-700/75 hover:border-slate-500 px-4 py-2.5 [@media(max-height:480px)]:py-1.5 text-slate-200 text-sm sm:text-[15px] font-bold tracking-[0.14em] uppercase flex items-center justify-between gap-3 transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400">
              <span className="flex items-center gap-3 min-w-0">
                <BookOpen size={16} className="text-slate-300 shrink-0" />
                <span style={{fontFamily: FONT_DISPLAY}}>
                  {t('menu.archivesRecordsBtn')}
                </span>
              </span>
              <span
                className="text-xs font-mono font-semibold text-slate-300 shrink-0"
                style={{fontFamily: FONT_TELEMETRY}}>
                {achievementsUnlockedCount}/30
              </span>
            </button>

            <button
              type="button"
              data-guide="Open Settings & Controls to adjust audio volume, visual filters, language, and keybinds."
              onClick={() => {
                gameAudio.playCrispClick();
                setSettingsInitialSlide(undefined);
                setShowSettingsModal(true);
              }}
              className="w-full min-h-[48px] [@media(max-height:480px)]:min-h-[40px] rounded backdrop-blur-sm bg-[#070E17]/48 hover:bg-[#0D1825]/68 border border-slate-700/75 hover:border-slate-500 px-4 py-2.5 [@media(max-height:480px)]:py-1.5 text-slate-200 text-sm sm:text-[15px] font-bold tracking-[0.14em] uppercase flex items-center justify-between gap-3 transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400">
              <span className="flex items-center gap-3 min-w-0">
                <Settings size={16} className="text-slate-300 shrink-0" />
                <span style={{fontFamily: FONT_DISPLAY}}>
                  {t('menu.settingsControlsBtn')}
                </span>
              </span>
              <ChevronRight size={17} className="text-slate-400 shrink-0" />
            </button>
          </nav>

          <div
            className="mt-4 [@media(max-height:480px)]:mt-2.5 text-[10px] sm:text-[11px] font-mono tracking-[0.12em] text-slate-300/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] pl-0.5"
            style={{fontFamily: FONT_TELEMETRY}}>
            {t('menu.creditFooter')}
          </div>
        </div>
        </div>
      </main>

      {/* =====================================================================
          STAGE B — ZERO-SCROLL OPERATIVE BRIEFING INSIDE <TacticalModalShell>
      ===================================================================== */}
      {stage === 'BRIEFING' && (
        <TacticalModalShell
          ariaLabel={t('menu.operativeBriefingHeader')}
          title={t('menu.operativeBriefingHeader')}
          subtitle={`NECROGENESIS: ZERO HOUR • ${activeOpText.name}`}
          icon={<UserCheck size={19} />}
          zIndex={65}
          onClose={() => setStage('TITLE')}
          closeLabel="CLOSE"
          bodyClassName="p-2.5 md:p-3 flex flex-col overflow-hidden"
          headerTabs={
            <div
              role="tablist"
              aria-label="Operative Switcher"
              className="flex items-center gap-1 bg-[#0C121C] border border-[#1E293B] rounded p-0.5">
              {(['vance', 'elena'] as OperativeId[]).map((opId, idx) => {
                const isSel = selectedOperative === opId;
                const opText = getOperativeText(opId);
                return (
                  <button
                    key={opId}
                    type="button"
                    role="tab"
                    aria-selected={isSel}
                    data-guide={`Switch operative dossier to ${opText.name} to inspect their stats, weapons, and outfits.`}
                    onClick={() => {
                      if (selectedOperative !== opId) {
                        gameAudio.playCrispClick();
                        onSelectOperative(opId);
                      }
                    }}
                    className={`${
                      isMobile ? 'min-h-[42px]' : 'min-h-[32px]'
                    } px-3 py-0.5 rounded border text-[12px] font-semibold tracking-wider transition-all flex items-center gap-1.5 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#22D3EE] ${
                      isSel
                        ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#F8FAFC]'
                        : 'border-transparent bg-transparent text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}>
                    <span
                      style={{
                        fontFamily: FONT_TELEMETRY,
                        color: isSel ? C.cyan : C.textMuted,
                      }}>
                      [0{idx + 1}]
                    </span>
                    <span>{opText.name}</span>
                  </button>
                );
              })}
            </div>
          }
          footerLeft={
            <div className="flex items-center gap-3 flex-wrap">
              <span>{t('menu.creditFooter')}</span>
              {masterySummary.sector00Unlocked && isSelectedPreviewUnlocked && (
                <button
                  type="button"
                  data-guide="Deploy directly into secret Sector 00 with your selected operative and outfit."
                  onClick={() => {
                    gameAudio.playConfirmSelect();
                    onDeploy(
                      selectedOperative,
                      selectedDifficulty,
                      selectedPreviewOutfitId,
                      true,
                    );
                  }}
                  className="min-h-[32px] px-2.5 py-0.5 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[11.5px] font-semibold flex items-center gap-1.5 shrink-0">
                  <Sparkles size={12} className="text-[#22D3EE]" />
                  <span>SECTOR 00</span>
                </button>
              )}
            </div>
          }
          footerRight={
            <>
              {savedSnapshot && onContinueSavedRun && (
                <button
                  type="button"
                  data-guide="Resume your saved run immediately from your last checkpoint."
                  onClick={() => {
                    gameAudio.playConfirmSelect();
                    onContinueSavedRun();
                  }}
                  className="min-h-[38px] px-3.5 py-1 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] font-semibold text-[12px] tracking-wider flex items-center gap-1.5 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                  <RotateCw size={13} className="text-[#22D3EE]" />
                  <span>{t('menu.continueSaveShortBtn')}</span>
                </button>
              )}

              {!isSelectedPreviewUnlocked && (
                <button
                  type="button"
                  data-testid="reset-unlocked-outfit-btn"
                  data-guide="Switch back to the unlocked Tier 01 outfit so you can deploy right away."
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setSelectedPreviewOutfitId('standard_issue');
                    onSelectOutfit?.(selectedOperative, 'standard_issue');
                  }}
                  style={{fontFamily: FONT_TELEMETRY}}
                  className={`${
                    isMobile ? 'min-h-[48px]' : 'min-h-[38px]'
                  } px-3 py-1 rounded border border-[#22D3EE] bg-[#0C121C] hover:bg-[#22D3EE]/15 text-[#22D3EE] font-bold text-[11.5px] tracking-wider flex items-center gap-1.5 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE]`}>
                  <RotateCw size={13} />
                  <span>[RESET TO UNLOCKED TIER 01]</span>
                </button>
              )}

              {isSelectedPreviewUnlocked ? (
                <button
                  type="button"
                  autoFocus
                  data-testid="start-button"
                  data-guide={`Deploy ${activeOpText.name} into Sector 01 on ${selectedDifficulty} difficulty and start the countdown.`}
                  data-guide-key="[ENTER]"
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
                  className={`${
                    isMobile ? 'min-h-[48px]' : 'min-h-[38px]'
                  } px-4 py-1 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 border border-[#22D3EE] text-[#06090F] font-bold text-[13px] tracking-[0.08em] flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.28)] focus:outline-none focus:ring-2 focus:ring-[#F8FAFC] transition-all`}>
                  <Play size={14} className="fill-current shrink-0" />
                  <span>
                    ▷{' '}
                    {t('menu.deployOperativeCta', {
                      name: activeOpText.name,
                    })}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  data-testid="start-button"
                  className={`${
                    isMobile ? 'min-h-[48px]' : 'min-h-[38px]'
                  } px-4 py-1 rounded bg-[#0C121C] border border-[#F59E0B]/50 text-[#F59E0B] font-bold text-[12px] tracking-[0.06em] flex items-center justify-center gap-2 opacity-90 cursor-not-allowed`}>
                  <Lock size={14} className="shrink-0" />
                  <span>SEALED ATTIRE — COMPLETE CHALLENGE TO DEPLOY</span>
                </button>
              )}
            </>
          }>
          <div className="h-full overflow-y-auto md:overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-2.5 items-stretch">
            {/* LEFT BENTO CELL: TACTICAL BEAM STAGE + DEDICATED TITLE BAR + SINGLE-TIER CAROUSEL */}
            <div className="md:col-span-5 h-full min-h-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-2 flex flex-col justify-between gap-1.5 overflow-hidden">
              {/* LIVE VOLUMETRIC FLASHLIGHT & LASER BEAM PREVIEW STAGE */}
              <div
                ref={previewStageRef}
                className="relative flex-1 min-h-[250px] sm:min-h-[285px] w-full rounded-md border border-[#1E293B] bg-[#04070D] overflow-hidden flex items-center justify-center">
                <TacticalBeamStagePreview
                  active={stage === 'BRIEFING'}
                  tier={previewTier}
                  operativeId={selectedOperative}
                  equippedWeapon={activeSpec.starterHolsters[0]!}
                  figureSize={figureSize}
                />

                {/* Top-Left Tier & Lighter/Optics Swatch Pill */}
                <div
                  className="absolute top-2 left-2 z-30 pointer-events-none px-2 py-0.5 rounded bg-[#06090F]/85 border text-[10px] font-bold tracking-wider flex items-center gap-1.5"
                  style={{
                    fontFamily: FONT_TELEMETRY,
                    borderColor: `${
                      selectedOperative === 'elena'
                        ? (previewTier.flameColor ?? previewTier.flashlightGlowHex)
                        : previewTier.flashlightGlowHex
                    }88`,
                    color:
                      selectedOperative === 'elena'
                        ? (previewTier.flameColor ?? previewTier.flashlightGlowHex)
                        : previewTier.flashlightGlowHex,
                  }}>
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{
                      backgroundColor:
                        selectedOperative === 'elena'
                          ? (previewTier.flameColor ?? previewTier.flashlightGlowHex)
                          : previewTier.flashlightGlowHex,
                    }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{
                      backgroundColor:
                        selectedOperative === 'elena'
                          ? (previewTier.flameCoreHex ?? previewTier.laserCoreHex)
                          : previewTier.laserHex,
                    }}
                  />
                  <span>
                    TIER 0{previewTier.tierNumber} • {previewTier.tierCode}
                  </span>
                </div>

                {/* Top-Right 0-Save Commendation + NG+ + Status Badges */}
                <div className="absolute top-2 right-2 z-30 pointer-events-none flex items-center gap-1.5 flex-wrap justify-end">
                  {previewTier.hasCommendationBadge && (
                    <span
                      data-testid="dossier-commendation-badge"
                      className="px-1.5 py-0.5 rounded bg-[#06090F]/90 border border-[#F59E0B] text-[9.5px] font-bold text-[#FEF08A] flex items-center gap-1"
                      style={{fontFamily: FONT_TELEMETRY}}>
                      <Shield size={10} className="text-[#F59E0B]" />
                      <span>0-SAVE COMMENDATION</span>
                    </span>
                  )}
                  {previewOutfitDef.triggersNgPlusEscalation &&
                    !safeMasteryState.aegis00Unlocked && (
                      <span
                        className="px-1.5 py-0.5 rounded bg-[#06090F]/90 border border-[#F59E0B]/60 text-[10px] font-bold text-[#F59E0B] flex items-center gap-0.5"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        <Zap size={10} />
                        <span>NG+</span>
                      </span>
                    )}
                  <span
                    className={`px-2 py-0.5 rounded bg-[#06090F]/90 border text-[10px] font-bold tracking-wider ${
                      previewUnlocked
                        ? 'border-[#22D3EE]/70 text-[#22D3EE]'
                        : 'border-[#F59E0B]/70 text-[#F59E0B]'
                    }`}
                    style={{fontFamily: FONT_TELEMETRY}}>
                    {previewUnlocked ? 'UNLOCKED' : 'SEALED'}
                  </span>
                </div>

                {/* Centered Untouched Original Pixel-Art Operative Sprite (Zero Foot Clipping) */}
                <div className="relative z-10 flex items-center justify-center pointer-events-none">
                  <OperativeLoadoutFigure
                    operativeId={selectedOperative}
                    outfitId="standard_issue"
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

              {/* DEDICATED FOOTER BAR BELOW PREVIEW STAGE (ZERO OVERLAP WITH OPERATIVE BOOTS) */}
              <div className="shrink-0 rounded border border-[#1E293B] bg-[#0C121C] px-2.5 py-1.5 flex items-center justify-between gap-2">
                <span
                  className="text-[12px] font-bold tracking-wide text-[#F8FAFC] whitespace-normal break-words leading-snug"
                  style={{fontFamily: FONT_DISPLAY}}>
                  {previewTier.tierCode} • {previewTier.tierTitle}
                </span>
                <span
                  className="text-[10.5px] font-bold text-[#22D3EE] shrink-0"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  TIER 0{previewTier.tierNumber} / 05
                </span>
              </div>

              {/* SINGLE-TIER CAROUSEL CONTROLS (< [DOTS + 1 / 5] >) */}
              <div
                className="shrink-0 flex flex-col gap-1.5"
                data-testid="tier-carousel-container">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    data-testid="tier-carousel-prev"
                    aria-label="Previous Tier"
                    data-guide="Preview the previous tactical outfit tier and its stat bonuses."
                    onClick={() => stepCarouselTier(-1)}
                    className={`${
                      isMobile ? 'min-w-[48px] min-h-[48px]' : 'min-w-[36px] min-h-[34px]'
                    } rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] hover:bg-[#111A28] text-[#F8FAFC] hover:text-[#22D3EE] flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE] shrink-0`}>
                    <ChevronLeft size={18} />
                  </button>

                  <div className="flex-1 min-w-0 flex items-center justify-center gap-1.5">
                    {!isMobile && (
                      <div
                        className="flex items-center gap-1.5"
                        role="tablist"
                        aria-label="Select Loadout Tier">
                        {OUTFIT_ORDER.map((oId, idx) => {
                          const tInfo = getTacticalLoadoutTier(
                            oId,
                            selectedOperative,
                          );
                          const isAct = previewOutfitId === oId;
                          const isUnl = isOutfitUnlocked(oId, safeMasteryState);
                          return (
                            <button
                              key={oId}
                              type="button"
                              role="tab"
                              aria-selected={isAct}
                              aria-label={`${tInfo.tierCode} ${tInfo.tierTitle}`}
                              data-testid={`tier-dot-${idx}`}
                              onClick={() => selectCarouselTier(oId)}
                              className={`h-2.5 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-[#22D3EE] ${
                                isAct
                                  ? isUnl
                                    ? 'w-7 bg-[#22D3EE]'
                                    : 'w-7 bg-[#F59E0B]'
                                  : isUnl
                                    ? 'w-2.5 bg-[#475569] hover:bg-[#94A3B8]'
                                    : 'w-2.5 bg-[#334155] hover:bg-[#F59E0B]/70'
                              }`}
                            />
                          );
                        })}
                      </div>
                    )}
                    <span
                      data-testid="tier-carousel-counter"
                      className="px-2 py-0.5 rounded bg-[#0C121C] border border-[#1E293B] text-[11px] font-bold text-[#F8FAFC] shrink-0"
                      style={{fontFamily: FONT_TELEMETRY}}>
                      {activeTierIdx + 1} / {OUTFIT_ORDER.length}
                    </span>
                  </div>

                  <button
                    type="button"
                    data-testid="tier-carousel-next"
                    aria-label="Next Tier"
                    data-guide="Preview the next tactical outfit tier and its unlock challenge."
                    onClick={() => stepCarouselTier(1)}
                    className={`${
                      isMobile ? 'min-w-[48px] min-h-[48px]' : 'min-w-[36px] min-h-[34px]'
                    } rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] hover:bg-[#111A28] text-[#F8FAFC] hover:text-[#22D3EE] flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE] shrink-0`}>
                    <ChevronRight size={18} />
                  </button>
                </div>

                {isMobile && (
                  <div
                    className="flex items-center justify-center gap-1.5"
                    role="tablist"
                    aria-label="Select Loadout Tier">
                    {OUTFIT_ORDER.map((oId, idx) => {
                      const tInfo = getTacticalLoadoutTier(
                        oId,
                        selectedOperative,
                      );
                      const isAct = previewOutfitId === oId;
                      const isUnl = isOutfitUnlocked(oId, safeMasteryState);
                      return (
                        <button
                          key={oId}
                          type="button"
                          role="tab"
                          aria-selected={isAct}
                          aria-label={`${tInfo.tierCode} ${tInfo.tierTitle}`}
                          data-testid={`tier-dot-${idx}`}
                          onClick={() => selectCarouselTier(oId)}
                          className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded border border-[#1E293B]/60 bg-[#0C121C] focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                          <span
                            className={`h-2.5 rounded-full transition-all ${
                              isAct
                                ? isUnl
                                  ? 'w-6 bg-[#22D3EE]'
                                  : 'w-6 bg-[#F59E0B]'
                                : isUnl
                                  ? 'w-2.5 bg-[#475569]'
                                  : 'w-2.5 bg-[#334155]'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* SINGLE ACTIVE CAROUSEL TIER CARD (100% UNCLIPPED OPTICS/LIGHTER + GEAR + PERK + STATUS) */}
                <div
                  data-testid="outfit-filter-banner"
                  className="shrink-0 rounded border bg-[#0C121C] p-2 flex flex-col gap-1"
                  style={{
                    borderColor: previewUnlocked ? '#22D3EE66' : '#F59E0B66',
                  }}>
                  <div
                    data-testid={`attire-btn-${previewOutfitId}`}
                    className="flex flex-wrap items-center justify-between gap-1.5">
                    <span
                      className="text-[10.5px] font-bold tracking-wide whitespace-normal break-words leading-snug"
                      style={{
                        fontFamily: FONT_TELEMETRY,
                        color:
                          selectedOperative === 'elena'
                            ? (previewTier.flameColor ?? previewTier.flashlightGlowHex)
                            : previewTier.flashlightGlowHex,
                      }}>
                      {selectedOperative === 'elena' ? 'LIGHTER FLAME' : 'OPTICS'}:{' '}
                      {previewTier.opticsLabel.toUpperCase()}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded border text-[9.5px] font-bold shrink-0 inline-flex items-center gap-1 ${
                        previewUnlocked
                          ? 'bg-[#22D3EE]/15 border-[#22D3EE]/60 text-[#22D3EE]'
                          : 'bg-[#F59E0B]/15 border-[#F59E0B]/60 text-[#F59E0B]'
                      }`}
                      style={{fontFamily: FONT_TELEMETRY}}>
                      {!previewUnlocked && <HudMiniIcon kind="lock" size={9} />}
                      <span>{previewUnlocked ? 'UNLOCKED' : 'SEALED'}</span>
                    </span>
                  </div>

                  <div className="flex flex-col gap-0.5 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-[#F8FAFC] font-semibold whitespace-normal break-words leading-snug">
                      <span className="flex items-center gap-1.5 min-w-0">
                        <ProceduralItemIcon
                          itemId={previewTier.startingGearItemId}
                          size={15}
                        />
                        <span>GEAR: {previewTier.startingGearName}</span>
                      </span>
                      {tierWeaponProfile && (
                        <span
                          data-testid="dossier-tier-damage-class-badge"
                          className="px-1.5 py-[1px] rounded border text-[9px] font-bold tracking-wider shrink-0"
                          style={{
                            fontFamily: FONT_TELEMETRY,
                            color: getDossierDamageClassColor(
                              tierWeaponProfile.damageClass,
                            ),
                            borderColor: `${getDossierDamageClassColor(
                              tierWeaponProfile.damageClass,
                            )}88`,
                            backgroundColor: `${getDossierDamageClassColor(
                              tierWeaponProfile.damageClass,
                            )}1A`,
                          }}>
                          {tierWeaponProfile.damageClass}
                        </span>
                      )}
                    </div>
                    {tierWeaponProfile && (
                      <div
                        className="text-[9.5px] font-semibold text-[#CBD5E1] whitespace-normal break-words leading-tight pl-5"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        {tierWeaponProfile.baseDamage} DMG •{' '}
                        {tierWeaponProfile.traitTag}
                      </div>
                    )}
                  </div>

                  <div className="text-[11px] text-[#CBD5E1] font-medium whitespace-normal break-words leading-snug">
                    PERK: {previewTier.utilityPerkLabel}
                  </div>

                  <div className="pt-1 border-t border-[#1E293B] flex flex-wrap items-center justify-between gap-1.5">
                    {previewUnlocked ? (
                      <span
                        className="text-[10.5px] font-semibold text-[#22D3EE] whitespace-normal break-words leading-snug"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        STATUS: UNLOCKED • READY FOR DEPLOYMENT
                      </span>
                    ) : (
                      <>
                        <span
                          className="text-[10.5px] font-semibold text-[#F59E0B] whitespace-normal break-words leading-snug"
                          style={{fontFamily: FONT_TELEMETRY}}>
                          CHALLENGE: {previewTier.unlockChallenge}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playCrispClick();
                            setSelectedPreviewOutfitId('standard_issue');
                            onSelectOutfit?.(selectedOperative, 'standard_issue');
                          }}
                          style={{fontFamily: FONT_TELEMETRY}}
                          className={`${
                            isMobile ? 'min-h-[48px] px-3' : 'px-2 py-0.5'
                          } rounded border border-[#22D3EE]/60 bg-[#06090F] hover:bg-[#22D3EE]/15 text-[#22D3EE] text-[10px] font-bold shrink-0`}>
                          [RESET TIER 01]
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT BENTO COLUMN: TABBED DOSSIER CHUNKS + DIFFICULTY SELECTOR */}
            <div className="md:col-span-7 h-full min-h-0 flex flex-col justify-between gap-1.5 overflow-hidden">
              {/* TOP HEADER BENTO */}
              <div className="bg-[#06090F] border border-[#1E293B] rounded-lg px-3 py-1.5 shrink-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3
                    className="text-lg md:text-xl font-bold tracking-wider text-[#F8FAFC] leading-tight"
                    style={{fontFamily: FONT_DISPLAY, fontWeight: 700}}>
                    {activeOpText.name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="px-2 py-0.5 rounded border border-[#1E293B] bg-[#0C121C] text-[#94A3B8] text-[11px] font-semibold"
                      style={{fontFamily: FONT_TELEMETRY}}>
                      {activeStartClock} → 00:00:00
                    </span>
                    <span
                      className="px-2 py-0.5 rounded border border-[#1E293B] bg-[#0C121C] text-[#22D3EE] text-[11px] font-semibold"
                      style={{fontFamily: FONT_TELEMETRY}}>
                      {activeSpec.callsign}
                    </span>
                  </div>
                </div>
                <p className="mt-0.5 text-[12.5px] text-[#CBD5E1] leading-snug whitespace-normal break-words">
                  {entryLineText}
                </p>

                {/* PAGINATED DOSSIER CHUNK TABS */}
                <div className="mt-1.5 pt-1.5 border-t border-[#1E293B] flex items-center gap-2">
                  <button
                    type="button"
                    data-guide="View this operative's max HP, stamina, speed, and starting weapon rig."
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setBriefingTab('STATS');
                    }}
                    className={`min-h-[30px] px-2.5 py-0.5 rounded border text-[11.5px] font-semibold tracking-wider transition-colors ${
                      briefingTab === 'STATS'
                        ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#F8FAFC]'
                        : 'bg-[#0C121C] border-[#1E293B] text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}>
                    COMBAT PROFILE &amp; RIG
                  </button>
                  <button
                    type="button"
                    data-guide="Read field notes, mission backstory, and survival tips for this operative."
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setBriefingTab('NOTES');
                    }}
                    className={`min-h-[30px] px-2.5 py-0.5 rounded border text-[11.5px] font-semibold tracking-wider transition-colors ${
                      briefingTab === 'NOTES'
                        ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#F8FAFC]'
                        : 'bg-[#0C121C] border-[#1E293B] text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}>
                    {t('menu.tacticalNotesToggle')}
                  </button>
                </div>
              </div>

              {/* MIDDLE CHUNK BODY */}
              {briefingTab === 'STATS' ? (
                <div className="flex-1 min-h-0 flex flex-col justify-between gap-1.5 overflow-hidden">
                  <div className="grid grid-cols-3 gap-2 shrink-0">
                    <div className="bg-[#06090F] border border-[#1E293B] rounded-lg px-2.5 py-1.5">
                      <div className="text-[11px] text-[#94A3B8] font-medium">
                        {t('menu.keyMaxHp')}
                      </div>
                      <div
                        className="text-[14px] font-bold text-[#F8FAFC]"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        {activeSpec.baseMaxHp} HP
                      </div>
                    </div>

                    <div className="bg-[#06090F] border border-[#1E293B] rounded-lg px-2.5 py-1.5">
                      <div className="text-[11px] text-[#94A3B8] font-medium">
                        {t('menu.keyBackpackSlots')}
                      </div>
                      <div
                        className="text-[14px] font-bold text-[#F8FAFC]"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        {activeSpec.baseBackpackSlots} {t('menu.slotsLabel')}
                      </div>
                    </div>

                    <div className="bg-[#06090F] border border-[#1E293B] rounded-lg px-2.5 py-1.5">
                      <div className="text-[11px] text-[#94A3B8] font-medium">
                        {t('menu.keySpecialtyPerk')}
                      </div>
                      <div className="text-[13px] font-semibold text-[#22D3EE] leading-snug">
                        {selectedOperative === 'elena'
                          ? '+25% Herb Potency'
                          : '+15% Firearm DMG'}
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#06090F] border border-[#1E293B] rounded-lg px-3 py-1.5 space-y-1 flex-1 min-h-0 flex flex-col justify-center">
                    {stageBStatBars.map((bar) => (
                      <div key={bar.key}>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold mb-0.5">
                          <span className="text-[#F8FAFC] tracking-wide">
                            {bar.label}
                          </span>
                          <span
                            style={{
                              fontFamily: FONT_TELEMETRY,
                              color: bar.color,
                            }}>
                            {bar.value}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[#0C121C] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${bar.value}%`,
                              backgroundColor: bar.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-[#06090F] border border-[#1E293B] rounded-lg px-3 py-1.5 shrink-0">
                    <div className="text-[10.5px] font-semibold tracking-wider text-[#94A3B8] mb-1">
                      {t('menu.startingLoadoutTitle')}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {starterLoadoutChips.map((itemId) => (
                        <div
                          key={itemId}
                          className="px-2 py-0.5 rounded bg-[#0C121C] border border-[#1E293B] flex items-center gap-1.5">
                          <ItemIcon itemId={itemId} size={15} />
                          <span className="text-[11.5px] font-medium text-[#F8FAFC] whitespace-normal break-words leading-snug">
                            {getItemText(itemId).shortName}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div
                      data-testid="dossier-starter-weapon-stats"
                      className="mt-1.5 pt-1.5 border-t border-[#1E293B] grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                      {starterWeaponStats.map((ws) => {
                        const dcCol = getDossierDamageClassColor(
                          ws.damageClass,
                        );
                        return (
                          <div
                            key={ws.itemId}
                            className="min-w-0 px-2 py-1 rounded bg-[#0C121C] border border-[#1E293B] flex flex-col gap-0.5">
                            <div className="flex flex-wrap items-center justify-between gap-1 min-w-0">
                              <span
                                className="flex items-center gap-1 text-[9.5px] font-bold text-[#94A3B8] shrink-0"
                                style={{fontFamily: FONT_TELEMETRY}}>
                                <ItemIcon itemId={ws.itemId} size={13} />
                                <span>{ws.roleLabel}</span>
                              </span>
                              <span
                                className="px-1 py-[0.5px] rounded border text-[8.5px] font-bold tracking-wider shrink-0"
                                style={{
                                  fontFamily: FONT_TELEMETRY,
                                  color: dcCol,
                                  borderColor: `${dcCol}88`,
                                  backgroundColor: `${dcCol}1A`,
                                }}>
                                {ws.damageClass}
                              </span>
                            </div>
                            <div className="text-[10.5px] font-bold text-[#F8FAFC] whitespace-normal break-words leading-tight">
                              {ws.name}
                            </div>
                            <div
                              className="text-[9px] font-semibold text-[#CBD5E1] whitespace-normal break-words leading-tight"
                              style={{fontFamily: FONT_TELEMETRY}}>
                              {ws.trait}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {selectedOperative === 'elena' && (
                      <div
                        className="mt-1 pt-1 border-t border-[#1E293B] text-[10px] text-[#CBD5E1] whitespace-normal break-words leading-tight"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        <span className="text-[#F59E0B] font-bold">
                          360° LIGHTER:
                        </span>{' '}
                        25% smaller visual detection + [C] crouch •{' '}
                        <span className="text-[#22D3EE] font-bold">
                          STUN BATON CQB
                        </span>{' '}
                        • ~50% ammo (&gt;= 110% zone solvable)
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px] leading-snug overflow-hidden">
                  <div className="bg-[#06090F] border border-[#1E293B] rounded-lg p-2.5 space-y-1.5 overflow-hidden">
                    <div className="font-semibold text-[#22D3EE] flex items-center gap-1.5">
                      <Sparkles size={13} />
                      <span>{t('menu.strengthsPerkTitle')}</span>
                    </div>
                    <ul className="space-y-1 text-[#CBD5E1] whitespace-normal break-words">
                      <li className="text-[#F8FAFC]">
                        ★{' '}
                        {selectedOperative === 'elena'
                          ? 'LIGHTER FLAME'
                          : 'OPTICS'}
                        : {previewTier.opticsLabel}
                      </li>
                      <li className="text-[#F8FAFC]">
                        ★ GEAR: {previewTier.startingGearName}
                      </li>
                      <li className="text-[#F8FAFC]">
                        ★ PERK: {previewTier.utilityPerkLabel}
                      </li>
                      {selectedOperative === 'elena' ? (
                        <>
                          <li>
                            + High-Voltage Stun Baton CQB focus: 1.8s shock
                            overload &amp; stunned/frozen melee finishers
                          </li>
                          <li>
                            + 360° handheld lighter stealth: 25% smaller enemy
                            visual detection radius + [C] crouch synergy
                          </li>
                          <li>
                            + 8-Slot Backpack, +25% Herb/Bio-Gel potency,
                            Bio-Scanner &amp; B2 Cryo-Lab Badge
                          </li>
                        </>
                      ) : (
                        activeOpText.strengths.map((s, idx) => (
                          <li key={idx}>+ {s}</li>
                        ))
                      )}
                    </ul>
                  </div>

                  <div className="bg-[#06090F] border border-[#1E293B] rounded-lg p-2.5 space-y-1.5 overflow-hidden">
                    <div className="font-semibold text-[#F59E0B] flex items-center gap-1.5">
                      <Shield size={13} />
                      <span>{t('menu.tradeOffsTitle')}</span>
                    </div>
                    <ul className="space-y-1 text-[#94A3B8] whitespace-normal break-words">
                      {selectedOperative === 'elena' ? (
                        <>
                          <li>
                            − Scarce-ammo survival profile: ~50% tactical firearm
                            reserve with guaranteed &gt;= 110% zone solvability
                          </li>
                          <li>
                            − Vulnerable 85 Max HP &amp; civilian marksmanship
                            (-15% firearm DMG, slower reload)
                          </li>
                          <li>
                            − 2 Quick-Slots [Keys 1–2] until Holster Strap;
                            needs Generator for B1 Armory
                          </li>
                        </>
                      ) : (
                        activeOpText.weaknesses.map((w, idx) => (
                          <li key={idx}>− {w}</li>
                        ))
                      )}
                    </ul>
                  </div>
                </div>
              )}

              {/* BOTTOM DIFFICULTY BENTO */}
              <div className="bg-[#06090F] border border-[#1E293B] rounded-lg px-3 py-1.5 shrink-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {DIFFICULTY_ORDER.map((diffId) => {
                    const isSel = selectedDifficulty === diffId;
                    const semCol = difficultySemanticColor(diffId);
                    const pillLabel =
                      diffId === 'standard'
                        ? t('menu.diffPillStandard')
                        : diffId === 'hardcore'
                          ? t('menu.diffPillHardcore')
                          : t('menu.diffPillNightmare');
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
                          fontFamily: FONT_TELEMETRY,
                        }}
                        className={`${
                          isMobile ? 'min-h-[42px]' : 'min-h-[32px]'
                        } px-3 py-0.5 rounded border text-[11.5px] font-semibold tracking-wider transition-all focus:outline-none focus:ring-2 focus:ring-[#22D3EE]`}>
                        {pillLabel}
                      </button>
                    );
                  })}
                </div>
                <div
                  className="text-[12px] font-medium whitespace-normal break-words leading-snug"
                  style={{
                    color:
                      selectedDifficulty === 'nightmare'
                        ? C.crimson
                        : selectedDifficulty === 'hardcore'
                          ? C.amber
                          : C.textSecondary,
                  }}>
                  {difficultyRuleSummary}
                </div>
              </div>
            </div>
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
