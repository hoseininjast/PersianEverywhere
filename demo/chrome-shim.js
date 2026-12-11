// Minimal stand-in for the extension APIs, so the built popup, options page
// and content script can run in an ordinary tab (npm run demo).
// Storage lives in localStorage; changes reach other frames through a
// BroadcastChannel, like chrome.storage.onChanged does across contexts.
(() => {
  if (window.chrome?.runtime?.id) return; // A real extension context.
  const KEY = 'persian-everywhere-demo-storage';
  const channel = new BroadcastChannel('persian-everywhere-demo');
  const listeners = new Set();
  const read = () => JSON.parse(localStorage.getItem(KEY) || '{}');
  const notify = (changes) => listeners.forEach((fn) => fn(changes, 'sync'));
  channel.onmessage = (e) => notify(e.data);

  window.chrome = {
    storage: {
      sync: {
        async get(key) {
          const all = read();
          return key == null ? all : { [key]: all[key] };
        },
        async set(items) {
          const all = read();
          const changes = {};
          for (const [k, v] of Object.entries(items)) {
            changes[k] = { oldValue: all[k], newValue: v };
            all[k] = v;
          }
          localStorage.setItem(KEY, JSON.stringify(all));
          notify(changes);
          channel.postMessage(changes);
        },
      },
      onChanged: { addListener: (fn) => listeners.add(fn) },
    },
    runtime: {
      getManifest: () => {
        // The built manifest is served next to the pages.
        const xhr = new XMLHttpRequest();
        xhr.open('GET', '/manifest.json', false);
        xhr.send();
        return JSON.parse(xhr.responseText);
      },
      openOptionsPage: () => window.open('/options/index.html', '_blank'),
    },
    tabs: {
      async query() {
        return [{ url: new URLSearchParams(location.search).get('tab') || 'https://demo.example.com/' }];
      },
    },
  };
})();
