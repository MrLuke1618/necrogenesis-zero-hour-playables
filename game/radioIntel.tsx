import {Activity, Volume2, X} from 'lucide-react';
import React, {useEffect, useRef} from 'react';
import {
  ASSET_URLS,
  getZeroHourStartClock,
  sanitizeDialogueAndHudText,
} from '../constants';
import {getCachedCharacterAsset} from '../src/assets/characterSprites';
import {gameAudio} from '../utils/helper';
import {DIFFICULTY_SPECS} from './difficulty';
import {
  formatLocalizedWindowDuration,
  getLocaleNarrativePack,
} from './i18n/narrativeRegistry';
import {localizationDirector} from './localizationDirector';
import {cleanPlainNoHyphen} from './loreArchive';
import {SeededPuzzleConfig} from './puzzleEngine';
import {DifficultyId, OperativeId, OverlordRadioIntelId, RoomId} from './types';
import {stripTacticalColorMarkup} from './voiceDirector';

/**
 * Exact Tactical Clue Highlighting Palette (Prompt Spec)
 */
export const TACTICAL_CLUE_COLORS = {
  cyan: '#2EC4B6', // Puzzle steps, calibration rules, and codes
  amber: '#FFB703', // Hazards, enemy behaviors, and weakpoints
  crimson: '#E63946', // Key items and primary progression goals
  violet: '#B5179E', // NG+ cryptic Joke Ending breadcrumbs (NG+ only!)
} as const;

export type TacticalSegmentTone =
  | 'plain'
  | 'cyan'
  | 'amber'
  | 'crimson'
  | 'violet';

export interface TacticalRichSegment {
  tone: TacticalSegmentTone;
  text: string;
}

const CLUE_TOKEN_REGEX = /\{(cyan|amber|crimson|violet):([^{}]+)\}/gi;

/**
 * Parses inline `{cyan:...}`, `{amber:...}`, `{crimson:...}`, `{violet:...}` tokens
 * into structured segments for zero-HTML-injection React rendering.
 */
export function parseTacticalSegments(raw: string): TacticalRichSegment[] {
  if (!raw) return [];
  const cleaned = sanitizeDialogueAndHudText(
    raw.replace(/\[(?:short|beat|long)\]/gi, ''),
  );
  const segments: TacticalRichSegment[] = [];
  let lastIndex = 0;

  CLUE_TOKEN_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null = null;
  while ((match = CLUE_TOKEN_REGEX.exec(cleaned)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        tone: 'plain',
        text: cleaned.slice(lastIndex, match.index),
      });
    }
    const tone = match[1].toLowerCase() as Exclude<TacticalSegmentTone, 'plain'>;
    segments.push({
      tone,
      text: match[2],
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < cleaned.length) {
    segments.push({
      tone: 'plain',
      text: cleaned.slice(lastIndex),
    });
  }

  return segments;
}

export function stripAllTacticalTags(raw: string): string {
  return sanitizeDialogueAndHudText(
    stripTacticalColorMarkup(raw)
      .replace(/\[(?:short|beat|long)\]/gi, '')
      .replace(/\s+/g, ' ')
      .trim(),
  );
}

const TONE_BG_MAP: Record<Exclude<TacticalSegmentTone, 'plain'>, string> = {
  cyan: 'rgba(46, 196, 182, 0.14)',
  amber: 'rgba(255, 183, 3, 0.14)',
  crimson: 'rgba(230, 57, 70, 0.16)',
  violet: 'rgba(181, 23, 158, 0.20)',
};

const TONE_BORDER_MAP: Record<Exclude<TacticalSegmentTone, 'plain'>, string> = {
  cyan: 'rgba(46, 196, 182, 0.45)',
  amber: 'rgba(255, 183, 3, 0.45)',
  crimson: 'rgba(230, 57, 70, 0.50)',
  violet: 'rgba(181, 23, 158, 0.60)',
};

export const RichTacticalText: React.FC<{
  text: string;
  className?: string;
}> = ({text, className}) => {
  const segments = parseTacticalSegments(text);
  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.tone === 'plain') {
          return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
        }
        const hex = TACTICAL_CLUE_COLORS[seg.tone];
        const useInlineBlock = seg.text.length <= 24;
        return (
          <strong
            key={idx}
            className="font-bold rounded-[3px]"
            style={{
              display: useInlineBlock ? 'inline-block' : 'inline',
              padding: '0 3px',
              margin: '0 5px',
              color: hex,
              backgroundColor: TONE_BG_MAP[seg.tone],
              borderBottom: `1px solid ${TONE_BORDER_MAP[seg.tone]}`,
              textShadow: `0 0 8px ${hex}33`,
              boxDecorationBreak: 'clone',
              WebkitBoxDecorationBreak: 'clone',
            }}>
            {seg.text}
          </strong>
        );
      })}
    </span>
  );
};

export const LiveAudioWaveformBar: React.FC<{
  isSpeaking: boolean;
  barCount?: number;
  heightPx?: number;
  accentColor?: string;
  className?: string;
}> = ({
  isSpeaking,
  barCount = 14,
  heightPx = 14,
  accentColor = '#2EC4B6',
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const speakingRef = useRef(isSpeaking);
  speakingRef.current = isSpeaking;

  useEffect(() => {
    let raf = 0;
    const render = (now: number) => {
      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const w = cvs.width;
        const h = cvs.height;
        const t = now / 1000;
        const active = speakingRef.current;

        ctx.clearRect(0, 0, w, h);

        const gap = 2;
        const totalGap = gap * (barCount - 1);
        const barW = Math.max(2, (w - totalGap) / barCount);

        for (let i = 0; i < barCount; i++) {
          const norm = barCount > 1 ? i / (barCount - 1) : 0.5;
          const centerEnvelope = 1 - Math.abs(norm - 0.5) * 1.15;
          const wave = active
            ? 0.24 +
              Math.max(
                0,
                centerEnvelope *
                  (0.45 +
                    0.35 * Math.sin(t * 17.5 + i * 1.1) +
                    0.28 * Math.cos(t * 26.0 - i * 0.85)),
              )
            : 0.14 + 0.06 * Math.sin(t * 3.2 + i * 0.7);

          const clamped = Math.max(0.14, Math.min(0.98, wave));
          const bh = Math.max(2, Math.round(h * clamped));
          const bx = i * (barW + gap);
          const by = Math.round((h - bh) / 2);

          ctx.fillStyle = active
            ? clamped > 0.78
              ? '#FFF3B0'
              : accentColor
            : 'rgba(100, 116, 139, 0.55)';
          ctx.fillRect(bx, by, barW, bh);
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [barCount, accentColor]);

  return (
    <canvas
      ref={canvasRef}
      width={barCount * 6}
      height={heightPx * 2}
      style={{height: `${heightPx}px`}}
      className={`w-full block pointer-events-none select-none ${className}`}
      aria-hidden="true"
    />
  );
};

export const OperatorPortraitBezel: React.FC<{
  sizePx?: number;
  isSpeaking: boolean;
  isActive?: boolean;
  showWaveformInside?: boolean;
  accentColor?: string;
  className?: string;
}> = ({
  sizePx = 72,
  isSpeaking,
  isActive = true,
  showWaveformInside = true,
  accentColor = '#22D3EE',
  className = '',
}) => {
  getCachedCharacterAsset(ASSET_URLS.operator_radio_portrait);

  return (
    <div
      className={`relative shrink-0 aspect-square overflow-hidden rounded bg-[#050B11] select-none ${className}`}
      style={{
        width: `${sizePx}px`,
        height: `${sizePx}px`,
        aspectRatio: '1 / 1',
        border: isActive
          ? `1.75px solid ${accentColor}`
          : '1px solid rgba(34, 211, 238, 0.45)',
        boxShadow:
          isActive && isSpeaking
            ? `0 0 14px ${accentColor}55`
            : isActive
              ? `0 0 8px ${accentColor}26`
              : 'none',
      }}>
      <img
        src={ASSET_URLS.operator_radio_portrait}
        alt="Overlord Hale"
        className="w-full h-full object-contain block pointer-events-none select-none"
        style={{
          imageRendering: 'pixelated',
        }}
      />

      <span
        className="absolute top-0.5 right-0.5 px-1 py-[1px] rounded bg-[#04080E]/85 border border-[#22D3EE]/55 text-[7px] leading-none font-bold tracking-wider text-[#22D3EE] pointer-events-none"
        style={{fontFamily: "'JetBrains Mono', monospace"}}>
        94.8 MHz
      </span>

      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(0,0,0,0.72) 0px, rgba(0,0,0,0.72) 1px, transparent 1px, transparent 3px)',
        }}
      />

      {showWaveformInside && (
        <div className="absolute inset-x-0 bottom-0 bg-[#04080E]/85 border-t border-[#22D3EE]/40 px-1 py-[2px]">
          <LiveAudioWaveformBar
            isSpeaking={isSpeaking}
            barCount={sizePx >= 72 ? 13 : 9}
            heightPx={sizePx >= 72 ? 9 : 7}
            accentColor={accentColor}
          />
        </div>
      )}
    </div>
  );
};

export interface OverlordRadioIntelEntry {
  id: OverlordRadioIntelId;
  txNumber: number;
  code: string;
  milestoneRoom: RoomId;
  floorBadge: '1F' | 'B1' | 'B2' | 'TAC NET';
  title: string;
  frequencyLabel: string;
  voiceScript: string;
  bannerSummary: string;
  bullets: {
    category: 'PUZZLE' | 'HAZARD' | 'OBJECTIVE' | 'NG_PLUS';
    colorHex: string;
    label: string;
    richLine: string;
  }[];
}

export const ALL_RADIO_INTEL_IDS: OverlordRadioIntelId[] = [
  'intel_01_deployment',
  'intel_02_atrium',
  'intel_07_quarantine_armory',
  'intel_03_b1_containment',
  'intel_08_b1_power_morgue',
  'intel_04_bio_warden',
  'intel_09_b1_theater',
  'intel_05_b2_cryo',
  'intel_10_b2_aqueduct',
  'intel_06_aegis_core',
  'intel_11_final_30m',
  'intel_12_freight_climax',
];

/**
 * Generates plain-English shortwave Intro Cutscene scripts for OVERLORD 01 // CMDR. HALE (94.8 MHz)
 * with strictly ZERO hyphens, em-dashes, or en-dashes.
 */
export function buildIntroCutsceneScripts(opts: {
  operativeId: OperativeId;
  difficulty: DifficultyId;
  ngPlusActive: boolean;
}): {
  introPrompt: string;
  breachFollowup: string;
  extractionFollowup: string;
} {
  const {operativeId, difficulty} = opts;
  const isElena = operativeId === 'elena';
  const vanceStartClock = getZeroHourStartClock(difficulty, 'vance');
  const elenaStartClock = getZeroHourStartClock(difficulty, 'elena');
  const windowHrs = DIFFICULTY_SPECS[difficulty].zeroHourWindowHours;
  const locPack = getLocaleNarrativePack(localizationDirector.getLocale());
  if (locPack) {
    const locScripts = locPack.getIntroCutsceneScripts({
      operativeId,
      vanceStartClock,
      elenaStartClock,
      windowHrs,
    });
    return {
      introPrompt: cleanPlainNoHyphen(locScripts.introPrompt),
      breachFollowup: cleanPlainNoHyphen(locScripts.breachFollowup),
      extractionFollowup: cleanPlainNoHyphen(locScripts.extractionFollowup),
    };
  }
  const elenaWindowHoursMinus1 = Math.max(1, windowHrs - 1);
  const elenaWindowText =
    elenaWindowHoursMinus1 === 1
      ? '1 hour 45 minutes'
      : `${elenaWindowHoursMinus1} hours 45 minutes`;

  if (isElena) {
    return {
      introPrompt: cleanPlainNoHyphen(
        `Unknown carrier on 94.8 megahertz, identify yourself! [short] Outer sea wall gates tripped at {cyan:${vanceStartClock}} when Recon 01 breached the south wall. [beat] Clock reads {cyan:${elenaStartClock}}, leaving {amber:${elenaWindowText}} until {crimson:00:00:00 Zero Hour}. [short] Telemetry pings that guard headset inside {cyan:1F 05 West Greenhouse}: who is transmitting?`,
      ),
      breachFollowup: cleanPlainNoHyphen(
        `Copy that, Doctor Rostova, Overlord One offshore. [short] One point man breached fifteen minutes ahead of you, so stay alert in the cold. [beat] Push toward the {crimson:Main Atrium} and find a shaft down to the lower decks before midnight.`,
      ),
      extractionFollowup: cleanPlainNoHyphen(
        `The automated sea wall locked tight, Doctor Rostova. Your only open exit is the {crimson:Freight Shaft} at the bottom of {cyan:The Cradle}. [short] An outside contractor breached the south gate fifteen minutes ahead of you, so watch your corners. Work toward the {crimson:Main Atrium} before {crimson:00:00:00 Zero Hour}!`,
      ),
    };
  }

  return {
    introPrompt: cleanPlainNoHyphen(
      `Recon 01 Vance, this is {cyan:Overlord One Commander Hale} on 94.8 MHz from the offshore relay boat. [short] Storm surge tripped the automated sea wall gates at {cyan:${vanceStartClock}}, leaving {amber:${windowHrs} real hours} until {crimson:00:00:00 Zero Hour}. [beat] I read your beacon at {crimson:1F 01 South Gate}: confirm your status!`,
    ),
    breachFollowup: cleanPlainNoHyphen(
      `Solid copy, Vance. [short] Keep moving inward, sweep the reception wing, and stay off the open catwalks. [beat] Below Floor 1F every facility camera is dead, so keep your head on a swivel and watch your noise in the dark.`,
    ),
    extractionFollowup: cleanPlainNoHyphen(
      `Automated sea wall gates are locked tight, Vance, so your only way off this island is the deep {crimson:Freight Shaft} before {crimson:00:00:00 Zero Hour}. [short] Keep moving inward through Floor 1F and find a route down into Sub Level B1!`,
    ),
  };
}

/**
 * Builds all 12 Plain-English OVERLORD ONE // CMDR. R. HALE (`TX 01` .. `TX 12` on `94.8 MHz`)
 * offshore relay briefings (ZERO 4th-wall tutorials, ZERO hyphens / em-dashes / en-dashes!).
 */
export function buildOverlordRadioIntelDossier(opts: {
  operativeId: OperativeId;
  difficulty: DifficultyId;
  puzzleConfig: SeededPuzzleConfig;
  ngPlusActive: boolean;
}): OverlordRadioIntelEntry[] {
  const {operativeId, difficulty} = opts;
  const isElena = operativeId === 'elena';
  const isNightmare = difficulty === 'nightmare';
  const diffSpec = DIFFICULTY_SPECS[difficulty];
  const diffLabel = diffSpec.shortBadge;
  const callsign = isElena ? 'Doctor Rostova' : 'Vance';
  const collarStunTxt = Number.isInteger(diffSpec.wardenCollarStunSec)
    ? `${diffSpec.wardenCollarStunSec}`
    : diffSpec.wardenCollarStunSec.toFixed(1);
  const siegeSecTxt = `${diffSpec.reactorSiegeDurationSec}`;
  const activeStartClock = getZeroHourStartClock(difficulty, operativeId);
  const elenaHoursLeft = Math.max(1, diffSpec.zeroHourWindowHours - 1);
  const activeWindowTxt = isElena
    ? `${elenaHoursLeft} hours 45 minutes`
    : `${diffSpec.zeroHourWindowHours} hours`;

  const rawList: OverlordRadioIntelEntry[] = [
    // TX 01: DEPLOYMENT (1F 01 / 1F 05)
    {
      id: 'intel_01_deployment',
      txNumber: 1,
      code: isElena ? 'TX 01 • 1F 05 GREENHOUSE' : 'TX 01 • 1F 01 FRONT GATE',
      milestoneRoom: isElena ? 'greenhouse' : 'reception',
      floorBadge: '1F',
      title: `TX 01 Sea Wall Lockdown Contact [${diffLabel}]`,
      frequencyLabel: '94.8 MHz • OVERLORD ONE OFFSHORE RELAY',
      voiceScript: isElena
        ? `Copy a live distress carrier on ninety four point eight out of the West Greenhouse, ${callsign}. [short] Clock reads {cyan:${activeStartClock}}, fifteen minutes past sea wall lockdown, leaving {amber:${activeWindowTxt}} before the thermal failsafe glasses {crimson:The Cradle} at {crimson:00:00:00 midnight}. [beat] Get clear of the ruptured frost lines, keep moving inward, and push for the {crimson:B2 15 Freight Elevator}.`
        : `Overlord One on ninety four point eight, Vance. [short] Storm surge just tripped the automated sea wall gates behind you at {cyan:${activeStartClock}}. [beat] You have {amber:${activeWindowTxt}} until {crimson:00:00:00 midnight} before the thermal failsafe glasses the entire island. Keep moving inward and stay off the open catwalks.`,
      bannerSummary: isElena
        ? `Cmdr. Hale (TX 01): Sea wall locked past {cyan:${activeStartClock}}! Clear {cyan:1F 05} frost lines and reach {crimson:B2 15} before {crimson:00:00:00}.`
        : `Cmdr. Hale (TX 01): Sea wall gates tripped! Reach {crimson:B2 15 Freight Shaft} before {crimson:00:00:00} thermal failsafe.`,
      bullets: [
        {
          category: 'OBJECTIVE',
          colorHex: TACTICAL_CLUE_COLORS.crimson,
          label: 'MIDNIGHT THERMAL FAILSAFE',
          richLine: `Thermal failsafe fires at {crimson:00:00:00 midnight} so reach {crimson:B2 15 Freight Elevator} before the island glasses.`,
        },
        {
          category: 'HAZARD',
          colorHex: TACTICAL_CLUE_COLORS.amber,
          label: 'STORM PERIMETER LOCKDOWN',
          richLine: `Automated sea wall gates are sealed shut; push inward and avoid exposed {amber:catwalks}.`,
        },
      ],
    },

    // TX 02: 1F 04 MAIN ATRIUM
    {
      id: 'intel_02_atrium',
      txNumber: 2,
      code: 'TX 02 • 1F 04 ATRIUM HUB',
      milestoneRoom: 'atrium',
      floorBadge: '1F',
      title: `TX 02 Atrium Three Emblem Lift [${diffLabel}]`,
      frequencyLabel: '94.8 MHz • OVERLORD ONE OFFSHORE RELAY',
      voiceScript: isElena
        ? `Your beacon just entered {cyan:1F 04 Main Atrium}, ${callsign}. [short] Hoist telemetry shows the north {crimson:B1 Service Lift} cage is already down on Sub Level B1, locked out by the {cyan:Three Emblem Pedestal}. [beat] Recover the {crimson:Sun, Moon, and Star Emblems} from {crimson:1F 03 Tool Shed, 1F 07 Cold Pharmacy, and 1F 09 Director Study} to override the interlock and recall the cage.`
        : `Your beacon just entered {cyan:1F 04 Main Atrium}, ${callsign}. [short] Facility schematics show the north {crimson:B1 Service Lift} is clamped by the {cyan:Three Emblem Pedestal}. [beat] Recover the {crimson:Sun, Moon, and Star Emblems} from {crimson:1F 03 Tool Shed, 1F 07 Cold Pharmacy, and 1F 09 Director Study} to release the hoist clamps.`,
      bannerSummary: isElena
        ? `Cmdr. Hale (TX 02): Seat {crimson:Sun, Moon, and Star Emblems} in {cyan:1F 04 Pedestal} to recall {crimson:B1 Lift} back to 1F.`
        : `Cmdr. Hale (TX 02): Seat {crimson:Sun, Moon, and Star Emblems} from {cyan:1F 03, 1F 07, and 1F 09} in {cyan:1F 04 Pedestal}.`,
      bullets: [
        {
          category: 'PUZZLE',
          colorHex: TACTICAL_CLUE_COLORS.cyan,
          label: 'ATRIUM INTERLOCK PEDESTAL',
          richLine: isElena
            ? `Seat all three {crimson:Founder Emblems} into {cyan:1F 04 Pedestal} to recall the {crimson:B1 Lift} from Sub Level B1.`
            : `Seat each {crimson:Founder Emblem} into the {cyan:1F 04 Pedestal} to release the north shaft clamps.`,
        },
        {
          category: 'OBJECTIVE',
          colorHex: TACTICAL_CLUE_COLORS.crimson,
          label: 'UPPER WING SECTORS',
          richLine: `Sweep {crimson:1F 03 Tool Shed, 1F 07 Cold Pharmacy, and 1F 09 Study} to unseal {crimson:B1 Lift}.`,
        },
      ],
    },

    // TX 03: 1F QUARANTINE SPINE & ARMORY VAULT
    {
      id: 'intel_07_quarantine_armory',
      txNumber: 3,
      code: 'TX 03 • 1F QUARANTINE SPINE',
      milestoneRoom: 'medical',
      floorBadge: '1F',
      title: `TX 03 Triage Cipher and Armory Vault [${diffLabel}]`,
      frequencyLabel: '94.8 MHz • OVERLORD ONE OFFSHORE RELAY',
      voiceScript: `Reading your carrier inside the {cyan:Floor 1F Quarantine Wing}, ${callsign}. [short] The northeast {cyan:1F 06 Triage Locker} holds reserve gear and the vault cipher for {crimson:1F 11 Armory}. [beat] Keep an eye on {cyan:1F 10 Security Ops} feeds, and do not waste lead on the front plates of {amber:Armored Riot Husks}.`,
      bannerSummary: `Cmdr. Hale (TX 03): Pull cipher in {cyan:1F 06} to open {crimson:1F 11 Armory}, and avoid {amber:Riot Husk front plates}.`,
      bullets: [
        {
          category: 'OBJECTIVE',
          colorHex: TACTICAL_CLUE_COLORS.crimson,
          label: 'ARMORY VAULT ACCESS',
          richLine: `Decrypt {cyan:1F 06 Triage Locker} to unseal {crimson:1F 11 Armory Vault} and its return corridor.`,
        },
        {
          category: 'HAZARD',
          colorHex: TACTICAL_CLUE_COLORS.amber,
          label: 'BALLISTIC SHIELD HOSTS',
          richLine: `{amber:Heavy Riot Husks} deflect frontal rounds off their steel plates; flank behind them.`,
        },
      ],
    },

    // TX 04: B1 01 CONTAINMENT AIRLOCK
    {
      id: 'intel_03_b1_containment',
      txNumber: 4,
      code: 'TX 04 • B1 01 BLIND RELAY',
      milestoneRoom: 'b1_airlock',
      floorBadge: 'B1',
      title: `TX 04 Sub Level B1 Airlock Alert [${diffLabel}]`,
      frequencyLabel: '94.8 MHz • DEGRADED MARINE SIGNAL',
      voiceScript: `You reached {cyan:Sub Level B1}, ${callsign}, where {amber:every facility camera is dead}. [short] Seismic scopes just flagged a survivor trapped inside {crimson:B1 01 Decon Airlock} as chamber oxygen drops! [beat] Route power from the {crimson:400A Fuse in B1 07 Generator} or a {cyan:Lithium Battery in B1 02 Duct} right next door.`,
      bannerSummary: `Cmdr. Hale (TX 04): Unseal {crimson:B1 01 Airlock} using {crimson:B1 07 400A Fuse} or {cyan:B1 02 Lithium Battery}.`,
      bullets: [
        {
          category: 'OBJECTIVE',
          colorHex: TACTICAL_CLUE_COLORS.crimson,
          label: 'DECON AIRLOCK BREACH',
          richLine: `Unseal {crimson:B1 01 Airlock} with {crimson:B1 07 400A Fuse} or {cyan:B1 02 Battery} (${diffSpec.airlockWaveSec}s hold).`,
        },
        {
          category: 'PUZZLE',
          colorHex: TACTICAL_CLUE_COLORS.cyan,
          label: 'DARKROOM SANCTUARY',
          richLine: `{crimson:B1 03 Photographic Darkroom} north of B1 01 remains sealed against hostiles.`,
        },
      ],
    },

    // TX 05: B1 04 / B1 07 POWER & CRYO KEYCARD
    {
      id: 'intel_08_b1_power_morgue',
      txNumber: 5,
      code: 'TX 05 • B1 04 FREIGHT LOCK',
      milestoneRoom: 'b1_freight_lobby',
      floorBadge: 'B1',
      title: `TX 05 Generator Power and Cryo Card [${diffLabel}]`,
      frequencyLabel: '94.8 MHz • DEGRADED MARINE SIGNAL',
      voiceScript: isNightmare
        ? `Blueprints show the {crimson:B1 04 Freight Lift to B2} requires two locks cleared, ${callsign}. [short] Restore {cyan:480V Power in B1 07 Generator Hall}, and develop the {crimson:B1 06 Morgue Film Roll} in {cyan:B1 03 Darkroom} to reach the {crimson:Cryo Keycard in B1 10 Vault}. [beat] Watch the {amber:Red Steam Valves in B1 07} if Goliath corners you.`
        : `Blueprints show the {crimson:B1 04 Freight Lift to B2} requires two locks cleared, ${callsign}. [short] Restore {cyan:480V Power in B1 07 Generator Hall}, and recover the {crimson:Cryo Keycard in B1 05 Autopsy Lab}. [beat] Bleed the {amber:Red Steam Valves in B1 07} around Goliath, and check {cyan:B1 03} film for the {crimson:.44 Magnum} vault code.`,
      bannerSummary: isNightmare
        ? `Cmdr. Hale (TX 05): {crimson:B2 Lift} needs {cyan:B1 07 Power} plus {crimson:B1 10 Cryo Card} via {cyan:B1 03 Film Bath}.`
        : `Cmdr. Hale (TX 05): {crimson:B2 Lift} needs {cyan:B1 07 Power} plus {crimson:B1 05 Cryo Card}. Use {amber:Steam Valves} on Goliath.`,
      bullets: [
        {
          category: 'OBJECTIVE',
          colorHex: TACTICAL_CLUE_COLORS.crimson,
          label: 'DUAL B2 LIFT INTERLOCK',
          richLine: isNightmare
            ? `Unseal {crimson:B1 04 B2 Lift} with {cyan:B1 07 480V Power} and {crimson:B1 10 Safe Cryo Keycard}.`
            : `Unseal {crimson:B1 04 B2 Lift} with {cyan:B1 07 480V Power} and {crimson:B1 05 Autopsy Cryo Keycard}.`,
        },
        {
          category: 'HAZARD',
          colorHex: TACTICAL_CLUE_COLORS.amber,
          label: 'TURBINE HALL STEAM VALVES',
          richLine: `Bleed {amber:Red Steam Valves} inside {cyan:B1 07} to stagger Subject 04 Goliath.`,
        },
      ],
    },

    // TX 06: BIO WARDEN SEISMIC & NECK COLLAR ALERT
    {
      id: 'intel_04_bio_warden',
      txNumber: 6,
      code: 'TX 06 • SEISMIC STALKER ALERT',
      milestoneRoom: 'b1_watchpost',
      floorBadge: 'TAC NET',
      title: 'TX 06 Bio Warden Neural Collar Warning',
      frequencyLabel: '94.8 MHz • PRIORITY SEISMIC BURST',
      voiceScript: `Priority seismic spike on ninety four point eight, ${callsign}: {amber:heavy bootsteps} are sweeping Sub Level B1! [short] {amber:Stop trading body shots}, that {amber:Bio Warden} seals normal bullet wounds on impact. [beat] Overload his {cyan:neural shock collar} for a {cyan:${collarStunTxt} second stagger}, or kill your light behind cover and break line of sight.`,
      bannerSummary: `Cmdr. Hale (TX 06): {amber:Bio Warden heals body shots}! Overload {cyan:Neck Collar (${collarStunTxt}s)} or shelter in {crimson:B1 03 Darkroom}.`,
      bullets: [
        {
          category: 'HAZARD',
          colorHex: TACTICAL_CLUE_COLORS.amber,
          label: 'COLLAR OVERLOAD WINDOW',
          richLine: `Arc or focus {amber:Bio Warden neck collar} to stun him for {cyan:${collarStunTxt} seconds}.`,
        },
        {
          category: 'PUZZLE',
          colorHex: TACTICAL_CLUE_COLORS.cyan,
          label: 'OPTIC SILENCE AND COVER',
          richLine: `Cut your beam behind cover to break sight, or pull back into {crimson:B1 03 Darkroom}.`,
        },
      ],
    },

    // TX 07: B1 11 FLOODED CORRIDOR & B1 12 SURGICAL THEATER
    {
      id: 'intel_09_b1_theater',
      txNumber: 7,
      code: 'TX 07 • B1 EAST SURGICAL WING',
      milestoneRoom: 'b1_flooded_corridor',
      floorBadge: 'B1',
      title: `TX 07 Flooded Hall and Surgical Wing [${diffLabel}]`,
      frequencyLabel: '94.8 MHz • SUB LEVEL ACOUSTIC ALERT',
      voiceScript: `Watch your footing in the east surgical wing, ${callsign}. [short] Standing water in {amber:B1 11 Corridor} echoes like thunder unless you spin the {cyan:Drainage Valve Wheel in B1 08 Pump Bay}. [beat] Pull {cyan:flashbangs and stun gear} from {cyan:B1 13 Prep} before breaching {crimson:B1 12 Operating Theater} if you want to pull your partner clear of the {amber:Bio Warden}.`,
      bannerSummary: `Cmdr. Hale (TX 07): Drain {amber:B1 11 water} at {cyan:B1 08}, and check {cyan:B1 13} stun gear before {crimson:B1 12 Theater}.`,
      bullets: [
        {
          category: 'PUZZLE',
          colorHex: TACTICAL_CLUE_COLORS.cyan,
          label: 'SUMP VALVE DRAINAGE',
          richLine: `Turn the {cyan:B1 08 Drainage Wheel} to silence loud water splashes in {amber:B1 11 Corridor}.`,
        },
        {
          category: 'OBJECTIVE',
          colorHex: TACTICAL_CLUE_COLORS.crimson,
          label: 'OPERATING THEATER INTERVENTION',
          richLine: `Deploy {cyan:B1 13 Flashbangs or Stun Cells} inside 10s in {crimson:B1 12} to keep your partner uninjured.`,
        },
      ],
    },

    // TX 08: B2 01 FREIGHT LANDING
    {
      id: 'intel_05_b2_cryo',
      txNumber: 8,
      code: 'TX 08 • B2 01 DEEP BEDROCK',
      milestoneRoom: 'b2_freight_landing',
      floorBadge: 'B2',
      title: `TX 08 Sub Level B2 Arrival Briefing [${diffLabel}]`,
      frequencyLabel: '94.8 MHz • DEEP BEDROCK STATIC',
      voiceScript: `Barely copying your carrier through deep bedrock at {cyan:B2 01 Landing}, ${callsign}. [short] Top off your cells at the east dock, unlatch the {cyan:B2 02 Shortcut Ladder} back to B1 04, and catch your breath in {crimson:B2 03 Maintenance Bunk}. [beat] Pack {amber:Blue Herbs and Antidote Gel} from {cyan:B2 03 and B2 04} before crossing the acid channel.`,
      bannerSummary: `Cmdr. Hale (TX 08): Unlatch {cyan:B2 02 Ladder}, check {crimson:B2 03 Bunk}, and pack {amber:Blue Herbs} from {cyan:B2 04}.`,
      bullets: [
        {
          category: 'PUZZLE',
          colorHex: TACTICAL_CLUE_COLORS.cyan,
          label: 'LADDER SHAFT AND DOCK',
          richLine: `Top off cells at {cyan:B2 01}, open {cyan:B2 02 Ladder} to B1 04, and shelter in {crimson:B2 03 Bunk}.`,
        },
        {
          category: 'HAZARD',
          colorHex: TACTICAL_CLUE_COLORS.amber,
          label: 'ACID AQUEDUCT PREP',
          richLine: `Stock {amber:Blue Herbs and Antidote Gel} in {cyan:B2 03 and B2 04} before cranking B2 07.`,
        },
      ],
    },

    // TX 09: B2 05 CRYO LAB & B2 07 ACID AQUEDUCT
    {
      id: 'intel_10_b2_aqueduct',
      txNumber: 9,
      code: 'TX 09 • B2 CRYO AND AQUEDUCT',
      milestoneRoom: 'b2_cryolab',
      floorBadge: 'B2',
      title: `TX 09 Cryo Neutralizer and Drawbridge [${diffLabel}]`,
      frequencyLabel: '94.8 MHz • DEEP BEDROCK STATIC',
      voiceScript: isNightmare
        ? `Thermal scopes just spiked inside {cyan:B2 05 Cryo Lab}, ${callsign}! [short] Bleed the {amber:four Cryo Cooling Vents} to freeze the Hydra, then compound {crimson:Cryo Base from B2 08} and {crimson:Extract from B2 09} in the centrifuge. [beat] Keep {amber:Blue Herbs} handy when cranking the {cyan:B2 07 Drawbridge} over the acid runoff.`
        : `Thermal scopes just spiked inside {cyan:B2 05 Cryo Lab}, ${callsign}! [short] Bleed the {amber:four Cryo Cooling Vents} to freeze the Hydra, then compound {crimson:Cryo Base from B2 04} and {crimson:Botanical Extract} into the {crimson:Cryo Neutralizer}. [beat] Keep {amber:Blue Herbs} close when lowering the {cyan:B2 07 Acid Drawbridge} east.`,
      bannerSummary: `Cmdr. Hale (TX 09): Freeze Hydra at {amber:Cryo Vents}, synthesize {crimson:Neutralizer} in {cyan:B2 05}, and crank {cyan:B2 07}.`,
      bullets: [
        {
          category: 'OBJECTIVE',
          colorHex: TACTICAL_CLUE_COLORS.crimson,
          label: 'CRYO NEUTRALIZER SYNTHESIS',
          richLine: isNightmare
            ? `Combine {crimson:B2 08 Base and B2 09 Extract} in {cyan:B2 05 Centrifuge} to dissolve {crimson:B2 07 vines}.`
            : `Combine {crimson:B2 04 Base and B2 05 Extract} in {cyan:B2 05 Centrifuge} to dissolve {crimson:B2 07 vines}.`,
        },
        {
          category: 'HAZARD',
          colorHex: TACTICAL_CLUE_COLORS.amber,
          label: 'DRAWBRIDGE ACID RUNOFF',
          richLine: `Keep {amber:Blue Herbs or Antidote Gel} ready at {cyan:B2 07 Crank} for caustic splash burns.`,
        },
      ],
    },

    // TX 10: B2 10 BRIDGE & B2 13 BIO REACTOR CORE
    {
      id: 'intel_06_aegis_core',
      txNumber: 10,
      code: 'TX 10 • B2 13 REACTOR CORE',
      milestoneRoom: 'b2_reactor',
      floorBadge: 'B2',
      title: `TX 10 Bio Reactor Core Siege [${diffLabel}]`,
      frequencyLabel: '94.8 MHz • CRITICAL THERMAL TELEMETRY',
      voiceScript: `Core heat is redlining, ${callsign}: unseal the blast doors at {cyan:B2 10 Bridge} and push into {crimson:B2 13 Bio Reactor Core}! [short] Inject the {crimson:Cryo Neutralizer} into the {cyan:Core Port} and hold the deck for {cyan:${siegeSecTxt} seconds}. [beat] Target the {amber:glowing crimson cyst nodes} to snap those core tendrils and clear any snare.`,
      bannerSummary: `Cmdr. Hale (TX 10): Inject {crimson:Neutralizer} in {cyan:B2 13} ({cyan:${siegeSecTxt}s}: sever {amber:Crimson Cyst Nodes}).`,
      bullets: [
        {
          category: 'OBJECTIVE',
          colorHex: TACTICAL_CLUE_COLORS.crimson,
          label: 'FREEZE MOTHER STRAIN',
          richLine: `Injecting {crimson:Cryo Neutralizer} in {cyan:B2 13} shatters the Apex Warden armor on {crimson:B2 15}.`,
        },
        {
          category: 'HAZARD',
          colorHex: TACTICAL_CLUE_COLORS.amber,
          label: 'TENDRIL CYST WEAKPOINT',
          richLine: `Strike {amber:glowing crimson cyst nodes} to sever core tendrils cleanly.`,
        },
      ],
    },

    // TX 11: 23:30:00 FINAL 30 MINUTE ALERT
    {
      id: 'intel_11_final_30m',
      txNumber: 11,
      code: 'TX 11 • 23:30:00 FINAL 30 MIN',
      milestoneRoom: 'b2_elevator',
      floorBadge: 'TAC NET',
      title: `TX 11 Final Thirty Minute Warning [${diffLabel}]`,
      frequencyLabel: '94.8 MHz • PRIORITY MARINE FLASH',
      voiceScript: `Priority traffic on ninety four point eight, ${callsign}! [short] Island clocks just struck {crimson:23:30:00}, leaving {crimson:thirty minutes until 00:00:00 Zero Hour}! [beat] Plasma lines beneath {amber:Sub Level B2} are cresting past two thousand degrees. [short] Flood {cyan:B2 13 Core}, secure the {crimson:B2 12 Master Ledger}, and reach {crimson:B2 15 Elevator} now!`,
      bannerSummary: `Cmdr. Hale (TX 11): Clock at {crimson:23:30:00} ({crimson:30m left})! Purge {cyan:B2 13}, pull {crimson:B2 12 Ledger}, reach {crimson:B2 15}!`,
      bullets: [
        {
          category: 'OBJECTIVE',
          colorHex: TACTICAL_CLUE_COLORS.crimson,
          label: 'THIRTY MINUTES TO MIDNIGHT',
          richLine: `At {crimson:00:00:00}, automated Zero Hour plasma glasses every deck in {crimson:The Cradle}.`,
        },
        {
          category: 'PUZZLE',
          colorHex: TACTICAL_CLUE_COLORS.cyan,
          label: 'FINAL EXTRACTION CHECKLIST',
          richLine: `Complete {cyan:B2 13 Purge}, secure {crimson:B2 12 Master Ledger}, and board {crimson:B2 15 Elevator}.`,
        },
      ],
    },

    // TX 12: B2 12 ARCHIVE / B2 14 COOLANT / B2 15 CLIMAX
    {
      id: 'intel_12_freight_climax',
      txNumber: 12,
      code: 'TX 12 • B2 15 FREIGHT SHAFT',
      milestoneRoom: 'b2_data_archive',
      floorBadge: 'B2',
      title: `TX 12 Master Ledger and Final Ascent [${diffLabel}]`,
      frequencyLabel: '94.8 MHz • OFFSHORE EXTRACTION LINK',
      voiceScript: `Final stretch, ${callsign}! [short] Do not leave without the {crimson:Necrogenesis Master Ledger} inside {cyan:B2 12 Data Archive} so nobody buries this night, and grab spare ordnance in {crimson:B2 14}. [beat] On {crimson:B2 15 Freight Elevator}, trip the {amber:corner Shock Pylons} against the Apex Warden until the {crimson:Ceiling Railgun} drops!`,
      bannerSummary: `Cmdr. Hale (TX 12): Claim {crimson:B2 12 Master Ledger}, then trip {amber:Shock Pylons} and fire {crimson:Ceiling Railgun} on {crimson:B2 15}!`,
      bullets: [
        {
          category: 'OBJECTIVE',
          colorHex: TACTICAL_CLUE_COLORS.crimson,
          label: 'MASTER LEDGER PROOF',
          richLine: `Carrying the {crimson:Master Ledger from B2 12} guarantees Aegis cannot bury the outbreak.`,
        },
        {
          category: 'HAZARD',
          colorHex: TACTICAL_CLUE_COLORS.amber,
          label: 'FREIGHT SHAFT CLIMAX',
          richLine: `Trip {amber:Shock Pylons} on {crimson:B2 15} and discharge the {crimson:Ceiling Railgun} to clear the shaft.`,
        },
      ],
    },
  ];

  const activeLocale = localizationDirector.getLocale();
  const locPack = getLocaleNarrativePack(activeLocale);
  const locMap = locPack
    ? locPack.getOverlordRadioIntelMap({
        operativeId,
        isNightmare,
        diffLabel: localizationDirector.getDifficultyText(difficulty).shortBadge,
        callsign: isElena ? 'Doctor' : 'Vance',
        collarStunTxt,
        siegeSecTxt,
        activeStartClock,
        activeWindowTxt: formatLocalizedWindowDuration(
          activeLocale,
          isElena,
          diffSpec.zeroHourWindowHours,
        ),
        airlockWaveSec: diffSpec.airlockWaveSec,
      })
    : null;

  return rawList.map((entry) => {
    const viOverride = locMap?.[entry.id];
    const merged: OverlordRadioIntelEntry = viOverride
      ? {
          ...entry,
          code: viOverride.code,
          title: viOverride.title,
          frequencyLabel: viOverride.frequencyLabel,
          voiceScript: viOverride.voiceScript,
          bannerSummary: viOverride.bannerSummary,
          bullets: entry.bullets.map((b, idx) => ({
            ...b,
            label: viOverride.bullets[idx]?.label ?? b.label,
            richLine: viOverride.bullets[idx]?.richLine ?? b.richLine,
          })),
        }
      : entry;
    return {
      ...merged,
      code: cleanPlainNoHyphen(merged.code),
      title: cleanPlainNoHyphen(merged.title),
      frequencyLabel: cleanPlainNoHyphen(merged.frequencyLabel),
      voiceScript: cleanPlainNoHyphen(merged.voiceScript),
      bannerSummary: cleanPlainNoHyphen(merged.bannerSummary),
      bullets: merged.bullets.map((b) => ({
        ...b,
        label: cleanPlainNoHyphen(b.label),
        richLine: cleanPlainNoHyphen(b.richLine),
      })),
    };
  });
}

export const IncomingRadioBanner: React.FC<{
  entry: OverlordRadioIntelEntry;
  isVoiceSpeaking: boolean;
  isMobile: boolean;
  hasTopCenterHud: boolean;
  ngPlusActive: boolean;
  onOpenIntelArchive: (id: OverlordRadioIntelId) => void;
  onDismiss: () => void;
}> = ({
  entry,
  isVoiceSpeaking,
  isMobile,
  hasTopCenterHud,
  ngPlusActive,
  onOpenIntelArchive,
  onDismiss,
}) => {
  const positionClass = isMobile
    ? hasTopCenterHud
      ? 'top-16 left-8 right-8 max-w-[340px]'
      : 'top-2.5 left-8 right-8 max-w-[340px]'
    : 'bottom-2.5 left-8 max-w-[490px]';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`absolute ${positionClass} z-20 pointer-events-auto bg-[#060C14]/94 backdrop-blur-sm border-2 border-[#2EC4B6]/85 rounded-md p-2 shadow-[0_0_24px_rgba(46,196,182,0.28)] flex items-start gap-2.5 transition-all duration-200`}>
      <OperatorPortraitBezel
        sizePx={isMobile ? 52 : 62}
        isSpeaking={isVoiceSpeaking}
        isActive
        showWaveformInside
        accentColor="#2EC4B6"
      />

      <div className="flex-1 min-w-0 leading-snug">
        <div className="flex items-center justify-between gap-1.5 mb-0.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <Activity
              size={12}
              className={`shrink-0 text-[#2EC4B6] ${
                isVoiceSpeaking ? 'animate-pulse' : ''
              }`}
            />
            <span className="text-[9.5px] font-bold tracking-widest text-[#2EC4B6] truncate">
              OVERLORD 01 • CMDR. HALE • {entry.code}
            </span>
            {ngPlusActive && (
              <span
                className="px-1 py-[0.5px] rounded text-[8px] font-bold shrink-0"
                style={{
                  backgroundColor: 'rgba(181, 23, 158, 0.25)',
                  border: '1px solid #B5179E',
                  color: '#F472B6',
                }}>
                NG+
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                onOpenIntelArchive(entry.id);
              }}
              title="Review in [J] Overlord Radio Archive"
              className={`${
                isMobile ? 'min-w-[48px] min-h-[48px] px-2' : 'min-w-[48px] min-h-[30px] px-2'
              } rounded bg-[#2EC4B6]/20 hover:bg-[#2EC4B6]/35 border border-[#2EC4B6]/70 text-[9.5px] font-bold text-[#2EC4B6] flex items-center justify-center`}>
              [J] INTEL
            </button>
            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                onDismiss();
              }}
              aria-label="Dismiss radio banner"
              className={`${
                isMobile ? 'min-w-[48px] min-h-[48px]' : 'min-w-[32px] min-h-[30px]'
              } rounded bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center`}>
              <X size={13} />
            </button>
          </div>
        </div>

        <div className="text-[11px] sm:text-[11.5px] text-slate-100 leading-snug">
          <RichTacticalText text={entry.bannerSummary} />
        </div>

        <div className="mt-1 flex items-center justify-between gap-2 text-[8.5px] text-slate-400">
          <span className="flex items-center gap-1 text-[#2EC4B6] font-bold">
            <Volume2 size={10} />
            <span>{isVoiceSpeaking ? 'VOICE TX LIVE' : 'AUTO LOGGED TO [J]'}</span>
          </span>
          <span className="truncate">{entry.frequencyLabel}</span>
        </div>
      </div>
    </div>
  );
};
