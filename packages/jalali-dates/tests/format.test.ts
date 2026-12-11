import { describe, expect, it } from 'vitest';
import { formatJalali, isolateIfRtl, toLatinDigits, toPersianDigits } from '../src/format.js';
import { convertText, renderMatch } from '../src/convert.js';
import { DEFAULT_JALALI_DATES_SETTINGS, type JalaliDatesSettings } from '../src/settings.js';
import { DEFAULT_DETECT_OPTIONS } from '../src/detector.js';

const d = { year: 1405, month: 9, day: 17 };
const fmt = (pattern: string, o: Partial<JalaliDatesSettings> = {}) =>
  formatJalali(d, { pattern, digits: o.digits ?? 'persian', monthNames: o.monthNames ?? 'persian' });

describe('formatJalali', () => {
  it('formats tokens', () => {
    expect(fmt('d MMMM yyyy')).toBe('۱۷ آذر ۱۴۰۵');
    expect(fmt('yyyy/MM/dd')).toBe('۱۴۰۵/۰۹/۱۷');
    expect(fmt('yy/M/d', { digits: 'latin' })).toBe('05/9/17');
    expect(fmt('EEEE d MMMM yyyy')).toBe('سه‌شنبه ۱۷ آذر ۱۴۰۵');
    expect(fmt('EEEE d MMMM yyyy', { monthNames: 'finglish', digits: 'latin' })).toBe('Seshanbeh 17 Azar 1405');
  });
  it('supports quoted literals', () => {
    expect(fmt("d MMMM 'yyyy'", { digits: 'latin' })).toBe('17 آذر yyyy');
  });
});

describe('digits and bidi', () => {
  it('converts digits both ways', () => {
    expect(toPersianDigits('1405/09/17')).toBe('۱۴۰۵/۰۹/۱۷');
    expect(toLatinDigits('۱۴۰۵/۰۹/۱۷ ٣')).toBe('1405/09/17 3');
  });
  it('isolates only RTL output', () => {
    expect(isolateIfRtl('17 Azar 1405')).toBe('17 Azar 1405');
    expect(isolateIfRtl('۱۷ آذر')).toBe('⁧۱۷ آذر⁩');
  });
});

describe('convertText', () => {
  const latin: JalaliDatesSettings = { ...DEFAULT_JALALI_DATES_SETTINGS, digits: 'latin', monthNames: 'finglish' };
  it('replaces dates and records segments', () => {
    const r = convertText('Due Dec 8, 2026 or 2026-12-09.', latin, DEFAULT_DETECT_OPTIONS)!;
    expect(r.text).toBe('Due 17 Azar 1405 or 18 Azar 1405.');
    expect(r.segments.map((s) => [s.original, r.text.slice(s.start, s.end)])).toEqual([
      ['Dec 8, 2026', '17 Azar 1405'],
      ['2026-12-09', '18 Azar 1405'],
    ]);
  });
  it('returns null when nothing matches', () => {
    expect(convertText('3 days ago', latin, DEFAULT_DETECT_OPTIONS)).toBeNull();
  });
  it('appends the time when enabled', () => {
    expect(renderMatch({ date: { year: 2026, month: 12, day: 8 }, time: { hour: 9, minute: 5 } }, latin)).toBe(
      '17 Azar 1405 09:05',
    );
    expect(
      renderMatch({ date: { year: 2026, month: 12, day: 8 }, time: { hour: 9, minute: 5 } }, { ...latin, showTime: false }),
    ).toBe('17 Azar 1405');
  });
});
