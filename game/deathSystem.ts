import {sanitizeDialogueAndHudText} from '../constants';
import {getLocaleNarrativePack} from './i18n/narrativeRegistry';
import {localizationDirector} from './localizationDirector';
import {
  DamageSourceInfo,
  DeathBossSubtype,
  DeathCauseType,
  DeathRecord,
  Defeat1Variant,
  EnemyVariantId,
  HazardSourceId,
  RoomId,
} from './types';

export interface DeathCauseRegistryEntry {
  type: DeathCauseType;
  defaultHazardSource: HazardSourceId;
  defaultLabel: string;
  finisherAudioDelayMs: number;
  shatterAudioDelayMs: number | null;
  stampRevealMs: number;
}

/**
 * Modular Death Cause Registry supporting all enemy & boss defeat sequences cleanly.
 */
export const DEFEAT_1_DURATION_SEC = 2.8;

export function resolveDefeat1Variant(
  source: DamageSourceInfo,
  roomId?: RoomId,
): Defeat1Variant {
  const haz = source.lastHazardSource;
  if (
    haz === 'BIO_WARDEN' ||
    haz === 'APEX_BIO_WARDEN' ||
    source.deathCauseType === 'bio_warden' ||
    source.bossSubtype === 'subject_04_goliath' ||
    source.bossSubtype === 'apex_bio_warden'
  ) {
    return 'defeat_1c_warden_slam';
  }
  if (
    haz === 'SPITTER_ACID' ||
    source.deathCauseType === 'acid_spitter' ||
    source.bossSubtype === 'botanical_hydra' ||
    roomId === 'b2_cryolab' ||
    roomId === 'b2_cryo_vault' ||
    roomId === 'b2_ventilation_bay'
  ) {
    return 'defeat_1b_acid_cryo';
  }
  return 'defeat_1a_swarm';
}

export const DEATH_CAUSE_REGISTRY: Record<
  DeathCauseType,
  DeathCauseRegistryEntry
> = {
  bio_husk: {
    type: 'bio_husk',
    defaultHazardSource: 'HUSK',
    defaultLabel: 'BIO HUSK • SWARM OVERRUN',
    finisherAudioDelayMs: 120,
    shatterAudioDelayMs: 1180,
    stampRevealMs: 550,
  },
  blind_crawler: {
    type: 'blind_crawler',
    defaultHazardSource: 'BLIND_CRAWLER',
    defaultLabel: 'BLIND CRAWLER • JUGULAR AMBUSH',
    finisherAudioDelayMs: 140,
    shatterAudioDelayMs: 1260,
    stampRevealMs: 550,
  },
  acid_spitter: {
    type: 'acid_spitter',
    defaultHazardSource: 'SPITTER_ACID',
    defaultLabel: 'LETHAL BIO TOXIN EXPOSURE',
    finisherAudioDelayMs: 120,
    shatterAudioDelayMs: null,
    stampRevealMs: 550,
  },
  armored_riot_husk: {
    type: 'armored_riot_husk',
    defaultHazardSource: 'ARMORED_HUSK',
    defaultLabel: 'ARMORED RIOT HUSK • BLUNT TRAUMA',
    finisherAudioDelayMs: 140,
    shatterAudioDelayMs: 1020,
    stampRevealMs: 550,
  },
  bio_warden: {
    type: 'bio_warden',
    defaultHazardSource: 'BIO_WARDEN',
    defaultLabel: 'BIO WARDEN • CRUSH IMPACT',
    finisherAudioDelayMs: 150,
    shatterAudioDelayMs: 1240,
    stampRevealMs: 550,
  },
  boss: {
    type: 'boss',
    defaultHazardSource: 'APEX_BIO_WARDEN',
    defaultLabel: 'SUBJECT 04: THE GOLIATH',
    finisherAudioDelayMs: 120,
    shatterAudioDelayMs: 980,
    stampRevealMs: 550,
  },
};

/**
 * Resolves any active enemy or boss entity into a typed DamageSourceInfo
 * with exact `lastHazardSource` tracking.
 */
export function resolveEnemyDamageSource(entity: {
  id: string;
  variant?: EnemyVariantId | string;
  isAmbushVariant?: boolean;
}): DamageSourceInfo {
  const v = (entity.variant ?? '').toLowerCase();
  const id = (entity.id ?? '').toLowerCase();

  if (v === 'boss_hydra' || id.includes('hydra')) {
    return {
      deathCauseType: 'boss',
      lastHazardSource: 'SPITTER_ACID',
      causeOfDeathLabel: 'THE BOTANICAL HYDRA • CORROSIVE APEX',
      bossSubtype: 'botanical_hydra',
      sourceId: entity.id,
    };
  }

  if (v === 'boss_apex_warden' || id.includes('apex')) {
    return {
      deathCauseType: 'boss',
      lastHazardSource: 'APEX_BIO_WARDEN',
      causeOfDeathLabel: 'APEX BIO WARDEN • OVERDRIVE SEVERANCE',
      bossSubtype: 'apex_bio_warden',
      sourceId: entity.id,
    };
  }

  if (
    v === 'boss_goliath' ||
    v === 'boss' ||
    id.includes('goliath') ||
    id.includes('subject_04') ||
    id.includes('subject04') ||
    id.includes('boss')
  ) {
    const subtype: DeathBossSubtype = 'subject_04_goliath';
    return {
      deathCauseType: 'boss',
      lastHazardSource: 'BIO_WARDEN',
      causeOfDeathLabel: 'SUBJECT 04: THE GOLIATH',
      bossSubtype: subtype,
      sourceId: entity.id,
    };
  }

  if (
    v === 'bio_warden' ||
    id.includes('bio_warden') ||
    id.includes('biowarden') ||
    id.includes('warden') ||
    id.includes('stalker')
  ) {
    return {
      deathCauseType: 'bio_warden',
      lastHazardSource: 'BIO_WARDEN',
      causeOfDeathLabel: 'BIO WARDEN • CRUSH IMPACT',
      sourceId: entity.id,
    };
  }

  if (
    v === 'armored_riot_husk' ||
    id.includes('riot') ||
    id.includes('armored')
  ) {
    return {
      deathCauseType: 'armored_riot_husk',
      lastHazardSource: 'ARMORED_HUSK',
      causeOfDeathLabel: 'ARMORED RIOT HUSK • BLUNT TRAUMA',
      sourceId: entity.id,
    };
  }

  if (
    v === 'blind_crawler' ||
    id.includes('crawler') ||
    id.includes('licker')
  ) {
    return {
      deathCauseType: 'blind_crawler',
      lastHazardSource: 'BLIND_CRAWLER',
      causeOfDeathLabel: 'BLIND CRAWLER • JUGULAR AMBUSH',
      sourceId: entity.id,
    };
  }

  if (v === 'acid_spitter' || id.includes('spit')) {
    return {
      deathCauseType: 'acid_spitter',
      lastHazardSource: 'SPITTER_ACID',
      causeOfDeathLabel: 'LETHAL BIO TOXIN EXPOSURE',
      sourceId: entity.id,
    };
  }

  return {
    deathCauseType: 'bio_husk',
    lastHazardSource: 'HUSK',
    causeOfDeathLabel: entity.isAmbushVariant
      ? 'AMBUSH BIO HUSK • SWARM OVERRUN'
      : 'BIO HUSK • SWARM OVERRUN',
    sourceId: entity.id,
  };
}

/**
 * Resolves environmental hazards, projectiles, poison/acid DoT, toxic drain, infection ticks, or boss traps.
 */
export function resolveHazardDamageSource(
  hazardId:
    | 'acid_projectile'
    | 'acid_pool'
    | 'acid_dot'
    | 'bio_infection'
    | 'self_destruct'
    | 'zero_hour_sterilization'
    | DeathCauseType
    | string,
): DamageSourceInfo {
  switch (hazardId) {
    case 'acid_projectile':
      return {
        deathCauseType: 'acid_spitter',
        lastHazardSource: 'SPITTER_ACID',
        causeOfDeathLabel: 'ACID SPITTER • CORROSIVE BILE ARC',
        sourceId: 'acid_projectile',
      };
    case 'acid_pool':
    case 'acid_dot':
      return {
        deathCauseType: 'acid_spitter',
        lastHazardSource: 'SPITTER_ACID',
        causeOfDeathLabel: 'LETHAL BIO TOXIN EXPOSURE',
        sourceId: hazardId,
      };
    case 'bio_infection':
      return {
        deathCauseType: 'bio_husk',
        lastHazardSource: 'HUSK',
        causeOfDeathLabel: 'LETHAL BIO TOXIN EXPOSURE',
        sourceId: 'bio_infection',
      };
    case 'self_destruct':
      return {
        deathCauseType: 'boss',
        lastHazardSource: 'APEX_BIO_WARDEN',
        causeOfDeathLabel: 'THE CRADLE THERMITE SELF DESTRUCT',
        bossSubtype: 'apex_bio_warden',
        sourceId: 'self_destruct',
      };
    case 'zero_hour_sterilization':
      return {
        deathCauseType: 'boss',
        lastHazardSource: 'ZERO_HOUR',
        causeOfDeathLabel:
          'BAD ENDING C • 00:00:00 ZERO HOUR THERMAL STERILIZATION',
        bossSubtype: 'zero_hour_sterilization',
        sourceId: 'zero_hour_sterilization',
      };
    case 'bio_husk':
    case 'blind_crawler':
    case 'acid_spitter':
    case 'armored_riot_husk':
    case 'bio_warden':
    case 'boss':
      return {
        deathCauseType: hazardId,
        lastHazardSource: DEATH_CAUSE_REGISTRY[hazardId].defaultHazardSource,
        causeOfDeathLabel: DEATH_CAUSE_REGISTRY[hazardId].defaultLabel,
        bossSubtype:
          hazardId === 'boss' ? 'subject_04_goliath' : undefined,
        sourceId: hazardId,
      };
    default:
      return resolveEnemyDamageSource({id: hazardId});
  }
}

export function formatHazardSourceBadge(hazard: HazardSourceId): string {
  switch (hazard) {
    case 'HUSK':
      return 'BIO HUSK SWARM';
    case 'ARMORED_HUSK':
      return 'ARMORED RIOT HUSK';
    case 'SPITTER_ACID':
      return 'CORROSIVE ACID SPITTER';
    case 'BLIND_CRAWLER':
      return 'BLIND CRAWLER STALKER';
    case 'BIO_WARDEN':
      return 'THE BIO WARDEN';
    case 'APEX_BIO_WARDEN':
      return 'APEX BIO WARDEN';
    case 'ZERO_HOUR':
      return '00:00:00 ZERO HOUR PURGE';
  }
}

/**
 * Builds the dynamic anti-robotic post-mortem radio transmission voiced via VoiceDirector
 * and displayed in the dedicated Bottom Subtitle Bar.
 */
export function buildFinalDeathTransmission(record: DeathRecord): {
  speaker: 'HALE' | 'FACILITY_AI';
  script: string;
} {
  const locDefeat = getLocaleNarrativePack(
    localizationDirector.getLocale(),
  )?.defeat;
  if (
    record.lastHazardSource === 'ZERO_HOUR' ||
    record.bossSubtype === 'zero_hour_sterilization'
  ) {
    return {
      speaker: 'FACILITY_AI',
      script: sanitizeDialogueAndHudText(
        locDefeat
          ? locDefeat.zeroHourAi
          : 'Chronometer at Zero Hour: 00:00:00 midnight. [beat] Initiating full facility thermal sterilization across The Cradle. [short] All biological signatures purged.',
      ),
    };
  }

  const isDeepContainment =
    record.floor === 'B2' ||
    record.roomId === 'b1_warden_bay' ||
    record.roomId === 'b1_operating_theater' ||
    record.lastHazardSource === 'BIO_WARDEN' ||
    record.lastHazardSource === 'APEX_BIO_WARDEN';

  if (isDeepContainment) {
    if (record.lastHazardSource === 'BIO_WARDEN') {
      return {
        speaker: 'FACILITY_AI',
        script: locDefeat
          ? locDefeat.wardenAi
          : 'Bio Warden directive complete. [beat] Signal lost... Intruder vitals terminated.',
      };
    }
    if (record.lastHazardSource === 'APEX_BIO_WARDEN') {
      return {
        speaker: 'FACILITY_AI',
        script: locDefeat
          ? locDefeat.apexAi
          : 'Apex containment specimen active. [beat] Signal lost... Host vitals flatlined.',
      };
    }
    return {
      speaker: 'FACILITY_AI',
      script: locDefeat
        ? locDefeat.deepAi
        : 'Biological threat neutralized. [beat] Signal lost... Cradle containment maintained.',
    };
  }

  if (record.operativeId === 'elena') {
    return {
      speaker: 'HALE',
      script: locDefeat
        ? locDefeat.elenaBeat2
        : "Elena, come in! Doctor Rostova, do you copy? Signal's flatlined!",
    };
  }

  return {
    speaker: 'HALE',
    script: locDefeat
      ? locDefeat.vanceBeat2
      : 'Vance? Vance, respond! Come in! Lost his signal!',
  };
}
