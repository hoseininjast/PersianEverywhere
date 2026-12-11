# @persian-everywhere/rtl-detect

Detect Persian/Arabic text blocks and automatically apply `dir="rtl"` and the Vazirmatn Persian font. Framework-free core logic, pure TypeScript.

## Features

- **RTL detection**: Unicode-range based detection of Persian/Arabic characters
- **Smart direction**: Applies `dir="rtl"` only to predominantly RTL text blocks
- **Persian font**: Injects and applies Vazirmatn (OFL-licensed) as local data: URI — no external requests
- **Throttled MutationObserver**: Processes dynamic content in 10ms slices with configurable throttle (default 200ms)
- **Safe defaults**: Skips `<code>`, `<pre>`, `<textarea>`, code editors (CodeMirror, Monaco, Ace), contenteditable code areas
- **Respects explicit direction**: Never overrides elements with explicit `dir="rtl"` or `dir="ltr"` (unless user opts in)
- **Per-site settings**: Enable/disable, override any setting per site
- **Default exclusions**: GitHub, GitLab, Stack Overflow

## Install

```bash
npm i @persian-everywhere/rtl-detect
```

## Usage (Core Logic)

```ts
import {
  startObserver,
  stopObserver,
  updateObserver,
  normalizeRtlDetectSettings,
  type RtlDetectSettings,
} from '@persian-everywhere/rtl-detect';

const settings: RtlDetectSettings = {
  enabled: true,
  applyDirection: true,
  applyFont: true,
  fontFamily: 'Vazirmatn',
  excludedSites: ['example.com'],
  siteOverrides: {},
  minTextLength: 3,
  throttleMs: 200,
};

// Start observing the page
const observer = startObserver(settings);

// Later, update settings
updateObserver(observer, { ...settings, applyFont: false });

// Stop observing
stopObserver(observer);
```

## API

### Detection (`detect.ts`)

| Function | Description |
|----------|-------------|
| `containsRtl(text)` | Check if text contains any RTL chars |
| `rtlRatio(text)` | Ratio of RTL chars (0-1) |
| `isPredominantlyRtl(text, threshold?)` | Check if text is predominantly RTL |
| `hasExplicitDir(el)` | Check if element has explicit `dir` |
| `hasExplicitDirInAncestors(el)` | Check ancestors for explicit `dir` |
| `shouldSkipElement(el)` | Check if element should be skipped |

### Application (`apply.ts`)

| Function | Description |
|----------|-------------|
| `applyDirection(el, settings)` | Apply `dir="rtl"` if predominantly RTL |
| `applyFont(el, settings)` | Apply Vazirmatn font if contains RTL |
| `applyRtl(el, settings)` | Apply both direction and font |
| `resetRtl(el)` | Reset RTL properties |
| `injectFontCss(root, base64Font)` | Inject @font-face CSS |

### Observer (`observer.ts`)

| Function | Description |
|----------|-------------|
| `startObserver(settings)` | Start throttled MutationObserver |
| `stopObserver(state)` | Stop observer and clean up |
| `updateObserver(state, settings)` | Update settings and re-scan |
| `flushPending(state)` | Process all pending (for testing) |
| `isObserverRunning(state)` | Check if running |

### Fonts (`fonts.ts`)

| Export | Description |
|--------|-------------|
| `VAZIRMATN_WOFF2_BASE64` | Base64 WOFF2 font (bundled at build) |
| `loadVazirmatnFont()` | Load font base64 |
| `initFontForExtension(settings)` | Initialize font in extension |
| `FONT_METADATA` | Font license/info |

### Settings

```ts
interface RtlDetectSettings {
  enabled: boolean;
  applyDirection: boolean;
  applyFont: boolean;
  fontFamily: string; // default: 'Vazirmatn'
  excludedSites: string[];
  siteOverrides: Record<string, Partial<RtlDetectSettings>>;
  minTextLength: number; // default: 3
  throttleMs: number; // default: 200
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

## Vazirmatn Font

The Vazirmatn font is OFL-1.1 licensed. In the browser extension, the WOFF2 variable font is bundled as a base64 data: URI at build time. The npm package exports a placeholder constant — consumers must provide the base64 font data.

To bundle the font:
1. Download Vazirmatn WOFF2 variable font from https://github.com/rastikerdar/vazirmatn
2. Convert to base64: `base64 -i Vazirmatn-VariableFont_wght.woff2`
3. Set `VAZIRMATN_WOFF2_BASE64` at build time

## Testing

```bash
npm test          # Run all tests (jsdom)
npm run typecheck # TypeScript check
npm run check     # Both
```

## License

MIT