/**
 * Deterministic studio-grade DSP synthesizer producing 16-bit PCM 44.1 kHz
 * mono RIFF/WAVE `.wav` buffers for all 5 Sector-09 Enemy Archetypes:
 *  - `SFX_SHAMBLER_GROAN` (`0.65s` = 28665 samples) — Necro-Shambler idle/aggro throat rattle
 *  - `SFX_SHAMBLER_DIE` (`0.55s` = 24255 samples) — Necro-Shambler collapsing exhale + slump thud
 *  - `SFX_STALKER_SHRIEK` (`0.45s` = 19845 samples) — Feral Stalker piercing pre-lunge screech
 *  - `SFX_CRAWLER_CHITTER` (`0.40s` = 17640 samples) — Blind Crawler mandible echolocation clicks
 *  - `SFX_SPITTER_GURGLE` (`0.40s` = 17640 samples) — Bio-Spitter caustic bubbling throat swell
 *  - `SFX_ACID_SPLAT` (`0.45s` = 19845 samples) — Bio-Spitter chemical splash + fizzle
 *  - `SFX_RIOTHUSK_MARCH` (`0.35s` = 15435 samples) — Armored Riot Husk boot thud + shield rattle
 *  - `SFX_RIOTHUSK_BASH` (`0.45s` = 19845 samples) — Armored Riot Husk resonant shield slam clang
 *
 * Shared between runtime fallback pre-decoding in `game/audioBank.ts` and
 * the offline CLI generator `scripts/generateMutantVocalsWavs.mjs`.
 */
import {encodeMonoPcm16Wav} from './sidearmWavSynth';

export type MutantVocalsWavId =
  | 'SFX_SHAMBLER_GROAN'
  | 'SFX_SHAMBLER_DIE'
  | 'SFX_STALKER_SHRIEK'
  | 'SFX_CRAWLER_CHITTER'
  | 'SFX_SPITTER_GURGLE'
  | 'SFX_ACID_SPLAT'
  | 'SFX_RIOTHUSK_MARCH'
  | 'SFX_RIOTHUSK_BASH';

export const MUTANT_VOCALS_SAMPLE_RATE = 44100;

export const MUTANT_VOCALS_WAV_SPECS: Record<
  MutantVocalsWavId,
  {filename: string; durationSec: number; sampleCount: number}
> = {
  SFX_SHAMBLER_GROAN: {
    filename: 'sfx_shambler_groan.wav',
    durationSec: 0.65,
    sampleCount: 28665,
  },
  SFX_SHAMBLER_DIE: {
    filename: 'sfx_shambler_die.wav',
    durationSec: 0.55,
    sampleCount: 24255,
  },
  SFX_STALKER_SHRIEK: {
    filename: 'sfx_stalker_shriek.wav',
    durationSec: 0.45,
    sampleCount: 19845,
  },
  SFX_CRAWLER_CHITTER: {
    filename: 'sfx_crawler_chitter.wav',
    durationSec: 0.4,
    sampleCount: 17640,
  },
  SFX_SPITTER_GURGLE: {
    filename: 'sfx_spitter_gurgle.wav',
    durationSec: 0.4,
    sampleCount: 17640,
  },
  SFX_ACID_SPLAT: {
    filename: 'sfx_acid_splat.wav',
    durationSec: 0.45,
    sampleCount: 19845,
  },
  SFX_RIOTHUSK_MARCH: {
    filename: 'sfx_riothusk_march.wav',
    durationSec: 0.35,
    sampleCount: 15435,
  },
  SFX_RIOTHUSK_BASH: {
    filename: 'sfx_riothusk_bash.wav',
    durationSec: 0.45,
    sampleCount: 19845,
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

function makePinkNoise(n: number, rng: () => number): Float32Array {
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
      Math.max(0.004, (2 * Math.PI * fc) / (2 * Math.PI * fc + sampleRate)),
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

function rosenbergGlottalPulse(phase01: number): number {
  const tp = 0.36;
  const tn = 0.54;
  if (phase01 < tp) {
    return 0.5 * (1 - Math.cos((Math.PI * phase01) / tp));
  }
  if (phase01 < tn) {
    return Math.cos((Math.PI * (phase01 - tp)) / (2 * (tn - tp)));
  }
  return 0;
}

function shapeVocalFormants(
  glottalSource: Float32Array,
  sampleRate: number,
  f1Curve: (t: number) => number,
  f2Curve: (t: number) => number,
  f3Hz: number,
  gains: {g1: number; g2: number; g3: number},
): Float32Array {
  const f1 = applyCurveBandpass(glottalSource, sampleRate, 4.6, f1Curve);
  const f2 = applyCurveBandpass(glottalSource, sampleRate, 5.8, f2Curve);
  const f3 = applyBandpass(glottalSource, sampleRate, f3Hz, 7.2);
  const out = new Float32Array(glottalSource.length);
  for (let i = 0; i < glottalSource.length; i++) {
    out[i] = f1[i] * gains.g1 + f2[i] * gains.g2 + f3[i] * gains.g3;
  }
  return out;
}

/**
 * 1. `sfx_shambler_groan.wav` (0.65s = 28665 samples):
 *    Low, raspy necrotic throat rattle (~78-105Hz growl fundamental +
 *    pharyngeal grit modulation) on idle/aggro detection.
 */
function renderShamblerGroanSamples(): Float32Array {
  const sr = MUTANT_VOCALS_SAMPLE_RATE;
  const n = MUTANT_VOCALS_WAV_SPECS.SFX_SHAMBLER_GROAN.sampleCount;
  const rng = createRng(701001);
  const pink = makePinkNoise(n, rng);

  const glottal = new Float32Array(n);
  const breathRaw = new Float32Array(n);
  let phase = 0;
  let subPhase = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const u = Math.min(1, t / 0.62);

    // 96Hz onset -> 105Hz aggro swell -> 78Hz necrotic sag + laryngeal tremor
    const baseF0 =
      u < 0.25
        ? 94 + 11 * Math.sin((u / 0.25) * (Math.PI / 2))
        : 105 - 27 * ((u - 0.25) / 0.75);
    const tremor = Math.sin(t * 2 * Math.PI * 11.5) * 3.2 + (rng() - 0.5) * 3.6;
    const f0 = Math.max(66, baseF0 + tremor);

    phase = (phase + f0 / sr) % 1;
    subPhase = (subPhase + (f0 * 0.5) / sr) % 1;
    const gPulse =
      rosenbergGlottalPulse(phase) * 0.78 +
      rosenbergGlottalPulse(subPhase) * 0.34;

    // Pharyngeal wet rattle / mucus grit amplitude modulation (~24-31Hz)
    const rattle =
      0.66 +
      0.34 * Math.sin(t * 2 * Math.PI * 26 + Math.sin(t * 17) * 1.4) *
        (0.75 + 0.25 * (rng() * 2 - 1));

    const atk = Math.min(1, t / 0.045);
    const rel = t < 0.42 ? 1.0 : Math.exp(-(t - 0.42) / 0.14);
    const env = atk * rel;

    glottal[i] =
      (gPulse * rattle + (pink[i] * 0.72 + wn * 0.28) * 0.44) * env;
    breathRaw[i] = (pink[i] * 0.76 + wn * 0.24) * env * rattle;
  }

  const formants = shapeVocalFormants(
    glottal,
    sr,
    (t) => 360 - 95 * Math.min(1, t / 0.58),
    (t) => 820 - 190 * Math.min(1, t / 0.58),
    1680,
    {g1: 2.4, g2: 1.55, g3: 0.65},
  );
  const chestGrowl = applyOnePoleLowpass(glottal, sr, 185, 115);
  const throatGrit = applyBandpass(breathRaw, sr, 1120, 2.1);

  const dry = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    dry[i] = softClip(
      formants[i] + chestGrowl[i] * 0.95 + throatGrit[i] * 0.85,
      1.18,
    );
  }

  const cleanDry = applyOnePoleHighpass(dry, sr, 52);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 19, gain: 0.24},
      {ms: 43, gain: 0.15},
      {ms: 78, gain: 0.08},
    ],
    1900,
  );
  return normalizeAndFadeTail(withRoom, 0.9, 1450);
}

/**
 * 2. `sfx_shambler_die.wav` (0.55s = 24255 samples):
 *    Wet collapsing exhale (0.00-0.28s) followed by a heavy body slump thud (0.30-0.52s).
 */
function renderShamblerDieSamples(): Float32Array {
  const sr = MUTANT_VOCALS_SAMPLE_RATE;
  const n = MUTANT_VOCALS_WAV_SPECS.SFX_SHAMBLER_DIE.sampleCount;
  const rng = createRng(702002);
  const pink = makePinkNoise(n, rng);

  const glottal = new Float32Array(n);
  const exhaleRaw = new Float32Array(n);
  const kneeRaw = new Float32Array(n);
  const slumpRaw = new Float32Array(n);
  let phase = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;

    // 0.00-0.28s: Wet collapsing exhale
    if (t <= 0.31) {
      const f0 = 52 + 56 * Math.exp(-t / 0.11) + (rng() - 0.5) * 2.6;
      phase = (phase + f0 / sr) % 1;
      const gPulse = rosenbergGlottalPulse(phase);
      const wetMod = 0.65 + 0.35 * Math.sin(t * 2 * Math.PI * 22);
      const env =
        Math.min(1, t / 0.018) * Math.exp(-Math.max(0, t - 0.03) / 0.092);
      glottal[i] = (gPulse * 0.72 * wetMod + pink[i] * 0.52) * env;
      exhaleRaw[i] = (pink[i] * 0.75 + wn * 0.25) * env * wetMod;
    }

    // 0.295s: Initial knee/shoulder impact
    if (t >= 0.29 && t <= 0.36) {
      kneeRaw[i] = (pink[i] * 0.6 + wn * 0.4) * Math.exp(-(t - 0.29) / 0.016);
    }

    // 0.345-0.52s: Heavy torso body slump thud
    if (t >= 0.345) {
      const tb = t - 0.345;
      const atkB = tb < 0.0018 ? tb / 0.0018 : 1.0;
      slumpRaw[i] =
        (pink[i] * 0.62 + wn * 0.38) * atkB * Math.exp(-tb / 0.045);
    }
  }

  const formants = shapeVocalFormants(
    glottal,
    sr,
    (t) => 430 - 150 * Math.min(1, t / 0.26),
    (t) => 940 - 290 * Math.min(1, t / 0.26),
    1580,
    {g1: 2.15, g2: 1.35, g3: 0.55},
  );
  const wetBreath = applyCurveBandpass(exhaleRaw, sr, 1.4, (t) => {
    return 960 - 520 * Math.min(1, t / 0.26);
  });
  const kneeSnap = applyOnePoleLowpass(kneeRaw, sr, 1250, 280);
  const bodySlap = applyOnePoleLowpass(slumpRaw, sr, 1150, 210);

  const dry = new Float32Array(n);
  let phKnee = 0;
  let phTorso = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;

    let kneeThud = 0;
    if (t >= 0.29) {
      const tk = t - 0.29;
      phKnee += (2 * Math.PI * (34 + 54 * Math.exp(-tk / 0.02))) / sr;
      kneeThud = Math.sin(phKnee) * Math.exp(-tk / 0.036) * 0.55;
    }

    let torsoThud = 0;
    if (t >= 0.345) {
      const tb = t - 0.345;
      phTorso += (2 * Math.PI * (24 + 52 * Math.exp(-tb / 0.032))) / sr;
      torsoThud = Math.sin(phTorso) * Math.exp(-tb / 0.072) * 1.18;
    }

    dry[i] =
      formants[i] +
      wetBreath[i] * 1.25 +
      kneeThud +
      kneeSnap[i] * 0.95 +
      torsoThud +
      bodySlap[i] * 1.45;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 18, gain: 0.24},
      {ms: 41, gain: 0.15},
      {ms: 74, gain: 0.08},
    ],
    1750,
  );
  return normalizeAndFadeTail(withRoom, 0.91, 1300);
}

/**
 * 3. `sfx_stalker_shriek.wav` (0.45s = 19845 samples):
 *    Piercing, breathless predator screech (580Hz -> 1350Hz -> 720Hz raw
 *    noise-modulated shriek) triggered right before a lunge.
 */
function renderStalkerShriekSamples(): Float32Array {
  const sr = MUTANT_VOCALS_SAMPLE_RATE;
  const n = MUTANT_VOCALS_WAV_SPECS.SFX_STALKER_SHRIEK.sampleCount;
  const rng = createRng(703003);
  const pink = makePinkNoise(n, rng);

  const shriekExc = new Float32Array(n);
  const breathRaw = new Float32Array(n);
  let phase = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const u = Math.min(1, t / 0.43);

    // 580Hz -> 1350Hz (at u=0.32) -> 720Hz predator scream arc
    const pitchBase =
      u < 0.32
        ? 580 + (1350 - 580) * Math.sin((u / 0.32) * (Math.PI / 2))
        : 1350 - (1350 - 720) * Math.pow((u - 0.32) / 0.68, 0.85);

    // Raw noise-modulated shriek jitter & vocal-tear rasp
    const tearMod = Math.sin(t * 2 * Math.PI * 44) * 34;
    const noiseMod = (pink[i] * 1.8 + wn * 0.9) * 140;
    const f0 = Math.max(320, pitchBase + tearMod + noiseMod);

    phase = (phase + f0 / sr) % 1;
    const gPulse =
      rosenbergGlottalPulse(phase) * 0.65 +
      Math.sin(phase * 2 * Math.PI) * 0.25 +
      Math.sin(phase * 4 * Math.PI) * 0.18;

    const env =
      Math.min(1, t / 0.022) * Math.exp(-Math.max(0, t - 0.13) / 0.14);
    const raspGate = 0.72 + 0.28 * Math.sin(t * 2 * Math.PI * 52 + wn * 0.5);

    shriekExc[i] =
      (gPulse * raspGate + (wn * 0.62 + pink[i] * 0.38) * 0.55) * env;
    breathRaw[i] = (wn * 0.68 + pink[i] * 0.32) * env;
  }

  const f1 = applyCurveBandpass(shriekExc, sr, 3.6, (t) => {
    const u = Math.min(1, t / 0.43);
    return u < 0.32 ? 900 + 850 * (u / 0.32) : 1750 - 650 * ((u - 0.32) / 0.68);
  });
  const f2 = applyCurveBandpass(shriekExc, sr, 4.2, (t) => {
    const u = Math.min(1, t / 0.43);
    return u < 0.32
      ? 1850 + 1350 * (u / 0.32)
      : 3200 - 1100 * ((u - 0.32) / 0.68);
  });
  const hissAir = applyCurveBandpass(breathRaw, sr, 1.5, (t) => {
    const u = Math.min(1, t / 0.43);
    return u < 0.32 ? 2600 + 1500 * (u / 0.32) : 4100 - 1400 * ((u - 0.32) / 0.68);
  });

  const dry = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    dry[i] = softClip(f1[i] * 1.75 + f2[i] * 1.45 + hissAir[i] * 1.1, 1.45);
  }

  const cleanDry = applyOnePoleHighpass(dry, sr, 280);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 16, gain: 0.25},
      {ms: 36, gain: 0.16},
      {ms: 66, gain: 0.09},
    ],
    3600,
  );
  return normalizeAndFadeTail(withRoom, 0.91, 1250);
}

/**
 * 4. `sfx_crawler_chitter.wav` (0.40s = 17640 samples):
 *    Rapid clicking mandible echolocation ticks (sharp staggered 1.9kHz-4.2kHz
 *    chitin snaps) for Blind Crawler acoustic hunting.
 */
function renderCrawlerChitterSamples(): Float32Array {
  const sr = MUTANT_VOCALS_SAMPLE_RATE;
  const n = MUTANT_VOCALS_WAV_SPECS.SFX_CRAWLER_CHITTER.sampleCount;
  const rng = createRng(704004);

  const clickBankA = new Float32Array(n);
  const clickBankB = new Float32Array(n);
  const clickBankC = new Float32Array(n);
  const throatBed = new Float32Array(n);

  // 9 staggered chitin mandible echolocation snaps (tight double/triple click cadences)
  const clickTimesSec = [
    0.01, 0.036, 0.068, 0.104, 0.132, 0.166, 0.214, 0.256, 0.312,
  ];
  for (let c = 0; c < clickTimesSec.length; c++) {
    const startIdx = Math.floor(clickTimesSec[c] * sr);
    const len = Math.floor((0.0012 + rng() * 0.0014) * sr);
    const amp = (0.8 + rng() * 0.45) * (c < 6 ? 1.0 : 0.88);
    const target =
      c % 3 === 0 ? clickBankA : c % 3 === 1 ? clickBankB : clickBankC;
    for (let k = 0; k < len && startIdx + k < n; k++) {
      const wn = rng() * 2 - 1;
      target[startIdx + k] +=
        wn * amp * Math.exp(-k / Math.max(4, len * 0.32));
    }
  }

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const env = Math.min(1, t / 0.015) * Math.exp(-Math.max(0, t - 0.12) / 0.14);
    throatBed[i] = wn * 0.18 * env;
  }

  const chitin1k9 = applyBandpass(clickBankA, sr, 1980, 6.2);
  const chitin2k9 = applyBandpass(clickBankB, sr, 2940, 7.0);
  const chitin4k1 = applyBandpass(clickBankC, sr, 4120, 7.8);
  const chitinOver = applyBandpass(clickBankA, sr, 3520, 6.5);
  const bedFiltered = applyBandpass(throatBed, sr, 1450, 2.4);

  const dry = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let cavity = 0;
    for (let c = 0; c < clickTimesSec.length; c++) {
      const dt = i / sr - clickTimesSec[c];
      if (dt >= 0 && dt <= 0.014) {
        const fCav = 920 - 380 * (dt / 0.014);
        cavity +=
          Math.sin(2 * Math.PI * fCav * dt) * Math.exp(-dt / 0.0032) * 0.24;
      }
    }
    dry[i] =
      cavity +
      chitin1k9[i] * 2.4 +
      chitin2k9[i] * 2.6 +
      chitin4k1[i] * 2.5 +
      chitinOver[i] * 1.45 +
      bedFiltered[i] * 0.7;
  }

  const cleanDry = applyOnePoleHighpass(dry, sr, 340);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 13, gain: 0.2},
      {ms: 29, gain: 0.11},
    ],
    4200,
  );
  return normalizeAndFadeTail(withRoom, 0.9, 980);
}

/**
 * 5. `sfx_spitter_gurgle.wav` (0.40s = 17640 samples):
 *    Bubbling caustic throat swell (140Hz-480Hz wet resonant bubble bursts)
 *    right before firing acid.
 */
function renderSpitterGurgleSamples(): Float32Array {
  const sr = MUTANT_VOCALS_SAMPLE_RATE;
  const n = MUTANT_VOCALS_WAV_SPECS.SFX_SPITTER_GURGLE.sampleCount;
  const rng = createRng(705005);
  const pink = makePinkNoise(n, rng);

  const bubbles: {startSec: number; durSec: number; fStart: number; fEnd: number; amp: number}[] = [];
  for (let b = 0; b < 14; b++) {
    const startSec = 0.012 + b * 0.024 + (rng() - 0.5) * 0.008;
    const durSec = 0.018 + rng() * 0.016;
    const fStart = 142 + b * 14 + rng() * 55;
    const fEnd = Math.min(485, fStart * (1.42 + rng() * 0.35));
    bubbles.push({
      startSec,
      durSec,
      fStart,
      fEnd,
      amp: 0.52 + (b / 14) * 0.42,
    });
  }

  const throatNoiseRaw = new Float32Array(n);
  const hissSwellRaw = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const swell = Math.min(1, t / 0.06) * Math.exp(-Math.max(0, t - 0.28) / 0.08);
    const bubbleLfo = 0.55 + 0.45 * Math.sin(t * 2 * Math.PI * 19);
    throatNoiseRaw[i] = (pink[i] * 0.78 + wn * 0.22) * swell * bubbleLfo;
    hissSwellRaw[i] =
      (wn * 0.65 + pink[i] * 0.35) *
      Math.pow(Math.min(1, t / 0.34), 1.3) *
      Math.exp(-Math.max(0, t - 0.32) / 0.05);
  }

  const wetGurgle = applyCurveBandpass(throatNoiseRaw, sr, 2.8, (t) => {
    return 180 + 280 * Math.min(1, t / 0.36);
  });
  const bileHiss = applyCurveBandpass(hissSwellRaw, sr, 1.8, (t) => {
    return 1750 + 1350 * Math.min(1, t / 0.36);
  });

  const dry = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let bubbleSum = 0;
    for (let b = 0; b < bubbles.length; b++) {
      const bb = bubbles[b];
      const dt = t - bb.startSec;
      if (dt >= 0 && dt <= bb.durSec) {
        const u = dt / bb.durSec;
        // Phase integral for upward frequency sweep (fStart -> fEnd)
        const ph =
          2 * Math.PI * (bb.fStart * dt + 0.5 * ((bb.fEnd - bb.fStart) / bb.durSec) * dt * dt);
        const env = Math.sin(u * Math.PI);
        bubbleSum += Math.sin(ph) * env * bb.amp;
      }
    }
    dry[i] =
      softClip(bubbleSum * 0.62 + wetGurgle[i] * 1.9 + bileHiss[i] * 0.95, 1.15);
  }

  const cleanDry = applyOnePoleHighpass(dry, sr, 85);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 15, gain: 0.2},
      {ms: 34, gain: 0.12},
    ],
    2400,
  );
  return normalizeAndFadeTail(withRoom, 0.9, 1050);
}

/**
 * 6. `sfx_acid_splat.wav` (0.45s = 19845 samples):
 *    Sizzling chemical puddle splash (0.00-0.12s wet splat + 0.12-0.44s
 *    high-frequency chemical fizzle) on projectile/puddle impact.
 */
function renderAcidSplatSamples(): Float32Array {
  const sr = MUTANT_VOCALS_SAMPLE_RATE;
  const n = MUTANT_VOCALS_WAV_SPECS.SFX_ACID_SPLAT.sampleCount;
  const rng = createRng(706006);
  const pink = makePinkNoise(n, rng);

  const splatRaw = new Float32Array(n);
  const fizzRaw = new Float32Array(n);
  const sizzlePopRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0014 ? t / 0.0014 : 1.0;

    // 0.00-0.12s: Heavy wet projectile/puddle splat
    if (t <= 0.15) {
      splatRaw[i] = (pink[i] * 0.7 + wn * 0.3) * atk * Math.exp(-t / 0.036);
    }

    // 0.04-0.44s: High-frequency chemical acid fizzle
    if (t >= 0.035) {
      const tf = t - 0.035;
      const fRise = Math.min(1, tf / 0.045);
      const fDecay = Math.exp(-Math.max(0, tf - 0.06) / 0.145);
      const crackle = rng() < 0.14 ? 1.65 : 0.72;
      fizzRaw[i] = wn * fRise * fDecay * crackle;
    }
  }

  // Wet splash droplets (0.01-0.14s) + caustic sizzle crackles (0.12-0.41s)
  const dropTimes = [0.012, 0.028, 0.045, 0.068, 0.094, 0.122];
  for (let d = 0; d < dropTimes.length; d++) {
    const startIdx = Math.floor(dropTimes[d] * sr);
    const len = Math.floor((0.003 + rng() * 0.004) * sr);
    for (let k = 0; k < len && startIdx + k < n; k++) {
      sizzlePopRaw[startIdx + k] +=
        (rng() * 2 - 1) * (0.85 - d * 0.08) * Math.exp(-k / Math.max(8, len * 0.4));
    }
  }

  const wetSplat = applyCurveBandpass(splatRaw, sr, 1.35, (t) => {
    return 1150 * Math.pow(320 / 1150, Math.min(1, t / 0.11));
  });
  const dropPops = applyCurveBandpass(sizzlePopRaw, sr, 3.8, (t) => {
    return 620 + 950 * Math.sin(t * 75) * 0.5 + 450;
  });
  const chemFizzHi = applyOnePoleHighpass(fizzRaw, sr, 2800);
  const chemFizzBand = applyCurveBandpass(fizzRaw, sr, 1.3, (t) => {
    return 5400 - 2100 * Math.min(1, Math.max(0, t - 0.08) / 0.36);
  });

  const dry = new Float32Array(n);
  let phSplat = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    phSplat += (2 * Math.PI * (42 + 118 * Math.exp(-t / 0.018))) / sr;
    const wetThud =
      t <= 0.12 ? Math.sin(phSplat) * Math.exp(-t / 0.028) * 0.72 : 0;

    dry[i] =
      wetThud +
      wetSplat[i] * 1.9 +
      dropPops[i] * 1.55 +
      chemFizzHi[i] * 1.25 +
      chemFizzBand[i] * 1.35;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 16, gain: 0.22},
      {ms: 35, gain: 0.13},
    ],
    3400,
  );
  return normalizeAndFadeTail(withRoom, 0.9, 1300);
}

/**
 * 7. `sfx_riothusk_march.wav` (0.35s = 15435 samples):
 *    Heavy steel-toed boot thud (58-110Hz) paired with ballistic riot-shield
 *    plate rattle (~920Hz + metallic latch).
 */
function renderRiothuskMarchSamples(): Float32Array {
  const sr = MUTANT_VOCALS_SAMPLE_RATE;
  const n = MUTANT_VOCALS_WAV_SPECS.SFX_RIOTHUSK_MARCH.sampleCount;
  const rng = createRng(707007);
  const pink = makePinkNoise(n, rng);

  const stompNoiseRaw = new Float32Array(n);
  const rattleRawA = new Float32Array(n);
  const rattleRawB = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0012 ? t / 0.0012 : 1.0;

    stompNoiseRaw[i] = (pink[i] * 0.65 + wn * 0.35) * atk * Math.exp(-t / 0.022);

    // Ballistic shield & tactical armor plate rattle impulses at 42ms and 112ms
    if (t >= 0.042 && t <= 0.085) {
      rattleRawA[i] += wn * Math.exp(-(t - 0.042) / 0.008);
    }
    if (t >= 0.112 && t <= 0.165) {
      rattleRawB[i] += wn * 0.72 * Math.exp(-(t - 0.112) / 0.009);
    }
  }

  const bootCrush = applyBandpass(stompNoiseRaw, sr, 460, 1.4);
  const plateRingA = applyBandpass(rattleRawA, sr, 920, 7.5);
  const plateRingB = applyBandpass(rattleRawB, sr, 945, 7.2);
  const latchClink = applyBandpass(rattleRawA, sr, 2860, 8.5);
  const latchClink2 = applyBandpass(rattleRawB, sr, 2320, 7.5);

  const dry = new Float32Array(n);
  let phBoot = 0;
  let phPlate = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    // Heavy steel-toed boot thud: 110Hz -> 58Hz -> 34Hz
    const fBoot = 34 + 76 * Math.exp(-t / 0.022);
    phBoot += (2 * Math.PI * fBoot) / sr;
    const bootThud = Math.sin(phBoot) * Math.exp(-t / 0.046) * 1.1;

    // Subtle 920Hz ballistic plate body resonance
    let plateRes = 0;
    if (t >= 0.042) {
      const tp = t - 0.042;
      phPlate += (2 * Math.PI * 920) / sr;
      plateRes = Math.sin(phPlate) * Math.exp(-tp / 0.045) * 0.18;
    }

    dry[i] =
      bootThud +
      bootCrush[i] * 1.15 +
      plateRes +
      plateRingA[i] * 2.1 +
      plateRingB[i] * 1.65 +
      latchClink[i] * 1.45 +
      latchClink2[i] * 1.15;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 17, gain: 0.24},
      {ms: 39, gain: 0.15},
      {ms: 72, gain: 0.08},
    ],
    2200,
  );
  return normalizeAndFadeTail(withRoom, 0.9, 1050);
}

/**
 * 8. `sfx_riothusk_bash.wav` (0.45s = 19845 samples):
 *    Resonant riot-shield slam (95Hz kinetic thump + 620Hz/1380Hz alloy clang)
 *    triggered before a Hyper-Armor counter-grab or shield bash.
 */
function renderRiothuskBashSamples(): Float32Array {
  const sr = MUTANT_VOCALS_SAMPLE_RATE;
  const n = MUTANT_VOCALS_WAV_SPECS.SFX_RIOTHUSK_BASH.sampleCount;
  const rng = createRng(708008);
  const pink = makePinkNoise(n, rng);

  const whooshRaw = new Float32Array(n);
  const slamExcRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;

    // 0.00-0.045s: Heavy armored lunge intake
    if (t <= 0.05) {
      whooshRaw[i] =
        (pink[i] * 0.7 + wn * 0.3) * Math.sin((t / 0.05) * Math.PI);
    }

    // 0.042s: Heavy ballistic shield kinetic slam impact
    if (t >= 0.042) {
      const ts = t - 0.042;
      const atk = ts < 0.0012 ? ts / 0.0012 : 1.0;
      slamExcRaw[i] =
        (wn * 0.68 + pink[i] * 0.32) * atk * Math.exp(-ts / 0.022);
    }
  }

  const lungeWhoosh = applyCurveBandpass(whooshRaw, sr, 1.6, (t) => {
    return 950 + 1150 * Math.min(1, t / 0.045);
  });
  const slamBodyNoise = applyOnePoleLowpass(slamExcRaw, sr, 2400, 320);
  const alloy620 = applyBandpass(slamExcRaw, sr, 620, 14.0);
  const alloy1380 = applyBandpass(slamExcRaw, sr, 1380, 16.0);
  const alloy2240 = applyBandpass(slamExcRaw, sr, 2240, 18.0);

  const dry = new Float32Array(n);
  let phKinetic = 0;
  let phClangA = 0;
  let phClangB = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;

    let kinetic = 0;
    let modal = 0;
    if (t >= 0.042) {
      const ts = t - 0.042;
      // 95Hz kinetic thump dropping to 32Hz
      const fKin = 32 + 65 * Math.exp(-ts / 0.032);
      phKinetic += (2 * Math.PI * fKin) / sr;
      kinetic =
        (Math.sin(phKinetic) * 0.85 + Math.sin(phKinetic * 1.95) * 0.15) *
        Math.exp(-ts / 0.068) *
        1.18;

      // 620Hz / 1380Hz resonant steel-alloy riot shield clang
      phClangA += (2 * Math.PI * 620) / sr;
      phClangB += (2 * Math.PI * 1380) / sr;
      modal =
        Math.sin(phClangA) * Math.exp(-ts / 0.125) * 0.34 +
        Math.sin(phClangB) * Math.exp(-ts / 0.095) * 0.24;
    }

    dry[i] =
      lungeWhoosh[i] * 0.85 +
      kinetic +
      slamBodyNoise[i] * 1.35 +
      modal +
      alloy620[i] * 1.85 +
      alloy1380[i] * 1.95 +
      alloy2240[i] * 1.25;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 19, gain: 0.28},
      {ms: 43, gain: 0.19},
      {ms: 78, gain: 0.12},
      {ms: 118, gain: 0.065},
    ],
    2600,
  );
  return normalizeAndFadeTail(withRoom, 0.92, 1350);
}

export function renderMutantVocalsPcmSamples(
  id: MutantVocalsWavId,
): Float32Array {
  switch (id) {
    case 'SFX_SHAMBLER_GROAN':
      return renderShamblerGroanSamples();
    case 'SFX_SHAMBLER_DIE':
      return renderShamblerDieSamples();
    case 'SFX_STALKER_SHRIEK':
      return renderStalkerShriekSamples();
    case 'SFX_CRAWLER_CHITTER':
      return renderCrawlerChitterSamples();
    case 'SFX_SPITTER_GURGLE':
      return renderSpitterGurgleSamples();
    case 'SFX_ACID_SPLAT':
      return renderAcidSplatSamples();
    case 'SFX_RIOTHUSK_MARCH':
      return renderRiothuskMarchSamples();
    case 'SFX_RIOTHUSK_BASH':
      return renderRiothuskBashSamples();
  }
}

export function buildMutantVocalsWavArrayBuffer(
  id: MutantVocalsWavId,
): ArrayBuffer {
  const samples = renderMutantVocalsPcmSamples(id);
  return encodeMonoPcm16Wav(samples, MUTANT_VOCALS_SAMPLE_RATE);
}
