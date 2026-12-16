export type FloorId = '1F' | 'B1' | 'B2' | 'S00';

export type LocaleCode =
  | 'EN'
  | 'VI'
  | 'ZH'
  | 'JA'
  | 'KO'
  | 'ES'
  | 'PT'
  | 'FR'
  | 'DE'
  | 'RU';

export type DifficultyId = 'standard' | 'hardcore' | 'nightmare';

export type OutfitId =
  | 'standard_issue'
  | 'retro_1998'
  | 'sealed_hazmat'
  | 'shadow_spec_ops'
  | 'noir_1920s';

export type VisualFilterId =
  | 'STANDARD'
  | 'RETRO_1998'
  | 'CRYO_OPTICS'
  | 'CYBER_NOIR'
  | 'DETECTIVE_NOIR_1920';

export type VisualFilterSetting = 'AUTO' | VisualFilterId;

export type JokeEndingId =
  | 'shiba_protocol'
  | 'ufo_extraction'
  | 'architect_coffee';

export type EndingId =
  | 'ending_01'
  | 'ending_02'
  | 'ending_03'
  | 'ending_04'
  | 'ending_05'
  | 'ending_06'
  | 'ending_07'
  | 'ending_08'
  | 'ending_09'
  | 'ending_10'
  | 'ending_11'
  | 'ending_12';

export type AnomalyClueId =
  | 'anom_shiba_note'
  | 'anom_shiba_key'
  | 'anom_shiba_ending'
  | 'anom_ufo_memo'
  | 'anom_ufo_cap1'
  | 'anom_ufo_cap2'
  | 'anom_ufo_cap3'
  | 'anom_ufo_ending'
  | 'anom_dev_tape5'
  | 'anom_dev_ending';

export type PartnerState =
  | 'UNINJURED'
  | 'SEPARATED'
  | 'WOUNDED'
  | 'INJURED_EXTRACTED'
  | 'LOST'
  | 'SACRIFICED';

export type Defeat1Variant =
  | 'defeat_1a_swarm'
  | 'defeat_1b_acid_cryo'
  | 'defeat_1c_warden_slam';

export type Defeat2Variant =
  | 'defeat_2a_b105_shutter'
  | 'defeat_2b_b112_steam'
  | 'defeat_2c_b2_partner_down';

export type CutsceneShotFormatId =
  | 'ESTABLISHING_WIDE'
  | 'TACTICAL_CLOSEUP'
  | 'PARTITION_TWOSHOT'
  | 'LOW_ANGLE_THREAT'
  | 'HANDHELD_TREMOR'
  | 'MACRO_INSPECT';

export type AirlockRescuePhase =
  | 'UNDISCOVERED'
  | 'OXYGEN_COUNTDOWN'
  | 'BATTERY_WAVE'
  | 'RESCUED'
  | 'FAILED';

export type TheaterRescuePhase =
  | 'WAITING'
  | 'ACTIVE_WINDOW'
  | 'RESCUED'
  | 'WOUNDED_ESCAPE';

export type B207AcidCheckPhase =
  | 'WAITING'
  | 'DOWNED_ACID'
  | 'SAVED'
  | 'SACRIFICED';

export type B213SnarePhase = 'WAITING' | 'SNARED' | 'SAVED' | 'SACRIFICED';

export type DarkroomDevelopPhase = 'IDLE' | 'DEVELOPING' | 'READY' | 'DONE';

export type CryoSynthCyclePhase = 'IDLE' | 'DISTILLING' | 'READY' | 'DONE';

export type RoomId =
  // Zone 1: Floor 1F — Administration & Quarantine Perimeter (11 Purpose-Driven Rooms)
  | 'reception' // 1F-01 Front Gate & Guard Booth
  | 'breakroom' // 1F-02 Staff Breakroom (Safe Room 01)
  | 'f1_toolshed' // 1F-03 Botanical Pump & Tool Shed
  | 'atrium' // 1F-04 Main Reception Atrium
  | 'greenhouse' // 1F-05 West Botanical Greenhouse
  | 'medical' // 1F-06 Medical Triage Ward
  | 'f1_pharmacy' // 1F-07 Cold Pharmacy Storage
  | 'f1_quarantine' // 1F-08 North Quarantine Corridor (L-Shaped Spine)
  | 'f1_study' // 1F-09 Director's Private Study
  | 'security' // 1F-10 Security Ops & CCTV Room
  | 'f1_armory' // 1F-11 Evidence & Armory Vault
  // Zone 2: Sub-Level B1 — Engineering & Necrogenesis Ward (14 Purpose-Driven Rooms)
  | 'b1_airlock' // B1-01 B1 Service Lift & Decon Airlock
  | 'b1_duct' // B1-02 Decon Bypass & Utility Duct
  | 'b1_darkroom' // B1-03 Photographic Darkroom (Safe Room 02)
  | 'b1_freight_lobby' // B1-04 B2 Access Freight Lobby
  | 'b1_autopsy' // B1-05 Autopsy & Evidence Lab
  | 'b1_morgue' // B1-06 Forensic Morgue & Cold Storage
  | 'b1_generator' // B1-07 Main Power & Generator Hall
  | 'b1_pump_bay' // B1-08 Pump & Filtration Bay
  | 'b1_watchpost' // B1-09 Sub-Level Security Watchpost
  | 'b1_archive_vault' // B1-10 Specimen Archive Vault
  | 'b1_flooded_corridor' // B1-11 Flooded Sub-Level Corridor
  | 'b1_operating_theater' // B1-12 Neural-Splicing Operating Theater
  | 'b1_surgical_prep' // B1-13 Surgical Prep & Sterilization Room
  | 'b1_warden_bay' // B1-14 Bio-Warden Containment Bay
  // Zone 3: Sub-Level B2 — Cryo-Research & Zero Hour Core (15 Purpose-Driven Rooms: B2-01..15)
  | 'b2_freight_landing' // B2-01 B2 Freight Landing
  | 'b2_ladder_shaft' // B2-02 B1 Emergency Ladder Shaft
  | 'b2_saferoom' // B2-03 Maintenance Bunk (Safe Room 03)
  | 'b2_reagent_store' // B2-04 Reagent & Catalyst Store
  | 'b2_cryolab' // B2-05 Sub-Zero Cryo-Synthesis Lab
  | 'b2_cryo_vault' // B2-06 Cryo-Storage Vault
  | 'b2_tunnels' // B2-07 Waste Disposal & Acid Aqueduct
  | 'b2_ventilation_bay' // B2-08 Thermal Ventilation Bay
  | 'b2_incubation_bay' // B2-09 Specimen Incubation Bay
  | 'b2_control_bridge' // B2-10 Reactor Control Bridge
  | 'b2_ring_corridor' // B2-11 Cryo-Containment Ring Corridor
  | 'b2_data_archive' // B2-12 Executive Data Archive
  | 'b2_reactor' // B2-13 Central Bio-Reactor Core
  | 'b2_coolant_tower' // B2-14 Auxiliary Coolant Tower
  | 'b2_elevator' // B2-15 Emergency Freight Elevator
  // Sector 00 — 100%-Mastery-Gated Architect's Observation Deck & Proving Ground
  | 'sector_00'
  // TR-00 // Containment Proving Range (Interactive Training Area)
  | 'training_range'
  // DEV-00..87 // AEGIS QA SANDBOX (5 Interconnected Rooms)
  | 'dev_sandbox'
  | 'dev_range'
  | 'dev_arena'
  | 'dev_stage'
  | 'dev_87'
  // Protocol: Extraction Wave-Survival Arcade Arenas (3 Arenas)
  | 'ext_atrium'
  | 'ext_flooded'
  | 'ext_reactor';

export type ExtractionArenaId = 'ext_atrium' | 'ext_flooded' | 'ext_reactor';

export type OperativeId = 'vance' | 'elena';

export type OperativeAnimationState =
  | 'DEATH'
  | 'HURT'
  | 'ATTACK'
  | 'SHOOT'
  | 'HUMAN_CRAWL'
  | 'RUN'
  | 'WALK'
  | 'IDLE';

export type WeaponItemId =
  | 'pistol_9mm'
  | 'revolver_38'
  | 'smg_compact'
  | 'shotgun_riot'
  | 'grenade_launcher'
  | 'magnum_44'
  | 'cryo_rifle'
  | 'cryo_heavy_rig'
  | 'combat_knife'
  | 'stun_baton'
  | 'vibro_blade'
  | 'overcharged_baton'
  | 'smg_infinite'
  | 'rail_pistol'
  | 'aegis_disruptor';

export type WeaponId = WeaponItemId;

export type FirearmWeaponId =
  | 'pistol_9mm'
  | 'revolver_38'
  | 'smg_compact'
  | 'shotgun_riot'
  | 'grenade_launcher'
  | 'magnum_44'
  | 'cryo_rifle'
  | 'cryo_heavy_rig'
  | 'smg_infinite'
  | 'rail_pistol'
  | 'aegis_disruptor';

export type GrenadeLauncherAmmoMode = 'acid' | 'incendiary';

export type EmblemItemId = 'emblem_sun' | 'emblem_moon' | 'emblem_star';

export type SocketedEmblemKey = 'sun' | 'moon' | 'star';

export type KeyItemId =
  | 'security_override_card'
  | 'lab_access_badge'
  | 'bolt_cutters'
  | 'f1_herbicide_reagent'
  | 'f1_herbicide_spray'
  | 'silver_directors_key'
  | 'armory_code_1f'
  | 'daniel_vance_id'
  | 'daniel_vance_visor_radio'
  | 'b2_override_keycard'
  | 'brass_family_locket'
  | 'master_cryo_catalyst'
  | 'aegis_whistleblower_drive'
  | 'cryo_keycard'
  | 'unexposed_film_roll'
  | 'developed_vault_photo'
  | 'fuse_400a'
  | 'neural_collar_schematic'
  | 'keycard_morgue'
  | 'keycard_armory'
  | 'valve_handle'
  | 'copper_wire'
  | 'chem_reagent'
  | 'cryo_catalyst_base'
  | 'botanical_extract'
  | 'cryo_necrosis_neutralizer'
  | 'concentrated_herbicide'
  | 'necrogenesis_master_ledger'
  | 'tarnished_bone_key'
  | 'stellar_capacitor_1'
  | 'stellar_capacitor_2'
  | 'stellar_capacitor_3'
  | 'architect_override_card';

export type EquippedWeapon = WeaponItemId | 'unarmed';

export type ItemId =
  | 'pistol_9mm'
  | 'revolver_38'
  | 'smg_compact'
  | 'shotgun_riot'
  | 'grenade_launcher'
  | 'magnum_44'
  | 'cryo_rifle'
  | 'cryo_heavy_rig'
  | 'combat_knife'
  | 'stun_baton'
  | 'vibro_blade'
  | 'overcharged_baton'
  | 'smg_infinite'
  | 'rail_pistol'
  | 'aegis_disruptor'
  | 'ammo_9mm'
  | 'ammo_38'
  | 'ammo_smg'
  | 'ammo_shotgun'
  | 'ammo_magnum'
  | 'ammo_cryo_cell'
  | 'ammo_acid_rounds'
  | 'ammo_incendiary_rounds'
  | 'flashbang'
  | 'frag_grenade'
  | 'cryo_canister'
  | 'stun_overcharge_cell'
  | 'shock_wire_snare'
  | 'green_herb'
  | 'red_herb'
  | 'blue_herb'
  | 'chem_fluid'
  | 'scrap_metal'
  | 'med_spray'
  | 'detox_bio_booster'
  | 'antidote_gel'
  | 'enhanced_biogel'
  | 'full_biogel'
  | 'gunpowder'
  | 'high_grade_gunpowder'
  | 'casings'
  | 'upgrade_extended_barrel'
  | 'upgrade_reinforced_stock'
  | 'upgrade_custom_parts'
  | 'upgrade_laser_focus'
  | 'save_disk'
  | 'keycard_alpha'
  | 'security_override_card'
  | 'lab_access_badge'
  | 'bolt_cutters'
  | 'f1_herbicide_reagent'
  | 'f1_herbicide_spray'
  | 'silver_directors_key'
  | 'armory_code_1f'
  | 'daniel_vance_id'
  | 'daniel_vance_visor_radio'
  | 'b2_override_keycard'
  | 'brass_family_locket'
  | 'master_cryo_catalyst'
  | 'aegis_whistleblower_drive'
  | 'tactical_compensator_9mm'
  | 'cryo_keycard'
  | 'unexposed_film_roll'
  | 'developed_vault_photo'
  | 'fuse_400a'
  | 'neural_collar_schematic'
  | 'keycard_morgue'
  | 'keycard_armory'
  | 'valve_handle'
  | 'copper_wire'
  | 'chem_reagent'
  | 'cryo_catalyst_base'
  | 'botanical_extract'
  | 'cryo_necrosis_neutralizer'
  | 'concentrated_herbicide'
  | 'necrogenesis_master_ledger'
  | 'tarnished_bone_key'
  | 'stellar_capacitor_1'
  | 'stellar_capacitor_2'
  | 'stellar_capacitor_3'
  | 'architect_override_card'
  | 'emblem_sun'
  | 'emblem_moon'
  | 'emblem_star'
  | 'ballistic_vest'
  | 'hazmat_coat'
  | 'tactical_flashlight'
  | 'bio_scanner'
  | 'tactical_pouch'
  | 'drop_leg_holster'
  | 'bio_stimulant'
  | 'field_manual'
  | 'endurance_stim'
  | 'lithium_battery'
  | 'lens_repair_kit'
  | 'glass_bottle';

export type InventoryItemId = ItemId;

export type FlashlightOperationalState =
  | 'HIGH_OUTPUT'
  | 'LOW_FLICKER'
  | 'EMERGENCY_RED'
  | 'OFF';

export type CompassRotation = 0 | 90 | 180 | 270;

export interface PedestalSocketState {
  emblem: EmblemItemId | null;
  rotation: CompassRotation;
}

export interface OperativeUpgrades {
  pouchCount: number;
  holsterStrapUnlocked: boolean;
  bioStimCount: number;
  fieldManualCount: number;
  enduranceStimCount: number;
  sidearmBarrelUpgraded?: boolean;
  heavyStockUpgraded?: boolean;
  customPartsUpgraded?: boolean;
  laserFocusUpgraded?: boolean;
  compensatorUpgraded?: boolean;
}

export type ReactorSiegePhase = 'IDLE' | 'ACTIVE' | 'COMPLETED';

export interface ReactorTendrilNode {
  id: string;
  baseAngle: number;
  baseX: number;
  baseY: number;
  cystX: number;
  cystY: number;
  active: boolean;
  respawnTimer: number;
  lashPhase: number;
  hitFlashTimer: number;
}

export interface WeaponMagazineState {
  pistol_9mm: number;
  revolver_38: number;
  smg_compact: number;
  shotgun_riot: number;
  grenade_launcher: number;
  magnum_44: number;
  cryo_rifle: number;
  cryo_heavy_rig?: number;
  smg_infinite: number;
  rail_pistol: number;
  aegis_disruptor: number;
}

export type FieldCraftRecipeId =
  | 'craft_med_spray'
  | 'craft_detox_booster'
  | 'craft_ammo_9mm'
  | 'craft_ammo_shotgun'
  | 'craft_acoustic_decoy'
  | 'craft_shrapnel_grenade'
  | 'craft_cryo_cells'
  | 'craft_cryo_canister'
  | 'craft_shock_snare';

export type UtilityAimKind = 'DECOY_G' | 'GRENADE_V' | 'SNARE_T';

export interface ActiveUtilityAimState {
  kind: UtilityAimKind;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  aimAngle: number;
}

export interface ArmedFloorGrenade {
  id: string;
  roomId: RoomId;
  x: number;
  y: number;
  fuseTimer: number;
  maxFuse: number;
  tickAccum: number;
}

export interface FloorScorchDecal {
  id: string;
  roomId: RoomId;
  x: number;
  y: number;
  radius: number;
  seed: number;
  kind?: 'scorch' | 'bio_ichor' | 'frost';
  color?: string;
}

export interface ActiveFieldCraftState {
  recipeId: FieldCraftRecipeId;
  label: string;
  elapsed: number;
  duration: number;
  accentColor: string;
  tickAccum: number;
  tickStep: number;
}

export interface ShockWireSnare {
  id: string;
  roomId: RoomId;
  x: number;
  y: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  armed: boolean;
  triggeredFlashTimer: number;
}

export interface InventorySlot {
  uid: string;
  itemId: ItemId;
  quantity: number;
}

export interface RectObstacle {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind:
    | 'wall'
    | 'pillar'
    | 'desk'
    | 'statue'
    | 'locker'
    | 'chest'
    | 'terminal'
    | 'elevator'
    | 'generator'
    | 'synthesizer'
    | 'reactor_core'
    | 'zapping_locker'
    | 'vines'
    | 'cryo_table'
    | 'cell_bars'
    | 'workbench'
    | 'crate_stack'
    | 'glass_planter'
    | 'glass_partition'
    | 'gurney_divider'
    | 'bookshelf'
    | 'armory_cage'
    | 'chair'
    | 'turbine_block'
    | 'filtration_tank'
    | 'morgue_drawer_bank'
    | 'autopsy_table'
    | 'railing_barrier'
    | 'bulkhead_divider'
    | 'cargo_pallet'
    | 'steam_pipe'
    | 'catwalk_grate'
    | 'water_puddle'
    | 'octagonal_corner'
    | 'console_island'
    | 'server_rack'
    | 'cryo_manifold'
    | 'reagent_shelf'
    | 'vent_blower'
    | 'cryo_pod'
    | 'structural_wall';
  blocksLight: boolean;
  solid?: boolean;
  chamfer?: 'nw' | 'ne' | 'sw' | 'se';
  label?: string;
}

export type DoorLockKind =
  | 'none'
  | 'emblem_3_lift'
  | 'guard_shutter'
  | 'chained_cutters'
  | 'silver_key'
  | 'armory_code'
  | 'one_way_shortcut'
  | 'b2_freight_bulkhead'
  | 'b2_ladder_shortcut'
  | 'b1_morgue_oneway'
  | 'b1_warden_oneway'
  | 'blue_keycard'
  | 'red_keycard'
  | 'unpowered_blast'
  | 'mutated_vines'
  | 'b210_bulkhead'
  | 'scenario_vance'
  | 'scenario_elena'
  | 'aegis_override'
  | 'architect_mastery';

export interface RoomDoor {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  orientation: 'horizontal' | 'vertical';
  targetRoom: RoomId;
  spawnX: number;
  spawnY: number;
  spawnAngle: number;
  targetSpawn?: {x: number; y: number};
  autoTraverse?: boolean;
  label: string;
  isSafeRoomDoor?: boolean;
  isElevator?: boolean;
  lockKind?: DoorLockKind;
  locked?: boolean;
  lockId?: string;
  lockLabel?: string;
  scenarioBypass?: OperativeId;
}

export interface InspectionHotspot {
  id: string;
  x: number;
  y: number;
  radius: number;
  title: string;
  speaker: 'VANCE' | 'ELENA' | 'SYSTEM';
  logText: string;
  elenaLogText?: string;
  voiceText?: string;
  elenaVoiceText?: string;
  reconKey?: 'statue' | 'elevator' | 'locker_clue';
  minDifficulty?: DifficultyId;
  scenarioOnly?: OperativeId;
  ngPlusOnly?: boolean;
  masteryOnly?: boolean;
  interactiveKind?:
    | 'hotspot'
    | 'storage_chest'
    | 'crt_terminal'
    | 'supply_locker'
    | 'surveillance_safe'
    | 'director_wall_safe'
    | 'cctv_monitor_wall'
    | 'guard_shutter_console'
    | 'herbicide_bench'
    | 'vine_pod_sun'
    | 'pharmacy_vault_moon'
    | 'armory_shortcut_latch'
    | 'daniel_vance_log'
    | 'clinical_trial_terminal'
    | 'breach_barricade'
    | 'diagnostic_terminal'
    | 'inspect_frozen_corporal'
    | 'purge_stage_one_vault'
    | 'b101_airlock_override'
    | 'darkroom_developing_bath'
    | 'b2_shortcut_ladder'
    | 'b202_ladder_latch'
    | 'lithium_recharge_station'
    | 'b203_wounded_partner'
    | 'b207_drawbridge_crank'
    | 'b210_bulkhead_console'
    | 'cryo_injection_port'
    | 'morgue_shortcut_latch'
    | 'b1_drainage_valve'
    | 'partner_walkie_relay'
    | 'warden_bay_shortcut_latch'
    | 'emblem_statue'
    | 'b1_elevator'
    | 'generator_breaker'
    | 'chem_synthesizer'
    | 'aegis_override'
    | 'surface_extraction'
    | 'zapping_locker_1'
    | 'zapping_locker_2'
    | 'mutated_vines_gate'
    | 'maintenance_workbench'
    | 'ng_shiba_note'
    | 'ng_shiba_microwave'
    | 'ng_shiba_hatch'
    | 'ng_ufo_memo'
    | 'ng_ufo_cap_1'
    | 'ng_ufo_cap_2'
    | 'ng_ufo_cap_3'
    | 'ng_ufo_beacon'
    | 'architect_bookshelf'
    | 's00_ammo_dispenser'
    | 's00_arena_spawner'
    | 's00_cipher_cage'
    | 's00_red_button'
    | 's00_tape_1'
    | 's00_tape_2'
    | 's00_tape_3'
    | 's00_tape_4'
    | 's00_tape_5'
    | 'dev_exit_pad'
    | 'dev_mrluke_cameo'
    | 'dev_test_keycard_door'
    | 'dev_evidence_station'
    | 'dev_weapon_rack'
    | 'dev_utility_rack'
    | 'dev_outfit_terminal'
    | 'dev_commentary_bay1'
    | 'dev_commentary_bay2'
    | 'dev_commentary_bay3'
    | 'dev_commentary_bay4'
    | 'dev_bay_1'
    | 'dev_bay_2'
    | 'dev_bay_3'
    | 'dev_bay_4'
    | 'dev_bay_5'
    | 'dev_cast_marcus'
    | 'dev_cast_elena'
    | 'dev_cast_daniel'
    | 'dev_cast_shiba'
    | 'dev_cast_mrluke'
    | 'dev_sector87_door'
    | 'dev_operative_swap'
    | 'dev_tier_1'
    | 'dev_tier_2'
    | 'dev_tier_3'
    | 'dev_tier_4'
    | 'dev_tier_5'
    | 'dev_wep_knife'
    | 'dev_wep_baton'
    | 'dev_wep_pistol'
    | 'dev_wep_revolver'
    | 'dev_wep_shotgun'
    | 'dev_wep_cryo'
    | 'dev_ammo_crate'
    | 'dev_dummy_toggle'
    | 'dev_spawn_husk'
    | 'dev_spawn_crawler'
    | 'dev_spawn_spitter'
    | 'dev_spawn_riot'
    | 'dev_spawn_warden'
    | 'dev_clear_arena'
    | 'dev_end_std10'
    | 'dev_end_hc11'
    | 'dev_end_nm12'
    | 'dev_voice_hale'
    | 'dev_voice_elena'
    | 'dev_voice_vance'
    | 'dev_cradle_test'
    | 'dev_relay_19'
    | 'dev_relay_87'
    | 'dev_relay_1987'
    | 'dev87_dj_booth';
}

export interface WorldPickup {
  id: string;
  roomId: RoomId;
  x: number;
  y: number;
  itemId: ItemId;
  quantity: number;
  collected: boolean;
  isPooledDrop?: boolean;
  magnetPull?: boolean;
  spawnedAtSec?: number;
}

export type LorePropKind = 'newspaper' | 'crt_email' | 'notepad' | 'cassette';

export interface WorldLoreCollectible {
  id: string;
  loreId: LoreIllustrationId;
  roomId: RoomId;
  x: number;
  y: number;
  propKind: LorePropKind;
  promptLabel: string;
  collected: boolean;
  minDifficulty?: DifficultyId;
}

export interface BreakableCrate {
  id: string;
  roomId: RoomId;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  broken: boolean;
  dropItemId: ItemId;
  dropQuantity: number;
  respawnTimer?: number;
  isBossEmergencyCrate?: boolean;
}

export interface CeilingLight {
  x: number;
  y: number;
  radius: number;
  color:
    | '#D90429'
    | '#F4A261'
    | '#2EC4B6'
    | '#67E8F9'
    | '#84CC16'
    | '#FFF3B0';
  flickerSpeed: number;
  flickerPhase: number;
  intensity: number;
}

export interface FloorBloodTrail {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
}

export type HuskBehaviorState =
  | 'PLAYING_DEAD'
  | 'PATROL'
  | 'INVESTIGATE'
  | 'CHASE'
  | 'WINDUP'
  | 'LUNGE'
  | 'SPIT_WINDUP'
  | 'STAGGER'
  | 'RECOVER'
  | 'DOWNED_KNEE'
  | 'DEAD';

export type EnemyVariantId =
  | 'husk'
  | 'acid_spitter'
  | 'blind_crawler'
  | 'armored_riot_husk'
  | 'bio_warden'
  | 'boss_goliath'
  | 'boss_hydra'
  | 'boss_apex_warden';

export type DeathCauseType =
  | 'bio_husk'
  | 'blind_crawler'
  | 'acid_spitter'
  | 'armored_riot_husk'
  | 'bio_warden'
  | 'boss';

export type DeathBossSubtype =
  | 'subject_04_goliath'
  | 'botanical_hydra'
  | 'apex_bio_warden'
  | 'zero_hour_sterilization';

export type HazardSourceId =
  | 'HUSK'
  | 'ARMORED_HUSK'
  | 'SPITTER_ACID'
  | 'BLIND_CRAWLER'
  | 'BIO_WARDEN'
  | 'APEX_BIO_WARDEN'
  | 'ZERO_HOUR';

export interface DamageSourceInfo {
  deathCauseType: DeathCauseType;
  lastHazardSource: HazardSourceId;
  causeOfDeathLabel: string;
  bossSubtype?: DeathBossSubtype;
  sourceId?: string;
}

export interface DeathRecord extends DamageSourceInfo {
  defeat1Variant?: Defeat1Variant;
  roomId: RoomId;
  roomCode: string;
  roomName: string;
  floor: FloorId;
  elapsedSeconds: number;
  operativeId: OperativeId;
  outfitId?: OutfitId;
  difficulty?: DifficultyId;
  equippedWeapon: EquippedWeapon;
  infected: boolean;
}

export type VatsLimbZone = 'HEAD' | 'TORSO' | 'ARMS' | 'LEGS';

export interface LimbZoneHealth {
  head: number;
  torso: number;
  arms: number;
  legs: number;
}

export interface VatsState {
  active: boolean;
  targetEnemyId: string | null;
  selectedZone: VatsLimbZone;
  candidateIds: string[];
  cooldownSec: number;
  focusCostPerShot: number;
  lastHitResultLabel?: string;
}

export interface BioHuskEntity {
  id: string;
  roomId: RoomId;
  variant?: EnemyVariantId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  hp: number;
  maxHp: number;
  state: HuskBehaviorState;
  stateTimer: number;
  stridePhase?: number;
  windupDuration?: number;
  windupTargetX?: number;
  windupTargetY?: number;
  wardenAttackKind?: 'slam' | 'sweep';
  chargeCooldown?: number;
  shockedTimer?: number;
  blindedTimer?: number;
  burningTimer?: number;
  spitCooldown?: number;
  caughtInBeam?: boolean;
  armorBroken?: boolean;
  armorHp?: number;
  wardenDropsGiven?: number;
  crossRoomTimer?: number;
  acousticAlertTimer?: number;
  loseSightTimer?: number;
  patrolA: {x: number; y: number};
  patrolB: {x: number; y: number};
  patrolTarget: 'A' | 'B';
  twitchTimer: number;
  groanCooldown: number;
  hitFlashTimer: number;
  isAmbushVariant: boolean;
  ngPlusExtra?: boolean;
  s00Spawned?: boolean;
  extWardenBoss?: boolean;
  droppedCraftLoot?: boolean;
  pooledActive?: boolean;
  dormant?: boolean;
  // V.A.T.S. Limb Targeting & Cripple Mechanics
  armCrippled?: boolean;
  armCrippleWindupHandled?: boolean;
  legCrippled?: boolean;
  headDazedTimer?: number;
  limbZoneHealth?: LimbZoneHealth;
  // Enemy AI Director runtime state (flanking ring, stagger resistance, recovery & cryo-freeze)
  flankSlotIndex?: number;
  flankTargetKind?: 'player' | 'partner';
  staggerBuildup?: number;
  flinchCooldown?: number;
  vulnerableBackplateTimer?: number;
  shieldRicochetsTaken?: number;
  chilledTimer?: number;
  chillSlowPct?: number;
  hyperArmorTimer?: number;
  tensionFlashTimer?: number;
  shockImmunityTimer?: number;
  chillMeter?: number;
  frozenTimer?: number;
  bleedTimer?: number;
  meleeCounterCooldown?: number;
  strafeSign?: 1 | -1;
  strafeSwitchTimer?: number;
  aiSeed?: number;
  // Acoustic Lure & Investigation AI runtime state
  investigateX?: number;
  investigateY?: number;
  investigatePauseTimer?: number;
  investigateMaxPause?: number;
  investigatePriority?: number;
  investigateSourceType?: string;
}

export interface RoomLurePanel {
  id: string;
  roomId: RoomId;
  x: number;
  y: number;
  kind: 'buzzer' | 'steam_valve';
  label: string;
  fuseTimer: number;
  cooldownTimer: number;
}

export interface BallisticDummyTarget {
  id: string;
  label: string;
  subLabel: string;
  x: number;
  y: number;
  armoredFront: boolean;
  hitFlashTimer: number;
  lastHitDmg: number;
  totalDamageTaken: number;
}

export interface FloatingDamageNumber {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  amount: number;
  isCrit: boolean;
  label?: string;
  color: string;
  scale?: number;
  life: number;
  maxLife: number;
}

export type TacticalCalloutTag =
  | 'STAGGERED'
  | 'CRYO SHATTER'
  | 'ARMOR DEFLECT'
  | 'COUNTER GRAB';

export interface TacticalCallout {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: TacticalCalloutTag;
  color: string;
  life: number;
  maxLife: number;
}

export interface AcidProjectile {
  active: boolean;
  roomId: RoomId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife?: number;
  startX?: number;
  startY?: number;
  targetX?: number;
  targetY?: number;
  sourceBoss?: DeathBossSubtype;
  damageMult?: number;
}

export interface AcidHazardPool {
  active: boolean;
  roomId: RoomId;
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
}

export interface FireHazardPool {
  active: boolean;
  roomId: RoomId;
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
}

export interface ThrownProjectile {
  active: boolean;
  roomId: RoomId;
  kind:
    | 'flashbang'
    | 'frag_grenade'
    | 'cryo_canister'
    | 'stun_overcharge_cell'
    | 'acid_round'
    | 'incendiary_round'
    | 'acoustic_decoy';
  startX: number;
  startY: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  progress: number;
  duration: number;
}

export interface PiercingBeamTrace {
  active: boolean;
  roomId: RoomId;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
  color: string;
  width: number;
}

export interface BossHudSnapshot {
  id: 'goliath' | 'hydra' | 'apex_warden';
  title: string;
  subtitle: string;
  hp: number;
  maxHp: number;
  phase: 1 | 2;
  statusTag?: string;
  accentColor: string;
  railgunReady?: boolean;
}

export interface RoomDefinition {
  id: RoomId;
  floor: FloorId;
  code: string;
  name: string;
  isSafeRoom: boolean;
  width: number;
  height: number;
  ambientDarkness: number;
  floorTint?: string;
  obstacles: RectObstacle[];
  doors: RoomDoor[];
  hotspots: InspectionHotspot[];
  lights: CeilingLight[];
  bloodTrails: FloorBloodTrail[];
}

export interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  floorY?: number;
  bounced?: boolean;
  spin?: number;
  kind:
    | 'blood'
    | 'splinter'
    | 'spark'
    | 'shell'
    | 'shell_red'
    | 'shock'
    | 'acid'
    | 'fire'
    | 'frost'
    | 'frost_crystal'
    | 'water_ripple'
    | 'blood_drip'
    | 'glass_shard'
    | 'heal_mist';
}

export type TapeSpeaker =
  | 'FACILITY_AI'
  | 'ARIS_THORNE'
  | 'HALE'
  | 'CHIEF_KOWALSKI'
  | 'GUARD_MERCER'
  | 'ARCHITECT';

export type DialogueSpeaker =
  | 'MARCUS_VANCE'
  | 'ELENA_ROSTOVA'
  | 'OVERLORD_HALE'
  | 'SYSTEM_TERMINAL'
  | 'VANCE'
  | 'ELENA'
  | 'HALE'
  | 'SYSTEM'
  | 'FACILITY_AI'
  | 'ARIS_THORNE'
  | 'CHIEF_KOWALSKI'
  | 'GUARD_MERCER'
  | 'SUIT_BLACK_BOX'
  | 'VAULT_TERMINAL'
  | 'SHIBA_DOG'
  | 'ARCHITECT';

export interface SubtitleEntry {
  id: string;
  speaker: DialogueSpeaker;
  text: string;
  timestamp: string;
}

export type CutscenePhase =
  | 'INACTIVE'
  | 'INTRO_TRANSMISSION'
  | 'AWAITING_CHOICE'
  | 'OUTRO_RESPONSE'
  | 'NIGHTMARE_TRUE_EPILOGUE'
  | 'JOKE_SHIBA_ENDING'
  | 'JOKE_UFO_ENDING'
  | 'JOKE_ARCHITECT_ENDING';

export type MicroCutsceneId =
  | 'scene_01_arrival'
  | 'scene_02_armored_husk'
  | 'scene_03_partner_sighting'
  | 'scene_04_b1_uplink'
  | 'scene_05_biowarden_reveal'
  | 'scene_06_b1_theater_distraction'
  | 'scene_07_b2_reunion'
  | 'scene_08_b2_core_injection'
  | 'scene_09_b2_elevator_boss'
  | 'scene_b1_airlock_bulkhead'
  | 'scene_b1_airlock_trust'
  | 'scene_b112_sterilizer_diversion'
  | 'scene_b207_drawbridge_sacrifice'
  | 'scene_b213_valve_sacrifice'
  | 'scene_b214_pre_elevator_pact'
  | 'scene_b208_frozen_corporal'
  | 'scene_b204_stage_one_purge'
  | 'defeat_2a_b105_shutter'
  | 'defeat_2b_b112_steam'
  | 'defeat_2c_b2_partner_down'
  | 'scene_macro_f105_badge'
  | 'scene_macro_f107_trial'
  | 'scene_macro_b108_photo'
  | 'preview_shot_01_wide'
  | 'preview_shot_02_closeup'
  | 'preview_shot_03_partition'
  | 'preview_shot_04_low_angle'
  | 'preview_shot_05_tremor'
  | 'preview_shot_06_macro'
  | 'showcase_reel'
  | (string & {});

export type TacticalModalType =
  | 'NONE'
  | 'INVENTORY'
  | 'MAP'
  | 'JOURNAL'
  | 'STORAGE'
  | 'CRT_SAVE'
  | 'LOCKER_KEYPAD'
  | 'SURVEILLANCE_SAFE'
  | 'DIRECTOR_WALL_SAFE'
  | 'CCTV_MONITOR'
  | 'AIRLOCK_RESCUE_PANEL'
  | 'STATUE_PEDESTAL'
  | 'B1_ELEVATOR_READY'
  | 'GENERATOR_BREAKER'
  | 'CHEM_SYNTHESIZER'
  | 'AEGIS_OVERRIDE'
  | 'B210_BRIDGE_CONSOLE'
  | 'UNNEUTRALIZED_ELEVATOR_WARNING'
  | 'SURFACE_EXTRACTION'
  | 'RECON_SUMMARY'
  | 'SECTOR00_SPAWNER'
  | 'SECTOR00_CIPHER'
  | 'EXTRACTION_DROP_POD';

export type LoreCategory =
  | 'NEWSPAPERS'
  | 'CRT_EMAILS'
  | 'NOTES'
  | 'AUDIO_LOGS';

export type OverlordRadioIntelId =
  | 'intel_01_deployment'
  | 'intel_02_atrium'
  | 'intel_07_quarantine_armory'
  | 'intel_03_b1_containment'
  | 'intel_08_b1_power_morgue'
  | 'intel_04_bio_warden'
  | 'intel_09_b1_theater'
  | 'intel_05_b2_cryo'
  | 'intel_10_b2_aqueduct'
  | 'intel_06_aegis_core'
  | 'intel_11_final_30m'
  | 'intel_12_freight_climax';

export type VanceRadioId =
  | 'VANCE_RADIO_01'
  | 'VANCE_RADIO_02'
  | 'VANCE_RADIO_03'
  | 'VANCE_RADIO_04'
  | 'VANCE_RADIO_05'
  | 'VANCE_RADIO_06'
  | 'VANCE_RADIO_07'
  | 'VANCE_RADIO_08'
  | 'VANCE_RADIO_09'
  | 'VANCE_RADIO_10'
  | 'VANCE_RADIO_11'
  | 'VANCE_RADIO_12';

export type ElenaRadioId =
  | 'ELENA_RADIO_01'
  | 'ELENA_RADIO_02'
  | 'ELENA_RADIO_03'
  | 'ELENA_RADIO_04'
  | 'ELENA_RADIO_05'
  | 'ELENA_RADIO_06'
  | 'ELENA_RADIO_07'
  | 'ELENA_RADIO_08'
  | 'ELENA_RADIO_09'
  | 'ELENA_RADIO_10'
  | 'ELENA_RADIO_11'
  | 'ELENA_RADIO_12';

export type HaleRadioId = VanceRadioId | ElenaRadioId;

export interface CommsLogEntry {
  id: HaleRadioId;
  txCode: string;
  title: string;
  zone: string;
  facilityClock: string;
  script: string;
  prosody: string;
}

export type LoreIllustrationId =
  // PRESS & LEDGERS (01 - 07, 31 - 33)
  | 'lore_01_cannery_clipping'
  | 'lore_02_visitor_ledger'
  | 'lore_03_budget_invoice'
  | 'lore_04_donor_manifest'
  | 'lore_05_master_ledger'
  | 'lore_06_site10_manifest'
  | 'lore_07_evacuation_order'
  | 'lore_31_hazard_bribe_voucher'
  | 'lore_32_nda_settlement_ledger'
  | 'lore_33_reactor_expense_ledger'
  // CRT TERMINALS (08 - 15, 34 - 35)
  | 'lore_08_gate_lockout'
  | 'lore_09_triage_log'
  | 'lore_10_cctv_alert'
  | 'lore_11_power_manual'
  | 'lore_12_thorne_terminal'
  | 'lore_13_collar_specs'
  | 'lore_14_cryo_mixing'
  | 'lore_15_bridge_warning'
  | 'lore_34_autopsy_intake_crt'
  | 'lore_35_forged_trial_crt'
  // FIELD NOTES (16 - 23, 36 - 37)
  | 'lore_16_guard_sticky'
  | 'lore_17_weed_killer'
  | 'lore_18_hunter_warning'
  | 'lore_19_airlock_clipboard'
  | 'lore_20_darkroom_steps'
  | 'lore_21_pump_memo'
  | 'lore_22_acid_reminder'
  | 'lore_23_bunk_farewell'
  | 'lore_36_shaft_rigging_note'
  | 'lore_37_aqueduct_scrawl'
  // AUDIO TAPES (24 - 30, 38 - 40 — Walk-and-Listen Enabled!)
  | 'lore_24_daniel_vance'
  | 'lore_25_turret_report'
  | 'lore_26_dropped_walkie'
  | 'lore_27_watchpost_log'
  | 'lore_28_thorne_words'
  | 'lore_29_cryo_tape'
  | 'lore_30_aegis_blackbox'
  | 'lore_38_flooded_patrol_tape'
  | 'lore_39_daniel_final_tape'
  | 'lore_40_heliport_dispatch_tape'
  // Sector 00 Director's Commentary Tapes (#01 - #05)
  | 's00_commentary_1'
  | 's00_commentary_2'
  | 's00_commentary_3'
  | 's00_commentary_4'
  | 's00_commentary_5';

export interface LoreTacticalClueChip {
  tone: 'cyan' | 'amber' | 'crimson';
  label: string;
  text: string;
}

export interface LoreEntry {
  id: LoreIllustrationId;
  fileNumber: number;
  minDifficulty: DifficultyId;
  tierBadge: 'BASE' | 'CLASSIFIED' | 'REDACTED' | 'SECTOR 10' | 'SITE 10';
  category: LoreCategory;
  roomId: RoomId;
  title: string;
  mastheadOrHeader?: string;
  dateCode: string;
  locationLabel: string;
  author: string;
  encryptionOrEdition?: string;
  recipient?: string;
  body: string[];
  tacticalClues: LoreTacticalClueChip[];
  voiceReplay?: {
    speaker: TapeSpeaker;
    tapeLabel: string;
    durationLabel: string;
    script: string;
  };
}

export interface ActiveTapePlaybackState {
  loreId: LoreIllustrationId;
  title: string;
  speaker: TapeSpeaker;
  status: 'PLAYING' | 'PAUSED';
  clauseIndex: number;
  totalClauses: number;
  currentClauseText: string;
}

export type ZappingLockerId = 'zapping_1_armory' | 'zapping_2_tunnels';

export interface ZappingLockerClaims {
  zapping_1_armory?: OperativeId | null;
  zapping_2_tunnels?: OperativeId | null;
}

export interface SavedRunSnapshot {
  profileSlot: number;
  profileName: string;
  savedAtIso: string;
  elapsedSeconds: number;
  remainingSeconds?: number;
  triggeredTx11Final30m?: boolean;
  currentRoom: RoomId;
  playerX: number;
  playerY: number;
  playerAngle: number;
  hp: number;
  stamina: number;
  infected: boolean;
  poisoned?: boolean;
  toxic?: boolean;
  detoxBoostTimer?: number;
  shockSnares?: ShockWireSnare[];
  operativeId?: OperativeId;
  outfitId?: OutfitId;
  visualFilter?: VisualFilterSetting;
  difficulty?: DifficultyId;
  savesUsedThisRun?: number;
  healsUsedThisRun?: number;
  snaresStunnedThisRun?: number;
  ranOutOf9mmOrCryo?: boolean;
  shotsFiredOn1F?: number;
  enteredB1Already?: boolean;
  discoveredAnomalies?: AnomalyClueId[];
  holsters?: (WeaponItemId | null)[];
  weaponMags?: Partial<WeaponMagazineState> & {
    pistol_9mm: number;
    revolver_38: number;
  };
  launcherAmmoMode?: GrenadeLauncherAmmoMode;
  backpackCapacity?: number;
  upgrades?: OperativeUpgrades;
  equippedWeapon: EquippedWeapon;
  pistolMag: number;
  decoys?: number;
  batonCapacitor?: number;
  meleeRecoveryMs?: number;
  flashlightOn: boolean;
  flashlightBattery?: number;
  flashlightLensCracked?: boolean;
  inventory: (InventorySlot | null)[];
  storage: (InventorySlot | null)[];
  visitedRooms: RoomId[];
  inspectedIds: string[];
  collectedPickupIds: string[];
  brokenCrateIds: string[];
  deadHuskIds: string[];
  lockerUnlocked: boolean;
  surveillanceSafeUnlocked?: boolean;
  guardShutterOpen?: boolean;
  vinePodWithered?: boolean;
  pharmacyVaultOpened?: boolean;
  directorSafeUnlocked?: boolean;
  f111ShortcutOpen?: boolean;
  partnerSightingDone?: boolean;
  triggeredCutscenes?: string[];
  trustEstablished?: boolean;
  partnerState?: PartnerState;
  b1AirlockPhase?: AirlockRescuePhase;
  b1AirlockOxygenSec?: number;
  b1TheaterPhase?: TheaterRescuePhase;
  b1WaterDrained?: boolean;
  b1FilmDeveloped?: boolean;
  b1FilmDevelopPhase?: DarkroomDevelopPhase;
  b1FilmDevelopSec?: number;
  b106ShortcutOpen?: boolean;
  b114ShortcutOpen?: boolean;
  b1WardenVignetteDone?: boolean;
  b202LadderOpen?: boolean;
  b207BridgeLowered?: boolean;
  b210BulkheadUnlocked?: boolean;
  b2ReunionDone?: boolean;
  b2WoundedGreetingDone?: boolean;
  b207AcidCheckPhase?: B207AcidCheckPhase;
  b207AcidTimerSec?: number;
  b213SnarePhase?: B213SnarePhase;
  b213SnareTimerSec?: number;
  b213SnareCystHp?: number;
  b2SynthCyclePhase?: CryoSynthCyclePhase;
  b2SynthCycleSec?: number;
  b213SiegeRemainingSec?: number;
  neutralizerInjected?: boolean;
  b213SiegeCompleted?: boolean;
  unneutralizedEscape?: boolean;
  collectedMasterLedger?: boolean;
  danielLocketRecovered?: boolean;
  whistleblowerDriveRecovered?: boolean;
  cutsceneCompleted: boolean;
  runSeed?: number;
  collectedLoreIds?: LoreIllustrationId[];
  readLoreIds?: LoreIllustrationId[];
  loggedRadioIntelIds?: OverlordRadioIntelId[];
  readRadioIntelIds?: OverlordRadioIntelId[];
  triggeredVanceRadioIds?: VanceRadioId[];
  vanceCommsLog?: CommsLogEntry[];
  triggeredElenaRadioIds?: ElenaRadioId[];
  elenaCommsLog?: CommsLogEntry[];
  ownedEmblems?: EmblemItemId[];
  socketedEmblems?: SocketedEmblemKey[];
  ownedKeyItems?: KeyItemId[];
  pedestalSockets?: PedestalSocketState[];
  statueSolved?: boolean;
  generatorPowered?: boolean;
  synthesizerUsed?: boolean;
  vinesCleared?: boolean;
  aegisOverrideComplete?: boolean;
  goliathDefeated?: boolean;
  hydraDefeated?: boolean;
  apexDefeated?: boolean;
  selfDestructRemaining?: number | null;
  wardenAwakened?: boolean;
  wardenRoomId?: RoomId;
  claimedZappingLockers?: ZappingLockerId[];
  triggeredAmbientIds?: string[];
  b208ExitedAtSec?: number | null;
}

export interface ProfileMeta {
  slot: number;
  callsign: string;
  snapshot: SavedRunSnapshot | null;
  zappingClaims?: ZappingLockerClaims;
}

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  stamina: number;
  maxStamina: number;
  infected: boolean;
  poisoned: boolean;
  toxic: boolean;
  detoxBoostSec: number;
  equippedWeapon: EquippedWeapon;
  batonCapacitor?: number;
  meleeRecoveryMs?: number;
}

export interface UpgradeBannerNotification {
  id: string;
  itemId: ItemId;
  title: string;
  detail: string;
  accentColor: string;
}
