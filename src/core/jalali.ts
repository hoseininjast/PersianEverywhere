/**
 * Gregorian ↔ Jalali (Solar Hijri / Shamsi) conversion.
 *
 * The leap-year rule follows Kazimierz M. Borkowski's method ("The Persian
 * calendar for 3000 years", Earth, Moon and Planets 74, 1996): a table of
 * "break" years marks where the 33-year sub-cycles shift, which matches the
 * astronomical calendar Iran actually uses (vernal equinox at Tehran's
 * meridian) far better than the old 2820-year arithmetic rule. It gives the
 * correct answers for the years that most simple formulas get wrong, for
 * example 1403 (leap), 1404 (common) and 1408 (leap).
 *
 * Valid for Jalali years -61 .. 3177 (Gregorian 560 .. 3798).
 *
 * Internally everything goes through the Julian Day Number (JDN), so the two
 * directions share one code path and round-trip by construction.
 */

export interface YMD {
  year: number;
  month: number; // 1-based
  day: number;
}

/** Jalali years at which the 33-year leap cycle is re-anchored. */
const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394,
  2456, 3178,
];

export const MIN_JALALI_YEAR = BREAKS[0]!;
export const MAX_JALALI_YEAR = BREAKS[BREAKS.length - 1]! - 1;

const div = (a: number, b: number): number => Math.trunc(a / b);
const mod = (a: number, b: number): number => a - Math.trunc(a / b) * b;

interface JalCalInfo {
  /** Number of years since the last leap year (0..4); 0 means `jy` is leap. */
  leap: number;
  /** Gregorian year in which Farvardin 1 of `jy` falls. */
  gy: number;
  /** Day of March (Gregorian) on which Farvardin 1 of `jy` falls. */
  march: number;
}

/**
 * Core of Borkowski's algorithm: for a Jalali year, find whether it is leap
 * and on which day of March its Nowruz (Farvardin 1) falls.
 */
function jalCal(jy: number): JalCalInfo {
  if (!Number.isInteger(jy) || jy < MIN_JALALI_YEAR || jy > MAX_JALALI_YEAR) {
    throw new RangeError(`Jalali year ${jy} is out of the supported range`);
  }
  const gy = jy + 621;
  let leapJ = -14;
  let jp = BREAKS[0]!;
  let jump = 0;

  // Count leap years from the start of the table up to the break before jy.
  for (let i = 1; i < BREAKS.length; i++) {
    const jm = BREAKS[i]!;
    jump = jm - jp;
    if (jy < jm) break;
    leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }
  let n = jy - jp;

  // Leap years in the current (partial) cycle.
  leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;

  // Gregorian leap years up to gy, and the day of March of Nowruz.
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  // Years since the last leap year.
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;

  return { leap, gy, march };
}

/** Gregorian date → Julian Day Number. */
export function gregorianToJdn(gy: number, gm: number, gd: number): number {
  const a = div(gm - 8, 6);
  let d = div((gy + a + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
  d = d - div(div(gy + 100100 + a, 100) * 3, 4) + 752;
  return d;
}

/** Julian Day Number → Gregorian date. */
export function jdnToGregorian(jdn: number): YMD {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const day = div(mod(i, 153), 5) + 1;
  const month = mod(div(i, 153), 12) + 1;
  const year = div(j, 1461) - 100100 + div(8 - month, 6);
  return { year, month, day };
}

/** Jalali date → Julian Day Number. */
export function jalaliToJdn(jy: number, jm: number, jd: number): number {
  const r = jalCal(jy);
  return gregorianToJdn(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

/** Julian Day Number → Jalali date. */
export function jdnToJalali(jdn: number): YMD {
  const g = jdnToGregorian(jdn);
  let jy = g.year - 621;
  const r = jalCal(jy);
  const jdn1f = gregorianToJdn(g.year, 3, r.march);

  let k = jdn - jdn1f;
  if (k >= 0) {
    if (k <= 185) {
      // First six months have 31 days.
      return { year: jy, month: 1 + div(k, 31), day: mod(k, 31) + 1 };
    }
    k -= 186;
  } else {
    // The date is before Nowruz, so it belongs to the previous Jalali year.
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  return { year: jy, month: 7 + div(k, 30), day: mod(k, 30) + 1 };
}

/** Convert a Gregorian date to Jalali. Throws RangeError on invalid input. */
export function toJalali(gy: number, gm: number, gd: number): YMD {
  if (!isValidGregorian(gy, gm, gd)) {
    throw new RangeError(`Invalid Gregorian date ${gy}-${gm}-${gd}`);
  }
  return jdnToJalali(gregorianToJdn(gy, gm, gd));
}

/** Convert a Jalali date to Gregorian. Throws RangeError on invalid input. */
export function toGregorian(jy: number, jm: number, jd: number): YMD {
  if (!isValidJalali(jy, jm, jd)) {
    throw new RangeError(`Invalid Jalali date ${jy}/${jm}/${jd}`);
  }
  return jdnToGregorian(jalaliToJdn(jy, jm, jd));
}

/** Is `jy` a Jalali leap year (Esfand has 30 days)? */
export function isJalaliLeapYear(jy: number): boolean {
  return jalCal(jy).leap === 0;
}

export function jalaliMonthLength(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaliLeapYear(jy) ? 30 : 29;
}

export function isValidJalali(jy: number, jm: number, jd: number): boolean {
  return (
    Number.isInteger(jy) &&
    Number.isInteger(jm) &&
    Number.isInteger(jd) &&
    jy >= MIN_JALALI_YEAR &&
    jy <= MAX_JALALI_YEAR &&
    jm >= 1 &&
    jm <= 12 &&
    jd >= 1 &&
    jd <= jalaliMonthLength(jy, jm)
  );
}

export function isGregorianLeapYear(gy: number): boolean {
  return (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0;
}

const G_MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function gregorianMonthLength(gy: number, gm: number): number {
  return gm === 2 && isGregorianLeapYear(gy) ? 29 : G_MONTH_DAYS[gm - 1]!;
}

export function isValidGregorian(gy: number, gm: number, gd: number): boolean {
  return (
    Number.isInteger(gy) &&
    Number.isInteger(gm) &&
    Number.isInteger(gd) &&
    gy >= MIN_JALALI_YEAR + 622 &&
    gy <= MAX_JALALI_YEAR + 621 &&
    gm >= 1 &&
    gm <= 12 &&
    gd >= 1 &&
    gd <= gregorianMonthLength(gy, gm)
  );
}

/** Day of week for a JDN: 0 = Saturday (شنبه) … 6 = Friday (جمعه). */
export function jalaliWeekday(jdn: number): number {
  // JDN 0 was a Monday; Monday is index 2 in a Saturday-first week.
  return mod(mod(jdn + 2, 7) + 7, 7);
}
