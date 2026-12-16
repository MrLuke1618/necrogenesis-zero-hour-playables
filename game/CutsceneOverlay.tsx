import React from 'react';
import {sanitizeDialogueAndHudText} from '../constants';
import {DESIGN_TOKENS} from '../theme';
import {gameAudio, useIsMobile} from '../utils/helper';
import {
  CutscenePortraitCharacter,
  CutscenePortraitFrame,
} from './CharacterSprites';
import {
  CutsceneHudSnapshot,
  SHOT_FORMAT_LABELS,
} from './cutsceneDirector';
import {KaraokeSubtitle} from './KaraokeSubtitle';
import {normalizeSpeakerId, stripTacticalColorMarkup} from './voiceDirector';

export interface CutsceneOverlayProps {
  cutsceneHudState: CutsceneHudSnapshot;
  operativeId: 'vance' | 'elena';
  isVoiceSpeaking: boolean;
  hp: number;
  maxHp: number;
  infected: boolean;
  isPaused?: boolean;
  onContinueBeat: () => void;
  onSkipCutscene: () => void;
}

function cleanCutsceneLabel(raw: string): string {
  return sanitizeDialogueAndHudText(
    stripTacticalColorMarkup(raw)
      .replace(/\s*\/\/\s*/g, ' • ')
      .replace(/\.\.\./g, ' ')
      .replace(/_/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  );
}

function resolvePortraitCharacter(
  speaker: string,
  operativeId: 'vance' | 'elena',
): CutscenePortraitCharacter {
  const norm = normalizeSpeakerId(speaker);
  if (norm === 'OVERLORD_HALE' || norm === 'HALE') return 'HALE';
  if (norm === 'ELENA' || norm === 'ELENA_ROSTOVA') return 'ELENA';
  if (norm === 'VANCE' || norm === 'MARCUS_VANCE') return 'VANCE';
  if (norm === 'SUIT_BLACK_BOX') return 'DANIEL';
  if (norm === 'ARCHITECT') return 'ARCHITECT';
  if (
    norm === 'FACILITY_AI' ||
    norm === 'SYSTEM_TERMINAL' ||
    norm === 'VAULT_TERMINAL'
  ) {
    return 'SYSTEM';
  }
  return operativeId === 'elena' ? 'ELENA' : 'VANCE';
}

function resolveSpeakerMeta(speaker: string): {
  name: string;
  role: string;
  accent: string;
} {
  const norm = normalizeSpeakerId(speaker);
  switch (norm) {
    case 'OVERLORD_HALE':
    case 'HALE':
      return {
        name: 'OVERLORD HALE',
        role: '94.8 MHz COMMAND OVERWATCH',
        accent: '#22D3EE',
      };
    case 'ELENA':
    case 'ELENA_ROSTOVA':
      return {
        name: 'DR. ELENA ROSTOVA',
        role: 'BIO SCI • CRYO RESEARCH',
        accent: '#67E8F9',
      };
    case 'VANCE':
    case 'MARCUS_VANCE':
      return {
        name: 'MARCUS VANCE',
        role: 'RECON 01 • CONTRACT EXTRACTION',
        accent: '#FFF3B0',
      };
    case 'SUIT_BLACK_BOX':
      return {
        name: 'DR. DANIEL VANCE',
        role: 'SECTOR 04 • SUIT BLACK BOX',
        accent: '#F59E0B',
      };
    case 'ARCHITECT':
      return {
        name: 'THE ARCHITECT',
        role: 'SECTOR 00 • DEV SANDBOX',
        accent: '#C084FC',
      };
    case 'FACILITY_AI':
    case 'SYSTEM_TERMINAL':
    case 'VAULT_TERMINAL':
    default:
      return {
        name: 'CRADLE SYSTEM',
        role: 'AEGIS TELEMETRY FEED',
        accent: '#22D3EE',
      };
  }
}

export const CutsceneOverlay: React.FC<CutsceneOverlayProps> = ({
  cutsceneHudState,
  operativeId,
  isVoiceSpeaking,
  hp,
  maxHp,
  infected,
  isPaused = false,
  onContinueBeat,
  onSkipCutscene,
}) => {
  const hookMobile = useIsMobile();
  if (!cutsceneHudState.active) return null;

  const sceneLabel = cleanCutsceneLabel(
    cutsceneHudState.titleBadge || 'SECTOR 09 FEED',
  );
  const shotLabel = cleanCutsceneLabel(
    SHOT_FORMAT_LABELS[cutsceneHudState.shotFormatId] || 'TACTICAL CLOSEUP',
  );
  const portraitChar = resolvePortraitCharacter(
    cutsceneHudState.speaker,
    operativeId,
  );
  const speakerMeta = resolveSpeakerMeta(cutsceneHudState.speaker);
  const rawSub = cutsceneHudState.subtitle
    ? cleanCutsceneLabel(cutsceneHudState.subtitle)
    : 'ESTABLISHING TACTICAL PERIMETER FEED';
  const totalBeats = Math.max(1, cutsceneHudState.totalBeats || 1);
  const beatNum = Math.min(totalBeats, cutsceneHudState.beatIndex + 1);
  const isFinalBeat = beatNum >= totalBeats;

  return (
    <div
      role="region"
      aria-label="Narrative Cutscene"
      data-testid="cutscene-overlay"
      onClick={() => {
        if (isPaused) return;
        onContinueBeat();
      }}
      className="absolute inset-0 z-40 flex flex-col justify-between pointer-events-auto cursor-pointer select-none">
      {/* TOP CINEMA LETTERBOX BAR */}
      <div
        className={`w-full bg-[#04060A]/95 border-b border-[#22D3EE]/35 ${
          hookMobile ? 'px-8 py-2.5' : 'px-5 py-2.5'
        } flex items-center justify-between gap-3`}>
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#22D3EE] animate-pulse shrink-0" />
          <span
            className="text-[11px] sm:text-[12px] font-bold tracking-[0.12em] uppercase text-[#F8FAFC] whitespace-normal break-words leading-snug"
            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
            {sceneLabel} • {shotLabel}
          </span>
          {totalBeats > 1 && (
            <span
              className="px-2 py-0.5 rounded bg-[#0C121C] border border-[#22D3EE]/40 text-[10px] font-bold tracking-wider text-[#22D3EE] shrink-0"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              BEAT {beatNum} OF {totalBeats}
            </span>
          )}
        </div>

        {cutsceneHudState.skippable && (
          <button
            type="button"
            data-testid="cutscene-skip-btn"
            onClick={(e) => {
              e.stopPropagation();
              gameAudio.playCrispClick();
              onSkipCutscene();
            }}
            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
            className={`${
              hookMobile ? 'min-h-[48px] min-w-[48px] px-4' : 'min-h-[34px] px-3'
            } rounded bg-[#0C121C] hover:bg-[#1E293B] border border-[#22D3EE]/55 text-[#F8FAFC] hover:text-[#22D3EE] text-[11px] font-bold tracking-[0.12em] transition-colors shrink-0 touch-manipulation`}>
            [ESC / SKIP]
          </button>
        )}
      </div>

      {/* CLEAR CENTER VIEWPORT (LEAVES LIVE 2.5D GAMEPLAY SCENE VISIBLE) */}
      <div className="flex-1 min-h-0 w-full pointer-events-none" />

      {/* BOTTOM CINEMA LETTERBOX BAR: PORTRAIT + SPEAKER BADGE + 2-LINE KARAOKE SUBTITLE + CONTROLS */}
      <div
        className={`w-full bg-[#04060A]/95 border-t border-[#22D3EE]/35 ${
          hookMobile ? 'px-8 py-2.5' : 'px-5 py-3'
        } flex flex-col sm:flex-row items-center sm:items-end justify-between gap-3`}>
        <div className="flex items-end gap-3 w-full sm:w-auto min-w-0 flex-1">
          <div className="shrink-0">
            <CutscenePortraitFrame
              character={portraitChar}
              isActiveSpeaker={true}
              isVoiceSpeaking={isVoiceSpeaking}
              hp={hp}
              maxHp={maxHp}
              infected={infected}
            />
          </div>

          <div className="flex-1 min-w-0 flex flex-col items-start gap-1.5 pb-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-[12px] sm:text-[13px] font-bold tracking-[0.12em] uppercase whitespace-normal break-words"
                style={{
                  color: speakerMeta.accent,
                  fontFamily: DESIGN_TOKENS.fonts.display,
                }}>
                {speakerMeta.name}
              </span>
              <span
                className="px-2 py-0.5 rounded bg-[#0C121C] border border-[#22D3EE]/35 text-[10px] font-semibold tracking-wider text-[#94A3B8] whitespace-normal break-words"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                {speakerMeta.role}
              </span>
            </div>

            <div
              className="w-full max-w-[700px] px-3 py-2 rounded border border-[#22D3EE]/25 bg-[#070B12]/90"
              style={{
                fontFamily: DESIGN_TOKENS.fonts.body,
                fontSize: 'clamp(13px, 1.15vw, 15px)',
                lineHeight: 1.4,
              }}>
              <KaraokeSubtitle
                text={rawSub}
                active={Boolean(cutsceneHudState.subtitle)}
                paused={isPaused}
                className="!items-start"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end">
          <button
            type="button"
            data-testid="cutscene-continue-btn"
            aria-label={isFinalBeat ? 'Finish Cutscene' : 'Next Cutscene Beat'}
            onClick={(e) => {
              e.stopPropagation();
              if (isPaused) return;
              onContinueBeat();
            }}
            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
            className={`${
              hookMobile ? 'min-h-[48px] px-4' : 'min-h-[36px] px-3.5'
            } rounded bg-[#22D3EE]/15 hover:bg-[#22D3EE]/25 border border-[#22D3EE] text-[#22D3EE] text-[11px] font-bold tracking-[0.1em] transition-colors shrink-0 touch-manipulation`}>
            [SPACE / CLICK] CONTINUE
          </button>
        </div>
      </div>
    </div>
  );
};
