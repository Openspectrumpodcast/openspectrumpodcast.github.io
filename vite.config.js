import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import {
  renderEpisodesPage,
  renderEpisodePage,
  renderGuestPage,
  renderGuestsPage,
  renderNotFound,
  validateCollection
} from './scripts/content-pages.js';

const guestDataPath = new URL('./src/data/upcoming-guests.json', import.meta.url);
const episodeDataPath = new URL('./src/data/episodes.json', import.meta.url);
const projectRoot = fileURLToPath(new URL('.', import.meta.url));

function contentRoutes() {
  return {
    name: 'open-spectrum-content-routes',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.method !== 'GET' || !request.url) return next();

        const pathname = new URL(request.url, 'http://localhost').pathname;
        const route = pathname.match(/^\/(guests|episodes)(?:\/([^/]+))?\/?$/);
        if (!route) return next();

        const collection = route[1];
        const slug = route[2] ? decodeURIComponent(route[2]) : '';
        const assets = { stylesheet: '', script: '/src/content-pages.js' };

        Promise.all([
          readFile(guestDataPath, 'utf8'),
          readFile(episodeDataPath, 'utf8')
        ]).then(([guestText, episodeText]) => {
          const guests = validateCollection(JSON.parse(guestText), 'guest');
          const episodes = validateCollection(JSON.parse(episodeText), 'episode');
          let html;
          let statusCode = 200;

          if (collection === 'guests' && !slug) {
            html = renderGuestsPage(guests, assets);
          } else if (collection === 'episodes' && !slug) {
            html = renderEpisodesPage(episodes, assets);
          } else if (collection === 'guests') {
            const guest = guests.find((entry) => entry.slug === slug);
            html = guest ? renderGuestPage(guest, assets) : renderNotFound('guest', assets);
            if (!guest) statusCode = 404;
          } else {
            const episodeIndex = episodes.findIndex((entry) => entry.slug === slug);
            html = episodeIndex >= 0
              ? renderEpisodePage(episodes[episodeIndex], episodeIndex, assets)
              : renderNotFound('episode', assets);
            if (episodeIndex < 0) statusCode = 404;
          }

          response.statusCode = statusCode;
          response.setHeader('Content-Type', 'text/html; charset=utf-8');
          response.end(html);
        }).catch(next);
      });
    }
  };
}

export default defineConfig({
  base: '/',
  plugins: [contentRoutes()],
  build: {
    manifest: true,
    rollupOptions: {
      input: {
        home: resolve(projectRoot, 'index.html'),
        contentPages: resolve(projectRoot, 'src/content-pages.js')
      }
    }
  }
});
