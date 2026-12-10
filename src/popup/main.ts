import { formatJalali, PATTERN_PRESETS, PERSIAN_MONTHS } from '../core/format';
import { isValidJalali, jalaliMonthLength, toGregorian, toJalali, type YMD } from '../core/jalali';
import { cleanSitePattern, isSiteExcluded, patternsMatching, type Settings } from '../core/settings';
import { loadSettings, saveSettings } from '../shared/storage';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const els = {
  global: $<HTMLInputElement>('global'),
  site: $<HTMLInputElement>('site'),
  siteHost: $('site-host'),
  siteHint: $('site-hint'),
  todayJalali: $('today-jalali'),
  todayNumeric: $('today-numeric'),
  todayGregorian: $('today-gregorian'),
  pattern: $<HTMLSelectElement>('pattern'),
  digits: $<HTMLSelectElement>('digits'),
  monthNames: $<HTMLSelectElement>('monthNames'),
  numericOrder: $<HTMLSelectElement>('numericOrder'),
  gDate: $<HTMLInputElement>('g-date'),
  jYear: $<HTMLInputElement>('j-year'),
  jMonth: $<HTMLSelectElement>('j-month'),
  jDay: $<HTMLInputElement>('j-day'),
  result: $<HTMLOutputElement>('conv-result'),
  openOptions: $<HTMLButtonElement>('open-options'),
  version: $('version'),
};

let settings: Settings;
let host: string | null = null;

const gregorianLong = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

function utc(d: YMD): Date {
  const date = new Date(Date.UTC(2000, 0, 1));
  date.setUTCFullYear(d.year, d.month - 1, d.day);
  return date;
}

const isoOf = (d: YMD) =>
  `${String(d.year).padStart(4, '0')}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;

// ------------------------------------------------------------------- today

function renderToday(): void {
  const now = new Date();
  const g = { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  const j = toJalali(g.year, g.month, g.day);
  const opts = { digits: settings.digits, monthNames: settings.monthNames } as const;
  els.todayJalali.textContent = formatJalali(j, { ...opts, pattern: 'EEEE d MMMM yyyy' });
  els.todayJalali.classList.toggle('fa', settings.monthNames === 'persian' || settings.digits === 'persian');
  els.todayNumeric.textContent = formatJalali(j, { ...opts, pattern: 'yyyy/MM/dd' });
  els.todayGregorian.textContent = gregorianLong.format(utc(g));
}

// -------------------------------------------------------------------- site

async function activeHost(): Promise<string | null> {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url) return null;
    const url = new URL(tab.url);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.hostname : null;
  } catch {
    return null;
  }
}

function renderSite(note?: string): void {
  els.global.checked = settings.enabled;
  els.siteHint.hidden = true;
  if (!host) {
    els.siteHost.textContent = 'This page';
    els.site.checked = false;
    els.site.disabled = true;
    showHint('Browser pages can’t be changed by extensions.');
    return;
  }
  els.siteHost.textContent = host;
  els.site.disabled = !settings.enabled;
  els.site.checked = settings.enabled && !isSiteExcluded(host, settings);
  if (!settings.enabled) showHint('Turned off on all sites (switch at the top).');
  else if (note) showHint(note);
}

function showHint(text: string): void {
  els.siteHint.textContent = text;
  els.siteHint.hidden = false;
}

async function onSiteToggle(): Promise<void> {
  if (!host) return;
  let note: string | undefined;
  let excluded = settings.excludedSites;
  if (els.site.checked) {
    const matching = patternsMatching(host, settings);
    excluded = excluded.filter((p) => !matching.includes(p));
    const broader = matching.filter((p) => cleanSitePattern(p) !== host);
    if (broader.length) note = `Removed ${broader.join(', ')} from excluded sites.`;
  } else {
    excluded = [...excluded, host];
    note = 'Original dates restored on this site.';
  }
  settings = await saveSettings({ excludedSites: excluded });
  renderSite(note);
}

// ---------------------------------------------------------- quick settings

function renderQuick(): void {
  els.pattern.replaceChildren();
  const sample = toJalali(2026, 12, 8);
  const presets = [...PATTERN_PRESETS];
  if (!presets.some((p) => p.pattern === settings.pattern)) {
    presets.push({ pattern: settings.pattern, label: '' });
  }
  for (const p of presets) {
    const o = document.createElement('option');
    o.value = p.pattern;
    o.textContent = formatJalali(sample, { pattern: p.pattern, digits: settings.digits, monthNames: settings.monthNames });
    els.pattern.append(o);
  }
  els.pattern.value = settings.pattern;
  els.digits.value = settings.digits;
  els.monthNames.value = settings.monthNames;
  els.numericOrder.value = settings.numericOrder;
}

async function onQuickChange(): Promise<void> {
  settings = await saveSettings({
    pattern: els.pattern.value,
    digits: els.digits.value as Settings['digits'],
    monthNames: els.monthNames.value as Settings['monthNames'],
    numericOrder: els.numericOrder.value as Settings['numericOrder'],
  });
  renderQuick();
  renderToday();
  renderResultFromJalali(false);
}

// --------------------------------------------------------------- converter

function setJalaliInputs(j: YMD): void {
  els.jYear.value = String(j.year);
  els.jMonth.value = String(j.month);
  els.jDay.value = String(j.day);
  els.jDay.max = String(jalaliMonthLength(j.year, j.month));
}

function showResult(text: string, error = false): void {
  els.result.textContent = text;
  els.result.classList.toggle('error', error);
}

function onGregorianInput(): void {
  const [y, m, d] = els.gDate.value.split('-').map(Number);
  if (!y || !m || !d) return showResult('');
  try {
    const j = toJalali(y, m, d);
    setJalaliInputs(j);
    renderResultFromJalali(false);
  } catch {
    showResult('Date out of range', true);
  }
}

/** Show the full Jalali + Gregorian result; optionally sync the Gregorian input. */
function renderResultFromJalali(syncGregorian: boolean): void {
  const j = { year: Number(els.jYear.value), month: Number(els.jMonth.value), day: Number(els.jDay.value) };
  if (!isValidJalali(j.year, j.month, j.day)) {
    const max = Number.isInteger(j.year) && j.month >= 1 && j.month <= 12 ? jalaliMonthLength(j.year, j.month) : 31;
    return showResult(j.day > max ? `This month has ${max} days in ${j.year}` : 'Not a valid Jalali date', true);
  }
  els.jDay.max = String(jalaliMonthLength(j.year, j.month));
  const g = toGregorian(j.year, j.month, j.day);
  if (syncGregorian) els.gDate.value = isoOf(g);
  const jText = formatJalali(j, { pattern: 'EEEE d MMMM yyyy', digits: settings.digits, monthNames: settings.monthNames });
  showResult(`${jText}  =  ${gregorianLong.format(utc(g))}`);
}

function initConverter(): void {
  PERSIAN_MONTHS.forEach((name, i) => {
    const o = document.createElement('option');
    o.value = String(i + 1);
    o.textContent = name;
    els.jMonth.append(o);
  });
  const now = new Date();
  els.gDate.value = isoOf({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() });
  els.gDate.addEventListener('input', onGregorianInput);
  for (const el of [els.jYear, els.jMonth, els.jDay]) {
    el.addEventListener('input', () => renderResultFromJalali(true));
  }
  onGregorianInput();
}

// -------------------------------------------------------------------- init

async function init(): Promise<void> {
  [settings, host] = await Promise.all([loadSettings(), activeHost()]);
  els.version.textContent = `v${chrome.runtime.getManifest().version}`;
  renderToday();
  renderSite();
  renderQuick();
  initConverter();

  els.global.addEventListener('change', async () => {
    settings = await saveSettings({ enabled: els.global.checked });
    renderSite();
  });
  els.site.addEventListener('change', onSiteToggle);
  for (const el of [els.pattern, els.digits, els.monthNames, els.numericOrder]) {
    el.addEventListener('change', onQuickChange);
  }
  els.openOptions.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
    window.close();
  });
}

init().catch((err) => showResult(String(err), true));
