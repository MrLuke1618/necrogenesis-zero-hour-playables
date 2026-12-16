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
      'Strengths: 100 Max HP, precision laser optics, higher firearm DMG, 3 Quick Slots, generous reserve ammo.',
    weaknesses:
      'Tradeoffs: Directional flashlight leaves rear flanks dark and footsteps alert nearby husks unless crouching.',
    introVo:
      'Marcus Vance active. Strong ballistic precision, 100 vitality, and directional shoulder optics, though flanks stay dark.',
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
    title: 'MOBILITY & SPRINT',
    keyHint: 'WASD + SHIFT',
    instruction:
      'Move with WASD and hold Shift to sprint onto the cyan Calibration Pad.',
    voLine:
      'Proving Range online. Move with W A S D and hold Shift to sprint to the cyan calibration pad.',
    operativeTipVance:
      'Vance sprints with steady shoulder light projection. Watch stamina drain during long corridor dashes.',
    operativeTipElena:
      'Elena has 85 Max HP. Sprinting burns stamina quickly, so conserve breath for evasion.',
    waypoint: TRAINING_WAYPOINTS.sprintPad,
  },
  {
    id: 'OPTICS_CONES',
    index: 1,
    title: 'OPERATIVE OPTICS',
    keyHint: 'MOUSE + F',
    instruction:
      'Press F to toggle your light source and sweep your aim over the North Optical Sensor.',
    voLine:
      'Press F to toggle your light and sweep your aim across the north optical sensor.',
    operativeTipVance:
      'Strength: Long range shoulder cone plus laser sight. Weakness: Rear flanks stay unlit behind your cone.',
    operativeTipElena:
      'Strength: 360 degree handheld lighter cuts visual detection by 25 percent with zero blind flanks.',
    waypoint: TRAINING_WAYPOINTS.opticalSensor,
  },
  {
    id: 'STEALTH_CROUCH',
    index: 2,
    title: 'STEALTH & QUIET STEP',
    keyHint: 'C',
    instruction:
      'Press C to enter Stealth Crouch and move quietly onto the violet Sound Sensor Pad.',
    voLine:
      'Press C to crouch in stealth mode and cross the south sound sensor pad quietly.',
    operativeTipVance:
      'Crouching shrinks Vance footstep noise so Blind Crawlers stay dormant in dark sectors.',
    operativeTipElena:
      'Elena gains maximum stealth synergy while crouching with her lighter flame.',
    waypoint: TRAINING_WAYPOINTS.stealthPad,
  },
  {
    id: 'AIM_FOCUS_FIRE',
    index: 3,
    title: 'AIM FOCUS & PRIMARY FIRE',
    keyHint: 'RMB / SPACE + LMB',
    instruction:
      'Hold Right Mouse or Space to tighten Aim Focus, then fire at the Ballistic Target.',
    voLine:
      'Hold Right Mouse or Space to focus your reticle, then shoot the ballistic target.',
    operativeTipVance:
      'Strength: High ballistic accuracy and tighter reticle spread for reliable critical shots.',
    operativeTipElena:
      'Tradeoff: Minus 15 percent firearm damage, so always hold Focus before firing to conserve scarce rounds.',
    waypoint: TRAINING_WAYPOINTS.ballisticDummy,
  },
  {
    id: 'RELOAD_AMMO',
    index: 4,
    title: 'RELOAD & AMMO CRATE',
    keyHint: 'R + E',
    instruction:
      'Press R to reload your firearm, then press E near the Unlimited Ammo Crate.',
    voLine:
      'Press R to reload your magazine, then press E at the ammo crate to restock.',
    operativeTipVance:
      'Strength: Faster tactical reloads and deep reserve magazines for sustained firefights.',
    operativeTipElena:
      'Weakness: Slower reload and roughly 50 percent reserve ammo. Never waste shots on unarmored husks.',
    waypoint: TRAINING_WAYPOINTS.ammoCrate,
  },
  {
    id: 'VATS_PRECISION',
    index: 5,
    title: 'V.A.T.S. TARGETING',
    keyHint: 'V',
    instruction:
      'Press V near the Armored Target to enter V.A.T.S. slow time and execute a targeted shot.',
    voLine:
      'Press V to activate Vats targeting, pick a body zone, and strike the armored target.',
    operativeTipVance:
      'Use Vats Head or Torso locks to punch through armored wardens without wasting magazines.',
    operativeTipElena:
      'Use Vats Knee shots to stagger heavy husks, then follow up with your Stun Baton.',
    waypoint: TRAINING_WAYPOINTS.armoredDummy,
  },
  {
    id: 'MELEE_STUN',
    index: 6,
    title: 'MELEE, STUN & FINISHER',
    keyHint: 'Q + LMB',
    instruction:
      'Press Q to draw melee and strike the Containment Husk dummy in the south cage.',
    voLine:
      'Press Q to draw your melee weapon and strike the containment husk in the south cage.',
    operativeTipVance:
      'Vance uses a fast Combat Knife to save pistol ammo against weakened or staggered husks.',
    operativeTipElena:
      'Strength: High Voltage Stun Baton inflicts 1.8 second shock overload and lethal stunned finishers.',
    waypoint: TRAINING_WAYPOINTS.meleeDummy,
  },
  {
    id: 'THROWABLE_DECOY',
    index: 7,
    title: 'THROWABLES & DECOY',
    keyHint: 'G',
    instruction:
      'Aim toward the southeast hazard bay and press G to throw a Decoy or Grenade.',
    voLine:
      'Aim toward the hazard bay and press G to deploy a tactical decoy or grenade.',
    operativeTipVance:
      'Use Frag or Flashbangs to clear multi husk bottlenecks and stun pursuing bosses.',
    operativeTipElena:
      'Throw Decoys to lure Blind Crawlers away from keycard rooms while staying undetected.',
    waypoint: TRAINING_WAYPOINTS.throwableZone,
  },
  {
    id: 'WEAPON_WHEEL',
    index: 8,
    title: 'WEAPON WHEEL & SLOTS',
    keyHint: 'TAB OR 1 2 3',
    instruction:
      'Hold Tab to inspect the Weapon Wheel or press 1, 2, or 3 to swap equipment.',
    voLine:
      'Press Tab to open the weapon wheel or use number keys to switch your active gear.',
    operativeTipVance:
      'Strength: 3 Quick Slots available from deployment for instant sidearm, heavy, and melee swaps.',
    operativeTipElena:
      'Tradeoff: 2 Quick Slots until finding the Holster Strap, paired with an 8 slot backpack.',
    waypoint: null,
  },
  {
    id: 'BIO_HEAL_RIG',
    index: 9,
    title: 'BIO HEAL & RIG INVENTORY',
    keyHint: 'H + I',
    instruction:
      'Press H (or E at the Med Station) to heal, and press I to open your Rig Inventory.',
    voLine:
      'Vitality lowered for triage. Press H to apply a Bio Herb and press I to inspect your rig.',
    operativeTipVance:
      'Vance starts with 100 Max HP; combine Bio Herbs and Red Herbs in your Rig for full restores.',
    operativeTipElena:
      'Strength: Plus 25 percent Bio Herb and Bio Gel healing potency offsets your 85 Max HP.',
    waypoint: TRAINING_WAYPOINTS.medStation,
  },
  {
    id: 'CONSOLE_CRT',
    index: 10,
    title: 'CRT DIAGNOSTICS & SAVE',
    keyHint: 'E',
    instruction:
      'Approach the northeast CRT Terminal and press E to log training readiness.',
    voLine:
      'Final drill. Approach the northeast C R T terminal and press E to log containment readiness.',
    operativeTipVance:
      'CRT Terminals record safe room checkpoints without resetting your tactical loadout.',
    operativeTipElena:
      'Always log CRT saves before entering cryo puzzle vaults or boss containment wings.',
    waypoint: TRAINING_WAYPOINTS.crtTerminal,
  },
  {
    id: 'COMPLETE',
    index: 11,
    title: 'TRAINING COMPLETE',
    keyHint: 'CLEARED',
    instruction:
      'All 11 drills verified. Switch operative to practice the other kit, replay, or deploy.',
    voLine:
      'All eleven proving drills verified. Switch operative to master the second kit or deploy now.',
    operativeTipVance:
      'Marcus Vance certified. Ready for frontline containment deployment.',
    operativeTipElena:
      'Doctor Elena Rostova certified. Ready for stealth and bio triage deployment.',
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
  code: 'TR-00',
  name: 'CONTAINMENT PROVING FACILITY',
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
