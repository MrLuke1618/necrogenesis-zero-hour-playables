import {getConfig} from '../constants';
import {gameAudio} from '../utils/helper';
import {MusicSoundKey, audioBank} from './audioBank';
import {FloorId} from './types';

export type MusicState =
  | 'MAIN_THEME'
  | 'ZONE_1F'
  | 'ZONE_B1'
  | 'ZONE_B2'
  | 'SAFE_ROOM'
  | 'CHASE_WARDEN'
  | 'SIEGE_CORE'
  | 'BOSS_APEX'
  | 'SILENCE_CUTSCENE';

export interface MusicTelemetry {
  isPlaying: boolean;
  isMenuTheme?: boolean;
  isDying?: boolean;
  isMuted: boolean;
  baseVolume: number;
  floor: FloorId;
  isSafeRoom: boolean;
  inCutscene: boolean;
  isVoiceSpeaking: boolean;
  wardenPursuitActive: boolean;
  inActiveCombat: boolean;
  isSiegeCore: boolean;
  isBossApex: boolean;
  isBossGoliath: boolean;
  hpRatio: number;
  remainingSeconds: number;
}

type ActiveMusicTrackState = Exclude<MusicState, 'SILENCE_CUTSCENE'>;

const ACTIVE_STATES: ActiveMusicTrackState[] = [
  'MAIN_THEME',
  'ZONE_1F',
  'ZONE_B1',
  'ZONE_B2',
  'SAFE_ROOM',
  'CHASE_WARDEN',
  'SIEGE_CORE',
  'BOSS_APEX',
];

const SAFE_ROOM_CHORDS: {pad: number[]; arp: number[]}[] = [
  // Am9
  {
    pad: [110.0, 164.81, 261.63, 493.88],
    arp: [220.0, 329.63, 440.0, 493.88, 523.25, 659.25, 987.77, 659.25],
  },
  // Fmaj7
  {
    pad: [87.31, 130.81, 220.0, 329.63],
    arp: [174.61, 261.63, 349.23, 392.0, 440.0, 523.25, 659.25, 523.25],
  },
  // Dm9
  {
    pad: [73.42, 110.0, 174.61, 329.63],
    arp: [146.83, 220.0, 293.66, 329.63, 349.23, 440.0, 659.25, 440.0],
  },
  // E7sus4 -> E7
  {
    pad: [82.41, 123.47, 220.0, 293.66],
    arp: [164.81, 246.94, 329.63, 440.0, 493.88, 587.33, 415.3, 659.25],
  },
];

const APEX_ARPS: number[][] = [
  // Dm
  [146.83, 174.61, 220.0, 293.66, 349.23, 329.63, 293.66, 220.0],
  // Bb
  [116.54, 146.83, 174.61, 233.08, 293.66, 233.08, 174.61, 146.83],
  // Gm
  [98.0, 116.54, 146.83, 196.0, 233.08, 196.0, 146.83, 116.54],
  // A7
  [110.0, 138.59, 164.81, 220.0, 277.18, 329.63, 277.18, 220.0],
];

const APEX_MELODY: number[] = [587.33, 698.46, 659.25, 880.0];

/**
 * MAIN_THEME (`72 BPM`, `D Dorian / D Harmonic Minor` — 16-bar loop, 256 sixteenth-notes):
 * - Bars 1-4 (steps 0..63): Intro ("Buried Secrets") — D1+A1 sub-drone, cryo-wind & echoing sonar/celesta pings (A4 -> Bb4 -> E4)
 * - Bars 5-12 (steps 64..191): Main Motif ("Survival Horror Heart") — sparse electric-piano / music-box through 380ms stereo tape delay over cello swells (Dm9 -> Bbmaj7 -> Gm7 -> A7sus4 -> A7)
 * - Bars 13-16 (steps 192..255): Tension Bridge ("Zero Hour Clockwork") — muted 16th-note clockwork pulse beneath rising Dm(add9) / A7b9 string suspension
 */
const MAIN_THEME_STEP_SEC = 60 / 72 / 4; // ~0.20833s per 16th-note at 72 BPM

const MAIN_THEME_INTRO_PINGS: Record<number, {freq: number; gain: number}> = {
  0: {freq: 440.0, gain: 0.11}, // Bar 1 beat 1: A4
  24: {freq: 466.16, gain: 0.105}, // Bar 2 beat 3: Bb4
  36: {freq: 329.63, gain: 0.11}, // Bar 3 beat 2: E4
  56: {freq: 587.33, gain: 0.085}, // Bar 4 beat 4: D5 shimmer into motif
};

const MAIN_THEME_SWELLS: Record<
  number,
  {notes: number[]; dur: number; cutoffPeak: number; peakGain: number}
> = {
  // Bars 5-12: Dm9 -> Bbmaj7 -> Gm7 -> A7sus4 -> A7
  64: {
    notes: [73.42, 110.0, 174.61, 329.63], // Dm9 (Bars 5-6)
    dur: 6.4,
    cutoffPeak: 920,
    peakGain: 0.055,
  },
  96: {
    notes: [58.27, 87.31, 146.83, 220.0], // Bbmaj7 (Bars 7-8)
    dur: 6.4,
    cutoffPeak: 980,
    peakGain: 0.055,
  },
  128: {
    notes: [98.0, 146.83, 233.08, 349.23], // Gm7 (Bars 9-10)
    dur: 6.4,
    cutoffPeak: 1080,
    peakGain: 0.058,
  },
  160: {
    notes: [55.0, 82.41, 146.83, 196.0], // A7sus4 (Bar 11)
    dur: 3.25,
    cutoffPeak: 1120,
    peakGain: 0.054,
  },
  176: {
    notes: [55.0, 82.41, 138.59, 196.0], // A7 (Bar 12: Harmonic Minor C#)
    dur: 3.3,
    cutoffPeak: 1240,
    peakGain: 0.06,
  },
  // Bars 13-16: Tension Bridge (Dm(add9) -> A7b9)
  192: {
    notes: [73.42, 110.0, 174.61, 329.63], // Dm(add9) (Bars 13-14)
    dur: 6.4,
    cutoffPeak: 1320,
    peakGain: 0.062,
  },
  224: {
    notes: [55.0, 138.59, 196.0, 233.08], // A7b9 (Bars 15-16 rising suspension)
    dur: 6.5,
    cutoffPeak: 1620,
    peakGain: 0.068,
  },
};

const MAIN_THEME_MOTIF: Record<
  number,
  {freq: number; gain: number; dur: number; musicBox?: boolean}
> = {
  // Bar 5 (Dm9): D4 -> F4 -> A4
  64: {freq: 293.66, gain: 0.115, dur: 1.45},
  70: {freq: 349.23, gain: 0.105, dur: 1.25},
  74: {freq: 440.0, gain: 0.115, dur: 1.45, musicBox: true},
  // Bar 6 (Dm9): Bb4 -> A4 -> G4
  80: {freq: 466.16, gain: 0.12, dur: 1.4, musicBox: true},
  86: {freq: 440.0, gain: 0.105, dur: 1.2},
  90: {freq: 392.0, gain: 0.105, dur: 1.35},
  // Bar 7 (Bbmaj7): E4 -> F4 -> D4
  96: {freq: 329.63, gain: 0.11, dur: 1.35},
  102: {freq: 349.23, gain: 0.105, dur: 1.25},
  106: {freq: 293.66, gain: 0.115, dur: 1.6},
  // Bar 8 (Bbmaj7): A4 -> F4 -> E4
  112: {freq: 440.0, gain: 0.11, dur: 1.5, musicBox: true},
  120: {freq: 349.23, gain: 0.095, dur: 1.2},
  124: {freq: 329.63, gain: 0.09, dur: 1.15},
  // Bar 9 (Gm7): G4 -> Bb4 -> D5
  128: {freq: 392.0, gain: 0.11, dur: 1.35},
  134: {freq: 466.16, gain: 0.11, dur: 1.25},
  138: {freq: 587.33, gain: 0.12, dur: 1.6, musicBox: true},
  // Bar 10 (Gm7): C5 -> Bb4 -> A4
  144: {freq: 523.25, gain: 0.115, dur: 1.4, musicBox: true},
  150: {freq: 466.16, gain: 0.105, dur: 1.2},
  154: {freq: 440.0, gain: 0.105, dur: 1.45},
  // Bar 11 (A7sus4): G4 -> E4 -> D4
  160: {freq: 392.0, gain: 0.11, dur: 1.35},
  166: {freq: 329.63, gain: 0.105, dur: 1.25},
  170: {freq: 293.66, gain: 0.11, dur: 1.45},
  // Bar 12 (A7): E4 -> C#4 -> E4
  176: {freq: 329.63, gain: 0.11, dur: 1.35},
  182: {freq: 277.18, gain: 0.105, dur: 1.3}, // Harmonic Minor C#4
  188: {freq: 329.63, gain: 0.095, dur: 1.25},
  // Bars 13-16 (Tension Bridge echoes)
  192: {freq: 349.23, gain: 0.095, dur: 1.5, musicBox: true}, // F4
  204: {freq: 329.63, gain: 0.09, dur: 1.4}, // E4
  224: {freq: 466.16, gain: 0.1, dur: 1.5, musicBox: true}, // Bb4 over A7b9
  236: {freq: 440.0, gain: 0.095, dur: 1.5, musicBox: true}, // A4
  248: {freq: 554.37, gain: 0.085, dur: 1.6, musicBox: true}, // C#5 tension resolve
};

interface ChannelRuntime {
  busGain: GainNode;
  synthGain: GainNode;
  bufferedGain: GainNode;
  bufferedTrimGain: GainNode | null;
  bufferedSource: AudioBufferSourceNode | null;
  bufferedPlaying: boolean;
  synthFadeOutCleanupAt: number | null;
  targetGain: number;
  fadeOutCleanupAt: number | null;
  dronesActive: boolean;
  stopDrones: (() => void) | null;
}

function rampParam(
  param: AudioParam,
  target: number,
  durSec: number,
  now: number,
): void {
  const safeTarget = Number.isFinite(target) ? target : 0;
  const current = Number.isFinite(param.value) ? param.value : safeTarget;
  param.cancelScheduledValues(now);
  param.setValueAtTime(current, now);
  param.linearRampToValueAtTime(safeTarget, now + Math.max(0.02, durSec));
}

class MusicDirectorService {
  private ctx: AudioContext | null = null;
  private pauseGain: GainNode | null = null;
  private masterDuckGain: GainNode | null = null;
  private bgmFilter: BiquadFilterNode | null = null;
  private bgmGain: GainNode | null = null;
  private overlayGain: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private tapeDelaySend: GainNode | null = null;
  private intensityBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private pinkBuffer: AudioBuffer | null = null;

  private channels: Partial<Record<ActiveMusicTrackState, ChannelRuntime>> = {};
  private intensityDronesActive = false;
  private stopIntensityDrones: (() => void) | null = null;
  private intensityFadeCleanupAt: number | null = null;
  private intensityTarget = 0;

  private currentState: MusicState = 'SILENCE_CUTSCENE';
  private forcedState: MusicState | null = null;
  private forcedHeartbeat = false;
  private isPaused = false;
  private bgmMixerScale = 1.0;
  private wasPlaying = false;
  private wasDucked = false;
  private wasDyingFade = false;
  private voiceActiveFlag = false;
  private wasDangerFilter = false;

  // Hysteresis timers
  private wardenCooldownTimer = 0;
  private combatHoldTimer = 0;

  // Step/sequencer timers (in seconds, driven cleanly by deltaTime)
  private mainThemeStep = 0;
  private mainThemeAccum = 0;

  private safeRoomStep = 0;
  private safeRoomAccum = 0;

  private chaseStep = 0;
  private chaseAccum = 0;

  private siegeStep = 0;
  private siegeAccum = 0;

  private apexStep = 0;
  private apexAccum = 0;

  private ping1FAccum = 2.0;
  private nextPing1FInterval = 6.5;

  private dripB1Accum = 1.4;
  private nextDripB1Interval = 3.2;
  private boilerB1Accum = 0;

  private chimeB2Accum = 1.2;
  private nextChimeB2Interval = 2.6;

  private intensityPulseAccum = 0;

  private heartbeatAccum = 0.5;
  private lastTickSecond = -1;
  private tickToggle = false;

  private ensureGraph(): boolean {
    const bus = gameAudio.getMusicBus();
    if (!bus) return false;
    const {ctx, out, now} = bus;

    if (this.ctx === ctx && this.masterDuckGain && this.bgmGain) {
      return true;
    }

    this.ctx = ctx;

    // 0. Master pause gate (suspends BGM output cleanly without disturbing ducking/dying state)
    this.pauseGain = ctx.createGain();
    this.pauseGain.gain.setValueAtTime(this.isPaused ? 0.0001 : 1.0, now);
    this.pauseGain.connect(out);

    // 1. Ducking gain (handles smooth 0.45x voice ducking)
    this.masterDuckGain = ctx.createGain();
    this.masterDuckGain.gain.setValueAtTime(1.0, now);
    this.masterDuckGain.connect(this.pauseGain);

    // 2. Danger tunnel-vision lowpass filter for BGM bed
    this.bgmFilter = ctx.createBiquadFilter();
    this.bgmFilter.type = 'lowpass';
    this.bgmFilter.frequency.setValueAtTime(18000, now);
    this.bgmFilter.Q.setValueAtTime(0.7, now);
    this.bgmFilter.connect(this.masterDuckGain);

    this.bgmGain = ctx.createGain();
    this.bgmGain.gain.setValueAtTime(1.0, now);
    this.bgmGain.connect(this.bgmFilter);

    // 3. Overlay bus (DANGER heartbeat & Final-Minute clock tick bypass Danger LP filter)
    this.overlayGain = ctx.createGain();
    this.overlayGain.gain.setValueAtTime(1.0, now);
    this.overlayGain.connect(this.masterDuckGain);

    // 4. Shared stereo feedback delay / reverb loop
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.setValueAtTime(0.45, now);

    const delayL = ctx.createDelay(1.2);
    delayL.delayTime.setValueAtTime(0.37, now);
    const delayR = ctx.createDelay(1.2);
    delayR.delayTime.setValueAtTime(0.53, now);

    const revLp = ctx.createBiquadFilter();
    revLp.type = 'lowpass';
    revLp.frequency.setValueAtTime(2400, now);

    const fbGain = ctx.createGain();
    fbGain.gain.setValueAtTime(0.42, now);

    const wetGain = ctx.createGain();
    wetGain.gain.setValueAtTime(0.48, now);

    this.reverbSend.connect(delayL);
    this.reverbSend.connect(delayR);
    delayL.connect(revLp);
    delayR.connect(revLp);
    revLp.connect(fbGain);
    fbGain.connect(delayL);
    revLp.connect(wetGain);
    wetGain.connect(this.bgmGain);

    // 4b. Dedicated Warm 380ms Stereo Tape-Delay Bus for MAIN_THEME
    this.tapeDelaySend = ctx.createGain();
    this.tapeDelaySend.gain.setValueAtTime(0.56, now);

    const tapeDelayL = ctx.createDelay(1.0);
    tapeDelayL.delayTime.setValueAtTime(0.38, now); // 380ms warm tape echo
    const tapeDelayR = ctx.createDelay(1.0);
    tapeDelayR.delayTime.setValueAtTime(0.398, now); // subtle stereo Haas width

    const tapeSatLp = ctx.createBiquadFilter();
    tapeSatLp.type = 'lowpass';
    tapeSatLp.frequency.setValueAtTime(1850, now);

    const tapeFb = ctx.createGain();
    tapeFb.gain.setValueAtTime(0.38, now);

    const tapeWetL = ctx.createGain();
    tapeWetL.gain.setValueAtTime(0.5, now);
    const tapeWetR = ctx.createGain();
    tapeWetR.gain.setValueAtTime(0.5, now);

    this.tapeDelaySend.connect(tapeDelayL);
    this.tapeDelaySend.connect(tapeDelayR);
    tapeDelayL.connect(tapeSatLp);
    tapeDelayR.connect(tapeSatLp);
    tapeSatLp.connect(tapeFb);
    tapeFb.connect(tapeDelayL);
    tapeFb.connect(tapeDelayR);

    if (typeof ctx.createStereoPanner === 'function') {
      const panL = ctx.createStereoPanner();
      panL.pan.setValueAtTime(-0.55, now);
      const panR = ctx.createStereoPanner();
      panR.pan.setValueAtTime(0.55, now);
      tapeDelayL.connect(tapeWetL);
      tapeDelayR.connect(tapeWetR);
      tapeWetL.connect(panL);
      tapeWetR.connect(panR);
      panL.connect(this.bgmGain);
      panR.connect(this.bgmGain);
    } else {
      tapeDelayL.connect(tapeWetL);
      tapeDelayR.connect(tapeWetR);
      tapeWetL.connect(this.bgmGain);
      tapeWetR.connect(this.bgmGain);
    }

    // 5. Dynamic intensity layer bus
    this.intensityBus = ctx.createGain();
    this.intensityBus.gain.setValueAtTime(0, now);
    this.intensityBus.connect(this.bgmGain);

    // 6. Per-state crossfade buses (each with synth + buffered sub-buses for seamless MP3 takeover)
    for (const st of ACTIVE_STATES) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, now);
      g.connect(this.bgmGain);

      const synthGain = ctx.createGain();
      synthGain.gain.setValueAtTime(1, now);
      synthGain.connect(g);

      const bufferedGain = ctx.createGain();
      bufferedGain.gain.setValueAtTime(0, now);
      bufferedGain.connect(g);

      this.channels[st] = {
        busGain: g,
        synthGain,
        bufferedGain,
        bufferedTrimGain: null,
        bufferedSource: null,
        bufferedPlaying: false,
        synthFadeOutCleanupAt: null,
        targetGain: 0,
        fadeOutCleanupAt: null,
        dronesActive: false,
        stopDrones: null,
      };
    }

    // Kick off non-blocking preload/decode of MAIN_THEME, SAFE_ROOM & sidearm WAV buffers into AudioBank
    void audioBank.preloadAll(ctx);

    // 7. Pre-build shared white & pink noise buffers
    const len = Math.max(1, Math.floor(ctx.sampleRate * 1.5));
    const wn = ctx.createBuffer(1, len, ctx.sampleRate);
    const wData = wn.getChannelData(0);
    for (let i = 0; i < len; i++) {
      wData[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = wn;

    const pn = ctx.createBuffer(1, len, ctx.sampleRate);
    const pData = pn.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      pData[i] = Math.max(
        -1,
        Math.min(1, (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11),
      );
      b6 = w * 0.115926;
    }
    this.pinkBuffer = pn;

    return true;
  }

  public setMixerVolume(scale: number): void {
    this.bgmMixerScale = Math.max(0, Math.min(1, scale));
    gameAudio.setBgmMixerScale(this.bgmMixerScale);
  }

  public getMixerVolume(): number {
    return this.bgmMixerScale;
  }

  public setPaused(paused: boolean): void {
    if (this.isPaused === paused) return;
    this.isPaused = paused;
    audioBank.setPaused(paused);
    if (!this.ctx || !this.pauseGain) return;
    const now = this.ctx.currentTime;
    rampParam(this.pauseGain.gain, paused ? 0.0001 : 1.0, 0.04, now);
  }

  public getPaused(): boolean {
    return this.isPaused;
  }

  public update(dtRaw: number, telemetry: MusicTelemetry): void {
    if (this.isPaused) return;
    const dt = Math.min(0.1, Math.max(0.001, dtRaw));

    gameAudio.setBgmMuted(telemetry.isMuted);
    gameAudio.setBgmVolume(telemetry.baseVolume);

    if (!telemetry.isPlaying && !telemetry.isDying) {
      if (this.wasPlaying || this.wasDyingFade) {
        this.wasPlaying = false;
        this.wasDyingFade = false;
        this.transitionToState('SILENCE_CUTSCENE', 1.2);
        this.setIntensityLayer(false, 0.8);
      }
      this.cleanupExpiredDrones();
      return;
    }

    if (telemetry.isMenuTheme && !gameAudio.isAudioUnlocked()) {
      return;
    }

    if (!this.ensureGraph() || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.wasPlaying = true;

    // 0. 2.8s Defeat-1 Low-Pass Fadeout (sweeps filter down to 220 Hz and fades master gain cleanly)
    if (telemetry.isDying) {
      if (!this.wasDyingFade) {
        this.wasDyingFade = true;
        if (this.bgmFilter) {
          rampParam(this.bgmFilter.frequency, 220, 2.2, now);
        }
        if (this.masterDuckGain) {
          rampParam(this.masterDuckGain.gain, 0.02, 2.5, now);
        }
      }
      this.cleanupExpiredDrones();
      return;
    } else if (this.wasDyingFade) {
      this.wasDyingFade = false;
      this.wasDucked = false;
      this.wasDangerFilter = false;
      if (this.bgmFilter) {
        rampParam(this.bgmFilter.frequency, 18000, 0.45, now);
      }
      if (this.masterDuckGain) {
        rampParam(this.masterDuckGain.gain, 1.0, 0.45, now);
      }
    }

    // 1. Voice & Cutscene BGM Ducking (~ -6 dB = 0.45x gain)
    const duckMult = getConfig('voiceDuckMultiplier') ?? 0.45;
    const shouldDuck =
      telemetry.isVoiceSpeaking || telemetry.inCutscene || this.voiceActiveFlag;
    if (shouldDuck !== this.wasDucked && this.masterDuckGain) {
      this.wasDucked = shouldDuck;
      rampParam(
        this.masterDuckGain.gain,
        shouldDuck ? duckMult : 1.0,
        shouldDuck ? 0.2 : 0.4,
        now,
      );
    }

    // 2. Danger Low-Pass Filter Ducking (HP <= 25%)
    const isDanger =
      this.forcedHeartbeat ||
      (!telemetry.isSafeRoom &&
        !telemetry.isMenuTheme &&
        telemetry.hpRatio > 0 &&
        telemetry.hpRatio <= 0.25);
    if (isDanger !== this.wasDangerFilter && this.bgmFilter) {
      this.wasDangerFilter = isDanger;
      rampParam(
        this.bgmFilter.frequency,
        isDanger ? 520 : 18000,
        isDanger ? 0.65 : 1.1,
        now,
      );
    }

    // 3. Hysteresis Timers: 6s Warden Pursuit Cooldown & 4s Combat Intensity Tail
    if (telemetry.isSafeRoom || telemetry.inCutscene || telemetry.isMenuTheme) {
      this.wardenCooldownTimer = 0;
      this.combatHoldTimer = 0;
    } else {
      if (telemetry.wardenPursuitActive) {
        this.wardenCooldownTimer = 6.0;
      } else if (this.wardenCooldownTimer > 0) {
        this.wardenCooldownTimer = Math.max(0, this.wardenCooldownTimer - dt);
      }

      if (telemetry.inActiveCombat) {
        this.combatHoldTimer = 4.0;
      } else if (this.combatHoldTimer > 0) {
        this.combatHoldTimer = Math.max(0, this.combatHoldTimer - dt);
      }
    }

    // 4. Resolve Target MusicState
    let nextState: MusicState;
    if (this.forcedState !== null) {
      nextState = this.forcedState;
    } else if (telemetry.isMenuTheme) {
      nextState = 'MAIN_THEME';
    } else if (telemetry.isSafeRoom) {
      nextState = 'SAFE_ROOM';
    } else if (telemetry.isBossApex) {
      nextState = 'BOSS_APEX';
    } else if (telemetry.isSiegeCore) {
      nextState = 'SIEGE_CORE';
    } else if (
      telemetry.wardenPursuitActive ||
      this.wardenCooldownTimer > 0 ||
      telemetry.isBossGoliath
    ) {
      nextState = 'CHASE_WARDEN';
    } else if (telemetry.floor === '1F') {
      nextState = 'ZONE_1F';
    } else if (telemetry.floor === 'B1') {
      nextState = 'ZONE_B1';
    } else {
      nextState = 'ZONE_B2';
    }

    if (nextState !== this.currentState) {
      const fadeSec =
        this.currentState === 'MAIN_THEME' && nextState !== 'MAIN_THEME'
          ? 2.0 // Seamless 2.0s linear crossfade from MAIN_THEME into opening gameplay
          : nextState === 'MAIN_THEME'
            ? 1.2
            : nextState === 'SAFE_ROOM' || this.currentState === 'SAFE_ROOM'
              ? 1.5
              : nextState === 'CHASE_WARDEN' ||
                  nextState === 'SIEGE_CORE' ||
                  nextState === 'BOSS_APEX'
                ? 1.2
                : 1.8;
      this.transitionToState(nextState, fadeSec);
    }

    // 4b. Seamless upgrade from Web Audio synth to decoded MAIN_THEME / SAFE_ROOM MP3 buffer once ready
    if (nextState === 'MAIN_THEME' || nextState === 'SAFE_ROOM') {
      this.tryActivateBufferedTheme(nextState, 1.5);
    }

    // 5. Dynamic Intensity Layer inside ZONE_1F, ZONE_B1, ZONE_B2
    const isZoneState =
      nextState === 'ZONE_1F' ||
      nextState === 'ZONE_B1' ||
      nextState === 'ZONE_B2';
    const wantIntensity = isZoneState && this.combatHoldTimer > 0;
    this.setIntensityLayer(wantIntensity, wantIntensity ? 0.9 : 1.8);

    // 6. Tick active music generators & overlays
    if (!telemetry.isMuted && !gameAudio.isBgmMuted()) {
      this.tickActiveGenerators(dt, nextState, wantIntensity);
      this.tickOverlays(
        dt,
        isDanger,
        telemetry.hpRatio,
        telemetry.remainingSeconds,
      );
    }

    this.cleanupExpiredDrones();
  }

  public setSandboxOverrides(
    forcedState: MusicState | null,
    forcedHeartbeat = false,
  ): void {
    this.forcedState = forcedState;
    this.forcedHeartbeat = forcedHeartbeat;
    if (forcedState !== null) {
      this.wardenCooldownTimer = 0;
      this.combatHoldTimer = 0;
      this.ensureGraph();
      this.transitionToState(forcedState, 0.35);
    }
  }

  public getCurrentState(): MusicState {
    return this.currentState;
  }

  public setVoiceActive(active: boolean): void {
    this.voiceActiveFlag = active;
    if (!this.ctx || !this.masterDuckGain) return;
    const duckMult = getConfig('voiceDuckMultiplier') ?? 0.45;
    if (active !== this.wasDucked) {
      this.wasDucked = active;
      rampParam(
        this.masterDuckGain.gain,
        active ? duckMult : 1.0,
        active ? 0.2 : 0.4,
        this.ctx.currentTime,
      );
    }
  }

  private getBufferedKeyForState(
    st: ActiveMusicTrackState,
  ): MusicSoundKey | null {
    if (st === 'MAIN_THEME') return 'main_theme_bgm';
    if (st === 'SAFE_ROOM') return 'safe_room_theme_bgm';
    return null;
  }

  private tryActivateBufferedTheme(
    st: 'MAIN_THEME' | 'SAFE_ROOM',
    crossfadeSec: number,
  ): boolean {
    if (!this.ctx) return false;
    const ch = this.channels[st];
    const key = this.getBufferedKeyForState(st);
    if (!ch || !key || ch.bufferedPlaying) return Boolean(ch?.bufferedPlaying);

    const entry = audioBank.getMusicEntry(key);
    if (!entry) return false;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = entry.buffer;
    source.loop = true;
    source.loopStart = entry.loopBounds.loopStart;
    source.loopEnd = entry.loopBounds.loopEnd;

    // Balanced RMS gain trim matching the procedural synth tracks cleanly
    const trimGain = ctx.createGain();
    trimGain.gain.setValueAtTime(st === 'MAIN_THEME' ? 0.72 : 0.7, now);

    source.connect(trimGain);
    trimGain.connect(ch.bufferedGain);

    source.start(now, entry.loopBounds.loopStart);
    ch.bufferedSource = source;
    ch.bufferedTrimGain = trimGain;
    ch.bufferedPlaying = true;
    audioBank.registerActiveLoop(`music_${st}`, source, ch.bufferedGain, 1.0);

    if (crossfadeSec <= 0.05) {
      ch.synthGain.gain.cancelScheduledValues(now);
      ch.synthGain.gain.setValueAtTime(0.0001, now);
      ch.bufferedGain.gain.cancelScheduledValues(now);
      ch.bufferedGain.gain.setValueAtTime(1.0, now);
    } else {
      rampParam(ch.synthGain.gain, 0.0001, crossfadeSec, now);
      rampParam(ch.bufferedGain.gain, 1.0, crossfadeSec, now);
      if (ch.dronesActive) {
        ch.synthFadeOutCleanupAt = now + crossfadeSec + 0.15;
      }
    }
    return true;
  }

  private stopBufferedTrack(st: ActiveMusicTrackState, ch: ChannelRuntime): void {
    audioBank.unregisterActiveLoop(`music_${st}`);
    if (ch.bufferedSource) {
      try {
        ch.bufferedSource.stop();
      } catch {
        // Ignore already stopped
      }
      try {
        ch.bufferedSource.disconnect();
      } catch {
        // Ignore
      }
      ch.bufferedSource = null;
    }
    if (ch.bufferedTrimGain) {
      try {
        ch.bufferedTrimGain.disconnect();
      } catch {
        // Ignore
      }
      ch.bufferedTrimGain = null;
    }
    ch.bufferedPlaying = false;
    if (this.ctx) {
      const now = this.ctx.currentTime;
      ch.bufferedGain.gain.cancelScheduledValues(now);
      ch.bufferedGain.gain.setValueAtTime(0, now);
      ch.synthGain.gain.cancelScheduledValues(now);
      ch.synthGain.gain.setValueAtTime(1, now);
    }
  }

  private transitionToState(nextState: MusicState, fadeSec: number): void {
    if (!this.ctx) return;
    this.currentState = nextState;
    const now = this.ctx.currentTime;

    for (const st of ACTIVE_STATES) {
      const ch = this.channels[st];
      if (!ch) continue;
      const goal = st === nextState ? 1.0 : 0.0;
      if (ch.targetGain !== goal) {
        ch.targetGain = goal;
        rampParam(ch.busGain.gain, goal, fadeSec, now);
        if (goal > 0) {
          ch.fadeOutCleanupAt = null;
          ch.synthFadeOutCleanupAt = null;
          if (st === 'MAIN_THEME' || st === 'SAFE_ROOM') {
            const startedBuffered = this.tryActivateBufferedTheme(st, 0);
            if (!startedBuffered) {
              ch.synthGain.gain.cancelScheduledValues(now);
              ch.synthGain.gain.setValueAtTime(1.0, now);
              ch.bufferedGain.gain.cancelScheduledValues(now);
              ch.bufferedGain.gain.setValueAtTime(0.0, now);
              this.ensureDronesForState(st, ch);
            }
          } else {
            this.ensureDronesForState(st, ch);
          }
          if (st === 'MAIN_THEME') {
            this.mainThemeStep = 0;
            this.mainThemeAccum = MAIN_THEME_STEP_SEC * 0.85;
          } else if (st === 'SAFE_ROOM') {
            this.safeRoomStep = 0;
            this.safeRoomAccum = 0.35;
          } else if (st === 'CHASE_WARDEN') {
            this.chaseStep = 0;
            this.chaseAccum = 0.08;
          } else if (st === 'SIEGE_CORE') {
            this.siegeStep = 0;
            this.siegeAccum = 0.08;
          } else if (st === 'BOSS_APEX') {
            this.apexStep = 0;
            this.apexAccum = 0.08;
          }
        } else if (ch.dronesActive || ch.bufferedPlaying) {
          ch.fadeOutCleanupAt = now + fadeSec + 0.12;
        }
      }
    }
  }

  private setIntensityLayer(active: boolean, fadeSec: number): void {
    if (!this.ctx || !this.intensityBus) return;
    const goal = active ? 1.0 : 0.0;
    if (this.intensityTarget === goal) return;
    this.intensityTarget = goal;
    const now = this.ctx.currentTime;
    rampParam(this.intensityBus.gain, goal, fadeSec, now);

    if (active) {
      this.intensityFadeCleanupAt = null;
      if (!this.intensityDronesActive) {
        this.startIntensityDrones();
      }
    } else if (this.intensityDronesActive) {
      this.intensityFadeCleanupAt = now + fadeSec + 0.12;
    }
  }

  private cleanupExpiredDrones(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const st of ACTIVE_STATES) {
      const ch = this.channels[st];
      if (!ch) continue;
      if (
        ch.dronesActive &&
        ch.synthFadeOutCleanupAt !== null &&
        now >= ch.synthFadeOutCleanupAt
      ) {
        ch.stopDrones?.();
        ch.stopDrones = null;
        ch.dronesActive = false;
        ch.synthFadeOutCleanupAt = null;
      }
      if (
        ch.targetGain === 0 &&
        ch.fadeOutCleanupAt !== null &&
        now >= ch.fadeOutCleanupAt
      ) {
        if (ch.dronesActive) {
          ch.stopDrones?.();
          ch.stopDrones = null;
          ch.dronesActive = false;
        }
        if (ch.bufferedPlaying) {
          this.stopBufferedTrack(st, ch);
        }
        ch.synthFadeOutCleanupAt = null;
        ch.fadeOutCleanupAt = null;
      }
    }

    if (
      this.intensityDronesActive &&
      this.intensityTarget === 0 &&
      this.intensityFadeCleanupAt !== null &&
      now >= this.intensityFadeCleanupAt
    ) {
      this.stopIntensityDrones?.();
      this.stopIntensityDrones = null;
      this.intensityDronesActive = false;
      this.intensityFadeCleanupAt = null;
    }
  }

  private startIntensityDrones(): void {
    if (!this.ctx || !this.intensityBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Dissonant string pad (A2 + Bb2 minor-second + tritone Eb3)
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(520, now);
    padFilter.Q.setValueAtTime(1.8, now);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.18, now);
    lfoGain.gain.setValueAtTime(220, now);
    lfo.connect(lfoGain);
    lfoGain.connect(padFilter.frequency);

    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.08, now);
    padFilter.connect(padGain);
    padGain.connect(this.intensityBus);

    const oscs: OscillatorNode[] = [lfo];
    const freqs = [110.0, 116.54, 155.56, 220.6];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx - 1.5) * 6, now);
      osc.connect(padFilter);
      osc.start(now);
      oscs.push(osc);
    });
    lfo.start(now);

    this.intensityDronesActive = true;
    this.stopIntensityDrones = () => {
      for (const o of oscs) {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // Ignore already stopped
        }
      }
      try {
        padFilter.disconnect();
        padGain.disconnect();
        lfoGain.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    };
  }

  private ensureDronesForState(
    state: ActiveMusicTrackState,
    ch: ChannelRuntime,
  ): void {
    if (ch.dronesActive || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const oscs: OscillatorNode[] = [];
    const srcs: AudioBufferSourceNode[] = [];
    const nodes: AudioNode[] = [];

    if (state === 'MAIN_THEME') {
      // Bars 1-16 Foundation: Warm Analog Sub-Drone (D1 36.71 Hz + A1 55.00 Hz) + Filtered Cryo-Wind Texture
      const subLp = ctx.createBiquadFilter();
      subLp.type = 'lowpass';
      subLp.frequency.setValueAtTime(220, now);
      subLp.Q.setValueAtTime(1.1, now);

      const subLfo = ctx.createOscillator();
      const subLfoG = ctx.createGain();
      subLfo.type = 'sine';
      subLfo.frequency.setValueAtTime(0.075, now);
      subLfoG.gain.setValueAtTime(85, now);
      subLfo.connect(subLfoG);
      subLfoG.connect(subLp.frequency);
      subLfo.start(now);
      oscs.push(subLfo);

      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.15, now);
      subLp.connect(subGain);
      subGain.connect(ch.synthGain);
      nodes.push(subLp, subLfoG, subGain);

      [
        {f: 36.71, t: 'sine' as OscillatorType, det: 0}, // D1
        {f: 36.71, t: 'triangle' as OscillatorType, det: 4}, // D1 warm harmonic
        {f: 55.0, t: 'sine' as OscillatorType, det: -3}, // A1
        {f: 73.42, t: 'triangle' as OscillatorType, det: 3}, // D2 subtle octave warmth
      ].forEach((cfg) => {
        const o = ctx.createOscillator();
        o.type = cfg.t;
        o.frequency.setValueAtTime(cfg.f, now);
        o.detune.setValueAtTime(cfg.det, now);
        o.connect(subLp);
        o.start(now);
        oscs.push(o);
      });

      if (this.pinkBuffer) {
        const windSrc = ctx.createBufferSource();
        windSrc.buffer = this.pinkBuffer;
        windSrc.loop = true;

        const windBp = ctx.createBiquadFilter();
        windBp.type = 'bandpass';
        windBp.frequency.setValueAtTime(360, now);
        windBp.Q.setValueAtTime(2.1, now);

        const windLfo = ctx.createOscillator();
        const windLfoG = ctx.createGain();
        windLfo.type = 'sine';
        windLfo.frequency.setValueAtTime(0.09, now);
        windLfoG.gain.setValueAtTime(140, now);
        windLfo.connect(windLfoG);
        windLfoG.connect(windBp.frequency);
        windLfo.start(now);

        const windG = ctx.createGain();
        windG.gain.setValueAtTime(0.055, now);

        windSrc.connect(windBp);
        windBp.connect(windG);
        windG.connect(ch.synthGain);
        windSrc.start(now);
        srcs.push(windSrc);
        oscs.push(windLfo);
        nodes.push(windBp, windLfoG, windG);
      }
    } else if (state === 'ZONE_1F') {
      // Clinical Dread: D2 (73.42) / A2 (110.0) detuned triangles through 0.08 Hz LFO LP + faint 60 Hz hum
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(340, now);
      lp.Q.setValueAtTime(1.4, now);

      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.08, now);
      lfoG.gain.setValueAtTime(190, now);
      lfo.connect(lfoG);
      lfoG.connect(lp.frequency);
      lfo.start(now);
      oscs.push(lfo);
      nodes.push(lp, lfoG);

      const droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.16, now);
      lp.connect(droneGain);
      droneGain.connect(ch.synthGain);
      nodes.push(droneGain);

      [
        {f: 73.42, det: -4},
        {f: 73.42, det: 4},
        {f: 110.0, det: -3},
        {f: 110.0, det: 5},
      ].forEach((cfg) => {
        const o = ctx.createOscillator();
        o.type = 'triangle';
        o.frequency.setValueAtTime(cfg.f, now);
        o.detune.setValueAtTime(cfg.det, now);
        o.connect(lp);
        o.start(now);
        oscs.push(o);
      });

      // Faint fluorescent 60 Hz hum
      const humG = ctx.createGain();
      humG.gain.setValueAtTime(0.025, now);
      humG.connect(ch.synthGain);
      nodes.push(humG);
      [60, 120].forEach((hf, idx) => {
        const ho = ctx.createOscillator();
        ho.type = 'sine';
        ho.frequency.setValueAtTime(hf, now);
        const hg = ctx.createGain();
        hg.gain.setValueAtTime(idx === 0 ? 1.0 : 0.35, now);
        ho.connect(hg);
        hg.connect(humG);
        ho.start(now);
        oscs.push(ho);
        nodes.push(hg);
      });
    } else if (state === 'ZONE_B1') {
      // Flooded Industrial Tension: C2 (65.41) / Db2 (69.30) minor-second swell
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(240, now);
      lp.Q.setValueAtTime(1.6, now);

      const swellG = ctx.createGain();
      swellG.gain.setValueAtTime(0.16, now);

      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.11, now);
      lfoG.gain.setValueAtTime(95, now);
      lfo.connect(lfoG);
      lfoG.connect(lp.frequency);
      lfo.start(now);
      oscs.push(lfo);
      nodes.push(lp, swellG, lfoG);

      lp.connect(swellG);
      swellG.connect(ch.synthGain);

      [
        {f: 65.41, t: 'triangle' as OscillatorType, det: -3},
        {f: 69.3, t: 'sine' as OscillatorType, det: 4},
        {f: 130.81, t: 'triangle' as OscillatorType, det: -6},
      ].forEach((cfg) => {
        const o = ctx.createOscillator();
        o.type = cfg.t;
        o.frequency.setValueAtTime(cfg.f, now);
        o.detune.setValueAtTime(cfg.det, now);
        o.connect(lp);
        o.start(now);
        oscs.push(o);
      });
    } else if (state === 'ZONE_B2') {
      // Sub-Zero Isolation: Hollow wind-swept B1 (61.74 Hz) pad + filtered pink noise arctic wind
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(320, now);
      const padG = ctx.createGain();
      padG.gain.setValueAtTime(0.14, now);
      lp.connect(padG);
      padG.connect(ch.synthGain);
      nodes.push(lp, padG);

      [
        {f: 61.74, det: -4},
        {f: 92.5, det: 5},
        {f: 185.0, det: -5},
      ].forEach((cfg) => {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(cfg.f, now);
        o.detune.setValueAtTime(cfg.det, now);
        o.connect(lp);
        o.start(now);
        oscs.push(o);
      });

      if (this.pinkBuffer) {
        const windSrc = ctx.createBufferSource();
        windSrc.buffer = this.pinkBuffer;
        windSrc.loop = true;

        const windBp = ctx.createBiquadFilter();
        windBp.type = 'bandpass';
        windBp.frequency.setValueAtTime(420, now);
        windBp.Q.setValueAtTime(2.4, now);

        const windLfo = ctx.createOscillator();
        const windLfoG = ctx.createGain();
        windLfo.type = 'sine';
        windLfo.frequency.setValueAtTime(0.11, now);
        windLfoG.gain.setValueAtTime(190, now);
        windLfo.connect(windLfoG);
        windLfoG.connect(windBp.frequency);
        windLfo.start(now);

        const windG = ctx.createGain();
        windG.gain.setValueAtTime(0.085, now);

        windSrc.connect(windBp);
        windBp.connect(windG);
        windG.connect(ch.synthGain);
        windSrc.start(now);
        srcs.push(windSrc);
        oscs.push(windLfo);
        nodes.push(windBp, windLfoG, windG);
      }
    } else if (state === 'SAFE_ROOM') {
      // Gentle breathing analog synth pad under the 68 BPM Am9-Fmaj7-Dm9-E7sus4 piano arpeggio
      const padLp = ctx.createBiquadFilter();
      padLp.type = 'lowpass';
      padLp.frequency.setValueAtTime(620, now);
      padLp.Q.setValueAtTime(0.9, now);

      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.14, now);
      lfoG.gain.setValueAtTime(220, now);
      lfo.connect(lfoG);
      lfoG.connect(padLp.frequency);
      lfo.start(now);
      oscs.push(lfo);

      const padG = ctx.createGain();
      padG.gain.setValueAtTime(0.09, now);
      padLp.connect(padG);
      padG.connect(ch.synthGain);
      if (this.reverbSend) padG.connect(this.reverbSend);
      nodes.push(padLp, lfoG, padG);

      // Warm A minor anchor voices (A2, E3, B3)
      [
        {f: 110.0, det: -5},
        {f: 164.81, det: 5},
        {f: 246.94, det: -3},
      ].forEach((cfg) => {
        const o = ctx.createOscillator();
        o.type = 'triangle';
        o.frequency.setValueAtTime(cfg.f, now);
        o.detune.setValueAtTime(cfg.det, now);
        o.connect(padLp);
        o.start(now);
        oscs.push(o);
      });
    }

    ch.dronesActive = true;
    ch.stopDrones = () => {
      for (const o of oscs) {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // Ignore
        }
      }
      for (const s of srcs) {
        try {
          s.stop();
          s.disconnect();
        } catch {
          // Ignore
        }
      }
      for (const n of nodes) {
        try {
          n.disconnect();
        } catch {
          // Ignore
        }
      }
    };
  }

  private tickActiveGenerators(
    dt: number,
    activeState: MusicState,
    intensityActive: boolean,
  ): void {
    if (!this.ctx) return;

    // Signature MAIN_THEME (72 BPM, D Dorian / D Harmonic Minor — 16-bar loop)
    const chMain = this.channels.MAIN_THEME;
    if (
      chMain &&
      activeState === 'MAIN_THEME' &&
      (!chMain.bufferedPlaying || chMain.synthGain.gain.value > 0.01)
    ) {
      this.mainThemeAccum += dt;
      while (this.mainThemeAccum >= MAIN_THEME_STEP_SEC) {
        this.mainThemeAccum -= MAIN_THEME_STEP_SEC;
        this.playMainThemeStep(chMain.synthGain, this.mainThemeStep);
        this.mainThemeStep = (this.mainThemeStep + 1) % 256;
      }
    }

    // Zone 1F metallic pings
    const ch1F = this.channels.ZONE_1F;
    if (ch1F && (activeState === 'ZONE_1F' || ch1F.targetGain > 0)) {
      this.ping1FAccum += dt;
      if (this.ping1FAccum >= this.nextPing1FInterval) {
        this.ping1FAccum = 0;
        this.nextPing1FInterval = 6.0 + Math.random() * 3.0;
        this.play1FMetallicPing(ch1F.synthGain);
      }
    }

    // Zone B1 water drips & 58 BPM boiler thumps
    const chB1 = this.channels.ZONE_B1;
    if (chB1 && (activeState === 'ZONE_B1' || chB1.targetGain > 0)) {
      this.dripB1Accum += dt;
      if (this.dripB1Accum >= this.nextDripB1Interval) {
        this.dripB1Accum = 0;
        this.nextDripB1Interval = 2.6 + Math.random() * 2.8;
        this.playB1WaterDrip(chB1.busGain);
      }
      this.boilerB1Accum += dt;
      const beat58 = 60 / 58;
      if (this.boilerB1Accum >= beat58) {
        this.boilerB1Accum -= beat58;
        this.playB1BoilerThump(chB1.busGain);
      }
    }

    // Zone B2 crystalline icy harmonics
    const chB2 = this.channels.ZONE_B2;
    if (chB2 && (activeState === 'ZONE_B2' || chB2.targetGain > 0)) {
      this.chimeB2Accum += dt;
      if (this.chimeB2Accum >= this.nextChimeB2Interval) {
        this.chimeB2Accum = 0;
        this.nextChimeB2Interval = 2.2 + Math.random() * 2.1;
        this.playB2CrystalHarmonic(chB2.busGain);
      }
    }

    // Secondary combat intensity sub-bass pulse
    if (intensityActive && this.intensityBus) {
      this.intensityPulseAccum += dt;
      if (this.intensityPulseAccum >= 0.44) {
        this.intensityPulseAccum -= 0.44;
        this.playIntensitySubPulse(this.intensityBus);
      }
    } else {
      this.intensityPulseAccum = 0.25;
    }

    // Safe Room 68 BPM melancholic electric-piano arpeggio
    const chSafe = this.channels.SAFE_ROOM;
    if (
      chSafe &&
      activeState === 'SAFE_ROOM' &&
      (!chSafe.bufferedPlaying || chSafe.synthGain.gain.value > 0.01)
    ) {
      const eighth68 = 60 / 68 / 2;
      this.safeRoomAccum += dt;
      if (this.safeRoomAccum >= eighth68) {
        this.safeRoomAccum -= eighth68;
        this.playSafeRoomStep(chSafe.synthGain, this.safeRoomStep);
        this.safeRoomStep = (this.safeRoomStep + 1) % 32;
      }
    }

    // Bio-Warden Chase (124 BPM)
    const chChase = this.channels.CHASE_WARDEN;
    if (chChase && activeState === 'CHASE_WARDEN') {
      const sixteenth124 = 60 / 124 / 4;
      this.chaseAccum += dt;
      if (this.chaseAccum >= sixteenth124) {
        this.chaseAccum -= sixteenth124;
        this.playChaseWardenStep(chChase.busGain, this.chaseStep);
        this.chaseStep = (this.chaseStep + 1) % 32;
      }
    }

    // Core Siege (132 BPM)
    const chSiege = this.channels.SIEGE_CORE;
    if (chSiege && activeState === 'SIEGE_CORE') {
      const sixteenth132 = 60 / 132 / 4;
      this.siegeAccum += dt;
      if (this.siegeAccum >= sixteenth132) {
        this.siegeAccum -= sixteenth132;
        this.playSiegeCoreStep(chSiege.busGain, this.siegeStep);
        this.siegeStep = (this.siegeStep + 1) % 32;
      }
    }

    // Apex Boss (138 BPM)
    const chApex = this.channels.BOSS_APEX;
    if (chApex && activeState === 'BOSS_APEX') {
      const sixteenth138 = 60 / 138 / 4;
      this.apexAccum += dt;
      if (this.apexAccum >= sixteenth138) {
        this.apexAccum -= sixteenth138;
        this.playBossApexStep(chApex.busGain, this.apexStep);
        this.apexStep = (this.apexStep + 1) % 64;
      }
    }
  }

  private tickOverlays(
    dt: number,
    _isDanger: boolean,
    _hpRatio: number,
    remainingSeconds: number,
  ): void {
    if (!this.ctx || !this.overlayGain) return;

    // 1. DANGER Heartbeat (live HP < 25% pulse is scheduled in App.tsx via SFX_HEARTBEAT_DANGER;
    //    DEV-00 Tab 4 forcedHeartbeat override ticks the same pre-rendered WAV here)
    if (this.forcedHeartbeat) {
      const beatSec = 0.92;
      this.heartbeatAccum += dt;
      if (this.heartbeatAccum >= beatSec) {
        this.heartbeatAccum -= beatSec;
        audioBank.playSfx('SFX_HEARTBEAT_DANGER', {
          gain: 0.55,
          rateJitter: 0.02,
        });
      }
    } else {
      this.heartbeatAccum = 0.78;
    }

    // 2. Zero Hour Final 60 Seconds Analog Clock Tick
    if (remainingSeconds > 0 && remainingSeconds <= 60) {
      const curSec = Math.ceil(remainingSeconds);
      if (curSec !== this.lastTickSecond) {
        this.lastTickSecond = curSec;
        this.tickToggle = !this.tickToggle;
        this.playFinalMinuteClockTick(this.overlayGain, this.tickToggle);
      }
    } else {
      this.lastTickSecond = -1;
    }
  }

  // --- SYNTHESIS VOICE PRIMITIVES ---

  private playMainThemeStep(dest: GainNode, step: number): void {
    if (!this.ctx) return;

    // 1. Bars 1-4 (steps 0..63): Distant echoing sonar / celesta harmonic ping
    const introPing = MAIN_THEME_INTRO_PINGS[step];
    if (introPing) {
      this.playMainThemeCelestaPing(dest, introPing.freq, introPing.gain);
    }

    // 2. Bars 5-16: Somber cello-like sawtooth-triangle string swells
    const swell = MAIN_THEME_SWELLS[step];
    if (swell) {
      this.playMainThemeStringSwell(
        dest,
        swell.notes,
        swell.dur,
        swell.cutoffPeak,
        swell.peakGain,
      );
    }

    // 3. Bars 5-16: Fragile electric-piano / music-box melody through 380ms stereo tape delay
    const motif = MAIN_THEME_MOTIF[step];
    if (motif) {
      this.playMainThemeEpNote(
        dest,
        motif.freq,
        motif.gain,
        motif.dur,
        Boolean(motif.musicBox),
      );
    }

    // 4. Bars 13-16 (steps 192..255): Subtle muted 16th-note Zero Hour clockwork pulse
    if (step >= 192 && step < 256) {
      const isDownbeat = step % 4 === 0;
      this.playMainThemeClockTick(dest, isDownbeat);
    }
  }

  private playMainThemeCelestaPing(
    dest: GainNode,
    freq: number,
    peakGain: number,
  ): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peakGain, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);

    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.setValueAtTime(freq, now);

    // Subtle crystalline 2x harmonic overtone
    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 2, now);
    const o2g = ctx.createGain();
    o2g.gain.setValueAtTime(0.28, now);
    o2g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

    o1.connect(g);
    o2.connect(o2g);
    o2g.connect(g);
    g.connect(dest);
    if (this.tapeDelaySend) g.connect(this.tapeDelaySend);
    if (this.reverbSend) g.connect(this.reverbSend);

    o1.start(now);
    o2.start(now);
    o1.stop(now + 2.55);
    o2.stop(now + 1.0);
  }

  private playMainThemeEpNote(
    dest: GainNode,
    freq: number,
    peakGain: number,
    dur: number,
    musicBox: boolean,
  ): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(musicBox ? 3200 : 2200, now);
    lp.frequency.exponentialRampToValueAtTime(640, now + dur * 0.7);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peakGain, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.setValueAtTime(freq, now);
    o1.detune.setValueAtTime(-3, now);

    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(freq, now);
    o2.detune.setValueAtTime(3, now);

    o1.connect(lp);
    o2.connect(lp);

    if (musicBox) {
      const bell = ctx.createOscillator();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq * 2, now);
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.24, now);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      bell.connect(bg);
      bg.connect(lp);
      bell.start(now);
      bell.stop(now + 0.5);
    }

    lp.connect(g);
    g.connect(dest);
    if (this.tapeDelaySend) g.connect(this.tapeDelaySend);

    o1.start(now);
    o2.start(now);
    o1.stop(now + dur + 0.05);
    o2.stop(now + dur + 0.05);
  }

  private playMainThemeStringSwell(
    dest: GainNode,
    notes: number[],
    dur: number,
    cutoffPeak: number,
    peakGain: number,
  ): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.setValueAtTime(0.85, now);
    lp.frequency.setValueAtTime(320, now);
    lp.frequency.linearRampToValueAtTime(cutoffPeak, now + dur * 0.48);
    lp.frequency.linearRampToValueAtTime(280, now + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peakGain, now + dur * 0.3);
    g.gain.setValueAtTime(peakGain * 0.85, now + dur * 0.68);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    lp.connect(g);
    g.connect(dest);
    if (this.reverbSend) g.connect(this.reverbSend);

    notes.forEach((f, idx) => {
      const saw = ctx.createOscillator();
      saw.type = 'sawtooth';
      saw.frequency.setValueAtTime(f, now);
      saw.detune.setValueAtTime((idx % 2 === 0 ? -1 : 1) * 5, now);

      const tri = ctx.createOscillator();
      tri.type = 'triangle';
      tri.frequency.setValueAtTime(f, now);
      tri.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 4, now);

      const vg = ctx.createGain();
      vg.gain.setValueAtTime(idx === 0 ? 0.55 : 0.36, now);

      saw.connect(vg);
      tri.connect(vg);
      vg.connect(lp);

      saw.start(now);
      tri.start(now);
      saw.stop(now + dur + 0.06);
      tri.stop(now + dur + 0.06);
    });
  }

  private playMainThemeClockTick(dest: GainNode, isDownbeat: boolean): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(isDownbeat ? 2250 : 1720, now);
      bp.Q.setValueAtTime(5.2, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(isDownbeat ? 0.05 : 0.026, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(dest);
      src.start(now);
      src.stop(now + 0.03);
    }

    if (isDownbeat) {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(680, now);
      o.frequency.exponentialRampToValueAtTime(280, now + 0.018);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.024, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
      o.connect(g);
      g.connect(dest);
      o.start(now);
      o.stop(now + 0.03);
    }
  }

  private play1FMetallicPing(dest: GainNode): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [311.13, 466.16, 698.46, 277.18];
    const f = notes[Math.floor(Math.random() * notes.length)];

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc.type = 'sine';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(f, now);
    osc2.frequency.setValueAtTime(f * 1.498, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

    osc.connect(g);
    osc2.connect(g);
    g.connect(dest);
    if (this.reverbSend) g.connect(this.reverbSend);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 1.9);
    osc2.stop(now + 1.9);
  }

  private playB1WaterDrip(dest: GainNode): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const base = 780 + Math.random() * 520;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.65, now + 0.065);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.095, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

    osc.connect(g);
    g.connect(dest);
    if (this.reverbSend) g.connect(this.reverbSend);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  private playB1BoilerThump(dest: GainNode): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(64, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.24);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  private playB2CrystalHarmonic(dest: GainNode): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const pool = [739.99, 554.37, 987.77, 830.61]; // F#5, C#5, B5, G#5
    const f = pool[Math.floor(Math.random() * pool.length)];

    [-7, 7].forEach((det) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, now);
      o.detune.setValueAtTime(det, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.052, now + 0.045);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

      o.connect(g);
      g.connect(dest);
      if (this.reverbSend) g.connect(this.reverbSend);
      o.start(now);
      o.stop(now + 2.15);
    });
  }

  private playIntensitySubPulse(dest: GainNode): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(55.0, now);
    o.frequency.exponentialRampToValueAtTime(41.2, now + 0.22);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(140, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

    o.connect(lp);
    lp.connect(g);
    g.connect(dest);
    o.start(now);
    o.stop(now + 0.34);
  }

  private playSafeRoomStep(dest: GainNode, step: number): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const chordIdx = Math.floor(step / 8) % SAFE_ROOM_CHORDS.length;
    const noteIdx = step % 8;
    const chord = SAFE_ROOM_CHORDS[chordIdx];

    // Warm root support on chord change (noteIdx === 0)
    if (noteIdx === 0) {
      const rootFreq = chord.pad[0];
      const bass = ctx.createOscillator();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(rootFreq, now);
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.0001, now);
      bg.gain.linearRampToValueAtTime(0.13, now + 0.12);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
      bass.connect(bg);
      bg.connect(dest);
      bass.start(now);
      bass.stop(now + 3.25);
    }

    // Soft electric-piano / warm sine-triangle arpeggio note
    const freq = chord.arp[noteIdx];
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2100, now);
    lp.frequency.exponentialRampToValueAtTime(680, now + 0.75);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.115, now + 0.016);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.setValueAtTime(freq, now);
    o1.detune.setValueAtTime(-4, now);

    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(freq, now);
    o2.detune.setValueAtTime(4, now);

    o1.connect(lp);
    o2.connect(lp);
    lp.connect(g);
    g.connect(dest);
    if (this.reverbSend) g.connect(this.reverbSend);

    o1.start(now);
    o2.start(now);
    o1.stop(now + 1.4);
    o2.stop(now + 1.4);
  }

  private playChaseWardenStep(dest: GainNode, step: number): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const s16 = step % 16;

    // Industrial kick on 0, 4, 8, 10, 12
    if (s16 === 0 || s16 === 4 || s16 === 8 || s16 === 10 || s16 === 12) {
      this.playKick(dest, 115, 0.24);
    }
    // Filtered industrial snare noise hit on 4, 12
    if (s16 === 4 || s16 === 12) {
      this.playFilteredSnare(dest, 1850, 0.16);
    }
    // Metallic anvil strikes on off-beats 2, 6, 11, 14
    if (s16 === 2 || s16 === 6 || s16 === 11 || s16 === 14) {
      this.playAnvilStrike(dest, s16 === 14 ? 0.11 : 0.075);
    }
    // Aggressive sawtooth bass ostinato every 8th note
    if (step % 2 === 0) {
      const bassPattern = [65.41, 65.41, 77.78, 65.41, 92.5, 98.0, 69.3, 65.41];
      const bf = bassPattern[Math.floor(step / 2) % bassPattern.length];
      this.playBassPulse(dest, bf, 0.18, 860, 0.14);
    }
    // Erratic dissonant brass stabs on irregular accents
    if (step === 0 || step === 9 || step === 22) {
      const dyad = step === 9 ? [185.0, 261.63] : [261.63, 277.18];
      dyad.forEach((df) => {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(df, now);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1750, now);
        lp.frequency.exponentialRampToValueAtTime(340, now + 0.32);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.075, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        o.connect(lp);
        lp.connect(g);
        g.connect(dest);
        o.start(now);
        o.stop(now + 0.38);
      });
    }
  }

  private playSiegeCoreStep(dest: GainNode, step: number): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const s16 = step % 16;

    // Relentless 16th ticking-clock synth pulse
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(s16 % 4 === 0 ? 3200 : 2300, now);
      bp.Q.setValueAtTime(5.0, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(s16 % 4 === 0 ? 0.11 : 0.055, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
      src.connect(bp);
      bp.connect(g);
      g.connect(dest);
      src.start(now);
      src.stop(now + 0.035);
    }

    if (s16 === 0 || s16 === 8) {
      this.playKick(dest, 100, 0.22);
    }
    if (s16 === 4 || s16 === 12) {
      this.playFilteredSnare(dest, 2100, 0.12);
    }

    // Driving sequencer arp & rising bass tension
    if (step % 2 === 0) {
      const seqNotes = [246.94, 293.66, 369.99, 392.0, 261.63, 246.94, 220.0, 246.94];
      const nf = seqNotes[Math.floor(step / 2) % seqNotes.length];
      this.playBassPulse(dest, nf * 0.25, 0.16, 620, 0.15);

      const arp = ctx.createOscillator();
      arp.type = 'sawtooth';
      arp.frequency.setValueAtTime(nf, now);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1450, now);
      lp.frequency.exponentialRampToValueAtTime(420, now + 0.16);
      const ag = ctx.createGain();
      ag.gain.setValueAtTime(0.0001, now);
      ag.gain.linearRampToValueAtTime(0.065, now + 0.008);
      ag.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      arp.connect(lp);
      lp.connect(ag);
      ag.connect(dest);
      if (this.reverbSend) ag.connect(this.reverbSend);
      arp.start(now);
      arp.stop(now + 0.2);
    }

    // Cryo-alarm harmonics on beats 0 & 16
    if (s16 === 0) {
      const alarmNotes = step < 16 ? [987.77, 1046.5] : [1318.5, 1396.9];
      alarmNotes.forEach((af) => {
        const ao = ctx.createOscillator();
        ao.type = 'sine';
        ao.frequency.setValueAtTime(af, now);
        const ag = ctx.createGain();
        ag.gain.setValueAtTime(0.0001, now);
        ag.gain.linearRampToValueAtTime(0.036, now + 0.03);
        ag.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        ao.connect(ag);
        ag.connect(dest);
        if (this.reverbSend) ag.connect(this.reverbSend);
        ao.start(now);
        ao.stop(now + 0.45);
      });
    }
  }

  private playBossApexStep(dest: GainNode, step: number): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const s16 = step % 16;
    const bar = Math.floor(step / 16) % 4;

    // Driving heavy sub-bass percussion
    if (s16 === 0 || s16 === 4 || s16 === 8 || s16 === 12 || s16 === 14) {
      this.playKick(dest, 125, s16 === 14 ? 0.16 : 0.25);
    }
    if (s16 === 4 || s16 === 12) {
      this.playFilteredSnare(dest, 2200, 0.16);
    }
    if (s16 % 2 === 1 && this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(5200, now);
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.04, now);
      hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
      src.connect(hp);
      hp.connect(hg);
      hg.connect(dest);
      src.start(now);
      src.stop(now + 0.04);
    }

    // Urgent minor-key arpeggios & heavy octave bass
    if (step % 2 === 0) {
      const arpSeq = APEX_ARPS[bar];
      const n = arpSeq[Math.floor(s16 / 2) % arpSeq.length];
      this.playBassPulse(dest, arpSeq[0] * 0.5, 0.17, 740, 0.16);

      const ao = ctx.createOscillator();
      ao.type = 'sawtooth';
      ao.frequency.setValueAtTime(n * 2, now);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1950, now);
      lp.frequency.exponentialRampToValueAtTime(520, now + 0.16);
      const ag = ctx.createGain();
      ag.gain.setValueAtTime(0.0001, now);
      ag.gain.linearRampToValueAtTime(0.068, now + 0.008);
      ag.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      ao.connect(lp);
      lp.connect(ag);
      ag.connect(dest);
      if (this.reverbSend) ag.connect(this.reverbSend);
      ao.start(now);
      ao.stop(now + 0.2);
    }

    // Soaring tragic synth-string swell on each bar downbeat
    if (s16 === 0) {
      const mf = APEX_MELODY[bar];
      [-6, 6].forEach((det) => {
        const so = ctx.createOscillator();
        so.type = 'sawtooth';
        so.frequency.setValueAtTime(mf, now);
        so.detune.setValueAtTime(det, now);
        const slp = ctx.createBiquadFilter();
        slp.type = 'lowpass';
        slp.frequency.setValueAtTime(600, now);
        slp.frequency.linearRampToValueAtTime(2200, now + 0.9);
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.0001, now);
        sg.gain.linearRampToValueAtTime(0.055, now + 0.35);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
        so.connect(slp);
        slp.connect(sg);
        sg.connect(dest);
        if (this.reverbSend) sg.connect(this.reverbSend);
        so.start(now);
        so.stop(now + 1.7);
      });
    }
  }

  private playKick(dest: GainNode, startFreq: number, peakGain: number): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(startFreq, now);
    o.frequency.exponentialRampToValueAtTime(32, now + 0.16);
    const g = ctx.createGain();
    g.gain.setValueAtTime(peakGain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
    o.connect(g);
    g.connect(dest);
    o.start(now);
    o.stop(now + 0.21);
  }

  private playFilteredSnare(
    dest: GainNode,
    cutoffHz: number,
    peakGain: number,
  ): void {
    if (!this.ctx || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(cutoffHz, now);
    bp.Q.setValueAtTime(1.1, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(peakGain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    src.connect(bp);
    bp.connect(g);
    g.connect(dest);
    src.start(now);
    src.stop(now + 0.16);
  }

  private playAnvilStrike(dest: GainNode, peakGain: number): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [380, 542, 815].forEach((f) => {
      const o = ctx.createOscillator();
      o.type = 'square';
      o.frequency.setValueAtTime(f, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(peakGain * 0.4, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      o.connect(g);
      g.connect(dest);
      if (this.reverbSend) g.connect(this.reverbSend);
      o.start(now);
      o.stop(now + 0.15);
    });
  }

  private playBassPulse(
    dest: GainNode,
    freq: number,
    peakGain: number,
    cutoffHz: number,
    dur: number,
  ): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(freq, now);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoffHz, now);
    lp.frequency.exponentialRampToValueAtTime(120, now + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peakGain, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(lp);
    lp.connect(g);
    g.connect(dest);
    o.start(now);
    o.stop(now + dur + 0.02);
  }

  private playFinalMinuteClockTick(dest: GainNode, isTick: boolean): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const pitchMult = isTick ? 1.0 : 0.9;

    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(1180 * pitchMult, now);
    o.frequency.exponentialRampToValueAtTime(460 * pitchMult, now + 0.024);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    o.connect(g);
    g.connect(dest);
    o.start(now);
    o.stop(now + 0.04);

    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2600 * pitchMult, now);
      bp.Q.setValueAtTime(5.5, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.11, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(dest);
      src.start(now);
      src.stop(now + 0.025);
    }
  }
}

export const musicDirector = new MusicDirectorService();
