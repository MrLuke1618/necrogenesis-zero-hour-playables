import React, {useState} from 'react';
import {ITEM_ASSET_IMAGE_URLS} from './ProceduralIcons';
import {ItemId} from './types';

interface ItemIconProps {
  itemId: ItemId;
  size?: number;
  className?: string;
}

/**
 * High-detail Asset Manager item icon renderer with automatic fallback
 * to crisp tactical vector SVG artwork.
 */
export const ItemIcon: React.FC<ItemIconProps> = ({
  itemId,
  size = 38,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const imgUrl = !imgFailed ? ITEM_ASSET_IMAGE_URLS[itemId] : undefined;

  if (imgUrl) {
    return (
      <img
        src={imgUrl}
        alt=""
        width={size}
        height={size}
        onError={() => setImgFailed(true)}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          objectFit: 'contain',
          filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.85))',
        }}
        className={`shrink-0 select-none pointer-events-none ${className}`}
        aria-hidden="true"
      />
    );
  }

  const renderArtwork = () => {
    switch (itemId) {
      case 'pistol_9mm':
        return (
          <g>
            {/* Slide & Receiver */}
            <rect x="6" y="13" width="28" height="8" rx="1.5" fill="#334155" stroke="#94A3B8" strokeWidth="1.3" />
            <rect x="8" y="14" width="23" height="3.2" fill="#64748B" />
            <rect x="17" y="14.2" width="5" height="2" fill="#E2E8F0" />
            {/* Threaded Muzzle */}
            <rect x="34" y="14.5" width="3.5" height="4" rx="0.8" fill="#0F172A" stroke="#64748B" strokeWidth="1" />
            {/* Grip & Trigger Guard */}
            <path d="M9 21 L16 21 L13.5 34 L6.5 34 Z" fill="#0F172A" stroke="#475569" strokeWidth="1.3" />
            <path d="M15.5 21 L21 21 L20 26 L14.5 26 Z" fill="none" stroke="#64748B" strokeWidth="1.2" />
            {/* Underbarrel Crimson Laser */}
            <rect x="22" y="21" width="10" height="3.8" rx="1" fill="#090D14" stroke="#D90429" strokeWidth="1" />
            <circle cx="33.5" cy="22.9" r="1.8" fill="#FF2442" />
            <line x1="35.5" y1="22.9" x2="41" y2="22.9" stroke="#D90429" strokeWidth="1.4" strokeDasharray="2 1.5" />
          </g>
        );

      case 'revolver_38':
        return (
          <g>
            {/* Snub Barrel & Top Rib */}
            <rect x="22" y="13" width="15" height="5.5" rx="1" fill="#475569" stroke="#CBD5E1" strokeWidth="1.2" />
            <rect x="24" y="18.5" width="10" height="2.6" rx="0.8" fill="#1E293B" />
            {/* Frame & 6-Shot Fluted Cylinder */}
            <path d="M10 13 L23 13 L23 23 L13 23 Z" fill="#334155" stroke="#94A3B8" strokeWidth="1.2" />
            <rect x="14" y="14.2" width="8.5" height="7.4" rx="1.5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.2" />
            <line x1="16.5" y1="15.5" x2="20.5" y2="15.5" stroke="#94A3B8" strokeWidth="1.1" />
            <line x1="16.5" y1="18" x2="20.5" y2="18" stroke="#94A3B8" strokeWidth="1.1" />
            <line x1="16.5" y1="20.3" x2="20.5" y2="20.3" stroke="#94A3B8" strokeWidth="1.1" />
            {/* Hammer & Ergonomic Compact Grip */}
            <path d="M9 11 L12 14 L9 15 Z" fill="#CBD5E1" />
            <path d="M10 21 L15.5 22 L12 34 L6 33 Z" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.2" />
            <path d="M15 22.5 L20.5 22.5 L19.5 26.8 L14 26.8 Z" fill="none" stroke="#94A3B8" strokeWidth="1.1" />
          </g>
        );

      case 'combat_knife':
        return (
          <g transform="rotate(-35 22 22)">
            {/* Wrapped Hilt */}
            <rect x="5" y="19" width="11" height="6" rx="1.5" fill="#0F172A" stroke="#64748B" strokeWidth="1.2" />
            <line x1="8" y1="19" x2="8" y2="25" stroke="#475569" strokeWidth="1.2" />
            <line x1="11.5" y1="19" x2="11.5" y2="25" stroke="#475569" strokeWidth="1.2" />
            {/* Crossguard */}
            <rect x="15.5" y="15" width="2.8" height="14" rx="1" fill="#64748B" />
            {/* Serrated Silver Clip-Point Blade */}
            <path d="M18.3 17.5 L33 18 L40 22 L32 25.8 L18.3 25.5 Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.2" />
            <line x1="20" y1="23.8" x2="36" y2="22.2" stroke="#FFFFFF" strokeWidth="1.2" />
          </g>
        );

      case 'stun_baton':
        return (
          <g transform="rotate(-35 22 22)">
            {/* Insulated Grip & Guard */}
            <rect x="4" y="19.2" width="11" height="5.6" rx="1.5" fill="#0F172A" stroke="#2EC4B6" strokeWidth="1.2" />
            <rect x="15" y="16.5" width="2.5" height="11" rx="1" fill="#334155" />
            {/* Conductive Shaft */}
            <rect x="17.5" y="19.8" width="15" height="4.4" rx="1" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.1" />
            <rect x="21" y="20.8" width="9" height="2.4" fill="#2EC4B6" opacity="0.65" />
            {/* Twin Prongs + Electric Cyan Arc */}
            <rect x="32.5" y="17.5" width="5.5" height="2" rx="0.6" fill="#E2E8F0" />
            <rect x="32.5" y="24.5" width="5.5" height="2" rx="0.6" fill="#E2E8F0" />
            <polyline
              points="37.5,18.5 40.5,20.6 36.8,22.2 40.5,23.8 37.5,25.5"
              fill="none"
              stroke="#67E8F9"
              strokeWidth="1.6"
            />
          </g>
        );

      case 'ammo_9mm':
        return (
          <g>
            {/* Brass & Slate Ammo Box */}
            <rect x="6" y="16" width="32" height="19" rx="2" fill="#141C27" stroke="#F4A261" strokeWidth="1.5" />
            <rect x="6" y="21" width="32" height="5" fill="#F4A261" opacity="0.25" />
            {/* Three 9mm Cartridges */}
            {[12, 20, 28].map((cx) => (
              <g key={cx}>
                <rect x={cx} y="9" width="4" height="7" rx="0.5" fill="#F4A261" />
                <path d={`M${cx} 9 Q${cx + 2} 4.5 ${cx + 4} 9 Z`} fill="#D97706" />
              </g>
            ))}
            <text x="22" y="32" textAnchor="middle" fill="#F4A261" fontSize="7.5" fontWeight="bold">
              9x19MM
            </text>
          </g>
        );

      case 'ammo_38':
        return (
          <g>
            {/* Speedloader Ring + .38 Box */}
            <rect x="6" y="17" width="32" height="18" rx="2" fill="#0B1926" stroke="#38BDF8" strokeWidth="1.5" />
            {/* 6-Chamber Speedloader Top Icon */}
            <circle cx="22" cy="12" r="6.5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.3" />
            {[0, 60, 120, 180, 240, 300].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <circle
                  key={deg}
                  cx={22 + Math.cos(rad) * 3.8}
                  cy={12 + Math.sin(rad) * 3.8}
                  r="1.3"
                  fill="#FDE047"
                />
              );
            })}
            <text x="22" y="31" textAnchor="middle" fill="#38BDF8" fontSize="7.5" fontWeight="bold">
              .38 SPL
            </text>
          </g>
        );

      case 'green_herb':
        return (
          <g>
            <rect x="14" y="29" width="16" height="7" rx="1.5" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />
            <path d="M22 29 L22 10" stroke="#2EC4B6" strokeWidth="2" />
            <path d="M22 25 Q11 22 10 14 Q18 15 22 23 Z" fill="#10B981" stroke="#2EC4B6" strokeWidth="1" />
            <path d="M22 25 Q33 22 34 14 Q26 15 22 23 Z" fill="#10B981" stroke="#2EC4B6" strokeWidth="1" />
            <path d="M22 18 Q18 10 22 6 Q26 10 22 18 Z" fill="#2EC4B6" />
          </g>
        );

      case 'red_herb':
        return (
          <g>
            <rect x="14" y="29" width="16" height="7" rx="1.5" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />
            <path d="M22 29 L22 10" stroke="#D90429" strokeWidth="2" />
            <path d="M22 25 Q10 21 9 13 Q17 15 22 23 Z" fill="#D90429" stroke="#FB7185" strokeWidth="1" />
            <path d="M22 25 Q34 21 35 13 Q27 15 22 23 Z" fill="#D90429" stroke="#FB7185" strokeWidth="1" />
            <path d="M22 18 Q17 10 22 6 Q27 10 22 18 Z" fill="#F43F5E" />
          </g>
        );

      case 'blue_herb':
        return (
          <g>
            <rect x="14" y="29" width="16" height="7" rx="1.5" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.2" />
            <path d="M22 29 L22 11" stroke="#38BDF8" strokeWidth="2" />
            <path d="M22 24 Q11 20 11 12 Q18 14 22 22 Z" fill="#0284C7" stroke="#7DD3FC" strokeWidth="1" />
            <path d="M22 24 Q33 20 33 12 Q26 14 22 22 Z" fill="#0284C7" stroke="#7DD3FC" strokeWidth="1" />
            <circle cx="22" cy="10" r="4" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1" />
          </g>
        );

      case 'enhanced_biogel':
        return (
          <g>
            <rect x="14" y="8" width="16" height="5" rx="1" fill="#334155" stroke="#94A3B8" strokeWidth="1.1" />
            <rect x="12" y="13" width="20" height="22" rx="3" fill="#062824" stroke="#2EC4B6" strokeWidth="1.6" />
            <rect x="15" y="17" width="14" height="14" rx="1.5" fill="#2EC4B6" opacity="0.85" />
            <path d="M22 20 V28 M18 24 H26" stroke="#041311" strokeWidth="2.4" />
          </g>
        );

      case 'full_biogel':
        return (
          <g>
            <rect x="14" y="7" width="16" height="5" rx="1" fill="#475569" stroke="#F4A261" strokeWidth="1.2" />
            <rect x="11" y="12" width="22" height="24" rx="3" fill="#241016" stroke="#F4A261" strokeWidth="1.7" />
            <rect x="14" y="15" width="7.5" height="17" rx="1" fill="#2EC4B6" />
            <rect x="22.5" y="15" width="7.5" height="17" rx="1" fill="#D90429" />
            <path d="M22 19 V28 M17.5 23.5 H26.5" stroke="#FFF3B0" strokeWidth="2.3" />
          </g>
        );

      case 'gunpowder':
        return (
          <g>
            <rect x="15" y="7" width="14" height="4.5" rx="1" fill="#F4A261" />
            <rect x="11" y="11.5" width="22" height="24.5" rx="3" fill="#1E242B" stroke="#F4A261" strokeWidth="1.5" />
            <polygon points="22,16 29,28 15,28" fill="none" stroke="#F4A261" strokeWidth="1.4" />
            <circle cx="22" cy="24.5" r="1.8" fill="#D90429" />
          </g>
        );

      case 'casings':
        return (
          <g>
            {[11, 19, 27].map((x, idx) => (
              <g key={x} transform={`translate(0, ${idx % 2 === 0 ? 2 : -1})`}>
                <rect x={x} y="15" width="6" height="17" rx="1" fill="#EAB308" stroke="#FEF08A" strokeWidth="1.1" />
                <rect x={x - 0.5} y="30" width="7" height="2.5" fill="#CA8A04" />
                <path d={`M${x + 0.5} 15 Q${x + 3} 9 ${x + 5.5} 15 Z`} fill="#94A3B8" />
              </g>
            ))}
          </g>
        );

      case 'save_disk':
        return (
          <g>
            <path d="M8 7 H31 L36 12 V37 H8 Z" fill="#0F172A" stroke="#2EC4B6" strokeWidth="1.6" />
            <rect x="14" y="7" width="13" height="10" fill="#94A3B8" />
            <rect x="21" y="9" width="3.5" height="6" fill="#0F172A" />
            <rect x="12" y="22" width="20" height="12" rx="1" fill="#132A28" stroke="#2EC4B6" strokeWidth="1" />
            <line x1="15" y1="26" x2="29" y2="26" stroke="#2EC4B6" strokeWidth="1.3" />
            <line x1="15" y1="30" x2="25" y2="30" stroke="#F4A261" strokeWidth="1.3" />
          </g>
        );

      case 'keycard_alpha':
        return (
          <g>
            <rect x="6" y="12" width="32" height="21" rx="2.5" fill="#0F172A" stroke="#F4A261" strokeWidth="1.6" />
            <rect x="6" y="16" width="32" height="4" fill="#D90429" />
            <rect x="10" y="23" width="7" height="6" rx="1" fill="#FDE047" />
            <line x1="20" y1="24.5" x2="33" y2="24.5" stroke="#2EC4B6" strokeWidth="1.5" />
            <line x1="20" y1="28.5" x2="29" y2="28.5" stroke="#94A3B8" strokeWidth="1.3" />
          </g>
        );

      case 'ballistic_vest':
        return (
          <g>
            <path
              d="M12 8 L17 8 L19 13 L25 13 L27 8 L32 8 L35 16 L33 36 L11 36 L9 16 Z"
              fill="#1E293B"
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            <rect x="15" y="16" width="14" height="15" rx="1.5" fill="#0F172A" stroke="#475569" strokeWidth="1.2" />
            <line x1="16" y1="21" x2="28" y2="21" stroke="#64748B" strokeWidth="1.4" />
            <line x1="16" y1="25" x2="28" y2="25" stroke="#64748B" strokeWidth="1.4" />
          </g>
        );

      case 'hazmat_coat':
        return (
          <g>
            <path
              d="M13 8 L18 8 L22 15 L26 8 L31 8 L36 17 L34 37 L24 37 L22 27 L20 37 L10 37 L8 17 Z"
              fill="#E2E8F0"
              stroke="#2EC4B6"
              strokeWidth="1.5"
            />
            {/* Teal Bio-Harness Straps */}
            <line x1="15" y1="10" x2="15" y2="35" stroke="#0D9488" strokeWidth="2" />
            <line x1="29" y1="10" x2="29" y2="35" stroke="#0D9488" strokeWidth="2" />
            <circle cx="22" cy="21" r="3" fill="#F4A261" />
          </g>
        );

      case 'tactical_flashlight':
        return (
          <g>
            <rect x="7" y="18" width="18" height="8" rx="2" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.4" />
            <path d="M25 16 L31 14 L31 30 L25 28 Z" fill="#334155" stroke="#FFF3B0" strokeWidth="1.3" />
            <polygon points="31,15 41,10 41,34 31,29" fill="#FFF3B0" opacity="0.45" />
            <circle cx="15" cy="22" r="1.8" fill="#2EC4B6" />
          </g>
        );

      case 'bio_scanner':
        return (
          <g>
            <rect x="9" y="10" width="26" height="26" rx="3" fill="#07191A" stroke="#2EC4B6" strokeWidth="1.6" />
            <circle cx="22" cy="22" r="8.5" fill="none" stroke="#2EC4B6" strokeWidth="1.2" strokeDasharray="3 2" />
            <circle cx="22" cy="22" r="4" fill="none" stroke="#2EC4B6" strokeWidth="1.2" />
            <line x1="22" y1="22" x2="28" y2="16" stroke="#FFF3B0" strokeWidth="1.6" />
            <circle cx="26" cy="18" r="1.8" fill="#D90429" />
            <line x1="15" y1="6" x2="15" y2="10" stroke="#2EC4B6" strokeWidth="1.8" />
          </g>
        );

      case 'tactical_pouch':
        return (
          <g>
            <rect x="9" y="11" width="26" height="25" rx="3" fill="#182628" stroke="#2EC4B6" strokeWidth="1.7" />
            <path d="M9 18 H35" stroke="#2EC4B6" strokeWidth="1.4" />
            <rect x="14" y="14" width="4" height="8" rx="1" fill="#F4A261" />
            <rect x="26" y="14" width="4" height="8" rx="1" fill="#F4A261" />
            <text x="22" y="31" textAnchor="middle" fill="#2EC4B6" fontSize="9.5" fontWeight="bold">
              +2
            </text>
          </g>
        );

      case 'drop_leg_holster':
        return (
          <g>
            {/* Horizontal Thigh & Belt Straps */}
            <rect x="7" y="10" width="30" height="4.5" rx="1" fill="#334155" stroke="#F4A261" strokeWidth="1.2" />
            <rect x="8" y="26" width="28" height="4" rx="1" fill="#334155" stroke="#94A3B8" strokeWidth="1" />
            {/* Molded Kydex Holster Shell */}
            <path d="M15 12 L29 12 L26 36 L17 36 Z" fill="#0F172A" stroke="#F4A261" strokeWidth="1.6" />
            <rect x="19.5" y="16" width="5" height="6" rx="1" fill="#F4A261" />
          </g>
        );

      case 'bio_stimulant':
        return (
          <g transform="rotate(-35 22 22)">
            {/* Plunger & Grip */}
            <line x1="6" y1="22" x2="13" y2="22" stroke="#94A3B8" strokeWidth="2.2" />
            <line x1="6" y1="17" x2="6" y2="27" stroke="#E2E8F0" strokeWidth="2.2" />
            {/* Crimson/Teal Pneumatic Ampoule */}
            <rect x="13" y="17.5" width="18" height="9" rx="2" fill="#2A0C14" stroke="#D90429" strokeWidth="1.6" />
            <rect x="15.5" y="19.5" width="13" height="5" rx="1" fill="#D90429" />
            {/* Needle */}
            <line x1="31" y1="22" x2="40" y2="22" stroke="#E2E8F0" strokeWidth="1.6" />
          </g>
        );

      case 'field_manual':
        return (
          <g>
            <rect x="10" y="7" width="24" height="30" rx="2" fill="#16202E" stroke="#FFF3B0" strokeWidth="1.6" />
            <line x1="14" y1="7" x2="14" y2="37" stroke="#F4A261" strokeWidth="1.5" />
            <circle cx="24" cy="21" r="6" fill="none" stroke="#D90429" strokeWidth="1.4" />
            <line x1="24" y1="13" x2="24" y2="29" stroke="#D90429" strokeWidth="1.2" />
            <line x1="16" y1="21" x2="32" y2="21" stroke="#D90429" strokeWidth="1.2" />
          </g>
        );

      case 'endurance_stim':
        return (
          <g>
            {/* L-Shaped Adrenal Inhaler + Glowing Cyan Ampoule */}
            <path d="M14 8 H28 V26 L34 31 L30 36 L14 29 Z" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.6" />
            <rect x="17" y="11" width="8" height="13" rx="1.5" fill="#38BDF8" />
            <polyline points="19,18 21,13 22,19 24,15" fill="none" stroke="#07090D" strokeWidth="1.5" />
          </g>
        );

      case 'cryo_canister':
        return (
          <g>
            <rect x="17" y="5" width="10" height="4.5" rx="1" fill="#BAE6FD" />
            <rect x="13" y="9.5" width="18" height="27" rx="3.5" fill="#082F49" stroke="#22D3EE" strokeWidth="1.7" />
            <rect x="13" y="16" width="18" height="5.5" fill="#22D3EE" opacity="0.32" />
            <line x1="22" y1="14" x2="22" y2="32" stroke="#E0F2FE" strokeWidth="1.7" strokeLinecap="round" />
            <line x1="15.5" y1="23" x2="28.5" y2="23" stroke="#E0F2FE" strokeWidth="1.7" strokeLinecap="round" />
            <line x1="17.5" y1="18.5" x2="26.5" y2="27.5" stroke="#67E8F9" strokeWidth="1.3" strokeLinecap="round" />
            <line x1="26.5" y1="18.5" x2="17.5" y2="27.5" stroke="#67E8F9" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        );

      case 'emblem_sun':
        return (
          <g>
            <polygon points="22,6 36,14 36,30 22,38 8,30 8,14" fill="#271B0E" stroke="#F4A261" strokeWidth="1.8" />
            <circle cx="22" cy="22" r="5.5" fill="#F4A261" />
          </g>
        );

      case 'emblem_moon':
        return (
          <g>
            <polygon points="22,6 36,14 36,30 22,38 8,30 8,14" fill="#0C1926" stroke="#67E8F9" strokeWidth="1.8" />
            <circle cx="21" cy="22" r="6" fill="#67E8F9" />
            <circle cx="24" cy="20.5" r="5" fill="#0C1926" />
          </g>
        );

      case 'emblem_star':
        return (
          <g>
            <polygon points="22,6 36,14 36,30 22,38 8,30 8,14" fill="#141826" stroke="#FFF3B0" strokeWidth="1.8" />
            <polygon points="22,12 24.5,19.5 32,22 24.5,24.5 22,32 19.5,24.5 12,22 19.5,19.5" fill="#FFF3B0" />
          </g>
        );

      case 'smg_compact':
        return (
          <g>
            <rect x="8" y="13" width="22" height="7.5" rx="1.5" fill="#334155" stroke="#F4A261" strokeWidth="1.4" />
            <rect x="30" y="14.5" width="9" height="4" rx="1" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.1" />
            <path d="M11 20.5 L16 20.5 L14 32 L9 32 Z" fill="#0F172A" stroke="#64748B" strokeWidth="1.2" />
            <path d="M21 20.5 L26 20.5 L28 35 L23 36 Z" fill="#1E293B" stroke="#F4A261" strokeWidth="1.3" />
          </g>
        );

      case 'bolt_cutters':
        return (
          <g>
            <line x1="10" y1="35" x2="20" y2="19" stroke="#D90429" strokeWidth="3.8" strokeLinecap="round" />
            <line x1="34" y1="35" x2="24" y2="19" stroke="#D90429" strokeWidth="3.8" strokeLinecap="round" />
            <path d="M17 19 L20 9 L22 13 L24 9 L27 19 Z" fill="#E2E8F0" />
            <circle cx="22" cy="19" r="2.8" fill="#F4A261" />
          </g>
        );
      case 'f1_herbicide_reagent':
      case 'f1_herbicide_spray':
        return (
          <g>
            <rect
              x="13"
              y="14"
              width="18"
              height="22"
              rx="3"
              fill="#0F172A"
              stroke={itemId === 'f1_herbicide_spray' ? '#2EC4B6' : '#84CC16'}
              strokeWidth="1.6"
            />
            <rect
              x="16"
              y="21"
              width="12"
              height="12"
              rx="1.5"
              fill={itemId === 'f1_herbicide_spray' ? '#2EC4B6' : '#84CC16'}
            />
            <rect x="19" y="9" width="6" height="5" fill="#94A3B8" />
          </g>
        );
      case 'silver_directors_key':
        return (
          <g>
            <circle cx="14" cy="22" r="6" fill="#1E293B" stroke="#E2E8F0" strokeWidth="2" />
            <rect x="20" y="20.2" width="16" height="3.6" rx="1" fill="#E2E8F0" />
            <rect x="29" y="23.8" width="2.5" height="4.5" fill="#CBD5E1" />
            <rect x="33" y="23.8" width="2.5" height="5.5" fill="#CBD5E1" />
          </g>
        );
      case 'security_override_card':
      case 'lab_access_badge':
      case 'armory_code_1f':
      case 'daniel_vance_id':
      case 'daniel_vance_visor_radio':
      case 'cryo_keycard':
      case 'developed_vault_photo':
      case 'neural_collar_schematic':
      case 'keycard_morgue':
      case 'keycard_armory':
        return (
          <g>
            <rect
              x="6"
              y="12"
              width="32"
              height="20"
              rx="2.5"
              fill="#0F172A"
              stroke={itemId === 'lab_access_badge' ? '#67E8F9' : '#FFF3B0'}
              strokeWidth="1.6"
            />
            <rect
              x="6"
              y="16"
              width="32"
              height="4"
              fill={itemId === 'lab_access_badge' ? '#2EC4B6' : '#F4A261'}
            />
            <rect x="10" y="23" width="6" height="5" rx="1" fill="#FDE047" />
          </g>
        );

      case 'lithium_battery':
        return (
          <g>
            <rect x="17" y="6" width="10" height="4" rx="1" fill="#F4A261" />
            <rect
              x="13"
              y="10"
              width="18"
              height="27"
              rx="2.5"
              fill="#141E2B"
              stroke="#FFF3B0"
              strokeWidth="1.6"
            />
            <rect x="13" y="14" width="18" height="5" fill="#F4A261" />
            <polygon
              points="23,19 18,26 22,26 20,33 26,25 22.5,25"
              fill="#FFF3B0"
            />
          </g>
        );

      case 'lens_repair_kit':
        return (
          <g>
            <rect
              x="8"
              y="12"
              width="28"
              height="21"
              rx="3"
              fill="#0F1B29"
              stroke="#67E8F9"
              strokeWidth="1.6"
            />
            <circle
              cx="19"
              cy="22.5"
              r="6.5"
              fill="#082F49"
              stroke="#BAE6FD"
              strokeWidth="1.4"
            />
            <rect x="28" y="16" width="5" height="12" rx="1" fill="#2EC4B6" />
          </g>
        );

      default:
        return (
          <g>
            <rect
              x="8"
              y="11"
              width="28"
              height="22"
              rx="3"
              fill="#0F172A"
              stroke="#2EC4B6"
              strokeWidth="1.6"
            />
            <circle cx="22" cy="22" r="5" fill="#F4A261" />
          </g>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      className={`shrink-0 select-none ${className}`}
      aria-hidden="true">
      {renderArtwork()}
    </svg>
  );
};

export type HudIconKind =
  | 'loadout'
  | 'map'
  | 'journal'
  | 'audio_on'
  | 'audio_off'
  | 'voice_on'
  | 'voice_off'
  | 'menu'
  | 'lock'
  | 'unavailable';

export const HudMiniIcon: React.FC<{
  kind: HudIconKind;
  size?: number;
  color?: string;
}> = ({kind, size = 14, color = 'currentColor'}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      className="shrink-0 select-none"
      aria-hidden="true">
      {kind === 'loadout' && (
        <>
          <rect x="3" y="5" width="14" height="12" rx="2" stroke={color} strokeWidth="1.7" />
          <path d="M7 5V3.5C7 2.95 7.45 2.5 8 2.5H12C12.55 2.5 13 2.95 13 3.5V5" stroke={color} strokeWidth="1.6" />
          <line x1="3" y1="10" x2="17" y2="10" stroke={color} strokeWidth="1.4" />
        </>
      )}
      {kind === 'map' && (
        <>
          <polygon points="2.5,4.5 7.5,2.5 12.5,4.5 17.5,2.5 17.5,15.5 12.5,17.5 7.5,15.5 2.5,17.5" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
          <line x1="7.5" y1="2.5" x2="7.5" y2="15.5" stroke={color} strokeWidth="1.3" />
          <line x1="12.5" y1="4.5" x2="12.5" y2="17.5" stroke={color} strokeWidth="1.3" />
        </>
      )}
      {kind === 'journal' && (
        <>
          <rect x="4" y="2.5" width="12" height="15" rx="1.5" stroke={color} strokeWidth="1.7" />
          <line x1="7" y1="6.5" x2="13" y2="6.5" stroke={color} strokeWidth="1.5" />
          <line x1="7" y1="10" x2="13" y2="10" stroke={color} strokeWidth="1.5" />
          <line x1="7" y1="13.5" x2="11" y2="13.5" stroke={color} strokeWidth="1.5" />
        </>
      )}
      {kind === 'audio_on' && (
        <>
          <polygon points="3,7.5 7,7.5 11.5,4 11.5,16 7,12.5 3,12.5" stroke={color} strokeWidth="1.6" />
          <path d="M14 7C15.5 8.5 15.5 11.5 14 13" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M16.2 5C18.5 7.5 18.5 12.5 16.2 15" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
      {kind === 'audio_off' && (
        <>
          <polygon points="3,7.5 7,7.5 11.5,4 11.5,16 7,12.5 3,12.5" stroke={color} strokeWidth="1.6" />
          <line x1="14" y1="7.5" x2="18" y2="12.5" stroke={color} strokeWidth="1.7" />
          <line x1="18" y1="7.5" x2="14" y2="12.5" stroke={color} strokeWidth="1.7" />
        </>
      )}
      {kind === 'voice_on' && (
        <>
          <rect x="7" y="2.5" width="6" height="9.5" rx="3" stroke={color} strokeWidth="1.6" />
          <path d="M4.5 10C4.5 13 7 15 10 15C13 15 15.5 13 15.5 10" stroke={color} strokeWidth="1.6" />
          <line x1="10" y1="15" x2="10" y2="18" stroke={color} strokeWidth="1.6" />
        </>
      )}
      {kind === 'voice_off' && (
        <>
          <rect x="7" y="2.5" width="6" height="9.5" rx="3" stroke={color} strokeWidth="1.6" />
          <line x1="3" y1="3" x2="17" y2="17" stroke={color} strokeWidth="1.8" />
        </>
      )}
      {kind === 'menu' && (
        <>
          <line x1="3" y1="5.5" x2="17" y2="5.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="3" y1="10" x2="17" y2="10" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="3" y1="14.5" x2="17" y2="14.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {kind === 'lock' && (
        <>
          <rect x="4.5" y="9" width="11" height="8" rx="1.5" stroke={color} strokeWidth="1.6" />
          <path d="M7 9V6.5C7 4.8 8.3 3.5 10 3.5C11.7 3.5 13 4.8 13 6.5V9" stroke={color} strokeWidth="1.6" />
        </>
      )}
      {kind === 'unavailable' && (
        <>
          <circle cx="10" cy="10" r="6.8" stroke={color} strokeWidth="1.6" />
          <line x1="5.2" y1="5.2" x2="14.8" y2="14.8" stroke={color} strokeWidth="1.6" />
        </>
      )}
    </svg>
  );
};

/**
 * Crisp procedural Canvas renderer for in-world pickups that do not use legacy bitmap PNGs
 * (e.g. .38 Revolver, Stun Baton, .38 Ammo, Blue Herb, Side Pouch, Holster Strap, Upgrades).
 */
export function drawProceduralWorldItem(
  ctx: CanvasRenderingContext2D,
  itemId: ItemId,
  x: number,
  y: number,
  accentColor: string,
): void {
  ctx.save();
  ctx.translate(x, y);

  // Dark tactical backing plate for crisp floor contrast
  ctx.fillStyle = 'rgba(10, 15, 24, 0.92)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-14, -14, 28, 28, 4);
  ctx.fill();
  ctx.stroke();

  switch (itemId) {
    case 'revolver_38':
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(-4, -5, 14, 4);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-6, -4, 6, 5.5);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-9, 0, 5, 8);
      break;
    case 'pistol_9mm':
      ctx.fillStyle = '#64748B';
      ctx.fillRect(-8, -5, 16, 4.5);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-8, -0.5, 5, 8);
      ctx.fillStyle = '#FF2442';
      ctx.beginPath();
      ctx.arc(8, 1, 1.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'stun_baton':
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-8, 8);
      ctx.lineTo(6, -6);
      ctx.stroke();
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(5, -9);
      ctx.lineTo(10, -5);
      ctx.lineTo(7, -2);
      ctx.stroke();
      break;
    case 'ammo_38':
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -1, 6.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FDE047';
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 3.8, -1 + Math.sin(a) * 3.8, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'blue_herb':
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(0, -3, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 1);
      ctx.lineTo(0, 9);
      ctx.moveTo(-6, 1);
      ctx.lineTo(0, 5);
      ctx.lineTo(6, 1);
      ctx.stroke();
      break;
    case 'tactical_pouch':
      ctx.fillStyle = '#182628';
      ctx.fillRect(-9, -7, 18, 15);
      ctx.strokeStyle = '#2EC4B6';
      ctx.strokeRect(-9, -7, 18, 15);
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(-6, -5, 3, 5);
      ctx.fillRect(3, -5, 3, 5);
      ctx.fillStyle = '#2EC4B6';
      ctx.font = "bold 8px 'Share Tech Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText('+2', 0, 6);
      break;
    case 'drop_leg_holster':
      ctx.fillStyle = '#334155';
      ctx.fillRect(-9, -8, 18, 3);
      ctx.fillStyle = '#F4A261';
      ctx.beginPath();
      ctx.moveTo(-5, -5);
      ctx.lineTo(5, -5);
      ctx.lineTo(3, 9);
      ctx.lineTo(-3, 9);
      ctx.closePath();
      ctx.fill();
      break;
    case 'bio_stimulant':
      ctx.strokeStyle = '#D90429';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-6, 6);
      ctx.lineTo(5, -5);
      ctx.stroke();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(5, -5);
      ctx.lineTo(9, -9);
      ctx.stroke();
      break;
    case 'field_manual':
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(-7, -9, 14, 18);
      ctx.strokeStyle = '#FFF3B0';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-7, -9, 14, 18);
      ctx.strokeStyle = '#D90429';
      ctx.beginPath();
      ctx.arc(1, 0, 3.8, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'endurance_stim':
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-4, -8, 7, 12);
      ctx.fillRect(-4, 2, 11, 5);
      break;
    case 'cryo_canister':
      ctx.fillStyle = '#082F49';
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-6, -9, 12, 18);
      ctx.strokeRect(-6, -9, 12, 18);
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
    default:
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      break;
  }

  ctx.restore();
}
