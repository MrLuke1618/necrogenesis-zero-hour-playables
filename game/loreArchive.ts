import {DIFFICULTY_SPECS, isDifficultyAtLeast} from './difficulty';
import {
  HC_DISTILL_REAGENTS,
  NM_CATALYSTS,
  STD_CHEM_FLASKS,
  SeededPuzzleConfig,
  formatEmblemShort,
} from './puzzleEngine';
import {
  DifficultyId,
  LoreCategory,
  LoreEntry,
  LoreIllustrationId,
  OperativeId,
  RoomId,
} from './types';

/**
 * Enforces the strict NO-HYPHEN / NO-DASH rule for spoken dialogue,
 * voice transcripts, and HUD subtitle text.
 */
export function cleanPlainNoHyphen(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/\s*[—–―−-]\s*/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;!?])/g, '$1')
    .trim();
}

export const LORE_TABS: {id: LoreCategory; label: string; code: string}[] = [
  {id: 'NEWSPAPERS', label: 'PRESS & LEDGERS', code: 'PRS 10'},
  {id: 'CRT_EMAILS', label: 'CRT TERMINALS', code: 'CRT 10'},
  {id: 'NOTES', label: 'FIELD NOTES', code: 'FLD 10'},
  {id: 'AUDIO_LOGS', label: 'AUDIO TAPES', code: 'VOX 10'},
];

/**
 * Complete 40-file Campaign Evidence Archive (10 per category, 1 per room across all 40 rooms).
 * All 40 files spawn on Standard, Hardcore, and Nightmare.
 */
export const LORE_ARCHIVE: LoreIllustrationId[] = [
  // PRESS & LEDGERS (10)
  'lore_01_cannery_clipping',
  'lore_02_visitor_ledger',
  'lore_03_budget_invoice',
  'lore_04_donor_manifest',
  'lore_05_master_ledger',
  'lore_06_site10_manifest',
  'lore_07_evacuation_order',
  'lore_31_hazard_bribe_voucher',
  'lore_32_nda_settlement_ledger',
  'lore_33_reactor_expense_ledger',
  // CRT TERMINALS (10)
  'lore_08_gate_lockout',
  'lore_09_triage_log',
  'lore_10_cctv_alert',
  'lore_11_power_manual',
  'lore_12_thorne_terminal',
  'lore_13_collar_specs',
  'lore_14_cryo_mixing',
  'lore_15_bridge_warning',
  'lore_34_autopsy_intake_crt',
  'lore_35_forged_trial_crt',
  // FIELD NOTES (10)
  'lore_16_guard_sticky',
  'lore_17_weed_killer',
  'lore_18_hunter_warning',
  'lore_19_airlock_clipboard',
  'lore_20_darkroom_steps',
  'lore_21_pump_memo',
  'lore_22_acid_reminder',
  'lore_23_bunk_farewell',
  'lore_36_shaft_rigging_note',
  'lore_37_aqueduct_scrawl',
  // AUDIO TAPES (10)
  'lore_24_daniel_vance',
  'lore_25_turret_report',
  'lore_26_dropped_walkie',
  'lore_27_watchpost_log',
  'lore_28_thorne_words',
  'lore_29_cryo_tape',
  'lore_30_aegis_blackbox',
  'lore_38_flooded_patrol_tape',
  'lore_39_daniel_final_tape',
  'lore_40_heliport_dispatch_tape',
];

export const STANDARD_28_LORE_IDS: LoreIllustrationId[] = LORE_ARCHIVE;

export const CLASSIFIED_HC_NM_LORE_IDS: LoreIllustrationId[] = [];

export const ALL_PLOT_LORE_IDS: LoreIllustrationId[] = LORE_ARCHIVE;

export function getLoreIdsForDifficulty(
  _difficulty: DifficultyId,
): LoreIllustrationId[] {
  return LORE_ARCHIVE;
}

export function isLoreEntrySpawnedOnDifficulty(
  entry: Pick<LoreEntry, 'minDifficulty'>,
  difficulty: DifficultyId,
): boolean {
  return isDifficultyAtLeast(difficulty, entry.minDifficulty);
}

/**
 * Exact 1-to-1 distribution across all 40 Campaign Rooms (11 on 1F, 14 on B1, 15 on B2).
 */
export const LORE_ROOM_ASSIGNMENT: Record<LoreIllustrationId, RoomId> = {
  // Floor 1F (11 Rooms)
  lore_16_guard_sticky: 'reception', // 1F-01
  lore_01_cannery_clipping: 'breakroom', // 1F-02
  lore_17_weed_killer: 'f1_toolshed', // 1F-03
  lore_02_visitor_ledger: 'atrium', // 1F-04
  lore_24_daniel_vance: 'greenhouse', // 1F-05
  lore_09_triage_log: 'medical', // 1F-06
  lore_18_hunter_warning: 'f1_pharmacy', // 1F-07
  lore_25_turret_report: 'f1_quarantine', // 1F-08
  lore_03_budget_invoice: 'f1_study', // 1F-09
  lore_10_cctv_alert: 'security', // 1F-10
  lore_08_gate_lockout: 'f1_armory', // 1F-11

  // Sub-Level B1 (14 Rooms)
  lore_19_airlock_clipboard: 'b1_airlock', // B1-01
  lore_26_dropped_walkie: 'b1_duct', // B1-02
  lore_20_darkroom_steps: 'b1_darkroom', // B1-03
  lore_31_hazard_bribe_voucher: 'b1_freight_lobby', // B1-04
  lore_34_autopsy_intake_crt: 'b1_autopsy', // B1-05
  lore_04_donor_manifest: 'b1_morgue', // B1-06
  lore_11_power_manual: 'b1_generator', // B1-07
  lore_21_pump_memo: 'b1_pump_bay', // B1-08
  lore_27_watchpost_log: 'b1_watchpost', // B1-09
  lore_32_nda_settlement_ledger: 'b1_archive_vault', // B1-10
  lore_38_flooded_patrol_tape: 'b1_flooded_corridor', // B1-11
  lore_12_thorne_terminal: 'b1_operating_theater', // B1-12
  lore_28_thorne_words: 'b1_surgical_prep', // B1-13
  lore_13_collar_specs: 'b1_warden_bay', // B1-14

  // Sub-Level B2 (15 Rooms)
  lore_22_acid_reminder: 'b2_freight_landing', // B2-01
  lore_36_shaft_rigging_note: 'b2_ladder_shaft', // B2-02
  lore_23_bunk_farewell: 'b2_saferoom', // B2-03
  lore_35_forged_trial_crt: 'b2_reagent_store', // B2-04
  lore_14_cryo_mixing: 'b2_cryolab', // B2-05
  lore_29_cryo_tape: 'b2_cryo_vault', // B2-06
  lore_37_aqueduct_scrawl: 'b2_tunnels', // B2-07
  lore_39_daniel_final_tape: 'b2_ventilation_bay', // B2-08
  lore_06_site10_manifest: 'b2_incubation_bay', // B2-09
  lore_15_bridge_warning: 'b2_control_bridge', // B2-10
  lore_07_evacuation_order: 'b2_ring_corridor', // B2-11
  lore_05_master_ledger: 'b2_data_archive', // B2-12
  lore_33_reactor_expense_ledger: 'b2_reactor', // B2-13
  lore_30_aegis_blackbox: 'b2_coolant_tower', // B2-14
  lore_40_heliport_dispatch_tape: 'b2_elevator', // B2-15

  // Sector 00 Commentary
  s00_commentary_1: 'sector_00',
  s00_commentary_2: 'sector_00',
  s00_commentary_3: 'sector_00',
  s00_commentary_4: 'sector_00',
  s00_commentary_5: 'sector_00',
};

export function buildAllPlotLoreEntries(
  puzzleConfig: SeededPuzzleConfig,
  operativeId: OperativeId = 'vance',
  difficulty: DifficultyId = 'standard',
  _globalUnlockedIds: LoreIllustrationId[] = [],
): LoreEntry[] {
  void operativeId;
  const isNightmare = difficulty === 'nightmare';
  const isHardcore = difficulty === 'hardcore';
  const diffSpec = DIFFICULTY_SPECS[difficulty];
  const collarStunTxt = Number.isInteger(diffSpec.wardenCollarStunSec)
    ? `${diffSpec.wardenCollarStunSec}`
    : diffSpec.wardenCollarStunSec.toFixed(1);

  const {
    stdRotaryDigits,
    wireBridgeTargets,
    oscTargetHz,
    oscTargetDb,
    statueSolution,
    prismTargetAngles,
    stdBreakerSwitches,
    stdGeneratorTargetKv,
    busbarSolutionRotations,
    polaritySwitches,
    polarityTargetAlpha,
    polarityTargetBeta,
    stdReagentPair,
    stdTargetColorName,
    hcDistillSequence,
    nmTitrationSequence,
    nmTitrationTotalMl,
    directorSafePin,
    surveillanceSafePin,
  } = puzzleConfig;

  const activeStdBuses = stdBreakerSwitches
    .filter((s) => s.solutionOn)
    .map((s) => `${s.code} (${s.kv} kV)`)
    .join(' and ');

  const busbarSimple = busbarSolutionRotations
    .map((rot, idx) => `Tile ${idx + 1} at ${rot}°`)
    .join(', ');

  const polSimple = polaritySwitches
    .map(
      (sw, idx) =>
        `Node ${idx + 1} ${sw.solutionPolarity === 'PLUS' ? 'Amber (+)' : 'Cyan (-)'}`,
    )
    .join(', ');

  const stdFlaskA = STD_CHEM_FLASKS[stdReagentPair[0]].code;
  const stdFlaskB = STD_CHEM_FLASKS[stdReagentPair[1]].code;
  const hcDistillSimple = hcDistillSequence
    .map((idx) => HC_DISTILL_REAGENTS[idx].code)
    .join(' -> ');
  const nmTitrationSimple = nmTitrationSequence
    .map((idx) => NM_CATALYSTS[idx].symbol)
    .join(' -> ');

  const lockerDetail = isNightmare
    ? `oscilloscope target to ${oscTargetHz} Hz / ${oscTargetDb} dB`
    : isHardcore
      ? `jumper pins (Red to #${wireBridgeTargets[0]}, Amber to #${wireBridgeTargets[1]}, Teal to #${wireBridgeTargets[2]}, Violet to #${wireBridgeTargets[3]})`
      : `rotary dial to ${stdRotaryDigits[0]}-${stdRotaryDigits[1]}-${stdRotaryDigits[2]}`;

  const pedestalHumanNote = isNightmare
    ? `Maintenance reset the atrium plinth prisms again—M1 needs ${prismTargetAngles[0]}° and M2 needs ${prismTargetAngles[1]}° once the three founder lenses sit in place.`
    : isHardcore
      ? `Sterling's security detail scrambled the plinth rings before lunch: ${formatEmblemShort(statueSolution[0].emblem)} at ${statueSolution[0].rotation}°, ${formatEmblemShort(statueSolution[1].emblem)} at ${statueSolution[1].rotation}°, and ${formatEmblemShort(statueSolution[2].emblem)} at ${statueSolution[2].rotation}°.`
      : `Sun, Moon, and Star all match their carved brass sockets on the Atrium pedestal.`;

  const generatorHumanNote = isNightmare
    ? `If you have to bring the 480V grid back manually, balance Alpha to ${polarityTargetAlpha} kV and Beta to ${polarityTargetBeta} kV (${polSimple}). Don't linger—the breaker hum carries straight down the halls.`
    : isHardcore
      ? `Center fuse blew at noon. Rotate the four copper busbar plates (${busbarSimple}) to jump the load around it.`
      : `Flip ${activeStdBuses} together to hit ${stdGeneratorTargetKv} kV cleanly without tripping the main relay.`;

  const cryoHumanNote = isNightmare
    ? `Titration order for this batch: ${nmTitrationSimple} (${nmTitrationTotalMl} mL total), then let the four-minute spin finish.`
    : isHardcore
      ? `Dose ${hcDistillSimple} in order, and bleed the cryo-relief valve whenever pressure climbs past 60 PSI.`
      : `Mix ${stdFlaskA} with ${stdFlaskB} until the indicator turns ${stdTargetColorName}.`;

  const rawEntries: LoreEntry[] = [
    // =========================================================================
    // PRESS & LEDGERS (10 FILES: 01 - 07, 31 - 33)
    // =========================================================================
    {
      id: 'lore_01_cannery_clipping',
      fileNumber: 1,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'NEWSPAPERS',
      roomId: 'breakroom',
      mastheadOrHeader: 'HARBOR GAZETTE // PENINSULA EDITION',
      title: '01 Harbor Gazette Clipping',
      dateCode: 'OCT 15 // EDITION 44',
      locationLabel: '1F-02 BREAKROOM',
      author: 'M. CALLAHAN, CIVIC DESK',
      encryptionOrEdition: 'CLIPPING 01',
      body: [
        'County dispatchers logged three unscheduled calls from the old Pacific Cannery site at 12:04 PM before the coastal trunk line went dead. Aegis Bio-Defense security vans blocked the causeway twenty minutes later, citing an ammonia valve leak inside the cold storage Annex.',
        'Port workers across the cove say arc-welders sealed the south highway gates before dusk. No ambulances were allowed past the jetty, and Harbor Patrol boats have been ordered two miles offshore until after midnight.',
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_02_visitor_ledger',
      fileNumber: 2,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'NEWSPAPERS',
      roomId: 'atrium',
      mastheadOrHeader: 'THE CRADLE // CONCIERGE DESK LOG',
      title: '02 Claire’s Front Desk Log',
      dateCode: 'OCT 15 // 11:45 AM',
      locationLabel: '1F-04 MAIN ATRIUM',
      author: 'CLAIRE V., FRONT DESK',
      encryptionOrEdition: 'LEDGER 02',
      body: [
        `Sterling's couriers pulled the three brass founder medallions out of the Atrium pedestal right before noon. Somebody shoved one into the Tool Shed out west, one went to Cold Pharmacy, and Sterling kept the third locked inside his study.`,
        `Leaving a sticky here for afternoon security so I don't get chewed out again: ${pedestalHumanNote} Good luck getting the lift car moving if the power trips.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_03_budget_invoice',
      fileNumber: 3,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'NEWSPAPERS',
      roomId: 'f1_study',
      mastheadOrHeader: 'AEGIS BIO-DEFENSE // PROCUREMENT VOUCHER',
      title: '03 Sterling’s Requisition Invoice',
      dateCode: 'OCT 09 // EXEC AUDIT',
      locationLabel: '1F-09 DIRECTOR STUDY',
      author: 'ARTHUR STERLING',
      encryptionOrEdition: 'INVOICE 03',
      body: [
        `Medical Equipment Line #44-B (reclassified from Cold Storage Budget): Twelve ceramic-composite riot shields, four high-voltage neural limiter collars (Project Warden prototype), and forty-eight thermite charges wired into the B2 sub-level frame.`,
        `Handwritten pencil scrawl along the bottom margin: "Changed wall safe again after Reyes quit — ${directorSafePin}. Don't write it on the desk calendar."`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_04_donor_manifest',
      fileNumber: 4,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'NEWSPAPERS',
      roomId: 'b1_morgue',
      mastheadOrHeader: 'COUNTY CORONER // COLD TRANSPORT',
      title: '04 Unclaimed Cadaver Manifest',
      dateCode: 'OCT 11 // 03:10 AM',
      locationLabel: 'B1-06 FORENSIC MORGUE',
      author: 'E. VARGAS, MORGUE CLERK',
      encryptionOrEdition: 'MANIFEST 04',
      body: [
        `Fourteen John Does signed straight over from county holding into Cold Drawer Bay B1-06. No next-of-kin notices, no toe tags with real names. Thorne's interns aren't even pretending these are tissue donors anymore.`,
        `Side note from night shift: whatever they pulled out of Batch 07 doesn't have working eyes left, but it snapped at my clipboard from twenty feet away just from my boots scraping the drain grate. Keep your weight off your heels in here, and check the south door bolt if you need out fast.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_05_master_ledger',
      fileNumber: 5,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'NEWSPAPERS',
      roomId: 'b2_data_archive',
      mastheadOrHeader: 'AEGIS BIO-DEFENSE // EYES ONLY',
      title: '05 Necrogenesis Master Ledger',
      dateCode: 'OCT 15 // BOARD AUDIT',
      locationLabel: 'B2-12 DATA ARCHIVE',
      author: 'ARTHUR STERLING',
      encryptionOrEdition: 'LEDGER 05',
      body: [
        `Countersigned transfer vouchers confirming Aegis Bio-Defense intentionally released Necrogenesis aerosol into Sector 09 at 12:00 PM to record live human-combat telemetry against fortified security squads. All survivor benefits for Sector 4 casualties—including Cpl. Daniel Vance—were frozen pending midnight thermal erasure.`,
        `At 00:00:00 Zero Hour, AEGIS CORE incinerates every floor to bury the paper trail. If this ledger makes it off the island, Sterling's entire boardroom goes down.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_06_site10_manifest',
      fileNumber: 6,
      minDifficulty: 'standard',
      tierBadge: 'SITE 10',
      category: 'NEWSPAPERS',
      roomId: 'b2_incubation_bay',
      mastheadOrHeader: 'POLAR AIRLIFT // SUB-GLACIAL SITE 10',
      title: '06 Polar Airlift Manifest',
      dateCode: 'OCT 15 // 09:20 AM',
      locationLabel: 'B2-09 INCUBATION BAY',
      author: 'STRATEGIC RECON CELL',
      encryptionOrEdition: 'SITE 10 FILE 06',
      body: [
        `Flight logs from this morning show The Cradle was never the main facility. Six cryo-stabilized Queen Embryo cylinders were lifted out at 09:20 AM bound for coordinates 78.4° North, 14.2° East—a deep-ice installation designated Site 10.`,
        `Forty-eight full-scale bioreactors are already humming beneath that glacier, waiting on the telemetry stream from B2-13 before midnight.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_07_evacuation_order',
      fileNumber: 7,
      minDifficulty: 'standard',
      tierBadge: 'SITE 10',
      category: 'NEWSPAPERS',
      roomId: 'b2_ring_corridor',
      mastheadOrHeader: 'BOARDROOM DIRECTIVE // PROTOCOL ZERO',
      title: '07 Sterling’s Stand-Down Order',
      dateCode: 'OCT 15 // 12:14 PM',
      locationLabel: 'B2-11 RING CORRIDOR',
      author: 'DIRECTOR ARTHUR STERLING',
      encryptionOrEdition: 'SITE 10 FILE 07',
      body: [
        `By executive order, all 142 non-board personnel inside The Cradle are hereby excluded from helicopter extraction. Security teams will seal outer blast gates at 12:15 PM and let the test environment run unimpeded until the 00:00:00 thermal purge.`,
        `Addendum 18:18 — Confirming two unscheduled live signals inside the perimeter (M. Vance, contractor; Dr. E. Rostova, cryo wing). Deny all surface relief.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_31_hazard_bribe_voucher',
      fileNumber: 31,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'NEWSPAPERS',
      roomId: 'b1_freight_lobby',
      mastheadOrHeader: 'PELICAN COLD LOGISTICS // PORT COMPLIANCE',
      title: '31 Dock Inspection Waiver Receipt',
      dateCode: 'OCT 06 // HARBOR DOCK 4',
      locationLabel: 'B1-04 FREIGHT LOBBY',
      author: 'C. HENDRICKS, PORT LIAISON',
      encryptionOrEdition: 'LEDGER 31',
      body: [
        `Cashier check #88412 for $42,000 cleared through Pelican Cold Logistics to waive Q4 State Biohazard Drain inspections on the B1 freight shaft and offshore brine outfall pipe. Inspector signed the blank compliance sheet in the pier shack without descending past 1F.`,
        `Stamped across the carbon copy in Sterling's handwriting: "Keep county fire marshals off the lower lift manifest until November. Burn receipts after audit."`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_32_nda_settlement_ledger',
      fileNumber: 32,
      minDifficulty: 'standard',
      tierBadge: 'CLASSIFIED',
      category: 'NEWSPAPERS',
      roomId: 'b1_archive_vault',
      mastheadOrHeader: 'AEGIS LEGAL COUNSEL // SEVERANCE DOCKET',
      title: '32 Frozen Survivor Benefits Docket',
      dateCode: 'OCT 14 // 11:30 PM',
      locationLabel: 'B1-10 ARCHIVE VAULT',
      author: 'M. DELGADO, CORP. COUNSEL',
      encryptionOrEdition: 'DOCKET 32',
      body: [
        `Per Director Sterling's midnight counsel brief, all Sector 4 security death-in-service pensions and family life-insurance payouts are suspended under Clause 9B (Contagion Force Majeure). Widows requesting autopsy records receive a flat $15,000 non-disclosure settlement offer—void if spoken to press or county coroner.`,
        `Attached yellow slip reads: "Vance, D. (Badge #409) — Hold widow packet (Sarah / Lily Vance) pending asset scrub at 00:00."`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_33_reactor_expense_ledger',
      fileNumber: 33,
      minDifficulty: 'standard',
      tierBadge: 'REDACTED',
      category: 'NEWSPAPERS',
      roomId: 'b2_reactor',
      mastheadOrHeader: 'BOARDROOM TELEMETRY // COST-PER-TEST',
      title: '33 Bioreactor Burn & Telemetry Sheet',
      dateCode: 'OCT 15 // 11:52 AM',
      locationLabel: 'B2-13 REACTOR CORE',
      author: 'AEGIS RISK VALUATION',
      encryptionOrEdition: 'LEDGER 33',
      body: [
        `Projected municipal liability for wiping The Cradle at 00:00:00 Midnight: $18.4M (depreciated coastal cannery shell + 142 contractor write-offs). Projected defense-contract valuation once live combat telemetry transmits from the B2-13 Mother-Strain core: $1.42B across three sovereign buyers.`,
        `Note in red grease pencil beside the B2-13 thermal manifolds: "Verify all 48 thermite ring charges draw 100% ignition from AEGIS CORE. Zero survivors outside polar Site 10 transfer manifest."`,
      ],
      tacticalClues: [],
    },

    // =========================================================================
    // CRT TERMINALS (10 FILES: 08 - 15, 34 - 35)
    // =========================================================================
    {
      id: 'lore_08_gate_lockout',
      fileNumber: 8,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'CRT_EMAILS',
      roomId: 'f1_armory',
      mastheadOrHeader: 'GATEWAY_TERM_01 // LOCKDOWN LOG',
      title: '08 Gate Terminal Printout',
      dateCode: '12:15 PM // AEGIS CORE',
      locationLabel: '1F-11 ARMORY VAULT',
      author: 'AEGIS CORE OVERSEER',
      encryptionOrEdition: 'CRT LOG 08',
      body: [
        `12:15:02 — SOUTH HIGHWAY GATE WELDED. SURFACE HELIPORT ELEVATOR B2-15 FLAGGED AS SOLE VERTICAL EXFIL.`,
        `12:15:09 — MIDNIGHT THERMAL PURGE ARMED FOR 00:00:00. GUARD BOOTH CONSOLE AT 1F-01 STILL HOLDS MANUAL OVERRIDE FOR WEST SHUTTER (1F-03 TOOL SHED). BREAKROOM DEADBOLTS REPORT SEALED.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_09_triage_log',
      fileNumber: 9,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'CRT_EMAILS',
      roomId: 'medical',
      mastheadOrHeader: 'TRIAGE_MED_06 // SHIFT HANDOFF',
      title: '09 Dr. Kovacs’s Ward Log',
      dateCode: '13:05 PM // TRIAGE',
      locationLabel: '1F-06 MEDICAL TRIAGE',
      author: 'DR. E. KOVACS',
      encryptionOrEdition: 'CRT LOG 09',
      body: [
        `Half the night crew didn't make it up the stairs before the shutters dropped. Do NOT assume the guys lying still on the ward tiles are actually dead—two of them sat up and bit orderly Morales when he checked pulses.`,
        `Left the defoliant mixing rig running on the northwest UV bench. Whoever gets the northeast locker open, take the spare pouch and the Armory token—we can't hold Triage if the quarantine hall gives way.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_10_cctv_alert',
      fileNumber: 10,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'CRT_EMAILS',
      roomId: 'security',
      mastheadOrHeader: 'SEC_OPS_10 // DISPATCH TERMINAL',
      title: '10 Dispatch Officer Chen’s Log',
      dateCode: '14:22 PM // OPS DESK',
      locationLabel: '1F-10 SECURITY OPS',
      author: 'DISPATCH OFFICER CHEN',
      encryptionOrEdition: 'CRT LOG 10',
      body: [
        `Cameras 04 through 08 are still feeding live upstairs—if you need to check where those armored riot husks are pacing before stepping back into the spine, look at the monitor wall first.`,
        isNightmare
          ? `Protocol Zero lockup took effect at 14:10: confiscated the greenhouse defoliant drum right onto this desk, and moved Sterling's Silver Study Key into the 1F-11 Armory Vault.`
          : `Left Sterling's Silver Study Key on the corner of this desk before I bolted. If anybody's still alive up on 1F, grab it and get out.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_11_power_manual',
      fileNumber: 11,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'CRT_EMAILS',
      roomId: 'b1_generator',
      mastheadOrHeader: 'TURBINE_HALL_B107 // SWITCHGEAR',
      title: '11 Kowalski’s Switchgear Note',
      dateCode: '13:40 PM // B1-07',
      locationLabel: 'B1-07 GENERATOR HALL',
      author: 'M. KOWALSKI, CHIEF ENG.',
      encryptionOrEdition: 'CRT LOG 11',
      body: [
        `We killed the 480V busbar on purpose when that oversized hulk tore out of Holding Pen 04. Thing shrugs off small arms like rain, though blasting one of the red steam valves while it charges cooks the hide right off its legs long enough to touch the breaker panel.`,
        `To bring B1 power back for the B2 freight lift: ${generatorHumanNote} Also grabbed the spare 400A fuse and stuck it on the northeast rack in case B1-01 Airlock jams again.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_12_thorne_terminal',
      fileNumber: 12,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'CRT_EMAILS',
      roomId: 'b1_operating_theater',
      mastheadOrHeader: 'THEATER_B112 // LOCAL TERMINAL',
      title: '12 Dr. Thorne’s Terminal Draft',
      dateCode: '15:18 PM // B1-12',
      locationLabel: 'B1-12 OPERATING THEATER',
      author: 'DR. JULIAN THORNE',
      encryptionOrEdition: 'CRT LOG 12',
      body: [
        `Sterling's strike squad kicked down the B1 bulkhead at 15:00 with shoot-on-sight orders for the cryo staff. Elena isn't picking up on the intercom—I pray she got clear through the upper vents.`,
        `I injected the Project Warden sample myself five minutes ago so I can hold the surgical wing until she gets to B2. The tissue regeneration won't stop; even rifle rounds seal shut in seconds. If you find me down here and I don't know your face anymore, freeze the Mother-Strain in B2-13. It's the only thing that will break what I'm turning into.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_13_collar_specs',
      fileNumber: 13,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'CRT_EMAILS',
      roomId: 'b1_warden_bay',
      mastheadOrHeader: 'WARDEN_BAY_B114 // TELEMETRY',
      title: '13 Project Warden Collar Spec',
      dateCode: 'INTERNAL BENCHMARK V4',
      locationLabel: 'B1-14 CONTAINMENT BAY',
      author: 'NEURAL LABS UNIT',
      encryptionOrEdition: 'CRT LOG 13',
      body: [
        `Prototype neural-limiter collar bolts directly onto C3-C4 cervical vertebrae. While active, standard kinetic rounds against the host torso are pointless—cellular knit rate exceeds ballistic trauma.`,
        `WARNING: Unshielded collar capacitor shorts violently under flashbang arc, stun discharge, or a clean precision hit straight into the glowing neck ring (locks motor cortex for ${collarStunTxt} seconds). West catwalk latch unbolts directly toward B1-09 if containment fails.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_14_cryo_mixing',
      fileNumber: 14,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'CRT_EMAILS',
      roomId: 'b2_cryolab',
      mastheadOrHeader: 'CRYO_SYNTH_B205 // CENTRIFUGE',
      title: '14 Cryo-Synthesis Bench Log',
      dateCode: '14:50 PM // B2-05',
      locationLabel: 'B2-05 CRYO LAB',
      author: 'DR. ELENA ROSTOVA',
      encryptionOrEdition: 'CRT LOG 14',
      body: [
        `Root tendrils from the main strain pushed right through the B2-05 floor grates an hour ago. As long as the room stays warm, that botanical mass knits itself back together—keep the four liquid-nitrogen cooling vents cycling or it won't die.`,
        `If the vents hold long enough for the floor to ice over, pull the Cryo-Catalyst Base (${isNightmare ? 'security locked the last reserve in B2-08 Vent Bay' : 'still racked in B2-04 Store'}) and Botanical Extract (${isNightmare ? 'moved to B2-09 Incubation' : 'right here on this bench'}). ${cryoHumanNote} Once it stabilizes, that neutralizer should eat through the B2-07 aqueduct vines and kill the B2-13 vat.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_15_bridge_warning',
      fileNumber: 15,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'CRT_EMAILS',
      roomId: 'b2_control_bridge',
      mastheadOrHeader: 'BRIDGE_B210 // SHIFT LOG',
      title: '15 Reactor Overlook Inspection',
      dateCode: '16:04 PM // B2-10',
      locationLabel: 'B2-10 CONTROL BRIDGE',
      author: 'T. ALVAREZ, REACTOR OPS',
      encryptionOrEdition: 'CRT LOG 15',
      body: [
        `Looking down through the armored glass into B2-13, the central vat is already sprouting feeder tendrils across the catwalk. Every tendril feeds through a swollen crimson cyst near the tip—crack that node and the whole limb snaps back into the vat.`,
        `Master console here unseals both the Ring Corridor and the Core blast doors. Don't ride the B2-15 lift up without freezing that core first, or whatever's still alive in that shaft won't stay dead.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_34_autopsy_intake_crt',
      fileNumber: 34,
      minDifficulty: 'standard',
      tierBadge: 'CLASSIFIED',
      category: 'CRT_EMAILS',
      roomId: 'b1_autopsy',
      mastheadOrHeader: 'AUTOPSY_B105 // SPECIMEN TELEMETRY',
      title: '34 Autopsy Intake & Acoustic Scan',
      dateCode: '12:48 PM // B1-05 LAB',
      locationLabel: 'B1-05 AUTOPSY LAB',
      author: 'DR. S. NGUYEN, PATHOLOGY',
      encryptionOrEdition: 'CRT LOG 34',
      body: [
        `12:44:18 — SPECIMEN #07-C OPTIC NERVES ATROPHIED TO 0% RESPONSE UNDER 1,200-LUMEN TEST LAMP. COCHLEAR MEMBRANE AMPLIFIED BY 410%: ANY FOOTFALL OR SHELL DROP ABOVE 25 dB TRIGGERS IMMEDIATE PREDATORY LUNGE.`,
        `12:48:02 — ONE CRAWLER IS ALREADY IN THE OVERHEAD DUCT ABOVE SLAB A. IF ANYBODY COMES IN HERE FOR THE CRYO-KEYCARD, KEEP YOUR BOOTS SILENT OR IT DROPS RIGHT ON YOUR NECK.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_35_forged_trial_crt',
      fileNumber: 35,
      minDifficulty: 'standard',
      tierBadge: 'REDACTED',
      category: 'CRT_EMAILS',
      roomId: 'b2_reagent_store',
      mastheadOrHeader: 'CRYO_VAULT_B204 // CRYPTOGRAPHIC AUDIT',
      title: '35 Cloned Clearance Audit Log',
      dateCode: '02:14 AM // AUTH SERVER',
      locationLabel: 'B2-04 REAGENT STORE',
      author: 'SEC-AUDIT DAEMON',
      encryptionOrEdition: 'CRT LOG 35',
      body: [
        `02:14:07 — WARNING: BIOMETRIC TOKEN [ROSTOVA_E_CRYO] SIGNED TRIAL BATCHES #08-ALPHA THROUGH #14-OMEGA WHILE BADGE HOLDER REMAINED LOCKED OUT OF TERMINAL SECTOR 1F.`,
        `02:14:19 — ORIGIN NODE TRACED TO DIRECTOR_STUDY_09 (ARTHUR STERLING). STAGE-ONE HUMAN SPLICING AUTHORIZATIONS WERE CLONED WITHOUT LEAD BIOCHEMIST CONSENT. ARCHIVE DRIVE COPIED TO VAULT B2-04.`,
      ],
      tacticalClues: [],
    },

    // =========================================================================
    // FIELD NOTES (10 FILES: 16 - 23, 36 - 37)
    // =========================================================================
    {
      id: 'lore_16_guard_sticky',
      fileNumber: 16,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'NOTES',
      roomId: 'reception',
      mastheadOrHeader: 'GUARD BOOTH // YELLOW STICKY NOTE',
      title: '16 Sgt. Reyes’s Locker Sticky',
      dateCode: 'OCT 15 // NIGHT SHIFT',
      locationLabel: '1F-01 GUARD BOOTH',
      author: 'SGT. R. REYES',
      encryptionOrEdition: 'FIELD NOTE 16',
      body: [
        `Before I forget again—Medical locked the spare side pouch and Armory code sheet inside the Triage cabinet, and they swapped the lock to ${lockerDetail}.`,
        `Also, quit leaving half-dead CR123 lithium cells in the chargers. If your light starts sputtering red in the halls, pop a fresh cell in before you round a blind corner.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_17_weed_killer',
      fileNumber: 17,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'NOTES',
      roomId: 'f1_toolshed',
      mastheadOrHeader: 'TOOL SHED // BLOOD-SMUDGED CLIPBOARD',
      title: '17 Patel’s Clipboard Scrawl',
      dateCode: 'OCT 15 // 12:35 PM',
      locationLabel: '1F-03 TOOL SHED',
      author: 'H. PATEL, GROUNDS',
      encryptionOrEdition: 'FIELD NOTE 17',
      body: [
        isNightmare
          ? `That thing in the tool shed took half my sleeve off when I reached for the spare padlock. Won't touch it again without heavy defoliant. Security hauled my concentrated drum up to 1F-10 Ops and locked the bolt cutters in Sterling's study—just need an empty sprayer and the mixing bench in Triage before I go back in. — H. Patel`
          : `That thing in the tool shed took half my sleeve off when I reached for the spare padlock. Won't touch it again without heavy defoliant. Left the concentrated drum back in the West Greenhouse—just need an empty sprayer and the mixing bench in Triage before I go back in. — H. Patel`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_18_hunter_warning',
      fileNumber: 18,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'NOTES',
      roomId: 'f1_pharmacy',
      mastheadOrHeader: 'COLD PHARMACY // INDEX CARD',
      title: '18 Pharmacist Lin’s Caution Card',
      dateCode: 'OCT 15 // 13:12 PM',
      locationLabel: '1F-07 COLD PHARMACY',
      author: 'R. LIN, PHARMACY',
      encryptionOrEdition: 'FIELD NOTE 18',
      body: [
        `Don't shine your flashlight at the things crawling behind the cryo racks—their eyes are gone, they don't care about the beam. One of them lunged the second my boots clicked on a loose tile.`,
        `Walk heel-to-toe and don't let your boots scrape the tile if you have to cross the room. Mix green and red herbs if your chest gets torn up, and keep a blue leaf handy if one of those spitters catches you.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_19_airlock_clipboard',
      fileNumber: 19,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'NOTES',
      roomId: 'b1_airlock',
      mastheadOrHeader: 'DECON AIRLOCK // EMERGENCY CLIPBOARD',
      title: '19 Decon Airlock Checklist',
      dateCode: 'B1-01 // LOCKOUT SOP',
      locationLabel: 'B1-01 DECON AIRLOCK',
      author: 'DECON CREW',
      encryptionOrEdition: 'FIELD NOTE 19',
      body: [
        `If purge gas trips while someone is still inside the east glass chamber, DO NOT descend to B2—the lower lift interlock permanently welds B1-01 shut on departure.`,
        `Option 1: Pull the 400A fuse from B1-07 Generator Hall for an instant clean vent. Option 2: Jam a lithium cell from B1-02 Duct next door into the override slot, though the cycling alarm runs ${diffSpec.airlockWaveSec} seconds and draws every husk in the wing.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_20_darkroom_steps',
      fileNumber: 20,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'NOTES',
      roomId: 'b1_darkroom',
      mastheadOrHeader: 'DARKROOM B1-03 // TRAY MARGIN NOTE',
      title: '20 Darkroom Tray Note',
      dateCode: 'OCT 15 // SAFE ROOM 02',
      locationLabel: 'B1-03 DARKROOM',
      author: 'FORENSIC PHOTO',
      encryptionOrEdition: 'FIELD NOTE 20',
      body: [
        `Deadbolts on this door hold even against that giant in the trenchcoat. Left the developer bath mixed at 20°C—if anyone grabs the 35mm surveillance roll out of ${isNightmare ? 'B1-06 Morgue' : 'B1-05 Autopsy'}, drop it in the center tray.`,
        isNightmare
          ? `The negative shows Sterling's B1-10 Archive Vault PIN (${surveillanceSafePin}) where they stashed the Cryo-Keycard and .44 Magnum. Takes three minutes to clear in the bath—don't pull it early.`
          : `The negative catches the B1-10 Archive Vault PIN (${surveillanceSafePin}) right over the .44 Magnum locker.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_21_pump_memo',
      fileNumber: 21,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'NOTES',
      roomId: 'b1_pump_bay',
      mastheadOrHeader: 'FILTRATION BAY // WORK ORDER',
      title: '21 Reyes’s Sump Pump Note',
      dateCode: 'OCT 15 // WORK ORDER',
      locationLabel: 'B1-08 FILTRATION BAY',
      author: 'J. REYES, TECH',
      encryptionOrEdition: 'FIELD NOTE 21',
      body: [
        `Burst coolant line flooded B1-11 ankle-deep all the way to the surgical wing. Every step through that water rings like a dinner bell—even walking slow echoes loud enough to wake the whole corridor.`,
        `Crank the big cast-iron sump wheel right here in B1-08 to pump the corridor dry before heading east, otherwise those blind crawlers will be on top of you before you see the door.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_22_acid_reminder',
      fileNumber: 22,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'NOTES',
      roomId: 'b2_freight_landing',
      mastheadOrHeader: 'FREIGHT LANDING // SAFETY TAG',
      title: '22 Aqueduct Pipe Warning Tag',
      dateCode: 'B2-01 // MAINTENANCE',
      locationLabel: 'B2-01 FREIGHT LANDING',
      author: 'B2 MAINTENANCE',
      encryptionOrEdition: 'FIELD NOTE 22',
      body: [
        `Whoever goes down to crank the B2-07 aqueduct drawbridge—don't do it empty-handed. The overhead acid return line above the gearbox is weeping green runoff, and one blowback will melt straight through a sleeve.`,
        `Grab blue herbs or antidote gel out of B2-03 Bunk or B2-04 Store first. Also, the east wall lithium dock still has juice if your headlamp is dying.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_23_bunk_farewell',
      fileNumber: 23,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'NOTES',
      roomId: 'b2_saferoom',
      mastheadOrHeader: 'MAINTENANCE BUNK // SCRAP PAPER',
      title: '23 Torres’s Bunkhouse Note',
      dateCode: 'OCT 15 // 16:45 PM',
      locationLabel: 'B2-03 SAFE BUNK',
      author: 'SHIFT LEAD TORRES',
      encryptionOrEdition: 'FIELD NOTE 23',
      body: [
        `We're locking the pneumatic chest and cutting for the ladder shaft in B2-02. If the top dogs in B1-04 are still stuck, unlatching the shaft from B2 side drops you straight back to the freight lobby.`,
        `Left a clean lens kit on the bench and a fresh tape for the CRT. If anybody's still down here past 22:00, don't look back once you clear the core.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_36_shaft_rigging_note',
      fileNumber: 36,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'NOTES',
      roomId: 'b2_ladder_shaft',
      mastheadOrHeader: 'LADDER SHAFT B2-02 // DUCT-TAPED TAG',
      title: '36 Shaft Hydraulic Dog Note',
      dateCode: 'OCT 15 // 15:40 PM',
      locationLabel: 'B2-02 LADDER SHAFT',
      author: 'RIGGING CREW B2',
      encryptionOrEdition: 'FIELD NOTE 36',
      body: [
        `Dogged the overhead hatch bolts tight from down here in B2-02 because something heavy kept pacing around the B1-04 freight lobby above us. No way we were letting those crawlers drop straight down onto the bunkhouse door.`,
        `If you actually need back up to Sub-Level B1 without waiting on the main freight cage, throw the hydraulic top-latch lever right beside the ladder frame and climb.`,
      ],
      tacticalClues: [],
    },
    {
      id: 'lore_37_aqueduct_scrawl',
      fileNumber: 37,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'NOTES',
      roomId: 'b2_tunnels',
      mastheadOrHeader: 'ACID AQUEDUCT // GREASE-STAINED CARD',
      title: '37 Drawbridge Winch Crew Card',
      dateCode: 'OCT 15 // 16:22 PM',
      locationLabel: 'B2-07 ACID AQUEDUCT',
      author: 'V. MORENO, PIPE TECH',
      encryptionOrEdition: 'FIELD NOTE 37',
      body: [
        `Gearbox teeth on the drawbridge winch are half-melted from the green runoff dripping off pipe #4. Takes two hands and full torque to drop the span across the vat, and the return line above your shoulder hisses every time the cable pulls taut.`,
        `On the far east side, that mutated root mass from the reactor choked the ring bulkhead solid. Nothing cuts it except sub-zero neutralizer out of B2-05.`,
      ],
      tacticalClues: [],
    },

    // =========================================================================
    // AUDIO TAPES (10 FILES: 24 - 30, 38 - 40 — Walk-and-Listen Enabled, ZERO hyphens/dashes!)
    // =========================================================================
    {
      id: 'lore_24_daniel_vance',
      fileNumber: 24,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'AUDIO_LOGS',
      roomId: 'greenhouse',
      mastheadOrHeader: 'MICRO CASSETTE // WALK & LISTEN',
      title: '24 Cpl. Daniel Vance’s Tape',
      dateCode: '14:10 PM // GREENHOUSE',
      locationLabel: '1F-05 GREENHOUSE',
      author: 'CPL. DANIEL VANCE',
      encryptionOrEdition: 'AUDIO TAPE 24',
      body: [
        `Corporal Daniel Vance, Sector 4 Security. We held the greenhouse door long enough for the cryo lab team to fall back, but one of those acid spitters caught my shoulder. My radio's shot.`,
        `If Marcus ever gets sent in looking for me—tell Sarah I tried. Don't trust Sterling, don't trust Aegis. Get the defoliant out of here, get down to B2, and don't let them burn this place clean with no witnesses.`,
      ],
      tacticalClues: [],
      voiceReplay: {
        speaker: 'GUARD_MERCER',
        tapeLabel: 'TAPE 24 // CPL DANIEL VANCE',
        durationLabel: '0:24',
        script:
          'Corporal Daniel Vance, Sector Four Security. [beat] We held the greenhouse door long enough for the cryo lab team to fall back, [short] but one of those acid spitters caught my shoulder. [beat] If Marcus comes looking for me, tell Sarah I tried. Do not trust Sterling, and get the proof out before midnight Zero Hour.',
      },
    },
    {
      id: 'lore_25_turret_report',
      fileNumber: 25,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'AUDIO_LOGS',
      roomId: 'f1_quarantine',
      mastheadOrHeader: 'MICRO CASSETTE // WALK & LISTEN',
      title: '25 Spine Checkpoint Tape',
      dateCode: '13:55 PM // SPINE',
      locationLabel: '1F-08 QUARANTINE',
      author: 'SGT. R. REYES',
      encryptionOrEdition: 'AUDIO TAPE 25',
      body: [
        `Spine checkpoint is gone. Half of Alpha Riot Squad turned while we were strapping on plates, and now those things are walking around with polycarbonate shields.`,
        `Shooting straight into their chest just sparks off the plating—you have to circle behind them or put a focused round right into an unarmored knee. If you crack the Triage locker, the Armory Vault down the east hall still has heavy shotguns.`,
      ],
      tacticalClues: [],
      voiceReplay: {
        speaker: 'GUARD_MERCER',
        tapeLabel: 'TAPE 25 // SPINE CHECKPOINT',
        durationLabel: '0:22',
        script:
          'Spine checkpoint is gone. [short] Half of Alpha Riot Squad turned while strapping on plates, and now they are walking around behind polycarbonate shields. [beat] Front shots just spark off the armor. Circle behind them, aim low at the knees, or bring a shotgun out of the Armory.',
      },
    },
    {
      id: 'lore_26_dropped_walkie',
      fileNumber: 26,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'AUDIO_LOGS',
      roomId: 'b1_duct',
      mastheadOrHeader: 'MICRO CASSETTE // WALK & LISTEN',
      title: '26 Duct Recon Recording',
      dateCode: '14:38 PM // B1-02 DUCT',
      locationLabel: 'B1-02 UTILITY DUCT',
      author: 'RECON TEAM TWO',
      encryptionOrEdition: 'AUDIO TAPE 26',
      body: [
        `Something huge with heavy boots is pacing the main B1 hallway—the lights went dead ten minutes ago and we're crawling through the B1-02 service grate instead.`,
        `This duct loops straight from the Decon Airlock to the Darkroom and up to the Generator Hall. Grabbed two spare lithium batteries off the southwest shelf in case the airlock panel needs juice.`,
      ],
      tacticalClues: [],
      voiceReplay: {
        speaker: 'CHIEF_KOWALSKI',
        tapeLabel: 'TAPE 26 // DUCT RECON',
        durationLabel: '0:21',
        script:
          'Something huge with heavy boots is pacing the main B1 hallway. [short] Lights went dead ten minutes ago, so we are moving through the service grate instead. [beat] This duct loops straight from the airlock to the darkroom and generator. Grabbed spare lithium cells off the southwest rack.',
      },
    },
    {
      id: 'lore_27_watchpost_log',
      fileNumber: 27,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'AUDIO_LOGS',
      roomId: 'b1_watchpost',
      mastheadOrHeader: 'MICRO CASSETTE // WALK & LISTEN',
      title: '27 Watchpost Desk Cassette',
      dateCode: '15:02 PM // B1-09',
      locationLabel: 'B1-09 WATCHPOST',
      author: 'OFFICER K. CHEN',
      encryptionOrEdition: 'AUDIO TAPE 27',
      body: [
        `Watchpost B1-09 logging off. Whoever reaches this desk next, check the biometric locker in the northeast corner—we stashed a compact SMG inside, plus a riot shotgun leaning by the south wall.`,
        `Don't walk blind into B1-12 Operating Theater. Grab the flashbangs and stun cells off the B1-13 surgical prep cart first, because Thorne isn't letting anybody cross that theater.`,
      ],
      tacticalClues: [],
      voiceReplay: {
        speaker: 'GUARD_MERCER',
        tapeLabel: 'TAPE 27 // WATCHPOST DESK',
        durationLabel: '0:22',
        script:
          'Watchpost B1 oh nine logging off. [short] Check the northeast locker for a compact submachine gun and grab the shotgun by the south wall. [beat] Do not walk blind into the Operating Theater. Take flashbangs and stun cells from Surgical Prep first, because Thorne is stalking that room.',
      },
    },
    {
      id: 'lore_28_thorne_words',
      fileNumber: 28,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'AUDIO_LOGS',
      roomId: 'b1_surgical_prep',
      mastheadOrHeader: 'MICRO CASSETTE // WALK & LISTEN',
      title: '28 Julian Thorne’s Final Tape',
      dateCode: '15:24 PM // B1-13 PREP',
      locationLabel: 'B1-13 SURGICAL PREP',
      author: 'DR. JULIAN THORNE',
      encryptionOrEdition: 'AUDIO TAPE 28',
      body: [
        `My hands won't stop shaking. The B2 signal is louder than my own thoughts now. If I trap anyone beside the surgical table next door, don't freeze—you've got maybe ten seconds to blind me with a flashbang or short my neck collar before I tear them apart.`,
        `I couldn't stop Sterling upstairs, so I'm trying to hold the stairs down. Get to B2-13 and freeze the Mother-Strain before midnight.`,
      ],
      tacticalClues: [],
      voiceReplay: {
        speaker: 'ARIS_THORNE',
        tapeLabel: 'TAPE 28 // JULIAN THORNE',
        durationLabel: '0:23',
        script:
          'My hands will not stop shaking. [beat] The signal from B2 is louder than my own thoughts now. [short] If I pin anyone beside that surgical table, you have maybe ten seconds to blind me with a flashbang or short my neck collar. [beat] Get down to B2 thirteen and freeze the Mother Strain before midnight.',
      },
    },
    {
      id: 'lore_29_cryo_tape',
      fileNumber: 29,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'AUDIO_LOGS',
      roomId: 'b2_cryo_vault',
      mastheadOrHeader: 'MICRO CASSETTE // WALK & LISTEN',
      title: '29 Cryo Tech Lin’s Recording',
      dateCode: '16:12 PM // B2-06',
      locationLabel: 'B2-06 CRYO VAULT',
      author: 'S. LIN, CRYO LABS',
      encryptionOrEdition: 'AUDIO TAPE 29',
      body: [
        `Cold vault B2-06 is locked down at minus forty. Left full bio-gel, stun cells, and heavy .44 rounds in the outer lockers before the crawlers pushed in from the aqueduct.`,
        `If you're trying to reach the Reactor Control Bridge, push north through B2-08 and B2-09—just watch the ventilation bay, there's a dead corporal frozen against the south bulkhead.`,
      ],
      tacticalClues: [],
      voiceReplay: {
        speaker: 'CHIEF_KOWALSKI',
        tapeLabel: 'TAPE 29 // CRYO VAULT',
        durationLabel: '0:21',
        script:
          'Cold vault B2 oh six is locked down at minus forty. [short] Left full bio gel, stun cells, and heavy magnum rounds in the outer lockers before the crawlers pushed in. [beat] Push north through the ventilation and incubation bays to reach the Control Bridge.',
      },
    },
    {
      id: 'lore_30_aegis_blackbox',
      fileNumber: 30,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'AUDIO_LOGS',
      roomId: 'b2_coolant_tower',
      mastheadOrHeader: 'BLACK BOX // WALK & LISTEN',
      title: '30 Freight Shaft Black Box',
      dateCode: '17:05 PM // B2-14',
      locationLabel: 'B2-14 COOLANT TOWER',
      author: 'AEGIS BLACK BOX',
      encryptionOrEdition: 'AUDIO TAPE 30',
      body: [
        `Automated shaft recorder, B2-14. Coolant reserves at 14%. Telemetry indicates any neutralized specimen ascending freight platform B2-15 suffers rapid cryogenic carapace fracture under atmospheric shift.`,
        `Platform emergency countermeasures: four high-voltage corner shock pylons and one ceiling-mounted magnetic railgun clamp slated to release once lift power peaks.`,
      ],
      tacticalClues: [],
      voiceReplay: {
        speaker: 'FACILITY_AI',
        tapeLabel: 'TAPE 30 // BLACK BOX',
        durationLabel: '0:24',
        script:
          'Automated shaft recorder, B2 fourteen. [short] Telemetry indicates any neutralized specimen ascending freight platform B2 fifteen suffers rapid cryogenic carapace fracture. [beat] Platform emergency countermeasures include four corner shock pylons and one ceiling magnetic railgun.',
      },
    },
    {
      id: 'lore_38_flooded_patrol_tape',
      fileNumber: 38,
      minDifficulty: 'standard',
      tierBadge: 'BASE',
      category: 'AUDIO_LOGS',
      roomId: 'b1_flooded_corridor',
      mastheadOrHeader: 'MICRO CASSETTE // WALK & LISTEN',
      title: '38 Flooded Wing Patrol Tape',
      dateCode: '14:52 PM // B1-11',
      locationLabel: 'B1-11 FLOODED CORRIDOR',
      author: 'OFC. T. BROOKS',
      encryptionOrEdition: 'AUDIO TAPE 38',
      body: [
        `Brooks, sub-level patrol. Main cooling pipe split right down the middle of B1-11, and now there's six inches of cold water across the floor. Every single step splashes loud enough for those blind crawlers to zero in from fifty feet.`,
        `Kowalski said the cast-iron sump wheel in B1-08 Pump Bay still drains this whole corridor dry if somebody makes it back west alive.`,
      ],
      tacticalClues: [],
      voiceReplay: {
        speaker: 'GUARD_MERCER',
        tapeLabel: 'TAPE 38 // FLOODED WING',
        durationLabel: '0:20',
        script:
          'Brooks, sub level patrol. [short] Main pipe split down the middle of B1 eleven, leaving six inches of water across the tiles. [beat] Every splash pulls blind crawlers from fifty feet away. Turn the sump wheel in B1 oh eight Pump Bay to drain this hall dry.',
      },
    },
    {
      id: 'lore_39_daniel_final_tape',
      fileNumber: 39,
      minDifficulty: 'standard',
      tierBadge: 'CLASSIFIED',
      category: 'AUDIO_LOGS',
      roomId: 'b2_ventilation_bay',
      mastheadOrHeader: 'SUIT BLACK BOX // WALK & LISTEN',
      title: '39 Cpl. Daniel Vance’s Last Stand',
      dateCode: '15:48 PM // B2-08 ANNEX',
      locationLabel: 'B2-08 VENTILATION BAY',
      author: 'CPL. DANIEL VANCE',
      encryptionOrEdition: 'AUDIO TAPE 39',
      body: [
        `Suit black box loop, Corporal Daniel Vance. Made it down to B2-08 ahead of the lab staff, and the exhaust turbines are blowing minus twenty across the deck. My arm's numb, can't feel my fingers anymore.`,
        `I'm dropping the emergency bulkhead override on my side so nothing behind me gets through to the lift. Marcus... if you ever pull my locket off this rig, tell Sarah and Lily I didn't run.`,
      ],
      tacticalClues: [],
      voiceReplay: {
        speaker: 'GUARD_MERCER',
        tapeLabel: 'TAPE 39 // DANIEL LAST STAND',
        durationLabel: '0:23',
        script:
          'Corporal Daniel Vance, suit black box loop. [beat] Made it to B2 oh eight ahead of the lab crew, and these exhaust turbines are blowing minus twenty. [short] Locking the bulkhead from my side so nothing gets past me to the lift. [beat] Tell Sarah and Lily I did not run.',
      },
    },
    {
      id: 'lore_40_heliport_dispatch_tape',
      fileNumber: 40,
      minDifficulty: 'standard',
      tierBadge: 'SITE 10',
      category: 'AUDIO_LOGS',
      roomId: 'b2_elevator',
      mastheadOrHeader: 'SURFACE RELAY // WALK & LISTEN',
      title: '40 Heliport Abandonment Dispatch',
      dateCode: '12:18 PM // B2-15 LIFT',
      locationLabel: 'B2-15 FREIGHT ELEVATOR',
      author: 'ROTOR-02 SURFACE DISPATCH',
      encryptionOrEdition: 'AUDIO TAPE 40',
      body: [
        `Rotor Two lifting off Coastal Pad Alpha. Board flight control just locked freight shaft B2-15 at subsurface depth and refused hoist clearance for everyone still below 1F.`,
        `Automated thermite scrub is counting down to midnight. If anyone actually rides that open freight platform back up through the foundry roof, whatever rode up behind you is going to break right through the deck.`,
      ],
      tacticalClues: [],
      voiceReplay: {
        speaker: 'FACILITY_AI',
        tapeLabel: 'TAPE 40 // HELIPORT DISPATCH',
        durationLabel: '0:22',
        script:
          'Rotor Two lifting off Coastal Pad Alpha. [short] Board flight control locked freight shaft B2 fifteen and refused hoist clearance for all staff below ground. [beat] Automated thermal purge is counting down to midnight. Clear the open freight deck before reaching the surface.',
      },
    },
  ];

  // Strictly strip hyphens/dashes ONLY from spoken voiceReplay scripts & duration labels
  return rawEntries.map((entry) => ({
    ...entry,
    tacticalClues: [],
    voiceReplay: entry.voiceReplay
      ? {
          ...entry.voiceReplay,
          tapeLabel: cleanPlainNoHyphen(entry.voiceReplay.tapeLabel),
          durationLabel: cleanPlainNoHyphen(entry.voiceReplay.durationLabel),
          script: cleanPlainNoHyphen(entry.voiceReplay.script),
        }
      : undefined,
  }));
}
