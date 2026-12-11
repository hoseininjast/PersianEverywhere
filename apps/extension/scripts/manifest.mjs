// Builds manifest.json for each browser from one source of truth.
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

const icons = { 16: 'icons/icon-16.png', 32: 'icons/icon-32.png', 48: 'icons/icon-48.png', 96: 'icons/icon-96.png', 128: 'icons/icon-128.png' };

export function manifestFor(target) {
  const m = {
    manifest_version: 3,
    name: '__MSG_extName__',
    short_name: '__MSG_extShortName__',
    description: '__MSG_extDescription__',
    default_locale: 'en',
    version: pkg.version,
    icons,
    action: {
      default_title: 'Persian Everywhere',
      default_popup: 'popup/index.html',
      default_icon: { 16: icons[16], 32: icons[32], 48: icons[48] },
    },
    options_ui: { page: 'options/index.html', open_in_tab: true },
    // storage: settings. activeTab: read the current tab's host in the popup.
    permissions: ['storage', 'activeTab'],
    content_scripts: [
      {
        matches: ['http://*/*', 'https://*/*'],
        js: ['content.js'],
        css: ['content.css'],
        run_at: 'document_idle',
      },
    ],
  };
  if (target === 'firefox') {
    m.browser_specific_settings = {
      gecko: {
        // Kept from the extension's previous name so existing Firefox installs
        // receive this update instead of a new add-on.
        id: 'shamsi-dator@shamsi-dator.extension',
        strict_min_version: '142.0',
        data_collection_permissions: { required: ['none'] },
      },
    };
  } else {
    m.minimum_chrome_version = '111';
  }
  return m;
}
