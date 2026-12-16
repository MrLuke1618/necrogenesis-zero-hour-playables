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
import {audioBank} from './audioBank';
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
  recordJokeEndingUnlocked,
} from './masterySystem';
import {OPERATIVE_SPECS} from './operatives';
import {HudMiniIcon} from './ProceduralIcons';
import {getTacticalLoadoutTier} from './tacticalLoadoutTiers';
import {
  DialogueSpeaker,
  EndingId,
  JokeEndingId,
  OperativeId,
  PartnerState,
} from './types';
import {VoiceChannel, VoiceProsody, voiceDirector} from './voiceDirector';

interface JokeEndingsOverlayProps {
  endingId: JokeEndingId;
  operativeId: OperativeId;
  assets?: Record<string, HTMLImageElement | null>;
  isSandboxPreview?: boolean;
  onReturnToSandbox?: () => void;
  isArchivesReplay?: boolean;
  onReturnToArchives?: () => void;
  onPushSubtitle: (speaker: DialogueSpeaker, text: string) => void;
  onFinishJokeEnding: (endingId: JokeEndingId) => void;
}

interface JokeScriptStep {
  speaker: DialogueSpeaker;
  voiceSpeaker:
    | 'VANCE'
    | 'ELENA'
    | 'HALE'
    | 'FACILITY_AI'
    | 'ARIS_THORNE'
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

function mapJokeToEndingId(jokeId: JokeEndingId): EndingId {
  if (jokeId === 'shiba_protocol') return 'ending_10';
  if (jokeId === 'ufo_extraction') return 'ending_11';
  return 'ending_12';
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

export const JokeEndingsOverlay: React.FC<JokeEndingsOverlayProps> = ({
  endingId,
  operativeId,
  assets,
  isSandboxPreview = false,
  onReturnToSandbox,
  isArchivesReplay = false,
  onReturnToArchives,
  onPushSubtitle,
  onFinishJokeEnding,
}) => {
  const isMobile = useIsMobile();
  const baseEndingId = mapJokeToEndingId(endingId);

  const [act, setAct] = useState<1 | 2>(1);
  const [activeEndingId, setActiveEndingId] = useState<EndingId>(baseEndingId);
  const [stepIdx, setStepIdx] = useState(0);
  const [narrationActive, setNarrationActive] = useState(true);
  const [replayNonce, setReplayNonce] = useState(0);
  const [unlockedEndings, setUnlockedEndings] = useState<EndingId[]>(() =>
    loadUnlockedEndings(),
  );
  const [inspectedLockedId, setInspectedLockedId] = useState<EndingId | null>(
    null,
  );
  const [hoveredLockedId, setHoveredLockedId] = useState<EndingId | null>(
    null,
  );
  const actRef = useRef<1 | 2>(act);
  actRef.current = act;

  useEffect(() => {
    const mapped = mapJokeToEndingId(endingId);
    setActiveEndingId(mapped);
    setAct(1);
    setStepIdx(0);
    setNarrationActive(true);
    setReplayNonce((n) => n + 1);
    setInspectedLockedId(null);
    setHoveredLockedId(null);
  }, [endingId]);

  useEffect(() => {
    if (!isArchivesReplay) {
      recordJokeEndingUnlocked(endingId);
    }
    setUnlockedEndings((prev) => {
      const merged = new Set<EndingId>([...loadUnlockedEndings(), ...prev, baseEndingId]);
      return ALL_ENDING_IDS.filter((id) => merged.has(id));
    });
    if (endingId === 'shiba_protocol') {
      audioBank.playSfx('SFX_SHIBA_ALERT_BARK', {rateJitter: 0.03});
    }
  }, [endingId, isArchivesReplay, baseEndingId]);

  const isElena = operativeId === 'elena';
  const opSpeaker: 'VANCE' | 'ELENA' = isElena ? 'ELENA' : 'VANCE';
  const opSpec = OPERATIVE_SPECS[operativeId];

  const primaryJokeSteps: JokeScriptStep[] = useMemo(
    () =>
      endingId === 'shiba_protocol'
        ? [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'SECRET ENDING 10 • THE SHIBA PROTOCOL',
              script: isElena
                ? 'Wait, behind the B2 12 Data Archive hatch, [short] there is no neural supercomputer! [beat] It was a Shiba Inu in tiny sunglasses pulling levers this entire time!'
                : 'Hold fire! Behind the B2 12 Archive server console, [short] that is not Commander Hale! [beat] A Shiba Inu wearing tactical headphones has been piloting the Bio Warden!',
            },
            {
              speaker: 'SHIBA_DOG',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'MASTERMIND IDENTIFIED • UNIT GOOD BOY 09',
              script:
                'Arf! Woof woof! [short] Translation: {amber:All Bio Warden stomps were calibrated strictly to guard my microwave kibble stash}! [beat] Belly rubs accepted in lieu of reactor override!',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz • OVERLORD ACTUAL BAFFLED',
              script:
                'Uh, Control, cancel Operation Cauterize. [short] Apparently {cyan:Chief Director Shiba} outranks the entire boardroom. [beat] Grab the kibble bag and extract immediately!',
            },
          ]
        : endingId === 'ufo_extraction'
          ? [
              {
                speaker: opSpeaker,
                voiceSpeaker: opSpeaker,
                banner: `SECRET ENDING 11 • ${ENDING_REGISTRY.ending_11.shortTitle}`,
                script: isElena
                  ? 'All three {cyan:Stellar Capacitors} just phase locked through the Main Atrium skylight! [beat] Wait, why is gravity turning off!'
                  : 'Overlord, the three {cyan:Stellar Capacitors} just opened a tractor beam straight through the Atrium roof!',
              },
              {
                speaker: 'FACILITY_AI',
                voiceSpeaker: 'FACILITY_AI',
                banner: 'SUB BAND 99.9 MHz • SAUCER TRACTOR BEAM ENGAGED',
                script:
                  'Greetings, Sector 09 Earthlings! [short] Beaming up {crimson:Agent Vance, Doctor Rostova, and one confused waving Bio Warden} for galactic souvenir inspection!',
              },
              {
                speaker: opSpeaker,
                voiceSpeaker: opSpeaker,
                banner: 'ORBITAL DEPARTURE • BIO WARDEN TRUCE DECLARED',
                script: isElena
                  ? 'Well, at least the Bio Warden stopped swinging and started waving hello! [short] Next stop: {violet:Site 99 Mothership}!'
                  : 'Beats walking down to Sub Level B2! [short] Hang onto your trenchcoat, big guy, we are going interstellar!',
              },
            ]
          : [
              {
                speaker: 'ARCHITECT',
                voiceSpeaker: 'ARCHITECT',
                banner: `SECRET ENDING 12 • ${ENDING_REGISTRY.ending_12.shortTitle}`,
                script:
                  'Fourth wall override engaged! [beat] Zooming out from {cyan:The Cradle} to a rainy midnight desk in {amber:Hanoi}, where a fresh cup of Vietnamese phin coffee is still dripping beside the CRT monitor.',
              },
              {
                speaker: opSpeaker,
                voiceSpeaker: opSpeaker,
                banner: 'BACKSTAGE GREEN ROOM • OFF DUTY CAST BREAK',
                script: isElena
                  ? 'Look backstage, the Bio Husks and the Bio Warden are taking five with hot coffee mugs! [short] Not a single spore in sight.'
                  : 'Even the Bio Warden clocks out for a midnight coffee in Hanoi! [short] Guess we earned a breather too, Doc.',
              },
              {
                speaker: 'ARCHITECT',
                voiceSpeaker: 'ARCHITECT',
                banner: 'THANK YOU FOR PLAYING • @2026 Developed by MrLuke1618',
                script:
                  'Thank you so much for exploring every dark corridor, puzzle, and secret of Necrogenesis Zero Hour! [beat] {cyan:@2026 Developed by MrLuke1618}',
              },
            ],
    [endingId, isElena, opSpeaker],
  );

  const isInspectingOther = activeEndingId !== baseEndingId;
  const inspectedContent = useMemo(
    () =>
      buildEndingEpilogueContent({
        endingId: activeEndingId,
        operativeId,
        partnerState: 'UNINJURED',
        danielLocketRecovered: true,
        whistleblowerDriveRecovered: true,
      }),
    [activeEndingId, operativeId],
  );

  const activeSteps: JokeScriptStep[] = useMemo(() => {
    if (!isInspectingOther) {
      return primaryJokeSteps.map((st) => ({
        ...st,
        banner: cleanUiText(st.banner),
        script: cleanUiText(st.script),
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
  }, [isInspectingOther, primaryJokeSteps, inspectedContent.voicedSteps]);

  const activeMeta = ENDING_REGISTRY[activeEndingId];
  const accentHex =
    activeEndingId === 'ending_10'
      ? '#F59E0B'
      : activeEndingId === 'ending_11' || activeEndingId === 'ending_12'
        ? '#22D3EE'
        : activeMeta.accentColor;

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

  // Procedural Web-Audio Cutscene Music Loop in Act 1
  useEffect(() => {
    if (act !== 1 || activeMeta.tone !== 'joke') return;
    let tick = 0;
    const intervalMs =
      activeEndingId === 'ending_10'
        ? 210
        : activeEndingId === 'ending_11'
          ? 260
          : 480;

    const timer = window.setInterval(() => {
      if (activeEndingId === 'ending_10') {
        const notes = [
          523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 880.0, 1046.5,
        ];
        gameAudio.playTone({
          type: 'square',
          freq: notes[tick % notes.length],
          dur: 0.12,
          gain: 0.045,
        });
        if (tick % 8 === 3) {
          audioBank.playSfx('SFX_SHIBA_ALERT_BARK', {
            rateJitter: 0.04,
            gain: 0.65,
          });
        }
      } else if (activeEndingId === 'ending_11') {
        const theremin = [587.33, 698.46, 880.0, 987.77, 880.0, 659.25];
        const f1 = theremin[tick % theremin.length];
        const f2 = theremin[(tick + 1) % theremin.length];
        gameAudio.playTone({
          type: 'sine',
          freq: f1,
          freqTo: f2,
          dur: 0.24,
          gain: 0.055,
        });
      } else {
        const lofi = [261.63, 329.63, 392.0, 493.88, 440.0, 349.23];
        const f = lofi[tick % lofi.length];
        gameAudio.playTone({
          type: 'triangle',
          freq: f,
          freqTo: f * 0.998,
          dur: 0.42,
          gain: 0.05,
        });
      }
      tick += 1;
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [act, activeMeta.tone, activeEndingId]);

  // Sequential VoiceDirector narration in Act 1
  useEffect(() => {
    if (act !== 1 || !narrationActive) return;
    const safeIdx = Math.min(stepIdx, Math.max(0, activeSteps.length - 1));
    const cur = activeSteps[safeIdx];
    if (!cur) return;

    if (activeEndingId === 'ending_10' && cur.speaker === 'SHIBA_DOG') {
      audioBank.playSfx('SFX_SHIBA_ALERT_BARK', {rateJitter: 0.03});
    }
    const epProsody: VoiceProsody =
      cur.voiceSpeaker === 'FACILITY_AI' ? 'CLINICAL' : 'NORMAL';
    const epChannel: VoiceChannel =
      cur.voiceSpeaker === 'HALE' || cur.voiceSpeaker === 'FACILITY_AI'
        ? 'RADIO'
        : 'LOCAL';

    voiceDirector.speakLine(
      cur.voiceSpeaker,
      cur.script,
      (_, clean) => onPushSubtitle(cur.speaker, clean),
      () => {
        if (safeIdx < activeSteps.length - 1) {
          setStepIdx((prev) => Math.min(activeSteps.length - 1, prev + 1));
        } else {
          setNarrationActive(false);
          gameAudio.playVictoryFanfare();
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
    activeSteps,
    activeEndingId,
    onPushSubtitle,
  ]);

  const handleExit = useCallback(() => {
    voiceDirector.cancel();
    gameAudio.playConfirmSelect();
    if (isArchivesReplay && onReturnToArchives) {
      onReturnToArchives();
    } else if (isSandboxPreview && onReturnToSandbox) {
      onReturnToSandbox();
    } else {
      onFinishJokeEnding(endingId);
    }
  }, [
    endingId,
    isArchivesReplay,
    isSandboxPreview,
    onFinishJokeEnding,
    onReturnToArchives,
    onReturnToSandbox,
  ]);

  const handleContinueToDebrief = useCallback(() => {
    voiceDirector.cancel();
    gameAudio.playConfirmSelect();
    setNarrationActive(false);
    setAct(2);
  }, []);

  const handleRewatchEnding = useCallback((targetId?: EndingId) => {
    voiceDirector.cancel();
    gameAudio.playConfirmSelect();
    if (targetId) {
      setActiveEndingId(targetId);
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
    if (stepIdx < activeSteps.length - 1) {
      setStepIdx((prev) => Math.min(activeSteps.length - 1, prev + 1));
      setNarrationActive(true);
      setReplayNonce((n) => n + 1);
    } else {
      handleContinueToDebrief();
    }
  }, [stepIdx, activeSteps.length, handleContinueToDebrief]);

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

  const safeStepIdx = Math.min(stepIdx, Math.max(0, activeSteps.length - 1));
  const currentStep = activeSteps[safeStepIdx];
  const speakerInfo = currentStep
    ? resolveFriendlySpeakerBadge(currentStep.speaker, operativeId)
    : {label: opSpec.fullName, accent: accentHex};

  const returnCtaLabel = isArchivesReplay
    ? 'RETURN TO ARCHIVES'
    : isSandboxPreview
      ? 'RETURN TO DEV-00'
      : 'RETURN TO TITLE';

  return (
    <TacticalModalShell
      ariaLabel={`Ending ${activeMeta.numberPadded} of 12 ${activeMeta.shortTitle}`}
      title={
        act === 1
          ? `ENDING ${activeMeta.numberPadded} OF 12 • ${cleanUiText(activeMeta.shortTitle)}`
          : `MISSION EVALUATION • ${cleanUiText(activeMeta.shortTitle)}`
      }
      subtitle={cleanUiText(
        `${activeMeta.categoryLabel} • ${opSpec.fullName}`,
      )}
      icon={<Trophy size={20} />}
      accentColor={accentHex}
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
              onClick={() => handleRewatchEnding()}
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
              <span
                className="text-[11px] font-bold tracking-[0.12em] truncate"
                style={{color: accentHex}}>
                ENDING {activeMeta.numberPadded} OF 12 •{' '}
                {cleanUiText(activeMeta.shortTitle)}
              </span>
              <span
                className="px-2 py-0.5 rounded border text-[9.5px] font-bold tracking-wider shrink-0 bg-[#0C121C]"
                style={{
                  color: accentHex,
                  borderColor: `${accentHex}77`,
                }}>
                {cleanUiText(activeMeta.categoryLabel)}
              </span>
            </div>

            <span className="text-[10.5px] font-bold text-[#22D3EE] shrink-0">
              VOX {safeStepIdx + 1}/{Math.max(1, activeSteps.length)}
            </span>
          </div>

          <div
            className="flex-[72] min-h-0 w-full rounded-lg overflow-hidden border bg-[#04070D] flex items-center justify-center relative"
            style={{borderColor: `${accentHex}99`}}>
            <EpilogueCanvas
              endingId={activeEndingId}
              visualCategory={activeMeta.visualCategory}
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
                {currentStep && (
                  <span
                    className="text-[10.5px] font-semibold text-[#94A3B8] truncate hidden sm:inline"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    {currentStep.banner}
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
              {currentStep && (
                <div className="text-[13px] md:text-[14px] text-[#F8FAFC] leading-snug text-center max-w-4xl">
                  <KaraokeSubtitle
                    text={currentStep.script}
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
                    {safeStepIdx < activeSteps.length - 1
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
                SECRET ANOMALY EVALUATION • {opSpec.fullName}
              </div>
              <div
                className="text-base md:text-lg font-bold truncate"
                style={{fontFamily: FONT_DISPLAY, color: accentHex}}>
                {cleanUiText(activeMeta.shortTitle)} ({opSpec.scenarioCode})
              </div>
              <div className="text-[11.5px] text-[#CBD5E1]">
                {cleanUiText(activeMeta.categoryLabel)} • MASTERY ANOMALY LOGGED
              </div>
            </div>

            <div
              className="shrink-0 w-16 h-16 rounded-lg border-2 flex flex-col items-center justify-center bg-[#0C121C]"
              style={{borderColor: '#22D3EE'}}>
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
            {/* Left 7 Cols: Run Telemetry + UNLOCKED OPTICS & FLAME TIERS */}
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
                    ANOMALY OVERRIDE
                  </div>
                </div>

                <div className="bg-[#0C121C] border border-[#1E293B] rounded px-2.5 py-2">
                  <div
                    className="text-[9.5px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    CRT SAVES • HEALS USED
                  </div>
                  <div className="font-bold text-[#22D3EE] mt-0.5">
                    0 • 0
                  </div>
                </div>

                <div className="bg-[#0C121C] border border-[#1E293B] rounded px-2.5 py-2">
                  <div
                    className="text-[9.5px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    LORE ARCHIVE
                  </div>
                  <div className="font-bold text-[#22D3EE] mt-0.5">
                    SECRET ARCHIVE ✓
                  </div>
                </div>

                <div className="bg-[#0C121C] border border-[#1E293B] rounded px-2.5 py-2">
                  <div
                    className="text-[9.5px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    PARTNER STATUS
                  </div>
                  <div className="font-bold text-[#22D3EE] mt-0.5">
                    UNINJURED • OFF DUTY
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
                    Anomaly Key Verified • Master Override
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

            {/* Right 5 Cols: Persistent 12-Ending Matrix (6x2) + Summary */}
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
                    const isCurrent = eId === activeEndingId;
                    const isInspectedLocked =
                      !isUnl && (hoveredLockedId ?? inspectedLockedId) === eId;
                    const secretTag = em.secretDifficultyTag;
                    return (
                      <button
                        key={eId}
                        type="button"
                        data-testid={`joke-debrief-matrix-${eId}`}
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
                  className="text-[10.5px] font-bold tracking-[0.12em] text-[#F59E0B] shrink-0"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  {cleanUiText(inspectedContent.subtitleTagline)}
                </div>
                <div className="flex-1 min-h-0 flex flex-col justify-center gap-1.5 overflow-hidden text-[11px] text-[#CBD5E1] leading-snug">
                  {inspectedContent.chronicleParagraphs
                    .slice(0, 2)
                    .map((p, idx) => (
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
