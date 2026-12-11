/** Text Fixer - Settings (re-exports from fixer.ts for consistency) */

export {
  type TextFixerSettings,
  DEFAULT_TEXT_FIXER_SETTINGS,
  normalizeTextFixerSettings,
  cleanSitePattern,
  siteMatches,
  isSiteExcluded,
  getSiteOverrides,
} from './fixer.js';