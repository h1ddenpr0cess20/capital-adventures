import { defineConfig } from 'vite';

export default defineConfig({
  // (Relative, so that the build can be put in any folder of any site.)
  base: './',
  // The mini-games are fetched when they are wanted: what they import is found at the start, so the dev server does not reload mid-game.
  optimizeDeps: { entries: ['index.html', 'src/**/*.js'] },
  build: { chunkSizeWarningLimit: 9000 },
});
