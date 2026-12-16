// ============================================================================
// YOUTUBE PLAYABLES STARTER KIT — PlatformBridge.ts
// Dual-target distribution abstraction:
// - `youtube_playable` (default): self-contained, zero external ad SDKs.
// - `admob_mobile`: Capacitor Android & iOS AdMob rewarded + interstitial hooks
//   with automatic Web Audio suspension while ads are presenting.
// ============================================================================

export type PlatformMode = 'youtube_playable' | 'admob_mobile';

export interface PlatformRewardResult {
  granted: boolean;
  source: 'youtube_native' | 'admob_rewarded' | 'admob_fallback';
  placement: string;
}

export interface PlatformBridgeAPI {
  mode: PlatformMode;
  isYouTubePlayable: () => boolean;
  isAdMobMobile: () => boolean;
  showRewardedAd: (
    placement: string,
    onRewardCallback?: (result: PlatformRewardResult) => void,
  ) => Promise<boolean>;
  showInterstitialAd: () => Promise<boolean>;
}

export interface AudioAdHooks {
  onSuspendAudio: () => void;
  onResumeAudio: () => void;
}

declare global {
  interface Window {
    PlatformBridge?: PlatformBridgeAPI;
    Capacitor?: {
      Plugins?: {
        AdMob?: {
          showRewardVideoAd?: (opts: {adId: string}) => Promise<unknown>;
          showInterstitial?: () => Promise<unknown>;
        };
      };
    };
  }
}

export function initPlatformBridge(
  mode: PlatformMode = 'youtube_playable',
  audioHooks?: AudioAdHooks,
  interstitialEveryNMatches = 3,
): PlatformBridgeAPI {
  let completedMatches = 0;

  const suspendAudio = () => {
    try {
      audioHooks?.onSuspendAudio();
    } catch {}
  };

  const resumeAudio = () => {
    try {
      audioHooks?.onResumeAudio();
    } catch {}
  };

  const bridge: PlatformBridgeAPI = {
    mode,
    isYouTubePlayable() {
      return this.mode === 'youtube_playable';
    },
    isAdMobMobile() {
      return this.mode === 'admob_mobile';
    },
    async showRewardedAd(placement, onRewardCallback) {
      if (this.mode === 'youtube_playable') {
        onRewardCallback?.({
          granted: true,
          source: 'youtube_native',
          placement: placement || 'default',
        });
        return true;
      }

      suspendAudio();
      const admob = window.Capacitor?.Plugins?.AdMob;
      if (admob && typeof admob.showRewardVideoAd === 'function') {
        try {
          await admob.showRewardVideoAd({adId: placement || 'rewarded'});
          resumeAudio();
          onRewardCallback?.({
            granted: true,
            source: 'admob_rewarded',
            placement: placement || 'rewarded',
          });
          return true;
        } catch {
          resumeAudio();
          return false;
        }
      }

      resumeAudio();
      onRewardCallback?.({
        granted: true,
        source: 'admob_fallback',
        placement: placement || 'rewarded',
      });
      return true;
    },
    async showInterstitialAd() {
      if (this.mode !== 'admob_mobile') return false;
      completedMatches += 1;
      if (completedMatches % Math.max(1, interstitialEveryNMatches) !== 0) {
        return false;
      }
      suspendAudio();
      const admob = window.Capacitor?.Plugins?.AdMob;
      if (admob && typeof admob.showInterstitial === 'function') {
        try {
          await admob.showInterstitial();
          resumeAudio();
          return true;
        } catch {
          resumeAudio();
          return false;
        }
      }
      resumeAudio();
      return false;
    },
  };

  if (typeof window !== 'undefined') {
    window.PlatformBridge = bridge;
  }
  return bridge;
}

export const platformBridge = {
  getMode(): PlatformMode {
    if (typeof window !== 'undefined' && window.PlatformBridge?.mode === 'admob_mobile') {
      return 'admob_mobile';
    }
    return 'youtube_playable';
  },
  isAdMobMobile(): boolean {
    return this.getMode() === 'admob_mobile';
  },
  showRewardedAd(
    placement: string,
    onRewardCallback: (result: PlatformRewardResult) => void,
  ): void {
    if (typeof window !== 'undefined' && window.PlatformBridge?.showRewardedAd) {
      void window.PlatformBridge.showRewardedAd(placement, onRewardCallback);
      return;
    }
    onRewardCallback({
      granted: true,
      source: 'youtube_native',
      placement,
    });
  },
  showInterstitialOnMatchEnd(): void {
    if (
      typeof window !== 'undefined' &&
      this.isAdMobMobile() &&
      window.PlatformBridge?.showInterstitialAd
    ) {
      void window.PlatformBridge.showInterstitialAd();
    }
  },
};
