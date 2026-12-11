/**
 * @persian-everywhere/text-fixer
 *
 * Persian text correction while typing: Arabic yeh/kaf → Persian, digit normalization, punctuation.
 * Framework-free, pure TypeScript, no browser APIs (core logic).
 */

export {
  type TextFixerSettings,
  type FixResult,
  type CaretPosition,
  type DigitMode,
  DEFAULT_TEXT_FIXER_SETTINGS,
  normalizeTextFixerSettings,
  cleanSitePattern,
  siteMatches,
  isSiteExcluded,
  getSiteOverrides,
  normalizeShortcut,
  matchesShortcut,
  saveCaret,
  restoreCaret,
  fixOnInput,
  fixEntireField,
  shouldSkipElement,
  applyFixes,
  fixYehKaf,
  fixDigits,
  fixPunctuation,
  fixHalfSpace,
} from './fixer.js';