# @persian-everywhere/jalali-dates

Persian (Jalali/Shamsi) date conversion, detection, and formatting for web pages. Framework-free, pure TypeScript, no browser APIs.

## Features

- **Accurate calendar math**: Borkowski's break-table algorithm (astronomical leap-year rule). Correct for 1403 (leap), 1404 (common), 1408 (leap). Valid for Jalali years −61 to 3177.
- **Date detection in text**: ISO, month-first, day-first, numeric formats. Handles time zones. Skips relative phrases, Jalali dates, URLs, code.
- **Flexible formatting**: Pattern tokens (yyyy, MMMM, dd, EEEE), Persian/Finglish month names, Persian/Latin digits, bidi isolation.
- **Zero dependencies**: Pure TypeScript, runs in Node, browsers, workers.
- **Well tested**: Cross-checked against jdatetime, convertdate, ICU. 64 unit tests.

## Install

```bash
npm i @persian-everywhere/jalali-dates
```

## Usage

```ts
import {
  toJalali,
  findDates,
  formatJalali,
  convertText,
  type JalaliDatesSettings,
} from '@persian-everywhere/jalali-dates';

// Convert a single Gregorian date to Jalali
const jalali = toJalali(2026, 12, 8);
// { year: 1405, month: 9, day: 17 }

// Find all dates in a string
const matches = findDates('Posted Dec 8, 2026 and 2026-12-09');
// [
//   { text: 'Dec 8, 2026', date: { year: 2026, month: 12, day: 8 }, kind: 'textual' },
//   { text: '2026-12-09', date: { year: 2026, month: 12, day: 9 }, kind: 'iso' }
// ]

// Format a Jalali date
formatJalali(jalali, { pattern: 'd MMMM yyyy', digits: 'persian', monthNames: 'persian' });
// '۱۷ آذر ۱۴۰۵'

// Convert all dates in a text (pipeline: detect → format)
const settings: JalaliDatesSettings = {
  enabled: true,
  pattern: 'd MMMM yyyy',
  digits: 'persian',
  monthNames: 'persian',
  showTime: true,
  numericOrder: 'auto',
  underline: true,
  tooltip: true,
  excludedSites: [],
};

const result = convertText('Due Dec 8, 2026 or 2026-12-09.', settings, { numericOrder: 'auto', autoPrefersMdy: true, minYear: 1700, maxYear: 2299 });
// { text: 'Due ۱۷ آذر ۱۴۰۵ or ۱۸ آذر ۱۴۰۵.', segments: [...] }
```

## API

### Calendar (`jalali.ts`)

| Function | Description |
|----------|-------------|
| `toJalali(gy, gm, gd)` | Gregorian → Jalali |
| `toGregorian(jy, jm, jd)` | Jalali → Gregorian |
| `isJalaliLeapYear(jy)` | Check leap year |
| `jalaliMonthLength(jy, jm)` | Days in month |
| `isValidJalali / isValidGregorian` | Validate dates |
| `jalaliWeekday(jdn)` | Day of week (0=Saturday) |

### Detection (`detector.ts`)

| Function | Description |
|----------|-------------|
| `findDates(text, opts)` | Find all dates, sorted, no overlaps |
| `mightContainDate(text)` | Cheap pre-check |
| `parseDatetimeAttribute(str)` | Parse HTML `datetime` attribute |
| `isRelativePhrase(text)` | Detect "3 days ago" etc. |
| `isYearlessDate(text)` | Detect "Dec 8" etc. |

### Formatting (`format.ts`)

| Function | Description |
|----------|-------------|
| `formatJalali(date, opts)` | Format with pattern |
| `formatTime(h, m, s, digits)` | Format time of day |
| `toPersianDigits(str)` | ASCII → Persian digits |
| `toLatinDigits(str)` | Persian/Arabic → ASCII digits |
| `isolateIfRtl(str)` | Wrap RTL text in RLI/PDI |

### Conversion Pipeline (`convert.ts`)

| Function | Description |
|----------|-------------|
| `detectOptionsFor(settings, autoPrefersMdy)` | Bridge settings → detect options |
| `renderMatch(match, settings)` | Format single match |
| `convertText(text, settings, detect)` | Full pipeline, returns `{ text, segments }` |

### Settings (`settings.ts`)

```ts
interface JalaliDatesSettings {
  enabled: boolean;
  pattern: string;
  digits: 'persian' | 'latin';
  monthNames: 'persian' | 'finglish';
  showTime: boolean;
  numericOrder: 'auto' | 'mdy' | 'dmy' | 'skip';
  underline: boolean;
  tooltip: boolean;
  excludedSites: string[];
}
```

## Testing

```bash
npm test          # Run all tests
npm run typecheck # TypeScript check
npm run check     # Both
```

## License

MIT