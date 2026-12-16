/**
 * Deterministic studio-grade DSP synthesizer producing 16-bit PCM 44.1 kHz
 * mono RIFF/WAVE `.wav` buffers for Sector-09 sidearms (`9mm Pistol`,
 * `.38 Special Revolver`, `Dryfire Click`, `Sidearm Reload [R]`).
 *
 * Shared between runtime fallback pre-decoding in `game/audioBank.ts` and
 * the offline CLI generator `scripts/generateSidearmWavs.mjs`.
 */

export type SidearmWavId =
  | 'SFX_PISTOL_9MM_FIRE'
  | 'SFX_REVOLVER_38_FIRE'
  | 'SFX_SIDEARM_DRYFIRE'
  | 'SFX_SIDEARM_RELOAD';

export const SIDEARM_SAMPLE_RATE = 44100;

export const SIDEARM_WAV_SPECS: Record<
  SidearmWavId,
  {filename: string; durationSec: number; sampleCount: number}
> = {
  SFX_PISTOL_9MM_FIRE: {
    filename: 'sfx_pistol_9mm_fire.wav',
    durationSec: 0.35,
    sampleCount: 15435, // 0.35 * 44100
  },
  SFX_REVOLVER_38_FIRE: {
    filename: 'sfx_revolver_38_fire.wav',
    durationSec: 0.45,
    sampleCount: 19845, // 0.45 * 44100
  },
  SFX_SIDEARM_DRYFIRE: {
    filename: 'sfx_sidearm_dryfire.wav',
    durationSec: 0.14,
    sampleCount: 6174, // 0.14 * 44100
  },
  SFX_SIDEARM_RELOAD: {
    filename: 'sfx_sidearm_reload.wav',
    durationSec: 0.38,
    sampleCount: 16758, // 0.38 * 44100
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
  const v = x * drive;
  return Math.tanh(v);
}

/**
 * Simple 1-pole lowpass filter applied in-place or to a returned Float32Array.
 */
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

/**
 * 2-pole biquad bandpass filter for crisp mechanical clicks & acoustic snaps.
 */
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
  const b1 = 0;
  const b2 = -alpha / a0;
  const a1 = (-2 * cosW0) / a0;
  const a2 = (1 - alpha) / a0;

  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < input.length; i++) {
    const x0 = input[i];
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
    out[i] = y0;
  }
  return out;
}

/**
 * Adds damped indoor concrete early reflections + smooth tail fade-out.
 */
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
  targetPeak = 0.92,
  fadeTailSamples = 1100,
): Float32Array {
  const n = buf.length;
  // DC offset removal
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
 * 1. `sfx_pistol_9mm_fire.wav` (0.35s = 15435 samples @ 44.1 kHz):
 *    Supersonic 9mm crack + initial punch (0-18ms), mid-body thump (120-240Hz),
 *    28ms delayed mechanical slide-action snap, and damped concrete tail.
 */
function renderPistol9mmSamples(): Float32Array {
  const sr = SIDEARM_SAMPLE_RATE;
  const n = SIDEARM_WAV_SPECS.SFX_PISTOL_9MM_FIRE.sampleCount;
  const rng = createRng(9091401);

  const noise = new Float32Array(n);
  const crackRaw = new Float32Array(n);
  const slideRaw = new Float32Array(n);
  const tailNoiseRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    noise[i] = wn;
    // Supersonic muzzle blast transient (0-18ms)
    const atk = t < 0.0012 ? t / 0.0012 : 1.0;
    crackRaw[i] = wn * atk * Math.exp(-t / 0.011);

    // Delayed 28ms crisp slide-action mechanical recoil snap (zero casing floor bounce)
    if (t >= 0.026 && t <= 0.075) {
      const dtSlide = t - 0.028;
      if (dtSlide >= 0) {
        slideRaw[i] = wn * Math.exp(-dtSlide / 0.0075);
      }
    }

    // Damped concrete combustion tail
    tailNoiseRaw[i] = wn * Math.exp(-Math.max(0, t - 0.004) / 0.068);
  }

  const crackMid = applyBandpass(crackRaw, sr, 2400, 0.85);
  const crackAir = applyBandpass(crackRaw, sr, 5200, 1.1);
  const slideSnapA = applyBandpass(slideRaw, sr, 2850, 2.8);
  const slideSnapB = applyBandpass(slideRaw, sr, 4350, 3.2);
  const combustionTail = applyOnePoleLowpass(tailNoiseRaw, sr, 2900, 340);

  const dry = new Float32Array(n);
  let phaseBody = 0;
  let phaseSub = 0;
  let phaseSpring = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    // Tight mid-body propellant thump (235 Hz -> 120 Hz -> 56 Hz exponential drop)
    const bodyFreq = 54 + 186 * Math.exp(-t / 0.019);
    phaseBody += (2 * Math.PI * bodyFreq) / sr;
    const bodyEnv = Math.exp(-t / 0.036) * (t < 0.001 ? t / 0.001 : 1);
    const bodySig =
      (Math.sin(phaseBody) * 0.78 + Math.sin(phaseBody * 2.02) * 0.22) *
      bodyEnv;

    const subFreq = 42 + 88 * Math.exp(-t / 0.024);
    phaseSub += (2 * Math.PI * subFreq) / sr;
    const subSig = Math.sin(phaseSub) * Math.exp(-t / 0.044) * 0.55;

    // Short damped recoil-spring click at ~28ms
    let springSig = 0;
    if (t >= 0.028) {
      const ts = t - 0.028;
      phaseSpring += (2 * Math.PI * (3120 - 540 * Math.min(1, ts / 0.02))) / sr;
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
    sr,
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

/**
 * 2. `sfx_revolver_38_fire.wav` (0.45s = 19845 samples @ 44.1 kHz):
 *    Heavy .38 Special report: deep barrel-cylinder gap punch (85-160Hz),
 *    damped cylinder-frame ring resonance (~650Hz + 1420Hz), ZERO brass eject,
 *    and fuller concrete echo tail (0.45s).
 */
function renderRevolver38Samples(): Float32Array {
  const sr = SIDEARM_SAMPLE_RATE;
  const n = SIDEARM_WAV_SPECS.SFX_REVOLVER_38_FIRE.sampleCount;
  const rng = createRng(38384502);

  const blastRaw = new Float32Array(n);
  const gapRaw = new Float32Array(n);
  const tailRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    const atk = t < 0.0016 ? t / 0.0016 : 1.0;
    blastRaw[i] = wn * atk * Math.exp(-t / 0.017);
    gapRaw[i] = wn * atk * Math.exp(-t / 0.0065);
    tailRaw[i] = wn * Math.exp(-Math.max(0, t - 0.006) / 0.098);
  }

  const blastLowMid = applyOnePoleLowpass(blastRaw, sr, 2300, 620);
  const gapSnap = applyBandpass(gapRaw, sr, 1750, 1.3);
  const frameModalExc = applyBandpass(gapRaw, sr, 950, 0.8);
  const concreteTail = applyOnePoleLowpass(tailRaw, sr, 1950, 270);

  const dry = new Float32Array(n);
  let phBody = 0;
  let phSub = 0;
  let phFrameA = 0;
  let phFrameB = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    // Heavy barrel-cylinder gap thump (160 Hz -> 85 Hz -> 38 Hz)
    const fBody = 36 + 124 * Math.exp(-t / 0.032);
    phBody += (2 * Math.PI * fBody) / sr;
    const bodyEnv = Math.exp(-t / 0.068) * (t < 0.0014 ? t / 0.0014 : 1);
    const bodySig =
      (Math.sin(phBody) * 0.82 + Math.sin(phBody * 1.98) * 0.18) * bodyEnv;

    const fSub = 30 + 68 * Math.exp(-t / 0.045);
    phSub += (2 * Math.PI * fSub) / sr;
    const subSig = Math.sin(phSub) * Math.exp(-t / 0.082) * 0.65;

    // Metallic cylinder-frame ring resonance (~650 Hz + ~1420 Hz damped modal excitation)
    let frameRing = 0;
    if (t >= 0.006) {
      const tr = t - 0.006;
      phFrameA += (2 * Math.PI * 650) / sr;
      phFrameB += (2 * Math.PI * 1420) / sr;
      const modalEnvA = Math.exp(-tr / 0.095) * (1 - Math.exp(-tr / 0.004));
      const modalEnvB = Math.exp(-tr / 0.062) * (1 - Math.exp(-tr / 0.003));
      const excMod = 0.65 + 0.35 * frameModalExc[i];
      frameRing =
        (Math.sin(phFrameA) * 0.15 * modalEnvA +
          Math.sin(phFrameB) * 0.095 * modalEnvB) *
        excMod;
    }

    const blast = softClip(
      blastLowMid[i] * 1.45 + gapSnap[i] * 1.25,
      1.35,
    );
    dry[i] =
      blast * 0.82 +
      bodySig * 0.98 +
      subSig +
      concreteTail[i] * 0.68 +
      frameRing;
  }

  const withRoom = applyConcreteRoomTail(
    dry,
    sr,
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

/**
 * 3. `sfx_sidearm_dryfire.wav` (0.14s = 6174 samples @ 44.1 kHz):
 *    Crisp metallic firing-pin hammer snap + dry empty-chamber spring click.
 */
function renderSidearmDryfireSamples(): Float32Array {
  const sr = SIDEARM_SAMPLE_RATE;
  const n = SIDEARM_WAV_SPECS.SFX_SIDEARM_DRYFIRE.sampleCount;
  const rng = createRng(141403);

  const searRaw = new Float32Array(n);
  const hammerRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    // Stage 1: crisp sear release at 0ms
    searRaw[i] = wn * Math.exp(-t / 0.0035);
    // Stage 2: hammer strike on empty chamber at 18ms
    if (t >= 0.018) {
      const th = t - 0.018;
      hammerRaw[i] = wn * Math.exp(-th / 0.006);
    }
  }

  const searClick = applyBandpass(searRaw, sr, 2350, 2.6);
  const hammerClickHi = applyBandpass(hammerRaw, sr, 3450, 3.0);
  const hammerClickMid = applyBandpass(hammerRaw, sr, 1520, 2.4);

  const dry = new Float32Array(n);
  let phFrame = 0;
  let phPin = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let hammerModal = 0;
    if (t >= 0.018) {
      const th = t - 0.018;
      phFrame += (2 * Math.PI * (420 - 140 * Math.min(1, th / 0.015))) / sr;
      phPin += (2 * Math.PI * 2240) / sr;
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
    sr,
    [
      {ms: 14, gain: 0.14},
      {ms: 31, gain: 0.075},
    ],
    2600,
  );
  return normalizeAndFadeTail(withRoom, 0.88, 600);
}

/**
 * 4. `sfx_sidearm_reload.wav` (0.38s = 16758 samples @ 44.1 kHz):
 *    Tactile two-stage metallic magazine insertion / cylinder-lock snap &
 *    slide release click on `[R]` reload.
 */
function renderSidearmReloadSamples(): Float32Array {
  const sr = SIDEARM_SAMPLE_RATE;
  const n = SIDEARM_WAV_SPECS.SFX_SIDEARM_RELOAD.sampleCount;
  const rng = createRng(383804);

  const insertSlideRaw = new Float32Array(n);
  const magLockRaw = new Float32Array(n);
  const slideReleaseRaw = new Float32Array(n);
  const chamberLockRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const wn = rng() * 2 - 1;
    // Stage 1a: Magazine well insertion glide (0-65ms)
    if (t < 0.07) {
      insertSlideRaw[i] = wn * Math.sin((t / 0.07) * Math.PI) * 0.7;
    }
    // Stage 1b: Magazine catch / cylinder lock snap (68ms)
    if (t >= 0.068) {
      magLockRaw[i] = wn * Math.exp(-(t - 0.068) / 0.0055);
    }
    // Stage 2a: Slide stop / cylinder swing release (205ms)
    if (t >= 0.205) {
      slideReleaseRaw[i] = wn * Math.exp(-(t - 0.205) / 0.006);
    }
    // Stage 2b: Slide forward lockup clack (248ms)
    if (t >= 0.248) {
      chamberLockRaw[i] = wn * Math.exp(-(t - 0.248) / 0.008);
    }
  }

  const insertSlide = applyBandpass(insertSlideRaw, sr, 1180, 1.6);
  const magLockHi = applyBandpass(magLockRaw, sr, 2650, 2.8);
  const slideRel = applyBandpass(slideReleaseRaw, sr, 3150, 3.0);
  const chamberHi = applyBandpass(chamberLockRaw, sr, 2150, 2.2);
  const chamberCrisp = applyBandpass(chamberLockRaw, sr, 4100, 2.8);

  const dry = new Float32Array(n);
  let phMagThud = 0;
  let phLockRing = 0;
  let phSlideBody = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let stage1Body = 0;
    if (t >= 0.068) {
      const tm = t - 0.068;
      phMagThud += (2 * Math.PI * (220 - 110 * Math.min(1, tm / 0.022))) / sr;
      phLockRing += (2 * Math.PI * 1480) / sr;
      stage1Body =
        Math.sin(phMagThud) * Math.exp(-tm / 0.016) * 0.55 +
        Math.sin(phLockRing) * Math.exp(-tm / 0.018) * 0.16;
    }

    let stage2Body = 0;
    if (t >= 0.248) {
      const ts = t - 0.248;
      phSlideBody += (2 * Math.PI * (340 - 180 * Math.min(1, ts / 0.02))) / sr;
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
    sr,
    [
      {ms: 16, gain: 0.16},
      {ms: 34, gain: 0.09},
    ],
    2400,
  );
  return normalizeAndFadeTail(withRoom, 0.9, 950);
}

export function renderSidearmPcmSamples(id: SidearmWavId): Float32Array {
  switch (id) {
    case 'SFX_PISTOL_9MM_FIRE':
      return renderPistol9mmSamples();
    case 'SFX_REVOLVER_38_FIRE':
      return renderRevolver38Samples();
    case 'SFX_SIDEARM_DRYFIRE':
      return renderSidearmDryfireSamples();
    case 'SFX_SIDEARM_RELOAD':
      return renderSidearmReloadSamples();
  }
}

/**
 * Encodes a mono `Float32Array` (`[-1, 1]`) into a standard 44-byte RIFF/WAVE
 * 16-bit PCM `.wav` `ArrayBuffer`.
 */
export function encodeMonoPcm16Wav(
  samples: Float32Array,
  sampleRate = SIDEARM_SAMPLE_RATE,
): ArrayBuffer {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM subchunk size
  view.setUint16(20, 1, true); // AudioFormat = 1 (PCM)
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeAscii(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    const int16 = s < 0 ? Math.round(s * 32768) : Math.round(s * 32767);
    view.setInt16(offset, int16, true);
    offset += 2;
  }

  return buffer;
}

export function buildSidearmWavArrayBuffer(id: SidearmWavId): ArrayBuffer {
  const samples = renderSidearmPcmSamples(id);
  return encodeMonoPcm16Wav(samples, SIDEARM_SAMPLE_RATE);
}
