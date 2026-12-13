import { defineConfig } from 'vitest/config';

// Two apps, one core: raum.html (scale of everything) and zeit.html (timeline of everything).
// Relative base, so a build can be dropped into the games collection like in elmos-sky.
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    outDir: 'dist',
    rollupOptions: {
      input: {
        index: './index.html',
        raum: './raum.html',
        zeit: './zeit.html',
        quellen: './quellen.html',
      },
    },
  },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
