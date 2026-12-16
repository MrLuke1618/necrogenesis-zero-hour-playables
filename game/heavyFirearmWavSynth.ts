/**
 * Deterministic studio-grade DSP synthesizer producing 16-bit PCM 44.1 kHz
 * mono RIFF/WAVE `.wav` buffers for Sector-09 heavy firearms:
 *  - `SFX_SHOTGUN_FIRE` (`0.55s` = 24255 samples)
 *  - `SFX_SHOTGUN_PUMP` (`0.35s` = 15435 samples)
 *  - `SFX_MAGNUM_44_FIRE` (`0.65s` = 28665 samples)
 *
 * Shared between runtime fallback pre-decoding in `game/audioBank.ts` and
 * the offline CLI generator `scripts/generateHeavyFirearmWavs.mjs`.
 */
import {encodeMonoPcm16Wav} from './sidearmWavSynth';

export type HeavyFirearmWavId =
  | 'SFX_SHOTGUN_FIRE'
  | 'SFX_SHOTGUN_PUMP'
  | 'SFX_MAGNUM_44_FIRE';

export const HEAVY_FIREARM_SAMPLE_RATE = 44100;

export const HEAVY_FIREARM_WAV_SPECS: Record<
  HeavyFirearmWavId,
  {filename: string; durationSec: number; sampleCount: number}
> = {
  SFX_SHOTGUN_FIRE: {
    filename: 'sfx_shotgun_fire.wav',
    durationSec: 0.55,
    sampleCount: 24255, // 0.55 * 44100
  },
  SFX_SHOTGUN_PUMP: {
    filename: 'sfx_shotgun_pump.wav',
    durationSec: 0.35,
    sampleCount: 15435, // 0.35 * 44100
  },
  SFX_MAGNUM_44_FIRE: {
    filename: 'sfx_magnum_44_fire.wav',
    durationSec: 0.65,
    sampleCount: 28665, // 0.65 * 44100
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
    Math.max(220, wetCutoffHz * 0.2),
  );
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = dry[i] + wetFiltered[i];
  }
  return out;
}

function normalizeAndFadeTail(
  buf: Float32Array,
  targetPeak = 0.94,
  fadeTailSamples = 2200,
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
    let s = softClip(buf[i] * scale, 1.12);
    if (i >= fadeStart) {
      const u = (i - fadeStart) / Math.max(1, n - fadeStart);
      s *= 0.5 * (1 + Math.cos(Math.PI * u));
    }
    buf[i] = Math.max(-1, Math.min(1, s));
  }
  return buf;
}

/**
 * 1. `sfx_shotgun_fire.wav` (0.55s = 24255 samples @ 44.1 kHz):
 *    Thunderous 12-gauge close-quarters blast with deep chest punch
 *    (55-125Hz sub-transient), dense multi-band propellant roar, crisp
 *    wad/barrel crack, and wide indoor concrete reverberation tail.
 */
function renderShotgunFireSamples(): Float32Array {
  const sr = HEAVY_FIREARM_SAMPLE_RATE;
  const n = HEAVY_FIREARM_WAV_SPECS.SFX_SHOTGUN_FIRE.sampleCount;
  const rng = createRng(12005501);

  const crackRaw = new Float32Array(n);
  const roarRaw = new Float32Array(n);
  const tailRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0009 ? t / 0.0009 : 1.0;
    // Crisp wad/barrel crack transient (0-18ms)
    crackRaw[i] = wn * atk * Math.exp(-t / 0.014);
    // Dense multi-band propellant roar (0-180ms)
    roarRaw[i] = wn * atk * Math.exp(-Math.max(0, t - 0.002) / 0.074);
    // Wide concrete reverberation combustion decay
    tailRaw[i] = wn * Math.exp(-Math.max(0, t - 0.012) / 0.145);
  }

  const crackMid = applyBandpass(crackRaw, sr, 2150, 0.85);
  const crackAir = applyBandpass(crackRaw, sr, 4900, 1.05);
  const roarLowMid = applyOnePoleLowpass(roarRaw, sr, 2800, 260);
  const roarBark = applyBandpass(roarRaw, sr, 760, 0.75);
  const concreteTail = applyOnePoleLowpass(tailRaw, sr, 1750, 220);

  const dry = new Float32Array(n);
  let phChest = 0;
  let phSub = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const atk = t < 0.0012 ? t / 0.0012 : 1.0;

    // Deep chest punch (125 Hz -> 55 Hz -> 34 Hz)
    const chestFreq = 34 + 91 * Math.exp(-t / 0.036);
    phChest += (2 * Math.PI * chestFreq) / sr;
    const chestSig =
      (Math.sin(phChest) * 0.82 + Math.sin(phChest * 1.98) * 0.18) *
      atk *
      Math.exp(-t / 0.068);

    // Sub-transient boom (78 Hz -> 29 Hz)
    const subFreq = 28 + 50 * Math.exp(-t / 0.055);
    phSub += (2 * Math.PI * subFreq) / sr;
    const subSig = Math.sin(phSub) * atk * Math.exp(-t / 0.095) * 0.75;

    const crackSig = softClip(
      crackRaw[i] * 1.2 + crackMid[i] * 1.55 + crackAir[i] * 1.05,
      1.5,
    );
    const roarSig = softClip(
      roarLowMid[i] * 1.45 + roarBark[i] * 1.15,
      1.45,
    );

    dry[i] =
      crackSig * 0.88 +
      chestSig * 1.08 +
      subSig +
      roarSig * 0.92 +
      concreteTail[i] * 0.58;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 23, gain: 0.34},
      {ms: 47, gain: 0.26},
      {ms: 79, gain: 0.2},
      {ms: 122, gain: 0.145},
      {ms: 178, gain: 0.095},
      {ms: 245, gain: 0.06},
      {ms: 320, gain: 0.035},
    ],
    2100,
  );

  return normalizeAndFadeTail(withRoom, 0.95, 2800);
}

/**
 * 2. `sfx_shotgun_pump.wav` (0.35s = 15435 samples @ 44.1 kHz):
 *    Distinct two-stroke steel-and-polymer `chk-chk` pump-action rack:
 *      - Stroke 1 slide-back: `0.00-0.11s`
 *      - Micro-pause: `0.11-0.17s`
 *      - Stroke 2 crisp forward lock: `0.17-0.32s` with metallic bolt lock click.
 */
function renderShotgunPumpSamples(): Float32Array {
  const sr = HEAVY_FIREARM_SAMPLE_RATE;
  const n = HEAVY_FIREARM_WAV_SPECS.SFX_SHOTGUN_PUMP.sampleCount;
  const rng = createRng(12003502);

  const latch1Raw = new Float32Array(n);
  const slide1Raw = new Float32Array(n);
  const stop1Raw = new Float32Array(n);
  const slide2Raw = new Float32Array(n);
  const lock2Raw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;

    // Stroke 1: release click (0.002s), steel-polymer slide back (0.012-0.098s), rear stop (0.095s)
    if (t >= 0.002 && t < 0.04) {
      latch1Raw[i] = wn * Math.exp(-(t - 0.002) / 0.0055);
    }
    if (t >= 0.012 && t <= 0.105) {
      const u1 = (t - 0.012) / 0.093;
      slide1Raw[i] = wn * Math.sin(u1 * Math.PI);
    }
    if (t >= 0.092 && t < 0.125) {
      stop1Raw[i] = wn * Math.exp(-(t - 0.092) / 0.0065);
    }

    // Micro-pause: 0.11s -> 0.17s cleanly quiet between strokes

    // Stroke 2: crisp forward rack (0.170-0.255s) + metallic bolt lock click (0.252-0.320s)
    if (t >= 0.17 && t <= 0.255) {
      const u2 = (t - 0.17) / 0.085;
      slide2Raw[i] = wn * Math.sin(u2 * Math.PI);
    }
    if (t >= 0.252 && t <= 0.328) {
      lock2Raw[i] = wn * Math.exp(-(t - 0.252) / 0.0085);
    }
  }

  const latch1Click = applyBandpass(latch1Raw, sr, 2450, 2.8);
  const slide1Rail = applySweptBandpass(slide1Raw, sr, 1150, 1950, 1.8, 0.012, 0.105);
  const slide1Poly = applyBandpass(slide1Raw, sr, 620, 1.5);
  const stop1Click = applyBandpass(stop1Raw, sr, 1820, 2.4);

  const slide2Rail = applySweptBandpass(slide2Raw, sr, 1420, 2480, 1.9, 0.17, 0.255);
  const slide2Poly = applyBandpass(slide2Raw, sr, 760, 1.5);
  const lock2Mid = applyBandpass(lock2Raw, sr, 2280, 2.6);
  const lock2Crisp = applyBandpass(lock2Raw, sr, 3920, 3.1);

  const dry = new Float32Array(n);
  let phBody1 = 0;
  let phBody2 = 0;
  let phBoltRing = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;

    let stroke1Thud = 0;
    if (t >= 0.002 && t < 0.115) {
      const tl = t - 0.002;
      phBody1 += (2 * Math.PI * (260 - 110 * Math.min(1, tl / 0.025))) / sr;
      stroke1Thud = Math.sin(phBody1) * Math.exp(-tl / 0.016) * 0.48;
    }
    if (t >= 0.092 && t < 0.125) {
      const ts = t - 0.092;
      stroke1Thud += Math.sin(2 * Math.PI * 190 * ts) * Math.exp(-ts / 0.011) * 0.35;
    }

    let stroke2Lock = 0;
    if (t >= 0.252 && t <= 0.335) {
      const tb = t - 0.252;
      phBody2 += (2 * Math.PI * (340 - 190 * Math.min(1, tb / 0.02))) / sr;
      phBoltRing += (2 * Math.PI * 3120) / sr;
      stroke2Lock =
        Math.sin(phBody2) * Math.exp(-tb / 0.018) * 0.7 +
        Math.sin(phBoltRing) * Math.exp(-tb / 0.014) * 0.22;
    }

    // Damp residual energy cleanly in the 0.11-0.17s micro-pause window
    const pauseMask = t >= 0.112 && t < 0.168 ? 0.12 : 1.0;

    dry[i] =
      (latch1Click[i] * 1.9 +
        slide1Rail[i] * 1.45 +
        slide1Poly[i] * 1.1 +
        stop1Click[i] * 1.65 +
        stroke1Thud) *
        pauseMask +
      slide2Rail[i] * 1.6 +
      slide2Poly[i] * 1.15 +
      lock2Mid[i] * 2.2 +
      lock2Crisp[i] * 1.7 +
      stroke2Lock;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 14, gain: 0.16},
      {ms: 29, gain: 0.08},
    ],
    2600,
  );
  return normalizeAndFadeTail(withRoom, 0.92, 950);
}

/**
 * 3. `sfx_magnum_44_fire.wav` (0.65s = 28665 samples @ 44.1 kHz):
 *    Massive, echoing .44 hand-cannon crack with heavy hammer/cylinder
 *    transient (0-22ms), massive mid-low cannon thump (70-180Hz), metallic
 *    frame resonance, and long concrete corridor reverberant decay (0.65s).
 */
function renderMagnum44FireSamples(): Float32Array {
  const sr = HEAVY_FIREARM_SAMPLE_RATE;
  const n = HEAVY_FIREARM_WAV_SPECS.SFX_MAGNUM_44_FIRE.sampleCount;
  const rng = createRng(44446503);

  const hammerRaw = new Float32Array(n);
  const crackRaw = new Float32Array(n);
  const roarRaw = new Float32Array(n);
  const tailRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0008 ? t / 0.0008 : 1.0;
    // Heavy hammer/cylinder transient (0-22ms)
    hammerRaw[i] = wn * Math.exp(-t / 0.0045);
    crackRaw[i] = wn * atk * Math.exp(-t / 0.016);
    roarRaw[i] = wn * atk * Math.exp(-Math.max(0, t - 0.003) / 0.088);
    // Long concrete corridor reverberant decay
    tailRaw[i] = wn * Math.exp(-Math.max(0, t - 0.012) / 0.185);
  }

  const hammerMetal = applyBandpass(hammerRaw, sr, 3250, 2.2);
  const crackLowMid = applyBandpass(crackRaw, sr, 1650, 0.9);
  const crackHigh = applyBandpass(crackRaw, sr, 4450, 1.05);
  const frameExc = applyBandpass(crackRaw, sr, 1080, 0.8);
  const cannonRoar = applyOnePoleLowpass(roarRaw, sr, 3100, 320);
  const corridorTail = applyOnePoleLowpass(tailRaw, sr, 1950, 230);

  const dry = new Float32Array(n);
  let phCannon = 0;
  let phSub = 0;
  let phFrameA = 0;
  let phFrameB = 0;
  let phFrameC = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const atk = t < 0.0012 ? t / 0.0012 : 1.0;

    // Massive mid-low cannon thump (180 Hz -> 70 Hz -> 32 Hz)
    const cannonFreq = 32 + 148 * Math.exp(-t / 0.044);
    phCannon += (2 * Math.PI * cannonFreq) / sr;
    const cannonSig =
      (Math.sin(phCannon) * 0.78 + Math.sin(phCannon * 1.99) * 0.22) *
      atk *
      Math.exp(-t / 0.088);

    // Heavy sub slam (95 Hz -> 26 Hz)
    const subFreq = 26 + 69 * Math.exp(-t / 0.062);
    phSub += (2 * Math.PI * subFreq) / sr;
    const subSig = Math.sin(phSub) * atk * Math.exp(-t / 0.115) * 0.74;

    // Metallic solid-frame & barrel resonance (580 Hz + 1140 Hz + 1890 Hz)
    let frameRing = 0;
    if (t >= 0.004) {
      const tr = t - 0.004;
      phFrameA += (2 * Math.PI * 580) / sr;
      phFrameB += (2 * Math.PI * 1140) / sr;
      phFrameC += (2 * Math.PI * 1890) / sr;
      const envA = Math.exp(-tr / 0.13) * (1 - Math.exp(-tr / 0.004));
      const envB = Math.exp(-tr / 0.085) * (1 - Math.exp(-tr / 0.003));
      const envC = Math.exp(-tr / 0.05) * (1 - Math.exp(-tr / 0.002));
      const mod = 0.7 + 0.3 * frameExc[i];
      frameRing =
        (Math.sin(phFrameA) * 0.17 * envA +
          Math.sin(phFrameB) * 0.11 * envB +
          Math.sin(phFrameC) * 0.065 * envC) *
        mod;
    }

    const handCannonCrack = softClip(
      hammerMetal[i] * 1.55 +
        crackRaw[i] * 1.1 +
        crackLowMid[i] * 1.45 +
        crackHigh[i] * 1.15,
      1.48,
    );

    dry[i] =
      handCannonCrack * 0.88 +
      cannonSig * 1.12 +
      subSig +
      cannonRoar[i] * 0.84 +
      corridorTail[i] * 0.62 +
      frameRing;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 28, gain: 0.36},
      {ms: 59, gain: 0.28},
      {ms: 98, gain: 0.21},
      {ms: 148, gain: 0.155},
      {ms: 212, gain: 0.11},
      {ms: 290, gain: 0.075},
      {ms: 385, gain: 0.048},
      {ms: 480, gain: 0.028},
    ],
    2300,
  );

  return normalizeAndFadeTail(withRoom, 0.95, 3400);
}

export function renderHeavyFirearmPcmSamples(
  id: HeavyFirearmWavId,
): Float32Array {
  switch (id) {
    case 'SFX_SHOTGUN_FIRE':
      return renderShotgunFireSamples();
    case 'SFX_SHOTGUN_PUMP':
      return renderShotgunPumpSamples();
    case 'SFX_MAGNUM_44_FIRE':
      return renderMagnum44FireSamples();
  }
}

export function buildHeavyFirearmWavArrayBuffer(
  id: HeavyFirearmWavId,
): ArrayBuffer {
  const samples = renderHeavyFirearmPcmSamples(id);
  return encodeMonoPcm16Wav(samples, HEAVY_FIREARM_SAMPLE_RATE);
}
