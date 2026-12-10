import { describe, expect, it } from 'vitest';
import {
  DEFAULT_DETECT_OPTIONS,
  findDates,
  isRelativePhrase,
  isYearlessDate,
  parseDatetimeAttribute,
  type DetectOptions,
} from '../src/core/detector';

const opts = (o: Partial<DetectOptions> = {}): DetectOptions => ({ ...DEFAULT_DETECT_OPTIONS, ...o });
const ymd = (text: string, o?: Partial<DetectOptions>) =>
  findDates(text, opts(o)).map((m) => [m.text, `${m.date.year}-${m.date.month}-${m.date.day}`]);

describe('ISO / year-first', () => {
  it('finds plain ISO dates', () => {
    expect(ymd('Released 2026-12-08.')).toEqual([['2026-12-08', '2026-12-8']]);
    expect(ymd('2026/12/08 and 2026.1.5')).toEqual([
      ['2026/12/08', '2026-12-8'],
      ['2026.1.5', '2026-1-5'],
    ]);
  });

  it('keeps wall-clock time when there is no zone', () => {
    const [m] = findDates('at 2026-12-08T10:30:15 sharp');
    expect(m!.text).toBe('2026-12-08T10:30:15');
    expect(m!.time).toEqual({ hour: 10, minute: 30, second: 15 });
    expect(findDates('2026-12-08 09:05')[0]!.time).toEqual({ hour: 9, minute: 5 });
  });

  it('converts zoned times to the local zone', () => {
    const [m] = findDates('2026-12-08T22:30:00Z');
    const local = new Date(Date.UTC(2026, 11, 8, 22, 30));
    expect(m!.date).toEqual({ year: local.getFullYear(), month: local.getMonth() + 1, day: local.getDate() });
    expect(m!.time!.hour).toBe(local.getHours());
  });

  it('rejects impossible dates and non-dates', () => {
    expect(ymd('2026-02-30')).toEqual([]);
    expect(ymd('2026-13-01')).toEqual([]);
    expect(ymd('version 1.2026.12.08')).toEqual([]);
    expect(ymd('https://example.com/2026/12/08/post')).toEqual([]);
    expect(ymd('backup_2026-12-08.tar')).toEqual([]);
    expect(ymd('id 12026-12-08')).toEqual([]);
  });

  it('leaves Jalali dates alone', () => {
    expect(ymd('۱۴۰۵/۰۹/۱۷')).toEqual([]);
    expect(ymd('1405/09/17')).toEqual([]);
    expect(ymd('17/09/1405')).toEqual([]);
  });
});

describe('textual dates', () => {
  it('month first', () => {
    expect(ymd('Dec 8, 2026')).toEqual([['Dec 8, 2026', '2026-12-8']]);
    expect(ymd('December 8th 2026')).toEqual([['December 8th 2026', '2026-12-8']]);
    expect(ymd('Sept. 1, 2026')).toEqual([['Sept. 1, 2026', '2026-9-1']]);
    expect(ymd('updated on Tue, Dec 8, 2026 at noon')).toEqual([['Tue, Dec 8, 2026', '2026-12-8']]);
    expect(ymd('MAY 31 2026')).toEqual([['MAY 31 2026', '2026-5-31']]);
  });

  it('day first', () => {
    expect(ymd('8 December 2026')).toEqual([['8 December 2026', '2026-12-8']]);
    expect(ymd('the 8th of Dec, 2026')).toEqual([['8th of Dec, 2026', '2026-12-8']]);
    expect(ymd('08-Dec-2026')).toEqual([['08-Dec-2026', '2026-12-8']]);
    expect(ymd('Tuesday 8 December 2026')).toEqual([['Tuesday 8 December 2026', '2026-12-8']]);
  });

  it('rejects invalid days and partial words', () => {
    expect(ymd('Feb 29, 2026')).toEqual([]);
    expect(ymd('Feb 29, 2024')).toEqual([['Feb 29, 2024', '2024-2-29']]);
    expect(ymd('Decimal 8, 2026')).toEqual([]);
    expect(ymd('Dec 2026')).toEqual([]);
    expect(ymd('Dec 8')).toEqual([]);
  });
});

describe('numeric dates and ambiguity', () => {
  it('unambiguous values decide the order themselves', () => {
    expect(ymd('25/12/2026', { numericOrder: 'mdy' })).toEqual([['25/12/2026', '2026-12-25']]);
    expect(ymd('12/25/2026', { numericOrder: 'dmy' })).toEqual([['12/25/2026', '2026-12-25']]);
    expect(ymd('12/12/2026', { numericOrder: 'skip' })).toEqual([['12/12/2026', '2026-12-12']]);
  });

  it('ambiguous values follow the setting', () => {
    expect(ymd('12/08/2026', { numericOrder: 'mdy' })).toEqual([['12/08/2026', '2026-12-8']]);
    expect(ymd('12/08/2026', { numericOrder: 'dmy' })).toEqual([['12/08/2026', '2026-8-12']]);
    expect(ymd('12/08/2026', { numericOrder: 'skip' })).toEqual([]);
    expect(ymd('12/08/2026', { numericOrder: 'auto', autoPrefersMdy: true })).toEqual([['12/08/2026', '2026-12-8']]);
    expect(ymd('12/08/2026', { numericOrder: 'auto', autoPrefersMdy: false })).toEqual([['12/08/2026', '2026-8-12']]);
  });

  it('auto treats dotted dates as day-first', () => {
    expect(ymd('08.12.2026', { numericOrder: 'auto', autoPrefersMdy: true })).toEqual([['08.12.2026', '2026-12-8']]);
  });

  it('rejects impossible numeric dates', () => {
    expect(ymd('13/13/2026')).toEqual([]);
    expect(ymd('31/02/2026')).toEqual([]);
    expect(ymd('1.2.3.2026')).toEqual([]);
  });
});

describe('year range and multiple matches', () => {
  it('ignores years outside the range', () => {
    expect(ymd('1492-10-12')).toEqual([]);
    expect(ymd('Dec 8, 1650')).toEqual([]);
    expect(ymd('Dec 8, 1650', { minYear: 1600 })).toEqual([['Dec 8, 1650', '1650-12-8']]);
  });

  it('finds several dates in order without overlaps', () => {
    const t = 'From 2026-12-01 to Dec 8, 2026 (or 12/24/2026).';
    expect(findDates(t).map((m) => [m.text, t.slice(m.start, m.end)])).toEqual([
      ['2026-12-01', '2026-12-01'],
      ['Dec 8, 2026', 'Dec 8, 2026'],
      ['12/24/2026', '12/24/2026'],
    ]);
  });
});

describe('relative phrases and yearless dates', () => {
  it.each(['3 days ago', 'yesterday', 'just now', 'in 5 minutes', 'last week', '2h', 'a month ago'])(
    '"%s" is relative and not matched',
    (t) => {
      expect(isRelativePhrase(t)).toBe(true);
      expect(findDates(t)).toEqual([]);
    },
  );

  it('absolute dates are not relative', () => {
    expect(isRelativePhrase('Dec 8, 2026')).toBe(false);
    expect(isRelativePhrase('on Dec 8')).toBe(false);
  });

  it('detects yearless dates', () => {
    expect(isYearlessDate('Dec 8')).toBe(true);
    expect(isYearlessDate('on Dec 8')).toBe(true);
    expect(isYearlessDate('8 Dec')).toBe(true);
    expect(isYearlessDate('3 days ago')).toBe(false);
    expect(isYearlessDate('Dec 8, 2026')).toBe(false);
  });
});

describe('datetime attribute', () => {
  it('parses date-only values literally', () => {
    expect(parseDatetimeAttribute('2026-12-08')).toEqual({ date: { year: 2026, month: 12, day: 8 } });
  });
  it('parses zoned values to local time', () => {
    const r = parseDatetimeAttribute('2026-12-08T22:30:00Z')!;
    const local = new Date('2026-12-08T22:30:00Z');
    expect(r.date.day).toBe(local.getDate());
    expect(r.time!.hour).toBe(local.getHours());
  });
  it('rejects garbage', () => {
    expect(parseDatetimeAttribute('P3D')).toBeNull();
    expect(parseDatetimeAttribute('2026-02-30')).toBeNull();
  });
});
