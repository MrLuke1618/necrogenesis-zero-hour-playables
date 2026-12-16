import {clamp} from '../utils/helper';
import type {Dev87DancerSpec} from './devSandbox';
import {
  DEV87_JUKEBOX_TRACKS,
  Dev87JukeboxTrackInfo,
  Dev87TrackIndex,
  protocol1987Audio,
} from './protocol1987Audio';
import type {Protocol1987SectionId} from './protocol1987Lyrics';

export {
  DEV87_JUKEBOX_TRACKS,
  type Dev87JukeboxTrackInfo,
  type Dev87TrackIndex,
};

export function setDev87Track(trackIndex: Dev87TrackIndex): Dev87JukeboxTrackInfo {
  return protocol1987Audio.setTrack(trackIndex);
}

export function nextDev87Track(): Dev87JukeboxTrackInfo {
  return protocol1987Audio.nextTrack();
}

export function getActiveDev87Track(): Dev87JukeboxTrackInfo {
  return protocol1987Audio.getCurrentTrackInfo();
}

export const MAX_CONFETTI = 60;
export const MAX_NOTES = 24;
export const MAX_FIREWORKS = 96;
export const MAX_BUTTERFLIES = 16;

export type Dev87CastAction = 'IDLE' | 'WALK' | 'RUN';

export const ELENA_VERSE2_FLAME_COLORS = [
  '#F59E0B', // E-01 Standard Brass Amber
  '#FB923C', // E-02 1998 High-Output Orange
  '#22D3EE', // E-03 Cryo-Cyan Chemical Flame
  '#A78BFA', // E-04 UV Bio-Trace Violet
  '#FEF08A', // E-05 Zero-Tape Eternal Gold
] as const;

export const DEV87_CONFETTI_COLORS = [
  '#22D3EE',
  '#EC4899',
  '#F59E0B',
  '#FACC15',
  '#A78BFA',
  '#4ADE80',
] as const;

export const DEV87_FIREWORK_COLORS = [
  '#FACC15',
  '#22D3EE',
  '#EC4899',
  '#F8FAFC',
  '#A78BFA',
  '#4ADE80',
] as const;

export const DEV87_BUTTERFLY_COLORS = [
  '#22D3EE', // Cyan
  '#FACC15', // Gold
  '#EC4899', // Magenta
] as const;

export const DEV_87_MRLUKE_VIP = {
  id: 'vip_mrluke1618',
  name: 'MrLuke1618',
  roleLabel: 'ARCHITECT • VIP',
  spriteKey: 'mrluke_architect_sprite',
  baseX: 855,
  baseY: 198,
  centerX: 600,
  centerY: 328,
  accentColor: '#C084FC',
} as const;

export interface Dev87ConfettiParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  sizeW: number;
  sizeH: number;
  color: string;
  rot: number;
  vRot: number;
  life: number;
  maxLife: number;
}

export interface Dev87MusicNoteParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  glyph: '♪' | '♫';
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}

export interface Dev87FireworkSpark {
  active: boolean;
  kind: 'burst' | 'fountain';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface Dev87Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  flapPhase: number;
  baseX: number;
  baseY: number;
  figurePhase: number;
  excitementTimer: number;
  size: number;
}

export interface Dev87CastPose {
  x: number;
  y: number;
  facingRight: boolean;
  scaleX: number;
  scaleY: number;
  tiltRad: number;
  action: Dev87CastAction;
  isSpotlight: boolean;
  spotlightColor: string;
  elenaFlameColor: string;
}

export interface Dev87MrLukePose {
  x: number;
  y: number;
  facingRight: boolean;
  scaleX: number;
  scaleY: number;
  tiltRad: number;
  spinAngle: number;
  isCenterSpotlight: boolean;
  spotlightColor: string;
}

export interface Dev87DjBoothState {
  activeSide: 'LEFT' | 'RIGHT' | 'BOTH';
  haleSpotlight: boolean;
  shibaSpotlight: boolean;
  haleX: number;
  haleY: number;
  shibaX: number;
  shibaY: number;
  haleBounce: number;
  shibaBounce: number;
  haleBounceY: number;
  shibaBounceY: number;
  shibaScratchLeanX: number;
  isSnareHit: boolean;
  turntableAngle: number;
  faderLevels: [number, number, number, number];
  haleArmRaise: number;
  onAirFlash: boolean;
  speakerPulse: number;
  leftBeamColor: string;
  rightBeamColor: string;
}

export function createDev87ConfettiPool(): Dev87ConfettiParticle[] {
  return Array.from({length: MAX_CONFETTI}, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    sizeW: 6,
    sizeH: 4,
    color: '#22D3EE',
    rot: 0,
    vRot: 0,
    life: 0,
    maxLife: 1,
  }));
}

export function createDev87MusicNotesPool(): Dev87MusicNoteParticle[] {
  return Array.from({length: MAX_NOTES}, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    glyph: '♪',
    color: '#22D3EE',
    scale: 1,
    life: 0,
    maxLife: 1.2,
  }));
}

export function createDev87FireworkPool(): Dev87FireworkSpark[] {
  return Array.from({length: MAX_FIREWORKS}, () => ({
    active: false,
    kind: 'burst',
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 3,
    color: '#FACC15',
    life: 0,
    maxLife: 1,
  }));
}

export function createDev87ButterflyPool(): Dev87Butterfly[] {
  return Array.from({length: MAX_BUTTERFLIES}, (_, i) => {
    const onSideEdge = i % 3 !== 0;
    const baseX = onSideEdge
      ? i % 2 === 0
        ? 110 + (i * 19) % 105
        : 985 + (i * 23) % 105
      : 260 + (i * 97) % 680;
    const baseY = onSideEdge
      ? 125 + ((i * 53) % 385)
      : 86 + ((i * 29) % 105);
    return {
      x: baseX,
      y: baseY,
      vx: 0,
      vy: 0,
      color: DEV87_BUTTERFLY_COLORS[i % DEV87_BUTTERFLY_COLORS.length],
      flapPhase: i * 0.85,
      baseX,
      baseY,
      figurePhase: i * 1.15,
      excitementTimer: 0,
      size: 6.5 + (i % 3) * 1.2,
    };
  });
}

function initMusicNoteSlot(
  n: Dev87MusicNoteParticle,
  originX: number,
  originY: number,
  seqIndex: number,
): void {
  const colors = ['#22D3EE', '#EC4899', '#FEF08A', '#F59E0B'] as const;
  const maxLife = 1.05 + Math.random() * 0.55;
  n.active = true;
  n.x = originX + (Math.random() - 0.5) * 26;
  n.y = originY + (Math.random() - 0.5) * 10;
  n.vx = (Math.random() - 0.5) * 38;
  n.vy = -(44 + Math.random() * 34);
  n.glyph = seqIndex % 2 === 0 ? '♪' : '♫';
  n.color = colors[seqIndex % colors.length];
  n.scale = 0.9 + Math.random() * 0.4;
  n.life = maxLife;
  n.maxLife = maxLife;
}

export function spawnDev87MusicNote(
  pool: Dev87MusicNoteParticle[],
  originX: number,
  originY: number,
  count = 2,
): void {
  const limit = Math.min(pool.length, Math.max(0, Math.floor(count)));
  let spawned = 0;

  for (let i = 0; i < pool.length && spawned < limit; i++) {
    if (!pool[i].active) {
      initMusicNoteSlot(pool[i], originX, originY, spawned);
      spawned += 1;
    }
  }

  while (spawned < limit && pool.length > 0) {
    let oldestIdx = 0;
    let minLife = pool[0].life;
    for (let i = 1; i < pool.length; i++) {
      if (pool[i].life < minLife) {
        minLife = pool[i].life;
        oldestIdx = i;
      }
    }
    initMusicNoteSlot(pool[oldestIdx], originX, originY, spawned);
    spawned += 1;
  }
}

export function updateDev87MusicNotes(
  pool: Dev87MusicNoteParticle[],
  dt: number,
): void {
  if (dt <= 0) return;
  for (let i = 0; i < pool.length; i++) {
    const n = pool[i];
    if (!n.active) continue;
    n.life -= dt;
    if (n.life <= 0) {
      n.active = false;
      n.life = 0;
      continue;
    }
    n.x += (n.vx + Math.sin(n.life * 8 + i * 1.1) * 18) * dt;
    n.y += n.vy * dt;
    n.vy *= Math.max(0, 1 - 0.5 * dt);
  }
}

function clampConfettiSpawn(rawX: number, rawY: number): {x: number; y: number} {
  const y = clamp(rawY, 44, 620);
  let x = clamp(rawX, 36, 1164);
  if (x >= 240 && x <= 960 && y >= 220) {
    // Route into upper canopy or side perimeter so character faces stay 100% clear
    if (y < 290) {
      return {x, y: 175 + Math.random() * 35};
    }
    x = x < 600 ? 110 + Math.random() * 115 : 975 + Math.random() * 115;
  }
  return {x, y};
}

function initConfettiSlot(
  p: Dev87ConfettiParticle,
  centerX: number,
  centerY: number,
  seqIndex: number,
): void {
  const safe = clampConfettiSpawn(
    centerX + (Math.random() - 0.5) * 44,
    centerY + (Math.random() - 0.5) * 24,
  );
  const inUpperCanopy = safe.y < 210;
  const angle = inUpperCanopy
    ? (seqIndex % 2 === 0 ? -Math.PI * 0.78 : -Math.PI * 0.22) +
      (Math.random() - 0.5) * 0.55
    : -Math.PI * 0.5 + (Math.random() - 0.5) * 0.9;
  const speed = 115 + Math.random() * 185;
  const maxLife = 1.35 + Math.random() * 0.95;

  p.active = true;
  p.x = safe.x;
  p.y = safe.y;
  p.vx = Math.cos(angle) * speed;
  p.vy = Math.sin(angle) * speed - 35;
  p.sizeW = 5 + Math.random() * 4.5;
  p.sizeH = 3 + Math.random() * 3.0;
  p.color = DEV87_CONFETTI_COLORS[seqIndex % DEV87_CONFETTI_COLORS.length];
  p.rot = Math.random() * Math.PI * 2;
  p.vRot = (Math.random() < 0.5 ? -1 : 1) * (4.5 + Math.random() * 7.5);
  p.life = maxLife;
  p.maxLife = maxLife;
}

export function triggerDev87ConfettiBurst(
  pool: Dev87ConfettiParticle[],
  centerX: number,
  centerY: number,
  count = 24,
): void {
  const limit = Math.min(pool.length, Math.max(0, Math.floor(count)));
  let spawned = 0;

  for (let i = 0; i < pool.length && spawned < limit; i++) {
    if (!pool[i].active) {
      initConfettiSlot(pool[i], centerX, centerY, spawned);
      spawned += 1;
    }
  }

  while (spawned < limit && pool.length > 0) {
    let oldestIdx = 0;
    let minLife = pool[0].life;
    for (let i = 1; i < pool.length; i++) {
      if (pool[i].life < minLife) {
        minLife = pool[i].life;
        oldestIdx = i;
      }
    }
    initConfettiSlot(pool[oldestIdx], centerX, centerY, spawned);
    spawned += 1;
  }
}

export function updateDev87Confetti(
  pool: Dev87ConfettiParticle[],
  dt: number,
): void {
  if (dt <= 0) return;
  const gravity = 210;
  const drag = Math.max(0, 1 - 1.45 * dt);

  for (let i = 0; i < pool.length; i++) {
    const p = pool[i];
    if (!p.active) continue;

    p.life -= dt;
    if (p.life <= 0) {
      p.active = false;
      p.life = 0;
      continue;
    }

    p.vy = p.vy * drag + gravity * dt;
    p.vx = p.vx * drag + Math.sin(p.life * 9.5 + i * 1.3) * 38 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vRot * dt;

    // Strictly keep confetti in upper canopy or left/right edges (`x < 240 || x > 960 || y < 220`)
    if (p.x >= 240 && p.x <= 960 && p.y >= 220) {
      p.y = 219;
      p.vy = Math.min(0, p.vy);
      p.life = Math.min(p.life, 0.14);
    }
    if (p.x < 24 || p.x > 1176 || p.y > 700) {
      p.active = false;
      p.life = 0;
    }
  }
}

function initFireworkBurstSlot(
  sp: Dev87FireworkSpark,
  cx: number,
  cy: number,
  seqIndex: number,
  totalCount: number,
): void {
  const safeCx = clamp(cx, 140, 1060);
  const safeCy = clamp(cy, 70, 215);
  const baseAngle =
    (seqIndex / Math.max(1, totalCount)) * Math.PI * 2 +
    (Math.random() - 0.5) * 0.22;
  const speed = 95 + Math.random() * 145;
  const maxLife = 0.72 + Math.random() * 0.45;

  sp.active = true;
  sp.kind = 'burst';
  sp.x = safeCx;
  sp.y = safeCy;
  sp.vx = Math.cos(baseAngle) * speed;
  sp.vy = Math.sin(baseAngle) * speed;
  sp.size = 2.6 + Math.random() * 1.8;
  sp.color =
    DEV87_FIREWORK_COLORS[seqIndex % DEV87_FIREWORK_COLORS.length];
  sp.life = maxLife;
  sp.maxLife = maxLife;
}

function initColdFountainSlot(
  sp: Dev87FireworkSpark,
  ox: number,
  oy: number,
  seqIndex: number,
): void {
  const spreadAngle = -Math.PI * 0.5 + (Math.random() - 0.5) * 0.36;
  const speed = 155 + Math.random() * 95;
  const maxLife = 0.58 + Math.random() * 0.28;

  sp.active = true;
  sp.kind = 'fountain';
  sp.x = ox + (Math.random() - 0.5) * 10;
  sp.y = oy;
  sp.vx = Math.cos(spreadAngle) * speed;
  sp.vy = Math.sin(spreadAngle) * speed;
  sp.size = 2.0 + Math.random() * 1.4;
  sp.color =
    seqIndex % 3 === 0
      ? '#FEF08A'
      : seqIndex % 3 === 1
        ? '#FACC15'
        : '#E0F2FE';
  sp.life = maxLife;
  sp.maxLife = maxLife;
}

function acquireFireworkSlot(pool: Dev87FireworkSpark[]): Dev87FireworkSpark | null {
  if (pool.length === 0) return null;
  for (let i = 0; i < pool.length; i++) {
    if (!pool[i].active) return pool[i];
  }
  let oldestIdx = 0;
  let minLife = pool[0].life;
  for (let i = 1; i < pool.length; i++) {
    if (pool[i].life < minLife) {
      minLife = pool[i].life;
      oldestIdx = i;
    }
  }
  return pool[oldestIdx];
}

export function triggerDev87FireworkBurst(
  pool: Dev87FireworkSpark[],
  cx: number,
  cy: number,
  count = 24,
): void {
  const limit = Math.min(pool.length, Math.max(0, Math.floor(count)));
  for (let i = 0; i < limit; i++) {
    const slot = acquireFireworkSlot(pool);
    if (!slot) break;
    initFireworkBurstSlot(slot, cx, cy, i, limit);
  }
}

let coldSparkAccum = 0;
let coldSparkSeq = 0;

export function spawnColdSparkFountainTick(
  pool: Dev87FireworkSpark[],
  dt: number,
  leftX: number,
  rightX: number,
  baseY: number,
): void {
  if (dt <= 0 || pool.length === 0) return;
  coldSparkAccum += dt;
  const interval = 0.055; // ~18 pairs/sec gentle corner cold-spark fountains
  while (coldSparkAccum >= interval) {
    coldSparkAccum -= interval;
    const leftSlot = acquireFireworkSlot(pool);
    if (leftSlot) {
      initColdFountainSlot(leftSlot, leftX, baseY, coldSparkSeq++);
    }
    const rightSlot = acquireFireworkSlot(pool);
    if (rightSlot) {
      initColdFountainSlot(rightSlot, rightX, baseY, coldSparkSeq++);
    }
  }
}

export function updateDev87Fireworks(
  pool: Dev87FireworkSpark[],
  dt: number,
): void {
  if (dt <= 0) return;
  const drag = Math.max(0, 1 - 1.9 * dt);
  for (let i = 0; i < pool.length; i++) {
    const sp = pool[i];
    if (!sp.active) continue;
    sp.life -= dt;
    if (sp.life <= 0) {
      sp.active = false;
      sp.life = 0;
      continue;
    }
    const grav = sp.kind === 'fountain' ? 245 : 155;
    sp.vx *= drag;
    sp.vy = sp.vy * drag + grav * dt;
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
  }
}

export function triggerButterflyScatter(pool: Dev87Butterfly[]): void {
  for (let i = 0; i < pool.length; i++) {
    const bf = pool[i];
    bf.excitementTimer = 2.4;
    const awayAng =
      Math.atan2(bf.y - 360, bf.x - 600) + (Math.random() - 0.5) * 0.9;
    const burstSpd = 95 + Math.random() * 75;
    bf.vx = Math.cos(awayAng) * burstSpd;
    bf.vy = Math.sin(awayAng) * burstSpd - 18;
  }
}

export function updateDev87Butterflies(
  pool: Dev87Butterfly[],
  dt: number,
): void {
  if (dt <= 0) return;
  for (let i = 0; i < pool.length; i++) {
    const bf = pool[i];
    if (bf.excitementTimer > 0) {
      bf.excitementTimer = Math.max(0, bf.excitementTimer - dt);
    }
    const excited = bf.excitementTimer > 0;
    const flapSpeed = excited ? 28 : 11.5;
    const figSpeed = excited ? 2.4 : 0.92;
    bf.flapPhase += dt * flapSpeed;
    bf.figurePhase += dt * figSpeed;

    const targetX = clamp(
      bf.baseX + Math.sin(bf.figurePhase) * 62,
      70,
      1130,
    );
    const targetY = clamp(
      bf.baseY + Math.sin(bf.figurePhase * 2) * 28,
      80,
      540,
    );

    const steerStrength = excited ? 2.2 : 4.2;
    const desiredVx = (targetX - bf.x) * steerStrength;
    const desiredVy = (targetY - bf.y) * steerStrength;

    const blend = Math.min(1, dt * (excited ? 2.8 : 4.5));
    bf.vx += (desiredVx - bf.vx) * blend;
    bf.vy += (desiredVy - bf.vy) * blend;
    bf.x = clamp(bf.x + bf.vx * dt, 64, 1136);
    bf.y = clamp(bf.y + bf.vy * dt, 80, 540);
  }
}

export function clearDev87PartyEffects(
  confettiPool: Dev87ConfettiParticle[],
  notesPool?: Dev87MusicNoteParticle[],
  fireworkPool?: Dev87FireworkSpark[],
  butterflyPool?: Dev87Butterfly[],
): void {
  coldSparkAccum = 0;
  for (let i = 0; i < confettiPool.length; i++) {
    confettiPool[i].active = false;
    confettiPool[i].life = 0;
  }
  if (notesPool) {
    for (let i = 0; i < notesPool.length; i++) {
      notesPool[i].active = false;
      notesPool[i].life = 0;
    }
  }
  if (fireworkPool) {
    for (let i = 0; i < fireworkPool.length; i++) {
      fireworkPool[i].active = false;
      fireworkPool[i].life = 0;
    }
  }
  if (butterflyPool) {
    for (let i = 0; i < butterflyPool.length; i++) {
      const bf = butterflyPool[i];
      bf.excitementTimer = 0;
      bf.vx = 0;
      bf.vy = 0;
      bf.x = bf.baseX;
      bf.y = bf.baseY;
    }
  }
}

export function createDev87CastPose(): Dev87CastPose {
  return {
    x: 600,
    y: 420,
    facingRight: true,
    scaleX: 1,
    scaleY: 1,
    tiltRad: 0,
    action: 'IDLE',
    isSpotlight: false,
    spotlightColor: '#22D3EE',
    elenaFlameColor: ELENA_VERSE2_FLAME_COLORS[0],
  };
}

export function computeDev87DjBoothState(
  beatIndex: number,
  beatPhase: number,
  songTime: number,
  sectionId: Protocol1987SectionId,
): Dev87DjBoothState {
  const pulse = Math.abs(Math.sin((beatIndex + beatPhase) * Math.PI));
  const isSnareHit = ((beatIndex % 2) + 2) % 2 === 1;
  const snareDirection =
    ((Math.floor(beatIndex / 2) % 2) + 2) % 2 === 0 ? -1 : 1;
  const snareDecay = Math.max(0, 1 - beatPhase * 2.2);
  const shibaScratchLeanX = isSnareHit ? snareDirection * 6.5 * snareDecay : 0;
  const turntableAngle =
    songTime * 4.0 + (isSnareHit ? snareDirection * 0.45 * snareDecay : 0);
  const speakerPulse = 1 + Math.max(0, 1 - beatPhase * 3.5) * 0.14;
  const onAirFlash = beatPhase < 0.55;

  const isHighEnergy =
    sectionId === 'MIDNIGHT_CHORUS' ||
    sectionId === 'SYNTH_SOLO' ||
    sectionId === 'GRAND_FINALE';
  const haleArmRaise = isHighEnergy
    ? 0.65 + 0.35 * pulse
    : 0.2 + 0.16 * Math.abs(Math.sin(songTime * 2.4));

  const faderLevels: [number, number, number, number] = [
    clamp(0.35 + 0.6 * Math.abs(Math.sin(songTime * 4.2 + 0.2)), 0.15, 1),
    clamp(0.35 + 0.6 * Math.abs(Math.sin(songTime * 5.1 + 1.1)), 0.15, 1),
    clamp(0.35 + 0.6 * Math.abs(Math.sin(songTime * 3.7 + 2.3)), 0.15, 1),
    clamp(0.35 + 0.6 * Math.abs(Math.sin(songTime * 4.8 + 3.4)), 0.15, 1),
  ];

  // Unobstructed positions on the open raised VIP balcony at y = 148
  const baseHaleX = 548;
  const baseShibaX = 652;
  const balconyY = 148;

  if (sectionId === 'BASSLINE_BREAKDOWN') {
    const isEvenBeat = ((beatIndex % 2) + 2) % 2 === 0;
    const haleBounceY = isEvenBeat ? 5.6 * pulse : 1.4 * pulse;
    const shibaBounceY = !isEvenBeat ? 5.6 * pulse : 1.4 * pulse;
    return {
      activeSide: isEvenBeat ? 'LEFT' : 'RIGHT',
      haleSpotlight: isEvenBeat,
      shibaSpotlight: !isEvenBeat,
      haleX: baseHaleX,
      haleY: balconyY - haleBounceY,
      shibaX: baseShibaX + shibaScratchLeanX,
      shibaY: balconyY - shibaBounceY,
      haleBounce: haleBounceY,
      shibaBounce: shibaBounceY,
      haleBounceY,
      shibaBounceY,
      shibaScratchLeanX,
      isSnareHit,
      turntableAngle,
      faderLevels,
      haleArmRaise: isEvenBeat ? 0.85 : 0.28,
      onAirFlash,
      speakerPulse,
      leftBeamColor: '#F59E0B',
      rightBeamColor: '#22D3EE',
    };
  }

  const haleBounceY =
    4.2 * Math.abs(Math.sin((beatIndex + beatPhase) * Math.PI));
  const shibaBounceY =
    3.8 * Math.abs(Math.sin((beatIndex + beatPhase + 0.25) * Math.PI));

  return {
    activeSide: 'BOTH',
    haleSpotlight: isHighEnergy || sectionId === 'INTRO_GROOVE',
    shibaSpotlight: isHighEnergy || sectionId === 'INTRO_GROOVE',
    haleX: baseHaleX,
    haleY: balconyY - haleBounceY,
    shibaX: baseShibaX + shibaScratchLeanX,
    shibaY: balconyY - shibaBounceY,
    haleBounce: haleBounceY,
    shibaBounce: shibaBounceY,
    haleBounceY,
    shibaBounceY,
    shibaScratchLeanX,
    isSnareHit,
    turntableAngle,
    faderLevels,
    haleArmRaise,
    onAirFlash,
    speakerPulse,
    leftBeamColor: '#22D3EE',
    rightBeamColor: '#EC4899',
  };
}

export function computeDev87MrLukePose(
  beatIndex: number,
  beatPhase: number,
  songTime: number,
  sectionId: Protocol1987SectionId,
): Dev87MrLukePose {
  const loopBeat = ((beatIndex % 128) + 128) % 128;
  const pulse = Math.abs(Math.sin((beatIndex + beatPhase) * Math.PI));
  const hipSwap = ((beatIndex % 2) + 2) % 2 === 1 ? -1 : 1;
  const isVipShoutout =
    sectionId === 'GRAND_FINALE' && loopBeat >= 112 && loopBeat <= 119;

  if (isVipShoutout) {
    const spinAngle = ((loopBeat - 112 + beatPhase) / 8) * Math.PI * 2;
    return {
      x: DEV_87_MRLUKE_VIP.centerX + Math.sin(songTime * 2.4) * 18,
      y: DEV_87_MRLUKE_VIP.centerY - pulse * 9,
      facingRight: Math.cos(spinAngle) >= 0,
      scaleX: hipSwap * (1 + pulse * 0.06),
      scaleY: 1 - pulse * 0.09,
      tiltRad: Math.sin(songTime * 5.6) * 0.14,
      spinAngle,
      isCenterSpotlight: true,
      spotlightColor: '#C084FC',
    };
  }

  return {
    x: DEV_87_MRLUKE_VIP.baseX + Math.sin(songTime * 1.6) * 8,
    y: DEV_87_MRLUKE_VIP.baseY - pulse * 5.5,
    facingRight: false,
    scaleX: hipSwap * (1 + pulse * 0.03),
    scaleY: 1 - pulse * 0.06,
    tiltRad: Math.sin((beatIndex + beatPhase) * Math.PI * 0.5) * 0.08,
    spinAngle: 0,
    isCenterSpotlight:
      sectionId === 'MIDNIGHT_CHORUS' || sectionId === 'GRAND_FINALE',
    spotlightColor: '#22D3EE',
  };
}

export function computeDev87CastPose(
  dancer: Dev87DancerSpec,
  idx: number,
  totalCount: number,
  beatIndex: number,
  beatPhase: number,
  songTime: number,
  sectionId: Protocol1987SectionId,
  outPose?: Dev87CastPose,
): Dev87CastPose {
  const pose = outPose ?? createDev87CastPose();
  const safeCount = Math.max(1, totalCount);
  const dBeat = beatIndex + beatPhase + dancer.phaseOffset;
  const pulse = Math.abs(Math.sin(dBeat * Math.PI));
  const snareSwap = ((beatIndex % 2) + 2) % 2 === 1 ? -1 : 1;
  const elenaCycleIdx = ((beatIndex % 5) + 5) % 5;
  const elenaFlameColor =
    sectionId === 'NEON_VERSE' || sectionId === 'SYNTH_SOLO'
      ? ELENA_VERSE2_FLAME_COLORS[elenaCycleIdx]
      : ELENA_VERSE2_FLAME_COLORS[0];

  const centerX = 600;
  const centerY = 420;

  if (sectionId === 'INTRO_GROOVE') {
    const syncPulse = Math.abs(Math.sin((beatIndex + beatPhase) * Math.PI));
    pose.x = dancer.x;
    pose.y = dancer.y - syncPulse * 5;
    pose.facingRight = dancer.x < centerX;
    pose.scaleX = 1 + syncPulse * 0.035;
    pose.scaleY = 1 - syncPulse * 0.05;
    pose.tiltRad = Math.sin(dBeat * Math.PI * 0.5) * 0.055;
    pose.action = beatIndex % 2 === 0 ? 'WALK' : 'IDLE';
    pose.isSpotlight = false;
    pose.spotlightColor = dancer.accentColor;
    pose.elenaFlameColor = elenaFlameColor;
    return pose;
  }

  if (sectionId === 'NEON_VERSE') {
    if (dancer.spriteKey === 'vance') {
      const glide = Math.sin(songTime * 1.9);
      const cosGlide = Math.cos(songTime * 1.9);
      pose.x = centerX - 68 + glide * 42;
      pose.y = centerY + Math.cos(songTime * 3.8) * 8 - pulse * 4;
      pose.facingRight = cosGlide >= 0;
      pose.scaleX = snareSwap;
      pose.scaleY = 1 - pulse * 0.06;
      pose.tiltRad = Math.sin(dBeat * Math.PI) * 0.07;
      pose.action = 'WALK';
      pose.isSpotlight = true;
      pose.spotlightColor = '#22D3EE';
      pose.elenaFlameColor = elenaFlameColor;
      return pose;
    }
    if (dancer.spriteKey === 'elena') {
      pose.x = centerX + 68 + Math.sin(songTime * 2.1) * 32;
      pose.y = centerY - pulse * 6.5;
      pose.facingRight = Math.floor(beatIndex / 2) % 2 === 0;
      pose.scaleX = snareSwap * (1 + pulse * 0.045);
      pose.scaleY = 1 - pulse * 0.075;
      pose.tiltRad = Math.sin(songTime * 5.0) * 0.11;
      pose.action = 'WALK';
      pose.isSpotlight = true;
      pose.spotlightColor = elenaFlameColor;
      pose.elenaFlameColor = elenaFlameColor;
      return pose;
    }

    const periPushX = dancer.x < centerX ? -40 : 40;
    const periPushY = dancer.y < centerY ? -14 : dancer.y > centerY ? 14 : 0;
    pose.x = clamp(dancer.x + periPushX, 275, 925);
    pose.y = clamp(dancer.y + periPushY, 260, 580) - pulse * 4.5;
    pose.facingRight = pose.x < centerX;
    pose.scaleX = 1 + pulse * 0.04;
    pose.scaleY = 1 - pulse * 0.05;
    pose.tiltRad = Math.sin(dBeat * Math.PI * 0.5) * 0.055;
    pose.action = beatIndex % 2 === 0 ? 'WALK' : 'IDLE';
    pose.isSpotlight = false;
    pose.spotlightColor = dancer.accentColor;
    pose.elenaFlameColor = elenaFlameColor;
    return pose;
  }

  if (sectionId === 'MIDNIGHT_CHORUS') {
    const syncPulse = Math.abs(Math.sin((beatIndex + beatPhase) * Math.PI));
    pose.x = dancer.x;
    pose.y = dancer.y - syncPulse * 7.5;
    pose.facingRight = Math.cos(dancer.angle) >= 0;
    pose.scaleX = snareSwap * (1 + syncPulse * 0.06);
    pose.scaleY = 1 - syncPulse * 0.11;
    pose.tiltRad = Math.sin((beatIndex + beatPhase) * Math.PI * 0.5) * 0.095;
    pose.action = beatIndex % 2 === 0 ? 'RUN' : 'WALK';
    pose.isSpotlight = true;
    pose.spotlightColor = beatIndex % 2 === 0 ? '#22D3EE' : '#EC4899';
    pose.elenaFlameColor = elenaFlameColor;
    return pose;
  }

  if (sectionId === 'BASSLINE_BREAKDOWN') {
    const cypherBeat = (((beatIndex % 128) - 64) + 128) % 128;
    const cypherSlot = Math.floor(cypherBeat / 5) % 3;
    const activeBreakSprite =
      cypherSlot === 0 ? 'husk' : cypherSlot === 1 ? 'spitter' : 'warden';

    if (dancer.spriteKey === activeBreakSprite) {
      pose.x = centerX + Math.sin(songTime * 3.4) * 20;
      pose.y = centerY - pulse * 10;
      pose.facingRight = beatPhase < 0.5;
      pose.scaleX = (beatPhase < 0.5 ? 1 : -1) * (1 + pulse * 0.07);
      pose.scaleY = 1 - pulse * 0.14;
      pose.tiltRad = Math.sin(songTime * 7.8) * 0.24;
      pose.action = beatIndex % 2 === 0 ? 'RUN' : 'WALK';
      pose.isSpotlight = true;
      pose.spotlightColor = dancer.accentColor;
      pose.elenaFlameColor = elenaFlameColor;
      return pose;
    }

    const ringAng = (idx / safeCount) * Math.PI * 2 + 0.35;
    const ringX = centerX + Math.cos(ringAng) * 235;
    const ringY = centerY + Math.sin(ringAng) * 135;
    const isHeroCheer =
      dancer.spriteKey === 'vance' || dancer.spriteKey === 'elena';
    pose.x = ringX;
    pose.y = ringY - pulse * (isHeroCheer ? 7.5 : 5);
    pose.facingRight = ringX < centerX;
    pose.scaleX = 1 + pulse * 0.05;
    pose.scaleY = 1 - pulse * 0.07;
    pose.tiltRad = Math.sin(dBeat * Math.PI) * 0.08;
    pose.action = isHeroCheer
      ? beatIndex % 2 === 0
        ? 'RUN'
        : 'WALK'
      : beatIndex % 2 === 0
        ? 'WALK'
        : 'IDLE';
    pose.isSpotlight = false;
    pose.spotlightColor = dancer.accentColor;
    pose.elenaFlameColor = elenaFlameColor;
    return pose;
  }

  if (sectionId === 'SYNTH_SOLO') {
    if (dancer.spriteKey === 'elena') {
      pose.x = centerX + Math.sin(songTime * 2.4) * 38;
      pose.y = centerY - pulse * 8.5;
      pose.facingRight = Math.floor(beatIndex / 2) % 2 === 0;
      pose.scaleX = snareSwap * (1 + pulse * 0.055);
      pose.scaleY = 1 - pulse * 0.095;
      pose.tiltRad = Math.sin(songTime * 5.8) * 0.14;
      pose.action = 'RUN';
      pose.isSpotlight = true;
      pose.spotlightColor = elenaFlameColor;
      pose.elenaFlameColor = elenaFlameColor;
      return pose;
    }

    const isLeftBeat = ((beatIndex % 2) + 2) % 2 === 0;
    const squadMatchesBeat =
      (isLeftBeat && dancer.squad === 'WEST') ||
      (!isLeftBeat && dancer.squad === 'EAST');
    pose.x = dancer.x;
    pose.y = dancer.y - pulse * (squadMatchesBeat ? 7 : 3.5);
    pose.facingRight = dancer.x < centerX;
    pose.scaleX = squadMatchesBeat ? 1.06 : 1.0;
    pose.scaleY = 1 - pulse * (squadMatchesBeat ? 0.09 : 0.04);
    pose.tiltRad = isLeftBeat ? -0.095 : 0.095;
    pose.action = squadMatchesBeat ? 'WALK' : 'IDLE';
    pose.isSpotlight = squadMatchesBeat;
    pose.spotlightColor = isLeftBeat ? '#F59E0B' : '#22D3EE';
    pose.elenaFlameColor = elenaFlameColor;
    return pose;
  }

  // GRAND_FINALE — All-Star Conga Parade (strictly unarmed)
  const angle = songTime * 0.88 + idx * ((Math.PI * 2) / safeCount);
  pose.x = centerX + Math.cos(angle) * 230;
  pose.y = centerY + Math.sin(angle) * 125 - pulse * 7.5;
  pose.facingRight = -Math.sin(angle) >= 0;
  pose.scaleX = snareSwap * (1 + pulse * 0.06);
  pose.scaleY = 1 - pulse * 0.11;
  pose.tiltRad = Math.sin(dBeat * Math.PI) * 0.11;
  pose.action = beatIndex % 2 === 0 ? 'RUN' : 'WALK';
  pose.isSpotlight = true;
  pose.spotlightColor =
    DEV87_CONFETTI_COLORS[
      (idx + Math.abs(beatIndex)) % DEV87_CONFETTI_COLORS.length
    ];
  pose.elenaFlameColor = elenaFlameColor;
  return pose;
}
