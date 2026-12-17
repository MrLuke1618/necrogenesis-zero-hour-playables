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
  const totalAchItems = Math.max(1, visibleAchievements.length);
  const safeAchIdx = Math.min(achPage, totalAchItems - 1);
  const activeAchievement =
    visibleAchievements[safeAchIdx] ?? ACHIEVEMENT_DEFINITIONS[0];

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

  const ARCHIVES_TABS = [
    {
      id: 'ACHIEVEMENTS' as ArchivesTabId,
      label: `${t('menu.tabAchievements')} (${unlockedAchCount}/30)`,
      icon: <Award size={15} />,
    },
    {
      id: 'LEADERBOARD' as ArchivesTabId,
      label: t('menu.tabLeaderboard'),
      icon: <Trophy size={15} />,
    },
    {
      id: 'ENDINGS' as ArchivesTabId,
      label: `${t('menu.tabEndings')} (${endingsUnlockedDisplay}/12)`,
      icon: <Sparkles size={15} />,
    },
    {
      id: 'MASTERY' as ArchivesTabId,
      label: `${t('menu.tabMastery')} (${masterySummary.percent}%)`,
      icon: null,
    },
  ] as const;

  const activeTabIndex = Math.max(
    0,
    ARCHIVES_TABS.findIndex((tb) => tb.id === activeTab),
  );
  const activeTabMeta = ARCHIVES_TABS[activeTabIndex] ?? ARCHIVES_TABS[0];

  const headerTabList = (
    <div
      role="tablist"
      aria-label="Archives Categories"
      className="w-full flex items-center justify-between gap-2 bg-[#0C121C] border border-[#1E293B] rounded p-1">
      <button
        type="button"
        data-testid="archives-tab-prev"
        onClick={() => {
          gameAudio.playCrispClick();
          const prev =
            ARCHIVES_TABS[
              (activeTabIndex - 1 + ARCHIVES_TABS.length) % ARCHIVES_TABS.length
            ];
          setActiveTab(prev.id);
        }}
        style={{fontFamily: FONT_TELEMETRY}}
        className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#06090F] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold flex items-center justify-center shrink-0">
        <span>&lt; PREV</span>
      </button>

      <div
        className="flex-1 min-w-0 text-center text-[14px] font-bold tracking-wider text-[#22D3EE] flex items-center justify-center gap-1.5 uppercase"
        style={{fontFamily: FONT_TELEMETRY}}>
        {activeTabMeta.icon}
        <span>{activeTabMeta.label}</span>
      </div>

      <button
        type="button"
        data-testid="archives-tab-next"
        onClick={() => {
          gameAudio.playCrispClick();
          const next =
            ARCHIVES_TABS[(activeTabIndex + 1) % ARCHIVES_TABS.length];
          setActiveTab(next.id);
        }}
        style={{fontFamily: FONT_TELEMETRY}}
        className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#06090F] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold flex items-center justify-center shrink-0">
        <span>NEXT &gt;</span>
      </button>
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
      bodyClassName="p-3 flex flex-col"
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
            className="min-h-[48px] px-4 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#22D3EE]/60 text-[#22D3EE] font-bold text-[14px] tracking-wider flex items-center gap-1.5">
            <Sparkles size={15} />
            <span>{t('menu.launchSector00Btn')}</span>
          </button>
        ) : undefined
      }>
      {/* TAB 1: ACHIEVEMENTS (ONE-INFO-AT-A-TIME CAROUSEL, ZERO SCROLLBARS) */}
      {activeTab === 'ACHIEVEMENTS' && activeAchievement && (() => {
        const def = activeAchievement;
        const isUnlocked = Boolean(meta.unlockedAchievements[def.id]);
        const curProgress =
          achievementDirector.getProgressForAchievement(def);
        const pct = Math.min(
          100,
          Math.round((curProgress / Math.max(1, def.maxProgress)) * 100),
        );
        const catLoc = getAchievementCategoryText(def.category);
        const achLoc = getAchievementText(def.id);
        const cleanStr = (s: string) =>
          s.replace(/[—–-]/g, ' ').replace(/\s{2,}/g, ' ').trim();
        return (
          <div className="flex-1 min-h-0 h-full flex flex-col overflow-hidden gap-2.5 max-w-[492px] w-full mx-auto">
            {/* CATEGORY FILTER ROW */}
            <div className="shrink-0 flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setAchCat('ALL');
                  setAchPage(0);
                }}
                className={`min-h-[38px] px-2.5 py-1 rounded border text-[13px] font-bold tracking-wider transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE] ${
                  achCat === 'ALL'
                    ? 'bg-[#22D3EE]/20 text-[#F8FAFC] border-[#22D3EE]'
                    : 'bg-[#06090F] text-[#94A3B8] border-[#1E293B]'
                }`}>
                ALL ({unlockedAchCount}/30)
              </button>
              {ACHIEVEMENT_CATEGORIES.map((cat) => {
                const isSel = achCat === cat.id;
                const catLocBtn = getAchievementCategoryText(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setAchCat(cat.id);
                      setAchPage(0);
                    }}
                    className={`min-h-[38px] px-2.5 py-1 rounded border text-[13px] font-bold tracking-wider transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE] ${
                      isSel
                        ? 'bg-[#22D3EE]/20 text-[#F8FAFC] border-[#22D3EE]'
                        : 'bg-[#06090F] text-[#94A3B8] border-[#1E293B]'
                    }`}>
                    {catLocBtn.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* SINGLE FOCUSED ACHIEVEMENT CARD (IMAGE 2 LAYOUT) */}
            <div
              className="flex-1 min-h-0 rounded-lg border p-4 flex flex-col justify-between gap-3 bg-[#06090F] overflow-hidden"
              style={{
                borderColor: isUnlocked ? `${def.accentColor}B3` : '#1E293B',
              }}>
              <div className="shrink-0 space-y-1.5 border-b border-[#1E293B] pb-2.5">
                <div
                  className="text-[12px] font-bold tracking-[0.12em]"
                  style={{
                    fontFamily: FONT_TELEMETRY,
                    color: isUnlocked ? def.accentColor : '#22D3EE',
                  }}>
                  {cleanStr(
                    `${catLoc.shortLabel} • MEDAL ${String(safeAchIdx + 1).padStart(2, '0')} OF ${String(totalAchItems).padStart(2, '0')}`,
                  )}
                </div>
                <div
                  className="text-[20px] font-bold text-[#F8FAFC] leading-tight"
                  style={{fontFamily: FONT_DISPLAY}}>
                  {cleanStr(achLoc.title)}
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <span
                    className={`px-2.5 py-1 rounded border text-[12px] font-bold inline-flex items-center gap-1.5 ${
                      isUnlocked
                        ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#22D3EE]'
                        : 'bg-[#0C121C] border-[#F59E0B]/60 text-[#F59E0B]'
                    }`}
                    style={{fontFamily: FONT_TELEMETRY}}>
                    {isUnlocked ? (
                      <>
                        <Check size={13} />
                        <span>{t('achievements.unlockedBadge')}</span>
                      </>
                    ) : (
                      <>
                        <HudMiniIcon kind="lock" size={13} />
                        <span>LOCKED</span>
                      </>
                    )}
                  </span>
                  <span
                    className="px-2.5 py-1 rounded border border-[#1E293B] bg-[#0C121C] text-[12px] font-bold text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    TOTAL {unlockedAchCount}/30 ({achTotalPct}%)
                  </span>
                </div>
              </div>

              {/* FULL-WIDTH SPACIOUS EMBLEM STAGE */}
              <div
                className="w-full flex-1 min-h-[160px] rounded-md border border-[#1E293B] bg-[#04070D] flex items-center justify-center relative overflow-hidden"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 50% 50%, rgba(34,211,238,0.08), transparent 68%)',
                }}>
                <AchievementEmblem
                  achievementId={def.id}
                  unlocked={isUnlocked}
                  accentColor={def.accentColor}
                  size={104}
                />
              </div>

              {/* FULL-WIDTH DESCRIPTION BOX */}
              <div className="shrink-0 rounded-md border border-[#1E293B] bg-[#0C121C] px-3.5 py-2.5 space-y-1">
                <div
                  className="text-[12px] font-bold tracking-wider text-[#94A3B8]"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  COMMENDATION BRIEF
                </div>
                <p className="text-[14px] text-[#E2E8F0] leading-snug">
                  {cleanStr(achLoc.description)}
                </p>
              </div>

              {/* FULL-WIDTH PROGRESS BOX */}
              <div className="shrink-0 rounded-md border border-[#1E293B] bg-[#0C121C] px-3.5 py-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[13px] font-bold">
                  <span className="text-[#94A3B8]" style={{fontFamily: FONT_TELEMETRY}}>
                    {isUnlocked
                      ? t('achievements.completedLabel')
                      : t('achievements.progressLabel')}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_TELEMETRY,
                      color: isUnlocked ? def.accentColor : '#22D3EE',
                    }}>
                    {curProgress} / {def.maxProgress} ({pct}%)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded bg-[#06090F] overflow-hidden border border-[#1E293B]">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: isUnlocked ? def.accentColor : '#22D3EE',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* BOTTOM ACHIEVEMENTS CAROUSEL (< PREV | 01 / N | NEXT >) */}
            <div className="shrink-0 flex items-center justify-between gap-2 bg-[#06090F] border border-[#1E293B] rounded-lg px-2.5 py-1.5">
              <button
                type="button"
                data-testid="achievements-carousel-prev"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setAchPage((safeAchIdx - 1 + totalAchItems) % totalAchItems);
                }}
                style={{fontFamily: FONT_TELEMETRY}}
                className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold flex items-center justify-center shrink-0">
                <span>PREV</span>
              </button>
              <div
                className="flex-1 min-w-0 text-center text-[14px] font-bold tracking-wider text-[#22D3EE] uppercase"
                style={{fontFamily: FONT_TELEMETRY}}>
                {`MEDAL ${String(safeAchIdx + 1).padStart(2, '0')} OF ${String(totalAchItems).padStart(2, '0')}`}
              </div>
              <button
                type="button"
                data-testid="achievements-carousel-next"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setAchPage((safeAchIdx + 1) % totalAchItems);
                }}
                style={{fontFamily: FONT_TELEMETRY}}
                className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold flex items-center justify-center shrink-0">
                <span>NEXT</span>
              </button>
            </div>
          </div>
        );
      })()}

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

      {/* TAB 3: ENDINGS (SINGLE-CARD < PREV | 1 / 12 | NEXT > CAROUSEL, ZERO SCROLLBARS) */}
      {activeTab === 'ENDINGS' && (
        <div className="flex-1 min-h-0 h-full overflow-hidden flex flex-col gap-2.5 max-w-[492px] w-full mx-auto">
          {/* SINGLE ENDING DOSSIER CARD */}
          <div className="flex-1 min-h-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-3.5 flex flex-col justify-between gap-2 overflow-hidden">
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

                    {/* Title, Category & Outcome Transcript (NO SCROLLBARS) */}
                    <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-hidden">
                      <div className="space-y-1.5">
                        <h3
                          className="text-[18px] font-bold text-[#F8FAFC] leading-tight"
                          style={{fontFamily: FONT_DISPLAY, fontWeight: 700}}>
                          {selectedEndingMeta.badgeText.replace(/[—–-]/g, ' ')}
                        </h3>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className="px-2.5 py-0.5 rounded text-[12px] font-semibold border bg-[#0C121C]"
                            style={{
                              fontFamily: FONT_TELEMETRY,
                              color: selToneCol,
                              borderColor: `${selToneCol}66`,
                            }}>
                            {selectedEndingMeta.categoryLabel}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded border text-[12px] font-bold ${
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

                        <div className="bg-[#0C121C] border border-[#1E293B] rounded-md p-2.5 text-[14px] text-[#CBD5E1] leading-snug">
                          <div
                            className="text-[11px] font-semibold tracking-wider text-[#94A3B8] mb-0.5"
                            style={{fontFamily: FONT_TELEMETRY}}>
                            {t('epilogue.outcomeRecordLabel')}
                          </div>
                          <p className="whitespace-normal break-words">
                            {selectedEndingMeta.archiveSummary.replace(/[—–-]/g, ' ')}
                          </p>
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
                          className="w-full min-h-[48px] shrink-0 px-4 py-2 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 border border-[#22D3EE] text-[#06090F] font-bold text-[15px] tracking-[0.08em] flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.28)] focus:outline-none focus:ring-2 focus:ring-[#F8FAFC] transition-all">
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

                    <div className="space-y-1.5">
                      <h3
                        className="text-[18px] font-bold text-[#F8FAFC] leading-tight"
                        style={{fontFamily: FONT_DISPLAY, fontWeight: 700}}>
                        ENDING {selectedEndingMeta.numberPadded} OF 12 •{' '}
                        {t('epilogue.classifiedOutcome')}
                      </h3>
                      {secretReq.label && (
                        <span
                          data-testid="archives-required-clearance-badge"
                          className={`inline-block px-2.5 py-1 rounded border text-[12px] font-bold tracking-wider ${reqBadgeColors}`}
                          style={{fontFamily: FONT_TELEMETRY}}>
                          REQUIRED CLEARANCE: {secretReq.label} DIFFICULTY
                        </span>
                      )}
                    </div>

                    <div className="bg-[#0C121C] border border-[#1E293B] rounded-md p-3 text-[14px] text-[#CBD5E1] leading-snug">
                      <div
                        className="text-[12px] font-semibold tracking-wider text-[#94A3B8] mb-1"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        {t('epilogue.outcomeRecordLabel')}
                      </div>
                      <p className="whitespace-normal break-words">
                        {t('epilogue.sealedOutcomeHint').replace(/[—–-]/g, ' ')}
                      </p>
                    </div>

                    <div className="bg-[#0C121C] border border-[#F59E0B]/60 rounded-md p-3 text-[14px] text-[#F8FAFC] leading-snug">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span
                          className="text-[12px] font-semibold tracking-wider text-[#F59E0B]"
                          style={{fontFamily: FONT_TELEMETRY}}>
                          {t('epilogue.investigativeTrailLabel') ||
                            'INVESTIGATIVE TRAIL'}
                        </span>
                        {secretReq.tag && (
                          <span
                            className={`px-2 py-0.5 rounded border text-[11px] font-bold tracking-wider ${reqBadgeColors}`}
                            style={{fontFamily: FONT_TELEMETRY}}>
                            {secretReq.tag} • {secretReq.label}
                          </span>
                        )}
                      </div>
                      <p className="whitespace-normal break-words">
                        {selectedEndingMeta.lockedBreadcrumbHint.replace(/[—–-]/g, ' ')}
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

          {/* BOTTOM SINGLE-CARD ENDINGS CAROUSEL (< PREV | 1 / 12 | NEXT >) */}
          {(() => {
            const curEndIdx = Math.max(
              0,
              ALL_ENDING_IDS.indexOf(selectedEndingId),
            );
            return (
              <div className="shrink-0 flex items-center justify-between gap-2 bg-[#06090F] border border-[#1E293B] rounded-lg px-2.5 py-1.5">
                <button
                  type="button"
                  data-testid="endings-carousel-prev"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    const prevId =
                      ALL_ENDING_IDS[
                        (curEndIdx - 1 + ALL_ENDING_IDS.length) %
                          ALL_ENDING_IDS.length
                      ];
                    setSelectedEndingId(prevId);
                  }}
                  style={{fontFamily: FONT_TELEMETRY}}
                  className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold flex items-center justify-center shrink-0">
                  <span>&lt; PREV</span>
                </button>
                <div
                  className="flex-1 min-w-0 text-center text-[14px] font-bold tracking-wider text-[#22D3EE] uppercase"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  {`ENDING ${String(curEndIdx + 1).padStart(2, '0')} OF ${String(ALL_ENDING_IDS.length).padStart(2, '0')}`}
                </div>
                <button
                  type="button"
                  data-testid="endings-carousel-next"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    const nextId =
                      ALL_ENDING_IDS[(curEndIdx + 1) % ALL_ENDING_IDS.length];
                    setSelectedEndingId(nextId);
                  }}
                  style={{fontFamily: FONT_TELEMETRY}}
                  className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold flex items-center justify-center shrink-0">
                  <span>NEXT &gt;</span>
                </button>
              </div>
            );
          })()}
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
