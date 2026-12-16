import {sanitizeDialogueAndHudText} from '../constants';
import {getLocaleNarrativePack} from './i18n/narrativeRegistry';
import {localizationDirector} from './localizationDirector';
import {CommsLogEntry, ElenaRadioId, RoomId} from './types';
import {VoiceProsody} from './voiceDirector';

export interface ElenaRadioScriptDef {
  id: ElenaRadioId;
  txCode: string;
  actNumber: 1 | 2 | 3;
  actLabel: string;
  title: string;
  zone: string;
  milestoneRoom: RoomId;
  prosody: VoiceProsody;
  script: string;
}

export const ELENA_RADIO_SCRIPTS: ElenaRadioScriptDef[] = [
  // =========================================================================
  // ACT I — FLOOR 1F RADIO TRANSMISSIONS (4 SCRIPTS)
  // =========================================================================
  {
    id: 'ELENA_RADIO_01',
    txCode: 'TX 01 // ACT I',
    actNumber: 1,
    actLabel: 'ACT I // FLOOR 1F',
    title: 'West Greenhouse Carrier Intercept',
    zone: '1F 05 West Greenhouse',
    milestoneRoom: 'greenhouse',
    prosody: 'GUARDED',
    script: sanitizeDialogueAndHudText(
      'Hold on, copying a live distress carrier on ninety four point eight out of the West Greenhouse. Identify yourself. Doctor Rostova? Listen closely, I am Overlord One, offshore relay. Sea wall locked fifteen minutes ago, and the midnight thermal failsafe will glass this entire island at zero hundred. Get clear of the ruptured frost lines and keep moving inward.',
    ),
  },
  {
    id: 'ELENA_RADIO_02',
    txCode: 'TX 02 // ACT I',
    actNumber: 1,
    actLabel: 'ACT I // FLOOR 1F',
    title: 'Cloned Cryo Clearance Logs',
    zone: '1F 07 Medical Triage Bay',
    milestoneRoom: 'f1_pharmacy',
    prosody: 'CLINICAL',
    script: sanitizeDialogueAndHudText(
      'Pulled the same authorization stamps on my offshore relay, Doctor Rostova. Director Sterling cloned your cryo credentials hours after the noon breach. If you want clean proof you never signed off on human trials, the raw server logs sit down in Sub Level B2.',
    ),
  },
  {
    id: 'ELENA_RADIO_03',
    txCode: 'TX 03 // ACT I',
    actNumber: 1,
    actLabel: 'ACT I // FLOOR 1F',
    title: 'Security Ops Contractor Sighting',
    zone: '1F 10 Security Ops',
    milestoneRoom: 'security',
    prosody: 'URGENT',
    script: sanitizeDialogueAndHudText(
      'Carrier spiked through the storm static when that shutter dropped, Doctor. My thermal scope caught an outside contractor across the glass from you. He is not part of Sterling cleanup sweep, so hold your fire and push toward the Main Atrium.',
    ),
  },
  {
    id: 'ELENA_RADIO_04',
    txCode: 'TX 04 // ACT I',
    actNumber: 1,
    actLabel: 'ACT I // FLOOR 1F',
    title: 'Main Atrium Lift Recall Interlock',
    zone: '1F 04 Main Atrium',
    milestoneRoom: 'atrium',
    prosody: 'GUARDED',
    script: sanitizeDialogueAndHudText(
      'Hoist telemetry shows the central shaft cage is already resting down on Sub Level B1, Doctor Rostova. Three founder medallions lock out the atrium console brake. Check the upper wings to recall the cage back up.',
    ),
  },

  // =========================================================================
  // ACT II — SUB-LEVEL B1 RADIO TRANSMISSIONS (4 SCRIPTS)
  // =========================================================================
  {
    id: 'ELENA_RADIO_05',
    txCode: 'TX 05 // ACT II',
    actNumber: 2,
    actLabel: 'ACT II // SUB LEVEL B1',
    title: 'Lift Recall Descent to Sub Level B1',
    zone: '1F 04 Main Atrium Lift',
    milestoneRoom: 'b1_airlock',
    prosody: 'GUARDED',
    script: sanitizeDialogueAndHudText(
      'Hoist recall worked, you are dropping into Sub Level B1, Doctor. Flooded concrete and seawater interference are tearing up ninety four point eight out here on the boat. Keep your boots quiet in that standing water, sound carries fast down there.',
    ),
  },
  {
    id: 'ELENA_RADIO_06',
    txCode: 'TX 06 // ACT II',
    actNumber: 2,
    actLabel: 'ACT II // SUB LEVEL B1',
    title: 'Julian Thorne Biometric Collar Alert',
    zone: 'B1 Containment Corridor',
    milestoneRoom: 'b1_watchpost',
    prosody: 'URGENT',
    script: sanitizeDialogueAndHudText(
      'Doctor Rostova, massive thermal contact just entered your hallway! Wait, that neural collar tag belongs to Julian Thorne. Whatever he injected into himself, the man you knew is gone. Break line of sight and do not try to reach him.',
    ),
  },
  {
    id: 'ELENA_RADIO_07',
    txCode: 'TX 07 // ACT II',
    actNumber: 2,
    actLabel: 'ACT II // SUB LEVEL B1',
    title: 'Cryo Airlock Trapped Transponder',
    zone: 'B1 Cryo Airlock Approach',
    milestoneRoom: 'b1_airlock',
    prosody: 'URGENT',
    script: sanitizeDialogueAndHudText(
      'Trapped transponder pulsing inside the decon airlock ahead, Rostova. It is Vance, the contractor from upstairs, and the inner shutter seals are failing. Your call, Doctor: override the lock and pull him out, or leave the bulkhead and push for the lower labs.',
    ),
  },
  {
    id: 'ELENA_RADIO_08',
    txCode: 'TX 08 // ACT II',
    actNumber: 2,
    actLabel: 'ACT II // SUB LEVEL B1',
    title: 'Offshore Relay Boat Triangulated',
    zone: 'B1 08 / B1 10 Exit Corridor',
    milestoneRoom: 'b1_pump_bay',
    prosody: 'RESOLUTE',
    script: sanitizeDialogueAndHudText(
      'Bad traffic, Rostova. The squall cleared just enough for Aegis coastal radar to triangulate my relay boat. I can hold ninety four point eight open until midnight before directional jamming cuts me off the air. Keep driving toward the lower freight shaft.',
    ),
  },

  // =========================================================================
  // ACT III — SUB-LEVEL B2 RADIO TRANSMISSIONS (4 SCRIPTS)
  // =========================================================================
  {
    id: 'ELENA_RADIO_09',
    txCode: 'TX 09 // ACT III',
    actNumber: 3,
    actLabel: 'ACT III // SUB LEVEL B2',
    title: 'Sub Level B2 Vault and Server Core',
    zone: 'B2 01 Sub Level B2 Entry',
    milestoneRoom: 'b2_freight_landing',
    prosody: 'GUARDED',
    script: sanitizeDialogueAndHudText(
      'Deep bedrock is choking my marine carrier down to a whisper, Doctor. Sub zero manifold pressure is still holding across Sub Level B2. Your old cryo archive and Sterling executive servers both sit on this deck, so move carefully in the frost.',
    ),
  },
  {
    id: 'ELENA_RADIO_10',
    txCode: 'TX 10 // ACT III',
    actNumber: 3,
    actLabel: 'ACT III // SUB LEVEL B2',
    title: 'Aqueduct and Security Annex Sweep',
    zone: 'B2 07 / B2 08 Sector',
    milestoneRoom: 'b2_tunnels',
    prosody: 'SOMBER',
    script: sanitizeDialogueAndHudText(
      'Midnight window is bleeding down fast and the sea is pitching hard offshore, Rostova. My thermal sweep shows heavy movement near the Acid Aqueduct and the frozen Security Annex. Stay methodical, watch the frost haze, and check every doorway.',
    ),
  },
  {
    id: 'ELENA_RADIO_11',
    txCode: 'TX 11 // ACT III',
    actNumber: 3,
    actLabel: 'ACT III // SUB LEVEL B2',
    title: 'Whistleblower Drive and Reactor Purge',
    zone: 'B2 04 / B2 13 Reactor Wing',
    milestoneRoom: 'b2_reactor',
    prosody: 'URGENT',
    script: sanitizeDialogueAndHudText(
      'My boat dish locked onto your encrypted whistleblower drive, Doctor! Hold the reactor deck while the cryo neutralizer floods the Bio Reactor Core. Once those containment vents lock shut, get straight to the freight vestibule.',
    ),
  },
  {
    id: 'ELENA_RADIO_12',
    txCode: 'TX 12 // ACT III',
    actNumber: 3,
    actLabel: 'ACT III // SUB LEVEL B2',
    title: 'Freight Ascent Overlord Out',
    zone: 'B2 15 Freight Elevator Ascent',
    milestoneRoom: 'b2_elevator',
    prosody: 'RESOLUTE',
    script: sanitizeDialogueAndHudText(
      'Freight cage is climbing, Elena! Aegis jamming is hammering my hull, but your whistleblower drive and Sterling ledger are punching out over the horizon right now. Survive that lift shaft and clear the pier before midnight strikes zero. Overlord out.',
    ),
  },
];

export const ELENA_RADIO_SCRIPT_MAP: Record<ElenaRadioId, ElenaRadioScriptDef> =
  ELENA_RADIO_SCRIPTS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<ElenaRadioId, ElenaRadioScriptDef>,
  );

export function getLocalizedElenaRadioDef(
  id: ElenaRadioId,
): ElenaRadioScriptDef {
  const base = ELENA_RADIO_SCRIPT_MAP[id];
  const locPack = getLocaleNarrativePack(localizationDirector.getLocale());
  const loc = locPack?.elenaRadio[id];
  if (loc) {
    return {
      ...base,
      txCode: sanitizeDialogueAndHudText(loc.txCode),
      actLabel: sanitizeDialogueAndHudText(loc.actLabel),
      title: sanitizeDialogueAndHudText(loc.title),
      zone: sanitizeDialogueAndHudText(loc.zone),
      script: sanitizeDialogueAndHudText(loc.script),
    };
  }
  return base;
}

export function createElenaCommsLogEntry(
  id: ElenaRadioId,
  facilityClock: string,
): CommsLogEntry {
  const def = getLocalizedElenaRadioDef(id);
  return {
    id,
    txCode: sanitizeDialogueAndHudText(def.txCode),
    title: sanitizeDialogueAndHudText(def.title),
    zone: sanitizeDialogueAndHudText(def.zone),
    facilityClock: sanitizeDialogueAndHudText(facilityClock),
    script: sanitizeDialogueAndHudText(def.script),
    prosody: def.prosody,
  };
}
