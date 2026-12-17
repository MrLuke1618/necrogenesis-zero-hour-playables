import React, {useCallback, useEffect, useRef, useState} from 'react';
import {UtilityAimKind} from './types';

export interface VirtualControlState {
  moveX: number;
  moveY: number;
  sprint: boolean;
  focus: boolean;
  firing: boolean;
  decoyAiming?: boolean;
  aimAngle?: number;
  aimActive?: boolean;
  firePulse?: boolean;
  fireWasFocused?: boolean;
  utilityAimClient?: {x: number; y: number} | null;
}

interface MobileControlsProps {
  virtualRef: React.MutableRefObject<VirtualControlState>;
  hasInteractTarget?: boolean;
  flashlightOn?: boolean;
  isMeleeEquipped?: boolean;
  isStealthActive?: boolean;
  onToggleStealth?: () => void;
  onInteract: () => void;
  onReload: () => void;
  onToggleFlashlight: () => void;
  onSwapWeapon: () => void;
  fragCount?: number;
  decoyCount?: number;
  snareCount?: number;
  activeUtilityAim?: UtilityAimKind | null;
  onStartUtilityAim?: (kind: UtilityAimKind) => void;
  onReleaseUtilityAim?: (kind: UtilityAimKind) => void;
  onCancelUtilityAim?: () => void;
}

const SPRINT_THRESHOLD = 0.72;

export const MobileControls: React.FC<MobileControlsProps> = ({
  virtualRef,
  hasInteractTarget = false,
  flashlightOn = true,
  isMeleeEquipped = false,
  isStealthActive = false,
  onToggleStealth,
  onInteract,
  onReload,
  onToggleFlashlight,
  onSwapWeapon,
  fragCount = 0,
  decoyCount = 0,
  snareCount = 0,
  activeUtilityAim = null,
  onStartUtilityAim,
  onReleaseUtilityAim,
  onCancelUtilityAim,
}) => {
  const [knobOffset, setKnobOffset] = useState<{x: number; y: number}>({
    x: 0,
    y: 0,
  });
  const [isSprinting, setIsSprinting] = useState(false);
  const [isWalking, setIsWalking] = useState(false);

  const [firePadActive, setFirePadActive] = useState(false);
  const [firePadAiming, setFirePadAiming] = useState(false);
  const [fireNubOffset, setFireNubOffset] = useState<{x: number; y: number}>({
    x: 0,
    y: 0,
  });

  const [heldUtility, setHeldUtility] = useState<UtilityAimKind | null>(null);

  const joyActiveId = useRef<number | null>(null);
  const joyCenter = useRef<{x: number; y: number}>({x: 0, y: 0});
  const joyMaxRadius = 40;

  const fireActiveId = useRef<number | null>(null);
  const fireStart = useRef<{x: number; y: number}>({x: 0, y: 0});
  const fireDragMoved = useRef<boolean>(false);
  const fireMaxOffset = 18;

  const utilActiveId = useRef<number | null>(null);
  const utilStart = useRef<{x: number; y: number}>({x: 0, y: 0});
  const stealthActiveId = useRef<number | null>(null);

  const resetJoystick = useCallback(() => {
    joyActiveId.current = null;
    virtualRef.current.moveX = 0;
    virtualRef.current.moveY = 0;
    virtualRef.current.sprint = false;
    setIsSprinting(false);
    setIsWalking(false);
    setKnobOffset({x: 0, y: 0});
  }, [virtualRef]);

  const updateJoyVector = (clientX: number, clientY: number) => {
    const dx = clientX - joyCenter.current.x;
    const dy = clientY - joyCenter.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(joyMaxRadius, dist);
    const angle = Math.atan2(dy, dx);
    const ratio = clamped / joyMaxRadius;
    const walking = dist > 5;
    const sprinting = ratio >= SPRINT_THRESHOLD;

    virtualRef.current.moveX = walking ? Math.cos(angle) * ratio : 0;
    virtualRef.current.moveY = walking ? Math.sin(angle) * ratio : 0;
    virtualRef.current.sprint = sprinting;
    setIsWalking(walking);
    setIsSprinting(sprinting);
    setKnobOffset({
      x: Math.cos(angle) * clamped,
      y: Math.sin(angle) * clamped,
    });
  };

  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer capture error
    }
    const rect = e.currentTarget.getBoundingClientRect();
    joyActiveId.current = e.pointerId;
    joyCenter.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    updateJoyVector(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyActiveId.current !== e.pointerId) return;
    e.stopPropagation();
    updateJoyVector(e.clientX, e.clientY);
  };

  const handleJoyEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyActiveId.current !== e.pointerId) return;
    e.stopPropagation();
    resetJoystick();
  };

  // --- Zone 2: 68x68px Twin-Stick Primary Aim / Fire Pad ---
  const resetFirePad = useCallback(
    (triggerFire: boolean) => {
      const wasAimed = fireDragMoved.current;
      fireActiveId.current = null;
      fireDragMoved.current = false;
      setFirePadActive(false);
      setFirePadAiming(false);
      setFireNubOffset({x: 0, y: 0});
      virtualRef.current.aimActive = false;
      virtualRef.current.focus = false;
      virtualRef.current.firing = false;
      if (triggerFire) {
        virtualRef.current.fireWasFocused = wasAimed;
        virtualRef.current.firePulse = true;
      } else {
        virtualRef.current.fireWasFocused = false;
        virtualRef.current.firePulse = false;
      }
    },
    [virtualRef],
  );

  const handleFirePadDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer capture error
    }
    fireActiveId.current = e.pointerId;
    fireStart.current = {x: e.clientX, y: e.clientY};
    fireDragMoved.current = false;
    setFirePadActive(true);
    setFirePadAiming(false);
    setFireNubOffset({x: 0, y: 0});
  };

  const handleFirePadMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (fireActiveId.current !== e.pointerId) return;
    e.stopPropagation();
    const dx = e.clientX - fireStart.current.x;
    const dy = e.clientY - fireStart.current.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 8) {
      fireDragMoved.current = true;
      const angle = Math.atan2(dy, dx);
      const clamped = Math.min(fireMaxOffset, dist);
      virtualRef.current.aimAngle = angle;
      virtualRef.current.aimActive = true;
      virtualRef.current.focus = true;
      setFirePadAiming(true);
      setFireNubOffset({
        x: Math.cos(angle) * clamped,
        y: Math.sin(angle) * clamped,
      });
    }
  };

  const handleFirePadUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (fireActiveId.current !== e.pointerId) return;
    e.stopPropagation();
    resetFirePad(true);
  };

  const handleFirePadCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (fireActiveId.current !== e.pointerId) return;
    e.stopPropagation();
    resetFirePad(false);
  };

  // --- Zone 3: Top-Right Hold-and-Drag Utility Slots ---
  const handleUtilityDown = (
    kind: UtilityAimKind,
    e: React.PointerEvent<HTMLButtonElement>,
  ) => {
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer capture error
    }
    utilActiveId.current = e.pointerId;
    utilStart.current = {x: e.clientX, y: e.clientY};
    virtualRef.current.utilityAimClient = null;
    setHeldUtility(kind);
    onStartUtilityAim?.(kind);
  };

  const handleUtilityMove = (
    kind: UtilityAimKind,
    e: React.PointerEvent<HTMLButtonElement>,
  ) => {
    if (utilActiveId.current !== e.pointerId || heldUtility !== kind) return;
    e.stopPropagation();
    const dist = Math.hypot(
      e.clientX - utilStart.current.x,
      e.clientY - utilStart.current.y,
    );
    if (dist > 14) {
      virtualRef.current.utilityAimClient = {x: e.clientX, y: e.clientY};
    } else {
      virtualRef.current.utilityAimClient = null;
    }
  };

  const handleUtilityUp = (
    kind: UtilityAimKind,
    e: React.PointerEvent<HTMLButtonElement>,
  ) => {
    if (utilActiveId.current !== e.pointerId) return;
    e.stopPropagation();
    utilActiveId.current = null;
    setHeldUtility(null);
    onReleaseUtilityAim?.(kind);
  };

  const clearAllTouchControls = useCallback(() => {
    resetJoystick();
    resetFirePad(false);
    stealthActiveId.current = null;
    if (utilActiveId.current !== null) {
      utilActiveId.current = null;
      setHeldUtility(null);
      virtualRef.current.utilityAimClient = null;
      onCancelUtilityAim?.();
    } else {
      setHeldUtility(null);
      virtualRef.current.utilityAimClient = null;
    }
  }, [onCancelUtilityAim, resetFirePad, resetJoystick, virtualRef]);

  useEffect(() => {
    const onBlur = () => clearAllTouchControls();
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('blur', onBlur);
      clearAllTouchControls();
    };
  }, [clearAllTouchControls]);

  const handleUtilityCancel = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (utilActiveId.current !== e.pointerId) return;
    e.stopPropagation();
    utilActiveId.current = null;
    setHeldUtility(null);
    virtualRef.current.utilityAimClient = null;
    onCancelUtilityAim?.();
  };

  const utilitySlots: {
    kind: UtilityAimKind;
    count: number;
    accent: string;
    ariaLabel: string;
  }[] = [
    {
      kind: 'DECOY_G',
      count: decoyCount,
      accent: '#F59E0B',
      ariaLabel: 'Acoustic Glass Bottle',
    },
    {
      kind: 'GRENADE_V',
      count: fragCount,
      accent: '#EF4444',
      ariaLabel: 'Shrapnel Grenade',
    },
    {
      kind: 'SNARE_T',
      count: snareCount,
      accent: '#22D3EE',
      ariaLabel: 'Shock Wire Snare',
    },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none touch-none z-20">
      {/* ZONE 3: UTILITY ROW ABOVE LEFT THUMBSTICK (ZERO OVERLAP WITH TOP RADAR OR WEAPON CARD) */}
      <div
        data-testid="mobile-utility-belt"
        className="absolute bottom-[178px] left-4 flex items-center gap-2 pointer-events-none touch-none">
        {utilitySlots.map((slot) => {
          const active = heldUtility === slot.kind || activeUtilityAim === slot.kind;
          const hasStock = slot.count > 0;
          return (
            <button
              key={slot.kind}
              type="button"
              aria-label={slot.ariaLabel}
              onPointerDown={(e) => handleUtilityDown(slot.kind, e)}
              onPointerMove={(e) => handleUtilityMove(slot.kind, e)}
              onPointerUp={(e) => handleUtilityUp(slot.kind, e)}
              onPointerCancel={handleUtilityCancel}
              onLostPointerCapture={handleUtilityCancel}
              style={{
                backgroundColor: active
                  ? `${slot.accent}2E`
                  : 'rgba(11, 16, 24, 0.86)',
                borderColor: active
                  ? slot.accent
                  : hasStock
                    ? `${slot.accent}88`
                    : '#1E293B',
                boxShadow: active ? `0 0 14px ${slot.accent}66` : undefined,
              }}
              className="pointer-events-auto touch-none select-none relative w-12 h-12 min-w-[48px] min-h-[48px] rounded-lg border flex items-center justify-center transition-colors">
              <UtilityIconSvg
                kind={slot.kind}
                color={active ? '#F8FAFC' : hasStock ? slot.accent : '#64748B'}
              />
              <span
                className="absolute -bottom-1 -right-1 px-1.5 min-w-[20px] h-[18px] rounded bg-[#0B1018] border text-[14px] font-bold flex items-center justify-center leading-none"
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  borderColor: hasStock ? slot.accent : '#1E293B',
                  color: hasStock ? '#F8FAFC' : '#64748B',
                }}>
                {slot.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ZONE 1: BOTTOM-LEFT VIRTUAL MOVEMENT THUMBSTICK (>=32px from left edge) */}
      <div
        data-testid="mobile-thumbstick"
        role="application"
        aria-label="Movement Thumbstick"
        onPointerDown={handleJoyDown}
        onPointerMove={handleJoyMove}
        onPointerUp={handleJoyEnd}
        onPointerLeave={handleJoyEnd}
        onPointerCancel={handleJoyEnd}
        className="absolute bottom-4 left-8 pointer-events-auto touch-none select-none w-28 h-28 rounded-full bg-[#0B1018]/80 border border-[#1E293B] flex items-center justify-center shadow-lg">
        {/* Outer Hazard Amber Sprint Threshold Ring (0.72 radius) */}
        <div
          className="absolute rounded-full border border-dashed pointer-events-none transition-all"
          style={{
            width: `${Math.round(SPRINT_THRESHOLD * 100)}%`,
            height: `${Math.round(SPRINT_THRESHOLD * 100)}%`,
            borderColor: isSprinting ? '#F59E0B' : 'rgba(245, 158, 11, 0.55)',
            boxShadow: isSprinting
              ? '0 0 14px rgba(245, 158, 11, 0.45)'
              : 'none',
          }}
        />
        {/* Inner Subtle Clinical Cyan Walk Ring */}
        <div
          className="absolute w-[44%] h-[44%] rounded-full border pointer-events-none"
          style={{
            borderColor:
              isWalking && !isSprinting
                ? 'rgba(34, 211, 238, 0.72)'
                : 'rgba(34, 211, 238, 0.3)',
          }}
        />
        {/* Thumbstick Knob */}
        <div
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
            backgroundColor: isSprinting
              ? 'rgba(245, 158, 11, 0.35)'
              : isWalking
                ? 'rgba(34, 211, 238, 0.35)'
                : 'rgba(30, 41, 59, 0.75)',
            borderColor: isSprinting ? '#F59E0B' : '#22D3EE',
            boxShadow: isSprinting
              ? '0 0 12px rgba(245, 158, 11, 0.55)'
              : isWalking
                ? '0 0 10px rgba(34, 211, 238, 0.45)'
                : 'none',
          }}
          className="w-11 h-11 rounded-full border-2 pointer-events-none transition-colors"
        />
      </div>

      {/* ZONE 1b: 48x48px STEALTH TAP-TOGGLE BUTTON (>= 12px spacing alongside bottom-left thumbstick) */}
      <button
        type="button"
        aria-label="Toggle Stealth"
        aria-pressed={isStealthActive}
        data-testid="mobile-stealth-toggle"
        onPointerDown={(e) => {
          e.stopPropagation();
          stealthActiveId.current = e.pointerId;
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          if (stealthActiveId.current === e.pointerId) {
            stealthActiveId.current = null;
            onToggleStealth?.();
          }
        }}
        onPointerCancel={(e) => {
          e.stopPropagation();
          if (stealthActiveId.current === e.pointerId) {
            stealthActiveId.current = null;
          }
        }}
        onPointerLeave={(e) => {
          e.stopPropagation();
          if (stealthActiveId.current === e.pointerId) {
            stealthActiveId.current = null;
          }
        }}
        style={{
          backgroundColor: isStealthActive
            ? 'rgba(34, 211, 238, 0.24)'
            : 'rgba(11, 16, 24, 0.88)',
          borderColor: isStealthActive ? '#22D3EE' : '#1E293B',
          boxShadow: isStealthActive
            ? '0 0 16px rgba(34, 211, 238, 0.65)'
            : undefined,
        }}
        className="absolute bottom-4 left-[156px] pointer-events-auto touch-none select-none w-12 h-12 min-w-[48px] min-h-[48px] rounded-full border-2 flex items-center justify-center transition-all">
        <StealthToggleSvg color={isStealthActive ? '#22D3EE' : '#94A3B8'} />
      </button>

      {/* ZONE 2: BOTTOM-RIGHT TWIN-STICK FIRE PAD (68x68px) + 3-BUTTON ERGONOMIC THUMB ARC (48x48px, gap >= 19px) */}
      <div
        data-testid="mobile-fire-pad"
        className="absolute bottom-4 right-8 w-[146px] h-[146px] pointer-events-none">
        {/* Button 1 (90 deg, top of arc): Smart Context Interact (Hand) / Reload (Loop) */}
        <button
          type="button"
          aria-label={hasInteractTarget ? 'Interact' : 'Reload'}
          onPointerDown={(e) => {
            e.stopPropagation();
            if (hasInteractTarget) {
              onInteract();
            } else {
              onReload();
            }
          }}
          onPointerUp={(e) => e.stopPropagation()}
          onPointerCancel={(e) => e.stopPropagation()}
          style={{
            right: '10px',
            bottom: '98px',
            backgroundColor: hasInteractTarget
              ? 'rgba(34, 211, 238, 0.22)'
              : 'rgba(11, 16, 24, 0.88)',
            borderColor: hasInteractTarget ? '#22D3EE' : '#1E293B',
            boxShadow: hasInteractTarget
              ? '0 0 14px rgba(34, 211, 238, 0.45)'
              : undefined,
          }}
          className="pointer-events-auto touch-none select-none absolute w-12 h-12 min-w-[48px] min-h-[48px] rounded-full border-2 flex items-center justify-center transition-colors">
          {hasInteractTarget ? (
            <HandInteractSvg color="#22D3EE" />
          ) : (
            <ReloadSvg color="#F8FAFC" />
          )}
        </button>

        {/* Button 2 (135 deg, mid arc): Tac-Light Toggle */}
        <button
          type="button"
          aria-label="Toggle Tactical Flashlight"
          onPointerDown={(e) => {
            e.stopPropagation();
            onToggleFlashlight();
          }}
          onPointerUp={(e) => e.stopPropagation()}
          onPointerCancel={(e) => e.stopPropagation()}
          style={{
            right: '72px',
            bottom: '72px',
            backgroundColor: flashlightOn
              ? 'rgba(34, 211, 238, 0.18)'
              : 'rgba(11, 16, 24, 0.88)',
            borderColor: flashlightOn ? '#22D3EE' : '#1E293B',
            boxShadow: flashlightOn
              ? '0 0 14px rgba(34, 211, 238, 0.42)'
              : undefined,
          }}
          className="pointer-events-auto touch-none select-none absolute w-12 h-12 min-w-[48px] min-h-[48px] rounded-full border-2 flex items-center justify-center transition-colors">
          <FlashlightSvg color={flashlightOn ? '#22D3EE' : '#94A3B8'} />
        </button>

        {/* Button 3 (180 deg, left of arc): Weapon Quick-Swap */}
        <button
          type="button"
          aria-label="Quick Swap Weapon"
          onPointerDown={(e) => {
            e.stopPropagation();
            onSwapWeapon();
          }}
          onPointerUp={(e) => e.stopPropagation()}
          onPointerCancel={(e) => e.stopPropagation()}
          style={{
            right: '98px',
            bottom: '10px',
            backgroundColor: isMeleeEquipped
              ? 'rgba(34, 211, 238, 0.16)'
              : 'rgba(11, 16, 24, 0.88)',
            borderColor: isMeleeEquipped ? '#22D3EE' : '#1E293B',
          }}
          className="pointer-events-auto touch-none select-none absolute w-12 h-12 min-w-[48px] min-h-[48px] rounded-full border-2 flex items-center justify-center transition-colors">
          <SwapWeaponSvg color={isMeleeEquipped ? '#22D3EE' : '#F8FAFC'} />
        </button>

        {/* Primary 68x68px Aim / Fire Virtual Pad (Bio-Crimson #EF4444 core ring) */}
        <div
          role="button"
          aria-label="Aim and Fire Pad"
          onPointerDown={handleFirePadDown}
          onPointerMove={handleFirePadMove}
          onPointerUp={handleFirePadUp}
          onPointerLeave={handleFirePadCancel}
          onPointerCancel={handleFirePadCancel}
          onLostPointerCapture={handleFirePadCancel}
          style={{
            right: '0px',
            bottom: '0px',
            backgroundColor: firePadActive
              ? 'rgba(239, 68, 68, 0.36)'
              : 'rgba(11, 16, 24, 0.88)',
            borderColor: firePadAiming ? '#22D3EE' : '#EF4444',
            boxShadow: firePadAiming
              ? '0 0 18px rgba(34, 211, 238, 0.55)'
              : firePadActive
                ? '0 0 18px rgba(239, 68, 68, 0.6)'
                : '0 0 12px rgba(239, 68, 68, 0.3)',
          }}
          className="pointer-events-auto touch-none select-none absolute w-[68px] h-[68px] rounded-full border-2 flex items-center justify-center transition-colors">
          <div
            className="w-12 h-12 rounded-full border border-[#EF4444]/60 flex items-center justify-center pointer-events-none"
            style={{
              transform: `translate(${fireNubOffset.x}px, ${fireNubOffset.y}px)`,
            }}>
            <CrosshairSvg color={firePadAiming ? '#22D3EE' : '#EF4444'} />
          </div>
        </div>
      </div>
    </div>
  );
};

const CrosshairSvg: React.FC<{color: string}> = ({color}) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="6.5" stroke={color} strokeWidth="1.8" />
    <circle cx="12" cy="12" r="1.8" fill={color} />
    <path
      d="M12 2V6M12 18V22M2 12H6M18 12H22"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

const HandInteractSvg: React.FC<{color: string}> = ({color}) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M8.5 12V6.5a1.25 1.25 0 0 1 2.5 0V11m0-4.5V4.8a1.25 1.25 0 0 1 2.5 0V11m0-4.2a1.25 1.25 0 0 1 2.5 0V12m0-3.2a1.2 1.2 0 0 1 2.4 0V14c0 3.6-2.5 6-5.8 6-2.2 0-3.8-.9-5.1-2.5l-2.3-3a1.3 1.3 0 0 1 2-1.6L8.5 14"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ReloadSvg: React.FC<{color: string}> = ({color}) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M20 11a8 8 0 0 0-14.5-4.6M4 4v4.5h4.5"
      stroke={color}
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4 13a8 8 0 0 0 14.5 4.6M20 20v-4.5h-4.5"
      stroke={color}
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const FlashlightSvg: React.FC<{color: string}> = ({color}) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M14 5L19 10L16 13L11 8L14 5Z"
      stroke={color}
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M11 8L5 14L10 19L16 13"
      stroke={color}
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M18.5 4.5L20.5 2.5M20 8.5H22.5M15.5 4V1.8"
      stroke={color}
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

const StealthToggleSvg: React.FC<{color: string}> = ({color}) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 3.5C8.6 3.5 6 6.2 5.4 9.7L4.2 17.2C4.1 18 4.7 18.7 5.5 18.7H18.5C19.3 18.7 19.9 18 19.8 17.2L18.6 9.7C18 6.2 15.4 3.5 12 3.5Z"
      stroke={color}
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M8.5 11.2C9.5 12.2 10.7 12.7 12 12.7C13.3 12.7 14.5 12.2 15.5 11.2"
      stroke={color}
      strokeWidth="1.65"
      strokeLinecap="round"
    />
    <circle cx="9.6" cy="9.6" r="1.1" fill={color} />
    <circle cx="14.4" cy="9.6" r="1.1" fill={color} />
  </svg>
);

const SwapWeaponSvg: React.FC<{color: string}> = ({color}) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M7 7H19M19 7L15.5 3.8M19 7L15.5 10.2"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M17 17H5M5 17L8.5 13.8M5 17L8.5 20.2"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const UtilityIconSvg: React.FC<{kind: UtilityAimKind; color: string}> = ({
  kind,
  color,
}) => {
  if (kind === 'DECOY_G') {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="8" y="2.5" width="4" height="3.5" rx="0.8" fill={color} />
        <path
          d="M8 6L6 8.5V16.5A1.2 1.2 0 0 0 7.2 17.7H12.8A1.2 1.2 0 0 0 14 16.5V8.5L12 6Z"
          fill="#0B1018"
          stroke={color}
          strokeWidth="1.5"
        />
        <line
          x1="8.4"
          y1="9.5"
          x2="8.4"
          y2="14.8"
          stroke={color}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === 'GRENADE_V') {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="8.5" y="2.5" width="3" height="2.6" rx="0.6" fill={color} />
        <circle cx="6.8" cy="4" r="1.5" stroke={color} strokeWidth="1.3" />
        <ellipse
          cx="10"
          cy="11.5"
          rx="5"
          ry="6"
          fill="#0B1018"
          stroke={color}
          strokeWidth="1.5"
        />
        <line x1="5.6" y1="9.5" x2="14.4" y2="9.5" stroke={color} strokeWidth="1.1" />
        <line x1="5.6" y1="13" x2="14.4" y2="13" stroke={color} strokeWidth="1.1" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="3" y="8" width="2.4" height="6" rx="0.8" fill={color} />
      <rect x="14.6" y="8" width="2.4" height="6" rx="0.8" fill={color} />
      <line
        x1="5.4"
        y1="10.5"
        x2="14.6"
        y2="10.5"
        stroke={color}
        strokeWidth="1.6"
        strokeDasharray="2.2 1.5"
      />
      <polyline
        points="10,4 8.2,8 10.6,8 9.2,12"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
