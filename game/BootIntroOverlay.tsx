import React, {useEffect, useRef, useState} from 'react';
import {DESIGN_TOKENS} from '../theme';
import {gameAudio} from '../utils/helper';
import {audioBank} from './audioBank';
import {foleyEngine} from './foleyEngine';
import {
  ELENA_STEADY_IDLE_FRAMES,
  STANDEE_RENDERERS,
  VANCE_STEADY_IDLE_FRAMES,
  ensureGameAssetsLoaded,
} from './standeeSprites';

export interface BootIntroOverlayProps {
  assets?: Record<string, HTMLImageElement | null>;
  isSandboxReplay?: boolean;
  onAudioUnlock?: () => void;
  onComplete: () => void;
}

const TOTAL_BOOT_MS = 4000;
const PHASE_2_MS = 1100;
const PHASE_3_MS = 2500;
const PHASE_4_MS = 3400;
const SKIP_ELIGIBLE_MS = 1500;
const SKIP_DISSOLVE_MS = 480;
const PRELOAD_SEGMENTS = 20;

const FONT_DISPLAY = DESIGN_TOKENS.fonts.display;
const FONT_BODY = DESIGN_TOKENS.fonts.body;
const FONT_TELEMETRY = DESIGN_TOKENS.fonts.telemetry;

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function formatClockSeconds(secOfDay: number): string {
  const wrapped = ((Math.floor(secOfDay) % 86400) + 86400) % 86400;
  const hrs = Math.floor(wrapped / 3600);
  const mins = Math.floor((wrapped % 3600) / 60);
  const secs = wrapped % 60;
  return `${hrs.toString().padStart(2, '0')}:${mins
    .toString()
    .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Animated clean pre-rendered pixel-art operative standee canvas for Boot Intro Phase 2.
 * Uses `STANDEE_RENDERERS` directly with `imageSmoothingEnabled = false` and subtle rim glow.
 */
const BootOperativeSpriteCanvas: React.FC<{
  operativeId: 'vance' | 'elena';
  rimColor: string;
  assets?: Record<string, HTMLImageElement | null>;
}> = ({operativeId, rimColor, assets}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const assetsRef = useRef(assets);
  assetsRef.current = assets;

  useEffect(() => {
    let raf = 0;
    const render = (nowMs: number) => {
      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const w = cvs.width;
        const h = cvs.height;
        const tSec = nowMs / 1000;
        const loaded = ensureGameAssetsLoaded(assetsRef.current);

        ctx.clearRect(0, 0, w, h);

        // Subtle atmospheric spotlight behind operative
        const rad = ctx.createRadialGradient(
          w * 0.5,
          h * 0.46,
          6,
          w * 0.5,
          h * 0.48,
          w * 0.52,
        );
        rad.addColorStop(
          0,
          operativeId === 'vance'
            ? 'rgba(34, 211, 238, 0.22)'
            : 'rgba(245, 158, 11, 0.22)',
        );
        rad.addColorStop(0.6, 'rgba(10, 15, 24, 0.28)');
        rad.addColorStop(1, 'rgba(4, 7, 13, 0)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, w, h);

        // Ground contact shadow
        const footY = h - 14;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, footY, w * 0.23, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        const renderer = STANDEE_RENDERERS[operativeId];
        const seq =
          operativeId === 'elena'
            ? ELENA_STEADY_IDLE_FRAMES
            : VANCE_STEADY_IDLE_FRAMES;
        const fps = operativeId === 'elena' ? 3.2 : 3.6;
        const frameIdx = Math.floor(tSec * fps) % seq.length;

        const readyAction = renderer.isActionReady('IDLE', loaded)
          ? 'IDLE'
          : renderer.isActionReady('WALK', loaded)
            ? 'WALK'
            : null;

        if (readyAction) {
          const sprSize = Math.round(h * 0.9);
          const breathScaleY = 1 + Math.sin(tSec * 2.4) * 0.012;
          const sprH = Math.round(sprSize * breathScaleY);
          const sprX = Math.round(w * 0.5 - sprSize * 0.5);
          const sprY = Math.round(footY - sprH * 0.91);

          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.shadowColor = rimColor;
          ctx.shadowBlur = 10;
          ctx.shadowOffsetX = operativeId === 'vance' ? 2 : -2;
          ctx.shadowOffsetY = -1;
          renderer.draw(
            ctx,
            {currentAction: readyAction, currentFrame: frameIdx, timer: 0},
            sprX,
            sprY,
            sprSize,
            sprH,
            loaded,
          );
          ctx.restore();
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [operativeId, rimColor]);

  return (
    <canvas
      ref={canvasRef}
      width={168}
      height={168}
      style={{imageRendering: 'pixelated'}}
      className="w-[82px] h-[82px] sm:w-[112px] sm:h-[112px] lg:w-[164px] lg:h-[164px] block mx-auto"
    />
  );
};

/**
 * Live pulsing ECG waveform SVG rendered inside each operative's Phase 2 tactical dossier.
 */
const PulsingEcgSvg: React.FC<{
  color: string;
  phaseOffset?: number;
  bpmText: string;
}> = ({color, phaseOffset = 0, bpmText}) => {
  return (
    <div className="w-full rounded border border-[#1E293B] bg-[#04070D]/90 px-2 py-1 flex items-center justify-between gap-2">
      <svg
        viewBox="0 0 180 28"
        className="flex-1 h-5 overflow-visible"
        aria-hidden="true">
        <line
          x1="0"
          y1="15"
          x2="180"
          y2="15"
          stroke="rgba(30, 41, 59, 0.9)"
          strokeWidth="1"
        />
        <path
          d="M0 15 L26 15 L32 11 L37 15 L44 15 L48 18 L53 3 L58 24 L63 15 L72 15 L79 10 L86 15 L116 15 L122 11 L127 15 L134 15 L138 18 L143 4 L148 23 L153 15 L162 15 L169 11 L175 15 L180 15"
          fill="none"
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="180"
          style={{
            filter: `drop-shadow(0 0 4px ${color})`,
            animation: `ngBootEcgSweep ${
              phaseOffset > 0 ? '1.85s' : '1.65s'
            } linear infinite`,
            animationDelay: `${-phaseOffset}s`,
          }}
        />
      </svg>
      <span
        className="text-[10px] font-bold tracking-wider shrink-0"
        style={{color, fontFamily: FONT_TELEMETRY}}>
        {bpmText}
      </span>
    </div>
  );
};

export const BootIntroOverlay: React.FC<BootIntroOverlayProps> = ({
  assets,
  isSandboxReplay = false,
  onAudioUnlock,
  onComplete,
}) => {
  const radarCanvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const leftDossierRef = useRef<HTMLElement>(null);
  const rightDossierRef = useRef<HTMLElement>(null);
  const titleSlamRef = useRef<HTMLDivElement>(null);
  const clockTextRef = useRef<HTMLSpanElement>(null);
  const loadPctRef = useRef<HTMLSpanElement>(null);
  const segmentRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const startTimeRef = useRef<number>(performance.now());
  const skipStartTimeRef = useRef<number | null>(null);
  const completedRef = useRef<boolean>(false);
  const prewarmFiredRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onAudioUnlockRef = useRef(onAudioUnlock);
  onAudioUnlockRef.current = onAudioUnlock;
  const assetsRef = useRef(assets);
  assetsRef.current = assets;

  const [phase1RadarLocked, setPhase1RadarLocked] = useState<boolean>(false);
  const [phase3Visible, setPhase3Visible] = useState<boolean>(false);
  const [skipHintVisible, setSkipHintVisible] = useState<boolean>(false);
  const [clockLocked, setClockLocked] = useState<boolean>(false);
  const [audioUnlockedUi, setAudioUnlockedUi] = useState<boolean>(() =>
    gameAudio.isAudioUnlocked(),
  );

  // Kick off background audio prefetch + sprite sheet pre-warm immediately
  useEffect(() => {
    if (!prewarmFiredRef.current) {
      prewarmFiredRef.current = true;
      ensureGameAssetsLoaded(assetsRef.current);
      void audioBank.prefetchAllBytes();
    }
  }, []);

  const unlockAudioAndPreload = () => {
    foleyEngine.unlock();
    gameAudio.ensureUnlocked();
    onAudioUnlockRef.current?.();
    const bus = gameAudio.getMusicBus();
    if (bus) {
      void audioBank.preloadAll(bus.ctx);
    }
    setAudioUnlockedUi(true);
  };

  // Click / Keypress skip & silent pre-1.5s AudioContext unlock
  useEffect(() => {
    const handleInteraction = (e?: Event) => {
      if (completedRef.current) return;
      unlockAudioAndPreload();

      if (e) {
        e.stopPropagation();
        if (e.type === 'keydown') {
          e.preventDefault();
        }
      }

      const now = performance.now();
      const elapsed = now - startTimeRef.current;

      if (elapsed < SKIP_ELIGIBLE_MS) {
        // Before 1.5s: unlock AudioContext silently without cutting off the intro
        return;
      }

      if (skipStartTimeRef.current === null && elapsed < PHASE_4_MS) {
        gameAudio.playCrispClick();
        skipStartTimeRef.current = now;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => handleInteraction(e);
    const onPointerDown = (e: PointerEvent) => handleInteraction(e);

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('pointerdown', onPointerDown, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, []);

  // High-resolution 4000ms rAF timeline + direct DOM ref updates (zero 60Hz React setState!)
  useEffect(() => {
    startTimeRef.current = performance.now();
    skipStartTimeRef.current = null;
    completedRef.current = false;

    let firedPhase1 = false;
    let firedClockLock = false;
    let firedSkipHint = false;
    let firedPhase3 = false;
    let lastClockText = '';
    let lastLoadPct = -1;
    let lastFilledSegs = -1;

    let raf = 0;
    const tick = (nowMs: number) => {
      if (completedRef.current) return;

      const elapsed = nowMs - startTimeRef.current;

      if (!firedPhase1 && elapsed >= 680) {
        firedPhase1 = true;
        setPhase1RadarLocked(true);
      }
      if (!firedSkipHint && elapsed >= SKIP_ELIGIBLE_MS) {
        firedSkipHint = true;
        setSkipHintVisible(true);
      }
      if (!firedPhase3 && elapsed >= PHASE_3_MS) {
        firedPhase3 = true;
        setPhase3Visible(true);
      }

      // Compute Phase 4 / Skip cross-dissolve opacity directly onto rootRef
      let nextOpacity = 1;
      if (skipStartTimeRef.current !== null) {
        const skipElapsed = nowMs - skipStartTimeRef.current;
        const fadeProgress = Math.min(1, skipElapsed / SKIP_DISSOLVE_MS);
        nextOpacity = 1 - fadeProgress;
        if (fadeProgress >= 1) {
          completedRef.current = true;
          if (rootRef.current) rootRef.current.style.opacity = '0';
          onCompleteRef.current();
          return;
        }
      } else if (elapsed >= PHASE_4_MS) {
        const fadeProgress = Math.min(
          1,
          (elapsed - PHASE_4_MS) / (TOTAL_BOOT_MS - PHASE_4_MS),
        );
        nextOpacity = 1 - fadeProgress;
        if (elapsed >= TOTAL_BOOT_MS) {
          completedRef.current = true;
          if (rootRef.current) rootRef.current.style.opacity = '0';
          onCompleteRef.current();
          return;
        }
      }
      if (rootRef.current) {
        rootRef.current.style.opacity = nextOpacity.toFixed(3);
      }

      // Phase 2 dossiers transform & opacity via refs
      const p2Vis = elapsed >= PHASE_2_MS;
      const p2Prog = p2Vis
        ? easeOutCubic(Math.max(0, Math.min(1, (elapsed - PHASE_2_MS) / 520)))
        : 0;
      if (leftDossierRef.current) {
        leftDossierRef.current.style.opacity = p2Prog.toFixed(3);
        leftDossierRef.current.style.transform = `translateX(${((1 - p2Prog) * -44).toFixed(2)}px)`;
      }
      if (rightDossierRef.current) {
        rightDossierRef.current.style.opacity = p2Prog.toFixed(3);
        rightDossierRef.current.style.transform = `translateX(${((1 - p2Prog) * 44).toFixed(2)}px)`;
      }

      // Phase 3 title slam transform & opacity via refs
      const p3Vis = elapsed >= PHASE_3_MS;
      const p3Prog = p3Vis
        ? easeOutCubic(Math.max(0, Math.min(1, (elapsed - PHASE_3_MS) / 420)))
        : 0;
      if (titleSlamRef.current) {
        titleSlamRef.current.style.opacity = p3Prog.toFixed(3);
        titleSlamRef.current.style.transform = `scale(${(1.14 - p3Prog * 0.14).toFixed(4)})`;
      }

      // Clock initialization ticking 18:00:00 -> 00:00:00 via DOM ref
      const clockInitProgress = Math.min(1, elapsed / 1050);
      if (!firedClockLock && clockInitProgress >= 1) {
        firedClockLock = true;
        setClockLocked(true);
      }
      const nextClockText =
        clockInitProgress >= 1
          ? '00:00:00'
          : formatClockSeconds(18 * 3600 + Math.floor(clockInitProgress * 6 * 3600));
      if (nextClockText !== lastClockText) {
        lastClockText = nextClockText;
        if (clockTextRef.current) {
          clockTextRef.current.textContent = nextClockText;
        }
      }

      // Segmented Preload Telemetry Bar via DOM refs
      const loadPct = Math.min(
        100,
        Math.round(easeOutCubic(Math.min(1, elapsed / 3350)) * 100),
      );
      if (loadPct !== lastLoadPct) {
        lastLoadPct = loadPct;
        if (loadPctRef.current) {
          loadPctRef.current.textContent = `${loadPct}%`;
        }
      }
      const filledSegments = Math.round((loadPct / 100) * PRELOAD_SEGMENTS);
      if (filledSegments !== lastFilledSegs || loadPct === 100) {
        lastFilledSegs = filledSegments;
        for (let idx = 0; idx < PRELOAD_SEGMENTS; idx++) {
          const seg = segmentRefs.current[idx];
          if (!seg) continue;
          const isFilled = idx < filledSegments;
          const isLeading = idx === filledSegments - 1 && loadPct < 100;
          seg.style.backgroundColor = isLeading
            ? '#EF4444'
            : isFilled
              ? '#22D3EE'
              : '#1E293B';
          seg.style.boxShadow = isFilled
            ? isLeading
              ? '0 0 6px #EF4444'
              : '0 0 4px rgba(34,211,238,0.45)'
            : 'none';
        }
      }

      // Render background Sector-09 containment sonar sweep canvas
      const cvs = radarCanvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const rect = cvs.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cssW = Math.max(320, Math.floor(rect.width || window.innerWidth));
        const cssH = Math.max(240, Math.floor(rect.height || window.innerHeight));
        const targetW = Math.floor(cssW * dpr);
        const targetH = Math.floor(cssH * dpr);
        if (cvs.width !== targetW || cvs.height !== targetH) {
          cvs.width = targetW;
          cvs.height = targetH;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const tSec = elapsed / 1000;
        const cx = cssW * 0.5;
        const cy = cssH * 0.5;
        const maxR = Math.max(120, Math.min(cssW, cssH) * 0.44);

        ctx.fillStyle = '#04070D';
        ctx.fillRect(0, 0, cssW, cssH);

        // Subtle blueprint grid
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.42)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        const step = 44;
        for (let gx = (cx % step) - step; gx < cssW; gx += step) {
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, cssH);
        }
        for (let gy = (cy % step) - step; gy < cssH; gy += step) {
          ctx.moveTo(0, gy);
          ctx.lineTo(cssW, gy);
        }
        ctx.stroke();

        // Radial cyan atmosphere
        const radBg = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR * 1.25);
        radBg.addColorStop(0, 'rgba(34, 211, 238, 0.14)');
        radBg.addColorStop(0.55, 'rgba(10, 15, 24, 0.45)');
        radBg.addColorStop(1, 'rgba(4, 7, 13, 0.96)');
        ctx.fillStyle = radBg;
        ctx.fillRect(0, 0, cssW, cssH);

        // Phase 1 expanding sonar lock waves (0.0s -> 1.1s + ongoing pulse)
        const expand1 = Math.min(1, elapsed / 900);
        const expand2 = Math.min(1, Math.max(0, (elapsed - 260) / 950));
        [expand1, expand2].forEach((p, idx) => {
          if (p <= 0) return;
          const r = Math.max(4, maxR * (0.12 + easeOutCubic(p) * 0.95));
          ctx.strokeStyle = `rgba(34, 211, 238, ${Math.max(0.08, (1 - p) * 0.65)})`;
          ctx.lineWidth = idx === 0 ? 2.2 : 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        });

        // Static concentric containment rings (1F / B1 / B2)
        const rings = [0.32, 0.62, 0.92];
        for (let i = 0; i < rings.length; i++) {
          const r = Math.max(6, maxR * rings[i]);
          ctx.save();
          if (i < 2) ctx.setLineDash([5, 6]);
          ctx.strokeStyle =
            elapsed >= 700
              ? 'rgba(34, 211, 238, 0.24)'
              : 'rgba(34, 211, 238, 0.12)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Crosshair axes + Radar Lock Reticle
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.18)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - maxR * 1.05, cy);
        ctx.lineTo(cx + maxR * 1.05, cy);
        ctx.moveTo(cx, cy - maxR * 1.05);
        ctx.lineTo(cx, cy + maxR * 1.05);
        ctx.stroke();

        // Rotating sonar sweep beam
        const sweepAng = -Math.PI * 0.5 + tSec * 2.1;
        const wedgeSpan = 0.58;
        for (let s = 0; s < 14; s++) {
          const a0 = sweepAng - (s / 14) * wedgeSpan;
          const a1 = sweepAng - ((s + 1) / 14) * wedgeSpan;
          ctx.fillStyle = `rgba(34, 211, 238, ${(1 - s / 14) * 0.16})`;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, maxR * 0.92, a1, a0);
          ctx.closePath();
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(
          cx + Math.cos(sweepAng) * maxR * 0.92,
          cy + Math.sin(sweepAng) * maxR * 0.92,
        );
        ctx.stroke();

        // Target lock brackets snapping onto Sector 09 center during Phase 1
        const lockProgress = easeOutCubic(Math.min(1, elapsed / 950));
        const bracketR = Math.max(24, (1 - lockProgress) * 140 + 38);
        const tickLen = 14;
        ctx.strokeStyle =
          elapsed >= 850 ? 'rgba(34, 211, 238, 0.92)' : 'rgba(245, 158, 11, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        // TL
        ctx.moveTo(cx - bracketR, cy - bracketR + tickLen);
        ctx.lineTo(cx - bracketR, cy - bracketR);
        ctx.lineTo(cx - bracketR + tickLen, cy - bracketR);
        // TR
        ctx.moveTo(cx + bracketR - tickLen, cy - bracketR);
        ctx.lineTo(cx + bracketR, cy - bracketR);
        ctx.lineTo(cx + bracketR, cy - bracketR + tickLen);
        // BL
        ctx.moveTo(cx - bracketR, cy + bracketR - tickLen);
        ctx.lineTo(cx - bracketR, cy + bracketR);
        ctx.lineTo(cx - bracketR + tickLen, cy + bracketR);
        // BR
        ctx.moveTo(cx + bracketR - tickLen, cy + bracketR);
        ctx.lineTo(cx + bracketR, cy + bracketR);
        ctx.lineTo(cx + bracketR, cy + bracketR - tickLen);
        ctx.stroke();
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="NECROGENESIS: ZERO HOUR Boot Sequence"
      data-testid="boot-intro-overlay"
      className="fixed inset-0 z-[100] bg-[#04070D] text-[#F8FAFC] flex flex-col justify-between overflow-hidden select-none touch-none"
      style={{
        fontFamily: FONT_BODY,
        opacity: 1,
        transition: 'opacity 90ms linear',
      }}>
      <style>{`
@keyframes ngBootEcgSweep {
  0% { stroke-dashoffset: 180; }
  100% { stroke-dashoffset: 0; }
}
`}</style>

      {/* Background Sector-09 Sonar Canvas */}
      <canvas
        ref={radarCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full block pointer-events-none"
      />

      {/* Subtle CRT Scanlines */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(0,0,0,0.7) 0px, rgba(0,0,0,0.7) 1px, transparent 1px, transparent 3px)',
        }}
      />

      {/* TOP TELEMETRY BAR: SECTOR 09 LOCK & LIVE ZERO-HOUR CLOCK INIT */}
      <header className="relative z-10 w-full shrink-0 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#1E293B] bg-[#0A0F18]/85">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              phase1RadarLocked
                ? 'bg-[#22D3EE] shadow-[0_0_8px_#22D3EE]'
                : 'bg-[#F59E0B] animate-pulse'
            }`}
          />
          <span
            className="text-[11px] sm:text-[12px] font-bold tracking-[0.14em] text-[#22D3EE] whitespace-normal break-words leading-tight"
            style={{fontFamily: FONT_TELEMETRY}}>
            SECTOR 09 — SUB-ZERO RESEARCH COMPLEX
          </span>
          {isSandboxReplay && (
            <span
              className="px-2 py-0.5 rounded border border-[#22D3EE]/60 bg-[#22D3EE]/10 text-[#22D3EE] text-[10px] font-bold tracking-wider"
              style={{fontFamily: FONT_TELEMETRY}}>
              DEV-00 REPLAY
            </span>
          )}
        </div>

        <div
          className="flex items-center gap-2.5 text-[11px] sm:text-[12px] font-bold tracking-wider"
          style={{fontFamily: FONT_TELEMETRY}}>
          <span className="text-[#94A3B8]">18:00:00 → 00:00:00</span>
          <span
            ref={clockTextRef}
            className={`px-2.5 py-0.5 rounded border ${
              clockLocked
                ? 'border-[#EF4444]/80 bg-[#EF4444]/15 text-[#EF4444]'
                : 'border-[#22D3EE]/70 bg-[#22D3EE]/10 text-[#22D3EE]'
            }`}>
            18:00:00
          </span>
        </div>
      </header>

      {/* CENTER STAGE: PHASE 1 RADAR LOCK -> PHASE 2 DUAL DOSSIERS -> PHASE 3 TITLE SLAM */}
      <main className="relative z-10 flex-1 min-h-0 w-full max-w-[1220px] mx-auto px-4 sm:px-8 py-2 flex flex-col items-center justify-center gap-3">
        {/* Phase 1 Center Lock Banner (fades softly once Phase 3 Title slams) */}
        <div
          className="flex flex-col items-center text-center transition-opacity duration-300"
          style={{
            opacity: phase3Visible ? 0 : 1,
            height: phase3Visible ? 0 : 'auto',
            overflow: 'hidden',
          }}>
          <div
            className="px-3 py-1 rounded border border-[#22D3EE]/70 bg-[#0A0F18]/90 text-[#22D3EE] text-[11px] sm:text-[12px] font-bold tracking-[0.18em]"
            style={{fontFamily: FONT_TELEMETRY}}>
            {phase1RadarLocked
              ? 'CONTAINMENT RADAR LOCKED • AEGIS SECTOR 09'
              : 'INITIALIZING SUB-ZERO CONTAINMENT RADAR...'}
          </div>
        </div>

        {/* Phase 2 & Phase 3 Grid: Left Marcus | Center Title Slam | Right Elena */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-3 lg:gap-5 items-center">
          {/* LEFT DOSSIER: MARCUS VANCE */}
          <section
            ref={leftDossierRef}
            aria-label="Scenario A Operative Marcus Vance"
            className="sm:col-span-4 rounded-lg border bg-[#0A0F18]/92 p-2 sm:p-3 lg:p-3.5 flex flex-col gap-1.5 sm:gap-2"
            style={{
              borderColor: 'rgba(34, 211, 238, 0.55)',
              boxShadow: '0 0 28px rgba(34, 211, 238, 0.14)',
              opacity: 0,
              transform: 'translateX(-44px)',
            }}>
            <div
              className="flex items-center justify-between gap-2 border-b border-[#1E293B] pb-1.5 text-[10px] sm:text-[11px] font-bold tracking-wider text-[#22D3EE]"
              style={{fontFamily: FONT_TELEMETRY}}>
              <span>SCENARIO A • 18:00:00 SOUTH GATE</span>
              <span className="w-2 h-2 rounded-full bg-[#22D3EE] animate-pulse shrink-0" />
            </div>

            <div className="relative rounded border border-[#1E293B] bg-[#04070D]/90 py-1 overflow-hidden">
              <BootOperativeSpriteCanvas
                operativeId="vance"
                rimColor="#22D3EE"
                assets={assets}
              />
            </div>

            <div className="flex flex-col gap-1">
              <h2
                className="text-[18px] sm:text-[22px] font-bold tracking-[0.06em] text-[#F8FAFC] leading-none"
                style={{fontFamily: FONT_DISPLAY}}>
                MARCUS VANCE
              </h2>
              <div
                className="text-[10.5px] sm:text-[11px] font-semibold text-[#22D3EE] tracking-wider"
                style={{fontFamily: FONT_TELEMETRY}}>
                RECON-01 • 9MM + TACTICAL KNIFE
              </div>
              <PulsingEcgSvg
                color="#22D3EE"
                phaseOffset={0}
                bpmText="68 BPM • FINE"
              />
            </div>
          </section>

          {/* CENTER STAGE: PHASE 3 OSWALD TITLE SLAM & SEGMENTED PRELOAD BAR */}
          <section
            aria-label="Necrogenesis Zero Hour Title Reveal"
            className="sm:col-span-4 flex flex-col items-center text-center gap-2 sm:gap-3 px-1">
            <div
              ref={titleSlamRef}
              className="flex flex-col items-center gap-2 transition-transform"
              style={{
                opacity: 0,
                transform: 'scale(1.14)',
              }}>
              <span
                className="px-3 py-1 rounded border border-[#EF4444] bg-[#EF4444]/15 text-[#EF4444] text-[10.5px] sm:text-[11.5px] font-bold tracking-[0.2em] shadow-[0_0_18px_rgba(239,68,68,0.28)]"
                style={{fontFamily: FONT_TELEMETRY}}>
                CONTAINMENT PROTOCOL ACTIVE
              </span>

              <h1
                className="font-bold tracking-[0.06em] text-[#F8FAFC] leading-[1.02] uppercase"
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 'clamp(28px, 3.3vw, 44px)',
                  textShadow:
                    '0 0 28px rgba(34, 211, 238, 0.3), 0 4px 18px rgba(0, 0, 0, 0.95)',
                }}>
                NECROGENESIS:
                <span className="block text-[#22D3EE] tracking-[0.16em] mt-1">
                  ZERO HOUR
                </span>
              </h1>
            </div>

            {/* Segmented Preload Telemetry Bar (0% -> 100%) */}
            <div className="w-full max-w-[340px] rounded border border-[#1E293B] bg-[#0A0F18]/92 px-3 py-2.5 flex flex-col gap-1.5">
              <div
                className="flex items-center justify-between gap-2 text-[10px] font-bold tracking-wider"
                style={{fontFamily: FONT_TELEMETRY}}>
                <span className="text-[#CBD5E1] whitespace-normal break-words leading-tight text-left">
                  LOADING 40-ROOM TOPOLOGY · AUDIO BANKS · ARCHIVE FILES
                </span>
                <span ref={loadPctRef} className="text-[#22D3EE] shrink-0">
                  0%
                </span>
              </div>

              <div className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[2px] w-full h-2.5">
                {Array.from({length: PRELOAD_SEGMENTS}, (_, idx) => (
                  <span
                    key={idx}
                    ref={(el) => {
                      segmentRefs.current[idx] = el;
                    }}
                    className="h-full rounded-[1px]"
                    style={{
                      backgroundColor: '#1E293B',
                      boxShadow: 'none',
                    }}
                  />
                ))}
              </div>

              <div
                className="flex items-center justify-between text-[9.5px] text-[#94A3B8]"
                style={{fontFamily: FONT_TELEMETRY}}>
                <span>THE CRADLE • 1F · B1 · B2</span>
                <span className={audioUnlockedUi ? 'text-[#22D3EE]' : 'text-[#94A3B8]'}>
                  {audioUnlockedUi ? 'AUDIO READY' : 'STANDBY'}
                </span>
              </div>
            </div>
          </section>

          {/* RIGHT DOSSIER: DR. ELENA ROSTOVA */}
          <section
            ref={rightDossierRef}
            aria-label="Scenario B Operative Dr. Elena Rostova"
            className="sm:col-span-4 rounded-lg border bg-[#0A0F18]/92 p-2 sm:p-3 lg:p-3.5 flex flex-col gap-1.5 sm:gap-2"
            style={{
              borderColor: 'rgba(245, 158, 11, 0.55)',
              boxShadow: '0 0 28px rgba(245, 158, 11, 0.14)',
              opacity: 0,
              transform: 'translateX(44px)',
            }}>
            <div
              className="flex items-center justify-between gap-2 border-b border-[#1E293B] pb-1.5 text-[10px] sm:text-[11px] font-bold tracking-wider text-[#F59E0B]"
              style={{fontFamily: FONT_TELEMETRY}}>
              <span>SCENARIO B • 18:15:00 WEST GREENHOUSE</span>
              <span className="w-2 h-2 rounded-full bg-[#F59E0B] animate-pulse shrink-0" />
            </div>

            <div className="relative rounded border border-[#1E293B] bg-[#04070D]/90 py-1 overflow-hidden">
              <BootOperativeSpriteCanvas
                operativeId="elena"
                rimColor="#F59E0B"
                assets={assets}
              />
            </div>

            <div className="flex flex-col gap-1">
              <h2
                className="text-[18px] sm:text-[22px] font-bold tracking-[0.06em] text-[#F8FAFC] leading-none"
                style={{fontFamily: FONT_DISPLAY}}>
                DR. ELENA ROSTOVA
              </h2>
              <div
                className="text-[10.5px] sm:text-[11px] font-semibold text-[#F59E0B] tracking-wider"
                style={{fontFamily: FONT_TELEMETRY}}>
                BIO-SCI-04 • .38 REVOLVER + STUN BATON
              </div>
              <PulsingEcgSvg
                color="#F59E0B"
                phaseOffset={0.55}
                bpmText="84 BPM • ALERT"
              />
            </div>
          </section>
        </div>
      </main>

      {/* BOTTOM BAR: SKIP HINT (ONLY AFTER 1.5s) + ATTRIBUTION WATERMARK */}
      <footer className="relative z-10 w-full shrink-0 px-4 sm:px-8 py-3 border-t border-[#1E293B] bg-[#0A0F18]/85 flex items-center justify-between gap-4">
        <div
          className="text-[11px] sm:text-[12px] font-semibold tracking-[0.14em] text-[#94A3B8] transition-opacity duration-300"
          style={{
            fontFamily: FONT_TELEMETRY,
            opacity: skipHintVisible ? 1 : 0,
          }}>
          {skipHintVisible ? '[CLICK OR PRESS ANY KEY TO SKIP]' : '\u00A0'}
        </div>

        <div
          className="text-[11px] sm:text-[12px] font-medium tracking-wider text-[#94A3B8] text-right"
          style={{fontFamily: FONT_TELEMETRY}}>
          @2026. Developed by MrLuke1618
        </div>
      </footer>
    </div>
  );
};
