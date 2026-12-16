// The educator welcome (2026-12-15, flag educatorInvites): src/educator-welcome/entry.jsx →
// public/educator-welcome.js, an IIFE the app injects only when an invited
// teacher's welcome is about to show (src/utils/educator-invite.js).
// Kept out of app.js on purpose; tests/educator-invite.test.js pins it.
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
      entry: path.resolve(__dirname, 'src/educator-welcome/entry.jsx'),
      formats: ['iife'],
      name: 'SQLQuestEducatorWelcomeBundle',
      fileName: () => 'educator-welcome.js',
    },
  },
});
