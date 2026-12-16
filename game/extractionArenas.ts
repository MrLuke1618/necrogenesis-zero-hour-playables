import {
  CeilingLight,
  ExtractionArenaId,
  FloorBloodTrail,
  FloorId,
  RectObstacle,
  RoomDefinition,
} from './types';

export type RoomDef = RoomDefinition;

export type ExtractionHazardKind =
  | 'fuel_drum'
  | 'shock_conduit'
  | 'cryo_canister';

export interface ExtractionSpawnGate {
  id: string;
  x: number;
  y: number;
  label: string;
  edge: 'N' | 'S' | 'W' | 'E';
}

export interface ExtractionTimePylonBlueprint {
  id: string;
  x: number;
  y: number;
  bonusSec: 15 | 30;
}

export interface ExtractionHazardBlueprint {
  id: string;
  kind: ExtractionHazardKind;
  hazardKind: ExtractionHazardKind;
  x: number;
  y: number;
  label: string;
  radius: number;
  wedgeAngle?: number;
}

export interface ExtractionZoneBlueprint {
  x: number;
  y: number;
  radius: number;
  label: string;
}

export interface ExtractionSecurityRelayBlueprint {
  id: string;
  label: string;
  x: number;
  y: number;
  radius: number;
}

export interface ExtractionArenaBlueprint {
  id: ExtractionArenaId;
  codeAlias: 'ARENA_01' | 'ARENA_02' | 'ARENA_03';
  number: 1 | 2 | 3;
  code: string;
  name: string;
  hudTitle: string;
  subtitle: string;
  floor: FloorId;
  floorLabel: string;
  width: 1600;
  height: 1200;
  ambientDarkness: number;
  floorTint: string;
  accentColor: string;
  hazardName: string;
  hazardSummary: string;
  sRankTargetScore: number;
  walls: readonly RectObstacle[];
  coverObstacles: readonly RectObstacle[];
  waterZones: readonly RectObstacle[];
  catwalkBridges: readonly RectObstacle[];
  coreZone: {readonly x: number; readonly y: number; readonly radius: number} | null;
  spawnGates: readonly ExtractionSpawnGate[];
  timePylons: readonly ExtractionTimePylonBlueprint[];
  interactiveHazards: readonly ExtractionHazardBlueprint[];
  securityRelays: readonly ExtractionSecurityRelayBlueprint[];
  extractionZone: Readonly<ExtractionZoneBlueprint>;
  playerSpawn: {readonly x: number; readonly y: number};
  dropPodLanding: {readonly x: number; readonly y: number};
  lights: readonly CeilingLight[];
  bloodTrails: readonly FloorBloodTrail[];
  features: readonly string[];
}

export const EXTRACTION_ARENA_ORDER: readonly ExtractionArenaId[] = Object.freeze([
  'ext_atrium',
  'ext_flooded',
  'ext_reactor',
]);

const EXTRACTION_ARENA_ALIAS_MAP: Record<string, ExtractionArenaId> = {
  ext_atrium: 'ext_atrium',
  arena_01: 'ext_atrium',
  arena01: 'ext_atrium',
  '1f-04': 'ext_atrium',
  '1f_04': 'ext_atrium',
  '1f_atrium': 'ext_atrium',
  main_atrium: 'ext_atrium',
  atrium: 'ext_atrium',
  atrium_containment_deck: 'ext_atrium',
  'atrium containment deck': 'ext_atrium',
  ext_flooded: 'ext_flooded',
  arena_02: 'ext_flooded',
  arena02: 'ext_flooded',
  'b1-04': 'ext_flooded',
  'b1-11': 'ext_flooded',
  b1_flooded: 'ext_flooded',
  b1_flooded_corridor: 'ext_flooded',
  flooded: 'ext_flooded',
  flooded_hydro_bay: 'ext_flooded',
  'flooded hydro-processing bay': 'ext_flooded',
  ext_reactor: 'ext_reactor',
  arena_03: 'ext_reactor',
  arena03: 'ext_reactor',
  'b2-13': 'ext_reactor',
  b2_reactor: 'ext_reactor',
  reactor: 'ext_reactor',
  cryo_reactor_vault: 'ext_reactor',
  'cryo-reactor vault core': 'ext_reactor',
};

export function resolveExtractionArenaId(
  rawId?: string | null,
): ExtractionArenaId {
  if (!rawId || typeof rawId !== 'string') return 'ext_atrium';
  const normalized = rawId.trim().toLowerCase();
  return EXTRACTION_ARENA_ALIAS_MAP[normalized] ?? 'ext_atrium';
}

export type ExtractionWaveBgKey =
  | 'ext_bg_wave1_atrium'
  | 'ext_bg_wave2_flooded'
  | 'ext_bg_wave3_reactor';

export function getExtractionWaveBackgroundKey(
  wave: number,
): ExtractionWaveBgKey {
  if (!Number.isFinite(wave) || wave <= 1) {
    return 'ext_bg_wave1_atrium';
  }
  if (wave === 2) {
    return 'ext_bg_wave2_flooded';
  }
  return 'ext_bg_wave3_reactor';
}

function deepFreezeBlueprint(
  bp: ExtractionArenaBlueprint,
): ExtractionArenaBlueprint {
  bp.walls.forEach((o) => Object.freeze(o));
  Object.freeze(bp.walls);
  bp.coverObstacles.forEach((o) => Object.freeze(o));
  Object.freeze(bp.coverObstacles);
  bp.waterZones.forEach((o) => Object.freeze(o));
  Object.freeze(bp.waterZones);
  bp.catwalkBridges.forEach((o) => Object.freeze(o));
  Object.freeze(bp.catwalkBridges);
  if (bp.coreZone) Object.freeze(bp.coreZone);
  bp.spawnGates.forEach((g) => Object.freeze(g));
  Object.freeze(bp.spawnGates);
  bp.timePylons.forEach((p) => Object.freeze(p));
  Object.freeze(bp.timePylons);
  bp.interactiveHazards.forEach((h) => Object.freeze(h));
  Object.freeze(bp.interactiveHazards);
  bp.securityRelays.forEach((r) => Object.freeze(r));
  Object.freeze(bp.securityRelays);
  Object.freeze(bp.extractionZone);
  Object.freeze(bp.playerSpawn);
  Object.freeze(bp.dropPodLanding);
  bp.lights.forEach((l) => Object.freeze(l));
  Object.freeze(bp.lights);
  bp.bloodTrails.forEach((b) => Object.freeze(b));
  Object.freeze(bp.bloodTrails);
  Object.freeze(bp.features);
  return Object.freeze(bp);
}

export const ARENA_01: ExtractionArenaBlueprint = deepFreezeBlueprint({
  id: 'ext_atrium',
  codeAlias: 'ARENA_01',
  number: 1,
  code: 'ARENA 01 // 1F',
  name: 'Atrium Containment Deck',
  hudTitle: 'PROTOCOL: EXTRACTION — ATRIUM CONTAINMENT DECK',
  subtitle:
    'Open 1600×1200 clinical lobby with central pillar cover, twin flanking catwalks, and 4 Explosive Fuel Drums.',
  floor: '1F',
  floorLabel: '1F CLINICAL LOBBY DECK',
  width: 1600,
  height: 1200,
  ambientDarkness: 0.72,
  floorTint: '#0D131D',
  accentColor: '#22D3EE',
  hazardName: '4x Explosive Fuel Drums',
  hazardSummary:
    'Shoot or trigger [E] pressurized red-amber Fuel Drums for 185px concussive blasts (25s recharge).',
  sRankTargetScore: 120000,
  walls: [
    {
      id: 'ext_atr_pillar_nw',
      x: 460,
      y: 310,
      w: 72,
      h: 72,
      kind: 'pillar',
      blocksLight: true,
      solid: true,
      label: 'ATRIUM PILLAR NW',
    },
    {
      id: 'ext_atr_pillar_ne',
      x: 1068,
      y: 310,
      w: 72,
      h: 72,
      kind: 'pillar',
      blocksLight: true,
      solid: true,
      label: 'ATRIUM PILLAR NE',
    },
    {
      id: 'ext_atr_pillar_sw',
      x: 460,
      y: 818,
      w: 72,
      h: 72,
      kind: 'pillar',
      blocksLight: true,
      solid: true,
      label: 'ATRIUM PILLAR SW',
    },
    {
      id: 'ext_atr_pillar_se',
      x: 1068,
      y: 818,
      w: 72,
      h: 72,
      kind: 'pillar',
      blocksLight: true,
      solid: true,
      label: 'ATRIUM PILLAR SE',
    },
  ],
  coverObstacles: [
    {
      id: 'ext_atr_desk_n',
      x: 690,
      y: 200,
      w: 220,
      h: 48,
      kind: 'desk',
      blocksLight: true,
      solid: true,
      label: 'NORTH SECURITY BARRICADE',
    },
    {
      id: 'ext_atr_desk_s',
      x: 690,
      y: 952,
      w: 220,
      h: 48,
      kind: 'desk',
      blocksLight: true,
      solid: true,
      label: 'SOUTH TRIAGE COUNTER',
    },
    {
      id: 'ext_atr_glass_w',
      x: 340,
      y: 530,
      w: 24,
      h: 140,
      kind: 'cell_bars',
      blocksLight: false,
      solid: true,
      label: 'BALLISTIC GLASS COVER',
    },
    {
      id: 'ext_atr_glass_e',
      x: 1236,
      y: 530,
      w: 24,
      h: 140,
      kind: 'cell_bars',
      blocksLight: false,
      solid: true,
      label: 'BALLISTIC GLASS COVER',
    },
  ],
  waterZones: [],
  catwalkBridges: [
    {
      id: 'ext_atr_catwalk_w',
      x: 180,
      y: 260,
      w: 120,
      h: 680,
      kind: 'catwalk_grate',
      blocksLight: false,
      solid: false,
      label: 'WEST FLANKING CATWALK',
    },
    {
      id: 'ext_atr_catwalk_e',
      x: 1300,
      y: 260,
      w: 120,
      h: 680,
      kind: 'catwalk_grate',
      blocksLight: false,
      solid: false,
      label: 'EAST FLANKING CATWALK',
    },
  ],
  coreZone: null,
  spawnGates: [
    {id: 'gate_atr_n', x: 800, y: 88, label: 'NORTH BREACH GATE', edge: 'N'},
    {id: 'gate_atr_s', x: 800, y: 1112, label: 'SOUTH BREACH GATE', edge: 'S'},
    {id: 'gate_atr_w', x: 88, y: 600, label: 'WEST BREACH GATE', edge: 'W'},
    {id: 'gate_atr_e', x: 1512, y: 600, label: 'EAST BREACH GATE', edge: 'E'},
  ],
  timePylons: [
    {id: 'pylon_atr_nw', x: 240, y: 170, bonusSec: 15},
    {id: 'pylon_atr_ne', x: 1360, y: 170, bonusSec: 30},
    {id: 'pylon_atr_sw', x: 240, y: 1030, bonusSec: 15},
  ],
  interactiveHazards: [
    {
      id: 'ext_hz_atr_drum_nw',
      kind: 'fuel_drum',
      hazardKind: 'fuel_drum',
      x: 610,
      y: 410,
      label: 'DETONATE FUEL DRUM',
      radius: 185,
    },
    {
      id: 'ext_hz_atr_drum_ne',
      kind: 'fuel_drum',
      hazardKind: 'fuel_drum',
      x: 990,
      y: 410,
      label: 'DETONATE FUEL DRUM',
      radius: 185,
    },
    {
      id: 'ext_hz_atr_drum_sw',
      kind: 'fuel_drum',
      hazardKind: 'fuel_drum',
      x: 610,
      y: 790,
      label: 'DETONATE FUEL DRUM',
      radius: 185,
    },
    {
      id: 'ext_hz_atr_drum_se',
      kind: 'fuel_drum',
      hazardKind: 'fuel_drum',
      x: 990,
      y: 790,
      label: 'DETONATE FUEL DRUM',
      radius: 185,
    },
  ],
  securityRelays: [
    {id: 'relay_atr_w', label: 'RELAY 01', x: 240, y: 340, radius: 64},
    {id: 'relay_atr_e', label: 'RELAY 02', x: 1360, y: 860, radius: 64},
  ],
  extractionZone: {
    x: 800,
    y: 600,
    radius: 74,
    label: 'Helipad Extraction Beacon',
  },
  playerSpawn: {x: 800, y: 725},
  dropPodLanding: {x: 800, y: 445},
  lights: [
    {
      x: 800,
      y: 600,
      radius: 420,
      color: '#2EC4B6',
      flickerSpeed: 1.5,
      flickerPhase: 0.2,
      intensity: 0.48,
    },
    {
      x: 460,
      y: 340,
      radius: 260,
      color: '#FFF3B0',
      flickerSpeed: 2.1,
      flickerPhase: 1.0,
      intensity: 0.36,
    },
    {
      x: 1140,
      y: 860,
      radius: 260,
      color: '#F4A261',
      flickerSpeed: 2.8,
      flickerPhase: 1.8,
      intensity: 0.36,
    },
  ],
  bloodTrails: [
    {x1: 310, y1: 600, x2: 660, y2: 600, width: 14},
    {x1: 940, y1: 600, x2: 1290, y2: 600, width: 14},
  ],
  features: [
    '1600×1200 clinical lobby with 4 central pillars & twin flanking catwalks',
    '4 shootable / [E] Explosive Fuel Drums (185px concussive blast)',
    '3 Aegis Time Pylons (2x +15s Cyan & 1x +30s Amber) + Helipad Beacon',
  ],
});

export const ARENA_02: ExtractionArenaBlueprint = deepFreezeBlueprint({
  id: 'ext_flooded',
  codeAlias: 'ARENA_02',
  number: 2,
  code: 'ARENA 02 // B1',
  name: 'Flooded Hydro-Processing Bay',
  hudTitle: 'PROTOCOL: EXTRACTION — FLOODED HYDRO-PROCESSING BAY',
  subtitle:
    'Industrial 1600×1200 drainage bay with ankle-deep water channels, dry catwalk bridges, and 4 High-Voltage Shock Conduits.',
  floor: 'B1',
  floorLabel: 'B1 FLOODED HYDRO BAY',
  width: 1600,
  height: 1200,
  ambientDarkness: 0.82,
  floorTint: '#07151F',
  accentColor: '#67E8F9',
  hazardName: '4x High-Voltage Shock Conduits',
  hazardSummary:
    'Surge [E] or shoot Conduits to chain lightning arcs across enemies standing in water channels (25s recharge).',
  sRankTargetScore: 150000,
  walls: [
    {
      id: 'ext_fl_pillar_nw',
      x: 615,
      y: 425,
      w: 56,
      h: 56,
      kind: 'pillar',
      blocksLight: true,
      solid: true,
      label: 'CATWALK SUPPORT NW',
    },
    {
      id: 'ext_fl_pillar_se',
      x: 929,
      y: 719,
      w: 56,
      h: 56,
      kind: 'pillar',
      blocksLight: true,
      solid: true,
      label: 'CATWALK SUPPORT SE',
    },
  ],
  coverObstacles: [
    {
      id: 'ext_fl_tank_nw',
      x: 340,
      y: 280,
      w: 165,
      h: 92,
      kind: 'filtration_tank',
      blocksLight: true,
      solid: true,
      label: 'HYDRO PUMP NW',
    },
    {
      id: 'ext_fl_tank_ne',
      x: 1095,
      y: 280,
      w: 165,
      h: 92,
      kind: 'filtration_tank',
      blocksLight: true,
      solid: true,
      label: 'HYDRO PUMP NE',
    },
    {
      id: 'ext_fl_tank_sw',
      x: 340,
      y: 828,
      w: 165,
      h: 92,
      kind: 'filtration_tank',
      blocksLight: true,
      solid: true,
      label: 'HYDRO PUMP SW',
    },
    {
      id: 'ext_fl_tank_se',
      x: 1095,
      y: 828,
      w: 165,
      h: 92,
      kind: 'filtration_tank',
      blocksLight: true,
      solid: true,
      label: 'HYDRO PUMP SE',
    },
  ],
  waterZones: [
    {
      id: 'ext_fl_water_nw',
      x: 150,
      y: 140,
      w: 490,
      h: 330,
      kind: 'water_puddle',
      blocksLight: false,
      solid: false,
    },
    {
      id: 'ext_fl_water_ne',
      x: 960,
      y: 140,
      w: 490,
      h: 330,
      kind: 'water_puddle',
      blocksLight: false,
      solid: false,
    },
    {
      id: 'ext_fl_water_sw',
      x: 150,
      y: 730,
      w: 490,
      h: 330,
      kind: 'water_puddle',
      blocksLight: false,
      solid: false,
    },
    {
      id: 'ext_fl_water_se',
      x: 960,
      y: 730,
      w: 490,
      h: 330,
      kind: 'water_puddle',
      blocksLight: false,
      solid: false,
    },
  ],
  catwalkBridges: [
    {
      id: 'ext_fl_grate_ns',
      x: 710,
      y: 120,
      w: 180,
      h: 960,
      kind: 'catwalk_grate',
      blocksLight: false,
      solid: false,
      label: 'MAIN CATWALK SPINE',
    },
    {
      id: 'ext_fl_grate_we',
      x: 160,
      y: 520,
      w: 1280,
      h: 160,
      kind: 'catwalk_grate',
      blocksLight: false,
      solid: false,
      label: 'CROSS CATWALK BRIDGE',
    },
  ],
  coreZone: null,
  spawnGates: [
    {id: 'gate_fl_n', x: 800, y: 88, label: 'NORTH SLUICE GATE', edge: 'N'},
    {id: 'gate_fl_s', x: 800, y: 1112, label: 'SOUTH SLUICE GATE', edge: 'S'},
    {id: 'gate_fl_w', x: 88, y: 600, label: 'WEST DRAIN GATE', edge: 'W'},
    {id: 'gate_fl_e', x: 1512, y: 600, label: 'EAST DRAIN GATE', edge: 'E'},
  ],
  timePylons: [
    {id: 'pylon_fl_nw', x: 225, y: 185, bonusSec: 15},
    {id: 'pylon_fl_ne', x: 1375, y: 185, bonusSec: 30},
    {id: 'pylon_fl_se', x: 1375, y: 1015, bonusSec: 15},
  ],
  interactiveHazards: [
    {
      id: 'ext_hz_fl_nw',
      kind: 'shock_conduit',
      hazardKind: 'shock_conduit',
      x: 650,
      y: 280,
      label: 'SURGE HV SHOCK CONDUIT',
      radius: 260,
    },
    {
      id: 'ext_hz_fl_ne',
      kind: 'shock_conduit',
      hazardKind: 'shock_conduit',
      x: 950,
      y: 280,
      label: 'SURGE HV SHOCK CONDUIT',
      radius: 260,
    },
    {
      id: 'ext_hz_fl_sw',
      kind: 'shock_conduit',
      hazardKind: 'shock_conduit',
      x: 650,
      y: 920,
      label: 'SURGE HV SHOCK CONDUIT',
      radius: 260,
    },
    {
      id: 'ext_hz_fl_se',
      kind: 'shock_conduit',
      hazardKind: 'shock_conduit',
      x: 950,
      y: 920,
      label: 'SURGE HV SHOCK CONDUIT',
      radius: 260,
    },
  ],
  securityRelays: [
    {id: 'relay_fl_w', label: 'RELAY 01', x: 420, y: 600, radius: 64},
    {id: 'relay_fl_e', label: 'RELAY 02', x: 1180, y: 600, radius: 64},
  ],
  extractionZone: {
    x: 800,
    y: 600,
    radius: 74,
    label: 'Sub-Level Lift Extraction Beacon',
  },
  playerSpawn: {x: 800, y: 725},
  dropPodLanding: {x: 800, y: 445},
  lights: [
    {
      x: 800,
      y: 600,
      radius: 400,
      color: '#67E8F9',
      flickerSpeed: 3.1,
      flickerPhase: 0.4,
      intensity: 0.46,
    },
    {
      x: 340,
      y: 280,
      radius: 260,
      color: '#D90429',
      flickerSpeed: 6.4,
      flickerPhase: 1.5,
      intensity: 0.36,
    },
    {
      x: 1260,
      y: 920,
      radius: 260,
      color: '#F4A261',
      flickerSpeed: 4.1,
      flickerPhase: 2.3,
      intensity: 0.36,
    },
  ],
  bloodTrails: [{x1: 260, y1: 600, x2: 1340, y2: 600, width: 16}],
  features: [
    '1600×1200 flooded drainage bay with dry steel catwalk bridges',
    '4 High-Voltage Shock Conduits chaining lightning arcs across water channels',
    '3 Aegis Time Pylons (2x +15s Cyan & 1x +30s Amber) + Sub-Level Lift Beacon',
  ],
});

export const ARENA_03: ExtractionArenaBlueprint = deepFreezeBlueprint({
  id: 'ext_reactor',
  codeAlias: 'ARENA_03',
  number: 3,
  code: 'ARENA 03 // B2',
  name: 'Cryo-Reactor Vault Core',
  hudTitle: 'PROTOCOL: EXTRACTION — CRYO-REACTOR VAULT CORE',
  subtitle:
    'Sub-zero 1600×1200 containment ring orbiting an elevated central reactor core with 4 Pressurized Cryo-Nitrogen Canisters.',
  floor: 'B2',
  floorLabel: 'B2 SUB-ZERO VAULT',
  width: 1600,
  height: 1200,
  ambientDarkness: 0.82,
  floorTint: '#08121B',
  accentColor: '#F59E0B',
  hazardName: '4x Pressurized Cryo-Nitrogen Canisters',
  hazardSummary:
    'Rupture [E] or shoot Pressurized Cryo-N2 Canisters to flash-freeze pursuing waves for 3.5s (25s recharge).',
  sRankTargetScore: 180000,
  walls: [
    {
      id: 'ext_rea_oct_nw',
      x: 18,
      y: 18,
      w: 220,
      h: 180,
      kind: 'octagonal_corner',
      chamfer: 'nw',
      blocksLight: true,
      solid: true,
    },
    {
      id: 'ext_rea_oct_ne',
      x: 1362,
      y: 18,
      w: 220,
      h: 180,
      kind: 'octagonal_corner',
      chamfer: 'ne',
      blocksLight: true,
      solid: true,
    },
    {
      id: 'ext_rea_oct_sw',
      x: 18,
      y: 1002,
      w: 220,
      h: 180,
      kind: 'octagonal_corner',
      chamfer: 'sw',
      blocksLight: true,
      solid: true,
    },
    {
      id: 'ext_rea_oct_se',
      x: 1362,
      y: 1002,
      w: 220,
      h: 180,
      kind: 'octagonal_corner',
      chamfer: 'se',
      blocksLight: true,
      solid: true,
    },
    {
      id: 'ext_rea_core',
      x: 700,
      y: 500,
      w: 200,
      h: 200,
      kind: 'reactor_core',
      blocksLight: true,
      solid: true,
      label: 'CRYO-REACTOR CORE',
    },
  ],
  coverObstacles: [
    {
      id: 'ext_rea_pillar_nw',
      x: 360,
      y: 290,
      w: 64,
      h: 64,
      kind: 'cryo_manifold',
      blocksLight: true,
      solid: true,
      label: 'CRYO MANIFOLD NW',
    },
    {
      id: 'ext_rea_pillar_ne',
      x: 1176,
      y: 290,
      w: 64,
      h: 64,
      kind: 'cryo_manifold',
      blocksLight: true,
      solid: true,
      label: 'CRYO MANIFOLD NE',
    },
    {
      id: 'ext_rea_pillar_sw',
      x: 360,
      y: 846,
      w: 64,
      h: 64,
      kind: 'cryo_manifold',
      blocksLight: true,
      solid: true,
      label: 'CRYO MANIFOLD SW',
    },
    {
      id: 'ext_rea_pillar_se',
      x: 1176,
      y: 846,
      w: 64,
      h: 64,
      kind: 'cryo_manifold',
      blocksLight: true,
      solid: true,
      label: 'CRYO MANIFOLD SE',
    },
    {
      id: 'ext_rea_rack_w',
      x: 185,
      y: 540,
      w: 48,
      h: 120,
      kind: 'server_rack',
      blocksLight: true,
      solid: true,
      label: 'CRYO CONTROL RACK W',
    },
    {
      id: 'ext_rea_rack_e',
      x: 1367,
      y: 540,
      w: 48,
      h: 120,
      kind: 'server_rack',
      blocksLight: true,
      solid: true,
      label: 'CRYO CONTROL RACK E',
    },
  ],
  waterZones: [],
  catwalkBridges: [],
  coreZone: {x: 800, y: 600, radius: 340},
  spawnGates: [
    {id: 'gate_rea_n', x: 800, y: 92, label: 'NORTH VAULT GATE', edge: 'N'},
    {id: 'gate_rea_s', x: 800, y: 1108, label: 'SOUTH VAULT GATE', edge: 'S'},
    {id: 'gate_rea_w', x: 92, y: 600, label: 'WEST VAULT GATE', edge: 'W'},
    {id: 'gate_rea_e', x: 1508, y: 600, label: 'EAST VAULT GATE', edge: 'E'},
  ],
  timePylons: [
    {id: 'pylon_rea_nw', x: 265, y: 205, bonusSec: 15},
    {id: 'pylon_rea_ne', x: 1335, y: 205, bonusSec: 30},
    {id: 'pylon_rea_sw', x: 265, y: 995, bonusSec: 15},
  ],
  interactiveHazards: [
    {
      id: 'ext_hz_rea_nw',
      kind: 'cryo_canister',
      hazardKind: 'cryo_canister',
      x: 545,
      y: 380,
      label: 'RUPTURE CRYO-N2 CANISTER',
      radius: 210,
    },
    {
      id: 'ext_hz_rea_ne',
      kind: 'cryo_canister',
      hazardKind: 'cryo_canister',
      x: 1055,
      y: 380,
      label: 'RUPTURE CRYO-N2 CANISTER',
      radius: 210,
    },
    {
      id: 'ext_hz_rea_sw',
      kind: 'cryo_canister',
      hazardKind: 'cryo_canister',
      x: 545,
      y: 820,
      label: 'RUPTURE CRYO-N2 CANISTER',
      radius: 210,
    },
    {
      id: 'ext_hz_rea_se',
      kind: 'cryo_canister',
      hazardKind: 'cryo_canister',
      x: 1055,
      y: 820,
      label: 'RUPTURE CRYO-N2 CANISTER',
      radius: 210,
    },
  ],
  securityRelays: [
    {id: 'relay_rea_nw', label: 'RELAY 01', x: 520, y: 215, radius: 64},
    {id: 'relay_rea_se', label: 'RELAY 02', x: 1080, y: 985, radius: 64},
  ],
  extractionZone: {
    x: 800,
    y: 975,
    radius: 74,
    label: 'Core Airlock Extraction Beacon',
  },
  playerSpawn: {x: 800, y: 845},
  dropPodLanding: {x: 800, y: 335},
  lights: [
    {
      x: 800,
      y: 600,
      radius: 440,
      color: '#67E8F9',
      flickerSpeed: 2.4,
      flickerPhase: 0.3,
      intensity: 0.5,
    },
    {
      x: 800,
      y: 600,
      radius: 250,
      color: '#D90429',
      flickerSpeed: 5.5,
      flickerPhase: 1.7,
      intensity: 0.35,
    },
    {
      x: 800,
      y: 975,
      radius: 240,
      color: '#2EC4B6',
      flickerSpeed: 2.0,
      flickerPhase: 0.9,
      intensity: 0.38,
    },
  ],
  bloodTrails: [
    {x1: 260, y1: 600, x2: 650, y2: 600, width: 18},
    {x1: 950, y1: 600, x2: 1340, y2: 600, width: 18},
  ],
  features: [
    '1600×1200 octagonal chamber with wide circular kiting lanes around core',
    '4 Pressurized Cryo-Nitrogen Canisters (210px 3.5s flash-freeze burst)',
    '3 Aegis Time Pylons (2x +15s Cyan & 1x +30s Amber) + Core Airlock Beacon',
  ],
});

export const EXTRACTION_ARENA_BLUEPRINTS: Readonly<
  Record<ExtractionArenaId, ExtractionArenaBlueprint>
> = Object.freeze({
  ext_atrium: ARENA_01,
  ext_flooded: ARENA_02,
  ext_reactor: ARENA_03,
});

export const EXTRACTION_ARENAS = EXTRACTION_ARENA_BLUEPRINTS;

export function getExtractionArenaBlueprint(
  arenaId?: string | null,
): ExtractionArenaBlueprint {
  return EXTRACTION_ARENA_BLUEPRINTS[resolveExtractionArenaId(arenaId)];
}

export function buildIsolatedExtractionRoomDef(
  arenaId?: string | null,
): RoomDef {
  const bp = getExtractionArenaBlueprint(arenaId);
  return {
    id: bp.id,
    floor: bp.floor,
    code: bp.code,
    name: bp.hudTitle,
    isSafeRoom: false,
    width: bp.width,
    height: bp.height,
    ambientDarkness: bp.ambientDarkness,
    floorTint: bp.floorTint,
    obstacles: [
      ...bp.walls.map((o) => ({...o})),
      ...bp.coverObstacles.map((o) => ({...o})),
      ...bp.waterZones.map((o) => ({...o})),
      ...bp.catwalkBridges.map((o) => ({...o})),
    ],
    doors: [],
    hotspots: [],
    lights: bp.lights.map((l) => ({...l})),
    bloodTrails: bp.bloodTrails.map((b) => ({...b})),
  };
}
