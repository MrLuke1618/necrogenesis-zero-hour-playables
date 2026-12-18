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
import React, {useEffect, useRef, useState} from 'react';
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
import {OperativeLoadoutFigure} from './CharacterSprites';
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

const PauseLiveTelemetryStrip: React.FC<{active: boolean}> = ({active}) => {
  const cvsRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const t0 = performance.now();
    const draw = (now: number) => {
      const cvs = cvsRef.current;
      if (!cvs) return;
      const ctx = cvs.getContext('2d');
      if (!ctx) return;
      const w = 180;
      const h = 34;
      if (cvs.width !== w || cvs.height !== h) {
        cvs.width = w;
        cvs.height = h;
      }
      const t = (now - t0) / 1000;
      ctx.fillStyle = '#04070D';
      ctx.fillRect(0, 0, w, h);

      // Subtle tactical grid
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.1)';
      ctx.lineWidth = 1;
      for (let gx = 18; gx < w; gx += 18) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();

      // Sweeping dark teal pulse waveform
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x < w; x += 2) {
        const phase = (x / w) * Math.PI * 4 - t * 4.5;
        const spike = Math.pow(Math.max(0, Math.sin(phase)), 6) * 10;
        const y = h / 2 - spike + Math.sin(x * 0.12 + t * 2) * 2;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Moving radar scanner bar
      const scanX = ((t * 68) % w);
      const grad = ctx.createLinearGradient(scanX - 18, 0, scanX, 0);
      grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
      grad.addColorStop(1, 'rgba(34, 211, 238, 0.28)');
      ctx.fillStyle = grad;
      ctx.fillRect(scanX - 18, 0, 18, h);

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  return (
    <canvas
      ref={cvsRef}
      data-testid="pause-live-telemetry-canvas"
      aria-hidden="true"
      className="w-full h-[34px] rounded border border-[#1E293B] bg-[#04070D] block"
    />
  );
};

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
      <div className="flex-1 min-h-0 h-full overflow-hidden flex flex-col justify-center gap-2.5 max-w-[492px] w-full mx-auto">
        {/* PROMINENT HERO OPERATIVE STAGE (~164px TALL) */}
        <div
          data-testid="pause-live-operative-header"
          className="shrink-0 rounded-lg border border-[#1E293B] bg-[#06090F] p-3 flex items-center gap-3.5">
          <div className="relative w-[170px] h-[156px] shrink-0 rounded-md border border-[#22D3EE]/35 bg-[#04070D] overflow-hidden flex items-center justify-center">
            <OperativeLoadoutFigure
              operativeId={operativeId}
              outfitId="standard_issue"
              equippedWeapon={operativeId === 'elena' ? 'revolver_38' : 'pistol_9mm'}
              weaponMag={operativeId === 'elena' ? 6 : 12}
              maxMag={operativeId === 'elena' ? 6 : 12}
              hp={100}
              maxHp={100}
              infected={false}
              compactDossier
              transparentBackdrop
              hideWeaponBadge
              dossierSize={{width: 170, height: 156}}
            />
          </div>
          <div className="flex-1 min-w-0 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2 h-2 rounded-full bg-[#22D3EE] animate-pulse shrink-0" />
                <span
                  className="text-[16px] font-bold text-[#F8FAFC] truncate"
                  style={{fontFamily: FONT_DISPLAY}}>
                  {opText.shortName}
                </span>
              </div>
              <span
                className="px-2 py-0.5 rounded bg-[#0C121C] border border-[#1E293B] text-[14px] font-bold text-[#22D3EE] shrink-0"
                style={{fontFamily: FONT_TELEMETRY}}>
                {zeroHour.clockText}
              </span>
            </div>
            <PauseLiveTelemetryStrip active={isOpen} />
            <div
              className="flex flex-col gap-1 text-[14px] text-[#CBD5E1] leading-tight"
              style={{fontFamily: FONT_TELEMETRY}}>
              <span className="truncate">{`${activeRoom?.code ?? 'SEC'} ${getRoomName(currentRoomId)}`}</span>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#94A3B8]">{operativeId === 'elena' ? '85 MAX HP' : '105 MAX HP'}</span>
                <span className="text-[#22D3EE] font-bold shrink-0">{diffText.shortBadge}</span>
              </div>
            </div>
          </div>
        </div>

        {/* TIGHTLY STACKED PAUSE CARD (ZERO DEAD BAND) */}
        <div className="shrink-0 flex flex-col overflow-hidden">
          {pausePageIdx === 0 && (
            <div
              data-testid="pause-page-0-card"
              className="bg-[#06090F] border border-[#1E293B] rounded-lg p-3 flex flex-col gap-2">
              <div className="border-b border-[#1E293B] pb-1.5 flex items-center justify-between">
                <div
                  className="text-[14px] font-bold tracking-[0.06em] text-[#22D3EE]"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  MISSION COMMANDS
                </div>
                <span
                  className="text-[14px] text-[#94A3B8]"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  ACTIVE RUN
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onResume();
                  }}
                  style={{fontFamily: FONT_DISPLAY}}
                  className="w-full min-h-[52px] px-4 py-2 rounded-md bg-[#22D3EE]/16 hover:bg-[#22D3EE]/26 border border-[#22D3EE] text-[#F8FAFC] font-black text-[16px] tracking-wider flex items-center justify-center gap-2 transition-colors">
                  <Play size={17} className="text-[#22D3EE] fill-current" />
                  <span>{t('menu.resumeMission')}</span>
                </button>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      onOpenRig();
                    }}
                    className="min-h-[50px] px-2 py-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE]/70 border border-[#1E293B] font-bold text-[14px] text-[#F8FAFC] transition-colors">
                    {t('menu.rigTabShort')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      onOpenMap();
                    }}
                    className="min-h-[50px] px-2 py-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE]/70 border border-[#1E293B] font-bold text-[14px] text-[#F8FAFC] transition-colors">
                    {t('menu.mapTabShort')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      onOpenJournal();
                    }}
                    className="min-h-[50px] px-2 py-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE]/70 border border-[#1E293B] font-bold text-[14px] text-[#F8FAFC] transition-colors">
                    {t('menu.loreTabShort')}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onOpenSettings();
                  }}
                  className="w-full min-h-[50px] py-2 px-4 rounded-md bg-[#0C121C] hover:border-[#22D3EE]/70 border border-[#1E293B] text-[#F8FAFC] font-bold text-[14px] tracking-wider flex items-center justify-center gap-2 transition-colors">
                  <Settings size={16} className="text-[#22D3EE]" />
                  <span>{t('menu.settingsControlsBtn')}</span>
                </button>

                <button
                  type="button"
                  onClick={onTryLevelAgain}
                  className="w-full min-h-[50px] py-2 px-4 rounded-md bg-[#0C121C] hover:border-[#22D3EE]/70 border border-[#1E293B] text-[#F8FAFC] font-bold text-[14px] tracking-wider flex items-center justify-center gap-2 transition-colors">
                  <RotateCw size={16} className="text-[#22D3EE]" />
                  <span>
                    {isExtractionMode
                      ? t('menu.restartArenaBtn')
                      : t('menu.tryLevelAgainBtn')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onReturnToMenu}
                  className="w-full min-h-[50px] py-2 px-4 rounded-md bg-[#0C121C] hover:border-[#EF4444]/70 border border-[#EF4444]/35 text-[#FCA5A5] font-bold text-[14px] tracking-wider transition-colors">
                  {t('menu.operativeSelectBtn')}
                </button>
              </div>
            </div>
          )}

          {pausePageIdx === 1 && (
            <div
              data-testid="pause-page-1-card"
              className="bg-[#06090F] border border-[#1E293B] rounded-lg p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 border-b border-[#1E293B] pb-2">
                <span
                  className="text-[16px] font-bold text-[#F8FAFC]"
                  style={{fontFamily: FONT_DISPLAY}}>
                  MISSION PROGRESS
                </span>
                <span
                  className="px-2.5 py-0.5 rounded bg-[#0C121C] border border-[#1E293B] text-[14px] font-bold text-[#22D3EE]"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  {diffText.shortBadge}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-[#0C121C] border border-[#1E293B] rounded-md p-3">
                  <div
                    className="text-[14px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    TIME LEFT
                  </div>
                  <div
                    className="text-[18px] font-bold text-[#F8FAFC] mt-0.5"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    {zeroHour.clockText}
                  </div>
                </div>
                <div className="bg-[#0C121C] border border-[#1E293B] rounded-md p-3">
                  <div
                    className="text-[14px] text-[#94A3B8]"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    CHARACTER
                  </div>
                  <div
                    className="text-[15px] font-bold text-[#F8FAFC] mt-1 leading-tight"
                    style={{fontFamily: FONT_DISPLAY}}>
                    {opText.name}
                  </div>
                </div>
              </div>

              <div className="bg-[#0C121C] border border-[#1E293B] rounded-md p-3 space-y-2 text-[14px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#94A3B8]">ROOM</span>
                  <span
                    className="font-bold text-[#F8FAFC] text-right"
                    style={{fontFamily: FONT_TELEMETRY}}>
                    {activeRoom?.code ?? 'SEC'} {getRoomName(currentRoomId)}
                  </span>
                </div>
                {!isExtractionMode && (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#94A3B8]">ROOMS VISITED</span>
                      <span
                        className="font-bold text-[#22D3EE]"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        {visitedRoomsCount} / {totalRoomsCount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#94A3B8]">FILES FOUND</span>
                      <span
                        className="font-bold text-[#F8FAFC]"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        {collectedLoreCount} / {totalLoreCount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#94A3B8]">PARTNER</span>
                      <span
                        className="font-bold text-[#22D3EE]"
                        style={{fontFamily: FONT_TELEMETRY}}>
                        {getPartnerStateLabel(partnerState)}
                      </span>
                    </div>
                  </>
                )}
              </div>

              <div className="bg-[#0C121C] border border-[#1E293B] rounded-md p-3 flex flex-col gap-2">
                <div
                  className="text-[14px] font-bold tracking-wider text-[#94A3B8]"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  LAST SAVE POINT
                </div>
                <p className="text-[14px] text-[#CBD5E1] leading-snug">
                  {savedSnapshot && !isExtractionMode
                    ? `Latest save: ${savedOpShort} at ${savedClock} (${FACILITY_ROOMS[savedSnapshot.currentRoom]?.code ?? '1F'}).`
                    : 'No save recorded yet. Use any computer desk inside a Safe Room.'}
                </p>
                {savedSnapshot && !isExtractionMode && (
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playConfirmSelect();
                      onLoadLastSave();
                    }}
                    className="w-full min-h-[48px] px-4 py-2 rounded-md bg-[#06090F] hover:border-[#22D3EE] border border-[#22D3EE]/60 text-[#22D3EE] font-bold text-[14px] tracking-wider flex items-center justify-center gap-2">
                    <Shield size={16} />
                    <span>{t('menu.loadLastSaveBtn')}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {pausePageIdx === 2 && (
            <div
              data-testid="pause-page-2-card"
              className="bg-[#06090F] border border-[#1E293B] rounded-lg p-3 flex flex-col gap-2">
              <div className="space-y-0.5 border-b border-[#1E293B] pb-2">
                <div
                  className="text-[14px] font-bold tracking-[0.06em] text-[#22D3EE]"
                  style={{fontFamily: FONT_TELEMETRY}}>
                  AUDIO AND RECORDS
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateAudioSettings({bgmMuted: !audioSettings.bgmMuted});
                    gameAudio.playCrispClick();
                  }}
                  className="min-h-[50px] py-2 px-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE]/70 border border-[#1E293B] font-bold text-[14px] text-[#F8FAFC] flex items-center justify-center gap-1.5 transition-colors">
                  {isMusicMuted ? (
                    <VolumeX size={15} className="text-[#94A3B8]" />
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
                  className="min-h-[50px] py-2 px-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE]/70 border border-[#1E293B] font-bold text-[14px] text-[#F8FAFC] flex items-center justify-center gap-1.5 transition-colors">
                  {isSfxMuted ? (
                    <VolumeX size={15} className="text-[#94A3B8]" />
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
                  className="min-h-[50px] py-2 px-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE]/70 border border-[#1E293B] font-bold text-[14px] text-[#F8FAFC] flex items-center justify-center gap-1.5 transition-colors">
                  <span>VOX {isVoiceEnabled ? 'ON' : 'OFF'}</span>
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  data-testid="pause-language-pill"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onOpenLanguage();
                  }}
                  className="w-full min-h-[50px] py-2 px-4 rounded-md bg-[#0C121C] hover:border-[#22D3EE]/70 border border-[#1E293B] text-[#F8FAFC] font-bold text-[14px] flex items-center justify-between gap-2 transition-colors">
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
                  className="w-full min-h-[50px] px-4 py-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE]/70 border border-[#1E293B] font-bold text-[14px] text-[#F8FAFC] flex items-center justify-center gap-2 transition-colors">
                  <Award size={16} className="text-[#22D3EE]" />
                  <span>ACHIEVEMENTS ({unlockedAchievementsCount}/30)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onOpenLeaderboard();
                  }}
                  className="w-full min-h-[50px] px-4 py-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE]/70 border border-[#1E293B] font-bold text-[14px] text-[#F8FAFC] flex items-center justify-center gap-2 transition-colors">
                  <Trophy size={16} className="text-[#22D3EE]" />
                  <span>{t('menu.leaderboardBtn')}</span>
                </button>

                {onOpenArchives && (
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      onOpenArchives('ENDINGS');
                    }}
                    className="w-full min-h-[50px] px-4 py-2 rounded-md bg-[#0C121C] hover:border-[#22D3EE]/70 border border-[#1E293B] font-bold text-[14px] text-[#F8FAFC] flex items-center justify-center gap-2 transition-colors">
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
