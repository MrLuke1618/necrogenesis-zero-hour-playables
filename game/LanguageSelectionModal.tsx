import {Check, Globe} from 'lucide-react';
import React, {useEffect, useRef, useState} from 'react';
import {TacticalModalShell} from '../components/TacticalModalShell';
import {DESIGN_TOKENS} from '../theme';
import {useIsMobile} from '../hooks/useInputMode';
import {gameAudio} from '../utils/helper';
import {
  LOCALE_LIST,
  LocaleCode,
  useLocalization,
} from './localizationDirector';

interface LanguageSelectionModalProps {
  isOpen: boolean;
  isFirstLaunch: boolean;
  onConfirmed: (locale: LocaleCode) => void;
  onCancel?: () => void;
}

interface CryoVaporParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

const FONT_DISPLAY = DESIGN_TOKENS.fonts.display;
const FONT_BODY = DESIGN_TOKENS.fonts.body;
const FONT_TELEMETRY = DESIGN_TOKENS.fonts.telemetry;

export const LanguageSelectionModal: React.FC<LanguageSelectionModalProps> = ({
  isOpen,
  isFirstLaunch,
  onConfirmed,
  onCancel,
}) => {
  const vaporCanvasRef = useRef<HTMLCanvasElement>(null);
  const isMobile = useIsMobile();
  const {locale, pack, previewLocale, confirmLocale} = useLocalization();
  const initialLocaleRef = useRef<LocaleCode>(locale);
  const [selectedCode, setSelectedCode] = useState<LocaleCode>(locale);

  useEffect(() => {
    if (isOpen) {
      initialLocaleRef.current = locale;
      setSelectedCode(locale);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    let raf = 0;
    const particles: CryoVaporParticle[] = Array.from(
      {length: 34},
      (_, idx) => ({
        x: ((idx * 79) % 1000) / 1000,
        y: ((idx * 137) % 1000) / 1000,
        vx: (0.008 + (idx % 5) * 0.003) * (idx % 2 === 0 ? 1 : 0.65),
        vy: -(0.006 + (idx % 4) * 0.0025),
        radius: 16 + (idx % 6) * 14,
        alpha: 0.04 + (idx % 4) * 0.016,
        phase: idx * 0.7,
      }),
    );

    let lastTime = performance.now();
    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const cvs = vaporCanvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const w = cvs.width;
        const h = cvs.height;
        ctx.clearRect(0, 0, w, h);

        const bgGrad = ctx.createRadialGradient(
          w * 0.5,
          h * 0.42,
          w * 0.08,
          w * 0.5,
          h * 0.5,
          w * 0.72,
        );
        bgGrad.addColorStop(0, 'rgba(34, 211, 238, 0.08)');
        bgGrad.addColorStop(0.6, 'rgba(12, 18, 28, 0.72)');
        bgGrad.addColorStop(1, 'rgba(6, 9, 15, 0.94)');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        const t = now / 1000;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x = (p.x + p.vx * dt + 1) % 1;
          p.y = (p.y + p.vy * dt + 1) % 1;
          const px = p.x * w;
          const py = p.y * h;
          const r = Math.max(2, p.radius + Math.sin(t * 1.4 + p.phase) * 4);
          const grad = ctx.createRadialGradient(px, py, 0, px, py, r);
          grad.addColorStop(0, `rgba(34, 211, 238, ${p.alpha})`);
          grad.addColorStop(1, 'rgba(34, 211, 238, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.save();
        ctx.fillStyle = 'rgba(239, 68, 68, 0.055)';
        ctx.font = `700 44px ${FONT_TELEMETRY}`;
        ctx.textAlign = 'center';
        ctx.fillText('00:00:00 • ZERO HOUR', w * 0.5, h * 0.14);
        ctx.fillText('00:00:00 • MIDNIGHT PURGE', w * 0.5, h * 0.91);
        ctx.restore();

        ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
        for (let y = 0; y < h; y += 4) {
          ctx.fillRect(0, y, w, 1);
        }
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectCell = (code: LocaleCode) => {
    gameAudio.playCrispClick();
    setSelectedCode(code);
    previewLocale(code);
  };

  const handleConfirm = () => {
    gameAudio.playConfirmSelect();
    confirmLocale(selectedCode);
    onConfirmed(selectedCode);
  };

  const handleDismiss = () => {
    if (isFirstLaunch || !onCancel) {
      handleConfirm();
      return;
    }
    gameAudio.playCrispClick();
    previewLocale(initialLocaleRef.current);
    onCancel();
  };

  return (
    <TacticalModalShell
      ariaLabel={pack.langModal.title}
      title={pack.langModal.title}
      subtitle={pack.langModal.telemetryHeader}
      icon={<Globe size={20} />}
      zIndex={95}
      onClose={!isFirstLaunch && onCancel ? handleDismiss : undefined}
      closeLabel={pack.langModal.closeBtn}
      bodyClassName="relative p-4 md:p-5 flex flex-col"
      footerLeft={<span className="truncate">{pack.langModal.previewHint}</span>}
      footerRight={
        <button
          type="button"
          autoFocus
          data-testid="language-confirm-button"
          onClick={handleConfirm}
          style={{fontFamily: FONT_DISPLAY}}
          className="min-h-[40px] px-6 py-1.5 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 border border-[#22D3EE] text-[#06090F] font-bold text-[14px] tracking-[0.1em] flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.28)] focus:outline-none focus:ring-2 focus:ring-[#F8FAFC] transition-all">
          <Check size={16} />
          <span>{pack.langModal.confirmBtn}</span>
        </button>
      }>
      <canvas
        ref={vaporCanvasRef}
        width={960}
        height={540}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-45"
      />

      <div className="relative z-10 h-full overflow-y-auto pr-2 dark-scroll touch-auto flex flex-col gap-3">
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#CBD5E1] border-b border-[#1E293B] pb-2.5">
          <span>{pack.langModal.subtitle}</span>
          <span
            className="text-[12px] font-semibold tracking-widest text-[#94A3B8]"
            style={{fontFamily: FONT_TELEMETRY}}>
            10-LOCALE PACKS • SYNCED
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-auto">
          {LOCALE_LIST.map((item) => {
            const isSelected = selectedCode === item.code;
            const isPrimaryPair = item.isPrimary;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => handleSelectCell(item.code)}
                className={`${
                  isMobile ? 'min-h-[68px]' : 'min-h-[68px]'
                } px-4 py-2.5 rounded-md border text-left transition-all flex items-center justify-between gap-3 focus:outline-none focus:ring-2 focus:ring-[#22D3EE] ${
                  isSelected
                    ? 'border-[#22D3EE] bg-[#22D3EE]/12 shadow-[0_0_18px_rgba(34,211,238,0.18)]'
                    : 'border-[#1E293B] bg-[#06090F]/90 hover:border-[#334155]'
                }`}>
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-12 h-10 shrink-0 rounded border flex items-center justify-center text-[13px] font-bold tracking-widest ${
                      isSelected
                        ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE]'
                        : 'border-[#1E293B] bg-[#0C121C] text-[#94A3B8]'
                    }`}
                    style={{fontFamily: FONT_TELEMETRY}}>
                    {item.code}
                  </span>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[15px] font-semibold text-[#F8FAFC] leading-tight truncate">
                        {item.nativeTitle}
                      </span>
                      {isPrimaryPair && (
                        <span
                          className="px-1.5 py-0.5 rounded text-[11px] font-semibold tracking-wider border border-[#1E293B] bg-[#0C121C] text-[#CBD5E1] shrink-0"
                          style={{fontFamily: FONT_TELEMETRY}}>
                          {item.code === 'VI'
                            ? 'CHÍNH'
                            : pack.langModal.primaryBadge}
                        </span>
                      )}
                    </div>
                    <div className="text-[13px] text-[#94A3B8] leading-tight truncate mt-0.5">
                      {item.englishDesc}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isSelected && (
                    <span
                      className="text-[12px] font-semibold tracking-widest text-[#22D3EE] hidden sm:inline"
                      style={{fontFamily: FONT_TELEMETRY}}>
                      {pack.langModal.activeLabel}
                    </span>
                  )}
                  <span
                    className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-all ${
                      isSelected
                        ? 'border-[#22D3EE] bg-[#22D3EE] shadow-[0_0_10px_rgba(34,211,238,0.85)]'
                        : 'border-[#334155] bg-transparent'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </TacticalModalShell>
  );
};
