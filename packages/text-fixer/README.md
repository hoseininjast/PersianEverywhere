# @persian-everywhere/text-fixer

Persian text correction while typing: Arabic yeh/kaf → Persian (ي → ی, ك → ک), digit normalization (Persian/Latin/off), punctuation fixes (? → ؟, , → ،).

Framework-free core logic, pure TypeScript. Browser integration via the Persian Everywhere extension.

## Features

- **Arabic → Persian character conversion**: ي → ی, ك → ک
- **Digit normalization**: Three modes — Persian (۱۲۳), Latin (123), or Off (preserve input)
- **Persian punctuation**: ? → ؟, , → ،
- **Half-space (ZWNJ) rules**: Stubbed for v1, planned for v2 (می‌، ها، تر، تری، ی)
- **Two modes**:
  - `on-space`: Fix after space or punctuation (real-time)
  - `shortcut`: Fix entire field on keyboard shortcut (default Ctrl+Shift+F)
- **Smart skipping**: Password, email, URL, search inputs; code editors (CodeMirror, Monaco, Ace, CodeMirror); elements with `data-persian-fixer-off`
- **Per-site settings**: Enable/disable, override any setting per site
- **Default exclusions**: Notion, Google Docs, Slack, GitHub, GitLab, Figma, Miro, Linear

## Install

```bash
npm i @persian-everywhere/text-fixer
```

## Usage (Core Logic)

```ts
import {
  fixOnInput,
  fixEntireField,
  matchesShortcut,
  normalizeTextFixerSettings,
  type TextFixerSettings,
} from '@persian-everywhere/text-fixer';

const settings: TextFixerSettings = {
  enabled: true,
  fixYehKaf: true,
  digits: 'persian',
  fixPunctuation: true,
  fixHalfSpace: false, // v2
  mode: 'on-space',
  shortcut: 'Ctrl+Shift+F',
  excludedSites: ['example.com'],
  siteOverrides: {},
};

// On-the-fly fixing (attach to input event)
inputEl.addEventListener('input', () => {
  const result = fixOnInput(inputEl, settings);
  if (result?.changed) {
    const oldVal = inputEl.value;
    inputEl.value = result.text;
    // Restore caret
    inputEl.setSelectionRange(
      inputEl.selectionStart! + result.cursorOffset,
      inputEl.selectionEnd! + result.cursorOffset
    );
  }
});

// Shortcut mode (attach to keydown)
document.addEventListener('keydown', (e) => {
  if (matchesShortcut(e, settings.shortcut)) {
    const active = document.activeElement as HTMLInputElement | HTMLTextAreaElement;
    if (active) {
      const result = fixEntireField(active, settings);
      if (result?.changed) active.value = result.text;
    }
  }
});
```

## API

### Core Functions

| Function | Description |
|----------|-------------|
| `fixOnInput(el, settings)` | Fix text after last space/punct (on-space mode) |
| `fixEntireField(el, settings)` | Fix entire field value (shortcut mode) |
| `applyFixes(text, settings)` | Apply all fixes to a string (no DOM) |
| `matchesShortcut(event, shortcut)` | Check if keydown matches shortcut |
| `normalizeShortcut(str)` | Normalize shortcut string |
| `shouldSkipElement(el)` | Check if element should be skipped |

### Individual Rules

| Function | Description |
|----------|-------------|
| `fixYehKaf(text)` | ي → ی, ك → ک |
| `fixDigits(text, mode)` | Normalize digits |
| `fixPunctuation(text)` | ? → ؟, , → ، |
| `fixHalfSpace(text)` | Stub (v2) |

### Settings

```ts
interface TextFixerSettings {
  enabled: boolean;
  fixYehKaf: boolean;
  digits: 'persian' | 'latin' | 'off';
  fixPunctuation: boolean;
  fixHalfSpace: boolean; // v2
  mode: 'on-space' | 'shortcut';
  shortcut: string;
  excludedSites: string[];
  siteOverrides: Record<string, Partial<TextFixerSettings>>;
}
```

### Site Matching

Patterns:
- `example.com` — domain + all subdomains
- `*.example.com` — subdomains only
- `=example.com` — exact host only

Functions:
- `cleanSitePattern(input)` — Normalize user input
- `siteMatches(hostname, pattern)` — Check match
- `isSiteExcluded(hostname, settings)` — Check exclusion list
- `getSiteOverrides(hostname, settings)` — Get per-site override

## Testing

```bash
npm test          # Run all tests (jsdom)
npm run typecheck # TypeScript check
npm run check     # Both
```

## License

MIT