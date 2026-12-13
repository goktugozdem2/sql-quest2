// The phone practice loop (2026-12-10, flag `phoneQuickLoop`, dark):
// src/phone-loop/entry.jsx → public/phone-loop.js, an IIFE the app injects
// only on a phone (viewport under 768 wide) with the flag on, on the Coach or
// the challenge list (src/utils/phone-loop-gate.js). Kept out of app.js on
// purpose (.size-limit.json; app.js sits ~4 kB under its budget); same shape
// as vite.concept-set.config.js. tests/phone-loop.test.js pins it.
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
      entry: path.resolve(__dirname, 'src/phone-loop/entry.jsx'),
      formats: ['iife'],
      name: 'SQLQuestPhoneLoopBundle',
      fileName: () => 'phone-loop.js',
    },
  },
});
