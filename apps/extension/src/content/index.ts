import { onSettingsChanged, loadSettings } from '../shared/storage';
import type { ExtensionSettings } from '../shared/settings';
import { ModuleRegistry } from './module-loader';

/**
 * Content-script entry: load settings, start the modules that are enabled for
 * this host, and follow settings changes made from the popup/options page.
 */
let registry: ModuleRegistry | null = null;

function apply(settings: ExtensionSettings): void {
  if (registry) registry.apply(settings);
  else registry = new ModuleRegistry(settings, location.hostname);
}

loadSettings().then(apply, (err) => console.warn('[Persian Everywhere] could not load settings', err));
onSettingsChanged(apply);
