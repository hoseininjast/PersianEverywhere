# Contributing to Persian Everywhere

Thanks for helping! Bug reports, new date formats, translations and fixes are all welcome.

## Getting started

```bash
git clone <your fork>
cd persian-everywhere
npm ci
npm test          # all workspaces
npm run demo      # http://localhost:5178: demo page + popup, no install needed
```

Use Node 22 or newer. To try the real extension, run `npm run build` and load `apps/extension/dist/chrome` (or `apps/extension/dist/firefox/manifest.json`) as described in the README. After each rebuild, click *Reload* on the extension.

## Where things live

This is an npm-workspaces monorepo. The extension is one app that uses three reusable packages:

| Path | What |
| --- | --- |
| `packages/jalali-dates/src/jalali.ts` | Calendar conversion. Pure functions, no DOM |
| `packages/jalali-dates/src/detector.ts` | Finds Gregorian dates in a string |
| `packages/jalali-dates/src/format.ts` | Jalali output patterns, digits, bidi isolation |
| `packages/text-fixer/src/` | Arabic → Persian letters, digit and punctuation normalization |
| `packages/rtl-detect/src/` | RTL detection, `dir` management, Vazirmatn font CSS and observer |
| `apps/extension/src/content/` | Content script: module registry, page converter, typing fixer, RTL module |
| `apps/extension/src/shared/` | Modular settings, storage wrapper and shared UI styles |
| `apps/extension/src/popup`, `main.ts` in `options` | Extension UI |
| `apps/extension/scripts/` | Build, packaging and manifest generation |
| `scripts/` | Demo server, icons, images, reference-fixture generator |

Package code must stay free of browser-extension APIs so it can be unit-tested in Node; only the observer/font helpers touch the DOM, and they take a `Document` or element as an argument.

## Guidelines

- **Add a test for every change in behaviour.** Detector changes need positive and negative cases in `packages/jalali-dates/tests/detector.test.ts`. False positives (converting something that isn't a date) are worse than misses.
- **Calendar changes** must keep every check in `packages/jalali-dates/tests/jalali.test.ts` passing. If you change the algorithm, regenerate the reference fixtures with `scripts/reference/generate_fixtures.py` (see its docstring). Do not edit the JSON by hand.
- **Performance matters.** The content script runs on every page. Avoid per-node work that isn't needed, keep `mightContainDate` as a cheap pre-filter, and never add synchronous layout reads (`getBoundingClientRect`, `offsetWidth`) to the scanning path.
- **Don't restructure the page DOM.** Date conversion only changes `Text.data`; that is what keeps framework-managed pages working. The RTL module only writes `dir` and `style.fontFamily`, and marks what it owns with `data-*` attributes so it can undo exactly that.
- **Keep modules independent.** The registry starts each module in its own `try`/`catch`. A new module must not throw into, or reach into, the others.
- **Preserve typing state.** Text-field fixes must keep using `setRangeText(…, 'preserve')` (or an equivalent) so the caret and undo history survive.
- **Permissions:** don't add any without discussing it in an issue first.
- Run `npm run check` (typecheck + tests) and `npm run build && npm run lint:firefox` before opening a pull request.
- Keep commits small, with a short imperative subject line ("Add support for …").

## Working on one package

```bash
npm test -w @persian-everywhere/jalali-dates
npm run typecheck -w @persian-everywhere/text-fixer
npm run build:packages          # compile all three packages to dist/ + .d.ts
```

The extension resolves the packages straight from their `src/` during development (Vite aliases and TypeScript `paths`), so you don't need to build a package to see your change in the extension.

## Adding a date format

1. Add the pattern to `packages/jalali-dates/src/detector.ts`. Reuse the `LEFT`/`RIGHT` boundary guards.
2. Add tests: the new format, near-misses that must *not* match, and overlaps with existing formats.
3. Add an example to `demo/index.html` and to the format table in both READMEs.

## Images

The README and store images are rendered from `docs/scenes/*.html` with headless Chrome: run `npm run images` after a UI change. Set `CHROME=/path/to/chrome` if Chrome isn't installed in the usual place. Don't edit the PNGs by hand.

## Translations

The store and manifest strings live in `apps/extension/public/_locales/<lang>/messages.json` and `store/listing.md`. The README has English and Persian versions. Please keep them in sync when you change one.

## Releasing (maintainers)

1. Bump `version` in `apps/extension/package.json` (the extension release version).
2. Run `npm run package`. The zips appear in `release/`:
   - `persian-everywhere-chrome-v*.zip`
   - `persian-everywhere-firefox-v*.zip`
   - `persian-everywhere-source-v*.zip` (Mozilla asks for the source because the code is bundled)
3. Upload the Chrome zip to the Chrome Web Store. Upload the Firefox and source zips together to AMO.

### Publishing the packages

The three packages under `packages/` are published independently. Build them, then publish each one:

```bash
npm run build:packages
npm publish -w @persian-everywhere/jalali-dates
npm publish -w @persian-everywhere/text-fixer
npm publish -w @persian-everywhere/rtl-detect
```

Publish patches as needed, and keep the extension's dependency range (`"*"`) working with the published versions.
