import {
  DEFAULT_JALALI_DATES_SETTINGS,
  normalizeJalaliDatesSettings,
  siteMatches,
  type JalaliDatesSettings,
} from '@persian-everywhere/jalali-dates';
import {
  DEFAULT_TEXT_FIXER_SETTINGS,
  normalizeTextFixerSettings,
  type TextFixerSettings,
} from '@persian-everywhere/text-fixer';
import {
  DEFAULT_RTL_DETECT_SETTINGS,
  normalizeRtlDetectSettings,
  type RtlDetectSettings,
} from '@persian-everywhere/rtl-detect';

/** All persisted settings: one section per module. */
export interface ExtensionSettings {
  /** Gregorian → Jalali (Shamsi) date conversion. */
  jalaliDates: JalaliDatesSettings;
  /** Arabic yeh/kaf → Persian, digit and punctuation fixes while typing. */
  textFixer: TextFixerSettings;
  /** Auto `dir="rtl"` and Persian font for Persian/Arabic text blocks. */
  rtlDetect: RtlDetectSettings;
}

export const MODULE_IDS = ['jalaliDates', 'textFixer', 'rtlDetect'] as const;
export type ModuleId = (typeof MODULE_IDS)[number];

export const DEFAULT_SETTINGS: ExtensionSettings = {
  jalaliDates: DEFAULT_JALALI_DATES_SETTINGS,
  textFixer: DEFAULT_TEXT_FIXER_SETTINGS,
  rtlDetect: DEFAULT_RTL_DETECT_SETTINGS,
};

/** Settings that share this shape across modules. */
interface CommonModuleSettings {
  enabled: boolean;
  excludedSites: string[];
}

/**
 * Merge stored values over defaults. Accepts both the modular shape and the
 * flat legacy shape (before this extension had several modules, the stored
 * object was the Jalali dates settings themselves).
 */
export function normalizeSettings(raw: unknown): ExtensionSettings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const isModular = MODULE_IDS.some((id) => id in r);

  return {
    jalaliDates: normalizeJalaliDatesSettings(isModular ? r.jalaliDates : raw),
    textFixer: normalizeTextFixerSettings(isModular ? r.textFixer : (r.textFixer ?? {})),
    rtlDetect: normalizeRtlDetectSettings(isModular ? r.rtlDetect : (r.rtlDetect ?? {})),
  };
}

/** True when this module has the host on its excluded-sites list. */
export function isModuleExcluded(hostname: string, id: ModuleId, settings: ExtensionSettings): boolean {
  const module = settings[id] as CommonModuleSettings;
  return module.excludedSites.some((pattern) => siteMatches(hostname, pattern));
}

/** Ids of the modules that are enabled and not excluded for this host. */
export function activeModules(hostname: string, settings: ExtensionSettings): ModuleId[] {
  return MODULE_IDS.filter((id) => settings[id].enabled && !isModuleExcluded(hostname, id, settings));
}

/** Per-module settings with the matching per-site override applied. */
export function effectiveModuleSettings<K extends ModuleId>(
  id: K,
  hostname: string,
  settings: ExtensionSettings,
): ExtensionSettings[K] {
  type WithOverrides = { siteOverrides?: Record<string, Partial<ExtensionSettings[K]>> };
  const module = settings[id] as ExtensionSettings[K] & WithOverrides;
  const overrides = module.siteOverrides ?? {};
  for (const [pattern, override] of Object.entries(overrides)) {
    if (siteMatches(hostname, pattern)) return { ...module, ...override };
  }
  return settings[id];
}
