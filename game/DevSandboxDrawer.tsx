import {
  Activity,
  Clock,
  Film,
  Globe,
  Pause,
  Play,
  RotateCw,
  Shield,
  Skull,
  Sparkles,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import React, {useState} from 'react';
import {ASSET_URLS} from '../constants';
import {DESIGN_TOKENS} from '../theme';
import {AmbientTriggerId} from './ambientDialogueDirector';
import {
  SHOT_FORMAT_ZOOM_FACTORS,
  SandboxPreviewSceneId,
} from './cutsceneDirector';
import {
  DEV_SANDBOX_ROOM_IDS,
  DevSandboxRoomId,
  isDevSandboxRoom,
  resolveDevSandboxRoomId,
} from './devSandbox';
import {ALL_ENDING_IDS, ENDING_REGISTRY} from './endingSystem';
import {LocaleCode} from './localizationDirector';
import {OUTFIT_ORDER} from './masterySystem';
import {MusicState} from './musicDirector';
import {FACILITY_ROOMS, ROOMS_BY_FLOOR, resolveRoomDef} from './rooms';
import {getTacticalLoadoutTier} from './tacticalLoadoutTiers';
import {
  CutsceneShotFormatId,
  Defeat1Variant,
  Defeat2Variant,
  DifficultyId,
  EndingId,
  JokeEndingId,
  OperativeId,
  OutfitId,
  PartnerState,
  RoomId,
} from './types';

export type DevSandboxBayTab = 1 | 2 | 3 | 4 | 5;

export type SoundboardAudioId =
  | 'pistol_9mm'
  | 'revolver_38'
  | 'sidearm_dryfire'
  | 'sidearm_reload'
  | 'smg_compact'
  | 'smg_rapid_burst'
  | 'shotgun_fire_pump'
  | 'shotgun_pump'
  | 'magnum_44'
  | 'cryo_rifle'
  | 'knife_slash'
  | 'knife_hit'
  | 'stun_baton_swing'
  | 'stun_baton_shock'
  | 'armor_ricochet'
  | 'cryo_shatter'
  | 'bottle_shatter'
  | 'grenade_blast'
  | 'shock_snare_snap'
  | 'heal_spray'
  | 'step_clinical_tile'
  | 'step_flooded_water'
  | 'step_subzero_frost'
  | 'step_metal_catwalk'
  | 'stealth_toggle'
  | 'marcus_melee_grunt'
  | 'marcus_hurt'
  | 'marcus_down'
  | 'elena_melee_effort'
  | 'elena_hurt'
  | 'elena_down'
  | 'shiba_alert_bark'
  | 'shambler_groan'
  | 'shambler_die'
  | 'stalker_shriek'
  | 'crawler_chitter'
  | 'spitter_gurgle'
  | 'acid_splat'
  | 'riothusk_march'
  | 'riothusk_bash'
  | 'enemy_claw_swipe'
  | 'enemy_bite_grab'
  | 'hit_flesh_light'
  | 'hit_flesh_heavy'
  | 'enemy_stagger'
  | 'grab_escape'
  | 'boss_warden_roar'
  | 'boss_slam'
  | 'boss_cryo_vent'
  | 'door_open'
  | 'door_locked'
  | 'crt_save_tape'
  | 'pylon_shatter'
  | 'drop_pod_land'
  | 'purge_klaxon'
  | 'heavy_bulkhead_door'
  | 'crt_save_chime'
  | 'heartbeat_critical';

export interface DevSandboxDrawerProps {
  isOpen: boolean;
  activeBay: DevSandboxBayTab;
  onSelectBay: (bay: DevSandboxBayTab) => void;
  onClose: () => void;
  onExitSandbox: () => void;
  onSafeReset: () => void;
  statusFeedback: string;
  // Tab 1 — Combat & Player Cheats
  operativeId: OperativeId;
  onSelectOperative: (op: OperativeId) => void;
  outfitId?: OutfitId;
  onSelectOutfit?: (outfit: OutfitId) => void;
  onQaUnlockAllOutfits?: () => void;
  allOutfitsUnlocked?: boolean;
  godMode: boolean;
  onToggleGodMode: () => void;
  infAmmoAndStamina: boolean;
  onToggleInfAmmoAndStamina: () => void;
  aiFrozen: boolean;
  onToggleAiFrozen: () => void;
  showHitboxesAndLure: boolean;
  onToggleHitboxesAndLure: () => void;
  showAiDebug: boolean;
  onToggleAiDebug: () => void;
  testDoorUnlocked?: boolean;
  onToggleTestDoorLock?: () => void;
  onUnlockAllArsenalAndRelics: () => void;
  onGrantCraftIngredients: () => void;
  onGrantDecoys: () => void;
  onGrantGrenades: () => void;
  onGrantSnares: () => void;
  onGrantCryoCanisters?: () => void;
  // Tab 2 — Enemy & Boss Spawner
  activeEnemyCount: number;
  onClearEnemies: () => void;
  onSpawnEnemy: (
    kind:
      | 'husk'
      | 'armored_riot_husk'
      | 'acid_spitter'
      | 'blind_crawler'
      | 'bio_warden'
      | 'boss_apex_warden',
  ) => void;
  onSpawnSixSquad: () => void;
  // Tab 3 — Scenes, Defeat & All 12 Endings Theater
  partnerState: PartnerState;
  partnerActiveInRoom: boolean;
  onSpawnPartnerUninjured: () => void;
  onSetPartnerSeparated: () => void;
  onDismissPartner: () => void;
  onPlayScene: (sceneId: SandboxPreviewSceneId) => void;
  onPlayShotFormat: (formatId: CutsceneShotFormatId) => void;
  onPlayShowcaseReel: () => void;
  onTriggerDefeatTimeExpired: () => void;
  onTriggerDefeatKia: () => void;
  onTriggerDefeat1: (variant: Defeat1Variant) => void;
  onTriggerDefeat2: (variant: Defeat2Variant) => void;
  difficulty?: DifficultyId;
  onSelectDifficulty?: (diff: DifficultyId) => void;
  onTestSecretClearance?: (jokeId: JokeEndingId) => void;
  onPreviewEnding: (endingId: EndingId) => void;
  onPreviewSector10Epilogue: () => void;
  onPreviewJokeCutscene: (jokeId: JokeEndingId) => void;
  onPreviewSRank: () => void;
  onOpenArchivesEndings?: () => void;
  // Tab 4 — Master Audio, Foley & Voice Soundboard
  locale: LocaleCode;
  onOpenLanguageModal: () => void;
  onPlaySoundboardFoley: (soundId: SoundboardAudioId) => void;
  onAuditionHaleRadio: (radioIndex: number) => void;
  onStopVoiceAudio: () => void;
  isVoiceSpeaking: boolean;
  soundboardPauseFrozen: boolean;
  onToggleSoundboardPauseFreeze: () => void;
  onAuditionAmbientBanter: (triggerId: AmbientTriggerId) => void;
  forcedMusicState: MusicState | null;
  forcedHeartbeat: boolean;
  onForceMusicState: (st: MusicState | null) => void;
  onToggleForcedHeartbeat: () => void;
  muteDevCommentary: boolean;
  onToggleMuteDevCommentary: () => void;
  // Protocol 1987 & Sector-87 Disco Stage QA Props
  protocol1987Override?: boolean;
  onToggleProtocol1987Override?: () => void;
  onWarpToDev87?: () => void;
  activatedRelaysCount?: number;
  sector87Unlocked?: boolean;
  allSecretsUnlocked?: boolean;
  // Tab 5 & Quick Bar — World, Clock & 40-Room Warper
  currentRoomId?: RoomId;
  clockText: string;
  remainingText: string;
  onSetClockPreset: (preset: '18:00:00' | '23:55:00' | '23:59:15') => void;
  onWarpToRoom: (roomId: RoomId) => void;
}

const ALL_40_CAMPAIGN_ROOMS: RoomId[] = [
  ...ROOMS_BY_FLOOR['1F'],
  ...ROOMS_BY_FLOOR.B1,
  ...ROOMS_BY_FLOOR.B2,
];

const AMBIENT_SAMPLES: {id: AmbientTriggerId; label: string}[] = [
  {id: 'ambient_low_ammo', label: 'LOW AMMO'},
  {id: 'ambient_warden_escape', label: 'WARDEN ESCAPE'},
  {id: 'ambient_zone3_cold', label: 'ZONE 3 COLD'},
  {id: 'ambient_critical_heal', label: 'CRITICAL HEAL'},
  {id: 'ambient_b2_core_friction', label: 'CORE FRICTION'},
  {id: 'ambient_b2_ambush_clear', label: 'AMBUSH CLEAR'},
  {id: 'ambient_b2_post_locket', label: 'POST LOCKET'},
];

const SHOT_FORMAT_AUDIT_BUTTONS: {
  id: CutsceneShotFormatId;
  shortLabel: string;
}[] = [
  {id: 'ESTABLISHING_WIDE', shortLabel: '1. WIDE'},
  {id: 'TACTICAL_CLOSEUP', shortLabel: '2. CLOSEUP'},
  {id: 'PARTITION_TWOSHOT', shortLabel: '3. PARTITION'},
  {id: 'LOW_ANGLE_THREAT', shortLabel: '4. LOW ANGLE'},
  {id: 'HANDHELD_TREMOR', shortLabel: '5. TREMOR'},
  {id: 'MACRO_INSPECT', shortLabel: '6. MACRO'},
];

const WEAPON_IMPACT_SOUNDS: {
  id: SoundboardAudioId;
  label: string;
  sub: string;
}[] = [
  {id: 'pistol_9mm', label: '9mm Pistol', sub: 'WAV ±3% crack'},
  {id: 'revolver_38', label: '.38 Revolver', sub: 'WAV ±3% heavy'},
  {id: 'sidearm_dryfire', label: 'Dryfire Click', sub: 'WAV pin snap'},
  {id: 'sidearm_reload', label: 'Sidearm Reload [R]', sub: 'WAV mag/slide'},
  {id: 'smg_compact', label: 'Compact SMG', sub: 'WAV ±3% suppressed'},
  {id: 'smg_rapid_burst', label: 'SMG Auto Burst (3x)', sub: 'WAV 700 RPM stack'},
  {
    id: 'shotgun_fire_pump',
    label: '12-Gauge Shotgun Fire + Pump',
    sub: 'WAV ±3% + 320ms',
  },
  {id: 'shotgun_pump', label: 'Shotgun Pump Rack', sub: 'WAV ±3% chk-chk'},
  {id: 'magnum_44', label: '.44 Magnum', sub: 'WAV ±3% cannon'},
  {id: 'cryo_rifle', label: 'Cryo-Rifle', sub: 'WAV ±3% LN2 + ice'},
  {id: 'knife_slash', label: 'Knife Slash', sub: 'WAV ±3% steel slice'},
  {id: 'knife_hit', label: 'Knife Hit', sub: 'WAV ±3% flesh thud'},
  {id: 'stun_baton_swing', label: 'Stun Baton Swing', sub: 'WAV ±3% heavy arc'},
  {id: 'stun_baton_shock', label: 'Stun Baton Shock', sub: 'WAV ±3% HV plasma'},
  {id: 'armor_ricochet', label: 'Armor Ricochet', sub: 'WAV ±3% shield ping'},
  {id: 'cryo_shatter', label: 'Cryo Shatter', sub: 'WAV ±3% ice burst'},
  {id: 'bottle_shatter', label: 'Bottle Shatter [G]', sub: 'WAV ±3% glass smash'},
  {id: 'grenade_blast', label: 'Grenade Blast [X]', sub: 'WAV ±3% shrapnel'},
  {id: 'shock_snare_snap', label: 'Shock Snare Snap [T]', sub: 'WAV ±3% clamp + HV arc'},
  {id: 'heal_spray', label: 'Bio-Mist Heal [H]', sub: 'WAV ±3% mist + chime'},
  {id: 'enemy_claw_swipe', label: 'Claw Swipe', sub: 'BAY 03 • WAV ±4% slash'},
  {id: 'enemy_bite_grab', label: 'Bite Grab', sub: 'BAY 03 • WAV ±4% grapple'},
  {id: 'hit_flesh_light', label: 'Flesh Hit Light', sub: 'BAY 03 • WAV ±4% pop'},
  {id: 'hit_flesh_heavy', label: 'Flesh Hit Heavy', sub: 'BAY 03 • WAV ±4% crunch'},
  {id: 'enemy_stagger', label: 'Enemy Stagger', sub: 'BAY 03 • WAV ±4% snap'},
  {id: 'grab_escape', label: 'Grab Escape', sub: 'BAY 03 • WAV ±4% shove'},
];

const ENVIRONMENT_SOUNDS: {
  id: SoundboardAudioId;
  label: string;
  sub: string;
}[] = [
  {id: 'step_clinical_tile', label: 'Clinical Tile Step', sub: 'WAV ±4% 1F heel'},
  {id: 'step_flooded_water', label: 'Flooded Water Step', sub: 'WAV ±4% B1 splash'},
  {id: 'step_subzero_frost', label: 'Sub-Zero Ice Step', sub: 'WAV ±4% B2 frost'},
  {id: 'stealth_toggle', label: 'Stealth Cinch [C]', sub: 'WAV ±3% nylon/strap'},
  {id: 'step_metal_catwalk', label: 'Metal Catwalk', sub: 'WAV ±4% B1 grate'},
  {id: 'heartbeat_critical', label: 'Danger Heartbeat (<25%)', sub: 'WAV lub-dub 48-68Hz'},
  {id: 'shiba_alert_bark', label: 'Shiba Alert Bark', sub: 'WAV arf-arf! cameo'},
];

const BOSS_AND_ENV_HORROR_SOUNDS: {
  id: SoundboardAudioId;
  label: string;
  sub: string;
  bay: 'BAY 01' | 'BAY 03';
  tone: 'amber' | 'crimson' | 'cyan';
}[] = [
  {id: 'boss_warden_roar', label: 'Warden Roar', sub: 'BAY 03 • WAV 48-115Hz', bay: 'BAY 03', tone: 'crimson'},
  {id: 'boss_slam', label: 'Boss Slam', sub: 'BAY 03 • WAV 34-90Hz', bay: 'BAY 03', tone: 'crimson'},
  {id: 'boss_cryo_vent', label: 'Cryo Vent', sub: 'BAY 03 • WAV sub-zero jet', bay: 'BAY 03', tone: 'cyan'},
  {id: 'pylon_shatter', label: 'Time Pylon', sub: 'BAY 03 • WAV +15/+30s', bay: 'BAY 03', tone: 'cyan'},
  {id: 'drop_pod_land', label: 'Drop Pod Land', sub: 'BAY 03 • WAV thruster+thud', bay: 'BAY 03', tone: 'amber'},
  {id: 'door_open', label: 'Door Open', sub: 'BAY 01 • WAV hydraulic', bay: 'BAY 01', tone: 'cyan'},
  {id: 'door_locked', label: 'Door Locked', sub: 'BAY 01 • WAV deadbolt', bay: 'BAY 01', tone: 'amber'},
  {id: 'crt_save_tape', label: 'CRT Save Tape', sub: 'BAY 01 • WAV tape+chime', bay: 'BAY 01', tone: 'cyan'},
  {id: 'purge_klaxon', label: 'Purge Klaxon', sub: 'BAY 01 • WAV 285/425Hz', bay: 'BAY 01', tone: 'crimson'},
];

const OPERATIVE_VOCAL_SOUNDS: {
  id: SoundboardAudioId;
  label: string;
  sub: string;
  operative: 'marcus' | 'elena';
}[] = [
  {id: 'marcus_melee_grunt', label: 'Marcus Knife Grunt', sub: 'WAV 115-145Hz effort', operative: 'marcus'},
  {id: 'elena_melee_effort', label: 'Elena Baton Effort', sub: 'WAV 215-265Hz breath', operative: 'elena'},
  {id: 'marcus_hurt', label: 'Marcus Hurt Gasp', sub: 'WAV vest + gasp', operative: 'marcus'},
  {id: 'elena_hurt', label: 'Elena Hurt Gasp', sub: 'WAV coat + intake', operative: 'elena'},
  {id: 'marcus_down', label: 'Marcus Down Collapse', sub: 'WAV exhale + rig thud', operative: 'marcus'},
  {id: 'elena_down', label: 'Elena Down Collapse', sub: 'WAV exhale + gear', operative: 'elena'},
];

const ENEMY_VOCAL_SOUNDS: {
  id: SoundboardAudioId;
  label: string;
  sub: string;
  tone: 'amber' | 'crimson' | 'cyan';
}[] = [
  {id: 'shambler_groan', label: 'Shambler Groan', sub: 'WAV ±4% 78-105Hz rattle', tone: 'amber'},
  {id: 'shambler_die', label: 'Shambler Die', sub: 'WAV ±4% exhale + slump', tone: 'crimson'},
  {id: 'stalker_shriek', label: 'Stalker Shriek', sub: 'WAV ±4% pre-lunge screech', tone: 'crimson'},
  {id: 'crawler_chitter', label: 'Crawler Chitter', sub: 'WAV ±4% mandible clicks', tone: 'amber'},
  {id: 'spitter_gurgle', label: 'Spitter Gurgle', sub: 'WAV ±4% caustic swell', tone: 'cyan'},
  {id: 'acid_splat', label: 'Acid Splat', sub: 'WAV ±4% splash + fizzle', tone: 'cyan'},
  {id: 'riothusk_march', label: 'Riot Husk March', sub: 'WAV ±4% boot + shield', tone: 'amber'},
  {id: 'riothusk_bash', label: 'Riot Husk Bash', sub: 'WAV ±4% slam + clang', tone: 'crimson'},
];

const ENDING_SHORT_LABELS: Record<EndingId, string> = {
  ending_01: '01: SITE 10 CO-OP',
  ending_02: '02: GHOST CRADLE',
  ending_03: '03: TWO SURVIVORS',
  ending_04: '04: LONE WITNESS',
  ending_05: '05: PROMISE KEPT',
  ending_06: '06: ASHES NO PROOF',
  ending_07: '07: BREACH STRIKE',
  ending_08: '08: SILENCED PIER',
  ending_09: '09: ZERO HOUR',
  ending_10: '10: SHIBA [STD]',
  ending_11: '11: SITE 99 [HC]',
  ending_12: '12: COFFEE [NM]',
};

export const DevSandboxDrawer: React.FC<DevSandboxDrawerProps> = ({
  isOpen,
  activeBay,
  onSelectBay,
  onClose,
  onExitSandbox,
  onSafeReset,
  statusFeedback,
  operativeId,
  onSelectOperative,
  outfitId = 'standard_issue' as OutfitId,
  onSelectOutfit,
  onQaUnlockAllOutfits,
  allOutfitsUnlocked = false,
  godMode,
  onToggleGodMode,
  infAmmoAndStamina,
  onToggleInfAmmoAndStamina,
  aiFrozen,
  onToggleAiFrozen,
  showHitboxesAndLure,
  onToggleHitboxesAndLure,
  showAiDebug,
  onToggleAiDebug,
  testDoorUnlocked = false,
  onToggleTestDoorLock,
  onUnlockAllArsenalAndRelics,
  onGrantCraftIngredients,
  onGrantDecoys,
  onGrantGrenades,
  onGrantSnares,
  onGrantCryoCanisters,
  activeEnemyCount,
  onClearEnemies,
  onSpawnEnemy,
  onSpawnSixSquad,
  partnerState,
  partnerActiveInRoom,
  onSpawnPartnerUninjured,
  onSetPartnerSeparated,
  onDismissPartner,
  onPlayScene,
  onPlayShotFormat,
  onPlayShowcaseReel,
  onTriggerDefeatTimeExpired,
  onTriggerDefeatKia,
  onTriggerDefeat1,
  onTriggerDefeat2,
  difficulty = 'standard',
  onSelectDifficulty,
  onTestSecretClearance,
  onPreviewEnding,
  onPreviewSector10Epilogue,
  onPreviewJokeCutscene,
  onPreviewSRank,
  onOpenArchivesEndings,
  locale,
  onOpenLanguageModal,
  onPlaySoundboardFoley,
  onAuditionHaleRadio,
  onStopVoiceAudio,
  isVoiceSpeaking,
  soundboardPauseFrozen,
  onToggleSoundboardPauseFreeze,
  onAuditionAmbientBanter,
  forcedMusicState,
  forcedHeartbeat,
  onForceMusicState,
  onToggleForcedHeartbeat,
  muteDevCommentary,
  onToggleMuteDevCommentary,
  protocol1987Override = false,
  onToggleProtocol1987Override,
  onWarpToDev87,
  activatedRelaysCount = 0,
  sector87Unlocked = false,
  allSecretsUnlocked = false,
  currentRoomId = 'dev_sandbox',
  clockText,
  remainingText,
  onSetClockPreset,
  onWarpToRoom,
}) => {
  const [warpTarget, setWarpTarget] = useState<RoomId>('reception');
  const [radioCallIdx, setRadioCallIdx] = useState<number>(1);
  const [ambientTarget, setAmbientTarget] =
    useState<AmbientTriggerId>('ambient_b2_core_friction');

  const resolvedDevRoomId = resolveDevSandboxRoomId(currentRoomId);
  const isDevSandbox = isDevSandboxRoom(currentRoomId);

  if (!isOpen) return null;

  const toggleBtnClass = (on: boolean) =>
    `w-full min-h-[42px] px-3 py-1.5 rounded border text-[11px] font-bold tracking-wider flex items-center justify-between transition-colors ${
      on
        ? 'bg-[#0C121C] border-[#22D3EE] text-[#F8FAFC]'
        : 'bg-[#06090F] border-[#1E293B] text-[#94A3B8] hover:border-[#334155] hover:text-[#F8FAFC]'
    }`;

  const toggleMusicTrack = (st: MusicState) => {
    onForceMusicState(forcedMusicState === st ? 'SILENCE_CUTSCENE' : st);
  };

  const isCombatTensionActive =
    forcedMusicState === 'ZONE_1F' ||
    forcedMusicState === 'ZONE_B1' ||
    forcedMusicState === 'CHASE_WARDEN';
  const isBossReactorActive =
    forcedMusicState === 'SIEGE_CORE' || forcedMusicState === 'BOSS_APEX';

  return (
    <aside
      role="dialog"
      aria-label="DEV 00 QA Director Overlay"
      data-overlay-container=""
      data-playground-modal="true"
      onClick={(e) => e.stopPropagation()}
      className="fixed top-3 right-3 bottom-3 w-[calc(100vw-24px)] sm:w-[465px] max-w-[490px] z-50 flex flex-col rounded-lg border border-[#22D3EE] bg-[#0C121C]/95 shadow-[0_0_40px_rgba(0,0,0,0.92)] text-[#F8FAFC] overflow-hidden"
      style={{
        backdropFilter: 'blur(12px)',
        fontFamily: DESIGN_TOKENS.fonts.body,
      }}>
      {/* HEADER (4-Rule Color Grammar) */}
      <div className="shrink-0 px-3 py-2.5 bg-[#06090F] border-b border-[#1E293B] flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div
            className="text-[11px] font-bold tracking-[0.16em] text-[#22D3EE]"
            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
            {isDevSandbox
              ? `${resolveRoomDef(currentRoomId).code} — QA DIRECTOR OVERLAY`
              : 'DEV 00 — QA DIRECTOR OVERLAY'}
          </div>
          <div
            className="text-[11px] text-[#94A3B8] whitespace-normal break-words leading-tight"
            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
            Toggle [F1] / [TAB] / [~] • Exit [P]
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onSafeReset}
            title="Safe Reset DEV-00 Sandbox State"
            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
            className="min-h-[38px] px-2.5 py-1 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#22D3EE] text-[10.5px] font-bold tracking-wider flex items-center gap-1">
            <RotateCw size={12} />
            <span>RESET</span>
          </button>
          <button
            type="button"
            onClick={onExitSandbox}
            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
            className="min-h-[38px] px-2.5 py-1 rounded bg-[#0C121C] hover:bg-[#EF4444]/20 border border-[#EF4444] text-[#EF4444] text-[10.5px] font-bold tracking-wider">
            EXIT [P]
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QA Director Drawer"
            className="min-w-[38px] min-h-[38px] rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] flex items-center justify-center text-[#F8FAFC]">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* QUICK 5-ROOM SANDBOX JUMP BAR */}
      <div
        className="shrink-0 grid grid-cols-5 gap-1 px-1.5 pt-1.5 pb-1 bg-[#06090F] border-b border-[#1E293B]"
        style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
        {(
          [
            {id: 'dev_sandbox', code: 'DEV-01', label: 'HUB'},
            {id: 'dev_range', code: 'DEV-02', label: 'RANGE'},
            {id: 'dev_arena', code: 'DEV-03', label: 'ARENA'},
            {id: 'dev_stage', code: 'DEV-04', label: 'STAGE'},
            {id: 'dev_87', code: 'DEV-87', label: 'DISCO'},
          ] as {id: DevSandboxRoomId; code: string; label: string}[]
        ).map((dr) => {
          const isAct = resolvedDevRoomId === dr.id || currentRoomId === dr.id;
          const isDev87 = dr.id === 'dev_87';
          return (
            <button
              key={dr.id}
              type="button"
              data-testid={`dev-jump-${dr.code.toLowerCase()}`}
              title={`${dr.code} • ${dr.label}`}
              onClick={() => {
                if (isDev87 && onWarpToDev87) {
                  onWarpToDev87();
                } else {
                  onWarpToRoom(dr.id);
                }
              }}
              className={`min-h-[32px] px-1 py-0.5 rounded border text-[9px] font-bold tracking-wider flex items-center justify-center gap-0.5 transition-colors ${
                isAct
                  ? 'bg-[#22D3EE]/20 border-[#22D3EE] text-[#22D3EE]'
                  : isDev87
                    ? 'bg-[#0C121C] border-[#F59E0B]/70 text-[#F59E0B] hover:border-[#22D3EE] hover:text-[#22D3EE]'
                    : 'bg-[#0C121C] border-[#1E293B] text-[#CBD5E1] hover:border-[#22D3EE]'
              }`}>
              <span>{dr.code}</span>
              <span className="hidden sm:inline text-[8px] opacity-80">
                {dr.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* 5 TABS */}
      <div
        className="shrink-0 grid grid-cols-5 gap-1 p-1.5 bg-[#06090F] border-b border-[#1E293B]"
        style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
        {(
          [
            {id: 1, label: 'TAB 1', sub: 'CHEATS'},
            {id: 2, label: 'TAB 2', sub: 'SPAWN'},
            {id: 3, label: 'TAB 3', sub: 'SCENES'},
            {id: 4, label: 'TAB 4', sub: 'AUDIO'},
            {id: 5, label: 'TAB 5', sub: 'WORLD'},
          ] as const
        ).map((tab) => {
          const active = activeBay === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectBay(tab.id)}
              className={`min-h-[42px] px-1 py-1 rounded border flex flex-col items-center justify-center leading-tight transition-colors ${
                active
                  ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#F8FAFC]'
                  : 'bg-[#0C121C] border-[#1E293B] text-[#94A3B8] hover:border-[#334155]'
              }`}>
              <span
                className={`text-[10.5px] font-bold ${
                  active ? 'text-[#22D3EE]' : 'text-[#CBD5E1]'
                }`}>
                {tab.label}
              </span>
              <span className="text-[8.5px] tracking-wider">{tab.sub}</span>
            </button>
          );
        })}
      </div>

      {/* BODY (SCROLLABLE) */}
      <div className="flex-1 min-h-0 overflow-y-auto dark-scroll touch-auto p-3 space-y-3 text-xs">
        {activeBay === 1 && (
          <>
            {/* Instant Operative Swap */}
            <div className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-2">
              <div
                className="text-[11px] font-bold tracking-widest text-[#94A3B8]"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                INSTANT OPERATIVE SWAP (SPRITE + MELEE + KIT)
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectOperative('vance')}
                  style={{fontFamily: DESIGN_TOKENS.fonts.display}}
                  className={`min-h-[44px] px-2.5 py-1.5 rounded border font-bold text-[12px] tracking-wider transition-colors ${
                    operativeId === 'vance'
                      ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#22D3EE]'
                      : 'bg-[#0C121C] border-[#1E293B] text-[#CBD5E1] hover:border-[#334155]'
                  }`}>
                  [PLAY MARCUS VANCE]
                </button>
                <button
                  type="button"
                  onClick={() => onSelectOperative('elena')}
                  style={{fontFamily: DESIGN_TOKENS.fonts.display}}
                  className={`min-h-[44px] px-2.5 py-1.5 rounded border font-bold text-[12px] tracking-wider transition-colors ${
                    operativeId === 'elena'
                      ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#22D3EE]'
                      : 'bg-[#0C121C] border-[#1E293B] text-[#CBD5E1] hover:border-[#334155]'
                  }`}>
                  [PLAY DR. ELENA ROSTOVA]
                </button>
              </div>
            </div>

            {/* Tactical Beam Optics & 5 Loadout Tiers QA Controls */}
            {(() => {
              const activeTier = getTacticalLoadoutTier(outfitId, operativeId);
              return (
                <div className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[11px] font-bold tracking-widest text-[#22D3EE]"
                      style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                      TACTICAL BEAM OPTICS &amp; 5 LOADOUT TIERS
                    </span>
                    <span
                      className="text-[10px] font-bold"
                      style={{
                        fontFamily: DESIGN_TOKENS.fonts.telemetry,
                        color: activeTier.flashlightGlowHex,
                      }}>
                      TIER 0{activeTier.tierNumber} • {activeTier.tierCode}
                    </span>
                  </div>

                  {onQaUnlockAllOutfits && (
                    <button
                      type="button"
                      data-testid="qa-unlock-all-loadout-tiers"
                      onClick={onQaUnlockAllOutfits}
                      style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                      className={`w-full min-h-[38px] px-3 py-1 rounded border text-[11px] font-bold tracking-wider transition-colors ${
                        allOutfitsUnlocked
                          ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#22D3EE]'
                          : 'bg-[#0C121C] hover:border-[#F59E0B] border-[#F59E0B]/70 text-[#F59E0B]'
                      }`}>
                      {allOutfitsUnlocked
                        ? '✓ ALL 5 LOADOUT TIERS UNLOCKED [TIER 01..05]'
                        : '[QA UNLOCK ALL 5 LOADOUT TIERS]'}
                    </button>
                  )}

                  {onSelectOutfit && (
                    <div className="grid grid-cols-5 gap-1">
                      {OUTFIT_ORDER.map((oId) => {
                        const tSpec = getTacticalLoadoutTier(oId, operativeId);
                        const isSel = outfitId === oId;
                        return (
                          <button
                            key={oId}
                            type="button"
                            data-testid={`qa-tier-optics-${tSpec.tierNumber}`}
                            title={`TIER 0${tSpec.tierNumber} (${tSpec.tierCode}): ${tSpec.opticsLabel} — ${tSpec.utilityPerkLabel}`}
                            onClick={() => onSelectOutfit(oId)}
                            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                            className={`min-h-[42px] px-1 py-1 rounded border text-[9.5px] font-bold flex flex-col items-center justify-center gap-0.5 transition-colors ${
                              isSel
                                ? 'bg-[#22D3EE]/20 border-[#22D3EE] text-[#F8FAFC]'
                                : 'bg-[#0C121C] border-[#1E293B] text-[#CBD5E1] hover:border-[#334155]'
                            }`}>
                            <div className="flex items-center gap-1">
                              <span
                                className="w-2 h-2 rounded-full border border-[#06090F]"
                                style={{backgroundColor: tSpec.flashlightGlowHex}}
                              />
                              <span
                                className="w-2 h-2 rounded-full border border-[#06090F]"
                                style={{backgroundColor: tSpec.laserHex}}
                              />
                            </div>
                            <span>0{tSpec.tierNumber} • {tSpec.tierCode}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div
                    className="rounded border border-[#1E293B] bg-[#0C121C] px-2.5 py-1.5 space-y-0.5 text-[10.5px]"
                    style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                    <div
                      className="font-bold"
                      style={{color: activeTier.flashlightGlowHex}}>
                      {activeTier.opticsLabel}
                    </div>
                    <div className="text-[#CBD5E1]">
                      GEAR: {activeTier.startingGearName}
                    </div>
                    <div className="text-[#94A3B8]">
                      PERK: {activeTier.utilityPerkLabel}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Live Toggle Switches */}
            <div className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-1.5">
              <div
                className="text-[11px] font-bold tracking-widest text-[#F59E0B] mb-1"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                LIVE TOGGLE SWITCHES
              </div>

              <button
                type="button"
                onClick={onToggleGodMode}
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                className={toggleBtnClass(godMode)}>
                <span className="flex items-center gap-1.5">
                  <Shield
                    size={13}
                    className={godMode ? 'text-[#22D3EE]' : 'text-[#94A3B8]'}
                  />
                  <span>GOD MODE (INVINCIBLE)</span>
                </span>
                <span className={godMode ? 'text-[#22D3EE]' : 'text-[#94A3B8]'}>
                  {godMode ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleInfAmmoAndStamina}
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                className={toggleBtnClass(infAmmoAndStamina)}>
                <span className="flex items-center gap-1.5">
                  <Zap
                    size={13}
                    className={
                      infAmmoAndStamina ? 'text-[#22D3EE]' : 'text-[#94A3B8]'
                    }
                  />
                  <span>INFINITE AMMO &amp; STAMINA</span>
                </span>
                <span
                  className={
                    infAmmoAndStamina ? 'text-[#22D3EE]' : 'text-[#94A3B8]'
                  }>
                  {infAmmoAndStamina ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleAiFrozen}
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                className={toggleBtnClass(aiFrozen)}>
                <span className="flex items-center gap-1.5">
                  <Activity
                    size={13}
                    className={aiFrozen ? 'text-[#22D3EE]' : 'text-[#94A3B8]'}
                  />
                  <span>FREEZE ENEMY AI</span>
                </span>
                <span
                  className={aiFrozen ? 'text-[#22D3EE]' : 'text-[#94A3B8]'}>
                  {aiFrozen ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleHitboxesAndLure}
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                className={toggleBtnClass(showHitboxesAndLure)}>
                <span>SHOW HITBOXES &amp; LURE RADII</span>
                <span
                  className={
                    showHitboxesAndLure ? 'text-[#22D3EE]' : 'text-[#94A3B8]'
                  }>
                  {showHitboxesAndLure ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleAiDebug}
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                className={toggleBtnClass(showAiDebug)}>
                <span>SHOW 8 SLOT FLANKING RING &amp; TOKENS</span>
                <span
                  className={showAiDebug ? 'text-[#22D3EE]' : 'text-[#94A3B8]'}>
                  {showAiDebug ? 'ON' : 'OFF'}
                </span>
              </button>

              {onToggleTestDoorLock && (
                <button
                  type="button"
                  onClick={onToggleTestDoorLock}
                  style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded border border-[#1E293B] bg-[#0C121C] hover:border-[#F59E0B] text-[11px] font-bold tracking-wider flex items-center justify-between">
                  <span className="text-[#CBD5E1]">TEST SECURITY DOOR</span>
                  <span
                    className={
                      testDoorUnlocked ? 'text-[#22D3EE]' : 'text-[#EF4444]'
                    }>
                    {testDoorUnlocked ? 'UNLOCKED' : 'LOCKED'}
                  </span>
                </button>
              )}

              <button
                type="button"
                data-testid="mute-dev-commentary-btn"
                onClick={onToggleMuteDevCommentary}
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                className={`w-full min-h-[42px] px-3 py-1.5 rounded border text-[11px] font-bold tracking-wider flex items-center justify-between transition-colors ${
                  muteDevCommentary
                    ? 'bg-[#0C121C] border-[#F59E0B] text-[#F59E0B]'
                    : 'bg-[#0C121C] border-[#22D3EE] text-[#F8FAFC]'
                }`}>
                <span className="flex items-center gap-1.5">
                  {muteDevCommentary ? (
                    <VolumeX size={13} className="text-[#F59E0B]" />
                  ) : (
                    <Volume2 size={13} className="text-[#22D3EE]" />
                  )}
                  <span>[MUTE DEV COMMENTARY]</span>
                </span>
                <span
                  className={
                    muteDevCommentary ? 'text-[#F59E0B]' : 'text-[#22D3EE]'
                  }>
                  {muteDevCommentary ? 'MUTED' : 'ACTIVE'}
                </span>
              </button>
            </div>

            {/* One-Click Arsenal Grant */}
            <div className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-2">
              <div
                className="text-[11px] font-bold tracking-widest text-[#94A3B8]"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                ONE CLICK ARSENAL &amp; RELIC GRANT
              </div>
              <button
                type="button"
                onClick={onUnlockAllArsenalAndRelics}
                style={{fontFamily: DESIGN_TOKENS.fonts.display}}
                className="w-full min-h-[46px] px-3 py-2 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 border border-[#22D3EE] text-[#06090F] font-bold text-[13px] tracking-wider text-center">
                [UNLOCK ALL WEAPONS, RELICS &amp; MAX CRAFTABLES]
              </button>
              <div
                className="grid grid-cols-2 gap-1.5"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                <button
                  type="button"
                  onClick={onGrantDecoys}
                  className="min-h-[40px] px-2 py-1.5 rounded bg-[#0C121C] hover:border-[#F59E0B] border border-[#1E293B] text-[#F59E0B] font-bold text-[10.5px]">
                  +5 [G] BOTTLES
                </button>
                <button
                  type="button"
                  onClick={onGrantGrenades}
                  className="min-h-[40px] px-2 py-1.5 rounded bg-[#0C121C] hover:border-[#EF4444] border border-[#1E293B] text-[#EF4444] font-bold text-[10.5px]">
                  +5 [X] GRENADES
                </button>
                <button
                  type="button"
                  onClick={onGrantSnares}
                  className="min-h-[40px] px-2 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#22D3EE] font-bold text-[10.5px]">
                  +5 [T] SNARES
                </button>
                {onGrantCryoCanisters && (
                  <button
                    type="button"
                    onClick={onGrantCryoCanisters}
                    className="min-h-[40px] px-2 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#22D3EE] font-bold text-[10.5px]">
                    +5 CRYO CANISTERS
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={onGrantCraftIngredients}
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                className="w-full min-h-[40px] px-3 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#CBD5E1] font-bold text-[11px]">
                +10 ALL FIELD CRAFT INGREDIENTS
              </button>
              <div
                data-testid="bay03-controls-hint"
                className="px-2.5 py-1.5 rounded bg-[#0C121C] border border-[#1E293B] text-[10px] font-semibold text-[#94A3B8] whitespace-normal break-words leading-snug"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                <span className="text-[#22D3EE] font-bold">BAY 03 CONTROLS:</span>{' '}
                [V] / Right-Click V.A.T.S. Limb Targeting • [X] Frag Grenade • [G] Decoy • [T] Shock Snare
              </div>
            </div>
          </>
        )}

        {activeBay === 2 && (
          <>
            <div
              data-testid="bay03-spawner-controls-hint"
              className="px-2.5 py-2 rounded bg-[#06090F] border border-[#1E293B] text-[10px] font-semibold text-[#94A3B8] whitespace-normal break-words leading-snug"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              <span className="text-[#22D3EE] font-bold">BAY 03 CONTROLS:</span>{' '}
              [V] / Right-Click V.A.T.S. Limb Targeting • [X] Frag Grenade
            </div>
            <div className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-2">
              <div
                className="flex items-center justify-between text-[11px] font-bold tracking-widest"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                <span className="text-[#EF4444]">
                  DEV 00 COMBAT ARENA SPAWNER
                </span>
                <span className="text-[#CBD5E1]">
                  ACTIVE HOSTILES: {activeEnemyCount}
                </span>
              </div>

              <div
                className="grid grid-cols-2 gap-1.5"
                style={{fontFamily: DESIGN_TOKENS.fonts.display}}>
                <button
                  type="button"
                  onClick={() => onSpawnEnemy('husk')}
                  className="min-h-[44px] px-2 py-1.5 rounded bg-[#0C121C] hover:border-[#EF4444] border border-[#1E293B] text-[#F8FAFC] font-bold text-[13px]">
                  + Bio-Husk
                </button>
                <button
                  type="button"
                  onClick={() => onSpawnEnemy('armored_riot_husk')}
                  className="min-h-[44px] px-2 py-1.5 rounded bg-[#0C121C] hover:border-[#EF4444] border border-[#1E293B] text-[#F8FAFC] font-bold text-[13px]">
                  + Armored Riot Husk
                </button>
                <button
                  type="button"
                  onClick={() => onSpawnEnemy('acid_spitter')}
                  className="min-h-[44px] px-2 py-1.5 rounded bg-[#0C121C] hover:border-[#EF4444] border border-[#1E293B] text-[#F59E0B] font-bold text-[13px]">
                  + Acid Spitter
                </button>
                <button
                  type="button"
                  onClick={() => onSpawnEnemy('blind_crawler')}
                  className="min-h-[44px] px-2 py-1.5 rounded bg-[#0C121C] hover:border-[#EF4444] border border-[#1E293B] text-[#F59E0B] font-bold text-[13px]">
                  + Blind Crawler
                </button>
                <button
                  type="button"
                  onClick={() => onSpawnEnemy('bio_warden')}
                  className="min-h-[44px] px-2 py-1.5 rounded bg-[#0C121C] hover:bg-[#EF4444]/15 border border-[#EF4444] text-[#EF4444] font-bold text-[13px]">
                  + Bio-Warden
                </button>
                <button
                  type="button"
                  onClick={() => onSpawnEnemy('boss_apex_warden')}
                  className="min-h-[44px] px-2 py-1.5 rounded bg-[#EF4444]/15 hover:bg-[#EF4444]/25 border border-[#EF4444] text-[#F8FAFC] font-bold text-[13px]">
                  + Apex Bio-Warden
                </button>
              </div>

              <button
                type="button"
                onClick={onSpawnSixSquad}
                style={{fontFamily: DESIGN_TOKENS.fonts.display}}
                className="w-full min-h-[44px] px-3 py-2 rounded bg-[#0C121C] hover:border-[#F59E0B] border border-[#F59E0B]/70 text-[#F59E0B] font-bold text-[13px] tracking-wider">
                + SPAWN 6 ENEMY SQUAD [FLANKING &amp; TOKEN TEST]
              </button>
            </div>

            <div className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onToggleAiFrozen}
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                className={`min-h-[44px] px-2.5 py-1.5 rounded border font-bold text-[11px] ${
                  aiFrozen
                    ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#22D3EE]'
                    : 'bg-[#0C121C] border-[#1E293B] text-[#CBD5E1] hover:border-[#22D3EE]'
                }`}>
                {aiFrozen ? 'UNFREEZE ENEMY AI' : 'FREEZE ENEMY AI'}
              </button>
              <button
                type="button"
                onClick={onClearEnemies}
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                className="min-h-[44px] px-2.5 py-1.5 rounded bg-[#EF4444]/15 hover:bg-[#EF4444]/30 border border-[#EF4444] text-[#EF4444] font-bold text-[11px]">
                [CLEAR ALL ENEMIES]
              </button>
            </div>
          </>
        )}

        {activeBay === 3 && (
          <>
            {/* Instant Cutscene & Defeat Triggers */}
            <div className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-2">
              <div
                className="flex items-center justify-between text-[11px] font-bold tracking-widest"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                <span className="flex items-center gap-1.5 text-[#22D3EE]">
                  <Film size={13} />
                  <span>SCENES &amp; 12 ENDINGS THEATER</span>
                </span>
                <span className="text-[9.5px] text-[#94A3B8]">
                  AUTO RETURN TO DEV-00
                </span>
              </div>

              {/* 6 Primary Story Cutscenes */}
              <div
                className="grid grid-cols-2 gap-1.5"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                <button
                  type="button"
                  onClick={() => onPlayScene('scene_01_arrival_vance')}
                  className="min-h-[40px] px-2 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#22D3EE]/60 text-[#22D3EE] text-left font-bold text-[10.5px] flex items-center gap-1.5">
                  <Play size={12} className="shrink-0" />
                  <span className="whitespace-normal break-words leading-tight">Marcus 1F-01 Intro</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPlayScene('scene_01_arrival_elena')}
                  className="min-h-[40px] px-2 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#22D3EE]/60 text-[#22D3EE] text-left font-bold text-[10.5px] flex items-center gap-1.5">
                  <Play size={12} className="shrink-0" />
                  <span className="whitespace-normal break-words leading-tight">Elena 1F-05 Intro</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPlayScene('scene_03_partner_sighting')}
                  className="min-h-[40px] px-2 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#F8FAFC] text-left font-bold text-[10.5px] flex items-center gap-1.5">
                  <Play size={12} className="text-[#22D3EE] shrink-0" />
                  <span className="whitespace-normal break-words leading-tight">1F-10 CCTV Standoff</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPlayScene('scene_b1_airlock_trust')}
                  className="min-h-[40px] px-2 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#F8FAFC] text-left font-bold text-[10.5px] flex items-center gap-1.5">
                  <Play size={12} className="text-[#22D3EE] shrink-0" />
                  <span className="whitespace-normal break-words leading-tight">B1-05 Identity Reveal</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPlayScene('scene_b208_frozen_corporal')}
                  className="min-h-[40px] px-2 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#F8FAFC] text-left font-bold text-[10.5px] flex items-center gap-1.5">
                  <Play size={12} className="text-[#22D3EE] shrink-0" />
                  <span className="whitespace-normal break-words leading-tight">B2-08 Daniel Vance</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPlayScene('scene_08_b2_core_injection')}
                  className="min-h-[40px] px-2 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#F8FAFC] text-left font-bold text-[10.5px] flex items-center gap-1.5">
                  <Play size={12} className="text-[#22D3EE] shrink-0" />
                  <span className="whitespace-normal break-words leading-tight">B2-13 Reactor Confront</span>
                </button>
              </div>

              {/* Additional Story & Macro Beats */}
              <div
                className="grid grid-cols-2 gap-1.5"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                <button
                  type="button"
                  onClick={() => onPlayScene('scene_b112_sterilizer_diversion')}
                  className="min-h-[36px] px-2 py-1 rounded bg-[#0C121C] hover:border-[#F59E0B] border border-[#1E293B] text-[#CBD5E1] text-left font-bold text-[10px] flex items-center gap-1.5">
                  <Play size={11} className="text-[#F59E0B] shrink-0" />
                  <span className="whitespace-normal break-words leading-tight">B1-12 Steam Diversion</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPlayScene('scene_b214_pre_elevator_pact')}
                  className="min-h-[36px] px-2 py-1 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#CBD5E1] text-left font-bold text-[10px] flex items-center gap-1.5">
                  <Play size={11} className="text-[#22D3EE] shrink-0" />
                  <span className="whitespace-normal break-words leading-tight">B2-14 Pre-Lift Pact</span>
                </button>
              </div>

              {/* Primary Defeat Triggers */}
              <div
                className="space-y-1.5 pt-1.5 border-t border-[#1E293B]"
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
                <div className="text-[10px] font-bold tracking-wider text-[#EF4444]">
                  INSTANT DEFEAT TRIGGERS
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={onTriggerDefeatTimeExpired}
                    className="min-h-[42px] px-2 py-1.5 rounded bg-[#EF4444]/15 hover:bg-[#EF4444]/25 border border-[#EF4444] text-[#F8FAFC] font-bold text-[10.5px] flex items-center justify-center gap-1.5">
                    <Clock size={13} className="text-[#EF4444] shrink-0" />
                    <span>Defeat-1: Time Expired</span>
                  </button>
                  <button
                    type="button"
                    onClick={onTriggerDefeatKia}
                    className="min-h-[42px] px-2 py-1.5 rounded bg-[#EF4444]/15 hover:bg-[#EF4444]/25 border border-[#EF4444] text-[#F8FAFC] font-bold text-[10.5px] flex items-center justify-center gap-1.5">
                    <Skull size={13} className="text-[#EF4444] shrink-0" />
                    <span>Defeat-2: KIA</span>
                  </button>
                </div>

                {/* Granular Defeat-1 & Defeat-2 Vignette Matrix */}
                <div className="grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    onClick={() => onTriggerDefeat1('defeat_1a_swarm')}
                    className="min-h-[34px] px-1 py-1 rounded bg-[#0C121C] hover:border-[#EF4444] border border-[#1E293B] text-[#EF4444] font-bold text-[9.5px]">
                    1A SWARM
                  </button>
                  <button
                    type="button"
                    onClick={() => onTriggerDefeat1('defeat_1b_acid_cryo')}
                    className="min-h-[34px] px-1 py-1 rounded bg-[#0C121C] hover:border-[#F59E0B] border border-[#1E293B] text-[#F59E0B] font-bold text-[9.5px]">
                    1B ACID/CRYO
                  </button>
                  <button
                    type="button"
                    onClick={() => onTriggerDefeat1('defeat_1c_warden_slam')}
                    className="min-h-[34px] px-1 py-1 rounded bg-[#0C121C] hover:border-[#EF4444] border border-[#1E293B] text-[#F8FAFC] font-bold text-[9.5px]">
                    1C WARDEN
                  </button>
                  <button
                    type="button"
                    onClick={() => onTriggerDefeat2('defeat_2a_b105_shutter')}
                    className="min-h-[34px] px-1 py-1 rounded bg-[#0C121C] hover:border-[#EF4444] border border-[#1E293B] text-[#CBD5E1] font-bold text-[9.5px]">
                    2A SHUTTER
                  </button>
                  <button
                    type="button"
                    onClick={() => onTriggerDefeat2('defeat_2b_b112_steam')}
                    className="min-h-[34px] px-1 py-1 rounded bg-[#0C121C] hover:border-[#EF4444] border border-[#1E293B] text-[#CBD5E1] font-bold text-[9.5px]">
                    2B STEAM
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onTriggerDefeat2('defeat_2c_b2_partner_down')
                    }
                    className="min-h-[34px] px-1 py-1 rounded bg-[#0C121C] hover:border-[#EF4444] border border-[#1E293B] text-[#CBD5E1] font-bold text-[9.5px]">
                    2C B2 DOWN
                  </button>
                </div>
              </div>
            </div>

            {/* Endings & Secret Clearance (12-Ending Gallery + Difficulty Clearance Validator) */}
            <div
              className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-2"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              <div className="flex items-center justify-between text-[11px] font-bold tracking-widest">
                <span className="flex items-center gap-1.5 text-[#22D3EE]">
                  <Trophy size={13} />
                  <span>ENDINGS &amp; SECRET CLEARANCE</span>
                </span>
                <span className="text-[9.5px] text-[#94A3B8]">
                  ACTIVE: {difficulty.toUpperCase()}
                </span>
              </div>

              {onSelectDifficulty && (
                <div className="space-y-1.5 pb-1.5 border-b border-[#1E293B]">
                  <div className="text-[9.5px] font-bold tracking-wider text-[#94A3B8]">
                    ACTIVE SANDBOX DIFFICULTY
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        {
                          id: 'standard' as DifficultyId,
                          label: 'STANDARD',
                          activeCls:
                            'bg-[#22D3EE]/20 border-[#22D3EE] text-[#22D3EE]',
                        },
                        {
                          id: 'hardcore' as DifficultyId,
                          label: 'HARDCORE',
                          activeCls:
                            'bg-[#F59E0B]/20 border-[#F59E0B] text-[#F59E0B]',
                        },
                        {
                          id: 'nightmare' as DifficultyId,
                          label: 'NIGHTMARE',
                          activeCls:
                            'bg-[#EF4444]/20 border-[#EF4444] text-[#EF4444]',
                        },
                      ] as const
                    ).map((d) => {
                      const isAct = difficulty === d.id;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          data-testid={`dev-diff-${d.id}`}
                          onClick={() => onSelectDifficulty(d.id)}
                          className={`min-h-[34px] px-1.5 py-1 rounded border font-bold text-[10px] tracking-wider transition-colors ${
                            isAct
                              ? d.activeCls
                              : 'bg-[#0C121C] border-[#1E293B] text-[#94A3B8] hover:border-[#334155] hover:text-[#F8FAFC]'
                          }`}>
                          {d.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {onTestSecretClearance && (
                <div className="space-y-1.5 pb-1.5 border-b border-[#1E293B]">
                  <div className="text-[9.5px] font-bold tracking-wider text-[#F59E0B]">
                    TEST SECRET CLEARANCE (#10 STD / #11 HC / #12 NM)
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      data-testid="dev-test-secret-10"
                      onClick={() => onTestSecretClearance('shiba_protocol')}
                      className={`min-h-[38px] px-1.5 py-1 rounded border font-bold text-[9.5px] flex flex-col items-center justify-center leading-tight ${
                        difficulty === 'standard'
                          ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#22D3EE]'
                          : 'bg-[#0C121C] border-[#1E293B] hover:border-[#F59E0B] text-[#CBD5E1]'
                      }`}>
                      <span>#10 SHIBA (STD)</span>
                      <span className="text-[8px] opacity-80">
                        {difficulty === 'standard' ? 'UNLOCK' : 'FALLBACK'}
                      </span>
                    </button>
                    <button
                      type="button"
                      data-testid="dev-test-secret-11"
                      onClick={() => onTestSecretClearance('ufo_extraction')}
                      className={`min-h-[38px] px-1.5 py-1 rounded border font-bold text-[9.5px] flex flex-col items-center justify-center leading-tight ${
                        difficulty === 'hardcore'
                          ? 'bg-[#F59E0B]/15 border-[#F59E0B] text-[#F59E0B]'
                          : 'bg-[#0C121C] border-[#1E293B] hover:border-[#F59E0B] text-[#CBD5E1]'
                      }`}>
                      <span>#11 UFO (HC)</span>
                      <span className="text-[8px] opacity-80">
                        {difficulty === 'hardcore' ? 'UNLOCK' : 'FALLBACK'}
                      </span>
                    </button>
                    <button
                      type="button"
                      data-testid="dev-test-secret-12"
                      onClick={() => onTestSecretClearance('architect_coffee')}
                      className={`min-h-[38px] px-1.5 py-1 rounded border font-bold text-[9.5px] flex flex-col items-center justify-center leading-tight ${
                        difficulty === 'nightmare'
                          ? 'bg-[#EF4444]/15 border-[#EF4444] text-[#EF4444]'
                          : 'bg-[#0C121C] border-[#1E293B] hover:border-[#F59E0B] text-[#CBD5E1]'
                      }`}>
                      <span>#12 ARCH (NM)</span>
                      <span className="text-[8px] opacity-80">
                        {difficulty === 'nightmare' ? 'UNLOCK' : 'FALLBACK'}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-1.5">
                {ALL_ENDING_IDS.map((eId) => {
                  const meta = ENDING_REGISTRY[eId];
                  const isBad = meta.tone === 'bad';
                  const isAmber =
                    meta.tone === 'sacrifice' ||
                    meta.tone === 'pyrrhic' ||
                    meta.tone === 'joke';
                  const borderCls = isBad
                    ? 'border-[#EF4444]/70 hover:bg-[#EF4444]/15 text-[#F8FAFC]'
                    : isAmber
                      ? 'border-[#F59E0B]/70 hover:bg-[#F59E0B]/15 text-[#F8FAFC]'
                      : 'border-[#22D3EE]/70 hover:bg-[#22D3EE]/15 text-[#F8FAFC]';
                  const tagCol = isBad
                    ? 'text-[#EF4444]'
                    : isAmber
                      ? 'text-[#F59E0B]'
                      : 'text-[#22D3EE]';
                  return (
                    <button
                      key={eId}
                      type="button"
                      title={meta.badgeText}
                      onClick={() => onPreviewEnding(eId)}
                      className={`min-h-[38px] px-2 py-1 rounded bg-[#0C121C] border text-left font-bold text-[10px] flex items-center justify-between gap-1 transition-colors ${borderCls}`}>
                      <span className={`whitespace-normal break-words leading-tight ${tagCol}`}>
                        {ENDING_SHORT_LABELS[eId]}
                      </span>
                      <Play size={10} className={`shrink-0 ${tagCol}`} />
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-3 gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={onPreviewSector10Epilogue}
                  className="min-h-[40px] px-1.5 py-1.5 rounded bg-[#EF4444]/15 hover:bg-[#EF4444]/25 border border-[#EF4444] text-[#F8FAFC] font-bold text-[9.5px] flex items-center justify-center gap-1 text-center">
                  <Sparkles size={11} className="text-[#EF4444] shrink-0" />
                  <span className="whitespace-normal break-words leading-tight">SECTOR 10</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPreviewJokeCutscene('shiba_protocol')}
                  className="min-h-[40px] px-1.5 py-1.5 rounded bg-[#0C121C] hover:border-[#F59E0B] border border-[#F59E0B]/70 text-[#F59E0B] font-bold text-[9.5px] flex items-center justify-center gap-1 text-center">
                  <Sparkles size={11} className="shrink-0" />
                  <span className="whitespace-normal break-words leading-tight">SHIBA CUTSCENE</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPreviewJokeCutscene('architect_coffee')}
                  className="min-h-[40px] px-1.5 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#22D3EE]/70 text-[#22D3EE] font-bold text-[9.5px] flex items-center justify-center gap-1 text-center">
                  <Sparkles size={11} className="shrink-0" />
                  <span className="whitespace-normal break-words leading-tight">MRLUKE1618</span>
                </button>
              </div>

              {/* DEV-00 BAY 3 BESPOKE CAST & PORTRAIT SHOWCASE */}
              <div className="pt-1.5 border-t border-[#1E293B] space-y-1.5">
                <div className="text-[9.5px] font-bold tracking-wider text-[#94A3B8]">
                  BAY 3 — CAST &amp; PORTRAIT SHOWCASE
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onPlayScene('scene_b208_frozen_corporal')}
                    className="p-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] flex flex-col items-center gap-1 transition-colors">
                    <div className="flex items-end justify-center gap-1 h-11">
                      <img
                        src={ASSET_URLS.daniel_vance_portrait}
                        alt="Cpl. Daniel Vance"
                        style={{imageRendering: 'pixelated', aspectRatio: '874 / 948'}}
                        className="h-10 w-auto rounded border border-[#22D3EE]/60"
                      />
                      <img
                        src={ASSET_URLS.daniel_vance_world_sprite}
                        alt="Daniel Vance World Sprite"
                        style={{imageRendering: 'pixelated', aspectRatio: '738 / 919'}}
                        className="h-10 w-auto"
                      />
                    </div>
                    <span className="text-[9px] font-bold text-[#22D3EE] whitespace-normal break-words leading-tight w-full text-center">
                      DANIEL [B2-08]
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onPreviewJokeCutscene('shiba_protocol')}
                    className="p-1.5 rounded bg-[#0C121C] hover:border-[#F59E0B] border border-[#1E293B] flex flex-col items-center gap-1 transition-colors">
                    <div className="flex items-end justify-center gap-1 h-11">
                      <img
                        src={ASSET_URLS.shiba_command_portrait}
                        alt="Shiba Command Portrait"
                        style={{imageRendering: 'pixelated', aspectRatio: '612 / 786'}}
                        className="h-10 w-auto rounded border border-[#F59E0B]/60"
                      />
                      <img
                        src={ASSET_URLS.shiba_command_sprite}
                        alt="Shiba Command Sprite"
                        style={{imageRendering: 'pixelated', aspectRatio: '514 / 639'}}
                        className="h-10 w-auto"
                      />
                    </div>
                    <span className="text-[9px] font-bold text-[#F59E0B] whitespace-normal break-words leading-tight w-full text-center">
                      SHIBA [END 10]
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onPreviewJokeCutscene('architect_coffee')}
                    className="p-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] flex flex-col items-center gap-1 transition-colors">
                    <div className="flex items-end justify-center gap-1 h-11">
                      <img
                        src={ASSET_URLS.mrluke_architect_portrait}
                        alt="MrLuke1618 Portrait"
                        style={{imageRendering: 'pixelated', aspectRatio: '828 / 902'}}
                        className="h-10 w-auto rounded border border-[#22D3EE]/60"
                      />
                      <img
                        src={ASSET_URLS.mrluke_architect_sprite}
                        alt="MrLuke1618 Sprite"
                        style={{imageRendering: 'pixelated', aspectRatio: '381 / 854'}}
                        className="h-10 w-auto"
                      />
                    </div>
                    <span className="text-[9px] font-bold text-[#22D3EE] whitespace-normal break-words leading-tight w-full text-center">
                      MRLUKE [END 12]
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={onPreviewSRank}
                className="w-full min-h-[38px] px-3 py-1 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#22D3EE] font-bold text-[10.5px] flex items-center justify-center gap-1.5">
                <Sparkles size={13} />
                <span>PREVIEW S-RANK MISSION EVALUATION</span>
              </button>

              {onOpenArchivesEndings && (
                <button
                  type="button"
                  onClick={onOpenArchivesEndings}
                  className="w-full min-h-[38px] px-3 py-1 rounded bg-[#22D3EE]/15 hover:bg-[#22D3EE]/25 border border-[#22D3EE] text-[#F8FAFC] font-bold text-[10.5px] flex items-center justify-center gap-1.5">
                  <Trophy size={13} className="text-[#22D3EE]" />
                  <span>OPEN ARCHIVES ENDINGS GALLERY</span>
                </button>
              )}

              {/* PROTOCOL 1987 (FREQUENCY 19.87 MHz) QA CARD */}
              {(() => {
                const clampedRelays = Math.max(
                  0,
                  Math.min(3, activatedRelaysCount),
                );
                const secretsCount = allSecretsUnlocked ? 3 : 0;
                const vipUnlocked = Boolean(
                  sector87Unlocked ||
                    protocol1987Override ||
                    resolvedDevRoomId === 'dev_87',
                );
                return (
                  <div
                    data-testid="protocol-1987-qa-card"
                    className="pt-2 border-t border-[#1E293B] space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold tracking-wider">
                      <span className="text-[#F59E0B]">
                        PROTOCOL 1987 (FREQUENCY 19.87 MHz)
                      </span>
                      <span
                        className={
                          vipUnlocked ? 'text-[#22D3EE]' : 'text-[#EF4444]'
                        }>
                        {vipUnlocked ? 'UNLOCKED' : 'SEALED'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1 text-[9.5px] font-bold text-center">
                      <div className="px-1.5 py-1 rounded bg-[#0C121C] border border-[#1E293B] text-[#CBD5E1]">
                        SECRETS: {secretsCount}/3
                      </div>
                      <div className="px-1.5 py-1 rounded bg-[#0C121C] border border-[#1E293B] text-[#22D3EE]">
                        RELAYS: {clampedRelays}/3
                      </div>
                      <div
                        className={`px-1.5 py-1 rounded bg-[#0C121C] border border-[#1E293B] ${
                          vipUnlocked ? 'text-[#22D3EE]' : 'text-[#EF4444]'
                        }`}>
                        VIP FLOOR: {vipUnlocked ? 'UNLOCKED' : 'SEALED'}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-1.5">
                      <button
                        type="button"
                        data-testid="qa-override-protocol-1987"
                        onClick={() => onToggleProtocol1987Override?.()}
                        className={`w-full min-h-[38px] px-3 py-1 rounded border font-bold text-[10.5px] tracking-wider flex items-center justify-between transition-colors ${
                          protocol1987Override
                            ? 'bg-[#22D3EE]/20 border-[#22D3EE] text-[#22D3EE]'
                            : 'bg-[#0C121C] hover:border-[#F59E0B] border-[#F59E0B]/70 text-[#F59E0B]'
                        }`}>
                        <span>[QA OVERRIDE: FREQUENCY 19.87]</span>
                        <span>{protocol1987Override ? 'ON' : 'OFF'}</span>
                      </button>

                      <button
                        type="button"
                        data-testid="warp-to-dev87-disco-btn"
                        onClick={() => {
                          if (onWarpToDev87) {
                            onWarpToDev87();
                          } else {
                            onWarpToRoom('dev_87');
                          }
                        }}
                        className="w-full min-h-[38px] px-3 py-1 rounded bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 border border-[#F59E0B] text-[#F8FAFC] font-bold text-[10.5px] tracking-wider flex items-center justify-center gap-1.5">
                        <Sparkles size={13} className="text-[#F59E0B]" />
                        <span>[WARP TO DEV-87 DISCO STAGE]</span>
                      </button>

                      <div className="px-2 py-1 rounded bg-[#0C121C] border border-[#1E293B] text-[9.5px] text-[#94A3B8] leading-snug">
                        <span className="text-[#22D3EE] font-bold">
                          DEV-87 LOUNGE TEST (118 BPM):
                        </span>{' '}
                        Press [1]–[6] to jump across Sector-09 Midnight Groove
                        sections, [SPACE] for fireworks + butterflies + spin, [M]
                        to mute music, and [ESC / DOOR] to exit to DEV-01.
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Camera Shot Formats, Showcase Reel & Partner Stage */}
            <div
              className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-2"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              <div className="flex items-center justify-between text-[10.5px] font-bold tracking-widest">
                <span className="flex items-center gap-1.5 text-[#94A3B8]">
                  <Users size={12} className="text-[#22D3EE]" />
                  <span>PARTNER &amp; SHOT FORMATS</span>
                </span>
                <span className="text-[#F59E0B]">
                  {partnerActiveInRoom
                    ? `ALLY ACTIVE [${partnerState}]`
                    : partnerState}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={onSpawnPartnerUninjured}
                  className="min-h-[36px] px-1.5 py-1 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#22D3EE]/70 text-[#22D3EE] font-bold text-[9.5px]">
                  SPAWN ALLY
                </button>
                <button
                  type="button"
                  onClick={onSetPartnerSeparated}
                  className="min-h-[36px] px-1.5 py-1 rounded bg-[#0C121C] hover:border-[#F59E0B] border border-[#1E293B] text-[#F59E0B] font-bold text-[9.5px]">
                  SEPARATED
                </button>
                <button
                  type="button"
                  onClick={onDismissPartner}
                  className="min-h-[36px] px-1.5 py-1 rounded bg-[#0C121C] hover:border-[#334155] border border-[#1E293B] text-[#CBD5E1] font-bold text-[9.5px]">
                  DISMISS
                </button>
              </div>

              <button
                type="button"
                onClick={onPlayShowcaseReel}
                className="w-full min-h-[38px] px-3 py-1 rounded bg-[#22D3EE]/15 hover:bg-[#22D3EE]/25 border border-[#22D3EE] text-[#F8FAFC] font-bold text-[10.5px] tracking-wider flex items-center justify-center gap-1.5">
                <Sparkles size={13} className="text-[#22D3EE]" />
                <span>PLAY FULL SHOWCASE REEL [6 FORMATS + 3 DEFEAT 2]</span>
              </button>

              <div className="grid grid-cols-3 gap-1">
                {SHOT_FORMAT_AUDIT_BUTTONS.map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => onPlayShotFormat(fmt.id)}
                    className="min-h-[34px] px-1.5 py-1 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-left font-bold text-[9.5px] text-[#F8FAFC] flex items-center justify-between gap-1">
                    <span className="whitespace-normal break-words leading-tight">{fmt.shortLabel}</span>
                    <span className="text-[#22D3EE] shrink-0">
                      {SHOT_FORMAT_ZOOM_FACTORS[fmt.id].toFixed(2)}x
                    </span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-1">
                <button
                  type="button"
                  onClick={() => onPlayScene('scene_macro_f105_badge')}
                  className="min-h-[34px] px-1.5 py-1 rounded bg-[#0C121C] hover:border-[#F59E0B] border border-[#1E293B] text-[#F59E0B] font-bold text-[9.5px]">
                  MACRO 1F-05
                </button>
                <button
                  type="button"
                  onClick={() => onPlayScene('scene_macro_f107_trial')}
                  className="min-h-[34px] px-1.5 py-1 rounded bg-[#0C121C] hover:border-[#F59E0B] border border-[#1E293B] text-[#F59E0B] font-bold text-[9.5px]">
                  MACRO 1F-07
                </button>
                <button
                  type="button"
                  onClick={() => onPlayScene('scene_macro_b108_photo')}
                  className="min-h-[34px] px-1.5 py-1 rounded bg-[#0C121C] hover:border-[#F59E0B] border border-[#1E293B] text-[#F59E0B] font-bold text-[9.5px]">
                  MACRO B1-08
                </button>
              </div>
            </div>
          </>
        )}

        {activeBay === 4 && (
          <>
            {/* Weapons & Impacts Soundboard */}
            <div
              className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-2"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              <div className="flex items-center justify-between text-[10.5px] font-bold tracking-widest">
                <span className="flex items-center gap-1.5 text-[#F59E0B]">
                  <Volume2 size={13} />
                  <span>WEAPONS &amp; IMPACTS (1-CLICK)</span>
                </span>
                <span className="text-[9.5px] text-[#94A3B8]">
                  FOLEY / AUDIOBANK
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {WEAPON_IMPACT_SOUNDS.map((snd) => (
                  <button
                    key={snd.id}
                    type="button"
                    onClick={() => onPlaySoundboardFoley(snd.id)}
                    className="min-h-[38px] px-2 py-1 rounded bg-[#0C121C] hover:border-[#F59E0B] border border-[#1E293B] text-left flex items-center justify-between gap-1.5 transition-colors">
                    <span className="min-w-0">
                      <span className="block text-[10.5px] font-bold text-[#F8FAFC] whitespace-normal break-words leading-tight">
                        {snd.label}
                      </span>
                      <span className="block text-[8.5px] text-[#94A3B8] whitespace-normal break-words leading-tight">
                        {snd.sub}
                      </span>
                    </span>
                    <Volume2 size={12} className="text-[#F59E0B] shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            {/* Operative Vocal Efforts (Marcus & Elena) */}
            <div
              className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-2"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              <div className="flex items-center justify-between text-[10.5px] font-bold tracking-widest">
                <span className="text-[#22D3EE]">
                  OPERATIVE VOCAL EFFORTS (WAV)
                </span>
                <span className="text-[9.5px] text-[#94A3B8]">
                  MARCUS &amp; ELENA
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {OPERATIVE_VOCAL_SOUNDS.map((snd) => {
                  const isDown = snd.id.endsWith('_down');
                  const accentBorder = isDown
                    ? 'border-[#EF4444]/70 hover:bg-[#EF4444]/15'
                    : snd.operative === 'marcus'
                      ? 'border-[#1E293B] hover:border-[#22D3EE]'
                      : 'border-[#1E293B] hover:border-[#F59E0B]';
                  const iconColor = isDown
                    ? 'text-[#EF4444]'
                    : snd.operative === 'marcus'
                      ? 'text-[#22D3EE]'
                      : 'text-[#F59E0B]';
                  return (
                    <button
                      key={snd.id}
                      type="button"
                      onClick={() => onPlaySoundboardFoley(snd.id)}
                      className={`min-h-[38px] px-2 py-1 rounded bg-[#0C121C] border text-left flex items-center justify-between gap-1.5 transition-colors ${accentBorder}`}>
                      <span className="min-w-0">
                        <span
                          className={`block text-[10.5px] font-bold whitespace-normal break-words leading-tight ${
                            isDown ? 'text-[#EF4444]' : 'text-[#F8FAFC]'
                          }`}>
                          {snd.label}
                        </span>
                        <span className="block text-[8.5px] text-[#94A3B8] whitespace-normal break-words leading-tight">
                          {snd.sub}
                        </span>
                      </span>
                      <Volume2 size={12} className={`shrink-0 ${iconColor}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Enemy Vocals & Combat Tells Soundboard (All 5 Archetypes) */}
            <div
              className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-2"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              <div className="flex items-center justify-between text-[10.5px] font-bold tracking-widest">
                <span className="text-[#EF4444]">
                  ENEMY VOCALS &amp; COMBAT TELLS (WAV)
                </span>
                <span className="text-[9.5px] text-[#94A3B8]">
                  5 ARCHETYPES
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {ENEMY_VOCAL_SOUNDS.map((snd) => {
                  const borderCls =
                    snd.tone === 'crimson'
                      ? 'border-[#EF4444]/60 hover:border-[#EF4444] hover:bg-[#EF4444]/10'
                      : snd.tone === 'cyan'
                        ? 'border-[#1E293B] hover:border-[#22D3EE]'
                        : 'border-[#1E293B] hover:border-[#F59E0B]';
                  const iconColor =
                    snd.tone === 'crimson'
                      ? 'text-[#EF4444]'
                      : snd.tone === 'cyan'
                        ? 'text-[#22D3EE]'
                        : 'text-[#F59E0B]';
                  return (
                    <button
                      key={snd.id}
                      type="button"
                      onClick={() => onPlaySoundboardFoley(snd.id)}
                      className={`min-h-[38px] px-2 py-1 rounded bg-[#0C121C] border text-left flex items-center justify-between gap-1.5 transition-colors ${borderCls}`}>
                      <span className="min-w-0">
                        <span className="block text-[10.5px] font-bold text-[#F8FAFC] whitespace-normal break-words leading-tight">
                          {snd.label}
                        </span>
                        <span className="block text-[8.5px] text-[#94A3B8] whitespace-normal break-words leading-tight">
                          {snd.sub}
                        </span>
                      </span>
                      <Volume2 size={12} className={`shrink-0 ${iconColor}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bosses, Doors, CRT Save & Alarms (Bay 01 & Bay 03) */}
            <div
              className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-2"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              <div className="flex items-center justify-between text-[10.5px] font-bold tracking-widest">
                <span className="text-[#F59E0B]">
                  BOSSES, DOORS, CRT &amp; ALARMS (WAV)
                </span>
                <span className="text-[9.5px] text-[#94A3B8]">
                  BAY 01 &amp; BAY 03
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {BOSS_AND_ENV_HORROR_SOUNDS.map((snd) => {
                  const borderCls =
                    snd.tone === 'crimson'
                      ? 'border-[#EF4444]/60 hover:border-[#EF4444] hover:bg-[#EF4444]/10'
                      : snd.tone === 'amber'
                        ? 'border-[#F59E0B]/60 hover:border-[#F59E0B] hover:bg-[#F59E0B]/10'
                        : 'border-[#1E293B] hover:border-[#22D3EE]';
                  const iconColor =
                    snd.tone === 'crimson'
                      ? 'text-[#EF4444]'
                      : snd.tone === 'amber'
                        ? 'text-[#F59E0B]'
                        : 'text-[#22D3EE]';
                  return (
                    <button
                      key={snd.id}
                      type="button"
                      onClick={() => onPlaySoundboardFoley(snd.id)}
                      className={`min-h-[38px] px-2 py-1 rounded bg-[#0C121C] border text-left flex items-center justify-between gap-1.5 transition-colors ${borderCls}`}>
                      <span className="min-w-0">
                        <span className="block text-[10.5px] font-bold text-[#F8FAFC] whitespace-normal break-words leading-tight">
                          {snd.label}
                        </span>
                        <span className="block text-[8.5px] text-[#94A3B8] whitespace-normal break-words leading-tight">
                          {snd.sub}
                        </span>
                      </span>
                      <Volume2 size={12} className={`shrink-0 ${iconColor}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footsteps, Vitals & Cast Soundboard */}
            <div
              className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-2"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              <div className="text-[10.5px] font-bold tracking-widest text-[#22D3EE]">
                FOOTSTEPS, STEALTH, VITALS &amp; CAST
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {ENVIRONMENT_SOUNDS.map((snd) => {
                  const isCrit = snd.id === 'heartbeat_critical';
                  const isShiba = snd.id === 'shiba_alert_bark';
                  return (
                    <button
                      key={snd.id}
                      type="button"
                      onClick={() => onPlaySoundboardFoley(snd.id)}
                      className={`min-h-[38px] px-2 py-1 rounded bg-[#0C121C] border text-left flex items-center justify-between gap-1.5 transition-colors ${
                        isCrit
                          ? 'border-[#EF4444]/70 hover:bg-[#EF4444]/15'
                          : isShiba
                            ? 'border-[#F59E0B]/70 hover:bg-[#F59E0B]/15'
                            : 'border-[#1E293B] hover:border-[#22D3EE]'
                      }`}>
                      <span className="min-w-0">
                        <span
                          className={`block text-[10.5px] font-bold whitespace-normal break-words leading-tight ${
                            isCrit
                              ? 'text-[#EF4444]'
                              : isShiba
                                ? 'text-[#F59E0B]'
                                : 'text-[#F8FAFC]'
                          }`}>
                          {snd.label}
                        </span>
                        <span className="block text-[8.5px] text-[#94A3B8] whitespace-normal break-words leading-tight">
                          {snd.sub}
                        </span>
                      </span>
                      <Volume2
                        size={12}
                        className={`shrink-0 ${
                          isCrit
                            ? 'text-[#EF4444]'
                            : isShiba
                              ? 'text-[#F59E0B]'
                              : 'text-[#22D3EE]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Music Director Toggles */}
            <div
              className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-2"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              <div className="flex items-center justify-between text-[10.5px] font-bold tracking-widest">
                <span className="text-[#F59E0B]">MUSIC DIRECTOR MATRIX</span>
                <span className="text-[#22D3EE]">
                  {forcedMusicState ?? 'AUTO'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleMusicTrack('MAIN_THEME')}
                  className={`min-h-[38px] px-2 py-1 rounded border text-[10.5px] font-bold flex items-center justify-between ${
                    forcedMusicState === 'MAIN_THEME'
                      ? 'bg-[#22D3EE] text-[#06090F] border-[#22D3EE]'
                      : 'bg-[#0C121C] hover:border-[#22D3EE] border-[#1E293B] text-[#F8FAFC]'
                  }`}>
                  <span>MAIN_THEME</span>
                  <span>
                    {forcedMusicState === 'MAIN_THEME' ? 'STOP' : 'PLAY'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleMusicTrack('SAFE_ROOM')}
                  className={`min-h-[38px] px-2 py-1 rounded border text-[10.5px] font-bold flex items-center justify-between ${
                    forcedMusicState === 'SAFE_ROOM'
                      ? 'bg-[#22D3EE] text-[#06090F] border-[#22D3EE]'
                      : 'bg-[#0C121C] hover:border-[#22D3EE] border-[#1E293B] text-[#F8FAFC]'
                  }`}>
                  <span>SAFE_ROOM</span>
                  <span>
                    {forcedMusicState === 'SAFE_ROOM' ? 'STOP' : 'PLAY'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleMusicTrack('CHASE_WARDEN')}
                  className={`min-h-[38px] px-2 py-1 rounded border text-[10.5px] font-bold flex items-center justify-between ${
                    isCombatTensionActive
                      ? 'bg-[#F59E0B] text-[#06090F] border-[#F59E0B]'
                      : 'bg-[#0C121C] hover:border-[#F59E0B] border-[#1E293B] text-[#F59E0B]'
                  }`}>
                  <span>COMBAT_TENSION</span>
                  <span>{isCombatTensionActive ? 'STOP' : 'PLAY'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleMusicTrack('BOSS_APEX')}
                  className={`min-h-[38px] px-2 py-1 rounded border text-[10.5px] font-bold flex items-center justify-between ${
                    isBossReactorActive
                      ? 'bg-[#EF4444] text-[#F8FAFC] border-[#EF4444]'
                      : 'bg-[#0C121C] hover:border-[#EF4444] border-[#1E293B] text-[#EF4444]'
                  }`}>
                  <span>BOSS_REACTOR</span>
                  <span>{isBossReactorActive ? 'STOP' : 'PLAY'}</span>
                </button>
              </div>

              {/* Sub-State Precision Pills */}
              <div className="grid grid-cols-5 gap-1">
                {(
                  [
                    {id: 'ZONE_1F', label: '1F'},
                    {id: 'ZONE_B1', label: 'B1'},
                    {id: 'ZONE_B2', label: 'B2'},
                    {id: 'CHASE_WARDEN', label: 'WARDEN'},
                    {id: 'SIEGE_CORE', label: 'SIEGE'},
                  ] as const
                ).map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => toggleMusicTrack(sub.id)}
                    className={`min-h-[32px] px-1 rounded border text-[9.5px] font-bold ${
                      forcedMusicState === sub.id
                        ? 'bg-[#22D3EE] text-[#06090F] border-[#22D3EE]'
                        : 'bg-[#0C121C] hover:border-[#22D3EE] border-[#1E293B] text-[#CBD5E1]'
                    }`}>
                    {sub.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => onForceMusicState('SILENCE_CUTSCENE')}
                  className={`min-h-[36px] px-2 rounded border text-[10px] font-bold flex items-center justify-center gap-1 ${
                    forcedMusicState === 'SILENCE_CUTSCENE'
                      ? 'bg-[#EF4444]/20 border-[#EF4444] text-[#EF4444]'
                      : 'bg-[#0C121C] hover:border-[#EF4444] border-[#1E293B] text-[#CBD5E1]'
                  }`}>
                  <VolumeX size={12} />
                  <span>STOP BGM</span>
                </button>
                <button
                  type="button"
                  onClick={() => onForceMusicState(null)}
                  className={`min-h-[36px] px-2 rounded border text-[10px] font-bold ${
                    forcedMusicState === null
                      ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#22D3EE]'
                      : 'bg-[#0C121C] hover:border-[#22D3EE] border-[#1E293B] text-[#CBD5E1]'
                  }`}>
                  AUTO BGM
                </button>
                <button
                  type="button"
                  onClick={onToggleForcedHeartbeat}
                  className={`min-h-[36px] px-2 rounded border text-[10px] font-bold ${
                    forcedHeartbeat
                      ? 'bg-[#EF4444]/20 border-[#EF4444] text-[#EF4444]'
                      : 'bg-[#0C121C] hover:border-[#EF4444] border-[#1E293B] text-[#CBD5E1]'
                  }`}>
                  HEARTBEAT: {forcedHeartbeat ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            {/* Overlord Hale Radio TX 01-12 + Ducking + Pause Freeze */}
            <div
              className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-2"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-bold tracking-widest text-[#F59E0B]">
                  94.8 MHz OVERLORD HALE RADIO [{locale}]
                </span>
                <button
                  type="button"
                  onClick={onOpenLanguageModal}
                  className="min-h-[30px] px-2 py-0.5 rounded bg-[#0C121C] border border-[#22D3EE] text-[#22D3EE] text-[10px] font-bold flex items-center gap-1">
                  <Globe size={11} />
                  <span>LANG [{locale}]</span>
                </button>
              </div>

              <div className="flex gap-1.5">
                <select
                  value={radioCallIdx}
                  onChange={(e) => setRadioCallIdx(Number(e.target.value))}
                  aria-label="Select Overlord Radio Call"
                  className="flex-1 min-h-[40px] px-2 rounded bg-[#0C121C] border border-[#1E293B] text-[#F8FAFC] text-[11px] font-bold">
                  {Array.from({length: 12}, (_, i) => i + 1).map((num) => (
                    <option key={num} value={num}>
                      {operativeId === 'vance' ? 'VANCE' : 'ELENA'} TX{' '}
                      {String(num).padStart(2, '0')}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => onAuditionHaleRadio(radioCallIdx)}
                  className="min-h-[40px] px-3 rounded bg-[#F59E0B] hover:bg-[#F59E0B]/90 text-[#06090F] font-bold text-[11px] flex items-center gap-1">
                  <Volume2 size={13} />
                  <span>[PLAY RADIO TX]</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={onToggleSoundboardPauseFreeze}
                  className={`min-h-[40px] px-2 py-1.5 rounded border font-bold text-[10.5px] flex items-center justify-center gap-1.5 ${
                    soundboardPauseFrozen
                      ? 'bg-[#EF4444] border-[#EF4444] text-[#F8FAFC]'
                      : 'bg-[#0C121C] hover:border-[#F59E0B] border-[#F59E0B]/70 text-[#F59E0B]'
                  }`}>
                  {soundboardPauseFrozen ? (
                    <Play size={13} />
                  ) : (
                    <Pause size={13} />
                  )}
                  <span>
                    {soundboardPauseFrozen
                      ? '[RESUME ENGINE AUDIO]'
                      : '[TEST PAUSE FREEZE]'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onStopVoiceAudio}
                  className={`min-h-[40px] px-2 py-1.5 rounded border font-bold text-[10.5px] flex items-center justify-center gap-1.5 ${
                    isVoiceSpeaking
                      ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#22D3EE]'
                      : 'bg-[#0C121C] border-[#1E293B] text-[#94A3B8] hover:border-[#334155]'
                  }`}>
                  <VolumeX size={13} />
                  <span>{isVoiceSpeaking ? 'STOP VOX (-6dB)' : 'STOP VOX'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onToggleMuteDevCommentary}
                style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}
                className={`w-full min-h-[38px] px-3 py-1 rounded border text-[10.5px] font-bold tracking-wider flex items-center justify-between transition-colors ${
                  muteDevCommentary
                    ? 'bg-[#0C121C] border-[#F59E0B] text-[#F59E0B]'
                    : 'bg-[#0C121C] border-[#22D3EE] text-[#22D3EE]'
                }`}>
                <span>[MUTE DEV COMMENTARY] (WING AUTO-VOX)</span>
                <span>{muteDevCommentary ? 'MUTED' : 'AUTO-PLAY ON'}</span>
              </button>

              <div className="flex gap-1.5 pt-1 border-t border-[#1E293B]">
                <select
                  value={ambientTarget}
                  onChange={(e) =>
                    setAmbientTarget(e.target.value as AmbientTriggerId)
                  }
                  aria-label="Select Ambient Banter Line"
                  className="flex-1 min-h-[38px] px-2 rounded bg-[#0C121C] border border-[#1E293B] text-[#F8FAFC] text-[10.5px] font-bold">
                  {AMBIENT_SAMPLES.map((ab) => (
                    <option key={ab.id} value={ab.id}>
                      AMBIENT: {ab.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => onAuditionAmbientBanter(ambientTarget)}
                  className="min-h-[38px] px-3 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#22D3EE]/70 text-[#22D3EE] font-bold text-[10.5px] flex items-center gap-1">
                  <Volume2 size={12} />
                  <span>BANTER</span>
                </button>
              </div>
            </div>
          </>
        )}

        {activeBay === 5 && (
          <>
            {/* Zero Hour Clock Controls */}
            <div
              className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-2"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              <div className="flex items-center justify-between text-[10.5px] font-bold tracking-widest">
                <span className="flex items-center gap-1.5 text-[#22D3EE]">
                  <Clock size={12} />
                  <span>ZERO HOUR CLOCK</span>
                </span>
                <span className="text-[#F8FAFC]">
                  {clockText} ({remainingText})
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => onSetClockPreset('18:00:00')}
                  className="min-h-[42px] px-2 py-1 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-[#22D3EE] font-bold text-[10.5px]">
                  18:00:00 (6H)
                </button>
                <button
                  type="button"
                  onClick={() => onSetClockPreset('23:55:00')}
                  className="min-h-[42px] px-2 py-1 rounded bg-[#0C121C] hover:border-[#F59E0B] border border-[#1E293B] text-[#F59E0B] font-bold text-[10.5px]">
                  23:55:00 (5M)
                </button>
                <button
                  type="button"
                  onClick={() => onSetClockPreset('23:59:15')}
                  className="min-h-[42px] px-2 py-1 rounded bg-[#0C121C] hover:bg-[#EF4444]/15 border border-[#EF4444] text-[#EF4444] font-bold text-[10.5px]">
                  23:59:15 (45S)
                </button>
              </div>
            </div>

            {/* 5-Room Sandbox Cluster Jump Grid */}
            <div
              className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-1.5"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              <div className="text-[10.5px] font-bold tracking-widest text-[#22D3EE]">
                DEV SANDBOX CLUSTER ({DEV_SANDBOX_ROOM_IDS.length} ROOMS)
              </div>
              <div className="grid grid-cols-2 gap-1">
                {DEV_SANDBOX_ROOM_IDS.map((rId) => {
                  const rm = FACILITY_ROOMS[rId] ?? resolveRoomDef(rId);
                  const isAct = resolvedDevRoomId === rId || currentRoomId === rId;
                  return (
                    <button
                      key={rId}
                      type="button"
                      onClick={() => {
                        if (rId === 'dev_87' && onWarpToDev87) {
                          onWarpToDev87();
                        } else {
                          onWarpToRoom(rId);
                        }
                      }}
                      className={`min-h-[36px] px-2 py-1.5 rounded border text-left text-[9.5px] font-bold whitespace-normal break-words leading-tight transition-colors ${
                        isAct
                          ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#F8FAFC]'
                          : 'bg-[#0C121C] hover:border-[#22D3EE] border-[#1E293B] text-[#F8FAFC]'
                      }`}>
                      <span className="text-[#22D3EE]">{rm.code}</span>{' '}
                      {rm.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 40-Room Instant Warper Grid by Floor */}
            <div
              className="bg-[#06090F] border border-[#1E293B] rounded p-2.5 space-y-2"
              style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
              <div className="text-[10.5px] font-bold tracking-widest text-[#22D3EE]">
                40 ROOM FLOOR WARPER (1-CLICK)
              </div>
              {(['1F', 'B1', 'B2'] as const).map((floorKey) => (
                <div key={floorKey} className="space-y-1">
                  <div className="text-[9.5px] font-bold text-[#94A3B8]">
                    FLOOR {floorKey} ({ROOMS_BY_FLOOR[floorKey].length} ROOMS)
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {ROOMS_BY_FLOOR[floorKey].map((rId) => {
                      const rm = FACILITY_ROOMS[rId];
                      return (
                        <button
                          key={rId}
                          type="button"
                          onClick={() => onWarpToRoom(rId)}
                          className="min-h-[34px] px-2 py-1.5 rounded bg-[#0C121C] hover:border-[#22D3EE] border border-[#1E293B] text-left text-[9.5px] font-bold text-[#F8FAFC] whitespace-normal break-words leading-tight">
                          <span className="text-[#22D3EE]">{rm.code}</span>{' '}
                          {rm.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => onWarpToRoom('sector_00')}
                className="w-full min-h-[36px] px-3 py-1 rounded bg-[#0C121C] hover:border-[#F59E0B] border border-[#F59E0B]/70 text-[#F59E0B] font-bold text-[10.5px]">
                WARP TO SEC-00 — ARCHITECT PROVING GROUND
              </button>
            </div>
          </>
        )}

        {statusFeedback && (
          <div
            className="px-2.5 py-2 rounded bg-[#06090F] border border-[#22D3EE] text-[11px] font-bold text-[#22D3EE]"
            style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
            &gt; {statusFeedback}
          </div>
        )}
      </div>

      {/* COMPACT PERSISTENT 1-CLICK 40-ROOM QUICK WARPER FOOTER */}
      <div
        className="shrink-0 px-2.5 py-2 bg-[#06090F] border-t border-[#1E293B] flex items-center gap-1.5"
        style={{fontFamily: DESIGN_TOKENS.fonts.telemetry}}>
        <select
          value={warpTarget}
          onChange={(e) => setWarpTarget(e.target.value as RoomId)}
          aria-label="Quick Warp to Any of 40 Rooms"
          className="flex-1 min-w-0 min-h-[36px] px-2 rounded bg-[#0C121C] border border-[#1E293B] text-[#F8FAFC] text-[10.5px] font-bold">
          {DEV_SANDBOX_ROOM_IDS.map((rId) => {
            const rm = FACILITY_ROOMS[rId] ?? resolveRoomDef(rId);
            return (
              <option key={rId} value={rId}>
                {rm.code} • {rm.name}
              </option>
            );
          })}
          {ALL_40_CAMPAIGN_ROOMS.map((rId) => {
            const rm = FACILITY_ROOMS[rId] ?? resolveRoomDef(rId);
            return (
              <option key={rId} value={rId}>
                {rm.code} • {rm.name}
              </option>
            );
          })}
          <option value="sector_00">SEC-00 • PROVING GROUND</option>
        </select>
        <button
          type="button"
          onClick={() => onWarpToRoom(warpTarget)}
          className="min-h-[36px] px-3 rounded bg-[#22D3EE] hover:bg-[#22D3EE]/90 text-[#06090F] font-bold text-[11px] tracking-wider shrink-0">
          WARP
        </button>
      </div>
    </aside>
  );
};
