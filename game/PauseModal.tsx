import {
  Award,
  FolderArchive,
  Globe,
  Pause,
  Play,
  RotateCw,
  Settings,
  Shield,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import React, {useState} from 'react';
import {TacticalModalShell} from '../components/TacticalModalShell';
import {
  computeZeroHourClockFromRemaining,
  getZeroHourWindowSeconds,
} from '../constants';
import {DESIGN_TOKENS} from '../theme';
import {useIsMobile} from '../hooks/useInputMode';
import {gameAudio} from '../utils/helper';
import {AudioMixerSettings} from './achievementDirector';
import {ArchivesTabId} from './ArchivesAndRecordsModal';
import {normalizeDifficulty} from './difficulty';
import {useLocalization} from './localizationDirector';
import {FACILITY_ROOMS} from './rooms';
import {
  DifficultyId,
  OperativeId,
  PartnerState,
  RoomId,
  SavedRunSnapshot,
} from './types';

interface PauseModalProps {
  isOpen: boolean;
  onResume: () => void;
  operativeId: OperativeId;
  difficulty: DifficultyId;
  runSeed: number;
  currentRoomId: RoomId;
  remainingSeconds: number;
  partnerState: PartnerState;
  collectedLoreCount: number;
  totalLoreCount: number;
  visitedRoomsCount: number;
  totalRoomsCount: number;
  unlockedAchievementsCount: number;
  isExtractionMode: boolean;
  audioSettings: AudioMixerSettings;
  onUpdateAudioSettings: (patch: Partial<AudioMixerSettings>) => void;
  onOpenRig: () => void;
  onOpenMap: () => void;
  onOpenJournal: () => void;
  onOpenArchives?: (tab?: ArchivesTabId) => void;
  onOpenAchievements: () => void;
  onOpenLeaderboard: () => void;
  onOpenSettings: () => void;
  onOpenLanguage: () => void;
  savedSnapshot: SavedRunSnapshot | null;
  onLoadLastSave: () => void;
  onTryLevelAgain: () => void;
  onReturnToMenu: () => void;
}

const FONT_DISPLAY = DESIGN_TOKENS.fonts.display;
const FONT_TELEMETRY = DESIGN_TOKENS.fonts.telemetry;
const C = DESIGN_TOKENS.colors;

export const PauseModal: React.FC<PauseModalProps> = ({
  isOpen,
  onResume,
  operativeId,
  difficulty,
  runSeed: _runSeed,
  currentRoomId,
  remainingSeconds,
  partnerState,
  collectedLoreCount,
  totalLoreCount,
  visitedRoomsCount,
  totalRoomsCount,
  unlockedAchievementsCount,
  isExtractionMode,
  audioSettings,
  onUpdateAudioSettings,
  onOpenRig,
  onOpenMap,
  onOpenJournal,
  onOpenArchives,
  onOpenAchievements,
  onOpenLeaderboard,
  onOpenSettings,
  onOpenLanguage,
  savedSnapshot,
  onLoadLastSave,
  onTryLevelAgain,
  onReturnToMenu,
}) => {
  const isMobile = useIsMobile();
  const {
    locale,
    t,
    getDifficultyText,
    getOperativeText,
    getRoomName,
    getPartnerStateLabel,
  } = useLocalization();

  const [pausePageIdx, setPausePageIdx] = useState<number>(0);

  if (!isOpen) return null;

  const PAUSE_PAGE_LABELS = [
    'MISSION COMMANDS',
    'LIVE TELEMETRY',
    'AUDIO AND RECORDS',
  ] as const;

  const zeroHour = computeZeroHourClockFromRemaining(
    remainingSeconds,
    difficulty,
    operativeId,
  );
  const diffColor =
    difficulty === 'nightmare'
      ? C.crimson
      : difficulty === 'hardcore'
        ? C.amber
        : C.cyan;
  const opText = getOperativeText(operativeId);
  const diffText = getDifficultyText(difficulty);
  const activeRoom = FACILITY_ROOMS[currentRoomId];

  const isMusicMuted = audioSettings.bgmMuted;
  const isSfxMuted = audioSettings.sfxMuted;
  const isVoiceEnabled = !audioSettings.voiceMuted;

  const savedOpShort = savedSnapshot
    ? getOperativeText(savedSnapshot.operativeId ?? 'vance').shortName
    : '';
  const savedClock = savedSnapshot
    ? computeZeroHourClockFromRemaining(
        typeof savedSnapshot.remainingSeconds === 'number'
          ? savedSnapshot.remainingSeconds
          : getZeroHourWindowSeconds(
              normalizeDifficulty(savedSnapshot.difficulty),
              savedSnapshot.operativeId ?? 'vance',
            ) - (savedSnapshot.elapsedSeconds || 0),
        normalizeDifficulty(savedSnapshot.difficulty),
        savedSnapshot.operativeId ?? 'vance',
      ).clockText
    : '';

  return (
    <TacticalModalShell
      ariaLabel={t('menu.pauseHeader')}
      title={t('menu.pauseHeader')}
      icon={<Pause size={20} />}
      zIndex={60}
      onClose={onResume}
      closeLabel={t('menu.pausedAction')}
      bodyClassName="p-3 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 h-full overflow-hidden flex flex-col gap-2.5 max-w-[492px] w-full mx-auto">
        {/* SINGLE FOCUSED PAUSE CARD (ZERO SCROLLBARS) */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {pausePageIdx === 0 && (
            <div className="flex-1 min-h-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-3.5 flex flex-col justify-between gap-2.5 overflow-hidden">
              <div className="shrink-0 space-y-1 border-b border-[#1E293B] pb-2">
                <div
                  className="text-[12px] font-bold tracking-[0.12em] text-[#22D3EE]"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  OPERATIVE PAUSED • {zeroHour.clockText}
                </div>
                <div
                  className="text-[20px] font-bold text-[#F8FAFC] leading-tight"
                  style={{fontFamily: FONT_DISPLAY}}>
                  MISSION COMMANDS
                </div>
              </div>

              <div className="flex-1 min-h-0 flex flex-col justify-evenly gap-2">
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onResume();
                  }}
                  style={{fontFamily: FONT_DISPLAY}}
                  className="w-full min-h-[54px] px-4 py-2 rounded-md bg-[#22D3EE] hover:bg-[#22D3EE]/90 border border-[#22D3EE] text-[#06090F] font-black text-[16px] tracking-wider flex items-center justify-center gap-2">
                  <Play size={17} className="fill-current" />
                  <span>{t('menu.resumeMission')}</span>
                </button>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      onOpenRig();
                    }}
                    className="min-h-[52px] px-2 py-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-bold text-[14px] text-[#F8FAFC]">
                    {t('menu.rigTabShort')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      onOpenMap();
                    }}
                    className="min-h-[52px] px-2 py-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-bold text-[14px] text-[#F8FAFC]">
                    {t('menu.mapTabShort')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      onOpenJournal();
                    }}
                    className="min-h-[52px] px-2 py-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-bold text-[14px] text-[#F8FAFC]">
                    {t('menu.loreTabShort')}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onOpenSettings();
                  }}
                  className="w-full min-h-[50px] py-2 px-4 rounded-md bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#F8FAFC] font-bold text-[14px] tracking-wider flex items-center justify-center gap-2">
                  <Settings size={16} className="text-[#22D3EE]" />
                  <span>{t('menu.settingsControlsBtn')}</span>
                </button>

                <button
                  type="button"
                  onClick={onTryLevelAgain}
                  style={{borderLeft: '3px solid #F59E0B'}}
                  className="w-full min-h-[50px] py-2 px-4 rounded-md bg-[#0C121C] hover:border-[#F59E0B] border border-[#1E293B] text-[#F59E0B] font-bold text-[14px] tracking-wider flex items-center justify-center gap-2">
                  <RotateCw size={16} />
                  <span>
                    {isExtractionMode
                      ? t('menu.restartArenaBtn')
                      : t('menu.tryLevelAgainBtn')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onReturnToMenu}
                  className="w-full min-h-[50px] py-2 px-4 rounded-md bg-[#0C121C] hover:bg-[#EF4444]/15 border border-[#EF4444] text-[#EF4444] font-bold text-[14px] tracking-wider">
                  {t('menu.operativeSelectBtn')}
                </button>
              </div>
            </div>
          )}

          {pausePageIdx === 1 && (
            <div className="flex-1 min-h-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-3.5 flex flex-col justify-between gap-2.5 overflow-hidden">
              <div className="shrink-0 space-y-1 border-b border-[#1E293B] pb-2">
                <div
                  className="text-[12px] font-bold tracking-[0.12em] text-[#22D3EE]"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  THE CRADLE • ACTIVE RUN STATUS
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[20px] font-bold text-[#F8FAFC]"
                    style={{fontFamily: FONT_DISPLAY}}>
                    LIVE TELEMETRY
                  </span>
                  <span
                    className="px-2.5 py-0.5 rounded bg-[#0C121C] border border-[#1E293B] text-[12px] font-bold"
                    style={{fontFamily: FONT_TELEMETRY, color: diffColor}}>
                    {diffText.shortBadge}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 shrink-0">
                <div className="bg-[#0C121C] border border-[#1E293B] rounded-md p-3">
                  <div
                    className="text-[12px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    CHRONOMETER
                  </div>
                  <div
                    className="text-[18px] font-bold text-[#F8FAFC] mt-0.5"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    {zeroHour.clockText}
                  </div>
                </div>
                <div className="bg-[#0C121C] border border-[#1E293B] rounded-md p-3">
                  <div
                    className="text-[12px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    OPERATIVE
                  </div>
                  <div
                    className="text-[15px] font-bold text-[#F8FAFC] mt-1 leading-tight"
                    style={{fontFamily: FONT_DISPLAY}}>
                    {opText.name}
                  </div>
                </div>
              </div>

              <div className="bg-[#0C121C] border border-[#1E293B] rounded-md p-3 space-y-2 text-[14px] shrink-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#94A3B8]">SECTOR</span>
                  <span
                    className="font-bold text-[#F8FAFC] text-right"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    {activeRoom?.code ?? 'SEC'} · {getRoomName(currentRoomId)}
                  </span>
                </div>
                {!isExtractionMode && (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#94A3B8]">SECTORS SWEPT</span>
                      <span
                        className="font-bold text-[#22D3EE]"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        {visitedRoomsCount} / {totalRoomsCount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#94A3B8]">EVIDENCE</span>
                      <span
                        className="font-bold text-[#F8FAFC]"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        {collectedLoreCount} / {totalLoreCount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#94A3B8]">PARTNER</span>
                      <span
                        className="font-bold text-[#F59E0B]"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        {getPartnerStateLabel(partnerState)}
                      </span>
                    </div>
                  </>
                )}
              </div>

              <div className="bg-[#0C121C] border border-[#1E293B] rounded-md p-3 flex flex-col justify-between gap-2">
                <div
                  className="text-[12px] font-bold tracking-wider text-[#94A3B8]"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  CRT SAVE RECOVERY
                </div>
                <p className="text-[14px] text-[#CBD5E1] leading-snug">
                  {savedSnapshot && !isExtractionMode
                    ? `Latest save: ${savedOpShort} at ${savedClock} (${FACILITY_ROOMS[savedSnapshot.currentRoom]?.code ?? '1F'}).`
                    : 'No manual CRT save recorded yet. Visit any Safe Room CRT Terminal.'}
                </p>
                {savedSnapshot && !isExtractionMode && (
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playConfirmSelect();
                      onLoadLastSave();
                    }}
                    className="w-full min-h-[48px] px-4 py-2 rounded-md bg-[#06090F] hover:border-[#22D3EE] border border-[#22D3EE]/70 text-[#22D3EE] font-bold text-[14px] tracking-wider flex items-center justify-center gap-2">
                    <Shield size={16} />
                    <span>{t('menu.loadLastSaveBtn')}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {pausePageIdx === 2 && (
            <div className="flex-1 min-h-0 bg-[#06090F] border border-[#1E293B] rounded-lg p-3.5 flex flex-col justify-between gap-2.5 overflow-hidden">
              <div className="shrink-0 space-y-1 border-b border-[#1E293B] pb-2">
                <div
                  className="text-[12px] font-bold tracking-[0.12em] text-[#22D3EE]"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  QUICK MIXER AND ARCHIVES
                </div>
                <div
                  className="text-[20px] font-bold text-[#F8FAFC] leading-tight"
                  style={{fontFamily: FONT_DISPLAY}}>
                  AUDIO AND RECORDS
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateAudioSettings({bgmMuted: !audioSettings.bgmMuted});
                    gameAudio.playCrispClick();
                  }}
                  className="min-h-[52px] py-2 px-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-bold text-[13px] text-[#F8FAFC] flex items-center justify-center gap-1">
                  {isMusicMuted ? (
                    <VolumeX size={15} className="text-[#EF4444]" />
                  ) : (
                    <Volume2 size={15} className="text-[#22D3EE]" />
                  )}
                  <span>BGM {isMusicMuted ? 'OFF' : 'ON'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateAudioSettings({sfxMuted: !audioSettings.sfxMuted});
                    gameAudio.playCrispClick();
                  }}
                  className="min-h-[52px] py-2 px-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-bold text-[13px] text-[#F8FAFC] flex items-center justify-center gap-1">
                  {isSfxMuted ? (
                    <VolumeX size={15} className="text-[#EF4444]" />
                  ) : (
                    <Volume2 size={15} className="text-[#22D3EE]" />
                  )}
                  <span>SFX {isSfxMuted ? 'OFF' : 'ON'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateAudioSettings({
                      voiceMuted: !audioSettings.voiceMuted,
                    });
                    gameAudio.playCrispClick();
                  }}
                  className="min-h-[52px] py-2 px-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-bold text-[13px] text-[#F8FAFC] flex items-center justify-center gap-1">
                  <span>VOX {isVoiceEnabled ? 'ON' : 'OFF'}</span>
                </button>
              </div>

              <div className="flex-1 min-h-0 flex flex-col justify-evenly gap-2">
                <button
                  type="button"
                  data-testid="pause-language-pill"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onOpenLanguage();
                  }}
                  className="w-full min-h-[50px] py-2 px-4 rounded-md bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#F8FAFC] font-bold text-[14px] flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <Globe size={16} className="text-[#22D3EE]" />
                    <span>{t('menu.terminalLanguageBtn')}</span>
                  </span>
                  <span
                    className="text-[#22D3EE]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    [{locale}]
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onOpenAchievements();
                  }}
                  className="w-full min-h-[50px] px-4 py-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-bold text-[14px] text-[#F8FAFC] flex items-center justify-center gap-2">
                  <Award size={16} className="text-[#22D3EE]" />
                  <span>ACHIEVEMENTS ({unlockedAchievementsCount}/30)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onOpenLeaderboard();
                  }}
                  className="w-full min-h-[50px] px-4 py-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-bold text-[14px] text-[#F8FAFC] flex items-center justify-center gap-2">
                  <Trophy size={16} className="text-[#F59E0B]" />
                  <span>{t('menu.leaderboardBtn')}</span>
                </button>

                {onOpenArchives && (
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      onOpenArchives('ENDINGS');
                    }}
                    className="w-full min-h-[50px] px-4 py-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-bold text-[14px] text-[#F8FAFC] flex items-center justify-center gap-2">
                    <FolderArchive size={16} className="text-[#22D3EE]" />
                    <span>{t('menu.tabEndings')}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* BOTTOM PAUSE SUB-CAROUSEL (< PREV | 1 / 3 | NEXT >) */}
        <div className="shrink-0 flex items-center justify-between gap-2 bg-[#06090F] border border-[#1E293B] rounded-lg px-2.5 py-1.5">
          <button
            type="button"
            data-testid="pause-carousel-prev"
            onClick={() => {
              gameAudio.playCrispClick();
              setPausePageIdx((prev) => (prev - 1 + 3) % 3);
            }}
            style={{fontFamily: FONT_TELEMETRY}}
            className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold shrink-0">
            PREV
          </button>
          <div
            className="flex-1 min-w-0 text-center text-[14px] font-bold tracking-wider text-[#22D3EE] uppercase"
            style={{fontFamily: FONT_TELEMETRY}}>
            {`${pausePageIdx + 1} / 3 ${PAUSE_PAGE_LABELS[pausePageIdx]}`}
          </div>
          <button
            type="button"
            data-testid="pause-carousel-next"
            onClick={() => {
              gameAudio.playCrispClick();
              setPausePageIdx((prev) => (prev + 1) % 3);
            }}
            style={{fontFamily: FONT_TELEMETRY}}
            className="min-h-[48px] min-w-[48px] px-3 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#22D3EE] text-[#F8FAFC] text-[14px] font-bold shrink-0">
            NEXT
          </button>
        </div>
      </div>
    </TacticalModalShell>
  );
};
