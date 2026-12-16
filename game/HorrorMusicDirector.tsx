import React, {useEffect, useRef} from 'react';
import {getConfig} from '../constants';
import {gameAudio} from '../utils/helper';
import {audioBank} from './audioBank';
import {MusicState, musicDirector} from './musicDirector';

export type HorrorBgmTrackId = 'safeRoom' | 'corridor' | 'boss';

interface HorrorMusicDirectorProps {
  activeTrack: HorrorBgmTrackId;
  isPlaying: boolean;
  isMenuThemeActive?: boolean;
  replayMusicState?: MusicState | null;
  isVoiceSpeaking?: boolean;
  isMuted: boolean;
  targetVolume: number;
}

/**
 * Hybrid Web Audio + AudioBank MP3 soundtrack lifecycle bridge:
 * Prefetches `main_theme_bgm.mp3` & `safe_room_theme_bgm.mp3` cleanly and delegates
 * adaptive synthesis, silence-trimmed buffer looping, crossfading, voice ducking,
 * heartbeat & clock overlays to `musicDirector`.
 */
export const HorrorMusicDirector: React.FC<HorrorMusicDirectorProps> = ({
  isPlaying,
  isMenuThemeActive = false,
  replayMusicState = null,
  isVoiceSpeaking = false,
  isMuted,
  targetVolume,
}) => {
  const voiceRef = useRef(isVoiceSpeaking);
  voiceRef.current = isVoiceSpeaking;

  useEffect(() => {
    void audioBank.prefetchMusicBytes();
  }, []);

  useEffect(() => {
    if (!isPlaying && !isMenuThemeActive && replayMusicState === null) {
      musicDirector.update(0.016, {
        isPlaying: false,
        isMenuTheme: false,
        isMuted,
        baseVolume: targetVolume || getConfig('defaultMusicVolume'),
        floor: '1F',
        isSafeRoom: false,
        inCutscene: true,
        isVoiceSpeaking: false,
        wardenPursuitActive: false,
        inActiveCombat: false,
        isSiegeCore: false,
        isBossApex: false,
        isBossGoliath: false,
        hpRatio: 1,
        remainingSeconds: 9999,
      });
    }
  }, [isPlaying, isMenuThemeActive, replayMusicState, isMuted, targetVolume]);

  useEffect(() => {
    if (!isMenuThemeActive || replayMusicState !== null) return;

    const unlockAndTick = () => {
      gameAudio.resume();
    };
    window.addEventListener('pointerdown', unlockAndTick, {passive: true});
    window.addEventListener('keydown', unlockAndTick, {passive: true});
    window.addEventListener('click', unlockAndTick, {passive: true});
    window.addEventListener('touchstart', unlockAndTick, {passive: true});

    let raf = 0;
    let lastMs = performance.now();
    const tickMenu = (nowMs: number) => {
      const dt = Math.min(0.1, Math.max(0.001, (nowMs - lastMs) / 1000));
      lastMs = nowMs;

      musicDirector.update(dt, {
        isPlaying: true,
        isMenuTheme: true,
        isMuted,
        baseVolume: targetVolume || getConfig('defaultMusicVolume'),
        floor: '1F',
        isSafeRoom: false,
        inCutscene: false,
        isVoiceSpeaking: voiceRef.current,
        wardenPursuitActive: false,
        inActiveCombat: false,
        isSiegeCore: false,
        isBossApex: false,
        isBossGoliath: false,
        hpRatio: 1,
        remainingSeconds: 9999,
      });

      raf = requestAnimationFrame(tickMenu);
    };
    raf = requestAnimationFrame(tickMenu);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointerdown', unlockAndTick);
      window.removeEventListener('keydown', unlockAndTick);
      window.removeEventListener('click', unlockAndTick);
      window.removeEventListener('touchstart', unlockAndTick);
    };
  }, [isMenuThemeActive, replayMusicState, isMuted, targetVolume]);

  useEffect(() => {
    if (replayMusicState === null) return;
    gameAudio.resume();
    musicDirector.setSandboxOverrides(replayMusicState, false);

    let raf = 0;
    let lastMs = performance.now();
    const tickReplay = (nowMs: number) => {
      const dt = Math.min(0.1, Math.max(0.001, (nowMs - lastMs) / 1000));
      lastMs = nowMs;

      musicDirector.update(dt, {
        isPlaying: true,
        isMenuTheme: replayMusicState === 'MAIN_THEME',
        isMuted,
        baseVolume: targetVolume || getConfig('defaultMusicVolume'),
        floor:
          replayMusicState === 'ZONE_B2'
            ? 'B2'
            : replayMusicState === 'ZONE_B1'
              ? 'B1'
              : '1F',
        isSafeRoom: replayMusicState === 'SAFE_ROOM',
        inCutscene: false,
        isVoiceSpeaking: voiceRef.current,
        wardenPursuitActive: replayMusicState === 'CHASE_WARDEN',
        inActiveCombat: false,
        isSiegeCore: replayMusicState === 'SIEGE_CORE',
        isBossApex: replayMusicState === 'BOSS_APEX',
        isBossGoliath: false,
        hpRatio: 1,
        remainingSeconds: 9999,
      });

      raf = requestAnimationFrame(tickReplay);
    };
    raf = requestAnimationFrame(tickReplay);

    return () => {
      cancelAnimationFrame(raf);
      musicDirector.setSandboxOverrides(null, false);
    };
  }, [replayMusicState, isMuted, targetVolume]);

  return null;
};
