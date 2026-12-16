import {useEffect, useRef, useState} from 'react';

export type InputModePreference = 'AUTO' | 'DESKTOP' | 'TOUCH';
export type ActiveInputScheme = 'DESKTOP' | 'TOUCH';

export const INPUT_MODE_STORAGE_KEY = 'necrogenesis_input_mode_v1';
const TOUCH_COMPAT_MOUSE_DEBOUNCE_MS = 500;

const IGNORED_KEYBOARD_KEYS = new Set<string>([
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'NumLock',
  'ScrollLock',
  'Unidentified',
  'Process',
  'Dead',
  'AudioVolumeUp',
  'AudioVolumeDown',
  'AudioVolumeMute',
]);

function normalizePreference(raw: unknown): InputModePreference {
  if (raw === 'DESKTOP' || raw === 'TOUCH' || raw === 'AUTO') {
    return raw;
  }
  return 'AUTO';
}

function readPersistedInputModePreference(): InputModePreference {
  if (typeof window === 'undefined') return 'AUTO';
  try {
    return normalizePreference(
      window.localStorage.getItem(INPUT_MODE_STORAGE_KEY),
    );
  } catch {
    return 'AUTO';
  }
}

function writePersistedInputModePreference(pref: InputModePreference): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(INPUT_MODE_STORAGE_KEY, pref);
  } catch {
    // Ignore storage quota or privacy-mode restrictions
  }
}

export function detectAutoInputScheme(): ActiveInputScheme {
  if (typeof window === 'undefined') return 'DESKTOP';
  const coarseNoHover =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse) and (hover: none)').matches;
  if (coarseNoHover) return 'TOUCH';

  const maxTouch =
    typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const mobileUa =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua) ||
    (/Macintosh/i.test(ua) && maxTouch > 1);
  if (mobileUa && maxTouch > 0) return 'TOUCH';

  const coarseAny =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const narrowTouchViewport =
    maxTouch > 0 &&
    coarseAny &&
    Math.min(window.innerWidth, window.innerHeight) <= 768;
  return narrowTouchViewport ? 'TOUCH' : 'DESKTOP';
}

let currentPreference: InputModePreference = readPersistedInputModePreference();
let currentAutoScheme: ActiveInputScheme = detectAutoInputScheme();
let lastTouchTimestampMs = -TOUCH_COMPAT_MOUSE_DEBOUNCE_MS;
let globalListenersAttached = false;
const storeSubscribers = new Set<() => void>();

function resolveActiveScheme(): ActiveInputScheme {
  if (currentPreference === 'DESKTOP') return 'DESKTOP';
  if (currentPreference === 'TOUCH') return 'TOUCH';
  return currentAutoScheme;
}

function notifyAllSubscribers(): void {
  storeSubscribers.forEach((cb) => cb());
}

function ensureGlobalInputModeListeners(): void {
  if (globalListenersAttached || typeof window === 'undefined') return;
  globalListenersAttached = true;

  const onPointerDown = (e: PointerEvent) => {
    const now = performance.now();
    if (e.pointerType === 'touch') {
      lastTouchTimestampMs = now;
      if (currentAutoScheme !== 'TOUCH') {
        currentAutoScheme = 'TOUCH';
        if (currentPreference === 'AUTO') {
          notifyAllSubscribers();
        }
      }
      return;
    }

    if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
      if (now - lastTouchTimestampMs < TOUCH_COMPAT_MOUSE_DEBOUNCE_MS) {
        return;
      }
      if (currentAutoScheme !== 'DESKTOP') {
        currentAutoScheme = 'DESKTOP';
        if (currentPreference === 'AUTO') {
          notifyAllSubscribers();
        }
      }
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!e.isTrusted) return;
    const targetEl = e.target as HTMLElement | null;
    const tag = targetEl?.tagName?.toUpperCase() ?? '';
    if (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      Boolean(targetEl?.isContentEditable)
    ) {
      return;
    }
    if (IGNORED_KEYBOARD_KEYS.has(e.key)) return;
    if (
      performance.now() - lastTouchTimestampMs <
      TOUCH_COMPAT_MOUSE_DEBOUNCE_MS
    ) {
      return;
    }
    if (currentAutoScheme !== 'DESKTOP') {
      currentAutoScheme = 'DESKTOP';
      if (currentPreference === 'AUTO') {
        notifyAllSubscribers();
      }
    }
  };

  const onMediaChange = () => {
    const detected = detectAutoInputScheme();
    if (detected !== currentAutoScheme) {
      currentAutoScheme = detected;
      if (currentPreference === 'AUTO') {
        notifyAllSubscribers();
      }
    }
  };

  window.addEventListener('pointerdown', onPointerDown, {
    capture: true,
    passive: true,
  });
  window.addEventListener('keydown', onKeyDown, {
    capture: true,
    passive: true,
  });

  if (typeof window.matchMedia === 'function') {
    const mqlCoarseNoHover = window.matchMedia(
      '(pointer: coarse) and (hover: none)',
    );
    const mqlCoarse = window.matchMedia('(pointer: coarse)');
    mqlCoarseNoHover.addEventListener?.('change', onMediaChange);
    mqlCoarse.addEventListener?.('change', onMediaChange);
  }
}

export function setGlobalInputModePreference(pref: InputModePreference): void {
  const normalized = normalizePreference(pref);
  if (normalized === currentPreference) return;
  currentPreference = normalized;
  writePersistedInputModePreference(normalized);
  notifyAllSubscribers();
}

export interface UseInputModeResult {
  inputModePreference: InputModePreference;
  setInputModePreference: (pref: InputModePreference) => void;
  activeInputScheme: ActiveInputScheme;
  isTouchActive: boolean;
}

export function useInputMode(
  onSchemeChange?: (nextScheme: ActiveInputScheme) => void,
): UseInputModeResult {
  ensureGlobalInputModeListeners();

  const [snapshot, setSnapshot] = useState<{
    preference: InputModePreference;
    scheme: ActiveInputScheme;
  }>(() => ({
    preference: currentPreference,
    scheme: resolveActiveScheme(),
  }));

  const onSchemeChangeRef = useRef(onSchemeChange);
  onSchemeChangeRef.current = onSchemeChange;
  const prevSchemeRef = useRef<ActiveInputScheme>(snapshot.scheme);

  useEffect(() => {
    ensureGlobalInputModeListeners();
    const sync = () => {
      const nextPref = currentPreference;
      const nextScheme = resolveActiveScheme();
      setSnapshot((prev) =>
        prev.preference === nextPref && prev.scheme === nextScheme
          ? prev
          : {preference: nextPref, scheme: nextScheme},
      );
    };
    storeSubscribers.add(sync);
    sync();
    return () => {
      storeSubscribers.delete(sync);
    };
  }, []);

  useEffect(() => {
    if (prevSchemeRef.current !== snapshot.scheme) {
      prevSchemeRef.current = snapshot.scheme;
      onSchemeChangeRef.current?.(snapshot.scheme);
    }
  }, [snapshot.scheme]);

  return {
    inputModePreference: snapshot.preference,
    setInputModePreference: setGlobalInputModePreference,
    activeInputScheme: snapshot.scheme,
    isTouchActive: snapshot.scheme === 'TOUCH',
  };
}

export function useIsMobile(): boolean {
  return useInputMode().isTouchActive;
}
