import {X} from 'lucide-react';
import React, {useId, useRef} from 'react';
import {DESIGN_TOKENS} from '../theme';
import {
  gameAudio,
  useIsMobile,
  useOverlayFocusNavigation,
} from '../utils/helper';

export interface TacticalModalShellProps {
  ariaLabel: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  accentColor?: string;
  zIndex?: number;
  autoFocus?: boolean;
  onClose?: () => void;
  closeLabel?: string;
  headerTabs?: React.ReactNode;
  headerRight?: React.ReactNode;
  footerLeft?: React.ReactNode;
  footerRight?: React.ReactNode;
  bodyClassName?: string;
  onBackdropClick?: () => void;
  children: React.ReactNode;
}

/**
 * UNIFIED TACTICAL MODAL SHELL
 * Single shared modal frame across all Main Menu & In-Game panels:
 * - Full-viewport opaque backdrop (blocks 100% of underlying UI/canvas bleed-through)
 * - Locked 1200x760 outer frame (`w-[min(1200px,94vw)] h-[min(760px,86vh)]`)
 * - Stationary `h-16` header with icon, title, optional tab bar & top-right `[ESC / CLOSE]`
 * - Role-adaptive `flex-1 min-h-0 overflow-hidden` body
 * - Stationary `h-14` footer with telemetry & primary/secondary CTA bar
 */
export const TacticalModalShell: React.FC<TacticalModalShellProps> = ({
  ariaLabel,
  title,
  subtitle,
  icon,
  accentColor,
  zIndex = 60,
  autoFocus = true,
  onClose,
  closeLabel = 'CLOSE',
  headerTabs,
  headerRight,
  footerLeft,
  footerRight,
  bodyClassName = 'p-4 md:p-5 flex flex-col',
  onBackdropClick,
  children,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const isMobile = useIsMobile();
  const sanitizedTitle = title.replace(/\s*\/\/\s*/g, ' • ');
  const sanitizedSubtitle = subtitle?.replace(/\s*\/\/\s*/g, ' • ');

  useOverlayFocusNavigation(dialogRef, autoFocus);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={titleId}
      data-overlay-container=""
      data-playground-modal="true"
      onClick={onBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070D]/95 backdrop-blur-md px-2.5 pt-[76px] pb-3 select-none touch-auto"
      style={{
        zIndex,
        fontFamily: DESIGN_TOKENS.fonts.body,
      }}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={
          accentColor
            ? {borderLeftWidth: '3px', borderLeftColor: accentColor}
            : undefined
        }
        className="w-[min(516px,95vw)] h-[min(864px,calc(100dvh-88px))] max-w-[516px] max-h-[calc(100dvh-88px)] flex flex-col overflow-hidden rounded-lg bg-[#0A0F18] border border-[#1E293B] shadow-2xl text-[#F8FAFC]">
        {/* FIXED HEADER ZONE (min-h-16 shrink-0) */}
        <header className="min-h-16 shrink-0 border-b border-[#1E293B] bg-[#06090F]/80 px-4 md:px-5 py-2 flex items-center justify-between gap-2.5">
          <div
            className={`flex items-center gap-2 min-w-0 ${
              headerTabs
                ? 'shrink-0 max-w-[36%]'
                : 'shrink-0 max-w-[56%] sm:max-w-[50%]'
            }`}>
            {icon && (
              <span className="shrink-0 flex items-center justify-center text-[#22D3EE]">
                {icon}
              </span>
            )}
            <div className="min-w-0 leading-tight">
              <h2
                id={titleId}
                className="text-sm sm:text-base md:text-lg font-bold tracking-wider text-[#F8FAFC] whitespace-nowrap leading-tight"
                style={{
                  fontFamily: DESIGN_TOKENS.fonts.display,
                  fontWeight: 700,
                }}>
                {sanitizedTitle}
              </h2>
              {sanitizedSubtitle && (
                <div
                  className="text-[11px] font-semibold tracking-wider text-[#94A3B8] whitespace-normal break-words leading-tight mt-0.5"
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  {sanitizedSubtitle}
                </div>
              )}
            </div>
          </div>

          {headerTabs && (
            <div className="flex-1 min-w-0 flex items-center overflow-x-auto md:overflow-visible no-scrollbar touch-auto">
              <div className="mx-auto flex items-center min-w-0">
                {headerTabs}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0 ml-auto">
            {headerRight}
            {onClose && (
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  onClose();
                }}
                aria-label={`${closeLabel} [ESC]`}
                data-guide="Close this window and return to the previous screen without losing your current progress."
                data-guide-key="[ESC]"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                className="min-h-[48px] min-w-[48px] px-3.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[14px] font-bold tracking-wider text-[#E2E8F0] hover:text-[#F8FAFC] flex items-center justify-center gap-1.5 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22D3EE]">
                <span className="hidden sm:inline text-[#94A3B8]">ESC /</span>
                <span className="hidden md:inline">{closeLabel}</span>
                <X size={15} className="shrink-0" />
              </button>
            )}
          </div>
        </header>

        {/* ROLE-ADAPTIVE BODY ZONE (flex-1 min-h-0 overflow-hidden) */}
        <div className={`flex-1 min-h-0 overflow-hidden ${bodyClassName}`}>
          {children}
        </div>

        {/* FIXED FOOTER ZONE (min-h-14 shrink-0) */}
        {(footerLeft || footerRight) && (
          <footer className="min-h-14 shrink-0 border-t border-[#1E293B] bg-[#06090F]/80 px-5 py-2 flex items-center justify-between gap-4">
            <div
              className="min-w-0 flex-1 flex items-center gap-2.5 text-[12px] text-[#94A3B8] whitespace-normal break-words leading-snug"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              {footerLeft}
            </div>
            {footerRight && (
              <div className="shrink-0 flex items-center gap-2.5 ml-auto">
                {footerRight}
              </div>
            )}
          </footer>
        )}
      </div>
    </div>
  );
};
