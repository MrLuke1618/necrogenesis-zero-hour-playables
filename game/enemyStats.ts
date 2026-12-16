import {DifficultyId, getDifficultySpec} from './difficulty';
import {EnemyVariantId, VatsLimbZone} from './types';
import {WeaponDamageClass} from './weaponStats';

export type EnemyVariant =
  | 'husk'
  | 'blind_crawler'
  | 'acid_spitter'
  | 'armored_riot_husk'
  | 'bio_warden';

export interface EnemyArchetypeStat {
  label: string;
  baseHp: number;
  armorMitigationNote: string;
}

export const ENEMY_ARCHETYPE_STATS: Record<EnemyVariant, EnemyArchetypeStat> = {
  husk: {
    label: 'Infected Crawler / Personnel',
    baseHp: 145,
    armorMitigationNote:
      'Unarmored necrotic tissue; vulnerable to 9mm, blades, and high-voltage shock, slightly resistant to cryo dispersion.',
  },
  blind_crawler: {
    label: 'Specimen Stalker',
    baseHp: 185,
    armorMitigationNote:
      'Hyper-agile blind acoustic hunter; vulnerable to close-quarters buckshot and cryo freeze, resistant to light 9mm grazing fire.',
  },
  acid_spitter: {
    label: 'Corrosive Acid Spitter',
    baseHp: 220,
    armorMitigationNote:
      'Pressurized acid-sac morphology; weak to heavy .38 AP and cryo freeze, resistant to melee shock/blade splashback and scattershot.',
  },
  armored_riot_husk: {
    label: 'Armored Husk / Riot Specimen',
    baseHp: 280,
    armorMitigationNote:
      'Heavy torso ballistic shield deflects light 9mm, buckshot, and blades unless aiming at HEAD/LEGS or using AP, Cryo, Plasma, or Explosives.',
  },
  bio_warden: {
    label: 'Apex Bio-Warden',
    baseHp: 520,
    armorMitigationNote:
      'Dense regenerated carapace heavily resists light 9mm, buckshot, and standard blades; vulnerable to Cryo, Explosives, Heavy Ordnance, and Plasma.',
  },
};

export function normalizeEnemyArchetypeVariant(
  variant: EnemyVariant | EnemyVariantId | undefined,
  isBossArchetype?: boolean,
): EnemyVariant {
  if (
    isBossArchetype ||
    variant === 'boss_goliath' ||
    variant === 'boss_hydra' ||
    variant === 'boss_apex_warden' ||
    variant === 'bio_warden'
  ) {
    return 'bio_warden';
  }
  if (
    variant === 'blind_crawler' ||
    variant === 'acid_spitter' ||
    variant === 'armored_riot_husk'
  ) {
    return variant;
  }
  return 'husk';
}

export function computeEnemyMaxHp(
  variant: EnemyVariant | EnemyVariantId,
  difficulty: DifficultyId = 'standard',
): number {
  const resolved = normalizeEnemyArchetypeVariant(variant);
  const baseHp = ENEMY_ARCHETYPE_STATS[resolved].baseHp;
  return Math.round(baseHp * getDifficultySpec(difficulty).enemyHpMult);
}

export const RESISTANCE_MATRIX: Record<
  EnemyVariant,
  Partial<Record<WeaponDamageClass, number>>
> = {
  husk: {
    LIGHT_9MM: 1.15,
    MELEE_BLADE: 1.25,
    MELEE_SHOCK: 1.3,
    CRYO_ENERGY: 0.75,
  },
  blind_crawler: {
    BUCKSHOT: 1.3,
    CRYO_ENERGY: 1.2,
    LIGHT_9MM: 0.8,
  },
  acid_spitter: {
    HEAVY_38_AP: 1.3,
    CRYO_ENERGY: 1.25,
    BUCKSHOT: 0.85,
    MELEE_BLADE: 0.8,
    MELEE_SHOCK: 0.7,
  },
  armored_riot_husk: {
    HEAVY_38_AP: 1.35,
    CRYO_ENERGY: 1.35,
    MELEE_PLASMA: 1.3,
    EXPLOSIVE: 1.5,
    HEAVY_ORDNANCE: 1.5,
    LIGHT_9MM: 0.55,
    BUCKSHOT: 0.65,
    MELEE_BLADE: 0.6,
  },
  bio_warden: {
    CRYO_ENERGY: 1.3,
    CRYO_HEAVY: 1.3,
    CRYO_EXPLOSIVE: 1.3,
    EXPLOSIVE: 1.4,
    HEAVY_ORDNANCE: 1.4,
    MELEE_PLASMA: 1.25,
    LIGHT_9MM: 0.5,
    BUCKSHOT: 0.75,
    MELEE_BLADE: 0.65,
  },
};

export interface DamageResistanceResult {
  multiplier: number;
  classMult: number;
  bypassedArmor: boolean;
  feedbackKind: 'WEAKNESS' | 'RESIST' | 'NEUTRAL';
}

export function computeDamageResistanceMultiplier(params: {
  variant: EnemyVariant | EnemyVariantId;
  damageClass: WeaponDamageClass;
  limbZone?: VatsLimbZone | null;
  isStunned?: boolean;
  isChilledOrFrozen?: boolean;
  isBossArchetype?: boolean;
  shatterMult?: number;
}): DamageResistanceResult {
  const {
    variant,
    damageClass,
    limbZone,
    isStunned = false,
    isChilledOrFrozen = false,
    isBossArchetype = false,
    shatterMult,
  } = params;

  const effectiveVariant = normalizeEnemyArchetypeVariant(
    variant,
    isBossArchetype,
  );
  let classMult = RESISTANCE_MATRIX[effectiveVariant][damageClass] ?? 1.0;
  let bypassedArmor = false;

  if (
    effectiveVariant === 'armored_riot_husk' &&
    (damageClass === 'LIGHT_9MM' ||
      damageClass === 'BUCKSHOT' ||
      damageClass === 'MELEE_BLADE') &&
    (limbZone === 'HEAD' || limbZone === 'LEGS')
  ) {
    classMult = 1.0;
    bypassedArmor = true;
  }

  let multiplier = classMult;
  if (isStunned) {
    multiplier *= 1.25;
  }
  if (isChilledOrFrozen && shatterMult && shatterMult > 1) {
    multiplier *= shatterMult;
  }

  const feedbackKind: 'WEAKNESS' | 'RESIST' | 'NEUTRAL' =
    classMult >= 1.15 || isStunned
      ? 'WEAKNESS'
      : classMult <= 0.85
        ? 'RESIST'
        : 'NEUTRAL';

  return {
    multiplier,
    classMult,
    bypassedArmor,
    feedbackKind,
  };
}
