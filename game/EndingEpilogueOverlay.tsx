import {
  Award,
  ChevronLeft,
  ChevronRight,
  Clock,
  Home,
  RotateCw,
  Shield,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {TacticalModalShell} from '../components/TacticalModalShell';
import {
  TOTAL_FACILITY_ROOMS,
  computeZeroHourClockFromRemaining,
  formatSpeedrunTimerMs,
  getZeroHourWindowSeconds,
  sanitizeDialogueAndHudText,
} from '../constants';
import {DESIGN_TOKENS} from '../theme';
import {formatTime, gameAudio, useIsMobile} from '../utils/helper';
import {audioBank} from './audioBank';
import {CampaignGradeEvaluation} from './achievementDirector';
import {DIFFICULTY_SPECS} from './difficulty';
import {
  ALL_ENDING_IDS,
  ENDING_REGISTRY,
  buildEndingEpilogueContent,
  computeEpilogueRunRank,
  getSecretEndingDifficultyRequirement,
  sanitizeEndingVoicedSteps,
} from './endingSystem';
import {EpilogueCanvas} from './EpilogueCanvas';
import {KaraokeSubtitle} from './KaraokeSubtitle';
import {useLocalization} from './localizationDirector';
import {LORE_ARCHIVE} from './loreArchive';
import {
  OUTFIT_ORDER,
  isOutfitUnlocked,
  loadMasteryState,
} from './masterySystem';
import {OPERATIVE_SPECS} from './operatives';
import {HudMiniIcon} from './ProceduralIcons';
import {FACILITY_ROOMS} from './rooms';
import {getTacticalLoadoutTier} from './tacticalLoadoutTiers';
import {
  DialogueSpeaker,
  DifficultyId,
  EndingId,
  OperativeId,
  OutfitId,
  PartnerState,
  SavedRunSnapshot,
} from './types';
import {VoiceChannel, VoiceProsody, voiceDirector} from './voiceDirector';

export interface EpilogueRunSummarySnapshot {
  endingId: EndingId;
  operativeId: OperativeId;
  outfitId?: OutfitId;
  difficulty: DifficultyId;
  partnerState: PartnerState;
  elapsedSeconds: number;
  remainingSeconds?: number;
  savesUsed: number;
  plotLoreCount: number;
  maxLoreForDifficulty: number;
  sectorsSwept: number;
  hasMasterLedger: boolean;
  neutralizerInjected: boolean;
  danielLocketRecovered: boolean;
  whistleblowerDriveRecovered: boolean;
  wasNewlyUnlockedEnding: boolean;
  newlyUnlockedRewards: string[];
  profileCallsign: string;
  healsUsed?: number;
  campaignGrade?: CampaignGradeEvaluation;
}

const FONT_DISPLAY = DESIGN_TOKENS.fonts.display;
const FONT_TELEMETRY = DESIGN_TOKENS.fonts.telemetry;

function cleanUiText(raw: string): string {
  return sanitizeDialogueAndHudText(
    raw
      .replace(/\s*\/\/\s*/g, ' • ')
      .replace(/\.{3}/g, ' ')
      .replace(/\s{2,}/g, ' '),
  );
}

function resolveFriendlySpeakerBadge(
  speaker: DialogueSpeaker,
  operativeId: OperativeId,
): {label: string; accent: string} {
  switch (speaker) {
    case 'VANCE':
    case 'MARCUS_VANCE':
      return {label: 'Marcus Vance', accent: '#F59E0B'};
    case 'ELENA':
    case 'ELENA_ROSTOVA':
      return {label: 'Dr. Elena Rostova', accent: '#22D3EE'};
    case 'HALE':
    case 'OVERLORD_HALE':
      return {label: 'Overlord Hale', accent: '#22D3EE'};
    case 'SHIBA_DOG':
      return {label: 'Shiba', accent: '#F59E0B'};
    case 'ARCHITECT':
      return {label: 'The Architect', accent: '#22D3EE'};
    case 'ARIS_THORNE':
      return {label: 'Dr. Aris Thorne', accent: '#F59E0B'};
    case 'FACILITY_AI':
    case 'SYSTEM_TERMINAL':
      return {label: 'Cradle AI', accent: '#22D3EE'};
    default:
      return {
        label: operativeId === 'elena' ? 'Dr. Elena Rostova' : 'Marcus Vance',
        accent: '#22D3EE',
      };
  }
}

function getPreviewPartnerForEnding(endingId: EndingId): PartnerState {
  if (endingId === 'ending_05') return 'SACRIFICED';
  if (
    endingId === 'ending_02' ||
    endingId === 'ending_04' ||
    endingId === 'ending_08'
  ) {
    return 'LOST';
  }
  if (endingId === 'ending_07' || endingId === 'ending_09') {
    return 'SEPARATED';
  }
  return 'UNINJURED';
}

interface EndingEpilogueOverlayProps {
  summary: EpilogueRunSummarySnapshot;
  unlockedEndings: EndingId[];
  assets?: Record<string, HTMLImageElement | null>;
  qaOverrideActive?: boolean;
  isSandboxPreview?: boolean;
  onReturnToSandbox?: () => void;
  isArchivesReplay?: boolean;
  onReturnToArchives?: () => void;
  savedSnapshot?: SavedRunSnapshot | null;
  onReturnToDossier: () => void;
  onDeployNewRun: () => void;
  onLoadLastSave?: () => void;
  onPushSubtitle: (speaker: DialogueSpeaker, text: string) => void;
}

export const EndingEpilogueOverlay: React.FC<EndingEpilogueOverlayProps> = ({
  summary,
  unlockedEndings,
  assets,
  qaOverrideActive = false,
  isSandboxPreview = false,
  onReturnToSandbox,
  isArchivesReplay = false,
  onReturnToArchives,
  savedSnapshot,
  onReturnToDossier,
  onDeployNewRun,
  onLoadLastSave,
  onPushSubtitle,
}) => {
  const isMobile = useIsMobile();
  const [act, setAct] = useState<1 | 2>(1);
  const [activeEndingId, setActiveEndingId] = useState<EndingId>(
    summary.endingId,
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [narrationActive, setNarrationActive] = useState(true);
  const [replayNonce, setReplayNonce] = useState(0);
  const [inspectedLockedId, setInspectedLockedId] = useState<EndingId | null>(
    null,
  );
  const [hoveredLockedId, setHoveredLockedId] = useState<EndingId | null>(
    null,
  );
  const actRef = useRef<1 | 2>(act);
  actRef.current = act;

  const {
    t,
    getOperativeText,
    getDifficultyText,
    getPartnerStateLabel,
    getEndingText,
  } = useLocalization();

  useEffect(() => {
    setActiveEndingId(summary.endingId);
    setAct(1);
    setStepIdx(0);
    setNarrationActive(true);
    setReplayNonce((n) => n + 1);
    setInspectedLockedId(null);
    setHoveredLockedId(null);
  }, [summary.endingId]);

  const isInspectingOtherEnding = activeEndingId !== summary.endingId;
  const activePartnerState: PartnerState = isInspectingOtherEnding
    ? getPreviewPartnerForEnding(activeEndingId)
    : summary.partnerState;
  const activeLocket = isInspectingOtherEnding
    ? [
        'ending_01',
        'ending_02',
        'ending_03',
        'ending_04',
        'ending_05',
      ].includes(activeEndingId)
    : summary.danielLocketRecovered;
  const activeDrive = isInspectingOtherEnding
    ? [
        'ending_01',
        'ending_02',
        'ending_03',
        'ending_04',
        'ending_05',
      ].includes(activeEndingId)
    : summary.whistleblowerDriveRecovered;
  const activeLedger = isInspectingOtherEnding
    ? [
        'ending_01',
        'ending_02',
        'ending_03',
        'ending_04',
        'ending_05',
      ].includes(activeEndingId)
    : summary.hasMasterLedger;
  const activeNeutralizer = isInspectingOtherEnding
    ? activeEndingId !== 'ending_07' && activeEndingId !== 'ending_09'
    : summary.neutralizerInjected;

  const epilogueContent = useMemo(
    () =>
      buildEndingEpilogueContent({
        endingId: activeEndingId,
        operativeId: summary.operativeId,
        partnerState: activePartnerState,
        danielLocketRecovered: activeLocket,
        whistleblowerDriveRecovered: activeDrive,
      }),
    [
      activeEndingId,
      summary.operativeId,
      activePartnerState,
      activeLocket,
      activeDrive,
    ],
  );

  const {
    meta: rawMeta,
    voicedSteps: rawVoicedSteps,
    chronicleParagraphs,
    subtitleTagline,
  } = epilogueContent;

  const locEndingMeta = getEndingText(activeEndingId);
  const meta = useMemo(
    () => ({
      ...rawMeta,
      ...locEndingMeta,
      shortTitle: cleanUiText(locEndingMeta.shortTitle || rawMeta.shortTitle),
      badgeText: cleanUiText(locEndingMeta.badgeText || rawMeta.badgeText),
      categoryLabel: cleanUiText(
        locEndingMeta.categoryLabel || rawMeta.categoryLabel,
      ),
    }),
    [rawMeta, locEndingMeta],
  );

  const voicedSteps = useMemo(
    () =>
      sanitizeEndingVoicedSteps(rawVoicedSteps).map((st) => ({
        ...st,
        banner: cleanUiText(st.banner),
        script: cleanUiText(st.script),
      })),
    [rawVoicedSteps],
  );

  const rankSummary = useMemo(() => {
    if (summary.campaignGrade) {
      return {
        rank: summary.campaignGrade.rank,
        color: summary.campaignGrade.rankColor,
        label: cleanUiText(summary.campaignGrade.rankLabel),
        achievedMasteryRankS: summary.campaignGrade.rank === 'S',
      };
    }
    const base = computeEpilogueRunRank({
      endingId: summary.endingId,
      elapsedSeconds: summary.elapsedSeconds,
      plotLoreCount: summary.plotLoreCount,
      savesUsed: summary.savesUsed,
    });
    return {...base, label: cleanUiText(base.label)};
  }, [
    summary.campaignGrade,
    summary.endingId,
    summary.elapsedSeconds,
    summary.plotLoreCount,
    summary.savesUsed,
  ]);

  const opSpec = OPERATIVE_SPECS[summary.operativeId];
  const opText = getOperativeText(summary.operativeId);
  const diffSpec = DIFFICULTY_SPECS[summary.difficulty];
  const diffText = getDifficultyText(summary.difficulty);
  const zeroHourAtEnd = computeZeroHourClockFromRemaining(
    typeof summary.remainingSeconds === 'number'
      ? summary.remainingSeconds
      : summary.endingId === 'ending_09'
        ? 0
        : getZeroHourWindowSeconds(summary.difficulty, summary.operativeId) -
          summary.elapsedSeconds,
    summary.difficulty,
    summary.operativeId,
  );

  const unlockedSet = useMemo(() => {
    const s = new Set<EndingId>(unlockedEndings);
    s.add(summary.endingId);
    return s;
  }, [unlockedEndings, summary.endingId]);

  const unlockedOpticsTierLines = useMemo(() => {
    const mastery = loadMasteryState();
    const lines: string[] = [];

    for (const rw of summary.newlyUnlockedRewards) {
      const cleaned = cleanUiText(
        rw.replace(/^Outfit Unlocked:\s*/i, 'Tier Unlocked: '),
      );
      if (cleaned) lines.push(cleaned);
    }

    for (const oId of OUTFIT_ORDER) {
      if (oId === 'standard_issue') continue;
      if (isOutfitUnlocked(oId, mastery)) {
        const tier = getTacticalLoadoutTier(oId, summary.operativeId);
        const line = cleanUiText(
          `Tier Unlocked: ${tier.tierCode} • ${tier.tierTitle} (${tier.opticsLabel})`,
        );
        if (!lines.some((l) => l.includes(tier.tierCode))) {
          lines.push(line);
        }
      }
    }

    if (lines.length === 0) {
      const baseTier = getTacticalLoadoutTier(
        summary.outfitId ?? 'standard_issue',
        summary.operativeId,
      );
      lines.push(
        cleanUiText(
          `Tier Unlocked: ${baseTier.tierCode} • ${baseTier.tierTitle} (${baseTier.opticsLabel})`,
        ),
      );
    }
    return lines.slice(0, 4);
  }, [summary.newlyUnlockedRewards, summary.operativeId, summary.outfitId]);

  // Joke-ending procedural Web-Audio loop when viewing Endings 10..12 in Act 1
  useEffect(() => {
    if (act !== 1 || meta.tone !== 'joke') return;
    let tick = 0;
    const intervalMs =
      activeEndingId === 'ending_10'
        ? 220
        : activeEndingId === 'ending_11'
          ? 270
          : 480;
    const timer = window.setInterval(() => {
      if (activeEndingId === 'ending_10') {
        const notes = [
          523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 880.0, 1046.5,
        ];
        gameAudio.playTone({
          type: 'square',
          freq: notes[tick % notes.length],
          dur: 0.11,
          gain: 0.04,
        });
      } else if (activeEndingId === 'ending_11') {
        const theremin = [587.33, 698.46, 880.0, 987.77, 880.0, 659.25];
        gameAudio.playTone({
          type: 'sine',
          freq: theremin[tick % theremin.length],
          freqTo: theremin[(tick + 1) % theremin.length],
          dur: 0.22,
          gain: 0.048,
        });
      } else {
        const lofi = [261.63, 329.63, 392.0, 493.88, 440.0, 349.23];
        const f = lofi[tick % lofi.length];
        gameAudio.playTone({
          type: 'triangle',
          freq: f,
          freqTo: f * 0.998,
          dur: 0.4,
          gain: 0.045,
        });
      }
      tick += 1;
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [act, meta.tone, activeEndingId]);

  useEffect(() => {
    if (act === 1 && activeEndingId === 'ending_10') {
      audioBank.playSfx('SFX_SHIBA_ALERT_BARK', {rateJitter: 0.03});
    }
  }, [act, activeEndingId]);

  // Sequential VoiceDirector epilogue narration in Act 1
  useEffect(() => {
    if (act !== 1 || !narrationActive) return;
    const safeIdx = Math.min(stepIdx, Math.max(0, voicedSteps.length - 1));
    const cur = voicedSteps[safeIdx];
    if (!cur) return;

    if (activeEndingId === 'ending_10' && cur.speaker === 'SHIBA_DOG') {
      audioBank.playSfx('SFX_SHIBA_ALERT_BARK', {rateJitter: 0.03});
    }
    const epProsody: VoiceProsody =
      cur.voiceSpeaker === 'FACILITY_AI'
        ? 'CLINICAL'
        : activeEndingId === 'ending_05' || activeEndingId === 'ending_06'
          ? 'SOMBER'
          : activeEndingId === 'ending_07' ||
              activeEndingId === 'ending_08' ||
              activeEndingId === 'ending_09'
            ? 'URGENT'
            : 'RESOLUTE';
    const epChannel: VoiceChannel =
      cur.voiceSpeaker === 'HALE' ||
      cur.voiceSpeaker === 'FACILITY_AI' ||
      cur.voiceSpeaker === 'ARIS_THORNE'
        ? 'RADIO'
        : 'LOCAL';

    voiceDirector.speakLine(
      cur.voiceSpeaker,
      cur.script,
      (_, clean) => onPushSubtitle(cur.speaker, clean),
      () => {
        if (safeIdx < voicedSteps.length - 1) {
          setStepIdx((prev) => Math.min(voicedSteps.length - 1, prev + 1));
        } else {
          setNarrationActive(false);
        }
      },
      {
        tier: 1,
        forceInterruptTape: true,
        prosody: epProsody,
        channel: epChannel,
        allowWhilePaused: true,
      },
    );
  }, [
    act,
    stepIdx,
    narrationActive,
    replayNonce,
    voicedSteps,
    activeEndingId,
    onPushSubtitle,
  ]);

  const handleExitFinale = useCallback(() => {
    voiceDirector.cancel();
    gameAudio.playConfirmSelect();
    if (isArchivesReplay && onReturnToArchives) {
      onReturnToArchives();
    } else if (isSandboxPreview && onReturnToSandbox) {
      onReturnToSandbox();
    } else {
      onReturnToDossier();
    }
  }, [
    isArchivesReplay,
    onReturnToArchives,
    isSandboxPreview,
    onReturnToSandbox,
    onReturnToDossier,
  ]);

  const handleContinueToDebrief = useCallback(() => {
    voiceDirector.cancel();
    gameAudio.playConfirmSelect();
    setNarrationActive(false);
    setAct(2);
  }, []);

  const handleRewatchEnding = useCallback(
    (targetEndingId?: EndingId) => {
      voiceDirector.cancel();
      gameAudio.playConfirmSelect();
      if (targetEndingId) {
        setActiveEndingId(targetEndingId);
      }
      setStepIdx(0);
      setNarrationActive(true);
      setReplayNonce((n) => n + 1);
      setAct(1);
    },
    [],
  );

  const handlePrevBeat = useCallback(() => {
    voiceDirector.cancel();
    gameAudio.playCrispClick();
    setStepIdx((prev) => Math.max(0, prev - 1));
    setNarrationActive(true);
    setReplayNonce((n) => n + 1);
  }, []);

  const handleNextBeat = useCallback(() => {
    voiceDirector.cancel();
    gameAudio.playCrispClick();
    if (stepIdx < voicedSteps.length - 1) {
      setStepIdx((prev) => Math.min(voicedSteps.length - 1, prev + 1));
      setNarrationActive(true);
      setReplayNonce((n) => n + 1);
    } else {
      handleContinueToDebrief();
    }
  }, [stepIdx, voicedSteps.length, handleContinueToDebrief]);

  const handleReplayVox = useCallback(() => {
    voiceDirector.cancel();
    gameAudio.playCrispClick();
    setNarrationActive(true);
    setReplayNonce((n) => n + 1);
  }, []);

  // Keyboard navigation: [SPACE] advances beats -> Act 2; [ESC] exits cleanly
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleExitFinale();
        return;
      }
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        if (actRef.current === 1) {
          handleNextBeat();
        } else {
          handleExitFinale();
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [handleExitFinale, handleNextBeat]);

  const safeStepIdx = Math.min(stepIdx, Math.max(0, voicedSteps.length - 1));
  const activeStep = voicedSteps[safeStepIdx];
  const speakerInfo = activeStep
    ? resolveFriendlySpeakerBadge(activeStep.speaker, summary.operativeId)
    : {
        label:
          summary.operativeId === 'elena'
            ? 'Dr. Elena Rostova'
            : 'Marcus Vance',
        accent: meta.accentColor,
      };

  const savedRoomCode = savedSnapshot
    ? (FACILITY_ROOMS[savedSnapshot.currentRoom]?.code ?? 'SAFE')
    : '';
  const returnCtaLabel = isArchivesReplay
    ? 'RETURN TO ARCHIVES'
    : isSandboxPreview
      ? 'RETURN TO DEV-00'
      : 'RETURN TO TITLE';

  return (
    <TacticalModalShell
      ariaLabel={`Ending ${meta.numberPadded} of 12 ${meta.shortTitle}`}
      title={
        act === 1
          ? `ENDING ${meta.numberPadded} OF 12 • ${meta.shortTitle}`
          : `MISSION EVALUATION • ${meta.shortTitle}`
      }
      subtitle={cleanUiText(
        `${meta.categoryLabel} • ${opText.name} • ${diffText.shortBadge}`,
      )}
      icon={<Trophy size={20} />}
      accentColor={meta.borderHex}
      zIndex={isArchivesReplay ? 95 : 70}
      onClose={handleExitFinale}
      closeLabel="CLOSE"
      bodyClassName="p-2.5 md:p-3 flex flex-col gap-2 overflow-hidden"
      footerLeft={
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#94A3B8]">
          <span className="font-bold text-[#F8FAFC]">
            @2026. Developed by MrLuke1618
          </span>
          <span>•</span>
          <span className="text-[#22D3EE] font-semibold">
            ENDINGS {unlockedSet.size} / 12
          </span>
        </div>
      }
      footerRight={
        act === 2 ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="rewatch-ending-btn"
              onClick={() => handleRewatchEnding()}
              style={{fontFamily: FONT_TELEMETRY}}
              className={`${
                isMobile ? 'min-h-[48px]' : 'min-h-[40px]'
              } px-3.5 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#F8FAFC] text-[12px] font-bold tracking-wider flex items-center gap-1.5 transition-colors`}>
              <span>◀ REWATCH ENDING</span>
            </button>

            {!isArchivesReplay &&
              !isSandboxPreview &&
              summary.endingId === 'ending_09' &&
              savedSnapshot &&
              onLoadLastSave && (
                <button
                  type="button"
                  onClick={() => {
                    voiceDirector.cancel();
                    gameAudio.playConfirmSelect();
                    onLoadLastSave();
                  }}
                  style={{fontFamily: FONT_TELEMETRY}}
                  className={`${
                    isMobile ? 'min-h-[48px]' : 'min-h-[40px]'
                  } px-3.5 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#22D3EE]/70 text-[#22D3EE] text-[11.5px] font-bold tracking-wider flex items-center gap-1.5`}>
                  <Shield size={14} />
                  <span>
                    LOAD SAVE ({savedRoomCode} •{' '}
                    {formatTime(savedSnapshot.elapsedSeconds)})
                  </span>
                </button>
              )}

            {!isArchivesReplay && !isSandboxPreview && (
              <button
                type="button"
                onClick={() => {
                  voiceDirector.cancel();
                  gameAudio.playConfirmSelect();
                  onDeployNewRun();
                }}
                style={{fontFamily: FONT_TELEMETRY}}
                className={`${
                  isMobile ? 'min-h-[48px]' : 'min-h-[40px]'
                } px-3.5 py-1.5 rounded bg-[#0C121C] hover:border-[#F59E0B] border border-[#1E293B] text-[#E2E8F0] text-[12px] font-bold tracking-wider flex items-center gap-1.5`}>
                <RotateCw size={14} />
                <span>DEPLOY AGAIN</span>
              </button>
            )}

            <button
              type="button"
              autoFocus
              data-testid="start-button"
              onClick={handleExitFinale}
              style={{fontFamily: FONT_DISPLAY}}
              className={`${
                isMobile ? 'min-h-[48px]' : 'min-h-[40px]'
              } px-4 py-1.5 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 border border-[#22D3EE] text-[#06090F] text-[12.5px] font-bold tracking-wider flex items-center gap-1.5 shadow-[0_0_16px_rgba(34,211,238,0.3)]`}>
              <Home size={14} />
              <span>{returnCtaLabel}</span>
            </button>
          </div>
        ) : (
          <div
            className="text-[11px] font-semibold text-[#94A3B8]"
            style={{fontFamily: FONT_TELEMETRY}}>
            ACT 1 • WIDESCREEN CINEMATIC STAGE
          </div>
        )
      }>
      {/* =================================================================== */}
      {/* ACT 1: WIDESCREEN CINEMATIC ENDING STAGE (~72% CANVAS + ~28% DOCK)  */}
      {/* =================================================================== */}
      {act === 1 && (
        <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
          {/* Sleek Top Letterbox Strip */}
          <div
            className="shrink-0 w-full rounded bg-[#06090F] border border-[#1E293B] px-3 py-1.5 flex items-center justify-between gap-2"
            style={{fontFamily: FONT_TELEMETRY}}>
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="text-[11px] font-bold tracking-[0.12em] truncate"
                style={{color: meta.accentColor}}>
                ENDING {meta.numberPadded} OF 12 • {meta.shortTitle}
              </span>
              <span
                className="px-2 py-0.5 rounded border text-[9.5px] font-bold tracking-wider shrink-0 bg-[#0C121C]"
                style={{
                  color: meta.accentColor,
                  borderColor: `${meta.borderHex}77`,
                }}>
                {meta.categoryLabel}
              </span>
              {summary.wasNewlyUnlockedEnding && !isInspectingOtherEnding && (
                <span className="px-2 py-0.5 rounded bg-[#F59E0B] text-[#06090F] text-[9.5px] font-bold tracking-wider shrink-0">
                  NEW ARCHIVE
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0 text-[10.5px] font-bold text-[#94A3B8]">
              <span className="text-[#22D3EE]">
                VOX {safeStepIdx + 1}/{Math.max(1, voicedSteps.length)}
              </span>
            </div>
          </div>

          {/* Full-Width Widescreen EpilogueCanvas Stage (~72% height) */}
          <div
            className="flex-[72] min-h-0 w-full rounded-lg overflow-hidden border bg-[#04070D] flex items-center justify-center relative"
            style={{borderColor: `${meta.borderHex}99`}}>
            <EpilogueCanvas
              endingId={activeEndingId}
              visualCategory={meta.visualCategory}
              beatIndex={safeStepIdx}
              operativeId={summary.operativeId}
              outfitId={summary.outfitId ?? 'standard_issue'}
              partnerState={activePartnerState}
              danielLocketRecovered={activeLocket}
              whistleblowerDriveRecovered={activeDrive}
              hasMasterLedger={activeLedger}
              neutralizerInjected={activeNeutralizer}
              width={960}
              height={420}
              className="w-full h-full block"
              assets={assets}
            />
          </div>

          {/* Integrated Bottom Theater Dock (~28% height) */}
          <div className="flex-[28] min-h-[142px] shrink-0 w-full rounded-lg bg-[#06090F] border border-[#1E293B] px-3.5 py-2.5 flex flex-col justify-between gap-1.5 overflow-hidden">
            {/* Speaker Badge + Beat Status */}
            <div className="flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="px-2.5 py-0.5 rounded border text-[10.5px] font-bold tracking-wider bg-[#0C121C] shrink-0"
                  style={{
                    fontFamily: FONT_TELEMETRY,
                    color: speakerInfo.accent,
                    borderColor: `${speakerInfo.accent}88`,
                  }}>
                  ● {speakerInfo.label}
                </span>
                {activeStep && (
                  <span
                    className="text-[10.5px] font-semibold text-[#94A3B8] truncate hidden sm:inline"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    {activeStep.banner}
                  </span>
                )}
              </div>

              <button
                type="button"
                data-testid="replay-vox-btn"
                onClick={handleReplayVox}
                style={{fontFamily: FONT_TELEMETRY}}
                className="min-h-[32px] px-2.5 py-1 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#22D3EE] text-[10.5px] font-bold tracking-wider flex items-center gap-1.5 shrink-0 transition-colors">
                <Volume2 size={13} />
                <span>REPLAY VOX</span>
              </button>
            </div>

            {/* Synchronized 2-Line Yellow Active-Word Karaoke Subtitle */}
            <div className="flex-1 min-h-[42px] flex items-center justify-center px-2">
              {activeStep && (
                <div className="text-[13px] md:text-[14px] text-[#F8FAFC] leading-snug text-center max-w-4xl">
                  <KaraokeSubtitle
                    text={activeStep.script}
                    active={narrationActive}
                  />
                </div>
              )}
            </div>

            {/* Theater Navigation & Continue to Debrief Controls */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#1E293B]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safeStepIdx <= 0}
                  onClick={handlePrevBeat}
                  style={{fontFamily: FONT_TELEMETRY}}
                  className={`${
                    isMobile ? 'min-h-[48px]' : 'min-h-[36px]'
                  } px-3 py-1 rounded border text-[11px] font-bold tracking-wider flex items-center gap-1 transition-colors ${
                    safeStepIdx <= 0
                      ? 'bg-[#06090F] border-[#1E293B] text-[#475569] cursor-not-allowed'
                      : 'bg-[#0C121C] border-[#1E293B] hover:border-[#22D3EE] text-[#F8FAFC]'
                  }`}>
                  <ChevronLeft size={14} />
                  <span>PREV</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextBeat}
                  style={{fontFamily: FONT_TELEMETRY}}
                  className={`${
                    isMobile ? 'min-h-[48px]' : 'min-h-[36px]'
                  } px-3 py-1 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#F8FAFC] text-[11px] font-bold tracking-wider flex items-center gap-1 transition-colors`}>
                  <span>
                    {safeStepIdx < voicedSteps.length - 1
                      ? 'NEXT BEAT'
                      : 'FINISH SCENE'}
                  </span>
                  <ChevronRight size={14} />
                </button>
              </div>

              <button
                type="button"
                autoFocus
                data-testid="continue-to-debrief-btn"
                onClick={handleContinueToDebrief}
                style={{fontFamily: FONT_DISPLAY}}
                className={`${
                  isMobile ? 'min-h-[48px]' : 'min-h-[38px]'
                } px-5 py-1.5 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 border border-[#22D3EE] text-[#06090F] font-bold text-[12.5px] tracking-wider flex items-center gap-2 shadow-[0_0_18px_rgba(34,211,238,0.3)] transition-all`}>
                <span>CONTINUE TO DEBRIEF →</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* ACT 2: MISSION EVALUATION, OPTICS/FLAME TIERS & 12-ENDING MATRIX    */}
      {/* =================================================================== */}
      {act === 2 && (
        <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
          {/* Top Evaluation Rank Banner */}
          <div className="shrink-0 bg-[#06090F] border border-[#1E293B] rounded-lg px-4 py-2.5 flex items-center justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-0.5">
              <div
                className="text-[10.5px] font-bold tracking-[0.12em] text-[#94A3B8]"
                style={{fontFamily: FONT_TELEMETRY}}>
                {cleanUiText(t('epilogue.missionEvalPrefix'))} •{' '}
                {summary.profileCallsign} • {opText.name}
              </div>
              <div
                className="text-base md:text-lg font-bold truncate"
                style={{
                  fontFamily: FONT_DISPLAY,
                  color: diffSpec.accentColor,
                }}>
                {cleanUiText(diffText.title)} ({opSpec.scenarioCode})
              </div>
              <div className="text-[11.5px] text-[#CBD5E1] flex flex-wrap items-center gap-2">
                <span>
                  {summary.endingId === 'ending_09'
                    ? cleanUiText(t('epilogue.rankLabels.ZERO_HOUR'))
                    : rankSummary.label}
                </span>
                {summary.campaignGrade && (
                  <span
                    className="font-bold text-[#F59E0B]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    • {summary.campaignGrade.totalScore.toLocaleString()} PTS
                  </span>
                )}
                {summary.campaignGrade?.partnerBonusApplied && (
                  <span className="px-1.5 py-0.5 rounded bg-[#22D3EE]/15 border border-[#22D3EE]/60 text-[10px] font-bold text-[#22D3EE]">
                    {cleanUiText(t('epilogue.partnerBonusBadge'))}
                  </span>
                )}
              </div>
            </div>

            <div
              className="shrink-0 w-16 h-16 rounded-lg border-2 flex flex-col items-center justify-center bg-[#0C121C]"
              style={{borderColor: rankSummary.color}}>
              <span
                className="text-[9px] font-bold tracking-widest text-[#94A3B8] leading-none"
                style={{fontFamily: FONT_TELEMETRY}}>
                RANK
              </span>
              <span
                className="text-3xl font-bold leading-none mt-0.5"
                style={{
                  fontFamily: FONT_DISPLAY,
                  color: rankSummary.color,
                }}>
                {rankSummary.rank}
              </span>
            </div>
          </div>

          {/* Middle 2-Column Debrief Body (Zero Scrollbars) */}
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-2.5 overflow-hidden">
            {/* Left 7 Cols: Run Telemetry + UNLOCKED OPTICS & FLAME TIERS */}
            <div className="lg:col-span-7 min-h-0 flex flex-col gap-2.5 overflow-hidden">
              {/* 6-Card Run Telemetry */}
              <div className="shrink-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-3 grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11.5px]">
                <div className="bg-[#0C121C] border border-[#1E293B] rounded px-2.5 py-2">
                  <div
                    className="text-[9.5px] text-[#94A3B8] flex items-center gap-1"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    <Clock size={11} className="text-[#22D3EE]" />
                    <span>CLEAR TIME</span>
                  </div>
                  <div className="font-bold text-[#F8FAFC] mt-0.5">
                    {formatSpeedrunTimerMs(summary.elapsedSeconds)}
                  </div>
                  <div className="text-[10px] text-[#22D3EE]">
                    Clock Left: {zeroHourAtEnd.remainingText}
                  </div>
                </div>

                <div className="bg-[#0C121C] border border-[#1E293B] rounded px-2.5 py-2">
                  <div
                    className="text-[9.5px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    CRT SAVES • HEALS USED
                  </div>
                  <div className="font-bold text-[#F8FAFC] mt-0.5">
                    <span
                      className={
                        summary.savesUsed <= 3
                          ? 'text-[#22D3EE]'
                          : 'text-[#F59E0B]'
                      }>
                      {summary.savesUsed}
                    </span>{' '}
                    •{' '}
                    <span
                      className={
                        (summary.healsUsed ?? 0) <= 4
                          ? 'text-[#22D3EE]'
                          : 'text-[#F59E0B]'
                      }>
                      {summary.healsUsed ?? 0}
                    </span>
                  </div>
                  <div className="text-[10px] text-[#94A3B8]">
                    Sectors: {summary.sectorsSwept} / {TOTAL_FACILITY_ROOMS}
                  </div>
                </div>

                <div className="bg-[#0C121C] border border-[#1E293B] rounded px-2.5 py-2">
                  <div
                    className="text-[9.5px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    LORE ARCHIVE
                  </div>
                  <div className="font-bold text-[#22D3EE] mt-0.5">
                    {summary.plotLoreCount} / {LORE_ARCHIVE.length}
                  </div>
                  <div className="text-[10px] text-[#94A3B8]">
                    Target: {summary.plotLoreCount} /{' '}
                    {summary.maxLoreForDifficulty}
                  </div>
                </div>

                <div className="bg-[#0C121C] border border-[#1E293B] rounded px-2.5 py-2">
                  <div
                    className="text-[9.5px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    PARTNER STATUS
                  </div>
                  <div
                    className={`font-bold mt-0.5 ${
                      summary.partnerState === 'UNINJURED'
                        ? 'text-[#22D3EE]'
                        : summary.partnerState === 'WOUNDED' ||
                            summary.partnerState === 'INJURED_EXTRACTED'
                          ? 'text-[#F59E0B]'
                          : summary.partnerState === 'SEPARATED'
                            ? 'text-[#94A3B8]'
                            : 'text-[#EF4444]'
                    }`}>
                    {cleanUiText(getPartnerStateLabel(summary.partnerState))}
                  </div>
                  <div className="text-[10px] text-[#94A3B8]">
                    {summary.operativeId === 'vance'
                      ? 'Dr. Elena Rostova'
                      : 'Marcus Vance'}
                  </div>
                </div>

                <div className="bg-[#0C121C] border border-[#1E293B] rounded px-2.5 py-2 sm:col-span-2">
                  <div
                    className="text-[9.5px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    KEY ITEMS &amp; RELIC TELEMETRY
                  </div>
                  <div className="font-semibold text-[#F8FAFC] mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span
                      className={
                        summary.hasMasterLedger
                          ? 'text-[#F59E0B]'
                          : 'text-[#64748B]'
                      }>
                      Ledger: {summary.hasMasterLedger ? 'SECURED' : 'NONE'}
                    </span>
                    <span className="text-[#475569]">•</span>
                    <span
                      className={
                        summary.neutralizerInjected
                          ? 'text-[#22D3EE]'
                          : 'text-[#EF4444]'
                      }>
                      Neutralizer:{' '}
                      {summary.neutralizerInjected ? 'INJECTED' : 'BYPASSED'}
                    </span>
                    <span className="text-[#475569]">•</span>
                    <span
                      className={
                        summary.danielLocketRecovered
                          ? 'text-[#F59E0B]'
                          : 'text-[#64748B]'
                      }>
                      Locket: {summary.danielLocketRecovered ? 'OK' : 'NONE'}
                    </span>
                    <span className="text-[#475569]">•</span>
                    <span
                      className={
                        summary.whistleblowerDriveRecovered
                          ? 'text-[#22D3EE]'
                          : 'text-[#64748B]'
                      }>
                      Drive:{' '}
                      {summary.whistleblowerDriveRecovered ? 'OK' : 'NONE'}
                    </span>
                  </div>
                </div>
              </div>

              {/* UNLOCKED OPTICS & FLAME TIERS Panel */}
              <div className="flex-1 min-h-0 bg-[#06090F] border border-[#22D3EE]/45 rounded-lg p-3 flex flex-col justify-between gap-2 overflow-hidden">
                <div className="flex items-center justify-between gap-2 border-b border-[#1E293B] pb-1.5 shrink-0">
                  <div
                    className="text-[11px] font-bold tracking-[0.12em] text-[#22D3EE] flex items-center gap-1.5"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    <Award size={14} className="text-[#F59E0B]" />
                    <span>UNLOCKED OPTICS &amp; FLAME TIERS</span>
                  </div>
                  <span
                    className="text-[10px] font-bold text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    {opSpec.shortName}
                  </span>
                </div>

                <ul className="flex-1 min-h-0 flex flex-col justify-center gap-1.5 overflow-hidden text-[11.5px]">
                  {unlockedOpticsTierLines.map((line, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-[#F8FAFC] bg-[#0C121C] border border-[#1E293B] rounded px-2.5 py-1.5">
                      <Sparkles
                        size={13}
                        className="text-[#F59E0B] shrink-0 mt-0.5"
                      />
                      <span className="leading-snug">{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right 5 Cols: Persistent 12-Ending 6x2 Matrix + Outcome Summary */}
            <div className="lg:col-span-5 min-h-0 flex flex-col gap-2.5 overflow-hidden">
              <div className="shrink-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-3 space-y-2">
                <div
                  className="flex items-center justify-between gap-2 text-[10.5px] font-bold tracking-wider"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  <span className="text-[#F8FAFC]">
                    PERSISTENT 12-ENDING MATRIX ({unlockedSet.size} / 12)
                  </span>
                  <span className="text-[#22D3EE]">CLICK TILE TO REPLAY</span>
                </div>

                <div className="grid grid-cols-6 grid-rows-2 gap-1.5">
                  {ALL_ENDING_IDS.map((eId) => {
                    const em = ENDING_REGISTRY[eId];
                    const isUnl = unlockedSet.has(eId) || qaOverrideActive;
                    const isCurrent = eId === activeEndingId;
                    const isInspectedLocked =
                      !isUnl && (hoveredLockedId ?? inspectedLockedId) === eId;
                    const secretTag = em.secretDifficultyTag;
                    return (
                      <button
                        key={eId}
                        type="button"
                        data-testid={`debrief-matrix-${eId}`}
                        onMouseEnter={() => {
                          if (!isUnl) setHoveredLockedId(eId);
                        }}
                        onMouseLeave={() => {
                          if (!isUnl) setHoveredLockedId(null);
                        }}
                        onFocus={() => {
                          if (!isUnl) setHoveredLockedId(eId);
                        }}
                        onBlur={() => {
                          if (!isUnl) setHoveredLockedId(null);
                        }}
                        onClick={() => {
                          if (isUnl) {
                            setInspectedLockedId(null);
                            handleRewatchEnding(eId);
                          } else {
                            gameAudio.playHoverMicroTone();
                            setInspectedLockedId(eId);
                          }
                        }}
                        title={
                          isUnl
                            ? `${em.badgeText} • Click to replay in Act 1`
                            : `ENDING ${em.numberPadded} OF 12 LOCKED • Click to inspect requirement`
                        }
                        style={{
                          fontFamily: FONT_TELEMETRY,
                          borderColor: isCurrent
                            ? '#22D3EE'
                            : isInspectedLocked
                              ? '#F59E0B'
                              : isUnl
                                ? em.borderHex
                                : '#1E293B',
                          color: isCurrent
                            ? '#06090F'
                            : isUnl
                              ? em.accentColor
                              : isInspectedLocked
                                ? '#F59E0B'
                                : '#64748B',
                          backgroundColor: isCurrent
                            ? '#22D3EE'
                            : isUnl
                              ? '#0C121C'
                              : '#04070C',
                        }}
                        className={`min-h-[42px] px-1 py-0.5 rounded border text-[10.5px] font-bold flex flex-col items-center justify-center leading-none gap-0.5 transition-all ${
                          isUnl
                            ? 'hover:brightness-125 cursor-pointer'
                            : 'hover:border-[#F59E0B]/70 cursor-pointer opacity-80'
                        }`}>
                        <span className="flex items-center justify-center gap-0.5">
                          {isUnl ? (
                            <span>#{em.numberPadded}</span>
                          ) : (
                            <>
                              <HudMiniIcon kind="lock" size={10} />
                              <span>{em.numberPadded}</span>
                            </>
                          )}
                        </span>
                        {secretTag && (
                          <span
                            className={`text-[8px] font-bold tracking-wider px-1 rounded ${
                              isCurrent
                                ? 'bg-[#06090F]/20 text-[#06090F]'
                                : secretTag === 'NM'
                                  ? 'bg-[#EF4444]/15 text-[#EF4444]'
                                  : secretTag === 'HC'
                                    ? 'bg-[#F59E0B]/15 text-[#F59E0B]'
                                    : 'bg-[#22D3EE]/15 text-[#22D3EE]'
                            }`}>
                            {secretTag}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {(() => {
                  const activeLockedId = hoveredLockedId ?? inspectedLockedId;
                  if (
                    !activeLockedId ||
                    unlockedSet.has(activeLockedId) ||
                    qaOverrideActive
                  ) {
                    return null;
                  }
                  const req = getSecretEndingDifficultyRequirement(activeLockedId);
                  const lockedMeta = ENDING_REGISTRY[activeLockedId];
                  const bannerText =
                    activeLockedId === 'ending_10'
                      ? 'LOCKED SECRET #10 • REQUIRES STANDARD DIFFICULTY + SHIBA HATCH IN B2-12'
                      : activeLockedId === 'ending_11'
                        ? 'LOCKED SECRET #11 • REQUIRES HARDCORE DIFFICULTY + SKYLIGHT CAPACITORS IN 1F-04'
                        : activeLockedId === 'ending_12'
                          ? 'LOCKED SECRET #12 • REQUIRES NIGHTMARE DIFFICULTY + SECTOR 00 RED BUTTON'
                          : `LOCKED ENDING #${lockedMeta.numberPadded} • ${cleanUiText(lockedMeta.lockedBreadcrumbHint)}`;
                  return (
                    <div
                      data-testid="locked-ending-requirement-banner"
                      className="rounded border border-[#F59E0B]/50 bg-[#0C121C] px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#F59E0B] whitespace-normal break-words leading-tight"
                      style={{
                        fontFamily: FONT_TELEMETRY,
                        borderColor:
                          req.tag === 'NM'
                            ? 'rgba(239, 68, 68, 0.55)'
                            : req.tag === 'STD'
                              ? 'rgba(34, 211, 238, 0.55)'
                              : 'rgba(245, 158, 11, 0.55)',
                        color:
                          req.tag === 'NM'
                            ? '#EF4444'
                            : req.tag === 'STD'
                              ? '#22D3EE'
                              : '#F59E0B',
                      }}>
                      {bannerText}
                    </div>
                  );
                })()}
              </div>

              <div className="flex-1 min-h-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-3 flex flex-col gap-1.5 overflow-hidden">
                <div
                  className="text-[10.5px] font-bold tracking-[0.12em] text-[#F59E0B] shrink-0"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  {cleanUiText(subtitleTagline)}
                </div>
                <div className="flex-1 min-h-0 flex flex-col justify-center gap-1.5 overflow-hidden text-[11px] text-[#CBD5E1] leading-snug">
                  {chronicleParagraphs.slice(0, 2).map((p, idx) => (
                    <p key={idx} className="whitespace-normal break-words">
                      {cleanUiText(p)}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </TacticalModalShell>
  );
};
