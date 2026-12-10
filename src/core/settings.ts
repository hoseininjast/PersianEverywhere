import type { Digits, MonthNames } from './format';
import type { NumericOrder } from './detector';

export interface Settings {
  /** Master switch. */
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
   * Sites where the extension does nothing. One pattern per entry:
   * "example.com" matches example.com and all its subdomains,
   * "*.example.com" matches only subdomains, "=www.example.com" matches exactly.
   */
  excludedSites: string[];
}

export const DEFAULT_SETTINGS: Settings = {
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
export function normalizeSettings(raw: unknown): Settings {
  const s: Settings = { ...DEFAULT_SETTINGS, excludedSites: [] };
  if (!raw || typeof raw !== 'object') return s;
  const r = raw as Record<string, unknown>;
  for (const key of Object.keys(DEFAULT_SETTINGS) as Array<keyof Settings>) {
    const def = DEFAULT_SETTINGS[key];
    const val = r[key];
    if (key === 'excludedSites') {
      if (Array.isArray(val)) s.excludedSites = val.filter((v): v is string => typeof v === 'string');
    } else if (typeof val === typeof def) {
      (s as unknown as Record<string, unknown>)[key] = val;
    }
  }
  if (!['persian', 'latin'].includes(s.digits)) s.digits = DEFAULT_SETTINGS.digits;
  if (!['persian', 'finglish'].includes(s.monthNames)) s.monthNames = DEFAULT_SETTINGS.monthNames;
  if (!['auto', 'mdy', 'dmy', 'skip'].includes(s.numericOrder)) s.numericOrder = DEFAULT_SETTINGS.numericOrder;
  if (!s.pattern.trim()) s.pattern = DEFAULT_SETTINGS.pattern;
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

export function isSiteExcluded(hostname: string, settings: Settings): boolean {
  return settings.excludedSites.some((p) => siteMatches(hostname, p));
}

/** Patterns that would need to be removed to re-enable `hostname`. */
export function patternsMatching(hostname: string, settings: Settings): string[] {
  return settings.excludedSites.filter((p) => siteMatches(hostname, p));
}
