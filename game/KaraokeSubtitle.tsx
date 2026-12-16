import React, {useEffect, useMemo, useState} from 'react';
import {sanitizeDialogueAndHudText} from '../constants';
import {stripTacticalColorMarkup, voiceDirector, VoiceWordProgressState} from './voiceDirector';

export interface KaraokeSubtitleProps {
  text: string;
  activeWordIndex?: number | null;
  externalWordProgress?: number | null;
  explicitLines?: readonly [string, string] | null;
  active?: boolean;
  rate?: number;
  paused?: boolean;
  className?: string;
}

export function cleanKaraokeText(raw: string): string {
  if (!raw) return '';
  return sanitizeDialogueAndHudText(
    stripTacticalColorMarkup(raw)
      .replace(/\[(?:short|beat|long)\]/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  );
}

function tokenizeWordsForKaraoke(cleanText: string): string[] {
  if (!cleanText) return [];
  const spaceTokens = cleanText.split(/\s+/).filter(Boolean);
  if (spaceTokens.length > 1) return spaceTokens;

  // Fallback for continuous CJK scripts with minimal whitespace
  const single = spaceTokens[0] ?? '';
  if (single.length <= 14) return single ? [single] : [];
  const cjkTokens: string[] = [];
  let buf = '';
  for (let i = 0; i < single.length; i++) {
    const ch = single[i];
    buf += ch;
    const isBreakPunct = /[，、。！？；：]/.test(ch);
    if (isBreakPunct || buf.length >= 4) {
      cjkTokens.push(buf);
      buf = '';
    }
  }
  if (buf) cjkTokens.push(buf);
  return cjkTokens;
}

function splitChunkIntoBalancedTwoLines(words: string[]): string[] {
  if (words.length === 0) return [];
  const full = words.join(' ');
  if (words.length === 1 || full.length <= 44) {
    return [full];
  }

  let bestIdx = 1;
  let bestScore = Infinity;

  for (let i = 1; i < words.length; i++) {
    const line1 = words.slice(0, i).join(' ');
    const line2 = words.slice(i).join(' ');

    let score = Math.abs(line1.length - line2.length);

    if (line1.length > 46) {
      score += (line1.length - 46) * 9;
    }
    if (line2.length > 46) {
      score += (line2.length - 46) * 9;
    }
    if (line1.length < 22 && line2.length > 34) {
      score += (22 - line1.length) * 2;
    }
    if (line2.length < 18 && words.length >= 4) {
      score += (18 - line2.length) * 2.5;
    }
    if (words.length >= 4 && (i === 1 || i === words.length - 1)) {
      score += 32;
    }
    if (/[,.;:!?。，、！？]$/.test(line1)) {
      score -= 11;
    }

    if (score < bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  return [words.slice(0, bestIdx).join(' '), words.slice(bestIdx).join(' ')];
}

/**
 * Splits spoken text into complete 2-line chunks, where each line targets
 * 34 to 46 characters and balances near the midpoint at natural punctuation
 * or space boundaries without leaving 1-word orphans.
 */
export function splitBalancedTwoLineChunks(text: string): string[][] {
  const clean = cleanKaraokeText(text);
  if (!clean) return [];

  const words = tokenizeWordsForKaraoke(clean);
  if (words.length === 0) return [];

  const chunks: string[][] = [];
  let cursor = 0;

  while (cursor < words.length) {
    const remainingTotal = words.slice(cursor).join(' ');
    if (remainingTotal.length <= 86) {
      chunks.push(splitChunkIntoBalancedTwoLines(words.slice(cursor)));
      break;
    }

    // Gather up to ~86 characters for this 2-line chunk (targeting 34-46 chars per line)
    let end = cursor + 1;
    let curLen = words[cursor].length;
    let bestNaturalEnd = -1;

    while (end < words.length) {
      const nextLen = curLen + 1 + words[end].length;
      if (nextLen > 88) break;
      curLen = nextLen;
      end += 1;

      const lastWord = words[end - 1];
      if (curLen >= 52 && /[.!?。！？]$/.test(lastWord)) {
        bestNaturalEnd = end;
        break;
      }
      if (curLen >= 62 && /[,;:，、；：]$/.test(lastWord)) {
        bestNaturalEnd = end;
      }
    }

    let splitAt = bestNaturalEnd !== -1 ? bestNaturalEnd : end;

    // Prevent 1-word orphan chunk at the very end
    const tailCount = words.length - splitAt;
    if (tailCount === 1) {
      const tailLen = curLen + 1 + words[words.length - 1].length;
      if (tailLen <= 94) {
        splitAt = words.length;
      } else if (splitAt - cursor >= 4) {
        splitAt -= 1;
      }
    }

    chunks.push(splitChunkIntoBalancedTwoLines(words.slice(cursor, splitAt)));
    cursor = splitAt;
  }

  return chunks;
}

interface IndexedKaraokeChunk {
  lines: {word: string; globalIndex: number}[][];
  startWordIndex: number;
  endWordIndex: number;
}

function buildIndexedChunks(text: string): {
  chunks: IndexedKaraokeChunk[];
  flatWords: string[];
} {
  const lineGroups = splitBalancedTwoLineChunks(text);
  const chunks: IndexedKaraokeChunk[] = [];
  const flatWords: string[] = [];
  let gIdx = 0;

  for (let c = 0; c < lineGroups.length; c++) {
    const linesStr = lineGroups[c];
    const startWordIndex = gIdx;
    const indexedLines: {word: string; globalIndex: number}[][] = [];

    for (let l = 0; l < linesStr.length; l++) {
      const lineWords = linesStr[l].split(/\s+/).filter(Boolean);
      const lineItems: {word: string; globalIndex: number}[] = [];
      for (let w = 0; w < lineWords.length; w++) {
        lineItems.push({word: lineWords[w], globalIndex: gIdx});
        flatWords.push(lineWords[w]);
        gIdx += 1;
      }
      if (lineItems.length > 0) {
        indexedLines.push(lineItems);
      }
    }

    if (indexedLines.length > 0) {
      chunks.push({
        lines: indexedLines,
        startWordIndex,
        endWordIndex: gIdx - 1,
      });
    }
  }

  return {chunks, flatWords};
}

function normalizeForMatch(raw: string): string {
  return cleanKaraokeText(raw).toLowerCase();
}

export const KaraokeSubtitle: React.FC<KaraokeSubtitleProps> = ({
  text,
  activeWordIndex = null,
  externalWordProgress = null,
  explicitLines = null,
  active = true,
  rate = 1,
  paused = false,
  className = '',
}) => {
  const cleanText = useMemo(() => cleanKaraokeText(text), [text]);
  const cleanLine1 = useMemo(
    () => (explicitLines ? cleanKaraokeText(explicitLines[0]) : ''),
    [explicitLines],
  );
  const cleanLine2 = useMemo(
    () => (explicitLines ? cleanKaraokeText(explicitLines[1]) : ''),
    [explicitLines],
  );
  const {chunks, flatWords} = useMemo(() => {
    if (cleanLine1 || cleanLine2) {
      const linesRaw = [cleanLine1, cleanLine2].filter(Boolean);
      const flat: string[] = [];
      const indexedLines: {word: string; globalIndex: number}[][] = [];
      let gIdx = 0;
      for (let l = 0; l < linesRaw.length; l++) {
        const lineWords = tokenizeWordsForKaraoke(linesRaw[l]);
        const lineItems: {word: string; globalIndex: number}[] = [];
        for (let w = 0; w < lineWords.length; w++) {
          lineItems.push({word: lineWords[w], globalIndex: gIdx});
          flat.push(lineWords[w]);
          gIdx += 1;
        }
        if (lineItems.length > 0) {
          indexedLines.push(lineItems);
        }
      }
      if (indexedLines.length > 0) {
        return {
          chunks: [
            {
              lines: indexedLines,
              startWordIndex: 0,
              endWordIndex: gIdx - 1,
            },
          ],
          flatWords: flat,
        };
      }
    }
    return buildIndexedChunks(cleanText);
  }, [cleanText, cleanLine1, cleanLine2]);

  const [voiceProgress, setVoiceProgress] = useState<VoiceWordProgressState>(
    () => voiceDirector.getWordProgress(),
  );

  useEffect(() => {
    return voiceDirector.subscribeWordProgress((next) => {
      setVoiceProgress(next);
    });
  }, []);

  const normText = useMemo(() => normalizeForMatch(cleanText), [cleanText]);
  const normVoice = useMemo(
    () => normalizeForMatch(voiceProgress.utteranceText),
    [voiceProgress.utteranceText],
  );

  const voiceMatches = Boolean(
    voiceProgress.isSpeaking &&
      normText &&
      normVoice &&
      (normVoice === normText ||
        normVoice.includes(normText) ||
        normText.includes(normVoice)),
  );

  const voiceActiveIndex = useMemo(() => {
    if (!voiceMatches || flatWords.length === 0) return null;
    if (normVoice === normText) {
      return Math.max(
        0,
        Math.min(flatWords.length - 1, voiceProgress.activeWordIndex),
      );
    }
    // Offset alignment when current subtitle is a sub-clause of a multi-clause utterance
    const subStartChar = normVoice.indexOf(normText);
    if (subStartChar >= 0) {
      const prefix = normVoice.slice(0, subStartChar).trim();
      const offsetWords = prefix ? prefix.split(/\s+/).length : 0;
      return Math.max(
        0,
        Math.min(
          flatWords.length - 1,
          voiceProgress.activeWordIndex - offsetWords,
        ),
      );
    }
    return Math.max(
      0,
      Math.min(flatWords.length - 1, voiceProgress.activeWordIndex),
    );
  }, [
    voiceMatches,
    flatWords.length,
    normVoice,
    normText,
    voiceProgress.activeWordIndex,
  ]);

  const effectivePaused = paused || voiceProgress.isPaused;
  const hasExternalProgress =
    externalWordProgress !== null &&
    externalWordProgress !== undefined &&
    Number.isFinite(externalWordProgress);
  const shouldRunLocalFallback =
    active &&
    !hasExternalProgress &&
    (activeWordIndex === null || activeWordIndex === undefined) &&
    voiceActiveIndex === null &&
    flatWords.length > 0;

  const [localWordIdx, setLocalWordIdx] = useState<number>(0);

  useEffect(() => {
    setLocalWordIdx(0);
  }, [cleanText]);

  useEffect(() => {
    if (!shouldRunLocalFallback || effectivePaused) return;
    if (localWordIdx >= flatWords.length - 1) return;

    const currentWord = flatWords[localWordIdx] ?? '';
    const effectiveRate = Math.max(0.5, voiceProgress.rate || rate || 1);
    const wordMs = Math.max(
      175,
      Math.min(540, Math.round((135 + currentWord.length * 36) / effectiveRate)),
    );
    const tid = window.setTimeout(() => {
      setLocalWordIdx((prev) => Math.min(flatWords.length - 1, prev + 1));
    }, wordMs);
    return () => window.clearTimeout(tid);
  }, [
    shouldRunLocalFallback,
    effectivePaused,
    localWordIdx,
    flatWords,
    rate,
    voiceProgress.rate,
  ]);

  if (chunks.length === 0) return null;

  const externalProgressIndex =
    hasExternalProgress && flatWords.length > 0
      ? Math.max(
          0,
          Math.min(
            flatWords.length - 1,
            Math.floor(
              Math.max(0, Math.min(0.9999, externalWordProgress as number)) *
                flatWords.length,
            ),
          ),
        )
      : null;

  const resolvedWordIndex =
    activeWordIndex !== null && activeWordIndex !== undefined
      ? Math.max(0, Math.min(flatWords.length - 1, activeWordIndex))
      : externalProgressIndex !== null
        ? externalProgressIndex
        : voiceActiveIndex !== null
          ? voiceActiveIndex
          : active
            ? Math.max(0, Math.min(flatWords.length - 1, localWordIdx))
            : -1;

  const activeChunk =
    resolvedWordIndex >= 0
      ? (chunks.find(
          (ch) =>
            resolvedWordIndex >= ch.startWordIndex &&
            resolvedWordIndex <= ch.endWordIndex,
        ) ?? chunks[chunks.length - 1])
      : chunks[0];

  return (
    <span
      className={`inline-flex flex-col items-center justify-center gap-0.5 leading-snug ${className}`}>
      {activeChunk.lines.map((lineWords, lineIdx) => (
        <span
          key={lineIdx}
          className="block text-center whitespace-normal break-words">
          {lineWords.map((item, wIdx) => {
            const isActiveWord =
              active && item.globalIndex === resolvedWordIndex;
            return (
              <React.Fragment key={item.globalIndex}>
                {wIdx > 0 && ' '}
                <span
                  data-karaoke-active={isActiveWord ? 'true' : 'false'}
                  style={{
                    display: 'inline-block',
                    color: isActiveWord ? '#FACC15' : '#F8FAFC',
                    fontWeight: isActiveWord ? 700 : 500,
                    transform: isActiveWord ? 'scale(1.12)' : 'scale(1)',
                    transformOrigin: 'center bottom',
                    transition:
                      'transform 110ms ease-out, color 110ms ease-out',
                    textShadow: '0 2px 6px rgba(0,0,0,0.95)',
                    padding: isActiveWord ? '0 2px' : undefined,
                  }}>
                  {item.word}
                </span>
              </React.Fragment>
            );
          })}
        </span>
      ))}
    </span>
  );
};
