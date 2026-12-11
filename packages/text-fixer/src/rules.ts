/** Text Fixer - Individual Fix Rules */

import type { FixResult, TextFixerSettings } from './types.js';

/** Convert Arabic yeh (ي) to Persian yeh (ی) and Arabic kaf (ك) to Persian kaf (ک). */
export function fixYehKaf(text: string): FixResult {
  let changed = false;
  const result = text.replace(/[ي]/g, () => { changed = true; return 'ی'; })
                    .replace(/[ك]/g, () => { changed = true; return 'ک'; });
  return { text: result, changed, cursorOffset: 0 };
}

/** Normalize digits based on mode. */
export function fixDigits(text: string, mode: 'persian' | 'latin' | 'off'): FixResult {
  if (mode === 'off') return { text, changed: false, cursorOffset: 0 };

  let changed = false;
  let result: string;

  if (mode === 'persian') {
    // ASCII → Persian, also Arabic-Indic → Persian
    result = text.replace(/[0-9]/g, (c) => {
      changed = true;
      return String.fromCharCode(0x06F0 + c.charCodeAt(0) - 48);
    }).replace(/[٠-٩]/g, (c) => {
      changed = true;
      return String.fromCharCode(0x06F0 + c.charCodeAt(0) - 0x0660);
    });
  } else {
    // Persian/Arabic-Indic → ASCII
    result = text.replace(/[۰-۹]/g, (c) => {
      changed = true;
      return String(c.charCodeAt(0) - 0x06F0);
    }).replace(/[٠-٩]/g, (c) => {
      changed = true;
      return String(c.charCodeAt(0) - 0x0660);
    });
  }

  return { text: result, changed, cursorOffset: 0 };
}

/** Fix Persian punctuation: ? → ؟ and , → ، */
export function fixPunctuation(text: string): FixResult {
  let changed = false;
  const result = text.replace(/\?/g, () => { changed = true; return '؟'; })
                    .replace(/,/g, () => { changed = true; return '،'; });
  return { text: result, changed, cursorOffset: 0 };
}

/** Half-space (ZWNJ) rules - STUB FOR V1. */
export function fixHalfSpace(_text: string): FixResult {
  // TODO(v2): Implement ZWNJ rules for:
  // - می‌ (mi-) prefix
  // - ها (hā) plural suffix
  // - تر (tar) comparative
  // - تری (tari) superlative
  // - ی (i) adjective suffix
  // - contractions like نمیشه → نمی‌شه
  return { text: _text, changed: false, cursorOffset: 0 };
}

/** Apply all enabled fixes in sequence. */
export function applyFixes(text: string, settings: TextFixerSettings): FixResult {
  let current = text;
  let totalChanged = false;
  let totalCursorOffset = 0;

  if (settings.fixYehKaf) {
    const r = fixYehKaf(current);
    current = r.text;
    totalChanged = totalChanged || r.changed;
    totalCursorOffset += r.cursorOffset;
  }

  if (settings.digits !== 'off') {
    const r = fixDigits(current, settings.digits);
    current = r.text;
    totalChanged = totalChanged || r.changed;
    totalCursorOffset += r.cursorOffset;
  }

  if (settings.fixPunctuation) {
    const r = fixPunctuation(current);
    current = r.text;
    totalChanged = totalChanged || r.changed;
    totalCursorOffset += r.cursorOffset;
  }

  if (settings.fixHalfSpace) {
    const r = fixHalfSpace(current);
    current = r.text;
    totalChanged = totalChanged || r.changed;
    totalCursorOffset += r.cursorOffset;
  }

  return { text: current, changed: totalChanged, cursorOffset: totalCursorOffset };
}

/** Check if an input element should be skipped. */
export function shouldSkipElement(el: HTMLInputElement | HTMLTextAreaElement): boolean {
  const type = el.type.toLowerCase();

  // Skip password, email, URL, search, number, tel, hidden
  const skipTypes = new Set(['password', 'email', 'url', 'search', 'hidden', 'number', 'tel']);
  if (skipTypes.has(type)) return true;

  // Skip code editor elements (common classes)
  if (el.classList.contains('cm-editor') ||
      el.classList.contains('CodeMirror') ||
      el.classList.contains('monaco-editor') ||
      el.classList.contains('ace_editor') ||
      el.closest('.cm-editor, .CodeMirror, .monaco-editor, .ace_editor')) {
    return true;
  }

  // Skip if explicitly marked
  if (el.hasAttribute('data-persian-fixer-off')) return true;

  return false;
}