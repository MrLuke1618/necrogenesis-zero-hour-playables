import {
  CompassRotation,
  DifficultyId,
  EmblemItemId,
  KeyItemId,
  PedestalSocketState,
  RoomId,
} from './types';

export type SynthValveLevel = 'LOW' | 'MED' | 'HIGH';

export interface SeededSocketRequirement {
  socketIndex: 0 | 1 | 2;
  socketName: 'SOCKET I (WEST)' | 'SOCKET II (APEX)' | 'SOCKET III (EAST)';
  emblem: EmblemItemId;
  rotation: CompassRotation;
}

export interface GeneratorBreakerSwitchSpec {
  index: number;
  code: string;
  kv: number;
  solutionOn: boolean;
}

export interface PolaritySubGridSwitchSpec {
  index: number;
  code: string;
  plusAlpha: number;
  plusBeta: number;
  minusAlpha: number;
  minusBeta: number;
  solutionPolarity: 'PLUS' | 'MINUS';
}

export interface KeySpawnAssignment {
  itemId: EmblemItemId | KeyItemId;
  roomId: RoomId;
  x: number;
  y: number;
  sphere: 0 | 1 | 2;
  locationHint: string;
}

export const WIRE_PIN_COLORS: {
  id: 'RED' | 'AMBER' | 'TEAL' | 'VIOLET';
  label: string;
  hex: string;
  stampGroup: 'RED' | 'TEAL';
}[] = [
  {id: 'RED', label: 'PIN-A [RED]', hex: '#EF4444', stampGroup: 'RED'},
  {id: 'AMBER', label: 'PIN-B [AMBER]', hex: '#F59E0B', stampGroup: 'RED'},
  {id: 'TEAL', label: 'PIN-C [TEAL]', hex: '#2EC4B6', stampGroup: 'TEAL'},
  {id: 'VIOLET', label: 'PIN-D [VIOLET]', hex: '#A855F7', stampGroup: 'TEAL'},
];

export const STD_CHEM_FLASKS: {
  index: number;
  code: string;
  name: string;
  phWeight: number;
  hex: string;
}[] = [
  {index: 0, code: 'REAGENT-C1', name: 'Cryo-Cyanate', phWeight: 3, hex: '#38BDF8'},
  {index: 1, code: 'REAGENT-S2', name: 'Sulfur-Amber', phWeight: 5, hex: '#F59E0B'},
  {index: 2, code: 'REAGENT-V3', name: 'Spore-Violet', phWeight: 8, hex: '#A855F7'},
  {index: 3, code: 'REAGENT-E4', name: 'Emerald-Base', phWeight: 12, hex: '#10B981'},
];

export const HC_DISTILL_REAGENTS: {
  index: 0 | 1 | 2;
  code: string;
  name: string;
  psiSpike: number;
  hex: string;
}[] = [
  {index: 0, code: 'CRYO-ETHER', name: 'Cryo-Ether Alpha', psiSpike: 34, hex: '#67E8F9'},
  {index: 1, code: 'NITRO-SOL', name: 'Nitro-Solvent Beta', psiSpike: 42, hex: '#F4A261'},
  {index: 2, code: 'MYCO-ACID', name: 'Mycelial Acid Gamma', psiSpike: 38, hex: '#84CC16'},
];

export const NM_CATALYSTS: {
  index: 0 | 1 | 2;
  code: string;
  symbol: string;
  mlDose: number;
  hex: string;
}[] = [
  {index: 0, code: 'CATALYST-α', symbol: 'α (15 mL)', mlDose: 15, hex: '#38BDF8'},
  {index: 1, code: 'CATALYST-β', symbol: 'β (25 mL)', mlDose: 25, hex: '#F59E0B'},
  {index: 2, code: 'CATALYST-γ', symbol: 'γ (35 mL)', mlDose: 35, hex: '#A7F432'},
];

export const PRISM_DETENT_ANGLES = [15, 30, 45, 60, 75, 90, 105, 120] as const;

export interface SeededPuzzleConfig {
  runSeed: number;
  // --- PUZZLE A: SUPPLY LOCKER & SECURITY ACCESS ---
  // Legacy / Surveillance Vault & Director Study Safe 4-digit codes
  lockerPin: string;
  surveillanceSafePin: string;
  directorSafePin: string;
  lockerDigits: [number, number, number, number];
  // Standard: 3-Digit Rotary Keypad
  stdRotaryDigits: [number, number, number];
  stdRotaryCode: string;
  stdRotarySketchHint: string;
  lockerArithmetic: {
    postCode: number;
    shiftOffset: number;
    operator: '+' | '-';
    formulaLine: string;
    sequenceHint: string;
  };
  // Hardcore: 4-Pin Color Wire-Bridge (Permutation of terminal sockets 1..4 for RED, AMBER, TEAL, VIOLET)
  wireBridgeTargets: [number, number, number, number];
  wireRedStampClue: string;
  wireTealStampClue: string;
  // Nightmare: Live 60 FPS Oscilloscope Frequency & Amplitude Tuner
  oscTargetHz: number;
  oscTargetDb: number;
  oscHarmonic: 2 | 3;

  // --- PUZZLE D: MAIN ATRIUM THREE-EMBLEM PEDESTAL ---
  // Standard: Direct Medallion Insertion (`emblem_sun`, `emblem_moon`, `emblem_star`)
  // Hardcore: Astronomical Glyph Ring Alignment (`statueSolution`)
  statueSolution: [
    SeededSocketRequirement,
    SeededSocketRequirement,
    SeededSocketRequirement,
  ];
  riddleStanzas: string[];
  // Nightmare: Prism Light-Beam Refraction (2 rotatable brass prism mirrors)
  prismTargetAngles: [number, number];

  // --- PUZZLE B: B1 GENERATOR POWER RESTORATION ---
  // Standard: 3-Breaker Voltage Sum
  stdBreakerSwitches: [
    GeneratorBreakerSwitchSpec,
    GeneratorBreakerSwitchSpec,
    GeneratorBreakerSwitchSpec,
  ];
  stdGeneratorTargetKv: number;
  // Legacy 4-switch array preserved for compatibility
  generatorSwitches: [
    GeneratorBreakerSwitchSpec,
    GeneratorBreakerSwitchSpec,
    GeneratorBreakerSwitchSpec,
    GeneratorBreakerSwitchSpec,
  ];
  generatorTargetKv: number;
  // Hardcore: 4-Tile Copper Busbar Circuit Routing around Blown Fuse
  busbarSolutionRotations: [
    CompassRotation,
    CompassRotation,
    CompassRotation,
    CompassRotation,
  ];
  // Nightmare: Polarity-Balanced Dual Sub-Grid (+60s Bio-Warden Timer after 1st switch)
  polaritySwitches: [
    PolaritySubGridSwitchSpec,
    PolaritySubGridSwitchSpec,
    PolaritySubGridSwitchSpec,
    PolaritySubGridSwitchSpec,
  ];
  polarityTargetAlpha: number;
  polarityTargetBeta: number;

  // --- PUZZLE C: B2 CRYO-LAB HERBICIDE SYNTHESIS ---
  // Standard: 2-Reagent Direct Mix
  stdReagentPair: [number, number];
  stdTargetPh: number;
  stdTargetColorHex: string;
  stdTargetColorName: string;
  // Hardcore: 3-Stage Thermal-Pressure Distillation + Cryo Relief Valve
  hcDistillSequence: [0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2];
  synthSolution: [SynthValveLevel, SynthValveLevel, SynthValveLevel];
  // Nightmare: 3-Step Sequential Catalyst Titration + Overflow Neutralizer Drain
  nmTitrationSequence: [0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2];
  nmTitrationTotalMl: number;

  // Sphere-Based Anti-Softlock Key Randomizer Placements
  keySpawns: KeySpawnAssignment[];
  sphereValidationPassed: boolean;
}

const ROTATIONS: CompassRotation[] = [0, 90, 180, 270];
const VALVE_LEVELS: SynthValveLevel[] = ['LOW', 'MED', 'HIGH'];

const EMBLEM_PERMUTATIONS: [EmblemItemId, EmblemItemId, EmblemItemId][] = [
  ['emblem_sun', 'emblem_moon', 'emblem_star'],
  ['emblem_sun', 'emblem_star', 'emblem_moon'],
  ['emblem_moon', 'emblem_sun', 'emblem_star'],
  ['emblem_moon', 'emblem_star', 'emblem_sun'],
  ['emblem_star', 'emblem_sun', 'emblem_moon'],
  ['emblem_star', 'emblem_moon', 'emblem_sun'],
];

const SOCKET_PERMUTATIONS_4: [number, number, number, number][] = [
  [2, 4, 1, 3],
  [3, 1, 4, 2],
  [4, 2, 1, 3],
  [2, 3, 4, 1],
  [3, 4, 2, 1],
  [4, 1, 3, 2],
];

interface CandidateAnchor {
  roomId: RoomId;
  x: number;
  y: number;
  locationHint: string;
}

const SPHERE_0_CANDIDATES: CandidateAnchor[] = [
  {
    roomId: 'f1_toolshed',
    x: 265,
    y: 320,
    locationHint: '1F-03 Tool Shed Vine Pod (wither with Herbicide Spray)',
  },
  {
    roomId: 'f1_pharmacy',
    x: 480,
    y: 235,
    locationHint: '1F-07 Cold Pharmacy Chained Vault (cut with Bolt Cutters)',
  },
  {
    roomId: 'f1_study',
    x: 865,
    y: 225,
    locationHint: "1F-09 Director's Study Wall Safe (unlock with Silver Key)",
  },
];

const SPHERE_1A_MORGUE_CARD_CANDIDATES: CandidateAnchor[] = [
  {
    roomId: 'b1_morgue',
    x: 985,
    y: 185,
    locationHint: 'B1-06 Forensic Morgue Tray',
  },
  {
    roomId: 'b1_autopsy',
    x: 235,
    y: 540,
    locationHint: 'B1-05 Autopsy & Evidence Lab Bench',
  },
  {
    roomId: 'b1_darkroom',
    x: 485,
    y: 510,
    locationHint: 'B1-03 Darkroom Safe Room Counter',
  },
];

const SPHERE_1B_TECH_CANDIDATES: CandidateAnchor[] = [
  {
    roomId: 'b1_generator',
    x: 250,
    y: 650,
    locationHint: 'B1-07 Main Generator Tool Rack',
  },
  {
    roomId: 'b1_morgue',
    x: 245,
    y: 615,
    locationHint: 'B1-06 Forensic Morgue Cryo-Cabinet',
  },
  {
    roomId: 'b1_pump_bay',
    x: 785,
    y: 195,
    locationHint: 'B1-08 Pump & Filtration Bay Bench',
  },
  {
    roomId: 'b1_watchpost',
    x: 245,
    y: 185,
    locationHint: 'B1-09 Security Watchpost Locker',
  },
];

const SPHERE_2_DEEP_CANDIDATES: CandidateAnchor[] = [
  {
    roomId: 'b1_watchpost',
    x: 745,
    y: 520,
    locationHint: 'B1-09 Security Watchpost Command Rack',
  },
  {
    roomId: 'b2_tunnels',
    x: 685,
    y: 215,
    locationHint: 'B2-07 Waste Disposal & Acid Aqueduct Catwalk',
  },
  {
    roomId: 'b2_saferoom',
    x: 510,
    y: 515,
    locationHint: 'B2-03 Maintenance Bunk Worktable',
  },
  {
    roomId: 'b1_warden_bay',
    x: 265,
    y: 540,
    locationHint: 'B1-14 Bio-Warden Containment Bay Console',
  },
];

export function createSeededRng(seed: number): () => number {
  let s = (Math.floor(Math.abs(seed)) || 202609) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateFreshRunSeed(): number {
  const cryptoVal =
    typeof window !== 'undefined' &&
    window.crypto &&
    typeof window.crypto.getRandomValues === 'function'
      ? window.crypto.getRandomValues(new Uint32Array(1))[0]
      : Math.floor(Math.random() * 899999);
  return 100000 + (cryptoVal % 900000);
}

export function deriveFallbackSeed(
  profileSlot: number,
  elapsedSeconds = 0,
): number {
  return 240900 + (((profileSlot || 1) * 7919 + (elapsedSeconds % 997)) % 700000);
}

export function createEmptyPedestalSockets(): PedestalSocketState[] {
  return [
    {emblem: null, rotation: 0},
    {emblem: null, rotation: 0},
    {emblem: null, rotation: 0},
  ];
}

export function formatCompassLabel(rot: CompassRotation): string {
  switch (rot) {
    case 0:
      return 'ARIES • NORTH (0°)';
    case 90:
      return 'SOLSTICE • EAST (90°)';
    case 180:
      return 'ECLIPSE • SOUTH (180°)';
    case 270:
      return 'ZENITH • WEST (270°)';
  }
}

export function formatCompassPoetic(rot: CompassRotation): string {
  switch (rot) {
    case 0:
      return 'ARIES / NORTHWARD (0° — B1 Service Lift)';
    case 90:
      return 'SOLSTICE / EASTWARD (90° — Medical Wing)';
    case 180:
      return 'ECLIPSE / SOUTHWARD (180° — Front Gate)';
    case 270:
      return 'ZENITH / WESTWARD (270° — Security Post)';
  }
}

export function formatEmblemDisplayName(emblem: EmblemItemId): string {
  switch (emblem) {
    case 'emblem_sun':
      return 'SOLAR SUN MEDALLION';
    case 'emblem_moon':
      return 'CRESCENT MOON MEDALLION';
    case 'emblem_star':
      return 'ASTRAL STAR MEDALLION';
  }
}

export function formatEmblemShort(emblem: EmblemItemId): string {
  switch (emblem) {
    case 'emblem_sun':
      return 'SUN';
    case 'emblem_moon':
      return 'MOON';
    case 'emblem_star':
      return 'STAR';
  }
}

function seededPickN<T>(pool: T[], count: number, rng: () => number): T[] {
  const copy = [...pool];
  const out: T[] = [];
  for (let i = 0; i < count && copy.length > 0; i++) {
    const idx = Math.floor(rng() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

export function validateSphereReachability(
  spawns: KeySpawnAssignment[],
  difficulty: DifficultyId = 'standard',
): boolean {
  const isNightmare = difficulty === 'nightmare';
  for (const op of ['vance', 'elena'] as const) {
    const owned = new Set<string>([
      op === 'vance' ? 'security_override_card' : 'lab_access_badge',
    ]);
    // Scenario A (Vance) deploys at 1F Reception; Scenario B (Elena) deploys inside 1F West Greenhouse!
    const reachableRooms = new Set<RoomId>([
      op === 'elena' ? 'greenhouse' : 'reception',
    ]);

    let progress = true;
    let guard = 0;
    let statueUnlocked = false;
    let generatorOnline = false;
    let herbicideReady = false;

    while (progress && guard < 36) {
      progress = false;
      guard++;

      // Expand Zone 1 (Floor 1F — 11 Rooms) progression chain from either 1F-01 or 1F-05
      if (
        (reachableRooms.has('reception') || reachableRooms.has('greenhouse')) &&
        !reachableRooms.has('atrium')
      ) {
        reachableRooms.add('atrium');
        progress = true;
      }
      if (reachableRooms.has('atrium')) {
        for (const r1f of [
          'reception',
          'breakroom',
          'greenhouse',
          'medical',
          'f1_toolshed',
          'f1_quarantine',
          'security',
        ] as RoomId[]) {
          if (!reachableRooms.has(r1f)) {
            reachableRooms.add(r1f);
            progress = true;
          }
        }
      }

      if (isNightmare) {
        // Nightmare deterministic 1F topological routing:
        // 1F-06 Puzzle A -> armory_code_1f -> 1F-11 Armory (silver_directors_key)
        // -> 1F-09 Study (Sun Emblem in safe + bolt_cutters) -> 1F-07 Pharmacy (Star Emblem in chained vault)
        // + 1F-10 Security (f1_herbicide_reagent) -> 1F-06 Bench (f1_herbicide_spray) -> 1F-03 Vine Pod (Moon Emblem)
        if (reachableRooms.has('medical') && !owned.has('armory_code_1f')) {
          owned.add('armory_code_1f');
          progress = true;
        }
        if (
          reachableRooms.has('f1_quarantine') &&
          owned.has('armory_code_1f') &&
          !reachableRooms.has('f1_armory')
        ) {
          reachableRooms.add('f1_armory');
          owned.add('silver_directors_key');
          progress = true;
        }
        if (
          reachableRooms.has('f1_quarantine') &&
          owned.has('silver_directors_key') &&
          !reachableRooms.has('f1_study')
        ) {
          reachableRooms.add('f1_study');
          owned.add('emblem_sun');
          owned.add('bolt_cutters');
          progress = true;
        }
        if (
          reachableRooms.has('f1_quarantine') &&
          owned.has('bolt_cutters') &&
          !reachableRooms.has('f1_pharmacy')
        ) {
          reachableRooms.add('f1_pharmacy');
          owned.add('emblem_star');
          progress = true;
        }
        if (
          reachableRooms.has('security') &&
          !owned.has('f1_herbicide_reagent')
        ) {
          owned.add('f1_herbicide_reagent');
          progress = true;
        }
        if (
          reachableRooms.has('medical') &&
          owned.has('f1_herbicide_reagent') &&
          !owned.has('f1_herbicide_spray')
        ) {
          owned.add('f1_herbicide_spray');
          progress = true;
        }
        if (
          reachableRooms.has('f1_toolshed') &&
          owned.has('f1_herbicide_spray') &&
          !owned.has('emblem_moon')
        ) {
          owned.add('emblem_moon');
          progress = true;
        }
      } else {
        if (
          reachableRooms.has('greenhouse') &&
          !owned.has('f1_herbicide_reagent')
        ) {
          owned.add('f1_herbicide_reagent');
          progress = true;
        }
        if (
          reachableRooms.has('medical') &&
          owned.has('f1_herbicide_reagent') &&
          !owned.has('f1_herbicide_spray')
        ) {
          owned.add('f1_herbicide_spray');
          owned.add('armory_code_1f');
          progress = true;
        }
        if (reachableRooms.has('f1_toolshed')) {
          if (!owned.has('bolt_cutters')) {
            owned.add('bolt_cutters');
            progress = true;
          }
          if (owned.has('f1_herbicide_spray') && !owned.has('emblem_sun')) {
            owned.add('emblem_sun');
            progress = true;
          }
        }
        if (
          reachableRooms.has('f1_quarantine') &&
          owned.has('bolt_cutters') &&
          !reachableRooms.has('f1_pharmacy')
        ) {
          reachableRooms.add('f1_pharmacy');
          owned.add('emblem_moon');
          progress = true;
        }
        if (
          reachableRooms.has('security') &&
          !owned.has('silver_directors_key')
        ) {
          owned.add('silver_directors_key');
          progress = true;
        }
        if (
          reachableRooms.has('f1_quarantine') &&
          owned.has('silver_directors_key') &&
          !reachableRooms.has('f1_study')
        ) {
          reachableRooms.add('f1_study');
          owned.add('emblem_star');
          progress = true;
        }
        if (
          reachableRooms.has('f1_quarantine') &&
          owned.has('armory_code_1f') &&
          !reachableRooms.has('f1_armory')
        ) {
          reachableRooms.add('f1_armory');
          progress = true;
        }
      }

      for (const sp of spawns) {
        if (reachableRooms.has(sp.roomId) && !owned.has(sp.itemId)) {
          owned.add(sp.itemId);
          progress = true;
        }
      }

      if (
        !statueUnlocked &&
        owned.has('emblem_sun') &&
        owned.has('emblem_moon') &&
        owned.has('emblem_star')
      ) {
        statueUnlocked = true;
        for (const rB1 of [
          'b1_airlock',
          'b1_duct',
          'b1_darkroom',
          'b1_freight_lobby',
          'b1_autopsy',
          'b1_morgue',
          'b1_generator',
          'b1_pump_bay',
          'b1_watchpost',
          'b1_archive_vault',
          'b1_flooded_corridor',
          'b1_operating_theater',
          'b1_surgical_prep',
          'b1_warden_bay',
        ] as RoomId[]) {
          reachableRooms.add(rB1);
        }
        owned.add('fuse_400a');
        if (!isNightmare) {
          owned.add('cryo_keycard');
        }
        progress = true;
      }

      // Nightmare B1 routing: B1-06 Morgue (unexposed_film_roll) -> B1-03 Darkroom 180s Bath (developed_vault_photo) -> B1-10 Vault Safe (cryo_keycard)
      if (isNightmare && statueUnlocked) {
        if (
          reachableRooms.has('b1_morgue') &&
          !owned.has('unexposed_film_roll')
        ) {
          owned.add('unexposed_film_roll');
          progress = true;
        }
        if (
          reachableRooms.has('b1_darkroom') &&
          owned.has('unexposed_film_roll') &&
          !owned.has('developed_vault_photo')
        ) {
          owned.add('developed_vault_photo');
          progress = true;
        }
        if (
          reachableRooms.has('b1_archive_vault') &&
          owned.has('developed_vault_photo') &&
          !owned.has('cryo_keycard')
        ) {
          owned.add('cryo_keycard');
          progress = true;
        }
      }

      if (
        statueUnlocked &&
        !generatorOnline &&
        (owned.has('copper_wire') || owned.has('fuse_400a')) &&
        owned.has('cryo_keycard') &&
        reachableRooms.has('b1_generator')
      ) {
        generatorOnline = true;
        for (const rB2 of [
          'b2_freight_landing',
          'b2_ladder_shaft',
          'b2_saferoom',
          'b2_reagent_store',
          'b2_cryolab',
          'b2_cryo_vault',
          'b2_tunnels',
          'b2_ventilation_bay',
          'b2_incubation_bay',
          'b2_control_bridge',
          'b2_ring_corridor',
          'b2_data_archive',
          'b2_coolant_tower',
        ] as RoomId[]) {
          reachableRooms.add(rB2);
        }
        if (isNightmare) {
          if (reachableRooms.has('b2_ventilation_bay')) {
            owned.add('cryo_catalyst_base');
          }
          if (reachableRooms.has('b2_incubation_bay')) {
            owned.add('botanical_extract');
          }
          if (reachableRooms.has('b2_data_archive')) {
            owned.add('necrogenesis_master_ledger');
          }
        } else {
          owned.add('cryo_catalyst_base');
          owned.add('botanical_extract');
          owned.add('necrogenesis_master_ledger');
          reachableRooms.add('b2_reactor');
          reachableRooms.add('b2_elevator');
        }
        progress = true;
      }

      if (
        reachableRooms.has('b2_cryolab') &&
        owned.has('cryo_catalyst_base') &&
        owned.has('botanical_extract') &&
        !herbicideReady
      ) {
        herbicideReady = true;
        owned.add('cryo_necrosis_neutralizer');
        owned.add('concentrated_herbicide');
        reachableRooms.add('b2_reactor');
        reachableRooms.add('b2_coolant_tower');
        if (!isNightmare || owned.has('necrogenesis_master_ledger')) {
          reachableRooms.add('b2_elevator');
        }
        progress = true;
      }
    }

    if (!reachableRooms.has('b2_elevator')) {
      return false;
    }
  }
  return true;
}

export function deriveSeededPuzzles(
  runSeed: number,
  difficulty: DifficultyId = 'standard',
): SeededPuzzleConfig {
  const safeSeed =
    Number.isFinite(runSeed) && runSeed > 0 ? Math.floor(runSeed) : 240914;
  const rng = createSeededRng(safeSeed);

  // ===========================================================================
  // PUZZLE A — BREAKROOM / SUPPLY LOCKER & SECURITY ACCESS
  // ===========================================================================
  const firstPool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const d1 = firstPool[Math.floor(rng() * firstPool.length)];
  const remPool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => n !== d1);

  const pickDistinct = (): number => {
    const idx = Math.floor(rng() * remPool.length);
    return remPool.splice(idx, 1)[0];
  };

  let d2 = pickDistinct();
  const d3 = pickDistinct();
  let d4 = pickDistinct();
  let pinStr = `${d1}${d2}${d3}${d4}`;

  if (pinStr === '1234' || pinStr === '0914') {
    const tmp = d2;
    d2 = d4;
    d4 = tmp;
    pinStr = `${d1}${d2}${d3}${d4}`;
  }

  // Standard: 3-Digit Rotary Combination
  const stdRotaryDigits: [number, number, number] = [d1, d2, d3];
  const stdRotaryCode = `${d1}${d2}${d3}`;
  const stdRotarySketchHint = `ROTARY DIALS: DIAL I [${d1}]  •  DIAL II [${d2}]  •  DIAL III [${d3}]`;

  const pinNum = Number(pinStr);
  const offset = 114 + Math.floor(rng() * 365);
  const useAdd = pinNum - offset >= 1000;
  const postCode = useAdd ? pinNum - offset : pinNum + offset;
  const operator: '+' | '-' = useAdd ? '+' : '-';

  const formulaLine = `ROTARY DIAL SKETCH: [${d1}] - [${d2}] - [${d3}] (Post #${postCode} ${operator} ${offset})`;

  // Hardcore: 4-Pin Color Wire-Bridge
  const wirePerm =
    SOCKET_PERMUTATIONS_4[Math.floor(rng() * SOCKET_PERMUTATIONS_4.length)];
  const wireBridgeTargets: [number, number, number, number] = [
    wirePerm[0],
    wirePerm[1],
    wirePerm[2],
    wirePerm[3],
  ];
  const wireRedStampClue = `[RED STAMP — SECURITY]: RED PIN → TERMINAL #${wirePerm[0]}  |  AMBER PIN → TERMINAL #${wirePerm[1]}`;
  const wireTealStampClue = `[TEAL STAMP — BREAKROOM]: TEAL PIN → TERMINAL #${wirePerm[2]}  |  VIOLET PIN → TERMINAL #${wirePerm[3]}`;

  // Nightmare: Live 60 FPS Oscilloscope Frequency & Amplitude Tuner
  const hzPool = [35, 45, 55, 65, 75, 85, 95, 105];
  const dbPool = [30, 40, 50, 60, 70, 80];
  const oscTargetHz = hzPool[Math.floor(rng() * hzPool.length)];
  const oscTargetDb = dbPool[Math.floor(rng() * dbPool.length)];
  const oscHarmonic: 2 | 3 = rng() > 0.5 ? 3 : 2;

  // ===========================================================================
  // PUZZLE D — MAIN ATRIUM THREE-EMBLEM PEDESTAL
  // ===========================================================================
  const perm =
    EMBLEM_PERMUTATIONS[Math.floor(rng() * EMBLEM_PERMUTATIONS.length)];
  const r0 = ROTATIONS[Math.floor(rng() * ROTATIONS.length)];
  const r1 = ROTATIONS[Math.floor(rng() * ROTATIONS.length)];
  let r2 = ROTATIONS[Math.floor(rng() * ROTATIONS.length)];
  if (r0 === 0 && r1 === 0 && r2 === 0) {
    r2 = 90;
  }

  const statueSolution: [
    SeededSocketRequirement,
    SeededSocketRequirement,
    SeededSocketRequirement,
  ] = [
    {
      socketIndex: 0,
      socketName: 'SOCKET I (WEST)',
      emblem: perm[0],
      rotation: r0,
    },
    {
      socketIndex: 1,
      socketName: 'SOCKET II (APEX)',
      emblem: perm[1],
      rotation: r1,
    },
    {
      socketIndex: 2,
      socketName: 'SOCKET III (EAST)',
      emblem: perm[2],
      rotation: r2,
    },
  ];

  // Nightmare: 2 Rotatable Brass Prism Mirrors (picked from 15..120 deg detents, never equal to default 15/15)
  const p1 = PRISM_DETENT_ANGLES[1 + Math.floor(rng() * 6)]; // 30..105
  const p2 = PRISM_DETENT_ANGLES[2 + Math.floor(rng() * 6)]; // 45..120
  const prismTargetAngles: [number, number] = [p1, p2];

  // ===========================================================================
  // PUZZLE B — B1 GENERATOR POWER RESTORATION
  // ===========================================================================
  // Standard: 3-Breaker Voltage Sum (Unique subset sums!)
  const stdKvSets: [number, number, number][] = [
    [35, 65, 120],
    [40, 75, 140],
    [45, 85, 155],
  ];
  const chosenStdKv = stdKvSets[Math.floor(rng() * stdKvSets.length)];
  const stdCombos: [boolean, boolean, boolean][] = [
    [true, false, true],
    [false, true, true],
    [true, true, false],
  ];
  const chosenStdCombo = stdCombos[Math.floor(rng() * stdCombos.length)];
  const stdBreakerSwitches: [
    GeneratorBreakerSwitchSpec,
    GeneratorBreakerSwitchSpec,
    GeneratorBreakerSwitchSpec,
  ] = [
    {index: 0, code: 'BUS-A', kv: chosenStdKv[0], solutionOn: chosenStdCombo[0]},
    {index: 1, code: 'BUS-B', kv: chosenStdKv[1], solutionOn: chosenStdCombo[1]},
    {index: 2, code: 'BUS-C', kv: chosenStdKv[2], solutionOn: chosenStdCombo[2]},
  ];
  const stdGeneratorTargetKv = stdBreakerSwitches.reduce(
    (acc, sw) => acc + (sw.solutionOn ? sw.kv : 0),
    0,
  );

  // Legacy 4-switch array
  const kvSets: [number, number, number, number][] = [
    [15, 30, 55, 105],
    [20, 35, 65, 125],
    [25, 45, 80, 155],
  ];
  const chosenKv = kvSets[Math.floor(rng() * kvSets.length)];
  const combos: [boolean, boolean, boolean, boolean][] = [
    [true, false, true, false],
    [false, true, true, false],
    [true, true, false, true],
    [false, true, false, true],
    [true, false, true, true],
  ];
  const chosenCombo = combos[Math.floor(rng() * combos.length)];
  const generatorSwitches: [
    GeneratorBreakerSwitchSpec,
    GeneratorBreakerSwitchSpec,
    GeneratorBreakerSwitchSpec,
    GeneratorBreakerSwitchSpec,
  ] = [
    {index: 0, code: 'BUS-A', kv: chosenKv[0], solutionOn: chosenCombo[0]},
    {index: 1, code: 'BUS-B', kv: chosenKv[1], solutionOn: chosenCombo[1]},
    {index: 2, code: 'BUS-C', kv: chosenKv[2], solutionOn: chosenCombo[2]},
    {index: 3, code: 'BUS-D', kv: chosenKv[3], solutionOn: chosenCombo[3]},
  ];
  const generatorTargetKv = generatorSwitches.reduce(
    (acc, sw) => acc + (sw.solutionOn ? sw.kv : 0),
    0,
  );

  // Hardcore: 4-Tile Copper Busbar Circuit Routing around Blown Fuse
  const busR0 = ROTATIONS[1 + Math.floor(rng() * 3)];
  const busR1 = ROTATIONS[Math.floor(rng() * 4)];
  const busR2 = ROTATIONS[Math.floor(rng() * 4)];
  const busR3 = ROTATIONS[1 + Math.floor(rng() * 3)];
  const busbarSolutionRotations: [
    CompassRotation,
    CompassRotation,
    CompassRotation,
    CompassRotation,
  ] = [busR0, busR1, busR2, busR3];

  // Nightmare: Polarity-Balanced Dual Sub-Grid (+ / - coupled switches)
  const polSolutions: ('PLUS' | 'MINUS')[][] = [
    ['PLUS', 'MINUS', 'PLUS', 'MINUS'],
    ['MINUS', 'PLUS', 'PLUS', 'MINUS'],
    ['PLUS', 'PLUS', 'MINUS', 'PLUS'],
    ['MINUS', 'PLUS', 'MINUS', 'PLUS'],
  ];
  const chosenPol = polSolutions[Math.floor(rng() * polSolutions.length)];
  const rawPolSpecs: Omit<PolaritySubGridSwitchSpec, 'solutionPolarity'>[] = [
    {index: 0, code: 'NODE-01', plusAlpha: 40, plusBeta: -15, minusAlpha: -20, minusBeta: 30},
    {index: 1, code: 'NODE-02', plusAlpha: 25, plusBeta: 35, minusAlpha: -35, minusBeta: -10},
    {index: 2, code: 'NODE-03', plusAlpha: -15, plusBeta: 45, minusAlpha: 30, minusBeta: -25},
    {index: 3, code: 'NODE-04', plusAlpha: 50, plusBeta: 20, minusAlpha: -10, minusBeta: 40},
  ];
  const polaritySwitches = rawPolSpecs.map((sp, idx) => ({
    ...sp,
    solutionPolarity: chosenPol[idx],
  })) as [
    PolaritySubGridSwitchSpec,
    PolaritySubGridSwitchSpec,
    PolaritySubGridSwitchSpec,
    PolaritySubGridSwitchSpec,
  ];

  const polarityTargetAlpha = polaritySwitches.reduce(
    (acc, sw) =>
      acc + (sw.solutionPolarity === 'PLUS' ? sw.plusAlpha : sw.minusAlpha),
    100,
  );
  const polarityTargetBeta = polaritySwitches.reduce(
    (acc, sw) =>
      acc + (sw.solutionPolarity === 'PLUS' ? sw.plusBeta : sw.minusBeta),
    100,
  );

  // ===========================================================================
  // PUZZLE C — B2 CRYO-LAB HERBICIDE SYNTHESIS
  // ===========================================================================
  // Standard: 2-Reagent Direct Mix (All 6 pairs have unique pH sums: 8, 11, 15, 13, 17, 20!)
  const reagentPairs: {
    pair: [number, number];
    colorName: string;
    colorHex: string;
  }[] = [
    {pair: [0, 1], colorName: 'TEAL-GOLD (pH 8.0)', colorHex: '#2EC4B6'},
    {pair: [0, 2], colorName: 'COBALT-INDIGO (pH 11.0)', colorHex: '#6366F1'},
    {pair: [0, 3], colorName: 'GLACIAL-CYAN (pH 15.0)', colorHex: '#22D3EE'},
    {pair: [1, 2], colorName: 'CRIMSON-MAGENTA (pH 13.0)', colorHex: '#EC4899'},
    {pair: [1, 3], colorName: 'CHARTREUSE-LIME (pH 17.0)', colorHex: '#84CC16'},
    {pair: [2, 3], colorName: 'VIOLET-EMERALD (pH 20.0)', colorHex: '#10B981'},
  ];
  const pickedMix = reagentPairs[Math.floor(rng() * reagentPairs.length)];
  const stdReagentPair = pickedMix.pair;
  const stdTargetPh =
    STD_CHEM_FLASKS[pickedMix.pair[0]].phWeight +
    STD_CHEM_FLASKS[pickedMix.pair[1]].phWeight;

  // Hardcore: 3-Stage Thermal-Pressure Distillation
  const hcSeqs: [0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2][] = [
    [0, 2, 1],
    [1, 0, 2],
    [2, 0, 1],
    [2, 1, 0],
    [0, 1, 2],
  ];
  const hcDistillSequence = hcSeqs[Math.floor(rng() * hcSeqs.length)];

  const vA = VALVE_LEVELS[Math.floor(rng() * VALVE_LEVELS.length)];
  const vB = VALVE_LEVELS[Math.floor(rng() * VALVE_LEVELS.length)];
  let vC = VALVE_LEVELS[Math.floor(rng() * VALVE_LEVELS.length)];
  if (vA === 'LOW' && vB === 'LOW' && vC === 'LOW') {
    vC = 'HIGH';
  }
  const synthSolution: [SynthValveLevel, SynthValveLevel, SynthValveLevel] = [
    vA,
    vB,
    vC,
  ];

  // Nightmare: 3-Step Sequential Catalyst Titration
  const nmSeqs: [0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2][] = [
    [1, 2, 0],
    [2, 0, 1],
    [0, 2, 1],
    [2, 1, 0],
    [1, 0, 2],
  ];
  const nmTitrationSequence = nmSeqs[Math.floor(rng() * nmSeqs.length)];
  const nmTitrationTotalMl = nmTitrationSequence.reduce(
    (acc, idx) => acc + NM_CATALYSTS[idx].mlDose,
    0,
  );

  // ===========================================================================
  // SPHERE-BASED ANTI-SOFTLOCK KEY RANDOMIZER (Zone 1 Purpose-Driven Emblems + B1/B2 Spheres)
  // ===========================================================================
  const s0Anchors = SPHERE_0_CANDIDATES;
  const s1aAnchor = seededPickN(SPHERE_1A_MORGUE_CARD_CANDIDATES, 1, rng)[0];
  const s1bPool = SPHERE_1B_TECH_CANDIDATES.filter(
    (c) => c.roomId !== s1aAnchor.roomId,
  );
  const s1bAnchors = seededPickN(
    s1bPool.length >= 2 ? s1bPool : SPHERE_1B_TECH_CANDIDATES,
    2,
    rng,
  );
  const usedSphere1Rooms = new Set<RoomId>([
    s1aAnchor.roomId,
    ...s1bAnchors.map((a) => a.roomId),
  ]);
  const s2Pool = SPHERE_2_DEEP_CANDIDATES.filter(
    (c) => !usedSphere1Rooms.has(c.roomId),
  );
  const s2Anchors = seededPickN(
    s2Pool.length >= 2 ? s2Pool : SPHERE_2_DEEP_CANDIDATES,
    2,
    rng,
  );

  let keySpawns: KeySpawnAssignment[] =
    difficulty === 'nightmare'
      ? [
          {
            itemId: 'emblem_moon',
            roomId: 'f1_toolshed',
            x: 265,
            y: 320,
            sphere: 0,
            locationHint:
              '1F-03 Tool Shed Vine Pod (wither with Herbicide Spray from 1F-10/1F-06)',
          },
          {
            itemId: 'emblem_sun',
            roomId: 'f1_study',
            x: 865,
            y: 225,
            sphere: 0,
            locationHint:
              "1F-09 Director's Study Wall Safe (unlock Study with 1F-11 Silver Key)",
          },
          {
            itemId: 'emblem_star',
            roomId: 'f1_pharmacy',
            x: 480,
            y: 235,
            sphere: 0,
            locationHint:
              '1F-07 Cold Pharmacy Chained Vault (cut with Bolt Cutters from 1F-09)',
          },
          {
            itemId: 'keycard_morgue',
            roomId: 'b1_morgue',
            x: 985,
            y: 185,
            sphere: 1,
            locationHint: 'B1-06 Forensic Morgue Tray',
          },
          {
            itemId: 'copper_wire',
            roomId: 'b1_warden_bay',
            x: 265,
            y: 540,
            sphere: 1,
            locationHint: 'B1-14 Bio-Warden Containment Bay Console',
          },
          {
            itemId: 'valve_handle',
            roomId: 'b1_pump_bay',
            x: 785,
            y: 195,
            sphere: 1,
            locationHint: 'B1-08 Pump & Filtration Bay Bench',
          },
          {
            itemId: 'keycard_armory',
            roomId: 'b1_watchpost',
            x: 745,
            y: 520,
            sphere: 2,
            locationHint: 'B1-09 Security Watchpost Command Rack',
          },
          {
            itemId: 'chem_reagent',
            roomId: 'b2_tunnels',
            x: 685,
            y: 215,
            sphere: 2,
            locationHint: 'B2-07 Waste Disposal & Acid Aqueduct Catwalk',
          },
        ]
      : [
          {
            itemId: 'emblem_sun',
            roomId: s0Anchors[0].roomId,
            x: s0Anchors[0].x,
            y: s0Anchors[0].y,
            sphere: 0,
            locationHint: s0Anchors[0].locationHint,
          },
          {
            itemId: 'emblem_moon',
            roomId: s0Anchors[1].roomId,
            x: s0Anchors[1].x,
            y: s0Anchors[1].y,
            sphere: 0,
            locationHint: s0Anchors[1].locationHint,
          },
          {
            itemId: 'emblem_star',
            roomId: s0Anchors[2].roomId,
            x: s0Anchors[2].x,
            y: s0Anchors[2].y,
            sphere: 0,
            locationHint: s0Anchors[2].locationHint,
          },
          {
            itemId: 'keycard_morgue',
            roomId: s1aAnchor.roomId,
            x: s1aAnchor.x,
            y: s1aAnchor.y,
            sphere: 1,
            locationHint: s1aAnchor.locationHint,
          },
          {
            itemId: 'copper_wire',
            roomId: s1bAnchors[0].roomId,
            x: s1bAnchors[0].x,
            y: s1bAnchors[0].y,
            sphere: 1,
            locationHint: s1bAnchors[0].locationHint,
          },
          {
            itemId: 'valve_handle',
            roomId: s1bAnchors[1].roomId,
            x: s1bAnchors[1].x,
            y: s1bAnchors[1].y,
            sphere: 1,
            locationHint: s1bAnchors[1].locationHint,
          },
          {
            itemId: 'keycard_armory',
            roomId: s2Anchors[0].roomId,
            x: s2Anchors[0].x,
            y: s2Anchors[0].y,
            sphere: 2,
            locationHint: s2Anchors[0].locationHint,
          },
          {
            itemId: 'chem_reagent',
            roomId: s2Anchors[1].roomId,
            x: s2Anchors[1].x,
            y: s2Anchors[1].y,
            sphere: 2,
            locationHint: s2Anchors[1].locationHint,
          },
        ];

  let sphereValidationPassed = validateSphereReachability(
    keySpawns,
    difficulty,
  );
  if (!sphereValidationPassed) {
    keySpawns = [
      {
        itemId: 'emblem_sun',
        roomId: 'f1_toolshed',
        x: 265,
        y: 320,
        sphere: 0,
        locationHint: '1F-03 Tool Shed Vine Pod (wither with Herbicide Spray)',
      },
      {
        itemId: 'emblem_moon',
        roomId: 'f1_pharmacy',
        x: 480,
        y: 235,
        sphere: 0,
        locationHint: '1F-07 Cold Pharmacy Chained Vault (cut with Bolt Cutters)',
      },
      {
        itemId: 'emblem_star',
        roomId: 'f1_study',
        x: 865,
        y: 225,
        sphere: 0,
        locationHint: "1F-09 Director's Study Wall Safe (unlock with Silver Key)",
      },
      {
        itemId: 'keycard_morgue',
        roomId: 'b1_morgue',
        x: 985,
        y: 185,
        sphere: 1,
        locationHint: 'B1-06 Forensic Morgue Tray',
      },
      {
        itemId: 'copper_wire',
        roomId: 'b1_generator',
        x: 250,
        y: 650,
        sphere: 1,
        locationHint: 'B1-07 Main Generator Tool Rack',
      },
      {
        itemId: 'valve_handle',
        roomId: 'b1_pump_bay',
        x: 785,
        y: 195,
        sphere: 1,
        locationHint: 'B1-08 Pump & Filtration Bay Bench',
      },
      {
        itemId: 'keycard_armory',
        roomId: 'b1_watchpost',
        x: 745,
        y: 520,
        sphere: 2,
        locationHint: 'B1-09 Security Watchpost Command Rack',
      },
      {
        itemId: 'chem_reagent',
        roomId: 'b2_tunnels',
        x: 685,
        y: 215,
        sphere: 2,
        locationHint: 'B2-07 Waste Disposal & Acid Aqueduct Catwalk',
      },
    ];
    sphereValidationPassed = validateSphereReachability(keySpawns, 'standard');
  }

  const riddleStanzas = [
    `SOCKET I (WEST): Seat ${formatEmblemDisplayName(perm[0])}, glyph ring ${formatCompassPoetic(r0)}.`,
    `SOCKET II (APEX): Seat ${formatEmblemDisplayName(perm[1])}, glyph ring ${formatCompassPoetic(r1)}.`,
    `SOCKET III (EAST): Seat ${formatEmblemDisplayName(perm[2])}, glyph ring ${formatCompassPoetic(r2)}.`,
  ];

  const s1 = 1 + Math.floor(rng() * 9);
  const s2 = Math.floor(rng() * 10);
  const s3 = Math.floor(rng() * 10);
  const s4 = 1 + Math.floor(rng() * 9);
  const surveillanceSafePin = `${s1}${s2}${s3}${s4}`;

  const ds1 = 1 + Math.floor(rng() * 9);
  const ds2 = Math.floor(rng() * 10);
  const ds3 = Math.floor(rng() * 10);
  const ds4 = 1 + Math.floor(rng() * 9);
  const directorSafePin = `${ds1}${ds2}${ds3}${ds4}`;

  return {
    runSeed: safeSeed,
    lockerPin: pinStr,
    surveillanceSafePin,
    directorSafePin,
    lockerDigits: [d1, d2, d3, d4],
    stdRotaryDigits,
    stdRotaryCode,
    stdRotarySketchHint,
    lockerArithmetic: {
      postCode,
      shiftOffset: offset,
      operator,
      formulaLine,
      sequenceHint: `Rotary Dials: ① [${d1}] → ② [${d2}] → ③ [${d3}]`,
    },
    wireBridgeTargets,
    wireRedStampClue,
    wireTealStampClue,
    oscTargetHz,
    oscTargetDb,
    oscHarmonic,
    statueSolution,
    riddleStanzas,
    prismTargetAngles,
    stdBreakerSwitches,
    stdGeneratorTargetKv,
    generatorSwitches,
    generatorTargetKv,
    busbarSolutionRotations,
    polaritySwitches,
    polarityTargetAlpha,
    polarityTargetBeta,
    stdReagentPair,
    stdTargetPh,
    stdTargetColorHex: pickedMix.colorHex,
    stdTargetColorName: pickedMix.colorName,
    hcDistillSequence,
    synthSolution,
    nmTitrationSequence,
    nmTitrationTotalMl,
    keySpawns,
    sphereValidationPassed,
  };
}

export function isStatuePedestalSolved(
  sockets: PedestalSocketState[],
  solution: SeededPuzzleConfig['statueSolution'],
  difficulty: DifficultyId = 'standard',
): boolean {
  if (!sockets || sockets.length < 3) return false;
  if (difficulty === 'standard') {
    // Standard: Direct Medallion Insertion into carved Sun / Moon / Star slots!
    return (
      sockets[0]?.emblem === 'emblem_sun' &&
      sockets[1]?.emblem === 'emblem_moon' &&
      sockets[2]?.emblem === 'emblem_star'
    );
  }
  for (let i = 0; i < 3; i++) {
    if (
      sockets[i]?.emblem !== solution[i].emblem ||
      sockets[i]?.rotation !== solution[i].rotation
    ) {
      return false;
    }
  }
  return true;
}
