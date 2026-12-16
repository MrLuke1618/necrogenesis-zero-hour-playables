import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Play,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import React, {useEffect, useMemo, useState} from 'react';
import {TacticalModalShell} from '../components/TacticalModalShell';
import {DESIGN_TOKENS} from '../theme';
import {gameAudio, useIsMobile} from '../utils/helper';
import {AchievementEmblem} from './AchievementEmblems';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_DEFINITIONS,
  AchievementCategoryId,
  NecrogenesisMetaState,
  achievementDirector,
} from './achievementDirector';
import {
  ALL_ENDING_IDS,
  ENDING_REGISTRY,
  EndingTone,
  buildEndingEpilogueContent,
  getSecretEndingDifficultyRequirement,
  sanitizeEndingVoicedSteps,
} from './endingSystem';
import {EndingThumbnailCanvas, EpilogueCanvas} from './EpilogueCanvas';
import {KaraokeSubtitle} from './KaraokeSubtitle';
import {
  LeaderboardSplitPanel,
  MasteryVaultShowcasePanel,
} from './LeaderboardAndMasteryPreviews';
import {useLocalization} from './localizationDirector';
import {
  MasterySummary,
  PersistentMasteryState,
} from './masterySystem';
import {HudMiniIcon} from './ProceduralIcons';
import {getTacticalLoadoutTier} from './tacticalLoadoutTiers';
import {EndingId, OperativeId, OutfitId, PartnerState} from './types';
import {VoiceChannel, VoiceProsody, voiceDirector} from './voiceDirector';

export type ArchivesTabId =
  | 'ACHIEVEMENTS'
  | 'LEADERBOARD'
  | 'ENDINGS'
  | 'MASTERY';

interface ArchivesAndRecordsModalProps {
  meta: NecrogenesisMetaState;
  unlockedEndings: EndingId[];
  masteryState: PersistentMasteryState;
  masterySummary: MasterySummary;
  initialTab?: ArchivesTabId;
  initialSelectedEndingId?: EndingId | null;
  operativeId?: OperativeId;
  outfitId?: OutfitId;
  assets?: Record<string, HTMLImageElement | null>;
  onReplayEnding?: (endingId: EndingId) => void;
  onLaunchSector00?: () => void;
  onClose: () => void;
}

function getEndingGrammarColor(tone: EndingTone): string {
  if (tone === 'bad') return DESIGN_TOKENS.colors.crimson;
  if (tone === 'sacrifice' || tone === 'pyrrhic' || tone === 'joke') {
    return DESIGN_TOKENS.colors.amber;
  }
  return DESIGN_TOKENS.colors.cyan;
}

function getPreviewPartnerState(endingId: EndingId): PartnerState {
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

const FONT_DISPLAY = DESIGN_TOKENS.fonts.display;
const FONT_TELEMETRY = DESIGN_TOKENS.fonts.telemetry;
const C = DESIGN_TOKENS.colors;

export const ArchivesAndRecordsModal: React.FC<
  ArchivesAndRecordsModalProps
> = ({
  meta,
  unlockedEndings,
  masteryState,
  masterySummary,
  initialTab = 'ACHIEVEMENTS' as ArchivesTabId,
  initialSelectedEndingId = null,
  operativeId = 'vance' as OperativeId,
  outfitId = 'standard_issue' as OutfitId,
  assets,
  onReplayEnding,
  onLaunchSector00,
  onClose,
}: ArchivesAndRecordsModalProps) => {
  const isMobile = useIsMobile();
  const {
    t,
    getAchievementText,
    getAchievementCategoryText,
    getEndingText,
  } = useLocalization();

  const [activeTab, setActiveTab] = useState<ArchivesTabId>(initialTab);
  const [achCat, setAchCat] = useState<'ALL' | AchievementCategoryId>('ALL');
  const [achPage, setAchPage] = useState<number>(0);
  const [selectedEndingId, setSelectedEndingId] = useState<EndingId>(
    initialSelectedEndingId ?? unlockedEndings[0] ?? 'ending_01',
  );
  const [theaterStepIdx, setTheaterStepIdx] = useState<number>(0);
  const [theaterVoiceOn, setTheaterVoiceOn] = useState<boolean>(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialSelectedEndingId) {
      setSelectedEndingId(initialSelectedEndingId);
    }
  }, [initialSelectedEndingId]);

  const unlockedAchCount = useMemo(
    () =>
      ACHIEVEMENT_DEFINITIONS.filter((d) =>
        Boolean(meta.unlockedAchievements[d.id]),
      ).length,
    [meta.unlockedAchievements],
  );
  const achTotalPct = Math.round(
    (unlockedAchCount / ACHIEVEMENT_DEFINITIONS.length) * 100,
  );
  const visibleAchievements = useMemo(() => {
    if (achCat === 'ALL') return ACHIEVEMENT_DEFINITIONS;
    return ACHIEVEMENT_DEFINITIONS.filter((d) => d.category === achCat);
  }, [achCat]);
  const ACH_PER_PAGE = 6;
  const totalAchPages = Math.max(
    1,
    Math.ceil(visibleAchievements.length / ACH_PER_PAGE),
  );
  const safeAchPage = Math.min(achPage, totalAchPages - 1);
  const pagedAchievements = useMemo(
    () =>
      visibleAchievements.slice(
        safeAchPage * ACH_PER_PAGE,
        (safeAchPage + 1) * ACH_PER_PAGE,
      ),
    [visibleAchievements, safeAchPage],
  );

  const unlockedEndingSet = useMemo(
    () => new Set<EndingId>(unlockedEndings),
    [unlockedEndings],
  );
  const endingsUnlockedDisplay = masterySummary.qaOverrideActive
    ? 12
    : unlockedEndingSet.size;

  const selectedEndingBase = ENDING_REGISTRY[selectedEndingId];
  const selectedEndingLoc = getEndingText(selectedEndingId);
  const selectedEndingMeta = {...selectedEndingBase, ...selectedEndingLoc};
  const isSelectedEndingUnlocked =
    unlockedEndingSet.has(selectedEndingId) || masterySummary.qaOverrideActive;

  const previewPartnerState = getPreviewPartnerState(selectedEndingId);
  const previewHasLedger = [
    'ending_01',
    'ending_02',
    'ending_03',
    'ending_04',
    'ending_05',
  ].includes(selectedEndingId);
  const previewNeutralizer =
    selectedEndingId !== 'ending_07' && selectedEndingId !== 'ending_09';

  const theaterEpilogueContent = useMemo(
    () =>
      buildEndingEpilogueContent({
        endingId: selectedEndingId,
        operativeId,
        partnerState: previewPartnerState,
        danielLocketRecovered: previewHasLedger,
        whistleblowerDriveRecovered: previewHasLedger,
      }),
    [selectedEndingId, operativeId, previewPartnerState, previewHasLedger],
  );

  const theaterVoicedSteps = useMemo(
    () => sanitizeEndingVoicedSteps(theaterEpilogueContent.voicedSteps),
    [theaterEpilogueContent.voicedSteps],
  );

  // Reset theater step when ending or tab changes & stop any running preview voice
  useEffect(() => {
    setTheaterStepIdx(0);
    setTheaterVoiceOn(false);
    voiceDirector.cancel();
  }, [selectedEndingId, activeTab]);

  // Silent 2-line <KaraokeSubtitle> auto-cycle in theater when voice audio is off
  useEffect(() => {
    if (
      activeTab !== 'ENDINGS' ||
      !isSelectedEndingUnlocked ||
      theaterVoiceOn ||
      theaterVoicedSteps.length <= 1
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setTheaterStepIdx((prev) => (prev + 1) % theaterVoicedSteps.length);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [
    activeTab,
    isSelectedEndingUnlocked,
    theaterVoiceOn,
    theaterVoicedSteps.length,
  ]);

  // Spoken voice playback when user enables theater audio
  useEffect(() => {
    if (
      activeTab !== 'ENDINGS' ||
      !isSelectedEndingUnlocked ||
      !theaterVoiceOn
    ) {
      return;
    }
    if (theaterStepIdx >= theaterVoicedSteps.length) {
      setTheaterVoiceOn(false);
      setTheaterStepIdx(0);
      return;
    }
    const cur = theaterVoicedSteps[theaterStepIdx];
    if (!cur) return;
    const epProsody: VoiceProsody =
      cur.voiceSpeaker === 'FACILITY_AI'
        ? 'CLINICAL'
        : selectedEndingId === 'ending_05' || selectedEndingId === 'ending_06'
          ? 'SOMBER'
          : selectedEndingId === 'ending_07' ||
              selectedEndingId === 'ending_08' ||
              selectedEndingId === 'ending_09'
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
      undefined,
      () => {
        setTheaterStepIdx((prev) => prev + 1);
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
    activeTab,
    isSelectedEndingUnlocked,
    theaterVoiceOn,
    theaterStepIdx,
    theaterVoicedSteps,
    selectedEndingId,
  ]);

  useEffect(() => {
    return () => {
      voiceDirector.cancel();
    };
  }, []);

  const activeTheaterStep =
    theaterVoicedSteps[
      Math.min(theaterStepIdx, Math.max(0, theaterVoicedSteps.length - 1))
    ];
  const activeVaultTier = getTacticalLoadoutTier(outfitId, operativeId);

  const headerTabList = (
    <div
      role="tablist"
      aria-label="Archives Categories"
      className="min-w-0 flex-1 flex items-center gap-1.5 bg-[#0C121C] border border-[#1E293B] rounded p-1">
      {(
        [
          {
            id: 'ACHIEVEMENTS' as ArchivesTabId,
            label: `${t('menu.tabAchievements')} (${unlockedAchCount}/30)`,
            icon: <Award size={13} />,
          },
          {
            id: 'LEADERBOARD' as ArchivesTabId,
            label: t('menu.tabLeaderboard'),
            icon: <Trophy size={13} />,
          },
          {
            id: 'ENDINGS' as ArchivesTabId,
            label: `${t('menu.tabEndings')} (${endingsUnlockedDisplay}/12)`,
            icon: <Sparkles size={13} />,
          },
          {
            id: 'MASTERY' as ArchivesTabId,
            label: `${t('menu.tabMastery')} (${masterySummary.percent}%)`,
            icon: null,
          },
        ] as const
      ).map((tab) => {
        const isSel = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isSel}
            onClick={() => {
              gameAudio.playCrispClick();
              setActiveTab(tab.id);
            }}
            className={`min-h-[34px] px-2.5 py-1.5 rounded border text-[11px] font-semibold tracking-[0.06em] flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE] ${
              isSel
                ? 'bg-[#22D3EE]/15 text-[#F8FAFC] border-[#22D3EE]'
                : 'bg-transparent text-[#94A3B8] border-transparent hover:text-[#F8FAFC]'
            }`}>
            {tab.icon && (
              <span className={isSel ? 'text-[#22D3EE]' : 'text-[#94A3B8]'}>
                {tab.icon}
              </span>
            )}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <TacticalModalShell
      ariaLabel={t('menu.archivesModalTitle')}
      title={t('menu.archivesModalTitle')}
      icon={<Trophy size={20} />}
      zIndex={85}
      onClose={() => {
        voiceDirector.cancel();
        onClose();
      }}
      closeLabel={t('achievements.closeBtn')}
      headerTabs={headerTabList}
      footerLeft={
        <span className="whitespace-normal break-words leading-snug">
          ACHIEVEMENTS:{' '}
          <strong className="text-[#22D3EE]">{unlockedAchCount}/30</strong> ·
          ENDINGS:{' '}
          <strong className="text-[#F8FAFC]">
            {endingsUnlockedDisplay}/12
          </strong>{' '}
          · MASTERY:{' '}
          <strong className="text-[#22D3EE]">{masterySummary.percent}%</strong>
          {activeTab === 'MASTERY' && (
            <>
              {' '}
              · RIG:{' '}
              <strong className="text-[#F8FAFC]">
                {activeVaultTier.tierCode} ({activeVaultTier.opticsLabel})
              </strong>
            </>
          )}
        </span>
      }
      footerRight={
        activeTab === 'MASTERY' &&
        masterySummary.sector00Unlocked &&
        onLaunchSector00 ? (
          <button
            type="button"
            onClick={() => {
              gameAudio.playConfirmSelect();
              onClose();
              onLaunchSector00();
            }}
            style={{fontFamily: FONT_DISPLAY}}
            className="min-h-[40px] px-4 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#22D3EE]/60 text-[#22D3EE] font-bold text-[13px] tracking-wider flex items-center gap-1.5">
            <Sparkles size={15} />
            <span>{t('menu.launchSector00Btn')}</span>
          </button>
        ) : undefined
      }>
      {/* TAB 1: ACHIEVEMENTS (30 — PAGINATED 6-CARD BENTO CAROUSEL) */}
      {activeTab === 'ACHIEVEMENTS' && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden gap-2.5">
          <div className="shrink-0 bg-[#06090F] border border-[#1E293B] rounded px-3.5 py-2.5 flex items-center gap-3">
            <div className="flex-1 h-2 bg-[#0C121C] rounded overflow-hidden">
              <div
                className="h-full transition-all duration-300 bg-[#22D3EE]"
                style={{width: `${achTotalPct}%`}}
              />
            </div>
            <span
              className="text-[13px] font-semibold text-[#22D3EE] shrink-0"
              style={{fontFamily: FONT_TELEMETRY}}>
              {unlockedAchCount}/30 ({achTotalPct}%)
            </span>
          </div>

          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setAchCat('ALL');
                  setAchPage(0);
                }}
                className={`min-h-[36px] px-3 py-1 rounded border text-[12.5px] font-semibold tracking-wider transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE] ${
                  achCat === 'ALL'
                    ? 'bg-[#22D3EE]/15 text-[#F8FAFC] border-[#22D3EE]'
                    : 'bg-[#06090F] text-[#94A3B8] border-[#1E293B] hover:text-[#F8FAFC]'
                }`}>
                {t('achievements.allTab')} ({unlockedAchCount}/30)
              </button>
              {ACHIEVEMENT_CATEGORIES.map((cat) => {
                const catDefs = ACHIEVEMENT_DEFINITIONS.filter(
                  (d) => d.category === cat.id,
                );
                const catUnlocked = catDefs.filter((d) =>
                  Boolean(meta.unlockedAchievements[d.id]),
                ).length;
                const isSel = achCat === cat.id;
                const catLoc = getAchievementCategoryText(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setAchCat(cat.id);
                      setAchPage(0);
                    }}
                    className={`min-h-[36px] px-3 py-1 rounded border text-[12.5px] font-semibold tracking-wider transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE] ${
                      isSel
                        ? 'bg-[#22D3EE]/15 text-[#F8FAFC] border-[#22D3EE]'
                        : 'bg-[#06090F] text-[#94A3B8] border-[#1E293B] hover:text-[#F8FAFC]'
                    }`}>
                    {catLoc.shortLabel} [{catUnlocked}/{catDefs.length}]
                  </button>
                );
              })}
            </div>

            {totalAchPages > 1 && (
              <div
                className="flex items-center gap-1.5 shrink-0"
                style={{fontFamily: FONT_TELEMETRY}}>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setAchPage(
                      (safeAchPage - 1 + totalAchPages) % totalAchPages,
                    );
                  }}
                  className="min-w-[36px] min-h-[36px] px-2 rounded bg-[#06090F] border border-[#1E293B] hover:border-[#22D3EE] text-[#F8FAFC] flex items-center justify-center">
                  <ChevronLeft size={15} />
                </button>
                <span className="px-2 text-[12px] font-bold text-[#22D3EE]">
                  PAGE {safeAchPage + 1} / {totalAchPages}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setAchPage((safeAchPage + 1) % totalAchPages);
                  }}
                  className="min-w-[36px] min-h-[36px] px-2 rounded bg-[#06090F] border border-[#1E293B] hover:border-[#22D3EE] text-[#F8FAFC] flex items-center justify-center">
                  <ChevronRight size={15} />
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 min-h-0 h-full overflow-y-auto pr-2 dark-scroll touch-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 content-stretch">
            {pagedAchievements.map((def) => {
              const isUnlocked = Boolean(meta.unlockedAchievements[def.id]);
              const curProgress =
                achievementDirector.getProgressForAchievement(def);
              const pct = Math.min(
                100,
                Math.round(
                  (curProgress / Math.max(1, def.maxProgress)) * 100,
                ),
              );
              const catLoc = getAchievementCategoryText(def.category);
              const achLoc = getAchievementText(def.id);
              return (
                <div
                  key={def.id}
                  className={`rounded-lg border p-3.5 flex flex-col justify-between gap-2 bg-[#06090F] ${
                    isUnlocked ? 'border-[#22D3EE]/70' : 'border-[#1E293B]'
                  }`}
                  style={
                    isUnlocked
                      ? {borderColor: `${def.accentColor}B3`}
                      : undefined
                  }>
                  <div className="flex items-start gap-3">
                    <AchievementEmblem
                      achievementId={def.id}
                      unlocked={isUnlocked}
                      accentColor={def.accentColor}
                      size={44}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span
                          className="text-[11px] font-semibold tracking-wide whitespace-normal break-words leading-snug"
                          style={{
                            fontFamily: FONT_TELEMETRY,
                            color: isUnlocked ? def.accentColor : '#94A3B8',
                          }}>
                          {catLoc.shortLabel}
                        </span>
                        {isUnlocked ? (
                          <span
                            className="text-[11.5px] font-semibold flex items-center gap-1 shrink-0"
                            style={{color: def.accentColor}}>
                            <Check size={13} />
                            {t('achievements.unlockedBadge')}
                          </span>
                        ) : (
                          <HudMiniIcon kind="lock" size={13} />
                        )}
                      </div>
                      <div
                        className={`text-[15px] font-bold leading-snug ${
                          isUnlocked ? 'text-[#F8FAFC]' : 'text-[#CBD5E1]'
                        }`}
                        style={{fontFamily: FONT_DISPLAY, fontWeight: 700}}>
                        {achLoc.title}
                      </div>
                      <p className="text-[12.5px] text-[#CBD5E1] leading-snug mt-1">
                        {achLoc.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#1E293B]">
                    <div className="flex items-center justify-between text-[12px] font-semibold mb-1">
                      <span className="text-[#94A3B8]">
                        {isUnlocked
                          ? t('achievements.completedLabel')
                          : t('achievements.progressLabel')}
                      </span>
                      <span
                        style={{
                          fontFamily: FONT_TELEMETRY,
                          color: isUnlocked ? def.accentColor : C.textMuted,
                        }}>
                        {curProgress}/{def.maxProgress}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded bg-[#0C121C] overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: isUnlocked
                            ? def.accentColor
                            : '#334155',
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: LEADERBOARD (SPLIT 62% STANDINGS / 38% LIVE EVALUATION SIMULATOR) */}
      {activeTab === 'LEADERBOARD' && (
        <LeaderboardSplitPanel
          active={activeTab === 'LEADERBOARD'}
          meta={meta}
          lbMode="CAMPAIGN"
          showModeToggle={false}
          assets={assets}
        />
      )}

      {/* TAB 3: ENDINGS (70% LEFT CINEMA THEATER & OUTCOME DOSSIER / 30% RIGHT 6x2 ZERO-SCROLL SELECTOR) */}
      {activeTab === 'ENDINGS' && (
        <div className="flex-1 min-h-0 h-full overflow-hidden grid grid-cols-1 lg:grid-cols-[7fr_3fr] gap-3.5 items-stretch">
          {/* LEFT LARGE STAGE (70%): ENDING CINEMATIC MOVIE THEATER & OUTCOME DOSSIER */}
          <div className="min-h-0 h-full bg-[#06090F] border border-[#1E293B] rounded-lg p-3.5 flex flex-col justify-between gap-2.5 overflow-y-auto lg:overflow-hidden dark-scroll">
            {(() => {
              const selToneCol = getEndingGrammarColor(
                selectedEndingBase.tone,
              );

              if (isSelectedEndingUnlocked) {
                return (
                  <>
                    {/* Theater Movie Stage + Live 2-Line Karaoke Subtitle */}
                    <div className="space-y-2 shrink-0">
                      <div
                        className="w-full rounded-md overflow-hidden border bg-[#04070D] flex items-center justify-center"
                        style={{borderColor: `${selToneCol}99`}}>
                        <div className="w-full max-w-[475px]">
                          <EpilogueCanvas
                            visualCategory={selectedEndingBase.visualCategory}
                            operativeId={operativeId}
                            outfitId="standard_issue"
                            partnerState={previewPartnerState}
                            danielLocketRecovered={previewHasLedger}
                            whistleblowerDriveRecovered={previewHasLedger}
                            hasMasterLedger={previewHasLedger}
                            neutralizerInjected={previewNeutralizer}
                            assets={assets}
                          />
                        </div>
                      </div>

                      {activeTheaterStep && (
                        <div className="bg-[#0C121C] border border-[#1E293B] rounded px-3 py-1.5">
                          <div className="flex items-center justify-between gap-2 text-[9.5px] font-bold tracking-wider mb-0.5">
                            <span style={{color: selToneCol}}>
                              ● {activeTheaterStep.banner}
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className="text-[#94A3B8]"
                                style={{fontFamily: FONT_TELEMETRY}}>
                                VOX{' '}
                                {Math.min(
                                  theaterStepIdx + 1,
                                  theaterVoicedSteps.length,
                                )}{' '}
                                / {theaterVoicedSteps.length}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  gameAudio.playCrispClick();
                                  if (theaterVoiceOn) {
                                    voiceDirector.cancel();
                                    setTheaterVoiceOn(false);
                                  } else {
                                    setTheaterStepIdx(0);
                                    setTheaterVoiceOn(true);
                                  }
                                }}
                                style={{fontFamily: FONT_TELEMETRY}}
                                className="px-2 py-0.5 rounded bg-[#06090F] border border-[#1E293B] hover:border-[#22D3EE] text-[#22D3EE] flex items-center gap-1">
                                {theaterVoiceOn ? (
                                  <>
                                    <VolumeX size={11} />
                                    <span>STOP</span>
                                  </>
                                ) : (
                                  <>
                                    <Volume2 size={11} />
                                    <span>PLAY VOX</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                          <div className="text-[12.5px] text-[#F8FAFC] leading-snug text-center">
                            <KaraokeSubtitle
                              text={activeTheaterStep.script}
                              active={true}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Title, Category & Unclipped Outcome Transcript + Route Condition */}
                    <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-y-auto dark-scroll pr-0.5">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3
                            className="text-[16px] font-bold text-[#F8FAFC] whitespace-normal break-words leading-snug"
                            style={{fontFamily: FONT_DISPLAY, fontWeight: 700}}>
                            {selectedEndingMeta.badgeText}
                          </h3>
                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <span
                              className="px-2 py-0.5 rounded text-[10.5px] font-semibold border bg-[#0C121C]"
                              style={{
                                fontFamily: FONT_TELEMETRY,
                                color: selToneCol,
                                borderColor: `${selToneCol}66`,
                              }}>
                              {selectedEndingMeta.categoryLabel}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded border text-[10.5px] font-bold ${
                                unlockedEndingSet.has(selectedEndingId)
                                  ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE]'
                                  : 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                              }`}
                              style={{fontFamily: FONT_TELEMETRY}}>
                              {unlockedEndingSet.has(selectedEndingId)
                                ? t('epilogue.recordedBadge') || 'RECORDED'
                                : 'QA PREVIEW'}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <div className="bg-[#0C121C] border border-[#1E293B] rounded p-2.5 text-[12.5px] text-[#CBD5E1] leading-snug">
                            <div
                              className="text-[10px] font-semibold tracking-wider text-[#94A3B8] mb-0.5"
                              style={{fontFamily: FONT_TELEMETRY}}>
                              {t('epilogue.outcomeRecordLabel')}
                            </div>
                            <p className="whitespace-normal break-words">
                              {selectedEndingMeta.archiveSummary}
                            </p>
                          </div>

                          <div className="bg-[#0C121C] border border-[#1E293B] rounded p-2.5 text-[12px] text-[#94A3B8] leading-snug">
                            <div
                              className="text-[10px] font-semibold tracking-wider text-[#22D3EE] mb-0.5"
                              style={{fontFamily: FONT_TELEMETRY}}>
                              {t('epilogue.routeConditionLabel')}
                            </div>
                            <p className="whitespace-normal break-words text-[#CBD5E1]">
                              {selectedEndingMeta.unlockRequirementHint}
                            </p>
                          </div>
                        </div>
                      </div>

                      {onReplayEnding && (
                        <button
                          type="button"
                          data-testid="replay-ending-cinematic-btn"
                          onClick={() => {
                            voiceDirector.cancel();
                            setTheaterVoiceOn(false);
                            gameAudio.playConfirmSelect();
                            onReplayEnding(selectedEndingId);
                          }}
                          style={{fontFamily: FONT_DISPLAY}}
                          className={`w-full ${
                            isMobile ? 'min-h-[48px]' : 'min-h-[42px]'
                          } shrink-0 px-4 py-2 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 border border-[#22D3EE] text-[#06090F] font-bold text-[14px] tracking-[0.08em] flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.28)] focus:outline-none focus:ring-2 focus:ring-[#F8FAFC] transition-all`}>
                          <Play size={16} className="fill-[#06090F]" />
                          <span>
                            {t('epilogue.replayEndingBtn') ||
                              'REPLAY ENDING CINEMATIC'}
                          </span>
                        </button>
                      )}
                    </div>
                  </>
                );
              }

              const secretReq =
                getSecretEndingDifficultyRequirement(selectedEndingId);
              const reqBadgeColors =
                secretReq.tag === 'NM'
                  ? 'border-[#EF4444]/80 bg-[#EF4444]/15 text-[#EF4444]'
                  : secretReq.tag === 'HC'
                    ? 'border-[#F59E0B]/80 bg-[#F59E0B]/15 text-[#F59E0B]'
                    : 'border-[#22D3EE]/80 bg-[#22D3EE]/15 text-[#22D3EE]';

              return (
                <>
                  <div className="space-y-2.5">
                    <div
                      className="w-full h-[196px] rounded-md border border-[#1E293B] bg-[#04070D] flex flex-col items-center justify-center gap-2 text-center p-4"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(135deg, rgba(30, 41, 59, 0.25) 0px, rgba(30, 41, 59, 0.25) 4px, transparent 4px, transparent 12px)',
                      }}>
                      <div className="w-11 h-11 rounded-full border border-[#334155] bg-[#0C121C] flex items-center justify-center">
                        <HudMiniIcon kind="lock" size={20} />
                      </div>
                      <div
                        className="text-[12.5px] font-bold tracking-[0.16em] text-[#94A3B8]"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        {t('epilogue.lockedPrefix') || 'LOCKED'} • ENDING{' '}
                        {selectedEndingMeta.numberPadded} OF 12
                      </div>
                      <span
                        className="px-2.5 py-0.5 rounded text-[11px] font-semibold border border-[#1E293B] bg-[#0C121C] text-[#94A3B8]"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        {t('epilogue.classifiedOutcome')}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3
                        className="text-lg font-bold text-[#CBD5E1] leading-snug whitespace-normal break-words"
                        style={{fontFamily: FONT_DISPLAY, fontWeight: 700}}>
                        ENDING {selectedEndingMeta.numberPadded} OF 12 —{' '}
                        {t('epilogue.classifiedOutcome')}
                      </h3>
                      {secretReq.label && (
                        <span
                          data-testid="archives-required-clearance-badge"
                          className={`px-2.5 py-1 rounded border text-[10.5px] font-bold tracking-wider whitespace-normal break-words ${reqBadgeColors}`}
                          style={{fontFamily: FONT_TELEMETRY}}>
                          REQUIRED CLEARANCE: {secretReq.label} DIFFICULTY
                        </span>
                      )}
                    </div>

                    <div className="bg-[#0C121C] border border-[#1E293B] rounded p-3 text-[12.5px] text-[#94A3B8] leading-snug">
                      <div
                        className="text-[10.5px] font-semibold tracking-wider text-[#64748B] mb-1"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        {t('epilogue.outcomeRecordLabel')}
                      </div>
                      <p className="whitespace-normal break-words">
                        {t('epilogue.sealedOutcomeHint')}
                      </p>
                    </div>

                    <div className="bg-[#0C121C] border border-[#22D3EE]/40 rounded p-3 text-[13px] text-[#F8FAFC] leading-snug">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span
                          className="text-[10.5px] font-semibold tracking-wider text-[#22D3EE]"
                          style={{fontFamily: FONT_TELEMETRY}}>
                          {t('epilogue.investigativeTrailLabel') ||
                            'INVESTIGATIVE TRAIL'}
                        </span>
                        {secretReq.tag && (
                          <span
                            className={`px-1.5 py-0.5 rounded border text-[9.5px] font-bold tracking-wider ${reqBadgeColors}`}
                            style={{fontFamily: FONT_TELEMETRY}}>
                            {secretReq.tag} • {secretReq.label}
                          </span>
                        )}
                      </div>
                      <p className="whitespace-normal break-words">
                        {selectedEndingMeta.lockedBreadcrumbHint}
                      </p>
                    </div>
                  </div>

                  <div
                    className="w-full min-h-[44px] px-4 py-2 rounded border border-[#1E293B] bg-[#0C121C] text-[#64748B] font-bold text-[12px] tracking-wider flex items-center justify-center gap-2 shrink-0"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    <HudMiniIcon kind="lock" size={14} />
                    <span>
                      {t('epilogue.lockedPrefix') || 'LOCKED'} •{' '}
                      {t('epilogue.classifiedOutcome')}
                    </span>
                  </div>
                </>
              );
            })()}
          </div>

          {/* RIGHT PANEL (30%): COMPACT ZERO-SCROLL 6x2 ENDINGS SELECTOR */}
          <div className="min-h-0 h-full overflow-y-auto lg:overflow-hidden dark-scroll pr-0.5 grid grid-cols-2 lg:grid-rows-6 gap-1.5 content-stretch">
            {ALL_ENDING_IDS.map((eId) => {
              const baseMeta = ENDING_REGISTRY[eId];
              const eMeta = {...baseMeta, ...getEndingText(eId)};
              const unlocked =
                unlockedEndingSet.has(eId) || masterySummary.qaOverrideActive;
              const isSel = selectedEndingId === eId;
              const toneCol = getEndingGrammarColor(baseMeta.tone);
              const recordedLabel = t('epilogue.recordedBadge') || 'RECORDED';
              const lockedPrefix = t('epilogue.lockedPrefix') || 'LOCKED';
              const secretTag = baseMeta.secretDifficultyTag;
              const tagBadgeCls =
                secretTag === 'NM'
                  ? 'border-[#EF4444]/60 bg-[#EF4444]/15 text-[#EF4444]'
                  : secretTag === 'HC'
                    ? 'border-[#F59E0B]/60 bg-[#F59E0B]/15 text-[#F59E0B]'
                    : 'border-[#22D3EE]/60 bg-[#22D3EE]/15 text-[#22D3EE]';

              return (
                <button
                  key={eId}
                  type="button"
                  data-testid={`ending-card-${eId}`}
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setSelectedEndingId(eId);
                  }}
                  style={
                    unlocked && !isSel
                      ? {borderLeftWidth: '3px', borderLeftColor: toneCol}
                      : undefined
                  }
                  className={`min-h-[78px] lg:min-h-0 rounded-md border p-2 text-left flex flex-col justify-between gap-1 transition-all focus:outline-none focus:ring-2 focus:ring-[#22D3EE] ${
                    isSel
                      ? 'border-[#22D3EE] bg-[#0C121C] ring-1 ring-[#22D3EE]/50 shadow-[0_0_14px_rgba(34,211,238,0.22)]'
                      : 'border-[#1E293B] bg-[#06090F] hover:border-[#334155]'
                  }`}>
                  <div className="flex items-center justify-between gap-1 w-full">
                    <span className="flex items-center gap-1 shrink-0">
                      <span
                        className={`text-[10.5px] font-bold tracking-wider ${
                          isSel
                            ? 'text-[#22D3EE]'
                            : unlocked
                              ? 'text-[#F8FAFC]'
                              : 'text-[#64748B]'
                        }`}
                        style={{fontFamily: FONT_TELEMETRY}}>
                        #{eMeta.numberPadded}
                      </span>
                      {secretTag && (
                        <span
                          data-testid={`ending-card-tag-${eId}`}
                          className={`px-1 py-0.2 rounded border text-[8.5px] font-bold leading-tight ${tagBadgeCls}`}
                          style={{fontFamily: FONT_TELEMETRY}}>
                          {secretTag}
                        </span>
                      )}
                    </span>

                    {unlocked ? (
                      <div className="flex items-center gap-1.5 min-w-0">
                        <div className="w-10 h-5 rounded-sm overflow-hidden border border-[#1E293B] bg-[#04070D] shrink-0">
                          <EndingThumbnailCanvas
                            visualCategory={baseMeta.visualCategory}
                            operativeId={operativeId}
                            outfitId="standard_issue"
                            assets={assets}
                            className="w-full h-full object-cover block"
                          />
                        </div>
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{backgroundColor: toneCol}}
                          title={recordedLabel}
                        />
                      </div>
                    ) : (
                      <span
                        className="inline-flex items-center gap-1 text-[9px] font-bold text-[#64748B] shrink-0"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        <HudMiniIcon kind="lock" size={11} />
                        <span>{lockedPrefix}</span>
                      </span>
                    )}
                  </div>

                  <div
                    className={`text-[11px] font-bold whitespace-normal break-words leading-tight ${
                      unlocked ? 'text-[#F8FAFC]' : 'text-[#64748B]'
                    }`}
                    style={{fontFamily: FONT_DISPLAY}}>
                    {unlocked
                      ? eMeta.shortTitle
                      : t('epilogue.classifiedOutcome')}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: MASTERY & SECTOR 00 GATE (6-LOCK SEAL + INTERACTIVE NG+ VAULT SHOWCASE) */}
      {activeTab === 'MASTERY' && (
        <MasteryVaultShowcasePanel
          active={activeTab === 'MASTERY'}
          masteryState={masteryState}
          masterySummary={masterySummary}
          endingsUnlockedDisplay={endingsUnlockedDisplay}
          operativeId={operativeId}
          outfitId={outfitId}
          assets={assets}
        />
      )}
    </TacticalModalShell>
  );
};
