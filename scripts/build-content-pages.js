import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import {
  SITE_URL,
  renderEpisodesPage,
  renderEpisodePage,
  renderGuestPage,
  renderGuestsPage,
  validateCollection
} from './content-pages.js';

const projectRoot = process.cwd();
const outputDirectory = resolve(projectRoot, 'dist');

async function readJson(path) {
  return JSON.parse(await readFile(resolve(projectRoot, path), 'utf8'));
}

async function writePage(relativePath, html) {
  const filePath = join(outputDirectory, relativePath);
  await mkdir(resolve(filePath, '..'), { recursive: true });
  await writeFile(filePath, html, 'utf8');
}

function buildSitemap(guests, episodes) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: `${SITE_URL}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${SITE_URL}/guests/`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${SITE_URL}/episodes/`, priority: '0.9', changefreq: 'weekly' },
    ...guests.map((guest) => ({
      loc: `${SITE_URL}/guests/${guest.slug}/`,
      priority: '0.8',
      changefreq: 'monthly'
    })),
    ...episodes.map((episode) => ({
      loc: `${SITE_URL}/episodes/${episode.slug}/`,
      priority: '0.8',
      changefreq: 'monthly'
    }))
  ];

  const entries = urls.map(({ loc, priority, changefreq }) => [
    '  <url>',
    `    <loc>${loc}</loc>`,
    `    <lastmod>${today}</lastmod>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    '  </url>'
  ].join('\n')).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

async function main() {
  const [guestData, episodeData, manifestText] = await Promise.all([
    readJson('src/data/upcoming-guests.json'),
    readJson('src/data/episodes.json'),
    readFile(join(outputDirectory, '.vite', 'manifest.json'), 'utf8')
  ]);
  const manifest = JSON.parse(manifestText);
  const contentEntry = manifest['src/content-pages.js'];
  if (!contentEntry || !contentEntry.file || !contentEntry.css || contentEntry.css.length === 0) {
    throw new Error('The production manifest is missing the content-pages JavaScript or stylesheet entry.');
  }

  const assets = {
    stylesheet: `/${contentEntry.css[0]}`,
    script: `/${contentEntry.file}`
  };
  const guests = validateCollection(guestData, 'guest');
  const episodes = validateCollection(episodeData, 'episode');

  await Promise.all([
    writePage('guests/index.html', renderGuestsPage(guests, assets)),
    writePage('episodes/index.html', renderEpisodesPage(episodes, assets)),
    writePage('sitemap.xml', buildSitemap(guests, episodes)),
    ...guests.map((guest) => writePage(
      `guests/${guest.slug}/index.html`,
      renderGuestPage(guest, assets)
    )),
    ...episodes.map((episode, index) => writePage(
      `episodes/${episode.slug}/index.html`,
      renderEpisodePage(episode, index, assets)
    ))
  ]);
}

main().catch((error) => {
  console.error('Could not generate guest and episode pages:', error);
  process.exitCode = 1;
});
