import {Check, Shield, Sparkles, Trophy} from 'lucide-react';
import React, {useEffect, useMemo, useRef, useState} from 'react';
import {formatHhMmSs} from '../constants';
import {DESIGN_TOKENS} from '../theme';
import {gameAudio} from '../utils/helper';
import {
  OperativeLoadoutFigure,
  drawPixelCharacterPortrait128,
  getDossierLighterScreenOffset,
  getDossierVancePistolScreenOffset,
  preloadMissingCharacterAssets,
} from './CharacterSprites';
import {NecrogenesisMetaState} from './achievementDirector';
import {ENDING_REGISTRY} from './endingSystem';
import {useLocalization} from './localizationDirector';
import {
  MasterySummary,
  OUTFIT_ORDER,
  PersistentMasteryState,
  isOutfitUnlocked,
} from './masterySystem';
import {HudMiniIcon, ProceduralItemIcon} from './ProceduralIcons';
import {
  TacticalLoadoutTier,
  getTacticalLoadoutTier,
} from './tacticalLoadoutTiers';
import {WeaponDamageClass, getWeaponStatProfile} from './weaponStats';
import {
  EquippedWeapon,
  ItemId,
  OperativeId,
  OutfitId,
  WeaponItemId,
} from './types';

function getVaultDamageClassColor(dc: WeaponDamageClass): string {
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

const FONT_DISPLAY = DESIGN_TOKENS.fonts.display;
const FONT_BODY = DESIGN_TOKENS.fonts.body;
const FONT_TELEMETRY = DESIGN_TOKENS.fonts.telemetry;
const C = DESIGN_TOKENS.colors;

type EvalGrade = 'S' | 'A' | 'B' | 'C';

interface GradeTelemetrySpec {
  grade: EvalGrade;
  color: string;
  label: string;
  targets: [number, number, number, number]; // Clear Time, Health Remaining, Saves Used, Accuracy
  readouts: [string, string, string, string];
}

const EVAL_GRADE_SPECS: Record<EvalGrade, GradeTelemetrySpec> = {
  S: {
    grade: 'S',
    color: C.cyan,
    label: 'ELITE ZERO HOUR CLEARANCE',
    targets: [0.95, 0.92, 0.96, 0.94],
    readouts: ['<= 02:30', '>= 80% HP', '0 TO 3', '>= 85%'],
  },
  A: {
    grade: 'A',
    color: C.textPrimary,
    label: 'COMMENDED FIELD EXTRACTION',
    targets: [0.76, 0.74, 0.78, 0.75],
    readouts: ['<= 03:45', '>= 55% HP', '4 TO 5', '>= 70%'],
  },
  B: {
    grade: 'B',
    color: C.amber,
    label: 'TACTICAL SURVIVOR',
    targets: [0.54, 0.52, 0.56, 0.52],
    readouts: ['<= 05:00', '>= 30% HP', '6 TO 8', '>= 50%'],
  },
  C: {
    grade: 'C',
    color: C.crimson,
    label: 'CONTAINMENT SURVIVOR',
    targets: [0.3, 0.28, 0.32, 0.34],
    readouts: ['> 05:00', '< 30% HP', '9+ TAPES', '< 50%'],
  },
};

const GRADE_CYCLE: EvalGrade[] = ['S', 'A', 'B', 'C'];

interface CommendationCardSpec {
  operativeId: OperativeId;
  callsign: string;
  name: string;
  ribbons: {
    title: string;
    detail: string;
    primaryColor: string;
    stripeColor: string;
  }[];
}

const COMMENDATION_SHOWCASE: CommendationCardSpec[] = [
  {
    operativeId: 'vance',
    callsign: 'RECON-01 • SCENARIO A',
    name: 'MARCUS VANCE',
    ribbons: [
      {
        title: 'AEGIS VALOR MEDAL',
        detail: 'S-Rank Extraction & Zero-Loss Ledger',
        primaryColor: C.cyan,
        stripeColor: C.textPrimary,
      },
      {
        title: 'IRON DISCIPLINE',
        detail: '<= 3 CRT Tapes • Clean Breach',
        primaryColor: C.amber,
        stripeColor: C.cyan,
      },
    ],
  },
  {
    operativeId: 'elena',
    callsign: 'BIO-SCI-04 • SCENARIO B',
    name: 'DR. ELENA ROSTOVA',
    ribbons: [
      {
        title: 'CRYO-CATALYST CROSS',
        detail: 'Core Purge & Weakpoint Precision',
        primaryColor: C.cyan,
        stripeColor: C.amber,
      },
      {
        title: 'TACTICAL TRIAGE',
        detail: 'High Accuracy • Uninjured Ally',
        primaryColor: C.amber,
        stripeColor: C.textPrimary,
      },
    ],
  },
];

// =============================================================================
// 1. CLEAN PRE-RENDERED PORTRAIT CANVAS (`imageSmoothingEnabled = false`)
// =============================================================================
export const OperativeStandingsPortrait: React.FC<{
  operativeId: OperativeId;
  size?: number;
  borderColor?: string;
  assets?: Record<string, HTMLImageElement | null>;
  className?: string;
}> = ({
  operativeId,
  size = 38,
  borderColor = C.border,
  assets,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const assetsRef = useRef(assets);
  assetsRef.current = assets;

  useEffect(() => {
    void preloadMissingCharacterAssets(assetsRef.current);
    let raf = 0;
    const castId =
      operativeId === 'elena' ? 'elena_rostova' : 'marcus_vance';
    const render = (now: number) => {
      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const dpr =
          typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
        const targetPx = Math.max(1, Math.round(size * dpr));
        if (cvs.width !== targetPx || cvs.height !== targetPx) {
          cvs.width = targetPx;
          cvs.height = targetPx;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, size, size);
        ctx.imageSmoothingEnabled = false;
        const ready = drawPixelCharacterPortrait128(ctx, {
          urlOrCastId: castId,
          x: 0,
          y: 0,
          width: size,
          height: size,
          cover: true,
          timeSec: now / 1000,
          accentColor: C.cyan,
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
  }, [operativeId, size]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderColor,
        imageRendering: 'pixelated',
      }}
      className={`rounded border bg-[#0C121C] shrink-0 block ${className}`}
    />
  );
};

// =============================================================================
// 2. LIVE ANIMATED GRADING TELEMETRY (`Aegis S-Rank Evaluation Simulator`)
// =============================================================================
const CommendationRibbonSvg: React.FC<{
  primaryColor: string;
  stripeColor: string;
}> = ({primaryColor, stripeColor}) => (
  <svg
    width="32"
    height="14"
    viewBox="0 0 32 14"
    fill="none"
    className="shrink-0"
    aria-hidden="true">
    <rect
      x="0.5"
      y="0.5"
      width="31"
      height="13"
      rx="1.5"
      fill="#0C121C"
      stroke={primaryColor}
      strokeWidth="1"
    />
    <rect x="2" y="2" width="6" height="10" fill={primaryColor} opacity="0.85" />
    <rect x="10" y="2" width="3" height="10" fill={stripeColor} opacity="0.9" />
    <rect x="15" y="2" width="2" height="10" fill="#F8FAFC" opacity="0.9" />
    <rect x="19" y="2" width="3" height="10" fill={stripeColor} opacity="0.9" />
    <rect x="24" y="2" width="6" height="10" fill={primaryColor} opacity="0.85" />
  </svg>
);

export const AegisEvaluationSimulator: React.FC<{
  active: boolean;
  mode?: 'CAMPAIGN';
  assets?: Record<string, HTMLImageElement | null>;
}> = ({active, assets}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gradeMode, setGradeMode] = useState<'AUTO' | EvalGrade>('AUTO');
  const [displayGrade, setDisplayGrade] = useState<EvalGrade>('S');
  const [commendIdx, setCommendIdx] = useState<number>(0);

  const simRef = useRef({
    elapsed: 0,
    gradeIdx: 0,
    lastCommendStep: 0,
    bars: [0.95, 0.92, 0.96, 0.94] as [number, number, number, number],
    gradeMode: 'AUTO' as 'AUTO' | EvalGrade,
  });
  simRef.current.gradeMode = gradeMode;

  useEffect(() => {
    if (!active) return;

    let raf = 0;
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const st = simRef.current;
      st.elapsed += dt;

      let activeGrade: EvalGrade;
      if (st.gradeMode === 'AUTO') {
        const nextIdx = Math.floor(st.elapsed / 3.2) % GRADE_CYCLE.length;
        if (nextIdx !== st.gradeIdx) {
          st.gradeIdx = nextIdx;
          setDisplayGrade(GRADE_CYCLE[nextIdx]);
        }
        activeGrade = GRADE_CYCLE[nextIdx];
      } else {
        activeGrade = st.gradeMode;
      }

      const nextCommStep = Math.floor(st.elapsed / 4.2) % 2;
      if (nextCommStep !== st.lastCommendStep) {
        st.lastCommendStep = nextCommStep;
        setCommendIdx(nextCommStep);
      }

      const spec = EVAL_GRADE_SPECS[activeGrade];
      const lerpAlpha = 1 - Math.exp(-dt * 5.2);
      for (let i = 0; i < 4; i++) {
        const wave = Math.sin(st.elapsed * 2.1 + i * 1.1) * 0.025;
        const target = Math.max(0.12, Math.min(0.99, spec.targets[i] + wave));
        st.bars[i] += (target - st.bars[i]) * lerpAlpha;
      }

      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const dpr =
          typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
        const logW = 400;
        const logH = 266;
        const targetW = Math.round(logW * dpr);
        const targetH = Math.round(logH * dpr);
        if (cvs.width !== targetW || cvs.height !== targetH) {
          cvs.width = targetW;
          cvs.height = targetH;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, logW, logH);

        // Backdrop grid
        ctx.fillStyle = '#04070D';
        ctx.fillRect(0, 0, logW, logH);
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.55)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < logW; gx += 24) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, logH);
          ctx.stroke();
        }
        for (let gy = 0; gy < logH; gy += 24) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(logW, gy);
          ctx.stroke();
        }

        // Top Hologram Section: Rotating Wireframe Operative Emblem
        const cx = 84;
        const cy = 72;
        const pulse = 0.5 + 0.5 * Math.sin(st.elapsed * 3.4);

        const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 60);
        glow.addColorStop(
          0,
          activeGrade === 'S'
            ? 'rgba(34, 211, 238, 0.24)'
            : activeGrade === 'B'
              ? 'rgba(245, 158, 11, 0.20)'
              : activeGrade === 'C'
                ? 'rgba(239, 68, 68, 0.22)'
                : 'rgba(248, 250, 252, 0.16)',
        );
        glow.addColorStop(1, 'rgba(4, 7, 13, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, 60, 0, Math.PI * 2);
        ctx.fill();

        // Outer rotating cyan hexagonal wireframe
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(st.elapsed * 0.55);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([7, 4]);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const rx = Math.cos(a) * 50;
          const ry = Math.sin(a) * 50;
          if (i === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Counter-rotating inner shield wireframe ring
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-st.elapsed * 0.85);
        ctx.strokeStyle =
          activeGrade === 'S'
            ? '#22D3EE'
            : activeGrade === 'B'
              ? '#F59E0B'
              : activeGrade === 'C'
                ? '#EF4444'
                : '#CBD5E1';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const rad = i % 2 === 0 ? 38 : 34;
          const rx = Math.cos(a) * rad;
          const ry = Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.stroke();

        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
          ctx.lineTo(Math.cos(a) * 43, Math.sin(a) * 43);
          ctx.stroke();
        }
        ctx.restore();

        // Central static crisp Aegis shield & Grade emblem
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = '#0C121C';
        ctx.strokeStyle = spec.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.lineTo(20, -15);
        ctx.lineTo(17, 9);
        ctx.lineTo(0, 24);
        ctx.lineTo(-17, 9);
        ctx.lineTo(-20, -15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = spec.color;
        ctx.font = `700 28px ${FONT_DISPLAY}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(spec.grade, 0, 2);
        ctx.restore();

        // Hologram right-side grade telemetry summary
        ctx.save();
        ctx.textAlign = 'left';
        ctx.fillStyle = '#94A3B8';
        ctx.font = `600 10px ${FONT_TELEMETRY}`;
        ctx.fillText('CAMPAIGN PROTOCOL TARGET', 152, 30);

        ctx.fillStyle = spec.color;
        ctx.font = `700 20px ${FONT_DISPLAY}`;
        ctx.fillText(`GRADE ${spec.grade} THRESHOLD`, 152, 52);

        ctx.fillStyle = '#CBD5E1';
        ctx.font = `500 11px ${FONT_BODY}`;
        ctx.fillText(spec.label, 152, 70);

        // Live sonar pulse indicator bar
        ctx.fillStyle = '#0C121C';
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 1;
        ctx.fillRect(152, 84, 230, 24);
        ctx.strokeRect(152, 84, 230, 24);

        const waveStartX = 160;
        const waveW = 148;
        ctx.strokeStyle = '#22D3EE';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let x = 0; x <= waveW; x += 4) {
          const norm = x / waveW;
          const amp =
            Math.sin(norm * 14 - st.elapsed * 7) *
            Math.sin(norm * Math.PI) *
            6.5;
          const py = 96 + amp;
          if (x === 0) ctx.moveTo(waveStartX + x, py);
          else ctx.lineTo(waveStartX + x, py);
        }
        ctx.stroke();

        ctx.fillStyle = `rgba(34, 211, 238, ${0.65 + pulse * 0.35})`;
        ctx.font = `700 9.5px ${FONT_TELEMETRY}`;
        ctx.textAlign = 'right';
        ctx.fillText('SIM LIVE', 374, 99);
        ctx.restore();

        // Divider
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(14, 134);
        ctx.lineTo(logW - 14, 134);
        ctx.stroke();

        // Live Animated S / A / B / C Rank Threshold Bars across 4 metrics
        const metrics: [string, string, number][] = [
          ['CLEAR TIME', spec.readouts[0], st.bars[0]],
          ['HEALTH REMAINING', spec.readouts[1], st.bars[1]],
          ['SAVES USED', spec.readouts[2], st.bars[2]],
          ['ACCURACY', spec.readouts[3], st.bars[3]],
        ];

        for (let i = 0; i < metrics.length; i++) {
          const [label, readout, val] = metrics[i];
          const rowY = 148 + i * 28;
          const barX = 14;
          const barW = logW - 28;
          const barH = 8;

          ctx.fillStyle = '#CBD5E1';
          ctx.font = `600 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'left';
          ctx.fillText(label, barX, rowY);

          ctx.fillStyle = spec.color;
          ctx.textAlign = 'right';
          ctx.fillText(readout, barX + barW, rowY);

          const trackY = rowY + 5;
          ctx.fillStyle = '#0C121C';
          ctx.strokeStyle = '#1E293B';
          ctx.lineWidth = 1;
          ctx.fillRect(barX, trackY, barW, barH);
          ctx.strokeRect(barX, trackY, barW, barH);

          const fillW = Math.max(0, Math.min(barW, barW * val));
          ctx.fillStyle = spec.color;
          ctx.fillRect(barX + 1, trackY + 1, Math.max(0, fillW - 2), barH - 2);

          // S / A / B threshold notch markers
          for (const notch of [0.35, 0.6, 0.85]) {
            const nx = Math.round(barX + barW * notch);
            ctx.fillStyle = 'rgba(248, 250, 252, 0.35)';
            ctx.fillRect(nx, trackY, 1, barH);
          }
        }

        // Subtle CRT scanline sweep
        ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
        for (let sy = 0; sy < logH; sy += 3) {
          ctx.fillRect(0, sy, logW, 1);
        }
      }

      raf = requestAnimationFrame(drawFrame);
    };

    raf = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  const activeGradeForUi = gradeMode === 'AUTO' ? displayGrade : gradeMode;
  const activeComm = COMMENDATION_SHOWCASE[commendIdx] ?? COMMENDATION_SHOWCASE[0];

  return (
    <div className="bg-[#06090F] border border-[#1E293B] rounded-lg p-3.5 flex flex-col justify-between gap-2.5 flex-1 min-h-0 overflow-hidden">
      <div className="shrink-0 flex flex-col gap-2 border-b border-[#1E293B] pb-2.5">
        <div
          className="text-[12px] font-bold tracking-[0.12em] text-[#22D3EE]"
          style={{fontFamily: FONT_TELEMETRY}}>
          LIVE TELEMETRY • AEGIS EVALUATION
        </div>
        <div
          className="text-[18px] font-bold text-[#F8FAFC] leading-tight"
          style={{fontFamily: FONT_DISPLAY}}>
          AEGIS S RANK EVALUATION SIMULATOR
        </div>
        <div
          className="flex flex-wrap items-center gap-1.5"
          style={{fontFamily: FONT_TELEMETRY}}>
          {(['AUTO', 'S', 'A', 'B', 'C'] as const).map((g) => {
            const isSel = gradeMode === g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setGradeMode(g);
                }}
                className={`min-w-[44px] min-h-[36px] px-2.5 rounded border text-[13px] font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE] ${
                  isSel
                    ? 'bg-[#22D3EE]/20 border-[#22D3EE] text-[#22D3EE]'
                    : g === 'AUTO'
                      ? 'bg-[#0C121C] border-[#1E293B] text-[#94A3B8]'
                      : activeGradeForUi === g
                        ? 'bg-[#0C121C] border-[#334155] text-[#F8FAFC]'
                        : 'bg-[#0C121C] border-[#1E293B] text-[#64748B]'
                }`}>
                {g}
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-Width Live rAF Hologram + 4 Threshold Bars */}
      <div className="w-full flex-1 min-h-[190px] rounded-md border border-[#1E293B] bg-[#04070D] overflow-hidden flex items-center justify-center">
        <canvas
          ref={canvasRef}
          className="w-full h-full object-contain block"
          style={{aspectRatio: '400 / 266'}}
        />
      </div>

      {/* Cycling Operative Commendation Showcase */}
      <div className="shrink-0 bg-[#0C121C] border border-[#1E293B] rounded-md p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[12px] font-bold tracking-[0.1em] text-[#94A3B8]"
            style={{fontFamily: FONT_TELEMETRY}}>
            OPERATIVE COMMENDATIONS
          </span>
          <div className="flex items-center gap-1.5">
            {COMMENDATION_SHOWCASE.map((item, idx) => (
              <button
                key={item.operativeId}
                type="button"
                aria-label={`Inspect ${item.name} Commendations`}
                onClick={() => {
                  gameAudio.playCrispClick();
                  setCommendIdx(idx);
                }}
                className={`min-h-[28px] px-2.5 rounded border text-[12px] font-bold transition-all ${
                  commendIdx === idx
                    ? 'bg-[#22D3EE]/20 border-[#22D3EE] text-[#22D3EE]'
                    : 'bg-[#06090F] border-[#1E293B] text-[#94A3B8]'
                }`}>
                {item.operativeId === 'vance' ? 'VANCE' : 'ELENA'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <OperativeStandingsPortrait
            operativeId={activeComm.operativeId}
            size={52}
            borderColor={C.cyan}
            assets={assets}
          />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span
                className="text-[15px] font-bold text-[#F8FAFC] leading-snug"
                style={{fontFamily: FONT_DISPLAY}}>
                {activeComm.name}
              </span>
              <span
                className="text-[12px] font-semibold text-[#22D3EE] shrink-0"
                style={{fontFamily: FONT_TELEMETRY}}>
                {activeComm.callsign}
              </span>
            </div>

            {activeComm.ribbons.slice(0, 1).map((rb) => (
              <div
                key={rb.title}
                className="flex items-start gap-2 text-[13px] leading-snug">
                <CommendationRibbonSvg
                  primaryColor={rb.primaryColor}
                  stripeColor={rb.stripeColor}
                />
                <div className="min-w-0 flex-1 whitespace-normal break-words leading-snug">
                  <span
                    className="font-bold text-[#F8FAFC]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    {rb.title}
                  </span>
                  <span className="text-[#94A3B8]"> · {rb.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// 3. ONE-INFO-AT-A-TIME LEADERBOARD CAROUSEL (1/2 STANDINGS | 2/2 EVALUATION)
// =============================================================================
export const LeaderboardSplitPanel: React.FC<{
  active: boolean;
  meta: NecrogenesisMetaState;
  lbMode?: 'CAMPAIGN';
  showModeToggle?: boolean;
  assets?: Record<string, HTMLImageElement | null>;
}> = ({
  active,
  meta,
  showModeToggle: _showModeToggle = false,
  assets,
}) => {
  const {t, getOperativeText, getDifficultyText, getEndingText} =
    useLocalization();

  const [campaignFilter, setCampaignFilter] = useState<'ALL' | OperativeId>(
    'ALL',
  );
  const [lbCardIdx, setLbCardIdx] = useState<number>(0);
  const [recordIdx, setRecordIdx] = useState<number>(0);

  const filteredCampaign = useMemo(() => {
    const list = meta.campaignLeaderboard ?? [];
    if (campaignFilter === 'ALL') return list;
    return list.filter((e) => e.operativeId === campaignFilter);
  }, [meta.campaignLeaderboard, campaignFilter]);

  const safeRecordIdx = Math.min(
    recordIdx,
    Math.max(0, filteredCampaign.length - 1),
  );
  const activeEntry = filteredCampaign[safeRecordIdx] ?? null;

  const rankBadgeColor = (r: 'S' | 'A' | 'B' | 'C') =>
    r === 'S'
      ? C.cyan
      : r === 'A'
        ? C.textPrimary
        : r === 'B'
          ? C.amber
          : C.crimson;

  const LB_CARD_LABELS = ['CAMPAIGN STANDINGS', 'AEGIS GRADING SIM'] as const;

  return (
    <div className="flex-1 min-h-0 h-full overflow-hidden flex flex-col gap-2.5 max-w-[492px] w-full mx-auto">
      {lbCardIdx === 0 ? (
        /* CARD 1/2: SINGLE FOCUSED CAMPAIGN STANDINGS CARD (ZERO SCROLLBARS) */
        <div className="flex-1 min-h-0 flex flex-col justify-between overflow-hidden bg-[#06090F] border border-[#1E293B] rounded-lg p-3.5 gap-3">
          <div className="shrink-0 flex flex-col gap-2 border-b border-[#1E293B] pb-2.5">
            <div
              className="text-[12px] font-bold tracking-[0.12em] text-[#22D3EE]"
              style={{fontFamily: FONT_TELEMETRY}}>
              MISSION ARCHIVE • TOP CLEARANCES
            </div>
            <div
              className="text-[19px] font-bold text-[#F8FAFC] leading-tight"
              style={{fontFamily: FONT_DISPLAY}}>
              {t('leaderboard.tabCampaign')}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  {id: 'ALL', label: t('leaderboard.allScenarios')},
                  {id: 'vance', label: 'VANCE'},
                  {id: 'elena', label: 'ELENA'},
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setCampaignFilter(f.id);
                    setRecordIdx(0);
                  }}
                  className={`min-h-[40px] px-3 py-1 rounded border text-[14px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#22D3EE] ${
                    campaignFilter === f.id
                      ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#F8FAFC]'
                      : 'bg-[#0C121C] border-[#1E293B] text-[#94A3B8]'
                  }`}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {activeEntry === null ? (
            <div className="flex-1 min-h-0 rounded-md border border-dashed border-[#1E293B] bg-[#04070D] p-5 flex flex-col items-center justify-center text-center gap-3">
              <div className="w-16 h-16 rounded-full border border-[#22D3EE]/50 bg-[#0C121C] flex items-center justify-center text-[#22D3EE]">
                <Trophy size={28} />
              </div>
              <div
                className="text-[14px] font-bold tracking-[0.1em] text-[#22D3EE]"
                style={{fontFamily: FONT_TELEMETRY}}>
                0 / 10 RECORDS LOGGED
              </div>
              <p className="text-[14px] text-[#CBD5E1] max-w-sm leading-relaxed">
                Complete Story Campaign to record your clearance grade, finish time, and survival rank.
              </p>
              <div
                className="flex flex-wrap items-center justify-center gap-2 pt-1 text-[12px] text-[#94A3B8]"
                style={{fontFamily: FONT_TELEMETRY}}>
                <span className="px-2.5 py-1 rounded border border-[#1E293B] bg-[#0C121C]">
                  AEGIS TELEMETRY LINKED
                </span>
                <span className="px-2.5 py-1 rounded border border-[#1E293B] bg-[#0C121C]">
                  LOCAL VAULT READY
                </span>
              </div>
            </div>
          ) : (
            (() => {
              const rCol = rankBadgeColor(activeEntry.rank);
              const opLoc = getOperativeText(activeEntry.operativeId);
              const diffLoc = getDifficultyText(activeEntry.difficulty);
              const diffCol =
                activeEntry.difficulty === 'nightmare'
                  ? C.crimson
                  : activeEntry.difficulty === 'hardcore'
                    ? C.amber
                    : C.cyan;
              const endMeta = ENDING_REGISTRY[activeEntry.endingId];
              const endLoc = getEndingText(activeEntry.endingId);
              return (
                <div className="flex-1 min-h-0 flex flex-col justify-between gap-3">
                  <div className="flex-1 min-h-[160px] rounded-md border border-[#1E293B] bg-[#04070D] p-4 flex flex-col items-center justify-center gap-3">
                    <div className="flex items-center gap-4">
                      <OperativeStandingsPortrait
                        operativeId={activeEntry.operativeId}
                        size={72}
                        borderColor={rCol}
                        assets={assets}
                      />
                      <div
                        className="w-16 h-16 rounded-lg border-2 flex items-center justify-center font-bold text-3xl bg-[#06090F]"
                        style={{
                          borderColor: rCol,
                          color: rCol,
                          fontFamily: FONT_DISPLAY,
                        }}>
                        {activeEntry.rank}
                      </div>
                    </div>
                    <div className="text-center">
                      <div
                        className="text-[18px] font-bold text-[#F8FAFC]"
                        style={{fontFamily: FONT_DISPLAY}}>
                        RANK #{safeRecordIdx + 1} • {opLoc.shortName}
                      </div>
                      <div
                        className="text-[13px] font-bold mt-0.5"
                        style={{color: diffCol, fontFamily: FONT_TELEMETRY}}>
                        {diffLoc.shortBadge} • {formatHhMmSs(activeEntry.elapsedSeconds)}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-md border border-[#1E293B] bg-[#0C121C] p-3 flex items-center justify-between gap-2 text-[14px]">
                    <span className="text-[#CBD5E1] font-semibold">
                      {endLoc?.shortTitle ?? endMeta?.shortTitle ?? activeEntry.endingId}
                    </span>
                    <span
                      className="text-[#22D3EE] font-bold shrink-0"
                      style={{fontFamily: FONT_TELEMETRY}}>
                      {activeEntry.score.toLocaleString()} {t('leaderboard.ptsSuffix')}
                    </span>
                  </div>

                  {filteredCampaign.length > 1 && (
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playCrispClick();
                          setRecordIdx(
                            (safeRecordIdx - 1 + filteredCampaign.length) %
                              filteredCampaign.length,
                          );
                        }}
                        className="min-h-[44px] px-3 rounded border border-[#1E293B] bg-[#0C121C] text-[#F8FAFC] text-[14px] font-bold">
                        &lt; RECORD
                      </button>
                      <span
                        className="text-[14px] font-bold text-[#94A3B8]"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        RECORD {safeRecordIdx + 1} / {filteredCampaign.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playCrispClick();
                          setRecordIdx((safeRecordIdx + 1) % filteredCampaign.length);
                        }}
                        className="min-h-[44px] px-3 rounded border border-[#1E293B] bg-[#0C121C] text-[#F8FAFC] text-[14px] font-bold">
                        RECORD &gt;
                      </button>
                    </div>
                  )}
                </div>
              );
            })()
          )}
        </div>
      ) : (
        /* CARD 2/2: FULL-WIDTH AEGIS EVALUATION SIMULATOR */
        <AegisEvaluationSimulator
          active={active && lbCardIdx === 1}
          mode="CAMPAIGN"
          assets={assets}
        />
      )}

      {/* BOTTOM LEADERBOARD CAROUSEL (< PREV | 1 / 2 | NEXT >) */}
      <div className="shrink-0 flex items-center justify-between gap-2 bg-[#06090F] border border-[#1E293B] rounded-lg px-2.5 py-1.5">
        <button
          type="button"
          data-testid="leaderboard-carousel-prev"
          onClick={() => {
            gameAudio.playCrispClick();
            setLbCardIdx((prev) => (prev - 1 + 2) % 2);
          }}
          style={{fontFamily: FONT_TELEMETRY}}
          className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold flex items-center justify-center shrink-0">
          <span>PREV</span>
        </button>
        <div
          className="flex-1 min-w-0 text-center text-[14px] font-bold tracking-wider text-[#22D3EE] uppercase"
          style={{fontFamily: FONT_TELEMETRY}}>
          {`${lbCardIdx + 1} / 2 ${LB_CARD_LABELS[lbCardIdx]}`}
        </div>
        <button
          type="button"
          data-testid="leaderboard-carousel-next"
          onClick={() => {
            gameAudio.playCrispClick();
            setLbCardIdx((prev) => (prev + 1) % 2);
          }}
          style={{fontFamily: FONT_TELEMETRY}}
          className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold flex items-center justify-center shrink-0">
          <span>NEXT</span>
        </button>
      </div>
    </div>
  );
};

// =============================================================================
// 4. ANIMATED 6-LOCK HEXAGONAL CONTAINMENT SEAL (`MASTERY` TAB)
// =============================================================================
interface SealLockItem {
  code: string;
  label: string;
  unlocked: boolean;
}

const HexagonalVaultSealCanvas: React.FC<{
  active: boolean;
  locks: SealLockItem[];
  sector00Unlocked: boolean;
}> = ({active, locks, sector00Unlocked}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef({locks, sector00Unlocked});
  propsRef.current = {locks, sector00Unlocked};

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let elapsed = 0;
    let last = performance.now();

    const drawSeal = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      elapsed += dt;

      const {locks: curLocks, sector00Unlocked: s00} = propsRef.current;
      const unlockedCount = curLocks.filter((l) => l.unlocked).length;

      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const dpr =
          typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
        const size = 154;
        const targetPx = Math.round(size * dpr);
        if (cvs.width !== targetPx || cvs.height !== targetPx) {
          cvs.width = targetPx;
          cvs.height = targetPx;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, size, size);

        const cx = size * 0.5;
        const cy = size * 0.5;
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3.8);

        // Background glow scaled to unlocked locks
        const glowRadius = 64;
        const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, glowRadius);
        const coreAlpha = unlockedCount > 0 ? 0.14 + (unlockedCount / 6) * 0.2 : 0.06;
        glow.addColorStop(0, `rgba(34, 211, 238, ${coreAlpha})`);
        glow.addColorStop(1, 'rgba(6, 9, 15, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        // Outer rotating locking ring
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(elapsed * (s00 ? 0.55 : 0.22));
        ctx.strokeStyle =
          unlockedCount > 0
            ? 'rgba(34, 211, 238, 0.45)'
            : 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, 64, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // 6 Hexagonal perimeter segments & 6 Radial Lock Bolts
        const hexRadius = 50;
        const boltRadius = 62;
        for (let i = 0; i < 6; i++) {
          const lock = curLocks[i];
          const isOn = Boolean(lock?.unlocked);
          const a1 = (i * Math.PI) / 3 - Math.PI / 2;
          const a2 = ((i + 1) * Math.PI) / 3 - Math.PI / 2;
          const x1 = cx + Math.cos(a1) * hexRadius;
          const y1 = cy + Math.sin(a1) * hexRadius;
          const x2 = cx + Math.cos(a2) * hexRadius;
          const y2 = cy + Math.sin(a2) * hexRadius;

          // Illuminated hex side
          ctx.save();
          if (isOn) {
            ctx.shadowColor = '#22D3EE';
            ctx.shadowBlur = 8 + pulse * 4;
          }
          ctx.strokeStyle = isOn ? '#22D3EE' : '#1E293B';
          ctx.lineWidth = isOn ? 2.6 : 1.5;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.restore();

          // Radial Lock Bolt & Energy Conduit
          const bx = cx + Math.cos(a1) * boltRadius;
          const by = cy + Math.sin(a1) * boltRadius;
          const innerX = cx + Math.cos(a1) * 28;
          const innerY = cy + Math.sin(a1) * 28;

          ctx.strokeStyle = isOn
            ? `rgba(34, 211, 238, ${0.55 + pulse * 0.45})`
            : 'rgba(51, 65, 85, 0.45)';
          ctx.lineWidth = isOn ? 1.8 : 1;
          ctx.beginPath();
          ctx.moveTo(innerX, innerY);
          ctx.lineTo(bx, by);
          ctx.stroke();

          ctx.save();
          if (isOn) {
            ctx.shadowColor = '#22D3EE';
            ctx.shadowBlur = 9;
          }
          ctx.fillStyle = isOn ? '#22D3EE' : '#0C121C';
          ctx.strokeStyle = isOn ? '#E0F2FE' : '#475569';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(bx, by, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Counter-rotating inner hex core
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-elapsed * (s00 ? 0.8 : 0.3));
        ctx.strokeStyle = s00 ? '#22D3EE' : unlockedCount > 0 ? '#38BDF8' : '#334155';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const px = Math.cos(a) * 27;
          const py = Math.sin(a) * 27;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();

        // Central Readout
        ctx.fillStyle = s00 || unlockedCount > 0 ? '#22D3EE' : '#94A3B8';
        ctx.font = `700 18px ${FONT_DISPLAY}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${unlockedCount}/6`, cx, cy - 4);

        ctx.fillStyle = s00 ? '#F8FAFC' : '#64748B';
        ctx.font = `700 8px ${FONT_TELEMETRY}`;
        ctx.fillText(s00 ? 'UNSEALED' : 'LOCKS', cx, cy + 12);
      }

      raf = requestAnimationFrame(drawSeal);
    };

    raf = requestAnimationFrame(drawSeal);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      width={154}
      height={154}
      style={{width: '154px', height: '154px'}}
      className="shrink-0 block"
    />
  );
};

// =============================================================================
// 5. LIVE ANIMATED VAULT & TACTICAL BEAM LOADOUT TIER SHOWCASE (`MASTERY` TAB)
// =============================================================================
const VaultTacticalBeamCanvas: React.FC<{
  active: boolean;
  tier: TacticalLoadoutTier;
  operativeId: OperativeId;
  equippedWeapon?: EquippedWeapon;
}> = ({
  active,
  tier,
  operativeId,
  equippedWeapon = 'pistol_9mm' as EquippedWeapon,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<{
    tier: TacticalLoadoutTier;
    operativeId: OperativeId;
    equippedWeapon: EquippedWeapon;
  }>({tier, operativeId, equippedWeapon});
  stateRef.current = {tier, operativeId, equippedWeapon};

  useEffect(() => {
    if (!active) return;
    let raf = 0;

    const render = (nowMs: number) => {
      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const rect = cvs.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cssW = Math.max(160, Math.floor(rect.width || 180));
        const cssH = Math.max(150, Math.floor(rect.height || 184));
        const targetW = Math.floor(cssW * dpr);
        const targetH = Math.floor(cssH * dpr);
        if (cvs.width !== targetW || cvs.height !== targetH) {
          cvs.width = targetW;
          cvs.height = targetH;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const st = stateRef.current;
        const t = nowMs / 1000;
        const isVance = st.operativeId === 'vance';
        const isElena = st.operativeId === 'elena';
        const opX = cssW * 0.5;
        const opY = cssH * 0.53;
        const anchor = isElena
          ? getDossierLighterScreenOffset(158, 158, cssW, cssH, 'elena')
          : getDossierVancePistolScreenOffset(
              158,
              158,
              cssW,
              cssH,
              st.equippedWeapon,
              t,
            );
        const originX = anchor.x;
        const originY = anchor.y;
        const aimAngle = -0.14 + Math.sin(t * 0.9) * 0.11;

        const elenaFlameRgb = st.tier.flameRgb ?? st.tier.flashlightRgb;
        const elenaFlameColor =
          st.tier.flameColor ?? st.tier.flashlightGlowHex;
        const elenaFlameCore = st.tier.flameCoreHex ?? '#FEF9C3';
        const elenaLightMult = st.tier.lightRadiusMult ?? 1.0;
        const flickA = Math.sin(t * 9.5);
        const flickB = Math.sin(t * 23.0);
        const flickStrength = 0.94 + flickA * 0.045 + flickB * 0.025;

        const bgGrad = ctx.createLinearGradient(0, 0, 0, cssH);
        bgGrad.addColorStop(0, '#04070D');
        bgGrad.addColorStop(0.55, isElena ? '#07131E' : '#08101C');
        bgGrad.addColorStop(1, '#03060B');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, cssW, cssH);

        ctx.strokeStyle = 'rgba(30, 41, 59, 0.42)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < cssW; gx += 22) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, cssH);
          ctx.stroke();
        }
        for (let gy = 0; gy < cssH; gy += 22) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(cssW, gy);
          ctx.stroke();
        }

        const coneRange = Math.max(64, cssW * 0.56 * st.tier.flashlightRangeMult);

        if (isElena) {
          const poolRadius = Math.max(
            64,
            Math.min(cssW, cssH) *
              0.46 *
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
            0.26,
            `rgba(${elenaFlameRgb}, ${(0.36 * flickStrength).toFixed(3)})`,
          );
          poolGrad.addColorStop(
            0.62,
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

          const rimAura = ctx.createRadialGradient(opX, opY, 4, opX, opY, 54);
          rimAura.addColorStop(
            0,
            `rgba(${elenaFlameRgb}, ${(0.22 * flickStrength).toFixed(3)})`,
          );
          rimAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = rimAura;
          ctx.fillRect(0, 0, cssW, cssH);

          if (st.tier.uvHazardReveal) {
            const uvPulse = 0.6 + 0.4 * Math.sin(t * 6.5);
            ctx.strokeStyle = `rgba(167, 139, 250, ${(0.34 * uvPulse).toFixed(3)})`;
            ctx.lineWidth = 1.3;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.arc(originX, originY, poolRadius * 0.72, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = `rgba(167, 139, 250, ${(0.68 * uvPulse).toFixed(3)})`;
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.arc(opX - 28, cssH * 0.79, 9, 0, Math.PI * 2);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(opX + 28, cssH * 0.76, 8, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          ctx.restore();
        } else {
          const coneHalfSpread = 0.3 * st.tier.flashlightSpreadMult;

          ctx.save();
          const beamGrad = ctx.createRadialGradient(
            originX,
            originY,
            3,
            originX,
            originY,
            coneRange,
          );
          beamGrad.addColorStop(0, `rgba(${st.tier.flashlightRgb}, 0.44)`);
          beamGrad.addColorStop(0.45, `rgba(${st.tier.flashlightRgb}, 0.19)`);
          beamGrad.addColorStop(1, `rgba(${st.tier.flashlightRgb}, 0)`);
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

          const rimAura = ctx.createRadialGradient(opX, opY, 4, opX, opY, 54);
          rimAura.addColorStop(0, `rgba(${st.tier.flashlightRgb}, 0.24)`);
          rimAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = rimAura;
          ctx.fillRect(0, 0, cssW, cssH);
          ctx.restore();
        }

        const laserLen = Math.min(cssW * 0.45, coneRange * 0.88);
        const laserX2 = Math.min(cssW - 12, originX + Math.cos(aimAngle) * laserLen);
        const laserY2 = Math.max(
          16,
          Math.min(cssH - 16, originY + Math.sin(aimAngle) * laserLen),
        );

        const drawVaultLaser = (targetCtx: CanvasRenderingContext2D) => {
          targetCtx.save();
          targetCtx.strokeStyle = st.tier.laserHex;
          targetCtx.globalAlpha = 0.45;
          targetCtx.lineWidth = 3;
          targetCtx.beginPath();
          targetCtx.moveTo(originX, originY);
          targetCtx.lineTo(laserX2, laserY2);
          targetCtx.stroke();

          targetCtx.strokeStyle = st.tier.laserCoreHex;
          targetCtx.globalAlpha = 0.96;
          targetCtx.lineWidth = 1.25;
          targetCtx.beginPath();
          targetCtx.moveTo(originX, originY);
          targetCtx.lineTo(laserX2, laserY2);
          targetCtx.stroke();

          targetCtx.globalAlpha = 1;
          targetCtx.fillStyle = st.tier.laserDotHex;
          targetCtx.beginPath();
          targetCtx.arc(laserX2, laserY2, 3, 0, Math.PI * 2);
          targetCtx.fill();
          targetCtx.fillStyle = '#FFFFFF';
          targetCtx.beginPath();
          targetCtx.arc(laserX2, laserY2, 1.2, 0, Math.PI * 2);
          targetCtx.fill();
          targetCtx.restore();
        };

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
            drawVaultLaser(fgCtx);
            fgCtx.save();
            fgCtx.globalAlpha = 0.42;
            fgCtx.fillStyle = st.tier.flashlightGlowHex;
            fgCtx.beginPath();
            fgCtx.arc(originX, originY, 5.2, 0, Math.PI * 2);
            fgCtx.fill();

            fgCtx.globalAlpha = 0.94;
            fgCtx.fillStyle = st.tier.flashlightGlowHex;
            fgCtx.beginPath();
            fgCtx.arc(originX, originY, 3.5, 0, Math.PI * 2);
            fgCtx.fill();

            fgCtx.fillStyle = st.tier.laserCoreHex;
            fgCtx.beginPath();
            fgCtx.arc(originX, originY, 1.5, 0, Math.PI * 2);
            fgCtx.fill();
            fgCtx.restore();
          } else if (isElena) {
            const flamePulse = 1 + flickA * 0.1 + flickB * 0.06;
            const swayX = flickB * 0.4;
            const tierScale = Math.max(0.95, Math.min(1.24, elenaLightMult));
            const haloR = Math.max(4, 11.5 * tierScale * flamePulse);
            const coreR = Math.max(
              1.7,
              2.3 * Math.min(1.15, tierScale) * flamePulse,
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
        data-testid="vault-tactical-beam-canvas"
        aria-label={
          operativeId === 'elena'
            ? 'Vault Live Handheld Lighter Flame Preview'
            : 'Vault Live Tactical Beam Optics Preview'
        }
        className="absolute inset-0 z-0 w-full h-full block pointer-events-none"
      />
      <canvas
        ref={fgCanvasRef}
        data-testid="vault-tactical-beam-foreground"
        aria-hidden="true"
        className="absolute inset-0 z-20 w-full h-full block pointer-events-none"
      />
    </>
  );
};

export const MasteryVaultShowcasePanel: React.FC<{
  active: boolean;
  masteryState: PersistentMasteryState;
  masterySummary: MasterySummary;
  endingsUnlockedDisplay: number;
  operativeId: OperativeId;
  outfitId?: OutfitId;
  assets?: Record<string, HTMLImageElement | null>;
}> = ({
  active,
  masteryState,
  masterySummary,
  endingsUnlockedDisplay,
  operativeId,
  outfitId,
  assets,
}) => {
  const [selectedOutfitId, setSelectedOutfitId] = useState<OutfitId>(
    outfitId ?? 'standard_issue',
  );
  const [previewOp, setPreviewOp] = useState<OperativeId>(operativeId);
  const [masteryCardIdx, setMasteryCardIdx] = useState<number>(0);
  const MASTERY_CARD_LABELS = [
    'MASTERY PROGRESS',
    'LOADOUT TIERS',
    'CONTAINMENT SEAL',
    'LIVE VAULT SHOWCASE',
  ] as const;

  const sealLocks: SealLockItem[] = useMemo(
    () => [
      {code: 'L1', label: 'STD CLEAR', unlocked: masterySummary.standardDone},
      {code: 'L2', label: 'HC CLEAR', unlocked: masterySummary.hardcoreDone},
      {code: 'L3', label: 'NM CLEAR', unlocked: masterySummary.nightmareDone},
      {code: 'L4', label: '40/40 FILES', unlocked: masterySummary.loreDone},
      {code: 'L5', label: 'ANOMALY', unlocked: masterySummary.jokeDone},
      {
        code: 'L6',
        label: '12 ENDINGS',
        unlocked:
          endingsUnlockedDisplay >= 12 || masterySummary.qaOverrideActive,
      },
    ],
    [masterySummary, endingsUnlockedDisplay],
  );

  const unlockedLockCount = sealLocks.filter((l) => l.unlocked).length;

  const tacticalTiers = useMemo(
    () =>
      OUTFIT_ORDER.map((oId) => ({
        tier: getTacticalLoadoutTier(oId, previewOp),
        isUnlocked: isOutfitUnlocked(oId, masteryState),
      })),
    [masteryState, previewOp],
  );

  const activeTierIdx = Math.max(
    0,
    tacticalTiers.findIndex((t) => t.tier.id === selectedOutfitId),
  );
  const activeTierEntry = tacticalTiers[activeTierIdx] ?? tacticalTiers[0];
  const activeTier = activeTierEntry.tier;
  const activeUnlocked = activeTierEntry.isUnlocked;

  const activeTierWeaponId: WeaponItemId =
    previewOp === 'elena'
      ? activeTier.id === 'sealed_hazmat'
        ? 'overcharged_baton'
        : activeTier.id === 'shadow_spec_ops'
          ? 'rail_pistol'
          : activeTier.id === 'noir_1920s'
            ? 'cryo_heavy_rig'
            : 'revolver_38'
      : activeTier.id === 'sealed_hazmat'
        ? 'vibro_blade'
        : activeTier.id === 'shadow_spec_ops'
          ? 'rail_pistol'
          : activeTier.id === 'noir_1920s'
            ? 'magnum_44'
            : 'pistol_9mm';

  const previewWeapon: WeaponItemId =
    activeTierWeaponId === 'cryo_heavy_rig'
      ? 'cryo_rifle'
      : activeTierWeaponId;
  const activeWeaponProfile = getWeaponStatProfile(activeTierWeaponId);
  const activeWeaponClassColor = getVaultDamageClassColor(
    activeWeaponProfile.damageClass,
  );

  const cleanText = (s: string) =>
    s.replace(/[—–-]/g, ' ').replace(/\s{2,}/g, ' ').trim();

  return (
    <div className="flex-1 min-h-0 h-full overflow-hidden flex flex-col gap-2.5 max-w-[492px] w-full mx-auto">
      {/* STRICT ONE-INFO-AT-A-TIME CARD VIEWPORT (ZERO SCROLLBARS, ZERO STACKED PANELS) */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {masteryCardIdx === 0 && (
          <div className="flex-1 min-h-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-4 flex flex-col justify-between gap-3">
            <div className="shrink-0 space-y-1 border-b border-[#1E293B] pb-2.5">
              <div
                className="text-[12px] font-bold tracking-[0.12em] text-[#22D3EE]"
                style={{fontFamily: FONT_TELEMETRY}}>
                CLEARANCE TRACKER • SECTOR 10 GATE
              </div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[20px] font-bold text-[#F8FAFC] leading-tight"
                  style={{fontFamily: FONT_DISPLAY}}>
                  100% MASTERY PROGRESS
                </span>
                <span
                  className="text-[20px] font-bold text-[#22D3EE]"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  {masterySummary.percent}%
                </span>
              </div>
            </div>

            <div className="flex-1 min-h-0 flex flex-col justify-evenly gap-2 text-[15px]">
              {[
                {
                  label: '1. Standard Clear',
                  val: masterySummary.standardDone ? 'DONE' : 'PENDING',
                  done: masterySummary.standardDone,
                },
                {
                  label: '2. Hardcore Clear',
                  val: masterySummary.hardcoreDone ? 'DONE' : 'PENDING',
                  done: masterySummary.hardcoreDone,
                },
                {
                  label: '3. Nightmare Clear',
                  val: masterySummary.nightmareDone ? 'DONE' : 'PENDING',
                  done: masterySummary.nightmareDone,
                },
                {
                  label: '4. Lore Archive',
                  val: `${masterySummary.loreCount} / ${masterySummary.loreTotal}`,
                  done: masterySummary.loreDone,
                },
                {
                  label: '5. Anomaly Records',
                  val: `${masterySummary.jokeCount} / 3`,
                  done: masterySummary.jokeDone,
                },
                {
                  label: '6. Story Endings',
                  val: `${endingsUnlockedDisplay} / 12`,
                  done:
                    endingsUnlockedDisplay >= 12 ||
                    masterySummary.qaOverrideActive,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-md border border-[#1E293B] bg-[#0C121C] px-3 py-2 flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#F8FAFC]">
                    {row.label}
                  </span>
                  <span
                    className={`font-bold ${
                      row.done ? 'text-[#22D3EE]' : 'text-[#94A3B8]'
                    }`}
                    style={{fontFamily: FONT_TELEMETRY}}>
                    {row.val}
                  </span>
                </div>
              ))}
            </div>

            <div className="shrink-0 rounded-md border border-[#1E293B] bg-[#0C121C] px-3 py-2 text-[14px] text-[#CBD5E1] leading-snug">
              Complete all 6 milestones to unseal the hidden Sector 00 route.
            </div>
          </div>
        )}

        {masteryCardIdx === 1 && (
          <div className="flex-1 min-h-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-3.5 flex flex-col justify-between gap-2.5 overflow-hidden">
            <div className="shrink-0 space-y-1 border-b border-[#1E293B] pb-2">
              <div
                className="text-[12px] font-bold tracking-[0.12em] text-[#22D3EE]"
                style={{fontFamily: FONT_TELEMETRY}}>
                REWARD ARMORY • SELECT TIER TO INSPECT
              </div>
              <div
                className="text-[19px] font-bold text-[#F8FAFC] leading-tight"
                style={{fontFamily: FONT_DISPLAY}}>
                TACTICAL BEAM AND LOADOUT TIERS
              </div>
            </div>

            <div className="flex-1 min-h-0 grid grid-rows-5 gap-2 overflow-hidden">
              {tacticalTiers.map(({tier, isUnlocked}) => {
                const isSel = activeTier.id === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    data-testid={`ng-tier-${tier.id}`}
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setSelectedOutfitId(tier.id);
                      setMasteryCardIdx(3);
                    }}
                    className={`w-full min-h-[48px] rounded-md border px-3 py-1.5 text-left flex items-center justify-between gap-2 transition-all focus:outline-none focus:ring-2 focus:ring-[#22D3EE] ${
                      isSel
                        ? 'bg-[#0C121C] border-[#22D3EE] shadow-[0_0_16px_rgba(34,211,238,0.18)]'
                        : 'bg-[#0C121C]/60 border-[#1E293B] hover:border-[#334155]'
                    }`}>
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded bg-[#06090F] border border-[#1E293B] flex items-center justify-center shrink-0">
                        <ProceduralItemIcon
                          itemId={tier.startingGearItemId}
                          size={24}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{backgroundColor: tier.flashlightGlowHex}}
                          />
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{backgroundColor: tier.laserHex}}
                          />
                          <span
                            className={`text-[14px] font-bold leading-snug ${
                              isSel ? 'text-[#22D3EE]' : 'text-[#F8FAFC]'
                            }`}
                            style={{fontFamily: FONT_DISPLAY}}>
                            {cleanText(`TIER 0${tier.tierNumber} • ${tier.tierTitle}`)}
                          </span>
                        </div>
                        <div className="text-[13px] text-[#CBD5E1] leading-snug">
                          {cleanText(tier.startingGearName)}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-1 rounded border text-[12px] font-bold shrink-0 flex items-center gap-1 ${
                        isUnlocked
                          ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#22D3EE]'
                          : 'bg-[#06090F] border-[#F59E0B]/60 text-[#F59E0B]'
                      }`}
                      style={{fontFamily: FONT_TELEMETRY}}>
                      {isUnlocked ? (
                        <>
                          <Check size={12} />
                          <span>OPEN</span>
                        </>
                      ) : (
                        <>
                          <HudMiniIcon kind="lock" size={12} />
                          <span>LOCKED</span>
                        </>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {masteryCardIdx === 2 && (
          /* CARD 3/4: DEDICATED HEXAGONAL CONTAINMENT SEAL (ONLY THIS PANEL!) */
          <div className="flex-1 min-h-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-4 flex flex-col justify-between gap-3 overflow-hidden">
            <div className="shrink-0 space-y-1.5 border-b border-[#1E293B] pb-2.5">
              <div
                className="text-[12px] font-bold tracking-[0.12em] text-[#F59E0B]"
                style={{fontFamily: FONT_TELEMETRY}}>
                SECURITY VAULT • CONTAINMENT PROTOCOL
              </div>
              <div
                className="text-[19px] font-bold text-[#F8FAFC] leading-tight"
                style={{fontFamily: FONT_DISPLAY}}>
                SECTOR 00 HEXAGONAL SEAL
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <span
                  className={`px-2.5 py-1 rounded border text-[12px] font-bold inline-flex items-center gap-1.5 ${
                    masterySummary.sector00Unlocked
                      ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#22D3EE]'
                      : 'bg-[#0C121C] border-[#F59E0B]/60 text-[#F59E0B]'
                  }`}
                  style={{fontFamily: FONT_TELEMETRY}}>
                  <Shield size={13} />
                  <span>
                    {unlockedLockCount} / 6 LOCKS •{' '}
                    {masterySummary.sector00Unlocked ? 'UNSEALED' : 'SEALED'}
                  </span>
                </span>
              </div>
            </div>

            {/* FULL-WIDTH SPACIOUS LIVE SEAL STAGE */}
            <div className="w-full flex-1 min-h-[180px] rounded-md border border-[#1E293B] bg-[#04070D] flex items-center justify-center relative overflow-hidden">
              <HexagonalVaultSealCanvas
                active={active && masteryCardIdx === 2}
                locks={sealLocks}
                sector00Unlocked={masterySummary.sector00Unlocked}
              />
            </div>

            {/* 6 LOCK PILLS */}
            <div className="shrink-0 grid grid-cols-2 gap-2">
              {sealLocks.map((lock) => (
                <div
                  key={lock.code}
                  className={`rounded border px-2.5 py-1.5 flex items-center justify-between gap-1 text-[13px] ${
                    lock.unlocked
                      ? 'bg-[#22D3EE]/10 border-[#22D3EE]/70 text-[#F8FAFC]'
                      : 'bg-[#0C121C] border-[#1E293B] text-[#94A3B8]'
                  }`}
                  style={{fontFamily: FONT_TELEMETRY}}>
                  <span className="font-bold shrink-0">{lock.code}</span>
                  <span className="font-semibold text-right">{lock.label}</span>
                </div>
              ))}
            </div>

            <div className="shrink-0 rounded-md border border-[#F59E0B]/50 bg-[#0C121C] px-3 py-2 text-[14px] text-[#CBD5E1] leading-snug">
              Reaching 100% Mastery opens the Sliding Bookshelf in Director Study for{' '}
              <strong className="text-[#22D3EE]">SECTOR 00</strong>.
            </div>
          </div>
        )}

        {masteryCardIdx === 3 && (
          /* CARD 4/4: LIVE VAULT SHOWCASE — EXACT IMAGE 2 SINGLE-PANEL BLUEPRINT */
          <div
            className="flex-1 min-h-0 bg-[#06090F] border rounded-lg p-3.5 flex flex-col justify-between gap-2.5 overflow-hidden"
            style={{
              borderColor: activeUnlocked ? '#22D3EE88' : '#F59E0B80',
            }}>
            {/* 1. EYEBROW + BIG TITLE + SEPARATE WRAPPED BADGE/SWITCHER ROW */}
            <div className="shrink-0 space-y-1.5 border-b border-[#1E293B] pb-2.5">
              <div className="flex items-center justify-between gap-2">
                <div
                  className="text-[12px] font-bold tracking-[0.12em] text-[#F59E0B]"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  {cleanText(
                    `LIVE VAULT SHOWCASE • TIER 0${activeTier.tierNumber} • ${activeTier.tierCode}`,
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    const nextTier =
                      tacticalTiers[(activeTierIdx + 1) % tacticalTiers.length];
                    setSelectedOutfitId(nextTier.tier.id);
                  }}
                  style={{fontFamily: FONT_TELEMETRY}}
                  className="min-h-[32px] px-2.5 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#22D3EE] text-[12px] font-bold shrink-0">
                  NEXT TIER &gt;
                </button>
              </div>

              <div
                className="text-[20px] font-bold text-[#F8FAFC] leading-tight"
                style={{fontFamily: FONT_DISPLAY}}>
                {cleanText(activeTier.tierTitle)}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {activeTier.hasCommendationBadge && (
                  <span
                    data-testid="vault-commendation-badge"
                    className="min-h-[32px] px-2.5 py-1 rounded border border-[#F59E0B] bg-[#F59E0B]/15 text-[#FEF08A] text-[12px] font-bold inline-flex items-center gap-1"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    <Shield size={12} className="text-[#F59E0B] shrink-0" />
                    <span>0 SAVE COMMENDATION</span>
                  </span>
                )}
                {(['vance', 'elena'] as const).map((op) => {
                  const isSelOp = previewOp === op;
                  return (
                    <button
                      key={op}
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setPreviewOp(op);
                      }}
                      style={{fontFamily: FONT_TELEMETRY}}
                      className={`min-h-[32px] px-3 py-1 rounded border text-[12px] font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE] ${
                        isSelOp
                          ? 'bg-[#22D3EE]/20 border-[#22D3EE] text-[#22D3EE]'
                          : 'bg-[#0C121C] border-[#1E293B] text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}>
                      {op === 'vance' ? 'VANCE' : 'ELENA'}
                    </button>
                  );
                })}
                <span
                  className={`min-h-[32px] px-2.5 py-1 rounded border text-[12px] font-bold inline-flex items-center ${
                    activeUnlocked
                      ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#22D3EE]'
                      : 'bg-[#F59E0B]/10 border-[#F59E0B]/70 text-[#F59E0B]'
                  }`}
                  style={{fontFamily: FONT_TELEMETRY}}>
                  {activeUnlocked ? 'UNLOCKED' : 'SEALED'}
                </span>
              </div>
            </div>

            {/* 2. FULL-WIDTH SPACIOUS LIVE PREVIEW STAGE */}
            <div className="relative w-full flex-1 min-h-[195px] rounded-md border border-[#334155] bg-[#04070D] overflow-hidden flex items-center justify-center">
              <VaultTacticalBeamCanvas
                active={active && masteryCardIdx === 3}
                tier={activeTier}
                operativeId={previewOp}
                equippedWeapon={previewWeapon}
              />
              {activeTier.hasCommendationBadge && (
                <div
                  className="absolute top-2.5 left-2.5 z-30 px-2.5 py-1 rounded bg-[#06090F]/90 border border-[#F59E0B] text-[12px] font-bold text-[#FEF08A] flex items-center gap-1"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  <Shield size={12} className="text-[#F59E0B]" />
                  <span>0 SAVE</span>
                </div>
              )}
              <div className="relative z-10 flex items-center justify-center">
                <OperativeLoadoutFigure
                  operativeId={previewOp}
                  outfitId="standard_issue"
                  equippedWeapon={previewWeapon}
                  weaponMag={12}
                  maxMag={12}
                  hp={100}
                  maxHp={100}
                  infected={false}
                  compactDossier={true}
                  transparentBackdrop={true}
                  hideWeaponBadge={true}
                  dossierSize={{width: 172, height: 172}}
                  assets={assets}
                />
              </div>
            </div>

            {/* 3. FULL-WIDTH OPTICS & LOADOUT DESCRIPTION BOX */}
            <div className="shrink-0 w-full rounded-md border border-[#1E293B] bg-[#0C121C] px-3.5 py-2.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <div
                  className="text-[12px] font-bold tracking-wider text-[#94A3B8] flex items-center gap-1.5"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{
                      backgroundColor:
                        previewOp === 'elena'
                          ? (activeTier.flameColor ??
                            activeTier.flashlightGlowHex)
                          : activeTier.flashlightGlowHex,
                    }}
                  />
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{
                      backgroundColor:
                        previewOp === 'elena'
                          ? (activeTier.flameCoreHex ?? activeTier.laserCoreHex)
                          : activeTier.laserHex,
                    }}
                  />
                  <span>
                    {previewOp === 'elena'
                      ? 'LIGHTER FLAME AND OPTICS'
                      : 'OPTICS AND TARGETING SYSTEM'}
                  </span>
                </div>
                <span
                  data-testid="vault-weapon-damage-class-badge"
                  className="px-2 py-0.5 rounded border text-[11px] font-bold shrink-0"
                  style={{
                    fontFamily: FONT_TELEMETRY,
                    color: activeWeaponClassColor,
                    borderColor: `${activeWeaponClassColor}88`,
                    backgroundColor: `${activeWeaponClassColor}1A`,
                  }}>
                  {activeWeaponProfile.damageClass.replace(/_/g, ' ')}
                </span>
              </div>

              <div
                className="text-[15px] font-bold leading-snug"
                style={{
                  color:
                    previewOp === 'elena'
                      ? (activeTier.flameColor ?? activeTier.flashlightGlowHex)
                      : activeTier.flashlightGlowHex,
                }}>
                {cleanText(activeTier.opticsLabel)}
              </div>

              <p className="text-[14px] text-[#CBD5E1] leading-snug">
                {cleanText(
                  `${activeTier.startingGearName} • ${activeTier.utilityPerkLabel}`,
                )}
              </p>
            </div>

            {/* 4. FULL-WIDTH SEALED REQUIREMENT / UNLOCKED BOX */}
            <div
              className={`shrink-0 w-full rounded-md border px-3.5 py-2.5 space-y-0.5 ${
                activeUnlocked
                  ? 'bg-[#22D3EE]/10 border-[#22D3EE]/70 text-[#22D3EE]'
                  : 'bg-[#0C121C] border-[#F59E0B]/70 text-[#F59E0B]'
              }`}>
              <div
                className="text-[12px] font-bold tracking-wider"
                style={{fontFamily: FONT_TELEMETRY}}>
                {activeUnlocked
                  ? 'UNLOCKED • ACTIVE IN VAULT AND DOSSIER'
                  : 'SEALED REQUIREMENT'}
              </div>
              <div className="text-[14px] font-semibold text-[#F8FAFC] leading-snug">
                {cleanText(activeTier.unlockChallenge)}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM MASTERY CAROUSEL (< PREV | 1 / 4 | NEXT >) */}
      <div className="shrink-0 flex items-center justify-between gap-2 bg-[#06090F] border border-[#1E293B] rounded-lg px-2.5 py-1.5">
        <button
          type="button"
          data-testid="mastery-carousel-prev"
          onClick={() => {
            gameAudio.playCrispClick();
            setMasteryCardIdx((prev) => (prev - 1 + 4) % 4);
          }}
          style={{fontFamily: FONT_TELEMETRY}}
          className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold flex items-center justify-center gap-1 shrink-0">
          <span>PREV</span>
        </button>
        <div
          className="flex-1 min-w-0 text-center text-[14px] font-bold tracking-wider text-[#22D3EE] uppercase"
          style={{fontFamily: FONT_TELEMETRY}}>
          {`${masteryCardIdx + 1} / 4 ${MASTERY_CARD_LABELS[masteryCardIdx]}`}
        </div>
        <button
          type="button"
          data-testid="mastery-carousel-next"
          onClick={() => {
            gameAudio.playCrispClick();
            setMasteryCardIdx((prev) => (prev + 1) % 4);
          }}
          style={{fontFamily: FONT_TELEMETRY}}
          className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold flex items-center justify-center gap-1 shrink-0">
          <span>NEXT</span>
        </button>
      </div>
    </div>
  );
};
