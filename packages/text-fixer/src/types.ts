/** Text Fixer - Type Definitions */

export type DigitMode = 'persian' | 'latin' | 'off';

export interface TextFixerSettings {
  /** Master switch for this module. */
  enabled: boolean;
  /** Convert Arabic yeh/kaf to Persian (ي → ی, ك → ک). */
  fixYehKaf: boolean;
  /** Digit normalization mode. */
  digits: DigitMode;
  /** Convert ? to ؟ and , to ، */
  fixPunctuation: boolean;
  /** Half-space (ZWNJ) rules - NOT IMPLEMENTED IN V1. */
  fixHalfSpace: boolean;
  /** Mode: 'on-space' (after space/punct) or 'shortcut' (manual trigger). */
  mode: 'on-space' | 'shortcut';
  /** Keyboard shortcut for 'shortcut' mode (e.g., 'Ctrl+Shift+F'). */
  shortcut: string;
  /** Sites where this module does nothing. */
  excludedSites: string[];
  /** Per-site overrides. */
  siteOverrides: Record<string, Partial<TextFixerSettings>>;
}

export const DEFAULT_TEXT_FIXER_SETTINGS: TextFixerSettings = {
  enabled: true,
  fixYehKaf: true,
  digits: 'persian',
  fixPunctuation: true,
  fixHalfSpace: false, // TODO: Implement in v2
  mode: 'on-space',
  shortcut: 'Ctrl+Shift+F',
  excludedSites: [
    // Known problematic rich editors - default exclusions
    'notion.so',
    'docs.google.com',
    'slack.com',
    'github.com',
    'gitlab.com',
    'figma.com',
    'miro.com',
    'linear.app',
    'notion.site',
  ],
  siteOverrides: {},
};

export interface FixResult {
  text: string;
  changed: boolean;
  cursorOffset: number; // How much the cursor position shifted
}

export interface CaretPosition {
  node: Text;
  offset: number;
}