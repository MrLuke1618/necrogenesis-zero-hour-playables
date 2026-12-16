#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'public', 'audio', 'sfx');

const SAMPLE_RATE = 44100;

function createRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function softClip(x, drive = 1.0) {
  return Math.tanh(x * drive);
}

function makePinkNoise(n, rng) {
  const out = new Float32Array(n);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < n; i++) {
    const wn = rng() * 2 - 1;
    b0 = 0.99886 * b0 + wn * 0.0555179;
    b1 = 0.99332 * b1 + wn * 0.0750759;
    b2 = 0.969 * b2 + wn * 0.153852;
    b3 = 0.8665 * b3 + wn * 0.3104856;
    b4 = 0.55 * b4 + wn * 0.5329522;
    b5 = -0.7616 * b5 - wn * 0.016898;
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + wn * 0.5362) * 0.11;
    b6 = wn * 0.115926;
  }
  return out;
}

function applyOnePoleLowpass(input, sampleRate, cutoffStartHz, cutoffEndHz) {
  const out = new Float32Array(input.length);
  let y = 0;
  const endHz = cutoffEndHz ?? cutoffStartHz;
  const n = Math.max(1, input.length - 1);
  for (let i = 0; i < input.length; i++) {
    const u = i / n;
    const fc = cutoffStartHz * Math.pow(endHz / cutoffStartHz, u);
    const alpha = Math.min(
      0.99,
      Math.max(0.004, (2 * Math.PI * fc) / (2 * Math.PI * fc + sampleRate)),
    );
    y = y + alpha * (input[i] - y);
    out[i] = y;
  }
  return out;
}

function applyOnePoleHighpass(input, sampleRate, cutoffHz) {
  const out = new Float32Array(input.length);
  const rc = 1 / (2 * Math.PI * Math.max(18, cutoffHz));
  const dt = 1 / sampleRate;
  const alpha = rc / (rc + dt);
  let prevX = 0;
  let prevY = 0;
  for (let i = 0; i < input.length; i++) {
    const x = input[i];
    const y = alpha * (prevY + x - prevX);
    prevX = x;
    prevY = y;
    out[i] = y;
  }
  return out;
}

function applyBandpass(input, sampleRate, centerHz, q) {
  const out = new Float32Array(input.length);
  const w0 = (2 * Math.PI * centerHz) / sampleRate;
  const alpha = Math.sin(w0) / (2 * Math.max(0.2, q));
  const cosW0 = Math.cos(w0);
  const a0 = 1 + alpha;
  const b0 = alpha / a0;
  const b2 = -alpha / a0;
  const a1 = (-2 * cosW0) / a0;
  const a2 = (1 - alpha) / a0;

  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < input.length; i++) {
    const x0 = input[i];
    const y0 = b0 * x0 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
    out[i] = y0;
  }
  return out;
}

function applyCurveBandpass(input, sampleRate, q, freqAtSec) {
  const out = new Float32Array(input.length);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < input.length; i++) {
    const fc = Math.max(40, Math.min(sampleRate * 0.42, freqAtSec(i / sampleRate)));
    const w0 = (2 * Math.PI * fc) / sampleRate;
    const alpha = Math.sin(w0) / (2 * Math.max(0.2, q));
    const cosW0 = Math.cos(w0);
    const a0 = 1 + alpha;
    const b0 = alpha / a0;
    const b2 = -alpha / a0;
    const a1 = (-2 * cosW0) / a0;
    const a2 = (1 - alpha) / a0;

    const x0 = input[i];
    const y0 = b0 * x0 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
    out[i] = y0;
  }
  return out;
}

function applyConcreteRoomTail(dry, sampleRate, tapsMs, wetCutoffHz) {
  const n = dry.length;
  const wetRaw = new Float32Array(n);
  for (let tIdx = 0; tIdx < tapsMs.length; tIdx++) {
    const delaySamples = Math.round((tapsMs[tIdx].ms / 1000) * sampleRate);
    const g = tapsMs[tIdx].gain;
    for (let i = delaySamples; i < n; i++) {
      wetRaw[i] += dry[i - delaySamples] * g;
    }
  }
  const wetFiltered = applyOnePoleLowpass(
    wetRaw,
    sampleRate,
    wetCutoffHz,
    Math.max(220, wetCutoffHz * 0.25),
  );
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = dry[i] + wetFiltered[i];
  }
  return out;
}

function normalizeAndFadeTail(buf, targetPeak = 0.88, fadeTailSamples = 640) {
  const n = buf.length;
  let mean = 0;
  for (let i = 0; i < n; i++) mean += buf[i];
  mean /= Math.max(1, n);
  let peak = 0;
  for (let i = 0; i < n; i++) {
    buf[i] -= mean;
    const abs = Math.abs(buf[i]);
    if (abs > peak) peak = abs;
  }
  const scale = peak > 1e-6 ? targetPeak / peak : 1;
  const fadeStart = Math.max(0, n - fadeTailSamples);
  for (let i = 0; i < n; i++) {
    let s = softClip(buf[i] * scale, 1.06);
    if (i >= fadeStart) {
      const u = (i - fadeStart) / Math.max(1, n - fadeStart);
      s *= 0.5 * (1 + Math.cos(Math.PI * u));
    }
    buf[i] = Math.max(-1, Math.min(1, s));
  }
  return buf;
}

function rosenbergGlottalPulse(phase01) {
  const tp = 0.38;
  const tn = 0.56;
  if (phase01 < tp) {
    return 0.5 * (1 - Math.cos((Math.PI * phase01) / tp));
  }
  if (phase01 < tn) {
    return Math.cos((Math.PI * (phase01 - tp)) / (2 * (tn - tp)));
  }
  return 0;
}

function shapeVocalFormants(
  glottalSource,
  sampleRate,
  f1Curve,
  f2Curve,
  f3Hz,
  gains,
) {
  const f1 = applyCurveBandpass(glottalSource, sampleRate, 4.8, f1Curve);
  const f2 = applyCurveBandpass(glottalSource, sampleRate, 6.2, f2Curve);
  const f3 = applyBandpass(glottalSource, sampleRate, f3Hz, 7.5);
  const out = new Float32Array(glottalSource.length);
  for (let i = 0; i < glottalSource.length; i++) {
    out[i] = f1[i] * gains.g1 + f2[i] * gains.g2 + f3[i] * gains.g3;
  }
  return out;
}

function renderStepTile1f() {
  const sr = SAMPLE_RATE;
  const n = 6174; // 0.14s
  const rng = createRng(6011001);
  const pink = makePinkNoise(n, rng);

  const heelRaw = new Float32Array(n);
  const soleRaw = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0008 ? t / 0.0008 : 1.0;
    heelRaw[i] = wn * atk * Math.exp(-t / 0.0085);
    if (t >= 0.014 && t <= 0.095) {
      const ts = t - 0.014;
      soleRaw[i] =
        (pink[i] * 0.7 + wn * 0.3) * Math.sin(Math.min(1, ts / 0.068) * Math.PI);
    }
  }

  const heelClick = applyBandpass(heelRaw, sr, 1420, 2.4);
  const heelSnap = applyBandpass(heelRaw, sr, 2850, 2.2);
  const soleScuff = applyCurveBandpass(soleRaw, sr, 1.5, (t) => {
    const u = Math.min(1, Math.max(0, (t - 0.014) / 0.072));
    return 2250 * Math.pow(1080 / 2250, u);
  });

  const dry = new Float32Array(n);
  let phHeel = 0;
  let phToe = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    phHeel += (2 * Math.PI * (62 + 128 * Math.exp(-t / 0.011))) / sr;
    const heelThud = Math.sin(phHeel) * Math.exp(-t / 0.022) * 0.72;
    let toeThud = 0;
    if (t >= 0.036) {
      const tt = t - 0.036;
      phToe += (2 * Math.PI * (118 - 44 * Math.min(1, tt / 0.02))) / sr;
      toeThud = Math.sin(phToe) * Math.exp(-tt / 0.018) * 0.38;
    }
    dry[i] =
      heelThud +
      toeThud +
      heelClick[i] * 1.45 +
      heelSnap[i] * 0.75 +
      soleScuff[i] * 1.35;
  }

  const cleanDry = applyOnePoleHighpass(dry, sr, 55);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 9, gain: 0.18},
      {ms: 21, gain: 0.09},
    ],
    2600,
  );
  return normalizeAndFadeTail(withRoom, 0.85, 520);
}

function renderStepWaterB1() {
  const sr = SAMPLE_RATE;
  const n = 9702; // 0.22s
  const rng = createRng(6012002);
  const pink = makePinkNoise(n, rng);

  const entryRaw = new Float32Array(n);
  const sloshRaw = new Float32Array(n);
  const dropletsRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.002 ? t / 0.002 : 1.0;
    entryRaw[i] = (pink[i] * 0.65 + wn * 0.35) * atk * Math.exp(-t / 0.026);
    sloshRaw[i] =
      (pink[i] * 0.75 + wn * 0.25) *
      Math.min(1, t / 0.016) *
      Math.exp(-Math.max(0, t - 0.014) / 0.072);
  }

  const dropTimes = [0.028, 0.044, 0.063, 0.084, 0.108, 0.135, 0.165];
  for (let d = 0; d < dropTimes.length; d++) {
    const idx0 = Math.floor(dropTimes[d] * sr);
    const len = Math.floor((0.003 + rng() * 0.004) * sr);
    const amp = (0.7 + rng() * 0.45) * Math.exp(-d / 4.2);
    for (let k = 0; k < len && idx0 + k < n; k++) {
      dropletsRaw[idx0 + k] +=
        (rng() * 2 - 1) * amp * Math.exp(-k / Math.max(8, len * 0.45));
    }
  }

  const sloshSweep = applyCurveBandpass(sloshRaw, sr, 1.35, (t) => {
    if (t < 0.065) return 380 * Math.pow(1850 / 380, t / 0.065);
    return 1850 * Math.pow(760 / 1850, Math.min(1, (t - 0.065) / 0.145));
  });
  const splashSparkle = applyBandpass(entryRaw, sr, 2400, 1.1);
  const droplets = applyCurveBandpass(dropletsRaw, sr, 4.5, (t) => {
    return 950 + 1350 * Math.sin(t * 95) * 0.5 + 650;
  });

  const dry = new Float32Array(n);
  let phFloor = 0;
  let phGrate = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    phFloor += (2 * Math.PI * (52 + 95 * Math.exp(-t / 0.018))) / sr;
    const floorThud = Math.sin(phFloor) * Math.exp(-t / 0.036) * 0.58;
    phGrate += (2 * Math.PI * (318 - 28 * Math.min(1, t / 0.08))) / sr;
    const grateRing = Math.sin(phGrate) * Math.exp(-t / 0.055) * 0.18;
    dry[i] =
      floorThud +
      grateRing +
      sloshSweep[i] * 2.15 +
      splashSparkle[i] * 1.15 +
      droplets[i] * 1.45;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 14, gain: 0.24},
      {ms: 31, gain: 0.14},
    ],
    2400,
  );
  return normalizeAndFadeTail(withRoom, 0.87, 850);
}

function renderStepIceB2() {
  const sr = SAMPLE_RATE;
  const n = 7938; // 0.18s
  const rng = createRng(6013003);
  const pink = makePinkNoise(n, rng);

  const frostBedRaw = new Float32Array(n);
  const grainsRaw = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const env =
      Math.min(1, t / 0.008) * Math.exp(-Math.max(0, t - 0.006) / 0.048);
    frostBedRaw[i] = (wn * 0.72 + pink[i] * 0.28) * env;
  }

  const grainTimes = [0.004, 0.011, 0.019, 0.029, 0.04, 0.053, 0.068, 0.084];
  for (let g = 0; g < grainTimes.length; g++) {
    const idx0 = Math.floor(grainTimes[g] * sr);
    const len = Math.floor((0.0016 + rng() * 0.0022) * sr);
    const amp = (0.8 + rng() * 0.45) * Math.exp(-g / 4.8);
    for (let k = 0; k < len && idx0 + k < n; k++) {
      grainsRaw[idx0 + k] +=
        (rng() * 2 - 1) * amp * Math.exp(-k / Math.max(5, len * 0.35));
    }
  }

  const frostCrunchHi = applyOnePoleHighpass(frostBedRaw, sr, 2800);
  const frostMid = applyBandpass(frostBedRaw, sr, 3400, 1.8);
  const crystalGrains = applyBandpass(grainsRaw, sr, 4900, 2.5);

  const dry = new Float32Array(n);
  let phSub = 0;
  let phDeckA = 0;
  let phDeckB = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    phSub += (2 * Math.PI * (36 + 82 * Math.exp(-t / 0.016))) / sr;
    const coldBoot = Math.sin(phSub) * Math.exp(-t / 0.032) * 0.78;
    phDeckA += (2 * Math.PI * 412) / sr;
    phDeckB += (2 * Math.PI * 684) / sr;
    const metalRes =
      (Math.sin(phDeckA) * 0.16 + Math.sin(phDeckB) * 0.09) *
      Math.exp(-t / 0.048);
    dry[i] =
      coldBoot +
      metalRes +
      frostCrunchHi[i] * 1.45 +
      frostMid[i] * 1.15 +
      crystalGrains[i] * 1.65;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 12, gain: 0.2},
      {ms: 28, gain: 0.11},
    ],
    3400,
  );
  return normalizeAndFadeTail(withRoom, 0.87, 720);
}

function renderStealthToggle() {
  const sr = SAMPLE_RATE;
  const n = 8820; // 0.20s
  const rng = createRng(6014004);
  const pink = makePinkNoise(n, rng);

  const fabricRaw = new Float32Array(n);
  const buckleRaw = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const rise = Math.min(1, t / 0.022);
    const fall = Math.exp(-Math.max(0, t - 0.022) / 0.056);
    fabricRaw[i] = (pink[i] * 0.78 + wn * 0.22) * rise * fall;
    if (t >= 0.044 && t <= 0.068) {
      buckleRaw[i] += wn * Math.exp(-(t - 0.044) / 0.0045);
    }
    if (t >= 0.096 && t <= 0.125) {
      buckleRaw[i] += wn * 0.75 * Math.exp(-(t - 0.096) / 0.005);
    }
  }

  const nylonBrush = applyCurveBandpass(fabricRaw, sr, 1.35, (t) => {
    if (t < 0.065) return 880 * Math.pow(1920 / 880, t / 0.065);
    return 1920 * Math.pow(960 / 1920, Math.min(1, (t - 0.065) / 0.11));
  });
  const nylonSilk = applyBandpass(fabricRaw, sr, 3150, 1.8);
  const polymerClick = applyBandpass(buckleRaw, sr, 1980, 2.8);
  const strapSnap = applyBandpass(buckleRaw, sr, 3350, 3.2);

  const dry = new Float32Array(n);
  let phSettle = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    phSettle += (2 * Math.PI * 92) / sr;
    const shoulderPuff =
      Math.sin(phSettle) * Math.min(1, t / 0.015) * Math.exp(-t / 0.045) * 0.24;
    dry[i] =
      shoulderPuff +
      nylonBrush[i] * 1.9 +
      nylonSilk[i] * 0.95 +
      polymerClick[i] * 1.25 +
      strapSnap[i] * 0.85;
  }

  const cleanDry = applyOnePoleHighpass(dry, sr, 80);
  const withRoom = applyConcreteRoomTail(cleanDry, sr, [{ms: 11, gain: 0.11}], 2200);
  return normalizeAndFadeTail(withRoom, 0.82, 760);
}

function renderMarcusMeleeGrunt() {
  const sr = SAMPLE_RATE;
  const n = 10584; // 0.24s
  const rng = createRng(6015005);
  const pink = makePinkNoise(n, rng);

  const glottal = new Float32Array(n);
  const breathRaw = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const f0 = 116 + 28 * Math.exp(-t / 0.075) + (rng() - 0.5) * 1.8;
    phase = (phase + f0 / sr) % 1;
    const gPulse = rosenbergGlottalPulse(phase);
    const env =
      Math.min(1, t / 0.016) * Math.exp(-Math.max(0, t - 0.028) / 0.062);
    const breathEnv =
      Math.min(1, t / 0.01) * Math.exp(-Math.max(0, t - 0.018) / 0.078);
    glottal[i] = (gPulse * 0.88 + (pink[i] * 0.72 + wn * 0.28) * 0.42) * env;
    breathRaw[i] = (pink[i] * 0.8 + wn * 0.2) * breathEnv;
  }

  const formants = shapeVocalFormants(
    glottal,
    sr,
    (t) => 560 - 110 * Math.min(1, t / 0.16),
    (t) => 1140 - 160 * Math.min(1, t / 0.16),
    2380,
    {g1: 2.35, g2: 1.45, g3: 0.65},
  );
  const chestSub = applyOnePoleLowpass(glottal, sr, 240, 150);
  const exhaleAir = applyBandpass(breathRaw, sr, 1320, 1.3);

  const dry = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    dry[i] = formants[i] + chestSub[i] * 0.85 + exhaleAir[i] * 0.9;
  }

  const cleanDry = applyOnePoleHighpass(dry, sr, 75);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 14, gain: 0.18},
      {ms: 31, gain: 0.09},
    ],
    2200,
  );
  return normalizeAndFadeTail(withRoom, 0.89, 880);
}

function renderMarcusHurt() {
  const sr = SAMPLE_RATE;
  const n = 13230; // 0.30s
  const rng = createRng(6016006);
  const pink = makePinkNoise(n, rng);

  const impactRaw = new Float32Array(n);
  const glottal = new Float32Array(n);
  const gaspAirRaw = new Float32Array(n);
  let phase = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0012 ? t / 0.0012 : 1.0;
    impactRaw[i] = wn * atk * Math.exp(-t / 0.016);
    if (t >= 0.01) {
      const tv = t - 0.01;
      const f0 = 96 + 46 * Math.exp(-tv / 0.085) + (rng() - 0.5) * 3.0;
      phase = (phase + f0 / sr) % 1;
      const gPulse = rosenbergGlottalPulse(phase);
      const vEnv =
        Math.min(1, tv / 0.014) * Math.exp(-Math.max(0, tv - 0.025) / 0.082);
      glottal[i] = (gPulse * 0.78 + pink[i] * 0.45) * vEnv;
      gaspAirRaw[i] =
        (pink[i] * 0.72 + wn * 0.28) *
        Math.min(1, tv / 0.012) *
        Math.exp(-tv / 0.095);
    }
  }

  const vestSlap = applyBandpass(impactRaw, sr, 680, 1.3);
  const formants = shapeVocalFormants(
    glottal,
    sr,
    (t) => 640 - 150 * Math.min(1, t / 0.22),
    (t) => 1320 - 240 * Math.min(1, t / 0.22),
    2480,
    {g1: 2.2, g2: 1.5, g3: 0.7},
  );
  const gaspBreath = applyCurveBandpass(gaspAirRaw, sr, 1.5, (t) => {
    return 1850 - 750 * Math.min(1, t / 0.24);
  });

  const dry = new Float32Array(n);
  let phVest = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    phVest += (2 * Math.PI * (42 + 114 * Math.exp(-t / 0.018))) / sr;
    const vestThump = Math.sin(phVest) * Math.exp(-t / 0.036) * 0.92;
    dry[i] = vestThump + vestSlap[i] * 1.15 + formants[i] + gaspBreath[i] * 1.25;
  }

  const cleanDry = applyOnePoleHighpass(dry, sr, 55);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 16, gain: 0.2},
      {ms: 36, gain: 0.11},
    ],
    2200,
  );
  return normalizeAndFadeTail(withRoom, 0.9, 1050);
}

function renderMarcusDown() {
  const sr = SAMPLE_RATE;
  const n = 28665; // 0.65s
  const rng = createRng(6017007);
  const pink = makePinkNoise(n, rng);

  const glottal = new Float32Array(n);
  const breathRaw = new Float32Array(n);
  const kneeImpactRaw = new Float32Array(n);
  const bodyImpactRaw = new Float32Array(n);
  const gearClatterRaw = new Float32Array(n);
  let phase = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    if (t <= 0.34) {
      const f0 = 78 + 48 * Math.exp(-t / 0.12) + (rng() - 0.5) * 2.2;
      phase = (phase + f0 / sr) % 1;
      const gPulse = rosenbergGlottalPulse(phase);
      const env =
        Math.min(1, t / 0.022) * Math.exp(-Math.max(0, t - 0.035) / 0.105);
      glottal[i] = (gPulse * 0.72 + pink[i] * 0.48) * env;
      breathRaw[i] = (pink[i] * 0.82 + wn * 0.18) * env;
    }
    if (t >= 0.235 && t <= 0.33) {
      kneeImpactRaw[i] = wn * Math.exp(-(t - 0.235) / 0.018);
    }
    if (t >= 0.365) {
      const tb = t - 0.365;
      const atkB = tb < 0.0018 ? tb / 0.0018 : 1.0;
      bodyImpactRaw[i] =
        (pink[i] * 0.55 + wn * 0.45) * atkB * Math.exp(-tb / 0.042);
    }
    if (t >= 0.395 && t <= 0.435) {
      gearClatterRaw[i] += wn * Math.exp(-(t - 0.395) / 0.007);
    }
    if (t >= 0.47 && t <= 0.515) {
      gearClatterRaw[i] += wn * 0.55 * Math.exp(-(t - 0.47) / 0.006);
    }
  }

  const formants = shapeVocalFormants(
    glottal,
    sr,
    (t) => 510 - 135 * Math.min(1, t / 0.28),
    (t) => 1060 - 210 * Math.min(1, t / 0.28),
    2250,
    {g1: 2.1, g2: 1.35, g3: 0.55},
  );
  const exhaleBreath = applyBandpass(breathRaw, sr, 980, 1.2);
  const kneeSnap = applyBandpass(kneeImpactRaw, sr, 540, 1.4);
  const bodySlap = applyOnePoleLowpass(bodyImpactRaw, sr, 1450, 260);
  const gearClink = applyBandpass(gearClatterRaw, sr, 2350, 3.4);

  const dry = new Float32Array(n);
  let phKnee = 0;
  let phTorso = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let kneeThud = 0;
    if (t >= 0.235) {
      const tk = t - 0.235;
      phKnee += (2 * Math.PI * (34 + 66 * Math.exp(-tk / 0.022))) / sr;
      kneeThud = Math.sin(phKnee) * Math.exp(-tk / 0.045) * 0.62;
    }
    let torsoThud = 0;
    if (t >= 0.365) {
      const tb = t - 0.365;
      phTorso += (2 * Math.PI * (24 + 58 * Math.exp(-tb / 0.032))) / sr;
      torsoThud = Math.sin(phTorso) * Math.exp(-tb / 0.078) * 1.15;
    }
    dry[i] =
      formants[i] +
      exhaleBreath[i] * 1.15 +
      kneeThud +
      kneeSnap[i] * 0.9 +
      torsoThud +
      bodySlap[i] * 1.35 +
      gearClink[i] * 0.85;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 19, gain: 0.25},
      {ms: 42, gain: 0.16},
      {ms: 78, gain: 0.085},
    ],
    1850,
  );
  return normalizeAndFadeTail(withRoom, 0.91, 1650);
}

function renderElenaMeleeEffort() {
  const sr = SAMPLE_RATE;
  const n = 9702; // 0.22s
  const rng = createRng(6018008);
  const pink = makePinkNoise(n, rng);

  const glottal = new Float32Array(n);
  const breathRaw = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const f0 = 216 + 44 * Math.exp(-t / 0.072) + (rng() - 0.5) * 2.2;
    phase = (phase + f0 / sr) % 1;
    const gPulse = rosenbergGlottalPulse(phase);
    const env =
      Math.min(1, t / 0.014) * Math.exp(-Math.max(0, t - 0.022) / 0.056);
    const breathEnv =
      Math.min(1, t / 0.01) * Math.exp(-Math.max(0, t - 0.016) / 0.072);
    glottal[i] = (gPulse * 0.82 + (pink[i] * 0.75 + wn * 0.25) * 0.48) * env;
    breathRaw[i] = (pink[i] * 0.78 + wn * 0.22) * breathEnv;
  }

  const formants = shapeVocalFormants(
    glottal,
    sr,
    (t) => 650 - 95 * Math.min(1, t / 0.15),
    (t) => 1540 - 180 * Math.min(1, t / 0.15),
    2820,
    {g1: 2.25, g2: 1.55, g3: 0.72},
  );
  const focusAir = applyBandpass(breathRaw, sr, 2150, 1.4);

  const dry = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    dry[i] = formants[i] + focusAir[i] * 1.1;
  }

  const cleanDry = applyOnePoleHighpass(dry, sr, 130);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 14, gain: 0.18},
      {ms: 30, gain: 0.09},
    ],
    2600,
  );
  return normalizeAndFadeTail(withRoom, 0.87, 840);
}

function renderElenaHurt() {
  const sr = SAMPLE_RATE;
  const n = 12348; // 0.28s
  const rng = createRng(6019009);
  const pink = makePinkNoise(n, rng);

  const coatImpactRaw = new Float32Array(n);
  const glottal = new Float32Array(n);
  const gaspRaw = new Float32Array(n);
  let phase = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.001 ? t / 0.001 : 1.0;
    coatImpactRaw[i] = wn * atk * Math.exp(-t / 0.014);
    if (t >= 0.008) {
      const tv = t - 0.008;
      const f0 = 212 + 74 * Math.exp(-tv / 0.075) + (rng() - 0.5) * 3.5;
      phase = (phase + f0 / sr) % 1;
      const gPulse = rosenbergGlottalPulse(phase);
      const vEnv =
        Math.min(1, tv / 0.011) * Math.exp(-Math.max(0, tv - 0.022) / 0.072);
      glottal[i] = (gPulse * 0.78 + pink[i] * 0.45) * vEnv;
      gaspRaw[i] =
        (pink[i] * 0.7 + wn * 0.3) *
        Math.min(1, tv / 0.009) *
        Math.exp(-tv / 0.088);
    }
  }

  const coatSnap = applyBandpass(coatImpactRaw, sr, 980, 1.4);
  const formants = shapeVocalFormants(
    glottal,
    sr,
    (t) => 760 - 150 * Math.min(1, t / 0.2),
    (t) => 1720 - 260 * Math.min(1, t / 0.2),
    2940,
    {g1: 2.15, g2: 1.65, g3: 0.78},
  );
  const intakeAir = applyCurveBandpass(gaspRaw, sr, 1.6, (t) => {
    return 2450 - 850 * Math.min(1, t / 0.22);
  });

  const dry = new Float32Array(n);
  let phImpact = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    phImpact += (2 * Math.PI * (48 + 118 * Math.exp(-t / 0.015))) / sr;
    const shoulderThud = Math.sin(phImpact) * Math.exp(-t / 0.03) * 0.72;
    dry[i] = shoulderThud + coatSnap[i] * 1.15 + formants[i] + intakeAir[i] * 1.25;
  }

  const cleanDry = applyOnePoleHighpass(dry, sr, 95);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 15, gain: 0.2},
      {ms: 34, gain: 0.11},
    ],
    2600,
  );
  return normalizeAndFadeTail(withRoom, 0.89, 980);
}

function renderElenaDown() {
  const sr = SAMPLE_RATE;
  const n = 26460; // 0.60s
  const rng = createRng(6010010);
  const pink = makePinkNoise(n, rng);

  const glottal = new Float32Array(n);
  const breathRaw = new Float32Array(n);
  const kneeRaw = new Float32Array(n);
  const bodyRaw = new Float32Array(n);
  const gearRaw = new Float32Array(n);
  let phase = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    if (t <= 0.3) {
      const f0 = 164 + 86 * Math.exp(-t / 0.11) + (rng() - 0.5) * 2.5;
      phase = (phase + f0 / sr) % 1;
      const gPulse = rosenbergGlottalPulse(phase);
      const env =
        Math.min(1, t / 0.018) * Math.exp(-Math.max(0, t - 0.025) / 0.09);
      glottal[i] = (gPulse * 0.72 + pink[i] * 0.48) * env;
      breathRaw[i] = (pink[i] * 0.8 + wn * 0.2) * env;
    }
    if (t >= 0.21 && t <= 0.3) {
      kneeRaw[i] = wn * Math.exp(-(t - 0.21) / 0.015);
    }
    if (t >= 0.33) {
      const tb = t - 0.33;
      const atk = tb < 0.0015 ? tb / 0.0015 : 1.0;
      bodyRaw[i] = (pink[i] * 0.6 + wn * 0.4) * atk * Math.exp(-tb / 0.036);
    }
    if (t >= 0.36 && t <= 0.395) {
      gearRaw[i] += wn * Math.exp(-(t - 0.36) / 0.006);
    }
    if (t >= 0.43 && t <= 0.468) {
      gearRaw[i] += wn * 0.65 * Math.exp(-(t - 0.43) / 0.0055);
    }
  }

  const formants = shapeVocalFormants(
    glottal,
    sr,
    (t) => 610 - 150 * Math.min(1, t / 0.24),
    (t) => 1520 - 280 * Math.min(1, t / 0.24),
    2750,
    {g1: 2.05, g2: 1.5, g3: 0.65},
  );
  const exhaleBreath = applyBandpass(breathRaw, sr, 1480, 1.3);
  const kneeSnap = applyBandpass(kneeRaw, sr, 720, 1.4);
  const bodyBrush = applyOnePoleLowpass(bodyRaw, sr, 1750, 320);
  const badgeClink = applyBandpass(gearRaw, sr, 2920, 4.2);

  const dry = new Float32Array(n);
  let phKnee = 0;
  let phBody = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let kneeThud = 0;
    if (t >= 0.21) {
      const tk = t - 0.21;
      phKnee += (2 * Math.PI * (38 + 72 * Math.exp(-tk / 0.018))) / sr;
      kneeThud = Math.sin(phKnee) * Math.exp(-tk / 0.038) * 0.56;
    }
    let bodyThud = 0;
    if (t >= 0.33) {
      const tb = t - 0.33;
      phBody += (2 * Math.PI * (28 + 64 * Math.exp(-tb / 0.028))) / sr;
      bodyThud = Math.sin(phBody) * Math.exp(-tb / 0.068) * 1.02;
    }
    dry[i] =
      formants[i] +
      exhaleBreath[i] * 1.15 +
      kneeThud +
      kneeSnap[i] * 0.85 +
      bodyThud +
      bodyBrush[i] * 1.25 +
      badgeClink[i] * 0.92;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 18, gain: 0.24},
      {ms: 39, gain: 0.15},
      {ms: 70, gain: 0.075},
    ],
    2100,
  );
  return normalizeAndFadeTail(withRoom, 0.9, 1550);
}

function renderHeartbeatDanger() {
  const sr = SAMPLE_RATE;
  const n = 37485; // 0.85s
  const rng = createRng(6011111);
  const pink = makePinkNoise(n, rng);

  const flowRaw = new Float32Array(n);
  let phLub = 0;
  let phDub = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let rush = 0;
    if (t >= 0.015 && t <= 0.16) {
      rush += Math.sin(((t - 0.015) / 0.145) * Math.PI) * 0.35;
    }
    if (t >= 0.24 && t <= 0.41) {
      rush += Math.sin(((t - 0.24) / 0.17) * Math.PI) * 0.28;
    }
    flowRaw[i] = pink[i] * rush;
  }

  const bloodFlow = applyOnePoleLowpass(flowRaw, sr, 135, 95);
  const raw = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let lub = 0;
    if (t >= 0.018 && t <= 0.24) {
      const tl = t - 0.018;
      phLub += (2 * Math.PI * (44 + 24 * Math.exp(-tl / 0.045))) / sr;
      const envL =
        0.5 *
        (1 - Math.cos(Math.PI * Math.min(1, tl / 0.018))) *
        Math.exp(-tl / 0.062);
      lub = (Math.sin(phLub) * 0.85 + Math.sin(phLub * 2) * 0.15) * envL;
    }
    let dub = 0;
    if (t >= 0.245 && t <= 0.56) {
      const td = t - 0.245;
      phDub += (2 * Math.PI * (38 + 20 * Math.exp(-td / 0.05))) / sr;
      const envD =
        0.5 *
        (1 - Math.cos(Math.PI * Math.min(1, td / 0.02))) *
        Math.exp(-td / 0.072);
      dub = (Math.sin(phDub) * 0.85 + Math.sin(phDub * 2) * 0.15) * envD * 0.82;
    }
    raw[i] = lub + dub + bloodFlow[i] * 0.55;
  }

  const muffled = applyOnePoleLowpass(raw, sr, 165, 115);
  return normalizeAndFadeTail(muffled, 0.88, 2200);
}

function renderShibaAlertBark() {
  const sr = SAMPLE_RATE;
  const n = 15435; // 0.35s
  const rng = createRng(6012012);
  const pink = makePinkNoise(n, rng);

  const barkExc = new Float32Array(n);
  const breathRaw = new Float32Array(n);
  let ph1 = 0;
  let ph2 = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    if (t >= 0.01 && t <= 0.12) {
      const tb = t - 0.01;
      const u = Math.min(1, tb / 0.095);
      const f0 =
        u < 0.42
          ? 390 + (690 - 390) * Math.sin((u / 0.42) * (Math.PI / 2))
          : 690 - (690 - 460) * ((u - 0.42) / 0.58);
      ph1 = (ph1 + f0 / sr) % 1;
      const gPulse = rosenbergGlottalPulse(ph1);
      const env =
        Math.min(1, tb / 0.009) * Math.exp(-Math.max(0, tb - 0.025) / 0.028);
      barkExc[i] += (gPulse * 0.85 + pink[i] * 0.35) * env;
      breathRaw[i] += (pink[i] * 0.65 + wn * 0.35) * Math.exp(-tb / 0.018);
    }
    if (t >= 0.155 && t <= 0.295) {
      const tb = t - 0.155;
      const u = Math.min(1, tb / 0.105);
      const f0 =
        u < 0.42
          ? 430 + (760 - 430) * Math.sin((u / 0.42) * (Math.PI / 2))
          : 760 - (760 - 500) * ((u - 0.42) / 0.58);
      ph2 = (ph2 + f0 / sr) % 1;
      const gPulse = rosenbergGlottalPulse(ph2);
      const env =
        Math.min(1, tb / 0.009) * Math.exp(-Math.max(0, tb - 0.028) / 0.032);
      barkExc[i] += (gPulse * 0.85 + pink[i] * 0.35) * env * 1.04;
      breathRaw[i] += (pink[i] * 0.65 + wn * 0.35) * Math.exp(-tb / 0.018);
    }
  }

  const formants = shapeVocalFormants(
    barkExc,
    sr,
    (t) => (t < 0.14 ? 860 : 940),
    (t) => (t < 0.14 ? 1860 : 2040),
    3150,
    {g1: 2.1, g2: 1.65, g3: 0.82},
  );
  const snoutPuff = applyBandpass(breathRaw, sr, 2400, 1.5);

  const dry = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    dry[i] = formants[i] + snoutPuff[i] * 0.72;
  }

  const cleanDry = applyOnePoleHighpass(dry, sr, 180);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 14, gain: 0.19},
      {ms: 32, gain: 0.11},
    ],
    3400,
  );
  return normalizeAndFadeTail(withRoom, 0.9, 1050);
}

function encodeWavBuffer(samples) {
  const dataSize = samples.length * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0, 'ascii');
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8, 'ascii');
  buf.write('fmt ', 12, 'ascii');
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36, 'ascii');
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    const int16 = s < 0 ? Math.round(s * 32768) : Math.round(s * 32767);
    buf.writeInt16LE(int16, 44 + i * 2);
  }
  return buf;
}

fs.mkdirSync(OUT_DIR, {recursive: true});

const specs = [
  {name: 'sfx_step_tile_1f.wav', render: renderStepTile1f},
  {name: 'sfx_step_water_b1.wav', render: renderStepWaterB1},
  {name: 'sfx_step_ice_b2.wav', render: renderStepIceB2},
  {name: 'sfx_stealth_toggle.wav', render: renderStealthToggle},
  {name: 'sfx_marcus_melee_grunt.wav', render: renderMarcusMeleeGrunt},
  {name: 'sfx_marcus_hurt.wav', render: renderMarcusHurt},
  {name: 'sfx_marcus_down.wav', render: renderMarcusDown},
  {name: 'sfx_elena_melee_effort.wav', render: renderElenaMeleeEffort},
  {name: 'sfx_elena_hurt.wav', render: renderElenaHurt},
  {name: 'sfx_elena_down.wav', render: renderElenaDown},
  {name: 'sfx_heartbeat_danger.wav', render: renderHeartbeatDanger},
  {name: 'sfx_shiba_alert_bark.wav', render: renderShibaAlertBark},
];

for (const spec of specs) {
  const samples = spec.render();
  const wav = encodeWavBuffer(samples);
  const outPath = path.join(OUT_DIR, spec.name);
  fs.writeFileSync(outPath, wav);
  const headerRiff = wav.toString('ascii', 0, 4);
  const headerWave = wav.toString('ascii', 8, 12);
  console.log(
    `[SFX-06] Wrote ${spec.name} (${wav.length} bytes, ${samples.length} samples, ${headerRiff}/${headerWave})`,
  );
}
