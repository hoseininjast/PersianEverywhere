import { isValidGregorian, type YMD } from './jalali.js';

/**
 * Finds Gregorian dates in plain text.
 *
 * Supported shapes (case-insensitive, optional leading weekday for textual forms):
 *   ISO / year-first   2026-12-08, 2026/12/08, 2026.12.08, 2026-12-08T10:30:00Z
 *   Month first        Dec 8, 2026 · December 8th 2026 · Tue, Dec. 8, 2026
 *   Day first          8 December 2026 · 8th of Dec, 2026 · 08-Dec-2026
 *   Numeric            12/08/2026 · 08.12.2026 · 12-08-2026 (order: see NumericOrder)
 *
 * Relative phrases ("3 days ago", "yesterday") never match, and neither do
 * dates without a year ("Dec 8"), which are only converted when an element's
 * `datetime` attribute supplies the full date.
 */

export type NumericOrder = 'auto' | 'mdy' | 'dmy' | 'skip';

export interface DetectOptions {
  /** How to read ambiguous numeric dates such as 03/04/2026. */
  numericOrder: NumericOrder;
  /** In `auto` mode, read ambiguous slash/dash dates as month-first. */
  autoPrefersMdy: boolean;
  /** Years outside this range are ignored (protects Jalali dates like 1403/09/18). */
  minYear: number;
  maxYear: number;
}

export const DEFAULT_DETECT_OPTIONS: DetectOptions = {
  numericOrder: 'auto',
  autoPrefersMdy: true,
  minYear: 1700,
  maxYear: 2299,
};

export interface TimeOfDay {
  hour: number;
  minute: number;
  second?: number;
}

export type MatchKind = 'iso' | 'textual' | 'numeric';

export interface DateMatch {
  /** Index of the first character of the match in the input. */
  start: number;
  /** Index after the last character of the match. */
  end: number;
  /** The matched text, exactly as it appears in the input. */
  text: string;
  /** The Gregorian date (after any time-zone conversion). */
  date: YMD;
  /** Present for ISO date-times such as 2026-12-08T10:30. */
  time?: TimeOfDay;
  kind: MatchKind;
}

const MONTHS_FULL = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];

/** Name (lower case, no dot) → month number. */
const MONTH_LOOKUP = new Map<string, number>();
MONTHS_FULL.forEach((name, i) => {
  MONTH_LOOKUP.set(name, i + 1);
  MONTH_LOOKUP.set(name.slice(0, 3), i + 1);
});
MONTH_LOOKUP.set('sept', 9);

// Longest names first so the alternation prefers "September" over "Sep".
const MONTH_ALT = [...MONTH_LOOKUP.keys()].sort((a, b) => b.length - a.length).join('|');
const WEEKDAY_ALT =
  'monday|tuesday|wednesday|thursday|friday|saturday|sunday|tues|thurs|thur|mon|tue|wed|thu|fri|sat|sun';

const WEEKDAY = `(?:(?:${WEEKDAY_ALT})\\.?,?\\s+)?`;
const MONTH = `(${MONTH_ALT})\\.?`;
const ORD = '(?:st|nd|rd|th)?';
/** Not preceded by a letter, digit, underscore, or a date/path separator. */
const LEFT = '(?<![\\p{L}\\p{N}_/.\\-])';
/** Not followed by a letter, digit, underscore, "/" or a separator joined to more text. */
const RIGHT = '(?![\\p{L}\\p{N}_/]|[.\\-:][\\p{L}\\p{N}])';

const TIME = '(?:[T ](\\d{2}):(\\d{2})(?::(\\d{2})(?:\\.\\d{1,9})?)?(Z|[+-]\\d{2}:?\\d{2})?)?';

const RE_ISO = new RegExp(`${LEFT}(\\d{4})([-/.])(\\d{1,2})\\2(\\d{1,2})${TIME}${RIGHT}`, 'giu');
const RE_MDY = new RegExp(`${LEFT}${WEEKDAY}${MONTH}\\s+(\\d{1,2})${ORD},?\\s+(\\d{4})${RIGHT}`, 'giu');
const RE_DMY = new RegExp(
  `${LEFT}${WEEKDAY}(\\d{1,2})${ORD}(?:\\s+of)?(?:\\s+|-)${MONTH},?(?:\\s+|-)(\\d{4})${RIGHT}`,
  'giu',
);
const RE_NUM = new RegExp(`${LEFT}(\\d{1,2})([/.\\-])(\\d{1,2})\\2(\\d{4})${RIGHT}`, 'giu');

/** Cheap pre-check: can this text possibly contain a date? */
const MAYBE_DATE = /\d{4}/;

export function mightContainDate(text: string): boolean {
  return MAYBE_DATE.test(text);
}

function inYearRange(y: number, opts: DetectOptions) {
  return y >= opts.minYear && y <= opts.maxYear;
}

/**
 * Apply a time zone: when an ISO date-time has an explicit zone ("Z" or
 * "+03:30"), convert it to the viewer's local date and time, because that is
 * what the page's reader means by "the day". Without a zone it is wall-clock
 * time and is kept as written.
 */
function applyZone(date: YMD, time: TimeOfDay, zone: string): { date: YMD; time: TimeOfDay } {
  let offsetMin = 0;
  if (zone !== 'Z' && zone !== 'z') {
    const sign = zone[0] === '-' ? -1 : 1;
    const digits = zone.slice(1).replace(':', '');
    offsetMin = sign * (Number(digits.slice(0, 2)) * 60 + Number(digits.slice(2, 4)));
  }
  const utcMs =
    Date.UTC(date.year, date.month - 1, date.day, time.hour, time.minute, time.second ?? 0) -
    offsetMin * 60_000;
  const local = new Date(utcMs);
  return {
    date: { year: local.getFullYear(), month: local.getMonth() + 1, day: local.getDate() },
    time: {
      hour: local.getHours(),
      minute: local.getMinutes(),
      ...(time.second !== undefined ? { second: local.getSeconds() } : {}),
    },
  };
}

function resolveNumeric(
  a: number,
  b: number,
  sep: string,
  opts: DetectOptions,
): { month: number; day: number } | null {
  if (a > 12 && b > 12) return null;
  if (a > 12) return { day: a, month: b };
  if (b > 12) return { month: a, day: b };
  if (a === b) return { month: a, day: b };
  switch (opts.numericOrder) {
    case 'mdy':
      return { month: a, day: b };
    case 'dmy':
      return { day: a, month: b };
    case 'skip':
      return null;
    case 'auto':
      // Dotted dates (08.12.2026) are a day-first convention almost everywhere.
      if (sep === '.' || !opts.autoPrefersMdy) return { day: a, month: b };
      return { month: a, day: b };
  }
}

function collect(text: string, opts: DetectOptions): DateMatch[] {
  const out: DateMatch[] = [];
  const push = (m: RegExpExecArray, y: number, mo: number, d: number, kind: MatchKind, time?: TimeOfDay) => {
    if (!inYearRange(y, opts) || !isValidGregorian(y, mo, d)) return;
    out.push({
      start: m.index,
      end: m.index + m[0].length,
      text: m[0],
      date: { year: y, month: mo, day: d },
      ...(time ? { time } : {}),
      kind,
    });
  };

  for (const m of text.matchAll(RE_ISO)) {
    const y = Number(m[1]);
    const mo = Number(m[3]);
    const d = Number(m[4]);
    if (!inYearRange(y, opts) || !isValidGregorian(y, mo, d)) continue;
    let date: YMD = { year: y, month: mo, day: d };
    let time: TimeOfDay | undefined;
    let end = m.index + m[0].length;
    if (m[5] !== undefined) {
      const t: TimeOfDay = { hour: Number(m[5]), minute: Number(m[6]) };
      if (m[7] !== undefined) t.second = Number(m[7]);
      if (t.hour <= 23 && t.minute <= 59 && (t.second ?? 0) <= 59) {
        time = t;
        if (m[8] !== undefined) ({ date, time } = applyZone(date, t, m[8]));
      } else {
        // Not a real time of day: take the date part only.
        end = m.index + m[1]!.length + m[3]!.length + m[4]!.length + 2;
      }
    }
    out.push({ start: m.index, end, text: text.slice(m.index, end), date, ...(time ? { time } : {}), kind: 'iso' });
  }

  for (const m of text.matchAll(RE_MDY)) {
    const mo = MONTH_LOOKUP.get(m[1]!.toLowerCase())!;
    push(m, Number(m[3]), mo, Number(m[2]), 'textual');
  }

  for (const m of text.matchAll(RE_DMY)) {
    const mo = MONTH_LOOKUP.get(m[2]!.toLowerCase())!;
    push(m, Number(m[3]), mo, Number(m[1]), 'textual');
  }

  for (const m of text.matchAll(RE_NUM)) {
    const r = resolveNumeric(Number(m[1]), Number(m[3]), m[2]!, opts);
    if (r) push(m, Number(m[4]), r.month, r.day, 'numeric');
  }
  return out;
}

/** Find all dates in `text`, sorted, without overlaps (longest match wins). */
export function findDates(text: string, opts: DetectOptions = DEFAULT_DETECT_OPTIONS): DateMatch[] {
  if (!mightContainDate(text)) return [];
  const all = collect(text, opts).sort((a, b) => a.start - b.start || b.end - a.end);
  const result: DateMatch[] = [];
  let lastEnd = -1;
  for (const m of all) {
    if (m.start >= lastEnd) {
      result.push(m);
      lastEnd = m.end;
    }
  }
  return result;
}

/**
 * Parse an HTML `datetime` attribute (valid date string or global date-time).
 * Date-only values are taken literally; values with a zone are converted to
 * the viewer's local date.
 */
export function parseDatetimeAttribute(value: string): { date: YMD; time?: TimeOfDay } | null {
  const v = value.trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/i.exec(v);
  if (!m) return null;
  const date: YMD = { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
  if (!isValidGregorian(date.year, date.month, date.day)) return null;
  if (m[4] === undefined) return { date };
  const time: TimeOfDay = { hour: Number(m[4]), minute: Number(m[5]) };
  if (m[6] !== undefined) time.second = Number(m[6]);
  if (m[7] !== undefined) return applyZone(date, time, m[7]);
  return { date, time };
}

const RELATIVE =
  /\b(?:ago|now|just|today|yesterday|tomorrow|last|next|in\s+\d+|an?\s+(?:second|minute|hour|day|week|month|year)|\d+\s*(?:s|sec|secs|seconds?|m|min|mins|minutes?|h|hr|hrs|hours?|d|days?|w|wk|wks|weeks?|mo|mos|months?|y|yr|yrs|years?))\b/i;

/** Does the text describe a time relative to now ("3 days ago", "yesterday")? */
export function isRelativePhrase(text: string): boolean {
  return RELATIVE.test(text) && findDates(text).length === 0;
}

const YEARLESS = new RegExp(
  `^\\s*(?:on\\s+)?${WEEKDAY}(?:${MONTH}\\s+\\d{1,2}${ORD}|\\d{1,2}${ORD}\\s+(?:of\\s+)?${MONTH})\\s*$`,
  'iu',
);

/** Is the text an absolute date without a year, such as "Dec 8" or "on 8 Dec"? */
export function isYearlessDate(text: string): boolean {
  return YEARLESS.test(text);
}
