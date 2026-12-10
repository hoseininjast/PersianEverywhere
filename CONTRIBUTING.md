# Contributing to Shamsi Dator

Thanks for helping! Bug reports, new date formats, translations and fixes are all welcome.

## Getting started

```bash
git clone <your fork>
cd shamsi-dator
npm ci
npm test
npm run demo   # http://localhost:5178: demo page + popup, no install needed
```

Use Node 22 or newer. To try the real extension, run `npm run build` and load `dist/chrome` (or `dist/firefox/manifest.json`) as described in the README. After each rebuild, click *Reload* on the extension.

## Where things live

| Path | What |
| --- | --- |
| `src/core/jalali.ts` | Calendar conversion. Pure functions, no DOM |
| `src/core/detector.ts` | Finds Gregorian dates in a string |
| `src/core/format.ts` | Jalali output patterns, digits, bidi isolation |
| `src/core/settings.ts` | Settings shape, defaults, site matching |
| `src/content/page-converter.ts` | Walks and observes the page, replaces text, reverts |
| `src/content/tooltip.ts` | The hover tooltip |
| `src/popup`, `src/options` | Extension UI |
| `scripts/` | Build, packaging, icon generation, reference fixtures |

The code in `src/core` must stay free of browser-extension APIs so it can be unit-tested in Node.

## Guidelines

- **Add a test for every change in behaviour.** Detector changes need positive and negative cases in `tests/detector.test.ts`. False positives (converting something that isn't a date) are worse than misses.
- **Calendar changes** must keep every check in `tests/jalali.test.ts` passing. If you change the algorithm, regenerate the reference fixtures with `scripts/reference/generate_fixtures.py` (see its docstring). Do not edit the JSON by hand.
- **Performance matters.** The content script runs on every page. Avoid per-node work that isn't needed, keep `mightContainDate` as a cheap pre-filter, and never add synchronous layout reads (`getBoundingClientRect`, `offsetWidth`) to the scanning path.
- **Don't restructure the page DOM.** Conversions only change `Text.data`. That is what keeps framework-managed pages working.
- **Permissions:** don't add any without discussing it in an issue first.
- Run `npm run check` (typecheck + tests) and `npm run build && npm run lint:firefox` before opening a pull request.
- Keep commits small, with a short imperative subject line ("Add support for …").

## Adding a date format

1. Add the pattern to `src/core/detector.ts`. Reuse the `LEFT`/`RIGHT` boundary guards.
2. Add tests: the new format, near-misses that must *not* match, and overlaps with existing formats.
3. Add an example to `demo/index.html` and to the format table in both READMEs.

## Images

The README and store images are rendered from `docs/scenes/*.html` with headless Chrome: run `npm run images` after a UI change. Set `CHROME=/path/to/chrome` if Chrome isn't installed in the usual place. Don't edit the PNGs by hand.

## Translations

The store and manifest strings live in `public/_locales/<lang>/messages.json` and `store/listing.md`. The README has English and Persian versions. Please keep them in sync when you change one.

## Releasing (maintainers)

1. Bump `version` in `package.json`.
2. Run `npm run package`. The zips appear in `release/`.
3. Upload `shamsi-dator-chrome-v*.zip` to the Chrome Web Store, and `shamsi-dator-firefox-v*.zip` together with `shamsi-dator-source-v*.zip` to AMO. Mozilla asks for the source because the code is bundled.
4. Tag the commit `vX.Y.Z`.

## Code of conduct

Be kind and assume good intent. Harassment of any kind is not accepted.
