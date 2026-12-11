/** RTL Detect - Type Definitions */

export interface RtlDetectSettings {
  /** Master switch for this module. */
  enabled: boolean;
  /** Apply dir="rtl" to detected Persian/Arabic text blocks. */
  applyDirection: boolean;
  /** Inject and apply Persian font (Vazirmatn). */
  applyFont: boolean;
  /** Font family name to use (default: Vazirmatn). */
  fontFamily: string;
  /** Sites where this module does nothing. */
  excludedSites: string[];
  /** Per-site overrides. */
  siteOverrides: Record<string, Partial<RtlDetectSettings>>;
  /** Minimum text length to consider for direction detection. */
  minTextLength: number;
  /** Throttle delay for MutationObserver (ms). */
  throttleMs: number;
}

export const DEFAULT_RTL_DETECT_SETTINGS: RtlDetectSettings = {
  enabled: true,
  applyDirection: true,
  applyFont: true,
  fontFamily: 'Vazirmatn',
  excludedSites: [
    // Code-heavy sites where RTL detection might interfere
    'github.com',
    'gitlab.com',
    'stackoverflow.com',
    'stackexchange.com',
  ],
  siteOverrides: {},
  minTextLength: 3,
  throttleMs: 200,
};

export interface TextBlockInfo {
  element: HTMLElement;
  text: string;
  isRtl: boolean;
  hasExplicitDir: boolean;
}