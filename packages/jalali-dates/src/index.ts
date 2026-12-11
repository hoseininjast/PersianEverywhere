/**
 * @persian-everywhere/jalali-dates
 *
 * Persian (Jalali/Shamsi) date conversion and detection for web pages.
 * Framework-free, pure TypeScript, no browser APIs.
 */

// Calendar math (Borkowski algorithm, astronomical leap-year rule)
export {
  type YMD,
  gregorianToJdn,
  jdnToGregorian,
  jalaliToJdn,
  jdnToJalali,
  toJalali,
  toGregorian,
  isJalaliLeapYear,
  jalaliMonthLength,
  isValidJalali,
  isGregorianLeapYear,
  gregorianMonthLength,
  isValidGregorian,
  jalaliWeekday,
  MIN_JALALI_YEAR,
  MAX_JALALI_YEAR,
} from './jalali.js';

// Date detection in plain text
export {
  type NumericOrder,
  type DetectOptions,
  DEFAULT_DETECT_OPTIONS,
  type TimeOfDay,
  type MatchKind,
  type DateMatch,
  mightContainDate,
  findDates,
  parseDatetimeAttribute,
  isRelativePhrase,
  isYearlessDate,
} from './detector.js';

// Output formatting
export {
  type Digits,
  type MonthNames,
  type FormatOptions,
  PERSIAN_MONTHS,
  FINGLISH_MONTHS,
  PERSIAN_WEEKDAYS,
  FINGLISH_WEEKDAYS,
  PATTERN_PRESETS,
  toPersianDigits,
  toLatinDigits,
  formatJalali,
  formatTime,
  isolateIfRtl,
} from './format.js';

// Text conversion pipeline (detect → format)
export {
  type Segment,
  type ConvertedText,
  detectOptionsFor,
  renderMatch,
  convertText,
} from './convert.js';

// Module settings
export {
  type JalaliDatesSettings,
  DEFAULT_JALALI_DATES_SETTINGS,
  normalizeJalaliDatesSettings,
  cleanSitePattern,
  siteMatches,
  isSiteExcluded,
  patternsMatching,
} from './settings.js';

// Re-export types for convenience
export type { DetectOptions as JalaliDetectOptions } from './detector.js';
export type { FormatOptions as JalaliFormatOptions } from './format.js';