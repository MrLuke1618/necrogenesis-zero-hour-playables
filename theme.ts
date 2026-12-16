/**
 * NECROGENESIS: ZERO HOUR — STRICT DESIGN SYSTEM & SEMANTIC COLOR GRAMMAR
 *
 * 3-Font Typographic Scale:
 *   1. Display  (`Oswald`, `Rajdhani`, `Chakra Petch`, 700): Major screen titles, operative names, digital clocks.
 *   2. Body/UI  (`Inter`, `Space Grotesk`, 400–600): Readable descriptions, subtitles, settings labels (>= 13px).
 *   3. Telemetry (`JetBrains Mono`, 500–700): Sector codes, radio frequencies (94.8 MHz), timers, physical keycaps.
 *
 * 4-Rule Semantic Color Hierarchy:
 *   1. Neutral Dark Slate (`#04070D` / `#06090F` canvas, `#0A0F18` / `#0C121C` cards, `1px solid #1E293B` borders): Default containers & unselected items.
 *   2. Clinical Cyan (`#22D3EE`): Reserved EXCLUSIVELY for primary CTA (`STORY CAMPAIGN` / `DEPLOY`), selected cards/tabs, focus rings.
 *   3. Hazard Amber (`#F59E0B`): Reserved EXCLUSIVELY for `PROTOCOL: EXTRACTION`, acoustic warnings, caution indicators.
 *   4. Bio-Crimson (`#EF4444`): Reserved EXCLUSIVELY for `NIGHTMARE` difficulty, critical HP/purge alerts, lethal hazards.
 */

export const DESIGN_TOKENS = {
  fonts: {
    display:
      "'Oswald', 'Rajdhani', 'Chakra Petch', 'Inter', 'Noto Sans', 'Noto Sans SC', 'Noto Sans JP', 'Noto Sans KR', sans-serif",
    body:
      "'Inter', 'Space Grotesk', 'Noto Sans', 'Noto Sans SC', 'Noto Sans JP', 'Noto Sans KR', system-ui, sans-serif",
    telemetry: "'JetBrains Mono', 'Share Tech Mono', monospace",
  },
  colors: {
    canvas: '#06090F',
    bootCanvas: '#04070D',
    bootCard: '#0A0F18',
    card: '#0C121C',
    cardHover: '#111A28',
    border: '#1E293B',
    borderHover: '#334155',
    textPrimary: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    cyan: '#22D3EE',
    amber: '#F59E0B',
    crimson: '#EF4444',
  },
  minBodyPx: 14,
} as const;

export const GOOGLE_FONTS_IMPORT_URL = '';

export const DESIGN_SYSTEM_CSS = `
:root {
  --ng-font-display: ${DESIGN_TOKENS.fonts.display};
  --ng-font-body: ${DESIGN_TOKENS.fonts.body};
  --ng-font-telemetry: ${DESIGN_TOKENS.fonts.telemetry};
  --ng-bg-canvas: ${DESIGN_TOKENS.colors.canvas};
  --ng-bg-card: ${DESIGN_TOKENS.colors.card};
  --ng-bg-card-hover: ${DESIGN_TOKENS.colors.cardHover};
  --ng-border: ${DESIGN_TOKENS.colors.border};
  --ng-text-primary: ${DESIGN_TOKENS.colors.textPrimary};
  --ng-text-secondary: ${DESIGN_TOKENS.colors.textSecondary};
  --ng-text-muted: ${DESIGN_TOKENS.colors.textMuted};
  --ng-cyan: ${DESIGN_TOKENS.colors.cyan};
  --ng-amber: ${DESIGN_TOKENS.colors.amber};
  --ng-crimson: ${DESIGN_TOKENS.colors.crimson};
}
.ng-font-display {
  font-family: var(--ng-font-display);
  font-weight: 700;
}
.ng-font-body {
  font-family: var(--ng-font-body);
}
.ng-font-telemetry {
  font-family: var(--ng-font-telemetry);
}
.ng-card {
  background-color: var(--ng-bg-card);
  border: 1px solid var(--ng-border);
}
.ng-keycap {
  font-family: var(--ng-font-telemetry);
  font-weight: 600;
  font-size: 12px;
  line-height: 1.2;
  padding: 2px 7px;
  border-radius: 4px;
  background-color: var(--ng-bg-canvas);
  border: 1px solid var(--ng-border);
  color: var(--ng-text-primary);
}
`;
