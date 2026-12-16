import {BGM_URLS} from '../constants';
import {
  HEAVY_FIREARM_SAMPLE_RATE,
  HeavyFirearmWavId,
  buildHeavyFirearmWavArrayBuffer,
  renderHeavyFirearmPcmSamples,
} from './heavyFirearmWavSynth';
import {
  SIDEARM_SAMPLE_RATE,
  SidearmWavId,
  buildSidearmWavArrayBuffer,
  renderSidearmPcmSamples,
} from './sidearmWavSynth';
import {
  SMG_CRYO_SAMPLE_RATE,
  SmgCryoWavId,
  buildSmgCryoWavArrayBuffer,
  renderSmgCryoPcmSamples,
} from './smgCryoWavSynth';
import {
  CANONICAL_MELEE_SAMPLE_RATE,
  CanonicalMeleeWavId,
  buildCanonicalMeleeWavArrayBuffer,
  renderCanonicalMeleePcmSamples,
} from './canonicalMeleeWavSynth';
import {
  TACTICAL_UTILITY_SAMPLE_RATE,
  TacticalUtilityWavId,
  buildTacticalUtilityWavArrayBuffer,
  renderTacticalUtilityPcmSamples,
} from './tacticalUtilityWavSynth';
import {
  OPERATIVE_FOLEY_SAMPLE_RATE,
  OperativeFoleyWavId,
  buildOperativeFoleyWavArrayBuffer,
  renderOperativeFoleyPcmSamples,
} from './operativeFoleyWavSynth';
import {
  MUTANT_VOCALS_SAMPLE_RATE,
  MutantVocalsWavId,
  buildMutantVocalsWavArrayBuffer,
  renderMutantVocalsPcmSamples,
} from './mutantVocalsWavSynth';
import {
  BOSS_ENV_SAMPLE_RATE,
  BossAndEnvWavId,
  buildBossAndEnvWavArrayBuffer,
  renderBossAndEnvPcmSamples,
} from './bossAndEnvWavSynth';
import {
  COMBAT_IMPACTS_SAMPLE_RATE,
  CombatImpactsWavId,
  buildCombatImpactsWavArrayBuffer,
  renderCombatImpactsPcmSamples,
} from './combatImpactsWavSynth';

export type MusicSoundKey =
  | 'main_theme_bgm'
  | 'safe_room_theme_bgm'
  | 'safe_room_piano_bgm'
  | 'sector09_corridors_bgm'
  | 'bio_warden_boss_bgm';

export type SfxSoundKey =
  | 'sfx_step_1f'
  | 'sfx_step_b1'
  | 'sfx_step_b2'
  | 'sfx_pistol_9mm'
  | 'sfx_revolver_38'
  | 'sfx_smg_burst'
  | 'sfx_shotgun_12g'
  | 'sfx_shotgun_rack'
  | 'sfx_casing_1f'
  | 'sfx_casing_b1'
  | 'sfx_casing_b2'
  | 'sfx_magnum_44'
  | 'sfx_cryo_rifle'
  | 'sfx_cryo_shatter'
  | 'sfx_grenade_thump'
  | 'sfx_grenade_blast'
  | 'sfx_knife_slash'
  | 'sfx_knife_hit'
  | 'sfx_baton_swing'
  | 'sfx_baton_shock'
  | 'sfx_dry_fire'
  | 'sfx_sidearm_reload'
  | 'sfx_ricochet'
  | 'sfx_glass_decoy'
  | 'sfx_craft_loop'
  | 'sfx_shock_snare'
  | 'sfx_heal_spray'
  | 'sfx_stealth_toggle'
  | 'sfx_marcus_melee_grunt'
  | 'sfx_marcus_hurt'
  | 'sfx_marcus_down'
  | 'sfx_elena_melee_effort'
  | 'sfx_elena_hurt'
  | 'sfx_elena_down'
  | 'sfx_heartbeat_danger'
  | 'sfx_shiba_alert_bark'
  | 'sfx_shambler_groan'
  | 'sfx_shambler_die'
  | 'sfx_stalker_shriek'
  | 'sfx_crawler_chitter'
  | 'sfx_spitter_gurgle'
  | 'sfx_acid_splat'
  | 'sfx_riothusk_march'
  | 'sfx_riothusk_bash'
  | 'sfx_boss_warden_roar'
  | 'sfx_boss_slam'
  | 'sfx_boss_cryo_vent'
  | 'sfx_door_open'
  | 'sfx_door_locked'
  | 'sfx_crt_save_tape'
  | 'sfx_pylon_shatter'
  | 'sfx_drop_pod_land'
  | 'sfx_purge_klaxon'
  | 'sfx_door_heavy'
  | 'sfx_ui_crt'
  | 'sfx_enemy_claw_swipe'
  | 'sfx_enemy_bite_grab'
  | 'sfx_hit_flesh_light'
  | 'sfx_hit_flesh_heavy'
  | 'sfx_enemy_stagger'
  | 'sfx_grab_escape';

export type SoundKey = MusicSoundKey | SfxSoundKey;

export type SidearmAudioId = SidearmWavId;

export type HeavyFirearmAudioId = HeavyFirearmWavId;

export type SmgCryoAudioId = SmgCryoWavId;

export type CanonicalMeleeAudioId = CanonicalMeleeWavId;

export type TacticalUtilityAudioId = TacticalUtilityWavId;

export type OperativeFoleyAudioId = OperativeFoleyWavId;

export type MutantVocalsAudioId = MutantVocalsWavId;

export type BossAndEnvAudioId = BossAndEnvWavId;

export type CombatImpactsAudioId = CombatImpactsWavId;

export type AudioId =
  | SoundKey
  | SidearmAudioId
  | HeavyFirearmAudioId
  | SmgCryoAudioId
  | CanonicalMeleeAudioId
  | TacticalUtilityAudioId
  | OperativeFoleyAudioId
  | MutantVocalsAudioId
  | BossAndEnvAudioId
  | CombatImpactsAudioId;

export interface LoopBounds {
  loopStart: number;
  loopEnd: number;
}

export interface MusicBufferEntry {
  key: MusicSoundKey;
  buffer: AudioBuffer;
  loopBounds: LoopBounds;
}

export interface BufferedSfxSpatialOptions {
  sourceX?: number;
  sourceY?: number;
  listenerX?: number;
  listenerY?: number;
  gain?: number;
  maxDistance?: number;
  minGain?: number;
  occluded?: boolean;
  pitchScale?: number;
  /** ±4% playbackRate micro-variation by default (`0.96`–`1.04`). */
  playbackRateJitter?: number;
  /** Optional Web Audio delay in seconds relative to `ctx.currentTime`. */
  delaySec?: number;
  loop?: boolean;
}

interface ActiveLoopEntry {
  source: AudioBufferSourceNode;
  gainNode: GainNode;
  savedGain: number;
}

/**
 * Primary generated music track URLs (decoded on demand / preloaded into `AudioBuffer`).
 */
export const ENABLE_STATIC_SFX_FETCH = false;

function isSynthBackedSfxUrl(rawUrl: string): boolean {
  return rawUrl.trim().replace(/^\.?\//, '').startsWith('audio/sfx/');
}

const PRELOAD_SFX_IDS: EmbeddedFirearmAudioId[] = [
  'SFX_PISTOL_9MM_FIRE',
  'SFX_REVOLVER_38_FIRE',
  'SFX_SIDEARM_DRYFIRE',
  'SFX_SIDEARM_RELOAD',
  'SFX_SHOTGUN_FIRE',
  'SFX_SHOTGUN_PUMP',
  'SFX_MAGNUM_44_FIRE',
  'SFX_SMG_FIRE',
  'SFX_CRYO_FIRE',
  'SFX_CRYO_SHATTER',
  'SFX_KNIFE_SLASH',
  'SFX_KNIFE_HIT',
  'SFX_BATON_SWING',
  'SFX_BATON_SHOCK',
  'SFX_ARMOR_RICOCHET',
  'SFX_BOTTLE_SHATTER',
  'SFX_GRENADE_BLAST',
  'SFX_SNARE_SNAP',
  'SFX_HEAL_SPRAY',
  'SFX_STEP_TILE_1F',
  'SFX_STEP_WATER_B1',
  'SFX_STEP_ICE_B2',
  'SFX_STEALTH_TOGGLE',
  'SFX_MARCUS_MELEE_GRUNT',
  'SFX_MARCUS_HURT',
  'SFX_MARCUS_DOWN',
  'SFX_ELENA_MELEE_EFFORT',
  'SFX_ELENA_HURT',
  'SFX_ELENA_DOWN',
  'SFX_HEARTBEAT_DANGER',
  'SFX_SHIBA_ALERT_BARK',
  'SFX_SHAMBLER_GROAN',
  'SFX_SHAMBLER_DIE',
  'SFX_STALKER_SHRIEK',
  'SFX_CRAWLER_CHITTER',
  'SFX_SPITTER_GURGLE',
  'SFX_ACID_SPLAT',
  'SFX_RIOTHUSK_MARCH',
  'SFX_RIOTHUSK_BASH',
  'SFX_BOSS_WARDEN_ROAR',
  'SFX_BOSS_SLAM',
  'SFX_BOSS_CRYO_VENT',
  'SFX_DOOR_OPEN',
  'SFX_DOOR_LOCKED',
  'SFX_CRT_SAVE_TAPE',
  'SFX_PYLON_SHATTER',
  'SFX_DROP_POD_LAND',
  'SFX_PURGE_KLAXON',
  'SFX_ENEMY_CLAW_SWIPE',
  'SFX_ENEMY_BITE_GRAB',
  'SFX_HIT_FLESH_LIGHT',
  'SFX_HIT_FLESH_HEAVY',
  'SFX_ENEMY_STAGGER',
  'SFX_GRAB_ESCAPE',
];

export const MUSIC_SOUND_URLS: Record<MusicSoundKey, string> = {
  main_theme_bgm: BGM_URLS.MAIN_THEME,
  safe_room_theme_bgm: BGM_URLS.SAFE_ROOM,
  safe_room_piano_bgm: BGM_URLS.safeRoom,
  sector09_corridors_bgm: BGM_URLS.corridor,
  bio_warden_boss_bgm: BGM_URLS.boss,
};

export const AUDIO_BANK_URLS: Record<
  | 'MAIN_THEME'
  | 'SAFE_ROOM'
  | SidearmAudioId
  | HeavyFirearmAudioId
  | SmgCryoAudioId
  | CanonicalMeleeAudioId
  | TacticalUtilityAudioId
  | OperativeFoleyAudioId
  | MutantVocalsAudioId
  | BossAndEnvAudioId
  | CombatImpactsAudioId,
  string
> = {
  MAIN_THEME: BGM_URLS.MAIN_THEME,
  SAFE_ROOM: BGM_URLS.SAFE_ROOM,
  SFX_PISTOL_9MM_FIRE: 'audio/sfx/sfx_pistol_9mm_fire.wav',
  SFX_REVOLVER_38_FIRE: 'audio/sfx/sfx_revolver_38_fire.wav',
  SFX_SIDEARM_DRYFIRE: 'audio/sfx/sfx_sidearm_dryfire.wav',
  SFX_SIDEARM_RELOAD: 'audio/sfx/sfx_sidearm_reload.wav',
  SFX_SHOTGUN_FIRE: 'audio/sfx/sfx_shotgun_fire.wav',
  SFX_SHOTGUN_PUMP: 'audio/sfx/sfx_shotgun_pump.wav',
  SFX_MAGNUM_44_FIRE: 'audio/sfx/sfx_magnum_44_fire.wav',
  SFX_SMG_FIRE: 'audio/sfx/sfx_smg_fire.wav',
  SFX_CRYO_FIRE: 'audio/sfx/sfx_cryo_fire.wav',
  SFX_CRYO_SHATTER: 'audio/sfx/sfx_cryo_shatter.wav',
  SFX_KNIFE_SLASH: 'audio/sfx/sfx_knife_slash.wav',
  SFX_KNIFE_HIT: 'audio/sfx/sfx_knife_hit.wav',
  SFX_BATON_SWING: 'audio/sfx/sfx_baton_swing.wav',
  SFX_BATON_SHOCK: 'audio/sfx/sfx_baton_shock.wav',
  SFX_ARMOR_RICOCHET: 'audio/sfx/sfx_armor_ricochet.wav',
  SFX_BOTTLE_SHATTER: 'audio/sfx/sfx_bottle_shatter.wav',
  SFX_GRENADE_BLAST: 'audio/sfx/sfx_grenade_blast.wav',
  SFX_SNARE_SNAP: 'audio/sfx/sfx_snare_snap.wav',
  SFX_HEAL_SPRAY: 'audio/sfx/sfx_heal_spray.wav',
  SFX_STEP_TILE_1F: 'audio/sfx/sfx_step_tile_1f.wav',
  SFX_STEP_WATER_B1: 'audio/sfx/sfx_step_water_b1.wav',
  SFX_STEP_ICE_B2: 'audio/sfx/sfx_step_ice_b2.wav',
  SFX_STEALTH_TOGGLE: 'audio/sfx/sfx_stealth_toggle.wav',
  SFX_MARCUS_MELEE_GRUNT: 'audio/sfx/sfx_marcus_melee_grunt.wav',
  SFX_MARCUS_HURT: 'audio/sfx/sfx_marcus_hurt.wav',
  SFX_MARCUS_DOWN: 'audio/sfx/sfx_marcus_down.wav',
  SFX_ELENA_MELEE_EFFORT: 'audio/sfx/sfx_elena_melee_effort.wav',
  SFX_ELENA_HURT: 'audio/sfx/sfx_elena_hurt.wav',
  SFX_ELENA_DOWN: 'audio/sfx/sfx_elena_down.wav',
  SFX_HEARTBEAT_DANGER: 'audio/sfx/sfx_heartbeat_danger.wav',
  SFX_SHIBA_ALERT_BARK: 'audio/sfx/sfx_shiba_alert_bark.wav',
  SFX_SHAMBLER_GROAN: 'audio/sfx/sfx_shambler_groan.wav',
  SFX_SHAMBLER_DIE: 'audio/sfx/sfx_shambler_die.wav',
  SFX_STALKER_SHRIEK: 'audio/sfx/sfx_stalker_shriek.wav',
  SFX_CRAWLER_CHITTER: 'audio/sfx/sfx_crawler_chitter.wav',
  SFX_SPITTER_GURGLE: 'audio/sfx/sfx_spitter_gurgle.wav',
  SFX_ACID_SPLAT: 'audio/sfx/sfx_acid_splat.wav',
  SFX_RIOTHUSK_MARCH: 'audio/sfx/sfx_riothusk_march.wav',
  SFX_RIOTHUSK_BASH: 'audio/sfx/sfx_riothusk_bash.wav',
  SFX_BOSS_WARDEN_ROAR: 'audio/sfx/sfx_boss_warden_roar.wav',
  SFX_BOSS_SLAM: 'audio/sfx/sfx_boss_slam.wav',
  SFX_BOSS_CRYO_VENT: 'audio/sfx/sfx_boss_cryo_vent.wav',
  SFX_DOOR_OPEN: 'audio/sfx/sfx_door_open.wav',
  SFX_DOOR_LOCKED: 'audio/sfx/sfx_door_locked.wav',
  SFX_CRT_SAVE_TAPE: 'audio/sfx/sfx_crt_save_tape.wav',
  SFX_PYLON_SHATTER: 'audio/sfx/sfx_pylon_shatter.wav',
  SFX_DROP_POD_LAND: 'audio/sfx/sfx_drop_pod_land.wav',
  SFX_PURGE_KLAXON: 'audio/sfx/sfx_purge_klaxon.wav',
  SFX_ENEMY_CLAW_SWIPE: 'audio/sfx/sfx_enemy_claw_swipe.wav',
  SFX_ENEMY_BITE_GRAB: 'audio/sfx/sfx_enemy_bite_grab.wav',
  SFX_HIT_FLESH_LIGHT: 'audio/sfx/sfx_hit_flesh_light.wav',
  SFX_HIT_FLESH_HEAVY: 'audio/sfx/sfx_hit_flesh_heavy.wav',
  SFX_ENEMY_STAGGER: 'audio/sfx/sfx_enemy_stagger.wav',
  SFX_GRAB_ESCAPE: 'audio/sfx/sfx_grab_escape.wav',
};

type EmbeddedFirearmAudioId =
  | SidearmAudioId
  | HeavyFirearmAudioId
  | SmgCryoAudioId
  | CanonicalMeleeAudioId
  | TacticalUtilityAudioId
  | OperativeFoleyAudioId
  | MutantVocalsAudioId
  | BossAndEnvAudioId
  | CombatImpactsAudioId;

const FIREARM_CANONICAL_ALIAS: Record<EmbeddedFirearmAudioId, SfxSoundKey> = {
  SFX_PISTOL_9MM_FIRE: 'sfx_pistol_9mm',
  SFX_REVOLVER_38_FIRE: 'sfx_revolver_38',
  SFX_SIDEARM_DRYFIRE: 'sfx_dry_fire',
  SFX_SIDEARM_RELOAD: 'sfx_sidearm_reload',
  SFX_SHOTGUN_FIRE: 'sfx_shotgun_12g',
  SFX_SHOTGUN_PUMP: 'sfx_shotgun_rack',
  SFX_MAGNUM_44_FIRE: 'sfx_magnum_44',
  SFX_SMG_FIRE: 'sfx_smg_burst',
  SFX_CRYO_FIRE: 'sfx_cryo_rifle',
  SFX_CRYO_SHATTER: 'sfx_cryo_shatter',
  SFX_KNIFE_SLASH: 'sfx_knife_slash',
  SFX_KNIFE_HIT: 'sfx_knife_hit',
  SFX_BATON_SWING: 'sfx_baton_swing',
  SFX_BATON_SHOCK: 'sfx_baton_shock',
  SFX_ARMOR_RICOCHET: 'sfx_ricochet',
  SFX_BOTTLE_SHATTER: 'sfx_glass_decoy',
  SFX_GRENADE_BLAST: 'sfx_grenade_blast',
  SFX_SNARE_SNAP: 'sfx_shock_snare',
  SFX_HEAL_SPRAY: 'sfx_heal_spray',
  SFX_STEP_TILE_1F: 'sfx_step_1f',
  SFX_STEP_WATER_B1: 'sfx_step_b1',
  SFX_STEP_ICE_B2: 'sfx_step_b2',
  SFX_STEALTH_TOGGLE: 'sfx_stealth_toggle',
  SFX_MARCUS_MELEE_GRUNT: 'sfx_marcus_melee_grunt',
  SFX_MARCUS_HURT: 'sfx_marcus_hurt',
  SFX_MARCUS_DOWN: 'sfx_marcus_down',
  SFX_ELENA_MELEE_EFFORT: 'sfx_elena_melee_effort',
  SFX_ELENA_HURT: 'sfx_elena_hurt',
  SFX_ELENA_DOWN: 'sfx_elena_down',
  SFX_HEARTBEAT_DANGER: 'sfx_heartbeat_danger',
  SFX_SHIBA_ALERT_BARK: 'sfx_shiba_alert_bark',
  SFX_SHAMBLER_GROAN: 'sfx_shambler_groan',
  SFX_SHAMBLER_DIE: 'sfx_shambler_die',
  SFX_STALKER_SHRIEK: 'sfx_stalker_shriek',
  SFX_CRAWLER_CHITTER: 'sfx_crawler_chitter',
  SFX_SPITTER_GURGLE: 'sfx_spitter_gurgle',
  SFX_ACID_SPLAT: 'sfx_acid_splat',
  SFX_RIOTHUSK_MARCH: 'sfx_riothusk_march',
  SFX_RIOTHUSK_BASH: 'sfx_riothusk_bash',
  SFX_BOSS_WARDEN_ROAR: 'sfx_boss_warden_roar',
  SFX_BOSS_SLAM: 'sfx_boss_slam',
  SFX_BOSS_CRYO_VENT: 'sfx_boss_cryo_vent',
  SFX_DOOR_OPEN: 'sfx_door_open',
  SFX_DOOR_LOCKED: 'sfx_door_locked',
  SFX_CRT_SAVE_TAPE: 'sfx_crt_save_tape',
  SFX_PYLON_SHATTER: 'sfx_pylon_shatter',
  SFX_DROP_POD_LAND: 'sfx_drop_pod_land',
  SFX_PURGE_KLAXON: 'sfx_purge_klaxon',
  SFX_ENEMY_CLAW_SWIPE: 'sfx_enemy_claw_swipe',
  SFX_ENEMY_BITE_GRAB: 'sfx_enemy_bite_grab',
  SFX_HIT_FLESH_LIGHT: 'sfx_hit_flesh_light',
  SFX_HIT_FLESH_HEAVY: 'sfx_hit_flesh_heavy',
  SFX_ENEMY_STAGGER: 'sfx_enemy_stagger',
  SFX_GRAB_ESCAPE: 'sfx_grab_escape',
};

const CANONICAL_TO_EMBEDDED_ID: Partial<
  Record<SfxSoundKey, EmbeddedFirearmAudioId>
> = {
  sfx_step_1f: 'SFX_STEP_TILE_1F',
  sfx_step_b1: 'SFX_STEP_WATER_B1',
  sfx_step_b2: 'SFX_STEP_ICE_B2',
  sfx_stealth_toggle: 'SFX_STEALTH_TOGGLE',
  sfx_marcus_melee_grunt: 'SFX_MARCUS_MELEE_GRUNT',
  sfx_marcus_hurt: 'SFX_MARCUS_HURT',
  sfx_marcus_down: 'SFX_MARCUS_DOWN',
  sfx_elena_melee_effort: 'SFX_ELENA_MELEE_EFFORT',
  sfx_elena_hurt: 'SFX_ELENA_HURT',
  sfx_elena_down: 'SFX_ELENA_DOWN',
  sfx_heartbeat_danger: 'SFX_HEARTBEAT_DANGER',
  sfx_shiba_alert_bark: 'SFX_SHIBA_ALERT_BARK',
  sfx_shambler_groan: 'SFX_SHAMBLER_GROAN',
  sfx_shambler_die: 'SFX_SHAMBLER_DIE',
  sfx_stalker_shriek: 'SFX_STALKER_SHRIEK',
  sfx_crawler_chitter: 'SFX_CRAWLER_CHITTER',
  sfx_spitter_gurgle: 'SFX_SPITTER_GURGLE',
  sfx_acid_splat: 'SFX_ACID_SPLAT',
  sfx_riothusk_march: 'SFX_RIOTHUSK_MARCH',
  sfx_riothusk_bash: 'SFX_RIOTHUSK_BASH',
  sfx_boss_warden_roar: 'SFX_BOSS_WARDEN_ROAR',
  sfx_boss_slam: 'SFX_BOSS_SLAM',
  sfx_boss_cryo_vent: 'SFX_BOSS_CRYO_VENT',
  sfx_door_open: 'SFX_DOOR_OPEN',
  sfx_door_locked: 'SFX_DOOR_LOCKED',
  sfx_crt_save_tape: 'SFX_CRT_SAVE_TAPE',
  sfx_pylon_shatter: 'SFX_PYLON_SHATTER',
  sfx_drop_pod_land: 'SFX_DROP_POD_LAND',
  sfx_purge_klaxon: 'SFX_PURGE_KLAXON',
  sfx_door_heavy: 'SFX_DOOR_OPEN',
  sfx_ui_crt: 'SFX_CRT_SAVE_TAPE',
  sfx_pistol_9mm: 'SFX_PISTOL_9MM_FIRE',
  sfx_revolver_38: 'SFX_REVOLVER_38_FIRE',
  sfx_dry_fire: 'SFX_SIDEARM_DRYFIRE',
  sfx_sidearm_reload: 'SFX_SIDEARM_RELOAD',
  sfx_shotgun_12g: 'SFX_SHOTGUN_FIRE',
  sfx_shotgun_rack: 'SFX_SHOTGUN_PUMP',
  sfx_magnum_44: 'SFX_MAGNUM_44_FIRE',
  sfx_smg_burst: 'SFX_SMG_FIRE',
  sfx_cryo_rifle: 'SFX_CRYO_FIRE',
  sfx_cryo_shatter: 'SFX_CRYO_SHATTER',
  sfx_knife_slash: 'SFX_KNIFE_SLASH',
  sfx_knife_hit: 'SFX_KNIFE_HIT',
  sfx_baton_swing: 'SFX_BATON_SWING',
  sfx_baton_shock: 'SFX_BATON_SHOCK',
  sfx_ricochet: 'SFX_ARMOR_RICOCHET',
  sfx_glass_decoy: 'SFX_BOTTLE_SHATTER',
  sfx_grenade_blast: 'SFX_GRENADE_BLAST',
  sfx_shock_snare: 'SFX_SNARE_SNAP',
  sfx_heal_spray: 'SFX_HEAL_SPRAY',
  sfx_enemy_claw_swipe: 'SFX_ENEMY_CLAW_SWIPE',
  sfx_enemy_bite_grab: 'SFX_ENEMY_BITE_GRAB',
  sfx_hit_flesh_light: 'SFX_HIT_FLESH_LIGHT',
  sfx_hit_flesh_heavy: 'SFX_HIT_FLESH_HEAVY',
  sfx_enemy_stagger: 'SFX_ENEMY_STAGGER',
  sfx_grab_escape: 'SFX_GRAB_ESCAPE',
};

const URL_TO_EMBEDDED_ID: Record<string, EmbeddedFirearmAudioId> = {
  'audio/sfx/sfx_pistol_9mm_fire.wav': 'SFX_PISTOL_9MM_FIRE',
  'audio/sfx/sfx_revolver_38_fire.wav': 'SFX_REVOLVER_38_FIRE',
  'audio/sfx/sfx_sidearm_dryfire.wav': 'SFX_SIDEARM_DRYFIRE',
  'audio/sfx/sfx_sidearm_reload.wav': 'SFX_SIDEARM_RELOAD',
  'audio/sfx/sfx_shotgun_fire.wav': 'SFX_SHOTGUN_FIRE',
  'audio/sfx/sfx_shotgun_pump.wav': 'SFX_SHOTGUN_PUMP',
  'audio/sfx/sfx_magnum_44_fire.wav': 'SFX_MAGNUM_44_FIRE',
  'audio/sfx/sfx_smg_fire.wav': 'SFX_SMG_FIRE',
  'audio/sfx/sfx_cryo_fire.wav': 'SFX_CRYO_FIRE',
  'audio/sfx/sfx_cryo_shatter.wav': 'SFX_CRYO_SHATTER',
  'audio/sfx/sfx_knife_slash.wav': 'SFX_KNIFE_SLASH',
  'audio/sfx/sfx_knife_hit.wav': 'SFX_KNIFE_HIT',
  'audio/sfx/sfx_baton_swing.wav': 'SFX_BATON_SWING',
  'audio/sfx/sfx_baton_shock.wav': 'SFX_BATON_SHOCK',
  'audio/sfx/sfx_armor_ricochet.wav': 'SFX_ARMOR_RICOCHET',
  'audio/sfx/sfx_bottle_shatter.wav': 'SFX_BOTTLE_SHATTER',
  'audio/sfx/sfx_grenade_blast.wav': 'SFX_GRENADE_BLAST',
  'audio/sfx/sfx_snare_snap.wav': 'SFX_SNARE_SNAP',
  'audio/sfx/sfx_heal_spray.wav': 'SFX_HEAL_SPRAY',
  'audio/sfx/sfx_step_tile_1f.wav': 'SFX_STEP_TILE_1F',
  'audio/sfx/sfx_step_water_b1.wav': 'SFX_STEP_WATER_B1',
  'audio/sfx/sfx_step_ice_b2.wav': 'SFX_STEP_ICE_B2',
  'audio/sfx/sfx_stealth_toggle.wav': 'SFX_STEALTH_TOGGLE',
  'audio/sfx/sfx_marcus_melee_grunt.wav': 'SFX_MARCUS_MELEE_GRUNT',
  'audio/sfx/sfx_marcus_hurt.wav': 'SFX_MARCUS_HURT',
  'audio/sfx/sfx_marcus_down.wav': 'SFX_MARCUS_DOWN',
  'audio/sfx/sfx_elena_melee_effort.wav': 'SFX_ELENA_MELEE_EFFORT',
  'audio/sfx/sfx_elena_hurt.wav': 'SFX_ELENA_HURT',
  'audio/sfx/sfx_elena_down.wav': 'SFX_ELENA_DOWN',
  'audio/sfx/sfx_heartbeat_danger.wav': 'SFX_HEARTBEAT_DANGER',
  'audio/sfx/sfx_shiba_alert_bark.wav': 'SFX_SHIBA_ALERT_BARK',
  'audio/sfx/sfx_shambler_groan.wav': 'SFX_SHAMBLER_GROAN',
  'audio/sfx/sfx_shambler_die.wav': 'SFX_SHAMBLER_DIE',
  'audio/sfx/sfx_stalker_shriek.wav': 'SFX_STALKER_SHRIEK',
  'audio/sfx/sfx_crawler_chitter.wav': 'SFX_CRAWLER_CHITTER',
  'audio/sfx/sfx_spitter_gurgle.wav': 'SFX_SPITTER_GURGLE',
  'audio/sfx/sfx_acid_splat.wav': 'SFX_ACID_SPLAT',
  'audio/sfx/sfx_riothusk_march.wav': 'SFX_RIOTHUSK_MARCH',
  'audio/sfx/sfx_riothusk_bash.wav': 'SFX_RIOTHUSK_BASH',
  'audio/sfx/sfx_boss_warden_roar.wav': 'SFX_BOSS_WARDEN_ROAR',
  'audio/sfx/sfx_boss_slam.wav': 'SFX_BOSS_SLAM',
  'audio/sfx/sfx_boss_cryo_vent.wav': 'SFX_BOSS_CRYO_VENT',
  'audio/sfx/sfx_door_open.wav': 'SFX_DOOR_OPEN',
  'audio/sfx/sfx_door_locked.wav': 'SFX_DOOR_LOCKED',
  'audio/sfx/sfx_crt_save_tape.wav': 'SFX_CRT_SAVE_TAPE',
  'audio/sfx/sfx_pylon_shatter.wav': 'SFX_PYLON_SHATTER',
  'audio/sfx/sfx_drop_pod_land.wav': 'SFX_DROP_POD_LAND',
  'audio/sfx/sfx_purge_klaxon.wav': 'SFX_PURGE_KLAXON',
  'audio/sfx/sfx_enemy_claw_swipe.wav': 'SFX_ENEMY_CLAW_SWIPE',
  'audio/sfx/sfx_enemy_bite_grab.wav': 'SFX_ENEMY_BITE_GRAB',
  'audio/sfx/sfx_hit_flesh_light.wav': 'SFX_HIT_FLESH_LIGHT',
  'audio/sfx/sfx_hit_flesh_heavy.wav': 'SFX_HIT_FLESH_HEAVY',
  'audio/sfx/sfx_enemy_stagger.wav': 'SFX_ENEMY_STAGGER',
  'audio/sfx/sfx_grab_escape.wav': 'SFX_GRAB_ESCAPE',
};

/**
 * External WAV/MP3 SFX slots (`public/audio/sfx/*.wav` with runtime RIFF/WAVE
 * pre-rendered fallback for sidearms, heavy firearms, SMG, Cryo-Rifle, melee, utilities & operative foley).
 * Remaining slots fall back cleanly to `foleyEngine.ts` when unassigned.
 */
export const OPTIONAL_SFX_SLOT_URLS: Record<SfxSoundKey, string[]> = {
  sfx_step_1f: [AUDIO_BANK_URLS.SFX_STEP_TILE_1F],
  sfx_step_b1: [AUDIO_BANK_URLS.SFX_STEP_WATER_B1],
  sfx_step_b2: [AUDIO_BANK_URLS.SFX_STEP_ICE_B2],
  sfx_pistol_9mm: [AUDIO_BANK_URLS.SFX_PISTOL_9MM_FIRE],
  sfx_revolver_38: [AUDIO_BANK_URLS.SFX_REVOLVER_38_FIRE],
  sfx_smg_burst: [AUDIO_BANK_URLS.SFX_SMG_FIRE],
  sfx_shotgun_12g: [AUDIO_BANK_URLS.SFX_SHOTGUN_FIRE],
  sfx_shotgun_rack: [AUDIO_BANK_URLS.SFX_SHOTGUN_PUMP],
  sfx_casing_1f: [],
  sfx_casing_b1: [],
  sfx_casing_b2: [],
  sfx_magnum_44: [AUDIO_BANK_URLS.SFX_MAGNUM_44_FIRE],
  sfx_cryo_rifle: [AUDIO_BANK_URLS.SFX_CRYO_FIRE],
  sfx_cryo_shatter: [AUDIO_BANK_URLS.SFX_CRYO_SHATTER],
  sfx_grenade_thump: [],
  sfx_grenade_blast: [AUDIO_BANK_URLS.SFX_GRENADE_BLAST],
  sfx_knife_slash: [AUDIO_BANK_URLS.SFX_KNIFE_SLASH],
  sfx_knife_hit: [AUDIO_BANK_URLS.SFX_KNIFE_HIT],
  sfx_baton_swing: [AUDIO_BANK_URLS.SFX_BATON_SWING],
  sfx_baton_shock: [AUDIO_BANK_URLS.SFX_BATON_SHOCK],
  sfx_dry_fire: [AUDIO_BANK_URLS.SFX_SIDEARM_DRYFIRE],
  sfx_sidearm_reload: [AUDIO_BANK_URLS.SFX_SIDEARM_RELOAD],
  sfx_ricochet: [AUDIO_BANK_URLS.SFX_ARMOR_RICOCHET],
  sfx_glass_decoy: [AUDIO_BANK_URLS.SFX_BOTTLE_SHATTER],
  sfx_craft_loop: [],
  sfx_shock_snare: [AUDIO_BANK_URLS.SFX_SNARE_SNAP],
  sfx_heal_spray: [AUDIO_BANK_URLS.SFX_HEAL_SPRAY],
  sfx_stealth_toggle: [AUDIO_BANK_URLS.SFX_STEALTH_TOGGLE],
  sfx_marcus_melee_grunt: [AUDIO_BANK_URLS.SFX_MARCUS_MELEE_GRUNT],
  sfx_marcus_hurt: [AUDIO_BANK_URLS.SFX_MARCUS_HURT],
  sfx_marcus_down: [AUDIO_BANK_URLS.SFX_MARCUS_DOWN],
  sfx_elena_melee_effort: [AUDIO_BANK_URLS.SFX_ELENA_MELEE_EFFORT],
  sfx_elena_hurt: [AUDIO_BANK_URLS.SFX_ELENA_HURT],
  sfx_elena_down: [AUDIO_BANK_URLS.SFX_ELENA_DOWN],
  sfx_heartbeat_danger: [AUDIO_BANK_URLS.SFX_HEARTBEAT_DANGER],
  sfx_shiba_alert_bark: [AUDIO_BANK_URLS.SFX_SHIBA_ALERT_BARK],
  sfx_shambler_groan: [AUDIO_BANK_URLS.SFX_SHAMBLER_GROAN],
  sfx_shambler_die: [AUDIO_BANK_URLS.SFX_SHAMBLER_DIE],
  sfx_stalker_shriek: [AUDIO_BANK_URLS.SFX_STALKER_SHRIEK],
  sfx_crawler_chitter: [AUDIO_BANK_URLS.SFX_CRAWLER_CHITTER],
  sfx_spitter_gurgle: [AUDIO_BANK_URLS.SFX_SPITTER_GURGLE],
  sfx_acid_splat: [AUDIO_BANK_URLS.SFX_ACID_SPLAT],
  sfx_riothusk_march: [AUDIO_BANK_URLS.SFX_RIOTHUSK_MARCH],
  sfx_riothusk_bash: [AUDIO_BANK_URLS.SFX_RIOTHUSK_BASH],
  sfx_boss_warden_roar: [AUDIO_BANK_URLS.SFX_BOSS_WARDEN_ROAR],
  sfx_boss_slam: [AUDIO_BANK_URLS.SFX_BOSS_SLAM],
  sfx_boss_cryo_vent: [AUDIO_BANK_URLS.SFX_BOSS_CRYO_VENT],
  sfx_door_open: [AUDIO_BANK_URLS.SFX_DOOR_OPEN],
  sfx_door_locked: [AUDIO_BANK_URLS.SFX_DOOR_LOCKED],
  sfx_crt_save_tape: [AUDIO_BANK_URLS.SFX_CRT_SAVE_TAPE],
  sfx_pylon_shatter: [AUDIO_BANK_URLS.SFX_PYLON_SHATTER],
  sfx_drop_pod_land: [AUDIO_BANK_URLS.SFX_DROP_POD_LAND],
  sfx_purge_klaxon: [AUDIO_BANK_URLS.SFX_PURGE_KLAXON],
  sfx_door_heavy: [AUDIO_BANK_URLS.SFX_DOOR_OPEN],
  sfx_ui_crt: [AUDIO_BANK_URLS.SFX_CRT_SAVE_TAPE],
  sfx_enemy_claw_swipe: [AUDIO_BANK_URLS.SFX_ENEMY_CLAW_SWIPE],
  sfx_enemy_bite_grab: [AUDIO_BANK_URLS.SFX_ENEMY_BITE_GRAB],
  sfx_hit_flesh_light: [AUDIO_BANK_URLS.SFX_HIT_FLESH_LIGHT],
  sfx_hit_flesh_heavy: [AUDIO_BANK_URLS.SFX_HIT_FLESH_HEAVY],
  sfx_enemy_stagger: [AUDIO_BANK_URLS.SFX_ENEMY_STAGGER],
  sfx_grab_escape: [AUDIO_BANK_URLS.SFX_GRAB_ESCAPE],
};

/**
 * Resolves a relative asset path safely against `document.baseURI` (when in a browser)
 * so Vite sub-path builds and standalone previews resolve `assets/audio/*.mp3` reliably.
 */
export function resolveAssetUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (/^(https?:|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }
  if (typeof document !== 'undefined' && document.baseURI) {
    try {
      return new URL(trimmed.replace(/^\/+/, ''), document.baseURI).toString();
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

/**
 * Scans channel sample data at the start and end of a decoded looping `AudioBuffer`
 * to trim MP3 encoder leading/trailing silence padding (`> 20ms` trimmed to
 * zero-crossing/low-amplitude bounds, with a `10ms` minimum loop span safety floor).
 */
export function computeLoopBounds(
  buffer: AudioBuffer,
  threshold = 0.0025,
): LoopBounds {
  const sampleRate = buffer.sampleRate || 44100;
  const totalSamples = buffer.length;
  const duration = buffer.duration;
  const numChannels = buffer.numberOfChannels;

  if (totalSamples === 0 || numChannels === 0 || duration <= 0.02) {
    return {loopStart: 0, loopEnd: Math.max(0.01, duration)};
  }

  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  const padThresholdSamples = Math.floor(sampleRate * 0.02); // > 20ms silence
  const safetySamples = Math.floor(sampleRate * 0.004); // 4ms pre-roll margin
  const minSpanSamples = Math.max(128, Math.floor(sampleRate * 0.01)); // 10ms floor

  // 1. Scan start (up to 6s) for first non-silent sample
  let firstAudible = 0;
  const maxStartScan = Math.min(totalSamples, Math.floor(sampleRate * 6));
  for (let i = 0; i < maxStartScan; i++) {
    let peak = 0;
    for (let c = 0; c < numChannels; c++) {
      const amp = Math.abs(channels[c][i]);
      if (amp > peak) peak = amp;
    }
    if (peak > threshold) {
      firstAudible = i;
      break;
    }
  }

  let startSample = 0;
  if (firstAudible > padThresholdSamples) {
    let idx = Math.max(0, firstAudible - safetySamples);
    const searchLimit = Math.max(0, idx - Math.floor(sampleRate * 0.01));
    while (idx > searchLimit && idx > 0) {
      if (channels[0][idx] >= 0 && channels[0][idx - 1] < 0) {
        break;
      }
      idx--;
    }
    startSample = idx;
  }

  // 2. Scan end (up to 8s or 50% of buffer) for last non-silent sample
  let lastAudible = totalSamples - 1;
  const maxEndScan = Math.min(
    Math.floor(totalSamples * 0.5),
    Math.floor(sampleRate * 8),
  );
  const minEndIdx = Math.max(startSample + minSpanSamples, totalSamples - maxEndScan);
  for (let i = totalSamples - 1; i >= minEndIdx; i--) {
    let peak = 0;
    for (let c = 0; c < numChannels; c++) {
      const amp = Math.abs(channels[c][i]);
      if (amp > peak) peak = amp;
    }
    if (peak > threshold) {
      lastAudible = i;
      break;
    }
  }

  let endSample = totalSamples;
  const trailingSilence = totalSamples - 1 - lastAudible;
  if (trailingSilence > padThresholdSamples) {
    let idx = Math.min(totalSamples, lastAudible + 1 + safetySamples);
    const searchLimit = Math.min(
      totalSamples,
      idx + Math.floor(sampleRate * 0.01),
    );
    while (idx < searchLimit && idx < totalSamples && idx > 0) {
      if (channels[0][idx] >= 0 && channels[0][idx - 1] < 0) {
        break;
      }
      idx++;
    }
    endSample = idx;
  }

  if (endSample - startSample < minSpanSamples) {
    return {loopStart: 0, loopEnd: duration};
  }

  const loopStart = Math.max(0, startSample / sampleRate);
  const loopEnd = Math.max(
    loopStart + 0.01,
    Math.min(duration, endSample / sampleRate),
  );

  return {loopStart, loopEnd};
}

export interface PlaySfxOptions {
  rateJitter?: number;
  pitchScale?: number;
  gain?: number;
  pan?: number;
  sourceX?: number;
  sourceY?: number;
  listenerX?: number;
  listenerY?: number;
  maxDistance?: number;
  minGain?: number;
  occluded?: boolean;
  delaySec?: number;
}

class AudioBankService {
  private buffers = new Map<SoundKey, AudioBuffer[]>();
  private roundRobinIdx = new Map<SoundKey, number>();
  private musicEntries = new Map<MusicSoundKey, MusicBufferEntry>();
  private slotUrls = new Map<SoundKey, string[]>();
  private rawByteCache = new Map<string, ArrayBuffer>();
  private pendingFetchMap = new Map<string, Promise<ArrayBuffer | null>>();
  private pendingDecodeMap = new Map<SoundKey, Promise<AudioBuffer | null>>();

  private activeOneShots = new Set<AudioBufferSourceNode>();
  private activeLoops = new Map<string, ActiveLoopEntry>();
  private paused = false;
  private musicPreloadStarted = false;
  private sfxPreloadStarted = false;
  private sfxMixerScale = 1.0;
  private sfxBusProvider:
    | (() => {ctx: AudioContext; out: GainNode} | null)
    | null = null;

  public setMixerScale(sfxScale: number): void {
    this.sfxMixerScale = Math.max(0, Math.min(1, sfxScale));
  }

  public setSfxBusProvider(
    provider: (() => {ctx: AudioContext; out: GainNode} | null) | null,
  ): void {
    this.sfxBusProvider = provider;
  }

  private normalizeKey(id: AudioId): SoundKey {
    if (id in FIREARM_CANONICAL_ALIAS) {
      return FIREARM_CANONICAL_ALIAS[id as EmbeddedFirearmAudioId];
    }
    return id as SoundKey;
  }

  constructor() {
    (Object.keys(MUSIC_SOUND_URLS) as MusicSoundKey[]).forEach((k) => {
      this.slotUrls.set(k, [MUSIC_SOUND_URLS[k]]);
    });
    (Object.keys(OPTIONAL_SFX_SLOT_URLS) as SfxSoundKey[]).forEach((k) => {
      const urls = OPTIONAL_SFX_SLOT_URLS[k];
      if (urls.length > 0) {
        this.slotUrls.set(k, [...urls]);
      }
    });
  }

  /**
   * Registers optional external WAV/MP3 URLs for a `SoundKey` slot (supports multi-variant arrays).
   */
  public registerSoundSlot(key: AudioId, urls: string[]): void {
    this.slotUrls.set(this.normalizeKey(key), [...urls]);
  }

  /**
   * Returns the next `AudioBuffer` variant via round-robin selection, or `null` if not decoded.
   */
  public getBuffer(id: AudioId): AudioBuffer | null {
    const key = this.normalizeKey(id);
    const list = this.buffers.get(key);
    if (!list || list.length === 0) return null;
    if (list.length === 1) return list[0];
    const idx = (this.roundRobinIdx.get(key) ?? 0) % list.length;
    this.roundRobinIdx.set(key, (idx + 1) % list.length);
    return list[idx];
  }

  /**
   * Returns decoded buffer + silence-trimmed `{ loopStart, loopEnd }` bounds for a music key.
   */
  public getMusicEntry(key: MusicSoundKey): MusicBufferEntry | null {
    return this.musicEntries.get(key) ?? null;
  }

  /**
   * Pre-fetches `main_theme_bgm` & `safe_room_theme_bgm` raw bytes in the background
   * so decoding finishes immediately upon AudioContext unlock. Fail-open on any network error.
   */
  public async prefetchMusicBytes(): Promise<void> {
    if (typeof fetch !== 'function') return;
    await Promise.all([
      this.fetchRawBytes(MUSIC_SOUND_URLS.main_theme_bgm),
      this.fetchRawBytes(MUSIC_SOUND_URLS.safe_room_theme_bgm),
    ]);
  }

  /**
   * Pre-fetches music bytes in the background (and static SFX bytes only when
   * `ENABLE_STATIC_SFX_FETCH` is enabled, avoiding 54 guaranteed 404 fetches).
   */
  public async prefetchAllBytes(): Promise<void> {
    if (!ENABLE_STATIC_SFX_FETCH) {
      await this.prefetchMusicBytes();
      return;
    }
    await Promise.all([
      this.prefetchMusicBytes(),
      ...PRELOAD_SFX_IDS.map((id) => this.fetchRawBytes(AUDIO_BANK_URLS[id])),
    ]);
  }

  /**
   * Preloads and decodes `main_theme_bgm` & `safe_room_theme_bgm` into `AudioBuffer` +
   * `computeLoopBounds`. Fails open cleanly if missing or offline.
   */
  public async preloadMusic(ctx: AudioContext): Promise<void> {
    if (this.musicPreloadStarted) return;
    this.musicPreloadStarted = true;
    await Promise.all([
      this.loadMusicTrack('main_theme_bgm', MUSIC_SOUND_URLS.main_theme_bgm, ctx),
      this.loadMusicTrack(
        'safe_room_theme_bgm',
        MUSIC_SOUND_URLS.safe_room_theme_bgm,
        ctx,
      ),
    ]);
  }

  private scheduleStaggeredSfxWarmup(ctx: AudioContext): void {
    if (this.sfxPreloadStarted) return;
    this.sfxPreloadStarted = true;

    let cursor = 0;
    const stepBatch = () => {
      if (!ctx || ctx.state === 'closed') return;
      if (this.paused) {
        window.setTimeout(stepBatch, 200);
        return;
      }
      let builtInTick = 0;
      while (cursor < PRELOAD_SFX_IDS.length && builtInTick < 2) {
        const sfxId = PRELOAD_SFX_IDS[cursor++];
        const key = this.normalizeKey(sfxId);
        if (!this.getBuffer(key)) {
          if (ENABLE_STATIC_SFX_FETCH) {
            void this.loadSoundSlot(sfxId, ctx);
          } else {
            const buf = this.buildSyncFallbackAudioBuffer(key, ctx);
            if (buf) {
              this.buffers.set(key, [buf]);
            }
          }
          builtInTick += 1;
        }
      }
      if (cursor < PRELOAD_SFX_IDS.length) {
        window.setTimeout(stepBatch, 80);
      }
    };

    if (typeof window !== 'undefined') {
      window.setTimeout(stepBatch, 80);
    }
  }

  /**
   * Preloads music themes and warms synth-backed SFX buffers gently in staggered
   * batches (`2` buffers per `80ms` tick) with zero startup decode frame drops.
   */
  public async preloadAll(ctxOverride?: AudioContext): Promise<void> {
    const ctx = ctxOverride ?? this.sfxBusProvider?.()?.ctx;
    if (!ctx || ctx.state === 'closed') {
      await this.prefetchAllBytes();
      return;
    }
    this.scheduleStaggeredSfxWarmup(ctx);
    await this.preloadMusic(ctx);
  }

  public async loadMusicTrack(
    key: MusicSoundKey,
    url: string,
    ctx: AudioContext,
  ): Promise<MusicBufferEntry | null> {
    const existing = this.musicEntries.get(key);
    if (existing) return existing;

    const decoded = await this.loadSound(key, url, ctx);
    if (!decoded) return null;

    const loopBounds = computeLoopBounds(decoded, 0.0025);
    const entry: MusicBufferEntry = {
      key,
      buffer: decoded,
      loopBounds,
    };
    this.musicEntries.set(key, entry);
    return entry;
  }

  /**
   * Fetches and decodes an audio asset into `Map<SoundKey, AudioBuffer[]>` with fail-open fallback.
   * Returns `null` cleanly on missing files, CORS/network errors, or decode failures.
   */
  public async loadSound(
    id: AudioId,
    url: string,
    ctx: AudioContext,
  ): Promise<AudioBuffer | null> {
    const key = this.normalizeKey(id);
    if (!url || !ctx || ctx.state === 'closed') return null;

    const existingList = this.buffers.get(key);
    if (existingList && existingList.length > 0 && url === this.slotUrls.get(key)?.[0]) {
      return existingList[0];
    }

    const pending = this.pendingDecodeMap.get(key);
    if (pending && existingList === undefined) {
      return pending;
    }

    const decodePromise = (async (): Promise<AudioBuffer | null> => {
      try {
        const bytes = await this.fetchRawBytes(url);
        if (!bytes || ctx.state === 'closed') return null;
        // Clone ArrayBuffer because decodeAudioData detaches the passed buffer
        const copy = bytes.slice(0);
        const decoded = await ctx.decodeAudioData(copy);
        if (!decoded || decoded.length === 0) return null;

        const list = this.buffers.get(key) ?? [];
        list.push(decoded);
        this.buffers.set(key, list);
        return decoded;
      } catch {
        return null;
      } finally {
        this.pendingDecodeMap.delete(key);
      }
    })();

    this.pendingDecodeMap.set(key, decodePromise);
    return decodePromise;
  }

  /**
   * Loads all registered variant URLs for an optional `AudioId` slot.
   */
  public async loadSoundSlot(
    id: AudioId,
    ctx: AudioContext,
  ): Promise<AudioBuffer | null> {
    const key = this.normalizeKey(id);
    const existing = this.getBuffer(key);
    if (existing) return existing;
    const urls = this.slotUrls.get(key);
    if (!urls || urls.length === 0) return null;
    if (!ENABLE_STATIC_SFX_FETCH && urls.every(isSynthBackedSfxUrl)) {
      const buf = this.buildSyncFallbackAudioBuffer(key, ctx);
      if (buf) {
        this.buffers.set(key, [buf]);
      }
      return buf;
    }
    let first: AudioBuffer | null = null;
    for (let i = 0; i < urls.length; i++) {
      const buf = await this.loadSound(key, urls[i], ctx);
      if (buf && !first) first = buf;
    }
    return first;
  }

  private getFallbackFirearmBytes(rawUrl: string): ArrayBuffer | null {
    const normalized = rawUrl.trim().replace(/^\.?\//, '');
    const firearmId = URL_TO_EMBEDDED_ID[normalized];
    if (!firearmId) return null;
    if (
      firearmId === 'SFX_SHOTGUN_FIRE' ||
      firearmId === 'SFX_SHOTGUN_PUMP' ||
      firearmId === 'SFX_MAGNUM_44_FIRE'
    ) {
      return buildHeavyFirearmWavArrayBuffer(firearmId);
    }
    if (
      firearmId === 'SFX_SMG_FIRE' ||
      firearmId === 'SFX_CRYO_FIRE' ||
      firearmId === 'SFX_CRYO_SHATTER'
    ) {
      return buildSmgCryoWavArrayBuffer(firearmId);
    }
    if (
      firearmId === 'SFX_KNIFE_SLASH' ||
      firearmId === 'SFX_KNIFE_HIT' ||
      firearmId === 'SFX_BATON_SWING' ||
      firearmId === 'SFX_BATON_SHOCK' ||
      firearmId === 'SFX_ARMOR_RICOCHET'
    ) {
      return buildCanonicalMeleeWavArrayBuffer(firearmId);
    }
    if (
      firearmId === 'SFX_BOTTLE_SHATTER' ||
      firearmId === 'SFX_GRENADE_BLAST' ||
      firearmId === 'SFX_SNARE_SNAP' ||
      firearmId === 'SFX_HEAL_SPRAY'
    ) {
      return buildTacticalUtilityWavArrayBuffer(firearmId);
    }
    if (
      firearmId === 'SFX_STEP_TILE_1F' ||
      firearmId === 'SFX_STEP_WATER_B1' ||
      firearmId === 'SFX_STEP_ICE_B2' ||
      firearmId === 'SFX_STEALTH_TOGGLE' ||
      firearmId === 'SFX_MARCUS_MELEE_GRUNT' ||
      firearmId === 'SFX_MARCUS_HURT' ||
      firearmId === 'SFX_MARCUS_DOWN' ||
      firearmId === 'SFX_ELENA_MELEE_EFFORT' ||
      firearmId === 'SFX_ELENA_HURT' ||
      firearmId === 'SFX_ELENA_DOWN' ||
      firearmId === 'SFX_HEARTBEAT_DANGER' ||
      firearmId === 'SFX_SHIBA_ALERT_BARK'
    ) {
      return buildOperativeFoleyWavArrayBuffer(firearmId);
    }
    if (
      firearmId === 'SFX_SHAMBLER_GROAN' ||
      firearmId === 'SFX_SHAMBLER_DIE' ||
      firearmId === 'SFX_STALKER_SHRIEK' ||
      firearmId === 'SFX_CRAWLER_CHITTER' ||
      firearmId === 'SFX_SPITTER_GURGLE' ||
      firearmId === 'SFX_ACID_SPLAT' ||
      firearmId === 'SFX_RIOTHUSK_MARCH' ||
      firearmId === 'SFX_RIOTHUSK_BASH'
    ) {
      return buildMutantVocalsWavArrayBuffer(firearmId);
    }
    if (
      firearmId === 'SFX_BOSS_WARDEN_ROAR' ||
      firearmId === 'SFX_BOSS_SLAM' ||
      firearmId === 'SFX_BOSS_CRYO_VENT' ||
      firearmId === 'SFX_DOOR_OPEN' ||
      firearmId === 'SFX_DOOR_LOCKED' ||
      firearmId === 'SFX_CRT_SAVE_TAPE' ||
      firearmId === 'SFX_PYLON_SHATTER' ||
      firearmId === 'SFX_DROP_POD_LAND' ||
      firearmId === 'SFX_PURGE_KLAXON'
    ) {
      return buildBossAndEnvWavArrayBuffer(firearmId);
    }
    if (
      firearmId === 'SFX_ENEMY_CLAW_SWIPE' ||
      firearmId === 'SFX_ENEMY_BITE_GRAB' ||
      firearmId === 'SFX_HIT_FLESH_LIGHT' ||
      firearmId === 'SFX_HIT_FLESH_HEAVY' ||
      firearmId === 'SFX_ENEMY_STAGGER' ||
      firearmId === 'SFX_GRAB_ESCAPE'
    ) {
      return buildCombatImpactsWavArrayBuffer(firearmId);
    }
    return buildSidearmWavArrayBuffer(firearmId);
  }

  private buildSyncFallbackAudioBuffer(
    id: AudioId,
    ctx: AudioContext,
  ): AudioBuffer | null {
    const key = this.normalizeKey(id);
    const embeddedId = CANONICAL_TO_EMBEDDED_ID[key as SfxSoundKey];
    if (!embeddedId || !ctx || ctx.state === 'closed') return null;

    const isHeavy =
      embeddedId === 'SFX_SHOTGUN_FIRE' ||
      embeddedId === 'SFX_SHOTGUN_PUMP' ||
      embeddedId === 'SFX_MAGNUM_44_FIRE';
    const isSmgCryo =
      embeddedId === 'SFX_SMG_FIRE' ||
      embeddedId === 'SFX_CRYO_FIRE' ||
      embeddedId === 'SFX_CRYO_SHATTER';
    const isCanonicalMelee =
      embeddedId === 'SFX_KNIFE_SLASH' ||
      embeddedId === 'SFX_KNIFE_HIT' ||
      embeddedId === 'SFX_BATON_SWING' ||
      embeddedId === 'SFX_BATON_SHOCK' ||
      embeddedId === 'SFX_ARMOR_RICOCHET';
    const isTacticalUtility =
      embeddedId === 'SFX_BOTTLE_SHATTER' ||
      embeddedId === 'SFX_GRENADE_BLAST' ||
      embeddedId === 'SFX_SNARE_SNAP' ||
      embeddedId === 'SFX_HEAL_SPRAY';
    const isOperativeFoley =
      embeddedId === 'SFX_STEP_TILE_1F' ||
      embeddedId === 'SFX_STEP_WATER_B1' ||
      embeddedId === 'SFX_STEP_ICE_B2' ||
      embeddedId === 'SFX_STEALTH_TOGGLE' ||
      embeddedId === 'SFX_MARCUS_MELEE_GRUNT' ||
      embeddedId === 'SFX_MARCUS_HURT' ||
      embeddedId === 'SFX_MARCUS_DOWN' ||
      embeddedId === 'SFX_ELENA_MELEE_EFFORT' ||
      embeddedId === 'SFX_ELENA_HURT' ||
      embeddedId === 'SFX_ELENA_DOWN' ||
      embeddedId === 'SFX_HEARTBEAT_DANGER' ||
      embeddedId === 'SFX_SHIBA_ALERT_BARK';
    const isMutantVocals =
      embeddedId === 'SFX_SHAMBLER_GROAN' ||
      embeddedId === 'SFX_SHAMBLER_DIE' ||
      embeddedId === 'SFX_STALKER_SHRIEK' ||
      embeddedId === 'SFX_CRAWLER_CHITTER' ||
      embeddedId === 'SFX_SPITTER_GURGLE' ||
      embeddedId === 'SFX_ACID_SPLAT' ||
      embeddedId === 'SFX_RIOTHUSK_MARCH' ||
      embeddedId === 'SFX_RIOTHUSK_BASH';
    const isBossAndEnv =
      embeddedId === 'SFX_BOSS_WARDEN_ROAR' ||
      embeddedId === 'SFX_BOSS_SLAM' ||
      embeddedId === 'SFX_BOSS_CRYO_VENT' ||
      embeddedId === 'SFX_DOOR_OPEN' ||
      embeddedId === 'SFX_DOOR_LOCKED' ||
      embeddedId === 'SFX_CRT_SAVE_TAPE' ||
      embeddedId === 'SFX_PYLON_SHATTER' ||
      embeddedId === 'SFX_DROP_POD_LAND' ||
      embeddedId === 'SFX_PURGE_KLAXON';
    const isCombatImpacts =
      embeddedId === 'SFX_ENEMY_CLAW_SWIPE' ||
      embeddedId === 'SFX_ENEMY_BITE_GRAB' ||
      embeddedId === 'SFX_HIT_FLESH_LIGHT' ||
      embeddedId === 'SFX_HIT_FLESH_HEAVY' ||
      embeddedId === 'SFX_ENEMY_STAGGER' ||
      embeddedId === 'SFX_GRAB_ESCAPE';
    const samples = isHeavy
      ? renderHeavyFirearmPcmSamples(embeddedId)
      : isSmgCryo
        ? renderSmgCryoPcmSamples(embeddedId)
        : isCanonicalMelee
          ? renderCanonicalMeleePcmSamples(embeddedId)
          : isTacticalUtility
            ? renderTacticalUtilityPcmSamples(embeddedId)
            : isOperativeFoley
              ? renderOperativeFoleyPcmSamples(embeddedId)
              : isMutantVocals
                ? renderMutantVocalsPcmSamples(embeddedId)
                : isBossAndEnv
                  ? renderBossAndEnvPcmSamples(embeddedId)
                  : isCombatImpacts
                    ? renderCombatImpactsPcmSamples(embeddedId)
                    : renderSidearmPcmSamples(embeddedId);
    const sr = isHeavy
      ? HEAVY_FIREARM_SAMPLE_RATE
      : isSmgCryo
        ? SMG_CRYO_SAMPLE_RATE
        : isCanonicalMelee
          ? CANONICAL_MELEE_SAMPLE_RATE
          : isTacticalUtility
            ? TACTICAL_UTILITY_SAMPLE_RATE
            : isOperativeFoley
              ? OPERATIVE_FOLEY_SAMPLE_RATE
              : isMutantVocals
                ? MUTANT_VOCALS_SAMPLE_RATE
                : isBossAndEnv
                  ? BOSS_ENV_SAMPLE_RATE
                  : isCombatImpacts
                    ? COMBAT_IMPACTS_SAMPLE_RATE
                    : SIDEARM_SAMPLE_RATE;

    const buf = ctx.createBuffer(1, samples.length, sr);
    buf.getChannelData(0).set(samples);
    return buf;
  }

  private async fetchRawBytes(rawUrl: string): Promise<ArrayBuffer | null> {
    if (!rawUrl) return null;
    const resolved = resolveAssetUrl(rawUrl);
    const cached = this.rawByteCache.get(resolved);
    if (cached) return cached;

    if (!ENABLE_STATIC_SFX_FETCH && isSynthBackedSfxUrl(rawUrl)) {
      const fallbackWav = this.getFallbackFirearmBytes(rawUrl);
      if (fallbackWav) {
        this.rawByteCache.set(resolved, fallbackWav);
        return fallbackWav;
      }
      return null;
    }

    const inflight = this.pendingFetchMap.get(resolved);
    if (inflight) return inflight;

    const fetchPromise = (async (): Promise<ArrayBuffer | null> => {
      try {
        if (typeof fetch === 'function') {
          const res = await fetch(resolved);
          if (res.ok) {
            const buf = await res.arrayBuffer();
            if (buf && buf.byteLength > 0) {
              this.rawByteCache.set(resolved, buf);
              return buf;
            }
          }
        }
      } catch {
        // Fall through to pre-rendered RIFF/WAVE sidearm PCM fallback if static WAV isn't hosted yet
      }

      const fallbackWav = this.getFallbackFirearmBytes(rawUrl);
      if (fallbackWav) {
        this.rawByteCache.set(resolved, fallbackWav);
        return fallbackWav;
      }
      return null;
    })();

    this.pendingFetchMap.set(resolved, fetchPromise);
    fetchPromise.finally(() => {
      this.pendingFetchMap.delete(resolved);
    });
    return fetchPromise;
  }

  /**
   * Plays a decoded `AudioBuffer` via `AudioBufferSourceNode` with `±3%` default
   * `playbackRate` micro-variation (`0.97`–`1.03`), routed cleanly through `sfxGainNode`
   * (obeying `[ESC]` True Engine Pause freeze, Master/SFX volume sliders, and `-6 dB` ducking).
   */
  public playSfx(
    id: AudioId,
    options?: PlaySfxOptions,
  ): AudioBufferSourceNode | null {
    if (this.paused) return null;
    const bus = this.sfxBusProvider?.();
    if (!bus || !bus.ctx || bus.ctx.state === 'closed') return null;

    const {ctx, out} = bus;
    let buffer = this.getBuffer(id);
    if (!buffer) {
      const key = this.normalizeKey(id);
      buffer = this.buildSyncFallbackAudioBuffer(key, ctx);
      if (buffer) {
        this.buffers.set(key, [buffer]);
      } else if (ENABLE_STATIC_SFX_FETCH) {
        void this.loadSoundSlot(key, ctx);
      }
      if (!buffer) return null;
    }

    if (options?.sourceX !== undefined && options?.listenerX !== undefined) {
      return this.playSpatialSfx(id, options);
    }

    if (this.activeOneShots.size >= 14) return null;
    const now = ctx.currentTime;
    const startAt = now + Math.max(0, options?.delaySec ?? 0);
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const jitter = Math.max(0, Math.min(0.25, options?.rateJitter ?? 0.03));
    const microVar = 1 + (Math.random() * 2 - 1) * jitter;
    const rate = Math.max(
      0.5,
      Math.min(2.0, microVar * (options?.pitchScale ?? 1.0)),
    );
    source.playbackRate.setValueAtTime(rate, startAt);

    const gainNode = ctx.createGain();
    const peakGain = Math.max(
      0.001,
      (options?.gain ?? 0.9) * this.sfxMixerScale,
    );
    gainNode.gain.setValueAtTime(peakGain, startAt);

    let panner: StereoPannerNode | null = null;
    source.connect(gainNode);
    if (
      options?.pan !== undefined &&
      typeof ctx.createStereoPanner === 'function'
    ) {
      panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(
        Math.max(-0.85, Math.min(0.85, options.pan)),
        startAt,
      );
      gainNode.connect(panner);
      panner.connect(out);
    } else {
      gainNode.connect(out);
    }

    this.activeOneShots.add(source);
    source.onended = () => {
      this.activeOneShots.delete(source);
      try {
        source.disconnect();
        gainNode.disconnect();
        panner?.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    };

    try {
      source.start(startAt);
      return source;
    } catch {
      this.activeOneShots.delete(source);
      return null;
    }
  }

  /**
   * Plays a pre-rendered `AudioBuffer` with distance-based inverse-distance gain attenuation
   * and `StereoPannerNode` stereo panning (`[-0.85 .. +0.85]` based on `(sourceX - playerX) / 480`)
   * routed through the shared SFX limiter bus.
   */
  public playSpatialSfx(
    id: AudioId,
    options: PlaySfxOptions,
  ): AudioBufferSourceNode | null {
    if (this.paused) return null;
    const bus = this.sfxBusProvider?.();
    if (!bus || !bus.ctx || bus.ctx.state === 'closed') return null;

    return this.playBufferedSfx(this.normalizeKey(id), bus.ctx, bus.out, {
      sourceX: options.sourceX,
      sourceY: options.sourceY,
      listenerX: options.listenerX,
      listenerY: options.listenerY,
      maxDistance: options.maxDistance,
      minGain: options.minGain,
      occluded: options.occluded,
      delaySec: options.delaySec,
      gain: options.gain ?? 0.9,
      pitchScale: options.pitchScale,
      playbackRateJitter: options.rateJitter ?? 0.04,
    });
  }

  /**
   * Plays a decoded buffered one-shot SFX with `±4%` `playbackRate` micro-variation (`0.96`–`1.04`),
   * routed through `StereoPannerNode` (`[-0.85, +0.85]`), smooth inverse-distance falloff,
   * `900 Hz` wall-occlusion low-pass filter, and the caller's limiter destination bus.
   * Returns `null` cleanly if no buffer is decoded or if paused.
   */
  public playBufferedSfx(
    id: AudioId,
    ctx: AudioContext,
    destinationBus: AudioNode,
    spatialOptions?: BufferedSfxSpatialOptions,
  ): AudioBufferSourceNode | null {
    if (this.paused || !ctx || ctx.state === 'closed') return null;
    const key = this.normalizeKey(id);
    let buffer = this.getBuffer(key);
    if (!buffer) {
      buffer = this.buildSyncFallbackAudioBuffer(key, ctx);
      if (buffer) {
        this.buffers.set(key, [buffer]);
      } else if (ENABLE_STATIC_SFX_FETCH) {
        void this.loadSoundSlot(key, ctx);
      }
      if (!buffer) return null;
    }

    const now = ctx.currentTime;
    const delaySec = Math.max(0, spatialOptions?.delaySec ?? 0);
    const startAt = now + delaySec;

    const hasCoords =
      spatialOptions?.sourceX !== undefined &&
      spatialOptions?.listenerX !== undefined;
    const dx = hasCoords
      ? (spatialOptions!.sourceX ?? 0) - (spatialOptions!.listenerX ?? 0)
      : 0;
    const dy = hasCoords
      ? (spatialOptions?.sourceY ?? 0) - (spatialOptions?.listenerY ?? 0)
      : 0;
    const dist = Math.hypot(dx, dy);
    const maxDist = Math.max(80, spatialOptions?.maxDistance ?? 520);

    if (
      hasCoords &&
      dist > maxDist * 1.25 &&
      !(spatialOptions?.minGain && spatialOptions.minGain > 0)
    ) {
      return null;
    }

    const normDist = hasCoords ? Math.min(1, Math.max(0, dist / maxDist)) : 0;
    const invFalloff = hasCoords
      ? (1 / (1 + Math.pow(dist / 220, 1.45))) *
        Math.max(0, 1 - Math.pow(dist / (maxDist * 1.25), 2.2))
      : 1.0;
    const distAtten = hasCoords
      ? Math.max(spatialOptions?.minGain ?? 0, invFalloff)
      : 1.0;
    if (distAtten <= 0.004) return null;

    const panValue = hasCoords
      ? Math.max(-0.85, Math.min(0.85, dx / 480))
      : 0;

    // Occlusion lowpass sweeps down toward 900 Hz for distant/wall-occluded threats
    const occFactor = spatialOptions?.occluded
      ? Math.max(normDist, 0.78)
      : normDist;
    const cutoffHz =
      900 + (15000 - 900) * Math.pow(1 - Math.max(0, Math.min(1, occFactor)), 2.2);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(cutoffHz, startAt);
    lowpass.Q.value = 0.7;

    const spatialGain = ctx.createGain();
    const userGain = (spatialOptions?.gain ?? 1.0) * this.sfxMixerScale;
    spatialGain.gain.setValueAtTime(
      Math.max(0.001, distAtten * userGain),
      startAt,
    );

    if (this.activeOneShots.size >= 14) return null;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = Boolean(spatialOptions?.loop);

    const jitter = spatialOptions?.playbackRateJitter ?? 0.04;
    const microVar = 1 + (Math.random() * 2 - 1) * jitter; // 0.96 - 1.04 at default 0.04
    const rate = Math.max(
      0.5,
      Math.min(2.0, microVar * (spatialOptions?.pitchScale ?? 1.0)),
    );
    source.playbackRate.setValueAtTime(rate, startAt);

    source.connect(lowpass);
    lowpass.connect(spatialGain);

    let panner: StereoPannerNode | null = null;
    if (typeof ctx.createStereoPanner === 'function') {
      panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(panValue, startAt);
      spatialGain.connect(panner);
      panner.connect(destinationBus);
    } else {
      spatialGain.connect(destinationBus);
    }

    this.activeOneShots.add(source);
    source.onended = () => {
      this.activeOneShots.delete(source);
      try {
        source.disconnect();
        lowpass.disconnect();
        spatialGain.disconnect();
        panner?.disconnect();
      } catch {
        // Ignore disconnect cleanup errors
      }
    };

    try {
      source.start(startAt);
      return source;
    } catch {
      this.activeOneShots.delete(source);
      return null;
    }
  }

  public registerActiveLoop(
    id: string,
    source: AudioBufferSourceNode,
    gainNode: GainNode,
    initialGain = 1.0,
  ): void {
    this.unregisterActiveLoop(id);
    this.activeLoops.set(id, {source, gainNode, savedGain: initialGain});
    if (this.paused && gainNode.context.state !== 'closed') {
      try {
        gainNode.gain.setValueAtTime(0.0001, gainNode.context.currentTime);
      } catch {
        // Ignore
      }
    }
  }

  public unregisterActiveLoop(id: string): void {
    const existing = this.activeLoops.get(id);
    if (!existing) return;
    this.activeLoops.delete(id);
    try {
      existing.source.stop();
    } catch {
      // Ignore already stopped
    }
    try {
      existing.source.disconnect();
    } catch {
      // Ignore
    }
  }

  /**
   * True Engine Pause synchronization: tracks & mutes/freezes active buffered nodes
   * cleanly without overlaps or stuck nodes on resume.
   */
  public setPaused(paused: boolean): void {
    if (this.paused === paused) return;
    this.paused = paused;

    if (paused) {
      // Cleanly cancel any pending/scheduled future one-shots & silence active loops
      for (const node of Array.from(this.activeOneShots)) {
        try {
          node.stop();
        } catch {
          // Ignore
        }
        this.activeOneShots.delete(node);
      }
      for (const loop of this.activeLoops.values()) {
        try {
          const ctx = loop.gainNode.context;
          if (ctx.state !== 'closed') {
            loop.savedGain = loop.gainNode.gain.value;
            loop.gainNode.gain.cancelScheduledValues(ctx.currentTime);
            loop.gainNode.gain.setValueAtTime(0.0001, ctx.currentTime);
          }
        } catch {
          // Ignore
        }
      }
    } else {
      for (const loop of this.activeLoops.values()) {
        try {
          const ctx = loop.gainNode.context;
          if (ctx.state !== 'closed') {
            loop.gainNode.gain.cancelScheduledValues(ctx.currentTime);
            loop.gainNode.gain.setValueAtTime(
              Math.max(0.0001, loop.savedGain),
              ctx.currentTime,
            );
          }
        } catch {
          // Ignore
        }
      }
    }
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public stopAll(): void {
    for (const node of Array.from(this.activeOneShots)) {
      try {
        node.stop();
        node.disconnect();
      } catch {
        // Ignore
      }
      this.activeOneShots.delete(node);
    }
    for (const id of Array.from(this.activeLoops.keys())) {
      this.unregisterActiveLoop(id);
    }
  }

  public getDiagnostics(): {
    loadedMusicKeys: string[];
    loadedSfxKeys: string[];
    paused: boolean;
    activeLoops: number;
    activeOneShots: number;
  } {
    const loadedMusicKeys = Array.from(this.musicEntries.keys());
    const loadedSfxKeys = Array.from(this.buffers.keys()).filter((k) =>
      k.startsWith('sfx_'),
    );
    return {
      loadedMusicKeys,
      loadedSfxKeys,
      paused: this.paused,
      activeLoops: this.activeLoops.size,
      activeOneShots: this.activeOneShots.size,
    };
  }
}

export const audioBank = new AudioBankService();

export {singKaraokePhrase, stopKaraokeSinging} from './voiceDirector';
