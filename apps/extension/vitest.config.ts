import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Tests import the workspace packages from source (no build step needed).
const pkg = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  // The build inlines the Vazirmatn font through this constant; tests don't
  // need the real data, just a defined value.
  define: { __VAZIRMATN_BASE64__: '""' },
  resolve: {
    alias: {
      '@persian-everywhere/jalali-dates': pkg('../../packages/jalali-dates/src/index.ts'),
      '@persian-everywhere/text-fixer': pkg('../../packages/text-fixer/src/index.ts'),
      '@persian-everywhere/rtl-detect': pkg('../../packages/rtl-detect/src/index.ts'),
    },
  },
  test: {
    globals: true,
    include: ['tests/**/*.test.ts'],
  },
});
