import React, {useEffect, useRef} from 'react';
import {cleanPlainNoHyphen} from './loreArchive';
import {
  HC_DISTILL_REAGENTS,
  NM_CATALYSTS,
  STD_CHEM_FLASKS,
  SeededPuzzleConfig,
  formatEmblemShort,
} from './puzzleEngine';
import {OverlordRadioIntelEntry} from './radioIntel';
import {ActiveTapePlaybackState, LoreEntry} from './types';

export interface JournalTelemetryCanvasProps {
  mode: 'lore' | 'radio';
  entry?: LoreEntry | null;
  radioEntry?: OverlordRadioIntelEntry | null;
  puzzleConfig: SeededPuzzleConfig;
  activeTape: ActiveTapePlaybackState | null;
  isVoiceSpeaking: boolean;
  zoomScale?: boolean;
  onClickZoom?: () => void;
}

function drawAnimatedCalloutArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  t: number,
  color: string,
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const ang = Math.atan2(dy, dx);
  const pulse = (t * 1.6) % 1;
  const px = x1 + dx * pulse;
  const py = y1 + dy * pulse;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(px, py, 3.2, 0, Math.PI * 2);
  ctx.fill();

  const h1 = ang + Math.PI * 0.82;
  const h2 = ang - Math.PI * 0.82;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 + Math.cos(h1) * 8, y2 + Math.sin(h1) * 8);
  ctx.lineTo(x2 + Math.cos(h2) * 8, y2 + Math.sin(h2) * 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export const JournalTelemetryCanvas: React.FC<JournalTelemetryCanvasProps> = ({
  mode,
  entry,
  radioEntry,
  puzzleConfig,
  activeTape,
  isVoiceSpeaking,
  zoomScale = false,
  onClickZoom,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reelAngleRef = useRef(0);
  const reelSpeedRef = useRef(0.35);
  const tapeCounterRef = useRef(0);

  const logicalW = zoomScale ? 860 : 680;
  const logicalH = zoomScale ? 320 : 284;

  useEffect(() => {
    let raf = 0;
    let lastTs = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const cvs = canvasRef.current;
      const ctx = cvs?.getContext('2d');
      if (cvs && ctx) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const targetW = Math.floor(logicalW * dpr);
        const targetH = Math.floor(logicalH * dpr);
        if (cvs.width !== targetW || cvs.height !== targetH) {
          cvs.width = targetW;
          cvs.height = targetH;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, logicalW, logicalH);

        const uScale = Math.min(logicalW / 560, logicalH / 224);
        const W = 560;
        const H = 176;
        const stageH = logicalH / uScale;
        const yPad = (stageH - H) * 0.5;
        const t = now / 1000;

        // Fill outer frame backdrop to match document material seamlessly
        if (mode === 'radio') {
          ctx.fillStyle = '#030E0D';
        } else if (entry?.category === 'NEWSPAPERS') {
          ctx.fillStyle = '#D5C7A6';
        } else if (entry?.category === 'CRT_EMAILS') {
          ctx.fillStyle = '#03110E';
        } else if (entry?.category === 'NOTES') {
          ctx.fillStyle = '#E8D9AD';
        } else {
          ctx.fillStyle = '#090E16';
        }
        ctx.fillRect(0, 0, logicalW, logicalH);

        ctx.save();
        ctx.scale(uScale, uScale);
        ctx.translate(
          (logicalW / uScale - W) * 0.5,
          yPad,
        );

        // =====================================================================
        // 1. OVERLORD RADIO (94.8 MHz): RADAR SWEEP + CARRIER WAVE + METER
        // =====================================================================
        if (mode === 'radio' && radioEntry) {
          ctx.fillStyle = '#030E0D';
          ctx.fillRect(0, 0, W, H);

          const isUrgent =
            radioEntry.id === 'intel_11_final_30m' ||
            radioEntry.id === 'intel_04_bio_warden' ||
            radioEntry.id === 'intel_06_aegis_core';
          const accent = isUrgent ? '#FFB703' : '#2EC4B6';

          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.8;
          ctx.strokeRect(6, 6, W - 12, H - 12);

          // Top telemetry header strip
          ctx.fillStyle = 'rgba(46, 196, 182, 0.14)';
          ctx.fillRect(8, 8, W - 16, 22);
          ctx.fillStyle = '#2EC4B6';
          ctx.font = "bold 9.5px 'Share Tech Mono', monospace";
          ctx.textAlign = 'left';
          ctx.fillText(`BUNKER TELEMETRY • 94.8 MHz CARRIER LOCK`, 14, 22);
          ctx.fillStyle = isUrgent ? '#FFB703' : '#67E8F9';
          ctx.textAlign = 'right';
          ctx.fillText(cleanPlainNoHyphen(radioEntry.code), W - 14, 22);

          // Left: Circular Bunker Radar Sweep + Seismic Contact Blips
          const rcx = 92;
          const rcy = 102;
          const maxR = 56;
          ctx.fillStyle = '#020908';
          ctx.beginPath();
          ctx.arc(rcx, rcy, maxR, 0, Math.PI * 2);
          ctx.fill();

          for (let r = 18; r <= maxR; r += 19) {
            ctx.strokeStyle = 'rgba(46, 196, 182, 0.28)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(rcx, rcy, Math.max(1, r), 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.moveTo(rcx - maxR, rcy);
          ctx.lineTo(rcx + maxR, rcy);
          ctx.moveTo(rcx, rcy - maxR);
          ctx.lineTo(rcx, rcy + maxR);
          ctx.stroke();

          // Rotating radar phosphor sweep wedge
          const sweepA = (t * 2.1) % (Math.PI * 2);
          ctx.save();
          ctx.translate(rcx, rcy);
          ctx.fillStyle = 'rgba(46, 196, 182, 0.22)';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, maxR, sweepA - 0.55, sweepA);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = '#67E8F9';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(sweepA) * maxR, Math.sin(sweepA) * maxR);
          ctx.stroke();
          ctx.restore();

          // Seismic contact blips tailored by TX number
          const seedOff = radioEntry.txNumber * 1.17;
          for (let b = 0; b < 4; b++) {
            const ba = seedOff + b * 1.65;
            const br = 16 + ((b * 13 + radioEntry.txNumber * 5) % 34);
            const bx = rcx + Math.cos(ba) * br;
            const by = rcy + Math.sin(ba) * br;
            const angDiff =
              ((sweepA - ba) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
            const glow = Math.max(0.25, 1 - angDiff / (Math.PI * 1.7));
            ctx.fillStyle =
              b === 0
                ? `rgba(230, 57, 70, ${glow})`
                : `rgba(255, 183, 3, ${glow})`;
            ctx.beginPath();
            ctx.arc(bx, by, b === 0 ? 4.2 : 3.1, 0, Math.PI * 2);
            ctx.fill();
          }

          // Center: Pulsing Emerald 94.8 MHz Sinusoidal Carrier Waveform
          const wx = 166;
          const wy = 40;
          const ww = 258;
          const wh = 120;
          ctx.fillStyle = '#020A09';
          ctx.strokeStyle = 'rgba(46, 196, 182, 0.35)';
          ctx.lineWidth = 1.2;
          ctx.fillRect(wx, wy, ww, wh);
          ctx.strokeRect(wx, wy, ww, wh);

          ctx.strokeStyle = 'rgba(46, 196, 182, 0.1)';
          for (let gx = wx + 26; gx < wx + ww; gx += 26) {
            ctx.beginPath();
            ctx.moveTo(gx, wy);
            ctx.lineTo(gx, wy + wh);
            ctx.stroke();
          }

          const voiceBoost = isVoiceSpeaking && !activeTape ? 1.55 : 1.0;
          // Sub-harmonic wave
          ctx.strokeStyle = 'rgba(103, 232, 249, 0.38)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          for (let x = 0; x <= ww - 8; x += 3) {
            const env = Math.sin((x / (ww - 8)) * Math.PI);
            const y =
              wy +
              wh * 0.5 +
              Math.sin(x * 0.075 - t * 6.5) * 18 * env * voiceBoost;
            if (x === 0) ctx.moveTo(wx + 4 + x, y);
            else ctx.lineTo(wx + 4 + x, y);
          }
          ctx.stroke();

          // Primary 94.8 MHz emerald carrier wave
          ctx.strokeStyle = '#2EC4B6';
          ctx.lineWidth = 2.3;
          ctx.beginPath();
          for (let x = 0; x <= ww - 8; x += 2) {
            const env = Math.sin((x / (ww - 8)) * Math.PI);
            const mod =
              Math.sin(x * 0.09 + t * 9.2) * 22 +
              Math.cos(x * 0.21 - t * 14.0) * 9;
            const y = wy + wh * 0.5 + mod * env * voiceBoost;
            if (x === 0) ctx.moveTo(wx + 4 + x, y);
            else ctx.lineTo(wx + 4 + x, y);
          }
          ctx.stroke();

          ctx.fillStyle = '#A7F3D0';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'left';
          ctx.fillText(
            isVoiceSpeaking && !activeTape
              ? 'VOICE MODULATION ACTIVE'
              : 'CARRIER WAVE 94.8 MHz STABLE',
            wx + 8,
            wy + 15,
          );
          ctx.fillStyle = '#FFB703';
          ctx.fillText(
            `SECTOR BAND: ${radioEntry.floorBadge}`,
            wx + 8,
            wy + wh - 8,
          );

          // Right: Multi-Bar Signal Strength Meter
          const mx = 438;
          const my = 40;
          const mw = 108;
          const mh = 120;
          ctx.fillStyle = '#020A09';
          ctx.strokeStyle = 'rgba(46, 196, 182, 0.35)';
          ctx.fillRect(mx, my, mw, mh);
          ctx.strokeRect(mx, my, mw, mh);

          ctx.fillStyle = '#2EC4B6';
          ctx.font = 'bold 8.5px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('SIGNAL METER', mx + mw / 2, my + 14);

          const baseBars =
            radioEntry.floorBadge === '1F'
              ? 8
              : radioEntry.floorBadge === 'B1'
                ? 6
                : 5;
          const liveBars = Math.min(
            9,
            Math.max(3, baseBars + Math.round(Math.sin(t * 5.2) * 1.2)),
          );
          for (let i = 0; i < 9; i++) {
            const by = my + mh - 26 - i * 9;
            const lit = i < liveBars;
            ctx.fillStyle = !lit
              ? '#0F172A'
              : i >= 7
                ? '#E63946'
                : i >= 5
                  ? '#FFB703'
                  : '#2EC4B6';
            ctx.fillRect(mx + 16, by, mw - 32, 6);
          }
          ctx.fillStyle = '#E2E8F0';
          ctx.fillText(
            `TX ${String(radioEntry.txNumber).padStart(2, '0')} OF 12`,
            mx + mw / 2,
            my + mh - 7,
          );
        }

        // =====================================================================
        // 2. PRESS & LEDGERS (01 - 07, 31 - 33): MICROFICHE GRAIN + RULINGS + STAMP
        // =====================================================================
        else if (entry && entry.category === 'NEWSPAPERS') {
          const paperGrad = ctx.createLinearGradient(0, 0, W, H);
          paperGrad.addColorStop(0, '#E7DFC8');
          paperGrad.addColorStop(0.55, '#DDD2B7');
          paperGrad.addColorStop(1, '#CFC19E');
          ctx.fillStyle = paperGrad;
          ctx.fillRect(0, 0, W, H);

          // Masthead & double archival rule
          ctx.fillStyle = '#181613';
          ctx.font = "bold 12px 'Chakra Petch', sans-serif";
          ctx.textAlign = 'left';
          ctx.fillText(
            entry.mastheadOrHeader ?? 'HARBOR GAZETTE ARCHIVE',
            14,
            20,
          );
          ctx.font = "bold 9px 'Share Tech Mono', monospace";
          ctx.textAlign = 'right';
          ctx.fillText(entry.dateCode, W - 14, 19);

          ctx.strokeStyle = '#1C1917';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(14, 26);
          ctx.lineTo(W - 14, 26);
          ctx.moveTo(14, 29.5);
          ctx.lineTo(W - 14, 29.5);
          ctx.stroke();

          // Entry-specific newspaper column or ledger table rulings
          if (entry.id === 'lore_01_cannery_clipping') {
            // Coastal Cannery / Cradle Gate Halftone Sketch + Column Rulings
            ctx.fillStyle = '#292524';
            ctx.fillRect(16, 38, 224, 122);
            // Searchlight beams sweeping across cannery gate
            const sweep1 = Math.sin(t * 1.4) * 22;
            ctx.fillStyle = 'rgba(255, 243, 176, 0.24)';
            ctx.beginPath();
            ctx.moveTo(46, 156);
            ctx.lineTo(105 + sweep1, 42);
            ctx.lineTo(148 + sweep1, 42);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#0C0A09';
            ctx.fillRect(58, 92, 138, 68);
            ctx.strokeStyle = '#D6D3D1';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(86, 108, 82, 52);
            ctx.fillStyle = '#E7DFC8';
            ctx.font = 'bold 9px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('1F 01 GATE WELDED', 127, 84);

            // Newspaper text column lines on right
            ctx.strokeStyle = '#44403C';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(252, 38);
            ctx.lineTo(252, 160);
            ctx.moveTo(400, 38);
            ctx.lineTo(400, 160);
            ctx.stroke();

            ctx.fillStyle = '#1C1917';
            ctx.textAlign = 'left';
            ctx.font = 'bold 9.5px monospace';
            ctx.fillText('COASTAL CANNERY SEALED', 260, 50);
            ctx.font = '9px monospace';
            ctx.fillText('Outer gate welded 18:00', 260, 68);
            ctx.fillText('Escape via B2 15 Lift', 260, 84);
            ctx.fillText('Deadline: 00:00:00', 260, 100);
          } else {
            // Double-entry archival ledger table rulings
            const rows =
              entry.id === 'lore_02_visitor_ledger'
                ? [
                    ['LOG 01', 'SUN EMBLEM', '1F 03 VINE POD'],
                    ['LOG 02', 'MOON EMBLEM', '1F 07 PHARMACY'],
                    ['LOG 03', 'STAR EMBLEM', '1F 09 STUDY SAFE'],
                    ['STATUS', 'ATRIUM LIFT', 'SEAT ALL THREE'],
                  ]
                : entry.id === 'lore_03_budget_invoice'
                  ? [
                      ['VCH 11', 'RIOT BALLISTIC SHIELDS', 'FLANK OR KNEES'],
                      ['VCH 14', 'NEURAL SHOCK COLLARS', 'HIGH VOLTAGE'],
                      ['VCH 19', 'THERMITE CORE RING', '00:00 ARMED'],
                      ['MARGIN', '1F 09 WALL SAFE PIN', puzzleConfig.directorSafePin],
                    ]
                  : entry.id === 'lore_04_donor_manifest'
                    ? [
                        ['LOT 04', '14 COLD TRANSFERS', 'B1 06 MORGUE'],
                        ['TRAIT', 'OCULAR SIGHT', 'ZERO VISION'],
                        ['HUNT', 'ACOUSTIC SOUND', 'KEEP QUIET'],
                        ['DOOR', 'SOUTH MORGUE BOLT', 'B1 09 LOOP'],
                      ]
                    : entry.id === 'lore_05_master_ledger'
                      ? [
                          ['PROOF', 'NECROGENESIS LEDGER', 'BOARD SIGNED'],
                          ['GOAL 1', 'B2 13 REACTOR CORE', 'CRYO PURGE'],
                          ['GOAL 2', 'B2 15 FREIGHT LIFT', 'EXTRACT PROOF'],
                          ['SYNC', 'KEY EVIDENCE', 'VERIFIED'],
                        ]
                      : entry.id === 'lore_06_site10_manifest'
                        ? [
                            ['FLIGHT', '6 QUEEN EMBRYOS', 'AIRLIFTED'],
                            ['COORD', '78.4 N 14.2 E', 'POLAR GLACIER'],
                            ['SCALE', '48 BIO REACTORS', 'SITE 10 ACTIVE'],
                            ['GOAL', '40 OF 40 LORE', 'TRUE ENDING'],
                          ]
                        : entry.id === 'lore_07_evacuation_order'
                          ? [
                              ['ORDER', '142 CRADLE STAFF', 'DENIED EVAC'],
                              ['REASON', 'HIVE COMBAT TEST', 'PROTOCOL ZERO'],
                              ['TARGETS', 'VANCE AND ROSTOVA', 'LIVE SUBJECTS'],
                              ['COUNTER', 'FREEZE B2 13 CORE', 'BREAK COVERUP'],
                            ]
                          : entry.id === 'lore_31_hazard_bribe_voucher'
                            ? [
                                ['CHECK', 'PELICAN LOGISTICS', '$42,000 PAID'],
                                ['WAIVER', 'Q4 DRAIN AUDIT', 'PORT DOCK 4'],
                                ['SIGNER', 'C. HENDRICKS', 'BLANK SHEET'],
                                ['MEMO', 'SEAL B1 MANIFEST', 'BURN RECEIPT'],
                              ]
                            : entry.id === 'lore_32_nda_settlement_ledger'
                              ? [
                                  ['CLAUSE', 'FORCE MAJEURE 9B', 'PENSIONS FROZEN'],
                                  ['PAYOUT', '$15,000 NDA HUSH', 'VOID IF LEAKED'],
                                  ['FILE', 'CPL. D. VANCE #409', 'SARAH / LILY'],
                                  ['STATUS', 'HOLD UNTIL 00:00', 'ASSET SCRUB'],
                                ]
                              : [
                                  ['SHELL', 'CRADLE WRITE OFF', '$18.4M LOSS'],
                                  ['TELEM', 'B2 13 COMBAT DATA', '$1.42B BID'],
                                  ['CHARGE', '48 THERMITE RINGS', '00:00 ARMED'],
                                  ['DIRECT', 'AEGIS CORE WIPE', 'ZERO WITNESSES'],
                                ];

            ctx.strokeStyle = 'rgba(28, 25, 23, 0.35)';
            ctx.lineWidth = 1;
            for (let r = 0; r < rows.length; r++) {
              const ry = 42 + r * 29;
              ctx.fillStyle =
                r % 2 === 0 ? 'rgba(28, 25, 23, 0.06)' : 'rgba(255,255,255,0.18)';
              ctx.fillRect(16, ry, W - 32, 24);
              ctx.strokeRect(16, ry, W - 32, 24);

              ctx.fillStyle = '#1C1917';
              ctx.font = 'bold 9.5px monospace';
              ctx.textAlign = 'left';
              ctx.fillText(rows[r][0], 24, ry + 15);
              ctx.fillText(rows[r][1], 96, ry + 15);
              ctx.fillStyle = '#991B1B';
              ctx.fillText(rows[r][2], 318, ry + 15);
            }
            ctx.beginPath();
            ctx.moveTo(88, 38);
            ctx.lineTo(88, 160);
            ctx.moveTo(310, 38);
            ctx.lineTo(310, 160);
            ctx.stroke();
          }

          // Subtle microfiche reader scan bar + drifting film grain specks
          const scanY = 32 + ((t * 34) % (H - 44));
          ctx.fillStyle = 'rgba(255, 251, 235, 0.22)';
          ctx.fillRect(12, scanY, W - 24, 7);

          for (let g = 0; g < 26; g++) {
            const gx = ((g * 73 + Math.floor(t * 24) * 19) % (W - 24)) + 12;
            const gy = ((g * 41 + Math.floor(t * 18) * 13) % (H - 24)) + 12;
            ctx.fillStyle =
              g % 3 === 0 ? 'rgba(28,25,23,0.22)' : 'rgba(28,25,23,0.12)';
            ctx.fillRect(gx, gy, 1.8, 1.8);
          }

          // Crisp angled crimson CLASSIFIED // AEGIS VANGUARD stamp
          ctx.save();
          ctx.translate(W - 134, H - 36);
          ctx.rotate(-0.14);
          ctx.fillStyle = 'rgba(230, 57, 70, 0.1)';
          ctx.strokeStyle = '#B91C1C';
          ctx.lineWidth = 2.2;
          ctx.fillRect(-106, -15, 212, 30);
          ctx.strokeRect(-106, -15, 212, 30);
          ctx.fillStyle = '#B91C1C';
          ctx.font = "bold 10px 'Share Tech Mono', monospace";
          ctx.textAlign = 'center';
          ctx.fillText('CLASSIFIED • AEGIS VANGUARD', 0, 4);
          ctx.restore();
        }

        // =====================================================================
        // 3. CRT TERMINALS (08 - 15, 34 - 35): PHOSPHOR SCANLINES + CURSOR + SCHEMATIC
        // =====================================================================
        else if (entry && entry.category === 'CRT_EMAILS') {
          ctx.fillStyle = '#03110E';
          ctx.fillRect(0, 0, W, H);

          ctx.strokeStyle = '#2EC4B6';
          ctx.lineWidth = 2;
          ctx.strokeRect(7, 7, W - 14, H - 14);

          // Phosphor grid
          ctx.strokeStyle = 'rgba(46, 196, 182, 0.08)';
          ctx.lineWidth = 1;
          for (let gx = 28; gx < W - 10; gx += 24) {
            ctx.beginPath();
            ctx.moveTo(gx, 10);
            ctx.lineTo(gx, H - 10);
            ctx.stroke();
          }
          for (let gy = 34; gy < H - 10; gy += 22) {
            ctx.beginPath();
            ctx.moveTo(10, gy);
            ctx.lineTo(W - 10, gy);
            ctx.stroke();
          }

          // CRT Header + Blinking Terminal Cursor
          const blink = Math.sin(t * 6.2) > 0;
          ctx.fillStyle = 'rgba(46, 196, 182, 0.16)';
          ctx.fillRect(9, 9, W - 18, 22);
          ctx.fillStyle = '#2EC4B6';
          ctx.font = "bold 9.5px 'Share Tech Mono', monospace";
          ctx.textAlign = 'left';
          const hdrTxt = `${entry.mastheadOrHeader ?? 'CRT TERMINAL'}${blink ? ' █' : ''}`;
          ctx.fillText(hdrTxt, 15, 23);
          ctx.fillStyle = '#FFB703';
          ctx.textAlign = 'right';
          ctx.fillText(entry.encryptionOrEdition ?? 'CRT LOG', W - 15, 23);

          // Entry-tailored live schematic diagram (08 - 15)
          if (entry.id === 'lore_08_gate_lockout') {
            // Gate lock circuit: 1F 03 Shutter [OPEN] <-- 1F 01 Console --> 1F 02 Safe Room
            const nodes = [
              {x: 34, y: 66, w: 132, h: 48, lbl: '1F 03 SHUTTER', col: '#2EC4B6'},
              {x: 214, y: 66, w: 132, h: 48, lbl: '1F 01 BOOTH [E]', col: '#67E8F9'},
              {x: 394, y: 66, w: 132, h: 48, lbl: '1F 02 SAFE ROOM', col: '#2EC4B6'},
            ];
            nodes.forEach((n) => {
              ctx.fillStyle = 'rgba(46,196,182,0.1)';
              ctx.strokeStyle = n.col;
              ctx.lineWidth = 1.6;
              ctx.fillRect(n.x, n.y, n.w, n.h);
              ctx.strokeRect(n.x, n.y, n.w, n.h);
              ctx.fillStyle = '#E2E8F0';
              ctx.font = 'bold 9.5px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(n.lbl, n.x + n.w / 2, n.y + 28);
            });
            drawAnimatedCalloutArrow(ctx, 214, 90, 168, 90, t, '#2EC4B6');
            drawAnimatedCalloutArrow(ctx, 346, 90, 392, 90, t, '#2EC4B6');
            ctx.fillStyle = blink ? '#E63946' : '#FCA5A5';
            ctx.textAlign = 'center';
            ctx.fillText(
              'SOUTH GATE WELDED // EXTRACT VIA B2 15 BEFORE 00:00:00',
              W / 2,
              146,
            );
          } else if (entry.id === 'lore_09_triage_log') {
            // Medical UV Mixer + Northeast Locker schematic
            ctx.strokeStyle = '#2EC4B6';
            ctx.lineWidth = 1.6;
            ctx.strokeRect(26, 48, 228, 98);
            ctx.fillStyle = '#67E8F9';
            ctx.font = 'bold 9.5px monospace';
            ctx.textAlign = 'left';
            ctx.fillText('NW UV MIXING BENCH', 38, 68);
            ctx.fillStyle = '#E2E8F0';
            ctx.fillText('BASE DEFOLIANT -> SPRAY', 38, 92);
            ctx.fillStyle = '#2EC4B6';
            ctx.fillText('WITHERS 1F 03 VINE POD', 38, 114);

            ctx.strokeStyle = '#FFB703';
            ctx.strokeRect(284, 48, 250, 98);
            ctx.fillStyle = '#FFB703';
            ctx.fillText('NE TRIAGE LOCKER', 296, 68);
            ctx.fillStyle = '#E63946';
            ctx.fillText('+2 SLOTS & 1F 11 ARMORY CODE', 296, 92);
            ctx.fillStyle = '#FDE68A';
            ctx.fillText('CAUTION: AMBUSH HOSTS ON FLOOR', 296, 118);
          } else if (entry.id === 'lore_10_cctv_alert') {
            // 4-Quadrant CCTV Grid
            const cams = [
              {x: 24, y: 42, code: 'CAM 1F 05 GREENHOUSE'},
              {x: 286, y: 42, code: 'CAM 1F 06 TRIAGE WARD'},
              {x: 24, y: 104, code: 'CAM 1F 08 QUARANTINE'},
              {x: 286, y: 104, code: 'CAM 1F 04 ATRIUM HUB'},
            ];
            cams.forEach((cm, idx) => {
              ctx.fillStyle = '#041A15';
              ctx.strokeStyle = '#2EC4B6';
              ctx.lineWidth = 1.3;
              ctx.fillRect(cm.x, cm.y, 250, 52);
              ctx.strokeRect(cm.x, cm.y, 250, 52);
              ctx.fillStyle = '#2EC4B6';
              ctx.font = 'bold 8.5px monospace';
              ctx.textAlign = 'left';
              ctx.fillText(cm.code, cm.x + 8, cm.y + 14);

              const bx = cm.x + 80 + Math.sin(t * 1.8 + idx * 1.4) * 55;
              const by = cm.y + 34;
              ctx.fillStyle = '#E63946';
              ctx.beginPath();
              ctx.arc(bx, by, 4, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = 'rgba(230,57,70,0.5)';
              ctx.beginPath();
              ctx.arc(bx, by, Math.max(2, 7 + Math.sin(t * 6 + idx) * 3), 0, Math.PI * 2);
              ctx.stroke();
            });
          } else if (entry.id === 'lore_11_power_manual') {
            // Power Grid Breakers & Busbar Angles
            puzzleConfig.stdBreakerSwitches.forEach((sw, idx) => {
              const bx = 24 + idx * 96;
              ctx.strokeStyle = sw.solutionOn ? '#2EC4B6' : '#475569';
              ctx.lineWidth = 1.8;
              ctx.strokeRect(bx, 48, 84, 82);
              ctx.fillStyle = '#E2E8F0';
              ctx.font = 'bold 9.5px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(cleanPlainNoHyphen(sw.code), bx + 42, 66);
              ctx.fillStyle = '#FFB703';
              ctx.fillText(`${sw.kv} kV`, bx + 42, 86);
              ctx.fillStyle = sw.solutionOn ? '#2EC4B6' : '#64748B';
              ctx.fillText(sw.solutionOn ? 'ON' : 'OFF', bx + 42, 112);
            });
            ctx.textAlign = 'left';
            ctx.font = 'bold 9.5px monospace';
            ctx.fillStyle = '#2EC4B6';
            ctx.fillText(`STD SUM: ${puzzleConfig.stdGeneratorTargetKv} kV`, 324, 62);
            ctx.fillStyle = '#FFB703';
            ctx.fillText(
              `HC TILES: ${puzzleConfig.busbarSolutionRotations.join(' / ')} deg`,
              324,
              90,
            );
            ctx.fillStyle = '#67E8F9';
            ctx.fillText(
              `NM GRID: A ${puzzleConfig.polarityTargetAlpha} / B ${puzzleConfig.polarityTargetBeta} kV`,
              324,
              118,
            );
          } else if (entry.id === 'lore_12_thorne_terminal') {
            // Neural Splicing ECG & Regeneration Waveform
            ctx.strokeStyle = '#E63946';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let x = 24; x <= 330; x += 3) {
              const phase = ((x + t * 110) % 72) / 72;
              const spike =
                phase > 0.42 && phase < 0.5
                  ? -34
                  : phase >= 0.5 && phase < 0.58
                    ? 24
                    : Math.sin(x * 0.08 + t * 5) * 4;
              const y = 102 + spike;
              if (x === 24) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.fillStyle = '#FFB703';
            ctx.font = 'bold 9.5px monospace';
            ctx.textAlign = 'left';
            ctx.fillText('SUBJECT: DR. JULIAN THORNE', 350, 66);
            ctx.fillStyle = '#E63946';
            ctx.fillText('REGEN RATE: INSTANT ON B1', 350, 94);
            ctx.fillStyle = '#2EC4B6';
            ctx.fillText('CURE: B2 13 CRYO PURGE', 350, 122);
          } else if (entry.id === 'lore_13_collar_specs') {
            // Neck Limiter Collar Circuit
            const cx = 148;
            const cy = 102;
            ctx.strokeStyle = '#2EC4B6';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(cx, cy, 58, 26, 0, 0, Math.PI * 2);
            ctx.stroke();

            // Animated electric arc across collar nodes
            ctx.strokeStyle = blink ? '#67E8F9' : '#FFF3B0';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx - 42, cy - 12);
            ctx.lineTo(cx - 12, cy + (blink ? 8 : -8));
            ctx.lineTo(cx + 16, cy + (blink ? -9 : 9));
            ctx.lineTo(cx + 42, cy - 10);
            ctx.stroke();

            ctx.textAlign = 'left';
            ctx.font = 'bold 9.5px monospace';
            ctx.fillStyle = '#67E8F9';
            ctx.fillText('COLLAR OVERLOAD TRIGGERS:', 244, 62);
            ctx.fillStyle = '#E2E8F0';
            ctx.fillText('1. FLASHBANG OR STUN CELL [G]', 244, 86);
            ctx.fillText('2. ARC STUN BATON STRIKE', 244, 108);
            ctx.fillStyle = '#2EC4B6';
            ctx.fillText('3. FOCUSED SHOT ON COLLAR', 244, 130);
          } else if (entry.id === 'lore_14_cryo_mixing') {
            // Spinning Cryo Centrifuge Rotor + Seeded Formula
            const cx = 106;
            const cy = 102;
            ctx.strokeStyle = '#67E8F9';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, 44, 0, Math.PI * 2);
            ctx.stroke();

            for (let k = 0; k < 4; k++) {
              const a = t * 3.2 + (k * Math.PI) / 2;
              ctx.fillStyle = k % 2 === 0 ? '#2EC4B6' : '#FFB703';
              ctx.beginPath();
              ctx.arc(
                cx + Math.cos(a) * 26,
                cy + Math.sin(a) * 26,
                7,
                0,
                Math.PI * 2,
              );
              ctx.fill();
            }

            ctx.textAlign = 'left';
            ctx.font = 'bold 9.5px monospace';
            ctx.fillStyle = '#2EC4B6';
            ctx.fillText(
              `STD: ${cleanPlainNoHyphen(STD_CHEM_FLASKS[puzzleConfig.stdReagentPair[0]].code)} + ${cleanPlainNoHyphen(STD_CHEM_FLASKS[puzzleConfig.stdReagentPair[1]].code)}`,
              178,
              64,
            );
            ctx.fillStyle = '#FFB703';
            ctx.fillText(
              `HC: ${puzzleConfig.hcDistillSequence.map((i) => cleanPlainNoHyphen(HC_DISTILL_REAGENTS[i].code)).join(' > ')}`,
              178,
              96,
            );
            ctx.fillStyle = '#67E8F9';
            ctx.fillText(
              `NM: ${puzzleConfig.nmTitrationSequence.map((i) => cleanPlainNoHyphen(NM_CATALYSTS[i].code)).join(' > ')}`,
              178,
              128,
            );
          } else if (entry.id === 'lore_34_autopsy_intake_crt') {
            // 34: Autopsy Acoustic Hyper-Sensitivity Waveform & Duct Alert
            ctx.strokeStyle = '#67E8F9';
            ctx.lineWidth = 1.6;
            ctx.strokeRect(24, 44, 246, 108);
            ctx.fillStyle = '#67E8F9';
            ctx.font = 'bold 9px monospace';
            ctx.textAlign = 'left';
            ctx.fillText('SPECIMEN #07-C • COCHLEAR GAIN', 34, 62);

            ctx.strokeStyle = '#E63946';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let x = 34; x <= 258; x += 3) {
              const amp = 10 + 18 * Math.abs(Math.sin(t * 6 + x * 0.12));
              const y = 108 + Math.sin(x * 0.25 - t * 14) * amp;
              if (x === 34) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();

            ctx.fillStyle = '#E2E8F0';
            ctx.font = 'bold 9.5px monospace';
            ctx.fillText('OCULAR SIGHT: 0% ATROPHY', 292, 66);
            ctx.fillStyle = '#FFB703';
            ctx.fillText('COCHLEAR GAIN: +410% (>25 dB)', 292, 96);
            ctx.fillStyle = blink ? '#E63946' : '#FCA5A5';
            ctx.fillText('OVERHEAD DUCT BREACH: SLAB A', 292, 126);
          } else if (entry.id === 'lore_35_forged_trial_crt') {
            // 35: Cloned Clearance Audit Node Trace
            ctx.strokeStyle = '#E63946';
            ctx.lineWidth = 1.8;
            ctx.strokeRect(24, 48, 186, 42);
            ctx.strokeStyle = '#2EC4B6';
            ctx.strokeRect(334, 48, 200, 42);
            ctx.fillStyle = '#FCA5A5';
            ctx.font = 'bold 9px monospace';
            ctx.textAlign = 'left';
            ctx.fillText('ORIGIN: DIRECTOR_STUDY_09', 34, 68);
            ctx.fillText('02:14:07 • AUTH FORGED', 34, 82);
            ctx.fillStyle = '#67E8F9';
            ctx.fillText('CLONED: ROSTOVA_E_CRYO', 344, 68);
            ctx.fillText('LOCKED ON 1F TERMINAL', 344, 82);
            drawAnimatedCalloutArrow(ctx, 214, 69, 330, 69, t, '#E63946');

            ctx.fillStyle = '#FFB703';
            ctx.font = 'bold 9.5px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(
              'STAGE-ONE HUMAN TRIALS SIGNED WITHOUT LEAD CHEMIST CONSENT',
              W / 2,
              124,
            );
            ctx.fillStyle = '#2EC4B6';
            ctx.fillText('ARCHIVE DRIVE COPIED -> B2-04 CRYO VAULT', W / 2, 146);
          } else {
            // 15: Reactor Core & Glowing Crimson Cyst Nodes
            const cx = 132;
            const cy = 102;
            ctx.strokeStyle = '#2EC4B6';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, 24, 0, Math.PI * 2);
            ctx.stroke();

            for (let k = 0; k < 4; k++) {
              const a = (k * Math.PI) / 2 + 0.4 + Math.sin(t * 3 + k) * 0.12;
              const nx = cx + Math.cos(a) * 52;
              const ny = cy + Math.sin(a) * 44;
              ctx.strokeStyle = '#7F1D1D';
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(nx, ny);
              ctx.stroke();

              ctx.fillStyle = '#E63946';
              ctx.beginPath();
              ctx.arc(nx, ny, Math.max(3, 6 + Math.sin(t * 9 + k) * 2), 0, Math.PI * 2);
              ctx.fill();
            }

            ctx.textAlign = 'left';
            ctx.font = 'bold 9.5px monospace';
            ctx.fillStyle = '#2EC4B6';
            ctx.fillText('B2 10 CONSOLE UNLOCKS B2 13', 228, 66);
            ctx.fillStyle = '#E63946';
            ctx.fillText('TARGET GLOWING CRIMSON CYSTS', 228, 96);
            ctx.fillStyle = '#FFB703';
            ctx.fillText('1 HIT SNAPS LASHING TENDRIL!', 228, 126);
          }

          // Rolling phosphor scanlines & sweep beam
          ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
          for (let y = 10; y < H - 10; y += 3) {
            ctx.fillRect(10, y, W - 20, 1);
          }
          const sweepY = 32 + ((t * 46) % (H - 44));
          ctx.fillStyle = 'rgba(46, 196, 182, 0.1)';
          ctx.fillRect(10, sweepY, W - 20, 6);
        }

        // =====================================================================
        // 4. FIELD NOTES (16 - 23, 36 - 37): TACTICAL CLIPBOARD + ANIMATED CALLOUTS
        // =====================================================================
        else if (entry && entry.category === 'NOTES') {
          const padGrad = ctx.createLinearGradient(0, 0, 0, H);
          padGrad.addColorStop(0, '#F5ECCD');
          padGrad.addColorStop(1, '#E6D7AA');
          ctx.fillStyle = padGrad;
          ctx.fillRect(0, 0, W, H);

          // Ruled lines & red margin
          ctx.strokeStyle = 'rgba(59, 130, 246, 0.22)';
          ctx.lineWidth = 1;
          for (let ry = 32; ry < H; ry += 18) {
            ctx.beginPath();
            ctx.moveTo(0, ry);
            ctx.lineTo(W, ry);
            ctx.stroke();
          }
          ctx.strokeStyle = 'rgba(217, 4, 41, 0.35)';
          ctx.beginPath();
          ctx.moveTo(38, 0);
          ctx.lineTo(38, H);
          ctx.stroke();

          // Weathered coffee ring & blood smudge texture on field notes
          ctx.save();
          ctx.strokeStyle = 'rgba(120, 72, 24, 0.14)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(W - 64, 42, 24, 0, Math.PI * 2);
          ctx.stroke();

          if (
            entry.id === 'lore_17_weed_killer' ||
            entry.id === 'lore_18_hunter_warning' ||
            entry.id === 'lore_22_acid_reminder' ||
            entry.id === 'lore_37_aqueduct_scrawl'
          ) {
            const smudge = ctx.createRadialGradient(
              W - 34,
              H - 28,
              2,
              W - 34,
              H - 28,
              32,
            );
            smudge.addColorStop(0, 'rgba(136, 19, 24, 0.34)');
            smudge.addColorStop(0.55, 'rgba(127, 29, 29, 0.14)');
            smudge.addColorStop(1, 'rgba(127, 29, 29, 0)');
            ctx.fillStyle = smudge;
            ctx.beginPath();
            ctx.arc(W - 34, H - 28, 32, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();

          // Top metal clipboard clip / red pushpin accent
          ctx.fillStyle = '#334155';
          ctx.fillRect(W / 2 - 44, 0, 88, 10);
          ctx.fillStyle = '#B91C1C';
          ctx.beginPath();
          ctx.arc(22, 16, 5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#0F172A';
          ctx.font = "bold 11px 'Chakra Petch', sans-serif";
          ctx.textAlign = 'left';
          ctx.fillText(entry.mastheadOrHeader ?? 'FIELD SURVIVAL SKETCH', 48, 22);

          if (entry.id === 'lore_16_guard_sticky') {
            puzzleConfig.stdRotaryDigits.forEach((dig, idx) => {
              const cx = 86 + idx * 64;
              const cy = 88;
              ctx.strokeStyle = '#1E293B';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(cx, cy, 22, 0, Math.PI * 2);
              ctx.stroke();
              ctx.fillStyle = '#B91C1C';
              ctx.font = 'bold 16px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(String(dig), cx, cy + 6);
            });
            drawAnimatedCalloutArrow(ctx, 250, 88, 304, 88, t, '#0F766E');
            ctx.textAlign = 'left';
            ctx.font = 'bold 9.5px monospace';
            ctx.fillStyle = '#0F172A';
            ctx.fillText(
              `WIRES: R${puzzleConfig.wireBridgeTargets[0]} A${puzzleConfig.wireBridgeTargets[1]} T${puzzleConfig.wireBridgeTargets[2]} V${puzzleConfig.wireBridgeTargets[3]}`,
              314,
              76,
            );
            ctx.fillStyle = '#0F766E';
            ctx.fillText(
              `OSC: ${puzzleConfig.oscTargetHz} Hz / ${puzzleConfig.oscTargetDb} dB`,
              314,
              102,
            );
            ctx.fillStyle = '#B91C1C';
            ctx.fillText('UNLOCKS 1F 11 ARMORY CODE!', 314, 128);
          } else if (entry.id === 'lore_17_weed_killer') {
            // Sprayer misting animated droplets onto Vine Pod -> Emblem
            ctx.fillStyle = '#0F766E';
            ctx.fillRect(72, 72, 42, 54);
            ctx.fillStyle = '#0F172A';
            ctx.font = 'bold 9px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('SPRAY', 93, 142);

            for (let d = 0; d < 6; d++) {
              const prog = ((t * 1.8 + d * 0.16) % 1);
              const mx = 120 + prog * 95;
              const my = 92 + (d - 2.5) * 7 * prog;
              ctx.fillStyle = '#0D9488';
              ctx.beginPath();
              ctx.arc(mx, my, 3, 0, Math.PI * 2);
              ctx.fill();
            }

            ctx.fillStyle = '#365314';
            ctx.beginPath();
            ctx.arc(248, 96, 28, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FEF3C7';
            ctx.fillText('1F 03 POD', 248, 100);

            drawAnimatedCalloutArrow(ctx, 286, 96, 356, 96, t, '#B91C1C');
            ctx.fillStyle = '#D97706';
            ctx.beginPath();
            ctx.arc(406, 96, 24, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#0F172A';
            ctx.fillText('EMBLEM!', 406, 100);
          } else if (entry.id === 'lore_18_hunter_warning') {
            // Sound ripples around Blind Crawler + Quiet Step < 25 dB
            const cx = 148;
            const cy = 98;
            for (let r = 0; r < 3; r++) {
              const rad = Math.max(8, 16 + (((t * 36 + r * 20) % 58)));
              ctx.strokeStyle = `rgba(185, 28, 28, ${Math.max(0.1, 1 - rad / 76)})`;
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.arc(cx, cy, rad, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.fillStyle = '#0F172A';
            ctx.beginPath();
            ctx.ellipse(cx, cy, 18, 10, 0, 0, Math.PI * 2);
            ctx.fill();

            drawAnimatedCalloutArrow(ctx, 236, 98, 298, 98, t, '#0F766E');
            ctx.textAlign = 'left';
            ctx.font = 'bold 10px monospace';
            ctx.fillStyle = '#B91C1C';
            ctx.fillText('NO EYES • ZERO SIGHT', 308, 72);
            ctx.fillStyle = '#0F766E';
            ctx.fillText('STEP LIGHTLY ON TILES', 308, 98);
            ctx.fillStyle = '#0F172A';
            ctx.fillText('DO NOT SCRAPE BOOTS!', 308, 124);
          } else if (entry.id === 'lore_19_airlock_clipboard') {
            // Dual rescue options for B1 01 Airlock
            ctx.strokeStyle = '#0F766E';
            ctx.lineWidth = 1.8;
            ctx.strokeRect(56, 46, 176, 42);
            ctx.strokeStyle = '#B45309';
            ctx.strokeRect(56, 106, 176, 42);

            ctx.font = 'bold 9.5px monospace';
            ctx.textAlign = 'left';
            ctx.fillStyle = '#0F766E';
            ctx.fillText('400A FUSE (B1 07)', 66, 71);
            ctx.fillStyle = '#B45309';
            ctx.fillText('BATTERY (B1 02 DUCT)', 66, 131);

            drawAnimatedCalloutArrow(ctx, 238, 67, 326, 92, t, '#0F766E');
            drawAnimatedCalloutArrow(ctx, 238, 127, 326, 104, t, '#B45309');

            ctx.strokeStyle = '#0F172A';
            ctx.strokeRect(334, 68, 188, 60);
            ctx.fillStyle = '#0F172A';
            ctx.fillText('B1 01 AIRLOCK OPEN', 348, 94);
            ctx.fillStyle = '#B91C1C';
            ctx.fillText('PARTNER SAVED UNINJURED', 348, 114);
          } else if (entry.id === 'lore_20_darkroom_steps') {
            // Film Roll -> Crimson Bath -> Vault PIN
            ctx.fillStyle = '#1E293B';
            ctx.fillRect(68, 70, 56, 52);
            ctx.fillStyle = '#F8FAFC';
            ctx.font = 'bold 9px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('35MM FILM', 96, 100);

            drawAnimatedCalloutArrow(ctx, 132, 96, 198, 96, t, '#B91C1C');

            ctx.fillStyle = 'rgba(185, 28, 28, 0.24)';
            ctx.strokeStyle = '#B91C1C';
            ctx.lineWidth = 2;
            ctx.fillRect(206, 66, 118, 60);
            ctx.strokeRect(206, 66, 118, 60);
            ctx.fillStyle = '#7F1D1D';
            ctx.fillText('B1 03 BATH [E]', 265, 100);

            drawAnimatedCalloutArrow(ctx, 332, 96, 396, 96, t, '#0F766E');
            ctx.strokeStyle = '#0F766E';
            ctx.strokeRect(404, 66, 126, 60);
            ctx.fillStyle = '#0F172A';
            ctx.fillText('B1 10 VAULT PIN', 467, 88);
            ctx.fillStyle = '#B91C1C';
            ctx.font = 'bold 14px monospace';
            ctx.fillText(puzzleConfig.surveillanceSafePin, 467, 112);
          } else if (entry.id === 'lore_21_pump_memo') {
            // Spinning B1 08 Valve Wheel draining B1 11 Water
            const vx = 124;
            const vy = 98;
            ctx.save();
            ctx.translate(vx, vy);
            ctx.rotate(t * 2.2);
            ctx.strokeStyle = '#B91C1C';
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.arc(0, 0, 28, 0, Math.PI * 2);
            ctx.moveTo(-28, 0);
            ctx.lineTo(28, 0);
            ctx.moveTo(0, -28);
            ctx.lineTo(0, 28);
            ctx.stroke();
            ctx.restore();

            drawAnimatedCalloutArrow(ctx, 168, 98, 254, 98, t, '#0F766E');

            ctx.strokeStyle = '#0F172A';
            ctx.lineWidth = 1.8;
            ctx.strokeRect(264, 56, 252, 84);
            const drainLvl = (1 - ((t * 0.45) % 1)) * 46;
            ctx.fillStyle = 'rgba(14, 165, 233, 0.35)';
            ctx.fillRect(266, 138 - drainLvl, 248, drainLvl);
            ctx.fillStyle = '#0F172A';
            ctx.font = 'bold 9.5px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('B1 11 FLOODED CORRIDOR DRAINED DRY!', 390, 82);
          } else if (entry.id === 'lore_22_acid_reminder') {
            // Lowering B2 07 Drawbridge across Acid + Blue Herb Callout
            ctx.fillStyle = 'rgba(101, 163, 13, 0.38)';
            ctx.fillRect(176, 114, 136, 40);
            ctx.strokeStyle = '#0F172A';
            ctx.lineWidth = 4;
            const bridgeAng = -0.35 * (0.5 + 0.5 * Math.sin(t * 2.2));
            ctx.save();
            ctx.translate(176, 114);
            ctx.rotate(bridgeAng);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(136, 0);
            ctx.stroke();
            ctx.restore();

            drawAnimatedCalloutArrow(ctx, 330, 96, 392, 96, t, '#0F766E');
            ctx.textAlign = 'left';
            ctx.font = 'bold 9.5px monospace';
            ctx.fillStyle = '#0F766E';
            ctx.fillText('PACK BLUE HERB', 400, 84);
            ctx.fillStyle = '#B91C1C';
            ctx.fillText('OR ANTIDOTE GEL!', 400, 106);
            ctx.fillStyle = '#0F172A';
            ctx.fillText('B2 07 CRANK [E]', 62, 102);
          } else if (entry.id === 'lore_36_shaft_rigging_note') {
            // 36: B2-02 Ladder Shaft Hydraulic Top-Latch -> B1-04 Lobby
            ctx.strokeStyle = '#B91C1C';
            ctx.lineWidth = 2;
            ctx.strokeRect(64, 54, 184, 90);
            ctx.font = 'bold 9.5px monospace';
            ctx.textAlign = 'left';
            ctx.fillStyle = '#B91C1C';
            ctx.fillText('B1-04 HATCH DOGGED', 76, 78);
            ctx.fillStyle = '#0F172A';
            ctx.fillText('BOLTED FROM B2 SIDE', 76, 102);
            ctx.fillText('KEEPS CRAWLERS OUT', 76, 124);

            drawAnimatedCalloutArrow(ctx, 256, 98, 326, 98, t, '#0F766E');
            ctx.strokeStyle = '#0F766E';
            ctx.strokeRect(334, 54, 192, 90);
            ctx.fillStyle = '#0F766E';
            ctx.fillText('PULL TOP-LATCH [E]', 346, 78);
            ctx.fillStyle = '#0F172A';
            ctx.fillText('OPEN 2-WAY LADDER', 346, 102);
            ctx.fillText('B2-02 <-> B1-04 LOBBY', 346, 124);
          } else if (entry.id === 'lore_37_aqueduct_scrawl') {
            // 37: B2-07 Winch Gearbox + Pipe #4 Blowback + East Ring Vines
            ctx.strokeStyle = '#B45309';
            ctx.lineWidth = 2;
            ctx.strokeRect(60, 54, 194, 90);
            ctx.font = 'bold 9.5px monospace';
            ctx.textAlign = 'left';
            ctx.fillStyle = '#B45309';
            ctx.fillText('WINCH GEARBOX B2-07', 72, 78);
            ctx.fillStyle = '#0F172A';
            ctx.fillText('PIPE #4 ACID WEEPING', 72, 102);
            ctx.fillText('CARRY ANTIDOTE / HERB', 72, 124);

            drawAnimatedCalloutArrow(ctx, 262, 98, 330, 98, t, '#0F766E');
            ctx.strokeStyle = '#0F766E';
            ctx.strokeRect(338, 54, 190, 90);
            ctx.fillStyle = '#0F766E';
            ctx.fillText('EAST RING BULKHEAD', 350, 78);
            ctx.fillStyle = '#B91C1C';
            ctx.fillText('CHOKED BY VINES', 350, 102);
            ctx.fillStyle = '#0F172A';
            ctx.fillText('USE B2-05 NEUTRALIZER', 350, 124);
          } else {
            // 23: Maintenance Bunk Safe Room + B2 02 Shortcut Ladder
            ctx.strokeStyle = '#0F766E';
            ctx.lineWidth = 1.8;
            ctx.strokeRect(58, 54, 196, 90);
            ctx.font = 'bold 9.5px monospace';
            ctx.textAlign = 'left';
            ctx.fillStyle = '#0F766E';
            ctx.fillText('B2 03 SAFE BUNK', 70, 76);
            ctx.fillStyle = '#0F172A';
            ctx.fillText('CRT SAVE & VAULT CHEST', 70, 100);
            ctx.fillText('REPAIR CRACKED LENS', 70, 122);

            drawAnimatedCalloutArrow(ctx, 264, 98, 338, 98, t, '#B91C1C');
            ctx.strokeStyle = '#B91C1C';
            ctx.strokeRect(346, 54, 180, 90);
            ctx.fillStyle = '#B91C1C';
            ctx.fillText('B2 02 SHORTCUT LADDER', 358, 82);
            ctx.fillStyle = '#0F172A';
            ctx.fillText('CLIMBS TO B1 04 LOBBY', 358, 110);
          }
        }

        // =====================================================================
        // 5. AUDIO TAPES (24 - 30, 38 - 40 + S00): SPINNING REELS + LIVE EQ + COUNTER
        // =====================================================================
        else if (entry && entry.category === 'AUDIO_LOGS') {
          const isPlaying =
            activeTape?.loreId === entry.id && activeTape.status === 'PLAYING';
          const isPaused =
            activeTape?.loreId === entry.id && activeTape.status === 'PAUSED';

          // Smoothly accelerate/decelerate reel angular velocity
          const targetSpeed = isPlaying ? 5.2 : isPaused ? 0 : 0.28;
          reelSpeedRef.current +=
            (targetSpeed - reelSpeedRef.current) * Math.min(1, dt * 6.5);
          reelAngleRef.current += reelSpeedRef.current * dt;
          if (isPlaying) {
            tapeCounterRef.current += dt * 4.2;
          }

          ctx.fillStyle = '#090E16';
          ctx.fillRect(0, 0, W, H);
          ctx.strokeStyle = isPlaying ? '#2EC4B6' : '#475569';
          ctx.lineWidth = 2;
          ctx.strokeRect(6, 6, W - 12, H - 12);

          // Left Micro-Cassette Deck Shell
          const dx = 16;
          const dy = 16;
          const dw = 276;
          const dh = 144;
          ctx.fillStyle = '#151F2E';
          ctx.strokeStyle = isPlaying ? '#2EC4B6' : '#64748B';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(dx, dy, dw, dh, 8);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#E5DEC9';
          ctx.fillRect(dx + 14, dy + 10, dw - 28, 28);
          ctx.fillStyle = '#E63946';
          ctx.fillRect(dx + 14, dy + 10, dw - 28, 7);
          ctx.fillStyle = '#0F172A';
          ctx.font = "bold 9.5px 'Share Tech Mono', monospace";
          ctx.textAlign = 'left';
          ctx.fillText(
            cleanPlainNoHyphen(entry.voiceReplay?.tapeLabel ?? entry.title),
            dx + 20,
            dy + 31,
          );

          // Tape Window & Dual Spinning Reels
          ctx.fillStyle = '#060A10';
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1.4;
          ctx.fillRect(dx + 26, dy + 48, dw - 52, 68);
          ctx.strokeRect(dx + 26, dy + 48, dw - 52, 68);

          // Magnetic ribbon tension line between reels
          ctx.strokeStyle = '#78350F';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(dx + 84, dy + 104);
          ctx.lineTo(dx + dw - 84, dy + 104);
          ctx.stroke();

          const drawSpool = (rx: number, ry: number, radiusPack: number) => {
            ctx.save();
            ctx.translate(rx, ry);
            ctx.fillStyle = '#291D18';
            ctx.beginPath();
            ctx.arc(0, 0, Math.max(8, radiusPack), 0, Math.PI * 2);
            ctx.fill();

            ctx.rotate(reelAngleRef.current);
            ctx.strokeStyle = '#E2E8F0';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 12, 0, Math.PI * 2);
            ctx.stroke();
            for (let k = 0; k < 3; k++) {
              const a = (k * Math.PI * 2) / 3;
              ctx.beginPath();
              ctx.moveTo(Math.cos(a) * 4, Math.sin(a) * 4);
              ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
              ctx.stroke();
            }
            ctx.restore();
          };

          drawSpool(dx + 84, dy + 82, 23);
          drawSpool(dx + dw - 84, dy + 82, 21);

          // Digital Tape Counter in deck footer
          const cntVal = Math.floor(tapeCounterRef.current * 10) % 9999;
          const cntText = String(cntVal).padStart(4, '0');
          ctx.fillStyle = '#05080E';
          ctx.fillRect(dx + 92, dy + 122, 92, 16);
          ctx.fillStyle = '#2EC4B6';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`CNT ${cntText}`, dx + 138, dy + 134);

          // Right: Live Multi-Band Audio Frequency Equalizer
          const ex = 306;
          const ey = 16;
          const ew = 238;
          const eh = 144;
          ctx.fillStyle = '#050A10';
          ctx.strokeStyle = '#1E293B';
          ctx.fillRect(ex, ey, ew, eh);
          ctx.strokeRect(ex, ey, ew, eh);

          ctx.fillStyle = isPlaying
            ? '#E63946'
            : isPaused
              ? '#FFB703'
              : '#475569';
          ctx.beginPath();
          ctx.arc(ex + 14, ey + 16, 4.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = isPlaying ? '#2EC4B6' : '#94A3B8';
          ctx.font = 'bold 9.5px monospace';
          ctx.textAlign = 'left';
          ctx.fillText(
            isPlaying
              ? 'PLAYING • WALK AND LISTEN'
              : isPaused
                ? 'TAPE PAUSED'
                : 'MICRO DECK STANDBY',
            ex + 24,
            ey + 19,
          );

          const bars = 24;
          const bGap = 2;
          const bW = (ew - 24 - bGap * (bars - 1)) / bars;
          for (let b = 0; b < bars; b++) {
            const amp =
              isPlaying && isVoiceSpeaking
                ? 0.24 +
                  0.72 *
                    Math.abs(
                      Math.sin(t * 10.5 + b * 0.62) *
                        Math.cos(t * 4.8 - b * 0.34),
                    )
                : isPlaying
                  ? 0.16 + 0.12 * Math.abs(Math.sin(t * 4.2 + b * 0.5))
                  : 0.07 + 0.04 * Math.abs(Math.sin(t * 1.8 + b * 0.4));
            const bh = Math.max(4, amp * 82);
            ctx.fillStyle =
              bh > 56 ? '#E63946' : bh > 32 ? '#FFB703' : '#2EC4B6';
            ctx.fillRect(
              ex + 12 + b * (bW + bGap),
              ey + 118 - bh,
              Math.max(2, bW),
              bh,
            );
          }

          ctx.fillStyle = '#CBD5E1';
          ctx.font = '9px monospace';
          const segText =
            activeTape?.loreId === entry.id
              ? `CLAUSE ${Math.min(activeTape.clauseIndex + 1, activeTape.totalClauses)} OF ${activeTape.totalClauses}`
              : `LENGTH ${entry.voiceReplay?.durationLabel ?? '0:24'} • VOICE READY`;
          ctx.fillText(segText, ex + 12, ey + 135);
        }

        ctx.restore();
      }

      raf = requestAnimationFrame(renderFrame);
    };

    raf = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(raf);
  }, [
    mode,
    entry,
    radioEntry,
    puzzleConfig,
    activeTape,
    isVoiceSpeaking,
    logicalW,
    logicalH,
  ]);

  if (onClickZoom) {
    return (
      <button
        type="button"
        onClick={onClickZoom}
        title="Open full-screen document inspection lightbox"
        className="group relative w-full shrink-0 rounded overflow-hidden border border-slate-700/90 hover:border-[#2EC4B6] bg-[#05080D] shadow-inner flex items-center justify-center cursor-zoom-in transition-colors"
        style={{
          height: zoomScale ? '240px' : '152px',
          minHeight: zoomScale ? '200px' : '144px',
          maxHeight: zoomScale ? '260px' : '168px',
        }}>
        <canvas
          ref={canvasRef}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            display: 'block',
          }}
        />
        <span className="pointer-events-none absolute bottom-2 right-2.5 px-2.5 py-1 rounded bg-[#050A10]/92 border border-[#2EC4B6]/85 text-[10px] font-bold tracking-wider text-[#2EC4B6] opacity-90 group-hover:opacity-100 group-hover:bg-[#2EC4B6] group-hover:text-slate-950 transition-all shadow-lg">
          [ZOOM]
        </span>
      </button>
    );
  }

  return (
    <div
      className="w-full shrink-0 rounded overflow-hidden border border-slate-700/90 bg-[#05080D] shadow-inner flex items-center justify-center"
      style={{
        height: zoomScale ? '320px' : '296px',
        minHeight: '280px',
        maxHeight: zoomScale ? '340px' : '320px',
      }}>
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </div>
  );
};

export const LoreEvidenceCanvas: React.FC<{
  entry: LoreEntry;
  puzzleConfig: SeededPuzzleConfig;
  activeTape: ActiveTapePlaybackState | null;
  isVoiceSpeaking: boolean;
  onClickZoom?: () => void;
}> = ({entry, puzzleConfig, activeTape, isVoiceSpeaking, onClickZoom}) => (
  <JournalTelemetryCanvas
    mode="lore"
    entry={entry}
    puzzleConfig={puzzleConfig}
    activeTape={activeTape}
    isVoiceSpeaking={isVoiceSpeaking}
    onClickZoom={onClickZoom}
  />
);
