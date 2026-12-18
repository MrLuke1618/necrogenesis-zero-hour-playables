import {
  BallisticDummyTarget,
  OperativeId,
  RoomDefinition,
} from './types';

export type TrainingStepId =
  | 'MOVE_SPRINT'
  | 'OPTICS_CONES'
  | 'STEALTH_CROUCH'
  | 'AIM_FOCUS_FIRE'
  | 'RELOAD_AMMO'
  | 'VATS_PRECISION'
  | 'MELEE_STUN'
  | 'THROWABLE_DECOY'
  | 'WEAPON_WHEEL'
  | 'BIO_HEAL_RIG'
  | 'CONSOLE_CRT'
  | 'COMPLETE';

export interface TrainingStepSpec {
  id: TrainingStepId;
  index: number;
  title: string;
  keyHint: string;
  instruction: string;
  voLine: string;
  operativeTipVance: string;
  operativeTipElena: string;
  waypoint: {x: number; y: number; color: string} | null;
}

export interface TrainingRuntimeState {
  active: boolean;
  stepIndex: number;
  sprintTimerSec: number;
  reachedPad: boolean;
  toggledFlashlight: boolean;
  aimedAtSensorSec: number;
  crouchedStealth: boolean;
  reachedStealthPad: boolean;
  focusedAndHitTarget: boolean;
  reloadedWeapon: boolean;
  usedAmmoCrate: boolean;
  usedVatsShot: boolean;
  swappedToMelee: boolean;
  hitMeleeDummy: boolean;
  threwThrowable: boolean;
  openedWeaponWheelOrSwapped: boolean;
  healedSelf: boolean;
  openedRigInventory: boolean;
  usedCrtTerminal: boolean;
  prevHp: number;
  prevMag: number;
  prevWeapon: string;
  prevFlashlightOn: boolean;
  completedAtSec: number | null;
}

export const TRAINING_SPAWN = {
  x: 185,
  y: 600,
  angle: 0,
} as const;

export const TRAINING_WAYPOINTS = {
  operativePod: {x: 185, y: 420, color: '#38BDF8'},
  sprintPad: {x: 450, y: 600, color: '#22D3EE'},
  opticalSensor: {x: 870, y: 205, color: '#22D3EE'},
  stealthPad: {x: 540, y: 950, color: '#A78BFA'},
  ballisticDummy: {x: 1320, y: 310, color: '#F59E0B'},
  armoredDummy: {x: 1320, y: 470, color: '#F59E0B'},
  ammoCrate: {x: 940, y: 510, color: '#22D3EE'},
  meleeDummy: {x: 1120, y: 830, color: '#EF4444'},
  throwableZone: {x: 1360, y: 950, color: '#F97316'},
  medStation: {x: 1840, y: 800, color: '#10B981'},
  crtTerminal: {x: 1840, y: 245, color: '#22D3EE'},
} as const;

export const OPERATIVE_TRAINING_PROFILE: Record<
  OperativeId,
  {
    callsign: string;
    strengths: string;
    weaknesses: string;
    introVo: string;
  }
> = {
  vance: {
    callsign: 'MARCUS VANCE',
    strengths:
      'Strengths: 105 Max HP, precision laser optics, higher firearm DMG, 3 Quick Slots, generous reserve ammo.',
    weaknesses:
      'Tradeoffs: Directional flashlight leaves rear flanks dark and footsteps alert nearby husks unless crouching.',
    introVo:
      'Marcus Vance active. Strong ballistic precision, 105 vitality, and directional shoulder optics, though flanks stay dark.',
  },
  elena: {
    callsign: 'DR. ELENA ROSTOVA',
    strengths:
      'Strengths: 360 degree lighter stealth, Stun Baton 1.8s shock overload, 8 slot pack, plus 25 percent Herb heal.',
    weaknesses:
      'Tradeoffs: 85 Max HP, scarce half reserve ammo, minus 15 percent firearm DMG, and 2 Quick Slots initially.',
    introVo:
      'Doctor Elena Rostova active. 360 degree lighter stealth and Stun Baton shock overload, balanced by scarce ammo and 85 vitality.',
  },
};

export const TRAINING_STEPS: readonly TrainingStepSpec[] = [
  {
    id: 'MOVE_SPRINT',
    index: 0,
    title: 'MOVE AND SPRINT',
    keyHint: 'WASD + SHIFT',
    instruction:
      'Hold Shift and move onto the cyan floor pad to calibrate your sprint speed.',
    voLine:
      'Move with W A S D and hold Shift to sprint onto the cyan calibration pad.',
    operativeTipVance:
      'Sprinting drains stamina. Watch your green bar during long runs.',
    operativeTipElena:
      'Elena moves quickly, but save stamina for dodging enemies.',
    waypoint: TRAINING_WAYPOINTS.sprintPad,
  },
  {
    id: 'OPTICS_CONES',
    index: 1,
    title: 'LIGHT AND AIMING',
    keyHint: 'F + AIM',
    instruction:
      'Press F to turn your light on and shine it toward the north sensor.',
    voLine:
      'Press F to toggle your light and aim toward the north optical sensor.',
    operativeTipVance:
      'Vance uses a shoulder flashlight with a bright beam straight ahead.',
    operativeTipElena:
      'Elena carries a small lighter that glows all around her quietly.',
    waypoint: TRAINING_WAYPOINTS.opticalSensor,
  },
  {
    id: 'STEALTH_CROUCH',
    index: 2,
    title: 'QUIET STEALTH',
    keyHint: 'C',
    instruction:
      'Press C to crouch and walk quietly onto the purple sensor pad.',
    voLine:
      'Press C to crouch and walk quietly onto the purple floor pad.',
    operativeTipVance:
      'Crouching lowers your footstep noise near blind enemies.',
    operativeTipElena:
      'Crouching with your lighter makes you much harder to spot.',
    waypoint: TRAINING_WAYPOINTS.stealthPad,
  },
  {
    id: 'AIM_FOCUS_FIRE',
    index: 3,
    title: 'FOCUS AND SHOOT',
    keyHint: 'RMB + LMB',
    instruction:
      'Hold Right Mouse or Space to aim carefully, then shoot the target.',
    voLine:
      'Hold Right Mouse or Space to steady your aim, then shoot the target.',
    operativeTipVance:
      'Focusing tightens your shots for stronger damage.',
    operativeTipElena:
      'Steady your aim first so you never waste scarce bullets.',
    waypoint: TRAINING_WAYPOINTS.ballisticDummy,
  },
  {
    id: 'RELOAD_AMMO',
    index: 4,
    title: 'RELOAD AND RESTOCK',
    keyHint: 'R + E',
    instruction:
      'Press R to reload your gun, then walk up and press E at the Ammo Crate.',
    voLine:
      'Press R to reload, then restock at the ammo crate.',
    operativeTipVance:
      'Vance reloads fast and carries plenty of extra bullets.',
    operativeTipElena:
      'Elena carries less reserve ammo, so watch every shot.',
    waypoint: TRAINING_WAYPOINTS.ammoCrate,
  },
  {
    id: 'VATS_PRECISION',
    index: 5,
    title: 'PRECISION TARGETING',
    keyHint: 'V',
    instruction:
      'Press V near the Armored Target to slow time, pick a body zone, and shoot.',
    voLine:
      'Press V to slow time, select a weak spot, and hit the armored target.',
    operativeTipVance:
      'Target head or chest shots to break heavy armor fast.',
    operativeTipElena:
      'Aim for the legs to slow down tough enemies.',
    waypoint: TRAINING_WAYPOINTS.armoredDummy,
  },
  {
    id: 'MELEE_STUN',
    index: 6,
    title: 'MELEE ATTACK',
    keyHint: 'Q + LMB',
    instruction:
      'Press Q to switch to melee and strike the dummy in the south cage.',
    voLine:
      'Press Q for your melee weapon and hit the dummy in the south cage.',
    operativeTipVance:
      'Use your knife to finish off weakened enemies and save ammo.',
    operativeTipElena:
      'Elena carries a stun baton that shocks enemies in place.',
    waypoint: TRAINING_WAYPOINTS.meleeDummy,
  },
  {
    id: 'THROWABLE_DECOY',
    index: 7,
    title: 'THROW ITEMS',
    keyHint: 'G',
    instruction:
      'Aim into the yellow hazard bay and press G to throw a flashbang.',
    voLine:
      'Aim at the hazard bay and press G to throw your item.',
    operativeTipVance:
      'Flashbangs and grenades clear crowded hallways quickly.',
    operativeTipElena:
      'Throwables distract dangerous monsters away from doors.',
    waypoint: TRAINING_WAYPOINTS.throwableZone,
  },
  {
    id: 'WEAPON_WHEEL',
    index: 8,
    title: 'SWITCH WEAPONS',
    keyHint: '1 2 3 OR TAB',
    instruction:
      'Press 1, 2, or 3 (or Tab) to switch between your carried weapons.',
    voLine:
      'Press number keys or Tab to switch your active weapon.',
    operativeTipVance:
      'Vance starts with three fast weapon slots ready.',
    operativeTipElena:
      'Elena starts with two weapon slots and a larger item bag.',
    waypoint: null,
  },
  {
    id: 'BIO_HEAL_RIG',
    index: 9,
    title: 'HEAL AND BAG',
    keyHint: 'H + I',
    instruction:
      'Press H to use a green herb, and press I to inspect your Inventory Bag.',
    voLine:
      'Press H to heal your health, then press I to open your bag.',
    operativeTipVance:
      'Combine green and red herbs inside your bag for a full heal.',
    operativeTipElena:
      'Herbs heal Elena 25 percent more health than usual.',
    waypoint: TRAINING_WAYPOINTS.medStation,
  },
  {
    id: 'CONSOLE_CRT',
    index: 10,
    title: 'SAVE TERMINAL',
    keyHint: 'E',
    instruction:
      'Walk up to the northeast computer desk and press E to finish training.',
    voLine:
      'Final drill. Walk to the computer desk and press E to finish.',
    operativeTipVance:
      'Use save terminals inside safe rooms to keep your progress.',
    operativeTipElena:
      'Always save at a terminal before entering boss rooms.',
    waypoint: TRAINING_WAYPOINTS.crtTerminal,
  },
  {
    id: 'COMPLETE',
    index: 11,
    title: 'TRAINING COMPLETE',
    keyHint: 'DONE',
    instruction:
      'All 11 drills finished. Switch characters to test their gear or start the story.',
    voLine:
      'All eleven drills finished. Ready for your mission.',
    operativeTipVance:
      'Marcus Vance is ready for deployment.',
    operativeTipElena:
      'Dr. Elena is ready for deployment.',
    waypoint: null,
  },
] as const;

export function getTrainingStepDef(
  stepIndex: number,
  operativeId: OperativeId,
): TrainingStepSpec & {activeOperativeTip: string} {
  const clamped = Math.max(0, Math.min(TRAINING_STEPS.length - 1, stepIndex));
  const step = TRAINING_STEPS[clamped];
  return {
    ...step,
    activeOperativeTip:
      operativeId === 'elena' ? step.operativeTipElena : step.operativeTipVance,
  };
}

export function isTrainingAreaRoom(roomId?: string | null): boolean {
  return roomId === 'training_range';
}

export function createInitialTrainingState(): TrainingRuntimeState {
  return {
    active: true,
    stepIndex: 0,
    sprintTimerSec: 0,
    reachedPad: false,
    toggledFlashlight: false,
    aimedAtSensorSec: 0,
    crouchedStealth: false,
    reachedStealthPad: false,
    focusedAndHitTarget: false,
    reloadedWeapon: false,
    usedAmmoCrate: false,
    usedVatsShot: false,
    swappedToMelee: false,
    hitMeleeDummy: false,
    threwThrowable: false,
    openedWeaponWheelOrSwapped: false,
    healedSelf: false,
    openedRigInventory: false,
    usedCrtTerminal: false,
    prevHp: 100,
    prevMag: 15,
    prevWeapon: 'pistol_9mm',
    prevFlashlightOn: true,
    completedAtSec: null,
  };
}

export function createTrainingBallisticDummies(): BallisticDummyTarget[] {
  return [
    {
      id: 'training_ballistic_dummy',
      label: 'BALLISTIC TARGET',
      subLabel: 'FOCUS FIRE CALIBRATION',
      x: TRAINING_WAYPOINTS.ballisticDummy.x,
      y: TRAINING_WAYPOINTS.ballisticDummy.y,
      armoredFront: false,
      hitFlashTimer: 0,
      lastHitDmg: 0,
      totalDamageTaken: 0,
    },
    {
      id: 'training_armored_dummy',
      label: 'ARMORED WARDEN TARGET',
      subLabel: 'V.A.T.S. WEAKSPOT TEST',
      x: TRAINING_WAYPOINTS.armoredDummy.x,
      y: TRAINING_WAYPOINTS.armoredDummy.y,
      armoredFront: true,
      hitFlashTimer: 0,
      lastHitDmg: 0,
      totalDamageTaken: 0,
    },
  ];
}

export const TRAINING_RANGE_ROOM: RoomDefinition = {
  id: 'training_range',
  floor: 'S00',
  code: 'TR 00',
  name: 'PROVING RANGE',
  isSafeRoom: true,
  width: 2200,
  height: 1200,
  ambientDarkness: 0.42,
  floorTint: '#0A1019',
  obstacles: [
    // Zone A: Operative Switch Pod & Stealth Baffle Walls
    {
      id: 'tr_operative_pod',
      x: 147,
      y: 365,
      w: 76,
      h: 48,
      kind: 'terminal',
      blocksLight: false,
      solid: true,
      label: 'OPERATIVE SWITCH POD [E]',
    },
    {
      id: 'tr_stealth_baffle_w',
      x: 280,
      y: 780,
      w: 190,
      h: 34,
      kind: 'railing_barrier',
      blocksLight: true,
      solid: true,
      label: 'ACOUSTIC STEALTH WALL',
    },
    {
      id: 'tr_stealth_baffle_s',
      x: 280,
      y: 1060,
      w: 290,
      h: 34,
      kind: 'railing_barrier',
      blocksLight: true,
      solid: true,
      label: 'ACOUSTIC STEALTH WALL',
    },
    // Zone B: Optical Sensor Pillars, Firing Benches & Ammo Crate
    {
      id: 'tr_sensor_pillar_w',
      x: 760,
      y: 270,
      w: 54,
      h: 54,
      kind: 'pillar',
      blocksLight: true,
      solid: true,
      label: 'OPTICAL BAFFLE W',
    },
    {
      id: 'tr_sensor_pillar_e',
      x: 926,
      y: 270,
      w: 54,
      h: 54,
      kind: 'pillar',
      blocksLight: true,
      solid: true,
      label: 'OPTICAL BAFFLE E',
    },
    {
      id: 'tr_optical_sensor_console',
      x: 832,
      y: 112,
      w: 76,
      h: 46,
      kind: 'console_island',
      blocksLight: false,
      solid: true,
      label: 'OPTICAL CALIBRATION SENSOR',
    },
    {
      id: 'tr_firing_bench_n',
      x: 1090,
      y: 260,
      w: 24,
      h: 110,
      kind: 'railing_barrier',
      blocksLight: false,
      solid: true,
      label: 'BALLISTIC FIRING BENCH',
    },
    {
      id: 'tr_firing_bench_s',
      x: 1090,
      y: 410,
      w: 24,
      h: 110,
      kind: 'railing_barrier',
      blocksLight: false,
      solid: true,
      label: 'BALLISTIC FIRING BENCH',
    },
    {
      id: 'tr_ammo_crate',
      x: 898,
      y: 488,
      w: 84,
      h: 46,
      kind: 'crate_stack',
      blocksLight: false,
      solid: true,
      label: 'UNLIMITED AMMO CRATE [E]',
    },
    // Zone C: CQB Containment Cage & Throwable Hazard Crates
    {
      id: 'tr_melee_cage_n',
      x: 1020,
      y: 675,
      w: 200,
      h: 36,
      kind: 'armory_cage',
      blocksLight: false,
      solid: true,
      label: 'CQB CONTAINMENT CAGE',
    },
    {
      id: 'tr_throwable_crates',
      x: 1320,
      y: 1015,
      w: 84,
      h: 46,
      kind: 'crate_stack',
      blocksLight: true,
      solid: true,
      label: 'ORDNANCE TEST CRATES',
    },
    // Zone D: Bio-Med Triage & Northeast CRT Diagnostics
    {
      id: 'tr_med_station_desk',
      x: 1780,
      y: 860,
      w: 120,
      h: 48,
      kind: 'gurney_divider',
      blocksLight: false,
      solid: true,
      label: 'BIO-TRIAGE STATION [E]',
    },
    {
      id: 'tr_server_rack_w',
      x: 1710,
      y: 112,
      w: 62,
      h: 44,
      kind: 'server_rack',
      blocksLight: true,
      solid: true,
      label: 'DIAGNOSTIC SERVER',
    },
    {
      id: 'tr_crt_terminal_obs',
      x: 1802,
      y: 132,
      w: 76,
      h: 48,
      kind: 'terminal',
      blocksLight: false,
      solid: true,
      label: 'CRT DIAGNOSTIC TERMINAL [E]',
    },
    {
      id: 'tr_server_rack_e',
      x: 1906,
      y: 112,
      w: 62,
      h: 44,
      kind: 'server_rack',
      blocksLight: true,
      solid: true,
      label: 'DIAGNOSTIC SERVER',
    },
  ],
  doors: [],
  hotspots: [
    {
      id: 'hs_tr_operative_pod',
      x: 185,
      y: 415,
      radius: 82,
      title: 'OPERATIVE SWITCH POD',
      speaker: 'SYSTEM',
      logText: 'Switched operative kit between Marcus Vance and Dr. Elena Rostova.',
      interactiveKind: 'hotspot',
    },
    {
      id: 'hs_tr_ammo_crate',
      x: 940,
      y: 510,
      radius: 80,
      title: 'UNLIMITED AMMO CRATE',
      speaker: 'SYSTEM',
      logText: 'Ballistic magazines restocked for current operative.',
      interactiveKind: 'dev_ammo_crate',
    },
    {
      id: 'hs_tr_med_station',
      x: 1840,
      y: 820,
      radius: 84,
      title: 'BIO-TRIAGE DISPENSER',
      speaker: 'SYSTEM',
      logText: 'Bio-stabilizer administered. Operative vitality restored.',
      interactiveKind: 'hotspot',
    },
    {
      id: 'hs_tr_crt_terminal',
      x: 1840,
      y: 215,
      radius: 84,
      title: 'CRT DIAGNOSTIC TERMINAL',
      speaker: 'SYSTEM',
      logText: 'Containment readiness log verified. Campaign saves untouched.',
      interactiveKind: 'crt_terminal',
    },
  ],
  lights: [
    {
      x: 240,
      y: 560,
      radius: 300,
      color: '#67E8F9',
      flickerSpeed: 0.4,
      flickerPhase: 0,
      intensity: 0.56,
    },
    {
      x: 520,
      y: 940,
      radius: 260,
      color: '#67E8F9',
      flickerSpeed: 0.5,
      flickerPhase: 0.3,
      intensity: 0.46,
    },
    {
      x: 870,
      y: 195,
      radius: 195,
      color: '#67E8F9',
      flickerSpeed: 1.1,
      flickerPhase: 0.7,
      intensity: 0.25,
    },
    {
      x: 1240,
      y: 390,
      radius: 330,
      color: '#F4A261',
      flickerSpeed: 0.6,
      flickerPhase: 1.2,
      intensity: 0.52,
    },
    {
      x: 1180,
      y: 850,
      radius: 290,
      color: '#D90429',
      flickerSpeed: 0.9,
      flickerPhase: 2.1,
      intensity: 0.44,
    },
    {
      x: 1840,
      y: 810,
      radius: 250,
      color: '#2EC4B6',
      flickerSpeed: 0.3,
      flickerPhase: 0.4,
      intensity: 0.52,
    },
    {
      x: 1840,
      y: 215,
      radius: 260,
      color: '#67E8F9',
      flickerSpeed: 0.5,
      flickerPhase: 1.6,
      intensity: 0.62,
    },
  ],
  bloodTrails: [],
};
