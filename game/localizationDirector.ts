import {useEffect, useState} from 'react';
import {sanitizeDialogueAndHudText} from '../constants';
import {
  ACHIEVEMENT_DEFINITIONS,
  AchievementCategoryId,
  AchievementId,
  NECROGENESIS_META_STORAGE_KEY,
  achievementDirector,
  loadNecrogenesisMeta,
  saveNecrogenesisMeta,
} from './achievementDirector';
import {DIFFICULTY_SPECS} from './difficulty';
import {ENDING_REGISTRY} from './endingSystem';
import {EXTRACTION_ARENA_SPECS} from './extractionMode';
import {DE_PACK, ES_PACK, FR_PACK, PT_PACK, RU_PACK} from './i18n/packs_eu';
import {JA_PACK, KO_PACK, ZH_PACK} from './i18n/packs_cjk';
import {EN_PACK, VI_PACK} from './i18n/packs_en_vi';
import {
  LOCALE_LIST,
  LocaleCode,
  LocaleDescriptor,
  UiDictionary,
  VALID_LOCALE_CODES,
} from './i18n/types';
import {FIELD_CRAFT_RECIPES, ITEM_REGISTRY, OPERATIVE_SPECS} from './items';
import {FACILITY_ROOMS} from './rooms';
import {
  DifficultyId,
  EndingId,
  ExtractionArenaId,
  FieldCraftRecipeId,
  ItemId,
  OperativeId,
  PartnerState,
  RoomId,
} from './types';

export type {LocaleCode, LocaleDescriptor, UiDictionary};
export {LOCALE_LIST};

export const LANGUAGE_PACKS: Record<LocaleCode, UiDictionary> = {
  EN: EN_PACK,
  VI: VI_PACK,
  ZH: ZH_PACK,
  JA: JA_PACK,
  KO: KO_PACK,
  ES: ES_PACK,
  PT: PT_PACK,
  FR: FR_PACK,
  DE: DE_PACK,
  RU: RU_PACK,
};

export const LOCALE_BCP47_MAP: Record<LocaleCode, string> = LOCALE_LIST.reduce(
  (acc, item) => {
    acc[item.code] = item.bcp47;
    return acc;
  },
  {} as Record<LocaleCode, string>,
);

export type TranslationKey = string;

function resolveNestedPath(obj: unknown, path: string): unknown {
  if (!obj || typeof obj !== 'object') return undefined;
  const parts = path.split('.');
  let cur: unknown = obj;
  for (let i = 0; i < parts.length; i++) {
    if (!cur || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string, unknown>)[parts[i]];
  }
  return cur;
}

function interpolateParams(
  template: string,
  params?: Record<string, string | number>,
): string {
  if (!params) return template;
  return template.replace(/\{([A-Za-z0-9_]+)\}/g, (full, name: string) => {
    if (Object.prototype.hasOwnProperty.call(params, name)) {
      return String(params[name]);
    }
    return full;
  });
}

function humanizeFallbackKey(key: string): string {
  const leaf = key.split('.').pop() ?? key;
  return leaf
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .trim()
    .toUpperCase();
}

export function detectBrowserLocale(): LocaleCode {
  if (typeof navigator === 'undefined') return 'EN';
  const rawCandidates: string[] = [];
  if (typeof navigator.language === 'string' && navigator.language.trim()) {
    rawCandidates.push(navigator.language.trim().toLowerCase());
  }
  if (Array.isArray(navigator.languages)) {
    for (const lang of navigator.languages) {
      if (typeof lang === 'string' && lang.trim()) {
        rawCandidates.push(lang.trim().toLowerCase());
      }
    }
  }
  const prefixMap: [string, LocaleCode][] = [
    ['vi', 'VI'],
    ['zh', 'ZH'],
    ['ja', 'JA'],
    ['ko', 'KO'],
    ['es', 'ES'],
    ['pt', 'PT'],
    ['fr', 'FR'],
    ['de', 'DE'],
    ['ru', 'RU'],
    ['en', 'EN'],
  ];
  for (const raw of rawCandidates) {
    for (const [prefix, code] of prefixMap) {
      if (
        raw === prefix ||
        raw.startsWith(`${prefix}-`) ||
        raw.startsWith(`${prefix}_`)
      ) {
        return code;
      }
    }
  }
  return 'EN';
}

export function readPersistedLocaleFromMeta(): LocaleCode | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(NECROGENESIS_META_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {language?: unknown};
    if (
      parsed &&
      typeof parsed.language === 'string' &&
      VALID_LOCALE_CODES.has(parsed.language.toUpperCase())
    ) {
      return parsed.language.toUpperCase() as LocaleCode;
    }
    return null;
  } catch {
    return null;
  }
}

export function writePersistedLocaleToMeta(locale: LocaleCode): void {
  if (typeof window === 'undefined') return;
  try {
    const meta = loadNecrogenesisMeta();
    meta.language = locale;
    saveNecrogenesisMeta(meta);
  } catch {
    // Ignore storage quota/privacy failures cleanly
  }
}

class LocalizationDirectorService {
  private locale: LocaleCode = readPersistedLocaleFromMeta() ?? 'EN';
  private listeners: Set<(loc: LocaleCode) => void> = new Set();

  constructor() {
    achievementDirector.registerTranslator((key, fallback) => {
      if (key === 'ach.unlocked_prefix') {
        return this.t('achievements.toastPrefix');
      }
      if (key.startsWith('ach.') && key.endsWith('.title')) {
        const achId = key.slice(4, -6) as AchievementId;
        return this.getAchievementText(achId).toastTitle;
      }
      if (key.startsWith('ach_cat.') && key.endsWith('.label')) {
        const catId = key.slice(8, -6) as AchievementCategoryId;
        return this.getAchievementCategoryText(catId).label;
      }
      return fallback;
    });
  }

  public hasPersistedPreference(): boolean {
    return readPersistedLocaleFromMeta() !== null;
  }

  public getLocale(): LocaleCode {
    return this.locale;
  }

  public getBcp47Tag(loc: LocaleCode = this.locale): string {
    return LOCALE_BCP47_MAP[loc] ?? 'en-US';
  }

  public getPack(loc: LocaleCode = this.locale): UiDictionary {
    return LANGUAGE_PACKS[loc] ?? EN_PACK;
  }

  public previewLocale(loc: LocaleCode): void {
    if (!VALID_LOCALE_CODES.has(loc)) return;
    if (this.locale === loc) return;
    this.locale = loc;
    this.emit();
  }

  public setLocale(loc: LocaleCode, persist = true): void {
    if (!VALID_LOCALE_CODES.has(loc)) return;
    this.locale = loc;
    if (persist) {
      writePersistedLocaleToMeta(loc);
    }
    this.emit();
  }

  public confirmLocale(loc: LocaleCode = this.locale): void {
    this.setLocale(loc, true);
  }

  public subscribe(fn: (loc: LocaleCode) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(): void {
    const cur = this.locale;
    this.listeners.forEach((fn) => fn(cur));
  }

  /**
   * Typed translation helper with automatic fallback to 'EN' and readable human fallback
   * so NO raw translation key ever renders on screen!
   */
  public t(
    key: TranslationKey,
    params?: Record<string, string | number>,
  ): string {
    const activePack = this.getPack(this.locale);
    const val = resolveNestedPath(activePack, key);
    if (typeof val === 'string' && val.length > 0) {
      return interpolateParams(val, params);
    }

    const enVal = resolveNestedPath(EN_PACK, key);
    if (typeof enVal === 'string' && enVal.length > 0) {
      return interpolateParams(enVal, params);
    }

    return humanizeFallbackKey(key);
  }

  public tSanitized(
    key: TranslationKey,
    params?: Record<string, string | number>,
  ): string {
    return sanitizeDialogueAndHudText(this.t(key, params));
  }

  public getRoomName(roomId: RoomId): string {
    const pack = this.getPack(this.locale);
    return (
      pack.rooms[roomId] ??
      EN_PACK.rooms[roomId] ??
      FACILITY_ROOMS[roomId]?.name ??
      humanizeFallbackKey(roomId)
    );
  }

  public getItemText(itemId: ItemId): {
    name: string;
    shortName: string;
    description: string;
  } {
    const pack = this.getPack(this.locale);
    const locEntry = pack.items[itemId];
    const enEntry = EN_PACK.items[itemId];
    const reg = ITEM_REGISTRY[itemId];
    return {
      name: locEntry?.name ?? enEntry?.name ?? reg?.name ?? humanizeFallbackKey(itemId),
      shortName:
        locEntry?.shortName ??
        enEntry?.shortName ??
        reg?.shortName ??
        humanizeFallbackKey(itemId),
      description:
        locEntry?.description ?? enEntry?.description ?? reg?.description ?? '',
    };
  }

  public getRecipeText(recipeId: FieldCraftRecipeId): {
    name: string;
    shortName: string;
    effectSummary: string;
  } {
    const pack = this.getPack(this.locale);
    const loc = pack.recipes[recipeId];
    const en = EN_PACK.recipes[recipeId];
    const reg = FIELD_CRAFT_RECIPES.find((r) => r.id === recipeId);
    return {
      name: loc?.name ?? en?.name ?? reg?.name ?? humanizeFallbackKey(recipeId),
      shortName:
        loc?.shortName ??
        en?.shortName ??
        reg?.shortName ??
        humanizeFallbackKey(recipeId),
      effectSummary:
        loc?.effectSummary ??
        en?.effectSummary ??
        reg?.effectSummary ??
        '',
    };
  }

  public getAchievementText(id: AchievementId): {
    title: string;
    toastTitle: string;
    description: string;
  } {
    const pack = this.getPack(this.locale);
    const loc = pack.achievements.items[id];
    const en = EN_PACK.achievements.items[id];
    const reg = ACHIEVEMENT_DEFINITIONS.find((d) => d.id === id);
    return {
      title: loc?.title ?? en?.title ?? reg?.title ?? humanizeFallbackKey(id),
      toastTitle:
        loc?.toastTitle ??
        en?.toastTitle ??
        reg?.toastTitle ??
        humanizeFallbackKey(id),
      description:
        loc?.description ?? en?.description ?? reg?.description ?? '',
    };
  }

  public getAchievementCategoryText(catId: AchievementCategoryId): {
    label: string;
    shortLabel: string;
  } {
    const pack = this.getPack(this.locale);
    return (
      pack.achievements.categories[catId] ??
      EN_PACK.achievements.categories[catId]
    );
  }

  public getDifficultyText(diffId: DifficultyId): {
    title: string;
    dossierWindowLabel: string;
    shortBadge: string;
    saveMediaLabel: string;
    summary0: string;
  } {
    const pack = this.getPack(this.locale);
    const loc = pack.difficulties[diffId];
    const en = EN_PACK.difficulties[diffId];
    const spec = DIFFICULTY_SPECS[diffId];
    return {
      title: loc?.title ?? en?.title ?? spec.title,
      dossierWindowLabel:
        loc?.dossierWindowLabel ??
        en?.dossierWindowLabel ??
        spec.dossierWindowLabel,
      shortBadge: loc?.shortBadge ?? en?.shortBadge ?? spec.shortBadge,
      saveMediaLabel:
        loc?.saveMediaLabel ?? en?.saveMediaLabel ?? spec.saveMediaLabel,
      summary0: loc?.summary0 ?? en?.summary0 ?? spec.modifiersSummary[0],
    };
  }

  public getOperativeText(opId: OperativeId): {
    name: string;
    shortName: string;
    roleTitle: string;
    specializationBadge: string;
    strengths: string[];
    weaknesses: string[];
  } {
    const pack = this.getPack(this.locale);
    const loc = pack.operatives[opId];
    const en = EN_PACK.operatives[opId];
    const spec = OPERATIVE_SPECS[opId];
    return {
      name: loc?.name ?? en?.name ?? spec.name,
      shortName: loc?.shortName ?? en?.shortName ?? spec.shortName,
      roleTitle: loc?.roleTitle ?? en?.roleTitle ?? spec.roleTitle,
      specializationBadge:
        loc?.specializationBadge ??
        en?.specializationBadge ??
        spec.badgeLabel,
      strengths: loc?.strengths ?? en?.strengths ?? spec.strengths,
      weaknesses: loc?.weaknesses ?? en?.weaknesses ?? spec.weaknesses,
    };
  }

  public getPartnerStateLabel(state: PartnerState): string {
    const pack = this.getPack(this.locale);
    return pack.partnerStates[state] ?? EN_PACK.partnerStates[state] ?? state;
  }

  public getEndingText(endingId: EndingId): {
    badgeText: string;
    shortTitle: string;
    categoryLabel: string;
    unlockRequirementHint: string;
    lockedBreadcrumbHint: string;
    archiveSummary: string;
  } {
    const pack = this.getPack(this.locale);
    const loc = pack.endings[endingId];
    const en = EN_PACK.endings[endingId];
    const reg = ENDING_REGISTRY[endingId];
    return {
      badgeText: loc?.badgeText ?? en?.badgeText ?? reg.badgeText,
      shortTitle: loc?.shortTitle ?? en?.shortTitle ?? reg.shortTitle,
      categoryLabel:
        loc?.categoryLabel ?? en?.categoryLabel ?? reg.categoryLabel,
      unlockRequirementHint:
        loc?.unlockRequirementHint ??
        en?.unlockRequirementHint ??
        reg.unlockRequirementHint,
      lockedBreadcrumbHint:
        loc?.lockedBreadcrumbHint ??
        en?.lockedBreadcrumbHint ??
        reg.lockedBreadcrumbHint,
      archiveSummary:
        loc?.archiveSummary ?? en?.archiveSummary ?? reg.archiveSummary,
    };
  }

  public getExtractionArenaText(arenaId: ExtractionArenaId): {
    code: string;
    name: string;
    subtitle: string;
    floorLabel: string;
    features: string[];
  } {
    const spec = EXTRACTION_ARENA_SPECS[arenaId];
    return {
      code: spec.code,
      name: spec.name,
      subtitle: spec.subtitle,
      floorLabel: spec.floorLabel,
      features: spec.features,
    };
  }
}

export const localizationDirector = new LocalizationDirectorService();

export function t(
  key: TranslationKey,
  params?: Record<string, string | number>,
): string {
  return localizationDirector.t(key, params);
}

export function tSanitized(
  key: TranslationKey,
  params?: Record<string, string | number>,
): string {
  return localizationDirector.tSanitized(key, params);
}

export function useLocalization() {
  const [locale, setLocaleState] = useState<LocaleCode>(() =>
    localizationDirector.getLocale(),
  );

  useEffect(() => {
    return localizationDirector.subscribe((nextLoc) => {
      setLocaleState(nextLoc);
    });
  }, []);

  return {
    locale,
    pack: localizationDirector.getPack(locale),
    bcp47: localizationDirector.getBcp47Tag(locale),
    t: (key: TranslationKey, params?: Record<string, string | number>) =>
      localizationDirector.t(key, params),
    tSanitized: (
      key: TranslationKey,
      params?: Record<string, string | number>,
    ) => localizationDirector.tSanitized(key, params),
    previewLocale: (loc: LocaleCode) =>
      localizationDirector.previewLocale(loc),
    setLocale: (loc: LocaleCode, persist = true) =>
      localizationDirector.setLocale(loc, persist),
    confirmLocale: (loc?: LocaleCode) =>
      localizationDirector.confirmLocale(loc),
    getRoomName: (roomId: RoomId) => localizationDirector.getRoomName(roomId),
    getItemText: (itemId: ItemId) => localizationDirector.getItemText(itemId),
    getRecipeText: (recipeId: FieldCraftRecipeId) =>
      localizationDirector.getRecipeText(recipeId),
    getAchievementText: (id: AchievementId) =>
      localizationDirector.getAchievementText(id),
    getAchievementCategoryText: (catId: AchievementCategoryId) =>
      localizationDirector.getAchievementCategoryText(catId),
    getDifficultyText: (diffId: DifficultyId) =>
      localizationDirector.getDifficultyText(diffId),
    getOperativeText: (opId: OperativeId) =>
      localizationDirector.getOperativeText(opId),
    getPartnerStateLabel: (state: PartnerState) =>
      localizationDirector.getPartnerStateLabel(state),
    getEndingText: (endingId: EndingId) =>
      localizationDirector.getEndingText(endingId),
    getExtractionArenaText: (arenaId: ExtractionArenaId) =>
      localizationDirector.getExtractionArenaText(arenaId),
  };
}
