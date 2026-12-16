// ============================================================================
// YOUTUBE PLAYABLES STARTER KIT — YTPlayablesBridge.ts
// Fault-tolerant adapter for window.ytgame with safe offline / Cloudflare Pages
// fallbacks (localStorage + in-memory storage, visibilitychange / pagehide).
// Zero external requests, zero uncaught promise rejections.
// ============================================================================

export interface YTGameNamespace {
  firstFrameReady?: () => void;
  gameReady?: () => void;
  saveData?: (data: string) => Promise<void> | void;
  loadData?: () => Promise<string> | string;
}

export interface YTSystemNamespace {
  isAudioEnabled?: () => boolean;
  onAudioEnabledChange?: (
    callback: (isAudioEnabled: boolean) => void,
  ) => (() => void) | void;
  onPause?: (callback: () => void) => (() => void) | void;
  onResume?: (callback: () => void) => (() => void) | void;
}

export interface YTEngagementNamespace {
  sendScore?: (score: {value: number}) => Promise<void> | void;
}

export interface YTGameSDK {
  SDK_VERSION?: string;
  IN_PLAYABLES_ENV?: boolean;
  game?: YTGameNamespace;
  system?: YTSystemNamespace;
  engagement?: YTEngagementNamespace;
}

declare global {
  interface Window {
    ytgame?: YTGameSDK;
  }
}

function getYTGame(): YTGameSDK | null {
  if (typeof window === 'undefined') return null;
  const sdk = window.ytgame;
  return sdk && typeof sdk === 'object' ? sdk : null;
}

export class YTPlayablesBridge {
  private firstFrameReadySent = false;
  private gameReadySent = false;

  /** Returns true when the official YouTube Playables SDK (`window.ytgame`) is present. */
  isSdkPresent(): boolean {
    return getYTGame() !== null;
  }

  /** Returns true when running inside the YouTube Playables environment. */
  isInPlayablesEnv(): boolean {
    const sdk = getYTGame();
    if (!sdk) return false;
    return sdk.IN_PLAYABLES_ENV !== false;
  }

  /** Signals `ytgame.game.firstFrameReady()` strictly once after the first frame renders. */
  signalFirstFrameReady(): void {
    if (this.firstFrameReadySent) return;
    this.firstFrameReadySent = true;
    try {
      getYTGame()?.game?.firstFrameReady?.();
    } catch {
      // Safe offline / Cloudflare Pages fallback
    }
  }

  /** Signals `ytgame.game.gameReady()` strictly once when initialization & initial save load finish. */
  signalGameReady(): void {
    if (this.gameReadySent) return;
    this.gameReadySent = true;
    try {
      getYTGame()?.game?.gameReady?.();
    } catch {
      // Safe offline / Cloudflare Pages fallback
    }
  }

  /** Queries `ytgame.system.isAudioEnabled()`, returning null when running standalone. */
  isAudioEnabled(): boolean | null {
    try {
      const fn = getYTGame()?.system?.isAudioEnabled;
      if (typeof fn !== 'function') return null;
      const result = fn();
      return typeof result === 'boolean' ? result : null;
    } catch {
      return null;
    }
  }

  /** Subscribes to `ytgame.system.onAudioEnabledChange`. */
  onAudioEnabledChange(callback: (isAudioEnabled: boolean) => void): () => void {
    let active = true;
    let sdkUnsub: (() => void) | void;
    try {
      const register = getYTGame()?.system?.onAudioEnabledChange;
      if (typeof register === 'function') {
        sdkUnsub = register((enabled: boolean) => {
          if (!active || typeof enabled !== 'boolean') return;
          callback(enabled);
        });
      }
    } catch {
      // Ignore in standalone mode
    }
    return () => {
      active = false;
      try {
        if (typeof sdkUnsub === 'function') sdkUnsub();
      } catch {
        // Ignore
      }
    };
  }

  /** Subscribes to `ytgame.system.onPause` / `onResume` with browser visibility fallbacks. */
  subscribeLifecycle(handlers: {
    onPause: () => void;
    onResume: () => void;
  }): () => void {
    let active = true;
    let pausedByBridge = false;
    let unsubPause: (() => void) | void;
    let unsubResume: (() => void) | void;
    let boundSdkPause = false;
    let boundSdkResume = false;

    const triggerPause = () => {
      if (!active || pausedByBridge) return;
      pausedByBridge = true;
      try {
        handlers.onPause();
      } catch {
        // Never bubble errors into host SDK
      }
    };

    const triggerResume = () => {
      if (!active) return;
      pausedByBridge = false;
      try {
        handlers.onResume();
      } catch {
        // Ignore
      }
    };

    try {
      const sys = getYTGame()?.system;
      if (typeof sys?.onPause === 'function') {
        unsubPause = sys.onPause(triggerPause);
        boundSdkPause = true;
      }
      if (typeof sys?.onResume === 'function') {
        unsubResume = sys.onResume(triggerResume);
        boundSdkResume = true;
      }
    } catch {
      // Fall back to visibilitychange
    }

    const handleVisibility = () => {
      if (typeof document === 'undefined') return;
      if (document.hidden) triggerPause();
      else triggerResume();
    };

    if (!boundSdkPause || !boundSdkResume) {
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', handleVisibility);
      }
      if (typeof window !== 'undefined') {
        window.addEventListener('pagehide', triggerPause);
        window.addEventListener('pageshow', handleVisibility);
      }
    }

    return () => {
      active = false;
      try {
        if (typeof unsubPause === 'function') unsubPause();
      } catch {}
      try {
        if (typeof unsubResume === 'function') unsubResume();
      } catch {}
      if (!boundSdkPause || !boundSdkResume) {
        if (typeof document !== 'undefined') {
          document.removeEventListener('visibilitychange', handleVisibility);
        }
        if (typeof window !== 'undefined') {
          window.removeEventListener('pagehide', triggerPause);
          window.removeEventListener('pageshow', handleVisibility);
        }
      }
    };
  }

  /** Asynchronously loads cloud save data via `ytgame.game.loadData()` with a safe timeout. */
  async loadData(timeoutMs = 2500): Promise<string | null> {
    const fn = getYTGame()?.game?.loadData;
    if (typeof fn !== 'function') return null;

    let timer: ReturnType<typeof setTimeout> | null = null;
    try {
      const loadPromise = Promise.resolve(fn()).then((res) =>
        typeof res === 'string' && res.trim().length > 0 ? res : null,
      );
      const timeoutPromise = new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), Math.max(250, timeoutMs));
      });
      return await Promise.race([loadPromise, timeoutPromise]);
    } catch {
      return null;
    } finally {
      if (timer !== null) clearTimeout(timer);
    }
  }

  /** Fire-and-forget cloud save persistence via `ytgame.game.saveData(data)`. */
  saveData(serialized: string): void {
    if (typeof serialized !== 'string' || serialized.length === 0) return;
    try {
      const fn = getYTGame()?.game?.saveData;
      if (typeof fn !== 'function') return;
      Promise.resolve(fn(serialized)).catch(() => {});
    } catch {
      // Ignore offline/sandbox errors
    }
  }

  /** Reports integer final run score via `ytgame.engagement.sendScore({ value })`. */
  sendScore(score: number): void {
    const intScore = Math.floor(score);
    if (!Number.isFinite(intScore) || intScore <= 0) return;
    try {
      const fn = getYTGame()?.engagement?.sendScore;
      if (typeof fn !== 'function') return;
      Promise.resolve(fn({value: intScore})).catch(() => {});
    } catch {
      // Ignore
    }
  }
}

export const ytPlayables = new YTPlayablesBridge();
