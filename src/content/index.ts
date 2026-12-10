import { isSiteExcluded, type Settings } from '../core/settings';
import { loadSettings, onSettingsChanged } from '../shared/storage';
import { PageConverter } from './page-converter';

/** Content-script entry: decide whether this page is active and follow settings changes. */
let converter: PageConverter | null = null;

function shouldRun(s: Settings): boolean {
  return s.enabled && !isSiteExcluded(location.hostname, s);
}

function apply(s: Settings): void {
  if (!shouldRun(s)) {
    converter?.stop();
    converter = null;
    return;
  }
  if (converter) converter.update(s);
  else {
    converter = new PageConverter(document, { settings: s });
    converter.start();
  }
}

loadSettings().then(apply, (err) => console.warn('[Shamsi Dator] could not load settings', err));
onSettingsChanged(apply);
