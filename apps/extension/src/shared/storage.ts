import { normalizeSettings, type ExtensionSettings, type ModuleId } from './settings';

const KEY = 'settings';

export async function loadSettings(): Promise<ExtensionSettings> {
  const r = await chrome.storage.sync.get(KEY);
  return normalizeSettings(r[KEY]);
}

let queue: Promise<unknown> = Promise.resolve();

/**
 * Merge `patch` into the stored settings. Saves run one after another, so
 * two quick changes (e.g. a select and a toggle) can't overwrite each other.
 */
export function saveSettings(patch: Partial<ExtensionSettings>): Promise<ExtensionSettings> {
  const run = queue.then(async () => {
    const next = normalizeSettings({ ...(await loadSettings()), ...patch });
    await chrome.storage.sync.set({ [KEY]: next });
    return next;
  });
  queue = run.catch(() => undefined);
  return run;
}

/** Merge a patch into a single module's settings and save. */
export function saveModuleSettings<K extends ModuleId>(
  id: K,
  patch: Partial<ExtensionSettings[K]>,
): Promise<ExtensionSettings> {
  const run = queue.then(async () => {
    const current = await loadSettings();
    const next = normalizeSettings({ ...current, [id]: { ...current[id], ...patch } });
    await chrome.storage.sync.set({ [KEY]: next });
    return next;
  });
  queue = run.catch(() => undefined);
  return run;
}

/** Apply a transform to every module's excluded-sites list, then save. */
export function updateExcludedSites(
  update: (excludedSites: string[], id: ModuleId) => string[],
): Promise<ExtensionSettings> {
  const run = queue.then(async () => {
    const current = await loadSettings();
    const next = normalizeSettings({
      ...current,
      jalaliDates: { ...current.jalaliDates, excludedSites: update(current.jalaliDates.excludedSites, 'jalaliDates') },
      textFixer: { ...current.textFixer, excludedSites: update(current.textFixer.excludedSites, 'textFixer') },
      rtlDetect: { ...current.rtlDetect, excludedSites: update(current.rtlDetect.excludedSites, 'rtlDetect') },
    });
    await chrome.storage.sync.set({ [KEY]: next });
    return next;
  });
  queue = run.catch(() => undefined);
  return run;
}

export function onSettingsChanged(cb: (s: ExtensionSettings) => void): void {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes[KEY]) cb(normalizeSettings(changes[KEY].newValue));
  });
}
