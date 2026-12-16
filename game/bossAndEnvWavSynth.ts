/**
 * Deterministic studio-grade DSP synthesizer producing 16-bit PCM 44.1 kHz
 * mono RIFF/WAVE `.wav` buffers for Boss Vocals, Environmental Horror Foley &
 * Facility Alarms (`SFX-08-BOSS-AND-ENVIRONMENTAL-HORROR`):
 *  - `SFX_BOSS_WARDEN_ROAR` (`1.10s` = 48510 samples) — Sub-harmonic mutated bellow + containment-collar resonance
 *  - `SFX_BOSS_SLAM` (`0.65s` = 28665 samples) — Seismic concrete shockwave thud + debris scatter
 *  - `SFX_BOSS_CRYO_VENT` (`0.85s` = 37485 samples) — Pressurized sub-zero cryo-jet + ice-crust crackle
 *  - `SFX_DOOR_OPEN` (`0.45s` = 19845 samples) — Pressurized hydraulic bulkhead hiss + steel track slide
 *  - `SFX_DOOR_LOCKED` (`0.30s` = 13230 samples) — Heavy mechanical deadbolt rattle (`chk-clack`)
 *  - `SFX_CRT_SAVE_TAPE` (`0.75s` = 33075 samples) — Cassette deck clunk + tape whirr + CRT phosphor chime
 *  - `SFX_PYLON_SHATTER` (`0.45s` = 19845 samples) — Crystalline energy chime + harmonic glass shimmer
 *  - `SFX_DROP_POD_LAND` (`0.70s` = 30870 samples) — Pneumatic retro-thruster hiss + armored steel thud
 *  - `SFX_PURGE_KLAXON` (`1.20s` = 52920 samples) — Echoing 285Hz/425Hz facility containment warning horn
 *
 * Shared between runtime fallback pre-decoding in `game/audioBank.ts` and
 * the offline CLI generator `scripts/generateBossAndEnvWavs.mjs`.
 */
import {encodeMonoPcm16Wav} from './sidearmWavSynth';

export type BossAndEnvWavId =
  | 'SFX_BOSS_WARDEN_ROAR'
  | 'SFX_BOSS_SLAM'
  | 'SFX_BOSS_CRYO_VENT'
  | 'SFX_DOOR_OPEN'
  | 'SFX_DOOR_LOCKED'
  | 'SFX_CRT_SAVE_TAPE'
  | 'SFX_PYLON_SHATTER'
  | 'SFX_DROP_POD_LAND'
  | 'SFX_PURGE_KLAXON';

export const BOSS_ENV_SAMPLE_RATE = 44100;

export const BOSS_AND_ENV_WAV_SPECS: Record<
  BossAndEnvWavId,
  {filename: string; durationSec: number; sampleCount: number}
> = {
  SFX_BOSS_WARDEN_ROAR: {
    filename: 'sfx_boss_warden_roar.wav',
    durationSec: 1.1,
    sampleCount: 48510,
  },
  SFX_BOSS_SLAM: {
    filename: 'sfx_boss_slam.wav',
    durationSec: 0.65,
    sampleCount: 28665,
  },
  SFX_BOSS_CRYO_VENT: {
    filename: 'sfx_boss_cryo_vent.wav',
    durationSec: 0.85,
    sampleCount: 37485,
  },
  SFX_DOOR_OPEN: {
    filename: 'sfx_door_open.wav',
    durationSec: 0.45,
    sampleCount: 19845,
  },
  SFX_DOOR_LOCKED: {
    filename: 'sfx_door_locked.wav',
    durationSec: 0.3,
    sampleCount: 13230,
  },
  SFX_CRT_SAVE_TAPE: {
    filename: 'sfx_crt_save_tape.wav',
    durationSec: 0.75,
    sampleCount: 33075,
  },
  SFX_PYLON_SHATTER: {
    filename: 'sfx_pylon_shatter.wav',
    durationSec: 0.45,
    sampleCount: 19845,
  },
  SFX_DROP_POD_LAND: {
    filename: 'sfx_drop_pod_land.wav',
    durationSec: 0.7,
    sampleCount: 30870,
  },
  SFX_PURGE_KLAXON: {
    filename: 'sfx_purge_klaxon.wav',
    durationSec: 1.2,
    sampleCount: 52920,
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
    Math.max(200, wetCutoffHz * 0.25),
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

/**
 * 1. `sfx_boss_warden_roar.wav` (1.10s = 48510 samples):
 *    Sub-harmonic mutated bellow (48-115Hz layered growl + necrotic grit)
 *    with metallic containment-collar resonance (~390Hz / 860Hz ring).
 */
function renderBossWardenRoarSamples(): Float32Array {
  const sr = BOSS_ENV_SAMPLE_RATE;
  const n = BOSS_AND_ENV_WAV_SPECS.SFX_BOSS_WARDEN_ROAR.sampleCount;
  const rng = createRng(801001);
  const pink = makePinkNoise(n, rng);

  const glottalRaw = new Float32Array(n);
  const gritRaw = new Float32Array(n);
  const collarExc = new Float32Array(n);
  let phMain = 0;
  let phSub = 0;
  let phCollarA = 0;
  let phCollarB = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const u = Math.min(1, t / 1.05);

    // 96Hz -> 115Hz aggro crest -> 48Hz sub-harmonic chest drop
    const baseF0 =
      u < 0.22
        ? 92 + 23 * Math.sin((u / 0.22) * (Math.PI / 2))
        : 115 - 67 * Math.pow((u - 0.22) / 0.78, 0.72);
    const tremor = Math.sin(t * 2 * Math.PI * 14) * 3.5 + (rng() - 0.5) * 4.2;
    const f0 = Math.max(46, baseF0 + tremor);

    phMain = (phMain + f0 / sr) % 1;
    phSub = (phSub + (f0 * 0.5) / sr) % 1;

    const gMain = rosenbergGlottalPulse(phMain);
    const gSub = rosenbergGlottalPulse(phSub);

    // Necrotic laryngeal grit AM (~28-34Hz)
    const gritMod =
      0.64 +
      0.36 * Math.sin(t * 2 * Math.PI * 31 + Math.sin(t * 19) * 1.2);
    const atk = Math.min(1, t / 0.048);
    const dec = t < 0.56 ? 1.0 : Math.exp(-(t - 0.56) / 0.22);
    const env = atk * dec;

    glottalRaw[i] =
      (gMain * 0.8 + gSub * 0.62 + (pink[i] * 0.72 + wn * 0.28) * 0.48) *
      gritMod *
      env;
    gritRaw[i] = (pink[i] * 0.68 + wn * 0.32) * gritMod * env;

    // Containment collar excitation burst around 0.14s and 0.42s
    if (
      (t >= 0.12 && t <= 0.36) ||
      (t >= 0.4 && t <= 0.64)
    ) {
      collarExc[i] = wn * env * (t < 0.38 ? 0.9 : 0.65);
    }
  }

  const f1 = applyCurveBandpass(glottalRaw, sr, 3.8, (t) => {
    return 320 - 130 * Math.min(1, t / 0.95);
  });
  const f2 = applyCurveBandpass(glottalRaw, sr, 4.4, (t) => {
    return 760 - 260 * Math.min(1, t / 0.95);
  });
  const subChest = applyOnePoleLowpass(glottalRaw, sr, 135, 78);
  const necroticGrit = applyBandpass(gritRaw, sr, 1280, 1.9);
  const collar390 = applyBandpass(collarExc, sr, 390, 15.0);
  const collar860 = applyBandpass(collarExc, sr, 860, 18.0);
  const collarSpark = applyBandpass(collarExc, sr, 2950, 5.2);

  const dry = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    phCollarA += (2 * Math.PI * 390) / sr;
    phCollarB += (2 * Math.PI * 860) / sr;
    const collarEnv =
      t >= 0.12
        ? Math.min(1, (t - 0.12) / 0.03) * Math.exp(-Math.max(0, t - 0.22) / 0.26)
        : 0;
    const collarModal =
      (Math.sin(phCollarA) * 0.22 + Math.sin(phCollarB) * 0.14) * collarEnv;

    dry[i] = softClip(
      subChest[i] * 1.45 +
        f1[i] * 1.9 +
        f2[i] * 1.25 +
        necroticGrit[i] * 0.9 +
        collarModal +
        collar390[i] * 1.4 +
        collar860[i] * 1.3 +
        collarSpark[i] * 0.75,
      1.28,
    );
  }

  const cleanDry = applyOnePoleHighpass(dry, sr, 36);
  const withHall = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 22, gain: 0.28},
      {ms: 51, gain: 0.21},
      {ms: 89, gain: 0.14},
      {ms: 134, gain: 0.08},
    ],
    2200,
  );
  return normalizeAndFadeTail(withHall, 0.92, 2400);
}

/**
 * 2. `sfx_boss_slam.wav` (0.65s = 28665 samples):
 *    Seismic concrete shockwave thud (34-90Hz ground impact + crumbling
 *    concrete debris scatter) on heavy boss ground-slam.
 */
function renderBossSlamSamples(): Float32Array {
  const sr = BOSS_ENV_SAMPLE_RATE;
  const n = BOSS_AND_ENV_WAV_SPECS.SFX_BOSS_SLAM.sampleCount;
  const rng = createRng(802002);
  const pink = makePinkNoise(n, rng);

  const impactRaw = new Float32Array(n);
  const debrisRaw = new Float32Array(n);
  const rumbleRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0014 ? t / 0.0014 : 1.0;
    impactRaw[i] = (pink[i] * 0.65 + wn * 0.35) * atk * Math.exp(-t / 0.045);
    rumbleRaw[i] = pink[i] * atk * Math.exp(-t / 0.19);
  }

  // Crumbling concrete debris scatter (0.04s .. 0.48s)
  const chunkTimes = [
    0.042, 0.068, 0.095, 0.128, 0.162, 0.204, 0.252, 0.305, 0.365, 0.43,
  ];
  for (let c = 0; c < chunkTimes.length; c++) {
    const startIdx = Math.floor(chunkTimes[c] * sr);
    const len = Math.floor((0.002 + rng() * 0.0038) * sr);
    const amp = (0.72 + rng() * 0.5) * Math.exp(-c / 5.2);
    for (let k = 0; k < len && startIdx + k < n; k++) {
      debrisRaw[startIdx + k] +=
        (rng() * 2 - 1) * amp * Math.exp(-k / Math.max(6, len * 0.38));
    }
  }

  const crunchLow = applyOnePoleLowpass(impactRaw, sr, 950, 180);
  const hallRumble = applyOnePoleLowpass(rumbleRaw, sr, 180, 65);
  const debrisA = applyBandpass(debrisRaw, sr, 720, 2.2);
  const debrisB = applyBandpass(debrisRaw, sr, 1520, 2.8);
  const debrisC = applyBandpass(debrisRaw, sr, 2840, 3.4);

  const dry = new Float32Array(n);
  let phSeismic = 0;
  let phPunch = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const atk = t < 0.0015 ? t / 0.0015 : 1.0;

    // 90Hz -> 34Hz seismic floor wave
    const fSeismic = 34 + 56 * Math.exp(-t / 0.048);
    phSeismic += (2 * Math.PI * fSeismic) / sr;
    const seismic = Math.sin(phSeismic) * atk * Math.exp(-t / 0.165);

    const fPunch = 44 + 86 * Math.exp(-t / 0.02);
    phPunch += (2 * Math.PI * fPunch) / sr;
    const punch =
      (Math.sin(phPunch) * 0.8 + Math.sin(phPunch * 1.95) * 0.2) *
      atk *
      Math.exp(-t / 0.068);

    dry[i] = softClip(
      seismic * 1.35 +
        punch * 0.95 +
        crunchLow[i] * 1.25 +
        hallRumble[i] * 1.3 +
        debrisA[i] * 1.35 +
        debrisB[i] * 1.25 +
        debrisC[i] * 0.95,
      1.32,
    );
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 21, gain: 0.3},
      {ms: 48, gain: 0.22},
      {ms: 84, gain: 0.14},
      {ms: 128, gain: 0.075},
    ],
    1850,
  );
  return normalizeAndFadeTail(withRoom, 0.93, 1800);
}

/**
 * 3. `sfx_boss_cryo_vent.wav` (0.85s = 37485 samples):
 *    High-pressure sub-zero roar (1.2kHz-4.6kHz pressurized cryo-jet) +
 *    ice-crust fracturing crackle for the Cryo-Behemoth & Cryo Vents.
 */
function renderBossCryoVentSamples(): Float32Array {
  const sr = BOSS_ENV_SAMPLE_RATE;
  const n = BOSS_AND_ENV_WAV_SPECS.SFX_BOSS_CRYO_VENT.sampleCount;
  const rng = createRng(803003);
  const pink = makePinkNoise(n, rng);

  const jetBodyRaw = new Float32Array(n);
  const jetAirRaw = new Float32Array(n);
  const crackleA = new Float32Array(n);
  const crackleB = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = Math.min(1, t / 0.042);
    const dec = t < 0.38 ? 1.0 : Math.exp(-(t - 0.38) / 0.19);
    const env = atk * dec;

    jetBodyRaw[i] = (wn * 0.62 + pink[i] * 0.38) * env;
    jetAirRaw[i] = wn * env;
  }

  // Ice-crust fracturing crackle transients across 0.10s .. 0.78s
  const crackTimes = [
    0.095, 0.132, 0.168, 0.205, 0.248, 0.292, 0.34, 0.392, 0.448, 0.506,
    0.568, 0.635, 0.705,
  ];
  for (let c = 0; c < crackTimes.length; c++) {
    const startIdx = Math.floor(crackTimes[c] * sr);
    const len = Math.floor((0.0014 + rng() * 0.002) * sr);
    const amp = (0.76 + rng() * 0.48) * Math.exp(-c / 9.5);
    const tgt = c % 2 === 0 ? crackleA : crackleB;
    for (let k = 0; k < len && startIdx + k < n; k++) {
      tgt[startIdx + k] +=
        (rng() * 2 - 1) * amp * Math.exp(-k / Math.max(5, len * 0.35));
    }
  }

  const jetMid = applyCurveBandpass(jetBodyRaw, sr, 1.25, (t) => {
    const u = Math.min(1, t / 0.8);
    return 1250 + 1850 * Math.sin(u * Math.PI * 0.6);
  });
  const jetHi = applyCurveBandpass(jetAirRaw, sr, 1.4, (t) => {
    const u = Math.min(1, t / 0.8);
    return 4600 - 2100 * u;
  });
  const ice3k2 = applyBandpass(crackleA, sr, 3220, 12.0);
  const ice5k1 = applyBandpass(crackleB, sr, 5140, 14.0);
  const ice7k2 = applyBandpass(crackleA, sr, 7180, 16.0);

  const dry = new Float32Array(n);
  let phNozzle = 0;
  let phPipe = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    phNozzle += (2 * Math.PI * (240 - 110 * Math.min(1, t / 0.08))) / sr;
    const valvePop =
      t <= 0.09 ? Math.sin(phNozzle) * Math.exp(-t / 0.025) * 0.45 : 0;

    phPipe += (2 * Math.PI * 485) / sr;
    const pipeRes =
      Math.sin(phPipe) *
      Math.min(1, t / 0.05) *
      Math.exp(-t / 0.32) *
      0.16;

    dry[i] = softClip(
      valvePop +
        pipeRes +
        jetMid[i] * 1.45 +
        jetHi[i] * 1.35 +
        ice3k2[i] * 1.85 +
        ice5k1[i] * 1.9 +
        ice7k2[i] * 1.55,
      1.18,
    );
  }

  const cleanDry = applyOnePoleHighpass(dry, sr, 95);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 19, gain: 0.25},
      {ms: 42, gain: 0.17},
      {ms: 76, gain: 0.1},
    ],
    4200,
  );
  return normalizeAndFadeTail(withRoom, 0.9, 1950);
}

/**
 * 4. `sfx_door_open.wav` (0.45s = 19845 samples):
 *    Heavy pressurized hydraulic bulkhead air-release hiss + steel door track slide.
 */
function renderDoorOpenSamples(): Float32Array {
  const sr = BOSS_ENV_SAMPLE_RATE;
  const n = BOSS_AND_ENV_WAV_SPECS.SFX_DOOR_OPEN.sampleCount;
  const rng = createRng(804004);
  const pink = makePinkNoise(n, rng);

  const hissRaw = new Float32Array(n);
  const slideRaw = new Float32Array(n);
  const latchRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;

    // 0.00-0.24s: Hydraulic air-release seal hiss
    if (t <= 0.25) {
      const atk = Math.min(1, t / 0.014);
      hissRaw[i] = wn * atk * Math.exp(-Math.max(0, t - 0.02) / 0.072);
    }

    // 0.09-0.42s: Heavy steel door rail glide
    if (t >= 0.085 && t <= 0.43) {
      const ts = t - 0.085;
      const slideEnv = Math.sin(Math.min(1, ts / 0.335) * Math.PI);
      slideRaw[i] = (pink[i] * 0.72 + wn * 0.28) * slideEnv;
    }

    // 0.00s unlatch + 0.37s track end-stop clunk
    if (t <= 0.04) {
      latchRaw[i] += wn * Math.exp(-t / 0.008);
    }
    if (t >= 0.365) {
      latchRaw[i] += wn * 0.72 * Math.exp(-(t - 0.365) / 0.011);
    }
  }

  const airRelease = applyCurveBandpass(hissRaw, sr, 1.15, (t) => {
    return 4100 * Math.pow(1050 / 4100, Math.min(1, t / 0.22));
  });
  const trackRumble = applyCurveBandpass(slideRaw, sr, 2.6, (t) => {
    const u = Math.max(0, Math.min(1, (t - 0.085) / 0.34));
    return 240 + 185 * Math.sin(u * Math.PI);
  });
  const railScrape = applyBandpass(slideRaw, sr, 940, 3.8);
  const latchSnap = applyBandpass(latchRaw, sr, 1820, 4.5);

  const dry = new Float32Array(n);
  let phUnlatch = 0;
  let phStop = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    phUnlatch += (2 * Math.PI * (145 - 82 * Math.min(1, t / 0.03))) / sr;
    const unlatchThud =
      t <= 0.05 ? Math.sin(phUnlatch) * Math.exp(-t / 0.016) * 0.72 : 0;

    let stopThud = 0;
    if (t >= 0.365) {
      const ts = t - 0.365;
      phStop += (2 * Math.PI * (112 - 58 * Math.min(1, ts / 0.025))) / sr;
      stopThud = Math.sin(phStop) * Math.exp(-ts / 0.02) * 0.58;
    }

    dry[i] = softClip(
      unlatchThud +
        stopThud +
        airRelease[i] * 1.45 +
        trackRumble[i] * 1.6 +
        railScrape[i] * 0.95 +
        latchSnap[i] * 1.25,
      1.18,
    );
  }

  const cleanDry = applyOnePoleHighpass(dry, sr, 50);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 18, gain: 0.22},
      {ms: 41, gain: 0.13},
    ],
    2600,
  );
  return normalizeAndFadeTail(withRoom, 0.9, 1200);
}

/**
 * 5. `sfx_door_locked.wav` (0.30s = 13230 samples):
 *    Heavy mechanical deadbolt rattle (`chk-clack`) when a keycard/code is missing.
 */
function renderDoorLockedSamples(): Float32Array {
  const sr = BOSS_ENV_SAMPLE_RATE;
  const n = BOSS_AND_ENV_WAV_SPECS.SFX_DOOR_LOCKED.sampleCount;
  const rng = createRng(805005);

  const chkRaw = new Float32Array(n);
  const clackRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    // Stroke 1 ("chk"): 0.00s
    chkRaw[i] = wn * Math.exp(-t / 0.007);
    // Stroke 2 ("clack"): 0.088s
    if (t >= 0.088) {
      const tc = t - 0.088;
      clackRaw[i] = wn * Math.exp(-tc / 0.011);
    }
  }

  const chkMid = applyBandpass(chkRaw, sr, 1780, 4.2);
  const chkHi = applyBandpass(chkRaw, sr, 3420, 5.2);
  const clackLow = applyBandpass(clackRaw, sr, 960, 3.8);
  const clackMid = applyBandpass(clackRaw, sr, 2380, 4.8);
  const clackHi = applyBandpass(clackRaw, sr, 4120, 6.2);

  const dry = new Float32Array(n);
  let phBolt1 = 0;
  let phBolt2 = 0;
  let phFrame = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;

    phBolt1 += (2 * Math.PI * (165 - 85 * Math.min(1, t / 0.02))) / sr;
    const thud1 = Math.sin(phBolt1) * Math.exp(-t / 0.014) * 0.56;

    let thud2 = 0;
    let frameRing = 0;
    if (t >= 0.088) {
      const tc = t - 0.088;
      phBolt2 += (2 * Math.PI * (135 - 75 * Math.min(1, tc / 0.025))) / sr;
      phFrame += (2 * Math.PI * 295) / sr;
      thud2 = Math.sin(phBolt2) * Math.exp(-tc / 0.022) * 0.85;
      frameRing = Math.sin(phFrame) * Math.exp(-tc / 0.036) * 0.34;
    }

    dry[i] = softClip(
      thud1 +
        thud2 +
        frameRing +
        chkMid[i] * 1.7 +
        chkHi[i] * 1.45 +
        clackLow[i] * 1.85 +
        clackMid[i] * 2.1 +
        clackHi[i] * 1.5,
      1.2,
    );
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 15, gain: 0.2},
      {ms: 34, gain: 0.11},
    ],
    2400,
  );
  return normalizeAndFadeTail(withRoom, 0.9, 950);
}

/**
 * 6. `sfx_crt_save_tape.wav` (0.75s = 33075 samples):
 *    Authentic analog cassette deck clunk (0.00-0.12s), magnetic tape whirr
 *    (0.12-0.46s), and warm CRT phosphor chime (0.46-0.74s).
 */
function renderCrtSaveTapeSamples(): Float32Array {
  const sr = BOSS_ENV_SAMPLE_RATE;
  const n = BOSS_AND_ENV_WAV_SPECS.SFX_CRT_SAVE_TAPE.sampleCount;
  const rng = createRng(806006);
  const pink = makePinkNoise(n, rng);

  const clunkRaw = new Float32Array(n);
  const tapeHissRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;

    // 0.00-0.12s: Two-step cassette deck latch clunk (8ms & 64ms)
    if (t >= 0.006 && t <= 0.04) {
      clunkRaw[i] += wn * 0.72 * Math.exp(-(t - 0.006) / 0.006);
    }
    if (t >= 0.062 && t <= 0.115) {
      clunkRaw[i] += wn * 1.0 * Math.exp(-(t - 0.062) / 0.0085);
    }

    // 0.12-0.46s: Magnetic tape transport hiss with subtle 9Hz capstan flutter
    if (t >= 0.11 && t <= 0.48) {
      const tw = t - 0.11;
      const env =
        Math.min(1, tw / 0.03) *
        (t < 0.42 ? 1.0 : Math.exp(-(t - 0.42) / 0.035));
      const flutter = 0.84 + 0.16 * Math.sin(t * 2 * Math.PI * 9.5);
      tapeHissRaw[i] = (pink[i] * 0.75 + wn * 0.25) * env * flutter;
    }
  }

  const clunkPlastic = applyBandpass(clunkRaw, sr, 1540, 2.4);
  const clunkSpring = applyBandpass(clunkRaw, sr, 2980, 4.2);
  const tapeAir = applyCurveBandpass(tapeHissRaw, sr, 1.35, (t) => {
    const u = Math.max(0, Math.min(1, (t - 0.11) / 0.35));
    return 1450 + 850 * Math.sin(u * Math.PI);
  });

  const dry = new Float32Array(n);
  let phChassis = 0;
  let phMotor = 0;
  let phD5 = 0;
  let phA5 = 0;
  let phShim = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;

    // 0.062s cassette deck chassis thump
    let chassisThud = 0;
    if (t >= 0.062 && t <= 0.125) {
      const tc = t - 0.062;
      phChassis += (2 * Math.PI * (165 - 95 * Math.min(1, tc / 0.025))) / sr;
      chassisThud = Math.sin(phChassis) * Math.exp(-tc / 0.018) * 0.75;
    }

    // 0.12-0.46s magnetic tape servo motor whirr (~112Hz + 224Hz + 336Hz)
    let motorWhirr = 0;
    if (t >= 0.115 && t <= 0.475) {
      const tm = t - 0.115;
      const envM =
        Math.min(1, tm / 0.04) *
        (t < 0.41 ? 1.0 : Math.exp(-(t - 0.41) / 0.035));
      const spd = 108 + 16 * Math.min(1, tm / 0.09) + Math.sin(tm * 58) * 1.4;
      phMotor += (2 * Math.PI * spd) / sr;
      motorWhirr =
        (Math.sin(phMotor) * 0.45 +
          Math.sin(phMotor * 2) * 0.35 +
          Math.sin(phMotor * 3) * 0.18) *
        envM *
        0.34;
    }

    // 0.46-0.74s warm CRT phosphor chime (587.33Hz D5 -> 880.0Hz A5 + gentle 1.76kHz shimmer)
    let crtChime = 0;
    if (t >= 0.46) {
      const t1 = t - 0.46;
      const atk1 = t1 < 0.024 ? 0.5 * (1 - Math.cos((Math.PI * t1) / 0.024)) : 1;
      const env1 = atk1 * Math.exp(-Math.max(0, t1 - 0.02) / 0.14);
      phD5 += (2 * Math.PI * 587.33) / sr;
      crtChime += (Math.sin(phD5) * 0.85 + Math.sin(phD5 * 2) * 0.15) * env1 * 0.48;
    }
    if (t >= 0.535) {
      const t2 = t - 0.535;
      const atk2 = t2 < 0.026 ? 0.5 * (1 - Math.cos((Math.PI * t2) / 0.026)) : 1;
      const env2 = atk2 * Math.exp(-Math.max(0, t2 - 0.02) / 0.15);
      phA5 += (2 * Math.PI * 880.0) / sr;
      phShim += (2 * Math.PI * 1760.0) / sr;
      crtChime +=
        (Math.sin(phA5) * 0.82 + Math.sin(phShim) * 0.16) * env2 * 0.46;
    }

    dry[i] = softClip(
      chassisThud +
        clunkPlastic[i] * 1.45 +
        clunkSpring[i] * 1.25 +
        motorWhirr +
        tapeAir[i] * 0.95 +
        crtChime,
      1.1,
    );
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 17, gain: 0.18},
      {ms: 38, gain: 0.11},
    ],
    2900,
  );
  return normalizeAndFadeTail(withRoom, 0.89, 1500);
}

/**
 * 7. `sfx_pylon_shatter.wav` (0.45s = 19845 samples):
 *    Crystalline energy chime + harmonic glass shimmer for Mercenaries
 *    Time Pylons (`+15s` / `+30s`).
 */
function renderPylonShatterSamples(): Float32Array {
  const sr = BOSS_ENV_SAMPLE_RATE;
  const n = BOSS_AND_ENV_WAV_SPECS.SFX_PYLON_SHATTER.sampleCount;
  const rng = createRng(807007);

  const crystalImpact = new Float32Array(n);
  const shardBurstA = new Float32Array(n);
  const shardBurstB = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0008 ? t / 0.0008 : 1.0;
    crystalImpact[i] = wn * atk * Math.exp(-t / 0.012);
  }

  const shardTimes = [0.014, 0.032, 0.056, 0.084, 0.118, 0.158, 0.206];
  for (let s = 0; s < shardTimes.length; s++) {
    const startIdx = Math.floor(shardTimes[s] * sr);
    const len = Math.floor((0.0018 + rng() * 0.0022) * sr);
    const amp = (0.75 + rng() * 0.45) * Math.exp(-s / 5.5);
    const tgt = s % 2 === 0 ? shardBurstA : shardBurstB;
    for (let k = 0; k < len && startIdx + k < n; k++) {
      tgt[startIdx + k] +=
        (rng() * 2 - 1) * amp * Math.exp(-k / Math.max(6, len * 0.35));
    }
  }

  const glass3k8 = applyBandpass(shardBurstA, sr, 3840, 18.0);
  const glass5k4 = applyBandpass(shardBurstB, sr, 5420, 20.0);
  const glass7k1 = applyBandpass(shardBurstA, sr, 7120, 22.0);
  const impactSnap = applyBandpass(crystalImpact, sr, 2650, 2.2);

  const dry = new Float32Array(n);
  let phC6 = 0;
  let phG6 = 0;
  let phC7 = 0;
  let phBody = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    phBody += (2 * Math.PI * (140 + 260 * Math.exp(-t / 0.01))) / sr;
    const snapBody = Math.sin(phBody) * Math.exp(-t / 0.016) * 0.34;

    // Crystalline energy chime chord (C6 1046.5Hz + G6 1567.98Hz + C7 2093.0Hz)
    phC6 += (2 * Math.PI * 1046.5) / sr;
    phG6 += (2 * Math.PI * 1567.98) / sr;
    phC7 += (2 * Math.PI * 2093.0) / sr;

    const envChime =
      (t < 0.012 ? 0.5 * (1 - Math.cos((Math.PI * t) / 0.012)) : 1.0) *
      Math.exp(-Math.max(0, t - 0.01) / 0.145);
    const shimmer = 0.85 + 0.15 * Math.sin(t * 2 * Math.PI * 24);
    const chime =
      (Math.sin(phC6) * 0.46 +
        Math.sin(phG6) * 0.36 +
        Math.sin(phC7) * 0.28) *
      envChime *
      shimmer;

    dry[i] =
      snapBody +
      impactSnap[i] * 1.15 +
      glass3k8[i] * 1.85 +
      glass5k4[i] * 1.9 +
      glass7k1[i] * 1.5 +
      chime;
  }

  const cleanDry = applyOnePoleHighpass(dry, sr, 120);
  const withRoom = applyConcreteRoomTail(
    cleanDry,
    sr,
    [
      {ms: 17, gain: 0.24},
      {ms: 39, gain: 0.16},
      {ms: 72, gain: 0.095},
    ],
    4800,
  );
  return normalizeAndFadeTail(withRoom, 0.9, 1450);
}

/**
 * 8. `sfx_drop_pod_land.wav` (0.70s = 30870 samples):
 *    Heavy pneumatic retro-thruster hiss (0.00-0.22s) + armored drop-pod
 *    steel thud (0.22-0.70s) for Aegis Drop Pods.
 */
function renderDropPodLandSamples(): Float32Array {
  const sr = BOSS_ENV_SAMPLE_RATE;
  const n = BOSS_AND_ENV_WAV_SPECS.SFX_DROP_POD_LAND.sampleCount;
  const rng = createRng(808008);
  const pink = makePinkNoise(n, rng);

  const thrusterRaw = new Float32Array(n);
  const impactRaw = new Float32Array(n);
  const strutHissRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;

    // 0.00-0.22s: Pneumatic retro-thruster braking jet rising to impact
    if (t <= 0.23) {
      const ramp = Math.pow(Math.min(1, t / 0.21), 0.75);
      thrusterRaw[i] = (wn * 0.66 + pink[i] * 0.34) * (0.35 + 0.65 * ramp);
    }

    // 0.22s: Armored steel hull impact
    if (t >= 0.22) {
      const ti = t - 0.22;
      const atk = ti < 0.0014 ? ti / 0.0014 : 1.0;
      impactRaw[i] = (pink[i] * 0.65 + wn * 0.35) * atk * Math.exp(-ti / 0.042);
    }

    // 0.26-0.58s: Pneumatic landing-strut vent release
    if (t >= 0.26 && t <= 0.6) {
      const ts = t - 0.26;
      strutHissRaw[i] = wn * Math.min(1, ts / 0.025) * Math.exp(-ts / 0.11);
    }
  }

  const retroJet = applyCurveBandpass(thrusterRaw, sr, 1.15, (t) => {
    const u = Math.min(1, t / 0.22);
    return 1150 + 2850 * u;
  });
  const impactCrunch = applyOnePoleLowpass(impactRaw, sr, 1850, 260);
  const armorRingA = applyBandpass(impactRaw, sr, 460, 12.0);
  const armorRingB = applyBandpass(impactRaw, sr, 1120, 14.0);
  const strutVent = applyBandpass(strutHissRaw, sr, 3200, 1.4);

  const dry = new Float32Array(n);
  let phJet = 0;
  let phHull = 0;
  let phRing = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;

    let jetSub = 0;
    if (t <= 0.22) {
      phJet += (2 * Math.PI * (78 + 42 * (t / 0.22))) / sr;
      jetSub = Math.sin(phJet) * (0.18 + 0.22 * (t / 0.22));
    }

    let hullThud = 0;
    let hullModal = 0;
    if (t >= 0.22) {
      const ti = t - 0.22;
      const fHull = 36 + 82 * Math.exp(-ti / 0.036);
      phHull += (2 * Math.PI * fHull) / sr;
      hullThud = Math.sin(phHull) * Math.exp(-ti / 0.115) * 1.25;

      phRing += (2 * Math.PI * 460) / sr;
      hullModal = Math.sin(phRing) * Math.exp(-ti / 0.095) * 0.26;
    }

    dry[i] = softClip(
      jetSub +
        retroJet[i] * 1.25 +
        hullThud +
        hullModal +
        impactCrunch[i] * 1.35 +
        armorRingA[i] * 1.55 +
        armorRingB[i] * 1.35 +
        strutVent[i] * 0.9,
      1.25,
    );
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
    [
      {ms: 21, gain: 0.28},
      {ms: 46, gain: 0.19},
      {ms: 82, gain: 0.11},
    ],
    2400,
  );
  return normalizeAndFadeTail(withRoom, 0.92, 1850);
}

/**
 * 9. `sfx_purge_klaxon.wav` (1.20s = 52920 samples):
 *    Distant echoing Sector-09 containment warning horn (~285Hz/425Hz dual-tone
 *    facility horn swept softly with cavernous hall reverb) for reactor countdown
 *    and purge alarm sequences.
 */
function renderPurgeKlaxonSamples(): Float32Array {
  const sr = BOSS_ENV_SAMPLE_RATE;
  const n = BOSS_AND_ENV_WAV_SPECS.SFX_PURGE_KLAXON.sampleCount;
  const rng = createRng(809009);
  const pink = makePinkNoise(n, rng);

  const hornRaw = new Float32Array(n);
  let phLow = 0;
  let phHigh = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;

    // Horn blasts actively 0.00s -> 0.72s, then decays naturally across 0.72s -> 1.20s cavernous reverb
    if (t <= 0.78) {
      const atk = t < 0.055 ? 0.5 * (1 - Math.cos((Math.PI * t) / 0.055)) : 1.0;
      const rel = t < 0.54 ? 1.0 : Math.exp(-(t - 0.54) / 0.075);
      const env = atk * rel;

      // Subtle industrial pressure droop at release (285->268Hz & 425->400Hz)
      const droop = t > 0.52 ? Math.min(1, (t - 0.52) / 0.24) : 0;
      const fLow = 285 - 17 * droop;
      const fHigh = 425 - 25 * droop;

      phLow += (2 * Math.PI * fLow) / sr;
      phHigh += (2 * Math.PI * fHigh) / sr;

      // Warm brassy horn harmonic saturation (fundamental + 2nd + 3rd harmonics)
      const toneLow =
        Math.sin(phLow) * 0.72 +
        Math.sin(phLow * 2) * 0.28 +
        Math.sin(phLow * 3) * 0.14;
      const toneHigh =
        Math.sin(phHigh) * 0.68 +
        Math.sin(phHigh * 2) * 0.24 +
        Math.sin(phHigh * 3) * 0.11;

      hornRaw[i] =
        softClip((toneLow + toneHigh * 0.88 + pink[i] * 0.06) * env, 1.35);
    }
  }

  // Distance-damped facility horn EQ (180Hz-1.8kHz warm PA speaker projection)
  const hornShaped = applyOnePoleLowpass(
    applyOnePoleHighpass(hornRaw, sr, 145),
    sr,
    1850,
    1150,
  );

  // Cavernous underground bunker hall reverb
  const withHall = applyConcreteRoomTail(
    hornShaped,
    sr,
    [
      {ms: 38, gain: 0.38},
      {ms: 82, gain: 0.3},
      {ms: 136, gain: 0.23},
      {ms: 210, gain: 0.17},
      {ms: 315, gain: 0.12},
      {ms: 440, gain: 0.075},
    ],
    1450,
  );
  return normalizeAndFadeTail(withHall, 0.88, 3200);
}

export function renderBossAndEnvPcmSamples(id: BossAndEnvWavId): Float32Array {
  switch (id) {
    case 'SFX_BOSS_WARDEN_ROAR':
      return renderBossWardenRoarSamples();
    case 'SFX_BOSS_SLAM':
      return renderBossSlamSamples();
    case 'SFX_BOSS_CRYO_VENT':
      return renderBossCryoVentSamples();
    case 'SFX_DOOR_OPEN':
      return renderDoorOpenSamples();
    case 'SFX_DOOR_LOCKED':
      return renderDoorLockedSamples();
    case 'SFX_CRT_SAVE_TAPE':
      return renderCrtSaveTapeSamples();
    case 'SFX_PYLON_SHATTER':
      return renderPylonShatterSamples();
    case 'SFX_DROP_POD_LAND':
      return renderDropPodLandSamples();
    case 'SFX_PURGE_KLAXON':
      return renderPurgeKlaxonSamples();
  }
}

export function buildBossAndEnvWavArrayBuffer(
  id: BossAndEnvWavId,
): ArrayBuffer {
  const samples = renderBossAndEnvPcmSamples(id);
  return encodeMonoPcm16Wav(samples, BOSS_ENV_SAMPLE_RATE);
}
