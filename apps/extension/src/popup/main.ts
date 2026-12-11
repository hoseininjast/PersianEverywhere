import {
  formatJalali,
  isValidJalali,
  jalaliMonthLength,
  PATTERN_PRESETS,
  PERSIAN_MONTHS,
  siteMatches,
  toGregorian,
  toJalali,
  type YMD,
} from '@persian-everywhere/jalali-dates';
import {
  MODULE_IDS,
  isModuleExcluded,
  type ExtensionSettings,
  type ModuleId,
} from '../shared/settings';
import { loadSettings, onSettingsChanged, saveModuleSettings, updateExcludedSites } from '../shared/storage';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const els = {
  modules: {
    jalaliDates: $<HTMLInputElement>('m-jalaliDates'),
    rtlDetect: $<HTMLInputElement>('m-rtlDetect'),
    textFixer: $<HTMLInputElement>('m-textFixer'),
  },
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

let settings: ExtensionSettings;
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
  const { digits, monthNames } = settings.jalaliDates;
  const opts = { digits, monthNames } as const;
  els.todayJalali.textContent = formatJalali(j, { ...opts, pattern: 'EEEE d MMMM yyyy' });
  els.todayJalali.classList.toggle('fa', monthNames === 'persian' || digits === 'persian');
  els.todayNumeric.textContent = formatJalali(j, { ...opts, pattern: 'yyyy/MM/dd' });
  els.todayGregorian.textContent = gregorianLong.format(utc(g));
}

// ----------------------------------------------------------------- modules

function renderModules(): void {
  for (const id of MODULE_IDS) els.modules[id].checked = settings[id].enabled;
  els.site.disabled = !host;
  const anyEnabled = MODULE_IDS.some((id) => settings[id].enabled);
  if (!anyEnabled && host) showHint('All modules are turned off.');
}

async function onModuleToggle(id: ModuleId): Promise<void> {
  settings = await saveModuleSettings(id, { enabled: els.modules[id].checked });
  renderModules();
  renderSite();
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
  els.siteHint.hidden = true;
  if (!host) {
    els.siteHost.textContent = 'This page';
    els.site.checked = false;
    els.site.disabled = true;
    showHint('Browser pages can’t be changed by extensions.');
    return;
  }
  els.siteHost.textContent = host;
  els.site.disabled = false;
  // On unless every module excludes this host.
  els.site.checked = MODULE_IDS.some((id) => !isModuleExcluded(host!, id, settings));
  if (note) showHint(note);
}

function showHint(text: string): void {
  els.siteHint.textContent = text;
  els.siteHint.hidden = false;
}

async function onSiteToggle(): Promise<void> {
  if (!host) return;
  const hostname = host;
  let note: string | undefined;
  if (els.site.checked) {
    const removed = new Set<string>();
    settings = await updateExcludedSites((list) => {
      const keep = list.filter((p) => !siteMatches(hostname, p));
      for (const p of list) if (!keep.includes(p)) removed.add(p);
      return keep;
    });
    const broader = [...removed].filter((p) => p !== hostname);
    if (broader.length) note = `Removed ${broader.join(', ')} from excluded sites.`;
  } else {
    settings = await updateExcludedSites((list) => [...list, hostname]);
    note = 'Original text restored on this site.';
  }
  renderSite(note);
}

// ---------------------------------------------------------- quick settings

function renderQuick(): void {
  els.pattern.replaceChildren();
  const sample = toJalali(2026, 12, 8);
  const presets = [...PATTERN_PRESETS];
  if (!presets.some((p) => p.pattern === settings.jalaliDates.pattern)) {
    presets.push({ pattern: settings.jalaliDates.pattern, label: '' });
  }
  for (const p of presets) {
    const o = document.createElement('option');
    o.value = p.pattern;
    o.textContent = formatJalali(sample, {
      pattern: p.pattern,
      digits: settings.jalaliDates.digits,
      monthNames: settings.jalaliDates.monthNames,
    });
    els.pattern.append(o);
  }
  els.pattern.value = settings.jalaliDates.pattern;
  els.digits.value = settings.jalaliDates.digits;
  els.monthNames.value = settings.jalaliDates.monthNames;
  els.numericOrder.value = settings.jalaliDates.numericOrder;
}

async function onQuickChange(): Promise<void> {
  settings = await saveModuleSettings('jalaliDates', {
    pattern: els.pattern.value,
    digits: els.digits.value as ExtensionSettings['jalaliDates']['digits'],
    monthNames: els.monthNames.value as ExtensionSettings['jalaliDates']['monthNames'],
    numericOrder: els.numericOrder.value as ExtensionSettings['jalaliDates']['numericOrder'],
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
  const { digits, monthNames } = settings.jalaliDates;
  const jText = formatJalali(j, { pattern: 'EEEE d MMMM yyyy', digits, monthNames });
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
  renderModules();
  renderSite();
  renderQuick();
  initConverter();

  for (const id of MODULE_IDS) {
    els.modules[id].addEventListener('change', () => onModuleToggle(id));
  }
  els.site.addEventListener('change', onSiteToggle);
  for (const el of [els.pattern, els.digits, els.monthNames, els.numericOrder]) {
    el.addEventListener('change', onQuickChange);
  }
  els.openOptions.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
    window.close();
  });
}

// Keep the popup in sync if settings change elsewhere while it is open.
onSettingsChanged((s) => {
  settings = s;
  renderToday();
  renderModules();
  renderSite();
  renderQuick();
});

init().catch((err) => showResult(String(err), true));
