/** Text Fixer - Core Fix Engine */

import type { TextFixerSettings, FixResult, CaretPosition } from './types.js';
import { DEFAULT_TEXT_FIXER_SETTINGS } from './types.js';
import { applyFixes, shouldSkipElement } from './rules.js';

// Re-export types and constants
export type { TextFixerSettings, FixResult, CaretPosition, DigitMode } from './types.js';
export { DEFAULT_TEXT_FIXER_SETTINGS } from './types.js';
export { applyFixes, shouldSkipElement, fixYehKaf, fixDigits, fixPunctuation, fixHalfSpace } from './rules.js';

/** Modifier sort order for canonical shortcut representation. */
const MODIFIER_ORDER = ['ctrl', 'control', 'alt', 'shift', 'meta', 'cmd'];

/** Normalize shortcut string to canonical form. */
export function normalizeShortcut(shortcut: string): string {
  const parts = shortcut
    .toLowerCase()
    .replace(/\s+/g, '')
    .split('+')
    .filter(Boolean);

  // Separate modifiers and key
  const modifiers = parts.filter(p => MODIFIER_ORDER.includes(p));
  const key = parts.find(p => !MODIFIER_ORDER.includes(p));

  // Sort modifiers by defined order
  modifiers.sort((a, b) => MODIFIER_ORDER.indexOf(a) - MODIFIER_ORDER.indexOf(b));

  // Normalize 'control' → 'ctrl', 'cmd' → 'meta'
  const normalizedModifiers = modifiers.map(m =>
    m === 'control' ? 'ctrl' : m === 'cmd' ? 'meta' : m
  );

  // Deduplicate
  const uniqueModifiers = [...new Set(normalizedModifiers)];

  return [...uniqueModifiers, key].filter(Boolean).join('+');
}

/** Check if a keyboard event matches the shortcut. */
export function matchesShortcut(event: KeyboardEvent, shortcut: string): boolean {
  const parts = normalizeShortcut(shortcut).split('+');
  const hasCtrl = parts.includes('ctrl') || parts.includes('control');
  const hasShift = parts.includes('shift');
  const hasAlt = parts.includes('alt');
  const hasMeta = parts.includes('meta') || parts.includes('cmd');
  const key = parts.find(p => !['ctrl', 'control', 'shift', 'alt', 'meta', 'cmd'].includes(p));

  if (event.ctrlKey !== hasCtrl) return false;
  if (event.shiftKey !== hasShift) return false;
  if (event.altKey !== hasAlt) return false;
  if (event.metaKey !== hasMeta) return false;
  if (key && event.key.toLowerCase() !== key) return false;

  return true;
}

/** Save caret position for restoration after text replacement. */
export function saveCaret(el: HTMLInputElement | HTMLTextAreaElement): CaretPosition | null {
  if (el.selectionStart === null || el.selectionEnd === null) return null;
  // For input/textarea, we can't easily save Text node reference
  // We'll use character offset instead
  return {
    node: el as unknown as Text, // Placeholder, not actually used for input
    offset: el.selectionStart,
  };
}

/** Restore caret position after text replacement. */
export function restoreCaret(el: HTMLInputElement | HTMLTextAreaElement, pos: CaretPosition, offsetDelta: number): void {
  const newPos = Math.max(0, Math.min(el.value.length, pos.offset + offsetDelta));
  el.setSelectionRange(newPos, newPos);
}

/** Fix text in an input/textarea element on-the-fly (after space or punctuation). */
export function fixOnInput(
  el: HTMLInputElement | HTMLTextAreaElement,
  settings: TextFixerSettings
): FixResult | null {
  if (shouldSkipElement(el)) return null;

  const value = el.value;
  if (!value.trim()) return { text: value, changed: false, cursorOffset: 0 };

  // Only fix the last word/segment after space or punctuation
  // Find the last space or punctuation that is NOT at the end
  const separators = [' ', '\n', '\t', '.', '؟', '،', '!', ':', ';'];
  let lastSeparator = -1;

  for (const sep of separators) {
    const idx = value.lastIndexOf(sep);
    if (idx !== -1 && idx < value.length - 1) {
      lastSeparator = Math.max(lastSeparator, idx);
    }
  }

  if (lastSeparator === -1) {
    // No separator, fix entire text (but only on first few chars to avoid lag)
    if (value.length > 100) return null;
    return applyFixes(value, settings);
  }

  // Fix only the segment after the last separator
  const prefix = value.slice(0, lastSeparator + 1);
  const segment = value.slice(lastSeparator + 1);
  const result = applyFixes(segment, settings);

  if (!result.changed) return { text: value, changed: false, cursorOffset: 0 };

  const newValue = prefix + result.text;
  const cursorOffset = result.text.length - segment.length;

  return { text: newValue, changed: true, cursorOffset };
}

/** Fix entire field (for shortcut mode). */
export function fixEntireField(
  el: HTMLInputElement | HTMLTextAreaElement,
  settings: TextFixerSettings
): FixResult | null {
  if (shouldSkipElement(el)) return null;

  const value = el.value;
  if (!value.trim()) return { text: value, changed: false, cursorOffset: 0 };

  return applyFixes(value, settings);
}

/** Settings normalization. */
export function normalizeTextFixerSettings(raw: unknown): TextFixerSettings {
  const s: TextFixerSettings = { ...DEFAULT_TEXT_FIXER_SETTINGS };
  if (!raw || typeof raw !== 'object') return s;
  const r = raw as Record<string, unknown>;

  for (const key of Object.keys(DEFAULT_TEXT_FIXER_SETTINGS) as Array<keyof TextFixerSettings>) {
    const def = DEFAULT_TEXT_FIXER_SETTINGS[key];
    const val = r[key];

    if (key === 'excludedSites') {
      if (Array.isArray(val)) s.excludedSites = val.filter((v): v is string => typeof v === 'string' && v.length > 0);
    } else if (key === 'siteOverrides') {
      if (val && typeof val === 'object') {
        s.siteOverrides = val as Record<string, Partial<TextFixerSettings>>;
      }
    } else if (typeof val === typeof def) {
      (s as unknown as Record<string, unknown>)[key] = val;
    }
  }

  // Validate enums
  if (!['persian', 'latin', 'off'].includes(s.digits)) s.digits = DEFAULT_TEXT_FIXER_SETTINGS.digits;
  if (!['on-space', 'shortcut'].includes(s.mode)) s.mode = DEFAULT_TEXT_FIXER_SETTINGS.mode;

  return s;
}

/** Site matching (same logic as jalali-dates). */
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

export function isSiteExcluded(hostname: string, settings: TextFixerSettings): boolean {
  return settings.excludedSites.some((p) => siteMatches(hostname, p));
}

export function getSiteOverrides(hostname: string, settings: TextFixerSettings): Partial<TextFixerSettings> | null {
  for (const [pattern, override] of Object.entries(settings.siteOverrides)) {
    if (siteMatches(hostname, pattern)) return override;
  }
  return null;
}