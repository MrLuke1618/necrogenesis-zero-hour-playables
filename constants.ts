import {DESIGN_TOKENS} from './theme';
import {SpriteConfig} from './utils/helper';

/**
 * Distinct Survival Horror Theme Palette & UI Tokens ("NECROGENESIS: ZERO HOUR")
 */
export const THEME = {
  pitchShadow: '#06090F',
  slateDark: '#0C121C',
  slateFloor: '#151B24',
  wallBase: '#1F2836',
  wallHighlight: '#334155',
  emergencyCrimson: '#EF4444',
  bioHazardAmber: '#F59E0B',
  crtTerminalGreen: '#22D3EE',
  coldFlashlightBeam: '#FFF3B0',
  textPrimary: '#F8FAFC',
  textMuted: '#94A3B8',
  canvasBg: DESIGN_TOKENS.colors.canvas,
  cardBg: DESIGN_TOKENS.colors.card,
  cardBorder: DESIGN_TOKENS.colors.border,
  clinicalCyan: DESIGN_TOKENS.colors.cyan,
  hazardAmber: DESIGN_TOKENS.colors.amber,
  bioCrimson: DESIGN_TOKENS.colors.crimson,
  fontDisplay: DESIGN_TOKENS.fonts.display,
  fontBody: DESIGN_TOKENS.fonts.body,
  fontMono: DESIGN_TOKENS.fonts.telemetry,
  borderRadius: '4px',
  borderWidth: '1px',
} as const;

/**
 * Configuration for NECROGENESIS: ZERO HOUR.
 */
export const CONFIG = {
  // Preserve template key
  playerSprite: {
    value: undefined as SpriteConfig | undefined,
    type: 'sprite',
    label: 'Player Sprite',
    group: 'Visuals',
  },

  // Core game initialization values
  title: {
    value: 'NECROGENESIS: ZERO HOUR',
    type: 'string',
    label: 'Game Title',
    group: 'GAME',
  },
  baseCanvasWidth: {
    value: 540,
    type: 'number',
    label: 'Base Canvas Width',
    group: 'GAME',
  },
  baseCanvasHeight: {
    value: 960,
    type: 'number',
    label: 'Base Canvas Height',
    group: 'GAME',
  },

  // System Constants for the fixed timestep loop
  targetFPS: {
    value: 60,
    type: 'number',
    label: 'Target FPS',
    group: 'SYSTEM',
  },
  stepMs: {
    value: 1000 / 60,
    type: 'number',
    label: 'Step MS',
    group: 'SYSTEM',
  },
  maxSubSteps: {
    value: 5,
    type: 'number',
    label: 'Max Sub Steps',
    group: 'SYSTEM',
  },

  // Thematic elements enforcing gritty survival horror aesthetic
  backgroundColor: {
    value: '#07090D',
    type: 'color',
    label: 'Background Color',
    group: 'THEME',
  },
  primaryColor: {
    value: '#2EC4B6',
    type: 'color',
    label: 'Primary Color',
    group: 'THEME',
  },
  dangerColor: {
    value: '#D90429',
    type: 'color',
    label: 'Danger Color',
    group: 'THEME',
  },
  amberColor: {
    value: '#F4A261',
    type: 'color',
    label: 'Warning Amber Color',
    group: 'THEME',
  },
  flashlightColor: {
    value: '#FFF3B0',
    type: 'color',
    label: 'Flashlight Beam Color',
    group: 'THEME',
  },
  fontFamily: {
    value: "'Share Tech Mono', monospace",
    type: 'string',
    label: 'Font Family',
    group: 'THEME',
  },

  // Audio levels
  defaultMusicVolume: {
    value: 0.28,
    type: 'number',
    label: 'Default Music Volume',
    group: 'AUDIO',
  },
  defaultSfxVolume: {
    value: 0.65,
    type: 'number',
    label: 'Default SFX Volume',
    group: 'AUDIO',
  },
  voiceDuckMultiplier: {
    value: 0.45,
    type: 'number',
    label: 'Voice Music Ducking Factor',
    group: 'AUDIO',
  },

  // Player Movement & Stamina Physics
  playerWalkSpeed: {
    value: 175,
    type: 'number',
    label: 'Agent Walk Speed',
    group: 'Physics',
  },
  sprintMultiplier: {
    value: 1.45,
    type: 'number',
    label: 'Sprint Speed Multiplier',
    group: 'Physics',
  },
  aimFocusSpeedMultiplier: {
    value: 0.65,
    type: 'number',
    label: 'Aim-Focus Speed Multiplier',
    group: 'Physics',
  },
  staminaDrainRate: {
    value: 28,
    type: 'number',
    label: 'Stamina Drain Per Sec',
    group: 'Physics',
  },
  staminaRegenRate: {
    value: 18,
    type: 'number',
    label: 'Stamina Regen Per Sec',
    group: 'Physics',
  },
  playerRadius: {
    value: 18,
    type: 'number',
    label: 'Player Collision Radius',
    group: 'Physics',
  },
  huskRadius: {
    value: 19,
    type: 'number',
    label: 'Bio-Husk Collision Radius',
    group: 'Physics',
  },
  cameraLerpSpeed: {
    value: 7.5,
    type: 'number',
    label: 'Camera Follow Speed',
    group: 'Physics',
  },
  cameraAimLookAhead: {
    value: 55,
    type: 'number',
    label: 'Camera Aim Look-Ahead',
    group: 'Physics',
  },
  defaultCameraZoom: {
    value: 0.72,
    type: 'number',
    label: 'Default Tactical Camera Zoom',
    group: 'Physics',
  },
  cameraProjectionBaseline: {
    value: 2.0,
    type: 'number',
    label: 'Camera Projection Baseline',
    group: 'Physics',
  },

  // Survival Horror Combat & Rules
  maxHealth: {
    value: 100,
    type: 'number',
    label: 'Agent Max Health',
    group: 'Rules',
  },
  maxStamina: {
    value: 100,
    type: 'number',
    label: 'Agent Max Stamina',
    group: 'Rules',
  },
  pistolMagSize: {
    value: 12,
    type: 'number',
    label: '9mm Pistol Magazine Size',
    group: 'Rules',
  },
  startingReserveAmmo: {
    value: 6,
    type: 'number',
    label: 'Starting Reserve 9mm Ammo',
    group: 'Rules',
  },
  pistolBaseDamage: {
    value: 34,
    type: 'number',
    label: 'Pistol Base Damage',
    group: 'Rules',
  },
  pistolFocusDamage: {
    value: 50,
    type: 'number',
    label: 'Focused Pistol Damage',
    group: 'Rules',
  },
  knifeDamage: {
    value: 24,
    type: 'number',
    label: 'Combat Knife Slash Damage',
    group: 'Rules',
  },
  focusChargeSeconds: {
    value: 0.45,
    type: 'number',
    label: 'Aim-Focus Charge Time (s)',
    group: 'Rules',
  },
  kneeStaggerSeconds: {
    value: 1.5,
    type: 'number',
    label: 'Knee-Stagger Duration (s)',
    group: 'Rules',
  },
  huskMaxHealth: {
    value: 100,
    type: 'number',
    label: 'Bio-Husk Health',
    group: 'Rules',
  },
  huskWalkSpeed: {
    value: 76,
    type: 'number',
    label: 'Bio-Husk Shamble Speed',
    group: 'Rules',
  },
  huskLungeSpeed: {
    value: 235,
    type: 'number',
    label: 'Bio-Husk Lunge Speed',
    group: 'Rules',
  },
  huskAttackDamage: {
    value: 22,
    type: 'number',
    label: 'Bio-Husk Lunge Damage',
    group: 'Rules',
  },
  infectionChance: {
    value: 0.45,
    type: 'number',
    label: 'Bio-Infection Chance on Hit',
    group: 'Rules',
  },
  infectionDrainInterval: {
    value: 3.0,
    type: 'number',
    label: 'Infection HP Drain Interval (s)',
    group: 'Rules',
  },
  flashlightRange: {
    value: 520,
    type: 'number',
    label: 'Flashlight Beam Range',
    group: 'Rules',
  },
  flashlightConeHalfAngle: {
    value: 0.52,
    type: 'number',
    label: 'Flashlight Half-Cone Angle (rad)',
    group: 'Rules',
  },
  ambientAuraRadius: {
    value: 82,
    type: 'number',
    label: 'Close Personal Visibility Radius',
    group: 'Rules',
  },
  enableScanlines: {
    value: true,
    type: 'boolean',
    label: 'Enable CRT Scanline Filter',
    group: 'Rules',
  },
  interactRadius: {
    value: 68,
    type: 'number',
    label: 'Interaction Proximity Radius',
    group: 'Rules',
  },

  // Asset Aspect Ratios and Proportional Rendering Dimensions (from read_assets_metadata)
  // 1. agent_vance: 753x588 -> 1.2806
  assetAgentVanceAspectRatio: {
    value: 753 / 588,
    type: 'number',
    label: 'Agent Vance Aspect Ratio',
    group: 'ASSETS',
  },
  assetAgentVanceHeight: {
    value: 54,
    type: 'number',
    label: 'Agent Vance Draw Height',
    group: 'ASSETS',
  },
  assetAgentVanceWidth: {
    value: 54 * (753 / 588),
    type: 'number',
    label: 'Agent Vance Draw Width',
    group: 'ASSETS',
  },

  // 2. bio_husk: 663x523 -> 1.2677
  assetBioHuskAspectRatio: {
    value: 663 / 523,
    type: 'number',
    label: 'Bio-Husk Aspect Ratio',
    group: 'ASSETS',
  },
  assetBioHuskHeight: {
    value: 54,
    type: 'number',
    label: 'Bio-Husk Draw Height',
    group: 'ASSETS',
  },
  assetBioHuskWidth: {
    value: 54 * (663 / 523),
    type: 'number',
    label: 'Bio-Husk Draw Width',
    group: 'ASSETS',
  },

  // 3. crt_save_terminal: 742x644 -> 1.1522
  assetCrtTerminalAspectRatio: {
    value: 742 / 644,
    type: 'number',
    label: 'CRT Save Terminal Aspect Ratio',
    group: 'ASSETS',
  },
  assetCrtTerminalHeight: {
    value: 78,
    type: 'number',
    label: 'CRT Save Terminal Draw Height',
    group: 'ASSETS',
  },
  assetCrtTerminalWidth: {
    value: 78 * (742 / 644),
    type: 'number',
    label: 'CRT Save Terminal Draw Width',
    group: 'ASSETS',
  },

  // 4. emblem_statue: 806x804 -> 1.0025
  assetEmblemStatueAspectRatio: {
    value: 806 / 804,
    type: 'number',
    label: 'Emblem Statue Aspect Ratio',
    group: 'ASSETS',
  },
  assetEmblemStatueHeight: {
    value: 148,
    type: 'number',
    label: 'Emblem Statue Draw Height',
    group: 'ASSETS',
  },
  assetEmblemStatueWidth: {
    value: 148 * (806 / 804),
    type: 'number',
    label: 'Emblem Statue Draw Width',
    group: 'ASSETS',
  },

  // 5. storage_chest: 894x590 -> 1.5153
  assetStorageChestAspectRatio: {
    value: 894 / 590,
    type: 'number',
    label: 'Storage Chest Aspect Ratio',
    group: 'ASSETS',
  },
  assetStorageChestHeight: {
    value: 62,
    type: 'number',
    label: 'Storage Chest Draw Height',
    group: 'ASSETS',
  },
  assetStorageChestWidth: {
    value: 62 * (894 / 590),
    type: 'number',
    label: 'Storage Chest Draw Width',
    group: 'ASSETS',
  },

  // 6. supply_locker: 870x658 -> 1.3222
  assetSupplyLockerAspectRatio: {
    value: 870 / 658,
    type: 'number',
    label: 'Supply Locker Aspect Ratio',
    group: 'ASSETS',
  },
  assetSupplyLockerHeight: {
    value: 66,
    type: 'number',
    label: 'Supply Locker Draw Height',
    group: 'ASSETS',
  },
  assetSupplyLockerWidth: {
    value: 66 * (870 / 658),
    type: 'number',
    label: 'Supply Locker Draw Width',
    group: 'ASSETS',
  },

  // 7. wooden_crate: 787x786 -> 1.0013
  assetWoodenCrateAspectRatio: {
    value: 787 / 786,
    type: 'number',
    label: 'Wooden Crate Aspect Ratio',
    group: 'ASSETS',
  },
  assetWoodenCrateHeight: {
    value: 58,
    type: 'number',
    label: 'Wooden Crate Draw Height',
    group: 'ASSETS',
  },
  assetWoodenCrateWidth: {
    value: 58 * (787 / 786),
    type: 'number',
    label: 'Wooden Crate Draw Width',
    group: 'ASSETS',
  },

  // 8. pistol_9mm: 856x619 -> 1.3829
  assetPistolAspectRatio: {
    value: 856 / 619,
    type: 'number',
    label: '9mm Pistol Aspect Ratio',
    group: 'ASSETS',
  },
  assetPistolHeight: {
    value: 34,
    type: 'number',
    label: '9mm Pistol Draw Height',
    group: 'ASSETS',
  },
  assetPistolWidth: {
    value: 34 * (856 / 619),
    type: 'number',
    label: '9mm Pistol Draw Width',
    group: 'ASSETS',
  },

  // 9. combat_knife: 801x818 -> 0.9792
  assetKnifeAspectRatio: {
    value: 801 / 818,
    type: 'number',
    label: 'Combat Knife Aspect Ratio',
    group: 'ASSETS',
  },
  assetKnifeHeight: {
    value: 36,
    type: 'number',
    label: 'Combat Knife Draw Height',
    group: 'ASSETS',
  },
  assetKnifeWidth: {
    value: 36 * (801 / 818),
    type: 'number',
    label: 'Combat Knife Draw Width',
    group: 'ASSETS',
  },

  // 10. ammo_box_9mm: 714x421 -> 1.6960
  assetAmmoBoxAspectRatio: {
    value: 714 / 421,
    type: 'number',
    label: '9mm Ammo Box Aspect Ratio',
    group: 'ASSETS',
  },
  assetAmmoBoxHeight: {
    value: 26,
    type: 'number',
    label: '9mm Ammo Box Draw Height',
    group: 'ASSETS',
  },
  assetAmmoBoxWidth: {
    value: 26 * (714 / 421),
    type: 'number',
    label: '9mm Ammo Box Draw Width',
    group: 'ASSETS',
  },

  // 11. green_herb: 752x731 -> 1.0287
  assetGreenHerbAspectRatio: {
    value: 752 / 731,
    type: 'number',
    label: 'Green Herb Aspect Ratio',
    group: 'ASSETS',
  },
  assetGreenHerbHeight: {
    value: 34,
    type: 'number',
    label: 'Green Herb Draw Height',
    group: 'ASSETS',
  },
  assetGreenHerbWidth: {
    value: 34 * (752 / 731),
    type: 'number',
    label: 'Green Herb Draw Width',
    group: 'ASSETS',
  },

  // 12. red_herb: 626x624 -> 1.0032
  assetRedHerbAspectRatio: {
    value: 626 / 624,
    type: 'number',
    label: 'Red Herb Aspect Ratio',
    group: 'ASSETS',
  },
  assetRedHerbHeight: {
    value: 34,
    type: 'number',
    label: 'Red Herb Draw Height',
    group: 'ASSETS',
  },
  assetRedHerbWidth: {
    value: 34 * (626 / 624),
    type: 'number',
    label: 'Red Herb Draw Width',
    group: 'ASSETS',
  },

  // 13. gunpowder_jar: 846x844 -> 1.0024
  assetGunpowderAspectRatio: {
    value: 846 / 844,
    type: 'number',
    label: 'Gunpowder Jar Aspect Ratio',
    group: 'ASSETS',
  },
  assetGunpowderHeight: {
    value: 32,
    type: 'number',
    label: 'Gunpowder Jar Draw Height',
    group: 'ASSETS',
  },
  assetGunpowderWidth: {
    value: 32 * (846 / 844),
    type: 'number',
    label: 'Gunpowder Jar Draw Width',
    group: 'ASSETS',
  },

  // 14. save_disk: 680x712 -> 0.9551
  assetSaveDiskAspectRatio: {
    value: 680 / 712,
    type: 'number',
    label: 'Save Disk Aspect Ratio',
    group: 'ASSETS',
  },
  assetSaveDiskHeight: {
    value: 30,
    type: 'number',
    label: 'Save Disk Draw Height',
    group: 'ASSETS',
  },
  assetSaveDiskWidth: {
    value: 30 * (680 / 712),
    type: 'number',
    label: 'Save Disk Draw Width',
    group: 'ASSETS',
  },

  // 15. vance_hud_portrait: 880x965 -> 0.9119
  assetVancePortraitAspectRatio: {
    value: 880 / 965,
    type: 'number',
    label: 'Vance Portrait Aspect Ratio',
    group: 'ASSETS',
  },

  // 16. elena_hud_portrait: 708x878 -> 0.8064
  assetElenaPortraitAspectRatio: {
    value: 708 / 878,
    type: 'number',
    label: 'Elena Portrait Aspect Ratio',
    group: 'ASSETS',
  },

  // 17. revolver_38_icon: 797x837 -> 0.9522
  assetRevolver38AspectRatio: {
    value: 797 / 837,
    type: 'number',
    label: '.38 Revolver Aspect Ratio',
    group: 'ASSETS',
  },

  // 18. combat_knife_icon: 792x803 -> 0.9863
  assetCombatKnifeIconAspectRatio: {
    value: 792 / 803,
    type: 'number',
    label: 'Combat Knife Icon Aspect Ratio',
    group: 'ASSETS',
  },

  // 19. arc_stun_baton_icon: 839x816 -> 1.0282
  assetStunBatonAspectRatio: {
    value: 839 / 816,
    type: 'number',
    label: 'Arc Stun Baton Aspect Ratio',
    group: 'ASSETS',
  },

  // 20. riot_shotgun_icon: 844x823 -> 1.0255
  assetRiotShotgunAspectRatio: {
    value: 844 / 823,
    type: 'number',
    label: 'Riot Shotgun Aspect Ratio',
    group: 'ASSETS',
  },

  // 21. grenade_launcher_icon: 803x812 -> 0.9889
  assetGrenadeLauncherAspectRatio: {
    value: 803 / 812,
    type: 'number',
    label: 'Grenade Launcher Aspect Ratio',
    group: 'ASSETS',
  },

  // 22. tactical_smg_icon: 853x660 -> 1.2924
  assetTacticalSmgAspectRatio: {
    value: 853 / 660,
    type: 'number',
    label: 'Tactical SMG Aspect Ratio',
    group: 'ASSETS',
  },

  // 23. heavy_magnum_icon: 824x445 -> 1.8517
  assetHeavyMagnumAspectRatio: {
    value: 824 / 445,
    type: 'number',
    label: 'Heavy .44 Magnum Aspect Ratio',
    group: 'ASSETS',
  },

  // 24. side_pouch_icon: 844x786 -> 1.0738
  assetSidePouchAspectRatio: {
    value: 844 / 786,
    type: 'number',
    label: 'Side Pouch Aspect Ratio',
    group: 'ASSETS',
  },

  // 25. bio_stimulant_icon: 838x846 -> 0.9905
  assetBioStimulantAspectRatio: {
    value: 838 / 846,
    type: 'number',
    label: 'Bio-Stimulant Aspect Ratio',
    group: 'ASSETS',
  },

  // 26. lithium_battery_icon: 627x906 -> 0.6921
  assetLithiumBatteryAspectRatio: {
    value: 627 / 906,
    type: 'number',
    label: 'Lithium Battery Aspect Ratio',
    group: 'ASSETS',
  },

  // 27. emblem_medallions_icon: 661x883 -> 0.7486
  assetEmblemMedallionAspectRatio: {
    value: 661 / 883,
    type: 'number',
    label: 'Emblem Medallion Aspect Ratio',
    group: 'ASSETS',
  },

  // 28. steel_supply_locker: 382x904 -> 0.4226
  assetSteelSupplyLockerAspectRatio: {
    value: 382 / 904,
    type: 'number',
    label: 'Steel Supply Locker Aspect Ratio',
    group: 'ASSETS',
  },

  // 29. three_emblem_pedestal: 536x874 -> 0.6133
  assetThreeEmblemPedestalAspectRatio: {
    value: 536 / 874,
    type: 'number',
    label: 'Three-Emblem Pedestal Aspect Ratio',
    group: 'ASSETS',
  },

  // 30. cryo_containment_pod: 698x889 -> 0.7852
  assetCryoPodAspectRatio: {
    value: 698 / 889,
    type: 'number',
    label: 'Cryo Containment Pod Aspect Ratio',
    group: 'ASSETS',
  },

  // 31. 16:9 Facility Floor & Menu Backgrounds: 1376x768 -> 1.7917
  assetFloorBgAspectRatio: {
    value: 1376 / 768,
    type: 'number',
    label: '16:9 Facility Floor BG Aspect Ratio',
    group: 'ASSETS',
  },

  // 31b. 4:3 Pre-Rendered Extraction Wave Backgrounds: 1200x896 -> 1.3393
  assetExtractionWaveBgAspectRatio: {
    value: 1200 / 896,
    type: 'number',
    label: '4:3 Extraction Wave BG Aspect Ratio',
    group: 'ASSETS',
  },

  // 32. operator_radio_portrait: 1024x1024 -> 1.0
  assetOperatorPortraitAspectRatio: {
    value: 1024 / 1024,
    type: 'number',
    label: 'Operator Radio Portrait Aspect Ratio',
    group: 'ASSETS',
  },

  // 33. daniel_vance_portrait: 874x948 -> 0.9219
  assetDanielPortraitAspectRatio: {
    value: 874 / 948,
    type: 'number',
    label: 'Daniel Vance Portrait Aspect Ratio',
    group: 'ASSETS',
  },

  // 34. daniel_vance_world_sprite: 738x919 -> 0.8030
  assetDanielWorldSpriteAspectRatio: {
    value: 738 / 919,
    type: 'number',
    label: 'Daniel Vance World Sprite Aspect Ratio',
    group: 'ASSETS',
  },

  // 35. shiba_command_portrait: 612x786 -> 0.7786
  assetShibaPortraitAspectRatio: {
    value: 612 / 786,
    type: 'number',
    label: 'Shiba Command Portrait Aspect Ratio',
    group: 'ASSETS',
  },

  // 36. shiba_command_sprite: 514x639 -> 0.8044
  assetShibaSpriteAspectRatio: {
    value: 514 / 639,
    type: 'number',
    label: 'Shiba Command Sprite Aspect Ratio',
    group: 'ASSETS',
  },

  // 37. mrluke_architect_portrait: 828x902 -> 0.9180
  assetMrLukePortraitAspectRatio: {
    value: 828 / 902,
    type: 'number',
    label: 'MrLuke1618 Architect Portrait Aspect Ratio',
    group: 'ASSETS',
  },

  // 38. mrluke_architect_sprite: 381x854 -> 0.4461
  assetMrLukeSpriteAspectRatio: {
    value: 381 / 854,
    type: 'number',
    label: 'MrLuke1618 Architect Sprite Aspect Ratio',
    group: 'ASSETS',
  },

  // 39. Phase 1 Individual Prop & Decal Sprites
  assetPropFuelDrumAspectRatio: {
    value: 618 / 618,
    type: 'number',
    label: 'Fuel Drum Prop Aspect Ratio',
    group: 'ASSETS',
  },
  assetPropShockConduitAspectRatio: {
    value: 397 / 544,
    type: 'number',
    label: 'Shock Conduit Prop Aspect Ratio',
    group: 'ASSETS',
  },
  assetPropCryoCanisterAspectRatio: {
    value: 359 / 917,
    type: 'number',
    label: 'Cryo Canister Prop Aspect Ratio',
    group: 'ASSETS',
  },
  assetPropSecurityRelayAspectRatio: {
    value: 596 / 531,
    type: 'number',
    label: 'Security Relay Prop Aspect Ratio',
    group: 'ASSETS',
  },
  assetPropTimePylonAspectRatio: {
    value: 697 / 724,
    type: 'number',
    label: 'Time Pylon Prop Aspect Ratio',
    group: 'ASSETS',
  },
  assetPropDropPodAspectRatio: {
    value: 730 / 785,
    type: 'number',
    label: 'Drop Pod Prop Aspect Ratio',
    group: 'ASSETS',
  },
  assetPropExtractionFlareAspectRatio: {
    value: 676 / 583,
    type: 'number',
    label: 'Extraction Flare Prop Aspect Ratio',
    group: 'ASSETS',
  },
  assetPropSteelPillarHeavyAspectRatio: {
    value: 516 / 533,
    type: 'number',
    label: 'Heavy Steel Pillar Prop Aspect Ratio',
    group: 'ASSETS',
  },
  assetPropCryoReactorCoreAspectRatio: {
    value: 758 / 769,
    type: 'number',
    label: 'Cryo Reactor Core Prop Aspect Ratio',
    group: 'ASSETS',
  },
  assetPropMedicalGurneyAspectRatio: {
    value: 831 / 826,
    type: 'number',
    label: 'Medical Gurney Prop Aspect Ratio',
    group: 'ASSETS',
  },
  assetPropFacilityDeskAspectRatio: {
    value: 619 / 619,
    type: 'number',
    label: 'Facility Desk Prop Aspect Ratio',
    group: 'ASSETS',
  },
  assetPropServerWorkbenchAspectRatio: {
    value: 620 / 455,
    type: 'number',
    label: 'Server Workbench Prop Aspect Ratio',
    group: 'ASSETS',
  },
  assetDecalAcidBioPoolAspectRatio: {
    value: 663 / 584,
    type: 'number',
    label: 'Acid Bio Pool Decal Aspect Ratio',
    group: 'ASSETS',
  },
  assetDecalScorchSplatterAspectRatio: {
    value: 648 / 618,
    type: 'number',
    label: 'Scorch Splatter Decal Aspect Ratio',
    group: 'ASSETS',
  },
};

export const VANCE_PREBAKED_DIMENSIONS = {
  vance_traversal_sheet: {width: 919, height: 1021, cols: 4, rows: 4},
  vance_knife_sheet: {width: 1331, height: 731, cols: 4, rows: 2},
  vance_pistol_sheet: {width: 1155, height: 887, cols: 4, rows: 3},
  vance_heavy_sheet: {width: 1136, height: 863, cols: 4, rows: 3},
} as const;

export const VANCE_PREBAKED_ASPECTS = {
  vance_traversal_sheet: 919 / 1021,
  vance_knife_sheet: 1331 / 731,
  vance_pistol_sheet: 1155 / 887,
  vance_heavy_sheet: 1136 / 863,
} as const;

export const ELENA_PREBAKED_DIMENSIONS = {
  elena_traversal_sheet: {width: 915, height: 1004, cols: 4, rows: 4},
  elena_baton_sheet: {width: 1305, height: 698, cols: 4, rows: 2},
  elena_pistol_sheet: {width: 1115, height: 882, cols: 4, rows: 3},
  elena_heavy_sheet: {width: 1141, height: 883, cols: 4, rows: 3},
} as const;

export const ELENA_PREBAKED_ASPECTS = {
  elena_traversal_sheet: 915 / 1004,
  elena_baton_sheet: 1305 / 698,
  elena_pistol_sheet: 1115 / 882,
  elena_heavy_sheet: 1141 / 883,
} as const;

// Merge customized config values if present (injected by Playground)
const {playgroundConfig} = globalThis as {
  playgroundConfig?: Record<string, unknown>;
};
if (playgroundConfig) {
  for (const [key, value] of Object.entries(playgroundConfig)) {
    if (key in CONFIG) {
      Object.assign(CONFIG[key as keyof typeof CONFIG], {value});
    }
  }
}

/**
 * Type helper for reading values in game code
 */
export type ConfigKey = keyof typeof CONFIG;

/**
 * Gets a configuration value by key.
 * @param key The configuration key.
 * @return The configuration value.
 */
export function getConfig<K extends ConfigKey>(
  key: K,
): (typeof CONFIG)[K]['value'] {
  return CONFIG[key].value;
}

/**
 * 1.45x closer top-down gameplay camera zoom multiplier applied atop the base
 * tactical projection (`2.0 * 0.72 * 1.45 = 2.088x` default gameplay zoom).
 */
export const CAMERA_ZOOM = 1.45;

export function getGameplayCameraZoom(): number {
  return (
    getConfig('cameraProjectionBaseline') *
    getConfig('defaultCameraZoom') *
    CAMERA_ZOOM
  );
}

export const PRESETS = {};

export const ASSET_URLS = {
  // Legacy / Static World Props & Item Icons
  agent_vance: 'assets/images/agent_vance.webp',
  bio_husk: 'assets/images/bio_husk.webp',
  crt_save_terminal: 'assets/images/crt_save_terminal.webp',
  emblem_statue: 'assets/images/emblem_statue.webp',
  storage_chest: 'assets/images/storage_chest.webp',
  supply_locker: 'assets/images/supply_locker.webp',
  wooden_crate: 'assets/images/wooden_crate.webp',
  steel_supply_locker: 'assets/images/steel_supply_locker.webp',
  three_emblem_pedestal: 'assets/images/three_emblem_pedestal.webp',
  cryo_containment_pod: 'assets/images/cryo_containment_pod.webp',

  // Live HUD Portraits & Overlord Radio Operator Portrait
  vance_hud_portrait: 'assets/images/new_asset_1795443962233.webp',
  elena_hud_portrait: 'assets/images/new_asset_1795443701311.webp',
  operator_radio_portrait: 'assets/images/operator_radio_portrait.webp',

  // Supporting & Bonus Cast Portraits & World Sprites
  daniel_vance_portrait: 'assets/images/daniel_vance_portrait.webp',
  daniel_vance_world_sprite: 'assets/images/daniel_vance_world_sprite.webp',
  shiba_command_portrait: 'assets/images/shiba_command_portrait.webp',
  shiba_command_sprite: 'assets/images/shiba_command_sprite.webp',
  mrluke_architect_portrait: 'assets/images/mrluke_architect_portrait.webp',
  mrluke_architect_sprite: 'assets/images/mrluke_architect_sprite.webp',

  // Weapons, Upgrades, Healing, Battery & Key Icons
  pistol_9mm: 'assets/images/pistol_9mm.webp',
  revolver_38_icon: 'assets/images/revolver_38_icon.webp',
  combat_knife: 'assets/images/combat_knife.webp',
  combat_knife_icon: 'assets/images/combat_knife_icon.webp',
  arc_stun_baton_icon: 'assets/images/arc_stun_baton_icon.webp',
  riot_shotgun_icon: 'assets/images/riot_shotgun_icon.webp',
  grenade_launcher_icon: 'assets/images/grenade_launcher_icon.webp',
  tactical_smg_icon: 'assets/images/tactical_smg_icon.webp',
  heavy_magnum_icon: 'assets/images/heavy_magnum_icon.webp',
  side_pouch_icon: 'assets/images/side_pouch_icon.webp',
  green_herb: 'assets/images/green_herb.webp',
  red_herb: 'assets/images/red_herb.webp',
  bio_stimulant_icon: 'assets/images/bio_stimulant_icon.webp',
  lithium_battery_icon: 'assets/images/lithium_battery_icon.webp',
  emblem_medallions_icon: 'assets/images/emblem_medallions_icon.webp',
  ammo_box_9mm: 'assets/images/ammo_box_9mm.webp',
  gunpowder_jar: 'assets/images/gunpowder_jar.webp',
  save_disk: 'assets/images/save_disk.webp',
  item_ammo_38: 'assets/images/item_ammo_38.webp',
  item_ammo_smg: 'assets/images/item_ammo_smg.webp',
  item_ammo_shotgun: 'assets/images/item_ammo_shotgun.webp',
  item_ammo_magnum: 'assets/images/item_ammo_magnum.webp',
  item_ammo_cryo_cell: 'assets/images/item_ammo_cryo_cell.webp',
  item_ammo_acid_rounds: 'assets/images/item_ammo_acid_rounds.webp',
  item_ammo_incendiary_rounds: 'assets/images/item_ammo_incendiary_rounds.webp',
  item_flashbang: 'assets/images/item_flashbang.webp',
  item_frag_grenade: 'assets/images/item_frag_grenade.webp',
  item_blue_herb: 'assets/images/item_blue_herb.webp',
  item_med_spray: 'assets/images/item_med_spray.webp',
  item_antidote_gel: 'assets/images/item_antidote_gel.webp',
  item_enhanced_biogel: 'assets/images/item_enhanced_biogel.webp',
  item_chem_fluid: 'assets/images/item_chem_fluid.webp',
  item_scrap_metal: 'assets/images/item_scrap_metal.webp',
  item_high_grade_gunpowder: 'assets/images/item_high_grade_gunpowder.webp',
  item_glass_bottle: 'assets/images/item_glass_bottle.webp',
  item_bolt_cutters: 'assets/images/item_bolt_cutters.webp',
  item_keycard_alpha: 'assets/images/item_keycard_alpha.webp',
  item_security_override_card: 'assets/images/item_security_override_card.webp',
  item_lab_access_badge: 'assets/images/item_lab_access_badge.webp',
  item_silver_directors_key: 'assets/images/item_silver_directors_key.webp',
  item_upgrade_extended_barrel: 'assets/images/item_upgrade_extended_barrel.webp',
  item_upgrade_reinforced_stock: 'assets/images/item_upgrade_reinforced_stock.webp',
  item_upgrade_custom_parts: 'assets/images/item_upgrade_custom_parts.webp',
  item_ballistic_vest: 'assets/images/item_ballistic_vest.webp',
  item_hazmat_coat: 'assets/images/item_hazmat_coat.webp',

  // 16:9 Room Floor Textures & Menu Backdrop
  sector09_menu_backdrop_bg: 'assets/images/sector09_menu_backdrop_bg.webp',
  floor_1f_upper_facility_bg: 'assets/images/floor_1f_upper_facility_bg.webp',
  zone_1f_base_tile: 'assets/images/zone_1f_base_tile.webp',
  zone_1f_props_atlas: 'assets/images/zone_1f_props_atlas.webp',
  zone_1f_props_ext_atlas: 'assets/images/zone_1f_props_ext_atlas.webp',
  zone_b1_base_tile: 'assets/images/zone_b1_base_tile.webp',
  zone_b1_props_atlas: 'assets/images/zone_b1_props_atlas.webp',
  zone_b2_base_tile: 'assets/images/zone_b2_base_tile.webp',
  zone_b2_props_atlas: 'assets/images/zone_b2_props_atlas.webp',
  floor_b1_containment_bg: 'assets/images/floor_b1_containment_bg.webp',
  floor_b2_bio_reactor_bg: 'assets/images/floor_b2_bio_reactor_bg.webp',
  safe_room_sanctuary_bg: 'assets/images/safe_room_sanctuary_bg.webp',

  // 4:3 Pre-Rendered Extraction Wave Backgrounds (1200x896)
  ext_bg_wave1_atrium: 'assets/images/ext_bg_wave1_atrium.webp',
  ext_bg_wave2_flooded: 'assets/images/ext_bg_wave2_flooded.webp',
  ext_bg_wave3_reactor: 'assets/images/ext_bg_wave3_reactor.webp',

  // Phase 1 Individual World Props & Floor Decals
  prop_fuel_drum: './assets/images/prop_fuel_drum.webp',
  prop_shock_conduit: './assets/images/prop_shock_conduit.webp',
  prop_cryo_canister: './assets/images/prop_cryo_canister.webp',
  prop_security_relay: './assets/images/prop_security_relay.webp',
  prop_time_pylon: './assets/images/prop_time_pylon.webp',
  prop_drop_pod: './assets/images/prop_drop_pod.webp',
  prop_extraction_flare: './assets/images/prop_extraction_flare.webp',
  prop_steel_pillar_heavy: './assets/images/prop_steel_pillar_heavy.webp',
  prop_cryo_reactor_core: './assets/images/prop_cryo_reactor_core.webp',
  prop_medical_gurney: './assets/images/prop_medical_gurney.webp',
  prop_facility_desk: './assets/images/prop_facility_desk.webp',
  prop_server_workbench: './assets/images/prop_server_workbench.webp',
  decal_acid_bio_pool: './assets/images/decal_acid_bio_pool.webp',
  decal_scorch_splatter: './assets/images/decal_scorch_splatter.webp',

  // 1. Agent Vance Animated Sprite Strips (8192x512, 16 frames @ 512x512)
  vance_idle: 'assets/images/new_asset_1795440935241_idle.webp',
  vance_walk: 'assets/images/new_asset_1795440935241_walk.webp',
  vance_run: 'assets/images/new_asset_1795440935241_run.webp',
  vance_attack: 'assets/images/new_asset_1795440935241_attack.webp',
  vance_hurt: 'assets/images/new_asset_1795440935241_hurt.webp',
  vance_death: 'assets/images/new_asset_1795440935241_death.webp',

  // 1b. Marcus Vance Reference-Locked Pre-Baked Weapon-Stance Sheets
  vance_traversal_sheet: 'assets/images/vance_traversal_sheet.webp',
  vance_knife_sheet: 'assets/images/vance_knife_sheet.webp',
  vance_pistol_sheet: 'assets/images/vance_pistol_sheet.webp',
  vance_heavy_sheet: 'assets/images/vance_heavy_sheet.webp',

  // 1c. Phase A/B/C 8-Directional Weaponless Operative + Shared Arsenal/FX Atlases
  vance_8dir_pilot_atlas: 'assets/images/vance_8dir_pilot_atlas.webp',
  elena_8dir_pilot_atlas: 'assets/images/elena_8dir_pilot_atlas.webp',
  weapons_fx_pilot_atlas: 'assets/images/weapons_fx_pilot_atlas.webp',
  weapons_atlas: 'assets/images/weapons_atlas.webp',

  // 2. Dr. Elena Rostova Animated Sprite Strips (8192x512, 16 frames @ 512x512)
  elena_idle: 'assets/images/new_asset_1795441919968_idle.webp',
  elena_walk: 'assets/images/new_asset_1795441919968_walk.webp',
  elena_run: 'assets/images/new_asset_1795441919968_run.webp',
  elena_attack: 'assets/images/new_asset_1795441919968_attack.webp',
  elena_hurt: 'assets/images/new_asset_1795441919968_hurt.webp',
  elena_death: 'assets/images/new_asset_1795441919968_death.webp',

  // 2b. Dr. Elena Rostova Reference-Locked Pre-Baked Weapon-Stance Sheets
  elena_traversal_sheet: 'assets/images/elena_traversal_sheet.webp',
  elena_baton_sheet: 'assets/images/elena_baton_sheet.webp',
  elena_pistol_sheet: 'assets/images/elena_pistol_sheet.webp',
  elena_heavy_sheet: 'assets/images/elena_heavy_sheet.webp',

  // 3. Bio-Husk Animated Sprite Strips (8192x512, 16 frames @ 512x512)
  husk_idle: 'assets/images/new_asset_1795442410360_idle.webp',
  husk_walk: 'assets/images/new_asset_1795442410360_walk.webp',
  husk_run: 'assets/images/new_asset_1795442410360_run.webp',
  husk_attack: 'assets/images/new_asset_1795442410360_attack.webp',
  husk_hurt: 'assets/images/new_asset_1795442410360_hurt.webp',
  husk_death: 'assets/images/new_asset_1795442410360_death.webp',

  // 4. Blind Crawler Animated Sprite Strips (8192x512, 16 frames @ 512x512)
  crawler_idle: 'assets/images/new_asset_1795444102721_idle.webp',
  crawler_walk: 'assets/images/new_asset_1795444102721_walk.webp',
  crawler_human_crawl: 'assets/images/new_asset_1795444102721_human_crawl.webp',
  crawler_run: 'assets/images/new_asset_1795444102721_run.webp',
  crawler_attack: 'assets/images/new_asset_1795444102721_attack.webp',
  crawler_hurt: 'assets/images/new_asset_1795444102721_hurt.webp',
  crawler_death: 'assets/images/new_asset_1795444102721_death.webp',

  // 5. Acid Spitter Animated Sprite Strips (8192x512, 16 frames @ 512x512)
  spitter_idle: 'assets/images/acid_spitter_enemy_sheet_idle.webp',
  spitter_walk: 'assets/images/acid_spitter_enemy_sheet_walk.webp',
  spitter_run: 'assets/images/acid_spitter_enemy_sheet_run.webp',
  spitter_attack: 'assets/images/acid_spitter_enemy_sheet_attack.webp',
  spitter_hurt: 'assets/images/acid_spitter_enemy_sheet_hurt.webp',
  spitter_death: 'assets/images/acid_spitter_enemy_sheet_death.webp',

  // 6. Armored Riot-Husk Animated Sprite Strips (8192x512, 16 frames @ 512x512)
  riot_idle: 'assets/images/riot_husk_enemy_sheet_idle.webp',
  riot_walk: 'assets/images/riot_husk_enemy_sheet_walk.webp',
  riot_run: 'assets/images/riot_husk_enemy_sheet_run.webp',
  riot_attack: 'assets/images/riot_husk_enemy_sheet_attack.webp',
  riot_hurt: 'assets/images/riot_husk_enemy_sheet_hurt.webp',
  riot_death: 'assets/images/riot_husk_enemy_sheet_death.webp',

  // 7. Bio-Warden Stalker Animated Sprite Strips (8192x512, 16 frames @ 512x512)
  warden_idle: 'assets/images/bio_warden_stalker_sheet_idle.webp',
  warden_walk: 'assets/images/bio_warden_stalker_sheet_walk.webp',
  warden_run: 'assets/images/bio_warden_stalker_sheet_run.webp',
  warden_attack: 'assets/images/bio_warden_stalker_sheet_attack.webp',
  warden_hurt: 'assets/images/bio_warden_stalker_sheet_hurt.webp',
  warden_death: 'assets/images/bio_warden_stalker_sheet_death.webp',

  // 8. Boss 1: Subject-04 Goliath Animated Sprite Strips (8192x512, 16 frames @ 512x512)
  boss1_idle: 'assets/images/boss1_goliath_sheet_idle.webp',
  boss1_walk: 'assets/images/boss1_goliath_sheet_walk.webp',
  boss1_run: 'assets/images/boss1_goliath_sheet_run.webp',
  boss1_attack: 'assets/images/boss1_goliath_sheet_attack.webp',
  boss1_hurt: 'assets/images/boss1_goliath_sheet_hurt.webp',
  boss1_death: 'assets/images/boss1_goliath_sheet_death.webp',

  // 9. Boss 2: Botanical Hydra Animated Sprite Strips (8192x512, 16 frames @ 512x512)
  boss2_idle: 'assets/images/boss2_botanical_hydra_sheet_idle.webp',
  boss2_walk: 'assets/images/boss2_botanical_hydra_sheet_walk.webp',
  boss2_run: 'assets/images/boss2_botanical_hydra_sheet_run.webp',
  boss2_attack: 'assets/images/boss2_botanical_hydra_sheet_attack.webp',
  boss2_hurt: 'assets/images/boss2_botanical_hydra_sheet_hurt.webp',
  boss2_death: 'assets/images/boss2_botanical_hydra_sheet_death.webp',

  // 10. Boss 3: Apex Bio-Warden Animated Sprite Strips (8192x512, 16 frames @ 512x512)
  boss3_idle: 'assets/images/boss3_apex_warden_idle.webp',
  boss3_walk: 'assets/images/boss3_apex_warden_walk.webp',
  boss3_run: 'assets/images/boss3_apex_warden_run.webp',
  boss3_attack: 'assets/images/boss3_apex_warden_attack.webp',
  boss3_hurt: 'assets/images/boss3_apex_warden_hurt.webp',
  boss3_death: 'assets/images/boss3_apex_warden_death.webp',
} as const;

export const BGM_URLS = {
  MAIN_THEME: 'assets/audio/main_theme_bgm.mp3',
  SAFE_ROOM: 'assets/audio/safe_room_theme_bgm.mp3',
  safeRoom: 'assets/audio/safe_room_piano_bgm.mp3',
  corridor: 'assets/audio/sector09_corridors_bgm.mp3',
  boss: 'assets/audio/bio_warden_boss_bgm.mp3',
} as const;

export const LOCKER_CODE_1F = '0914';
export const INVENTORY_SLOTS = 6;
export const STORAGE_SLOTS = 12;
export const TOTAL_1F_ROOMS = 11;
export const TOTAL_B1_ROOMS = 14;
export const TOTAL_B2_ROOMS = 15;
export const TOTAL_FACILITY_ROOMS = 40;

/**
 * Canonical 1:1 Real-Time `ZERO HOUR` Chronometer (`1 real second = 1 clock second` -> `00:00:00` Midnight):
 * Locked across ALL difficulties (`STANDARD`, `HARDCORE`, `NIGHTMARE`):
 * - Scenario A (Marcus Vance): `18:00:00` -> `00:00:00` (`21,600` seconds, full 6h window)
 * - Scenario B (Dr. Elena Rostova): `18:15:00` -> `00:00:00` (`20,700` seconds, full 5h 45m window)
 */
export type ZeroHourDifficultyKey = 'standard' | 'hardcore' | 'nightmare';

export const ZERO_HOUR_WINDOW_BY_DIFFICULTY: Record<
  ZeroHourDifficultyKey,
  number
> = {
  standard: 6 * 3600, // 21,600s (18:00:00 -> 00:00:00)
  hardcore: 6 * 3600, // 21,600s (18:00:00 -> 00:00:00)
  nightmare: 6 * 3600, // 21,600s (18:00:00 -> 00:00:00)
};

export const ZERO_HOUR_START_CLOCK_BY_DIFFICULTY: Record<
  ZeroHourDifficultyKey,
  string
> = {
  standard: '18:00:00',
  hardcore: '18:00:00',
  nightmare: '18:00:00',
};

export const ZERO_HOUR_ELENA_STAGGER_SEC = 15 * 60; // +15m staggered entry for Scenario B

export const ZERO_HOUR_START_CLOCK_ELENA_BY_DIFFICULTY: Record<
  ZeroHourDifficultyKey,
  string
> = {
  standard: '18:15:00',
  hardcore: '18:15:00',
  nightmare: '18:15:00',
};

export const ZERO_HOUR_AMBER_THRESHOLD_SEC = 3600; // <= 60:00 remaining (>= 23:00:00)
export const ZERO_HOUR_CRIMSON_THRESHOLD_SEC = 1800; // <= 30:00 remaining (>= 23:30:00 -> TX-11)

// Legacy constant preserved for any external imports (mapped to Standard 6H window)
export const ZERO_HOUR_REAL_DURATION_SEC =
  ZERO_HOUR_WINDOW_BY_DIFFICULTY.standard;
export const ZERO_HOUR_FACILITY_SCALE = 1.0;

export type ZeroHourAlertLevel = 'NORMAL' | 'AMBER' | 'CRIMSON' | 'ZERO_HOUR';

export interface ZeroHourClockReading {
  clockText: string;
  remainingText: string;
  remainingSubLabel: string;
  remainingWholeSec: number;
  alertLevel: ZeroHourAlertLevel;
  isZeroHour: boolean;
}

export function getZeroHourWindowSeconds(
  difficulty: ZeroHourDifficultyKey = 'standard',
  operativeId: 'vance' | 'elena' = 'vance',
): number {
  const base =
    ZERO_HOUR_WINDOW_BY_DIFFICULTY[difficulty] ??
    ZERO_HOUR_WINDOW_BY_DIFFICULTY.standard;
  return operativeId === 'elena'
    ? Math.max(60, base - ZERO_HOUR_ELENA_STAGGER_SEC)
    : base;
}

export function getZeroHourStartClock(
  difficulty: ZeroHourDifficultyKey = 'standard',
  operativeId: 'vance' | 'elena' = 'vance',
): string {
  if (operativeId === 'elena') {
    return (
      ZERO_HOUR_START_CLOCK_ELENA_BY_DIFFICULTY[difficulty] ??
      ZERO_HOUR_START_CLOCK_ELENA_BY_DIFFICULTY.standard
    );
  }
  return (
    ZERO_HOUR_START_CLOCK_BY_DIFFICULTY[difficulty] ??
    ZERO_HOUR_START_CLOCK_BY_DIFFICULTY.standard
  );
}

export function formatHhMmSs(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${hrs.toString().padStart(2, '0')}:${mins
    .toString()
    .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function computeZeroHourClockFromRemaining(
  remainingSeconds: number,
  difficulty: ZeroHourDifficultyKey = 'standard',
  operativeId: 'vance' | 'elena' = 'vance',
): ZeroHourClockReading {
  const windowSec = getZeroHourWindowSeconds(difficulty, operativeId);
  if (!Number.isFinite(remainingSeconds) || remainingSeconds <= 0) {
    return {
      clockText: '00:00:00',
      remainingText: '00:00:00',
      remainingSubLabel: '00:00:00 REMAINING',
      remainingWholeSec: 0,
      alertLevel: 'ZERO_HOUR',
      isZeroHour: true,
    };
  }

  const clampedRem = Math.min(windowSec, Math.max(0, remainingSeconds));
  const elapsedWhole = Math.min(
    windowSec - 1,
    Math.max(0, Math.floor(windowSec - clampedRem)),
  );
  const remWhole = windowSec - elapsedWhole;
  const facilitySecOfDay = (86400 - windowSec + elapsedWhole) % 86400;

  const clockText = formatHhMmSs(facilitySecOfDay);
  const remainingText = formatHhMmSs(remWhole);

  const alertLevel: ZeroHourAlertLevel =
    remWhole <= ZERO_HOUR_CRIMSON_THRESHOLD_SEC
      ? 'CRIMSON'
      : remWhole <= ZERO_HOUR_AMBER_THRESHOLD_SEC
        ? 'AMBER'
        : 'NORMAL';

  return {
    clockText,
    remainingText,
    remainingSubLabel: `${remainingText} REMAINING`,
    remainingWholeSec: remWhole,
    alertLevel,
    isZeroHour: false,
  };
}

export function computeZeroHourClock(
  elapsedRealSec: number,
  difficulty: ZeroHourDifficultyKey = 'standard',
  operativeId: 'vance' | 'elena' = 'vance',
): ZeroHourClockReading {
  const windowSec = getZeroHourWindowSeconds(difficulty, operativeId);
  const safeElapsed = Math.max(0, elapsedRealSec);
  return computeZeroHourClockFromRemaining(
    windowSec - safeElapsed,
    difficulty,
    operativeId,
  );
}

export function formatMidnightClock(
  remainingSeconds: number,
  difficulty: ZeroHourDifficultyKey = 'standard',
  operativeId: 'vance' | 'elena' = 'vance',
): string {
  return computeZeroHourClockFromRemaining(
    remainingSeconds,
    difficulty,
    operativeId,
  ).clockText;
}

/**
 * Sanitizes spoken dialogue, Overlord radio lines, and HUD warning text so
 * ZERO hyphens (`-`), em-dashes (`—`), or en-dashes (`–`) ever appear, while
 * preserving `{cyan:...}` / `[short]` tactical and voice pause tags.
 */
export function sanitizeDialogueAndHudText(raw: string): string {
  if (!raw) return '';
  let out = raw
    // Strip leading dialogue dashes (e.g. "—anyone reading")
    .replace(/^\s*[-—–―−]+\s*/, '')
    // Replace ASCII arrows with " to "
    .replace(/\s*->\s*/g, ' to ')
    // Replace negative HP / Save Disk notations cleanly
    .replace(/\(-(\d+)\s*HP\)/gi, '($1 HP loss)')
    .replace(/-(\d+)\s*SAVE\s*DISK/gi, '$1 SAVE DISK USED')
    .replace(/-(\d+)\s*Save\s*Disk/g, '$1 Save Disk used')
    // Replace em-dashes and en-dashes with clean colons or commas
    .replace(/\s+[—–―]\s+/g, ': ')
    .replace(/[—–―]/g, ', ')
    // Replace numeric ranges like "1 - 4" with "1 to 4"
    .replace(/(\d)\s+-\s+(\d)/g, '$1 to $2')
    // Replace spaced hyphens with clean comma pause
    .replace(/\s+-\s+/g, ', ');

  // Replace hyphens joining words/codes (loop twice for multi-hyphen compounds like "zero-zero-hundred")
  for (let i = 0; i < 3; i++) {
    out = out.replace(/([A-Za-z0-9])\s*-\s*([A-Za-z0-9])/g, '$1 $2');
  }

  // Final sweep removing any residual hyphen / dash / minus codepoint
  out = out
    .replace(/[-—–―−]/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;!?])/g, '$1')
    .replace(/:\s*([,.;!?])/g, '$1')
    .trim();

  return out;
}

export function formatSpeedrunTimerMs(elapsedRealSec: number): string {
  const safe = Math.max(0, elapsedRealSec);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = Math.floor(safe % 60);
  const centis = Math.floor((safe - Math.floor(safe)) * 100);
  if (hrs > 0) {
    return `${hrs.toString().padStart(2, '0')}:${mins
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${centis
      .toString()
      .padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs
    .toString()
    .padStart(2, '0')}.${centis.toString().padStart(2, '0')}`;
}
