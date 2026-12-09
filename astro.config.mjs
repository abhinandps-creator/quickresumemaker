import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  site: 'https://quickresumemaker.online',
  integrations: [react(), tailwind()],
  output: 'static',
  build: { format: 'directory' }
});