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

function applySweptBandpass(
  input,
  sampleRate,
  startHz,
  endHz,
  q,
  tStartSec,
  tEndSec,
) {
  const out = new Float32Array(input.length);
  const span = Math.max(0.001, tEndSec - tStartSec);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < input.length; i++) {
    const t = i / sampleRate;
    const u = Math.max(0, Math.min(1, (t - tStartSec) / span));
    const fc = startHz * Math.pow(endHz / Math.max(20, startHz), u);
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

function normalizeAndFadeTail(buf, targetPeak = 0.9, fadeTailSamples = 1200) {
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

function renderSmgFire() {
  const n = 9702; // 0.22s @ 44100 Hz
  const rng = createRng(9192201);

  const crackRaw = new Float32Array(n);
  const boltRaw = new Float32Array(n);
  const gasTailRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0005 ? t / 0.0005 : 1.0;
    crackRaw[i] = wn * atk * Math.exp(-t / 0.0065);
    if (t >= 0.0155 && t <= 0.048) {
      const tb = t - 0.016;
      if (tb >= 0) boltRaw[i] = wn * Math.exp(-tb / 0.0042);
    }
    gasTailRaw[i] = wn * atk * Math.exp(-Math.max(0, t - 0.002) / 0.028);
  }

  const crackMid = applyBandpass(crackRaw, SAMPLE_RATE, 2350, 1.0);
  const crackAir = applyBandpass(crackRaw, SAMPLE_RATE, 4950, 1.15);
  const boltSnapA = applyBandpass(boltRaw, SAMPLE_RATE, 2850, 2.8);
  const boltSnapB = applyBandpass(boltRaw, SAMPLE_RATE, 4380, 3.1);
  const suppressedGas = applySweptBandpass(
    gasTailRaw,
    SAMPLE_RATE,
    3400,
    720,
    0.9,
    0.002,
    0.14,
  );

  const dryRaw = new Float32Array(n);
  let phThump = 0;
  let phBolt = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const atk = t < 0.0008 ? t / 0.0008 : 1.0;

    const thumpFreq = 148 + 142 * Math.exp(-t / 0.011);
    phThump += (2 * Math.PI * thumpFreq) / SAMPLE_RATE;
    const thumpEnv = atk * Math.exp(-t / 0.02);
    const thumpSig =
      (Math.sin(phThump) * 0.8 + Math.sin(phThump * 1.98) * 0.2) * thumpEnv;

    let boltClick = 0;
    if (t >= 0.016) {
      const tb = t - 0.016;
      phBolt +=
        (2 * Math.PI * (760 - 220 * Math.min(1, tb / 0.01))) / SAMPLE_RATE;
      boltClick =
        (Math.sin(phBolt) * 0.22 +
          boltSnapA[i] * 1.75 +
          boltSnapB[i] * 1.25) *
        Math.exp(-tb / 0.009);
    }

    const transient = softClip(
      crackRaw[i] * 0.8 + crackMid[i] * 1.5 + crackAir[i] * 1.05,
      1.35,
    );

    dryRaw[i] =
      transient * 0.85 +
      thumpSig * 0.92 +
      suppressedGas[i] * 0.82 +
      boltClick * 0.48;
  }

  const dryTight = applyOnePoleHighpass(dryRaw, SAMPLE_RATE, 115);
  const withRoom = applyConcreteRoomTail(
    dryTight,
    SAMPLE_RATE,
    [
      {ms: 11, gain: 0.16},
      {ms: 23, gain: 0.09},
      {ms: 39, gain: 0.04},
    ],
    2200,
  );
  return normalizeAndFadeTail(withRoom, 0.86, 750);
}

function renderCryoFire() {
  const n = 19845; // 0.45s @ 44100 Hz
  const rng = createRng(204502);

  const valveRaw = new Float32Array(n);
  const jetRaw = new Float32Array(n);
  const mistRaw = new Float32Array(n);
  const crackleImpulses = new Float32Array(n);
  const shimmerExc = new Float32Array(n);

  const popTimesSec = [];
  let cursor = 0.014;
  while (cursor < 0.375) {
    popTimesSec.push(cursor);
    cursor += 0.009 + rng() * 0.017;
  }

  for (let p = 0; p < popTimesSec.length; p++) {
    const startIdx = Math.floor(popTimesSec[p] * SAMPLE_RATE);
    const popSamples = Math.floor((0.0018 + rng() * 0.0024) * SAMPLE_RATE);
    const amp = (0.55 + rng() * 0.45) * Math.exp(-popTimesSec[p] / 0.24);
    for (let k = 0; k < popSamples && startIdx + k < n; k++) {
      const wn = rng() * 2 - 1;
      const env = Math.exp(-k / Math.max(8, popSamples * 0.35));
      crackleImpulses[startIdx + k] += wn * amp * env;
      if (p % 2 === 0) shimmerExc[startIdx + k] += wn * amp * 0.85 * env;
    }
  }

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const wn = rng() * 2 - 1;
    const atkValve = t < 0.0015 ? t / 0.0015 : 1.0;
    const atkJet = t < 0.012 ? t / 0.012 : 1.0;
    valveRaw[i] = wn * atkValve * Math.exp(-t / 0.015);
    jetRaw[i] = wn * atkJet * Math.exp(-Math.max(0, t - 0.012) / 0.145);
    mistRaw[i] = wn * atkJet * Math.exp(-Math.max(0, t - 0.018) / 0.175);
  }

  const valvePop = applyBandpass(valveRaw, SAMPLE_RATE, 1380, 1.7);
  const valveSnap = applyBandpass(valveRaw, SAMPLE_RATE, 2950, 2.0);
  const ln2Jet = applySweptBandpass(
    jetRaw,
    SAMPLE_RATE,
    1800,
    4500,
    1.35,
    0.0,
    0.42,
  );
  const cryoMist = applySweptBandpass(
    mistRaw,
    SAMPLE_RATE,
    4100,
    6400,
    1.05,
    0.01,
    0.43,
  );
  const icePopMid = applyBandpass(crackleImpulses, SAMPLE_RATE, 3650, 2.5);
  const icePopHi = applyBandpass(crackleImpulses, SAMPLE_RATE, 6250, 2.9);

  const shimmerA = applyBandpass(shimmerExc, SAMPLE_RATE, 3420, 8.5);
  const shimmerB = applyBandpass(shimmerExc, SAMPLE_RATE, 4960, 9.5);
  const shimmerC = applyBandpass(shimmerExc, SAMPLE_RATE, 6380, 10.0);

  const dry = new Float32Array(n);
  let phValve = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const fValve = 96 + 135 * Math.exp(-t / 0.012);
    phValve += (2 * Math.PI * fValve) / SAMPLE_RATE;
    const valveBody = Math.sin(phValve) * Math.exp(-t / 0.018) * 0.34;

    dry[i] =
      valveBody +
      valvePop[i] * 1.1 +
      valveSnap[i] * 0.95 +
      ln2Jet[i] * 1.55 +
      cryoMist[i] * 1.15 +
      icePopMid[i] * 1.45 +
      icePopHi[i] * 1.35 +
      shimmerA[i] * 0.65 +
      shimmerB[i] * 0.58 +
      shimmerC[i] * 0.48;
  }

  const tightDry = applyOnePoleHighpass(dry, SAMPLE_RATE, 95);
  const withRoom = applyConcreteRoomTail(
    tightDry,
    SAMPLE_RATE,
    [
      {ms: 18, gain: 0.2},
      {ms: 39, gain: 0.13},
      {ms: 68, gain: 0.075},
    ],
    3400,
  );
  return normalizeAndFadeTail(withRoom, 0.9, 1650);
}

function renderCryoShatter() {
  const n = 17640; // 0.40s @ 44100 Hz
  const rng = createRng(7575403);

  const crunchRaw = new Float32Array(n);
  const shardExcA = new Float32Array(n);
  const shardExcB = new Float32Array(n);
  const shardExcC = new Float32Array(n);
  const shimmerTailRaw = new Float32Array(n);

  const shardOffsetsMs = [
    2, 6, 11, 18, 25, 34, 43, 55, 67, 81, 96, 112, 130, 149, 171, 195, 218,
  ];
  for (let sIdx = 0; sIdx < shardOffsetsMs.length; sIdx++) {
    const startIdx = Math.floor((shardOffsetsMs[sIdx] / 1000) * SAMPLE_RATE);
    const burstLen = Math.floor((0.002 + rng() * 0.0028) * SAMPLE_RATE);
    const amp = (0.7 + rng() * 0.45) * Math.exp(-sIdx / 9.5);
    const target =
      sIdx % 3 === 0 ? shardExcA : sIdx % 3 === 1 ? shardExcB : shardExcC;
    for (let k = 0; k < burstLen && startIdx + k < n; k++) {
      const wn = rng() * 2 - 1;
      const env = Math.exp(-k / Math.max(8, burstLen * 0.35));
      target[startIdx + k] += wn * amp * env;
    }
  }

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0007 ? t / 0.0007 : 1.0;
    crunchRaw[i] = wn * atk * Math.exp(-t / 0.015);
    shimmerTailRaw[i] = wn * atk * Math.exp(-Math.max(0, t - 0.01) / 0.115);
  }

  const crunchMid = applyBandpass(crunchRaw, SAMPLE_RATE, 2850, 1.2);
  const crunchHi = applyBandpass(crunchRaw, SAMPLE_RATE, 5400, 1.3);

  const shard2k8 = applyBandpass(shardExcA, SAMPLE_RATE, 2880, 4.8);
  const shard3k9 = applyBandpass(shardExcB, SAMPLE_RATE, 3920, 5.5);
  const shard4k9 = applyBandpass(shardExcC, SAMPLE_RATE, 4940, 6.0);
  const shard6k1 = applyBandpass(shardExcA, SAMPLE_RATE, 6120, 6.2);
  const shard7k3 = applyBandpass(shardExcB, SAMPLE_RATE, 7320, 6.5);

  const frostMist = applySweptBandpass(
    shimmerTailRaw,
    SAMPLE_RATE,
    5600,
    2200,
    1.05,
    0.01,
    0.38,
  );

  const shardRingA = applyBandpass(shardExcC, SAMPLE_RATE, 3380, 11.5);
  const shardRingB = applyBandpass(shardExcA, SAMPLE_RATE, 4460, 12.0);
  const shardRingC = applyBandpass(shardExcB, SAMPLE_RATE, 5780, 12.5);

  const dry = new Float32Array(n);
  let phImpact = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const fImp = 68 + 145 * Math.exp(-t / 0.012);
    phImpact += (2 * Math.PI * fImp) / SAMPLE_RATE;
    const impactBody = Math.sin(phImpact) * Math.exp(-t / 0.022) * 0.42;

    dry[i] =
      impactBody +
      crunchRaw[i] * 0.55 +
      crunchMid[i] * 1.35 +
      crunchHi[i] * 1.15 +
      shard2k8[i] * 1.65 +
      shard3k9[i] * 1.75 +
      shard4k9[i] * 1.7 +
      shard6k1[i] * 1.55 +
      shard7k3[i] * 1.4 +
      shardRingA[i] * 0.85 +
      shardRingB[i] * 0.8 +
      shardRingC[i] * 0.72 +
      frostMist[i] * 1.1;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    SAMPLE_RATE,
    [
      {ms: 17, gain: 0.24},
      {ms: 37, gain: 0.16},
      {ms: 65, gain: 0.095},
      {ms: 102, gain: 0.048},
    ],
    4200,
  );
  return normalizeAndFadeTail(withRoom, 0.93, 1500);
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
  {name: 'sfx_smg_fire.wav', render: renderSmgFire},
  {name: 'sfx_cryo_fire.wav', render: renderCryoFire},
  {name: 'sfx_cryo_shatter.wav', render: renderCryoShatter},
];

for (const spec of specs) {
  const samples = spec.render();
  const wav = encodeWavBuffer(samples);
  const outPath = path.join(OUT_DIR, spec.name);
  fs.writeFileSync(outPath, wav);
  const headerRiff = wav.toString('ascii', 0, 4);
  const headerWave = wav.toString('ascii', 8, 12);
  console.log(
    `[SFX-03] Wrote ${spec.name} (${wav.length} bytes, ${samples.length} samples, ${headerRiff}/${headerWave})`,
  );
}
