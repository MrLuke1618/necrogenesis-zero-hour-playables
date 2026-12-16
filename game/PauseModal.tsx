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
import React from 'react';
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

  if (!isOpen) return null;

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
      subtitle={`${opText.name} · ${diffText.dossierWindowLabel}`}
      icon={<Pause size={20} />}
      zIndex={60}
      onClose={onResume}
      closeLabel={t('menu.pausedAction')}
      headerRight={
        <div
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded bg-[#0C121C] border border-[#1E293B] text-[12px] font-bold"
          style={{fontFamily: FONT_TELEMETRY}}>
          <span style={{color: diffColor}}>{zeroHour.clockText}</span>
          <span className="text-[#64748B]">•</span>
          <span className="text-[#94A3B8]">{zeroHour.remainingText}</span>
        </div>
      }
      footerLeft={
        <span className="whitespace-normal break-words leading-snug">
          {t('menu.creditFooter')}
        </span>
      }
      footerRight={
        <button
          type="button"
          autoFocus
          onClick={() => {
            gameAudio.playCrispClick();
            onResume();
          }}
          style={{fontFamily: FONT_DISPLAY}}
          className={`${
            isMobile ? 'min-h-[48px] min-w-[48px]' : 'min-h-[40px]'
          } px-5 py-1.5 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 border border-[#22D3EE] text-[#06090F] font-bold text-[14px] tracking-wider flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#F8FAFC]`}>
          <Play size={16} />
          <span>{t('menu.resumeMission')}</span>
        </button>
      }>
      <div className="h-full overflow-y-auto pr-2 dark-scroll touch-auto">
        <div className="min-h-full grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* LEFT BENTO COLUMN: LIVE MISSION TELEMETRY & CRT SAVE RECOVERY */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            <div className="bg-[#06090F] border border-[#1E293B] rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-[#1E293B] pb-2">
                <span
                  className="text-[12px] font-bold tracking-[0.14em] text-[#22D3EE]"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  THE CRADLE — LIVE TELEMETRY
                </span>
                <span
                  className="px-2 py-0.5 rounded bg-[#0C121C] border border-[#1E293B] text-[11px] font-bold"
                  style={{fontFamily: FONT_TELEMETRY, color: diffColor}}>
                  {diffText.shortBadge}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-[#0C121C] border border-[#1E293B] rounded p-2.5">
                  <div
                    className="text-[11px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    CHRONOMETER
                  </div>
                  <div
                    className="text-lg font-bold text-[#F8FAFC] mt-0.5"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    {zeroHour.clockText}
                  </div>
                </div>
                <div className="bg-[#0C121C] border border-[#1E293B] rounded p-2.5">
                  <div
                    className="text-[11px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    OPERATIVE
                  </div>
                  <div
                    className="text-[14px] font-bold text-[#F8FAFC] mt-1 whitespace-normal break-words leading-tight"
                    style={{fontFamily: FONT_DISPLAY}}>
                    {opText.name}
                  </div>
                </div>
              </div>

              <div className="bg-[#0C121C] border border-[#1E293B] rounded p-3 space-y-2 text-[13px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#94A3B8] shrink-0">ACTIVE SECTOR</span>
                  <span
                    className="font-bold text-[#F8FAFC] text-right whitespace-normal break-words leading-snug"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    {activeRoom?.code ?? (isExtractionMode ? 'ARC' : 'SEC')} ·{' '}
                    {getRoomName(currentRoomId)}
                  </span>
                </div>
                {isExtractionMode ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#94A3B8]">MODE</span>
                      <span
                        className="font-bold text-[#F59E0B]"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        PROTOCOL: EXTRACTION
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#94A3B8]">CHECKPOINTS</span>
                      <span
                        className="font-bold text-[#22D3EE]"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        WAVE SUPPLY DROPS
                      </span>
                    </div>
                  </>
                ) : (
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
                      <span className="text-[#94A3B8]">EVIDENCE LOGGED</span>
                      <span
                        className="font-bold text-[#F8FAFC]"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        {collectedLoreCount} / {totalLoreCount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#94A3B8]">
                        {
                          getOperativeText(
                            operativeId === 'vance' ? 'elena' : 'vance',
                          ).shortName
                        }
                      </span>
                      <span
                        className="font-bold text-[#F59E0B]"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        {getPartnerStateLabel(partnerState)}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* CRT SAVE RECOVERY BENTO CARD */}
            <div className="bg-[#06090F] border border-[#1E293B] rounded-lg p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <div
                  className="text-[12px] font-bold tracking-[0.14em] text-[#94A3B8] mb-1.5"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  CRT SAVE STATUS
                </div>
                {savedSnapshot && !isExtractionMode ? (
                  <p className="text-[13px] text-[#CBD5E1] leading-relaxed">
                    Latest profile save recorded for{' '}
                    <strong className="text-[#22D3EE]">{savedOpShort}</strong>{' '}
                    at{' '}
                    <strong
                      className="text-[#F8FAFC]"
                      style={{fontFamily: FONT_TELEMETRY}}>
                      {savedClock}
                    </strong>{' '}
                    ({FACILITY_ROOMS[savedSnapshot.currentRoom]?.code ?? '1F'}).
                  </p>
                ) : (
                  <p className="text-[13px] text-[#94A3B8] leading-relaxed">
                    {isExtractionMode
                      ? 'Protocol: Extraction uses live wave checkpoints.'
                      : 'No manual CRT save recorded on this profile yet. Visit any Safe Room CRT Terminal.'}
                  </p>
                )}
              </div>

              {savedSnapshot && !isExtractionMode && (
                <button
                  type="button"
                  data-guide={`Load your last saved checkpoint (${savedOpShort} · ${savedClock}) and continue from there.`}
                  onClick={() => {
                    gameAudio.playConfirmSelect();
                    onLoadLastSave();
                  }}
                  className="w-full min-h-[48px] px-4 py-2 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#22D3EE] font-semibold text-[13px] tracking-wider flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                  <Shield size={16} />
                  <span>
                    {t('menu.loadLastSaveBtn')} ({savedOpShort} · {savedClock})
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* RIGHT BENTO COLUMN: COMMANDS, RIG SHORTCUTS, AUDIO & SYSTEM */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            {/* BENTO 1: TACTICAL RIG & RECORDS */}
            <div className="bg-[#06090F] border border-[#1E293B] rounded-lg p-4 space-y-2.5">
              <div
                className="text-[12px] font-bold tracking-[0.14em] text-[#94A3B8]"
                style={{fontFamily: FONT_TELEMETRY}}>
                TACTICAL RIG &amp; ARCHIVES
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  data-guide="Open your Tactical Rig to equip weapons, armor, and keycards."
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onOpenRig();
                  }}
                  className="min-h-[48px] px-3 py-2 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-semibold text-[13px] text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                  {t('menu.rigTabShort')}
                </button>
                <button
                  type="button"
                  data-guide="Open the Facility Map to inspect visited rooms, locked doors, and sector exits."
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onOpenMap();
                  }}
                  className="min-h-[48px] px-3 py-2 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-semibold text-[13px] text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                  {t('menu.mapTabShort')}
                </button>
                <button
                  type="button"
                  data-guide={`Open your Field Journal to read collected lore logs (${collectedLoreCount}/${totalLoreCount}).`}
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onOpenJournal();
                  }}
                  className="min-h-[48px] px-3 py-2 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-semibold text-[13px] text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                  {t('menu.loreTabShort')} ({collectedLoreCount}/
                  {totalLoreCount})
                </button>
              </div>

              <div
                className={`grid grid-cols-1 ${
                  onOpenArchives ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
                } gap-2.5`}>
                <button
                  type="button"
                  data-guide={`View all 30 achievements and track your unlocked medals (${unlockedAchievementsCount} unlocked).`}
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onOpenAchievements();
                  }}
                  className="min-h-[48px] px-2.5 py-2 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-semibold text-[12.5px] text-[#F8FAFC] flex items-center justify-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                  <Award size={15} className="text-[#22D3EE] shrink-0" />
                  <span className="whitespace-normal break-words leading-tight text-center">
                    {t('menu.achievementsBtn', {
                      unlocked: unlockedAchievementsCount,
                    })}
                  </span>
                </button>
                <button
                  type="button"
                  data-guide="Open the Leaderboard to compare your fastest clears and high scores."
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onOpenLeaderboard();
                  }}
                  className="min-h-[48px] px-2.5 py-2 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-semibold text-[12.5px] text-[#F8FAFC] flex items-center justify-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                  <Trophy size={15} className="text-[#F59E0B] shrink-0" />
                  <span className="whitespace-normal break-words leading-tight text-center">{t('menu.leaderboardBtn')}</span>
                </button>
                {onOpenArchives && (
                  <button
                    type="button"
                    data-guide="Open Archives to browse unlocked endings, cutscenes, and enemy records."
                    onClick={() => {
                      gameAudio.playCrispClick();
                      onOpenArchives('ENDINGS');
                    }}
                    className="min-h-[48px] px-2.5 py-2 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-semibold text-[12.5px] text-[#F8FAFC] flex items-center justify-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                    <FolderArchive size={15} className="text-[#22D3EE] shrink-0" />
                    <span className="whitespace-normal break-words leading-tight text-center">{t('menu.tabEndings')}</span>
                  </button>
                )}
              </div>
            </div>

            {/* BENTO 2: AUDIO, SETTINGS & LANGUAGE */}
            <div className="bg-[#06090F] border border-[#1E293B] rounded-lg p-4 space-y-2.5">
              <div
                className="text-[12px] font-bold tracking-[0.14em] text-[#94A3B8]"
                style={{fontFamily: FONT_TELEMETRY}}>
                AUDIO, CONTROLS &amp; TERMINAL LANGUAGE
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  data-guide={isMusicMuted ? 'Unmute background music during your mission.' : 'Mute background music during your mission.'}
                  onClick={() => {
                    onUpdateAudioSettings({
                      bgmMuted: !audioSettings.bgmMuted,
                    });
                    gameAudio.playCrispClick();
                  }}
                  className="min-h-[48px] py-2 px-2 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-semibold text-[13px] text-[#F8FAFC] flex items-center justify-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                  {isMusicMuted ? (
                    <VolumeX size={15} className="text-[#EF4444]" />
                  ) : (
                    <Volume2 size={15} className="text-[#22D3EE]" />
                  )}
                  <span>
                    {t('menu.bgmLabel')}{' '}
                    {isMusicMuted ? t('menu.offLabel') : t('menu.onLabel')}
                  </span>
                </button>

                <button
                  type="button"
                  data-guide={isSfxMuted ? 'Unmute weapon, footstep, and alarm sound effects.' : 'Mute weapon, footstep, and alarm sound effects.'}
                  onClick={() => {
                    onUpdateAudioSettings({
                      sfxMuted: !audioSettings.sfxMuted,
                    });
                    gameAudio.playCrispClick();
                  }}
                  className="min-h-[48px] py-2 px-2 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-semibold text-[13px] text-[#F8FAFC] flex items-center justify-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                  {isSfxMuted ? (
                    <VolumeX size={15} className="text-[#EF4444]" />
                  ) : (
                    <Volume2 size={15} className="text-[#22D3EE]" />
                  )}
                  <span>
                    {t('menu.sfxLabel')}{' '}
                    {isSfxMuted ? t('menu.offLabel') : t('menu.onLabel')}
                  </span>
                </button>

                <button
                  type="button"
                  data-guide={isVoiceEnabled ? 'Mute operative radio voice-overs.' : 'Enable operative radio voice-overs.'}
                  onClick={() => {
                    onUpdateAudioSettings({
                      voiceMuted: !audioSettings.voiceMuted,
                    });
                    gameAudio.playCrispClick();
                  }}
                  className="min-h-[48px] py-2 px-2 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] font-semibold text-[13px] text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                  {t('menu.voxLabel')}{' '}
                  <span
                    className={
                      isVoiceEnabled ? 'text-[#22D3EE]' : 'text-[#EF4444]'
                    }>
                    {isVoiceEnabled ? t('menu.onLabel') : t('menu.offLabel')}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  data-guide="Open Settings & Controls to adjust graphics, keybinds, and gameplay options."
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onOpenSettings();
                  }}
                  className="min-h-[48px] py-2 px-4 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#F8FAFC] font-semibold text-[13px] tracking-wider flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                  <Settings size={16} className="text-[#22D3EE]" />
                  <span>{t('menu.settingsControlsBtn')}</span>
                </button>

                <button
                  type="button"
                  data-testid="pause-language-pill"
                  data-guide="Open the terminal language picker to switch UI and subtitle language."
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onOpenLanguage();
                  }}
                  className="min-h-[48px] py-2 px-4 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#F8FAFC] font-semibold text-[13px] tracking-wider flex items-center justify-between gap-2 focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                  <span className="flex items-center gap-2">
                    <Globe size={15} className="text-[#22D3EE]" />
                    <span>{t('menu.terminalLanguageBtn')}</span>
                  </span>
                  <span
                    className="text-[#22D3EE]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    [{locale} ▾]
                  </span>
                </button>
              </div>
            </div>

            {/* BENTO 3: MISSION RESTART / QUIT TO MENU */}
            <div className="bg-[#06090F] border border-[#1E293B] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-auto">
              <button
                type="button"
                data-guide={isExtractionMode ? 'Restart this Extraction Arena run from Wave 1.' : 'Restart the current mission from Sector 01 with fresh supplies.'}
                onClick={onTryLevelAgain}
                style={{borderLeft: '3px solid #F59E0B'}}
                className={`${
                  isMobile ? 'min-h-[48px]' : 'min-h-[48px]'
                } py-2 px-4 rounded bg-[#0C121C] hover:border-[#334155] border border-[#1E293B] text-[#F59E0B] font-semibold text-[13px] tracking-wider flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#22D3EE]`}>
                <RotateCw size={16} />
                <span>
                  {isExtractionMode
                    ? t('menu.restartArenaBtn')
                    : t('menu.tryLevelAgainBtn')}
                </span>
              </button>

              <button
                type="button"
                data-guide="Exit the active mission and return to the Operative Select Title Screen."
                onClick={onReturnToMenu}
                className="min-h-[48px] py-2 px-4 rounded bg-[#0C121C] hover:bg-[#EF4444]/15 border border-[#EF4444] text-[#EF4444] font-semibold text-[13px] tracking-wider focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                {t('menu.operativeSelectBtn')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </TacticalModalShell>
  );
};
