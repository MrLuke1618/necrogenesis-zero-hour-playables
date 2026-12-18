import {X} from 'lucide-react';
import React, {useEffect, useRef} from 'react';
import {sanitizeDialogueAndHudText} from '../constants';
import {DESIGN_TOKENS} from '../theme';
import {gameAudio, useIsMobile} from '../utils/helper';

export type CradleAdvisoryTag = 'TELEMETRY' | 'ACCESS' | 'SYSTEM' | 'CLEARANCE';

export type CradleAdvisorySlot = 'TOP_LEFT' | 'LOWER_LEFT' | 'MID_LEFT';

export interface PlayerScreenRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function rectOverlapArea(a: PlayerScreenRect, b: PlayerScreenRect): number {
  const ox = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const oy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return ox * oy;
}

export function resolveCradleAdvisorySlot(opts: {
  playerRect: PlayerScreenRect | null;
  inDevSandbox: boolean;
  isTrainingRoom: boolean;
  hasSubtitle: boolean;
}): CradleAdvisorySlot {
  const topY = opts.inDevSandbox ? 114 : 78;
  const candidates: Array<{slot: CradleAdvisorySlot; rect: PlayerScreenRect}> = [
    {slot: 'TOP_LEFT', rect: {left: 12, top: topY, right: 416, bottom: topY + 86}},
    {slot: 'LOWER_LEFT', rect: {left: 12, top: 584, right: 332, bottom: 676}},
    {slot: 'MID_LEFT', rect: {left: 12, top: 340, right: 332, bottom: 430}},
  ];

  const blockers: PlayerScreenRect[] = [];
  if (opts.playerRect) blockers.push(opts.playerRect);
  if (opts.hasSubtitle) {
    blockers.push({left: 24, top: 528, right: 516, bottom: 672});
  }
  if (opts.isTrainingRoom) {
    blockers.push({left: 12, top: 76, right: 528, bottom: 264});
  }

  let bestSlot: CradleAdvisorySlot = opts.isTrainingRoom ? 'LOWER_LEFT' : 'TOP_LEFT';
  let bestArea = Infinity;
  for (const cand of candidates) {
    let area = 0;
    for (const blk of blockers) {
      area += rectOverlapArea(cand.rect, blk);
    }
    if (area === 0) return cand.slot;
    if (area < bestArea) {
      bestArea = area;
      bestSlot = cand.slot;
    }
  }
  return bestSlot;
}

export interface CradleAdvisoryItem {
  id: string;
  message: string;
  tag?: CradleAdvisoryTag;
}

export interface CradleAdvisoryToastProps {
  advisory: CradleAdvisoryItem | null;
  queueCount?: number;
  isPaused?: boolean;
  isVisible?: boolean;
  slot?: CradleAdvisorySlot;
  inDevSandbox?: boolean;
  embedded?: boolean;
  onDismiss: () => void;
}

const ADVISORY_DURATION_MS = 4500;

function formatAdvisoryText(raw: string): string {
  return sanitizeDialogueAndHudText(
    raw
      .replace(/\{(?:cyan|amber|crimson|violet):([^{}]+)\}/gi, '$1')
      .replace(/\s*\/\/\s*/g, ' • ')
      .replace(/\.\.\./g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  );
}

export const CradleAdvisoryToast: React.FC<CradleAdvisoryToastProps> = ({
  advisory,
  queueCount = 0,
  isPaused = false,
  isVisible = true,
  slot = 'TOP_LEFT',
  inDevSandbox = false,
  embedded = false,
  onDismiss,
}) => {
  const hookMobile = useIsMobile();
  const progressBarRef = useRef<HTMLDivElement>(null);
  const elapsedRef = useRef<number>(0);
  const lastTickRef = useRef<number>(0);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  useEffect(() => {
    elapsedRef.current = 0;
    if (progressBarRef.current) {
      progressBarRef.current.style.width = '100%';
    }
  }, [advisory?.id, isVisible]);

  useEffect(() => {
    if (!advisory || !isVisible || isPaused) return;
    lastTickRef.current = performance.now();

    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const dtMs = Math.max(0, Math.min(250, now - lastTickRef.current));
      lastTickRef.current = now;
      if (isPausedRef.current) return;

      elapsedRef.current += dtMs;
      const pct = Math.max(
        0,
        Math.min(100, (1 - elapsedRef.current / ADVISORY_DURATION_MS) * 100),
      );
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${pct.toFixed(2)}%`;
      }
      if (elapsedRef.current >= ADVISORY_DURATION_MS) {
        window.clearInterval(intervalId);
        onDismissRef.current();
      }
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [advisory?.id, isVisible, isPaused]);

  if (!advisory || !isVisible) return null;

  const cleanMsg = formatAdvisoryText(advisory.message);
  if (!cleanMsg) return null;

  const tagLabel = advisory.tag ?? 'SYSTEM';
  const isClearance = tagLabel === 'CLEARANCE';
  const accentHex = isClearance ? '#F59E0B' : '#22D3EE';

  const slotPosClass =
    slot === 'LOWER_LEFT'
      ? 'bottom-[284px] left-3 max-w-[320px]'
      : slot === 'MID_LEFT'
        ? 'top-[340px] left-3 max-w-[320px]'
        : inDevSandbox
          ? 'top-[114px] left-3 right-[124px] max-w-[404px]'
          : 'top-[78px] left-3 right-[124px] max-w-[404px]';

  const wrapperClass =
    embedded && !isClearance
      ? 'relative z-30 w-full pointer-events-none'
      : `${isClearance ? 'fixed z-[110]' : 'absolute z-30'} ${slotPosClass} pointer-events-none`;

  return (
    <div
      key={advisory.id}
      role="status"
      aria-live="polite"
      data-testid="cradle-advisory-toast"
      data-slot={slot}
      className={wrapperClass}>
      <div
        className="relative rounded-md border bg-[#070B12]/94 shadow-2xl overflow-hidden"
        style={{borderColor: isClearance ? 'rgba(245, 158, 11, 0.7)' : 'rgba(34, 211, 238, 0.45)'}}>
        <div className="px-2.5 py-1.5 flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{backgroundColor: accentHex}}
              />
              <span
                className="text-[10.5px] font-bold tracking-[0.12em] uppercase"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry, color: accentHex}}>
                CRADLE ADVISORY
              </span>
              <span
                className="px-1.5 py-0.5 rounded bg-[#0C121C] border text-[9px] font-bold tracking-wider shrink-0"
                style={{
                  fontFamily: DESIGN_TOKENS.fonts.telemetry,
                  borderColor: isClearance ? 'rgba(245, 158, 11, 0.5)' : 'rgba(34, 211, 238, 0.35)',
                  color: isClearance ? '#F59E0B' : '#94A3B8',
                }}>
                {tagLabel}
              </span>
              {queueCount > 1 && (
                <span
                  className="text-[9px] font-bold text-[#94A3B8] shrink-0"
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  +{queueCount - 1}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {!hookMobile && (
                <span
                  className="text-[9px] font-bold tracking-wider text-[#94A3B8]"
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  [TAB] DISMISS
                </span>
              )}
              <button
                type="button"
                aria-label="Dismiss Cradle Advisory"
                data-testid="cradle-advisory-dismiss-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  gameAudio.playCrispClick();
                  onDismiss();
                }}
                className={`pointer-events-auto ${
                  hookMobile
                    ? 'min-w-[48px] min-h-[48px]'
                    : 'w-6 h-6'
                } rounded bg-[#0C121C] hover:bg-[#1E293B] border border-[#22D3EE]/40 text-[#94A3B8] hover:text-[#22D3EE] flex items-center justify-center transition-colors touch-manipulation`}>
                <X size={hookMobile ? 16 : 12} />
              </button>
            </div>
          </div>

          <p
            className="text-[13px] leading-snug text-[#F8FAFC] whitespace-normal break-words"
            style={{fontFamily: DESIGN_TOKENS.fonts.body}}>
            {cleanMsg}
          </p>
        </div>

        {/* 4.5s Smooth Hairline Progress Bar */}
        <div className="w-full h-[2px] bg-[#0C121C]">
          <div
            ref={progressBarRef}
            className="h-full"
            style={{
              width: '100%',
              backgroundColor: accentHex,
              transition: 'width 120ms linear',
            }}
          />
        </div>
      </div>
    </div>
  );
};
