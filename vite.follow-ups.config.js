// The interviewer's follow-ups (flag `challengeFollowUps`, 2026-12-07):
// src/follow-ups/entry.jsx → public/follow-ups.js, an IIFE the app injects
// only after a correct Submit on an anchor challenge with the flag on. Kept
// out of app.js and data.js on purpose — both budgets (.size-limit.json) were
// within ~1 kB — and tests/challenge-follow-ups.test.js pins that. Same shape
// as vite.pg-mode.config.js.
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
      entry: path.resolve(__dirname, 'src/follow-ups/entry.jsx'),
      formats: ['iife'],
      name: 'SQLQuestFollowUpsBundle',
      fileName: () => 'follow-ups.js',
    },
  },
});
