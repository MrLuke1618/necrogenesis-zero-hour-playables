import {sanitizeDialogueAndHudText} from '../constants';
import {getLocaleNarrativePack} from './i18n/narrativeRegistry';
import {localizationDirector} from './localizationDirector';
import {CommsLogEntry, RoomId, VanceRadioId} from './types';
import {VoiceProsody} from './voiceDirector';

export interface VanceRadioScriptDef {
  id: VanceRadioId;
  txCode: string;
  actNumber: 1 | 2 | 3;
  actLabel: string;
  title: string;
  zone: string;
  milestoneRoom: RoomId;
  prosody: VoiceProsody;
  script: string;
}

export const VANCE_RADIO_SCRIPTS: VanceRadioScriptDef[] = [
  // =========================================================================
  // ACT I — FLOOR 1F RADIO TRANSMISSIONS (4 SCRIPTS)
  // =========================================================================
  {
    id: 'VANCE_RADIO_01',
    txCode: 'TX 01 // ACT I',
    actNumber: 1,
    actLabel: 'ACT I // FLOOR 1F',
    title: 'South Gate Insertion and Six Hour Purge',
    zone: '1F 01 South Blast Gate',
    milestoneRoom: 'reception',
    prosody: 'GUARDED',
    script: sanitizeDialogueAndHudText(
      'Overlord One on ninety four point eight, Vance. Storm surge just tripped the automated sea wall gates behind you. You have until midnight before the thermal failsafe glassed the entire island. Keep moving inward and stay off the open catwalks.',
    ),
  },
  {
    id: 'VANCE_RADIO_02',
    txCode: 'TX 02 // ACT I',
    actNumber: 1,
    actLabel: 'ACT I // FLOOR 1F',
    title: 'Sector Four Transponder Static',
    zone: '1F 05 West Greenhouse',
    milestoneRoom: 'greenhouse',
    prosody: 'GUARDED',
    script: sanitizeDialogueAndHudText(
      'Squall is rolling hard across the outer reef, Vance, barely copying your suit carrier. Picking up dead Sector Four transponder pings off that greenhouse wing. Keep sweeping the upper deck and stay clear of the automated mounts.',
    ),
  },
  {
    id: 'VANCE_RADIO_03',
    txCode: 'TX 03 // ACT I',
    actNumber: 1,
    actLabel: 'ACT I // FLOOR 1F',
    title: 'Rostova Clearance Cross Reference',
    zone: '1F 07 Medical Triage Bay',
    milestoneRoom: 'f1_pharmacy',
    prosody: 'CLINICAL',
    script: sanitizeDialogueAndHudText(
      'Hold on, Vance. Pulled that clearance stamp off our offshore manifest. Doctor Rostova is lead cryo biochemist for this black site, and her key cycled hours after the noon lockdown. Either she is still breathing inside, or Sterling burned her credentials.',
    ),
  },
  {
    id: 'VANCE_RADIO_04',
    txCode: 'TX 04 // ACT I',
    actNumber: 1,
    actLabel: 'ACT I // FLOOR 1F',
    title: 'Security Ops Bio Signal Spike',
    zone: '1F 10 Security Ops',
    milestoneRoom: 'security',
    prosody: 'URGENT',
    script: sanitizeDialogueAndHudText(
      'Carrier spiked when that blast shutter slammed, Vance. My thermal scope caught a second heartbeat on the far side of Security Ops. If that is Rostova behind the glass, keep your guard up until we know if she is clean, and move for the Main Atrium shaft.',
    ),
  },

  // =========================================================================
  // ACT II — SUB-LEVEL B1 RADIO TRANSMISSIONS (4 SCRIPTS)
  // =========================================================================
  {
    id: 'VANCE_RADIO_05',
    txCode: 'TX 05 // ACT II',
    actNumber: 2,
    actLabel: 'ACT II // SUB LEVEL B1',
    title: 'Central Lift Descent to Sub Level B1',
    zone: '1F 04 Main Atrium Lift',
    milestoneRoom: 'b1_airlock',
    prosody: 'GUARDED',
    script: sanitizeDialogueAndHudText(
      'Central hoist is dropping you into the flooded containment deck, Vance. Rebar and seawater are chewing up ninety four point eight out here on the boat. Facility cameras are dead below the main floor, so watch your corners in the dark.',
    ),
  },
  {
    id: 'VANCE_RADIO_06',
    txCode: 'TX 06 // ACT II',
    actNumber: 2,
    actLabel: 'ACT II // SUB LEVEL B1',
    title: 'Thermal Spike and Neural Shock Collar',
    zone: 'B1 Containment Corridor',
    milestoneRoom: 'b1_watchpost',
    prosody: 'URGENT',
    script: sanitizeDialogueAndHudText(
      'Vance, massive thermal spike just lit up your hallway! Whatever is stalking down there has a live neural collar arcing every few seconds and it is shrugging off standard lead. Do not trade rounds in a narrow passage, break line of sight and keep moving.',
    ),
  },
  {
    id: 'VANCE_RADIO_07',
    txCode: 'TX 07 // ACT II',
    actNumber: 2,
    actLabel: 'ACT II // SUB LEVEL B1',
    title: 'Cryo Airlock Distress Ping',
    zone: 'B1 Cryo Airlock Approach',
    milestoneRoom: 'b1_airlock',
    prosody: 'URGENT',
    script: sanitizeDialogueAndHudText(
      'Weak transponder pulse inside the decon airlock ahead, Vance. It is Rostova on that lab frequency, and the pressure seals are failing fast. Your call, contractor: pull her out of that lock or leave the bulkhead and push for the lower decks.',
    ),
  },
  {
    id: 'VANCE_RADIO_08',
    txCode: 'TX 08 // ACT II',
    actNumber: 2,
    actLabel: 'ACT II // SUB LEVEL B1',
    title: 'Offshore Relay Boat Triangulated',
    zone: 'B1 08 / B1 10 Exit Corridor',
    milestoneRoom: 'b1_pump_bay',
    prosody: 'RESOLUTE',
    script: sanitizeDialogueAndHudText(
      'Listen up, Vance. The squall cleared just enough for Aegis coastal radar to triangulate my relay boat. I can hold ninety four point eight open until midnight, not a second longer before jamming cuts us dark. Do not get bogged down in B1.',
    ),
  },

  // =========================================================================
  // ACT III — SUB-LEVEL B2 RADIO TRANSMISSIONS (4 SCRIPTS)
  // =========================================================================
  {
    id: 'VANCE_RADIO_09',
    txCode: 'TX 09 // ACT III',
    actNumber: 3,
    actLabel: 'ACT III // SUB LEVEL B2',
    title: 'Sub Level B2 Cryo Wing Entry',
    zone: 'B2 01 Sub Level B2 Entry',
    milestoneRoom: 'b2_freight_landing',
    prosody: 'GUARDED',
    script: sanitizeDialogueAndHudText(
      'Deep bedrock is cutting my marine dish down to static, Vance. Sub zero lines across all of Sub Level B2, and Sterling executive archive servers should still be spinning down there. Watch the frost and keep your sidearm dry.',
    ),
  },
  {
    id: 'VANCE_RADIO_10',
    txCode: 'TX 10 // ACT III',
    actNumber: 3,
    actLabel: 'ACT III // SUB LEVEL B2',
    title: 'Acid Aqueduct and Annex Movement',
    zone: 'B2 07 / B2 08 Sector',
    milestoneRoom: 'b2_tunnels',
    prosody: 'SOMBER',
    script: sanitizeDialogueAndHudText(
      'Swells are hammering the hull out here and the midnight clock is bleeding thin, Vance. Tracking heavy biological contacts near the Acid Aqueduct and the frozen Security Annex. Keep steady breathing in that cold and watch every doorway.',
    ),
  },
  {
    id: 'VANCE_RADIO_11',
    txCode: 'TX 11 // ACT III',
    actNumber: 3,
    actLabel: 'ACT III // SUB LEVEL B2',
    title: 'Ledger Handshake and Reactor Purge',
    zone: 'B2 12 / B2 13 Reactor Wing',
    milestoneRoom: 'b2_reactor',
    prosody: 'URGENT',
    script: sanitizeDialogueAndHudText(
      'Got the encrypted handshake from Sterling ledger on my boat dish, Vance! Upload is queued on ninety four point eight, just hold that reactor deck while the cryo purge locks down the core. If that neutralizer fails, the island burn will not stop the strain from hitting the sea.',
    ),
  },
  {
    id: 'VANCE_RADIO_12',
    txCode: 'TX 12 // ACT III',
    actNumber: 3,
    actLabel: 'ACT III // SUB LEVEL B2',
    title: 'Encrypted Burst Overlord Out',
    zone: 'B2 15 Freight Elevator Ascent',
    milestoneRoom: 'b2_elevator',
    prosody: 'RESOLUTE',
    script: sanitizeDialogueAndHudText(
      'Freight cage is climbing, Vance! Directional jamming is tearing my mast apart, but the encrypted burst is punching out over the horizon right now. Ride that shaft clear and hit the pier before midnight strikes zero. Overlord out.',
    ),
  },
];

export const VANCE_RADIO_SCRIPT_MAP: Record<VanceRadioId, VanceRadioScriptDef> =
  VANCE_RADIO_SCRIPTS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<VanceRadioId, VanceRadioScriptDef>,
  );

export function getLocalizedVanceRadioDef(
  id: VanceRadioId,
): VanceRadioScriptDef {
  const base = VANCE_RADIO_SCRIPT_MAP[id];
  const locPack = getLocaleNarrativePack(localizationDirector.getLocale());
  const loc = locPack?.vanceRadio[id];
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

export function createCommsLogEntry(
  id: VanceRadioId,
  facilityClock: string,
): CommsLogEntry {
  const def = getLocalizedVanceRadioDef(id);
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
