import {sanitizeDialogueAndHudText} from '../constants';
import {gameAudio} from '../utils/helper';
import {getLocaleNarrativePack} from './i18n/narrativeRegistry';
import {
  LOCALE_BCP47_MAP,
  LocaleCode,
  localizationDirector,
} from './localizationDirector';
import {musicDirector} from './musicDirector';
import {
  ActiveTapePlaybackState,
  LoreIllustrationId,
  TapeSpeaker,
} from './types';

export type VoiceSpeaker =
  | 'MARCUS_VANCE'
  | 'ELENA_ROSTOVA'
  | 'OVERLORD_HALE'
  | 'SYSTEM_TERMINAL'
  | 'VANCE'
  | 'ELENA'
  | 'HALE'
  | 'FACILITY_AI'
  | 'ARIS_THORNE'
  | 'CHIEF_KOWALSKI'
  | 'GUARD_MERCER'
  | 'SUIT_BLACK_BOX'
  | 'VAULT_TERMINAL'
  | 'ARCHITECT';

export type VoiceChannel = 'RADIO' | 'LOCAL';

export type SpeechPriorityTier = 1 | 2 | 3;

export type VoiceProsody =
  | 'NORMAL'
  | 'URGENT'
  | 'URGENT_RADIO'
  | 'SOMBER'
  | 'QUIET'
  | 'SOMBER_QUIET'
  | 'SOMBER_URGENT'
  | 'GUARDED'
  | 'DRY'
  | 'GUARDED_QUIET'
  | 'DRY_QUIET'
  | 'COLD_SUSPICIOUS'
  | 'CLINICAL'
  | 'METHODICAL'
  | 'CLINICAL_STEADY'
  | 'SHAKEN'
  | 'BREATHLESS'
  | 'SHAKEN_BREATHLESS'
  | 'RESOLUTE'
  | 'RESOLUTE_STEADY'
  | 'RESOLUTE_SOMBER'
  | 'AMBIENT_DRY'
  | 'AMBIENT_CLINICAL'
  | 'AMBIENT_WINDED'
  | 'AMBIENT_GRIM'
  | 'AMBIENT_STEADY';

export interface ProsodyCurve {
  rateMult: number;
  pitchMult: number;
  pauseMult: number;
}

export interface VoiceClause {
  text: string;
  richText: string;
  pauseAfterMs: number;
}

const EXPLICIT_PAUSE_TAGS: Record<string, number> = {
  '[short]': 200,
  '[beat]': 520,
  '[long]': 860,
};

const ABBREVIATIONS = new Set([
  'dr',
  'mr',
  'mrs',
  'ms',
  'sgt',
  'cpl',
  'capt',
  'cmdr',
  'lt',
  'col',
  'gen',
  'maj',
  'prof',
  'rev',
  'sr',
  'jr',
  'st',
  'no',
  'vs',
  'etc',
  'approx',
  'min',
  'sec',
  'deg',
  'pt',
  'vol',
  'fig',
  'eng',
]);

export function resolveProsodyCurve(prosody: VoiceProsody = 'NORMAL'): ProsodyCurve {
  switch (prosody) {
    case 'URGENT':
    case 'URGENT_RADIO':
      return {rateMult: 1.1, pitchMult: 1.04, pauseMult: 0.65};

    case 'SOMBER':
    case 'QUIET':
    case 'SOMBER_QUIET':
    case 'SOMBER_URGENT':
    case 'AMBIENT_GRIM':
      return {rateMult: 0.9, pitchMult: 0.95, pauseMult: 1.25};

    case 'GUARDED':
    case 'DRY':
    case 'GUARDED_QUIET':
    case 'DRY_QUIET':
    case 'COLD_SUSPICIOUS':
    case 'AMBIENT_DRY':
      return {rateMult: 0.97, pitchMult: 0.96, pauseMult: 1.05};

    case 'CLINICAL':
    case 'METHODICAL':
    case 'CLINICAL_STEADY':
    case 'AMBIENT_CLINICAL':
    case 'AMBIENT_STEADY':
      return {rateMult: 1.01, pitchMult: 1.0, pauseMult: 0.95};

    case 'SHAKEN':
    case 'BREATHLESS':
    case 'SHAKEN_BREATHLESS':
    case 'AMBIENT_WINDED':
      return {rateMult: 1.06, pitchMult: 1.05, pauseMult: 1.15};

    case 'RESOLUTE':
    case 'RESOLUTE_STEADY':
    case 'RESOLUTE_SOMBER':
      return {rateMult: 0.95, pitchMult: 0.98, pauseMult: 1.1};

    default:
      return {rateMult: 1.0, pitchMult: 1.0, pauseMult: 1.0};
  }
}

function deterministicClauseHash(text: string, index: number): number {
  let h = (2166136261 ^ index) >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function getDeterministicMicroJitter(
  text: string,
  clauseIndex: number,
): {rateDelta: number; pitchDelta: number} {
  const h = deterministicClauseHash(text, clauseIndex);
  const rateNorm = ((h & 0xffff) / 0xffff) * 2 - 1;
  const pitchNorm = (((h >>> 16) & 0xffff) / 0xffff) * 2 - 1;
  return {
    rateDelta: rateNorm * 0.025,
    pitchDelta: pitchNorm * 0.02,
  };
}

export function stripTacticalColorMarkup(input: string): string {
  return input
    .replace(/\{(?:cyan|amber|crimson|violet):([^{}]+)\}/gi, '$1')
    .replace(
      /\[(?:cyan|amber|crimson|violet)\]([\s\S]*?)\[\/(?:cyan|amber|crimson|violet)\]/gi,
      '$1',
    );
}

/**
 * Normalizes any speaker label / alias (`Dr. Elena Rostova`, `ELENA_ROSTOVA`,
 * `Commander Hale`, `OVERLORD_HALE`, `MARCUS_VANCE`, etc.) into a canonical
 * `VoiceSpeaker` key so voice profiles and channels never fall through.
 */
export function normalizeSpeakerId(speaker: string): VoiceSpeaker {
  const norm = String(speaker ?? '')
    .trim()
    .toUpperCase()
    .replace(/^(?:DR\.?\s+|COMMANDER\s+|OVERLORD\s+)/i, '')
    .replace(/[\s-]+/g, '_')
    .replace(/^_+|_+$/g, '');

  if (norm === 'ELENA' || norm === 'ELENA_ROSTOVA' || norm === 'ROSTOVA') {
    return 'ELENA';
  }
  if (
    norm === 'HALE' ||
    norm === 'OVERLORD_HALE' ||
    norm === 'COMMANDER_HALE' ||
    norm === 'R_HALE'
  ) {
    return 'OVERLORD_HALE';
  }
  if (norm === 'VANCE' || norm === 'MARCUS_VANCE' || norm === 'MARCUS') {
    return 'VANCE';
  }
  if (
    norm === 'SYSTEM_TERMINAL' ||
    norm === 'FACILITY_AI' ||
    norm === 'ARIS_THORNE' ||
    norm === 'CHIEF_KOWALSKI' ||
    norm === 'GUARD_MERCER' ||
    norm === 'SUIT_BLACK_BOX' ||
    norm === 'VAULT_TERMINAL' ||
    norm === 'ARCHITECT'
  ) {
    return norm as VoiceSpeaker;
  }
  return (norm || 'SYSTEM_TERMINAL') as VoiceSpeaker;
}

/**
 * Deterministic maximum duration (ms) for any spoken beat across Latin and CJK scripts.
 * Sums explicit `[short]` (220ms), `[beat]` (550ms), `[long]` (900ms) tags, punctuation pauses,
 * and prosody rate scaling so long multi-clause lines are never truncated mid-sentence.
 */
export function computeMaxBeatDurationMs(
  rawText: string,
  prosody: VoiceProsody = 'NORMAL',
  baseRate = 0.92,
): number {
  const curve = resolveProsodyCurve(prosody);
  const effectiveRate = Math.max(0.72, Math.min(1.28, baseRate * curve.rateMult));

  let tagPauseMs = 0;
  const tagMatches = rawText.match(/\[(?:short|beat|long)\]/gi);
  if (tagMatches) {
    for (const tag of tagMatches) {
      const lower = tag.toLowerCase();
      if (lower in EXPLICIT_PAUSE_TAGS) {
        tagPauseMs += EXPLICIT_PAUSE_TAGS[lower];
      }
    }
  }

  const plain = stripTacticalColorMarkup(
    sanitizeDialogueAndHudText(rawText)
      .replace(/\[(?:short|beat|long)\]/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  );

  let punctuationPauseMs = 0;
  const ellipsisMatches = plain.match(/\.\.\./g);
  if (ellipsisMatches) punctuationPauseMs += ellipsisMatches.length * 250;
  const commaMatches = plain.match(/[,，、]/g);
  if (commaMatches) punctuationPauseMs += commaMatches.length * 150;
  const endMatches = plain.match(/[.!?。！？]/g);
  if (endMatches) punctuationPauseMs += endMatches.length * 220;

  const latinWords = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
  const charCount = plain.replace(/\s+/g, '').length;
  const effectiveWordCount = Math.max(latinWords, Math.ceil(charCount / 3));
  const speechMs = Math.round(effectiveWordCount * (460 / effectiveRate));
  const scaledPausesMs = Math.round(
    (tagPauseMs + punctuationPauseMs) * curve.pauseMult,
  );
  return Math.max(2800, speechMs + scaledPausesMs + 1800);
}

function isAbbreviationOrInitial(segment: string, dotIndex: number): boolean {
  const before = segment.slice(0, dotIndex);
  const wordMatch = before.match(/([A-Za-z]+)$/);
  if (!wordMatch) return false;
  const word = wordMatch[1];
  if (ABBREVIATIONS.has(word.toLowerCase())) {
    return true;
  }
  // Single-letter middle/first initial (e.g., "D. Vance", "R. Hale")
  if (word.length === 1 && /^[A-Z]$/.test(word)) {
    const after = segment.slice(dotIndex + 1);
    if (/^\s+[A-Z0-9]/.test(after)) {
      return true;
    }
  }
  return false;
}

/**
 * Splits a segment into natural spoken clauses on `.`, `!`, `?`, `...`, and `,`,
 * preserving titles (`Dr.`, `Cpl.`, `Cmdr.`, `D.`) and decimals (`94.8`, `78.4`)
 * while assigning deterministic organic breath pauses.
 */
function splitNaturalPunctuationClauses(
  richSegment: string,
  baseIndex: number,
  trailingTagPauseMs: number | null,
): VoiceClause[] {
  const out: VoiceClause[] = [];
  const len = richSegment.length;
  let start = 0;
  let i = 0;
  let braceDepth = 0;

  const pushPiece = (endIdx: number, pauseMs: number) => {
    const richPiece = richSegment
      .slice(start, endIdx)
      .replace(/\s+/g, ' ')
      .trim();
    const plainPiece = stripTacticalColorMarkup(richPiece)
      .replace(/\s+/g, ' ')
      .trim();
    if (plainPiece && /[\p{L}\p{N}]/u.test(plainPiece)) {
      out.push({
        text: plainPiece,
        richText: richPiece,
        pauseAfterMs: pauseMs,
      });
    } else if (out.length > 0) {
      out[out.length - 1].pauseAfterMs = Math.max(
        out[out.length - 1].pauseAfterMs,
        pauseMs,
      );
    }
    start = endIdx;
  };

  while (i < len) {
    const ch = richSegment[i];
    if (ch === '{') {
      braceDepth += 1;
      i += 1;
      continue;
    }
    if (ch === '}') {
      braceDepth = Math.max(0, braceDepth - 1);
      i += 1;
      continue;
    }

    // Only split outside `{tone:...}` wrapper boundary? Wait: inside `{cyan:Wait... go}`,
    // splitting inside markup would leave unclosed `{cyan:` in `richText`, which `plainText` strips anyway!
    // We still compute `plainPiece` cleanly, and keep brace-safe `richText` if needed.
    void braceDepth;

    // 1. Ellipsis `...` / `…` -> 240ms - 260ms
    if (richSegment.startsWith('...', i)) {
      const h = deterministicClauseHash(
        richSegment.slice(start, i + 3),
        baseIndex + out.length,
      );
      const pause = 240 + (h % 21); // 240..260ms
      pushPiece(i + 3, pause);
      i += 3;
      continue;
    }
    if (ch === '…') {
      const h = deterministicClauseHash(
        richSegment.slice(start, i + 1),
        baseIndex + out.length,
      );
      const pause = 240 + (h % 21); // 240..260ms
      pushPiece(i + 1, pause);
      i += 1;
      continue;
    }

    // Keep commas intact inside sentences for natural neural TTS coarticulation & breath pacing.

    // 2. Period `.` / `。`, Exclamation `!` / `！`, Question `?` / `？` -> 200ms - 240ms
    if (
      ch === '.' ||
      ch === '!' ||
      ch === '?' ||
      ch === '。' ||
      ch === '！' ||
      ch === '？'
    ) {
      if (ch === '.') {
        const prev = i > 0 ? richSegment[i - 1] : '';
        const next = i + 1 < len ? richSegment[i + 1] : '';
        // Preserve decimals (94.8, 78.4) and abbreviations (Dr., Cpl., D.)
        if (
          (/\d/.test(prev) && /\d/.test(next)) ||
          isAbbreviationOrInitial(richSegment, i)
        ) {
          i += 1;
          continue;
        }
        // Consume clustered `?!` or `..`
        if (next === '.' || next === '!' || next === '?') {
          i += 1;
          continue;
        }
      } else {
        const next = i + 1 < len ? richSegment[i + 1] : '';
        if (next === '!' || next === '?') {
          i += 1;
          continue;
        }
      }

      const h = deterministicClauseHash(
        richSegment.slice(start, i + 1),
        baseIndex + out.length,
      );
      const pause = 200 + (h % 41); // 200..240ms
      pushPiece(i + 1, pause);
      i += 1;
      continue;
    }

    i += 1;
  }

  if (start < len) {
    const richTail = richSegment.slice(start).replace(/\s+/g, ' ').trim();
    const plainTail = stripTacticalColorMarkup(richTail)
      .replace(/\s+/g, ' ')
      .trim();
    if (plainTail && /[\p{L}\p{N}]/u.test(plainTail)) {
      out.push({
        text: plainTail,
        richText: richTail,
        pauseAfterMs: trailingTagPauseMs ?? 180,
      });
    }
  }

  if (out.length > 0 && trailingTagPauseMs !== null) {
    out[out.length - 1].pauseAfterMs = Math.max(
      out[out.length - 1].pauseAfterMs,
      trailingTagPauseMs,
    );
  }

  return out;
}

export function parseVoiceClauses(raw: string): {
  cleanSubtitle: string;
  plainSubtitle: string;
  clauses: VoiceClause[];
} {
  const sanitizedRaw = sanitizeDialogueAndHudText(raw);
  const cleanSubtitle = sanitizeDialogueAndHudText(
    sanitizedRaw
      .replace(/\[(?:short|beat|long)\]/gi, '')
      .replace(/\s+/g, ' ')
      .trim(),
  );
  const plainSubtitle = sanitizeDialogueAndHudText(
    stripTacticalColorMarkup(cleanSubtitle).replace(/\s+/g, ' ').trim(),
  );

  const tokenRegex = /(\[(?:short|beat|long)\])/gi;
  const parts = sanitizedRaw.split(tokenRegex);

  const clauses: VoiceClause[] = [];
  let pendingText = '';

  for (const part of parts) {
    const lower = part.toLowerCase();
    if (lower in EXPLICIT_PAUSE_TAGS) {
      const pauseMs = EXPLICIT_PAUSE_TAGS[lower];
      if (pendingText.trim()) {
        const subClauses = splitNaturalPunctuationClauses(
          pendingText,
          clauses.length,
          pauseMs,
        );
        clauses.push(...subClauses);
        pendingText = '';
      } else if (clauses.length > 0) {
        clauses[clauses.length - 1].pauseAfterMs += pauseMs;
      }
    } else {
      pendingText += part;
    }
  }

  if (pendingText.trim()) {
    const tailClauses = splitNaturalPunctuationClauses(
      pendingText,
      clauses.length,
      null,
    );
    clauses.push(...tailClauses);
  }

  if (clauses.length === 0 && plainSubtitle) {
    clauses.push({
      text: plainSubtitle,
      richText: cleanSubtitle,
      pauseAfterMs: 180,
    });
  }

  return {cleanSubtitle, plainSubtitle, clauses};
}

export function inferDefaultChannel(speaker: VoiceSpeaker): VoiceChannel {
  const norm = normalizeSpeakerId(speaker);
  switch (norm) {
    case 'OVERLORD_HALE':
    case 'HALE':
    case 'SYSTEM_TERMINAL':
    case 'FACILITY_AI':
    case 'SUIT_BLACK_BOX':
    case 'VAULT_TERMINAL':
      return 'RADIO';
    default:
      return 'LOCAL';
  }
}

export interface SpeakLineOptions {
  forceInterruptTape?: boolean;
  prosody?: VoiceProsody;
  channel?: VoiceChannel;
  tier?: SpeechPriorityTier;
  allowWhilePaused?: boolean;
}

interface QueuedTier2Request {
  speaker: VoiceSpeaker;
  taggedText: string;
  onSubtitle?: (speaker: VoiceSpeaker, cleanText: string) => void;
  onDone?: () => void;
  prosody: VoiceProsody;
  channel: VoiceChannel;
}

export interface VoiceWordProgressState {
  utteranceText: string;
  activeWordIndex: number;
  totalWords: number;
  isSpeaking: boolean;
  isPaused: boolean;
  rate: number;
}

function splitSpokenWords(text: string): string[] {
  const clean = stripTacticalColorMarkup(
    sanitizeDialogueAndHudText(text).replace(/\[(?:short|beat|long)\]/gi, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
  return clean ? clean.split(' ') : [];
}

function countWordsBefore(clauseText: string, charIndex: number): number {
  if (charIndex <= 0) return 0;
  const prefix = clauseText.slice(0, charIndex);
  const trimmed = prefix.trim();
  if (!trimmed) return 0;
  const endsWithSpace = /\s$/.test(prefix);
  const count = trimmed.split(/\s+/).length;
  return endsWithSpace ? count : Math.max(0, count - 1);
}

interface PausableTimerHandle {
  id: number | null;
  deadlineMs: number;
  remainingMs: number;
  cancelled: boolean;
  ignorePause: boolean;
  callback: () => void;
}

class VoiceDirectorService {
  private vanceVoice: SpeechSynthesisVoice | null = null;
  private elenaVoice: SpeechSynthesisVoice | null = null;
  private haleVoice: SpeechSynthesisVoice | null = null;
  private systemVoice: SpeechSynthesisVoice | null = null;
  private thorneVoice: SpeechSynthesisVoice | null = null;
  private kowalskiVoice: SpeechSynthesisVoice | null = null;
  private defaultEnVoice: SpeechSynthesisVoice | null = null;
  private localeVoiceLocale: LocaleCode = localizationDirector.getLocale();
  private voicesLoaded = false;
  private speechUnlocked = false;
  private gestureUnlockAttached = false;
  private lastCancelAtMs = 0;
  private utteranceGeneration = 0;

  private enabled = true;
  private masterVolume = 1.0;
  private voiceVolume = 0.95;
  private isPaused = false;
  private pausedAtMs = 0;
  private runId = 0;
  private pausableTimers = new Set<PausableTimerHandle>();
  private activeTimer: PausableTimerHandle | null = null;
  private sequenceWatchdogTimer: PausableTimerHandle | null = null;
  private clauseSafetyTimers = new Set<PausableTimerHandle>();
  private keepAliveTimer: number | null = null;
  private tapeHissTimer: number | null = null;
  private duckRestoreTimer: PausableTimerHandle | null = null;
  private subtitleClearTimer: PausableTimerHandle | null = null;
  private subtitleSafetyTimer: PausableTimerHandle | null = null;
  private wordFallbackTimer: PausableTimerHandle | null = null;
  private activeClauseStartedAtMs = 0;

  private activeTier: 0 | SpeechPriorityTier = 0;
  private activeKind: 'NONE' | 'PRIORITY' | 'TAPE' | 'AMBIENT' = 'NONE';
  private activeSpeaker: VoiceSpeaker | null = null;
  private activeChannel: VoiceChannel | null = null;
  private queuedTier2: QueuedTier2Request | null = null;

  private wordProgress: VoiceWordProgressState = {
    utteranceText: '',
    activeWordIndex: 0,
    totalWords: 0,
    isSpeaking: false,
    isPaused: false,
    rate: 1.0,
  };
  private wordProgressListeners = new Set<
    (state: VoiceWordProgressState) => void
  >();

  private onSpeakingChange: ((speaking: boolean) => void) | null = null;
  private onSpeakerStateChange:
    | ((speaker: VoiceSpeaker | null, channel: VoiceChannel | null) => void)
    | null = null;
  private onDuckChange: ((ducking: boolean) => void) | null = null;
  private onSubtitleClear: (() => void) | null = null;
  private onTapeStateChange:
    | ((state: ActiveTapePlaybackState | null) => void)
    | null = null;
  private onTapeSubtitle:
    | ((speaker: TapeSpeaker, text: string) => void)
    | null = null;

  private tapeSession: {
    loreId: LoreIllustrationId;
    title: string;
    speaker: TapeSpeaker;
    clauses: VoiceClause[];
    clauseIndex: number;
    status: 'PLAYING' | 'PAUSED';
    allowWhilePaused: boolean;
  } | null = null;

  constructor() {
    localizationDirector.subscribe((nextLoc) => {
      this.localeVoiceLocale = nextLoc;
      this.voicesLoaded = false;
      this.refreshVoices();
    });
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.refreshVoices();
      const synth = window.speechSynthesis;
      synth.addEventListener?.('voiceschanged', () => {
        this.refreshVoices();
      });
      if ('onvoiceschanged' in synth && !synth.onvoiceschanged) {
        synth.onvoiceschanged = () => {
          this.refreshVoices();
        };
      }
      this.attachGestureUnlockListeners();
    }
  }

  private attachGestureUnlockListeners() {
    if (typeof window === 'undefined' || this.gestureUnlockAttached) return;
    this.gestureUnlockAttached = true;
    const onFirstGesture = () => {
      this.unlockSpeechOnUserGesture();
      if (this.speechUnlocked) {
        window.removeEventListener('pointerdown', onFirstGesture, true);
        window.removeEventListener('keydown', onFirstGesture, true);
        window.removeEventListener('click', onFirstGesture, true);
      }
    };
    window.addEventListener('pointerdown', onFirstGesture, {
      capture: true,
      passive: true,
    });
    window.addEventListener('keydown', onFirstGesture, {
      capture: true,
      passive: true,
    });
    window.addEventListener('click', onFirstGesture, {
      capture: true,
      passive: true,
    });
  }

  /**
   * Unlocks browser WebSpeech synthesis on first user gesture so Chrome/WebKit
   * autoplay guards never drop Elena or Overlord Hale playback.
   */
  public unlockSpeechOnUserGesture(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.refreshVoices();
    if (this.speechUnlocked) return;
    try {
      const synth = window.speechSynthesis;
      if (synth.paused && !this.isPaused) {
        synth.resume();
      }
      if (!synth.speaking && !synth.pending) {
        const prime = new SpeechSynthesisUtterance(' ');
        prime.volume = 0;
        prime.rate = 10;
        prime.pitch = 1;
        prime.lang = localizationDirector.getBcp47Tag(
          localizationDirector.getLocale(),
        );
        if (this.defaultEnVoice && this.defaultEnVoice.localService) {
          prime.voice = this.defaultEnVoice;
        }
        synth.speak(prime);
      }
      this.speechUnlocked = true;
    } catch {
      // Ignore browser autoplay prime exceptions
    }
  }

  private refreshVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const list = window.speechSynthesis.getVoices();
    if (!list || list.length === 0) return;
    this.voicesLoaded = true;

    const activeLocale = localizationDirector.getLocale();
    this.localeVoiceLocale = activeLocale;
    const bcp47 = (LOCALE_BCP47_MAP[activeLocale] ?? 'en-US').toLowerCase();
    const langPrefix = bcp47.split('-')[0];

    const exactLocaleVoices = list.filter((v) =>
      v.lang.toLowerCase().startsWith(langPrefix),
    );
    const englishVoices = list.filter((v) =>
      v.lang.toLowerCase().startsWith('en'),
    );
    const pool =
      exactLocaleVoices.length > 0
        ? exactLocaleVoices
        : englishVoices.length > 0
          ? englishVoices
          : list;

    // Prefer reliable local OS voices (localService === true) over cloud/online voices
    // (Google US English, Microsoft Online Natural) which frequently stall or produce
    // zero audio in desktop Chrome/Edge when network/autoplay/pitch constraints apply.
    const qualityBonus = (n: string, v: SpeechSynthesisVoice): number => {
      let q = v.localService ? 300 : -250;
      if (n.includes('natural') || n.includes('neural')) {
        q += v.localService ? 60 : 20;
      } else if (n.includes('premium') || n.includes('enhanced')) {
        q += 50;
      }

      if (
        n.includes('espeak') ||
        n.includes('festival') ||
        n.includes('mbrola')
      ) {
        q -= 240;
      } else if (
        n.includes('samantha') ||
        n.includes('daniel') ||
        n.includes('alex') ||
        n.includes('susan') ||
        n.includes('karen') ||
        n.includes('serena') ||
        n.includes('oliver') ||
        n.includes('arthur')
      ) {
        q += 40;
      }

      if (v.default && q >= 0) q += 4;
      return q;
    };

    const sortedPoolByQuality = [...pool].sort(
      (a, b) =>
        qualityBonus(b.name.toLowerCase(), b) -
        qualityBonus(a.name.toLowerCase(), a),
    );
    const sortedEnByQuality = [...englishVoices].sort(
      (a, b) =>
        qualityBonus(b.name.toLowerCase(), b) -
        qualityBonus(a.name.toLowerCase(), a),
    );
    this.defaultEnVoice =
      sortedPoolByQuality[0] ?? sortedEnByQuality[0] ?? list[0] ?? null;

    const isClearlyFemale = (n: string): boolean =>
      n.includes('aria') ||
      n.includes('jenny') ||
      n.includes('sonia') ||
      n.includes('libby') ||
      n.includes('natasha') ||
      n.includes('ava') ||
      n.includes('emma') ||
      n.includes('michelle') ||
      n.includes('sara') ||
      n.includes('samantha') ||
      n.includes('victoria') ||
      n.includes('karen') ||
      n.includes('moira') ||
      n.includes('zira') ||
      n.includes('hazel') ||
      n.includes('susan') ||
      n.includes('allison') ||
      n.includes('nicky') ||
      n.includes('serena') ||
      n.includes('kate') ||
      n.includes('hoaimy') ||
      n.includes('hoai my') ||
      n.includes('linh') ||
      n.includes('xiaoxiao') ||
      n.includes('nanami') ||
      n.includes('haruka') ||
      n.includes('sunhi') ||
      n.includes('elvira') ||
      n.includes('francisca') ||
      n.includes('denise') ||
      n.includes('katja') ||
      n.includes('svetlana') ||
      n.includes('female');

    const isClearlyMale = (n: string): boolean =>
      n.includes('christopher') ||
      n.includes('guy') ||
      n.includes('eric') ||
      n.includes('steffan') ||
      n.includes('roger') ||
      n.includes('andrew') ||
      n.includes('brian') ||
      n.includes('davis') ||
      n.includes('liam') ||
      n.includes('tony') ||
      n.includes('mark') ||
      n.includes('daniel') ||
      n.includes('david') ||
      n.includes('alex') ||
      n.includes('arthur') ||
      n.includes('aaron') ||
      n.includes('fred') ||
      n.includes('ryan') ||
      n.includes('thomas') ||
      n.includes('george') ||
      n.includes('richard') ||
      n.includes('oliver') ||
      n.includes('namminh') ||
      n.includes('nam minh') ||
      n.includes('yunxi') ||
      n.includes('keita') ||
      n.includes('injoon') ||
      n.includes('alvaro') ||
      n.includes('antonio') ||
      n.includes('henri') ||
      n.includes('conrad') ||
      n.includes('dmitry') ||
      (n.includes('male') && !n.includes('female'));

    // 1. MARCUS_VANCE (`VANCE`)
    const scoreVance = (v: SpeechSynthesisVoice): number => {
      const n = v.name.toLowerCase();
      let s = qualityBonus(n, v);
      if (n.includes('andrew')) s += 160;
      else if (n.includes('eric')) s += 145;
      else if (n.includes('christopher')) s += 135;
      else if (n.includes('daniel')) s += 125;
      else if (n.includes('brian')) s += 80;
      else if (n.includes('guy')) s += 75;
      else if (n.includes('alex')) s += 70;
      else if (n.includes('google us english') && !n.includes('female')) s += 65;

      if (isClearlyMale(n)) s += 60;
      if (isClearlyFemale(n)) s -= 160;
      return s;
    };

    // 2. OVERLORD_HALE (`OVERLORD_HALE`)
    const scoreHale = (v: SpeechSynthesisVoice): number => {
      const n = v.name.toLowerCase();
      let s = qualityBonus(n, v);
      if (n.includes('brian')) s += 165;
      else if (n.includes('guy')) s += 150;
      else if (n.includes('steffan')) s += 140;
      else if (n.includes('ryan')) s += 130;
      else if (n.includes('george')) s += 115;
      else if (n.includes('roger')) s += 105;
      else if (n.includes('google uk english male')) s += 100;

      if (isClearlyMale(n)) s += 60;
      if (isClearlyFemale(n)) s -= 160;
      return s;
    };

    // 3. ELENA_ROSTOVA (`ELENA`)
    const scoreElena = (v: SpeechSynthesisVoice): number => {
      const n = v.name.toLowerCase();
      let s = qualityBonus(n, v);
      if (n.includes('ava')) s += 165;
      else if (n.includes('emma')) s += 150;
      else if (n.includes('sonia')) s += 140;
      else if (n.includes('samantha')) s += 130;
      else if (
        n.includes('hoaimy') ||
        n.includes('hoai my') ||
        n.includes('linh')
      ) {
        s += 125;
      } else if (n.includes('aria')) s += 105;
      else if (n.includes('jenny')) s += 95;
      else if (n.includes('google uk english female')) s += 95;

      if (isClearlyFemale(n)) s += 65;
      if (isClearlyMale(n)) s -= 160;
      return s;
    };

    // 4. CHIEF_KOWALSKI (`CHIEF_KOWALSKI`)
    const scoreKowalski = (v: SpeechSynthesisVoice): number => {
      const n = v.name.toLowerCase();
      let s = qualityBonus(n, v);
      if (n.includes('george')) s += 165;
      else if (n.includes('arthur')) s += 150;
      else if (n.includes('richard')) s += 130;
      else if (n.includes('steffan')) s += 110;

      if (isClearlyMale(n)) s += 60;
      if (isClearlyFemale(n)) s -= 160;
      return s;
    };

    // 5. ARIS_THORNE / ARCHITECT (`ARIS_THORNE` / `ARCHITECT`)
    const scoreThorne = (v: SpeechSynthesisVoice): number => {
      const n = v.name.toLowerCase();
      let s = qualityBonus(n, v);
      if (n.includes('liam')) s += 165;
      else if (n.includes('davis')) s += 150;
      else if (n.includes('arthur')) s += 120;
      else if (n.includes('christopher')) s += 105;

      if (isClearlyMale(n)) s += 60;
      if (isClearlyFemale(n)) s -= 160;
      return s;
    };

    // 6. SYSTEM_TERMINAL (`SYSTEM_TERMINAL` / `FACILITY_AI` / `SUIT_BLACK_BOX` / `VAULT_TERMINAL`)
    const scoreSystem = (v: SpeechSynthesisVoice): number => {
      const n = v.name.toLowerCase();
      let s = qualityBonus(n, v);
      if (n.includes('jenny')) s += 165;
      else if (n.includes('aria')) s += 150;
      else if (n.includes('libby')) s += 140;
      else if (n.includes('michelle')) s += 115;
      else if (n.includes('sonia')) s += 105;
      else if (n.includes('google uk english female')) s += 95;

      if (isClearlyFemale(n)) s += 45;
      return s;
    };

    const vanceSorted = [...pool].sort((a, b) => scoreVance(b) - scoreVance(a));
    const haleSorted = [...pool].sort((a, b) => scoreHale(b) - scoreHale(a));
    const elenaSorted = [...pool].sort((a, b) => scoreElena(b) - scoreElena(a));
    const kowalskiSorted = [...pool].sort(
      (a, b) => scoreKowalski(b) - scoreKowalski(a),
    );
    const thorneSorted = [...pool].sort((a, b) => scoreThorne(b) - scoreThorne(a));
    const sysSorted = [...pool].sort((a, b) => scoreSystem(b) - scoreSystem(a));

    const usedVoices = new Set<SpeechSynthesisVoice>();
    const pickUnique = (
      sorted: SpeechSynthesisVoice[],
      fallback: SpeechSynthesisVoice | null,
    ): SpeechSynthesisVoice | null => {
      const unused = sorted.find((v) => !usedVoices.has(v));
      if (unused) {
        usedVoices.add(unused);
        return unused;
      }
      return fallback ?? sorted[0] ?? this.defaultEnVoice ?? null;
    };

    this.vanceVoice = pickUnique(vanceSorted, this.defaultEnVoice);
    this.haleVoice = pickUnique(haleSorted, this.vanceVoice);
    this.elenaVoice =
      elenaSorted.find((v) => !usedVoices.has(v)) ??
      elenaSorted.find((v) => isClearlyFemale(v.name.toLowerCase())) ??
      elenaSorted[0] ??
      this.defaultEnVoice ??
      null;
    if (this.elenaVoice) usedVoices.add(this.elenaVoice);
    this.systemVoice = pickUnique(sysSorted, this.elenaVoice);
    this.thorneVoice = pickUnique(thorneSorted, this.haleVoice);
    this.kowalskiVoice = pickUnique(kowalskiSorted, this.haleVoice);
  }

  private ensureVoicesReady() {
    if (!this.voicesLoaded) {
      this.refreshVoices();
    }
  }

  setSpeakingListener(cb: ((speaking: boolean) => void) | null) {
    this.onSpeakingChange = cb;
  }

  subscribeWordProgress(
    cb: (state: VoiceWordProgressState) => void,
  ): () => void {
    this.wordProgressListeners.add(cb);
    cb({...this.wordProgress});
    return () => {
      this.wordProgressListeners.delete(cb);
    };
  }

  getWordProgress(): VoiceWordProgressState {
    return {...this.wordProgress};
  }

  private emitWordProgress() {
    const snap = {...this.wordProgress};
    this.wordProgressListeners.forEach((cb) => cb(snap));
  }

  private setWordProgressState(
    patch: Partial<VoiceWordProgressState>,
  ) {
    this.wordProgress = {
      ...this.wordProgress,
      ...patch,
      isPaused: this.isPaused,
    };
    this.emitWordProgress();
  }

  private stopWordFallbackTimer() {
    this.cancelPausableTimeout(this.wordFallbackTimer);
    this.wordFallbackTimer = null;
  }

  private startWordFallbackFrom(opts: {
    myRun: number;
    words: string[];
    clauseWordOffset: number;
    startLocalIdx: number;
    totalWords: number;
    rate: number;
    allowWhilePaused?: boolean;
  }) {
    this.stopWordFallbackTimer();
    const {
      myRun,
      words,
      clauseWordOffset,
      startLocalIdx,
      totalWords,
      rate,
      allowWhilePaused = false,
    } = opts;
    if (words.length === 0 || startLocalIdx >= words.length - 1) return;

    const scheduleStep = (localIdx: number) => {
      if (this.runId !== myRun || localIdx >= words.length - 1) return;
      const w = words[localIdx] ?? '';
      const wordDurMs = Math.max(
        175,
        Math.min(540, Math.round((135 + w.length * 36) / Math.max(0.55, rate))),
      );
      this.wordFallbackTimer = this.schedulePausableTimeout(
        () => {
          if (this.runId !== myRun) return;
          const nextLocal = localIdx + 1;
          const nextGlobal = Math.min(
            Math.max(0, totalWords - 1),
            clauseWordOffset + nextLocal,
          );
          this.setWordProgressState({activeWordIndex: nextGlobal});
          scheduleStep(nextLocal);
        },
        wordDurMs,
        allowWhilePaused,
      );
    };

    scheduleStep(startLocalIdx);
  }

  setSpeakerStateListener(
    cb:
      | ((speaker: VoiceSpeaker | null, channel: VoiceChannel | null) => void)
      | null,
  ) {
    this.onSpeakerStateChange = cb;
  }

  private emitActiveSpeaker(
    speaker: VoiceSpeaker | null,
    channel: VoiceChannel | null,
  ) {
    this.activeSpeaker = speaker;
    this.activeChannel = channel;
    this.onSpeakerStateChange?.(speaker, channel);
  }

  getActiveSpeakerState(): {
    speaker: VoiceSpeaker | null;
    channel: VoiceChannel | null;
  } {
    return {speaker: this.activeSpeaker, channel: this.activeChannel};
  }

  setDuckListener(cb: ((ducking: boolean) => void) | null) {
    this.onDuckChange = cb;
  }

  setSubtitleClearListener(cb: (() => void) | null) {
    this.onSubtitleClear = cb;
  }

  setTapeListeners(
    onState: ((state: ActiveTapePlaybackState | null) => void) | null,
    onSub: ((speaker: TapeSpeaker, text: string) => void) | null,
  ) {
    this.onTapeStateChange = onState;
    this.onTapeSubtitle = onSub;
  }

  getActiveTapeState(): ActiveTapePlaybackState | null {
    if (!this.tapeSession) return null;
    const idx = Math.min(
      this.tapeSession.clauseIndex,
      Math.max(0, this.tapeSession.clauses.length - 1),
    );
    return {
      loreId: this.tapeSession.loreId,
      title: this.tapeSession.title,
      speaker: this.tapeSession.speaker,
      status: this.tapeSession.status,
      clauseIndex: this.tapeSession.clauseIndex,
      totalClauses: this.tapeSession.clauses.length,
      currentClauseText: this.tapeSession.clauses[idx]?.text ?? '',
    };
  }

  isTapePlaying(): boolean {
    return this.tapeSession?.status === 'PLAYING';
  }

  isAmbientSpeaking(): boolean {
    return this.activeKind === 'AMBIENT' || this.activeTier === 3;
  }

  isPriorityOrTapeSpeaking(): boolean {
    return (
      this.activeTier === 1 ||
      this.activeTier === 2 ||
      this.activeKind === 'PRIORITY' ||
      this.activeKind === 'TAPE' ||
      this.tapeSession?.status === 'PLAYING'
    );
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) {
      this.cancel();
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  get voiceEnabled(): boolean {
    return this.enabled;
  }

  setMasterVolume(v: number) {
    this.masterVolume = Math.max(0, Math.min(1, v));
  }

  setVolume(v: number) {
    this.voiceVolume = Math.max(0, Math.min(1, v));
  }

  getVolume(): number {
    return this.voiceVolume;
  }

  private beginDucking() {
    if (this.duckRestoreTimer !== null) {
      this.cancelPausableTimeout(this.duckRestoreTimer);
      this.duckRestoreTimer = null;
    }
    musicDirector.setVoiceActive(true);
    this.onDuckChange?.(true);
  }

  private schedulePausableTimeout(
    cb: () => void,
    delayMs: number,
    ignorePause = false,
  ): PausableTimerHandle {
    const safeDelay = Math.max(0, delayMs);
    const handle: PausableTimerHandle = {
      id: null,
      deadlineMs: performance.now() + safeDelay,
      remainingMs: safeDelay,
      cancelled: false,
      ignorePause,
      callback: cb,
    };
    this.pausableTimers.add(handle);
    if ((!this.isPaused || ignorePause) && typeof window !== 'undefined') {
      handle.id = window.setTimeout(() => {
        this.pausableTimers.delete(handle);
        if (!handle.cancelled) {
          handle.callback();
        }
      }, safeDelay);
    }
    return handle;
  }

  private cancelPausableTimeout(handle: PausableTimerHandle | null): void {
    if (!handle) return;
    handle.cancelled = true;
    if (handle.id !== null && typeof window !== 'undefined') {
      window.clearTimeout(handle.id);
      handle.id = null;
    }
    this.pausableTimers.delete(handle);
  }

  public getIsPaused(): boolean {
    return this.isPaused;
  }

  /**
   * Freezes active speech synthesis, radio carrier hum, and all internal
   * clause / watchdog timers while a pause or blocking modal is open.
   */
  public pause(): void {
    if (this.isPaused) return;
    this.isPaused = true;
    this.pausedAtMs = performance.now();
    this.emitWordProgress();

    if (this.tapeSession) {
      this.tapeSession.allowWhilePaused = false;
    }

    if (typeof window !== 'undefined') {
      for (const entry of this.pausableTimers) {
        if (this.tapeSession) {
          entry.ignorePause = false;
        }
        if (entry.id !== null && !entry.ignorePause) {
          window.clearTimeout(entry.id);
          entry.id = null;
          entry.remainingMs = Math.max(16, entry.deadlineMs - this.pausedAtMs);
        }
      }
    }

    gameAudio.suspendRadioCarrierBed();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.pause();
      } catch {
        // Ignore browser speech pause errors
      }
    }
  }

  /**
   * Resumes frozen speech synthesis, restores radio carrier hum if a RADIO
   * utterance is active, and reschedules paused clause / watchdog timers.
   */
  public resume(): void {
    if (!this.isPaused) return;
    this.isPaused = false;
    this.emitWordProgress();
    const nowMs = performance.now();
    const pausedDelta = Math.max(0, nowMs - this.pausedAtMs);
    this.activeClauseStartedAtMs += pausedDelta;

    if (this.activeChannel === 'RADIO') {
      gameAudio.resumeRadioCarrierBed();
    }

    if (
      this.enabled &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window
    ) {
      try {
        window.speechSynthesis.resume();
      } catch {
        // Ignore browser speech resume errors
      }
    }

    if (typeof window !== 'undefined') {
      const frozen = Array.from(this.pausableTimers);
      for (const entry of frozen) {
        if (entry.id === null && !entry.cancelled) {
          const delay = Math.max(16, entry.remainingMs);
          entry.deadlineMs = nowMs + delay;
          entry.id = window.setTimeout(() => {
            this.pausableTimers.delete(entry);
            if (!entry.cancelled) {
              entry.callback();
            }
          }, delay);
        }
      }
    }
  }

  private scheduleRestoreDucking(delayMs = 400, allowWhilePaused = false) {
    this.cancelPausableTimeout(this.duckRestoreTimer);
    this.duckRestoreTimer = null;
    if (typeof window === 'undefined' || delayMs <= 0) {
      musicDirector.setVoiceActive(false);
      this.onDuckChange?.(false);
      return;
    }
    const scheduledRun = this.runId;
    this.duckRestoreTimer = this.schedulePausableTimeout(
      () => {
        this.duckRestoreTimer = null;
        if (this.runId === scheduledRun && this.activeTier === 0) {
          musicDirector.setVoiceActive(false);
          this.onDuckChange?.(false);
        }
      },
      delayMs,
      allowWhilePaused,
    );
  }

  private cancelSubtitleClearTimer() {
    this.cancelPausableTimeout(this.subtitleClearTimer);
    this.subtitleClearTimer = null;
    this.cancelPausableTimeout(this.subtitleSafetyTimer);
    this.subtitleSafetyTimer = null;
  }

  public clearSubtitleImmediate(): void {
    this.cancelSubtitleClearTimer();
    this.onSubtitleClear?.();
  }

  private scheduleSubtitleClear(delayMs = 600, allowWhilePaused = false) {
    this.cancelSubtitleClearTimer();
    if (typeof window === 'undefined') return;
    const scheduledRun = this.runId;
    this.subtitleClearTimer = this.schedulePausableTimeout(
      () => {
        this.subtitleClearTimer = null;
        if (this.runId === scheduledRun && this.activeTier === 0) {
          this.clearSubtitleImmediate();
        }
      },
      delayMs,
      allowWhilePaused,
    );
  }

  private scheduleSubtitleSafetyClear(
    delayMs = 4200,
    allowWhilePaused = false,
  ) {
    this.cancelPausableTimeout(this.subtitleSafetyTimer);
    this.subtitleSafetyTimer = null;
    if (typeof window === 'undefined') return;
    const scheduledRun = this.runId;
    this.subtitleSafetyTimer = this.schedulePausableTimeout(
      () => {
        this.subtitleSafetyTimer = null;
        if (this.runId === scheduledRun) {
          this.onSubtitleClear?.();
        }
      },
      delayMs,
      allowWhilePaused,
    );
  }

  /** Called externally if a non-voiced UI/world subtitle is pushed so an old clear timer never erases it. */
  notifyExternalSubtitleShown() {
    this.cancelSubtitleClearTimer();
  }

  private startKeepAliveGuard(myRun: number, allowWhilePaused = false) {
    this.stopKeepAliveGuard();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.keepAliveTimer = window.setInterval(() => {
      if (this.runId !== myRun) {
        this.stopKeepAliveGuard();
        return;
      }
      if ((!allowWhilePaused && this.isPaused) || this.tapeSession?.status === 'PAUSED') {
        return;
      }
      try {
        const synth = window.speechSynthesis;
        if (synth.paused) {
          synth.resume();
        } else if (
          synth.speaking &&
          performance.now() - this.activeClauseStartedAtMs > 12000
        ) {
          // Rare Chrome long-utterance (>12s) anti-stall safety fallback
          synth.pause();
          synth.resume();
        }
      } catch {
        // Ignore browser speech state exceptions
      }
    }, 1500);
  }

  private stopKeepAliveGuard() {
    if (this.keepAliveTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
  }

  private playCassetteClickIn() {
    gameAudio.playCrispClick();
    gameAudio.playTone({
      type: 'triangle',
      freq: 290,
      freqTo: 110,
      dur: 0.06,
      gain: 0.09,
    });
    gameAudio.playTone({
      type: 'sine',
      freq: 920,
      freqTo: 640,
      dur: 0.04,
      gain: 0.04,
    });
  }

  private playCassetteClickOut() {
    gameAudio.playCrispClick();
    gameAudio.playTone({
      type: 'triangle',
      freq: 180,
      freqTo: 420,
      dur: 0.055,
      gain: 0.08,
    });
  }

  private startSubtleTapeMotorPulse() {
    this.stopSubtleTapeMotorPulse();
    if (typeof window === 'undefined') return;
    this.tapeHissTimer = window.setInterval(() => {
      if (!this.isPaused && this.tapeSession?.status === 'PLAYING' && this.enabled) {
        gameAudio.playTone({
          type: 'sine',
          freq: 74,
          freqTo: 68,
          dur: 0.08,
          gain: 0.012,
        });
      }
    }, 950);
  }

  private stopSubtleTapeMotorPulse() {
    if (this.tapeHissTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.tapeHissTimer);
      this.tapeHissTimer = null;
    }
  }

  private emitTapeState() {
    this.onTapeStateChange?.(this.getActiveTapeState());
  }

  private getSpeakerBaseTiming(speaker: VoiceSpeaker): {
    baseRate: number;
    basePitch: number;
    baseVolume: number;
  } {
    const norm = normalizeSpeakerId(speaker);
    if (norm === 'ELENA') {
      return {basePitch: 1.02, baseRate: 1.0, baseVolume: 0.96};
    }
    if (norm === 'VANCE') {
      return {basePitch: 0.98, baseRate: 0.99, baseVolume: 0.96};
    }
    if (norm === 'OVERLORD_HALE') {
      return {basePitch: 0.94, baseRate: 0.96, baseVolume: 0.96};
    }
    if (
      norm === 'SYSTEM_TERMINAL' ||
      norm === 'FACILITY_AI' ||
      norm === 'SUIT_BLACK_BOX' ||
      norm === 'VAULT_TERMINAL'
    ) {
      return {basePitch: 1.0, baseRate: 1.03, baseVolume: 0.94};
    }
    if (norm === 'ARIS_THORNE' || norm === 'ARCHITECT') {
      return {basePitch: 0.99, baseRate: 1.0, baseVolume: 0.96};
    }
    if (norm === 'CHIEF_KOWALSKI') {
      return {basePitch: 0.95, baseRate: 0.97, baseVolume: 0.96};
    }
    if (norm === 'GUARD_MERCER') {
      return {basePitch: 0.97, baseRate: 1.01, baseVolume: 0.95};
    }
    return {basePitch: 0.98, baseRate: 0.99, baseVolume: 0.96};
  }

  private applySpeakerProfile(
    utter: SpeechSynthesisUtterance,
    speaker: VoiceSpeaker,
    prosody: VoiceProsody = 'NORMAL',
    clauseText = '',
    clauseIndex = 0,
  ) {
    const activeLocale = localizationDirector.getLocale();
    if (this.localeVoiceLocale !== activeLocale) {
      this.voicesLoaded = false;
    }
    this.ensureVoicesReady();
    utter.lang = localizationDirector.getBcp47Tag(activeLocale);

    const norm = normalizeSpeakerId(speaker);
    const timing = this.getSpeakerBaseTiming(norm);
    const baseRate = timing.baseRate;
    const basePitch = timing.basePitch;
    let baseVolume = timing.baseVolume;

    let chosenVoice: SpeechSynthesisVoice | null = null;
    if (norm === 'ELENA') {
      chosenVoice = this.elenaVoice ?? this.defaultEnVoice ?? null;
    } else if (norm === 'VANCE') {
      chosenVoice = this.vanceVoice ?? this.defaultEnVoice ?? null;
    } else if (norm === 'OVERLORD_HALE') {
      chosenVoice = this.haleVoice ?? this.defaultEnVoice ?? null;
    } else if (
      norm === 'SYSTEM_TERMINAL' ||
      norm === 'FACILITY_AI' ||
      norm === 'SUIT_BLACK_BOX' ||
      norm === 'VAULT_TERMINAL'
    ) {
      chosenVoice = this.systemVoice ?? this.defaultEnVoice ?? null;
    } else if (norm === 'ARIS_THORNE' || norm === 'ARCHITECT') {
      chosenVoice = this.thorneVoice ?? this.defaultEnVoice ?? null;
    } else if (norm === 'CHIEF_KOWALSKI') {
      chosenVoice =
        this.kowalskiVoice ?? this.haleVoice ?? this.defaultEnVoice ?? null;
    } else if (norm === 'GUARD_MERCER') {
      chosenVoice = this.vanceVoice ?? this.defaultEnVoice ?? null;
    } else {
      chosenVoice = this.defaultEnVoice ?? null;
    }
    if (chosenVoice) {
      utter.voice = chosenVoice;
    }

    const curve = resolveProsodyCurve(prosody);
    const jitter = getDeterministicMicroJitter(clauseText, clauseIndex);

    const isAmbient =
      prosody === 'AMBIENT_DRY' ||
      prosody === 'AMBIENT_CLINICAL' ||
      prosody === 'AMBIENT_WINDED' ||
      prosody === 'AMBIENT_GRIM' ||
      prosody === 'AMBIENT_STEADY';
    if (isAmbient) {
      baseVolume = 0.76;
    } else if (prosody === 'GUARDED' || prosody === 'GUARDED_QUIET') {
      baseVolume = 0.88;
    }

    utter.rate = Math.max(
      0.85,
      Math.min(1.18, baseRate * curve.rateMult + jitter.rateDelta),
    );
    utter.pitch = Math.max(
      0.84,
      Math.min(1.18, basePitch * curve.pitchMult + jitter.pitchDelta),
    );
    utter.volume = Math.max(
      0,
      Math.min(1, baseVolume * this.masterVolume * this.voiceVolume),
    );
  }

  private cancelSpeechOnly(): boolean {
    this.stopKeepAliveGuard();
    this.stopWordFallbackTimer();
    this.utteranceGeneration += 1;
    let didCancel = false;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const synth = window.speechSynthesis;
        if (synth.speaking || synth.pending) {
          synth.cancel();
          this.lastCancelAtMs = performance.now();
          didCancel = true;
        }
      } catch {
        // Ignore speech cancel errors
      }
    }
    this.setWordProgressState({isSpeaking: false});
    this.emitActiveSpeaker(null, null);
    this.onSpeakingChange?.(false);
    return didCancel;
  }

  /**
   * Defers `synth.speak()` by 50ms whenever `synth.cancel()` was recently
   * invoked so Chromium never silently drops the queued utterance.
   */
  private scheduleSpeakAfterCancel(
    myRun: number,
    utterGen: number,
    allowWhilePaused: boolean,
    speakFn: () => void,
    minDeferMs = 0,
  ): void {
    const elapsedSinceCancel =
      this.lastCancelAtMs > 0 ? performance.now() - this.lastCancelAtMs : 999;
    const cancelDefer =
      elapsedSinceCancel < 50 ? Math.ceil(50 - elapsedSinceCancel) : 0;
    const deferMs = Math.max(minDeferMs, cancelDefer);

    if (deferMs <= 0) {
      if (this.runId === myRun && this.utteranceGeneration === utterGen) {
        speakFn();
      }
      return;
    }

    const handle = this.schedulePausableTimeout(
      () => {
        this.clauseSafetyTimers.delete(handle);
        if (this.runId === myRun && this.utteranceGeneration === utterGen) {
          speakFn();
        }
      },
      deferMs,
      allowWhilePaused,
    );
    this.clauseSafetyTimers.add(handle);
  }

  private clearActiveTimers() {
    this.runId += 1;
    this.stopWordFallbackTimer();
    this.cancelPausableTimeout(this.activeTimer);
    this.activeTimer = null;
    this.cancelPausableTimeout(this.sequenceWatchdogTimer);
    this.sequenceWatchdogTimer = null;
    for (const h of this.clauseSafetyTimers) {
      this.cancelPausableTimeout(h);
    }
    this.clauseSafetyTimers.clear();
  }

  /**
   * Stops current utterance & radio bed cleanly for preemption (without dropping queued Tier 2 unless requested).
   */
  private interruptActiveForHigherTier(clearTape = true) {
    this.clearActiveTimers();
    this.stopSubtleTapeMotorPulse();
    this.cancelSubtitleClearTimer();
    gameAudio.stopRadioCarrierBed(true);
    if (clearTape && this.tapeSession) {
      this.tapeSession = null;
      this.emitTapeState();
    }
    this.activeKind = 'NONE';
    this.activeTier = 0;
    this.cancelSpeechOnly();
  }

  /**
   * Beat-synced AI singing for DEV-87 Karaoke without mutating campaign
   * subtitles or ducking the underlying 113 BPM synth track.
   */
  public singKaraokePhrase(opts: {
    speaker: string;
    text: string;
    pitch: number;
    rate: number;
    muted: boolean;
  }): void {
    const {speaker, text, pitch, rate, muted} = opts;
    if (
      muted ||
      !this.enabled ||
      this.masterVolume <= 0.005 ||
      this.voiceVolume <= 0.005 ||
      typeof window === 'undefined' ||
      !window.speechSynthesis
    ) {
      this.stopKaraokeSinging();
      return;
    }

    const cleanPhrase = stripTacticalColorMarkup(
      sanitizeDialogueAndHudText(text),
    )
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleanPhrase) return;

    this.ensureVoicesReady();
    const synth = window.speechSynthesis;
    try {
      synth.cancel();
      this.lastCancelAtMs = performance.now();
    } catch {
      // Ignore cancel errors
    }

    const clampedPitch = Math.max(0.95, Math.min(1.28, pitch));
    const clampedRate = Math.max(1.1, Math.min(1.18, rate));

    const upperSpeaker = String(speaker ?? '').toUpperCase();
    let chosenVoice: SpeechSynthesisVoice | null = null;
    if (upperSpeaker.includes('ELENA') || upperSpeaker.includes('ROSTOVA')) {
      chosenVoice = this.elenaVoice ?? this.defaultEnVoice ?? null;
    } else if (upperSpeaker.includes('HALE')) {
      chosenVoice = this.haleVoice ?? this.defaultEnVoice ?? null;
    } else if (upperSpeaker.includes('SHIBA')) {
      chosenVoice = this.systemVoice ?? this.elenaVoice ?? this.defaultEnVoice ?? null;
    } else if (upperSpeaker.includes('VANCE') || upperSpeaker.includes('MARCUS')) {
      chosenVoice = this.vanceVoice ?? this.defaultEnVoice ?? null;
    } else {
      chosenVoice =
        this.elenaVoice ??
        this.systemVoice ??
        this.defaultEnVoice ??
        null;
    }

    const utter = new SpeechSynthesisUtterance(cleanPhrase);
    utter.lang = 'en-US';
    if (chosenVoice) {
      utter.voice = chosenVoice;
    }
    utter.pitch = clampedPitch;
    utter.rate = clampedRate;
    utter.volume = Math.max(
      0,
      Math.min(1, 0.92 * this.masterVolume * this.voiceVolume),
    );

    const myRun = this.runId;
    this.utteranceGeneration += 1;
    const myGen = this.utteranceGeneration;

    utter.onerror = () => {
      if (myGen !== this.utteranceGeneration || utter.voice === null) return;
      try {
        const fallback = new SpeechSynthesisUtterance(cleanPhrase);
        fallback.lang = 'en-US';
        fallback.voice = null;
        fallback.pitch = clampedPitch;
        fallback.rate = clampedRate;
        fallback.volume = utter.volume;
        synth.speak(fallback);
      } catch {
        // Ignore fallback failure
      }
    };

    this.scheduleSpeakAfterCancel(
      myRun,
      myGen,
      false,
      () => {
        if (!this.enabled || this.isPaused) return;
        try {
          if (synth.paused) synth.resume();
          synth.speak(utter);
        } catch {
          // Ignore speak errors
        }
      },
      50,
    );
  }

  public stopKaraokeSinging(): void {
    this.utteranceGeneration += 1;
    for (const h of this.clauseSafetyTimers) {
      this.cancelPausableTimeout(h);
    }
    this.clauseSafetyTimers.clear();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
        this.lastCancelAtMs = performance.now();
      } catch {
        // Ignore cancel errors
      }
    }
  }

  /**
   * Clean full reset used on scene transitions, skips, game over, and mute.
   */
  cancel() {
    this.queuedTier2 = null;
    this.clearActiveTimers();
    this.stopSubtleTapeMotorPulse();
    this.cancelSubtitleClearTimer();
    gameAudio.stopRadioCarrierBed(true);
    this.activeKind = 'NONE';
    this.activeTier = 0;
    if (this.tapeSession) {
      this.tapeSession = null;
      this.emitTapeState();
    }
    this.cancelSpeechOnly();
    this.scheduleRestoreDucking(0);
    this.clearSubtitleImmediate();
  }

  /**
   * Alias of cancel() for explicit cutscene teardown — stops all speech, timers, and radio carrier hum.
   */
  cancelAll() {
    this.cancel();
    this.stopKaraokeSinging();
  }

  private flushQueuedTier2IfAny(): boolean {
    if (!this.queuedTier2) return false;
    const next = this.queuedTier2;
    this.queuedTier2 = null;
    this.speakLine(
      next.speaker,
      next.taggedText,
      next.onSubtitle,
      next.onDone,
      {
        tier: 2,
        prosody: next.prosody,
        channel: next.channel,
      },
    );
    return true;
  }

  playTape(
    loreId: LoreIllustrationId,
    title: string,
    speaker: TapeSpeaker,
    taggedScript: string,
    options?: {allowWhilePaused?: boolean},
  ): void {
    this.queuedTier2 = null;
    this.interruptActiveForHigherTier(true);

    const {clauses} = parseVoiceClauses(taggedScript);
    if (clauses.length === 0) return;

    this.tapeSession = {
      loreId,
      title,
      speaker,
      clauses,
      clauseIndex: 0,
      status: 'PLAYING',
      allowWhilePaused: Boolean(options?.allowWhilePaused),
    };
    this.activeKind = 'TAPE';
    this.activeTier = 2;

    this.playCassetteClickIn();
    this.startSubtleTapeMotorPulse();
    this.beginDucking();
    this.emitTapeState();
    this.runTapeFromCurrentClause();
  }

  pauseTape(): void {
    if (!this.tapeSession || this.tapeSession.status !== 'PLAYING') return;
    const allowPaused = this.tapeSession.allowWhilePaused;
    this.clearActiveTimers();
    this.stopKeepAliveGuard();
    this.stopSubtleTapeMotorPulse();
    this.cancelSpeechOnly();
    this.activeKind = 'NONE';
    this.activeTier = 0;
    this.tapeSession.status = 'PAUSED';
    this.scheduleRestoreDucking(400, allowPaused);
    gameAudio.playCrispClick();
    this.emitTapeState();
  }

  resumeTape(options?: {allowWhilePaused?: boolean}): void {
    if (!this.tapeSession || this.tapeSession.status !== 'PAUSED') return;
    this.clearActiveTimers();
    if (options?.allowWhilePaused !== undefined) {
      this.tapeSession.allowWhilePaused = Boolean(options.allowWhilePaused);
    }
    this.activeKind = 'TAPE';
    this.activeTier = 2;
    this.tapeSession.status = 'PLAYING';
    this.playCassetteClickIn();
    this.startSubtleTapeMotorPulse();
    this.beginDucking();
    this.emitTapeState();
    this.runTapeFromCurrentClause();
  }

  stopTape(): void {
    if (!this.tapeSession) return;
    const allowPaused = this.tapeSession.allowWhilePaused;
    this.clearActiveTimers();
    this.stopKeepAliveGuard();
    this.stopSubtleTapeMotorPulse();
    this.cancelSpeechOnly();
    this.tapeSession = null;
    this.activeKind = 'NONE';
    this.activeTier = 0;
    this.scheduleRestoreDucking(400, allowPaused);
    this.playCassetteClickOut();
    this.emitTapeState();
  }

  private runTapeFromCurrentClause(): void {
    if (!this.tapeSession || this.tapeSession.status !== 'PLAYING') return;
    const myRun = this.runId;
    const allowWhilePaused = Boolean(this.tapeSession.allowWhilePaused);
    this.onSpeakingChange?.(true);
    this.startKeepAliveGuard(myRun, allowWhilePaused);

    const stepClause = () => {
      if (
        this.runId !== myRun ||
        !this.tapeSession ||
        this.tapeSession.status !== 'PLAYING'
      ) {
        return;
      }

      if (this.tapeSession.clauseIndex >= this.tapeSession.clauses.length) {
        this.stopKeepAliveGuard();
        this.stopSubtleTapeMotorPulse();
        this.activeKind = 'NONE';
        this.activeTier = 0;
        this.onSpeakingChange?.(false);
        this.scheduleRestoreDucking(400, allowWhilePaused);
        this.scheduleSubtitleClear(600, allowWhilePaused);
        this.playCassetteClickOut();
        this.tapeSession = null;
        this.emitTapeState();
        return;
      }

      const idx = this.tapeSession.clauseIndex;
      const clause = this.tapeSession.clauses[idx];
      const spk = normalizeSpeakerId(this.tapeSession.speaker) as TapeSpeaker;
      const clauseWords = splitSpokenWords(clause.text);
      const totalTapeClauseWords = clauseWords.length;

      this.cancelSubtitleClearTimer();
      this.emitTapeState();
      this.onTapeSubtitle?.(this.tapeSession.speaker, clause.richText || clause.text);

      const canSpeak =
        this.enabled &&
        this.masterVolume > 0.005 &&
        this.voiceVolume > 0.005 &&
        typeof window !== 'undefined' &&
        'speechSynthesis' in window;

      const isLast = idx + 1 >= this.tapeSession.clauses.length;
      const pauseMs = isLast ? 0 : clause.pauseAfterMs;

      const advanceAfterPause = () => {
        this.stopWordFallbackTimer();
        if (
          this.runId !== myRun ||
          !this.tapeSession ||
          this.tapeSession.status !== 'PLAYING'
        ) {
          return;
        }
        this.tapeSession.clauseIndex = idx + 1;
        if (pauseMs <= 0) {
          stepClause();
        } else {
          this.activeTimer = this.schedulePausableTimeout(
            () => {
              if (this.runId !== myRun) return;
              stepClause();
            },
            pauseMs,
            allowWhilePaused,
          );
        }
      };

      if (!canSpeak) {
        const words = clauseWords.length || 1;
        const fallbackMs = Math.min(4200, Math.max(1150, words * 220));
        this.setWordProgressState({
          utteranceText: clause.text,
          activeWordIndex: 0,
          totalWords: totalTapeClauseWords,
          isSpeaking: true,
          rate: 1.0,
        });
        this.startWordFallbackFrom({
          myRun,
          words: clauseWords,
          clauseWordOffset: 0,
          startLocalIdx: 0,
          totalWords: totalTapeClauseWords,
          rate: 1.0,
          allowWhilePaused,
        });
        this.activeTimer = this.schedulePausableTimeout(
          advanceAfterPause,
          fallbackMs,
          allowWhilePaused,
        );
        return;
      }

      try {
        this.utteranceGeneration += 1;
        const myUtterGen = this.utteranceGeneration;
        const utter = new SpeechSynthesisUtterance(clause.text);
        this.applySpeakerProfile(utter, spk, 'CLINICAL', clause.text, idx);
        const utterRate = utter.rate || 1.0;

        this.setWordProgressState({
          utteranceText: clause.text,
          activeWordIndex: 0,
          totalWords: totalTapeClauseWords,
          isSpeaking: true,
          rate: utterRate,
        });
        this.startWordFallbackFrom({
          myRun,
          words: clauseWords,
          clauseWordOffset: 0,
          startLocalIdx: 0,
          totalWords: totalTapeClauseWords,
          rate: utterRate,
          allowWhilePaused,
        });

        let settled = false;
        let retriedWithDefault = false;
        const clauseSpawnedAtMs = performance.now();
        this.activeClauseStartedAtMs = clauseSpawnedAtMs;
        const safetyMs = Math.max(3200, clause.text.length * 115 + 1400);
        const safetyTimer = this.schedulePausableTimeout(
          () => {
            this.clauseSafetyTimers.delete(safetyTimer);
            if (settled || this.runId !== myRun) return;
            settled = true;
            advanceAfterPause();
          },
          safetyMs,
          allowWhilePaused,
        );
        this.clauseSafetyTimers.add(safetyTimer);

        const finish = () => {
          if (
            myUtterGen !== this.utteranceGeneration ||
            settled ||
            this.runId !== myRun
          ) {
            return;
          }
          settled = true;
          this.stopWordFallbackTimer();
          this.clauseSafetyTimers.delete(safetyTimer);
          this.cancelPausableTimeout(safetyTimer);
          if (this.isPaused && !allowWhilePaused) {
            this.activeTimer = this.schedulePausableTimeout(
              advanceAfterPause,
              16,
              false,
            );
          } else {
            advanceAfterPause();
          }
        };

        const finishTapeAfterFallbackDelay = () => {
          if (
            myUtterGen !== this.utteranceGeneration ||
            settled ||
            this.runId !== myRun
          ) {
            return;
          }
          const elapsedMs = Math.max(0, performance.now() - clauseSpawnedAtMs);
          const estWords = Math.max(
            1,
            clauseWords.length,
            Math.ceil(clause.text.length / 4),
          );
          const minSubMs = Math.min(
            4800,
            Math.max(1200, Math.round((estWords * 300) / Math.max(0.7, utterRate))),
          );
          const remainingMs = Math.max(0, minSubMs - elapsedMs);
          if (remainingMs <= 30) {
            finish();
          } else {
            const fbTimer = this.schedulePausableTimeout(
              () => {
                this.clauseSafetyTimers.delete(fbTimer);
                finish();
              },
              remainingMs,
              allowWhilePaused,
            );
            this.clauseSafetyTimers.add(fbTimer);
          }
        };

        let utteranceStarted = false;
        const bindUtterHandlers = (targetUtter: SpeechSynthesisUtterance) => {
          targetUtter.onstart = () => {
            utteranceStarted = true;
          };
          targetUtter.onboundary = (event: SpeechSynthesisEvent) => {
            if (
              myUtterGen !== this.utteranceGeneration ||
              settled ||
              this.runId !== myRun
            ) {
              return;
            }
            if (event.name === 'word') {
              const localWordIdx = countWordsBefore(clause.text, event.charIndex);
              const clampedIdx = Math.min(
                Math.max(0, totalTapeClauseWords - 1),
                localWordIdx,
              );
              this.setWordProgressState({activeWordIndex: clampedIdx});
              this.startWordFallbackFrom({
                myRun,
                words: clauseWords,
                clauseWordOffset: 0,
                startLocalIdx: clampedIdx,
                totalWords: totalTapeClauseWords,
                rate: utterRate,
                allowWhilePaused,
              });
            }
          };
          targetUtter.onend = finish;
          targetUtter.onerror = () => {
            if (
              myUtterGen !== this.utteranceGeneration ||
              settled ||
              this.runId !== myRun
            ) {
              return;
            }
            if (!retriedWithDefault && targetUtter.voice !== null) {
              retriedWithDefault = true;
              try {
                const retryUtter = new SpeechSynthesisUtterance(clause.text);
                retryUtter.lang = targetUtter.lang;
                retryUtter.rate = targetUtter.rate;
                retryUtter.pitch = targetUtter.pitch;
                retryUtter.volume = targetUtter.volume;
                retryUtter.voice = null;
                bindUtterHandlers(retryUtter);
                this.scheduleSpeakAfterCancel(
                  myRun,
                  myUtterGen,
                  allowWhilePaused,
                  () => {
                    try {
                      const synth = window.speechSynthesis;
                      if (synth.paused && (allowWhilePaused || !this.isPaused)) synth.resume();
                      this.activeClauseStartedAtMs = performance.now();
                      synth.speak(retryUtter);
                    } catch {
                      finishTapeAfterFallbackDelay();
                    }
                  },
                  35,
                );
                return;
              } catch {
                // Fall through to timed subtitle fallback
              }
            }
            finishTapeAfterFallbackDelay();
          };
        };

        bindUtterHandlers(utter);
        this.scheduleSpeakAfterCancel(myRun, myUtterGen, allowWhilePaused, () => {
          try {
            const synth = window.speechSynthesis;
            if (allowWhilePaused) synth.resume();
            this.activeClauseStartedAtMs = performance.now();
            synth.speak(utter);
          } catch {
            finishTapeAfterFallbackDelay();
          }
        });
      } catch {
        advanceAfterPause();
      }
    };

    stepClause();
  }

  /**
   * Speaks a list of parsed clauses sequentially with organic breath pauses,
   * prosody pause multiplier, deterministic micro-jitter, keep-alive guard,
   * radio bed lifecycle, BGM ducking, and 600ms post-final subtitle clear.
   */
  private speakClauseSequence(opts: {
    myRun: number;
    speaker: VoiceSpeaker;
    clauses: VoiceClause[];
    prosody: VoiceProsody;
    channel: VoiceChannel;
    allowWhilePaused?: boolean;
    rawTaggedText?: string;
    onFinalClauseComplete: () => void;
  }) {
    const {
      myRun,
      speaker,
      clauses,
      prosody,
      channel,
      allowWhilePaused = false,
      rawTaggedText,
      onFinalClauseComplete,
    } = opts;
    const normSpeaker = normalizeSpeakerId(speaker);
    const timing = this.getSpeakerBaseTiming(normSpeaker);
    const curve = resolveProsodyCurve(prosody);
    const fullText = clauses.map((c) => c.text).join(' ');
    const clausePauseSumMs = clauses.reduce(
      (acc, c, idx) =>
        acc + (idx + 1 < clauses.length ? Math.round(c.pauseAfterMs * curve.pauseMult) : 0),
      0,
    );
    const maxBeatMs =
      computeMaxBeatDurationMs(
        rawTaggedText ?? fullText,
        prosody,
        timing.baseRate,
      ) + clausePauseSumMs;
    const clauseWordsList = clauses.map((c) => splitSpokenWords(c.text));
    const clauseWordOffsets: number[] = [];
    let runningOffset = 0;
    for (let i = 0; i < clauseWordsList.length; i++) {
      clauseWordOffsets.push(runningOffset);
      runningOffset += clauseWordsList[i].length;
    }
    const allWords = splitSpokenWords(fullText);
    const totalWords = Math.max(runningOffset, allWords.length);
    const nominalRate = Math.max(
      0.72,
      Math.min(1.28, timing.baseRate * curve.rateMult),
    );

    const canSpeak =
      this.enabled &&
      this.masterVolume > 0.005 &&
      this.voiceVolume > 0.005 &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      clauses.length > 0;

    if (channel === 'RADIO') {
      gameAudio.startRadioCarrierBed();
    }
    this.beginDucking();
    this.emitActiveSpeaker(normSpeaker, channel);
    this.setWordProgressState({
      utteranceText: fullText,
      activeWordIndex: 0,
      totalWords,
      isSpeaking: true,
      rate: nominalRate,
    });

    let sequenceCompleted = false;
    const finishSequenceOnce = (forceCancelSynth = false) => {
      if (sequenceCompleted || this.runId !== myRun) return;
      sequenceCompleted = true;
      this.utteranceGeneration += 1;
      this.stopWordFallbackTimer();
      this.cancelPausableTimeout(this.sequenceWatchdogTimer);
      this.sequenceWatchdogTimer = null;
      this.cancelPausableTimeout(this.activeTimer);
      this.activeTimer = null;
      for (const h of this.clauseSafetyTimers) {
        this.cancelPausableTimeout(h);
      }
      this.clauseSafetyTimers.clear();
      this.stopKeepAliveGuard();
      if (
        forceCancelSynth &&
        typeof window !== 'undefined' &&
        'speechSynthesis' in window
      ) {
        try {
          const synth = window.speechSynthesis;
          if (synth.speaking || synth.pending) {
            synth.cancel();
            this.lastCancelAtMs = performance.now();
          }
        } catch {
          // Ignore speech cancel errors
        }
      }
      if (channel === 'RADIO') {
        gameAudio.stopRadioCarrierBed(true);
      }
      this.setWordProgressState({isSpeaking: false});
      this.emitActiveSpeaker(null, null);
      this.onSpeakingChange?.(false);
      onFinalClauseComplete();
    };

    if (!canSpeak) {
      const totalChars = clauses.reduce((acc, c) => acc + c.text.length, 0);
      const fallbackMs = Math.min(maxBeatMs, Math.max(1800, totalChars * 45));
      this.onSpeakingChange?.(true);
      this.startWordFallbackFrom({
        myRun,
        words: allWords,
        clauseWordOffset: 0,
        startLocalIdx: 0,
        totalWords,
        rate: nominalRate,
        allowWhilePaused,
      });
      this.activeTimer = this.schedulePausableTimeout(
        () => {
          finishSequenceOnce(false);
        },
        fallbackMs,
        allowWhilePaused,
      );
      return;
    }

    if (typeof window !== 'undefined') {
      this.cancelPausableTimeout(this.sequenceWatchdogTimer);
      this.sequenceWatchdogTimer = this.schedulePausableTimeout(
        () => {
          finishSequenceOnce(true);
        },
        maxBeatMs,
        allowWhilePaused,
      );
    }

    this.onSpeakingChange?.(true);
    this.startKeepAliveGuard(myRun, allowWhilePaused);

    let index = 0;
    const speakNext = () => {
      if (sequenceCompleted || this.runId !== myRun) return;
      if (index >= clauses.length) {
        finishSequenceOnce(false);
        return;
      }

      const cIdx = index;
      const clause = clauses[cIdx];
      const clauseWords = clauseWordsList[cIdx] ?? [];
      const clauseStartOffset = clauseWordOffsets[cIdx] ?? 0;
      index += 1;
      const isLast = index >= clauses.length;

      try {
        this.utteranceGeneration += 1;
        const myUtterGen = this.utteranceGeneration;
        const utter = new SpeechSynthesisUtterance(clause.text);
        this.applySpeakerProfile(utter, normSpeaker, prosody, clause.text, cIdx);
        const trimmedClause = clause.text.trim();
        let pitchShift = 0;
        let rateShift = 0;
        if (trimmedClause.endsWith('...') || trimmedClause.endsWith('…')) {
          pitchShift = -0.025;
          rateShift = -0.035;
        } else if (trimmedClause.endsWith('?') || trimmedClause.endsWith('？')) {
          pitchShift = 0.035;
          rateShift = -0.015;
        } else if (trimmedClause.endsWith('!') || trimmedClause.endsWith('！')) {
          rateShift = 0.03;
          pitchShift = 0.015;
        }
        utter.pitch = Math.max(0.84, Math.min(1.18, utter.pitch + pitchShift));
        utter.rate = Math.max(0.85, Math.min(1.18, utter.rate + rateShift));
        const utterRate = utter.rate || nominalRate;

        this.setWordProgressState({
          activeWordIndex: Math.min(
            Math.max(0, totalWords - 1),
            clauseStartOffset,
          ),
          rate: utterRate,
        });
        this.startWordFallbackFrom({
          myRun,
          words: clauseWords,
          clauseWordOffset: clauseStartOffset,
          startLocalIdx: 0,
          totalWords,
          rate: utterRate,
          allowWhilePaused,
        });

        let settled = false;
        let retriedWithDefault = false;
        const clauseSpawnedAtMs = performance.now();
        this.activeClauseStartedAtMs = clauseSpawnedAtMs;
        const clauseWatchdogMs = Math.min(
          maxBeatMs,
          computeMaxBeatDurationMs(clause.text, prosody, timing.baseRate),
        );
        const safetyTimer = this.schedulePausableTimeout(
          () => {
            this.clauseSafetyTimers.delete(safetyTimer);
            if (settled || sequenceCompleted || this.runId !== myRun) return;
            settled = true;
            this.utteranceGeneration += 1;
            this.stopWordFallbackTimer();
            try {
              const synth = window.speechSynthesis;
              if (synth.speaking || synth.pending) {
                synth.cancel();
                this.lastCancelAtMs = performance.now();
              }
            } catch {
              // Ignore
            }
            if (isLast) {
              speakNext();
            } else {
              const pauseMs = Math.round(clause.pauseAfterMs * curve.pauseMult);
              this.activeTimer = this.schedulePausableTimeout(
                speakNext,
                pauseMs,
                allowWhilePaused,
              );
            }
          },
          clauseWatchdogMs,
          allowWhilePaused,
        );
        this.clauseSafetyTimers.add(safetyTimer);

        const finishClause = () => {
          if (
            myUtterGen !== this.utteranceGeneration ||
            settled ||
            sequenceCompleted ||
            this.runId !== myRun
          ) {
            return;
          }
          settled = true;
          this.stopWordFallbackTimer();
          this.clauseSafetyTimers.delete(safetyTimer);
          this.cancelPausableTimeout(safetyTimer);
          const advance = () => {
            if (sequenceCompleted || this.runId !== myRun) return;
            if (isLast) {
              speakNext();
            } else {
              const pauseMs = Math.round(clause.pauseAfterMs * curve.pauseMult);
              this.activeTimer = this.schedulePausableTimeout(
                () => {
                  if (this.runId !== myRun) return;
                  speakNext();
                },
                pauseMs,
                allowWhilePaused,
              );
            }
          };
          if (this.isPaused && !allowWhilePaused) {
            this.activeTimer = this.schedulePausableTimeout(advance, 16, false);
          } else {
            advance();
          }
        };

        const finishClauseAfterFallbackDelay = () => {
          if (
            myUtterGen !== this.utteranceGeneration ||
            settled ||
            sequenceCompleted ||
            this.runId !== myRun
          ) {
            return;
          }
          const elapsedMs = Math.max(0, performance.now() - clauseSpawnedAtMs);
          const estWords = Math.max(
            1,
            clauseWords.length,
            Math.ceil(clause.text.length / 4),
          );
          const minSubtitleMs = Math.min(
            4800,
            Math.max(1200, Math.round((estWords * 300) / Math.max(0.7, utterRate))),
          );
          const remainingMs = Math.max(0, minSubtitleMs - elapsedMs);
          if (remainingMs <= 30) {
            finishClause();
          } else {
            const fbTimer = this.schedulePausableTimeout(
              () => {
                this.clauseSafetyTimers.delete(fbTimer);
                finishClause();
              },
              remainingMs,
              allowWhilePaused,
            );
            this.clauseSafetyTimers.add(fbTimer);
          }
        };

        let utteranceStarted = false;
        const bindUtterHandlers = (targetUtter: SpeechSynthesisUtterance) => {
          targetUtter.onstart = () => {
            utteranceStarted = true;
          };
          targetUtter.onboundary = (event: SpeechSynthesisEvent) => {
            if (
              myUtterGen !== this.utteranceGeneration ||
              settled ||
              sequenceCompleted ||
              this.runId !== myRun
            ) {
              return;
            }
            if (event.name === 'word') {
              const localIdx = countWordsBefore(clause.text, event.charIndex);
              const globalIdx = Math.min(
                Math.max(0, totalWords - 1),
                clauseStartOffset + localIdx,
              );
              this.setWordProgressState({activeWordIndex: globalIdx});
              this.startWordFallbackFrom({
                myRun,
                words: clauseWords,
                clauseWordOffset: clauseStartOffset,
                startLocalIdx: localIdx,
                totalWords,
                rate: utterRate,
                allowWhilePaused,
              });
            }
          };
          targetUtter.onend = finishClause;
          targetUtter.onerror = () => {
            if (
              myUtterGen !== this.utteranceGeneration ||
              settled ||
              sequenceCompleted ||
              this.runId !== myRun
            ) {
              return;
            }
            if (!retriedWithDefault && targetUtter.voice !== null) {
              retriedWithDefault = true;
              try {
                const retryUtter = new SpeechSynthesisUtterance(clause.text);
                retryUtter.lang = targetUtter.lang;
                retryUtter.rate = targetUtter.rate;
                retryUtter.pitch = targetUtter.pitch;
                retryUtter.volume = targetUtter.volume;
                retryUtter.voice = null;
                bindUtterHandlers(retryUtter);
                this.scheduleSpeakAfterCancel(
                  myRun,
                  myUtterGen,
                  allowWhilePaused,
                  () => {
                    try {
                      const synth = window.speechSynthesis;
                      if (synth.paused && (allowWhilePaused || !this.isPaused)) synth.resume();
                      this.activeClauseStartedAtMs = performance.now();
                      synth.speak(retryUtter);
                    } catch {
                      finishClauseAfterFallbackDelay();
                    }
                  },
                  35,
                );
                return;
              } catch {
                // Fall through to timed subtitle fallback
              }
            }
            finishClauseAfterFallbackDelay();
          };
        };

        bindUtterHandlers(utter);
        this.scheduleSpeakAfterCancel(myRun, myUtterGen, allowWhilePaused, () => {
          try {
            const synth = window.speechSynthesis;
            if (synth.paused && (allowWhilePaused || !this.isPaused)) {
              synth.resume();
            }
            this.activeClauseStartedAtMs = performance.now();
            synth.speak(utter);
            // Start watchdog: if browser cloud/selected voice stalls before onstart,
            // fall back immediately to OS default voice (voice = null).
            const startGuard = this.schedulePausableTimeout(
              () => {
                this.clauseSafetyTimers.delete(startGuard);
                if (
                  utteranceStarted ||
                  settled ||
                  sequenceCompleted ||
                  myUtterGen !== this.utteranceGeneration ||
                  this.runId !== myRun
                ) {
                  return;
                }
                if (!retriedWithDefault && utter.voice !== null) {
                  retriedWithDefault = true;
                  try {
                    if (synth.speaking || synth.pending) {
                      this.lastCancelAtMs = performance.now();
                      synth.cancel();
                    }
                    const retryUtter = new SpeechSynthesisUtterance(clause.text);
                    retryUtter.lang = utter.lang;
                    retryUtter.rate = utter.rate;
                    retryUtter.pitch = utter.pitch;
                    retryUtter.volume = utter.volume;
                    retryUtter.voice = null;
                    bindUtterHandlers(retryUtter);
                    this.scheduleSpeakAfterCancel(
                      myRun,
                      myUtterGen,
                      allowWhilePaused,
                      () => {
                        try {
                          if (synth.paused && (allowWhilePaused || !this.isPaused)) {
                            synth.resume();
                          }
                          this.activeClauseStartedAtMs = performance.now();
                          synth.speak(retryUtter);
                        } catch {
                          finishClauseAfterFallbackDelay();
                        }
                      },
                      40,
                    );
                  } catch {
                    finishClauseAfterFallbackDelay();
                  }
                }
              },
              1000,
              allowWhilePaused,
            );
            this.clauseSafetyTimers.add(startGuard);
          } catch {
            finishClauseAfterFallbackDelay();
          }
        });
      } catch {
        finishSequenceOnce(true);
      }
    };

    speakNext();
  }

  /**
   * Tier 1 (`DEFEAT`): Queues two distinct Neural TTS voices during the 3.2s
   * defeat sequence over the RADIO carrier bed, honoring Beat 1 at 0.4s and
   * Beat 2 at >=1.7s without premature cutoff.
   */
  playDefeatRadioSequence(opts: {
    operativeId: 'vance' | 'elena';
    onSubtitle: (speaker: VoiceSpeaker, cleanText: string) => void;
    onDone?: () => void;
  }): void {
    const {operativeId, onSubtitle, onDone} = opts;
    this.cancel();
    this.activeKind = 'PRIORITY';
    this.activeTier = 1;
    const myRun = this.runId;
    const seqStartMs = performance.now();

    const beat1Speaker: VoiceSpeaker =
      operativeId === 'elena' ? 'ELENA' : 'VANCE';
    const locDefeat = getLocaleNarrativePack(
      localizationDirector.getLocale(),
    )?.defeat;
    const beat1Raw = locDefeat
      ? operativeId === 'elena'
        ? locDefeat.elenaBeat1
        : locDefeat.vanceBeat1
      : operativeId === 'elena'
        ? "The sample... can't let Aegis... bury it..."
        : 'No... not like this... Hale, get the data...';
    const beat2Raw = locDefeat
      ? operativeId === 'elena'
        ? locDefeat.elenaBeat2
        : locDefeat.vanceBeat2
      : operativeId === 'elena'
        ? "Elena, come in! Doctor Rostova, do you copy? Signal's flatlined!"
        : 'Vance? Vance, respond! Come in! Lost his signal!';

    const beat1Parsed = parseVoiceClauses(beat1Raw);
    const beat2Parsed = parseVoiceClauses(beat2Raw);

    this.beginDucking();

    const launchBeat2 = () => {
      if (this.runId !== myRun) return;
      this.cancelSubtitleClearTimer();
      onSubtitle('HALE', beat2Parsed.cleanSubtitle);

      this.speakClauseSequence({
        myRun,
        speaker: 'HALE',
        clauses: beat2Parsed.clauses,
        prosody: 'URGENT',
        channel: 'RADIO',
        onFinalClauseComplete: () => {
          if (this.runId !== myRun) return;
          this.activeKind = 'NONE';
          this.activeTier = 0;
          this.scheduleRestoreDucking(400);
          this.scheduleSubtitleClear(600);
          onDone?.();
        },
      });
    };

    const scheduleBeat2AfterMinDelay = () => {
      if (this.runId !== myRun) return;
      const elapsed = performance.now() - seqStartMs;
      const waitMs = Math.max(0, 1700 - elapsed);
      if (waitMs <= 16) {
        launchBeat2();
      } else {
        this.activeTimer = this.schedulePausableTimeout(() => {
          if (this.runId !== myRun) return;
          launchBeat2();
        }, waitMs);
      }
    };

    // Beat 1 at 0.4s (400ms)
    this.activeTimer = this.schedulePausableTimeout(() => {
      if (this.runId !== myRun) return;
      this.cancelSubtitleClearTimer();
      onSubtitle(beat1Speaker, beat1Parsed.cleanSubtitle);

      this.speakClauseSequence({
        myRun,
        speaker: beat1Speaker,
        clauses: beat1Parsed.clauses,
        prosody: 'SHAKEN_BREATHLESS',
        channel: 'RADIO',
        onFinalClauseComplete: () => {
          if (this.runId !== myRun) return;
          scheduleBeat2AfterMinDelay();
        },
      });
    }, 400);
  }

  /**
   * Tier 1 (`CUTSCENE`): Multi-speaker standoff or discovery dialogue beats
   * with clause micro-chunking, prosody curves, and per-beat RADIO/LOCAL channel.
   */
  speakStandoffBeats(
    beats: {
      speaker: VoiceSpeaker;
      text: string;
      minStartMs?: number;
      prosody?: VoiceProsody;
      channel?: VoiceChannel;
      onBeatStart?: () => void;
    }[],
    onSubtitle?: (speaker: VoiceSpeaker, cleanText: string) => void,
    onDone?: () => void,
    onBeatComplete?: (beatIndex: number) => void,
  ): void {
    this.cancel();
    if (beats.length === 0) {
      onDone?.();
      return;
    }

    this.activeKind = 'PRIORITY';
    this.activeTier = 1;
    const myRun = this.runId;
    const seqStartMs = performance.now();

    this.beginDucking();

    let index = 0;
    const runNextBeat = () => {
      if (this.runId !== myRun) return;
      if (index >= beats.length) {
        gameAudio.stopRadioCarrierBed(true);
        this.activeKind = 'NONE';
        this.activeTier = 0;
        this.onSpeakingChange?.(false);
        this.scheduleRestoreDucking(400);
        this.scheduleSubtitleClear(600);
        onDone?.();
        this.flushQueuedTier2IfAny();
        return;
      }

      const beatIdx = index;
      const beat = beats[beatIdx];
      index += 1;

      const launchBeat = () => {
        if (this.runId !== myRun) return;
        const {cleanSubtitle, clauses} = parseVoiceClauses(beat.text);
        const beatChannel = beat.channel ?? inferDefaultChannel(beat.speaker);
        const beatProsody = beat.prosody ?? 'URGENT';

        this.cancelSubtitleClearTimer();
        beat.onBeatStart?.();
        onSubtitle?.(beat.speaker, cleanSubtitle);

        this.speakClauseSequence({
          myRun,
          speaker: beat.speaker,
          clauses,
          rawTaggedText: beat.text,
          prosody: beatProsody,
          channel: beatChannel,
          onFinalClauseComplete: () => {
            if (this.runId !== myRun) return;
            onBeatComplete?.(beatIdx);
            this.activeTimer = this.schedulePausableTimeout(() => {
              if (this.runId !== myRun) return;
              runNextBeat();
            }, 90);
          },
        });
      };

      const elapsed = performance.now() - seqStartMs;
      const waitMs = Math.max(0, (beat.minStartMs ?? 0) - elapsed);
      if (waitMs <= 16) {
        launchBeat();
      } else {
        this.activeTimer = this.schedulePausableTimeout(() => {
          if (this.runId !== myRun) return;
          launchBeat();
        }, waitMs);
      }
    };

    runNextBeat();
  }

  /**
   * Plays a spoken line under strict 3-Tier Priority Queue rules:
   * - Tier 1 (`CUTSCENE`/`DEFEAT`): Interrupts Tier 2 & Tier 3 immediately.
   * - Tier 2 (`OVERLORD_RADIO`/`BREADCRUMB`): Interrupts Tier 3 immediately; queues behind active Tier 1.
   * - Tier 3 (`AMBIENT_BANTER`): Drops cleanly if Tier 1 or Tier 2 is currently active.
   */
  speakLine(
    speaker: VoiceSpeaker,
    taggedText: string,
    onSubtitle?: (speaker: VoiceSpeaker, cleanText: string) => void,
    onDone?: () => void,
    options?: SpeakLineOptions,
  ): void {
    const normSpeaker = normalizeSpeakerId(speaker);
    const tier: SpeechPriorityTier = options?.tier ?? 2;
    const channel: VoiceChannel =
      options?.channel ?? inferDefaultChannel(normSpeaker);
    const prosody: VoiceProsody = options?.prosody ?? 'NORMAL';
    const allowWhilePaused = Boolean(options?.allowWhilePaused);
    const {cleanSubtitle, clauses} = parseVoiceClauses(taggedText);

    // Tier 3 drops cleanly if Tier 1 or Tier 2 (or cassette tape) is active
    if (
      tier === 3 &&
      (this.activeTier === 1 ||
        this.activeTier === 2 ||
        this.tapeSession?.status === 'PLAYING' ||
        this.queuedTier2 !== null)
    ) {
      return;
    }

    // Preserve active Walk-and-Listen Cassette unless Tier 1 or explicit forceInterruptTape
    if (
      this.tapeSession?.status === 'PLAYING' &&
      tier !== 1 &&
      !options?.forceInterruptTape
    ) {
      this.cancelSubtitleClearTimer();
      onSubtitle?.(normSpeaker, cleanSubtitle);
      if (tier === 2 || tier === 3) {
        this.scheduleSubtitleSafetyClear(4200, allowWhilePaused);
      }
      onDone?.();
      return;
    }

    // Tier 2 queues cleanly behind an active Tier 1 cutscene/defeat (superseding any older queued Tier 2)
    if (tier === 2 && this.activeTier === 1) {
      this.queuedTier2 = {
        speaker: normSpeaker,
        taggedText,
        onSubtitle,
        onDone,
        prosody,
        channel,
      };
      return;
    }

    // Interrupt lower or equal active priority cleanly
    if (tier === 1) {
      this.queuedTier2 = null;
    }
    this.interruptActiveForHigherTier(true);

    this.activeKind = tier === 3 ? 'AMBIENT' : 'PRIORITY';
    this.activeTier = tier;
    const myRun = this.runId;

    this.cancelSubtitleClearTimer();
    onSubtitle?.(normSpeaker, cleanSubtitle);
    if (tier === 2 || tier === 3) {
      this.scheduleSubtitleSafetyClear(4200, allowWhilePaused);
    }

    this.speakClauseSequence({
      myRun,
      speaker: normSpeaker,
      clauses,
      rawTaggedText: taggedText,
      prosody,
      channel,
      allowWhilePaused,
      onFinalClauseComplete: () => {
        if (this.runId !== myRun) return;
        this.activeKind = 'NONE';
        this.activeTier = 0;
        this.scheduleRestoreDucking(400, allowWhilePaused);
        this.scheduleSubtitleClear(600, allowWhilePaused);
        onDone?.();
        if (tier === 1) {
          this.flushQueuedTier2IfAny();
        }
      },
    });
  }

  /**
   * Plays a short contextual combat bark (max 7 words, zero hyphens/dashes) on Tier 3
   * over the LOCAL channel, respecting Voice ON/OFF, `[ESC]` True Engine Pause, `-6 dB`
   * music ducking, and 2-line yellow active-word subtitles (`KaraokeSubtitle`).
   * Drops cleanly if a Tier 1 cutscene, Tier 2 radio call, cassette tape, or another bark is active.
   */
  playCombatBark(
    speaker: VoiceSpeaker,
    rawText: string,
    onSubtitle?: (speaker: VoiceSpeaker, cleanText: string) => void,
    prosody: VoiceProsody = 'URGENT',
  ): boolean {
    if (
      this.activeTier !== 0 ||
      this.activeKind !== 'NONE' ||
      this.tapeSession?.status === 'PLAYING' ||
      this.queuedTier2 !== null
    ) {
      return false;
    }
    const cleanText = sanitizeDialogueAndHudText(rawText);
    if (!cleanText) return false;
    this.speakLine(speaker, cleanText, onSubtitle, undefined, {
      tier: 3,
      channel: 'LOCAL',
      prosody,
    });
    return true;
  }

  /**
   * Tier 3 (`AMBIENT_BANTER`): Plays a brief, soft-volume, non-blocking
   * 1-line or 2-line ambient exchange. Drops cleanly if Tier 1 or Tier 2 is active!
   */
  speakAmbientExchange(
    lines: {
      speaker: VoiceSpeaker;
      text: string;
      prosody?: VoiceProsody;
      channel?: VoiceChannel;
    }[],
    onSubtitle?: (speaker: VoiceSpeaker, cleanText: string) => void,
    onDone?: () => void,
  ): void {
    if (
      lines.length === 0 ||
      this.activeTier !== 0 ||
      this.activeKind !== 'NONE' ||
      this.tapeSession?.status === 'PLAYING' ||
      this.queuedTier2 !== null
    ) {
      return;
    }

    this.clearActiveTimers();
    this.cancelSpeechOnly();
    this.activeKind = 'AMBIENT';
    this.activeTier = 3;
    const myRun = this.runId;

    this.beginDucking();

    let index = 0;
    const speakNext = () => {
      if (this.runId !== myRun) return;
      if (index >= lines.length) {
        gameAudio.stopRadioCarrierBed(true);
        this.activeKind = 'NONE';
        this.activeTier = 0;
        this.onSpeakingChange?.(false);
        this.scheduleRestoreDucking(400);
        this.scheduleSubtitleClear(600);
        onDone?.();
        return;
      }

      const item = lines[index];
      index += 1;
      const itemSpeaker = normalizeSpeakerId(item.speaker);
      const {cleanSubtitle, clauses} = parseVoiceClauses(item.text);
      const itemChannel = item.channel ?? inferDefaultChannel(itemSpeaker);
      const itemProsody = item.prosody ?? 'DRY';

      this.cancelSubtitleClearTimer();
      onSubtitle?.(itemSpeaker, cleanSubtitle);
      this.scheduleSubtitleSafetyClear(4200, false);

      this.speakClauseSequence({
        myRun,
        speaker: itemSpeaker,
        clauses,
        rawTaggedText: item.text,
        prosody: itemProsody,
        channel: itemChannel,
        onFinalClauseComplete: () => {
          if (this.runId !== myRun) return;
          this.activeTimer = this.schedulePausableTimeout(() => {
            if (this.runId !== myRun) return;
            speakNext();
          }, 240);
        },
      });
    };

    speakNext();
  }
}

export const voiceDirector = new VoiceDirectorService();
export const VoiceDirector = voiceDirector;

export function singKaraokePhrase(opts: {
  speaker: string;
  text: string;
  pitch: number;
  rate: number;
  muted: boolean;
}): void {
  voiceDirector.singKaraokePhrase(opts);
}

export function stopKaraokeSinging(): void {
  voiceDirector.stopKaraokeSinging();
}

export function unlockSpeechOnUserGesture(): void {
  voiceDirector.unlockSpeechOnUserGesture();
}
