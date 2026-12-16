import React, {useEffect, useRef} from 'react';
import {DESIGN_TOKENS} from '../theme';
import {useLocalization} from './localizationDirector';

interface TitleSonarCanvasProps {
  active: boolean;
  compact?: boolean;
  ambient?: boolean;
  className?: string;
}

interface CryoMistParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

interface AnomalyBlip {
  id: string;
  angle: number;
  distRatio: number;
  kind: 'AMBER' | 'CRIMSON';
  code: string;
  pingStrength: number;
}

// Normalized island bathymetry contour rings around Aegis Island Sector 09
const OUTER_ISLAND_CONTOUR: [number, number][] = [
  [-0.78, -0.34],
  [-0.56, -0.66],
  [-0.14, -0.76],
  [0.34, -0.7],
  [0.72, -0.44],
  [0.84, -0.05],
  [0.74, 0.42],
  [0.4, 0.72],
  [-0.08, 0.78],
  [-0.54, 0.64],
  [-0.8, 0.28],
  [-0.86, -0.08],
];

const INNER_SHELF_CONTOUR: [number, number][] = [
  [-0.5, -0.24],
  [-0.32, -0.46],
  [0.06, -0.52],
  [0.42, -0.38],
  [0.54, 0.04],
  [0.42, 0.42],
  [0.02, 0.52],
  [-0.36, 0.4],
  [-0.54, 0.08],
];

/**
 * Live procedural sub-zero sonar & containment schematic for the Stage A Main Menu.
 * Strictly spoiler-free (zero operative portraits or character silhouettes) and
 * cleanly cancels its requestAnimationFrame loop on unmount or Stage B transition.
 */
export const TitleSonarCanvas: React.FC<TitleSonarCanvasProps> = ({
  active,
  compact = false,
  ambient = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const {locale, t} = useLocalization();
  const sonarHeader = t('menu.sonarHeader');
  const sonarLevels = t('menu.sonarLevels');
  const sonarPinBreach = t('menu.sonarPinBreach');
  const sonarPinSealed = t('menu.sonarPinSealed');
  const sonarWaveLabel = t('menu.sonarWaveLabel');
  const sonarWaveStatus = t('menu.sonarWaveStatus');

  useEffect(() => {
    if (!active) return;

    let raf = 0;
    let lastTime = performance.now();
    let sweepAngle = -Math.PI * 0.65;

    const mist: CryoMistParticle[] = Array.from({length: 36}, (_, idx) => ({
      x: ((idx * 97) % 1000) / 1000,
      y: ((idx * 173) % 1000) / 1000,
      vx: 0.008 + (idx % 5) * 0.0035,
      vy: 0.004 + (idx % 4) * 0.0025,
      r: 1.2 + (idx % 4) * 0.7,
      alpha: 0.14 + (idx % 5) * 0.06,
      phase: idx * 0.7,
    }));

    // Subtle containment anomalies (strictly spoiler-free)
    const blips: AnomalyBlip[] = [
      {
        id: 'f1_breach',
        angle: -1.12,
        distRatio: 0.78,
        kind: 'AMBER',
        code: sonarPinBreach,
        pingStrength: 0.55,
      },
      {
        id: 'b1_sealed',
        angle: 2.38,
        distRatio: 0.54,
        kind: 'CRIMSON',
        code: sonarPinSealed,
        pingStrength: 0.65,
      },
      {
        id: 'echo_1',
        angle: 0.58,
        distRatio: 0.3,
        kind: 'CRIMSON',
        code: '',
        pingStrength: 0.35,
      },
      {
        id: 'echo_2',
        angle: -2.55,
        distRatio: 0.42,
        kind: 'AMBER',
        code: '',
        pingStrength: 0.25,
      },
    ];

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const rect = cvs.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cssW = Math.max(280, Math.floor(rect.width || 600));
        const cssH = Math.max(140, Math.floor(rect.height || 440));
        const targetW = Math.floor(cssW * dpr);
        const targetH = Math.floor(cssH * dpr);

        if (cvs.width !== targetW || cvs.height !== targetH) {
          cvs.width = targetW;
          cvs.height = targetH;
        }

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const tSec = now / 1000;
        const scopeH = ambient ? 0 : compact ? 42 : 64;
        const radarAreaH = Math.max(80, cssH - scopeH);
        const cx = ambient ? cssW * 0.56 : cssW * 0.52;
        const cy = ambient ? radarAreaH * 0.5 : radarAreaH * 0.51;
        const maxR = Math.max(
          44,
          Math.min(cssW * (ambient ? 0.41 : 0.39), radarAreaH * 0.42),
        );

        // 1. Deep Neutral Dark Slate background (transparent in borderless ambient mode)
        if (ambient) {
          ctx.clearRect(0, 0, cssW, cssH);
        } else {
          ctx.fillStyle = DESIGN_TOKENS.colors.canvas;
          ctx.fillRect(0, 0, cssW, cssH);
        }

        const bgRad = ctx.createRadialGradient(
          cx,
          cy,
          0,
          cx,
          cy,
          Math.max(10, maxR * (ambient ? 1.3 : 1.45)),
        );
        if (ambient) {
          bgRad.addColorStop(0, 'rgba(34, 211, 238, 0.08)');
          bgRad.addColorStop(1, 'rgba(34, 211, 238, 0)');
        } else {
          bgRad.addColorStop(0, 'rgba(34, 211, 238, 0.09)');
          bgRad.addColorStop(0.55, 'rgba(12, 18, 28, 0.45)');
          bgRad.addColorStop(1, 'rgba(6, 9, 15, 0.95)');
        }
        ctx.fillStyle = bgRad;
        ctx.fillRect(0, 0, cssW, radarAreaH);

        // 2. Fine containment blueprint grid (radially clipped in ambient mode)
        const gridStep = compact ? 26 : 34;
        ctx.save();
        if (ambient) {
          ctx.beginPath();
          ctx.arc(cx, cy, maxR * 1.12, 0, Math.PI * 2);
          ctx.clip();
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
        } else {
          ctx.strokeStyle = 'rgba(30, 41, 59, 0.55)';
        }
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let gx = (cx % gridStep) - gridStep; gx < cssW; gx += gridStep) {
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, radarAreaH);
        }
        for (let gy = (cy % gridStep) - gridStep; gy < radarAreaH; gy += gridStep) {
          ctx.moveTo(0, gy);
          ctx.lineTo(cssW, gy);
        }
        ctx.stroke();
        ctx.restore();

        // Crosshair axes
        ctx.strokeStyle = ambient
          ? 'rgba(34, 211, 238, 0.16)'
          : 'rgba(34, 211, 238, 0.14)';
        ctx.beginPath();
        ctx.moveTo(cx - maxR * 1.12, cy);
        ctx.lineTo(cx + maxR * 1.12, cy);
        ctx.moveTo(cx, cy - maxR * 1.12);
        ctx.lineTo(cx, cy + maxR * 1.12);
        ctx.stroke();

        // 3. Wireframe Sub-Zero Island Bathymetry Contours
        const drawContour = (
          pts: [number, number][],
          scale: number,
          stroke: string,
          fill?: string,
        ) => {
          ctx.beginPath();
          for (let i = 0; i < pts.length; i++) {
            const px = cx + pts[i][0] * maxR * scale;
            const py = cy + pts[i][1] * maxR * scale;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          if (fill) {
            ctx.fillStyle = fill;
            ctx.fill();
          }
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 1;
          ctx.stroke();
        };

        drawContour(
          OUTER_ISLAND_CONTOUR,
          1.06,
          'rgba(148, 163, 184, 0.14)',
        );
        drawContour(
          OUTER_ISLAND_CONTOUR,
          0.92,
          'rgba(34, 211, 238, 0.2)',
          ambient ? undefined : 'rgba(12, 18, 28, 0.42)',
        );
        drawContour(
          INNER_SHELF_CONTOUR,
          0.86,
          'rgba(34, 211, 238, 0.28)',
          'rgba(34, 211, 238, 0.03)',
        );

        // Central Sector 09 Octagonal Containment Hub Schematic
        const hubR = Math.max(8, maxR * 0.14);
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + Math.PI / 8;
          const hx = cx + Math.cos(a) * hubR;
          const hy = cy + Math.sin(a) * hubR;
          if (i === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.fillStyle = 'rgba(34, 211, 238, 0.08)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.65)';
        ctx.lineWidth = 1.25;
        ctx.stroke();

        // 4. Pulsing Depth-Level Telemetry Rings (1F / B1 / B2)
        const pulseWave = (tSec * 0.42) % 1;
        const depthLevels = [
          {ratio: 0.34, label: 'B2 // -120M', short: 'B2'},
          {ratio: 0.64, label: 'B1 // -45M', short: 'B1'},
          {ratio: 0.94, label: '1F // +0M', short: '1F'},
        ];

        for (let i = 0; i < depthLevels.length; i++) {
          const dl = depthLevels[i];
          const rr = Math.max(4, maxR * dl.ratio);
          const ringPulse =
            Math.max(0, 1 - Math.abs(pulseWave - dl.ratio) * 3.8) * 0.35;

          ctx.save();
          ctx.setLineDash(i === 2 ? [] : [4, 5]);
          ctx.strokeStyle = `rgba(34, 211, 238, ${0.22 + ringPulse})`;
          ctx.lineWidth = i === 2 ? 1.2 : 1;
          ctx.beginPath();
          ctx.arc(cx, cy, rr, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          if (!ambient && (!compact || i !== 1)) {
            ctx.fillStyle =
              ringPulse > 0.1
                ? 'rgba(34, 211, 238, 0.92)'
                : 'rgba(148, 163, 184, 0.78)';
            ctx.font = `600 ${compact ? 10 : 11}px 'JetBrains Mono', monospace`;
            ctx.textAlign = 'left';
            ctx.fillText(
              compact ? dl.short : dl.label,
              cx + 6,
              cy - rr + (compact ? 11 : 13),
            );
          }
        }

        // Expanding sonar pulse ring
        const expandR = Math.max(2, maxR * pulseWave);
        ctx.strokeStyle = `rgba(34, 211, 238, ${Math.max(0, (1 - pulseWave) * 0.36)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, expandR, 0, Math.PI * 2);
        ctx.stroke();

        // 5. Rotating Clinical Cyan (#22D3EE) Radar Sweep Beam
        sweepAngle = (sweepAngle + dt * 0.72) % (Math.PI * 2);
        const wedgeSpan = 0.62;
        const steps = 16;
        for (let s = 0; s < steps; s++) {
          const a0 = sweepAngle - (s / steps) * wedgeSpan;
          const a1 = sweepAngle - ((s + 1) / steps) * wedgeSpan;
          const alpha = (1 - s / steps) * 0.18;
          ctx.fillStyle = `rgba(34, 211, 238, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, maxR * 0.97, a1, a0);
          ctx.closePath();
          ctx.fill();
        }

        // Crisp leading sweep vector
        const beamGrad = ctx.createLinearGradient(
          cx,
          cy,
          cx + Math.cos(sweepAngle) * maxR,
          cy + Math.sin(sweepAngle) * maxR,
        );
        beamGrad.addColorStop(0, 'rgba(34, 211, 238, 0.2)');
        beamGrad.addColorStop(1, 'rgba(34, 211, 238, 0.95)');
        ctx.strokeStyle = beamGrad;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(
          cx + Math.cos(sweepAngle) * maxR * 0.97,
          cy + Math.sin(sweepAngle) * maxR * 0.97,
        );
        ctx.stroke();

        // 6. Subtle Amber & Crimson Containment Anomaly Blips
        for (let i = 0; i < blips.length; i++) {
          const b = blips[i];
          const angDelta = Math.abs(
            Math.atan2(
              Math.sin(sweepAngle - b.angle),
              Math.cos(sweepAngle - b.angle),
            ),
          );
          if (angDelta < 0.09) {
            b.pingStrength = 1.0;
          } else {
            b.pingStrength = Math.max(0.16, b.pingStrength - dt * 0.24);
          }

          const bx = cx + Math.cos(b.angle) * (maxR * b.distRatio);
          const by = cy + Math.sin(b.angle) * (maxR * b.distRatio);
          const rgb =
            b.kind === 'CRIMSON' ? '239, 68, 68' : '245, 158, 11';

          if (b.pingStrength > 0.22) {
            const pingR = Math.max(2, (1.15 - b.pingStrength) * 18 + 3);
            ctx.strokeStyle = `rgba(${rgb}, ${Math.max(0, b.pingStrength * 0.65)})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(bx, by, pingR, 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.fillStyle = `rgba(${rgb}, ${b.pingStrength})`;
          ctx.beginPath();
          ctx.arc(bx, by, Math.max(2, 3.2 * b.pingStrength + 1.2), 0, Math.PI * 2);
          ctx.fill();

          if (!ambient && !compact && b.code && b.pingStrength > 0.28) {
            ctx.fillStyle = `rgba(${rgb}, ${Math.min(1, b.pingStrength + 0.18)})`;
            ctx.font = `600 11px ${DESIGN_TOKENS.fonts.telemetry}`;
            ctx.textAlign = 'left';
            ctx.fillText(b.code, bx + 8, by + 4);
          }
        }

        // 7. Drifting Sub-Zero Cryo-Mist Particles
        for (let i = 0; i < mist.length; i++) {
          const p = mist[i];
          p.x = (p.x + p.vx * dt + 1) % 1;
          p.y = (p.y + p.vy * dt + 1) % 1;
          const px = p.x * cssW + Math.sin(tSec * 0.8 + p.phase) * 6;
          const py = p.y * radarAreaH;
          ctx.fillStyle =
            i % 3 === 0
              ? `rgba(34, 211, 238, ${p.alpha})`
              : `rgba(203, 213, 225, ${p.alpha * 0.75})`;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(0.6, p.r), 0, Math.PI * 2);
          ctx.fill();
        }

        // 8. Bottom 94.8 MHz Offshore Carrier Waveform Oscilloscope Trace (omitted in borderless ambient mode)
        if (!ambient) {
          const scopeY = radarAreaH;
          ctx.fillStyle = 'rgba(12, 18, 28, 0.92)';
          ctx.fillRect(0, scopeY, cssW, scopeH);

          ctx.strokeStyle = DESIGN_TOKENS.colors.border;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, scopeY + 0.5);
          ctx.lineTo(cssW, scopeY + 0.5);
          ctx.stroke();

          const waveLeft = compact ? 12 : 16;
          const waveRight = cssW - (compact ? 12 : 16);
          const waveMidY = scopeY + scopeH * (compact ? 0.62 : 0.64);
          const waveAmp = compact ? 8 : 13;

          // Baseline trace
          ctx.strokeStyle = 'rgba(30, 41, 59, 0.85)';
          ctx.beginPath();
          ctx.moveTo(waveLeft, waveMidY);
          ctx.lineTo(waveRight, waveMidY);
          ctx.stroke();

          // Live modulated 94.8 MHz carrier wave
          ctx.strokeStyle = DESIGN_TOKENS.colors.cyan;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          const span = Math.max(10, waveRight - waveLeft);
          for (let x = 0; x <= span; x += 3) {
            const u = x / span;
            const env = Math.sin(u * Math.PI);
            const carrier =
              Math.sin(u * 34 - tSec * 7.2) * 0.55 +
              Math.sin(u * 13 + tSec * 3.8) * 0.3 +
              Math.cos(u * 61 - tSec * 11.4) * 0.15;
            const burst =
              Math.exp(-Math.pow((u - ((tSec * 0.22) % 1)) * 12, 2)) * 0.85;
            const yy =
              waveMidY + carrier * waveAmp * (0.28 + env * 0.72 + burst);
            if (x === 0) ctx.moveTo(waveLeft + x, yy);
            else ctx.lineTo(waveLeft + x, yy);
          }
          ctx.stroke();

          // Oscilloscope telemetry labels
          ctx.font = `600 ${compact ? 11 : 11.5}px ${DESIGN_TOKENS.fonts.telemetry}`;
          ctx.textAlign = 'left';
          ctx.fillStyle = DESIGN_TOKENS.colors.textMuted;
          ctx.fillText(sonarWaveLabel, waveLeft, scopeY + (compact ? 15 : 19));

          ctx.textAlign = 'right';
          ctx.fillStyle = DESIGN_TOKENS.colors.amber;
          ctx.fillText(
            sonarWaveStatus,
            waveRight,
            scopeY + (compact ? 15 : 19),
          );
        }
      }

      raf = requestAnimationFrame(renderFrame);
    };

    raf = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(raf);
  }, [
    active,
    ambient,
    compact,
    locale,
    sonarPinBreach,
    sonarPinSealed,
    sonarWaveLabel,
    sonarWaveStatus,
  ]);

  if (ambient) {
    return (
      <div className={`relative w-full h-full overflow-hidden ${className}`}>
        <canvas
          ref={canvasRef}
          aria-label={`${sonarHeader} ${sonarLevels}`}
          className="w-full h-full block"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full rounded overflow-hidden bg-[#06090F] border border-[#1E293B] shadow-[0_0_40px_rgba(0,0,0,0.65)] ${className}`}>
      {/* Top schematic header */}
      <div className="absolute top-0 inset-x-0 z-10 px-3.5 py-2 flex items-center justify-between pointer-events-none border-b border-[#1E293B]/80 bg-[#0C121C]/80">
        <span
          className="text-[11px] font-semibold tracking-[0.12em] text-[#94A3B8]"
          style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
          {sonarHeader}
        </span>
        <span
          className="text-[11px] font-semibold tracking-[0.12em] text-[#22D3EE] flex items-center gap-1.5"
          style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE] animate-pulse" />
          <span>{sonarLevels}</span>
        </span>
      </div>

      <canvas
        ref={canvasRef}
        aria-label={`${sonarHeader} ${sonarLevels}`}
        className="w-full h-full block"
      />

      {/* Crisp corner registration ticks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#22D3EE]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#22D3EE]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#22D3EE]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#22D3EE]"
      />
    </div>
  );
};
