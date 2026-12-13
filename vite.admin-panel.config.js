// The admin panel (2026-12-09, app.js slim):
// src/admin-panel/entry.jsx → public/admin-panel.js, an IIFE the app injects
// only when the admin panel opens (`?admin=true`, Ctrl+Shift+A). Its JSX was
// ~7.7 kB of app.js gzipped; tests/admin-panel-bundle.test.js pins that it
// stays out of app.js. Same shape as vite.trial-start.config.js. The entry
// carries `@jsx R.createElement` pragmas: React is the app's, passed in.
import { defineConfig } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: 'src',
  publicDir: false,
  logLevel: 'warn',
  // Classic transform, so the entry's `@jsx R.createElement` pragma decides
  // the factory (the automatic runtime would bundle react/jsx-runtime).
  esbuild: { jsx: 'transform' },
  build: {
    outDir: path.resolve(__dirname, 'public'),
    emptyOutDir: false,
    sourcemap: false,
    minify: 'terser',
    lib: {
      entry: path.resolve(__dirname, 'src/admin-panel/entry.jsx'),
      formats: ['iife'],
      name: 'SQLQuestAdminPanelBundle',
      fileName: () => 'admin-panel.js',
    },
  },
});
