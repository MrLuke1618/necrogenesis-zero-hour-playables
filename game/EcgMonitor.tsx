import React, {useEffect, useRef} from 'react';
import {getActiveGraphicsProfile} from './graphicsSettings';
import {HazardSourceId} from './types';

interface EcgMonitorProps {
  hp: number;
  maxHp: number;
  infected: boolean;
  poisoned?: boolean;
  toxic?: boolean;
  frozen?: boolean;
  stamina: number;
  maxStamina: number;
  defeatHazardSource?: HazardSourceId | null;
  variant?: 'bar' | 'corner';
  isMobile?: boolean;
  isPaused?: boolean;
  onQuickHeal?: () => void;
}

export const EcgMonitor: React.FC<EcgMonitorProps> = ({
  hp,
  maxHp,
  infected,
  poisoned = false,
  toxic = false,
  frozen = false,
  stamina,
  maxStamina,
  defeatHazardSource = null,
  variant = 'bar',
  isMobile = false,
  isPaused = false,
  onQuickHeal,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastHealTapRef = useRef<number>(0);
  const hpRef = useRef({
    hp,
    maxHp,
    infected: infected || poisoned || toxic,
    toxic,
    frozen,
    defeatHazardSource,
    isCorner: variant === 'corner',
  });
  hpRef.current = {
    hp,
    maxHp,
    infected: infected || poisoned || toxic,
    toxic,
    frozen,
    defeatHazardSource,
    isCorner: variant === 'corner',
  };

  const isAcidStatic = hp <= 0 && defeatHazardSource === 'SPITTER_ACID';
  const ratio = maxHp > 0 ? Math.max(0, Math.min(1, hp / maxHp)) : 0;
  const statusLabel = isAcidStatic
    ? 'STATIC'
    : hp <= 0
      ? 'DOWN'
      : frozen && ratio >= 0.305
        ? 'FROZEN'
        : ratio >= 0.655
          ? 'FINE'
          : ratio >= 0.305
            ? 'CAUTION'
            : 'DANGER';
  const statusColor =
    hp <= 0
      ? '#EF4444'
      : frozen && ratio >= 0.305
        ? '#22D3EE'
        : ratio >= 0.655
          ? '#22D3EE'
          : ratio >= 0.305
            ? '#F59E0B'
            : '#EF4444';

  useEffect(() => {
    if (isPaused) return;
    let raf = 0;
    let phase = 0;
    let lastT = performance.now();
    let lastDrawMs = 0;

    const renderWave = (now: number) => {
      const minIntervalMs =
        getActiveGraphicsProfile().shadowQuality === 'simple' ? 66 : 32;
      if (now - lastDrawMs < minIntervalMs) {
        raf = requestAnimationFrame(renderWave);
        return;
      }
      lastDrawMs = now;
      const dt = Math.min(0.08, (now - lastT) / 1000);
      lastT = now;

      const cur = hpRef.current;
      const r = cur.maxHp > 0 ? Math.max(0, cur.hp / cur.maxHp) : 0;
      const speed =
        cur.hp <= 0 ? 0.6 : r >= 0.655 ? 1.35 : r >= 0.305 ? 2.15 : 3.45;
      phase = (phase + dt * speed) % 1;

      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const w = cvs.width;
        const h = cvs.height;
        if (cur.isCorner) {
          ctx.clearRect(0, 0, w, h);
        } else {
          ctx.fillStyle = '#07090D';
          ctx.fillRect(0, 0, w, h);
        }

        // Subtle CRT grid lines
        ctx.strokeStyle =
          cur.hp <= 0 && cur.defeatHazardSource === 'SPITTER_ACID'
            ? 'rgba(217, 4, 41, 0.25)'
            : 'rgba(46, 196, 182, 0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, cur.isCorner ? h * 0.62 : h / 2);
        ctx.lineTo(w, cur.isCorner ? h * 0.62 : h / 2);
        ctx.stroke();

        if (cur.hp <= 0 && cur.defeatHazardSource === 'SPITTER_ACID') {
          // Crimson static interference scramble
          for (let s = 0; s < 14; s++) {
            const sy = Math.floor(((s * 7 + now * 0.11) % h));
            ctx.fillStyle =
              s % 4 === 0
                ? 'rgba(132, 204, 22, 0.35)'
                : 'rgba(217, 4, 41, 0.42)';
            ctx.fillRect(0, sy, w, 1.5);
          }
          ctx.strokeStyle = '#FF1E42';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let x = 0; x < w; x += 2) {
            const jitter =
              Math.sin(x * 1.9 + now * 0.08) * 7 +
              Math.cos(x * 3.7 - now * 0.12) * 4;
            const py = h * 0.5 + jitter;
            if (x === 0) ctx.moveTo(x, py);
            else ctx.lineTo(x, py);
          }
          ctx.stroke();
          raf = requestAnimationFrame(renderWave);
          return;
        }

        const waveColor =
          cur.hp <= 0
            ? '#EF4444'
            : cur.frozen && r >= 0.305
              ? '#22D3EE'
              : cur.toxic && r >= 0.305
                ? Math.sin(now * 0.008) > 0
                  ? '#10B981'
                  : '#A855F7'
                : r >= 0.655
                  ? '#22D3EE'
                  : r >= 0.305
                    ? '#F59E0B'
                    : '#EF4444';

        ctx.strokeStyle = waveColor;
        ctx.lineWidth = 1.8;
        ctx.beginPath();

        for (let x = 0; x < w; x++) {
          const u = (x / w + phase) % 1;
          let yOffset = 0;
          if (cur.hp > 0) {
            if (u > 0.42 && u < 0.46) {
              yOffset = -3;
            } else if (u >= 0.46 && u < 0.49) {
              yOffset = 4;
            } else if (u >= 0.49 && u < 0.53) {
              yOffset = -11 * (r < 0.3 ? 1.15 : 1);
            } else if (u >= 0.53 && u < 0.57) {
              yOffset = 7;
            } else if (u >= 0.62 && u < 0.69) {
              yOffset = -3.5;
            }
            if (cur.infected) {
              yOffset += Math.sin((x + now * 0.04) * 0.35) * 1.4;
            }
          }
          const py = h * (cur.isCorner ? 0.62 : 0.54) + yOffset;
          if (x === 0) ctx.moveTo(x, py);
          else ctx.lineTo(x, py);
        }
        ctx.stroke();
      }

      raf = requestAnimationFrame(renderWave);
    };

    raf = requestAnimationFrame(renderWave);
    return () => cancelAnimationFrame(raf);
  }, [isPaused]);

  const staminaPct =
    maxStamina > 0
      ? Math.max(0, Math.min(100, (stamina / maxStamina) * 100))
      : 0;

  if (variant === 'corner') {
    const isStaminaFull = staminaPct >= 99.2;
    const isDangerState = hp > 0 && ratio < 0.305;
    const triggerTapHeal = () => {
      const nowMs = Date.now();
      if (nowMs - lastHealTapRef.current < 260) return;
      lastHealTapRef.current = nowMs;
      onQuickHeal?.();
    };
    return (
      <div className="flex flex-col gap-1 select-none">
        <button
          type="button"
          onPointerUp={(e) => {
            if (e.pointerType === 'touch') {
              e.stopPropagation();
              triggerTapHeal();
            }
          }}
          onClick={(e) => {
            e.stopPropagation();
            triggerTapHeal();
          }}
          title={
            isMobile
              ? 'Biometric ECG Monitor: Tap for Quick Heal'
              : 'Biometric ECG Monitor — Click or press [X] for Quick-Heal'
          }
          className={`relative ${
            isMobile
              ? 'w-[156px] h-[48px] min-h-[48px] touch-manipulation'
              : 'w-[160px] h-[44px]'
          } rounded-[6px] overflow-hidden text-left transition-colors group cursor-pointer`}
          style={{
            backgroundColor: 'rgba(10, 14, 18, 0.90)',
            border: isDangerState
              ? '1px solid rgba(217, 4, 41, 0.75)'
              : '1px solid rgba(148, 163, 184, 0.24)',
          }}>
          <canvas
            ref={canvasRef}
            width={160}
            height={44}
            className="w-full h-full block opacity-85"
          />
          <div className="absolute inset-0 px-2 py-1 flex flex-col justify-between pointer-events-none">
            <div className="flex items-center justify-between gap-1">
              <span
                className={`text-[11px] font-bold tracking-[0.14em] leading-none ${
                  isDangerState ? 'animate-pulse' : ''
                }`}
                style={{
                  color: statusColor,
                  fontFamily: "'JetBrains Mono', monospace",
                  textShadow: '0 1px 4px rgba(0,0,0,0.9)',
                }}>
                {statusLabel}
              </span>
              <div className="flex items-center gap-1">
                {(infected || toxic || poisoned || frozen) && (
                  <span
                    title={
                      frozen
                        ? 'FROZEN'
                        : toxic
                          ? 'TOXIC'
                          : poisoned
                            ? 'ACID'
                            : 'INFECTED'
                    }
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{
                      backgroundColor: frozen
                        ? '#22D3EE'
                        : toxic
                          ? '#A855F7'
                          : poisoned
                            ? '#A7F432'
                            : '#F59E0B',
                      boxShadow: `0 0 6px ${
                        frozen
                          ? '#22D3EE'
                          : toxic
                            ? '#A855F7'
                            : poisoned
                              ? '#A7F432'
                              : '#F59E0B'
                      }`,
                    }}
                  />
                )}
                <span
                  className="text-[9.5px] font-bold text-slate-300/90 leading-none"
                  style={{fontFamily: "'JetBrains Mono', monospace"}}>
                  {Math.ceil(Math.max(0, hp))}
                </span>
              </div>
            </div>
            {isMobile && (
              <div
                className="text-[8.5px] font-bold tracking-[0.12em] text-[#22D3EE]/85 leading-none self-end"
                style={{fontFamily: "'JetBrains Mono', monospace"}}>
                TAP HEAL
              </div>
            )}
          </div>
        </button>

        {/* Thin 4px Stamina / Sprint Bar fading to 35% opacity when at 100% */}
        <div
          className={`${
            isMobile ? 'w-[156px]' : 'w-[160px]'
          } h-[4px] rounded-full overflow-hidden transition-opacity duration-300`}
          style={{
            backgroundColor: 'rgba(10, 14, 18, 0.72)',
            border: '1px solid rgba(148, 163, 184, 0.18)',
            opacity: isStaminaFull ? 0.35 : 1,
          }}>
          <div
            className="h-full transition-all duration-75"
            style={{
              width: `${staminaPct}%`,
              backgroundColor: staminaPct < 25 ? '#F4A261' : '#2EC4B6',
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 bg-[#07090D] border border-slate-800 rounded px-2 py-1">
      <canvas
        ref={canvasRef}
        width={88}
        height={26}
        className="rounded border border-slate-800/90 shrink-0"
      />
      <div className="flex flex-col leading-none gap-1">
        <div className="flex items-center gap-1.5">
          <span
            className="text-[11px] font-bold tracking-wider"
            style={{color: statusColor}}>
            {statusLabel}
          </span>
          <span className="text-[10px] text-slate-400">
            {Math.ceil(Math.max(0, hp))}/{maxHp}
          </span>
          {infected && (
            <span className="text-[10px] font-bold px-1 py-0.5 rounded bg-[#F4A261]/20 text-[#F4A261] border border-[#F4A261]/50 animate-pulse">
              INFECTED
            </span>
          )}
          {toxic && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#2E1065]/90 text-[#6EE7B7] border border-[#A855F7] shadow-[0_0_10px_rgba(168,85,247,0.55)] animate-pulse">
              TOXIC DRAIN
            </span>
          )}
          {poisoned && !toxic && (
            <span className="text-[10px] font-bold px-1 py-0.5 rounded bg-[#84CC16]/20 text-[#BEF264] border border-[#84CC16]/60 animate-pulse">
              ACID
            </span>
          )}
          {frozen && (
            <span className="text-[10px] font-bold px-1 py-0.5 rounded bg-[#22D3EE]/20 text-[#22D3EE] border border-[#22D3EE]/60 animate-pulse">
              FROZEN
            </span>
          )}
        </div>
        <div className="w-24 h-1.5 bg-slate-900 rounded overflow-hidden border border-slate-800">
          <div
            className="h-full transition-all duration-75"
            style={{
              width: `${staminaPct}%`,
              backgroundColor: staminaPct < 25 ? '#F4A261' : '#2EC4B6',
            }}
          />
        </div>
      </div>
    </div>
  );
};
