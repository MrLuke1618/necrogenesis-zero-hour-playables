import React, {useId} from 'react';
import type {AchievementId} from './achievementDirector';

export interface AchievementEmblemProps {
  achievementId: AchievementId;
  unlocked: boolean;
  accentColor?: string;
  size?: number;
  className?: string;
}

/**
 * 30 Unique 44x44px Custom Vector Emblem Badges (1-to-1 keyed to AchievementId)
 * - Locked: Etched low-contrast slate silhouette (#334155 / #1E293B frame)
 * - Unlocked: Illuminated with Clinical Cyan (#22D3EE), Hazard Amber (#F59E0B), or Bio-Crimson (#EF4444)
 */
export const AchievementEmblem: React.FC<AchievementEmblemProps> = ({
  achievementId,
  unlocked,
  accentColor = '#22D3EE',
  size = 44,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const sheenGradId = `ach-sheen-${uid}`;
  const frameGradId = `ach-frame-${uid}`;
  const glowFilterId = `ach-glow-${uid}`;

  const primary = unlocked ? accentColor : '#475569';
  const hi = unlocked ? '#F8FAFC' : '#334155';
  const mid = unlocked ? `${accentColor}CC` : '#334155';
  const dim = unlocked ? `${accentColor}44` : '#1E293B';
  const frameStroke = unlocked ? accentColor : '#334155';
  const innerStroke = unlocked ? `${accentColor}66` : '#1E293B';
  const bgFill = unlocked ? '#08101A' : '#06090F';

  const renderMotif = () => {
    switch (achievementId) {
      // =========================================================================
      // CATEGORY 1: STORY & SURVIVAL (6)
      // =========================================================================
      case 'story_daniel_dogtag':
        return (
          <g>
            <path
              d="M16 11C16 8.8 18.7 7 22 7C25.3 7 28 8.8 28 11"
              stroke={mid}
              strokeWidth="1.4"
              strokeDasharray="2 1.6"
              fill="none"
            />
            <rect
              x="14"
              y="12.5"
              width="16"
              height="20.5"
              rx="3"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
            />
            <circle cx="22" cy="15.5" r="1.2" fill={hi} />
            <circle
              cx="22"
              cy="24.5"
              r="4.2"
              fill="none"
              stroke={hi}
              strokeWidth="1.4"
            />
            <path
              d="M20.4 24.5L22 26.1L23.6 24.5L22 22.9Z"
              fill={primary}
            />
          </g>
        );

      case 'story_three_trails':
        return (
          <g>
            <rect x="10" y="12" width="24" height="4" rx="1" fill={dim} stroke={mid} strokeWidth="1.2" />
            <rect x="10" y="20" width="24" height="4" rx="1" fill={dim} stroke={mid} strokeWidth="1.2" />
            <rect x="10" y="28" width="24" height="4" rx="1" fill={dim} stroke={mid} strokeWidth="1.2" />
            <path
              d="M15 14L29 22L15 30"
              fill="none"
              stroke={primary}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="15" cy="14" r="2.3" fill={hi} stroke={primary} strokeWidth="1.2" />
            <circle cx="29" cy="22" r="2.3" fill={hi} stroke={primary} strokeWidth="1.2" />
            <circle cx="15" cy="30" r="2.3" fill={hi} stroke={primary} strokeWidth="1.2" />
          </g>
        );

      case 'story_full_archive':
        return (
          <g>
            <path
              d="M11 13H19L21 15.5H33V31.5H11V13Z"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <rect x="14.5" y="19" width="15" height="9" rx="1" fill={bgFill} stroke={mid} strokeWidth="1.1" />
            <line x1="17" y1="22" x2="27" y2="22" stroke={hi} strokeWidth="1.4" strokeLinecap="round" />
            <line x1="17" y1="25" x2="24" y2="25" stroke={primary} strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="30" cy="14" r="3.8" fill={bgFill} stroke={hi} strokeWidth="1.3" />
            <path d="M28.5 14L29.7 15.2L31.7 12.8" stroke={hi} strokeWidth="1.3" fill="none" strokeLinecap="round" />
          </g>
        );

      case 'story_purge_samples':
        return (
          <g>
            <rect
              x="16"
              y="12"
              width="12"
              height="21"
              rx="2.2"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
            />
            <rect x="18.5" y="9" width="7" height="3" rx="0.8" fill={hi} />
            <path
              d="M12 20L32 26M32 20L12 26"
              stroke={hi}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="22" cy="23" r="3.4" fill={bgFill} stroke={primary} strokeWidth="1.4" />
            <circle cx="22" cy="23" r="1.2" fill={hi} />
          </g>
        );

      case 'story_dual_campaigns':
        return (
          <g>
            <circle cx="15.5" cy="16.5" r="3.6" fill={dim} stroke={primary} strokeWidth="1.5" />
            <path
              d="M10.5 30C10.5 25.5 12.7 23 15.5 23C18.3 23 20.5 25.5 20.5 30Z"
              fill={dim}
              stroke={primary}
              strokeWidth="1.5"
            />
            <circle cx="28.5" cy="16.5" r="3.6" fill={dim} stroke={hi} strokeWidth="1.5" />
            <path
              d="M23.5 30C23.5 25.5 25.7 23 28.5 23C31.3 23 33.5 25.5 33.5 30Z"
              fill={dim}
              stroke={hi}
              strokeWidth="1.5"
            />
            <line x1="22" y1="10" x2="22" y2="34" stroke={mid} strokeWidth="1.2" strokeDasharray="2 2" />
          </g>
        );

      case 'story_nightmare_survivor':
        return (
          <g>
            <path
              d="M14.5 14L18 9.5L22 12.5L26 9.5L29.5 14H14.5Z"
              fill={dim}
              stroke={primary}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M14 21.5C14 16.8 17.5 14 22 14C26.5 14 30 16.8 30 21.5C30 24.4 28.4 26.6 26.4 27.6V31.5C26.4 32.3 25.7 33 24.9 33H19.1C18.3 33 17.6 32.3 17.6 31.5V27.6C15.6 26.6 14 24.4 14 21.5Z"
              fill={dim}
              stroke={hi}
              strokeWidth="1.6"
            />
            <circle cx="18.6" cy="21.5" r="1.8" fill={primary} />
            <circle cx="25.4" cy="21.5" r="1.8" fill={primary} />
            <path d="M20.2 29.5V33M23.8 29.5V33" stroke={primary} strokeWidth="1.4" />
          </g>
        );

      // =========================================================================
      // CATEGORY 2: TRUST & BOND (6)
      // =========================================================================
      case 'trust_unharmed_ambush':
        return (
          <g>
            <path
              d="M22 9L11.5 13.5V22C11.5 28.4 16 33.4 22 35.5C28 33.4 32.5 28.4 32.5 22V13.5L22 9Z"
              fill={dim}
              stroke={primary}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path
              d="M16.5 22L20.3 25.8L27.8 18.2"
              fill="none"
              stroke={hi}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );

      case 'trust_clutch_rescue':
        return (
          <g>
            <circle cx="22" cy="23.5" r="10.5" fill={dim} stroke={primary} strokeWidth="1.6" />
            <rect x="19.5" y="9.5" width="5" height="3" rx="0.8" fill={hi} />
            <path
              d="M22 13A10.5 10.5 0 0 1 31.5 19"
              fill="none"
              stroke={hi}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <line x1="22" y1="23.5" x2="22" y2="17" stroke={hi} strokeWidth="1.8" strokeLinecap="round" />
            <line x1="22" y1="23.5" x2="27.2" y2="25.5" stroke={primary} strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="22" cy="23.5" r="1.6" fill={hi} />
          </g>
        );

      case 'trust_field_triage':
        return (
          <g>
            <rect
              x="12"
              y="12"
              width="20"
              height="20"
              rx="4"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
            />
            <path
              d="M22 15.5V28.5M15.5 22H28.5"
              stroke={hi}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <circle cx="31.5" cy="12.5" r="3" fill={bgFill} stroke={primary} strokeWidth="1.3" />
          </g>
        );

      case 'trust_true_coop':
        return (
          <g>
            <polygon
              points="22,8.5 25.3,16.5 34,17.2 27.3,22.8 29.4,31.3 22,26.6 14.6,31.3 16.7,22.8 10,17.2 18.7,16.5"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <circle cx="22" cy="21" r="4.2" fill={bgFill} stroke={hi} strokeWidth="1.5" />
            <circle cx="22" cy="21" r="1.5" fill={primary} />
          </g>
        );

      case 'trust_good_boy':
        return (
          <g>
            {/* Geometric Shiba Inu ears & head + tactical sunglasses */}
            <path
              d="M13 18L11.5 10.5L17.5 14.5H26.5L32.5 10.5L31 18C32.4 20 33 22.5 32.5 25.2C31.5 30.2 27.2 33 22 33C16.8 33 12.5 30.2 11.5 25.2C11 22.5 11.6 20 13 18Z"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Cool shades */}
            <rect x="13.5" y="19.5" width="7" height="4.2" rx="1" fill={hi} />
            <rect x="23.5" y="19.5" width="7" height="4.2" rx="1" fill={hi} />
            <line x1="20.5" y1="21" x2="23.5" y2="21" stroke={primary} strokeWidth="1.5" />
            <polygon points="22,26 20.2,24.4 23.8,24.4" fill={primary} />
            <path d="M19.5 28.5Q22 30.2 24.5 28.5" stroke={hi} strokeWidth="1.3" fill="none" strokeLinecap="round" />
          </g>
        );

      case 'trust_architect':
        return (
          <g>
            {/* Vietnamese Phin Coffee Dripper & Mug */}
            <path d="M14 14H30" stroke={hi} strokeWidth="1.8" strokeLinecap="round" />
            <rect x="16" y="10.5" width="12" height="3.5" rx="0.8" fill={dim} stroke={primary} strokeWidth="1.3" />
            <path
              d="M15 17.5H29V28.5C29 30.7 27.2 32.5 25 32.5H19C16.8 32.5 15 30.7 15 28.5V17.5Z"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
            />
            <path
              d="M29 20H31.8C33 20 33.8 21 33.8 22.3V25.2C33.8 26.5 33 27.5 31.8 27.5H29"
              fill="none"
              stroke={hi}
              strokeWidth="1.5"
            />
            <line x1="18.5" y1="23" x2="25.5" y2="23" stroke={hi} strokeWidth="1.5" strokeLinecap="round" />
          </g>
        );

      // =========================================================================
      // CATEGORY 3: TACTICAL COMBAT (6)
      // =========================================================================
      case 'combat_cryo_shatter_10':
        return (
          <g>
            <polygon
              points="22,9 32,15.5 32,28.5 22,35 12,28.5 12,15.5"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
            />
            <path
              d="M22 11V33M13 17L31 27M31 17L13 27"
              stroke={hi}
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <circle cx="22" cy="22" r="3.6" fill={bgFill} stroke={primary} strokeWidth="1.5" />
            <polygon points="33,10 35.5,14 31,14" fill={hi} />
          </g>
        );

      case 'combat_riot_flank_clean':
        return (
          <g>
            <rect
              x="12"
              y="14"
              width="9"
              height="17"
              rx="2"
              fill={dim}
              stroke={mid}
              strokeWidth="1.5"
            />
            <path
              d="M18 12C27 10.5 32 16 32 22.5C32 27.5 28.5 31 24 31.5"
              fill="none"
              stroke={primary}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <polygon points="24,28.5 20.5,31.5 24.5,34" fill={hi} />
            <circle cx="26.5" cy="22" r="2.6" fill={hi} />
          </g>
        );

      case 'combat_no_hyperarmor_grab':
        return (
          <g>
            <circle cx="22" cy="22" r="11" fill={dim} stroke={primary} strokeWidth="1.6" />
            <path
              d="M15.5 26.5L18.5 16L22 21L25.5 15L28.5 26.5"
              fill="none"
              stroke={mid}
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line x1="12" y1="32" x2="32" y2="12" stroke={hi} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        );

      case 'combat_weakpoint_staggers':
        return (
          <g>
            <circle cx="22" cy="22" r="10.5" fill="none" stroke={primary} strokeWidth="1.5" />
            <line x1="22" y1="8.5" x2="22" y2="15" stroke={hi} strokeWidth="1.7" strokeLinecap="round" />
            <line x1="22" y1="29" x2="22" y2="35.5" stroke={hi} strokeWidth="1.7" strokeLinecap="round" />
            <line x1="8.5" y1="22" x2="15" y2="22" stroke={hi} strokeWidth="1.7" strokeLinecap="round" />
            <line x1="29" y1="22" x2="35.5" y2="22" stroke={hi} strokeWidth="1.7" strokeLinecap="round" />
            <polygon points="22,16.8 27.2,22 22,27.2 16.8,22" fill={dim} stroke={hi} strokeWidth="1.5" />
          </g>
        );

      case 'combat_triple_shrapnel':
        return (
          <g>
            <rect x="19.5" y="10" width="5" height="3.5" rx="0.8" fill={hi} />
            <ellipse cx="22" cy="22" rx="7" ry="8.5" fill={dim} stroke={primary} strokeWidth="1.6" />
            <line x1="15.5" y1="20" x2="28.5" y2="20" stroke={mid} strokeWidth="1.2" />
            <line x1="15.5" y1="24.5" x2="28.5" y2="24.5" stroke={mid} strokeWidth="1.2" />
            <circle cx="11.5" cy="14" r="2" fill={hi} />
            <circle cx="32.5" cy="14" r="2" fill={hi} />
            <circle cx="22" cy="34.5" r="2" fill={hi} />
          </g>
        );

      case 'combat_apex_no_hit':
        return (
          <g>
            <polygon
              points="22,9.5 33,22 22,34.5 11,22"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
            />
            <line x1="10" y1="22" x2="34" y2="22" stroke={hi} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="22" cy="22" r="4.2" fill={bgFill} stroke={hi} strokeWidth="1.5" />
            <circle cx="22" cy="22" r="1.6" fill={primary} />
          </g>
        );

      // =========================================================================
      // CATEGORY 4: FIELD CRAFT & STEALTH (6)
      // =========================================================================
      case 'craft_bottle_ghost_15':
        return (
          <g>
            <path
              d="M20 11H24V14.5L26.5 17.5V30.5C26.5 31.6 25.6 32.5 24.5 32.5H19.5C18.4 32.5 17.5 31.6 17.5 30.5V17.5L20 14.5V11Z"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M12 19A11 11 0 0 0 12 27" fill="none" stroke={hi} strokeWidth="1.5" strokeLinecap="round" />
            <path d="M32 19A11 11 0 0 1 32 27" fill="none" stroke={hi} strokeWidth="1.5" strokeLinecap="round" />
          </g>
        );

      case 'craft_shock_snare_10':
        return (
          <g>
            <rect x="10" y="20" width="3.5" height="10" rx="1" fill={hi} />
            <rect x="30.5" y="20" width="3.5" height="10" rx="1" fill={hi} />
            <line
              x1="13.5"
              y1="25"
              x2="30.5"
              y2="25"
              stroke={mid}
              strokeWidth="1.5"
              strokeDasharray="2.5 2"
            />
            <polyline
              points="23.5,10 18.5,20.5 23,20.5 20.5,31"
              fill="none"
              stroke={primary}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );

      case 'craft_master_chemist':
        return (
          <g>
            <path
              d="M19 10.5H25M20 10.5V17L13 29.5C12.4 30.6 13.2 32 14.5 32H29.5C30.8 32 31.6 30.6 31 29.5L24 17V10.5"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M16 26.5H28" stroke={hi} strokeWidth="1.7" strokeLinecap="round" />
            <circle cx="20" cy="29" r="1.2" fill={hi} />
            <circle cx="24.5" cy="23.5" r="1.4" fill={primary} />
          </g>
        );

      case 'craft_trigger_discipline':
        return (
          <g>
            <path
              d="M13 18.5H29L33 21L29 23.5H13V18.5Z"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <rect x="10.5" y="17.5" width="3" height="7" rx="0.8" fill={hi} />
            <path d="M16 28L28 14" stroke={hi} strokeWidth="1.8" strokeLinecap="round" />
          </g>
        );

      case 'craft_iron_constitution':
        return (
          <g>
            <path
              d="M22 10L12.5 14V22C12.5 28 16.5 32.5 22 34.5C27.5 32.5 31.5 28 31.5 22V14L22 10Z"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <polyline
              points="14.5,22.5 18.5,22.5 20.5,17.5 23,27.5 25,22.5 29.5,22.5"
              fill="none"
              stroke={hi}
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );

      case 'craft_ink_sparing':
        return (
          <g>
            <rect
              x="10.5"
              y="13.5"
              width="23"
              height="17"
              rx="2"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
            />
            <circle cx="17" cy="21" r="3" fill={bgFill} stroke={hi} strokeWidth="1.4" />
            <circle cx="27" cy="21" r="3" fill={bgFill} stroke={hi} strokeWidth="1.4" />
            <line x1="17" y1="24" x2="27" y2="24" stroke={mid} strokeWidth="1.4" />
            <rect x="15" y="27" width="14" height="2" rx="0.6" fill={hi} />
          </g>
        );

      // =========================================================================
      // CATEGORY 1 CONTINUED: STORY & SURVIVAL (6)
      // =========================================================================
      case 'story_first_escape':
        return (
          <g>
            <polygon
              points="22,8.5 33.5,15 33.5,29 22,35.5 10.5,29 10.5,15"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
            />
            <path
              d="M22 13L29 22L22 31L15 22Z"
              fill="none"
              stroke={hi}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="22" cy="22" r="2.2" fill={hi} />
          </g>
        );

      case 'story_b1_breach':
        return (
          <g>
            <rect
              x="12"
              y="10"
              width="20"
              height="3.5"
              rx="1"
              fill={mid}
            />
            <path
              d="M12.5 17.5L22 25.5L31.5 17.5"
              fill="none"
              stroke={hi}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12.5 25L22 33L31.5 25"
              fill="none"
              stroke={primary}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );

      case 'story_b2_breach':
        return (
          <g>
            <polygon
              points="22,9 32,15 32,29 22,35 12,29 12,15"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
            />
            <path
              d="M22 12V32M13.5 17L30.5 27M30.5 17L13.5 27"
              stroke={mid}
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <circle cx="22" cy="22" r="4" fill={bgFill} stroke={hi} strokeWidth="1.6" />
            <circle cx="22" cy="22" r="1.5" fill={primary} />
          </g>
        );

      case 'story_all_rooms':
        return (
          <g>
            <rect
              x="11"
              y="11"
              width="22"
              height="22"
              rx="2"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
            />
            <line x1="22" y1="11" x2="22" y2="33" stroke={mid} strokeWidth="1.3" />
            <line x1="11" y1="22" x2="33" y2="22" stroke={mid} strokeWidth="1.3" />
            <circle cx="16.5" cy="16.5" r="2" fill={hi} />
            <circle cx="27.5" cy="16.5" r="2" fill={primary} />
            <circle cx="16.5" cy="27.5" r="2" fill={primary} />
            <circle cx="27.5" cy="27.5" r="2" fill={hi} />
          </g>
        );

      case 'story_speedrun_clear':
        return (
          <g>
            <circle
              cx="22"
              cy="23"
              r="10"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
            />
            <rect x="19" y="9" width="6" height="3" rx="0.8" fill={hi} />
            <polyline
              points="23.5,16 19,23 23,23 20.5,30"
              fill="none"
              stroke={hi}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );

      case 'story_zero_saves':
        return (
          <g>
            <rect
              x="10.5"
              y="13.5"
              width="23"
              height="17"
              rx="2"
              fill={dim}
              stroke={primary}
              strokeWidth="1.6"
            />
            <circle cx="17" cy="21" r="2.8" fill={bgFill} stroke={hi} strokeWidth="1.4" />
            <circle cx="27" cy="21" r="2.8" fill={bgFill} stroke={hi} strokeWidth="1.4" />
            <path
              d="M15 27.5H29"
              stroke={hi}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 block ${className}`}
      style={{
        filter: unlocked ? `drop-shadow(0 0 6px ${accentColor}55)` : undefined,
      }}>
      <defs>
        <linearGradient id={frameGradId} x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={unlocked ? '#132032' : '#0B1018'} />
          <stop offset="100%" stopColor={bgFill} />
        </linearGradient>
        <linearGradient id={sheenGradId} x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={unlocked ? '#FFFFFF' : '#64748B'} stopOpacity={unlocked ? '0.18' : '0.04'} />
          <stop offset="45%" stopColor={unlocked ? accentColor : '#334155'} stopOpacity={unlocked ? '0.08' : '0.02'} />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </linearGradient>
        {unlocked && (
          <filter id={glowFilterId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="0.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        )}
      </defs>

      {/* Outer Octagonal Tactical Frame */}
      <polygon
        points="11,2.5 33,2.5 41.5,11 41.5,33 33,41.5 11,41.5 2.5,33 2.5,11"
        fill={`url(#${frameGradId})`}
        stroke={frameStroke}
        strokeWidth={unlocked ? '1.8' : '1.4'}
      />

      {/* Inner Etched Rim */}
      <polygon
        points="12.5,5.2 31.5,5.2 38.8,12.5 38.8,31.5 31.5,38.8 12.5,38.8 5.2,31.5 5.2,12.5"
        fill={`url(#${sheenGradId})`}
        stroke={innerStroke}
        strokeWidth="1"
      />

      {/* Corner Tactical Rivets */}
      <circle cx="11.5" cy="6.5" r="0.8" fill={unlocked ? hi : '#334155'} />
      <circle cx="32.5" cy="6.5" r="0.8" fill={unlocked ? hi : '#334155'} />
      <circle cx="11.5" cy="37.5" r="0.8" fill={unlocked ? hi : '#334155'} />
      <circle cx="32.5" cy="37.5" r="0.8" fill={unlocked ? hi : '#334155'} />

      {/* Unique Emblem Motif */}
      <g filter={unlocked ? `url(#${glowFilterId})` : undefined} opacity={unlocked ? 1 : 0.72}>
        {renderMotif()}
      </g>

      {/* Subtle Etched Scanline Overlay when Locked */}
      {!unlocked && (
        <g opacity="0.24" pointerEvents="none">
          <line x1="6" y1="14" x2="38" y2="14" stroke="#1E293B" strokeWidth="1" />
          <line x1="6" y1="22" x2="38" y2="22" stroke="#1E293B" strokeWidth="1" />
          <line x1="6" y1="30" x2="38" y2="30" stroke="#1E293B" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
};
