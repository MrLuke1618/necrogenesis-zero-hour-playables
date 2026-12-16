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
      Math.max(0.005, (2 * Math.PI * fc) / (2 * Math.PI * fc + sampleRate)),
    );
    y = y + alpha * (input[i] - y);
    out[i] = y;
  }
  return out;
}

function applyOnePoleHighpass(input, sampleRate, cutoffHz) {
  const out = new Float32Array(input.length);
  const rc = 1 / (2 * Math.PI * Math.max(20, cutoffHz));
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
    Math.max(260, wetCutoffHz * 0.25),
  );
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = dry[i] + wetFiltered[i];
  }
  return out;
}

function normalizeAndFadeTail(buf, targetPeak = 0.9, fadeTailSamples = 950) {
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
    let s = softClip(buf[i] * scale, 1.08);
    if (i >= fadeStart) {
      const u = (i - fadeStart) / Math.max(1, n - fadeStart);
      s *= 0.5 * (1 + Math.cos(Math.PI * u));
    }
    buf[i] = Math.max(-1, Math.min(1, s));
  }
  return buf;
}

function renderKnifeSlash() {
  const n = 8820; // 0.20s @ 44100 Hz
  const rng = createRng(4102001);
  const airRaw = new Float32Array(n);
  const clothRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const wn = rng() * 2 - 1;
    const rise = Math.min(1, t / 0.032);
    const fall = Math.exp(-Math.max(0, t - 0.032) / 0.044);
    airRaw[i] = wn * rise * fall;
    if (t >= 0.01 && t <= 0.055) {
      clothRaw[i] = wn * Math.exp(-(t - 0.01) / 0.0085);
    }
  }

  const mainWhoosh = applyCurveBandpass(airRaw, SAMPLE_RATE, 1.35, (t) => {
    if (t < 0.065) {
      return 650 * Math.pow(2400 / 650, t / 0.065);
    }
    return 2400 * Math.pow(900 / 2400, Math.min(1, (t - 0.065) / 0.125));
  });
  const edgeShear = applyCurveBandpass(airRaw, SAMPLE_RATE, 1.9, (t) => {
    if (t < 0.06) {
      return 1800 * Math.pow(4200 / 1800, t / 0.06);
    }
    return 4200 * Math.pow(1600 / 4200, Math.min(1, (t - 0.06) / 0.13));
  });

  const steelShimmerA = applyBandpass(airRaw, SAMPLE_RATE, 3240, 8.0);
  const steelShimmerB = applyBandpass(airRaw, SAMPLE_RATE, 4920, 9.0);
  const clothSnapMid = applyBandpass(clothRaw, SAMPLE_RATE, 960, 1.6);
  const clothSnapHi = applyBandpass(clothRaw, SAMPLE_RATE, 2150, 2.2);

  const dry = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    dry[i] =
      mainWhoosh[i] * 1.95 +
      edgeShear[i] * 1.35 +
      steelShimmerA[i] * 0.42 +
      steelShimmerB[i] * 0.34 +
      clothSnapMid[i] * 0.85 +
      clothSnapHi[i] * 0.55;
  }

  const cleanDry = applyOnePoleHighpass(dry, SAMPLE_RATE, 140);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    SAMPLE_RATE,
    [
      {ms: 11, gain: 0.15},
      {ms: 25, gain: 0.075},
    ],
    2800,
  );
  return normalizeAndFadeTail(withRoom, 0.88, 720);
}

function renderKnifeHit() {
  const n = 11025; // 0.25s @ 44100 Hz
  const rng = createRng(4102502);
  const slashRaw = new Float32Array(n);
  const squishRaw = new Float32Array(n);
  const gritRaw = new Float32Array(n);

  const gritTimes = [0.004, 0.01, 0.017, 0.025, 0.036, 0.049, 0.062];
  for (let g = 0; g < gritTimes.length; g++) {
    const startIdx = Math.floor(gritTimes[g] * SAMPLE_RATE);
    const len = Math.floor((0.002 + rng() * 0.003) * SAMPLE_RATE);
    const amp = (0.7 + rng() * 0.4) * Math.exp(-g / 4.0);
    for (let k = 0; k < len && startIdx + k < n; k++) {
      gritRaw[startIdx + k] +=
        (rng() * 2 - 1) * amp * Math.exp(-k / Math.max(8, len * 0.4));
    }
  }

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0007 ? t / 0.0007 : 1.0;
    slashRaw[i] = wn * atk * Math.exp(-t / 0.011);
    squishRaw[i] = wn * atk * Math.exp(-t / 0.032);
  }

  const slashEdge = applyBandpass(slashRaw, SAMPLE_RATE, 2450, 1.2);
  const slashAir = applyBandpass(slashRaw, SAMPLE_RATE, 4650, 1.3);
  const wetSquish = applyCurveBandpass(squishRaw, SAMPLE_RATE, 1.4, (t) => {
    return 1450 * Math.pow(420 / 1450, Math.min(1, t / 0.065));
  });
  const gritMid = applyBandpass(gritRaw, SAMPLE_RATE, 1850, 2.2);
  const gritHi = applyBandpass(gritRaw, SAMPLE_RATE, 3550, 2.5);

  const dry = new Float32Array(n);
  let phBody = 0;
  let phSub = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const atk = t < 0.0012 ? t / 0.0012 : 1.0;
    const bodyFreq = 42 + 123 * Math.exp(-t / 0.026);
    phBody += (2 * Math.PI * bodyFreq) / SAMPLE_RATE;
    const bodySig =
      (Math.sin(phBody) * 0.8 + Math.sin(phBody * 1.98) * 0.2) *
      atk *
      Math.exp(-t / 0.056);

    const subFreq = 32 + 52 * Math.exp(-t / 0.035);
    phSub += (2 * Math.PI * subFreq) / SAMPLE_RATE;
    const subSig = Math.sin(phSub) * atk * Math.exp(-t / 0.072) * 0.58;

    dry[i] =
      bodySig * 1.08 +
      subSig +
      slashEdge[i] * 1.45 +
      slashAir[i] * 0.95 +
      wetSquish[i] * 1.55 +
      gritMid[i] * 1.25 +
      gritHi[i] * 1.05;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    SAMPLE_RATE,
    [
      {ms: 15, gain: 0.22},
      {ms: 33, gain: 0.13},
      {ms: 58, gain: 0.065},
    ],
    2200,
  );
  return normalizeAndFadeTail(withRoom, 0.92, 950);
}

function renderBatonSwing() {
  const n = 9702; // 0.22s @ 44100 Hz
  const rng = createRng(4102203);
  const heavyAirRaw = new Float32Array(n);
  const wakeAirRaw = new Float32Array(n);
  const gripRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const wn = rng() * 2 - 1;
    const rise = Math.min(1, t / 0.044);
    const fall = Math.exp(-Math.max(0, t - 0.044) / 0.054);
    heavyAirRaw[i] = wn * rise * fall;
    wakeAirRaw[i] = wn * rise * Math.exp(-Math.max(0, t - 0.04) / 0.048);
    if (t >= 0.008 && t <= 0.048) {
      gripRaw[i] = wn * Math.exp(-(t - 0.008) / 0.008);
    }
  }

  const midBassSwoosh = applyCurveBandpass(heavyAirRaw, SAMPLE_RATE, 1.2, (t) => {
    if (t < 0.075) {
      return 260 * Math.pow(620 / 260, t / 0.075);
    }
    return 620 * Math.pow(220 / 620, Math.min(1, (t - 0.075) / 0.135));
  });
  const shaftWake = applyCurveBandpass(wakeAirRaw, SAMPLE_RATE, 1.35, (t) => {
    if (t < 0.072) {
      return 520 * Math.pow(1250 / 520, t / 0.072);
    }
    return 1250 * Math.pow(420 / 1250, Math.min(1, (t - 0.072) / 0.135));
  });
  const gripSnap = applyBandpass(gripRaw, SAMPLE_RATE, 880, 1.7);

  const dry = new Float32Array(n);
  let phCap = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const swingBell = Math.sin(Math.min(1, t / 0.19) * Math.PI);
    const capPitch = 118 + 26 * swingBell;
    phCap += (2 * Math.PI * capPitch) / SAMPLE_RATE;
    const capHum =
      (Math.sin(phCap) * 0.55 +
        Math.sin(phCap * 2.0) * 0.32 +
        Math.sin(phCap * 3.0) * 0.13) *
      swingBell *
      0.16;

    dry[i] =
      midBassSwoosh[i] * 2.15 +
      shaftWake[i] * 1.25 +
      gripSnap[i] * 0.65 +
      capHum;
  }

  const cleanDry = applyOnePoleHighpass(dry, SAMPLE_RATE, 75);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    SAMPLE_RATE,
    [
      {ms: 13, gain: 0.18},
      {ms: 29, gain: 0.09},
    ],
    2200,
  );
  return normalizeAndFadeTail(withRoom, 0.88, 820);
}

function renderBatonShock() {
  const n = 17640; // 0.40s @ 44100 Hz
  const rng = createRng(4104004);
  const impactRaw = new Float32Array(n);
  const arcExcA = new Float32Array(n);
  const arcExcB = new Float32Array(n);
  const arcBedRaw = new Float32Array(n);

  const arcTimes = [];
  let cursor = 0.003;
  while (cursor < 0.355) {
    arcTimes.push(cursor);
    cursor += 0.0075 + rng() * 0.019;
  }

  for (let p = 0; p < arcTimes.length; p++) {
    const startIdx = Math.floor(arcTimes[p] * SAMPLE_RATE);
    const len = Math.floor((0.0012 + rng() * 0.0022) * SAMPLE_RATE);
    const amp = (0.72 + rng() * 0.55) * Math.exp(-arcTimes[p] / 0.22);
    const tgt = p % 2 === 0 ? arcExcA : arcExcB;
    for (let k = 0; k < len && startIdx + k < n; k++) {
      const wn = rng() * 2 - 1;
      tgt[startIdx + k] += wn * amp * Math.exp(-k / Math.max(6, len * 0.32));
    }
  }

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0008 ? t / 0.0008 : 1.0;
    impactRaw[i] = wn * atk * Math.exp(-t / 0.011);
    const flutter = 0.55 + 0.45 * Math.sin(t * 210) * Math.cos(t * 95);
    arcBedRaw[i] = wn * atk * flutter * Math.exp(-t / 0.145);
  }

  const impactSnap = applyBandpass(impactRaw, SAMPLE_RATE, 960, 1.3);
  const impactCrack = applyBandpass(impactRaw, SAMPLE_RATE, 2450, 1.6);
  const spark2k3 = applyBandpass(arcExcA, SAMPLE_RATE, 2320, 3.2);
  const spark3k6 = applyBandpass(arcExcB, SAMPLE_RATE, 3620, 3.6);
  const spark5k1 = applyBandpass(arcExcA, SAMPLE_RATE, 5120, 4.0);
  const spark6k7 = applyBandpass(arcExcB, SAMPLE_RATE, 6720, 4.2);
  const plasmaBed = applyCurveBandpass(arcBedRaw, SAMPLE_RATE, 1.25, (t) => {
    return 4600 * Math.pow(1900 / 4600, Math.min(1, t / 0.36));
  });

  const dry = new Float32Array(n);
  let phThud = 0;
  let phBuzz = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const atk = t < 0.0012 ? t / 0.0012 : 1.0;
    const thudFreq = 44 + 138 * Math.exp(-t / 0.016);
    phThud += (2 * Math.PI * thudFreq) / SAMPLE_RATE;
    const thudSig =
      (Math.sin(phThud) * 0.8 + Math.sin(phThud * 1.95) * 0.2) *
      atk *
      Math.exp(-t / 0.036);

    phBuzz += (2 * Math.PI * 60) / SAMPLE_RATE;
    const buzzEnv = atk * Math.exp(-Math.max(0, t - 0.01) / 0.175);
    const gate = 0.65 + 0.35 * Math.sin(t * 175);
    const transformerRaw =
      Math.sin(phBuzz) * 0.45 +
      Math.sin(phBuzz * 2) * 0.72 +
      Math.sin(phBuzz * 3) * 0.38 +
      Math.sin(phBuzz * 4) * 0.24 +
      Math.sin(phBuzz * 5) * 0.14;
    const transformerBuzz =
      softClip(transformerRaw, 1.45) * buzzEnv * gate * 0.56;

    dry[i] =
      thudSig * 1.05 +
      impactSnap[i] * 1.2 +
      impactCrack[i] * 1.05 +
      transformerBuzz +
      spark2k3[i] * 1.65 +
      spark3k6[i] * 1.85 +
      spark5k1[i] * 1.7 +
      spark6k7[i] * 1.45 +
      plasmaBed[i] * 1.05;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    SAMPLE_RATE,
    [
      {ms: 18, gain: 0.25},
      {ms: 41, gain: 0.17},
      {ms: 74, gain: 0.095},
    ],
    3600,
  );
  return normalizeAndFadeTail(withRoom, 0.92, 1450);
}

function renderArmorRicochet() {
  const n = 13230; // 0.30s @ 44100 Hz
  const rng = createRng(4103005);
  const strikeRaw = new Float32Array(n);
  const scrapeRaw = new Float32Array(n);
  const sparkRaw = new Float32Array(n);

  const sparkOffsets = [0.008, 0.019, 0.032, 0.048, 0.068];
  for (let sIdx = 0; sIdx < sparkOffsets.length; sIdx++) {
    const startIdx = Math.floor(sparkOffsets[sIdx] * SAMPLE_RATE);
    const len = Math.floor((0.0016 + rng() * 0.0022) * SAMPLE_RATE);
    const amp = (0.65 + rng() * 0.4) * Math.exp(-sIdx / 3.0);
    for (let k = 0; k < len && startIdx + k < n; k++) {
      sparkRaw[startIdx + k] +=
        (rng() * 2 - 1) * amp * Math.exp(-k / Math.max(6, len * 0.35));
    }
  }

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0005 ? t / 0.0005 : 1.0;
    strikeRaw[i] = wn * atk * Math.exp(-t / 0.007);
    scrapeRaw[i] = wn * atk * Math.exp(-t / 0.017);
  }

  const strikeCrack = applyBandpass(strikeRaw, SAMPLE_RATE, 2950, 1.5);
  const scrapeSweep = applyCurveBandpass(scrapeRaw, SAMPLE_RATE, 1.8, (t) => {
    return 3600 + 2900 * Math.min(1, t / 0.045);
  });
  const sparkCrackle = applyBandpass(sparkRaw, SAMPLE_RATE, 5400, 3.0);

  const mode2150 = applyBandpass(strikeRaw, SAMPLE_RATE, 2150, 28);
  const mode3420 = applyBandpass(strikeRaw, SAMPLE_RATE, 3420, 34);
  const mode4880 = applyBandpass(strikeRaw, SAMPLE_RATE, 4880, 38);

  const dry = new Float32Array(n);
  let phPlate = 0;
  let phM1 = 0;
  let phM2 = 0;
  let phM3 = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const atk = t < 0.0008 ? t / 0.0008 : 1.0;

    const plateFreq = 180 + 440 * Math.exp(-t / 0.009);
    phPlate += (2 * Math.PI * plateFreq) / SAMPLE_RATE;
    const plateImpact = Math.sin(phPlate) * atk * Math.exp(-t / 0.018) * 0.42;

    phM1 += (2 * Math.PI * 2150) / SAMPLE_RATE;
    phM2 += (2 * Math.PI * 3420) / SAMPLE_RATE;
    phM3 += (2 * Math.PI * 4880) / SAMPLE_RATE;
    const ringEnv = 1 - Math.exp(-t / 0.0012);
    const alloyRing =
      ringEnv *
      (Math.sin(phM1) * 0.34 * Math.exp(-t / 0.095) +
        Math.sin(phM2) * 0.25 * Math.exp(-t / 0.072) +
        Math.sin(phM3) * 0.16 * Math.exp(-t / 0.048));

    dry[i] =
      plateImpact +
      strikeCrack[i] * 1.4 +
      scrapeSweep[i] * 1.55 +
      sparkCrackle[i] * 1.45 +
      mode2150[i] * 2.2 +
      mode3420[i] * 1.85 +
      mode4880[i] * 1.5 +
      alloyRing;
  }

  const cleanDry = applyOnePoleHighpass(dry, SAMPLE_RATE, 180);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    SAMPLE_RATE,
    [
      {ms: 16, gain: 0.24},
      {ms: 36, gain: 0.15},
      {ms: 66, gain: 0.08},
    ],
    4400,
  );
  return normalizeAndFadeTail(withRoom, 0.91, 1100);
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
  {name: 'sfx_knife_slash.wav', render: renderKnifeSlash},
  {name: 'sfx_knife_hit.wav', render: renderKnifeHit},
  {name: 'sfx_baton_swing.wav', render: renderBatonSwing},
  {name: 'sfx_baton_shock.wav', render: renderBatonShock},
  {name: 'sfx_armor_ricochet.wav', render: renderArmorRicochet},
];

for (const spec of specs) {
  const samples = spec.render();
  const wav = encodeWavBuffer(samples);
  const outPath = path.join(OUT_DIR, spec.name);
  fs.writeFileSync(outPath, wav);
  const headerRiff = wav.toString('ascii', 0, 4);
  const headerWave = wav.toString('ascii', 8, 12);
  console.log(
    `[SFX-04] Wrote ${spec.name} (${wav.length} bytes, ${samples.length} samples, ${headerRiff}/${headerWave})`,
  );
}
