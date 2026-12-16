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
    Math.max(240, wetCutoffHz * 0.25),
  );
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = dry[i] + wetFiltered[i];
  }
  return out;
}

function normalizeAndFadeTail(buf, targetPeak = 0.92, fadeTailSamples = 1100) {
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

function renderPistol9mm() {
  const n = 15435; // 0.35s @ 44100 Hz
  const rng = createRng(9091401);
  const crackRaw = new Float32Array(n);
  const slideRaw = new Float32Array(n);
  const tailNoiseRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0012 ? t / 0.0012 : 1.0;
    crackRaw[i] = wn * atk * Math.exp(-t / 0.011);
    if (t >= 0.026 && t <= 0.075) {
      const dtSlide = t - 0.028;
      if (dtSlide >= 0) slideRaw[i] = wn * Math.exp(-dtSlide / 0.0075);
    }
    tailNoiseRaw[i] = wn * Math.exp(-Math.max(0, t - 0.004) / 0.068);
  }

  const crackMid = applyBandpass(crackRaw, SAMPLE_RATE, 2400, 0.85);
  const crackAir = applyBandpass(crackRaw, SAMPLE_RATE, 5200, 1.1);
  const slideSnapA = applyBandpass(slideRaw, SAMPLE_RATE, 2850, 2.8);
  const slideSnapB = applyBandpass(slideRaw, SAMPLE_RATE, 4350, 3.2);
  const combustionTail = applyOnePoleLowpass(tailNoiseRaw, SAMPLE_RATE, 2900, 340);

  const dry = new Float32Array(n);
  let phaseBody = 0;
  let phaseSub = 0;
  let phaseSpring = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const bodyFreq = 54 + 186 * Math.exp(-t / 0.019);
    phaseBody += (2 * Math.PI * bodyFreq) / SAMPLE_RATE;
    const bodyEnv = Math.exp(-t / 0.036) * (t < 0.001 ? t / 0.001 : 1);
    const bodySig =
      (Math.sin(phaseBody) * 0.78 + Math.sin(phaseBody * 2.02) * 0.22) *
      bodyEnv;

    const subFreq = 42 + 88 * Math.exp(-t / 0.024);
    phaseSub += (2 * Math.PI * subFreq) / SAMPLE_RATE;
    const subSig = Math.sin(phaseSub) * Math.exp(-t / 0.044) * 0.55;

    let springSig = 0;
    if (t >= 0.028) {
      const ts = t - 0.028;
      phaseSpring +=
        (2 * Math.PI * (3120 - 540 * Math.min(1, ts / 0.02))) / SAMPLE_RATE;
      springSig =
        (Math.sin(phaseSpring) * 0.08 +
          slideSnapA[i] * 1.65 +
          slideSnapB[i] * 1.1) *
        Math.exp(-ts / 0.012);
    }

    const transient =
      softClip(crackRaw[i] * 1.35 + crackMid[i] * 1.45 + crackAir[i] * 0.9, 1.4) *
      0.85;
    dry[i] =
      transient +
      bodySig * 0.92 +
      subSig +
      combustionTail[i] * 0.62 +
      springSig * 0.42;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    SAMPLE_RATE,
    [
      {ms: 19, gain: 0.26},
      {ms: 37, gain: 0.19},
      {ms: 63, gain: 0.13},
      {ms: 94, gain: 0.085},
      {ms: 136, gain: 0.048},
    ],
    2400,
  );
  return normalizeAndFadeTail(withRoom, 0.93, 1400);
}

function renderRevolver38() {
  const n = 19845; // 0.45s @ 44100 Hz
  const rng = createRng(38384502);
  const blastRaw = new Float32Array(n);
  const gapRaw = new Float32Array(n);
  const tailRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0016 ? t / 0.0016 : 1.0;
    blastRaw[i] = wn * atk * Math.exp(-t / 0.017);
    gapRaw[i] = wn * atk * Math.exp(-t / 0.0065);
    tailRaw[i] = wn * Math.exp(-Math.max(0, t - 0.006) / 0.098);
  }

  const blastLowMid = applyOnePoleLowpass(blastRaw, SAMPLE_RATE, 2300, 620);
  const gapSnap = applyBandpass(gapRaw, SAMPLE_RATE, 1750, 1.3);
  const frameModalExc = applyBandpass(gapRaw, SAMPLE_RATE, 950, 0.8);
  const concreteTail = applyOnePoleLowpass(tailRaw, SAMPLE_RATE, 1950, 270);

  const dry = new Float32Array(n);
  let phBody = 0;
  let phSub = 0;
  let phFrameA = 0;
  let phFrameB = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const fBody = 36 + 124 * Math.exp(-t / 0.032);
    phBody += (2 * Math.PI * fBody) / SAMPLE_RATE;
    const bodyEnv = Math.exp(-t / 0.068) * (t < 0.0014 ? t / 0.0014 : 1);
    const bodySig =
      (Math.sin(phBody) * 0.82 + Math.sin(phBody * 1.98) * 0.18) * bodyEnv;

    const fSub = 30 + 68 * Math.exp(-t / 0.045);
    phSub += (2 * Math.PI * fSub) / SAMPLE_RATE;
    const subSig = Math.sin(phSub) * Math.exp(-t / 0.082) * 0.65;

    let frameRing = 0;
    if (t >= 0.006) {
      const tr = t - 0.006;
      phFrameA += (2 * Math.PI * 650) / SAMPLE_RATE;
      phFrameB += (2 * Math.PI * 1420) / SAMPLE_RATE;
      const modalEnvA = Math.exp(-tr / 0.095) * (1 - Math.exp(-tr / 0.004));
      const modalEnvB = Math.exp(-tr / 0.062) * (1 - Math.exp(-tr / 0.003));
      const excMod = 0.65 + 0.35 * frameModalExc[i];
      frameRing =
        (Math.sin(phFrameA) * 0.15 * modalEnvA +
          Math.sin(phFrameB) * 0.095 * modalEnvB) *
        excMod;
    }

    const blast = softClip(blastLowMid[i] * 1.45 + gapSnap[i] * 1.25, 1.35);
    dry[i] =
      blast * 0.82 +
      bodySig * 0.98 +
      subSig +
      concreteTail[i] * 0.68 +
      frameRing;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    SAMPLE_RATE,
    [
      {ms: 24, gain: 0.3},
      {ms: 49, gain: 0.23},
      {ms: 79, gain: 0.16},
      {ms: 118, gain: 0.105},
      {ms: 168, gain: 0.06},
    ],
    1850,
  );
  return normalizeAndFadeTail(withRoom, 0.93, 1800);
}

function renderSidearmDryfire() {
  const n = 6174; // 0.14s @ 44100 Hz
  const rng = createRng(141403);
  const searRaw = new Float32Array(n);
  const hammerRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const wn = rng() * 2 - 1;
    searRaw[i] = wn * Math.exp(-t / 0.0035);
    if (t >= 0.018) {
      hammerRaw[i] = wn * Math.exp(-(t - 0.018) / 0.006);
    }
  }

  const searClick = applyBandpass(searRaw, SAMPLE_RATE, 2350, 2.6);
  const hammerClickHi = applyBandpass(hammerRaw, SAMPLE_RATE, 3450, 3.0);
  const hammerClickMid = applyBandpass(hammerRaw, SAMPLE_RATE, 1520, 2.4);

  const dry = new Float32Array(n);
  let phFrame = 0;
  let phPin = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    let hammerModal = 0;
    if (t >= 0.018) {
      const th = t - 0.018;
      phFrame +=
        (2 * Math.PI * (420 - 140 * Math.min(1, th / 0.015))) / SAMPLE_RATE;
      phPin += (2 * Math.PI * 2240) / SAMPLE_RATE;
      hammerModal =
        Math.sin(phFrame) * Math.exp(-th / 0.012) * 0.42 +
        Math.sin(phPin) * Math.exp(-th / 0.016) * 0.18;
    }
    dry[i] =
      searClick[i] * 1.45 +
      hammerClickHi[i] * 2.1 +
      hammerClickMid[i] * 1.35 +
      hammerModal;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    SAMPLE_RATE,
    [
      {ms: 14, gain: 0.14},
      {ms: 31, gain: 0.075},
    ],
    2600,
  );
  return normalizeAndFadeTail(withRoom, 0.88, 600);
}

function renderSidearmReload() {
  const n = 16758; // 0.38s @ 44100 Hz
  const rng = createRng(383804);
  const insertSlideRaw = new Float32Array(n);
  const magLockRaw = new Float32Array(n);
  const slideReleaseRaw = new Float32Array(n);
  const chamberLockRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const wn = rng() * 2 - 1;
    if (t < 0.07) {
      insertSlideRaw[i] = wn * Math.sin((t / 0.07) * Math.PI) * 0.7;
    }
    if (t >= 0.068) {
      magLockRaw[i] = wn * Math.exp(-(t - 0.068) / 0.0055);
    }
    if (t >= 0.205) {
      slideReleaseRaw[i] = wn * Math.exp(-(t - 0.205) / 0.006);
    }
    if (t >= 0.248) {
      chamberLockRaw[i] = wn * Math.exp(-(t - 0.248) / 0.008);
    }
  }

  const insertSlide = applyBandpass(insertSlideRaw, SAMPLE_RATE, 1180, 1.6);
  const magLockHi = applyBandpass(magLockRaw, SAMPLE_RATE, 2650, 2.8);
  const slideRel = applyBandpass(slideReleaseRaw, SAMPLE_RATE, 3150, 3.0);
  const chamberHi = applyBandpass(chamberLockRaw, SAMPLE_RATE, 2150, 2.2);
  const chamberCrisp = applyBandpass(chamberLockRaw, SAMPLE_RATE, 4100, 2.8);

  const dry = new Float32Array(n);
  let phMagThud = 0;
  let phLockRing = 0;
  let phSlideBody = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    let stage1Body = 0;
    if (t >= 0.068) {
      const tm = t - 0.068;
      phMagThud +=
        (2 * Math.PI * (220 - 110 * Math.min(1, tm / 0.022))) / SAMPLE_RATE;
      phLockRing += (2 * Math.PI * 1480) / SAMPLE_RATE;
      stage1Body =
        Math.sin(phMagThud) * Math.exp(-tm / 0.016) * 0.55 +
        Math.sin(phLockRing) * Math.exp(-tm / 0.018) * 0.16;
    }

    let stage2Body = 0;
    if (t >= 0.248) {
      const ts = t - 0.248;
      phSlideBody +=
        (2 * Math.PI * (340 - 180 * Math.min(1, ts / 0.02))) / SAMPLE_RATE;
      stage2Body = Math.sin(phSlideBody) * Math.exp(-ts / 0.018) * 0.62;
    }

    dry[i] =
      insertSlide[i] * 0.95 +
      magLockHi[i] * 1.9 +
      stage1Body +
      slideRel[i] * 1.7 +
      chamberHi[i] * 2.1 +
      chamberCrisp[i] * 1.35 +
      stage2Body;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    SAMPLE_RATE,
    [
      {ms: 16, gain: 0.16},
      {ms: 34, gain: 0.09},
    ],
    2400,
  );
  return normalizeAndFadeTail(withRoom, 0.9, 950);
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
  {name: 'sfx_pistol_9mm_fire.wav', render: renderPistol9mm},
  {name: 'sfx_revolver_38_fire.wav', render: renderRevolver38},
  {name: 'sfx_sidearm_dryfire.wav', render: renderSidearmDryfire},
  {name: 'sfx_sidearm_reload.wav', render: renderSidearmReload},
];

for (const spec of specs) {
  const samples = spec.render();
  const wav = encodeWavBuffer(samples);
  const outPath = path.join(OUT_DIR, spec.name);
  fs.writeFileSync(outPath, wav);
  const headerRiff = wav.toString('ascii', 0, 4);
  const headerWave = wav.toString('ascii', 8, 12);
  console.log(
    `[SFX-01] Wrote ${spec.name} (${wav.length} bytes, ${samples.length} samples, ${headerRiff}/${headerWave})`,
  );
}
