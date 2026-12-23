import { contentSlug } from '../src/slug.js';

export const SITE_URL = 'https://openspectrumpodcast.github.io';
const SOCIAL_IMAGE = `${SITE_URL}/images/open-spectrum-social.png`;
const CSP_POLICY = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; frame-src https://www.google.com https://maps.google.com; connect-src 'self' ws: wss:; object-src 'none'; base-uri 'self'; form-action 'self' mailto:;";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function publicUrl(value) {
  const url = String(value || '').trim();
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  if (/^\/\//.test(url)) return '';
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return '';
  return `/${url.replace(/^\/+/, '')}`;
}

function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function initials(name) {
  return String(name).trim().split(/\s+/).slice(-2).map((part) => part[0] || '').join('').toUpperCase();
}

function validateCollection(entries, type) {
  if (!Array.isArray(entries)) throw new Error(`Expected ${type} data to be a JSON array.`);
  const seenSlugs = new Set();
  const titleField = type === 'guest' ? 'name' : 'title';

  return entries.map((entry, index) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw new Error(`${type} entry ${index + 1} must be a JSON object.`);
    }

    if (typeof entry[titleField] !== 'string' || !entry[titleField].trim()) {
      throw new Error(`${type} entry ${index + 1} needs a non-empty "${titleField}".`);
    }
    if (type === 'guest' && typeof entry.bio !== 'string') {
      throw new Error(`Guest "${entry.name}" needs a "bio" string.`);
    }
    if (type === 'episode' && (typeof entry.guest !== 'string' || typeof entry.summary !== 'string')) {
      throw new Error(`Episode "${entry.title}" needs "guest" and "summary" strings.`);
    }

    const slug = contentSlug(entry, titleField);
    if (seenSlugs.has(slug)) {
      throw new Error(`Duplicate ${type} URL slug "${slug}". Give each item a unique slug.`);
    }
    seenSlugs.add(slug);
    return { ...entry, slug };
  });
}

function header() {
  return `
    <header class="sticky top-0 z-40 relative bg-primary/90 backdrop-blur-md hairline-b">
      <div class="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <a href="/" class="flex items-center gap-3" aria-label="Open Spectrum home">
          <img src="/favicon.svg" alt="" class="h-8 w-8" />
          <span class="font-serif text-xl sm:text-2xl tracking-tight text-primary">Open Spectrum</span>
        </a>
        <nav class="hidden lg:flex items-center gap-7 text-xs font-mono uppercase tracking-widest text-secondary" aria-label="Main navigation">
          <a href="/guests/" class="hover:text-primary transition-colors">Guests</a>
          <a href="/episodes/" class="hover:text-primary transition-colors">Episodes</a>
          <a href="/#gallery" class="hover:text-primary transition-colors">Gallery</a>
          <a href="/#approach" class="hover:text-primary transition-colors">Our approach</a>
          <a href="/#social" class="hover:text-primary transition-colors">Social</a>
          <a href="/#studio" class="hover:text-primary transition-colors">Studio</a>
        </nav>
        <div class="flex items-center gap-2">
          <button id="mobile-menu-toggle" type="button" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-navigation" class="lg:hidden p-2 text-secondary hover:text-primary" title="Open menu">
            <svg id="menu-icon-open" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
            <svg id="menu-icon-close" class="hidden h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
          </button>
          <button id="theme-toggle" type="button" aria-label="Toggle Paper or Noir Theme" class="px-3 py-1 rounded-full border border-hairline text-[11px] font-mono uppercase tracking-wider text-secondary hover:text-primary">
            <span id="theme-label">Paper</span>
          </button>
        </div>
      </div>
      <nav id="mobile-navigation" class="hidden lg:hidden absolute top-full left-0 right-0 bg-primary hairline-b shadow-xl" aria-label="Mobile navigation">
        <div class="max-w-6xl mx-auto px-5 py-3 flex flex-col font-mono text-xs uppercase tracking-widest text-secondary">
          <a href="/guests/" class="mobile-navigation-link py-3 hairline-b">Guests</a>
          <a href="/episodes/" class="mobile-navigation-link py-3 hairline-b">Episodes</a>
          <a href="/#gallery" class="mobile-navigation-link py-3 hairline-b">Gallery</a>
          <a href="/#approach" class="mobile-navigation-link py-3 hairline-b">Our approach</a>
          <a href="/#social" class="mobile-navigation-link py-3 hairline-b">Social</a>
          <a href="/#studio" class="mobile-navigation-link py-3">Studio</a>
        </div>
      </nav>
    </header>
  `;
}

function footer() {
  return `
    <footer class="hairline-t py-8 mt-16">
      <div class="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row justify-between gap-4 text-xs font-mono text-muted">
        <div>
          <span class="text-primary">Open Spectrum</span> — Founded &amp; hosted by Rudranil Ghosh
          <span class="block mt-1 text-[10px]">Produced &amp; edited by Debajit Dutta</span>
        </div>
        <nav class="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer navigation">
          <a href="/guests/" class="hover:text-primary">Guests</a>
          <a href="/episodes/" class="hover:text-primary">Episodes</a>
          <a href="/#social" class="hover:text-primary">Social</a>
          <a href="/#studio" class="hover:text-primary">Studio</a>
          <a href="https://www.instagram.com/openspectrum.podcast/" target="_blank" rel="noopener noreferrer" class="hover:text-primary">Instagram ↗</a>
          <a href="https://www.youtube.com/@rudracasts" target="_blank" rel="noopener noreferrer" class="hover:text-primary">YouTube ↗</a>
        </nav>
      </div>
    </footer>
  `;
}

function page({ title, description, path, content, stylesheet, script, jsonLd, robots = 'index, follow, max-image-preview:large' }) {
  const canonical = `${SITE_URL}${path}`;
  const stylesheetTag = stylesheet ? `<link rel="stylesheet" href="${escapeHtml(stylesheet)}" />` : '';
  const scriptTag = script ? `<script type="module" src="${escapeHtml(script)}"></script>` : '';
  const jsonLdTag = jsonLd ? `<script type="application/ld+json">${serializeJsonLd(jsonLd)}</script>` : '';

  return `<!doctype html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy" content="${escapeHtml(CSP_POLICY)}" />
  <meta name="referrer" content="strict-origin-when-cross-origin" />
  <title>${escapeHtml(title)} | Open Spectrum</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="robots" content="${escapeHtml(robots)}" />
  <meta name="theme-color" content="#F8F6F1" />
  <link rel="canonical" href="${escapeHtml(canonical)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Open Spectrum" />
  <meta property="og:url" content="${escapeHtml(canonical)}" />
  <meta property="og:title" content="${escapeHtml(title)} | Open Spectrum" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:image" content="${SOCIAL_IMAGE}" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  ${jsonLdTag}
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,300;0,6..72,400;1,6..72,300;1,6..72,400&display=swap" rel="stylesheet" />
  ${stylesheetTag}
</head>
<body class="selection:bg-[#B8422A] selection:text-white">
  <div class="ambient-backdrop" aria-hidden="true"></div>
  ${header()}
  <main class="relative min-h-[65vh]">
    ${content}
  </main>
  ${footer()}
  ${scriptTag}
</body>
</html>`;
}

function emptyState(title, message) {
  return `
    <div class="border border-hairline px-6 py-12 sm:px-10 sm:py-16">
      <span class="font-mono text-[10px] uppercase tracking-widest text-accent">Coming into focus</span>
      <h2 class="font-serif text-2xl sm:text-3xl text-primary mt-3">${escapeHtml(title)}</h2>
      <p class="max-w-2xl mt-3 text-sm text-secondary leading-relaxed">${escapeHtml(message)}</p>
    </div>
  `;
}

function guestCard(guest) {
  const image = guest.image
    ? `<img src="${escapeHtml(publicUrl(guest.image))}" alt="Portrait of ${escapeHtml(guest.name)}" class="h-full w-full object-cover object-top" loading="lazy" />`
    : `<span class="font-serif text-5xl text-accent" aria-hidden="true">${escapeHtml(initials(guest.name))}</span>`;
  const topics = Array.isArray(guest.topics) ? guest.topics : [];
  const profileUrl = /^https?:\/\//i.test(String(guest.profileUrl || '').trim())
    ? String(guest.profileUrl).trim()
    : '';
  const profileLabel = /scholar\.google\./i.test(profileUrl) ? 'Google Scholar' : 'University profile';

  return `
    <article class="grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-8 py-8 sm:py-10 hairline-b">
      <a href="/guests/${escapeHtml(guest.slug)}/" class="sm:col-span-3">
        <div class="guest-portrait aspect-[4/3] flex items-center justify-center overflow-hidden border border-hairline">${image}</div>
      </a>
      <div class="sm:col-span-9">
        <div class="flex flex-wrap items-center gap-3 mb-3">
          <span class="font-mono text-[10px] uppercase tracking-widest text-accent">Upcoming guest</span>
          ${guest.field ? `<span class="font-mono text-[10px] uppercase tracking-widest text-muted">${escapeHtml(guest.field)}</span>` : ''}
        </div>
        <h2 class="font-serif text-2xl sm:text-3xl text-primary">
          <a href="/guests/${escapeHtml(guest.slug)}/" class="hover:text-accent transition-colors">${escapeHtml(guest.name)}</a>
        </h2>
        <p class="max-w-3xl mt-3 text-sm sm:text-base text-secondary font-light leading-relaxed">${escapeHtml(guest.bio)}</p>
        ${topics.length ? `<ul class="mt-5 flex flex-wrap gap-2">${topics.map((topic) => `<li class="rounded-full border border-hairline px-3 py-1 font-mono text-[10px] text-secondary">${escapeHtml(topic)}</li>`).join('')}</ul>` : ''}
        <div class="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href="/guests/${escapeHtml(guest.slug)}/" class="inline-block font-mono text-[10px] uppercase tracking-widest text-accent hover:text-primary transition-colors">Guest profile →</a>
          ${profileUrl ? `<a href="${escapeHtml(profileUrl)}" target="_blank" rel="noopener noreferrer" class="inline-block font-mono text-[10px] uppercase tracking-widest text-secondary hover:text-primary transition-colors">${profileLabel} ↗</a>` : ''}
        </div>
      </div>
    </article>
  `;
}

function episodeCard(episode, index) {
  return `
    <a href="/episodes/${escapeHtml(episode.slug)}/" class="group block border border-hairline p-5 sm:p-7 hover:border-strong transition-colors">
      <div class="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-widest text-muted">
        <span class="text-accent">Episode ${String(index + 1).padStart(2, '0')}</span>
        ${episode.date ? `<span>${escapeHtml(episode.date)}</span>` : ''}
      </div>
      <h2 class="font-serif text-2xl sm:text-3xl text-primary mt-5 group-hover:text-accent transition-colors">${escapeHtml(episode.title)}</h2>
      <p class="mt-2 font-mono text-xs text-secondary">${escapeHtml(episode.guest)}</p>
      <p class="mt-4 text-sm text-secondary font-light leading-relaxed">${escapeHtml(episode.summary)}</p>
      <span class="inline-block mt-5 font-mono text-[10px] uppercase tracking-widest text-accent">Episode details →</span>
    </a>
  `;
}

export function renderGuestsPage(entries, assets) {
  const guests = validateCollection(entries, 'guest');
  const cards = guests.length
    ? `<div class="divide-y divide-[var(--border-hairline)]">${guests.map(guestCard).join('')}</div>`
    : emptyState('New guests will be announced here soon.', 'When a guest is added to the guest list, their profile will appear here.');
  const content = `
    <section class="py-12 sm:py-20">
      <div class="max-w-6xl mx-auto px-5 sm:px-8">
        <a href="/" class="font-mono text-[10px] uppercase tracking-widest text-muted hover:text-accent">← Open Spectrum home</a>
        <div class="mt-8 mb-10">
          <span class="font-mono text-[10px] uppercase tracking-widest text-accent">The people behind the questions</span>
          <h1 class="font-serif font-light text-4xl sm:text-6xl text-primary mt-2">Upcoming guests</h1>
          <p class="max-w-2xl mt-4 text-sm sm:text-base text-secondary font-light leading-relaxed">Explore each guest’s background and the questions we hope to discuss.</p>
        </div>
        ${cards}
      </div>
    </section>
  `;

  return page({
    title: 'Upcoming guests',
    description: 'Meet the upcoming guests of Open Spectrum and explore their work and conversation topics.',
    path: '/guests/',
    content,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Upcoming guests | Open Spectrum',
      url: `${SITE_URL}/guests/`,
      description: 'Meet the upcoming guests of Open Spectrum and explore their work and conversation topics.'
    },
    ...assets
  });
}

export function renderEpisodesPage(entries, assets) {
  const episodes = validateCollection(entries, 'episode');
  const cards = episodes.length
    ? `<div class="grid grid-cols-1 lg:grid-cols-2 gap-5">${episodes.map(episodeCard).join('')}</div>`
    : emptyState('The first conversation is on its way.', 'Released conversations, notes, and recordings will be collected here as episodes are published.');
  const content = `
    <section class="py-12 sm:py-20">
      <div class="max-w-6xl mx-auto px-5 sm:px-8">
        <a href="/" class="font-mono text-[10px] uppercase tracking-widest text-muted hover:text-accent">← Open Spectrum home</a>
        <div class="mt-8 mb-10">
          <span class="font-mono text-[10px] uppercase tracking-widest text-accent">The listening room</span>
          <h1 class="font-serif font-light text-4xl sm:text-6xl text-primary mt-2">Episodes</h1>
          <p class="max-w-2xl mt-4 text-sm sm:text-base text-secondary font-light leading-relaxed">Full conversations and episode notes, gathered in one place.</p>
        </div>
        ${cards}
      </div>
    </section>
  `;

  return page({
    title: 'Episodes',
    description: 'Listen to Open Spectrum conversations and explore episode notes.',
    path: '/episodes/',
    content,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Episodes | Open Spectrum',
      url: `${SITE_URL}/episodes/`,
      description: 'Listen to Open Spectrum conversations and explore episode notes.'
    },
    ...assets
  });
}

export function renderGuestPage(guest, assets) {
  const slug = contentSlug(guest, 'name');
  const topics = Array.isArray(guest.topics) ? guest.topics : [];
  const profileUrl = /^https?:\/\//i.test(String(guest.profileUrl || '').trim())
    ? String(guest.profileUrl).trim()
    : '';
  const image = guest.image
    ? `<img src="${escapeHtml(publicUrl(guest.image))}" alt="Portrait of ${escapeHtml(guest.name)}" class="h-full w-full object-cover object-top" />`
    : `<span class="font-serif text-7xl text-accent" aria-hidden="true">${escapeHtml(initials(guest.name))}</span>`;
  const content = `
    <section class="py-12 sm:py-20">
      <div class="max-w-6xl mx-auto px-5 sm:px-8">
        <a href="/guests/" class="font-mono text-[10px] uppercase tracking-widest text-muted hover:text-accent">← All guests</a>
        <article class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mt-8 items-start">
          <div class="lg:col-span-4">
            <div class="guest-portrait aspect-[4/3] lg:aspect-[4/5] flex items-center justify-center overflow-hidden border border-hairline">${image}</div>
          </div>
          <div class="lg:col-span-8">
            <span class="font-mono text-[10px] uppercase tracking-widest text-accent">Upcoming guest</span>
            ${guest.field ? `<p class="font-mono text-[10px] uppercase tracking-widest text-muted mt-3">${escapeHtml(guest.field)}</p>` : ''}
            <h1 class="font-serif font-light text-4xl sm:text-6xl text-primary mt-2">${escapeHtml(guest.name)}</h1>
            <p class="max-w-3xl mt-6 text-base sm:text-lg text-secondary font-light leading-relaxed">${escapeHtml(guest.bio)}</p>
            ${profileUrl ? `
              <div class="mt-6">
                <a href="${escapeHtml(profileUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-accent hover:text-primary transition-colors">
                  ${/scholar\.google\./i.test(profileUrl) ? 'Google Scholar profile' : 'University faculty profile'} ↗
                </a>
              </div>
            ` : ''}
            ${topics.length ? `
              <div class="mt-10">
                <h2 class="font-mono text-[10px] uppercase tracking-widest text-muted mb-4">Conversation themes</h2>
                <ul class="flex flex-wrap gap-2">${topics.map((topic) => `<li class="rounded-full border border-hairline px-3 py-2 font-mono text-[10px] text-secondary">${escapeHtml(topic)}</li>`).join('')}</ul>
              </div>
            ` : ''}
          </div>
        </article>
        <div class="mt-12 pt-6 hairline-t">
          <a href="/guests/" class="font-mono text-xs uppercase tracking-widest text-accent hover:text-primary">Browse all upcoming guests →</a>
        </div>
      </div>
    </section>
  `;

  return page({
    title: guest.name,
    description: guest.bio,
    path: `/guests/${slug}/`,
    content,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          name: guest.name,
          description: guest.bio,
          ...(guest.field ? { jobTitle: guest.field } : {}),
          ...(guest.image ? { image: `${SITE_URL}${publicUrl(guest.image)}` } : {}),
          ...(profileUrl ? { sameAs: [profileUrl] } : {}),
          url: `${SITE_URL}/guests/${slug}/`
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Open Spectrum', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Upcoming guests', item: `${SITE_URL}/guests/` },
            { '@type': 'ListItem', position: 3, name: guest.name, item: `${SITE_URL}/guests/${slug}/` }
          ]
        }
      ]
    },
    ...assets
  });
}

export function renderEpisodePage(episode, index, assets) {
  const slug = contentSlug(episode, 'title');
  const content = `
    <section class="py-12 sm:py-20">
      <div class="max-w-4xl mx-auto px-5 sm:px-8">
        <a href="/episodes/" class="font-mono text-[10px] uppercase tracking-widest text-muted hover:text-accent">← All episodes</a>
        <article class="mt-8">
          <div class="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-muted">
            <span class="text-accent">Episode ${String(index + 1).padStart(2, '0')}</span>
            ${episode.date ? `<span>${escapeHtml(episode.date)}</span>` : ''}
          </div>
          <h1 class="font-serif font-light text-4xl sm:text-6xl text-primary mt-4">${escapeHtml(episode.title)}</h1>
          <p class="font-mono text-sm text-secondary mt-4">${escapeHtml(episode.guest)}</p>
          <p class="mt-8 text-base sm:text-lg text-secondary font-light leading-relaxed">${escapeHtml(episode.summary)}</p>
          ${episode.audioUrl
            ? `<audio controls preload="none" aria-label="Listen to ${escapeHtml(episode.title)}" class="mt-8 w-full"><source src="${escapeHtml(publicUrl(episode.audioUrl))}" /></audio>`
            : '<p class="mt-8 border border-hairline px-5 py-4 font-mono text-[10px] uppercase tracking-widest text-muted">Recording link coming soon</p>'}
          ${episode.notes ? `<div class="mt-10 pt-6 hairline-t"><h2 class="font-mono text-[10px] uppercase tracking-widest text-muted mb-3">Episode notes</h2><p class="text-sm text-secondary leading-relaxed">${escapeHtml(episode.notes)}</p></div>` : ''}
        </article>
      </div>
    </section>
  `;

  return page({
    title: episode.title,
    description: episode.summary,
    path: `/episodes/${slug}/`,
    content,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'PodcastEpisode',
          name: episode.title,
          description: episode.summary,
          episodeNumber: index + 1,
          ...(episode.date ? { datePublished: episode.date } : {}),
          partOfSeries: { '@type': 'PodcastSeries', name: 'Open Spectrum', url: `${SITE_URL}/` },
          url: `${SITE_URL}/episodes/${slug}/`
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Open Spectrum', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Episodes', item: `${SITE_URL}/episodes/` },
            { '@type': 'ListItem', position: 3, name: episode.title, item: `${SITE_URL}/episodes/${slug}/` }
          ]
        }
      ]
    },
    ...assets
  });
}

export function renderNotFound(type, assets) {
  const collectionPath = type === 'guest' ? '/guests/' : '/episodes/';
  const collectionName = type === 'guest' ? 'guest list' : 'episode archive';
  const content = `
    <section class="py-20">
      <div class="max-w-3xl mx-auto px-5 sm:px-8">
        <span class="font-mono text-[10px] uppercase tracking-widest text-accent">404 / Not found</span>
        <h1 class="font-serif text-4xl sm:text-5xl text-primary mt-3">This page isn't here.</h1>
        <p class="mt-4 text-sm text-secondary">It may have moved or been removed from the ${collectionName}.</p>
        <a href="${collectionPath}" class="inline-block mt-7 font-mono text-xs uppercase tracking-widest text-accent">Back to ${collectionName} →</a>
      </div>
    </section>
  `;
  return page({
    title: 'Page not found',
    description: 'This Open Spectrum page could not be found.',
    path: collectionPath,
    content,
    robots: 'noindex, nofollow',
    ...assets
  });
}

export { validateCollection };
