# 16:9 TO 9:16 FULL-CODEBASE AUDIT LEDGER — NECROGENESIS: ZERO HOUR

**Source (Untouched 16:9):** `E:\Playground Games Projects\Necrogenesis Zero Hour project files`
**Target (9:16 540x960 Portrait):** `E:\Apple Store Developement\NecroGenesis Zero Hour YTPlayable`

---

## Complete Inventory of All 30 Screens, Modals, Puzzles, HUDs, Cutscenes & Endings

| # | Component / State | Source File | 16:9 Pattern Found | Target 9:16 (`540 x 960`) Reflow Plan |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Core Canvas & Camera** | `constants.ts`, `App.tsx`, `game/engine25d.ts` | `1600 x 760` base canvas, `16:9` aspect container | `540 x 960` portrait canvas, `~62 deg` FOV / tight follow, `y: 0..76` safe zone |
| 2 | **Boot Intro Overlay** | `game/BootIntroOverlay.tsx` | Wide desktop boot splash | Portrait `540 x 960` centered terminal boot, `>= 48px` Skip/Continue |
| 3 | **Title Screen & Mode Select** | `App.tsx`, `game/TitleSonarCanvas.tsx` | Side-by-side 16:9 title layout | Vertical `9:16`: emblem `y: 92..165`, `480px` Mode Carousel `y: 190..740`, bottom bar `y: 850..910` |
| 4 | **Operative Dossier (Vance / Dr. Elena)** | `game/OperativeDossierModal.tsx` | `grid-cols-2`, `grid-cols-3`, `scale-[...]` | Single-operative `492px` carousel `< VANCE 1 / 2 DR. ELENA >`, `>= 52px` `DEPLOY` CTA |
| 5 | **Settings, Controls & Visual Field Manual** | `game/SettingsAndControlsModal.tsx` | `grid-cols-2`, `grid-cols-3` multi-column | `< PREV 1 / 3 NEXT >` single-panel pages (`492px`): Audio Mixer, Display + `TOUCH HUD`, Visual Manual `< 1 / 6 >` |
| 6 | **Archives & Records** | `game/ArchivesAndRecordsModal.tsx` | `grid-cols-2`, `lg:grid-cols-3` | Header + category pills (`ALL`, `STORY`, `COMBAT`, `CRAFT`) inside `x: 16..524`, `< 1 / N >` `492px` card |
| 7 | **Language Selection Modal** | `game/LanguageSelectionModal.tsx` | `grid-cols-2` | Single-column / `< 1 / N >` `>= 48px` language selector |
| 8 | **Achievements & Leaderboard** | `game/AchievementsAndLeaderboardModals.tsx`, `game/LeaderboardAndMasteryPreviews.tsx` | `lg:grid-cols-3`, `md:grid-cols-2`, `1920` | Single-card `< 1 / N >` carousel inside `492px` |
| 9 | **Tactical Modal Shell** | `components/TacticalModalShell.tsx` | `w-[min(1200px,94vw)]` | `w-[min(516px,95vw)]`, `pt-[76px]`, `>= 48px` close button, `14px+` text |
| 10 | **In-Game Minimalist HUD** | `game/MinimalistHudOverlay.tsx`, `game/EcgMonitor.tsx` | `scale-[...]`, `grid-cols-4`, top `12px` | Top-left ECG + clock & top-right `100x100` radar + `TACTICAL` button at `y: 84..184`, `x: 16..524` |
| 11 | **Training Area HUD & Drills** | `game/TrainingHudOverlay.tsx`, `game/MinimalistHudOverlay.tsx` | Wide top strip | `PROVING RANGE \| STEP 1 / 11 \| CLOSE` + drill instruction card strictly inside `x: 16..524` |
| 12 | **Karaoke Subtitles & Radio Comms** | `game/KaraokeSubtitle.tsx`, `game/radioIntel.tsx` | Wide lower-third bar | `492px`-wide subtitle box (`x: 24..516`, `y: 550..635`), `15px+` multi-line wrap |
| 13 | **Cradle Advisory & Status Toasts** | `game/CradleAdvisoryToast.tsx` | Wide floating toast | Centered `<= 492px` toast inside `x: 24..516`, `14px+` text |
| 14 | **Dual Touch & Desktop Controls** | `game/MobileControls.tsx`, `App.tsx` | Landscape-only touch layout | Bottom-left virtual thumbstick, center drag-to-turn look, bottom-right `>= 52px` `FIRE/AIM/INTERACT/RELOAD` |
| 15 | **Pause Menu Modal** | `game/PauseModal.tsx` | `grid-cols-2`, `grid-cols-3` | Single-column `492px` vertical stack of `>= 48px` action buttons + `TOUCH HUD` toggle |
| 16 | **Tactical Terminal: Inventory & Combine** | `game/TacticalModals.tsx` | `grid-cols-4`, `grid-cols-6`, `scale-[...]` | `< ITEM 1 / N >` `492px` single-item carousel + `>= 48px` `USE / EQUIP / COMBINE` bar |
| 17 | **Tactical Terminal: Facility Map** | `game/TacticalModals.tsx` | Side-by-side map + legend | Top `480 x 340` sector blueprint + bottom `< ROOM 1 / N >` status card |
| 18 | **Tactical Terminal: Lore Notes** | `game/TacticalModals.tsx`, `game/LoreEvidenceCanvas.tsx` | Multi-column file list | `< NOTE 1 / N >` `492px` single-document reader (`15px+`, zero scrollbars) |
| 19 | **CRT 3-Slot Save Terminal (`CRT_SAVE`)** | `game/TacticalModals.tsx`, `game/saveManager.ts` | `grid-cols-3` | `< SLOT 1 / 3 >` single-slot carousel + `KitSaveVault` / `ytPlayables` cloud sync |
| 20 | **Storage Chest (`STORAGE`)** | `game/TacticalModals.tsx` | `grid-cols-4` | `< ITEM 1 / N >` single-item transfer carousel |
| 21 | **Supply Locker & Safes (`LOCKER_KEYPAD`, `DIRECTOR_WALL_SAFE`, `SURVEILLANCE_SAFE`)** | `game/TacticalModals.tsx`, `game/MultiMechanicPuzzles.tsx` | `grid-cols-3` wide keypad | Centered `3 x 4` keypad (`>= 48px` keys) inside `x: 24..516` + `14px+` clue header |
| 22 | **Generator Breaker (`GENERATOR_BREAKER`)** | `game/TacticalModals.tsx`, `game/MultiMechanicPuzzles.tsx` | Horizontal breaker bank | Centered vertical/wrapped breaker switches (`>= 48px`) inside `x: 24..516` |
| 23 | **Chem Synthesizer (`CHEM_SYNTHESIZER`)** | `game/TacticalModals.tsx`, `game/MultiMechanicPuzzles.tsx` | Wide horizontal dial row | Centered pressure dials & `>= 48px` valve buttons inside `x: 24..516` |
| 24 | **Atrium Statue Pedestal (`STATUE_PEDESTAL`)** | `game/TacticalModals.tsx`, `game/MultiMechanicPuzzles.tsx` | Side-by-side sockets | Centered `3`-socket emblem selector (`>= 48px`) inside `x: 24..516` |
| 25 | **Security Terminals (`CCTV_MONITOR`, `AIRLOCK_RESCUE_PANEL`, `AEGIS_OVERRIDE`, `B210_BRIDGE_CONSOLE`)** | `game/TacticalModals.tsx` | Wide multi-panel consoles | Single-panel `492px` terminal view + `>= 48px` action buttons |
| 26 | **Extraction & Elevator Modals (`SURFACE_EXTRACTION`, `EXTRACTION_DROP_POD`, `UNNEUTRALIZED_ELEVATOR_WARNING`, `ExtractionSetupModal`)** | `game/TacticalModals.tsx`, `game/ExtractionSetupModal.tsx` | Multi-column setup cards | Single-column `492px` cards (`>= 48px` buttons, `14px+` text) |
| 27 | **In-Game Cutscene Overlay** | `game/CutsceneOverlay.tsx`, `App.tsx` | `16:9` widescreen bars | `540 x 960` portrait framing, centered portrait `x: 40..500`, `480px` subtitle card, `>= 48px` Skip/Next |
| 28 | **Ending Epilogue & Sector 10 Epilogue** | `game/EndingEpilogueOverlay.tsx`, `game/Sector10EpilogueOverlay.tsx`, `game/EpilogueCanvas.tsx` | `max-w-4xl`, `grid-cols-6` | `540 x 960` vertical stage, `< 1 / N >` stat/medal cards, `>= 48px` `RETURN TO BASE` |
| 29 | **Joke Endings Overlay** | `game/JokeEndingsOverlay.tsx` | `max-w-4xl`, `grid-cols-6` | `540 x 960` vertical stage, `< 1 / N >` card layout, `>= 48px` CTA |
| 30 | **Death / Game Over Overlay** | `game/DeathSceneOverlay.tsx` | `max-w-5xl`, `grid-cols-3` | `540 x 960` vertical portrait death scene, `480px` tip card, `>= 48px` `RETRY SECTOR` / `RETURN TO BASE` |
