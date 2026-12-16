/**
 * Deterministic studio-grade DSP synthesizer producing 16-bit PCM 44.1 kHz
 * mono RIFF/WAVE `.wav` buffers for Tactical Utilities & Bio-Mist Heal:
 *  - `SFX_BOTTLE_SHATTER` (`0.55s` = 24255 samples)
 *  - `SFX_GRENADE_BLAST` (`0.75s` = 33075 samples)
 *  - `SFX_SNARE_SNAP` (`0.50s` = 22050 samples)
 *  - `SFX_HEAL_SPRAY` (`0.45s` = 19845 samples)
 *
 * Shared between runtime fallback pre-decoding in `game/audioBank.ts` and
 * the offline CLI generator `scripts/generateTacticalUtilityWavs.mjs`.
 */
import {encodeMonoPcm16Wav} from './sidearmWavSynth';

export type TacticalUtilityWavId =
  | 'SFX_BOTTLE_SHATTER'
  | 'SFX_GRENADE_BLAST'
  | 'SFX_SNARE_SNAP'
  | 'SFX_HEAL_SPRAY';

export const TACTICAL_UTILITY_SAMPLE_RATE = 44100;

export const TACTICAL_UTILITY_WAV_SPECS: Record<
  TacticalUtilityWavId,
  {filename: string; durationSec: number; sampleCount: number}
> = {
  SFX_BOTTLE_SHATTER: {
    filename: 'sfx_bottle_shatter.wav',
    durationSec: 0.55,
    sampleCount: 24255, // 0.55 * 44100
  },
  SFX_GRENADE_BLAST: {
    filename: 'sfx_grenade_blast.wav',
    durationSec: 0.75,
    sampleCount: 33075, // 0.75 * 44100
  },
  SFX_SNARE_SNAP: {
    filename: 'sfx_snare_snap.wav',
    durationSec: 0.5,
    sampleCount: 22050, // 0.50 * 44100
  },
  SFX_HEAL_SPRAY: {
    filename: 'sfx_heal_spray.wav',
    durationSec: 0.45,
    sampleCount: 19845, // 0.45 * 44100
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
    Math.max(220, wetCutoffHz * 0.25),
  );
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = dry[i] + wetFiltered[i];
  }
  return out;
}

function normalizeAndFadeTail(
  buf: Float32Array,
  targetPeak = 0.91,
  fadeTailSamples = 1400,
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
 * 1. `sfx_bottle_shatter.wav` (0.55s = 24255 samples @ 44.1 kHz):
 *    Realistic glass bottle smash ([G] Acoustic Decoy):
 *      - sharp initial brittle impact crunch (0-18ms)
 *      - dense cascade of staggered high-Q glass-shard tinkles
 *        (3.0kHz-8.4kHz resonant micro-bursts across 0.02-0.52s)
 *      - concrete room acoustic tail (0.55s).
 */
function renderBottleShatterSamples(): Float32Array {
  const sr = TACTICAL_UTILITY_SAMPLE_RATE;
  const n = TACTICAL_UTILITY_WAV_SPECS.SFX_BOTTLE_SHATTER.sampleCount;
  const rng = createRng(5501001);

  const impactRaw = new Float32Array(n);
  const gritRaw = new Float32Array(n);
  const shardA = new Float32Array(n);
  const shardB = new Float32Array(n);
  const shardC = new Float32Array(n);
  const shardD = new Float32Array(n);
  const neckBounceRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0005 ? t / 0.0005 : 1.0;

    // Initial brittle impact crunch (0-18ms)
    impactRaw[i] = wn * atk * Math.exp(-t / 0.011);

    // Granular glass scatter bed across 0.015s .. 0.34s
    if (t >= 0.012 && t <= 0.36) {
      const tg = t - 0.012;
      const density = rng() < 0.28 ? 1.0 : 0.22;
      gritRaw[i] = wn * density * Math.exp(-tg / 0.115);
    }

    // Thick bottle neck rim settling bounces on concrete (115ms & 215ms)
    if (t >= 0.115 && t <= 0.155) {
      neckBounceRaw[i] += wn * Math.exp(-(t - 0.115) / 0.007);
    }
    if (t >= 0.215 && t <= 0.25) {
      neckBounceRaw[i] += wn * 0.65 * Math.exp(-(t - 0.215) / 0.006);
    }
  }

  // Dense cascade of staggered high-Q glass-shard tinkles (0.015s .. 0.50s)
  const shardScheduleSec: number[] = [
    0.016, 0.022, 0.029, 0.037, 0.045, 0.054, 0.064, 0.076, 0.089, 0.104,
    0.121, 0.138, 0.157, 0.178, 0.201, 0.226, 0.254, 0.285, 0.318, 0.354,
    0.392, 0.432, 0.474,
  ];
  for (let sIdx = 0; sIdx < shardScheduleSec.length; sIdx++) {
    const t0 = shardScheduleSec[sIdx] + (rng() - 0.5) * 0.004;
    const startIdx = Math.max(0, Math.floor(t0 * sr));
    const burstLen = Math.floor((0.0014 + rng() * 0.0022) * sr);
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

  const crunchMid = applyBandpass(impactRaw, sr, 2450, 1.3);
  const crunchHi = applyBandpass(impactRaw, sr, 5200, 1.5);
  const gritScatter = applyBandpass(gritRaw, sr, 4600, 2.0);
  const neckRim = applyBandpass(neckBounceRaw, sr, 2980, 14.0);

  // High-Q glass-shard modal resonators (3.0kHz - 8.4kHz)
  const tinkle3k1 = applyBandpass(shardA, sr, 3140, 16.0);
  const tinkle4k0 = applyBandpass(shardB, sr, 3980, 18.0);
  const tinkle4k9 = applyBandpass(shardC, sr, 4920, 20.0);
  const tinkle5k8 = applyBandpass(shardD, sr, 5840, 22.0);
  const tinkle6k9 = applyBandpass(shardA, sr, 6920, 24.0);
  const tinkle8k1 = applyBandpass(shardB, sr, 8140, 25.0);

  const dry = new Float32Array(n);
  let phBody = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const fBody = 82 + 260 * Math.exp(-t / 0.008);
    phBody += (2 * Math.PI * fBody) / sr;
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

  const cleanDry = applyOnePoleHighpass(dry, sr, 150);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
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

/**
 * 2. `sfx_grenade_blast.wav` (0.75s = 33075 samples @ 44.1 kHz):
 *    Punchy, debris-heavy shrapnel pipe-bomb detonation ([V] Shrapnel Grenade):
 *      - crushing sub-bass shockwave (38-95Hz pressure wave + clipped propellant roar)
 *      - razor-sharp metallic shrapnel whiz/clatter (0.04-0.38s)
 *      - heavy underground concrete hall rumble tail (0.75s).
 */
function renderGrenadeBlastSamples(): Float32Array {
  const sr = TACTICAL_UTILITY_SAMPLE_RATE;
  const n = TACTICAL_UTILITY_WAV_SPECS.SFX_GRENADE_BLAST.sampleCount;
  const rng = createRng(7502002);

  const transientRaw = new Float32Array(n);
  const roarRaw = new Float32Array(n);
  const whizRawA = new Float32Array(n);
  const whizRawB = new Float32Array(n);
  const debrisRaw = new Float32Array(n);
  const rumbleRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0012 ? t / 0.0012 : 1.0;

    // Initial detonation snap (0-26ms)
    transientRaw[i] = wn * atk * Math.exp(-t / 0.014);
    // Clipped propellant roar (0-240ms)
    roarRaw[i] = wn * atk * Math.exp(-t / 0.095);
    // Concrete hall low rumble bed (0-720ms)
    rumbleRaw[i] = wn * Math.exp(-Math.max(0, t - 0.015) / 0.23);

    // Metallic shrapnel Doppler whiz beds (0.035-0.28s)
    if (t >= 0.032 && t <= 0.24) {
      whizRawA[i] = wn * Math.sin(((t - 0.032) / 0.208) * Math.PI);
    }
    if (t >= 0.075 && t <= 0.34) {
      whizRawB[i] = wn * Math.sin(((t - 0.075) / 0.265) * Math.PI);
    }
  }

  // Debris & shrapnel metallic clatter impacts (0.045s .. 0.42s)
  const debrisTimesSec = [
    0.045, 0.068, 0.092, 0.118, 0.145, 0.176, 0.208, 0.242, 0.282, 0.326,
    0.372,
  ];
  for (let d = 0; d < debrisTimesSec.length; d++) {
    const startIdx = Math.floor(debrisTimesSec[d] * sr);
    const len = Math.floor((0.0022 + rng() * 0.0035) * sr);
    const amp = (0.75 + rng() * 0.45) * Math.exp(-d / 5.5);
    for (let k = 0; k < len && startIdx + k < n; k++) {
      debrisRaw[startIdx + k] +=
        (rng() * 2 - 1) * amp * Math.exp(-k / Math.max(8, len * 0.4));
    }
  }

  const snapCrack = applyBandpass(transientRaw, sr, 2400, 1.0);
  const propellantMid = applyOnePoleLowpass(roarRaw, sr, 2400, 220);
  const shrapnelWhizA = applyCurveBandpass(whizRawA, sr, 4.6, (t) => {
    const u = Math.max(0, Math.min(1, (t - 0.032) / 0.208));
    return 4400 * Math.pow(1350 / 4400, u);
  });
  const shrapnelWhizB = applyCurveBandpass(whizRawB, sr, 5.2, (t) => {
    const u = Math.max(0, Math.min(1, (t - 0.075) / 0.265));
    return 5900 * Math.pow(1850 / 5900, u);
  });
  const debrisPingA = applyBandpass(debrisRaw, sr, 2750, 12.0);
  const debrisPingB = applyBandpass(debrisRaw, sr, 4380, 14.0);
  const debrisCrunch = applyBandpass(debrisRaw, sr, 1350, 1.8);
  const hallRumble = applyOnePoleLowpass(rumbleRaw, sr, 240, 75);

  const dry = new Float32Array(n);
  let phSub = 0;
  let phPunch = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const atk = t < 0.0014 ? t / 0.0014 : 1.0;

    // Crushing sub-bass shockwave (95 Hz -> 38 Hz -> 26 Hz)
    const subFreq = 26 + 69 * Math.exp(-t / 0.068);
    phSub += (2 * Math.PI * subFreq) / sr;
    const subWave = Math.sin(phSub) * atk * Math.exp(-t / 0.195);

    const punchFreq = 58 + 145 * Math.exp(-t / 0.025);
    phPunch += (2 * Math.PI * punchFreq) / sr;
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
    sr,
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

/**
 * 3. `sfx_snare_snap.wav` (0.50s = 22050 samples @ 44.1 kHz):
 *    Mechanical tripwire stake snap (0.00-0.09s: spring-loaded steel clamp slam +
 *    wire whip) immediately followed by a high-voltage stun discharge (0.09-0.48s:
 *    60Hz/120Hz arc hum + crackling electrical discharge snaps).
 */
function renderSnareSnapSamples(): Float32Array {
  const sr = TACTICAL_UTILITY_SAMPLE_RATE;
  const n = TACTICAL_UTILITY_WAV_SPECS.SFX_SNARE_SNAP.sampleCount;
  const rng = createRng(5003003);

  const clampRaw = new Float32Array(n);
  const wireWhipRaw = new Float32Array(n);
  const arcBedRaw = new Float32Array(n);
  const sparkExcA = new Float32Array(n);
  const sparkExcB = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;

    // 0.00 - 0.045s: Spring-loaded steel clamp slam
    if (t <= 0.055) {
      const atk = t < 0.0006 ? t / 0.0006 : 1.0;
      clampRaw[i] = wn * atk * Math.exp(-t / 0.011);
    }

    // 0.012 - 0.09s: Taut steel wire whip
    if (t >= 0.012 && t <= 0.095) {
      const tw = t - 0.012;
      wireWhipRaw[i] =
        wn * Math.sin(Math.min(1, tw / 0.075) * Math.PI) * Math.exp(-tw / 0.032);
    }

    // 0.09 - 0.48s: Ionized electrical arc air hiss
    if (t >= 0.088 && t <= 0.485) {
      const ta = t - 0.088;
      const atkA = ta < 0.004 ? ta / 0.004 : 1.0;
      const sputter = 0.55 + 0.45 * Math.sin(ta * 220) * Math.cos(ta * 96);
      arcBedRaw[i] = wn * atkA * sputter * Math.exp(-ta / 0.165);
    }
  }

  // Crackling electrical discharge snaps across 0.09s .. 0.46s
  const arcTimes: number[] = [];
  let cursor = 0.092;
  while (cursor < 0.455) {
    arcTimes.push(cursor);
    cursor += 0.009 + rng() * 0.022;
  }
  for (let a = 0; a < arcTimes.length; a++) {
    const startIdx = Math.floor(arcTimes[a] * sr);
    const len = Math.floor((0.0014 + rng() * 0.0022) * sr);
    const amp = (0.75 + rng() * 0.55) * Math.exp(-(arcTimes[a] - 0.09) / 0.22);
    const tgt = a % 2 === 0 ? sparkExcA : sparkExcB;
    for (let k = 0; k < len && startIdx + k < n; k++) {
      tgt[startIdx + k] +=
        (rng() * 2 - 1) * amp * Math.exp(-k / Math.max(6, len * 0.34));
    }
  }

  const clampMid = applyBandpass(clampRaw, sr, 1580, 1.8);
  const clampClack = applyBandpass(clampRaw, sr, 3240, 3.0);
  const wireWhip = applyCurveBandpass(wireWhipRaw, sr, 2.4, (t) => {
    const u = Math.max(0, Math.min(1, (t - 0.012) / 0.078));
    if (u < 0.4) return 1650 * Math.pow(4600 / 1650, u / 0.4);
    return 4600 * Math.pow(1250 / 4600, (u - 0.4) / 0.6);
  });

  const spark2k3 = applyBandpass(sparkExcA, sr, 2350, 3.3);
  const spark3k7 = applyBandpass(sparkExcB, sr, 3720, 3.8);
  const spark5k4 = applyBandpass(sparkExcA, sr, 5420, 4.2);
  const spark6k8 = applyBandpass(sparkExcB, sr, 6780, 4.5);
  const arcPlasma = applyCurveBandpass(arcBedRaw, sr, 1.35, (t) => {
    const u = Math.max(0, Math.min(1, (t - 0.088) / 0.38));
    return 4300 * Math.pow(1850 / 4300, u);
  });

  const dry = new Float32Array(n);
  let phClamp = 0;
  let phWire = 0;
  let phHum = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;

    // Mechanical steel clamp slam body (0-32ms)
    const fClamp = 62 + 168 * Math.exp(-t / 0.012);
    phClamp += (2 * Math.PI * fClamp) / sr;
    const clampBody =
      t <= 0.065
        ? Math.sin(phClamp) * (t < 0.001 ? t / 0.001 : 1) * Math.exp(-t / 0.018) * 0.88
        : 0;

    // Brief metallic wire spring twang (0.015-0.095s)
    let wireTwang = 0;
    if (t >= 0.015 && t <= 0.11) {
      const tw = t - 0.015;
      phWire += (2 * Math.PI * (640 - 180 * Math.min(1, tw / 0.08))) / sr;
      wireTwang = Math.sin(phWire) * Math.exp(-tw / 0.028) * 0.24;
    }

    // 0.09-0.48s: 60Hz/120Hz arc transformer hum
    let arcHum = 0;
    if (t >= 0.088) {
      const ta = t - 0.088;
      phHum += (2 * Math.PI * 60) / sr;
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
    sr,
    [
      {ms: 16, gain: 0.24},
      {ms: 37, gain: 0.15},
      {ms: 68, gain: 0.085},
    ],
    3400,
  );
  return normalizeAndFadeTail(withRoom, 0.92, 1600);
}

/**
 * 4. `sfx_heal_spray.wav` (0.45s = 19845 samples @ 44.1 kHz):
 *    Pressurized antiseptic bio-mist aerosol hiss (shaped 2.2kHz-5.8kHz
 *    nozzle hiss envelope) layered with a warm, soothing medical chime tone
 *    (523.25Hz + 659.25Hz + 783.99Hz soft harmonic swell) for [H] Quick-Heal / Bio-Gel.
 */
function renderHealSpraySamples(): Float32Array {
  const sr = TACTICAL_UTILITY_SAMPLE_RATE;
  const n = TACTICAL_UTILITY_WAV_SPECS.SFX_HEAL_SPRAY.sampleCount;
  const rng = createRng(4504004);

  const capClickRaw = new Float32Array(n);
  const mistBodyRaw = new Float32Array(n);
  const mistFineRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;

    // Subtle canister valve press click (0-14ms)
    if (t <= 0.018) {
      capClickRaw[i] = wn * Math.exp(-t / 0.0045);
    }

    // Pressurized aerosol nozzle envelope (18ms smooth rise -> sustain -> soft tail)
    const rise = Math.min(1, t / 0.022);
    const bodyDecay =
      t < 0.24 ? 1.0 : Math.exp(-(t - 0.24) / 0.085);
    const fineDecay =
      t < 0.2 ? 1.0 : Math.exp(-(t - 0.2) / 0.095);
    mistBodyRaw[i] = wn * rise * bodyDecay;
    mistFineRaw[i] = wn * rise * fineDecay;
  }

  const nozzleClick = applyBandpass(capClickRaw, sr, 2150, 2.2);
  const aerosolMid = applyCurveBandpass(mistBodyRaw, sr, 1.05, (t) => {
    const u = Math.min(1, t / 0.42);
    return 2400 + 2100 * Math.sin(u * Math.PI * 0.65);
  });
  const aerosolAir = applyCurveBandpass(mistFineRaw, sr, 1.2, (t) => {
    const u = Math.min(1, t / 0.42);
    return 5650 - 1850 * u;
  });

  // Warm soothing C-major harmonic swell (523.25 Hz + 659.25 Hz + 783.99 Hz)
  // Soft 32ms attack cosine envelope + warm harmonic bloom (no harsh beeps)
  const dry = new Float32Array(n);
  let phC5 = 0;
  let phE5 = 0;
  let phG5 = 0;
  let phPress = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;

    // Subtle canister pressure release puff
    phPress += (2 * Math.PI * (140 - 65 * Math.min(1, t / 0.04))) / sr;
    const pressThump = Math.sin(phPress) * Math.exp(-t / 0.018) * 0.18;

    const swell = (startSec: number, peakSec: number, decaySec: number) => {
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

    phC5 += (2 * Math.PI * 523.25) / sr;
    phE5 += (2 * Math.PI * 659.25) / sr;
    phG5 += (2 * Math.PI * 783.99) / sr;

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

  const cleanDry = applyOnePoleHighpass(dry, sr, 90);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 18, gain: 0.2},
      {ms: 41, gain: 0.13},
      {ms: 72, gain: 0.075},
    ],
    3800,
  );
  return normalizeAndFadeTail(withRoom, 0.88, 1800);
}

export function renderTacticalUtilityPcmSamples(
  id: TacticalUtilityWavId,
): Float32Array {
  switch (id) {
    case 'SFX_BOTTLE_SHATTER':
      return renderBottleShatterSamples();
    case 'SFX_GRENADE_BLAST':
      return renderGrenadeBlastSamples();
    case 'SFX_SNARE_SNAP':
      return renderSnareSnapSamples();
    case 'SFX_HEAL_SPRAY':
      return renderHealSpraySamples();
  }
}

export function buildTacticalUtilityWavArrayBuffer(
  id: TacticalUtilityWavId,
): ArrayBuffer {
  const samples = renderTacticalUtilityPcmSamples(id);
  return encodeMonoPcm16Wav(samples, TACTICAL_UTILITY_SAMPLE_RATE);
}
