import { describe, expect, it } from 'vitest';
import {
  gregorianToJdn,
  isJalaliLeapYear,
  isValidGregorian,
  isValidJalali,
  jalaliMonthLength,
  jalaliWeekday,
  jdnToGregorian,
  jdnToJalali,
  toGregorian,
  toJalali,
} from '../src/core/jalali';
import refYears from './fixtures/reference-years.json';
import jdtSamples from './fixtures/jdatetime-samples.json';

const iso = (y: number, m: number, d: number) =>
  `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/**
 * Independent source #3: the ICU Persian calendar shipped with Node/V8.
 * Returns [jy, jm, jd] for a Gregorian date.
 */
const icu = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  timeZone: 'UTC',
});
function icuJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const date = new Date(Date.UTC(2000, 0, 1));
  date.setUTCFullYear(gy, gm - 1, gd);
  const parts = Object.fromEntries(icu.formatToParts(date).map((p) => [p.type, p.value]));
  return [Number(parts.year), Number(parts.month), Number(parts.day)];
}

describe('hand-checked anchors (official Iranian calendar)', () => {
  // Nowruz (1 Farvardin) as published by the Iranian calendar authority.
  const nowruz: Array<[number, string]> = [
    [1300, '1921-03-21'],
    [1357, '1978-03-21'],
    [1395, '2016-03-20'],
    [1396, '2017-03-21'],
    [1397, '2018-03-21'],
    [1398, '2019-03-21'],
    [1399, '2020-03-20'],
    [1400, '2021-03-21'],
    [1401, '2022-03-21'],
    [1402, '2023-03-21'],
    [1403, '2024-03-20'],
    [1404, '2025-03-21'],
    [1405, '2026-03-21'],
  ];
  it.each(nowruz)('Nowruz %i is %s', (jy, g) => {
    const r = toGregorian(jy, 1, 1);
    expect(iso(r.year, r.month, r.day)).toBe(g);
  });

  it('converts well-known dates', () => {
    expect(toJalali(2026, 12, 8)).toEqual({ year: 1405, month: 9, day: 17 });
    expect(toJalali(1979, 2, 11)).toEqual({ year: 1357, month: 11, day: 22 });
    expect(toJalali(2000, 1, 1)).toEqual({ year: 1378, month: 10, day: 11 });
    expect(toJalali(2024, 2, 29)).toEqual({ year: 1402, month: 12, day: 10 });
    expect(toGregorian(1403, 12, 30)).toEqual({ year: 2025, month: 3, day: 20 });
  });
});

describe('leap years', () => {
  // These are the years the old 2820-year arithmetic rule gets wrong.
  it('1403 is leap, 1404 is not, 1408 is leap', () => {
    expect(isJalaliLeapYear(1403)).toBe(true);
    expect(isJalaliLeapYear(1404)).toBe(false);
    expect(isJalaliLeapYear(1407)).toBe(false);
    expect(isJalaliLeapYear(1408)).toBe(true);
  });

  it('known leap years between 1370 and 1420', () => {
    const leaps = [];
    for (let y = 1370; y <= 1420; y++) if (isJalaliLeapYear(y)) leaps.push(y);
    expect(leaps).toEqual([1370, 1375, 1379, 1383, 1387, 1391, 1395, 1399, 1403, 1408, 1412, 1416, 1420]);
  });

  it('Esfand 30 exists only in leap years', () => {
    expect(isValidJalali(1403, 12, 30)).toBe(true);
    expect(isValidJalali(1404, 12, 30)).toBe(false);
    expect(isValidJalali(1408, 12, 30)).toBe(true);
    expect(() => toGregorian(1404, 12, 30)).toThrow(RangeError);
    expect(jalaliMonthLength(1404, 12)).toBe(29);
    expect(jalaliMonthLength(1408, 12)).toBe(30);
  });

  it('Gregorian Feb 29 handling', () => {
    expect(isValidGregorian(2024, 2, 29)).toBe(true);
    expect(isValidGregorian(2026, 2, 29)).toBe(false);
    expect(isValidGregorian(1900, 2, 29)).toBe(false);
    expect(isValidGregorian(2000, 2, 29)).toBe(true);
  });
});

describe('Nowruz boundaries', () => {
  const cases: Array<[string, string, string]> = [
    // [last day of year, Nowruz, Gregorian date of Nowruz]
    ['1402-12-29', '1403-01-01', '2024-03-20'],
    ['1403-12-30', '1404-01-01', '2025-03-21'],
    ['1404-12-29', '1405-01-01', '2026-03-21'],
    ['1407-12-29', '1408-01-01', '2029-03-20'],
    ['1408-12-30', '1409-01-01', '2030-03-21'],
  ];
  it.each(cases)('%s → %s on %s', (last, first, g) => {
    const [gy, gm, gd] = g.split('-').map(Number) as [number, number, number];
    const j = toJalali(gy, gm, gd);
    expect(iso(j.year, j.month, j.day)).toBe(first);
    const prev = jdnToJalali(gregorianToJdn(gy, gm, gd) - 1);
    expect(iso(prev.year, prev.month, prev.day)).toBe(last);
  });
});

describe('cross-check: jdatetime + convertdate (Python, fixtures)', () => {
  it('leap years and Nowruz agree with both libraries for 1200–1600', () => {
    const disagreements: number[] = [];
    for (const row of refYears.years) {
      const ours = toGregorian(row.jy, 1, 1);
      const ourNowruz = iso(ours.year, ours.month, ours.day);
      const ourLeap = isJalaliLeapYear(row.jy);
      // jdatetime must match everywhere.
      expect([row.jy, ourLeap, ourNowruz]).toEqual([row.jy, row.jdatetime.leap, row.jdatetime.nowruz]);
      if (row.convertdate.leap !== ourLeap || row.convertdate.nowruz !== ourNowruz) {
        disagreements.push(row.jy);
      }
    }
    // convertdate uses an arithmetic rule that drifts from the astronomical
    // calendar far from the present; it must agree across the modern era.
    expect(disagreements.filter((y) => y >= 1300 && y <= 1500)).toEqual([]);
  });

  it(`matches ${jdtSamples.samples.length} jdatetime samples (1900–2100)`, () => {
    for (const [g, j] of jdtSamples.samples as Array<[string, string]>) {
      const [gy, gm, gd] = g.split('-').map(Number) as [number, number, number];
      const r = toJalali(gy, gm, gd);
      expect(`${g} → ${iso(r.year, r.month, r.day)}`).toBe(`${g} → ${j}`);
    }
  }, 30_000);
});

describe('cross-check: ICU Persian calendar (Intl)', () => {
  // ICU uses the plain 33-year arithmetic rule. It matches the astronomical
  // calendar until 1502, which ICU treats as a common year while Borkowski,
  // jdatetime and convertdate all make it leap. Compare up to that point.
  it('agrees on every day from 1900-01-01 to 2124-03-19 (Jalali 1278–1502)', () => {
    const start = gregorianToJdn(1900, 1, 1);
    const end = gregorianToJdn(2124, 3, 19);
    let mismatches = 0;
    for (let jdn = start; jdn <= end; jdn++) {
      const g = jdnToGregorian(jdn);
      const ours = jdnToJalali(jdn);
      const [y, m, d] = icuJalali(g.year, g.month, g.day);
      if (ours.year !== y || ours.month !== m || ours.day !== d) {
        mismatches++;
        if (mismatches < 5) console.error('ICU mismatch', g, ours, [y, m, d]);
      }
    }
    expect(mismatches).toBe(0);
  }, 60_000);

  it('documents the known ICU divergence at 1502', () => {
    expect(isJalaliLeapYear(1502)).toBe(true);
    expect(icuJalali(2124, 3, 20)).toEqual([1503, 1, 1]);
    expect(toJalali(2124, 3, 20)).toEqual({ year: 1502, month: 12, day: 30 });
  });
});

describe('round trip', () => {
  it('Gregorian → Jalali → Gregorian for every day in 1000–3000', () => {
    const start = gregorianToJdn(1000, 1, 1);
    const end = gregorianToJdn(3000, 12, 31);
    let prev = jdnToJalali(start - 1);
    for (let jdn = start; jdn <= end; jdn++) {
      const g = jdnToGregorian(jdn);
      if (gregorianToJdn(g.year, g.month, g.day) !== jdn) throw new Error(`JDN round trip failed at ${jdn}`);
      const j = toJalali(g.year, g.month, g.day);
      const back = toGregorian(j.year, j.month, j.day);
      if (back.year !== g.year || back.month !== g.month || back.day !== g.day) {
        throw new Error(`round trip failed at ${iso(g.year, g.month, g.day)}`);
      }
      // Consecutive days must be consecutive Jalali dates (no gaps, no repeats).
      const expectedNext =
        prev.day < jalaliMonthLength(prev.year, prev.month)
          ? { year: prev.year, month: prev.month, day: prev.day + 1 }
          : prev.month < 12
            ? { year: prev.year, month: prev.month + 1, day: 1 }
            : { year: prev.year + 1, month: 1, day: 1 };
      if (j.year !== expectedNext.year || j.month !== expectedNext.month || j.day !== expectedNext.day) {
        throw new Error(`discontinuity at ${iso(g.year, g.month, g.day)}`);
      }
      prev = j;
    }
  }, 60_000);

  it('every valid Jalali date 1300–1500 survives Jalali → Gregorian → Jalali', () => {
    for (let y = 1300; y <= 1500; y++) {
      for (let m = 1; m <= 12; m++) {
        for (let d = 1; d <= jalaliMonthLength(y, m); d++) {
          const g = toGregorian(y, m, d);
          const j = toJalali(g.year, g.month, g.day);
          if (j.year !== y || j.month !== m || j.day !== d) throw new Error(`failed at ${y}/${m}/${d}`);
        }
      }
    }
  }, 30_000);
});

describe('weekday and validation', () => {
  it('weekday index is Saturday-first', () => {
    // 2026-12-08 is a Tuesday → سه‌شنبه → index 3.
    expect(jalaliWeekday(gregorianToJdn(2026, 12, 8))).toBe(3);
    // 2026-12-12 is a Saturday → شنبه → index 0.
    expect(jalaliWeekday(gregorianToJdn(2026, 12, 12))).toBe(0);
    // 2026-12-11 is a Friday → جمعه → index 6.
    expect(jalaliWeekday(gregorianToJdn(2026, 12, 11))).toBe(6);
  });

  it('rejects invalid dates', () => {
    expect(() => toJalali(2026, 2, 30)).toThrow(RangeError);
    expect(() => toJalali(2026, 13, 1)).toThrow(RangeError);
    expect(() => toGregorian(1405, 7, 31)).toThrow(RangeError);
    expect(() => toGregorian(1405, 0, 1)).toThrow(RangeError);
    expect(() => toGregorian(5000, 1, 1)).toThrow(RangeError);
  });
});
