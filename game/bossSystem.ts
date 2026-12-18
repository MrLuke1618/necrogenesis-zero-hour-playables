import {THEME} from '../constants';
import {clamp, formatTime, gameAudio} from '../utils/helper';
import {achievementDirector} from './achievementDirector';
import {audioBank} from './audioBank';
import {resolveEnemyDamageSource} from './deathSystem';
import {isDevSandboxRoom} from './devSandbox';
import {foleyEngine} from './foleyEngine';
import {
  computeExtrudedOffset,
  drawDirectionalContactShadow,
  drawDirectionalRimHighlight,
} from './engine25d';
import {rayCircleDistance} from './raycast';
import {
  CollisionSolverOpts,
  SlidingMoveResult,
  clampPosition3Pass,
  solveSlidingMovement3Pass,
  sweepPath3Pass,
} from './collisionSolver';
import {
  rayStandeeHitDistance,
} from './spatialCollision';
import {
  drawUprightStandee25D,
  getBossStandeeTracker,
} from './standeeSprites';
import {DIFFICULTY_SPECS} from './difficulty';
import {
  BossHudSnapshot,
  BreakableCrate,
  DamageSourceInfo,
  DeathBossSubtype,
  DifficultyId,
  EquippedWeapon,
  PooledParticle,
  RectObstacle,
  RoomDefinition,
  RoomId,
  TacticalCalloutTag,
} from './types';

export type ArenaTrapKind = 'steam_valve' | 'cryo_vent' | 'shock_pylon';

export interface ArenaTrapNode {
  id: string;
  roomId: RoomId;
  kind: ArenaTrapKind;
  x: number;
  y: number;
  cooldown: number;
  maxCooldown: number;
  activeEffectTimer: number;
  label: string;
}

export interface BossEncounterRuntime {
  // Boss 1: B1 Main Generator Room — Subject-04: The Goliath
  goliath: {
    active: boolean;
    defeated: boolean;
    x: number;
    y: number;
    vx: number;
    vy: number;
    angle: number;
    hp: number;
    maxHp: number;
    phase: 1 | 2;
    mode:
      | 'DORMANT'
      | 'PURSUIT'
      | 'CHARGE_TELEGRAPH'
      | 'CHARGE'
      | 'SLAM_TELEGRAPH'
      | 'STUNNED'
      | 'DEAD';
    modeTimer: number;
    attackCooldown: number;
    hitFlashTimer: number;
    stridePhase: number;
  };
  // Boss 2: B2 Cryo-Synthesis Lab — The Botanical Hydra
  hydra: {
    active: boolean;
    defeated: boolean;
    x: number;
    y: number;
    angle: number;
    hp: number;
    maxHp: number;
    phase: 1 | 2;
    mode: 'IDLE_LASH' | 'VINE_TELEGRAPH' | 'VINE_SWEEP' | 'DEAD';
    modeTimer: number;
    spitCooldown: number;
    chilledTimer: number;
    acidSuppressTimer: number;
    burningTimer: number;
    hitFlashTimer: number;
    tendrils: {x: number; y: number; phase: number}[];
  };
  difficulty: DifficultyId;
  // Boss 3: B2 Emergency Freight Elevator — Apex Bio-Warden (Unleashed)
  apex: {
    active: boolean;
    defeated: boolean;
    x: number;
    y: number;
    vx: number;
    vy: number;
    angle: number;
    hp: number;
    maxHp: number;
    phase: 1 | 2;
    overdriveActive: boolean;
    huskReinforceTimer: number;
    ascentTargetSec: number;
    mode:
      | 'INTRO_SHED'
      | 'PURSUIT'
      | 'CLAW_TELEGRAPH'
      | 'CLAW_SLASH'
      | 'LEAP_TELEGRAPH'
      | 'STUNNED'
      | 'OBLITERATED';
    modeTimer: number;
    leapTargetX: number;
    leapTargetY: number;
    battleElapsed: number;
    holdoutElapsed: number;
    carapaceShattered: boolean;
    leapHeight?: number;
    shatterBurstTimer?: number;
    railgunDropped: boolean;
    railgunX: number;
    railgunY: number;
    railgunBeamTimer: number;
    railgunBeamAngle: number;
    hitFlashTimer: number;
    stridePhase: number;
    collarArcCooldown?: number;
    hyperArmorTimer?: number;
    tensionFlashTimer?: number;
    shockImmunityTimer?: number;
    meleeCounterCooldown?: number;
  };
  traps: ArenaTrapNode[];
}

export function createInitialBossRuntime(opts?: {
  goliathDefeated?: boolean;
  hydraDefeated?: boolean;
  apexDefeated?: boolean;
  difficulty?: DifficultyId;
}): BossEncounterRuntime {
  const diff: DifficultyId = opts?.difficulty ?? 'standard';
  const gDef = Boolean(opts?.goliathDefeated);
  const hDef = Boolean(opts?.hydraDefeated);
  const aDef = Boolean(opts?.apexDefeated);
  const dSpec = DIFFICULTY_SPECS[diff];
  const hpMult = dSpec.enemyHpMult;
  const gMax = Math.round(920 * hpMult);
  const hMax = Math.round(960 * hpMult);
  const aMax = Math.round((diff === 'nightmare' ? 1480 : 1180) * hpMult);

  return {
    difficulty: diff,
    goliath: {
      active: false,
      defeated: gDef,
      x: 640,
      y: 410,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      hp: gDef ? 0 : gMax,
      maxHp: gMax,
      phase: 1,
      mode: gDef ? 'DEAD' : 'DORMANT',
      modeTimer: 0,
      attackCooldown: 1.8,
      hitFlashTimer: 0,
      stridePhase: 0,
    },
    hydra: {
      active: false,
      defeated: hDef,
      x: 630,
      y: 420,
      angle: 0,
      hp: hDef ? 0 : hMax,
      maxHp: hMax,
      phase: 1,
      mode: hDef ? 'DEAD' : 'IDLE_LASH',
      modeTimer: 2.0,
      spitCooldown: 2.4,
      chilledTimer: 0,
      acidSuppressTimer: 0,
      burningTimer: 0,
      hitFlashTimer: 0,
      tendrils: [
        {x: 465, y: 295, phase: 0.4},
        {x: 795, y: 540, phase: 2.1},
      ],
    },
    apex: {
      active: false,
      defeated: aDef,
      x: 580,
      y: 470,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      hp: aDef ? 0 : aMax,
      maxHp: aMax,
      phase: 1,
      overdriveActive: false,
      huskReinforceTimer: 12.0,
      ascentTargetSec: dSpec.elevatorAscentSec,
      mode: aDef ? 'OBLITERATED' : 'INTRO_SHED',
      modeTimer: 1.1,
      leapTargetX: 580,
      leapTargetY: 360,
      battleElapsed: 0,
      holdoutElapsed: 0,
      carapaceShattered: false,
      leapHeight: 0,
      shatterBurstTimer: 0,
      railgunDropped: false,
      railgunX: 580,
      railgunY: 390,
      railgunBeamTimer: 0,
      railgunBeamAngle: 0,
      hitFlashTimer: 0,
      stridePhase: 0,
      collarArcCooldown: 0,
      hyperArmorTimer: 0,
      tensionFlashTimer: 0,
      shockImmunityTimer: 0,
      meleeCounterCooldown: 0,
    },
    traps: [
      // B1 Main Generator Room — 3 Pressurized Red Steam Valves
      {
        id: 'steam_nw',
        roomId: 'b1_generator',
        kind: 'steam_valve',
        x: 235,
        y: 265,
        cooldown: 0,
        maxCooldown: 10,
        activeEffectTimer: 0,
        label: 'BLAST RED STEAM VALVE',
      },
      {
        id: 'steam_ne',
        roomId: 'b1_generator',
        kind: 'steam_valve',
        x: 1035,
        y: 265,
        cooldown: 0,
        maxCooldown: 10,
        activeEffectTimer: 0,
        label: 'BLAST RED STEAM VALVE',
      },
      {
        id: 'steam_south',
        roomId: 'b1_generator',
        kind: 'steam_valve',
        x: 435,
        y: 555,
        cooldown: 0,
        maxCooldown: 10,
        activeEffectTimer: 0,
        label: 'BLAST RED STEAM VALVE',
      },
      // B2 Cryo-Synthesis Lab — 4 Cryo-Cooling Vents
      {
        id: 'cryo_nw',
        roomId: 'b2_cryolab',
        kind: 'cryo_vent',
        x: 285,
        y: 195,
        cooldown: 0,
        maxCooldown: 11,
        activeEffectTimer: 0,
        label: 'VENT CRYO-NITROGEN',
      },
      {
        id: 'cryo_ne',
        roomId: 'b2_cryolab',
        kind: 'cryo_vent',
        x: 1085,
        y: 195,
        cooldown: 0,
        maxCooldown: 11,
        activeEffectTimer: 0,
        label: 'VENT CRYO-NITROGEN',
      },
      {
        id: 'cryo_sw',
        roomId: 'b2_cryolab',
        kind: 'cryo_vent',
        x: 285,
        y: 615,
        cooldown: 0,
        maxCooldown: 11,
        activeEffectTimer: 0,
        label: 'VENT CRYO-NITROGEN',
      },
      {
        id: 'cryo_se',
        roomId: 'b2_cryolab',
        kind: 'cryo_vent',
        x: 1085,
        y: 615,
        cooldown: 0,
        maxCooldown: 11,
        activeEffectTimer: 0,
        label: 'VENT CRYO-NITROGEN',
      },
      // B2 Emergency Freight Elevator — 4 Corner Shock-Pylons
      {
        id: 'pylon_nw',
        roomId: 'b2_elevator',
        kind: 'shock_pylon',
        x: 220,
        y: 185,
        cooldown: 0,
        maxCooldown: 10,
        activeEffectTimer: 0,
        label: 'DISCHARGE SHOCK-PYLON',
      },
      {
        id: 'pylon_ne',
        roomId: 'b2_elevator',
        kind: 'shock_pylon',
        x: 940,
        y: 185,
        cooldown: 0,
        maxCooldown: 10,
        activeEffectTimer: 0,
        label: 'DISCHARGE SHOCK-PYLON',
      },
      {
        id: 'pylon_sw',
        roomId: 'b2_elevator',
        kind: 'shock_pylon',
        x: 220,
        y: 575,
        cooldown: 0,
        maxCooldown: 10,
        activeEffectTimer: 0,
        label: 'DISCHARGE SHOCK-PYLON',
      },
      {
        id: 'pylon_se',
        roomId: 'b2_elevator',
        kind: 'shock_pylon',
        x: 940,
        y: 575,
        cooldown: 0,
        maxCooldown: 10,
        activeEffectTimer: 0,
        label: 'DISCHARGE SHOCK-PYLON',
      },
    ],
  };
}

export function getActiveBossHudSnapshot(
  rt: BossEncounterRuntime,
  roomId: RoomId,
  neutralizerInjected = true,
): BossHudSnapshot | null {
  if (
    (roomId === 'b1_generator' || roomId === 'sector_00') &&
    rt.goliath.active &&
    !rt.goliath.defeated &&
    rt.goliath.hp > 0
  ) {
    return {
      id: 'goliath',
      title: 'SUBJECT 04: THE GOLIATH',
      subtitle:
        rt.goliath.mode === 'STUNNED'
          ? 'STUNNED // SHOULDER EYE EXPOSED [2.4x CRIT]'
          : rt.goliath.phase === 2
            ? 'PHASE 2 // ENRAGED CATWALK JUGGERNAUT'
            : 'PHASE 1 // LURE INTO PILLARS OR RED STEAM VALVES',
      hp: Math.ceil(rt.goliath.hp),
      maxHp: rt.goliath.maxHp,
      phase: rt.goliath.phase,
      statusTag: rt.goliath.mode === 'STUNNED' ? 'EYE EXPOSED' : undefined,
      accentColor: '#F4A261',
    };
  }
  if (
    (roomId === 'b2_cryolab' || roomId === 'sector_00') &&
    rt.hydra.active &&
    !rt.hydra.defeated &&
    rt.hydra.hp > 0
  ) {
    const frozen = rt.hydra.chilledTimer > 0;
    return {
      id: 'hydra',
      title: 'THE BOTANICAL HYDRA',
      subtitle: frozen
        ? `FLASH FROZEN (${rt.hydra.chilledTimer.toFixed(1)}s) // REGEN HALTED [2.2x DMG]`
        : rt.hydra.phase === 2
          ? 'PHASE 2 // RAPID REGEN ACTIVE: ENGAGE CRYO VENTS!'
          : 'PHASE 1 // REGENERATING: CYCLE 4 CRYO COOLING VENTS!',
      hp: Math.ceil(rt.hydra.hp),
      maxHp: rt.hydra.maxHp,
      phase: rt.hydra.phase,
      statusTag: frozen ? 'FROZEN SOLID' : 'REGENERATING',
      accentColor: frozen ? '#67E8F9' : '#84CC16',
    };
  }
  if (
    (roomId === 'b2_elevator' ||
      roomId === 'sector_00' ||
      isDevSandboxRoom(roomId) ||
      roomId.startsWith('ext_')) &&
    rt.apex.active &&
    !rt.apex.defeated &&
    (rt.apex.hp > 0 || rt.apex.railgunBeamTimer > 0)
  ) {
    const isShattered =
      roomId === 'sector_00' ||
      isDevSandboxRoom(roomId) ||
      roomId.startsWith('ext_') ||
      neutralizerInjected;
    const isNightmareElevator =
      rt.difficulty === 'nightmare' && roomId === 'b2_elevator';
    const holdoutLeft = Math.max(
      0,
      Math.ceil(
        isNightmareElevator
          ? rt.apex.ascentTargetSec - rt.apex.battleElapsed
          : 45 - rt.apex.holdoutElapsed,
      ),
    );
    return {
      id: 'apex_warden',
      title: 'APEX BIO WARDEN (DR. JULIAN THORNE UNLEASHED)',
      subtitle: !isShattered
        ? `CORE NOT NEUTRALIZED // REGENERATING CARAPACE! SURVIVE ${holdoutLeft}s ASCENT!`
        : rt.apex.overdriveActive
          ? rt.apex.railgunDropped
            ? `APEX OVERDRIVE // HUSK BREACH DETECTED // RAILGUN READY [E] (${formatTime(holdoutLeft)})`
            : `APEX OVERDRIVE // HUSK BREACH DETECTED // ASCENT ${formatTime(holdoutLeft)} REMAINING`
          : rt.apex.railgunDropped
            ? 'CEILING EMERGENCY RAILGUN DETACHED [E] // OR FINISH HIM WITH LETHAL FIREPOWER!'
              : roomId.startsWith('ext_')
                ? 'WAVE BOSS // REGENERATIVE CARAPACE SHATTERED [FULL LETHAL DMG]!'
                : isNightmareElevator
                  ? `FREIGHT ELEVATOR ASCENT ${formatTime(holdoutLeft)} // CARAPACE SHATTERED`
                  : 'CRYO NEUTRALIZER ACTIVE // REGENERATIVE CARAPACE SHATTERED [FULL LETHAL DMG]!',
      hp: Math.ceil(rt.apex.hp),
      maxHp: rt.apex.maxHp,
      phase: rt.apex.phase,
      statusTag: !isShattered
        ? `REGENERATING (${holdoutLeft}s)`
        : rt.apex.overdriveActive
          ? `APEX OVERDRIVE (${formatTime(holdoutLeft)})`
          : rt.apex.railgunDropped
            ? 'RAILGUN READY'
            : isNightmareElevator
              ? `ASCENT ${formatTime(holdoutLeft)}`
              : 'CARAPACE SHATTERED',
      accentColor: !isShattered
        ? '#D90429'
        : rt.apex.overdriveActive
          ? '#FF1E42'
          : rt.apex.railgunDropped
            ? '#67E8F9'
            : '#2EC4B6',
      railgunReady: rt.apex.railgunDropped,
    };
  }
  return null;
}

export function triggerArenaTrapNode(
  rt: BossEncounterRuntime,
  trap: ArenaTrapNode,
  spawnParticles: (
    x: number,
    y: number,
    count: number,
    kind: PooledParticle['kind'],
    color: string,
  ) => void,
  onSubtitle: (msg: string) => void,
  onBossDefeated: (bossId: 'goliath' | 'hydra' | 'apex_warden', x: number, y: number) => void,
  neutralizerInjected = true,
  onCryoVentFlashFreeze?: (x: number, y: number, roomId: RoomId) => void,
  listenerX?: number,
  listenerY?: number,
): boolean {
  if (trap.cooldown > 0) return false;
  trap.cooldown = trap.maxCooldown;
  trap.activeEffectTimer = 1.65;

  if (trap.kind === 'steam_valve') {
    gameAudio.playSteamValveBlast();
    spawnParticles(trap.x, trap.y, 18, 'frost', '#FFF3B0');
    const g = rt.goliath;
    if (!g.defeated && Math.hypot(g.x - trap.x, g.y - trap.y) <= 255) {
      g.active = true;
      g.hp = Math.max(0, g.hp - g.maxHp * 0.22);
      g.hitFlashTimer = 0.25;
      if (g.hp <= 0) {
        g.hp = 0;
        g.defeated = true;
        g.mode = 'DEAD';
        onBossDefeated('goliath', g.x, g.y);
      } else {
        g.mode = 'STUNNED';
        g.modeTimer = 3.6;
        audioBank.playSpatialSfx('SFX_ENEMY_STAGGER', {
          sourceX: g.x,
          sourceY: g.y,
          listenerX: listenerX ?? trap.x,
          listenerY: listenerY ?? trap.y,
          maxDistance: 720,
          rateJitter: 0.04,
          gain: 0.92,
        });
        if (g.hp <= g.maxHp * 0.5 && g.phase === 1) {
          g.phase = 2;
          audioBank.playSpatialSfx('SFX_BOSS_WARDEN_ROAR', {
            sourceX: g.x,
            sourceY: g.y,
            listenerX: listenerX ?? trap.x,
            listenerY: listenerY ?? trap.y,
            maxDistance: 720,
            minGain: 0.32,
            rateJitter: 0.03,
          });
        }
        onSubtitle(
          'SCALDING STEAM HIT! Subject-04 stunned — shoot the glowing orange shoulder eye!',
        );
      }
    } else {
      onSubtitle(
        'STEAM VENTED! Lure Subject-04 near a Red Steam Valve before venting (re-arms in 10s).',
      );
    }
    return true;
  }

  if (trap.kind === 'cryo_vent') {
    audioBank.playSpatialSfx('SFX_BOSS_CRYO_VENT', {
      sourceX: trap.x,
      sourceY: trap.y,
      listenerX: listenerX ?? trap.x,
      listenerY: listenerY ?? trap.y,
      maxDistance: 720,
      minGain: 0.35,
      rateJitter: 0.03,
    });
    spawnParticles(trap.x, trap.y, 16, 'frost', '#67E8F9');
    onCryoVentFlashFreeze?.(trap.x, trap.y, trap.roomId);

    if (trap.roomId.startsWith('ext_')) {
      const ap = rt.apex;
      if (
        ap.active &&
        !ap.defeated &&
        ap.mode !== 'OBLITERATED' &&
        Math.hypot(ap.x - trap.x, ap.y - trap.y) <= 255
      ) {
        ap.hitFlashTimer = 0.24;
        ap.mode = 'STUNNED';
        ap.modeTimer = 3.0;
        ap.hp = Math.max(0, ap.hp - ap.maxHp * 0.14);
        spawnParticles(ap.x, ap.y, 22, 'frost', '#67E8F9');
        if (ap.hp <= 0) {
          ap.hp = 0;
          ap.defeated = true;
          ap.active = false;
          ap.mode = 'OBLITERATED';
          gameAudio.playLevelUpStinger();
          onBossDefeated('apex_warden', ap.x, ap.y);
          return true;
        }
      }
      onSubtitle(
        'CRYO VENT FLASH FREEZE! Sub zero nitrogen cloud froze nearby hostiles!',
      );
      return true;
    }

    const hy = rt.hydra;
    if (!hy.defeated) {
      hy.active = true;
      spawnParticles(hy.x, hy.y, 22, 'frost', '#67E8F9');
      hy.chilledTimer = 8.5;
      hy.hp = Math.max(0, hy.hp - hy.maxHp * 0.18);
      hy.hitFlashTimer = 0.24;
      if (hy.hp <= 0) {
        hy.hp = 0;
        hy.defeated = true;
        hy.mode = 'DEAD';
        onBossDefeated('hydra', hy.x, hy.y);
      } else {
        if (hy.hp <= hy.maxHp * 0.5 && hy.phase === 1) {
          hy.phase = 2;
          audioBank.playSpatialSfx('SFX_BOSS_WARDEN_ROAR', {
            sourceX: hy.x,
            sourceY: hy.y,
            listenerX: listenerX ?? trap.x,
            listenerY: listenerY ?? trap.y,
            maxDistance: 720,
            minGain: 0.32,
            rateJitter: 0.03,
          });
        }
        onSubtitle(
          'CRYO VENT FLASH FREEZE! Botanical Hydra frozen solid (Regen halted + 2.2x Damage)!',
        );
      }
    }
    return true;
  }

  if (trap.kind === 'shock_pylon') {
    gameAudio.playStunBatonArc(true);
    spawnParticles(trap.x, trap.y, 16, 'shock', '#67E8F9');
    const ap = rt.apex;
    if (!ap.defeated && ap.mode !== 'OBLITERATED') {
      ap.hitFlashTimer = 0.24;
      ap.mode = 'STUNNED';
      ap.modeTimer = 2.6;
      audioBank.playSpatialSfx('SFX_ENEMY_STAGGER', {
        sourceX: ap.x,
        sourceY: ap.y,
        listenerX: listenerX ?? trap.x,
        listenerY: listenerY ?? trap.y,
        maxDistance: 720,
        rateJitter: 0.04,
        gain: 0.92,
      });
      spawnParticles(ap.x, ap.y, 16, 'shock', '#FFF3B0');
      if (!neutralizerInjected) {
        ap.hp = Math.max(ap.maxHp * 0.35, ap.hp - ap.maxHp * 0.08);
        onSubtitle(
          'SHOCK-PYLON ARC! Apex Bio-Warden staggered (Carapace un-neutralized — hold out on the rising platform)!',
        );
        return true;
      }
      const nmAscentFloor =
        rt.difficulty === 'nightmare' && ap.battleElapsed < ap.ascentTargetSec - 25
          ? Math.ceil(ap.maxHp * 0.08)
          : 0;
      ap.hp = Math.max(nmAscentFloor, ap.hp - ap.maxHp * 0.16);
      if (ap.hp <= 0) {
        ap.hp = 0;
        ap.mode = 'OBLITERATED';
        ap.railgunBeamTimer = 1.15;
        audioBank.playSpatialSfx('SFX_BOSS_WARDEN_ROAR', {
          sourceX: ap.x,
          sourceY: ap.y,
          listenerX: listenerX ?? trap.x,
          listenerY: listenerY ?? trap.y,
          maxDistance: 720,
          minGain: 0.36,
          rateJitter: 0.03,
        });
        gameAudio.playLevelUpStinger();
        spawnParticles(ap.x, ap.y, 32, 'frost', '#67E8F9');
        onSubtitle(
          'HIGH VOLTAGE PYLON SHATTERED APEX BIO WARDEN // PERMANENTLY DEFEATED!',
        );
        return true;
      }
      if (ap.hp <= ap.maxHp * 0.55 && ap.phase === 1) {
        ap.phase = 2;
        audioBank.playSpatialSfx('SFX_BOSS_WARDEN_ROAR', {
          sourceX: ap.x,
          sourceY: ap.y,
          listenerX: listenerX ?? trap.x,
          listenerY: listenerY ?? trap.y,
          maxDistance: 720,
          minGain: 0.34,
          rateJitter: 0.03,
        });
      }
      if (
        ap.hp <= ap.maxHp * 0.3 &&
        !ap.railgunDropped &&
        (rt.difficulty !== 'nightmare' ||
          ap.battleElapsed >= ap.ascentTargetSec - 30)
      ) {
        ap.railgunDropped = true;
        gameAudio.playLevelUpStinger();
        onSubtitle(
          'CEILING EMERGENCY RAILGUN DETACHED AT CENTER PLATFORM [E] // OR FINISH HIM WITH FIREARMS!',
        );
      } else {
        onSubtitle(
          'SHOCK PYLON ARC! Shattered carapace exposed: pour lethal fire into him!',
        );
      }
    }
    return true;
  }

  return false;
}

export function fireEmergencyRailgunClimax(
  rt: BossEncounterRuntime,
  playerX: number,
  playerY: number,
  spawnParticles: (
    x: number,
    y: number,
    count: number,
    kind: PooledParticle['kind'],
    color: string,
  ) => void,
  onSubtitle: (msg: string) => void,
): boolean {
  const ap = rt.apex;
  if (!ap.active || ap.defeated || !ap.railgunDropped) return false;
  ap.railgunBeamAngle = Math.atan2(ap.y - playerY, ap.x - playerX);
  ap.railgunBeamTimer = 1.35;
  ap.hp = 0;
  ap.mode = 'OBLITERATED';
  gameAudio.playRailgunObliterate();
  spawnParticles(ap.x, ap.y, 38, 'shock', '#67E8F9');
  spawnParticles(ap.x, ap.y, 26, 'blood', '#D90429');
  onSubtitle(
    'ELECTROMAGNETIC RAILGUN DISCHARGED — APEX BIO-WARDEN OBLITERATED! ASCENDING TO SURFACE!',
  );
  return true;
}

export function applyRayHitToBossesAndTraps(opts: {
  rt: BossEncounterRuntime;
  roomId: RoomId;
  ox: number;
  oy: number;
  angle: number;
  maxDist: number;
  damage: number;
  focusedShot: boolean;
  weapon: EquippedWeapon;
  neutralizerInjected?: boolean;
  spawnParticles: (
    x: number,
    y: number,
    count: number,
    kind: PooledParticle['kind'],
    color: string,
  ) => void;
  onSubtitle: (msg: string) => void;
  onBossDefeated: (
    bossId: 'goliath' | 'hydra' | 'apex_warden',
    x: number,
    y: number,
  ) => void;
  onBossDamaged?: () => void;
  onCryoVentFlashFreeze?: (x: number, y: number, roomId: RoomId) => void;
  onTacticalCallout?: (x: number, y: number, tag: TacticalCalloutTag) => void;
}): boolean {
  const {
    rt,
    roomId,
    ox,
    oy,
    angle,
    maxDist,
    damage,
    focusedShot,
    weapon,
    neutralizerInjected = true,
    spawnParticles,
    onSubtitle,
    onBossDefeated,
    onBossDamaged,
    onCryoVentFlashFreeze,
    onTacticalCallout,
  } = opts;

  // 1. Check if shot hits a ready Arena Trap Latch (both chest-height wheel & floor base)!
  for (const trap of rt.traps) {
    if (trap.roomId !== roomId || trap.cooldown > 0) continue;
    const td = rayStandeeHitDistance(
      ox,
      oy,
      angle,
      trap.x,
      trap.y,
      25,
      18,
      maxDist,
      rayCircleDistance,
    );
    if (td !== null) {
      triggerArenaTrapNode(
        rt,
        trap,
        spawnParticles,
        onSubtitle,
        onBossDefeated,
        neutralizerInjected,
        onCryoVentFlashFreeze,
        ox,
        oy,
      );
      return true;
    }
  }

  // 2. Check Boss 1: Goliath (chest + base standee hitboxes)
  if (
    (roomId === 'b1_generator' ||
      (roomId === 'sector_00' && rt.goliath.active)) &&
    !rt.goliath.defeated
  ) {
    const g = rt.goliath;
    const gd = rayStandeeHitDistance(
      ox,
      oy,
      angle,
      g.x,
      g.y,
      40,
      58,
      maxDist,
      rayCircleDistance,
    );
    if (gd !== null) {
      if (!g.active) {
        g.active = true;
        g.mode = 'PURSUIT';
        audioBank.playSpatialSfx('SFX_BOSS_WARDEN_ROAR', {
          sourceX: g.x,
          sourceY: g.y,
          listenerX: ox,
          listenerY: oy,
          maxDistance: 720,
          minGain: 0.34,
          rateJitter: 0.03,
        });
      }
      const critMult =
        g.mode === 'STUNNED' ? (focusedShot ? 2.6 : 2.1) : focusedShot ? 1.25 : 0.85;
      g.hp = Math.max(0, g.hp - damage * critMult);
      g.hitFlashTimer = 0.14;
      const isHeavyBossHit =
        g.mode === 'STUNNED' ||
        focusedShot ||
        weapon === 'shotgun_riot' ||
        weapon === 'magnum_44' ||
        weapon === 'rail_pistol' ||
        weapon === 'aegis_disruptor';
      audioBank.playSpatialSfx(
        isHeavyBossHit ? 'SFX_HIT_FLESH_HEAVY' : 'SFX_HIT_FLESH_LIGHT',
        {
          sourceX: g.x,
          sourceY: g.y,
          listenerX: ox,
          listenerY: oy,
          maxDistance: 720,
          rateJitter: 0.04,
          gain: 0.9,
        },
      );
      spawnParticles(
        g.x,
        g.y,
        g.mode === 'STUNNED' ? 12 : 6,
        g.mode === 'STUNNED' ? 'spark' : 'blood',
        g.mode === 'STUNNED' ? '#F4A261' : '#D90429',
      );
      if (g.hp <= g.maxHp * 0.5 && g.phase === 1 && g.hp > 0) {
        g.phase = 2;
        audioBank.playSpatialSfx('SFX_BOSS_WARDEN_ROAR', {
          sourceX: g.x,
          sourceY: g.y,
          listenerX: ox,
          listenerY: oy,
          maxDistance: 720,
          minGain: 0.34,
          rateJitter: 0.03,
        });
        onSubtitle(
          'SUBJECT-04 ENRAGED (PHASE 2)! Watch out for faster bull-charges & ground slams!',
        );
      }
      if (g.hp <= 0) {
        g.hp = 0;
        g.defeated = true;
        g.mode = 'DEAD';
        onBossDefeated('goliath', g.x, g.y);
      }
      return true;
    }
  }

  // 3. Check Boss 2: Botanical Hydra (chest + base standee hitboxes)
  if (
    (roomId === 'b2_cryolab' ||
      (roomId === 'sector_00' && rt.hydra.active)) &&
    !rt.hydra.defeated
  ) {
    const hy = rt.hydra;
    const hd = rayStandeeHitDistance(
      ox,
      oy,
      angle,
      hy.x,
      hy.y,
      48,
      62,
      maxDist,
      rayCircleDistance,
    );
    if (hd !== null) {
      if (!hy.active) {
        hy.active = true;
        audioBank.playSpatialSfx('SFX_BOSS_WARDEN_ROAR', {
          sourceX: hy.x,
          sourceY: hy.y,
          listenerX: ox,
          listenerY: oy,
          maxDistance: 720,
          minGain: 0.34,
          rateJitter: 0.03,
        });
      }
      if (weapon === 'cryo_rifle') {
        hy.chilledTimer = Math.max(hy.chilledTimer, 3.0);
      }
      const heavyBonus =
        weapon === 'shotgun_riot' || weapon === 'magnum_44' ? 1.25 : 1.0;
      const cryoMult = hy.chilledTimer > 0 ? 2.2 * heavyBonus : 0.78;
      hy.hp = Math.max(0, hy.hp - damage * cryoMult);
      hy.hitFlashTimer = 0.14;
      const isHeavyHydraHit =
        hy.chilledTimer > 0 ||
        focusedShot ||
        weapon === 'shotgun_riot' ||
        weapon === 'magnum_44';
      audioBank.playSpatialSfx(
        isHeavyHydraHit ? 'SFX_HIT_FLESH_HEAVY' : 'SFX_HIT_FLESH_LIGHT',
        {
          sourceX: hy.x,
          sourceY: hy.y,
          listenerX: ox,
          listenerY: oy,
          maxDistance: 720,
          rateJitter: 0.04,
          gain: 0.9,
        },
      );
      spawnParticles(
        hy.x,
        hy.y,
        hy.chilledTimer > 0 ? 10 : 5,
        hy.chilledTimer > 0 ? 'frost' : 'acid',
        hy.chilledTimer > 0 ? '#67E8F9' : '#84CC16',
      );
      if (hy.hp <= hy.maxHp * 0.5 && hy.phase === 1 && hy.hp > 0) {
        hy.phase = 2;
        audioBank.playSpatialSfx('SFX_BOSS_WARDEN_ROAR', {
          sourceX: hy.x,
          sourceY: hy.y,
          listenerX: ox,
          listenerY: oy,
          maxDistance: 720,
          minGain: 0.34,
          rateJitter: 0.03,
        });
        onSubtitle(
          'BOTANICAL HYDRA PHASE 2! Secondary whipping tendrils erupted — cycle Cryo Vents!',
        );
      }
      if (hy.hp <= 0) {
        hy.hp = 0;
        hy.defeated = true;
        hy.mode = 'DEAD';
        onBossDefeated('hydra', hy.x, hy.y);
      }
      return true;
    }
  }

  // 4. Check Boss 3: Apex Bio-Warden (chest + base standee hitboxes)
  if (
    (roomId === 'b2_elevator' ||
      ((roomId === 'sector_00' ||
        isDevSandboxRoom(roomId) ||
        roomId.startsWith('ext_')) &&
        rt.apex.active)) &&
    !rt.apex.defeated &&
    rt.apex.mode !== 'OBLITERATED'
  ) {
    const ap = rt.apex;
    const ad = rayStandeeHitDistance(
      ox,
      oy,
      angle,
      ap.x,
      ap.y,
      40,
      60,
      maxDist,
      rayCircleDistance,
    );
    if (ad !== null) {
      if (
        roomId === 'sector_00' ||
        isDevSandboxRoom(roomId) ||
        roomId.startsWith('ext_')
      ) {
        ap.hp = Math.max(0, ap.hp - damage * (focusedShot ? 1.25 : 1.0));
        ap.hitFlashTimer = 0.14;
        onBossDamaged?.();
        const isHeavyExtHit =
          focusedShot ||
          weapon === 'shotgun_riot' ||
          weapon === 'magnum_44' ||
          weapon === 'rail_pistol' ||
          weapon === 'aegis_disruptor';
        audioBank.playSpatialSfx(
          isHeavyExtHit ? 'SFX_HIT_FLESH_HEAVY' : 'SFX_HIT_FLESH_LIGHT',
          {
            sourceX: ap.x,
            sourceY: ap.y,
            listenerX: ox,
            listenerY: oy,
            maxDistance: 720,
            rateJitter: 0.04,
            gain: 0.9,
          },
        );
        spawnParticles(ap.x, ap.y, 8, 'blood', '#D90429');
        if (ap.hp <= 0) {
          ap.hp = 0;
          ap.defeated = true;
          ap.active = false;
          ap.mode = 'OBLITERATED';
          gameAudio.playLevelUpStinger();
          if (roomId.startsWith('ext_')) {
            onBossDefeated('apex_warden', ap.x, ap.y);
          } else {
            onSubtitle('CONTAINMENT ARENA: APEX BIO WARDEN DEFEATED!');
          }
        }
        return true;
      }

      const isHeavyCaliber =
        weapon === 'shotgun_riot' ||
        weapon === 'magnum_44' ||
        weapon === 'grenade_launcher' ||
        weapon === 'rail_pistol' ||
        weapon === 'aegis_disruptor';

      if (!neutralizerInjected) {
        ap.hp = Math.max(ap.maxHp * 0.35, ap.hp - damage * 0.2);
        ap.hitFlashTimer = 0.08;
        if (
          isHeavyCaliber &&
          (ap.collarArcCooldown ?? 0) <= 0 &&
          ap.mode !== 'INTRO_SHED' &&
          ap.mode !== 'STUNNED'
        ) {
          ap.mode = 'STUNNED';
          ap.modeTimer = 1.2;
          ap.collarArcCooldown = 5.0;
          achievementDirector.recordWeakpointStagger();
          audioBank.playSpatialSfx('SFX_ENEMY_STAGGER', {
            sourceX: ap.x,
            sourceY: ap.y,
            listenerX: ox,
            listenerY: oy,
            maxDistance: 720,
            rateJitter: 0.04,
            gain: 0.92,
          });
          foleyEngine.playSpatial('warden_collar_arc', ap.x, ap.y, ox, oy, {
            maxDistance: 640,
            minGain: 0.16,
          });
          onTacticalCallout?.(ap.x, ap.y - 36, 'STAGGERED');
          spawnParticles(ap.x, ap.y - 42, 16, 'shock', '#67E8F9');
          onSubtitle(
            'NEURAL-COLLAR ARC STAGGER (1.2s)! Reposition on the rising platform!',
          );
        } else {
          gameAudio.playArmorRicochetClang();
          onTacticalCallout?.(ap.x, ap.y - 36, 'ARMOR DEFLECT');
          spawnParticles(ap.x, ap.y, 6, 'acid', '#10B981');
        }
        return true;
      }

      const shatterMult = focusedShot ? 1.32 : 1.08;
      const nmAscentFloor =
        rt.difficulty === 'nightmare' && ap.battleElapsed < ap.ascentTargetSec - 25
          ? Math.ceil(ap.maxHp * 0.08)
          : 0;
      ap.hp = Math.max(nmAscentFloor, ap.hp - damage * shatterMult);
      ap.hitFlashTimer = 0.14;
      audioBank.playSpatialSfx(
        focusedShot || isHeavyCaliber
          ? 'SFX_HIT_FLESH_HEAVY'
          : 'SFX_HIT_FLESH_LIGHT',
        {
          sourceX: ap.x,
          sourceY: ap.y,
          listenerX: ox,
          listenerY: oy,
          maxDistance: 720,
          rateJitter: 0.04,
          gain: 0.9,
        },
      );
      spawnParticles(ap.x, ap.y, 8, 'frost', '#67E8F9');
      spawnParticles(ap.x, ap.y, 6, 'blood', '#D90429');
      if (
        ap.hp > 0 &&
        isHeavyCaliber &&
        (ap.collarArcCooldown ?? 0) <= 0 &&
        ap.mode !== 'INTRO_SHED' &&
        ap.mode !== 'STUNNED'
      ) {
        ap.mode = 'STUNNED';
        ap.modeTimer = 1.2;
        ap.collarArcCooldown = 4.2;
        achievementDirector.recordWeakpointStagger();
        audioBank.playSpatialSfx('SFX_ENEMY_STAGGER', {
          sourceX: ap.x,
          sourceY: ap.y,
          listenerX: ox,
          listenerY: oy,
          maxDistance: 720,
          rateJitter: 0.04,
          gain: 0.92,
        });
        foleyEngine.playSpatial('warden_collar_arc', ap.x, ap.y, ox, oy, {
          maxDistance: 640,
          minGain: 0.16,
        });
        onTacticalCallout?.(ap.x, ap.y - 36, 'STAGGERED');
        spawnParticles(ap.x, ap.y - 42, 16, 'shock', '#67E8F9');
        onSubtitle(
          'NEURAL-COLLAR ARC STAGGER (1.2s) — Telegraphed strike canceled!',
        );
      }
      if (ap.hp <= 0) {
        ap.hp = 0;
        ap.mode = 'OBLITERATED';
        ap.railgunBeamTimer = 1.15;
        audioBank.playSpatialSfx('SFX_BOSS_WARDEN_ROAR', {
          sourceX: ap.x,
          sourceY: ap.y,
          listenerX: ox,
          listenerY: oy,
          maxDistance: 720,
          minGain: 0.36,
          rateJitter: 0.03,
        });
        gameAudio.playLevelUpStinger();
        spawnParticles(ap.x, ap.y, 36, 'frost', '#67E8F9');
        spawnParticles(ap.x, ap.y, 24, 'blood', '#D90429');
        onSubtitle(
          'APEX BIO WARDEN PERMANENTLY DEFEATED // CRYO SHATTERED CARAPACE COLLAPSED! ASCENDING TO SURFACE!',
        );
        return true;
      }
      if (ap.hp <= ap.maxHp * 0.55 && ap.phase === 1) {
        ap.phase = 2;
        audioBank.playSpatialSfx('SFX_BOSS_WARDEN_ROAR', {
          sourceX: ap.x,
          sourceY: ap.y,
          listenerX: ox,
          listenerY: oy,
          maxDistance: 720,
          minGain: 0.34,
          rateJitter: 0.03,
        });
        if (rt.difficulty !== 'nightmare' || ap.hp > ap.maxHp * 0.4) {
          onSubtitle(
            'APEX BIO WARDEN PHASE 2! Keep pouring lethal fire into his shattered carapace or use the Ceiling Railgun!',
          );
        }
      }
      if (
        ap.hp <= ap.maxHp * 0.3 &&
        !ap.railgunDropped &&
        (rt.difficulty !== 'nightmare' ||
          ap.battleElapsed >= ap.ascentTargetSec - 30)
      ) {
        ap.railgunDropped = true;
        gameAudio.playLevelUpStinger();
        onSubtitle(
          'CEILING EMERGENCY RAILGUN DETACHED AT CENTER PLATFORM [E] // OR FINISH HIM WITH WEAPONS!',
        );
      }
      return true;
    }
  }

  return false;
}

export function applyExplosiveOrMeleeToBosses(opts: {
  rt: BossEncounterRuntime;
  roomId: RoomId;
  x: number;
  y: number;
  radius: number;
  damage: number;
  kind: 'melee' | 'frag' | 'flashbang' | 'acid_round' | 'incendiary_round';
  weapon?: EquippedWeapon;
  enemyHyperArmorMult?: number;
  neutralizerInjected?: boolean;
  spawnParticles: (
    x: number,
    y: number,
    count: number,
    kind: PooledParticle['kind'],
    color: string,
  ) => void;
  onSubtitle: (msg: string) => void;
  onBossDefeated: (
    bossId: 'goliath' | 'hydra' | 'apex_warden',
    x: number,
    y: number,
  ) => void;
  onCryoVentFlashFreeze?: (x: number, y: number, roomId: RoomId) => void;
}): void {
  const {
    rt,
    roomId,
    x,
    y,
    radius,
    damage,
    kind,
    weapon,
    enemyHyperArmorMult = 1.0,
    neutralizerInjected = true,
    spawnParticles,
    onSubtitle,
    onBossDefeated,
    onCryoVentFlashFreeze,
  } = opts;

  if (kind === 'melee') {
    for (const trap of rt.traps) {
      if (trap.roomId !== roomId || trap.cooldown > 0) continue;
      if (Math.hypot(trap.x - x, trap.y - y) <= radius + 22) {
        triggerArenaTrapNode(
          rt,
          trap,
          spawnParticles,
          onSubtitle,
          onBossDefeated,
          neutralizerInjected,
          onCryoVentFlashFreeze,
          x,
          y,
        );
      }
    }
  }

  if (
    (roomId === 'b1_generator' ||
      (roomId === 'sector_00' && rt.goliath.active)) &&
    !rt.goliath.defeated
  ) {
    const g = rt.goliath;
    if (Math.hypot(g.x - x, g.y - y) <= radius + 38) {
      g.active = true;
      if (kind === 'flashbang') {
        g.mode = 'STUNNED';
        g.modeTimer = 3.0;
        onSubtitle('FLASHBANG STUNNED SUBJECT-04 — SHOULDER EYE EXPOSED!');
      } else {
        if (
          kind === 'melee' &&
          (weapon === 'combat_knife' || weapon === 'vibro_blade')
        ) {
          audioBank.playSfx('SFX_KNIFE_HIT', {rateJitter: 0.03});
        }
        const mult = g.mode === 'STUNNED' ? 2.0 : 1.15;
        g.hp = Math.max(0, g.hp - damage * mult);
        g.hitFlashTimer = 0.2;
        if (g.hp <= g.maxHp * 0.5 && g.phase === 1 && g.hp > 0) {
          g.phase = 2;
          audioBank.playSpatialSfx('SFX_BOSS_WARDEN_ROAR', {
            sourceX: g.x,
            sourceY: g.y,
            listenerX: x,
            listenerY: y,
            maxDistance: 720,
            minGain: 0.34,
            rateJitter: 0.03,
          });
        }
        if (g.hp <= 0) {
          g.hp = 0;
          g.defeated = true;
          g.mode = 'DEAD';
          onBossDefeated('goliath', g.x, g.y);
        }
      }
    }
  }

  if (
    (roomId === 'b2_cryolab' ||
      (roomId === 'sector_00' && rt.hydra.active)) &&
    !rt.hydra.defeated
  ) {
    const hy = rt.hydra;
    if (Math.hypot(hy.x - x, hy.y - y) <= radius + 48) {
      hy.active = true;
      if (kind === 'acid_round') {
        hy.acidSuppressTimer = 7.5;
        onSubtitle('40MM ACID IMPACT — Botanical Hydra regeneration suppressed!');
      } else if (kind === 'incendiary_round') {
        hy.burningTimer = 6.0;
        hy.acidSuppressTimer = 6.0;
        onSubtitle('40MM THERMITE IGNITED BOTANICAL HYDRA TISSUE!');
      }
      if (kind !== 'flashbang') {
        if (
          kind === 'melee' &&
          (weapon === 'combat_knife' || weapon === 'vibro_blade')
        ) {
          audioBank.playSfx('SFX_KNIFE_HIT', {rateJitter: 0.03});
        }
        const mult =
          hy.chilledTimer > 0 || kind === 'incendiary_round' ? 2.2 : 1.2;
        hy.hp = Math.max(0, hy.hp - damage * mult);
        hy.hitFlashTimer = 0.2;
        if (hy.hp <= hy.maxHp * 0.5 && hy.phase === 1 && hy.hp > 0) {
          hy.phase = 2;
          audioBank.playSpatialSfx('SFX_BOSS_WARDEN_ROAR', {
            sourceX: hy.x,
            sourceY: hy.y,
            listenerX: x,
            listenerY: y,
            maxDistance: 720,
            minGain: 0.34,
            rateJitter: 0.03,
          });
        }
        if (hy.hp <= 0) {
          hy.hp = 0;
          hy.defeated = true;
          hy.mode = 'DEAD';
          onBossDefeated('hydra', hy.x, hy.y);
        }
      }
    }
  }

  if (
    (roomId === 'b2_elevator' ||
      ((roomId === 'sector_00' ||
        isDevSandboxRoom(roomId) ||
        roomId.startsWith('ext_')) &&
        rt.apex.active)) &&
    !rt.apex.defeated &&
    rt.apex.mode !== 'OBLITERATED'
  ) {
    const ap = rt.apex;
    if (Math.hypot(ap.x - x, ap.y - y) <= radius + 40) {
      const isRawMeleeHit = kind === 'melee';
      const isBatonShockMelee =
        isRawMeleeHit &&
        (weapon === 'stun_baton' || weapon === 'overcharged_baton');
      const isShockEligible =
        (ap.shockImmunityTimer ?? 0) <= 0 &&
        (ap.hyperArmorTimer ?? 0) <= 0;
      const isCollarArcHit =
        kind === 'frag' ||
        kind === 'acid_round' ||
        kind === 'incendiary_round' ||
        weapon === 'aegis_disruptor' ||
        (isBatonShockMelee && isShockEligible);

      if (kind === 'flashbang') {
        ap.mode = 'STUNNED';
        ap.modeTimer = 2.8;
        ap.collarArcCooldown = 3.0;
        ap.hyperArmorTimer = 3.5 * enemyHyperArmorMult;
        onSubtitle('FLASHBANG STAGGERED APEX BIO-WARDEN!');
      } else if (!neutralizerInjected && roomId === 'b2_elevator') {
        ap.hp = Math.max(ap.maxHp * 0.35, ap.hp - damage * 0.25);
        ap.hitFlashTimer = 0.12;
        if (
          isCollarArcHit &&
          (ap.collarArcCooldown ?? 0) <= 0 &&
          ap.mode !== 'INTRO_SHED' &&
          ap.mode !== 'STUNNED'
        ) {
          ap.mode = 'STUNNED';
          ap.modeTimer = 1.2;
          ap.collarArcCooldown = 4.2;
          ap.hyperArmorTimer = 3.5 * enemyHyperArmorMult;
          if (isBatonShockMelee) {
            ap.shockImmunityTimer = 8.0;
          }
          gameAudio.playStunBatonArc(true);
          spawnParticles(ap.x, ap.y - 42, 16, 'shock', '#67E8F9');
          onSubtitle('NEURAL-COLLAR ARC STAGGER (1.2s)!');
        } else {
          if (isRawMeleeHit) {
            ap.tensionFlashTimer = 0.25;
            ap.hyperArmorTimer = Math.max(
              ap.hyperArmorTimer ?? 0,
              3.5 * enemyHyperArmorMult,
            );
          }
          spawnParticles(ap.x, ap.y, 8, 'acid', '#10B981');
        }
      } else {
        const nmAscentFloor =
          rt.difficulty === 'nightmare' &&
          roomId === 'b2_elevator' &&
          ap.battleElapsed < ap.ascentTargetSec - 25
            ? Math.ceil(ap.maxHp * 0.08)
            : 0;
        ap.hp = Math.max(nmAscentFloor, ap.hp - damage * 1.25);
        ap.hitFlashTimer = 0.2;
        if (
          ap.hp > 0 &&
          isCollarArcHit &&
          (ap.collarArcCooldown ?? 0) <= 0 &&
          ap.mode !== 'INTRO_SHED' &&
          ap.mode !== 'STUNNED'
        ) {
          ap.mode = 'STUNNED';
          ap.modeTimer = 1.2;
          ap.collarArcCooldown = 4.2;
          ap.hyperArmorTimer = 3.5 * enemyHyperArmorMult;
          if (isBatonShockMelee) {
            ap.shockImmunityTimer = 8.0;
          }
          gameAudio.playStunBatonArc(true);
          spawnParticles(ap.x, ap.y - 42, 16, 'shock', '#67E8F9');
        } else if (isRawMeleeHit) {
          // Apex Bio-Warden remains immune to raw melee stagger (hyper-armor / counter-grab window)
          ap.tensionFlashTimer = 0.25;
          ap.hyperArmorTimer = Math.max(
            ap.hyperArmorTimer ?? 0,
            3.5 * enemyHyperArmorMult,
          );
        }
        if (ap.hp <= 0) {
          if (
            roomId === 'sector_00' ||
            isDevSandboxRoom(roomId) ||
            roomId.startsWith('ext_')
          ) {
            ap.defeated = true;
            ap.active = false;
            ap.mode = 'OBLITERATED';
            gameAudio.playLevelUpStinger();
            if (roomId.startsWith('ext_')) {
              onBossDefeated('apex_warden', ap.x, ap.y);
            } else {
              onSubtitle('CONTAINMENT ARENA: APEX BIO WARDEN DEFEATED!');
            }
          } else {
            ap.mode = 'OBLITERATED';
            ap.railgunBeamTimer = 1.15;
            audioBank.playSpatialSfx('SFX_BOSS_WARDEN_ROAR', {
              sourceX: ap.x,
              sourceY: ap.y,
              listenerX: x,
              listenerY: y,
              maxDistance: 720,
              minGain: 0.36,
              rateJitter: 0.03,
            });
            gameAudio.playLevelUpStinger();
            spawnParticles(ap.x, ap.y, 34, 'frost', '#67E8F9');
            onSubtitle(
              'HEAVY ORDNANCE SHATTERED APEX BIO WARDEN // PERMANENTLY DEFEATED!',
            );
          }
          return;
        }
        if (ap.hp <= ap.maxHp * 0.55 && ap.phase === 1) {
          ap.phase = 2;
          audioBank.playSpatialSfx('SFX_BOSS_WARDEN_ROAR', {
            sourceX: ap.x,
            sourceY: ap.y,
            listenerX: x,
            listenerY: y,
            maxDistance: 720,
            minGain: 0.34,
            rateJitter: 0.03,
          });
        }
        if (
          ap.hp <= ap.maxHp * 0.3 &&
          !ap.railgunDropped &&
          (rt.difficulty !== 'nightmare' ||
            roomId === 'sector_00' ||
            ap.battleElapsed >= ap.ascentTargetSec - 30)
        ) {
          ap.railgunDropped = true;
          gameAudio.playLevelUpStinger();
          onSubtitle(
            'CEILING EMERGENCY RAILGUN DETACHED AT CENTER PLATFORM [E] // OR FINISH HIM WITH WEAPONS!',
          );
        }
      }
    }
  }
}

const reusableBossRoomProxy: RoomDefinition = {
  id: 'b1_generator',
  floor: 'B1',
  code: '',
  name: '',
  isSafeRoom: false,
  width: 1280,
  height: 760,
  ambientDarkness: 0.85,
  obstacles: [],
  doors: [],
  hotspots: [],
  lights: [],
  bloodTrails: [],
};

const bossSkirtSign: Record<'goliath' | 'apex', 1 | -1> = {
  goliath: 1,
  apex: -1,
};

function moveBossPursuitWithVerticalSkirt(
  bossKey: 'goliath' | 'apex',
  x: number,
  y: number,
  vx: number,
  vy: number,
  dt: number,
  moveSpd: number,
  roomProxy: RoomDefinition,
  obstacles: RectObstacle[],
  crates: BreakableCrate[],
  footprint: CollisionSolverOpts,
): SlidingMoveResult {
  const primary = solveSlidingMovement3Pass(
    x,
    y,
    vx,
    vy,
    dt,
    roomProxy,
    obstacles,
    crates,
    footprint,
  );
  const desiredDisp = moveSpd * dt;
  const actualDisp = Math.hypot(primary.x - x, primary.y - y);
  if (
    desiredDisp > 1e-4 &&
    actualDisp < desiredDisp * 0.45 &&
    Math.abs(vx) < moveSpd * 0.25
  ) {
    const yBias = (vy >= 0 ? 1 : -1) * moveSpd * 0.28;
    const sign = bossSkirtSign[bossKey];
    const probeA = solveSlidingMovement3Pass(
      x,
      y,
      sign * moveSpd * 0.92,
      yBias,
      dt,
      roomProxy,
      obstacles,
      crates,
      footprint,
    );
    const probeB = solveSlidingMovement3Pass(
      x,
      y,
      -sign * moveSpd * 0.92,
      yBias,
      dt,
      roomProxy,
      obstacles,
      crates,
      footprint,
    );
    const dispA = Math.hypot(probeA.x - x, probeA.y - y);
    const dispB = Math.hypot(probeB.x - x, probeB.y - y);
    if (dispA > actualDisp + 0.1 || dispB > actualDisp + 0.1) {
      if (dispB > dispA * 1.15) {
        bossSkirtSign[bossKey] = (-sign) as 1 | -1;
        return probeB;
      }
      return dispA >= dispB ? probeA : probeB;
    }
  }
  return primary;
}

export function updateBossEncounters(opts: {
  rt: BossEncounterRuntime;
  dt: number;
  roomId: RoomId;
  roomWidth: number;
  roomHeight: number;
  obstacles: RectObstacle[];
  crates?: BreakableCrate[];
  playerX: number;
  playerY: number;
  playerRadius: number;
  meleeMitigationMult: number;
  neutralizerInjected?: boolean;
  onDamagePlayer: (dmg: number, source: DamageSourceInfo, applyPoison?: boolean) => void;
  onSpawnAcidSpit: (
    roomId: RoomId,
    x: number,
    y: number,
    vx: number,
    vy: number,
    life: number,
    bossSubtype: DeathBossSubtype,
  ) => void;
  spawnParticles: (
    x: number,
    y: number,
    count: number,
    kind: PooledParticle['kind'],
    color: string,
  ) => void;
  onSubtitle: (msg: string) => void;
  onBossDefeated: (
    bossId: 'goliath' | 'hydra' | 'apex_warden',
    x: number,
    y: number,
  ) => void;
  onApexObliteratedVictory: () => void;
  onApexIntroTriggered?: (shattered: boolean) => void;
  onUnneutralizedHoldoutEscape?: () => void;
  onApexOverdriveTriggered?: () => void;
  onSpawnElevatorHuskReinforcement?: (x: number, y: number) => void;
}): void {
  const {
    rt,
    dt,
    roomId,
    roomWidth,
    roomHeight,
    obstacles,
    crates = [],
    playerX,
    playerY,
    playerRadius,
    meleeMitigationMult,
    neutralizerInjected = true,
    onDamagePlayer,
    onSpawnAcidSpit,
    spawnParticles,
    onSubtitle,
    onBossDefeated,
    onApexObliteratedVictory,
    onApexIntroTriggered,
    onUnneutralizedHoldoutEscape,
    onApexOverdriveTriggered,
    onSpawnElevatorHuskReinforcement,
  } = opts;

  if (reusableBossRoomProxy.id !== roomId) {
    reusableBossRoomProxy.id = roomId;
    reusableBossRoomProxy.floor = roomId.startsWith('b1_')
      ? 'B1'
      : roomId.startsWith('b2_')
        ? 'B2'
        : '1F';
  }
  if (reusableBossRoomProxy.width !== roomWidth) {
    reusableBossRoomProxy.width = roomWidth;
  }
  if (reusableBossRoomProxy.height !== roomHeight) {
    reusableBossRoomProxy.height = roomHeight;
  }
  if (reusableBossRoomProxy.obstacles !== obstacles) {
    reusableBossRoomProxy.obstacles = obstacles;
  }

  for (const trap of rt.traps) {
    if (trap.cooldown > 0) trap.cooldown = Math.max(0, trap.cooldown - dt);
    if (trap.activeEffectTimer > 0) {
      trap.activeEffectTimer = Math.max(0, trap.activeEffectTimer - dt);
    }
  }

  // ===========================================================================
  // BOSS 1: SUBJECT-04: THE GOLIATH (B1 Main Generator Room)
  // ===========================================================================
  if (
    (roomId === 'b1_generator' ||
      (roomId === 'sector_00' && rt.goliath.active)) &&
    !rt.goliath.defeated
  ) {
    const g = rt.goliath;
    if (g.hitFlashTimer > 0) g.hitFlashTimer = Math.max(0, g.hitFlashTimer - dt);

    const dx = playerX - g.x;
    const dy = playerY - g.y;
    const dist = Math.hypot(dx, dy);

    if (!g.active && (playerX < 930 || dist < 310)) {
      g.active = true;
      g.mode = 'PURSUIT';
      foleyEngine.playSpatial('boss_goliath_roar', g.x, g.y, playerX, playerY, {
        maxDistance: 720,
        minGain: 0.2,
      });
      onSubtitle(
        'BOSS ALERT — SUBJECT-04: THE GOLIATH! Lure its bull-charge into pillars or blast Red Steam Valves [E]!',
      );
    }

    if (g.active && g.mode !== 'DEAD') {
      if (g.mode === 'STUNNED') {
        g.modeTimer -= dt;
        if (g.modeTimer <= 0) {
          g.mode = 'PURSUIT';
          g.attackCooldown = 1.4;
        }
      } else if (g.mode === 'CHARGE_TELEGRAPH') {
        g.modeTimer -= dt;
        if (g.modeTimer <= 0) {
          g.mode = 'CHARGE';
          g.modeTimer = 0.92;
          const spd = g.phase === 2 ? 455 : 365;
          g.vx = Math.cos(g.angle) * spd;
          g.vy = Math.sin(g.angle) * spd;
          gameAudio.playHuskLungeRoar();
        }
      } else if (g.mode === 'CHARGE') {
        g.modeTimer -= dt;
        g.stridePhase += dt * 16;
        const chargeStep = solveSlidingMovement3Pass(
          g.x,
          g.y,
          g.vx,
          g.vy,
          dt,
          reusableBossRoomProxy,
          obstacles,
          crates,
          {
            spriteWidth: 52,
            spriteHeight: 96,
            footCoreRadius: 14,
            allowDoorwayAlcoves: false,
          },
        );
        const crashedObstacle = chargeStep.collided;

        if (
          Math.hypot(playerX - chargeStep.x, playerY - chargeStep.y) <=
          playerRadius + 34
        ) {
          g.x = chargeStep.x;
          g.y = chargeStep.y;
          onDamagePlayer(
            32 * meleeMitigationMult,
            resolveEnemyDamageSource({id: 'boss_goliath', variant: 'boss_goliath'}),
          );
          g.mode = 'PURSUIT';
          g.attackCooldown = 1.6;
        } else if (crashedObstacle) {
          g.x = chargeStep.x;
          g.y = chargeStep.y;
          foleyEngine.playSpatial('boss_goliath_slam', g.x, g.y, playerX, playerY, {
            maxDistance: 720,
            minGain: 0.2,
          });
          spawnParticles(g.x, g.y, 14, 'spark', '#F4A261');
          g.mode = 'STUNNED';
          g.modeTimer = 3.1;
          audioBank.playSpatialSfx('SFX_ENEMY_STAGGER', {
            sourceX: g.x,
            sourceY: g.y,
            listenerX: playerX,
            listenerY: playerY,
            maxDistance: 720,
            rateJitter: 0.04,
            gain: 0.92,
          });
          onSubtitle(
            'GOLIATH CRASHED INTO STRUCTURAL PILLAR: SHOULDER WEAK SPOT EYE EXPOSED!',
          );
        } else {
          g.x = chargeStep.x;
          g.y = chargeStep.y;
          if (g.modeTimer <= 0) {
            g.mode = 'PURSUIT';
            g.attackCooldown = 1.3;
          }
        }
      } else if (g.mode === 'SLAM_TELEGRAPH') {
        g.modeTimer -= dt;
        if (g.modeTimer <= 0) {
          foleyEngine.playSpatial('boss_goliath_slam', g.x, g.y, playerX, playerY, {
            maxDistance: 720,
            minGain: 0.2,
          });
          spawnParticles(g.x, g.y, 20, 'spark', '#D90429');
          if (dist <= 155) {
            onDamagePlayer(
              26 * meleeMitigationMult,
              resolveEnemyDamageSource({
                id: 'boss_goliath',
                variant: 'boss_goliath',
              }),
            );
          }
          g.mode = 'PURSUIT';
          g.attackCooldown = 1.5;
        }
      } else if (g.mode === 'PURSUIT') {
        g.angle = Math.atan2(dy, dx);
        const moveSpd = g.phase === 2 ? 122 : 98;
        const gSlid = moveBossPursuitWithVerticalSkirt(
          'goliath',
          g.x,
          g.y,
          Math.cos(g.angle) * moveSpd,
          Math.sin(g.angle) * moveSpd,
          dt,
          moveSpd,
          reusableBossRoomProxy,
          obstacles,
          crates,
          {
            spriteWidth: 52,
            spriteHeight: 96,
            footCoreRadius: 14,
            allowDoorwayAlcoves: false,
          },
        );
        g.x = gSlid.x;
        g.y = gSlid.y;
        g.stridePhase += dt * 7;

        g.attackCooldown -= dt;
        if (g.attackCooldown <= 0) {
          if (g.phase === 2 && dist < 145) {
            g.mode = 'SLAM_TELEGRAPH';
            g.modeTimer = 0.68;
          } else {
            g.angle = Math.atan2(dy, dx);
            g.mode = 'CHARGE_TELEGRAPH';
            g.modeTimer = g.phase === 2 ? 0.58 : 0.78;
          }
        }
      }
    }
  }

  // ===========================================================================
  // BOSS 2: THE BOTANICAL HYDRA (B2 Cryo-Synthesis Lab)
  // ===========================================================================
  if (
    (roomId === 'b2_cryolab' ||
      (roomId === 'sector_00' && rt.hydra.active)) &&
    !rt.hydra.defeated
  ) {
    const hy = rt.hydra;
    if (hy.hitFlashTimer > 0)
      hy.hitFlashTimer = Math.max(0, hy.hitFlashTimer - dt);
    if (hy.chilledTimer > 0)
      hy.chilledTimer = Math.max(0, hy.chilledTimer - dt);
    if (hy.acidSuppressTimer > 0)
      hy.acidSuppressTimer = Math.max(0, hy.acidSuppressTimer - dt);

    if (hy.burningTimer > 0) {
      hy.burningTimer = Math.max(0, hy.burningTimer - dt);
      hy.hp = Math.max(0, hy.hp - 28 * dt);
      if (hy.hp <= 0) {
        hy.hp = 0;
        hy.defeated = true;
        hy.mode = 'DEAD';
        onBossDefeated('hydra', hy.x, hy.y);
        return;
      }
    }

    if (
      !hy.active &&
      (Math.hypot(playerX - hy.x, playerY - hy.y) < 430 ||
        (playerX < 1090 && playerY > 150))
    ) {
      hy.active = true;
      audioBank.playSpatialSfx('SFX_BOSS_WARDEN_ROAR', {
        sourceX: hy.x,
        sourceY: hy.y,
        listenerX: playerX,
        listenerY: playerY,
        maxDistance: 720,
        minGain: 0.34,
        rateJitter: 0.03,
      });
      onSubtitle(
        'BOSS ALERT — THE BOTANICAL HYDRA! Activate the 4 Cryo-Cooling Vents [E] to halt its rapid regeneration!',
      );
    }

    if (hy.active && hy.mode !== 'DEAD') {
      // Rapid HP regeneration when neither chilled nor suppressed by Acid/Fire!
      if (
        hy.chilledTimer <= 0 &&
        hy.acidSuppressTimer <= 0 &&
        hy.hp < hy.maxHp
      ) {
        hy.hp = Math.min(hy.maxHp, hy.hp + 14 * dt);
      }

      const dx = playerX - hy.x;
      const dy = playerY - hy.y;
      const dist = Math.hypot(dx, dy);
      hy.angle = Math.atan2(dy, dx);

      const speedFactor = hy.chilledTimer > 0 ? 0.48 : 1.0;

      // Spore / Acid Pod Volley
      hy.spitCooldown -= dt * speedFactor;
      if (hy.spitCooldown <= 0) {
        hy.spitCooldown = hy.phase === 2 ? 2.4 : 3.2;
        const count = hy.phase === 2 ? 2 : 1;
        for (let s = 0; s < count; s++) {
          const spread = count === 2 ? (s === 0 ? -0.18 : 0.18) : 0;
          const ang = hy.angle + spread;
          onSpawnAcidSpit(
            'b2_cryolab',
            hy.x + Math.cos(ang) * 38,
            hy.y + Math.sin(ang) * 38,
            Math.cos(ang) * 275,
            Math.sin(ang) * 275,
            Math.min(1.5, dist / 275 + 0.14),
            'botanical_hydra',
          );
        }
        foleyEngine.playSpatial('spitter_windup', hy.x, hy.y, playerX, playerY, {
          maxDistance: 680,
          minGain: 0.16,
        });
      }

      // Sweeping Vine Lash when player approaches core
      if (hy.mode === 'IDLE_LASH') {
        hy.modeTimer -= dt * speedFactor;
        if (dist <= 205 && hy.modeTimer <= 0) {
          hy.mode = 'VINE_TELEGRAPH';
          hy.modeTimer = 0.72;
        }
      } else if (hy.mode === 'VINE_TELEGRAPH') {
        hy.modeTimer -= dt * speedFactor;
        if (hy.modeTimer <= 0) {
          hy.mode = 'VINE_SWEEP';
          hy.modeTimer = 0.25;
          foleyEngine.playSpatial('boss_hydra_lash', hy.x, hy.y, playerX, playerY, {
            maxDistance: 680,
            minGain: 0.2,
          });
          if (hy.chilledTimer > 0) {
            foleyEngine.playSpatial('boss_cryo_vent', hy.x, hy.y, playerX, playerY, {
              maxDistance: 680,
              minGain: 0.2,
            });
          }
          if (dist <= 205) {
            onDamagePlayer(
              24 * meleeMitigationMult,
              resolveEnemyDamageSource({
                id: 'boss_hydra',
                variant: 'boss_hydra',
              }),
              true,
            );
          }
        }
      } else if (hy.mode === 'VINE_SWEEP') {
        hy.modeTimer -= dt;
        if (hy.modeTimer <= 0) {
          hy.mode = 'IDLE_LASH';
          hy.modeTimer = 1.8;
        }
      }

      // Phase 2 secondary tendrils lash check
      if (hy.phase === 2 && hy.chilledTimer <= 0) {
        for (const td of hy.tendrils) {
          td.phase += dt * 4.5;
          if (
            Math.hypot(playerX - td.x, playerY - td.y) <= 56 &&
            Math.sin(td.phase) > 0.92
          ) {
            onDamagePlayer(
              14 * meleeMitigationMult,
              resolveEnemyDamageSource({
                id: 'boss_hydra',
                variant: 'boss_hydra',
              }),
            );
            td.phase += 1.5;
          }
        }
      }
    }
  }

  // ===========================================================================
  // BOSS 3: APEX BIO-WARDEN (UNLEASHED) (B2 Emergency Freight Elevator)
  // ===========================================================================
  if (
    (roomId === 'b2_elevator' ||
      ((roomId === 'sector_00' ||
        isDevSandboxRoom(roomId) ||
        roomId.startsWith('ext_')) &&
        rt.apex.active)) &&
    !rt.apex.defeated
  ) {
    const ap = rt.apex;
    if (ap.hitFlashTimer > 0)
      ap.hitFlashTimer = Math.max(0, ap.hitFlashTimer - dt);
    if ((ap.collarArcCooldown ?? 0) > 0)
      ap.collarArcCooldown = Math.max(0, (ap.collarArcCooldown ?? 0) - dt);
    if ((ap.hyperArmorTimer ?? 0) > 0)
      ap.hyperArmorTimer = Math.max(0, (ap.hyperArmorTimer ?? 0) - dt);
    if ((ap.tensionFlashTimer ?? 0) > 0)
      ap.tensionFlashTimer = Math.max(0, (ap.tensionFlashTimer ?? 0) - dt);
    if ((ap.shockImmunityTimer ?? 0) > 0)
      ap.shockImmunityTimer = Math.max(0, (ap.shockImmunityTimer ?? 0) - dt);
    if ((ap.meleeCounterCooldown ?? 0) > 0)
      ap.meleeCounterCooldown = Math.max(0, (ap.meleeCounterCooldown ?? 0) - dt);
    if ((ap.shatterBurstTimer ?? 0) > 0)
      ap.shatterBurstTimer = Math.max(0, (ap.shatterBurstTimer ?? 0) - dt);
    ap.leapHeight = 0;

    ap.carapaceShattered =
      roomId === 'sector_00' ||
      isDevSandboxRoom(roomId) ||
      roomId.startsWith('ext_') ||
      neutralizerInjected;
    if (!ap.active) {
      ap.active = true;
      ap.mode = 'INTRO_SHED';
      ap.modeTimer = 1.1;
      foleyEngine.playSpatial('warden_roar', ap.x, ap.y, playerX, playerY, {
        maxDistance: 720,
        minGain: 0.3,
      });
      if (ap.carapaceShattered) {
        foleyEngine.playSpatial('boss_cryo_vent', ap.x, ap.y, playerX, playerY, {
          maxDistance: 720,
          minGain: 0.22,
        });
      }
      onApexIntroTriggered?.(ap.carapaceShattered);
      onSubtitle(
        ap.carapaceShattered
          ? 'CRYO-NEUTRALIZER ACTIVE — REGENERATIVE CARAPACE SHATTERED! All firearms, ordnance, Shock-Pylons & the Ceiling Railgun deal full lethal damage!'
          : 'WARNING: MOTHER-STRAIN INTACT — APEX CARAPACE REGENERATING! Survive 45s emergency ascent holdout!',
      );
    }

    if (ap.mode === 'OBLITERATED') {
      ap.railgunBeamTimer -= dt;
      if (ap.railgunBeamTimer <= 0) {
        ap.defeated = true;
        onApexObliteratedVictory();
      }
      return;
    }

    ap.battleElapsed += dt;
    const isNightmareElevator =
      rt.difficulty === 'nightmare' && roomId === 'b2_elevator';

    // NIGHTMARE PHASE 2 OVERDRIVE AT <= 40% HP!
    if (
      rt.difficulty === 'nightmare' &&
      !ap.overdriveActive &&
      ap.hp > 0 &&
      ap.hp <= ap.maxHp * 0.4
    ) {
      ap.overdriveActive = true;
      ap.phase = 2;
      ap.huskReinforceTimer = 1.2;
      foleyEngine.playSpatial('warden_roar', ap.x, ap.y, playerX, playerY, {
        maxDistance: 720,
        minGain: 0.25,
      });
      foleyEngine.playSpatial('warden_collar_arc', ap.x, ap.y, playerX, playerY, {
        maxDistance: 720,
        minGain: 0.22,
      });
      spawnParticles(ap.x, ap.y, 32, 'blood', '#FF1E42');
      spawnParticles(ap.x, ap.y, 20, 'spark', '#FFF3B0');
      onApexOverdriveTriggered?.();
      onSubtitle('APEX OVERDRIVE // HUSK BREACH DETECTED');
    }

    // Periodic Leaping Bio-Husk Reinforcements onto Rising Freight Elevator Deck!
    if (ap.overdriveActive && roomId === 'b2_elevator') {
      ap.huskReinforceTimer -= dt;
      if (ap.huskReinforceTimer <= 0) {
        ap.huskReinforceTimer = 14.5;
        const deckSpawns = [
          {x: 245, y: 145},
          {x: 915, y: 145},
          {x: 915, y: 615},
          {x: 245, y: 615},
        ];
        const pick =
          deckSpawns[Math.floor(ap.battleElapsed * 7) % deckSpawns.length];
        onSpawnElevatorHuskReinforcement?.(pick.x, pick.y);
      }
    }

    if (!ap.carapaceShattered && roomId === 'b2_elevator') {
      ap.holdoutElapsed += dt;
      if (ap.hp < ap.maxHp) {
        ap.hp = Math.min(ap.maxHp, ap.hp + 26 * dt);
      }
      if (ap.holdoutElapsed >= 45) {
        ap.defeated = true;
        gameAudio.playGeneratorPowerUp();
        onSubtitle(
          'EMERGENCY SURFACE SEAL BREACHED // ESCAPED ABOARD B2 15 ELEVATOR [BIO REACTOR UNNEUTRALIZED]!',
        );
        if (onUnneutralizedHoldoutEscape) {
          onUnneutralizedHoldoutEscape();
        } else {
          onApexObliteratedVictory();
        }
        return;
      }
    } else if (isNightmareElevator) {
      // Nightmare 180s (3m) Freight Elevator Ascent Climax:
      // Detaches Ceiling Railgun at 150s elapsed (final 30s), and discharges top-of-shaft arrestor at 180s!
      if (ap.battleElapsed >= ap.ascentTargetSec - 30 && !ap.railgunDropped) {
        ap.railgunDropped = true;
        gameAudio.playLevelUpStinger();
        onSubtitle(
          'UPPER SHAFT REACHED // CEILING EMERGENCY RAILGUN DETACHED AT CENTER PLATFORM [E]!',
        );
      }
      if (ap.battleElapsed >= ap.ascentTargetSec) {
        ap.hp = 0;
        ap.mode = 'OBLITERATED';
        ap.railgunDropped = true;
        ap.railgunBeamAngle = Math.atan2(ap.y - 390, ap.x - 580);
        ap.railgunBeamTimer = 1.25;
        gameAudio.playRailgunObliterate();
        spawnParticles(ap.x, ap.y, 38, 'shock', '#67E8F9');
        spawnParticles(ap.x, ap.y, 26, 'blood', '#D90429');
        onSubtitle(
          'SURFACE SHAFT ARRESTOR DISCHARGED // 3 MINUTE ELEVATOR ASCENT COMPLETE! APEX OBLITERATED!',
        );
        return;
      }
    } else if (
      !roomId.startsWith('ext_') &&
      ap.battleElapsed >= 34 &&
      !ap.railgunDropped
    ) {
      ap.railgunDropped = true;
      gameAudio.playLevelUpStinger();
      onSubtitle(
        'CEILING EMERGENCY RAILGUN DETACHED AT CENTER PLATFORM [E] // OR FINISH HIM WITH WEAPONS!',
      );
    }

    const dx = playerX - ap.x;
    const dy = playerY - ap.y;
    const dist = Math.hypot(dx, dy);

    if (ap.mode === 'INTRO_SHED' || ap.mode === 'STUNNED') {
      ap.modeTimer -= dt;
      if (ap.modeTimer <= 0) {
        ap.mode = 'PURSUIT';
        ap.modeTimer = ap.overdriveActive ? 0.75 : 1.2;
      }
    } else if (ap.mode === 'CLAW_TELEGRAPH') {
      if (ap.modeTimer > 0.58) {
        ap.angle = Math.atan2(dy, dx);
      }
      ap.modeTimer -= dt;
      if (ap.modeTimer <= 0) {
        ap.mode = 'CLAW_SLASH';
        ap.modeTimer = ap.overdriveActive ? 0.32 : 0.28;
        const slashSpd = ap.overdriveActive ? 415 : 320;
        ap.vx = Math.cos(ap.angle) * slashSpd;
        ap.vy = Math.sin(ap.angle) * slashSpd;
        audioBank.playSpatialSfx('SFX_ENEMY_CLAW_SWIPE', {
          sourceX: ap.x,
          sourceY: ap.y,
          listenerX: playerX,
          listenerY: playerY,
          maxDistance: 720,
          minGain: 0.2,
          pitchScale: 0.88,
          rateJitter: 0.04,
        });
        foleyEngine.playSpatial('warden_roar', ap.x, ap.y, playerX, playerY, {
          maxDistance: 720,
          minGain: 0.2,
        });
      }
    } else if (ap.mode === 'CLAW_SLASH') {
      ap.modeTimer -= dt;
      const apSlash = solveSlidingMovement3Pass(
        ap.x,
        ap.y,
        ap.vx,
        ap.vy,
        dt,
        reusableBossRoomProxy,
        obstacles,
        crates,
        {
          spriteWidth: 54,
          spriteHeight: 98,
          footCoreRadius: 12,
          allowDoorwayAlcoves: false,
        },
      );
      ap.x = apSlash.x;
      ap.y = apSlash.y;
      if (Math.hypot(playerX - ap.x, playerY - ap.y) <= playerRadius + 38) {
        onDamagePlayer(
          28 * meleeMitigationMult,
          resolveEnemyDamageSource({
            id: 'boss_apex_warden',
            variant: 'boss_apex_warden',
          }),
        );
        ap.mode = 'PURSUIT';
        ap.modeTimer = ap.overdriveActive ? 0.72 : 1.1;
      } else if (ap.modeTimer <= 0) {
        ap.mode = 'PURSUIT';
        ap.modeTimer = ap.overdriveActive ? 0.62 : 0.95;
      }
    } else if (ap.mode === 'LEAP_TELEGRAPH') {
      ap.modeTimer -= dt;
      if (ap.modeTimer <= 0) {
        const sweptLeap = sweepPath3Pass(
          ap.x,
          ap.y,
          ap.leapTargetX,
          ap.leapTargetY,
          reusableBossRoomProxy,
          obstacles,
          crates,
          {
            spriteWidth: 54,
            spriteHeight: 98,
            footCoreRadius: 12,
            allowDoorwayAlcoves: false,
          },
        );
        const safeLeap = clampPosition3Pass(
          sweptLeap.x,
          sweptLeap.y,
          reusableBossRoomProxy,
          obstacles,
          crates,
          {
            spriteWidth: 54,
            spriteHeight: 98,
            footCoreRadius: 12,
            allowDoorwayAlcoves: false,
          },
        );
        ap.x = safeLeap.x;
        ap.y = safeLeap.y;
        foleyEngine.playSpatial('boss_slam', ap.x, ap.y, playerX, playerY, {
          maxDistance: 720,
          minGain: 0.3,
        });
        spawnParticles(
          ap.x,
          ap.y,
          22,
          'spark',
          sweptLeap.hitObstacle ? '#F4A261' : '#D90429',
        );
        if (Math.hypot(playerX - ap.x, playerY - ap.y) <= 130) {
          onDamagePlayer(
            30 * meleeMitigationMult,
            resolveEnemyDamageSource({
              id: 'boss_apex_warden',
              variant: 'boss_apex_warden',
            }),
          );
        }
        ap.mode = 'PURSUIT';
        ap.modeTimer = ap.overdriveActive ? 0.85 : 1.25;
      }
    } else if (ap.mode === 'PURSUIT') {
      ap.angle = Math.atan2(dy, dx);
      const spd = ap.overdriveActive ? 172 : ap.phase === 2 ? 138 : 114;
      const apSlid = moveBossPursuitWithVerticalSkirt(
        'apex',
        ap.x,
        ap.y,
        Math.cos(ap.angle) * spd,
        Math.sin(ap.angle) * spd,
        dt,
        spd,
        reusableBossRoomProxy,
        obstacles,
        crates,
        {
          spriteWidth: 54,
          spriteHeight: 98,
          footCoreRadius: 12,
          allowDoorwayAlcoves: false,
        },
      );
      ap.x = apSlid.x;
      ap.y = apSlid.y;
      ap.stridePhase += dt * (ap.overdriveActive ? 13 : 9);
      ap.modeTimer -= dt;

      const verticalApproach = Math.abs(dy) > Math.abs(dx);
      const clawEngageDist =
        (ap.overdriveActive ? 106 : 92) + (verticalApproach ? 6 : 0);
      if (dist <= clawEngageDist) {
        ap.mode = 'CLAW_TELEGRAPH';
        ap.modeTimer = 0.75;
      } else if (ap.phase === 2 && ap.modeTimer <= 0 && dist > 155) {
        const sweptPreview = sweepPath3Pass(
          ap.x,
          ap.y,
          playerX,
          playerY,
          reusableBossRoomProxy,
          obstacles,
          crates,
          {
            spriteWidth: 54,
            spriteHeight: 98,
            footCoreRadius: 12,
            allowDoorwayAlcoves: false,
          },
        );
        ap.leapTargetX = sweptPreview.x;
        ap.leapTargetY = sweptPreview.y;
        ap.mode = 'LEAP_TELEGRAPH';
        ap.modeTimer = 0.75;
      }
    }
  }
}

export function drawArenaTraps25D(
  ctx: CanvasRenderingContext2D,
  rt: BossEncounterRuntime,
  roomId: RoomId,
  timeSec: number,
  vpX: number,
  vpY: number,
): void {
  for (const trap of rt.traps) {
    if (trap.roomId !== roomId) continue;
    const ready = trap.cooldown <= 0;
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 5.5);
    const off = computeExtrudedOffset(trap.x, trap.y, vpX, vpY, 0.58);

    ctx.save();
    if (trap.kind === 'steam_valve') {
      if (trap.activeEffectTimer > 0) {
        ctx.fillStyle = `rgba(255, 243, 176, ${0.32 * (trap.activeEffectTimer / 1.65)})`;
        ctx.beginPath();
        ctx.arc(trap.x, trap.y, 175, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(trap.x, trap.y, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 2.5D elevated red steam wheel
      ctx.translate(trap.x + off.dx * 0.55, trap.y + off.dy * 0.55);
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = ready ? '#FF2442' : '#475569';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = ready ? '#FFF3B0' : '#64748B';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-11, 0);
      ctx.lineTo(11, 0);
      ctx.moveTo(0, -11);
      ctx.lineTo(0, 11);
      ctx.stroke();
    } else if (trap.kind === 'cryo_vent') {
      if (trap.activeEffectTimer > 0) {
        ctx.fillStyle = `rgba(103, 232, 249, ${0.32 * (trap.activeEffectTimer / 1.65)})`;
        ctx.beginPath();
        ctx.arc(trap.x, trap.y, 145, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.translate(trap.x, trap.y);
      ctx.fillStyle = '#06151F';
      ctx.strokeStyle = ready ? '#67E8F9' : '#334155';
      ctx.lineWidth = 2.2;
      ctx.fillRect(-19, -19, 38, 38);
      ctx.strokeRect(-19, -19, 38, 38);
      ctx.fillStyle = ready
        ? `rgba(103, 232, 249, ${0.58 + pulse * 0.4})`
        : '#1E293B';
      ctx.beginPath();
      ctx.arc(off.dx * 0.3, off.dy * 0.3, 8.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (trap.kind === 'shock_pylon') {
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(trap.x, trap.y, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 2.5D tall capacitor coil
      ctx.translate(trap.x + off.dx * 0.7, trap.y + off.dy * 0.7);
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = ready ? '#67E8F9' : '#475569';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (ready) {
        ctx.strokeStyle = pulse > 0.5 ? '#FFF3B0' : '#2EC4B6';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 21 + pulse * 3, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

export function drawActiveBoss25D(
  ctx: CanvasRenderingContext2D,
  rt: BossEncounterRuntime,
  roomId: RoomId,
  timeSec: number,
  bioScannerActive: boolean,
  vpX: number,
  vpY: number,
  lightOriginX: number,
  lightOriginY: number,
  rimColor: string,
  assets?: Record<string, HTMLImageElement | null>,
): void {
  // 1. BOSS 1: SUBJECT-04 GOLIATH (2.5D Upright Standee Sprite Sheet + Procedural Fallback!)
  if (
    (roomId === 'b1_generator' ||
      (roomId === 'sector_00' && rt.goliath.active)) &&
    !rt.goliath.defeated
  ) {
    const g = rt.goliath;

    ctx.save();
    if (g.mode === 'CHARGE_TELEGRAPH') {
      const chargeMax = g.phase === 2 ? 0.58 : 0.78;
      const fillProg = clamp(1 - g.modeTimer / chargeMax, 0, 1);
      const laneLen = 400;
      const laneW = 34;
      ctx.translate(g.x, g.y);
      ctx.rotate(g.angle);
      ctx.fillStyle = 'rgba(244, 102, 41, 0.16)';
      ctx.fillRect(0, -laneW * 0.5, laneLen, laneW);
      ctx.fillStyle = `rgba(217, 4, 41, ${0.22 + fillProg * 0.2})`;
      ctx.fillRect(0, -laneW * 0.5, laneLen * fillProg, laneW);
      ctx.strokeStyle = 'rgba(255, 243, 176, 0.52)';
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 1.6;
      ctx.strokeRect(0, -laneW * 0.5, laneLen, laneW);
    } else if (g.mode === 'SLAM_TELEGRAPH') {
      const fillProg = clamp(1 - g.modeTimer / 0.68, 0, 1);
      ctx.fillStyle = `rgba(217, 4, 41, ${0.12 + fillProg * 0.16})`;
      ctx.beginPath();
      ctx.arc(g.x, g.y, 150 * fillProg, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 243, 176, 0.65)';
      ctx.setLineDash([8, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(g.x, g.y, 150, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    if (assets) {
      const tr = getBossStandeeTracker('goliath');
      const drewGoliath = drawUprightStandee25D(ctx, {
        sheetId: 'boss_goliath',
        tracker: tr,
        wx: g.x,
        wy: g.y,
        drawSize: 112,
        footAnchorRatio: 0.91,
        shadowRx: 42,
        shadowRy: 28,
        shadowAlpha: 0.84,
        lightOriginX,
        lightOriginY,
        rimColor: g.phase === 2 ? '#FF2442' : rimColor,
        rimRadius: 34,
        inBeam: true,
        hitFlash: g.hitFlashTimer > 0,
        facingAngle: g.angle,
        enemyState: g.mode,
        assets,
      });

      if (drewGoliath) {
        // Exposed Shoulder Weak-Spot Eye Indicator when STUNNED or Bio-Scanned
        if (g.mode === 'STUNNED' || bioScannerActive) {
          const eyePulse = 0.75 + 0.25 * Math.sin(timeSec * 10);
          const eyeX = g.x + (tr.facingRight ? 18 : -18);
          const eyeY = g.y - 76;
          ctx.save();
          ctx.fillStyle = g.mode === 'STUNNED' ? '#FF6B00' : '#F4A261';
          ctx.beginPath();
          ctx.arc(eyeX, eyeY, 8 * eyePulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFF3B0';
          ctx.beginPath();
          ctx.arc(eyeX, eyeY, 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        return;
      }
    }

    drawDirectionalContactShadow(
      ctx,
      g.x,
      g.y,
      42,
      36,
      lightOriginX,
      lightOriginY,
      0.84,
    );

    const midOff = computeExtrudedOffset(g.x, g.y, vpX, vpY, 0.35);
    const topOff = computeExtrudedOffset(g.x, g.y, vpX, vpY, 0.72);

    ctx.save();

    // Layer A: Lower Pelvis & Heavy Stance Base
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.rotate(g.angle);
    ctx.fillStyle = '#111824';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 35, 39, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Layer B: Mid-Torso Armored Carapace & Mutated Crusher Arm (2.5D Shifted)
    ctx.save();
    ctx.translate(g.x + midOff.dx, g.y + midOff.dy);
    ctx.rotate(g.angle);
    ctx.fillStyle = g.hitFlashTimer > 0 ? '#991B1B' : '#223044';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 31, 35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Yellow-amber industrial restraint straps across Goliath's chest
    ctx.strokeStyle = g.phase === 2 ? '#FF2442' : '#F4A261';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-18, -24);
    ctx.lineTo(18, 24);
    ctx.moveTo(-18, 24);
    ctx.lineTo(18, -24);
    ctx.stroke();

    const swing = Math.sin(g.stridePhase) * 6;
    ctx.fillStyle = '#3B1D2E';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(4 + swing, 13, 36, 23, 8);
    ctx.fill();
    ctx.stroke();

    // Bright Pulsing Amber-Orange Shoulder Weak-Spot Eye!
    const eyeOpen = g.mode === 'STUNNED' || bioScannerActive;
    const eyePulse = 0.7 + 0.3 * Math.sin(timeSec * 10);
    ctx.fillStyle = g.mode === 'STUNNED' ? '#FF6B00' : '#F4A261';
    ctx.beginPath();
    ctx.arc(9, 22, (eyeOpen ? 9.5 : 5.5) * eyePulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF3B0';
    ctx.beginPath();
    ctx.arc(10, 22, eyeOpen ? 4.2 : 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Layer C: Elevated Armored Crown & Head (2.5D Top Stack)
    ctx.save();
    ctx.translate(g.x + topOff.dx, g.y + topOff.dy);
    ctx.rotate(g.angle);
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(12, -4, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = THEME.emergencyCrimson;
    ctx.beginPath();
    ctx.arc(19, -7, 2.8, 0, Math.PI * 2);
    ctx.arc(19, -1, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawDirectionalRimHighlight(
      ctx,
      g.x + midOff.dx,
      g.y + midOff.dy,
      35,
      lightOriginX,
      lightOriginY,
      rimColor,
      0.9,
    );
    ctx.restore();
  }

  // 2. BOSS 2: THE BOTANICAL HYDRA (2.5D Upright Standee Sprite Sheet + Procedural Fallback!)
  if (
    (roomId === 'b2_cryolab' ||
      (roomId === 'sector_00' && rt.hydra.active)) &&
    !rt.hydra.defeated
  ) {
    const hy = rt.hydra;
    const frozen = hy.chilledTimer > 0;

    if (hy.phase === 2) {
      for (const td of hy.tendrils) {
        ctx.save();
        ctx.translate(td.x, td.y);
        ctx.fillStyle = frozen ? '#0E3A47' : '#1E3A1E';
        ctx.strokeStyle = '#05070A';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 23 + Math.sin(td.phase) * 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = frozen ? '#67E8F9' : '#A7F432';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (hy.mode === 'VINE_TELEGRAPH') {
      ctx.save();
      ctx.fillStyle = 'rgba(132, 204, 22, 0.18)';
      ctx.strokeStyle = '#A7F432';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(hy.x, hy.y, 205, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (assets) {
      const tr = getBossStandeeTracker('hydra');
      const drewHydra = drawUprightStandee25D(ctx, {
        sheetId: 'boss_hydra',
        tracker: tr,
        wx: hy.x,
        wy: hy.y,
        drawSize: 115,
        footAnchorRatio: 0.91,
        shadowRx: 50,
        shadowRy: 34,
        shadowAlpha: 0.85,
        lightOriginX,
        lightOriginY,
        rimColor: frozen ? '#67E8F9' : '#A7F432',
        rimRadius: 42,
        inBeam: true,
        hitFlash: hy.hitFlashTimer > 0,
        chilled: frozen,
        enemyState: hy.mode,
        assets,
      });

      if (drewHydra) {
        return;
      }
    }

    drawDirectionalContactShadow(
      ctx,
      hy.x,
      hy.y,
      54,
      46,
      lightOriginX,
      lightOriginY,
      0.85,
    );

    const midOff = computeExtrudedOffset(hy.x, hy.y, vpX, vpY, 0.42);
    const topOff = computeExtrudedOffset(hy.x, hy.y, vpX, vpY, 0.85);

    ctx.save();

    // Layer A: Writhing Base Root Tendrils
    ctx.save();
    ctx.translate(hy.x, hy.y);
    for (let v = 0; v < 6; v++) {
      const a =
        (v * Math.PI) / 3 + Math.sin(timeSec * (frozen ? 0.5 : 3.2) + v) * 0.22;
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 65, Math.sin(a) * 65);
      ctx.stroke();

      ctx.strokeStyle = frozen ? '#38BDF8' : '#3F6212';
      ctx.lineWidth = 9.5;
      ctx.stroke();
    }
    ctx.restore();

    // Layer B: Mid Mycelial Collar & Bioluminescent Pods (2.5D Shifted)
    ctx.save();
    ctx.translate(hy.x + midOff.dx, hy.y + midOff.dy);
    ctx.fillStyle =
      hy.hitFlashTimer > 0 ? '#D90429' : frozen ? '#0C4A6E' : '#1E3A1E';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (let b = 0; b < 4; b++) {
      const ba = (b * Math.PI) / 2 + timeSec * (frozen ? 0.1 : 0.8);
      ctx.fillStyle = frozen ? '#67E8F9' : '#80ED99';
      ctx.beginPath();
      ctx.arc(Math.cos(ba) * 28, Math.sin(ba) * 28, 7.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Layer C: Elevated Glowing Spore Maw Crown (2.5D Top Stack)
    ctx.save();
    ctx.translate(hy.x + topOff.dx, hy.y + topOff.dy);
    ctx.fillStyle = frozen ? '#082F49' : '#142814';
    ctx.strokeStyle = frozen ? '#BAE6FD' : '#A7F432';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = frozen ? '#67E8F9' : '#A7F432';
    ctx.beginPath();
    ctx.arc(
      Math.cos(hy.angle) * 9,
      Math.sin(hy.angle) * 9,
      11.5 + Math.sin(timeSec * 7) * 2,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();

    drawDirectionalRimHighlight(
      ctx,
      hy.x + midOff.dx,
      hy.y + midOff.dy,
      44,
      lightOriginX,
      lightOriginY,
      frozen ? '#BAE6FD' : '#A7F432',
      0.9,
    );
    ctx.restore();
  }

  // 3. BOSS 3: APEX BIO-WARDEN & DETACHABLE CEILING EMERGENCY RAILGUN
  if (
    (roomId === 'b2_elevator' ||
      ((roomId === 'sector_00' ||
        isDevSandboxRoom(roomId) ||
        roomId.startsWith('ext_')) &&
        rt.apex.active)) &&
    !rt.apex.defeated
  ) {
    const ap = rt.apex;

    if (ap.railgunDropped) {
      const pulse = 0.5 + 0.5 * Math.sin(timeSec * 8);
      const rgOff = computeExtrudedOffset(
        ap.railgunX,
        ap.railgunY,
        vpX,
        vpY,
        0.55,
      );
      ctx.save();
      ctx.translate(ap.railgunX + rgOff.dx * 0.4, ap.railgunY + rgOff.dy * 0.4);
      ctx.strokeStyle = `rgba(103, 232, 249, ${0.5 + pulse * 0.48})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 29 + pulse * 6, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#05070A';
      ctx.lineWidth = 2;
      ctx.fillRect(-22, -10, 44, 20);
      ctx.strokeRect(-22, -10, 44, 20);
      ctx.strokeStyle = '#67E8F9';
      ctx.strokeRect(-20, -8, 40, 16);
      ctx.fillStyle = '#FFF3B0';
      ctx.fillRect(-14, -3, 28, 6);
      ctx.restore();
    }

    if (ap.mode === 'CLAW_TELEGRAPH') {
      const prog = clamp(1 - ap.modeTimer / 0.75, 0, 1);
      const halfArc = (68 * Math.PI) / 180;
      const cleaveR = 122;
      ctx.save();
      ctx.fillStyle = `rgba(217, 4, 41, ${0.14 + prog * 0.18})`;
      ctx.beginPath();
      ctx.moveTo(ap.x, ap.y);
      ctx.arc(
        ap.x,
        ap.y,
        cleaveR * Math.max(0.18, prog),
        ap.angle - halfArc,
        ap.angle + halfArc,
      );
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(103, 232, 249, 0.72)';
      ctx.setLineDash([7, 5]);
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(ap.x, ap.y);
      ctx.arc(ap.x, ap.y, cleaveR, ap.angle - halfArc, ap.angle + halfArc);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    } else if (ap.mode === 'LEAP_TELEGRAPH') {
      const prog = clamp(1 - ap.modeTimer / 0.75, 0, 1);
      ctx.save();
      ctx.fillStyle = `rgba(217, 4, 41, ${0.14 + prog * 0.2})`;
      ctx.beginPath();
      ctx.arc(ap.leapTargetX, ap.leapTargetY, 125 * Math.max(0.15, prog), 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 243, 176, 0.75)';
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(ap.leapTargetX, ap.leapTargetY, 125, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (ap.railgunBeamTimer > 0) {
      ctx.save();
      ctx.translate(ap.railgunX, ap.railgunY);
      ctx.rotate(ap.railgunBeamAngle);
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.58)';
      ctx.lineWidth = 48;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(900, 0);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(900, 0);
      ctx.stroke();
      ctx.restore();
    }

    if (ap.overdriveActive) {
      const odPulse = 0.5 + 0.5 * Math.sin(timeSec * 14);
      ctx.save();
      ctx.fillStyle = `rgba(255, 30, 66, ${0.2 + odPulse * 0.18})`;
      ctx.beginPath();
      ctx.arc(ap.x, ap.y - 34, 54 + odPulse * 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = odPulse > 0.5 ? '#FFF3B0' : '#FF1E42';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(ap.x, ap.y - 34, 46 + odPulse * 8, 0, Math.PI * 2);
      ctx.stroke();

      for (let aIdx = 0; aIdx < 4; aIdx++) {
        const ang = (aIdx * Math.PI) / 2 + timeSec * 6.5;
        ctx.strokeStyle = '#FFF3B0';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(
          ap.x + Math.cos(ang) * 28,
          ap.y - 34 + Math.sin(ang) * 28,
        );
        ctx.lineTo(
          ap.x + Math.cos(ang + 0.25) * 52,
          ap.y - 34 + Math.sin(ang + 0.25) * 52,
        );
        ctx.stroke();
      }
      ctx.restore();
    }

    const leapH = ap.leapHeight ?? 0;
    const isHiddenOverhead = leapH > 235;
    if (isHiddenOverhead) {
      // Looming descending shadow ring on the steel deck before Apex drops down
      const warnPulse = 0.5 + 0.5 * Math.sin(timeSec * 12);
      ctx.save();
      ctx.fillStyle = `rgba(5, 7, 10, ${0.45 + warnPulse * 0.2})`;
      ctx.beginPath();
      ctx.ellipse(ap.x, ap.y, 28 + warnPulse * 6, 16 + warnPulse * 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const shatterT = ap.shatterBurstTimer ?? 0;
    if (shatterT > 0) {
      const burstProg = clamp(1 - shatterT / 1.1, 0, 1);
      ctx.save();
      if (ap.carapaceShattered) {
        // Shattering cyan-blue ice shards erupting from cracked dark chitin carapace!
        const shardCount = 12;
        for (let sh = 0; sh < shardCount; sh++) {
          const sa = (sh * Math.PI * 2) / shardCount + 0.25;
          const dist = 18 + burstProg * (78 + (sh % 3) * 18);
          const sx = ap.x + Math.cos(sa) * dist;
          const sy = ap.y - 44 + Math.sin(sa) * dist * 0.65 - Math.sin(burstProg * Math.PI) * 26;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(sa + burstProg * 4.5);
          ctx.globalAlpha = clamp(1 - burstProg * 0.85, 0, 1);
          ctx.fillStyle = sh % 2 === 0 ? '#67E8F9' : '#BAE6FD';
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, -8);
          ctx.lineTo(5, 2);
          ctx.lineTo(-4, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.strokeStyle = `rgba(103, 232, 249, ${0.85 * (1 - burstProg)})`;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(ap.x, ap.y - 32, 24 + burstProg * 95, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Dark Crimson Bio-Overdrive shockwave when un-neutralized
        ctx.strokeStyle = `rgba(255, 30, 66, ${0.9 * (1 - burstProg)})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(ap.x, ap.y - 32, 24 + burstProg * 95, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (assets) {
      const tr = getBossStandeeTracker('apex');
      const drewApex = drawUprightStandee25D(ctx, {
        sheetId: 'boss_apex_warden',
        tracker: tr,
        wx: ap.x,
        wy: ap.y - leapH,
        drawSize: ap.overdriveActive ? 116 : 114,
        footAnchorRatio: 0.91,
        shadowRx: 40,
        shadowRy: 28,
        shadowAlpha: leapH > 20 ? 0.35 : 0.85,
        lightOriginX,
        lightOriginY,
        rimColor: ap.overdriveActive
          ? '#FF1E42'
          : ap.carapaceShattered
            ? '#67E8F9'
            : '#FF2442',
        rimRadius: ap.overdriveActive ? 40 : 34,
        inBeam: true,
        hitFlash: ap.hitFlashTimer > 0,
        chilled: ap.carapaceShattered && !ap.overdriveActive,
        facingAngle: ap.angle,
        enemyState: ap.mode,
        assets,
      });

      if (drewApex) {
        if (ap.mode === 'CLAW_TELEGRAPH' || ap.mode === 'LEAP_TELEGRAPH') {
          const collarY = ap.y - leapH - (ap.overdriveActive ? 94 : 88);
          const flashOn = Math.sin(timeSec * 36) > 0;
          ctx.save();
          ctx.strokeStyle = flashOn ? '#67E8F9' : '#FF2442';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.ellipse(ap.x, collarY, 15, 6, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = flashOn ? '#FFF3B0' : '#FF2442';
          ctx.beginPath();
          ctx.arc(ap.x, collarY, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = flashOn ? '#FF2442' : '#67E8F9';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(ap.x - 18, collarY - 7);
          ctx.lineTo(ap.x - 6, collarY + 4);
          ctx.lineTo(ap.x + 8, collarY - 8);
          ctx.lineTo(ap.x + 19, collarY + 5);
          ctx.stroke();
          ctx.restore();
        }
        return;
      }
    }

    drawDirectionalContactShadow(
      ctx,
      ap.x,
      ap.y,
      40,
      34,
      lightOriginX,
      lightOriginY,
      0.85,
    );

    const midOff = computeExtrudedOffset(ap.x, ap.y, vpX, vpY, 0.42);
    const topOff = computeExtrudedOffset(ap.x, ap.y, vpX, vpY, 0.85);

    // Base Lower Trenchcoat Remnant
    ctx.save();
    ctx.translate(ap.x, ap.y);
    ctx.rotate(ap.angle);
    ctx.fillStyle = '#140E1C';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 33, 37, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Mid Rib-Plated Torso & Sweeping Bio-Talons
    ctx.save();
    ctx.translate(ap.x + midOff.dx, ap.y + midOff.dy);
    ctx.rotate(ap.angle);
    ctx.fillStyle = ap.hitFlashTimer > 0 ? '#D90429' : '#24152E';
    ctx.strokeStyle = '#FF2442';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 29, 33, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const slash = ap.mode === 'CLAW_SLASH' ? 15 : Math.sin(ap.stridePhase) * 6;
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 4.2;
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(12, sgn * 22);
      ctx.lineTo(38 + slash, sgn * 14);
      ctx.stroke();
    }

    // Bright Pulsing Crimson Reactor Chest Core!
    const corePulse = 0.75 + 0.25 * Math.sin(timeSec * 11);
    ctx.fillStyle = '#FF1E42';
    ctx.beginPath();
    ctx.arc(7, 0, 10.5 * corePulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF3B0';
    ctx.beginPath();
    ctx.arc(8, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Top Crown Head
    ctx.save();
    ctx.translate(ap.x + topOff.dx, ap.y + topOff.dy);
    ctx.rotate(ap.angle);
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#05070A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(10, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FF2442';
    ctx.fillRect(16, -6, 4.5, 12);
    ctx.restore();

    drawDirectionalRimHighlight(
      ctx,
      ap.x + midOff.dx,
      ap.y + midOff.dy,
      33,
      lightOriginX,
      lightOriginY,
      '#FF2442',
      0.92,
    );
  }
}

export function drawBossesAndTrapsWorld(
  ctx: CanvasRenderingContext2D,
  rt: BossEncounterRuntime,
  roomId: RoomId,
  timeSec: number,
  bioScannerActive: boolean,
): void {
  drawArenaTraps25D(ctx, rt, roomId, timeSec, 640, 420);
  drawActiveBoss25D(
    ctx,
    rt,
    roomId,
    timeSec,
    bioScannerActive,
    640,
    420,
    640,
    420,
    '#FFF3B0',
  );
}
