import type { NumericOrder } from './detector.js';
import type { Digits, MonthNames } from './format.js';

/** Settings specific to the Jalali dates module. */
export interface JalaliDatesSettings {
  /** Master switch for this module. */
  enabled: boolean;
  /** Output pattern, see formatJalali(). */
  pattern: string;
  digits: Digits;
  monthNames: MonthNames;
  /** Show the time for ISO date-times (2026-12-08T10:30). */
  showTime: boolean;
  numericOrder: NumericOrder;
  /** Dotted underline under converted dates. */
  underline: boolean;
  /** Show the original text when hovering a converted date. */
  tooltip: boolean;
  /**
   * Sites where this module does nothing. One pattern per entry:
   * "example.com" matches example.com and all its subdomains,
   * "*.example.com" matches only subdomains, "=www.example.com" matches exactly.
   */
  excludedSites: string[];
}

export const DEFAULT_JALALI_DATES_SETTINGS: JalaliDatesSettings = {
  enabled: true,
  pattern: 'd MMMM yyyy',
  digits: 'persian',
  monthNames: 'persian',
  showTime: true,
  numericOrder: 'auto',
  underline: true,
  tooltip: true,
  excludedSites: [],
};

/** Merge stored values over defaults, ignoring unknown or mistyped keys. */
export function normalizeJalaliDatesSettings(raw: unknown): JalaliDatesSettings {
  const s: JalaliDatesSettings = { ...DEFAULT_JALALI_DATES_SETTINGS, excludedSites: [] };
  if (!raw || typeof raw !== 'object') return s;
  const r = raw as Record<string, unknown>;
  for (const key of Object.keys(DEFAULT_JALALI_DATES_SETTINGS) as Array<keyof JalaliDatesSettings>) {
    const def = DEFAULT_JALALI_DATES_SETTINGS[key];
    const val = r[key];
    if (key === 'excludedSites') {
      if (Array.isArray(val)) s.excludedSites = val.filter((v): v is string => typeof v === 'string');
    } else if (typeof val === typeof def) {
      (s as unknown as Record<string, unknown>)[key] = val;
    }
  }
  if (!['persian', 'latin'].includes(s.digits)) s.digits = DEFAULT_JALALI_DATES_SETTINGS.digits;
  if (!['persian', 'finglish'].includes(s.monthNames)) s.monthNames = DEFAULT_JALALI_DATES_SETTINGS.monthNames;
  if (!['auto', 'mdy', 'dmy', 'skip'].includes(s.numericOrder)) s.numericOrder = DEFAULT_JALALI_DATES_SETTINGS.numericOrder;
  if (!s.pattern.trim()) s.pattern = DEFAULT_JALALI_DATES_SETTINGS.pattern;
  return s;
}

/** Normalise a user-typed site pattern: strip scheme, path, port, case. */
export function cleanSitePattern(input: string): string {
  let p = input.trim().toLowerCase();
  const prefix = p.startsWith('=') ? '=' : p.startsWith('*.') ? '*.' : '';
  p = p.slice(prefix.length);
  p = p.replace(/^[a-z][a-z0-9+.-]*:\/\//, '').replace(/[/?#].*$/, '').replace(/:\d+$/, '');
  p = p.replace(/^\.+|\.+$/g, '');
  return p ? prefix + p : '';
}

export function siteMatches(hostname: string, pattern: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  const p = cleanSitePattern(pattern);
  if (!p || !host) return false;
  if (p.startsWith('=')) return host === p.slice(1);
  if (p.startsWith('*.')) return host.endsWith('.' + p.slice(2));
  return host === p || host.endsWith('.' + p);
}

export function isSiteExcluded(hostname: string, settings: JalaliDatesSettings): boolean {
  return settings.excludedSites.some((p) => siteMatches(hostname, p));
}

export function patternsMatching(hostname: string, settings: JalaliDatesSettings): string[] {
  return settings.excludedSites.filter((p) => siteMatches(hostname, p));
}