import {
  cleanSitePattern,
  formatJalali,
  PATTERN_PRESETS,
  renderMatch,
  toJalali,
} from '@persian-everywhere/jalali-dates';
import { DEFAULT_SETTINGS, MODULE_IDS, type ExtensionSettings, type ModuleId } from '../shared/settings';
import { loadSettings, onSettingsChanged, saveModuleSettings, saveSettings } from '../shared/storage';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const els = {
  enabled: {
    jalaliDates: $<HTMLInputElement>('enabled-jalaliDates'),
    rtlDetect: $<HTMLInputElement>('enabled-rtlDetect'),
    textFixer: $<HTMLInputElement>('enabled-textFixer'),
  },
  presets: $<HTMLFieldSetElement>('presets'),
  pattern: $<HTMLInputElement>('pattern'),
  preview: $('preview'),
  digits: $<HTMLSelectElement>('digits'),
  monthNames: $<HTMLSelectElement>('monthNames'),
  showTime: $<HTMLInputElement>('showTime'),
  numericOrder: $<HTMLSelectElement>('numericOrder'),
  underline: $<HTMLInputElement>('underline'),
  tooltip: $<HTMLInputElement>('tooltip'),
  jalaliExcluded: $<HTMLTextAreaElement>('jalali-excludedSites'),
  applyDirection: $<HTMLInputElement>('applyDirection'),
  applyFont: $<HTMLInputElement>('applyFont'),
  fontFamily: $<HTMLInputElement>('fontFamily'),
  minTextLength: $<HTMLInputElement>('minTextLength'),
  rtlExcluded: $<HTMLTextAreaElement>('rtl-excludedSites'),
  fixYehKaf: $<HTMLInputElement>('fixYehKaf'),
  fixerDigits: $<HTMLSelectElement>('fixerDigits'),
  fixPunctuation: $<HTMLInputElement>('fixPunctuation'),
  fixerMode: $<HTMLSelectElement>('fixerMode'),
  shortcut: $<HTMLInputElement>('shortcut'),
  fixerExcluded: $<HTMLTextAreaElement>('fixer-excludedSites'),
  reset: $<HTMLButtonElement>('reset'),
  saved: $('saved'),
  version: $('version'),
};

let settings: ExtensionSettings;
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
  const { digits, monthNames, pattern } = settings.jalaliDates;
  for (const p of PATTERN_PRESETS) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'preset';
    input.value = p.pattern;
    input.checked = p.pattern === pattern;
    input.addEventListener('change', () => saveModule('jalaliDates', { pattern: p.pattern }));
    label.append(input, formatJalali(sample, { pattern: p.pattern, digits, monthNames }));
    els.presets.append(label);
  }
}

function render(): void {
  for (const id of MODULE_IDS) els.enabled[id].checked = settings[id].enabled;

  const jalali = settings.jalaliDates;
  if (document.activeElement !== els.pattern) els.pattern.value = jalali.pattern;
  els.digits.value = jalali.digits;
  els.monthNames.value = jalali.monthNames;
  els.showTime.checked = jalali.showTime;
  els.numericOrder.value = jalali.numericOrder;
  els.underline.checked = jalali.underline;
  els.tooltip.checked = jalali.tooltip;
  if (document.activeElement !== els.jalaliExcluded) els.jalaliExcluded.value = jalali.excludedSites.join('\n');
  renderPresets();
  els.preview.textContent = renderMatch(SAMPLE, jalali);

  const rtl = settings.rtlDetect;
  els.applyDirection.checked = rtl.applyDirection;
  els.applyFont.checked = rtl.applyFont;
  if (document.activeElement !== els.fontFamily) els.fontFamily.value = rtl.fontFamily;
  els.minTextLength.value = String(rtl.minTextLength);
  if (document.activeElement !== els.rtlExcluded) els.rtlExcluded.value = rtl.excludedSites.join('\n');

  const fixer = settings.textFixer;
  els.fixYehKaf.checked = fixer.fixYehKaf;
  els.fixerDigits.value = fixer.digits;
  els.fixPunctuation.checked = fixer.fixPunctuation;
  els.fixerMode.value = fixer.mode;
  if (document.activeElement !== els.shortcut) els.shortcut.value = fixer.shortcut;
  if (document.activeElement !== els.fixerExcluded) els.fixerExcluded.value = fixer.excludedSites.join('\n');
}

async function saveModule<K extends ModuleId>(id: K, patch: Partial<ExtensionSettings[K]>): Promise<void> {
  settings = await saveModuleSettings(id, patch);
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
  els.version.textContent = `Persian Everywhere v${chrome.runtime.getManifest().version} · MIT licensed`;
  render();

  for (const id of MODULE_IDS) {
    els.enabled[id].addEventListener('change', () => saveModule(id, { enabled: els.enabled[id].checked }));
  }

  els.pattern.addEventListener('input', () => {
    // Live preview while typing; save when it is non-empty.
    const pattern = els.pattern.value;
    els.preview.textContent = renderMatch(SAMPLE, {
      ...settings.jalaliDates,
      pattern: pattern || DEFAULT_SETTINGS.jalaliDates.pattern,
    });
  });
  els.pattern.addEventListener('change', () => saveModule('jalaliDates', { pattern: els.pattern.value }));
  els.digits.addEventListener('change', () =>
    saveModule('jalaliDates', { digits: els.digits.value as ExtensionSettings['jalaliDates']['digits'] }),
  );
  els.monthNames.addEventListener('change', () =>
    saveModule('jalaliDates', { monthNames: els.monthNames.value as ExtensionSettings['jalaliDates']['monthNames'] }),
  );
  els.showTime.addEventListener('change', () => saveModule('jalaliDates', { showTime: els.showTime.checked }));
  els.numericOrder.addEventListener('change', () =>
    saveModule('jalaliDates', { numericOrder: els.numericOrder.value as ExtensionSettings['jalaliDates']['numericOrder'] }),
  );
  els.underline.addEventListener('change', () => saveModule('jalaliDates', { underline: els.underline.checked }));
  els.tooltip.addEventListener('change', () => saveModule('jalaliDates', { tooltip: els.tooltip.checked }));
  els.jalaliExcluded.addEventListener('change', () =>
    saveModule('jalaliDates', { excludedSites: parseSites(els.jalaliExcluded.value) }),
  );

  els.applyDirection.addEventListener('change', () =>
    saveModule('rtlDetect', { applyDirection: els.applyDirection.checked }),
  );
  els.applyFont.addEventListener('change', () => saveModule('rtlDetect', { applyFont: els.applyFont.checked }));
  els.fontFamily.addEventListener('change', () => saveModule('rtlDetect', { fontFamily: els.fontFamily.value }));
  els.minTextLength.addEventListener('change', () =>
    saveModule('rtlDetect', { minTextLength: Math.max(1, Number(els.minTextLength.value) || 1) }),
  );
  els.rtlExcluded.addEventListener('change', () =>
    saveModule('rtlDetect', { excludedSites: parseSites(els.rtlExcluded.value) }),
  );

  els.fixYehKaf.addEventListener('change', () => saveModule('textFixer', { fixYehKaf: els.fixYehKaf.checked }));
  els.fixerDigits.addEventListener('change', () =>
    saveModule('textFixer', { digits: els.fixerDigits.value as ExtensionSettings['textFixer']['digits'] }),
  );
  els.fixPunctuation.addEventListener('change', () =>
    saveModule('textFixer', { fixPunctuation: els.fixPunctuation.checked }),
  );
  els.fixerMode.addEventListener('change', () =>
    saveModule('textFixer', { mode: els.fixerMode.value as ExtensionSettings['textFixer']['mode'] }),
  );
  els.shortcut.addEventListener('change', () => saveModule('textFixer', { shortcut: els.shortcut.value }));
  els.fixerExcluded.addEventListener('change', () =>
    saveModule('textFixer', { excludedSites: parseSites(els.fixerExcluded.value) }),
  );

  els.reset.addEventListener('click', async () => {
    if (!confirm('Reset all settings, including excluded sites?')) return;
    settings = await saveSettings(DEFAULT_SETTINGS);
    render();
    flashSaved();
  });

  // Keep in sync with changes made from the popup.
  onSettingsChanged((s) => {
    settings = s;
    render();
  });
}

init();
