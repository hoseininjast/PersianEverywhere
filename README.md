<p align="center"><img src="public/icons/icon-128.png" width="96" height="96" alt=""></p>

# Shamsi Dator

**[فارسی](README.fa.md)**

A browser extension for Chrome and Firefox (Manifest V3) that shows the Gregorian dates on any web page in the **Jalali (Shamsi / Solar Hijri) calendar**. Hover a converted date to see the original text.

`Dec 8, 2026` → `۱۷ آذر ۱۴۰۵`

### How it differs from existing extensions

1. Most Jalali extensions in the Chrome and Firefox stores are manual converters or calendars. Shamsi Dator rewrites the dates on the page itself, and one MIT-licensed TypeScript codebase builds for both browsers.
2. It edits text nodes in place instead of wrapping them in new elements. That keeps React/Gmail/GitHub pages working, lets it undo every change instantly, and lets it read `datetime` attributes (GitHub's `relative-time`) for dates whose visible text has no year.
3. The calendar math uses the astronomical leap-year rule (1403 leap, 1404 common, 1408 leap). Tests cross-check it against three independent references: jdatetime, convertdate and ICU.

## Features

- **Detects common formats**
  - ISO and year-first dates: `2026-12-08`, `2026/12/08`, `2026-12-08T10:30:00Z` (times with a zone are shown in your local time)
  - Month-first dates: `Dec 8, 2026`, `December 8th 2026`, `Tue, Dec. 8, 2026`
  - Day-first dates: `8 December 2026`, `8th of Dec, 2026`, `08-Dec-2026`
  - Numeric dates: `12/08/2026`, `08.12.2026`. Ambiguous dates are read according to a setting: guess from the page language, always M/D, always D/M, or skip
  - `datetime` attributes on `<time>`, `<relative-time>`, `<local-time>` and `<time-ago>`, including open shadow roots
- **Leaves alone:** relative phrases ("3 days ago", "yesterday"), dates without a year, inputs, textareas, `<code>`/`<pre>`, code editors, `contenteditable` areas, URLs, file names, and Jalali dates that are already there (for example `1405/09/17`)
- **Fast on heavy, dynamic pages.** A `MutationObserver` queues changes, waits 200 ms, then works in 10 ms slices and yields to the page between them
- **Tooltip:** one shadow-DOM tooltip with the original text. It is never clipped by `overflow: hidden`
- **Popup:** today's Jalali date, a switch for the current site, a global switch, quick format settings, and a two-way Gregorian ⇄ Jalali converter
- **Options:** output pattern (presets or custom), Persian or Latin digits, Persian or Finglish month names, time display, underline, tooltip, and excluded sites
- **Private:** no network requests, no analytics. Settings live in `storage.sync`

## Install

The store listings are not published yet. Until then, you can:

**Download a build:** each CI run attaches `shamsi-dator-chrome-*.zip` and `shamsi-dator-firefox-*.zip` as artifacts.

**Build from source:**

```bash
npm ci
npm run package        # builds dist/{chrome,firefox} and release/*.zip
```

- **Chrome / Edge / Brave:** open `chrome://extensions`, turn on *Developer mode*, click *Load unpacked*, and pick `dist/chrome`.
- **Firefox (142+):** open `about:debugging#/runtime/this-firefox`, click *Load Temporary Add-on…*, and pick `dist/firefox/manifest.json`.

## Usage

Click the toolbar icon to open the popup:

| Control | What it does |
| --- | --- |
| Top-right switch | Turns conversion on or off everywhere |
| **On this site** | Turns conversion off or on for the current site. Pages switch back to the original dates immediately, with no reload |
| Format / Digits / Month names | Quick output settings |
| 12/08/2026 means | How to read ambiguous numeric dates |
| Convert a date | Pick a Gregorian date or type a Jalali one. The other updates as you go |
| All settings… | Opens the options page |

### Format patterns

| Token | Meaning | Example |
| --- | --- | --- |
| `yyyy` / `yy` | year | ۱۴۰۵ / ۰۵ |
| `MMMM` | month name | آذر · Azar |
| `MM` / `M` | month number | ۰۹ / ۹ |
| `dd` / `d` | day | ۰۷ / ۷ |
| `EEEE` | weekday | سه‌شنبه · Seshanbeh |
| `'text'` | literal text | |

### Excluded sites

Put one pattern per line. `example.com` matches the site and all its subdomains. `*.example.com` matches only the subdomains. `=www.example.com` matches that exact host.

## Accuracy

`src/core/jalali.ts` implements Borkowski's break-table algorithm and converts through Julian Day Numbers. It is valid for Jalali years −61 to 3177. `tests/jalali.test.ts` checks it against:

- hand-picked Nowruz dates from the official Iranian calendar (1300, 1357, 1395–1405)
- leap years 1403 (leap), 1404 (common) and 1408 (leap), and every Nowruz boundary around them
- **jdatetime** (Python): leap flag and Nowruz for every year from 1200 to 1600, plus 4,319 sampled days from 1900 to 2100
- **convertdate** (Python): leap flag and Nowruz for every year from 1300 to 1500. Outside that range its arithmetic rule drifts
- **ICU** (`Intl`, `ca-persian`): every single day from 1900-01-01 to 2124-03-19. ICU's 33-year arithmetic rule first differs at 1502, which the test records
- a day-by-day round trip and continuity check from 1000 to 3000, plus a Jalali → Gregorian → Jalali round trip for every date from 1300 to 1500

The Python fixtures come from `scripts/reference/generate_fixtures.py`.

## Development

```bash
npm ci
npm test               # unit tests (converter, detector, formatter, settings, DOM)
npm run typecheck
npm run demo           # build, then serve a demo page at http://localhost:5178
npm run build          # dist/chrome and dist/firefox
npm run package        # build + release/*.zip (+ source zip for AMO review)
npm run lint:firefox   # Mozilla's add-on linter on dist/firefox
```

The demo page loads the built content script and popup in an ordinary tab, using a small `chrome.*` shim. It is the quickest way to try a change without reinstalling the extension.

### Layout

```
src/core/        calendar math, formatter, date detector, settings (no browser APIs)
src/content/     content script: DOM walking, MutationObserver, tooltip
src/popup/       toolbar popup
src/options/     options page
src/shared/      storage wrapper and shared UI styles
scripts/         build, packaging, icons, reference-fixture generator
store/           store-listing text (English and Persian)
tests/           Vitest unit tests and reference fixtures
```

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Known limitations

- Dates without a year (`Dec 8`) are converted only when a `datetime` attribute supplies the year.
- Two-digit years (`12/08/26`) and non-English month names are not detected.
- Text inside closed shadow roots and cross-origin iframes is not reached. Open shadow roots are handled only for date elements such as `<relative-time>`.
- The dotted underline needs the CSS Custom Highlight API (Chrome 105+, Firefox 140+).

## Privacy

Shamsi Dator collects nothing and makes no network requests. Settings are saved in the browser's extension storage. Your browser may sync them between your own devices.

## License

[MIT](LICENSE)
