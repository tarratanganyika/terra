import { defineConfig } from 'astro/config';
import config from '../../astro.config.mjs';

export default defineConfig({
  ...config,
  outDir: './.planning/2026-09-07-manifesto-transitions/production/',
  cacheDir: './.planning/2026-09-07-manifesto-transitions/astro-cache/',
});
