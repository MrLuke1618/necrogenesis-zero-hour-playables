import {LocaleCode} from './types';
import {LocaleNarrativePack} from './narrativeTypes';
import {VI_NARRATIVE_PACK} from './vi_narrative';
import {ZH_NARRATIVE_PACK} from './narrative_zh';
import {JA_NARRATIVE_PACK} from './narrative_ja';
import {KO_NARRATIVE_PACK} from './narrative_ko';
import {ES_NARRATIVE_PACK} from './narrative_es';
import {PT_NARRATIVE_PACK} from './narrative_pt';
import {FR_NARRATIVE_PACK} from './narrative_fr';
import {DE_NARRATIVE_PACK} from './narrative_de';
import {RU_NARRATIVE_PACK} from './narrative_ru';

const NARRATIVE_PACKS: Partial<Record<LocaleCode, LocaleNarrativePack>> = {
  VI: VI_NARRATIVE_PACK,
  ZH: ZH_NARRATIVE_PACK,
  JA: JA_NARRATIVE_PACK,
  KO: KO_NARRATIVE_PACK,
  ES: ES_NARRATIVE_PACK,
  PT: PT_NARRATIVE_PACK,
  FR: FR_NARRATIVE_PACK,
  DE: DE_NARRATIVE_PACK,
  RU: RU_NARRATIVE_PACK,
};

/**
 * Returns the full localized narrative pack for any non-EN locale (`VI`, `ZH`, `JA`, `KO`, `ES`, `PT`, `FR`, `DE`, `RU`),
 * or `null` when English (`EN`) is active so callers use the canonical English baseline cleanly.
 */
export function getLocaleNarrativePack(
  locale: LocaleCode,
): LocaleNarrativePack | null {
  if (locale === 'EN') return null;
  return NARRATIVE_PACKS[locale] ?? null;
}

export function formatLocalizedWindowDuration(
  locale: LocaleCode,
  isElena: boolean,
  windowHrs: number,
): string {
  const elenaHrs = Math.max(1, windowHrs - 1);
  switch (locale) {
    case 'VI':
      return isElena ? `${elenaHrs} giờ 45 phút` : `${windowHrs} giờ`;
    case 'ZH':
      return isElena ? `${elenaHrs}小时45分钟` : `${windowHrs}小时`;
    case 'JA':
      return isElena ? `${elenaHrs}時間45分` : `${windowHrs}時間`;
    case 'KO':
      return isElena ? `${elenaHrs}시간 45분` : `${windowHrs}시간`;
    case 'ES':
      return isElena
        ? `${elenaHrs} ${elenaHrs === 1 ? 'hora' : 'horas'} 45 minutos`
        : `${windowHrs} horas`;
    case 'PT':
      return isElena
        ? `${elenaHrs} ${elenaHrs === 1 ? 'hora' : 'horas'} e 45 minutos`
        : `${windowHrs} horas`;
    case 'FR':
      return isElena
        ? `${elenaHrs} ${elenaHrs === 1 ? 'heure' : 'heures'} 45 minutes`
        : `${windowHrs} heures`;
    case 'DE':
      return isElena
        ? `${elenaHrs} ${elenaHrs === 1 ? 'Stunde' : 'Stunden'} 45 Minuten`
        : `${windowHrs} Stunden`;
    case 'RU':
      if (isElena) {
        const hWord = elenaHrs === 1 ? 'час' : elenaHrs <= 4 ? 'часа' : 'часов';
        return `${elenaHrs} ${hWord} 45 минут`;
      }
      return `${windowHrs} ${windowHrs <= 4 ? 'часа' : 'часов'}`;
    default:
      return isElena
        ? `${elenaHrs} ${elenaHrs === 1 ? 'hour' : 'hours'} 45 minutes`
        : `${windowHrs} hours`;
  }
}
