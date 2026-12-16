/**
 * Deterministic studio-grade DSP synthesizer producing 16-bit PCM 44.1 kHz
 * mono RIFF/WAVE `.wav` buffers for Enemy Combat Attacks & Hit-Confirmations
 * (`SFX-09-COMBAT-IMPACTS-AND-TACTICAL-CALLOUTS`):
 *  - `SFX_ENEMY_CLAW_SWIPE` (`0.22s` = 9702 samples) — Fast feral claw air-slash + multi-claw rasp
 *  - `SFX_ENEMY_BITE_GRAB` (`0.32s` = 14112 samples) — Heavy grapple impact thud + predatory jaw snap
 *  - `SFX_HIT_FLESH_LIGHT` (`0.16s` = 7056 samples) — Crisp ballistic flesh impact + tight wet punch
 *  - `SFX_HIT_FLESH_HEAVY` (`0.24s` = 10584 samples) — Deep heavy-caliber / weak-point stagger crunch
 *  - `SFX_ENEMY_STAGGER` (`0.28s` = 12348 samples) — Distinct tendon/armor stagger snap & knee-drop
 *  - `SFX_GRAB_ESCAPE` (`0.30s` = 13230 samples) — Heavy shove-break impact & grapple separation
 *
 * Shared between runtime fallback pre-decoding in `game/audioBank.ts` and
 * the offline CLI generator `scripts/generateCombatImpactsWavs.mjs`.
 */
import {encodeMonoPcm16Wav} from './sidearmWavSynth';

export type CombatImpactsWavId =
  | 'SFX_ENEMY_CLAW_SWIPE'
  | 'SFX_ENEMY_BITE_GRAB'
  | 'SFX_HIT_FLESH_LIGHT'
  | 'SFX_HIT_FLESH_HEAVY'
  | 'SFX_ENEMY_STAGGER'
  | 'SFX_GRAB_ESCAPE';

export const COMBAT_IMPACTS_SAMPLE_RATE = 44100;

export const COMBAT_IMPACTS_WAV_SPECS: Record<
  CombatImpactsWavId,
  {filename: string; durationSec: number; sampleCount: number}
> = {
  SFX_ENEMY_CLAW_SWIPE: {
    filename: 'sfx_enemy_claw_swipe.wav',
    durationSec: 0.22,
    sampleCount: 9702,
  },
  SFX_ENEMY_BITE_GRAB: {
    filename: 'sfx_enemy_bite_grab.wav',
    durationSec: 0.32,
    sampleCount: 14112,
  },
  SFX_HIT_FLESH_LIGHT: {
    filename: 'sfx_hit_flesh_light.wav',
    durationSec: 0.16,
    sampleCount: 7056,
  },
  SFX_HIT_FLESH_HEAVY: {
    filename: 'sfx_hit_flesh_heavy.wav',
    durationSec: 0.24,
    sampleCount: 10584,
  },
  SFX_ENEMY_STAGGER: {
    filename: 'sfx_enemy_stagger.wav',
    durationSec: 0.28,
    sampleCount: 12348,
  },
  SFX_GRAB_ESCAPE: {
    filename: 'sfx_grab_escape.wav',
    durationSec: 0.3,
    sampleCount: 13230,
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
    Math.max(240, wetCutoffHz * 0.25),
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
  fadeTailSamples = 720,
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
 * 1. `sfx_enemy_claw_swipe.wav` (0.22s = 9702 samples):
 *    Fast feral claw air-slash with sharp high-velocity wind shear + multi-claw rasp transient.
 */
function renderEnemyClawSwipeSamples(): Float32Array {
  const sr = COMBAT_IMPACTS_SAMPLE_RATE;
  const n = COMBAT_IMPACTS_WAV_SPECS.SFX_ENEMY_CLAW_SWIPE.sampleCount;
  const rng = createRng(901001);
  const pink = makePinkNoise(n, rng);

  const windRaw = new Float32Array(n);
  const clawRawA = new Float32Array(n);
  const clawRawB = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const rise = Math.min(1, t / 0.028);
    const fall = Math.exp(-Math.max(0, t - 0.028) / 0.048);
    windRaw[i] = (wn * 0.72 + pink[i] * 0.28) * rise * fall;
  }

  // Three staggered keratin claw rasps slicing air (0.022s, 0.046s, 0.071s)
  const clawTimes = [0.022, 0.046, 0.071];
  for (let c = 0; c < clawTimes.length; c++) {
    const startIdx = Math.floor(clawTimes[c] * sr);
    const len = Math.floor(0.011 * sr);
    const tgt = c % 2 === 0 ? clawRawA : clawRawB;
    for (let k = 0; k < len && startIdx + k < n; k++) {
      const u = k / Math.max(1, len);
      tgt[startIdx + k] +=
        (rng() * 2 - 1) * Math.sin(u * Math.PI) * (0.95 - c * 0.14);
    }
  }

  const airShearLow = applyCurveBandpass(windRaw, sr, 1.25, (t) => {
    if (t < 0.06) return 450 * Math.pow(2100 / 450, t / 0.06);
    return 2100 * Math.pow(720 / 2100, Math.min(1, (t - 0.06) / 0.14));
  });
  const airShearHi = applyCurveBandpass(windRaw, sr, 1.8, (t) => {
    if (t < 0.058) return 1550 * Math.pow(3900 / 1550, t / 0.058);
    return 3900 * Math.pow(1250 / 3900, Math.min(1, (t - 0.058) / 0.14));
  });

  const clawRaspMid = applyBandpass(clawRawA, sr, 2450, 3.6);
  const clawRaspHi = applyBandpass(clawRawB, sr, 4150, 4.4);

  const dry = new Float32Array(n);
  let phSwipe = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const fSwipe = 148 - 74 * Math.min(1, t / 0.12);
    phSwipe += (2 * Math.PI * fSwipe) / sr;
    const bodyRush =
      Math.sin(phSwipe) *
      Math.min(1, t / 0.025) *
      Math.exp(-Math.max(0, t - 0.025) / 0.045) *
      0.34;

    dry[i] =
      bodyRush +
      airShearLow[i] * 1.9 +
      airShearHi[i] * 1.45 +
      clawRaspMid[i] * 1.35 +
      clawRaspHi[i] * 1.25;
  }

  const cleanDry = applyOnePoleHighpass(dry, sr, 95);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 12, gain: 0.16},
      {ms: 27, gain: 0.08},
    ],
    2900,
  );
  return normalizeAndFadeTail(withRoom, 0.89, 760);
}

/**
 * 2. `sfx_enemy_bite_grab.wav` (0.32s = 14112 samples):
 *    Heavy grapple impact thud: visceral chest/collar latch crunch + predatory jaw snap.
 */
function renderEnemyBiteGrabSamples(): Float32Array {
  const sr = COMBAT_IMPACTS_SAMPLE_RATE;
  const n = COMBAT_IMPACTS_WAV_SPECS.SFX_ENEMY_BITE_GRAB.sampleCount;
  const rng = createRng(902002);
  const pink = makePinkNoise(n, rng);

  const latchRaw = new Float32Array(n);
  const jawRaw = new Float32Array(n);
  const growlRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0012 ? t / 0.0012 : 1.0;

    // 0.00-0.06s: Vest/collar grapple latch crunch
    latchRaw[i] = (pink[i] * 0.55 + wn * 0.45) * atk * Math.exp(-t / 0.028);

    // 0.07s-0.18s: Predatory jaw snap + wet teeth clamp
    if (t >= 0.068) {
      const tj = t - 0.068;
      const atkJ = tj < 0.0008 ? tj / 0.0008 : 1.0;
      jawRaw[i] = wn * atkJ * Math.exp(-tj / 0.014);
    }
    if (t >= 0.095) {
      const tj2 = t - 0.095;
      jawRaw[i] += wn * 0.55 * Math.exp(-tj2 / 0.018);
    }

    // Sub-feral grapple growl weight
    growlRaw[i] = pink[i] * Math.min(1, t / 0.02) * Math.exp(-t / 0.14);
  }

  const rigCrunch = applyBandpass(latchRaw, sr, 920, 1.5);
  const clothRip = applyBandpass(latchRaw, sr, 2150, 2.0);
  const jawSnapMid = applyBandpass(jawRaw, sr, 1480, 2.8);
  const jawSnapHi = applyBandpass(jawRaw, sr, 3240, 3.6);
  const growlFormant = applyBandpass(growlRaw, sr, 360, 2.8);

  const dry = new Float32Array(n);
  let phChest = 0;
  let phJaw = 0;
  let phGrowl = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const atk = t < 0.0015 ? t / 0.0015 : 1.0;

    // Heavy chest/collar impact thud (132Hz -> 34Hz)
    const fChest = 34 + 98 * Math.exp(-t / 0.026);
    phChest += (2 * Math.PI * fChest) / sr;
    const chestThud =
      (Math.sin(phChest) * 0.84 + Math.sin(phChest * 1.94) * 0.16) *
      atk *
      Math.exp(-t / 0.068);

    // Predatory jaw clamp knock at 0.068s
    let jawKnock = 0;
    if (t >= 0.068) {
      const tj = t - 0.068;
      const fJaw = 78 + 165 * Math.exp(-tj / 0.014);
      phJaw += (2 * Math.PI * fJaw) / sr;
      jawKnock = Math.sin(phJaw) * Math.exp(-tj / 0.028) * 0.72;
    }

    // Grapple feral vocal undertone
    phGrowl += (2 * Math.PI * (76 - 24 * Math.min(1, t / 0.25))) / sr;
    const growlTone =
      softClip(Math.sin(phGrowl) + Math.sin(phGrowl * 2) * 0.55, 1.4) *
      Math.min(1, t / 0.025) *
      Math.exp(-t / 0.15) *
      0.32;

    dry[i] = softClip(
      chestThud * 1.25 +
        jawKnock +
        growlTone +
        rigCrunch[i] * 1.55 +
        clothRip[i] * 1.15 +
        jawSnapMid[i] * 1.6 +
        jawSnapHi[i] * 1.35 +
        growlFormant[i] * 1.15,
      1.22,
    );
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 16, gain: 0.23},
      {ms: 38, gain: 0.14},
      {ms: 68, gain: 0.075},
    ],
    2200,
  );
  return normalizeAndFadeTail(withRoom, 0.92, 1100);
}

/**
 * 3. `sfx_hit_flesh_light.wav` (0.16s = 7056 samples):
 *    Crisp ballistic flesh impact: tight wet punch + high-velocity tissue pop.
 */
function renderHitFleshLightSamples(): Float32Array {
  const sr = COMBAT_IMPACTS_SAMPLE_RATE;
  const n = COMBAT_IMPACTS_WAV_SPECS.SFX_HIT_FLESH_LIGHT.sampleCount;
  const rng = createRng(903003);
  const pink = makePinkNoise(n, rng);

  const popRaw = new Float32Array(n);
  const wetRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0006 ? t / 0.0006 : 1.0;

    popRaw[i] = wn * atk * Math.exp(-t / 0.0075);
    wetRaw[i] = (pink[i] * 0.65 + wn * 0.35) * atk * Math.exp(-t / 0.021);
  }

  // Brief wet droplet micro-pops at 16ms & 32ms
  for (const dt of [0.016, 0.032]) {
    const idx = Math.floor(dt * sr);
    const len = Math.floor(0.003 * sr);
    for (let k = 0; k < len && idx + k < n; k++) {
      wetRaw[idx + k] += (rng() * 2 - 1) * 0.55 * Math.exp(-k / 24);
    }
  }

  const entrySnap = applyBandpass(popRaw, sr, 2350, 1.5);
  const entryAir = applyBandpass(popRaw, sr, 4450, 1.8);
  const wetSlap = applyCurveBandpass(wetRaw, sr, 1.4, (t) => {
    return 860 * Math.pow(310 / 860, Math.min(1, t / 0.055));
  });

  const dry = new Float32Array(n);
  let phPunch = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const atk = t < 0.001 ? t / 0.001 : 1.0;
    const fPunch = 54 + 128 * Math.exp(-t / 0.015);
    phPunch += (2 * Math.PI * fPunch) / sr;
    const punch =
      (Math.sin(phPunch) * 0.82 + Math.sin(phPunch * 1.96) * 0.18) *
      atk *
      Math.exp(-t / 0.032);

    dry[i] = softClip(
      punch * 1.15 +
        entrySnap[i] * 1.45 +
        entryAir[i] * 0.95 +
        wetSlap[i] * 1.5,
      1.18,
    );
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 11, gain: 0.16},
      {ms: 24, gain: 0.08},
    ],
    2400,
  );
  return normalizeAndFadeTail(withRoom, 0.9, 580);
}

/**
 * 4. `sfx_hit_flesh_heavy.wav` (0.24s = 10584 samples):
 *    Deep heavy-caliber / weak-point stagger crunch:
 *    heavy sub-thud + dense bone/tissue crunch.
 */
function renderHitFleshHeavySamples(): Float32Array {
  const sr = COMBAT_IMPACTS_SAMPLE_RATE;
  const n = COMBAT_IMPACTS_WAV_SPECS.SFX_HIT_FLESH_HEAVY.sampleCount;
  const rng = createRng(904004);
  const pink = makePinkNoise(n, rng);

  const crackRaw = new Float32Array(n);
  const crunchRaw = new Float32Array(n);
  const goreRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0007 ? t / 0.0007 : 1.0;

    crackRaw[i] = wn * atk * Math.exp(-t / 0.01);
    goreRaw[i] = (pink[i] * 0.65 + wn * 0.35) * atk * Math.exp(-t / 0.042);
  }

  // Dense bone/tissue fracture micro-pops across 0.008s .. 0.072s
  const crunchTimes = [0.008, 0.019, 0.033, 0.052, 0.071];
  for (let c = 0; c < crunchTimes.length; c++) {
    const startIdx = Math.floor(crunchTimes[c] * sr);
    const len = Math.floor((0.0022 + rng() * 0.0028) * sr);
    const amp = (0.85 + rng() * 0.4) * Math.exp(-c / 3.4);
    for (let k = 0; k < len && startIdx + k < n; k++) {
      crunchRaw[startIdx + k] +=
        (rng() * 2 - 1) * amp * Math.exp(-k / Math.max(7, len * 0.36));
    }
  }

  const impactHi = applyBandpass(crackRaw, sr, 2650, 1.4);
  const boneMid = applyBandpass(crunchRaw, sr, 1380, 2.2);
  const boneCrack = applyBandpass(crunchRaw, sr, 3250, 2.8);
  const goreWet = applyCurveBandpass(goreRaw, sr, 1.35, (t) => {
    return 1080 * Math.pow(270 / 1080, Math.min(1, t / 0.085));
  });

  const dry = new Float32Array(n);
  let phBody = 0;
  let phSub = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const atk = t < 0.0012 ? t / 0.0012 : 1.0;

    const fBody = 38 + 122 * Math.exp(-t / 0.025);
    phBody += (2 * Math.PI * fBody) / sr;
    const body =
      (Math.sin(phBody) * 0.8 + Math.sin(phBody * 1.97) * 0.2) *
      atk *
      Math.exp(-t / 0.055);

    const fSub = 28 + 52 * Math.exp(-t / 0.036);
    phSub += (2 * Math.PI * fSub) / sr;
    const sub = Math.sin(phSub) * atk * Math.exp(-t / 0.075) * 0.72;

    dry[i] = softClip(
      body * 1.2 +
        sub +
        impactHi[i] * 1.25 +
        boneMid[i] * 1.45 +
        boneCrack[i] * 1.25 +
        goreWet[i] * 1.45,
      1.24,
    );
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 15, gain: 0.22},
      {ms: 34, gain: 0.13},
      {ms: 62, gain: 0.07},
    ],
    2100,
  );
  return normalizeAndFadeTail(withRoom, 0.92, 900);
}

/**
 * 5. `sfx_enemy_stagger.wav` (0.28s = 12348 samples):
 *    Distinct tendon/armor stagger snap when an enemy enters the melee finisher window.
 */
function renderEnemyStaggerSamples(): Float32Array {
  const sr = COMBAT_IMPACTS_SAMPLE_RATE;
  const n = COMBAT_IMPACTS_WAV_SPECS.SFX_ENEMY_STAGGER.sampleCount;
  const rng = createRng(905005);
  const pink = makePinkNoise(n, rng);

  const snapRaw = new Float32Array(n);
  const kneeBuckleRaw = new Float32Array(n);
  const exhaleRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;

    // 0.00-0.04s: Crisp tendon / ligament / armor joint snap (double transient at 0ms & 20ms)
    if (t <= 0.045) {
      snapRaw[i] += wn * Math.exp(-t / 0.0065);
    }
    if (t >= 0.02 && t <= 0.065) {
      snapRaw[i] += wn * 0.78 * Math.exp(-(t - 0.02) / 0.008);
    }

    // 0.095s: Heavy knee-drop buckle thud & armor gear clatter
    if (t >= 0.092) {
      const tk = t - 0.092;
      kneeBuckleRaw[i] =
        (pink[i] * 0.62 + wn * 0.38) *
        Math.min(1, tk / 0.0015) *
        Math.exp(-tk / 0.032);
    }

    // Strained breath exhale across 0.04s .. 0.22s
    if (t >= 0.035) {
      const te = t - 0.035;
      exhaleRaw[i] = pink[i] * Math.min(1, te / 0.025) * Math.exp(-te / 0.075);
    }
  }

  const snapMid = applyBandpass(snapRaw, sr, 1640, 2.6);
  const snapHi = applyBandpass(snapRaw, sr, 3480, 3.4);
  const gearClatter = applyBandpass(kneeBuckleRaw, sr, 1180, 2.4);
  const gearMetal = applyBandpass(kneeBuckleRaw, sr, 2420, 4.0);
  const exhaleBand = applyCurveBandpass(exhaleRaw, sr, 2.0, (t) => {
    return 440 - 210 * Math.min(1, t / 0.24);
  });

  const dry = new Float32Array(n);
  let phSnapBody = 0;
  let phKneeDrop = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;

    phSnapBody += (2 * Math.PI * (185 - 105 * Math.min(1, t / 0.024))) / sr;
    const snapBody = Math.sin(phSnapBody) * Math.exp(-t / 0.018) * 0.65;

    let kneeThud = 0;
    if (t >= 0.092) {
      const tk = t - 0.092;
      const fKnee = 36 + 84 * Math.exp(-tk / 0.028);
      phKneeDrop += (2 * Math.PI * fKnee) / sr;
      kneeThud = Math.sin(phKneeDrop) * Math.exp(-tk / 0.068) * 1.05;
    }

    dry[i] = softClip(
      snapBody +
        kneeThud +
        snapMid[i] * 1.75 +
        snapHi[i] * 1.45 +
        gearClatter[i] * 1.35 +
        gearMetal[i] * 1.15 +
        exhaleBand[i] * 0.95,
      1.2,
    );
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 16, gain: 0.21},
      {ms: 36, gain: 0.13},
      {ms: 66, gain: 0.065},
    ],
    2400,
  );
  return normalizeAndFadeTail(withRoom, 0.91, 980);
}

/**
 * 6. `sfx_grab_escape.wav` (0.30s = 13230 samples):
 *    Heavy shove-break impact when pushing free from a grapple/counter-grab.
 */
function renderGrabEscapeSamples(): Float32Array {
  const sr = COMBAT_IMPACTS_SAMPLE_RATE;
  const n = COMBAT_IMPACTS_WAV_SPECS.SFX_GRAB_ESCAPE.sampleCount;
  const rng = createRng(906006);
  const pink = makePinkNoise(n, rng);

  const shoveRaw = new Float32Array(n);
  const skidRaw = new Float32Array(n);
  const burstAirRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.001 ? t / 0.001 : 1.0;

    // 0.00-0.05s: Heavy forearm/palm shove impact + cloth rip
    shoveRaw[i] = (pink[i] * 0.52 + wn * 0.48) * atk * Math.exp(-t / 0.024);

    // 0.055s-0.23s: Stumbling boot skid across concrete + rig rattle
    if (t >= 0.055) {
      const ts = t - 0.055;
      skidRaw[i] =
        (pink[i] * 0.65 + wn * 0.35) *
        Math.min(1, ts / 0.015) *
        Math.exp(-ts / 0.065);
    }

    // Explosive air-release push
    burstAirRaw[i] = wn * Math.min(1, t / 0.012) * Math.exp(-t / 0.085);
  }

  const shoveCloth = applyBandpass(shoveRaw, sr, 1180, 1.4);
  const shoveRip = applyBandpass(shoveRaw, sr, 2680, 1.9);
  const bootSkid = applyCurveBandpass(skidRaw, sr, 2.2, (t) => {
    return 1850 - 950 * Math.min(1, Math.max(0, t - 0.055) / 0.16);
  });
  const airWhoosh = applyCurveBandpass(burstAirRaw, sr, 1.25, (t) => {
    return 1650 * Math.pow(480 / 1650, Math.min(1, t / 0.16));
  });

  const dry = new Float32Array(n);
  let phPush = 0;
  let phStep = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const atk = t < 0.0012 ? t / 0.0012 : 1.0;

    const fPush = 40 + 128 * Math.exp(-t / 0.022);
    phPush += (2 * Math.PI * fPush) / sr;
    const pushThud =
      (Math.sin(phPush) * 0.85 + Math.sin(phPush * 1.95) * 0.15) *
      atk *
      Math.exp(-t / 0.062);

    let stumbleThud = 0;
    if (t >= 0.082) {
      const ts = t - 0.082;
      const fStep = 44 + 68 * Math.exp(-ts / 0.02);
      phStep += (2 * Math.PI * fStep) / sr;
      stumbleThud = Math.sin(phStep) * Math.exp(-ts / 0.045) * 0.45;
    }

    dry[i] = softClip(
      pushThud * 1.25 +
        stumbleThud +
        shoveCloth[i] * 1.45 +
        shoveRip[i] * 1.15 +
        bootSkid[i] * 1.35 +
        airWhoosh[i] * 1.1,
      1.2,
    );
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 16, gain: 0.22},
      {ms: 37, gain: 0.13},
      {ms: 68, gain: 0.07},
    ],
    2400,
  );
  return normalizeAndFadeTail(withRoom, 0.91, 1050);
}

export function renderCombatImpactsPcmSamples(
  id: CombatImpactsWavId,
): Float32Array {
  switch (id) {
    case 'SFX_ENEMY_CLAW_SWIPE':
      return renderEnemyClawSwipeSamples();
    case 'SFX_ENEMY_BITE_GRAB':
      return renderEnemyBiteGrabSamples();
    case 'SFX_HIT_FLESH_LIGHT':
      return renderHitFleshLightSamples();
    case 'SFX_HIT_FLESH_HEAVY':
      return renderHitFleshHeavySamples();
    case 'SFX_ENEMY_STAGGER':
      return renderEnemyStaggerSamples();
    case 'SFX_GRAB_ESCAPE':
      return renderGrabEscapeSamples();
  }
}

export function buildCombatImpactsWavArrayBuffer(
  id: CombatImpactsWavId,
): ArrayBuffer {
  const samples = renderCombatImpactsPcmSamples(id);
  return encodeMonoPcm16Wav(samples, COMBAT_IMPACTS_SAMPLE_RATE);
}
