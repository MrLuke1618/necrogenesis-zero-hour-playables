import {sanitizeDialogueAndHudText} from '../constants';
import {getLocaleNarrativePack} from './i18n/narrativeRegistry';
import {localizationDirector} from './localizationDirector';
import {
  B207AcidCheckPhase,
  B213SnarePhase,
  DialogueSpeaker,
  OperativeId,
  PartnerState,
  RoomId,
} from './types';
import {VoiceProsody, VoiceSpeaker, voiceDirector} from './voiceDirector';

export type AmbientTriggerId =
  | 'ambient_low_ammo'
  | 'ambient_warden_escape'
  | 'ambient_zone3_cold'
  | 'ambient_critical_heal'
  | 'ambient_b2_core_friction'
  | 'ambient_b2_ambush_clear'
  | 'ambient_b2_post_locket';

export const AMBIENT_GLOBAL_COOLDOWN_MS = 65000;
export const ROOM_ENTRY_BREATHE_WINDOW_MS = 8000;

export interface AmbientLineSpec {
  speaker: VoiceSpeaker;
  text: string;
  prosody?: VoiceProsody;
  channel?: 'RADIO' | 'LOCAL';
}

export interface AmbientDialogueState {
  triggeredAmbientIds: AmbientTriggerId[];
  lastTriggerTimestampMs: number;
  hasEnteredCombatThisRun: boolean;
  lastCombatActivitySec: number;
  wardenPursuingInB1Room: RoomId | null;
  pendingCriticalHeal: boolean;
  b201ArrivalTimeSec: number | null;
  b208ExitedAtSec: number | null;
  b2RoomKills: Partial<Record<RoomId, number>>;
  b2LastKillTimeSec: number;
}

export interface AmbientEvaluationInput {
  nowMs: number;
  roomEnteredAtMs: number;
  lastAutoCommsAtMs: number;
  elapsedSeconds: number;
  operativeId: OperativeId;
  roomId: RoomId;
  isSafeRoom: boolean;
  cutsceneActive: boolean;
  radioTransmissionActive: boolean;
  uiOverlayOpen: boolean;
  bossIntroOrDefeatActive: boolean;
  doorTransitionActive: boolean;
  totalPrimaryAmmoRemaining: number | null;
  inActiveCombatHere: boolean;
  wardenCurrentlyActiveInB1Room: boolean;
  partnerState: PartnerState;
  trustEstablished: boolean;
  b2ReunionDone: boolean;
  b207AcidCheckPhase: B207AcidCheckPhase;
  b213SnarePhase: B213SnarePhase;
  neutralizerInjected: boolean;
  hasMasterLedger: boolean;
  danielLocketRecovered: boolean;
  b2CurrentRoomAllHostilesCleared: boolean;
  b2CurrentRoomKillCount: number;
}

export function createInitialAmbientDialogueState(opts?: {
  triggeredAmbientIds?: string[];
  b208ExitedAtSec?: number | null;
}): AmbientDialogueState {
  const validIds: AmbientTriggerId[] = [
    'ambient_low_ammo',
    'ambient_warden_escape',
    'ambient_zone3_cold',
    'ambient_critical_heal',
    'ambient_b2_core_friction',
    'ambient_b2_ambush_clear',
    'ambient_b2_post_locket',
  ];
  const validSet = new Set<string>(validIds);
  const restored = Array.isArray(opts?.triggeredAmbientIds)
    ? opts.triggeredAmbientIds.filter((id): id is AmbientTriggerId =>
        validSet.has(id),
      )
    : [];

  return {
    triggeredAmbientIds: Array.from(new Set(restored)),
    lastTriggerTimestampMs: -AMBIENT_GLOBAL_COOLDOWN_MS,
    hasEnteredCombatThisRun: false,
    lastCombatActivitySec: -999,
    wardenPursuingInB1Room: null,
    pendingCriticalHeal: false,
    b201ArrivalTimeSec: null,
    b208ExitedAtSec:
      typeof opts?.b208ExitedAtSec === 'number' &&
      Number.isFinite(opts.b208ExitedAtSec)
        ? opts.b208ExitedAtSec
        : null,
    b2RoomKills: {},
    b2LastKillTimeSec: -999,
  };
}

function buildAmbientLines(
  triggerId: AmbientTriggerId,
  input: AmbientEvaluationInput,
): AmbientLineSpec[] {
  const locPack = getLocaleNarrativePack(localizationDirector.getLocale());
  if (locPack) {
    return locPack
      .getAmbientLines(triggerId, input.operativeId, input.hasMasterLedger)
      .map((l) => ({
        ...l,
        text: sanitizeDialogueAndHudText(l.text),
      }));
  }
  const isElena = input.operativeId === 'elena';

  switch (triggerId) {
    case 'ambient_low_ammo':
      return isElena
        ? [
            {
              speaker: 'ELENA',
              text: sanitizeDialogueAndHudText(
                'Almost dry. Steady hands, Elena... make the last few count.',
              ),
              prosody: 'CLINICAL',
              channel: 'LOCAL',
            },
          ]
        : [
            {
              speaker: 'VANCE',
              text: sanitizeDialogueAndHudText(
                'Three rounds left... cheap corporate locks and never enough brass.',
              ),
              prosody: 'DRY',
              channel: 'LOCAL',
            },
          ];

    case 'ambient_warden_escape':
      return isElena
        ? [
            {
              speaker: 'ELENA',
              text: sanitizeDialogueAndHudText(
                "Julian's nervous system is completely overriding the limiter... don't try to fight him head on.",
              ),
              prosody: 'GUARDED',
              channel: 'LOCAL',
            },
          ]
        : [
            {
              speaker: 'VANCE',
              text: sanitizeDialogueAndHudText(
                "That neural collar's firing every few seconds... keep out of his sightline.",
              ),
              prosody: 'SHAKEN',
              channel: 'LOCAL',
            },
          ];

    case 'ambient_zone3_cold':
      return isElena
        ? [
            {
              speaker: 'ELENA',
              text: sanitizeDialogueAndHudText(
                "The temperature drop isn't a power failure... someone routed the cryo lines manually.",
              ),
              prosody: 'CLINICAL',
              channel: 'LOCAL',
            },
          ]
        : [
            {
              speaker: 'VANCE',
              text: sanitizeDialogueAndHudText(
                "Bulkhead's warped from the inside. Something heavy wanted out... and my breath's already fogging the sights.",
              ),
              prosody: 'DRY',
              channel: 'LOCAL',
            },
          ];

    case 'ambient_critical_heal':
      return isElena
        ? [
            {
              speaker: 'ELENA',
              text: sanitizeDialogueAndHudText(
                'Pulse is stabilizing. Just keep moving.',
              ),
              prosody: 'RESOLUTE',
              channel: 'LOCAL',
            },
          ]
        : [
            {
              speaker: 'VANCE',
              text: sanitizeDialogueAndHudText(
                'Too old for this kind of overtime... keep moving.',
              ),
              prosody: 'GUARDED',
              channel: 'LOCAL',
            },
          ];

    case 'ambient_b2_core_friction':
      if (input.hasMasterLedger) {
        return [
          {
            speaker: 'VANCE',
            text: sanitizeDialogueAndHudText(
              "We already have Sterling's ledger, Elena. Every minute down here cuts our lift margin.",
            ),
            prosody: 'DRY',
            channel: 'LOCAL',
          },
          {
            speaker: 'ELENA',
            text: sanitizeDialogueAndHudText(
              'If I leave that reactor unsealed, Marcus, the pathogen vents into the ocean at midnight. Keep walking.',
            ),
            prosody: 'RESOLUTE',
            channel: 'LOCAL',
          },
        ];
      }
      return [
        {
          speaker: 'VANCE',
          text: sanitizeDialogueAndHudText(
            "We're burning daylight down here, Elena. The purge clock doesn't care about your lab.",
          ),
          prosody: 'DRY',
          channel: 'LOCAL',
        },
        {
          speaker: 'ELENA',
          text: sanitizeDialogueAndHudText(
            "If I don't neutralize that core first, Marcus, nothing leaves this island alive. Keep walking.",
          ),
          prosody: 'RESOLUTE',
          channel: 'LOCAL',
        },
      ];

    case 'ambient_b2_ambush_clear':
      return [
        {
          speaker: 'VANCE',
          text: sanitizeDialogueAndHudText(
            "Not bad for a lab coat. You didn't freeze up.",
          ),
          prosody: 'DRY',
          channel: 'LOCAL',
        },
        {
          speaker: 'ELENA',
          text: sanitizeDialogueAndHudText(
            "I'm a cryo geneticist, Marcus. Freezing up is the one thing I don't do.",
          ),
          prosody: 'CLINICAL',
          channel: 'LOCAL',
        },
      ];

    case 'ambient_b2_post_locket':
      return isElena
        ? [
            {
              speaker: 'VANCE',
              text: sanitizeDialogueAndHudText(
                'Appreciate you taking the locket, Elena. Sarah deserves to know.',
              ),
              prosody: 'SOMBER',
              channel: 'LOCAL',
            },
          ]
        : [
            {
              speaker: 'ELENA',
              text: sanitizeDialogueAndHudText(
                "He bought my team enough time to seal B1, Marcus. We won't waste it.",
              ),
              prosody: 'RESOLUTE',
              channel: 'LOCAL',
            },
          ];
  }
}

export function evaluateAmbientDialogue(
  state: AmbientDialogueState,
  input: AmbientEvaluationInput,
  callbacks: {
    onSubtitle: (speaker: DialogueSpeaker, text: string) => void;
    onTriggered?: (id: AmbientTriggerId) => void;
  },
): AmbientTriggerId | null {
  // Maintain continuous tracking even while suppressed so transitions aren't missed
  if (input.inActiveCombatHere) {
    state.hasEnteredCombatThisRun = true;
    state.lastCombatActivitySec = input.elapsedSeconds;
  }
  if (input.wardenCurrentlyActiveInB1Room && input.roomId.startsWith('b1_')) {
    state.wardenPursuingInB1Room = input.roomId;
  }
  if (
    (input.roomId === 'b2_freight_landing' ||
      input.roomId === 'b2_ladder_shaft') &&
    state.b201ArrivalTimeSec === null
  ) {
    state.b201ArrivalTimeSec = input.elapsedSeconds;
  }

  // Hard Suppression Rules:
  // 1) Active CutsceneDirector beats
  // 2) Active Overlord Hale 94.8 MHz radio calls / priority or tape voice
  // 3) Safe Room / tactical UI overlays (Inventory, Map, Evidence, Zoom, Save Terminal, Vault, Workbench, Pause)
  // 4) Active Boss Intro animations / defeat slow-motion sequence / active door fades
  // 5) Active ambient line currently playing (never cut off an active ambient line)
  if (
    input.cutsceneActive ||
    input.radioTransmissionActive ||
    input.uiOverlayOpen ||
    input.bossIntroOrDefeatActive ||
    input.doorTransitionActive ||
    voiceDirector.isPriorityOrTapeSpeaking() ||
    voiceDirector.isAmbientSpeaking()
  ) {
    return null;
  }

  // Room-Entry Breathe Window: Never fire ambient banter within 8s of entering a new room
  if (input.nowMs - input.roomEnteredAtMs < ROOM_ENTRY_BREATHE_WINDOW_MS) {
    return null;
  }

  // Global Cooldown: Minimum 65 seconds (65000ms) between automatic radio calls and ambient remarks
  if (
    input.nowMs - state.lastTriggerTimestampMs < AMBIENT_GLOBAL_COOLDOWN_MS ||
    input.nowMs - input.lastAutoCommsAtMs < AMBIENT_GLOBAL_COOLDOWN_MS
  ) {
    return null;
  }

  const hasTriggered = (id: AmbientTriggerId) =>
    state.triggeredAmbientIds.includes(id);

  const partnerActiveOnB2 =
    input.roomId.startsWith('b2_') &&
    input.partnerState === 'UNINJURED' &&
    input.trustEstablished &&
    input.b2ReunionDone &&
    input.b207AcidCheckPhase !== 'DOWNED_ACID' &&
    input.b213SnarePhase !== 'SNARED';

  let selectedTrigger: AmbientTriggerId | null = null;

  // Priority 1: Critical Heal recovery (immediate grounded feedback after stabilizing)
  if (!hasTriggered('ambient_critical_heal') && state.pendingCriticalHeal) {
    selectedTrigger = 'ambient_critical_heal';
  }
  // Priority 2: Escaping B1 Bio-Warden / Stalker chase
  else if (
    !hasTriggered('ambient_warden_escape') &&
    state.wardenPursuingInB1Room !== null &&
    input.roomId !== state.wardenPursuingInB1Room &&
    !input.wardenCurrentlyActiveInB1Room
  ) {
    selectedTrigger = 'ambient_warden_escape';
  }
  // Priority 3: Post-B2-08 Quiet Locket Acknowledgment (>= 30s after leaving B2-08)
  else if (
    !hasTriggered('ambient_b2_post_locket') &&
    partnerActiveOnB2 &&
    input.danielLocketRecovered &&
    input.roomId !== 'b2_ventilation_bay' &&
    state.b208ExitedAtSec !== null &&
    input.elapsedSeconds - state.b208ExitedAtSec >= 30
  ) {
    selectedTrigger = 'ambient_b2_post_locket';
  }
  // Priority 4: Zone 3 B2-10 / B2-11 / B2-13 Ideological Core Friction (strictly gated by ledgerRecovered)
  else if (
    !hasTriggered('ambient_b2_core_friction') &&
    partnerActiveOnB2 &&
    !input.neutralizerInjected &&
    (input.roomId === 'b2_control_bridge' ||
      input.roomId === 'b2_ring_corridor' ||
      input.roomId === 'b2_reactor')
  ) {
    selectedTrigger = 'ambient_b2_core_friction';
  }
  // Priority 5: Surviving a multi-enemy ambush together in a single B2 room (>= 2 enemies cleared)
  else if (
    !hasTriggered('ambient_b2_ambush_clear') &&
    partnerActiveOnB2 &&
    !input.isSafeRoom &&
    input.b2CurrentRoomKillCount >= 2 &&
    input.b2CurrentRoomAllHostilesCleared &&
    input.elapsedSeconds - state.b2LastKillTimeSec >= 0.9
  ) {
    selectedTrigger = 'ambient_b2_ambush_clear';
  }
  // Priority 6: Entering Sub-Zero Zone 3 (`B2-01` or `B2-02` after `B2-01` arrival settles)
  else if (
    !hasTriggered('ambient_zone3_cold') &&
    (input.roomId === 'b2_freight_landing' ||
      input.roomId === 'b2_ladder_shaft') &&
    state.b201ArrivalTimeSec !== null &&
    input.elapsedSeconds - state.b201ArrivalTimeSec >= 2.2
  ) {
    selectedTrigger = 'ambient_zone3_cold';
  }
  // Priority 7: Low Ammo (`<= 3` total rounds left across loaded + reserve after exiting combat)
  else if (
    !hasTriggered('ambient_low_ammo') &&
    input.totalPrimaryAmmoRemaining !== null &&
    input.totalPrimaryAmmoRemaining <= 3 &&
    state.hasEnteredCombatThisRun &&
    !input.inActiveCombatHere &&
    input.elapsedSeconds - state.lastCombatActivitySec >= 1.4
  ) {
    selectedTrigger = 'ambient_low_ammo';
  }

  if (!selectedTrigger) {
    return null;
  }

  if (selectedTrigger === 'ambient_critical_heal') {
    state.pendingCriticalHeal = false;
  }
  if (selectedTrigger === 'ambient_warden_escape') {
    state.wardenPursuingInB1Room = null;
  }

  state.triggeredAmbientIds.push(selectedTrigger);
  state.lastTriggerTimestampMs = input.nowMs;

  const lines = buildAmbientLines(selectedTrigger, input);
  voiceDirector.speakAmbientExchange(lines, (spk, cleanText) => {
    callbacks.onSubtitle(spk, cleanText);
  });
  callbacks.onTriggered?.(selectedTrigger);

  return selectedTrigger;
}

export function auditionAmbientTrigger(
  triggerId: AmbientTriggerId,
  opts: {
    operativeId: OperativeId;
    hasMasterLedger: boolean;
    onSubtitle: (speaker: DialogueSpeaker, text: string) => void;
  },
): void {
  const lines = buildAmbientLines(triggerId, {
    nowMs: performance.now(),
    roomEnteredAtMs: 0,
    lastAutoCommsAtMs: -AMBIENT_GLOBAL_COOLDOWN_MS,
    elapsedSeconds: 0,
    operativeId: opts.operativeId,
    roomId: 'dev_sandbox',
    isSafeRoom: false,
    cutsceneActive: false,
    radioTransmissionActive: false,
    uiOverlayOpen: false,
    bossIntroOrDefeatActive: false,
    doorTransitionActive: false,
    totalPrimaryAmmoRemaining: 2,
    inActiveCombatHere: false,
    wardenCurrentlyActiveInB1Room: false,
    partnerState: 'UNINJURED',
    trustEstablished: true,
    b2ReunionDone: true,
    b207AcidCheckPhase: 'WAITING',
    b213SnarePhase: 'WAITING',
    neutralizerInjected: false,
    hasMasterLedger: opts.hasMasterLedger,
    danielLocketRecovered: true,
    b2CurrentRoomAllHostilesCleared: true,
    b2CurrentRoomKillCount: 2,
  });
  voiceDirector.cancel();
  voiceDirector.speakAmbientExchange(lines, (spk, cleanText) => {
    opts.onSubtitle(spk, cleanText);
  });
}
