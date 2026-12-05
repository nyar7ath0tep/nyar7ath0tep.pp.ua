import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://nyar7ath0tep.pp.ua',
  output: 'static',
  build: { format: 'directory', inlineStylesheets: 'never' },
});
