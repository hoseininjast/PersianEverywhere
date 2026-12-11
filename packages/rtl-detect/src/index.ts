/**
 * @persian-everywhere/rtl-detect
 *
 * Detect Persian/Arabic text and apply RTL direction + Persian font (Vazirmatn).
 * Framework-free core logic, pure TypeScript.
 */

export {
  type RtlDetectSettings,
  DEFAULT_RTL_DETECT_SETTINGS,
  normalizeRtlDetectSettings,
  cleanSitePattern,
  siteMatches,
  isSiteExcluded,
  getSiteOverrides,
  containsRtl,
  rtlRatio,
  isPredominantlyRtl,
  hasExplicitDir,
  hasExplicitDirInAncestors,
  shouldSkipElement,
} from './detect.js';

export {
  applyDirection,
  applyFont,
  applyRtl,
  resetRtl,
  injectFontCss,
  VAZIRMATN_FONT_CSS,
} from './apply.js';

export {
  startObserver,
  stopObserver,
  updateObserver,
  flushPending,
  isObserverRunning,
} from './observer.js';

export {
  VAZIRMATN_WOFF2_BASE64,
  loadVazirmatnFont,
  initFontForExtension,
  FONT_METADATA,
} from './fonts.js';

export type { TextBlockInfo } from './types.js';