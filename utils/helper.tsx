// tslint:disable
/* eslint-disable */
import React, {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MutableRefObject,
  type RefObject,
} from 'react';
import {audioBank} from '../game/audioBank';
import {getActiveGraphicsProfile} from '../game/graphicsSettings';

/**  --- Overlay component ---
 * A full-screen UI overlay component used to display game states
 * such as Start Menus, Pause Screens, Game Over, and Victory screens.
 * It renders a semi-transparent background with a title, optional description,
 * and a primary action button.
 */

export type OverlayTone = 'neutral' | 'danger' | 'victory';

export interface OverlayProps {
  title: string;
  description?: string;
  actionLabel: string;
  onAction: () => void;
  icon?: React.ReactNode;
  tone?: OverlayTone;
  autoFocus?: boolean;
  children?: React.ReactNode;
}

const TONE_CLASS: Record<OverlayTone, string> = {
  neutral: 'bg-black/70',
  danger: 'bg-red-900/80',
  victory: 'bg-emerald-900/80',
};

const BUTTON_CLASS: Record<OverlayTone, string> = {
  neutral: 'hover:bg-yellow-400',
  danger: 'hover:bg-red-400',
  victory: 'hover:bg-emerald-400',
};

/**
 * @param title - The main, large heading text to display (e.g., "GAME OVER").
 * @param description - Optional subtitle text to display below the title (e.g., "Final Score: 42").
 * @param actionLabel - The text to display inside the primary action button (e.g., "PLAY AGAIN").
 * @param onAction - Callback function executed when the user clicks the primary action button.
 * @param icon - Optional React node (like a Lucide icon) rendered inside the action button next to the label.
 * @param tone - The visual theme of the overlay which dictates background and hover colors. Defaults to 'neutral'. ('neutral' | 'danger' | 'victory')
 */
/** Focuses the referenced element on mount to ensure Enter works. */
export function useAutoFocus<T extends HTMLElement>(enabled = true) {
  const ref = useRef<T>(null);
  useEffect(() => {
    // Only focus if enabled is true
    if (enabled && ref.current) {
      ref.current.focus();
    }
  }, [enabled]);
  return ref;
}

function isVisible(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;
  const style = window.getComputedStyle(el);
  return (
    style.visibility !== 'hidden' &&
    style.display !== 'none' &&
    !el.closest('[inert]')
  );
}

function getActiveTvScope(): HTMLElement | null {
  const scopes = Array.from(
    document.querySelectorAll<HTMLElement>('[data-tv-scope]'),
  ).filter(isVisible);
  return scopes.length ? scopes[scopes.length - 1] : null;
}

/**
 * Auto-focuses the primary action button inside an overlay on mount and enables
 * D-pad arrow key focus navigation across focusable controls while cooperating
 * with `tv.tsx` (`useTvFocusRover`, `useTvModalStack`, and `TvScrollArea`).
 */
export function useOverlayFocusNavigation(
  containerRef: RefObject<HTMLElement>,
  autoFocus = true,
): void {
  useEffect(() => {
    const container = containerRef.current;
    if (autoFocus && container) {
      const activeScope = getActiveTvScope();
      const isBlockedByExternalScope =
        activeScope != null &&
        !container.contains(activeScope) &&
        !activeScope.contains(container);
      const active = document.activeElement;
      const alreadyFocusedInside =
        active instanceof HTMLElement &&
        active !== document.body &&
        container.contains(active);
      if (!isBlockedByExternalScope && !alreadyFocusedInside) {
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [data-tv-focusable]',
          ),
        );
        const target =
          container.querySelector<HTMLElement>(
            '[data-testid="start-button"]',
          ) ??
          focusables.find(isVisible) ??
          focusables[0];
        target?.focus();
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const currentContainer = containerRef.current;
      if (!currentContainer) return;
      const isNext =
        e.key === 'ArrowDown' ||
        e.key === 'ArrowRight' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowRight';
      const isPrev =
        e.key === 'ArrowUp' ||
        e.key === 'ArrowLeft' ||
        e.code === 'ArrowUp' ||
        e.code === 'ArrowLeft';
      if (!isNext && !isPrev) return;

      const activeScope = getActiveTvScope();
      if (
        activeScope != null &&
        !currentContainer.contains(activeScope) &&
        !activeScope.contains(currentContainer)
      ) {
        return;
      }
      const active = document.activeElement;
      if (
        active &&
        active !== document.body &&
        !(active instanceof HTMLCanvasElement) &&
        !currentContainer.contains(active)
      ) {
        return;
      }

      const scopeRoot =
        activeScope != null && currentContainer.contains(activeScope)
          ? activeScope
          : currentContainer;
      const items = Array.from(
        scopeRoot.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [data-tv-focusable]',
        ),
      ).filter(isVisible);
      if (!items.length) return;

      const index = active instanceof HTMLElement ? items.indexOf(active) : -1;
      const step = isNext ? 1 : -1;
      const next =
        index < 0
          ? items[0]
          : items[(index + step + items.length) % items.length];
      e.preventDefault();
      next.focus();
      next.scrollIntoView({block: 'nearest'});
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [containerRef, autoFocus]);
}

/**
 * Opens the referenced `<dialog>` element as a top-layer modal (`showModal()`)
 * and keeps it open while mounted.
 *
 * Sets `closedby="none"` (Chrome 134+, including Android TV WebView) so the
 * browser's `CloseWatcher` does not consume `Escape` / Android TV Back keys or
 * close the dialog on `START` screens, while keeping `cancel` / `close`
 * fallback listeners for engines without `closedby`.
 */
export function useModalDialog(dialogRef: RefObject<HTMLDialogElement>): void {
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    let mounted = true;
    dialog.setAttribute('closedby', 'none');
    const openModal = () => {
      if (!mounted || !dialog.isConnected) return;
      if (typeof dialog.showModal === 'function') {
        const isNativeModal =
          typeof dialog.matches === 'function' && dialog.matches(':modal');
        if (dialog.open && !isNativeModal) {
          dialog.removeAttribute('open');
        }
        if (!dialog.open) {
          try {
            dialog.showModal();
          } catch {
            dialog.setAttribute('open', '');
          }
        }
      } else if (!dialog.open) {
        dialog.setAttribute('open', '');
      }
    };
    const handleCancel = (e: Event) => {
      e.preventDefault();
    };
    const handleClose = () => {
      if (mounted && dialog.isConnected && !dialog.open) {
        openModal();
      }
    };
    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);
    openModal();
    return () => {
      mounted = false;
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      if (dialog.open) {
        if (typeof dialog.close === 'function') {
          dialog.close();
        } else {
          dialog.removeAttribute('open');
        }
      }
    };
  }, [dialogRef]);
}

/**
 * Full-screen terminal state modal (Start Menu, Pause Screen, Game Over, Victory).
 *
 * Renders a native `<dialog>` opened via `showModal()` in the browser top layer
 * so background canvas and HUD elements are automatically marked `inert`.
 * Because `showModal()` places `<dialog>` in the top layer above all CSS
 * `z-index` stacking contexts, pass any secondary buttons or panels (such as a
 * "Quit to Menu" or "How to Play" button) as `children` inside `<Overlay>`—or
 * use `MenuOverlay`—rather than rendering sibling `z-index` elements outside it.
 */
export function Overlay({
  title,
  description,
  actionLabel,
  onAction,
  icon,
  tone = 'neutral',
  autoFocus = true,
  children,
}: OverlayProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useModalDialog(dialogRef);
  useOverlayFocusNavigation(dialogRef, autoFocus);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      data-overlay-container=""
      data-playground-modal="true"
      className={`fixed inset-0 z-50 m-0 p-0 max-w-none max-h-none w-full h-full border-0 text-inherit backdrop:bg-transparent ${TONE_CLASS[tone]} overflow-y-auto touch-auto`}>
      <div className="min-h-full flex flex-col items-center p-4">
        <div className="m-auto flex flex-col items-center w-full max-w-md">
          <h1
            id={titleId}
            className="text-3xl md:text-5xl font-black mb-4 text-yellow-400 text-center">
            {title}
          </h1>
          {description && (
            <p className="text-lg md:text-2xl mb-8 text-center">
              {description}
            </p>
          )}
          <button
            autoFocus={autoFocus}
            onClick={onAction}
            data-testid="start-button"
            className={`bg-white text-black px-6 md:px-8 py-2 md:py-3 rounded-full font-bold text-lg md:text-xl transition-colors flex items-center gap-2 ${BUTTON_CLASS[tone]}`}>
            {icon}
            {actionLabel}
          </button>
          {children}
        </div>
      </div>
    </dialog>
  );
}

export interface MenuOverlayProps {
  children: React.ReactNode;
  tone?: OverlayTone;
  zIndex?: number;
  autoFocus?: boolean;
}

/**
 * A highly resilient menu wrapper that statically decouples scrolling from flexbox alignment.
 * It strictly avoids the clipping bug on mobile by preventing flex justify-center from being assigned
 * to the overflow-y-auto boundary. Plugs seamlessly into the AI's generation workflows.
 * The inner children should provide their own box styling (e.g., w-full max-w-md bg-slate-900 rounded).
 *
 * Kept as a `zIndex`-positioned `<div role="dialog" aria-modal="true" data-playground-modal="true">`
 * (backed by the host modal containment runtime) rather than a top-layer `showModal()` `<dialog>`,
 * so custom settings panels, confirmation `div`s, or toasts with a higher `zIndex` can still stack
 * above `MenuOverlay` without being trapped underneath the browser top layer.
 */
export function MenuOverlay({
  children,
  tone = 'neutral',
  zIndex = 40,
  autoFocus = true,
}: MenuOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fallbackTitleId = useId();
  const [titleId, setTitleId] = useState<string | undefined>(undefined);
  useOverlayFocusNavigation(containerRef, autoFocus);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const heading = container.querySelector<HTMLElement>(
      'h1, h2, h3, [role="heading"]',
    );
    if (heading && heading.textContent?.trim()) {
      if (!heading.id) {
        heading.id = fallbackTitleId;
      }
      setTitleId(heading.id);
    } else {
      setTitleId(undefined);
    }
  }, [children, fallbackTitleId]);

  useLayoutEffect(() => {
    const previousActive =
      document.activeElement instanceof HTMLElement &&
      document.activeElement !== document.body
        ? document.activeElement
        : null;
    return () => {
      if (previousActive && previousActive.isConnected) {
        previousActive.focus();
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-label={titleId ? undefined : 'Game menu'}
      data-overlay-container=""
      data-playground-modal="true"
      className={`absolute inset-0 ${TONE_CLASS[tone]} overflow-y-auto touch-auto`}
      style={{zIndex}}>
      <div className="min-h-full flex flex-col items-center p-4">
        <div className="m-auto w-full max-w-md flex flex-col items-center">
          {children}
        </div>
      </div>
    </div>
  );
}

/** Actions that can be triggered by the user. */
export type InputAction =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'confirm'
  | 'cancel'
  | 'tap';

/** Represents the state of the pointer (mouse or touch). */
export interface PointerState {
  /** The X coordinate of the pointer. */
  x: number;
  /** The Y coordinate of the pointer. */
  y: number;
  /** Whether the pointer is currently pressed down. */
  down: boolean;
}

/** A snapshot of the input state at a specific frame. */
export interface InputSnapshot {
  /** Map of actions to their active state. */
  actions: Record<InputAction, boolean>;
  /** The current state of the pointer. */
  pointer: PointerState;
}

interface LogicalSize {
  width: number;
  height: number;
}

interface AndroidTvWindow extends Window {
  /** Injected by Android TV WebView when the host handles the Back key. */
  canHandleBackKey?: boolean;
}

const ACTION_KEYS: Record<string, InputAction> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
  a: 'left',
  d: 'right',
  w: 'up',
  s: 'down',
  Enter: 'confirm',
  ' ': 'confirm',
  Space: 'confirm',
  Escape: 'cancel',
};

/**
 * Initializes all input actions to a default 'false' state.
 */
const createEmptyActions = (): Record<InputAction, boolean> => ({
  left: false,
  right: false,
  up: false,
  down: false,
  confirm: false,
  cancel: false,
  tap: false,
});

/**
 * Calculates the pointer's logical X/Y coordinates on the canvas.
 */
const getPointerPosition = (
  event: PointerEvent,
  canvas: HTMLCanvasElement,
  logicalSize?: LogicalSize,
): {x: number; y: number} => {
  const rect = canvas.getBoundingClientRect();
  const width = logicalSize?.width ?? rect.width;
  const height = logicalSize?.height ?? rect.height;
  const x = (event.clientX - rect.left) * (width / rect.width);
  const y = (event.clientY - rect.top) * (height / rect.height);
  return {x, y};
};

/**
 * Hook to capture and manage user input (keyboard and pointer).
 * @param canvasRef Reference to the game canvas element.
 * @param enabled Whether input capture is enabled.
 * @param logicalSize Optional logical size of the canvas for coordinate scaling.
 * @returns A mutable ref containing the current input snapshot.
 */
export const useInput = (
  canvasRef: RefObject<HTMLCanvasElement>,
  enabled = true,
  logicalSize?: LogicalSize,
): MutableRefObject<InputSnapshot> => {
  const inputRef = useRef<InputSnapshot>({
    actions: createEmptyActions(),
    pointer: {x: 0, y: 0, down: false},
  });

  useEffect(() => {
    if (!enabled) {
      inputRef.current.actions = createEmptyActions();
      inputRef.current.pointer = {x: 0, y: 0, down: false};
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      const action = ACTION_KEYS[event.key] ?? ACTION_KEYS[event.code];
      if (!action) return;
      const isArrowOrSpace =
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(
          event.key,
        ) ||
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(
          event.code,
        );
      const isEscapeWithHandshake =
        (event.key === 'Escape' || event.code === 'Escape') &&
        Boolean((window as AndroidTvWindow).canHandleBackKey);
      if (isEscapeWithHandshake) {
        event.preventDefault();
      } else if (isArrowOrSpace) {
        const active = document.activeElement;
        const isUiControlFocused =
          active instanceof HTMLElement &&
          active.matches(
            'button:not([disabled]), [data-tv-focusable], input, select, textarea',
          );
        const hasVisibleOverlayOrModal = Array.from(
          document.querySelectorAll<HTMLElement>(
            '[data-overlay-container], [data-tv-scope]',
          ),
        ).some(isVisible);
        if (!isUiControlFocused && !hasVisibleOverlayOrModal) {
          event.preventDefault();
        }
      }
      inputRef.current.actions[action] = true;
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const action = ACTION_KEYS[event.key] ?? ACTION_KEYS[event.code];
      if (!action) return;
      inputRef.current.actions[action] = false;
    };

    const canvas = canvasRef.current;
    const handlePointerDown = (event: PointerEvent) => {
      if (!canvas) return;
      if (typeof canvas.setPointerCapture === 'function') {
        canvas.setPointerCapture(event.pointerId);
      }
      inputRef.current.pointer = {
        ...getPointerPosition(event, canvas, logicalSize),
        down: true,
      };
      inputRef.current.actions.tap = true;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!canvas) return;
      inputRef.current.pointer = {
        ...getPointerPosition(event, canvas, logicalSize),
        down: inputRef.current.pointer.down,
      };
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (!canvas) return;
      if (
        typeof canvas.releasePointerCapture === 'function' &&
        canvas.hasPointerCapture(event.pointerId)
      ) {
        canvas.releasePointerCapture(event.pointerId);
      }
      inputRef.current.pointer = {
        ...getPointerPosition(event, canvas, logicalSize),
        down: false,
      };
      inputRef.current.actions.tap = false;
    };

    const handleBlur = () => {
      inputRef.current.actions = createEmptyActions();
      if (inputRef.current.pointer) {
        inputRef.current.pointer.down = false;
      }
      inputRef.current.actions.tap = false;
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        handleBlur();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (canvas) {
      canvas.addEventListener('pointerdown', handlePointerDown);
      canvas.addEventListener('pointermove', handlePointerMove);
      canvas.addEventListener('pointerup', handlePointerUp);
      canvas.addEventListener('pointercancel', handlePointerUp);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      if (canvas) {
        canvas.removeEventListener('pointerdown', handlePointerDown);
        canvas.removeEventListener('pointermove', handlePointerMove);
        canvas.removeEventListener('pointerup', handlePointerUp);
        canvas.removeEventListener('pointercancel', handlePointerUp);
      }
    };
  }, [canvasRef, enabled]);

  return inputRef;
};

/**
 * audio.ts — procedural sound effects via the Web Audio API.
 *
 * No asset files, no network: every sound is synthesized on the fly. Import the
 * shared `gameAudio` singleton, insert required SFX methods, and call them:
 *
 *   import { gameAudio } from './utils/helper';
 *
 *   // After inserting playArcadeLaser:
 *   gameAudio.playArcadeLaser();         // on shoot
 *
 * Autoplay: browsers block audio until the first user gesture. This module
 * unlocks itself on the first pointer/key/touch event, and every play call also
 * resumes the context — so it is safe to call any method at any time; calls made
 * before the first interaction simply no-op instead of throwing.
 *
 * Volume & mute are global (master): gameAudio.setVolume(0.4),
 * gameAudio.toggleMute().
 */

interface Beat {
  ctx: AudioContext;
  out: GainNode;
  now: number;
}

class GameAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private sfxMaster: GainNode | null = null;
  private bgmMaster: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private muted = false; // SFX muted
  private bgmMuted = false; // BGM muted
  private masterMuted = false; // Global user Master mute
  private platformMuted = false; // Global Playground mute
  private paused = false; // True while game is paused / tab blurred
  private masterVolume = 1.0; // global user Master mixer, 0..1
  private volume = 0.6; // base SFX volume, 0..1
  private sfxMixerScale = 0.85; // user SFX slider scale, 0..1
  private bgmVolume = 0.28; // base BGM volume, 0..1
  private bgmMixerScale = 0.85; // user BGM slider scale, 0..1
  private unlockAttached = false;
  private pinkNoiseBuffer: AudioBuffer | null = null;
  private radioBedActive = false;
  private radioBedNodes: {
    src: AudioBufferSourceNode;
    hp: BiquadFilterNode;
    lp: BiquadFilterNode;
    gain: GainNode;
  } | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('playground-mute', (e: Event) => {
        const customEvent = e as CustomEvent<{muted: boolean}>;
        const m = Boolean(customEvent.detail?.muted);
        this.platformMuted = m;
        this.setMuted(m);
        this.syncBgmGain();
      });
      this.attachUnlock();
    }
  }

  // --- Context lifecycle -----------------------------------------------------

  /**
   * Lazily create the AudioContext + DynamicsCompressorNode limiter + master gain.
   * Returns null when Web Audio is unavailable (e.g. during SSR), in which case
   * all play calls become safe no-ops.
   */
  private ensure(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === 'undefined') return null;

    const Ctor =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext})
        .webkitAudioContext;
    if (!Ctor) {
      console.warn('[audio] Web Audio API not supported');
      return null;
    }

    try {
      this.ctx = new Ctor();
      if (typeof this.ctx.createAnalyser === 'function') {
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.78;
        this.analyser.connect(this.ctx.destination);
      }
      const finalDestination: AudioNode = this.analyser ?? this.ctx.destination;

      this.master = this.ctx.createGain();
      this.sfxMaster = this.ctx.createGain();
      const effSfx =
        this.muted || this.masterMuted || this.platformMuted
          ? 0
          : Math.max(0, Math.min(1, this.volume * this.masterVolume * this.sfxMixerScale));
      this.master.gain.setValueAtTime(effSfx, this.ctx.currentTime);
      this.sfxMaster.gain.setValueAtTime(
        this.muted || this.masterMuted || this.platformMuted ? 0 : 1,
        this.ctx.currentTime,
      );

      if (typeof this.ctx.createDynamicsCompressor === 'function') {
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
        this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
        this.compressor.ratio.setValueAtTime(8, this.ctx.currentTime);
        this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
        this.compressor.release.setValueAtTime(0.18, this.ctx.currentTime);
        this.sfxMaster.connect(this.compressor);
        this.compressor.connect(this.master);
      } else {
        this.sfxMaster.connect(this.master);
      }
      this.master.connect(finalDestination);

      this.bgmMaster = this.ctx.createGain();
      const targetBgm =
        this.bgmMuted || this.masterMuted || this.platformMuted
          ? 0
          : Math.max(
              0,
              Math.min(1, this.bgmVolume * this.masterVolume * this.bgmMixerScale),
            );
      this.bgmMaster.gain.setValueAtTime(targetBgm, this.ctx.currentTime);
      this.bgmMaster.connect(finalDestination);

      audioBank.setSfxBusProvider(() => this.getSpatialBus());
      void audioBank.preloadAll(this.ctx);
      this.attachUnlock();
      return this.ctx;
    } catch {
      return null;
    }
  }

  private syncSfxGain() {
    if (!this.ctx || !this.master || !this.sfxMaster || this.ctx.state === 'closed') {
      return;
    }
    const isOff = this.muted || this.masterMuted || this.platformMuted;
    const eff = isOff
      ? 0
      : Math.max(
          0,
          Math.min(1, this.volume * this.masterVolume * this.sfxMixerScale),
        );
    this.master.gain.setValueAtTime(eff, this.ctx.currentTime);
    this.sfxMaster.gain.setValueAtTime(isOff ? 0 : 1, this.ctx.currentTime);
  }

  private syncBgmGain() {
    if (!this.ctx || !this.bgmMaster || this.ctx.state === 'closed') return;
    const targetBgm =
      this.bgmMuted || this.masterMuted || this.platformMuted
        ? 0
        : Math.max(
            0,
            Math.min(1, this.bgmVolume * this.masterVolume * this.bgmMixerScale),
          );
    const now = this.ctx.currentTime;
    this.bgmMaster.gain.cancelScheduledValues(now);
    this.bgmMaster.gain.setValueAtTime(this.bgmMaster.gain.value, now);
    this.bgmMaster.gain.linearRampToValueAtTime(targetBgm, now + 0.06);
  }

  /** Expose the shared Web Audio BGM bus for synthesized adaptive MusicDirector. */
  getMusicBus(): {ctx: AudioContext; out: GainNode; now: number} | null {
    if (this.paused) return null;
    const ctx = this.ensure();
    const out = this.bgmMaster;
    if (!ctx || !out) return null;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    return {ctx, out, now: ctx.currentTime};
  }

  setBgmMuted(muted: boolean) {
    const nextMuted = Boolean(muted);
    if (nextMuted === this.bgmMuted) return;
    this.bgmMuted = nextMuted;
    this.syncBgmGain();
  }

  setBgmVolume(v: number) {
    const nextVol = Math.max(0, Math.min(1, v));
    if (Math.abs(nextVol - this.bgmVolume) < 0.002) return;
    this.bgmVolume = nextVol;
    this.syncBgmGain();
  }

  isBgmMuted(): boolean {
    return this.bgmMuted || this.platformMuted;
  }

  /** True once Web Audio AudioContext is actively running after a user gesture. */
  isAudioUnlocked(): boolean {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  /** Initialize and resume the AudioContext safely on the first user gesture. */
  private attachUnlock() {
    if (typeof window === 'undefined' || this.unlockAttached) return;
    this.unlockAttached = true;
    const unlock = () => {
      try {
        const ctx = this.ensureUnlocked();
        if (ctx && ctx.state === 'running') {
          window.removeEventListener('click', unlock);
          window.removeEventListener('keydown', unlock);
          window.removeEventListener('pointerdown', unlock);
          window.removeEventListener('touchstart', unlock);
        }
      } catch {
        // Ignore browser autoplay restrictions safely
      }
    };
    window.addEventListener('click', unlock, {passive: true});
    window.addEventListener('keydown', unlock, {passive: true});
    window.addEventListener('pointerdown', unlock, {passive: true});
    window.addEventListener('touchstart', unlock, {passive: true});
  }

  /**
   * Ensures the AudioContext is created, resumed (when unpaused), wired to
   * `audioBank`, and preloading all sidearm `.wav` + BGM `AudioBuffer`s.
   */
  ensureUnlocked(): AudioContext | null {
    const ctx = this.ensure();
    if (!ctx) return null;
    audioBank.setSfxBusProvider(() => this.getSpatialBus());
    if (!this.paused && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    void audioBank.preloadAll(ctx);
    return ctx;
  }

  /** Manually resume the context — call from a click handler if needed. */
  resume() {
    if (this.paused) return;
    try {
      this.ensureUnlocked();
    } catch {
      // Ignore autoplay errors
    }
  }

  /** Suspend AudioContext & active looping emitters cleanly while paused. */
  setPaused(paused: boolean) {
    if (this.paused === paused) return;
    this.paused = paused;
    if (paused) {
      this.suspendRadioCarrierBed();
      this.suspendContext();
    } else {
      this.resumeContext();
      this.resumeRadioCarrierBed();
    }
  }

  isPaused(): boolean {
    return this.paused;
  }

  suspendContext() {
    try {
      if (this.ctx && this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => {});
      }
    } catch {
      // Ignore suspend errors
    }
  }

  resumeContext() {
    try {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore resume errors
    }
  }

  /** Expose the shared SFX compressor bus for Spatial FoleyEngine synthesis. */
  getSpatialBus(): Beat | null {
    return this.begin();
  }

  /** Prepare to play a one-shot. Returns null when muted, paused, or unavailable. */
  private begin(): Beat | null {
    if (this.paused) return null;
    const ctx = this.ensure();
    const out = this.sfxMaster;
    if (!ctx || !out || this.muted) return null;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    return {ctx, out, now: ctx.currentTime};
  }

  // --- Master controls -------------------------------------------------------

  /** Set master volume (0..1). Affects SFX. */
  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    this.syncSfxGain();
  }

  setMasterVolume(v: number) {
    this.masterVolume = Math.max(0, Math.min(1, v));
    this.syncSfxGain();
    this.syncBgmGain();
  }

  setSfxMixerScale(v: number) {
    this.sfxMixerScale = Math.max(0, Math.min(1, v));
    this.syncSfxGain();
  }

  setBgmMixerScale(v: number) {
    this.bgmMixerScale = Math.max(0, Math.min(1, v));
    this.syncBgmGain();
  }

  setMasterMuted(muted: boolean) {
    this.masterMuted = muted;
    this.syncSfxGain();
    this.syncBgmGain();
    if (muted) {
      this.stopRadioCarrierBed(false);
    }
  }

  isMasterMuted(): boolean {
    return this.masterMuted || this.platformMuted;
  }

  getAnalyserFrequencyData(out: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this.ctx || this.ctx.state !== 'running') return false;
    this.analyser.getByteFrequencyData(out);
    return true;
  }

  getAnalyserTimeDomainData(out: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this.ctx || this.ctx.state !== 'running') return false;
    this.analyser.getByteTimeDomainData(out);
    return true;
  }

  playTest948Ping() {
    this.resume();
    const wasPaused = this.paused;
    const prevMuted = this.muted;
    const prevMasterMuted = this.masterMuted;
    if (wasPaused) this.paused = false;
    try {
      const b = this.begin();
      if (!b) return;
      this.playRadioSquelchBurst(0.055, 0.11);
      this.blip(b, b.now + 0.04, {
        type: 'sine',
        freq: 1180,
        freqTo: 1480,
        dur: 0.14,
        gain: 0.14,
      });
      this.blip(b, b.now + 0.14, {
        type: 'triangle',
        freq: 948,
        freqTo: 740,
        dur: 0.24,
        gain: 0.09,
      });
    } finally {
      this.paused = wasPaused;
      this.muted = prevMuted;
      this.masterMuted = prevMasterMuted;
    }
  }

  /** Toggle global SFX mute. Returns the new muted state. */
  toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.syncSfxGain();
    if (muted) {
      this.stopRadioCarrierBed(false);
    }
  }

  getMuteState(): boolean {
    return this.muted;
  }

  private getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.pinkNoiseBuffer && this.pinkNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.pinkNoiseBuffer;
    }
    const len = Math.max(1, Math.floor(ctx.sampleRate * 1.5));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      data[i] = Math.max(
        -1,
        Math.min(1, (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11),
      );
      b6 = w * 0.115926;
    }
    this.pinkNoiseBuffer = buf;
    return buf;
  }

  /**
   * 1.8 kHz bandpass-filtered squelch click (45ms open / 55ms close).
   */
  private playRadioSquelchBurst(durSec: number, peakGain = 0.08) {
    const b = this.begin();
    if (!b) return;
    const {ctx, out, now} = b;
    const dur = Math.max(0.02, durSec);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1800, now);
    bp.Q.setValueAtTime(2.6, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peakGain, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start(now);
    src.stop(now + dur + 0.01);

    this.blip(b, now, {
      type: 'triangle',
      freq: 1800,
      freqTo: 620,
      dur: Math.min(0.028, dur),
      gain: 0.03,
    });
  }

  /**
   * Opens a whisper-quiet 300 Hz - 3.2 kHz bandpass-filtered pink-noise
   * walkie-talkie carrier bed (~-32 dB = 0.025 gain) preceded by a crisp
   * 45ms 1.8 kHz radio squelch open click.
   */
  startRadioCarrierBed() {
    if (this.radioBedActive) return;
    const b = this.begin();
    if (!b) return;
    const {ctx, out, now} = b;

    this.playRadioSquelchBurst(0.045, 0.082);

    const src = ctx.createBufferSource();
    src.buffer = this.getPinkNoiseBuffer(ctx);
    src.loop = true;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(300, now);
    hp.Q.setValueAtTime(0.7, now);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3200, now);
    lp.Q.setValueAtTime(0.7, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.025, now + 0.028);

    src.connect(hp);
    hp.connect(lp);
    lp.connect(g);
    g.connect(out);
    src.start(now + 0.015);

    this.radioBedActive = true;
    this.radioBedNodes = {src, hp, lp, gain: g};
  }

  /**
   * Mutes the active walkie-talkie carrier bed cleanly without tearing down
   * an ongoing radio transmission so it can resume seamlessly after unpause.
   */
  suspendRadioCarrierBed() {
    if (!this.radioBedActive || !this.radioBedNodes || !this.ctx) return;
    if (this.ctx.state === 'closed') return;
    const now = this.ctx.currentTime;
    try {
      this.radioBedNodes.gain.gain.cancelScheduledValues(now);
      this.radioBedNodes.gain.gain.setValueAtTime(
        Math.max(0.0001, this.radioBedNodes.gain.gain.value),
        now,
      );
      this.radioBedNodes.gain.gain.linearRampToValueAtTime(0.0001, now + 0.025);
    } catch {
      // Ignore ramp errors
    }
  }

  /**
   * Restores the walkie-talkie carrier bed gain if a radio utterance is still active.
   */
  resumeRadioCarrierBed() {
    if (
      !this.radioBedActive ||
      !this.radioBedNodes ||
      !this.ctx ||
      this.muted ||
      this.paused
    ) {
      return;
    }
    if (this.ctx.state === 'closed') return;
    const now = this.ctx.currentTime;
    try {
      this.radioBedNodes.gain.gain.cancelScheduledValues(now);
      this.radioBedNodes.gain.gain.setValueAtTime(
        Math.max(0.0001, this.radioBedNodes.gain.gain.value),
        now,
      );
      this.radioBedNodes.gain.gain.linearRampToValueAtTime(0.025, now + 0.03);
    } catch {
      // Ignore ramp errors
    }
  }

  /**
   * Stops the walkie-talkie carrier bed and plays a clean 55ms 1.8 kHz
   * squelch-off click when closing an active transmission.
   */
  stopRadioCarrierBed(playSquelchOff = true) {
    const wasActive = this.radioBedActive;
    const nodes = this.radioBedNodes;
    this.radioBedActive = false;
    this.radioBedNodes = null;

    if (nodes && this.ctx && this.ctx.state !== 'closed') {
      const now = this.ctx.currentTime;
      try {
        nodes.gain.gain.cancelScheduledValues(now);
        nodes.gain.gain.setValueAtTime(
          Math.max(0.0001, nodes.gain.gain.value),
          now,
        );
        nodes.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
        nodes.src.stop(now + 0.025);
        window.setTimeout(() => {
          try {
            nodes.src.disconnect();
            nodes.hp.disconnect();
            nodes.lp.disconnect();
            nodes.gain.disconnect();
          } catch {
            // Ignore cleanup errors
          }
        }, 45);
      } catch {
        // Ignore already stopped
      }
    }

    if (wasActive && playSquelchOff) {
      this.playRadioSquelchBurst(0.055, 0.078);
    }
  }

  // --- Synthesis helpers -----------------------------------------------------

  /** Schedule one enveloped oscillator. */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private blip(
    b: Beat,
    at: number,
    o: {
      freq: number;
      freqTo?: number;
      dur: number;
      type?: OscillatorType;
      gain?: number;
      glide?: 'exp' | 'lin';
    },
  ) {
    const {ctx, out} = b;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = o.type ?? 'square';
    osc.frequency.setValueAtTime(o.freq, at);
    if (o.freqTo !== undefined) {
      if ((o.glide ?? 'exp') === 'lin') {
        osc.frequency.linearRampToValueAtTime(o.freqTo, at + o.dur);
      } else {
        // Exponential ramps cannot target 0.
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(1, o.freqTo),
          at + o.dur,
        );
      }
    }

    const peak = o.gain ?? 0.15;
    g.gain.setValueAtTime(peak, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + o.dur);

    osc.connect(g);
    g.connect(out);
    osc.start(at);
    osc.stop(at + o.dur + 0.02);
  }

  /** Schedule a filtered white-noise burst (impacts, explosions). */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private noiseBurst(
    b: Beat,
    at: number,
    o: {dur: number; gain?: number; from?: number; to?: number},
  ) {
    const {ctx, out} = b;
    const len = Math.max(1, Math.floor(ctx.sampleRate * o.dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(o.from ?? 1000, at);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(1, o.to ?? 80),
      at + o.dur,
    );

    const g = ctx.createGain();
    g.gain.setValueAtTime(o.gain ?? 0.18, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + o.dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(out);
    src.start(at);
    src.stop(at + o.dur);
  }

  /** Small random multiplier so rapid-fire sounds don't feel robotic. */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private vary(amount = 0.05): number {
    return 1 + (Math.random() * 2 - 1) * amount;
  }

  // --- Sound effects ---------------------------------------------------------

  /** Generic one-shot tone — escape hatch for custom blips. */
  playTone(o: {
    type?: OscillatorType;
    freq: number;
    freqTo?: number;
    dur?: number;
    gain?: number;
  }) {
    const b = this.begin();
    if (!b) return;
    this.blip(b, b.now, {
      type: o.type,
      freq: o.freq,
      freqTo: o.freqTo,
      dur: o.dur ?? 0.15,
      gain: o.gain,
    });
  }

  // INSERT_SFX_HERE
  playFieldCraftTick(step: 'cap' | 'brass' | 'chem') {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.06);
    if (step === 'cap') {
      // Tactile bottle cap twist (ratchet torque + plastic creak)
      this.blip(b, b.now, {
        type: 'triangle',
        freq: 920 * v,
        freqTo: 1520 * v,
        dur: 0.036,
        gain: 0.08,
      });
      this.blip(b, b.now + 0.045, {
        type: 'triangle',
        freq: 1180 * v,
        freqTo: 1740 * v,
        dur: 0.028,
        gain: 0.06,
      });
      this.noiseBurst(b, b.now + 0.015, {
        dur: 0.04,
        gain: 0.045,
        from: 2600 * v,
        to: 980 * v,
      });
    } else if (step === 'brass') {
      // Metallic brass casing / Scrap Metal clink
      this.blip(b, b.now, {
        type: 'sine',
        freq: 3150 * v,
        freqTo: 2740 * v,
        dur: 0.06,
        gain: 0.06,
      });
      this.blip(b, b.now + 0.038, {
        type: 'sine',
        freq: 4180 * v,
        freqTo: 3680 * v,
        dur: 0.055,
        gain: 0.045,
      });
    } else {
      // Liquid pour hiss (Chem Fluid) + micro-bubbles
      this.noiseBurst(b, b.now, {
        dur: 0.14,
        gain: 0.075,
        from: 4200 * v,
        to: 1650 * v,
      });
      this.blip(b, b.now + 0.02, {
        type: 'sine',
        freq: 460 * v,
        freqTo: 780 * v,
        dur: 0.04,
        gain: 0.035,
      });
      this.blip(b, b.now + 0.085, {
        type: 'sine',
        freq: 540 * v,
        freqTo: 920 * v,
        dur: 0.038,
        gain: 0.032,
      });
    }
  }

  playFieldCraftComplete() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.02);
    // Crisp low-key completion chime
    this.blip(b, b.now, {
      type: 'triangle',
      freq: 523.25 * v,
      dur: 0.11,
      gain: 0.075,
    });
    this.blip(b, b.now + 0.065, {
      type: 'sine',
      freq: 659.25 * v,
      dur: 0.13,
      gain: 0.07,
    });
    this.blip(b, b.now + 0.13, {
      type: 'sine',
      freq: 783.99 * v,
      dur: 0.2,
      gain: 0.085,
    });
  }

  playShockSnareDeploy() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.04);
    this.blip(b, b.now, {
      type: 'square',
      freq: 1420 * v,
      freqTo: 620 * v,
      dur: 0.045,
      gain: 0.08,
    });
    this.blip(b, b.now + 0.05, {
      type: 'sine',
      freq: 980 * v,
      freqTo: 1860 * v,
      dur: 0.07,
      gain: 0.065,
    });
  }

  playGeneralShieldPickup() {
    const b = this.begin();
    if (!b) return;
    this.blip(b, b.now, {
      type: 'sine',
      freq: 220,
      freqTo: 880,
      dur: 0.35,
      gain: 0.15,
    });
    this.blip(b, b.now, {
      type: 'sine',
      freq: 330,
      freqTo: 1320,
      dur: 0.35,
      gain: 0.15,
    });
  }

  playArcadeLaser() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    const dur = 0.2;
    const osc = b.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1800 * v, b.now);
    osc.frequency.exponentialRampToValueAtTime(80 * v, b.now + dur);
    const filter = b.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 5;
    filter.frequency.setValueAtTime(2000 * v, b.now);
    filter.frequency.exponentialRampToValueAtTime(100 * v, b.now + dur);
    const gain = b.ctx.createGain();
    gain.gain.setValueAtTime(0.12, b.now);
    gain.gain.exponentialRampToValueAtTime(0.0001, b.now + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(b.out);
    osc.start(b.now);
    osc.stop(b.now + dur);
  }

  playChiptuneExplosion() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    this.noiseBurst(b, b.now, {dur: 0.4, gain: 0.2, from: 1000, to: 100});
    this.blip(b, b.now, {
      type: 'triangle',
      freq: 160 * v,
      freqTo: 30 * v,
      dur: 0.35,
      gain: 0.25,
    });
  }

  playFootstepWood() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    this.blip(b, b.now, {
      type: 'triangle',
      freq: 180 * v,
      freqTo: 60 * v,
      dur: 0.09,
      gain: 0.1,
    });
    this.noiseBurst(b, b.now, {dur: 0.04, gain: 0.05, from: 800, to: 300});
  }

  /**
   * 9mm Tactical Pistol (Un-Suppressed): Sharp 180ms transient crack + 140Hz punch + metallic slide snap.
   * Floor shell-casing bounce is triggered separately via `foleyEngine.playShellCasingBounce`.
   */
  playPistol9mmFire() {
    const b = this.begin();
    if (!b) return;
    if (audioBank.playSfx('SFX_PISTOL_9MM_FIRE', {rateJitter: 0.03})) {
      return;
    }
    const v = this.vary(0.04);
    this.noiseBurst(b, b.now, {
      dur: 0.18,
      gain: 0.24,
      from: 5800 * v,
      to: 840 * v,
    });
    this.blip(b, b.now, {
      type: 'triangle',
      freq: 145 * v,
      freqTo: 42 * v,
      dur: 0.12,
      gain: 0.23,
    });
    // Crisp metallic slide snap (no baked-in casing bounce)
    this.blip(b, b.now + 0.038, {
      type: 'square',
      freq: 2420 * v,
      freqTo: 1120 * v,
      dur: 0.028,
      gain: 0.068,
    });
  }

  /** .38 Special Revolver: Heavy booming low-end cannon punch + lingering metallic cylinder ring */
  playRevolver38Fire() {
    const b = this.begin();
    if (!b) return;
    if (audioBank.playSfx('SFX_REVOLVER_38_FIRE', {rateJitter: 0.03})) {
      return;
    }
    const v = this.vary(0.03);
    this.blip(b, b.now, {
      type: 'sine',
      freq: 155 * v,
      freqTo: 28 * v,
      dur: 0.24,
      gain: 0.28,
    });
    this.noiseBurst(b, b.now, {
      dur: 0.16,
      gain: 0.21,
      from: 3400 * v,
      to: 310 * v,
    });
    // Lingering metallic chamber ring
    this.blip(b, b.now + 0.04, {
      type: 'sine',
      freq: 740 * v,
      freqTo: 690 * v,
      dur: 0.28,
      gain: 0.052,
    });
    this.blip(b, b.now + 0.055, {
      type: 'triangle',
      freq: 1380 * v,
      freqTo: 1210 * v,
      dur: 0.22,
      gain: 0.034,
    });
  }

  /** Compact SMG (`SFX_SMG_FIRE` pre-rendered WAV, zero oscillator beeps) */
  playSmgBurstFire() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_SMG_FIRE', {rateJitter: 0.03});
  }

  /** Pump-Action Riot Shotgun Blast (`SFX_SHOTGUN_FIRE` pre-rendered WAV) */
  playShotgunBlastAndRack() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_SHOTGUN_FIRE', {rateJitter: 0.03});
  }

  /** Shotgun Pump-Action Rack (`SFX_SHOTGUN_PUMP` pre-rendered WAV) */
  playShotgunPump() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_SHOTGUN_PUMP', {rateJitter: 0.03});
  }

  /** Heavy .44 Magnum (`SFX_MAGNUM_44_FIRE` pre-rendered WAV) */
  playMagnum44Thunder() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_MAGNUM_44_FIRE', {rateJitter: 0.03});
  }

  /** Cryo-Rifle (`SFX_CRYO_FIRE` pre-rendered WAV, zero oscillator beeps) */
  playCryoRifleShot() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_CRYO_FIRE', {rateJitter: 0.03});
  }

  /** Empty magazine crisp hollow metal trigger click */
  playDryFireClick() {
    const b = this.begin();
    if (!b) return;
    if (audioBank.playSfx('SFX_SIDEARM_DRYFIRE', {rateJitter: 0.03})) {
      return;
    }
    const v = this.vary(0.05);
    this.blip(b, b.now, {
      type: 'triangle',
      freq: 1680 * v,
      freqTo: 790 * v,
      dur: 0.028,
      gain: 0.11,
    });
    this.blip(b, b.now + 0.012, {
      type: 'sine',
      freq: 2560 * v,
      freqTo: 1840 * v,
      dur: 0.024,
      gain: 0.06,
    });
    this.noiseBurst(b, b.now, {
      dur: 0.02,
      gain: 0.045,
      from: 3400 * v,
      to: 1200 * v,
    });
  }

  /** Sidearm [R] reload mechanical snap & slide release */
  playSidearmReload() {
    const b = this.begin();
    if (!b) return;
    if (audioBank.playSfx('SFX_SIDEARM_RELOAD', {rateJitter: 0.03})) {
      return;
    }
    this.playCrispClick();
  }

  /** Rotary Grenade Launcher: Hollow 40mm barrel THUMP + propellant hiss */
  playGrenadeLauncherThump() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.04);
    this.blip(b, b.now, {
      type: 'sine',
      freq: 195 * v,
      freqTo: 48 * v,
      dur: 0.19,
      gain: 0.26,
    });
    this.blip(b, b.now + 0.02, {
      type: 'triangle',
      freq: 310 * v,
      freqTo: 95 * v,
      dur: 0.15,
      gain: 0.14,
    });
    this.noiseBurst(b, b.now, {
      dur: 0.12,
      gain: 0.11,
      from: 2100 * v,
      to: 420 * v,
    });
  }

  /** Armored Riot-Husk frontal shield metallic ricochet clang (`SFX_ARMOR_RICOCHET` WAV) */
  playArmorRicochetClang() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_ARMOR_RICOCHET', {rateJitter: 0.03});
  }

  /** Armored Riot-Husk ballistic plate / visor shatter */
  playArmorShatterCrunch() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.04);
    this.noiseBurst(b, b.now, {
      dur: 0.22,
      gain: 0.2,
      from: 4800 * v,
      to: 320 * v,
    });
    this.blip(b, b.now, {
      type: 'sawtooth',
      freq: 320 * v,
      freqTo: 65 * v,
      dur: 0.22,
      gain: 0.18,
    });
    this.blip(b, b.now + 0.05, {
      type: 'sine',
      freq: 2450 * v,
      freqTo: 980 * v,
      dur: 0.16,
      gain: 0.08,
    });
  }

  /** Blind Crawler echolocation clicks or dissonant pounce shriek (pre-rendered WAV) */
  playCrawlerClickScreech(isPounce = false) {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx(
      isPounce ? 'SFX_STALKER_SHRIEK' : 'SFX_CRAWLER_CHITTER',
      {
        rateJitter: 0.04,
        pitchScale: isPounce ? 1.0 : 1.18,
        gain: 0.86,
      },
    );
  }

  /** The Bio-Warden heavy echoing trenchcoat bootstep thud (audible across adjacent rooms) */
  playBioWardenBootstep(loudness = 1.0) {
    const b = this.begin();
    if (!b) return;
    const g = Math.max(0.04, Math.min(1.0, loudness));
    const v = this.vary(0.03);
    this.blip(b, b.now, {
      type: 'sine',
      freq: 84 * v,
      freqTo: 26 * v,
      dur: 0.22,
      gain: 0.24 * g,
    });
    this.noiseBurst(b, b.now, {
      dur: 0.11,
      gain: 0.1 * g,
      from: 520 * v,
      to: 90 * v,
    });
  }

  /** Emergency Flashbang concussive pop + high stun shimmer */
  playFlashbangDetonate() {
    const b = this.begin();
    if (!b) return;
    this.noiseBurst(b, b.now, {
      dur: 0.24,
      gain: 0.24,
      from: 7200,
      to: 900,
    });
    this.blip(b, b.now, {
      type: 'sine',
      freq: 2480,
      freqTo: 1960,
      dur: 0.45,
      gain: 0.09,
    });
  }

  /** Shrapnel Grenade heavy concussive blast (`SFX_GRENADE_BLAST` pre-rendered WAV) */
  playFragExplosion() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_GRENADE_BLAST', {rateJitter: 0.03});
  }

  /** Shock-Wire Snare tripwire snap & HV discharge (`SFX_SNARE_SNAP` pre-rendered WAV) */
  playShockSnareSnap() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_SNARE_SNAP', {rateJitter: 0.03});
  }

  /** Antiseptic bio-mist aerosol heal spray & soothing chime (`SFX_HEAL_SPRAY` pre-rendered WAV) */
  playHealSpray() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_HEAL_SPRAY', {rateJitter: 0.03});
  }

  /** Pressurized Red Steam Valve scalding jet blast */
  playSteamValveBlast() {
    const b = this.begin();
    if (!b) return;
    this.blip(b, b.now, {
      type: 'triangle',
      freq: 620,
      freqTo: 280,
      dur: 0.12,
      gain: 0.14,
    });
    this.noiseBurst(b, b.now + 0.03, {
      dur: 0.55,
      gain: 0.2,
      from: 5800,
      to: 1400,
    });
  }

  /** Cryo-Cooling Vent liquid-nitrogen flash-freeze blast (`SFX_BOSS_CRYO_VENT` WAV) */
  playCryoVentFreeze() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_BOSS_CRYO_VENT', {rateJitter: 0.03});
  }

  /** Multi-phase Boss roar & phase shift (`SFX_BOSS_WARDEN_ROAR` WAV) */
  playBossRoar() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_BOSS_WARDEN_ROAR', {rateJitter: 0.03});
  }

  /** Ceiling Emergency Railgun electromagnetic charge & obliteration beam */
  playRailgunObliterate() {
    const b = this.begin();
    if (!b) return;
    this.blip(b, b.now, {
      type: 'sawtooth',
      freq: 220,
      freqTo: 1760,
      dur: 0.26,
      gain: 0.16,
      glide: 'lin',
    });
    this.blip(b, b.now + 0.24, {
      type: 'sine',
      freq: 180,
      freqTo: 24,
      dur: 0.68,
      gain: 0.34,
    });
    this.noiseBurst(b, b.now + 0.24, {
      dur: 0.62,
      gain: 0.28,
      from: 6800,
      to: 140,
    });
  }

  /** Combat Knife: Fast steel blade air-slice (`SFX_KNIFE_SLASH` WAV) */
  playCombatKnifeSlash() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_KNIFE_SLASH', {rateJitter: 0.03});
  }

  /** Combat Knife visceral flesh slash impact (`SFX_KNIFE_HIT` WAV) */
  playKnifeFleshImpact() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_KNIFE_HIT', {rateJitter: 0.03});
  }

  /** Wooden Crate crisp splinter crunch */
  playCrateSplinterCrunch() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.06);
    this.noiseBurst(b, b.now, {
      dur: 0.14,
      gain: 0.16,
      from: 2400 * v,
      to: 280 * v,
    });
    this.blip(b, b.now, {
      type: 'square',
      freq: 210 * v,
      freqTo: 70 * v,
      dur: 0.09,
      gain: 0.1,
    });
    this.blip(b, b.now + 0.045, {
      type: 'triangle',
      freq: 340 * v,
      freqTo: 110 * v,
      dur: 0.08,
      gain: 0.09,
    });
  }

  /** Arc Stun Baton: Pre-rendered swing (`SFX_BATON_SWING`) or HV plasma shock (`SFX_BATON_SHOCK`) */
  playStunBatonArc(hitEnemy = false) {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx(hitEnemy ? 'SFX_BATON_SHOCK' : 'SFX_BATON_SWING', {
      rateJitter: 0.03,
    });
  }

  /** Firearm bullet flesh impact (`SFX_HIT_FLESH_LIGHT` WAV, ±4% jitter) */
  playBulletFleshImpact(heavy = false) {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx(heavy ? 'SFX_HIT_FLESH_HEAVY' : 'SFX_HIT_FLESH_LIGHT', {
      rateJitter: 0.04,
      gain: 0.9,
    });
  }

  /** Enemy proximity low throat rasp in shadow (`SFX_SHAMBLER_GROAN` WAV) */
  playHuskShadowRasp() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_SHAMBLER_GROAN', {
      rateJitter: 0.04,
      gain: 0.62,
    });
  }

  /** Enemy sharp snarl/screech when caught in flashlight beam (`SFX_STALKER_SHRIEK` WAV) */
  playHuskFlashlightScreech() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_STALKER_SHRIEK', {
      rateJitter: 0.04,
      gain: 0.86,
    });
  }

  /** Enemy heavy lunging roar/hiss right before striking (`SFX_SHAMBLER_GROAN` WAV) */
  playHuskLungeRoar() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_SHAMBLER_GROAN', {
      rateJitter: 0.04,
      pitchScale: 1.08,
      gain: 0.88,
    });
  }

  /** Visceral claw/bite grapple impact thud (`SFX_ENEMY_BITE_GRAB` WAV, ±4% jitter) */
  playHuskClawBiteImpact() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_ENEMY_BITE_GRAB', {
      rateJitter: 0.04,
      gain: 0.92,
    });
  }

  /** Acid Spitter sizzling acid spit & caustic puddle hiss (`SFX_ACID_SPLAT` WAV) */
  playAcidSpitSizzle(isImpact = false) {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_ACID_SPLAT', {
      rateJitter: 0.04,
      gain: isImpact ? 0.88 : 0.72,
    });
  }

  /** Bone-crunch / snap when enemy is staggered (`SFX_ENEMY_STAGGER`) or defeated (`SFX_SHAMBLER_DIE`) */
  playHuskBoneStaggerDefeat(isFatal = false) {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx(isFatal ? 'SFX_SHAMBLER_DIE' : 'SFX_ENEMY_STAGGER', {
      rateJitter: 0.04,
      gain: 0.9,
    });
  }

  /** Heavier Caution/Danger limping footstep (`SFX_STEP_TILE_1F` WAV) */
  playFootstepHeavy(isLimping = false) {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_STEP_TILE_1F', {
      rateJitter: 0.04,
      gain: isLimping ? 0.72 : 0.58,
    });
  }

  /** Rhythmic DANGER (<25% HP) muffled lub-dub heartbeat (`SFX_HEARTBEAT_DANGER` WAV) */
  playDangerHeartbeatAndGasp() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_HEARTBEAT_DANGER', {
      rateJitter: 0.02,
      gain: 0.52,
    });
  }

  /** Heavy metallic elevator hoist rumble + cable clank + arrival chime for B1 Lift Recall */
  playElevatorHoistRumble() {
    const b = this.begin();
    if (!b) return;
    this.blip(b, b.now, {
      type: 'sawtooth',
      freq: 52,
      freqTo: 78,
      dur: 1.35,
      gain: 0.14,
      glide: 'lin',
    });
    this.noiseBurst(b, b.now, {
      dur: 1.25,
      gain: 0.14,
      from: 420,
      to: 160,
    });
    this.blip(b, b.now + 0.55, {
      type: 'square',
      freq: 340,
      freqTo: 180,
      dur: 0.08,
      gain: 0.09,
    });
    this.blip(b, b.now + 1.15, {
      type: 'sine',
      freq: 140,
      freqTo: 42,
      dur: 0.24,
      gain: 0.22,
    });
    this.blip(b, b.now + 1.25, {
      type: 'sine',
      freq: 880,
      freqTo: 1174.66,
      dur: 0.25,
      gain: 0.08,
    });
  }

  /** Generator / Bio-Reactor power-up turbine hum */
  playGeneratorPowerUp() {
    const b = this.begin();
    if (!b) return;
    this.blip(b, b.now, {
      type: 'sawtooth',
      freq: 55,
      freqTo: 165,
      dur: 0.55,
      gain: 0.12,
      glide: 'lin',
    });
    this.blip(b, b.now + 0.18, {
      type: 'sine',
      freq: 110,
      freqTo: 330,
      dur: 0.45,
      gain: 0.1,
      glide: 'lin',
    });
  }

  /** 0.6s Slow-Motion Death Transition: Final heartbeat thud + sharp continuous ECG flatline tone */
  playDeathFlatlineTransition() {
    const b = this.begin();
    if (!b) return;
    // Final heavy cardiac thud
    this.blip(b, b.now, {
      type: 'sine',
      freq: 72,
      freqTo: 26,
      dur: 0.22,
      gain: 0.24,
    });
    this.blip(b, b.now + 0.14, {
      type: 'triangle',
      freq: 110,
      freqTo: 30,
      dur: 0.48,
      gain: 0.16,
    });
    // Sharp clinical ECG flatline continuous monitor tone (988 Hz B5)
    const osc = b.ctx.createOscillator();
    const g = b.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(987.77, b.now + 0.08);
    g.gain.setValueAtTime(0.0001, b.now + 0.08);
    g.gain.linearRampToValueAtTime(0.13, b.now + 0.12);
    g.gain.setValueAtTime(0.12, b.now + 0.62);
    g.gain.exponentialRampToValueAtTime(0.0001, b.now + 1.35);
    osc.connect(g);
    g.connect(b.out);
    osc.start(b.now + 0.08);
    osc.stop(b.now + 1.38);

    // Subtle upper medical monitor harmonic
    this.blip(b, b.now + 0.1, {
      type: 'triangle',
      freq: 1975.5,
      dur: 0.85,
      gain: 0.025,
    });
  }

  /** B1-05 Airlock Rescue: Heavy pressurized bulkhead release (`SFX_DOOR_OPEN` WAV) */
  playAirlockPressureRelease() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_DOOR_OPEN', {rateJitter: 0.03});
  }

  /** Wet boot scuff on damp concrete floor */
  playWetBootScuff() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.06);
    this.noiseBurst(b, b.now, {
      dur: 0.11,
      gain: 0.095,
      from: 1850 * v,
      to: 420 * v,
    });
    this.blip(b, b.now + 0.015, {
      type: 'triangle',
      freq: 150 * v,
      freqTo: 65 * v,
      dur: 0.08,
      gain: 0.085,
    });
  }

  /** B2-14 Pre-Elevator Pact: Deep hydraulic elevator cable tension groan */
  playCableTensionGroan() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.03);
    this.blip(b, b.now, {
      type: 'sawtooth',
      freq: 56 * v,
      freqTo: 42 * v,
      dur: 0.95,
      gain: 0.17,
      glide: 'lin',
    });
    this.blip(b, b.now + 0.08, {
      type: 'triangle',
      freq: 82 * v,
      freqTo: 64 * v,
      dur: 0.85,
      gain: 0.16,
      glide: 'lin',
    });
    this.noiseBurst(b, b.now + 0.18, {
      dur: 0.52,
      gain: 0.07,
      from: 420 * v,
      to: 120 * v,
    });
  }

  /** Dropped tactical flashlight metallic clatter + crisp lens glass shatter */
  playFlashlightShatterClatter() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.04);
    // Metallic cylinder floor bounces
    this.blip(b, b.now, {
      type: 'triangle',
      freq: 520 * v,
      freqTo: 260 * v,
      dur: 0.055,
      gain: 0.09,
    });
    this.blip(b, b.now + 0.11, {
      type: 'triangle',
      freq: 610 * v,
      freqTo: 320 * v,
      dur: 0.045,
      gain: 0.075,
    });
    // Glass lens crack & crystalline shatter burst
    this.noiseBurst(b, b.now + 0.18, {
      dur: 0.19,
      gain: 0.15,
      from: 6800 * v,
      to: 1650 * v,
    });
    const shards = [2950, 3840, 4720, 5680];
    shards.forEach((f, idx) => {
      this.blip(b, b.now + 0.18 + idx * 0.024, {
        type: 'sine',
        freq: f * v,
        freqTo: f * 0.84 * v,
        dur: 0.11,
        gain: 0.04,
      });
    });
  }

  /** Crisp tactical radio static squelch for final overwatch/AI transmission */
  playRadioStaticSquelch() {
    const b = this.begin();
    if (!b) return;
    this.noiseBurst(b, b.now, {
      dur: 0.09,
      gain: 0.085,
      from: 3800,
      to: 920,
    });
    this.blip(b, b.now + 0.02, {
      type: 'sawtooth',
      freq: 1680,
      freqTo: 540,
      dur: 0.05,
      gain: 0.04,
    });
  }

  /**
   * Subtle bandpass-filtered radio static bed + squelch impulse for the 3.2s defeat radio call.
   */
  playDefeatRadioStaticBed(durationSec = 1.2) {
    const b = this.begin();
    if (!b) return;
    const {ctx, out, now} = b;
    const dur = Math.max(0.25, durationSec);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (Math.random() < 0.08 ? 1.0 : 0.45);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1950, now);
    bp.Q.value = 1.6;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.036, now + 0.04);
    g.gain.setValueAtTime(0.03, now + Math.max(0.05, dur - 0.12));
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  /**
   * Hazard-specific dual Web Audio foley chains synchronized across the 3.2-second
   * slow-motion defeat sequence (`HUSK` / `ARMORED_HUSK`, `SPITTER_ACID`,
   * `BLIND_CRAWLER`, `BIO_WARDEN` / `APEX_BIO_WARDEN`).
   */
  playDefeatHazardFoley(
    hazard:
      | 'HUSK'
      | 'ARMORED_HUSK'
      | 'SPITTER_ACID'
      | 'BLIND_CRAWLER'
      | 'BIO_WARDEN'
      | 'APEX_BIO_WARDEN'
      | 'ZERO_HOUR',
  ) {
    const b = this.begin();
    if (!b) return;
    const {ctx, out, now} = b;
    const v = this.vary(0.04);

    if (hazard === 'HUSK' || hazard === 'ARMORED_HUSK') {
      // 1. Low Bio-Husk vocal formant growl (0.04s)
      const growlOsc = ctx.createOscillator();
      growlOsc.type = 'sawtooth';
      growlOsc.frequency.setValueAtTime(118 * v, now + 0.04);
      growlOsc.frequency.exponentialRampToValueAtTime(58 * v, now + 0.68);
      const formant1 = ctx.createBiquadFilter();
      formant1.type = 'bandpass';
      formant1.frequency.setValueAtTime(340 * v, now + 0.04);
      formant1.frequency.exponentialRampToValueAtTime(190 * v, now + 0.68);
      formant1.Q.value = 3.2;
      const growlGain = ctx.createGain();
      growlGain.gain.setValueAtTime(0.001, now + 0.04);
      growlGain.gain.linearRampToValueAtTime(0.18, now + 0.12);
      growlGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      growlOsc.connect(formant1);
      formant1.connect(growlGain);
      growlGain.connect(out);
      growlOsc.start(now + 0.04);
      growlOsc.stop(now + 0.75);

      this.noiseBurst(b, now + 0.06, {
        dur: 0.45,
        gain: 0.12,
        from: 950 * v,
        to: 160 * v,
      });

      if (hazard === 'ARMORED_HUSK') {
        this.blip(b, now + 0.12, {
          type: 'square',
          freq: 170 * v,
          freqTo: 42 * v,
          dur: 0.24,
          gain: 0.18,
        });
      }

      // 2. Heavy tactical gear thud on collapse (0.82s)
      this.blip(b, now + 0.82, {
        type: 'sine',
        freq: 98 * v,
        freqTo: 26 * v,
        dur: 0.28,
        gain: 0.26,
      });
      this.noiseBurst(b, now + 0.82, {
        dur: 0.22,
        gain: 0.18,
        from: 1200 * v,
        to: 95 * v,
      });

      // 3. Sidearm metallic clatter on floor tile (1.12s - 1.32s)
      [
        {dt: 1.12, f: 2480, g: 0.095},
        {dt: 1.21, f: 3140, g: 0.075},
        {dt: 1.29, f: 1860, g: 0.06},
      ].forEach((c) => {
        this.blip(b, now + c.dt, {
          type: 'triangle',
          freq: c.f * v,
          freqTo: c.f * 0.72 * v,
          dur: 0.075,
          gain: c.g,
        });
      });
      this.noiseBurst(b, now + 1.12, {
        dur: 0.09,
        gain: 0.07,
        from: 4200 * v,
        to: 1400 * v,
      });

      // 4. Intermittent flashlight bulb flicker buzz (1.55s & 2.30s)
      [1.55, 2.3].forEach((at) => {
        this.blip(b, now + at, {
          type: 'sawtooth',
          freq: 120,
          freqTo: 62,
          dur: 0.14,
          gain: 0.048,
        });
        this.noiseBurst(b, now + at + 0.02, {
          dur: 0.06,
          gain: 0.045,
          from: 4800,
          to: 1600,
        });
      });
      return;
    }

    if (hazard === 'SPITTER_ACID') {
      // 1. Pressurized chemical acid hiss (0.04s)
      this.noiseBurst(b, now + 0.04, {
        dur: 0.85,
        gain: 0.16,
        from: 6200 * v,
        to: 1400 * v,
      });
      for (let i = 0; i < 5; i++) {
        this.blip(b, now + 0.08 + i * 0.14, {
          type: 'sine',
          freq: (640 - i * 55) * v,
          freqTo: 220 * v,
          dur: 0.11,
          gain: 0.06,
        });
      }

      // 2. Short strained exhale impulse (0.58s)
      this.noiseBurst(b, now + 0.58, {
        dur: 0.28,
        gain: 0.11,
        from: 740 * v,
        to: 210 * v,
      });
      this.blip(b, now + 0.58, {
        type: 'triangle',
        freq: 148 * v,
        freqTo: 72 * v,
        dur: 0.24,
        gain: 0.09,
      });

      // 3. Static interference crackle (1.28s & 2.15s)
      [1.28, 2.15].forEach((at) => {
        this.noiseBurst(b, now + at, {
          dur: 0.19,
          gain: 0.13,
          from: 6800,
          to: 640,
        });
        this.blip(b, now + at + 0.03, {
          type: 'square',
          freq: 1580 * v,
          freqTo: 420 * v,
          dur: 0.07,
          gain: 0.055,
        });
      });
      return;
    }

    if (hazard === 'BLIND_CRAWLER') {
      // 1. High-frequency stereo click-chitter (2.4 kHz) (0.04s - 0.36s)
      const clicks = [0.04, 0.1, 0.16, 0.23, 0.31];
      clicks.forEach((dt, idx) => {
        const at = now + dt;
        const panVal = idx % 2 === 0 ? -0.68 : 0.68;
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime((2350 + (idx % 3) * 110) * v, at);
        osc.frequency.exponentialRampToValueAtTime(1120 * v, at + 0.032);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.085, at);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 0.036);
        if (typeof ctx.createStereoPanner === 'function') {
          const pan = ctx.createStereoPanner();
          pan.pan.setValueAtTime(panVal, at);
          osc.connect(g);
          g.connect(pan);
          pan.connect(out);
        } else {
          osc.connect(g);
          g.connect(out);
        }
        osc.start(at);
        osc.stop(at + 0.045);
      });

      // 2. Heavy pounce impact thud (0.54s)
      this.blip(b, now + 0.54, {
        type: 'sine',
        freq: 142 * v,
        freqTo: 26 * v,
        dur: 0.32,
        gain: 0.28,
      });
      this.noiseBurst(b, now + 0.54, {
        dur: 0.22,
        gain: 0.2,
        from: 2100 * v,
        to: 110 * v,
      });

      // 3. Electrical spark pop as flashlight shorts into blackness (0.68s & 0.96s)
      [0.68, 0.96].forEach((at) => {
        this.noiseBurst(b, now + at, {
          dur: 0.12,
          gain: 0.16,
          from: 7400,
          to: 1500,
        });
        this.blip(b, now + at, {
          type: 'sawtooth',
          freq: 2640 * v,
          freqTo: 320 * v,
          dur: 0.14,
          gain: 0.08,
        });
      });
      return;
    }

    // BIO_WARDEN / APEX_BIO_WARDEN:
    // 1. Sub-bass chest roar (48 Hz) (0.04s)
    this.blip(b, now + 0.04, {
      type: 'sine',
      freq: 48 * v,
      freqTo: 28 * v,
      dur: 0.68,
      gain: 0.3,
    });
    this.blip(b, now + 0.06, {
      type: 'sawtooth',
      freq: 64 * v,
      freqTo: 36 * v,
      dur: 0.58,
      gain: 0.14,
    });

    // 2. Heavy steel chain rattle (0.24s)
    [0.24, 0.3, 0.37, 0.43].forEach((dt, idx) => {
      this.blip(b, now + dt, {
        type: 'square',
        freq: (2150 + idx * 420) * v,
        freqTo: 1380 * v,
        dur: 0.048,
        gain: 0.065,
      });
    });
    this.noiseBurst(b, now + 0.24, {
      dur: 0.24,
      gain: 0.12,
      from: 5200,
      to: 1600,
    });

    // 3. Seismic floor slam (0.48s)
    this.blip(b, now + 0.48, {
      type: 'sine',
      freq: 56 * v,
      freqTo: 20 * v,
      dur: 0.46,
      gain: 0.34,
    });
    this.noiseBurst(b, now + 0.48, {
      dur: 0.38,
      gain: 0.22,
      from: 1800,
      to: 80,
    });

    // 4. Sustained 94.8 MHz flatline carrier tone (1.55s -> 3.18s)
    const flatOsc = ctx.createOscillator();
    const flatGain = ctx.createGain();
    flatOsc.type = 'sine';
    flatOsc.frequency.setValueAtTime(987.77, now + 1.55);
    flatGain.gain.setValueAtTime(0.0001, now + 1.55);
    flatGain.gain.linearRampToValueAtTime(0.11, now + 1.65);
    flatGain.gain.setValueAtTime(0.1, now + 2.9);
    flatGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.18);
    flatOsc.connect(flatGain);
    flatGain.connect(out);
    flatOsc.start(now + 1.55);
    flatOsc.stop(now + 3.22);
  }

  /** Format 1 Foley: Metallic 9mm slide-check rack (Scene 01 Vance) */
  playSlideCheckRack() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.03);
    this.blip(b, b.now, {
      type: 'square',
      freq: 1620 * v,
      freqTo: 940 * v,
      dur: 0.035,
      gain: 0.085,
    });
    this.blip(b, b.now + 0.075, {
      type: 'square',
      freq: 2280 * v,
      freqTo: 1320 * v,
      dur: 0.03,
      gain: 0.09,
    });
    this.noiseBurst(b, b.now + 0.01, {
      dur: 0.07,
      gain: 0.06,
      from: 4200 * v,
      to: 1400 * v,
    });
  }

  /** Format 1 Foley: Ceiling vent latch pop + metallic grate drop (Scene 01 Elena) */
  playVentLatchDrop() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.04);
    this.blip(b, b.now, {
      type: 'square',
      freq: 980 * v,
      freqTo: 420 * v,
      dur: 0.045,
      gain: 0.09,
    });
    this.blip(b, b.now + 0.09, {
      type: 'triangle',
      freq: 360 * v,
      freqTo: 95 * v,
      dur: 0.14,
      gain: 0.12,
    });
    this.noiseBurst(b, b.now + 0.08, {
      dur: 0.12,
      gain: 0.09,
      from: 2400 * v,
      to: 480 * v,
    });
  }

  /** Format 1 Foley: Subtle metallic badge glint chime (Scene 01 Elena) */
  playBadgeChime() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.02);
    this.blip(b, b.now, {
      type: 'sine',
      freq: 1318.5 * v,
      freqTo: 1567.98 * v,
      dur: 0.16,
      gain: 0.065,
    });
    this.blip(b, b.now + 0.06, {
      type: 'sine',
      freq: 1975.5 * v,
      dur: 0.22,
      gain: 0.045,
    });
  }

  /** Format 2 & 3 Foley: Heavy pneumatic steel door / bulkhead (`SFX_DOOR_OPEN` WAV) */
  playSteelDoorSlam() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_DOOR_OPEN', {rateJitter: 0.03});
  }

  /** Format 2 Foley: Deep Bio-Warden bass bellow (`SFX_BOSS_WARDEN_ROAR` WAV) */
  playWardenBassGroan() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_BOSS_WARDEN_ROAR', {rateJitter: 0.03});
  }

  /** Format 3 Foley: CRT static horizontal glitch burst + camera toggle click (Scenes 03 & 04) */
  playStaticGlitchBurst() {
    const b = this.begin();
    if (!b) return;
    this.noiseBurst(b, b.now, {
      dur: 0.16,
      gain: 0.13,
      from: 5600,
      to: 720,
    });
    this.blip(b, b.now + 0.02, {
      type: 'sawtooth',
      freq: 1420,
      freqTo: 340,
      dur: 0.09,
      gain: 0.055,
    });
    this.blip(b, b.now + 0.11, {
      type: 'square',
      freq: 2100,
      dur: 0.025,
      gain: 0.06,
    });
  }

  /** Format 4 Foley: High-voltage Cyan neck shock collar buzz (Scene 05) */
  playCollarElectricBuzz() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.05);
    this.blip(b, b.now, {
      type: 'sawtooth',
      freq: 240 * v,
      freqTo: 185 * v,
      dur: 0.24,
      gain: 0.1,
    });
    this.blip(b, b.now + 0.03, {
      type: 'square',
      freq: 1480 * v,
      freqTo: 620 * v,
      dur: 0.14,
      gain: 0.055,
    });
    this.noiseBurst(b, b.now, {
      dur: 0.15,
      gain: 0.09,
      from: 6400 * v,
      to: 1900 * v,
    });
  }

  /** Format 5 Foley: Overhead steel hatch latch clank + drop (Scene 07) */
  playHatchClankDrop() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.04);
    this.blip(b, b.now, {
      type: 'square',
      freq: 1180 * v,
      freqTo: 520 * v,
      dur: 0.055,
      gain: 0.09,
    });
    this.blip(b, b.now + 0.09, {
      type: 'triangle',
      freq: 280 * v,
      freqTo: 72 * v,
      dur: 0.18,
      gain: 0.16,
    });
    this.noiseBurst(b, b.now + 0.06, {
      dur: 0.15,
      gain: 0.11,
      from: 2800 * v,
      to: 360 * v,
    });
  }

  /** Format 5 Foley: Sub-zero cryo valve hiss (`SFX_BOSS_CRYO_VENT` WAV) */
  playCryoValveHiss() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_BOSS_CRYO_VENT', {rateJitter: 0.03});
  }

  /** Format 5 Foley: Tendril whip + organic snare snap (Scene 08) */
  playTendrilSnapWhip() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.05);
    this.noiseBurst(b, b.now, {
      dur: 0.13,
      gain: 0.16,
      from: 4400 * v,
      to: 580 * v,
    });
    this.blip(b, b.now + 0.02, {
      type: 'sawtooth',
      freq: 520 * v,
      freqTo: 95 * v,
      dur: 0.2,
      gain: 0.15,
    });
  }

  /** Format 6 Foley: Colossal sub-bass boss impact roar (`SFX_BOSS_WARDEN_ROAR` WAV) */
  playSubBassBossRoar() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_BOSS_WARDEN_ROAR', {rateJitter: 0.03});
  }

  /** Cryo-Shatter crystalline ice burst (`SFX_CRYO_SHATTER` pre-rendered WAV) */
  playIceArmorShatter() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_CRYO_SHATTER', {rateJitter: 0.03});
  }

  /** Metallic palm slam against reinforced frosted glass pane */
  playGlassPalmSlam() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.04);
    this.blip(b, b.now, {
      type: 'sine',
      freq: 145 * v,
      freqTo: 48 * v,
      dur: 0.16,
      gain: 0.24,
    });
    this.blip(b, b.now + 0.01, {
      type: 'triangle',
      freq: 1120 * v,
      freqTo: 640 * v,
      dur: 0.14,
      gain: 0.095,
    });
    this.noiseBurst(b, b.now, {
      dur: 0.09,
      gain: 0.14,
      from: 3400 * v,
      to: 820 * v,
    });
  }

  /** Distant vocal Bio-Husk formant growls closing in behind airlock */
  playDistantHuskGrowls() {
    const b = this.begin();
    if (!b) return;
    const {ctx, out, now} = b;
    const v = this.vary(0.06);
    [0, 0.28].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime((idx === 0 ? 112 : 96) * v, now + offset);
      osc.frequency.exponentialRampToValueAtTime(52 * v, now + offset + 0.34);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime((idx === 0 ? 320 : 280) * v, now + offset);
      bp.Q.value = 3.0;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(0.11, now + offset + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.36);
      osc.connect(bp);
      bp.connect(g);
      g.connect(out);
      osc.start(now + offset);
      osc.stop(now + offset + 0.38);
    });
  }

  /** Metallic pipe wrench clang on high-pressure theater sterilizer manifold */
  playPipeWrenchClang() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.05);
    this.blip(b, b.now, {
      type: 'square',
      freq: 1940 * v,
      freqTo: 1240 * v,
      dur: 0.14,
      gain: 0.11,
    });
    this.blip(b, b.now + 0.02, {
      type: 'sine',
      freq: 2860 * v,
      freqTo: 2150 * v,
      dur: 0.24,
      gain: 0.075,
    });
    this.noiseBurst(b, b.now, {
      dur: 0.06,
      gain: 0.12,
      from: 4800 * v,
      to: 1600 * v,
    });
  }

  /** Heavy electromagnetic theater bulkhead door lock (`SFX_DOOR_LOCKED` WAV) */
  playMagneticDoorLockClunk() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_DOOR_LOCKED', {rateJitter: 0.03});
  }

  /** Heavy steel ratchet gear wheel locking crank wedge in place */
  playRatchetGearLock() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.04);
    [0, 0.11, 0.22].forEach((dt, idx) => {
      this.blip(b, b.now + dt, {
        type: 'square',
        freq: (1180 + idx * 140) * v,
        freqTo: 480 * v,
        dur: 0.05,
        gain: 0.095,
      });
    });
    this.blip(b, b.now + 0.34, {
      type: 'sine',
      freq: 160 * v,
      freqTo: 34 * v,
      dur: 0.24,
      gain: 0.24,
    });
    this.noiseBurst(b, b.now + 0.33, {
      dur: 0.16,
      gain: 0.15,
      from: 3400 * v,
      to: 280 * v,
    });
  }

  /** Boiling acid steam hiss rising from aqueduct below */
  playAcidSteamHiss() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.05);
    this.noiseBurst(b, b.now, {
      dur: 0.65,
      gain: 0.15,
      from: 6200 * v,
      to: 1350 * v,
    });
    for (let i = 0; i < 4; i++) {
      this.blip(b, b.now + 0.06 + i * 0.12, {
        type: 'sine',
        freq: (520 - i * 45) * v,
        freqTo: 210 * v,
        dur: 0.11,
        gain: 0.05,
      });
    }
  }

  /** Short strained breath exhale before radio static fade */
  playStrainedExhale() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.04);
    this.noiseBurst(b, b.now, {
      dur: 0.32,
      gain: 0.11,
      from: 820 * v,
      to: 220 * v,
    });
    this.blip(b, b.now, {
      type: 'triangle',
      freq: 155 * v,
      freqTo: 74 * v,
      dur: 0.26,
      gain: 0.08,
    });
  }

  /** Reactor containment emergency klaxon warning horn (`SFX_PURGE_KLAXON` WAV) */
  playReactorEmergencySiren() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_PURGE_KLAXON', {rateJitter: 0.03});
  }

  /** Heavy security bulkhead emergency klaxon alert (`SFX_PURGE_KLAXON` WAV) */
  playBulkheadAlarmKlaxon() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_PURGE_KLAXON', {rateJitter: 0.03});
  }

  /** Killer-specific finishing audio synchronized to the 2D Death Vignette */
  playDeathKillerFinisher(cause: string) {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.04);

    if (cause === 'bio_husk') {
      // Empty sidearm dry-click + shambler swarm snarl & drag crunch
      this.blip(b, b.now, {
        type: 'square',
        freq: 1950 * v,
        freqTo: 780 * v,
        dur: 0.025,
        gain: 0.09,
      });
      this.blip(b, b.now + 0.42, {
        type: 'sawtooth',
        freq: 175 * v,
        freqTo: 62 * v,
        dur: 0.36,
        gain: 0.15,
      });
      this.noiseBurst(b, b.now + 0.46, {
        dur: 0.34,
        gain: 0.16,
        from: 1700 * v,
        to: 140 * v,
      });
      this.blip(b, b.now + 0.72, {
        type: 'sawtooth',
        freq: 132 * v,
        freqTo: 46 * v,
        dur: 0.32,
        gain: 0.14,
      });
    } else if (cause === 'blind_crawler') {
      // Overhead vent grate burst + high dissonant crawler screech + ambush pounce thud
      this.noiseBurst(b, b.now + 0.12, {
        dur: 0.11,
        gain: 0.13,
        from: 3600 * v,
        to: 520 * v,
      });
      this.blip(b, b.now + 0.38, {
        type: 'sawtooth',
        freq: 620 * v,
        freqTo: 1340 * v,
        dur: 0.18,
        gain: 0.11,
      });
      this.blip(b, b.now + 0.52, {
        type: 'square',
        freq: 980 * v,
        freqTo: 240 * v,
        dur: 0.24,
        gain: 0.09,
      });
      this.blip(b, b.now + 0.66, {
        type: 'sine',
        freq: 145 * v,
        freqTo: 34 * v,
        dur: 0.24,
        gain: 0.22,
      });
    } else if (cause === 'acid_spitter') {
      // Corrosive acid sizzle + bubbling dissolve + wrist bio-monitor flatline beep
      this.noiseBurst(b, b.now + 0.08, {
        dur: 0.55,
        gain: 0.14,
        from: 5200 * v,
        to: 980 * v,
      });
      for (let i = 0; i < 4; i++) {
        this.blip(b, b.now + 0.15 + i * 0.13, {
          type: 'sine',
          freq: (580 - i * 65) * v,
          freqTo: 210 * v,
          dur: 0.12,
          gain: 0.065,
        });
      }
      this.blip(b, b.now + 0.82, {
        type: 'sine',
        freq: 1046.5,
        dur: 0.52,
        gain: 0.09,
      });
    } else if (cause === 'armored_riot_husk') {
      // Heavy armored boot advance + massive ballistic riot shield slam crunch
      this.blip(b, b.now + 0.1, {
        type: 'triangle',
        freq: 115 * v,
        freqTo: 38 * v,
        dur: 0.14,
        gain: 0.15,
      });
      this.blip(b, b.now + 0.38, {
        type: 'triangle',
        freq: 120 * v,
        freqTo: 40 * v,
        dur: 0.14,
        gain: 0.16,
      });
      // Shield slam crunch
      this.blip(b, b.now + 0.78, {
        type: 'sine',
        freq: 165 * v,
        freqTo: 26 * v,
        dur: 0.34,
        gain: 0.28,
      });
      this.noiseBurst(b, b.now + 0.78, {
        dur: 0.26,
        gain: 0.22,
        from: 3400 * v,
        to: 120 * v,
      });
      this.blip(b, b.now + 0.8, {
        type: 'sine',
        freq: 2480 * v,
        freqTo: 880 * v,
        dur: 0.18,
        gain: 0.06,
      });
    } else if (cause === 'bio_warden') {
      // Heavy trenchcoat stalker boots + collar hoist + concrete slam into CRT static
      this.blip(b, b.now + 0.05, {
        type: 'sine',
        freq: 92,
        freqTo: 28,
        dur: 0.2,
        gain: 0.2,
      });
      this.blip(b, b.now + 0.38, {
        type: 'sine',
        freq: 96,
        freqTo: 30,
        dur: 0.2,
        gain: 0.22,
      });
      // Slam + CRT static burst
      this.blip(b, b.now + 1.05, {
        type: 'sine',
        freq: 150,
        freqTo: 24,
        dur: 0.38,
        gain: 0.28,
      });
      this.noiseBurst(b, b.now + 1.06, {
        dur: 0.42,
        gain: 0.2,
        from: 6200,
        to: 340,
      });
    } else {
      // Boss: Rotating facility klaxon alarm + colossal guttural bio-roar
      this.blip(b, b.now + 0.06, {
        type: 'sawtooth',
        freq: 440,
        freqTo: 293.66,
        dur: 0.42,
        gain: 0.085,
        glide: 'lin',
      });
      this.blip(b, b.now + 0.56, {
        type: 'sawtooth',
        freq: 440,
        freqTo: 293.66,
        dur: 0.42,
        gain: 0.085,
        glide: 'lin',
      });
      // Deep boss roar
      this.blip(b, b.now + 0.28, {
        type: 'sawtooth',
        freq: 118 * v,
        freqTo: 36 * v,
        dur: 0.68,
        gain: 0.18,
      });
      this.noiseBurst(b, b.now + 0.3, {
        dur: 0.58,
        gain: 0.15,
        from: 1200 * v,
        to: 90 * v,
      });
    }
  }

  /** 1F-05 Vance: Cracked plastic badge click + faint greenhouse glass crunch */
  playPlasticBadgePickup() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.04);
    this.blip(b, b.now, {
      type: 'triangle',
      freq: 1420 * v,
      freqTo: 760 * v,
      dur: 0.032,
      gain: 0.09,
    });
    this.noiseBurst(b, b.now + 0.04, {
      dur: 0.11,
      gain: 0.08,
      from: 5800 * v,
      to: 1650 * v,
    });
    this.blip(b, b.now + 0.07, {
      type: 'sine',
      freq: 3180 * v,
      freqTo: 2150 * v,
      dur: 0.06,
      gain: 0.045,
    });
  }

  /** 1F-05 Elena: Radio static burst + hollow polycarbonate helmet visor tap */
  playVisorRadioInspect() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.04);
    this.noiseBurst(b, b.now, {
      dur: 0.13,
      gain: 0.1,
      from: 4200 * v,
      to: 980 * v,
    });
    this.blip(b, b.now + 0.09, {
      type: 'triangle',
      freq: 520 * v,
      freqTo: 240 * v,
      dur: 0.075,
      gain: 0.12,
    });
    this.blip(b, b.now + 0.19, {
      type: 'triangle',
      freq: 610 * v,
      freqTo: 290 * v,
      dur: 0.065,
      gain: 0.09,
    });
  }

  /** 1F-07: Terminal keystroke beep + hard drive spin whir */
  playTerminalDataSearch() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.03);
    [1380, 1520, 1860].forEach((freq, idx) => {
      this.blip(b, b.now + idx * 0.055, {
        type: 'sine',
        freq: freq * v,
        dur: 0.03,
        gain: 0.07,
      });
    });
    this.blip(b, b.now + 0.18, {
      type: 'sawtooth',
      freq: 140 * v,
      freqTo: 260 * v,
      dur: 0.34,
      gain: 0.045,
      glide: 'lin',
    });
    this.noiseBurst(b, b.now + 0.2, {
      dur: 0.26,
      gain: 0.04,
      from: 1800,
      to: 720,
    });
  }

  /** B1-08: Spent 9mm brass clinks on wet concrete + damp photo paper rustle */
  playBrassAndPaperFoley() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.05);
    [0, 0.085, 0.17].forEach((dt, idx) => {
      const f = (3480 + idx * 320) * v;
      this.blip(b, b.now + dt, {
        type: 'sine',
        freq: f,
        freqTo: f * 0.89,
        dur: 0.055,
        gain: 0.065,
      });
    });
    this.noiseBurst(b, b.now + 0.24, {
      dur: 0.19,
      gain: 0.075,
      from: 2400 * v,
      to: 680 * v,
    });
  }

  /** B1-10: Medical monitor flatline chime + fluorescent hum */
  playMonitorScanChime() {
    const b = this.begin();
    if (!b) return;
    this.blip(b, b.now, {
      type: 'sine',
      freq: 987.77,
      dur: 0.42,
      gain: 0.09,
    });
    this.blip(b, b.now + 0.06, {
      type: 'sawtooth',
      freq: 120,
      freqTo: 118,
      dur: 0.48,
      gain: 0.032,
    });
    this.blip(b, b.now + 0.45, {
      type: 'sine',
      freq: 659.25,
      dur: 0.22,
      gain: 0.065,
    });
  }

  /** B2-08: Sub-zero cryo wind + radio static crackle + locket hinge click + somber low piano chord */
  playFrozenCorporalFoley() {
    const b = this.begin();
    if (!b) return;
    this.noiseBurst(b, b.now, {
      dur: 0.72,
      gain: 0.11,
      from: 2600,
      to: 480,
    });
    this.noiseBurst(b, b.now + 0.18, {
      dur: 0.14,
      gain: 0.09,
      from: 5200,
      to: 1100,
    });
    // Metallic brass locket hinge click
    this.blip(b, b.now + 0.56, {
      type: 'square',
      freq: 2150,
      freqTo: 1420,
      dur: 0.025,
      gain: 0.08,
    });
    // Somber low piano minor chord (Dm)
    [
      {freq: 73.42, gain: 0.12, dur: 1.9},
      {freq: 110.0, gain: 0.09, dur: 1.85},
      {freq: 146.83, gain: 0.08, dur: 1.75},
      {freq: 174.61, gain: 0.07, dur: 1.65},
      {freq: 220.0, gain: 0.05, dur: 1.55},
    ].forEach((n, idx) => {
      this.blip(b, b.now + 0.72 + idx * 0.026, {
        type: 'triangle',
        freq: n.freq,
        freqTo: n.freq * 0.998,
        dur: n.dur,
        gain: n.gain,
      });
    });
  }

  /** B2-04: Cryo-vent hiss + thermal incinerator whoosh + pneumatic canister eject clunk */
  playStageOnePurgeFoley() {
    const b = this.begin();
    if (!b) return;
    this.noiseBurst(b, b.now, {
      dur: 0.48,
      gain: 0.14,
      from: 6400,
      to: 1950,
    });
    this.noiseBurst(b, b.now + 0.42, {
      dur: 0.76,
      gain: 0.18,
      from: 1850,
      to: 240,
    });
    this.blip(b, b.now + 0.45, {
      type: 'sawtooth',
      freq: 92,
      freqTo: 185,
      dur: 0.45,
      gain: 0.09,
      glide: 'lin',
    });
    // Pneumatic canister eject clunk
    this.blip(b, b.now + 1.18, {
      type: 'sine',
      freq: 180,
      freqTo: 48,
      dur: 0.14,
      gain: 0.22,
    });
    this.blip(b, b.now + 1.24, {
      type: 'square',
      freq: 1320,
      freqTo: 620,
      dur: 0.05,
      gain: 0.08,
    });
  }

  /** Somber, resonant 1990s survival-horror low-piano minor death chord (Dm add9) */
  playSurvivalHorrorDeathChord() {
    const b = this.begin();
    if (!b) return;
    // Resonant low-register D-minor add9 voicing (D2, A2, D3, F3, A3, E4)
    const voicing = [
      {freq: 73.42, gain: 0.14, dur: 2.35},
      {freq: 110.0, gain: 0.11, dur: 2.25},
      {freq: 146.83, gain: 0.095, dur: 2.15},
      {freq: 174.61, gain: 0.085, dur: 2.05},
      {freq: 220.0, gain: 0.065, dur: 1.95},
      {freq: 329.63, gain: 0.048, dur: 1.85},
    ];
    voicing.forEach((n, idx) => {
      const start = b.now + idx * 0.028;
      // Warm felt-hammer fundamental (triangle) + dark sub-body (sine)
      this.blip(b, start, {
        type: 'triangle',
        freq: n.freq,
        freqTo: n.freq * 0.997,
        dur: n.dur,
        gain: n.gain,
      });
      this.blip(b, start, {
        type: 'sine',
        freq: n.freq * 2,
        dur: n.dur * 0.55,
        gain: n.gain * 0.26,
      });
    });
  }
  playJumpLandingThud() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    this.blip(b, b.now, {
      type: 'sine',
      freq: 140 * v,
      freqTo: 35 * v,
      dur: 0.16,
      gain: 0.15,
    });
    this.noiseBurst(b, b.now, {dur: 0.12, gain: 0.08, from: 300, to: 60});
  }

  playLevelUpStinger() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.blip(b, b.now + i * 0.07, {
        type: 'sine',
        freq: freq * v,
        dur: 0.25,
        gain: 0.06,
      });
    });
    const tailTime = notes.length * 0.07;
    this.noiseBurst(b, b.now + tailTime, {
      dur: 0.8,
      gain: 0.05,
      from: 3000,
      to: 6000,
    });
    for (let i = 0; i < 5; i++) {
      this.blip(b, b.now + tailTime + i * 0.1, {
        type: 'sine',
        freq: (2000 + i * 500) * this.vary(0.1),
        dur: 0.2,
        gain: 0.03,
      });
    }
  }
  playCrispClick() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    this.blip(b, b.now, {type: 'sine', freq: 1200 * v, dur: 0.015, gain: 0.1});
  }

  playHoverMicroTone() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.02);
    this.blip(b, b.now, {type: 'sine', freq: 880 * v, dur: 0.03, gain: 0.05});
  }

  playConfirmSelect() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    this.blip(b, b.now, {type: 'sine', freq: 523.25 * v, dur: 0.1, gain: 0.08});
    this.blip(b, b.now + 0.08, {
      type: 'sine',
      freq: 783.99 * v,
      dur: 0.15,
      gain: 0.1,
    });
  }

  playErrorBuzz() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    this.blip(b, b.now, {
      type: 'sawtooth',
      freq: 150 * v,
      dur: 0.2,
      gain: 0.08,
    });
    this.blip(b, b.now, {
      type: 'sawtooth',
      freq: 159 * v,
      dur: 0.2,
      gain: 0.08,
    });
  }

  playFootstepStone() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_STEP_TILE_1F', {
      rateJitter: 0.04,
      gain: 0.55,
    });
  }

  playGunshotBlast() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    this.blip(b, b.now, {
      type: 'sine',
      freq: 120 * v,
      freqTo: 40 * v,
      dur: 0.15,
      gain: 0.2,
    });
    this.noiseBurst(b, b.now, {
      dur: 0.08,
      gain: 0.15,
      from: 4000 * v,
      to: 1000 * v,
    });
  }

  playSwordClash() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    this.blip(b, b.now, {type: 'sine', freq: 2800 * v, dur: 0.25, gain: 0.05});
    this.blip(b, b.now, {type: 'sine', freq: 3420 * v, dur: 0.2, gain: 0.04});
    this.blip(b, b.now, {type: 'sine', freq: 4150 * v, dur: 0.15, gain: 0.03});
    this.blip(b, b.now, {type: 'sine', freq: 4980 * v, dur: 0.1, gain: 0.02});
    this.noiseBurst(b, b.now, {dur: 0.08, gain: 0.08, from: 3000, to: 800});
  }

  playMeleePunch() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    this.blip(b, b.now, {
      type: 'triangle',
      freq: 140 * v,
      freqTo: 30 * v,
      dur: 0.15,
      gain: 0.18,
    });
    this.noiseBurst(b, b.now, {dur: 0.08, gain: 0.1, from: 600, to: 80});
  }

  playShieldBlock() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    this.blip(b, b.now, {
      type: 'sine',
      freq: 100 * v,
      freqTo: 30 * v,
      dur: 0.2,
      gain: 0.2,
    });
    this.noiseBurst(b, b.now, {dur: 0.15, gain: 0.12, from: 500, to: 100});
  }

  playCoinPickup() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    this.blip(b, b.now, {
      type: 'square',
      freq: 987.77 * v,
      dur: 0.1,
      gain: 0.08,
    });
    this.blip(b, b.now + 0.08, {
      type: 'square',
      freq: 1318.51 * v,
      dur: 0.2,
      gain: 0.08,
    });
  }

  playPowerupChime() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, i) => {
      this.blip(b, b.now + i * 0.06, {
        type: 'sine',
        freq: freq * v,
        dur: 0.15,
        gain: 0.06,
      });
    });
  }

  playPotionGulp() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    this.blip(b, b.now, {
      type: 'sine',
      freq: 320 * v,
      freqTo: 140 * v,
      dur: 0.15,
      gain: 0.1,
    });
    this.blip(b, b.now + 0.12, {
      type: 'sine',
      freq: 280 * v,
      freqTo: 120 * v,
      dur: 0.18,
      gain: 0.08,
    });
  }

  playVictoryFanfare() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    const notes = [261.63, 329.63, 392.0, 523.25];
    notes.forEach((freq, i) => {
      this.blip(b, b.now + i * 0.1, {
        type: 'sawtooth',
        freq: freq * v,
        dur: 0.4,
        gain: 0.06,
      });
      this.blip(b, b.now + i * 0.1, {
        type: 'sine',
        freq: freq * v,
        dur: 0.4,
        gain: 0.04,
      });
    });
    const chordTime = notes.length * 0.1;
    notes.forEach((freq) => {
      this.blip(b, b.now + chordTime, {
        type: 'triangle',
        freq: freq * v,
        dur: 0.8,
        gain: 0.06,
      });
    });
  }

  playDefeatMotif() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    const notes = [311.13, 261.63, 246.94, 196.0];
    notes.forEach((freq, i) => {
      this.blip(b, b.now + i * 0.15, {
        type: 'sawtooth',
        freq: freq * v,
        dur: 0.3,
        gain: 0.08,
      });
      this.blip(b, b.now + i * 0.15, {
        type: 'sine',
        freq: freq * 0.5 * v,
        dur: 0.35,
        gain: 0.06,
      });
    });
  }

  /** Realistic glass-bottle shatter (`SFX_BOTTLE_SHATTER` pre-rendered WAV) for [G] Acoustic Decoy */
  playDecoyGlassShatter() {
    const b = this.begin();
    if (!b) return;
    audioBank.playSfx('SFX_BOTTLE_SHATTER', {rateJitter: 0.03});
  }

  /** High-pressure steam vent or maintenance buzzer blast for interactive Room Lure Panels */
  playLurePanelBlast(kind: 'buzzer' | 'steam_valve') {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.04);
    if (kind === 'buzzer') {
      [0, 0.16, 0.32].forEach((dt) => {
        this.blip(b, b.now + dt, {
          type: 'sawtooth',
          freq: 680 * v,
          freqTo: 640 * v,
          dur: 0.12,
          gain: 0.12,
        });
        this.blip(b, b.now + dt, {
          type: 'square',
          freq: 340 * v,
          dur: 0.12,
          gain: 0.07,
        });
      });
    } else {
      this.blip(b, b.now, {
        type: 'triangle',
        freq: 540 * v,
        freqTo: 220 * v,
        dur: 0.14,
        gain: 0.13,
      });
      this.noiseBurst(b, b.now + 0.02, {
        dur: 0.56,
        gain: 0.2,
        from: 6200 * v,
        to: 1500 * v,
      });
    }
  }

  /** Crisp brief metallic wall ricochet ping */
  playRicochetSpark() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.08);
    this.blip(b, b.now, {
      type: 'sine',
      freq: 2950 * v,
      freqTo: 1680 * v,
      dur: 0.085,
      gain: 0.05,
    });
    this.noiseBurst(b, b.now, {
      dur: 0.03,
      gain: 0.045,
      from: 5400 * v,
      to: 1800 * v,
    });
  }

  playGeneralDamage() {
    const b = this.begin();
    if (!b) return;
    this.blip(b, b.now, {type: 'sawtooth', freq: 180, dur: 0.1, gain: 0.22});
    this.blip(b, b.now + 0.1, {
      type: 'sawtooth',
      freq: 90,
      dur: 0.15,
      gain: 0.22,
    });
  }
}

/** Shared singleton — import and use anywhere. */
export const gameAudio = new GameAudio();

// ============================================================================
// GENERAL UTILITIES & MATH HELPERS
// ============================================================================

export const clamp = (value: number, min: number, max: number): number => {
  return Math.max(min, Math.min(max, value));
};

export const shuffle = <T,>(items: T[]): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

export const formatTime = (seconds: number): string => {
  const clamped = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(clamped / 60);
  const remaining = clamped % 60;
  return `${minutes}:${remaining.toString().padStart(2, '0')}`;
};

export const getClampedDpr = (): number => {
  if (typeof window === 'undefined') return 1;
  return Math.min(
    window.devicePixelRatio || 1,
    getActiveGraphicsProfile().dprCap,
  );
};

export const prepareCanvas = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void => {
  const scale = getClampedDpr();
  const displayWidth = Math.floor(width * scale);
  const displayHeight = Math.floor(height * scale);

  if (
    ctx.canvas.width !== displayWidth ||
    ctx.canvas.height !== displayHeight
  ) {
    ctx.canvas.width = displayWidth;
    ctx.canvas.height = displayHeight;
  }

  ctx.setTransform(scale, 0, 0, scale, 0, 0);
};

export const createFixedStepper = (
  stepMs = 1000 / 60,
  maxSubSteps: number | (() => number) = 2,
) => {
  let lastTime = 0;
  let accumulator = 0;

  return (time: number, onStep: (deltaSeconds: number) => void): void => {
    if (lastTime === 0) {
      lastTime = time;
      return;
    }

    const maxSteps = Math.max(
      1,
      typeof maxSubSteps === 'function' ? maxSubSteps() : maxSubSteps,
    );
    const frameMs = Math.min(time - lastTime, stepMs * maxSteps);
    lastTime = time;
    accumulator += frameMs;

    let steps = 0;
    while (accumulator >= stepMs && steps < maxSteps) {
      onStep(stepMs / 1000);
      accumulator -= stepMs;
      steps += 1;
    }
  };
};

/**
 * A 2D coordinate representing a position in the game world.
 */
export interface Position {
  x: number;
  y: number;
}

/**
 * An entity within the game.
 */
export interface Entity extends Position {
  id: string;
  type: string;
  width: number;
  height: number;
  vx: number;
  vy: number;
  [key: string]: any; // Allow flexible properties
}

/**
 * The current phase of the game.
 */
export type GamePhase =
  | 'START'
  | 'PLAYING'
  | 'PAUSED'
  | 'GAME_OVER'
  | 'VICTORY'
  | 'LEVEL_COMPLETE';

/**
 * The overall state of the game.
 */
export interface GameState {
  status: GamePhase;
  score: number;
  level: number;
  timer?: number;
  moves?: number;
  lives?: number;
  [key: string]: any; // Allow flexible properties
}

/**
 * The music track to be used in the game.
 */
export interface MusicTrack {
  name: string;
  url: string;
  description: string;
}

declare global {
  interface Window {
    PlaygroundSDK: any;
  }
}

/**
 * Configuration for a sprite sheet.
 */
export interface SpriteConfig {
  url: string;
  frameWidth?: number;
  frameHeight?: number;
  frameCount?: number;
}

/**
 * Preloads all assets defined in the manifest.
 * Returns a dictionary of loaded images (keyed by manifest ID) and a loading state.
 *
 * WARNING: Generated sprites already have transparent backgrounds removed server-side.
 * Do not run client-side `ctx.getImageData()` loops to strip backgrounds. If you ever
 * call `ctx.getImageData()`, wrap it in `try / catch` and fall back to raw `ctx.drawImage()`
 * in case an external asset fell back to `no-cors` loading.
 */
const ASSET_BOOT_CONCURRENCY = 8;
const ASSET_BOOT_TIMEOUT_MS = 5000;
const ASSET_STALL_TIMEOUT_MS = 12000;
const ASSET_PROGRESS_FLUSH_MS = 150;

const TIER_0_ASSET_KEY_RE =
  /title_|vance_|elena_|bio_husk|vignette|hud_|crate_|med_|door_/i;
const TIER_1_ASSET_KEY_RE =
  /1f_|f1_|wall|floor|herb|ammo|pistol|knife/i;

function getAssetBootTier(key: string): 0 | 1 | 2 {
  if (TIER_0_ASSET_KEY_RE.test(key)) return 0;
  if (TIER_1_ASSET_KEY_RE.test(key)) return 1;
  return 2;
}

export function isCrossOriginUrl(url: string): boolean {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  if (typeof window === 'undefined' || !window.location?.href) return false;
  try {
    return new URL(url, window.location.href).origin !== window.location.origin;
  } catch {
    return false;
  }
}

export function useAssets(manifest: Record<string, string>) {
  const [assets, setAssets] = useState<Record<string, HTMLImageElement | null>>(
    {},
  );
  const [isReady, setIsReady] = useState(false);

  // Stringify the manifest to prevent infinite re-renders if an inline object is passed
  const manifestStr = JSON.stringify(manifest);

  useEffect(() => {
    const currentManifest = JSON.parse(manifestStr) as Record<string, string>;
    const entries = Object.entries(currentManifest)
      .map(([id, url]) => ({
        id,
        url,
        tier: getAssetBootTier(id),
      }))
      .sort((a, b) => a.tier - b.tier);

    if (entries.length === 0) {
      setAssets({});
      setIsReady(true);
      return;
    }

    let cancelled = false;
    let bootReleased = false;
    let loadedCount = 0;
    let essentialCount = 0;
    for (let i = 0; i < entries.length; i++) {
      if (entries[i].tier === 0) essentialCount++;
    }
    let essentialSettled = 0;
    let nextIndex = 0;
    let flushTimer: number | null = null;
    const stallTimers = new Set<number>();
    const loadedAssets: Record<string, HTMLImageElement | null> = {};
    const trackedImages: HTMLImageElement[] = [];

    const flushProgress = (markReady: boolean) => {
      if (cancelled) return;
      if (flushTimer !== null) {
        window.clearTimeout(flushTimer);
        flushTimer = null;
      }
      setAssets({...loadedAssets});
      if (markReady && !bootReleased) {
        bootReleased = true;
        setIsReady(true);
      }
    };

    const bootTimeoutId = window.setTimeout(() => {
      if (!cancelled && !bootReleased) {
        flushProgress(true);
      }
    }, ASSET_BOOT_TIMEOUT_MS);

    const runNextWorkerItem = () => {
      if (cancelled || nextIndex >= entries.length) return;
      const {id, url, tier} = entries[nextIndex++];
      const img = new Image();
      trackedImages.push(img);

      const useCors = isCrossOriginUrl(url);
      let retriedWithoutCors = !useCors;
      let settled = false;
      let stallTimerId: number | null = null;

      const clearStallTimer = () => {
        if (stallTimerId !== null) {
          window.clearTimeout(stallTimerId);
          stallTimers.delete(stallTimerId);
          stallTimerId = null;
        }
      };

      const settle = (value: HTMLImageElement | null) => {
        if (cancelled || settled) return;
        settled = true;
        clearStallTimer();
        img.onload = null;
        img.onerror = null;

        loadedAssets[id] = value;
        loadedCount++;
        if (tier === 0) {
          essentialSettled++;
        }

        const allDone = loadedCount >= entries.length;
        const essentialsDone =
          essentialCount > 0 && essentialSettled >= essentialCount;

        if (allDone) {
          window.clearTimeout(bootTimeoutId);
          flushProgress(true);
        } else if (!bootReleased && essentialsDone) {
          window.clearTimeout(bootTimeoutId);
          flushProgress(true);
        } else if (bootReleased && flushTimer === null) {
          flushTimer = window.setTimeout(() => {
            flushProgress(false);
          }, ASSET_PROGRESS_FLUSH_MS);
        }

        runNextWorkerItem();
      };

      stallTimerId = window.setTimeout(() => {
        if (cancelled || settled) return;
        console.debug(`[AssetPreloader] Asset timed out: ${id} at ${url}`);
        settle(null);
      }, ASSET_STALL_TIMEOUT_MS);
      stallTimers.add(stallTimerId);

      if (useCors) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => {
        settle(img);
      };
      img.onerror = () => {
        if (cancelled || settled) return;
        if (!retriedWithoutCors) {
          retriedWithoutCors = true;
          img.removeAttribute('crossorigin');
          img.src = url;
          return;
        }
        console.debug(`[AssetPreloader] Failed to load asset: ${id} at ${url}`);
        settle(null);
      };
      img.src = url;
    };

    const workerCount = Math.min(ASSET_BOOT_CONCURRENCY, entries.length);
    for (let w = 0; w < workerCount; w++) {
      runNextWorkerItem();
    }

    return () => {
      cancelled = true;
      window.clearTimeout(bootTimeoutId);
      if (flushTimer !== null) {
        window.clearTimeout(flushTimer);
        flushTimer = null;
      }
      stallTimers.forEach((timerId) => window.clearTimeout(timerId));
      stallTimers.clear();
      for (const img of trackedImages) {
        img.onload = null;
        img.onerror = null;
      }
    };
  }, [manifestStr]);

  return {assets, isReady};
}

/**
 * Safely draws an entire image asset on the canvas. If the asset failed to load,
 * falls back to rendering a primitive geometric shape to prevent crashing.
 *
 * Note: Draws from top-left (consistent with standard Canvas drawImage).
 *
 * WARNING: This draws the WHOLE source image (5-arg drawImage) and does not support
 * frame extraction. For animated spritesheets, use the `html-sprite-renderer` skill
 * (`SpriteRenderer` class) instead.
 */
export function drawAsset(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  fallbackDraw: (ctx: CanvasRenderingContext2D) => void,
) {
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, x, y, w, h);
  } else {
    fallbackDraw(ctx);
  }
}

/**
 * Robust background drawing function.
 * If a background image is provided, it draws it covering the full canvas width and height.
 * If camera coordinates are provided, it can optionally do parallax scrolling.
 * If the image fails to load, it falls back to a solid color.
 */
export function drawBackground(
  ctx: CanvasRenderingContext2D,
  bgImg: HTMLImageElement | null | undefined,
  canvasWidth: number,
  canvasHeight: number,
  fallbackColor = '#222222',
  camX = 0,
  camY = 0,
) {
  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    // Parallax logic: scroll the background slightly slower than the camera
    const parallaxFactor = 0.5;
    const bgX = (camX * parallaxFactor) % canvasWidth;
    const bgY = (camY * parallaxFactor) % canvasHeight;

    // Draw a 2x2 grid of the background image to ensure the whole screen is covered during scrolling
    ctx.drawImage(bgImg, -bgX, -bgY, canvasWidth, canvasHeight);
    ctx.drawImage(bgImg, -bgX + canvasWidth, -bgY, canvasWidth, canvasHeight);
    ctx.drawImage(bgImg, -bgX, -bgY + canvasHeight, canvasWidth, canvasHeight);
    ctx.drawImage(
      bgImg,
      -bgX + canvasWidth,
      -bgY + canvasHeight,
      canvasWidth,
      canvasHeight,
    );
  } else {
    // Fallback to solid color
    ctx.fillStyle = fallbackColor;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }
}

const MOBILE_MAX_WIDTH_PX = 768;

function computeIsMobile(): boolean {
  if (typeof window === 'undefined') return false;
  const ua =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    );
  const isIpadOs =
    /Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
  const coarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const small = window.innerWidth < MOBILE_MAX_WIDTH_PX;
  return ua || isIpadOs || coarsePointer || small;
}

/**
 * Detect mobile/touch devices.
 * Checks user agent (including iPadOS desktop-class UA), coarse pointer
 * capability, and viewport width, and reacts to both viewport resize and
 * DevTools touch-emulation media query changes.
 */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(computeIsMobile);

  useEffect(() => {
    const update = () => {
      setIsMobile(computeIsMobile());
    };
    window.addEventListener('resize', update);
    const mql =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(pointer: coarse)')
        : null;
    mql?.addEventListener?.('change', update);
    return () => {
      window.removeEventListener('resize', update);
      mql?.removeEventListener?.('change', update);
    };
  }, []);

  return isMobile;
}
