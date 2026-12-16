import {getConfig} from '../constants';
import {
  CharacterCastId,
  MISSING_CAST_ASSETS,
} from '../src/assets/characterSprites';
import {acousticDirector} from './acousticDirector';
import {BossEncounterRuntime} from './bossSystem';
import {
  AttackTokenManager,
  FLANK_RADII_CANDIDATES,
  FLANK_SLOT_COUNT,
} from './enemyAiDirector';
import {Segment2D, castSingleRay} from './raycast';
import {
  DOOR_TRIGGER_EXPAND,
  INTERACT_RADIUS_PAD,
  getPaddedPropBox,
  isFloorLevelObstacle,
} from './spatialCollision';
import {
  BioHuskEntity,
  BreakableCrate,
  FloorId,
  InspectionHotspot,
  RectObstacle,
  RoomDefinition,
} from './types';

export const DEV_SANDBOX_ROOM_IDS = [
  'dev_sandbox',
  'dev_range',
  'dev_arena',
  'dev_stage',
  'dev_87',
] as const;

export type DevSandboxRoomId = (typeof DEV_SANDBOX_ROOM_IDS)[number];

export function resolveDevSandboxRoomId(
  roomId?: string | null,
): DevSandboxRoomId | null {
  if (typeof roomId !== 'string') return null;
  const norm = roomId.trim().toLowerCase();
  switch (norm) {
    case 'dev-00':
    case 'dev-01':
    case 'dev_sandbox':
      return 'dev_sandbox';
    case 'dev-02':
    case 'dev_range':
      return 'dev_range';
    case 'dev-03':
    case 'dev_arena':
      return 'dev_arena';
    case 'dev-04':
    case 'dev_stage':
      return 'dev_stage';
    case 'dev-87':
    case 'dev_87':
      return 'dev_87';
    default:
      return null;
  }
}

export function isDevSandboxRoom(roomId?: string | null): boolean {
  return resolveDevSandboxRoomId(roomId) !== null;
}

export interface DevRetroRelaySpec {
  stage: 1 | 2 | 3;
  roomId: 'dev_range' | 'dev_arena' | 'dev_stage';
  hotspotId: string;
  interactiveKind: 'dev_relay_19' | 'dev_relay_87' | 'dev_relay_1987';
  x: number;
  y: number;
  freqLabel: string;
  shortTag: string;
  color: string;
}

export const DEV_RETRO_RELAYS: readonly DevRetroRelaySpec[] = [
  {
    stage: 1,
    roomId: 'dev_range',
    hotspotId: 'hs_dev_relay_01',
    interactiveKind: 'dev_relay_19',
    x: 92,
    y: 665,
    freqLabel: 'FREQ: 19',
    shortTag: '19',
    color: '#F59E0B',
  },
  {
    stage: 2,
    roomId: 'dev_arena',
    hotspotId: 'hs_dev_relay_02',
    interactiveKind: 'dev_relay_87',
    x: 1155,
    y: 745,
    freqLabel: 'FREQ: 87',
    shortTag: '87',
    color: '#22D3EE',
  },
  {
    stage: 3,
    roomId: 'dev_stage',
    hotspotId: 'hs_dev_relay_03',
    interactiveKind: 'dev_relay_1987',
    x: 1075,
    y: 135,
    freqLabel: 'CARRIER: 19.87',
    shortTag: '19.87 MHz',
    color: '#F59E0B',
  },
] as const;

export const DEV_87_VIP_BALCONY_BOUNDS = {
  x: 416,
  y: 66,
  w: 368,
  h: 98,
} as const;

export const DEV_87_LEFT_DECK_BOUNDS = {
  x: 432,
  y: 120,
  w: 68,
  h: 42,
} as const;

export const DEV_87_RIGHT_DECK_BOUNDS = {
  x: 700,
  y: 120,
  w: 68,
  h: 42,
} as const;

export const DEV_87_LEFT_BAR_BOUNDS = {
  x: 36,
  y: 240,
  w: 82,
  h: 300,
} as const;

export const DEV_87_RIGHT_LOUNGE_BOUNDS = {
  x: 1082,
  y: 240,
  w: 82,
  h: 300,
} as const;

export const DEV_87_DJ_BOOTH_BOUNDS = DEV_87_VIP_BALCONY_BOUNDS;

export const DEV_87_DANCE_FLOOR_BOUNDS = {
  x: 240,
  y: 230,
  w: 720,
  h: 380,
} as const;

export const DEV_87_SPOTLIGHT_POS = {
  x: 600,
  y: 420,
} as const;

export interface Dev87DancerSpec {
  id: string;
  name: string;
  roleLabel: string;
  squad: 'WEST' | 'EAST';
  spriteKey:
    | 'vance'
    | 'elena'
    | 'husk'
    | 'crawler'
    | 'spitter'
    | 'riot'
    | 'warden'
    | 'boss3';
  x: number;
  y: number;
  angle: number;
  phaseOffset: number;
  accentColor: string;
}

export const DEV_87_DANCERS: readonly Dev87DancerSpec[] = [
  // West Squad (Operatives & Bio-Husk / Crawler facing East)
  {
    id: 'dancer_marcus_vance',
    name: 'Marcus Vance',
    roleLabel: 'RECON-01',
    squad: 'WEST',
    spriteKey: 'vance',
    x: 340,
    y: 315,
    angle: 0,
    phaseOffset: 0.0,
    accentColor: '#22D3EE',
  },
  {
    id: 'dancer_elena_rostova',
    name: 'Dr. Elena Rostova',
    roleLabel: 'BIO-SCI-04',
    squad: 'WEST',
    spriteKey: 'elena',
    x: 340,
    y: 420,
    angle: 0,
    phaseOffset: 0.25,
    accentColor: '#67E8F9',
  },
  {
    id: 'dancer_bio_husk_stalker',
    name: 'Bio-Husk Stalker',
    roleLabel: 'SHAMBLER',
    squad: 'WEST',
    spriteKey: 'husk',
    x: 340,
    y: 525,
    angle: 0,
    phaseOffset: 0.5,
    accentColor: '#F59E0B',
  },
  {
    id: 'dancer_blind_crawler',
    name: 'Blind Crawler',
    roleLabel: 'HUNTER',
    squad: 'WEST',
    spriteKey: 'crawler',
    x: 430,
    y: 368,
    angle: 0,
    phaseOffset: 0.75,
    accentColor: '#FBBF24',
  },
  // East Squad (Bio-Mutant Heavyweights facing West)
  {
    id: 'dancer_acid_spitter',
    name: 'Acid Spitter',
    roleLabel: 'CAUSTIC',
    squad: 'EAST',
    spriteKey: 'spitter',
    x: 770,
    y: 368,
    angle: Math.PI,
    phaseOffset: 0.15,
    accentColor: '#84CC16',
  },
  {
    id: 'dancer_armored_riot_husk',
    name: 'Armored Riot Husk',
    roleLabel: 'SHIELD',
    squad: 'EAST',
    spriteKey: 'riot',
    x: 860,
    y: 315,
    angle: Math.PI,
    phaseOffset: 0.4,
    accentColor: '#38BDF8',
  },
  {
    id: 'dancer_bio_warden',
    name: 'Bio-Warden',
    roleLabel: 'STALKER',
    squad: 'EAST',
    spriteKey: 'warden',
    x: 860,
    y: 420,
    angle: Math.PI,
    phaseOffset: 0.65,
    accentColor: '#EF4444',
  },
  {
    id: 'dancer_apex_bio_warden',
    name: 'Apex Bio-Warden',
    roleLabel: 'OMEGA BOSS',
    squad: 'EAST',
    spriteKey: 'boss3',
    x: 860,
    y: 525,
    angle: Math.PI,
    phaseOffset: 0.9,
    accentColor: '#EC4899',
  },
] as const;

export type DevSandboxWingId =
  | 'BAY_01'
  | 'BAY_02'
  | 'BAY_03'
  | 'BAY_04'
  | 'BAY_87';

export interface DevSandboxWingSpec {
  id: DevSandboxWingId;
  shortCode: 'BAY 01' | 'BAY 02' | 'BAY 03' | 'BAY 04' | 'BAY 87';
  title: string;
  bannerText: string;
  subtitle: string;
  x: number;
  y: number;
  w: number;
  h: number;
  accent: string;
  beaconX: number;
  beaconY: number;
}

export interface DevSandboxDoorwaySpec {
  id: string;
  label: string;
  orientation: 'horizontal' | 'vertical';
  x: number;
  y: number;
  w: number;
  h: number;
}

export const DEV_CENTRAL_SPAWN_POS = {
  x: 600,
  y: 420,
  angle: -Math.PI / 2,
} as const;

export const DEV_SAFE_ALCOVE_BOUNDS = {
  x: 24,
  y: 24,
  w: 340,
  h: 224,
} as const;

export const DEV_DARKNESS_ALCOVE_BOUNDS = {
  x: 24,
  y: 506,
  w: 360,
  h: 250,
} as const;

export const DEV_EXIT_PAD = {
  x: 1020,
  y: 108,
  w: 152,
  h: 56,
} as const;

export const DEV_OPTICS_TIER_PLINTHS = [
  {
    id: 'hs_dev_tier_1',
    interactiveKind: 'dev_tier_1' as const,
    tierCode: 'T01',
    label: 'T01 • STANDARD',
    x: 420,
    y: 248,
    color: '#F8FAFC',
  },
  {
    id: 'hs_dev_tier_2',
    interactiveKind: 'dev_tier_2' as const,
    tierCode: 'T02',
    label: 'T02 • RETRO 1998',
    x: 510,
    y: 248,
    color: '#F59E0B',
  },
  {
    id: 'hs_dev_tier_3',
    interactiveKind: 'dev_tier_3' as const,
    tierCode: 'T03',
    label: 'T03 • CRYO HAZMAT',
    x: 600,
    y: 248,
    color: '#22D3EE',
  },
  {
    id: 'hs_dev_tier_4',
    interactiveKind: 'dev_tier_4' as const,
    tierCode: 'T04',
    label: 'T04 • SPEC-OPS UV',
    x: 690,
    y: 248,
    color: '#A78BFA',
  },
  {
    id: 'hs_dev_tier_5',
    interactiveKind: 'dev_tier_5' as const,
    tierCode: 'T05',
    label: 'T05 • NOIR 1920S',
    x: 780,
    y: 248,
    color: '#FDE047',
  },
] as const;

export const DEV_RANGE_LANES = [
  {
    id: 'lane_short',
    label: 'SHORT LANE',
    sub: '160px • CQB / SHOTGUN',
    x: 680,
    y: 285,
    color: '#22D3EE',
  },
  {
    id: 'lane_mid',
    label: 'MID LANE',
    sub: '400px • 9MM / .38 FOCUS',
    x: 440,
    y: 390,
    color: '#F59E0B',
  },
  {
    id: 'lane_long',
    label: 'LONG LANE',
    sub: '660px • MAGNUM / CRYO',
    x: 185,
    y: 495,
    color: '#EF4444',
  },
] as const;

export const DEV_RANGE_WEAPON_PEDESTALS = [
  {
    id: 'hs_dev_wep_knife',
    interactiveKind: 'dev_wep_knife' as const,
    x: 120,
    y: 146,
    label: 'KNIFE',
    color: '#94A3B8',
  },
  {
    id: 'hs_dev_wep_baton',
    interactiveKind: 'dev_wep_baton' as const,
    x: 220,
    y: 146,
    label: 'STUN BATON',
    color: '#22D3EE',
  },
  {
    id: 'hs_dev_wep_pistol',
    interactiveKind: 'dev_wep_pistol' as const,
    x: 320,
    y: 146,
    label: '9MM PISTOL',
    color: '#F8FAFC',
  },
  {
    id: 'hs_dev_wep_revolver',
    interactiveKind: 'dev_wep_revolver' as const,
    x: 420,
    y: 146,
    label: '.38 REVOLVER',
    color: '#F59E0B',
  },
  {
    id: 'hs_dev_wep_shotgun',
    interactiveKind: 'dev_wep_shotgun' as const,
    x: 520,
    y: 146,
    label: 'RIOT SHOTGUN',
    color: '#EF4444',
  },
  {
    id: 'hs_dev_wep_cryo',
    interactiveKind: 'dev_wep_cryo' as const,
    x: 620,
    y: 146,
    label: 'CRYO RIFLE',
    color: '#67E8F9',
  },
] as const;

export const DEV_UTILITY_TARGETS = [
  {
    id: 'target_decoy',
    x: 300,
    y: 635,
    r: 28,
    key: '[G]',
    label: 'DECOY LURE TARGET',
    color: '#F59E0B',
  },
  {
    id: 'target_grenade',
    x: 520,
    y: 635,
    r: 28,
    key: '[X]',
    label: 'SHRAPNEL BLAST TARGET',
    color: '#EF4444',
  },
  {
    id: 'target_snare',
    x: 740,
    y: 635,
    r: 28,
    key: '[T]',
    label: 'SNARE & BUZZER ZONE',
    color: '#22D3EE',
  },
] as const;

/**
 * Angled steel bulkhead deflector plates along the West Firing Range wall in DEV-02
 * for testing two-point ballistic ricochets (`ricochet` foley + sparks + 210px acoustic bait).
 */
export const DEV_SANDBOX_RICOCHET_SEGMENTS: Segment2D[] = [
  {x1: 24, y1: 240, x2: 84, y2: 315},
  {x1: 84, y1: 315, x2: 24, y2: 390},
  {x1: 24, y1: 410, x2: 84, y2: 485},
  {x1: 84, y1: 485, x2: 24, y2: 560},
];

export const DEV_COMBAT_PIT_BOUNDS = {
  x: 370,
  y: 56,
  w: 820,
  h: 430,
  patrolA: {x: 520, y: 140},
  patrolB: {x: 1080, y: 400},
} as const;

export const DEV_EAST_SPAWN_PAD = {
  x: 860,
  y: 270,
  r: 48,
} as const;

export const DEV_ACOUSTIC_STRIPS = [
  {
    id: 'strip_1f',
    floor: '1F' as FloorId,
    floodedB1: false,
    x: 420,
    y: 520,
    w: 460,
    h: 72,
    label: '1F CLINICAL TILE',
    sub: 'CRISPER TILE FOOTSTEPS // 1.4 kHz BANDPASS',
    accent: '#22D3EE',
    fill: 'rgba(18, 42, 52, 0.72)',
  },
  {
    id: 'strip_b1',
    floor: 'B1' as FloorId,
    floodedB1: true,
    x: 420,
    y: 606,
    w: 460,
    h: 72,
    label: 'B1 FLOODED WATER',
    sub: 'WATER SPLASH FOOTSTEPS // HIGH NOISE RINGS',
    accent: '#F59E0B',
    fill: 'rgba(8, 52, 82, 0.78)',
  },
  {
    id: 'strip_b2',
    floor: 'B2' as FloorId,
    floodedB1: false,
    x: 420,
    y: 692,
    w: 460,
    h: 72,
    label: 'B2 SUB ZERO ICE',
    sub: 'FROST CRUNCH // 2.8 kHz HIGH PASS + BOOT THUD',
    accent: '#BAE6FD',
    fill: 'rgba(18, 40, 62, 0.78)',
  },
] as const;

export const DEV_ARENA_STEALTH_REF = {
  x: 1035,
  y: 645,
  stealthRadius: 110,
  sprintRadius: 190,
} as const;

export const DEV_SANDBOX_WINGS: readonly DevSandboxWingSpec[] = [
  {
    id: 'BAY_01',
    shortCode: 'BAY 01',
    title: 'DEV-01 // CENTRAL HUB',
    bannerText: 'DEV-01 // CENTRAL HUB — OPTICS TIERS, SAFE & DARKNESS LABS',
    subtitle: 'SECTOR-87 BLAST DOOR · 5 BEAM TIERS · SAFE ALCOVE · DARKNESS LAB',
    x: 24,
    y: 24,
    w: 1152,
    h: 732,
    accent: '#22D3EE',
    beaconX: 460,
    beaconY: 540,
  },
  {
    id: 'BAY_02',
    shortCode: 'BAY 02',
    title: 'DEV-02 // FIRING RANGE',
    bannerText: 'DEV-02 // FIRING RANGE — WEAPONS, DUMMY LANES & RICOCHETS',
    subtitle: '6 WEAPON PEDESTALS · AMMO CRATE · SHORT/MID/LONG · [G]/[X]/[T]',
    x: 24,
    y: 24,
    w: 1192,
    h: 712,
    accent: '#EF4444',
    beaconX: 1040,
    beaconY: 640,
  },
  {
    id: 'BAY_03',
    shortCode: 'BAY 03',
    title: 'DEV-03 // CONTAINMENT ARENA',
    bannerText: 'DEV-03 // CONTAINMENT ARENA — SPAWNER, ACOUSTICS & STEALTH',
    subtitle: '5 ARCHETYPES · 6-SQUAD · 1F/B1/B2 STRIPS · [C] STEALTH RING',
    x: 24,
    y: 24,
    w: 1192,
    h: 772,
    accent: '#F59E0B',
    beaconX: 320,
    beaconY: 645,
  },
  {
    id: 'BAY_04',
    shortCode: 'BAY 04',
    title: 'DEV-04 // ARCHIVE STAGE',
    bannerText: 'DEV-04 // ARCHIVE STAGE — CAST, VOX CONSOLES & 12 ENDINGS',
    subtitle: '5 CAST PEDESTALS · MRLUKE1618 · ENDINGS 10/11/12 · VOX TEST',
    x: 24,
    y: 24,
    w: 1132,
    h: 712,
    accent: '#22D3EE',
    beaconX: 1020,
    beaconY: 440,
  },
  {
    id: 'BAY_87',
    shortCode: 'BAY 87',
    title: 'DEV-87 // SECTOR-87 DISCO STAGE',
    bannerText: 'DEV-87 // SECTOR-87 DISCO STAGE — SECTOR-09 MIDNIGHT GROOVE',
    subtitle: 'DJ HALE & DIR. SHIBA · 118 BPM NU-DISCO · 8 CAST DANCERS',
    x: 24,
    y: 24,
    w: 1152,
    h: 712,
    accent: '#EC4899',
    beaconX: 600,
    beaconY: 205,
  },
] as const;

export const DEV_BAY_ZONES = DEV_SANDBOX_WINGS;

export const DEV_SANDBOX_DOORWAYS: readonly DevSandboxDoorwaySpec[] = [
  {
    id: 'door_dev1_to_range',
    label: '<- DEV-02 • FIRING RANGE',
    orientation: 'vertical',
    x: 0,
    y: 325,
    w: 26,
    h: 130,
  },
  {
    id: 'door_dev1_to_arena',
    label: '-> DEV-03 • CONTAINMENT ARENA',
    orientation: 'vertical',
    x: 1174,
    y: 345,
    w: 26,
    h: 130,
  },
  {
    id: 'door_dev1_to_stage',
    label: 'v DEV-04 • ARCHIVE STAGE',
    orientation: 'horizontal',
    x: 535,
    y: 754,
    w: 130,
    h: 26,
  },
] as const;

export const DEV_MRLUKE_CAMEO_POS = {
  x: 990,
  y: 265,
} as const;

export interface DevCommentaryBeaconSpec {
  wingId: DevSandboxWingId;
  hotspotId: string;
  interactiveKind:
    | 'dev_commentary_bay1'
    | 'dev_commentary_bay2'
    | 'dev_commentary_bay3'
    | 'dev_commentary_bay4';
  x: number;
  y: number;
  title: string;
  script: string;
}

export const DEV_COMMENTARY_BEACONS: readonly DevCommentaryBeaconSpec[] = [
  {
    wingId: 'BAY_01',
    hotspotId: 'hs_dev_commentary_bay1',
    interactiveKind: 'dev_commentary_bay1',
    x: 460,
    y: 540,
    title: 'DEV-01 // CENTRAL HUB, SAFE & DARKNESS LAB',
    script:
      'Dev zero one is the central hub. Test all five tactical optics and lighter flame tiers along the center gallery, verify snapshot saves inside the northwest safe alcove, and step into the unlit southwest baffle alcove to inspect flashlight raycast shadows and full 360 lighter visibility in pure darkness.',
  },
  {
    wingId: 'BAY_03',
    hotspotId: 'hs_dev_commentary_bay2',
    interactiveKind: 'dev_commentary_bay3',
    x: 320,
    y: 645,
    title: 'DEV-03 // CONTAINMENT ARENA & ACOUSTIC LAB',
    script:
      'Dev zero three houses the containment combat pit and acoustic floor strips. Summon individual mutant archetypes or a full six enemy squad from the west command gallery, test eight slot flanking rings, and compare clinical tile, flooded water, and sub zero ice footsteps against the stealth detection reference ring.',
  },
  {
    wingId: 'BAY_02',
    hotspotId: 'hs_dev_commentary_bay3',
    interactiveKind: 'dev_commentary_bay2',
    x: 1040,
    y: 640,
    title: 'DEV-02 // FIRING RANGE & BALLISTICS LAB',
    script:
      'Dev zero two is the dedicated firing range. Arm any individual weapon pedestal or the full arsenal rack, refill from the unlimited ammo crate, toggle limb target dummies across short, mid, and long lanes behind ballistic bench rails, and bounce shots off the angled steel ricochet wall.',
  },
  {
    wingId: 'BAY_04',
    hotspotId: 'hs_dev_commentary_bay4',
    interactiveKind: 'dev_commentary_bay4',
    x: 1020,
    y: 440,
    title: 'DEV-04 // ARCHIVE STAGE, CAST & ENDINGS',
    script:
      'Dev zero four is the archive stage. Inspect all five character standees, speak with MrLuke1618, audition Hale, Elena, and Vance voice over lines, trigger Cradle advisory toasts, and preview any of the twelve endings.',
  },
  {
    wingId: 'BAY_87',
    hotspotId: 'hs_dev87_dj_booth',
    interactiveKind: 'dev_commentary_bay4',
    x: 600,
    y: 205,
    title: 'DEV-87 // SECTOR-87 DISCO STAGE',
    script:
      'Welcome to Sector eighty seven. Overlord Hale and Chief Director Shiba are spinning Sector zero nine Midnight Groove at one hundred eighteen beats per minute.',
  },
] as const;

export function getDevSandboxActiveWing(
  px: number,
  py: number,
  roomId?: string | null,
): DevSandboxWingId {
  const resolved = resolveDevSandboxRoomId(roomId);
  if (resolved === 'dev_range') return 'BAY_02';
  if (resolved === 'dev_arena') return 'BAY_03';
  if (resolved === 'dev_stage') return 'BAY_04';
  if (resolved === 'dev_87') return 'BAY_87';
  if (resolved === 'dev_sandbox') return 'BAY_01';
  if (px < 400 && py > 480) return 'BAY_01';
  if (px > 820 && py > 480) return 'BAY_03';
  return 'BAY_01';
}

export function getDevSandboxWingSpec(
  wingId: DevSandboxWingId,
): DevSandboxWingSpec {
  return (
    DEV_SANDBOX_WINGS.find((w) => w.id === wingId) ?? DEV_SANDBOX_WINGS[0]
  );
}

export function getDevCommentaryForWing(
  wingId: DevSandboxWingId,
): DevCommentaryBeaconSpec {
  return (
    DEV_COMMENTARY_BEACONS.find((b) => b.wingId === wingId) ??
    DEV_COMMENTARY_BEACONS[0]
  );
}

export interface DevBay3CastPedestal {
  castId: CharacterCastId;
  hotspotId: string;
  interactiveKind:
    | 'dev_cast_marcus'
    | 'dev_cast_elena'
    | 'dev_cast_daniel'
    | 'dev_cast_shiba'
    | 'dev_cast_mrluke';
  x: number;
  y: number;
  tone: 'cyan' | 'amber';
  accentColor: string;
  plateLabel: string;
  roleTag: string;
}

export const DEV_BAY3_CAST_SHOWCASE: readonly DevBay3CastPedestal[] = [
  {
    castId: 'marcus_vance',
    hotspotId: 'hs_dev_cast_marcus',
    interactiveKind: 'dev_cast_marcus',
    x: 200,
    y: 265,
    tone: 'cyan',
    accentColor: '#22D3EE',
    plateLabel: 'MARCUS VANCE',
    roleTag: 'RECON-01',
  },
  {
    castId: 'elena_rostova',
    hotspotId: 'hs_dev_cast_elena',
    interactiveKind: 'dev_cast_elena',
    x: 350,
    y: 265,
    tone: 'cyan',
    accentColor: '#22D3EE',
    plateLabel: 'DR. ROSTOVA',
    roleTag: 'BIO-SCI-04',
  },
  {
    castId: 'daniel_vance',
    hotspotId: 'hs_dev_cast_daniel',
    interactiveKind: 'dev_cast_daniel',
    x: 500,
    y: 265,
    tone: 'amber',
    accentColor: '#F59E0B',
    plateLabel: 'CPL. D. VANCE',
    roleTag: 'SEC-04',
  },
  {
    castId: 'shiba_command',
    hotspotId: 'hs_dev_cast_shiba',
    interactiveKind: 'dev_cast_shiba',
    x: 650,
    y: 265,
    tone: 'amber',
    accentColor: '#F59E0B',
    plateLabel: 'DIR. SHIBA',
    roleTag: 'WOOF-OS',
  },
  {
    castId: 'mrluke_architect',
    hotspotId: 'hs_dev_cast_mrluke',
    interactiveKind: 'dev_cast_mrluke',
    x: 800,
    y: 265,
    tone: 'cyan',
    accentColor: '#22D3EE',
    plateLabel: 'MRLUKE1618',
    roleTag: 'ARCHITECT',
  },
];

export interface DevStatusPadSpec {
  id: string;
  kind: 'caution' | 'danger' | 'poison' | 'frozen' | 'heal';
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub: string;
  color: string;
}

export const DEV_STATUS_PADS: DevStatusPadSpec[] = [
  {
    id: 'pad_caution',
    kind: 'caution',
    x: 825,
    y: 560,
    w: 68,
    h: 64,
    label: 'CAUTION',
    sub: '50% HP',
    color: '#F59E0B',
  },
  {
    id: 'pad_danger',
    kind: 'danger',
    x: 910,
    y: 560,
    w: 68,
    h: 64,
    label: 'DANGER',
    sub: '15% HP',
    color: '#EF4444',
  },
  {
    id: 'pad_poison',
    kind: 'poison',
    x: 995,
    y: 560,
    w: 68,
    h: 64,
    label: 'POISON',
    sub: 'ACID/BIO',
    color: '#84CC16',
  },
  {
    id: 'pad_frozen',
    kind: 'frozen',
    x: 1080,
    y: 560,
    w: 68,
    h: 64,
    label: 'FROZEN',
    sub: 'CRYO HUD',
    color: '#22D3EE',
  },
  {
    id: 'pad_heal_lab',
    kind: 'heal',
    x: 952,
    y: 654,
    w: 174,
    h: 48,
    label: 'SAFE HEAL PAD',
    sub: '100% HP & CLEANSE',
    color: '#22D3EE',
  },
  {
    id: 'pad_heal_alcove',
    kind: 'heal',
    x: 186,
    y: 194,
    w: 120,
    h: 36,
    label: 'ALCOVE HEAL',
    sub: 'RESET STATUS',
    color: '#22D3EE',
  },
];

export function isInDevSafeRoomAlcove(x: number, y: number): boolean;
export function isInDevSafeRoomAlcove(
  roomId: string | null | undefined,
  x: number,
  y: number,
): boolean;
export function isInDevSafeRoomAlcove(
  roomIdOrX: string | number | null | undefined,
  xOrY: number,
  maybeY?: number,
): boolean {
  const b = DEV_SAFE_ALCOVE_BOUNDS;
  if (typeof roomIdOrX === 'number') {
    return (
      roomIdOrX >= b.x &&
      roomIdOrX <= b.x + b.w &&
      xOrY >= b.y &&
      xOrY <= b.y + b.h
    );
  }
  if (
    resolveDevSandboxRoomId(roomIdOrX) !== 'dev_sandbox' ||
    maybeY === undefined
  ) {
    return false;
  }
  return xOrY >= b.x && xOrY <= b.x + b.w && maybeY >= b.y && maybeY <= b.y + b.h;
}

export function getDevSandboxFloorSurface(
  x: number,
  y: number,
  roomId?: string | null,
): {floor: FloorId; floodedB1: boolean; label: string | null} {
  if (!roomId || resolveDevSandboxRoomId(roomId) === 'dev_arena') {
    for (let i = 0; i < DEV_ACOUSTIC_STRIPS.length; i++) {
      const st = DEV_ACOUSTIC_STRIPS[i];
      if (x >= st.x && x <= st.x + st.w && y >= st.y && y <= st.y + st.h) {
        return {floor: st.floor, floodedB1: st.floodedB1, label: st.label};
      }
    }
  }
  return {floor: '1F', floodedB1: false, label: null};
}

// =============================================================================
// ROOM 1: DEV-01 // CENTRAL HUB (1200 x 780)
// =============================================================================
export const DEV_SANDBOX_ROOM: RoomDefinition = {
  id: 'dev_sandbox',
  floor: 'S00',
  code: 'DEV-01',
  name: 'CENTRAL HUB',
  isSafeRoom: false,
  width: 1200,
  height: 780,
  ambientDarkness: 0.34,
  floorTint: '#0A1019',
  obstacles: [
    // North Wall Sealed Blast Door (`SECTOR-87: VIP DISCO STAGE`)
    {
      id: 'dev_sector87_blast_door',
      x: 520,
      y: 20,
      w: 160,
      h: 36,
      kind: 'bulkhead_divider',
      blocksLight: true,
      solid: true,
      label: 'SECTOR-87: VIP DISCO STAGE',
    },

    // NW Safe Alcove (`DEV_SAFE_ALCOVE_BOUNDS`)
    {
      id: 'dev_safe_wall_s',
      x: 18,
      y: 242,
      w: 195,
      h: 22,
      kind: 'wall',
      blocksLight: true,
      solid: true,
      label: 'SAFE ALCOVE WALL',
    },
    {
      id: 'dev_safe_wall_e',
      x: 356,
      y: 18,
      w: 22,
      h: 120,
      kind: 'wall',
      blocksLight: true,
      solid: true,
    },
    {
      id: 'dev_safe_chest',
      x: 48,
      y: 54,
      w: getConfig('assetStorageChestWidth'),
      h: getConfig('assetStorageChestHeight'),
      kind: 'chest',
      blocksLight: false,
      solid: true,
      label: 'LINKED VAULT',
    },
    {
      id: 'dev_safe_workbench',
      x: 155,
      y: 54,
      w: 100,
      h: 44,
      kind: 'workbench',
      blocksLight: false,
      solid: true,
      label: 'OPTICAL BENCH',
    },
    {
      id: 'dev_safe_crt',
      x: 274,
      y: 52,
      w: getConfig('assetCrtTerminalWidth') * 0.82,
      h: getConfig('assetCrtTerminalHeight') * 0.82,
      kind: 'terminal',
      blocksLight: false,
      solid: true,
      label: 'CRT SAVE TERMINAL',
    },

    // SW Darkness Test Alcove (`DEV_DARKNESS_ALCOVE_BOUNDS` with light-blocking baffles)
    {
      id: 'dev_dark_wall_n',
      x: 18,
      y: 492,
      w: 220,
      h: 22,
      kind: 'structural_wall',
      blocksLight: true,
      solid: true,
      label: 'DARKNESS LAB BAFFLE N',
    },
    {
      id: 'dev_dark_wall_e',
      x: 372,
      y: 492,
      w: 22,
      h: 140,
      kind: 'structural_wall',
      blocksLight: true,
      solid: true,
      label: 'DARKNESS LAB BAFFLE E',
    },
    {
      id: 'dev_dark_baffle_inner',
      x: 170,
      y: 585,
      w: 24,
      h: 105,
      kind: 'structural_wall',
      blocksLight: true,
      solid: true,
      label: 'DARKNESS INNER BAFFLE',
    },

    // NE Operative Swap Console & East Utility Test Fixtures
    {
      id: 'dev_operative_swap_console',
      x: 760,
      y: 66,
      w: 104,
      h: 46,
      kind: 'terminal',
      blocksLight: false,
      solid: true,
      label: 'OPERATIVE SWAP CONSOLE',
    },
    {
      id: 'dev_lab_keycard_door',
      x: 1030,
      y: 215,
      w: 76,
      h: 46,
      kind: 'bulkhead_divider',
      blocksLight: false,
      solid: true,
      label: 'KEYCARD TEST DOOR',
    },
    {
      id: 'dev_lab_evidence_desk',
      x: 1030,
      y: 445,
      w: 76,
      h: 46,
      kind: 'desk',
      blocksLight: false,
      solid: true,
      label: 'EVIDENCE & TAPE STATION',
    },
    {
      id: 'dev_console_bay1',
      x: 410,
      y: 645,
      w: 104,
      h: 42,
      kind: 'terminal',
      blocksLight: false,
      solid: true,
      label: 'QA CHEAT CONSOLE',
    },
    {
      id: 'dev_console_bay4',
      x: 675,
      y: 645,
      w: 104,
      h: 42,
      kind: 'terminal',
      blocksLight: false,
      solid: true,
      label: 'AUDIO DIRECTOR CONSOLE',
    },
  ],
  doors: [
    {
      id: 'door_dev1_sector87',
      x: 535,
      y: 0,
      w: 130,
      h: 26,
      orientation: 'horizontal',
      targetRoom: 'dev_87',
      spawnX: 600,
      spawnY: 660,
      spawnAngle: -Math.PI / 2,
      targetSpawn: {x: 600, y: 660},
      label: 'SECTOR-87: VIP DISCO STAGE',
      lockKind: 'aegis_override',
      locked: true,
      lockId: 'sector87_vip_archive',
      lockLabel: 'SECTOR-87: VIP DISCO STAGE',
    },
    {
      id: 'door_dev1_to_range',
      x: 0,
      y: 325,
      w: 26,
      h: 130,
      orientation: 'vertical',
      targetRoom: 'dev_range',
      spawnX: 1100,
      spawnY: 380,
      spawnAngle: Math.PI,
      targetSpawn: {x: 1100, y: 380},
      autoTraverse: true,
      label: 'DEV-02 • FIRING RANGE',
    },
    {
      id: 'door_dev1_to_arena',
      x: 1174,
      y: 345,
      w: 26,
      h: 130,
      orientation: 'vertical',
      targetRoom: 'dev_arena',
      spawnX: 110,
      spawnY: 410,
      spawnAngle: 0,
      targetSpawn: {x: 110, y: 410},
      autoTraverse: true,
      label: 'DEV-03 • CONTAINMENT ARENA',
    },
    {
      id: 'door_dev1_to_stage',
      x: 535,
      y: 754,
      w: 130,
      h: 26,
      orientation: 'horizontal',
      targetRoom: 'dev_stage',
      spawnX: 590,
      spawnY: 110,
      spawnAngle: Math.PI / 2,
      targetSpawn: {x: 590, y: 110},
      autoTraverse: true,
      label: 'DEV-04 • ARCHIVE STAGE',
    },
  ],
  hotspots: [
    // North Wall Sealed Blast Door (`SECTOR-87: VIP DISCO STAGE`)
    {
      id: 'hs_dev_sector87_door',
      x: 600,
      y: 56,
      radius: 86,
      interactiveKind: 'dev_sector87_door',
      title: 'SECTOR-87: VIP DISCO STAGE',
      speaker: 'SYSTEM',
      logText:
        'BLAST DOOR SEALED [SECTOR-87: VIP DISCO STAGE] — Tune all 3 Retro Audio Relays (19, 87, 19.87 MHz) across DEV-02, DEV-03, and DEV-04 to unlock!',
    },
    // Operative Swap Console & Exit Sandbox Pad
    {
      id: 'hs_dev_operative_swap',
      x: 812,
      y: 132,
      radius: 76,
      interactiveKind: 'dev_operative_swap',
      title: 'OPERATIVE SWAP CONSOLE [MARCUS <-> ELENA]',
      speaker: 'SYSTEM',
      logText:
        'Instantly swaps active Operative rig, canonical melee weapon, and starting tactical gear.',
    },
    {
      id: 'hs_dev_exit_pad',
      x: DEV_EXIT_PAD.x,
      y: DEV_EXIT_PAD.y,
      radius: 82,
      interactiveKind: 'dev_exit_pad',
      title: 'EXIT SANDBOX [RESTORE PREVIOUS STATE / MENU]',
      speaker: 'SYSTEM',
      logText:
        'Exits DEV 01 QA Sandbox cleanly back to your previous campaign snapshot or Title Screen.',
    },
    // All 5 Tactical Optics / Lighter Flame Tier Plinths (T01..T05)
    ...DEV_OPTICS_TIER_PLINTHS.map(
      (pl): InspectionHotspot => ({
        id: pl.id,
        x: pl.x,
        y: pl.y,
        radius: 44,
        interactiveKind: pl.interactiveKind,
        title: `EQUIP ${pl.label} OPTICS`,
        speaker: 'SYSTEM',
        logText: `Activates ${pl.label} flashlight cone / lighter flame optics and gear perks.`,
      }),
    ),
    // NW Safe Room Alcove Hotspots
    {
      id: 'hs_dev_chest',
      x: 92,
      y: 124,
      radius: 74,
      interactiveKind: 'storage_chest',
      title: 'LINKED STORAGE CHEST',
      speaker: 'SYSTEM',
      logText: 'Linked Storage Vault active inside NW Safe Room Alcove.',
    },
    {
      id: 'hs_dev_bench',
      x: 205,
      y: 118,
      radius: 72,
      interactiveKind: 'maintenance_workbench',
      title: 'OPTICAL LENS WORKBENCH',
      speaker: 'SYSTEM',
      logText:
        'Repairs cracked flashlight lens and charges battery inside Safe Room Alcove.',
    },
    {
      id: 'hs_dev_crt',
      x: 304,
      y: 120,
      radius: 76,
      interactiveKind: 'crt_terminal',
      title: 'SAFE ALCOVE CRT TERMINAL [SAVE / INSPECT]',
      speaker: 'SYSTEM',
      logText:
        'Safe Room Alcove Terminal: Inspect manual save status or test Safe Room BGM crossfade.',
    },
    // Interaction & QA Drawer Hotspots
    {
      id: 'hs_dev_keycard_door',
      x: 1068,
      y: 282,
      radius: 62,
      interactiveKind: 'dev_test_keycard_door',
      title: 'SECURITY DOOR & KEYCARD READER',
      speaker: 'SYSTEM',
      logText:
        'Tests locked Red Keycard denial vs. unlocked Green Override passage.',
    },
    {
      id: 'hs_dev_evidence_station',
      x: 1068,
      y: 510,
      radius: 62,
      interactiveKind: 'dev_evidence_station',
      title: 'SAMPLE EVIDENCE & AUDIO TAPE STATION',
      speaker: 'SYSTEM',
      logText:
        'Grants sample Press Ledger, Field Note, and Audio Tape into [J] Evidence.',
    },
    {
      id: 'hs_dev_bay_1',
      x: 462,
      y: 706,
      radius: 74,
      interactiveKind: 'dev_bay_1',
      title: 'TAB 1 // OPERATIVE, GOD MODE & ARSENAL',
      speaker: 'SYSTEM',
      logText: 'Opens QA Director Drawer directly to Tab 1.',
    },
    {
      id: 'hs_dev_bay_4',
      x: 727,
      y: 706,
      radius: 74,
      interactiveKind: 'dev_bay_4',
      title: 'TAB 4 // AUDIO MATRIX & SOUNDBOARD',
      speaker: 'SYSTEM',
      logText: 'Opens QA Director Drawer directly to Tab 4 Soundboard.',
    },
    {
      id: 'hs_dev_commentary_bay1',
      x: 460,
      y: 540,
      radius: 64,
      interactiveKind: 'dev_commentary_bay1',
      title: 'DEV COMMENTARY LOG [DEV-01 HUB]',
      speaker: 'SYSTEM',
      logText: DEV_COMMENTARY_BEACONS[0].script,
    },
  ],
  lights: [
    // NW Safe Alcove light
    {
      x: 194,
      y: 136,
      radius: 260,
      color: '#2EC4B6',
      flickerSpeed: 0.6,
      flickerPhase: 0.1,
      intensity: 0.62,
    },
    // Central Gallery & North Blast Door lights (kept strictly north/east of SW Darkness Alcove!)
    {
      x: 600,
      y: 230,
      radius: 360,
      color: '#67E8F9',
      flickerSpeed: 0.7,
      flickerPhase: 0.5,
      intensity: 0.6,
    },
    {
      x: 960,
      y: 240,
      radius: 320,
      color: '#FFF3B0',
      flickerSpeed: 0.5,
      flickerPhase: 0.9,
      intensity: 0.58,
    },
    {
      x: 940,
      y: 590,
      radius: 280,
      color: '#F4A261',
      flickerSpeed: 0.7,
      flickerPhase: 1.2,
      intensity: 0.52,
    },
  ],
  bloodTrails: [],
};

// =============================================================================
// ROOM 2: DEV-02 // FIRING RANGE (1240 x 760)
// =============================================================================
export const DEV_RANGE_ROOM: RoomDefinition = {
  id: 'dev_range',
  floor: 'S00',
  code: 'DEV-02',
  name: 'FIRING RANGE',
  isSafeRoom: false,
  width: 1240,
  height: 760,
  ambientDarkness: 0.2,
  floorTint: '#0A1019',
  obstacles: [
    // North Weapon Racks, Utility Rack & Unlimited Ammo Crate
    {
      id: 'dev_weapon_rack_a',
      x: 715,
      y: 48,
      w: 136,
      h: 46,
      kind: 'armory_cage',
      blocksLight: false,
      solid: true,
      label: 'FULL WEAPON RACK [E]',
    },
    {
      id: 'dev_utility_rack_b',
      x: 880,
      y: 48,
      w: 136,
      h: 46,
      kind: 'armory_cage',
      blocksLight: false,
      solid: true,
      label: 'UTILITY RACK [E]',
    },
    {
      id: 'dev_ammo_crate_obs',
      x: 1052,
      y: 48,
      w: 90,
      h: 48,
      kind: 'crate_stack',
      blocksLight: false,
      solid: true,
      label: 'UNLIMITED AMMO CRATE',
    },
    // Dummy Toggle Console
    {
      id: 'dev_dummy_toggle_obs',
      x: 912,
      y: 162,
      w: 96,
      h: 42,
      kind: 'terminal',
      blocksLight: false,
      solid: true,
      label: 'DUMMY / LIMB TOGGLE',
    },
    // Ballistic Firing Line Bench Rails separating Shooter Gallery (East) from Lanes (West)
    {
      id: 'dev_range_bench_n',
      x: 840,
      y: 235,
      w: 22,
      h: 120,
      kind: 'railing_barrier',
      blocksLight: false,
      solid: true,
      label: 'BALLISTIC BENCH RAIL N',
    },
    {
      id: 'dev_range_bench_s',
      x: 840,
      y: 425,
      w: 22,
      h: 120,
      kind: 'railing_barrier',
      blocksLight: false,
      solid: true,
      label: 'BALLISTIC BENCH RAIL S',
    },
    // Acoustic Cover Pillar for Ricochet / Line-of-Sight Testing
    {
      id: 'dev_range_cover_pillar',
      x: 560,
      y: 225,
      w: 54,
      h: 56,
      kind: 'pillar',
      blocksLight: true,
      solid: true,
      label: 'RANGE COVER PILLAR',
    },
  ],
  doors: [
    {
      id: 'door_dev2_to_hub',
      x: 1214,
      y: 315,
      w: 26,
      h: 130,
      orientation: 'vertical',
      targetRoom: 'dev_sandbox',
      spawnX: 120,
      spawnY: 420,
      spawnAngle: 0,
      targetSpawn: {x: 120, y: 420},
      autoTraverse: true,
      label: 'DEV-01 • CENTRAL HUB',
    },
  ],
  hotspots: [
    {
      id: 'hs_dev_weapon_rack',
      x: 783,
      y: 118,
      radius: 74,
      interactiveKind: 'dev_weapon_rack',
      title: 'FULL WEAPON RACK [ARM ALL 6 WEAPONS]',
      speaker: 'SYSTEM',
      logText:
        'Equips full operative arsenal, upgrades holsters, and refills all firearm magazines.',
    },
    {
      id: 'hs_dev_utility_rack',
      x: 948,
      y: 118,
      radius: 74,
      interactiveKind: 'dev_utility_rack',
      title: 'UTILITY RACK [G / X / T & HERBS]',
      speaker: 'SYSTEM',
      logText:
        'Refills [G] Glass Decoys, [X] Shrapnel Grenades, [T] Shock Snares, Cryo Canisters, and Herbs.',
    },
    {
      id: 'hs_dev_ammo_crate',
      x: 1097,
      y: 122,
      radius: 76,
      interactiveKind: 'dev_ammo_crate',
      title: 'UNLIMITED AMMO REFILL CRATE [E]',
      speaker: 'SYSTEM',
      logText:
        'Instantly refills all equipped weapon magazines and reserve caliber stacks.',
    },
    {
      id: 'hs_dev_dummy_toggle',
      x: 960,
      y: 224,
      radius: 72,
      interactiveKind: 'dev_dummy_toggle',
      title: 'TOGGLE DUMMY / LIMB-TARGET LANES [E]',
      speaker: 'SYSTEM',
      logText:
        'Spawns or resets ballistic limb-target dummies across Short, Mid, and Long range lanes.',
    },
    ...DEV_RANGE_WEAPON_PEDESTALS.map(
      (wp): InspectionHotspot => ({
        id: wp.id,
        x: wp.x,
        y: wp.y,
        radius: 44,
        interactiveKind: wp.interactiveKind,
        title: `EQUIP ${wp.label}`,
        speaker: 'SYSTEM',
        logText: `Draws and loads ${wp.label} for immediate firing range testing.`,
      }),
    ),
    {
      id: 'hs_dev_commentary_bay3',
      x: 1040,
      y: 640,
      radius: 68,
      interactiveKind: 'dev_commentary_bay2',
      title: 'DEV COMMENTARY LOG [DEV-02 RANGE]',
      speaker: 'SYSTEM',
      logText: DEV_COMMENTARY_BEACONS[2].script,
    },
    {
      id: 'hs_dev_relay_01',
      x: 92,
      y: 665,
      radius: 68,
      interactiveKind: 'dev_relay_19',
      title: 'RETRO AUDIO RELAY 01 [TUNE FREQ: 19]',
      speaker: 'SYSTEM',
      logText:
        'Vintage 1987 analog frequency relay tucked behind the far downrange target zone. Tunes carrier prefix to 19.',
    },
  ],
  lights: [
    {
      x: 320,
      y: 380,
      radius: 420,
      color: '#67E8F9',
      flickerSpeed: 0.6,
      flickerPhase: 0.2,
      intensity: 0.62,
    },
    {
      x: 920,
      y: 320,
      radius: 420,
      color: '#F4A261',
      flickerSpeed: 0.5,
      flickerPhase: 0.8,
      intensity: 0.64,
    },
  ],
  bloodTrails: [],
};

// =============================================================================
// ROOM 3: DEV-03 // CONTAINMENT ARENA (1240 x 820)
// =============================================================================
export const DEV_ARENA_ROOM: RoomDefinition = {
  id: 'dev_arena',
  floor: 'S00',
  code: 'DEV-03',
  name: 'CONTAINMENT ARENA',
  isSafeRoom: false,
  width: 1240,
  height: 820,
  ambientDarkness: 0.28,
  floorTint: '#0A1019',
  obstacles: [
    // West Command Gallery Partition Railings (leaving wide N & S + center walkways into Combat Pit)
    {
      id: 'dev_arena_gallery_rail_n',
      x: 326,
      y: 110,
      w: 20,
      h: 200,
      kind: 'railing_barrier',
      blocksLight: false,
      solid: true,
      label: 'COMMAND GALLERY RAIL N',
    },
    {
      id: 'dev_arena_gallery_rail_s',
      x: 326,
      y: 480,
      w: 20,
      h: 200,
      kind: 'railing_barrier',
      blocksLight: false,
      solid: true,
      label: 'COMMAND GALLERY RAIL S',
    },
    // Cover Pillar inside Combat Pit
    {
      id: 'dev_arena_cover_pillar',
      x: 540,
      y: 240,
      w: 56,
      h: 60,
      kind: 'pillar',
      blocksLight: true,
      solid: true,
      label: 'ARENA COVER PILLAR',
    },
  ],
  doors: [
    {
      id: 'door_dev3_to_hub',
      x: 0,
      y: 345,
      w: 26,
      h: 130,
      orientation: 'vertical',
      targetRoom: 'dev_sandbox',
      spawnX: 1080,
      spawnY: 420,
      spawnAngle: Math.PI,
      targetSpawn: {x: 1080, y: 420},
      autoTraverse: true,
      label: 'DEV-01 • CENTRAL HUB',
    },
  ],
  hotspots: [
    {
      id: 'hs_dev_spawn_husk',
      x: 155,
      y: 125,
      radius: 44,
      interactiveKind: 'dev_spawn_husk',
      title: 'SPAWN BIO-HUSK [SHAMBLER]',
      speaker: 'SYSTEM',
      logText: 'Spawns a standard Bio-Husk inside the DEV-03 Containment Pit.',
    },
    {
      id: 'hs_dev_spawn_crawler',
      x: 155,
      y: 200,
      radius: 44,
      interactiveKind: 'dev_spawn_crawler',
      title: 'SPAWN BLIND CRAWLER [ACOUSTIC]',
      speaker: 'SYSTEM',
      logText:
        'Spawns an acoustic Blind Crawler — test [C] Stealth & [G] Decoy Lures!',
    },
    {
      id: 'hs_dev_spawn_spitter',
      x: 155,
      y: 275,
      radius: 44,
      interactiveKind: 'dev_spawn_spitter',
      title: 'SPAWN ACID SPITTER',
      speaker: 'SYSTEM',
      logText: 'Spawns a ranged Acid Spitter inside the DEV-03 Containment Pit.',
    },
    {
      id: 'hs_dev_spawn_riot',
      x: 155,
      y: 515,
      radius: 44,
      interactiveKind: 'dev_spawn_riot',
      title: 'SPAWN ARMORED RIOT-HUSK',
      speaker: 'SYSTEM',
      logText:
        'Spawns a frontal-shielded Armored Riot-Husk for V.A.T.S. & flank tests.',
    },
    {
      id: 'hs_dev_spawn_warden',
      x: 155,
      y: 590,
      radius: 44,
      interactiveKind: 'dev_spawn_warden',
      title: 'SPAWN BIO-WARDEN STALKER',
      speaker: 'SYSTEM',
      logText: 'Spawns the Bio-Warden Stalker inside DEV-03 Containment Pit.',
    },
    {
      id: 'hs_dev_clear_arena',
      x: 155,
      y: 665,
      radius: 44,
      interactiveKind: 'dev_clear_arena',
      title: 'CLEAR ARENA HOSTILES [E]',
      speaker: 'SYSTEM',
      logText: 'Purges all active hostiles and hazard pools in DEV-03.',
    },
    {
      id: 'hs_dev_bay_2',
      x: 155,
      y: 740,
      radius: 56,
      interactiveKind: 'dev_bay_2',
      title: 'SPAWN FULL SQUAD / QA SPAWNER [E]',
      speaker: 'SYSTEM',
      logText:
        'Opens Tab 2 Enemy & Boss Spawner (or triggers 6-enemy flanking squad).',
    },
    {
      id: 'hs_dev_commentary_bay2',
      x: 320,
      y: 645,
      radius: 64,
      interactiveKind: 'dev_commentary_bay3',
      title: 'DEV COMMENTARY LOG [DEV-03 ARENA]',
      speaker: 'SYSTEM',
      logText: DEV_COMMENTARY_BEACONS[1].script,
    },
    {
      id: 'hs_dev_relay_02',
      x: 1155,
      y: 745,
      radius: 68,
      interactiveKind: 'dev_relay_87',
      title: 'RETRO AUDIO RELAY 02 [TUNE FREQ: 87]',
      speaker: 'SYSTEM',
      logText:
        'Vintage 1987 analog frequency relay hidden in the dark SE containment corner. Tunes carrier suffix to 87.',
    },
  ],
  lights: [
    {
      x: 780,
      y: 270,
      radius: 480,
      color: '#F4A261',
      flickerSpeed: 0.6,
      flickerPhase: 0.4,
      intensity: 0.58,
    },
    {
      x: 200,
      y: 410,
      radius: 340,
      color: '#2EC4B6',
      flickerSpeed: 0.5,
      flickerPhase: 1.0,
      intensity: 0.54,
    },
    {
      x: 700,
      y: 650,
      radius: 380,
      color: '#67E8F9',
      flickerSpeed: 0.5,
      flickerPhase: 1.3,
      intensity: 0.54,
    },
  ],
  bloodTrails: [],
};

// =============================================================================
// ROOM 4: DEV-04 // ARCHIVE STAGE (1180 x 760)
// =============================================================================
export const DEV_STAGE_ROOM: RoomDefinition = {
  id: 'dev_stage',
  floor: 'S00',
  code: 'DEV-04',
  name: 'ARCHIVE STAGE',
  isSafeRoom: false,
  width: 1180,
  height: 760,
  ambientDarkness: 0.24,
  floorTint: '#0A1019',
  obstacles: [
    // Ending Preview Terminals Row
    {
      id: 'dev_stage_console_bay3',
      x: 205,
      y: 455,
      w: 110,
      h: 44,
      kind: 'terminal',
      blocksLight: false,
      solid: true,
      label: '12-ENDING DRAWER',
    },
    {
      id: 'dev_stage_end10_obs',
      x: 375,
      y: 455,
      w: 110,
      h: 44,
      kind: 'terminal',
      blocksLight: false,
      solid: true,
      label: 'ENDING 10 PREVIEW',
    },
    {
      id: 'dev_stage_end11_obs',
      x: 545,
      y: 455,
      w: 110,
      h: 44,
      kind: 'terminal',
      blocksLight: false,
      solid: true,
      label: 'ENDING 11 PREVIEW',
    },
    {
      id: 'dev_stage_end12_obs',
      x: 715,
      y: 455,
      w: 110,
      h: 44,
      kind: 'terminal',
      blocksLight: false,
      solid: true,
      label: 'ENDING 12 PREVIEW',
    },
    // Voice-Over Test Consoles & Cradle Advisory Terminal
    {
      id: 'dev_stage_voice_hale',
      x: 245,
      y: 600,
      w: 110,
      h: 44,
      kind: 'terminal',
      blocksLight: false,
      solid: true,
      label: 'VOX: OVERLORD HALE',
    },
    {
      id: 'dev_stage_voice_elena',
      x: 445,
      y: 600,
      w: 110,
      h: 44,
      kind: 'terminal',
      blocksLight: false,
      solid: true,
      label: 'VOX: DR. ROSTOVA',
    },
    {
      id: 'dev_stage_voice_vance',
      x: 645,
      y: 600,
      w: 110,
      h: 44,
      kind: 'terminal',
      blocksLight: false,
      solid: true,
      label: 'VOX: MARCUS VANCE',
    },
    {
      id: 'dev_stage_cradle_test',
      x: 880,
      y: 525,
      w: 120,
      h: 48,
      kind: 'terminal',
      blocksLight: false,
      solid: true,
      label: 'CRADLE ADVISORY TEST',
    },
  ],
  doors: [
    {
      id: 'door_dev4_to_hub',
      x: 525,
      y: 0,
      w: 130,
      h: 26,
      orientation: 'horizontal',
      targetRoom: 'dev_sandbox',
      spawnX: 600,
      spawnY: 660,
      spawnAngle: -Math.PI / 2,
      targetSpawn: {x: 600, y: 660},
      autoTraverse: true,
      label: 'DEV-01 • CENTRAL HUB',
    },
  ],
  hotspots: [
    // Ending Preview Terminals
    {
      id: 'hs_dev_bay_3',
      x: 260,
      y: 520,
      radius: 68,
      interactiveKind: 'dev_bay_3',
      title: '12-ENDING THEATER & CUTSCENE DRAWER [E]',
      speaker: 'SYSTEM',
      logText:
        'Opens Tab 3 Cutscene, Shot Format & 12-Ending Preview Theater.',
    },
    {
      id: 'hs_dev_end_std10',
      x: 430,
      y: 520,
      radius: 56,
      interactiveKind: 'dev_end_std10',
      title: 'PREVIEW ENDING 10 [SHIBA PROTOCOL]',
      speaker: 'SYSTEM',
      logText: 'Pre-loads Ending 10 (Standard Secret Ending) preview.',
    },
    {
      id: 'hs_dev_end_hc11',
      x: 600,
      y: 520,
      radius: 56,
      interactiveKind: 'dev_end_hc11',
      title: 'PREVIEW ENDING 11 [SITE 99 EXTRACTION]',
      speaker: 'SYSTEM',
      logText: 'Pre-loads Ending 11 (Hardcore Secret Ending) preview.',
    },
    {
      id: 'hs_dev_end_nm12',
      x: 770,
      y: 520,
      radius: 56,
      interactiveKind: 'dev_end_nm12',
      title: 'PREVIEW ENDING 12 [COFFEE BREAK]',
      speaker: 'SYSTEM',
      logText: 'Pre-loads Ending 12 (Nightmare Secret Ending) preview.',
    },
    // Voice-Over Test Consoles
    {
      id: 'hs_dev_voice_hale',
      x: 300,
      y: 665,
      radius: 62,
      interactiveKind: 'dev_voice_hale',
      title: 'AUDITION OVERLORD HALE RADIO [E]',
      speaker: 'SYSTEM',
      logText: 'Plays Overlord Hale 94.8 MHz tactical radio voice test.',
    },
    {
      id: 'hs_dev_voice_elena',
      x: 500,
      y: 665,
      radius: 62,
      interactiveKind: 'dev_voice_elena',
      title: 'AUDITION DR. ELENA ROSTOVA VOX [E]',
      speaker: 'SYSTEM',
      logText: 'Plays Dr. Elena Rostova voice-over test line.',
    },
    {
      id: 'hs_dev_voice_vance',
      x: 700,
      y: 665,
      radius: 62,
      interactiveKind: 'dev_voice_vance',
      title: 'AUDITION MARCUS VANCE VOX [E]',
      speaker: 'SYSTEM',
      logText: 'Plays Agent Marcus Vance voice-over test line.',
    },
    // Cradle Advisory Pop-Up Terminal
    {
      id: 'hs_dev_cradle_test',
      x: 940,
      y: 595,
      radius: 72,
      interactiveKind: 'dev_cradle_test',
      title: 'TRIGGER CRADLE ADVISORY POP-UP [E]',
      speaker: 'SYSTEM',
      logText: 'Triggers a sample Cradle Advisory HUD notification banner.',
    },
    // 5 Cast Pedestals + MrLuke1618 Cameo
    ...DEV_BAY3_CAST_SHOWCASE.map(
      (ped): InspectionHotspot => ({
        id: ped.hotspotId,
        x: ped.x,
        y: ped.y,
        radius: 46,
        interactiveKind: ped.interactiveKind,
        title: `INSPECT ${ped.plateLabel} [128x128 BIO]`,
        speaker: 'SYSTEM',
        logText: `${MISSING_CAST_ASSETS[ped.castId].name} (${MISSING_CAST_ASSETS[ped.castId].roleTag}): ${MISSING_CAST_ASSETS[ped.castId].bio}`,
      }),
    ),
    {
      id: 'hs_dev_mrluke_cameo',
      x: DEV_MRLUKE_CAMEO_POS.x,
      y: DEV_MRLUKE_CAMEO_POS.y,
      radius: 76,
      interactiveKind: 'dev_mrluke_cameo',
      title: 'TALK TO MRLUKE1618 [LEAD DEV CAMEO]',
      speaker: 'SYSTEM',
      logText: 'Interactive Developer Cameo NPC inside DEV-04 Archive Stage.',
    },
    {
      id: 'hs_dev_commentary_bay4',
      x: 1020,
      y: 440,
      radius: 64,
      interactiveKind: 'dev_commentary_bay4',
      title: 'DEV COMMENTARY LOG [DEV-04 STAGE]',
      speaker: 'SYSTEM',
      logText: DEV_COMMENTARY_BEACONS[3].script,
    },
    {
      id: 'hs_dev_relay_03',
      x: 1075,
      y: 135,
      radius: 68,
      interactiveKind: 'dev_relay_1987',
      title: 'RETRO AUDIO RELAY 03 [LOCK 19.87 MHz]',
      speaker: 'SYSTEM',
      logText:
        'Vintage 1987 analog frequency relay tucked beside the stage consoles. Locks the 19.87 MHz carrier band to Sector-87!',
    },
  ],
  lights: [
    {
      x: 590,
      y: 250,
      radius: 480,
      color: '#67E8F9',
      flickerSpeed: 0.6,
      flickerPhase: 0.3,
      intensity: 0.62,
    },
    {
      x: 590,
      y: 560,
      radius: 460,
      color: '#2EC4B6',
      flickerSpeed: 0.5,
      flickerPhase: 1.1,
      intensity: 0.58,
    },
  ],
  bloodTrails: [],
};

// =============================================================================
// ROOM 5: DEV-87 // SECTOR-87 DISCO STAGE (1200 x 760)
// =============================================================================
export const DEV_87_ROOM: RoomDefinition = {
  id: 'dev_87',
  floor: 'S00',
  code: 'DEV-87',
  name: 'SECTOR-87 DISCO STAGE',
  isSafeRoom: false,
  width: 1200,
  height: 760,
  ambientDarkness: 0.42,
  floorTint: '#090D18',
  obstacles: [
    // Compact waist-low side mini-decks tucked beside Hale & Shiba (center x: 500..700 100% open!)
    {
      id: 'dev87_deck_left',
      x: 432,
      y: 120,
      w: 68,
      h: 42,
      kind: 'console_island',
      blocksLight: false,
      solid: true,
      label: 'HALE LEFT MINI-DECK',
    },
    {
      id: 'dev87_deck_right',
      x: 700,
      y: 120,
      w: 68,
      h: 42,
      kind: 'console_island',
      blocksLight: false,
      solid: true,
      label: 'SHIBA RIGHT MINI-DECK',
    },
    // Cozy Left Bar Counter & Velvet Booths (`x: 36..118, y: 240..540`)
    {
      id: 'dev87_left_bar',
      x: 36,
      y: 240,
      w: 82,
      h: 300,
      kind: 'desk',
      blocksLight: false,
      solid: true,
      label: 'NEON LOUNGE BAR & BOOTHS',
    },
    // Cozy Right Velvet Lounge Booths (`x: 1082..1164, y: 240..540`)
    {
      id: 'dev87_right_velvet_booths',
      x: 1082,
      y: 240,
      w: 82,
      h: 300,
      kind: 'desk',
      blocksLight: false,
      solid: true,
      label: 'VELVET LOUNGE BOOTHS',
    },
    // Flanking Disco Speaker Pillars outside the open dance floor (`x: 240..960, y: 230..610`)
    {
      id: 'dev87_speaker_nw',
      x: 130,
      y: 110,
      w: 64,
      h: 64,
      kind: 'pillar',
      blocksLight: true,
      solid: true,
      label: 'DISCO SPEAKER W',
    },
    {
      id: 'dev87_speaker_ne',
      x: 1006,
      y: 110,
      w: 64,
      h: 64,
      kind: 'pillar',
      blocksLight: true,
      solid: true,
      label: 'DISCO SPEAKER E',
    },
  ],
  doors: [
    {
      id: 'door_dev87_to_dev1',
      x: 535,
      y: 718,
      w: 130,
      h: 42,
      orientation: 'horizontal',
      targetRoom: 'dev_sandbox',
      spawnX: 600,
      spawnY: 125,
      spawnAngle: Math.PI / 2,
      targetSpawn: {x: 600, y: 125},
      autoTraverse: true,
      label: 'DEV-01 • CENTRAL HUB',
    },
  ],
  hotspots: [
    {
      id: 'hs_dev87_dj_booth',
      x: 600,
      y: 205,
      radius: 92,
      interactiveKind: 'dev87_dj_booth',
      title: 'VIP LOUNGE DECK [M] TOGGLE PROTOCOL 1987 AUDIO',
      speaker: 'SYSTEM',
      logText:
        'Overlord Hale & Chief Director Shiba spin Sector-09 Midnight Groove (118 BPM Nu-Disco) on 19.87 MHz! Press [E] or [M] to mute/unmute, or walk south / press [ESC] to return to DEV-01.',
    },
  ],
  lights: [
    {
      x: 600,
      y: 145,
      radius: 300,
      color: '#F4A261',
      flickerSpeed: 3.8,
      flickerPhase: 0.2,
      intensity: 0.65,
    },
    {
      x: 600,
      y: 420,
      radius: 360,
      color: '#67E8F9',
      flickerSpeed: 4.5,
      flickerPhase: 0.9,
      intensity: 0.72,
    },
    {
      x: 340,
      y: 420,
      radius: 260,
      color: '#2EC4B6',
      flickerSpeed: 3.2,
      flickerPhase: 1.6,
      intensity: 0.54,
    },
    {
      x: 860,
      y: 420,
      radius: 260,
      color: '#D90429',
      flickerSpeed: 3.2,
      flickerPhase: 2.3,
      intensity: 0.54,
    },
  ],
  bloodTrails: [],
};

export const DEV_SANDBOX_ROOMS: Record<DevSandboxRoomId, RoomDefinition> = {
  dev_sandbox: DEV_SANDBOX_ROOM,
  dev_range: DEV_RANGE_ROOM,
  dev_arena: DEV_ARENA_ROOM,
  dev_stage: DEV_STAGE_ROOM,
  dev_87: DEV_87_ROOM,
};

export interface DevSandboxFloorOverlayOpts {
  testDoorUnlocked?: boolean;
  hasRedKeycard?: boolean;
  activePadId?: string | null;
  isMobile?: boolean;
  visitedDevWings?: Set<DevSandboxWingId>;
  activatedRelays?: ReadonlySet<string> | readonly string[];
  sector87Unlocked?: boolean;
}

function drawDoorDestinationBanner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  color = '#22D3EE',
): void {
  ctx.save();
  ctx.font = "bold 9.5px 'JetBrains Mono', monospace";
  const tw = ctx.measureText(text).width + 16;
  ctx.fillStyle = 'rgba(6, 9, 15, 0.92)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x - tw * 0.5, y - 10, tw, 20, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

function drawRoomHeaderBanner(
  ctx: CanvasRenderingContext2D,
  roomW: number,
  title: string,
  subtitle: string,
  accent: string,
): void {
  ctx.save();
  const cx = roomW * 0.5;
  ctx.font = "bold 10.5px 'JetBrains Mono', monospace";
  const tw = Math.min(roomW - 40, ctx.measureText(title).width + 24);
  ctx.fillStyle = 'rgba(6, 9, 15, 0.9)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cx - tw * 0.5, 16, tw, 22, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, cx, 27, tw - 12);

  ctx.fillStyle = '#94A3B8';
  ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
  ctx.fillText(subtitle, cx, 46, roomW - 40);
  ctx.restore();
}

function drawBeaconMarker(
  ctx: CanvasRenderingContext2D,
  b: DevCommentaryBeaconSpec,
  timeSec: number,
  playerX: number,
  playerY: number,
  opts?: DevSandboxFloorOverlayOpts,
): void {
  const dist = Math.hypot(playerX - b.x, playerY - b.y);
  const near = dist <= 74;
  const visited = Boolean(opts?.visitedDevWings?.has(b.wingId));
  const pulse = 0.55 + 0.45 * Math.sin(timeSec * 4.8);

  ctx.save();
  ctx.strokeStyle = near
    ? '#F8FAFC'
    : `rgba(34, 211, 238, ${0.42 + pulse * 0.44})`;
  ctx.lineWidth = near ? 2.4 : 1.8;
  ctx.beginPath();
  ctx.arc(b.x, b.y, 24 + pulse * 5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = near ? 'rgba(34, 211, 238, 0.25)' : 'rgba(6, 15, 24, 0.92)';
  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3 - Math.PI / 6;
    const vx = b.x + Math.cos(a) * 16;
    const vy = b.y + Math.sin(a) * 16;
    if (k === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = near ? '#F8FAFC' : '#22D3EE';
  ctx.beginPath();
  ctx.arc(b.x, b.y, 5.5, 0, Math.PI * 2);
  ctx.fill();

  const promptTxt = opts?.isMobile
    ? 'DEV COMMENTARY LOG'
    : '[E] DEV COMMENTARY LOG';
  ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
  const pw = ctx.measureText(promptTxt).width + 12;
  ctx.fillStyle = 'rgba(6, 9, 15, 0.92)';
  ctx.strokeStyle = visited ? '#22D3EE' : 'rgba(34, 211, 238, 0.85)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(b.x - pw * 0.5, b.y - 42, pw, 15, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = near ? '#F8FAFC' : '#22D3EE';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(promptTxt, b.x, b.y - 34.5);
  ctx.restore();
}

function isRelayActivated(
  activeSet: ReadonlySet<string> | readonly string[] | undefined,
  key: string,
): boolean {
  if (!activeSet) return false;
  if (activeSet instanceof Set) {
    return activeSet.has(key);
  }
  if (Array.isArray(activeSet)) {
    return (activeSet as readonly string[]).includes(key);
  }
  return (activeSet as ReadonlySet<string>).has(key);
}

function drawRetroAudioRelayMarker(
  ctx: CanvasRenderingContext2D,
  relay: DevRetroRelaySpec,
  timeSec: number,
  playerX: number,
  playerY: number,
  opts?: DevSandboxFloorOverlayOpts,
): void {
  const dist = Math.hypot(playerX - relay.x, playerY - relay.y);
  const near = dist <= 76;
  const activeSet = opts?.activatedRelays;
  const tuned =
    isRelayActivated(activeSet, relay.hotspotId) ||
    isRelayActivated(activeSet, relay.interactiveKind);
  const pulse = 0.55 + 0.45 * Math.sin(timeSec * 5.2 + relay.stage);
  const col = tuned ? '#22D3EE' : relay.color;

  ctx.save();
  // Outer pulsing aura ring
  ctx.strokeStyle = tuned
    ? `rgba(34, 211, 238, ${0.45 + pulse * 0.45})`
    : `rgba(245, 158, 11, ${0.38 + pulse * 0.45})`;
  ctx.lineWidth = near ? 2.4 : 1.7;
  ctx.beginPath();
  ctx.arc(relay.x, relay.y, 22 + pulse * 5, 0, Math.PI * 2);
  ctx.stroke();

  // Vintage cassette / transceiver housing silhouette on floor pad
  ctx.fillStyle = tuned
    ? 'rgba(13, 44, 52, 0.92)'
    : 'rgba(24, 16, 8, 0.92)';
  ctx.strokeStyle = near ? '#F8FAFC' : col;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(relay.x - 16, relay.y - 12, 32, 24, 4);
  ctx.fill();
  ctx.stroke();

  // Twin reel / LED indicators
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(relay.x - 6, relay.y, 3.2, 0, Math.PI * 2);
  ctx.arc(relay.x + 6, relay.y, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Antenna whip
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(relay.x + 10, relay.y - 12);
  ctx.lineTo(relay.x + 14, relay.y - 24);
  ctx.stroke();

  // Crisp glowing label (`FREQ: 19`, `FREQ: 87`, `CARRIER: 19.87`)
  const tagText = tuned ? `${relay.freqLabel} [LOCKED]` : relay.freqLabel;
  ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
  const tw = ctx.measureText(tagText).width + 12;
  ctx.fillStyle = 'rgba(6, 9, 15, 0.92)';
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(relay.x - tw * 0.5, relay.y - 38, tw, 15, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = near ? '#F8FAFC' : col;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tagText, relay.x, relay.y - 30.5);
  ctx.restore();
}

export function drawDevSandboxFloorOverlay(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  playerX: number,
  playerY: number,
  opts?: DevSandboxFloorOverlayOpts,
): void;
export function drawDevSandboxFloorOverlay(
  ctx: CanvasRenderingContext2D,
  roomId: string | null | undefined,
  timeSec: number,
  playerX: number,
  playerY: number,
  opts?: DevSandboxFloorOverlayOpts,
): void;
export function drawDevSandboxFloorOverlay(
  ctx: CanvasRenderingContext2D,
  roomIdOrTime: string | number | null | undefined,
  timeOrPlayerX: number,
  playerXOrY: number,
  playerYOrOpts?: number | DevSandboxFloorOverlayOpts,
  maybeOpts?: DevSandboxFloorOverlayOpts,
): void {
  if (!ctx) return;
  const hasRoomIdArg =
    typeof roomIdOrTime === 'string' ||
    roomIdOrTime === null ||
    roomIdOrTime === undefined;
  const rawRoomId: string = hasRoomIdArg
    ? (roomIdOrTime ?? 'dev_sandbox')
    : 'dev_sandbox';
  const roomId: string = resolveDevSandboxRoomId(rawRoomId) ?? rawRoomId;
  const rawTimeSec = hasRoomIdArg ? timeOrPlayerX : (roomIdOrTime as number);
  const rawPlayerX = hasRoomIdArg ? playerXOrY : timeOrPlayerX;
  const rawPlayerY = hasRoomIdArg
    ? (playerYOrOpts as number)
    : playerXOrY;
  const timeSec = Number.isFinite(rawTimeSec) ? rawTimeSec : 0;
  const playerX = Number.isFinite(rawPlayerX) ? rawPlayerX : 0;
  const playerY = Number.isFinite(rawPlayerY) ? rawPlayerY : 0;
  const opts = hasRoomIdArg
    ? maybeOpts
    : (playerYOrOpts as DevSandboxFloorOverlayOpts | undefined);

  ctx.save();

  // ===========================================================================
  // DEV-01 // CENTRAL HUB OVERLAY
  // ===========================================================================
  if (roomId === 'dev_sandbox') {
    // 1. North Wall Sealed Blast Door Sign (`SECTOR-87: VIP ARCHIVE [LOCKED]`)
    ctx.save();
    ctx.fillStyle = 'rgba(22, 10, 14, 0.94)';
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(482, 56, 236, 24, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FCA5A5';
    ctx.font = "bold 9.5px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      opts?.sector87Unlocked
        ? 'SECTOR-87: VIP DISCO STAGE [19.87 MHz]'
        : 'SECTOR-87: VIP DISCO STAGE [LOCKED]',
      600,
      68,
    );
    ctx.restore();

    // 2. Central Spawn Reticle (600, 420)
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.36)';
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(600, 420, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(34, 211, 238, 0.72)';
    ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText('CENTRAL HUB SPAWN', 600, 466);
    ctx.restore();

    // 3. NW Safe Alcove Floor Marking
    const inSafe = isInDevSafeRoomAlcove('dev_sandbox', playerX, playerY);
    ctx.fillStyle = inSafe
      ? 'rgba(13, 52, 48, 0.58)'
      : 'rgba(10, 34, 34, 0.36)';
    ctx.fillRect(
      DEV_SAFE_ALCOVE_BOUNDS.x,
      DEV_SAFE_ALCOVE_BOUNDS.y,
      DEV_SAFE_ALCOVE_BOUNDS.w,
      DEV_SAFE_ALCOVE_BOUNDS.h,
    );
    ctx.strokeStyle = inSafe ? '#22D3EE' : 'rgba(34, 211, 238, 0.58)';
    ctx.lineWidth = inSafe ? 2.6 : 1.6;
    ctx.setLineDash([8, 5]);
    ctx.strokeRect(
      DEV_SAFE_ALCOVE_BOUNDS.x,
      DEV_SAFE_ALCOVE_BOUNDS.y,
      DEV_SAFE_ALCOVE_BOUNDS.w,
      DEV_SAFE_ALCOVE_BOUNDS.h,
    );
    ctx.setLineDash([]);
    ctx.fillStyle = inSafe ? '#F8FAFC' : '#22D3EE';
    ctx.font = "bold 9.5px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText(
      inSafe
        ? 'NW SAFE ALCOVE [ACTIVE · 2X CRAFT]'
        : 'NW SAFE ALCOVE [SAFE_ROOM BGM]',
      DEV_SAFE_ALCOVE_BOUNDS.x + DEV_SAFE_ALCOVE_BOUNDS.w * 0.5,
      DEV_SAFE_ALCOVE_BOUNDS.y + DEV_SAFE_ALCOVE_BOUNDS.h - 10,
    );

    // 4. SW Darkness Test Alcove Diagonal Hazard Hatchings (Zero Ceiling Lights)
    const db = DEV_DARKNESS_ALCOVE_BOUNDS;
    ctx.save();
    ctx.fillStyle = 'rgba(4, 6, 12, 0.72)';
    ctx.fillRect(db.x, db.y, db.w, db.h);
    ctx.beginPath();
    ctx.rect(db.x, db.y, db.w, db.h);
    ctx.clip();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 2;
    for (let hx = db.x - db.h; hx < db.x + db.w + db.h; hx += 28) {
      ctx.beginPath();
      ctx.moveTo(hx, db.y);
      ctx.lineTo(hx + db.h, db.y + db.h);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.setLineDash([7, 5]);
    ctx.lineWidth = 1.6;
    ctx.strokeRect(db.x, db.y, db.w, db.h);
    ctx.setLineDash([]);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = "bold 9.5px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText(
      'SW DARKNESS TEST ALCOVE (0 LIGHTS)',
      db.x + db.w * 0.5,
      db.y + 24,
    );
    ctx.fillStyle = '#94A3B8';
    ctx.font = "bold 8px 'JetBrains Mono', monospace";
    ctx.fillText(
      'TEST VANCE BEAM / ELENA 360 LIGHTER',
      db.x + db.w * 0.5,
      db.y + db.h - 12,
    );

    // 5. All 5 Tactical Optics / Lighter Flame Tier Plinths (T01..T05)
    for (let i = 0; i < DEV_OPTICS_TIER_PLINTHS.length; i++) {
      const pl = DEV_OPTICS_TIER_PLINTHS[i];
      const near = Math.hypot(playerX - pl.x, playerY - pl.y) <= 58;
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * 4 + i * 0.8);
      ctx.fillStyle = near ? `${pl.color}30` : 'rgba(12, 18, 28, 0.85)';
      ctx.strokeStyle = near ? '#F8FAFC' : pl.color;
      ctx.lineWidth = near ? 2.4 : 1.6;
      ctx.beginPath();
      ctx.arc(pl.x, pl.y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pl.color;
      ctx.globalAlpha = 0.7 + pulse * 0.3;
      ctx.beginPath();
      ctx.arc(pl.x, pl.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = pl.color;
      ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(pl.tierCode, pl.x, pl.y - 33);
      ctx.fillStyle = '#CBD5E1';
      ctx.font = "bold 7.5px 'JetBrains Mono', monospace";
      ctx.fillText(pl.label.replace(/^T0\d • /, ''), pl.x, pl.y + 38);
    }

    // 6. Operative Swap Console & Exit Sandbox Pad
    ctx.fillStyle = '#22D3EE';
    ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText('OPERATIVE SWAP [E]', 812, 126);

    const ex = DEV_EXIT_PAD;
    const exDist = Math.hypot(playerX - ex.x, playerY - ex.y);
    const exPulse = 0.6 + 0.4 * Math.sin(timeSec * 4.5);
    ctx.fillStyle =
      exDist <= 90 ? 'rgba(34, 211, 238, 0.24)' : 'rgba(15, 23, 42, 0.78)';
    ctx.strokeStyle = exDist <= 90 ? '#F8FAFC' : `rgba(34, 211, 238, ${exPulse})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(ex.x - ex.w / 2, ex.y - ex.h / 2, ex.w, ex.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    ctx.font = "bold 10.5px 'JetBrains Mono', monospace";
    ctx.fillText('[E] EXIT SANDBOX', ex.x, ex.y - 2);
    ctx.fillStyle = '#22D3EE';
    ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
    ctx.fillText('OR PRESS [P]', ex.x, ex.y + 13);

    // 7. SE Status Pads & Keycard / Evidence Labels
    const doorOpen = Boolean(opts?.testDoorUnlocked);
    const hasRed = Boolean(opts?.hasRedKeycard);
    const doorColor = doorOpen ? '#22D3EE' : hasRed ? '#F59E0B' : '#EF4444';
    const doorLabel = doorOpen
      ? 'DOOR: OPEN [E]'
      : hasRed
        ? 'SWIPE CARD [E]'
        : 'LOCKED [RED]';
    ctx.fillStyle = doorColor;
    ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
    ctx.fillText(doorLabel, 1068, 276);
    ctx.fillStyle = '#F59E0B';
    ctx.fillText('EVIDENCE + TAPE [E]', 1068, 506);

    for (let i = 0; i < DEV_STATUS_PADS.length; i++) {
      const pad = DEV_STATUS_PADS[i];
      const isStepped = opts?.activePadId === pad.id;
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * 4.2 + i * 0.9);
      const px = pad.x - pad.w * 0.5;
      const py = pad.y - pad.h * 0.5;

      ctx.fillStyle = isStepped ? `${pad.color}38` : 'rgba(12, 18, 28, 0.72)';
      ctx.strokeStyle = isStepped
        ? '#F8FAFC'
        : pad.kind === 'poison'
          ? pulse > 0.5
            ? '#84CC16'
            : '#F59E0B'
          : pad.color;
      ctx.lineWidth = isStepped ? 2.6 : 1.8;
      ctx.beginPath();
      ctx.roundRect(px, py, pad.w, pad.h, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pad.color;
      ctx.font = "bold 9px 'JetBrains Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(pad.label, pad.x, pad.y - 3);
      ctx.fillStyle = '#CBD5E1';
      ctx.font = "bold 7.5px 'JetBrains Mono', monospace";
      ctx.fillText(pad.sub, pad.x, pad.y + 11);
    }

    // 8. Doorway Destination Banners (`<- DEV-02`, `-> DEV-03`, `v DEV-04`)
    drawDoorDestinationBanner(ctx, 108, 390, '<- DEV-02', '#EF4444');
    drawDoorDestinationBanner(ctx, 1092, 410, '-> DEV-03', '#F59E0B');
    drawDoorDestinationBanner(ctx, 600, 728, 'v DEV-04', '#22D3EE');

    if (DEV_COMMENTARY_BEACONS[0]) {
      drawBeaconMarker(
        ctx,
        DEV_COMMENTARY_BEACONS[0],
        timeSec,
        playerX,
        playerY,
        opts,
      );
    }
    ctx.restore();
    return;
  }

  // ===========================================================================
  // DEV-02 // FIRING RANGE OVERLAY
  // ===========================================================================
  if (roomId === 'dev_range') {
    drawRoomHeaderBanner(
      ctx,
      1240,
      'DEV-02 // FIRING RANGE — BALLISTICS, TARGET LANES & UTILITIES',
      '6 WEAPON PEDESTALS · AMMO CRATE · SHORT/MID/LONG DUMMY LANES · [G]/[X]/[T]',
      '#EF4444',
    );

    ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillStyle = '#22D3EE';
    ctx.fillText('FULL RACK [E]', 783, 110);
    ctx.fillStyle = '#F59E0B';
    ctx.fillText('UTILITY RACK [E]', 948, 110);
    ctx.fillStyle = '#22D3EE';
    ctx.fillText('UNLIMITED AMMO [E]', 1097, 110);
    ctx.fillStyle = '#F59E0B';
    ctx.fillText('TOGGLE DUMMIES [E]', 960, 218);

    // 6 Individual Weapon Pedestals
    for (let i = 0; i < DEV_RANGE_WEAPON_PEDESTALS.length; i++) {
      const wp = DEV_RANGE_WEAPON_PEDESTALS[i];
      const near = Math.hypot(playerX - wp.x, playerY - wp.y) <= 56;
      ctx.fillStyle = near ? `${wp.color}28` : 'rgba(12, 18, 28, 0.85)';
      ctx.strokeStyle = near ? '#F8FAFC' : wp.color;
      ctx.lineWidth = near ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.roundRect(wp.x - 40, wp.y - 20, 80, 40, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = wp.color;
      ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
      ctx.fillText(wp.label, wp.x, wp.y + 3);
    }

    // 3 Ballistic Test Lanes (Short / Mid / Long) behind bench rails
    for (let i = 0; i < DEV_RANGE_LANES.length; i++) {
      const ln = DEV_RANGE_LANES[i];
      ctx.strokeStyle = `${ln.color}44`;
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(ln.x, ln.y);
      ctx.lineTo(832, ln.y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = ln.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ln.x, ln.y, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ln.x, ln.y, 9, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = ln.color;
      ctx.font = "bold 9px 'JetBrains Mono', monospace";
      ctx.fillText(ln.label, ln.x, ln.y - 28);
      ctx.fillStyle = '#94A3B8';
      ctx.font = "bold 7.5px 'JetBrains Mono', monospace";
      ctx.fillText(ln.sub, ln.x, ln.y + 34);
    }

    // [G]/[X]/[T] Target Calibration Rings
    for (let i = 0; i < DEV_UTILITY_TARGETS.length; i++) {
      const ut = DEV_UTILITY_TARGETS[i];
      const pulse = 0.5 + 0.5 * Math.sin(timeSec * 4 + i);
      ctx.strokeStyle = ut.color;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(ut.x, ut.y, ut.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = `${ut.color}22`;
      ctx.beginPath();
      ctx.arc(ut.x, ut.y, ut.r * (0.55 + pulse * 0.15), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = ut.color;
      ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
      ctx.fillText(`${ut.key} TARGET`, ut.x, ut.y + ut.r + 13);
    }

    // Angled Steel Ricochet Deflector Bulkhead Plates along West Wall
    for (let i = 0; i < DEV_SANDBOX_RICOCHET_SEGMENTS.length; i++) {
      const seg = DEV_SANDBOX_RICOCHET_SEGMENTS[i];
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    ctx.fillStyle = '#F59E0B';
    ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
    ctx.textAlign = 'left';
    ctx.fillText('RICOCHET PLATES', 28, 224);

    drawDoorDestinationBanner(ctx, 1142, 380, 'DEV-01 ->', '#22D3EE');
    if (DEV_COMMENTARY_BEACONS[2]) {
      drawBeaconMarker(
        ctx,
        DEV_COMMENTARY_BEACONS[2],
        timeSec,
        playerX,
        playerY,
        opts,
      );
    }
    if (DEV_RETRO_RELAYS[0]) {
      drawRetroAudioRelayMarker(
        ctx,
        DEV_RETRO_RELAYS[0],
        timeSec,
        playerX,
        playerY,
        opts,
      );
    }
    ctx.restore();
    return;
  }

  // ===========================================================================
  // DEV-03 // CONTAINMENT ARENA OVERLAY
  // ===========================================================================
  if (roomId === 'dev_arena') {
    drawRoomHeaderBanner(
      ctx,
      1240,
      'DEV-03 // CONTAINMENT ARENA — SPAWN CONSOLES, ACOUSTICS & STEALTH',
      'ARCHETYPE SPAWNERS · 6-ENEMY SQUAD · 1F/B1/B2 ACOUSTIC STRIPS · [C] STEALTH',
      '#F59E0B',
    );

    // West Command Gallery Archetype Spawn Console Labels
    const spawnPads = [
      {y: 125, label: '+ BIO-HUSK [E]', col: '#94A3B8'},
      {y: 200, label: '+ BLIND CRAWLER [E]', col: '#F59E0B'},
      {y: 275, label: '+ ACID SPITTER [E]', col: '#84CC16'},
      {y: 515, label: '+ ARMORED RIOT [E]', col: '#67E8F9'},
      {y: 590, label: '+ BIO-WARDEN [E]', col: '#EF4444'},
      {y: 665, label: 'CLEAR ARENA [E]', col: '#EF4444'},
      {y: 740, label: 'SPAWN 6-SQUAD [E]', col: '#F59E0B'},
    ];
    for (let i = 0; i < spawnPads.length; i++) {
      const sp = spawnPads[i];
      const near = Math.hypot(playerX - 155, playerY - sp.y) <= 52;
      ctx.fillStyle = near ? `${sp.col}28` : 'rgba(12, 18, 28, 0.85)';
      ctx.strokeStyle = near ? '#F8FAFC' : sp.col;
      ctx.lineWidth = near ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.roundRect(72, sp.y - 18, 166, 36, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = sp.col;
      ctx.font = "bold 9px 'JetBrains Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(sp.label, 155, sp.y + 3);
    }

    // Spacious Combat Pit Bounds & Spawn Pad
    const pit = DEV_COMBAT_PIT_BOUNDS;
    ctx.fillStyle = 'rgba(239, 68, 68, 0.06)';
    ctx.fillRect(pit.x, pit.y, pit.w, pit.h);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
    ctx.setLineDash([10, 6]);
    ctx.lineWidth = 1.8;
    ctx.strokeRect(pit.x, pit.y, pit.w, pit.h);
    ctx.setLineDash([]);
    ctx.fillStyle = '#EF4444';
    ctx.font = "bold 10.5px 'JetBrains Mono', monospace";
    ctx.textAlign = 'left';
    ctx.fillText('CONTAINMENT COMBAT PIT // 8-SLOT FLANKING ARENA', pit.x + 14, pit.y + 20);

    const spPad = DEV_EAST_SPAWN_PAD;
    const spPulse = 0.55 + 0.45 * Math.sin(timeSec * 3.8);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.16)';
    ctx.strokeStyle = `rgba(239, 68, 68, ${spPulse})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(spPad.x, spPad.y, spPad.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FCA5A5';
    ctx.font = "bold 9.5px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText('ARENA SPAWN PAD', spPad.x, spPad.y + spPad.r + 16);

    // 1F / B1 / B2 Acoustic Floor Strips
    for (let i = 0; i < DEV_ACOUSTIC_STRIPS.length; i++) {
      const st = DEV_ACOUSTIC_STRIPS[i];
      const onStrip =
        playerX >= st.x &&
        playerX <= st.x + st.w &&
        playerY >= st.y &&
        playerY <= st.y + st.h;
      ctx.fillStyle = st.fill;
      ctx.fillRect(st.x, st.y, st.w, st.h);
      ctx.strokeStyle = onStrip ? '#F8FAFC' : st.accent;
      ctx.lineWidth = onStrip ? 3 : 1.8;
      ctx.strokeRect(st.x, st.y, st.w, st.h);
      ctx.fillStyle = onStrip ? '#F8FAFC' : st.accent;
      ctx.font = "bold 11px 'JetBrains Mono', monospace";
      ctx.textAlign = 'left';
      ctx.fillText(
        onStrip ? `● ${st.label} [ACTIVE]` : st.label,
        st.x + 12,
        st.y + 22,
      );
      ctx.fillStyle = 'rgba(226, 232, 240, 0.8)';
      ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
      ctx.fillText(st.sub, st.x + 12, st.y + st.h - 12);
    }

    // [C] Stealth Detection Radius Reference Circles
    const sr = DEV_ARENA_STEALTH_REF;
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(sr.x, sr.y, sr.sprintRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(sr.x, sr.y, sr.stealthRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#22D3EE';
    ctx.font = "bold 9px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText('[C] STEALTH RADIUS (110PX)', sr.x, sr.y - 6);
    ctx.fillStyle = '#F59E0B';
    ctx.font = "bold 8px 'JetBrains Mono', monospace";
    ctx.fillText('SPRINT NOISE (190PX)', sr.x, sr.y + 12);

    drawDoorDestinationBanner(ctx, 92, 410, '<- DEV-01', '#22D3EE');
    if (DEV_COMMENTARY_BEACONS[1]) {
      drawBeaconMarker(
        ctx,
        DEV_COMMENTARY_BEACONS[1],
        timeSec,
        playerX,
        playerY,
        opts,
      );
    }
    if (DEV_RETRO_RELAYS[1]) {
      drawRetroAudioRelayMarker(
        ctx,
        DEV_RETRO_RELAYS[1],
        timeSec,
        playerX,
        playerY,
        opts,
      );
    }
    ctx.restore();
    return;
  }

  // ===========================================================================
  // DEV-04 // ARCHIVE STAGE OVERLAY
  // ===========================================================================
  if (roomId === 'dev_stage') {
    drawRoomHeaderBanner(
      ctx,
      1180,
      'DEV-04 // ARCHIVE STAGE — CAST, VOX CONSOLES & 12 ENDINGS',
      '5 CAST PEDESTALS · MRLUKE1618 · ENDING PREVIEWS · VOX & CRADLE ADVISORY TEST',
      '#22D3EE',
    );

    // 5 Cast Showcase Pedestal Rings
    for (let i = 0; i < DEV_BAY3_CAST_SHOWCASE.length; i++) {
      const ped = DEV_BAY3_CAST_SHOWCASE[i];
      const pDist = Math.hypot(playerX - ped.x, playerY - ped.y);
      const active = pDist <= 78;
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * 3.8 + i * 0.8);
      ctx.fillStyle = active
        ? ped.tone === 'amber'
          ? 'rgba(245, 158, 11, 0.24)'
          : 'rgba(34, 211, 238, 0.24)'
        : 'rgba(12, 18, 28, 0.78)';
      ctx.strokeStyle = active
        ? '#F8FAFC'
        : ped.tone === 'amber'
          ? `rgba(245, 158, 11, ${0.55 + pulse * 0.35})`
          : `rgba(34, 211, 238, ${0.55 + pulse * 0.35})`;
      ctx.lineWidth = active ? 2.4 : 1.7;
      ctx.beginPath();
      ctx.ellipse(ped.x, ped.y, 33, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // MrLuke1618 Cameo Pad
    const devX = DEV_MRLUKE_CAMEO_POS.x;
    const devY = DEV_MRLUKE_CAMEO_POS.y;
    const devDist = Math.hypot(playerX - devX, playerY - devY);
    ctx.fillStyle =
      devDist <= 82 ? 'rgba(34, 211, 238, 0.22)' : 'rgba(15, 23, 42, 0.65)';
    ctx.strokeStyle = devDist <= 82 ? '#F8FAFC' : 'rgba(34, 211, 238, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(devX - 44, devY - 34, 88, 56, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#22D3EE';
    ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText('MRLUKE [E]', devX, devY + 17);

    // Interactive Ending Preview & Voice-Over Console Labels
    ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillStyle = '#22D3EE';
    ctx.fillText('12-ENDING DRAWER [E]', 260, 514);
    ctx.fillStyle = '#F59E0B';
    ctx.fillText('END 10: SHIBA [E]', 430, 514);
    ctx.fillText('END 11: SITE 99 [E]', 600, 514);
    ctx.fillStyle = '#EF4444';
    ctx.fillText('END 12: COFFEE [E]', 770, 514);

    ctx.fillStyle = '#F59E0B';
    ctx.fillText('VOX: HALE [E]', 300, 660);
    ctx.fillStyle = '#67E8F9';
    ctx.fillText('VOX: ELENA [E]', 500, 660);
    ctx.fillStyle = '#FFF3B0';
    ctx.fillText('VOX: VANCE [E]', 700, 660);
    ctx.fillStyle = '#22D3EE';
    ctx.fillText('CRADLE ADVISORY TEST [E]', 940, 590);

    drawDoorDestinationBanner(ctx, 590, 52, 'DEV-01 ^', '#22D3EE');
    if (DEV_COMMENTARY_BEACONS[3]) {
      drawBeaconMarker(
        ctx,
        DEV_COMMENTARY_BEACONS[3],
        timeSec,
        playerX,
        playerY,
        opts,
      );
    }
    if (DEV_RETRO_RELAYS[2]) {
      drawRetroAudioRelayMarker(
        ctx,
        DEV_RETRO_RELAYS[2],
        timeSec,
        playerX,
        playerY,
        opts,
      );
    }
    ctx.restore();
    return;
  }

  // ===========================================================================
  // DEV-87 // SECTOR-87 DISCO STAGE OVERLAY
  // ===========================================================================
  if (roomId === 'dev_87') {
    drawRoomHeaderBanner(
      ctx,
      1200,
      'DEV-87 // SECTOR-87 DISCO STAGE — SECTOR-09 MIDNIGHT GROOVE (19.87 MHz • 118 BPM)',
      'VIP BALCONY: OVERLORD HALE & CHIEF DIRECTOR SHIBA · [M] MUTE · [ESC / S DOOR] RETURN',
      '#22D3EE',
    );

    // Open Raised VIP Lounge Balcony (`y: 66..164`) with glowing cyan/gold edge trim
    const vb = DEV_87_VIP_BALCONY_BOUNDS;
    ctx.fillStyle = 'rgba(26, 20, 52, 0.72)';
    ctx.fillRect(vb.x, vb.y, vb.w, vb.h);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(vb.x, vb.y, vb.w, vb.h);

    // Cozy Left Bar Counter & Velvet Booths (`x: 36..118, y: 240..540`)
    const lb = DEV_87_LEFT_BAR_BOUNDS;
    ctx.fillStyle = 'rgba(44, 16, 46, 0.72)';
    ctx.fillRect(lb.x, lb.y, lb.w, lb.h);
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(lb.x, lb.y, lb.w, lb.h);
    ctx.fillStyle = '#EC4899';
    ctx.font = "bold 8px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText('LOUNGE BAR', lb.x + lb.w * 0.5, lb.y - 8);

    // Cozy Right Velvet Lounge Booths (`x: 1082..1164, y: 240..540`)
    const rb = DEV_87_RIGHT_LOUNGE_BOUNDS;
    ctx.fillStyle = 'rgba(26, 18, 52, 0.72)';
    ctx.fillRect(rb.x, rb.y, rb.w, rb.h);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(rb.x, rb.y, rb.w, rb.h);
    ctx.fillStyle = '#22D3EE';
    ctx.fillText('VELVET BOOTHS', rb.x + rb.w * 0.5, rb.y - 8);

    // Checkered Neon Dance Floor (`x: 240..960, y: 230..610`)
    const df = DEV_87_DANCE_FLOOR_BOUNDS;
    const cols = 12;
    const rows = 6;
    const tileW = df.w / cols;
    const tileH = df.h / rows;
    const beatPulse = 0.5 + 0.5 * Math.sin(timeSec * ((118 / 60) * Math.PI * 2));

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isEven = (r + c) % 2 === 0;
        const tx = df.x + c * tileW;
        const ty = df.y + r * tileH;
        const paletteCol = isEven
          ? c < cols / 2
            ? `rgba(34, 211, 238, ${0.12 + beatPulse * 0.14})`
            : `rgba(236, 72, 153, ${0.12 + beatPulse * 0.14})`
          : `rgba(245, 158, 11, ${0.08 + (1 - beatPulse) * 0.12})`;
        ctx.fillStyle = paletteCol;
        ctx.fillRect(tx + 2, ty + 2, tileW - 4, tileH - 4);
        ctx.strokeStyle = isEven
          ? 'rgba(34, 211, 238, 0.28)'
          : 'rgba(245, 158, 11, 0.22)';
        ctx.lineWidth = 1;
        ctx.strokeRect(tx + 2, ty + 2, tileW - 4, tileH - 4);
      }
    }

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(df.x, df.y, df.w, df.h);

    // Center Solo Spotlight (`(600, 420)`)
    const sp = DEV_87_SPOTLIGHT_POS;
    ctx.fillStyle = `rgba(103, 232, 249, ${0.1 + beatPulse * 0.14})`;
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, 44 + beatPulse * 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#F8FAFC';
    ctx.font = "bold 9px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText('SOLO SPOTLIGHT', sp.x, sp.y + 58);

    // Open VIP Balcony Sign (`y: 66..164`)
    ctx.fillStyle = '#F59E0B';
    ctx.font = "bold 9px 'JetBrains Mono', monospace";
    ctx.fillText('VIP BALCONY • HALE & DIR. SHIBA [E / M]', 600, 182);

    drawDoorDestinationBanner(ctx, 600, 700, 'v DEV-01 • HUB', '#22D3EE');
    ctx.restore();
  }
}

export interface DevDebugOverlayParams {
  showAiDebug: boolean;
  showHitboxes: boolean;
  room: RoomDefinition;
  activeObstacles: RectObstacle[];
  crates: BreakableCrate[];
  husks: BioHuskEntity[];
  bossRuntime?: BossEncounterRuntime;
  playerX: number;
  playerY: number;
  playerRadius: number;
  tokenManager: AttackTokenManager;
  partnerActive: boolean;
  partnerX: number;
  partnerY: number;
  segments: Segment2D[];
  segCount: number;
  camX: number;
  camY: number;
  zoom: number;
  canvasWidth: number;
  canvasHeight: number;
}

export function drawDevSandboxDebugOverlays(
  ctx: CanvasRenderingContext2D,
  params: DevDebugOverlayParams,
): void {
  if (!ctx || !params) return;
  const {
    showAiDebug,
    showHitboxes,
    room,
    activeObstacles,
    crates,
    husks,
    bossRuntime,
    playerX,
    playerY,
    playerRadius,
    tokenManager,
    partnerActive,
    partnerX,
    partnerY,
    segments,
    segCount,
    camX,
    camY,
    zoom,
  } = params;

  if (!showAiDebug && !showHitboxes) return;
  if (!room) return;

  const obsList = Array.isArray(activeObstacles)
    ? activeObstacles
    : Array.isArray(room.obstacles)
      ? room.obstacles
      : [];
  const crateList = Array.isArray(crates) ? crates : [];
  const huskList = Array.isArray(husks) ? husks : [];
  const doorList = Array.isArray(room.doors) ? room.doors : [];
  const segList = Array.isArray(segments) ? segments : [];
  const safeSegCount = Math.max(
    0,
    Math.min(Number.isFinite(segCount) ? segCount : 0, segList.length),
  );
  const safeZoom = Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
  const safeCamX = Number.isFinite(camX) ? camX : 0;
  const safeCamY = Number.isFinite(camY) ? camY : 0;
  const safePlayerX = Number.isFinite(playerX) ? playerX : 0;
  const safePlayerY = Number.isFinite(playerY) ? playerY : 0;
  const safePlayerRadius = Math.max(
    1,
    Number.isFinite(playerRadius) ? playerRadius : 18,
  );
  const flankRadius = Math.max(1, FLANK_RADII_CANDIDATES?.[0] ?? 76);

  ctx.save();
  ctx.scale(safeZoom, safeZoom);
  ctx.translate(-safeCamX, -safeCamY);

  // 1. AI FLANKING RING & TELEGRAPH DEBUG
  if (showAiDebug) {
    const drawFlankRing = (cx: number, cy: number, color: string) => {
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.28)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, flankRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let i = 0; i < FLANK_SLOT_COUNT; i++) {
        const ang = (i * Math.PI) / 4;
        const r = FLANK_RADII_CANDIDATES[0];
        const sx = cx + Math.cos(ang) * r;
        const sy = cy + Math.sin(ang) * r;
        const rayDist = castSingleRay(cx, cy, ang, r, segList, safeSegCount);
        const clear = rayDist >= r - 10;

        ctx.fillStyle = clear
          ? 'rgba(46, 196, 182, 0.28)'
          : 'rgba(217, 4, 41, 0.28)';
        ctx.strokeStyle = clear ? color : '#D90429';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#E2E8F0';
        ctx.font = "bold 8px 'Share Tech Mono', monospace";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(i), sx, sy);
      }
    };

    drawFlankRing(safePlayerX, safePlayerY, '#2EC4B6');
    if (partnerActive) {
      drawFlankRing(partnerX, partnerY, '#67E8F9');
    }

    for (let i = 0; i < huskList.length; i++) {
      const h = huskList[i];
      if (!h || h.roomId !== room.id || h.state === 'DEAD') continue;

      const hasToken = Boolean(tokenManager?.hasToken?.(h.id));
      const targetIsPartner = h.flankTargetKind === 'partner' && partnerActive;
      const baseCx = targetIsPartner ? partnerX : safePlayerX;
      const baseCy = targetIsPartner ? partnerY : safePlayerY;

      if (h.flankSlotIndex !== undefined && h.state === 'CHASE') {
        const slotAng = (h.flankSlotIndex * Math.PI) / 4;
        const slotX = baseCx + Math.cos(slotAng) * flankRadius;
        const slotY = baseCy + Math.sin(slotAng) * flankRadius;
        ctx.strokeStyle = hasToken
          ? 'rgba(239, 68, 68, 0.85)'
          : 'rgba(34, 211, 238, 0.55)';
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = hasToken ? 2.0 : 1.4;
        ctx.beginPath();
        ctx.moveTo(h.x, h.y);
        ctx.lineTo(slotX, slotY);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (
        h.state === 'INVESTIGATE' &&
        h.investigateX !== undefined &&
        h.investigateY !== undefined
      ) {
        ctx.strokeStyle = '#F59E0B';
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(h.x, h.y);
        ctx.lineTo(h.investigateX, h.investigateY);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }

  // 1b. [G] 300px Acoustic Lure Rings & Live Enemy Timers
  if (showHitboxes || showAiDebug) {
    const activeEvs = acousticDirector.getActiveEvents() ?? [];
    let hasActiveDecoyEv = false;
    for (let i = 0; i < activeEvs.length; i++) {
      const ev = activeEvs[i];
      if (!ev || !ev.active || ev.roomId !== room.id) continue;
      if (ev.sourceType === 'DECOY') hasActiveDecoyEv = true;
      ctx.strokeStyle =
        ev.sourceType === 'DECOY'
          ? 'rgba(245, 158, 11, 0.85)'
          : ev.priority === 'CRITICAL'
            ? 'rgba(34, 211, 238, 0.65)'
            : 'rgba(245, 158, 11, 0.5)';
      ctx.setLineDash([8, 5]);
      ctx.lineWidth = ev.sourceType === 'DECOY' ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.arc(ev.x, ev.y, Math.max(0, ev.radius), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      if (ev.sourceType === 'DECOY') {
        ctx.fillStyle = '#F59E0B';
        ctx.font = "bold 9px 'JetBrains Mono', monospace";
        ctx.textAlign = 'center';
        ctx.fillText(
          `[G] LURE ${Math.round(ev.radius)}PX (${ev.remainingSec.toFixed(1)}s)`,
          ev.x,
          ev.y - ev.radius - 8,
        );
      }
    }

    if (showHitboxes && !hasActiveDecoyEv) {
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.28)';
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(safePlayerX, safePlayerY, 300, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.72)';
      ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText('[G] 300PX LURE RADIUS', safePlayerX, safePlayerY - 306);
    }

    for (let i = 0; i < huskList.length; i++) {
      const h = huskList[i];
      if (!h || h.roomId !== room.id || h.state === 'DEAD') continue;

      const hasToken = Boolean(tokenManager?.hasToken?.(h.id));
      const ha = h.hyperArmorTimer ?? 0;
      const ni = h.shockImmunityTimer ?? 0;
      const frz = h.frozenTimer ?? 0;
      const ch = h.chillMeter ?? 0;
      const bld = h.bleedTimer ?? 0;

      const stateLine = showAiDebug
        ? `${h.state}${h.flankSlotIndex !== undefined ? ` S${h.flankSlotIndex}` : ''}${hasToken ? ' [TOKEN]' : ''}`
        : h.state;
      const statusParts: string[] = [];
      if (ha > 0) statusParts.push(`HA:${ha.toFixed(1)}s`);
      if (ni > 0) statusParts.push(`NI:${ni.toFixed(1)}s`);
      if (frz > 0) statusParts.push(`FRZ:${frz.toFixed(1)}s`);
      else if (ch > 0) statusParts.push(`CHILL:${Math.round(ch)}%`);
      if (bld > 0) statusParts.push(`BLD:${bld.toFixed(1)}s`);

      const topLabel =
        statusParts.length > 0
          ? `${stateLine} | ${statusParts.join(' ')}`
          : stateLine;
      ctx.font = "bold 9px 'JetBrains Mono', monospace";
      const tw = ctx.measureText(topLabel).width + 12;
      const borderCol =
        ha > 0
          ? '#EF4444'
          : ni > 0
            ? '#F59E0B'
            : frz > 0 || ch > 0
              ? '#22D3EE'
              : hasToken
                ? '#EF4444'
                : '#22D3EE';
      ctx.fillStyle = 'rgba(12, 18, 28, 0.92)';
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 1.4;
      ctx.fillRect(h.x - tw * 0.5, h.y - 76, tw, 16);
      ctx.strokeRect(h.x - tw * 0.5, h.y - 76, tw, 16);
      ctx.fillStyle = '#F8FAFC';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(topLabel, h.x, h.y - 68);
    }

    if (
      bossRuntime?.apex.active &&
      !bossRuntime.apex.defeated &&
      (isDevSandboxRoom(room.id) || room.id === 'b2_elevator')
    ) {
      const ap = bossRuntime.apex;
      const apHa = ap.hyperArmorTimer ?? 0;
      const apNi = ap.shockImmunityTimer ?? 0;
      const apParts: string[] = [ap.mode];
      if (apHa > 0) apParts.push(`HA:${apHa.toFixed(1)}s`);
      if (apNi > 0) apParts.push(`NI:${apNi.toFixed(1)}s`);
      const apLabel = `APEX | ${apParts.join(' ')}`;
      ctx.font = "bold 9.5px 'JetBrains Mono', monospace";
      const aw = ctx.measureText(apLabel).width + 14;
      ctx.fillStyle = 'rgba(12, 18, 28, 0.94)';
      ctx.strokeStyle =
        apHa > 0 ? '#EF4444' : apNi > 0 ? '#F59E0B' : '#22D3EE';
      ctx.lineWidth = 1.5;
      ctx.fillRect(ap.x - aw * 0.5, ap.y - 114, aw, 18);
      ctx.strokeRect(ap.x - aw * 0.5, ap.y - 114, aw, 18);
      ctx.fillStyle = '#F8FAFC';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(apLabel, ap.x, ap.y - 105);
    }
  }

  // 2. HITBOX OVERLAY
  if (showHitboxes) {
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(safePlayerX, safePlayerY, safePlayerRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 243, 176, 0.28)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(
      safePlayerX,
      safePlayerY,
      Math.max(0, getConfig('interactRadius') + INTERACT_RADIUS_PAD),
      0,
      Math.PI * 2,
    );
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < obsList.length; i++) {
      const o = obsList[i];
      if (!o) continue;
      const floorArch = isFloorLevelObstacle(o);
      const pb = getPaddedPropBox(o.x, o.y, o.w, o.h, room, floorArch, 1);
      ctx.strokeStyle = 'rgba(244, 162, 97, 0.75)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(o.x, o.y, o.w, o.h);
      ctx.strokeStyle = 'rgba(217, 4, 41, 0.55)';
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(pb.x, pb.y, pb.w, pb.h);
      ctx.setLineDash([]);
    }

    for (let i = 0; i < crateList.length; i++) {
      const c = crateList[i];
      if (!c || c.broken || c.roomId !== room.id) continue;
      const pb = getPaddedPropBox(c.x, c.y, c.w, c.h, room, false, 1);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(c.x, c.y, c.w, c.h);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
      ctx.strokeRect(pb.x, pb.y, pb.w, pb.h);
    }

    for (let i = 0; i < doorList.length; i++) {
      const d = doorList[i];
      if (!d) continue;
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(
        d.x - DOOR_TRIGGER_EXPAND,
        d.y - DOOR_TRIGGER_EXPAND,
        d.w + DOOR_TRIGGER_EXPAND * 2,
        d.h + DOOR_TRIGGER_EXPAND * 2,
      );
    }

    const huskR = Math.max(1, getConfig('huskRadius'));
    for (let i = 0; i < huskList.length; i++) {
      const h = huskList[i];
      if (!h || h.roomId !== room.id || h.state === 'DEAD') continue;
      ctx.strokeStyle = '#FF4D6D';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(h.x, h.y, huskR, 0, Math.PI * 2);
      ctx.stroke();

      const chestLift =
        h.variant === 'blind_crawler'
          ? 20
          : h.variant === 'bio_warden'
            ? 48
            : 36;
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(h.x, h.y - chestLift, huskR + 1, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (
      bossRuntime?.apex.active &&
      !bossRuntime.apex.defeated &&
      (isDevSandboxRoom(room.id) || room.id === 'b2_elevator')
    ) {
      const ap = bossRuntime.apex;
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(ap.x, ap.y, 40, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ap.x, ap.y - 60, 40, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (partnerActive) {
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(partnerX, partnerY, 18, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.restore();

  if (showAiDebug && tokenManager) {
    ctx.save();
    const txt = `AI DEBUG // ACTIVE ATTACK TOKENS: ${tokenManager.getActiveCount()} / ${tokenManager.getMaxTokens()} • REACQUIRE CD: ${tokenManager.getGlobalCooldown().toFixed(2)}s`;
    ctx.font = "bold 11px 'Share Tech Mono', monospace";
    const tw = ctx.measureText(txt).width + 24;
    const safeCanvasW = Number.isFinite(params.canvasWidth)
      ? params.canvasWidth
      : 1600;
    const bx = Math.round((safeCanvasW - tw) * 0.5);
    const by = 52;
    ctx.fillStyle = 'rgba(7, 11, 18, 0.9)';
    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, tw, 24, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#67E8F9';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, params.canvasWidth * 0.5, by + 12.5);
    ctx.restore();
  }
}
