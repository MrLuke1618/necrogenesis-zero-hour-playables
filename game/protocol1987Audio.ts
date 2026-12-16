import {clamp, gameAudio} from '../utils/helper';
import {
  Protocol1987SectionDescriptor,
  Protocol1987SectionId,
  getSectionForBeat as resolveSectionForBeat,
  wrapProtocol1987Beat,
} from './protocol1987Lyrics';

export const PROTOCOL_1987_BPM = 118;
export const PROTOCOL_1987_BEAT_SEC = 60 / PROTOCOL_1987_BPM; // ~0.508475s
export const PROTOCOL_1987_STEP_SEC = PROTOCOL_1987_BEAT_SEC / 4; // ~0.127119s

export type Dev87TrackIndex = 0 | 1 | 2;

export interface Dev87JukeboxTrackInfo {
  index: Dev87TrackIndex;
  code: '01' | '02' | '03';
  pillLabel: string;
  title: string;
  shortLabel: string;
  fullLabel: string;
  bpm: number;
  progressionLabel: string;
  accentColor: string;
}

export const DEV87_JUKEBOX_TRACKS: readonly Dev87JukeboxTrackInfo[] = [
  {
    index: 0,
    code: '01',
    pillLabel: '01 MIDNIGHT GROOVE',
    title: 'SECTOR-09 MIDNIGHT GROOVE',
    shortLabel: 'MIDNIGHT GROOVE',
    fullLabel: 'TRACK 01 • SECTOR-09 MIDNIGHT GROOVE (118 BPM)',
    bpm: 118,
    progressionLabel: 'Am7 • Fmaj7 • Dm9 • Em7',
    accentColor: '#22D3EE',
  },
  {
    index: 1,
    code: '02',
    pillLabel: '02 NEON SHIBA',
    title: 'NEON SHIBA FUNK',
    shortLabel: 'NEON SHIBA FUNK',
    fullLabel: 'TRACK 02 • NEON SHIBA FUNK (124 BPM)',
    bpm: 124,
    progressionLabel: 'Em7 • Cmaj7 • Am9 • B7',
    accentColor: '#F59E0B',
  },
  {
    index: 2,
    code: '03',
    pillLabel: '03 CYBER LOUNGE',
    title: 'CYBER LOUNGE SUNSET',
    shortLabel: 'CYBER LOUNGE SUNSET',
    fullLabel: 'TRACK 03 • CYBER LOUNGE SUNSET (112 BPM)',
    bpm: 112,
    progressionLabel: 'Dm9 • Bbmaj7 • Gm7 • A7sus4',
    accentColor: '#EC4899',
  },
] as const;

export interface Protocol1987BeatInfo {
  songTime: number;
  beatIndex: number;
  beatPhase: number;
  barIndex: number;
}

export function getSectionForBeat(
  beatIndex: number,
): Protocol1987SectionDescriptor {
  return resolveSectionForBeat(beatIndex);
}

const SECTION_ENERGY_MULT: Record<Protocol1987SectionId, number> = {
  INTRO_GROOVE: 0.72,
  NEON_VERSE: 0.86,
  MIDNIGHT_CHORUS: 1.0,
  BASSLINE_BREAKDOWN: 0.82,
  SYNTH_SOLO: 1.12,
  GRAND_FINALE: 1.16,
};

interface ChordProgressionStep {
  bassRoot: number;
  chord: readonly number[];
  arpPool: readonly number[];
}

// Track 01 (118 BPM): Am7 -> Fmaj7 -> Dm9 -> Em7 ("Sector-09 Midnight Groove")
const TRACK1_CHORDS: readonly ChordProgressionStep[] = [
  {
    bassRoot: 110.0,
    chord: [220.0, 261.63, 329.63, 392.0],
    arpPool: [440.0, 523.25, 659.25, 783.99, 880.0],
  },
  {
    bassRoot: 87.31,
    chord: [174.61, 220.0, 261.63, 329.63],
    arpPool: [349.23, 440.0, 523.25, 659.25, 698.46],
  },
  {
    bassRoot: 73.42,
    chord: [146.83, 174.61, 220.0, 261.63, 329.63],
    arpPool: [293.66, 349.23, 440.0, 523.25, 659.25],
  },
  {
    bassRoot: 82.41,
    chord: [164.81, 196.0, 246.94, 293.66],
    arpPool: [329.63, 392.0, 493.88, 587.33, 659.25],
  },
];

// Track 02 (124 BPM): Em7 -> Cmaj7 -> Am9 -> B7 ("Neon Shiba Funk")
const TRACK2_CHORDS: readonly ChordProgressionStep[] = [
  {
    bassRoot: 82.41, // E2
    chord: [164.81, 196.0, 246.94, 293.66],
    arpPool: [329.63, 392.0, 493.88, 587.33, 659.25],
  },
  {
    bassRoot: 65.41, // C2
    chord: [130.81, 164.81, 196.0, 246.94],
    arpPool: [261.63, 329.63, 392.0, 493.88, 523.25],
  },
  {
    bassRoot: 110.0, // A2
    chord: [220.0, 261.63, 329.63, 392.0, 493.88],
    arpPool: [440.0, 523.25, 659.25, 783.99, 987.77],
  },
  {
    bassRoot: 123.47, // B2
    chord: [246.94, 311.13, 369.99, 440.0],
    arpPool: [493.88, 622.25, 739.99, 880.0, 987.77],
  },
];

// Track 03 (112 BPM): Dm9 -> Bbmaj7 -> Gm7 -> A7sus4 ("Cyber Lounge Sunset")
const TRACK3_CHORDS: readonly ChordProgressionStep[] = [
  {
    bassRoot: 73.42, // D2
    chord: [146.83, 174.61, 220.0, 261.63, 329.63],
    arpPool: [293.66, 349.23, 440.0, 523.25, 659.25],
  },
  {
    bassRoot: 116.54, // Bb2
    chord: [233.08, 293.66, 349.23, 440.0],
    arpPool: [466.16, 587.33, 698.46, 880.0, 932.33],
  },
  {
    bassRoot: 98.0, // G2
    chord: [196.0, 233.08, 293.66, 349.23],
    arpPool: [392.0, 466.16, 587.33, 698.46, 783.99],
  },
  {
    bassRoot: 110.0, // A2
    chord: [220.0, 293.66, 329.63, 392.0],
    arpPool: [440.0, 587.33, 659.25, 783.99, 880.0],
  },
];

// Groovy Nu-Disco Octave Synth Bassline Pattern within each 16-step bar
const BASS_PATTERN: Record<number, 'root' | 'octave' | 'fifth' | 'seventh'> = {
  0: 'root',
  2: 'octave',
  3: 'root',
  4: 'root',
  6: 'octave',
  7: 'fifth',
  8: 'root',
  10: 'octave',
  11: 'seventh',
  12: 'octave',
  14: 'fifth',
  15: 'octave',
};

// Track 02 Electro-Funk Slap-Bass Syncopated Pattern
const FUNK_SLAP_PATTERN: Record<
  number,
  'root' | 'octave' | 'fifth' | 'seventh'
> = {
  0: 'root',
  2: 'octave',
  3: 'root',
  5: 'fifth',
  6: 'octave',
  8: 'root',
  10: 'seventh',
  11: 'octave',
  13: 'fifth',
  14: 'octave',
  15: 'seventh',
};

// Track 03 Cyber Lounge Smooth Rolling Bass Pattern
const LOUNGE_BASS_PATTERN: Record<
  number,
  'root' | 'octave' | 'fifth' | 'seventh'
> = {
  0: 'root',
  3: 'fifth',
  4: 'octave',
  6: 'root',
  8: 'root',
  10: 'seventh',
  12: 'fifth',
  14: 'octave',
};

// 16th-note Nu-Disco Arpeggio index pattern per bar (selects from chord.arpPool)
const ARP_PATTERN: readonly (number | null)[] = [
  0, 2, 3, 1, 4, 2, 3, 0, 1, 3, 4, 2, 3, 1, 4, 2,
];

const FUNK_CHIPTUNE_ARP_PATTERN: readonly number[] = [
  0, 4, 2, 3, 1, 4, 0, 2, 3, 4, 1, 2, 4, 3, 2, 1,
];

const CHORD_STAB_STEPS = new Set<number>([0, 6, 10, 14]);

interface LeadEvent {
  freq: number;
  durSteps: number;
  accent?: boolean;
}

// Track 01: Original uplifting Synth-Brass Hook (64-step 4-bar phrase)
const BRASS_HOOK_EVENTS: Record<number, LeadEvent> = {
  0: {freq: 440.0, durSteps: 2.2, accent: true},
  3: {freq: 523.25, durSteps: 2.2},
  6: {freq: 659.25, durSteps: 3.4, accent: true},
  10: {freq: 783.99, durSteps: 2.5},
  13: {freq: 659.25, durSteps: 2.2},

  16: {freq: 698.46, durSteps: 2.5, accent: true},
  19: {freq: 659.25, durSteps: 2.2},
  22: {freq: 523.25, durSteps: 3.2, accent: true},
  26: {freq: 440.0, durSteps: 2.4},
  30: {freq: 523.25, durSteps: 1.8},

  32: {freq: 587.33, durSteps: 2.4, accent: true},
  35: {freq: 659.25, durSteps: 2.2},
  38: {freq: 523.25, durSteps: 3.0},
  42: {freq: 440.0, durSteps: 2.6, accent: true},
  46: {freq: 392.0, durSteps: 1.8},

  48: {freq: 493.88, durSteps: 2.6, accent: true},
  51: {freq: 587.33, durSteps: 2.4},
  54: {freq: 659.25, durSteps: 3.8, accent: true},
  60: {freq: 783.99, durSteps: 1.8},
  62: {freq: 659.25, durSteps: 1.8},
};

// Track 01 Solo: Expressive 80s Synth-Lead Solo
const SYNTH_SOLO_EVENTS: Record<number, LeadEvent> = {
  0: {freq: 880.0, durSteps: 2.8, accent: true},
  3: {freq: 783.99, durSteps: 1.5},
  5: {freq: 659.25, durSteps: 2.4},
  8: {freq: 523.25, durSteps: 1.6},
  10: {freq: 659.25, durSteps: 2.2, accent: true},
  13: {freq: 783.99, durSteps: 2.5},

  16: {freq: 1046.5, durSteps: 3.2, accent: true},
  20: {freq: 880.0, durSteps: 1.8},
  22: {freq: 783.99, durSteps: 2.2},
  25: {freq: 698.46, durSteps: 2.6, accent: true},
  29: {freq: 659.25, durSteps: 2.5},

  32: {freq: 587.33, durSteps: 2.2, accent: true},
  35: {freq: 659.25, durSteps: 1.6},
  37: {freq: 698.46, durSteps: 1.8},
  39: {freq: 880.0, durSteps: 2.6, accent: true},
  42: {freq: 783.99, durSteps: 2.2},
  45: {freq: 659.25, durSteps: 2.4},

  48: {freq: 587.33, durSteps: 2.0},
  50: {freq: 659.25, durSteps: 2.0, accent: true},
  52: {freq: 783.99, durSteps: 2.4},
  55: {freq: 987.77, durSteps: 3.4, accent: true},
  59: {freq: 880.0, durSteps: 2.2},
  62: {freq: 783.99, durSteps: 1.8},
};

// Track 02 Lead (Em7 -> Cmaj7 -> Am9 -> B7): Upbeat Electro-Funk Lead
const TRACK2_LEAD_EVENTS: Record<number, LeadEvent> = {
  0: {freq: 659.25, durSteps: 1.8, accent: true}, // E5
  2: {freq: 783.99, durSteps: 1.6}, // G5
  4: {freq: 987.77, durSteps: 2.2, accent: true}, // B5
  7: {freq: 783.99, durSteps: 1.5}, // G5
  10: {freq: 659.25, durSteps: 2.0}, // E5
  13: {freq: 587.33, durSteps: 1.8}, // D5

  16: {freq: 523.25, durSteps: 2.2, accent: true}, // C5
  19: {freq: 659.25, durSteps: 1.8}, // E5
  22: {freq: 783.99, durSteps: 2.6, accent: true}, // G5
  26: {freq: 987.77, durSteps: 2.0}, // B5
  29: {freq: 783.99, durSteps: 1.8}, // G5

  32: {freq: 880.0, durSteps: 2.0, accent: true}, // A5
  35: {freq: 783.99, durSteps: 1.6}, // G5
  38: {freq: 659.25, durSteps: 2.2}, // E5
  41: {freq: 523.25, durSteps: 1.8}, // C5
  44: {freq: 659.25, durSteps: 2.4, accent: true}, // E5

  48: {freq: 622.25, durSteps: 2.2, accent: true}, // D#5
  51: {freq: 739.99, durSteps: 2.0}, // F#5
  54: {freq: 987.77, durSteps: 3.0, accent: true}, // B5
  59: {freq: 880.0, durSteps: 1.8}, // A5
  62: {freq: 739.99, durSteps: 1.6}, // F#5
};

// Track 03 Bell Melody (Dm9 -> Bbmaj7 -> Gm7 -> A7sus4): Dreamy Sunset Chimes
const TRACK3_BELL_EVENTS: Record<number, LeadEvent> = {
  0: {freq: 587.33, durSteps: 3.6, accent: true}, // D5
  4: {freq: 659.25, durSteps: 2.8}, // E5
  8: {freq: 880.0, durSteps: 3.8, accent: true}, // A5
  12: {freq: 698.46, durSteps: 3.2}, // F5

  16: {freq: 587.33, durSteps: 3.4, accent: true}, // D5
  20: {freq: 698.46, durSteps: 3.0}, // F5
  24: {freq: 932.33, durSteps: 3.8, accent: true}, // Bb5
  28: {freq: 880.0, durSteps: 3.2}, // A5

  32: {freq: 783.99, durSteps: 3.4, accent: true}, // G5
  36: {freq: 698.46, durSteps: 2.8}, // F5
  40: {freq: 587.33, durSteps: 3.6}, // D5
  44: {freq: 466.16, durSteps: 3.2, accent: true}, // Bb4

  48: {freq: 440.0, durSteps: 3.6, accent: true}, // A4
  52: {freq: 587.33, durSteps: 3.0}, // D5
  56: {freq: 659.25, durSteps: 3.8, accent: true}, // E5
  60: {freq: 783.99, durSteps: 3.4}, // G5
};

class Protocol1987AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private activeTrackIndex: Dev87TrackIndex = 0;
  private playing = false;
  private discoMuted = false;
  private schedulerId: number | null = null;
  private songStartCtxTime = 0;
  private hasCtxSongAnchor = false;
  private fallbackStartPerfMs = 0;
  private nextStepCtxTime = 0;
  private currentStep = 0;
  private isPausedState = false;
  private pausedAtSongTimeSec = 0;
  private lastSongTimeSec = 0;

  private getActiveBeatSec(): number {
    const info = DEV87_JUKEBOX_TRACKS[this.activeTrackIndex] ?? DEV87_JUKEBOX_TRACKS[0];
    return 60 / info.bpm;
  }

  private getActiveStepSec(): number {
    return this.getActiveBeatSec() / 4;
  }

  public getCurrentTrackInfo(): Dev87JukeboxTrackInfo {
    return DEV87_JUKEBOX_TRACKS[this.activeTrackIndex] ?? DEV87_JUKEBOX_TRACKS[0];
  }

  public setTrack(trackIndex: Dev87TrackIndex): Dev87JukeboxTrackInfo {
    const clampedIdx = (
      trackIndex === 1 ? 1 : trackIndex === 2 ? 2 : 0
    ) as Dev87TrackIndex;
    if (clampedIdx === this.activeTrackIndex) {
      return this.getCurrentTrackInfo();
    }

    const prevBeatInfo = this.playing
      ? this.getBeatInfo()
      : {songTime: 0, beatIndex: 0, beatPhase: 0, barIndex: 0};
    const continuousBeat = prevBeatInfo.beatIndex + prevBeatInfo.beatPhase;

    this.activeTrackIndex = clampedIdx;
    const nextStepSec = this.getActiveStepSec();
    const nextBeatSec = this.getActiveBeatSec();
    const reAnchoredSongTime = Math.max(0, continuousBeat * nextBeatSec);

    if (this.playing) {
      const perfNow =
        typeof performance !== 'undefined' ? performance.now() : Date.now();
      this.fallbackStartPerfMs = perfNow - reAnchoredSongTime * 1000;
      this.currentStep = Math.floor(reAnchoredSongTime / nextStepSec);
      this.pausedAtSongTimeSec = reAnchoredSongTime;
      this.lastSongTimeSec = reAnchoredSongTime;

      if (this.ctx && this.hasCtxSongAnchor) {
        const now = this.ctx.currentTime;
        this.songStartCtxTime = now - reAnchoredSongTime;
        this.nextStepCtxTime = now + 0.02;
      }
      this.tickScheduler();
    }

    return this.getCurrentTrackInfo();
  }

  public nextTrack(): Dev87JukeboxTrackInfo {
    const nextIdx = ((this.activeTrackIndex + 1) %
      DEV87_JUKEBOX_TRACKS.length) as Dev87TrackIndex;
    return this.setTrack(nextIdx);
  }

  private ensureMasterBus(): {
    ctx: AudioContext;
    master: GainNode;
  } | null {
    const bus = gameAudio.getMusicBus();
    if (!bus) return null;
    const {ctx, out, now} = bus;

    if (this.ctx !== ctx || !this.masterGain) {
      this.ctx = ctx;
      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(
        this.discoMuted ? 0.0001 : 0.88,
        now,
      );
      this.masterGain.connect(out);

      const len = Math.max(1, Math.floor(ctx.sampleRate * 0.5));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    return {ctx, master: this.masterGain};
  }

  public start(): void {
    if (this.playing) return;
    gameAudio.ensureUnlocked();
    const bus = this.ensureMasterBus();
    const perfNow =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.fallbackStartPerfMs = perfNow;
    this.playing = true;
    this.currentStep = 0;
    this.pausedAtSongTimeSec = 0;
    this.lastSongTimeSec = 0;
    this.isPausedState = gameAudio.isPaused();

    if (bus) {
      const {ctx, master} = bus;
      const now = ctx.currentTime;
      this.songStartCtxTime = now;
      this.hasCtxSongAnchor = true;
      this.nextStepCtxTime = now + 0.02;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(this.discoMuted ? 0.0001 : 0.88, now);
    } else {
      this.songStartCtxTime = 0;
      this.hasCtxSongAnchor = false;
      this.nextStepCtxTime = 0;
    }

    if (typeof window !== 'undefined' && this.schedulerId === null) {
      this.schedulerId = window.setInterval(() => {
        this.tickScheduler();
      }, 25);
    }
    this.tickScheduler();
  }

  public stop(): void {
    this.playing = false;
    this.hasCtxSongAnchor = false;
    this.isPausedState = false;
    this.pausedAtSongTimeSec = 0;
    this.lastSongTimeSec = 0;
    if (this.schedulerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.ctx && this.masterGain && this.ctx.state !== 'closed') {
      const now = this.ctx.currentTime;
      try {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(
          Math.max(0.0001, this.masterGain.gain.value),
          now,
        );
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.08);
      } catch {
        // Ignore fadeout errors
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.discoMuted = Boolean(muted);
    if (this.ctx && this.masterGain && this.ctx.state !== 'closed') {
      const now = this.ctx.currentTime;
      const target = this.discoMuted ? 0.0001 : 0.88;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(0.0001, this.masterGain.gain.value),
        now,
      );
      this.masterGain.gain.linearRampToValueAtTime(target, now + 0.04);
    }
  }

  public setDiscoMuted(muted: boolean): void {
    this.setMuted(muted);
  }

  public isMuted(): boolean {
    return (
      this.discoMuted ||
      gameAudio.isBgmMuted() ||
      gameAudio.isMasterMuted()
    );
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  private syncPauseState(): boolean {
    if (!this.playing) return false;
    const pausedNow = gameAudio.isPaused();
    const perfNow =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    const stepSec = this.getActiveStepSec();

    if (pausedNow && !this.isPausedState) {
      const candidate =
        this.ctx && this.hasCtxSongAnchor
          ? Math.max(0, this.ctx.currentTime - this.songStartCtxTime)
          : Math.max(0, (perfNow - this.fallbackStartPerfMs) / 1000);
      this.pausedAtSongTimeSec = Math.max(this.lastSongTimeSec, candidate);
      this.isPausedState = true;
    } else if (!pausedNow && this.isPausedState) {
      this.isPausedState = false;
      this.fallbackStartPerfMs = perfNow - this.pausedAtSongTimeSec * 1000;
      if (this.ctx && this.hasCtxSongAnchor) {
        this.songStartCtxTime =
          this.ctx.currentTime - this.pausedAtSongTimeSec;
        this.nextStepCtxTime = this.ctx.currentTime + 0.02;
      }
      this.currentStep = Math.floor(this.pausedAtSongTimeSec / stepSec);
      this.lastSongTimeSec = this.pausedAtSongTimeSec;
    }

    return this.isPausedState;
  }

  public getSongTimeSec(): number {
    if (!this.playing) return 0;
    if (this.syncPauseState()) {
      return this.pausedAtSongTimeSec;
    }
    let liveTime: number;
    if (this.ctx && this.ctx.state === 'running' && this.hasCtxSongAnchor) {
      liveTime = Math.max(0, this.ctx.currentTime - this.songStartCtxTime);
    } else {
      const perfNow =
        typeof performance !== 'undefined' ? performance.now() : Date.now();
      liveTime = Math.max(0, (perfNow - this.fallbackStartPerfMs) / 1000);
    }
    this.lastSongTimeSec = liveTime;
    return liveTime;
  }

  public getBeatInfo(): Protocol1987BeatInfo {
    const songTime = this.getSongTimeSec();
    const beatSec = this.getActiveBeatSec();
    const totalBeats = songTime / beatSec;
    const beatIndex = Math.floor(totalBeats);
    const beatPhase = totalBeats - beatIndex;
    const barIndex = Math.floor(beatIndex / 4);
    return {
      songTime,
      beatIndex,
      beatPhase,
      barIndex,
    };
  }

  public getSectionForBeat(beatIndex: number): Protocol1987SectionDescriptor {
    return resolveSectionForBeat(beatIndex);
  }

  public jumpToBeat(targetBeat: number): Protocol1987SectionDescriptor {
    const wrappedBeat = wrapProtocol1987Beat(targetBeat);
    const beatSec = this.getActiveBeatSec();
    const targetSongTime = wrappedBeat * beatSec;
    const targetStep = Math.round(wrappedBeat * 4);

    if (!this.playing) {
      this.start();
    }

    const perfNow =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.fallbackStartPerfMs = perfNow - targetSongTime * 1000;
    this.currentStep = targetStep;
    this.pausedAtSongTimeSec = targetSongTime;
    this.lastSongTimeSec = targetSongTime;
    this.isPausedState = gameAudio.isPaused();

    const bus = this.ensureMasterBus();
    if (bus) {
      const {ctx, master} = bus;
      const now = ctx.currentTime;
      this.songStartCtxTime = now - targetSongTime;
      this.hasCtxSongAnchor = true;
      this.nextStepCtxTime = now + 0.01;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(this.discoMuted ? 0.0001 : 0.88, now);
    } else {
      this.songStartCtxTime = 0;
      this.hasCtxSongAnchor = false;
      this.nextStepCtxTime = 0;
    }

    this.tickScheduler();
    return resolveSectionForBeat(wrappedBeat);
  }

  public getEqualizerBars(outBars: number[], barCount = 16): number[] {
    const count = Math.max(1, Math.floor(barCount));
    outBars.length = count;
    if (!this.playing || this.isMuted()) {
      for (let i = 0; i < count; i++) {
        outBars[i] = 0.15;
      }
      return outBars;
    }

    const songTime = this.getSongTimeSec();
    const beatSec = this.getActiveBeatSec();
    const stepSec = this.getActiveStepSec();
    const totalSteps = songTime / stepSec;
    const absStep = Math.floor(totalSteps);
    const stepFrac = totalSteps - absStep;
    const stepInBar = ((absStep % 16) + 16) % 16;
    const stepInPhrase = ((absStep % 64) + 64) % 64;
    const barIn4 = ((Math.floor(absStep / 16) % 4) + 4) % 4;

    const beatIndex = Math.floor(songTime / beatSec);
    const section = resolveSectionForBeat(beatIndex);
    const sectionEnergy = SECTION_ENERGY_MULT[section.id];

    const isBreakdown = section.id === 'BASSLINE_BREAKDOWN';
    const hasKick =
      (!isBreakdown &&
        (stepInBar === 0 ||
          stepInBar === 4 ||
          stepInBar === 8 ||
          stepInBar === 12 ||
          (barIn4 % 2 === 1 && stepInBar === 14))) ||
      (isBreakdown && (stepInBar === 0 || stepInBar === 8));
    const hasSnare =
      !isBreakdown &&
      (stepInBar === 4 ||
        stepInBar === 12 ||
        (barIn4 === 3 && (stepInBar === 14 || stepInBar === 15)));
    const hasOpenHat = stepInBar % 4 === 2;
    const hasClosedHat =
      this.activeTrackIndex === 1 ? true : stepInBar % 2 === 1;
    const bassPat =
      this.activeTrackIndex === 1
        ? FUNK_SLAP_PATTERN
        : this.activeTrackIndex === 2
          ? LOUNGE_BASS_PATTERN
          : BASS_PATTERN;
    const bassMode = bassPat[stepInBar];
    const hasStab =
      section.id !== 'INTRO_GROOVE' &&
      !isBreakdown &&
      CHORD_STAB_STEPS.has(stepInBar);
    const hookEv =
      this.activeTrackIndex === 1
        ? TRACK2_LEAD_EVENTS[stepInPhrase]
        : this.activeTrackIndex === 2
          ? TRACK3_BELL_EVENTS[stepInPhrase]
          : section.id === 'SYNTH_SOLO'
            ? SYNTH_SOLO_EVENTS[stepInPhrase]
            : section.id === 'MIDNIGHT_CHORUS' ||
                section.id === 'GRAND_FINALE' ||
                section.id === 'NEON_VERSE'
              ? BRASS_HOOK_EVENTS[stepInPhrase]
              : undefined;

    const decayFast = Math.exp(-stepFrac * 3.5);
    const decaySlow = Math.exp(-stepFrac * 1.9);
    const kickEnv = hasKick ? 0.58 * decayFast : 0.14 * (1 - stepFrac * 0.4);
    const snareEnv = hasSnare
      ? 0.52 * decayFast
      : 0.09 * (1 - stepFrac * 0.35);
    const hatEnv = hasOpenHat
      ? 0.46 * decayFast
      : hasClosedHat
        ? 0.28 * decayFast
        : 0.08;
    const bassEnv = bassMode
      ? (bassMode === 'octave' ? 0.52 : 0.44) * decaySlow
      : 0.14;
    const stabEnv = hasStab ? 0.5 * decaySlow : 0.14;
    const melEnv = hookEv ? (hookEv.accent ? 0.6 : 0.44) * decaySlow : 0.18;
    const melBand = hookEv
      ? clamp(
          Math.floor(((hookEv.freq - 320) / 720) * (count * 0.35)) +
            Math.floor(count * 0.5),
          Math.floor(count * 0.45),
          count - 2,
        )
      : -1;

    const peakFloor =
      section.id === 'SYNTH_SOLO' || section.id === 'GRAND_FINALE' ? 0.24 : 0.0;
    const denom = Math.max(1, count - 1);

    for (let i = 0; i < count; i++) {
      const norm = i / denom;
      const wave =
        0.09 +
        0.08 * Math.sin(songTime * 11.8 + i * 0.62 + stepInBar * 0.35);
      let bandEnergy = wave + peakFloor;
      if (norm <= 0.22) {
        bandEnergy += kickEnv * (1.0 - norm * 0.45) + bassEnv * 0.42;
      } else if (norm <= 0.48) {
        bandEnergy += bassEnv * 0.68 + snareEnv * 0.52 + stabEnv * 0.38;
      } else if (norm <= 0.8) {
        bandEnergy +=
          stabEnv * 0.55 +
          melEnv * (i === melBand ? 0.76 : 0.44) +
          snareEnv * 0.34;
      } else {
        bandEnergy += hatEnv * 0.8 + snareEnv * 0.46 + melEnv * 0.3;
      }

      if (section.id === 'SYNTH_SOLO' || section.id === 'GRAND_FINALE') {
        bandEnergy += 0.12 * Math.abs(Math.sin(songTime * 7.2 + i * 0.45));
      }

      outBars[i] = clamp(0.15 + bandEnergy * sectionEnergy * 0.78, 0.15, 1.0);
    }

    return outBars;
  }

  public playRelayChime(stage: 1 | 2 | 3): void {
    gameAudio.ensureUnlocked();
    const sfxBus = gameAudio.getSpatialBus();
    const musicBus = sfxBus ? null : gameAudio.getMusicBus();
    const ctx = sfxBus?.ctx ?? musicBus?.ctx;
    const out = sfxBus?.out ?? musicBus?.out;
    const now = sfxBus?.now ?? musicBus?.now ?? 0;
    if (!ctx || !out) return;

    const arps: Record<1 | 2 | 3, readonly number[]> = {
      1: [440.0, 523.25, 659.25, 880.0],
      2: [349.23, 440.0, 523.25, 698.46],
      3: [440.0, 523.25, 659.25, 783.99, 1046.5],
    };
    const notes = arps[stage];

    for (let i = 0; i < notes.length; i++) {
      const at = now + i * 0.055;
      const dur = i === notes.length - 1 ? 0.34 : 0.14;
      const freq = notes[i];

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc2.type = 'square';
      osc1.frequency.setValueAtTime(freq, at);
      osc2.frequency.setValueAtTime(freq, at);
      osc2.detune.setValueAtTime(6, at);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(4200, at);
      lp.frequency.exponentialRampToValueAtTime(1400, at + dur);

      const g = ctx.createGain();
      const peak = stage === 3 ? 0.11 : 0.09;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(peak, at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.35, at);

      osc1.connect(lp);
      osc2.connect(g2);
      g2.connect(lp);
      lp.connect(g);
      g.connect(out);

      osc1.start(at);
      osc2.start(at);
      osc1.stop(at + dur + 0.02);
      osc2.stop(at + dur + 0.02);
    }
  }

  private tickScheduler(): void {
    if (!this.playing) return;
    if (this.syncPauseState()) return;

    const bus = this.ensureMasterBus();
    if (!bus) return;
    const {ctx, master} = bus;

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
      return;
    }

    const stepSec = this.getActiveStepSec();

    if (!this.hasCtxSongAnchor) {
      this.songStartCtxTime = ctx.currentTime;
      this.hasCtxSongAnchor = true;
      this.nextStepCtxTime = ctx.currentTime + 0.02;
    }

    if (this.nextStepCtxTime < ctx.currentTime - 0.35) {
      const elapsed = Math.max(0, ctx.currentTime - this.songStartCtxTime);
      this.currentStep = Math.floor(elapsed / stepSec);
      this.nextStepCtxTime = ctx.currentTime + 0.02;
    }

    const scheduleAheadSec = 0.12;
    while (this.nextStepCtxTime < ctx.currentTime + scheduleAheadSec) {
      this.scheduleStep(
        ctx,
        master,
        this.currentStep,
        this.nextStepCtxTime,
        stepSec,
      );
      this.nextStepCtxTime += stepSec;
      this.currentStep += 1;
    }
  }

  private scheduleStep(
    ctx: AudioContext,
    out: GainNode,
    absStep: number,
    at: number,
    stepSec: number,
  ): void {
    if (
      this.discoMuted ||
      gameAudio.isBgmMuted() ||
      gameAudio.isMasterMuted()
    ) {
      return;
    }

    if (this.activeTrackIndex === 1) {
      this.scheduleTrack2NeonShiba(ctx, out, absStep, at, stepSec);
      return;
    }
    if (this.activeTrackIndex === 2) {
      this.scheduleTrack3CyberLounge(ctx, out, absStep, at, stepSec);
      return;
    }
    this.scheduleTrack1MidnightGroove(ctx, out, absStep, at, stepSec);
  }

  // TRACK 01 • SECTOR-09 MIDNIGHT GROOVE (118 BPM)
  private scheduleTrack1MidnightGroove(
    ctx: AudioContext,
    out: GainNode,
    absStep: number,
    at: number,
    stepSec: number,
  ): void {
    const beatInLoop = Math.floor(absStep / 4) % 128;
    const section = resolveSectionForBeat(beatInLoop);
    const stepInPhrase = absStep % 64;
    const stepInBar = absStep % 16;
    const barIn4 = Math.floor(absStep / 16) % 4;
    const prog = TRACK1_CHORDS[barIn4];

    const isIntro = section.id === 'INTRO_GROOVE';
    const isBreakdown = section.id === 'BASSLINE_BREAKDOWN';
    const isChorus =
      section.id === 'MIDNIGHT_CHORUS' || section.id === 'GRAND_FINALE';
    const isSolo = section.id === 'SYNTH_SOLO';

    if (isBreakdown) {
      if (stepInBar === 0 || stepInBar === 8) {
        this.playNuDiscoKick(ctx, out, at, 0.21);
      }
    } else if (
      stepInBar === 0 ||
      stepInBar === 4 ||
      stepInBar === 8 ||
      stepInBar === 12 ||
      (barIn4 % 2 === 1 && stepInBar === 14)
    ) {
      this.playNuDiscoKick(ctx, out, at, stepInBar === 14 ? 0.2 : 0.29);
    }

    if (!isBreakdown) {
      if (stepInBar === 4 || stepInBar === 12) {
        this.play80sGatedSnare(ctx, out, at, isIntro ? 0.13 : 0.185);
      } else if (barIn4 === 3 && (stepInBar === 14 || stepInBar === 15)) {
        this.play80sGatedSnare(ctx, out, at, 0.115);
      }
    }

    if (stepInBar % 4 === 2) {
      const openGain = isIntro ? 0.04 : isBreakdown ? 0.048 : 0.068;
      this.playOpenHiHat(ctx, out, at, openGain);
    } else if (stepInBar % 2 === 1 || isChorus || isSolo) {
      const closedGain = stepInBar % 2 === 1 ? 0.036 : 0.022;
      this.playClosedHiHat(ctx, out, at, closedGain);
    }

    const bassMode = BASS_PATTERN[stepInBar];
    if (bassMode) {
      const bassFreq =
        bassMode === 'octave'
          ? prog.bassRoot * 2
          : bassMode === 'fifth'
            ? prog.bassRoot * 1.5
            : bassMode === 'seventh'
              ? prog.bassRoot * 1.7818
              : prog.bassRoot;
      this.playOctaveDiscoBass(
        ctx,
        out,
        at,
        bassFreq,
        stepSec * (isBreakdown ? 1.45 : 1.25),
        isBreakdown ? 0.175 : 0.15,
      );
    }

    if (stepInBar === 0) {
      const padPeak = isBreakdown ? 0.068 : isIntro ? 0.045 : 0.056;
      this.playWarmAnalogPadSwell(
        ctx,
        out,
        at,
        prog.chord,
        stepSec * 15.2,
        padPeak,
      );
    }

    const arpIdx = ARP_PATTERN[stepInBar];
    if (arpIdx !== null && (isIntro || isChorus || isBreakdown || isSolo)) {
      const arpFreq = prog.arpPool[arpIdx % prog.arpPool.length];
      const arpGain = isIntro
        ? 0.056
        : isBreakdown
          ? 0.052
          : isChorus
            ? 0.048
            : 0.04;
      this.playNuDiscoArpPluck(ctx, out, at, arpFreq, stepSec * 1.35, arpGain);
    }

    if (!isIntro && !isBreakdown && CHORD_STAB_STEPS.has(stepInBar)) {
      const stabDur =
        stepInBar === 14 ? stepSec * 1.8 : stepSec * 2.5;
      this.playSynthBrassChordStab(
        ctx,
        out,
        at,
        prog.chord,
        stabDur,
        isChorus ? 0.066 : 0.05,
      );
    }

    if (isSolo) {
      const soloEv = SYNTH_SOLO_EVENTS[stepInPhrase];
      if (soloEv) {
        this.playLeadSynthNote(
          ctx,
          out,
          at,
          soloEv.freq,
          stepSec * soloEv.durSteps,
          Boolean(soloEv.accent),
          0.11,
        );
      }
    } else if (
      section.id === 'NEON_VERSE' ||
      section.id === 'MIDNIGHT_CHORUS' ||
      section.id === 'GRAND_FINALE'
    ) {
      const hookEv = BRASS_HOOK_EVENTS[stepInPhrase];
      if (hookEv) {
        const peak =
          section.id === 'GRAND_FINALE'
            ? 0.112
            : section.id === 'MIDNIGHT_CHORUS'
              ? 0.104
              : 0.078;
        this.playLeadSynthNote(
          ctx,
          out,
          at,
          hookEv.freq,
          stepSec * hookEv.durSteps,
          Boolean(hookEv.accent),
          peak,
        );
      }
    }
  }

  // TRACK 02 • NEON SHIBA FUNK (124 BPM) — Em7 -> Cmaj7 -> Am9 -> B7
  private scheduleTrack2NeonShiba(
    ctx: AudioContext,
    out: GainNode,
    absStep: number,
    at: number,
    stepSec: number,
  ): void {
    const beatInLoop = Math.floor(absStep / 4) % 128;
    const section = resolveSectionForBeat(beatInLoop);
    const stepInPhrase = absStep % 64;
    const stepInBar = absStep % 16;
    const barIn4 = Math.floor(absStep / 16) % 4;
    const prog = TRACK2_CHORDS[barIn4];

    const isBreakdown = section.id === 'BASSLINE_BREAKDOWN';
    const isHigh =
      section.id === 'MIDNIGHT_CHORUS' ||
      section.id === 'SYNTH_SOLO' ||
      section.id === 'GRAND_FINALE';

    // Tight punchy four-on-the-floor kick with funky syncopated ghost on step 10
    if (
      stepInBar === 0 ||
      stepInBar === 4 ||
      stepInBar === 8 ||
      stepInBar === 12 ||
      (!isBreakdown && stepInBar === 10 && barIn4 % 2 === 1)
    ) {
      this.playNuDiscoKick(ctx, out, at, stepInBar === 10 ? 0.18 : 0.28);
    }

    // Crisp funky snare + clap on beats 2 & 4
    if (!isBreakdown && (stepInBar === 4 || stepInBar === 12)) {
      this.play80sGatedSnare(ctx, out, at, 0.175);
    } else if (!isBreakdown && barIn4 === 3 && stepInBar === 14) {
      this.play80sGatedSnare(ctx, out, at, 0.11);
    }

    // Snappy 16th hi-hat groove (every 16th note!)
    if (stepInBar % 4 === 2) {
      this.playOpenHiHat(ctx, out, at, 0.058);
    } else {
      const closedGain = stepInBar % 2 === 0 ? 0.026 : 0.04;
      this.playClosedHiHat(ctx, out, at, closedGain);
    }

    // Punchy resonant 80s electro-funk slap-bass synth
    const slapMode = FUNK_SLAP_PATTERN[stepInBar];
    if (slapMode) {
      const bassFreq =
        slapMode === 'octave'
          ? prog.bassRoot * 2
          : slapMode === 'fifth'
            ? prog.bassRoot * 1.4983
            : slapMode === 'seventh'
              ? prog.bassRoot * 1.7818
              : prog.bassRoot;
      this.playElectroFunkSlapBass(
        ctx,
        out,
        at,
        bassFreq,
        stepSec * (slapMode === 'octave' ? 0.95 : 1.15),
        slapMode === 'octave' ? 0.165 : 0.15,
      );
    }

    // Playful 16th-note chiptune arpeggio pulse
    const chipIdx = FUNK_CHIPTUNE_ARP_PATTERN[stepInBar];
    const chipFreq = prog.arpPool[chipIdx % prog.arpPool.length];
    this.playChiptuneArpPluck(
      ctx,
      out,
      at,
      chipFreq,
      stepSec * 0.85,
      isBreakdown ? 0.055 : isHigh ? 0.048 : 0.042,
    );

    // Funky synth chord stabs on offbeats
    if (!isBreakdown && (stepInBar === 2 || stepInBar === 6 || stepInBar === 11)) {
      this.playSynthBrassChordStab(
        ctx,
        out,
        at,
        prog.chord,
        stepSec * 1.4,
        0.048,
      );
    }

    // Upbeat electro-funk lead melody
    if (section.id !== 'INTRO_GROOVE' && section.id !== 'BASSLINE_BREAKDOWN') {
      const leadEv = TRACK2_LEAD_EVENTS[stepInPhrase];
      if (leadEv) {
        this.playLeadSynthNote(
          ctx,
          out,
          at,
          leadEv.freq,
          stepSec * leadEv.durSteps,
          Boolean(leadEv.accent),
          isHigh ? 0.095 : 0.078,
        );
      }
    }
  }

  // TRACK 03 • CYBER LOUNGE SUNSET (112 BPM) — Dm9 -> Bbmaj7 -> Gm7 -> A7sus4
  private scheduleTrack3CyberLounge(
    ctx: AudioContext,
    out: GainNode,
    absStep: number,
    at: number,
    stepSec: number,
  ): void {
    const beatInLoop = Math.floor(absStep / 4) % 128;
    const section = resolveSectionForBeat(beatInLoop);
    const stepInPhrase = absStep % 64;
    const stepInBar = absStep % 16;
    const barIn4 = Math.floor(absStep / 16) % 4;
    const prog = TRACK3_CHORDS[barIn4];

    const isBreakdown = section.id === 'BASSLINE_BREAKDOWN';
    const isChorus =
      section.id === 'MIDNIGHT_CHORUS' || section.id === 'GRAND_FINALE';

    // Warm laid-back 112 BPM pulse kick
    if (
      stepInBar === 0 ||
      (!isBreakdown && (stepInBar === 4 || stepInBar === 8 || stepInBar === 12)) ||
      (isBreakdown && stepInBar === 8)
    ) {
      this.playNuDiscoKick(ctx, out, at, 0.24);
    }

    // Soft velvety retro snare on beats 2 & 4
    if (!isBreakdown && (stepInBar === 4 || stepInBar === 12)) {
      this.play80sGatedSnare(ctx, out, at, 0.125);
    }

    // Gentle shimmering hats
    if (stepInBar % 4 === 2) {
      this.playOpenHiHat(ctx, out, at, 0.044);
    } else if (stepInBar % 2 === 1) {
      this.playClosedHiHat(ctx, out, at, 0.024);
    }

    // Groovy dual-oscillator analog bassline
    const loungeMode = LOUNGE_BASS_PATTERN[stepInBar];
    if (loungeMode) {
      const bassFreq =
        loungeMode === 'octave'
          ? prog.bassRoot * 2
          : loungeMode === 'fifth'
            ? prog.bassRoot * 1.4983
            : loungeMode === 'seventh'
              ? prog.bassRoot * 1.7818
              : prog.bassRoot;
      this.playOctaveDiscoBass(
        ctx,
        out,
        at,
        bassFreq,
        stepSec * 1.85,
        0.145,
      );
    }

    // Lush warm retro-wave analog pads on bar downbeats
    if (stepInBar === 0) {
      this.playWarmAnalogPadSwell(
        ctx,
        out,
        at,
        prog.chord,
        stepSec * 15.6,
        isBreakdown ? 0.082 : 0.07,
      );
    }

    // Soft sunset arp shimmer
    const arpIdx = ARP_PATTERN[stepInBar];
    if (arpIdx !== null && stepInBar % 2 === 0) {
      const arpFreq = prog.arpPool[arpIdx % prog.arpPool.length];
      this.playNuDiscoArpPluck(
        ctx,
        out,
        at,
        arpFreq,
        stepSec * 1.7,
        0.036,
      );
    }

    // Dreamy sine + triangle harmonic bell chime melody
    const bellEv = TRACK3_BELL_EVENTS[stepInPhrase];
    if (bellEv && (section.id !== 'INTRO_GROOVE' || stepInPhrase % 16 === 0)) {
      this.playDreamyBellChime(
        ctx,
        out,
        at,
        bellEv.freq,
        stepSec * bellEv.durSteps,
        isChorus ? 0.105 : 0.088,
      );
    }
  }

  private playNuDiscoKick(
    ctx: AudioContext,
    out: GainNode,
    at: number,
    peakGain: number,
  ): void {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(138, at);
    osc.frequency.exponentialRampToValueAtTime(42, at + 0.125);

    const g = ctx.createGain();
    g.gain.setValueAtTime(peakGain, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.17);

    osc.connect(g);
    g.connect(out);
    osc.start(at);
    osc.stop(at + 0.19);
  }

  private play80sGatedSnare(
    ctx: AudioContext,
    out: GainNode,
    at: number,
    peakGain: number,
  ): void {
    const bodyOsc = ctx.createOscillator();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(192, at);
    bodyOsc.frequency.exponentialRampToValueAtTime(108, at + 0.08);
    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(peakGain * 0.72, at);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.11);
    bodyOsc.connect(bodyGain);
    bodyGain.connect(out);
    bodyOsc.start(at);
    bodyOsc.stop(at + 0.13);

    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1950, at);
      bp.Q.setValueAtTime(1.1, at);

      const ng = ctx.createGain();
      ng.gain.setValueAtTime(peakGain, at);
      ng.gain.setValueAtTime(peakGain * 0.85, at + 0.06);
      ng.gain.exponentialRampToValueAtTime(0.0001, at + 0.12);

      src.connect(bp);
      bp.connect(ng);
      ng.connect(out);
      src.start(at);
      src.stop(at + 0.14);
    }
  }

  private playClosedHiHat(
    ctx: AudioContext,
    out: GainNode,
    at: number,
    peakGain: number,
  ): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(8200, at);

    const g = ctx.createGain();
    g.gain.setValueAtTime(peakGain, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.038);

    src.connect(hp);
    hp.connect(g);
    g.connect(out);
    src.start(at);
    src.stop(at + 0.05);
  }

  private playOpenHiHat(
    ctx: AudioContext,
    out: GainNode,
    at: number,
    peakGain: number,
  ): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, at);

    const g = ctx.createGain();
    g.gain.setValueAtTime(peakGain, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.115);

    src.connect(hp);
    hp.connect(g);
    g.connect(out);
    src.start(at);
    src.stop(at + 0.13);
  }

  private playOctaveDiscoBass(
    ctx: AudioContext,
    out: GainNode,
    at: number,
    freq: number,
    dur: number,
    peakGain: number,
  ): void {
    const oscSaw = ctx.createOscillator();
    oscSaw.type = 'sawtooth';
    oscSaw.frequency.setValueAtTime(freq, at);

    const oscSub = ctx.createOscillator();
    oscSub.type = 'sine';
    oscSub.frequency.setValueAtTime(freq, at);

    const subMix = ctx.createGain();
    subMix.gain.setValueAtTime(0.65, at);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.setValueAtTime(3.2, at);
    lp.frequency.setValueAtTime(1480, at);
    lp.frequency.exponentialRampToValueAtTime(220, at + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peakGain, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

    oscSaw.connect(lp);
    lp.connect(g);
    oscSub.connect(subMix);
    subMix.connect(g);
    g.connect(out);

    oscSaw.start(at);
    oscSub.start(at);
    oscSaw.stop(at + dur + 0.02);
    oscSub.stop(at + dur + 0.02);
  }

  // Punchy resonant slap-bass synth for Track 02 (Neon Shiba Funk)
  private playElectroFunkSlapBass(
    ctx: AudioContext,
    out: GainNode,
    at: number,
    freq: number,
    dur: number,
    peakGain: number,
  ): void {
    const oscSaw = ctx.createOscillator();
    oscSaw.type = 'sawtooth';
    oscSaw.frequency.setValueAtTime(freq, at);

    const oscSq = ctx.createOscillator();
    oscSq.type = 'square';
    oscSq.frequency.setValueAtTime(freq, at);

    const sqMix = ctx.createGain();
    sqMix.gain.setValueAtTime(0.45, at);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.setValueAtTime(5.6, at);
    lp.frequency.setValueAtTime(2600, at);
    lp.frequency.exponentialRampToValueAtTime(210, at + Math.min(dur, 0.085));

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peakGain, at + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

    oscSaw.connect(lp);
    oscSq.connect(sqMix);
    sqMix.connect(lp);
    lp.connect(g);
    g.connect(out);

    oscSaw.start(at);
    oscSq.start(at);
    oscSaw.stop(at + dur + 0.02);
    oscSq.stop(at + dur + 0.02);
  }

  // Playful chiptune arpeggio pluck for Track 02 (Neon Shiba Funk)
  private playChiptuneArpPluck(
    ctx: AudioContext,
    out: GainNode,
    at: number,
    freq: number,
    dur: number,
    peakGain: number,
  ): void {
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, at);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3800, at);
    lp.frequency.exponentialRampToValueAtTime(1200, at + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peakGain, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

    osc.connect(lp);
    lp.connect(g);
    g.connect(out);
    osc.start(at);
    osc.stop(at + dur + 0.02);
  }

  // Dreamy sine + triangle harmonic bell chime for Track 03 (Cyber Lounge Sunset)
  private playDreamyBellChime(
    ctx: AudioContext,
    out: GainNode,
    at: number,
    freq: number,
    dur: number,
    peakGain: number,
  ): void {
    const oSine = ctx.createOscillator();
    oSine.type = 'sine';
    oSine.frequency.setValueAtTime(freq, at);

    const oTri = ctx.createOscillator();
    oTri.type = 'triangle';
    oTri.frequency.setValueAtTime(freq * 2, at);

    const triTrim = ctx.createGain();
    triTrim.gain.setValueAtTime(0.28, at);
    triTrim.gain.exponentialRampToValueAtTime(0.02, at + dur * 0.65);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peakGain, at + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

    oSine.connect(g);
    oTri.connect(triTrim);
    triTrim.connect(g);
    g.connect(out);

    oSine.start(at);
    oTri.start(at);
    oSine.stop(at + dur + 0.03);
    oTri.stop(at + dur + 0.03);
  }

  private playWarmAnalogPadSwell(
    ctx: AudioContext,
    out: GainNode,
    at: number,
    notes: readonly number[],
    dur: number,
    peakGain: number,
  ): void {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.setValueAtTime(1.2, at);
    lp.frequency.setValueAtTime(420, at);
    lp.frequency.linearRampToValueAtTime(1400, at + dur * 0.48);
    lp.frequency.linearRampToValueAtTime(520, at + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peakGain, at + dur * 0.28);
    g.gain.setValueAtTime(peakGain * 0.86, at + dur * 0.72);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

    lp.connect(g);
    g.connect(out);

    for (let i = 0; i < notes.length; i++) {
      const f = notes[i];
      const oTri = ctx.createOscillator();
      oTri.type = 'triangle';
      oTri.frequency.setValueAtTime(f, at);
      oTri.detune.setValueAtTime(-7, at);

      const oSaw = ctx.createOscillator();
      oSaw.type = 'sawtooth';
      oSaw.frequency.setValueAtTime(f, at);
      oSaw.detune.setValueAtTime(7, at);

      const sawTrim = ctx.createGain();
      sawTrim.gain.setValueAtTime(0.32, at);

      oTri.connect(lp);
      oSaw.connect(sawTrim);
      sawTrim.connect(lp);

      oTri.start(at);
      oSaw.start(at);
      oTri.stop(at + dur + 0.04);
      oSaw.stop(at + dur + 0.04);
    }
  }

  private playNuDiscoArpPluck(
    ctx: AudioContext,
    out: GainNode,
    at: number,
    freq: number,
    dur: number,
    peakGain: number,
  ): void {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, at);

    const oscChorus = ctx.createOscillator();
    oscChorus.type = 'sawtooth';
    oscChorus.frequency.setValueAtTime(freq, at);
    oscChorus.detune.setValueAtTime(8, at);

    const chorusMix = ctx.createGain();
    chorusMix.gain.setValueAtTime(0.38, at);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3400, at);
    lp.frequency.exponentialRampToValueAtTime(920, at + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peakGain, at + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

    osc.connect(lp);
    oscChorus.connect(chorusMix);
    chorusMix.connect(lp);
    lp.connect(g);
    g.connect(out);

    osc.start(at);
    oscChorus.start(at);
    osc.stop(at + dur + 0.02);
    oscChorus.stop(at + dur + 0.02);
  }

  private playSynthBrassChordStab(
    ctx: AudioContext,
    out: GainNode,
    at: number,
    notes: readonly number[],
    dur: number,
    peakGain: number,
  ): void {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.setValueAtTime(1.5, at);
    lp.frequency.setValueAtTime(3100, at);
    lp.frequency.exponentialRampToValueAtTime(960, at + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peakGain, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

    lp.connect(g);
    g.connect(out);

    for (let i = 0; i < notes.length; i++) {
      const f = notes[i];
      const o1 = ctx.createOscillator();
      o1.type = 'sawtooth';
      o1.frequency.setValueAtTime(f, at);
      o1.detune.setValueAtTime(-6, at);

      const o2 = ctx.createOscillator();
      o2.type = 'triangle';
      o2.frequency.setValueAtTime(f, at);
      o2.detune.setValueAtTime(6, at);

      o1.connect(lp);
      o2.connect(lp);
      o1.start(at);
      o2.start(at);
      o1.stop(at + dur + 0.02);
      o2.stop(at + dur + 0.02);
    }
  }

  private playLeadSynthNote(
    ctx: AudioContext,
    out: GainNode,
    at: number,
    freq: number,
    dur: number,
    accent: boolean,
    basePeak: number,
  ): void {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.setValueAtTime(2.0, at);
    lp.frequency.setValueAtTime(accent ? 4600 : 3400, at);
    lp.frequency.exponentialRampToValueAtTime(1450, at + dur);

    const g = ctx.createGain();
    const peak = accent ? basePeak * 1.12 : basePeak * 0.88;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peak, at + 0.016);
    g.gain.setValueAtTime(peak * 0.8, at + dur * 0.68);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

    const oSawA = ctx.createOscillator();
    oSawA.type = 'sawtooth';
    oSawA.frequency.setValueAtTime(freq, at);
    oSawA.detune.setValueAtTime(-7, at);

    const oTriB = ctx.createOscillator();
    oTriB.type = 'triangle';
    oTriB.frequency.setValueAtTime(freq, at);
    oTriB.detune.setValueAtTime(7, at);

    const sawTrim = ctx.createGain();
    sawTrim.gain.setValueAtTime(0.55, at);

    oSawA.connect(sawTrim);
    sawTrim.connect(lp);
    oTriB.connect(lp);
    lp.connect(g);
    g.connect(out);

    oSawA.start(at);
    oTriB.start(at);
    oSawA.stop(at + dur + 0.025);
    oTriB.stop(at + dur + 0.025);
  }
}

export const protocol1987Audio = new Protocol1987AudioEngine();
