// LinkedIn profile fit review (2026-12-10, flag profileFitReview): src/profile-review/entry.jsx →
// public/profile-review.js, an IIFE the app injects only on the Interview tab
// with the flag on for a signed-in account (src/utils/profile-review-gate.js).
// Kept out of app.js on purpose; tests/profile-review.test.js pins it.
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
      entry: path.resolve(__dirname, 'src/profile-review/entry.jsx'),
      formats: ['iife'],
      name: 'SQLQuestProfileReviewBundle',
      fileName: () => 'profile-review.js',
    },
  },
});
