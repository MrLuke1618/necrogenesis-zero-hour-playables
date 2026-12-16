/**
 * Deterministic studio-grade DSP synthesizer producing 16-bit PCM 44.1 kHz
 * mono RIFF/WAVE `.wav` buffers for Canonical Melee & Riot Shield Ricochet SFX:
 *  - `SFX_KNIFE_SLASH` (`0.20s` = 8820 samples)
 *  - `SFX_KNIFE_HIT` (`0.25s` = 11025 samples)
 *  - `SFX_BATON_SWING` (`0.22s` = 9702 samples)
 *  - `SFX_BATON_SHOCK` (`0.40s` = 17640 samples)
 *  - `SFX_ARMOR_RICOCHET` (`0.30s` = 13230 samples)
 *
 * Shared between runtime fallback pre-decoding in `game/audioBank.ts` and
 * the offline CLI generator `scripts/generateCanonicalMeleeWavs.mjs`.
 */
import {encodeMonoPcm16Wav} from './sidearmWavSynth';

export type CanonicalMeleeWavId =
  | 'SFX_KNIFE_SLASH'
  | 'SFX_KNIFE_HIT'
  | 'SFX_BATON_SWING'
  | 'SFX_BATON_SHOCK'
  | 'SFX_ARMOR_RICOCHET';

export const CANONICAL_MELEE_SAMPLE_RATE = 44100;

export const CANONICAL_MELEE_WAV_SPECS: Record<
  CanonicalMeleeWavId,
  {filename: string; durationSec: number; sampleCount: number}
> = {
  SFX_KNIFE_SLASH: {
    filename: 'sfx_knife_slash.wav',
    durationSec: 0.2,
    sampleCount: 8820, // 0.20 * 44100
  },
  SFX_KNIFE_HIT: {
    filename: 'sfx_knife_hit.wav',
    durationSec: 0.25,
    sampleCount: 11025, // 0.25 * 44100
  },
  SFX_BATON_SWING: {
    filename: 'sfx_baton_swing.wav',
    durationSec: 0.22,
    sampleCount: 9702, // 0.22 * 44100
  },
  SFX_BATON_SHOCK: {
    filename: 'sfx_baton_shock.wav',
    durationSec: 0.4,
    sampleCount: 17640, // 0.40 * 44100
  },
  SFX_ARMOR_RICOCHET: {
    filename: 'sfx_armor_ricochet.wav',
    durationSec: 0.3,
    sampleCount: 13230, // 0.30 * 44100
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

function applyCurveBandpass(
  input: Float32Array,
  sampleRate: number,
  q: number,
  freqAtSec: (tSec: number) => number,
): Float32Array {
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
  fadeTailSamples = 950,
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
 * 1. `sfx_knife_slash.wav` (0.20s = 8820 samples @ 44.1 kHz):
 *    Fast steel blade air-slice with crisp swept aerodynamic whoosh
 *    (`650Hz -> 2.4kHz -> 900Hz` noise-filtered jet) and subtle hilt-wrist cloth snap.
 */
function renderKnifeSlashSamples(): Float32Array {
  const sr = CANONICAL_MELEE_SAMPLE_RATE;
  const n = CANONICAL_MELEE_WAV_SPECS.SFX_KNIFE_SLASH.sampleCount;
  const rng = createRng(4102001);

  const airRaw = new Float32Array(n);
  const clothRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    // Fast aerodynamic arc peaking at ~45ms
    const rise = Math.min(1, t / 0.032);
    const fall = Math.exp(-Math.max(0, t - 0.032) / 0.044);
    airRaw[i] = wn * rise * fall;

    // Subtle hilt-wrist leather/cloth snap around 12-38ms
    if (t >= 0.01 && t <= 0.055) {
      const tc = t - 0.01;
      clothRaw[i] = wn * Math.exp(-tc / 0.0085);
    }
  }

  // Swept aerodynamic jet: 650 Hz -> 2400 Hz -> 900 Hz
  const mainWhoosh = applyCurveBandpass(airRaw, sr, 1.35, (t) => {
    if (t < 0.065) {
      const u = t / 0.065;
      return 650 * Math.pow(2400 / 650, u);
    }
    const u = Math.min(1, (t - 0.065) / 0.125);
    return 2400 * Math.pow(900 / 2400, u);
  });

  // High steel edge air shear (1800 Hz -> 4200 Hz -> 1600 Hz)
  const edgeShear = applyCurveBandpass(airRaw, sr, 1.9, (t) => {
    if (t < 0.06) {
      const u = t / 0.06;
      return 1800 * Math.pow(4200 / 1800, u);
    }
    const u = Math.min(1, (t - 0.06) / 0.13);
    return 4200 * Math.pow(1600 / 4200, u);
  });

  // Subtle steel ring resonance excited strictly by the filtered air noise
  const steelShimmerA = applyBandpass(airRaw, sr, 3240, 8.0);
  const steelShimmerB = applyBandpass(airRaw, sr, 4920, 9.0);

  const clothSnapMid = applyBandpass(clothRaw, sr, 960, 1.6);
  const clothSnapHi = applyBandpass(clothRaw, sr, 2150, 2.2);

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

  const cleanDry = applyOnePoleHighpass(dry, sr, 140);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 11, gain: 0.15},
      {ms: 25, gain: 0.075},
    ],
    2800,
  );
  return normalizeAndFadeTail(withRoom, 0.88, 720);
}

/**
 * 2. `sfx_knife_hit.wav` (0.25s = 11025 samples @ 44.1 kHz):
 *    Visceral close-quarters impact thud:
 *      - heavy low-mid punch (`75-165Hz` damped body thump)
 *      - sharp wet-tissue slash transient (`0-22ms`)
 *      - tight grit crunch.
 */
function renderKnifeHitSamples(): Float32Array {
  const sr = CANONICAL_MELEE_SAMPLE_RATE;
  const n = CANONICAL_MELEE_WAV_SPECS.SFX_KNIFE_HIT.sampleCount;
  const rng = createRng(4102502);

  const slashRaw = new Float32Array(n);
  const squishRaw = new Float32Array(n);
  const gritRaw = new Float32Array(n);

  // Deterministic grit crunch micro-pops across 0.004s .. 0.068s
  const gritTimes = [0.004, 0.01, 0.017, 0.025, 0.036, 0.049, 0.062];
  for (let g = 0; g < gritTimes.length; g++) {
    const startIdx = Math.floor(gritTimes[g] * sr);
    const len = Math.floor((0.002 + rng() * 0.003) * sr);
    const amp = (0.7 + rng() * 0.4) * Math.exp(-g / 4.0);
    for (let k = 0; k < len && startIdx + k < n; k++) {
      gritRaw[startIdx + k] +=
        (rng() * 2 - 1) * amp * Math.exp(-k / Math.max(8, len * 0.4));
    }
  }

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0007 ? t / 0.0007 : 1.0;

    // Sharp wet-tissue slash transient (0-22ms)
    slashRaw[i] = wn * atk * Math.exp(-t / 0.011);
    // Wet tissue tear & squish (0-65ms)
    squishRaw[i] = wn * atk * Math.exp(-t / 0.032);
  }

  const slashEdge = applyBandpass(slashRaw, sr, 2450, 1.2);
  const slashAir = applyBandpass(slashRaw, sr, 4650, 1.3);
  const wetSquish = applyCurveBandpass(squishRaw, sr, 1.4, (t) => {
    const u = Math.min(1, t / 0.065);
    return 1450 * Math.pow(420 / 1450, u);
  });
  const gritMid = applyBandpass(gritRaw, sr, 1850, 2.2);
  const gritHi = applyBandpass(gritRaw, sr, 3550, 2.5);

  const dry = new Float32Array(n);
  let phBody = 0;
  let phSub = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const atk = t < 0.0012 ? t / 0.0012 : 1.0;

    // Heavy low-mid body thump (165 Hz -> 75 Hz -> 42 Hz)
    const bodyFreq = 42 + 123 * Math.exp(-t / 0.026);
    phBody += (2 * Math.PI * bodyFreq) / sr;
    const bodySig =
      (Math.sin(phBody) * 0.8 + Math.sin(phBody * 1.98) * 0.2) *
      atk *
      Math.exp(-t / 0.056);

    const subFreq = 32 + 52 * Math.exp(-t / 0.035);
    phSub += (2 * Math.PI * subFreq) / sr;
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
    sr,
    [
      {ms: 15, gain: 0.22},
      {ms: 33, gain: 0.13},
      {ms: 58, gain: 0.065},
    ],
    2200,
  );
  return normalizeAndFadeTail(withRoom, 0.92, 950);
}

/**
 * 3. `sfx_baton_swing.wav` (0.22s = 9702 samples @ 44.1 kHz):
 *    Heavy polymer-and-steel baton air swing:
 *      - deeper weighty mid-bass swoosh (`260Hz -> 620Hz -> 220Hz`)
 *      - subtle internal capacitor hum.
 */
function renderBatonSwingSamples(): Float32Array {
  const sr = CANONICAL_MELEE_SAMPLE_RATE;
  const n = CANONICAL_MELEE_WAV_SPECS.SFX_BATON_SWING.sampleCount;
  const rng = createRng(4102203);

  const heavyAirRaw = new Float32Array(n);
  const wakeAirRaw = new Float32Array(n);
  const gripRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const rise = Math.min(1, t / 0.044);
    const fall = Math.exp(-Math.max(0, t - 0.044) / 0.054);
    heavyAirRaw[i] = wn * rise * fall;
    wakeAirRaw[i] = wn * rise * Math.exp(-Math.max(0, t - 0.04) / 0.048);

    if (t >= 0.008 && t <= 0.048) {
      gripRaw[i] = wn * Math.exp(-(t - 0.008) / 0.008);
    }
  }

  // Weighty mid-bass swoosh: 260 Hz -> 620 Hz -> 220 Hz
  const midBassSwoosh = applyCurveBandpass(heavyAirRaw, sr, 1.2, (t) => {
    if (t < 0.075) {
      const u = t / 0.075;
      return 260 * Math.pow(620 / 260, u);
    }
    const u = Math.min(1, (t - 0.075) / 0.135);
    return 620 * Math.pow(220 / 620, u);
  });

  // Secondary polymer shaft wake: 520 Hz -> 1250 Hz -> 420 Hz
  const shaftWake = applyCurveBandpass(wakeAirRaw, sr, 1.35, (t) => {
    if (t < 0.072) {
      const u = t / 0.072;
      return 520 * Math.pow(1250 / 520, u);
    }
    const u = Math.min(1, (t - 0.072) / 0.135);
    return 1250 * Math.pow(420 / 1250, u);
  });

  const gripSnap = applyBandpass(gripRaw, sr, 880, 1.7);

  const dry = new Float32Array(n);
  let phCap = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    // Subtle internal capacitor hum (120Hz/240Hz quiet magnetic whine modulated by swing arc)
    const swingBell = Math.sin(Math.min(1, t / 0.19) * Math.PI);
    const capPitch = 118 + 26 * swingBell;
    phCap += (2 * Math.PI * capPitch) / sr;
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

  const cleanDry = applyOnePoleHighpass(dry, sr, 75);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 13, gain: 0.18},
      {ms: 29, gain: 0.09},
    ],
    2200,
  );
  return normalizeAndFadeTail(withRoom, 0.88, 820);
}

/**
 * 4. `sfx_baton_shock.wav` (0.40s = 17640 samples @ 44.1 kHz):
 *    Crisp high-voltage electric arc crackle:
 *      - heavy physical baton impact thud (`0-18ms`)
 *      - `60Hz/120Hz` transformer buzz
 *      - jagged high-voltage plasma spark snaps (`2.2kHz-6.8kHz` stochastic arc discharges).
 */
function renderBatonShockSamples(): Float32Array {
  const sr = CANONICAL_MELEE_SAMPLE_RATE;
  const n = CANONICAL_MELEE_WAV_SPECS.SFX_BATON_SHOCK.sampleCount;
  const rng = createRng(4104004);

  const impactRaw = new Float32Array(n);
  const arcExcA = new Float32Array(n);
  const arcExcB = new Float32Array(n);
  const arcBedRaw = new Float32Array(n);

  // Jagged stochastic plasma arc discharges across 0.003s .. 0.355s
  const arcTimes: number[] = [];
  let cursor = 0.003;
  while (cursor < 0.355) {
    arcTimes.push(cursor);
    cursor += 0.0075 + rng() * 0.019;
  }

  for (let p = 0; p < arcTimes.length; p++) {
    const startIdx = Math.floor(arcTimes[p] * sr);
    const len = Math.floor((0.0012 + rng() * 0.0022) * sr);
    const amp = (0.72 + rng() * 0.55) * Math.exp(-arcTimes[p] / 0.22);
    const tgt = p % 2 === 0 ? arcExcA : arcExcB;
    for (let k = 0; k < len && startIdx + k < n; k++) {
      const wn = rng() * 2 - 1;
      tgt[startIdx + k] += wn * amp * Math.exp(-k / Math.max(6, len * 0.32));
    }
  }

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0008 ? t / 0.0008 : 1.0;

    // Physical baton impact (0-18ms)
    impactRaw[i] = wn * atk * Math.exp(-t / 0.011);

    // Ionized plasma air hiss bed modulated with jagged flutter
    const flutter = 0.55 + 0.45 * Math.sin(t * 210) * Math.cos(t * 95);
    arcBedRaw[i] = wn * atk * flutter * Math.exp(-t / 0.145);
  }

  const impactSnap = applyBandpass(impactRaw, sr, 960, 1.3);
  const impactCrack = applyBandpass(impactRaw, sr, 2450, 1.6);

  // High-voltage plasma spark snaps (2.2kHz - 6.8kHz)
  const spark2k3 = applyBandpass(arcExcA, sr, 2320, 3.2);
  const spark3k6 = applyBandpass(arcExcB, sr, 3620, 3.6);
  const spark5k1 = applyBandpass(arcExcA, sr, 5120, 4.0);
  const spark6k7 = applyBandpass(arcExcB, sr, 6720, 4.2);
  const plasmaBed = applyCurveBandpass(arcBedRaw, sr, 1.25, (t) => {
    const u = Math.min(1, t / 0.36);
    return 4600 * Math.pow(1900 / 4600, u);
  });

  const dry = new Float32Array(n);
  let phThud = 0;
  let phBuzz = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const atk = t < 0.0012 ? t / 0.0012 : 1.0;

    // Physical baton impact thud (0-18ms heavy drop)
    const thudFreq = 44 + 138 * Math.exp(-t / 0.016);
    phThud += (2 * Math.PI * thudFreq) / sr;
    const thudSig =
      (Math.sin(phThud) * 0.8 + Math.sin(phThud * 1.95) * 0.2) *
      atk *
      Math.exp(-t / 0.036);

    // 60Hz / 120Hz transformer buzz with odd harmonics & arc sputter gate
    phBuzz += (2 * Math.PI * 60) / sr;
    const buzzEnv = atk * Math.exp(-Math.max(0, t - 0.01) / 0.175);
    const gate = 0.65 + 0.35 * Math.sin(t * 175);
    const transformerRaw =
      Math.sin(phBuzz) * 0.45 +
      Math.sin(phBuzz * 2) * 0.72 +
      Math.sin(phBuzz * 3) * 0.38 +
      Math.sin(phBuzz * 4) * 0.24 +
      Math.sin(phBuzz * 5) * 0.14;
    const transformerBuzz = softClip(transformerRaw, 1.45) * buzzEnv * gate * 0.56;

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
    sr,
    [
      {ms: 18, gain: 0.25},
      {ms: 41, gain: 0.17},
      {ms: 74, gain: 0.095},
    ],
    3600,
  );
  return normalizeAndFadeTail(withRoom, 0.92, 1450);
}

/**
 * 5. `sfx_armor_ricochet.wav` (0.30s = 13230 samples @ 44.1 kHz):
 *    Sharp metallic ping + spark crackle when light bullets or frontal knife
 *    slashes deflect off an Armored Riot Husk shield:
 *      - crisp high-Q alloy plate resonance (~2150Hz + 3420Hz + 4880Hz inharmonic ping)
 *      - bright ballistic spark-scrape transient.
 */
function renderArmorRicochetSamples(): Float32Array {
  const sr = CANONICAL_MELEE_SAMPLE_RATE;
  const n = CANONICAL_MELEE_WAV_SPECS.SFX_ARMOR_RICOCHET.sampleCount;
  const rng = createRng(4103005);

  const strikeRaw = new Float32Array(n);
  const scrapeRaw = new Float32Array(n);
  const sparkRaw = new Float32Array(n);

  // Brief secondary spark crackles at 12-78ms
  const sparkOffsets = [0.008, 0.019, 0.032, 0.048, 0.068];
  for (let sIdx = 0; sIdx < sparkOffsets.length; sIdx++) {
    const startIdx = Math.floor(sparkOffsets[sIdx] * sr);
    const len = Math.floor((0.0016 + rng() * 0.0022) * sr);
    const amp = (0.65 + rng() * 0.4) * Math.exp(-sIdx / 3.0);
    for (let k = 0; k < len && startIdx + k < n; k++) {
      sparkRaw[startIdx + k] +=
        (rng() * 2 - 1) * amp * Math.exp(-k / Math.max(6, len * 0.35));
    }
  }

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0005 ? t / 0.0005 : 1.0;

    // Sharp ballistic strike transient (0-12ms)
    strikeRaw[i] = wn * atk * Math.exp(-t / 0.007);
    // Bright metallic grazing spark-scrape (0-32ms)
    scrapeRaw[i] = wn * atk * Math.exp(-t / 0.017);
  }

  const strikeCrack = applyBandpass(strikeRaw, sr, 2950, 1.5);
  const scrapeSweep = applyCurveBandpass(scrapeRaw, sr, 1.8, (t) => {
    const u = Math.min(1, t / 0.045);
    return 3600 + 2900 * u;
  });
  const sparkCrackle = applyBandpass(sparkRaw, sr, 5400, 3.0);

  // High-Q alloy plate modal resonators excited by the strike impulse (no raw continuous osc!)
  const mode2150 = applyBandpass(strikeRaw, sr, 2150, 28);
  const mode3420 = applyBandpass(strikeRaw, sr, 3420, 34);
  const mode4880 = applyBandpass(strikeRaw, sr, 4880, 38);

  const dry = new Float32Array(n);
  let phPlate = 0;
  let phM1 = 0;
  let phM2 = 0;
  let phM3 = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const atk = t < 0.0008 ? t / 0.0008 : 1.0;

    // Dense steel plate impact thud (0-16ms)
    const plateFreq = 180 + 440 * Math.exp(-t / 0.009);
    phPlate += (2 * Math.PI * plateFreq) / sr;
    const plateImpact = Math.sin(phPlate) * atk * Math.exp(-t / 0.018) * 0.42;

    // Damped inharmonic alloy plate ring (~2150Hz + 3420Hz + 4880Hz)
    phM1 += (2 * Math.PI * 2150) / sr;
    phM2 += (2 * Math.PI * 3420) / sr;
    phM3 += (2 * Math.PI * 4880) / sr;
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

  const cleanDry = applyOnePoleHighpass(dry, sr, 180);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 16, gain: 0.24},
      {ms: 36, gain: 0.15},
      {ms: 66, gain: 0.08},
    ],
    4400,
  );
  return normalizeAndFadeTail(withRoom, 0.91, 1100);
}

export function renderCanonicalMeleePcmSamples(
  id: CanonicalMeleeWavId,
): Float32Array {
  switch (id) {
    case 'SFX_KNIFE_SLASH':
      return renderKnifeSlashSamples();
    case 'SFX_KNIFE_HIT':
      return renderKnifeHitSamples();
    case 'SFX_BATON_SWING':
      return renderBatonSwingSamples();
    case 'SFX_BATON_SHOCK':
      return renderBatonShockSamples();
    case 'SFX_ARMOR_RICOCHET':
      return renderArmorRicochetSamples();
  }
}

export function buildCanonicalMeleeWavArrayBuffer(
  id: CanonicalMeleeWavId,
): ArrayBuffer {
  const samples = renderCanonicalMeleePcmSamples(id);
  return encodeMonoPcm16Wav(samples, CANONICAL_MELEE_SAMPLE_RATE);
}
