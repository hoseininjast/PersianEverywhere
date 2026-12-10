<div align="center">

<img src="docs/images/banner.png" alt="Shamsi Dator: every Gregorian date on the web, shown in the Jalali (Shamsi) calendar" width="100%">

<br>

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-ea580c?style=for-the-badge&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
[![Chrome](https://img.shields.io/badge/Chrome-111%2B-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](#-install)
[![Firefox](https://img.shields.io/badge/Firefox-142%2B-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](#-install)
[![License: MIT](https://img.shields.io/badge/License-MIT-16a34a?style=for-the-badge)](LICENSE)

[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](tsconfig.json)
[![Vite](https://img.shields.io/badge/built%20with-Vite-646CFF?logo=vite&logoColor=white)](scripts/build.mjs)
[![Tests](https://img.shields.io/badge/tests-80%20passing-brightgreen?logo=vitest&logoColor=white)](tests)
[![Calendar](https://img.shields.io/badge/calendar-cross--checked%20×3-orange)](#-accuracy)
[![Privacy](https://img.shields.io/badge/tracking-zero-black)](#-privacy)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-ff69b4)](CONTRIBUTING.md)

**[Features](#-features)** · **[Install](#-install)** · **[Usage](#-usage)** · **[Accuracy](#-accuracy)** · **[How it works](#-how-it-works)** · **[Contributing](CONTRIBUTING.md)** · **[فارسی](README.fa.md)**

</div>

---

**Shamsi Dator** is a browser extension for Chrome and Firefox. It rewrites the Gregorian dates on the pages you visit into the **Jalali (Solar Hijri / Shamsi) calendar**, so `Dec 8, 2026` reads `۱۷ آذر ۱۴۰۵`. Hover a converted date to see the original text.

<p align="center">
  <img src="docs/images/before-after.png" alt="A GitHub-style releases page before and after Shamsi Dator, with a tooltip showing the original date" width="100%">
</p>

## 💡 Why another Jalali extension?

| | |
| --- | --- |
| 🔁 **It converts the page itself** | Most Jalali extensions in the stores are manual converters or calendars. Shamsi Dator rewrites the dates in the page, and one MIT-licensed TypeScript codebase builds for both Chrome and Firefox. |
| 🧩 **It doesn't break pages** | It edits text nodes in place and never adds elements. React, Gmail and GitHub keep working, every change can be undone instantly, and `datetime` attributes (GitHub's `relative-time`) fill in the year when the visible text has none. |
| 🎯 **Its leap years are right** | It uses the astronomical leap-year rule (1403 leap, 1404 common, 1408 leap). Tests check it against three independent references, every single day. |

## ✨ Features

<table>
<tr>
<td width="330" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/popup-dark.png">
  <img src="docs/images/popup-light.png" alt="The Shamsi Dator popup: today's Jalali date, a per-site switch, quick settings and a date converter" width="320">
</picture>
</td>
<td valign="top">

**On the page**
- 📅 Detects ISO, month-first, day-first and numeric dates. See the [format table](#-supported-formats)
- 🕰️ Reads `datetime` on `<time>`, `<relative-time>`, `<local-time>` and `<time-ago>`, including open shadow roots
- 🖱️ Hover a converted date to see the original
- 🙈 Leaves alone relative phrases ("3 days ago"), inputs, textareas, `<code>`/`<pre>`, code editors, `contenteditable`, URLs and file names
- ⚡ Stays fast on heavy, live pages: a throttled `MutationObserver` and 10 ms work slices

**In the popup**
- ☀️ Today's date in Jalali
- 🔌 Turn it off for **this site** with one click. Original dates come back with no reload
- 🎨 Quick format, digits, month names and numeric-order settings
- 🔄 Two-way Gregorian ⇄ Jalali converter

**In the options page**
- Pattern presets or your own pattern (`EEEE d MMMM yyyy`)
- Persian `۱۴۰۵` or Latin `1405` digits; Persian `آذر` or Finglish `Azar` month names
- A list of excluded sites, the underline and tooltip switches, and time display

</td>
</tr>
</table>

### 📋 Supported formats

| On the page | Becomes (default format) | Notes |
| --- | --- | --- |
| `2026-12-08` · `2026/12/08` | ۱۷ آذر ۱۴۰۵ | ISO / year first |
| `2026-12-08T10:30Z` | ۱۷ آذر ۱۴۰۵ ۱۴:۰۰ | Zoned times are shown in your local time (here UTC+3:30) |
| `Dec 8, 2026` · `Tue, Dec. 8th 2026` | ۱۷ آذر ۱۴۰۵ | Month first, with an optional weekday |
| `8 December 2026` · `08-Dec-2026` | ۱۷ آذر ۱۴۰۵ | Day first |
| `12/25/2026` · `25/12/2026` | ۴ دی ۱۴۰۵ | Unambiguous numeric dates |
| `12/08/2026` | depends on a setting | Guess from the page language, M/D, D/M, or skip |
| `<relative-time datetime="…">on Dec 8</relative-time>` | on ۱۷ آذر ۱۴۰۵ | The year comes from the attribute |
| `3 days ago` · `Dec 8` · `1405/09/17` | *unchanged* | Relative, yearless, already Jalali |

## 📦 Install

> [!NOTE]
> The store listings are on the way. Until they're live, install from a release zip or build from source.

**From a CI build:** every CI run uploads `shamsi-dator-chrome-*.zip` and `shamsi-dator-firefox-*.zip` as artifacts.

**From source:**

```bash
npm ci
npm run package        # → dist/{chrome,firefox} and release/*.zip
```

<details>
<summary><b>Chrome, Edge, Brave, Arc…</b></summary>

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked** and choose `dist/chrome`.

</details>

<details>
<summary><b>Firefox 142+</b></summary>

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…**.
3. Choose `dist/firefox/manifest.json`.

</details>

## 🧭 Usage

Click the ☀️ icon in the toolbar.

| Control | What it does |
| --- | --- |
| Top-right switch | Turns conversion on or off everywhere |
| **On this site** | Turns conversion off or on for the current site, instantly |
| Format · Digits · Month names | Quick output settings |
| *12/08/2026 means* | How ambiguous numeric dates are read |
| Convert a date | Pick a Gregorian date or type a Jalali one. The other follows |
| All settings… | Opens the full options page |

<details>
<summary><b>Format pattern tokens</b></summary>

| Token | Meaning | Example |
| --- | --- | --- |
| `yyyy` / `yy` | year | ۱۴۰۵ / ۰۵ |
| `MMMM` | month name | آذر · Azar |
| `MM` / `M` | month number | ۰۹ / ۹ |
| `dd` / `d` | day | ۰۷ / ۷ |
| `EEEE` | weekday | سه‌شنبه · Seshanbeh |
| `'text'` | literal text | |

</details>

<details>
<summary><b>Excluded-site patterns</b></summary>

| Pattern | Matches |
| --- | --- |
| `example.com` | the site and all its subdomains |
| `*.example.com` | only the subdomains |
| `=www.example.com` | exactly that host |

</details>

<p align="center">
  <img src="docs/images/options.png" alt="The options page" width="560">
</p>

## 🎯 Accuracy

[`src/core/jalali.ts`](src/core/jalali.ts) implements **Borkowski's break-table algorithm** and converts through Julian Day Numbers. It is valid for Jalali years −61 to 3177. [`tests/jalali.test.ts`](tests/jalali.test.ts) checks it against:

| Reference | What is compared |
| --- | --- |
| 🇮🇷 Official calendar | Nowruz 1300, 1357, 1395–1405; leap years 1403 ✔︎, 1404 ✘, 1408 ✔︎ and the Nowruz boundaries around them |
| 🐍 [jdatetime](https://github.com/slashmili/python-jalali) | leap flag and Nowruz for **every year 1200–1600**, plus 4,319 sampled days from 1900 to 2100 |
| 🐍 [convertdate](https://github.com/fitnr/convertdate) | every year 1300–1500 (its arithmetic rule drifts outside that range) |
| 🌐 ICU (`Intl`, `ca-persian`) | **every single day** from 1900-01-01 to 2124-03-19. ICU's 33-year rule first differs at 1502, and the test records that difference |
| 🔁 Round trip | every day from 1000 to 3000, both directions, with no gaps or repeats |

The Python fixtures come from [`scripts/reference/generate_fixtures.py`](scripts/reference/generate_fixtures.py).

## ⚙️ How it works

```mermaid
flowchart LR
    A[Page loads<br/>or changes] -->|MutationObserver| B[Queue<br/>200 ms throttle]
    B --> C[TreeWalker<br/>10 ms slices]
    C -->|skip| S[inputs · code ·<br/>contenteditable]
    C --> D{Detector}
    D -->|ISO · textual ·<br/>numeric · datetime| E[Jalali<br/>converter]
    E --> F[Formatter<br/>digits · names · bidi]
    F --> G[Text.data<br/>rewritten in place]
    G --> H[Highlight underline<br/>+ hover tooltip]
```

- **In-place edits.** Only `Text.data` changes, so framework-owned nodes stay valid. When a framework rewrites the text, the observer notices and converts it again.
- **Reversible.** Every change is recorded and can be undone exactly, so switching a site off is instant.
- **Cheap decoration.** The underline uses the CSS Custom Highlight API with `StaticRange`s, and the tooltip is one shadow-DOM element positioned with `position: fixed`.
- **Measured.** On a page with 20,000 dated table rows it uses about 0.8 s of script time in total, split into slices of about 10 ms.

## 🔒 Privacy

Shamsi Dator collects nothing and makes **no network requests**. Settings live in the browser's extension storage, which your browser may sync between your own devices.

## 🛠️ Development

```bash
npm ci
npm test               # unit + DOM tests (Vitest)
npm run typecheck
npm run demo           # build, then try it at http://localhost:5178 (no install needed)
npm run package        # build + release/*.zip (+ source zip for AMO review)
npm run lint:firefox   # Mozilla's add-on linter
npm run images         # re-render the README and store images with headless Chrome
```

<details>
<summary><b>Project layout</b></summary>

```
src/core/        calendar math, formatter, date detector, settings (no browser APIs)
src/content/     content script: DOM walking, MutationObserver, tooltip
src/popup/       toolbar popup
src/options/     options page
src/shared/      storage wrapper and shared UI styles
scripts/         build, packaging, icons, images, reference-fixture generator
docs/            logo, README images and the scenes they are rendered from
store/           store-listing text and images (English and Persian)
tests/           Vitest tests and reference fixtures
```

</details>

## 🚧 Known limitations

- Dates without a year (`Dec 8`) are converted only when a `datetime` attribute supplies the year.
- Two-digit years (`12/08/26`) and non-English month names aren't detected yet.
- Closed shadow roots and cross-origin iframes are out of reach.
- The dotted underline needs the CSS Custom Highlight API (Chrome 105+, Firefox 140+).

## 🤝 Contributing

New formats, translations and bug reports are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 License

[MIT](LICENSE) © Shamsi Dator contributors

<div align="center">
<br>
<img src="docs/images/logo.svg" width="48" alt="">
<br>
<sub>Made with ☀️ for everyone who thinks in آذر, not December.</sub>
</div>
