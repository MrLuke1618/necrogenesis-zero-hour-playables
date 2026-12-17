import {clamp} from '../utils/helper';

export type Protocol1987SectionId =
  | 'INTRO_GROOVE'
  | 'NEON_VERSE'
  | 'MIDNIGHT_CHORUS'
  | 'BASSLINE_BREAKDOWN'
  | 'SYNTH_SOLO'
  | 'GRAND_FINALE';

export type Protocol1987Speaker =
  | 'MARCUS VANCE'
  | 'DR. ELENA ROSTOVA'
  | 'OVERLORD 01: HALE'
  | 'DIRECTOR SHIBA'
  | 'ALL-STAR CAST'
  | 'MRLUKE1618';

export interface Protocol1987SectionDescriptor {
  index: 1 | 2 | 3 | 4 | 5 | 6;
  id: Protocol1987SectionId;
  label: string;
  startBeat: number;
  endBeat: number;
  singerBadge: Protocol1987Speaker;
}

export interface Protocol1987LyricCue {
  sectionId: Protocol1987SectionId;
  startBeat: number;
  endBeat: number;
  speaker: Protocol1987Speaker;
  line1: string;
  line2: string;
  vocalPitch: number;
  vocalRate: number;
}

export interface ActiveProtocol1987Lyric {
  cue: Protocol1987LyricCue;
  section: Protocol1987SectionDescriptor;
  wordProgress: number;
}

export const PROTOCOL_1987_LOOP_BEATS = 128;

export const PROTOCOL_1987_SECTIONS: readonly Protocol1987SectionDescriptor[] = [
  {
    index: 1,
    id: 'INTRO_GROOVE',
    label: 'INTRO GROOVE',
    startBeat: 0,
    endBeat: 15,
    singerBadge: 'OVERLORD 01: HALE',
  },
  {
    index: 2,
    id: 'NEON_VERSE',
    label: 'NEON VERSE',
    startBeat: 16,
    endBeat: 39,
    singerBadge: 'MARCUS VANCE',
  },
  {
    index: 3,
    id: 'MIDNIGHT_CHORUS',
    label: 'MIDNIGHT CHORUS',
    startBeat: 40,
    endBeat: 63,
    singerBadge: 'ALL-STAR CAST',
  },
  {
    index: 4,
    id: 'BASSLINE_BREAKDOWN',
    label: 'BASSLINE BREAKDOWN',
    startBeat: 64,
    endBeat: 79,
    singerBadge: 'DIRECTOR SHIBA',
  },
  {
    index: 5,
    id: 'SYNTH_SOLO',
    label: 'SYNTH SOLO',
    startBeat: 80,
    endBeat: 103,
    singerBadge: 'DR. ELENA ROSTOVA',
  },
  {
    index: 6,
    id: 'GRAND_FINALE',
    label: 'GRAND FINALE',
    startBeat: 104,
    endBeat: 127,
    singerBadge: 'MRLUKE1618',
  },
] as const;

export const PROTOCOL_1987_LYRICS: readonly Protocol1987LyricCue[] = [
  // 1. INTRO GROOVE (Beats 0-15)
  {
    sectionId: 'INTRO_GROOVE',
    startBeat: 0,
    endBeat: 7,
    speaker: 'OVERLORD 01: HALE',
    line1: 'OVERLORD HALE & DIR. SHIBA',
    line2: '118 BPM VIP LOUNGE SET',
    vocalPitch: 1.0,
    vocalRate: 1.0,
  },
  {
    sectionId: 'INTRO_GROOVE',
    startBeat: 8,
    endBeat: 15,
    speaker: 'MARCUS VANCE',
    line1: 'MARCUS VANCE & ELENA ROSTOVA',
    line2: 'SECTOR 09 MIDNIGHT GROOVE',
    vocalPitch: 1.0,
    vocalRate: 1.0,
  },

  // 2. NEON VERSE (Beats 16-39)
  {
    sectionId: 'NEON_VERSE',
    startBeat: 16,
    endBeat: 27,
    speaker: 'MARCUS VANCE',
    line1: 'MARCUS VANCE ON THE NEON FLOOR',
    line2: 'SMOOTH NU DISCO STEP IN TIME',
    vocalPitch: 1.0,
    vocalRate: 1.0,
  },
  {
    sectionId: 'NEON_VERSE',
    startBeat: 28,
    endBeat: 39,
    speaker: 'DR. ELENA ROSTOVA',
    line1: 'DR. ELENA ROSTOVA LIGHTER GLOW',
    line2: 'FIVE PRISM FLAMES AT MIDNIGHT',
    vocalPitch: 1.0,
    vocalRate: 1.0,
  },

  // 3. MIDNIGHT CHORUS (Beats 40-63)
  {
    sectionId: 'MIDNIGHT_CHORUS',
    startBeat: 40,
    endBeat: 51,
    speaker: 'ALL-STAR CAST',
    line1: 'ALL STAR CAST ON THE DANCE FLOOR',
    line2: 'SYNTH BRASS & FIREWORKS IN BLOOM',
    vocalPitch: 1.0,
    vocalRate: 1.0,
  },
  {
    sectionId: 'MIDNIGHT_CHORUS',
    startBeat: 52,
    endBeat: 63,
    speaker: 'OVERLORD 01: HALE',
    line1: '19.87 MHz STEREO BROADCAST',
    line2: 'ZERO CONTAINMENT BREACH TONIGHT',
    vocalPitch: 1.0,
    vocalRate: 1.0,
  },

  // 4. BASSLINE BREAKDOWN (Beats 64-79)
  {
    sectionId: 'BASSLINE_BREAKDOWN',
    startBeat: 64,
    endBeat: 71,
    speaker: 'DIRECTOR SHIBA',
    line1: 'CHIEF DIRECTOR SHIBA ON DECK',
    line2: 'OCTAVE SYNTH BASSLINE BREAKDOWN',
    vocalPitch: 1.0,
    vocalRate: 1.0,
  },
  {
    sectionId: 'BASSLINE_BREAKDOWN',
    startBeat: 72,
    endBeat: 79,
    speaker: 'ALL-STAR CAST',
    line1: 'HUSK, SPITTER & BIO WARDEN',
    line2: 'TRUCE CYPHER UNDER NEON LIGHTS',
    vocalPitch: 1.0,
    vocalRate: 1.0,
  },

  // 5. SYNTH SOLO (Beats 80-103)
  {
    sectionId: 'SYNTH_SOLO',
    startBeat: 80,
    endBeat: 91,
    speaker: 'DR. ELENA ROSTOVA',
    line1: 'CRYO SYNTH LEAD SOLO SOARING',
    line2: 'GLOWING BUTTERFLIES FILL THE LOUNGE',
    vocalPitch: 1.0,
    vocalRate: 1.0,
  },
  {
    sectionId: 'SYNTH_SOLO',
    startBeat: 92,
    endBeat: 103,
    speaker: 'OVERLORD 01: HALE',
    line1: 'DUAL TURNTABLES SPINNING GOLD',
    line2: 'SECTOR 87 VIP ROOFTOP ANTHEM',
    vocalPitch: 1.0,
    vocalRate: 1.0,
  },

  // 6. GRAND FINALE (Beats 104-127)
  {
    sectionId: 'GRAND_FINALE',
    startBeat: 104,
    endBeat: 111,
    speaker: 'ALL-STAR CAST',
    line1: 'ALL STAR CAST CONGA CELEBRATION',
    line2: 'COLD SPARKS & PRISM SPOTLIGHTS',
    vocalPitch: 1.0,
    vocalRate: 1.0,
  },
  {
    sectionId: 'GRAND_FINALE',
    startBeat: 112,
    endBeat: 119,
    speaker: 'ALL-STAR CAST',
    line1: 'SECTOR ZERO ZERO COMPLETE',
    line2: 'THANKS FOR MASTERING ALL 3 DIFFICULTIES!',
    vocalPitch: 1.0,
    vocalRate: 1.0,
  },
  {
    sectionId: 'GRAND_FINALE',
    startBeat: 120,
    endBeat: 127,
    speaker: 'ALL-STAR CAST',
    line1: 'ALL STAR CAST',
    line2: 'PROTOCOL 1987 GRAND FINALE',
    vocalPitch: 1.0,
    vocalRate: 1.0,
  },
] as const;

export function wrapProtocol1987Beat(beatIndex: number): number {
  if (!Number.isFinite(beatIndex)) return 0;
  return (
    ((beatIndex % PROTOCOL_1987_LOOP_BEATS) + PROTOCOL_1987_LOOP_BEATS) %
    PROTOCOL_1987_LOOP_BEATS
  );
}

export function getSectionForBeat(
  beatIndex: number,
): Protocol1987SectionDescriptor {
  const wrapped = Math.floor(wrapProtocol1987Beat(beatIndex));
  for (let i = 0; i < PROTOCOL_1987_SECTIONS.length; i++) {
    const sec = PROTOCOL_1987_SECTIONS[i];
    if (wrapped >= sec.startBeat && wrapped <= sec.endBeat) {
      return sec;
    }
  }
  return PROTOCOL_1987_SECTIONS[0];
}

export function getActiveProtocol1987Lyric(
  beatIndexLoop: number,
): ActiveProtocol1987Lyric {
  const wrapped = wrapProtocol1987Beat(beatIndexLoop);
  const wholeBeat = Math.floor(wrapped);
  const section = getSectionForBeat(wholeBeat);

  let chosenCue = PROTOCOL_1987_LYRICS[0];
  for (let i = 0; i < PROTOCOL_1987_LYRICS.length; i++) {
    const cue = PROTOCOL_1987_LYRICS[i];
    if (wholeBeat >= cue.startBeat && wholeBeat <= cue.endBeat) {
      chosenCue = cue;
      break;
    }
  }

  const span = Math.max(1, chosenCue.endBeat - chosenCue.startBeat + 1);
  const wordProgress = clamp((wrapped - chosenCue.startBeat) / span, 0, 1);

  return {
    cue: chosenCue,
    section,
    wordProgress,
  };
}
