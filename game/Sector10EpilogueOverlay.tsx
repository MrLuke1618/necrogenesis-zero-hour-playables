import {
  Award,
  ChevronLeft,
  ChevronRight,
  Clock,
  Home,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {TacticalModalShell} from '../components/TacticalModalShell';
import {
  TOTAL_FACILITY_ROOMS,
  sanitizeDialogueAndHudText,
} from '../constants';
import {DESIGN_TOKENS} from '../theme';
import {gameAudio, useIsMobile} from '../utils/helper';
import {markTrueEpilogueUnlocked} from './difficulty';
import {
  ALL_ENDING_IDS,
  ENDING_REGISTRY,
  buildEndingEpilogueContent,
  getSecretEndingDifficultyRequirement,
  loadUnlockedEndings,
  sanitizeEndingVoicedSteps,
} from './endingSystem';
import {EpilogueCanvas} from './EpilogueCanvas';
import {KaraokeSubtitle} from './KaraokeSubtitle';
import {
  OUTFIT_ORDER,
  isOutfitUnlocked,
  loadMasteryState,
} from './masterySystem';
import {OPERATIVE_SPECS} from './operatives';
import {HudMiniIcon} from './ProceduralIcons';
import {getTacticalLoadoutTier} from './tacticalLoadoutTiers';
import {
  DialogueSpeaker,
  EndingId,
  OperativeId,
  PartnerState,
} from './types';
import {VoiceChannel, VoiceProsody, voiceDirector} from './voiceDirector';

interface Sector10EpilogueOverlayProps {
  operativeId: OperativeId;
  isVoiceSpeaking: boolean;
  assets?: Record<string, HTMLImageElement | null>;
  isSandboxPreview?: boolean;
  onReturnToSandbox?: () => void;
  onPushSubtitle: (speaker: DialogueSpeaker, text: string) => void;
  onFinishEpilogue: () => void;
}

interface EpilogueLine {
  speaker: DialogueSpeaker;
  voiceSpeaker:
    | 'FACILITY_AI'
    | 'HALE'
    | 'ARIS_THORNE'
    | 'VANCE'
    | 'ELENA'
    | 'ARCHITECT';
  banner: string;
  script: string;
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
    case 'ARIS_THORNE':
      return {label: 'Dr. Aris Thorne', accent: '#F59E0B'};
    case 'FACILITY_AI':
    case 'SYSTEM_TERMINAL':
      return {label: 'Cradle AI', accent: '#22D3EE'};
    case 'SHIBA_DOG':
      return {label: 'Shiba', accent: '#F59E0B'};
    case 'ARCHITECT':
      return {label: 'The Architect', accent: '#22D3EE'};
    default:
      return {
        label: operativeId === 'elena' ? 'Dr. Elena Rostova' : 'Marcus Vance',
        accent: '#22D3EE',
      };
  }
}

export const Sector10EpilogueOverlay: React.FC<
  Sector10EpilogueOverlayProps
> = ({
  operativeId,
  isVoiceSpeaking,
  assets,
  isSandboxPreview = false,
  onReturnToSandbox,
  onPushSubtitle,
  onFinishEpilogue,
}) => {
  void isVoiceSpeaking;
  const isMobile = useIsMobile();

  const [act, setAct] = useState<1 | 2>(1);
  const [inspectedEndingId, setInspectedEndingId] = useState<EndingId | null>(
    null,
  );
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [narrationActive, setNarrationActive] = useState<boolean>(true);
  const [replayNonce, setReplayNonce] = useState<number>(0);
  const [unlockedEndings] = useState<EndingId[]>(() => loadUnlockedEndings());
  const [inspectedLockedId, setInspectedLockedId] = useState<EndingId | null>(
    null,
  );
  const [hoveredLockedId, setHoveredLockedId] = useState<EndingId | null>(
    null,
  );
  const actRef = useRef<1 | 2>(act);
  actRef.current = act;

  const isElena = operativeId === 'elena';
  const opSpeaker: 'VANCE' | 'ELENA' = isElena ? 'ELENA' : 'VANCE';
  const opSpec = OPERATIVE_SPECS[operativeId];

  const sector10Lines: EpilogueLine[] = useMemo(
    () => [
      {
        speaker: 'FACILITY_AI',
        voiceSpeaker: 'FACILITY_AI',
        banner: '94.8 MHz TIGHT BEAM UPLINK • THE CRADLE SHAFT B2',
        script:
          'Apex vessel terminated. [short] Combat Model Omega compilation complete: one hundred percent. [beat] Transmitting Necrogenesis seed burst via orbital relay to Sub Glacial Sister Facility: Sector 10.',
      },
      {
        speaker: 'HALE',
        voiceSpeaker: 'HALE',
        banner: 'INTERCEPTED BLACK OMEGA CHANNEL • COMMANDER R. HALE',
        script: isElena
          ? 'Control, abort Cauterize, Rostova survived the freight shaft! [beat] Wait, what is that microwave spike! [short] AEGIS CORE just beamed every combat adaptation she made straight under the northern glacier!'
          : 'Control, abort Cauterize, Vance survived the freight shaft! [beat] Wait, what is that microwave spike! [short] AEGIS CORE just beamed every tactical move he made straight under the northern glacier!',
      },
      {
        speaker: 'ARIS_THORNE',
        voiceSpeaker: 'ARIS_THORNE',
        banner: 'DEAD MAN DECRYPTION TRIGGER • DR. ARIS THORNE ARCHIVE',
        script:
          'If you are hearing this on the surface, Zero Hour was only the beginning. [beat] The Cradle was merely a crucible: forty eight active bio reactors are waking beneath the polar ice at Sector 10!',
      },
      {
        speaker: opSpeaker,
        voiceSpeaker: opSpeaker,
        banner: `ENDING 12 SECTOR 10 • ${opSpec.fullName}`,
        script: isElena
          ? 'I have the genome drive and coordinates 78.4 North, Commander Hale. [short] You are not burying this, and neither is Sector 10.'
          : 'Coordinates 78.4 North locked on my tac pad, Hale. [short] Tell your boardroom to start running, we are taking Sector 10 down next.',
      },
    ],
    [isElena, opSpeaker, opSpec.fullName],
  );

  const inspectedContent = useMemo(
    () =>
      inspectedEndingId
        ? buildEndingEpilogueContent({
            endingId: inspectedEndingId,
            operativeId,
            partnerState: 'UNINJURED',
            danielLocketRecovered: true,
            whistleblowerDriveRecovered: true,
          })
        : null,
    [inspectedEndingId, operativeId],
  );

  const activeLines: EpilogueLine[] = useMemo(() => {
    if (!inspectedContent) {
      return sector10Lines.map((l) => ({
        ...l,
        banner: cleanUiText(l.banner),
        script: cleanUiText(l.script),
      }));
    }
    return sanitizeEndingVoicedSteps(inspectedContent.voicedSteps).map(
      (st) => ({
        speaker: st.speaker,
        voiceSpeaker: st.voiceSpeaker,
        banner: cleanUiText(st.banner),
        script: cleanUiText(st.script),
      }),
    );
  }, [inspectedContent, sector10Lines]);

  useEffect(() => {
    markTrueEpilogueUnlocked();
  }, []);

  useEffect(() => {
    if (act !== 1 || !narrationActive) return;
    const safeIdx = Math.min(stepIdx, Math.max(0, activeLines.length - 1));
    const cur = activeLines[safeIdx];
    if (!cur) return;

    const epProsody: VoiceProsody =
      cur.voiceSpeaker === 'FACILITY_AI' ? 'CLINICAL' : 'URGENT';
    const epChannel: VoiceChannel =
      cur.voiceSpeaker === 'HALE' ||
      cur.voiceSpeaker === 'FACILITY_AI' ||
      cur.voiceSpeaker === 'ARIS_THORNE'
        ? 'RADIO'
        : 'LOCAL';

    voiceDirector.speakLine(
      cur.voiceSpeaker,
      cur.script,
      (sp, clean) => onPushSubtitle(sp, clean),
      () => {
        if (safeIdx < activeLines.length - 1) {
          setStepIdx((prev) => Math.min(activeLines.length - 1, prev + 1));
        } else {
          setNarrationActive(false);
          gameAudio.playLevelUpStinger();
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
    activeLines,
    onPushSubtitle,
  ]);

  const unlockedSet = useMemo(
    () => new Set<EndingId>(unlockedEndings),
    [unlockedEndings],
  );

  const unlockedOpticsTierLines = useMemo(() => {
    const mastery = loadMasteryState();
    const lines: string[] = [];
    for (const oId of OUTFIT_ORDER) {
      if (oId === 'standard_issue') continue;
      if (isOutfitUnlocked(oId, mastery)) {
        const tier = getTacticalLoadoutTier(oId, operativeId);
        lines.push(
          cleanUiText(
            `Tier Unlocked: ${tier.tierCode} • ${tier.tierTitle} (${tier.opticsLabel})`,
          ),
        );
      }
    }
    if (lines.length === 0) {
      const baseTier = getTacticalLoadoutTier('standard_issue', operativeId);
      lines.push(
        cleanUiText(
          `Tier Unlocked: ${baseTier.tierCode} • ${baseTier.tierTitle} (${baseTier.opticsLabel})`,
        ),
      );
    }
    return lines.slice(0, 4);
  }, [operativeId]);

  const handleExit = useCallback(() => {
    voiceDirector.cancel();
    gameAudio.playConfirmSelect();
    if (isSandboxPreview && onReturnToSandbox) {
      onReturnToSandbox();
    } else {
      onFinishEpilogue();
    }
  }, [isSandboxPreview, onFinishEpilogue, onReturnToSandbox]);

  const handleContinueToDebrief = useCallback(() => {
    voiceDirector.cancel();
    gameAudio.playConfirmSelect();
    setNarrationActive(false);
    setAct(2);
  }, []);

  const handleRewatchEnding = useCallback((targetId?: EndingId | null) => {
    voiceDirector.cancel();
    gameAudio.playConfirmSelect();
    if (targetId !== undefined) {
      setInspectedEndingId(targetId);
    }
    setStepIdx(0);
    setNarrationActive(true);
    setReplayNonce((n) => n + 1);
    setAct(1);
  }, []);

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
    if (stepIdx < activeLines.length - 1) {
      setStepIdx((prev) => Math.min(activeLines.length - 1, prev + 1));
      setNarrationActive(true);
      setReplayNonce((n) => n + 1);
    } else {
      handleContinueToDebrief();
    }
  }, [stepIdx, activeLines.length, handleContinueToDebrief]);

  const handleReplayVox = useCallback(() => {
    voiceDirector.cancel();
    gameAudio.playCrispClick();
    setNarrationActive(true);
    setReplayNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleExit();
        return;
      }
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        if (actRef.current === 1) {
          handleNextBeat();
        } else {
          handleExit();
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [handleExit, handleNextBeat]);

  const safeStepIdx = Math.min(stepIdx, Math.max(0, activeLines.length - 1));
  const currentLine = activeLines[safeStepIdx];
  const speakerInfo = currentLine
    ? resolveFriendlySpeakerBadge(currentLine.speaker, operativeId)
    : {label: 'Cradle AI', accent: '#22D3EE'};

  const inspectedMeta = inspectedEndingId
    ? ENDING_REGISTRY[inspectedEndingId]
    : null;
  const headerTitle = inspectedMeta
    ? `ENDING ${inspectedMeta.numberPadded} OF 12 • ${cleanUiText(inspectedMeta.shortTitle)}`
    : act === 1
      ? 'ENDING 12 OF 12 • SECTOR 10 TRUE EPILOGUE'
      : 'MISSION EVALUATION • SECTOR 10 TRUE EPILOGUE';

  const returnCtaLabel = isSandboxPreview
    ? 'RETURN TO DEV-00'
    : 'RETURN TO TITLE';

  return (
    <TacticalModalShell
      ariaLabel="Ending 12 Sector 10 True Epilogue"
      title={headerTitle}
      subtitle={
        inspectedMeta
          ? cleanUiText(`${inspectedMeta.categoryLabel} • ${opSpec.fullName}`)
          : `NIGHTMARE TRUE EPILOGUE • 78.4°N, 14.2°E • ${opSpec.fullName}`
      }
      icon={<Trophy size={20} />}
      accentColor="#22D3EE"
      zIndex={95}
      onClose={handleExit}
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
              onClick={() => handleRewatchEnding(null)}
              style={{fontFamily: FONT_TELEMETRY}}
              className={`${
                isMobile ? 'min-h-[48px]' : 'min-h-[40px]'
              } px-3.5 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#F8FAFC] text-[12px] font-bold tracking-wider flex items-center gap-1.5 transition-colors`}>
              <span>◀ REWATCH ENDING</span>
            </button>

            <button
              type="button"
              autoFocus
              data-testid="start-button"
              onClick={handleExit}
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
          <div
            className="shrink-0 w-full rounded bg-[#06090F] border border-[#1E293B] px-3 py-1.5 flex items-center justify-between gap-2"
            style={{fontFamily: FONT_TELEMETRY}}>
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[11px] font-bold tracking-[0.12em] text-[#22D3EE] truncate">
                {inspectedMeta
                  ? `ENDING ${inspectedMeta.numberPadded} OF 12 • ${cleanUiText(inspectedMeta.shortTitle)}`
                  : 'ENDING 12 OF 12 • SUB-GLACIAL SECTOR 10'}
              </span>
              <span className="px-2 py-0.5 rounded border border-[#EF4444]/70 bg-[#0C121C] text-[#EF4444] text-[9.5px] font-bold tracking-wider shrink-0">
                {inspectedMeta
                  ? cleanUiText(inspectedMeta.categoryLabel)
                  : 'NIGHTMARE TRUE EPILOGUE'}
              </span>
            </div>

            <span className="text-[10.5px] font-bold text-[#22D3EE] shrink-0">
              VOX {safeStepIdx + 1}/{Math.max(1, activeLines.length)}
            </span>
          </div>

          <div className="flex-[72] min-h-0 w-full rounded-lg overflow-hidden border border-[#22D3EE]/70 bg-[#04070D] flex items-center justify-center relative">
            <EpilogueCanvas
              endingId={inspectedEndingId ?? 'ending_01'}
              sector10Mode={inspectedEndingId === null}
              beatIndex={safeStepIdx}
              operativeId={operativeId}
              partnerState={'UNINJURED' as PartnerState}
              danielLocketRecovered={true}
              whistleblowerDriveRecovered={true}
              hasMasterLedger={true}
              neutralizerInjected={true}
              width={960}
              height={420}
              className="w-full h-full block"
              assets={assets}
            />
          </div>

          <div className="flex-[28] min-h-[142px] shrink-0 w-full rounded-lg bg-[#06090F] border border-[#1E293B] px-3.5 py-2.5 flex flex-col justify-between gap-1.5 overflow-hidden">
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
                {currentLine && (
                  <span
                    className="text-[10.5px] font-semibold text-[#94A3B8] truncate hidden sm:inline"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    {currentLine.banner}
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

            <div className="flex-1 min-h-[42px] flex items-center justify-center px-2">
              {currentLine && (
                <div className="text-[13px] md:text-[14px] text-[#F8FAFC] leading-snug text-center max-w-4xl">
                  <KaraokeSubtitle
                    text={currentLine.script}
                    active={narrationActive}
                  />
                </div>
              )}
            </div>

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
                    {safeStepIdx < activeLines.length - 1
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
      {/* ACT 2: DEDICATED MISSION EVALUATION & OPTICS/FLAME TIERS DEBRIEF    */}
      {/* =================================================================== */}
      {act === 2 && (
        <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
          <div className="shrink-0 bg-[#06090F] border border-[#1E293B] rounded-lg px-4 py-2.5 flex items-center justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-0.5">
              <div
                className="text-[10.5px] font-bold tracking-[0.12em] text-[#94A3B8]"
                style={{fontFamily: FONT_TELEMETRY}}>
                TRUE EPILOGUE DEBRIEF • {opSpec.fullName}
              </div>
              <div
                className="text-base md:text-lg font-bold text-[#22D3EE] truncate"
                style={{fontFamily: FONT_DISPLAY}}>
                SUB-GLACIAL SECTOR 10 ({opSpec.scenarioCode})
              </div>
              <div className="text-[11.5px] text-[#CBD5E1]">
                COORDINATES 78.4°N, 14.2°E • 48 ACTIVE REACTORS DETECTED
              </div>
            </div>

            <div className="shrink-0 w-16 h-16 rounded-lg border-2 border-[#22D3EE] flex flex-col items-center justify-center bg-[#0C121C]">
              <span
                className="text-[9px] font-bold tracking-widest text-[#94A3B8] leading-none"
                style={{fontFamily: FONT_TELEMETRY}}>
                RANK
              </span>
              <span
                className="text-3xl font-bold leading-none mt-0.5 text-[#22D3EE]"
                style={{fontFamily: FONT_DISPLAY}}>
                S
              </span>
            </div>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-2.5 overflow-hidden">
            <div className="lg:col-span-7 min-h-0 flex flex-col gap-2.5 overflow-hidden">
              <div className="shrink-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-3 grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11.5px]">
                <div className="bg-[#0C121C] border border-[#1E293B] rounded px-2.5 py-2">
                  <div
                    className="text-[9.5px] text-[#94A3B8] flex items-center gap-1"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    <Clock size={11} className="text-[#22D3EE]" />
                    <span>CLEAR TIME</span>
                  </div>
                  <div className="font-bold text-[#F8FAFC] mt-0.5">
                    NIGHTMARE PROTOCOL
                  </div>
                </div>

                <div className="bg-[#0C121C] border border-[#1E293B] rounded px-2.5 py-2">
                  <div
                    className="text-[9.5px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    CRT SAVES • HEALS USED
                  </div>
                  <div className="font-bold text-[#22D3EE] mt-0.5">
                    VERIFIED ✓
                  </div>
                </div>

                <div className="bg-[#0C121C] border border-[#1E293B] rounded px-2.5 py-2">
                  <div
                    className="text-[9.5px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    LORE ARCHIVE
                  </div>
                  <div className="font-bold text-[#22D3EE] mt-0.5">
                    40 / 40 FILES
                  </div>
                </div>

                <div className="bg-[#0C121C] border border-[#1E293B] rounded px-2.5 py-2">
                  <div
                    className="text-[9.5px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    PARTNER STATUS
                  </div>
                  <div className="font-bold text-[#22D3EE] mt-0.5">
                    UNINJURED • CO-OP
                  </div>
                </div>

                <div className="bg-[#0C121C] border border-[#1E293B] rounded px-2.5 py-2 sm:col-span-2">
                  <div
                    className="text-[9.5px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    KEY ITEMS &amp; SECTORS
                  </div>
                  <div className="font-semibold text-[#F8FAFC] mt-0.5 text-[11px]">
                    Sectors {TOTAL_FACILITY_ROOMS}/{TOTAL_FACILITY_ROOMS} •
                    Master Ledger • Neutralizer • Genome Drive
                  </div>
                </div>
              </div>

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
                    const isUnl = unlockedSet.has(eId);
                    const isCurrent = eId === inspectedEndingId;
                    const isInspectedLocked =
                      !isUnl && (hoveredLockedId ?? inspectedLockedId) === eId;
                    const secretTag = em.secretDifficultyTag;
                    return (
                      <button
                        key={eId}
                        type="button"
                        data-testid={`s10-debrief-matrix-${eId}`}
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
                  if (!activeLockedId || unlockedSet.has(activeLockedId)) {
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
                      className="rounded border bg-[#0C121C] px-2.5 py-1 text-[10px] font-bold tracking-wider whitespace-normal break-words leading-tight"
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
                  className="text-[10.5px] font-bold tracking-[0.12em] text-[#EF4444] shrink-0"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  SECTOR 10 DOSSIER • THE SEED MUST SPREAD
                </div>
                <div className="flex-1 min-h-0 flex flex-col justify-center gap-1.5 overflow-hidden text-[11.5px] text-[#CBD5E1] leading-snug">
                  <p>
                    AEGIS CORE transmitted Combat Model Omega telemetry across
                    the 94.8 MHz polar relay to forty eight awakening
                    sub-glacial bio reactors beneath 78.4°N, 14.2°E.
                  </p>
                  <p className="text-[#22D3EE] font-semibold">
                    Protocol Zero Archive Unlocked • Sector 10 coordinates
                    locked on tactical pad.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </TacticalModalShell>
  );
};
