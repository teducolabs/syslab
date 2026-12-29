/// <reference types="vitest/config" />
import { defineConfig } from 'vite';

// Vite is only used by Vitest; the app itself is built by Next.js (next.config.mjs)
export default defineConfig({
  test: {
    include: ['**/*.test.ts'],
    exclude: ['node_modules/**', 'out/**', '.next/**'],
  },
});
