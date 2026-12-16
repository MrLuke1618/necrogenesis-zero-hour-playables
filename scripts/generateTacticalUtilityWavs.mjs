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
    const fc = Math.max(
      40,
      Math.min(sampleRate * 0.42, freqAtSec(i / sampleRate)),
    );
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

function normalizeAndFadeTail(buf, targetPeak = 0.91, fadeTailSamples = 1400) {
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

function renderBottleShatter() {
  const n = 24255; // 0.55s @ 44100 Hz
  const rng = createRng(5501001);

  const impactRaw = new Float32Array(n);
  const gritRaw = new Float32Array(n);
  const shardA = new Float32Array(n);
  const shardB = new Float32Array(n);
  const shardC = new Float32Array(n);
  const shardD = new Float32Array(n);
  const neckBounceRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0005 ? t / 0.0005 : 1.0;

    impactRaw[i] = wn * atk * Math.exp(-t / 0.011);

    if (t >= 0.012 && t <= 0.36) {
      const tg = t - 0.012;
      const density = rng() < 0.28 ? 1.0 : 0.22;
      gritRaw[i] = wn * density * Math.exp(-tg / 0.115);
    }

    if (t >= 0.115 && t <= 0.155) {
      neckBounceRaw[i] += wn * Math.exp(-(t - 0.115) / 0.007);
    }
    if (t >= 0.215 && t <= 0.25) {
      neckBounceRaw[i] += wn * 0.65 * Math.exp(-(t - 0.215) / 0.006);
    }
  }

  const shardScheduleSec = [
    0.016, 0.022, 0.029, 0.037, 0.045, 0.054, 0.064, 0.076, 0.089, 0.104,
    0.121, 0.138, 0.157, 0.178, 0.201, 0.226, 0.254, 0.285, 0.318, 0.354,
    0.392, 0.432, 0.474,
  ];
  for (let sIdx = 0; sIdx < shardScheduleSec.length; sIdx++) {
    const t0 = shardScheduleSec[sIdx] + (rng() - 0.5) * 0.004;
    const startIdx = Math.max(0, Math.floor(t0 * SAMPLE_RATE));
    const burstLen = Math.floor((0.0014 + rng() * 0.0022) * SAMPLE_RATE);
    const amp = (0.72 + rng() * 0.52) * Math.exp(-sIdx / 12.5);
    const tgt =
      sIdx % 4 === 0
        ? shardA
        : sIdx % 4 === 1
          ? shardB
          : sIdx % 4 === 2
            ? shardC
            : shardD;
    for (let k = 0; k < burstLen && startIdx + k < n; k++) {
      const wn = rng() * 2 - 1;
      tgt[startIdx + k] +=
        wn * amp * Math.exp(-k / Math.max(6, burstLen * 0.35));
    }
  }

  const crunchMid = applyBandpass(impactRaw, SAMPLE_RATE, 2450, 1.3);
  const crunchHi = applyBandpass(impactRaw, SAMPLE_RATE, 5200, 1.5);
  const gritScatter = applyBandpass(gritRaw, SAMPLE_RATE, 4600, 2.0);
  const neckRim = applyBandpass(neckBounceRaw, SAMPLE_RATE, 2980, 14.0);

  const tinkle3k1 = applyBandpass(shardA, SAMPLE_RATE, 3140, 16.0);
  const tinkle4k0 = applyBandpass(shardB, SAMPLE_RATE, 3980, 18.0);
  const tinkle4k9 = applyBandpass(shardC, SAMPLE_RATE, 4920, 20.0);
  const tinkle5k8 = applyBandpass(shardD, SAMPLE_RATE, 5840, 22.0);
  const tinkle6k9 = applyBandpass(shardA, SAMPLE_RATE, 6920, 24.0);
  const tinkle8k1 = applyBandpass(shardB, SAMPLE_RATE, 8140, 25.0);

  const dry = new Float32Array(n);
  let phBody = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const fBody = 82 + 260 * Math.exp(-t / 0.008);
    phBody += (2 * Math.PI * fBody) / SAMPLE_RATE;
    const impactBody = Math.sin(phBody) * Math.exp(-t / 0.015) * 0.42;

    dry[i] =
      impactBody +
      impactRaw[i] * 0.35 +
      crunchMid[i] * 1.3 +
      crunchHi[i] * 1.15 +
      gritScatter[i] * 0.95 +
      neckRim[i] * 1.35 +
      tinkle3k1[i] * 2.25 +
      tinkle4k0[i] * 2.35 +
      tinkle4k9[i] * 2.3 +
      tinkle5k8[i] * 2.15 +
      tinkle6k9[i] * 1.9 +
      tinkle8k1[i] * 1.55;
  }

  const cleanDry = applyOnePoleHighpass(dry, SAMPLE_RATE, 150);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    SAMPLE_RATE,
    [
      {ms: 17, gain: 0.25},
      {ms: 36, gain: 0.17},
      {ms: 63, gain: 0.11},
      {ms: 98, gain: 0.062},
    ],
    4600,
  );
  return normalizeAndFadeTail(withRoom, 0.91, 1650);
}

function renderGrenadeBlast() {
  const n = 33075; // 0.75s @ 44100 Hz
  const rng = createRng(7502002);

  const transientRaw = new Float32Array(n);
  const roarRaw = new Float32Array(n);
  const whizRawA = new Float32Array(n);
  const whizRawB = new Float32Array(n);
  const debrisRaw = new Float32Array(n);
  const rumbleRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0012 ? t / 0.0012 : 1.0;

    transientRaw[i] = wn * atk * Math.exp(-t / 0.014);
    roarRaw[i] = wn * atk * Math.exp(-t / 0.095);
    rumbleRaw[i] = wn * Math.exp(-Math.max(0, t - 0.015) / 0.23);

    if (t >= 0.032 && t <= 0.24) {
      whizRawA[i] = wn * Math.sin(((t - 0.032) / 0.208) * Math.PI);
    }
    if (t >= 0.075 && t <= 0.34) {
      whizRawB[i] = wn * Math.sin(((t - 0.075) / 0.265) * Math.PI);
    }
  }

  const debrisTimesSec = [
    0.045, 0.068, 0.092, 0.118, 0.145, 0.176, 0.208, 0.242, 0.282, 0.326,
    0.372,
  ];
  for (let d = 0; d < debrisTimesSec.length; d++) {
    const startIdx = Math.floor(debrisTimesSec[d] * SAMPLE_RATE);
    const len = Math.floor((0.0022 + rng() * 0.0035) * SAMPLE_RATE);
    const amp = (0.75 + rng() * 0.45) * Math.exp(-d / 5.5);
    for (let k = 0; k < len && startIdx + k < n; k++) {
      debrisRaw[startIdx + k] +=
        (rng() * 2 - 1) * amp * Math.exp(-k / Math.max(8, len * 0.4));
    }
  }

  const snapCrack = applyBandpass(transientRaw, SAMPLE_RATE, 2400, 1.0);
  const propellantMid = applyOnePoleLowpass(roarRaw, SAMPLE_RATE, 2400, 220);
  const shrapnelWhizA = applyCurveBandpass(whizRawA, SAMPLE_RATE, 4.6, (t) => {
    const u = Math.max(0, Math.min(1, (t - 0.032) / 0.208));
    return 4400 * Math.pow(1350 / 4400, u);
  });
  const shrapnelWhizB = applyCurveBandpass(whizRawB, SAMPLE_RATE, 5.2, (t) => {
    const u = Math.max(0, Math.min(1, (t - 0.075) / 0.265));
    return 5900 * Math.pow(1850 / 5900, u);
  });
  const debrisPingA = applyBandpass(debrisRaw, SAMPLE_RATE, 2750, 12.0);
  const debrisPingB = applyBandpass(debrisRaw, SAMPLE_RATE, 4380, 14.0);
  const debrisCrunch = applyBandpass(debrisRaw, SAMPLE_RATE, 1350, 1.8);
  const hallRumble = applyOnePoleLowpass(rumbleRaw, SAMPLE_RATE, 240, 75);

  const dry = new Float32Array(n);
  let phSub = 0;
  let phPunch = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const atk = t < 0.0014 ? t / 0.0014 : 1.0;

    const subFreq = 26 + 69 * Math.exp(-t / 0.068);
    phSub += (2 * Math.PI * subFreq) / SAMPLE_RATE;
    const subWave = Math.sin(phSub) * atk * Math.exp(-t / 0.195);

    const punchFreq = 58 + 145 * Math.exp(-t / 0.025);
    phPunch += (2 * Math.PI * punchFreq) / SAMPLE_RATE;
    const punchWave =
      (Math.sin(phPunch) * 0.78 + Math.sin(phPunch * 1.98) * 0.22) *
      atk *
      Math.exp(-t / 0.085);

    const blastCore = softClip(
      subWave * 1.45 +
        punchWave * 1.15 +
        propellantMid[i] * 1.65 +
        snapCrack[i] * 1.25,
      1.65,
    );

    dry[i] =
      blastCore * 0.92 +
      hallRumble[i] * 1.55 +
      shrapnelWhizA[i] * 1.1 +
      shrapnelWhizB[i] * 0.95 +
      debrisPingA[i] * 1.35 +
      debrisPingB[i] * 1.15 +
      debrisCrunch[i] * 1.1;
  }

  const withHall = applyConcreteRoomTail(
    dry,
    SAMPLE_RATE,
    [
      {ms: 24, gain: 0.34},
      {ms: 53, gain: 0.27},
      {ms: 89, gain: 0.2},
      {ms: 138, gain: 0.14},
      {ms: 198, gain: 0.085},
      {ms: 268, gain: 0.045},
    ],
    1850,
  );
  return normalizeAndFadeTail(withHall, 0.94, 2400);
}

function renderSnareSnap() {
  const n = 22050; // 0.50s @ 44100 Hz
  const rng = createRng(5003003);

  const clampRaw = new Float32Array(n);
  const wireWhipRaw = new Float32Array(n);
  const arcBedRaw = new Float32Array(n);
  const sparkExcA = new Float32Array(n);
  const sparkExcB = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const wn = rng() * 2 - 1;

    if (t <= 0.055) {
      const atk = t < 0.0006 ? t / 0.0006 : 1.0;
      clampRaw[i] = wn * atk * Math.exp(-t / 0.011);
    }

    if (t >= 0.012 && t <= 0.095) {
      const tw = t - 0.012;
      wireWhipRaw[i] =
        wn *
        Math.sin(Math.min(1, tw / 0.075) * Math.PI) *
        Math.exp(-tw / 0.032);
    }

    if (t >= 0.088 && t <= 0.485) {
      const ta = t - 0.088;
      const atkA = ta < 0.004 ? ta / 0.004 : 1.0;
      const sputter = 0.55 + 0.45 * Math.sin(ta * 220) * Math.cos(ta * 96);
      arcBedRaw[i] = wn * atkA * sputter * Math.exp(-ta / 0.165);
    }
  }

  const arcTimes = [];
  let cursor = 0.092;
  while (cursor < 0.455) {
    arcTimes.push(cursor);
    cursor += 0.009 + rng() * 0.022;
  }
  for (let a = 0; a < arcTimes.length; a++) {
    const startIdx = Math.floor(arcTimes[a] * SAMPLE_RATE);
    const len = Math.floor((0.0014 + rng() * 0.0022) * SAMPLE_RATE);
    const amp =
      (0.75 + rng() * 0.55) * Math.exp(-(arcTimes[a] - 0.09) / 0.22);
    const tgt = a % 2 === 0 ? sparkExcA : sparkExcB;
    for (let k = 0; k < len && startIdx + k < n; k++) {
      tgt[startIdx + k] +=
        (rng() * 2 - 1) * amp * Math.exp(-k / Math.max(6, len * 0.34));
    }
  }

  const clampMid = applyBandpass(clampRaw, SAMPLE_RATE, 1580, 1.8);
  const clampClack = applyBandpass(clampRaw, SAMPLE_RATE, 3240, 3.0);
  const wireWhip = applyCurveBandpass(wireWhipRaw, SAMPLE_RATE, 2.4, (t) => {
    const u = Math.max(0, Math.min(1, (t - 0.012) / 0.078));
    if (u < 0.4) return 1650 * Math.pow(4600 / 1650, u / 0.4);
    return 4600 * Math.pow(1250 / 4600, (u - 0.4) / 0.6);
  });

  const spark2k3 = applyBandpass(sparkExcA, SAMPLE_RATE, 2350, 3.3);
  const spark3k7 = applyBandpass(sparkExcB, SAMPLE_RATE, 3720, 3.8);
  const spark5k4 = applyBandpass(sparkExcA, SAMPLE_RATE, 5420, 4.2);
  const spark6k8 = applyBandpass(sparkExcB, SAMPLE_RATE, 6780, 4.5);
  const arcPlasma = applyCurveBandpass(arcBedRaw, SAMPLE_RATE, 1.35, (t) => {
    const u = Math.max(0, Math.min(1, (t - 0.088) / 0.38));
    return 4300 * Math.pow(1850 / 4300, u);
  });

  const dry = new Float32Array(n);
  let phClamp = 0;
  let phWire = 0;
  let phHum = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;

    const fClamp = 62 + 168 * Math.exp(-t / 0.012);
    phClamp += (2 * Math.PI * fClamp) / SAMPLE_RATE;
    const clampBody =
      t <= 0.065
        ? Math.sin(phClamp) *
          (t < 0.001 ? t / 0.001 : 1) *
          Math.exp(-t / 0.018) *
          0.88
        : 0;

    let wireTwang = 0;
    if (t >= 0.015 && t <= 0.11) {
      const tw = t - 0.015;
      phWire +=
        (2 * Math.PI * (640 - 180 * Math.min(1, tw / 0.08))) / SAMPLE_RATE;
      wireTwang = Math.sin(phWire) * Math.exp(-tw / 0.028) * 0.24;
    }

    let arcHum = 0;
    if (t >= 0.088) {
      const ta = t - 0.088;
      phHum += (2 * Math.PI * 60) / SAMPLE_RATE;
      const envHum =
        (ta < 0.005 ? ta / 0.005 : 1.0) * Math.exp(-ta / 0.185);
      const gate = 0.65 + 0.35 * Math.sin(ta * 170);
      const humRaw =
        Math.sin(phHum) * 0.45 +
        Math.sin(phHum * 2) * 0.72 +
        Math.sin(phHum * 3) * 0.36 +
        Math.sin(phHum * 4) * 0.22;
      arcHum = softClip(humRaw, 1.4) * envHum * gate * 0.52;
    }

    dry[i] =
      clampBody +
      clampMid[i] * 1.45 +
      clampClack[i] * 1.35 +
      wireWhip[i] * 1.5 +
      wireTwang +
      arcHum +
      spark2k3[i] * 1.6 +
      spark3k7[i] * 1.85 +
      spark5k4[i] * 1.7 +
      spark6k8[i] * 1.45 +
      arcPlasma[i] * 1.05;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    SAMPLE_RATE,
    [
      {ms: 16, gain: 0.24},
      {ms: 37, gain: 0.15},
      {ms: 68, gain: 0.085},
    ],
    3400,
  );
  return normalizeAndFadeTail(withRoom, 0.92, 1600);
}

function renderHealSpray() {
  const n = 19845; // 0.45s @ 44100 Hz
  const rng = createRng(4504004);

  const capClickRaw = new Float32Array(n);
  const mistBodyRaw = new Float32Array(n);
  const mistFineRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const wn = rng() * 2 - 1;

    if (t <= 0.018) {
      capClickRaw[i] = wn * Math.exp(-t / 0.0045);
    }

    const rise = Math.min(1, t / 0.022);
    const bodyDecay = t < 0.24 ? 1.0 : Math.exp(-(t - 0.24) / 0.085);
    const fineDecay = t < 0.2 ? 1.0 : Math.exp(-(t - 0.2) / 0.095);
    mistBodyRaw[i] = wn * rise * bodyDecay;
    mistFineRaw[i] = wn * rise * fineDecay;
  }

  const nozzleClick = applyBandpass(capClickRaw, SAMPLE_RATE, 2150, 2.2);
  const aerosolMid = applyCurveBandpass(mistBodyRaw, SAMPLE_RATE, 1.05, (t) => {
    const u = Math.min(1, t / 0.42);
    return 2400 + 2100 * Math.sin(u * Math.PI * 0.65);
  });
  const aerosolAir = applyCurveBandpass(mistFineRaw, SAMPLE_RATE, 1.2, (t) => {
    const u = Math.min(1, t / 0.42);
    return 5650 - 1850 * u;
  });

  const dry = new Float32Array(n);
  let phC5 = 0;
  let phE5 = 0;
  let phG5 = 0;
  let phPress = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;

    phPress +=
      (2 * Math.PI * (140 - 65 * Math.min(1, t / 0.04))) / SAMPLE_RATE;
    const pressThump = Math.sin(phPress) * Math.exp(-t / 0.018) * 0.18;

    const swell = (startSec, peakSec, decaySec) => {
      if (t < startSec) return 0;
      const dt = t - startSec;
      const atk =
        dt < peakSec
          ? 0.5 * (1 - Math.cos((Math.PI * dt) / peakSec))
          : 1.0;
      const dec =
        dt < peakSec ? 1.0 : Math.exp(-(dt - peakSec) / decaySec);
      return atk * dec;
    };

    phC5 += (2 * Math.PI * 523.25) / SAMPLE_RATE;
    phE5 += (2 * Math.PI * 659.25) / SAMPLE_RATE;
    phG5 += (2 * Math.PI * 783.99) / SAMPLE_RATE;

    const envC5 = swell(0.012, 0.042, 0.21);
    const envE5 = swell(0.046, 0.042, 0.21);
    const envG5 = swell(0.082, 0.045, 0.23);

    const toneC5 =
      (Math.sin(phC5) * 0.86 + Math.sin(phC5 * 2) * 0.14) * envC5 * 0.34;
    const toneE5 =
      (Math.sin(phE5) * 0.86 + Math.sin(phE5 * 2) * 0.14) * envE5 * 0.3;
    const toneG5 =
      (Math.sin(phG5) * 0.88 + Math.sin(phG5 * 2) * 0.12) * envG5 * 0.32;

    dry[i] =
      pressThump +
      nozzleClick[i] * 0.9 +
      aerosolMid[i] * 1.15 +
      aerosolAir[i] * 0.92 +
      toneC5 +
      toneE5 +
      toneG5;
  }

  const cleanDry = applyOnePoleHighpass(dry, SAMPLE_RATE, 90);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    SAMPLE_RATE,
    [
      {ms: 18, gain: 0.2},
      {ms: 41, gain: 0.13},
      {ms: 72, gain: 0.075},
    ],
    3800,
  );
  return normalizeAndFadeTail(withRoom, 0.88, 1800);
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
  {name: 'sfx_bottle_shatter.wav', render: renderBottleShatter},
  {name: 'sfx_grenade_blast.wav', render: renderGrenadeBlast},
  {name: 'sfx_snare_snap.wav', render: renderSnareSnap},
  {name: 'sfx_heal_spray.wav', render: renderHealSpray},
];

for (const spec of specs) {
  const samples = spec.render();
  const wav = encodeWavBuffer(samples);
  const outPath = path.join(OUT_DIR, spec.name);
  fs.writeFileSync(outPath, wav);
  const headerRiff = wav.toString('ascii', 0, 4);
  const headerWave = wav.toString('ascii', 8, 12);
  console.log(
    `[SFX-05] Wrote ${spec.name} (${wav.length} bytes, ${samples.length} samples, ${headerRiff}/${headerWave})`,
  );
}
