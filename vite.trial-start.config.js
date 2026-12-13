// The trial start card (flag `trialStartCard`, 2026-12-08):
// src/trial-start/entry.jsx → public/trial-start.js, an IIFE the app injects
// only for a person in a Stripe trial with the flag on. Kept
// out of app.js and data.js on purpose — both budgets (.size-limit.json) were
// within ~0.4 kB — and tests/trial-start-card.test.js pins that. Same shape
// as vite.follow-ups.config.js.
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
      entry: path.resolve(__dirname, 'src/trial-start/entry.jsx'),
      formats: ['iife'],
      name: 'SQLQuestTrialStartBundle',
      fileName: () => 'trial-start.js',
    },
  },
});
