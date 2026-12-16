import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Trophy,
} from 'lucide-react';
import React, {useMemo, useState} from 'react';
import {TacticalModalShell} from '../components/TacticalModalShell';
import {DESIGN_TOKENS} from '../theme';
import {gameAudio} from '../utils/helper';
import {AchievementEmblem} from './AchievementEmblems';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_DEFINITIONS,
  AchievementCategoryId,
  NecrogenesisMetaState,
  achievementDirector,
} from './achievementDirector';
import {LeaderboardSplitPanel} from './LeaderboardAndMasteryPreviews';
import {useLocalization} from './localizationDirector';
import {HudMiniIcon} from './ProceduralIcons';

const FONT_DISPLAY = DESIGN_TOKENS.fonts.display;
const FONT_TELEMETRY = DESIGN_TOKENS.fonts.telemetry;
const C = DESIGN_TOKENS.colors;

// =============================================================================
// 1. 30-ACHIEVEMENT MATRIX MODAL (ALL 30 + STORY / TRUST / COMBAT / CRAFTING)
// =============================================================================
interface AchievementsModalProps {
  meta: NecrogenesisMetaState;
  onClose: () => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  meta,
  onClose,
}) => {
  const {t, getAchievementText, getAchievementCategoryText} = useLocalization();
  const [activeCat, setActiveCat] = useState<'ALL' | AchievementCategoryId>(
    'ALL',
  );
  const [page, setPage] = useState(0);

  const unlockedCount = useMemo(
    () =>
      ACHIEVEMENT_DEFINITIONS.filter((d) =>
        Boolean(meta.unlockedAchievements[d.id]),
      ).length,
    [meta.unlockedAchievements],
  );
  const totalPct = Math.round(
    (unlockedCount / ACHIEVEMENT_DEFINITIONS.length) * 100,
  );

  const visibleList = useMemo(() => {
    if (activeCat === 'ALL') return ACHIEVEMENT_DEFINITIONS;
    return ACHIEVEMENT_DEFINITIONS.filter((d) => d.category === activeCat);
  }, [activeCat]);

  const PER_PAGE = 6;
  const totalPages = Math.max(1, Math.ceil(visibleList.length / PER_PAGE));
  const safePage = Math.min(page, totalPages - 1);
  const pagedList = useMemo(
    () => visibleList.slice(safePage * PER_PAGE, (safePage + 1) * PER_PAGE),
    [visibleList, safePage],
  );

  return (
    <TacticalModalShell
      ariaLabel="30-Achievement Matrix"
      title={t('achievements.modalTitle')}
      subtitle={`${unlockedCount} / 30 ${t('achievements.unlockedCountLabel')} (${totalPct}%)`}
      icon={<Award size={20} />}
      zIndex={80}
      onClose={onClose}
      closeLabel={t('achievements.closeBtn')}
      footerLeft={
        <span className="whitespace-normal break-words leading-snug">
          ACHIEVEMENTS:{' '}
          <strong className="text-[#22D3EE]">{unlockedCount}/30</strong> (
          {totalPct}%)
        </span>
      }>
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden gap-2.5">
        <div className="shrink-0 bg-[#06090F] border border-[#1E293B] rounded px-3.5 py-2.5 flex items-center gap-3">
          <div className="flex-1 h-2 bg-[#0C121C] rounded overflow-hidden">
            <div
              className="h-full transition-all duration-300 bg-[#22D3EE]"
              style={{width: `${totalPct}%`}}
            />
          </div>
          <span
            className="text-[13px] font-semibold text-[#22D3EE] shrink-0"
            style={{fontFamily: FONT_TELEMETRY}}>
            {unlockedCount}/30 ({totalPct}%)
          </span>
        </div>

        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto touch-auto whitespace-nowrap">
            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                setActiveCat('ALL');
                setPage(0);
              }}
              className={`min-h-[36px] px-3 py-1 rounded border text-[12.5px] font-semibold tracking-wider shrink-0 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE] ${
                activeCat === 'ALL'
                  ? 'bg-[#22D3EE]/15 text-[#F8FAFC] border-[#22D3EE]'
                  : 'bg-[#06090F] text-[#94A3B8] border-[#1E293B] hover:text-[#F8FAFC]'
              }`}>
              {t('achievements.allTab')} ({unlockedCount}/30)
            </button>

            {ACHIEVEMENT_CATEGORIES.map((cat) => {
              const catDefs = ACHIEVEMENT_DEFINITIONS.filter(
                (d) => d.category === cat.id,
              );
              const catUnlocked = catDefs.filter((d) =>
                Boolean(meta.unlockedAchievements[d.id]),
              ).length;
              const isSel = activeCat === cat.id;
              const catLoc = getAchievementCategoryText(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setActiveCat(cat.id);
                    setPage(0);
                  }}
                  className={`min-h-[36px] px-3 py-1 rounded border text-[12.5px] font-semibold tracking-wider shrink-0 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE] ${
                    isSel
                      ? 'bg-[#22D3EE]/15 text-[#F8FAFC] border-[#22D3EE]'
                      : 'bg-[#06090F] text-[#94A3B8] border-[#1E293B] hover:text-[#F8FAFC]'
                  }`}>
                  {catLoc.shortLabel} [{catUnlocked}/{catDefs.length}]
                </button>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div
              className="flex items-center gap-1.5 shrink-0"
              style={{fontFamily: FONT_TELEMETRY}}>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setPage((safePage - 1 + totalPages) % totalPages);
                }}
                className="min-w-[36px] min-h-[36px] px-2 rounded bg-[#06090F] border border-[#1E293B] hover:border-[#22D3EE] text-[#F8FAFC] flex items-center justify-center">
                <ChevronLeft size={15} />
              </button>
              <span className="px-2 text-[12px] font-bold text-[#22D3EE]">
                PAGE {safePage + 1} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setPage((safePage + 1) % totalPages);
                }}
                className="min-w-[36px] min-h-[36px] px-2 rounded bg-[#06090F] border border-[#1E293B] hover:border-[#22D3EE] text-[#F8FAFC] flex items-center justify-center">
                <ChevronRight size={15} />
              </button>
            </div>
          )}
        </div>

        <div className="flex-1 min-h-0 h-full overflow-y-auto pr-2 dark-scroll touch-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 content-stretch">
          {pagedList.map((def) => {
            const isUnlocked = Boolean(meta.unlockedAchievements[def.id]);
            const curProgress =
              achievementDirector.getProgressForAchievement(def);
            const pct = Math.min(
              100,
              Math.round((curProgress / Math.max(1, def.maxProgress)) * 100),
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
                  isUnlocked ? {borderColor: `${def.accentColor}B3`} : undefined
                }>
                <div className="flex items-start gap-3">
                  <AchievementEmblem
                    achievementId={def.id}
                    unlocked={isUnlocked}
                    accentColor={def.accentColor}
                    size={44}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5 mb-1">
                      <span
                        className="text-[11px] font-semibold tracking-wider px-1.5 py-0.5 rounded border border-[#1E293B] bg-[#0C121C] whitespace-normal break-words leading-snug"
                        style={{
                          fontFamily: FONT_TELEMETRY,
                          color: isUnlocked ? def.accentColor : '#94A3B8',
                        }}>
                        {catLoc.label}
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
                      {curProgress} / {def.maxProgress}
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
    </TacticalModalShell>
  );
};

// =============================================================================
// 2. PERSISTENT TOP-10 STORY CAMPAIGN LEADERBOARD MODAL
// =============================================================================
interface LeaderboardModalProps {
  meta: NecrogenesisMetaState;
  assets?: Record<string, HTMLImageElement | null>;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  meta,
  assets,
  onClose,
}) => {
  const {t} = useLocalization();

  return (
    <TacticalModalShell
      ariaLabel="Story Campaign Mission Evaluation Leaderboards"
      title={t('leaderboard.modalTitle')}
      icon={<Trophy size={20} />}
      zIndex={80}
      onClose={onClose}
      closeLabel={t('leaderboard.closeBtn')}
      footerLeft={
        <span className="whitespace-normal break-words leading-snug">
          {t('leaderboard.tabCampaign')}
        </span>
      }>
      <LeaderboardSplitPanel
        active={true}
        meta={meta}
        lbMode="CAMPAIGN"
        showModeToggle={false}
        assets={assets}
      />
    </TacticalModalShell>
  );
};
