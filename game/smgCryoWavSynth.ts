/**
 * Deterministic studio-grade DSP synthesizer producing 16-bit PCM 44.1 kHz
 * mono RIFF/WAVE `.wav` buffers for Compact SMG & Cryo-Rifle / Shatter:
 *  - `SFX_SMG_FIRE` (`0.22s` = 9702 samples)
 *  - `SFX_CRYO_FIRE` (`0.45s` = 19845 samples)
 *  - `SFX_CRYO_SHATTER` (`0.40s` = 17640 samples)
 *
 * Shared between runtime fallback pre-decoding in `game/audioBank.ts` and
 * the offline CLI generator `scripts/generateSmgAndCryoWavs.mjs`.
 */
import {encodeMonoPcm16Wav} from './sidearmWavSynth';

export type SmgCryoWavId =
  | 'SFX_SMG_FIRE'
  | 'SFX_CRYO_FIRE'
  | 'SFX_CRYO_SHATTER';

export const SMG_CRYO_SAMPLE_RATE = 44100;

export const SMG_CRYO_WAV_SPECS: Record<
  SmgCryoWavId,
  {filename: string; durationSec: number; sampleCount: number}
> = {
  SFX_SMG_FIRE: {
    filename: 'sfx_smg_fire.wav',
    durationSec: 0.22,
    sampleCount: 9702, // 0.22 * 44100
  },
  SFX_CRYO_FIRE: {
    filename: 'sfx_cryo_fire.wav',
    durationSec: 0.45,
    sampleCount: 19845, // 0.45 * 44100
  },
  SFX_CRYO_SHATTER: {
    filename: 'sfx_cryo_shatter.wav',
    durationSec: 0.4,
    sampleCount: 17640, // 0.40 * 44100
  },
};

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function softClip(x: number, drive = 1.0): number {
  return Math.tanh(x * drive);
}

function applyOnePoleLowpass(
  input: Float32Array,
  sampleRate: number,
  cutoffStartHz: number,
  cutoffEndHz?: number,
): Float32Array {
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

function applyOnePoleHighpass(
  input: Float32Array,
  sampleRate: number,
  cutoffHz: number,
): Float32Array {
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

function applyBandpass(
  input: Float32Array,
  sampleRate: number,
  centerHz: number,
  q: number,
): Float32Array {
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
  input: Float32Array,
  sampleRate: number,
  startHz: number,
  endHz: number,
  q: number,
  tStartSec: number,
  tEndSec: number,
): Float32Array {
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

function applyConcreteRoomTail(
  dry: Float32Array,
  sampleRate: number,
  tapsMs: {ms: number; gain: number}[],
  wetCutoffHz: number,
): Float32Array {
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

function normalizeAndFadeTail(
  buf: Float32Array,
  targetPeak = 0.9,
  fadeTailSamples = 1200,
): Float32Array {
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

/**
 * 1. `sfx_smg_fire.wav` (0.22s = 9702 samples @ 44.1 kHz):
 *    Tight, suppressed-style 9mm submachine gun report:
 *      - fast snappy supersonic transient (0-10ms)
 *      - controlled tight mid-low thump (150-290Hz fast decay, avoiding low-end mud
 *        during 700 RPM rapid automatic bursts)
 *      - crisp metallic bolt-cycle click (~16ms)
 *      - ultra-clean short tail so consecutive bursts stack cleanly without clipping.
 */
function renderSmgFireSamples(): Float32Array {
  const sr = SMG_CRYO_SAMPLE_RATE;
  const n = SMG_CRYO_WAV_SPECS.SFX_SMG_FIRE.sampleCount;
  const rng = createRng(9192201);

  const crackRaw = new Float32Array(n);
  const boltRaw = new Float32Array(n);
  const gasTailRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0005 ? t / 0.0005 : 1.0;

    // Fast snappy supersonic transient (0-10ms)
    crackRaw[i] = wn * atk * Math.exp(-t / 0.0065);

    // Crisp metallic bolt-cycle click (~16ms)
    if (t >= 0.0155 && t <= 0.048) {
      const tb = t - 0.016;
      if (tb >= 0) {
        boltRaw[i] = wn * Math.exp(-tb / 0.0042);
      }
    }

    // Suppressed baffle gas puff + short ultra-clean tail
    gasTailRaw[i] = wn * atk * Math.exp(-Math.max(0, t - 0.002) / 0.028);
  }

  const crackMid = applyBandpass(crackRaw, sr, 2350, 1.0);
  const crackAir = applyBandpass(crackRaw, sr, 4950, 1.15);
  const boltSnapA = applyBandpass(boltRaw, sr, 2850, 2.8);
  const boltSnapB = applyBandpass(boltRaw, sr, 4380, 3.1);
  const suppressedGas = applySweptBandpass(
    gasTailRaw,
    sr,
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
    const t = i / sr;
    const atk = t < 0.0008 ? t / 0.0008 : 1.0;

    // Controlled tight mid-low thump (290 Hz -> 150 Hz fast decay, zero sub mud!)
    const thumpFreq = 148 + 142 * Math.exp(-t / 0.011);
    phThump += (2 * Math.PI * thumpFreq) / sr;
    const thumpEnv = atk * Math.exp(-t / 0.02);
    const thumpSig =
      (Math.sin(phThump) * 0.8 + Math.sin(phThump * 1.98) * 0.2) * thumpEnv;

    // Crisp bolt receiver click at ~16ms
    let boltClick = 0;
    if (t >= 0.016) {
      const tb = t - 0.016;
      phBolt += (2 * Math.PI * (760 - 220 * Math.min(1, tb / 0.01))) / sr;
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

  // Keep sub-115 Hz super clean so 700 RPM automatic bursts never mud up
  const dryTight = applyOnePoleHighpass(dryRaw, sr, 115);

  const withRoom = applyConcreteRoomTail(
    dryTight,
    sr,
    [
      {ms: 11, gain: 0.16},
      {ms: 23, gain: 0.09},
      {ms: 39, gain: 0.04},
    ],
    2200,
  );

  return normalizeAndFadeTail(withRoom, 0.86, 750);
}

/**
 * 2. `sfx_cryo_fire.wav` (0.45s = 19845 samples @ 44.1 kHz):
 *    High-pressure liquid-nitrogen discharge hiss (bandpass-swept pressurized
 *    gas jet 1.8kHz -> 4.5kHz) layered with a sharp sub-zero crystalline crackle
 *    (micro-ice impulse pops + high shimmer partials, zero harsh raw sine beeps).
 */
function renderCryoFireSamples(): Float32Array {
  const sr = SMG_CRYO_SAMPLE_RATE;
  const n = SMG_CRYO_WAV_SPECS.SFX_CRYO_FIRE.sampleCount;
  const rng = createRng(204502);

  const valveRaw = new Float32Array(n);
  const jetRaw = new Float32Array(n);
  const mistRaw = new Float32Array(n);
  const crackleImpulses = new Float32Array(n);
  const shimmerExc = new Float32Array(n);

  // Deterministic micro-ice crystal pop schedule across 0.015s .. 0.38s
  const popTimesSec: number[] = [];
  let cursor = 0.014;
  while (cursor < 0.375) {
    popTimesSec.push(cursor);
    cursor += 0.009 + rng() * 0.017;
  }

  for (let p = 0; p < popTimesSec.length; p++) {
    const startIdx = Math.floor(popTimesSec[p] * sr);
    const popSamples = Math.floor((0.0018 + rng() * 0.0024) * sr);
    const amp = (0.55 + rng() * 0.45) * Math.exp(-popTimesSec[p] / 0.24);
    for (let k = 0; k < popSamples && startIdx + k < n; k++) {
      const wn = rng() * 2 - 1;
      const env = Math.exp(-k / Math.max(8, popSamples * 0.35));
      crackleImpulses[startIdx + k] += wn * amp * env;
      if (p % 2 === 0) {
        shimmerExc[startIdx + k] += wn * amp * 0.85 * env;
      }
    }
  }

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atkValve = t < 0.0015 ? t / 0.0015 : 1.0;
    const atkJet = t < 0.012 ? t / 0.012 : 1.0;

    valveRaw[i] = wn * atkValve * Math.exp(-t / 0.015);
    jetRaw[i] = wn * atkJet * Math.exp(-Math.max(0, t - 0.012) / 0.145);
    mistRaw[i] = wn * atkJet * Math.exp(-Math.max(0, t - 0.018) / 0.175);
  }

  const valvePop = applyBandpass(valveRaw, sr, 1380, 1.7);
  const valveSnap = applyBandpass(valveRaw, sr, 2950, 2.0);
  const ln2Jet = applySweptBandpass(jetRaw, sr, 1800, 4500, 1.35, 0.0, 0.42);
  const cryoMist = applySweptBandpass(
    mistRaw,
    sr,
    4100,
    6400,
    1.05,
    0.01,
    0.43,
  );
  const icePopMid = applyBandpass(crackleImpulses, sr, 3650, 2.5);
  const icePopHi = applyBandpass(crackleImpulses, sr, 6250, 2.9);

  // Noise-excited narrow-band crystalline shimmer partials (zero raw sine beeps!)
  const shimmerA = applyBandpass(shimmerExc, sr, 3420, 8.5);
  const shimmerB = applyBandpass(shimmerExc, sr, 4960, 9.5);
  const shimmerC = applyBandpass(shimmerExc, sr, 6380, 10.0);

  const dry = new Float32Array(n);
  let phValve = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const fValve = 96 + 135 * Math.exp(-t / 0.012);
    phValve += (2 * Math.PI * fValve) / sr;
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

  const tightDry = applyOnePoleHighpass(dry, sr, 95);
  const withRoom = applyConcreteRoomTail(
    tightDry,
    sr,
    [
      {ms: 18, gain: 0.2},
      {ms: 39, gain: 0.13},
      {ms: 68, gain: 0.075},
    ],
    3400,
  );

  return normalizeAndFadeTail(withRoom, 0.9, 1650);
}

/**
 * 3. `sfx_cryo_shatter.wav` (0.40s = 17640 samples @ 44.1 kHz):
 *    Glass-like ice-shatter burst:
 *      - bright sharp multi-shard crystalline fracture transients
 *        (2.8kHz-7.5kHz staggered micro-clicks + frosty shimmer tail).
 */
function renderCryoShatterSamples(): Float32Array {
  const sr = SMG_CRYO_SAMPLE_RATE;
  const n = SMG_CRYO_WAV_SPECS.SFX_CRYO_SHATTER.sampleCount;
  const rng = createRng(7575403);

  const crunchRaw = new Float32Array(n);
  const shardExcA = new Float32Array(n);
  const shardExcB = new Float32Array(n);
  const shardExcC = new Float32Array(n);
  const shimmerTailRaw = new Float32Array(n);

  // Staggered multi-shard micro-clicks (0.002s .. 0.22s)
  const shardOffsetsMs = [
    2, 6, 11, 18, 25, 34, 43, 55, 67, 81, 96, 112, 130, 149, 171, 195, 218,
  ];
  for (let sIdx = 0; sIdx < shardOffsetsMs.length; sIdx++) {
    const startIdx = Math.floor((shardOffsetsMs[sIdx] / 1000) * sr);
    const burstLen = Math.floor((0.002 + rng() * 0.0028) * sr);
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
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0007 ? t / 0.0007 : 1.0;

    // Initial brittle ice armor fracture crunch (0-26ms)
    crunchRaw[i] = wn * atk * Math.exp(-t / 0.015);
    // Airy frosty shimmer mist tail
    shimmerTailRaw[i] = wn * atk * Math.exp(-Math.max(0, t - 0.01) / 0.115);
  }

  const crunchMid = applyBandpass(crunchRaw, sr, 2850, 1.2);
  const crunchHi = applyBandpass(crunchRaw, sr, 5400, 1.3);

  // Bright sharp crystalline shard bands (2.8kHz - 7.5kHz)
  const shard2k8 = applyBandpass(shardExcA, sr, 2880, 4.8);
  const shard3k9 = applyBandpass(shardExcB, sr, 3920, 5.5);
  const shard4k9 = applyBandpass(shardExcC, sr, 4940, 6.0);
  const shard6k1 = applyBandpass(shardExcA, sr, 6120, 6.2);
  const shard7k3 = applyBandpass(shardExcB, sr, 7320, 6.5);

  const frostMist = applySweptBandpass(
    shimmerTailRaw,
    sr,
    5600,
    2200,
    1.05,
    0.01,
    0.38,
  );

  // Brief crystalline shard chime transients excited by the staggered impulses
  const shardRingA = applyBandpass(shardExcC, sr, 3380, 11.5);
  const shardRingB = applyBandpass(shardExcA, sr, 4460, 12.0);
  const shardRingC = applyBandpass(shardExcB, sr, 5780, 12.5);

  const dry = new Float32Array(n);
  let phImpact = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const fImp = 68 + 145 * Math.exp(-t / 0.012);
    phImpact += (2 * Math.PI * fImp) / sr;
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
    sr,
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

export function renderSmgCryoPcmSamples(id: SmgCryoWavId): Float32Array {
  switch (id) {
    case 'SFX_SMG_FIRE':
      return renderSmgFireSamples();
    case 'SFX_CRYO_FIRE':
      return renderCryoFireSamples();
    case 'SFX_CRYO_SHATTER':
      return renderCryoShatterSamples();
  }
}

export function buildSmgCryoWavArrayBuffer(id: SmgCryoWavId): ArrayBuffer {
  const samples = renderSmgCryoPcmSamples(id);
  return encodeMonoPcm16Wav(samples, SMG_CRYO_SAMPLE_RATE);
}
