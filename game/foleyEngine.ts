import {gameAudio} from '../utils/helper';
import {SoundKey, audioBank} from './audioBank';
import {EquippedWeapon, FloorId, RoomId} from './types';

export type SpatialSoundId =
  | 'ricochet'
  | 'glass_shatter'
  | 'lure_panel'
  | 'explosion_frag'
  | 'explosion_flash'
  | 'explosion_stun'
  | 'acid_splash'
  | 'husk_aggro'
  | 'husk_windup'
  | 'husk_rasp'
  | 'husk_die'
  | 'stalker_shriek'
  | 'riot_telegraph'
  | 'riot_step'
  | 'riot_slam'
  | 'spitter_windup'
  | 'crawler_chitter'
  | 'crawler_pounce'
  | 'warden_roar'
  | 'warden_stomp'
  | 'warden_collar_arc'
  | 'boss_goliath_roar'
  | 'boss_goliath_slam'
  | 'boss_slam'
  | 'boss_cryo_vent'
  | 'boss_hydra_lash'
  | 'ally_pistol_9mm'
  | 'ally_shotgun'
  | 'ally_revolver_38'
  | 'enemy_claw_swipe'
  | 'enemy_bite_grab'
  | 'hit_flesh_light'
  | 'hit_flesh_heavy'
  | 'enemy_stagger'
  | 'grab_escape';

export interface SpatialPlayOptions {
  gain?: number;
  maxDistance?: number;
  minGain?: number;
  occluded?: boolean;
  pitchScale?: number;
  panelKind?: 'buzzer' | 'steam_valve';
  critical?: boolean;
}

export interface FootstepProfileOptions {
  floor: FloorId;
  roomId: RoomId;
  intensity: number; // 0 = silent, ~0.35 = stealth, ~0.55 = walk, 1.15 = sprint
  sprinting: boolean;
  limping: boolean;
  floodedB1: boolean;
  stealthActive?: boolean;
}

export interface ShellCasingSurfaceOptions {
  floor: FloorId;
  floodedB1: boolean;
  weapon?: EquippedWeapon;
}

const DAMAGED_1F_GLASS_ROOMS = new Set<RoomId>([
  'greenhouse', // 1F-05 West Greenhouse
  'medical', // 1F-06 Medical Triage
  'f1_pharmacy', // 1F-07 Cold Pharmacy
  'f1_quarantine', // 1F-08 North Quarantine Corridor
]);

class FoleyEngineService {
  private cachedCtx: AudioContext | null = null;
  private whiteNoiseBuffer: AudioBuffer | null = null;
  private pinkNoiseBuffer: AudioBuffer | null = null;
  private fuzzCurve: Float32Array<ArrayBuffer> | null = null;
  private paused = false;
  private sfxScale = 1.0;

  public setMixerVolume(scale: number): void {
    this.sfxScale = Math.max(0, Math.min(1, scale));
    audioBank.setMixerScale(this.sfxScale);
  }

  public getMixerVolume(): number {
    return this.sfxScale;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    audioBank.setPaused(paused);
  }

  public isPaused(): boolean {
    return this.paused;
  }

  private ensureBuffers(ctx: AudioContext): {
    white: AudioBuffer;
    pink: AudioBuffer;
    fuzz: Float32Array<ArrayBuffer>;
  } {
    if (
      this.cachedCtx === ctx &&
      this.whiteNoiseBuffer &&
      this.pinkNoiseBuffer &&
      this.fuzzCurve
    ) {
      return {
        white: this.whiteNoiseBuffer,
        pink: this.pinkNoiseBuffer,
        fuzz: this.fuzzCurve,
      };
    }

    const len = Math.max(1, Math.floor(ctx.sampleRate * 1.0));
    const white = ctx.createBuffer(1, len, ctx.sampleRate);
    const wData = white.getChannelData(0);
    for (let i = 0; i < len; i++) {
      wData[i] = Math.random() * 2 - 1;
    }

    // Paul Kellet's pink noise approximation for natural water/wind/cloth textures
    const pink = ctx.createBuffer(1, len, ctx.sampleRate);
    const pData = pink.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < len; i++) {
      const wn = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + wn * 0.0555179;
      b1 = 0.99332 * b1 + wn * 0.0750759;
      b2 = 0.969 * b2 + wn * 0.153852;
      b3 = 0.8665 * b3 + wn * 0.3104856;
      b4 = 0.55 * b4 + wn * 0.5329522;
      b5 = -0.7616 * b5 - wn * 0.016898;
      pData[i] = Math.max(
        -1,
        Math.min(1, (b0 + b1 + b2 + b3 + b4 + b5 + b6 + wn * 0.5362) * 0.11),
      );
      b6 = wn * 0.115926;
    }

    const nSamples = 256;
    const fuzzBuf = new ArrayBuffer(nSamples * Float32Array.BYTES_PER_ELEMENT);
    const fuzz = new Float32Array(fuzzBuf);
    const k = 14;
    for (let i = 0; i < nSamples; i++) {
      const x = (i * 2) / nSamples - 1;
      fuzz[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }

    this.cachedCtx = ctx;
    this.whiteNoiseBuffer = white;
    this.pinkNoiseBuffer = pink;
    this.fuzzCurve = fuzz;
    return {white, pink, fuzz};
  }

  private vary(amount = 0.05): number {
    return 1 + (Math.random() * 2 - 1) * amount;
  }

  private scheduleOsc(
    ctx: AudioContext,
    dest: AudioNode,
    at: number,
    opts: {
      type: OscillatorType;
      freq: number;
      freqTo?: number;
      dur: number;
      gain: number;
      glide?: 'exp' | 'lin';
    },
  ): void {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = opts.type;
    osc.frequency.setValueAtTime(Math.max(1, opts.freq), at);
    if (opts.freqTo !== undefined) {
      if ((opts.glide ?? 'exp') === 'lin') {
        osc.frequency.linearRampToValueAtTime(
          Math.max(1, opts.freqTo),
          at + opts.dur,
        );
      } else {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(1, opts.freqTo),
          at + opts.dur,
        );
      }
    }
    g.gain.setValueAtTime(Math.max(0.0001, opts.gain), at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + opts.dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(at);
    osc.stop(at + opts.dur + 0.025);
  }

  private scheduleFilteredNoise(
    ctx: AudioContext,
    dest: AudioNode,
    buffer: AudioBuffer,
    at: number,
    opts: {
      dur: number;
      gain: number;
      filterType: BiquadFilterType;
      freq: number;
      freqTo?: number;
      q?: number;
      attack?: number;
    },
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const maxOffset = Math.max(0, buffer.duration - opts.dur - 0.05);
    const offset = Math.random() * maxOffset;

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType;
    filter.Q.value = opts.q ?? 1.0;
    filter.frequency.setValueAtTime(Math.max(20, opts.freq), at);
    if (opts.freqTo !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(20, opts.freqTo),
        at + opts.dur,
      );
    }

    const g = ctx.createGain();
    const atk = opts.attack ?? 0.006;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, opts.gain), at + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, at + opts.dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(at, offset);
    src.stop(at + opts.dur + 0.02);
  }

  /**
   * Resumes AudioContext safely from any gesture handler if needed.
   */
  public unlock(): void {
    if (!this.paused) {
      gameAudio.ensureUnlocked();
      const bus = gameAudio.getSpatialBus();
      if (bus) {
        void audioBank.preloadAll(bus.ctx);
      }
    }
  }

  /**
   * 2. SURFACE-AWARE FOOTSTEPS & MOVEMENT FOLEY (PER-ZONE FLOOR PROFILES):
   * - `0` volume when Aim-Focus / quiet-walking (`intensity <= 0.01`), subtle walking, heavy sprinting.
   * - `1F`: Clinical Tile (`1.4 kHz` bandpass) + occasional broken glass micro-crunch in damaged corridors.
   * - `B1`: Flooded Concrete & Steel Grating (wet pink noise sweep `400 -> 1.8 kHz` + `320 Hz` metallic ring).
   * - `B2` / `S00`: Sub-Zero Ice & Frosted Steel (`2.8 kHz` high-pass frost crunch + `110 Hz` boot thud).
   */
  public playSurfaceFootstep(opts: FootstepProfileOptions): void {
    if (this.paused || opts.intensity <= 0.01) return;

    const baseGain = 0.54;
    const modeMult = opts.stealthActive
      ? 0.35
      : opts.sprinting
        ? 1.15
        : Math.max(0.25, Math.min(1.2, opts.intensity));
    const limpMult = opts.limping ? 1.08 : 1.0;
    const finalGain = Math.min(1.0, baseGain * modeMult * limpMult);

    const stepWavId =
      opts.floodedB1 || opts.floor === 'B1'
        ? 'SFX_STEP_WATER_B1'
        : opts.floor === 'B2'
          ? 'SFX_STEP_ICE_B2'
          : 'SFX_STEP_TILE_1F';

    if (
      audioBank.playSfx(stepWavId, {
        rateJitter: 0.04,
        gain: finalGain,
      })
    ) {
      return;
    }

    const bus = gameAudio.getSpatialBus();
    if (!bus) return;
    const {ctx, out, now} = bus;
    const {white, pink} = this.ensureBuffers(ctx);
    const v = this.vary(0.06);
    const gScale = modeMult * limpMult;

    if (opts.floor === '1F') {
      // Clinical Tile: Crisp high-mid heel click (1.4 kHz bandpass burst)
      this.scheduleFilteredNoise(ctx, out, white, now, {
        dur: opts.sprinting ? 0.042 : 0.032,
        gain: 0.09 * gScale,
        filterType: 'bandpass',
        freq: 1400 * v,
        freqTo: 1120 * v,
        q: 3.1,
        attack: 0.002,
      });
      this.scheduleOsc(ctx, out, now, {
        type: 'triangle',
        freq: (opts.limping ? 210 : 320) * v,
        freqTo: 95 * v,
        dur: 0.036,
        gain: 0.065 * gScale,
      });

      // Occasional micro-crunch transients in damaged corridors (1F-05 Greenhouse, 1F-06 Triage, 1F-07 Pharmacy, 1F-08 Quarantine)
      if (
        DAMAGED_1F_GLASS_ROOMS.has(opts.roomId) &&
        Math.random() < (opts.sprinting ? 0.58 : 0.34)
      ) {
        const shards = opts.sprinting ? 3 : 2;
        for (let i = 0; i < shards; i++) {
          const tOff = 0.008 + i * 0.016;
          this.scheduleFilteredNoise(ctx, out, white, now + tOff, {
            dur: 0.018,
            gain: 0.042 * gScale,
            filterType: 'highpass',
            freq: 4200 * this.vary(0.1),
            q: 1.4,
            attack: 0.001,
          });
          this.scheduleOsc(ctx, out, now + tOff, {
            type: 'sine',
            freq: (4600 + i * 750) * this.vary(0.08),
            freqTo: 3400 * v,
            dur: 0.022,
            gain: 0.016 * gScale,
          });
        }
      }
      return;
    }

    if (opts.floor === 'B1') {
      // Flooded Concrete & Steel Grating:
      // Wet ankle-deep splash (filtered pink noise sweep 400 Hz -> 1.8 kHz)
      const splashGain = opts.floodedB1 ? 0.135 * gScale : 0.072 * gScale;
      const splashDur = opts.floodedB1 ? 0.15 : 0.095;
      this.scheduleFilteredNoise(ctx, out, pink, now, {
        dur: splashDur,
        gain: splashGain,
        filterType: 'bandpass',
        freq: 400 * v,
        freqTo: 1800 * v,
        q: 1.5,
        attack: 0.008,
      });
      // Layered hollow metallic grating resonance (320 Hz short ring)
      this.scheduleOsc(ctx, out, now, {
        type: 'triangle',
        freq: 320 * v,
        freqTo: 292 * v,
        dur: 0.095,
        gain: 0.055 * gScale,
      });
      this.scheduleOsc(ctx, out, now, {
        type: 'sine',
        freq: 642 * v,
        freqTo: 580 * v,
        dur: 0.065,
        gain: 0.025 * gScale,
      });
      if (opts.floodedB1) {
        this.scheduleOsc(ctx, out, now + 0.01, {
          type: 'sine',
          freq: 175 * v,
          freqTo: 65 * v,
          dur: 0.08,
          gain: 0.06 * gScale,
        });
      }
      return;
    }

    // Sub-Level B2 (& Sector 00): Sub-Zero Ice & Frosted Steel
    // Crisp snow/frost crunch (short high-pass granular noise 2.8 kHz)
    this.scheduleFilteredNoise(ctx, out, white, now, {
      dur: opts.sprinting ? 0.072 : 0.056,
      gain: 0.088 * gScale,
      filterType: 'highpass',
      freq: 2800 * v,
      freqTo: 2200 * v,
      q: 1.2,
      attack: 0.004,
    });
    this.scheduleFilteredNoise(ctx, out, pink, now + 0.018, {
      dur: 0.045,
      gain: 0.052 * gScale,
      filterType: 'bandpass',
      freq: 3400 * v,
      q: 2.0,
      attack: 0.003,
    });
    // Heavy cold-metal boot thud (110 Hz sine drop)
    this.scheduleOsc(ctx, out, now, {
      type: 'sine',
      freq: 110 * v,
      freqTo: 36 * v,
      dur: 0.082,
      gain: 0.115 * gScale,
    });
  }

  /**
   * Subtle clothing / tactical gear rustle when aiming (RMB/Space), reloading (R),
   * or interacting ([E]) with terminals and doors.
   */
  public playGearRustle(kind: 'aim' | 'reload' | 'interact'): void {
    if (this.paused) return;
    const bus = gameAudio.getSpatialBus();
    if (!bus) return;
    const {ctx, out, now} = bus;
    const {pink} = this.ensureBuffers(ctx);
    const v = this.vary(0.06);

    if (kind === 'aim') {
      this.scheduleFilteredNoise(ctx, out, pink, now, {
        dur: 0.075,
        gain: 0.045,
        filterType: 'bandpass',
        freq: 1150 * v,
        freqTo: 760 * v,
        q: 1.4,
        attack: 0.008,
      });
      this.scheduleOsc(ctx, out, now + 0.012, {
        type: 'triangle',
        freq: 1420 * v,
        freqTo: 880 * v,
        dur: 0.022,
        gain: 0.022,
      });
    } else if (kind === 'reload') {
      this.scheduleFilteredNoise(ctx, out, pink, now, {
        dur: 0.12,
        gain: 0.055,
        filterType: 'bandpass',
        freq: 1380 * v,
        freqTo: 820 * v,
        q: 1.6,
        attack: 0.01,
      });
      this.scheduleOsc(ctx, out, now + 0.04, {
        type: 'square',
        freq: 1180 * v,
        freqTo: 640 * v,
        dur: 0.026,
        gain: 0.032,
      });
    } else {
      this.scheduleFilteredNoise(ctx, out, pink, now, {
        dur: 0.068,
        gain: 0.042,
        filterType: 'bandpass',
        freq: 980 * v,
        freqTo: 620 * v,
        q: 1.3,
        attack: 0.006,
      });
    }
  }

  /**
   * Modular Weapon Gunshot Dispatcher:
   * Checks `audioBank` external WAV/MP3 slots (`sfx_pistol_9mm`, `sfx_shotgun_12g`,
   * `sfx_magnum_44`, `sfx_cryo_rifle`, etc.) with `±4%` playbackRate micro-variation,
   * falling back seamlessly to procedural Web Audio synthesis.
   * Keeps the 9mm Tactical Pistol strictly un-suppressed (`Acoustic-Lure-System`).
   * Pump-racks and shell-casing bounces are NEVER baked in here—call them separately!
   */
  public playWeaponGunshot(
    weapon: EquippedWeapon,
    sourceX?: number,
    sourceY?: number,
    listenerX?: number,
    listenerY?: number,
  ): void {
    if (this.paused) return;
    if (weapon === 'pistol_9mm') {
      const played = audioBank.playSfx('SFX_PISTOL_9MM_FIRE', {
        rateJitter: 0.03,
        gain: 0.9,
        sourceX,
        sourceY,
        listenerX,
        listenerY,
        maxDistance: 620,
      });
      if (played) return;
    } else if (weapon === 'revolver_38') {
      const played = audioBank.playSfx('SFX_REVOLVER_38_FIRE', {
        rateJitter: 0.03,
        gain: 0.9,
        sourceX,
        sourceY,
        listenerX,
        listenerY,
        maxDistance: 620,
      });
      if (played) return;
    } else if (weapon === 'shotgun_riot') {
      const played = audioBank.playSfx('SFX_SHOTGUN_FIRE', {
        rateJitter: 0.03,
        gain: 0.92,
        sourceX,
        sourceY,
        listenerX,
        listenerY,
        maxDistance: 680,
      });
      if (played) return;
    } else if (weapon === 'magnum_44') {
      const played = audioBank.playSfx('SFX_MAGNUM_44_FIRE', {
        rateJitter: 0.03,
        gain: 0.94,
        sourceX,
        sourceY,
        listenerX,
        listenerY,
        maxDistance: 720,
      });
      if (played) return;
    } else if (weapon === 'smg_compact' || weapon === 'smg_infinite') {
      const played = audioBank.playSfx('SFX_SMG_FIRE', {
        rateJitter: 0.03,
        gain: 0.88,
        sourceX,
        sourceY,
        listenerX,
        listenerY,
        maxDistance: 560,
      });
      if (played) return;
    } else if (weapon === 'cryo_rifle') {
      const played = audioBank.playSfx('SFX_CRYO_FIRE', {
        rateJitter: 0.03,
        gain: 0.9,
        sourceX,
        sourceY,
        listenerX,
        listenerY,
        maxDistance: 600,
      });
      if (played) return;
    }
    const bus = gameAudio.getSpatialBus();
    const keyMap: Partial<Record<EquippedWeapon, SoundKey>> = {
      pistol_9mm: 'sfx_pistol_9mm',
      revolver_38: 'sfx_revolver_38',
      smg_compact: 'sfx_smg_burst',
      smg_infinite: 'sfx_smg_burst',
      shotgun_riot: 'sfx_shotgun_12g',
      magnum_44: 'sfx_magnum_44',
      cryo_rifle: 'sfx_cryo_rifle',
      grenade_launcher: 'sfx_grenade_thump',
    };
    const mappedKey = keyMap[weapon];
    if (bus && mappedKey) {
      const played = audioBank.playBufferedSfx(mappedKey, bus.ctx, bus.out, {
        sourceX,
        sourceY,
        listenerX,
        listenerY,
        maxDistance: 620,
        gain: 0.85,
        playbackRateJitter: 0.03,
      });
      if (played) return;
    }

    if (weapon === 'aegis_disruptor') {
      gameAudio.playRailgunObliterate();
    } else if (weapon === 'rail_pistol') {
      gameAudio.playArcadeLaser();
    } else if (weapon === 'cryo_rifle') {
      audioBank.playSfx('SFX_CRYO_FIRE', {rateJitter: 0.03});
    } else if (weapon === 'shotgun_riot') {
      gameAudio.playShotgunBlastAndRack();
    } else if (weapon === 'magnum_44') {
      gameAudio.playMagnum44Thunder();
    } else if (weapon === 'grenade_launcher') {
      gameAudio.playGrenadeLauncherThump();
    } else if (weapon === 'revolver_38') {
      gameAudio.playRevolver38Fire();
    } else if (weapon === 'smg_compact' || weapon === 'smg_infinite') {
      audioBank.playSfx('SFX_SMG_FIRE', {rateJitter: 0.03});
    } else {
      gameAudio.playPistol9mmFire();
    }
  }

  /**
   * Pre-rendered Cryo-Shatter crystalline burst (`SFX_CRYO_SHATTER`).
   */
  public playCryoShatter(
    sourceX?: number,
    sourceY?: number,
    listenerX?: number,
    listenerY?: number,
  ): void {
    if (this.paused) return;
    audioBank.playSfx('SFX_CRYO_SHATTER', {
      rateJitter: 0.03,
      gain: 0.92,
      sourceX,
      sourceY,
      listenerX,
      listenerY,
      maxDistance: 620,
    });
  }

  /** Pre-rendered Combat Knife / Vibro-Blade air-slice (`SFX_KNIFE_SLASH`). */
  public playKnifeSlash(): void {
    if (this.paused) return;
    audioBank.playSfx('SFX_KNIFE_SLASH', {rateJitter: 0.03});
  }

  /** Pre-rendered Combat Knife visceral flesh hit (`SFX_KNIFE_HIT`). */
  public playKnifeHit(): void {
    if (this.paused) return;
    audioBank.playSfx('SFX_KNIFE_HIT', {rateJitter: 0.03});
  }

  /** Pre-rendered Stun Baton heavy swing (`SFX_BATON_SWING`). */
  public playBatonSwing(): void {
    if (this.paused) return;
    audioBank.playSfx('SFX_BATON_SWING', {rateJitter: 0.03});
  }

  /** Pre-rendered Stun Baton charged electric shock (`SFX_BATON_SHOCK`). */
  public playBatonShock(): void {
    if (this.paused) return;
    audioBank.playSfx('SFX_BATON_SHOCK', {rateJitter: 0.03});
  }

  /** Pre-rendered Armored Riot-Husk shield ricochet (`SFX_ARMOR_RICOCHET`). */
  public playArmorRicochet(): void {
    if (this.paused) return;
    audioBank.playSfx('SFX_ARMOR_RICOCHET', {rateJitter: 0.03});
  }

  /** Pre-rendered Glass Bottle Shatter (`SFX_BOTTLE_SHATTER`). */
  public playBottleShatter(
    sourceX?: number,
    sourceY?: number,
    listenerX?: number,
    listenerY?: number,
  ): void {
    if (this.paused) return;
    audioBank.playSfx('SFX_BOTTLE_SHATTER', {
      rateJitter: 0.03,
      gain: 0.92,
      sourceX,
      sourceY,
      listenerX,
      listenerY,
      maxDistance: 560,
    });
  }

  /** Pre-rendered Shrapnel Grenade Blast (`SFX_GRENADE_BLAST`). */
  public playGrenadeBlast(
    sourceX?: number,
    sourceY?: number,
    listenerX?: number,
    listenerY?: number,
  ): void {
    if (this.paused) return;
    audioBank.playSfx('SFX_GRENADE_BLAST', {
      rateJitter: 0.03,
      gain: 0.95,
      sourceX,
      sourceY,
      listenerX,
      listenerY,
      maxDistance: 620,
    });
  }

  /** Pre-rendered Bio-Mist Heal Spray (`SFX_HEAL_SPRAY`). */
  public playHealSpray(): void {
    if (this.paused) return;
    audioBank.playSfx('SFX_HEAL_SPRAY', {rateJitter: 0.03, gain: 0.9});
  }

  /**
   * Modular Shotgun Pump-Action Rack cue (`chk-chk` via pre-rendered `SFX_SHOTGUN_PUMP`),
   * scheduled separately from the gunshot blast via pause-safe timer (`delayMs`, default 320ms).
   */
  public playPumpRack(
    delayMs = 320,
    sourceX?: number,
    sourceY?: number,
    listenerX?: number,
    listenerY?: number,
  ): void {
    if (this.paused) return;
    const delaySec = Math.max(0, delayMs / 1000);
    audioBank.playSfx('SFX_SHOTGUN_PUMP', {
      rateJitter: 0.03,
      gain: 0.88,
      delaySec,
      sourceX,
      sourceY,
      listenerX,
      listenerY,
      maxDistance: 560,
    });
  }

  /**
   * Modular Floor-Aware Shell Casing Bounce cue:
   * Distinct pitch & surface resonance for `1F` clinical tile, `B1` flooded catwalk
   * splash/clink, and `B2` / `S00` sub-zero frost deck!
   */
  public playShellCasingBounce(
    surface: ShellCasingSurfaceOptions,
    sourceX: number,
    sourceY: number,
    listenerX: number,
    listenerY: number,
    delayMs = 240,
  ): void {
    if (this.paused) return;
    const bus = gameAudio.getSpatialBus();
    if (!bus) return;
    const {ctx, out, now} = bus;
    const delaySec = Math.max(0, delayMs / 1000);
    const startAt = now + delaySec;

    const bufferedKey: SoundKey =
      surface.floor === '1F'
        ? 'sfx_casing_1f'
        : surface.floor === 'B1'
          ? 'sfx_casing_b1'
          : 'sfx_casing_b2';
    if (
      audioBank.playBufferedSfx(bufferedKey, ctx, out, {
        sourceX,
        sourceY,
        listenerX,
        listenerY,
        maxDistance: 480,
        gain: 0.45,
        delaySec,
        playbackRateJitter: 0.04,
      })
    ) {
      return;
    }

    const dest = this.createOptionalSpatialBus(
      ctx,
      out,
      startAt,
      sourceX,
      sourceY,
      listenerX,
      listenerY,
      480,
    );
    if (!dest) return;

    const {white, pink} = this.ensureBuffers(ctx);
    const v = this.vary(0.05);
    const isShotgunHull = surface.weapon === 'shotgun_riot';

    if (surface.floor === '1F') {
      // 1F Clinical Tile: bright high-Q metallic brass ping (or hollow plastic 12g hull clack)
      if (isShotgunHull) {
        this.scheduleOsc(ctx, dest, startAt, {
          type: 'triangle',
          freq: 1620 * v,
          freqTo: 980 * v,
          dur: 0.038,
          gain: 0.052,
        });
        this.scheduleOsc(ctx, dest, startAt + 0.085, {
          type: 'triangle',
          freq: 1780 * v,
          freqTo: 1120 * v,
          dur: 0.028,
          gain: 0.032,
        });
      } else {
        const pingFreq = (3620 + Math.random() * 440) * v;
        this.scheduleOsc(ctx, dest, startAt, {
          type: 'sine',
          freq: pingFreq,
          freqTo: pingFreq * 0.94,
          dur: 0.065,
          gain: 0.048,
        });
        this.scheduleOsc(ctx, dest, startAt + 0.075, {
          type: 'sine',
          freq: pingFreq * 1.07,
          freqTo: pingFreq,
          dur: 0.042,
          gain: 0.028,
        });
      }
      return;
    }

    if (surface.floor === 'B1') {
      // B1 Flooded Catwalk: damped splash + muted steel-grating metallic clink
      if (surface.floodedB1) {
        this.scheduleFilteredNoise(ctx, dest, pink, startAt, {
          dur: 0.068,
          gain: 0.055,
          filterType: 'bandpass',
          freq: 520 * v,
          freqTo: 1680 * v,
          q: 1.8,
          attack: 0.004,
        });
        this.scheduleOsc(ctx, dest, startAt + 0.012, {
          type: 'sine',
          freq: (isShotgunHull ? 1180 : 2420) * v,
          freqTo: (isShotgunHull ? 740 : 1980) * v,
          dur: 0.038,
          gain: 0.028,
        });
      } else {
        // Dry B1 steel grating resonance
        const gratePing = (isShotgunHull ? 1320 : 2880) * v;
        this.scheduleOsc(ctx, dest, startAt, {
          type: 'triangle',
          freq: 380 * v,
          freqTo: 320 * v,
          dur: 0.06,
          gain: 0.032,
        });
        this.scheduleOsc(ctx, dest, startAt, {
          type: 'sine',
          freq: gratePing,
          freqTo: gratePing * 0.91,
          dur: 0.055,
          gain: 0.042,
        });
        this.scheduleOsc(ctx, dest, startAt + 0.07, {
          type: 'sine',
          freq: gratePing * 1.08,
          freqTo: gratePing * 0.98,
          dur: 0.034,
          gain: 0.022,
        });
      }
      return;
    }

    // Sub-Zero B2 / S00 Frost Deck: crisp high-register crystalline ping + tiny frost scatter
    const frostPing = (isShotgunHull ? 2150 : 4580 + Math.random() * 480) * v;
    this.scheduleFilteredNoise(ctx, dest, white, startAt, {
      dur: 0.028,
      gain: 0.034,
      filterType: 'highpass',
      freq: 3200 * v,
      q: 1.2,
      attack: 0.002,
    });
    this.scheduleOsc(ctx, dest, startAt, {
      type: 'sine',
      freq: frostPing,
      freqTo: frostPing * 0.88,
      dur: 0.044,
      gain: 0.04,
    });
    this.scheduleOsc(ctx, dest, startAt + 0.065, {
      type: 'sine',
      freq: frostPing * 1.06,
      freqTo: frostPing * 0.94,
      dur: 0.026,
      gain: 0.02,
    });
  }

  private createOptionalSpatialBus(
    ctx: AudioContext,
    out: AudioNode,
    at: number,
    sourceX?: number,
    sourceY?: number,
    listenerX?: number,
    listenerY?: number,
    maxDistance = 480,
  ): AudioNode | null {
    if (
      sourceX === undefined ||
      sourceY === undefined ||
      listenerX === undefined ||
      listenerY === undefined
    ) {
      return out;
    }
    const dx = Number.isFinite(sourceX - listenerX) ? sourceX - listenerX : 0;
    const dy = Number.isFinite(sourceY - listenerY) ? sourceY - listenerY : 0;
    const dist = Math.hypot(dx, dy);
    const maxDist = Math.max(80, maxDistance);
    if (dist > maxDist * 1.25) return null;

    const normDist = Math.min(1, Math.max(0, dist / maxDist));
    const distAtten = Math.pow(1 - normDist, 1.45);
    if (distAtten <= 0.004) return null;

    const panValue = Math.max(-0.88, Math.min(0.88, dx / 420));
    const cutoffHz = 900 + (15000 - 900) * Math.pow(1 - normDist, 2.2);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(cutoffHz, at);
    lowpass.Q.value = 0.7;

    const spatialGain = ctx.createGain();
    spatialGain.gain.setValueAtTime(Math.max(0.001, distAtten), at);

    lowpass.connect(spatialGain);
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(panValue, at);
      spatialGain.connect(panner);
      panner.connect(out);
    } else {
      spatialGain.connect(out);
    }
    return lowpass;
  }

  /**
   * 1. SPATIAL STEREO AUDIO BUS:
   * - Horizontal stereo pan: `Math.max(-0.88, Math.min(0.88, (sourceX - listenerX) / 420))`
   * - Distance roll-off over `480px` + low-pass occlusion toward `900 Hz` for distant/off-screen threats
   * - Routed through `GameAudio` master `DynamicsCompressorNode` limiter
   */
  public playSpatial(
    soundId: SpatialSoundId,
    sourceX: number,
    sourceY: number,
    listenerX: number,
    listenerY: number,
    options?: SpatialPlayOptions,
  ): void {
    if (this.paused) return;
    const bus = gameAudio.getSpatialBus();
    if (!bus) return;
    const {ctx, out, now} = bus;

    const spatialBufferedMap: Partial<
      Record<SpatialSoundId, {key: SoundKey; defaultGain: number; jitter: number}>
    > = {
      ricochet: {key: 'sfx_ricochet', defaultGain: 0.8, jitter: 0.03},
      glass_shatter: {key: 'sfx_glass_decoy', defaultGain: 0.9, jitter: 0.03},
      explosion_frag: {key: 'sfx_grenade_blast', defaultGain: 0.92, jitter: 0.03},
      ally_pistol_9mm: {key: 'sfx_pistol_9mm', defaultGain: 0.8, jitter: 0.03},
      ally_shotgun: {key: 'sfx_shotgun_12g', defaultGain: 0.85, jitter: 0.03},
      ally_revolver_38: {key: 'sfx_revolver_38', defaultGain: 0.82, jitter: 0.03},
      husk_aggro: {key: 'sfx_shambler_groan', defaultGain: 0.88, jitter: 0.04},
      husk_windup: {key: 'sfx_shambler_groan', defaultGain: 0.92, jitter: 0.04},
      husk_rasp: {key: 'sfx_shambler_groan', defaultGain: 0.62, jitter: 0.04},
      husk_die: {key: 'sfx_shambler_die', defaultGain: 0.9, jitter: 0.04},
      stalker_shriek: {key: 'sfx_stalker_shriek', defaultGain: 0.9, jitter: 0.04},
      crawler_pounce: {key: 'sfx_stalker_shriek', defaultGain: 0.88, jitter: 0.04},
      warden_roar: {key: 'sfx_boss_warden_roar', defaultGain: 0.94, jitter: 0.03},
      boss_goliath_roar: {key: 'sfx_boss_warden_roar', defaultGain: 0.94, jitter: 0.03},
      boss_slam: {key: 'sfx_boss_slam', defaultGain: 0.96, jitter: 0.03},
      boss_goliath_slam: {key: 'sfx_boss_slam', defaultGain: 0.96, jitter: 0.03},
      boss_cryo_vent: {key: 'sfx_boss_cryo_vent', defaultGain: 0.92, jitter: 0.03},
      crawler_chitter: {key: 'sfx_crawler_chitter', defaultGain: 0.84, jitter: 0.04},
      spitter_windup: {key: 'sfx_spitter_gurgle', defaultGain: 0.88, jitter: 0.04},
      acid_splash: {key: 'sfx_acid_splat', defaultGain: 0.86, jitter: 0.04},
      riot_step: {key: 'sfx_riothusk_march', defaultGain: 0.8, jitter: 0.04},
      riot_telegraph: {key: 'sfx_riothusk_bash', defaultGain: 0.9, jitter: 0.04},
      riot_slam: {key: 'sfx_riothusk_bash', defaultGain: 0.94, jitter: 0.04},
      enemy_claw_swipe: {key: 'sfx_enemy_claw_swipe', defaultGain: 0.88, jitter: 0.04},
      enemy_bite_grab: {key: 'sfx_enemy_bite_grab', defaultGain: 0.92, jitter: 0.04},
      hit_flesh_light: {key: 'sfx_hit_flesh_light', defaultGain: 0.88, jitter: 0.04},
      hit_flesh_heavy: {key: 'sfx_hit_flesh_heavy', defaultGain: 0.92, jitter: 0.04},
      enemy_stagger: {key: 'sfx_enemy_stagger', defaultGain: 0.92, jitter: 0.04},
      grab_escape: {key: 'sfx_grab_escape', defaultGain: 0.92, jitter: 0.04},
    };
    const mappedBuffered = spatialBufferedMap[soundId];
    if (
      mappedBuffered &&
      audioBank.playSpatialSfx(mappedBuffered.key, {
        sourceX,
        sourceY,
        listenerX,
        listenerY,
        gain: options?.gain ?? mappedBuffered.defaultGain,
        maxDistance: options?.maxDistance,
        minGain: options?.minGain,
        occluded: options?.occluded,
        pitchScale:
          options?.pitchScale ??
          (soundId === 'husk_windup'
            ? 1.07
            : soundId === 'boss_goliath_roar'
              ? 0.93
              : 1.0),
        rateJitter: mappedBuffered.jitter,
      })
    ) {
      return;
    }

    const dx = Number.isFinite(sourceX - listenerX) ? sourceX - listenerX : 0;
    const dy = Number.isFinite(sourceY - listenerY) ? sourceY - listenerY : 0;
    const dist = Math.hypot(dx, dy);
    const maxDist = Math.max(80, options?.maxDistance ?? 480);

    if (dist > maxDist * 1.25 && !(options?.minGain && options.minGain > 0)) {
      return;
    }

    const normDist = Math.min(1, Math.max(0, dist / maxDist));
    const distAtten = Math.max(
      options?.minGain ?? 0,
      Math.pow(1 - normDist, 1.45),
    );
    if (distAtten <= 0.004) return;

    const panValue = Math.max(-0.88, Math.min(0.88, dx / 420));

    // Occlusion lowpass sweeps down toward 900 Hz for distant/off-screen threats
    const occFactor = options?.occluded ? Math.max(normDist, 0.78) : normDist;
    const cutoffHz = 900 + (15000 - 900) * Math.pow(1 - occFactor, 2.2);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(cutoffHz, now);
    lowpass.Q.value = 0.7;

    const spatialGain = ctx.createGain();
    const userGain = options?.gain ?? 1.0;
    spatialGain.gain.setValueAtTime(
      Math.max(0.001, distAtten * userGain),
      now,
    );

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(panValue, now);
      lowpass.connect(spatialGain);
      spatialGain.connect(panner);
      panner.connect(out);
    } else {
      lowpass.connect(spatialGain);
      spatialGain.connect(out);
    }

    const {white, pink, fuzz} = this.ensureBuffers(ctx);
    const v = this.vary(0.06) * (options?.pitchScale ?? 1.0);

    switch (soundId) {
      case 'ricochet': {
        // Sharp metallic zwing (2.2 kHz -> 900 Hz FM chirp)
        const carrier = ctx.createOscillator();
        const mod = ctx.createOscillator();
        const modGain = ctx.createGain();
        const g = ctx.createGain();

        carrier.type = 'sine';
        carrier.frequency.setValueAtTime(2200 * v, now);
        carrier.frequency.exponentialRampToValueAtTime(900 * v, now + 0.14);

        mod.type = 'sine';
        mod.frequency.setValueAtTime(340 * v, now);
        modGain.gain.setValueAtTime(620, now);
        modGain.gain.exponentialRampToValueAtTime(40, now + 0.14);

        g.gain.setValueAtTime(0.11, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

        mod.connect(modGain);
        modGain.connect(carrier.frequency);
        carrier.connect(g);
        g.connect(lowpass);

        mod.start(now);
        carrier.start(now);
        mod.stop(now + 0.16);
        carrier.stop(now + 0.16);

        this.scheduleFilteredNoise(ctx, lowpass, white, now, {
          dur: 0.032,
          gain: 0.065,
          filterType: 'bandpass',
          freq: 3600 * v,
          q: 2.2,
          attack: 0.001,
        });
        break;
      }

      case 'glass_shatter': {
        // Layered high-frequency glass shatter transients (4 kHz - 8 kHz)
        this.scheduleFilteredNoise(ctx, lowpass, white, now, {
          dur: 0.2,
          gain: 0.19,
          filterType: 'bandpass',
          freq: 6200 * v,
          freqTo: 3900 * v,
          q: 1.1,
          attack: 0.002,
        });
        const shards = [4180, 5240, 6120, 7450, 4820, 6890];
        shards.forEach((f, idx) => {
          this.scheduleOsc(ctx, lowpass, now + idx * 0.019, {
            type: 'sine',
            freq: f * v,
            freqTo: f * 0.84 * v,
            dur: 0.11,
            gain: 0.055,
          });
        });
        // Floor bottle neck clink bounce
        this.scheduleOsc(ctx, lowpass, now + 0.11, {
          type: 'triangle',
          freq: 1480 * v,
          freqTo: 760 * v,
          dur: 0.048,
          gain: 0.065,
        });
        break;
      }

      case 'lure_panel': {
        if (options?.panelKind === 'steam_valve') {
          this.scheduleOsc(ctx, lowpass, now, {
            type: 'triangle',
            freq: 540 * v,
            freqTo: 220 * v,
            dur: 0.14,
            gain: 0.13,
          });
          this.scheduleFilteredNoise(ctx, lowpass, white, now + 0.02, {
            dur: 0.56,
            gain: 0.21,
            filterType: 'bandpass',
            freq: 4200 * v,
            freqTo: 1450 * v,
            q: 1.0,
          });
        } else {
          [0, 0.16, 0.32].forEach((dt) => {
            this.scheduleOsc(ctx, lowpass, now + dt, {
              type: 'sawtooth',
              freq: 680 * v,
              freqTo: 640 * v,
              dur: 0.12,
              gain: 0.12,
            });
            this.scheduleOsc(ctx, lowpass, now + dt, {
              type: 'square',
              freq: 340 * v,
              dur: 0.12,
              gain: 0.07,
            });
          });
        }
        break;
      }

      case 'explosion_frag': {
        this.scheduleOsc(ctx, lowpass, now, {
          type: 'sine',
          freq: 145 * v,
          freqTo: 22 * v,
          dur: 0.42,
          gain: 0.34,
        });
        this.scheduleFilteredNoise(ctx, lowpass, white, now, {
          dur: 0.4,
          gain: 0.28,
          filterType: 'lowpass',
          freq: 3800 * v,
          freqTo: 95 * v,
        });
        break;
      }

      case 'explosion_flash': {
        this.scheduleFilteredNoise(ctx, lowpass, white, now, {
          dur: 0.26,
          gain: 0.24,
          filterType: 'bandpass',
          freq: 4400 * v,
          freqTo: 1100 * v,
          q: 0.9,
        });
        this.scheduleOsc(ctx, lowpass, now, {
          type: 'sine',
          freq: 2480 * v,
          freqTo: 1960 * v,
          dur: 0.42,
          gain: 0.085,
        });
        break;
      }

      case 'explosion_stun': {
        this.scheduleFilteredNoise(ctx, lowpass, white, now, {
          dur: 0.16,
          gain: 0.18,
          filterType: 'bandpass',
          freq: 3200 * v,
          q: 2.0,
        });
        this.scheduleOsc(ctx, lowpass, now, {
          type: 'sawtooth',
          freq: 980 * v,
          freqTo: 240 * v,
          dur: 0.18,
          gain: 0.12,
        });
        this.scheduleOsc(ctx, lowpass, now + 0.03, {
          type: 'square',
          freq: 145 * v,
          freqTo: 112 * v,
          dur: 0.22,
          gain: 0.11,
        });
        break;
      }

      case 'acid_splash': {
        // Sizzling acid splash on floor impact
        this.scheduleFilteredNoise(ctx, lowpass, white, now, {
          dur: 0.28,
          gain: 0.15,
          filterType: 'bandpass',
          freq: 4800 * v,
          freqTo: 1450 * v,
          q: 1.3,
          attack: 0.004,
        });
        for (let i = 0; i < 4; i++) {
          this.scheduleOsc(ctx, lowpass, now + i * 0.055, {
            type: 'sine',
            freq: (520 + (i % 2) * 210) * v,
            freqTo: 260 * v,
            dur: 0.06,
            gain: 0.055,
          });
        }
        break;
      }

      case 'husk_aggro':
      case 'husk_windup':
      case 'husk_rasp': {
        // Bio-Husk / Shambler: Raspy low-mid throat rasp (140 Hz sawtooth through dual formant bandpass filters)
        const dur =
          soundId === 'husk_windup'
            ? 0.36
            : soundId === 'husk_aggro'
              ? 0.32
              : 0.28;
        const baseFreq = soundId === 'husk_windup' ? 148 * v : 140 * v;
        const endFreq = soundId === 'husk_windup' ? 96 * v : 112 * v;
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);

        const f1 = ctx.createBiquadFilter();
        f1.type = 'bandpass';
        f1.frequency.setValueAtTime(420 * v, now);
        f1.frequency.linearRampToValueAtTime(
          soundId === 'husk_windup' ? 560 * v : 360 * v,
          now + dur,
        );
        f1.Q.value = 4.2;

        const f2 = ctx.createBiquadFilter();
        f2.type = 'bandpass';
        f2.frequency.setValueAtTime(1120 * v, now);
        f2.frequency.linearRampToValueAtTime(880 * v, now + dur);
        f2.Q.value = 4.8;

        const fg1 = ctx.createGain();
        const fg2 = ctx.createGain();
        const peak = soundId === 'husk_rasp' ? 0.085 : 0.145;
        fg1.gain.setValueAtTime(0.001, now);
        fg1.gain.linearRampToValueAtTime(peak, now + 0.035);
        fg1.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        fg2.gain.setValueAtTime(0.001, now);
        fg2.gain.linearRampToValueAtTime(peak * 0.72, now + 0.04);
        fg2.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        osc.connect(f1);
        osc.connect(f2);
        f1.connect(fg1);
        f2.connect(fg2);
        fg1.connect(lowpass);
        fg2.connect(lowpass);

        osc.start(now);
        osc.stop(now + dur + 0.03);

        this.scheduleFilteredNoise(ctx, lowpass, pink, now, {
          dur: dur * 0.9,
          gain: soundId === 'husk_rasp' ? 0.055 : 0.095,
          filterType: 'bandpass',
          freq: 760 * v,
          freqTo: 310 * v,
          q: 2.0,
        });
        break;
      }

      case 'riot_telegraph': {
        // Armored Husk: Heavy iron-boot scrape + guttural grunt during 650ms Bull-Charge floor-lane telegraph
        // Iron-boot metallic floor scrape
        this.scheduleFilteredNoise(ctx, lowpass, white, now, {
          dur: 0.24,
          gain: 0.11,
          filterType: 'bandpass',
          freq: 1050 * v,
          freqTo: 2450 * v,
          q: 2.8,
          attack: 0.02,
        });
        this.scheduleFilteredNoise(ctx, lowpass, white, now + 0.26, {
          dur: 0.22,
          gain: 0.12,
          filterType: 'bandpass',
          freq: 1200 * v,
          freqTo: 2700 * v,
          q: 2.8,
          attack: 0.02,
        });
        // Guttural low armored grunt
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(88 * v, now + 0.06);
        osc.frequency.exponentialRampToValueAtTime(54 * v, now + 0.56);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(340 * v, now + 0.06);
        bp.frequency.linearRampToValueAtTime(220 * v, now + 0.56);
        bp.Q.value = 3.5;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now + 0.06);
        g.gain.linearRampToValueAtTime(0.18, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
        osc.connect(bp);
        bp.connect(g);
        g.connect(lowpass);
        osc.start(now + 0.06);
        osc.stop(now + 0.6);
        break;
      }

      case 'riot_step': {
        this.scheduleOsc(ctx, lowpass, now, {
          type: 'triangle',
          freq: 105 * v,
          freqTo: 36 * v,
          dur: 0.11,
          gain: 0.14,
        });
        this.scheduleFilteredNoise(ctx, lowpass, white, now, {
          dur: 0.07,
          gain: 0.065,
          filterType: 'bandpass',
          freq: 1420 * v,
          q: 2.4,
        });
        break;
      }

      case 'riot_slam': {
        this.scheduleOsc(ctx, lowpass, now, {
          type: 'sine',
          freq: 145 * v,
          freqTo: 28 * v,
          dur: 0.24,
          gain: 0.24,
        });
        this.scheduleFilteredNoise(ctx, lowpass, white, now, {
          dur: 0.18,
          gain: 0.17,
          filterType: 'bandpass',
          freq: 1850 * v,
          freqTo: 420 * v,
          q: 1.4,
        });
        break;
      }

      case 'spitter_windup': {
        // Acid Spitter: Wet bubbling throat inflation (600 Hz modulated noise) on wind-up
        const src = ctx.createBufferSource();
        src.buffer = pink;
        src.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(600 * v, now);
        bp.frequency.linearRampToValueAtTime(840 * v, now + 0.44);
        bp.Q.value = 3.6;

        // LFO modulating bandpass frequency & bubble amplitude
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(16, now);
        lfoGain.gain.setValueAtTime(210, now);
        lfo.connect(lfoGain);
        lfoGain.connect(bp.frequency);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.16, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);

        src.connect(bp);
        bp.connect(g);
        g.connect(lowpass);

        lfo.start(now);
        src.start(now);
        lfo.stop(now + 0.48);
        src.stop(now + 0.48);

        // Wet glottal bubble pops
        for (let i = 0; i < 4; i++) {
          this.scheduleOsc(ctx, lowpass, now + 0.05 + i * 0.09, {
            type: 'sine',
            freq: (360 + i * 65) * v,
            freqTo: (680 + i * 90) * v,
            dur: 0.055,
            gain: 0.065,
          });
        }
        break;
      }

      case 'crawler_chitter': {
        // Blind Crawler: Rapid wet chittering clicks (1.8 kHz impulse train)
        const count = 4;
        for (let i = 0; i < count; i++) {
          const dt = i * 0.042;
          const f = (1760 + (i % 3) * 140) * v;
          this.scheduleFilteredNoise(ctx, lowpass, white, now + dt, {
            dur: 0.016,
            gain: 0.085,
            filterType: 'bandpass',
            freq: f,
            q: 4.5,
            attack: 0.001,
          });
          this.scheduleOsc(ctx, lowpass, now + dt, {
            type: 'square',
            freq: f,
            freqTo: 720 * v,
            dur: 0.02,
            gain: 0.048,
          });
        }
        break;
      }

      case 'crawler_pounce': {
        // Urgent rapid chitter impulse train + screech
        for (let i = 0; i < 5; i++) {
          const dt = i * 0.032;
          const f = (1820 + i * 110) * v;
          this.scheduleFilteredNoise(ctx, lowpass, white, now + dt, {
            dur: 0.018,
            gain: 0.095,
            filterType: 'bandpass',
            freq: f,
            q: 4.2,
            attack: 0.001,
          });
        }
        this.scheduleOsc(ctx, lowpass, now + 0.03, {
          type: 'sawtooth',
          freq: 780 * v,
          freqTo: 1560 * v,
          dur: 0.16,
          gain: 0.105,
        });
        break;
      }

      case 'warden_roar': {
        // Bio-Warden / Apex Bio-Warden: Sub-bass chest roar (55 Hz distorted sawtooth)
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(55 * v, now);
        osc.frequency.exponentialRampToValueAtTime(36 * v, now + 0.65);

        const shaper = ctx.createWaveShaper();
        shaper.curve = fuzz;
        shaper.oversample = '2x';

        const chestFilter = ctx.createBiquadFilter();
        chestFilter.type = 'lowpass';
        chestFilter.frequency.setValueAtTime(380 * v, now);
        chestFilter.frequency.exponentialRampToValueAtTime(140 * v, now + 0.65);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.24, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);

        osc.connect(shaper);
        shaper.connect(chestFilter);
        chestFilter.connect(g);
        g.connect(lowpass);
        osc.start(now);
        osc.stop(now + 0.7);

        this.scheduleOsc(ctx, lowpass, now, {
          type: 'sine',
          freq: 48 * v,
          freqTo: 24 * v,
          dur: 0.65,
          gain: 0.26,
        });
        this.scheduleFilteredNoise(ctx, lowpass, pink, now + 0.02, {
          dur: 0.54,
          gain: 0.14,
          filterType: 'lowpass',
          freq: 820 * v,
          freqTo: 120 * v,
        });
        break;
      }

      case 'warden_stomp': {
        // Heavy stomps with subtle floor rumble
        this.scheduleOsc(ctx, lowpass, now, {
          type: 'sine',
          freq: 76 * v,
          freqTo: 22 * v,
          dur: 0.28,
          gain: 0.28,
        });
        this.scheduleOsc(ctx, lowpass, now, {
          type: 'triangle',
          freq: 48 * v,
          freqTo: 26 * v,
          dur: 0.34,
          gain: 0.16,
        });
        this.scheduleFilteredNoise(ctx, lowpass, pink, now, {
          dur: 0.18,
          gain: 0.12,
          filterType: 'lowpass',
          freq: 460 * v,
          freqTo: 80 * v,
        });
        break;
      }

      case 'warden_collar_arc': {
        // High-voltage electric arc crackles (3 kHz buzz) whenever neck neural collar fires or staggers
        this.scheduleFilteredNoise(ctx, lowpass, white, now, {
          dur: 0.24,
          gain: 0.17,
          filterType: 'bandpass',
          freq: 3000 * v,
          freqTo: 2400 * v,
          q: 3.0,
          attack: 0.002,
        });
        this.scheduleOsc(ctx, lowpass, now, {
          type: 'sawtooth',
          freq: 120 * v,
          freqTo: 110 * v,
          dur: 0.24,
          gain: 0.11,
        });
        [0, 0.06, 0.14].forEach((dt, idx) => {
          this.scheduleOsc(ctx, lowpass, now + dt, {
            type: 'square',
            freq: (3100 - idx * 320) * v,
            freqTo: 1200 * v,
            dur: 0.045,
            gain: 0.075,
          });
        });
        break;
      }

      case 'boss_goliath_roar': {
        this.scheduleOsc(ctx, lowpass, now, {
          type: 'sawtooth',
          freq: 72 * v,
          freqTo: 32 * v,
          dur: 0.58,
          gain: 0.22,
        });
        this.scheduleFilteredNoise(ctx, lowpass, pink, now, {
          dur: 0.52,
          gain: 0.16,
          filterType: 'lowpass',
          freq: 1100 * v,
          freqTo: 120 * v,
        });
        break;
      }

      case 'boss_goliath_slam': {
        this.scheduleOsc(ctx, lowpass, now, {
          type: 'sine',
          freq: 92 * v,
          freqTo: 20 * v,
          dur: 0.36,
          gain: 0.32,
        });
        this.scheduleFilteredNoise(ctx, lowpass, white, now, {
          dur: 0.24,
          gain: 0.18,
          filterType: 'lowpass',
          freq: 1400 * v,
          freqTo: 90 * v,
        });
        break;
      }

      case 'boss_hydra_lash': {
        this.scheduleFilteredNoise(ctx, lowpass, pink, now, {
          dur: 0.18,
          gain: 0.16,
          filterType: 'bandpass',
          freq: 1400 * v,
          freqTo: 380 * v,
          q: 1.5,
        });
        this.scheduleOsc(ctx, lowpass, now, {
          type: 'sawtooth',
          freq: 310 * v,
          freqTo: 82 * v,
          dur: 0.19,
          gain: 0.14,
        });
        break;
      }

      case 'ally_pistol_9mm': {
        this.scheduleFilteredNoise(ctx, lowpass, white, now, {
          dur: 0.14,
          gain: 0.17,
          filterType: 'lowpass',
          freq: 4800 * v,
          freqTo: 780 * v,
        });
        this.scheduleOsc(ctx, lowpass, now, {
          type: 'triangle',
          freq: 145 * v,
          freqTo: 46 * v,
          dur: 0.1,
          gain: 0.16,
        });
        break;
      }

      case 'ally_shotgun': {
        this.scheduleFilteredNoise(ctx, lowpass, white, now, {
          dur: 0.2,
          gain: 0.22,
          filterType: 'lowpass',
          freq: 4000 * v,
          freqTo: 180 * v,
        });
        this.scheduleOsc(ctx, lowpass, now, {
          type: 'sine',
          freq: 78 * v,
          freqTo: 26 * v,
          dur: 0.24,
          gain: 0.24,
        });
        break;
      }

      case 'ally_revolver_38': {
        this.scheduleOsc(ctx, lowpass, now, {
          type: 'sine',
          freq: 150 * v,
          freqTo: 32 * v,
          dur: 0.2,
          gain: 0.2,
        });
        this.scheduleFilteredNoise(ctx, lowpass, white, now, {
          dur: 0.13,
          gain: 0.16,
          filterType: 'lowpass',
          freq: 3200 * v,
          freqTo: 340 * v,
        });
        this.scheduleOsc(ctx, lowpass, now + 0.05, {
          type: 'sine',
          freq: 760 * v,
          freqTo: 690 * v,
          dur: 0.22,
          gain: 0.04,
        });
        break;
      }
    }
  }

  /**
   * Pre-rendered Shock-Wire Snare Snap (`SFX_SNARE_SNAP`):
   * mechanical steel clamp slam + wire whip + 60Hz/120Hz HV stun discharge.
   */
  public playShockSnareSnap(
    sourceX?: number,
    sourceY?: number,
    listenerX?: number,
    listenerY?: number,
  ): void {
    if (this.paused) return;
    audioBank.playSfx('SFX_SNARE_SNAP', {
      rateJitter: 0.03,
      gain: 0.92,
      sourceX,
      sourceY,
      listenerX,
      listenerY,
      maxDistance: 580,
    });
  }
}

export const foleyEngine = new FoleyEngineService();
