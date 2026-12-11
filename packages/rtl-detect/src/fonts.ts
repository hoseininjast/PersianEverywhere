/** RTL Detect - Font Handling */

import type { RtlDetectSettings } from './types.js';
import { injectFontCss } from './apply.js';

/** Vazirmatn font base64 (WOFF2 variable font).
 * This is a placeholder - in production, download the actual Vazirmatn WOFF2 font
 * and convert to base64. The font is OFL-licensed.
 * See: https://github.com/rastikerdar/vazirmatn
 */
export const VAZIRMATN_WOFF2_BASE64 = '';

/** Download and cache Vazirmatn font.
 * In the extension, we'll bundle the font as a data URI.
 * This function is for the npm package to provide the base64 string.
 */
export async function loadVazirmatnFont(): Promise<string> {
  // In the browser extension, the font is bundled at build time.
  // This package exports the base64 string as a constant.
  return VAZIRMATN_WOFF2_BASE64;
}

/** Initialize font for the extension content script. */
export async function initFontForExtension(settings: RtlDetectSettings): Promise<HTMLStyleElement | null> {
  if (!settings.applyFont) return null;
  if (!VAZIRMATN_WOFF2_BASE64) {
    console.warn('[RTL Detect] Vazirmatn font not bundled. Font application disabled.');
    return null;
  }
  return injectFontCss(document, VAZIRMATN_WOFF2_BASE64);
}

/** Font metadata for package.json. */
export const FONT_METADATA = {
  name: 'Vazirmatn',
  license: 'OFL-1.1',
  licenseUrl: 'https://scripts.sil.org/OFL',
  sourceUrl: 'https://github.com/rastikerdar/vazirmatn',
  version: '33.003',
  description: 'A Persian/Arabic font family supporting variable weights.',
};