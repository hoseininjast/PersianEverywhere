/** RTL Detect - Settings (re-exports from detect.ts for consistency) */

export {
  type RtlDetectSettings,
  DEFAULT_RTL_DETECT_SETTINGS,
  normalizeRtlDetectSettings,
  cleanSitePattern,
  siteMatches,
  isSiteExcluded,
  getSiteOverrides,
} from './detect.js';