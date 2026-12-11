import { jalaliToJdn, jalaliWeekday, type YMD } from './jalali.js';

export type Digits = 'persian' | 'latin';
export type MonthNames = 'persian' | 'finglish';

export interface FormatOptions {
  /** Pattern with tokens yyyy, yy, MMMM, MM, M, dd, d, EEEE. */
  pattern: string;
  digits: Digits;
  monthNames: MonthNames;
}

export const PERSIAN_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

export const FINGLISH_MONTHS = [
  'Farvardin',
  'Ordibehesht',
  'Khordad',
  'Tir',
  'Mordad',
  'Shahrivar',
  'Mehr',
  'Aban',
  'Azar',
  'Dey',
  'Bahman',
  'Esfand',
];

/** Saturday-first, matching jalaliWeekday(). */
export const PERSIAN_WEEKDAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
export const FINGLISH_WEEKDAYS = ['Shanbeh', 'Yekshanbeh', 'Doshanbeh', 'Seshanbeh', 'Chaharshanbeh', 'Panjshanbeh', 'Jomeh'];

export const PATTERN_PRESETS: Array<{ pattern: string; label: string }> = [
  { pattern: 'd MMMM yyyy', label: '۱۷ آذر ۱۴۰۵' },
  { pattern: 'yyyy/MM/dd', label: '۱۴۰۵/۰۹/۱۷' },
  { pattern: 'EEEE d MMMM yyyy', label: 'سه‌شنبه ۱۷ آذر ۱۴۰۵' },
  { pattern: 'd MMMM', label: '۱۷ آذر' },
  { pattern: 'yy/M/d', label: '۰۵/۹/۱۷' },
];

const PERSIAN_ZERO = 0x06f0;

export function toPersianDigits(s: string): string {
  return s.replace(/[0-9]/g, (c) => String.fromCharCode(PERSIAN_ZERO + c.charCodeAt(0) - 48));
}

/** Convert Persian (۰-۹) and Arabic-Indic (٠-٩) digits to ASCII. */
export function toLatinDigits(s: string): string {
  return s.replace(/[۰-۹٠-٩]/g, (c) => {
    const code = c.charCodeAt(0);
    return String((code >= 0x06f0 ? code - 0x06f0 : code - 0x0660));
  });
}

const pad2 = (n: number) => String(n).padStart(2, '0');
const TOKEN_RE = /yyyy|yy|MMMM|MM|M|dd|d|EEEE/g;

/**
 * Format a Jalali date. Text outside tokens is copied as-is; wrap literal
 * text in single quotes to protect letters ('ساعت').
 */
export function formatJalali(date: YMD, opts: FormatOptions): string {
  const months = opts.monthNames === 'finglish' ? FINGLISH_MONTHS : PERSIAN_MONTHS;
  const weekdays = opts.monthNames === 'finglish' ? FINGLISH_WEEKDAYS : PERSIAN_WEEKDAYS;
  let weekday: string | undefined;
  const getWeekday = () => {
    if (weekday === undefined) {
      // Computed lazily: most patterns don't show the weekday.
      weekday = weekdays[jalaliWeekday(jalaliToJdn(date.year, date.month, date.day))]!;
    }
    return weekday;
  };

  const numeric = (s: string) => (opts.digits === 'persian' ? toPersianDigits(s) : s);
  const out: string[] = [];
  // Split into quoted literals and token runs.
  const parts = opts.pattern.split(/('[^']*')/);
  for (const part of parts) {
    if (part.startsWith("'") && part.endsWith("'") && part.length >= 2) {
      out.push(part.slice(1, -1));
      continue;
    }
    out.push(
      part.replace(TOKEN_RE, (tok) => {
        switch (tok) {
          case 'yyyy':
            return numeric(String(date.year));
          case 'yy':
            return numeric(pad2(date.year % 100));
          case 'MMMM':
            return months[date.month - 1]!;
          case 'MM':
            return numeric(pad2(date.month));
          case 'M':
            return numeric(String(date.month));
          case 'dd':
            return numeric(pad2(date.day));
          case 'd':
            return numeric(String(date.day));
          case 'EEEE':
            return getWeekday();
          default:
            return tok;
        }
      }),
    );
  }
  return out.join('');
}

/** Format a time of day (24h) with the chosen digits. */
export function formatTime(h: number, m: number, s: number | undefined, digits: Digits): string {
  const t = s === undefined ? `${pad2(h)}:${pad2(m)}` : `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
  return digits === 'persian' ? toPersianDigits(t) : t;
}

const RTL_CHAR = /[؀-ۿ]/;
const RLI = '⁧';
const PDI = '⁩';

/**
 * Wrap text that contains Persian/Arabic characters in a right-to-left
 * isolate, so it renders correctly inside left-to-right sentences and does
 * not reorder the surrounding text.
 */
export function isolateIfRtl(s: string): string {
  return RTL_CHAR.test(s) ? RLI + s + PDI : s;
}
