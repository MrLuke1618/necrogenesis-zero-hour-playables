import {getConfig} from '../constants';
import {clamp, gameAudio} from '../utils/helper';
import {
  BossEncounterRuntime,
  applyRayHitToBossesAndTraps,
} from './bossSystem';
import {isDevSandboxRoom} from './devSandbox';
import {foleyEngine} from './foleyEngine';
import {castSingleRay} from './raycast';
import {
  clampPosition3Pass,
  solveSlidingMovement3Pass,
} from './collisionSolver';
import {
  clampEntityToRoomPerimeter,
  computeSafeRaycastOrigin,
} from './spatialCollision';
import {
  StandeeSheetId,
  computeEntityShoulderPos,
  drawExternalCombatWeaponFx,
  drawUprightStandee25D,
  getPartnerAllyStandeeTracker,
  getStandeeHandAndBarrelPos,
  renderOperativeSprite,
} from './standeeSprites';
import {shouldSkipExternalWeaponFxForElena} from './elenaPrebakedSheets';
import {shouldSkipExternalWeaponFxForVance} from './vancePrebakedSheets';
import {
  B207AcidCheckPhase,
  B213SnarePhase,
  BioHuskEntity,
  BreakableCrate,
  DialogueSpeaker,
  EquippedWeapon,
  OperativeId,
  OutfitId,
  PartnerState,
  PiercingBeamTrace,
  PooledParticle,
  ReactorSiegePhase,
  ReactorTendrilNode,
  RectObstacle,
  RoomDefinition,
  RoomId,
} from './types';
import {voiceDirector} from './voiceDirector';

export const B207_DOWNED_PARTNER_POS = {x: 904, y: 472} as const;
export const B213_SNARED_PARTNER_POS = {x: 525, y: 615} as const;
export const B213_SNARE_CYST_POS = {x: 575, y: 565} as const;
export const B213_SNARE_MAX_HP = 95;

export interface PartnerAllyRuntime {
  allyId: OperativeId;
  outfitId?: OutfitId;
  activeInRoom: boolean;
  roomId: RoomId;
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  angle: number;
  walkBob: number;
  moveSpeedRatio: number;
  equippedWeapon: 'pistol_9mm' | 'shotgun_riot' | 'revolver_38';
  reunionDropTimer: number;
  reunionLandedBurstDone: boolean;
  fireCooldown: number;
  burstShotsRemaining: number;
  burstGapTimer: number;
  shotsUntilReload: number;
  reloadTimer: number;
  reloadVoiceCooldown: number;
  muzzleFlashTimer: number;
  recoilTimer: number;
  drawTimer: number;
  hurtTimer: number;
  flankSign: 1 | -1;
  flankSwitchTimer: number;
  scannerCooldown: number;
  scannerWaveTimer: number;
  scannerHighlightTimer: number;
  healTossCooldown: number;
  healArc: {
    active: boolean;
    startX: number;
    startY: number;
    targetX: number;
    targetY: number;
    progress: number;
  };
  calloutText: string;
  calloutTimer: number;
}

export function createInitialPartnerAllyRuntime(
  playerOperativeId: OperativeId,
): PartnerAllyRuntime {
  const allyId: OperativeId = playerOperativeId === 'vance' ? 'elena' : 'vance';
  return {
    allyId,
    activeInRoom: false,
    roomId: 'b2_freight_landing',
    hp: 140,
    maxHp: 140,
    x: 445,
    y: 395,
    angle: -Math.PI / 2,
    walkBob: 0,
    moveSpeedRatio: 0,
    equippedWeapon: allyId === 'vance' ? 'pistol_9mm' : 'revolver_38',
    reunionDropTimer: 0,
    reunionLandedBurstDone: true,
    fireCooldown: 0.85,
    burstShotsRemaining: 0,
    burstGapTimer: 0,
    shotsUntilReload: allyId === 'vance' ? 9 : 6,
    reloadTimer: 0,
    reloadVoiceCooldown: 0,
    muzzleFlashTimer: 0,
    recoilTimer: 0,
    drawTimer: 0,
    hurtTimer: 0,
    flankSign: 1,
    flankSwitchTimer: 4.5,
    scannerCooldown: 1.8,
    scannerWaveTimer: 0,
    scannerHighlightTimer: 0,
    healTossCooldown: 0,
    healArc: {
      active: false,
      startX: 0,
      startY: 0,
      targetX: 0,
      targetY: 0,
      progress: 0,
    },
    calloutText: '',
    calloutTimer: 0,
  };
}

function resolveCircleRectLocal(
  cx: number,
  cy: number,
  r: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
): {x: number; y: number} {
  const closestX = clamp(cx, rx, rx + rw);
  const closestY = clamp(cy, ry, ry + rh);
  const dx = cx - closestX;
  const dy = cy - closestY;
  const distSq = dx * dx + dy * dy;
  if (distSq >= r * r || distSq === 0) {
    if (distSq === 0) return {x: cx, y: ry - r};
    return {x: cx, y: cy};
  }
  const dist = Math.sqrt(distSq);
  const overlap = r - dist;
  return {
    x: cx + (dx / dist) * overlap,
    y: cy + (dy / dist) * overlap,
  };
}

export function positionPartnerBesidePlayerOnTransition(
  ally: PartnerAllyRuntime,
  room: RoomDefinition,
  playerX: number,
  playerY: number,
  playerAngle: number,
  crates: BreakableCrate[] = [],
): void {
  const backX = playerX - Math.cos(playerAngle) * 58 + Math.sin(playerAngle) * 34;
  const backY = playerY - Math.sin(playerAngle) * 58 - Math.cos(playerAngle) * 34;
  const safe = clampPosition3Pass(backX, backY, room, room.obstacles, crates, {
    allowDoorwayAlcoves: false,
  });
  ally.roomId = room.id;
  ally.x = safe.x;
  ally.y = safe.y;
  ally.angle = playerAngle;
  ally.moveSpeedRatio = 0;
  ally.burstShotsRemaining = 0;
}

export function updatePartnerAllyAI(opts: {
  ally: PartnerAllyRuntime;
  dt: number;
  room: RoomDefinition;
  activeObstacles: RectObstacle[];
  crates: BreakableCrate[];
  segments: {x1: number; y1: number; x2: number; y2: number}[];
  segCount: number;
  partnerState: PartnerState;
  trustEstablished: boolean;
  b2ReunionDone: boolean;
  b207AcidCheckPhase: B207AcidCheckPhase;
  b213SnarePhase: B213SnarePhase;
  b213SiegePhase: ReactorSiegePhase;
  b213Tendrils: ReactorTendrilNode[];
  neutralizerInjected: boolean;
  ngPlusEscalationActive: boolean;
  playerX: number;
  playerY: number;
  playerAngle: number;
  playerHp: number;
  playerMaxHp: number;
  husks: BioHuskEntity[];
  bossRuntime: BossEncounterRuntime;
  beamTraces: PiercingBeamTrace[];
  onHealPlayer: (amount: number) => void;
  onDamageMutantFromAlly: (
    h: BioHuskEntity,
    dmg: number,
    hitAngle: number,
    isShotgun: boolean,
  ) => void;
  onBossDefeated: (
    bossId: 'goliath' | 'hydra' | 'apex_warden',
    x: number,
    y: number,
  ) => void;
  spawnParticles: (
    x: number,
    y: number,
    count: number,
    kind: PooledParticle['kind'],
    color: string,
    baseAngle?: number,
    spread?: number,
  ) => void;
  pushSubtitle: (speaker: DialogueSpeaker, text: string) => void;
}): void {
  const {
    ally,
    dt,
    room,
    activeObstacles,
    crates,
    segments,
    segCount,
    partnerState,
    trustEstablished,
    b2ReunionDone,
    b207AcidCheckPhase,
    b213SnarePhase,
    b213SiegePhase,
    b213Tendrils,
    neutralizerInjected,
    ngPlusEscalationActive,
    playerX,
    playerY,
    playerAngle,
    playerHp,
    playerMaxHp,
    husks,
    bossRuntime,
    beamTraces,
    onHealPlayer,
    onDamageMutantFromAlly,
    onBossDefeated,
    spawnParticles,
    pushSubtitle,
  } = opts;

  if (ally.reloadVoiceCooldown > 0) {
    ally.reloadVoiceCooldown = Math.max(0, ally.reloadVoiceCooldown - dt);
  }
  if (ally.healTossCooldown > 0) {
    ally.healTossCooldown = Math.max(0, ally.healTossCooldown - dt);
  }
  if (ally.calloutTimer > 0) {
    ally.calloutTimer = Math.max(0, ally.calloutTimer - dt);
  }
  if (ally.muzzleFlashTimer > 0) {
    ally.muzzleFlashTimer = Math.max(0, ally.muzzleFlashTimer - dt);
  }
  if (ally.recoilTimer > 0) {
    ally.recoilTimer = Math.max(0, ally.recoilTimer - dt);
  }
  if (ally.drawTimer > 0) {
    ally.drawTimer = Math.max(0, ally.drawTimer - dt);
  }
  if (ally.hurtTimer > 0) {
    ally.hurtTimer = Math.max(0, ally.hurtTimer - dt);
  }
  if (ally.scannerWaveTimer > 0) {
    ally.scannerWaveTimer = Math.max(0, ally.scannerWaveTimer - dt);
  }
  if (ally.scannerHighlightTimer > 0) {
    ally.scannerHighlightTimer = Math.max(0, ally.scannerHighlightTimer - dt);
  }

  // Advance flying Bio-Gel / Medicinal Herb arc from Elena's shoulder to Vance's chest
  if (ally.healArc.active) {
    ally.healArc.targetX = playerX;
    ally.healArc.targetY = playerY - 38;
    ally.healArc.progress += dt / 0.36;
    if (ally.healArc.progress >= 1) {
      ally.healArc.active = false;
      const healAmt = Math.max(25, Math.round(playerMaxHp * 0.35));
      onHealPlayer(healAmt);
      gameAudio.playPotionGulp();
      gameAudio.playPowerupChime();
      spawnParticles(playerX, playerY - 38, 16, 'frost', '#2EC4B6');
    }
  }

  // Partner is ONLY an active field combat ally on Sub-Level B2 (or DEV-01..DEV-04 QA Sandbox) when UNINJURED & Reunited!
  const onB2 = room.floor === 'B2' || isDevSandboxRoom(room.id);
  if (!onB2 || partnerState !== 'UNINJURED' || !b2ReunionDone) {
    ally.activeInRoom = false;
    ally.moveSpeedRatio = 0;
    return;
  }

  // If downed by acid at B2-07 crank or snared by core tendril in B2-13, hold special rescue state!
  if (b207AcidCheckPhase === 'DOWNED_ACID') {
    ally.roomId = 'b2_tunnels';
    if (room.id === 'b2_tunnels') {
      const safeDowned = clampPosition3Pass(
        B207_DOWNED_PARTNER_POS.x,
        B207_DOWNED_PARTNER_POS.y,
        room,
        activeObstacles,
        crates,
        {allowDoorwayAlcoves: false},
      );
      ally.x = safeDowned.x;
      ally.y = safeDowned.y;
      ally.activeInRoom = true;
    } else {
      ally.x = B207_DOWNED_PARTNER_POS.x;
      ally.y = B207_DOWNED_PARTNER_POS.y;
      ally.activeInRoom = false;
    }
    ally.moveSpeedRatio = 0;
    ally.hurtTimer = 0.25;
    return;
  }

  if (room.id === 'b2_reactor' && b213SnarePhase === 'SNARED') {
    ally.roomId = 'b2_reactor';
    const safeSnared = clampPosition3Pass(
      B213_SNARED_PARTNER_POS.x,
      B213_SNARED_PARTNER_POS.y,
      room,
      activeObstacles,
      crates,
      {allowDoorwayAlcoves: false},
    );
    ally.x = safeSnared.x;
    ally.y = safeSnared.y;
    ally.activeInRoom = true;
    ally.moveSpeedRatio = 0;
    ally.hurtTimer = 0.25;
    return;
  }

  // Sync room if player transitioned across B2 rooms
  if (ally.roomId !== room.id) {
    positionPartnerBesidePlayerOnTransition(
      ally,
      room,
      playerX,
      playerY,
      playerAngle,
      crates,
    );
  }
  ally.activeInRoom = true;

  // Handle B2-01 Overhead Maintenance Hatch Drop-In Animation (1.15s)
  if (ally.reunionDropTimer > 0) {
    ally.reunionDropTimer = Math.max(0, ally.reunionDropTimer - dt);
    ally.angle = Math.atan2(playerY - ally.y, playerX - ally.x);
    ally.moveSpeedRatio = 0;
    if (ally.reunionDropTimer <= 0.22 && !ally.reunionLandedBurstDone) {
      ally.reunionLandedBurstDone = true;
      gameAudio.playJumpLandingThud();
      spawnParticles(ally.x, ally.y, 12, 'spark', '#2EC4B6');
    }
    return;
  }

  const allySpeaker: DialogueSpeaker = ally.allyId === 'elena' ? 'ELENA' : 'VANCE';

  // --- ALLY DR. ELENA ROSTOVA: EMERGENCY BIO-GEL / HERB TOSS (<= 35% HP, 48s Cooldown) ---
  if (
    ally.allyId === 'elena' &&
    !room.isSafeRoom &&
    playerHp > 0 &&
    playerHp / Math.max(1, playerMaxHp) <= 0.35 &&
    ally.healTossCooldown <= 0 &&
    !ally.healArc.active
  ) {
    const tossShoulder = computeEntityShoulderPos(
      ally.x,
      ally.y,
      ally.angle,
      ally.allyId === 'elena' ? 81 : 84,
      ally.walkBob,
      ally.moveSpeedRatio,
    );
    ally.healTossCooldown = 48.0;
    ally.healArc = {
      active: true,
      startX: tossShoulder.shoulderX,
      startY: tossShoulder.shoulderY,
      targetX: playerX,
      targetY: playerY - 38,
      progress: 0,
    };
    ally.calloutText = 'CATCH // BIO GEL (+35% HP)!';
    ally.calloutTimer = 3.2;
    gameAudio.playConfirmSelect();
    voiceDirector.speakLine(
      'ELENA',
      trustEstablished
        ? 'Marcus, catch: patch yourself up!'
        : 'Vance, catch: patch yourself up!',
      (sp, clean) => pushSubtitle(sp, clean),
      undefined,
      {tier: 2, channel: 'LOCAL', prosody: 'URGENT'},
    );
  }

  // --- ALLY DR. ELENA ROSTOVA: ACTIVE BIO-SCANNER WEAKPOINT PULSE (#2EC4B6) ---
  if (ally.allyId === 'elena' && !room.isSafeRoom) {
    ally.scannerCooldown -= dt;
    if (ally.scannerCooldown <= 0) {
      const hasThreatsHere =
        husks.some(
          (h) =>
            h.roomId === room.id &&
            h.state !== 'DEAD' &&
            (!h.ngPlusExtra || ngPlusEscalationActive),
        ) ||
        (room.id === 'b2_cryolab' && !bossRuntime.hydra.defeated) ||
        (room.id === 'b2_elevator' && !bossRuntime.apex.defeated) ||
        (room.id === 'b2_reactor' && b213SiegePhase === 'ACTIVE');

      if (hasThreatsHere) {
        ally.scannerCooldown = 6.2;
        ally.scannerWaveTimer = 1.35;
        ally.scannerHighlightTimer = 5.6;
        gameAudio.playTone({
          type: 'sine',
          freq: 740,
          freqTo: 1180,
          dur: 0.12,
          gain: 0.045,
        });
      } else {
        ally.scannerCooldown = 1.5;
      }
    }
  }

  // --- SMOOTH TACTICAL FOLLOW & NON-BLOCKING SIDESTEP POSITIONING ---
  ally.flankSwitchTimer -= dt;
  if (ally.flankSwitchTimer <= 0) {
    ally.flankSwitchTimer = 5.0 + Math.random() * 3.0;
    ally.flankSign = ally.flankSign === 1 ? -1 : 1;
  }

  const followAngle = playerAngle + Math.PI + ally.flankSign * 0.62;
  const followDist = room.isSafeRoom ? 92 : 84;
  const initialGoal = clampPosition3Pass(
    playerX + Math.cos(followAngle) * followDist,
    playerY + Math.sin(followAngle) * followDist,
    room,
    activeObstacles,
    crates,
    {allowDoorwayAlcoves: false},
  );
  let goalX = initialGoal.x;
  let goalY = initialGoal.y;

  // Never loiter inside or block room doorways!
  for (let i = 0; i < room.doors.length; i++) {
    const d = room.doors[i];
    const dcx = d.x + d.w * 0.5;
    const dcy = d.y + d.h * 0.5;
    const dxD = goalX - dcx;
    const dyD = goalY - dcy;
    const distD = Math.hypot(dxD, dyD);
    if (distD < 90) {
      const pushX = distD > 1 ? dxD / distD : room.width * 0.5 - dcx;
      const pushY = distD > 1 ? dyD / distD : room.height * 0.5 - dcy;
      const pLen = Math.max(1, Math.hypot(pushX, pushY));
      const pushedGoal = clampEntityToRoomPerimeter(
        dcx + (pushX / pLen) * 92,
        dcy + (pushY / pLen) * 92,
        room,
        undefined,
        undefined,
        false,
      );
      goalX = pushedGoal.x;
      goalY = pushedGoal.y;
    }
  }

  // Immediate perpendicular yield if player walks close to ally (0% corridor trapping!)
  const dxFromPlayer = ally.x - playerX;
  const dyFromPlayer = ally.y - playerY;
  const distToPlayer = Math.hypot(dxFromPlayer, dyFromPlayer);
  if (distToPlayer < 48) {
    const nx = distToPlayer > 0.5 ? dxFromPlayer / distToPlayer : 1;
    const ny = distToPlayer > 0.5 ? dyFromPlayer / distToPlayer : 0;
    const perpX = -ny * ally.flankSign;
    const perpY = nx * ally.flankSign;
    const sideGoal = clampPosition3Pass(
      ally.x + (nx * 0.65 + perpX * 0.75) * 60,
      ally.y + (ny * 0.65 + perpY * 0.75) * 60,
      room,
      activeObstacles,
      crates,
      {allowDoorwayAlcoves: false},
    );
    goalX = sideGoal.x;
    goalY = sideGoal.y;
  } else if (distToPlayer > 460) {
    const catchup = clampPosition3Pass(
      goalX,
      goalY,
      room,
      activeObstacles,
      crates,
      {allowDoorwayAlcoves: false},
    );
    ally.x = catchup.x;
    ally.y = catchup.y;
  }

  const toGoalX = goalX - ally.x;
  const toGoalY = goalY - ally.y;
  const goalDist = Math.hypot(toGoalX, toGoalY);
  const prevX = ally.x;
  const prevY = ally.y;

  if (goalDist > 14) {
    const moveSpd = goalDist > 150 ? 225 : goalDist > 65 ? 175 : 125;
    const effSpd = Math.min(moveSpd, goalDist / Math.max(1e-4, dt));
    const resolved = solveSlidingMovement3Pass(
      ally.x,
      ally.y,
      (toGoalX / goalDist) * effSpd,
      (toGoalY / goalDist) * effSpd,
      dt,
      room,
      activeObstacles,
      crates,
      {allowDoorwayAlcoves: false},
    );
    ally.x = resolved.x;
    ally.y = resolved.y;
  } else {
    const settled = clampPosition3Pass(
      ally.x,
      ally.y,
      room,
      activeObstacles,
      crates,
      {allowDoorwayAlcoves: false},
    );
    ally.x = settled.x;
    ally.y = settled.y;
  }
  void resolveCircleRectLocal;

  const movedDist = Math.hypot(ally.x - prevX, ally.y - prevY);
  const baseWalk = getConfig('playerWalkSpeed');
  ally.moveSpeedRatio =
    dt > 0 && movedDist > 0.35 ? clamp(movedDist / dt / baseWalk, 0, 1.45) : 0;
  if (ally.moveSpeedRatio > 0.08) {
    ally.walkBob += dt * (ally.moveSpeedRatio > 1.1 ? 13.5 : 8.6);
  }

  if (room.isSafeRoom) {
    if (ally.hp < ally.maxHp) {
      ally.hp = Math.min(ally.maxHp, ally.hp + 8 * dt);
    }
    if (ally.moveSpeedRatio > 0.1) {
      ally.angle = Math.atan2(toGoalY, toGoalX);
    } else {
      ally.angle = Math.atan2(playerY - ally.y, playerX - ally.x);
    }
    return;
  }

  // --- TARGET ACQUISITION (MUTANTS, CORE TENDRILS, B2 BOSSES) ---
  let bestTarget:
    | {kind: 'mutant'; entity: BioHuskEntity; x: number; y: number; dist: number}
    | {kind: 'tendril'; node: ReactorTendrilNode; x: number; y: number; dist: number}
    | {
        kind: 'boss';
        bossKey: 'hydra' | 'apex';
        x: number;
        y: number;
        dist: number;
      }
    | null = null;
  let bestScore = Infinity;

  const maxEngageRange = 465;
  const allyShoulderProbe = computeEntityShoulderPos(
    ally.x,
    ally.y,
    ally.angle,
    ally.allyId === 'elena' ? 81 : 84,
    ally.walkBob,
    ally.moveSpeedRatio,
  );
  const safeAllyRayOrigin = computeSafeRaycastOrigin(
    allyShoulderProbe.shoulderX,
    allyShoulderProbe.shoulderY,
    ally.x,
    ally.y,
    room,
    activeObstacles,
    crates,
  );

  for (let i = 0; i < husks.length; i++) {
    const h = husks[i];
    if (
      h.roomId !== room.id ||
      (h.ngPlusExtra && !ngPlusEscalationActive) ||
      h.state === 'DEAD' ||
      h.state === 'PLAYING_DEAD' ||
      h.state === 'DOWNED_KNEE'
    ) {
      continue;
    }
    const d = Math.hypot(h.x - ally.x, h.y - ally.y);
    if (d > maxEngageRange) continue;
    const ang = Math.atan2(
      h.y - 34 - safeAllyRayOrigin.y,
      h.x - safeAllyRayOrigin.x,
    );
    const los = castSingleRay(
      safeAllyRayOrigin.x,
      safeAllyRayOrigin.y,
      ang,
      d,
      segments,
      segCount,
    );
    if (los < d - 14) continue;
    const playerThreatDist = Math.hypot(h.x - playerX, h.y - playerY);
    const score = d * 0.65 + playerThreatDist * 0.35;
    if (score < bestScore) {
      bestScore = score;
      bestTarget = {kind: 'mutant', entity: h, x: h.x, y: h.y, dist: d};
    }
  }

  if (!bestTarget && room.id === 'b2_reactor' && b213SiegePhase === 'ACTIVE') {
    for (let i = 0; i < b213Tendrils.length; i++) {
      const td = b213Tendrils[i];
      if (!td.active) continue;
      const d = Math.hypot(td.cystX - ally.x, td.cystY - ally.y);
      if (d <= maxEngageRange && d < bestScore) {
        bestScore = d;
        bestTarget = {
          kind: 'tendril',
          node: td,
          x: td.cystX,
          y: td.cystY,
          dist: d,
        };
      }
    }
  }

  if (
    !bestTarget &&
    room.id === 'b2_cryolab' &&
    bossRuntime.hydra.active &&
    !bossRuntime.hydra.defeated
  ) {
    const hy = bossRuntime.hydra;
    const d = Math.hypot(hy.x - ally.x, hy.y - ally.y);
    if (d <= 520) {
      bestTarget = {kind: 'boss', bossKey: 'hydra', x: hy.x, y: hy.y, dist: d};
    }
  } else if (
    !bestTarget &&
    room.id === 'b2_elevator' &&
    bossRuntime.apex.active &&
    !bossRuntime.apex.defeated &&
    bossRuntime.apex.mode !== 'OBLITERATED'
  ) {
    const ap = bossRuntime.apex;
    const d = Math.hypot(ap.x - ally.x, ap.y - ally.y);
    if (d <= 520) {
      bestTarget = {kind: 'boss', bossKey: 'apex', x: ap.x, y: ap.y, dist: d};
    }
  }

  if (!bestTarget) {
    if (ally.moveSpeedRatio > 0.1) {
      ally.angle = Math.atan2(toGoalY, toGoalX);
    } else {
      ally.angle = playerAngle;
    }
    return;
  }

  // Aim smoothly from Ally's `shoulderPos` toward target torso/weakpoint!
  const targetChestY =
    bestTarget.kind === 'tendril'
      ? bestTarget.y
      : bestTarget.kind === 'boss'
        ? bestTarget.y - 52
        : bestTarget.entity.variant === 'blind_crawler'
          ? bestTarget.y - 20
          : bestTarget.y - 36;
  const aimAngle = Math.atan2(
    targetChestY - allyShoulderProbe.shoulderY,
    bestTarget.x - allyShoulderProbe.shoulderX,
  );
  ally.angle = aimAngle;

  // Handle Periodic Reload State
  if (ally.reloadTimer > 0) {
    ally.reloadTimer = Math.max(0, ally.reloadTimer - dt);
    return;
  }

  // Weapon Selection for Vance: Riot Shotgun up close / vs Riot-Husks, 9mm Pistol at medium range!
  if (ally.allyId === 'vance') {
    const wantShotgun =
      bestTarget.dist <= 168 ||
      (bestTarget.kind === 'mutant' &&
        (bestTarget.entity.variant === 'armored_riot_husk' ||
          bestTarget.entity.variant === 'blind_crawler') &&
        bestTarget.dist <= 215);
    const nextWep = wantShotgun ? 'shotgun_riot' : 'pistol_9mm';
    if (ally.equippedWeapon !== nextWep) {
      ally.equippedWeapon = nextWep;
      ally.drawTimer = 0.18;
      ally.burstShotsRemaining = 0;
    }
  } else {
    ally.equippedWeapon = 'revolver_38';
  }

  if (ally.fireCooldown > 0) {
    ally.fireCooldown = Math.max(0, ally.fireCooldown - dt);
  }
  if (ally.burstGapTimer > 0) {
    ally.burstGapTimer = Math.max(0, ally.burstGapTimer - dt);
  }

  const spawnAllyTracer = (
    ox: number,
    oy: number,
    tx: number,
    ty: number,
    col: string,
    width: number,
  ) => {
    let slot = beamTraces.find((b) => !b.active);
    if (!slot) slot = beamTraces[0];
    if (!slot) return;
    slot.active = true;
    slot.roomId = room.id;
    slot.x1 = ox;
    slot.y1 = oy;
    slot.x2 = tx;
    slot.y2 = ty;
    slot.maxLife = 0.095;
    slot.life = 0.095;
    slot.color = col;
    slot.width = width;
  };

  const fireSingleAllyShot = (wep: 'pistol_9mm' | 'shotgun_riot' | 'revolver_38') => {
    const sock = getStandeeHandAndBarrelPos(
      ally.x,
      ally.y,
      aimAngle,
      wep,
      0,
      ally.walkBob,
      ally.moveSpeedRatio,
      ally.allyId === 'elena' ? 81 : 84,
    );

    ally.muzzleFlashTimer = wep === 'shotgun_riot' ? 0.095 : 0.06;
    ally.recoilTimer = 0.09;
    ally.shotsUntilReload -= 1;

    if (wep !== 'revolver_38') {
      spawnParticles(
        sock.handX + Math.cos(aimAngle) * 5,
        sock.handY + Math.sin(aimAngle) * 5,
        1,
        'shell',
        wep === 'shotgun_riot' ? '#D90429' : '#F4A261',
        aimAngle + Math.PI / 2,
        0.5,
      );
    }

    const casingSurface = {
      floor: room.floor,
      floodedB1: room.id === 'b1_flooded_corridor',
      weapon: wep,
    };

    if (wep === 'shotgun_riot') {
      foleyEngine.playSpatial('ally_shotgun', ally.x, ally.y, playerX, playerY);
      foleyEngine.playPumpRack(320, ally.x, ally.y, playerX, playerY);
      foleyEngine.playShellCasingBounce(
        casingSurface,
        sock.handX,
        sock.handY,
        playerX,
        playerY,
        395,
      );
      for (const spreadOff of [-0.11, -0.035, 0.035, 0.11]) {
        const a = aimAngle + spreadOff;
        const d = Math.min(bestTarget!.dist, 240);
        spawnAllyTracer(
          sock.barrelX,
          sock.barrelY,
          sock.barrelX + Math.cos(a) * d,
          sock.barrelY + Math.sin(a) * d,
          '#FDBA74',
          1.8,
        );
      }
    } else if (wep === 'revolver_38') {
      foleyEngine.playSpatial('ally_revolver_38', ally.x, ally.y, playerX, playerY);
      spawnAllyTracer(
        sock.barrelX,
        sock.barrelY,
        bestTarget!.x,
        targetChestY,
        '#67E8F9',
        2.1,
      );
    } else {
      foleyEngine.playSpatial('ally_pistol_9mm', ally.x, ally.y, playerX, playerY);
      foleyEngine.playShellCasingBounce(
        casingSurface,
        sock.handX,
        sock.handY,
        playerX,
        playerY,
        240,
      );
      const jitter = (Math.random() - 0.5) * 9;
      spawnAllyTracer(
        sock.barrelX,
        sock.barrelY,
        bestTarget!.x + jitter,
        targetChestY + jitter,
        '#FFF3B0',
        1.9,
      );
    }

    // Apply fair supplementary damage (never trivializes bosses!)
    if (bestTarget!.kind === 'mutant') {
      const dmg = wep === 'shotgun_riot' ? 36 : wep === 'revolver_38' ? 23 : 18;
      onDamageMutantFromAlly(
        bestTarget!.entity,
        dmg,
        aimAngle,
        wep === 'shotgun_riot',
      );
    } else if (bestTarget!.kind === 'tendril') {
      const td = bestTarget!.node;
      td.hitFlashTimer = 0.16;
      if (wep === 'shotgun_riot' || Math.random() < 0.45) {
        td.active = false;
        td.respawnTimer = 11.5;
        gameAudio.playHuskBoneStaggerDefeat(true);
        spawnParticles(td.cystX, td.cystY, 12, 'blood', '#FF1E42');
      }
    } else if (bestTarget!.kind === 'boss') {
      const bossSupDmg =
        wep === 'shotgun_riot' ? 16 : wep === 'revolver_38' ? 12 : 9;
      applyRayHitToBossesAndTraps({
        rt: bossRuntime,
        roomId: room.id,
        ox: sock.barrelX,
        oy: sock.barrelY,
        angle: aimAngle,
        maxDist: bestTarget!.dist + 45,
        damage: bossSupDmg,
        focusedShot: ally.allyId === 'elena',
        weapon: wep,
        neutralizerInjected,
        spawnParticles: (px, py, cnt, knd, col) =>
          spawnParticles(px, py, cnt, knd, col),
        onSubtitle: (msg) => pushSubtitle('SYSTEM', msg),
        onBossDefeated,
      });
    }

    // Trigger Reload Beat & Callout when magazine empties
    if (ally.shotsUntilReload <= 0) {
      ally.reloadTimer = ally.allyId === 'vance' ? 1.45 : 1.35;
      ally.shotsUntilReload = ally.allyId === 'vance' ? 9 : 6;
      ally.burstShotsRemaining = 0;
      gameAudio.playCrispClick();
      if (ally.allyId === 'vance') {
        ally.calloutText = 'RELOADING // COVER ME!';
        ally.calloutTimer = 2.1;
        if (ally.reloadVoiceCooldown <= 0) {
          ally.reloadVoiceCooldown = 22.0;
          if (!voiceDirector.isTapePlaying()) {
            voiceDirector.speakLine(
              'VANCE',
              'Reloading, cover me!',
              (sp, cl) => pushSubtitle(sp, cl),
              undefined,
              {tier: 2, channel: 'LOCAL', prosody: 'URGENT'},
            );
          } else {
            pushSubtitle('VANCE', 'Reloading, cover me!');
          }
        }
      } else {
        ally.calloutText = 'RELOADING .38!';
        ally.calloutTimer = 1.6;
      }
    }
  };

  if (ally.allyId === 'vance') {
    if (ally.equippedWeapon === 'shotgun_riot') {
      if (ally.fireCooldown <= 0) {
        ally.fireCooldown = 1.38;
        fireSingleAllyShot('shotgun_riot');
      }
    } else {
      // Controlled 3-round 9mm bursts
      if (ally.burstShotsRemaining > 0 && ally.burstGapTimer <= 0) {
        ally.burstShotsRemaining -= 1;
        ally.burstGapTimer = 0.17;
        if (ally.burstShotsRemaining <= 0) {
          ally.fireCooldown = 1.15;
        }
        fireSingleAllyShot('pistol_9mm');
      } else if (ally.burstShotsRemaining <= 0 && ally.fireCooldown <= 0) {
        ally.burstShotsRemaining = 2;
        ally.burstGapTimer = 0.17;
        fireSingleAllyShot('pistol_9mm');
      }
    }
  } else {
    // Dr. Elena Rostova supporting .38 Special shots
    if (ally.fireCooldown <= 0) {
      ally.fireCooldown = 1.24;
      fireSingleAllyShot('revolver_38');
    }
  }
}

/**
 * Renders the Active 2.5D AI Combat Ally using their full upright standee sprite sheet,
 * grounded shadow, rim-light, left/right aim mirroring, and exclusive sleeve-masked weapon overlay!
 */
export function drawPartnerAlly25D(
  ctx: CanvasRenderingContext2D,
  opts: {
    ally: PartnerAllyRuntime;
    timeSec: number;
    lightOriginX: number;
    lightOriginY: number;
    assets: Record<string, HTMLImageElement | null>;
  },
): void {
  const {ally, timeSec, lightOriginX, lightOriginY, assets} = opts;
  if (!ally.activeInRoom) return;

  const sheetId: StandeeSheetId = ally.allyId === 'elena' ? 'elena' : 'vance';
  const tracker = getPartnerAllyStandeeTracker(ally.allyId);
  const normAllyAim = Math.atan2(Math.sin(ally.angle), Math.cos(ally.angle));
  tracker.facingRight = Math.abs(normAllyAim) <= Math.PI / 2;

  // Drop-down height offset during the B2-01 Overhead Maintenance Hatch Reunion!
  const dropProgress =
    ally.reunionDropTimer > 0
      ? clamp((ally.reunionDropTimer - 0.2) / 0.95, 0, 1)
      : 0;
  const dropOffsetY = dropProgress * dropProgress * 145;
  const drawY = ally.y - dropOffsetY;

  if (ally.reunionDropTimer > 0) {
    // Overhead illuminated maintenance hatch shaft beam + swirling cryo mist in B2-01
    ctx.save();
    for (let m = 0; m < 6; m++) {
      const mAng = timeSec * 3.2 + (m * Math.PI) / 3;
      const mRad = 18 + ((timeSec * 28 + m * 11) % 36);
      const mx = ally.x + Math.cos(mAng) * mRad;
      const my = ally.y + Math.sin(mAng) * mRad * 0.55;
      ctx.fillStyle = `rgba(103, 232, 249, ${0.24 * clamp(ally.reunionDropTimer, 0.25, 1)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 16 + (m % 3) * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.65)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.ellipse(ally.x, ally.y, 28, 15, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Expanding Cyan (#2EC4B6) Bio-Scanner Wave Ring around Ally Elena!
  if (ally.allyId === 'elena' && ally.scannerWaveTimer > 0) {
    const prog = 1 - ally.scannerWaveTimer / 1.35;
    const rad = Math.max(12, prog * 340);
    ctx.save();
    ctx.strokeStyle = `rgba(46, 196, 182, ${(1 - prog) * 0.78})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(ally.x, ally.y, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Subtle Teal/Cyan Tactical Ally Floor Ring (distinguishes friendly operative clearly in combat)
  ctx.save();
  ctx.strokeStyle =
    ally.allyId === 'elena'
      ? 'rgba(46, 196, 182, 0.5)'
      : 'rgba(255, 243, 176, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(ally.x, ally.y, 20, 11, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const allyDrawSize = ally.allyId === 'elena' ? 81 : 84;
  const drewStandee = drawUprightStandee25D(ctx, {
    sheetId,
    tracker,
    wx: ally.x,
    wy: drawY,
    drawSize: allyDrawSize,
    footAnchorRatio: 0.91,
    shadowRx: 19,
    shadowRy: 13.5,
    shadowAlpha: dropOffsetY > 10 ? 0.42 : 0.78,
    lightOriginX,
    lightOriginY,
    rimColor: ally.allyId === 'elena' ? '#2EC4B6' : '#FFF3B0',
    rimRadius: 18,
    inBeam: true,
    hitFlash: ally.hurtTimer > 0.05,
    outfitId: ally.outfitId ?? 'standard_issue',
    equippedWeapon: ally.equippedWeapon as EquippedWeapon,
    isReloading: ally.reloadTimer > 0,
    fireRecoilTimer: Math.max(ally.recoilTimer, ally.muzzleFlashTimer),
    muzzleFlashTimer: ally.muzzleFlashTimer,
    moveSpeedRatio: ally.moveSpeedRatio,
    hurtTimer: ally.hurtTimer,
    animTime: timeSec,
    timeSec,
    assets,
  });

  const allyStanceProbe = {
    hp: ally.hp,
    hurtTimer: ally.hurtTimer,
    isReloading: ally.reloadTimer > 0,
    fireRecoilTimer: Math.max(ally.recoilTimer, ally.muzzleFlashTimer),
    muzzleFlashTimer: ally.muzzleFlashTimer,
    moveSpeedRatio: ally.moveSpeedRatio,
    equippedWeapon: ally.equippedWeapon as EquippedWeapon,
    animTime: timeSec,
  };
  const skipAllyWeaponOverlay =
    (ally.allyId === 'vance' &&
      shouldSkipExternalWeaponFxForVance(allyStanceProbe, assets)) ||
    (ally.allyId === 'elena' &&
      shouldSkipExternalWeaponFxForElena(allyStanceProbe, assets));

  if (
    drewStandee &&
    !skipAllyWeaponOverlay &&
    dropOffsetY < 18 &&
    ally.muzzleFlashTimer > 0
  ) {
    drawExternalCombatWeaponFx(ctx, {
      operativeId: ally.allyId,
      drawSize: allyDrawSize,
      playerX: ally.x,
      playerY: drawY,
      aimAngle: ally.angle,
      equippedWeapon: ally.equippedWeapon as EquippedWeapon,
      recoilTimer: ally.recoilTimer,
      muzzleFlashTimer: ally.muzzleFlashTimer,
      knifeSlashTimer: 0,
      walkBob: ally.walkBob,
      moveSpeedRatio: ally.moveSpeedRatio,
    });
  }

  // Flying Medicinal Herb / Bio-Gel Arc tossed from Elena to Vance!
  if (ally.healArc.active) {
    const u = clamp(ally.healArc.progress, 0, 1);
    const hx = ally.healArc.startX + (ally.healArc.targetX - ally.healArc.startX) * u;
    const hy =
      ally.healArc.startY +
      (ally.healArc.targetY - ally.healArc.startY) * u -
      Math.sin(u * Math.PI) * 34;
    ctx.save();
    ctx.shadowColor = '#2EC4B6';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#2EC4B6';
    ctx.strokeStyle = '#FFF3B0';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(hx, hy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Compact Callsign / Reload / Heal Callout Tag above Ally
  ctx.save();
  const tagY = drawY - 76;
  if (ally.calloutTimer > 0 && ally.calloutText) {
    ctx.font = "bold 9.5px 'Share Tech Mono', monospace";
    const tw = ctx.measureText(ally.calloutText).width + 12;
    ctx.fillStyle = 'rgba(6, 12, 20, 0.92)';
    ctx.strokeStyle = ally.allyId === 'elena' ? '#2EC4B6' : '#F4A261';
    ctx.lineWidth = 1.4;
    ctx.fillRect(ally.x - tw * 0.5, tagY - 12, tw, 15);
    ctx.strokeRect(ally.x - tw * 0.5, tagY - 12, tw, 15);
    ctx.fillStyle = '#FFF3B0';
    ctx.textAlign = 'center';
    ctx.fillText(ally.calloutText, ally.x, tagY - 1.5);
  } else {
    ctx.font = "bold 8.5px 'Share Tech Mono', monospace";
    ctx.fillStyle = ally.allyId === 'elena' ? '#67E8F9' : '#FFF3B0';
    ctx.textAlign = 'center';
    ctx.fillText(
      ally.allyId === 'elena' ? 'DR. ROSTOVA [ALLY]' : 'VANCE [ALLY]',
      ally.x,
      tagY,
    );
    if (ally.hp < ally.maxHp && ally.hp > 0) {
      const hpRatio = clamp(ally.hp / Math.max(1, ally.maxHp), 0, 1);
      ctx.fillStyle = 'rgba(5, 8, 14, 0.85)';
      ctx.fillRect(ally.x - 22, tagY + 4, 44, 3.5);
      ctx.fillStyle = hpRatio <= 0.3 ? '#FF4D6D' : '#2EC4B6';
      ctx.fillRect(ally.x - 22, tagY + 4, Math.round(44 * hpRatio), 3.5);
    }
  }
  ctx.restore();
}

/**
 * Renders the Overhead Maintenance Hatch in `B2-01` AND the `WOUNDED` Partner resting
 * safely at the `B2-03 Maintenance Bunk [Safe Room 03]` comms bench (distinct from LOST/SACRIFICED!).
 */
export function drawB201HatchAndWoundedPartner25D(
  ctx: CanvasRenderingContext2D,
  opts: {
    roomId: RoomId;
    playerOperativeId: OperativeId;
    partnerState: PartnerState;
    b2ReunionDone: boolean;
    timeSec: number;
    assets: Record<string, HTMLImageElement | null>;
  },
): void {
  const {
    roomId,
    playerOperativeId,
    partnerState,
    b2ReunionDone,
    timeSec,
    assets,
  } = opts;

  if (roomId === 'b2_freight_landing') {
    // Overhead Maintenance Hatch Frame at (445, 395) where Partner drops into B2-01!
    ctx.save();
    ctx.strokeStyle = b2ReunionDone
      ? 'rgba(46, 196, 182, 0.45)'
      : 'rgba(244, 162, 97, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(415, 365, 60, 48);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.fillRect(419, 369, 52, 40);
    ctx.fillStyle = b2ReunionDone ? '#2EC4B6' : '#F4A261';
    ctx.font = "bold 8px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText('SERVICE HATCH', 445, 361);
    ctx.restore();
  }

  // Wounded Partner resting safely at B2-03 Safe Bunk Overwatch Bench (holding 94.8 MHz comms!)
  if (roomId === 'b2_saferoom' && partnerState === 'WOUNDED') {
    const partnerOpId: OperativeId =
      playerOperativeId === 'vance' ? 'elena' : 'vance';
    const wx = 315;
    const wy = 248;

    renderOperativeSprite(ctx, {
      operativeId: partnerOpId,
      outfitId: 'standard_issue',
      x: wx,
      y: wy,
      drawSize: partnerOpId === 'elena' ? 81 : 84,
      action: 'IDLE',
      facingRight: true,
      equippedWeapon: 'unarmed',
      lightOriginX: 490,
      lightOriginY: 365,
      rimColor: '#F4A261',
      inBeam: true,
      timeSec,
      assets,
    });

    ctx.save();
    const pulse = 0.6 + 0.4 * Math.sin(timeSec * 4);
    ctx.strokeStyle = `rgba(244, 162, 97, ${pulse})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(wx, wy, 22, 12, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#F4A261';
    ctx.font = "bold 9px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText(
      playerOperativeId === 'vance'
        ? 'DR. ROSTOVA [WOUNDED • COMMS]'
        : 'M. VANCE [WOUNDED • COMMS]',
      wx,
      wy - 74,
    );
    ctx.restore();
  }
}

/**
 * Renders Deterministic B2 Partner Rescue Check #1 in `B2-07` (`b2_tunnels`):
 * Partner splashed by ruptured corrosive acid pipe beside the Manual Drawbridge Crank!
 */
export function drawB207DownedAcidPartner25D(
  ctx: CanvasRenderingContext2D,
  opts: {
    roomId: RoomId;
    playerOperativeId: OperativeId;
    phase: B207AcidCheckPhase;
    timerSec: number;
    timeSec: number;
    assets: Record<string, HTMLImageElement | null>;
  },
): void {
  const {roomId, playerOperativeId, phase, timerSec, timeSec, assets} = opts;
  if (roomId !== 'b2_tunnels') return;

  const px = B207_DOWNED_PARTNER_POS.x;
  const py = B207_DOWNED_PARTNER_POS.y;

  if (phase === 'SACRIFICED') {
    // Arc-welded gear lock left behind by sacrificed partner keeping bridge permanently open!
    ctx.save();
    ctx.strokeStyle = '#F472B6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(964, 518, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#FCA5A5';
    ctx.font = "bold 8.5px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText('GEAR WELDED OPEN [SACRIFICE]', 964, 500);
    ctx.restore();
    return;
  }

  if (phase !== 'DOWNED_ACID') return;

  const partnerOpId: OperativeId =
    playerOperativeId === 'vance' ? 'elena' : 'vance';

  ctx.save();
  // Sizzling corrosive acid puddle & ruptured pipe spray around crank
  const pulse = 0.55 + 0.45 * Math.sin(timeSec * 8);
  ctx.fillStyle = `rgba(132, 204, 22, ${0.28 + pulse * 0.14})`;
  ctx.strokeStyle = '#A7F432';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(px, py + 4, 32, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  renderOperativeSprite(ctx, {
    operativeId: partnerOpId,
    outfitId: 'standard_issue',
    x: px,
    y: py + 8,
    drawSize: partnerOpId === 'elena' ? 81 : 84,
    action: 'HURT',
    frameIndex: 10,
    facingRight: true,
    equippedWeapon: 'unarmed',
    lightOriginX: px,
    lightOriginY: py - 40,
    rimColor: '#84CC16',
    inBeam: true,
    timeSec,
    assets,
  });

  // Countdown ring around downed partner
  const ratio = clamp(timerSec / 45, 0.03, 1);
  ctx.strokeStyle = timerSec <= 12 ? '#FF1E42' : '#38BDF8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(px, py - 8, 30, -Math.PI / 2, -Math.PI / 2 + ratio * Math.PI * 2);
  ctx.stroke();

  const callout = `[E] STABILIZE ACID BURNS (${timerSec.toFixed(1)}s)`;
  ctx.font = "bold 9.5px 'Share Tech Mono', monospace";
  const tw = ctx.measureText(callout).width + 12;
  ctx.fillStyle = 'rgba(7, 11, 18, 0.94)';
  ctx.strokeStyle = timerSec <= 12 ? '#FF1E42' : '#38BDF8';
  ctx.lineWidth = 1.5;
  ctx.fillRect(px - tw * 0.5, py - 88, tw, 16);
  ctx.strokeRect(px - tw * 0.5, py - 88, tw, 16);
  ctx.fillStyle = '#FFF3B0';
  ctx.textAlign = 'center';
  ctx.fillText(callout, px, py - 76.5);
  ctx.restore();
}

/**
 * Renders Deterministic B2 Partner Rescue Check #2 in `B2-13` (`b2_reactor`):
 * Massive Bio-Reactor Core Tendril coiling around Partner + Pulsing Glowing Crimson Weakpoint Cyst Node!
 */
export function drawB213SnaredPartnerAndCyst25D(
  ctx: CanvasRenderingContext2D,
  opts: {
    roomId: RoomId;
    playerOperativeId: OperativeId;
    phase: B213SnarePhase;
    timerSec: number;
    cystHp: number;
    timeSec: number;
    assets: Record<string, HTMLImageElement | null>;
  },
): void {
  const {roomId, playerOperativeId, phase, timerSec, cystHp, timeSec, assets} =
    opts;
  if (roomId !== 'b2_reactor' || phase !== 'SNARED') return;

  const px = B213_SNARED_PARTNER_POS.x;
  const py = B213_SNARED_PARTNER_POS.y;
  const cx = B213_SNARE_CYST_POS.x;
  const cy = B213_SNARE_CYST_POS.y;
  const rootX = 648;
  const rootY = 496;

  const partnerOpId: OperativeId =
    playerOperativeId === 'vance' ? 'elena' : 'vance';
  const writhe = Math.sin(timeSec * 9.5) * 8;

  ctx.save();
  // 1. Massive Writhing Bio-Reactor Core Tendril from Central Vessel -> Cyst -> Coiled Partner
  ctx.strokeStyle = '#05070A';
  ctx.lineWidth = 21;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(rootX, rootY);
  ctx.quadraticCurveTo(cx + writhe, cy - writhe * 0.6, px, py - 18);
  ctx.stroke();

  ctx.strokeStyle = '#581C3C';
  ctx.lineWidth = 15;
  ctx.stroke();

  ctx.strokeStyle = '#FB7185';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 2. Pinned Partner struggling in tendril coils
  renderOperativeSprite(ctx, {
    operativeId: partnerOpId,
    outfitId: 'standard_issue',
    x: px + writhe * 0.2,
    y: py + 4,
    drawSize: partnerOpId === 'elena' ? 81 : 84,
    action: 'HURT',
    frameIndex: 8 + (Math.floor(timeSec * 8) % 5),
    facingRight: true,
    equippedWeapon: 'unarmed',
    lightOriginX: cx,
    lightOriginY: cy,
    rimColor: '#FF1E42',
    inBeam: true,
    timeSec,
    assets,
  });

  // Coiling tendril bands across partner's waist
  ctx.strokeStyle = '#4C1D3D';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(px, py - 24, 18, 0.15, Math.PI - 0.15);
  ctx.stroke();

  // 3. Unmistakable Pulsing Glowing Crimson Weakpoint Cyst Node (#E63946) + Cyan Target Brackets!
  const pulse = 0.8 + 0.25 * Math.sin(timeSec * 14);
  ctx.shadowColor = '#E63946';
  ctx.shadowBlur = 20;
  ctx.fillStyle = '#E63946';
  ctx.strokeStyle = '#FFF3B0';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx, cy, 18 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#FFF3B0';
  ctx.beginPath();
  ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
  ctx.fill();

  // Glowing Cyan (#2EC4B6) Lock-On Reticle Brackets around the Crimson Cyst
  ctx.strokeStyle = '#2EC4B6';
  ctx.lineWidth = 2.2;
  const br = 26;
  ctx.beginPath();
  ctx.moveTo(cx - br, cy - br + 8);
  ctx.lineTo(cx - br, cy - br);
  ctx.lineTo(cx - br + 8, cy - br);
  ctx.moveTo(cx + br - 8, cy - br);
  ctx.lineTo(cx + br, cy - br);
  ctx.lineTo(cx + br, cy - br + 8);
  ctx.moveTo(cx - br, cy + br - 8);
  ctx.lineTo(cx - br, cy + br);
  ctx.lineTo(cx - br + 8, cy + br);
  ctx.moveTo(cx + br - 8, cy + br);
  ctx.lineTo(cx + br, cy + br);
  ctx.lineTo(cx + br, cy + br - 8);
  ctx.stroke();

  // Cyst HP mini-bar + Crisp Callout: SHOOT / SHOCK CYST — 12.0s
  const hpRatio = clamp(cystHp / B213_SNARE_MAX_HP, 0, 1);
  ctx.fillStyle = 'rgba(5, 8, 14, 0.92)';
  ctx.fillRect(cx - 28, cy + 24, 56, 5);
  ctx.fillStyle = '#FF1E42';
  ctx.fillRect(cx - 28, cy + 24, 56 * hpRatio, 5);

  const label = `SHOOT / SHOCK CYST // ${timerSec.toFixed(1)}s`;
  ctx.font = "bold 10px 'Share Tech Mono', monospace";
  const tw = ctx.measureText(label).width + 14;
  ctx.fillStyle = 'rgba(18, 4, 10, 0.95)';
  ctx.strokeStyle = '#2EC4B6';
  ctx.lineWidth = 1.6;
  ctx.fillRect(cx - tw * 0.5, cy - 48, tw, 17);
  ctx.strokeRect(cx - tw * 0.5, cy - 48, tw, 17);
  ctx.fillStyle = '#FFF3B0';
  ctx.textAlign = 'center';
  ctx.fillText(label, cx, cy - 36);
  ctx.restore();
}

/**
 * Screen-space Cyan (`#2EC4B6`) Weakpoint Overlay pulsed by Ally Dr. Elena Rostova's Bio-Scanner
 * when playing as Agent Marcus Vance!
 */
export function drawAllyElenaScannerOverlay(
  ctx: CanvasRenderingContext2D,
  opts: {
    ally: PartnerAllyRuntime;
    room: RoomDefinition;
    camX: number;
    camY: number;
    zoom: number;
    timeSec: number;
    ngPlusEscalationActive: boolean;
    husks: BioHuskEntity[];
    bossRuntime: BossEncounterRuntime;
    b213SiegePhase?: ReactorSiegePhase;
    b213Tendrils?: ReactorTendrilNode[];
  },
): void {
  const {
    ally,
    room,
    camX,
    camY,
    zoom,
    timeSec,
    ngPlusEscalationActive,
    husks,
    bossRuntime,
    b213SiegePhase,
    b213Tendrils,
  } = opts;

  if (
    !ally.activeInRoom ||
    ally.allyId !== 'elena' ||
    ally.scannerHighlightTimer <= 0
  ) {
    return;
  }

  const alpha = clamp(ally.scannerHighlightTimer / 1.2, 0, 1);
  const pulse = 0.6 + 0.4 * Math.sin(timeSec * 8);

  const drawCyanTarget = (wx: number, wy: number, tag: string, r = 20) => {
    const sx = (wx - camX) * zoom;
    const sy = (wy - camY) * zoom;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = `rgba(46, 196, 182, ${0.65 + pulse * 0.35})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, r + pulse * 3, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#2EC4B6';
    ctx.font = "bold 9px 'Share Tech Mono', monospace";
    ctx.textAlign = 'center';
    ctx.fillText(tag, sx, sy - r - 7);
    ctx.restore();
  };

  for (let i = 0; i < husks.length; i++) {
    const h = husks[i];
    if (
      h.roomId !== room.id ||
      (h.ngPlusExtra && !ngPlusEscalationActive) ||
      h.state === 'DEAD'
    ) {
      continue;
    }
    if (Math.hypot(h.x - ally.x, h.y - ally.y) <= 560) {
      const tag =
        h.variant === 'armored_riot_husk' && !h.armorBroken
          ? 'SCAN: KNEES / FLANK'
          : 'WEAKPOINT [#2EC4B6]';
      drawCyanTarget(h.x, h.y - 12, tag, 19);
    }
  }

  if (room.id === 'b2_cryolab' && !bossRuntime.hydra.defeated) {
    drawCyanTarget(
      bossRuntime.hydra.x,
      bossRuntime.hydra.y - 18,
      'HYDRA SPORE CORE [CRYO WEAKPOINT]',
      34,
    );
  }
  if (
    (room.id === 'b2_elevator' ||
      (isDevSandboxRoom(room.id) && bossRuntime.apex.active)) &&
    !bossRuntime.apex.defeated
  ) {
    drawCyanTarget(
      bossRuntime.apex.x,
      bossRuntime.apex.y - 22,
      'APEX CHEST CORE [WEAKPOINT]',
      32,
    );
  }
  if (room.id === 'b2_reactor' && b213SiegePhase === 'ACTIVE' && b213Tendrils) {
    for (const td of b213Tendrils) {
      if (td.active) {
        drawCyanTarget(td.cystX, td.cystY, 'CRIMSON CYST', 18);
      }
    }
  }
}
