import React from 'react';
import {
  CheckCircle2,
  Play,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
  LogOut,
  UserCheck,
} from 'lucide-react';
import {DESIGN_TOKENS} from '../theme';
import {OperativeId} from './types';
import {sanitizeDialogueAndHudText} from '../constants';
import {
  TRAINING_STEPS,
  getTrainingStepDef,
  OPERATIVE_TRAINING_PROFILE,
} from './trainingArea';
import {gameAudio} from '../utils/helper';

export interface TrainingHudOverlayProps {
  visible: boolean;
  stepIndex: number;
  operativeId: OperativeId;
  isVoiceEnabled: boolean;
  onToggleVoice: () => void;
  onReplayVo: () => void;
  onSwitchOperative: (operativeId: OperativeId) => void;
  onSkipStep: () => void;
  onReplayDrill: () => void;
  onDeployCampaign: () => void;
  onExitToTitle: () => void;
}

export const TrainingHudOverlay: React.FC<TrainingHudOverlayProps> = ({
  visible,
  stepIndex,
  operativeId,
  isVoiceEnabled,
  onToggleVoice,
  onReplayVo,
  onSwitchOperative,
  onSkipStep,
  onReplayDrill,
  onDeployCampaign,
  onExitToTitle,
}) => {
  if (!visible) return null;

  const clampedIdx = Math.max(0, Math.min(TRAINING_STEPS.length - 1, stepIndex));
  const step = getTrainingStepDef(clampedIdx, operativeId);
  const opProfile = OPERATIVE_TRAINING_PROFILE[operativeId];
  const isComplete = step.id === 'COMPLETE';
  const totalDrills = TRAINING_STEPS.length - 1; // 11 drills

  return (
    <div
      data-testid="training-hud-overlay"
      className="absolute top-3 left-1/2 -translate-x-1/2 z-30 pointer-events-auto w-[min(640px,calc(100vw-24px))]">
      <div
        className="rounded-lg border px-3.5 py-2.5 shadow-2xl backdrop-blur-md flex flex-col gap-2"
        style={{
          backgroundColor: 'rgba(10, 15, 24, 0.92)',
          borderColor: isComplete
            ? 'rgba(16, 185, 129, 0.65)'
            : 'rgba(34, 211, 238, 0.45)',
          boxShadow: isComplete
            ? '0 0 24px rgba(16, 185, 129, 0.22)'
            : '0 0 22px rgba(34, 211, 238, 0.16)',
        }}>
        {/* Top Row: Sector Tag + Step Counter + Controls */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="text-[11px] font-bold tracking-[0.14em] uppercase truncate"
              style={{
                fontFamily: DESIGN_TOKENS.fonts.telemetry,
                color: isComplete ? '#34D399' : DESIGN_TOKENS.colors.cyan,
              }}>
              TR-00 // PROVING RANGE
            </span>
            <span
              className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#06090F] border border-[#1E293B] text-[#CBD5E1] shrink-0"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              {isComplete ? `${totalDrills} / ${totalDrills} CLEARED` : `STEP ${clampedIdx + 1} / ${totalDrills}`}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
            {/* Operative Switcher Pills */}
            <div className="flex items-center rounded bg-[#06090F] border border-[#1E293B] p-0.5">
              {(['vance', 'elena'] as const).map(op => {
                const active = operativeId === op;
                return (
                  <button
                    key={op}
                    type="button"
                    onClick={() => {
                      if (!active) {
                        gameAudio.playConfirmSelect();
                        onSwitchOperative(op);
                      }
                    }}
                    title={`Switch to ${op === 'vance' ? 'Marcus Vance' : 'Dr. Elena Rostova'}`}
                    className={`min-h-[24px] px-2 py-0.5 rounded text-[11px] font-bold tracking-[0.06em] uppercase transition-colors ${
                      active
                        ? op === 'vance'
                          ? 'bg-[#22D3EE] text-[#06090F]'
                          : 'bg-[#F59E0B] text-[#06090F]'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                    {op === 'vance' ? 'VANCE' : 'ELENA'}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                onToggleVoice();
              }}
              aria-label={isVoiceEnabled ? 'Mute AI Voice Over' : 'Enable AI Voice Over'}
              className="min-h-[28px] px-2 py-0.5 rounded bg-[#06090F] hover:border-[#22D3EE] border border-[#1E293B] text-[11px] font-semibold flex items-center gap-1 transition-colors"
              style={{
                fontFamily: DESIGN_TOKENS.fonts.telemetry,
                color: isVoiceEnabled
                  ? DESIGN_TOKENS.colors.cyan
                  : DESIGN_TOKENS.colors.textMuted,
              }}>
              {isVoiceEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />}
              <span>{isVoiceEnabled ? 'VO: ON' : 'VO: OFF'}</span>
            </button>

            {isVoiceEnabled && (
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  onReplayVo();
                }}
                title="Replay AI voice cue"
                className="min-h-[28px] px-2 py-0.5 rounded bg-[#06090F] hover:border-[#22D3EE] border border-[#1E293B] text-[#CBD5E1] hover:text-[#22D3EE] text-[11px] font-semibold flex items-center gap-1 transition-colors"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                <RotateCcw size={11} />
                <span>CUE</span>
              </button>
            )}

            {!isComplete && (
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  onSkipStep();
                }}
                title="Skip current training step"
                className="min-h-[28px] px-2 py-0.5 rounded bg-[#06090F] hover:border-[#F59E0B] border border-[#1E293B] text-[#CBD5E1] hover:text-[#F59E0B] text-[11px] font-semibold flex items-center gap-1 transition-colors"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                <SkipForward size={12} />
                <span>SKIP</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                onExitToTitle();
              }}
              title="Return to Title Screen"
              className="min-h-[28px] px-2 py-0.5 rounded bg-[#06090F] hover:border-[#EF4444] border border-[#1E293B] text-[#CBD5E1] hover:text-[#EF4444] text-[11px] font-semibold flex items-center gap-1 transition-colors"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              <LogOut size={12} />
              <span>EXIT</span>
            </button>
          </div>
        </div>

        {/* Middle Row: Step Title + Keycap + Crisp Instruction */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              {isComplete && (
                <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
              )}
              <h2
                className="text-[14px] font-bold tracking-[0.08em] uppercase text-[#F8FAFC] leading-tight"
                style={{fontFamily: DESIGN_TOKENS.fonts.display}}>
                {sanitizeDialogueAndHudText(step.title)}
              </h2>
            </div>
            <p
              className="text-[13px] text-[#CBD5E1] leading-snug mt-0.5"
              style={{fontFamily: DESIGN_TOKENS.fonts.body}}>
              {sanitizeDialogueAndHudText(step.instruction)}
            </p>
            <div className="mt-1.5 px-2.5 py-1 rounded bg-[#06090F]/80 border border-[#1E293B] flex items-start gap-2">
              <UserCheck
                size={13}
                className="shrink-0 mt-0.5"
                style={{color: operativeId === 'elena' ? '#F59E0B' : '#22D3EE'}}
              />
              <p
                className="text-[11px] leading-snug text-[#94A3B8]"
                style={{fontFamily: DESIGN_TOKENS.fonts.body}}>
                <span
                  className="font-bold uppercase mr-1.5"
                  style={{
                    fontFamily: DESIGN_TOKENS.fonts.telemetry,
                    color: operativeId === 'elena' ? '#F59E0B' : '#22D3EE',
                  }}>
                  {opProfile.callsign}:
                </span>
                {sanitizeDialogueAndHudText(step.activeOperativeTip)}
              </p>
            </div>
          </div>

          <span
            className="ng-keycap shrink-0 self-center"
            style={{
              borderColor: isComplete
                ? 'rgba(52, 211, 153, 0.5)'
                : 'rgba(34, 211, 238, 0.45)',
              color: isComplete ? '#34D399' : DESIGN_TOKENS.colors.cyan,
            }}>
            {step.keyHint}
          </span>
        </div>

        {/* Bottom Row: 6-Step Progress Dots OR Completion Actions */}
        {isComplete ? (
          <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#1E293B]">
            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                onReplayDrill();
              }}
              className="min-h-[32px] px-3 py-1 rounded bg-[#06090F] hover:border-[#22D3EE] border border-[#1E293B] text-[#CBD5E1] hover:text-[#F8FAFC] text-[11px] font-bold tracking-[0.08em] uppercase flex items-center gap-1.5 transition-colors"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              <RotateCcw size={12} />
              <span>REPLAY DRILL</span>
            </button>
            <button
              type="button"
              onClick={() => {
                gameAudio.playConfirmSelect();
                onDeployCampaign();
              }}
              className="min-h-[32px] px-3.5 py-1 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 border border-[#22D3EE] text-[#06090F] text-[12px] font-bold tracking-[0.08em] uppercase flex items-center gap-1.5 transition-colors"
              style={{fontFamily: DESIGN_TOKENS.fonts.display}}>
              <Play size={13} className="fill-current" />
              <span>DEPLOY CAMPAIGN</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 pt-0.5">
            {TRAINING_STEPS.slice(0, totalDrills).map((s, idx) => {
              const done = idx < clampedIdx;
              const current = idx === clampedIdx;
              return (
                <div
                  key={s.id}
                  className="h-1.5 flex-1 rounded-full transition-all"
                  style={{
                    backgroundColor: done
                      ? '#34D399'
                      : current
                        ? DESIGN_TOKENS.colors.cyan
                        : '#1E293B',
                    boxShadow: current
                      ? '0 0 8px rgba(34, 211, 238, 0.55)'
                      : 'none',
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
