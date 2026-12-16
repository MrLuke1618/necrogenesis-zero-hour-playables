import {Check, Sparkles, X} from 'lucide-react';
import React, {useEffect, useRef, useState} from 'react';
import {gameAudio} from '../utils/helper';
import {DIFFICULTY_SPECS} from './difficulty';
import {ITEM_REGISTRY} from './items';
import {ProceduralItemIcon} from './ProceduralIcons';
import {
  HC_DISTILL_REAGENTS,
  NM_CATALYSTS,
  PRISM_DETENT_ANGLES,
  STD_CHEM_FLASKS,
  SeededPuzzleConfig,
  WIRE_PIN_COLORS,
  formatCompassLabel,
  formatEmblemDisplayName,
} from './puzzleEngine';
import {formatTime} from '../utils/helper';
import {
  CompassRotation,
  CryoSynthCyclePhase,
  DifficultyId,
  EmblemItemId,
  LoreIllustrationId,
  OperativeId,
  PedestalSocketState,
  SocketedEmblemKey,
} from './types';

interface PinnedClueCard {
  id: string;
  title: string;
  sourceLocation: string;
  unlocked: boolean;
  lines: string[];
}

const PinnedCluesSidePanel: React.FC<{
  difficulty: DifficultyId;
  localWorkedRule: string;
  clues: PinnedClueCard[];
}> = ({difficulty, localWorkedRule, clues}) => {
  const dSpec = DIFFICULTY_SPECS[difficulty];
  return (
    <aside className="lg:col-span-5 bg-[#060B12] border border-slate-800 rounded-lg p-3 flex flex-col min-h-0 max-h-[410px] overflow-y-auto touch-auto gap-2">
      <div className="flex items-center justify-between gap-1 border-b border-slate-800 pb-1.5 shrink-0">
        <span className="text-[10.5px] font-bold tracking-[0.16em] text-[#2EC4B6]">
          PINNED CLUES / FIELD NOTES
        </span>
        <span
          className="px-1.5 py-0.5 rounded text-[9px] font-bold border"
          style={{
            color: dSpec.accentColor,
            borderColor: `${dSpec.accentColor}66`,
            backgroundColor: `${dSpec.accentColor}18`,
          }}>
          {dSpec.shortBadge}
        </span>
      </div>

      {/* Local Machine Plaque (Always readable right beside the machine!) */}
      <div className="bg-[#0B131E] border border-[#2EC4B6]/40 rounded p-2 text-[10.5px] text-slate-200 leading-snug shrink-0">
        <div className="font-bold text-[#2EC4B6] mb-0.5">
          LOCAL MACHINE PLAQUE (WORKED RULE):
        </div>
        <div>{localWorkedRule}</div>
      </div>

      {/* Auto-Pinned Run Clues & Missing Clue Guidance */}
      <div className="space-y-2">
        {clues.map((cl) => (
          <div
            key={cl.id}
            className={`rounded border p-2 text-[10.5px] leading-snug ${
              cl.unlocked
                ? 'bg-[#091418] border-[#F4A261]/65 text-slate-100'
                : 'bg-slate-950/70 border-dashed border-slate-800 text-slate-400'
            }`}>
            <div className="flex items-center justify-between gap-1 mb-0.5">
              <span
                className={`font-bold ${
                  cl.unlocked ? 'text-[#FFF3B0]' : 'text-slate-400'
                }`}>
                {cl.unlocked ? `★ ${cl.title}` : `[UNINSPECTED] ${cl.title}`}
              </span>
            </div>
            {cl.unlocked ? (
              <div className="space-y-0.5 text-slate-200">
                {cl.lines.map((ln, idx) => (
                  <div key={idx}>{ln}</div>
                ))}
              </div>
            ) : (
              <div className="text-[10px] text-[#F4A261]">
                WHERE TO LOOK: Inspect or collect at{' '}
                <strong>{cl.sourceLocation}</strong> to auto-pin here!
              </div>
            )}
          </div>
        ))}
      </div>
    </aside>
  );
};

// =============================================================================
// PUZZLE A — SUPPLY LOCKER (3-DIGIT ROTARY / 4-PIN WIRE-BRIDGE / CRT OSCILLOSCOPE)
// =============================================================================
export const SupplyLockerMultiPuzzle: React.FC<{
  difficulty: DifficultyId;
  puzzleConfig: SeededPuzzleConfig;
  lockerUnlocked: boolean;
  collectedLoreIds: LoreIllustrationId[];
  inspectedIds: string[];
  onUnlockSuccess: () => {ok: boolean; message: string};
  onClose: () => void;
  embedded?: boolean;
}> = ({
  difficulty,
  puzzleConfig,
  lockerUnlocked,
  collectedLoreIds,
  inspectedIds,
  onUnlockSuccess,
  onClose,
  embedded = false,
}) => {
  const [feedback, setFeedback] = useState<string>('');

  // Standard: 3-Digit Rotary Tumblers
  const [rotary, setRotary] = useState<[number, number, number]>([0, 0, 0]);

  // Hardcore: 4-Pin Color Wire-Bridge (left pin 0..3 -> socket 1..4 or null)
  const [selectedLeftPin, setSelectedLeftPin] = useState<number>(0);
  const [wireLinks, setWireLinks] = useState<(number | null)[]>([
    null,
    null,
    null,
    null,
  ]);

  // Nightmare: Live 60 FPS Oscilloscope Frequency & Amplitude Tuner
  const [oscHz, setOscHz] = useState<number>(50);
  const [oscDb, setOscDb] = useState<number>(45);
  const oscCanvasRef = useRef<HTMLCanvasElement>(null);

  const isPhaseLocked =
    Math.abs(oscHz - puzzleConfig.oscTargetHz) === 0 &&
    Math.abs(oscDb - puzzleConfig.oscTargetDb) === 0;

  useEffect(() => {
    if (difficulty !== 'nightmare') return;
    let raf = 0;
    const drawOsc = (now: number) => {
      const cvs = oscCanvasRef.current;
      if (!cvs) return;
      const ctx = cvs.getContext('2d');
      if (!ctx) return;

      const W = 420;
      const H = 156;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cvs.width !== Math.floor(W * dpr) || cvs.height !== Math.floor(H * dpr)) {
        cvs.width = Math.floor(W * dpr);
        cvs.height = Math.floor(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const t = now / 1000;
      ctx.fillStyle = '#03110B';
      ctx.fillRect(0, 0, W, H);

      // Phosphor graticule grid
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.16)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= W; gx += 35) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy <= H; gy += 26) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      const locked =
        Math.abs(oscHz - puzzleConfig.oscTargetHz) === 0 &&
        Math.abs(oscDb - puzzleConfig.oscTargetDb) === 0;

      // 1. Target Seeded Reference Waveform (Dashed Amber/Emerald Guide Wave)
      ctx.save();
      ctx.strokeStyle = locked ? '#FFF3B0' : 'rgba(244, 162, 97, 0.72)';
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      const targetCycles = puzzleConfig.oscTargetHz / 18;
      const targetAmpPx = (puzzleConfig.oscTargetDb / 100) * 62;
      for (let x = 0; x <= W; x += 3) {
        const u = x / W;
        const y =
          H / 2 +
          Math.sin(u * Math.PI * 2 * targetCycles + t * 2.8) * targetAmpPx;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // 2. Player's Live Tuned Sine-Wave (Solid Bright CRT Green)
      ctx.strokeStyle = locked ? '#2EC4B6' : '#34D399';
      ctx.lineWidth = locked ? 3.2 : 2.4;
      ctx.beginPath();
      const liveCycles = oscHz / 18;
      const liveAmpPx = (oscDb / 100) * 62;
      for (let x = 0; x <= W; x += 2) {
        const u = x / W;
        const y =
          H / 2 + Math.sin(u * Math.PI * 2 * liveCycles + t * 2.8) * liveAmpPx;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = locked ? '#FFF3B0' : '#6EE7B7';
      ctx.font = "bold 10px 'Share Tech Mono', monospace";
      ctx.textAlign = 'left';
      ctx.fillText(`LIVE: ${oscHz} Hz @ ${oscDb} dB`, 10, 16);
      ctx.textAlign = 'right';
      ctx.fillText(
        locked ? '● PHASE-LOCK ENGAGED!' : 'ALIGN TO DASHED TARGET WAVE',
        W - 10,
        16,
      );

      raf = requestAnimationFrame(drawOsc);
    };
    raf = requestAnimationFrame(drawOsc);
    return () => cancelAnimationFrame(raf);
  }, [difficulty, oscHz, oscDb, puzzleConfig]);

  const hasGuardLog = collectedLoreIds.includes('lore_16_guard_sticky');
  const hasDualKey =
    collectedLoreIds.includes('lore_01_cannery_clipping') ||
    collectedLoreIds.includes('lore_08_gate_lockout');
  const hasBenchZero = collectedLoreIds.includes('lore_09_triage_log');
  const hasMedPlaque = inspectedIds.includes('hs_med_monitor');

  const pinnedClues: PinnedClueCard[] =
    difficulty === 'standard'
      ? [
          {
            id: 'cl_std_rotary',
            title: 'File #09: Guard Shift Roster (Rotary Sketch)',
            sourceLocation: '1F-01 Front Gate Guard Booth',
            unlocked: hasGuardLog,
            lines: [
              `Circled 3-Digit Rotary Combination: [${puzzleConfig.stdRotaryDigits[0]}] - [${puzzleConfig.stdRotaryDigits[1]}] - [${puzzleConfig.stdRotaryDigits[2]}]`,
            ],
          },
          {
            id: 'cl_med_plaque',
            title: '1F-06 Triage Calibration Note',
            sourceLocation: '1F-06 Medical Triage North Monitor',
            unlocked: hasMedPlaque,
            lines: [
              'Confirms the Guard Shift Roster at 1F-01 Front Gate lists this locker code.',
            ],
          },
        ]
      : difficulty === 'hardcore'
        ? [
            {
              id: 'cl_hc_red',
              title: 'File #09: [RED STAMP] Jumper Schematic',
              sourceLocation: '1F-01 Guard Booth / 1F-10 Dispatch',
              unlocked: hasGuardLog || inspectedIds.includes('hs_sec_shells'),
              lines: [puzzleConfig.wireRedStampClue],
            },
            {
              id: 'cl_hc_teal',
              title: '1F-02 Breakroom / File #23: [TEAL STAMP] Jumper Key',
              sourceLocation: '1F-02 Staff Breakroom Desk Lamp / Workbench',
              unlocked:
                hasDualKey ||
                inspectedIds.includes('hs_brk_coffee') ||
                inspectedIds.includes('hs_brk_workbench'),
              lines: [puzzleConfig.wireTealStampClue],
            },
          ]
        : [
            {
              id: 'cl_nm_osc_1',
              title: 'File #09: Guard Harmonic Sticky Note',
              sourceLocation: '1F-01 Front Gate Guard Booth',
              unlocked: hasGuardLog,
              lines: [
                `Target Carrier Frequency: [${puzzleConfig.oscTargetHz} Hz]`,
                `Target Gain Amplitude: [${puzzleConfig.oscTargetDb} dB]`,
              ],
            },
            {
              id: 'cl_nm_osc_2',
              title: 'File #29: Protocol Zero Master Bench Log',
              sourceLocation: '1F-02 Staff Breakroom Lockbox',
              unlocked: hasBenchZero,
              lines: [
                `Verified Phase-Lock: ${puzzleConfig.oscTargetHz} Hz / ${puzzleConfig.oscTargetDb} dB`,
              ],
            },
          ];

  return (
    <div
      className={
        embedded
          ? 'w-full h-full overflow-y-auto pr-2 dark-scroll touch-auto text-slate-100'
          : 'w-full bg-[#0B1119] border-2 border-[#F4A261] rounded-lg p-4 shadow-2xl text-slate-100'
      }>
      {!embedded && (
        <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
          <div>
            <h2 className="text-base md:text-lg font-bold tracking-widest text-[#F4A261]">
              1F-06 MEDICAL TRIAGE — PUZZLE A SECURITY LOCKER (
              {difficulty === 'standard'
                ? '3-DIGIT ROTARY'
                : difficulty === 'hardcore'
                  ? '4-PIN WIRE-BRIDGE'
                  : 'CRT OSCILLOSCOPE TUNER'}
              )
            </h2>
            <p className="text-xs text-slate-400">
              Unlocks Decrypted 1F-11 Armory Vault Code, Tactical Side Pouch (+2
              Bag Slots), Barrel Mod &amp; Medical Cache
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[48px] min-h-[44px] px-3 rounded bg-slate-900 border border-slate-700 flex items-center justify-center">
            <X size={18} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        <div className="lg:col-span-7 bg-[#070B12] border border-slate-800 rounded-lg p-3">
          {lockerUnlocked ? (
            <div className="py-8 text-center text-[#2EC4B6] font-bold text-sm">
              ✓ SUPPLY LOCKER UNLOCKED &amp; GEAR SECURED!
            </div>
          ) : difficulty === 'standard' ? (
            /* STANDARD: 3-DIGIT ROTARY TUMBLER UI */
            <div>
              <div className="grid grid-cols-3 gap-3 mb-3">
                {[0, 1, 2].map((dIdx) => (
                  <div
                    key={dIdx}
                    className="bg-[#0B131E] border border-slate-700 rounded-lg p-2.5 flex flex-col items-center gap-2">
                    <span className="text-[10px] font-bold text-[#F4A261]">
                      DIAL {dIdx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setRotary((prev) => {
                          const next = [...prev] as [number, number, number];
                          next[dIdx] = (next[dIdx] + 1) % 10;
                          return next;
                        });
                        setFeedback('');
                      }}
                      className="w-full min-h-[40px] rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 font-bold text-sm text-[#2EC4B6]">
                      ▲ +1
                    </button>
                    <div className="w-14 h-14 rounded-full bg-black border-2 border-[#FFF3B0]/70 flex items-center justify-center text-2xl font-bold text-[#FFF3B0]">
                      {rotary[dIdx]}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setRotary((prev) => {
                          const next = [...prev] as [number, number, number];
                          next[dIdx] = (next[dIdx] + 9) % 10;
                          return next;
                        });
                        setFeedback('');
                      }}
                      className="w-full min-h-[40px] rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 font-bold text-sm text-slate-300">
                      ▼ -1
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const ok =
                    rotary[0] === puzzleConfig.stdRotaryDigits[0] &&
                    rotary[1] === puzzleConfig.stdRotaryDigits[1] &&
                    rotary[2] === puzzleConfig.stdRotaryDigits[2];
                  if (ok) {
                    const res = onUnlockSuccess();
                    setFeedback(res.message);
                  } else {
                    gameAudio.playErrorBuzz();
                    setFeedback(
                      'TUMBLER MISMATCH — Check Pinned Clues on the right for the 3-digit rotary sketch!',
                    );
                  }
                }}
                className="w-full min-h-[48px] rounded bg-[#2EC4B6] hover:bg-[#2EC4B6]/90 text-slate-950 font-bold text-xs tracking-widest flex items-center justify-center gap-2">
                <Check size={16} />
                <span>PULL ROTARY LATCH</span>
              </button>
            </div>
          ) : difficulty === 'hardcore' ? (
            /* HARDCORE: 4-PIN COLOR WIRE-BRIDGE */
            <div>
              <div className="text-[11px] text-slate-300 mb-2">
                1) Select a Left Colored Jumper Pin, then 2) Click its matching
                Right Terminal Socket (#1–#4):
              </div>

              <div className="relative grid grid-cols-12 gap-2 items-center bg-[#04080E] border border-slate-800 rounded p-2.5 mb-3">
                {/* Left Colored Pins */}
                <div className="col-span-5 flex flex-col gap-2 z-10">
                  {WIRE_PIN_COLORS.map((pin, pIdx) => {
                    const isSel = selectedLeftPin === pIdx;
                    const linkedSock = wireLinks[pIdx];
                    return (
                      <button
                        key={pin.id}
                        type="button"
                        onClick={() => {
                          gameAudio.playCrispClick();
                          setSelectedLeftPin(pIdx);
                        }}
                        style={{
                          borderColor: isSel ? '#FFF3B0' : pin.hex,
                          backgroundColor: isSel ? `${pin.hex}30` : '#0B121C',
                        }}
                        className="min-h-[44px] px-2.5 py-1 rounded border-2 text-left flex items-center justify-between text-[10.5px] font-bold">
                        <span style={{color: pin.hex}}>{pin.label}</span>
                        <span className="text-slate-200">
                          {linkedSock ? `→ #${linkedSock}` : 'OPEN'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Live SVG Jumper Wire Bridge */}
                <div className="col-span-2 h-[200px] flex items-center justify-center">
                  <svg
                    viewBox="0 0 80 200"
                    className="w-full h-full overflow-visible">
                    {wireLinks.map((sockNum, pIdx) => {
                      if (!sockNum) return null;
                      const y1 = 24 + pIdx * 50;
                      const y2 = 24 + (sockNum - 1) * 50;
                      return (
                        <path
                          key={pIdx}
                          d={`M 0 ${y1} C 36 ${y1}, 44 ${y2}, 80 ${y2}`}
                          fill="none"
                          stroke={WIRE_PIN_COLORS[pIdx].hex}
                          strokeWidth="4"
                          strokeLinecap="round"
                        />
                      );
                    })}
                  </svg>
                </div>

                {/* Right Terminal Sockets #1 - #4 */}
                <div className="col-span-5 flex flex-col gap-2 z-10">
                  {[1, 2, 3, 4].map((sockNum) => {
                    const ownerPinIdx = wireLinks.findIndex(
                      (s) => s === sockNum,
                    );
                    const ownerPin =
                      ownerPinIdx >= 0 ? WIRE_PIN_COLORS[ownerPinIdx] : null;
                    return (
                      <button
                        key={sockNum}
                        type="button"
                        onClick={() => {
                          gameAudio.playTone({
                            type: 'sine',
                            freq: 620 + sockNum * 90,
                            dur: 0.05,
                            gain: 0.08,
                          });
                          setWireLinks((prev) => {
                            const next = [...prev];
                            const existing = next.findIndex(
                              (s) => s === sockNum,
                            );
                            if (existing !== -1) next[existing] = null;
                            next[selectedLeftPin] = sockNum;
                            return next;
                          });
                          setSelectedLeftPin((prev) => (prev + 1) % 4);
                          setFeedback('');
                        }}
                        className="min-h-[44px] px-2.5 py-1 rounded border-2 border-slate-700 hover:border-[#2EC4B6] bg-[#0B121C] flex items-center justify-between text-[10.5px] font-bold">
                        <span className="text-slate-200">
                          SOCKET #{sockNum}
                        </span>
                        <span
                          style={{
                            color: ownerPin ? ownerPin.hex : '#64748B',
                          }}>
                          {ownerPin ? ownerPin.id : 'UNWIRED'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setWireLinks([null, null, null, null]);
                    setFeedback('');
                  }}
                  className="min-h-[48px] px-3 rounded bg-slate-900 border border-slate-700 text-xs font-bold text-slate-300">
                  CLEAR WIRES
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const solved = puzzleConfig.wireBridgeTargets.every(
                      (targetSock, idx) => wireLinks[idx] === targetSock,
                    );
                    if (solved) {
                      const res = onUnlockSuccess();
                      setFeedback(res.message);
                    } else {
                      gameAudio.playErrorBuzz();
                      setFeedback(
                        'SHORT CIRCUIT! Cross-reference [RED] Security Stamp & [TEAL] Breakroom Schematic!',
                      );
                    }
                  }}
                  className="flex-1 min-h-[48px] rounded bg-[#2EC4B6] hover:bg-[#2EC4B6]/90 text-slate-950 font-bold text-xs tracking-widest">
                  ENGAGE JUMPER BRIDGE
                </button>
              </div>
            </div>
          ) : (
            /* NIGHTMARE: LIVE 60 FPS CRT OSCILLOSCOPE TUNER */
            <div>
              <div className="rounded border-2 border-emerald-500/70 overflow-hidden mb-3 bg-[#03110B]">
                <canvas
                  ref={oscCanvasRef}
                  className="w-full h-auto block"
                  style={{aspectRatio: '420 / 156'}}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
                <div className="bg-[#0B131C] border border-slate-800 rounded p-2">
                  <div className="flex justify-between text-xs font-bold mb-1.5">
                    <span className="text-[#34D399]">FREQUENCY (Hz)</span>
                    <span className="text-[#FFF3B0]">{oscHz} Hz</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setOscHz((h) => Math.max(25, h - 5));
                      }}
                      className="min-w-[44px] min-h-[40px] rounded bg-slate-900 border border-slate-700 font-bold">
                      -5
                    </button>
                    <input
                      type="range"
                      min={25}
                      max={115}
                      step={5}
                      value={oscHz}
                      onChange={(e) => setOscHz(Number(e.target.value))}
                      className="flex-1 accent-emerald-400 touch-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setOscHz((h) => Math.min(115, h + 5));
                      }}
                      className="min-w-[44px] min-h-[40px] rounded bg-slate-900 border border-slate-700 font-bold">
                      +5
                    </button>
                  </div>
                </div>

                <div className="bg-[#0B131C] border border-slate-800 rounded p-2">
                  <div className="flex justify-between text-xs font-bold mb-1.5">
                    <span className="text-[#F4A261]">AMPLITUDE (dB)</span>
                    <span className="text-[#FFF3B0]">{oscDb} dB</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setOscDb((d) => Math.max(20, d - 5));
                      }}
                      className="min-w-[44px] min-h-[40px] rounded bg-slate-900 border border-slate-700 font-bold">
                      -5
                    </button>
                    <input
                      type="range"
                      min={20}
                      max={85}
                      step={5}
                      value={oscDb}
                      onChange={(e) => setOscDb(Number(e.target.value))}
                      className="flex-1 accent-amber-400 touch-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setOscDb((d) => Math.min(85, d + 5));
                      }}
                      className="min-w-[44px] min-h-[40px] rounded bg-slate-900 border border-slate-700 font-bold">
                      +5
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (isPhaseLocked) {
                    const res = onUnlockSuccess();
                    setFeedback(res.message);
                  } else {
                    gameAudio.playErrorBuzz();
                    setFeedback(
                      'WAVEFORM OUT OF PHASE — Match both Frequency (Hz) & Amplitude (dB) to overlap the dashed target wave!',
                    );
                  }
                }}
                className={`w-full min-h-[48px] rounded font-bold text-xs tracking-widest ${
                  isPhaseLocked
                    ? 'bg-[#2EC4B6] text-slate-950 animate-pulse'
                    : 'bg-emerald-900/60 border border-emerald-500 text-emerald-200'
                }`}>
                {isPhaseLocked
                  ? '● PHASE LOCKED — UNSEAL SUPPLY LOCKER!'
                  : 'COMMIT HARMONIC LOCK'}
              </button>
            </div>
          )}

          {feedback && (
            <div className="mt-2.5 px-3 py-1.5 rounded bg-[#2EC4B6]/15 border border-[#2EC4B6] text-xs font-bold text-[#2EC4B6]">
              &gt; {feedback}
            </div>
          )}
        </div>

        <PinnedCluesSidePanel
          difficulty={difficulty}
          localWorkedRule={
            difficulty === 'standard'
              ? 'Dial the 3-digit rotary maintenance code from Security Checkpoint (#09).'
              : difficulty === 'hardcore'
                ? 'Connect all 4 colored left pins into numbered right sockets using [RED] Security + [TEAL] Breakroom schematics.'
                : 'Adjust Frequency (Hz) and Amplitude (dB) until your solid green sine wave overlaps the dashed reference wave.'
          }
          clues={pinnedClues}
        />
      </div>
    </div>
  );
};

// =============================================================================
// PUZZLE B — B1 GENERATOR (3-BREAKER SUM / COPPER BUSBAR / DUAL POLARITY + 60s TIMER)
// =============================================================================
export const GeneratorMultiPuzzle: React.FC<{
  difficulty: DifficultyId;
  puzzleConfig: SeededPuzzleConfig;
  hasFuse: boolean;
  generatorPowered: boolean;
  collectedLoreIds: LoreIllustrationId[];
  inspectedIds: string[];
  onRestoreGeneratorPower: () => void;
  onTriggerBioWardenAlert?: () => void;
  onClose: () => void;
  embedded?: boolean;
}> = ({
  difficulty,
  puzzleConfig,
  hasFuse,
  generatorPowered,
  collectedLoreIds,
  inspectedIds,
  onRestoreGeneratorPower,
  onTriggerBioWardenAlert,
  onClose,
  embedded = false,
}) => {
  const [feedback, setFeedback] = useState<string>('');

  // Standard: 3-Breaker Voltage Sum
  const [stdSwitches, setStdSwitches] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);

  // Hardcore: 4-Tile Copper Busbar Rotations
  const [busTiles, setBusTiles] = useState<
    [CompassRotation, CompassRotation, CompassRotation, CompassRotation]
  >([0, 90, 180, 0]);

  // Nightmare: 4-Node Dual Polarity Sub-Grid + 60s Bio-Warden Stalker Timer (starts ONLY after 1st flip!)
  const [polStates, setPolStates] = useState<('PLUS' | 'MINUS')[]>([
    'MINUS',
    'MINUS',
    'MINUS',
    'MINUS',
  ]);
  const [wardenTimerStarted, setWardenTimerStarted] = useState<boolean>(false);
  const [wardenSecondsLeft, setWardenSecondsLeft] = useState<number>(60);

  useEffect(() => {
    if (
      difficulty !== 'nightmare' ||
      !wardenTimerStarted ||
      generatorPowered
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setWardenSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          gameAudio.playBioWardenBootstep(1.0);
          gameAudio.playErrorBuzz();
          onTriggerBioWardenAlert?.();
          setWardenTimerStarted(false);
          setPolStates(['MINUS', 'MINUS', 'MINUS', 'MINUS']);
          setFeedback(
            '60s PROXIMITY ALERT! Heavy Bio-Warden bootsteps echoed into B1 Vestibule — sub-grid reset cleanly for retry!',
          );
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [difficulty, wardenTimerStarted, generatorPowered, onTriggerBioWardenAlert]);

  const stdCurrentKv = puzzleConfig.stdBreakerSwitches.reduce(
    (sum, sw, idx) => sum + (stdSwitches[idx] ? sw.kv : 0),
    0,
  );

  const curAlpha = puzzleConfig.polaritySwitches.reduce(
    (acc, sw, idx) =>
      acc + (polStates[idx] === 'PLUS' ? sw.plusAlpha : sw.minusAlpha),
    100,
  );
  const curBeta = puzzleConfig.polaritySwitches.reduce(
    (acc, sw, idx) =>
      acc + (polStates[idx] === 'PLUS' ? sw.plusBeta : sw.minusBeta),
    100,
  );

  const fuseHint =
    puzzleConfig.keySpawns.find((k) => k.itemId === 'copper_wire')
      ?.locationHint ?? 'Sub-Level B1';
  const hasVoltNote = collectedLoreIds.includes('lore_11_power_manual');
  const hasDualKey = collectedLoreIds.includes('lore_11_power_manual');
  const hasZeroNote = collectedLoreIds.includes('lore_11_power_manual');

  const pinnedClues: PinnedClueCard[] = [
    {
      id: 'cl_gen_main',
      title: "File #15: Chief Engineer's Voltage & Busbar Diagram",
      sourceLocation: 'B1-D Main Generator North Workbench',
      unlocked: hasVoltNote || inspectedIds.includes('hs_gen_worked_plaque'),
      lines:
        difficulty === 'standard'
          ? [
              `Target Synchronous Load: ${puzzleConfig.stdGeneratorTargetKv} kV`,
              `Engage: ${puzzleConfig.stdBreakerSwitches
                .filter((s) => s.solutionOn)
                .map((s) => `${s.code} (${s.kv}kV)`)
                .join(' + ')}`,
            ]
          : difficulty === 'hardcore'
            ? [
                'Route around charred center fuse:',
                ...puzzleConfig.busbarSolutionRotations.map(
                  (r, i) => `• Copper Tile ${i + 1}: Rotate to [${r}°]`,
                ),
              ]
            : [
                `Target Alpha: ${puzzleConfig.polarityTargetAlpha} kV | Target Beta: ${puzzleConfig.polarityTargetBeta} kV`,
                ...puzzleConfig.polaritySwitches.map(
                  (sw) =>
                    `• ${sw.code}: Set [${sw.solutionPolarity === 'PLUS' ? '+ AMBER' : '- CYAN'}]`,
                ),
              ],
    },
    ...(difficulty === 'hardcore'
      ? [
          {
            id: 'cl_gen_hc_23',
            title: 'File #23: Dual Schematic Busbar Key',
            sourceLocation: '1F-SAFE Breakroom Workbench',
            unlocked: hasDualKey,
            lines: [
              puzzleConfig.busbarSolutionRotations
                .map((r, i) => `Tile ${i + 1}=${r}°`)
                .join(' • '),
            ],
          },
        ]
      : difficulty === 'nightmare'
        ? [
            {
              id: 'cl_gen_nm_29',
              title: 'File #29: Protocol Zero Polarity Log',
              sourceLocation: '1F-SAFE Breakroom Lockbox',
              unlocked: hasZeroNote,
              lines: [
                `Verified α=${puzzleConfig.polarityTargetAlpha}kV & β=${puzzleConfig.polarityTargetBeta}kV`,
              ],
            },
          ]
        : []),
  ];

  return (
    <div
      className={
        embedded
          ? 'w-full h-full overflow-y-auto pr-2 dark-scroll touch-auto text-slate-100'
          : 'w-full bg-[#0B1119] border-2 border-[#F4A261] rounded-lg p-4 shadow-2xl text-slate-100'
      }>
      {!embedded && (
        <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
          <div>
            <h2 className="text-base md:text-lg font-bold tracking-widest text-[#F4A261]">
              B1 GENERATOR —{' '}
              {difficulty === 'standard'
                ? '3-BREAKER VOLTAGE SUM'
                : difficulty === 'hardcore'
                  ? 'COPPER BUSBAR BYPASS ROUTING'
                  : 'DUAL POLARITY SUB-GRID [60s STALKER ALERT]'}
            </h2>
            <p className="text-xs text-slate-400">
              Restores 480V power to B1 Tactical Armory Shutter &amp; B2 Service
              Lift
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[48px] min-h-[44px] px-3 rounded bg-slate-900 border border-slate-700 flex items-center justify-center">
            <X size={18} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        <div className="lg:col-span-7 bg-[#070B12] border border-slate-800 rounded-lg p-3">
          <div className="mb-2.5 p-2 rounded bg-[#05080D] border border-slate-800 flex items-center justify-between text-xs">
            <span>HIGH-VOLTAGE BREAKER FUSE:</span>
            <span
              className={
                hasFuse ? 'text-[#2EC4B6] font-bold' : 'text-[#D90429] font-bold'
              }>
              {hasFuse ? 'INSTALLED [READY]' : `MISSING (${fuseHint})`}
            </span>
          </div>

          {difficulty === 'standard' ? (
            /* STANDARD: 3-BREAKER SUM */
            <>
              <div className="grid grid-cols-3 gap-2.5 mb-3">
                {puzzleConfig.stdBreakerSwitches.map((sw, idx) => {
                  const isOn = generatorPowered
                    ? sw.solutionOn
                    : stdSwitches[idx];
                  return (
                    <button
                      key={sw.code}
                      type="button"
                      disabled={!hasFuse || generatorPowered}
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setStdSwitches((prev) => {
                          const next = [...prev] as [boolean, boolean, boolean];
                          next[idx] = !next[idx];
                          return next;
                        });
                        setFeedback('');
                      }}
                      className={`min-h-[86px] rounded border-2 p-2 flex flex-col items-center justify-between transition-colors ${
                        isOn
                          ? 'bg-[#2EC4B6]/20 border-[#2EC4B6] text-white'
                          : 'bg-slate-950 border-slate-700 text-slate-400'
                      }`}>
                      <span className="text-xs font-bold">{sw.code}</span>
                      <span className="text-sm font-bold text-[#F4A261]">
                        {sw.kv} kV
                      </span>
                      <span className="text-[10.5px] font-bold">
                        {isOn ? 'ON [✓]' : 'OFF'}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mb-3 px-3 py-2 rounded bg-[#05080D] border border-slate-800 flex justify-between text-xs font-bold">
                <span>WALL METER TARGET:</span>
                <span className="text-[#2EC4B6]">
                  {generatorPowered
                    ? puzzleConfig.stdGeneratorTargetKv
                    : stdCurrentKv}{' '}
                  / {puzzleConfig.stdGeneratorTargetKv} kV
                </span>
              </div>
              {!generatorPowered && (
                <button
                  type="button"
                  disabled={!hasFuse}
                  onClick={() => {
                    if (stdCurrentKv === puzzleConfig.stdGeneratorTargetKv) {
                      onRestoreGeneratorPower();
                      setFeedback('480V GENERATOR ONLINE!');
                    } else {
                      gameAudio.playErrorBuzz();
                      setFeedback(
                        `VOLTAGE MISMATCH (${stdCurrentKv} kV) — Match ${puzzleConfig.stdGeneratorTargetKv} kV!`,
                      );
                    }
                  }}
                  className="w-full min-h-[48px] rounded bg-[#2EC4B6] disabled:opacity-40 text-slate-950 font-bold text-xs tracking-widest">
                  ENGAGE 480V TURBINE BUS
                </button>
              )}
            </>
          ) : difficulty === 'hardcore' ? (
            /* HARDCORE: 4-TILE COPPER BUSBAR BYPASS AROUND BLOWN FUSE */
            <>
              <div className="bg-[#04080E] border border-slate-800 rounded p-2.5 mb-3">
                <div className="flex items-center justify-between text-[10px] font-bold mb-2">
                  <span className="text-[#2EC4B6]">IN [480V TURBINE] ──►</span>
                  <span className="px-2 py-0.5 rounded bg-[#D90429]/20 border border-[#D90429] text-[#FCA5A5]">
                    ✕ CENTER FUSE CHARRED — ROUTE AROUND!
                  </span>
                  <span className="text-[#F4A261]">──► OUT [B2 LIFT]</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {[0, 1, 2, 3].map((tIdx) => {
                    const rot = generatorPowered
                      ? puzzleConfig.busbarSolutionRotations[tIdx]
                      : busTiles[tIdx];
                    const aligned =
                      rot === puzzleConfig.busbarSolutionRotations[tIdx];
                    return (
                      <button
                        key={tIdx}
                        type="button"
                        disabled={!hasFuse || generatorPowered}
                        onClick={() => {
                          gameAudio.playCrispClick();
                          setBusTiles((prev) => {
                            const next = [...prev] as [
                              CompassRotation,
                              CompassRotation,
                              CompassRotation,
                              CompassRotation,
                            ];
                            next[tIdx] = ((next[tIdx] + 90) %
                              360) as CompassRotation;
                            return next;
                          });
                          setFeedback('');
                        }}
                        className={`min-h-[82px] rounded border-2 p-2 flex items-center justify-between transition-colors ${
                          aligned
                            ? 'bg-[#2EC4B6]/15 border-[#2EC4B6]'
                            : 'bg-slate-950 border-slate-700 hover:border-[#F4A261]'
                        }`}>
                        <div className="text-left">
                          <div className="text-xs font-bold text-white">
                            COPPER TILE {tIdx + 1}
                          </div>
                          <div className="text-[10px] text-[#F4A261] font-bold">
                            AZIMUTH: {rot}°
                          </div>
                          <div className="text-[9.5px] text-slate-400">
                            Click to rotate 90°
                          </div>
                        </div>

                        <svg
                          width="48"
                          height="48"
                          viewBox="0 0 48 48"
                          style={{transform: `rotate(${rot}deg)`}}
                          className="transition-transform duration-150 shrink-0">
                          <rect
                            x="3"
                            y="3"
                            width="42"
                            height="42"
                            rx="5"
                            fill="#0B131E"
                            stroke="#334155"
                          />
                          <path
                            d="M 24 4 L 24 24 L 44 24"
                            fill="none"
                            stroke={aligned ? '#2EC4B6' : '#F59E0B'}
                            strokeWidth="7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <circle cx="24" cy="24" r="5" fill="#FFF3B0" />
                        </svg>
                      </button>
                    );
                  })}
                </div>
              </div>

              {!generatorPowered && (
                <button
                  type="button"
                  disabled={!hasFuse}
                  onClick={() => {
                    const ok = puzzleConfig.busbarSolutionRotations.every(
                      (targetRot, i) => busTiles[i] === targetRot,
                    );
                    if (ok) {
                      onRestoreGeneratorPower();
                      setFeedback('COPPER BUSBAR CONDUCTING — 480V ONLINE!');
                    } else {
                      gameAudio.playErrorBuzz();
                      setFeedback(
                        'OPEN CIRCUIT — Rotate all 4 copper tiles to match the Engineer Busbar Diagram!',
                      );
                    }
                  }}
                  className="w-full min-h-[48px] rounded bg-[#2EC4B6] disabled:opacity-40 text-slate-950 font-bold text-xs tracking-widest">
                  TEST COPPER BUSBAR CONTINUITY
                </button>
              )}
            </>
          ) : (
            /* NIGHTMARE: POLARITY-BALANCED DUAL SUB-GRID + 60s STALKER PROXIMITY TIMER */
            <>
              <div
                className={`mb-2.5 px-3 py-1.5 rounded border flex items-center justify-between text-xs font-bold ${
                  wardenTimerStarted
                    ? 'bg-[#25060D] border-[#D90429] text-[#FF4D6D]'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}>
                <span>BIO-WARDEN ACOUSTIC TIMER:</span>
                <span>
                  {generatorPowered
                    ? 'LOCKED SAFE'
                    : wardenTimerStarted
                      ? `${wardenSecondsLeft}s REMAINING!`
                      : '60s (STARTS ON 1ST FLIP)'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-2.5 text-xs">
                <div className="p-2 rounded bg-[#050A10] border border-amber-500/50 flex justify-between">
                  <span className="text-[#F4A261] font-bold">GRID ALPHA:</span>
                  <span
                    className={
                      curAlpha === puzzleConfig.polarityTargetAlpha
                        ? 'text-[#2EC4B6] font-bold'
                        : 'text-white font-bold'
                    }>
                    {generatorPowered
                      ? puzzleConfig.polarityTargetAlpha
                      : curAlpha}{' '}
                    / {puzzleConfig.polarityTargetAlpha} kV
                  </span>
                </div>
                <div className="p-2 rounded bg-[#050A10] border border-cyan-500/50 flex justify-between">
                  <span className="text-[#67E8F9] font-bold">GRID BETA:</span>
                  <span
                    className={
                      curBeta === puzzleConfig.polarityTargetBeta
                        ? 'text-[#2EC4B6] font-bold'
                        : 'text-white font-bold'
                    }>
                    {generatorPowered
                      ? puzzleConfig.polarityTargetBeta
                      : curBeta}{' '}
                    / {puzzleConfig.polarityTargetBeta} kV
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3">
                {puzzleConfig.polaritySwitches.map((sw, idx) => {
                  const pol = generatorPowered
                    ? sw.solutionPolarity
                    : polStates[idx];
                  const isPlus = pol === 'PLUS';
                  return (
                    <button
                      key={sw.code}
                      type="button"
                      disabled={!hasFuse || generatorPowered}
                      onClick={() => {
                        gameAudio.playCrispClick();
                        if (!wardenTimerStarted) {
                          setWardenTimerStarted(true);
                        }
                        setPolStates((prev) => {
                          const next = [...prev];
                          next[idx] = next[idx] === 'PLUS' ? 'MINUS' : 'PLUS';
                          return next;
                        });
                        setFeedback('');
                      }}
                      className={`min-h-[68px] rounded border-2 p-2 flex flex-col justify-between text-left ${
                        isPlus
                          ? 'bg-amber-950/35 border-[#F4A261]'
                          : 'bg-cyan-950/35 border-[#67E8F9]'
                      }`}>
                      <div className="w-full flex justify-between text-xs font-bold">
                        <span>{sw.code}</span>
                        <span
                          className={
                            isPlus ? 'text-[#F4A261]' : 'text-[#67E8F9]'
                          }>
                          {isPlus ? '[+ AMBER]' : '[- CYAN]'}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-300">
                        {isPlus
                          ? `α ${sw.plusAlpha >= 0 ? '+' : ''}${sw.plusAlpha} | β ${sw.plusBeta >= 0 ? '+' : ''}${sw.plusBeta}`
                          : `α ${sw.minusAlpha >= 0 ? '+' : ''}${sw.minusAlpha} | β ${sw.minusBeta >= 0 ? '+' : ''}${sw.minusBeta}`}
                      </div>
                    </button>
                  );
                })}
              </div>

              {!generatorPowered && (
                <button
                  type="button"
                  disabled={!hasFuse}
                  onClick={() => {
                    if (
                      curAlpha === puzzleConfig.polarityTargetAlpha &&
                      curBeta === puzzleConfig.polarityTargetBeta
                    ) {
                      setWardenTimerStarted(false);
                      onRestoreGeneratorPower();
                      setFeedback(
                        'DUAL SUB-GRIDS BALANCED — 480V GENERATOR ONLINE!',
                      );
                    } else {
                      gameAudio.playErrorBuzz();
                      setFeedback(
                        'POLARITY IMBALANCE — Match both Grid Alpha & Grid Beta targets simultaneously!',
                      );
                    }
                  }}
                  className="w-full min-h-[48px] rounded bg-[#2EC4B6] disabled:opacity-40 text-slate-950 font-bold text-xs tracking-widest">
                  SYNCHRONIZE DUAL POLARITY GRIDS
                </button>
              )}
            </>
          )}

          {feedback && (
            <div className="mt-2.5 px-3 py-1.5 rounded bg-[#2EC4B6]/15 border border-[#2EC4B6] text-xs font-bold text-[#2EC4B6]">
              &gt; {feedback}
            </div>
          )}
        </div>

        <PinnedCluesSidePanel
          difficulty={difficulty}
          localWorkedRule={
            difficulty === 'standard'
              ? `Flip the 3 voltage breakers so their kV values sum to ${puzzleConfig.stdGeneratorTargetKv} kV.`
              : difficulty === 'hardcore'
                ? 'Click each of the 4 copper busbar tiles (90° steps) to bypass the charred center fuse.'
                : 'Toggle + (Amber) and - (Cyan) nodes to hit both Alpha and Beta kV targets. 60s Stalker Timer starts only after your first switch flip!'
          }
          clues={pinnedClues}
        />
      </div>
    </div>
  );
};

// =============================================================================
// PUZZLE C — B2 CRYO-LAB HERBICIDE (2-REAGENT / THERMAL DISTILLATION / TITRATION)
// =============================================================================
export const HerbicideMultiPuzzle: React.FC<{
  difficulty: DifficultyId;
  puzzleConfig: SeededPuzzleConfig;
  hasValve: boolean;
  hasReagent: boolean;
  synthesizerUsed: boolean;
  b2SynthCyclePhase?: CryoSynthCyclePhase;
  b2SynthCycleSec?: number;
  collectedLoreIds: LoreIllustrationId[];
  inspectedIds: string[];
  onSynthesizeHerbicide: () => void;
  onDispenseReadyNeutralizer?: () => void;
  onClose: () => void;
  embedded?: boolean;
}> = ({
  difficulty,
  puzzleConfig,
  hasValve,
  hasReagent,
  synthesizerUsed,
  b2SynthCyclePhase = 'IDLE',
  b2SynthCycleSec = 120,
  collectedLoreIds,
  inspectedIds,
  onSynthesizeHerbicide,
  onDispenseReadyNeutralizer,
  onClose,
  embedded = false,
}) => {
  const readyParts = hasValve && hasReagent;
  const [feedback, setFeedback] = useState<string>('');

  // Standard: 2-Reagent Direct Mix
  const [pickedFlasks, setPickedFlasks] = useState<number[]>([]);

  // Hardcore: Thermal-Pressure Distillation + Cryo Relief Valve
  const [hcStage, setHcStage] = useState<number>(0);
  const [hcPsi, setHcPsi] = useState<number>(28);

  // Nightmare: 3-Step Sequential Catalyst Titration + Neutralizer Drain
  const [nmDispensed, setNmDispensed] = useState<number[]>([]);

  useEffect(() => {
    if (
      difficulty !== 'hardcore' ||
      synthesizerUsed ||
      b2SynthCyclePhase !== 'IDLE' ||
      !readyParts ||
      hcStage === 0
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setHcPsi((prev) => {
        const next = prev + 4;
        if (next >= 100) {
          gameAudio.playSteamValveBlast();
          setHcStage(0);
          setFeedback(
            'OVERPRESSURE RELIEF TRIPPED (100 PSI)! Pulse [CRYO-RELIEF VALVE] whenever gauge enters Amber/Red (>= 60 PSI)!',
          );
          return 25;
        }
        return next;
      });
    }, 650);
    return () => window.clearInterval(id);
  }, [difficulty, synthesizerUsed, b2SynthCyclePhase, readyParts, hcStage]);

  const nmCurrentMl = nmDispensed.reduce(
    (acc, idx) => acc + NM_CATALYSTS[idx].mlDose,
    0,
  );

  const hasChart = collectedLoreIds.includes('lore_14_cryo_mixing');
  const hasBulletin = collectedLoreIds.includes('lore_14_cryo_mixing');
  const hasZeroBench = collectedLoreIds.includes('lore_14_cryo_mixing');

  const pinnedClues: PinnedClueCard[] = [
    {
      id: 'cl_cryo_18',
      title: "File #18: Dr. Thorne's Cryo-Necrosis Neutralizer Benchbook",
      sourceLocation: 'B2-05 Sub-Zero Cryo-Synthesis Lab Bench',
      unlocked: hasChart || inspectedIds.includes('hs_cry_worked_chart'),
      lines:
        difficulty === 'standard'
          ? [
              `Target Color: ${puzzleConfig.stdTargetColorName}`,
              `Mix ${STD_CHEM_FLASKS[puzzleConfig.stdReagentPair[0]].code} + ${STD_CHEM_FLASKS[puzzleConfig.stdReagentPair[1]].code}`,
            ]
          : difficulty === 'hardcore'
            ? [
                '3-Stage Distillation Sequence:',
                puzzleConfig.hcDistillSequence
                  .map((i, st) => `${st + 1}) ${HC_DISTILL_REAGENTS[i].code}`)
                  .join(' → '),
              ]
            : [
                'Sequential Catalyst Titration:',
                puzzleConfig.nmTitrationSequence
                  .map((i, st) => `${st + 1}) ${NM_CATALYSTS[i].symbol}`)
                  .join(' → '),
              ],
    },
    ...(difficulty === 'hardcore'
      ? [
          {
            id: 'cl_cryo_25',
            title: 'File #25: Cryo-Distillation Safety Bulletin',
            sourceLocation: 'B2-03 Maintenance Bunk Relay CRT',
            unlocked: hasBulletin,
            lines: [
              'Pulse [VENT CRYO-COOLANT RELIEF VALVE] whenever PSI >= 60 before dosing next reagent!',
            ],
          },
        ]
      : difficulty === 'nightmare'
        ? [
            {
              id: 'cl_cryo_29',
              title: 'File #29: Protocol Zero Titration Key',
              sourceLocation: '1F-SAFE Breakroom Lockbox',
              unlocked: hasZeroBench,
              lines: [
                `Exact Yield: ${puzzleConfig.nmTitrationTotalMl} mL (${puzzleConfig.nmTitrationSequence.map((i) => NM_CATALYSTS[i].code).join(' → ')})`,
              ],
            },
          ]
        : []),
  ];

  return (
    <div
      className={
        embedded
          ? 'w-full h-full overflow-y-auto pr-2 dark-scroll touch-auto text-slate-100'
          : 'w-full bg-[#08131A] border-2 border-[#67E8F9] rounded-lg p-4 shadow-2xl text-slate-100'
      }>
      {!embedded && (
        <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
          <div>
            <h2 className="text-base md:text-lg font-bold tracking-widest text-[#67E8F9]">
              B2-05 SYNTHESIS CENTRIFUGE —{' '}
              {difficulty === 'standard'
                ? '2-REAGENT DIRECT pH MIX'
                : difficulty === 'hardcore'
                  ? 'THERMAL-PRESSURE DISTILLATION'
                  : 'SEQUENTIAL CATALYST TITRATION'}
            </h2>
            <p className="text-xs text-slate-400">
              {difficulty === 'nightmare'
                ? 'Combines Cryo Catalyst Base (B2 08) + Botanical Extract (B2 09) via 04:00 Centrifuge Cycle'
                : 'Combines Cryo-Catalyst Base (B2-04) + Botanical Extract to craft the Cryo-Necrosis Neutralizer'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[48px] min-h-[44px] px-3 rounded bg-slate-900 border border-slate-700 flex items-center justify-center">
            <X size={18} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        <div className="lg:col-span-7 bg-[#050B10] border border-slate-800 rounded-lg p-3">
          <div className="grid grid-cols-2 gap-2 mb-3 text-xs bg-[#03070B] border border-slate-800 rounded p-2">
            <div className="flex justify-between">
              <span>Cryo-Catalyst Base:</span>
              <span
                className={
                  hasValve
                    ? 'text-[#2EC4B6] font-bold'
                    : 'text-[#D90429] font-bold'
                }>
                {hasValve
                  ? 'LOADED [READY]'
                  : difficulty === 'nightmare'
                    ? 'IN B2-08 VENT BAY'
                    : 'IN B2-04 STORE'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Botanical Extract:</span>
              <span
                className={
                  hasReagent
                    ? 'text-[#2EC4B6] font-bold'
                    : 'text-[#D90429] font-bold'
                }>
                {hasReagent
                  ? 'LOADED [READY]'
                  : difficulty === 'nightmare'
                    ? 'IN B2-09 INCUBATION'
                    : 'IN B2-05 BENCH'}
              </span>
            </div>
          </div>

          {synthesizerUsed || b2SynthCyclePhase === 'DONE' ? (
            <div className="py-8 text-center text-[#2EC4B6] font-bold text-sm">
              ✓ CRYO NECROSIS NEUTRALIZER SYNTHESIZED!
            </div>
          ) : b2SynthCyclePhase === 'DISTILLING' ? (
            <div className="p-4 rounded-lg bg-[#041018] border-2 border-[#67E8F9] space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span className="text-[#67E8F9] tracking-wider">
                  ● CRYO DISTILLATION CYCLE ACTIVE
                </span>
                <span className="text-[#FFF3B0] text-sm">
                  {formatTime(Math.ceil(b2SynthCycleSec))} LEFT (
                  {Math.min(
                    99,
                    Math.max(
                      0,
                      Math.round(
                        (((DIFFICULTY_SPECS[difficulty].cryoSynthCycleSec || 120) -
                          b2SynthCycleSec) /
                          Math.max(
                            1,
                            DIFFICULTY_SPECS[difficulty].cryoSynthCycleSec || 120,
                          )) *
                          100,
                      ),
                    ),
                  )}
                  %)
                </span>
              </div>
              <div className="w-full h-3.5 bg-slate-950 rounded overflow-hidden border border-slate-700">
                <div
                  className="h-full bg-[#2EC4B6] transition-all duration-200"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(
                        2,
                        (((DIFFICULTY_SPECS[difficulty].cryoSynthCycleSec || 120) -
                          b2SynthCycleSec) /
                          Math.max(
                            1,
                            DIFFICULTY_SPECS[difficulty].cryoSynthCycleSec || 120,
                          )) *
                          100,
                      ),
                    )}%`,
                  }}
                />
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                High pressure cryogenic centrifuge requires a live{' '}
                <strong className="text-[#FFF3B0]">
                  {formatTime(
                    DIFFICULTY_SPECS[difficulty].cryoSynthCycleSec || 120,
                  )}{' '}
                  distillation cycle
                </strong>{' '}
                before dispensing the{' '}
                <strong className="text-[#2EC4B6]">
                  Cryo Necrosis Neutralizer
                </strong>
                . Close this panel to hold off lab threats or sweep Sub Level
                B2 while distillation completes!
              </p>
              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[46px] rounded bg-[#67E8F9]/20 hover:bg-[#67E8F9]/30 border border-[#67E8F9] text-[#67E8F9] font-bold text-xs tracking-widest">
                MONITOR IN FIELD [ESC]
              </button>
            </div>
          ) : b2SynthCyclePhase === 'READY' ? (
            <div className="p-4 rounded-lg bg-[#051B1A] border-2 border-[#2EC4B6] space-y-3 text-center">
              <div className="text-sm font-bold text-[#2EC4B6] tracking-wider">
                ✓{' '}
                {formatTime(
                  DIFFICULTY_SPECS[difficulty].cryoSynthCycleSec || 120,
                )}{' '}
                CRYO DISTILLATION CYCLE 100% COMPLETE!
              </div>
              <p className="text-xs text-slate-200">
                Sub zero stabilization finished. Dispense the{' '}
                <strong className="text-[#FFF3B0]">
                  Cryo Necrosis Neutralizer
                </strong>{' '}
                to dissolve the B2 07 mutated vines and purge the B2 13 Bio
                Reactor Core!
              </p>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  onDispenseReadyNeutralizer?.();
                  setFeedback('CRYO NECROSIS NEUTRALIZER DISPENSED!');
                }}
                className="w-full min-h-[48px] rounded bg-[#2EC4B6] hover:bg-[#2EC4B6]/90 text-slate-950 font-bold text-xs tracking-widest animate-pulse">
                DISPENSE CRYO NECROSIS NEUTRALIZER [100% READY]
              </button>
            </div>
          ) : difficulty === 'standard' ? (
            /* STANDARD: 2-REAGENT DIRECT MIX */
            <>
              <div className="mb-2.5 p-2 rounded bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <span>WHITEBOARD TARGET INDICATOR:</span>
                <span
                  className="font-bold px-2 py-0.5 rounded"
                  style={{
                    color: '#07090D',
                    backgroundColor: puzzleConfig.stdTargetColorHex,
                  }}>
                  {puzzleConfig.stdTargetColorName}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3">
                {STD_CHEM_FLASKS.map((fl) => {
                  const chosen = pickedFlasks.includes(fl.index);
                  return (
                    <button
                      key={fl.code}
                      type="button"
                      disabled={!readyParts}
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setPickedFlasks((prev) => {
                          if (prev.includes(fl.index)) {
                            return prev.filter((x) => x !== fl.index);
                          }
                          if (prev.length >= 2) {
                            return [prev[1], fl.index];
                          }
                          return [...prev, fl.index];
                        });
                        setFeedback('');
                      }}
                      style={{
                        borderColor: chosen ? fl.hex : '#334155',
                      }}
                      className="min-h-[64px] rounded border-2 bg-slate-950 p-2 text-left flex items-center justify-between">
                      <div>
                        <div
                          className="text-xs font-bold"
                          style={{color: fl.hex}}>
                          {fl.code}
                        </div>
                        <div className="text-[10px] text-slate-300">
                          {fl.name} (pH {fl.phWeight}.0)
                        </div>
                      </div>
                      <span className="text-xs font-bold text-white">
                        {chosen ? '✓ MIXED' : '+ ADD'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!readyParts || pickedFlasks.length !== 2}
                onClick={() => {
                  const sorted = [...pickedFlasks].sort((a, b) => a - b);
                  const expected = [...puzzleConfig.stdReagentPair].sort(
                    (a, b) => a - b,
                  );
                  if (sorted[0] === expected[0] && sorted[1] === expected[1]) {
                    onSynthesizeHerbicide();
                    setFeedback('HERBICIDE SYNTHESIZED!');
                  } else {
                    gameAudio.playErrorBuzz();
                    setPickedFlasks([]);
                    setFeedback(
                      `pH COLOR MISMATCH — Select the 2 flasks that sum to ${puzzleConfig.stdTargetColorName}!`,
                    );
                  }
                }}
                className="w-full min-h-[48px] rounded bg-[#2EC4B6] disabled:opacity-40 text-slate-950 font-bold text-xs tracking-widest">
                DISPENSE 2-REAGENT COMPOUND
              </button>
            </>
          ) : difficulty === 'hardcore' ? (
            /* HARDCORE: THERMAL-PRESSURE DISTILLATION + CRYO RELIEF VALVE */
            <>
              <div className="mb-3 p-2.5 rounded bg-slate-950 border border-slate-800">
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>
                    DISTILLATION STAGE: {hcStage} / 3
                  </span>
                  <span
                    className={
                      hcPsi >= 75
                        ? 'text-[#D90429]'
                        : hcPsi >= 60
                          ? 'text-[#F4A261]'
                          : 'text-[#2EC4B6]'
                    }>
                    THERMAL PRESSURE: {hcPsi} PSI{' '}
                    {hcPsi >= 60 ? '[VENT REQUIRED!]' : '[SAFE]'}
                  </span>
                </div>
                <div className="w-full h-3 rounded bg-slate-900 overflow-hidden border border-slate-700">
                  <div
                    className="h-full transition-all duration-150"
                    style={{
                      width: `${Math.min(100, hcPsi)}%`,
                      backgroundColor:
                        hcPsi >= 75
                          ? '#D90429'
                          : hcPsi >= 60
                            ? '#F4A261'
                            : '#2EC4B6',
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-2.5">
                {HC_DISTILL_REAGENTS.map((rg) => (
                  <button
                    key={rg.code}
                    type="button"
                    disabled={!readyParts}
                    onClick={() => {
                      if (hcPsi >= 60) {
                        gameAudio.playErrorBuzz();
                        setHcStage(0);
                        setHcPsi(28);
                        setFeedback(
                          'THERMAL BOIL-OVER! Pulse [VENT CRYO-COOLANT RELIEF VALVE] into Green (<60 PSI) BEFORE dosing!',
                        );
                        return;
                      }
                      const expectedIdx =
                        puzzleConfig.hcDistillSequence[hcStage];
                      if (rg.index !== expectedIdx) {
                        gameAudio.playErrorBuzz();
                        setHcStage(0);
                        setHcPsi(28);
                        setFeedback(
                          'WRONG REAGENT FOR STAGE — Check Pinned Distillation Chart on the right!',
                        );
                        return;
                      }
                      const nextStage = hcStage + 1;
                      if (nextStage >= 3) {
                        onSynthesizeHerbicide();
                        setFeedback(
                          '3 STAGE DOSING LOCKED • 02:00 CRYO DISTILLATION CYCLE STARTED!',
                        );
                      } else {
                        gameAudio.playPotionGulp();
                        setHcStage(nextStage);
                        setHcPsi((p) => Math.min(94, p + rg.psiSpike));
                        setFeedback(
                          `Stage ${nextStage}/3 dosed! Watch thermal PSI — vent Cryo-Coolant before next dose!`,
                        );
                      }
                    }}
                    style={{borderColor: rg.hex}}
                    className="min-h-[68px] rounded border-2 bg-slate-950 hover:bg-slate-900 p-2 flex flex-col items-center justify-between text-center">
                    <span
                      className="text-[10.5px] font-bold"
                      style={{color: rg.hex}}>
                      {rg.code}
                    </span>
                    <span className="text-[9.5px] text-slate-300">
                      +{rg.psiSpike} PSI
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={!readyParts}
                onClick={() => {
                  gameAudio.playCryoVentFreeze();
                  setHcPsi((p) => Math.max(18, p - 38));
                  setFeedback(
                    'CRYO-COOLANT RELIEF VENTED (-38 PSI) — Manifold cooled to Safe Green Zone!',
                  );
                }}
                className={`w-full min-h-[48px] rounded border-2 font-bold text-xs tracking-widest ${
                  hcPsi >= 60
                    ? 'bg-[#67E8F9] text-slate-950 border-[#FFF3B0] animate-pulse'
                    : 'bg-[#0A1E29] text-[#67E8F9] border-[#67E8F9]'
                }`}>
                ❄ PULSE CRYO-COOLANT RELIEF VALVE (-38 PSI)
              </button>
            </>
          ) : (
            /* NIGHTMARE: SEQUENTIAL CATALYST TITRATION + NEUTRALIZER OVERFLOW DRAIN */
            <>
              <div className="mb-3 p-2.5 rounded bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-[#A7F432]">
                    GRADUATED BURETTE VOLUME: {nmCurrentMl} /{' '}
                    {puzzleConfig.nmTitrationTotalMl} mL
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Reaction Steps Added: {nmDispensed.length} / 3
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!readyParts}
                  onClick={() => {
                    gameAudio.playAcidSpitSizzle(false);
                    setNmDispensed([]);
                    setFeedback(
                      'FLUSHED VIA NEUTRALIZER DRAIN FLASK — Burette reset cleanly to 0 mL!',
                    );
                  }}
                  className="min-h-[42px] px-3 rounded bg-amber-950/50 hover:bg-amber-900/60 border border-[#F4A261] text-[#F4A261] font-bold text-[10.5px]">
                  FLUSH DRAIN [0 mL]
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-3">
                {NM_CATALYSTS.map((cat) => (
                  <button
                    key={cat.code}
                    type="button"
                    disabled={!readyParts || nmDispensed.length >= 3}
                    onClick={() => {
                      gameAudio.playPotionGulp();
                      const next = [...nmDispensed, cat.index];
                      setNmDispensed(next);
                      setFeedback('');
                    }}
                    style={{borderColor: cat.hex}}
                    className="min-h-[68px] rounded border-2 bg-slate-950 hover:bg-slate-900 p-2 flex flex-col items-center justify-between">
                    <span
                      className="text-xs font-bold"
                      style={{color: cat.hex}}>
                      {cat.code}
                    </span>
                    <span className="text-[11px] font-bold text-white">
                      +{cat.mlDose} mL
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={!readyParts || nmDispensed.length !== 3}
                onClick={() => {
                  const exactMatch = puzzleConfig.nmTitrationSequence.every(
                    (expectedCat, step) => nmDispensed[step] === expectedCat,
                  );
                  if (exactMatch) {
                    onSynthesizeHerbicide();
                    setFeedback(
                      'MOLECULAR TITRATION LOCKED • 04:00 CRYO SYNTHESIS CYCLE STARTED!',
                    );
                  } else {
                    gameAudio.playErrorBuzz();
                    setFeedback(
                      'REACTION SEQUENCE TURBID! Click [FLUSH DRAIN] to reset to 0 mL and dispense in exact bench order!',
                    );
                  }
                }}
                className="w-full min-h-[48px] rounded bg-[#2EC4B6] disabled:opacity-40 text-slate-950 font-bold text-xs tracking-widest">
                CATALYZE FINAL TITRATION
              </button>
            </>
          )}

          {feedback && (
            <div className="mt-2.5 px-3 py-1.5 rounded bg-[#2EC4B6]/15 border border-[#2EC4B6] text-xs font-bold text-[#2EC4B6]">
              &gt; {feedback}
            </div>
          )}
        </div>

        <PinnedCluesSidePanel
          difficulty={difficulty}
          localWorkedRule={
            difficulty === 'standard'
              ? 'Combine 2 chemical reagents whose pH weights match the target color indicator.'
              : difficulty === 'hardcore'
                ? 'Dose all 3 reagents in sequence, pulsing the Cryo-Coolant Relief Valve whenever PSI climbs >= 60.'
                : 'Dispense the 3 catalysts in exact molecular reaction sequence; use Flush Drain to safely reset if mis-ordered.'
          }
          clues={pinnedClues}
        />
      </div>
    </div>
  );
};

// =============================================================================
// PUZZLE D — MAIN ATRIUM 3-EMBLEM PEDESTAL (DIRECT / GLYPH RINGS / PRISM RAYS)
// =============================================================================
export const AtriumPedestalMultiPuzzle: React.FC<{
  operativeId?: OperativeId;
  difficulty: DifficultyId;
  puzzleConfig: SeededPuzzleConfig;
  ownedEmblems: EmblemItemId[];
  socketedEmblems?: SocketedEmblemKey[];
  pedestalSockets: PedestalSocketState[];
  statueSolved: boolean;
  collectedLoreIds: LoreIllustrationId[];
  inspectedIds: string[];
  onUpdatePedestalSockets: (
    next: PedestalSocketState[],
  ) => {solvedNow: boolean; message: string};
  onForceSolvePedestal: () => void;
  onClose: () => void;
  embedded?: boolean;
}> = ({
  operativeId = 'vance',
  difficulty,
  puzzleConfig,
  ownedEmblems,
  pedestalSockets,
  statueSolved,
  collectedLoreIds,
  inspectedIds,
  onUpdatePedestalSockets,
  onForceSolvePedestal,
  onClose,
  embedded = false,
}) => {
  const seatedEmblemSet = new Set<EmblemItemId>(
    pedestalSockets
      .map((s) => s.emblem)
      .filter((e): e is EmblemItemId => e !== null),
  );
  const seatedCount = statueSolved ? 3 : seatedEmblemSet.size;
  const [activeSocketIdx, setActiveSocketIdx] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>('');

  // Nightmare: 2 Rotatable Brass Prism Mirrors (M1 & M2)
  const [mirrorAngles, setMirrorAngles] = useState<[number, number]>([15, 15]);
  const prismCanvasRef = useRef<HTMLCanvasElement>(null);

  const allThreeEmblemsSeated =
    pedestalSockets.filter((s) => s.emblem !== null).length === 3 &&
    new Set(pedestalSockets.map((s) => s.emblem)).size === 3;

  const prismsAligned =
    mirrorAngles[0] === puzzleConfig.prismTargetAngles[0] &&
    mirrorAngles[1] === puzzleConfig.prismTargetAngles[1];

  // Live Ray-Traced Pedestal Refraction Diagram for Nightmare
  useEffect(() => {
    if (difficulty !== 'nightmare') return;
    const cvs = prismCanvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;

    const W = 430;
    const H = 152;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cvs.width = Math.floor(W * dpr);
    cvs.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#050911';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#1E293B';
    ctx.strokeRect(4, 4, W - 8, H - 8);

    const m1Ok = mirrorAngles[0] === puzzleConfig.prismTargetAngles[0];
    const m2Ok = mirrorAngles[1] === puzzleConfig.prismTargetAngles[1];

    // Nodes: Collimator(36,32) -> Mirror1(115,32) -> Sun(115,116) -> Mirror2(240,116) -> Moon(240,42) -> Star(350,42) -> LiftRelay(395,116)
    const drawLens = (
      x: number,
      y: number,
      label: string,
      color: string,
      lit: boolean,
    ) => {
      ctx.fillStyle = lit ? `${color}33` : '#0F172A';
      ctx.strokeStyle = lit ? color : '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = lit ? '#FFFFFF' : '#94A3B8';
      ctx.font = 'bold 8.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, x, y + 3);
    };

    const drawMirror = (x: number, y: number, deg: number, label: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((deg * Math.PI) / 180);
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#F4A261';
      ctx.font = 'bold 8.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${label}:${deg}°`, x, y - 18);
    };

    // Ray trace path
    ctx.strokeStyle =
      allThreeEmblemsSeated && m1Ok && m2Ok ? '#FFF3B0' : '#67E8F9';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(28, 34);
    ctx.lineTo(115, 34);
    if (!m1Ok) {
      const errAng = ((mirrorAngles[0] - puzzleConfig.prismTargetAngles[0]) * Math.PI) / 180;
      ctx.lineTo(115 + Math.sin(errAng) * 90, 34 + Math.cos(errAng) * 82);
    } else {
      ctx.lineTo(115, 116);
      if (allThreeEmblemsSeated) {
        ctx.lineTo(240, 116);
        if (!m2Ok) {
          const errAng2 =
            ((mirrorAngles[1] - puzzleConfig.prismTargetAngles[1]) * Math.PI) /
            180;
          ctx.lineTo(240 + Math.sin(errAng2) * 95, 116 - Math.cos(errAng2) * 80);
        } else {
          ctx.lineTo(240, 42);
          ctx.lineTo(345, 42);
          ctx.lineTo(392, 116);
        }
      }
    }
    ctx.stroke();

    drawMirror(115, 34, mirrorAngles[0], 'M1');
    drawMirror(240, 116, mirrorAngles[1], 'M2');
    drawLens(115, 116, 'SUN', '#F4A261', allThreeEmblemsSeated && m1Ok);
    drawLens(
      240,
      42,
      'MOON',
      '#67E8F9',
      allThreeEmblemsSeated && m1Ok && m2Ok,
    );
    drawLens(
      345,
      42,
      'STAR',
      '#FFF3B0',
      allThreeEmblemsSeated && m1Ok && m2Ok,
    );
    drawLens(
      392,
      116,
      'LIFT',
      '#2EC4B6',
      statueSolved || (allThreeEmblemsSeated && m1Ok && m2Ok),
    );
  }, [
    difficulty,
    mirrorAngles,
    allThreeEmblemsSeated,
    statueSolved,
    puzzleConfig,
  ]);

  const getEmblemHint = (eId: EmblemItemId) =>
    puzzleConfig.keySpawns.find((k) => k.itemId === eId)?.locationHint ??
    'Floor 1F';

  const handlePlaceEmblem = (emblemId: EmblemItemId) => {
    if (statueSolved) return;
    gameAudio.playConfirmSelect();
    const next = pedestalSockets.map((s) => ({...s}));

    if (difficulty === 'standard') {
      // Standard auto-targets matching carved slot for clean intuitive insertion!
      const stdSlot =
        emblemId === 'emblem_sun' ? 0 : emblemId === 'emblem_moon' ? 1 : 2;
      next[stdSlot].emblem = emblemId;
      const res = onUpdatePedestalSockets(next);
      setFeedback(res.message);
      return;
    }

    const otherIdx = next.findIndex(
      (s, idx) => idx !== activeSocketIdx && s.emblem === emblemId,
    );
    if (otherIdx !== -1) {
      next[otherIdx].emblem = next[activeSocketIdx].emblem;
    }
    next[activeSocketIdx].emblem = emblemId;
    const res = onUpdatePedestalSockets(next);
    setFeedback(res.message);
  };

  const hasRiddle = collectedLoreIds.includes('lore_02_visitor_ledger');
  const hasMural =
    collectedLoreIds.includes('lore_02_visitor_ledger') ||
    inspectedIds.includes('hs_atr_mural_plaque');
  const hasZero = collectedLoreIds.includes('lore_02_visitor_ledger');

  const pinnedClues: PinnedClueCard[] = [
    {
      id: 'cl_ped_08',
      title: "File #08: Receptionist's Pedestal Memo",
      sourceLocation: '1F-04 Main Atrium Concierge',
      unlocked: hasRiddle,
      lines:
        difficulty === 'standard'
          ? [
              'Insert SUN → Solar Slot I, MOON → Lunar Slot II, STAR → Astral Slot III.',
            ]
          : difficulty === 'hardcore'
            ? puzzleConfig.statueSolution.map(
                (req, i) =>
                  `Socket ${i + 1}: ${formatEmblemDisplayName(req.emblem)} → ${formatCompassLabel(req.rotation)}`,
              )
            : [
                `Seat all 3 emblems, then set Prism M1 → [${puzzleConfig.prismTargetAngles[0]}°] & Prism M2 → [${puzzleConfig.prismTargetAngles[1]}°].`,
              ],
    },
    ...(difficulty === 'hardcore'
      ? [
          {
            id: 'cl_ped_26',
            title: 'File #26: Atrium Constellation Mural Study',
            sourceLocation: '1F-B Main Atrium North Wall Mural',
            unlocked: hasMural,
            lines: puzzleConfig.statueSolution.map(
              (r, i) => `Ring ${i + 1}: ${r.rotation}°`,
            ),
          },
        ]
      : difficulty === 'nightmare'
        ? [
            {
              id: 'cl_ped_29',
              title: 'File #29: Protocol Zero Prism Calibration',
              sourceLocation: '1F-SAFE Breakroom Lockbox',
              unlocked: hasZero || hasMural,
              lines: [
                `Brass Prism M1 = ${puzzleConfig.prismTargetAngles[0]}° | Brass Prism M2 = ${puzzleConfig.prismTargetAngles[1]}°`,
              ],
            },
          ]
        : []),
  ];

  return (
    <div
      className={
        embedded
          ? 'w-full h-full overflow-y-auto pr-2 dark-scroll touch-auto text-slate-100'
          : 'w-full bg-[#0A1018] border-2 border-[#F4A261] rounded-lg p-4 shadow-2xl text-slate-100'
      }>
      {!embedded && (
        <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
          <div>
            <h2 className="text-base md:text-lg font-bold tracking-widest text-[#F4A261]">
              MAIN ATRIUM —{' '}
              {difficulty === 'standard'
                ? 'DIRECT MEDALLION INSERTION'
                : difficulty === 'hardcore'
                  ? 'ASTRONOMICAL GLYPH RING ALIGNMENT'
                  : 'PRISM LIGHT-BEAM REFRACTION'}
            </h2>
            <p className="text-xs text-slate-400">
              {statueSolved
                ? operativeId === 'elena'
                  ? 'LOCKDOWN OVERRIDDEN • B1 SERVICE LIFT RECALLED TO 1F!'
                  : 'INTERLOCK ENGAGED • B1 SERVICE LIFT READY FOR DESCENT!'
                : `Incremental Medallion Seating (${seatedCount}/3 Socketed • Frees Backpack Slots Immediately)`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded text-xs font-bold border ${
                statueSolved || seatedCount >= 3
                  ? 'bg-[#2EC4B6]/20 border-[#2EC4B6] text-[#2EC4B6]'
                  : seatedCount > 0
                    ? 'bg-[#F4A261]/20 border-[#F4A261] text-[#FFF3B0]'
                    : 'bg-slate-900 border-slate-700 text-slate-400'
              }`}>
              SEATED: {seatedCount} / 3
            </span>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[48px] min-h-[44px] px-3 rounded bg-slate-900 border border-slate-700 flex items-center justify-center">
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        <div className="lg:col-span-7 bg-[#070B12] border border-slate-800 rounded-lg p-3">
          {difficulty === 'nightmare' && (
            <div className="mb-2.5">
              <div className="rounded border border-slate-700 overflow-hidden mb-2">
                <canvas
                  ref={prismCanvasRef}
                  className="w-full h-auto block"
                  style={{aspectRatio: '430 / 152'}}
                />
              </div>

              {!statueSolved && (
                <div className="grid grid-cols-2 gap-2 mb-2">
                  {[0, 1].map((mIdx) => (
                    <button
                      key={mIdx}
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setMirrorAngles((prev) => {
                          const next = [...prev] as [number, number];
                          const curPos = PRISM_DETENT_ANGLES.indexOf(
                            next[mIdx] as (typeof PRISM_DETENT_ANGLES)[number],
                          );
                          next[mIdx] =
                            PRISM_DETENT_ANGLES[
                              (curPos + 1) % PRISM_DETENT_ANGLES.length
                            ];
                          return next;
                        });
                      }}
                      className="min-h-[44px] px-3 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-[#F4A261]/70 text-xs font-bold flex items-center justify-between">
                      <span className="text-[#F4A261]">
                        ROTATE PRISM M{mIdx + 1}
                      </span>
                      <span className="text-white">{mirrorAngles[mIdx]}°</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3 Medallion Sockets */}
          <div className="grid grid-cols-3 gap-2 mb-2.5">
            {[0, 1, 2].map((sIdx) => {
              const sock = pedestalSockets[sIdx] ?? {emblem: null, rotation: 0};
              const isFocused = activeSocketIdx === sIdx && !statueSolved;
              const stdSlotTitles = [
                'SOLAR SLOT',
                'LUNAR SLOT',
                'ASTRAL SLOT',
              ];
              return (
                <div
                  key={sIdx}
                  onClick={() => {
                    if (!statueSolved) {
                      gameAudio.playCrispClick();
                      setActiveSocketIdx(sIdx);
                    }
                  }}
                  className={`rounded-lg border-2 p-2 flex flex-col items-center justify-between cursor-pointer ${
                    statueSolved
                      ? 'border-[#2EC4B6] bg-[#0B1E1D]'
                      : isFocused
                        ? 'border-[#FFF3B0] bg-[#131D2B]'
                        : 'border-slate-800 bg-[#07090D]'
                  }`}>
                  <span className="text-[9.5px] font-bold text-[#F4A261] text-center">
                    {difficulty === 'standard'
                      ? stdSlotTitles[sIdx]
                      : `SOCKET ${sIdx + 1}`}
                  </span>

                  <div className="my-1.5 relative w-16 h-16 rounded-full bg-slate-950 border border-slate-700 flex items-center justify-center">
                    {sock.emblem ? (
                      <div
                        className="transition-transform duration-200"
                        style={{
                          transform:
                            difficulty === 'hardcore'
                              ? `rotate(${sock.rotation}deg)`
                              : undefined,
                        }}>
                        <ProceduralItemIcon itemId={sock.emblem} size={42} />
                      </div>
                    ) : (
                      <span className="text-[9px] text-slate-600 font-bold">
                        EMPTY
                      </span>
                    )}
                  </div>

                  {difficulty === 'hardcore' && !statueSolved && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        gameAudio.playCrispClick();
                        const next = pedestalSockets.map((s) => ({...s}));
                        next[sIdx].rotation = ((next[sIdx].rotation + 90) %
                          360) as CompassRotation;
                        setActiveSocketIdx(sIdx);
                        const res = onUpdatePedestalSockets(next);
                        setFeedback(res.message);
                      }}
                      className="w-full min-h-[38px] px-1.5 py-0.5 rounded bg-[#2EC4B6]/20 border border-[#2EC4B6] text-[#2EC4B6] font-bold text-[9.5px]">
                      RING {sock.rotation}° ↻
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Collected & Socketed Medallion Tray (Supports One-at-a-Time Incremental Seating!) */}
          {!statueSolved && (
            <div className="grid grid-cols-3 gap-2 mb-2.5">
              {(['emblem_sun', 'emblem_moon', 'emblem_star'] as const).map(
                (id) => {
                  const isSeated = seatedEmblemSet.has(id);
                  const owned = ownedEmblems.includes(id) || isSeated;
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={!owned}
                      onClick={() => handlePlaceEmblem(id)}
                      className={`min-h-[48px] px-2 py-1 rounded border text-left flex items-center gap-1.5 ${
                        isSeated
                          ? 'bg-[#0B2222] hover:bg-[#0F2C2C] border-[#2EC4B6] text-slate-100'
                          : owned
                            ? 'bg-slate-900 hover:bg-slate-800 border-[#F4A261] text-slate-100 animate-pulse'
                            : 'bg-slate-950/50 border-dashed border-slate-800 text-slate-600'
                      }`}>
                      <ProceduralItemIcon itemId={id} size={24} />
                      <div className="min-w-0">
                        <div className="text-[10.5px] font-bold truncate">
                          {ITEM_REGISTRY[id].shortName}
                        </div>
                        <div
                          className={`text-[8.5px] truncate ${
                            isSeated
                              ? 'text-[#2EC4B6] font-bold'
                              : owned
                                ? 'text-[#FFF3B0] font-bold'
                                : 'text-slate-400'
                          }`}>
                          {isSeated
                            ? 'SOCKETED ✓'
                            : owned
                              ? 'Click to socket'
                              : getEmblemHint(id)}
                        </div>
                      </div>
                    </button>
                  );
                },
              )}
            </div>
          )}

          {difficulty === 'nightmare' && !statueSolved && (
            <button
              type="button"
              onClick={() => {
                if (!allThreeEmblemsSeated) {
                  gameAudio.playErrorBuzz();
                  setFeedback(
                    'SEAT ALL 3 MEDALLION LENSES (SUN, MOON, STAR) FIRST!',
                  );
                  return;
                }
                if (prismsAligned) {
                  onForceSolvePedestal();
                  setFeedback(
                    operativeId === 'elena'
                      ? 'LOCKDOWN OVERRIDDEN • B1 SERVICE LIFT RECALLED TO 1F!'
                      : 'COLLIMATED BEAM REFRACTED THROUGH ALL 3 LENSES • B1 LIFT UNCLAMPED!',
                  );
                } else {
                  gameAudio.playErrorBuzz();
                  setFeedback(
                    'BEAM SCATTERED — Rotate Brass Mirrors M1 & M2 until the ray hits SUN → MOON → STAR → LIFT!',
                  );
                }
              }}
              className="w-full min-h-[48px] rounded bg-[#2EC4B6] text-slate-950 font-bold text-xs tracking-widest flex items-center justify-center gap-2">
              <Sparkles size={15} />
              <span>ENGAGE PRISM COLLIMATOR RELAY</span>
            </button>
          )}

          {feedback && (
            <div className="mt-2 px-3 py-1.5 rounded bg-[#2EC4B6]/15 border border-[#2EC4B6] text-xs font-bold text-[#2EC4B6]">
              &gt; {feedback}
            </div>
          )}
        </div>

        <PinnedCluesSidePanel
          difficulty={difficulty}
          localWorkedRule={
            difficulty === 'standard'
              ? 'Click collected Sun, Moon, and Star medallions to seat them directly into their matching carved slots.'
              : difficulty === 'hardcore'
                ? 'Seat the 3 medallions into their seeded sockets AND rotate each outer astronomical glyph ring (0°/90°/180°/270°).'
                : 'Seat all 3 medallion lenses AND angle Brass Mirrors M1 & M2 so the ray bounces through SUN → MOON → STAR → LIFT.'
          }
          clues={pinnedClues}
        />
      </div>
    </div>
  );
};
