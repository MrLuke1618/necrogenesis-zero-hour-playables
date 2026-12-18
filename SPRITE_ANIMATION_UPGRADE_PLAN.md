# NecroGenesis: Zero Hour — Sprite, Directional Animation & Weapon-Socket Upgrade Plan

**Target Project:** `E:\Apple Store Developement\NecroGenesis Zero Hour YTPlayable` (540 x 960 portrait YouTube Playables & Web/Mobile build)  
**Toolchain Reference:** `E:\AI_Ecosystem_Nodes\agent-sprite-forge` (registered in `C:\Users\Admin\.agents\skills`)  
**Safety Policy:** `E:\Playground Games Projects\Necrogenesis Zero Hour` (`Necrogenesis Zero Hour project files`) remains 100% untouched. Zero bulk asset replacements occur until the Pilot passes visual, socket, and bundle-budget verification.

---

## 1. Phase 1 Audit Summary: `agent-sprite-forge` Installation & Route Status

### Installation & Dependencies Verified
- **Repository Location:** `E:\AI_Ecosystem_Nodes\agent-sprite-forge`
- **Skill Registration (`tools/install_skills.py --apply --host agents`):** All 5 skills (`codeart2d`, `generate2dmap`, `generate2dmedia`, `generate2dsprite`, `video2dsprite` — 184 files) installed to `C:\Users\Admin\.agents\skills` with `.agent-sprite-forge.install.json` SHA-256 verification.
- **Python & System Runtime (`C:\Python314\python.exe`, Python 3.14.7):**
  - `numpy 2.5.2` (installed)
  - `Pillow 12.3.0` (installed)
  - `scipy 1.18.1` (installed)
  - `resvg-py 0.5.0` (installed during Phase 1 setup)
  - `ffmpeg 9.0.2-full_build-www.gyan.dev` (on PATH, VP9 alpha & x264 ready)
- **Offline Smoke Test:** `skills/codeart2d/scripts/render_pixelspec.py` executed on `skills/codeart2d/examples/walker16x24.pixelspec.json` and generated 36 PNG frames across 3 palette variants with 0 failed checks.

### Media Generation Route Capabilities (`forge_doctor.py`)
| Capability | Current Route Status | Gap / Requirement to Unlock Full Neural Generation |
| --- | --- | --- |
| **Still Image / Reference Edit (`generate2dsprite`)** | `local:antigravity-cli` (`agy.exe` 1.5.26 present at `~/AppData/Local/agy/bin/agy.exe`) | Uses active Antigravity CLI sign-in (`--verify-route antigravity-cli --execute` or first run records proof). Optional API keys (`OPENAI_API_KEY`, `GEMINI_API_KEY`, `FAL_KEY`, `XAI_API_KEY`, `ARK_API_KEY`) are not currently configured. |
| **Image-to-Video Animation (`video2dsprite`)** | `none` natively (no `XAI_API_KEY`, `ARK_API_KEY`, `FAL_KEY`, or `grok` CLI configured) | Supplying local `.mp4` clips (e.g., rendered via external tool or local video generator such as `E:\AI_Ecosystem_Nodes\Wan2GP`) works immediately via `video2dsprite.py process --video <clip.mp4>` and `pixel_motion.py`; **or** configure `XAI_API_KEY` / `FAL_KEY` / `ARK_API_KEY` in `%APPDATA%\agent-sprite-forge\config.json`; **or** use `generate2dsprite` multi-pose/directional sheets (`pixel_look.py ask-view` / `ask-pose`, `plan_guide.py`) + deterministic `codeart2d` vector/pixel rigging where appropriate. |
| **Code-Drawn Rigs & FX (`codeart2d`)** | Ready offline (`Pillow`, `numpy`, `resvg-py 0.5.0`) | Supports `rig_animate.py` (SVG bone hierarchy + FK/IK) and `fx_build.py` / `render_pixelspec.py` for procedural muzzle flashes, casings, hit sparks, and pilot rig prototypes without API calls. |

---

## 2. Phase 2 Audit: Current NecroGenesis Sprite & Weapon Architecture

### A. Current Asset Inventory & Disk Budget (`assets/`)
Inspected `E:\Apple Store Developement\NecroGenesis Zero Hour YTPlayable\assets\`:
- **Total Raw Assets:** `128` `.webp` images (`19.48 MB`) + `5` `.mp3` BGM tracks (`1.74 MB`) = **`21.22 MB`** (plus `bundle.js` `4.18 MB`, `styles.css` `75 KB`, `index.html` `4 KB`; current `NecroGenesisZeroHour_YTPlayable.zip` = **`22.26 MB`**, leaving `~7.7 MiB` below YouTube's `30 MiB` hard ceiling).
- **Operative Assets (`vance`, `elena`, plus NPC standees):**
  - **8 pre-baked multi-row weapon-stance sheets (`~1.08 MB`):**
    - Marcus Vance: `vance_traversal_sheet.webp` (`919x1021`, `4x4`), `vance_pistol_sheet.webp` (`1155x887`, `4x3`), `vance_heavy_sheet.webp` (`1136x863`, `4x3`), `vance_knife_sheet.webp` (`1331x731`, `4x2`)
    - Dr. Elena Rostova: `elena_traversal_sheet.webp` (`915x1004`, `4x4`), `elena_pistol_sheet.webp` (`1115x882`, `4x3`), `elena_heavy_sheet.webp` (`1141x883`, `4x3`), `elena_baton_sheet.webp` (`1305x698`, `4x2`)
  - **12 legacy `16x1` fallback strips (`8192x512` each, `16 x 512x512` frames):** `new_asset_1795440935241_*` (Vance `idle/walk/run/attack/hurt/death`) and `new_asset_1795441919968_*` (Elena `idle/walk/run/attack/hurt/death`, `~2.68 MB` total even though superseded by the prebaked sheets).
  - **3 non-playable cast standees/portraits:** `daniel_vance_world_sprite.webp` (`738x919`), `shiba_command_sprite.webp` (`514x639`), `mrluke_architect_sprite.webp` (`381x854`), plus `10` palette-swapped operative outfits baked lazily at runtime in `utils/outfitPaletteBaker.ts` (`OUTFIT_SPECS`).
- **Enemy & Boss Strips (`48` `8192x512` strips + `human_crawl` `1080x68` = `~12.2 MB`, ~62% of image budget):**
  - 5 Standard/Elite Enemy Variants (`IDLE`, `WALK`, `RUN`, `ATTACK`, `HURT`, `DEATH` at `16 x 512x512`): `husk` (`new_asset_1795442410360_*`), `blind_crawler` (`new_asset_1795444102721_*` + `human_crawl`), `acid_spitter` (`acid_spitter_enemy_sheet_*`), `armored_riot_husk` (`riot_husk_enemy_sheet_*`), `bio_warden` (`bio_warden_stalker_sheet_*`).
  - 3 Bosses (`16 x 512x512` x 6 actions): `boss_goliath` (`boss1_goliath_sheet_*`), `boss_hydra` (`boss2_botanical_hydra_sheet_*`), `boss_apex_warden` (`boss3_apex_warden_*`).
- **World Props, Doors, Containers & UI Icons (`~3.4 MB`):**
  - 8 WebP weapon UI icons (`pistol_9mm.webp`, `revolver_38_icon.webp`, `tactical_smg_icon.webp`, `riot_shotgun_icon.webp`, `heavy_magnum_icon.webp`, `grenade_launcher_icon.webp`, `combat_knife_icon.webp`, `arc_stun_baton_icon.webp`), plus procedural Canvas/SVG icons in `game/ProceduralIcons.tsx` for remaining weapons/items (`cryo_rifle`, `rail_pistol`, `aegis_disruptor`, `vibro_blade`, etc.), and prop/bg/decal textures (`wooden_crate`, `crt_save_terminal`, `steel_supply_locker`, `green_herb`, `red_herb`, `decal_scorch_splatter`, `decal_acid_bio_pool`).

### B. Root Causes: Current 360-Degree Mapping & Why Weapons Look "Faked"
Inspection of `SpriteRenderer.ts`, `game/standeeSprites.ts`, `game/spriteCache.ts`, `game/vancePrebakedSheets.ts`, `game/elenaPrebakedSheets.ts`, `game/CharacterSprites.tsx`, and `game/renderer.ts` identifies 5 exact architectural causes:

1. **Strictly 2-Way Horizontal Flipping Only (`scale(facingRight ? 1 : -1, 1)`):**
   Every operative sheet (`256x256` normalized prebaked cells) and enemy/boss strip (`8192x512` sliced into `256x256`/`128x128` cells) contains only **1 side/three-quarter East-facing view** flipped left via horizontal mirror. There are **zero South/Front (`+90°`), North/Back (`-90°`), Diagonal Down (`SE`/`SW`), or Diagonal Up (`NE`/`NW`) frames**. Moving vertically up or down a corridor keeps the character facing sideways (`resolveOperativeFacingWithDeadzone` holds last left/right facing across the `|cos(aimAngle)| <= 0.22` deadzone).
2. **Rigid Whole-Body Rotation for North/South Aim (`screenTiltRad`):**
   `resolveOperativeAimPitch` (`game/spriteCache.ts:330`) and `game/renderer.ts:7664` tilt the **entire character sprite** by `-18°` (`AIM_UP`) or `+16°` (`AIM_DOWN`) around `(player.x, player.y - 34)` instead of rotating/angling arms and weapons in a dedicated directional torso pose.
3. **Weapons Are Pixel-Baked Into 4 Stance Buckets Instead of Attached via Sockets:**
   All **15 equipped weapon IDs** + `unarmed` (`game/types.ts:188-261`) collapse into 4 prebaked stance sheets (`UNARMED` -> `traversal`, `MELEE` -> `knife/baton`, `PISTOL` -> `pistol`, `HEAVY` -> `heavy`). Because the weapon art is **baked directly into the character sprite** (`bakesWeaponAndFx: true` in `vancePrebakedSheets.ts`), equipping a `.44 Magnum`, `Tactical SMG`, `Cryo-Rifle`, `Rotary Grenade Launcher`, or `AEGIS Disruptor` draws the exact same generic prebaked silhouette.
4. **Detached / Conflicting Muzzle Flash & Fallback Puppet:**
   - On prebaked `SHOOT` rows, muzzle flashes are painted directly onto the sprite cells horizontally (`right/left`), never rotated to continuous 360° aim angles.
   - When prebaked sheets are missing or `unarmed` fallback runs (`drawTopDownVanceEnhanced` line `587+`), rendering switches to an unrelated top-down capsule figure (`computeEntityShoulderPos`) with a procedural rectangle gun barrel.
   - Holstered sidearms and back-slung long guns are explicitly stubbed out (`void holsteredSecondary; void backSlingWeaponId;` at `CharacterSprites.tsx:466-467`) because there is no directional `back` vs `front` hand/torso layering socket.
5. **Idle Animation & Run Lean Are Synthesized via Stretch/Skew:**
   `IDLE` locks `col = 0` (`resolveVanceStanceFrame:1554`, `standeeSprites.ts:421`) and simulates breathing by squashing/stretching `scaleY` by `±1.2%` (`1 + sin(timeSec * 2.4) * 0.012`), while `RUN` tilts the whole body by `±0.085 rad` (`leanRad`) and bounces `±2.8px`.

---

## 3. Directional Angle Strategy (8-Dir Mirrored Body + 360° Socketed Weapons)

### Recommendation: **5 Unique Baked Body Angles (yielding Full 8-Directional Coverage) + Separate Continuous-Rotated Weapon Sprites**

| Metric | 2-Dir (Current) | **5-Unique -> 8-Dir (Recommended)** | 8-Unique + Baked 15 Weapons | 16-Unique Full Body |
| --- | --- | --- | --- | --- |
| Directions Supported | 2 (`E` + mirrored `W`) | **8** (`S`, `SE`, `E`, `NE`, `N` + mirrored `SW`, `W`, `NW`) | 8 | 16 |
| Body Sheets per Weapon | Side-profile only + whole-body tilt | **1 weaponless body set** reused for all 15 weapons! | 15x body sets (infeasible) | 15x sets |
| Aim Tracking Fidelity | Tilts entire head & boots `±18°` | Body locks cleanly to 8-way octant (`45°` hysteresis); **weapon/hands rotate smoothly (`360°` continuous or `22.5°` steps)** around directional shoulder/hand sockets | Snaps to 45° | Snaps to 22.5° |
| Estimated Operative Budget | `~3.76 MB` (incl. unused strips) | **`~1.6–2.4 MB` packed WebP (2 operatives x 5 dirs)** | `> 25 MB` (exceeds YT cap) | `> 45 MB` |

**How 5 -> 8 Directional Mapping Works Cleanly with `agent-sprite-forge`:**
- **Canonical 5 Generated Angles (`dir5`):** `0: down (S)`, `1: down_right (SE)`, `2: right (E)`, `3: up_right (NE)`, `4: up (N)`.
- **Runtime Mirroring (`flipX`):** `down_left (SW)` mirrors `SE`; `left (W)` mirrors `E`; `up_left (NW)` mirrors `NE`. Note: Asymmetric details (e.g., shoulder flashlight vs bio-scanner side) flip gracefully on mirrored axes while preserving crisp leg stride & weapon layering.
- **Anti-Jitter Angular Hysteresis (`resolveDir8WithHysteresis`):** Replace the narrow 2-way `|cos| > 0.22` flip with an 8-sector hysteresis band (`±6°` sticky margin at octant boundaries `±22.5°`, `±67.5°`, `±112.5°`, `±157.5°`) so aiming near diagonal thresholds never flickers frames.
- **Why Separate Weaponless Bodies + Socketed Weapon Sprites Win:**
  - `generate2dsprite` (`pixel_look.py ask-view` + `ask-pose`) or `video2dsprite` (`sprite_set.py`) generates **one cohesive weaponless operative rig per angle** (hands in ready/pistol/rifle/melee pose OR detached forearm-hand + weapon sub-sprite).
  - Each of the **15 weapons** (`~64x32px` tight trim, right-facing rest pose + `N/S` foreshortened variants) sits in one tiny `512x512` `weapons_atlas.webp` (`< 220 KB` total for all 15 weapons!), rotating smoothly around its grip socket at 60 FPS and layering **behind** the torso in `N / NE / NW` and **in front** in `S / SE / SW / E / W`.

---

## 4. Complete Animation Matrix (Existing vs Missing)

### A. Playable Operatives (`vance` Marcus Vance & `elena` Dr. Elena Rostova)
*(Also supports alternate `OUTFIT_SPECS` palette LUT swaps cleanly via single unbaked base body palettes!)*

| # | State ID | Current Implementation | Target Frames / FPS | Playback | 8-Dir Need | Weapon Socket Behavior |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `IDLE` | Static `col=0` + `±1.2%` `scaleY` stretch (`2-dir` only) | 4–6 frames @ 6 FPS | Loop | 5 -> 8 dir | Weapon held at low-ready / aim-ready; shoulder breath offset `dy` synced per frame |
| 2 | `WALK` | 4 cols (`2-dir` only, weapon baked into stance bucket) | 6–8 frames @ 10 FPS | Loop | 5 -> 8 dir | Hands sway gently (`±1.5px`); synced to `moveSpeedRatio` |
| 3 | `RUN` | 4 prebaked cols + rigid `±0.085 rad` lean + `±2.8px` bounce | 6–8 frames @ 14 FPS | Loop | 5 -> 8 dir | Sprinting two-hand carry (long gun across chest) / tucked sidearm; laser hidden |
| 4 | `STEALTH_IDLE` (`HUMAN_CRAWL` speed=0) | Crouched `col=0` on `traversal_sheet` (`2-dir`), weapon disappears! | 4 frames @ 5 FPS | Loop | 5 -> 8 dir | Low crouched hip-ready socket (`dy +14px`); equipped weapon stays visible |
| 5 | `STEALTH_WALK` (`HUMAN_CRAWL` moving) | 4 crouch cols on `traversal_sheet` (`2-dir`), weapon vanishes | 6 frames @ 8 FPS | Loop | 5 -> 8 dir | Stealth slow stalk holding suppressed pistol / knife cleanly |
| 6 | `AIM_HOLD` (`isFocusing` / V.A.T.S.) | **Missing** (reuses `IDLE`/`WALK` + whole-body `screenTiltRad`) | 2–4 frames @ 6 FPS | Hold / Loop | 5 -> 8 dir | Upper torso braced; weapon aims continuously along true `aimAngle`; laser active |
| 7 | `FIRE_RECOIL` (`SHOOT`) | 4 cols with painted-on generic weapon & painted horizontal flash | 4 frames @ 16 FPS | One-shot | 5 -> 8 dir | Recoil kick slides weapon back (`3–7px`) along `-aimAngle` while hands stay locked |
| 8 | `RELOAD` | 4 cols on `pistol/heavy_sheet` (`2-dir`, no shotgun pump vs mag swap difference) | 6 frames @ 9 FPS | One-shot | 5 -> 8 dir | Weapon dips `~20°` (`zLayer` stays front except North), off-hand animates mag/cylinder |
| 9 | `WEAPON_SWAP` (`drawTimer > 0`) | **Missing** (instant pixel pop + invisible `drawTimer`) | 4 frames @ 14 FPS | One-shot | 4 -> 8 dir | Unholsters from hip/back-sling socket to active hand socket over `220ms` |
| 10 | `MELEE_SWING` (`ATTACK`) | 4 cols on `knife/baton_sheet` (`2-dir`) or procedural arc | 5 frames @ 18 FPS | One-shot | 5 -> 8 dir | Drives `combat_knife`, `vibro_blade`, `stun_baton`, `overcharged_baton` swing + arc trail |
| 11 | `INTERACT_PICKUP` | **Missing** (no pickup/locker/terminal/door pose; instant inventory pop) | 4 frames @ 12 FPS | One-shot | 4 (`S/E/N/SE`) | Active weapon holstered/one-handed briefly while reach hand extends |
| 12 | `THROW_GADGET` (`[G]/[X]/[T]`) | **Missing** (`utilityAim` draws floor arc; throw is invisible on character) | 5 frames @ 15 FPS | One-shot | 5 -> 8 dir | Windup -> release from throwing hand socket synced to bottle/grenade/snare spawn |
| 13 | `HEAL_USE` (`[H]` Herb / Spray) | **Missing** (instant HP tick + flash, zero character animation) | 5 frames @ 10 FPS | One-shot | 4 (`S/E/SE/N`) | Holds `green_herb` / `med_spray` prop near chest/shoulder; brief spray mist FX |
| 14 | `HIT_STAGGER` (`HURT`) | 2 cols on `traversal_sheet` Row 3 (`2-dir` only) | 3–4 frames @ 14 FPS | One-shot | 5 -> 8 dir | Recoil back-flinch; weapon briefly dips with hand socket |
| 15 | `DOWNED_DEATH` (`DEATH`) | 2 cols on `traversal_sheet` Row 3 (`2-dir` collapse) | 6 frames @ 10 FPS | One-shot hold | 4 (`E/S/N/SE`) | Weapon drops/detaches near floor pivot on frame 3+ (matches `defeat.timerSec >= 0.8`) |
| 16 | `SAFEROOM_IDLE` | **Missing** (identical stiff `IDLE` `col=0` in Safe Rooms & Briefing) | 6 frames @ 5 FPS | Loop | `S`, `SE`, `E` | Relaxed weapon-at-side / equipment-check breathing pose (also drives Title/Briefing showcase!) |

---

### B. Enemies (5 Variants) & Bosses (3 Encounters)
**Existing Baseline:** Every enemy (`husk`, `blind_crawler`, `acid_spitter`, `armored_riot_husk`, `bio_warden`) and boss (`boss_goliath`, `boss_hydra`, `boss_apex_warden`) currently has 6 actions (`IDLE`, `WALK`, `RUN`, `ATTACK`, `HURT`, `DEATH`) baked into `8192x512` `16x1` single-direction horizontal strips (`blind_crawler` adds `HUMAN_CRAWL` `1080x68`).  
**Target Directional Upgrade:** Priority roster (**5-unique -> 8-dir** for agile/core enemies & bosses cleanly; **4-dir (`S`, `E/W`, `N`)** for heavy slow bosses where frontal/side readability dominates) using compact packed `128x128` / `160x160` (`enemies`) and `192x192` / `224x224` (`bosses`) WebP atlases.

| Actor Roster | Existing Actions (2-Dir) | Missing / Broken States to Add | Recommended Dirs | Frames / Target Cell |
| --- | --- | --- | --- | --- |
| **`husk`** (`Zombie Bio-Husk`) | `IDLE`, `WALK`, `RUN`, `ATTACK`, `HURT`, `DEATH`, `PLAYING_DEAD` (frozen f13/15), `DOWNED_KNEE` (frozen f12) | `WANDER` (shambling head sway), `WINDUP` (distinct arms-raised telegraph before lunge), `STAGGER` (dedicated multi-frame stumble), `SPAWN_RISE` (stand up from floor/ambush cleanly) | 5 -> 8 dir (`IDLE/WALK/CHASE/WINDUP/ATTACK`) + 4-dir (`HURT/DEATH/RISE`) | `128x128` packed cells (6–8f move, 4–6f atk) |
| **`blind_crawler`** | `IDLE`, `WALK`, `HUMAN_CRAWL` (blurry `1080x68` 16x1!), `RUN`, `ATTACK`, `HURT`, `DEATH` | Crisp `HUMAN_CRAWL` at native resolution, `WINDUP` crouch coil, `POUNCE_LUNGE` stretched leap, `STAGGER`, `CEILING/VENT_DROP` spawn | 5 -> 8 dir (critical — moves rapidly along North/South corridors) | `128x128` packed cells (fix crushed `68px` strip!) |
| **`acid_spitter`** | `IDLE`, `WALK`, `RUN`, `ATTACK`, `HURT`, `DEATH` | `SPIT_WINDUP` (glowing throat sack swell synced with `renderer.ts:1950`!), `SPIT_RELEASE`, `STAGGER`, `ACID_DEATH_BURST` | 5 -> 8 dir (`IDLE/WALK/SPIT_WINDUP/SPIT`) + 4-dir (`HURT/DEATH`) | `128x128` packed cells |
| **`armored_riot_husk`** | `IDLE`, `WALK`, `RUN`, `ATTACK`, `HURT`, `DEATH` | `SHIELD_BRACE` (`WANDER`/patrol guard), `BATON_WINDUP`, `SHIELD_BASH`, `ARMOR_DEFLECT_FLINCH` (vs unarmored stagger), `DEATH` | 5 -> 8 dir (`S`, `SE`, `E`, `NE`, `N` crucial so player reads shield facing!) | `144x144` packed cells |
| **`bio_warden`** | `IDLE`, `WALK`, `RUN`, `ATTACK`, `HURT`, `DEATH` | `STALK_WANDER`, `HEAVY_WINDUP`, `STOMP_SLAM`, `STUNNED` (`STAGGER`), `RISE` | 5 -> 8 dir | `160x160` packed cells |
| **`boss_goliath`** (`Sector B1`) | `IDLE`, `WALK`, `RUN`, `ATTACK`, `HURT`, `DEATH` | `CHARGE_TELEGRAPH` (distinct foot-scrape pawing loop!), `SLAM_TELEGRAPH` (two-arm overhead lift), `CHARGE_RUN`, `STUNNED` (exhausted kneel after wall slam) | 5 -> 8 dir for `IDLE/WALK/CHARGE`, 4-dir (`S/E/N`) for `SLAM/HURT/DEATH` | `224x224` packed cells |
| **`boss_hydra`** (`Botanical Hydra`) | `IDLE`, `WALK`, `RUN`, `ATTACK`, `HURT`, `DEATH` | `SPORE_TELEGRAPH`, `VINE_LASH`, `ROOT_PHASE_TRANSITION` (P1 -> P2), `SPAWN_ERUPT`, `STAGGER` | 4-dir (`S`, `SE`, `E`, `N` — massive multi-tendril silhouette) | `224x224` packed cells |
| **`boss_apex_warden`** (`B2 Reactor`) | `IDLE`, `WALK`, `RUN`, `ATTACK`, `HURT`, `DEATH` | `LEAP_WINDUP` (`sweepPath3Pass` launch & landing compression!), `CRYO_OR_BIO_BEAM_TELEGRAPH`, `STUNNED`, `PHASE_2_ROAR` | 5 -> 8 dir | `224x224` packed cells |

---

### C. Props, Pickups & Environment FX Matrix

| Category | Asset / Effect | Current Status | Upgrade Spec (ASF `generate2dsprite` FX + `codeart2d`) |
| --- | --- | --- | --- |
| **Muzzle Flashes (Per Weapon Class)** | Baked onto Vance/Elena horizontal PNGs or simple procedural radial glow (`renderer.ts:8828`) | Add **5 distinct 4-frame rotated FX strips** oriented along `aimAngle` from socket `(muzzleX, muzzleY)`: **Ballistic Sidearm** (9mm/.38/SMG crisp star), **Heavy Buckshot/Magnum** (wide cone blast + smoke ring), **Cryo Emitter** (frost mist cone), **Rail / AEGIS Energy** (cyan plasma arc), **40mm Launcher** (thick orange-green blast puff). |
| **Shell Casings & Projectiles** | Simple canvas primitives / rects (`casings`, `acidProjectiles`) | `32x32` crisp rotated brass casing, red 12G shotgun hull, glowing cryo cell shard, 40mm grenade spin, acid glob 4-frame wobble strip (`4x1`). |
| **Combat Impacts & Sparks** | Simple particle dots (`renderer.ts:5614` ricochet sparks, floor blood drips) | Packed **FX Sheet (`128x128` grid)**: `bullet_spark_metal` (4f), `armor_ricochet_flash` (4f — Armored Riot Husk shield/vest), `flesh_blood_burst` (4f), `acid_splash_burst` (5f), `cryo_shatter_burst` (5f). |
| **Pickups & Loot Pulse** | Static WebP (`green_herb`, `red_herb`, `ammo_box_9mm`, `save_disk`) or `ProceduralIcons` + ring | Add diegetic 1-px highlight rim + shader-free **4-frame glinting shine overlay** + subtle floating hover (`±2px`) for Herbs, Ammo Boxes, Keycards, and Save Disks (`>= 24px` crisp readability at `1.45x` zoom). |
| **Interactive World Props** | Static WebPs (`crt_save_terminal`, `steel_supply_locker`, `wooden_crate`, `cryo_containment_pod`, `emblem_statue`) | Add **2–4 frame interaction states**: Crate splinter/break (`wooden_crate` smash), Locker door swing (`steel_supply_locker` closed -> ajar), CRT Terminal screen boot flicker on save, Keypad/Door status LED blink (`red` locked -> `cyan` unlocked). |

---

## 5. True Weapon Attachment & Layering System (`WeaponSocketSpec`)

### Why Weapons Must Detach from Character Bodies
1. **Eliminates redundant body generation:** Generating 2 operatives x 5 directions x 12 actions = clean base poses **once**, instead of regenerating for all 15 weapons.
2. **Fixes 360° aiming & Z-layering:** When facing **North (`N`, `NE`, `NW`)**, the torso must occlude the weapon grip (`zLayer: 'back'`), while the barrel/muzzle peeks past the shoulder. When facing **South (`S`, `SE`, `SW`)** or **Side (`E`, `W`)**, the weapon + front hand sit cleanly in front (`zLayer: 'front'`).
3. **Activates previously dead props:** Un-stubs `holsteredSecondary` and `backSlingWeaponId` (`CharacterSprites.tsx:466-467`) with real hip-holster and diagonal-back-sling sockets!

### A. Canonical TypeScript Schema (`game/weaponSockets.ts`)
```ts
export type Dir8 = 'S' | 'SE' | 'E' | 'NE' | 'N' | 'NW' | 'W' | 'SW';
export type Dir5Base = 'S' | 'SE' | 'E' | 'NE' | 'N';

export interface WeaponFrameSocket {
  /** Primary trigger-hand anchor in normalized body cell pixels (relative to 128x128 cell) */
  handX: number;
  handY: number;
  /** Optional support/forend hand anchor for two-handed rifles/shotguns/SMGs */
  offHandX?: number;
  offHandY?: number;
  /** Local additive shoulder lean / pitch bias in degrees before aimAngle blend */
  angleBiasDeg: number;
  /** Draw order relative to operative torso (`back` when facing N/NE/NW) */
  zLayer: 'front' | 'back';
  /** Vertical sprite flip when aiming into left hemisphere (cos(aimAngle) < 0) so gun never hangs upside down */
  flipY: boolean;
}

export interface WeaponSpriteSpec {
  id: EquippedWeapon;
  atlasRect: { x: number; y: number; w: number; h: number };
  /** Weapon grip origin inside its sprite rect (aligned directly to body socket handX, handY) */
  gripPivotX: number;
  gripPivotY: number;
  /** Exact barrel tip in weapon-local px for muzzle flash, laser sight, projectile ray & casing eject */
  muzzleLocalX: number;
  muzzleLocalY: number;
  ejectLocalX?: number;
  ejectLocalY?: number;
  stance: 'PISTOL' | 'SMG_1H' | 'HEAVY_2H' | 'MELEE';
  holsterStyle: 'hip_holster' | 'thigh_sheath' | 'back_sling' | 'none';
  muzzleFxKind: 'ballistic_small' | 'ballistic_heavy' | 'cryo' | 'energy' | 'launcher' | 'none';
  recoilKickPx: number;
}
```

### B. Layering & 360° Aim Transform Rules (Per Frame at 60 FPS)
1. **Resolve Base Direction & Mirroring:**
   `resolveDir8WithHysteresis(aimAngle, prevDir8)` -> `{ dir5, flipX }`.
   - `zLayer = (dir5 === 'N' || dir5 === 'NE') ? 'back' : 'front'`.
   - Wait: For `NE` (`NW`), melee slashes & far-reaching barrels extend horizontally past the silhouette, so `zLayer: 'back'` hides only the grip behind the right/left shoulder while keeping the barrel visible!
2. **Draw Order Inside `drawOperativeWithWeaponSockets()`:**
   - **Pass 1 (`back` attachments):**
     - If `backSlingWeaponId` exists AND `dir5` is `S / SE / E` (player back is away from viewer? No: when facing `S` / `SE`, back-slung shotgun peeks above shoulder `zLayer: 'back'`; when facing `N` / `NE`, back-slung weapon is **visible across the chest/back `zLayer: 'front'`**!).
     - If active weapon has `zLayer === 'back'` (`N / NE / NW`), draw the weapon + trigger-hand overlay **before** the character torso!
   - **Pass 2 (`body` frame):**
     - Draw normalized weaponless operative cell from atlas (`ctx.scale(flipX ? -1 : 1, 1)` centered on `(footPivotX, footPivotY)` — **zero `screenTiltRad` whole-body tilt!**).
   - **Pass 3 (`front` attachments + foreground hand cap):**
     - If active weapon has `zLayer === 'front'` (`S / SE / SW / E / W`), draw the weapon rotated to continuous `aimAngle` anchored at world `(socketWorldX, socketWorldY)`!
     - Draw a small `10x10px` gloved hand-grip overlay (`hand_cap` from operative palette) right over `(gripPivotX, gripPivotY)` so fingers visibly wrap around the gun grip instead of the gun floating on top of a flat arm.
     - Mirror vertical weapon orientation cleanly whenever `Math.cos(aimAngle) < 0` (`ctx.scale(1, -1)` around `gripPivot`) so triggers, sights, and scopes stay right-side-up in both left and right hemispheres!
   - **Pass 4 (Socket-Exact Muzzle FX & Tactical Laser):**
     - Compute true world muzzle `(muzzleWorldX, muzzleWorldY)` by transforming `(muzzleLocalX - gripPivotX, muzzleLocalY - gripPivotY)` by `aimAngle`, `flipY`, and current `recoilKickOffset`.
     - Feed `(muzzleWorldX, muzzleWorldY)` directly into `resolveVanceMuzzleAndShoulderWorld` / laser raycast / bullet spawn / muzzle flash sprite — **100% alignment guaranteed across all 360° and all 15 weapons!**

### C. All 15 Weapons Mapped to Socket Specs
| Weapon ID | Stance / Carry | Grip & Recoil (`recoilKickPx`) | Back / Holster Rule |
| --- | --- | --- | --- |
| `pistol_9mm` | `PISTOL` (2-hand iso / 1-hand run) | Grip `4.0px`, ballistic small flash | Hip holster when melee active |
| `revolver_38` | `PISTOL` | Grip `4.8px`, heavy brass flash + casing-free reload | Hip holster when melee active |
| `rail_pistol` | `PISTOL` | Grip `4.5px`, cyan `energy` flash & rail trace | Hip holster |
| `smg_compact` | `SMG_1H` / compact 2-hand | Grip `3.2px`, rapid ballistic flash + eject | Back sling or hip |
| `smg_infinite` | `SMG_1H` (Chicago / tactical variant) | Grip `3.2px`, blue-gold tracer flash | Back sling |
| `shotgun_riot` | `HEAVY_2H` (`offHand` pump forend!) | Grip `7.0px`, wide buckshot blast | Diagonal `back_sling` when on pistol/knife |
| `magnum_44` | `HEAVY_2H` / Zero-Tape Rig | Grip `7.0px`, tungsten flash + laser | `back_sling` |
| `cryo_rifle` | `HEAVY_2H` (`offHand` foregrip) | Grip `5.5px`, `cryo` frost plume | `back_sling` |
| `cryo_heavy_rig` | `HEAVY_2H` heavy backpack nozzle | Grip `6.0px`, continuous cryo plume | `back_sling` |
| `grenade_launcher` | `HEAVY_2H` drum launcher | Grip `5.5px`, `launcher` smoke/flash puff | `back_sling` |
| `aegis_disruptor` | `HEAVY_2H` prototype emitter | Grip `5.5px`, `energy` cyan-gold wave | `back_sling` |
| `combat_knife` | `MELEE` reverse/forward slash pivot | Swings through `110°` socket arc (`±55°`) | Thigh sheath when gun active |
| `vibro_blade` | `MELEE` high-frequency edge | Cyan edge glow + `110°` arc | Thigh sheath |
| `stun_baton` | `MELEE` extended arc baton | Spark arc FX at tip (`muzzleLocalX`) | Thigh sheath |
| `overcharged_baton` | `MELEE` dual-coil heavy spark | High-intensity cyan arc trail | Thigh sheath |

---

## 6. Bundle-Size & Atlas Packing Strategy (Under `26 MiB` YT Ceiling)

### Why Upgrading Can Actually **REDUCE** Bundle Size
Right now, `48` legacy enemy/boss strips (`8192x512`) waste **`~12.2 MB`** storing redundant `512x512` frames for sprites rendered at only `75–140px` tall on a `540x960` canvas (`1.45x` camera zoom), plus `~2.68 MB` in legacy `16x1` Vance/Elena strips!

| Asset Group | Current Strategy & Size | Upgraded Packed-Atlas Strategy & Target Resolution | Est. Target Size |
| --- | --- | --- | --- |
| **Operatives (Vance + Elena, 5-dir body)** | 8 prebaked (`1.08 MB`) + 12 unused/fallback 8K strips (`2.68 MB`) = **`3.76 MB`** | Remove redundant 8K fallback strips. Pack `128x128` trimmed frames (`96px` character height @ 1x, crisp up to 2x canvas) into 2 atlases (`vance_body_atlas.webp`, `elena_body_atlas.webp`, WebP `q=82`, alpha preserved) + per-frame JSON sockets (`~45 KB`). | **`~2.2 MB`** |
| **15 Weapons + Hand Caps + Muzzle FX** | Baked into body (zero unique guns) + 8 UI icons (`~0.4 MB`) | Single `512x512` `weapons_fx_atlas.webp` containing all 15 weapon world sprites (`~64x32`), holsters, 5 muzzle FX classes, and shell casings. | **`~0.25 MB`** |
| **5 Standard Enemies (5-dir + 4-dir death/rise)** | 30 x `8192x512` WebP strips = **`~7.3 MB`** | Tightly trimmed **`128x128` / `144x144`** frames (6–8f walk/run, 5f attack, 4f hurt/death) packed with `MaxRects` into 1 atlas per enemy (`5` atlases, WebP `q=78`). | **`~3.2 MB`** |
| **3 Bosses (4–5 dir)** | 18 x `8192x512` WebP strips = **`~4.9 MB`** | Tightly trimmed **`192x192`** frames packed into 3 boss atlases (`boss1/2/3_atlas.webp`, WebP `q=78`). | **`~2.4 MB`** |
| **Backgrounds, Props, UI Icons, Portraits, Audio** | `~5.1 MB` WebP + `1.74 MB` MP3 | Keep crisp (`1080px` max bg, `64–96 kbps` MP3); trim minor duplicates. | **`~6.8 MB`** |
| **Code (`bundle.js`, `styles.css`, `index.html`, JSON)** | `4.26 MB` | Socket JSON manifests add `~80–120 KB`. | **`~4.4 MB`** |
| **TOTAL UNCOMPRESSED DIST / `.zip`** | **`25.4 MB` raw / `22.26 MB` `.zip`** | **Projected Full Upgrade Footprint:** | **`~19.3 MB` raw / `~17.5–21.5 MB` `.zip`** |

**Atlas & Runtime Rules for `agent-sprite-forge`:**
1. Pack frames tightly with `PIL` trim-bbox + `(pivotX, pivotY)` offset JSON (`MaxRects` `2048x2048` max texture dimension so low-end WebGL/Canvas mobile GPUs never hit `4096` texture limits—fixing the current `8192px`-wide textures!).
2. Keep `PALETTE_LOCK` / OKLab consistency on Vance & Elena's base outfit tones so `utils/outfitPaletteBaker.ts` (`10` unlockable outfits) still recolors cleanly with zero runtime frame-drop (`< 4ms` warm bake once per outfit).
3. Use `engine_export.py package` / `generate2dsprite.py process --scale-strategy registered` (never `--target pixel` unless pixel-grid intentionally chosen) to preserve crisp hi-bit dark-fantasy proportions matching `NecroGenesis`'s existing key art.

---

## 7. Focused Pilot Rollout Plan (Verify Before Scaling!)

Do **NOT** touch Dr. Elena, enemies, bosses, or secondary weapons yet. Validate the entire architecture end-to-end with one tight, low-risk pilot slice:

### Pilot Scope: **Marcus Vance + `pistol_9mm` (8-Directional Socket Prototype)**
1. **Asset Generation & Packing (Inside Scratch / Pilot Staging Dir First):**
   - Generate **5 directional weaponless base frames** of Marcus Vance (`S`, `SE`, `E`, `NE`, `N`) anchored to his approved `vance_traversal_sheet` silhouette using `agent-sprite-forge` (`generate2dsprite` `master_still.py` + `ask-view` / `plan_guide.py` with `local:antigravity-cli`, **or** `codeart2d` hybrid pose-to-sprite check if CLI quota unavailable — stop & ask user if image quota blocks).
   - Generate the **4 core Pilot animations** across those 5 base directions (`IDLE` 4f, `WALK` 6f, `AIM_HOLD` 2f, `FIRE_RECOIL` 4f) -> packed into one compact **`vance_pilot_8dir_atlas.webp`** (`<= 350 KB`, `128x128` normalized cells).
   - Generate **`pistol_9mm` world sprite** + **4-frame ballistic muzzle flash** + **trigger-hand cap** into `weapons_fx_pilot_atlas.webp` (`<= 40 KB`).
2. **Socket & Renderer Integration (Gated by Clean Feature Flag /Fallback):**
   - Create `game/weaponSockets.ts` defining `resolveDir8WithHysteresis`, `WeaponFrameSocket` lookup per `(action, dir5, frame)`, and `drawOperativeWithWeaponSockets`.
   - Wire Vance `pistol_9mm` Pilot behind a clean `ENABLE_VANCE_8DIR_PILOT` path in `game/standeeSprites.ts` & `game/spriteCache.ts` so every other state (`elena`, enemies, `DEATH`, `HURT`) continues falling back cleanly with zero regressions.
   - Lock `N` / `NE` / `NW` `zLayer: 'back'` occlusion and `S` / `SE` / `SW` / `E` / `W` `zLayer: 'front'` layering + `flipY` left-hemisphere gun upright orientation + exact barrel muzzle laser origin.
3. **In-Game Pilot Verification Checklist (Playwright `540x960` in `TR-00` / `DEV-01`):**
   - Sweep reticle around a full `360°` circle (`0°, 45°, 90°, 135°, 180°, -135°, -90°, -45°`):
     - Confirm **8 distinct directional body poses** (zero rigid `-18° / +16°` whole-body tilt!).
     - Confirm gun **stays locked inside Vance's hands**, never flips upside down on the left side, and **tucks cleanly behind his torso/shoulder when aiming North (`-90°`, `-45°`, `-135°`)**.
     - Confirm tactical laser beam and muzzle flash originate from the exact pixel of `pistol_9mm`'s barrel tip in all 8 directions.
   - Confirm `NecroGenesisZeroHour_YTPlayable.zip` remains `< 24 MB` with `0` console/page/404 errors before scaling to remaining actions (`RUN`, `STEALTH`, `RELOAD`, `THROW`, `HEAL`, `MELEE`), remaining 14 weapons, Dr. Elena, enemies, and bosses.

---

## 8. Hybrid Stance-Baked Pipeline & Multi-Operative Scaling Roadmap (Phase B–D)

Instead of baking all 15 weapons into separate full-body sprite sheets (which would blow past YouTube Playables' `30 MiB` cap), both **Marcus Vance** (`RECON-01`, tactical Kevlar + flashlight rig) and **Dr. Elena Rostova** (`BIO-SCI-04`, Hazmat coat + 360° handheld lighter) share a **hybrid stance-baked pipeline** mapped directly from the audited weapon roster (`game/weaponStats.ts`, `game/operatives.ts`):

### A. Audited Weapon-to-Stance Mapping (15 Weapons + 2 Throwables + Unarmed)

| Hybrid Stance Class | Audited Weapons Included | Hold & Rendering Architecture |
| :--- | :--- | :--- |
| **`TRAVERSAL` (Weaponless Base)** | `unarmed`, `IDLE`, `WALK`, `RUN`, `STEALTH`, `HURT`, `DEATH` | 8-directional weaponless body frames (`S, SE, E, NE, N` + mirrored `SW, W, NW`). |
| **`PISTOL` (One-Handed / Compact Sidearms & SMGs)** | `pistol_9mm` (Vance starter), `revolver_38` (Elena starter), `rail_pistol`, `smg_compact`, `smg_infinite` | Raised one-hand / compact ready stance (`AIM_HOLD`, `FIRE_RECOIL`, `RELOAD`) + rotated weapon sprite & `trigger_hand_cap` from `weapons_atlas.webp` (foreshortened on `N/NE/NW` with `zLayer: 'back'`). |
| **`LONG_GUN` (Two-Handed Shouldered)** | `shotgun_riot` (Vance `1F-11`), `cryo_rifle` | Shouldered two-hand `AIM_HOLD` / `FIRE_RECOIL` / `RELOAD` body stance + `grip` + `supportHand` dual-socketed rifle/shotgun from `weapons_atlas.webp`. |
| **`HEAVY` (Braced Heavy Ordnance)** | `magnum_44` (Zero-Tape Rig), `cryo_heavy_rig`, `grenade_launcher`, `aegis_disruptor` | Wide braced low-hip/heavy-rig stance + oversized heavy launcher/emitter sprites & class-specific blast/cryo/shock FX from `weapons_atlas.webp`. |
| **`MELEE` (Baked-In Blade / Baton)** | `combat_knife` (Vance starter), `vibro_blade`, `stun_baton` (Elena starter), `overcharged_baton` | Knife/baton baked directly into the 8-dir slash/ready swing frames (plus shock/plasma arc overlay) so melee arcs stay crisp without rotation artifacts. |
| **`THROWABLE` (Quick-Toss Overlay)** | `frag_grenade` (`[G]`), `cryo_canister` (`[X]`/`[T]`) | One-shot overhand toss animation triggered from active stance before returning to `AIM_HOLD`. |

### B. Shared `weapons_atlas.webp` Schema (Ranged Weapons + Hand Caps + Class FX)
Every ranged weapon sprite lives once inside a single `512x512` RGBA atlas (`weapons_atlas.webp`) + JSON manifest (`weapons_atlas.json`) shared by **both Marcus Vance and Dr. Elena Rostova**:

```ts
export type WeaponStanceClass = 'PISTOL' | 'LONG_GUN' | 'HEAVY' | 'MELEE';

export interface SharedWeaponAtlasEntry {
  id: EquippedWeapon;
  rect: { x: number; y: number; w: number; h: number };
  /** Primary trigger/handle pivot in weapon-local px */
  gripX: number;
  gripY: number;
  /** Secondary support-hand forend/pump anchor (null for PISTOL / MELEE) */
  supportHandX: number | null;
  supportHandY: number | null;
  /** Exact barrel tip / emitter in weapon-local px */
  muzzleX: number;
  muzzleY: number;
  stanceClass: WeaponStanceClass;
  muzzleFxClass: 'ballistic_small' | 'ballistic_heavy' | 'cryo' | 'energy' | 'launcher';
  slingAngleDeg: number;
}
```

- **Operative Independence:** Vance (`vance_8dir_atlas`) and Elena (`elena_8dir_atlas`) store per-stance `(handX, handY)` sockets, `(offHandX, offHandY)` support-arm anchors, and their own palette-matched `trigger_hand_cap` (`vance_glove_cap` vs `elena_glove_cap`).
- **Rear (`N`) Over-the-Shoulder Arm Cheat & Dedicated Rear/Top Weapon Sprite Rule:** Across all 6 hybrid stance groups (`TRAVERSAL`, `PISTOL`, `LONG_GUN`, `HEAVY`, `MELEE`, `THROWABLE`), rear-facing (`N`) combat frames must angle the operative's right shoulder/arm **outward past the torso outline** so the forearm and gloved grip remain clearly readable, paired with a dedicated rear/top-perspective weapon sprite (e.g., `pistol_9mm_rear`) instead of a 90°-rotated side profile.
- **Real Rendering of `backSlingWeaponId` & `holsteredSecondary`:**
  - **`backSlingWeaponId`** (`shotgun_riot`, `cryo_rifle`, `grenade_launcher`, `aegis_disruptor`, `cryo_heavy_rig`, `magnum_44`): drawn at `~0.85x` world scale along a `42°` back-torso socket (`zLayer: 'back'` on `S/SE/SW/E/W`; `zLayer: 'front'` on `N/NE/NW`).
  - **`holsteredSecondary`** (`pistol_9mm`, `revolver_38`, `combat_knife`, `stun_baton`): drawn at `~0.55x` scale clipped to the hip/thigh socket.

### C. Phased Rollout Schedule
- **Phase B — Full Ranged Arsenal (`weapons_atlas.webp`):** Add the 9 remaining ranged weapons (`revolver_38`, `rail_pistol`, `smg_compact`, `smg_infinite`, `shotgun_riot`, `cryo_rifle`, `magnum_44`, `cryo_heavy_rig`, `grenade_launcher`, `aegis_disruptor`) + 5 weapon-class muzzle flashes, cryo mist, energy arcs, and casings.
- **Phase C — Hybrid Stance Sheets (Vance + Dr. Elena):** Expand Marcus Vance with `LONG_GUN`, `HEAVY`, and baked `MELEE` (`combat_knife`/`vibro_blade`) + remaining traversal states (`RUN`, `STEALTH`, `RELOAD`, `THROWABLE`, `HEAL`, `HURT`, `DEATH`), and run **Dr. Elena Rostova** through the identical `master_refs/elena_turnaround.png` -> 8-dir hybrid stance pipeline (`~1.1 MB` per operative).
- **Phase D — Enemies & Bosses:** Generate Master Reference Sheets + trimmed `MaxRects` 8-dir WebP atlases (`128x128`–`224x224`) for all 5 enemy variants (`husk`, `blind_crawler`, `acid_spitter`, `armored_riot_husk`, `bio_warden`) and 3 bosses (`boss_goliath`, `boss_hydra`, `boss_apex_warden`), retiring the `~12.2 MB` `8192x512` single-angle strips so the full `.zip` stays safely under `24–26 MiB` (`<< 30 MiB` YouTube Playables cap).
