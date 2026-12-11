/** RTL Detect - Persian/Arabic Text Detection */

import type { RtlDetectSettings } from './types.js';
import { DEFAULT_RTL_DETECT_SETTINGS } from './types.js';

export type { RtlDetectSettings };

/** Unicode ranges for Persian/Arabic characters. */
const RTL_RANGES = [
  [0x0600, 0x06FF], // Arabic
  [0x0750, 0x077F], // Arabic Supplement
  [0x08A0, 0x08FF], // Arabic Extended-A
  [0xFB50, 0xFDFF], // Arabic Presentation Forms-A
  [0xFE70, 0xFEFF], // Arabic Presentation Forms-B
  [0x1EE00, 0x1EEFF], // Arabic Mathematical Alphabetic Symbols
];

/** Check if a character is in RTL range. */
function isRtlChar(char: string): boolean {
  const code = char.codePointAt(0);
  if (!code) return false;
  return RTL_RANGES.some(([start, end]) => code >= start && code <= end);
}

/** Check if a string contains any RTL characters. */
export function containsRtl(text: string): boolean {
  for (const char of text) {
    if (isRtlChar(char)) return true;
  }
  return false;
}

/** Calculate RTL ratio in text (0-1). */
export function rtlRatio(text: string): number {
  if (!text) return 0;
  let rtlCount = 0;
  let totalCount = 0;
  for (const char of text) {
    if (char.trim()) {
      totalCount++;
      if (isRtlChar(char)) rtlCount++;
    }
  }
  return totalCount > 0 ? rtlCount / totalCount : 0;
}

/** Determine if text is predominantly RTL. */
export function isPredominantlyRtl(text: string, threshold = 0.3): boolean {
  return rtlRatio(text) >= threshold;
}

/** Check if element already has explicit direction set. */
export function hasExplicitDir(el: HTMLElement): boolean {
  return el.hasAttribute('dir') && (el.dir === 'rtl' || el.dir === 'ltr');
}

/** Check if element or ancestors have explicit direction. */
export function hasExplicitDirInAncestors(el: HTMLElement): boolean {
  let current: HTMLElement | null = el;
  while (current) {
    if (hasExplicitDir(current)) return true;
    current = current.parentElement;
  }
  return false;
}

/** Check if element should be skipped (code, pre, textarea, etc.). */
export function shouldSkipElement(el: HTMLElement): boolean {
  const tag = el.tagName.toLowerCase();

  // Skip code-related elements
  const skipTags = new Set(['code', 'pre', 'kbd', 'samp', 'var', 'script', 'style', 'textarea']);
  if (skipTags.has(tag)) return true;

  // Skip input elements (handled by text-fixer)
  if (tag === 'input') return true;

  // Skip contenteditable areas used for code
  if (el.isContentEditable) {
    const classes = el.className;
    if (typeof classes === 'string') {
      if (classes.includes('cm-editor') ||
          classes.includes('CodeMirror') ||
          classes.includes('monaco-editor') ||
          classes.includes('ace_editor')) {
        return true;
      }
    }
  }

  // Skip known editor classes regardless of contenteditable (for testing and inline editors)
  const editorClasses = ['cm-editor', 'CodeMirror', 'monaco-editor', 'ace_editor'];
  const classes = el.className;
  if (typeof classes === 'string') {
    for (const editorClass of editorClasses) {
      if (classes.includes(editorClass)) return true;
    }
  }

  // Skip if explicitly marked
  if (el.hasAttribute('data-rtl-detect-off')) return true;

  // Skip if already has explicit direction (unless user opts in)
  // This is handled by the caller based on settings

  return false;
}

/** Extract text content from element, skipping child elements that should be skipped. */
export function extractTextForDetection(el: HTMLElement): string {
  // For simple elements, use textContent
  // For complex elements, we might want to be more selective
  return el.textContent ?? '';
}

/** Settings normalization. */
export function normalizeRtlDetectSettings(raw: unknown): RtlDetectSettings {
  const s: RtlDetectSettings = {
    ...DEFAULT_RTL_DETECT_SETTINGS,
    excludedSites: [...DEFAULT_RTL_DETECT_SETTINGS.excludedSites],
    siteOverrides: { ...DEFAULT_RTL_DETECT_SETTINGS.siteOverrides },
  };
  if (!raw || typeof raw !== 'object') return s;
  const r = raw as Record<string, unknown>;

  for (const key of Object.keys(DEFAULT_RTL_DETECT_SETTINGS) as Array<keyof RtlDetectSettings>) {
    const def = DEFAULT_RTL_DETECT_SETTINGS[key];
    const val = r[key];

    if (key === 'excludedSites') {
      if (Array.isArray(val)) s.excludedSites = val.filter((v): v is string => typeof v === 'string' && v.length > 0);
    } else if (key === 'siteOverrides') {
      if (val && typeof val === 'object') {
        s.siteOverrides = val as Record<string, Partial<RtlDetectSettings>>;
      }
    } else if (typeof val === typeof def) {
      (s as unknown as Record<string, unknown>)[key] = val;
    }
  }

  // Validate fontFamily
  if (!s.fontFamily.trim()) s.fontFamily = DEFAULT_RTL_DETECT_SETTINGS.fontFamily;

  return s;
}

/** Site matching utilities. */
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

export function isSiteExcluded(hostname: string, settings: RtlDetectSettings): boolean {
  return settings.excludedSites.some((p) => siteMatches(hostname, p));
}

export function getSiteOverrides(hostname: string, settings: RtlDetectSettings): Partial<RtlDetectSettings> | null {
  for (const [pattern, override] of Object.entries(settings.siteOverrides)) {
    if (siteMatches(hostname, pattern)) return override;
  }
  return null;
}

// Re-export defaults for convenience
export { DEFAULT_RTL_DETECT_SETTINGS };