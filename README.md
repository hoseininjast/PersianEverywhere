<div align="center">

<img src="docs/images/banner.png" alt="Persian Everywhere: Jalali dates, Persian typing and RTL, on every page" width="100%">

<br>

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-ea580c?style=for-the-badge&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
[![Chrome](https://img.shields.io/badge/Chrome-111%2B-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](#-install)
[![Firefox](https://img.shields.io/badge/Firefox-142%2B-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](#-install)
[![License: MIT](https://img.shields.io/badge/License-MIT-16a34a?style=for-the-badge)](LICENSE)

[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](tsconfig.base.json)
[![Vite](https://img.shields.io/badge/built%20with-Vite-646CFF?logo=vite&logoColor=white)](apps/extension/scripts/build.mjs)
[![Tests](https://img.shields.io/badge/tests-210%20passing-brightgreen?logo=vitest&logoColor=white)](#-development)
[![Packages](https://img.shields.io/badge/npm-3%20packages-CB3837?logo=npm&logoColor=white)](#-packages)
[![Privacy](https://img.shields.io/badge/tracking-zero-black)](#-privacy)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-ff69b4)](CONTRIBUTING.md)

**[Features](#-features)** · **[Install](#-install)** · **[Usage](#-usage)** · **[Packages](#-packages)** · **[How it works](#-how-it-works)** · **[Contributing](CONTRIBUTING.md)** · **[فارسی](README.fa.md)**

</div>

---

**Persian Everywhere** is a browser extension for Chrome and Firefox that makes the Persian web feel native. It does three things, each of which you can switch on or off independently:

1. **Jalali dates** — rewrites Gregorian dates on the pages you visit into the **Jalali (Solar Hijri / Shamsi) calendar**, so `Dec 8, 2026` reads `۱۷ آذر ۱۴۰۵`.
2. **Persian typing** — fixes Arabic `ي`/`ك` to Persian `ی`/`ک`, normalizes digits and punctuation while you type in any text box.
3. **RTL & Persian font** — detects Persian/Arabic text blocks and gives them correct `dir="rtl"` direction and the Vazirmatn typeface.

<p align="center">
  <img src="docs/images/before-after.png" alt="A GitHub-style releases page before and after Persian Everywhere, with a tooltip showing the original date" width="100%">
</p>

## 💡 Why another Persian extension?

| | |
| --- | --- |
| 🧰 **Three modules, one install** | Date conversion, typing fixes and RTL are usually three separate extensions. Persian Everywhere bundles them with per-module and per-site toggles, and one MIT-licensed TypeScript codebase builds for both Chrome and Firefox. |
| 🧩 **It doesn't break pages** | It edits text nodes in place and never adds elements or wrappers. React, Gmail and GitHub keep working, every change is reversible instantly, and `datetime` attributes (GitHub's `relative-time`) supply the year when the visible text has none. |
| 🎯 **Its leap years are right** | The calendar uses the astronomical leap-year rule (1403 leap, 1404 common, 1408 leap). Tests check it against three independent references, every single day. |
| 📦 **The logic is reusable** | The three jobs are published as separate npm packages, so any web app or extension can use them without the browser extension. |

## ✨ Features

<table>
<tr>
<td width="330" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/popup-dark.png">
  <img src="docs/images/popup-light.png" alt="The Persian Everywhere popup: module switches, today's Jalali date, a per-site switch, quick settings and a date converter" width="320">
</picture>
</td>
<td valign="top">

**📅 Jalali dates**
- Detects ISO, month-first, day-first and numeric dates. See the [format table](#-supported-formats)
- Reads `datetime` on `<time>`, `<relative-time>`, `<local-time>` and `<time-ago>`, including open shadow roots
- Hover a converted date to see the original
- Leaves alone relative phrases ("3 days ago"), inputs, textareas, `<code>`/`<pre>`, code editors, `contenteditable`, URLs and file names
- Stays fast on heavy, live pages: a throttled `MutationObserver` and 10 ms work slices

**⌨️ Persian typing**
- Arabic `ي` → `ی` and `ك` → `ک`, wherever they appear
- Optional digit normalization: Persian `۱۲۳`, Latin `123`, or leave digits alone
- Persian punctuation: `?` → `؟` and `,` → `،`
- Two modes: fix after every space/punctuation mark, or fix the whole field with a shortcut (default <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F</kbd>)
- Skips passwords, emails, URLs, search boxes and code editors; caret and undo history are preserved

**↔️ RTL & Persian font**
- Applies `dir="rtl"` to blocks that are predominantly Persian/Arabic
- Optionally applies the bundled Vazirmatn font to those blocks — no external requests
- Never overrides a direction the page set explicitly
- Skips code blocks, `<pre>`, textareas and code editors

**In the popup**
- ☀️ Today's date in Jalali
- 🔌 A switch for each module, and one for the current site, with instant effect (no reload)
- 🎨 Quick date format, digits, month names and numeric-order settings
- 🔄 Two-way Gregorian ⇄ Jalali converter

</td>
</tr>
</table>

### 📋 Supported date formats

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

**From a CI build:** every CI run uploads `persian-everywhere-chrome-*.zip` and `persian-everywhere-firefox-*.zip` as artifacts.

**From source:**

```bash
npm ci
npm run package        # → apps/extension/dist/{chrome,firefox} and release/*.zip
```

<details>
<summary><b>Chrome, Edge, Brave, Arc…</b></summary>

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked** and choose `apps/extension/dist/chrome`.

</details>

<details>
<summary><b>Firefox 142+</b></summary>

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…**.
3. Choose `apps/extension/dist/firefox/manifest.json`.

</details>

## 🧭 Usage

Click the ☀️ icon in the toolbar.

| Control | What it does |
| --- | --- |
| Module switches | Turn Jalali dates, Persian typing and RTL/font on or off everywhere |
| **On this site** | Turns all modules off or on for the current site, instantly |
| Format · Digits · Month names | Quick date-output settings |
| *12/08/2026 means* | How ambiguous numeric dates are read |
| Convert a date | Pick a Gregorian date or type a Jalali one. The other follows |
| All settings… | Opens the full options page |

The options page is where the per-module settings live:

<details>
<summary><b>📅 Jalali dates</b></summary>

- Pattern presets or your own pattern (`EEEE d MMMM yyyy`)
- Persian `۱۴۰۵` or Latin `1405` digits; Persian `آذر` or Finglish `Azar` month names
- The underline and tooltip switches, time display, and numeric-date order
- A list of excluded sites

</details>

<details>
<summary><b>⌨️ Persian typing</b></summary>

- Arabic yeh/kaf fix, digit mode (Persian, Latin, off), punctuation fix
- Fix after space/punctuation or on a shortcut, with a configurable shortcut
- A list of excluded sites

</details>

<details>
<summary><b>↔️ RTL & Persian font</b></summary>

- `dir="rtl"` detection on or off
- Vazirmatn font on or off, with a custom font-family name
- Minimum text length before a block is considered
- A list of excluded sites

</details>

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

Each module keeps its own exclusions. All of them accept:

| Pattern | Matches |
| --- | --- |
| `example.com` | the site and all its subdomains |
| `*.example.com` | only the subdomains |
| `=www.example.com` | exactly that host |

</details>

<p align="center">
  <img src="docs/images/options.png" alt="The options page, with sections for each module" width="560">
</p>

## 📚 Packages

The three modules are also published as standalone npm packages. They are framework-free, have no browser dependencies (beyond the DOM for the observer helpers), and ship ESM + type definitions.

| Package | What it does |
| --- | --- |
| [`@persian-everywhere/jalali-dates`](packages/jalali-dates) | Convert Gregorian dates to Jalali, find and format dates in text |
| [`@persian-everywhere/text-fixer`](packages/text-fixer) | Arabic → Persian letters, digit and punctuation normalization |
| [`@persian-everywhere/rtl-detect`](packages/rtl-detect) | RTL detection, `dir` management, Vazirmatn font CSS |

```bash
npm i @persian-everywhere/jalali-dates @persian-everywhere/text-fixer @persian-everywhere/rtl-detect
```

## 🎯 Accuracy

[`packages/jalali-dates/src/jalali.ts`](packages/jalali-dates/src/jalali.ts) implements **Borkowski's break-table algorithm** and converts through Julian Day Numbers. It is valid for Jalali years −61 to 3177. [`packages/jalali-dates/tests/jalali.test.ts`](packages/jalali-dates/tests/jalali.test.ts) checks it against:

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
    subgraph content["Content script — one registry, three independent modules"]
        direction TB
        A[Page loads<br/>or changes] -->|MutationObserver| B[Module registry]
        B --> J[Jalali dates]
        B --> T[Persian typing]
        B --> R[RTL detect]
        J --> J1[Detector →<br/>Jalali converter →<br/>formatter]
        J1 --> J2[Text.data rewritten<br/>+ underline / tooltip]
        T --> T1[field value fixed<br/>on space or shortcut]
        R --> R1[dir="rtl"<br/>+ Vazirmatn]
    end
    S[Settings<br/>per module, per site] --> B
```

- **Error isolation.** Each module starts and stops on its own through a small registry, inside `try`/`catch`. A failure in one module is logged and the other two keep working.
- **In-place edits.** Date conversion changes only `Text.data`, so framework-owned nodes stay valid. When a framework rewrites the text, the observer notices and converts it again.
- **Reversible.** Every change is recorded or marked with a data attribute, so switching a module or a site off restores the page immediately.
- **Typing without breaking undo.** Field fixes use `setRangeText(…, 'preserve')`, so the caret and the browser's undo history survive.
- **Cheap decoration.** The date underline uses the CSS Custom Highlight API with `StaticRange`s, and the tooltip is one shadow-DOM element positioned with `position: fixed`.
- **Self-contained font.** Vazirmatn (OFL) is bundled as a base64 data URI generated at build time, so applying it needs no network request.

## 🔒 Privacy

Persian Everywhere collects nothing and makes **no network requests**. Settings live in the browser's extension storage, which your browser may sync between your own devices.

## 🛠️ Development

The repo is an npm-workspaces monorepo. Use Node 22 or newer.

```bash
npm ci
npm run test           # every workspace (Vitest)
npm run typecheck      # every workspace
npm run build          # build the extension → apps/extension/dist/{chrome,firefox}
npm run build:packages # compile the three packages to dist/ + .d.ts
npm run demo           # build, then try it at http://localhost:5178 (no install needed)
npm run package        # build + release/*.zip (+ source zip for AMO review)
npm run lint:firefox   # Mozilla's add-on linter
npm run images         # re-render the README and store images with headless Chrome
```

<details>
<summary><b>Project layout</b></summary>

```
packages/
  jalali-dates/      calendar math, formatter, date detector, settings helpers
  text-fixer/        Arabic→Persian letters, digits, punctuation, field fixing
  rtl-detect/        RTL detection, dir management, Vazirmatn font CSS
apps/
  extension/         the browser extension
    src/content/     content script: module registry, page converter, typing, RTL
    src/popup/       toolbar popup
    src/options/     options page
    src/shared/      modular settings, storage wrapper, shared UI styles
    scripts/         build, packaging, manifests
scripts/             demo server, icons, images, reference-fixture generator
docs/                logo, README images and the scenes they are rendered from
store/               store-listing text and images (English and Persian)
```

Each package owns its tests next to its source (`packages/*/tests`); the extension's tests are in `apps/extension/tests`.

</details>

## 🚧 Known limitations

- Dates without a year (`Dec 8`) are converted only when a `datetime` attribute supplies the year.
- Two-digit years (`12/08/26`) and non-English month names aren't detected yet.
- The typing fixer runs on space or on a shortcut; there is no live per-keystroke correction of the word you are still typing.
- Closed shadow roots and cross-origin iframes are out of reach.
- The date underline needs the CSS Custom Highlight API (Chrome 105+, Firefox 140+).

## 🤝 Contributing

New formats, translations and bug reports are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 License

[MIT](LICENSE) © Persian Everywhere contributors. Vazirmatn is licensed under the [SIL Open Font License](apps/extension/assets/OFL.txt).

<div align="center">
<br>
<img src="docs/images/logo.svg" width="48" alt="">
<br>
<sub>Made with ☀️ for everyone who thinks in آذر, not December.</sub>
</div>
