import {
  Activity,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Cpu,
  Gamepad,
  Globe,
  Monitor,
  Radio,
  RotateCw,
  Settings,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { TacticalModalShell } from '../components/TacticalModalShell';
import { InputModePreference, useInputMode } from '../hooks/useInputMode';
import { DESIGN_TOKENS } from '../theme';
import { gameAudio } from '../utils/helper';
import {
  AudioMixerSettings,
  loadNecrogenesisMeta,
  saveNecrogenesisMeta,
} from './achievementDirector';
import {
  GRAPHICS_QUALITY_PRESET_ORDER,
  GRAPHICS_QUALITY_PROFILES,
  type GpuDiagnostics,
  GraphicsPresetProfile,
  GraphicsQualityPreset,
  GraphicsSettings,
  applyGraphicsPreset,
  createDefaultGraphicsSettings,
  detectRecommendedGraphicsPreset,
  getActiveGraphicsSettings,
  getCachedGpuDiagnostics,
  probeGpuAndWebGpuCapabilities,
  setActiveGraphicsSettings,
} from './graphicsSettings';
import { foleyEngine } from './foleyEngine';
import { useLocalization } from './localizationDirector';
import { PersistentMasteryState } from './masterySystem';
import { musicDirector } from './musicDirector';
import { OutfitId, VisualFilterSetting } from './types';
import { voiceDirector } from './voiceDirector';

const FONT_DISPLAY = DESIGN_TOKENS.fonts.display;
const FONT_BODY = DESIGN_TOKENS.fonts.body;
const FONT_TELEMETRY = DESIGN_TOKENS.fonts.telemetry;
const C = DESIGN_TOKENS.colors;

export function applyAudioSettingsToEngines(s: AudioMixerSettings): void {
  const master = s.masterMuted ? 0 : s.masterVolume / 100;
  const bgm = s.bgmMuted ? 0 : s.bgmVolume / 100;
  const sfx = s.sfxMuted ? 0 : s.sfxVolume / 100;
  const vox = s.voiceMuted ? 0 : s.voiceVolume / 100;

  gameAudio.setMasterVolume(s.masterVolume / 100);
  gameAudio.setMasterMuted(s.masterMuted);
  gameAudio.setBgmMuted(s.bgmMuted);
  gameAudio.setMuted(s.sfxMuted);
  gameAudio.setSfxMixerScale(s.sfxVolume / 100);

  musicDirector.setMixerVolume(bgm);
  foleyEngine.setMixerVolume(sfx);
  voiceDirector.setMasterVolume(master);
  voiceDirector.setVolume(vox);
  voiceDirector.setEnabled(!s.voiceMuted && !s.masterMuted && s.voiceVolume > 0);
}

// =============================================================================
// CUSTOM SVG CLUSTER ICONS
// =============================================================================
const ClusterIconSvg: React.FC<{
  cluster: 'MOVEMENT' | 'COMBAT' | 'TACTICAL' | 'RIG';
  color: string;
}> = ({ cluster, color }) => {
  if (cluster === 'MOVEMENT') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3L15.5 7H8.5L12 3ZM12 21L8.5 17H15.5L12 21ZM3 12L7 8.5V15.5L3 12ZM21 12L17 15.5V8.5L21 12Z"
          fill={color}
        />
        <circle cx="12" cy="12" r="2.2" stroke={color} strokeWidth="1.6" />
      </svg>
    );
  }
  if (cluster === 'COMBAT') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="7" stroke={color} strokeWidth="1.7" />
        <circle cx="12" cy="12" r="2" fill={color} />
        <path
          d="M12 2V6M12 18V22M2 12H6M18 12H22"
          stroke={color}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (cluster === 'TACTICAL') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M13 2L5 14H12L11 22L19 10H12L13 2Z"
          stroke={color}
          strokeWidth="1.7"
          fill={`${color}22`}
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="4"
        y="5"
        width="16"
        height="14"
        rx="2"
        stroke={color}
        strokeWidth="1.7"
      />
      <path
        d="M8 9H16M8 13H13M8 16H11"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
};

// =============================================================================
// SLIDE 1 LIVE PREVIEW: DUAL-CHANNEL 94.8 MHZ OSCILLOSCOPE + -6 DB DUCKING METER
// =============================================================================
const AudioDualChannelPreviewCanvas: React.FC<{
  active: boolean;
  settings: AudioMixerSettings;
  pulseBoostRef: React.MutableRefObject<number>;
  duckEnvelopeRef: React.MutableRefObject<number>;
}> = ({ active, settings, pulseBoostRef, duckEnvelopeRef }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settingsRef = useRef<AudioMixerSettings>(settings);
  settingsRef.current = settings;

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let lastMs = performance.now();
    const freqBuf = new Uint8Array(new ArrayBuffer(128));
    const timeBuf = new Uint8Array(new ArrayBuffer(128));

    const render = (nowMs: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
      lastMs = nowMs;

      if (pulseBoostRef.current > 0) {
        pulseBoostRef.current = Math.max(0, pulseBoostRef.current - dt * 1.25);
      }
      if (duckEnvelopeRef.current > 0) {
        duckEnvelopeRef.current = Math.max(0, duckEnvelopeRef.current - dt * 0.34);
      }

      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const rect = cvs.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cssW = Math.max(260, Math.floor(rect.width || 480));
        const cssH = Math.max(200, Math.floor(rect.height || 340));
        const targetW = Math.floor(cssW * dpr);
        const targetH = Math.floor(cssH * dpr);
        if (cvs.width !== targetW || cvs.height !== targetH) {
          cvs.width = targetW;
          cvs.height = targetH;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const st = settingsRef.current;
        const t = nowMs / 1000;
        const masterScale = st.masterMuted ? 0 : st.masterVolume / 100;
        const bgmScale = st.bgmMuted ? 0 : (st.bgmVolume / 100) * masterScale;
        const sfxScale = st.sfxMuted ? 0 : (st.sfxVolume / 100) * masterScale;
        const voxScale = st.voiceMuted ? 0 : (st.voiceVolume / 100) * masterScale;
        const boost = pulseBoostRef.current;
        const voiceSpeakingNow = voiceDirector.isPriorityOrTapeSpeaking();
        const duckTarget = voiceSpeakingNow
          ? 1
          : Math.min(1, duckEnvelopeRef.current * 1.35);
        const bgmDuckedScale = bgmScale * (1 - 0.5 * duckTarget);
        const duckDbVal = (-6.0 * duckTarget).toFixed(1);

        ctx.fillStyle = C.canvas;
        ctx.fillRect(0, 0, cssW, cssH);

        // Background telemetry grid
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let gx = 32; gx < cssW; gx += 36) {
          ctx.moveTo(gx, 26);
          ctx.lineTo(gx, cssH - 22);
        }
        for (let gy = 48; gy < cssH - 22; gy += 34) {
          ctx.moveTo(10, gy);
          ctx.lineTo(cssW - 10, gy);
        }
        ctx.stroke();

        // Top Header Strip
        ctx.fillStyle = '#0C121C';
        ctx.fillRect(0, 0, cssW, 26);
        ctx.strokeStyle = C.border;
        ctx.beginPath();
        ctx.moveTo(0, 26.5);
        ctx.lineTo(cssW, 26.5);
        ctx.stroke();

        ctx.font = `600 11px ${FONT_TELEMETRY}`;
        ctx.textAlign = 'left';
        ctx.fillStyle = C.cyan;
        ctx.fillText('94.8 MHz • DUAL-CHANNEL OSCILLOSCOPE', 12, 17);

        ctx.textAlign = 'right';
        ctx.fillStyle = st.masterMuted
          ? C.crimson
          : duckTarget > 0.15
            ? C.amber
            : boost > 0.2
              ? C.amber
              : C.textSecondary;
        ctx.fillText(
          st.masterMuted
            ? 'MASTER MUTED'
            : duckTarget > 0.15
              ? `VOX DUCK ${duckDbVal} dB`
              : boost > 0.2
                ? 'CARRIER PING ACTIVE'
                : 'CARRIER LOCK • READY',
          cssW - 12,
          17,
        );

        const hasRealFreq = gameAudio.getAnalyserFrequencyData(freqBuf);
        const hasRealWave = gameAudio.getAnalyserTimeDomainData(timeBuf);

        // Dual Oscilloscope Lanes (CH-A BGM + CH-B SFX/VOX)
        const scopeTop = 34;
        const scopeH = Math.max(104, cssH - 126);
        const chAY = scopeTop + scopeH * 0.28;
        const chBY = scopeTop + scopeH * 0.72;
        const laneAmp = Math.max(14, scopeH * 0.2);

        // Center zero-crossings
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
        ctx.beginPath();
        ctx.moveTo(12, chAY);
        ctx.lineTo(cssW - 12, chAY);
        ctx.moveTo(12, chBY);
        ctx.lineTo(cssW - 12, chBY);
        ctx.stroke();

        ctx.font = `600 10px ${FONT_TELEMETRY}`;
        ctx.textAlign = 'left';
        ctx.fillStyle = st.bgmMuted || st.masterMuted ? C.crimson : C.cyan;
        ctx.fillText(
          `CH-A • BGM SCORE (${Math.round(bgmDuckedScale * 100)}%)`,
          14,
          chAY - laneAmp - 4,
        );

        ctx.fillStyle =
          st.sfxMuted && st.voiceMuted ? C.crimson : C.amber;
        ctx.fillText(
          `CH-B • SFX + VOX (${Math.round(Math.max(sfxScale, voxScale) * 100)}%)`,
          14,
          chBY - laneAmp - 4,
        );

        // CH-A Waveform (Clinical Cyan)
        ctx.strokeStyle = st.bgmMuted || st.masterMuted ? C.crimson : C.cyan;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        for (let x = 12; x <= cssW - 12; x += 3) {
          const u = (x - 12) / Math.max(12, cssW - 24);
          let realS = 0;
          if (hasRealWave) {
            const idx = Math.min(timeBuf.length - 1, Math.floor(u * (timeBuf.length - 1)));
            realS = (timeBuf[idx] - 128) / 128;
          }
          const synthA =
            (Math.sin(u * 18 - t * 4.5) * 0.55 +
              Math.sin(u * 37 + t * 7.2) * 0.3 +
              Math.cos(u * 9 - t * 2.1) * 0.15) *
            Math.sin(u * Math.PI);
          const ampA = st.masterMuted || st.bgmMuted
            ? 0
            : (Math.abs(realS) > 0.02 ? realS * 0.45 + synthA * 0.55 : synthA) *
            Math.max(0.06, bgmDuckedScale);
          const py = chAY + ampA * laneAmp;
          if (x === 12) ctx.moveTo(x, py);
          else ctx.lineTo(x, py);
        }
        ctx.stroke();

        // CH-B Waveform (Hazard Amber — reacts sharply to SFX/VOX sliders, ping & ducking!)
        ctx.strokeStyle =
          st.masterMuted || (st.sfxMuted && st.voiceMuted) ? C.crimson : C.amber;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        const chBDrive = Math.max(
          sfxScale * 0.48,
          voxScale * (0.35 + duckTarget * 0.72),
          boost * 0.85,
        );
        for (let x = 12; x <= cssW - 12; x += 3) {
          const u = (x - 12) / Math.max(12, cssW - 24);
          let realS = 0;
          if (hasRealWave) {
            const idx = Math.min(timeBuf.length - 1, Math.floor(u * (timeBuf.length - 1)));
            realS = (timeBuf[idx] - 128) / 128;
          }
          const speechMod =
            duckTarget > 0.1
              ? 0.55 + 0.45 * Math.abs(Math.sin(t * 14 + u * 9))
              : 0.55;
          const synthB =
            (Math.sin(u * 42 - t * 12.0) * 0.48 +
              Math.cos(u * 71 + t * 17.5) * 0.32 +
              Math.sin(u * 17 - t * 6.0) * 0.2) *
            speechMod *
            Math.sin(u * Math.PI);
          const ampB =
            st.masterMuted || (st.sfxMuted && st.voiceMuted)
              ? 0
              : (Math.abs(realS) > 0.02 ? realS * 0.6 + synthB * 0.4 : synthB) *
              Math.max(0.05, chBDrive);
          const py = chBY + ampB * laneAmp;
          if (x === 12) ctx.moveTo(x, py);
          else ctx.lineTo(x, py);
        }
        ctx.stroke();

        // Frequency Bar Visualizer + -6 dB Ducking Envelope Meter
        const vizTop = scopeTop + scopeH + 6;
        const vizH = Math.max(54, cssH - vizTop - 8);
        const barAreaW = cssW - 156;
        const barCount = 26;
        const slotW = barAreaW / barCount;
        const barW = Math.max(3, slotW - 3);

        ctx.fillStyle = '#0C121C';
        ctx.fillRect(10, vizTop, barAreaW + 6, vizH);
        ctx.strokeStyle = C.border;
        ctx.strokeRect(10.5, vizTop + 0.5, barAreaW + 5, vizH - 1);

        const avgActivity = Math.max(bgmDuckedScale, sfxScale, voxScale);
        for (let i = 0; i < barCount; i++) {
          const u = i / (barCount - 1);
          let realE = 0;
          if (hasRealFreq) {
            const bin = Math.min(freqBuf.length - 1, i * 2 + 1);
            realE = freqBuf[bin] / 255;
          }
          const synthE =
            avgActivity *
            (0.16 +
              0.28 *
              Math.abs(
                Math.sin(t * 5.2 + i * 0.52) * Math.cos(t * 2.8 - i * 0.25),
              ));
          const pingRipple =
            boost * Math.exp(-Math.pow((u - (1 - boost) * 0.85) * 4.5, 2)) * 0.8;
          const voxPeak =
            duckTarget *
            voxScale *
            Math.exp(-Math.pow((u - 0.45) * 2.8, 2)) *
            (0.35 + 0.35 * Math.abs(Math.sin(t * 11 + i)));
          const level = st.masterMuted
            ? 0
            : Math.min(1, Math.max(realE, synthE + pingRipple + voxPeak));
          const bh = Math.max(2, level * (vizH - 12));
          const bx = 14 + i * slotW;
          const by = vizTop + vizH - 5 - bh;

          ctx.fillStyle =
            st.masterMuted
              ? 'rgba(239, 68, 68, 0.35)'
              : (duckTarget > 0.25 || boost > 0.3) && level > 0.52
                ? 'rgba(245, 158, 11, 0.85)'
                : `rgba(34, 211, 238, ${0.28 + level * 0.6})`;
          ctx.fillRect(bx, by, barW, bh);
        }

        // Right Side: -6 dB Ducking Envelope Card
        const meterX = barAreaW + 24;
        const meterW = Math.max(96, cssW - meterX - 10);
        ctx.fillStyle = '#0C121C';
        ctx.fillRect(meterX, vizTop, meterW, vizH);
        ctx.strokeStyle = duckTarget > 0.15 ? C.amber : C.border;
        ctx.strokeRect(meterX + 0.5, vizTop + 0.5, meterW - 1, vizH - 1);

        ctx.font = `600 9.5px ${FONT_TELEMETRY}`;
        ctx.textAlign = 'left';
        ctx.fillStyle = C.textMuted;
        ctx.fillText('DUCK ENVELOPE', meterX + 8, vizTop + 14);

        ctx.font = `700 14px ${FONT_TELEMETRY}`;
        ctx.fillStyle = duckTarget > 0.15 ? C.amber : C.cyan;
        ctx.fillText(`${duckDbVal} dB`, meterX + 8, vizTop + 32);

        // Attenuation Bar
        const barInnerW = meterW - 16;
        ctx.fillStyle = '#06090F';
        ctx.fillRect(meterX + 8, vizTop + vizH - 14, barInnerW, 7);
        ctx.fillStyle = duckTarget > 0.15 ? C.amber : C.cyan;
        ctx.fillRect(
          meterX + 8,
          vizTop + vizH - 14,
          Math.max(4, barInnerW * (1 - 0.5 * duckTarget)),
          7,
        );
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [active, duckEnvelopeRef, pulseBoostRef]);

  return (
    <div className="w-full h-full min-h-[210px] rounded overflow-hidden bg-[#06090F] border border-[#1E293B]">
      <canvas
        ref={canvasRef}
        aria-label="94.8 MHz Dual-Channel Oscilloscope and Frequency Visualizer"
        className="w-full h-full block"
      />
    </div>
  );
};

// =============================================================================
// SLIDE 2 LIVE PREVIEW: SECTOR-09 TACTICAL VIEWPORT & MINI-HUD SIMULATION
// =============================================================================
interface InterfaceHudPreviewState {
  inputModePreference: InputModePreference;
  activeInputScheme: 'DESKTOP' | 'TOUCH';
  locale: string;
  showSpeedrunTimer: boolean;
  isHudMinimalist: boolean;
  ngPlusActive: boolean;
}

const InterfaceHudPreviewCanvas: React.FC<
  { active: boolean } & InterfaceHudPreviewState
> = ({
  active,
  inputModePreference,
  activeInputScheme,
  locale,
  showSpeedrunTimer,
  isHudMinimalist,
  ngPlusActive,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const stateRef = useRef<InterfaceHudPreviewState>({
      inputModePreference,
      activeInputScheme,
      locale,
      showSpeedrunTimer,
      isHudMinimalist,
      ngPlusActive,
    });
    stateRef.current = {
      inputModePreference,
      activeInputScheme,
      locale,
      showSpeedrunTimer,
      isHudMinimalist,
      ngPlusActive,
    };

    useEffect(() => {
      if (!active) return;
      let raf = 0;
      let lastMs = performance.now();
      let hudAlpha = stateRef.current.isHudMinimalist ? 0.08 : 1;
      let timerSec = 14.2;

      const render = (nowMs: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
        lastMs = nowMs;
        timerSec += dt;

        const st = stateRef.current;
        const targetHudAlpha = st.isHudMinimalist ? 0.07 : 1;
        hudAlpha += (targetHudAlpha - hudAlpha) * Math.min(1, dt * 10);

        const cvs = canvasRef.current;
        const ctx = cvs?.getContext('2d');
        if (cvs && ctx) {
          const rect = cvs.getBoundingClientRect();
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const cssW = Math.max(260, Math.floor(rect.width || 480));
          const cssH = Math.max(220, Math.floor(rect.height || 340));
          const targetW = Math.floor(cssW * dpr);
          const targetH = Math.floor(cssH * dpr);
          if (cvs.width !== targetW || cvs.height !== targetH) {
            cvs.width = targetW;
            cvs.height = targetH;
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          const t = nowMs / 1000;
          const isTouchView =
            st.inputModePreference === 'TOUCH' ||
            (st.inputModePreference === 'AUTO' && st.activeInputScheme === 'TOUCH');

          // 1. Simulated Sector-09 Floor & Tactical Corridor
          const px = cssW * 0.46;
          const py = cssH * 0.56;
          const beamAng = Math.sin(t * 0.9) * 0.55 - 0.15;
          const beamLen = Math.min(cssW, cssH) * 0.48;
          const laserEndX = px + Math.cos(beamAng) * beamLen * 0.85;
          const laserEndY = py + Math.sin(beamAng) * beamLen * 0.85;
          const enemyX = cssW * 0.72;
          const enemyY = cssH * 0.46;

          ctx.fillStyle = '#08101C';
          ctx.fillRect(0, 0, cssW, cssH);

          ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let gx = 24; gx < cssW; gx += 28) {
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, cssH);
          }
          for (let gy = 24; gy < cssH; gy += 28) {
            ctx.moveTo(0, gy);
            ctx.lineTo(cssW, gy);
          }
          ctx.stroke();

          // Simulated wall prop + blood decal + enemy target inside corridor
          ctx.fillStyle = '#1E293B';
          ctx.strokeStyle = '#334155';
          ctx.fillRect(cssW * 0.62, cssH * 0.24, 48, 22);
          ctx.strokeRect(cssW * 0.62, cssH * 0.24, 48, 22);

          ctx.fillStyle = 'rgba(153, 8, 30, 0.52)';
          ctx.beginPath();
          ctx.ellipse(enemyX - 18, enemyY + 12, 16, 10, 0.2, 0, Math.PI * 2);
          ctx.fill();

          const coneGrad = ctx.createRadialGradient(
            px,
            py,
            4,
            px,
            py,
            Math.max(20, beamLen),
          );
          coneGrad.addColorStop(0, 'rgba(255, 243, 176, 0.34)');
          coneGrad.addColorStop(0.55, 'rgba(34, 211, 238, 0.12)');
          coneGrad.addColorStop(1, 'rgba(6, 9, 15, 0)');
          ctx.fillStyle = coneGrad;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.arc(px, py, Math.max(8, beamLen), beamAng - 0.34, beamAng + 0.34);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#94A39B';
          ctx.strokeStyle = '#05070A';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(enemyX, enemyY, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = C.cyan;
          ctx.beginPath();
          ctx.arc(px, py, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#06090F';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Laser sight
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.78)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(laserEndX, laserEndY);
          ctx.stroke();

          // 2. Scaled 4-Corner Tactical HUD Simulation (collapses smoothly in Minimalist Mode)
          const collapseOffset = (1 - hudAlpha) * 14;
          ctx.save();
          ctx.globalAlpha = hudAlpha;

          // TOP-LEFT: Zero-Hour Clock + Speedrun Timer + Sector Code
          const tlW = st.showSpeedrunTimer ? 168 : 118;
          const tlH = st.ngPlusActive ? 58 : 44;
          ctx.fillStyle = 'rgba(10, 14, 18, 0.88)';
          ctx.fillRect(10 - collapseOffset, 10 - collapseOffset, tlW, tlH);
          ctx.strokeStyle = st.ngPlusActive ? C.amber : C.border;
          ctx.strokeRect(10.5 - collapseOffset, 10.5 - collapseOffset, tlW - 1, tlH - 1);

          ctx.font = `700 13px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'left';
          ctx.fillStyle = C.textPrimary;
          ctx.fillText('18:00:00', 18 - collapseOffset, 27 - collapseOffset);

          if (st.showSpeedrunTimer) {
            const mins = Math.floor(timerSec / 60)
              .toString()
              .padStart(2, '0');
            const secs = Math.floor(timerSec % 60)
              .toString()
              .padStart(2, '0');
            const ms = Math.floor((timerSec % 1) * 100)
              .toString()
              .padStart(2, '0');
            ctx.fillStyle = C.cyan;
            ctx.fillText(
              `${mins}:${secs}.${ms}`,
              92 - collapseOffset,
              27 - collapseOffset,
            );
          }

          ctx.font = `600 9.5px ${FONT_TELEMETRY}`;
          ctx.fillStyle = C.textMuted;
          ctx.fillText(
            `1F-01 • ${st.locale}`,
            18 - collapseOffset,
            42 - collapseOffset,
          );

          // NG+ Anomaly Sub-Band carrier spike trace
          if (st.ngPlusActive) {
            ctx.fillStyle = C.amber;
            ctx.fillText(
              '99.9 MHz SUB-BAND',
              18 - collapseOffset,
              55 - collapseOffset,
            );
            ctx.strokeStyle = C.amber;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            for (let sx = 0; sx < 44; sx += 2) {
              const spike =
                Math.sin(t * 14 + sx * 0.7) * 3.5 +
                (Math.sin(t * 3 + sx) > 0.85 ? 4 : 0);
              const yPos = 52 - collapseOffset + spike;
              if (sx === 0) ctx.moveTo(114 - collapseOffset, yPos);
              else ctx.lineTo(114 - collapseOffset + sx, yPos);
            }
            ctx.stroke();
          }

          // TOP-RIGHT: Mini-Radar + NG+ Signal Ping + Menu Pill
          const radSize = 62;
          const radX = cssW - radSize - 10 + collapseOffset;
          const radY = 10 - collapseOffset;
          ctx.fillStyle = 'rgba(10, 14, 18, 0.88)';
          ctx.fillRect(radX, radY, radSize, radSize);
          ctx.strokeStyle = C.border;
          ctx.strokeRect(radX + 0.5, radY + 0.5, radSize - 1, radSize - 1);

          // Mini-radar sweep & NG+ anomaly blip
          const rCx = radX + radSize * 0.5;
          const rCy = radY + radSize * 0.5;
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
          ctx.beginPath();
          ctx.arc(rCx, rCy, 18, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = C.cyan;
          ctx.beginPath();
          ctx.arc(rCx, rCy, 2.5, 0, Math.PI * 2);
          ctx.fill();
          if (st.ngPlusActive) {
            const pAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 5));
            ctx.fillStyle = `rgba(245, 158, 11, ${pAlpha})`;
            ctx.beginPath();
            ctx.arc(rCx + 12, rCy - 10, 3, 0, Math.PI * 2);
            ctx.fill();
          }

          // BOTTOM-LEFT: Pulsing ECG Monitor (Top-Left/Bottom-Left adapts by Input Mode)
          const ecgX = isTouchView ? 10 - collapseOffset : 10 - collapseOffset;
          const ecgY = isTouchView
            ? (st.ngPlusActive ? 74 : 60) - collapseOffset
            : cssH - 54 + collapseOffset;
          const ecgW = 120;
          const ecgH = 44;
          ctx.fillStyle = 'rgba(10, 14, 18, 0.88)';
          ctx.fillRect(ecgX, ecgY, ecgW, ecgH);
          ctx.strokeStyle = C.border;
          ctx.strokeRect(ecgX + 0.5, ecgY + 0.5, ecgW - 1, ecgH - 1);

          ctx.font = `700 9.5px ${FONT_TELEMETRY}`;
          ctx.fillStyle = C.cyan;
          ctx.textAlign = 'left';
          ctx.fillText('FINE • 100%', ecgX + 8, ecgY + 13);

          // Live scrolling ECG waveform
          ctx.strokeStyle = C.cyan;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          const ecgBaseY = ecgY + 29;
          const sweepU = (t * 0.75) % 1;
          for (let ex = 0; ex <= ecgW - 16; ex += 2) {
            const u = ex / (ecgW - 16);
            const distU = Math.abs(u - sweepU);
            let beat = 0;
            if (distU < 0.04) beat = -10 * Math.cos((distU / 0.04) * Math.PI * 0.5);
            else if (distU < 0.08) beat = 6 * Math.sin(((distU - 0.04) / 0.04) * Math.PI);
            const pyE = ecgBaseY + beat;
            if (ex === 0) ctx.moveTo(ecgX + 8, pyE);
            else ctx.lineTo(ecgX + 8 + ex, pyE);
          }
          ctx.stroke();

          // BOTTOM-RIGHT: Weapon Card (Desktop Keys vs Touch 3-Zone Rig)
          const brW = 136;
          const brH = 46;
          const brX = cssW - brW - 10 + collapseOffset;
          const brY = cssH - brH - 10 + collapseOffset;
          ctx.fillStyle = 'rgba(12, 18, 28, 0.9)';
          ctx.fillRect(brX, brY, brW, brH);
          ctx.strokeStyle = C.border;
          ctx.strokeRect(brX + 0.5, brY + 0.5, brW - 1, brH - 1);

          ctx.font = `700 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'left';
          ctx.fillStyle = C.cyan;
          ctx.fillText('9MM PISTOL', brX + 8, brY + 15);
          ctx.textAlign = 'right';
          ctx.fillStyle = C.textPrimary;
          ctx.fillText('12 / 18', brX + brW - 8, brY + 15);

          // Magazine pips
          for (let p = 0; p < 12; p++) {
            ctx.fillStyle = p < 9 ? C.textPrimary : '#1E293B';
            ctx.fillRect(brX + 8 + p * 10, brY + 21, 7, 4);
          }

          ctx.font = `600 8.5px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'left';
          ctx.fillStyle = C.textMuted;
          ctx.fillText(
            isTouchView ? 'TOUCH: 3-ZONE STICK + ARC' : 'KEYS: [G] [X] [T] [H] [V]',
            brX + 8,
            brY + 38,
          );

          // Touch Stick Overlay when TOUCH mode is previewed
          if (isTouchView) {
            const stX = 42 - collapseOffset;
            const stY = cssH - 42 + collapseOffset;
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(stX, stY, 22, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = 'rgba(245, 158, 11, 0.65)';
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.arc(stX, stY, 15, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = 'rgba(34, 211, 238, 0.35)';
            ctx.beginPath();
            ctx.arc(stX + Math.cos(t * 2) * 5, stY + Math.sin(t * 2) * 5, 7, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();

          // Minimalist HUD Mode Active Pill (when collapsed)
          if (st.isHudMinimalist) {
            ctx.fillStyle = 'rgba(12, 18, 28, 0.92)';
            ctx.fillRect(cssW * 0.5 - 92, cssH - 34, 184, 24);
            ctx.strokeStyle = C.cyan;
            ctx.strokeRect(cssW * 0.5 - 91.5, cssH - 33.5, 183, 23);
            ctx.font = `700 10px ${FONT_TELEMETRY}`;
            ctx.textAlign = 'center';
            ctx.fillStyle = C.cyan;
            ctx.fillText('HUD HIDDEN • PRESS [U]', cssW * 0.5, cssH - 18);
          }

          // Top-Center Viewport Mode Badge
          const modeTag =
            st.inputModePreference === 'AUTO'
              ? `AUTO • ${st.activeInputScheme}`
              : st.inputModePreference;
          ctx.fillStyle = 'rgba(6, 9, 15, 0.85)';
          ctx.fillRect(cssW * 0.5 - 64, 8, 128, 20);
          ctx.strokeStyle = C.border;
          ctx.strokeRect(cssW * 0.5 - 63.5, 8.5, 127, 19);
          ctx.font = `600 9.5px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.textSecondary;
          ctx.fillText(`VIEWPORT • ${modeTag}`, cssW * 0.5, 21);
        }

        raf = requestAnimationFrame(render);
      };

      raf = requestAnimationFrame(render);
      return () => cancelAnimationFrame(raf);
    }, [active]);

    return (
      <div className="w-full h-full min-h-[160px] rounded overflow-hidden bg-[#06090F] border border-[#1E293B]">
        <canvas
          ref={canvasRef}
          aria-label="Sector 09 Tactical Viewport and Mini HUD Live Preview"
          className="w-full h-full block"
        />
      </div>
    );
  };

// =============================================================================
// SLIDE 3 LIVE PREVIEW: PER-KEY TACTICAL ACTION CANVAS ANIMATIONS
// =============================================================================
export type KeyActionId =
  | 'W'
  | 'A'
  | 'S'
  | 'D'
  | 'SHIFT'
  | 'C'
  | 'LMB'
  | 'RMB'
  | 'SPACE'
  | 'R'
  | 'Q'
  | 'E'
  | 'F'
  | 'G'
  | 'X'
  | 'T'
  | 'I'
  | 'M'
  | 'J'
  | 'V'
  | 'H';

interface KeyMeta {
  id: KeyActionId;
  capLabel: string;
  cluster: 'MOVEMENT' | 'COMBAT' | 'TACTICAL' | 'RIG';
  title: string;
  detail: string;
  accent: string;
}

const KEY_METADATA: Record<KeyActionId, KeyMeta> = {
  W: {
    id: 'W',
    capLabel: 'W',
    cluster: 'MOVEMENT',
    title: 'MOVE NORTH / FORWARD',
    detail: 'Advance upward across facility rooms.',
    accent: C.cyan,
  },
  A: {
    id: 'A',
    capLabel: 'A',
    cluster: 'MOVEMENT',
    title: 'MOVE WEST / STRAFE LEFT',
    detail: 'Strafe left while keeping laser aim locked.',
    accent: C.cyan,
  },
  S: {
    id: 'S',
    capLabel: 'S',
    cluster: 'MOVEMENT',
    title: 'MOVE SOUTH / BACKPEDAL',
    detail: 'Backpedal safely away from Bio-Husks.',
    accent: C.cyan,
  },
  D: {
    id: 'D',
    capLabel: 'D',
    cluster: 'MOVEMENT',
    title: 'MOVE EAST / STRAFE RIGHT',
    detail: 'Strafe right around pillars and doorways.',
    accent: C.cyan,
  },
  SHIFT: {
    id: 'SHIFT',
    capLabel: 'SHIFT',
    cluster: 'MOVEMENT',
    title: 'TACTICAL SPRINT',
    detail: 'Burst sprint speed (emits 190px acoustic rings).',
    accent: C.amber,
  },
  C: {
    id: 'C',
    capLabel: 'C',
    cluster: 'MOVEMENT',
    title: 'STEALTH (TOGGLE)',
    detail: 'Toggles silent 0px quiet-step & 50% quieter footsteps.',
    accent: C.cyan,
  },
  LMB: {
    id: 'LMB',
    capLabel: 'LMB',
    cluster: 'COMBAT',
    title: 'FIRE / MELEE STRIKE',
    detail: 'Fires active firearm or slashes Knife / Stun Baton.',
    accent: C.crimson,
  },
  RMB: {
    id: 'RMB',
    capLabel: 'RMB',
    cluster: 'COMBAT',
    title: 'AIM-FOCUS / V.A.T.S. LOCK',
    detail: 'Hold Right-Click to enter 0.20x V.A.T.S. limb lock (or tighten laser sight).',
    accent: C.cyan,
  },
  SPACE: {
    id: 'SPACE',
    capLabel: 'SPACE',
    cluster: 'COMBAT',
    title: 'AIM-FOCUS / SKIP BEAT',
    detail: 'Alternate Aim-Focus lock (also skips cutscene beats).',
    accent: C.cyan,
  },
  R: {
    id: 'R',
    capLabel: 'R',
    cluster: 'COMBAT',
    title: 'RELOAD / CYCLE AMMO',
    detail: 'Refills magazine with circular cyan reticle ring.',
    accent: C.cyan,
  },
  Q: {
    id: 'Q',
    capLabel: 'Q',
    cluster: 'COMBAT',
    title: '180° QUICK-TURN',
    detail: 'Instant 180-degree pivot away from flankers.',
    accent: C.cyan,
  },
  E: {
    id: 'E',
    capLabel: 'E',
    cluster: 'TACTICAL',
    title: 'INTERACT / ARENA TRAPS',
    detail: 'Unlocks doors, scavenges loot, or triggers traps.',
    accent: C.cyan,
  },
  F: {
    id: 'F',
    capLabel: 'F',
    cluster: 'TACTICAL',
    title: 'FLASHLIGHT TOGGLE',
    detail: 'Toggles raycast flashlight cone to save Lithium.',
    accent: C.cyan,
  },
  G: {
    id: 'G',
    capLabel: 'G',
    cluster: 'TACTICAL',
    title: 'HOLD ACOUSTIC DECOY',
    detail: '300px Hazard Amber bottle lure pulls hostiles.',
    accent: C.amber,
  },
  T: {
    id: 'T',
    capLabel: 'T',
    cluster: 'TACTICAL',
    title: 'HOLD SHOCK SNARE',
    detail: '110px Clinical Cyan twin-stake tripwire (2.5s stun).',
    accent: C.cyan,
  },
  I: {
    id: 'I',
    capLabel: 'I',
    cluster: 'RIG',
    title: 'FIELD RIG & CRAFTING',
    detail: 'Opens Loadout, Crafting recipes, and 94.8 MHz Log.',
    accent: C.cyan,
  },
  M: {
    id: 'M',
    capLabel: 'M',
    cluster: 'RIG',
    title: '40-ROOM SECTOR MAP',
    detail: 'Inspects 1F / B1 / B2 CAD floor blueprints.',
    accent: C.cyan,
  },
  J: {
    id: 'J',
    capLabel: 'J',
    cluster: 'RIG',
    title: 'EVIDENCE & RADIO ARCHIVE',
    detail: 'Reviews collected Evidence files and TX radio logs.',
    accent: C.cyan,
  },
  X: {
    id: 'X',
    capLabel: 'X',
    cluster: 'TACTICAL',
    title: 'HOLD SHRAPNEL GRENADE',
    detail: '150px Bio-Crimson blast radius with 1.5s fuse.',
    accent: C.crimson,
  },
  V: {
    id: 'V',
    capLabel: 'V',
    cluster: 'COMBAT',
    title: 'V.A.T.S. LIMB TARGETING',
    detail: '0.20x Bullet-Time lock; W/S limbs, A/D targets, LMB/Enter fires.',
    accent: C.cyan,
  },
  H: {
    id: 'H',
    capLabel: 'H',
    cluster: 'TACTICAL',
    title: 'QUICK-HEAL BIO-GEL',
    detail: 'Applies Bio-Mist heal without holstering your gun.',
    accent: C.cyan,
  },
};

const TacticalKeyPreviewCanvas: React.FC<{
  active: boolean;
  inspectedId: KeyActionId;
}> = ({ active, inspectedId }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keyRef = useRef<KeyActionId>(inspectedId);
  keyRef.current = inspectedId;

  useEffect(() => {
    if (!active) return;
    let raf = 0;

    const render = (nowMs: number) => {
      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const rect = cvs.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cssW = Math.max(240, Math.floor(rect.width || 400));
        const cssH = Math.max(190, Math.floor(rect.height || 300));
        const targetW = Math.floor(cssW * dpr);
        const targetH = Math.floor(cssH * dpr);
        if (cvs.width !== targetW || cvs.height !== targetH) {
          cvs.width = targetW;
          cvs.height = targetH;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const k = keyRef.current;
        const meta = KEY_METADATA[k];
        const t = nowMs / 1000;
        const cycle = (t % 3.2) / 3.2;

        // Background
        ctx.fillStyle = C.canvas;
        ctx.fillRect(0, 0, cssW, cssH);

        ctx.strokeStyle = 'rgba(30, 41, 59, 0.5)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let gx = 24; gx < cssW; gx += 28) {
          ctx.moveTo(gx, 26);
          ctx.lineTo(gx, cssH);
        }
        for (let gy = 40; gy < cssH; gy += 28) {
          ctx.moveTo(0, gy);
          ctx.lineTo(cssW, gy);
        }
        ctx.stroke();

        // Top Header
        ctx.fillStyle = '#0C121C';
        ctx.fillRect(0, 0, cssW, 26);
        ctx.strokeStyle = C.border;
        ctx.beginPath();
        ctx.moveTo(0, 26.5);
        ctx.lineTo(cssW, 26.5);
        ctx.stroke();

        ctx.font = `700 10.5px ${FONT_TELEMETRY}`;
        ctx.textAlign = 'left';
        ctx.fillStyle = meta.accent;
        ctx.fillText(`ACTION PREVIEW • [${meta.capLabel}]`, 10, 17);

        ctx.textAlign = 'right';
        ctx.fillStyle = C.textMuted;
        ctx.fillText(meta.cluster, cssW - 10, 17);

        const cx = cssW * 0.5;
        const cy = cssH * 0.56;

        const drawOperative = (
          x: number,
          y: number,
          ang: number,
          col: string = C.cyan,
        ) => {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(ang);
          ctx.fillStyle = 'rgba(0,0,0,0.45)';
          ctx.beginPath();
          ctx.ellipse(0, 4, 12, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0C121C';
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.fillRect(6, -2, 8, 4);
          ctx.restore();
        };

        const drawHostile = (
          x: number,
          y: number,
          label: string,
          col: string = C.crimson,
          stunned = false,
        ) => {
          ctx.fillStyle = '#0C121C';
          ctx.strokeStyle = stunned ? C.cyan : col;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.font = `700 9px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = stunned ? C.cyan : col;
          ctx.fillText(label, x, y - 15);
        };

        if (k === 'T') {
          // [T] 110px Cyan Tripwire Stakes & Snapping Arc
          const ox = cssW * 0.22;
          const sx1 = cx - 42;
          const sy1 = cy + 28;
          const sx2 = cx + 42;
          const sy2 = cy - 28;
          const snapped = cycle > 0.58 && cycle < 0.88;

          drawOperative(ox, cy + 10, -0.15);

          // Stakes
          ctx.fillStyle = C.cyan;
          ctx.fillRect(sx1 - 3, sy1 - 3, 6, 6);
          ctx.fillRect(sx2 - 3, sy2 - 3, 6, 6);

          // Wire / Snap Arc
          ctx.strokeStyle = snapped ? C.amber : C.cyan;
          ctx.lineWidth = snapped ? 2.4 : 1.6;
          ctx.setLineDash(snapped ? [] : [5, 4]);
          ctx.beginPath();
          ctx.moveTo(sx1, sy1);
          if (snapped) {
            ctx.lineTo(cx - 10, cy + 8);
            ctx.lineTo(cx + 8, cy - 10);
          }
          ctx.lineTo(sx2, sy2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Approaching hostile crossing span
          const hx = cssW * 0.84 - cycle * (cssW * 0.45);
          const hy = cy - 4;
          drawHostile(hx, hy, snapped ? 'STUNNED 2.5s' : 'BIO-HUSK', C.crimson, snapped);
          if (snapped) {
            ctx.strokeStyle = C.cyan;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(hx, hy, 18 + Math.sin(t * 24) * 3, 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.font = `600 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.cyan;
          ctx.fillText('110PX SHOCK-WIRE SPAN • 2.5s STUN', cx, cssH - 12);
        } else if (k === 'G') {
          // [G] 300px Hazard Amber Acoustic Bottle Lure Waves + Enemy Distraction Lock
          const ox = cssW * 0.2;
          const tx = cssW * 0.62;
          const ty = cy + 6;
          drawOperative(ox, cy + 16, -0.1);

          if (cycle < 0.32) {
            const u = cycle / 0.32;
            const bx = ox + (tx - ox) * u;
            const by = cy + 16 - Math.sin(u * Math.PI) * 44;
            ctx.strokeStyle = C.amber;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(ox, cy + 16);
            ctx.quadraticCurveTo((ox + tx) * 0.5, cy - 42, tx, ty);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = C.amber;
            ctx.beginPath();
            ctx.arc(bx, by, 4, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const wavePhase = (cycle - 0.32) / 0.68;
            for (let w = 0; w < 3; w++) {
              const r = Math.max(2, ((wavePhase + w * 0.33) % 1) * 84);
              const alpha = Math.max(0, 1 - r / 84);
              ctx.strokeStyle = `rgba(245, 158, 11, ${alpha})`;
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.arc(tx, ty, r, 0, Math.PI * 2);
              ctx.stroke();
            }
          }

          const ex = cssW * 0.82 - Math.max(0, cycle - 0.4) * 35;
          const ey = cy - 28 + Math.max(0, cycle - 0.4) * 28;
          drawHostile(ex, ey, cycle > 0.32 ? 'WILL DISTRACT' : 'CRAWLER', C.amber, false);

          ctx.font = `600 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.amber;
          ctx.fillText('300PX ACOUSTIC LURE • 4.5s PULL', cx, cssH - 12);
        } else if (k === 'X') {
          // [X] 150px Bio-Crimson Shrapnel Blast Radius + 1.5s Fuse Countdown
          const ox = cssW * 0.2;
          const tx = cssW * 0.6;
          const ty = cy + 6;
          drawOperative(ox, cy + 14, -0.08);

          ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(tx, ty, 52, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          if (cycle < 0.7) {
            const fuseLeft = Math.max(0, (1 - cycle / 0.7) * 1.5).toFixed(1);
            const pulse = 0.5 + 0.5 * Math.sin(t * 20);
            ctx.fillStyle = `rgba(239, 68, 68, ${0.4 + pulse * 0.6})`;
            ctx.beginPath();
            ctx.arc(tx, ty, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = `700 10px ${FONT_TELEMETRY}`;
            ctx.textAlign = 'center';
            ctx.fillStyle = C.crimson;
            ctx.fillText(`FUSE ${fuseLeft}s`, tx, ty - 14);
          } else {
            const bPhase = (cycle - 0.7) / 0.3;
            const br = Math.max(4, bPhase * 62);
            ctx.fillStyle = `rgba(239, 68, 68, ${Math.max(0, (1 - bPhase) * 0.45)})`;
            ctx.beginPath();
            ctx.arc(tx, ty, br, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = C.amber;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(tx, ty, br * 0.8, 0, Math.PI * 2);
            ctx.stroke();
          }

          drawHostile(tx + 24, ty - 14, 'LETHAL BLAST', C.crimson, false);
          ctx.font = `600 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.crimson;
          ctx.fillText('150PX SHRAPNEL BLAST • 1.5s FUSE', cx, cssH - 12);
        } else if (k === 'V') {
          // [V] 0.20x V.A.T.S. Holographic Limb Targeting Preview
          const ox = cssW * 0.22;
          const tx = cssW * 0.66;
          drawOperative(ox, cy + 8, -0.05, C.cyan);
          drawHostile(tx, cy - 4, 'BIO-HUSK', C.crimson, false);
          const vatsZones: readonly { lbl: string; yOff: number; col: string }[] = [
            { lbl: 'HEAD 72%', yOff: -24, col: C.crimson },
            { lbl: 'TORSO 95%', yOff: -6, col: C.cyan },
            { lbl: 'ARMS 81%', yOff: 12, col: C.amber },
            { lbl: 'LEGS 81%', yOff: 30, col: C.amber },
          ];
          const activeIdx = Math.floor(t * 1.4) % vatsZones.length;
          vatsZones.forEach((vz, idx) => {
            const isSel = idx === activeIdx;
            ctx.fillStyle = '#0C121C';
            ctx.strokeStyle = isSel ? vz.col : C.border;
            ctx.lineWidth = isSel ? 1.6 : 1;
            ctx.fillRect(tx + 20, cy + vz.yOff - 8, 72, 15);
            ctx.strokeRect(tx + 20, cy + vz.yOff - 8, 72, 15);
            ctx.font = `700 8.5px ${FONT_TELEMETRY}`;
            ctx.textAlign = 'center';
            ctx.fillStyle = isSel ? vz.col : C.textSecondary;
            ctx.fillText(vz.lbl, tx + 56, cy + vz.yOff + 2.5);
          });
          ctx.font = `600 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.cyan;
          ctx.fillText('V.A.T.S. 0.20x BULLET-TIME LIMB LOCK', cx, cssH - 12);
        } else if (k === 'R') {
          // [R] Clinical Cyan Circular Reticle Reload Ring
          const rProgress = (t * 0.7) % 1;
          ctx.strokeStyle = '#1E293B';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(cx, cy - 8, 28, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = C.cyan;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(
            cx,
            cy - 8,
            28,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * rProgress,
          );
          ctx.stroke();

          ctx.fillStyle = C.cyan;
          ctx.beginPath();
          ctx.arc(cx, cy - 8, 3, 0, Math.PI * 2);
          ctx.fill();

          // Pips filling below
          const filledPips = Math.round(rProgress * 12);
          for (let p = 0; p < 12; p++) {
            ctx.fillStyle = p < filledPips ? C.cyan : '#1E293B';
            ctx.fillRect(cx - 58 + p * 10, cy + 34, 7, 6);
          }

          ctx.font = `600 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.cyan;
          ctx.fillText(`RELOADING MAG ${Math.round(rProgress * 100)}%`, cx, cssH - 12);
        } else if (k === 'SHIFT' || k === 'C') {
          // [SHIFT] Sprint Loud Ring vs [C] 50% Reduced Stealth Ring
          const isSprint = k === 'SHIFT';
          const walkX = cssW * 0.16 + ((t * (isSprint ? 68 : 34)) % (cssW * 0.56));
          drawOperative(walkX, cy + 12, 0, isSprint ? C.amber : C.cyan);

          if (isSprint) {
            for (let rIdx = 0; rIdx < 2; rIdx++) {
              const rad = Math.max(4, (((t * 1.4 + rIdx * 0.5) % 1) * 68));
              ctx.strokeStyle = `rgba(245, 158, 11, ${Math.max(0, 1 - rad / 68)})`;
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.arc(walkX, cy + 12, rad, 0, Math.PI * 2);
              ctx.stroke();
            }
            drawHostile(cssW * 0.82, cy - 22, 'ALERTED (190PX)', C.crimson, false);
          } else {
            // Faint full-radius reference vs 50% reduced Clinical Cyan stealth ring
            ctx.strokeStyle = 'rgba(245, 158, 11, 0.22)';
            ctx.setLineDash([4, 4]);
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.arc(walkX, cy + 12, 56, 0, Math.PI * 2);
            ctx.stroke();

            const stealthRingR = 28 + Math.sin(t * 4) * 2;
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.78)';
            ctx.setLineDash([3, 3]);
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(walkX, cy + 12, stealthRingR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            drawHostile(cssW * 0.82, cy - 22, 'DORMANT (-50%)', C.textMuted, false);
          }

          ctx.font = `600 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = isSprint ? C.amber : C.cyan;
          ctx.fillText(
            isSprint
              ? 'SPRINT: 1.45x SPEED • LOUD 190PX FOOTSTEPS'
              : '[C] STEALTH (TOGGLE): -50% NOISE • 0PX QUIET-STEP',
            cx,
            cssH - 12,
          );
        } else if (k === 'W' || k === 'A' || k === 'S' || k === 'D') {
          const dirAngle =
            k === 'W'
              ? -Math.PI / 2
              : k === 'S'
                ? Math.PI / 2
                : k === 'A'
                  ? Math.PI
                  : 0;
          const off = Math.sin(t * 4) * 26;
          const px = cx + Math.cos(dirAngle) * off;
          const py = cy - 4 + Math.sin(dirAngle) * off;
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(cx - Math.cos(dirAngle) * 44, cy - 4 - Math.sin(dirAngle) * 44);
          ctx.lineTo(cx + Math.cos(dirAngle) * 44, cy - 4 + Math.sin(dirAngle) * 44);
          ctx.stroke();
          ctx.setLineDash([]);
          drawOperative(px, py, dirAngle);
          ctx.font = `600 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.cyan;
          ctx.fillText(`VECTOR MOVEMENT • [${k}]`, cx, cssH - 12);
        } else if (k === 'LMB') {
          const ox = cssW * 0.24;
          const tx = cssW * 0.78;
          const shotPulse = (t * 2.2) % 1;
          const kick = shotPulse < 0.2 ? -4 : 0;
          drawOperative(ox + kick, cy, 0, C.crimson);
          if (shotPulse < 0.22) {
            ctx.strokeStyle = '#FFF3B0';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(ox + 14, cy);
            ctx.lineTo(tx - 10, cy);
            ctx.stroke();
            ctx.fillStyle = C.amber;
            ctx.beginPath();
            ctx.arc(ox + 16, cy, 7, 0, Math.PI * 2);
            ctx.fill();
          }
          drawHostile(tx, cy, shotPulse < 0.25 ? 'HIT -34' : 'TARGET', C.crimson, false);
          ctx.font = `600 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.crimson;
          ctx.fillText('PRIMARY FIRE / MELEE STRIKE', cx, cssH - 12);
        } else if (k === 'RMB' || k === 'SPACE') {
          const ox = cssW * 0.22;
          const focusP = Math.min(1, ((t * 0.6) % 1.2));
          const spread = (1 - focusP) * 0.42 + 0.02;
          drawOperative(ox, cy, 0, C.cyan);
          ctx.strokeStyle = focusP >= 0.9 ? C.cyan : 'rgba(239, 68, 68, 0.7)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(ox + 12, cy);
          ctx.lineTo(cssW * 0.82, cy - Math.tan(spread) * 120);
          ctx.moveTo(ox + 12, cy);
          ctx.lineTo(cssW * 0.82, cy + Math.tan(spread) * 120);
          ctx.stroke();
          drawHostile(cssW * 0.82, cy, focusP >= 0.9 ? 'CRIT LOCK' : 'FOCUSING', C.cyan, focusP >= 0.9);
          ctx.font = `600 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.cyan;
          ctx.fillText(`LASER FOCUS ${Math.round(focusP * 100)}%`, cx, cssH - 12);
        } else if (k === 'Q') {
          const flipAng = cycle > 0.5 ? Math.PI : 0;
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.5)';
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(cx, cy, 34, 0, Math.PI);
          ctx.stroke();
          ctx.setLineDash([]);
          drawOperative(cx, cy, flipAng, C.cyan);
          ctx.font = `600 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.cyan;
          ctx.fillText('INSTANT 180° QUICK-TURN PIVOT', cx, cssH - 12);
        } else if (k === 'F') {
          const lightOn = Math.floor(t * 1.1) % 2 === 0;
          if (lightOn) {
            const g = ctx.createRadialGradient(cssW * 0.26, cy, 4, cssW * 0.26, cy, 140);
            g.addColorStop(0, 'rgba(255, 243, 176, 0.4)');
            g.addColorStop(1, 'rgba(255, 243, 176, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(cssW * 0.26, cy);
            ctx.arc(cssW * 0.26, cy, 140, -0.38, 0.38);
            ctx.closePath();
            ctx.fill();
          }
          drawOperative(cssW * 0.26, cy, 0, lightOn ? C.cyan : C.textMuted);
          ctx.font = `600 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = lightOn ? C.cyan : C.textMuted;
          ctx.fillText(
            lightOn ? 'FLASHLIGHT BEAM: ON' : 'FLASHLIGHT BEAM: SAVING BATTERY',
            cx,
            cssH - 12,
          );
        } else if (k === 'E') {
          const crateX = cssW * 0.64;
          drawOperative(cssW * 0.34, cy + 4, 0, C.cyan);
          ctx.fillStyle = '#0C121C';
          ctx.strokeStyle = cycle > 0.5 ? C.cyan : C.amber;
          ctx.lineWidth = 2;
          ctx.fillRect(crateX - 16, cy - 12, 32, 32);
          ctx.strokeRect(crateX - 16, cy - 12, 32, 32);
          ctx.font = `700 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.cyan;
          ctx.fillText(
            cycle > 0.5 ? 'DOOR / TRAP ACTIVATED' : '[E] INTERACT',
            crateX,
            cy - 22,
          );
          ctx.fillText('DOORS · SUPPLIES · ARENA TRAPS', cx, cssH - 12);
        } else if (k === 'H') {
          drawOperative(cx, cy + 8, -Math.PI / 2, C.cyan);
          for (let p = 0; p < 10; p++) {
            const pOff = ((t * 1.3 + p * 0.1) % 1);
            const px = cx + Math.sin(p * 2.1) * 16;
            const py = cy + 12 - pOff * 46;
            ctx.fillStyle = `rgba(34, 211, 238, ${Math.max(0, 1 - pOff)})`;
            ctx.beginPath();
            ctx.arc(px, py, 3, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.font = `600 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.cyan;
          ctx.fillText('450MS BIO-MIST QUICK HEAL', cx, cssH - 12);
        } else {
          // [I], [M], [J] Tactical Rig Mini Wireframes
          ctx.fillStyle = '#0C121C';
          ctx.strokeStyle = C.cyan;
          ctx.lineWidth = 1.6;
          ctx.fillRect(cx - 78, cy - 40, 156, 86);
          ctx.strokeRect(cx - 78, cy - 40, 156, 86);
          if (k === 'I') {
            for (let r = 0; r < 2; r++) {
              for (let c = 0; c < 4; c++) {
                const activeCell = (r * 4 + c) === Math.floor(t * 2) % 8;
                ctx.strokeStyle = activeCell ? C.cyan : C.border;
                ctx.strokeRect(cx - 66 + c * 34, cy - 26 + r * 30, 28, 24);
              }
            }
          } else if (k === 'M') {
            ctx.strokeStyle = C.cyan;
            ctx.strokeRect(cx - 62, cy - 24, 48, 32);
            ctx.strokeRect(cx + 10, cy - 24, 52, 32);
            ctx.strokeStyle = C.amber;
            ctx.beginPath();
            ctx.moveTo(cx - 14, cy - 8);
            ctx.lineTo(cx + 10, cy - 8);
            ctx.stroke();
          } else {
            ctx.strokeStyle = C.textMuted;
            ctx.strokeRect(cx - 64, cy - 26, 46, 56);
            ctx.fillStyle = C.cyan;
            ctx.fillRect(cx - 4, cy - 22, 66, 6);
            ctx.fillStyle = C.textMuted;
            ctx.fillRect(cx - 4, cy - 8, 52, 4);
            ctx.fillRect(cx - 4, cy + 2, 60, 4);
            ctx.fillRect(cx - 4, cy + 12, 44, 4);
          }
          ctx.font = `600 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.cyan;
          ctx.fillText(meta.title, cx, cssH - 12);
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  return (
    <div className="w-full h-full min-h-[190px] rounded overflow-hidden bg-[#06090F] border border-[#1E293B]">
      <canvas
        ref={canvasRef}
        aria-label="Live Desktop Keycap Tactical Action Preview"
        className="w-full h-full block"
      />
    </div>
  );
};

// =============================================================================
// SLIDE 4 LIVE PREVIEW: LANDSCAPE MOBILE 3-ZONE TOUCH SIMULATOR
// =============================================================================
type TouchDemoPhase = 'STICK' | 'FIRE_ARC' | 'UTILITY_DRAG' | 'GUARD';

const MobileTouchSimulatorCanvas: React.FC<{
  active: boolean;
  focusedDemo: TouchDemoPhase | null;
}> = ({ active, focusedDemo }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const focusedRef = useRef<TouchDemoPhase | null>(focusedDemo);
  focusedRef.current = focusedDemo;

  useEffect(() => {
    if (!active) return;
    let raf = 0;

    const render = (nowMs: number) => {
      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const rect = cvs.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cssW = Math.max(280, Math.floor(rect.width || 560));
        const cssH = Math.max(200, Math.floor(rect.height || 340));
        const targetW = Math.floor(cssW * dpr);
        const targetH = Math.floor(cssH * dpr);
        if (cvs.width !== targetW || cvs.height !== targetH) {
          cvs.width = targetW;
          cvs.height = targetH;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const t = nowMs / 1000;
        const autoIndex = Math.floor((t / 3.4) % 3);
        const demo: TouchDemoPhase =
          focusedRef.current ??
          (['STICK', 'FIRE_ARC', 'UTILITY_DRAG'][autoIndex] as TouchDemoPhase);
        const phaseU = (t % 3.4) / 3.4;

        ctx.fillStyle = C.canvas;
        ctx.fillRect(0, 0, cssW, cssH);

        const traceRoundedRect = (
          x: number,
          y: number,
          w: number,
          h: number,
          r: number,
        ) => {
          const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
          ctx.beginPath();
          ctx.moveTo(x + rad, y);
          ctx.lineTo(x + w - rad, y);
          ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
          ctx.lineTo(x + w, y + h - rad);
          ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
          ctx.lineTo(x + rad, y + h);
          ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
          ctx.lineTo(x, y + rad);
          ctx.quadraticCurveTo(x, y, x + rad, y);
          ctx.closePath();
        };

        // Phone bezel frame
        const padX = 14;
        const padY = 12;
        const phoneW = cssW - padX * 2;
        const phoneH = cssH - padY * 2;
        ctx.fillStyle = '#0A0F18';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        traceRoundedRect(padX, padY, phoneW, phoneH, 18);
        ctx.fill();
        ctx.stroke();

        // Inner screen
        const sx = padX + 16;
        const sy = padY + 12;
        const sw = phoneW - 32;
        const sh = phoneH - 24;
        ctx.fillStyle = '#05080E';
        ctx.strokeStyle = C.border;
        ctx.lineWidth = 1;
        traceRoundedRect(sx, sy, sw, sh, 10);
        ctx.fill();
        ctx.stroke();

        // Blueprint grid inside phone
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.35)';
        ctx.beginPath();
        for (let gx = sx + 28; gx < sx + sw; gx += 28) {
          ctx.moveTo(gx, sy);
          ctx.lineTo(gx, sy + sh);
        }
        for (let gy = sy + 28; gy < sy + sh; gy += 28) {
          ctx.moveTo(sx, gy);
          ctx.lineTo(sx + sw, gy);
        }
        ctx.stroke();

        const drawTouchFingerRing = (fx: number, fy: number, col: string) => {
          const pulse = (t * 2.2) % 1;
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(fx, fy, Math.max(4, 10 + pulse * 10), 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = `${col}55`;
          ctx.beginPath();
          ctx.arc(fx, fy, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#F8FAFC';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(fx, fy, 5, 0, Math.PI * 2);
          ctx.stroke();
        };

        // Top-Left ECG Badge
        ctx.fillStyle = 'rgba(12, 18, 28, 0.9)';
        ctx.fillRect(sx + 10, sy + 10, 96, 30);
        ctx.strokeStyle = C.border;
        ctx.strokeRect(sx + 10.5, sy + 10.5, 95, 29);
        ctx.font = `700 9px ${FONT_TELEMETRY}`;
        ctx.textAlign = 'left';
        ctx.fillStyle = C.cyan;
        ctx.fillText('ECG • FINE 100', sx + 16, sy + 23);
        ctx.fillStyle = C.textMuted;
        ctx.fillText('TAP: QUICK HEAL', sx + 16, sy + 34);

        // Top-Right 3 Utility Slots
        const utilX0 = sx + sw - 108;
        const utilY = sy + 12;
        const utilDefs: readonly { label: string; col: string }[] = [
          { label: 'G', col: C.amber },
          { label: 'X', col: C.crimson },
          { label: 'T', col: C.cyan },
        ];
        utilDefs.forEach((ud, idx) => {
          const ux = utilX0 + idx * 32;
          const lit = demo === 'UTILITY_DRAG' && idx === 0;
          ctx.fillStyle = lit ? 'rgba(245, 158, 11, 0.22)' : '#0C121C';
          ctx.fillRect(ux, utilY, 26, 26);
          ctx.strokeStyle = lit ? C.amber : `${ud.col}88`;
          ctx.strokeRect(ux + 0.5, utilY + 0.5, 25, 25);
          ctx.font = `700 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = ud.col;
          ctx.fillText(ud.label, ux + 13, utilY + 17);
        });

        // Bottom-Left Thumbstick
        const stickCx = sx + 54;
        const stickCy = sy + sh - 52;
        const stickR = 36;
        ctx.fillStyle = 'rgba(12, 18, 28, 0.85)';
        ctx.beginPath();
        ctx.arc(stickCx, stickCy, stickR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = demo === 'STICK' ? C.cyan : '#334155';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Mobile Stealth Tap-Toggle Button beside Thumbstick
        const stealthBtnX = stickCx + stickR + 24;
        const stealthBtnY = stickCy + 14;
        const stealthDemoLit = demo === 'STICK' && Math.sin(t * 1.6) <= 0.25;
        ctx.fillStyle = stealthDemoLit
          ? 'rgba(34, 211, 238, 0.24)'
          : 'rgba(12, 18, 28, 0.9)';
        ctx.beginPath();
        ctx.arc(stealthBtnX, stealthBtnY, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = stealthDemoLit ? C.cyan : '#334155';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.font = `700 7.5px ${FONT_TELEMETRY}`;
        ctx.textAlign = 'center';
        ctx.fillStyle = stealthDemoLit ? C.cyan : C.textMuted;
        ctx.fillText('STL', stealthBtnX, stealthBtnY + 2.5);

        // Hazard Amber 0.72 Sprint Threshold Ring + Inner Cyan Walk Ring
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(stickCx, stickCy, stickR * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = 'rgba(34, 211, 238, 0.5)';
        ctx.beginPath();
        ctx.arc(stickCx, stickCy, stickR * 0.42, 0, Math.PI * 2);
        ctx.stroke();

        // Bottom-Right 68x68 Twin-Stick Fire Pad + 3-Button Arc
        const fireCx = sx + sw - 46;
        const fireCy = sy + sh - 46;
        const arcBtns: readonly {
          dx: number;
          dy: number;
          label: string;
          col: string;
        }[] = [
            { dx: -4, dy: -52, label: 'E', col: C.cyan },
            { dx: -38, dy: -38, label: 'F', col: C.cyan },
            { dx: -54, dy: -4, label: 'SWP', col: C.textSecondary },
          ];
        arcBtns.forEach((ab) => {
          ctx.fillStyle = '#0C121C';
          ctx.beginPath();
          ctx.arc(fireCx + ab.dx, fireCy + ab.dy, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = demo === 'FIRE_ARC' ? C.cyan : '#334155';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.font = `700 8px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = ab.col;
          ctx.fillText(ab.label, fireCx + ab.dx, fireCy + ab.dy + 3);
        });

        ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
        ctx.beginPath();
        ctx.arc(fireCx, fireCy, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = demo === 'FIRE_ARC' ? C.crimson : '#EF444488';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Center Operative & Flashlight Cone inside Phone Viewport
        const opCx = sx + sw * 0.48;
        const opCy = sy + sh * 0.52;
        const aimAngle =
          demo === 'FIRE_ARC'
            ? -Math.PI * 0.2 + Math.sin(t * 2.4) * 1.4
            : -0.2;
        const opMoveX =
          demo === 'STICK' ? Math.cos(phaseU * Math.PI * 2) * 18 : 0;
        const opMoveY =
          demo === 'STICK' ? Math.sin(phaseU * Math.PI * 2) * 10 : 0;

        const coneG = ctx.createRadialGradient(
          opCx + opMoveX,
          opCy + opMoveY,
          4,
          opCx + opMoveX,
          opCy + opMoveY,
          95,
        );
        coneG.addColorStop(0, 'rgba(255, 243, 176, 0.34)');
        coneG.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = coneG;
        ctx.beginPath();
        ctx.moveTo(opCx + opMoveX, opCy + opMoveY);
        ctx.arc(
          opCx + opMoveX,
          opCy + opMoveY,
          95,
          aimAngle - 0.36,
          aimAngle + 0.36,
        );
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = C.cyan;
        ctx.beginPath();
        ctx.arc(opCx + opMoveX, opCy + opMoveY, 6, 0, Math.PI * 2);
        ctx.fill();

        // Animated Touch Demonstrations
        if (demo === 'STICK') {
          const pull = 0.35 + Math.abs(Math.sin(t * 1.6)) * 0.58;
          const isSprinting = pull >= 0.72;
          const kx = stickCx + Math.cos(phaseU * Math.PI * 2) * stickR * pull;
          const ky = stickCy + Math.sin(phaseU * Math.PI * 2) * stickR * pull;
          ctx.fillStyle = isSprinting ? C.amber : C.cyan;
          ctx.beginPath();
          ctx.arc(kx, ky, 10, 0, Math.PI * 2);
          ctx.fill();
          drawTouchFingerRing(kx, ky, isSprinting ? C.amber : C.cyan);

          ctx.font = `700 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = isSprinting ? C.amber : C.cyan;
          ctx.fillText(
            isSprinting
              ? '1. THUMBSTICK > 72% RING • SPRINTING'
              : '1. THUMBSTICK INNER RING • QUIET WALK',
            sx + sw * 0.5,
            sy + sh - 12,
          );
        } else if (demo === 'FIRE_ARC') {
          const fx = fireCx + Math.cos(aimAngle) * 14;
          const fy = fireCy + Math.sin(aimAngle) * 14;
          if (Math.sin(t * 9) > 0.35) {
            ctx.strokeStyle = '#FFF3B0';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(opCx, opCy);
            ctx.lineTo(opCx + Math.cos(aimAngle) * 86, opCy + Math.sin(aimAngle) * 86);
            ctx.stroke();
          }
          drawTouchFingerRing(fx, fy, C.crimson);

          ctx.font = `700 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.crimson;
          ctx.fillText(
            '2. 68×68 FIRE PAD • 360° TWIN-STICK AIM & PULSE FIRE',
            sx + sw * 0.5,
            sy + sh - 12,
          );
        } else if (demo === 'UTILITY_DRAG') {
          const dragU = Math.min(1, phaseU * 1.25);
          const startX = utilX0 + 13;
          const startY = utilY + 13;
          const targetX = opCx + 52;
          const targetY = opCy + 10;
          const curX = startX + (targetX - startX) * dragU;
          const curY = startY + (targetY - startY) * dragU;

          ctx.strokeStyle = C.amber;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(opCx, opCy);
          ctx.quadraticCurveTo(opCx + 24, opCy - 36, curX, curY);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(curX, curY, 26, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          drawTouchFingerRing(curX, curY, C.amber);

          ctx.font = `700 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.amber;
          ctx.fillText(
            '3. TOP-RIGHT UTILITY • HOLD & DRAG ONTO FLOOR',
            sx + sw * 0.5,
            sy + sh - 12,
          );
        } else {
          ctx.fillStyle = 'rgba(6, 9, 15, 0.85)';
          ctx.fillRect(sx + sw * 0.5 - 115, sy + sh * 0.5 - 24, 230, 48);
          ctx.strokeStyle = C.cyan;
          ctx.strokeRect(sx + sw * 0.5 - 114.5, sy + sh * 0.5 - 23.5, 229, 47);
          ctx.font = `700 10px ${FONT_TELEMETRY}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = C.cyan;
          ctx.fillText('16:9 LANDSCAPE ORIENTATION GUARD', sx + sw * 0.5, sy + sh * 0.5 - 4);
          ctx.fillStyle = C.textMuted;
          ctx.fillText('PAUSES COMBAT & CLOCK IN PORTRAIT', sx + sw * 0.5, sy + sh * 0.5 + 12);
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  return (
    <div className="w-full h-full min-h-[200px] rounded overflow-hidden bg-[#06090F] border border-[#1E293B]">
      <canvas
        ref={canvasRef}
        aria-label="Landscape Mobile 3-Zone Touch Rig Simulator"
        className="w-full h-full block"
      />
    </div>
  );
};

// =============================================================================
// SHARED INTERACTIVE KEYCAP RIG (EXPORTED FOR REUSE)
// =============================================================================
function mapBrowserKeyToAction(e: KeyboardEvent): KeyActionId | null {
  const k = e.key.toLowerCase();
  const c = e.code;
  if (k === 'w' || c === 'KeyW' || c === 'ArrowUp') return 'W';
  if (k === 'a' || c === 'KeyA' || c === 'ArrowLeft') return 'A';
  if (k === 's' || c === 'KeyS' || c === 'ArrowDown') return 'S';
  if (k === 'd' || c === 'KeyD' || c === 'ArrowRight') return 'D';
  if (e.key === 'Shift' || c === 'ShiftLeft' || c === 'ShiftRight')
    return 'SHIFT';
  if (k === 'c' || c === 'KeyC') return 'C';
  if (e.key === ' ' || c === 'Space') return 'SPACE';
  if (k === 'r' || c === 'KeyR') return 'R';
  if (k === 'q' || c === 'KeyQ') return 'Q';
  if (k === 'e' || c === 'KeyE') return 'E';
  if (k === 'f' || c === 'KeyF') return 'F';
  if (k === 'g' || c === 'KeyG') return 'G';
  if (k === 't' || c === 'KeyT') return 'T';
  if (k === 'i' || c === 'KeyI' || e.key === 'Tab') return 'I';
  if (k === 'm' || c === 'KeyM') return 'M';
  if (k === 'j' || c === 'KeyJ') return 'J';
  if (k === 'v' || c === 'KeyV') return 'V';
  if (k === 'x' || c === 'KeyX') return 'X';
  if (k === 'h' || c === 'KeyH') return 'H';
  return null;
}

export const InteractiveKeycapSchematic: React.FC<{
  active?: boolean;
}> = ({ active = true }) => {
  const { isTouchActive: isMobile } = useInputMode();
  const [pressedIds, setPressedIds] = useState<Set<KeyActionId>>(new Set());
  const [inspectedId, setInspectedId] = useState<KeyActionId>('T');

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') return;
      const mapped = mapBrowserKeyToAction(e);
      if (!mapped) return;
      setInspectedId(mapped);
      setPressedIds((prev) => {
        if (prev.has(mapped)) return prev;
        const next = new Set(prev);
        next.add(mapped);
        return next;
      });
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') return;
      const mapped = mapBrowserKeyToAction(e);
      if (!mapped) return;
      setPressedIds((prev) => {
        if (!prev.has(mapped)) return prev;
        const next = new Set(prev);
        next.delete(mapped);
        return next;
      });
    };
    const onMouseDown = (e: MouseEvent) => {
      const id: KeyActionId | null =
        e.button === 0 ? 'LMB' : e.button === 2 ? 'RMB' : null;
      if (!id) return;
      setPressedIds((prev) => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
    };
    const onMouseUp = (e: MouseEvent) => {
      const id: KeyActionId | null =
        e.button === 0 ? 'LMB' : e.button === 2 ? 'RMB' : null;
      if (!id) return;
      setPressedIds((prev) => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    };
    const onBlur = () => setPressedIds(new Set());

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [active]);

  const activeMeta = KEY_METADATA[inspectedId];

  const renderKeycap = (
    id: KeyActionId,
    opts?: { wide?: boolean; extraWide?: boolean },
  ) => {
    const meta = KEY_METADATA[id];
    const isPressed = pressedIds.has(id);
    const isFocused = inspectedId === id;
    const isLit = isPressed || isFocused;
    const accentCol = meta.accent;
    return (
      <button
        key={id}
        type="button"
        onMouseEnter={() => setInspectedId(id)}
        onFocus={() => setInspectedId(id)}
        onClick={() => {
          gameAudio.playHoverMicroTone();
          setInspectedId(id);
        }}
        style={{
          fontFamily: FONT_TELEMETRY,
          borderColor: isLit ? accentCol : '#334155',
          backgroundColor: isPressed
            ? `${accentCol}44`
            : isFocused
              ? `${accentCol}22`
              : '#0F172A',
          color: isLit ? accentCol : C.textPrimary,
          boxShadow: isPressed
            ? `0 1px 0 #06090F, 0 0 14px ${accentCol}77`
            : isFocused
              ? `0 3px 0 #06090F, 0 0 12px ${accentCol}44`
              : '0 3px 0 #06090F, inset 0 1px 0 rgba(255,255,255,0.08)',
          transform: isPressed ? 'translateY(2px)' : 'translateY(0px)',
        }}
        className={`${opts?.extraWide
          ? 'min-w-[80px] px-2.5'
          : opts?.wide
            ? 'min-w-[52px] px-2'
            : 'min-w-[34px] px-1.5'
          } ${isMobile ? 'min-h-[48px] min-w-[48px]' : 'h-[31px]'
          } rounded border text-[11px] font-bold tracking-wider flex items-center justify-center transition-all select-none focus:outline-none`}>
        {meta.capLabel}
      </button>
    );
  };

  return (
    <div className="h-full flex flex-col gap-3 overflow-y-auto no-scrollbar">
      {/* LEFT / TOP: COMPACT INTERACTIVE KEYCAP & MOUSE RIG */}
      <div className="lg:col-span-7 bg-[#06090F] border border-[#1E293B] rounded-lg p-3 flex flex-col justify-between gap-2.5 overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-[#1E293B] pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <Gamepad size={15} className="text-[#22D3EE] shrink-0" />
            <span
              className="text-[13px] font-bold tracking-wider text-[#F8FAFC]"
              style={{ fontFamily: FONT_DISPLAY }}>
              03. DESKTOP KEYCAP &amp; COMBAT RIG
            </span>
          </div>
          <span
            className="text-[11px] font-semibold text-[#94A3B8]"
            style={{ fontFamily: FONT_TELEMETRY }}>
            CLICK OR PRESS ANY KEY
          </span>
        </div>

        {/* Selected Key Info Strip */}
        <div
          className="px-3 py-1.5 rounded bg-[#0C121C] border flex items-center gap-2.5 shrink-0"
          style={{ borderColor: `${activeMeta.accent}66` }}>
          <ClusterIconSvg
            cluster={activeMeta.cluster}
            color={activeMeta.accent}
          />
          <span
            className="px-1.5 py-0.5 rounded border text-[11px] font-bold shrink-0"
            style={{
              fontFamily: FONT_TELEMETRY,
              backgroundColor: `${activeMeta.accent}22`,
              borderColor: activeMeta.accent,
              color: activeMeta.accent,
            }}>
            {activeMeta.capLabel}
          </span>
          <div className="min-w-0 flex-1 flex flex-wrap items-baseline gap-x-2">
            <span
              className="text-[12.5px] font-bold text-[#F8FAFC] tracking-wide"
              style={{ fontFamily: FONT_DISPLAY }}>
              {activeMeta.title}
            </span>
            <span className="text-[12.5px] text-[#94A3B8] whitespace-normal break-words leading-snug">
              {activeMeta.detail}
            </span>
          </div>
        </div>

        {/* 2x2 Keycap Clusters */}
        <div className="flex-1 min-h-0 grid grid-cols-1 gap-2.5">
          {/* MOVEMENT */}
          <div className="bg-[#0C121C] border border-[#1E293B] rounded-md p-2.5 flex flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between border-b border-[#1E293B] pb-1">
              <span className="flex items-center gap-1.5">
                <ClusterIconSvg cluster="MOVEMENT" color={C.cyan} />
                <span
                  className="text-[12px] font-bold tracking-wider text-[#F8FAFC]"
                  style={{ fontFamily: FONT_DISPLAY }}>
                  MOVEMENT
                </span>
              </span>
              <span
                className="text-[10px] text-[#94A3B8]"
                style={{ fontFamily: FONT_TELEMETRY }}>
                STEALTH / SPRINT
              </span>
            </div>
            <div className="flex flex-col items-center gap-1.5 my-auto">
              <div className="flex justify-center">{renderKeycap('W')}</div>
              <div className="flex items-center gap-1.5">
                {renderKeycap('A')}
                {renderKeycap('S')}
                {renderKeycap('D')}
              </div>
              <div className="flex items-center gap-1.5 pt-0.5">
                {renderKeycap('SHIFT', { wide: true })}
                {renderKeycap('C', { wide: true })}
              </div>
            </div>
          </div>

          {/* COMBAT */}
          <div className="bg-[#0C121C] border border-[#1E293B] rounded-md p-2.5 flex flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between border-b border-[#1E293B] pb-1">
              <span className="flex items-center gap-1.5">
                <ClusterIconSvg cluster="COMBAT" color={C.amber} />
                <span
                  className="text-[12px] font-bold tracking-wider text-[#F8FAFC]"
                  style={{ fontFamily: FONT_DISPLAY }}>
                  COMBAT &amp; AIM
                </span>
              </span>
              <span
                className="text-[10px] text-[#94A3B8]"
                style={{ fontFamily: FONT_TELEMETRY }}>
                RELOAD / PIVOT
              </span>
            </div>
            <div className="flex items-center justify-center gap-2.5 my-auto">
              <div className="flex flex-col items-center gap-1">
                <svg
                  width="38"
                  height="46"
                  viewBox="0 0 44 54"
                  className="block"
                  aria-hidden="true">
                  <rect
                    x="4"
                    y="4"
                    width="36"
                    height="46"
                    rx="16"
                    fill="#06090F"
                    stroke="#334155"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M5 20V19C5 11.3 11.3 5 19 5H21V24H5V20Z"
                    fill={
                      pressedIds.has('LMB') || inspectedId === 'LMB'
                        ? 'rgba(239, 68, 68, 0.35)'
                        : '#0F172A'
                    }
                    stroke={
                      pressedIds.has('LMB') || inspectedId === 'LMB'
                        ? C.crimson
                        : '#334155'
                    }
                    strokeWidth="1.2"
                  />
                  <path
                    d="M23 5H25C32.7 5 39 11.3 39 19V24H23V5Z"
                    fill={
                      pressedIds.has('RMB') || inspectedId === 'RMB'
                        ? 'rgba(34, 211, 238, 0.35)'
                        : '#0F172A'
                    }
                    stroke={
                      pressedIds.has('RMB') || inspectedId === 'RMB'
                        ? C.cyan
                        : '#334155'
                    }
                    strokeWidth="1.2"
                  />
                  <rect
                    x="20"
                    y="10"
                    width="4"
                    height="9"
                    rx="2"
                    fill={C.textMuted}
                  />
                </svg>
                <div className="flex items-center gap-1">
                  {renderKeycap('LMB')}
                  {renderKeycap('RMB')}
                </div>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <div className="flex items-center gap-1.5">
                  {renderKeycap('R')}
                  {renderKeycap('Q')}
                  {renderKeycap('V')}
                </div>
                {renderKeycap('SPACE', { extraWide: true })}
              </div>
            </div>
          </div>

          {/* TACTICAL TOOLS */}
          <div className="bg-[#0C121C] border border-[#1E293B] rounded-md p-2.5 flex flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between border-b border-[#1E293B] pb-1">
              <span className="flex items-center gap-1.5">
                <ClusterIconSvg cluster="TACTICAL" color={C.cyan} />
                <span
                  className="text-[12px] font-bold tracking-wider text-[#F8FAFC]"
                  style={{ fontFamily: FONT_DISPLAY }}>
                  TACTICAL BELT
                </span>
              </span>
              <span
                className="text-[10px] text-[#94A3B8]"
                style={{ fontFamily: FONT_TELEMETRY }}>
                HOLD-TO-AIM
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 justify-items-center my-auto">
              {renderKeycap('E', { wide: true })}
              {renderKeycap('F', { wide: true })}
              {renderKeycap('G', { wide: true })}
              {renderKeycap('X', { wide: true })}
              {renderKeycap('T', { wide: true })}
              {renderKeycap('H', { wide: true })}
            </div>
          </div>

          {/* FIELD RIG */}
          <div className="bg-[#0C121C] border border-[#1E293B] rounded-md p-2.5 flex flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between border-b border-[#1E293B] pb-1">
              <span className="flex items-center gap-1.5">
                <ClusterIconSvg cluster="RIG" color={C.textSecondary} />
                <span
                  className="text-[12px] font-bold tracking-wider text-[#F8FAFC]"
                  style={{ fontFamily: FONT_DISPLAY }}>
                  FIELD RIG &amp; HUD
                </span>
              </span>
              <span
                className="text-[10px] text-[#94A3B8]"
                style={{ fontFamily: FONT_TELEMETRY }}>
                1–4 WEAPONS
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 my-auto">
              {renderKeycap('I', { wide: true })}
              {renderKeycap('M', { wide: true })}
              {renderKeycap('J', { wide: true })}
            </div>
            <div
              className="text-[11px] text-[#94A3B8] text-center"
              style={{ fontFamily: FONT_TELEMETRY }}>
              [U] HUD HIDE · [ESC] PAUSE
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT / BOTTOM: LIVE TACTICAL ACTION CANVAS PREVIEW */}
      <div className="lg:col-span-5 bg-[#06090F] border border-[#1E293B] rounded-lg p-3 flex flex-col gap-2 overflow-hidden">
        <div className="flex items-center justify-between gap-2 shrink-0">
          <span
            className="text-[13px] font-bold tracking-wider text-[#22D3EE]"
            style={{ fontFamily: FONT_DISPLAY }}>
            LIVE MECHANIC PREVIEW
          </span>
          <span
            className="text-[10.5px] font-bold px-2 py-0.5 rounded bg-[#0C121C] border border-[#1E293B]"
            style={{ fontFamily: FONT_TELEMETRY, color: activeMeta.accent }}>
            [{activeMeta.capLabel}]
          </span>
        </div>
        <div className="flex-1 min-h-0">
          <TacticalKeyPreviewCanvas active={active} inspectedId={inspectedId} />
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// ZERO-SCROLL 4-SLIDE HORIZONTAL CAROUSEL SETTINGS & CONTROLS MODAL
// =============================================================================
export interface SettingsAndControlsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'SETTINGS' | 'CONTROLS';
  initialSlide?: number;
  audioSettings: AudioMixerSettings;
  onUpdateAudioSettings: (patch: Partial<AudioMixerSettings>) => void;
  graphicsSettings?: GraphicsSettings;
  onUpdateGraphicsSettings?: (next: GraphicsSettings) => void;
  showSpeedrunTimer: boolean;
  onToggleSpeedrunTimer: () => void;
  isHudMinimalist: boolean;
  onToggleHudMinimalist: () => void;
  ngPlusActive: boolean;
  onToggleNgPlus: () => void;
  onOpenLanguageModal?: () => void;
  visualFilterSetting?: VisualFilterSetting;
  onChangeVisualFilter?: (setting: VisualFilterSetting) => void;
  equippedOutfitId?: OutfitId;
  masteryState?: PersistentMasteryState;
  qaFilterOverride?: boolean;
}

interface CarouselSlideDef {
  id: number;
  code: string;
  label: string;
}

const CAROUSEL_SLIDES: readonly CarouselSlideDef[] = [
  { id: 0, code: '01', label: '01 AUDIO MIXER' },
  { id: 1, code: '02', label: '02 DISPLAY & GRAPHICS' },
  { id: 2, code: '03', label: '03 DESKTOP KEYCAPS' },
  { id: 3, code: '04', label: '04 TOUCH CONTROLS' },
];

interface AudioSliderChannel {
  key: 'master' | 'bgm' | 'sfx' | 'voice';
  label: string;
  volumeVal: number;
  muted: boolean;
  onVolume: (pct: number) => void;
  onToggleMute: () => void;
}

interface TouchZoneCardItem {
  phase: TouchDemoPhase;
  badge: string;
  title: string;
  desc: string;
  accent: string;
}

// TouchZoneCardItem array annotated inline in Slide 4

const INPUT_MODE_OPTIONS: readonly InputModePreference[] = [
  'AUTO',
  'DESKTOP',
  'TOUCH',
];

interface ToggleSwitchRowProps {
  label: string;
  caption: string;
  checked: boolean;
  onToggle: () => void;
  accentBadge?: string;
  isMobile: boolean;
}

const ToggleSwitchRow: React.FC<ToggleSwitchRowProps> = ({
  label,
  caption,
  checked,
  onToggle,
  accentBadge,
  isMobile,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => {
      gameAudio.playCrispClick();
      onToggle();
    }}
    className={`w-full ${isMobile ? 'min-h-[48px]' : 'min-h-[44px]'
      } px-3 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-left flex items-center justify-between gap-2.5 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE]`}>
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[13px] font-semibold text-[#F8FAFC] whitespace-normal break-words leading-snug">
          {label}
        </span>
        {accentBadge && (
          <span
            className="text-[10.5px] font-semibold px-1.5 py-0.5 rounded bg-[#06090F] border border-[#1E293B] shrink-0"
            style={{
              fontFamily: FONT_TELEMETRY,
              color: checked ? C.cyan : C.textMuted,
            }}>
            {accentBadge}
          </span>
        )}
      </div>
      <p className="text-[12px] text-[#94A3B8] whitespace-normal break-words leading-snug">
        {caption}
      </p>
    </div>
    <div
      aria-hidden="true"
      className="w-10 h-5 rounded-full p-0.5 transition-colors shrink-0 flex items-center"
      style={{
        backgroundColor: checked ? C.cyan : '#1E293B',
      }}>
      <div
        className="w-4 h-4 rounded-full bg-[#06090F] transition-transform duration-150"
        style={{
          transform: checked ? 'translateX(20px)' : 'translateX(0px)',
        }}
      />
    </div>
  </button>
);

export const SettingsAndControlsModal: React.FC<
  SettingsAndControlsModalProps
> = ({
  isOpen,
  onClose,
  initialTab = 'SETTINGS',
  initialSlide,
  audioSettings,
  onUpdateAudioSettings,
  graphicsSettings,
  onUpdateGraphicsSettings,
  showSpeedrunTimer,
  onToggleSpeedrunTimer,
  isHudMinimalist,
  onToggleHudMinimalist,
  ngPlusActive,
  onToggleNgPlus,
  onOpenLanguageModal,
}) => {
    const [localGfx, setLocalGfx] = useState<GraphicsSettings>(
      (): GraphicsSettings =>
        loadNecrogenesisMeta().graphicsSettings ?? createDefaultGraphicsSettings(),
    );
    useEffect(() => {
      if (isOpen && !graphicsSettings) {
        setLocalGfx(
          loadNecrogenesisMeta().graphicsSettings ?? getActiveGraphicsSettings(),
        );
      }
    }, [isOpen, graphicsSettings]);
    const activeGfx: GraphicsSettings = graphicsSettings ?? localGfx;
    const activeGraphicsProfile: GraphicsPresetProfile =
      GRAPHICS_QUALITY_PROFILES[activeGfx.qualityPreset];
    const handleUpdateGfx = useCallback(
      (next: GraphicsSettings): void => {
        setLocalGfx(next);
        setActiveGraphicsSettings(next);
        if (onUpdateGraphicsSettings) {
          onUpdateGraphicsSettings(next);
        } else {
          const meta = loadNecrogenesisMeta();
          saveNecrogenesisMeta({ ...meta, graphicsSettings: next });
        }
      },
      [onUpdateGraphicsSettings],
    );

    const handleSelectGraphicsPreset = useCallback(
      (preset: GraphicsQualityPreset): void => {
        gameAudio.playCrispClick();
        handleUpdateGfx(applyGraphicsPreset(activeGfx, preset));
      },
      [activeGfx, handleUpdateGfx],
    );

    const handleToggleFpsCounter = useCallback((): void => {
      gameAudio.playCrispClick();
      handleUpdateGfx({
        ...activeGfx,
        showFpsCounter: !activeGfx.showFpsCounter,
      });
    }, [activeGfx, handleUpdateGfx]);

    const handleToggleAtmosParticles = useCallback((): void => {
      gameAudio.playCrispClick();
      handleUpdateGfx({
        ...activeGfx,
        atmosphericParticles: !activeGfx.atmosphericParticles,
      });
    }, [activeGfx, handleUpdateGfx]);

    const handleToggleWaterGlints = useCallback((): void => {
      gameAudio.playCrispClick();
      handleUpdateGfx({
        ...activeGfx,
        dynamicWaterAndGlints: !activeGfx.dynamicWaterAndGlints,
      });
    }, [activeGfx, handleUpdateGfx]);
    const pulseBoostRef = useRef<number>(0);
    const duckEnvelopeRef = useRef<number>(0);
    const {
      inputModePreference,
      setInputModePreference,
      activeInputScheme,
      isTouchActive: isMobile,
    } = useInputMode();
    const { locale, t } = useLocalization();

    const [gpuDiag, setGpuDiag] = useState<GpuDiagnostics | null>(() =>
      getCachedGpuDiagnostics(),
    );
    const [gpuChecking, setGpuChecking] = useState(false);
    const [copiedHintId, setCopiedHintId] = useState<string | null>(null);

    const resolveInitialSlide = useCallback((): number => {
      if (typeof initialSlide === 'number' && Number.isFinite(initialSlide)) {
        return Math.max(0, Math.min(3, Math.round(initialSlide)));
      }
      if (initialTab === 'CONTROLS') {
        return activeInputScheme === 'TOUCH' ? 3 : 2;
      }
      return 0;
    }, [activeInputScheme, initialSlide, initialTab]);

    const [activeSlide, setActiveSlide] = useState<number>(() =>
      resolveInitialSlide(),
    );
    const [subPage, setSubPage] = useState<number>(0);
    const prevOpenRef = useRef<boolean>(false);

    useEffect(() => {
      if (isOpen && !prevOpenRef.current) {
        setActiveSlide(resolveInitialSlide());
        setSubPage(0);
      }
      prevOpenRef.current = isOpen;
    }, [isOpen, resolveInitialSlide]);

    useEffect(() => {
      if (!isOpen || activeSlide !== 1 || gpuDiag) return;
      let cancelled = false;
      setGpuChecking(true);
      probeGpuAndWebGpuCapabilities()
        .then((diag) => {
          if (!cancelled) {
            setGpuDiag(diag);
            setGpuChecking(false);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setGpuChecking(false);
          }
        });
      return () => {
        cancelled = true;
      };
    }, [isOpen, activeSlide, gpuDiag]);

    const [focusedTouchDemo, setFocusedTouchDemo] =
      useState<TouchDemoPhase | null>(null);

    const stepSlide = useCallback((delta: -1 | 1) => {
      gameAudio.playCrispClick();
      setActiveSlide((prev) => (prev + delta + 4) % 4);
      setSubPage(0);
    }, []);

    const subPageCount =
      activeSlide === 0 ? 2 : activeSlide === 1 ? 3 : activeSlide === 3 ? 2 : 1;
    const safeSubPage = Math.max(0, Math.min(subPageCount - 1, subPage));
    const subPageTitle =
      activeSlide === 0
        ? safeSubPage === 0
          ? 'AUDIO MIXER'
          : 'TELEMETRY VISUALIZER'
        : activeSlide === 1
          ? safeSubPage === 0
            ? 'DISPLAY AND GRAPHICS'
            : safeSubPage === 1
              ? 'SECTOR 09 VIEWPORT'
              : 'GPU DIAGNOSTIC'
          : activeSlide === 3
            ? safeSubPage === 0
              ? 'TOUCH RIG OPTIONS'
              : 'TOUCH SIMULATOR'
            : 'DESKTOP CONTROLS';

    // Keyboard ArrowLeft / ArrowRight carousel navigation while Settings is open
    useEffect(() => {
      if (!isOpen) return;
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        const activeEl = document.activeElement as HTMLElement | null;
        const tag = activeEl?.tagName?.toUpperCase() ?? '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        stepSlide(e.key === 'ArrowLeft' ? -1 : 1);
      };
      window.addEventListener('keydown', onKeyDown, true);
      return () => window.removeEventListener('keydown', onKeyDown, true);
    }, [isOpen, stepSlide]);

    const triggerVisualPulse = useCallback(() => {
      pulseBoostRef.current = 1.0;
    }, []);

    if (!isOpen) return null;

    const handleTestPing = (): void => {
      gameAudio.playTest948Ping();
      triggerVisualPulse();
      if (
        !audioSettings.masterMuted &&
        !audioSettings.voiceMuted &&
        audioSettings.voiceVolume > 5
      ) {
        duckEnvelopeRef.current = 0.75;
        voiceDirector.speakLine(
          'OVERLORD_HALE',
          'Ninety four point eight megahertz telemetry check complete. Signal clear.',
          undefined,
          undefined,
          {
            tier: 2,
            channel: 'RADIO',
            prosody: 'CLINICAL',
            allowWhilePaused: true,
          },
        );
      }
    };

    const handleTestVoiceDucking = (): void => {
      duckEnvelopeRef.current = 1.0;
      triggerVisualPulse();
      if (
        !audioSettings.masterMuted &&
        !audioSettings.voiceMuted &&
        audioSettings.voiceVolume > 0
      ) {
        voiceDirector.speakLine(
          'OVERLORD_HALE',
          'Ninety four point eight megahertz voice ducking check. Score attenuated six decibels.',
          undefined,
          undefined,
          {
            tier: 2,
            channel: 'RADIO',
            prosody: 'CLINICAL',
            forceInterruptTape: true,
            allowWhilePaused: true,
          },
        );
      } else {
        gameAudio.playRadioStaticSquelch();
      }
    };

    const sliderChannels: AudioSliderChannel[] = [
      {
        key: 'master',
        label: t('menu.masterAudioLabel'),
        volumeVal: audioSettings.masterVolume,
        muted: audioSettings.masterMuted,
        onVolume: (pct) =>
          onUpdateAudioSettings({
            masterVolume: pct,
            masterMuted: pct === 0 ? true : false,
          }),
        onToggleMute: () =>
          onUpdateAudioSettings({ masterMuted: !audioSettings.masterMuted }),
      },
      {
        key: 'bgm',
        label: 'BGM SCORE',
        volumeVal: audioSettings.bgmVolume,
        muted: audioSettings.bgmMuted,
        onVolume: (pct) =>
          onUpdateAudioSettings({
            bgmVolume: pct,
            bgmMuted: pct === 0 ? true : false,
          }),
        onToggleMute: () =>
          onUpdateAudioSettings({ bgmMuted: !audioSettings.bgmMuted }),
      },
      {
        key: 'sfx',
        label: 'TACTICAL SFX',
        volumeVal: audioSettings.sfxVolume,
        muted: audioSettings.sfxMuted,
        onVolume: (pct) =>
          onUpdateAudioSettings({
            sfxVolume: pct,
            sfxMuted: pct === 0 ? true : false,
          }),
        onToggleMute: () =>
          onUpdateAudioSettings({ sfxMuted: !audioSettings.sfxMuted }),
      },
      {
        key: 'voice',
        label: 'VOICE (VOX)',
        volumeVal: audioSettings.voiceVolume,
        muted: audioSettings.voiceMuted,
        onVolume: (pct) =>
          onUpdateAudioSettings({
            voiceVolume: pct,
            voiceMuted: pct === 0 ? true : false,
          }),
        onToggleMute: () =>
          onUpdateAudioSettings({ voiceMuted: !audioSettings.voiceMuted }),
      },
    ];

    return (
      <TacticalModalShell
        ariaLabel={t('menu.settingsModalTitle')}
        title={t('menu.settingsModalTitle')}
        subtitle="ZERO-SCROLL 4-SLIDE TELEMETRY · LIVE PREVIEWS"
        icon={<Settings size={20} />}
        zIndex={85}
        onClose={onClose}
        closeLabel={t('achievements.closeBtn')}
        bodyClassName="p-3 md:p-4 flex flex-col overflow-hidden"
        footerLeft={
          <span className="whitespace-normal break-words leading-snug">
            {t('menu.creditFooter')} · LOCALE [{locale}] · SLIDE 0{activeSlide + 1}
            /04 ·{' '}
            {audioSettings.masterMuted
              ? 'AUDIO MUTED'
              : `MASTER ${audioSettings.masterVolume}%`}
          </span>
        }>
        <div className="h-full flex flex-col gap-2.5 overflow-hidden">
          {/* CAROUSEL NAVIGATION BAR (< PREV | 1 / 4 LABEL | NEXT >) */}
          <div className="shrink-0 flex items-center justify-between gap-2 bg-[#06090F] border border-[#1E293B] rounded-lg px-2.5 py-1.5">
            <button
              type="button"
              data-testid="settings-carousel-prev"
              onClick={() => stepSlide(-1)}
              style={{ fontFamily: FONT_TELEMETRY }}
              className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] hover:text-[#22D3EE] text-[14px] font-bold tracking-wider flex items-center justify-center gap-1 shrink-0 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
              <ChevronLeft size={16} />
              <span>PREV</span>
            </button>

            <div
              className="flex-1 min-w-0 text-center text-[14px] font-bold tracking-wider text-[#22D3EE] uppercase"
              style={{ fontFamily: FONT_TELEMETRY }}>
              {`${activeSlide + 1} / ${CAROUSEL_SLIDES.length} ${CAROUSEL_SLIDES[activeSlide]?.label ?? ''}`}
            </div>

            <button
              type="button"
              data-testid="settings-carousel-next"
              onClick={() => stepSlide(1)}
              style={{ fontFamily: FONT_TELEMETRY }}
              className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] hover:text-[#22D3EE] text-[14px] font-bold tracking-wider flex items-center justify-center gap-1 shrink-0 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
              <span>NEXT</span>
              <ChevronRight size={16} />
            </button>
          </div>

          {/* SINGLE ACTIVE SLIDE VIEWPORT (9:16 PORTRAIT, ZERO OFF-SCREEN OVERFLOW, ONE PANEL AT A TIME) */}
          <div className="flex-1 min-h-0 w-full overflow-hidden flex flex-col gap-2">
            {/* ===============================================================
                SLIDE 1: 01 // AUDIO & TELEMETRY MIXER
            =============================================================== */}
            {activeSlide === 0 && (
              <section
                className="w-full flex-1 min-h-0 overflow-hidden flex flex-col">
                {/* Sub-page 1: 4 Sliders + Test Buttons */}
                {safeSubPage === 0 ? (
                <div className="lg:col-span-6 bg-[#06090F] border border-[#1E293B] rounded-lg p-3.5 flex flex-col justify-between gap-2.5 overflow-hidden">
                  <div className="flex items-center justify-between gap-2 border-b border-[#1E293B] pb-2">
                    <div className="flex items-center gap-2">
                      <Activity size={16} className="text-[#22D3EE]" />
                      <span
                        className="text-[14px] font-bold tracking-wider text-[#22D3EE]"
                        style={{ fontFamily: FONT_DISPLAY }}>
                        01. AUDIO &amp; TELEMETRY MIXER
                      </span>
                    </div>
                    <span
                      className="text-[11px] text-[#94A3B8]"
                      style={{ fontFamily: FONT_TELEMETRY }}>
                      4-BUS GAIN
                    </span>
                  </div>

                  <div className="flex-1 min-h-0 flex flex-col justify-center gap-2">
                    {sliderChannels.map((ch) => {
                      const isEffectiveMuted =
                        ch.muted ||
                        (ch.key !== 'master' && audioSettings.masterMuted);
                      const pct = ch.muted ? 0 : ch.volumeVal;
                      return (
                        <div
                          key={ch.key}
                          className="bg-[#0C121C] border border-[#1E293B] rounded px-3 py-2 flex items-center gap-3 touch-none">
                          <button
                            type="button"
                            aria-label={`Mute ${ch.label}`}
                            onClick={() => {
                              gameAudio.playCrispClick();
                              ch.onToggleMute();
                              triggerVisualPulse();
                            }}
                            className={`${isMobile ? 'w-12 h-12 min-w-[48px] min-h-[48px]' : 'w-8 h-8'
                              } rounded border flex items-center justify-center shrink-0 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE] ${isEffectiveMuted
                                ? 'bg-[#EF4444]/15 border-[#EF4444] text-[#EF4444]'
                                : 'bg-[#06090F] border-[#1E293B] text-[#22D3EE] hover:border-[#22D3EE]'
                              }`}>
                            {isEffectiveMuted ? (
                              <VolumeX size={15} />
                            ) : (
                              <Volume2 size={15} />
                            )}
                          </button>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-[13px] font-semibold text-[#F8FAFC] whitespace-normal break-words leading-snug">
                                {ch.label}
                              </span>
                              <span
                                className="text-[12px] font-bold"
                                style={{
                                  fontFamily: FONT_TELEMETRY,
                                  color: isEffectiveMuted ? C.crimson : C.cyan,
                                }}>
                                {isEffectiveMuted ? 'MUTED' : `${pct}%`}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              step={1}
                              value={ch.volumeVal}
                              aria-label={`${ch.label} volume`}
                              onChange={(e) => {
                                ch.onVolume(Number(e.target.value));
                                triggerVisualPulse();
                              }}
                              style={{ accentColor: C.cyan }}
                              className="w-full h-2 rounded-lg bg-[#06090F] cursor-pointer accent-[#22D3EE]"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 gap-2 shrink-0 pt-1">
                    <button
                      type="button"
                      onClick={handleTestPing}
                      style={{
                        fontFamily: FONT_TELEMETRY,
                        borderColor: C.amber,
                      }}
                      className="min-h-[42px] px-3 py-1.5 rounded bg-[#0C121C] hover:bg-[#F59E0B]/15 border text-[#F59E0B] text-[11.5px] font-bold tracking-wider flex items-center justify-center gap-1.5 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                      <Radio size={13} />
                      <span>[TEST 94.8 MHZ PING]</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleTestVoiceDucking}
                      style={{ fontFamily: FONT_TELEMETRY }}
                      className="min-h-[42px] px-3 py-1.5 rounded bg-[#0C121C] hover:bg-[#22D3EE]/15 border border-[#22D3EE] text-[#22D3EE] text-[11.5px] font-bold tracking-wider flex items-center justify-center gap-1.5 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                      <Volume2 size={13} />
                      <span>[TEST VOICE DUCKING]</span>
                    </button>
                  </div>
                </div>
                ) : (
                /* Sub-page 2: Live Dual-Channel Oscilloscope + Frequency Visualizer */
                <div className="flex-1 min-h-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-3.5 flex flex-col gap-2.5 overflow-hidden">
                  <div className="flex items-center justify-between gap-2 shrink-0">
                    <span
                      className="text-[13.5px] font-bold tracking-wider text-[#F8FAFC]"
                      style={{ fontFamily: FONT_DISPLAY }}>
                      LIVE TELEMETRY — 94.8 MHZ VISUALIZER
                    </span>
                    <span
                      className="text-[11px] font-semibold text-[#F59E0B]"
                      style={{ fontFamily: FONT_TELEMETRY }}>
                      -6 dB DUCKING BUS
                    </span>
                  </div>
                  <div className="flex-1 min-h-0">
                    <AudioDualChannelPreviewCanvas
                      active={isOpen && activeSlide === 0}
                      settings={audioSettings}
                      pulseBoostRef={pulseBoostRef}
                      duckEnvelopeRef={duckEnvelopeRef}
                    />
                  </div>
                </div>
                )}
              </section>
            )}

            {/* ===============================================================
                SLIDE 2: 02 DISPLAY & GRAPHICS
            =============================================================== */}
            {activeSlide === 1 && (
              <section
                className="w-full flex-1 min-h-0 overflow-hidden flex flex-col">
                {safeSubPage === 0 && (
                <div className="lg:col-span-6 bg-[#06090F] border border-[#1E293B] rounded-lg p-2.5 flex flex-col justify-between gap-1.5 overflow-y-auto dark-scroll touch-auto">
                  <div className="flex items-center justify-between gap-2 border-b border-[#1E293B] pb-1 shrink-0">
                    <span
                      className="text-[13.5px] font-bold tracking-wider text-[#22D3EE]"
                      style={{ fontFamily: FONT_DISPLAY }}>
                      02. DISPLAY &amp; GRAPHICS
                    </span>
                    <span
                      className="text-[10.5px] font-semibold text-[#94A3B8]"
                      style={{ fontFamily: FONT_TELEMETRY }}>
                      LIVE PREVIEW SYNCED
                    </span>
                  </div>

                  {/* 3-Way Input Mode Segmented Selector */}
                  <div className="w-full px-2.5 py-1.5 rounded bg-[#0C121C] border border-[#1E293B] space-y-1 shrink-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] font-semibold text-[#F8FAFC]">
                        {t('menu.inputModeLabel')}
                      </span>
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#06090F] border border-[#1E293B] text-[#22D3EE]"
                        style={{ fontFamily: FONT_TELEMETRY }}>
                        {inputModePreference === 'AUTO'
                          ? `${t('menu.inputModeAuto')} • ${activeInputScheme}`
                          : activeInputScheme}
                      </span>
                    </div>
                    <div
                      role="radiogroup"
                      aria-label={t('menu.inputModeLabel')}
                      className="grid grid-cols-3 gap-1 bg-[#06090F] border border-[#1E293B] rounded p-0.5">
                      {INPUT_MODE_OPTIONS.map(
                        (mode: InputModePreference) => {
                          const active = inputModePreference === mode;
                          const label =
                            mode === 'AUTO'
                              ? t('menu.inputModeAuto')
                              : mode === 'DESKTOP'
                                ? t('menu.inputModeDesktop')
                                : t('menu.inputModeTouch');
                          return (
                            <button
                              key={mode}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              data-testid={`input-mode-${mode.toLowerCase()}`}
                              onClick={() => {
                                gameAudio.playCrispClick();
                                setInputModePreference(mode);
                              }}
                              style={{
                                fontFamily: FONT_TELEMETRY,
                                backgroundColor: active ? C.cyan : 'transparent',
                                color: active ? C.canvas : C.textMuted,
                                borderColor: active ? C.cyan : 'transparent',
                              }}
                              className={`${isMobile ? 'min-h-[48px]' : 'min-h-[30px]'
                                } px-2 py-0.5 rounded border text-[11px] font-bold tracking-wider transition-all focus:outline-none focus:ring-2 focus:ring-[#22D3EE]`}>
                              {label}
                            </button>
                          );
                        },
                      )}
                    </div>
                  </div>

                  {/* GRAPHICS & PERFORMANCE */}
                  <div
                    data-testid="graphics-performance-group"
                    className="w-full px-2.5 py-1.5 rounded bg-[#0C121C] border border-[#1E293B] space-y-1.5 shrink-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-[11.5px] font-bold tracking-wider text-[#22D3EE]"
                        style={{ fontFamily: FONT_DISPLAY }}>
                        GRAPHICS &amp; PERFORMANCE
                      </span>
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#06090F] border border-[#1E293B] text-[#22D3EE]"
                        style={{ fontFamily: FONT_TELEMETRY }}>
                        {activeGraphicsProfile.label}
                      </span>
                    </div>

                    <div
                      role="radiogroup"
                      aria-label="Graphics Quality Preset"
                      className="grid grid-cols-3 gap-1 bg-[#06090F] border border-[#1E293B] rounded p-0.5">
                      {GRAPHICS_QUALITY_PRESET_ORDER.map(
                        (preset: GraphicsQualityPreset) => {
                          const isPresetActive: boolean =
                            activeGfx.qualityPreset === preset;
                          const prof: GraphicsPresetProfile =
                            GRAPHICS_QUALITY_PROFILES[preset];
                          return (
                            <button
                              key={preset}
                              type="button"
                              role="radio"
                              aria-checked={isPresetActive}
                              data-testid={`graphics-preset-${preset}`}
                              onClick={() => handleSelectGraphicsPreset(preset)}
                              style={{
                                fontFamily: FONT_TELEMETRY,
                                backgroundColor: isPresetActive
                                  ? C.cyan
                                  : 'transparent',
                                color: isPresetActive ? C.canvas : C.textMuted,
                                borderColor: isPresetActive
                                  ? C.cyan
                                  : 'transparent',
                              }}
                              className={`${isMobile ? 'min-h-[48px]' : 'min-h-[28px]'
                                } px-2 py-0.5 rounded border text-[11px] font-bold tracking-wider transition-all focus:outline-none focus:ring-2 focus:ring-[#22D3EE]`}>
                              {prof.label}
                            </button>
                          );
                        },
                      )}
                    </div>

                    <div
                      data-testid="graphics-preset-summary"
                      className="text-[10px] font-semibold text-[#94A3B8] whitespace-normal break-words leading-tight"
                      style={{ fontFamily: FONT_TELEMETRY }}>
                      {activeGraphicsProfile.summary}
                    </div>

                    <div className="grid grid-cols-1 gap-1.5">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={activeGfx.showFpsCounter}
                        data-testid="toggle-fps-counter"
                        onClick={handleToggleFpsCounter}
                        style={{ fontFamily: FONT_TELEMETRY }}
                        className={`${isMobile ? 'min-h-[48px]' : 'min-h-[30px]'
                          } px-2 py-1 rounded bg-[#06090F] hover:border-[#22D3EE] border border-[#1E293B] flex items-center justify-between gap-1 text-[9.5px] font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE]`}>
                        <span className="text-[#F8FAFC] truncate">
                          FPS COUNTER [F9]
                        </span>
                        <span
                          style={{
                            color: activeGfx.showFpsCounter
                              ? C.cyan
                              : C.textMuted,
                          }}>
                          {activeGfx.showFpsCounter ? 'ON' : 'OFF'}
                        </span>
                      </button>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={activeGfx.atmosphericParticles}
                        data-testid="toggle-atmos-particles"
                        onClick={handleToggleAtmosParticles}
                        style={{ fontFamily: FONT_TELEMETRY }}
                        className={`${isMobile ? 'min-h-[48px]' : 'min-h-[30px]'
                          } px-2 py-1 rounded bg-[#06090F] hover:border-[#22D3EE] border border-[#1E293B] flex items-center justify-between gap-1 text-[9.5px] font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE]`}>
                        <span className="text-[#F8FAFC] truncate">
                          ATMOS PARTICLES
                        </span>
                        <span
                          style={{
                            color: activeGfx.atmosphericParticles
                              ? C.cyan
                              : C.textMuted,
                          }}>
                          {activeGfx.atmosphericParticles ? 'ON' : 'OFF'}
                        </span>
                      </button>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={activeGfx.dynamicWaterAndGlints}
                        data-testid="toggle-water-glints"
                        onClick={handleToggleWaterGlints}
                        style={{ fontFamily: FONT_TELEMETRY }}
                        className={`${isMobile ? 'min-h-[48px]' : 'min-h-[30px]'
                          } px-2 py-1 rounded bg-[#06090F] hover:border-[#22D3EE] border border-[#1E293B] flex items-center justify-between gap-1 text-[9.5px] font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE]`}>
                        <span className="text-[#F8FAFC] truncate">
                          WATER &amp; GLINTS
                        </span>
                        <span
                          style={{
                            color: activeGfx.dynamicWaterAndGlints
                              ? C.cyan
                              : C.textMuted,
                          }}>
                          {activeGfx.dynamicWaterAndGlints ? 'ON' : 'OFF'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Terminal Language */}
                  {onOpenLanguageModal && (
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        onOpenLanguageModal();
                      }}
                      className={`w-full ${isMobile ? 'min-h-[48px]' : 'min-h-[38px]'
                        } px-2.5 py-1 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-left flex items-center justify-between gap-2 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE]`}>
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-semibold text-[#F8FAFC]">
                          {t('menu.terminalLanguageBtn')}
                        </div>
                        <p className="text-[11px] text-[#94A3B8] whitespace-normal break-words leading-snug">
                          10 Locales · HUD, Archives &amp; Voice Telemetry
                        </p>
                      </div>
                      <span
                        className="px-2 py-0.5 rounded bg-[#06090F] border border-[#22D3EE]/60 text-[#22D3EE] text-[11px] font-bold flex items-center gap-1 shrink-0"
                        style={{ fontFamily: FONT_TELEMETRY }}>
                        <Globe size={12} />
                        <span>{locale} ▾</span>
                      </span>
                    </button>
                  )}

                  <div className="grid grid-cols-1 gap-1.5 shrink-0">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={showSpeedrunTimer}
                      onClick={() => {
                        gameAudio.playCrispClick();
                        onToggleSpeedrunTimer();
                      }}
                      className={`w-full ${isMobile ? 'min-h-[48px]' : 'min-h-[38px]'
                        } px-2.5 py-1 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-left flex items-center justify-between gap-2 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE]`}>
                      <span className="text-[12px] font-semibold text-[#F8FAFC] whitespace-normal break-words leading-snug">
                        {t('menu.speedrunTimerLabel')}
                      </span>
                      <span
                        className="text-[10.5px] font-bold shrink-0"
                        style={{
                          fontFamily: FONT_TELEMETRY,
                          color: showSpeedrunTimer ? C.cyan : C.textMuted,
                        }}>
                        {showSpeedrunTimer ? 'ON' : 'OFF'}
                      </span>
                    </button>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={isHudMinimalist}
                      onClick={() => {
                        gameAudio.playCrispClick();
                        onToggleHudMinimalist();
                      }}
                      className={`w-full ${isMobile ? 'min-h-[48px]' : 'min-h-[38px]'
                        } px-2.5 py-1 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-left flex items-center justify-between gap-2 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE]`}>
                      <span className="text-[12px] font-semibold text-[#F8FAFC] whitespace-normal break-words leading-snug">
                        HUD Minimalist [U]
                      </span>
                      <span
                        className="text-[10.5px] font-bold shrink-0"
                        style={{
                          fontFamily: FONT_TELEMETRY,
                          color: isHudMinimalist ? C.cyan : C.textMuted,
                        }}>
                        {isHudMinimalist ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>

                  <ToggleSwitchRow
                    label={t('menu.ngPlusSubBand')}
                    caption="Activate 99.9 MHz anomaly sub-band spikes across runs."
                    checked={ngPlusActive}
                    onToggle={onToggleNgPlus}
                    isMobile={isMobile}
                  />
                </div>
                )}

                {safeSubPage === 1 && (
                /* Sub-page 2: Live Sector-09 Tactical Viewport Preview */
                <div className="flex-1 min-h-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-3 flex flex-col gap-2 overflow-hidden">
                  <div className="flex items-center justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-2">
                      <Monitor size={15} className="text-[#22D3EE]" />
                      <span
                        className="text-[14px] font-bold tracking-wider text-[#F8FAFC]"
                        style={{ fontFamily: FONT_DISPLAY }}>
                        SECTOR 09 VIEWPORT PREVIEW
                      </span>
                    </div>
                    <span
                      className="text-[12px] font-semibold text-[#22D3EE]"
                      style={{ fontFamily: FONT_TELEMETRY }}>
                      {activeInputScheme} {isHudMinimalist ? 'MINIMAL' : 'FULL HUD'}
                    </span>
                  </div>
                  <div className="flex-1 min-h-0">
                    <InterfaceHudPreviewCanvas
                      active={isOpen && activeSlide === 1 && safeSubPage === 1}
                      inputModePreference={inputModePreference}
                      activeInputScheme={activeInputScheme}
                      locale={locale}
                      showSpeedrunTimer={showSpeedrunTimer}
                      isHudMinimalist={isHudMinimalist}
                      ngPlusActive={ngPlusActive}
                    />
                  </div>
                </div>
                )}

                {safeSubPage === 2 && (
                  /* Sub-page 3: GPU & WEBGPU BOOST DIAGNOSTIC */
                  <div
                    data-testid="gpu-webgpu-hints-panel"
                    className="flex-1 min-h-0 bg-[#0B1016] border border-slate-700/80 rounded-lg p-3 text-[14px] flex flex-col gap-2 overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Cpu size={13} className="text-[#2EC4B6] shrink-0" />
                        <span
                          className="text-[11.5px] font-bold tracking-wider text-[#F8FAFC]"
                          style={{ fontFamily: FONT_DISPLAY }}>
                          GPU &amp; WEBGPU DIAGNOSTIC
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {gpuDiag?.needsBoostHint && (
                          <button
                            type="button"
                            data-testid="gpu-auto-tune-btn"
                            onClick={() => {
                              gameAudio.playConfirmSelect();
                              const recommended =
                                detectRecommendedGraphicsPreset();
                              handleUpdateGfx(
                                applyGraphicsPreset(activeGfx, recommended),
                              );
                            }}
                            style={{ fontFamily: FONT_TELEMETRY }}
                            className={`${isMobile ? 'min-h-[48px] px-3' : 'min-h-[26px] px-2'
                              } rounded border border-[#2EC4B6]/70 bg-[#2EC4B6]/10 hover:bg-[#2EC4B6]/20 text-[#2EC4B6] text-[10px] font-bold tracking-wider transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE]`}>
                            AUTO-TUNE PRESET
                          </button>
                        )}
                        <button
                          type="button"
                          data-testid="gpu-recheck-btn"
                          disabled={gpuChecking}
                          onClick={() => {
                            gameAudio.playCrispClick();
                            setGpuChecking(true);
                            probeGpuAndWebGpuCapabilities(true)
                              .then((d) => {
                                setGpuDiag(d);
                                setGpuChecking(false);
                              })
                              .catch(() => {
                                setGpuChecking(false);
                              });
                          }}
                          style={{ fontFamily: FONT_TELEMETRY }}
                          className={`${isMobile
                            ? 'min-h-[48px] min-w-[48px] px-3'
                            : 'min-h-[26px] px-2'
                            } rounded border border-slate-700 bg-[#06090F] hover:border-[#22D3EE] text-[#F8FAFC] hover:text-[#22D3EE] text-[10px] font-bold tracking-wider flex items-center gap-1 transition-colors disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#22D3EE]`}>
                          <RotateCw
                            size={11}
                            className={gpuChecking ? 'animate-spin' : ''}
                          />
                          <span>{gpuChecking ? 'SCANNING' : 'RE-CHECK'}</span>
                        </button>
                      </div>
                    </div>

                    {!gpuDiag ? (
                      <div
                        className="text-[11px] text-[#94A3B8] py-1"
                        style={{ fontFamily: FONT_TELEMETRY }}>
                        Probing browser WebGPU &amp; GPU adapter capabilities...
                      </div>
                    ) : (
                      <>
                        {/* Live Status Pills */}
                        <div className="flex flex-col gap-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className="px-2 py-0.5 rounded border text-[10px] font-bold tracking-wider inline-flex items-center gap-1.5"
                              style={{
                                fontFamily: FONT_TELEMETRY,
                                borderColor:
                                  gpuDiag.webgpuStatus === 'detected'
                                    ? '#2EC4B6'
                                    : gpuDiag.webgpuStatus === 'fallback_only'
                                      ? '#F4A261'
                                      : '#D90429',
                                backgroundColor:
                                  gpuDiag.webgpuStatus === 'detected'
                                    ? 'rgba(46, 196, 182, 0.14)'
                                    : gpuDiag.webgpuStatus === 'fallback_only'
                                      ? 'rgba(244, 162, 97, 0.14)'
                                      : 'rgba(217, 4, 41, 0.14)',
                                color:
                                  gpuDiag.webgpuStatus === 'detected'
                                    ? '#2EC4B6'
                                    : gpuDiag.webgpuStatus === 'fallback_only'
                                      ? '#F4A261'
                                      : '#D90429',
                              }}>
                              <span>
                                WEBGPU:{' '}
                                {gpuDiag.webgpuStatus === 'detected'
                                  ? 'ACTIVE'
                                  : gpuDiag.webgpuStatus === 'fallback_only'
                                    ? 'FALLBACK ONLY'
                                    : 'UNAVAILABLE'}
                              </span>
                            </span>

                            <span
                              className="px-2 py-0.5 rounded border text-[10px] font-bold tracking-wider inline-flex items-center gap-1.5 max-w-full"
                              style={{
                                fontFamily: FONT_TELEMETRY,
                                borderColor:
                                  gpuDiag.gpuTier === 'discrete'
                                    ? '#2EC4B6'
                                    : gpuDiag.gpuTier === 'integrated'
                                      ? '#F4A261'
                                      : gpuDiag.gpuTier === 'software'
                                        ? '#D90429'
                                        : '#475569',
                                backgroundColor:
                                  gpuDiag.gpuTier === 'discrete'
                                    ? 'rgba(46, 196, 182, 0.14)'
                                    : gpuDiag.gpuTier === 'integrated'
                                      ? 'rgba(244, 162, 97, 0.14)'
                                      : gpuDiag.gpuTier === 'software'
                                        ? 'rgba(217, 4, 41, 0.14)'
                                        : 'rgba(71, 85, 105, 0.2)',
                                color:
                                  gpuDiag.gpuTier === 'discrete'
                                    ? '#2EC4B6'
                                    : gpuDiag.gpuTier === 'integrated'
                                      ? '#F4A261'
                                      : gpuDiag.gpuTier === 'software'
                                        ? '#D90429'
                                        : '#CBD5E1',
                              }}>
                              <span>
                                ADAPTER:{' '}
                                {gpuDiag.gpuTier === 'discrete'
                                  ? 'DEDICATED GPU'
                                  : gpuDiag.gpuTier === 'integrated'
                                    ? 'INTEGRATED CHIP'
                                    : gpuDiag.gpuTier === 'software'
                                      ? 'SOFTWARE RENDERER'
                                      : 'UNKNOWN'}
                              </span>
                              {gpuDiag.rendererName && (
                                <span
                                  title={gpuDiag.rendererName}
                                  className="text-[#CBD5E1] font-normal truncate max-w-[165px]">
                                  · {gpuDiag.rendererName}
                                </span>
                              )}
                            </span>
                          </div>

                          {gpuDiag.webgpuStatus !== 'detected' && (
                            <div
                              className="px-2 py-1 rounded bg-[#06090F] border border-[#D90429]/50 text-[#FCA5A5] text-[10.5px] font-semibold leading-snug"
                              style={{ fontFamily: FONT_TELEMETRY }}>
                              {gpuDiag.webgpuMessage}
                            </div>
                          )}
                        </div>

                        {/* Actionable FPS Boost Hints */}
                        <div className="flex flex-col gap-1.5">
                          {gpuDiag.hints.map((hint, idx) => {
                            const canCopy = Boolean(
                              hint.actionPath &&
                              (hint.actionPath.startsWith('chrome://') ||
                                hint.actionPath.startsWith('edge://') ||
                                hint.actionPath.startsWith('about:')),
                            );
                            const isCopied = copiedHintId === hint.id;
                            return (
                              <div
                                key={hint.id}
                                className="rounded bg-[#06090F] border border-slate-800 px-2 py-1.5 flex flex-col gap-1">
                                <div className="flex items-start justify-between gap-2">
                                  <span className="font-bold text-[#F8FAFC] text-[11px] leading-snug">
                                    {gpuDiag.needsBoostHint
                                      ? `${idx + 1}. ${hint.title}`
                                      : hint.title}
                                  </span>
                                  {hint.actionPath && (
                                    <div className="flex items-center gap-1 shrink-0">
                                      <code
                                        className="px-1.5 py-0.5 rounded bg-[#0C121C] border border-[#22D3EE]/40 text-[#22D3EE] text-[9.5px] font-semibold max-w-[190px] truncate"
                                        title={hint.actionPath}
                                        style={{ fontFamily: FONT_TELEMETRY }}>
                                        {hint.actionPath}
                                      </code>
                                      {canCopy && (
                                        <button
                                          type="button"
                                          aria-label={`Copy ${hint.actionPath}`}
                                          onClick={() => {
                                            gameAudio.playCrispClick();
                                            try {
                                              if (
                                                typeof navigator !==
                                                'undefined' &&
                                                navigator.clipboard?.writeText
                                              ) {
                                                void navigator.clipboard.writeText(
                                                  hint.actionPath!,
                                                );
                                              }
                                            } catch {
                                              // Ignore clipboard permission errors
                                            }
                                            setCopiedHintId(hint.id);
                                            window.setTimeout(() => {
                                              setCopiedHintId((cur) =>
                                                cur === hint.id ? null : cur,
                                              );
                                            }, 1800);
                                          }}
                                          style={{ fontFamily: FONT_TELEMETRY }}
                                          className={`${isMobile
                                            ? 'min-h-[48px] min-w-[48px] px-2.5'
                                            : 'min-h-[22px] px-1.5'
                                            } rounded border border-slate-700 bg-[#0C121C] hover:border-[#22D3EE] text-[#CBD5E1] hover:text-[#22D3EE] text-[9.5px] font-bold flex items-center gap-1 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE]`}>
                                          {isCopied ? (
                                            <Check
                                              size={10}
                                              className="text-[#2EC4B6]"
                                            />
                                          ) : (
                                            <Copy size={10} />
                                          )}
                                          <span>
                                            {isCopied ? 'COPIED' : 'COPY'}
                                          </span>
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                                <p className="text-[10.5px] text-[#94A3B8] leading-snug whitespace-normal break-words">
                                  {hint.detail}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* ===============================================================
                SLIDE 3: 03 // DESKTOP KEYCAP & COMBAT RIG
            =============================================================== */}
            {activeSlide === 2 && (
              <section
                className="w-full flex-1 min-h-0 overflow-hidden">
                <InteractiveKeycapSchematic active={isOpen && activeSlide === 2} />
              </section>
            )}

            {/* ===============================================================
                SLIDE 4: 04 // MOBILE 3-ZONE TOUCH RIG
            =============================================================== */}
            {activeSlide === 3 && (
              <section
                className="w-full flex-1 min-h-0 overflow-hidden flex flex-col">
                {safeSubPage === 0 ? (
                <div className="lg:col-span-5 bg-[#06090F] border border-[#1E293B] rounded-lg p-3.5 flex flex-col justify-between gap-2 overflow-hidden">
                  <div className="flex items-center justify-between gap-2 border-b border-[#1E293B] pb-2 shrink-0">
                    <div className="flex items-center gap-2">
                      <Smartphone size={16} className="text-[#22D3EE]" />
                      <span
                        className="text-[14px] font-bold tracking-wider text-[#22D3EE]"
                        style={{ fontFamily: FONT_DISPLAY }}>
                        04. MOBILE 3-ZONE TOUCH RIG
                      </span>
                    </div>
                    <span
                      className="text-[10.5px] font-bold text-[#94A3B8]"
                      style={{ fontFamily: FONT_TELEMETRY }}>
                      AUTO CYCLE
                    </span>
                  </div>

                  <div className="flex-1 min-h-0 flex flex-col justify-center gap-2">
                    {(
                      [
                        {
                          phase: 'STICK',
                          badge: 'ZONE 01',
                          title: 'THUMBSTICK + STEALTH TAP-TOGGLE',
                          desc: 'Tap Stealth icon for -50% noise; drag past 72% Amber ring to Sprint (auto-exits Stealth).',
                          accent: C.amber,
                        },
                        {
                          phase: 'FIRE_ARC' as const,
                          badge: 'ZONE 02',
                          title: '68×68PX TWIN-STICK FIRE + 3-BUTTON ARC',
                          desc: 'Drag 360° aim & fire pad; thumb arc triggers Interact, Light & Swap.',
                          accent: C.crimson,
                        },
                        {
                          phase: 'UTILITY_DRAG' as const,
                          badge: 'ZONE 03',
                          title: 'TOP-RIGHT HOLD-TO-DRAG UTILITIES',
                          desc: 'Hold Bottle, Grenade, or Snare & drag directly onto floor target.',
                          accent: C.cyan,
                        },
                        {
                          phase: 'GUARD',
                          badge: 'GUARD',
                          title: '16:9 LANDSCAPE ORIENTATION GUARD',
                          desc: 'Auto-pauses combat and clock in portrait with Desktop override.',
                          accent: C.cyan,
                        },
                      ] as readonly TouchZoneCardItem[]
                    ).map((item: TouchZoneCardItem) => {
                      const isSel = focusedTouchDemo === item.phase;
                      return (
                        <button
                          key={item.phase}
                          type="button"
                          onMouseEnter={() => setFocusedTouchDemo(item.phase)}
                          onMouseLeave={() => setFocusedTouchDemo(null)}
                          onClick={() => {
                            gameAudio.playCrispClick();
                            setFocusedTouchDemo((prev) =>
                              prev === item.phase ? null : item.phase,
                            );
                          }}
                          className="w-full px-3 py-2 rounded bg-[#0C121C] border text-left transition-all focus:outline-none focus:ring-2 focus:ring-[#22D3EE]"
                          style={{
                            borderColor: isSel ? item.accent : C.border,
                            boxShadow: isSel ? `0 0 12px ${item.accent}33` : undefined,
                          }}>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-[12.5px] font-bold text-[#F8FAFC] tracking-wide"
                              style={{ fontFamily: FONT_DISPLAY }}>
                              {item.title}
                            </span>
                            <span
                              className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#06090F] border border-[#1E293B] shrink-0"
                              style={{
                                fontFamily: FONT_TELEMETRY,
                                color: item.accent,
                              }}>
                              {item.badge}
                            </span>
                          </div>
                          <p className="text-[12px] text-[#94A3B8] leading-snug mt-0.5">
                            {item.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
                ) : (
                /* Sub-page 2: Live Touch Gesture Simulator */
                <div className="flex-1 min-h-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-3.5 flex flex-col gap-2.5 overflow-hidden">
                  <div className="flex items-center justify-between gap-2 shrink-0">
                    <span
                      className="text-[13.5px] font-bold tracking-wider text-[#F8FAFC]"
                      style={{ fontFamily: FONT_DISPLAY }}>
                      LIVE TOUCH GESTURE SIMULATOR
                    </span>
                    <span
                      className="text-[11px] font-semibold text-[#22D3EE]"
                      style={{ fontFamily: FONT_TELEMETRY }}>
                      {focusedTouchDemo
                        ? `LOCKED: ${focusedTouchDemo}`
                        : 'CYCLING ALL 3 ZONES'}
                    </span>
                  </div>
                  <div className="flex-1 min-h-0">
                    <MobileTouchSimulatorCanvas
                      active={isOpen && activeSlide === 3}
                      focusedDemo={focusedTouchDemo}
                    />
                  </div>
                </div>
                )}
              </section>
            )}

            {/* BOTTOM SUB-CAROUSEL BAR (< PREV | 1 / N PANEL | NEXT >) */}
            {subPageCount > 1 && (
              <div className="shrink-0 flex items-center justify-between gap-2 bg-[#06090F] border border-[#1E293B] rounded-lg px-2.5 py-1.5">
                <button
                  type="button"
                  data-testid="settings-subpage-prev"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setSubPage((prev) => (prev - 1 + subPageCount) % subPageCount);
                  }}
                  style={{ fontFamily: FONT_TELEMETRY }}
                  className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold flex items-center justify-center gap-1 shrink-0">
                  <ChevronLeft size={16} />
                  <span>PREV</span>
                </button>
                <div
                  className="flex-1 min-w-0 text-center text-[14px] font-bold tracking-wider text-slate-200 uppercase"
                  style={{ fontFamily: FONT_TELEMETRY }}>
                  {`${safeSubPage + 1} / ${subPageCount} ${subPageTitle}`}
                </div>
                <button
                  type="button"
                  data-testid="settings-subpage-next"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setSubPage((prev) => (prev + 1) % subPageCount);
                  }}
                  style={{ fontFamily: FONT_TELEMETRY }}
                  className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold flex items-center justify-center gap-1 shrink-0">
                  <span>NEXT</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </TacticalModalShell>
    );
  };
