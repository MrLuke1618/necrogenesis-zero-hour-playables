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
import {CradleAdvisorySlot} from './CradleAdvisoryToast';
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
  slot?: CradleAdvisorySlot;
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
  slot = 'TOP_LEFT',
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
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  const slotPositionClass = 'top-[84px] left-3 right-[122px]';

  return (
    <div
      data-testid="training-hud-overlay"
      className={`absolute ${slotPositionClass} z-30 pointer-events-none transition-all duration-200`}>
      <div
        className="pointer-events-auto rounded-lg border px-2.5 py-2 shadow-xl backdrop-blur-md flex flex-col gap-1.5"
        style={{
          backgroundColor: 'rgba(10, 15, 24, 0.90)',
          borderColor: isComplete
            ? 'rgba(16, 185, 129, 0.55)'
            : 'rgba(34, 211, 238, 0.35)',
          boxShadow: isComplete
            ? '0 0 18px rgba(16, 185, 129, 0.18)'
            : '0 0 16px rgba(34, 211, 238, 0.12)',
        }}>
        {/* Top Row: Step Counter + Compact Controls */}
        <div className="flex items-center justify-between gap-1.5 flex-wrap">
          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
            <span
              className="text-[14px] font-bold tracking-[0.06em] uppercase shrink-0"
              style={{
                fontFamily: DESIGN_TOKENS.fonts.telemetry,
                color: isComplete ? '#34D399' : DESIGN_TOKENS.colors.cyan,
              }}>
              {isComplete ? `${totalDrills}/${totalDrills}` : `STEP ${clampedIdx + 1}/${totalDrills}`}
            </span>
            {!isCollapsed && (
              <span
                className="text-[14px] font-bold text-[#F8FAFC] whitespace-normal break-words leading-tight"
                style={{fontFamily: DESIGN_TOKENS.fonts.display}}>
                {sanitizeDialogueAndHudText(step.title)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0 flex-wrap justify-end">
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
                    className={`min-h-[36px] px-2 rounded text-[14px] font-bold uppercase transition-colors ${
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

            {!isComplete && (
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  onSkipStep();
                }}
                className="min-h-[36px] px-2 rounded bg-[#06090F] hover:border-[#F59E0B] border border-[#1E293B] text-[#CBD5E1] hover:text-[#F59E0B] text-[14px] font-semibold flex items-center gap-1 transition-colors"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                <SkipForward size={14} />
                <span>SKIP</span>
              </button>
            )}

            <button
              type="button"
              data-testid="training-collapse-btn"
              onClick={() => {
                gameAudio.playCrispClick();
                setIsCollapsed(prev => !prev);
              }}
              className="min-h-[36px] px-2 rounded bg-[#06090F] hover:border-[#22D3EE] border border-[#1E293B] text-[#22D3EE] text-[14px] font-semibold transition-colors"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              {isCollapsed ? 'OPEN' : 'HIDE'}
            </button>

            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                onExitToTitle();
              }}
              className="min-h-[36px] px-2 rounded bg-[#06090F] hover:border-[#EF4444] border border-[#1E293B] text-[#CBD5E1] hover:text-[#EF4444] text-[14px] font-semibold flex items-center gap-1 transition-colors"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              <LogOut size={14} />
              <span>EXIT</span>
            </button>
          </div>
        </div>

        {/* Expanded Instruction + Voice Controls (Collapsible so North Corridor stays clear!) */}
        {!isCollapsed && (
          <>
            <div className="flex items-center justify-between gap-2">
              <p
                className="text-[14px] text-[#E2E8F0] leading-snug min-w-0 flex-1"
                style={{fontFamily: DESIGN_TOKENS.fonts.body}}>
                {sanitizeDialogueAndHudText(step.instruction)}
              </p>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onToggleVoice();
                  }}
                  aria-label={isVoiceEnabled ? 'Mute Voice Over' : 'Enable Voice Over'}
                  className="min-h-[36px] px-2 rounded bg-[#06090F] hover:border-[#22D3EE] border border-[#1E293B] text-[14px] font-semibold flex items-center gap-1 transition-colors"
                  style={{
                    fontFamily: DESIGN_TOKENS.fonts.telemetry,
                    color: isVoiceEnabled
                      ? DESIGN_TOKENS.colors.cyan
                      : DESIGN_TOKENS.colors.textMuted,
                  }}>
                  {isVoiceEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                </button>
                {isVoiceEnabled && (
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      onReplayVo();
                    }}
                    className="min-h-[36px] px-2 rounded bg-[#06090F] hover:border-[#22D3EE] border border-[#1E293B] text-[#CBD5E1] hover:text-[#22D3EE] text-[14px] font-semibold transition-colors"
                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                    VO
                  </button>
                )}
              </div>
            </div>

            {!isComplete && (
              <div className="flex items-center justify-between gap-2 text-[14px]">
                <span
                  className="font-bold"
                  style={{
                    fontFamily: DESIGN_TOKENS.fonts.telemetry,
                    color: operativeId === 'elena' ? '#F59E0B' : '#22D3EE',
                  }}>
                  {`KEY: ${step.keyHint}`}
                </span>
                <span className="text-[#94A3B8] whitespace-normal break-words text-right" style={{fontFamily: DESIGN_TOKENS.fonts.body}}>
                  {sanitizeDialogueAndHudText(opProfile.callsign)}
                </span>
              </div>
            )}

            {isComplete ? (
              <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#1E293B]">
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onReplayDrill();
                  }}
                  className="min-h-[40px] px-3 py-1 rounded bg-[#06090F] hover:border-[#22D3EE] border border-[#1E293B] text-[#CBD5E1] hover:text-[#F8FAFC] text-[14px] font-bold uppercase flex items-center gap-1.5 transition-colors"
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                  <RotateCcw size={14} />
                  <span>REPLAY</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playConfirmSelect();
                    onDeployCampaign();
                  }}
                  className="min-h-[40px] px-3.5 py-1 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 border border-[#22D3EE] text-[#06090F] text-[14px] font-bold uppercase flex items-center gap-1.5 transition-colors"
                  style={{fontFamily: DESIGN_TOKENS.fonts.display}}>
                  <Play size={14} className="fill-current" />
                  <span>START STORY</span>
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
          </>
        )}
      </div>
    </div>
  );
};
