import { defineConfig } from 'vitest/config';

// Vitest config. The extension itself is built by scripts/build.mjs, which
// calls Vite's build API once for the extension pages and once for the
// content script (MV3 content scripts must be classic, non-module scripts).
export default defineConfig({
  test: {
    globals: true,
    include: ['tests/**/*.test.ts'],
  },
});
