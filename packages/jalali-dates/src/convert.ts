import { findDates, type DateMatch, type DetectOptions } from './detector.js';
import { formatJalali, formatTime, isolateIfRtl } from './format.js';
import { toJalali } from './jalali.js';
import type { JalaliDatesSettings } from './settings.js';

export interface Segment {
  /** Offsets in the converted text. */
  start: number;
  end: number;
  original: string;
  converted: string;
}

export interface ConvertedText {
  text: string;
  segments: Segment[];
}

export function detectOptionsFor(settings: JalaliDatesSettings, autoPrefersMdy: boolean): DetectOptions {
  return { numericOrder: settings.numericOrder, autoPrefersMdy, minYear: 1700, maxYear: 2299 };
}

/** Render one detected date in the user's chosen format. */
export function renderMatch(match: Pick<DateMatch, 'date' | 'time'>, settings: JalaliDatesSettings): string {
  const j = toJalali(match.date.year, match.date.month, match.date.day);
  let out = formatJalali(j, settings);
  if (match.time && settings.showTime) {
    out += ' ' + formatTime(match.time.hour, match.time.minute, match.time.second, settings.digits);
  }
  return isolateIfRtl(out);
}

/** Replace every date in `text`; returns null when nothing was found. */
export function convertText(text: string, settings: JalaliDatesSettings, detect: DetectOptions): ConvertedText | null {
  const matches = findDates(text, detect);
  if (matches.length === 0) return null;
  let out = '';
  let cursor = 0;
  const segments: Segment[] = [];
  for (const m of matches) {
    out += text.slice(cursor, m.start);
    const converted = renderMatch(m, settings);
    segments.push({ start: out.length, end: out.length + converted.length, original: m.text, converted });
    out += converted;
    cursor = m.end;
  }
  out += text.slice(cursor);
  return { text: out, segments };
}
