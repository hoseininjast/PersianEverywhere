/** RTL Detect - Apply Direction and Font */

import type { RtlDetectSettings, TextBlockInfo } from './types.js';
import { containsRtl, isPredominantlyRtl, hasExplicitDir, shouldSkipElement } from './detect.js';

/** Apply RTL direction to an element. */
export function applyDirection(el: HTMLElement, settings: RtlDetectSettings): boolean {
  const weApplied = el.dataset.rtlDetectApplied === 'true';

  // Never override a direction the page author set explicitly
  if (hasExplicitDir(el) && !weApplied) return false;

  // Reset our previous application when the module is disabled
  if (!settings.applyDirection) {
    if (weApplied) {
      el.dir = 'auto';
      delete el.dataset.rtlDetectApplied;
    }
    return false;
  }

  // Elements we manage start from a neutral baseline
  el.dir = 'auto';

  // Skipped elements keep the neutral baseline; clear our marker if present
  if (shouldSkipElement(el)) {
    delete el.dataset.rtlDetectApplied;
    return false;
  }

  const text = extractTextForDetection(el);

  if (text.length >= settings.minTextLength && isPredominantlyRtl(text)) {
    el.dir = 'rtl';
    el.dataset.rtlDetectApplied = 'true';
    return true;
  }

  // Not RTL (or too short): reset only what we applied ourselves
  if (weApplied) {
    el.dir = 'auto';
    delete el.dataset.rtlDetectApplied;
  }

  return false;
}

/** Apply Persian font to an element. */
export function applyFont(el: HTMLElement, settings: RtlDetectSettings): boolean {
  if (!settings.applyFont) return false;
  if (shouldSkipElement(el)) return false;

  const text = extractTextForDetection(el);
  if (text.length < settings.minTextLength) return false;

  if (containsRtl(text)) {
    const existing = el.style.fontFamily;
    el.style.fontFamily = existing ? `${settings.fontFamily}, ${existing}` : settings.fontFamily;
    el.dataset.rtlDetectFontApplied = 'true';
    return true;
  }

  // Reset if previously applied
  if (el.dataset.rtlDetectFontApplied === 'true') {
    // Remove only our font from the font-family
    const current = el.style.fontFamily;
    if (current.includes(settings.fontFamily)) {
      el.style.fontFamily = current
        .split(',')
        .map(f => f.trim())
        .filter(f => f !== settings.fontFamily)
        .join(', ');
    }
    delete el.dataset.rtlDetectFontApplied;
  }

  return false;
}

/** Apply both direction and font to an element. */
export function applyRtl(el: HTMLElement, settings: RtlDetectSettings): TextBlockInfo {
  const text = extractTextForDetection(el);
  const isRtl = isPredominantlyRtl(text);
  const hasExplicit = hasExplicitDir(el) && el.dataset.rtlDetectApplied !== 'true';

  // applyDirection also resets our previous application when text is no longer RTL
  applyDirection(el, settings);

  if (isRtl && !hasExplicit) {
    applyFont(el, settings);
  }

  return {
    element: el,
    text,
    isRtl,
    hasExplicitDir: hasExplicit,
  };
}

/** Extract text content from element for detection. */
function extractTextForDetection(el: HTMLElement): string {
  // For now, use textContent - could be enhanced to skip children
  return el.textContent ?? '';
}

/** Reset RTL properties on an element (for cleanup). */
export function resetRtl(el: HTMLElement): void {
  if (el.dataset.rtlDetectApplied === 'true') {
    el.dir = 'auto';
    delete el.dataset.rtlDetectApplied;
  }
  if (el.dataset.rtlDetectFontApplied === 'true') {
    delete el.dataset.rtlDetectFontApplied;
  }
}

/** Create font-face CSS for Vazirmatn (to be injected). */
export const VAZIRMATN_FONT_CSS = `
@font-face {
  font-family: 'Vazirmatn';
  font-style: normal;
  font-weight: normal;
  font-display: swap;
  src: url('data:font/woff2;base64,{{VAZIRMATN_WOFF2_BASE64}}') format('woff2');
}
`;

/** Inject font CSS into document (or shadow root). */
export function injectFontCss(root: Document | ShadowRoot, base64Font: string): HTMLStyleElement | null {
  if (root.querySelector('style[data-rtl-detect-font]')) return null;

  // ShadowRoot doesn't have createElement, use document.createElement
  const doc = root instanceof Document ? root : root.ownerDocument ?? document;
  const style = doc.createElement('style');
  style.setAttribute('data-rtl-detect-font', 'true');
  style.textContent = VAZIRMATN_FONT_CSS.replace('{{VAZIRMATN_WOFF2_BASE64}}', base64Font);
  if (root instanceof Document) {
    (root.head ?? root.documentElement).appendChild(style);
  } else {
    root.appendChild(style);
  }
  return style;
}