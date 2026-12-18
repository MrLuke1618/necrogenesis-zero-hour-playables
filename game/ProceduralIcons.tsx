import React, {useState} from 'react';
import {ASSET_URLS} from '../constants';
import {ItemId} from './types';

export const ITEM_ASSET_IMAGE_URLS: Partial<Record<ItemId, string>> = {
  pistol_9mm: ASSET_URLS.pistol_9mm,
  revolver_38: ASSET_URLS.revolver_38_icon,
  combat_knife: ASSET_URLS.combat_knife_icon,
  vibro_blade: ASSET_URLS.combat_knife_icon,
  stun_baton: ASSET_URLS.arc_stun_baton_icon,
  overcharged_baton: ASSET_URLS.arc_stun_baton_icon,
  shotgun_riot: ASSET_URLS.riot_shotgun_icon,
  grenade_launcher: ASSET_URLS.grenade_launcher_icon,
  smg_compact: ASSET_URLS.tactical_smg_icon,
  smg_infinite: ASSET_URLS.tactical_smg_icon,
  magnum_44: ASSET_URLS.heavy_magnum_icon,
  tactical_pouch: ASSET_URLS.side_pouch_icon,
  green_herb: ASSET_URLS.green_herb,
  red_herb: ASSET_URLS.red_herb,
  bio_stimulant: ASSET_URLS.bio_stimulant_icon,
  lithium_battery: ASSET_URLS.lithium_battery_icon,
  emblem_sun: ASSET_URLS.emblem_medallions_icon,
  emblem_moon: ASSET_URLS.emblem_medallions_icon,
  emblem_star: ASSET_URLS.emblem_medallions_icon,
  ammo_9mm: ASSET_URLS.ammo_box_9mm,
  ammo_38: ASSET_URLS.item_ammo_38,
  ammo_smg: ASSET_URLS.item_ammo_smg,
  ammo_shotgun: ASSET_URLS.item_ammo_shotgun,
  ammo_magnum: ASSET_URLS.item_ammo_magnum,
  ammo_cryo_cell: ASSET_URLS.item_ammo_cryo_cell,
  ammo_acid_rounds: ASSET_URLS.item_ammo_acid_rounds,
  ammo_incendiary_rounds: ASSET_URLS.item_ammo_incendiary_rounds,
  flashbang: ASSET_URLS.item_flashbang,
  frag_grenade: ASSET_URLS.item_frag_grenade,
  cryo_canister: ASSET_URLS.prop_cryo_canister,
  blue_herb: ASSET_URLS.item_blue_herb,
  med_spray: ASSET_URLS.item_med_spray,
  antidote_gel: ASSET_URLS.item_antidote_gel,
  detox_bio_booster: ASSET_URLS.item_antidote_gel,
  enhanced_biogel: ASSET_URLS.item_enhanced_biogel,
  full_biogel: ASSET_URLS.item_enhanced_biogel,
  chem_fluid: ASSET_URLS.item_chem_fluid,
  chem_reagent: ASSET_URLS.item_chem_fluid,
  scrap_metal: ASSET_URLS.item_scrap_metal,
  gunpowder: ASSET_URLS.gunpowder_jar,
  high_grade_gunpowder: ASSET_URLS.item_high_grade_gunpowder,
  glass_bottle: ASSET_URLS.item_glass_bottle,
  bolt_cutters: ASSET_URLS.item_bolt_cutters,
  keycard_alpha: ASSET_URLS.item_keycard_alpha,
  cryo_keycard: ASSET_URLS.item_keycard_alpha,
  keycard_morgue: ASSET_URLS.item_keycard_alpha,
  security_override_card: ASSET_URLS.item_security_override_card,
  b2_override_keycard: ASSET_URLS.item_security_override_card,
  keycard_armory: ASSET_URLS.item_security_override_card,
  architect_override_card: ASSET_URLS.item_security_override_card,
  lab_access_badge: ASSET_URLS.item_lab_access_badge,
  daniel_vance_id: ASSET_URLS.item_lab_access_badge,
  silver_directors_key: ASSET_URLS.item_silver_directors_key,
  tarnished_bone_key: ASSET_URLS.item_silver_directors_key,
  upgrade_extended_barrel: ASSET_URLS.item_upgrade_extended_barrel,
  tactical_compensator_9mm: ASSET_URLS.item_upgrade_extended_barrel,
  upgrade_reinforced_stock: ASSET_URLS.item_upgrade_reinforced_stock,
  upgrade_custom_parts: ASSET_URLS.item_upgrade_custom_parts,
  ballistic_vest: ASSET_URLS.item_ballistic_vest,
  hazmat_coat: ASSET_URLS.item_hazmat_coat,
  save_disk: ASSET_URLS.save_disk,
};

export type HudMiniIconKind =
  | 'loadout'
  | 'map'
  | 'journal'
  | 'audio_on'
  | 'audio_off'
  | 'voice_on'
  | 'voice_off'
  | 'menu'
  | 'lock'
  | 'flashlight';

/**
 * Crisp procedural mini-icons for Top HUD buttons & Holster Lock Indicators.
 */
export const HudMiniIcon: React.FC<{
  kind: HudMiniIconKind;
  size?: number;
  className?: string;
}> = ({kind, size = 14, className = ''}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      className={`shrink-0 ${className}`}
      aria-hidden="true">
      {kind === 'loadout' && (
        <>
          <rect
            x="3"
            y="5.5"
            width="14"
            height="11.5"
            rx="2"
            fill="#0F172A"
            stroke="#F4A261"
            strokeWidth="1.6"
          />
          <path
            d="M7 5.5V4a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 13 4v1.5"
            stroke="#F4A261"
            strokeWidth="1.5"
          />
          <rect x="6" y="9" width="3" height="4.5" rx="0.6" fill="#2EC4B6" />
          <rect x="11" y="9" width="3" height="4.5" rx="0.6" fill="#2EC4B6" />
        </>
      )}
      {kind === 'map' && (
        <>
          <polygon
            points="2.5,4.5 7.5,2.8 12.5,4.8 17.5,3 17.5,15.5 12.5,17.2 7.5,15.2 2.5,17"
            fill="#0B1622"
            stroke="#2EC4B6"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <line
            x1="7.5"
            y1="3"
            x2="7.5"
            y2="15"
            stroke="#2EC4B6"
            strokeWidth="1.2"
          />
          <line
            x1="12.5"
            y1="5"
            x2="12.5"
            y2="17"
            stroke="#2EC4B6"
            strokeWidth="1.2"
          />
          <circle cx="10" cy="10" r="1.8" fill="#FFF3B0" />
        </>
      )}
      {kind === 'journal' && (
        <>
          <rect
            x="4"
            y="2.5"
            width="12"
            height="15"
            rx="1.5"
            fill="#0B1622"
            stroke="#2EC4B6"
            strokeWidth="1.5"
          />
          <line
            x1="7"
            y1="6.5"
            x2="13"
            y2="6.5"
            stroke="#F4A261"
            strokeWidth="1.5"
          />
          <line
            x1="7"
            y1="10"
            x2="13"
            y2="10"
            stroke="#94A3B8"
            strokeWidth="1.3"
          />
          <line
            x1="7"
            y1="13"
            x2="11"
            y2="13"
            stroke="#94A3B8"
            strokeWidth="1.3"
          />
        </>
      )}
      {kind === 'audio_on' && (
        <>
          <polygon
            points="3,7.5 6.8,7.5 11,4 11,16 6.8,12.5 3,12.5"
            fill="#2EC4B6"
          />
          <path
            d="M13.5 7a4 4 0 0 1 0 6M15.8 4.8a7 7 0 0 1 0 10.4"
            stroke="#2EC4B6"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      )}
      {kind === 'audio_off' && (
        <>
          <polygon
            points="3,7.5 6.8,7.5 11,4 11,16 6.8,12.5 3,12.5"
            fill="#64748B"
          />
          <path
            d="M13.5 7.5l4 5M17.5 7.5l-4 5"
            stroke="#D90429"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      )}
      {kind === 'voice_on' && (
        <>
          <rect
            x="7.5"
            y="2.5"
            width="5"
            height="9"
            rx="2.5"
            fill="#2EC4B6"
          />
          <path
            d="M5 9.5a5 5 0 0 0 10 0M10 14.5v3M7 17.5h6"
            stroke="#2EC4B6"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      )}
      {kind === 'voice_off' && (
        <>
          <rect
            x="7.5"
            y="2.5"
            width="5"
            height="9"
            rx="2.5"
            fill="#64748B"
          />
          <line
            x1="4"
            y1="4"
            x2="16"
            y2="16"
            stroke="#D90429"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      )}
      {kind === 'menu' && (
        <>
          <line
            x1="3"
            y1="5.5"
            x2="17"
            y2="5.5"
            stroke="#2EC4B6"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="3"
            y1="10"
            x2="17"
            y2="10"
            stroke="#2EC4B6"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="3"
            y1="14.5"
            x2="17"
            y2="14.5"
            stroke="#2EC4B6"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      )}
      {kind === 'lock' && (
        <>
          <rect
            x="4.5"
            y="9"
            width="11"
            height="8.5"
            rx="1.5"
            fill="#1E293B"
            stroke="#64748B"
            strokeWidth="1.4"
          />
          <path
            d="M7 9V6.5a3 3 0 0 1 6 0V9"
            stroke="#64748B"
            strokeWidth="1.4"
          />
          <circle cx="10" cy="13.2" r="1.2" fill="#D90429" />
        </>
      )}
      {kind === 'flashlight' && (
        <>
          <rect
            x="2"
            y="7.5"
            width="8.5"
            height="5"
            rx="1"
            fill="#1E293B"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <polygon
            points="10.5,7 14,5.2 14,14.8 10.5,13"
            fill="#334155"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <polygon
            points="14,6 19,3.5 19,16.5 14,14"
            fill="currentColor"
            opacity="0.45"
          />
        </>
      )}
    </svg>
  );
};

/**
 * Dedicated, razor-sharp Procedural Noir Vector Icon Library for EVERY item,
 * weapon, ammo type, herb, compound, armor, utility, and permanent upgrade.
 */
export const ProceduralItemIcon: React.FC<{
  itemId: ItemId;
  size?: number;
  className?: string;
}> = ({itemId, size = 40, className = ''}) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const rawUrl = ITEM_ASSET_IMAGE_URLS[itemId];
  const imgUrl = rawUrl && failedUrl !== rawUrl ? rawUrl : undefined;

  if (imgUrl) {
    const emblemFilter =
      itemId === 'emblem_sun'
        ? 'drop-shadow(0 0 3px rgba(244, 162, 97, 0.85))'
        : itemId === 'emblem_moon'
          ? 'hue-rotate(155deg) saturate(1.25) drop-shadow(0 0 3px rgba(103, 232, 249, 0.85))'
          : itemId === 'emblem_star'
            ? 'saturate(0.35) brightness(1.22) drop-shadow(0 0 3px rgba(255, 243, 176, 0.85))'
            : 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.85))';

    return (
      <img
        src={imgUrl}
        alt=""
        width={size}
        height={size}
        onError={() => setFailedUrl(rawUrl ?? null)}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          maxWidth: '100%',
          maxHeight: '100%',
          objectFit: 'contain',
          filter: emblemFilter,
        }}
        className={`shrink-0 select-none pointer-events-none ${className}`}
        aria-hidden="true"
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={`shrink-0 select-none ${className}`}
      aria-hidden="true">
      {/* 1. 9mm Tactical Pistol */}
      {itemId === 'pistol_9mm' && (
        <g>
          <rect
            x="7"
            y="12"
            width="32"
            height="9"
            rx="1.5"
            fill="#334155"
            stroke="#94A3B8"
            strokeWidth="1.4"
          />
          <rect x="9" y="13.5" width="27" height="3.5" fill="#64748B" />
          <rect x="20" y="13.5" width="6" height="2.4" fill="#E2E8F0" />
          <line
            x1="11"
            y1="14"
            x2="11"
            y2="19"
            stroke="#0F172A"
            strokeWidth="1.3"
          />
          <line
            x1="13.5"
            y1="14"
            x2="13.5"
            y2="19"
            stroke="#0F172A"
            strokeWidth="1.3"
          />
          <path
            d="M9 21 L18 21 L14.5 37 L6.5 36 Z"
            fill="#0F172A"
            stroke="#475569"
            strokeWidth="1.4"
          />
          <path
            d="M18 21 L24 21 L23 26.5 L16.5 26.5"
            stroke="#64748B"
            strokeWidth="1.3"
            fill="none"
          />
          {/* Underbarrel Red Laser Sight */}
          <rect
            x="26"
            y="21"
            width="10"
            height="4"
            rx="1"
            fill="#090D14"
            stroke="#475569"
            strokeWidth="1"
          />
          <circle cx="37.5" cy="23" r="2" fill="#D90429" />
          <line
            x1="39.5"
            y1="23"
            x2="45"
            y2="23"
            stroke="#D90429"
            strokeWidth="1.5"
            strokeDasharray="2 1.5"
          />
        </g>
      )}

      {/* 2. Compact .38 Revolver */}
      {itemId === 'revolver_38' && (
        <g>
          {/* Snub Barrel & Top Strap */}
          <rect
            x="24"
            y="13"
            width="17"
            height="6.5"
            rx="1"
            fill="#475569"
            stroke="#CBD5E1"
            strokeWidth="1.3"
          />
          <rect x="25" y="19.5" width="12" height="2.5" fill="#1E293B" />
          <polygon points="38,13 40.5,10.5 41,13" fill="#F4A261" />
          {/* Frame & 6-Round Fluted Cylinder */}
          <path
            d="M12 13 H26 V24 H13 Z"
            fill="#334155"
            stroke="#94A3B8"
            strokeWidth="1.3"
          />
          <rect
            x="15.5"
            y="14.5"
            width="9.5"
            height="8"
            rx="1.5"
            fill="#1E293B"
            stroke="#E2E8F0"
            strokeWidth="1.2"
          />
          <line
            x1="17"
            y1="16.8"
            x2="23.5"
            y2="16.8"
            stroke="#F4A261"
            strokeWidth="1.2"
          />
          <line
            x1="17"
            y1="20"
            x2="23.5"
            y2="20"
            stroke="#F4A261"
            strokeWidth="1.2"
          />
          {/* Hammer & Compact Ergonomic Walnut/Polymer Grip */}
          <path d="M12 13 L9.5 10.5 L12.5 15" stroke="#CBD5E1" strokeWidth="1.6" />
          <path
            d="M12.5 22 L19 23 L14.5 37.5 L7.5 35.5 Z"
            fill="#5C3A24"
            stroke="#F4A261"
            strokeWidth="1.3"
          />
          <circle cx="12.5" cy="29.5" r="1.4" fill="#F4A261" />
          <path
            d="M18.5 23.5 H24.5 L23.5 28 H17"
            stroke="#94A3B8"
            strokeWidth="1.3"
          />
        </g>
      )}

      {/* 3. Combat Survival Knife */}
      {itemId === 'combat_knife' && (
        <g>
          <path
            d="M21 27 L38 10 L41 9 L39.5 15 L25.5 31 Z"
            fill="#E2E8F0"
            stroke="#94A3B8"
            strokeWidth="1.3"
          />
          <line
            x1="24"
            y1="27"
            x2="37"
            y2="14"
            stroke="#475569"
            strokeWidth="1.4"
          />
          {/* Crossguard & Tactical Grip */}
          <line
            x1="18"
            y1="24"
            x2="27.5"
            y2="33.5"
            stroke="#64748B"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M19.5 26.5 L23 30 L13 40 L9.5 36.5 Z"
            fill="#0F172A"
            stroke="#475569"
            strokeWidth="1.4"
          />
          <circle cx="10.5" cy="38.5" r="2" fill="#64748B" />
        </g>
      )}

      {/* 4. Stun Baton */}
      {itemId === 'stun_baton' && (
        <g>
          {/* Insulated Handle & Telescoping Alloy Shaft */}
          <path
            d="M9 36 L13 40 L22 31 L18 27 Z"
            fill="#0F172A"
            stroke="#475569"
            strokeWidth="1.5"
          />
          <path
            d="M18.5 27.5 L21.5 30.5 L35 17 L32 14 Z"
            fill="#334155"
            stroke="#94A3B8"
            strokeWidth="1.3"
          />
          {/* Dual High-Voltage Prongs */}
          <line
            x1="33"
            y1="14"
            x2="37.5"
            y2="9.5"
            stroke="#E2E8F0"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="35.5"
            y1="16.5"
            x2="40"
            y2="12"
            stroke="#E2E8F0"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Crackling Cyan-Amber Shock Arc */}
          <polyline
            points="36,8 39,6 38.5,10 42,9.5 40,13"
            stroke="#2EC4B6"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="39" cy="8.5" r="1.6" fill="#FFF3B0" />
        </g>
      )}

      {/* 5. 9mm Parabellum Ammo Box */}
      {itemId === 'ammo_9mm' && (
        <g>
          <rect
            x="6"
            y="16"
            width="36"
            height="22"
            rx="2.5"
            fill="#1E293B"
            stroke="#F4A261"
            strokeWidth="1.6"
          />
          <rect x="6" y="22" width="36" height="7" fill="#F4A261" opacity="0.22" />
          {/* 3 Standing 9mm Cartridges */}
          {[14, 22, 30].map((bx) => (
            <g key={bx}>
              <rect x={bx} y="10" width="4" height="6" fill="#F4A261" />
              <path d={`M${bx} 10 Q${bx + 2} 6 ${bx + 4} 10 Z`} fill="#D97706" />
            </g>
          ))}
          <text
            x="24"
            y="34"
            textAnchor="middle"
            fill="#F4A261"
            fontSize="8.5"
            fontWeight="bold"
            fontFamily="monospace">
            9x19MM
          </text>
        </g>
      )}

      {/* 6. .38 Revolver Ammo (Speedloader + Rimmed Cartridges) */}
      {itemId === 'ammo_38' && (
        <g>
          <circle
            cx="24"
            cy="24"
            r="14.5"
            fill="#141E2B"
            stroke="#67E8F9"
            strokeWidth="1.6"
          />
          <circle cx="24" cy="24" r="3.5" fill="#475569" />
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const cx = 24 + Math.cos(rad) * 8.8;
            const cy = 24 + Math.sin(rad) * 8.8;
            return (
              <g key={deg}>
                <circle
                  cx={cx}
                  cy={cy}
                  r="3.2"
                  fill="#F4A261"
                  stroke="#07090D"
                  strokeWidth="1"
                />
                <circle cx={cx} cy={cy} r="1.1" fill="#E2E8F0" />
              </g>
            );
          })}
        </g>
      )}

      {/* 7. Green Medicinal Herb */}
      {itemId === 'green_herb' && (
        <g>
          <rect
            x="14"
            y="33"
            width="20"
            height="7"
            rx="1.5"
            fill="#1E293B"
            stroke="#475569"
            strokeWidth="1.4"
          />
          <path
            d="M24 33 C24 22 14 16 11 12 C18 12 23 18 24 26"
            fill="#10B981"
            stroke="#2EC4B6"
            strokeWidth="1.3"
          />
          <path
            d="M24 33 C24 22 34 16 37 12 C30 12 25 18 24 26"
            fill="#10B981"
            stroke="#2EC4B6"
            strokeWidth="1.3"
          />
          <path
            d="M24 33 C21 20 21 11 24 7 C27 11 27 20 24 33 Z"
            fill="#2EC4B6"
            stroke="#A7F3D0"
            strokeWidth="1.2"
          />
        </g>
      )}

      {/* 8. Red Medicinal Herb */}
      {itemId === 'red_herb' && (
        <g>
          <rect
            x="14"
            y="33"
            width="20"
            height="7"
            rx="1.5"
            fill="#1E293B"
            stroke="#475569"
            strokeWidth="1.4"
          />
          <path
            d="M24 33 C23 22 13 17 10 13 C17 13 22 19 24 26"
            fill="#991B1B"
            stroke="#D90429"
            strokeWidth="1.3"
          />
          <path
            d="M24 33 C25 22 35 17 38 13 C31 13 26 19 24 26"
            fill="#991B1B"
            stroke="#D90429"
            strokeWidth="1.3"
          />
          <path
            d="M24 33 C20.5 20 21 10 24 6.5 C27 10 27.5 20 24 33 Z"
            fill="#D90429"
            stroke="#FDA4AF"
            strokeWidth="1.2"
          />
        </g>
      )}

      {/* 9. Blue Detox Herb */}
      {itemId === 'blue_herb' && (
        <g>
          <rect
            x="14"
            y="33"
            width="20"
            height="7"
            rx="1.5"
            fill="#1E293B"
            stroke="#475569"
            strokeWidth="1.4"
          />
          <path
            d="M24 33 C23 22 13 17 10 13 C17 13 22 19 24 26"
            fill="#1D4ED8"
            stroke="#38BDF8"
            strokeWidth="1.3"
          />
          <path
            d="M24 33 C25 22 35 17 38 13 C31 13 26 19 24 26"
            fill="#1D4ED8"
            stroke="#38BDF8"
            strokeWidth="1.3"
          />
          <path
            d="M24 33 C20.5 20 21 10 24 6.5 C27 10 27.5 20 24 33 Z"
            fill="#38BDF8"
            stroke="#BAE6FD"
            strokeWidth="1.2"
          />
        </g>
      )}

      {/* 10. Enhanced Bio-Gel */}
      {itemId === 'enhanced_biogel' && (
        <g>
          <rect
            x="15"
            y="10"
            width="18"
            height="29"
            rx="4"
            fill="#0D2624"
            stroke="#2EC4B6"
            strokeWidth="1.6"
          />
          <rect x="19" y="6" width="10" height="4" rx="1" fill="#94A3B8" />
          <rect x="18" y="15" width="12" height="19" rx="2" fill="#2EC4B6" opacity="0.4" />
          <path
            d="M24 19 V29 M19 24 H29"
            stroke="#A7F3D0"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* 11. Full Bio-Gel */}
      {itemId === 'full_biogel' && (
        <g>
          <rect
            x="14"
            y="9"
            width="20"
            height="30"
            rx="4"
            fill="#1A1218"
            stroke="#F4A261"
            strokeWidth="1.8"
          />
          <rect x="18" y="5" width="12" height="4" rx="1" fill="#CBD5E1" />
          <rect x="17" y="13" width="6.5" height="22" rx="1.5" fill="#2EC4B6" />
          <rect x="24.5" y="13" width="6.5" height="22" rx="1.5" fill="#D90429" />
          <path
            d="M24 19 V29 M19 24 H29"
            stroke="#FFF3B0"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* 12. Standard Gunpowder */}
      {itemId === 'gunpowder' && (
        <g>
          <rect
            x="13"
            y="12"
            width="22"
            height="27"
            rx="3"
            fill="#1E293B"
            stroke="#F4A261"
            strokeWidth="1.6"
          />
          <rect x="17" y="7" width="14" height="5" rx="1" fill="#64748B" />
          <polygon
            points="24,18 30,29 18,29"
            fill="#F4A261"
            stroke="#07090D"
            strokeWidth="1"
          />
          <line x1="24" y1="21.5" x2="24" y2="25.5" stroke="#07090D" strokeWidth="1.6" />
          <circle cx="24" cy="27.4" r="0.9" fill="#07090D" />
        </g>
      )}

      {/* 13. Primed Brass Casings */}
      {itemId === 'casings' && (
        <g>
          {[12, 21, 30].map((cx, i) => (
            <g key={cx} transform={`translate(0, ${i === 1 ? -2 : 1})`}>
              <rect
                x={cx}
                y="14"
                width="6"
                height="20"
                rx="1"
                fill="#F4A261"
                stroke="#FDE68A"
                strokeWidth="1.1"
              />
              <rect x={cx - 0.8} y="32.5" width="7.6" height="2.5" fill="#D97706" />
              <ellipse cx={cx + 3} cy="14" rx="3" ry="1.3" fill="#0F172A" />
            </g>
          ))}
        </g>
      )}

      {/* 14. Magnetic Save Disk */}
      {itemId === 'save_disk' && (
        <g>
          <path
            d="M10 9 H34 L39 14 V39 H10 Z"
            fill="#0F172A"
            stroke="#2EC4B6"
            strokeWidth="1.6"
          />
          <rect x="16" y="9" width="14" height="10" fill="#94A3B8" />
          <rect x="24" y="11" width="3.5" height="6" fill="#0F172A" />
          <rect
            x="14"
            y="24"
            width="20"
            height="12"
            rx="1"
            fill="#132A28"
            stroke="#2EC4B6"
            strokeWidth="1"
          />
          <line x1="17" y1="28" x2="31" y2="28" stroke="#2EC4B6" strokeWidth="1.3" />
          <line x1="17" y1="32" x2="27" y2="32" stroke="#F4A261" strokeWidth="1.3" />
        </g>
      )}

      {/* 15. Security Keycard */}
      {itemId === 'keycard_alpha' && (
        <g>
          <rect
            x="7"
            y="13"
            width="34"
            height="22"
            rx="2.5"
            fill="#0F172A"
            stroke="#2EC4B6"
            strokeWidth="1.6"
          />
          <rect x="7" y="17" width="34" height="4" fill="#D90429" />
          <rect x="11" y="24" width="7" height="6" rx="1" fill="#F4A261" />
          <line x1="22" y1="26" x2="36" y2="26" stroke="#2EC4B6" strokeWidth="1.5" />
          <line x1="22" y1="30" x2="32" y2="30" stroke="#94A3B8" strokeWidth="1.3" />
        </g>
      )}

      {/* 16. Ballistic Vest */}
      {itemId === 'ballistic_vest' && (
        <g>
          <path
            d="M14 9 L19 9 L21 15 L27 15 L29 9 L34 9 L38 18 L36 39 H12 L10 18 Z"
            fill="#1E293B"
            stroke="#64748B"
            strokeWidth="1.6"
          />
          <rect
            x="16"
            y="18"
            width="16"
            height="15"
            rx="1.5"
            fill="#0F172A"
            stroke="#2EC4B6"
            strokeWidth="1.2"
          />
          <line x1="17" y1="23" x2="31" y2="23" stroke="#475569" strokeWidth="1.4" />
          <line x1="17" y1="28" x2="31" y2="28" stroke="#475569" strokeWidth="1.4" />
        </g>
      )}

      {/* 17. Hazmat Lab Coat */}
      {itemId === 'hazmat_coat' && (
        <g>
          <path
            d="M15 9 L21 11 L24 17 L27 11 L33 9 L40 19 L36 22 L34 17 L35 39 H13 L14 17 L12 22 L8 19 Z"
            fill="#CBD5E1"
            stroke="#67E8F9"
            strokeWidth="1.5"
          />
          <line x1="24" y1="17" x2="24" y2="39" stroke="#475569" strokeWidth="1.3" />
          {/* Teal Bio-Harness Cross Straps */}
          <line x1="16" y1="13" x2="32" y2="32" stroke="#2EC4B6" strokeWidth="2" />
          <circle cx="29" cy="22" r="2.6" fill="#0F172A" stroke="#F4A261" strokeWidth="1.2" />
        </g>
      )}

      {/* 18. Tactical Flashlight */}
      {itemId === 'tactical_flashlight' && (
        <g>
          <rect
            x="8"
            y="20"
            width="19"
            height="8"
            rx="2"
            fill="#1E293B"
            stroke="#64748B"
            strokeWidth="1.5"
          />
          <polygon
            points="27,19 33,16 33,32 27,29"
            fill="#334155"
            stroke="#CBD5E1"
            strokeWidth="1.3"
          />
          <polygon
            points="33,17 43,12 43,36 33,31"
            fill="#FFF3B0"
            opacity="0.38"
          />
          <ellipse cx="33.5" cy="24" rx="1.6" ry="6.5" fill="#FFF3B0" />
        </g>
      )}

      {/* 19. Bio-Scanner */}
      {itemId === 'bio_scanner' && (
        <g>
          <rect
            x="9"
            y="12"
            width="24"
            height="24"
            rx="3.5"
            fill="#0B1622"
            stroke="#2EC4B6"
            strokeWidth="1.6"
          />
          <circle
            cx="21"
            cy="24"
            r="7.5"
            stroke="#2EC4B6"
            strokeWidth="1.2"
            strokeDasharray="2.5 2"
          />
          <circle cx="21" cy="24" r="2.4" fill="#D90429" />
          <path
            d="M35 16 A11 11 0 0 1 35 32 M39 12 A16 16 0 0 1 39 36"
            stroke="#67E8F9"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* 20. Tactical Side Pouch (+2 Backpack Slots) */}
      {itemId === 'tactical_pouch' && (
        <g>
          <rect
            x="10"
            y="12"
            width="28"
            height="26"
            rx="4"
            fill="#1E293B"
            stroke="#2EC4B6"
            strokeWidth="1.8"
          />
          <path
            d="M10 19 H38"
            stroke="#2EC4B6"
            strokeWidth="1.5"
          />
          <rect x="16" y="16" width="4" height="8" rx="1" fill="#F4A261" />
          <rect x="28" y="16" width="4" height="8" rx="1" fill="#F4A261" />
          <text
            x="24"
            y="34"
            textAnchor="middle"
            fill="#2EC4B6"
            fontSize="10"
            fontWeight="bold"
            fontFamily="monospace">
            +2 BAG
          </text>
        </g>
      )}

      {/* 21. Drop-Leg Holster Strap */}
      {itemId === 'drop_leg_holster' && (
        <g>
          <line x1="11" y1="10" x2="37" y2="10" stroke="#64748B" strokeWidth="3" />
          <line x1="19" y1="10" x2="19" y2="20" stroke="#94A3B8" strokeWidth="2.2" />
          <line x1="29" y1="10" x2="29" y2="20" stroke="#94A3B8" strokeWidth="2.2" />
          <path
            d="M15 19 H33 L30 39 H19 Z"
            fill="#0F172A"
            stroke="#F4A261"
            strokeWidth="1.8"
          />
          <line x1="13" y1="27" x2="35" y2="27" stroke="#F4A261" strokeWidth="2" />
          <rect x="21.5" y="24.5" width="5" height="5" rx="1" fill="#2EC4B6" />
        </g>
      )}

      {/* 22. Bio-Stimulant Injector (+15 Max HP) */}
      {itemId === 'bio_stimulant' && (
        <g>
          <path
            d="M13 35 L31 17"
            stroke="#0F172A"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M13 35 L31 17"
            stroke="#D90429"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <line
            x1="31"
            y1="17"
            x2="39"
            y2="9"
            stroke="#E2E8F0"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="9"
            y1="39"
            x2="15"
            y2="33"
            stroke="#2EC4B6"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M14 14 V22 M10 18 H18"
            stroke="#2EC4B6"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* 23. Tactical Field Manual (+10% DMG & +15% Reload) */}
      {itemId === 'field_manual' && (
        <g>
          <rect
            x="11"
            y="8"
            width="26"
            height="32"
            rx="2.5"
            fill="#172536"
            stroke="#F4A261"
            strokeWidth="1.8"
          />
          <line x1="15" y1="8" x2="15" y2="40" stroke="#F4A261" strokeWidth="1.4" />
          <circle cx="26" cy="22" r="6" stroke="#D90429" strokeWidth="1.6" />
          <line x1="26" y1="14" x2="26" y2="30" stroke="#D90429" strokeWidth="1.3" />
          <line x1="18" y1="22" x2="34" y2="22" stroke="#D90429" strokeWidth="1.3" />
          <line x1="19" y1="34" x2="33" y2="34" stroke="#2EC4B6" strokeWidth="1.6" />
        </g>
      )}

      {/* 24. Endurance Conditioning Stim (+15% Stamina) */}
      {itemId === 'endurance_stim' && (
        <g>
          <rect
            x="16"
            y="9"
            width="16"
            height="30"
            rx="6"
            fill="#1F1A10"
            stroke="#F4A261"
            strokeWidth="1.8"
          />
          <polygon
            points="25.5,14 19.5,25 24,25 22.5,34 29,23 24.5,23"
            fill="#FFF3B0"
            stroke="#F4A261"
            strokeWidth="0.9"
          />
        </g>
      )}

      {/* 25. Solar Sun Emblem Medallion */}
      {itemId === 'emblem_sun' && (
        <g>
          <polygon
            points="24,6 39,15 39,33 24,42 9,33 9,15"
            fill="#271B0E"
            stroke="#F4A261"
            strokeWidth="2"
          />
          <polygon
            points="24,8 27,13 21,13"
            fill="#FFF3B0"
          />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const r = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={24 + Math.cos(r) * 7.5}
                y1={25 + Math.sin(r) * 7.5}
                x2={24 + Math.cos(r) * 12.2}
                y2={25 + Math.sin(r) * 12.2}
                stroke="#F4A261"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            );
          })}
          <circle
            cx="24"
            cy="25"
            r="5.6"
            fill="#F4A261"
            stroke="#FFF3B0"
            strokeWidth="1.3"
          />
        </g>
      )}

      {/* 26. Crescent Moon Emblem Medallion */}
      {itemId === 'emblem_moon' && (
        <g>
          <polygon
            points="24,6 39,15 39,33 24,42 9,33 9,15"
            fill="#0C1926"
            stroke="#67E8F9"
            strokeWidth="2"
          />
          <polygon
            points="24,8 27,13 21,13"
            fill="#FFF3B0"
          />
          <path
            d="M27.5 16.5 A9.5 9.5 0 1 0 32.5 31.5 A7.5 7.5 0 1 1 27.5 16.5 Z"
            fill="#67E8F9"
            stroke="#BAE6FD"
            strokeWidth="1.2"
          />
          <circle cx="29" cy="23" r="1.4" fill="#FFF3B0" />
        </g>
      )}

      {/* 27. Astral Star Emblem Medallion */}
      {itemId === 'emblem_star' && (
        <g>
          <polygon
            points="24,6 39,15 39,33 24,42 9,33 9,15"
            fill="#141826"
            stroke="#FFF3B0"
            strokeWidth="2"
          />
          <polygon points="24,8 27,13 21,13" fill="#2EC4B6" />
          <polygon
            points="24,14 26.6,21.8 34.5,24.5 26.6,27.2 24,35 21.4,27.2 13.5,24.5 21.4,21.8"
            fill="#FFF3B0"
            stroke="#F4A261"
            strokeWidth="1.1"
          />
          <circle cx="24" cy="24.5" r="2.2" fill="#2EC4B6" />
        </g>
      )}

      {/* 28a. Pump-Action Riot Shotgun */}
      {itemId === 'shotgun_riot' && (
        <g>
          <path
            d="M5 24 L15 20 L16 26 L7 33 Z"
            fill="#5C3A24"
            stroke="#F4A261"
            strokeWidth="1.2"
          />
          <rect
            x="15"
            y="16"
            width="28"
            height="4"
            rx="1"
            fill="#475569"
            stroke="#CBD5E1"
            strokeWidth="1.2"
          />
          <rect x="17" y="20" width="21" height="2.8" fill="#1E293B" />
          {/* Ribbed Pump Forend */}
          <rect
            x="24"
            y="19.5"
            width="10"
            height="4.5"
            rx="1"
            fill="#78350F"
            stroke="#F4A261"
            strokeWidth="1.2"
          />
          {/* Side Shell Saddle */}
          <circle cx="19" cy="18" r="1.2" fill="#D90429" />
          <circle cx="22" cy="18" r="1.2" fill="#D90429" />
        </g>
      )}

      {/* 28b. Rotary Grenade Launcher */}
      {itemId === 'grenade_launcher' && (
        <g>
          <path
            d="M6 23 L13 19 L14 27 L7 33 Z"
            fill="#0F172A"
            stroke="#64748B"
            strokeWidth="1.2"
          />
          {/* 6-Chamber Rotary Drum */}
          <rect
            x="14"
            y="13"
            width="13"
            height="14"
            rx="2.5"
            fill="#1E293B"
            stroke="#84CC16"
            strokeWidth="1.6"
          />
          <line x1="16" y1="17" x2="25" y2="17" stroke="#84CC16" strokeWidth="1.2" />
          <line x1="16" y1="22" x2="25" y2="22" stroke="#84CC16" strokeWidth="1.2" />
          {/* Wide Bore 40mm Barrel */}
          <rect
            x="27"
            y="15"
            width="15"
            height="7.5"
            rx="1"
            fill="#334155"
            stroke="#CBD5E1"
            strokeWidth="1.3"
          />
          <rect x="31" y="22.5" width="4" height="7" rx="1" fill="#0F172A" />
        </g>
      )}

      {/* 28c. Heavy .44 Magnum */}
      {itemId === 'magnum_44' && (
        <g>
          {/* Long Ventilated Chrome Barrel */}
          <rect
            x="21"
            y="12"
            width="22"
            height="6.8"
            rx="1"
            fill="#E2E8F0"
            stroke="#FFF3B0"
            strokeWidth="1.3"
          />
          <line
            x1="24"
            y1="14"
            x2="40"
            y2="14"
            stroke="#475569"
            strokeWidth="1.4"
            strokeDasharray="2.5 1.5"
          />
          {/* Heavy Fluted Cylinder */}
          <rect
            x="13"
            y="13.5"
            width="9.5"
            height="9"
            rx="1.5"
            fill="#334155"
            stroke="#FFF3B0"
            strokeWidth="1.3"
          />
          <path
            d="M9.5 22 L16.5 22.5 L12.5 37 L6 35.5 Z"
            fill="#1E293B"
            stroke="#F4A261"
            strokeWidth="1.3"
          />
        </g>
      )}

      {/* 28d. 12-Gauge Buckshot Shells */}
      {itemId === 'ammo_shotgun' && (
        <g>
          {[12, 21, 30].map((sx) => (
            <g key={sx}>
              <rect
                x={sx}
                y="11"
                width="6.5"
                height="19"
                rx="1"
                fill="#D90429"
                stroke="#FCA5A5"
                strokeWidth="1.1"
              />
              <rect
                x={sx - 0.5}
                y="29"
                width="7.5"
                height="7"
                rx="0.8"
                fill="#F4A261"
              />
            </g>
          ))}
        </g>
      )}

      {/* 28e. .44 Magnum Rounds */}
      {itemId === 'ammo_magnum' && (
        <g>
          {[12, 21, 30].map((mx) => (
            <g key={mx}>
              <rect
                x={mx}
                y="15"
                width="6"
                height="21"
                rx="1"
                fill="#FDE68A"
                stroke="#FFF3B0"
                strokeWidth="1.1"
              />
              <path
                d={`M${mx + 0.5} 15 Q${mx + 3} 7 ${mx + 5.5} 15 Z`}
                fill="#E2E8F0"
              />
            </g>
          ))}
        </g>
      )}

      {/* 28f. 40mm Acid & Incendiary Rounds */}
      {(itemId === 'ammo_acid_rounds' ||
        itemId === 'ammo_incendiary_rounds') && (
        <g>
          {[14, 26].map((gx) => {
            const isAcid = itemId === 'ammo_acid_rounds';
            return (
              <g key={gx}>
                <rect
                  x={gx}
                  y="20"
                  width="9"
                  height="17"
                  rx="1.2"
                  fill="#334155"
                  stroke="#94A3B8"
                  strokeWidth="1.2"
                />
                <path
                  d={`M${gx} 20 Q${gx + 4.5} 8 ${gx + 9} 20 Z`}
                  fill={isAcid ? '#84CC16' : '#FB923C'}
                  stroke={isAcid ? '#ECFCCB' : '#FFF3B0'}
                  strokeWidth="1.2"
                />
              </g>
            );
          })}
        </g>
      )}

      {/* 28g. Emergency Flashbang & Frag Grenade */}
      {itemId === 'flashbang' && (
        <g>
          <rect x="20" y="7" width="8" height="5" rx="1" fill="#94A3B8" />
          <circle cx="17" cy="10" r="3" stroke="#FFF3B0" strokeWidth="1.4" />
          <rect
            x="15"
            y="12"
            width="18"
            height="27"
            rx="3"
            fill="#1E293B"
            stroke="#67E8F9"
            strokeWidth="1.8"
          />
          <rect x="15" y="18" width="18" height="5" fill="#67E8F9" />
          <circle cx="24" cy="29" r="3" fill="#FFF3B0" />
        </g>
      )}
      {itemId === 'stun_overcharge_cell' && (
        <g>
          <rect
            x="14"
            y="10"
            width="20"
            height="29"
            rx="4"
            fill="#082F49"
            stroke="#67E8F9"
            strokeWidth="1.9"
          />
          <rect x="18" y="6" width="12" height="4" rx="1" fill="#BAE6FD" />
          <polyline
            points="26,14 19,25 24,25 21,35 30,23 25,23"
            fill="#FFF3B0"
            stroke="#2EC4B6"
            strokeWidth="1"
          />
        </g>
      )}

      {itemId === 'frag_grenade' && (
        <g>
          <rect x="20" y="7" width="8" height="5" rx="1" fill="#94A3B8" />
          <circle cx="17" cy="10" r="3" stroke="#F4A261" strokeWidth="1.4" />
          <ellipse
            cx="24"
            cy="26"
            rx="11"
            ry="13"
            fill="#283618"
            stroke="#F4A261"
            strokeWidth="1.7"
          />
          <line x1="14" y1="22" x2="34" y2="22" stroke="#F4A261" strokeWidth="1.2" />
          <line x1="14" y1="29" x2="34" y2="29" stroke="#F4A261" strokeWidth="1.2" />
          <line x1="24" y1="13" x2="24" y2="39" stroke="#F4A261" strokeWidth="1.2" />
        </g>
      )}

      {itemId === 'cryo_canister' && (
        <g>
          <rect x="19" y="6" width="10" height="5" rx="1" fill="#BAE6FD" />
          <circle cx="16" cy="9" r="2.6" stroke="#22D3EE" strokeWidth="1.4" />
          <rect
            x="14"
            y="11"
            width="20"
            height="28"
            rx="4"
            fill="#082F49"
            stroke="#22D3EE"
            strokeWidth="1.8"
          />
          <rect x="14" y="18" width="20" height="6" fill="#22D3EE" opacity="0.32" />
          <line x1="24" y1="15" x2="24" y2="35" stroke="#E0F2FE" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="17" y1="25" x2="31" y2="25" stroke="#E0F2FE" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="19" y1="20" x2="29" y2="30" stroke="#67E8F9" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="29" y1="20" x2="19" y2="30" stroke="#67E8F9" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}

      {itemId === 'glass_bottle' && (
        <g>
          <rect
            x="20.5"
            y="6"
            width="7"
            height="10"
            rx="1.2"
            fill="#082F49"
            stroke="#67E8F9"
            strokeWidth="1.5"
          />
          <rect x="20" y="5" width="8" height="2.6" rx="0.8" fill="#E0F2FE" />
          <path
            d="M20.5 16 L15 22 V38 A2.5 2.5 0 0 0 17.5 40.5 H30.5 A2.5 2.5 0 0 0 33 38 V22 L27.5 16 Z"
            fill="#0C2D3D"
            stroke="#67E8F9"
            strokeWidth="1.8"
          />
          <line
            x1="19"
            y1="23"
            x2="19"
            y2="36"
            stroke="#E0F2FE"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* 28h. High-Grade Gunpowder & Antidote Gel */}
      {itemId === 'high_grade_gunpowder' && (
        <g>
          <rect
            x="12"
            y="11"
            width="24"
            height="28"
            rx="3"
            fill="#291D09"
            stroke="#FFF3B0"
            strokeWidth="1.8"
          />
          <rect x="17" y="6" width="14" height="5" rx="1" fill="#F4A261" />
          <polygon
            points="24,16 31,30 17,30"
            fill="#FFF3B0"
            stroke="#D90429"
            strokeWidth="1.2"
          />
          <text
            x="24"
            y="36"
            textAnchor="middle"
            fill="#FFF3B0"
            fontSize="6.8"
            fontWeight="bold"
            fontFamily="monospace">
            HI-GRD
          </text>
        </g>
      )}

      {itemId === 'antidote_gel' && (
        <g>
          <rect
            x="14"
            y="9"
            width="20"
            height="30"
            rx="4"
            fill="#081C26"
            stroke="#38BDF8"
            strokeWidth="1.8"
          />
          <rect x="18" y="5" width="12" height="4" rx="1" fill="#CBD5E1" />
          <rect x="17" y="13" width="6.5" height="22" rx="1.5" fill="#2EC4B6" />
          <rect x="24.5" y="13" width="6.5" height="22" rx="1.5" fill="#38BDF8" />
          <path
            d="M24 19 V29 M19 24 H29"
            stroke="#FFF3B0"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* 28i. Weapon Upgrade Parts & Custom Upgrade Kit */}
      {(itemId === 'upgrade_extended_barrel' ||
        itemId === 'upgrade_custom_parts' ||
        itemId === 'upgrade_reinforced_stock') && (
        <g>
          <rect
            x="8"
            y="12"
            width="32"
            height="24"
            rx="3"
            fill="#0F172A"
            stroke={
              itemId === 'upgrade_reinforced_stock' ? '#F4A261' : '#67E8F9'
            }
            strokeWidth="1.8"
          />
          {itemId !== 'upgrade_reinforced_stock' ? (
            <>
              <rect x="12" y="19" width="24" height="6" rx="1" fill="#CBD5E1" />
              <line
                x1="15"
                y1="28"
                x2="33"
                y2="28"
                stroke="#67E8F9"
                strokeWidth="2"
              />
            </>
          ) : (
            <>
              <path
                d="M12 29 L22 18 H35 V24 H24 L16 31 Z"
                fill="#F4A261"
              />
            </>
          )}
        </g>
      )}

      {/* 28. Compact Submachine Gun */}
      {itemId === 'smg_compact' && (
        <g>
          <rect
            x="9"
            y="13"
            width="24"
            height="8"
            rx="1.5"
            fill="#334155"
            stroke="#F4A261"
            strokeWidth="1.4"
          />
          <rect x="33" y="15" width="9" height="4" rx="1" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.1" />
          <path d="M5 14 H9 V20 H5 Z" fill="#1E293B" stroke="#64748B" strokeWidth="1.1" />
          <path d="M12 21 L17 21 L15 34 L10 34 Z" fill="#0F172A" stroke="#64748B" strokeWidth="1.2" />
          <path d="M23 21 L28 21 L30 37 L25 38 Z" fill="#1E293B" stroke="#F4A261" strokeWidth="1.3" />
          <circle cx="29" cy="11" r="1.8" fill="#D90429" />
        </g>
      )}

      {/* 29. SMG Subsonic Mag Pack */}
      {itemId === 'ammo_smg' && (
        <g>
          {[12, 21, 30].map((mx) => (
            <rect
              key={mx}
              x={mx}
              y="9"
              width="6"
              height="28"
              rx="1.2"
              fill="#1E293B"
              stroke="#F4A261"
              strokeWidth="1.4"
            />
          ))}
          <rect x="9" y="23" width="30" height="8" rx="1" fill="#0F172A" stroke="#2EC4B6" strokeWidth="1.2" />
          <text x="24" y="29.5" textAnchor="middle" fill="#F4A261" fontSize="7" fontWeight="bold" fontFamily="monospace">
            SMG
          </text>
        </g>
      )}

      {/* 30. Keycards & Scenario Badges */}
      {(itemId === 'keycard_morgue' ||
        itemId === 'keycard_armory' ||
        itemId === 'security_override_card' ||
        itemId === 'lab_access_badge') && (
        <g>
          <rect
            x="7"
            y="13"
            width="34"
            height="22"
            rx="2.5"
            fill="#0F172A"
            stroke={
              itemId === 'keycard_morgue'
                ? '#38BDF8'
                : itemId === 'keycard_armory'
                  ? '#D90429'
                  : itemId === 'lab_access_badge'
                    ? '#67E8F9'
                    : '#FFF3B0'
            }
            strokeWidth="1.8"
          />
          <rect
            x="7"
            y="17"
            width="34"
            height="4.5"
            fill={
              itemId === 'keycard_morgue'
                ? '#0284C7'
                : itemId === 'keycard_armory'
                  ? '#D90429'
                  : itemId === 'lab_access_badge'
                    ? '#2EC4B6'
                    : '#F4A261'
            }
          />
          <rect x="11" y="24" width="7" height="6" rx="1" fill="#FDE68A" />
          <line x1="22" y1="26" x2="36" y2="26" stroke="#E2E8F0" strokeWidth="1.5" />
          <line x1="22" y1="30" x2="31" y2="30" stroke="#94A3B8" strokeWidth="1.3" />
        </g>
      )}

      {/* 31. Octagonal Cryo-Valve Handle */}
      {itemId === 'valve_handle' && (
        <g>
          <circle cx="24" cy="24" r="14" stroke="#F4A261" strokeWidth="3.2" fill="#1C1917" />
          <circle cx="24" cy="24" r="4.5" fill="#F4A261" />
          <line x1="24" y1="10" x2="24" y2="38" stroke="#F4A261" strokeWidth="2.4" />
          <line x1="10" y1="24" x2="38" y2="24" stroke="#F4A261" strokeWidth="2.4" />
        </g>
      )}

      {/* 32. High-Voltage Breaker Fuse / Copper Wire */}
      {itemId === 'copper_wire' && (
        <g>
          <rect x="14" y="8" width="20" height="32" rx="3" fill="#1E293B" stroke="#F4A261" strokeWidth="1.8" />
          <rect x="17" y="4" width="14" height="4" fill="#CBD5E1" />
          <rect x="17" y="40" width="14" height="4" fill="#CBD5E1" />
          <polyline
            points="25,13 20,23 25,23 22,34 28,22 24,22"
            fill="#FFF3B0"
            stroke="#F4A261"
            strokeWidth="1"
          />
        </g>
      )}

      {/* 33. Chemical Reagent, Cryo-Catalyst Base, Botanical Extract & Cryo-Necrosis Neutralizer */}
      {(itemId === 'chem_reagent' ||
        itemId === 'cryo_catalyst_base' ||
        itemId === 'botanical_extract' ||
        itemId === 'cryo_necrosis_neutralizer' ||
        itemId === 'concentrated_herbicide') && (
        <g>
          <path
            d="M19 8 H29 V16 L36 35 A3 3 0 0 1 33 39 H15 A3 3 0 0 1 12 35 L19 16 Z"
            fill="#0B1917"
            stroke={
              itemId === 'cryo_catalyst_base'
                ? '#67E8F9'
                : itemId === 'concentrated_herbicide' ||
                    itemId === 'cryo_necrosis_neutralizer'
                  ? '#2EC4B6'
                  : '#84CC16'
            }
            strokeWidth="1.8"
          />
          <path
            d="M15.5 26 H32.5 L35 35 H13 Z"
            fill={
              itemId === 'cryo_catalyst_base'
                ? '#67E8F9'
                : itemId === 'concentrated_herbicide' ||
                    itemId === 'cryo_necrosis_neutralizer'
                  ? '#2EC4B6'
                  : '#84CC16'
            }
            opacity="0.78"
          />
          <circle cx="23" cy="31" r="1.8" fill="#FFF3B0" />
          <circle cx="27" cy="34" r="1.4" fill="#FFF3B0" />
        </g>
      )}

      {/* 34. Lithium Battery Cell */}
      {itemId === 'lithium_battery' && (
        <g>
          <rect
            x="19"
            y="6"
            width="10"
            height="4"
            rx="1"
            fill="#F4A261"
            stroke="#FFF3B0"
            strokeWidth="1.1"
          />
          <rect
            x="14"
            y="10"
            width="20"
            height="30"
            rx="3"
            fill="#141E2B"
            stroke="#FFF3B0"
            strokeWidth="1.8"
          />
          <rect x="14" y="14" width="20" height="6" fill="#F4A261" opacity="0.85" />
          <polygon
            points="25.5,18 19.5,27 24,27 22,36 29,25.5 24.5,25.5"
            fill="#FFF3B0"
            stroke="#07090D"
            strokeWidth="0.9"
          />
        </g>
      )}

      {/* 35. Tactical Lens & Maintenance Kit */}
      {itemId === 'lens_repair_kit' && (
        <g>
          <rect
            x="9"
            y="13"
            width="30"
            height="23"
            rx="3"
            fill="#0F1B29"
            stroke="#67E8F9"
            strokeWidth="1.7"
          />
          <circle
            cx="21"
            cy="24.5"
            r="7.5"
            fill="#082F49"
            stroke="#BAE6FD"
            strokeWidth="1.6"
          />
          <line
            x1="17"
            y1="21"
            x2="24"
            y2="28"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M30 17 L36 19 L34 31 L28 29 Z"
            fill="#2EC4B6"
            stroke="#A7F3D0"
            strokeWidth="1.1"
          />
        </g>
      )}

      {/* 36. Experimental Rail-Pistol & AEGIS-00 Gravity/Shock Disruptor */}
      {(itemId === 'rail_pistol' || itemId === 'aegis_disruptor') && (
        <g>
          <rect
            x="6"
            y="13"
            width="33"
            height="10"
            rx="2"
            fill="#111827"
            stroke={itemId === 'aegis_disruptor' ? '#C084FC' : '#67E8F9'}
            strokeWidth="1.7"
          />
          <line
            x1="14"
            y1="17.5"
            x2="43"
            y2="17.5"
            stroke={itemId === 'aegis_disruptor' ? '#E879F9' : '#2EC4B6'}
            strokeWidth="2.6"
          />
          <circle
            cx="40"
            cy="17.5"
            r="3.2"
            fill={itemId === 'aegis_disruptor' ? '#FFF3B0' : '#67E8F9'}
          />
          <path
            d="M9 23 L17 23 L14 37 L7 36 Z"
            fill="#0F172A"
            stroke="#94A3B8"
            strokeWidth="1.3"
          />
        </g>
      )}

      {/* 37. Tactical Laser-Focus Module */}
      {itemId === 'upgrade_laser_focus' && (
        <g>
          <rect
            x="9"
            y="14"
            width="28"
            height="20"
            rx="3"
            fill="#0B1622"
            stroke="#2EC4B6"
            strokeWidth="1.8"
          />
          <circle cx="23" cy="24" r="6" stroke="#FF2442" strokeWidth="1.6" />
          <circle cx="23" cy="24" r="2" fill="#FFF3B0" />
          <line x1="37" y1="24" x2="45" y2="24" stroke="#FF2442" strokeWidth="1.8" />
        </g>
      )}

      {/* 38. Tarnished Bone Key */}
      {itemId === 'tarnished_bone_key' && (
        <g>
          <circle cx="14" cy="20" r="4.5" fill="#FACC15" stroke="#FEF08A" strokeWidth="1.2" />
          <circle cx="14" cy="28" r="4.5" fill="#FACC15" stroke="#FEF08A" strokeWidth="1.2" />
          <rect x="16" y="21.5" width="22" height="5" rx="1.5" fill="#EAB308" />
          <rect x="31" y="26.5" width="3" height="5" fill="#FACC15" />
          <rect x="35.5" y="26.5" width="3" height="6" fill="#FACC15" />
        </g>
      )}

      {/* 39. Glowing Stellar Capacitors #1-#3 */}
      {(itemId === 'stellar_capacitor_1' ||
        itemId === 'stellar_capacitor_2' ||
        itemId === 'stellar_capacitor_3') && (
        <g>
          <polygon
            points="24,7 36,16 32,38 16,38 12,16"
            fill="#082F49"
            stroke="#67E8F9"
            strokeWidth="1.8"
          />
          <polygon
            points="24,13 27,21 35,24 27,27 24,35 21,27 13,24 21,21"
            fill="#FFF3B0"
            stroke="#2EC4B6"
            strokeWidth="1"
          />
        </g>
      )}

      {/* 40a. Zone 1 Key Tools & Credentials */}
      {itemId === 'bolt_cutters' && (
        <g>
          <line x1="11" y1="38" x2="22" y2="20" stroke="#D90429" strokeWidth="4.2" strokeLinecap="round" />
          <line x1="37" y1="38" x2="26" y2="20" stroke="#D90429" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M18 20 L21 9 L24 14 L27 9 L30 20 Z" fill="#CBD5E1" stroke="#0F172A" strokeWidth="1.2" />
          <circle cx="24" cy="20" r="3.2" fill="#F4A261" />
        </g>
      )}
      {(itemId === 'f1_herbicide_reagent' || itemId === 'f1_herbicide_spray') && (
        <g>
          <rect
            x="14"
            y="15"
            width="20"
            height="24"
            rx="4"
            fill="#0F1B1A"
            stroke={itemId === 'f1_herbicide_spray' ? '#2EC4B6' : '#84CC16'}
            strokeWidth="1.8"
          />
          <rect x="20" y="9" width="8" height="6" rx="1" fill="#94A3B8" />
          <path d="M28 11 H36 L34 15" stroke="#F4A261" strokeWidth="1.8" fill="none" />
          <rect
            x="17"
            y="23"
            width="14"
            height="13"
            rx="2"
            fill={itemId === 'f1_herbicide_spray' ? '#2EC4B6' : '#84CC16'}
            opacity="0.82"
          />
        </g>
      )}
      {itemId === 'silver_directors_key' && (
        <g>
          <circle cx="15" cy="24" r="7" fill="#1E293B" stroke="#E2E8F0" strokeWidth="2.2" />
          <circle cx="15" cy="24" r="2.5" fill="#67E8F9" />
          <rect x="22" y="22" width="18" height="4" rx="1" fill="#E2E8F0" />
          <rect x="32" y="26" width="3" height="5" fill="#CBD5E1" />
          <rect x="37" y="26" width="3" height="6.5" fill="#CBD5E1" />
        </g>
      )}
      {itemId === 'cryo_keycard' && (
        <g>
          <rect
            x="7"
            y="13"
            width="34"
            height="22"
            rx="2.5"
            fill="#082F49"
            stroke="#67E8F9"
            strokeWidth="1.8"
          />
          <rect x="7" y="17" width="34" height="4" fill="#0284C7" />
          <text
            x="24"
            y="31"
            textAnchor="middle"
            fill="#E0F2FE"
            fontSize="7.5"
            fontWeight="bold"
            fontFamily="monospace">
            CRYO-B2
          </text>
        </g>
      )}
      {itemId === 'unexposed_film_roll' && (
        <g>
          <rect
            x="12"
            y="12"
            width="20"
            height="25"
            rx="3"
            fill="#1E293B"
            stroke="#F4A261"
            strokeWidth="1.8"
          />
          <rect x="17" y="8" width="10" height="4" rx="1" fill="#94A3B8" />
          <path d="M32 18 H39 V31 H32 Z" fill="#78350F" stroke="#F4A261" strokeWidth="1.3" />
          <text
            x="22"
            y="28"
            textAnchor="middle"
            fill="#FFF3B0"
            fontSize="7"
            fontWeight="bold"
            fontFamily="monospace">
            35MM
          </text>
        </g>
      )}
      {itemId === 'developed_vault_photo' && (
        <g>
          <rect
            x="9"
            y="10"
            width="30"
            height="28"
            rx="2"
            fill="#E2E8F0"
            stroke="#2EC4B6"
            strokeWidth="1.8"
          />
          <rect x="12" y="13" width="24" height="16" fill="#0F172A" />
          <text
            x="24"
            y="24"
            textAnchor="middle"
            fill="#2EC4B6"
            fontSize="7.5"
            fontWeight="bold"
            fontFamily="monospace">
            PIN✓
          </text>
        </g>
      )}
      {itemId === 'fuse_400a' && (
        <g>
          <rect
            x="13"
            y="9"
            width="22"
            height="30"
            rx="3"
            fill="#291D09"
            stroke="#FFF3B0"
            strokeWidth="1.8"
          />
          <rect x="16" y="5" width="16" height="4" fill="#CBD5E1" />
          <rect x="16" y="39" width="16" height="4" fill="#CBD5E1" />
          <text
            x="24"
            y="27"
            textAnchor="middle"
            fill="#FFF3B0"
            fontSize="7.5"
            fontWeight="bold"
            fontFamily="monospace">
            400A
          </text>
        </g>
      )}
      {itemId === 'neural_collar_schematic' && (
        <g>
          <rect
            x="8"
            y="10"
            width="32"
            height="28"
            rx="2.5"
            fill="#0F172A"
            stroke="#C084FC"
            strokeWidth="1.8"
          />
          <circle cx="24" cy="24" r="7.5" stroke="#67E8F9" strokeWidth="1.8" fill="none" />
          <circle cx="24" cy="16.5" r="2.2" fill="#FF2442" />
        </g>
      )}
      {(itemId === 'armory_code_1f' || itemId === 'daniel_vance_id') && (
        <g>
          <rect
            x="7"
            y="13"
            width="34"
            height="22"
            rx="2.5"
            fill="#0F172A"
            stroke={itemId === 'armory_code_1f' ? '#FF4D6D' : '#FCA5A5'}
            strokeWidth="1.8"
          />
          <rect
            x="7"
            y="17"
            width="34"
            height="4"
            fill={itemId === 'armory_code_1f' ? '#D90429' : '#991B1B'}
          />
          <text
            x="24"
            y="31"
            textAnchor="middle"
            fill="#FFF3B0"
            fontSize="7.5"
            fontWeight="bold"
            fontFamily="monospace">
            {itemId === 'armory_code_1f' ? 'VAULT-11' : 'D.VANCE'}
          </text>
        </g>
      )}
      {itemId === 'daniel_vance_visor_radio' && (
        <g>
          {/* Shattered Riot Visor & Sector 4 Radio */}
          <path
            d="M8 14 Q24 9 36 16 L33 28 Q22 32 10 26 Z"
            fill="#0F172A"
            stroke="#67E8F9"
            strokeWidth="1.7"
          />
          <polyline
            points="15,15 21,21 17,26"
            stroke="#BAE6FD"
            strokeWidth="1.3"
            fill="none"
          />
          <rect
            x="27"
            y="20"
            width="12"
            height="18"
            rx="2"
            fill="#1E293B"
            stroke="#2EC4B6"
            strokeWidth="1.5"
          />
          <line
            x1="36"
            y1="10"
            x2="36"
            y2="20"
            stroke="#CBD5E1"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="33" cy="25" r="2" fill="#2EC4B6" />
        </g>
      )}
      {itemId === 'b2_override_keycard' && (
        <g>
          <rect
            x="7"
            y="13"
            width="34"
            height="22"
            rx="2.5"
            fill="#1C1408"
            stroke="#F4A261"
            strokeWidth="1.8"
          />
          <rect x="7" y="17" width="34" height="4" fill="#D97706" />
          <text
            x="24"
            y="31"
            textAnchor="middle"
            fill="#FFF3B0"
            fontSize="7"
            fontWeight="bold"
            fontFamily="monospace">
            B2-OVR
          </text>
        </g>
      )}
      {itemId === 'brass_family_locket' && (
        <g>
          <circle cx="24" cy="10" r="3" stroke="#FACC15" strokeWidth="1.5" fill="none" />
          <ellipse
            cx="24"
            cy="26"
            rx="12"
            ry="13"
            fill="#422006"
            stroke="#FACC15"
            strokeWidth="2"
          />
          <ellipse
            cx="24"
            cy="26"
            rx="8.5"
            ry="9.5"
            fill="#713F12"
            stroke="#FEF08A"
            strokeWidth="1"
          />
          <path
            d="M24 31 C19 27 19 22 22 21 C23.5 21 24 22.5 24 22.5 C24 22.5 24.5 21 26 21 C29 22 29 27 24 31 Z"
            fill="#FEF08A"
          />
        </g>
      )}
      {itemId === 'master_cryo_catalyst' && (
        <g>
          <rect
            x="17"
            y="9"
            width="14"
            height="30"
            rx="5"
            fill="#082F49"
            stroke="#38BDF8"
            strokeWidth="1.9"
          />
          <rect x="19" y="5" width="10" height="4" rx="1" fill="#BAE6FD" />
          <rect x="19" y="16" width="10" height="19" rx="2.5" fill="#0EA5E9" />
          <circle cx="24" cy="25" r="3.2" fill="#E0F2FE" />
        </g>
      )}
      {itemId === 'aegis_whistleblower_drive' && (
        <g>
          <rect
            x="13"
            y="14"
            width="22"
            height="25"
            rx="2.5"
            fill="#0B1622"
            stroke="#2EC4B6"
            strokeWidth="1.8"
          />
          <rect x="18" y="7" width="12" height="7" rx="1" fill="#CBD5E1" />
          <circle cx="24" cy="25" r="4.5" fill="#2EC4B6" />
          <line x1="17" y1="33" x2="31" y2="33" stroke="#FFF3B0" strokeWidth="1.8" />
        </g>
      )}
      {itemId === 'tactical_compensator_9mm' && (
        <g>
          <rect
            x="8"
            y="17"
            width="32"
            height="14"
            rx="2"
            fill="#1E293B"
            stroke="#67E8F9"
            strokeWidth="1.8"
          />
          <rect x="14" y="20" width="5" height="8" fill="#67E8F9" />
          <rect x="22" y="20" width="5" height="8" fill="#67E8F9" />
          <rect x="30" y="20" width="5" height="8" fill="#67E8F9" />
        </g>
      )}

      {/* 40b. Necrogenesis Master Ledger (B2-12 Executive Data Archive) */}
      {itemId === 'necrogenesis_master_ledger' && (
        <g>
          <rect
            x="9"
            y="8"
            width="30"
            height="32"
            rx="2.5"
            fill="#141826"
            stroke="#FACC15"
            strokeWidth="1.9"
          />
          <line x1="15" y1="8" x2="15" y2="40" stroke="#FACC15" strokeWidth="1.4" />
          <circle cx="27" cy="21" r="5.5" stroke="#2EC4B6" strokeWidth="1.6" />
          <circle cx="27" cy="21" r="2" fill="#FF2442" />
          <line x1="19" y1="32" x2="35" y2="32" stroke="#FFF3B0" strokeWidth="1.6" />
        </g>
      )}

      {/* 41. Chem Fluid */}
      {itemId === 'chem_fluid' && (
        <g>
          <rect
            x="16"
            y="14"
            width="16"
            height="24"
            rx="3.5"
            fill="#07191C"
            stroke="#2EC4B6"
            strokeWidth="1.8"
          />
          <rect x="19.5" y="7" width="9" height="7" rx="1.2" fill="#94A3B8" />
          <rect x="18" y="21" width="12" height="14" rx="2" fill="#2EC4B6" opacity="0.85" />
          <rect x="16" y="24" width="16" height="4" fill="#F4A261" opacity="0.85" />
          <circle cx="22" cy="31" r="1.4" fill="#E0F2FE" />
          <circle cx="26" cy="29" r="1.1" fill="#E0F2FE" />
        </g>
      )}

      {/* 42. Scrap Metal */}
      {itemId === 'scrap_metal' && (
        <g>
          <polygon
            points="9,26 18,12 31,14 39,25 32,37 14,36"
            fill="#1E293B"
            stroke="#94A3B8"
            strokeWidth="1.7"
          />
          <polygon
            points="14,22 23,16 33,21 26,33 16,31"
            fill="#334155"
            stroke="#F4A261"
            strokeWidth="1.3"
          />
          <circle cx="23" cy="24" r="3.2" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.4" />
          <circle cx="15" cy="18" r="1.6" fill="#F4A261" />
          <circle cx="32" cy="29" r="1.6" fill="#F4A261" />
        </g>
      )}

      {/* 43. First-Aid Med-Spray */}
      {itemId === 'med_spray' && (
        <g>
          <rect
            x="15"
            y="14"
            width="18"
            height="26"
            rx="3"
            fill="#0B2321"
            stroke="#2EC4B6"
            strokeWidth="1.8"
          />
          <rect x="19" y="8" width="10" height="6" rx="1.5" fill="#E2E8F0" />
          <path d="M29 10 H36" stroke="#F4A261" strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M24 21 V33 M18 27 H30"
            stroke="#FF4D6D"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* 44. Detox Bio-Booster */}
      {itemId === 'detox_bio_booster' && (
        <g>
          <rect
            x="14"
            y="10"
            width="20"
            height="28"
            rx="5"
            fill="#06221B"
            stroke="#10B981"
            strokeWidth="1.8"
          />
          <rect x="19" y="5" width="10" height="5" rx="1" fill="#67E8F9" />
          <rect x="17.5" y="15" width="6" height="19" rx="1.5" fill="#10B981" />
          <rect x="24.5" y="15" width="6" height="19" rx="1.5" fill="#38BDF8" />
          <path
            d="M24 19 L28 24 L24 29 L20 24 Z"
            fill="#FFF3B0"
          />
        </g>
      )}

      {/* 45. Sub-Zero Cryo-Rifle */}
      {itemId === 'cryo_rifle' && (
        <g>
          <path
            d="M5 24 L13 20 L14 27 L6 33 Z"
            fill="#0F172A"
            stroke="#67E8F9"
            strokeWidth="1.3"
          />
          <rect
            x="13"
            y="15"
            width="28"
            height="7"
            rx="1.5"
            fill="#1E293B"
            stroke="#67E8F9"
            strokeWidth="1.5"
          />
          <rect x="20" y="16.5" width="14" height="3.5" rx="1" fill="#38BDF8" />
          <rect x="35" y="14" width="8" height="4" rx="1" fill="#BAE6FD" />
          <rect x="19" y="22" width="7" height="9" rx="1" fill="#082F49" stroke="#2EC4B6" strokeWidth="1.2" />
        </g>
      )}

      {/* 46. Cryo-Rifle Cells */}
      {itemId === 'ammo_cryo_cell' && (
        <g>
          {[12, 21, 30].map((cx) => (
            <g key={cx}>
              <rect
                x={cx}
                y="11"
                width="6.5"
                height="24"
                rx="1.5"
                fill="#082F49"
                stroke="#67E8F9"
                strokeWidth="1.4"
              />
              <rect x={cx + 1.2} y="16" width="4" height="14" rx="1" fill="#38BDF8" />
              <rect x={cx + 1} y="8.5" width="4.5" height="2.5" fill="#E0F2FE" />
            </g>
          ))}
        </g>
      )}

      {/* 47. Shock-Wire Snare */}
      {itemId === 'shock_wire_snare' && (
        <g>
          <circle
            cx="24"
            cy="25"
            r="14"
            fill="#081624"
            stroke="#38BDF8"
            strokeWidth="2"
            strokeDasharray="4 2.5"
          />
          <circle cx="24" cy="25" r="8" stroke="#67E8F9" strokeWidth="1.6" fill="#0F172A" />
          <polyline
            points="25,13 20,24 25,24 22,36 29,23 24,23"
            fill="#FFF3B0"
            stroke="#38BDF8"
            strokeWidth="1"
          />
        </g>
      )}

      {/* 40. Architect Override Keycard [00] */}
      {itemId === 'architect_override_card' && (
        <g>
          <rect
            x="7"
            y="13"
            width="34"
            height="22"
            rx="2.5"
            fill="#140C24"
            stroke="#C084FC"
            strokeWidth="1.8"
          />
          <rect x="7" y="17" width="34" height="4.5" fill="#9333EA" />
          <text
            x="24"
            y="31"
            textAnchor="middle"
            fill="#FFF3B0"
            fontSize="9"
            fontWeight="bold"
            fontFamily="monospace">
            SEC-00
          </text>
        </g>
      )}
    </svg>
  );
};

/**
 * Draws crisp procedural icons directly onto the 2D gameplay Canvas for world pickups.
 */
export function drawCanvasItemIcon(
  ctx: CanvasRenderingContext2D,
  itemId: ItemId,
  cx: number,
  cy: number,
  size = 28,
): void {
  const s = size / 32;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);

  // Crisp dark badge backing for floor legibility
  ctx.fillStyle = 'rgba(9, 13, 20, 0.86)';
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();

  switch (itemId) {
    case 'ammo_38': {
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.fillStyle = '#F4A261';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 6.2, Math.sin(a) * 6.2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'blue_herb': {
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(0, 9);
      ctx.quadraticCurveTo(-9, -2, -7, -8);
      ctx.quadraticCurveTo(-1, -5, 0, 4);
      ctx.quadraticCurveTo(1, -5, 7, -8);
      ctx.quadraticCurveTo(9, -2, 0, 9);
      ctx.fill();
      ctx.fillStyle = '#BAE6FD';
      ctx.beginPath();
      ctx.ellipse(0, -2, 2.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'tactical_pouch': {
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#2EC4B6';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-10, -8, 20, 17, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(-6, -5, 3, 5);
      ctx.fillRect(3, -5, 3, 5);
      ctx.fillStyle = '#2EC4B6';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('+2', 0, 6.5);
      break;
    }
    case 'drop_leg_holster': {
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-7, -7);
      ctx.lineTo(7, -7);
      ctx.lineTo(5, 10);
      ctx.lineTo(-5, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2EC4B6';
      ctx.fillRect(-3, -1, 6, 4);
      break;
    }
    case 'bio_stimulant': {
      ctx.strokeStyle = '#D90429';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7, 7);
      ctx.lineTo(5, -5);
      ctx.stroke();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(5, -5);
      ctx.lineTo(10, -10);
      ctx.stroke();
      ctx.strokeStyle = '#2EC4B6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -7);
      ctx.lineTo(-6, -1);
      ctx.moveTo(-9, -4);
      ctx.lineTo(-3, -4);
      ctx.stroke();
      break;
    }
    case 'field_manual': {
      ctx.fillStyle = '#172536';
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-8, -10, 16, 20);
      ctx.strokeRect(-8, -10, 16, 20);
      ctx.strokeStyle = '#D90429';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(1, -1, 4, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'endurance_stim': {
      ctx.fillStyle = '#1F1A10';
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-6, -10, 12, 20, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.moveTo(1.5, -6);
      ctx.lineTo(-3.5, 1);
      ctx.lineTo(0, 1);
      ctx.lineTo(-1.5, 7);
      ctx.lineTo(3.5, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'pistol_9mm': {
      ctx.fillStyle = '#475569';
      ctx.fillRect(-9, -5, 18, 5);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-8, 0, 5, 8);
      ctx.fillStyle = '#D90429';
      ctx.beginPath();
      ctx.arc(9, 1, 1.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'revolver_38': {
      ctx.fillStyle = '#64748B';
      ctx.fillRect(-2, -5, 11, 4);
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(-5, -5, 5, 5);
      ctx.fillStyle = '#5C3A24';
      ctx.fillRect(-9, -1, 5, 8);
      break;
    }
    case 'combat_knife': {
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-2, 2);
      ctx.lineTo(9, -9);
      ctx.stroke();
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-8, 8);
      ctx.lineTo(-2, 2);
      ctx.stroke();
      break;
    }
    case 'stun_baton': {
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-8, 8);
      ctx.lineTo(6, -6);
      ctx.stroke();
      ctx.strokeStyle = '#2EC4B6';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(8, -8, 3, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'emblem_sun': {
      ctx.fillStyle = '#271B0E';
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 - Math.PI / 2;
        const px = Math.cos(a) * 11;
        const py = Math.sin(a) * 11;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F4A261';
      ctx.beginPath();
      ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFF3B0';
      ctx.lineWidth = 1.4;
      for (let r = 0; r < 8; r++) {
        const ra = (r * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ra) * 5.2, Math.sin(ra) * 5.2);
        ctx.lineTo(Math.cos(ra) * 8, Math.sin(ra) * 8);
        ctx.stroke();
      }
      break;
    }
    case 'emblem_moon': {
      ctx.fillStyle = '#0C1926';
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 - Math.PI / 2;
        const px = Math.cos(a) * 11;
        const py = Math.sin(a) * 11;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#67E8F9';
      ctx.beginPath();
      ctx.arc(-1, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0C1926';
      ctx.beginPath();
      ctx.arc(2.2, -1.5, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'emblem_star': {
      ctx.fillStyle = '#141826';
      ctx.strokeStyle = '#FFF3B0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 - Math.PI / 2;
        const px = Math.cos(a) * 11;
        const py = Math.sin(a) * 11;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4 - Math.PI / 2;
        const rad = k % 2 === 0 ? 7.5 : 2.8;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'shotgun_riot': {
      ctx.fillStyle = '#5C3A24';
      ctx.fillRect(-11, 0, 7, 5);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(-5, -3, 17, 3.5);
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(0, 0.5, 8, 3);
      break;
    }
    case 'grenade_launcher': {
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#84CC16';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-6, -5, 9, 10);
      ctx.strokeRect(-6, -5, 9, 10);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(3, -3.5, 9, 5);
      break;
    }
    case 'magnum_44': {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(-2, -5, 13, 4);
      ctx.fillStyle = '#FFF3B0';
      ctx.fillRect(-6, -4, 5, 5);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(-10, 0, 5, 8);
      break;
    }
    case 'ammo_shotgun': {
      for (const sx of [-6, 0, 6]) {
        ctx.fillStyle = '#D90429';
        ctx.fillRect(sx - 2, -8, 4, 11);
        ctx.fillStyle = '#F4A261';
        ctx.fillRect(sx - 2, 3, 4, 5);
      }
      break;
    }
    case 'ammo_magnum': {
      for (const mx of [-6, 0, 6]) {
        ctx.fillStyle = '#FFF3B0';
        ctx.fillRect(mx - 2, -6, 4, 13);
      }
      break;
    }
    case 'ammo_acid_rounds':
    case 'ammo_incendiary_rounds': {
      const col = itemId === 'ammo_acid_rounds' ? '#84CC16' : '#FB923C';
      for (const gx of [-4.5, 4.5]) {
        ctx.fillStyle = '#475569';
        ctx.fillRect(gx - 3, -1, 6, 9);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(gx, -2, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'flashbang':
    case 'stun_overcharge_cell': {
      ctx.fillStyle =
        itemId === 'stun_overcharge_cell' ? '#082F49' : '#1E293B';
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-6, -9, 12, 18);
      ctx.strokeRect(-6, -9, 12, 18);
      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'cryo_keycard':
    case 'developed_vault_photo':
    case 'neural_collar_schematic': {
      const col =
        itemId === 'cryo_keycard'
          ? '#67E8F9'
          : itemId === 'developed_vault_photo'
            ? '#2EC4B6'
            : '#C084FC';
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.8;
      ctx.fillRect(-10, -7, 20, 14);
      ctx.strokeRect(-10, -7, 20, 14);
      ctx.fillStyle = col;
      ctx.fillRect(-10, -4, 20, 3);
      break;
    }
    case 'unexposed_film_roll':
    case 'fuse_400a': {
      const col = itemId === 'fuse_400a' ? '#FFF3B0' : '#F4A261';
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.8;
      ctx.fillRect(-6, -9, 12, 18);
      ctx.strokeRect(-6, -9, 12, 18);
      ctx.fillStyle = col;
      ctx.fillRect(-4, -3, 8, 6);
      break;
    }
    case 'frag_grenade': {
      ctx.fillStyle = '#283618';
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 1, 7, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'cryo_canister': {
      ctx.fillStyle = '#082F49';
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-6, -9, 12, 18, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(-3, -11, 6, 2.5);
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(0, 5);
      ctx.moveTo(-4, 0);
      ctx.lineTo(4, 0);
      ctx.stroke();
      break;
    }
    case 'glass_bottle': {
      ctx.fillStyle = '#082F49';
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1.7;
      ctx.fillRect(-2.5, -10.5, 5, 5);
      ctx.strokeRect(-2.5, -10.5, 5, 5);
      ctx.beginPath();
      ctx.roundRect(-5.5, -5.5, 11, 15.5, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-2.5, -3);
      ctx.lineTo(-2.5, 7);
      ctx.stroke();
      break;
    }
    case 'high_grade_gunpowder': {
      ctx.fillStyle = '#291D09';
      ctx.strokeStyle = '#FFF3B0';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-7, -8, 14, 17);
      ctx.strokeRect(-7, -8, 14, 17);
      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(5, 5);
      ctx.lineTo(-5, 5);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'antidote_gel': {
      ctx.fillStyle = '#081C26';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-6, -9, 12, 18);
      ctx.strokeRect(-6, -9, 12, 18);
      ctx.fillStyle = '#2EC4B6';
      ctx.fillRect(-4, -6, 3.5, 12);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(0.5, -6, 3.5, 12);
      break;
    }
    case 'upgrade_extended_barrel':
    case 'upgrade_custom_parts':
    case 'upgrade_reinforced_stock': {
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle =
        itemId === 'upgrade_reinforced_stock' ? '#F4A261' : '#67E8F9';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-9, -7, 18, 14);
      ctx.strokeRect(-9, -7, 18, 14);
      ctx.fillStyle =
        itemId === 'upgrade_reinforced_stock' ? '#F4A261' : '#67E8F9';
      ctx.fillRect(-6, -2, 12, 4);
      break;
    }
    case 'necrogenesis_master_ledger': {
      ctx.fillStyle = '#141826';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.9;
      ctx.fillRect(-8.5, -10, 17, 20);
      ctx.strokeRect(-8.5, -10, 17, 20);
      ctx.strokeStyle = '#2EC4B6';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(1, -1, 4.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FF2442';
      ctx.beginPath();
      ctx.arc(1, -1, 1.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'smg_compact': {
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = 1.4;
      ctx.fillRect(-9, -5, 16, 5);
      ctx.strokeRect(-9, -5, 16, 5);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(7, -4, 5, 3);
      ctx.fillRect(-6, 0, 4, 7);
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(1, 0, 3.5, 9);
      break;
    }
    case 'ammo_smg': {
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-8, -9, 5, 18);
      ctx.strokeRect(-8, -9, 5, 18);
      ctx.fillRect(-2, -9, 5, 18);
      ctx.strokeRect(-2, -9, 5, 18);
      ctx.fillRect(4, -9, 5, 18);
      ctx.strokeRect(4, -9, 5, 18);
      break;
    }
    case 'keycard_morgue':
    case 'keycard_armory':
    case 'security_override_card':
    case 'lab_access_badge': {
      const col =
        itemId === 'keycard_morgue'
          ? '#38BDF8'
          : itemId === 'keycard_armory'
            ? '#D90429'
            : itemId === 'lab_access_badge'
              ? '#67E8F9'
              : '#FFF3B0';
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.8;
      ctx.fillRect(-10, -7, 20, 14);
      ctx.strokeRect(-10, -7, 20, 14);
      ctx.fillStyle = col;
      ctx.fillRect(-10, -4, 20, 3);
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(-7, 1, 4, 3.5);
      break;
    }
    case 'valve_handle': {
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.moveTo(-9, 0);
      ctx.lineTo(9, 0);
      ctx.moveTo(0, -9);
      ctx.lineTo(0, 9);
      ctx.stroke();
      break;
    }
    case 'copper_wire': {
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-6, -10, 12, 20);
      ctx.strokeRect(-6, -10, 12, 20);
      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'chem_reagent':
    case 'cryo_catalyst_base':
    case 'botanical_extract':
    case 'cryo_necrosis_neutralizer':
    case 'concentrated_herbicide': {
      const c =
        itemId === 'cryo_catalyst_base'
          ? '#67E8F9'
          : itemId === 'concentrated_herbicide' ||
              itemId === 'cryo_necrosis_neutralizer'
            ? '#2EC4B6'
            : '#84CC16';
      ctx.strokeStyle = c;
      ctx.fillStyle = c;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-3, -9);
      ctx.lineTo(3, -9);
      ctx.lineTo(8, 8);
      ctx.lineTo(-8, 8);
      ctx.closePath();
      ctx.stroke();
      ctx.globalAlpha = 0.55;
      ctx.fill();
      break;
    }
    case 'lithium_battery': {
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(-3.5, -11, 7, 3);
      ctx.fillStyle = '#141E2B';
      ctx.strokeStyle = '#FFF3B0';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-6.5, -8, 13, 18, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(-5.5, -6, 11, 4);
      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.moveTo(1.5, -2);
      ctx.lineTo(-3, 3);
      ctx.lineTo(0, 3);
      ctx.lineTo(-1.5, 8);
      ctx.lineTo(3.5, 2);
      ctx.lineTo(0.5, 2);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'bolt_cutters': {
      ctx.strokeStyle = '#D90429';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-7, 9);
      ctx.lineTo(-1, -1);
      ctx.moveTo(7, 9);
      ctx.lineTo(1, -1);
      ctx.stroke();
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.moveTo(-4, -1);
      ctx.lineTo(-2, -9);
      ctx.lineTo(0, -5);
      ctx.lineTo(2, -9);
      ctx.lineTo(4, -1);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'f1_herbicide_reagent':
    case 'f1_herbicide_spray': {
      const col = itemId === 'f1_herbicide_spray' ? '#2EC4B6' : '#84CC16';
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-6, -6, 12, 15, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.fillRect(-4, -1, 8, 8);
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(-2, -10, 6, 4);
      break;
    }
    case 'silver_directors_key': {
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-5, 0, 4.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(-1, -1.5, 11, 3);
      ctx.fillRect(5, 1.5, 2, 3.5);
      ctx.fillRect(8, 1.5, 2, 4.5);
      break;
    }
    case 'armory_code_1f':
    case 'daniel_vance_id': {
      const col = itemId === 'armory_code_1f' ? '#FF4D6D' : '#FCA5A5';
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.8;
      ctx.fillRect(-10, -7, 20, 14);
      ctx.strokeRect(-10, -7, 20, 14);
      ctx.fillStyle = '#D90429';
      ctx.fillRect(-10, -4, 20, 3);
      break;
    }
    case 'daniel_vance_visor_radio': {
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1.7;
      ctx.fillRect(-10, -6, 14, 11);
      ctx.strokeRect(-10, -6, 14, 11);
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#2EC4B6';
      ctx.fillRect(2, -4, 7, 12);
      ctx.strokeRect(2, -4, 7, 12);
      break;
    }
    case 'b2_override_keycard':
    case 'aegis_whistleblower_drive': {
      const col = itemId === 'b2_override_keycard' ? '#F4A261' : '#2EC4B6';
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.8;
      ctx.fillRect(-9, -7, 18, 14);
      ctx.strokeRect(-9, -7, 18, 14);
      ctx.fillStyle = col;
      ctx.fillRect(-6, -2, 12, 4);
      break;
    }
    case 'brass_family_locket': {
      ctx.fillStyle = '#422006';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(0, 1, 8, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(0, 1, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'master_cryo_catalyst': {
      ctx.fillStyle = '#082F49';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-5, -9, 10, 18);
      ctx.strokeRect(-5, -9, 10, 18);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-3.5, -2, 7, 9);
      break;
    }
    case 'tactical_compensator_9mm': {
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-9, -5, 18, 10);
      ctx.strokeRect(-9, -5, 18, 10);
      ctx.fillStyle = '#67E8F9';
      ctx.fillRect(-5, -2, 3, 4);
      ctx.fillRect(0, -2, 3, 4);
      ctx.fillRect(5, -2, 3, 4);
      break;
    }
    case 'chem_fluid': {
      ctx.fillStyle = '#07191C';
      ctx.strokeStyle = '#2EC4B6';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-6.5, -7, 13, 16, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(-3.5, -11, 7, 4);
      ctx.fillStyle = '#2EC4B6';
      ctx.fillRect(-4.5, -1, 9, 8);
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(-5.5, 1, 11, 2.6);
      break;
    }
    case 'scrap_metal': {
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#F4A261';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-9, 2);
      ctx.lineTo(-3, -8);
      ctx.lineTo(7, -6);
      ctx.lineTo(10, 3);
      ctx.lineTo(3, 9);
      ctx.lineTo(-7, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'med_spray': {
      ctx.fillStyle = '#0B2321';
      ctx.strokeStyle = '#2EC4B6';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-6, -8, 12, 17);
      ctx.strokeRect(-6, -8, 12, 17);
      ctx.strokeStyle = '#FF4D6D';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(0, 4);
      ctx.moveTo(-4, 0);
      ctx.lineTo(4, 0);
      ctx.stroke();
      break;
    }
    case 'detox_bio_booster': {
      ctx.fillStyle = '#06221B';
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-6.5, -9, 13, 18, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-3.5, -5, 7, 10);
      break;
    }
    case 'cryo_rifle': {
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-10, -4, 21, 5);
      ctx.strokeRect(-10, -4, 21, 5);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-3, -2.5, 10, 2.2);
      ctx.fillStyle = '#082F49';
      ctx.fillRect(-6, 1, 5, 6);
      break;
    }
    case 'ammo_cryo_cell': {
      for (const cx of [-6, 0, 6]) {
        ctx.fillStyle = '#082F49';
        ctx.strokeStyle = '#67E8F9';
        ctx.lineWidth = 1.2;
        ctx.fillRect(cx - 2, -7, 4, 14);
        ctx.strokeRect(cx - 2, -7, 4, 14);
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(cx - 1.2, -3, 2.4, 7);
      }
      break;
    }
    case 'shock_wire_snare': {
      ctx.fillStyle = '#081624';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'lens_repair_kit': {
      ctx.fillStyle = '#0F1B29';
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-9.5, -7.5, 19, 15, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#082F49';
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-2, 0, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2EC4B6';
      ctx.fillRect(4, -4, 4, 8);
      break;
    }
    default: {
      ctx.fillStyle = '#2EC4B6';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}
