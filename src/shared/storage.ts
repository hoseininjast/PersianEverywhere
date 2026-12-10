import { normalizeSettings, type Settings } from '../core/settings';

const KEY = 'settings';

export async function loadSettings(): Promise<Settings> {
  const r = await chrome.storage.sync.get(KEY);
  return normalizeSettings(r[KEY]);
}

let queue: Promise<unknown> = Promise.resolve();

/**
 * Merge `patch` into the stored settings. Saves run one after another, so
 * two quick changes (e.g. a select and a toggle) can't overwrite each other.
 */
export function saveSettings(patch: Partial<Settings>): Promise<Settings> {
  const run = queue.then(async () => {
    const next = normalizeSettings({ ...(await loadSettings()), ...patch });
    await chrome.storage.sync.set({ [KEY]: next });
    return next;
  });
  queue = run.catch(() => undefined);
  return run;
}

export function onSettingsChanged(cb: (s: Settings) => void): void {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes[KEY]) cb(normalizeSettings(changes[KEY].newValue));
  });
}
