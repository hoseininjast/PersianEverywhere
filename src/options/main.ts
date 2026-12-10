import { renderMatch } from '../core/convert';
import { formatJalali, PATTERN_PRESETS } from '../core/format';
import { toJalali } from '../core/jalali';
import { cleanSitePattern, DEFAULT_SETTINGS, type Settings } from '../core/settings';
import { loadSettings, onSettingsChanged, saveSettings } from '../shared/storage';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const els = {
  enabled: $<HTMLInputElement>('enabled'),
  presets: $<HTMLFieldSetElement>('presets'),
  pattern: $<HTMLInputElement>('pattern'),
  preview: $('preview'),
  digits: $<HTMLSelectElement>('digits'),
  monthNames: $<HTMLSelectElement>('monthNames'),
  showTime: $<HTMLInputElement>('showTime'),
  numericOrder: $<HTMLSelectElement>('numericOrder'),
  underline: $<HTMLInputElement>('underline'),
  tooltip: $<HTMLInputElement>('tooltip'),
  excludedSites: $<HTMLTextAreaElement>('excludedSites'),
  reset: $<HTMLButtonElement>('reset'),
  saved: $('saved'),
  version: $('version'),
};

let settings: Settings;
let savedTimer: ReturnType<typeof setTimeout> | undefined;

const SAMPLE = { date: { year: 2026, month: 12, day: 8 }, time: { hour: 10, minute: 30 } };

function flashSaved(): void {
  els.saved.textContent = 'Saved';
  els.saved.classList.add('show');
  clearTimeout(savedTimer);
  savedTimer = setTimeout(() => els.saved.classList.remove('show'), 1200);
}

function renderPresets(): void {
  els.presets.querySelectorAll('label').forEach((l) => l.remove());
  const sample = toJalali(2026, 12, 8);
  for (const p of PATTERN_PRESETS) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'preset';
    input.value = p.pattern;
    input.checked = p.pattern === settings.pattern;
    input.addEventListener('change', () => save({ pattern: p.pattern }));
    label.append(input, formatJalali(sample, { pattern: p.pattern, digits: settings.digits, monthNames: settings.monthNames }));
    els.presets.append(label);
  }
}

function render(): void {
  els.enabled.checked = settings.enabled;
  if (document.activeElement !== els.pattern) els.pattern.value = settings.pattern;
  els.digits.value = settings.digits;
  els.monthNames.value = settings.monthNames;
  els.showTime.checked = settings.showTime;
  els.numericOrder.value = settings.numericOrder;
  els.underline.checked = settings.underline;
  els.tooltip.checked = settings.tooltip;
  if (document.activeElement !== els.excludedSites) els.excludedSites.value = settings.excludedSites.join('\n');
  renderPresets();
  els.preview.textContent = renderMatch(SAMPLE, settings);
}

async function save(patch: Partial<Settings>): Promise<void> {
  settings = await saveSettings(patch);
  render();
  flashSaved();
}

function parseSites(text: string): string[] {
  const seen = new Set<string>();
  for (const line of text.split(/[\n,]+/)) {
    const p = cleanSitePattern(line);
    if (p) seen.add(p);
  }
  return [...seen];
}

async function init(): Promise<void> {
  settings = await loadSettings();
  els.version.textContent = `Shamsi Dator v${chrome.runtime.getManifest().version} · MIT licensed`;
  render();

  els.enabled.addEventListener('change', () => save({ enabled: els.enabled.checked }));
  els.pattern.addEventListener('input', () => {
    // Live preview while typing; save when it is non-empty.
    const pattern = els.pattern.value;
    els.preview.textContent = renderMatch(SAMPLE, { ...settings, pattern: pattern || DEFAULT_SETTINGS.pattern });
  });
  els.pattern.addEventListener('change', () => save({ pattern: els.pattern.value }));
  els.digits.addEventListener('change', () => save({ digits: els.digits.value as Settings['digits'] }));
  els.monthNames.addEventListener('change', () =>
    save({ monthNames: els.monthNames.value as Settings['monthNames'] }),
  );
  els.showTime.addEventListener('change', () => save({ showTime: els.showTime.checked }));
  els.numericOrder.addEventListener('change', () =>
    save({ numericOrder: els.numericOrder.value as Settings['numericOrder'] }),
  );
  els.underline.addEventListener('change', () => save({ underline: els.underline.checked }));
  els.tooltip.addEventListener('change', () => save({ tooltip: els.tooltip.checked }));
  els.excludedSites.addEventListener('change', () => save({ excludedSites: parseSites(els.excludedSites.value) }));
  els.reset.addEventListener('click', async () => {
    if (!confirm('Reset all settings, including excluded sites?')) return;
    await save({ ...DEFAULT_SETTINGS, excludedSites: [] });
  });

  // Keep in sync with changes made from the popup.
  onSettingsChanged((s) => {
    settings = s;
    render();
  });
}

init();
