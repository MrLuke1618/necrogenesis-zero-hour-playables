// ============================================================================
// YOUTUBE PLAYABLES STARTER KIT — PortraitViewportKit.ts
// 1. 540 x 960 Portrait Canvas Scaler & Coordinate Mapper
// 2. Top 76px YouTube Native Header Safe-Zone Constants & Touch Target Guards
// 3. drawFittedText() Zero-Truncation Text Helper (14px+ legibility)
// 4. 3-Slot Versioned Cloud + Local SaveVault Manager
// 5. Modular Virtual Thumbstick + Context Action Buttons Touch Overlay
// ============================================================================
import {ytPlayables} from './YTPlayablesBridge';

export const PORTRAIT_LOGICAL_WIDTH = 540;
export const PORTRAIT_LOGICAL_HEIGHT = 960;
export const YT_HEADER_SAFE_TOP_PX = 76;
export const MIN_TOUCH_TARGET_PX = 48;
export const MIN_TOUCH_GAP_PX = 8;
export const MIN_READABLE_FONT_PX = 14;
export const KIT_SANS_FONT =
  "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";

export const PORTRAIT_SAFE_RECT = {
  x: 12,
  y: YT_HEADER_SAFE_TOP_PX + 8, // 84px
  w: PORTRAIT_LOGICAL_WIDTH - 24, // 516px
  h: PORTRAIT_LOGICAL_HEIGHT - (YT_HEADER_SAFE_TOP_PX + 20), // 864px
} as const;

// ----------------------------------------------------------------------------
// 1. 540 x 960 PORTRAIT CANVAS SCALER & POINTER MAPPER
// ----------------------------------------------------------------------------

export function resizePortraitCanvas(
  canvas: HTMLCanvasElement,
  maxDpr = 2,
): CanvasRenderingContext2D | null {
  const dpr = Math.min(
    typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
    maxDpr,
  );
  const targetW = Math.floor(PORTRAIT_LOGICAL_WIDTH * dpr);
  const targetH = Math.floor(PORTRAIT_LOGICAL_HEIGHT * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export function clientToPortraitLogical(
  clientX: number,
  clientY: number,
  rect: DOMRect,
): {x: number; y: number} {
  if (rect.width <= 0 || rect.height <= 0) return {x: 0, y: 0};
  return {
    x: ((clientX - rect.left) / rect.width) * PORTRAIT_LOGICAL_WIDTH,
    y: ((clientY - rect.top) / rect.height) * PORTRAIT_LOGICAL_HEIGHT,
  };
}

// ----------------------------------------------------------------------------
// 2. ZERO-TRUNCATION TEXT HELPER (`drawFittedText`)
// ----------------------------------------------------------------------------

export interface FittedTextOptions {
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  align?: CanvasTextAlign;
  baseline?: CanvasTextBaseline;
}

/**
 * Scales font size down cleanly to fit `maxWidth` with ZERO `"..."` truncation.
 * Enforces a clean `minFontSize` floor (default 14px for mobile legibility).
 */
export function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseFont: string,
  minFontSize = MIN_READABLE_FONT_PX,
  opts: FittedTextOptions = {},
): void {
  const clean = text.replace(/[-—–*]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return;

  const sizeMatch = baseFont.match(/(\d+(?:\.\d+)?)px/);
  let currentSize = sizeMatch ? parseFloat(sizeMatch[1]) : 16;
  const floorSize = Math.max(12, minFontSize);

  ctx.save();
  ctx.textAlign = opts.align ?? 'center';
  ctx.textBaseline = opts.baseline ?? 'middle';

  while (currentSize > floorSize) {
    ctx.font = baseFont.replace(/(\d+(?:\.\d+)?)px/, `${currentSize}px`);
    if (ctx.measureText(clean).width <= maxWidth) break;
    currentSize = Math.max(floorSize, currentSize - 0.5);
  }
  ctx.font = baseFont.replace(/(\d+(?:\.\d+)?)px/, `${currentSize}px`);

  if (opts.strokeColor && (opts.strokeWidth ?? 0) > 0) {
    ctx.strokeStyle = opts.strokeColor;
    ctx.lineWidth = opts.strokeWidth ?? 2;
    ctx.lineJoin = 'round';
    ctx.strokeText(clean, x, y);
  }
  ctx.fillStyle = opts.fillColor ?? '#ffffff';
  ctx.fillText(clean, x, y);
  ctx.restore();
}

// ----------------------------------------------------------------------------
// 3. 3-SLOT VERSIONED CLOUD + LOCAL SAVE VAULT
// ----------------------------------------------------------------------------

export interface SaveSlotEnvelope<T> {
  slotId: 1 | 2 | 3;
  updatedAt: number;
  data: T;
}

export interface SaveVaultEnvelope<T> {
  version: number;
  activeSlot: 1 | 2 | 3;
  slots: Record<'1' | '2' | '3', SaveSlotEnvelope<T>>;
}

export class KitSaveVault<T> {
  private readonly storageKey: string;
  private readonly version: number;
  private readonly createDefault: () => T;
  private envelope: SaveVaultEnvelope<T>;
  private memoryFallback: string | null = null;

  constructor(storageKey: string, version: number, createDefault: () => T) {
    this.storageKey = storageKey;
    this.version = version;
    this.createDefault = createDefault;
    this.envelope = this.loadLocal();
  }

  private buildEmptyEnvelope(): SaveVaultEnvelope<T> {
    const now = Date.now();
    return {
      version: this.version,
      activeSlot: 1,
      slots: {
        '1': {slotId: 1, updatedAt: now, data: this.createDefault()},
        '2': {slotId: 2, updatedAt: now, data: this.createDefault()},
        '3': {slotId: 3, updatedAt: now, data: this.createDefault()},
      },
    };
  }

  private decodeBase64Json(raw: string): SaveVaultEnvelope<T> | null {
    try {
      const json = decodeURIComponent(escape(atob(raw)));
      const parsed = JSON.parse(json) as SaveVaultEnvelope<T>;
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        parsed.version !== this.version ||
        !parsed.slots
      ) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  private encodeBase64Json(env: SaveVaultEnvelope<T>): string {
    const json = JSON.stringify(env);
    return btoa(unescape(encodeURIComponent(json)));
  }

  private loadLocal(): SaveVaultEnvelope<T> {
    try {
      const raw =
        typeof localStorage !== 'undefined'
          ? localStorage.getItem(this.storageKey)
          : this.memoryFallback;
      if (raw) {
        const parsed = this.decodeBase64Json(raw);
        if (parsed) return parsed;
      }
    } catch {
      // Fall back to memory
    }
    return this.buildEmptyEnvelope();
  }

  getActiveData(): T {
    const key = String(this.envelope.activeSlot) as '1' | '2' | '3';
    return this.envelope.slots[key].data;
  }

  getActiveSlot(): 1 | 2 | 3 {
    return this.envelope.activeSlot;
  }

  selectSlot(slotId: 1 | 2 | 3): T {
    this.envelope.activeSlot = slotId;
    this.persist();
    return this.getActiveData();
  }

  updateActiveData(updater: (prev: T) => T): void {
    const key = String(this.envelope.activeSlot) as '1' | '2' | '3';
    this.envelope.slots[key] = {
      slotId: this.envelope.activeSlot,
      updatedAt: Date.now(),
      data: updater(this.envelope.slots[key].data),
    };
    this.persist();
  }

  resetActiveSlot(): T {
    const key = String(this.envelope.activeSlot) as '1' | '2' | '3';
    this.envelope.slots[key] = {
      slotId: this.envelope.activeSlot,
      updatedAt: Date.now(),
      data: this.createDefault(),
    };
    this.persist();
    return this.getActiveData();
  }

  persist(): void {
    try {
      const encoded = this.encodeBase64Json(this.envelope);
      this.memoryFallback = encoded;
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.storageKey, encoded);
      }
      ytPlayables.saveData(encoded);
    } catch {
      // Safe offline guard
    }
  }

  async reconcileCloud(): Promise<T> {
    const cloudRaw = await ytPlayables.loadData();
    if (!cloudRaw) return this.getActiveData();
    const cloudEnv = this.decodeBase64Json(cloudRaw);
    if (!cloudEnv) return this.getActiveData();

    for (const key of ['1', '2', '3'] as const) {
      if (cloudEnv.slots[key]?.updatedAt > this.envelope.slots[key].updatedAt) {
        this.envelope.slots[key] = cloudEnv.slots[key];
      }
    }
    this.persist();
    return this.getActiveData();
  }
}

// ----------------------------------------------------------------------------
// 4. MODULAR VIRTUAL THUMBSTICK + CONTEXT ACTION BUTTONS TOUCH CONTROLLER
// ----------------------------------------------------------------------------

export interface TouchActionButtonSpec {
  id: string;
  label: string;
  x: number; // Logical 540x960 center X
  y: number; // Logical 540x960 center Y
  radius: number; // >= 24px (48px+ diameter)
  accentColor: string;
}

export interface VirtualTouchInputState {
  touchActive: boolean;
  moveX: number; // -1..1
  moveY: number; // -1..1
  pressedButtons: Record<string, boolean>;
}

export class PortraitTouchController {
  private stickOrigin: {x: number; y: number} | null = null;
  private stickPointerId: number | null = null;
  private stickDelta = {x: 0, y: 0};
  private readonly maxRadius = 44;
  private readonly buttonPointers = new Map<number, string>();
  private buttons: TouchActionButtonSpec[] = [];
  private isTouchDevice = false;

  constructor(buttons: TouchActionButtonSpec[] = []) {
    this.buttons = buttons;
    if (typeof window !== 'undefined') {
      this.isTouchDevice =
        'ontouchstart' in window || (navigator.maxTouchPoints ?? 0) > 0;
    }
  }

  setButtons(buttons: TouchActionButtonSpec[]): void {
    this.buttons = buttons;
  }

  shouldShowOverlay(): boolean {
    return this.isTouchDevice;
  }

  handlePointerDown(
    pointerId: number,
    lx: number,
    ly: number,
    pointerType: string,
  ): void {
    if (pointerType === 'touch') {
      this.isTouchDevice = true;
    }
    // Check context action buttons first (right side / >= 48px touch diameter)
    for (const btn of this.buttons) {
      const r = Math.max(MIN_TOUCH_TARGET_PX * 0.5, btn.radius);
      if (Math.hypot(lx - btn.x, ly - btn.y) <= r + 6) {
        this.buttonPointers.set(pointerId, btn.id);
        return;
      }
    }
    // Left half lower thumb zone spawns virtual thumbstick
    if (lx <= PORTRAIT_LOGICAL_WIDTH * 0.55 && ly >= 460 && this.stickPointerId === null) {
      this.stickPointerId = pointerId;
      this.stickOrigin = {x: lx, y: ly};
      this.stickDelta = {x: 0, y: 0};
    }
  }

  handlePointerMove(pointerId: number, lx: number, ly: number): void {
    if (pointerId !== this.stickPointerId || !this.stickOrigin) return;
    const dx = lx - this.stickOrigin.x;
    const dy = ly - this.stickOrigin.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= this.maxRadius) {
      this.stickDelta = {x: dx, y: dy};
    } else {
      const scale = this.maxRadius / dist;
      this.stickDelta = {x: dx * scale, y: dy * scale};
    }
  }

  handlePointerUp(pointerId: number): void {
    if (pointerId === this.stickPointerId) {
      this.stickPointerId = null;
      this.stickOrigin = null;
      this.stickDelta = {x: 0, y: 0};
    }
    this.buttonPointers.delete(pointerId);
  }

  getInputState(): VirtualTouchInputState {
    const pressedButtons: Record<string, boolean> = {};
    for (const btnId of this.buttonPointers.values()) {
      pressedButtons[btnId] = true;
    }
    return {
      touchActive: this.isTouchDevice,
      moveX: this.stickOrigin ? this.stickDelta.x / this.maxRadius : 0,
      moveY: this.stickOrigin ? this.stickDelta.y / this.maxRadius : 0,
      pressedButtons,
    };
  }

  renderOverlay(ctx: CanvasRenderingContext2D): void {
    if (!this.isTouchDevice) return;
    ctx.save();

    // Virtual Thumbstick
    if (this.stickOrigin) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.stickOrigin.x, this.stickOrigin.y, this.maxRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(251, 191, 36, 0.9)';
      ctx.beginPath();
      ctx.arc(
        this.stickOrigin.x + this.stickDelta.x,
        this.stickOrigin.y + this.stickDelta.y,
        18,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }

    // Context Action Buttons (>= 48px diameter)
    const activeIds = new Set(this.buttonPointers.values());
    for (const btn of this.buttons) {
      const r = Math.max(MIN_TOUCH_TARGET_PX * 0.5, btn.radius);
      const pressed = activeIds.has(btn.id);
      ctx.fillStyle = pressed ? btn.accentColor : 'rgba(15, 23, 42, 0.82)';
      ctx.strokeStyle = btn.accentColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(btn.x, btn.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawFittedText(
        ctx,
        btn.label,
        btn.x,
        btn.y,
        r * 1.6,
        `800 14px ${KIT_SANS_FONT}`,
        12,
        {fillColor: pressed ? '#0f172a' : '#ffffff'},
      );
    }

    ctx.restore();
  }
}
