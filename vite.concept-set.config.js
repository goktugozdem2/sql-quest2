// Interview concepts (2026-12-09): src/concept-set/entry.jsx →
// public/concept-set.js, an IIFE the app injects the first time the Interview
// tab opens. Kept out of app.js on purpose (the card, its done screen and its
// two languages were ~1 kB gz in app.js; .size-limit.json); same shape as
// vite.trial-start.config.js. tests/concept-set.test.js pins it.
import { defineConfig } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: 'src',
  publicDir: false,
  logLevel: 'warn',
  build: {
    outDir: path.resolve(__dirname, 'public'),
    emptyOutDir: false,
    sourcemap: false,
    minify: 'terser',
    lib: {
      entry: path.resolve(__dirname, 'src/concept-set/entry.jsx'),
      formats: ['iife'],
      name: 'SQLQuestConceptSetBundle',
      fileName: () => 'concept-set.js',
    },
  },
});
