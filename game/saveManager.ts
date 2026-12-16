import {getZeroHourWindowSeconds} from '../constants';
import {ytPlayables} from '../kit/YTPlayablesBridge';
import {normalizeDifficulty} from './difficulty';
import {
  WEAPON_COMBAT_SPECS,
  createDefaultUpgrades,
  isEmblemItem,
  isProgressionKeyItem,
  isWeaponItem,
} from './items';
import {normalizeOutfitId} from './masterySystem';
import {normalizeVisualFilterSetting} from './visualFilters';
import {OPERATIVE_SPECS} from './operatives';
import {
  createEmptyPedestalSockets,
  deriveFallbackSeed,
} from './puzzleEngine';
import {
  AirlockRescuePhase,
  B207AcidCheckPhase,
  B213SnarePhase,
  CommsLogEntry,
  CompassRotation,
  CryoSynthCyclePhase,
  DarkroomDevelopPhase,
  ElenaRadioId,
  EmblemItemId,
  EquippedWeapon,
  InventorySlot,
  ItemId,
  KeyItemId,
  LoreIllustrationId,
  OperativeId,
  OverlordRadioIntelId,
  OperativeUpgrades,
  PartnerState,
  PedestalSocketState,
  ProfileMeta,
  RoomId,
  SavedRunSnapshot,
  SocketedEmblemKey,
  TheaterRescuePhase,
  VanceRadioId,
  VisualFilterSetting,
  WeaponItemId,
  ZappingLockerClaims,
  ZappingLockerId,
} from './types';

const STORAGE_KEY = 'bio_protocol_sector09_profiles_v1';
const VISUAL_FILTER_STORAGE_KEY = 'necrogenesis_visual_filter_v1';

const DEFAULT_CALLSIGNS: Record<number, string> = {
  1: 'SLOT 01 // CRADLE-ALPHA',
  2: 'SLOT 02 // RECON-BRAVO',
  3: 'SLOT 03 // CATALYST-OMEGA',
};

const WEAPON_ITEM_SET = new Set<string>([
  'pistol_9mm',
  'revolver_38',
  'smg_compact',
  'combat_knife',
  'stun_baton',
]);

const VALID_ROTATIONS = new Set<number>([0, 90, 180, 270]);

function normalizeLegacyRoomId(rawRoom: unknown, fallback: RoomId): RoomId {
  if (typeof rawRoom !== 'string') return fallback;
  if (rawRoom === 'b1_vestibule') return 'b1_airlock';
  if (rawRoom === 'b1_cells') return 'b1_warden_bay';
  if (rawRoom === 'b1_armory') return 'b1_watchpost';
  return rawRoom as RoomId;
}

function normalizeZappingClaims(
  raw: ZappingLockerClaims | undefined,
): ZappingLockerClaims {
  const cleanOp = (v: unknown): OperativeId | null =>
    v === 'vance' || v === 'elena' ? v : null;
  return {
    zapping_1_armory: cleanOp(raw?.zapping_1_armory),
    zapping_2_tunnels: cleanOp(raw?.zapping_2_tunnels),
  };
}

export function normalizeSavedSnapshot(
  raw: SavedRunSnapshot | null | undefined,
): SavedRunSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;

  const opId: OperativeId = raw.operativeId === 'elena' ? 'elena' : 'vance';
  const difficulty = normalizeDifficulty(raw.difficulty);
  const spec = OPERATIVE_SPECS[opId];

  const defaultUpgrades = createDefaultUpgrades();
  const upgrades: OperativeUpgrades = {
    pouchCount:
      typeof raw.upgrades?.pouchCount === 'number'
        ? raw.upgrades.pouchCount
        : defaultUpgrades.pouchCount,
    holsterStrapUnlocked:
      typeof raw.upgrades?.holsterStrapUnlocked === 'boolean'
        ? raw.upgrades.holsterStrapUnlocked
        : defaultUpgrades.holsterStrapUnlocked,
    bioStimCount:
      typeof raw.upgrades?.bioStimCount === 'number'
        ? raw.upgrades.bioStimCount
        : defaultUpgrades.bioStimCount,
    fieldManualCount:
      typeof raw.upgrades?.fieldManualCount === 'number'
        ? raw.upgrades.fieldManualCount
        : defaultUpgrades.fieldManualCount,
    enduranceStimCount:
      typeof raw.upgrades?.enduranceStimCount === 'number'
        ? raw.upgrades.enduranceStimCount
        : defaultUpgrades.enduranceStimCount,
    sidearmBarrelUpgraded: Boolean(raw.upgrades?.sidearmBarrelUpgraded),
    heavyStockUpgraded: Boolean(raw.upgrades?.heavyStockUpgraded),
    customPartsUpgraded: Boolean(raw.upgrades?.customPartsUpgraded),
    laserFocusUpgraded: Boolean(raw.upgrades?.laserFocusUpgraded),
    compensatorUpgraded: Boolean(raw.upgrades?.compensatorUpgraded),
  };

  const toWeaponItemId = (val: unknown): WeaponItemId | null =>
    typeof val === 'string' && isWeaponItem(val as ItemId)
      ? (val as WeaponItemId)
      : null;

  const holsters: (WeaponItemId | null)[] = Array.isArray(raw.holsters)
    ? [
        toWeaponItemId(raw.holsters[0]),
        toWeaponItemId(raw.holsters[1]),
        toWeaponItemId(raw.holsters[2]),
        toWeaponItemId(raw.holsters[3]),
      ]
    : [...spec.starterHolsters];

  let migratedInv: (InventorySlot | null)[] = Array.isArray(raw.inventory)
    ? raw.inventory.map((it) => (it ? {...it} : null))
    : [];

  if (!Array.isArray(raw.holsters)) {
    const holsteredSet = new Set(holsters.filter(Boolean) as string[]);
    migratedInv = migratedInv.map((slot) => {
      if (
        slot &&
        WEAPON_ITEM_SET.has(slot.itemId) &&
        holsteredSet.has(slot.itemId)
      ) {
        return null;
      }
      return slot;
    });
  }

  const targetBagSize = spec.baseBackpackSlots + upgrades.pouchCount * 2;
  while (migratedInv.length < targetBagSize) {
    migratedInv.push(null);
  }

  const equipped: EquippedWeapon =
    raw.equippedWeapon === 'unarmed'
      ? 'unarmed'
      : raw.equippedWeapon &&
          isWeaponItem(raw.equippedWeapon) &&
          holsters.includes(raw.equippedWeapon)
        ? raw.equippedWeapon
        : (holsters.find((w): w is WeaponItemId => w !== null) ??
          spec.starterHolsters[0]!);

  const pistolMag =
    typeof raw.weaponMags?.pistol_9mm === 'number'
      ? raw.weaponMags.pistol_9mm
      : typeof raw.pistolMag === 'number'
        ? raw.pistolMag
        : WEAPON_COMBAT_SPECS.pistol_9mm.magSize;
  const revolverMag =
    typeof raw.weaponMags?.revolver_38 === 'number'
      ? raw.weaponMags.revolver_38
      : WEAPON_COMBAT_SPECS.revolver_38.magSize;
  const smgMag =
    typeof raw.weaponMags?.smg_compact === 'number'
      ? raw.weaponMags.smg_compact
      : WEAPON_COMBAT_SPECS.smg_compact.magSize;
  const shotgunMag =
    typeof raw.weaponMags?.shotgun_riot === 'number'
      ? raw.weaponMags.shotgun_riot
      : WEAPON_COMBAT_SPECS.shotgun_riot.magSize;
  const launcherMag =
    typeof raw.weaponMags?.grenade_launcher === 'number'
      ? raw.weaponMags.grenade_launcher
      : WEAPON_COMBAT_SPECS.grenade_launcher.magSize;
  const magnumMag =
    typeof raw.weaponMags?.magnum_44 === 'number'
      ? raw.weaponMags.magnum_44
      : WEAPON_COMBAT_SPECS.magnum_44.magSize;
  const smgInfMag =
    typeof raw.weaponMags?.smg_infinite === 'number'
      ? raw.weaponMags.smg_infinite
      : WEAPON_COMBAT_SPECS.smg_infinite.magSize;
  const railPistolMag =
    typeof raw.weaponMags?.rail_pistol === 'number'
      ? raw.weaponMags.rail_pistol
      : WEAPON_COMBAT_SPECS.rail_pistol.magSize;
  const cryoRifleMag =
    typeof raw.weaponMags?.cryo_rifle === 'number'
      ? raw.weaponMags.cryo_rifle
      : WEAPON_COMBAT_SPECS.cryo_rifle.magSize;
  const cryoHeavyRigMag =
    typeof raw.weaponMags?.cryo_heavy_rig === 'number'
      ? raw.weaponMags.cryo_heavy_rig
      : WEAPON_COMBAT_SPECS.cryo_heavy_rig.magSize;
  const aegisMag =
    typeof raw.weaponMags?.aegis_disruptor === 'number'
      ? raw.weaponMags.aegis_disruptor
      : WEAPON_COMBAT_SPECS.aegis_disruptor.magSize;
  const flashlightBattery =
    typeof raw.flashlightBattery === 'number' &&
    Number.isFinite(raw.flashlightBattery)
      ? Math.max(0, Math.min(100, raw.flashlightBattery))
      : 100;
  const flashlightLensCracked = Boolean(raw.flashlightLensCracked);

  const windowSec = getZeroHourWindowSeconds(difficulty, opId);
  const safeElapsed =
    typeof raw.elapsedSeconds === 'number' && Number.isFinite(raw.elapsedSeconds)
      ? Math.max(0, raw.elapsedSeconds)
      : 0;
  const remainingSeconds =
    typeof raw.remainingSeconds === 'number' &&
    Number.isFinite(raw.remainingSeconds)
      ? Math.max(0, Math.min(windowSec, raw.remainingSeconds))
      : Math.max(0, Math.min(windowSec, windowSec - safeElapsed));

  const runSeed =
    typeof raw.runSeed === 'number' && Number.isFinite(raw.runSeed)
      ? Math.floor(raw.runSeed)
      : deriveFallbackSeed(raw.profileSlot || 1, safeElapsed);

  const validLoreRegex = /^(lore_(0[1-9]|[12][0-9]|30)_|s00_commentary_[1-5]$)/;
  const collectedLoreIds: LoreIllustrationId[] = Array.isArray(
    raw.collectedLoreIds,
  )
    ? raw.collectedLoreIds.filter(
        (id): id is LoreIllustrationId =>
          typeof id === 'string' && validLoreRegex.test(id),
      )
    : [];
  const readLoreIds: LoreIllustrationId[] = Array.isArray(raw.readLoreIds)
    ? raw.readLoreIds.filter(
        (id): id is LoreIllustrationId =>
          typeof id === 'string' && validLoreRegex.test(id),
      )
    : [...collectedLoreIds];
  const loggedRadioIntelIds: OverlordRadioIntelId[] = Array.isArray(
    raw.loggedRadioIntelIds,
  )
    ? raw.loggedRadioIntelIds
    : ['intel_01_deployment'];
  const readRadioIntelIds: OverlordRadioIntelId[] = Array.isArray(
    raw.readRadioIntelIds,
  )
    ? raw.readRadioIntelIds
    : [];

  const ownedEmblemsSet = new Set<EmblemItemId>(
    Array.isArray(raw.ownedEmblems)
      ? raw.ownedEmblems.filter((e): e is EmblemItemId =>
          isEmblemItem(e as ItemId),
        )
      : [],
  );
  for (const sl of migratedInv) {
    if (sl && isEmblemItem(sl.itemId)) ownedEmblemsSet.add(sl.itemId);
  }
  if (Array.isArray(raw.storage)) {
    for (const sl of raw.storage) {
      if (sl && isEmblemItem(sl.itemId)) ownedEmblemsSet.add(sl.itemId);
    }
  }

  const starterBadge: KeyItemId =
    opId === 'elena' ? 'lab_access_badge' : 'security_override_card';
  const ownedKeySet = new Set<KeyItemId>([starterBadge]);
  if (Array.isArray(raw.ownedKeyItems)) {
    for (const k of raw.ownedKeyItems) {
      if (isProgressionKeyItem(k as ItemId)) {
        ownedKeySet.add(k as KeyItemId);
      }
    }
  }
  for (const sl of migratedInv) {
    if (sl && isProgressionKeyItem(sl.itemId)) ownedKeySet.add(sl.itemId);
  }

  const pedestalSockets: PedestalSocketState[] =
    Array.isArray(raw.pedestalSockets) && raw.pedestalSockets.length === 3
      ? raw.pedestalSockets.map((s) => ({
          emblem:
            s && s.emblem && isEmblemItem(s.emblem as ItemId)
              ? (s.emblem as EmblemItemId)
              : null,
          rotation: VALID_ROTATIONS.has(s?.rotation)
            ? (s.rotation as CompassRotation)
            : 0,
        }))
      : createEmptyPedestalSockets();

  const keyToEmblemId = (k: unknown): EmblemItemId | null =>
    k === 'sun'
      ? 'emblem_sun'
      : k === 'moon'
        ? 'emblem_moon'
        : k === 'star'
          ? 'emblem_star'
          : null;
  const emblemIdToKey = (e: EmblemItemId): SocketedEmblemKey =>
    e === 'emblem_sun' ? 'sun' : e === 'emblem_moon' ? 'moon' : 'star';

  if (Array.isArray(raw.socketedEmblems)) {
    for (const sk of raw.socketedEmblems) {
      const eId = keyToEmblemId(sk);
      if (!eId) continue;
      ownedEmblemsSet.add(eId);
      if (!pedestalSockets.some((ps) => ps.emblem === eId)) {
        const prefIdx =
          eId === 'emblem_sun' ? 0 : eId === 'emblem_moon' ? 1 : 2;
        if (!pedestalSockets[prefIdx].emblem) {
          pedestalSockets[prefIdx].emblem = eId;
        } else {
          const openIdx = pedestalSockets.findIndex((ps) => !ps.emblem);
          if (openIdx !== -1) pedestalSockets[openIdx].emblem = eId;
        }
      }
    }
  }

  const socketedEmblemIds = new Set<EmblemItemId>();
  const socketedEmblems: SocketedEmblemKey[] = [];
  for (const ps of pedestalSockets) {
    if (ps.emblem) {
      ownedEmblemsSet.add(ps.emblem);
      socketedEmblemIds.add(ps.emblem);
      const key = emblemIdToKey(ps.emblem);
      if (!socketedEmblems.includes(key)) {
        socketedEmblems.push(key);
      }
    }
  }

  // Ensure already-socketed emblems never remain duplicated inside Field Backpack
  migratedInv = migratedInv.map((sl) =>
    sl && isEmblemItem(sl.itemId) && socketedEmblemIds.has(sl.itemId)
      ? null
      : sl,
  );

  return {
    ...raw,
    elapsedSeconds: safeElapsed,
    remainingSeconds,
    triggeredTx11Final30m:
      Boolean(raw.triggeredTx11Final30m) ||
      remainingSeconds <= 1800 ||
      loggedRadioIntelIds.includes('intel_11_final_30m'),
    operativeId: opId,
    outfitId: normalizeOutfitId(raw.outfitId),
    visualFilter: normalizeVisualFilterSetting(raw.visualFilter),
    difficulty,
    equippedWeapon: equipped,
    pistolMag,
    decoys:
      typeof raw.decoys === 'number' && Number.isFinite(raw.decoys)
        ? Math.max(0, Math.floor(raw.decoys))
        : difficulty === 'nightmare'
          ? 1
          : 2,
    flashlightBattery,
    flashlightLensCracked,
    weaponMags: {
      pistol_9mm: pistolMag,
      revolver_38: revolverMag,
      smg_compact: smgMag,
      shotgun_riot: shotgunMag,
      grenade_launcher: launcherMag,
      magnum_44: magnumMag,
      cryo_rifle: cryoRifleMag,
      cryo_heavy_rig: cryoHeavyRigMag,
      smg_infinite: smgInfMag,
      rail_pistol: railPistolMag,
      aegis_disruptor: aegisMag,
    },
    detoxBoostTimer:
      typeof raw.detoxBoostTimer === 'number' &&
      Number.isFinite(raw.detoxBoostTimer)
        ? Math.max(0, Math.min(20, raw.detoxBoostTimer))
        : 0,
    shockSnares: Array.isArray(raw.shockSnares) ? raw.shockSnares : [],
    backpackCapacity: Math.max(targetBagSize, migratedInv.length),
    holsters,
    upgrades,
    inventory: migratedInv,
    storage: Array.isArray(raw.storage)
      ? raw.storage.map((it) => (it ? {...it} : null))
      : [],
    currentRoom: normalizeLegacyRoomId(
      raw.currentRoom,
      opId === 'elena' ? 'greenhouse' : 'reception',
    ),
    wardenRoomId: raw.wardenRoomId
      ? normalizeLegacyRoomId(raw.wardenRoomId, 'b1_flooded_corridor')
      : undefined,
    visitedRooms: Array.isArray(raw.visitedRooms)
      ? Array.from(
          new Set(
            raw.visitedRooms.map((r) =>
              normalizeLegacyRoomId(
                r,
                opId === 'elena' ? 'greenhouse' : 'reception',
              ),
            ),
          ),
        )
      : [opId === 'elena' ? 'greenhouse' : 'reception'],
    inspectedIds: Array.isArray(raw.inspectedIds) ? raw.inspectedIds : [],
    collectedPickupIds: Array.isArray(raw.collectedPickupIds)
      ? raw.collectedPickupIds
      : [],
    brokenCrateIds: Array.isArray(raw.brokenCrateIds) ? raw.brokenCrateIds : [],
    deadHuskIds: Array.isArray(raw.deadHuskIds) ? raw.deadHuskIds : [],
    runSeed,
    collectedLoreIds,
    readLoreIds,
    loggedRadioIntelIds,
    readRadioIntelIds,
    triggeredVanceRadioIds: Array.isArray(raw.triggeredVanceRadioIds)
      ? raw.triggeredVanceRadioIds.filter(
          (id): id is VanceRadioId =>
            typeof id === 'string' && /^VANCE_RADIO_(0[1-9]|1[0-2])$/.test(id),
        )
      : [],
    vanceCommsLog: Array.isArray(raw.vanceCommsLog)
      ? raw.vanceCommsLog.filter(
          (entry): entry is CommsLogEntry =>
            Boolean(
              entry &&
                typeof entry === 'object' &&
                typeof entry.id === 'string' &&
                /^VANCE_RADIO_(0[1-9]|1[0-2])$/.test(entry.id) &&
                typeof entry.script === 'string',
            ),
        )
      : [],
    triggeredElenaRadioIds: Array.isArray(raw.triggeredElenaRadioIds)
      ? raw.triggeredElenaRadioIds.filter(
          (id): id is ElenaRadioId =>
            typeof id === 'string' && /^ELENA_RADIO_(0[1-9]|1[0-2])$/.test(id),
        )
      : [],
    elenaCommsLog: Array.isArray(raw.elenaCommsLog)
      ? raw.elenaCommsLog.filter(
          (entry): entry is CommsLogEntry =>
            Boolean(
              entry &&
                typeof entry === 'object' &&
                typeof entry.id === 'string' &&
                /^ELENA_RADIO_(0[1-9]|1[0-2])$/.test(entry.id) &&
                typeof entry.script === 'string',
            ),
        )
      : [],
    ownedEmblems: Array.from(ownedEmblemsSet),
    socketedEmblems,
    ownedKeyItems: Array.from(ownedKeySet),
    pedestalSockets,
    statueSolved: Boolean(raw.statueSolved),
    guardShutterOpen: Boolean(raw.guardShutterOpen),
    vinePodWithered: Boolean(raw.vinePodWithered),
    pharmacyVaultOpened: Boolean(raw.pharmacyVaultOpened),
    directorSafeUnlocked: Boolean(raw.directorSafeUnlocked),
    f111ShortcutOpen: Boolean(raw.f111ShortcutOpen),
    partnerSightingDone:
      Boolean(raw.partnerSightingDone) ||
      (Array.isArray(raw.triggeredCutscenes) &&
        raw.triggeredCutscenes.includes('scene_03_partner_sighting')),
    triggeredCutscenes: (() => {
      const set = new Set<string>(
        Array.isArray(raw.triggeredCutscenes)
          ? raw.triggeredCutscenes.filter(
              (id): id is string => typeof id === 'string' && id.length > 0,
            )
          : [],
      );
      if (!Array.isArray(raw.triggeredCutscenes) && safeElapsed > 5) {
        set.add('scene_01_arrival');
      }
      if (raw.partnerSightingDone) {
        set.add('scene_03_partner_sighting');
      }
      if (raw.b1WardenVignetteDone) {
        set.add('scene_05_biowarden_reveal');
      }
      return Array.from(set);
    })(),
    partnerState: (
      raw.partnerState === 'WOUNDED' ||
      raw.partnerState === 'LOST' ||
      raw.partnerState === 'SACRIFICED'
        ? raw.partnerState
        : 'UNINJURED'
    ) as PartnerState,
    b1AirlockPhase: (
      raw.b1AirlockPhase === 'OXYGEN_COUNTDOWN' ||
      raw.b1AirlockPhase === 'BATTERY_WAVE' ||
      raw.b1AirlockPhase === 'RESCUED' ||
      raw.b1AirlockPhase === 'FAILED'
        ? raw.b1AirlockPhase
        : 'UNDISCOVERED'
    ) as AirlockRescuePhase,
    b1AirlockOxygenSec:
      typeof raw.b1AirlockOxygenSec === 'number' &&
      Number.isFinite(raw.b1AirlockOxygenSec)
        ? Math.max(0, Math.min(180, raw.b1AirlockOxygenSec))
        : 180,
    b1TheaterPhase: (
      raw.b1TheaterPhase === 'ACTIVE_WINDOW' ||
      raw.b1TheaterPhase === 'RESCUED' ||
      raw.b1TheaterPhase === 'WOUNDED_ESCAPE'
        ? raw.b1TheaterPhase
        : 'WAITING'
    ) as TheaterRescuePhase,
    toxic: Boolean(raw.toxic),
    b1WaterDrained: Boolean(raw.b1WaterDrained),
    b1FilmDeveloped: Boolean(raw.b1FilmDeveloped),
    b1FilmDevelopPhase: (
      raw.b1FilmDevelopPhase === 'DEVELOPING' ||
      raw.b1FilmDevelopPhase === 'READY' ||
      raw.b1FilmDevelopPhase === 'DONE'
        ? raw.b1FilmDevelopPhase
        : raw.b1FilmDeveloped
          ? 'DONE'
          : 'IDLE'
    ) as DarkroomDevelopPhase,
    b1FilmDevelopSec:
      typeof raw.b1FilmDevelopSec === 'number' &&
      Number.isFinite(raw.b1FilmDevelopSec)
        ? Math.max(0, Math.min(90, raw.b1FilmDevelopSec))
        : 90,
    b106ShortcutOpen: Boolean(raw.b106ShortcutOpen),
    b114ShortcutOpen: Boolean(raw.b114ShortcutOpen),
    b1WardenVignetteDone: Boolean(raw.b1WardenVignetteDone),
    b202LadderOpen: Boolean(raw.b202LadderOpen),
    b207BridgeLowered: Boolean(raw.b207BridgeLowered),
    b210BulkheadUnlocked: Boolean(raw.b210BulkheadUnlocked),
    b2ReunionDone: Boolean(raw.b2ReunionDone),
    b2WoundedGreetingDone: Boolean(raw.b2WoundedGreetingDone),
    b207AcidCheckPhase: (
      raw.b207AcidCheckPhase === 'DOWNED_ACID' ||
      raw.b207AcidCheckPhase === 'SAVED' ||
      raw.b207AcidCheckPhase === 'SACRIFICED'
        ? raw.b207AcidCheckPhase
        : 'WAITING'
    ) as B207AcidCheckPhase,
    b207AcidTimerSec:
      typeof raw.b207AcidTimerSec === 'number' &&
      Number.isFinite(raw.b207AcidTimerSec)
        ? Math.max(0, Math.min(45, raw.b207AcidTimerSec))
        : 45,
    b213SnarePhase: (
      raw.b213SnarePhase === 'SNARED' ||
      raw.b213SnarePhase === 'SAVED' ||
      raw.b213SnarePhase === 'SACRIFICED'
        ? raw.b213SnarePhase
        : 'WAITING'
    ) as B213SnarePhase,
    b213SnareTimerSec:
      typeof raw.b213SnareTimerSec === 'number' &&
      Number.isFinite(raw.b213SnareTimerSec)
        ? Math.max(0, Math.min(12, raw.b213SnareTimerSec))
        : 12,
    b213SnareCystHp:
      typeof raw.b213SnareCystHp === 'number' &&
      Number.isFinite(raw.b213SnareCystHp)
        ? Math.max(0, Math.min(95, raw.b213SnareCystHp))
        : 95,
    b2SynthCyclePhase: (
      raw.b2SynthCyclePhase === 'DISTILLING' ||
      raw.b2SynthCyclePhase === 'READY' ||
      raw.b2SynthCyclePhase === 'DONE'
        ? raw.b2SynthCyclePhase
        : raw.synthesizerUsed
          ? 'DONE'
          : 'IDLE'
    ) as CryoSynthCyclePhase,
    b2SynthCycleSec:
      typeof raw.b2SynthCycleSec === 'number' &&
      Number.isFinite(raw.b2SynthCycleSec)
        ? Math.max(0, Math.min(120, raw.b2SynthCycleSec))
        : 120,
    b213SiegeRemainingSec:
      typeof raw.b213SiegeRemainingSec === 'number' &&
      Number.isFinite(raw.b213SiegeRemainingSec)
        ? Math.max(0, Math.min(90, raw.b213SiegeRemainingSec))
        : undefined,
    neutralizerInjected: Boolean(raw.neutralizerInjected),
    b213SiegeCompleted: Boolean(raw.b213SiegeCompleted),
    unneutralizedEscape: Boolean(raw.unneutralizedEscape),
    danielLocketRecovered:
      Boolean(raw.danielLocketRecovered) ||
      ownedKeySet.has('brass_family_locket'),
    whistleblowerDriveRecovered:
      Boolean(raw.whistleblowerDriveRecovered) ||
      ownedKeySet.has('aegis_whistleblower_drive'),
    generatorPowered: Boolean(raw.generatorPowered),
    synthesizerUsed: Boolean(raw.synthesizerUsed),
    vinesCleared: Boolean(raw.vinesCleared),
    aegisOverrideComplete: Boolean(raw.aegisOverrideComplete),
    claimedZappingLockers: Array.isArray(raw.claimedZappingLockers)
      ? raw.claimedZappingLockers
      : [],
    triggeredAmbientIds: Array.isArray(raw.triggeredAmbientIds)
      ? raw.triggeredAmbientIds.filter(
          (id): id is string => typeof id === 'string' && id.length > 0,
        )
      : [],
    b208ExitedAtSec:
      typeof raw.b208ExitedAtSec === 'number' &&
      Number.isFinite(raw.b208ExitedAtSec)
        ? raw.b208ExitedAtSec
        : null,
  };
}

export function loadAllProfiles(): ProfileMeta[] {
  const fallback: ProfileMeta[] = [1, 2, 3].map((slot) => ({
    slot,
    callsign: DEFAULT_CALLSIGNS[slot],
    snapshot: null,
    zappingClaims: {zapping_1_armory: null, zapping_2_tunnels: null},
  }));

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as ProfileMeta[];
    if (!Array.isArray(parsed)) return fallback;

    return [1, 2, 3].map((slot) => {
      const match = parsed.find((p) => p && p.slot === slot);
      return {
        slot,
        callsign: match?.callsign || DEFAULT_CALLSIGNS[slot],
        snapshot: normalizeSavedSnapshot(match?.snapshot),
        zappingClaims: normalizeZappingClaims(match?.zappingClaims),
      };
    });
  } catch {
    return fallback;
  }
}

export function saveSnapshotToProfile(
  slot: number,
  snapshot: SavedRunSnapshot,
): ProfileMeta[] {
  const current = loadAllProfiles();
  const normalized = normalizeSavedSnapshot(snapshot) ?? snapshot;
  const updated = current.map((p) =>
    p.slot === slot
      ? {
          ...p,
          callsign: normalized.profileName || p.callsign,
          snapshot: normalized,
          zappingClaims: normalizeZappingClaims(p.zappingClaims),
        }
      : p,
  );

  if (typeof window !== 'undefined') {
    try {
      const encoded = JSON.stringify(updated);
      window.localStorage.setItem(STORAGE_KEY, encoded);
      ytPlayables.saveData(encoded);
    } catch {
      // Safe fallback when storage is restricted or full
    }
  }
  return updated;
}

export async function reconcileCloudProfiles(): Promise<ProfileMeta[]> {
  const local = loadAllProfiles();
  const cloudRaw = await ytPlayables.loadData();
  if (!cloudRaw) return local;
  try {
    const parsed = JSON.parse(cloudRaw) as ProfileMeta[];
    if (!Array.isArray(parsed)) return local;
    const merged = [1, 2, 3].map((slot) => {
      const lSlot = local.find((p) => p.slot === slot);
      const cSlot = parsed.find((p) => p && p.slot === slot);
      if (cSlot?.snapshot && !lSlot?.snapshot) {
        return {
          slot,
          callsign: cSlot.callsign || DEFAULT_CALLSIGNS[slot],
          snapshot: normalizeSavedSnapshot(cSlot.snapshot),
          zappingClaims: normalizeZappingClaims(cSlot.zappingClaims),
        };
      }
      return lSlot!;
    });
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    }
    return merged;
  } catch {
    return local;
  }
}

/**
 * Persists a Cross-Playthrough Zapping Locker claim immediately to the active Profile Slot
 * so Scenario A (Vance) and Scenario B (Elena) share locker state across runs!
 */
export function recordZappingClaimToProfile(
  slot: number,
  lockerId: ZappingLockerId,
  claimedBy: OperativeId,
): ProfileMeta[] {
  const current = loadAllProfiles();
  const updated = current.map((p) => {
    if (p.slot !== slot) return p;
    const prevClaims = normalizeZappingClaims(p.zappingClaims);
    return {
      ...p,
      zappingClaims: {
        ...prevClaims,
        [lockerId]: claimedBy,
      },
    };
  });

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Safe fallback
    }
  }
  return updated;
}

export function loadPersistedVisualFilter(): VisualFilterSetting {
  if (typeof window === 'undefined') return 'AUTO';
  try {
    const raw = window.localStorage.getItem(VISUAL_FILTER_STORAGE_KEY);
    return normalizeVisualFilterSetting(raw);
  } catch {
    return 'AUTO';
  }
}

export function savePersistedVisualFilter(setting: VisualFilterSetting): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      VISUAL_FILTER_STORAGE_KEY,
      normalizeVisualFilterSetting(setting),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function clearProfileSlot(slot: number): ProfileMeta[] {
  const current = loadAllProfiles();
  const updated = current.map((p) =>
    p.slot === slot
      ? {
          ...p,
          snapshot: null,
          zappingClaims: {zapping_1_armory: null, zapping_2_tunnels: null},
        }
      : p,
  );
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Safe fallback
    }
  }
  return updated;
}
