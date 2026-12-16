import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type FC,
  type ReactNode,
} from 'react';
import {HelpCircle} from 'lucide-react';

export interface HoverGuideInfo {
  text: string;
  hotkey?: string;
}

interface HoverGuideContextValue {
  activeGuide: HoverGuideInfo | null;
}

const HoverGuideContext = createContext<HoverGuideContextValue | null>(null);

function extractGuideFromTarget(target: EventTarget | null): HoverGuideInfo | null {
  if (!(target instanceof HTMLElement)) return null;
  const el = target.closest<HTMLElement>(
    '[data-guide], button, a, select, input, [role="button"]',
  );
  if (!el) return null;

  const customText = el.getAttribute('data-guide')?.trim();
  const hotkey = el.getAttribute('data-guide-key')?.trim() || undefined;
  if (customText) return {text: customText, hotkey};

  // Only accept descriptive sentence-length aria-label/title (never echo short button labels)
  const aria = el.getAttribute('aria-label')?.trim();
  if (aria && aria.length >= 28 && aria.includes(' ')) return {text: aria, hotkey};

  const title = el.getAttribute('title')?.trim();
  if (title && title.length >= 28 && title.includes(' ')) return {text: title, hotkey};

  return null;
}

export const HoverGuideProvider: FC<{children: ReactNode; className?: string}> = ({
  children,
  className,
}) => {
  const [activeGuide, setActiveGuide] = useState<HoverGuideInfo | null>(null);

  const onMouseOver = useCallback((e: React.MouseEvent<HTMLElement>) => {
    setActiveGuide(extractGuideFromTarget(e.target));
  }, []);

  const onMouseLeave = useCallback(() => {
    setActiveGuide(null);
  }, []);

  const onFocusIn = useCallback((e: React.FocusEvent<HTMLElement>) => {
    const info = extractGuideFromTarget(e.target);
    if (info) setActiveGuide(info);
  }, []);

  const onBlur = useCallback((e: React.FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setActiveGuide(null);
    }
  }, []);

  const value = useMemo<HoverGuideContextValue>(() => ({activeGuide}), [activeGuide]);

  return (
    <HoverGuideContext.Provider value={value}>
      <div
        className={className ?? 'contents'}
        onMouseOver={onMouseOver}
        onMouseLeave={onMouseLeave}
        onFocus={onFocusIn}
        onBlur={onBlur}>
        {children}
      </div>
    </HoverGuideContext.Provider>
  );
};

export const HoverGuideBar: FC<{
  defaultText: string;
  className?: string;
}> = ({defaultText, className = ''}) => {
  const ctx = useContext<HoverGuideContextValue | null>(HoverGuideContext);
  const guide = ctx?.activeGuide ?? null;
  const displayText = guide?.text || defaultText;

  return (
    <div
      data-testid="hover-guide-bar"
      aria-live="polite"
      className={`min-h-[52px] shrink-0 border-t border-[#22D3EE]/45 bg-[#06090F]/98 px-4 sm:px-5 py-2.5 flex items-center gap-3 select-none ${className}`}>
      <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#22D3EE]/60 bg-[#0B1726] text-xs font-bold uppercase tracking-wider text-[#22D3EE] font-mono">
        <HelpCircle size={14} className="shrink-0" />
        <span>GUIDE</span>
      </span>

      {guide?.hotkey && (
        <span className="shrink-0 px-2 py-0.5 rounded border border-amber-400/60 bg-[#1B1408] text-xs font-bold text-amber-300 font-mono">
          {guide.hotkey}
        </span>
      )}

      <span
        className={`text-sm sm:text-base leading-snug ${
          guide ? 'font-medium text-slate-100' : 'text-slate-300'
        }`}>
        {displayText}
      </span>
    </div>
  );
};
